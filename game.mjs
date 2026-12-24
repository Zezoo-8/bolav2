export const defaultPlayers = Object.freeze([
  Object.freeze({ id: 'boda', name: 'عبدالوهاب عمرو', alias: 'BODA', mark: 'و', ink: '#ecce8d', bg: '#382e1d' }),
  Object.freeze({ id: 'dola', name: 'احمد عادل', alias: 'DOLA', mark: 'أ', ink: '#c3b6dd', bg: '#322c3e' }),
  Object.freeze({ id: 'afify', name: 'على عفيفى', alias: 'AFIFY', mark: 'ف', ink: '#bfcba9', bg: '#313825' }),
  Object.freeze({ id: 'zezo', name: 'عمر عبدالعزيز', alias: 'ZEZO', mark: 'ع', ink: '#abc8dd', bg: '#263540' }),
  Object.freeze({ id: 'touka', name: 'محمد البيه', route: 'mohamed-el-beah', alias: 'TOUKA', mark: 'م', ink: '#a9c8b2', bg: '#23362b' }),
  Object.freeze({ id: 'awas', name: 'محمد القواس', alias: 'AWAS', mark: 'ق', ink: '#e0b2a5', bg: '#402d28' })
]);
const extraPalettes = [
  ['#9be3df', '#1e3a3a'], ['#f7b2c4', '#3d222c'], ['#ffd394', '#3d2e19'],
  ['#b7c9ff', '#232c45'], ['#c9e89b', '#2b381e'], ['#e6b8ff', '#352242'],
  ['#ffba99', '#42281d'], ['#9ce0b5', '#1d3828']
];
export const players = defaultPlayers.map(p => ({ ...p, active: true }));
export const suits = [
  { id: 'sans', name: 'صنز', mark: '☀' }, { id: 'spades', name: 'سبيد', mark: '♠' },
  { id: 'hearts', name: 'هارت', mark: '♥' }, { id: 'diamonds', name: 'كارو', mark: '♦' },
  { id: 'clubs', name: 'تريفل', mark: '♣' }
];
export const roles = { main:'Main Call', with:'With Call', dash:'Dash Call', super:'Super Call', normal:'Normal Call', risk:'Call Risk' };
export const effectiveCallRole = (role,riskLevel) => role==='normal' && riskLevel>0?'risk':role;
export const placementNames = ['King', 'Sub King', 'Up Kooz', 'Kooz'];
export const placementPoints = Object.freeze([3,1,0,-1]);
export const kingStreakTarget = 3;
export const idMap = Object.fromEntries(players.map(p => [p.id, p]));
export const isValidMemberId = id => typeof id === 'string' && (Object.hasOwn(idMap, id) || /^p_[a-z0-9][a-z0-9_-]{0,31}$/.test(id));
const firstMark = str => Array.from(String(str || '').trim().replace(/^ال/, ''))[0] || 'ل';
export function normalizeRoster(raw) {
  const byId = new Map();
  if (Array.isArray(raw) && raw.length) {
    for (const item of raw) {
      if (!item || typeof item.id !== 'string' || !item.id.trim()) continue;
      const def = defaultPlayers.find(p => p.id === item.id);
      const name = String(item.name || def?.name || '').trim().slice(0, 32);
      if (!name) continue;
      const alias = String(item.alias ?? def?.alias ?? '').trim().toUpperCase().slice(0, 16);
      const pal = extraPalettes[byId.size % extraPalettes.length];
      byId.set(item.id, {
        id: item.id,
        name,
        alias,
        ...(def?.route ? { route: def.route } : {}),
        mark: String(item.mark || def?.mark || firstMark(name)).slice(0, 2),
        ink: item.ink || def?.ink || pal[0],
        bg: item.bg || def?.bg || pal[1],
        active: item.active !== false
      });
    }
  }
  if (!byId.size) {
    for (const p of defaultPlayers) byId.set(p.id, { ...p, active: true });
  } else {
    for (const p of defaultPlayers) {
      if (!byId.has(p.id)) byId.set(p.id, { ...p, active: false });
    }
  }
  return [...byId.values()];
}
export function syncRosterRegistry(state) {
  if (!state?.settings) return players;
  const roster = normalizeRoster(state.settings.roster);
  state.settings.roster = roster;
  for (const k of Object.keys(idMap)) delete idMap[k];
  for (const p of roster) idMap[p.id] = p;
  players.length = 0;
  for (const p of roster) if (p.active !== false) players.push(p);
  if (players.length < 4) {
    for (const p of roster) if (!players.includes(p)) { p.active = true; players.push(p); if (players.length >= 4) break; }
  }
  state.settings.names = Object.fromEntries(roster.map(p => [p.id, p.name]));
  state.settings.opening ??= {};
  for (const p of roster) {
    if (!Number.isFinite(Number(state.settings.opening[p.id]))) state.settings.opening[p.id] = 0;
  }
  return players;
}
export function allRoster(state) {
  return normalizeRoster(state?.settings?.roster);
}
export function addRosterPlayer(state, { name, alias = '' }) {
  const cleanName = String(name || '').trim().slice(0, 32);
  if (!cleanName) throw Error('اكتب اسم اللاعب الأول.');
  const roster = allRoster(state);
  if (roster.some(p => p.name.trim() === cleanName && p.active !== false)) throw Error('في لاعب موجود بنفس الاسم بالفعل.');
  const cleanAlias = String(alias || '').trim().toUpperCase().replace(/[^A-Z0-9 _-]/g, '').slice(0, 14);
  if (cleanAlias && roster.some(p => (p.alias || '').toUpperCase() === cleanAlias)) throw Error('النيك نيم ده مستخدم بالفعل للاعب تاني.');
  for (const s of state.seasons || []) {
    if (!Array.isArray(s.players) || s.players.length < 4) {
      s.players = s.number <= 2 ? defaultPlayers.map(p => p.id) : roster.filter(p => p.active !== false).map(p => p.id);
    }
  }
  const slug = cleanAlias.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 14);
  let id = 'p_' + (slug || Date.now().toString(36).slice(-5));
  while (roster.some(p => p.id === id) || id.length > 32) {
    id = 'p_' + (slug ? slug.slice(0, 10) + '_' : '') + Math.random().toString(36).slice(2, 6);
  }
  const pal = extraPalettes[roster.length % extraPalettes.length];
  const entry = { id, name: cleanName, alias: cleanAlias, mark: firstMark(cleanName), ink: pal[0], bg: pal[1], active: true };
  roster.push(entry);
  state.settings.roster = roster;
  syncRosterRegistry(state);
  return entry;
}
export function updateRosterPlayer(state, id, { name, alias = '' }) {
  const cleanName = String(name || '').trim().slice(0, 32);
  if (!cleanName) throw Error('اكتب اسم اللاعب.');
  const roster = allRoster(state);
  const target = roster.find(p => p.id === id);
  if (!target) throw Error('اللاعب ده مش موجود.');
  const nextAlias = String(alias || '').trim().toUpperCase().replace(/[^A-Z0-9 _-]/g, '').slice(0, 14);
  if (nextAlias && roster.some(p => p.id !== id && (p.alias || '').toUpperCase() === nextAlias)) {
    throw Error('النيك نيم ده محجوز للاعب تاني.');
  }
  target.name = cleanName;
  target.alias = nextAlias;
  if (!defaultPlayers.some(p => p.id === id)) target.mark = firstMark(cleanName);
  state.settings.roster = roster;
  syncRosterRegistry(state);
  return target;
}
export function removeRosterPlayer(state, id) {
  const roster = allRoster(state);
  const activeCount = roster.filter(p => p.active !== false).length;
  const target = roster.find(p => p.id === id);
  if (!target || target.active === false) return;
  if (activeCount <= 4) throw Error('لازم يفضل ٤ لعيبة على الأقل عشان تقدر تلعب.');
  target.active = false;
  state.settings.roster = roster;
  syncRosterRegistry(state);
}
export function restoreRosterPlayer(state, id) {
  const roster = allRoster(state);
  const target = roster.find(p => p.id === id);
  if (!target) throw Error('اللاعب مش موجود.');
  target.active = true;
  state.settings.roster = roster;
  syncRosterRegistry(state);
}
export const guest = {id:'guest',name:'ضيف',alias:'',mark:'ض',ink:'#c2c6c0',bg:'#29312e'};
export const isGuestSeat = id => typeof id==='string' && (id==='guest' || id.startsWith('guest:'));
export const guestSeat = label => 'guest:'+encodeURIComponent(Array.from(String(label).trim()).slice(0,40).join(''));
export const guestName = id => decodeURIComponent(id.slice('guest:'.length))||guest.name;
export const hasGuest = game => (game.seats || game.finalOrder || []).some(isGuestSeat);
export const isBotSeat = id => {
  if (typeof id !== 'string') return false;
  if (/^bot[_-]/i.test(id)) return true;
  if (!id.startsWith('guest:')) return false;
  try { return /^BOT(?:[-_ ]?\d+)?$/i.test(decodeURIComponent(id.slice(6)).trim()); }
  catch { return /^guest:BOT/i.test(id); }
};
export const hasInitialBots = game => Boolean(game?.withBots || (game?.seats || game?.finalOrder || []).some(isBotSeat));
export function hashPin(secret, salt = 'el-bola-auth-v1') {
  const msg = new TextEncoder().encode(salt + ':' + String(secret ?? ''));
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
export const DEFAULT_PASS_CODE = '1234';
export function registerGuestAlias(state, nickname, displayName = '') {
  const cleanNick = String(nickname || '').trim().toUpperCase().replace(/[^A-Z0-9 _؀-ۿ-]/g, '').slice(0, 18);
  if (!cleanNick) throw Error('اكتب نيك نيم الضيف الأول.');
  state.settings.guests ??= [];
  let entry = state.settings.guests.find(g => g.nickname === cleanNick);
  const now = new Date().toISOString();
  if (!entry) {
    entry = { nickname: cleanNick, name: String(displayName || cleanNick).trim().slice(0, 28), games: 0, addedAt: now, lastSeenAt: now };
    state.settings.guests.push(entry);
  } else {
    entry.lastSeenAt = now;
    if (displayName && String(displayName).trim()) entry.name = String(displayName).trim().slice(0, 28);
  }
  return entry;
}
export function seasonTitle(seasonOrNumber, state = null) {
  let obj = typeof seasonOrNumber === 'object' ? seasonOrNumber : null;
  const num = obj ? obj.number : Number(seasonOrNumber);
  if (!obj && state?.seasons) obj = state.seasons.find(s => s.number === num) || null;
  if (obj?.customName && String(obj.customName).trim()) return String(obj.customName).trim();
  if (num === 1) return 'الافتتاحية';
  if (num === 2) return 'موسم الشتاء';
  return 'دوري ' + fmt(num || 1);
}
export function seasonShortTitle(seasonOrNumber, state = null) {
  const full = seasonTitle(seasonOrNumber, state);
  if (full === 'موسم الشتاء') return 'الشتاء';
  return full.length > 10 ? full.slice(0, 10) : full;
}
export const lineupKey = seats => Array.isArray(seats) ? [...seats].sort().join(',') : '';
const defaultMemberIds = defaultPlayers.map(p => p.id);
const defaultMembersKey = lineupKey(defaultMemberIds);
const rawRoundRobin15 = [
  ['boda', 'dola', 'touka', 'zezo'],
  ['awas', 'dola', 'touka', 'afify'],
  ['awas', 'boda', 'zezo', 'afify'],
  ['awas', 'dola', 'touka', 'zezo'],
  ['boda', 'touka', 'zezo', 'afify'],
  ['awas', 'boda', 'dola', 'afify'],
  ['awas', 'boda', 'touka', 'zezo'],
  ['awas', 'dola', 'zezo', 'afify'],
  ['boda', 'dola', 'touka', 'afify'],
  ['awas', 'boda', 'dola', 'zezo'],
  ['awas', 'boda', 'touka', 'afify'],
  ['dola', 'touka', 'zezo', 'afify'],
  ['awas', 'boda', 'dola', 'touka'],
  ['boda', 'dola', 'zezo', 'afify'],
  ['awas', 'touka', 'zezo', 'afify']
];
export const roundRobin15Schedule = Object.freeze(rawRoundRobin15.map((playing, i) => Object.freeze({
  number: i + 1,
  cycle: 1,
  cycleIndex: i + 1,
  playing: Object.freeze([...playing]),
  sittingOut: Object.freeze(defaultMemberIds.filter(id => !playing.includes(id))),
  key: lineupKey(playing)
})));
export function comb(n, k) {
  if (k < 0 || k > n) return 0;
  if (k === 0 || k === n) return 1;
  const r = Math.min(k, n - k);
  let out = 1;
  for (let i = 0; i < r; i++) out = (out * (n - i)) / (i + 1);
  return Math.round(out);
}
const comboCache = new Map();
export function generateComboSchedule(memberIds, multiplier = 1) {
  const ids = [...new Set(memberIds)].filter(Boolean);
  const mult = Math.max(1, Math.min(10, Math.floor(Number(multiplier) || 1)));
  if (ids.length < 4) return [];
  const cacheKey = lineupKey(ids) + ':' + mult;
  if (comboCache.has(cacheKey)) return comboCache.get(cacheKey);
  let base;
  if (ids.length === 6 && lineupKey(ids) === defaultMembersKey) {
    base = rawRoundRobin15.map(arr => [...arr]);
  } else {
    const raw = [];
    for (let a = 0; a < ids.length - 3; a++) {
      for (let b = a + 1; b < ids.length - 2; b++) {
        for (let c = b + 1; c < ids.length - 1; c++) {
          for (let d = c + 1; d < ids.length; d++) {
            raw.push([ids[a], ids[b], ids[c], ids[d]]);
          }
        }
      }
    }
    const counts = Object.fromEntries(ids.map(id => [id, 0]));
    let lastOut = new Set();
    base = [];
    const pool = [...raw];
    while (pool.length) {
      let bestIdx = 0, bestTuple = null;
      for (let i = 0; i < pool.length; i++) {
        const c = pool[i];
        let minV = Infinity, maxV = -Infinity;
        for (const id of ids) {
          const v = counts[id] + (c.includes(id) ? 1 : 0);
          if (v < minV) minV = v;
          if (v > maxV) maxV = v;
        }
        const spread = maxV - minV;
        let rep = 0;
        for (const id of ids) if (!c.includes(id) && lastOut.has(id)) rep++;
        const t = [spread, maxV, rep, i];
        if (!bestTuple || t[0] < bestTuple[0] || (t[0] === bestTuple[0] && (t[1] < bestTuple[1] || (t[1] === bestTuple[1] && t[2] < bestTuple[2])))) {
          bestTuple = t;
          bestIdx = i;
        }
      }
      const chosen = pool.splice(bestIdx, 1)[0];
      for (const id of chosen) counts[id]++;
      lastOut = new Set(ids.filter(id => !chosen.includes(id)));
      base.push(chosen);
    }
  }
  const slots = [];
  let num = 1;
  for (let cycle = 1; cycle <= mult; cycle++) {
    base.forEach((playing, idx) => {
      slots.push({
        number: num++,
        cycle,
        cycleIndex: idx + 1,
        playing: [...playing],
        sittingOut: ids.filter(id => !playing.includes(id)),
        key: lineupKey(playing)
      });
    });
  }
  comboCache.set(cacheKey, slots);
  return slots;
}
export function seasonMembers(state, seasonNumber) {
  const season = (state?.seasons || [{ number: 1 }]).find(s => s.number === seasonNumber);
  if (Array.isArray(season?.players) && season.players.length >= 4) return [...season.players];
  if (seasonNumber <= 2) return defaultPlayers.map(p => p.id);
  return players.map(p => p.id);
}
export function gameSeasons(game) {
  if (!game || game.exhibition || hasGuest(game) || hasInitialBots(game)) return [];
  if (Array.isArray(game.seasons) && game.seasons.length) return game.seasons;
  return [game.seasonNumber ?? 1];
}
export function gameSeasonEntry(game, seasonNumber) {
  if (!game) return null;
  const k = String(seasonNumber);
  if (game.seasonEntries && Object.hasOwn(game.seasonEntries, k)) return game.seasonEntries[k];
  if (seasonNumber === (game.seasonNumber ?? 1)) {
    if (Array.isArray(game.leaguePlayers) || Array.isArray(game.titlePlayoff)) {
      return {
        ...(Array.isArray(game.leaguePlayers) ? { leaguePlayers: game.leaguePlayers } : {}),
        ...(Array.isArray(game.titlePlayoff) ? { titlePlayoff: game.titlePlayoff } : {})
      };
    }
  }
  return null;
}
function isFillerInEntry(entry, id) {
  if (!entry) return false;
  if (Array.isArray(entry.titlePlayoff) && entry.titlePlayoff.length) {
    return !entry.titlePlayoff.includes(id) && !(Array.isArray(entry.leaguePlayers) && entry.leaguePlayers.includes(id));
  }
  if (Array.isArray(entry.leaguePlayers)) return !entry.leaguePlayers.includes(id);
  return false;
}
export function fillerSeasons(game, id) {
  if (!game || !id || hasGuest(game) || game.exhibition || hasInitialBots(game)) return [];
  const list = gameSeasons(game);
  return list.filter(s => isFillerInEntry(gameSeasonEntry(game, s), id));
}
export function isFillerSeat(game, id, seasonNumber = null) {
  if (!game || !id || hasGuest(game) || game.exhibition || hasInitialBots(game)) return false;
  if (seasonNumber != null) {
    if (!gameSeasons(game).includes(seasonNumber)) return false;
    return isFillerInEntry(gameSeasonEntry(game, seasonNumber), id);
  }
  const list = gameSeasons(game);
  if (!list.length) return false;
  return list.every(s => isFillerInEntry(gameSeasonEntry(game, s), id));
}
export const getSuit = id => suits.find(item => item.id === id);
export const uniqueId = () => globalThis.crypto?.randomUUID?.() || Date.now().toString(36) + Math.random().toString(36).slice(2);
export function integer(value) {
  const s = String(value ?? '').trim().replace(/[٠-٩۰-۹]/g, c => String((c.charCodeAt(0) & 15)));
  if (!/^[0-9]+$/.test(s)) return null;
  const n = Number(s);
  return Number.isSafeInteger(n) ? n : null;
}
export function signedInteger(value) {
  const s = String(value ?? '').trim().replace('−','-');
  const n = integer(s.startsWith('-') ? s.slice(1) : s);
  return n === null ? null : (s.startsWith('-') ? -n : n);
}
export function magnitude(value) {
  const s=String(value??'').trim().replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)&15)).replace(/[٫,]/g,'.');
  if(!/^(?:[0-9]+(?:\.[0-9]{1,3})?|\.[0-9]{1,3})$/.test(s))return null;
  const n=Number(s);
  return Number.isSafeInteger(Math.round(n*1000))?n:null;
}
const arNumFmt = new Intl.NumberFormat('ar-EG', {useGrouping:false});
const enNumFmt = new Intl.NumberFormat('en-US', {useGrouping:false});
export function fmt(value) {
  const n = Number(value);
  const en = typeof document !== 'undefined' && document.documentElement?.dataset?.numerals === 'en';
  if (!Number.isFinite(n)) return (en ? enNumFmt : arNumFmt).format(value).replace(/[\u061c\u200e\u200f]/g, '');
  const absStr = (en ? enNumFmt : arNumFmt).format(Math.abs(n)).replace(/[\u061c\u200e\u200f]/g, '');
  return n < 0 ? '-' + absStr : absStr;
}
export const signed = value => Number(value) > 0 ? '+' + fmt(value) : fmt(value);
export function localizeDigits(text) {
  const s = String(text ?? '');
  const en = typeof document !== 'undefined' && document.documentElement?.dataset?.numerals === 'en';
  return en
    ? s.replace(/[٠-٩]/g, c => String(c.charCodeAt(0) - 0x0660))
    : s;
}
const defaultStreakBonus = 1;
export const blankSettings = () => ({
  name: 'دوري استميشان', target: 20, awards: [...placementPoints], streakBonus: defaultStreakBonus, absence: 1, extraRounds:true,
  names: Object.fromEntries(players.map(p=>[p.id,p.name])),
  opening: Object.fromEntries(players.map(p=>[p.id,0]))
});
export const fresh = () => ({ format: 1, revision: 0, settings: blankSettings(), seasons:[{number:1}], games: [], paused: [], adjustments: [], active: null });
export function shuffled(ids, random = Math.random) {
  const seats = ids.slice();
  for (let end = seats.length - 1; end > 0; --end) {
    const other = Math.floor(random() * (end + 1));
    [seats[end],seats[other]] = [seats[other],seats[end]];
  }
  return seats;
}
export function standardRounds() {
  return [...Array.from({length:13},()=>({kind:'normal'})), {kind:'double'}, ...suits.map(s=>({kind:'color',suit:s.id}))];
}
export function newGame(seats,settings) {
  const guestSeats=seats.filter(isGuestSeat);
  if(seats.length!==4 || new Set(seats).size!==4 || guestSeats.length>1 ||
      seats.some(id=>!Object.hasOwn(idMap,id)&&!isGuestSeat(id))) throw Error('اختار أربعة لاعبين مختلفين.');
  const g={ id:uniqueId(), seats:[...seats], startedAt:new Date().toISOString(), stage:'calls', plan:standardRounds(),
    rounds:[], draft:null, scoring:'outcomes', extraRounds:settings.extraRounds!==false,
    leagueRules:{awards:[...placementPoints],streakBonus:settings.streakBonus}, finalOrder:null };
  g.draft = callDraft(g,g.startedAt);
  return g;
}
export function callDraft(g,startedAt=g.rounds.at(-1)?.finishedAt??(g.rounds.length?null:g.startedAt)) {
  const auto=g.scoring==='outcomes';
  return { ...(startedAt?{startedAt}:{}), ...(auto?{scoring:'outcomes'}:{}), change:false, changeBy:'', changeSuit:'', riskSeat:'',
    calls:Object.fromEntries(g.seats.map(id=>[id,{role:auto?'normal':'',bid:'',suit:''}])), results:{} };
}
export const currentSpec = g => g.plan[g.rounds.length];
export function validSeatOrder(seats,order) {
  return Array.isArray(order) && order.length===4 && new Set(order).size===4 && order.every(id=>seats.includes(id));
}
export function setSeatOrder(g,order) {
  if(!g || !['calls','results'].includes(g.stage))throw Error('تعديل الكراسي متاح أثناء لعب البولة.');
  if(!validSeatOrder(g.seats,order))throw Error('اختار نفس الأربع لعيبة، كل واحد على كرسي مختلف.');
  if(!g.rounds.length && g.stage==='calls'){
    g.seats=[...order];
    delete g.seatOrder;
    delete g.draft.seatOrder;
    return;
  }
  if(order.every((id,i)=>id===g.seats[i]))delete g.seatOrder;
  else g.seatOrder=[...order];
  if(g.stage==='calls')delete g.draft.seatOrder;
}
// The four original seats also give older score sheets their recorded order.
export function roundSeats(g,index=g.rounds.length) {
  if(g.rounds[index])return g.rounds[index].seatOrder??g.seats;
  if(index===g.rounds.length && (g.stage==='results' || g.draft?.seatOrder))return g.draft?.seatOrder??g.seats;
  return g.seatOrder??g.seats;
}
const isAuctionRound = spec => ['normal','double','extra','saeedaDouble'].includes(spec?.kind);
export const canPickSuit = (spec,role) => isAuctionRound(spec) && ['main','super'].includes(role);
export const canChange = spec => spec?.kind==='color' && !spec.saeedaReplay;
export const minChangeBid=8;

