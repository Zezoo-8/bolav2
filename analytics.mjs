import { players, idMap, suits, hasGuest, hasInitialBots, isFillerSeat, gameSeasons, totals, findOnlyOutcome, isSaeeda, recordedCallTypes, playedColor, changeDetails, integer } from './game.mjs?v=87';
import { elapsedTime } from './timing.mjs?v=37';

export const analyticsCallKinds = ['main', 'with', 'super', 'dash', 'risk', 'normal', 'change'];
export const analyticsPhases = [
  { id: 'normal', label: 'العادي (١–١٣)' },
  { id: 'double', label: 'الدابل (١٤)' },
  { id: 'color', label: 'الألوان (١٥+)' },
  { id: 'extra', label: 'فرق استيميشن' }
];

function emptyPlayerEntry(id) {
  return {
    id,
    games: 0,
    roundsGames: 0,
    finishes: [0, 0, 0, 0],
    totalGameScore: 0,
    highGame: null,
    lowGame: null,
    bestRound: null,
    worstRound: null,
    roundWins: 0,
    roundLosses: 0,
    led: 0,
    notLed: 0,
    ledWins: 0,
    notLedWins: 0,
    onlyWins: 0,
    onlyLosses: 0,
    saeedas: 0,
    maxKingStreak: 0,
    curKingStreak: 0,
    maxRoundStreak: 0,
    roles: Object.fromEntries(analyticsCallKinds.map(k => [k, 0])),
    winsByRole: Object.fromEntries(analyticsCallKinds.map(k => [k, 0])),
    riskLevels: { 1: [0, 0], 2: [0, 0], 3: [0, 0] },
    under: [0, 0],
    over: [0, 0],
    suits: Object.fromEntries(suits.map(s => [s.id, { played: 0, wins: 0, delta: 0 }])),
    phases: Object.fromEntries(analyticsPhases.map(p => [p.id, { played: 0, wins: 0, delta: 0 }])),
    form: [],
    h2h: {}
  };
}

