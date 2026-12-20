import {pauseTableClock,resumeTableClock} from './timing.mjs?v=37';
import {players,placementPoints,kingStreakTarget,completedLeagueGames,leagueRows,hasGuest,newGame,fmt,seasonTitle,lineupKey,roundRobin15Schedule,gameSeasons,gameSeasonEntry} from './game.mjs?v=57';

export const seasonFormat = season => season?.format === 'round-robin-15' ? 'round-robin-15' : 'target';
export const currentSeason = state => state.seasons?.at(-1);
export function getSeason(state, number = null) {
  const list = state.seasons?.length ? state.seasons : [{ number: 1 }];
  if (number == null) return list.at(-1);
  return list.find(s => s.number === Number(number)) || list.at(-1);
}
export function activeSeasons(state) {
  const list = state.seasons?.length ? state.seasons : [{ number: 1 }];
  return list.filter(s => !s.ended && !s.winner);
}
export function seasonTable(state, games, seasonNumber = null) {
  const season = getSeason(state, seasonNumber);
  if (!games && season?.ended && season.finalTable) return season.finalTable;
  return leagueRows(state, games ?? completedLeagueGames(state), season.number);
}
export function titleCount(state, id) {
  return (state.seasons || []).filter(season => season.winner === id).length;
}
export function schedule15Status(state, seasonNumber, games = completedLeagueGames(state)) {
  const byKey = new Map();
  for (const g of games) {
    if (hasGuest(g) || g.exhibition || g.finalOrder?.length !== 4) continue;
    if (!gameSeasons(g).includes(seasonNumber)) continue;
    const key = lineupKey(g.finalOrder);
    if (!byKey.has(key)) byKey.set(key, g);
  }
  const ongoingByKey = new Map();
  for (const g of [...(state.paused || []), state.active].filter(Boolean)) {
    if (hasGuest(g) || g.exhibition || g.seats?.length !== 4) continue;
    if (!gameSeasons(g).includes(seasonNumber)) continue;
    const key = lineupKey(g.seats);
    if (!ongoingByKey.has(key)) ongoingByKey.set(key, g);
  }
  return roundRobin15Schedule.map(slot => ({
    ...slot,
    game: byKey.get(slot.key) || null,
    ongoing: byKey.has(slot.key) ? null : (ongoingByKey.get(slot.key) || null)
  }));
}
function makeRace(rows, target) {
  const leaders = rows.filter(row => row.points === rows[0].points);
  if (leaders[0].points < target || !rows.some(row => row.games)) return null;
  const first = leaders.reduce((a, b) => b.games > a.games ? b : a);
  return { first: first.id, games: first.games, target };
}
function scoreDistribution(points, streak, remaining, bonus) {
  const step = 1 / placementPoints.length, target = kingStreakTarget;
  let states = new Map([[points + ':' + (streak % target), 1]]);
  for (let game = 0; game < remaining; game++) {
    const next = new Map();
    for (const [key, prob] of states) {
      const sep = key.indexOf(':');
      const pts = Number(key.slice(0, sep));
      const run = Number(key.slice(sep + 1));
      for (let place = 0; place < placementPoints.length; place++) {
        const nextRun = place === 0 ? run + 1 : 0;
        const extra = place === 0 && nextRun % target === 0 ? bonus : 0;
        const nextKey = (pts + placementPoints[place] + extra) + ':' + (nextRun % target);
        next.set(nextKey, (next.get(nextKey) || 0) + prob * step);
      }
    }
    states = next;
  }
  const totals = new Map();
  for (const [key, prob] of states) {
    const pts = Number(key.slice(0, key.indexOf(':')));
    totals.set(pts, (totals.get(pts) || 0) + prob);
  }
  const entries = [...totals.entries()].sort((a, b) => a[0] - b[0]);
  const below = new Map();
  let acc = 0;
  for (const [pts, prob] of entries) { below.set(pts, acc); acc += prob; }
  return { entries, totals, below };
}
function probBelow(dist, score) {
  if (dist.below.has(score)) return dist.below.get(score);
  const { entries } = dist;
  if (!entries.length || score <= entries[0][0]) return 0;
  if (score > entries[entries.length - 1][0]) return 1;
  let lo = 0, hi = entries.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (entries[mid][0] < score) lo = mid + 1;
    else hi = mid;
  }
  return dist.below.get(entries[lo][0]);
}
function titleWinProbabilities(contenders, bonus) {
  const n = contenders.length;
  if (!n) return new Map();
  if (n === 1) return new Map([[contenders[0].id, 1]]);
  const dists = contenders.map(row => scoreDistribution(row.points, row.streak, row.remaining, bonus));
  const probs = new Map();
  for (let i = 0; i < n; i++) {
    let win = 0;
    for (const [score, pScore] of dists[i].entries) {
      let ties = [1], dead = false;
      for (let j = 0; j < n; j++) {
        if (i === j) continue;
        const less = probBelow(dists[j], score);
        const equal = dists[j].totals.get(score) || 0;
        if (less === 0 && equal === 0) { dead = true; break; }
        const next = new Array(ties.length + (equal > 0 ? 1 : 0)).fill(0);
        for (let t = 0; t < ties.length; t++) {
          if (less > 0) next[t] += ties[t] * less;
          if (equal > 0) next[t + 1] += ties[t] * equal;
        }
        ties = next;
      }
      if (dead) continue;
      let share = 0;
      for (let t = 0; t < ties.length; t++) share += ties[t] / (t + 1);
      win += pScore * share;
    }
    probs.set(contenders[i].id, win);
  }
  return probs;
}
function canClinchInOneGameRR15(chances, unplayedSlots, bonus) {
  if (!unplayedSlots.length) return false;
  const byId = Object.fromEntries(chances.map(c => [c.id, c]));
  const maxPossible = (pts, streak, rem) => pts + rem * placementPoints[0] + Math.floor(((streak % kingStreakTarget) + rem) / kingStreakTarget) * bonus;
  for (const p of chances) {
    for (const slot of unplayedSlots) {
      const inSlot = slot.playing;
      const assign = {};
      if (inSlot.includes(p.id)) {
        const others = inSlot.filter(id => id !== p.id).sort((a, b) => byId[b].maximum - byId[a].maximum);
        assign[p.id] = 0;
        assign[others[0]] = 3;
        assign[others[1]] = 2;
        assign[others[2]] = 1;
      } else {
        const others = [...inSlot].sort((a, b) => byId[b].maximum - byId[a].maximum);
        assign[others[0]] = 3;
        assign[others[1]] = 2;
        assign[others[2]] = 1;
        assign[others[3]] = 0;
      }
      const after = c => {
        if (!Object.hasOwn(assign, c.id)) return [c.points, c.streak, c.remaining];
        const pl = assign[c.id];
        const nr = pl === 0 ? (c.streak % kingStreakTarget) + 1 : 0;
        const extra = pl === 0 && nr % kingStreakTarget === 0 ? bonus : 0;
        return [c.points + placementPoints[pl] + extra, nr % kingStreakTarget, Math.max(0, c.remaining - 1)];
      };
      const [pp, , pr] = after(p);
      const pFloor = pp + pr * placementPoints[3];
      let clinched = true;
      for (const q of chances) {
        if (q.id === p.id) continue;
        const [qp, qs, qr] = after(q);
        if (maxPossible(qp, qs, qr) >= pFloor) { clinched = false; break; }
      }
      if (clinched) return true;
    }
  }
  return false;
}
function findPlayoffDecider(state, seasonNumber, leaders) {
  return state.games.slice().reverse().find(g => {
    if (hasGuest(g) || g.exhibition || !gameSeasons(g).includes(seasonNumber)) return false;
    const entry = gameSeasonEntry(g, seasonNumber);
    const tp = entry?.titlePlayoff;
    return Array.isArray(tp) && leaders.length === tp.length && leaders.every(id => tp.includes(id) && g.finalOrder?.includes(id));
  }) || null;
}
export function titleRace(state, rows = null, seasonNumber = null) {
  const season = getSeason(state, seasonNumber);
  const table = rows ?? seasonTable(state, null, season.number);
  const fmtKind = seasonFormat(season);
  const bonus = Number(state.settings.streakBonus || 0);
  const ended = Boolean(season.winner || season.ended);

  if (fmtKind === 'round-robin-15') {
    const schedule = schedule15Status(state, season.number);
    const playedGames = schedule.filter(s => s.game).length;
    const cap = 10;
    const chances = table.map(row => {
      const remaining = Math.max(0, cap - row.games);
      const streak = row.streak ?? 0;
      const triples = Math.floor((streak % kingStreakTarget + remaining) / kingStreakTarget);
      return {
        id: row.id, points: row.points, games: row.games, streak, remaining, isFirst: false,
        maximum: row.points + remaining * placementPoints[0] + triples * bonus
      };
    });
    const underCap = ended ? [] : chances.filter(row => row.remaining > 0);
    if (season.winner) {
      return {
        phase: 'won', format: fmtKind, ended, cap, playedGames, totalGames: 15, showRace: true, oneGameFromClinch: false,
        chasing: [], underCap, contenders: [], probabilities: new Map([[season.winner, 1]]), winner: season.winner
      };
    }
    const benchmark = Math.max(...chances.map(row => row.points + row.remaining * placementPoints[3]));
    const alive = chances.filter(row => row.maximum >= benchmark);
    const probabilities = titleWinProbabilities(alive, bonus);
    const contenders = alive
      .map(row => ({ ...row, probability: probabilities.get(row.id) ?? 0 }))
      .sort((a, b) => b.probability - a.probability || b.points - a.points || b.maximum - a.maximum);
    const leaders = table.filter(row => row.points === table[0].points).map(row => row.id);
    let phase;
    if (alive.length === 1) phase = 'decided';
    else if (playedGames >= 15) phase = leaders.length === 1 ? 'decided' : 'tie';
    else phase = 'catchup';
    const chasing = phase === 'catchup' ? alive.filter(row => row.remaining > 0) : [];
    const decider = phase === 'tie' ? findPlayoffDecider(state, season.number, leaders) : null;
    const finalLeaders = alive.length === 1 ? [alive[0].id] : leaders;
    const unplayedSlots = schedule.filter(s => !s.game);
    const oneGameFromClinch = phase === 'catchup' && canClinchInOneGameRR15(chances, unplayedSlots, bonus);
    const showRace = phase !== 'catchup' || playedGames > 8 || oneGameFromClinch;
    return {
      phase, format: fmtKind, ended: false, cap, playedGames, totalGames: 15, showRace, oneGameFromClinch,
      chasing, underCap, contenders, probabilities, leaders: finalLeaders, benchmark, decider
    };
  }

  if (!season?.race) {
    return { phase: 'open', format: fmtKind, ended: false, cap: null, chasing: [], underCap: [], contenders: [], probabilities: new Map() };
  }
  const cap = season.race.games;
  const chances = table.map(row => {
    const remaining = Math.max(0, cap - row.games);
    const streak = row.streak ?? 0;
    const triples = Math.floor((streak % kingStreakTarget + remaining) / kingStreakTarget);
    return {
      id: row.id, points: row.points, games: row.games, streak, remaining,
      isFirst: row.id === season.race.first,
      maximum: row.points + remaining * placementPoints[0] + triples * bonus
    };
  });
  const underCap = ended ? [] : chances.filter(row => row.remaining > 0);
  if (season.winner) {
    return { phase: 'won', format: fmtKind, ended, cap, chasing: [], underCap, contenders: [], probabilities: new Map([[season.winner, 1]]), winner: season.winner };
  }
  const benchmark = Math.max(...chances.map(row => row.points + row.remaining * placementPoints[3]));
  const chasing = chances.filter(row => row.remaining > 0 && row.maximum >= benchmark);
  const alive = chances.filter(row => row.maximum >= benchmark);
  const probabilities = titleWinProbabilities(alive, bonus);
  const contenders = chances
    .filter(row => row.isFirst || row.maximum >= benchmark)
    .map(row => ({ ...row, probability: probabilities.get(row.id) ?? 0 }))
    .sort((a, b) => b.probability - a.probability || b.points - a.points || b.maximum - a.maximum);
  const leaders = table.filter(row => row.points === table[0].points).map(row => row.id);
  const phase = alive.length === 1 ? 'decided' : chasing.length ? 'catchup' : leaders.length === 1 ? 'decided' : 'tie';
  const finalLeaders = alive.length === 1 ? [alive[0].id] : leaders;
  const decider = phase === 'tie' ? findPlayoffDecider(state, season.number, leaders) : null;
  return { phase, format: fmtKind, ended: false, cap, chasing: phase === 'catchup' ? chasing : [], underCap, contenders, probabilities, leaders: finalLeaders, benchmark, decider };
}
function closeSeasonActiveGames(state, seasonNumber) {
  for (const game of [...(state.paused || []), state.active]) {
    if (game && !hasGuest(game) && gameSeasons(game).includes(seasonNumber)) {
      resumeLeagueGame(state, game);
    }
  }
}
function syncSingleSeason(state, season, games, at, legacy) {
  if (season.winner) {
    const newlyEnded = !season.ended;
    season.ended = true;
    if (!season.endedAt && (season.wonAt || at)) season.endedAt = season.wonAt || at;
    if (!season.finalTable) season.finalTable = leagueRows(state, games, season.number);
    if (newlyEnded) closeSeasonActiveGames(state, season.number);
    return;
  }
  const rows = leagueRows(state, games, season.number);
  if (seasonFormat(season) === 'target' && !season.race) {
    let race = makeRace(rows, state.settings.target);
    if (!race) return;
    if (legacy && season.number === 1) {
      const sGames = games.filter(g => g.finalOrder?.length === 4 && !hasGuest(g) && !g.exhibition && gameSeasons(g).includes(1));
      for (let i = 0; i < sGames.length; i++) {
        const end = sGames[i].finishedAt;
        const adjustments = state.adjustments.filter(a => !end || !a.at || Date.parse(a.at) <= Date.parse(end));
        const atGame = leagueRows({ ...state, adjustments }, sGames.slice(0, i + 1), 1);
        const first = makeRace(atGame, state.settings.target);
        if (first) { race = first; break; }
      }
    }
    season.race = race;
  }
  const status = titleRace(state, rows, season.number);
  let winner = status.phase === 'decided' ? status.leaders[0] : null;
  if (status.decider && status.leaders.includes(status.decider.finalOrder[0])) {
    winner = status.decider.finalOrder[0];
    season.deciderId = status.decider.id;
  }
  if (status.phase === 'tie' && status.leaders.includes(season.playoffWinner)) winner = season.playoffWinner;
  if (winner) {
    season.winner = winner;
    season.ended = true;
    season.finalTable = rows;
    season.name = state.settings.name;
    if (at) {
      season.wonAt = at;
      season.endedAt = at;
    }
    closeSeasonActiveGames(state, season.number);
  }
}
export function syncChampionship(state, at) {
  const legacy = !state.seasons;
  state.seasons ??= [{ number: 1 }];
  const games = completedLeagueGames(state);
  for (const season of state.seasons) {
    syncSingleSeason(state, season, games, at, legacy);
  }
}
export function recordPlayoffWinner(state, id, seasonNumber = null) {
  const season = getSeason(state, seasonNumber);
  const race = titleRace(state, null, season.number);
  if (race.phase !== 'tie' || !race.leaders.includes(id)) {
    throw Error('اختار بطل الدوري من المتعادلين.');
  }
  season.playoffWinner = id;
  if (race.decider) season.deciderId = race.decider.id;
}
export function seasonLineupCheck(state, seats, seasonNumber) {
  const season = getSeason(state, seasonNumber);
  if (!season) return { ok: false, reason: 'الدوري غير موجود.' };
  const race = titleRace(state, null, season.number);
  const sName = seasonTitle(season);
  if (race.phase === 'won' || race.ended) return { ok: false, reason: sName + ' اتحسم وانتهى.' };

  if (race.format === 'round-robin-15') {
    const key = lineupKey(seats);
    const schedule = schedule15Status(state, season.number);
    const slot = schedule.find(s => s.key === key);
    if (!slot) return { ok: false, reason: 'اختار ٤ لعيبة من الستة.' };
    if (race.phase === 'tie' && race.leaders.every(id => seats.includes(id))) {
      return {
        ok: true,
        entry: { titlePlayoff: [...race.leaders], leaguePlayers: [] },
        fillers: seats.filter(id => !race.leaders.includes(id)),
        note: 'بُولة فاصلة على النجمة في ' + sName
      };
    }
    if (slot.game) {
      return { ok: false, reason: 'التشكيلة دي (مباراة #' + fmt(slot.number) + ') اتلعبت بالفعل في ' + sName + '.' };
    }
    const warn = slot.ongoing ? ' · مفتوحة في بولة تانية' : '';
    return {
      ok: true,
      entry: { leaguePlayers: [...seats] },
      fillers: [],
      scheduleNumber: slot.number,
      note: 'مباراة #' + fmt(slot.number) + ' من ١٥' + warn
    };
  }

  const eligible = race.underCap.filter(row => seats.includes(row.id)).map(row => row.id);
  if (race.phase === 'won') {
    if (eligible.length) {
      return {
        ok: true,
        entry: { leaguePlayers: eligible },
        fillers: seats.filter(id => !eligible.includes(id)),
        note: eligible.length === 4 ? 'تتحسب للأربعة' : 'تتحسب لـ ' + fmt(eligible.length) + ' · الباقي كمالة عدد'
      };
    }
    return { ok: false, reason: 'الكل كمّل ' + fmt(race.cap) + ' بولة و' + sName + ' اتحسم.' };
  }
  if (race.phase === 'tie') {
    if (race.leaders.every(id => seats.includes(id))) {
      return {
        ok: true,
        entry: { titlePlayoff: [...race.leaders], leaguePlayers: eligible },
        fillers: seats.filter(id => !race.leaders.includes(id) && !eligible.includes(id)),
        note: 'بُولة فاصلة على النجمة'
      };
    }
    if (eligible.length) {
      return {
        ok: true,
        entry: { leaguePlayers: eligible },
        fillers: seats.filter(id => !eligible.includes(id)),
        note: 'إكمال مؤجلات المراكز'
      };
    }
    return { ok: false, reason: 'اختار كل المتعادلين على الدوري في البُولة الفاصلة.' };
  }
  if (race.phase === 'catchup') {
    if (!eligible.length) {
      return { ok: false, reason: 'الأربعة كمّلوا الحد الأقصى (' + fmt(race.cap) + ' بولة) في ' + sName + '.' };
    }
    return {
      ok: true,
      entry: { leaguePlayers: eligible },
      fillers: seats.filter(id => !eligible.includes(id)),
      note: eligible.length === 4 ? 'تتحسب للأربعة' : 'تتحسب لـ ' + fmt(eligible.length) + ' · الباقي كمالة عدد'
    };
  }
  return { ok: true, entry: {}, fillers: [], note: 'تتحسب للأربعة' };
}
export function leagueLineup(state, seats, options = {}) {
  const active = activeSeasons(state);
  const fallbackNumber = active.at(-1)?.number ?? currentSeason(state)?.number ?? 1;
  if (hasGuest({ seats })) return { seasonNumber: fallbackNumber };
  if (options.friendly) {
    return { seasonNumber: fallbackNumber, seasons: [], exhibition: true, leaguePlayers: [] };
  }
  const chosen = Array.isArray(options.seasons)
    ? [...new Set(options.seasons.map(Number).filter(n => Number.isSafeInteger(n) && n >= 1))].sort((a, b) => a - b)
    : (active.length ? [active.at(-1).number] : [fallbackNumber]);
  if (!chosen.length) {
    throw Error('اختار دوري واحد على الأقل، أو علّم «بُولة ودّية».');
  }
  const seasonEntries = {};
  for (const num of chosen) {
    const check = seasonLineupCheck(state, seats, num);
    if (!check.ok) throw Error(check.reason);
    seasonEntries[String(num)] = check.entry;
  }
  if (chosen.length === 1) {
    const num = chosen[0];
    return { seasonNumber: num, seasons: [num], ...seasonEntries[String(num)] };
  }
  return { seasonNumber: chosen[0], seasons: chosen, seasonEntries };
}
export function parkActiveTable(state, at = new Date().toISOString()) {
  if (!state.active) return;
  pauseTableClock(state.active, at);
  state.paused.push(state.active);
  state.active = null;
}
export function startLeagueGame(state, seats, parkGameId = null, options = {}) {
  if ((state.active?.id ?? null) !== parkGameId) throw Error('البُولة المفتوحة اتغيّرت. ارجع للقائمة واختار البُولة من جديد.');
  const entry = leagueLineup(state, seats, options);
  const next = Object.assign(newGame(seats, state.settings), entry);
  parkActiveTable(state, next.startedAt);
  state.active = next;
}
export function resumeLeagueGame(state, game) {
  if (hasGuest(game) || game.exhibition) return;
  const list = gameSeasons(game);
  const validSeasons = [];
  const nextEntries = {};
  for (const num of list) {
    const season = (state.seasons || [{ number: 1 }]).find(s => s.number === num);
    if (!season || season.winner || season.ended) continue;
    const race = titleRace(state, null, num);
    const prevEntry = gameSeasonEntry(game, num);
    if (race.format === 'round-robin-15') {
      const slot = schedule15Status(state, num).find(s => s.key === lineupKey(game.seats));
      if (prevEntry?.titlePlayoff?.length && race.phase === 'tie' && race.leaders.every(id => prevEntry.titlePlayoff.includes(id))) {
        validSeasons.push(num);
        nextEntries[String(num)] = { titlePlayoff: [...prevEntry.titlePlayoff], leaguePlayers: [] };
      } else if (slot && !slot.game) {
        validSeasons.push(num);
        nextEntries[String(num)] = { leaguePlayers: [...game.seats] };
      }
      continue;
    }
    const previous = prevEntry?.leaguePlayers || game.seats;
    const eligible = race.underCap.filter(row => previous.includes(row.id)).map(row => row.id);
    if (race.phase === 'open') {
      validSeasons.push(num);
      nextEntries[String(num)] = {};
    } else if (race.phase === 'won' || race.phase === 'catchup') {
      if (eligible.length) {
        validSeasons.push(num);
        nextEntries[String(num)] = { leaguePlayers: eligible };
      }
    } else if (race.phase === 'tie') {
      const isPlayoff = Array.isArray(prevEntry?.titlePlayoff) && prevEntry.titlePlayoff.length > 0 && race.leaders.every(id => prevEntry.titlePlayoff.includes(id));
      if (isPlayoff) {
        validSeasons.push(num);
        nextEntries[String(num)] = {
          titlePlayoff: [...prevEntry.titlePlayoff],
          leaguePlayers: race.underCap.filter(row => !prevEntry.titlePlayoff.includes(row.id) && game.seats.includes(row.id)).map(row => row.id)
        };
      } else if (eligible.length) {
        validSeasons.push(num);
        nextEntries[String(num)] = { leaguePlayers: eligible };
      }
    }
  }
  if (!validSeasons.length) {
    game.exhibition = true;
    game.seasons = [];
    game.leaguePlayers = [];
    delete game.seasonEntries;
    delete game.titlePlayoff;
    return;
  }
  game.seasonNumber = validSeasons[0];
  game.seasons = validSeasons;
  if (validSeasons.length === 1) {
    const e = nextEntries[String(validSeasons[0])];
    delete game.seasonEntries;
    if (e.leaguePlayers) game.leaguePlayers = e.leaguePlayers; else delete game.leaguePlayers;
    if (e.titlePlayoff) game.titlePlayoff = e.titlePlayoff; else delete game.titlePlayoff;
  } else {
    game.seasonEntries = nextEntries;
    delete game.leaguePlayers;
    delete game.titlePlayoff;
  }
}
export function continueSavedGame(state, id, parkGameId = null) {
  if (state.active?.id === id) return;
  if ((state.active?.id ?? null) !== parkGameId) throw Error('البُولة المفتوحة اتغيّرت. راجع البُولات المحفوظة.');
  const index = state.paused.findIndex(game => game.id === id);
  if (index < 0) throw Error('البُولة دي مبقتش في البُولات المحفوظة.');
  const game = state.paused[index];
  resumeLeagueGame(state, game);
  state.paused.splice(index, 1);
  const at = new Date().toISOString();
  parkActiveTable(state, at);
  resumeTableClock(game, at);
  state.active = game;
}
export function endCurrentSeason(state, seasonNumber = null, at = new Date().toISOString()) {
  const season = getSeason(state, seasonNumber);
  if (!season?.winner) throw Error('لازم المركز الأول يتحسم قبل إنهاء الدوري.');
  if (season.ended) return;
  season.finalTable = leagueRows(state, completedLeagueGames(state), season.number);
  season.ended = true;
  season.endedAt = at;
  for (const game of [...(state.paused || []), state.active]) {
    if (game && !hasGuest(game) && gameSeasons(game).includes(season.number)) {
      resumeLeagueGame(state, game);
    }
  }
}
export function openConcurrentSeason(state, format = 'round-robin-15') {
  state.seasons ??= [{ number: 1 }];
  const nextNumber = Math.max(...state.seasons.map(s => s.number)) + 1;
  const created = { number: nextNumber, format };
  state.seasons.push(created);
  return created;
}
export function followingSeason(state, format = 'round-robin-15') {
  const previous = currentSeason(state);
  if (!previous?.winner) throw Error('لازم الدوري الحالي يتحسم الأول.');
  if (!previous.ended || !previous.finalTable) previous.finalTable = leagueRows(state, completedLeagueGames(state), previous.number);
  previous.ended = true;
  state.seasons.push({ number: previous.number + 1, format });
}
