// The ground itself: a lush speckled grass diamond, stone-tile paths, the
// pen's post-and-rail fence, hay bales, lamps, the well, the scarecrow and
// the market stall — everything that is not a building, crop or animal.

import { GRID, PALETTE, TILE_W, TILE_H } from './config.js';
import { tileToScreen, diamond, groundShadow, depthOf } from './iso.js';
import { makeRng, hashSeed } from './random.js';
import { speckle, grassTufts, flowerFlecks, plump, blotch } from './render-texture.js';
import { isPath, PEN, TROUGH, WELL, HAY_BALES, LAMPS, BENCH, LOG_PILE, STALL, SCARECROW } from './farm-layout.js';

let grassCache = null;

/** The whole farm diamond of grass, pre-rendered once with its texture.
 *  In the storm the stone paths get a wet gloss pass on top. */
export function drawGround(ctx, wet = false) {
  if (!grassCache) {
    grassCache = document.createElement('canvas');
    grassCache.width = 1280; grassCache.height = 800;
    const g = grassCache.getContext('2d');
    const rng = makeRng(hashSeed(7, 7));
    // Base diamond.
    g.beginPath();
    const tl = tileToScreen(0, 0), tr = tileToScreen(GRID.cols - 1, 0);
    const br = tileToScreen(GRID.cols - 1, GRID.rows - 1), bl = tileToScreen(0, GRID.rows - 1);
    g.moveTo(tl.x, tl.y - TILE_H / 2); g.lineTo(tr.x + TILE_W / 2, tr.y); g.lineTo(br.x, br.y + TILE_H / 2);
    g.lineTo(bl.x - TILE_W / 2, bl.y); g.closePath();
    const grad = g.createLinearGradient(0, 100, 0, 700);
    grad.addColorStop(0, '#8ccb6a');
    grad.addColorStop(0.5, PALETTE.grass);
    grad.addColorStop(1, '#6cb350');
    g.fillStyle = grad;
    g.fill();
    g.save();
    g.clip();
    // Tonal patchiness first: big soft blotches of deeper and sunlit grass,
    // the way a real lawn is never one green. Seeded, so always the same.
    for (let i = 0; i < 16; i++) {
      blotch(g, 130 + rng.next() * 1020, 130 + rng.next() * 540, 90 + rng.next() * 150,
        rng.chance(0.5) ? '#4e8f3a' : '#a8dd8a', 0.10 + rng.next() * 0.07);
    }
    speckle(g, rng, 90, 95, 1100, 610, 5600, ['#6cb350', '#93d475', '#5da344', '#a5dd8a'], 3);
    flowerFlecks(g, rng, 110, 110, 1060, 580, 210);
    grassTufts(g, rng, 130, 120, 1020, 300);
    grassTufts(g, rng, 130, 380, 1020, 240, '#54923c');
    // Mown stripes for a tended look.
    g.fillStyle = 'rgba(255,255,255,0.04)';
    for (let i = 0; i < 7; i++) g.fillRect(90 + i * 165, 95, 82, 610);
    g.restore();
    // Surrounding meadow falls away darker at the edges.
    g.strokeStyle = 'rgba(70, 120, 50, 0.35)';
    g.lineWidth = 3;
    g.stroke();
  }
  ctx.drawImage(grassCache, 0, 0);
  // Stone paths on top of the grass.
  for (let x = 0; x < GRID.cols; x++) {
    for (let y = 0; y < GRID.rows; y++) {
      if (isPath(x, y)) drawPathTile(ctx, x, y);
    }
  }
  // The spine path keeps going off the farm's bottom corner toward the
  // lane, so the path reads as arriving from somewhere, not stopping dead.
  drawPathTile(ctx, 6, 11);
  drawPathTile(ctx, 6, 12);
  if (wet) {
    // Rain gloss: a cool film over every path stone, with a brighter
    // puddle streak lying along each tile.
    for (let x = 0; x < GRID.cols; x++) {
      for (let y = 0; y < GRID.rows; y++) {
        if (isPath(x, y)) wetTile(ctx, x, y);
      }
    }
    wetTile(ctx, 6, 11);
    wetTile(ctx, 6, 12);
  }
}

