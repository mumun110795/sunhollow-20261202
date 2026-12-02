// Composes one world frame: backdrop meadow, the ground, every drawable in
// painter's order, then the scene's computed labels. Two staged scenes —
// the golden cover and the storm — plus the plain live-play frame.

import { VIEW, PALETTE } from './config.js';
import { tileToScreen } from './iso.js';
import { drawGround, drawPenFenceBack, drawPenFenceFront, drawPenSides, drawWell, drawHay, drawLamp, drawScarecrow, drawStall, drawBenchAndLogs, drawTrough } from './render-world.js';
import { drawBarn, drawShed } from './render-buildings.js';
import { drawTree } from './render-trees.js';
import { drawBedSoil, drawCrop } from './render-crops.js';
import { drawCow, drawHen, drawDog, drawFox, drawCrow } from './render-animals.js';
import { drawFarmer } from './render-farmer.js';
import { drawStormClouds, drawRain, drawStormShade, drawSparkles, drawLightPass } from './render-effects.js';
import { drawMeadow } from './render-meadow.js';
import { makeRng, hashSeed } from './random.js';
import { speckle, grassTufts, flowerFlecks, plump, blotch } from './render-texture.js';
import { drawPlaque, drawBanner } from './labels.js';
import { drawTopBar, drawBottomBar, drawOrdersCard } from './hud.js';
import { TREES, LAMPS, DOG_SPOT } from './farm-layout.js';
import { stageOf } from './crops.js';
import { seasonOf, thirstOf, ripeCount, plantedCount } from './state.js';
import { SEASONS } from './config.js';

/** The meadow the farm sits in, textured edge to edge like the postcard's
 *  grass: speckle, tufts and flower flecks over the whole frame, a hedgerow
 *  with distant tree crowns at the horizon. Nothing out here is flat. */
function drawBackdrop(ctx, storm) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  if (storm) {
    g.addColorStop(0, '#66747a');
    g.addColorStop(0.35, '#5f7a63');
    g.addColorStop(1, '#4e6d52');
  } else {
    g.addColorStop(0, '#a3d184');
    g.addColorStop(0.35, '#83bf62');
    g.addColorStop(1, '#639f49');
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // Tonal patchiness under everything: broad soft blotches of sunlit and
  // shaded grass, so the meadow has weather in it, not one flat green.
  const patches = makeRng(hashSeed(17, 9));
  for (let i = 0; i < 13; i++) {
    blotch(ctx, patches.next() * VIEW.width, 90 + patches.next() * 640, 110 + patches.next() * 170,
      storm ? (patches.chance(0.5) ? '#415f47' : '#77936f') : (patches.chance(0.5) ? '#57913f' : '#a8dd8a'),
      0.08 + patches.next() * 0.06);
  }
  // Full-frame grass texture at the reference's density.
  const rng = makeRng(hashSeed(11, 3));
  speckle(ctx, rng, -6, 58, VIEW.width + 12, VIEW.height - 58, 3000,
    storm ? ['#54755a', '#6b8a6c', '#48684e', '#77936f'] : ['#6cb350', '#93d475', '#5da344', '#a5dd8a'], 3);
  if (!storm) flowerFlecks(ctx, rng, 0, 70, VIEW.width, VIEW.height - 90, 190);
  for (let y = 96; y < VIEW.height; y += 25) {
    grassTufts(ctx, rng, -8, y, VIEW.width + 16, 24, storm ? '#4c6c50' : (y % 50 < 25 ? '#5da344' : '#54923c'));
  }
  // Hedgerow at the horizon, with distant crowns rising behind the farm.
  ctx.fillStyle = storm ? 'rgba(44, 66, 46, 0.5)' : 'rgba(74, 118, 54, 0.38)';
  for (let x = -20; x < VIEW.width + 20; x += 46) {
    const h = 12 + ((x * 37) % 13);
    ctx.beginPath(); ctx.ellipse(x, 122, 30, h, 0, Math.PI, Math.PI * 2); ctx.fill();
  }
  const crowns = makeRng(hashSeed(23, 5));
  for (let i = 0; i < 11; i++) {
    const cx = 30 + i * 118 + crowns.range(-26, 26);
    const cy = 108 + crowns.range(-6, 8);
    const r = 20 + crowns.next() * 13;
    plump(ctx, cx, cy, r, r * 0.72, storm ? '#3d5c40' : '#55883c', storm ? '#4a6c4e' : '#6da34e');
  }
  // Distance haze over the horizon: the far hedge softens into the air —
  // warm and thin on a fair day, grey and thicker in the storm.
  const haze = ctx.createLinearGradient(0, 78, 0, 148);
  if (storm) {
    haze.addColorStop(0, 'rgba(178, 192, 204, 0)');
    haze.addColorStop(0.55, 'rgba(178, 192, 204, 0.20)');
    haze.addColorStop(1, 'rgba(178, 192, 204, 0)');
  } else {
    haze.addColorStop(0, 'rgba(255, 246, 214, 0)');
    haze.addColorStop(0.55, 'rgba(255, 246, 214, 0.13)');
    haze.addColorStop(1, 'rgba(255, 246, 214, 0)');
  }
  ctx.fillStyle = haze;
  ctx.fillRect(0, 78, VIEW.width, 70);
}

const HEN_SPOTS = [
  { x: 1.7, y: 9.4 }, { x: 4.6, y: 9.7 }, { x: 2.9, y: 7.6 }, { x: 4.9, y: 7.9 }, { x: 1.5, y: 8.2 },
];

