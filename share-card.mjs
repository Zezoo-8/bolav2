import { players, idMap, hasGuest, isFillerSeat, gameSeasons, seasonTitle, totals, scoreTimeline, placementNames, findOnlyOutcome, isSaeeda, recordedCallTypes, fmt, signed } from './game.mjs?v=91';
import { roundStatistics } from './round-stats.mjs?v=91';
import { titleCount } from './championship.mjs?v=91';
import { getTheme, readPrefs } from './prefs.mjs?v=91';
import { iconPaths } from './icons.mjs?v=91';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function themeColors() {
  const cs = getComputedStyle(document.documentElement);
  const v = (name, fb) => cs.getPropertyValue(name).trim() || fb;
  const theme = getTheme(readPrefs().theme);
  return {
    theme,
    bg: v('--bg', '#081016'),
    surface: v('--surface', '#0f1921'),
    soft: v('--soft', '#16242f'),
    border: v('--border', '#253a48'),
    type: v('--type', '#f2f7fb'),
    muted: v('--muted', '#aac0cf'),
    accent: v('--gold', '#7dd3fc'),
    accentBright: v('--gold-bright', '#bae6fd'),
    accentSoft: v('--gold-soft', '#d9f2ff'),
    accentBg: v('--gold-bg', '#112331'),
    accentBorder: v('--gold-border', '#387194')
  };
}

function drawBackdrop(ctx, W, H, c) {
  const bg = ctx.createRadialGradient(W * 0.5, H * 0.08, 40, W * 0.5, H * 0.45, H * 0.9);
  bg.addColorStop(0, c.accentBg);
  bg.addColorStop(0.55, c.surface);
  bg.addColorStop(1, c.bg);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle decorative glow orbs
  const orb = ctx.createRadialGradient(W * 0.14, H * 0.14, 10, W * 0.14, H * 0.14, 340);
  orb.addColorStop(0, c.accent + '28');
  orb.addColorStop(1, 'transparent');
  ctx.fillStyle = orb;
  ctx.fillRect(0, 0, W, H);

  const orb2 = ctx.createRadialGradient(W * 0.88, H * 0.86, 10, W * 0.88, H * 0.86, 360);
  orb2.addColorStop(0, c.accent + '22');
  orb2.addColorStop(1, 'transparent');
  ctx.fillStyle = orb2;
  ctx.fillRect(0, 0, W, H);

  // Outer card frame
  roundRect(ctx, 32, 32, W - 64, H - 64, 28);
  ctx.strokeStyle = c.accentBorder;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Inner top sheen
  roundRect(ctx, 44, 44, W - 88, H - 88, 22);
  ctx.strokeStyle = c.accent + '22';
  ctx.lineWidth = 1;
  ctx.stroke();
}

function drawCanvasVecIcon(ctx, name, cx, cy, size, color, strokeW = 2.1) {
  const paths = iconPaths[name] || iconPaths.sparkle;
  ctx.save();
  ctx.translate(cx - size / 2, cy - size / 2);
  ctx.scale(size / 24, size / 24);
  ctx.strokeStyle = color;
  ctx.lineWidth = strokeW;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const d of paths) ctx.stroke(new Path2D(d));
  ctx.restore();
}

function drawRankEmblem(ctx, place, cx, cy) {
  const colors = [
    { bg: '#422006', ring: '#facc15', fg: '#fef08a' },
    { bg: '#1e293b', ring: '#cbd5e1', fg: '#f8fafc' },
    { bg: '#431407', ring: '#d97706', fg: '#fed7aa' },
    { bg: '#3b0a12', ring: '#ef4444', fg: '#fecaca' }
  ];
  const st = colors[place] || colors[2];
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, 24, 0, Math.PI * 2);
  ctx.fillStyle = st.bg;
  ctx.fill();
  ctx.lineWidth = 2.4;
  ctx.strokeStyle = st.ring;
  ctx.stroke();
  if (place === 0) {
    drawCanvasVecIcon(ctx, 'crown', cx, cy, 24, st.fg, 2.2);
  } else if (place === 3) {
    drawCanvasVecIcon(ctx, 'skull', cx, cy, 23, st.fg, 2.1);
  } else {
    ctx.fillStyle = st.fg;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '900 24px Cairo, Tahoma, Arial, sans-serif';
    ctx.fillText(fmt(place + 1), cx, cy + 1);
  }
  ctx.restore();
}

