import { readPrefs, getTheme } from './prefs.mjs?v=73';

const SHEET_W = 680;
const SHEET_H = 856;

const menuSlices = Object.freeze({
  league:    { x: 0,   y: 0,   w: 680, h: 200 },
  friendly:  { x: 0,   y: 206, w: 680, h: 200 },
  present:   { x: 0,   y: 0,   w: 680, h: 200 },
  online:    { x: 0,   y: 206, w: 680, h: 200 },
  history:   { x: 0,   y: 412, w: 336, h: 142 },
  archive:   { x: 344, y: 412, w: 336, h: 142 },
  players:   { x: 0,   y: 560, w: 336, h: 142 },
  trophies:  { x: 344, y: 560, w: 336, h: 142 },
  analytics: { x: 0,   y: 708, w: 336, h: 142 },
  settings:  { x: 344, y: 708, w: 336, h: 142 }
});

const logoPalettes = Object.freeze({
  standard:         { bright: '#fff3be', main: '#efc265', accent: '#c88d2e', side: '#6b4c1b', deep: '#241807', card: '#efc265' },
  christmas:        { bright: '#ffffff', main: '#7dd3fc', accent: '#e24b59', side: '#1e4e6e', deep: '#0b2233', card: '#7dd3fc' },
  ramadan:          { bright: '#fff7d6', main: '#f5c65c', accent: '#5e7ce2', side: '#5c4494', deep: '#1d1538', card: '#f5c65c' },
  'eid-fitr':       { bright: '#e6fff3', main: '#45d996', accent: '#ffd166', side: '#1a6b48', deep: '#092b1c', card: '#45d996' },
  'eid-adha':       { bright: '#fff2d9', main: '#f0a854', accent: '#e65c70', side: '#7d2938', deep: '#330e16', card: '#f0a854' },
  halloween:        { bright: '#ffe8c8', main: '#ff8c38', accent: '#a855f7', side: '#5b248a', deep: '#230c38', card: '#ff8c38' },
  'sham-el-nessim': { bright: '#fff0f6', main: '#f48fb1', accent: '#fde047', side: '#34785c', deep: '#133326', card: '#f48fb1' },
  summer:           { bright: '#e6fdff', main: '#38d9e6', accent: '#fbbf24', side: '#186678', deep: '#082933', card: '#38d9e6' },
  neon:             { bright: '#e8feff', main: '#22f0ff', accent: '#f447b6', side: '#7928ca', deep: '#220a42', card: '#22f0ff' }
});

export function menuArt(kind, themeOverride = '') {
  const s = menuSlices[kind];
  if (!s) return '';
  const themeId = getTheme(themeOverride || readPrefs().theme).id;
  const href = './menu-sheet-' + themeId + '.webp?v=73';
  const cid = 'mc-' + kind;
  return '<svg class="menu-art-svg" width="' + s.w + '" height="' + s.h + '" viewBox="0 0 ' + s.w + ' ' + s.h + '" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
    '<defs><clipPath id="' + cid + '"><rect x="0" y="0" width="' + s.w + '" height="' + s.h + '"/></clipPath></defs>' +
    '<g clip-path="url(#' + cid + ')"><image href="' + href + '" x="' + (-s.x) + '" y="' + (-s.y) + '" width="' + SHEET_W + '" height="' + SHEET_H + '" preserveAspectRatio="none"/></g>' +
    '</svg>';
}