export function computeAnalytics(games, { seasonNumber = null, includeFriendly = false, friendlyOnly = false, memberIds = null } = {}) {
  const filtered = games.filter(g => {
    if (!g || hasInitialBots(g) || !Array.isArray(g.finalOrder) || g.finalOrder.length !== 4) return false;
    const isFriendly = hasGuest(g) || !!g.exhibition;
    if (friendlyOnly) return isFriendly;
    if (isFriendly) return includeFriendly && seasonNumber == null;
    if (seasonNumber != null) return gameSeasons(g).includes(seasonNumber);
    return true;
  });

  const byId = new Map();
  const initialIds = memberIds?.length ? memberIds : players.map(p => p.id);
  for (const id of initialIds) byId.set(id, emptyPlayerEntry(id));
  const ensure = id => {
    if (!byId.has(id)) byId.set(id, emptyPlayerEntry(id));
    return byId.get(id);
  };

  let totalGames = 0, totalRounds = 0, totalSaeedas = 0, durationSum = 0, durationCount = 0;
  let highGameRec = null, lowGameRec = null, highRoundRec = null, lowRoundRec = null, bigComeback = null;
  const suitGlobal = Object.fromEntries(suits.map(s => [s.id, { played: 0, wins: 0, totalEntries: 0, called: 0 }]));
  const underGlobal = [0, 0], overGlobal = [0, 0];
  const riskGlobal = { 1: [0, 0], 2: [0, 0], 3: [0, 0] };

  for (const g of filtered) {
    totalGames++;
    if (g.startedAt && g.finishedAt) {
      const dur = elapsedTime(g.startedAt, g.finishedAt, 0);
      if (dur && dur > 60000 && dur < 12 * 3600000) { durationSum += dur; durationCount++; }
    }

    const order = g.finalOrder;
    const hasRounds = Array.isArray(g.rounds) && g.rounds.length > 0 && Array.isArray(g.seats);
    const sums = hasRounds ? totals(g) : null;
    const isIncludedSeat = id => {
      if (hasGuest(g) || g.exhibition) return !id.startsWith('guest');
      return seasonNumber != null ? !isFillerSeat(g, id, seasonNumber) : !isFillerSeat(g, id);
    };

    // H2H among non-filler seats
    const validOrder = order.filter(isIncludedSeat);
    for (let i = 0; i < validOrder.length; i++) {
      for (let j = i + 1; j < validOrder.length; j++) {
        const w = ensure(validOrder[i]), l = ensure(validOrder[j]);
        w.h2h[l.id] ??= [0, 0]; l.h2h[w.id] ??= [0, 0];
        w.h2h[l.id][0]++; l.h2h[w.id][1]++;
      }
    }

    order.forEach((id, place) => {
      if (!isIncludedSeat(id)) return;
      const p = ensure(id);
      p.games++;
      p.finishes[place]++;
      p.form.push(place);
      if (place === 0) {
        p.curKingStreak++;
        if (p.curKingStreak > p.maxKingStreak) p.maxKingStreak = p.curKingStreak;
      } else {
        p.curKingStreak = 0;
      }
      if (sums) {
        const sc = sums[id];
        p.roundsGames++;
        p.totalGameScore += sc;
        if (!p.highGame || sc > p.highGame.score) p.highGame = { score: sc, gameId: g.id };
        if (!p.lowGame || sc < p.lowGame.score) p.lowGame = { score: sc, gameId: g.id };
        if (!highGameRec || sc > highGameRec.score) highGameRec = { id, score: sc, gameId: g.id };
        if (!lowGameRec || sc < lowGameRec.score) lowGameRec = { id, score: sc, gameId: g.id };
      }
    });

    if (!hasRounds) continue;

    // Comeback check (deficit after round 10 for the King)
    if (g.rounds.length >= 12 && isIncludedSeat(order[0])) {
      const r10 = Object.fromEntries(g.seats.map(id => [id, 0]));
      for (const r of g.rounds.slice(0, 10)) {
        for (const id of g.seats) r10[id] += Number(r.results?.[id]?.delta || 0);
      }
      const kingId = order[0];
      const maxAt10 = Math.max(...Object.values(r10));
      const deficit = Math.round(maxAt10 - r10[kingId]);
      if (deficit > 0 && (!bigComeback || deficit > bigComeback.deficit)) {
        bigComeback = { id: kingId, deficit, gameId: g.id };
      }
    }

    const curRun = Object.fromEntries(g.seats.map(id => [id, 0]));
    for (const [rIdx, r] of g.rounds.entries()) {
      const saeeda = isSaeeda(g.seats, r);
      if (saeeda) {
        totalSaeedas++;
        for (const id of g.seats) if (isIncludedSeat(id)) { ensure(id).saeedas++; curRun[id] = 0; }
        continue;
      }
      totalRounds++;
      const totalBid = g.seats.reduce((s, id) => s + (integer(r.calls?.[id]?.bid) ?? 0), 0);
      const isUnder = totalBid < 13;
      const only = r.onlyOutcome ?? findOnlyOutcome(g.seats, r.results);
      const trump = playedColor(r.spec, r) || (r.change ? changeDetails(r).suit : '') || (() => {
        const lead = g.seats.find(id => ['main', 'super'].includes(r.calls?.[id]?.role));
        return lead ? r.calls[lead]?.suit || '' : '';
      })();
      if (trump && suitGlobal[trump]) {
        suitGlobal[trump].played++;
        if (r.spec?.kind !== 'color' || r.change) suitGlobal[trump].called++;
      }
      const phaseKey = r.spec?.kind === 'double' ? 'double'
        : r.spec?.kind === 'color' ? 'color'
        : r.spec?.kind === 'extra' ? 'extra' : 'normal';

      for (const id of g.seats) {
        if (!isIncludedSeat(id)) continue;
        const p = ensure(id);
        const res = r.results?.[id];
        if (!res || !['win', 'loss'].includes(res.outcome)) continue;
        const won = res.outcome === 'win';
        const delta = Number(res.delta || 0);
        if (won) {
          p.roundWins++;
          curRun[id]++;
          if (curRun[id] > p.maxRoundStreak) p.maxRoundStreak = curRun[id];
        } else {
          p.roundLosses++;
          curRun[id] = 0;
        }
        if (!p.bestRound || delta > p.bestRound.delta) p.bestRound = { delta, round: rIdx + 1, gameId: g.id };
        if (!p.worstRound || delta < p.worstRound.delta) p.worstRound = { delta, round: rIdx + 1, gameId: g.id };
        if (!highRoundRec || delta > highRoundRec.delta) highRoundRec = { id, delta, round: rIdx + 1, gameId: g.id };
        if (!lowRoundRec || delta < lowRoundRec.delta) lowRoundRec = { id, delta, round: rIdx + 1, gameId: g.id };

        if (isUnder) { p.under[1]++; underGlobal[1]++; if (won) { p.under[0]++; underGlobal[0]++; } }
        else { p.over[1]++; overGlobal[1]++; if (won) { p.over[0]++; overGlobal[0]++; } }

        const types = recordedCallTypes(r, id);
        const calledSpecial = types.some(t => t !== 'normal');
        if (calledSpecial) { p.led++; if (won) p.ledWins++; }
        else { p.notLed++; if (won) p.notLedWins++; }
        for (const t of types) {
          p.roles[t]++;
          if (won) p.winsByRole[t]++;
        }

        const rLvl = r.calls?.[id]?.riskLevel || (r.calls?.[id]?.role === 'risk' ? 1 : 0);
        if (rLvl > 0) {
          const bucket = Math.min(3, rLvl);
          p.riskLevels[bucket][1]++; riskGlobal[bucket][1]++;
          if (won) { p.riskLevels[bucket][0]++; riskGlobal[bucket][0]++; }
        }

        if (only?.playerId === id) {
          if (only.type === 'onlyWin') p.onlyWins++;
          if (only.type === 'onlyLose') p.onlyLosses++;
        }

        if (trump && p.suits[trump]) {
          p.suits[trump].played++;
          p.suits[trump].delta += delta;
          suitGlobal[trump].totalEntries++;
          if (won) { p.suits[trump].wins++; suitGlobal[trump].wins++; }
        }
        if (p.phases[phaseKey]) {
          p.phases[phaseKey].played++;
          p.phases[phaseKey].delta += delta;
          if (won) p.phases[phaseKey].wins++;
        }
      }
    }
  }

  const list = [...byId.values()].map(p => {
    const totR = p.roundWins + p.roundLosses;
    const roundWinRate = totR ? p.roundWins / totR : 0;
    const kingRate = p.games ? p.finishes[0] / p.games : 0;
    const avgScore = p.roundsGames ? p.totalGameScore / p.roundsGames : null;
    // Best / worst suit & call
    const suitStats = suits.map(s => {
      const st = p.suits[s.id];
      return { id: s.id, name: s.name, mark: s.mark, ...st, rate: st.played ? st.wins / st.played : 0 };
    });
    const favSuit = [...suitStats].filter(s => s.played >= 3).sort((a, b) => b.rate - a.rate || b.delta - a.delta)[0] || null;
    const callStats = analyticsCallKinds.map(k => ({
      key: k, attempts: p.roles[k], wins: p.winsByRole[k], rate: p.roles[k] ? p.winsByRole[k] / p.roles[k] : 0
    }));
    const bestCall = [...callStats].filter(c => c.attempts >= 3 && c.key !== 'normal').sort((a, b) => b.rate - a.rate || b.wins - a.wins)[0] || null;
    const worstCall = [...callStats].filter(c => c.attempts >= 3 && c.key !== 'normal').sort((a, b) => a.rate - b.rate || b.attempts - a.attempts)[0] || null;

    // Nemesis & favorite victim
    const rivals = Object.entries(p.h2h).map(([opp, [w, l]]) => ({ opp, w, l, n: w + l, diff: w - l })).filter(r => r.n >= 2);
    const nemesis = [...rivals].filter(r => r.diff < 0).sort((a, b) => a.diff - b.diff || (a.w / a.n) - (b.w / b.n))[0] || null;
    const victim = [...rivals].filter(r => r.diff > 0).sort((a, b) => b.diff - a.diff || (b.w / b.n) - (a.w / a.n))[0] || null;

    return { ...p, totalRounds: totR, roundWinRate, kingRate, avgScore, favSuit, bestCall, worstCall, nemesis, victim };
  });

  // Suit Kings
  const suitKings = Object.fromEntries(suits.map(s => {
    const eligible = list.filter(p => p.suits[s.id].played >= 3);
    const top = [...eligible].sort((a, b) => (b.suits[s.id].wins / b.suits[s.id].played) - (a.suits[s.id].wins / a.suits[s.id].played) || b.suits[s.id].delta - a.suits[s.id].delta)[0] || null;
    return [s.id, top ? { id: top.id, ...top.suits[s.id], rate: top.suits[s.id].wins / top.suits[s.id].played } : null];
  }));

  // Hall of Fame Awards
  const topBy = (fn, min = 1) => {
    const ranked = [...list].map(p => ({ p, v: fn(p) })).filter(x => x.v >= min).sort((a, b) => b.v - a.v);
    return ranked.length ? ranked[0] : null;
  };
  const awards = [];
  const k1 = topBy(p => p.finishes[0]);
  if (k1) awards.push({ icon: 'crown', title: 'ملك الكينجات', id: k1.p.id, value: k1.v + ' كينج' });
  const k2 = topBy(p => p.totalRounds >= 15 ? Math.round(p.roundWinRate * 1000) : 0);
  if (k2) awards.push({ icon: 'target', title: 'الثابت (أعلى كسب راوندات)', id: k2.p.id, value: (k2.v / 10).toFixed(1) + '٪' });
  const k3 = topBy(p => p.winsByRole.super);
  if (k3) awards.push({ icon: 'rocket', title: 'ملك السوبر', id: k3.p.id, value: k3.v + ' سوبر ناجح' });
  const k4 = topBy(p => p.winsByRole.dash);
  if (k4) awards.push({ icon: 'shades', title: 'ملك الداش', id: k4.p.id, value: k4.v + ' داش ناجح' });
  const k5 = topBy(p => p.onlyWins);
  if (k5) awards.push({ icon: 'bolt', title: 'قناص Only Win', id: k5.p.id, value: k5.v + ' مرة' });
  const k6 = topBy(p => p.onlyLosses);
  if (k6) awards.push({ icon: 'heartCrack', title: 'ضحية Only Lose', id: k6.p.id, value: k6.v + ' مرة' });
  const k7 = topBy(p => p.roles.risk);
  if (k7) awards.push({ icon: 'dice', title: 'مغامر الريسك', id: k7.p.id, value: k7.v + ' ريسك' });
  const k8 = topBy(p => p.roles.change);
  if (k8) awards.push({ icon: 'cycle', title: 'عاشق الـ Change', id: k8.p.id, value: k8.v + ' مرة' });
  const k9 = topBy(p => p.finishes[3]);
  if (k9) awards.push({ icon: 'skull', title: 'صاحب الكوز الذهبي', id: k9.p.id, value: k9.v + ' كوز' });
  const k10 = topBy(p => p.maxRoundStreak, 4);
  if (k10) awards.push({ icon: 'flame', title: 'أطول سلسلة راوندات', id: k10.p.id, value: k10.v + ' ورا بعض' });

  return {
    totalGames,
    totalRounds,
    totalSaeedas,
    avgDuration: durationCount ? Math.round(durationSum / durationCount) : null,
    highGameRec,
    lowGameRec,
    highRoundRec,
    lowRoundRec,
    bigComeback,
    players: list,
    suitGlobal,
    suitKings,
    underGlobal,
    overGlobal,
    riskGlobal,
    awards
  };
}
