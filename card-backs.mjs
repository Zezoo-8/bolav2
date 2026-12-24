import { getTheme, readPrefs } from './prefs.mjs?v=88';

const themeBackAccents = Object.freeze({
  standard:         { bg1: '#14110b', bg2: '#090806', main: '#efc265', bright: '#fff3be', sub: '#c88d2e' },
  christmas:        { bg1: '#0c2133', bg2: '#06111c', main: '#7dd3fc', bright: '#ffffff', sub: '#e24b59' },
  ramadan:          { bg1: '#161b3d', bg2: '#090c1f', main: '#f5c65c', bright: '#fff7d6', sub: '#5e7ce2' },
  'eid-fitr':       { bg1: '#0a291c', bg2: '#05140e', main: '#45d996', bright: '#e6fff3', sub: '#ffd166' },
  'eid-adha':       { bg1: '#2e0f18', bg2: '#14060a', main: '#f0a854', bright: '#fff2d9', sub: '#e65c70' },
  halloween:        { bg1: '#210e36', bg2: '#0d0517', main: '#ff8c38', bright: '#ffe8c8', sub: '#a855f7' },
  'sham-el-nessim': { bg1: '#122e23', bg2: '#081711', main: '#f48fb1', bright: '#fff0f6', sub: '#fde047' },
  summer:           { bg1: '#092836', bg2: '#04131a', main: '#38d9e6', bright: '#e6fdff', sub: '#fbbf24' },
  neon:             { bg1: '#16092e', bg2: '#070412', main: '#22f0ff', bright: '#e8feff', sub: '#f447b6' }
});

export const CARD_BACK_REWARDS = Object.freeze([
  Object.freeze({ id: 'bola-logo', name: 'شعار البولة الأصلي', subtitle: 'الضهر الافتراضي المرسوم بلوجو البولة', unlockTrophy: null, minEarned: 0, tierLabel: 'أساسي', titleReward: '' }),
  Object.freeze({ id: 'daily-gold', name: 'تاج التحدي اليومي', subtitle: 'يُفتح مع ذهبية بطل التحدي اليومي (٥٠ فوز يومي)', unlockTrophy: 'daily', minEarned: 3, tierLabel: 'ذهبي', titleReward: 'أسطورة التحدي اليومي' }),
  Object.freeze({ id: 'king-throne', name: 'عرش الكينج الملكي', subtitle: 'يُفتح مع ذهبية King Streak (١٠٠ كينج)', unlockTrophy: 'king', minEarned: 3, tierLabel: 'ذهبي', titleReward: 'إمبراطور الترابيزة' }),
  Object.freeze({ id: 'trick-sniper', name: 'قناص الـ Only Win', subtitle: 'يُفتح مع ذهبية Trick Master (١٠٠ Only Win)', unlockTrophy: 'trick', minEarned: 3, tierLabel: 'ذهبي', titleReward: 'قناص اللمّات الذهبي' }),
  Object.freeze({ id: 'super-nova', name: 'انفجار السوبر', subtitle: 'يُفتح مع ذهبية Super Call (١٠٠ سوبر ناجح)', unlockTrophy: 'wins-super', minEarned: 3, tierLabel: 'ذهبي', titleReward: 'قيصر السوبر' }),
  Object.freeze({ id: 'dash-phantom', name: 'شبح الداش الذهبي', subtitle: 'يُفتح مع ذهبية Dash Call (١٠٠ داش ناجح)', unlockTrophy: 'wins-dash', minEarned: 3, tierLabel: 'ذهبي', titleReward: 'شبح الداش' }),
  Object.freeze({ id: 'comeback-phoenix', name: 'عنقاء الريمونتادا', subtitle: 'يُفتح مع ذهبية Comeback King (١٠ ريمونتادا)', unlockTrophy: 'comeback', minEarned: 3, tierLabel: 'ذهبي', titleReward: 'سلطان الريمونتادا' }),
  Object.freeze({ id: 'flawless-diamond', name: 'ماسة الـ ١٩ البلاتينية', subtitle: 'يُفتح مع بلاتينية Flawless Bula (١٩/١٩ في بولة)', unlockTrophy: 'flawless', minEarned: 1, tierLabel: 'بلاتيني', titleReward: 'البولة الكاملة (١٩/١٩)' }),
  Object.freeze({ id: 'legendary-obsidian', name: 'خاتم الأساطير البلاتيني', subtitle: 'يُفتح مع بلاتينية Legendary Player', unlockTrophy: 'legendary', minEarned: 1, tierLabel: 'بلاتيني', titleReward: 'أسطورة البولة الخالدة' })
]);

