import { readPrefs, getTheme } from './prefs.mjs?v=65';

const SHEET_W = 680;
const SHEET_H = 1380;

const menuSlices = Object.freeze({
  present:   { x: 0,   y: 0,    w: 680, h: 248 },
  online:    { x: 0,   y: 256,  w: 680, h: 248 },
  history:   { x: 0,   y: 512,  w: 336, h: 284 },
  archive:   { x: 344, y: 512,  w: 336, h: 284 },
  players:   { x: 0,   y: 804,  w: 336, h: 284 },
  trophies:  { x: 344, y: 804,  w: 336, h: 284 },
  analytics: { x: 0,   y: 1096, w: 336, h: 284 },
  settings:  { x: 344, y: 1096, w: 336, h: 284 }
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
  const href = './menu-sheet-' + themeId + '.webp?v=65';
  return '<svg class="menu-art-svg" width="' + s.w + '" height="' + s.h + '" viewBox="0 0 ' + s.w + ' ' + s.h + '" aria-hidden="true">' +
    '<image href="' + href + '" x="' + (-s.x) + '" y="' + (-s.y) + '" width="' + SHEET_W + '" height="' + SHEET_H + '" preserveAspectRatio="none"/>' +
    '</svg>';
}

export function menuHeroEmblem() {
  const theme = getTheme(readPrefs().theme);
  const p = logoPalettes[theme.id] || logoPalettes.standard;
  return '<div class="splash-emblem" role="banner">' +
    '<svg class="splash-logo-svg" viewBox="0 0 460 206" width="460" height="206" aria-hidden="true">' +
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
      '<circle cx="230" cy="103" r="98" fill="url(#spHalo)"/>' +
      '<polygon points="330.0,103.0 312.5,112.3 327.5,125.3 308.3,130.4 320.1,146.4 300.3,147.2 308.2,165.3 288.7,161.7 292.3,181.2 274.2,173.3 273.4,193.1 257.4,181.3 252.3,200.5 239.3,185.5 230.0,203.0 220.7,185.5 207.7,200.5 202.6,181.3 186.6,193.1 185.8,173.3 167.7,181.2 171.3,161.7 151.8,165.3 159.7,147.2 139.9,146.4 151.7,130.4 132.5,125.3 147.5,112.3 130.0,103.0 147.5,93.7 132.5,80.7 151.7,75.6 139.9,59.6 159.7,58.8 151.8,40.7 171.3,44.3 167.7,24.8 185.8,32.7 186.6,12.9 202.6,24.7 207.7,5.5 220.7,20.5 230.0,3.0 239.3,20.5 252.3,5.5 257.4,24.7 273.4,12.9 274.2,32.7 292.3,24.8 288.7,44.3 308.2,40.7 300.3,58.8 320.1,59.6 308.3,75.6 327.5,80.7 312.5,93.7" fill="' + p.main + '" fill-opacity="0.11" stroke="' + p.main + '" stroke-opacity="0.28" stroke-width="1.3"/>' +
      '<g fill="' + p.bright + '" fill-opacity="0.44"><circle cx="303.0" cy="103.0" r="2.6"/><circle cx="300.5" cy="121.9" r="2.6"/><circle cx="293.2" cy="139.5" r="2.6"/><circle cx="281.6" cy="154.6" r="2.6"/><circle cx="266.5" cy="166.2" r="2.6"/><circle cx="248.9" cy="173.5" r="2.6"/><circle cx="230.0" cy="176.0" r="2.6"/><circle cx="211.1" cy="173.5" r="2.6"/><circle cx="193.5" cy="166.2" r="2.6"/><circle cx="178.4" cy="154.6" r="2.6"/><circle cx="166.8" cy="139.5" r="2.6"/><circle cx="159.5" cy="121.9" r="2.6"/><circle cx="157.0" cy="103.0" r="2.6"/><circle cx="159.5" cy="84.1" r="2.6"/><circle cx="166.8" cy="66.5" r="2.6"/><circle cx="178.4" cy="51.4" r="2.6"/><circle cx="193.5" cy="39.8" r="2.6"/><circle cx="211.1" cy="32.5" r="2.6"/><circle cx="230.0" cy="30.0" r="2.6"/><circle cx="248.9" cy="32.5" r="2.6"/><circle cx="266.5" cy="39.8" r="2.6"/><circle cx="281.6" cy="51.4" r="2.6"/><circle cx="293.2" cy="66.5" r="2.6"/><circle cx="300.5" cy="84.1" r="2.6"/></g>' +
      '<g transform="translate(126,72) rotate(-24)">' +
        '<rect x="-23" y="-33" width="46" height="66" rx="6" fill="#080c10" opacity="0.45" transform="translate(-3,5)"/>' +
        '<rect x="-23" y="-33" width="46" height="66" rx="6" fill="#fbf4e4" stroke="' + p.card + '" stroke-width="2.2"/>' +
        '<text x="-14" y="-16" font-size="11" font-family="Arial,sans-serif" font-weight="900" fill="#12181f">A</text>' +
        '<text x="0" y="10" text-anchor="middle" font-size="24" font-family="Georgia,serif" fill="#12181f">♠</text>' +
      '</g>' +
      '<g transform="translate(334,70) rotate(21)">' +
        '<rect x="-23" y="-33" width="46" height="66" rx="6" fill="#080c10" opacity="0.45" transform="translate(3,5)"/>' +
        '<rect x="-23" y="-33" width="46" height="66" rx="6" fill="#fbf4e4" stroke="' + p.card + '" stroke-width="2.2"/>' +
        '<text x="-14" y="-16" font-size="11" font-family="Arial,sans-serif" font-weight="900" fill="#d93848">K</text>' +
        '<text x="0" y="10" text-anchor="middle" font-size="24" font-family="Georgia,serif" fill="#d93848">♦</text>' +
      '</g>' +
      '<g transform="translate(230,122) rotate(-8)">' +
        '<text x="6" y="14" text-anchor="middle" font-family="Cairo,Tahoma,sans-serif" font-weight="900" font-size="88" fill="#000000" opacity="0.48" stroke="#000000" stroke-width="20" stroke-linejoin="round">البولة</text>' +
        '<text x="4" y="9" text-anchor="middle" font-family="Cairo,Tahoma,sans-serif" font-weight="900" font-size="88" fill="url(#spSide)" stroke="url(#spSide)" stroke-width="16" stroke-linejoin="round">البولة</text>' +
        '<text x="0" y="0" text-anchor="middle" font-family="Cairo,Tahoma,sans-serif" font-weight="900" font-size="88" fill="#fffdf7" stroke="#fffdf7" stroke-width="11" stroke-linejoin="round">البولة</text>' +
        '<text x="0" y="0" text-anchor="middle" font-family="Cairo,Tahoma,sans-serif" font-weight="900" font-size="88" fill="url(#spFace)">البولة</text>' +
        '<text x="0" y="0" text-anchor="middle" font-family="Cairo,Tahoma,sans-serif" font-weight="900" font-size="88" fill="url(#spPat)">البولة</text>' +
      '</g>' +
    '</svg>' +
    '<h1 class="sr-only">البولة</h1>' +
    '<span class="splash-edition-pill" dir="ltr">' + theme.brandCaption + '</span>' +
  '</div>';
}