export function menuHeroEmblem() {
  const theme = getTheme(readPrefs().theme);
  const p = logoPalettes[theme.id] || logoPalettes.standard;
  return '<div class="splash-emblem" role="banner">' +
    '<svg class="splash-logo-svg" viewBox="0 0 460 186" width="460" height="186" aria-hidden="true">' +
      '<defs>' +
        '<radialGradient id="spHalo" cx="50%" cy="50%" r="50%">' +
          '<stop offset="0%" stop-color="' + p.main + '" stop-opacity="0.34"/>' +
          '<stop offset="64%" stop-color="' + p.main + '" stop-opacity="0.10"/>' +
          '<stop offset="100%" stop-color="' + p.main + '" stop-opacity="0"/>' +
        '</radialGradient>' +
        '<linearGradient id="spFace" x1="0%" y1="0%" x2="100%" y2="100%">' +
          '<stop offset="0%" stop-color="' + p.bright + '"/>' +
          '<stop offset="48%" stop-color="' + p.main + '"/>' +
          '<stop offset="100%" stop-color="' + p.accent + '"/>' +
        '</linearGradient>' +
        '<linearGradient id="spSide" x1="0%" y1="0%" x2="0%" y2="100%">' +
          '<stop offset="0%" stop-color="' + p.side + '"/>' +
          '<stop offset="100%" stop-color="' + p.deep + '"/>' +
        '</linearGradient>' +
        '<pattern id="spPat" width="24" height="24" patternUnits="userSpaceOnUse" patternTransform="rotate(18)">' +
          '<path d="M0 12 H24 M12 0 V24" stroke="#ffffff" stroke-width="0.9" stroke-opacity="0.17"/>' +
          '<rect x="7" y="7" width="10" height="10" fill="none" stroke="#ffffff" stroke-width="0.9" stroke-opacity="0.20"/>' +
        '</pattern>' +
      '</defs>' +
      '<circle cx="230" cy="95" r="93" fill="url(#spHalo)"/>' +
      '<polygon points="325.0,95.0 308.5,103.8 322.6,116.1 304.6,121.1 315.6,136.2 296.9,137.0 304.3,154.2 285.9,150.9 289.2,169.3 272.0,161.9 271.2,180.6 256.1,169.6 251.1,187.6 238.8,173.5 230.0,190.0 221.2,173.5 208.9,187.6 203.9,169.6 188.8,180.6 188.0,161.9 170.8,169.3 174.1,150.9 155.7,154.2 163.1,137.0 144.4,136.2 155.4,121.1 137.4,116.1 151.5,103.8 135.0,95.0 151.5,86.2 137.4,73.9 155.4,68.9 144.4,53.8 163.1,53.0 155.7,35.8 174.1,39.1 170.8,20.7 188.0,28.1 188.8,9.4 203.9,20.4 208.9,2.4 221.2,16.5 230.0,0.0 238.8,16.5 251.1,2.4 256.1,20.4 271.2,9.4 272.0,28.1 289.2,20.7 285.9,39.1 304.3,35.8 296.9,53.0 315.6,53.8 304.6,68.9 322.6,73.9 308.5,86.2" fill="' + p.main + '" fill-opacity="0.11" stroke="' + p.main + '" stroke-opacity="0.28" stroke-width="1.3"/>' +
      '<g fill="' + p.bright + '" fill-opacity="0.44"><circle cx="299.0" cy="95.0" r="2.5"/><circle cx="296.6" cy="112.9" r="2.5"/><circle cx="289.8" cy="129.5" r="2.5"/><circle cx="278.8" cy="143.8" r="2.5"/><circle cx="264.5" cy="154.8" r="2.5"/><circle cx="247.9" cy="161.6" r="2.5"/><circle cx="230.0" cy="164.0" r="2.5"/><circle cx="212.1" cy="161.6" r="2.5"/><circle cx="195.5" cy="154.8" r="2.5"/><circle cx="181.2" cy="143.8" r="2.5"/><circle cx="170.2" cy="129.5" r="2.5"/><circle cx="163.4" cy="112.9" r="2.5"/><circle cx="161.0" cy="95.0" r="2.5"/><circle cx="163.4" cy="77.1" r="2.5"/><circle cx="170.2" cy="60.5" r="2.5"/><circle cx="181.2" cy="46.2" r="2.5"/><circle cx="195.5" cy="35.2" r="2.5"/><circle cx="212.1" cy="28.4" r="2.5"/><circle cx="230.0" cy="26.0" r="2.5"/><circle cx="247.9" cy="28.4" r="2.5"/><circle cx="264.5" cy="35.2" r="2.5"/><circle cx="278.8" cy="46.2" r="2.5"/><circle cx="289.8" cy="60.5" r="2.5"/><circle cx="296.6" cy="77.1" r="2.5"/></g>' +
      '<g transform="translate(118,66) rotate(-24)">' +
        '<rect x="-24" y="-34" width="48" height="68" rx="6" fill="#080c10" opacity="0.45" transform="translate(-3,5)"/>' +
        '<rect x="-24" y="-34" width="48" height="68" rx="6" fill="#fbf4e4" stroke="' + p.card + '" stroke-width="2.2"/>' +
        '<text x="-15" y="-16" font-size="11.5" font-family="Arial,sans-serif" font-weight="900" fill="#12181f">A</text>' +
        '<text x="0" y="10" text-anchor="middle" font-size="25" font-family="Georgia,serif" fill="#12181f">♠</text>' +
      '</g>' +
      '<g transform="translate(342,64) rotate(21)">' +
        '<rect x="-24" y="-34" width="48" height="68" rx="6" fill="#080c10" opacity="0.45" transform="translate(3,5)"/>' +
        '<rect x="-24" y="-34" width="48" height="68" rx="6" fill="#fbf4e4" stroke="' + p.card + '" stroke-width="2.2"/>' +
        '<text x="-15" y="-16" font-size="11.5" font-family="Arial,sans-serif" font-weight="900" fill="#d93848">K</text>' +
        '<text x="0" y="10" text-anchor="middle" font-size="25" font-family="Georgia,serif" fill="#d93848">♦</text>' +
      '</g>' +
      '<g transform="translate(230,115) rotate(-8)">' +
        '<text x="6" y="15" text-anchor="middle" font-family="Cairo,Tahoma,sans-serif" font-weight="900" font-size="95" fill="#000000" opacity="0.48" stroke="#000000" stroke-width="21" stroke-linejoin="round">البولة</text>' +
        '<text x="4" y="10" text-anchor="middle" font-family="Cairo,Tahoma,sans-serif" font-weight="900" font-size="95" fill="url(#spSide)" stroke="url(#spSide)" stroke-width="17" stroke-linejoin="round">البولة</text>' +
        '<text x="0" y="0" text-anchor="middle" font-family="Cairo,Tahoma,sans-serif" font-weight="900" font-size="95" fill="#fffdf7" stroke="#fffdf7" stroke-width="11.5" stroke-linejoin="round">البولة</text>' +
        '<text x="0" y="0" text-anchor="middle" font-family="Cairo,Tahoma,sans-serif" font-weight="900" font-size="95" fill="url(#spFace)">البولة</text>' +
        '<text x="0" y="0" text-anchor="middle" font-family="Cairo,Tahoma,sans-serif" font-weight="900" font-size="95" fill="url(#spPat)">البولة</text>' +
      '</g>' +
    '</svg>' +
    '<h1 class="sr-only">البولة</h1>' +
    '<span class="splash-edition-pill" dir="ltr">' + theme.brandCaption + '</span>' +
  '</div>';
}

