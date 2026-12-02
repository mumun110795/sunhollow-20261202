// The HUD, one parchment-and-ink direction with the world: a top bar with
// the farm's name, the day, the whole season calendar (28 days, weather
// icons, today ringed), coins and the well; a bottom bar with the tools,
// the seed inventory and the harvest inventory; and the orders card.

import { PALETTE, SEASONS, DAYS_PER_SEASON } from './config.js';
import { CROPS, CROP_BY_ID } from './crops.js';
import { seasonOf } from './state.js';
import { roundRect } from './labels.js';

function panel(ctx, x, y, w, h, fill = 'rgba(253, 246, 224, 0.96)') {
  ctx.save();
  ctx.shadowColor = 'rgba(30, 20, 8, 0.3)';
  ctx.shadowBlur = 6;
  ctx.shadowOffsetY = 2;
  ctx.fillStyle = fill;
  roundRect(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#8a6a3a';
  ctx.lineWidth = 1.6;
  roundRect(ctx, x, y, w, h, 10);
  ctx.stroke();
}

export function weatherGlyph(ctx, kind, cx, cy, s = 1) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  if (kind === 'sun') {
    ctx.strokeStyle = '#e8a91c';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 4.6, Math.sin(a) * 4.6);
      ctx.lineTo(Math.cos(a) * 6.6, Math.sin(a) * 6.6);
      ctx.stroke();
    }
    ctx.fillStyle = '#ffd94d';
    ctx.beginPath(); ctx.arc(0, 0, 3.8, 0, Math.PI * 2); ctx.fill();
  } else if (kind === 'cloud') {
    ctx.fillStyle = '#b9c6cf';
    ctx.beginPath();
    ctx.ellipse(-2.4, 1, 4.6, 3, 0, 0, Math.PI * 2);
    ctx.ellipse(2.6, 0.6, 4, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = kind === 'storm' ? '#7d8896' : '#aebfcc';
    ctx.beginPath();
    ctx.ellipse(-2.4, -1, 4.8, 3.2, 0, 0, Math.PI * 2);
    ctx.ellipse(2.6, -1.4, 4.2, 3.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#57a7dd';
    ctx.lineWidth = 1.4;
    for (const dx of [-3.4, 0.4, 4]) {
      ctx.beginPath(); ctx.moveTo(dx, 3); ctx.lineTo(dx - 1.4, 6.4); ctx.stroke();
    }
    if (kind === 'storm') {
      ctx.fillStyle = '#ffd94d';
      ctx.beginPath();
      ctx.moveTo(1.4, 2.4); ctx.lineTo(-1.2, 6.6); ctx.lineTo(0.8, 6.6); ctx.lineTo(-0.8, 9.6); ctx.lineTo(3, 5.2); ctx.lineTo(1, 5.2);
      ctx.closePath(); ctx.fill();
    }
  }
  ctx.restore();
}

function coinIcon(ctx, x, y, r = 8) {
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c78f1f';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.fillStyle = '#c78f1f';
  ctx.font = `700 ${r + 1}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.fillText('c', x, y + r * 0.42);
  ctx.textAlign = 'left';
}

function dropIcon(ctx, x, y, s = 1) {
  ctx.fillStyle = PALETTE.water;
  ctx.beginPath();
  ctx.moveTo(x, y - 7 * s);
  ctx.quadraticCurveTo(x + 5.4 * s, y + 1, x + 4 * s, y + 4.4 * s);
  ctx.quadraticCurveTo(x, y + 8 * s, x - 4 * s, y + 4.4 * s);
  ctx.quadraticCurveTo(x - 5.4 * s, y + 1, x, y - 7 * s);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.beginPath(); ctx.arc(x - 1.6 * s, y + 2 * s, 1.4 * s, 0, Math.PI * 2); ctx.fill();
}

/** Top bar: name, day, season calendar, coins, well and can gauges. */
export function drawTopBar(ctx, state) {
  panel(ctx, 8, 6, 1264, 52);
  // Logo: a little sun over furrows + the name.
  ctx.fillStyle = '#e8a91c';
  ctx.beginPath(); ctx.arc(34, 26, 10, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = PALETTE.soil;
  ctx.fillRect(20, 26, 28, 3);
  ctx.fillRect(24, 31, 20, 3);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '700 21px Georgia, serif';
  ctx.fillText('SUNHOLLOW', 54, 39);
  // Day + season.
  const season = SEASONS[seasonOf(state.day)];
  ctx.font = '700 13px Georgia, serif';
  ctx.fillStyle = '#8a6a3a';
  ctx.fillText(`DAY ${state.day} OF 28`, 208, 27);
  ctx.fillStyle = PALETTE.ink;
  ctx.fillText(`${season.name} · DAY ${((state.day - 1) % DAYS_PER_SEASON) + 1} OF 7`, 208, 45);
  // The season calendar: 28 cells, weather glyphs, today ringed in gold.
  const calX = 400, calY = 13, cell = 15.5;
  for (let d = 1; d <= 28; d++) {
    const x = calX + (d - 1) * cell;
    const seasonBand = Math.floor((d - 1) / 7);
    ctx.fillStyle = ['#dff0c8', '#ffeec2', '#f6d9b8', '#dcebf5'][seasonBand];
    roundRect(ctx, x, calY, cell - 2.5, 32, 3);
    ctx.fill();
    if (d === state.day) {
      ctx.strokeStyle = '#d94f3d';
      ctx.lineWidth = 2.2;
      roundRect(ctx, x - 1, calY - 1, cell - 0.5, 34, 4);
      ctx.stroke();
    } else if (d < state.day) {
      ctx.fillStyle = 'rgba(90, 70, 40, 0.25)';
      roundRect(ctx, x, calY, cell - 2.5, 32, 3);
      ctx.fill();
    }
    weatherGlyph(ctx, state.forecast[d - 1], x + (cell - 2.5) / 2, calY + 11, 0.82);
    ctx.fillStyle = 'rgba(58, 42, 24, 0.75)';
    ctx.font = '700 8.5px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(d), x + (cell - 2.5) / 2, calY + 27);
    ctx.textAlign = 'left';
  }
  // Coins, well, can.
  coinIcon(ctx, 884, 24, 9);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '700 17px Georgia, serif';
  ctx.fillText(String(state.coins), 899, 30);
  ctx.font = '700 10px Georgia, serif';
  ctx.fillStyle = '#8a6a3a';
  ctx.fillText('COINS', 899, 44);
  dropIcon(ctx, 972, 22, 1.05);
  gauge(ctx, 986, 14, 118, 11, state.well / (state.upgrades.has('deepwell') ? 95 : 60), PALETTE.water);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '700 12px Georgia, serif';
  ctx.fillText(`WELL ${state.well} L`, 986, 40);
  ctx.fillStyle = '#3f7d4e';
  ctx.beginPath(); ctx.ellipse(1132, 21, 8, 6, 0, 0, Math.PI * 2); ctx.fill();
  gauge(ctx, 1146, 14, 118, 11, state.can / 10, '#3f7d4e');
  ctx.fillStyle = PALETTE.ink;
  ctx.fillText(`CAN ${state.can} L`, 1146, 40);
}

function gauge(ctx, x, y, w, h, frac, colour) {
  ctx.fillStyle = 'rgba(90, 70, 40, 0.22)';
  roundRect(ctx, x, y, w, h, 5);
  ctx.fill();
  if (frac > 0.02) {
    ctx.fillStyle = colour;
    roundRect(ctx, x + 1.5, y + 1.5, (w - 3) * Math.min(1, frac), h - 3, 4);
    ctx.fill();
  }
}

/** Bottom bar: tools, seed inventory, harvest inventory, sell and sleep. */
export function drawBottomBar(ctx, state) {
  panel(ctx, 8, 700, 1264, 92);
  const tools = [
    { id: 'seed', label: 'SEED', key: '1' },
    { id: 'can', label: 'CAN', key: '2' },
    { id: 'hand', label: 'HARVEST', key: '3' },
    { id: 'fork', label: 'HAY', key: '4' },
  ];
  tools.forEach((tool, i) => {
    const x = 20 + i * 62, y = 712;
    ctx.fillStyle = state.farmer.tool === tool.id ? '#f2b33d' : 'rgba(255,255,255,0.55)';
    roundRect(ctx, x, y, 54, 46, 8);
    ctx.fill();
    ctx.strokeStyle = '#8a6a3a';
    ctx.lineWidth = 1.4;
    roundRect(ctx, x, y, 54, 46, 8);
    ctx.stroke();
    ctx.fillStyle = PALETTE.ink;
    ctx.font = '700 10.5px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(tool.label, x + 27, y + 29);
    ctx.font = '700 9px Georgia, serif';
    ctx.fillStyle = '#8a6a3a';
    ctx.fillText(tool.key, x + 27, y + 12);
    ctx.fillText(toolIcon(tool.id), x + 27, y + 43);
    ctx.textAlign = 'left';
  });
  // Seed inventory: every crop, its count, the selected one ringed.
  ctx.fillStyle = '#8a6a3a';
  ctx.font = '700 10px Georgia, serif';
  ctx.fillText('SEED BAG — click a crop, then a bed', 282, 713);
  CROPS.forEach((crop, i) => {
    const x = 282 + i * 62, y = 718;
    ctx.fillStyle = state.selectedCrop === crop.id ? 'rgba(242, 179, 61, 0.5)' : 'rgba(255,255,255,0.5)';
    roundRect(ctx, x, y, 56, 52, 7);
    ctx.fill();
    if (state.selectedCrop === crop.id) {
      ctx.strokeStyle = '#d94f3d';
      ctx.lineWidth = 2;
      roundRect(ctx, x, y, 56, 52, 7);
      ctx.stroke();
    }
    ctx.fillStyle = crop.fruit;
    ctx.beginPath(); ctx.arc(x + 28, y + 13, 6.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.beginPath(); ctx.arc(x + 26, y + 11, 2.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = PALETTE.ink;
    ctx.font = '700 12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(`× ${state.seeds[crop.id]}`, x + 28, y + 33);
    ctx.font = '700 8.5px Georgia, serif';
    ctx.fillStyle = '#8a6a3a';
    ctx.fillText(crop.name.toUpperCase().slice(0, 8), x + 28, y + 45);
    ctx.textAlign = 'left';
  });
  // Harvest inventory + farm goods.
  ctx.fillStyle = '#8a6a3a';
  ctx.font = '700 10px Georgia, serif';
  ctx.fillText('HARVEST BASKET', 874, 713);
  let hx = 874;
  ctx.font = '700 12.5px Georgia, serif';
  for (const crop of CROPS) {
    const n = state.harvest[crop.id];
    if (!n) continue;
    ctx.fillStyle = crop.fruit;
    ctx.beginPath(); ctx.arc(hx + 6, 736, 5.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = PALETTE.ink;
    ctx.fillText(String(n), hx + 15, 740);
    hx += 15 + ctx.measureText(String(n)).width + 13;
  }
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '700 12px Georgia, serif';
  ctx.fillText(`MILK ${state.milk} · EGGS ${state.eggs} · HAY ${state.hay}`, 874, 766);
  // Sell and sleep buttons.
  button(ctx, 1096, 716, 76, 30, 'SELL', '#7cb350');
  button(ctx, 1180, 716, 76, 30, 'SLEEP', '#5b7d99');
  ctx.fillStyle = '#8a6a3a';
  ctx.font = '700 9.5px Georgia, serif';
  ctx.fillText('at the stall', 1104, 758);
  ctx.fillText('ends the day', 1184, 758);
}

function toolIcon(id) {
  return { seed: '✿', can: '▽', hand: '✋', fork: 'Ψ' }[id] || '';
}

export function button(ctx, x, y, w, h, label, colour) {
  ctx.save();
  ctx.shadowColor = 'rgba(30, 20, 8, 0.3)';
  ctx.shadowBlur = 4;
  ctx.shadowOffsetY = 2;
  ctx.fillStyle = colour;
  roundRect(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, x + w / 2, y + h / 2 + 4.5);
  ctx.textAlign = 'left';
}

/** The orders card: three village orders with their premium payouts. */
export function drawOrdersCard(ctx, state) {
  panel(ctx, 14, 108, 238, 148);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '700 13.5px Georgia, serif';
  ctx.fillText('MARKET ORDERS', 28, 130);
  ctx.fillStyle = '#8a6a3a';
  ctx.font = '700 9.5px Georgia, serif';
  ctx.fillText('fill at the stall · L opens the Ledger', 28, 144);
  state.orders.slice(0, 3).forEach((order, i) => {
    const y = 166 + i * 30;
    const crop = CROP_BY_ID[order.crop];
    ctx.fillStyle = crop.fruit;
    ctx.beginPath(); ctx.arc(36, y - 4, 6.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.beginPath(); ctx.arc(34, y - 6, 2.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = PALETTE.ink;
    ctx.font = '700 12px Georgia, serif';
    ctx.fillText(`${order.qty} ${crop.name}`, 50, y);
    ctx.fillStyle = '#8a6a3a';
    ctx.font = '11px Georgia, serif';
    ctx.fillText(order.buyer, 50, y + 13);
    ctx.fillStyle = '#3c7030';
    ctx.font = '700 12.5px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText(`${order.pays}c`, 240, y);
    ctx.font = '700 9px Georgia, serif';
    ctx.fillStyle = '#b3711f';
    ctx.fillText(`+${order.premium} over stall`, 240, y + 13);
    ctx.textAlign = 'left';
  });
}

export { coinIcon, panel };
