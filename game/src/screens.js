// The two reading screens. The Ledger prices everything: today's orders
// against stall value, and every upgrade as a before -> after line. The
// Almanac is the content wall: every crop, animal and building on the
// farm, each with its numbers, under a headline of hard counts.

import { PALETTE, SEASONS } from './config.js';
import { CROPS } from './crops.js';
import { UPGRADES } from './upgrades.js';
import { seasonOf } from './state.js';
import { panel } from './hud.js';
import { roundRect } from './labels.js';

function backdrop(ctx) {
  ctx.fillStyle = 'rgba(38, 30, 16, 0.55)';
  ctx.fillRect(0, 0, 1280, 800);
  panel(ctx, 60, 46, 1160, 708);
}

function headline(ctx, title, sub) {
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '700 30px Georgia, serif';
  ctx.fillText(title, 92, 96);
  ctx.fillStyle = '#8a6a3a';
  ctx.font = '700 13.5px Georgia, serif';
  ctx.fillText(sub, 92, 120);
}

/** Frame 3: orders and upgrades, every number computed from live state. */
export function drawLedger(ctx, state) {
  backdrop(ctx);
  const season = SEASONS[seasonOf(state.day)];
  headline(ctx, 'THE MARKET LEDGER',
    `DAY ${state.day} OF 28 · ${season.name} · ${state.coins} COINS IN HAND · ORDERS REFRESH AT DAWN`);

  // Left: the orders, priced against the stall.
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '700 17px Georgia, serif';
  ctx.fillText('MARKET ORDERS — TODAY', 92, 158);
  state.orders.slice(0, 3).forEach((order, i) => {
    const y = 172 + i * 108;
    const crop = CROPS.find((c) => c.id === order.crop);
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    roundRect(ctx, 92, y, 520, 96, 10);
    ctx.fill();
    ctx.strokeStyle = '#c9b083';
    ctx.lineWidth = 1.2;
    roundRect(ctx, 92, y, 520, 96, 10);
    ctx.stroke();
    ctx.fillStyle = crop.fruit;
    ctx.beginPath(); ctx.arc(122, y + 30, 12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.beginPath(); ctx.arc(118, y + 26, 4.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = PALETTE.ink;
    ctx.font = '700 16.5px Georgia, serif';
    ctx.fillText(`${order.qty} × ${crop.name}`, 146, y + 28);
    ctx.font = '12.5px Georgia, serif';
    ctx.fillStyle = '#8a6a3a';
    ctx.fillText(`for ${order.buyer} · ripe in ${crop.days} days · drinks ${crop.water} water`, 146, y + 48);
    const have = state.harvest[order.crop];
    ctx.fillStyle = have >= order.qty ? '#3c7030' : '#b3412f';
    ctx.font = '700 12.5px Georgia, serif';
    ctx.fillText(have >= order.qty ? `IN THE BASKET — deliver at the stall` : `IN THE BASKET: ${have} OF ${order.qty}`, 146, y + 68);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = '700 19px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText(`${order.pays}c`, 596, y + 34);
    ctx.font = '700 11.5px Georgia, serif';
    ctx.fillStyle = '#8a6a3a';
    ctx.fillText(`stall value ${order.market}c`, 596, y + 54);
    ctx.fillStyle = '#b3711f';
    ctx.fillText(`PREMIUM +${order.premium}c`, 596, y + 72);
    ctx.textAlign = 'left';
  });

  // The season outlook, computed from the calendar.
  const nextSeason = SEASONS[(seasonOf(state.day) + 1) % 4];
  const daysLeft = 7 - ((state.day - 1) % 7);
  const bonusCrops = CROPS.filter((c) => c.season === (seasonOf(state.day) + 1) % 4).map((c) => c.name).join(' · ');
  ctx.fillStyle = 'rgba(43, 32, 18, 0.9)';
  roundRect(ctx, 92, 512, 520, 92, 10);
  ctx.fill();
  ctx.fillStyle = '#f2b33d';
  ctx.font = '700 13px Georgia, serif';
  ctx.fillText(`${nextSeason.name} IN ${daysLeft} DAYS — PLANT FOR IT NOW`, 112, 540);
  ctx.fillStyle = '#fdf6e0';
  ctx.font = '13px Georgia, serif';
  ctx.fillText(`Pays double in ${nextSeason.name.toLowerCase()}: ${bonusCrops}`, 112, 564);
  ctx.fillText(`Well at ${state.well} L · a planted farm drinks about 48 L a day`, 112, 586);

  // Right: the upgrades, each a before -> after line with its price.
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '700 17px Georgia, serif';
  ctx.fillText('FARM UPGRADES — PRICED AGAINST THE LOSS', 652, 158);
  UPGRADES.forEach((up, i) => {
    const y = 168 + i * 80;
    const owned = state.upgrades.has(up.id);
    ctx.fillStyle = owned ? 'rgba(124, 179, 80, 0.25)' : 'rgba(255,255,255,0.55)';
    roundRect(ctx, 652, y, 536, 72, 10);
    ctx.fill();
    ctx.strokeStyle = '#c9b083';
    ctx.lineWidth = 1.2;
    roundRect(ctx, 652, y, 536, 72, 10);
    ctx.stroke();
    ctx.fillStyle = PALETTE.ink;
    ctx.font = '700 15.5px Georgia, serif';
    ctx.fillText(up.name.toUpperCase(), 672, y + 22);
    ctx.font = '12px Georgia, serif';
    ctx.fillStyle = '#8a6a3a';
    ctx.fillText(up.detail, 672, y + 39);
    ctx.fillStyle = '#3c7030';
    ctx.font = '700 12.5px Georgia, serif';
    ctx.fillText(up.line, 672, y + 58);
    ctx.textAlign = 'right';
    ctx.font = '700 17px Georgia, serif';
    ctx.fillStyle = owned ? '#3c7030' : PALETTE.ink;
    ctx.fillText(owned ? 'OWNED' : `${up.cost}c`, 1172, y + 30);
    if (!owned) {
      ctx.font = '700 10.5px Georgia, serif';
      ctx.fillStyle = state.coins >= up.cost ? '#3c7030' : '#b3412f';
      ctx.fillText(state.coins >= up.cost ? 'click to buy' : `need ${up.cost - state.coins}c more`, 1172, y + 48);
    }
    ctx.textAlign = 'left';
  });

  // Footer strip: the year's reckoning so far.
  ctx.fillStyle = 'rgba(43, 32, 18, 0.9)';
  roundRect(ctx, 652, 576, 536, 84, 10);
  ctx.fill();
  ctx.fillStyle = '#f2b33d';
  ctx.font = '700 13px Georgia, serif';
  ctx.fillText('THE YEAR SO FAR', 672, 602);
  ctx.fillStyle = '#fdf6e0';
  ctx.font = '13px Georgia, serif';
  ctx.fillText(`Orders filled ${state.filledOrders} · fruit lost to crows ${state.stolenFruit} · hens lost ${state.hensLost}`, 672, 624);
  ctx.fillText(`Upgrades owned ${state.upgrades.size} of ${UPGRADES.length} · seeds in the bag ${Object.values(state.seeds).reduce((a, b) => a + b, 0)}`, 672, 644);

  ctx.fillStyle = '#8a6a3a';
  ctx.font = '700 11.5px Georgia, serif';
  ctx.fillText('ESC closes the Ledger', 92, 640);
}

/** Frame 4: the Almanac — the whole farm's content, counted. */
export function drawAlmanac(ctx, state) {
  backdrop(ctx);
  headline(ctx, 'THE SUNHOLLOW ALMANAC',
    '9 CROPS · 24 BEDS · 3 COWS · 5 HENS · 8 BUILDINGS · 5 UPGRADES · 12 MARKET ORDERS · 4 SEASONS · 28 DAYS');

  // Crop cards, 3 x 3.
  CROPS.forEach((crop, i) => {
    const x = 92 + (i % 3) * 218;
    const y = 142 + Math.floor(i / 3) * 118;
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    roundRect(ctx, x, y, 204, 106, 10);
    ctx.fill();
    ctx.strokeStyle = '#c9b083';
    ctx.lineWidth = 1.2;
    roundRect(ctx, x, y, 204, 106, 10);
    ctx.stroke();
    ctx.fillStyle = crop.fruit;
    ctx.beginPath(); ctx.arc(x + 24, y + 26, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.beginPath(); ctx.arc(x + 20, y + 22, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = PALETTE.ink;
    ctx.font = '700 15.5px Georgia, serif';
    ctx.fillText(crop.name.toUpperCase(), x + 44, y + 31);
    ctx.font = '12px Georgia, serif';
    ctx.fillStyle = '#5d4a2a';
    ctx.fillText(`RIPE ${crop.days}D · WATER ${crop.water}`, x + 14, y + 56);
    ctx.fillText(`SEED ${crop.seedCost}c · SELLS ${crop.sell}c`, x + 14, y + 74);
    ctx.fillStyle = '#b3711f';
    ctx.font = '700 11.5px Georgia, serif';
    ctx.fillText(`PAYS ×2 IN ${SEASONS[crop.season].name}`, x + 14, y + 92);
  });

  // Right column: animals and their counters.
  const ax = 768;
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '700 16px Georgia, serif';
  ctx.fillText('WHAT LIVES HERE — AND WHAT EATS IT', ax, 158);
  const rows = [
    ['Cow ×3', 'fed on 1 hay -> a jug of milk, 6c', '#a9713d'],
    ['Hen ×5', 'an egg a day at dawn, 3c each', '#e8b64c'],
    ['Bram the Dog', 'upgrade · turns the fox at dusk', '#b0713a'],
    ['The Fox', 'takes 1 hen on storm dusks', '#d96c26'],
    ['Crows', 'steal 2 ripe fruit a day', '#2e2e38'],
    ['Old Hatty', 'the scarecrow · crows keep off', '#7a9cc4'],
  ];
  rows.forEach((row, i) => {
    const y = 172 + i * 52;
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    roundRect(ctx, ax, y, 420, 44, 9);
    ctx.fill();
    ctx.fillStyle = row[2];
    ctx.beginPath(); ctx.arc(ax + 20, y + 22, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = PALETTE.ink;
    ctx.font = '700 13.5px Georgia, serif';
    ctx.fillText(row[0], ax + 38, y + 20);
    ctx.font = '11.5px Georgia, serif';
    ctx.fillStyle = '#8a6a3a';
    ctx.fillText(row[1], ax + 38, y + 36);
  });

  // Buildings strip.
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '700 16px Georgia, serif';
  ctx.fillText('THE BUILDINGS', ax, 512);
  ctx.font = '12.5px Georgia, serif';
  ctx.fillStyle = '#5d4a2a';
  const buildings = 'The Big Barn · the Blue Shed · the One Well (60 L a dawn) · the Market Stall · the Long Trough · the Pen & Fence · the Lamp Row · the Scarecrow Post';
  wrapText(ctx, buildings, ax, 534, 420, 19);

  // How a day works, in one strip along the bottom.
  ctx.fillStyle = 'rgba(43, 32, 18, 0.9)';
  roundRect(ctx, 92, 512, 640, 92, 10);
  ctx.fill();
  ctx.fillStyle = '#f2b33d';
  ctx.font = '700 13px Georgia, serif';
  ctx.fillText('HOW A DAY WORKS', 112, 540);
  ctx.fillStyle = '#fdf6e0';
  ctx.font = '13px Georgia, serif';
  ctx.fillText('Plant from the seed bag · water from the one well · soil keeps its', 112, 564);
  ctx.fillText('moisture overnight · ripe beds pay at the stall · orders pay more.', 112, 586);

  ctx.fillStyle = '#8a6a3a';
  ctx.font = '700 11.5px Georgia, serif';
  ctx.fillText('ESC closes the Almanac', 92, 640);
}

function wrapText(ctx, text, x, y, maxW, lh) {
  const words = text.split(' ');
  let line = '';
  let cy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, cy);
      line = word;
      cy += lh;
    } else line = test;
  }
  if (line) ctx.fillText(line, x, cy);
}
