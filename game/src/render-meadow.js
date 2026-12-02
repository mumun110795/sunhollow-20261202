// The meadow rim: everything that fills the frame beyond the farm diamond,
// so the postcard's farm runs edge to edge like the reference — orchard
// trees spilling off the right edge, more trees crowding the top and left,
// a melon patch and a dirt lane leaving by the bottom-left corner, bushes
// and rocks scattered through it all. Pure dressing: no mechanics, no
// labels, every position in tile coords outside the 13x11 grid, all seeded.

import { PALETTE } from './config.js';
import { tileToScreen, groundShadow } from './iso.js';
import { makeRng, hashSeed } from './random.js';
import { plump, speckle } from './render-texture.js';
import { drawTree } from './render-trees.js';

// Orchard and shade trees beyond the grid, reaching the frame borders.
const MEADOW_TREES = [
  { x: 13.2, y: 1.2, s: 1 },     // right edge, cropped by the frame
  { x: 13.4, y: 3.8, s: 1 },
  { x: 13.1, y: 6.4, s: 1 },
  { x: 12.7, y: 8.8, s: 1 },
  { x: 13.9, y: 4.6, s: 0.85 },  // bottom-right, canopy overhanging the edge
  { x: -1.9, y: 1.0, s: 0.85 },  // top-left, crown cropped by the top bar
  { x: -2.2, y: 2.6, s: 0.8 },
  { x: -1.5, y: 5.6, s: 0.9 },   // left edge, behind the pen
  { x: -1.7, y: 8.6, s: 0.95 },  // left edge, beside the pen
  { x: 8.2, y: -1.4, s: 0.8 },   // top-right meadow
  { x: 7.2, y: -3.9, s: 0.8 },   // far top-right, crown over the corner
  { x: 15.9, y: 5.3, s: 0.9 },   // bottom-right corner, cropped by the frame
];

const BUSHES = [
  { x: -0.9, y: 0.6 }, { x: 4.6, y: -0.9 }, { x: 11.6, y: -0.7 },
  { x: -1.1, y: 4.2 }, { x: 1.8, y: 11.6 }, { x: 9.6, y: 11.5 },
  { x: 13.8, y: 7.4 }, { x: 7.2, y: -1.1 }, { x: -0.7, y: 10.9 },
  { x: 1.4, y: 13.6 },
];

const ROCKS = [
  { x: 14.6, y: 5.6, r: 15 }, { x: 0.4, y: -1.0, r: 11 },
  { x: 10.8, y: 11.3, r: 13 }, { x: -1.3, y: 7.0, r: 9 },
];

function drawBush(ctx, spot, seed) {
  const c = tileToScreen(spot.x, spot.y);
  const rng = makeRng(hashSeed(seed, 31));
  groundShadow(ctx, c.x, c.y + 5, 26, 8, 0.15);
  // Dark underside first, then the lit masses over it.
  plump(ctx, c.x - 2, c.y - 1, 24, 12, '#26501c', '#2f6124');
  plump(ctx, c.x - 13, c.y - 6, 17, 13, PALETTE.leafDark, PALETTE.leaf);
  plump(ctx, c.x + 12, c.y - 8, 19, 15, '#3f7d2e', '#57a047');
  plump(ctx, c.x + 1, c.y - 15, 16, 13, PALETTE.leaf, PALETTE.grassLight);
  plump(ctx, c.x - 7, c.y - 19, 9, 7, '#57a047', '#8fd06c');
  // A few berries or blossom dots so the bush reads as grown, not moulded.
  for (let i = 0; i < 6; i++) {
    const fx = c.x - 18 + rng.next() * 38;
    const fy = c.y - 20 + rng.next() * 14;
    ctx.fillStyle = rng.chance(0.5) ? '#e84a6f' : '#ffd7e8';
    ctx.beginPath(); ctx.arc(fx, fy, 2.2, 0, Math.PI * 2); ctx.fill();
  }
}

function drawRock(ctx, spot) {
  const c = tileToScreen(spot.x, spot.y);
  groundShadow(ctx, c.x, c.y + 4, spot.r, spot.r * 0.34, 0.16);
  plump(ctx, c.x, c.y - spot.r * 0.3, spot.r, spot.r * 0.62, PALETTE.stoneDark, '#e3dcc9');
  plump(ctx, c.x - spot.r * 0.4, c.y - spot.r * 0.1, spot.r * 0.5, spot.r * 0.34, '#b3a78d', PALETTE.stone);
}