export function auctionOrder(g,index=g.rounds.length) {
  const specAt=k=>g.rounds[k]?.spec ?? g.plan?.[k];
  if(!isAuctionRound(specAt(index)))return [];
  let auctionsBefore=0;
  for(let k=0;k<index;k++)if(isAuctionRound(specAt(k)))auctionsBefore++;
  const seats=roundSeats(g,index),first=auctionsBefore%seats.length;
  return seats.slice(first).concat(seats.slice(0,first));
}
export function changeDetails(round) {
  // Previously saved Changes attached the new suit to the main caller.
  const player=round.changeBy??round.main??'';
  return {player, suit:round.changeSuit??round.calls[player]?.suit??''};
}
export function recordedCallTypes(round,id){
  const call=round.calls?.[id],role=effectiveCallRole(call?.role,call?.riskLevel);
  const types=Object.hasOwn(roles,role)?[role]:[];
  if(call?.riskLevel>0 && role!=='risk')types.push('risk');
  if(round.change && changeDetails(round).player===id)types.push('change');
  return types;
}
export function playedColor(spec,round) {
  if(spec.kind!=='color')return '';
  const changed=round.change && getSuit(changeDetails(round).suit);
  return changed ? changed.id : spec.suit;
}

export function chooseColorRiskHolder(g,id) {
  if(!['calls','results'].includes(g.stage) || currentSpec(g)?.kind!=='color' || !g.seats.includes(id))
    throw Error('اختار صاحب الـ٢ تريفل من الأربعة اللي قاعدين.');
  if(g.colorRiskHolder && (g.stage!=='calls' || g.rounds.some(r=>r.spec?.kind==='color')))
    throw Error('صاحب الـ٢ تريفل اتثبت في بداية الألوان.');
  g.colorRiskHolder=id;
  if(g.stage==='results' && g.scoring==='outcomes')g.draft.calls=scoredCalls(g,true);
}

