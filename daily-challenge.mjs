import { ON_SUIT_INFO, sortHandCards } from './online-engine.mjs?v=93';
import { fmt } from './game.mjs?v=93';

export function currentCairoDateKey(now = new Date()) {
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Africa/Cairo',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).formatToParts(now);
    const get = t => parts.find(p => p.type === t)?.value || '';
    const y = get('year'), m = get('month'), d = get('day');
    if (y && m && d) return y + '-' + m + '-' + d;
  } catch {}
  return now.toISOString().slice(0, 10);
}

function hashSeed32(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h || 123456789;
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function buildDailySeededDeal(dateKey = currentCairoDateKey()) {
  const rng = mulberry32(hashSeed32('el-bola-daily-v1:' + dateKey));
  const deck = [];
  for (const sc of ['S', 'H', 'C', 'D']) {
    for (let r = 14; r >= 2; r--) deck.push(sc + '-' + r);
  }
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  const starterSeat = Math.floor(rng() * 4);
  const hands = [
    sortHandCards(deck.slice(0, 13)),
    sortHandCards(deck.slice(13, 26)),
    sortHandCards(deck.slice(26, 39)),
    sortHandCards(deck.slice(39, 52))
  ];
  return { dateKey, starterSeat, deck, hands };
}

export function dailyBoardForDate(state, dateKey = currentCairoDateKey()) {
  const entriesObj = state?.dailyChallenges?.[dateKey] || {};
  return Object.values(entriesObj)
    .filter(e => e && typeof e.playerId === 'string' && Number.isFinite(e.score))
    .sort((a, b) => (b.score - a.score) || ((b.won ? 1 : 0) - (a.won ? 1 : 0)) || ((b.tricks ?? 0) - (a.tricks ?? 0)) || (Date.parse(a.at || 0) - Date.parse(b.at || 0)));
}

export function computeDailyWinCounts(state) {
  const counts = {};
  const allDays = state?.dailyChallenges || {};
  for (const entriesObj of Object.values(allDays)) {
    if (!entriesObj || typeof entriesObj !== 'object') continue;
    const ranked = Object.values(entriesObj)
      .filter(e => e && typeof e.playerId === 'string' && Number.isFinite(e.score))
      .sort((a, b) => (b.score - a.score) || ((b.won ? 1 : 0) - (a.won ? 1 : 0)) || ((b.tricks ?? 0) - (a.tricks ?? 0)) || (Date.parse(a.at || 0) - Date.parse(b.at || 0)));
    if (!ranked.length) continue;
    const topScore = ranked[0].score;
    for (const r of ranked) {
      if (r.score === topScore) counts[r.playerId] = (counts[r.playerId] || 0) + 1;
      else break;
    }
  }
  return counts;
}

export function formatDailyCallBrief(entry) {
  if (!entry) return '';
  const roleMap = { dash: 'Dash', main: 'Main', super: 'Super', with: 'With', risk: 'Risk', normal: 'Normal' };
  const rLbl = roleMap[entry.role] || 'Call';
  const sMark = entry.suit && ON_SUIT_INFO[entry.suit] ? (' ' + ON_SUIT_INFO[entry.suit].mark) : '';
  return rLbl + ' ' + fmt(entry.bid ?? 0) + sMark + ' · لمّ ' + fmt(entry.tricks ?? 0);
}

export function computeDailyClockStatus(myEntry = null, now = new Date()) {
  const DAY_MS = 86400000;
  let elapsedDayMs = 0;
  try {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Africa/Cairo',
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    }).formatToParts(now);
    const get = t => Number(parts.find(p => p.type === t)?.value || 0);
    const h = get('hour') % 24;
    const m = get('minute');
    const s = get('second');
    elapsedDayMs = ((h * 3600) + (m * 60) + s) * 1000 + (now.getMilliseconds() || 0);
  } catch {
    elapsedDayMs = ((now.getUTCHours() + 2) % 24) * 3600000 + now.getUTCMinutes() * 60000 + now.getUTCSeconds() * 1000;
  }
  const remMs = Math.max(1000, DAY_MS - elapsedDayMs);
  const startOfCairoDayMs = now.getTime() - elapsedDayMs;
  const nextMidnightMs = now.getTime() + remMs;
  const remTotalMins = Math.max(1, Math.ceil(remMs / 60000));
  const remHours = Math.floor(remTotalMins / 60);
  const remMins = remTotalMins % 60;
  const remShort = remHours > 0 ? (fmt(remHours) + 'س ' + fmt(remMins) + 'د') : (fmt(remMins) + ' دقيقة');

  if (!myEntry?.locked) {
    return {
      ready: true,
      progress: 1,
      pct: 100,
      dashoffset: '0',
      remMs,
      remHours,
      remMins,
      remShort
    };
  }

  const rawPlayedMs = myEntry.at ? Date.parse(myEntry.at) : NaN;
  const anchorMs = (Number.isFinite(rawPlayedMs) && rawPlayedMs >= startOfCairoDayMs && rawPlayedMs < nextMidnightMs)
    ? rawPlayedMs
    : startOfCairoDayMs;
  const spanMs = Math.max(60000, nextMidnightMs - anchorMs);
  const elapsedSincePlay = Math.max(0, now.getTime() - anchorMs);
  const progress = Math.min(0.992, Math.max(0.03, elapsedSincePlay / spanMs));
  const pct = Math.round(progress * 1000) / 10;
  const dashoffset = (100 - pct).toFixed(2);

  return {
    ready: false,
    progress,
    pct,
    dashoffset,
    remMs,
    remHours,
    remMins,
    remShort
  };
}