/** A watermelon patch: striped melons lounging on a leafy mat. */
function drawMelons(ctx, spot, seed) {
  const c = tileToScreen(spot.x, spot.y);
  const rng = makeRng(hashSeed(seed, 77));
  groundShadow(ctx, c.x, c.y + 8, 40, 12, 0.15);
  // Leafy mat.
  for (let i = 0; i < 7; i++) {
    const lx = c.x - 30 + rng.next() * 60;
    const ly = c.y - 2 + rng.next() * 12;
    plump(ctx, lx, ly, 13, 7, PALETTE.leafDark, PALETTE.leaf);
  }
  // The melons themselves, dark stripes on green, sun on their shoulders.
  for (const [dx, dy, r] of [[-16, 2, 13], [6, 6, 15], [24, 0, 11]]) {
    plump(ctx, c.x + dx, c.y + dy, r, r * 0.72, '#2e7d32', '#43a047');
    ctx.strokeStyle = 'rgba(20, 60, 24, 0.55)';
    ctx.lineWidth = 2;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(c.x + dx + i * r * 0.45, c.y + dy - r * 0.62);
      ctx.lineTo(c.x + dx + i * r * 0.45, c.y + dy + r * 0.62);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.20)';
    ctx.beginPath();
    ctx.ellipse(c.x + dx - r * 0.34, c.y + dy - r * 0.4, r * 0.34, r * 0.18, -0.3, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** A short fence run leaving the pen's corner, exiting the left frame edge. */
function drawFenceExit(ctx) {
  const pts = [{ x: 1, y: 10 }, { x: 0.4, y: 10.35 }, { x: -0.2, y: 10.7 }, { x: -0.8, y: 11.05 }, { x: -1.4, y: 11.4 }]
    .map((p) => tileToScreen(p.x, p.y));
  ctx.strokeStyle = PALETTE.wood;
  ctx.lineWidth = 5;
  for (const lift of [-20, -10]) {
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y + lift);
    for (const p of pts.slice(1)) ctx.lineTo(p.x, p.y + lift);
    ctx.stroke();
  }
  for (const p of pts) {
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(p.x - 3, p.y - 26, 6, 28);
    ctx.fillStyle = PALETTE.wood;
    ctx.fillRect(p.x - 3, p.y - 26, 3, 28);
    ctx.beginPath();
    ctx.moveTo(p.x - 4, p.y - 26); ctx.lineTo(p.x, p.y - 31); ctx.lineTo(p.x + 4, p.y - 26); ctx.closePath();
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fill();
  }
}

/** The dirt lane: worn earth ellipses wandering from the gate off-frame. */
function drawDirtLane(ctx) {
  const rng = makeRng(hashSeed(5, 23));
  ctx.fillStyle = '#b08b57';
  // Quadratic from the path's end (370, 600) out the bottom-left corner.
  for (let i = 0; i <= 16; i++) {
    const u = i / 16;
    const x = (1 - u) * (1 - u) * 372 + 2 * (1 - u) * u * 235 + u * u * 78;
    const y = (1 - u) * (1 - u) * 602 + 2 * (1 - u) * u * 628 + u * u * 664;
    ctx.beginPath();
    ctx.ellipse(x, y, 30 - u * 7, 13 - u * 3, 0.32, 0, Math.PI * 2);
    ctx.fill();
  }
  speckle(ctx, rng, 60, 585, 330, 95, 260, ['#96754a', '#c49a63', '#8a6a42'], 2.4);
}

/** All of it, drawn over the backdrop and under the farm's own items. */
export function drawMeadow(ctx, t) {
  drawDirtLane(ctx);
  const items = [];
  const add = (x, y, fn) => items.push({ d: (x + y) * 100, fn });
  for (const tree of MEADOW_TREES) add(tree.x, tree.y, () => drawTree(ctx, tree, t, false, tree.s));
  BUSHES.forEach((b, i) => add(b.x, b.y, () => drawBush(ctx, b, i * 13 + 3)));
  ROCKS.forEach((r) => add(r.x, r.y, () => drawRock(ctx, r)));
  add(3.2, 12.6, () => drawMelons(ctx, { x: 3.2, y: 12.6 }, 41));
  add(5.6, 13.0, () => drawMelons(ctx, { x: 5.6, y: 13.0 }, 97));
  items.sort((a, b) => a.d - b.d);
  for (const item of items) item.fn();
  drawFenceExit(ctx);
}
