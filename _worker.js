const KEY = 'league-events-v1';
const MATCH_PREFIX = 'online-match-v1:';
const ALLOWED = new Set(['game', 'round', 'adjustment', 'config', 'live', 'placement', 'restart', 'undo', 'delete', 'account', 'room', 'daily']);

const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status,
  headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }
});

const ON_SUITS = ['sans', 'spades', 'hearts', 'diamonds', 'clubs'];
const ON_CARD_SUITS = ['spades', 'hearts', 'clubs', 'diamonds'];
const ON_SUIT_INFO = {
  sans:     { id: 'sans',     code: 'N', mark: '☀',  name: 'صنز',   rank: 4, warm: false },
  spades:   { id: 'spades',   code: 'S', mark: '♠',  name: 'سبيد',  rank: 3, warm: false },
  hearts:   { id: 'hearts',   code: 'H', mark: '♥',  name: 'هارت',  rank: 2, warm: true  },
  diamonds: { id: 'diamonds', code: 'D', mark: '♦',  name: 'كارو',  rank: 1, warm: true  },
  clubs:    { id: 'clubs',    code: 'C', mark: '♣',  name: 'تريفل', rank: 0, warm: false }
};
const CODE_TO_SUIT = { S: 'spades', H: 'hearts', C: 'clubs', D: 'diamonds' };
const RANK_LABELS = { 14: 'A', 13: 'K', 12: 'Q', 11: 'J', 10: '10', 9: '9', 8: '8', 7: '7', 6: '6', 5: '5', 4: '4', 3: '3', 2: '2' };
const SUPER_LOSS = [32, 40, 50, 60, 72, 85];
const SPECIAL_ROLES = new Set(['dash', 'main', 'risk', 'with', 'super']);

function sha256Hex(input) {
  const msg = new TextEncoder().encode(String(input ?? ''));
  const K = [
    0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,
    0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
    0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,
    0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
    0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,
    0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
    0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,
    0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2
  ];
  let H = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
  const bitLen = msg.length * 8;
  const padLen = ((msg.length + 9 + 63) & ~63);
  const buf = new Uint8Array(padLen);
  buf.set(msg);
  buf[msg.length] = 0x80;
  const dv = new DataView(buf.buffer);
  dv.setUint32(padLen - 4, bitLen >>> 0, false);
  const W = new Int32Array(64);
  const rotr = (x, n) => (x >>> n) | (x << (32 - n));
  for (let off = 0; off < padLen; off += 64) {
    for (let i = 0; i < 16; i++) W[i] = dv.getInt32(off + i * 4, false);
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(W[i-15],7) ^ rotr(W[i-15],18) ^ (W[i-15] >>> 3);
      const s1 = rotr(W[i-2],17) ^ rotr(W[i-2],19) ^ (W[i-2] >>> 10);
      W[i] = (W[i-16] + s0 + W[i-7] + s1) | 0;
    }
    let [a,b,c,d,e,f,g,h] = H;
    for (let i = 0; i < 64; i++) {
      const S1 = rotr(e,6) ^ rotr(e,11) ^ rotr(e,25);
      const ch = (e & f) ^ (~e & g);
      const t1 = (h + S1 + ch + K[i] + W[i]) | 0;
      const S0 = rotr(a,2) ^ rotr(a,13) ^ rotr(a,22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const t2 = (S0 + maj) | 0;
      h=g; g=f; f=e; e=(d+t1)|0; d=c; c=b; b=a; a=(t1+t2)|0;
    }
    H = [(H[0]+a)|0,(H[1]+b)|0,(H[2]+c)|0,(H[3]+d)|0,(H[4]+e)|0,(H[5]+f)|0,(H[6]+g)|0,(H[7]+h)|0];
  }
  return H.map(x => (x >>> 0).toString(16).padStart(8, '0')).join('');
}

function makeSeatCommit(token) {
  return sha256Hex('online-seat-v1:' + String(token || ''));
}

function matchSeatByToken(match, token) {
  if (!match || !token) return -1;
  const commit = makeSeatCommit(token);
  return match.seats.findIndex(s => (s.tokenCommit && s.tokenCommit === commit) || (s.seatToken && s.seatToken === token));
}

function parseCard(cardCode) {
  const [sc, rk] = String(cardCode || '').split('-');
  const suit = CODE_TO_SUIT[sc] || 'spades';
  const rank = Number(rk) || 2;
  const info = ON_SUIT_INFO[suit];
  return { code: sc + '-' + rank, suit, suitCode: sc, rank, label: RANK_LABELS[rank] || String(rank), mark: info.mark, warm: info.warm };
}

function buildDeck52() {
  const deck = [];
  for (const sc of ['S', 'H', 'C', 'D']) {
    for (let r = 14; r >= 2; r--) deck.push(sc + '-' + r);
  }
  return deck;
}