function frameCornerSvg(tid, p) {
  if (tid === 'christmas') {
    return '<path d="M2 38 V10 Q2 2 10 2 H38" fill="none" stroke="' + p.main + '" stroke-width="2.2" stroke-linecap="round"/>' +
      '<g transform="translate(12,12)" stroke="' + p.bright + '" stroke-width="1.4" stroke-linecap="round">' +
        '<line x1="-6" y1="0" x2="6" y2="0"/><line x1="0" y1="-6" x2="0" y2="6"/>' +
        '<line x1="-4.2" y1="-4.2" x2="4.2" y2="4.2"/><line x1="-4.2" y1="4.2" x2="4.2" y2="-4.2"/>' +
      '</g>' +
      '<circle cx="24" cy="6" r="2.3" fill="' + p.accent + '"/><circle cx="6" cy="24" r="2.3" fill="' + p.accent + '"/>';
  }
  if (tid === 'ramadan') {
    return '<path d="M2 40 V14 Q2 2 14 2 H40" fill="none" stroke="' + p.main + '" stroke-width="2.2"/>' +
      '<path d="M7 34 V16 Q7 7 16 7 H34" fill="none" stroke="' + p.accent + '" stroke-width="1.1" opacity="0.75"/>' +
      '<g transform="translate(13,13)" fill="' + p.main + '">' +
        '<rect x="-4.5" y="-4.5" width="9" height="9"/><rect x="-4.5" y="-4.5" width="9" height="9" transform="rotate(45)"/>' +
      '</g>';
  }
  if (tid === 'eid-fitr' || tid === 'eid-adha') {
    return '<path d="M2 38 V12 Q2 2 12 2 H38" fill="none" stroke="' + p.main + '" stroke-width="2.2"/>' +
      '<path d="M15 8 A5.5 5.5 0 1 0 15 18 A4.2 4.2 0 1 1 15 8 Z" fill="' + p.accent + '"/>' +
      '<polygon points="22,10 23.5,13 26.5,14.5 23.5,16 22,19 20.5,16 17.5,14.5 20.5,13" fill="' + p.bright + '"/>';
  }
  if (tid === 'halloween') {
    return '<path d="M2 40 V2 H40" fill="none" stroke="' + p.main + '" stroke-width="2.2"/>' +
      '<path d="M2 2 L24 24 M2 15 Q13 13 15 2 M2 27 Q20 20 27 2" fill="none" stroke="' + p.accent + '" stroke-width="1.2" opacity="0.85"/>' +
      '<circle cx="7" cy="7" r="2.5" fill="' + p.main + '"/>';
  }
  if (tid === 'sham-el-nessim') {
    return '<path d="M2 38 V12 Q2 2 12 2 H38" fill="none" stroke="#81e6b8" stroke-width="2"/>' +
      '<g transform="translate(12,12)" fill="' + p.main + '">' +
        '<circle cx="0" cy="-4.5" r="3.4"/><circle cx="4.3" cy="-1.4" r="3.4"/><circle cx="2.6" cy="3.6" r="3.4"/><circle cx="-2.6" cy="3.6" r="3.4"/><circle cx="-4.3" cy="-1.4" r="3.4"/>' +
        '<circle cx="0" cy="0" r="2.3" fill="' + p.accent + '"/>' +
      '</g>';
  }
  if (tid === 'summer') {
    return '<path d="M2 38 V12 Q2 2 12 2 H38" fill="none" stroke="' + p.main + '" stroke-width="2.2"/>' +
      '<path d="M2 16 A14 14 0 0 0 16 2 Z" fill="' + p.accent + '" opacity="0.85"/>' +
      '<path d="M18 8 Q24 4 30 8 T40 8" fill="none" stroke="' + p.main + '" stroke-width="1.4"/>';
  }
  if (tid === 'neon') {
    return '<path d="M2 36 V11 L11 2 H36" fill="none" stroke="' + p.main + '" stroke-width="2.4"/>' +
      '<path d="M7 30 V14 L14 7 H30" fill="none" stroke="' + p.accent + '" stroke-width="1.4"/>' +
      '<circle cx="36" cy="2" r="2.4" fill="' + p.main + '"/><circle cx="2" cy="36" r="2.4" fill="' + p.accent + '"/>';
  }
  // standard Art-Deco gilded card-club corner
  return '<path d="M2 38 V9 H9 V2 H38" fill="none" stroke="' + p.main + '" stroke-width="2.2"/>' +
    '<path d="M7 32 V14 H14 V7 H32" fill="none" stroke="' + p.main + '" stroke-width="1.1" opacity="0.7"/>' +
    '<polygon points="12,7 16,12 12,17 8,12" fill="' + p.main + '"/>';
}