function drawFooter(ctx, W, H, c) {
  ctx.save();
  ctx.direction = 'rtl';
  ctx.textAlign = 'center';
  ctx.fillStyle = c.muted;
  ctx.font = '600 22px Cairo, Tahoma, Arial, sans-serif';
  ctx.fillText('البولة · دوري استميشان', W / 2, H - 66);
  ctx.restore();
}

async function canvasToResult(canvas, textSummary, filename) {
  const dataUrl = canvas.toDataURL('image/png');
  const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
  return { dataUrl, blob, textSummary, filename };
}

function gameHighlights(game, playerName) {
  const rounds = game.rounds || [];
  const seats = game.seats || game.finalOrder || [];
  if (!rounds.length || !seats.length) return [];
  const out = [];
  let bestRound = null, maxWins = -1, winLeaders = [], superCalls = {}, dashWins = {}, onlyWins = {}, riskCount = {};
  const winsMap = Object.fromEntries(seats.map(id => [id, 0]));
  for (const [idx, r] of rounds.entries()) {
    if (isSaeeda(seats, r)) continue;
    const only = r.onlyOutcome ?? findOnlyOutcome(seats, r.results);
    for (const id of seats) {
      const res = r.results?.[id];
      if (!res) continue;
      if (res.outcome === 'win') {
        winsMap[id]++;
        if (!bestRound || res.delta > bestRound.delta) bestRound = { id, delta: res.delta, num: idx + 1 };
      }
      const types = recordedCallTypes(r, id);
      if (types.includes('super')) superCalls[id] = (superCalls[id] || 0) + (res.outcome === 'win' ? 1 : 0);
      if (types.includes('dash') && res.outcome === 'win') dashWins[id] = (dashWins[id] || 0) + 1;
      if (types.includes('risk')) riskCount[id] = (riskCount[id] || 0) + 1;
      if (only?.type === 'onlyWin' && only.playerId === id) onlyWins[id] = (onlyWins[id] || 0) + 1;
    }
  }
  for (const id of seats) {
    if (winsMap[id] > maxWins) { maxWins = winsMap[id]; winLeaders = [id]; }
    else if (winsMap[id] === maxWins) winLeaders.push(id);
  }
  if (bestRound && bestRound.delta > 0) {
    out.push({ icon: 'bolt', label: 'أعلى راوند', value: playerName(bestRound.id) + ' (' + signed(bestRound.delta) + ' · ر' + fmt(bestRound.num) + ')' });
  }
  if (maxWins > 0) {
    out.push({ icon: 'flame', label: 'أكتر راوندات كسبانة', value: winLeaders.map(playerName).join(' و') + ' (' + fmt(maxWins) + ')' });
  }
  const topMap = m => {
    const e = Object.entries(m).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
    return e.length ? e[0] : null;
  };
  const topSuper = topMap(superCalls), topDash = topMap(dashWins), topOnly = topMap(onlyWins), topRisk = topMap(riskCount);
  if (topSuper) out.push({ icon: 'rocket', label: 'ملك السوبر', value: playerName(topSuper[0]) + ' (' + fmt(topSuper[1]) + ' ناجح)' });
  if (topOnly && out.length < 4) out.push({ icon: 'target', label: 'قناص Only Win', value: playerName(topOnly[0]) + ' (' + fmt(topOnly[1]) + ')' });
  if (topDash && out.length < 4) out.push({ icon: 'shades', label: 'ملك الداش', value: playerName(topDash[0]) + ' (' + fmt(topDash[1]) + ')' });
  if (topRisk && out.length < 4) out.push({ icon: 'dice', label: 'أكتر ريسكات', value: playerName(topRisk[0]) + ' (' + fmt(topRisk[1]) + ')' });
  return out.slice(0, 4);
}

