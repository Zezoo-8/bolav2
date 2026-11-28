// The cards occupy the same six positions on each illustrated deck sheet.
export const leagueCards = {
  zezo: { x: 0, y: 0 },
  awas: { x: 50, y: 0 },
  boda: { x: 100, y: 0 },
  touka: { x: 0, y: 100 },
  dola: { x: 50, y: 100 },
  afify: { x: 100, y: 100 }
};

export const deckEditions = {
  heritage: 'كلاسيك محفور',
  deco: 'آرت ديكو',
  poster: 'بوستر قاهري',
  noir: 'بار آخر الليل'
};

export function savedCardEdition(state, playerId) {
  const edition = state.cardEditions?.[playerId];
  return Object.hasOwn(deckEditions, edition) ? edition : null;
}

export function chooseCardEdition(state, playerId, edition) {
  if (!Object.hasOwn(leagueCards, playerId) || !Object.hasOwn(deckEditions, edition)) {
    throw Error('اختار لاعب من الدوري وشكل من الأشكال المعروضة.');
  }
  state.cardEditions ??= {};
  state.cardEditions[playerId] = edition;
}