export function drawWorld(ctx, state, scene = 'plain', t = 0) {
  const storm = scene === 'storm';
  drawBackdrop(ctx, storm);
  if (storm) drawStormClouds(ctx, state.seed);
  drawGround(ctx, storm);
  drawMeadow(ctx, t);

  const items = [];
  const add = (x, y, lift, fn) => items.push({ d: (x + y) * 100 + lift, fn });

  add(5.5, 0.5, 0, () => drawBarn(ctx, t, storm));
  add(2, 1, 0, () => drawShed(ctx, storm));
  add(4, 2, 0, () => drawWell(ctx));
  for (const tree of TREES) add(tree.x, tree.y, 0, () => drawTree(ctx, tree, t, tree.x === 0 && tree.y === 2.4));
  for (const bed of state.beds) {
    add(bed.x, bed.y, 0, () => { drawBedSoil(ctx, bed); drawCrop(ctx, bed, t); });
  }
  add(0.5, 5.5, 0, () => drawHay(ctx));
  add(8, 2, 5, () => drawScarecrow(ctx));
  add(10, 9, 0, () => drawStall(ctx));
  add(8, 8, 0, () => drawBenchAndLogs(ctx));
  for (const lamp of LAMPS) add(lamp.x, lamp.y, 0, () => drawLamp(ctx, lamp, storm));
  add(2, 8, 0, () => drawTrough(ctx));
  state.cows.forEach((cow, i) => add(cow.spot.x, cow.spot.y, 1, () => drawCow(ctx, cow.spot, t, i * 1.7)));
  HEN_SPOTS.slice(0, state.hens).forEach((spot, i) => add(spot.x, spot.y, 1, () => drawHen(ctx, spot, t, i * 1.3)));
  if (state.upgrades.has('dog') || scene !== 'plain') add(DOG_SPOT.x, DOG_SPOT.y, 1, () => drawDog(ctx, DOG_SPOT, t));
  if (storm) add(7.6, 10.4, 1, () => drawFox(ctx, { x: 7.6, y: 10.4 }, t));
  add(state.farmer.x, state.farmer.y, 2, () => drawFarmer(ctx, state.farmer, t));

  items.sort((a, b) => a.d - b.d);
  drawPenFenceBack(ctx);
  drawPenSides(ctx);
  for (const item of items) item.fn();
  drawPenFenceFront(ctx);

  if (storm) {
    drawStormShade(ctx);
    drawRain(ctx, t, true);
    drawLightPass(ctx, true);
  } else {
    drawLightPass(ctx, false);
  }

  // Ripe sparkle on the fullest bed.
  const ripe = state.beds.find((b) => b.crop && stageOf(b) === 3);
  if (ripe && !storm) {
    const c = tileToScreen(ripe.x, ripe.y);
    drawSparkles(ctx, c.x, c.y - 8, t, ripe.x * 7 + ripe.y);
  }

  drawTopBar(ctx, state);
  drawBottomBar(ctx, state);
  drawOrdersCard(ctx, state);
  drawSceneLabels(ctx, state, scene, t);
}

function drawSceneLabels(ctx, state, scene, t) {
  const season = SEASONS[seasonOf(state.day)].name;
  if (scene === 'cover') {
    const orderPay = state.orders.reduce((s, o) => s + o.pays, 0);
    drawBanner(ctx, `DAY ${state.day} OF 28 · ${season} — ${plantedCount(state)} OF 24 BEDS PLANTED · ${ripeCount(state)} RIPE · WELL ${state.well} L VS ${thirstOf(state)} L OF THIRST · ORDERS PAY ${orderPay}c`);
    // Crows over the top beds.
    const anchor = tileToScreen(9, 3);
    drawCrow(ctx, anchor.x - 26, anchor.y - 88 + Math.sin(t * 1.2) * 3, t, 0);
    drawCrow(ctx, anchor.x + 20, anchor.y - 102 + Math.cos(t * 1.1) * 3, t, 2.1);
    drawCrow(ctx, anchor.x + 52, anchor.y - 80 + Math.sin(t * 1.4 + 1) * 3, t, 4.2);
    drawPlaque(ctx, 890, 148, 'CROWS CIRCLING THE BEDS',
      'no scarecrow yet — 2 ripe fruit lost a day · Scarecrow 40c in the Ledger',
      { x: anchor.x + 8, y: anchor.y - 62 });
    // The dawn round in the pen.
    const trough = tileToScreen(2, 8);
    const jugs = state.cows.filter((c) => c.milkReady).length;
    drawPlaque(ctx, 56, 492, 'THE DAWN ROUND',
      `${jugs} jugs of milk waiting · ${state.eggsReady} eggs in the straw · 1 hay feeds all 3 cows`,
      { x: trough.x + 4, y: trough.y - 12 });
  } else if (scene === 'storm') {
    drawBanner(ctx, `THE LONG RAIN — EVERY BED DRINKS FREE TONIGHT · THE FOX HUNTS IN THE MURK`);
    const fox = tileToScreen(7.6, 10.4);
    drawPlaque(ctx, 292, 618, 'FOX IN THE MURK',
      state.upgrades.has('dog')
        ? 'Bram is on watch — the hens sleep safe tonight'
        : `${state.hens} hens unguarded — a storm dusk costs 1 hen · Bram the Dog 55c`,
      { x: fox.x + 6, y: fox.y - 18 });
    const bed = tileToScreen(8, 4);
    drawPlaque(ctx, 902, 300, 'RAIN ON THE BEDS',
      'soil +55 moisture tonight · dry beds wake ready to grow',
      { x: bed.x, y: bed.y - 14 });
  }
}

export { PALETTE };
