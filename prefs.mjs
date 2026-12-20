const PREFS_KEY = 'el-bola.prefs.v1';

export const appThemes = Object.freeze([
  Object.freeze({
    id: 'standard', name: 'ستاندارد (الكلاسيكي)', emoji: '♠', desc: 'الأسود والأصفر الدهبي الأصلي',
    swatches: ['#0c0e0d', '#efc265', '#ffd47a'], themeColor: '#101211',
    brandCaption: 'ESTIMATION CLUB', heroBadge: 'دوري الاستيميشن', heroIcon: '♠',
    garland: false, fx: 'none', celebrationPalette: ['#ffe28a','#f4c86c','#fff6cc','#49bc76','#72d8d1','#f472b6','#b98eff']
  }),
  Object.freeze({
    id: 'christmas', name: 'كريسماس وشتاء', emoji: '🎄', desc: 'ثلج نازل وحبل نور وألوان شتوية',
    swatches: ['#081016', '#7dd3fc', '#e24b59'], themeColor: '#091117',
    brandCaption: '❄ WINTER EDITION 🎄', heroBadge: 'موسم الشتاء · كريسماس', heroIcon: '❄',
    garland: true, fx: 'snow', celebrationPalette: ['#ffffff','#bae6fd','#7dd3fc','#f5cf70','#ff5c6c','#3fd182']
  }),
  Object.freeze({
    id: 'ramadan', name: 'رمضان كريم', emoji: '🌙', desc: 'كحلي ليلي ملكي ودهبي فوانيس وهلال',
    swatches: ['#0a0d1c', '#f5c65c', '#5e7ce2'], themeColor: '#0b0e1f',
    brandCaption: '🌙 RAMADAN NIGHTS ✨', heroBadge: 'ليالي رمضان · سهرة الاستيميشن', heroIcon: '🌙',
    garland: true, fx: 'ramadan', celebrationPalette: ['#f5c65c','#ffeaa7','#6c8cff','#ffffff','#ffd166','#38d9a9']
  }),
  Object.freeze({
    id: 'eid-fitr', name: 'العيد الصغير (الفطر)', emoji: '✨', desc: 'أخضر زمردي مبهج ودهبي احتفالي',
    swatches: ['#071611', '#45d996', '#ffd166'], themeColor: '#081812',
    brandCaption: '✨ EID AL-FITR ✨', heroBadge: 'عيد سعيد · قعدة العيد', heroIcon: '✨',
    garland: true, fx: 'sparkle', celebrationPalette: ['#45d996','#ffd166','#a7f3d0','#ffffff','#f59e0b','#6ee7b7']
  }),
  Object.freeze({
    id: 'eid-adha', name: 'العيد الكبير (الأضحى)', emoji: '🐑', desc: 'عنّابي قرمزي فخم ودهبي دافي',
    swatches: ['#180b0f', '#f0a854', '#d94b62'], themeColor: '#1a0c10',
    brandCaption: '✨ EID AL-ADHA ✨', heroBadge: 'عيد أضحى مبارك · قعدة الشلة', heroIcon: '★',
    garland: true, fx: 'embers', celebrationPalette: ['#f0a854','#ffd89b','#e65c70','#ffffff','#f59e0b','#fca5a5']
  }),
  Object.freeze({
    id: 'halloween', name: 'هالويين', emoji: '🎃', desc: 'أسود ليلي مع برتقالي قرع وبنفسجي غامض',
    swatches: ['#110b17', '#ff8c38', '#a855f7'], themeColor: '#120c18',
    brandCaption: '🎃 SPOOKY NIGHT 👻', heroBadge: 'ليلة الهالويين · ترابيزة الأشباح', heroIcon: '🎃',
    garland: true, fx: 'halloween', celebrationPalette: ['#ff8c38','#ffb978','#a855f7','#4ade80','#facc15','#e879f9']
  }),
  Object.freeze({
    id: 'sham-el-nessim', name: 'شم النسيم', emoji: '🌸', desc: 'ربيع منتعش وبتلات أزهار ملوّنة',
    swatches: ['#0c1713', '#f48fb1', '#81e6b8'], themeColor: '#0d1915',
    brandCaption: '🌸 SPRING EDITION 🌿', heroBadge: 'شم النسيم · نسيم الربيع', heroIcon: '🌸',
    garland: true, fx: 'petals', celebrationPalette: ['#f48fb1','#fde047','#81e6b8','#93c5fd','#fbcfe8','#ffffff']
  }),
  Object.freeze({
    id: 'summer', name: 'الصيف والبحر', emoji: '☀️', desc: 'أزرق بحري وتوركواز وشمس دافية',
    swatches: ['#07141c', '#38d9e6', '#fbbf24'], themeColor: '#07151f',
    brandCaption: '☀️ SUMMER VIBES 🌊', heroBadge: 'قعدة الصيف · سهرة البحر', heroIcon: '☀',
    garland: true, fx: 'sparkle', celebrationPalette: ['#38d9e6','#fbbf24','#7dd3fc','#fef08a','#ffffff','#2dd4bf']
  }),
  Object.freeze({
    id: 'neon', name: 'الليل النيون', emoji: '⚡', desc: 'أسود سايبر مع سيان وماجنتا نيون',
    swatches: ['#090812', '#22f0ff', '#f447b6'], themeColor: '#090812',
    brandCaption: '⚡ CYBER CLUB ⚡', heroBadge: 'الوضع الليلي النيون', heroIcon: '⚡',
    garland: true, fx: 'sparkle', celebrationPalette: ['#22f0ff','#f447b6','#a78bfa','#4ade80','#ffffff','#facc15']
  })
]);