function shuffleArray(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    let rnd;
    if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
      const u = new Uint32Array(1);
      crypto.getRandomValues(u);
      rnd = u[0] / 4294967296;
    } else {
      rnd = Math.random();
    }
    const j = Math.floor(rnd * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function sortHandCards(cards, sortAsc = false) {
  const suitOrder = { S: 0, H: 1, C: 2, D: 3 };
  return [...cards].sort((a, b) => {
    const ca = parseCard(a), cb = parseCard(b);
    if (suitOrder[ca.suitCode] !== suitOrder[cb.suitCode]) return suitOrder[ca.suitCode] - suitOrder[cb.suitCode];
    return sortAsc ? (ca.rank - cb.rank) : (cb.rank - ca.rank);
  });
}

const ONLINE_BANTER_ITEMS = Object.freeze([
  Object.freeze({ key: 'e_laugh', text: 'ضحك', isEmoji: true, icon: 'e_laugh' }),
  Object.freeze({ key: 'e_fire', text: 'نار', isEmoji: true, icon: 'e_fire' }),
  Object.freeze({ key: 'e_cry', text: 'دموع', isEmoji: true, icon: 'e_cry' }),
  Object.freeze({ key: 'e_skull', text: 'كوز', isEmoji: true, icon: 'e_skull' }),
  Object.freeze({ key: 'e_crown', text: 'كينج', isEmoji: true, icon: 'e_crown' }),
  Object.freeze({ key: 'e_eyes', text: 'مراقبك', isEmoji: true, icon: 'e_eyes' }),
  Object.freeze({ key: 'hurry', text: 'انجز يا عم!', isEmoji: false, icon: 'clock' }),
  Object.freeze({ key: 'dash', text: 'داش مستريح', isEmoji: false, icon: 'shades' }),
  Object.freeze({ key: 'busted', text: 'بلعت!', isEmoji: false, icon: 'bolt' }),
  Object.freeze({ key: 'saeeda', text: 'صعايدة يا رجالة', isEmoji: false, icon: 'flame' }),
  Object.freeze({ key: 'kooz', text: 'منوّر يا كوز', isEmoji: false, icon: 'skull' }),
  Object.freeze({ key: 'risk', text: 'ريسك عالي!', isEmoji: false, icon: 'dice' }),
  Object.freeze({ key: 'satr', text: 'يا ساتر!', isEmoji: false, icon: 'warning' }),
  Object.freeze({ key: 'gg', text: 'لعيب والله', isEmoji: false, icon: 'crown' })
]);
const ONLINE_BANTER_MAP = Object.freeze(Object.fromEntries(ONLINE_BANTER_ITEMS.map(item => [item.key, item])));

const SAIDI_BOT_NAMES = Object.freeze([
  'هريدي', 'محمدين', 'صميدة', 'عوضين', 'حسانين', 'بكري',
  'شحتة', 'زناتي', 'مغاوري', 'عتريس', 'همّام', 'خلف', 'فرغلي', 'دسوقي'
]);

function pickRandomSaidiNames(count, usedNames = new Set()) {
  const pool = shuffleArray(SAIDI_BOT_NAMES.filter(n => !usedNames.has(n)));
  const out = [];
  for (let i = 0; i < count; i++) out.push(pool[i] || ('بوت ' + (i + 1)));
  return out;
}

function pushOnlineEvent(match, ev) {
  if (!match) return;
  match.eventSeq = (match.eventSeq || 0) + 1;
  if (!Array.isArray(match.events)) match.events = [];
  match.events.push({
    seq: match.eventSeq,
    roundIndex: match.cur?.roundIndex ?? match.rounds.length,
    at: Date.now(),
    ...ev
  });
  if (match.events.length > 32) match.events = match.events.slice(-32);
}

const ONLINE_LENGTH_MODES = ['daily', 'micro', 'mini', 'full'];

function normalizeOnlineLength(mode) {
  return ONLINE_LENGTH_MODES.includes(mode) ? mode : 'full';
}

function botDelayForSpeed(speed) {
  if (speed === 'instant') return { actMs: 115, dashMs: 75, trickPauseMs: 960 };
  if (speed === '2x') return { actMs: 380, dashMs: 310, trickPauseMs: 1150 };
  return { actMs: 850, dashMs: 780, trickPauseMs: 1380 };
}

function buildOnlinePlan(lengthMode = 'full') {
  const mode = normalizeOnlineLength(lengthMode);
  if (mode === 'daily') {
    return [{ kind: 'normal' }];
  }
  if (mode === 'micro') {
    return [
      ...Array.from({ length: 5 }, () => ({ kind: 'normal' })),
      { kind: 'double' }
    ];
  }
  if (mode === 'mini') {
    return [
      ...Array.from({ length: 5 }, () => ({ kind: 'normal' })),
      { kind: 'double' },
      ...ON_SUITS.map(suit => ({ kind: 'color', suit }))
    ];
  }
  return [
    ...Array.from({ length: 13 }, () => ({ kind: 'normal' })),
    { kind: 'double' },
    ...ON_SUITS.map(suit => ({ kind: 'color', suit }))
  ];
}

function standardOnlinePlan(mode = 'full') {
  return buildOnlinePlan(mode);
}

function isAuctionSpec(spec) {
  return ['normal', 'double', 'extra', 'saeedaDouble'].includes(spec?.kind);
}

function suitStrength(suit) {
  return ON_SUIT_INFO[suit]?.rank ?? -1;
}

function isHigherAuctionCall(bid, suit, highCall) {
  if (!Number.isInteger(bid) || bid < 4 || bid > 13 || suitStrength(suit) < 0) return false;
  if (!highCall) return true;
  if (bid > highCall.bid) return true;
  return bid === highCall.bid && suitStrength(suit) > suitStrength(highCall.suit);
}

function getAuctionStarter(match, roundIdx = match.rounds.length) {
  let count = 0;
  for (let i = 0; i < roundIdx; i++) {
    const sp = match.rounds[i]?.spec ?? match.plan[i];
    if (isAuctionSpec(sp)) count++;
  }
  return count % 4;
}

function getColorOrder(match, spec) {
  const holder = match.colorRiskHolder >= 0 ? match.colorRiskHolder : 0;
  const step = Math.max(0, ON_SUITS.indexOf(spec.rotationSuit || spec.suit));
  const riskIdx = (spec.riskSeat !== undefined && spec.riskSeat >= 0) ? spec.riskSeat : ((holder + step) % 4);
  return [(riskIdx + 1) % 4, (riskIdx + 2) % 4, (riskIdx + 3) % 4, riskIdx];
}

function isSeatBot(seat) {
  return !seat || seat.kind === 'bot' || Boolean(seat.botReplaced);
}

function activeHumanIndices(match) {
  return [0, 1, 2, 3].filter(i => !isSeatBot(match.seats[i]));
}

function curRedealCount(match) {
  return match?._redealsOnRound0 || 0;
}

function dealCurrentRound(match, nowMs = Date.now(), banner = '') {
  if (match.rounds.length === 0 && match.cur) {
    match._redealsOnRound0 = (match._redealsOnRound0 || 0) + 1;
  }
  const idx = match.rounds.length;
  const spec = match.plan[idx];
  if (!spec) {
    finalizeOnlineMatch(match, nowMs);
    return match;
  }
  const useSeeded = idx === 0 && Array.isArray(match.seededDeck) && match.seededDeck.length === 52 && !curRedealCount(match);
  const deck = useSeeded ? [...match.seededDeck] : shuffleArray(buildDeck52());
  const hands = [
    sortHandCards(deck.slice(0, 13)),
    sortHandCards(deck.slice(13, 26)),
    sortHandCards(deck.slice(26, 39)),
    sortHandCards(deck.slice(39, 52))
  ];
  const avoidDealt = hands.map(h => new Set(h.map(c => String(c).split('-')[0])).size < 4);
  const avoidNames = (match.seats || []).filter((_, i) => avoidDealt[i]).map(s => s.nickname || s.name);
  const initBanner = banner || (avoidNames.length ? ('أفويد في الراوند ده · ' + avoidNames.join('، ')) : '');
  if (spec.kind === 'color' && match.colorRiskHolder < 0) {
    const holder = hands.findIndex(h => h.includes('C-2'));
    match.colorRiskHolder = holder >= 0 ? holder : 0;
  }
  const timerMs = (match.timerSec || 15) * 1000;
  const cur = {
    roundIndex: idx,
    spec: { ...spec },
    startedAt: new Date(nowMs).toISOString(),
    initialHands: hands.map(h => [...h]),
    hands,
    avoidDealt,
    voidSuits: [[], [], [], []],
    redealUsedBy: [],
    restartVote: null,
    banner: initBanner,
    bannerUntil: initBanner ? nowMs + 4200 : 0,
    phase: spec.kind === 'color' ? 'color_bid' : 'dash_prompt',
    dashAnswers: [null, null, null, null],
    dashed: [false, false, false, false],
    auctionStarter: (idx === 0 && Number.isInteger(match.seededStarter)) ? (match.seededStarter % 4) : (isAuctionSpec(spec) ? getAuctionStarter(match, idx) : 0),
    colorOrder: spec.kind === 'color' ? getColorOrder(match, spec) : [],
    highCall: null,
    passed: [false, false, false, false],
    acted: [false, false, false, false],
    withJoin: [null, null, null, null],
    pendingChange: null,
    change: false,
    changeBy: -1,
    changeSuit: '',
    callerSeat: -1,
    trumpSuit: spec.kind === 'color' ? spec.suit : '',
    tricksOrder: [],
    tricksPos: 0,
    colorPos: 0,
    rawBids: [null, null, null, null],
    calls: [null, null, null, null],
    riskSeat: -1,
    riskLevel: 0,
    totalBid: 0,
    turnSeat: -1,
    turnStartedAt: nowMs,
    deadline: nowMs + timerMs,
    trickNum: 1,
    leadSeat: -1,
    trick: [],
    trickWinnerSeat: -1,
    trickPauseUntil: 0,
    lastTrick: [],
    tricksWon: [0, 0, 0, 0],
    voteKind: '',
    voteOptions: [],
    votes: {},
    voteTieCount: 0,
    doubleChoice: '',
    replayChoice: '',
    summary: null,
    summaryUntil: 0
  };
  if (spec.kind === 'color') {
    cur.turnSeat = cur.colorOrder[0];
  }
  match.cur = cur;
  match.revision = (match.revision || 0) + 1;
  match.updatedAt = new Date(nowMs).toISOString();
  return match;
}

function createOnlineMatch(room, cfg = {}, nowMs = Date.now()) {
  if (!room || !Array.isArray(room.seats) || room.seats.some(s => !s)) {
    throw Error('لازم الـ ٤ كراسي يكتملوا قبل بدء البولة.');
  }
  if (room.scope === 'league' && room.seats.some(s => s.kind !== 'member')) {
    throw Error('بولة الدوري الرسمي لازم تكون بـ ٤ لعيبة أعضاء بدون بوتات أو ضيوف.');
  }
  const startedWithBots = room.seats.some(s => s?.kind === 'bot');
  const tintPool = shuffleArray([0, 1, 2, 3, 4, 5]);
  const existingNames = new Set(room.seats.filter(Boolean).map(s => s.nickname || s.name).filter(Boolean));
  const saidiPool = pickRandomSaidiNames(4, existingNames);
  let saidiCursor = 0;
  const usedIds = new Set();
  const seats = room.seats.map((s, idx) => {
    let id = s.id;
    const isGenericBotName = !s.nickname || /^BOT(\s*\d+)?$/i.test(String(s.nickname).trim()) || /^Bot\s*\d*$/i.test(String(s.name || '').trim());
    const botFunName = s.kind === 'bot'
      ? (isGenericBotName ? saidiPool[saidiCursor++] : (s.nickname || s.name))
      : '';
    if (s.kind === 'bot') id = 'guest:' + encodeURIComponent('BOT-' + (idx + 1));
    else if (s.kind === 'guest' && !String(id).startsWith('guest:')) {
      id = 'guest:' + encodeURIComponent(s.nickname || s.name || ('GUEST-' + (idx + 1)));
    }
    if (usedIds.has(id)) id = id + '-' + (idx + 1);
    usedIds.add(id);
    return {
      index: idx,
      id,
      kind: s.kind || 'member',
      name: s.kind === 'bot' ? botFunName : (s.name || ('لاعب ' + (idx + 1))),
      nickname: s.kind === 'bot' ? botFunName : (s.nickname || s.name || ('P' + (idx + 1))),
      tokenCommit: s.tokenCommit || '',
      seatToken: s.seatToken || '',
      botTint: Number.isInteger(s.botTint) ? s.botTint : tintPool[idx % tintPool.length],
      strikes: 0,
      botReplaced: s.kind === 'bot'
    };
  });
  const match = {
    id: room.matchId || ('online-' + String(room.code || 'room').toLowerCase() + '-' + nowMs.toString(36)),
    code: room.code,
    scope: room.scope === 'friendly' ? 'friendly' : 'league',
    seasonNumber: room.seasonNumber ?? 1,
    seasons: Array.isArray(room.seasons) ? [...room.seasons] : (room.scope === 'friendly' ? [] : [room.seasonNumber ?? 1]),
    exhibition: room.scope === 'friendly',
    withBots: startedWithBots,
    ...(room.leaguePlayers ? { leaguePlayers: [...room.leaguePlayers] } : (room.scope === 'league' ? { leaguePlayers: seats.map(s => s.id) } : {})),
    ...(room.titlePlayoff ? { titlePlayoff: [...room.titlePlayoff] } : {}),
    ...(room.seasonEntries ? { seasonEntries: room.seasonEntries } : {}),
    extraRounds: room.lengthMode === 'daily' ? false : (cfg.extraRounds !== false),
    streakBonus: Number(cfg.streakBonus ?? 1),
    lengthMode: normalizeOnlineLength(room.lengthMode),
    botSpeed: ['1x', '2x', 'instant'].includes(cfg.botSpeed) ? cfg.botSpeed : '1x',
    botDifficulty: ['calm', 'balanced', 'gambler'].includes(cfg.botDifficulty) ? cfg.botDifficulty : 'balanced',
    ...(cfg.dailyDateKey ? { dailyDateKey: String(cfg.dailyDateKey) } : {}),
    ...(Array.isArray(cfg.seededDeck) && cfg.seededDeck.length === 52 ? { seededDeck: [...cfg.seededDeck] } : {}),
    ...(Number.isInteger(cfg.seededStarter) ? { seededStarter: cfg.seededStarter } : {}),
    timerSec: [10, 15, 20].includes(Number(room.timerSec)) ? Number(room.timerSec) : 15,
    startedAt: new Date(nowMs).toISOString(),
    updatedAt: new Date(nowMs).toISOString(),
    stage: 'playing',
    seats,
    plan: buildOnlinePlan(room.lengthMode),
    rounds: [],
    totals: [0, 0, 0, 0],
    banter: [null, null, null, null],
    crowdFx: [],
    eventSeq: 0,
    events: [],
    seatLastSeen: [nowMs, nowMs, nowMs, nowMs],
    colorRiskHolder: -1,
    finalOrder: null,
    completedGame: null,
    revision: 1,
    cur: null
  };
  dealCurrentRound(match, nowMs);
  return match;
}

function setPhaseTurn(match, phase, seatIdx, nowMs) {
  const cur = match.cur;
  cur.phase = phase;
  cur.turnSeat = seatIdx;
  cur.turnStartedAt = nowMs;
  cur.deadline = nowMs + (match.timerSec || 15) * 1000;
}

function startAuctionFrom(match, startSeat, nowMs) {
  const cur = match.cur;
  cur.passed = cur.dashed.map(d => Boolean(d));
  cur.acted = [false, false, false, false];
  let first = -1;
  for (let off = 0; off < 4; off++) {
    const s = (startSeat + off) % 4;
    if (!cur.dashed[s]) { first = s; break; }
  }
  if (first < 0) {
    dealCurrentRound(match, nowMs, 'الأربعة طلبوا Dash — إعادة توزيع الورق');
    return;
  }
  if (cur.highCall && cur.highCall.seat === first) {
    let nextOther = -1;
    for (let off = 1; off < 4; off++) {
      const s = (first + off) % 4;
      if (!cur.dashed[s]) { nextOther = s; break; }
    }
    if (nextOther < 0) {
      setPhaseTurn(match, 'confirm_call', first, nowMs);
      return;
    }
    cur.acted[first] = true;
    setPhaseTurn(match, 'auction', nextOther, nowMs);
    return;
  }
  setPhaseTurn(match, 'auction', first, nowMs);
}

function advanceAuctionTurn(match, fromSeat, nowMs) {
  const cur = match.cur;
  const activeNonPassed = [0, 1, 2, 3].filter(s => !cur.dashed[s] && !cur.passed[s]);
  if (!cur.highCall && activeNonPassed.length === 0) {
    dealCurrentRound(match, nowMs, 'الكل عمل Pass — إعادة توزيع الورق');
    return;
  }
  if (cur.highCall) {
    const L = cur.highCall.seat;
    const othersAlive = [0, 1, 2, 3].filter(s => s !== L && !cur.dashed[s] && !cur.passed[s]);
    if (othersAlive.length === 0) {
      setPhaseTurn(match, 'confirm_call', L, nowMs);
      return;
    }
  }
  for (let off = 1; off <= 4; off++) {
    const s = (fromSeat + off) % 4;
    if (cur.dashed[s] || cur.passed[s]) continue;
    setPhaseTurn(match, 'auction', s, nowMs);
    return;
  }
  if (cur.highCall) {
    setPhaseTurn(match, 'confirm_call', cur.highCall.seat, nowMs);
  } else {
    dealCurrentRound(match, nowMs, 'الكل عمل Pass — إعادة توزيع الورق');
  }
}

function tricksBidConstraints(cur, seatIdx) {
  const callerBid = cur.calls[cur.callerSeat]?.bid ?? 4;
  const wj = cur.withJoin[seatIdx];
  const hasWith = Boolean(wj && wj.suit === cur.trumpSuit);
  const minB = hasWith ? Math.min(wj.minBid, callerBid) : 0;
  const maxB = callerBid;
  const isLast = cur.tricksOrder.at(-1) === seatIdx;
  let sumSoFar = 0;
  for (let s = 0; s < 4; s++) {
    if (s === seatIdx) continue;
    if (cur.calls[s] && Number.isInteger(cur.calls[s].bid)) sumSoFar += cur.calls[s].bid;
  }
  const forbidden = isLast ? (13 - sumSoFar) : -1;
  let effMin = minB;
  if (isLast && effMin === maxB && effMin === forbidden) {
    effMin = Math.max(0, effMin - 1);
  }
  const allowed = [];
  for (let b = effMin; b <= maxB; b++) {
    if (b !== forbidden) allowed.push(b);
  }
  return { allowed, minB: effMin, maxB, forbidden, isLast, hasWith, sumSoFar, callerBid };
}

function finalizeCallsAndStartPlay(match, riskCandidateSeat, nowMs) {
  const cur = match.cur;
  const total = cur.calls.reduce((acc, c) => acc + (c?.bid ?? 0), 0);
  cur.totalBid = total;
  const diff = total - 13;
  const reqRisk = (diff !== 0 && Math.abs(diff) % 2 === 0) ? Math.abs(diff) / 2 : 0;
  cur.riskLevel = reqRisk;
  cur.riskSeat = (reqRisk > 0 && riskCandidateSeat >= 0) ? riskCandidateSeat : -1;
  if (cur.riskSeat >= 0 && cur.calls[cur.riskSeat]) {
    cur.calls[cur.riskSeat].riskLevel = reqRisk;
    if (cur.calls[cur.riskSeat].role === 'normal') cur.calls[cur.riskSeat].role = 'risk';
  }
  cur.trickNum = 1;
  cur.leadSeat = cur.callerSeat;
  cur.trick = [];
  cur.trickWinnerSeat = -1;
  cur.trickPauseUntil = 0;
  cur.tricksWon = [0, 0, 0, 0];
  setPhaseTurn(match, 'playing', cur.callerSeat, nowMs);
}

function lockCallerAndProceedToTricks(match, seatIdx, finalBid, finalSuit, nowMs) {
  const cur = match.cur;
  cur.callerSeat = seatIdx;
  cur.trumpSuit = finalSuit;
  cur.highCall = { seat: seatIdx, bid: finalBid, suit: finalSuit };
  cur.calls[seatIdx] = { role: finalBid >= 8 ? 'super' : 'main', bid: finalBid, suit: finalSuit };
  if (cur.change && cur.changeBy === seatIdx) {
    cur.changeSuit = finalSuit;
  }
  const order = [];
  for (let off = 1; off < 4; off++) {
    const s = (seatIdx + off) % 4;
    if (cur.dashed[s]) {
      cur.calls[s] = { role: 'dash', bid: 0, suit: '' };
    } else {
      order.push(s);
    }
  }
  cur.tricksOrder = order;
  cur.tricksPos = 0;
  if (order.length === 0) {
    finalizeCallsAndStartPlay(match, seatIdx, nowMs);
  } else {
    setPhaseTurn(match, 'tricks_bid', order[0], nowMs);
  }
}

function legalCardsForHand(hand, trick) {
  if (!trick || !trick.length) return [...hand];
  const leadSuit = parseCard(trick[0].card).suit;
  const matching = hand.filter(c => parseCard(c).suit === leadSuit);
  return matching.length ? matching : [...hand];
}

function evaluateTrickWinner(trick, trumpSuit) {
  const leadSuit = parseCard(trick[0].card).suit;
  let best = trick[0];
  let bestParsed = parseCard(best.card);
  for (let i = 1; i < trick.length; i++) {
    const entry = trick[i];
    const p = parseCard(entry.card);
    const bestIsTrump = trumpSuit && trumpSuit !== 'sans' && bestParsed.suit === trumpSuit;
    const curIsTrump = trumpSuit && trumpSuit !== 'sans' && p.suit === trumpSuit;
    if (curIsTrump && !bestIsTrump) {
      best = entry; bestParsed = p;
    } else if (curIsTrump && bestIsTrump && p.rank > bestParsed.rank) {
      best = entry; bestParsed = p;
    } else if (!bestIsTrump && p.suit === leadSuit && p.rank > bestParsed.rank) {
      best = entry; bestParsed = p;
    }
  }
  return best.seat;
}

function isRoundSaeeda(seatIds, round) {
  return seatIds.every(id => round?.results?.[id]?.outcome === 'loss');
}
function hasFourSpecial(seatIds, round) {
  return seatIds.every(id => SPECIAL_ROLES.has(round?.calls?.[id]?.role) || (round?.calls?.[id]?.riskLevel || 0) > 0);
}
function isAllBidThreeFixed(seatIds, spec, round) {
  return spec?.kind === 'color' && !round?.change && seatIds.every(id => round?.calls?.[id]?.bid === 3);
}
function buildOnlineDoublePartitions(n, maxVal = n) {
  if (!Number.isInteger(n) || n <= 0) return [[]];
  if (n > 6) {
    const half = Math.ceil(n / 2);
    return [[n], [n - 1, 1], ...(half !== n - 1 ? [[half, n - half]] : []), [2, ...Array(n - 2).fill(1)], Array(n).fill(1)];
  }
  const out = [];
  for (let k = Math.min(n, maxVal); k >= 1; k--) {
    for (const rest of buildOnlineDoublePartitions(n - k, k)) out.push([k, ...rest]);
  }
  return out;
}
function parseOnlineDoubleChoice(choice, totalPool) {
  if (!choice || !Number.isInteger(totalPool) || totalPool < 2) return null;
  if (choice === 'together') return [totalPool];
  if (choice === 'split') return [totalPool - 1, 1];
  const parts = String(choice).split('-').map(x => (/^[1-9][0-9]*$/.test(x) ? Number(x) : 0));
  if (!parts.length || parts.some(v => v < 1)) return null;
  if (parts.reduce((a, b) => a + b, 0) !== totalPool) return null;
  for (let i = 0; i < parts.length - 1; i++) if (parts[i] < parts[i + 1]) return null;
  return parts;
}
function onlineDoubleBankState(seatIds, priorRounds = []) {
  let lockedQueue = [];
  let unaskedCarry = 0;
  let deferredAfterColors = 0;
  for (const r of (priorRounds || [])) {
    if (!r) continue;
    const sp = r.spec || { kind: 'normal' };
    let lockedHere = lockedQueue[0] || 0;
    const restQueue = lockedQueue.slice(1);
    if (sp.kind === 'saeedaDouble' && sp.afterColors && deferredAfterColors > 0) {
      lockedHere += 1;
      deferredAfterColors -= 1;
    } else if (sp.kind === 'saeedaDouble' && !sp.afterColors && lockedHere + unaskedCarry === 0) {
      lockedHere = 1;
    }
    if (sp.carriedDouble && lockedHere + unaskedCarry === 0) lockedHere = 1;
    const hasAllCalls = seatIds.every(id => r.calls?.[id] && Number.isInteger(r.calls[id].bid));
    const allThree = hasAllCalls && isAllBidThreeFixed(seatIds, sp, r);
    const fourCalls = hasAllCalls && hasFourSpecial(seatIds, r);
    const intrinsic = (sp.kind === 'double' ? 1 : 0) + ((fourCalls || allThree) ? 1 : 0);
    const hereDoubles = lockedHere + unaskedCarry + intrinsic;
    const totalPool = hereDoubles + restQueue.reduce((a, b) => a + b, 0);
    const hasAllResults = seatIds.every(id => r.results?.[id]?.outcome);
    const saeeda = hasAllResults && isRoundSaeeda(seatIds, r);
    if (saeeda) {
      const rc = r.replayChoice;
      if (allThree && totalPool === 1 && ['immediate', 'next-color', 'extra'].includes(rc)) {
        if (rc === 'immediate') lockedQueue = [2];
        else if (rc === 'next-color') lockedQueue = [1, 1];
        else { lockedQueue = [1]; deferredAfterColors += 1; }
        unaskedCarry = 0;
      } else {
        unaskedCarry = totalPool + 1;
        lockedQueue = [];
      }
    } else {
      const canDist = r.scoring === 'outcomes' && hereDoubles >= 2 && (unaskedCarry + intrinsic > 0);
      const parsed = canDist ? parseOnlineDoubleChoice(r.doubleChoice, totalPool) : null;
      if (parsed) {
        lockedQueue = parsed.slice(1);
        unaskedCarry = 0;
      } else if (canDist && Number.isInteger(r.factor) && r.factor >= 2) {
        const used = Math.max(1, Math.min(totalPool, Math.round(Math.log2(r.factor))));
        lockedQueue = Array(Math.max(0, totalPool - used)).fill(1);
        unaskedCarry = 0;
      } else {
        lockedQueue = restQueue;
        unaskedCarry = 0;
      }
    }
  }
  return { lockedQueue, unaskedCarry, deferredAfterColors };
}
function evaluateOnlineRoundDoubles(seatIds, round, spec = round?.spec, priorRounds = []) {
  const bank = onlineDoubleBankState(seatIds, priorRounds);
  const sp = spec || round?.spec || { kind: 'normal' };
  let lockedHere = bank.lockedQueue[0] || 0;
  const restQueue = bank.lockedQueue.slice(1);
  if (sp.kind === 'saeedaDouble' && sp.afterColors && bank.deferredAfterColors > 0) lockedHere += 1;
  else if (sp.kind === 'saeedaDouble' && !sp.afterColors && lockedHere + bank.unaskedCarry === 0) lockedHere = 1;
  if (sp.carriedDouble && lockedHere + bank.unaskedCarry === 0) lockedHere = 1;
  const hasAllCalls = seatIds.every(id => round?.calls?.[id] && Number.isInteger(round.calls[id].bid));
  const allThree = hasAllCalls && isAllBidThreeFixed(seatIds, sp, round);
  const fourCalls = hasAllCalls && hasFourSpecial(seatIds, round);
  const intrinsic = (sp.kind === 'double' ? 1 : 0) + ((fourCalls || allThree) ? 1 : 0);
  const carriedIn = lockedHere + bank.unaskedCarry;
  const hereDoubles = carriedIn + intrinsic;
  const totalPool = hereDoubles + restQueue.reduce((a, b) => a + b, 0);
  const hasAllResults = seatIds.every(id => round?.results?.[id]?.outcome);
  const saeeda = hasAllResults && isRoundSaeeda(seatIds, round);
  const canDistribute = round?.scoring === 'outcomes' && !saeeda && hereDoubles >= 2 && (bank.unaskedCarry + intrinsic > 0);
  const options = canDistribute ? buildOnlineDoublePartitions(totalPool).map(parts => ({ key: parts.join('-'), parts })) : [];
  const parsedChoice = canDistribute ? parseOnlineDoubleChoice(round?.doubleChoice, totalPool) : null;
  const usedDoubles = canDistribute ? (parsedChoice ? parsedChoice[0] : totalPool) : hereDoubles;
  const factor = 2 ** usedDoubles;
  return { saeeda, allThree, fourCalls, carriedIn, intrinsic, hereDoubles, totalPool, canDistribute, options, parsedChoice, usedDoubles, factor };
}
function currentOnlineLiveFactor(match) {
  if (!match?.cur) return 1;
  const cur = match.cur;
  if (cur.phase === 'round_summary' && cur.summary?.factor) return cur.summary.factor;
  const seatIds = match.seats.map(s => s.id);
  const allLocked = Array.isArray(cur.calls) && cur.calls.length === 4 && cur.calls.every(Boolean);
  const callsMap = allLocked ? Object.fromEntries(match.seats.map((s, i) => [s.id, cur.calls[i]])) : {};
  const ev = evaluateOnlineRoundDoubles(seatIds, {
    spec: cur.spec,
    calls: callsMap,
    results: {},
    change: Boolean(cur.change),
    doubleChoice: cur.doubleChoice || undefined,
    scoring: 'outcomes'
  }, cur.spec, match.rounds);
  return ev.factor;
}
function syncOnlinePlannedDoubles(match, seatIds) {
  const played = match.rounds.length;
  const bank = onlineDoubleBankState(seatIds, match.rounds);
  const activeNeed = Math.max(bank.lockedQueue.length, bank.unaskedCarry > 0 ? 1 : 0);
  const tail = match.plan.slice(played);
  const naturalRem = tail.filter(sp => sp.kind !== 'saeedaDouble' && sp.kind !== 'extra').length;
  const plainNeeded = Math.max(0, activeNeed - naturalRem);
  let plainHave = tail.filter(sp => sp.kind === 'saeedaDouble' && !sp.afterColors).length;
  while (plainHave < plainNeeded) {
    const exIdx = match.plan.findIndex((sp, idx) => idx >= played && (sp.kind === 'extra' || sp.afterColors));
    match.plan.splice(exIdx < 0 ? match.plan.length : exIdx, 0, { kind: 'saeedaDouble' });
    plainHave++;
  }
  while (plainHave > plainNeeded) {
    let remIdx = -1;
    for (let idx = match.plan.length - 1; idx >= played; idx--) {
      if (match.plan[idx]?.kind === 'saeedaDouble' && !match.plan[idx].afterColors) { remIdx = idx; break; }
    }
    if (remIdx < 0) break;
    match.plan.splice(remIdx, 1);
    plainHave--;
  }
  return bank;
}
function calcPrimaryPoints(call, won, totalBid, fixedColor) {
  const n = call.bid;
  if (call.role === 'dash') return won ? (totalBid < 13 ? 33 : 23) : -23;
  if (call.role === 'super') {
    if (fixedColor) { const pts = 100 + (n - 8) * 10; return won ? pts : -pts / 2; }
    return won ? n * n : -SUPER_LOSS[Math.max(0, Math.min(5, n - 8))];
  }
  const bonus = (call.role === 'main' || call.role === 'with') ? 10 : 0;
  return won ? (10 + bonus + n) : (-1 - bonus);
}

function checkPostPlayVotesOrCommit(match, nowMs) {
  const cur = match.cur;
  const seatIds = match.seats.map(s => s.id);
  const callsMap = Object.fromEntries(match.seats.map((s, i) => [s.id, cur.calls[i]]));
  const rawOutcomes = Object.fromEntries(match.seats.map((s, i) => {
    const c = cur.calls[i];
    const won = c.role === 'dash' ? (cur.tricksWon[i] === 0) : (cur.tricksWon[i] === c.bid);
    return [s.id, { outcome: won ? 'win' : 'loss' }];
  }));
  const draftRound = { spec: cur.spec, calls: callsMap, results: rawOutcomes, change: cur.change, scoring: 'outcomes' };
  const saeeda = isRoundSaeeda(seatIds, draftRound);
  const ev = evaluateOnlineRoundDoubles(seatIds, draftRound, cur.spec, match.rounds);

  if (ev.canDistribute && !cur.doubleChoice) {
    const humans = activeHumanIndices(match);
    if (!humans.length) {
      cur.doubleChoice = ev.options[0].key;
    } else {
      cur.phase = 'vote_double';
      cur.voteKind = 'double';
      cur.voteOptions = ev.options.map(o => o.key);
      cur.voteTotalPool = ev.totalPool;
      cur.votes = {};
      cur.voteTieCount = 0;
      cur.voteEmptyRetries = 0;
      cur.turnSeat = -1;
      cur.turnStartedAt = nowMs;
      cur.deadline = nowMs + 18000;
      return;
    }
  }

  if (saeeda && isAllBidThreeFixed(seatIds, cur.spec, draftRound) && ev.totalPool === 1 && !cur.replayChoice) {
    const hasNextColor = match.plan[match.rounds.length + 1]?.kind === 'color';
    const opts = hasNextColor ? ['immediate', 'next-color', 'extra'] : ['immediate', 'extra'];
    const humans = activeHumanIndices(match);
    if (!humans.length) {
      cur.replayChoice = 'immediate';
    } else {
      cur.phase = 'vote_replay';
      cur.voteKind = 'replay';
      cur.voteOptions = opts;
      cur.votes = {};
      cur.voteTieCount = 0;
      cur.voteEmptyRetries = 0;
      cur.turnSeat = -1;
      cur.turnStartedAt = nowMs;
      cur.deadline = nowMs + 18000;
      return;
    }
  }

  commitCompletedRound(match, nowMs);
}

function commitCompletedRound(match, nowMs) {
  const cur = match.cur;
  const seatIds = match.seats.map(s => s.id);
  const callsMap = {};
  for (let i = 0; i < 4; i++) {
    const c = cur.calls[i];
    const allowSuit = isAuctionSpec(cur.spec) && ['main', 'super'].includes(c.role);
    callsMap[seatIds[i]] = {
      role: c.role === 'normal' && c.riskLevel > 0 ? 'risk' : c.role,
      bid: c.bid,
      suit: allowSuit ? (c.suit || '') : '',
      ...(c.riskLevel ? { riskLevel: c.riskLevel } : {})
    };
  }
  const outcomes = {};
  for (let i = 0; i < 4; i++) {
    const c = cur.calls[i];
    const won = c.role === 'dash' ? (cur.tricksWon[i] === 0) : (cur.tricksWon[i] === c.bid);
    outcomes[seatIds[i]] = { outcome: won ? 'win' : 'loss' };
  }
  const winners = seatIds.filter(id => outcomes[id].outcome === 'win');
  const losers = seatIds.filter(id => outcomes[id].outcome === 'loss');
  const onlyOutcome = winners.length === 1 ? { playerId: winners[0], type: 'onlyWin' }
    : losers.length === 1 ? { playerId: losers[0], type: 'onlyLose' } : null;

  const tempRound = {
    spec: { ...cur.spec },
    calls: callsMap,
    results: outcomes,
    change: Boolean(cur.change),
    doubleChoice: cur.doubleChoice || undefined,
    replayChoice: cur.replayChoice || undefined,
    scoring: 'outcomes'
  };
  const priorBank = onlineDoubleBankState(seatIds, match.rounds);
  const saeeda = isRoundSaeeda(seatIds, tempRound);
  const factor = evaluateOnlineRoundDoubles(seatIds, tempRound, cur.spec, match.rounds).factor;
  const fixedColor = cur.spec.kind === 'color' && !cur.change;
  const totalBid = cur.calls.reduce((s, c) => s + c.bid, 0);

  const prevTotals = [...match.totals];
  const deltas = [0, 0, 0, 0];
  const resultsMap = {};
  for (let i = 0; i < 4; i++) {
    const id = seatIds[i];
    const c = callsMap[id];
    const won = outcomes[id].outcome === 'win';
    const sign = won ? 1 : -1;
    const primary = calcPrimaryPoints(c, won, totalBid, fixedColor);
    const riskPts = sign * 10 * (c.riskLevel || 0);
    const onlyPts = (onlyOutcome?.playerId === id && !['dash', 'super'].includes(c.role)) ? sign * 10 : 0;
    const delta = saeeda ? 0 : (primary + riskPts + onlyPts) * factor;
    deltas[i] = delta;
    match.totals[i] = Math.round((match.totals[i] + delta) * 1000) / 1000;
    resultsMap[id] = { outcome: won ? 'win' : 'loss', amount: Math.abs(delta), delta };
  }

  const avoidIds = match.seats.filter((_, i) => Boolean(cur.avoidDealt?.[i])).map(s => s.id);
  const cleanSpec = { ...cur.spec };
  if (Number.isInteger(cleanSpec.riskSeat)) {
    cleanSpec.riskSeat = seatIds[cleanSpec.riskSeat] || undefined;
  }
  const roundRec = {
    spec: cleanSpec,
    calls: callsMap,
    results: resultsMap,
    startedAt: cur.startedAt,
    finishedAt: new Date(nowMs).toISOString(),
    onlyOutcome,
    change: Boolean(cur.change && cur.spec.kind === 'color' && !cur.spec.saeedaReplay),
    changeBy: cur.change && cur.changeBy >= 0 ? seatIds[cur.changeBy] : '',
    changeSuit: cur.change ? cur.changeSuit : '',
    scoring: 'outcomes',
    factor,
    ...(cur.doubleChoice ? { doubleChoice: cur.doubleChoice } : {}),
    ...(priorBank.lockedQueue.length > 0 ? { splitFromDouble: true } : {}),
    ...(cur.replayChoice ? { replayChoice: cur.replayChoice } : {}),
    ...(avoidIds.length ? { avoidSeats: avoidIds } : {}),
    _tricksWonBySeat: [...cur.tricksWon]
  };
  match.rounds.push(roundRec);

  if (roundRec.change && cur.spec.kind === 'color' && !cur.spec.saeedaReplay) {
    const origRisk = getColorOrder(match, cur.spec)[3];
    const insertAt = match.plan.findIndex((sp, k) => k >= match.rounds.length && (sp.kind === 'extra' || sp.afterColors));
    const defSpec = { kind: 'color', suit: cur.spec.suit, deferred: true, deferredFrom: match.rounds.length - 1, riskSeat: origRisk };
    match.plan.splice(insertAt < 0 ? match.plan.length : insertAt, 0, defSpec);
  }

  if (cur.spec.kind === 'color' && saeeda && !match.plan[match.rounds.length]?.saeedaReplay) {
    const playedSuit = roundRec.change ? roundRec.changeSuit : cur.spec.suit;
    const riskIdx = roundRec.change ? ((cur.changeBy + 3) % 4) : getColorOrder(match, cur.spec)[3];
    const bankAfter = onlineDoubleBankState(seatIds, match.rounds);
    const nextD = (bankAfter.lockedQueue[0] || 0) + bankAfter.unaskedCarry;
    const replaySpec = {
      ...cur.spec,
      suit: playedSuit,
      saeedaReplay: true,
      replayFactor: nextD > 0 ? (2 ** nextD) : (cur.replayChoice === 'immediate' ? 4 : 2),
      riskSeat: riskIdx
    };
    delete replaySpec.carriedDouble;
    if (playedSuit !== cur.spec.suit) replaySpec.rotationSuit = cur.spec.rotationSuit || cur.spec.suit;
    if (cur.replayChoice === 'next-color' && match.plan[match.rounds.length]?.kind === 'color') {
      match.plan[match.rounds.length].carriedDouble = true;
    }
    if (cur.replayChoice === 'extra') {
      const exIdx = match.plan.findIndex((sp, k) => k >= match.rounds.length && sp.kind === 'extra');
      match.plan.splice(exIdx < 0 ? match.plan.length : exIdx, 0, { kind: 'saeedaDouble', afterColors: true });
    }
    match.plan.splice(match.rounds.length, 0, replaySpec);
  }

  syncOnlinePlannedDoubles(match, seatIds);

  if (!match.plan[match.rounds.length] && match.extraRounds) {
    const sortedScores = [...match.totals].sort((a, b) => b - a);
    const gap = Math.round((sortedScores[0] - sortedScores[1]) * 1000) / 1000;
    if (gap <= 13) match.plan.push({ kind: 'extra' });
  }

  cur.phase = 'round_summary';
  cur.turnSeat = -1;
  cur.summary = {
    roundNumber: match.rounds.length,
    saeeda,
    factor,
    onlyOutcome,
    prevTotals,
    newTotals: [...match.totals],
    deltas,
    tricksWon: [...cur.tricksWon]
  };
  cur.summaryUntil = nowMs + 4300;
  match.revision += 1;
  match.updatedAt = new Date(nowMs).toISOString();
}

function finalizeOnlineMatch(match, nowMs = Date.now()) {
  const seatIds = match.seats.map(s => s.id);
  const roundWins = [0, 0, 0, 0];
  for (const r of match.rounds) {
    seatIds.forEach((id, i) => {
      if (r.results?.[id]?.outcome === 'win') roundWins[i]++;
    });
  }
  const orderIdx = [0, 1, 2, 3].sort((a, b) => (match.totals[b] - match.totals[a]) || (roundWins[b] - roundWins[a]) || (a - b));
  const finalOrder = orderIdx.map(i => seatIds[i]);
  const finishedAt = new Date(nowMs).toISOString();

  match.stage = 'done';
  match.finalOrder = finalOrder;
  match.finishedAt = finishedAt;
  match.cur = null;
  match.completedGame = {
    id: match.id,
    online: true,
    ...(match.withBots ? { withBots: true } : {}),
    ...(match.lengthMode && match.lengthMode !== 'full' ? { lengthMode: match.lengthMode } : {}),
    seats: [...seatIds],
    startedAt: match.startedAt,
    finishedAt,
    stage: 'done',
    scoring: 'outcomes',
    extraRounds: match.extraRounds,
    ...(match.colorRiskHolder >= 0 ? { colorRiskHolder: seatIds[match.colorRiskHolder] } : {}),
    seasonNumber: match.seasonNumber ?? 1,
    ...(match.exhibition ? { exhibition: true, seasons: [], leaguePlayers: [] } : {
      seasons: match.seasons,
      ...(match.leaguePlayers ? { leaguePlayers: match.leaguePlayers } : {}),
      ...(match.titlePlayoff ? { titlePlayoff: match.titlePlayoff } : {}),
      ...(match.seasonEntries ? { seasonEntries: match.seasonEntries } : {})
    }),
    leagueRules: { awards: [3, 1, 0, -1], streakBonus: match.streakBonus },
    rounds: match.rounds,
    finalOrder
  };
  match.revision += 1;
  match.updatedAt = finishedAt;
  return match;
}

function evaluateSuitContractTricks(bySuit, candidateTrump) {
  const isSans = !candidateTrump || candidateTrump === 'sans';
  if (isSans) {
    let tricks = 0;
    for (const cs of ON_CARD_SUITS) {
      const ranks = bySuit[cs];
      const len = ranks.length;
      if (!len) continue;
      const hasA = ranks.includes(14);
      const hasK = ranks.includes(13);
      const hasQ = ranks.includes(12);
      const hasJ = ranks.includes(11);
      const honors = (hasA ? 1 : 0) + (hasK ? 1 : 0) + (hasQ ? 1 : 0) + (hasJ ? 1 : 0);
      if (hasA) tricks += 0.96;
      if (hasK) tricks += len >= 2 ? ((hasA || hasQ) ? 0.86 : 0.72) : 0.25;
      if (hasQ) tricks += len >= 3 ? ((hasA || hasK) ? 0.72 : 0.50) : (len === 2 && hasA ? 0.42 : 0.12);
      if (hasJ && len >= 4 && honors >= 2) tricks += 0.44;
      if (len >= 5 && honors >= 2) tricks += (len - 4) * 0.56;
    }
    return tricks;
  }

  const tRanks = bySuit[candidateTrump] || [];
  const tLen = tRanks.length;
  let tricks = 0;
  const tHasA = tRanks.includes(14);
  const tHasK = tRanks.includes(13);
  const tHasQ = tRanks.includes(12);
  const tHasJ = tRanks.includes(11);
  if (tHasA) tricks += 0.98;
  if (tHasK) tricks += tLen >= 2 ? 0.86 : 0.42;
  if (tHasQ) tricks += tLen >= 3 ? 0.74 : (tLen === 2 && (tHasA || tHasK) ? 0.56 : 0.18);
  if (tHasJ && (tLen >= 4 || (tLen >= 3 && (tHasA || tHasK)))) tricks += 0.56;
  if (tLen > 3) tricks += (tLen - 3) * (tLen >= 5 ? 0.84 : 0.76);

  let ruffPool = Math.max(0, tLen - 2);
  for (const cs of ON_CARD_SUITS) {
    if (cs === candidateTrump) continue;
    const ranks = bySuit[cs];
    const len = ranks.length;
    const hasA = ranks.includes(14);
    const hasK = ranks.includes(13);
    const hasQ = ranks.includes(12);
    if (hasA) tricks += len >= 6 ? 0.76 : 0.88;
    if (hasK) tricks += len >= 2 ? (hasA ? 0.72 : (len >= 5 ? 0.46 : 0.58)) : 0.18;
    if (hasQ && len >= 3 && (hasA || hasK)) tricks += 0.38;

    if (tLen >= 2 && ruffPool > 0) {
      if (len === 0) {
        const gain = Math.min(ruffPool, 1.35);
        tricks += gain;
        ruffPool = Math.max(0, ruffPool - 1.1);
      } else if (len === 1 && !hasA) {
        const gain = Math.min(ruffPool, tLen >= 3 ? 0.76 : 0.45);
        tricks += gain;
        ruffPool = Math.max(0, ruffPool - 0.8);
      } else if (len === 2 && tLen >= 4 && !hasA && !hasK) {
        tricks += 0.26;
      }
    }
  }
  return tricks;
}

function estimateHandStrength(hand, trumpSuit) {
  const bySuit = { spades: [], hearts: [], clubs: [], diamonds: [] };
  for (const code of hand) {
    const c = parseCard(code);
    bySuit[c.suit].push(c.rank);
  }
  for (const cs of ON_CARD_SUITS) bySuit[cs].sort((a, b) => b - a);

  const bySuitTricks = {};
  let bestSuit = 'clubs', bestTricksFloat = -1;
  for (const s of ['clubs', 'diamonds', 'hearts', 'spades', 'sans']) {
    const val = evaluateSuitContractTricks(bySuit, s);
    bySuitTricks[s] = val;
    if (val > bestTricksFloat + 0.08 || (Math.abs(val - bestTricksFloat) <= 0.08 && suitStrength(s) > suitStrength(bestSuit))) {
      bestTricksFloat = val;
      bestSuit = s;
    }
  }

  const forTrumpFloat = trumpSuit ? evaluateSuitContractTricks(bySuit, trumpSuit) : bestTricksFloat;
  const aces = hand.filter(c => parseCard(c).rank === 14).length;
  const kings = hand.filter(c => parseCard(c).rank === 13).length;
  const high11 = hand.filter(c => parseCard(c).rank >= 11).length;
  const low7 = hand.filter(c => parseCard(c).rank <= 7).length;
  let unsafeHonor = false;
  for (const cs of ON_CARD_SUITS) {
    const r = bySuit[cs];
    if (!r.length) continue;
    if (r[0] === 14) unsafeHonor = true;
    if (r[0] === 13 && r.length < 4) unsafeHonor = true;
    if (r[0] === 12 && r.length < 3) unsafeHonor = true;
    const lowCover = r.filter(x => x <= 7).length;
    if (r.length >= 2 && lowCover === 0 && r[0] >= 10) unsafeHonor = true;
  }
  const canDash = aces === 0 && kings <= 1 && !unsafeHonor && high11 <= 2 && low7 >= 7 && bestTricksFloat <= 2.35;

  return {
    bySuit,
    bySuitTricks,
    bestSuit,
    bestTricksFloat,
    bestBid: Math.round(bestTricksFloat),
    forTrumpFloat,
    forTrump: Math.round(forTrumpFloat),
    canDash
  };
}

function analyzeBotPublicMemory(cur, seatIdx) {
  const unplayedAll = new Set();
  for (let i = 0; i < 4; i++) {
    for (const code of (cur.hands?.[i] || [])) unplayedAll.add(code);
  }
  const mySet = new Set(cur.hands?.[seatIdx] || []);
  const otherRanks = { spades: [], hearts: [], clubs: [], diamonds: [] };
  const myRanks = { spades: [], hearts: [], clubs: [], diamonds: [] };

  for (const code of unplayedAll) {
    const pc = parseCard(code);
    if (mySet.has(code)) myRanks[pc.suit].push(pc.rank);
    else otherRanks[pc.suit].push(pc.rank);
  }
  for (const cs of ON_CARD_SUITS) {
    otherRanks[cs].sort((a, b) => b - a);
    myRanks[cs].sort((a, b) => b - a);
  }

  const trump = (cur.trumpSuit && cur.trumpSuit !== 'sans') ? cur.trumpSuit : null;
  const seatTarget = idx => {
    const cl = cur.calls?.[idx];
    return cl ? (cl.role === 'dash' ? 0 : cl.bid) : 0;
  };
  const seatNeedsMore = idx => (cur.tricksWon?.[idx] ?? 0) < seatTarget(idx);

  const highestOther = s => otherRanks[s]?.[0] || 0;
  const isMaster = c => c.rank > highestOther(c.suit);
  const higherOutCount = c => {
    const arr = otherRanks[c.suit] || [];
    let cnt = 0;
    for (const r of arr) { if (r > c.rank) cnt++; else break; }
    return cnt;
  };
  const hasTouchingHonor = c => {
    if (c.rank < 11) return false;
    const mine = myRanks[c.suit] || [];
    return mine.includes(c.rank - 1) || mine.includes(c.rank + 1);
  };
  const canOpponentRuff = (s, onlyHunting = false, afterPlayPos = 0) => {
    if (!trump || s === trump || !otherRanks[trump].length) return false;
    if (afterPlayPos > 0 && cur.trick?.length) {
      const leadSeat = cur.trick[0].seat;
      for (let pos = cur.trick.length + 1; pos < 4; pos++) {
        const opp = (leadSeat + pos) % 4;
        if (opp === seatIdx) continue;
        if (onlyHunting && !seatNeedsMore(opp)) continue;
        if (cur.voidSuits?.[opp]?.includes(s) && !cur.voidSuits?.[opp]?.includes(trump)) return true;
      }
      return false;
    }
    for (let opp = 0; opp < 4; opp++) {
      if (opp === seatIdx) continue;
      if (onlyHunting && !seatNeedsMore(opp)) continue;
      if (cur.voidSuits?.[opp]?.includes(s) && !cur.voidSuits?.[opp]?.includes(trump)) return true;
    }
    return false;
  };

  return { trump, otherRanks, myRanks, seatTarget, seatNeedsMore, highestOther, isMaster, higherOutCount, hasTouchingHonor, canOpponentRuff };
}

function chooseBotCard(cur, seatIdx) {
  const hand = cur.hands[seatIdx] || [];
  const legal = legalCardsForHand(hand, cur.trick);
  if (legal.length <= 1) return legal[0];
  const parsed = legal.map(parseCard);
  const mem = analyzeBotPublicMemory(cur, seatIdx);
  const trump = mem.trump;

  const target = mem.seatTarget(seatIdx);
  const won = cur.tricksWon?.[seatIdx] ?? 0;
  const needed = target - won;
  const tricksLeft = hand.length;

  // 1. LEADING THE TRICK
  if (!cur.trick.length) {
    if (needed === 0) {
      let bestCard = parsed[0].code, bestScore = -1e9;
      for (const c of parsed) {
        const higherOut = mem.higherOutCount(c);
        const othersHaveSuit = mem.otherRanks[c.suit].length > 0;
        const myLen = mem.myRanks[c.suit].length;
        let sc = 0;
        if (!othersHaveSuit) {
          sc -= mem.canOpponentRuff(c.suit, true) ? 40 : 950;
        } else if (mem.isMaster(c)) {
          sc -= 800;
        } else {
          sc += Math.min(higherOut, 6) * 24;
        }
        if (c.suit === trump) sc -= 220;
        if (c.suit !== trump && myLen <= 2 && higherOut >= 2) sc += 26;
        sc -= c.rank * 5;
        if (sc > bestScore) { bestScore = sc; bestCard = c.code; }
      }
      return bestCard;
    }

    if (needed > 0) {
      const mustWinAll = needed >= tricksLeft;
      const myCaller = ['main', 'super', 'with'].includes(cur.calls?.[seatIdx]?.role);
      const myTrumpLen = trump ? mem.myRanks[trump].length : 0;
      const oppsHaveTrump = trump ? mem.otherRanks[trump].length > 0 : false;
      const hasSideMaster = parsed.some(x => x.suit !== trump && mem.isMaster(x));

      let bestCard = parsed[0].code, bestScore = -1e9;
      for (const c of parsed) {
        const isTrump = c.suit === trump;
        const master = mem.isMaster(c);
        const ruffRisk = !isTrump && mem.canOpponentRuff(c.suit, true);
        const myLen = mem.myRanks[c.suit].length;
        const topMine = mem.myRanks[c.suit][0] || c.rank;
        let sc = 0;

        if (mustWinAll) {
          sc += (master ? 500 : 0) + (isTrump ? 90 : 0) - (ruffRisk ? 180 : 0) + c.rank * 6;
        } else if (isTrump && master && oppsHaveTrump && (myCaller || hasSideMaster || myTrumpLen >= 3)) {
          sc += 340 + c.rank * 3;
        } else if (!isTrump && master && !ruffRisk && mem.otherRanks[c.suit].length > 0) {
          sc += 300 + c.rank * 3;
        } else if (!isTrump && master && !ruffRisk && !oppsHaveTrump) {
          sc += 285 + c.rank * 2;
        } else if (mem.hasTouchingHonor(c) && mem.higherOutCount(c) <= 2 && !ruffRisk) {
          sc += 155 + c.rank * 2;
        } else if (!master && c.rank >= 12 && !mem.hasTouchingHonor(c)) {
          sc -= 190 + c.rank * 3;
        } else if (!isTrump && c.rank <= 8 && topMine >= 12 && myLen >= 2) {
          sc += 120 - c.rank * 4;
        } else if (isTrump && !oppsHaveTrump) {
          sc -= 110;
        } else {
          sc += (isTrump ? -35 : 40) - c.rank * 3;
        }

        if (sc > bestScore) { bestScore = sc; bestCard = c.code; }
      }
      return bestCard;
    }

    parsed.sort((a, b) => ((a.suit === trump ? 1 : 0) - (b.suit === trump ? 1 : 0)) || (a.rank - b.rank));
    return parsed[0].code;
  }

  // 2. FOLLOWING / RUFFING / DISCARDING
  const leadSuit = parseCard(cur.trick[0].card).suit;
  const followingSuit = parsed[0].suit === leadSuit;
  const isLastToAct = cur.trick.length === 3;
  const winningCards = [];
  const losingCards = [];

  for (const c of parsed) {
    const simWinner = evaluateTrickWinner([...cur.trick, { seat: seatIdx, card: c.code }], cur.trumpSuit);
    if (simWinner === seatIdx) winningCards.push(c);
    else losingCards.push(c);
  }

  if (needed === 0) {
    if (losingCards.length > 0) {
      if (followingSuit) {
        losingCards.sort((a, b) => b.rank - a.rank);
        return losingCards[0].code;
      }
      let bestDump = losingCards[0].code, maxDanger = -1e9;
      for (const c of losingCards) {
        const myLen = mem.myRanks[c.suit].length;
        let danger = c.rank * 6;
        if (mem.isMaster(c)) danger += 75;
        if (c.suit === trump) danger += 55;
        if (myLen <= 2 && c.rank >= 11) danger += 48;
        if (myLen === 1 && c.rank >= 9) danger += 35;
        if (danger > maxDanger) { maxDanger = danger; bestDump = c.code; }
      }
      return bestDump;
    }
    if (!isLastToAct) {
      winningCards.sort((a, b) => a.rank - b.rank);
      return winningCards[0].code;
    }
    winningCards.sort((a, b) => b.rank - a.rank);
    return winningCards[0].code;
  }

  if (needed > 0) {
    if (winningCards.length > 0) {
      if (isLastToAct) {
        winningCards.sort((a, b) => a.rank - b.rank);
        return winningCards[0].code;
      }

      const mustWinAll = needed >= tricksLeft;
      if (!followingSuit) {
        const overRuffRisk = mem.canOpponentRuff(leadSuit, true, 1);
        winningCards.sort((a, b) => a.rank - b.rank);
        if (overRuffRisk && winningCards.length >= 2 && !mustWinAll) {
          return winningCards[Math.min(1, winningCards.length - 1)].code;
        }
        return winningCards[0].code;
      }

      const masterWinners = winningCards.filter(c => mem.isMaster(c));
      if (masterWinners.length > 0) {
        masterWinners.sort((a, b) => a.rank - b.rank);
        return masterWinners[0].code;
      }

      if (cur.trick.length === 2 || mustWinAll) {
        winningCards.sort((a, b) => b.rank - a.rank);
        let top = winningCards[0];
        for (const c of winningCards) {
          if (c.rank === top.rank - 1) top = c;
          else if (c.rank < top.rank - 1) break;
        }
        return top.code;
      }

      winningCards.sort((a, b) => b.rank - a.rank);
      const bestWin = winningCards[0];
      if (bestWin.rank >= 11 && mem.higherOutCount(bestWin) <= 1) {
        return bestWin.code;
      }
      parsed.sort((a, b) => a.rank - b.rank);
      return parsed[0].code;
    }

    if (followingSuit) {
      parsed.sort((a, b) => a.rank - b.rank);
      return parsed[0].code;
    }
    let bestSlough = parsed[0].code, minKeepValue = 1e9;
    for (const c of parsed) {
      const myLen = mem.myRanks[c.suit].length;
      let keep = c.rank * 5;
      if (c.suit === trump) keep += 500;
      if (mem.isMaster(c)) keep += 380;
      if (c.rank === 13 && myLen >= 2) keep += 170;
      if (c.rank === 12 && myLen >= 3) keep += 95;
      if (keep < minKeepValue) { minKeepValue = keep; bestSlough = c.code; }
    }
    return bestSlough;
  }

  const curTableWinner = evaluateTrickWinner(cur.trick, cur.trumpSuit);
  if (winningCards.length > 0 && mem.seatNeedsMore(curTableWinner)) {
    winningCards.sort((a, b) => a.rank - b.rank);
    return winningCards[0].code;
  }
  parsed.sort((a, b) => ((a.suit === trump ? 1 : 0) - (b.suit === trump ? 1 : 0)) || (a.rank - b.rank));
  return parsed[0].code;
}

function executeAutoOrBotAction(match, seatIdx, isHumanTimeout, nowMs) {
  const cur = match.cur;
  if (!cur) return;
  if (isHumanTimeout) {
    const seat = match.seats[seatIdx];
    if (seat && seat.kind !== 'bot' && !seat.botReplaced) {
      seat.strikes = (seat.strikes || 0) + 1;
      if (seat.strikes >= 3) {
        seat.botReplaced = true;
        cur.banner = 'الوقت خلص ٣ مرات عند ' + seat.nickname + ' — دخل البوت مؤقتًا لحد ما يرجع ويدوس تأكيد';
        cur.bannerUntil = nowMs + 4500;
      }
    }
  }
  const hand = cur.hands[seatIdx] || [];
  const diffMode = match.botDifficulty || 'balanced';
  const bidBias = diffMode === 'gambler' ? 0.44 : (diffMode === 'calm' ? -0.36 : 0);
  const callMargin = diffMode === 'gambler' ? 0.54 : (diffMode === 'calm' ? 0.12 : 0.32);
  const withMargin = diffMode === 'gambler' ? 0.42 : (diffMode === 'calm' ? -0.05 : 0.18);
  const est = estimateHandStrength(hand, cur.trumpSuit || cur.spec?.suit);
  const gambleDash = diffMode === 'gambler' && (hand.filter(c => parseCard(c).rank === 14).length === 0) && est.bestTricksFloat <= 2.85;
  const calmDash = diffMode === 'calm' ? (est.canDash && est.bestTricksFloat <= 1.75) : est.canDash;

  if (cur.phase === 'dash_prompt' || cur.phase === 'change_dash_prompt') {
    const wantDash = isHumanTimeout ? false : (diffMode === 'gambler' ? (est.canDash || gambleDash) : calmDash);
    applyOnlineAction(match, seatIdx, { type: 'dash', yes: wantDash }, nowMs, true);
    return;
  }
  if (cur.phase === 'auction') {
    if (cur.highCall && cur.highCall.seat === seatIdx) {
      applyOnlineAction(match, seatIdx, { type: 'auction_hold' }, nowMs, true);
      return;
    }
    const dashCnt = cur.dashed.filter(Boolean).length;
    const maxAllowed = dashCnt === 3 ? 12 : 13;
    const minNeeded = cur.change ? 8 : 4;

    if (!isHumanTimeout) {
      let bestCall = null;
      for (const s of ['clubs', 'diamonds', 'hearts', 'spades', 'sans']) {
        if (cur.change && s === cur.spec.suit) continue;
        const rawFloat = (est.bySuitTricks[s] ?? 0) + bidBias;
        const bidVal = Math.min(maxAllowed, Math.round(rawFloat));
        if (bidVal >= minNeeded && rawFloat >= bidVal - callMargin && isHigherAuctionCall(bidVal, s, cur.highCall)) {
          if (!bestCall || rawFloat > bestCall.score + 0.15 || (Math.abs(rawFloat - bestCall.score) <= 0.15 && !isHigherAuctionCall(bestCall.bid, bestCall.suit, { bid: bidVal, suit: s }))) {
            bestCall = { bid: bidVal, suit: s, score: rawFloat };
          }
        }
      }

      if (cur.highCall && cur.highCall.bid <= 7 && cur.highCall.bid <= maxAllowed) {
        const fitInHigh = (est.bySuitTricks[cur.highCall.suit] ?? 0) + (bidBias * 0.5);
        const wantsWith = fitInHigh >= cur.highCall.bid - withMargin && (!bestCall || bestCall.score < cur.highCall.bid + 1.15);
        if (wantsWith) {
          applyOnlineAction(match, seatIdx, { type: 'auction_bid', kind: 'with' }, nowMs, true);
          return;
        }
      }

      if (bestCall) {
        applyOnlineAction(match, seatIdx, { type: 'auction_bid', kind: 'call', bid: bestCall.bid, suit: bestCall.suit }, nowMs, true);
        return;
      }
    }

    if (!cur.highCall && dashCnt === 3) {
      const fallbackSuit = (cur.change && est.bestSuit === cur.spec.suit) ? 'sans' : est.bestSuit;
      applyOnlineAction(match, seatIdx, { type: 'auction_bid', kind: 'call', bid: minNeeded, suit: fallbackSuit }, nowMs, true);
    } else {
      applyOnlineAction(match, seatIdx, { type: 'auction_bid', kind: 'pass' }, nowMs, true);
    }
    return;
  }
  if (cur.phase === 'confirm_call') {
    const hc = cur.highCall;
    const dashCnt = cur.dashed.filter(Boolean).length;
    const maxAllowed = dashCnt === 3 ? 12 : 13;
    let finalBid = hc.bid, finalSuit = hc.suit;
    if (!isHumanTimeout) {
      const fit = Math.floor(est.bySuitTricks[hc.suit] ?? hc.bid);
      if (fit >= 8 && hc.bid < 8 && maxAllowed >= 8) {
        finalBid = Math.min(maxAllowed, fit);
      }
    }
    applyOnlineAction(match, seatIdx, { type: 'confirm_bid', bid: finalBid, suit: finalSuit }, nowMs, true);
    return;
  }
  if (cur.phase === 'tricks_bid') {
    const { allowed } = tricksBidConstraints(cur, seatIdx);
    let pick = allowed[0] ?? 0;
    let bestDist = 99;
    for (const b of allowed) {
      const d = Math.abs(b - est.forTrumpFloat);
      if (d < bestDist) { bestDist = d; pick = b; }
    }
    applyOnlineAction(match, seatIdx, { type: 'pick_tricks', bid: pick }, nowMs, true);
    return;
  }
  if (cur.phase === 'color_bid') {
    if (!isHumanTimeout && !cur.spec.saeedaReplay && est.bestSuit !== cur.spec.suit && Math.floor(est.bestTricksFloat) >= 8) {
      const changeBid = Math.min(13, Math.max(8, Math.floor(est.bestTricksFloat)));
      applyOnlineAction(match, seatIdx, { type: 'color_pick', bid: changeBid, suit: est.bestSuit }, nowMs, true);
      return;
    }
    const isLast = cur.colorPos === 3;
    const sumSoFar = cur.rawBids.reduce((acc, v) => acc + (v ?? 0), 0);
    const forbidden = isLast ? (13 - sumSoFar) : -1;
    let pick = 0, bestDist = 99;
    for (let b = 0; b <= 13; b++) {
      if (b === forbidden) continue;
      const d = Math.abs(b - est.forTrumpFloat);
      if (d < bestDist) { bestDist = d; pick = b; }
    }
    applyOnlineAction(match, seatIdx, { type: 'color_pick', bid: pick, suit: cur.spec.suit }, nowMs, true);
    return;
  }
  if (cur.phase === 'playing') {
    const card = chooseBotCard(cur, seatIdx);
    applyOnlineAction(match, seatIdx, { type: 'play_card', card }, nowMs, true);
  }
}

function resolveMajorityVote(match, nowMs) {
  const cur = match.cur;
  const counts = Object.fromEntries(cur.voteOptions.map(o => [o, 0]));
  for (const choice of Object.values(cur.votes)) {
    if (Object.hasOwn(counts, choice)) counts[choice]++;
  }
  const ranked = [...cur.voteOptions].sort((a, b) => counts[b] - counts[a]);
  const topCount = counts[ranked[0]] || 0;
  const tiedTop = ranked.filter(o => counts[o] === topCount);
  if (topCount === 0 || tiedTop.length > 1) {
    cur.votes = {};
    cur.voteTieCount = (cur.voteTieCount || 0) + 1;
    cur.banner = 'الفوت خلص بتعادل — حد يغيّر رأيه عشان الفوت يتحسم!';
    cur.bannerUntil = nowMs + 5000;
    cur.turnStartedAt = nowMs;
    cur.deadline = nowMs + 18000;
    match.revision += 1;
    match.updatedAt = new Date(nowMs).toISOString();
    return;
  }
  if (cur.voteKind === 'double') cur.doubleChoice = ranked[0];
  if (cur.voteKind === 'replay') cur.replayChoice = ranked[0];
  commitCompletedRound(match, nowMs);
}

function applyOnlineAction(match, seatIdx, action, nowMs = Date.now(), internal = false) {
  if (!match || match.stage !== 'playing' || !match.cur) return match;
  const cur = match.cur;

  if (action.type === 'takeover_seat') {
    const tIdx = Number.isInteger(action.seatIndex) ? action.seatIndex : seatIdx;
    if (tIdx < 0 || tIdx > 3) return match;
    const target = match.seats[tIdx];
    if (!target) return match;
    if (match.scope === 'league' && action.playerKind !== 'member') {
      throw Error('بولة الدوري الرسمي متاحة للأعضاء المسجّلين بس.');
    }
    const alreadySeated = match.seats.findIndex((s, i) => i !== tIdx && s.kind !== 'bot' && !s.botReplaced && ((action.playerId && s.id === action.playerId) || (action.tokenCommit && s.tokenCommit === action.tokenCommit)));
    if (alreadySeated >= 0) throw Error('أنت قاعد بالفعل على كرسي تاني في الترابيزة دي.');
    const oldNick = target.nickname || target.name;
    const newName = String(action.name || oldNick).trim().slice(0, 32) || oldNick;
    const newNick = String(action.nickname || newName).trim().slice(0, 18) || oldNick;
    if (target.kind === 'bot') {
      target.kind = action.playerKind === 'member' ? 'member' : 'guest';
      target.name = newName;
      target.nickname = newNick;
    } else if (action.playerId && action.playerId !== target.id && match.scope === 'friendly') {
      target.nickname = newNick;
    }
    target.claimedBy = String(action.playerId || '');
    target.botReplaced = false;
    target.strikes = 0;
    if (action.tokenCommit) target.tokenCommit = action.tokenCommit;
    if (action.seatToken) target.seatToken = action.seatToken;
    if (!Array.isArray(match.seatLastSeen)) match.seatLastSeen = [nowMs, nowMs, nowMs, nowMs];
    match.seatLastSeen[tIdx] = nowMs;
    cur.banner = 'دخل ' + newNick + ' يكمّل البولة مكان ' + oldNick;
    cur.bannerUntil = nowMs + 3600;
    match.revision += 1;
    match.updatedAt = new Date(nowMs).toISOString();
    return match;
  }

  if (action.type === 'rejoin') {
    const seat = match.seats[seatIdx];
    if (seat && seat.kind !== 'bot') {
      seat.botReplaced = false;
      seat.strikes = 0;
      if (action.tokenCommit) seat.tokenCommit = action.tokenCommit;
      if (action.seatToken) seat.seatToken = action.seatToken;
      cur.banner = 'رجع ' + seat.nickname + ' للترابيزة وكمل مكان البوت';
      cur.bannerUntil = nowMs + 3000;
      match.revision += 1;
      match.updatedAt = new Date(nowMs).toISOString();
    }
    return match;
  }

  if (seatIdx >= 0 && seatIdx <= 3 && !internal) {
    if (!Array.isArray(match.seatLastSeen)) match.seatLastSeen = [nowMs, nowMs, nowMs, nowMs];
    match.seatLastSeen[seatIdx] = nowMs;
  }

  if (action.type === 'set_bot_prefs') {
    if (['1x', '2x', 'instant'].includes(action.botSpeed)) match.botSpeed = action.botSpeed;
    if (['calm', 'balanced', 'gambler'].includes(action.botDifficulty)) match.botDifficulty = action.botDifficulty;
    match.revision += 1;
    match.updatedAt = new Date(nowMs).toISOString();
    return match;
  }

  if (action.type === 'spectator_react') {
    const item = ONLINE_BANTER_MAP[String(action.key || '')];
    if (!item || !item.isEmoji) return match;
    if (!Array.isArray(match.crowdFx)) match.crowdFx = [];
    match.crowdFx = match.crowdFx.filter(fx => fx && fx.until > nowMs);
    if (match.crowdFx.length >= 8) return match;
    const sender = String(action.sender || 'متفرج').slice(0, 14);
    const xPct = 14 + ((nowMs * 17 + match.crowdFx.length * 23) % 72);
    match.crowdFx.push({
      id: 'cr-' + nowMs.toString(36) + '-' + match.crowdFx.length,
      key: item.key,
      sender,
      xPct,
      until: nowMs + 3400
    });
    match.revision += 1;
    match.updatedAt = new Date(nowMs).toISOString();
    return match;
  }

  if (action.type === 'banter') {
    const item = ONLINE_BANTER_MAP[String(action.key || '')];
    if (seatIdx < 0 || seatIdx > 3 || !item) return match;
    if (!Array.isArray(match.banter)) match.banter = [null, null, null, null];
    const prev = match.banter[seatIdx];
    if (prev && prev.sentAt && nowMs - prev.sentAt < 850) return match;
    match.banter[seatIdx] = {
      id: nowMs.toString(36) + '-' + seatIdx,
      key: item.key,
      text: item.text,
      icon: item.icon || '',
      isEmoji: item.isEmoji,
      sentAt: nowMs,
      until: nowMs + 3800
    };
    match.revision += 1;
    match.updatedAt = new Date(nowMs).toISOString();
    return match;
  }

  if (action.type === 'request_restart') {
    if (seatIdx < 0 || isSeatBot(match.seats[seatIdx])) return match;
    if (cur.restartVote || ['round_summary', 'vote_double', 'vote_replay'].includes(cur.phase)) return match;
    if (cur.redealUsedBy.includes(seatIdx)) throw Error('طلبت إعادة الراوند مرة بالفعل في الراوند ده.');
    const humans = activeHumanIndices(match);
    cur.redealUsedBy.push(seatIdx);
    if (humans.length <= 1) {
      dealCurrentRound(match, nowMs, 'تمت إعادة توزيع الراوند');
      return match;
    }
    cur.restartVote = {
      initiator: seatIdx,
      votes: { [seatIdx]: true },
      pausedRemainingMs: Math.max(4000, cur.deadline - nowMs),
      deadline: nowMs + 15000
    };
    match.revision += 1;
    match.updatedAt = new Date(nowMs).toISOString();
    return match;
  }

  if (action.type === 'vote_restart') {
    const rv = cur.restartVote;
    if (!rv || seatIdx < 0 || isSeatBot(match.seats[seatIdx])) return match;
    if (!action.yes) {
      const rem = rv.pausedRemainingMs || ((match.timerSec || 15) * 1000);
      cur.restartVote = null;
      cur.deadline = nowMs + rem;
      cur.banner = match.seats[seatIdx].nickname + ' رفض إعادة الراوند — اللعب مكمل';
      cur.bannerUntil = nowMs + 3200;
      match.revision += 1;
      match.updatedAt = new Date(nowMs).toISOString();
      return match;
    }
    rv.votes[seatIdx] = true;
    const humans = activeHumanIndices(match);
    if (humans.every(h => rv.votes[h] === true)) {
      dealCurrentRound(match, nowMs, 'موافقة جماعية — تمت إعادة توزيع الورق');
      return match;
    }
    match.revision += 1;
    match.updatedAt = new Date(nowMs).toISOString();
    return match;
  }

  if (cur.restartVote) return match;

  if (action.type === 'skip_summary' && cur.phase === 'round_summary') {
    dealCurrentRound(match, nowMs);
    return match;
  }

  if (action.type === 'vote_decision' && (cur.phase === 'vote_double' || cur.phase === 'vote_replay')) {
    if (seatIdx < 0 || !cur.voteOptions.includes(action.choice)) return match;
    cur.votes[seatIdx] = action.choice;
    cur.voteEmptyRetries = 0;
    const humans = activeHumanIndices(match);
    if (humans.every(h => cur.votes[h])) {
      resolveMajorityVote(match, nowMs);
    } else {
      match.revision += 1;
      match.updatedAt = new Date(nowMs).toISOString();
    }
    return match;
  }

  if (action.type === 'dash' && (cur.phase === 'dash_prompt' || cur.phase === 'change_dash_prompt')) {
    if (seatIdx < 0 || seatIdx > 3 || cur.dashAnswers[seatIdx] !== null) return match;
    cur.dashAnswers[seatIdx] = Boolean(action.yes);

    if (cur.phase === 'dash_prompt') {
      if (cur.dashAnswers.every(a => a !== null)) {
        const yesCount = cur.dashAnswers.filter(Boolean).length;
        if (yesCount === 4) {
          dealCurrentRound(match, nowMs, 'الأربعة طلبوا Dash Call — إعادة توزيع الورق');
          return match;
        }
        cur.dashed = cur.dashAnswers.map(Boolean);
        for (let i = 0; i < 4; i++) {
          if (cur.dashed[i]) cur.calls[i] = { role: 'dash', bid: 0, suit: '' };
        }
        startAuctionFrom(match, cur.auctionStarter, nowMs);
        return match;
      }
    } else {
      if (cur.dashAnswers.every(a => a !== null)) {
        const pc = cur.pendingChange;
        cur.pendingChange = null;
        cur.change = true;
        cur.changeBy = pc.seat;
        cur.changeSuit = pc.suit;
        cur.rawBids = [null, null, null, null];
        cur.calls = [null, null, null, null];
        cur.dashed = cur.dashAnswers.map((a, idx) => idx !== pc.seat && Boolean(a));
        for (let i = 0; i < 4; i++) {
          if (cur.dashed[i]) cur.calls[i] = { role: 'dash', bid: 0, suit: '' };
        }
        if (cur.dashed.filter(Boolean).length === 3 && pc.bid === 13) {
          for (let off = 3; off >= 1; off--) {
            const s = (pc.seat + off) % 4;
            if (cur.dashed[s]) { cur.dashed[s] = false; cur.calls[s] = null; break; }
          }
        }
        cur.highCall = { seat: pc.seat, bid: pc.bid, suit: pc.suit };
        const suitMark = ON_SUIT_INFO[pc.suit]?.mark || '';
        cur.banner = match.seats[pc.seat].nickname + ' طلب Change: ' + pc.bid + ' ' + suitMark;
        cur.bannerUntil = nowMs + 3800;
        startAuctionFrom(match, pc.seat, nowMs);
        return match;
      }
    }
    match.revision += 1;
    match.updatedAt = new Date(nowMs).toISOString();
    return match;
  }

  if (cur.phase === 'auction' && seatIdx === cur.turnSeat) {
    if (action.type === 'auction_hold' && cur.highCall?.seat === seatIdx) {
      setPhaseTurn(match, 'confirm_call', seatIdx, nowMs);
      match.revision += 1;
      match.updatedAt = new Date(nowMs).toISOString();
      return match;
    }
    if (action.type !== 'auction_bid') return match;
    const dashCnt = cur.dashed.filter(Boolean).length;

    if (action.kind === 'pass') {
      if (cur.highCall?.seat === seatIdx) {
        setPhaseTurn(match, 'confirm_call', seatIdx, nowMs);
      } else {
        cur.passed[seatIdx] = true;
        cur.acted[seatIdx] = true;
        pushOnlineEvent(match, { type: 'bid', seat: seatIdx, label: 'Pass', kind: 'pass' });
        advanceAuctionTurn(match, seatIdx, nowMs);
      }
      match.revision += 1;
      match.updatedAt = new Date(nowMs).toISOString();
      return match;
    }

    if (action.kind === 'with') {
      if (!cur.highCall || cur.highCall.seat === seatIdx) throw Error('مفيش كول تدخل معاه With دلوقتي.');
      cur.withJoin[seatIdx] = { minBid: cur.highCall.bid, suit: cur.highCall.suit };
      cur.acted[seatIdx] = true;
      pushOnlineEvent(match, { type: 'bid', seat: seatIdx, label: 'With ' + cur.highCall.bid, kind: 'with' });
      advanceAuctionTurn(match, seatIdx, nowMs);
      match.revision += 1;
      match.updatedAt = new Date(nowMs).toISOString();
      return match;
    }

    if (action.kind === 'call') {
      const bid = Number(action.bid), suit = String(action.suit || '');
      if (dashCnt === 3 && bid === 13) throw Error('مجموع الطلبات ما ينفعش يساوي ١٣.');
      if (cur.change && bid < 8) throw Error('في الـ Change الطلب بيبدأ من ٨ لمّات.');
      if (cur.change && suit === cur.spec.suit) throw Error('في الـ Change لازم تختار لون مختلف عن لون الراوند الأصلي.');
      if (!isHigherAuctionCall(bid, suit, cur.highCall)) throw Error('لازم تعلّي على آخر كول في اللمّات أو اللون.');
      cur.highCall = { seat: seatIdx, bid, suit };
      if (cur.change) { cur.changeBy = seatIdx; cur.changeSuit = suit; }
      cur.acted = [false, false, false, false];
      cur.acted[seatIdx] = true;
      pushOnlineEvent(match, { type: 'bid', seat: seatIdx, label: bid + ' ' + (ON_SUIT_INFO[suit]?.mark || ''), kind: bid >= 8 ? 'super' : 'call' });
      advanceAuctionTurn(match, seatIdx, nowMs);
      match.revision += 1;
      match.updatedAt = new Date(nowMs).toISOString();
      return match;
    }
  }

  if (cur.phase === 'confirm_call' && seatIdx === cur.turnSeat && action.type === 'confirm_bid') {
    const hc = cur.highCall;
    const bid = Number(action.bid ?? hc.bid);
    const suit = String(action.suit || hc.suit);
    const dashCnt = cur.dashed.filter(Boolean).length;
    if (!Number.isInteger(bid) || bid < hc.bid || bid > 13) throw Error('ما ينفعش تنزل عن آخر رقم قلته (' + hc.bid + ').');
    if (dashCnt === 3 && bid === 13) throw Error('مجموع الطلبات ما ينفعش يساوي ١٣.');
    if (suitStrength(suit) < 0) throw Error('اختار اللون.');
    if (cur.change && suit === cur.spec.suit) throw Error('في الـ Change اختار لون غير اللون الإجباري.');
    if (bid === hc.bid && suitStrength(suit) < suitStrength(hc.suit)) {
      throw Error('عشان تغيّر للون أقل لازم تعلّي عدد اللمّات الأول.');
    }
    lockCallerAndProceedToTricks(match, seatIdx, bid, suit, nowMs);
    match.revision += 1;
    match.updatedAt = new Date(nowMs).toISOString();
    return match;
  }

  if (cur.phase === 'tricks_bid' && seatIdx === cur.turnSeat && action.type === 'pick_tricks') {
    const bid = Number(action.bid);
    const { allowed, hasWith, callerBid } = tricksBidConstraints(cur, seatIdx);
    if (!allowed.includes(bid)) throw Error('عدد اللمّات ده غير مسموح (راجع سقف الكول وممنوع مجموع ١٣).');
    const role = (hasWith || bid === callerBid) ? 'with' : 'normal';
    cur.calls[seatIdx] = { role, bid, suit: '' };
    pushOnlineEvent(match, { type: 'bid', seat: seatIdx, label: (role === 'with' ? 'W ' : '') + bid, kind: role });
    cur.tricksPos += 1;
    if (cur.tricksPos >= cur.tricksOrder.length) {
      finalizeCallsAndStartPlay(match, cur.tricksOrder.at(-1), nowMs);
    } else {
      setPhaseTurn(match, 'tricks_bid', cur.tricksOrder[cur.tricksPos], nowMs);
    }
    match.revision += 1;
    match.updatedAt = new Date(nowMs).toISOString();
    return match;
  }

  if (cur.phase === 'color_bid' && seatIdx === cur.turnSeat && action.type === 'color_pick') {
    const bid = Number(action.bid);
    const chosenSuit = String(action.suit || cur.spec.suit);
    if (!Number.isInteger(bid) || bid < 0 || bid > 13) throw Error('اختار من ٠ لـ ١٣ لمّة.');
    const isChanging = chosenSuit !== cur.spec.suit;
    if (isChanging) {
      if (cur.spec.saeedaReplay) throw Error('إعادة لون الصعايدة مفيهاش Change.');
      if (bid < 8) throw Error('لازم تطلب ٨ لمّات أو أكتر عشان تفتح باقي الألوان وتعمل Change.');
      if (suitStrength(chosenSuit) < 0) throw Error('اختار لون الـ Change.');
      cur.pendingChange = { seat: seatIdx, bid, suit: chosenSuit };
      cur.dashAnswers = [null, null, null, null];
      cur.dashAnswers[seatIdx] = false;
      cur.phase = 'change_dash_prompt';
      cur.turnSeat = -1;
      cur.turnStartedAt = nowMs;
      cur.deadline = nowMs + (match.timerSec || 15) * 1000;
      match.revision += 1;
      match.updatedAt = new Date(nowMs).toISOString();
      return match;
    }

    const isLast = cur.colorPos === 3;
    const sumSoFar = cur.rawBids.reduce((acc, v) => acc + (v ?? 0), 0);
    if (isLast && sumSoFar + bid === 13) throw Error('مجموع الطلبات ١٣ — اختار رقم يخلي الراوند أوفر أو أندر.');
    cur.rawBids[seatIdx] = bid;
    cur.colorPos += 1;

    if (cur.colorPos < 4) {
      setPhaseTurn(match, 'color_bid', cur.colorOrder[cur.colorPos], nowMs);
    } else {
      const order = cur.colorOrder;
      const high = Math.max(...order.map(s => cur.rawBids[s]));
      const leader = order.find(s => cur.rawBids[s] === high);
      const isSuper = high >= 8;
      for (const s of order) {
        const b = cur.rawBids[s];
        const role = s === leader ? (isSuper ? 'super' : 'main') : (b === high ? 'with' : 'normal');
        cur.calls[s] = { role, bid: b, suit: '' };
      }
      cur.callerSeat = leader;
      cur.trumpSuit = cur.spec.suit;
      finalizeCallsAndStartPlay(match, order[3], nowMs);
    }
    match.revision += 1;
    match.updatedAt = new Date(nowMs).toISOString();
    return match;
  }

  if (cur.phase === 'playing' && seatIdx === cur.turnSeat && action.type === 'play_card') {
    if (cur.trickPauseUntil > 0) return match;
    const hand = cur.hands[seatIdx] || [];
    const card = String(action.card || '');
    if (!hand.includes(card)) throw Error('الورقة دي مش في إيدك.');
    const legal = legalCardsForHand(hand, cur.trick);
    if (!legal.includes(card)) throw Error('لازم تلعب ورقة من نفس اللون المسحوب على الأرض.');

    if (cur.trick.length > 0) {
      const leadSuit = parseCard(cur.trick[0].card).suit;
      const playedSuit = parseCard(card).suit;
      if (playedSuit !== leadSuit && !cur.voidSuits[seatIdx].includes(leadSuit)) {
        cur.voidSuits[seatIdx].push(leadSuit);
      }
    }

    cur.hands[seatIdx] = hand.filter(c => c !== card);
    cur.trick.push({ seat: seatIdx, card });
    pushOnlineEvent(match, { type: 'play', seat: seatIdx, card, trickNum: cur.trickNum, plays: [...cur.trick] });

    if (cur.trick.length < 4) {
      setPhaseTurn(match, 'playing', (seatIdx + 1) % 4, nowMs);
    } else {
      const winner = evaluateTrickWinner(cur.trick, cur.trumpSuit);
      cur.trickWinnerSeat = winner;
      cur.trickPauseUntil = nowMs + botDelayForSpeed(match.botSpeed).trickPauseMs;
      cur.turnSeat = -1;
      pushOnlineEvent(match, { type: 'trick_win', winnerSeat: winner, trickNum: cur.trickNum, plays: [...cur.trick] });
    }
    match.revision += 1;
    match.updatedAt = new Date(nowMs).toISOString();
    return match;
  }

  return match;
}

function tickOnlineMatch(match, nowMs = Date.now()) {
  if (!match || match.stage !== 'playing' || !match.cur) return false;
  let mutated = false;
  let guard = 0;

  while (match.stage === 'playing' && match.cur && guard++ < 8) {
    const cur = match.cur;

    if (cur.banner && cur.bannerUntil && nowMs >= cur.bannerUntil) {
      cur.banner = '';
      cur.bannerUntil = 0;
      mutated = true;
    }

    if (cur.restartVote) {
      const humans = activeHumanIndices(match);
      if (humans.every(h => cur.restartVote.votes[h] === true)) {
        dealCurrentRound(match, nowMs, 'موافقة جماعية — تمت إعادة توزيع الورق');
        mutated = true;
        continue;
      }
      if (nowMs >= cur.restartVote.deadline) {
        const rem = cur.restartVote.pausedRemainingMs || ((match.timerSec || 15) * 1000);
        cur.restartVote = null;
        cur.deadline = nowMs + rem;
        cur.banner = 'انتهى وقت التصويت — اللعب مكمل';
        cur.bannerUntil = nowMs + 3000;
        match.revision += 1;
        mutated = true;
      }
      break;
    }

    if (cur.phase === 'playing' && cur.trickPauseUntil > 0) {
      if (nowMs >= cur.trickPauseUntil) {
        const w = cur.trickWinnerSeat;
        cur.lastTrick = [...cur.trick];
        cur.tricksWon[w] += 1;
        cur.trick = [];
        cur.trickPauseUntil = 0;
        if (cur.trickNum >= 13) {
          checkPostPlayVotesOrCommit(match, nowMs);
        } else {
          cur.trickNum += 1;
          cur.leadSeat = w;
          setPhaseTurn(match, 'playing', w, nowMs);
        }
        match.revision += 1;
        mutated = true;
        continue;
      }
      break;
    }

    if (cur.phase === 'round_summary') {
      if (nowMs >= cur.summaryUntil) {
        dealCurrentRound(match, nowMs);
        mutated = true;
        continue;
      }
      break;
    }

    if (cur.phase === 'vote_double' || cur.phase === 'vote_replay') {
      const humans = activeHumanIndices(match);
      if (!humans.length || humans.every(h => cur.votes[h])) {
        if (!humans.length) {
          if (cur.voteKind === 'double') cur.doubleChoice = cur.voteOptions?.[0] || 'together';
          else cur.replayChoice = cur.voteOptions?.[0] || 'immediate';
          commitCompletedRound(match, nowMs);
        } else {
          resolveMajorityVote(match, nowMs);
        }
        mutated = true;
        continue;
      }
      if (nowMs >= cur.deadline) {
        if (Object.keys(cur.votes).length > 0) {
          resolveMajorityVote(match, nowMs);
        } else {
          cur.voteEmptyRetries = (cur.voteEmptyRetries || 0) + 1;
          if (cur.voteEmptyRetries < 3) {
            cur.turnStartedAt = nowMs;
            cur.deadline = nowMs + 18000;
            match.revision += 1;
          } else {
            cur.votes[humans[0]] = cur.voteOptions[0];
            resolveMajorityVote(match, nowMs);
          }
        }
        mutated = true;
        continue;
      }
      break;
    }

    if (cur.phase === 'dash_prompt' || cur.phase === 'change_dash_prompt') {
      let actedAny = false;
      if (nowMs >= cur.turnStartedAt + botDelayForSpeed(match.botSpeed).dashMs) {
        for (let i = 0; i < 4; i++) {
          if (cur.dashAnswers[i] === null && isSeatBot(match.seats[i])) {
            executeAutoOrBotAction(match, i, false, nowMs);
            actedAny = true;
            mutated = true;
            break;
          }
        }
      }
      if (actedAny) continue;
      if (nowMs >= cur.deadline) {
        for (let i = 0; i < 4; i++) {
          if (cur.dashAnswers[i] === null) {
            executeAutoOrBotAction(match, i, !isSeatBot(match.seats[i]), nowMs);
            mutated = true;
            if (match.cur !== cur || (cur.phase !== 'dash_prompt' && cur.phase !== 'change_dash_prompt')) break;
          }
        }
        continue;
      }
      break;
    }

    if (cur.turnSeat >= 0) {
      const seat = match.seats[cur.turnSeat];
      if (isSeatBot(seat)) {
        if (nowMs >= cur.turnStartedAt + botDelayForSpeed(match.botSpeed).actMs) {
          executeAutoOrBotAction(match, cur.turnSeat, false, nowMs);
          mutated = true;
          continue;
        }
        break;
      }
      if (nowMs >= cur.deadline) {
        executeAutoOrBotAction(match, cur.turnSeat, true, nowMs);
        mutated = true;
        continue;
      }
    }
    break;
  }

  if (mutated) match.updatedAt = new Date(nowMs).toISOString();
  return mutated;
}

function nextOnlineWakeAt(match, nowMs = Date.now()) {
  if (!match || match.stage !== 'playing' || !match.cur) return 0;
  const cur = match.cur;
  const candidates = [];
  if (cur.banner && cur.bannerUntil > 0) candidates.push(cur.bannerUntil);
  if (cur.restartVote) {
    if (cur.restartVote.deadline > 0) candidates.push(cur.restartVote.deadline);
  } else if (cur.phase === 'playing' && cur.trickPauseUntil > 0) {
    candidates.push(cur.trickPauseUntil);
  } else if (cur.phase === 'round_summary') {
    if (cur.summaryUntil > 0) candidates.push(cur.summaryUntil);
  } else if (cur.phase === 'vote_double' || cur.phase === 'vote_replay') {
    if (cur.deadline > 0) candidates.push(cur.deadline);
  } else if (cur.phase === 'dash_prompt' || cur.phase === 'change_dash_prompt') {
    const hasPendingBot = [0, 1, 2, 3].some(i => cur.dashAnswers[i] === null && isSeatBot(match.seats[i]));
    if (hasPendingBot) candidates.push((cur.turnStartedAt || nowMs) + botDelayForSpeed(match.botSpeed).dashMs + 15);
    if (cur.deadline > 0) candidates.push(cur.deadline);
  } else if (cur.turnSeat >= 0) {
    if (isSeatBot(match.seats[cur.turnSeat])) candidates.push((cur.turnStartedAt || nowMs) + botDelayForSpeed(match.botSpeed).actMs + 15);
    else if (cur.deadline > 0) candidates.push(cur.deadline);
  }
  if (!candidates.length) return 0;
  const earliest = Math.min(...candidates);
  return Math.max(nowMs + 40, earliest);
}

function redactOnlineMatch(match, seatToken = '') {
  if (!match) return null;
  const viewerSeat = matchSeatByToken(match, seatToken);
  const nowTs = Date.now();
  const connectedSet = match._connectedSeats instanceof Set ? match._connectedSeats : null;
  const publicSeats = match.seats.map((s, idx) => {
    const isBot = s.kind === 'bot' || Boolean(s.botReplaced);
    const lastSeen = match.seatLastSeen?.[idx] || Date.parse(match.startedAt || '') || nowTs;
    let presence = 'online';
    if (isBot) presence = 'bot';
    else if (connectedSet) presence = connectedSet.has(idx) ? 'online' : ((nowTs - lastSeen < 22000) ? 'idle' : 'offline');
    else presence = (nowTs - lastSeen < 28000) ? 'online' : 'idle';
    return {
      index: s.index,
      id: s.id,
      kind: s.kind,
      name: s.name,
      nickname: s.nickname,
      botTint: Number.isInteger(s.botTint) ? s.botTint : (s.index % 6),
      strikes: s.strikes || 0,
      botReplaced: Boolean(s.botReplaced),
      presence
    };
  });
  let publicCur = null;
  if (match.cur) {
    const c = match.cur;
    const hidePending = c.pendingChange && viewerSeat !== c.pendingChange.seat;
    publicCur = {
      ...c,
      liveFactor: currentOnlineLiveFactor(match),
      hands: undefined,
      initialHands: undefined,
      myInitialHand: viewerSeat >= 0 ? [...(c.initialHands?.[viewerSeat] || c.hands[viewerSeat] || [])] : [],
      myHand: viewerSeat >= 0 ? [...(c.hands[viewerSeat] || [])] : [],
      handCounts: c.hands.map(h => h.length),
      pendingChange: c.pendingChange
        ? (hidePending ? { seat: c.pendingChange.seat, hidden: true } : { ...c.pendingChange })
        : null
    };
  }
  return {
    id: match.id,
    code: match.code,
    scope: match.scope,
    seasonNumber: match.seasonNumber,
    seasons: match.seasons,
    leaguePlayers: match.leaguePlayers,
    exhibition: match.exhibition,
    withBots: Boolean(match.withBots),
    lengthMode: normalizeOnlineLength(match.lengthMode),
    botSpeed: match.botSpeed || '1x',
    botDifficulty: match.botDifficulty || 'balanced',
    dailyDateKey: match.dailyDateKey || '',
    timerSec: match.timerSec,
    startedAt: match.startedAt,
    updatedAt: match.updatedAt,
    stage: match.stage,
    viewerSeat,
    seats: publicSeats,
    plan: match.plan,
    rounds: match.rounds,
    totals: match.totals,
    banter: Array.from({ length: 4 }, (_, i) => {
      const b = match.banter?.[i];
      return (b && b.until > nowTs) ? { id: b.id, key: b.key, text: b.text, icon: b.icon || '', isEmoji: Boolean(b.isEmoji), until: b.until } : null;
    }),
    crowdFx: Array.isArray(match.crowdFx) ? match.crowdFx.filter(fx => fx && fx.until > nowTs) : [],
    eventSeq: match.eventSeq || 0,
    events: Array.isArray(match.events) ? match.events.slice(-24) : [],
    colorRiskHolder: match.colorRiskHolder,
    finalOrder: match.finalOrder,
    completedGame: match.completedGame,
    revision: match.revision,
    serverNow: Date.now(),
    cur: publicCur
  };
}

async function loadEvents(kv) {
  const raw = await kv.get(KEY);
  if (!raw) return [];
  try {
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

async function persistCompletedOnlineMatchToLeague(kv, match) {
  if (!kv || !match || match.stage !== 'done' || !match.completedGame || match.savedToLeague) return;
  let events = await loadEvents(kv);
  const gKey = 'game:' + match.completedGame.id;
  if (!events.some(e => e.key === gKey)) {
    let seq = events.at(-1)?.seq ?? 0;
    seq += 1;
    events.push({
      seq,
      key: gKey,
      kind: 'game',
      at: match.completedGame.finishedAt,
      payload: match.completedGame
    });
    events = events.filter(e => !(e.kind === 'room' && e.payload?.code === match.code));
    seq += 1;
    events.push({
      seq,
      key: 'room:' + match.code + ':done-' + seq,
      kind: 'room',
      at: match.completedGame.finishedAt,
      payload: {
        code: match.code,
        scope: match.scope,
        lengthMode: normalizeOnlineLength(match.lengthMode),
        timerSec: match.timerSec,
        status: 'closed',
        seats: [null, null, null, null],
        updatedAt: match.completedGame.finishedAt
      }
    });
    await kv.put(KEY, JSON.stringify(events));
  }
  match.savedToLeague = true;
}

async function forwardDoAndPersistIfDone(stub, req, env) {
  const res = await stub.fetch(req);
  if (!res.ok) return res;
  let data;
  try { data = await res.json(); } catch { return res; }
  if (data?.rawDone && env.LEAGUE_DB) {
    await persistCompletedOnlineMatchToLeague(env.LEAGUE_DB, data.rawDone);
    await stub.fetch(new Request('https://do.bola/online', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ op: 'mark_saved', matchId: data.rawDone.id })
    })).catch(() => {});
  }
  if (data && Object.hasOwn(data, 'rawDone')) delete data.rawDone;
  return json(data, res.status);
}

