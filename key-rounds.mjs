import { fmt, signed, isSaeeda, findOnlyOutcome, getSuit } from './game.mjs?v=90';
import { svgIcon } from './icons.mjs?v=90';

export function extractKeyRounds(game, playerNameFn) {
  if (!game || !Array.isArray(game.rounds) || !game.rounds.length || !Array.isArray(game.seats)) return [];
  const seats = game.seats;
  const running = Object.fromEntries(seats.map(id => [id, 0]));
  const candidates = [];

  game.rounds.forEach((r, idx) => {
    const rNum = idx + 1;
    const saeeda = isSaeeda(seats, r);
    const factor = r.factor || 1;
    const only = r.onlyOutcome ?? (r.results ? findOnlyOutcome(seats, r.results) : null);
    let maxGain = { id: '', delta: 0 };
    let maxDrop = { id: '', delta: 0 };
    let superPlay = null;
    let dashWin = null;
    let highRisk = null;

    const prevLeader = [...seats].sort((a, b) => running[b] - running[a])[0];
    for (const id of seats) {
      const d = Number(r.results?.[id]?.delta || 0);
      running[id] = Math.round((running[id] + d) * 1000) / 1000;
      if (d > maxGain.delta) maxGain = { id, delta: d };
      if (d < maxDrop.delta) maxDrop = { id, delta: d };
      const c = r.calls?.[id];
      const won = r.results?.[id]?.outcome === 'win';
      if (c?.role === 'super') superPlay = { id, bid: c.bid, won, delta: d };
      if (c?.role === 'dash' && won && d >= 33) dashWin = { id, delta: d };
      if ((c?.riskLevel || 0) >= 2) highRisk = { id, lvl: c.riskLevel, won, delta: d };
    }
    const newLeader = [...seats].sort((a, b) => running[b] - running[a])[0];
    const leadFlip = idx >= 3 && newLeader !== prevLeader;

    const tags = [];
    let weight = 0;
    let headline = '';
    let iconName = 'sparkle';

    if (saeeda) {
      weight += 75 + factor * 12;
      tags.push('صعايدة مشطوب');
      headline = 'صعايدة جماعية! الترابيزة كلها خسرت واترحّل الدبل';
      iconName = 'flame';
    }
    if (superPlay) {
      weight += 80 + Math.abs(superPlay.delta);
      tags.push('Super ' + fmt(superPlay.bid));
      if (!headline) {
        headline = playerNameFn(superPlay.id) + (superPlay.won ? ' ولّع الترابيزة بسوبر ناجح (' + signed(superPlay.delta) + ')' : ' خاطر بسوبر ودفع التمن (' + signed(superPlay.delta) + ')');
        iconName = 'rocket';
      }
    }
    if (only) {
      weight += 62 + Math.abs(only.type === 'onlyWin' ? maxGain.delta : maxDrop.delta);
      tags.push(only.type === 'onlyWin' ? 'Only Win' : 'Only Lose');
      if (!headline) {
        const oid = only.playerId;
        const od = r.results?.[oid]?.delta || 0;
        headline = playerNameFn(oid) + (only.type === 'onlyWin' ? ' خطف الراوند لوحده Only Win (' + signed(od) + ')' : ' شال الليلة لوحده Only Lose (' + signed(od) + ')');
        iconName = only.type === 'onlyWin' ? 'bolt' : 'heartCrack';
      }
    }
    if (factor >= 4 && !saeeda) {
      weight += 65 + factor * 10;
      tags.push('مضاعف ×' + fmt(factor));
      if (!headline) {
        headline = 'راوند ناري ×' + fmt(factor) + (maxGain.id ? ' — ' + playerNameFn(maxGain.id) + ' (' + signed(maxGain.delta) + ')' : '');
        iconName = 'flame';
      }
    } else if (factor === 2 && (Math.abs(maxGain.delta) >= 44 || Math.abs(maxDrop.delta) >= 44)) {
      weight += 44 + Math.max(Math.abs(maxGain.delta), Math.abs(maxDrop.delta));
      tags.push('دبل ×٢');
    }
    if (highRisk) {
      weight += 45 + highRisk.lvl * 12;
      tags.push('ريسك ×' + fmt(highRisk.lvl));
      if (!headline) {
        headline = playerNameFn(highRisk.id) + (highRisk.won ? ' قفّل ريسك ×' + fmt(highRisk.lvl) + ' بنجاح' : ' وقع في ريسك ×' + fmt(highRisk.lvl));
        iconName = 'dice';
      }
    }
    if (dashWin && !headline) {
      weight += 38 + dashWin.delta;
      tags.push('داش أندر');
      headline = playerNameFn(dashWin.id) + ' قفّل داش مستريح (' + signed(dashWin.delta) + ')';
      iconName = 'shades';
    }
    if (leadFlip) {
      weight += 34;
      tags.push('انقلاب صدارة');
      if (!headline) {
        headline = playerNameFn(newLeader) + ' خطف الصدارة من ' + playerNameFn(prevLeader);
        iconName = 'crown';
      }
    }

    const swing = maxGain.delta - maxDrop.delta;
    if (weight > 0 || swing >= 55) {
      if (!headline) headline = (maxGain.id ? playerNameFn(maxGain.id) + ' حصد ' + signed(maxGain.delta) : 'تحوّل كبير في السكور');
      candidates.push({
        roundIndex: idx,
        roundNumber: rNum,
        weight: weight + swing * 0.45,
        tags: tags.slice(0, 3),
        headline,
        iconName,
        factor,
        saeeda,
        change: Boolean(r.change),
        suit: r.change ? r.changeSuit : (r.spec?.suit || ''),
        totalsSnapshot: { ...running },
        round: r
      });
    }
  });

  return candidates
    .sort((a, b) => b.weight - a.weight)
    .slice(0, 6)
    .sort((a, b) => a.roundIndex - b.roundIndex);
}