export const TROPHY_TITLE_REWARDS = Object.freeze([
  Object.freeze({ trophyId: 'daily', minEarned: 3, tier: 'ذهبي', title: 'أسطورة التحدي اليومي' }),
  Object.freeze({ trophyId: 'king', minEarned: 3, tier: 'ذهبي', title: 'إمبراطور الترابيزة' }),
  Object.freeze({ trophyId: 'comeback', minEarned: 3, tier: 'ذهبي', title: 'سلطان الريمونتادا' }),
  Object.freeze({ trophyId: 'perfect', minEarned: 3, tier: 'ذهبي', title: 'سلسلة العشرة الذهبية' }),
  Object.freeze({ trophyId: 'allRounder', minEarned: 3, tier: 'ذهبي', title: 'جوكر الكولات السبعة' }),
  Object.freeze({ trophyId: 'trick', minEarned: 3, tier: 'ذهبي', title: 'قناص اللمّات الذهبي' }),
  Object.freeze({ trophyId: 'colors', minEarned: 3, tier: 'ذهبي', title: 'حاكم الألوان الخمسة' }),
  Object.freeze({ trophyId: 'wins-super', minEarned: 3, tier: 'ذهبي', title: 'قيصر السوبر' }),
  Object.freeze({ trophyId: 'wins-dash', minEarned: 3, tier: 'ذهبي', title: 'شبح الداش' }),
  Object.freeze({ trophyId: 'wins-risk', minEarned: 3, tier: 'ذهبي', title: 'قلب الأسد (Risk)' }),
  Object.freeze({ trophyId: 'wins-change', minEarned: 3, tier: 'ذهبي', title: 'مهندس الـ Change' }),
  Object.freeze({ trophyId: 'flawless', minEarned: 1, tier: 'بلاتيني', title: 'البولة الكاملة (١٩/١٩)' }),
  Object.freeze({ trophyId: 'legendary', minEarned: 1, tier: 'بلاتيني', title: 'أسطورة البولة الخالدة' })
]);

export function unlockedCardBacksForReport(trophyReport) {
  const byId = new Map((trophyReport?.trophies || []).map(t => [t.id, t.earned || 0]));
  return CARD_BACK_REWARDS.map(item => ({
    ...item,
    unlocked: !item.unlockTrophy || (byId.get(item.unlockTrophy) || 0) >= item.minEarned
  }));
}

export function unlockedTrophyTitlesForReport(trophyReport) {
  const byId = new Map((trophyReport?.trophies || []).map(t => [t.id, t.earned || 0]));
  return TROPHY_TITLE_REWARDS.filter(r => (byId.get(r.trophyId) || 0) >= r.minEarned);
}

export function activeCardBackIdForAccount(acc, trophyReport) {
  const picked = acc?.cardBack || 'bola-logo';
  if (picked === 'bola-logo') return 'bola-logo';
  const list = unlockedCardBacksForReport(trophyReport);
  return list.some(x => x.id === picked && x.unlocked) ? picked : 'bola-logo';
}

const backPalettes = Object.freeze({
  'daily-gold':         { bg1: '#2b1a04', bg2: '#120a02', main: '#facc15', bright: '#fef9c3', sub: '#f59e0b', badge: '50 WIN' },
  'king-throne':        { bg1: '#291507', bg2: '#0f0702', main: '#fbbf24', bright: '#fffbeb', sub: '#dc2626', badge: 'KING' },
  'trick-sniper':       { bg1: '#08291e', bg2: '#03120d', main: '#34d399', bright: '#ecfdf5', sub: '#fbbf24', badge: 'ONLY' },
  'super-nova':         { bg1: '#2e0b22', bg2: '#12030d', main: '#f472b6', bright: '#fdf2f8', sub: '#f59e0b', badge: 'SUPER' },
  'dash-phantom':       { bg1: '#1a1636', bg2: '#090717', main: '#a78bfa', bright: '#f5f3ff', sub: '#38bdf8', badge: 'DASH' },
  'comeback-phoenix':   { bg1: '#301107', bg2: '#120502', main: '#fb923c', bright: '#fff7ed', sub: '#facc15', badge: 'RISE' },
  'flawless-diamond':   { bg1: '#0d2638', bg2: '#05101a', main: '#bae6fd', bright: '#ffffff', sub: '#38bdf8', badge: '19/19' },
  'legendary-obsidian': { bg1: '#171226', bg2: '#06040d', main: '#e2e8f0', bright: '#ffffff', sub: '#facc15', badge: 'LEGEND' }
});