export function colorCallOrder(g,spec,seats=roundSeats(g)) {
  if(spec?.kind!=='color' || !seats.includes(g.colorRiskHolder))return [];
  const step=suits.findIndex(s=>s.id===(spec.rotationSuit||spec.suit));
  if(step<0)return [];
  // Deferred suits and replays from older tables keep their original risk holder.
  const sourceSeats=spec.deferred || spec.saeedaReplay ? (g.rounds[spec.deferredFrom]?.seatOrder??g.seats) : seats;
  const riskPlayer=spec.riskSeat??sourceSeats[(sourceSeats.indexOf(g.colorRiskHolder)+step)%sourceSeats.length];
  const risk=seats.indexOf(riskPlayer);
  return seats.slice(risk+1).concat(seats.slice(0,risk+1));
}
export function declaredColorOrder(g,spec,round,seats=roundSeats(g)){
  const order=colorCallOrder(g,spec,seats);
  if(!order.length || !round?.change)return order;
  const first=changeDetails(round).player;
  const start=seats.indexOf(first);
  return start<0?order:seats.slice(start).concat(seats.slice(0,start));
}
export function roundStarter(g,spec=currentSpec(g),round=g.draft,seats=roundSeats(g)){
  if(!spec)return '';
  if(spec.kind==='color')return declaredColorOrder(g,spec,round,seats)[0]||'';
  return auctionOrder(g)[0]||'';
}
export function roundFirstCaller(g,index=g.rounds.length){
  const spec=g.rounds[index]?.spec ?? g.plan?.[index];
  if(!spec)return '';
  const seats=roundSeats(g,index);
  if(spec.kind==='color')return colorCallOrder(g,spec,seats)[0]||'';
  return auctionOrder(g,index)[0]||'';
}
export function callsDisplayOrder(g,spec=currentSpec(g),round=g.draft,seats=roundSeats(g)){
  return spec.kind==='color'?declaredColorOrder(g,spec,round,seats):auctionOrder(g);
}
export const totals = g => Object.fromEntries(g.seats.map(id=>[id,g.rounds.reduce((sum,r)=>sum+Math.round(r.results[id].delta*1000),0)/1000]));
export function scoreTimeline(game){
  const balance=Object.fromEntries(game.seats.map(id=>[id,0]));
  const length=Math.max(game.plan?.length??0,game.rounds.length);
  return Array.from({length},(_,index)=>{
    const round=game.rounds[index];
    const spec=round?.spec??game.plan?.[index]??{kind:'normal'};
    if(!round){
      const current=index===game.rounds.length && ['calls','results'].includes(game.stage);
      return {spec,status:current?'current':'upcoming',scores:null};
    }
    const scores=Object.fromEntries(game.seats.map(id=>{
      const result=round.results[id];
      balance[id]+=Math.round(result.delta*1000);
      return [id,{outcome:result.outcome,delta:result.delta,total:balance[id]/1000}];
    }));
    return {spec,status:'recorded',scores};
  });
}
export function applyDashBid(call) {
  if(call.role==='dash')call.bid='0';
}
export function setRoundAvoid(g,id,selected){
  if(g.stage!=='calls' || !g.seats.includes(id))return;
  const marked=g.seats.filter(seat=>seat===id?selected:g.draft.avoidSeats?.includes(seat));
  if(marked.length)g.draft.avoidSeats=marked;
  else delete g.draft.avoidSeats;
}
export function validAvoidSeats(seats,marked){
  return marked===undefined || (Array.isArray(marked) && marked.length<=seats.length &&
    new Set(marked).size===marked.length && marked.every(id=>seats.includes(id)));
}
export function changeCaller(g) {
  if(!g.draft?.change || !canChange(currentSpec(g)))return '';
  const {player}=changeDetails(g.draft);
  return g.seats.includes(player)?player:'';
}
export function canCallDash(g,id) {
  if(currentSpec(g).kind!=='color')return true;
  const caller=changeCaller(g);
  return caller!=='' && caller!==id;
}
export function syncDashCalls(g) {
  for(const [id,call] of Object.entries(g.draft.calls)){
    if(call.role!=='dash')continue;
    if(canCallDash(g,id))applyDashBid(call);
    else Object.assign(call,{role:g.scoring==='outcomes'?'normal':'',bid:'',suit:''});
  }
}
export function setChangeCaller(g,id) {
  if(g.stage!=='calls' || !canChange(currentSpec(g)) || (id!=='' && !g.seats.includes(id)))return;
  const d=g.draft;
  const prior=changeCaller(g);
  if(id!==prior || !id)d.changeSuit='';
  d.change=!!id;
  d.changeBy=id;
  if(g.scoring==='outcomes'){
    if(prior && id!==prior)d.calls[prior].role='normal';
    if(id){
      for(const seat of g.seats)if(isLeadCall(d.calls[seat].role))d.calls[seat].role='normal';
      if(d.calls[id].role==='dash')d.calls[id].bid='';
      d.calls[id].role='super';
    }
  }
  syncDashCalls(g);
}
const isLeadCall=role=>role==='main' || role==='super';
export function availableRoles(g,id){
  const changer=changeCaller(g);
  if(changer===id)return ['super'];
  const taken=g.seats.some(seat=>seat!==id && isLeadCall(g.draft.calls[seat].role));
  return Object.keys(roles).filter(role=>role!=='risk' && (!isLeadCall(role) || !taken) && (role!=='dash' || canCallDash(g,id)));
}
export function setRole(g,id,role) {
  if(g.stage!=='calls')return;
  const call=g.draft.calls[id];
  if(!call || !Object.hasOwn(roles,role) || (role==='dash' && !canCallDash(g,id))) return;
  if(g.scoring==='outcomes' && !availableRoles(g,id).includes(role))return;
  if(role==='normal' && call.role==='normal' && g.draft.riskSeat===id)g.draft.riskSeat='';
  if(call.role==='dash'&&role!=='dash')call.bid='';
  call.role=role;
  if(role==='dash' && g.draft.riskSeat===id)g.draft.riskSeat='';
  applyDashBid(call);
  if(!canPickSuit(currentSpec(g),role)) call.suit='';
}
export function toggleRisk(g,id) {
  if(g.stage!=='calls' || !g.seats.includes(id))return;
  const call=g.draft.calls[id];
  if(!call || call.role==='dash')return;
  g.draft.riskSeat=g.draft.riskSeat===id?'':id;
}
export function bidLimits(g,id) {
  const role=g.draft.calls[id].role;
  const fixed=currentSpec(g).kind==='color' && !g.draft.change;
  if(role==='dash')return [0,0];
  if(role==='super' || changeCaller(g)===id)return [minChangeBid,13];
  if(!fixed && role==='main')return [4,7];
  if(!fixed && role==='normal')return [0,7];
  return [0,13];
}
export function setBid(g,id,value) {
  if(g.stage!=='calls' || !g.seats.includes(id))return;
  if(!g.draft.calls[id].role && g.scoring==='outcomes')g.draft.calls[id].role='normal';
  const call=g.draft.calls[id], [min,max]=bidLimits(g,id);
  const n=integer(value);
  if(n===null || n<min || n>max)return;
  if(call.role==='dash' && n!==0)return;
  call.bid=String(n);
}
export function stepBid(g,id,direction) {
  if(g.stage!=='calls' || !g.seats.includes(id) || ![-1,1].includes(direction))return;
  if(!g.draft.calls[id].role && g.scoring==='outcomes')g.draft.calls[id].role='normal';
  const call=g.draft.calls[id], [min,max]=bidLimits(g,id);
  if(call.role==='dash')return;
  const n=integer(call.bid);
  const next=n===null?(direction>0?Math.max(1,min):min):n+direction;
  call.bid=String(Math.max(min,Math.min(max,next)));
}
export function validateCalls(g) {
  const d=g.draft, spec=currentSpec(g);
  if(spec.kind==='color' && !g.seats.includes(g.colorRiskHolder))return 'اختار مين كان معاه الـ٢ تريفل في بداية الألوان.';
  const caller=changeCaller(g);
  if(canChange(spec) && d.change){
    if(!caller)return 'حدّد مين طلب Change.';
    const bid=integer(d.calls[caller].bid);
    if(bid===null || bid<minChangeBid || bid>13)return 'حدّد لصاحب الـChange من ٨ لـ١٣ لمّة.';
    const suit=changeDetails(d).suit;
    if(!getSuit(suit) || suit===spec.suit)return 'اختار لون مختلف جنب اللاعب اللي طلب Change.';
  }
  for(const id of g.seats){
    const c=d.calls[id], n=integer(c.bid);
    if(!Object.hasOwn(roles,c.role)) return 'اختار نوع الكول لكل لاعب.';
    if(c.role==='dash' && !canCallDash(g,id))return 'في اللون الإجباري، Dash Call متاح لباقي اللعيبة بعد ما حد يطلب Change.';
    if(n===null || n>13) return 'حدّد عدد اللمّات لكل لاعب من ٠ لـ١٣.';
    if(canPickSuit(spec,c.role) && !getSuit(c.suit)) return 'اختار اللون جنب اللاعب اللي طلب '+roles[c.role]+'.';
  }
  if(g.scoring==='outcomes'){
    const total=g.seats.reduce((sum,id)=>sum+integer(d.calls[id].bid),0);
    if(total===13)return 'مجموع الطلبات ١٣. عدّل طلب عشان الراوند يبقى أندر أو أوفر.';
    const {player:riskPlayer,requiredLevel}=bidRisk(g);
    if(requiredLevel>0 && !riskPlayer)return 'مجموع الطلبات '+fmt(total)+' (ريسك ×'+fmt(requiredLevel)+'). لازم تختار لاعب عليه Call Risk عشان الراوند تبدأ.';
    if(requiredLevel===0 && riskPlayer)return 'مجموع الطلبات '+fmt(total)+' ومفيش ريسك في الراوند ده. شيل علامة Call Risk قبل تثبيت الكولات.';
    const fixed=spec.kind==='color' && !d.change;
    const leaders=g.seats.filter(id=>isLeadCall(d.calls[id].role));
    if(leaders.length<1)return 'لازم تختار على الأقل لاعب واحد Main Call أو Super Call عشان الراوند تبدأ.';
    if(leaders.length!==1)return 'حدّد صاحب الـMain Call أو الـSuper Call على الترابيزة.';
    const superId=g.seats.find(id=>d.calls[id].role==='super');
    if(superId && g.seats.some(id=>integer(d.calls[id].bid)>integer(d.calls[superId].bid)))
      return 'طلب الـSuper Call لازم يكون أعلى طلب على الترابيزة.';
    for(const id of g.seats){
      const {role,bid}=d.calls[id],n=integer(bid);
      if(role==='super' && n<8)return 'طلب الـSuper Call من ٨ لـ١٣ لمّة.';
      if(!fixed && role==='main' && (n<4 || n>7))return 'طلب الـMain Call من ٤ لـ٧ لمّات.';
      if(!fixed && n>=8 && !['super','with'].includes(role))return 'الطلب من ٨ لمّات محتاج Super Call أو With Call.';
    }
    if(d.change && d.calls[caller]?.role!=='super')return 'صاحب الـChange لازم يكون Super Call.';
  }
  return '';
}
export function bidRisk(g){
  const {calls,riskSeat}=g.draft;
  const player=g.seats.includes(riskSeat) && calls[riskSeat]?.role!=='dash'?riskSeat:'';
  const bids=g.seats.map(id=>integer(calls[id].bid));
  const total=bids.every(n=>n!==null && n<=13)?bids.reduce((sum,n)=>sum+n,0):null;
  const requiredLevel=total!==null && total%2===1 && total!==13?Math.abs(total-13)/2:0;
  const level=player && requiredLevel>0?requiredLevel:0;
  return {player,total,level,requiredLevel};
}