export const defaultPrefs = Object.freeze({
  theme: 'christmas',
  ambientFx: true,
  garland: true,
  soundFx: true,
  haptics: true,
  wakeLock: false,
  numerals: 'ar',
  fontSize: 'normal',
  reducedMotion: false,
  showPrediction: true
});

export function getTheme(id) {
  return appThemes.find(t => t.id === id) || appThemes[1];
}

export function readPrefs() {
  try {
    const raw = JSON.parse(localStorage.getItem(PREFS_KEY) || 'null');
    if (!raw || typeof raw !== 'object') return { ...defaultPrefs };
    const out = { ...defaultPrefs };
    if (appThemes.some(t => t.id === raw.theme)) out.theme = raw.theme;
    for (const k of ['ambientFx', 'garland', 'soundFx', 'haptics', 'wakeLock', 'reducedMotion', 'showPrediction']) {
      if (typeof raw[k] === 'boolean') out[k] = raw[k];
    }
    if (['ar', 'en'].includes(raw.numerals)) out.numerals = raw.numerals;
    if (['normal', 'large', 'xlarge'].includes(raw.fontSize)) out.fontSize = raw.fontSize;
    return out;
  } catch {
    return { ...defaultPrefs };
  }
}

export function savePrefs(patch) {
  const next = { ...readPrefs(), ...patch };
  try { localStorage.setItem(PREFS_KEY, JSON.stringify(next)); } catch {}
  applyPrefs(next);
  return next;
}

export function resetPrefs() {
  try { localStorage.removeItem(PREFS_KEY); } catch {}
  const next = { ...defaultPrefs };
  applyPrefs(next);
  return next;
}

let ambientRaf = 0, ambientMode = 'none', ambientResize = null;
function stopAmbient() {
  if (ambientRaf) { cancelAnimationFrame(ambientRaf); ambientRaf = 0; }
  if (ambientResize) { window.removeEventListener('resize', ambientResize); ambientResize = null; }
  ambientMode = 'none';
  document.getElementById('snow-canvas')?.remove();
}

