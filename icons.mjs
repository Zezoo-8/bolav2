const lines = {
  home:['M3 11 12 3l9 8 M5 10v11h5v-7h4v7h5V10'],
  trophy:['M7 3h10v5c0 4-2 7-5 7S7 12 7 8z M7 5H3v2c0 3 2 5 5 5 M17 5h4v2c0 3-2 5-5 5 M12 15v4 M8 21h8 M10 19h4'],
  cards:['M8 5 5 4 2 18l3 1 M8 3h12v17H8z M14 7l3 4-3 4-3-4z'],
  history:['M3 11a9 9 0 1 1 2 7 M3 5v6h6 M12 7v5l3 2'],
  book:['M3 4c4-1 6 0 9 2 3-2 5-3 9-2v15c-4-1-6 0-9 2-3-2-5-3-9-2z M12 6v15'],
  people:['M8 4a3 3 0 1 0 0 6 3 3 0 0 0 0-6 M2 20v-2a6 6 0 0 1 12 0v2 M15 4a3 3 0 1 1 0 6 M17 13a5 5 0 0 1 5 5v2'],
  player:['M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8 M4 21v-2a8 7 0 0 1 16 0v2'],
  layers:['M2 7l10-5 10 5-10 5z M3 12l9 5 9-5 M3 17l9 5 9-5'],
  table:['M4 4h16v16H4z M8 2h8 M22 8v8 M8 22h8 M2 8v8'],
  sliders:['M4 7h9 M17 7h3 M4 17h3 M11 17h9 M15 4v6 M9 14v6'],
  play:['M7 3l13 9-13 9z'],
  eye:['M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0z'],
  list:['M8 6h13 M8 12h13 M8 18h13 M3 6h1 M3 12h1 M3 18h1'],
  check:['M4 12l5 5L20 6'],
  shuffle:['M3 6h3c4 0 7 12 11 12h4 M17 14l4 4-4 4 M3 18h3c3 0 4-4 6-7 M14 7c1-1 2-1 3-1h4 M17 2l4 4-4 4'],
  crown:['M2 6l5 5 5-7 5 7 5-5-3 12H5z M6 21h12'],
  edit:['M4 20l4-1 12-12-4-4L4 15z M13 6l4 4'],
  lock:['M5 10h14v11H5z M8 10V7a4 4 0 0 1 8 0v3 M12 14v3'],
  plus:['M12 4v16 M4 12h16'],
  minus:['M4 12h16'],
  save:['M4 3h14l3 3v15H3V3z M7 3v6h9V3 M7 21v-8h10v8'],
  calendar:['M3 6h18v15H3z M7 3v6 M17 3v6 M3 11h18'],
  flag:['M5 22V3c5-3 8 3 15 0v11c-7 3-10-3-15 0'],
  warning:['M12 3 2 20h20L12 3z M12 9v5 M12 17v.4'],
  ban:['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M5.7 5.7l12.6 12.6'],
  back:['M5 12h14 M13 6l6 6-6 6'],
  arrowLeft:['M19 12H5 M11 6l-6 6 6 6'],
  chevron:['M15 5l-7 7 7 7'],
  down:['M6 9l6 6 6-6'],
  up:['M6 15l6-6 6 6'],
  chart:['M3 20h19 M5 16v-5 M11 16V5 M17 16V8'],
  trendUp:['M3 17l6-6 4 4 8-8 M15 7h6v6'],
  trendDown:['M3 7l6 6 4-4 8 8 M15 17h6v-6'],
  info:['M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20 M12 11v6 M12 7v.2'],
  close:['M5 5l14 14 M19 5 5 19'],
  cycle:['M3 9a9 9 0 0 1 16-4l2 3 M21 3v5h-5 M21 15a9 9 0 0 1-16 4l-2-3 M3 21v-5h5'],
  pen:['M3 21l4-1 13-13-3-3L4 17z M14 7l3 3'],
  clock:['M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20 M12 6v6l4 2'],
  medal:['M8 3h8l-2 6h-4z M12 9a6 6 0 1 0 0 12 6 6 0 0 0 0-12'],
  grid:['M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z'],
  phone:['M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z M10 5h4 M11 19h2'],
  share:['M12 15V3 M8 7l4-4 4 4 M7 10H4v11h16V10h-3'],
  undo:['M9 14 4 9l5-5 M4 9h10.5a5.5 5.5 0 0 1 0 11H11'],
  trash:['M3 6h18 M8 6V4h8v2 M6 6l1 14h10l1-14 M10 11v5 M14 11v5'],
  sparkle:['M12 2l2.4 6.6L21 11l-6.6 2.4L12 20l-2.4-6.6L3 11l6.6-2.4z M19 3v3 M17.5 4.5h3 M5 17v2.5 M3.75 18.25h2.5'],
  download:['M12 3v12 M7 10l5 5 5-5 M4 19h16'],
  copy:['M9 9h11v11H9z M5 15H4V4h11v1'],
  volume:['M11 5L6 9H3v6h3l5 4z M15.5 8.5a5 5 0 0 1 0 7 M18.5 6a8.5 8.5 0 0 1 0 12'],
  volumeOff:['M11 5L6 9H3v6h3l5 4z M16 9l6 6 M22 9l-6 6'],
  bell:['M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9 M13.73 21a2 2 0 0 1-3.46 0'],
  bellOff:['M13.73 21a2 2 0 0 1-3.46 0 M18.63 13A17.89 17.89 0 0 1 18 8a6 6 0 0 0-9.33-5 M6.26 6.26A5.86 5.86 0 0 0 6 8c0 7-3 9-3 9h14 M3 3l18 18'],
  chat:['M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5z M8 12h.2 M12 12h.2 M16 12h.2'],
  chatOff:['M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 M3 3l18 18'],
  bulb:['M9 18h6 M10 21h4 M12 3a6 6 0 0 0-4 10.5c.7.6 1 1.5 1 2.5h6c0-1 .3-1.9 1-2.5A6 6 0 0 0 12 3z'],
  bolt:['M13 2L4 14h7l-1 8 9-12h-7l1-8z'],
  flame:['M12 2c1.5 4 5 6 5 11a5 5 0 0 1-10 0c0-2.5 1.2-4.5 2.5-6 0 2 1.2 3 2.5 3-.5-2.5-.5-5.5 0-8z'],
  target:['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10z M12 11a1 1 0 1 0 0 2 1 1 0 0 0 0-2z'],
  rocket:['M4.5 16.5c-1.5 1.3-2 4.5-2 4.5s3.2-.5 4.5-2a2.1 2.1 0 0 0-2.5-2.5z M12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0 M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5'],
  shades:['M2 10h20 M3 10l1.2 5.2A2.5 2.5 0 0 0 6.6 17h2.2a2.5 2.5 0 0 0 2.4-1.9L12 12l.8 3.1a2.5 2.5 0 0 0 2.4 1.9h2.2a2.5 2.5 0 0 0 2.4-1.8L21 10'],
  dice:['M4 4h16v16H4z M8.5 8.5h.2 M15.5 8.5h.2 M12 12h.2 M8.5 15.5h.2 M15.5 15.5h.2'],
  skull:['M12 3a7 7 0 0 0-7 7c0 2.6 1.4 4.8 3.5 6V19a2 2 0 0 0 2 2h3a2 2 0 0 0 2-2v-3c2.1-1.2 3.5-3.4 3.5-6a7 7 0 0 0-7-7z M9.5 11.5h.2 M14.5 11.5h.2 M10 18v3 M14 18v3'],
  heartCrack:['M12 20.5 4.6 13.3a4.8 4.8 0 0 1 6.8-6.8L12 7.1l.6-.6a4.8 4.8 0 0 1 6.8 6.8z M12 7.1l-1.6 3.7 3 1.8-1.8 4.2'],
  coffee:['M17 8h1a4 4 0 1 1 0 8h-1 M3 8h14v7a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V8z M6 3v2 M10 3v2 M14 3v2'],
  sun:['M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10z M12 2v2.4 M12 19.6V22 M4.9 4.9l1.7 1.7 M17.4 17.4l1.7 1.7 M2 12h2.4 M19.6 12H22 M4.9 19.1l1.7-1.7 M17.4 6.6l1.7-1.7'],
  moon:['M20.4 14.8A8.5 8.5 0 0 1 9.2 3.6a8.5 8.5 0 1 0 11.2 11.2z'],
  snow:['M12 2v20 M4.9 4.9l14.2 14.2 M2 12h20 M4.9 19.1L19.1 4.9'],
  tree:['M12 3 6 11h4l-3 6h10l-3-6h4L12 3z M12 17v4 M9 21h6'],
  lantern:['M9 3h6 M10 3l-2 4h8l-2-4 M7 7h10l1.5 9L15 20H9l-3.5-4L7 7z M12 7v13'],
  flower:['M12 12m-2.4 0a2.4 2.4 0 1 0 4.8 0 2.4 2.4 0 1 0-4.8 0 M12 4a3 3 0 0 1 2.5 4.6A3 3 0 0 1 18.6 12a3 3 0 0 1-4.1 3.4A3 3 0 0 1 9.5 15.4 3 3 0 0 1 5.4 12a3 3 0 0 1 4.1-3.4A3 3 0 0 1 12 4z'],
  pumpkin:['M12 6c-4.8 0-8.5 3.1-8.5 7.5S7.2 21 12 21s8.5-3.1 8.5-7.5S16.8 6 12 6z M12 6c-2.3 0-4.2 3.1-4.2 7.5S9.7 21 12 21s4.2-3.1 4.2-7.5S14.3 6 12 6z M12 6V3c0-.8.8-1.2 1.8-1'],
  whatsapp:['M20.5 11.8a8.5 8.5 0 0 1-12.6 7.4L3 20.5l1.4-4.7a8.5 8.5 0 1 1 16.1-4z M9.2 8.6c.3-.5.7-.5 1-.3l1 1.6c.2.3.1.6-.2.9l-.5.5c.6 1.1 1.5 1.9 2.6 2.5l.5-.5c.3-.3.6-.3.9-.1l1.6 1c.3.3.3.7 0 1-.6.7-1.5 1-2.5.8-2.4-.6-4.5-2.6-5.2-5-.2-.9 0-1.8.8-2.4z'],
  palette:['M12 3a9 9 0 1 0 0 18h1.5a2.5 2.5 0 0 0 0-5H12a1 1 0 0 1 0-2h4a5 5 0 0 0 5-5c0-3.3-4-6-9-6z M7.5 10.5h.1 M10.5 7.5h.1 M14.5 7.5h.1 M17 10.5h.1'],
  archive:['M3 4h18v4H3z M5 8v12h14V8 M10 12h4'],
  globe:['M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20 M2 12h20 M12 2a15 15 0 0 1 0 20 M12 2a15 15 0 0 0 0 20'],
  key:['M15 7a4 4 0 1 0-3.2 6.4L5 20v-3H3v-2l6.6-6.6A4 4 0 0 0 15 7z M16 6h.2'],
  camera:['M4 7h3l2-2h6l2 2h3v12H4z M12 9a4 4 0 1 0 0 8 4 4 0 0 0 0-8'],
  logout:['M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4 M16 17l5-5-5-5 M21 12H9'],
  bot:['M12 3v3 M7 6h10a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V9a3 3 0 0 1 3-3z M9 12h.2 M15 12h.2 M9 16h6'],
  gear:['M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z','M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.604.852.997 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z']
};