function scoredCalls(g,keepDeclaredRoles=false){
  const d=g.draft,spec=currentSpec(g);
  const calls=Object.fromEntries(g.seats.map(id=>{
    const {role,bid,suit}=d.calls[id];
    return [id,{role:role==='risk'?'normal':role,bid:integer(bid),suit:canPickSuit(spec,role)?suit:''}];
  }));
  if(spec.kind==='color' && !d.change && !keepDeclaredRoles){
    const order=colorCallOrder(g,spec);
    const high=Math.max(...order.map(id=>calls[id].bid));
    const superId=order.find(id=>calls[id].role==='super');
    const mainId=order.find(id=>calls[id].role==='main');
    const leader=superId || (mainId && calls[mainId].bid===high ? mainId : order.find(id=>calls[id].bid===high));
    const isSuper=!!superId || high>=8;
    for(const id of order){
      const c=calls[id];
      if(id===leader)c.role=isSuper?'super':'main';
      else if(c.role==='with' || c.bid===calls[leader].bid)c.role='with';
      else if(c.role!=='dash')c.role='normal';
    }
  }
  const {player,level}=bidRisk(g);
  if(player && level){
    calls[player].riskLevel=level;
    calls[player].role=effectiveCallRole(calls[player].role,level);
  }
  return calls;
}
export function previewCalls(g){
  const preview=validateCalls(g)?g.draft:{...g.draft,calls:scoredCalls(g)};
  return preview.priorTargets?{...preview,results:{},doubleChoice:undefined,replayChoice:undefined}:preview;
}
function outcomeTargets(g){
  const d=g.draft,leader=g.seats.find(id=>isLeadCall(d.calls[id].role));
  return {suit:playedColor(currentSpec(g),d)||d.calls[leader]?.suit||'',bids:g.seats.map(id=>integer(d.calls[id].bid))};
}
export function reopenCalls(g){
  if(g.stage!=='results' || !g.draft)throw Error('الرجوع للكولات متاح قبل اعتماد نتيجة الراوند.');
  const d=g.draft;
  d.priorTargets=outcomeTargets(g);
  d.seatOrder=[...roundSeats(g)];
  const priorRisk=g.seats.find(id=>d.calls[id].riskLevel>0 || d.calls[id].role==='risk')||'';
  d.riskSeat=priorRisk;
  for(const id of g.seats){
    const call=d.calls[id];
    call.role=d.declaredRoles?.[id]??call.role;
    if(call.role==='risk')call.role='normal';
    call.bid=String(call.bid);
    delete call.riskLevel;
  }
  delete d.declaredRoles;
  g.stage='calls';
}
export function lockCalls(g) {
  if(g.stage!=='calls') throw Error('الكولات اتقفلت بالفعل.');
  const d=g.draft,spec=currentSpec(g),seats=roundSeats(g);
  for(const call of Object.values(d.calls)){
    if(!call.role && g.scoring==='outcomes')call.role='normal';
    applyDashBid(call);
  }
  const error=validateCalls(g);if(error) throw Error(error);
  if(g.scoring==='outcomes'){
    // A forced suit can promote an undeclared bidder to Main or With on each lock.
    if(spec.kind==='color' && !d.change)d.declaredRoles=Object.fromEntries(g.seats.map(id=>[id,d.calls[id].role]));
    d.calls=scoredCalls(g);
  }
  if(seats.some((id,i)=>id!==g.seats[i]))d.seatOrder=[...seats];
  else delete d.seatOrder;
  g.stage='results';
  if(d.priorTargets){
    const targets=outcomeTargets(g),newSuit=targets.suit!==d.priorTargets.suit;
    g.seats.forEach((id,i)=>{
      if(newSuit || targets.bids[i]!==d.priorTargets.bids[i])delete d.results[id];
    });
    if(newSuit || !canDistributeDouble(g.seats,d,spec,g.rounds))delete d.doubleChoice;
    if(!replayChoices(g).includes(d.replayChoice))delete d.replayChoice;
    delete d.priorTargets;
  }
}

// Finished rounds keep their recorded deltas. Only the uncommitted form moves to outcome scoring.
export function useOutcomeScoring(g){
  if(!g || g.scoring==='outcomes' || !['calls','results','placement'].includes(g.stage))return;
  g.scoring='outcomes';
  const d=g.draft;
  if(!d)return;
  d.scoring='outcomes';
  if(!d.riskSeat){
    const priorRisk=g.seats.find(id=>d.calls[id].riskLevel>0 || d.calls[id].role==='risk')||'';
    if(priorRisk)d.riskSeat=priorRisk;
  }
  for(const id of g.seats)if(d.calls[id].role==='risk')d.calls[id].role='normal';
  const changer=changeCaller(g);
  if(changer)d.calls[changer].role='super';
  if(g.stage==='results'){
    // Previously locked calls can predate the current auction limits. Keep any declaration with a defined score.
    const fixed=currentSpec(g).kind==='color' && !d.change;
    const calls=g.seats.map(id=>d.calls[id]);
    const bids=calls.map(c=>integer(c.bid));
    const total=bids.reduce((sum,n)=>sum+n,0);
    const usable=calls.every((c,i)=>Object.hasOwn(roles,c.role) && bids[i]!==null && bids[i]<=13 &&
      (c.role!=='super' || bids[i]>=8) && (c.role!=='dash' || bids[i]===0));
    if(!usable || total===13 || (!fixed && calls.filter(c=>isLeadCall(c.role)).length!==1)){
      g.stage='calls';d.review=total===13?'مجموع الطلبات القديمة ١٣. راجع الكولات قبل حساب النقط.':'راجع الكولات المحفوظة قبل حساب النقط.';
    }else d.calls=scoredCalls(g,true);
  }
}
export function validResult(value) {
  return value && ['win','loss'].includes(value.outcome) && magnitude(value.amount)!==null;
}
export function findOnlyOutcome(seats,results) {
  if(seats.length!==4)return null;
  const winners=seats.filter(id=>results[id]?.outcome==='win');
  const losers=seats.filter(id=>results[id]?.outcome==='loss');
  if(winners.length===1&&losers.length===3)return {playerId:winners[0],type:'onlyWin'};
  if(losers.length===1&&winners.length===3)return {playerId:losers[0],type:'onlyLose'};
  return null;
}
const specialCallRoles=new Set(['dash','main','risk','with','super']);

export function isSaeeda(seats,round){
  return seats.length===4 && seats.every(id=>round?.results?.[id]?.outcome==='loss');
}
export function isAllWon(seats,round){
  return seats.length===4 && seats.every(id=>round?.results?.[id]?.outcome==='win');
}

