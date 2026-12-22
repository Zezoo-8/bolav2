// Macro close-up, color-harmonized studio WebP artworks for the 8 Main Menu cards.
const menuImages = Object.freeze({
  present: { file: './menu-present.webp?v=64', w: 1080, h: 620 },
  online: { file: './menu-online.webp?v=64', w: 1080, h: 620 },
  history: { file: './menu-history.webp?v=64', w: 720, h: 720 },
  archive: { file: './menu-archive.webp?v=64', w: 720, h: 720 },
  players: { file: './menu-players.webp?v=64', w: 720, h: 720 },
  trophies: { file: './menu-trophies.webp?v=64', w: 720, h: 720 },
  analytics: { file: './menu-analytics.webp?v=64', w: 720, h: 720 },
  settings: { file: './menu-settings.webp?v=64', w: 720, h: 720 }
});

export function menuArt(kind) {
  const item = menuImages[kind];
  if (!item) return '';
  return '<img class="menu-img" src="' + item.file + '" width="' + item.w + '" height="' + item.h + '" alt="" decoding="async">';
}