export function renderKeyRoundsScrubber(game, activeIdx, { playerNameFn, escFn }) {
  const keyRounds = extractKeyRounds(game, playerNameFn);
  if (!keyRounds.length) return '';
  const safeIdx = Math.max(0, Math.min(keyRounds.length - 1, Number(activeIdx) || 0));
  const cur = keyRounds[safeIdx];
  const seats = game.finalOrder || game.seats || [];

  const pills = keyRounds.map((kr, i) => {
    const on = i === safeIdx;
    const tag0 = kr.tags[0] || ('ر' + fmt(kr.roundNumber));
    return '<button type="button" class="kr-step-pill' + (on ? ' is-active' : '') + '" data-action="pick-key-round" data-value="' + i + '" aria-pressed="' + on + '">' +
      '<b>ر' + fmt(kr.roundNumber) + '</b><small>' + escFn(tag0) + '</small></button>';
  }).join('');

  const suitObj = cur.suit ? getSuit(cur.suit) : null;
  const suitBadge = suitObj ? '<span class="chip">' + suitObj.mark + ' ' + escFn(suitObj.name) + (cur.change ? ' (Change)' : '') + '</span>' : '';
  const multBadge = cur.factor > 1 ? '<span class="chip gold">×' + fmt(cur.factor) + '</span>' : '';
  const tagChips = cur.tags.map(t => '<span class="chip">' + escFn(t) + '</span>').join('');

  const seatCards = seats.map(id => {
    const call = cur.round.calls?.[id];
    const res = cur.round.results?.[id];
    const won = res?.outcome === 'win';
    const delta = res?.delta ?? 0;
    const snap = cur.totalsSnapshot[id] ?? 0;
    const roleMap = { dash: 'Dash', main: 'Main', super: 'Super', with: 'With', risk: 'Risk', normal: 'Normal' };
    const cStr = call ? ((roleMap[call.role] || 'Call') + ' ' + fmt(call.bid ?? 0) + (call.riskLevel ? ' · R×' + fmt(call.riskLevel) : '')) : '—';
    return '<div class="kr-player-box ' + (cur.saeeda ? 'is-saeeda' : (won ? 'is-win' : 'is-loss')) + '">' +
      '<div class="kr-p-top"><strong>' + escFn(playerNameFn(id)) + '</strong><b dir="ltr">' + (cur.saeeda ? 'مشطوب' : signed(delta)) + '</b></div>' +
      '<div class="kr-p-sub"><span>' + escFn(cStr) + '</span><small>الإجمالي: <bdi dir="ltr">' + fmt(snap) + '</bdi></small></div>' +
    '</div>';
  }).join('');

  const prevDisabled = safeIdx <= 0 ? ' disabled' : '';
  const nextDisabled = safeIdx >= keyRounds.length - 1 ? ' disabled' : '';

  return '<section class="panel key-rounds-panel" aria-label="أهم لقطات الحسم">' +
    '<div class="box-head"><h2>' + svgIcon('flame', 21) + 'أهم راوندات الحسم (Key Rounds)</h2>' +
      '<div class="kr-nav-arrows">' +
        '<button type="button" class="btn quiet compact-btn" data-action="step-key-round" data-value="-1"' + prevDisabled + '>السابق</button>' +
        '<span class="kr-counter">' + fmt(safeIdx + 1) + ' / ' + fmt(keyRounds.length) + '</span>' +
        '<button type="button" class="btn quiet compact-btn" data-action="step-key-round" data-value="1"' + nextDisabled + '>التالي</button>' +
      '</div>' +
    '</div>' +
    '<div class="kr-timeline" role="tablist">' + pills + '</div>' +
    '<div class="kr-stage">' +
      '<div class="kr-headline">' +
        '<span class="rec-vec-ico">' + svgIcon(cur.iconName, 20) + '</span>' +
        '<div><strong>راوند ' + fmt(cur.roundNumber) + ' · ' + escFn(cur.headline) + '</strong><div class="kr-badges">' + multBadge + suitBadge + tagChips + '</div></div>' +
      '</div>' +
      '<div class="kr-players-grid">' + seatCards + '</div>' +
    '</div>' +
  '</section>';
}

export function computeMatchHighlightsSummary(game, seatsInfo) {
  if (!game || !Array.isArray(game.rounds) || !seatsInfo?.length) return null;
  let biggestSwing = null;
  const winsCount = [0, 0, 0, 0];
  const onlyWins = [0, 0, 0, 0];

  game.rounds.forEach((r, rIdx) => {
    seatsInfo.forEach((st, sIdx) => {
      const res = r.results?.[st.id];
      if (!res) return;
      if (res.outcome === 'win') winsCount[sIdx]++;
      if (r.onlyOutcome?.type === 'onlyWin' && r.onlyOutcome?.playerId === st.id) onlyWins[sIdx]++;
      if (Number.isFinite(res.delta) && res.delta > 0 && (!biggestSwing || res.delta > biggestSwing.delta)) {
        biggestSwing = { seatIdx: sIdx, name: st.nickname || st.name, delta: res.delta, roundNum: rIdx + 1 };
      }
    });
  });

  let mostRoundsIdx = 0;
  for (let i = 1; i < 4; i++) {
    if (winsCount[i] > winsCount[mostRoundsIdx]) mostRoundsIdx = i;
  }

  return {
    biggestSwing,
    winsCount,
    onlyWins,
    mostRoundsSeat: { seatIdx: mostRoundsIdx, name: seatsInfo[mostRoundsIdx]?.nickname || seatsInfo[mostRoundsIdx]?.name, wins: winsCount[mostRoundsIdx] }
  };
}