function fourSpecialCalls(seats,round){
  return seats.length===4 && seats.every(id=>specialCallRoles.has(round?.calls?.[id]?.role) || round?.calls?.[id]?.riskLevel>0);
}
function allBidThree(seats,spec,round){
  return spec?.kind==='color' && !round?.change && seats.length===4 && seats.every(id=>integer(round?.calls?.[id]?.bid)===3);
}
function isFourCallSaeeda(seats,round){
  if(!isSaeeda(seats,round) || !fourSpecialCalls(seats,round))return false;
  if(round.scoring==='outcomes')return !allBidThree(seats,round.spec,round);
  return new Set(seats.map(id=>round.calls[id].role)).size===4;
}
export function buildDoublePartitions(n, maxVal = n) {
  if (!Number.isInteger(n) || n <= 0) return [[]];
  if (n > 6) {
    const half = Math.ceil(n / 2);
    return [[n], [n - 1, 1], ...(half !== n - 1 ? [[half, n - half]] : []), [2, ...Array(n - 2).fill(1)], Array(n).fill(1)];
  }
  const out = [];
  for (let k = Math.min(n, maxVal); k >= 1; k--) {
    for (const rest of buildDoublePartitions(n - k, k)) out.push([k, ...rest]);
  }
  return out;
}
export function parseDoubleChoice(choice, totalPool) {
  if (!choice || !Number.isInteger(totalPool) || totalPool < 2) return null;
  if (choice === 'together') return [totalPool];
  if (choice === 'split') return [totalPool - 1, 1];
  const parts = String(choice).split('-').map(x => (/^[1-9][0-9]*$/.test(x) ? Number(x) : 0));
  if (!parts.length || parts.some(v => v < 1)) return null;
  if (parts.reduce((a, b) => a + b, 0) !== totalPool) return null;
  for (let i = 0; i < parts.length - 1; i++) if (parts[i] < parts[i + 1]) return null;
  return parts;
}
export function formatDoubleChoiceLabel(partsOrKey, totalPool = null, remainingAfterCurrent = 99) {
  const parts = Array.isArray(partsOrKey) ? partsOrKey : parseDoubleChoice(partsOrKey, totalPool);
  if (!parts || !parts.length) return '';
  if (parts.length === 1) return 'الراوند ده كله ×' + fmt(2 ** parts[0]) + ' (في راوند واحد)';
  const ext = Math.max(0, (parts.length - 1) - Math.max(0, remainingAfterCurrent));
  const extTag = ext > 0 ? (' · تمديد ' + (ext === 1 ? 'راوند' : ext === 2 ? 'راوندين' : fmt(ext) + ' راوندات')) : '';
  if (parts.length === 2) {
    return 'الراوند ده ×' + fmt(2 ** parts[0]) + (ext > 0 ? ' وتمديد راوند إضافي ×' : ' والراوند الجاي ×') + fmt(2 ** parts[1]);
  }
  if (parts.every(p => p === 1)) {
    return 'توزيع ×' + fmt(2) + ' على ' + fmt(parts.length) + ' راوندات ورا بعض' + extTag;
  }
  return 'تقسيم (' + parts.map(p => '×' + fmt(2 ** p)).join(' ثم ') + ') على ' + fmt(parts.length) + ' راوندات' + extTag;
}
export function doubleBankState(seats, priorRounds = []) {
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
    const allThree = allBidThree(seats, sp, r);
    const fourCalls = fourSpecialCalls(seats, r);
    const intrinsic = (sp.kind === 'double' ? 1 : 0) + ((fourCalls || allThree) ? 1 : 0);
    const hereDoubles = lockedHere + unaskedCarry + intrinsic;
    const totalPool = hereDoubles + restQueue.reduce((a, b) => a + b, 0);
    const saeeda = isSaeeda(seats, r);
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
      const parsed = canDist ? parseDoubleChoice(r.doubleChoice, totalPool) : null;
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
export function evaluateRoundDoubles(seats, round, spec = round?.spec, priorRounds = []) {
  const bank = doubleBankState(seats, priorRounds);
  const sp = spec || round?.spec || { kind: 'normal' };
  let lockedHere = bank.lockedQueue[0] || 0;
  const restQueue = bank.lockedQueue.slice(1);
  if (sp.kind === 'saeedaDouble' && sp.afterColors && bank.deferredAfterColors > 0) lockedHere += 1;
  else if (sp.kind === 'saeedaDouble' && !sp.afterColors && lockedHere + bank.unaskedCarry === 0) lockedHere = 1;
  if (sp.carriedDouble && lockedHere + bank.unaskedCarry === 0) lockedHere = 1;
  const allThree = allBidThree(seats, sp, round);
  const fourCalls = fourSpecialCalls(seats, round);
  const intrinsic = (sp.kind === 'double' ? 1 : 0) + ((fourCalls || allThree) ? 1 : 0);
  const carriedIn = lockedHere + bank.unaskedCarry;
  const hereDoubles = carriedIn + intrinsic;
  const totalPool = hereDoubles + restQueue.reduce((a, b) => a + b, 0);
  const saeeda = isSaeeda(seats, round);
  const canDistribute = round?.scoring === 'outcomes' && !saeeda && hereDoubles >= 2 && (bank.unaskedCarry + intrinsic > 0);
  const options = canDistribute ? buildDoublePartitions(totalPool).map(parts => ({ key: parts.join('-'), parts })) : [];
  const parsedChoice = canDistribute ? parseDoubleChoice(round?.doubleChoice, totalPool) : null;
  const usedDoubles = canDistribute ? (parsedChoice ? parsedChoice[0] : totalPool) : hereDoubles;
  const factor = 2 ** usedDoubles;
  return {
    saeeda, allThree, fourCalls,
    lockedHere, unaskedCarry: bank.unaskedCarry, carriedIn, intrinsic,
    hereDoubles, totalPool, canDistribute, options, parsedChoice, usedDoubles, factor
  };
}
export function doubleDistributionChoices(seats, round, spec = round?.spec, priorRounds = []) {
  return evaluateRoundDoubles(seats, round, spec, priorRounds).options;
}
export function canDistributeDouble(seats, round, spec = round?.spec, priorRounds = []) {
  return evaluateRoundDoubles(seats, round, spec, priorRounds).canDistribute;
}
export function carriesSplitDouble(seats, round, priorRounds = []) {
  if (!round) return false;
  if (round.doubleChoice === 'split') return true;
  if (typeof round.doubleChoice === 'string' && round.doubleChoice.includes('-')) return true;
  const bank = doubleBankState(seats, [...priorRounds, round]);
  return bank.lockedQueue.length > 0;
}
export function needsDoubleChoice(g) {
  const ev = evaluateRoundDoubles(g.seats, g.draft, currentSpec(g), g.rounds);
  return ev.canDistribute && !ev.parsedChoice;
}
export function requiredDoubleExtensionRounds(g) {
  if (!g || !Array.isArray(g.seats) || !Array.isArray(g.rounds)) return 0;
  const bank = doubleBankState(g.seats, g.rounds);
  return Math.max(bank.lockedQueue.length, bank.unaskedCarry > 0 ? 1 : 0) + bank.deferredAfterColors;
}
export const pendingSaeedaDouble = g => requiredDoubleExtensionRounds(g) > 0;
export function colorReplayFactor(spec, seats, previousRound, priorRounds = null) {
  if (!spec?.saeedaReplay) return 1;
  if (Array.isArray(priorRounds)) {
    const bank = doubleBankState(seats, priorRounds);
    const d = (bank.lockedQueue[0] || 0) + bank.unaskedCarry;
    if (d > 0) return 2 ** d;
  }
  if (spec.replayFactor) return spec.replayFactor;
  return isSaeeda(seats, previousRound) && allBidThree(seats, previousRound?.spec, previousRound) ? 4 : 2;
}
export function roundWarnings(seats, round, previousRound, twoRoundsBack, spec = round?.spec, priorRounds = null) {
  const history = Array.isArray(priorRounds) ? priorRounds : [twoRoundsBack, previousRound].filter(Boolean);
  const allThree = allBidThree(seats, spec, round);
  const fourCalls = fourSpecialCalls(seats, round);
  const afterSaeeda = isSaeeda(seats, previousRound);
  const doubleNumber = isFourCallSaeeda(seats, previousRound) ? 1 : (isFourCallSaeeda(seats, twoRoundsBack) ? 2 : 0);
  if (round?.scoring === 'outcomes') {
    const ev = evaluateRoundDoubles(seats, round, spec, history);
    return {
      saeeda: ev.saeeda,
      afterSaeeda,
      fourCalls,
      allThree,
      doubleNumber,
      carriedDoubles: ev.carriedIn,
      totalPool: ev.totalPool,
      canDistribute: ev.canDistribute,
      fourCallSaeeda: isFourCallSaeeda(seats, { ...round, spec }),
      factor: ev.factor
    };
  }
  const doubled = allThree || fourCalls || afterSaeeda || doubleNumber > 0 || spec?.kind === 'double' || spec?.kind === 'saeedaDouble';
  const factor = Math.max(doubled ? 2 : 1, colorReplayFactor(spec, seats, previousRound));
  return {
    saeeda: isSaeeda(seats, round),
    afterSaeeda, fourCalls, allThree, doubleNumber,
    carriedDoubles: afterSaeeda || doubleNumber > 0 ? 1 : 0,
    totalPool: doubled ? 1 : 0,
    canDistribute: false,
    fourCallSaeeda: isFourCallSaeeda(seats, { ...round, spec }),
    factor
  };
}

export function replayChoices(g) {
  if (!isSaeeda(g.seats, g.draft) || !allBidThree(g.seats, currentSpec(g), g.draft)) return [];
  const ev = evaluateRoundDoubles(g.seats, g.draft, currentSpec(g), g.rounds);
  if (ev.totalPool > 1) return [];
  const nextColor = g.plan[g.rounds.length + 1]?.kind === 'color';
  return nextColor ? ['immediate', 'next-color', 'extra'] : ['immediate', 'extra'];
}

export function queueColorReplay(g) {
  const last = g.rounds.at(-1);
  if (last?.spec?.kind !== 'color' || !isSaeeda(g.seats, last) || currentSpec(g)?.saeedaReplay) return false;
  // When a forced Color round is Changed and all 4 lose (Saeeda), replay the ORIGINAL base suit (last.spec.suit) ×2!
  const suit = last.spec.suit;
  const replay = { ...last.spec, suit, saeedaReplay: true };
  delete replay.rotationSuit;
  if (last.scoring === 'outcomes') {
    delete replay.carriedDouble;
    const bank = doubleBankState(g.seats, g.rounds);
    const nextD = (bank.lockedQueue[0] || 0) + bank.unaskedCarry;
    replay.replayFactor = nextD > 0 ? (2 ** nextD) : (last.replayChoice === 'immediate' ? 4 : 2);
    const risk = colorCallOrder(g, last.spec, last.seatOrder ?? g.seats).at(-1);
    if (risk) replay.riskSeat = risk;
    if (last.replayChoice === 'next-color' && currentSpec(g)?.kind === 'color') currentSpec(g).carriedDouble = true;
    if (last.replayChoice === 'extra') {
      const i = g.plan.findIndex((s, n) => n >= g.rounds.length && s.kind === 'extra');
      g.plan.splice(i < 0 ? g.plan.length : i, 0, { kind: 'saeedaDouble', afterColors: true });
    }
  }
  g.plan.splice(g.rounds.length, 0, replay);
  return true;
}

export function queueDeferredColor(g,round) {
  if(!round.change || !canChange(round.spec) || isSaeeda(g.seats,round))return false;
  const suit=round.spec.suit;
  const source=g.rounds.indexOf(round);
  if(g.plan.some((spec,i)=>spec.deferred && (spec.deferredFrom===source ||
    (spec.deferredFrom==null && spec.suit===suit && i>source))))return false;
  const extra=g.plan.findIndex((spec,i)=>i>=g.rounds.length && (spec.kind==='extra' || spec.afterColors));
  const deferred={kind:'color',suit,deferred:true,deferredFrom:source};
  if(round.scoring==='outcomes'){
    const risk=colorCallOrder(g,round.spec,round.seatOrder??g.seats).at(-1);
    if(risk)deferred.riskSeat=risk;
  }
  g.plan.splice(extra<0?g.plan.length:extra,0,deferred);
  return true;
}

const superLoss=[32,40,50,60,72,85];
function primaryPoints(call,won,total,fixed){
  const n=call.bid;
  if(call.role==='dash')return won?(total<13?33:23):-23;
  if(call.role==='super'){
    if(fixed){const points=100+(n-8)*10;return won?points:-points/2;}
    return won?n*n:-superLoss[n-8];
  }
  const bonus=call.role==='main' || call.role==='with'?10:0;
  return won?10+bonus+n:-1-bonus;
}
export function outcomeScores(g){
  const d=g.draft;
  if(g.stage!=='results' || !g.seats.every(id=>['win','loss'].includes(d.results[id]?.outcome)) || isAllWon(g.seats,d))return null;
  const spec=currentSpec(g),total=g.seats.reduce((sum,id)=>sum+d.calls[id].bid,0);
  const only=findOnlyOutcome(g.seats,d.results),fixed=spec.kind==='color' && !d.change;
  const {saeeda,factor}=roundWarnings(g.seats,d,g.rounds.at(-1),g.rounds.at(-2),spec,g.rounds);
  return Object.fromEntries(g.seats.map(id=>{
    const {outcome}=d.results[id],won=outcome==='win',sign=won?1:-1,call=d.calls[id];
    const primary=primaryPoints(call,won,total,fixed);
    const risk=sign*10*(call.riskLevel||0);
    const onlyBonus=only?.playerId===id && !['dash','super'].includes(call.role)?sign*10:0;
    const delta=saeeda?0:(primary+risk+onlyBonus)*factor;
    return [id,{outcome,amount:Math.abs(delta),delta}];
  }));
}
export function recordRound(g,at=new Date().toISOString()) {
  if(g.stage!=='results') throw Error('الراوند ده اتسجل بالفعل.');
  if(currentSpec(g).kind==='color' && !g.seats.includes(g.colorRiskHolder))throw Error('اختار صاحب الـ٢ تريفل قبل اعتماد راوند اللون.');
  const d=g.draft;
  if(isAllWon(g.seats,d))throw Error('ما ينفعش الأربعة يكسبوا نفس الراوند — لازم على الأقل لاعب واحد يكون خسران.');
  const spec={...currentSpec(g)};
  const auto=g.scoring==='outcomes';
  let results;
  if(auto){
    if(needsDoubleChoice(g))throw Error('اختار توزيع الدابل قبل اعتماد الراوند.');
    results=outcomeScores(g);
    if(!results)throw Error('اختار كسب أو خسر لكل لاعب قبل اعتماد الراوند.');
    const options=replayChoices(g);
    if(options.length && !options.includes(d.replayChoice))throw Error('اختار طريقة إعادة اللون بعد الصعايدة.');
  }else{
    if(!g.seats.every(id=>validResult(d.results[id])))throw Error('نتيجة الراوند المحفوظة ناقصة.');
    results=Object.fromEntries(g.seats.map(id=>{
      const {outcome,amount:input}=d.results[id],amount=magnitude(input);
      return [id,{outcome,amount,delta:amount===0?0:outcome==='win'?amount:-amount}];
    }));
  }
  const calls=Object.fromEntries(g.seats.map(id=>{
    const c=d.calls[id];
    return [id,{role:effectiveCallRole(c.role,c.riskLevel),bid:integer(c.bid),suit:canPickSuit(spec,c.role)?(c.suit||''):'',...(c.riskLevel?{riskLevel:c.riskLevel}:{})}];
  }));
  const change=canChange(spec) && d.change;
  const changed=change?changeDetails(d):null;
  const onlyOutcome=findOnlyOutcome(g.seats,results);
  const round={spec,calls,results,finishedAt:at,...(d.startedAt?{startedAt:d.startedAt}:{}),...(d.pausedMs?{pausedMs:d.pausedMs}:{}),onlyOutcome,change,changeBy:changed?.player||'',changeSuit:changed?.suit||''};
  if(d.avoidSeats?.length)round.avoidSeats=[...d.avoidSeats];
  if(d.seatOrder)round.seatOrder=[...d.seatOrder];
  if(auto){
    round.scoring='outcomes';
    const priorBank=doubleBankState(g.seats,g.rounds);
    if(canDistributeDouble(g.seats,d,spec,g.rounds))round.doubleChoice=d.doubleChoice;
    if(priorBank.lockedQueue.length>0)round.splitFromDouble=true;
    round.factor=roundWarnings(g.seats,d,g.rounds.at(-1),g.rounds.at(-2),spec,g.rounds).factor;
    if(replayChoices(g).length)round.replayChoice=d.replayChoice;
  }
  g.rounds.push(round);
  queueDeferredColor(g,round);
  queueColorReplay(g);
  prepareNextRound(g);
}
export function leadGap(g) {
  const scores=totals(g);
  const [king,subKing]=sortedSeats(g,scores);
  return (Math.round(scores[king]*1000)-Math.round(scores[subKing]*1000))/1000;
}
export const needsEstimationRound = g => g.extraRounds && leadGap(g)<=13;
export function syncPlannedSaeedaDoubles(g) {
  if (!g || !Array.isArray(g.plan) || !Array.isArray(g.rounds)) return;
  const played = g.rounds.length;
  const bank = doubleBankState(g.seats, g.rounds);
  const activeNeed = Math.max(bank.lockedQueue.length, bank.unaskedCarry > 0 ? 1 : 0);
  const tail = g.plan.slice(played);
  const naturalRem = tail.filter(sp => sp.kind !== 'saeedaDouble' && sp.kind !== 'extra').length;
  const plainNeeded = Math.max(0, activeNeed - naturalRem);
  let plainHave = tail.filter(sp => sp.kind === 'saeedaDouble' && !sp.afterColors).length;
  while (plainHave < plainNeeded) {
    const exIdx = g.plan.findIndex((sp, idx) => idx >= played && (sp.kind === 'extra' || sp.afterColors));
    g.plan.splice(exIdx < 0 ? g.plan.length : exIdx, 0, { kind: 'saeedaDouble' });
    plainHave++;
  }
  while (plainHave > plainNeeded) {
    let remIdx = -1;
    for (let idx = g.plan.length - 1; idx >= played; idx--) {
      if (g.plan[idx]?.kind === 'saeedaDouble' && !g.plan[idx].afterColors) { remIdx = idx; break; }
    }
    if (remIdx < 0) break;
    g.plan.splice(remIdx, 1);
    plainHave--;
  }
}
export function prepareNextRound(g) {
  syncPlannedSaeedaDoubles(g);
  if(!currentSpec(g)){
    if(needsEstimationRound(g))g.plan.push({kind:'extra'});
  }
  if(currentSpec(g)){
    g.stage='calls';g.draft=callDraft(g);
  }else{
    g.stage='placement';g.draft=null;
  }
}
export function sortedSeats(g,scores=totals(g)) {
  return [...g.seats].sort((a,b)=>scores[b]-scores[a]);
}
export function placementDecision(g,scores=totals(g)) {
  const order=sortedSeats(g,scores);
  const topScore=scores[order[0]];
  const tied=order.filter(id=>scores[id]<topScore && order.some(other=>other!==id && scores[other]===scores[id]));
  let wins=null;
  if(tied.length && g.rounds.every(round=>tied.every(id=>['win','loss'].includes(round.results[id]?.outcome)))){
    wins=Object.fromEntries(tied.map(id=>[id,g.rounds.filter(round=>round.results[id].outcome==='win').length]));
    order.sort((a,b)=>scores[b]-scores[a] || (wins[b]??0)-(wins[a]??0));
  }
  // Players sharing a rank can still exchange those places at the table.
  const ranks={};
  for(const [index,id] of order.entries()){
    const previous=order[index-1];
    const sameRank=previous && scores[id]===scores[previous] && wins?.[id]===wins?.[previous];
    ranks[id]=sameRank?ranks[previous]:index;
  }
  return {order,ranks,wins,automatic:new Set(Object.values(ranks)).size===order.length};
}
export function finalise(state,order,at=new Date().toISOString()) {
  const g=state.active;
  if (!g||g.stage!=='placement'||g.rounds.length!==g.plan.length) throw Error('لازم تخلّص كل الراوندات الأول.');
  const t=totals(g);
  if(order.length!==4||new Set(order).size!==4||order.some((id,i)=>!g.seats.includes(id)||(i>0&&t[order[i-1]]<t[id]))) throw Error('راجع ترتيب اللاعبين المتعادلين.');
  const decision=placementDecision(g,t);
  if(order.some((id,i)=>decision.ranks[id]!==decision.ranks[decision.order[i]]))
    throw Error('راجع المراكز. اللي كسب راوندات أكتر في البُولة دي ياخد المركز الأعلى بين المتعادلين.');
  if(decision.wins)g.placementWins=decision.wins;
  g.finalOrder=[...order];g.finishedAt=at;g.stage='done';
  if(!state.games.some(x=>x.id===g.id))state.games.push(g);
  state.active=null;
}
export function approveRound(state,at=new Date().toISOString()) {
  const g=state.active;
  if(!g)throw Error('البُولة دي اتقفلت بالفعل.');
  recordRound(g,at);
  if(g.stage==='placement'){
    const decision=placementDecision(g);
    if(decision.automatic)finalise(state,decision.order,at);
  }
}
export function deleteRecordedRound(state, gameId, roundIndex) {
  const g = state.active?.id === gameId ? state.active
    : (state.paused || []).find(x => x?.id === gameId)
    || (state.games || []).find(x => x?.id === gameId && !x.placementsOnly);
  if (!g || !Array.isArray(g.rounds)) throw Error('البولة دي مش متاحة لتعديل الراوندات.');
  const idxToRemove = Number(roundIndex);
  if (!Number.isInteger(idxToRemove) || idxToRemove < 0 || idxToRemove >= g.rounds.length) {
    throw Error('اختار راوند صحيح عشان تشيله.');
  }
  const wasCompleted = Boolean(g.finalOrder) || g.stage === 'done';
  if (wasCompleted && g.rounds.length <= 1) {
    throw Error('ما ينفعش تشيل الراوند الوحيد في بولة مكتملة.');
  }
  const wasEndedEarly = Boolean(g.endedEarly);
  const prevActiveSpec = !wasCompleted ? currentSpec(g) : null;
  const prevStage = g.stage;
  const prevDraft = (!wasCompleted && g.draft) ? JSON.parse(JSON.stringify(g.draft)) : null;

  const baseNormals = (g.lengthMode === 'micro' || g.lengthMode === 'mini') ? 5 : 13;
  const hasColors = g.lengthMode !== 'micro';
  const baseColorSuits = hasColors ? suits.map(s => s.id) : [];

  const kept = g.rounds
    .filter((_, i) => i !== idxToRemove)
    .map(r => JSON.parse(JSON.stringify(r)));

  if (!kept.some(r => r.spec?.kind === 'color') && prevActiveSpec?.kind !== 'color') {
    delete g.colorRiskHolder;
  }

  let seenDouble = false;
  let highestBaseColorIdx = -1;
  let normalCountBeforeDouble = 0;
  const deferredQueue = [];
  let deferredAfterColorsCount = 0;
  let pendingNextColorCarriedDouble = false;

  g.rounds = [];

  for (const r of kept) {
    const prev = g.rounds.at(-1) || null;
    const origSpec = r.spec || { kind: 'normal' };
    const priorBank = doubleBankState(g.seats, g.rounds);
    let cleanSpec;

    if (origSpec.kind === 'double') {
      seenDouble = true;
      pendingNextColorCarriedDouble = false;
      cleanSpec = { kind: 'double' };
    } else if (origSpec.kind === 'color') {
      seenDouble = true;
      const isReplayOfPrev = Boolean(
        prev?.spec?.kind === 'color' &&
        isSaeeda(g.seats, prev) &&
        (prev.spec.suit === origSpec.suit || playedColor(prev.spec, prev) === origSpec.suit)
      );
      if (isReplayOfPrev) {
        cleanSpec = { ...prev.spec, suit: origSpec.suit, saeedaReplay: true };
        delete cleanSpec.carriedDouble;
        delete cleanSpec.rotationSuit;
        const nextD = (priorBank.lockedQueue[0] || 0) + priorBank.unaskedCarry;
        cleanSpec.replayFactor = nextD > 0 ? (2 ** nextD) : (prev.replayChoice === 'immediate' ? 4 : 2);
        const riskP = (origSpec.suit === prev.spec.suit
          ? colorCallOrder(g, prev.spec, prev.seatOrder ?? g.seats)
          : declaredColorOrder(g, prev.spec, prev, prev.seatOrder ?? g.seats)
        ).at(-1);
        if (riskP) cleanSpec.riskSeat = riskP;
        if (origSpec.suit !== prev.spec.suit) cleanSpec.rotationSuit = prev.spec.rotationSuit || prev.spec.suit;
      } else if (origSpec.deferred && deferredQueue.some(d => d.suit === origSpec.suit)) {
        const dPos = deferredQueue.findIndex(d => d.suit === origSpec.suit);
        cleanSpec = { ...deferredQueue.splice(dPos, 1)[0] };
        if (pendingNextColorCarriedDouble) {
          cleanSpec.carriedDouble = true;
          pendingNextColorCarriedDouble = false;
        }
      } else {
        const baseSuit = origSpec.rotationSuit || origSpec.suit;
        cleanSpec = { kind: 'color', suit: baseSuit };
        if (pendingNextColorCarriedDouble) {
          cleanSpec.carriedDouble = true;
          pendingNextColorCarriedDouble = false;
        }
        const cIdx = baseColorSuits.indexOf(baseSuit);
        if (cIdx > highestBaseColorIdx) highestBaseColorIdx = cIdx;
      }
    } else {
      pendingNextColorCarriedDouble = false;
      if (!seenDouble && highestBaseColorIdx < 0 && normalCountBeforeDouble < baseNormals) {
        normalCountBeforeDouble++;
        cleanSpec = { kind: 'normal' };
      } else if (origSpec.afterColors && deferredAfterColorsCount > 0) {
        deferredAfterColorsCount--;
        cleanSpec = { kind: 'saeedaDouble', afterColors: true };
      } else if (priorBank.lockedQueue.length > 0 || priorBank.unaskedCarry > 0) {
        cleanSpec = { kind: 'saeedaDouble' };
      } else {
        cleanSpec = { kind: 'extra' };
      }
    }

    r.spec = cleanSpec;
    if (!canChange(cleanSpec)) {
      r.change = false;
      r.changeBy = '';
      r.changeSuit = '';
    }

    if (r.scoring === 'outcomes') {
      let ev = evaluateRoundDoubles(g.seats, r, cleanSpec, g.rounds);
      if (!ev.canDistribute) {
        delete r.doubleChoice;
      } else if (r.doubleChoice && !parseDoubleChoice(r.doubleChoice, ev.totalPool)) {
        const wasSplit = r.doubleChoice === 'split' || String(r.doubleChoice).includes('-');
        r.doubleChoice = wasSplit ? [ev.totalPool - 1, 1].join('-') : String(ev.totalPool);
      }
      ev = evaluateRoundDoubles(g.seats, r, cleanSpec, g.rounds);
      if (priorBank.lockedQueue.length > 0) r.splitFromDouble = true;
      else delete r.splitFromDouble;
      r.factor = ev.factor;

      if (ev.saeeda && ev.allThree && ev.totalPool === 1) {
        if (!['immediate', 'next-color', 'extra'].includes(r.replayChoice)) r.replayChoice = 'immediate';
        if (r.replayChoice === 'next-color') pendingNextColorCarriedDouble = true;
        else if (r.replayChoice === 'extra') deferredAfterColorsCount++;
      } else {
        delete r.replayChoice;
      }

      const totalBid = g.seats.reduce((sum, id) => sum + (integer(r.calls?.[id]?.bid) ?? 0), 0);
      const only = findOnlyOutcome(g.seats, r.results);
      const fixed = cleanSpec.kind === 'color' && !r.change;
      for (const id of g.seats) {
        const won = r.results?.[id]?.outcome === 'win';
        const sign = won ? 1 : -1;
        const call = r.calls[id];
        const primary = primaryPoints(call, won, totalBid, fixed);
        const risk = sign * 10 * (call.riskLevel || 0);
        const onlyBonus = only?.playerId === id && !['dash', 'super'].includes(call.role) ? sign * 10 : 0;
        const delta = ev.saeeda ? 0 : (primary + risk + onlyBonus) * ev.factor;
        r.results[id] = { outcome: won ? 'win' : 'loss', amount: Math.abs(delta), delta };
      }
      r.onlyOutcome = only;
    }

    g.rounds.push(r);

    if (r.change && canChange(cleanSpec) && !isSaeeda(g.seats, r)) {
      const sourceIdx = g.rounds.length - 1;
      const defSpec = { kind: 'color', suit: cleanSpec.suit, deferred: true, deferredFrom: sourceIdx };
      if (r.scoring === 'outcomes') {
        const riskHolder = colorCallOrder(g, cleanSpec, r.seatOrder ?? g.seats).at(-1);
        if (riskHolder) defSpec.riskSeat = riskHolder;
      }
      deferredQueue.push(defSpec);
    }
  }

  if (wasCompleted) {
    g.plan = g.rounds.map(x => ({ ...x.spec }));
    const decision = placementDecision(g, totals(g));
    g.finalOrder = [...decision.order];
    if (decision.wins) g.placementWins = decision.wins;
    else delete g.placementWins;
    delete g.middlePlaceWins;
    g.tableRevision = (g.tableRevision || 0) + 1;
    return g;
  }

  if (wasEndedEarly) {
    if (!g.rounds.length) {
      delete g.endedEarly;
      delete g.partialRounds;
    } else {
      g.plan = g.rounds.map(x => ({ ...x.spec }));
      g.stage = 'placement';
      g.draft = null;
      g.tableRevision = (g.tableRevision || 0) + 1;
      return g;
    }
  }

  const remainingTail = [];
  if (!seenDouble && highestBaseColorIdx < 0) {
    const remNormals = Math.max(0, baseNormals - normalCountBeforeDouble);
    for (let k = 0; k < remNormals; k++) remainingTail.push({ kind: 'normal' });
    remainingTail.push({ kind: 'double' });
    for (const suit of baseColorSuits) remainingTail.push({ kind: 'color', suit });
  } else if (seenDouble && highestBaseColorIdx < 0) {
    for (const suit of baseColorSuits) remainingTail.push({ kind: 'color', suit });
  } else {
    for (const suit of baseColorSuits.slice(highestBaseColorIdx + 1)) {
      remainingTail.push({ kind: 'color', suit });
    }
  }
  if (pendingNextColorCarriedDouble && remainingTail[0]?.kind === 'color') {
    remainingTail[0].carriedDouble = true;
  }
  for (const dq of deferredQueue) remainingTail.push({ ...dq });
  for (let k = 0; k < deferredAfterColorsCount; k++) {
    remainingTail.push({ kind: 'saeedaDouble', afterColors: true });
  }

  g.plan = [...g.rounds.map(x => ({ ...x.spec })), ...remainingTail];
  queueColorReplay(g);
  syncPlannedSaeedaDoubles(g);

  const lastSeatOrd = g.rounds.at(-1)?.seatOrder;
  if (lastSeatOrd && validSeatOrder(g.seats, lastSeatOrd)) {
    if (lastSeatOrd.every((sid, i) => sid === g.seats[i])) delete g.seatOrder;
    else g.seatOrder = [...lastSeatOrd];
  } else if (!g.rounds.length) {
    delete g.seatOrder;
  }

  prepareNextRound(g);

  const nextSpec = currentSpec(g);
  const sameNextKind = prevDraft && prevActiveSpec && nextSpec &&
    prevActiveSpec.kind === nextSpec.kind &&
    (prevActiveSpec.suit || '') === (nextSpec.suit || '') &&
    Boolean(prevActiveSpec.saeedaReplay) === Boolean(nextSpec.saeedaReplay);

  if (sameNextKind) {
    const hasTypedDraft = prevStage === 'results' || prevDraft.change ||
      Object.values(prevDraft.calls || {}).some(c => (c.role && c.role !== 'normal') || String(c.bid ?? '') !== '' || Boolean(c.suit));
    if (hasTypedDraft) {
      g.draft = prevDraft;
      g.stage = prevStage === 'results' ? 'results' : 'calls';
      useOutcomeScoring(g);
    }
  }

  g.tableRevision = (g.tableRevision || 0) + 1;
  return g;
}

export function endGameEarly(g) {
  if(!g || !['calls','results'].includes(g.stage))throw Error('إنهاء البولة متاح أثناء اللعب بس.');
  if(!g.rounds?.length)throw Error('لازم تعتمد راوند واحد على الأقل قبل إنهاء البولة.');
  g.plan=g.rounds.map(r=>({...r.spec}));
  g.draft=null;
  g.stage='placement';
  g.endedEarly=true;
  g.partialRounds=true;
}
function savedRounds(state){
  const snapshots=state.leagueSync?.rounds??{};
  return Object.values(snapshots).map(({entries,...info})=>{
    const rounds=[];
    while(Object.hasOwn(entries,rounds.length+1))rounds.push(entries[rounds.length+1]);
    return {...info,stage:'archive',rounds,plan:rounds.map(r=>r.spec)};
  }).filter(g=>g.rounds.length);
}

// A reported result and the original table can arrive from different devices, in either order.
// Match only an unambiguous table that already existed when that result was reported.
export function savedLeagueScores(state){
  const completed=state.games.filter(g=>!g.recoveryPending);
  const ongoing=[...state.paused,state.active].filter(Boolean);
  const known=new Set(completed.map(g=>g.id));
  const tables=new Map();
  for(const g of [...ongoing,...savedRounds(state)]){
    if(!known.has(g.id) && g.rounds?.length && (tables.get(g.id)?.rounds.length??0)<g.rounds.length)tables.set(g.id,g);
  }
  const reports=state.games.filter(g=>g.recoveryPending);
  const games=state.games.slice(), used=new Set();
  for(const report of reports){
    const matches=g=>{
      if(g.exhibition || hasGuest(g) || g.titlePlayoff || g.leaguePlayers || (g.seasonNumber??1)!==report.seasonNumber ||
          !g.seats?.every(id=>report.finalOrder.includes(id)) || g.seats.length!==4 || !g.rounds?.length) return false;
      const start=Date.parse(g.startedAt??g.finishedAt),end=Date.parse(g.finishedAt??g.startedAt);
      if(!(start<=Date.parse(report.recordedAt)) || end<Date.parse(report.recoveryStartedAfter))return false;
      return !g.finalOrder || g.finalOrder.every((id,i)=>id===report.finalOrder[i]);
    };
    const finished=completed.filter(matches);
    const candidates=finished.length?finished:[...tables.values()].filter(matches);
    if(candidates.length!==1 || used.has(candidates[0].id))continue;
    const g=candidates[0];
    // Two indistinguishable reported finishes must not silently claim the same score sheet.
    if(reports.some(other=>other!==report && other.seasonNumber===report.seasonNumber &&
        other.finalOrder.every((id,i)=>id===report.finalOrder[i]) &&
        Date.parse(g.startedAt??g.finishedAt)<=Date.parse(other.recordedAt) &&
        (!other.recoveryStartedAfter || Date.parse(g.finishedAt??g.startedAt)>=Date.parse(other.recoveryStartedAfter))))continue;
    used.add(g.id);
    const scores=totals(g);
    const complete=!!g.finalOrder || (g.stage==='placement' && g.rounds.length===g.plan?.length &&
      report.finalOrder.every((id,i,ids)=>!i || scores[ids[i-1]]>=scores[id]));
    const restored={...g,...report,seats:g.seats,rounds:g.rounds,plan:complete?g.plan:g.rounds.map(r=>r.spec),placementsOnly:false,
      recoveryPending:!complete,sourceGameId:g.id,finishedAt:g.finishedAt,startedAt:g.startedAt,partialRounds:!complete};
    games[games.findIndex(item=>item.id===report.id)]=restored;
  }
  return {games:games.filter(g=>!used.has(g.id)),ongoing:[...tables.values()].filter(g=>!used.has(g.id))};
}

// Opening results were recorded before round-by-round scoring started.
const openingResults = [
  {number:1, date:'2026-11-21', order:['dola','awas','touka','afify']},
  {number:2, date:'2026-11-22', order:['zezo','dola','touka','awas']},
  {number:3, date:'2026-11-23', order:['awas','boda','dola','touka']},
  {number:4, date:'2026-11-24', order:['zezo','awas','dola','boda']},
  {number:5, date:'2026-11-24', order:['touka','awas','dola','boda']}
];

export function completedLeagueGames(stateOrGames, records=openingResults) {
  const savedGames=Array.isArray(stateOrGames)?stateOrGames:savedLeagueScores(stateOrGames).games;
  const byId = new Map(savedGames.map(game => [game.id, game]));
  const openingIds = new Set();
  const opening = records.map(({number, date, order}) => {
    const id = 'league-opening-' + number;
    openingIds.add(id);
    const saved = byId.get(id);
    if (saved) return {...saved, openingNumber: number, placementsOnly: false};
    return {
      id,
      openingNumber: number,
      placementsOnly: true,
      finishedAt: date,
      finalOrder: [...order],
      leagueRules: {awards: [...placementPoints], streakBonus: defaultStreakBonus}
    };
  });
  return [...opening, ...savedGames.filter(game => !openingIds.has(game.id))];
}

function pairH2H(games, a, b, seasonNumber) {
  const out = { seasonOfficial: [0, 0], seasonFiller: [0, 0], allOfficial: [0, 0], filler: [0, 0], friendly: [0, 0] };
  for (const g of games) {
    if (hasInitialBots(g)) continue;
    const order = g?.finalOrder;
    if (!Array.isArray(order) || order.length !== 4) continue;
    const ia = order.indexOf(a), ib = order.indexOf(b);
    if (ia < 0 || ib < 0) continue;
    const w = ia < ib ? 0 : 1;
    if (g.exhibition || hasGuest(g)) {
      out.friendly[w]++;
      continue;
    }
    const seasons = gameSeasons(g);
    const inSeason = seasons.includes(seasonNumber);
    const aFillAny = isFillerSeat(g, a), bFillAny = isFillerSeat(g, b);
    const aFillSeason = inSeason && isFillerSeat(g, a, seasonNumber);
    const bFillSeason = inSeason && isFillerSeat(g, b, seasonNumber);
    if (inSeason) {
      if (!aFillSeason && !bFillSeason) out.seasonOfficial[w]++;
      else out.seasonFiller[w]++;
    }
    if (aFillAny || bFillAny || (inSeason && (aFillSeason || bFillSeason))) {
      out.filler[w]++;
    } else {
      out.allOfficial[w]++;
    }
  }
  return out;
}
function groupH2HScore(games, groupIds, bucket, seasonNumber) {
  const scores = Object.fromEntries(groupIds.map(id => [id, 0]));
  for (let i = 0; i < groupIds.length; i++) {
    for (let j = i + 1; j < groupIds.length; j++) {
      const a = groupIds[i], b = groupIds[j];
      const h = pairH2H(games, a, b, seasonNumber)[bucket];
      scores[a] += h[0] - h[1];
      scores[b] += h[1] - h[0];
    }
  }
  return scores;
}
function breakPointsTie(group, games, seasonNumber, memberOrder) {
  if (group.length <= 1) return group;
  const orderIndex = id => { const i = memberOrder.indexOf(id); return i >= 0 ? i : 999; };
  const scoreRate = r => r.games > 0 ? r.points / r.games : (r.points > 0 ? 1e9 : r.points < 0 ? -1e9 : 0);
  // Intra-league first -> All-time official -> Fillers -> Friendlies
  const steps = [
    { key: 'seasonOfficial', label: 'مواجهات الدوري', fn: list => groupH2HScore(games, list.map(r => r.id), 'seasonOfficial', seasonNumber) },
    { key: 'kings', label: 'كينج الدوري', fn: list => Object.fromEntries(list.map(r => [r.id, r.kings])) },
    { key: 'rate', label: 'بولات أقل', fn: list => Object.fromEntries(list.map(r => [r.id, Math.round(scoreRate(r) * 1e6)])) },
    { key: 'seasonPlaces', label: 'مراكز الدوري', fn: list => Object.fromEntries(list.map(r => [r.id, (r.finishes[1] || 0) * 100 - (r.finishes[3] || 0)])) },
    { key: 'seasonFiller', label: 'كمالة عدد الدوري', fn: list => groupH2HScore(games, list.map(r => r.id), 'seasonFiller', seasonNumber) },
    { key: 'allOfficial', label: 'كل المواجهات الرسمية', fn: list => groupH2HScore(games, list.map(r => r.id), 'allOfficial', seasonNumber) },
    { key: 'filler', label: 'كل كمالة العدد', fn: list => groupH2HScore(games, list.map(r => r.id), 'filler', seasonNumber) },
    { key: 'friendly', label: 'مواجهات ودّية', fn: list => groupH2HScore(games, list.map(r => r.id), 'friendly', seasonNumber) }
  ];
  const h2hKeys = new Set(['seasonOfficial', 'seasonFiller', 'allOfficial', 'filler', 'friendly']);
  const resolve = (sub, stepIdx) => {
    if (sub.length <= 1) return sub;
    if (stepIdx >= steps.length) {
      return [...sub].sort((a, b) => orderIndex(a.id) - orderIndex(b.id)).map(r => ({ ...r, sharedTie: true }));
    }
    const step = steps[stepIdx];
    const metric = step.fn(sub);
    const values = [...new Set(sub.map(r => metric[r.id]))].sort((a, b) => b - a);
    if (values.length === 1) return resolve(sub, stepIdx + 1);
    const pairDetail = sub.length === 2 && h2hKeys.has(step.key)
      ? pairH2H(games, sub[0].id, sub[1].id, seasonNumber)[step.key]
      : null;
    const out = [];
    for (const val of values) {
      const bucket = sub.filter(r => metric[r.id] === val);
      const resolved = resolve(bucket, stepIdx + 1);
      if (val === values[0] && resolved.length === 1 && !resolved[0].tiebreak) {
        const scoreText = pairDetail ? fmt(Math.max(pairDetail[0], pairDetail[1])) + '–' + fmt(Math.min(pairDetail[0], pairDetail[1])) : '';
        resolved[0] = { ...resolved[0], tiebreak: { key: step.key, label: step.label + (scoreText ? ' ' + scoreText : '') } };
      }
      out.push(...resolved);
    }
    return out;
  };
  return resolve(group, 0);
}
export function leagueRows(state, games=state.games, seasonNumber=null) {
  const season=seasonNumber ?? state.seasons?.at(-1)?.number ?? 1;
  const members=seasonMembers(state,season);
  const openingFor=id=>season===1?Number(state.settings.opening?.[id]||0):0;
  const makeRow=id=>({id,points:openingFor(id),games:0,finishes:[0,0,0,0],streak:0,kingTriples:0});
  const rows=Object.fromEntries(members.map(id=>[id,makeRow(id)]));
  for(const g of games){
    if(hasInitialBots(g) || hasGuest(g) || g.exhibition || g.finalOrder?.length!==4 || !gameSeasons(g).includes(season))continue;
    const entry=gameSeasonEntry(g,season);
    g.finalOrder.forEach((id,place)=>{
      if(entry?.leaguePlayers && !entry.leaguePlayers.includes(id))return;
      if(!rows[id])rows[id]=makeRow(id);
      const row=rows[id];
      row.games++;
      row.finishes[place]++;
      row.points+=g.leagueRules.awards[place];
      if(place===0){
        row.streak++;
        if(row.streak % kingStreakTarget === 0){
          row.kingTriples++;
          row.points+=g.leagueRules.streakBonus;
        }
      }else{
        row.streak=0;
      }
    });
  }
  for(const a of state.adjustments)if((a.seasonNumber??1)===season){if(!rows[a.id])rows[a.id]=makeRow(a.id);rows[a.id].points+=a.delta;}
  const withKings=Object.values(rows).map(row=>({...row,kings:row.finishes[0]}));
  const pointBuckets=[...new Set(withKings.map(r=>r.points))].sort((a,b)=>b-a);
  const sorted=[];
  for(const pts of pointBuckets){
    const group=withKings.filter(r=>r.points===pts);
    sorted.push(...breakPointsTie(group,games,season,members));
  }
  let rank=0;
  return sorted.map((row,i)=>{
    const prev=sorted[i-1];
    const stillTied=Boolean(prev && prev.points===row.points && prev.sharedTie && row.sharedTie);
    if(i===0 || !stillTied)rank=i+1;
    return {...row,rank};
  });
}
export function groupMatchups(games, selection) {
  const ids = [...new Set(selection)];
  const counts = Object.fromEntries(ids.map(id => [id, [0, 0, 0, 0]]));
  const ahead = Object.fromEntries(ids.map(id => [id, 0]));
  const fillerAhead = Object.fromEntries(ids.map(id => [id, 0]));
  const friendlyAhead = Object.fromEntries(ids.map(id => [id, 0]));
  const matches = [];
  const fillerMatches = [];
  const friendlyMatches = [];
  if (ids.length < 2 || ids.length > 4) return { counts, ahead, fillerAhead, friendlyAhead, matches, fillerMatches, friendlyMatches };

  for (let i = games.length - 1; i >= 0; i--) {
    const game = games[i];
    if (hasInitialBots(game)) continue;
    const order = game.finalOrder;
    if (!Array.isArray(order) || order.length !== 4 || new Set(order).size !== 4) continue;
    const places = Object.fromEntries(ids.map(id => [id, order.indexOf(id)]));
    if (ids.some(id => places[id] < 0)) continue;
    let top = ids[0];
    for (const id of ids) {
      if (places[id] < places[top]) top = id;
    }
    if (hasGuest(game) || game.exhibition) {
      friendlyAhead[top]++;
      friendlyMatches.push({ game, number: i + 1, places, top });
      continue;
    }
    const fillers = ids.filter(id => isFillerSeat(game, id));
    if (fillers.length) {
      fillerAhead[top]++;
      fillerMatches.push({ game, number: i + 1, places, top, fillers });
      continue;
    }
    for (const id of ids) counts[id][places[id]]++;
    ahead[top]++;
    matches.push({ game, number: i + 1, places, top });
  }
  return { counts, ahead, fillerAhead, friendlyAhead, matches, fillerMatches, friendlyMatches };
}

export function predictMatchup(games, seats) {
  if (!Array.isArray(seats) || seats.length !== 4 || seats.some(isGuestSeat)) return null;
  const targetKey = lineupKey(seats);
  const official = games.filter(g => !hasInitialBots(g) && !hasGuest(g) && !g.exhibition && Array.isArray(g.finalOrder) && g.finalOrder.length === 4);
  const exactGames = [];
  const exactKings = Object.fromEntries(seats.map(id => [id, 0]));
  const exactScore = Object.fromEntries(seats.map(id => [id, 0]));
  const pairWins = Object.fromEntries(seats.map(a => [a, Object.fromEntries(seats.map(b => [b, 0]))]));
  const pairTotal = Object.fromEntries(seats.map(a => [a, Object.fromEntries(seats.map(b => [b, 0]))]));
  const overallPts = Object.fromEntries(seats.map(id => [id, 0]));
  const overallGames = Object.fromEntries(seats.map(id => [id, 0]));
  const overallKings = Object.fromEntries(seats.map(id => [id, 0]));
  const recentLists = Object.fromEntries(seats.map(id => [id, []]));
  const rankWeight = [3, 1.7, 0.7, 0];

  for (const g of official) {
    const order = g.finalOrder;
    for (const id of seats) {
      const idx = order.indexOf(id);
      if (idx >= 0 && !isFillerSeat(g, id)) {
        overallGames[id]++;
        overallPts[id] += rankWeight[idx];
        if (idx === 0) overallKings[id]++;
        recentLists[id].push(rankWeight[idx]);
      }
    }
    for (let i = 0; i < 4; i++) {
      for (let j = i + 1; j < 4; j++) {
        const a = seats[i], b = seats[j];
        const ia = order.indexOf(a), ib = order.indexOf(b);
        if (ia < 0 || ib < 0) continue;
        if (isFillerSeat(g, a) || isFillerSeat(g, b)) continue;
        pairTotal[a][b]++; pairTotal[b][a]++;
        if (ia < ib) pairWins[a][b]++; else pairWins[b][a]++;
      }
    }
    if (lineupKey(order) === targetKey && !seats.some(id => isFillerSeat(g, id))) {
      exactGames.push(g);
      exactKings[order[0]]++;
      order.forEach((id, place) => { if (Object.hasOwn(exactScore, id)) exactScore[id] += rankWeight[place]; });
    }
  }

  let totalH2H = 0;
  for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) totalH2H += pairTotal[seats[i]][seats[j]];

  const rawStrength = Object.fromEntries(seats.map(id => {
    let h2hW = 0, h2hN = 0;
    for (const other of seats) {
      if (other === id) continue;
      h2hW += pairWins[id][other];
      h2hN += pairTotal[id][other];
    }
    const h2hRate = (h2hW + 2) / (h2hN + 4);
    const overallRate = (overallPts[id] + 2.7) / (overallGames[id] * 3 + 5.4);
    const recent = recentLists[id].slice(-5);
    const recentRate = recent.length ? (recent.reduce((s, v) => s + v, 0) + 1.35) / (recent.length * 3 + 2.7) : overallRate;
    const exactRate = exactGames.length ? (exactScore[id] + 1.35) / (exactGames.length * 3 + 2.7) : h2hRate;
    const wExact = exactGames.length ? Math.min(0.28, exactGames.length * 0.08) : 0;
    const score = h2hRate * (0.55 - wExact * 0.5) + exactRate * wExact + overallRate * (0.28 - wExact * 0.5) + recentRate * 0.17;
    return [id, Math.pow(Math.max(0.08, score), 2.15)];
  }));

  const sumStr = Object.values(rawStrength).reduce((s, v) => s + v, 0) || 1;
  const ranked = seats.map(id => {
    let h2hW = 0, h2hN = 0;
    for (const other of seats) if (other !== id) { h2hW += pairWins[id][other]; h2hN += pairTotal[id][other]; }
    return {
      id,
      probability: rawStrength[id] / sumStr,
      exactKings: exactKings[id],
      h2hWins: h2hW,
      h2hTotal: h2hN,
      overallGames: overallGames[id],
      overallKings: overallKings[id]
    };
  }).sort((a, b) => b.probability - a.probability || b.exactKings - a.exactKings || b.h2hWins - a.h2hWins);

  let topRivalry = null;
  for (let i = 0; i < 4; i++) {
    for (let j = i + 1; j < 4; j++) {
      const a = seats[i], b = seats[j], n = pairTotal[a][b];
      if (n < 2) continue;
      const wa = pairWins[a][b], wb = pairWins[b][a];
      const diff = Math.abs(wa - wb);
      if (diff === 0) continue;
      const dom = wa > wb ? a : b, sub = wa > wb ? b : a, wins = Math.max(wa, wb);
      const edge = diff / n + diff * 0.08;
      if (!topRivalry || edge > topRivalry.edge) topRivalry = { winner: dom, loser: sub, wins, total: n, edge };
    }
  }

  const lastExact = exactGames.at(-1) || null;
  return {
    ranked,
    favorite: ranked[0],
    exactCount: exactGames.length,
    totalH2H,
    lastWinner: lastExact ? lastExact.finalOrder[0] : null,
    lastDate: lastExact ? (lastExact.finishedAt || lastExact.recordedAt || '') : '',
    topRivalry
  };
}

export function roundName(spec,replayFactor=2) {
  if(spec.kind==='double')return 'دابل';
  if(spec.kind==='extra')return 'فرق استيميشن';
  if(spec.kind==='saeedaDouble')return 'مزايدة عادية ×٢';
  if(spec.kind==='color'){
    const suit=getSuit(spec.suit);
    if(spec.saeedaReplay)return 'إعادة · '+suit.mark+' '+suit.name+' ×'+fmt(replayFactor);
    return (spec.deferred?'لون مؤجّل · ':'لون · ')+suit.mark+' '+suit.name;
  }
  return 'راوند عادي';
}