export async function renderGameShareCard(game, state, { playerName, dateText, durationText }) {
  try { await document.fonts?.ready; } catch {}
  const W = 1080, H = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');
  const c = themeColors();
  drawBackdrop(ctx, W, H, c);

  ctx.direction = 'rtl';
  ctx.textBaseline = 'middle';

  // Header pill & title
  const gSeasons = gameSeasons(game);
  const scopeLabel = hasGuest(game) ? 'بُولة ودّية مع ضيف'
    : game.exhibition ? 'بُولة ودّية'
    : gSeasons.map(n => seasonTitle(n, state)).join(' + ');
  const subParts = [
    scopeLabel,
    game.finishedAt ? dateText(game.finishedAt) : '',
    game.rounds?.length ? fmt(game.rounds.length) + ' راوند' : '',
    durationText || ''
  ].filter(Boolean).join('  ·  ');

  ctx.textAlign = 'center';
  roundRect(ctx, W / 2 - 190, 74, 380, 48, 24);
  ctx.fillStyle = c.accentBg;
  ctx.fill();
  ctx.strokeStyle = c.accentBorder;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = c.accentBright;
  ctx.font = '700 24px Cairo, Tahoma, Arial, sans-serif';
  drawCanvasVecIcon(ctx, c.theme.iconName || 'cards', W / 2 + 132, 99, 22, c.accentBright, 2);
  ctx.fillText('ملخّص القعدة  ·  البولة', W / 2 - 12, 99);

  ctx.fillStyle = c.type;
  ctx.font = '800 50px Cairo, Tahoma, Arial, sans-serif';
  const order = game.finalOrder || game.seats;
  ctx.fillText(playerName(order[0]) + ' · كينج القعدة', W / 2, 174);

  ctx.fillStyle = c.muted;
  ctx.font = '600 24px Cairo, Tahoma, Arial, sans-serif';
  ctx.fillText(subParts, W / 2, 226);

  // 4-Player Standings Cards
  const sums = game.rounds?.length ? totals(game) : null;
  let y = 278;
  for (let i = 0; i < order.length; i++) {
    const id = order[i];
    const isKing = i === 0;
    const filler = isFillerSeat(game, id);
    const cardH = isKing ? 104 : 92;
    roundRect(ctx, 76, y, W - 152, cardH, 18);
    ctx.fillStyle = isKing ? c.accentBg : c.soft;
    ctx.fill();
    ctx.strokeStyle = isKing ? c.accent : c.border;
    ctx.lineWidth = isKing ? 2.5 : 1.5;
    ctx.stroke();

    // Custom Vector Rank Emblem on right (RTL)
    drawRankEmblem(ctx, i, W - 124, y + cardH / 2);

    // Player Name & Placement
    ctx.textAlign = 'right';
    ctx.fillStyle = isKing ? c.accentBright : c.type;
    ctx.font = (isKing ? '800 34px' : '700 30px') + ' Cairo, Tahoma, Arial, sans-serif';
    ctx.fillText(playerName(id), W - 172, y + cardH * 0.38);

    const alias = idMap[id]?.alias ? ' · ' + idMap[id].alias : '';
    const awardTag = hasGuest(game) || game.exhibition ? 'ودّية'
      : filler ? 'كمالة عدد'
      : signed(game.leagueRules?.awards?.[i] ?? [3, 1, 0, -1][i]) + ' دوري';
    ctx.fillStyle = c.muted;
    ctx.font = '600 21px Cairo, Tahoma, Arial, sans-serif';
    ctx.fillText(placementNames[i] + alias + '  ·  ' + awardTag, W - 172, y + cardH * 0.72);

    // Score on left
    ctx.textAlign = 'left';
    ctx.fillStyle = isKing ? c.accentBright : c.accentSoft;
    ctx.font = '800 40px Cairo, Tahoma, Arial, sans-serif';
    ctx.fillText(sums ? fmt(sums[id]) : '—', 112, y + cardH / 2);

    y += cardH + 14;
  }

  // Highlights ("أوسمة القعدة")
  const awards = gameHighlights(game, playerName);
  if (awards.length) {
    y += 14;
    ctx.textAlign = 'right';
    ctx.fillStyle = c.accentBright;
    ctx.font = '800 26px Cairo, Tahoma, Arial, sans-serif';
    ctx.fillText('أوسمة القعدة', W - 82, y);
    y += 26;
    const cols = 2, gap = 16, boxW = (W - 152 - gap) / cols, boxH = 88;
    awards.forEach((item, idx) => {
      const col = idx % 2, row = Math.floor(idx / 2);
      const bx = W - 76 - (col + 1) * boxW - col * gap;
      const by = y + row * (boxH + 14);
      roundRect(ctx, bx, by, boxW, boxH, 14);
      ctx.fillStyle = c.soft;
      ctx.fill();
      ctx.strokeStyle = c.border;
      ctx.lineWidth = 1.2;
      ctx.stroke();

      drawCanvasVecIcon(ctx, item.icon, bx + boxW - 28, by + 29, 20, c.accentBright, 2);
      ctx.textAlign = 'right';
      ctx.fillStyle = c.muted;
      ctx.font = '600 20px Cairo, Tahoma, Arial, sans-serif';
      ctx.fillText(item.label, bx + boxW - 46, by + 29);

      ctx.fillStyle = c.type;
      ctx.font = '700 23px Cairo, Tahoma, Arial, sans-serif';
      ctx.fillText(item.value, bx + boxW - 20, by + 61);
    });
    y += Math.ceil(awards.length / 2) * (boxH + 14) + 8;
  }

  // Mini Score Progression Chart
  if (game.rounds?.length >= 2 && game.seats?.length === 4) {
    const timeline = scoreTimeline(game);
    const chartH = Math.max(170, Math.min(245, H - y - 130));
    if (chartH >= 150) {
      const cx = 76, cw = W - 152, cy = y + 10;
      roundRect(ctx, cx, cy, cw, chartH, 16);
      ctx.fillStyle = c.soft;
      ctx.fill();
      ctx.strokeStyle = c.border;
      ctx.lineWidth = 1.2;
      ctx.stroke();

      const lineColors = [c.accentBright, '#4cd48c', '#f472b6', '#c084fc'];
      const series = order.map(id => [0, ...timeline.filter(r => r.scores).map(r => r.scores[id].total)]);
      let lo = 0, hi = 10;
      for (const s of series) for (const v of s) { lo = Math.min(lo, v); hi = Math.max(hi, v); }
      if (hi === lo) hi = lo + 10;

      const padL = 34, padR = 34, padT = 44, padB = 24;
      const plotW = cw - padL - padR, plotH = chartH - padT - padB;
      const gx = i => cx + padL + (plotW * i) / Math.max(1, series[0].length - 1);
      const gy = val => cy + padT + plotH * (1 - (val - lo) / (hi - lo));

      // Zero line
      if (lo < 0 && hi > 0) {
        ctx.strokeStyle = c.border;
        ctx.setLineDash([6, 6]);
        ctx.beginPath(); ctx.moveTo(cx + padL, gy(0)); ctx.lineTo(cx + cw - padR, gy(0)); ctx.stroke();
        ctx.setLineDash([]);
      }

      // Legend along top of chart
      ctx.font = '700 18px Cairo, Tahoma, Arial, sans-serif';
      ctx.textAlign = 'right';
      let lx = cx + cw - 22;
      order.forEach((id, idx) => {
        const lbl = playerName(id).split(' ')[0];
        ctx.fillStyle = lineColors[idx];
        ctx.fillRect(lx - 14, cy + 16, 14, 6);
        ctx.fillStyle = c.muted;
        ctx.fillText(lbl, lx - 22, cy + 20);
        lx -= ctx.measureText(lbl).width + 52;
      });

      series.forEach((vals, idx) => {
        ctx.strokeStyle = lineColors[idx];
        ctx.lineWidth = idx === 0 ? 4 : 2.6;
        ctx.lineJoin = 'round';
        ctx.beginPath();
        vals.forEach((v, j) => j === 0 ? ctx.moveTo(gx(j), gy(v)) : ctx.lineTo(gx(j), gy(v)));
        ctx.stroke();
        const lastX = gx(vals.length - 1), lastY = gy(vals[vals.length - 1]);
        ctx.fillStyle = lineColors[idx];
        ctx.beginPath(); ctx.arc(lastX, lastY, idx === 0 ? 6 : 4.5, 0, Math.PI * 2); ctx.fill();
      });
    }
  }

  drawFooter(ctx, W, H, c);

  const textLines = [
    '*ملخّص قعدة البولة* (' + scopeLabel + ')',
    ...order.map((id, i) => fmt(i + 1) + '. ' + playerName(id) + ' (' + placementNames[i] + ')' + (sums ? ': ' + fmt(sums[id]) : '')),
    ...(awards.length ? ['', ...awards.map(a => '• ' + a.label + ': ' + a.value)] : [])
  ];
  return canvasToResult(canvas, textLines.join('\n'), 'El-Bola-Game-Summary.png');
}