function frameCrestSvg(tid, p) {
  if (tid === 'christmas') {
    return '<path d="M6 10 H46 M74 10 H114" stroke="' + p.main + '" stroke-width="1.4" opacity="0.7"/>' +
      '<circle cx="52" cy="10" r="3" fill="' + p.accent + '"/><circle cx="68" cy="10" r="3" fill="' + p.accent + '"/>' +
      '<polygon points="60,2 62.5,7.5 68,10 62.5,12.5 60,18 57.5,12.5 52,10 57.5,7.5" fill="' + p.bright + '"/>';
  }
  if (tid === 'ramadan') {
    return '<path d="M8 10 H44 M76 10 H112" stroke="' + p.main + '" stroke-width="1.4" opacity="0.75"/>' +
      '<path d="M63 3 A7 7 0 1 0 63 17 A5.2 5.2 0 1 1 63 3 Z" fill="' + p.main + '"/>' +
      '<polygon points="68,7 69.5,9.5 72,10.5 69.5,11.5 68,14 66.5,11.5 64,10.5 66.5,9.5" fill="' + p.bright + '"/>';
  }
  if (tid === 'halloween') {
    return '<path d="M8 10 H40 M80 10 H112" stroke="' + p.accent + '" stroke-width="1.4" opacity="0.7"/>' +
      '<path d="M44 10 Q51 3 56 8 Q60 4 64 8 Q69 3 76 10 Q68 11 64 15 Q60 12 56 15 Q52 11 44 10 Z" fill="' + p.main + '"/>';
  }
  if (tid === 'neon') {
    return '<path d="M4 10 H44 L50 5 H70 L76 10 H116" fill="none" stroke="' + p.main + '" stroke-width="1.8"/>' +
      '<rect x="53" y="8" width="14" height="4" rx="2" fill="' + p.accent + '"/>';
  }
  return '<path d="M10 10 H46 M74 10 H110" stroke="' + p.main + '" stroke-width="1.4" opacity="0.72"/>' +
    '<polygon points="60,3 66,10 60,17 54,10" fill="' + p.main + '"/>' +
    '<circle cx="49" cy="10" r="2.2" fill="' + p.accent + '"/><circle cx="71" cy="10" r="2.2" fill="' + p.accent + '"/>';
}

export function menuSplashFrame() {
  const tid = getTheme(readPrefs().theme).id;
  const p = logoPalettes[tid] || logoPalettes.standard;
  const corner = frameCornerSvg(tid, p);
  const crest = frameCrestSvg(tid, p);
  return '<div class="splash-frame-decor sf-theme-' + tid + '" aria-hidden="true">' +
    '<svg class="sf-corner is-tl" viewBox="0 0 42 42" width="34" height="34">' + corner + '</svg>' +
    '<svg class="sf-corner is-tr" viewBox="0 0 42 42" width="34" height="34">' + corner + '</svg>' +
    '<svg class="sf-corner is-bl" viewBox="0 0 42 42" width="34" height="34">' + corner + '</svg>' +
    '<svg class="sf-corner is-br" viewBox="0 0 42 42" width="34" height="34">' + corner + '</svg>' +
    '<svg class="sf-crest is-top" viewBox="0 0 120 20" width="112" height="18">' + crest + '</svg>' +
    '<svg class="sf-crest is-bot" viewBox="0 0 120 20" width="96" height="16">' + crest + '</svg>' +
  '</div>';
}
