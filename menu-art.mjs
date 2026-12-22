// Studio-lit, color-harmonized WebP artworks for the 8 Main Menu cards.
const menuImages = Object.freeze({
  present: { file: './menu-present.webp?v=63', w: 1040, h: 480 },
  online: { file: './menu-online.webp?v=63', w: 1040, h: 480 },
  history: { file: './menu-history.webp?v=63', w: 640, h: 640 },
  archive: { file: './menu-archive.webp?v=63', w: 640, h: 640 },
  players: { file: './menu-players.webp?v=63', w: 640, h: 640 },
  trophies: { file: './menu-trophies.webp?v=63', w: 640, h: 640 },
  analytics: { file: './menu-analytics.webp?v=63', w: 640, h: 640 },
  settings: { file: './menu-settings.webp?v=63', w: 640, h: 640 }
});

export function menuArt(kind) {
  const item = menuImages[kind];
  if (!item) return '';
  return '<img class="menu-img" src="' + item.file + '" width="' + item.w + '" height="' + item.h + '" alt="" decoding="async">';
}