async function handleOnlineApi(request, env) {
  const url = new URL(request.url);
  const hasDO = Boolean(env.ONLINE_ROOMS && typeof env.ONLINE_ROOMS.idFromName === 'function');
  const upgrade = request.headers.get('Upgrade');

  // 1. WebSocket Real-Time Upgrade -> Durable Object Room Instance
  if (upgrade && upgrade.toLowerCase() === 'websocket') {
    const code = String(url.searchParams.get('code') || '').trim().toUpperCase();
    if (!/^[A-Z0-9]{4,8}$/.test(code)) return json({ error: 'bad-code' }, 400);
    if (!hasDO) return json({ error: 'do-not-bound', mode: 'kv' }, 501);
    const stub = env.ONLINE_ROOMS.get(env.ONLINE_ROOMS.idFromName(code));
    return stub.fetch(request);
  }

  // 2. Durable Object HTTP Path (when ONLINE_ROOMS binding is configured)
  if (hasDO) {
    if (request.method === 'GET') {
      const code = String(url.searchParams.get('code') || '').trim().toUpperCase();
      if (!/^[A-Z0-9]{4,8}$/.test(code)) return json({ error: 'bad-code' }, 400);
      const stub = env.ONLINE_ROOMS.get(env.ONLINE_ROOMS.idFromName(code));
      return forwardDoAndPersistIfDone(stub, request, env);
    }
    if (request.method === 'POST') {
      let body;
      try { body = await request.clone().json(); } catch { return json({ error: 'bad-json' }, 400); }
      const op = String(body?.op || '');
      const code = String(op === 'start' ? body?.room?.code : body?.code || '').trim().toUpperCase();
      if (!/^[A-Z0-9]{4,8}$/.test(code)) return json({ error: 'bad-code' }, 400);
      const stub = env.ONLINE_ROOMS.get(env.ONLINE_ROOMS.idFromName(code));

      if (op === 'persist_done') {
        const rawRes = await stub.fetch(new Request('https://do.bola/online?raw=1'));
        if (rawRes.ok) {
          const rawData = await rawRes.json().catch(() => null);
          if (rawData?.rawMatch?.stage === 'done' && env.LEAGUE_DB) {
            await persistCompletedOnlineMatchToLeague(env.LEAGUE_DB, rawData.rawMatch);
            await stub.fetch(new Request('https://do.bola/online', {
              method: 'POST',
              headers: { 'content-type': 'application/json' },
              body: JSON.stringify({ op: 'mark_saved', matchId: rawData.rawMatch.id })
            })).catch(() => {});
          }
        }
        return json({ ok: true, mode: 'do' });
      }

      if (op === 'close' && env.LEAGUE_DB) {
        await env.LEAGUE_DB.delete(MATCH_PREFIX + code).catch(() => {});
      }
      if (op === 'action' && body?.action?.type === 'takeover_seat') {
        const tok = String(body?.token || '');
        const enrichedBody = {
          ...body,
          action: { ...body.action, ...(tok ? { tokenCommit: makeSeatCommit(tok) } : {}) }
        };
        const tryRes = await stub.fetch(new Request(request.url, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify(enrichedBody)
        }));
        if (tryRes.status === 403 && body.action.targetSeatId && !String(body.action.targetSeatId).startsWith('guest:BOT-')) {
          const fallbackReq = new Request(request.url, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({
              ...body,
              action: { type: 'rejoin', playerId: String(body.action.targetSeatId) }
            })
          });
          return forwardDoAndPersistIfDone(stub, fallbackReq, env);
        }
        let data;
        try { data = await tryRes.json(); } catch { return tryRes; }
        if (data?.rawDone && env.LEAGUE_DB) {
          await persistCompletedOnlineMatchToLeague(env.LEAGUE_DB, data.rawDone);
        }
        if (data && Object.hasOwn(data, 'rawDone')) delete data.rawDone;
        return json(data, tryRes.status);
      }
      return forwardDoAndPersistIfDone(stub, request, env);
    }
    return json({ error: 'method-not-allowed' }, 405);
  }

  // 3. Automatic KV Fallback Path (before ONLINE_ROOMS is bound in Cloudflare)
  if (!env.LEAGUE_DB) return json({ error: 'kv-not-bound' }, 503);
  const now = Date.now();

  if (request.method === 'GET') {
    const code = String(url.searchParams.get('code') || '').trim().toUpperCase();
    const token = String(url.searchParams.get('token') || '');
    if (!/^[A-Z0-9]{4,8}$/.test(code)) return json({ error: 'bad-code' }, 400);
    const raw = await env.LEAGUE_DB.get(MATCH_PREFIX + code);
    if (!raw) return json({ error: 'not-found' }, 404);
    let match;
    try { match = JSON.parse(raw); } catch { return json({ error: 'corrupt-match' }, 500); }
    const pollSeat = matchSeatByToken(match, token);
    if (pollSeat >= 0) { match.seatLastSeen ??= [now, now, now, now]; match.seatLastSeen[pollSeat] = now; }
    const changed = tickOnlineMatch(match, now);
    if (changed) {
      if (match.stage === 'done') await persistCompletedOnlineMatchToLeague(env.LEAGUE_DB, match);
      await env.LEAGUE_DB.put(MATCH_PREFIX + code, JSON.stringify(match), { expirationTtl: 86400 });
    }
    return json({ ok: true, match: redactOnlineMatch(match, token) });
  }

  if (request.method === 'POST') {
    let body;
    try { body = await request.json(); } catch { return json({ error: 'bad-json' }, 400); }
    const op = String(body?.op || '');
    const token = String(body?.token || '');

    if (op === 'start') {
      const room = body?.room;
      const code = String(room?.code || '').trim().toUpperCase();
      if (!/^[A-Z0-9]{4,8}$/.test(code)) return json({ error: 'bad-code' }, 400);
      const existingRaw = await env.LEAGUE_DB.get(MATCH_PREFIX + code);
      if (existingRaw) {
        try {
          const existing = JSON.parse(existingRaw);
          if (existing && existing.stage === 'playing' && (!room.matchId || existing.id === room.matchId)) {
            return json({ ok: true, match: redactOnlineMatch(existing, token) });
          }
        } catch {}
      }
      try {
        const match = createOnlineMatch(room, body?.cfg || {}, now);
        await env.LEAGUE_DB.put(MATCH_PREFIX + code, JSON.stringify(match), { expirationTtl: 86400 });
        return json({ ok: true, match: redactOnlineMatch(match, token) });
      } catch (err) {
        return json({ error: err.message || 'start-failed' }, 400);
      }
    }

    if (op === 'action') {
      const code = String(body?.code || '').trim().toUpperCase();
      if (!/^[A-Z0-9]{4,8}$/.test(code)) return json({ error: 'bad-code' }, 400);
      const raw = await env.LEAGUE_DB.get(MATCH_PREFIX + code);
      if (!raw) return json({ error: 'not-found' }, 404);
      let match;
      try { match = JSON.parse(raw); } catch { return json({ error: 'corrupt-match' }, 500); }
      tickOnlineMatch(match, now);
      const act = body?.action || {};
      let seatIdx = matchSeatByToken(match, token);
      if (act.type === 'rejoin' && seatIdx < 0 && act.playerId) {
        seatIdx = match.seats.findIndex(s => s.kind !== 'bot' && s.id === act.playerId);
        if (seatIdx >= 0 && token) act.tokenCommit = makeSeatCommit(token);
      }
      if (act.type === 'takeover_seat' && seatIdx < 0) {
        const tIdx = Number(act.seatIndex);
        if (Number.isInteger(tIdx) && tIdx >= 0 && tIdx <= 3) {
          seatIdx = tIdx;
          if (token) act.tokenCommit = makeSeatCommit(token);
        }
      }
      if (seatIdx < 0 && act.type !== 'skip_summary' && act.type !== 'spectator_react' && act.type !== 'takeover_seat') {
        return json({ error: 'أنت في وضع المشاهدة أو على جهاز تاني — اضغط تأكيد الرجوع لاستعادة كرسيك.' }, 403);
      }
      try {
        applyOnlineAction(match, seatIdx, act, now);
        tickOnlineMatch(match, now);
        if (match.stage === 'done') await persistCompletedOnlineMatchToLeague(env.LEAGUE_DB, match);
        await env.LEAGUE_DB.put(MATCH_PREFIX + code, JSON.stringify(match), { expirationTtl: 86400 });
        return json({ ok: true, match: redactOnlineMatch(match, token) });
      } catch (err) {
        return json({ error: err.message || 'invalid-action', match: redactOnlineMatch(match, token) }, 400);
      }
    }

    if (op === 'close') {
      const code = String(body?.code || '').trim().toUpperCase();
      if (/^[A-Z0-9]{4,8}$/.test(code)) {
        await env.LEAGUE_DB.delete(MATCH_PREFIX + code);
      }
      return json({ ok: true });
    }

    return json({ error: 'unknown-op' }, 400);
  }

  return json({ error: 'method-not-allowed' }, 405);
}