function wetTile(ctx, x, y) {
  const c = tileToScreen(x, y);
  ctx.save();
  diamond(ctx, x, y, 1);
  ctx.clip();
  ctx.fillStyle = 'rgba(168, 205, 238, 0.13)';
  ctx.fillRect(c.x - TILE_W / 2, c.y - TILE_H / 2, TILE_W, TILE_H);
  ctx.fillStyle = 'rgba(230, 244, 255, 0.10)';
  ctx.beginPath();
  ctx.ellipse(c.x - 8, c.y - 2, 26, 7, -0.42, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPathTile(ctx, x, y) {
  const rng = makeRng(hashSeed(x * 31, y * 57));
  const c = tileToScreen(x, y);
  ctx.save();
  diamond(ctx, x, y, 1);
  ctx.clip();
  ctx.fillStyle = '#b7ab93';
  ctx.fillRect(c.x - TILE_W / 2, c.y - TILE_H / 2, TILE_W, TILE_H);
  // Four-ish stones per tile with grout gaps. Every stone has its own
  // tone, a lit top-left face and a shaded lower rim — a bevel, so the
  // path reads as set stones, not printed paper. Moss creeps in the joints.
  const tones = ['#cfc7b8', '#ddd5c4', '#bfb49e', '#d8cfba', '#c6bba6'];
  for (let i = 0; i < 5; i++) {
    const sx = c.x - 34 + rng.next() * 56;
    const sy = c.y - 14 + rng.next() * 26;
    const w = 15 + rng.next() * 13;
    const rot = rng.range(-0.3, 0.3);
    const tone = tones[Math.floor(rng.next() * tones.length)];
    ctx.fillStyle = tone;
    ctx.beginPath();
    ctx.ellipse(sx, sy, w / 2, w / 3.4, rot, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(96, 84, 62, 0.35)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.ellipse(sx, sy + 0.6, w / 2, w / 3.4, rot, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.4)';
    ctx.beginPath();
    ctx.ellipse(sx, sy - 0.6, w / 2, w / 3.4, rot, Math.PI * 1.1, Math.PI * 1.8);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.beginPath();
    ctx.ellipse(sx - 2, sy - 2, w / 4, w / 7, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(96, 148, 62, 0.55)';
  for (let i = 0; i < 4; i++) {
    const mx = c.x - 40 + rng.next() * 80;
    const my = c.y - 18 + rng.next() * 36;
    ctx.beginPath(); ctx.arc(mx, my, 1 + rng.next() * 1.3, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

/** Fence posts and rails around the pen, split so animals can stand inside. */
export function drawPenFenceBack(ctx) { drawFenceRun(ctx, 'back'); }
export function drawPenFenceFront(ctx) { drawFenceRun(ctx, 'front'); }

function fencePost(ctx, x, y) {
  const c = tileToScreen(x, y);
  groundShadow(ctx, c.x + 3, c.y + 3, 9, 3.2, 0.13);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(c.x - 3, c.y - 26, 6, 28);
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(c.x - 3, c.y - 26, 3, 28);
  // A grain streak down the lit face.
  ctx.fillStyle = 'rgba(70, 45, 18, 0.3)';
  ctx.fillRect(c.x - 1.6, c.y - 22, 0.9, 18);
  ctx.beginPath();
  ctx.moveTo(c.x - 4, c.y - 26); ctx.lineTo(c.x, c.y - 31); ctx.lineTo(c.x + 4, c.y - 26); ctx.closePath();
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fill();
}

function drawFenceRun(ctx, side) {
  const runs = side === 'back'
    ? { from: { x: PEN.x0, y: PEN.y0 }, to: { x: PEN.x1, y: PEN.y0 }, axis: 'x' }
    : { from: { x: PEN.x0, y: PEN.y1 }, to: { x: PEN.x1, y: PEN.y1 }, axis: 'x' };
  const a = tileToScreen(runs.from.x, runs.from.y);
  const b = tileToScreen(runs.to.x, runs.to.y);
  // Two rails, slightly sagging — each with a lit top edge and a shaded
  // underside so the rail is a round-ish pole, not a ribbon.
  for (const lift of [-20, -10]) {
    const rail = (dy, style, w) => {
      ctx.strokeStyle = style;
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y + lift + dy);
      ctx.quadraticCurveTo((a.x + b.x) / 2, (a.y + b.y) / 2 + lift + 3 + dy, b.x, b.y + lift + dy);
      ctx.stroke();
    };
    rail(1.8, 'rgba(70, 45, 18, 0.45)', 5);
    rail(0, PALETTE.wood, 5);
    rail(-1.9, 'rgba(255, 232, 190, 0.4)', 1.7);
  }
  const steps = runs.to.x - runs.from.x;
  for (let i = 0; i <= steps; i++) fencePost(ctx, runs.from.x + i, runs.from.y);
  // Side rails.
  const c = tileToScreen(PEN.x0, side === 'back' ? PEN.y0 : PEN.y1);
  const d = tileToScreen(PEN.x0, side === 'back' ? PEN.y1 : PEN.y0);
  void c; void d;
}

export function drawPenSides(ctx) {
  for (const sx of [PEN.x0, PEN.x1]) {
    const a = tileToScreen(sx, PEN.y0);
    const b = tileToScreen(sx, PEN.y1);
    for (const lift of [-20, -10]) {
      ctx.strokeStyle = 'rgba(70, 45, 18, 0.45)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y + lift + 1.8);
      ctx.lineTo(b.x, b.y + lift + 1.8);
      ctx.stroke();
      ctx.strokeStyle = PALETTE.wood;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y + lift);
      ctx.lineTo(b.x, b.y + lift);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 232, 190, 0.4)';
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y + lift - 1.9);
      ctx.lineTo(b.x, b.y + lift - 1.9);
      ctx.stroke();
    }
    for (let y = PEN.y0; y <= PEN.y1; y++) fencePost(ctx, sx, y);
  }
}

/** The well: stone ring, posts, little shingled roof, bucket on a rope. */
export function drawWell(ctx) {
  const c = tileToScreen(WELL.x, WELL.y);
  groundShadow(ctx, c.x, c.y + 8, 30, 10);
  ctx.fillStyle = PALETTE.stoneDark;
  ctx.beginPath(); ctx.ellipse(c.x, c.y, 26, 12, 0, 0, Math.PI * 2); ctx.fill();
  // Stone ring with per-stone joints around its rim.
  const ring = ctx.createLinearGradient(c.x - 26, c.y - 16, c.x + 26, c.y + 8);
  ring.addColorStop(0, '#ddd5c4');
  ring.addColorStop(0.55, PALETTE.stone);
  ring.addColorStop(1, PALETTE.stoneDark);
  ctx.fillStyle = ring;
  ctx.beginPath(); ctx.ellipse(c.x, c.y - 4, 26, 12, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(96, 84, 62, 0.4)';
  ctx.lineWidth = 1.1;
  for (const a of [-2.4, -1.5, -0.6, 0.3, 1.2, 2.2]) {
    ctx.beginPath();
    ctx.moveTo(c.x + Math.cos(a) * 19, c.y - 4 + Math.sin(a) * 8);
    ctx.lineTo(c.x + Math.cos(a) * 26, c.y - 4 + Math.sin(a) * 12);
    ctx.stroke();
  }
  // The water down the well: deep at the rim, lit where the sky hits it.
  const wtr = ctx.createRadialGradient(c.x - 5, c.y - 7, 2, c.x, c.y - 4, 19);
  wtr.addColorStop(0, '#9adcf7');
  wtr.addColorStop(0.55, PALETTE.water);
  wtr.addColorStop(1, PALETTE.waterDeep);
  ctx.fillStyle = wtr;
  ctx.beginPath(); ctx.ellipse(c.x, c.y - 4, 19, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.beginPath(); ctx.ellipse(c.x - 6, c.y - 6, 4.4, 1.7, -0.2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(c.x + 5, c.y - 3.4, 1.1, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(c.x - 24, c.y - 44, 5, 42);
  ctx.fillRect(c.x + 19, c.y - 44, 5, 42);
  const roofG = ctx.createLinearGradient(c.x - 32, c.y - 42, c.x, c.y - 60);
  roofG.addColorStop(0, '#9c5a48');
  roofG.addColorStop(1, '#7c3f30');
  ctx.fillStyle = roofG;
  ctx.beginPath();
  ctx.moveTo(c.x - 32, c.y - 42); ctx.lineTo(c.x, c.y - 60); ctx.lineTo(c.x + 32, c.y - 42); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(60, 26, 18, 0.35)';
  ctx.lineWidth = 1.2;
  for (const f of [0.36, 0.68]) {
    ctx.beginPath();
    ctx.moveTo(c.x - 32 + 32 * f, c.y - 42 - 18 * f);
    ctx.lineTo(c.x + 32 - 32 * f, c.y - 42 - 18 * f);
    ctx.stroke();
  }
  ctx.strokeStyle = '#5d4028';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(c.x, c.y - 52); ctx.lineTo(c.x, c.y - 18); ctx.stroke();
  // The bucket, with its own little disc of water.
  const bk = ctx.createLinearGradient(c.x - 6, c.y - 20, c.x + 6, c.y - 10);
  bk.addColorStop(0, '#bd8c52');
  bk.addColorStop(1, '#8a5f30');
  ctx.fillStyle = bk;
  ctx.fillRect(c.x - 6, c.y - 20, 12, 10);
  ctx.fillStyle = PALETTE.water;
  ctx.beginPath(); ctx.ellipse(c.x, c.y - 20, 6, 2.2, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.6)';
  ctx.beginPath(); ctx.ellipse(c.x - 1.6, c.y - 20.4, 2.2, 0.8, 0, 0, Math.PI * 2); ctx.fill();
}

/** Hay bales: golden cylinders stacked by the pen, twine lines and all. */
export function drawHay(ctx) {
  for (const [i, spot] of HAY_BALES.entries()) {
    const c = tileToScreen(spot.x, spot.y);
    const lift = i === 3 ? -22 : 0;
    groundShadow(ctx, c.x, c.y + 8, 26, 8, 0.14);
    const g = ctx.createLinearGradient(c.x, c.y - 18 + lift, c.x, c.y + 8 + lift);
    g.addColorStop(0, '#f7d67e'); g.addColorStop(0.55, '#f5cd6b'); g.addColorStop(1, '#d99f35');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(c.x, c.y - 4 + lift, 25, 15, 0, 0, Math.PI * 2); ctx.fill();
    // The rolled end: concentric spiral rings on the bale's round face.
    ctx.strokeStyle = 'rgba(166, 112, 30, 0.55)';
    ctx.lineWidth = 1.3;
    for (const rr of [3.2, 6.4, 9.6]) {
      ctx.beginPath(); ctx.ellipse(c.x - 13, c.y - 4 + lift, rr * 0.62, rr, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(160, 110, 30, 0.5)';
    ctx.lineWidth = 1.4;
    for (const dx of [-12, 0, 12]) {
      ctx.beginPath(); ctx.ellipse(c.x + dx, c.y - 4 + lift, 4, 14, 0, 0, Math.PI * 2); ctx.stroke();
    }
    // Straw flecks catching the light along the top.
    ctx.strokeStyle = 'rgba(255, 240, 190, 0.5)';
    ctx.lineWidth = 1;
    for (const dx of [-6, 3, 11]) {
      ctx.beginPath();
      ctx.moveTo(c.x + dx, c.y - 14 + lift);
      ctx.lineTo(c.x + dx + 4, c.y - 16.4 + lift);
      ctx.stroke();
    }
  }
}

/** Lamp posts along the path — unlit by day, glowing in the storm frame. */
export function drawLamp(ctx, spot, glow) {
  const c = tileToScreen(spot.x, spot.y);
  ctx.fillStyle = '#4c4c58';
  ctx.fillRect(c.x - 2, c.y - 46, 4, 46);
  if (glow) {
    const g = ctx.createRadialGradient(c.x, c.y - 52, 2, c.x, c.y - 52, 34);
    g.addColorStop(0, 'rgba(255, 214, 110, 0.75)');
    g.addColorStop(1, 'rgba(255, 214, 110, 0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(c.x, c.y - 52, 34, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#ffd873';
  ctx.fillRect(c.x - 6, c.y - 58, 12, 12);
  ctx.strokeStyle = '#33333d';
  ctx.lineWidth = 2;
  ctx.strokeRect(c.x - 6, c.y - 58, 12, 12);
  ctx.beginPath();
  ctx.moveTo(c.x - 8, c.y - 58); ctx.lineTo(c.x, c.y - 64); ctx.lineTo(c.x + 8, c.y - 58); ctx.closePath();
  ctx.fillStyle = '#33333d'; ctx.fill();
}

/** Old Hatty the scarecrow, arms wide in the top beds. */
export function drawScarecrow(ctx) {
  const c = tileToScreen(SCARECROW.x, SCARECROW.y);
  groundShadow(ctx, c.x, c.y + 6, 18, 6, 0.15);
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(c.x, c.y + 4); ctx.lineTo(c.x, c.y - 44); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(c.x - 24, c.y - 34); ctx.lineTo(c.x + 24, c.y - 38); ctx.stroke();
  const shirt = ctx.createLinearGradient(0, c.y - 40, 0, c.y - 14);
  shirt.addColorStop(0, '#8fb0d4');
  shirt.addColorStop(1, '#64809e');
  ctx.fillStyle = shirt;
  ctx.fillRect(c.x - 9, c.y - 40, 18, 26);
  // Straw poking from the sleeves and collar.
  ctx.strokeStyle = '#e8b64c';
  ctx.lineWidth = 1.6;
  for (const [sx, sy, dx, dy] of [[-24, -34, -5, 3], [24, -38, 5, 3], [0, -41, 2, -4]]) {
    ctx.beginPath(); ctx.moveTo(c.x + sx, c.y + sy); ctx.lineTo(c.x + sx + dx, c.y + sy + dy); ctx.stroke();
  }
  ctx.fillStyle = '#e8b64c';
  ctx.beginPath(); ctx.arc(c.x, c.y - 48, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d9a441';
  ctx.beginPath(); ctx.ellipse(c.x, c.y - 55, 15, 4.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(c.x - 5, c.y - 63, 10, 7);
  ctx.fillStyle = '#3a2a18';
  ctx.beginPath(); ctx.arc(c.x - 3, c.y - 49, 1.3, 0, Math.PI * 2); ctx.arc(c.x + 3, c.y - 49, 1.3, 0, Math.PI * 2); ctx.fill();
}

/** The market stall at the corner: striped awning, crates of produce. */
export function drawStall(ctx) {
  const c = tileToScreen(STALL.x, STALL.y);
  groundShadow(ctx, c.x, c.y + 10, 40, 12);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(c.x - 34, c.y - 30, 6, 40);
  ctx.fillRect(c.x + 28, c.y - 30, 6, 40);
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(c.x - 38, c.y - 12, 76, 10);
  // Crates with produce dots, wood grain on the crate faces.
  const rng = makeRng(hashSeed(STALL.x, STALL.y));
  for (let i = 0; i < 3; i++) {
    const cx = c.x - 30 + i * 24;
    const cg = ctx.createLinearGradient(cx, c.y - 24, cx, c.y - 12);
    cg.addColorStop(0, '#c99a5c');
    cg.addColorStop(1, '#a3763d');
    ctx.fillStyle = cg;
    ctx.fillRect(cx, c.y - 24, 20, 12);
    ctx.strokeStyle = 'rgba(110, 74, 34, 0.45)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx + 1, c.y - 19); ctx.lineTo(cx + 19, c.y - 19);
    ctx.moveTo(cx + 1, c.y - 15); ctx.lineTo(cx + 19, c.y - 15);
    ctx.stroke();
    for (let j = 0; j < 4; j++) {
      ctx.fillStyle = ['#e23c2a', '#f5c542', '#e84a6f'][Math.floor(rng.next() * 3)];
      ctx.beginPath(); ctx.arc(cx + 4 + rng.next() * 12, c.y - 24 + rng.next() * 3, 3.4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.beginPath(); ctx.arc(cx + 3, c.y - 25, 1.1, 0, Math.PI * 2); ctx.fill();
    }
  }
  // Striped awning, then one light pass over it: sun on the top edge,
  // shade where it folds toward the stall.
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i % 2 ? '#f7f1e3' : '#d94f3d';
    ctx.beginPath();
    ctx.moveTo(c.x - 42 + i * 14, c.y - 30);
    ctx.lineTo(c.x - 28 + i * 14, c.y - 30);
    ctx.lineTo(c.x - 22 + i * 14, c.y - 44);
    ctx.lineTo(c.x - 36 + i * 14, c.y - 44);
    ctx.closePath(); ctx.fill();
  }
  const awn = ctx.createLinearGradient(0, c.y - 44, 0, c.y - 29);
  awn.addColorStop(0, 'rgba(255,255,255,0.22)');
  awn.addColorStop(0.7, 'rgba(255,255,255,0)');
  awn.addColorStop(1, 'rgba(90, 30, 10, 0.16)');
  ctx.fillStyle = awn;
  ctx.beginPath();
  ctx.moveTo(c.x - 42, c.y - 30);
  ctx.lineTo(c.x + 42, c.y - 30);
  ctx.lineTo(c.x + 48, c.y - 44);
  ctx.lineTo(c.x - 36, c.y - 44);
  ctx.closePath(); ctx.fill();
}

/** Bench and log pile, small dressing for the farm's quiet corners. */
export function drawBenchAndLogs(ctx) {
  const b = tileToScreen(BENCH.x, BENCH.y);
  groundShadow(ctx, b.x, b.y + 5, 24, 6, 0.14);
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(b.x - 18, b.y - 8, 36, 5);
  ctx.fillStyle = 'rgba(255, 232, 190, 0.35)';
  ctx.fillRect(b.x - 18, b.y - 8, 36, 1.4);
  ctx.fillRect(b.x - 18, b.y - 20, 36, 4);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(b.x - 15, b.y - 4, 4, 8); ctx.fillRect(b.x + 11, b.y - 4, 4, 8);
  ctx.fillRect(b.x - 15, b.y - 20, 4, 12); ctx.fillRect(b.x + 11, b.y - 20, 4, 12);
  const l = tileToScreen(LOG_PILE.x, LOG_PILE.y);
  groundShadow(ctx, l.x, l.y + 8, 30, 9, 0.15);
  for (let i = 0; i < 5; i++) {
    const lx = l.x - 18 + (i % 3) * 15;
    const ly = l.y + 2 - Math.floor(i / 3) * 11;
    ctx.fillStyle = '#8a5a33';
    ctx.beginPath(); ctx.ellipse(lx, ly, 13, 7, 0.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#d9b078';
    ctx.beginPath(); ctx.ellipse(lx + 9, ly - 3, 4.6, 4.6, 0, 0, Math.PI * 2); ctx.fill();
  }
}

/** The trough in the pen: a long box of blue water. */
export function drawTrough(ctx) {
  const c = tileToScreen(TROUGH.x, TROUGH.y);
  groundShadow(ctx, c.x, c.y + 8, 30, 9, 0.15);
  const box = ctx.createLinearGradient(0, c.y - 8, 0, c.y + 6);
  box.addColorStop(0, '#8a5f30');
  box.addColorStop(1, '#64431f');
  ctx.fillStyle = box;
  ctx.fillRect(c.x - 28, c.y - 8, 56, 14);
  // Water with depth: bright sky at the near edge, deep at the back,
  // and two light streaks lying on it.
  const tw = ctx.createLinearGradient(0, c.y - 8, 0, c.y - 3);
  tw.addColorStop(0, PALETTE.waterDeep);
  tw.addColorStop(1, '#7ccbf0');
  ctx.fillStyle = tw;
  ctx.fillRect(c.x - 24, c.y - 8, 48, 5);
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.fillRect(c.x - 18, c.y - 4.4, 16, 1.6);
  ctx.fillStyle = 'rgba(255,255,255,0.3)';
  ctx.fillRect(c.x + 4, c.y - 6.4, 12, 1.2);
}

export { depthOf };
export { plump };