export function renderBolaCardBackSvg(backId = 'bola-logo', cls = 'bola-card-back-svg', uidSeed = '0') {
  const themeId = getTheme(readPrefs().theme).id;
  const pal = (backId && backId !== 'bola-logo' && backPalettes[backId])
    ? backPalettes[backId]
    : (themeBackAccents[themeId] || themeBackAccents.standard);
  const uid = String(backId || 'bola').replace(/[^a-z0-9-]/gi, '') + '-' + String(uidSeed || '0').replace(/[^a-z0-9-]/gi, '');
  const isPlatinum = backId === 'flawless-diamond' || backId === 'legendary-obsidian';

  let centerCrest = '';
  if (isPlatinum) {
    centerCrest =
      '<polygon points="60,26 88,90 60,154 32,90" fill="none" stroke="' + pal.bright + '" stroke-width="2.2" opacity="0.88"/>' +
      '<polygon points="60,38 80,90 60,142 40,90" fill="' + pal.main + '" fill-opacity="0.16" stroke="' + pal.sub + '" stroke-width="1.4"/>';
  } else if (backId && backId !== 'bola-logo') {
    centerCrest =
      '<circle cx="60" cy="90" r="36" fill="' + pal.main + '" fill-opacity="0.12" stroke="' + pal.main + '" stroke-width="1.8"/>' +
      '<circle cx="60" cy="90" r="29" fill="none" stroke="' + pal.sub + '" stroke-width="1.1" stroke-dasharray="4 3"/>';
  } else {
    centerCrest =
      '<circle cx="60" cy="90" r="35" fill="' + pal.main + '" fill-opacity="0.12" stroke="' + pal.main + '" stroke-width="1.7"/>' +
      '<circle cx="60" cy="90" r="29" fill="none" stroke="' + pal.sub + '" stroke-width="0.9" stroke-dasharray="3.5 2.5" opacity="0.8"/>' +
      '<g transform="translate(46,66) rotate(-18)">' +
        '<rect x="-8.5" y="-12.5" width="17" height="25" rx="2.5" fill="#fbf4e4" stroke="' + pal.main + '" stroke-width="1.2"/>' +
        '<path d="M0 -4.5 C-2.8 -1 -5.5 1 -5.5 3.8 C-5.5 5.6 -3.6 6.5 -1.8 5.6 L-2.8 8.5 L2.8 8.5 L1.8 5.6 C3.6 6.5 5.5 5.6 5.5 3.8 C5.5 1 2.8 -1 0 -4.5Z" fill="#12181f"/>' +
      '</g>' +
      '<g transform="translate(74,66) rotate(18)">' +
        '<rect x="-8.5" y="-12.5" width="17" height="25" rx="2.5" fill="#fbf4e4" stroke="' + pal.main + '" stroke-width="1.2"/>' +
        '<polygon points="0,-5.5 5,0 0,5.5 -5,0" fill="#d93848"/>' +
      '</g>';
  }

  const badgePill = pal.badge
    ? '<rect x="35" y="114" width="50" height="15" rx="7.5" fill="' + pal.bg2 + '" stroke="' + pal.main + '" stroke-width="1.1"/>' +
      '<text x="60" y="124.5" text-anchor="middle" font-family="Arial,sans-serif" font-weight="900" font-size="8" letter-spacing="0.6" fill="' + pal.bright + '">' + pal.badge + '</text>'
    : '';

  return '<svg aria-hidden="true" class="' + cls + '" viewBox="0 0 120 180" preserveAspectRatio="xMidYMid slice">' +
    '<defs>' +
      '<radialGradient id="cbBg-' + uid + '" cx="50%" cy="45%" r="72%">' +
        '<stop offset="0%" stop-color="' + pal.bg1 + '"/>' +
        '<stop offset="100%" stop-color="' + pal.bg2 + '"/>' +
      '</radialGradient>' +
      '<pattern id="cbGrid-' + uid + '" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">' +
        '<rect width="16" height="16" fill="none"/>' +
        '<path d="M0 8 H16 M8 0 V16" stroke="' + pal.main + '" stroke-width="0.75" stroke-opacity="0.17"/>' +
        '<circle cx="8" cy="8" r="1.3" fill="' + pal.sub + '" fill-opacity="0.3"/>' +
      '</pattern>' +
    '</defs>' +
    '<rect width="120" height="180" rx="10" fill="url(#cbBg-' + uid + ')"/>' +
    '<rect x="6" y="6" width="108" height="168" rx="7" fill="url(#cbGrid-' + uid + ')" stroke="' + pal.main + '" stroke-width="1.8" stroke-opacity="0.82"/>' +
    '<rect x="11" y="11" width="98" height="158" rx="5" fill="none" stroke="' + pal.sub + '" stroke-width="0.9" stroke-opacity="0.65" stroke-dasharray="3 2.5"/>' +
    '<text x="19" y="25" text-anchor="middle" font-size="11" font-family="Georgia,serif" fill="' + pal.main + '" opacity="0.88">♠</text>' +
    '<text x="101" y="25" text-anchor="middle" font-size="11" font-family="Georgia,serif" fill="' + pal.sub + '" opacity="0.88">♥</text>' +
    '<text x="19" y="162" text-anchor="middle" font-size="11" font-family="Georgia,serif" fill="' + pal.sub + '" opacity="0.88">♦</text>' +
    '<text x="101" y="162" text-anchor="middle" font-size="11" font-family="Georgia,serif" fill="' + pal.main + '" opacity="0.88">♣</text>' +
    centerCrest +
    '<g transform="translate(60,98) rotate(-7)">' +
      '<text x="1.6" y="2.2" text-anchor="middle" font-family="Cairo,Tahoma,Arial,sans-serif" font-weight="900" font-size="25" fill="#000000" opacity="0.65">البولة</text>' +
      '<text x="0" y="0" text-anchor="middle" font-family="Cairo,Tahoma,Arial,sans-serif" font-weight="900" font-size="25" fill="' + pal.bright + '" stroke="' + pal.main + '" stroke-width="0.8">البولة</text>' +
    '</g>' +
    badgePill +
  '</svg>';
}