async function handleLeagueGet(request, env) {
  if (!env.LEAGUE_DB) return json({ error: 'kv-not-bound' }, 503);
  const url = new URL(request.url);
  const after = Math.max(0, parseInt(url.searchParams.get('after') || '0', 10) || 0);
  const liveBefore = parseInt(url.searchParams.get('liveBefore') || '0', 10) || 0;
  let list = (await loadEvents(env.LEAGUE_DB)).filter(e => e.seq > after);
  if (liveBefore > 0) list = list.filter(e => e.kind === 'live' && e.seq <= liveBefore);
  const pageSize = 100;
  return json({ records: list.slice(0, pageSize), more: list.length > pageSize });
}

async function handleLeaguePost(request, env) {
  if (!env.LEAGUE_DB) return json({ error: 'kv-not-bound' }, 503);
  let body;
  try { body = await request.json(); } catch { return json({ error: 'bad-json' }, 400); }
  const incoming = Array.isArray(body?.records) ? body.records : [];
  let events = await loadEvents(env.LEAGUE_DB);
  let seen = new Set(events.map(e => e.key));
  let seq = events.at(-1)?.seq ?? 0;
  let changed = false;

  for (const rec of incoming) {
    if (!rec || typeof rec.key !== 'string' || !ALLOWED.has(rec.kind) || !rec.payload || seen.has(rec.key)) continue;

    if (rec.kind === 'live' && rec.payload.id) {
      events = events.filter(e => !(e.kind === 'live' && e.payload?.id === rec.payload.id));
    }
    if (rec.kind === 'account' && rec.payload?.id) {
      events = events.filter(e => !(e.kind === 'account' && e.payload?.id === rec.payload.id));
    }
    if (rec.kind === 'daily' && rec.payload?.dateKey && rec.payload?.playerId) {
      events = events.filter(e => !(e.kind === 'daily' && e.payload?.dateKey === rec.payload.dateKey && e.payload?.playerId === rec.payload.playerId));
    }
    if (rec.kind === 'room' && rec.payload?.code) {
      events = events.filter(e => !(e.kind === 'room' && e.payload?.code === rec.payload.code));
    }

    if (rec.kind === 'undo') {
      const p = rec.payload;
      const removedRounds = Array.isArray(p.removedRounds) ? p.removedRounds : [];
      const reopenedGames = new Set(Array.isArray(p.reopenedGames) ? p.reopenedGames : []);
      const removedAdj = new Set(Array.isArray(p.removedAdjustments) ? p.removedAdjustments : []);
      const liveReset = new Set(Array.isArray(p.liveResetIds) ? p.liveResetIds : []);
      events = events.filter(e => {
        if (e.kind === 'round' && removedRounds.some(r => r.id === e.payload?.id && e.payload?.number >= r.fromNumber)) return false;
        if (e.kind === 'game' && reopenedGames.has(e.payload?.id)) return false;
        if (e.kind === 'adjustment' && removedAdj.has(e.payload?.key)) return false;
        if (e.kind === 'live' && liveReset.has(e.payload?.id)) return false;
        return true;
      });
      seen = new Set(events.map(e => e.key));
    }

    if (rec.kind === 'delete') {
      const id = rec.payload?.id;
      if (!id || events.some(e => e.kind === 'game' && e.payload?.id === id)) continue;
      events = events.filter(e => !((e.kind === 'live' || e.kind === 'round') && e.payload?.id === id));
      seen = new Set(events.map(e => e.key));
    }

    seq += 1;
    events.push({ seq, key: rec.key, kind: rec.kind, at: rec.at || new Date().toISOString(), payload: rec.payload });
    seen.add(rec.key);
    changed = true;
  }

  if (changed) await env.LEAGUE_DB.put(KEY, JSON.stringify(events));
  return json({ ok: true, seq });
}


export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, '');
    if (path === '/api/online' || path.endsWith('/api/online')) {
      return handleOnlineApi(request, env);
    }
    if (path === '/api/league' || path.endsWith('/api/league')) {
      if (request.method === 'GET') return handleLeagueGet(request, env);
      if (request.method === 'POST') return handleLeaguePost(request, env);
      return json({ error: 'method-not-allowed' }, 405);
    }
    if (path === '/api/studio' || path.endsWith('/api/studio')) {
      if (request.method === 'POST') return json({ status: 'unavailable' }, 200);
      return json({ error: 'method-not-allowed' }, 405);
    }
    return env.ASSETS.fetch(request);
  }
};