export const iconPaths = lines;

export function svgIcon(name, size = 18, extraCls = '') {
  const paths = lines[name] || lines.sparkle;
  const sAttr = typeof size === 'number' ? (' width="' + size + '" height="' + size + '" style="width:' + size + 'px;height:' + size + 'px;flex-shrink:0"') : '';
  return '<svg aria-hidden="true" class="vec-icon' + (extraCls ? ' ' + extraCls : '') + '" viewBox="0 0 24 24"' + sAttr + ' fill="none" stroke="currentColor" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round">' +
    paths.map(d => '<path d="' + d + '"/>').join('') +
  '</svg>';
}

// Bespoke metallic-toothed original vector Gear design for the Online Table button
export function bespokeGearSvg(cls = 'pk-gear-svg') {
  return '<svg aria-hidden="true" class="' + cls + '" viewBox="0 0 36 36" fill="none">' +
    '<defs>' +
      '<linearGradient id="pkGearRim" x1="0" y1="0" x2="1" y2="1">' +
        '<stop offset="0%" stop-color="#fff7ed"/>' +
        '<stop offset="48%" stop-color="#e2e8f0"/>' +
        '<stop offset="100%" stop-color="#94a3b8"/>' +
      '</linearGradient>' +
    '</defs>' +
    '<path d="M15.7 3.2h4.6l.8 3.3a11.3 11.3 0 0 1 2.7 1.1l3-1.7 3.2 3.2-1.7 3a11.3 11.3 0 0 1 1.1 2.7l3.3.8v4.6l-3.3.8a11.3 11.3 0 0 1-1.1 2.7l1.7 3-3.2 3.2-3-1.7a11.3 11.3 0 0 1-2.7 1.1l-.8 3.3h-4.6l-.8-3.3a11.3 11.3 0 0 1-2.7-1.1l-3 1.7-3.2-3.2 1.7-3a11.3 11.3 0 0 1-1.1-2.7l-3.3-.8v-4.6l3.3-.8a11.3 11.3 0 0 1 1.1-2.7l-1.7-3 3.2-3.2 3 1.7a11.3 11.3 0 0 1 2.7-1.1l.8-3.3z" fill="url(#pkGearRim)" stroke="#2a0a07" stroke-width="1.6" stroke-linejoin="round"/>' +
    '<circle cx="18" cy="18" r="6.3" fill="#7f1d1d" stroke="#2a0a07" stroke-width="1.5"/>' +
    '<circle cx="18" cy="18" r="3.1" fill="#fde68a" stroke="#450a0a" stroke-width="1.1"/>' +
  '</svg>';
}