function startAmbient(mode) {
  if (mode === 'none') { stopAmbient(); return; }
  if (ambientMode === mode && document.getElementById('snow-canvas')) return;
  stopAmbient();
  ambientMode = mode;
  const canvas = document.createElement('canvas');
  canvas.id = 'snow-canvas';
  canvas.className = 'snow-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  let w = 0, h = 0, dpr = 1;
  const fit = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth; h = window.innerHeight;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  fit();
  ambientResize = fit;
  window.addEventListener('resize', fit);

  const count = Math.min(42, Math.max(20, Math.round(window.innerWidth / 34)));
  const palettes = {
    snow: ['#eaf7ff', '#d0eeff', '#ffffff'],
    ramadan: ['#ffd877', '#fff2bd', '#9ab6ff', '#f5c65c'],
    sparkle: ['#ffd166', '#6ee7b7', '#ffffff', '#7dd3fc'],
    embers: ['#f0a854', '#ffd89b', '#ff6b7d', '#fff0c7'],
    halloween: ['#ff8c38', '#c084fc', '#facc15', '#ff6b35'],
    petals: ['#f9a8d4', '#fde047', '#86efac', '#fbcfe8', '#ffffff']
  };
  const colors = palettes[mode] || palettes.snow;
  const rising = mode === 'embers' || mode === 'halloween';
  const items = Array.from({ length: count }, () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    r: 1.2 + Math.random() * (mode === 'petals' ? 3.2 : 2.4),
    vy: (rising ? -1 : 1) * (0.28 + Math.random() * 0.78),
    vx: (Math.random() - 0.5) * 0.4,
    rot: Math.random() * Math.PI * 2,
    vr: (Math.random() - 0.5) * 0.04,
    phase: Math.random() * Math.PI * 2,
    sway: 0.008 + Math.random() * 0.016,
    alpha: 0.25 + Math.random() * 0.55,
    color: colors[Math.floor(Math.random() * colors.length)],
    kind: Math.random()
  }));

  const drawStar4 = (x, y, s) => {
    ctx.beginPath();
    ctx.moveTo(x, y - s); ctx.quadraticCurveTo(x, y, x + s, y);
    ctx.quadraticCurveTo(x, y, x, y + s); ctx.quadraticCurveTo(x, y, x - s, y);
    ctx.quadraticCurveTo(x, y, x, y - s);
    ctx.closePath(); ctx.fill();
  };

  let tick = 0;
  const draw = () => {
    if (!document.hidden) {
      tick++;
      ctx.clearRect(0, 0, w, h);
      for (const f of items) {
        f.phase += f.sway;
        f.rot += f.vr;
        if (mode === 'ramadan') {
          f.y += f.vy * 0.28;
          f.x += Math.sin(f.phase) * 0.16;
        } else {
          f.x += f.vx + Math.sin(f.phase) * 0.34;
          f.y += f.vy;
        }
        if (!rising && f.y > h + 14) { f.y = -12; f.x = Math.random() * w; }
        if (rising && f.y < -14) { f.y = h + 12; f.x = Math.random() * w; }
        if (f.x < -14) f.x = w + 12;
        if (f.x > w + 14) f.x = -12;

        const twinkle = (mode === 'ramadan' || mode === 'sparkle') ? (0.45 + 0.55 * Math.sin(tick * 0.05 + f.phase * 4)) : 1;
        ctx.globalAlpha = Math.max(0.08, f.alpha * twinkle);
        ctx.fillStyle = f.color;
        ctx.strokeStyle = f.color;

        if (mode === 'snow' && f.kind < 0.2) {
          ctx.lineWidth = 0.9;
          const s = f.r * 1.55;
          ctx.beginPath();
          ctx.moveTo(f.x - s, f.y); ctx.lineTo(f.x + s, f.y);
          ctx.moveTo(f.x, f.y - s); ctx.lineTo(f.x, f.y + s);
          ctx.moveTo(f.x - s * 0.7, f.y - s * 0.7); ctx.lineTo(f.x + s * 0.7, f.y + s * 0.7);
          ctx.moveTo(f.x - s * 0.7, f.y + s * 0.7); ctx.lineTo(f.x + s * 0.7, f.y - s * 0.7);
          ctx.stroke();
        } else if (mode === 'ramadan' && f.kind < 0.22) {
          ctx.save();
          ctx.translate(f.x, f.y);
          ctx.rotate(f.rot * 0.4);
          const s = f.r * 2.1;
          ctx.beginPath();
          ctx.arc(0, 0, s, 0.35, Math.PI * 1.85);
          ctx.arc(s * 0.42, -s * 0.15, s * 0.78, Math.PI * 1.75, 0.45, true);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        } else if (mode === 'halloween' && f.kind < 0.24) {
          ctx.save();
          ctx.translate(f.x, f.y);
          const s = f.r * 2.2;
          ctx.beginPath();
          ctx.moveTo(-s, 0); ctx.quadraticCurveTo(-s * 0.5, -s * 0.65, -s * 0.15, -s * 0.15);
          ctx.quadraticCurveTo(0, -s * 0.35, s * 0.15, -s * 0.15);
          ctx.quadraticCurveTo(s * 0.5, -s * 0.65, s, 0);
          ctx.quadraticCurveTo(s * 0.35, s * 0.1, 0, s * 0.35);
          ctx.quadraticCurveTo(-s * 0.35, s * 0.1, -s, 0);
          ctx.fill();
          ctx.restore();
        } else if (mode === 'ramadan' || mode === 'sparkle') {
          drawStar4(f.x, f.y, f.r * 1.8);
        } else if (mode === 'petals') {
          ctx.save();
          ctx.translate(f.x, f.y);
          ctx.rotate(f.rot);
          ctx.beginPath();
          ctx.ellipse(0, 0, f.r * 1.45, f.r * 0.72, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else {
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    }
    ambientRaf = requestAnimationFrame(draw);
  };
  ambientRaf = requestAnimationFrame(draw);
}

let wakeSentinel = null;
export async function syncWakeLock(active = false) {
  const prefs = readPrefs();
  if (!prefs.wakeLock || !active || document.hidden || !navigator.wakeLock?.request) {
    if (wakeSentinel) { try { await wakeSentinel.release(); } catch {} wakeSentinel = null; }
    return;
  }
  if (wakeSentinel) return;
  try {
    wakeSentinel = await navigator.wakeLock.request('screen');
    wakeSentinel.addEventListener('release', () => { wakeSentinel = null; });
  } catch {}
}

export function applyPrefs(prefs = readPrefs()) {
  const theme = getTheme(prefs.theme);
  const root = document.documentElement;
  root.dataset.theme = theme.id;
  root.dataset.font = prefs.fontSize;
  root.dataset.numerals = prefs.numerals;
  root.dataset.motion = prefs.reducedMotion ? 'reduced' : 'full';
  root.dataset.garland = prefs.garland && theme.garland ? 'on' : 'off';
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', theme.themeColor);
  const sysReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if (prefs.ambientFx && !prefs.reducedMotion && !sysReduced && theme.fx !== 'none') {
    startAmbient(theme.fx);
  } else {
    stopAmbient();
  }
  if (!prefs.wakeLock) syncWakeLock(false);
  return theme;
}

let uiAudioCtx = null;
export function playUiSound(kind = 'click') {
  const prefs = readPrefs();
  if (!prefs.soundFx) return;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!uiAudioCtx) uiAudioCtx = new AC();
    const ctx = uiAudioCtx;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    const now = ctx.currentTime + 0.01;
    const beep = (freq, start, dur, vol = 0.12, type = 'sine') => {
      const osc = ctx.createOscillator(), g = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, start);
      g.gain.setValueAtTime(0.0001, start);
      g.gain.linearRampToValueAtTime(vol, start + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
      osc.connect(g); g.connect(ctx.destination);
      osc.start(start); osc.stop(start + dur + 0.02);
    };
    if (kind === 'click') {
      beep(620, now, 0.055, 0.06, 'triangle');
    } else if (kind === 'lock') {
      beep(523.25, now, 0.08, 0.1, 'triangle');
      beep(783.99, now + 0.06, 0.12, 0.11, 'triangle');
    } else if (kind === 'round') {
      beep(587.33, now, 0.09, 0.1, 'triangle');
      beep(880, now + 0.08, 0.16, 0.12, 'sine');
    } else if (kind === 'onlyWin') {
      beep(523.25, now, 0.09, 0.11, 'triangle');
      beep(659.25, now + 0.07, 0.09, 0.12, 'triangle');
      beep(1046.5, now + 0.14, 0.24, 0.14, 'sine');
    } else if (kind === 'saeeda') {
      beep(340, now, 0.12, 0.12, 'sawtooth');
      beep(240, now + 0.1, 0.22, 0.12, 'sawtooth');
    } else if (kind === 'test') {
      beep(523.25, now, 0.1, 0.11, 'triangle');
      beep(659.25, now + 0.09, 0.1, 0.12, 'triangle');
      beep(783.99, now + 0.18, 0.18, 0.13, 'sine');
    }
  } catch {}
}

export function haptic(ms = 12) {
  try {
    if (readPrefs().haptics && navigator.vibrate) navigator.vibrate(ms);
  } catch {}
}