export async function renderSeasonShareCard(season, rows, state, { playerName, dateText, games }) {
  try { await document.fonts?.ready; } catch {}
  const W = 1080, H = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');
  const c = themeColors();
  drawBackdrop(ctx, W, H, c);

  ctx.direction = 'rtl';
  ctx.textBaseline = 'middle';

  const sGames = games.filter(g => !hasGuest(g) && !g.exhibition && gameSeasons(g).includes(season.number));
  const champId = season.winner || rows[0]?.id;
  const champRow = rows.find(r => r.id === champId) || rows[0];
  const stars = Math.max(1, titleCount(state, champId));

  // Pill
  ctx.textAlign = 'center';
  roundRect(ctx, W / 2 - 210, 68, 420, 48, 24);
  ctx.fillStyle = c.accentBg;
  ctx.fill();
  ctx.strokeStyle = c.accentBorder;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = c.accentBright;
  ctx.font = '700 24px Cairo, Tahoma, Arial, sans-serif';
  ctx.fillText('ملخّص ' + seasonTitle(season, state) + '  ·  البولة', W / 2, 93);

  // Champion Banner
  roundRect(ctx, 76, 138, W - 152, 224, 22);
  const grad = ctx.createLinearGradient(76, 138, W - 76, 362);
  grad.addColorStop(0, c.accentBg);
  grad.addColorStop(0.5, c.soft);
  grad.addColorStop(1, c.accentBg);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = c.accent;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.fillStyle = '#ffd877';
  ctx.font = '700 40px Cairo, Tahoma, Arial, sans-serif';
  ctx.fillText('★'.repeat(stars), W / 2, 184);

  ctx.fillStyle = c.accentBright;
  ctx.font = '900 54px Cairo, Tahoma, Arial, sans-serif';
  drawCanvasVecIcon(ctx, 'crown', W / 2, 154, 28, '#ffd877', 2.2);
  ctx.fillText(playerName(champId), W / 2, 246);

  ctx.fillStyle = c.type;
  ctx.font = '700 25px Cairo, Tahoma, Arial, sans-serif';
  const champMeta = [
    'بطل ' + seasonTitle(season, state),
    fmt(champRow.points) + ' نقطة',
    fmt(champRow.games) + ' بولة',
    fmt(champRow.kings ?? champRow.finishes?.[0] ?? 0) + ' كينج'
  ].join('  ·  ');
  ctx.fillText(champMeta, W / 2, 304);

  ctx.fillStyle = c.muted;
  ctx.font = '600 20px Cairo, Tahoma, Arial, sans-serif';
  ctx.fillText(fmt(sGames.length) + ' بولة في الموسم' + (season.wonAt ? '  ·  ' + dateText(season.wonAt) : ''), W / 2, 340);

  // Standings Table (all 6 players)
  let y = 402;
  ctx.textAlign = 'right';
  ctx.fillStyle = c.accentBright;
  ctx.font = '800 26px Cairo, Tahoma, Arial, sans-serif';
  ctx.fillText('الترتيب النهائي', W - 82, y);
  y += 28;

  const tableH = 54 + rows.length * 68;
  roundRect(ctx, 76, y, W - 152, tableH, 16);
  ctx.fillStyle = c.soft;
  ctx.fill();
  ctx.strokeStyle = c.border;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Header row
  ctx.fillStyle = c.muted;
  ctx.font = '700 20px Cairo, Tahoma, Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('#', W - 116, y + 28);
  ctx.textAlign = 'right';
  ctx.fillText('اللاعب', W - 158, y + 28);
  ctx.textAlign = 'center';
  ctx.fillText('بولات', 440, y + 28);
  ctx.fillText('كينج', 330, y + 28);
  ctx.fillText('كوز', 225, y + 28);
  ctx.fillText('النقط', 128, y + 28);

  rows.forEach((row, i) => {
    const ry = y + 54 + i * 68;
    if (i === 0) {
      ctx.fillStyle = c.accent + '1a';
      ctx.fillRect(78, ry, W - 156, 68);
    }
    ctx.strokeStyle = c.border;
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(78, ry); ctx.lineTo(W - 78, ry); ctx.stroke();

    const mid = ry + 34;
    ctx.textAlign = 'center';
    ctx.fillStyle = i === 0 ? c.accentBright : c.muted;
    ctx.font = '800 24px Cairo, Tahoma, Arial, sans-serif';
    ctx.fillText(fmt(row.rank ?? (i + 1)), W - 116, mid);

    ctx.textAlign = 'right';
    ctx.fillStyle = i === 0 ? c.accentBright : c.type;
    ctx.font = (i === 0 ? '800 26px' : '700 24px') + ' Cairo, Tahoma, Arial, sans-serif';
    ctx.fillText(playerName(row.id), W - 158, mid);

    ctx.textAlign = 'center';
    ctx.fillStyle = c.muted;
    ctx.font = '700 23px Cairo, Tahoma, Arial, sans-serif';
    ctx.fillText(fmt(row.games), 440, mid);
    ctx.fillText(fmt(row.kings ?? row.finishes?.[0] ?? 0), 330, mid);
    ctx.fillText(fmt(row.finishes?.[3] ?? 0), 225, mid);

    ctx.fillStyle = i === 0 ? c.accentBright : c.accentSoft;
    ctx.font = '800 28px Cairo, Tahoma, Arial, sans-serif';
    ctx.fillText(fmt(row.points), 128, mid);
  });

  // Season Awards
  y += tableH + 34;
  const stats = roundStatistics(sGames, { league: true });
  const awards = [];
  const topKings = [...rows].sort((a, b) => (b.kings ?? b.finishes[0]) - (a.kings ?? a.finishes[0]))[0];
  if (topKings && (topKings.kings ?? topKings.finishes[0]) > 0) {
    awards.push({ icon: 'crown', label: 'ملك الكينجات', value: playerName(topKings.id) + ' (' + fmt(topKings.kings ?? topKings.finishes[0]) + ')' });
  }
  const bestWinRate = stats.rows
    .filter(r => r.wins + r.losses >= 10)
    .sort((a, b) => (b.wins / (b.wins + b.losses)) - (a.wins / (a.wins + a.losses)))[0];
  if (bestWinRate) {
    const pct = Math.round(bestWinRate.wins / (bestWinRate.wins + bestWinRate.losses) * 100);
    awards.push({ icon: 'target', label: 'أعلى نسبة كسب راوندات', value: playerName(bestWinRate.id) + ' (' + fmt(pct) + '٪)' });
  }
  const topSuper = [...stats.rows].sort((a, b) => b.winsByRole.super - a.winsByRole.super)[0];
  if (topSuper && topSuper.winsByRole.super > 0) {
    awards.push({ icon: 'rocket', label: 'ملك السوبر', value: playerName(topSuper.id) + ' (' + fmt(topSuper.winsByRole.super) + ' ناجح)' });
  }
  let topGame = null;
  for (const g of sGames) {
    if (!g.rounds?.length || !g.seats) continue;
    const t = totals(g);
    for (const id of g.seats) {
      if (isFillerSeat(g, id, season.number)) continue;
      if (!topGame || t[id] > topGame.score) topGame = { id, score: t[id] };
    }
  }
  if (topGame) {
    awards.push({ icon: 'bolt', label: 'أعلى سكور في بولة', value: playerName(topGame.id) + ' (' + fmt(topGame.score) + ')' });
  }
  const topKooz = [...rows].sort((a, b) => (b.finishes?.[3] ?? 0) - (a.finishes?.[3] ?? 0))[0];
  if (awards.length < 4 && topKooz && (topKooz.finishes?.[3] ?? 0) > 0) {
    awards.push({ icon: 'skull', label: 'أكتر كوز في الموسم', value: playerName(topKooz.id) + ' (' + fmt(topKooz.finishes[3]) + ')' });
  }

  if (awards.length) {
    ctx.textAlign = 'right';
    ctx.fillStyle = c.accentBright;
    ctx.font = '800 26px Cairo, Tahoma, Arial, sans-serif';
    ctx.fillText('جوايز الموسم', W - 82, y);
    y += 26;
    const gap = 16, boxW = (W - 152 - gap) / 2, boxH = 88;
    awards.slice(0, 4).forEach((item, idx) => {
      const col = idx % 2, row = Math.floor(idx / 2);
      const bx = W - 76 - (col + 1) * boxW - col * gap;
      const by = y + row * (boxH + 14);
      roundRect(ctx, bx, by, boxW, boxH, 14);
      ctx.fillStyle = c.soft;
      ctx.fill();
      ctx.strokeStyle = c.border;
      ctx.lineWidth = 1.2;
      ctx.stroke();

      drawCanvasVecIcon(ctx, item.icon, bx + boxW - 28, by + 29, 20, c.accentBright, 2);
      ctx.textAlign = 'right';
      ctx.fillStyle = c.muted;
      ctx.font = '600 20px Cairo, Tahoma, Arial, sans-serif';
      ctx.fillText(item.label, bx + boxW - 46, by + 29);

      ctx.fillStyle = c.type;
      ctx.font = '700 23px Cairo, Tahoma, Arial, sans-serif';
      ctx.fillText(item.value, bx + boxW - 20, by + 61);
    });
  }

  drawFooter(ctx, W, H, c);

  const textLines = [
    '*ملخّص ' + seasonTitle(season, state) + ' · البولة*',
    'البطل: *' + playerName(champId) + '* (' + fmt(champRow.points) + ' نقطة · ' + '★'.repeat(stars) + ')',
    '',
    ...rows.map((r, i) => fmt(r.rank ?? (i + 1)) + '. ' + playerName(r.id) + ' — ' + fmt(r.points) + ' ن (' + fmt(r.games) + ' بولة)'),
    ...(awards.length ? ['', ...awards.slice(0, 4).map(a => '• ' + a.label + ': ' + a.value)] : [])
  ];
  return canvasToResult(canvas, textLines.join('\n'), 'El-Bola-Season-' + season.number + '.png');
}