// Bespoke vector Speech Bubble badge for the Online Quick Banter button
export function bespokeChatSvg(cls = 'pk-chat-svg') {
  return '<svg aria-hidden="true" class="' + cls + '" viewBox="0 0 36 36" fill="none">' +
    '<path d="M18 5.5c7.5 0 13.5 5 13.5 11.2 0 6.2-6 11.2-13.5 11.2-2.2 0-4.3-.4-6.1-1.2L5.6 29.5l2-5.4C5.6 22.1 4.5 19.5 4.5 16.7 4.5 10.5 10.5 5.5 18 5.5z" fill="#f0f9ff" stroke="#082f49" stroke-width="1.8" stroke-linejoin="round"/>' +
    '<circle cx="12.6" cy="16.7" r="1.9" fill="#0284c7"/>' +
    '<circle cx="18" cy="16.7" r="1.9" fill="#0284c7"/>' +
    '<circle cx="23.4" cy="16.7" r="1.9" fill="#0284c7"/>' +
  '</svg>';
}

// Bespoke Custom Vector Reaction Stickers for Online Quick Banter (100% original vectors, zero OS emojis!)
export function banterStickerSvg(key, cls = 'pk-sticker-svg') {
  if (key === 'e_laugh') {
    return '<svg aria-hidden="true" class="' + cls + '" viewBox="0 0 40 40">' +
      '<circle cx="20" cy="20" r="16.5" fill="#fbbf24" stroke="#78350f" stroke-width="2"/>' +
      '<path d="M11 15.5l4.5 2-4.5 2 M29 15.5l-4.5 2 4.5 2" fill="none" stroke="#451a03" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M11.5 23h17c-.5 5.5-4 9-8.5 9s-8-3.5-8.5-9z" fill="#7f1d1d" stroke="#451a03" stroke-width="1.8"/>' +
      '<path d="M15 29.5c1.5-1.4 3.2-2 5-2s3.5.6 5 2" fill="#fb7185"/>' +
      '<path d="M7.2 19.5c-2.2 1.6-2.6 4.2-.8 5.4 1.6 1 3.7-.7 3.2-3.3z M32.8 19.5c2.2 1.6 2.6 4.2.8 5.4-1.6 1-3.7-.7-3.2-3.3z" fill="#38bdf8" stroke="#0c4a6e" stroke-width="1.2"/>' +
    '</svg>';
  }
  if (key === 'e_fire') {
    return '<svg aria-hidden="true" class="' + cls + '" viewBox="0 0 40 40">' +
      '<path d="M21 4c2 6.5 10 9.5 10 18.5C31 30 26 35.5 20 35.5S9 30 9 22.5c0-4.8 2.4-8.8 5.5-11.8-.3 3.4 1.5 5.3 3.4 5.3-.9-4.2-.6-8.4 3.1-12z" fill="#f97316" stroke="#7c2d12" stroke-width="2" stroke-linejoin="round"/>' +
      '<path d="M20.5 17.5c1.4 3.2 5.2 4.8 5.2 9.4 0 3.4-2.5 6-5.7 6s-5.7-2.6-5.7-6c0-2.5 1.3-4.6 3.2-6.2.2 1.8 1.2 2.7 2.2 2.7-.3-2-.1-4 .8-5.9z" fill="#fde047"/>' +
    '</svg>';
  }
  if (key === 'e_cry') {
    return '<svg aria-hidden="true" class="' + cls + '" viewBox="0 0 40 40">' +
      '<circle cx="20" cy="20" r="16.5" fill="#fbbf24" stroke="#78350f" stroke-width="2"/>' +
      '<path d="M11.5 19.5v10.5 M28.5 19.5v10.5" stroke="#38bdf8" stroke-width="4.2" stroke-linecap="round"/>' +
      '<path d="M10.5 15.5c2-1.5 4.2-1.5 6 0 M23.5 15.5c1.8-1.5 4-1.5 6 0" fill="none" stroke="#451a03" stroke-width="2.2" stroke-linecap="round"/>' +
      '<path d="M14.5 27.5c1.6-2.5 3.5-3.6 5.5-3.6s3.9 1.1 5.5 3.6" fill="none" stroke="#451a03" stroke-width="2.3" stroke-linecap="round"/>' +
    '</svg>';
  }
  if (key === 'e_skull') {
    return '<svg aria-hidden="true" class="' + cls + '" viewBox="0 0 40 40">' +
      '<path d="M20 5.5c-7.8 0-13.5 5.4-13.5 12.6 0 4.5 2.2 8.2 5.8 10.4v4.8a2 2 0 0 0 2 2h11.4a2 2 0 0 0 2-2v-4.8c3.6-2.2 5.8-5.9 5.8-10.4C33.5 10.9 27.8 5.5 20 5.5z" fill="#f1f5f9" stroke="#1e293b" stroke-width="2.1" stroke-linejoin="round"/>' +
      '<circle cx="14.5" cy="18.5" r="3.4" fill="#0f172a"/>' +
      '<circle cx="25.5" cy="18.5" r="3.4" fill="#0f172a"/>' +
      '<path d="M18.3 24.2L20 21.4l1.7 2.8z" fill="#0f172a"/>' +
      '<path d="M16.2 30.5v4.5 M20 30.5v4.5 M23.8 30.5v4.5" stroke="#1e293b" stroke-width="1.9" stroke-linecap="round"/>' +
    '</svg>';
  }
  if (key === 'e_crown') {
    return '<svg aria-hidden="true" class="' + cls + '" viewBox="0 0 40 40">' +
      '<path d="M5.5 13l7.2 7.2L20 9.5l7.3 10.7L34.5 13l-3.6 17.5H9.1L5.5 13z" fill="#facc15" stroke="#713f12" stroke-width="2.1" stroke-linejoin="round"/>' +
      '<rect x="8.8" y="31.5" width="22.4" height="3.6" rx="1.6" fill="#eab308" stroke="#713f12" stroke-width="1.6"/>' +
      '<circle cx="20" cy="22" r="2.2" fill="#ef4444"/>' +
      '<circle cx="13" cy="24" r="1.7" fill="#38bdf8"/>' +
      '<circle cx="27" cy="24" r="1.7" fill="#38bdf8"/>' +
    '</svg>';
  }
  if (key === 'e_eyes') {
    return '<svg aria-hidden="true" class="' + cls + '" viewBox="0 0 40 40">' +
      '<ellipse cx="13.2" cy="20" rx="7.2" ry="10.5" fill="#ffffff" stroke="#0f172a" stroke-width="2.1"/>' +
      '<ellipse cx="26.8" cy="20" rx="7.2" ry="10.5" fill="#ffffff" stroke="#0f172a" stroke-width="2.1"/>' +
      '<circle cx="11.4" cy="20.5" r="3.8" fill="#0f172a"/>' +
      '<circle cx="25" cy="20.5" r="3.8" fill="#0f172a"/>' +
      '<circle cx="10.2" cy="18.8" r="1.2" fill="#ffffff"/>' +
      '<circle cx="23.8" cy="18.8" r="1.2" fill="#ffffff"/>' +
    '</svg>';
  }
  return '';
}

export const icon = (name,size=19) => svgIcon(name,size,'icon');
export function drawIcons(){}
