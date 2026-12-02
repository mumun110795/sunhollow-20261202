// The orchard: rounded apple trees heavy with red fruit, plus one golden
// plum tree by the shed. Every tree is grown from its own seed — height,
// canopy spread, cluster layout and fruit load all vary — but the same
// seed grows the same tree on every run. Canopies are built from dozens
// of small shaded leaf clusters in three tones over a dark underside,
// with branches reaching up into them from a bark-striped trunk.

import { tileToScreen, groundShadow } from './iso.js';
import { makeRng, hashSeed } from './random.js';
import { plump, glossyFruit, shade } from './render-texture.js';

export function drawTree(ctx, spot, t, golden = false, scale = 1) {
  if (scale !== 1) {
    const c0 = tileToScreen(spot.x, spot.y);
    ctx.save();
    ctx.translate(c0.x, c0.y + 5);
    ctx.scale(scale, scale);
    ctx.translate(-c0.x, -(c0.y + 5));
    drawTreeFull(ctx, spot, t, golden);
    ctx.restore();
    return;
  }
  drawTreeFull(ctx, spot, t, golden);
}

/** One leaf cluster: a gradient blob with two solid satellite puffs, so
 *  the canopy reads as bunches of leaves, not a single moulded ball. */
function cluster(ctx, x, y, r, base, light, rng) {
  plump(ctx, x, y, r, r * 0.82, base, light);
  ctx.fillStyle = shade(base, 1.12);
  ctx.beginPath();
  ctx.ellipse(x - r * 0.52, y + r * 0.3, r * 0.52, r * 0.42, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = shade(light, 1.05);
  ctx.beginPath();
  ctx.ellipse(x + r * 0.4, y - r * 0.34, r * 0.44, r * 0.36, -0.3, 0, Math.PI * 2);
  ctx.fill();
  void rng;
}

function drawTreeFull(ctx, spot, t, golden) {
  const c = tileToScreen(spot.x, spot.y);
  const rng = makeRng(hashSeed(Math.round(spot.x * 10), Math.round(spot.y * 10)));
  // This tree's own proportions, rolled once from its seed.
  const hScale = 0.88 + rng.next() * 0.3;      // trunk + canopy height
  const spread = 0.9 + rng.next() * 0.28;      // canopy width
  const fruitCount = 15 + Math.floor(rng.next() * 10);
  const lean = rng.range(-3, 3);
  groundShadow(ctx, c.x, c.y + 7, 46 * spread, 13, 0.18);

  // Root flares where the trunk meets the grass.
  ctx.fillStyle = '#6e4525';
  for (const a of [-0.9, -0.25, 0.45, 1.05]) {
    ctx.beginPath();
    ctx.ellipse(c.x + Math.sin(a) * 6.4, c.y + 4.4 - Math.abs(Math.sin(a)) * 1.4, 4.6, 2.1, a * 0.7, 0, Math.PI * 2);
    ctx.fill();
  }
  // Trunk, then bark: darker vertical stripes following its curve, a lit
  // stripe down the sunny side, and one knot with its ring.
  const topX = c.x - 2 + lean, topY = c.y - 36 * hScale;
  ctx.strokeStyle = '#7a4a26';
  ctx.lineWidth = 8.6;
  ctx.beginPath();
  ctx.moveTo(c.x, c.y + 5);
  ctx.quadraticCurveTo(c.x + 2, c.y - 19 * hScale, topX, topY);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(84, 50, 22, 0.55)';
  ctx.lineWidth = 1.5;
  for (const off of [-2.2, 1.8]) {
    ctx.beginPath();
    ctx.moveTo(c.x + off, c.y + 3);
    ctx.quadraticCurveTo(c.x + 2 + off * 0.8, c.y - 19 * hScale, topX + off * 0.7, topY + 3);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(214, 164, 110, 0.55)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(c.x - 2.6, c.y + 3);
  ctx.quadraticCurveTo(c.x - 0.6, c.y - 19 * hScale, topX - 2.2, topY + 2);
  ctx.stroke();
  const knotY = c.y - (13 + rng.next() * 7) * hScale;
  ctx.fillStyle = '#5d3a1e';
  ctx.beginPath(); ctx.ellipse(c.x + 2.6, knotY, 2.3, 3.1, 0.2, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(214, 164, 110, 0.5)';
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.ellipse(c.x + 2.6, knotY, 3.4, 4.3, 0.2, 0, Math.PI * 2); ctx.stroke();

  // Canopy geometry for this tree.
  const sway = Math.sin(t * 0.9 + spot.x) * 1.2;
  const ccx = c.x + lean + sway, ccy = c.y - 74 * hScale;
  const crx = 54 * spread, cry = 42 * hScale;

  // Branches: from the trunk top out into the canopy's four quarters,
  // drawn before the leaves so the clusters swallow their ends.
  ctx.strokeStyle = '#6e4525';
  const branchEnds = [
    { dx: -0.55, dy: -0.25 }, { dx: 0.5, dy: -0.4 }, { dx: -0.15, dy: -0.62 }, { dx: 0.28, dy: 0.05 },
  ];
  for (const b of branchEnds) {
    ctx.lineWidth = 4.4;
    ctx.beginPath();
    ctx.moveTo(topX, topY + 2);
    ctx.quadraticCurveTo(
      topX + b.dx * crx * 0.5, topY + b.dy * cry * 0.6 - 4,
      ccx + b.dx * crx, ccy + b.dy * cry);
    ctx.stroke();
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(ccx + b.dx * crx * 0.96, ccy + b.dy * cry);
    ctx.lineTo(ccx + b.dx * crx * 1.14, ccy + b.dy * cry - 5);
    ctx.stroke();
  }

  // The canopy itself: three passes of clusters — a dark underside the
  // light never reaches, the mid masses, then bright bunches where the
  // sun lands (top-left). Positions are seeded inside the canopy ellipse.
  const inCanopy = (bias) => {
    const a = rng.next() * Math.PI * 2;
    const rr = Math.sqrt(rng.next());
    return {
      x: ccx + Math.cos(a) * rr * crx * 0.82,
      y: ccy + Math.sin(a) * rr * cry * 0.8 + bias,
    };
  };
  for (let i = 0; i < 9; i++) {
    const p = inCanopy(cry * 0.34);
    cluster(ctx, p.x, p.y, 13 + rng.next() * 7, '#2f6124', '#3f7d2e', rng);
  }
  for (let i = 0; i < 12; i++) {
    const p = inCanopy(0);
    const dark = rng.chance(0.4);
    cluster(ctx, p.x, p.y, 11 + rng.next() * 6.4, dark ? '#4c8a34' : '#5da344', dark ? '#5da344' : '#7cc35f', rng);
  }
  for (let i = 0; i < 8; i++) {
    // Lit clusters hug the top-left rim.
    const a = rng.range(Math.PI * 0.75, Math.PI * 1.45);
    const rr = 0.55 + rng.next() * 0.4;
    cluster(ctx, ccx + Math.cos(a) * rr * crx * 0.82, ccy + Math.sin(a) * rr * cry * 0.8,
      8 + rng.next() * 5, '#6cb350', '#9bd67e', rng);
  }
  // Individual leaves at the rim, catching the light one by one.
  for (let i = 0; i < 7; i++) {
    const a = rng.next() * Math.PI * 2;
    const lx = ccx + Math.cos(a) * crx * 0.94, ly = ccy + Math.sin(a) * cry * 0.9;
    ctx.fillStyle = rng.chance(0.5) ? '#7cc35f' : '#57a047';
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(a + 0.6);
    ctx.beginPath(); ctx.ellipse(0, 0, 3.6, 1.8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  // Fruit: glossy rounds in varied sizes with stems, heavier toward the
  // sunny rim and the canopy's lower edge where they hang into view.
  const fruit = golden ? '#ffd94d' : '#e83a3a';
  for (let i = 0; i < fruitCount; i++) {
    const a = rng.next() * Math.PI * 2;
    const rr = 0.28 + Math.sqrt(rng.next()) * 0.58;
    const fx = ccx + Math.cos(a) * rr * crx * 0.88;
    const fy = ccy + Math.sin(a) * rr * cry * 0.86 + (rr > 0.78 ? 3 : 0);
    const r = 3.4 + rng.next() * 2.4;
    ctx.strokeStyle = 'rgba(84, 50, 22, 0.8)';
    ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.moveTo(fx, fy - r + 0.6); ctx.lineTo(fx + 0.8, fy - r - 2.2); ctx.stroke();
    glossyFruit(ctx, fx, fy, r, fruit);
  }
  // Fallen fruit under the canopy, resting in the grass.
  for (let i = 0; i < 3; i++) {
    const fx = c.x + rng.range(-30, 32) * spread;
    const fy = c.y + 5.4 + rng.next() * 3.6;
    ctx.fillStyle = 'rgba(28, 56, 18, 0.25)';
    ctx.beginPath(); ctx.ellipse(fx + 1, fy + 1.4, 3.6, 1.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = shade(fruit, 0.92);
    ctx.beginPath(); ctx.arc(fx, fy, 2.9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath(); ctx.arc(fx - 1, fy - 1, 1, 0, Math.PI * 2); ctx.fill();
  }
}
