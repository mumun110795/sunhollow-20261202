// The buildings: the big red barn that anchors the farm's skyline, and the
// little blue shed beside it. Both are drawn as plump iso blocks — front
// and side faces, a steep roof, white trim, and details that read small:
// X-braced doors, a round loft window, a weather vane. The detail pass
// gives them carpentry: stone foundations, corner posts and eave beams,
// per-plank and per-shingle variation, a brick chimney, shutters and
// flower boxes, and the clutter a working farm leans against its walls.

import { PALETTE, TILE_W, TILE_H } from './config.js';
import { tileToScreen, groundShadow } from './iso.js';
import { BARN, SHED } from './farm-layout.js';
import { makeRng, hashSeed } from './random.js';
import { shade, mix, plump } from './render-texture.js';

/** A point on a wall face: f along the P0->P1 base edge, `up` px above it. */
function fp(P0, P1, f, up) {
  return { x: P0.x + (P1.x - P0.x) * f, y: P0.y + (P1.y - P0.y) * f - up };
}

/** A quad on a wall face between f0..f1 and up0..up1 (a window, a shutter). */
function faceQuad(ctx, P0, P1, f0, f1, up0, up1) {
  const a = fp(P0, P1, f0, up0), b = fp(P0, P1, f1, up0);
  const c = fp(P0, P1, f1, up1), d = fp(P0, P1, f0, up1);
  ctx.beginPath();
  ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineTo(c.x, c.y); ctx.lineTo(d.x, d.y);
  ctx.closePath();
  return { a, b, c, d };
}

/** One wall face, volume-shaded: lamplight at the top easing to a grounded
 *  shade at the foot, with vertical plank seams and a lit edge beside each
 *  seam so the boards read as boards, not paint. P0->P1 is the bottom edge.
 *  Each plank also gets its own faint tone, seeded, so no two boards match. */
function wallFace(ctx, P0, P1, h, base) {
  const top = Math.min(P0.y, P1.y) - h;
  const g = ctx.createLinearGradient(0, top, 0, Math.max(P0.y, P1.y));
  g.addColorStop(0, shade(base, 1.13));
  g.addColorStop(0.55, base);
  g.addColorStop(1, shade(base, 0.8));
  ctx.beginPath();
  ctx.moveTo(P0.x, P0.y); ctx.lineTo(P1.x, P1.y); ctx.lineTo(P1.x, P1.y - h); ctx.lineTo(P0.x, P0.y - h);
  ctx.closePath();
  ctx.fillStyle = g;
  ctx.fill();
  ctx.save();
  ctx.clip();
  // Per-plank tone jitter: a whisper of light or shade per board.
  const rng = makeRng(hashSeed(Math.round(P0.x * 3), Math.round(P0.y * 3), Math.round(P1.x)));
  for (let i = 0; i < 8; i++) {
    const f0 = i / 8, f1 = (i + 1) / 8;
    const a = 0.02 + rng.next() * 0.04;
    ctx.fillStyle = rng.chance(0.5) ? `rgba(255, 240, 218, ${a})` : `rgba(38, 8, 2, ${a})`;
    faceQuad(ctx, P0, P1, f0, f1, -2, h + 2);
    ctx.fill();
  }
  for (let i = 1; i < 8; i++) {
    const f = i / 8;
    const bx = P0.x + (P1.x - P0.x) * f, by = P0.y + (P1.y - P0.y) * f;
    ctx.strokeStyle = 'rgba(60, 18, 8, 0.16)';
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(bx, by + 1); ctx.lineTo(bx, by - h); ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 235, 210, 0.07)';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(bx + 1.8, by + 1); ctx.lineTo(bx + 1.8, by - h); ctx.stroke();
    // A nail head where the plank meets the eave beam.
    ctx.fillStyle = 'rgba(40, 10, 4, 0.35)';
    ctx.beginPath(); ctx.arc(bx, by - h + 7, 1.1, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

/** One roof slab: a gradient from the lit ridge down to the shaded eave,
 *  shingle rows with a shadow line and a faint lit lip under each row,
 *  staggered vertical joints between the shingles of every row, and a few
 *  seeded tone patches so the roof is weathered, not printed. */
function roofSlab(ctx, E0, E1, R0, R1, base) {
  const g = ctx.createLinearGradient(R0.x, R0.y, E0.x, E0.y);
  g.addColorStop(0, shade(base, 1.22));
  g.addColorStop(0.6, base);
  g.addColorStop(1, shade(base, 0.74));
  ctx.beginPath();
  ctx.moveTo(E0.x, E0.y); ctx.lineTo(E1.x, E1.y); ctx.lineTo(R1.x, R1.y); ctx.lineTo(R0.x, R0.y);
  ctx.closePath();
  ctx.fillStyle = g;
  ctx.fill();
  ctx.save();
  ctx.clip();
  const rng = makeRng(hashSeed(Math.round(E0.x * 3), Math.round(E0.y * 3), Math.round(R1.x)));
  // Weathering patches first, under the shingle lines.
  for (let i = 0; i < 4; i++) {
    const f = rng.next(), s = 0.15 + rng.next() * 0.6;
    const px = E0.x + (E1.x - E0.x) * s + (R0.x - E0.x) * f;
    const py = E0.y + (E1.y - E0.y) * s + (R0.y - E0.y) * f;
    ctx.fillStyle = rng.chance(0.5) ? 'rgba(255,255,255,0.045)' : 'rgba(0,0,0,0.05)';
    ctx.beginPath(); ctx.ellipse(px, py, 16 + rng.next() * 14, 6 + rng.next() * 5, 0.2, 0, Math.PI * 2); ctx.fill();
  }
  const rows = [0, 0.2, 0.38, 0.56, 0.74, 0.9, 1];
  for (let r = 0; r < rows.length - 1; r++) {
    const fA = rows[r], fB = rows[r + 1];
    // Vertical joints, staggered per row like real shingles.
    const joints = 4 + Math.floor(rng.next() * 2);
    for (let j = 0; j < joints; j++) {
      const s = (j + 0.5 + (r % 2) * 0.4 + rng.range(-0.14, 0.14)) / joints;
      const bx = E0.x + (E1.x - E0.x) * s, by = E0.y + (E1.y - E0.y) * s;
      const tx = R0.x + (R1.x - R0.x) * s, ty = R0.y + (R1.y - R0.y) * s;
      ctx.strokeStyle = 'rgba(0,0,0,0.14)';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(bx + (tx - bx) * fA, by + (ty - by) * fA);
      ctx.lineTo(bx + (tx - bx) * fB, by + (ty - by) * fB);
      ctx.stroke();
    }
  }
  for (const f of [0.2, 0.38, 0.56, 0.74, 0.9]) {
    const lx = E0.x + (R0.x - E0.x) * f, ly = E0.y + (R0.y - E0.y) * f;
    const rx = E1.x + (R1.x - E1.x) * f, ry = E1.y + (R1.y - E1.y) * f;
    ctx.strokeStyle = 'rgba(0,0,0,0.22)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(rx, ry); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(lx, ly + 2.4); ctx.lineTo(rx, ry + 2.4); ctx.stroke();
  }
  ctx.restore();
}

/** The gable: the triangular wall section at one end of the box, between
 *  the wall top and the roof peak. isoBox's walls are rectangles and its
 *  roof slabs meet only at the ridge, so without this fill the meadow
 *  shows through the end of the building as a grass-green triangle.
 *  Shaded like a wall face — lit toward the peak, grounded at the eave —
 *  with vertical plank seams running up into the point. P0->P1 is the
 *  end wall's bottom edge; apex is the ridge end on that wall's plane. */
function gable(ctx, P0, P1, h, apex, base) {
  const t0 = { x: P0.x, y: P0.y - h }, t1 = { x: P1.x, y: P1.y - h };
  const g = ctx.createLinearGradient(0, apex.y, 0, Math.max(t0.y, t1.y));
  g.addColorStop(0, shade(base, 1.13));
  g.addColorStop(0.6, base);
  g.addColorStop(1, shade(base, 0.88));
  ctx.beginPath();
  ctx.moveTo(t0.x, t0.y); ctx.lineTo(t1.x, t1.y); ctx.lineTo(apex.x, apex.y);
  ctx.closePath();
  ctx.fillStyle = g;
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.strokeStyle = 'rgba(60, 18, 8, 0.16)';
  ctx.lineWidth = 1.6;
  for (const f of [0.25, 0.5, 0.75]) {
    const bx = t0.x + (t1.x - t0.x) * f, by = t0.y + (t1.y - t0.y) * f;
    ctx.beginPath(); ctx.moveTo(bx, by + 1); ctx.lineTo(bx, apex.y - 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 235, 210, 0.07)';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(bx + 1.8, by + 1); ctx.lineTo(bx + 1.8, apex.y - 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(60, 18, 8, 0.16)';
    ctx.lineWidth = 1.6;
  }
  ctx.restore();
}

function isoBox(ctx, cx, cy, w, d, h, front, side, roof, wet = false, fascia = PALETTE.trim) {
  // Footprint corners in screen space (w along x axis, d along y axis).
  const p = (dx, dy) => ({ x: cx + (dx - dy) * (TILE_W / 2), y: cy + (dx + dy) * (TILE_H / 2) });
  const A = p(-w / 2, -d / 2), B = p(w / 2, -d / 2), C = p(w / 2, d / 2), D = p(-w / 2, d / 2);
  // Left face (D-C edge, facing viewer-left) and right face (B-C).
  wallFace(ctx, D, C, h, side);
  wallFace(ctx, B, C, h, front);
  // Gables at both ends, drawn before the roof so the slabs' overhang
  // tucks over their tops and only the wall's own triangle shows.
  const ridge = h + Math.min(w, d) * 14;
  const mid = (dx) => ({ x: cx + dx * (TILE_W / 2), y: cy + dx * (TILE_H / 2) - ridge });
  gable(ctx, B, C, h, mid(w / 2), front);
  gable(ctx, A, D, h, mid(-w / 2), side);
  // Roof: two slabs rising to a ridge along the x axis.
  const mA = mid(-w / 2 - 0.3), mB = mid(w / 2 + 0.3);
  const eA = { x: A.x - 8, y: A.y - h + 4 }, eB = { x: B.x + 8, y: B.y - h + 4 };
  const eD = { x: D.x - 8, y: D.y - h + 4 }, eC = { x: C.x + 8, y: C.y - h + 4 };
  roofSlab(ctx, eA, eB, mA, mB, shade(roof, 0.92));
  roofSlab(ctx, eD, eC, mA, mB, roof);
  if (wet) {
    // Rain sheen on the front slab: a cold gloss running off the ridge.
    const wg = ctx.createLinearGradient(mA.x, mA.y, eD.x, eD.y);
    wg.addColorStop(0, 'rgba(216, 236, 255, 0.16)');
    wg.addColorStop(0.7, 'rgba(216, 236, 255, 0.03)');
    wg.addColorStop(1, 'rgba(216, 236, 255, 0)');
    ctx.beginPath();
    ctx.moveTo(eD.x, eD.y); ctx.lineTo(eC.x, eC.y); ctx.lineTo(mB.x, mB.y); ctx.lineTo(mA.x, mA.y);
    ctx.closePath();
    ctx.fillStyle = wg;
    ctx.fill();
  }
  // Fascia boards along both eaves: a pale board with a shadow under it,
  // and barge trim climbing the two sloped ends to the ridge.
  for (const [E0, E1] of [[eA, eB], [eD, eC]]) {
    ctx.strokeStyle = 'rgba(40, 16, 6, 0.35)';
    ctx.lineWidth = 5.4;
    ctx.beginPath(); ctx.moveTo(E0.x, E0.y + 3.4); ctx.lineTo(E1.x, E1.y + 3.4); ctx.stroke();
    ctx.strokeStyle = fascia;
    ctx.lineWidth = 4.4;
    ctx.beginPath(); ctx.moveTo(E0.x, E0.y + 0.6); ctx.lineTo(E1.x, E1.y + 0.6); ctx.stroke();
  }
  ctx.strokeStyle = shade(fascia, 0.92);
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(eA.x, eA.y + 1); ctx.lineTo(mA.x, mA.y + 1);
  ctx.moveTo(eB.x, eB.y + 1); ctx.lineTo(mB.x, mB.y + 1);
  ctx.moveTo(eD.x, eD.y + 1); ctx.lineTo(mA.x, mA.y + 1);
  ctx.moveTo(eC.x, eC.y + 1); ctx.lineTo(mB.x, mB.y + 1);
  ctx.stroke();
  // The ridge cap catches the light.
  ctx.strokeStyle = mix(roof, '#ffffff', 0.4);
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(mA.x, mA.y); ctx.lineTo(mB.x, mB.y); ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(mA.x, mA.y + 2.6); ctx.lineTo(mB.x, mB.y + 2.6); ctx.stroke();
  return { A, B, C, D, h, ridge, mA, mB, eA, eB, eC, eD };
}

/** Stone foundation skirt along a wall's base: a band of set stones with
 *  joints and per-stone tone, so the building stands on something. */
function foundation(ctx, P0, P1, seed) {
  const rng = makeRng(hashSeed(Math.round(P0.x), Math.round(P1.x), seed));
  const H = 10;
  const g = ctx.createLinearGradient(0, P0.y - H, 0, P1.y + 2);
  g.addColorStop(0, '#ddd5c4');
  g.addColorStop(1, PALETTE.stoneDark);
  faceQuad(ctx, P0, P1, -0.01, 1.01, -1, H);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.save();
  faceQuad(ctx, P0, P1, -0.01, 1.01, -1, H);
  ctx.clip();
  // Per-stone tone and the joints between them.
  const stones = 6;
  for (let i = 0; i < stones; i++) {
    const f0 = i / stones;
    ctx.fillStyle = rng.chance(0.5) ? 'rgba(255,252,240,0.10)' : 'rgba(70,60,44,0.10)';
    faceQuad(ctx, P0, P1, f0, f0 + 1 / stones, -1, H);
    ctx.fill();
    if (i > 0) {
      const a = fp(P0, P1, f0, -1), b = fp(P0, P1, f0, H);
      ctx.strokeStyle = 'rgba(84, 72, 54, 0.55)';
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }
  }
  ctx.restore();
  // A lit lip where wall meets stone, and a ground line under it all.
  const t0 = fp(P0, P1, 0, H), t1 = fp(P0, P1, 1, H);
  ctx.strokeStyle = 'rgba(255, 252, 240, 0.5)';
  ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(t0.x, t0.y); ctx.lineTo(t1.x, t1.y); ctx.stroke();
  const b0 = fp(P0, P1, 0, -1), b1 = fp(P0, P1, 1, -1);
  ctx.strokeStyle = 'rgba(52, 40, 16, 0.4)';
  ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(b0.x, b0.y); ctx.lineTo(b1.x, b1.y); ctx.stroke();
}

/** A wooden corner post: shaded beam with a lit face and a cap on top. */
function cornerPost(ctx, P, h, w = 9) {
  const g = ctx.createLinearGradient(P.x - w / 2, 0, P.x + w / 2, 0);
  g.addColorStop(0, '#8a6136');
  g.addColorStop(0.45, '#6e4a26');
  g.addColorStop(1, '#54381c');
  ctx.fillStyle = g;
  ctx.fillRect(P.x - w / 2, P.y - h, w, h);
  ctx.fillStyle = 'rgba(255, 232, 190, 0.35)';
  ctx.fillRect(P.x - w / 2, P.y - h, 1.8, h);
  ctx.fillStyle = 'rgba(52, 32, 10, 0.5)';
  ctx.fillRect(P.x - 0.8, P.y - h * 0.55, 1.1, h * 0.4);
  ctx.fillStyle = '#54381c';
  ctx.fillRect(P.x - w / 2 - 1, P.y - h - 2.4, w + 2, 3);
}

/** The horizontal beam under the eaves, running a wall's full length. */
function eaveBeam(ctx, P0, P1, h, thick = 8) {
  const g = ctx.createLinearGradient(0, fp(P0, P1, 0, h).y, 0, fp(P0, P1, 0, h - thick).y);
  g.addColorStop(0, '#7d5527');
  g.addColorStop(1, '#5d3d1c');
  faceQuad(ctx, P0, P1, -0.005, 1.005, h - thick, h + 0.5);
  ctx.fillStyle = g;
  ctx.fill();
  const a = fp(P0, P1, 0, h + 0.4), b = fp(P0, P1, 1, h + 0.4);
  ctx.strokeStyle = 'rgba(255, 232, 190, 0.4)';
  ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  const c = fp(P0, P1, 0, h - thick), d = fp(P0, P1, 1, h - thick);
  ctx.strokeStyle = 'rgba(40, 24, 6, 0.45)';
  ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.lineTo(d.x, d.y); ctx.stroke();
}

/** A small framed window on a wall face, with a cross frame and glass
 *  that holds the sky. Returns the quad for dressing (flower boxes). */
function faceWindow(ctx, P0, P1, f0, f1, up0, up1) {
  faceQuad(ctx, P0, P1, f0 - 0.018, f1 + 0.018, up0 - 2.4, up1 + 2.4);
  ctx.fillStyle = PALETTE.trim;
  ctx.fill();
  const inner = faceQuad(ctx, P0, P1, f0, f1, up0, up1);
  const gg = ctx.createLinearGradient(inner.d.x, inner.d.y, inner.b.x, inner.b.y);
  gg.addColorStop(0, '#bfe0f2');
  gg.addColorStop(0.6, '#7fb2d9');
  gg.addColorStop(1, '#5d8fb8');
  ctx.fillStyle = gg;
  ctx.fill();
  // Cross frame.
  const midF = (f0 + f1) / 2, midU = (up0 + up1) / 2;
  const v0 = fp(P0, P1, midF, up0), v1 = fp(P0, P1, midF, up1);
  const h0 = fp(P0, P1, f0, midU), h1 = fp(P0, P1, f1, midU);
  ctx.strokeStyle = PALETTE.trim;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(v0.x, v0.y); ctx.lineTo(v1.x, v1.y);
  ctx.moveTo(h0.x, h0.y); ctx.lineTo(h1.x, h1.y);
  ctx.stroke();
  // A diagonal of light on the glass.
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 2.4;
  const s0 = fp(P0, P1, f0 + 0.02, up0 + 3), s1 = fp(P0, P1, f0 + 0.11, up1 - 2);
  ctx.beginPath(); ctx.moveTo(s0.x, s0.y); ctx.lineTo(s1.x, s1.y); ctx.stroke();
  return inner;
}

/** A flower box under a window: wooden trough, leafy spill, bright dots. */
function flowerBox(ctx, P0, P1, f0, f1, up, seed) {
  const rng = makeRng(hashSeed(seed, Math.round(P0.x)));
  faceQuad(ctx, P0, P1, f0, f1, up - 5.4, up);
  ctx.fillStyle = '#7d5527';
  ctx.fill();
  const a = fp(P0, P1, f0, up), b = fp(P0, P1, f1, up);
  ctx.strokeStyle = 'rgba(255, 232, 190, 0.35)';
  ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  // Leafy spill over the trough's lip, then the flowers themselves.
  const n = 7;
  for (let i = 0; i < n; i++) {
    const f = f0 + (f1 - f0) * (i + 0.5) / n;
    const p = fp(P0, P1, f, up + 1.5 + rng.next() * 2);
    plump(ctx, p.x, p.y, 4.6, 3.4, '#38702a', '#57a047');
  }
  for (let i = 0; i < n + 2; i++) {
    const f = f0 + (f1 - f0) * rng.next();
    const p = fp(P0, P1, f, up + 2.4 + rng.next() * 3.4);
    ctx.fillStyle = rng.pick(['#e84a6f', '#ffd94d', '#ffffff', '#ff8a5c']);
    ctx.beginPath(); ctx.arc(p.x, p.y, 1.9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.beginPath(); ctx.arc(p.x - 0.6, p.y - 0.6, 0.7, 0, Math.PI * 2); ctx.fill();
  }
}

/** One wooden barrel, staves and iron bands, drawn at ground point (x, y). */
function barrel(ctx, x, y, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  groundShadow(ctx, 0, 2, 13, 4.4, 0.16);
  const g = ctx.createLinearGradient(-11, 0, 11, 0);
  g.addColorStop(0, '#8a6136');
  g.addColorStop(0.4, '#bd8c52');
  g.addColorStop(1, '#77543a');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-9.5, -17);
  ctx.quadraticCurveTo(-12.4, -7, -9, 1);
  ctx.lineTo(9, 1);
  ctx.quadraticCurveTo(12.4, -7, 9.5, -17);
  ctx.closePath();
  ctx.fill();
  // Stave seams.
  ctx.strokeStyle = 'rgba(70, 45, 18, 0.4)';
  ctx.lineWidth = 1.1;
  for (const dx of [-5, 0, 5]) {
    ctx.beginPath();
    ctx.moveTo(dx * 0.92, -16.6);
    ctx.quadraticCurveTo(dx * 1.14, -7, dx * 0.94, 0.4);
    ctx.stroke();
  }
  // Iron bands.
  ctx.strokeStyle = '#3f3f47';
  ctx.lineWidth = 2.2;
  for (const by of [-13.4, -3.4]) {
    ctx.beginPath();
    ctx.moveTo(-10.6, by);
    ctx.quadraticCurveTo(0, by + 2.6, 10.6, by);
    ctx.stroke();
  }
  // The lid: pale wood with a darker heart.
  ctx.fillStyle = '#d9b078';
  ctx.beginPath(); ctx.ellipse(0, -17, 9.5, 3.6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#bd8c52';
  ctx.beginPath(); ctx.ellipse(0, -17, 5.4, 1.9, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

/** One produce crate: planked faces and an X brace, at ground point (x, y). */
function crate(ctx, x, y, w = 24, h = 15) {
  groundShadow(ctx, x, y + 1, w * 0.62, 4.4, 0.15);
  const g = ctx.createLinearGradient(0, y - h, 0, y);
  g.addColorStop(0, '#c99a5c');
  g.addColorStop(1, '#9a6c38');
  ctx.fillStyle = g;
  ctx.fillRect(x - w / 2, y - h, w, h);
  ctx.strokeStyle = 'rgba(110, 74, 34, 0.55)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(x - w / 2 + 1, y - h / 2); ctx.lineTo(x + w / 2 - 1, y - h / 2);
  ctx.moveTo(x - w / 2 + 1, y - h + 1); ctx.lineTo(x + w / 2 - 1, y - 1);
  ctx.moveTo(x - w / 2 + 1, y - 1); ctx.lineTo(x + w / 2 - 1, y - h + 1);
  ctx.stroke();
  ctx.strokeStyle = '#7d5527';
  ctx.lineWidth = 1.8;
  ctx.strokeRect(x - w / 2, y - h, w, h);
  ctx.fillStyle = 'rgba(255, 240, 200, 0.35)';
  ctx.fillRect(x - w / 2, y - h, w, 1.6);
}

/** The brick chimney on the barn's front slope, with its wisp of smoke. */
function drawChimney(ctx, box, t) {
  const R = { x: box.mA.x + (box.mB.x - box.mA.x) * 0.22, y: box.mA.y + (box.mB.y - box.mA.y) * 0.22 };
  const E = { x: box.eD.x + (box.eC.x - box.eD.x) * 0.22, y: box.eD.y + (box.eC.y - box.eD.y) * 0.22 };
  const bx = R.x + (E.x - R.x) * 0.35, by = R.y + (E.y - R.y) * 0.35;
  const W = 19, H = 36;
  // Side face first (darker), then the front.
  ctx.fillStyle = '#8a4a3a';
  ctx.beginPath();
  ctx.moveTo(bx + W / 2, by + 3); ctx.lineTo(bx + W / 2 + 6, by); ctx.lineTo(bx + W / 2 + 6, by - H + 3); ctx.lineTo(bx + W / 2, by - H + 6);
  ctx.closePath(); ctx.fill();
  const g = ctx.createLinearGradient(bx - W / 2, 0, bx + W / 2, 0);
  g.addColorStop(0, '#b06a52');
  g.addColorStop(1, '#99543f');
  ctx.fillStyle = g;
  ctx.fillRect(bx - W / 2, by - H, W, H + 3);
  // Brick courses: mortar lines across, staggered joints up.
  ctx.save();
  ctx.beginPath(); ctx.rect(bx - W / 2, by - H, W, H + 3); ctx.clip();
  ctx.strokeStyle = 'rgba(240, 224, 200, 0.4)';
  ctx.lineWidth = 1.1;
  for (let yy = by - H + 5; yy < by + 2; yy += 5.4) {
    ctx.beginPath(); ctx.moveTo(bx - W / 2, yy); ctx.lineTo(bx + W / 2, yy); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(90, 40, 26, 0.4)';
  for (let row = 0; row < 7; row++) {
    const yy = by - H + row * 5.4;
    const off = (row % 2) * 5;
    for (const jx of [bx - W / 2 + off + 2, bx - W / 2 + off + 11]) {
      ctx.beginPath(); ctx.moveTo(jx, yy); ctx.lineTo(jx, yy + 5.4); ctx.stroke();
    }
  }
  ctx.restore();
  // Cap slab and the dark mouth.
  ctx.fillStyle = '#cfc7b8';
  ctx.fillRect(bx - W / 2 - 2.4, by - H - 3.4, W + 8, 4.4);
  ctx.fillStyle = '#2e2018';
  ctx.beginPath(); ctx.ellipse(bx + 1, by - H - 3, 6.4, 2.2, 0, 0, Math.PI * 2); ctx.fill();
  // Smoke: three soft puffs climbing and drifting with the breeze.
  for (let i = 0; i < 3; i++) {
    const px = bx + 1 + i * 4.4 + Math.sin(t * 0.6 + i * 1.7) * 2;
    const py = by - H - 10 - i * 11;
    const r = 5.4 + i * 3.8;
    const sg = ctx.createRadialGradient(px, py, r * 0.2, px, py, r);
    sg.addColorStop(0, `rgba(216, 219, 216, ${0.5 - i * 0.1})`);
    sg.addColorStop(0.55, `rgba(238, 238, 234, ${0.34 - i * 0.07})`);
    sg.addColorStop(1, 'rgba(244, 242, 236, 0)');
    ctx.fillStyle = sg;
    ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.fill();
  }
}

/** The big red barn, top-centre: the farm's anchor, as in the postcard. */
export function drawBarn(ctx, t, wet = false) {
  const c = tileToScreen(BARN.x, BARN.y);
  groundShadow(ctx, c.x, c.y + 30, 128, 28, 0.2);
  const box = isoBox(ctx, c.x, c.y, 3.4, 2.4, 86, PALETTE.barnRed, PALETTE.barnRedDark, PALETTE.roof, wet);
  // Carpentry: foundations, eave beams, corner posts on both faces.
  foundation(ctx, box.D, box.C, 11);
  foundation(ctx, box.B, box.C, 23);
  eaveBeam(ctx, box.D, box.C, box.h);
  eaveBeam(ctx, box.B, box.C, box.h);
  cornerPost(ctx, box.D, box.h);
  cornerPost(ctx, box.C, box.h);
  cornerPost(ctx, box.B, box.h);
  drawChimney(ctx, box, t);
  // A square window with a flower box on the side face, and the round
  // attic vent above it, slatted against the birds.
  faceWindow(ctx, box.D, box.C, 0.38, 0.56, 34, 55);
  flowerBox(ctx, box.D, box.C, 0.36, 0.58, 31.5, 5);
  const vent = fp(box.D, box.C, 0.74, 68);
  ctx.fillStyle = PALETTE.trim;
  ctx.beginPath(); ctx.arc(vent.x, vent.y, 7.4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#4a3423';
  ctx.beginPath(); ctx.arc(vent.x, vent.y, 5.2, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = PALETTE.trim;
  ctx.lineWidth = 1.4;
  for (const dy of [-2.6, 0, 2.6]) {
    const p0 = fp(box.D, box.C, 0.74, 68 - dy);
    ctx.beginPath(); ctx.moveTo(p0.x - 4.6, p0.y); ctx.lineTo(p0.x + 4.6, p0.y); ctx.stroke();
  }
  // Big X-braced door on the right face.
  const doorX = box.B.x + (box.C.x - box.B.x) * 0.52;
  const doorY = box.B.y + (box.C.y - box.B.y) * 0.52;
  const doorPath = () => {
    ctx.beginPath();
    ctx.moveTo(doorX - 20, doorY - 4);
    ctx.lineTo(doorX + 6, doorY + 9);
    ctx.lineTo(doorX + 6, doorY - 39);
    ctx.lineTo(doorX - 20, doorY - 52);
    ctx.closePath();
  };
  // Door boards: lit at the top-left, shaded at the foot, seams across.
  const dg = ctx.createLinearGradient(doorX - 20, doorY - 52, doorX + 6, doorY + 9);
  dg.addColorStop(0, '#b8442f');
  dg.addColorStop(0.55, '#a33327');
  dg.addColorStop(1, '#7e271c');
  doorPath();
  ctx.fillStyle = dg;
  ctx.fill();
  ctx.save();
  doorPath();
  ctx.clip();
  ctx.strokeStyle = 'rgba(50, 12, 6, 0.28)';
  ctx.lineWidth = 1.6;
  for (const f of [0.33, 0.66]) {
    const ly = doorY - 52 + 61 * f;
    ctx.beginPath(); ctx.moveTo(doorX - 22, ly - 7); ctx.lineTo(doorX + 8, ly + 6); ctx.stroke();
  }
  ctx.restore();
  // Bevel: a dark seat under the frame, the white frame, then the X drawn
  // with its own shadow pass so the braces sit proud of the boards.
  doorPath();
  ctx.strokeStyle = PALETTE.trim;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(50, 12, 6, 0.35)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(doorX - 18.6, doorY - 50.6); ctx.lineTo(doorX + 7.4, doorY - 2.6);
  ctx.moveTo(doorX - 18.6, doorY - 2.6); ctx.lineTo(doorX + 7.4, doorY - 50.6);
  ctx.stroke();
  ctx.strokeStyle = PALETTE.trim;
  ctx.beginPath();
  ctx.moveTo(doorX - 20, doorY - 52); ctx.lineTo(doorX + 6, doorY - 4);
  ctx.moveTo(doorX - 20, doorY - 4); ctx.lineTo(doorX + 6, doorY - 52);
  ctx.stroke();
  // Ironwork: two hinge straps reaching in from the frame, and a ring
  // handle with its mounting plate. Bilinear corners of the door quad:
  const TL = { x: doorX - 20, y: doorY - 52 }, TR = { x: doorX + 6, y: doorY - 39 };
  const BR = { x: doorX + 6, y: doorY + 9 }, BL = { x: doorX - 20, y: doorY - 4 };
  const dPt = (fx, fy) => {
    const topX = TL.x + (TR.x - TL.x) * fx, topY = TL.y + (TR.y - TL.y) * fx;
    const botX = BL.x + (BR.x - BL.x) * fx, botY = BL.y + (BR.y - BL.y) * fx;
    return { x: topX + (botX - topX) * fy, y: topY + (botY - topY) * fy };
  };
  ctx.fillStyle = '#3a3a42';
  for (const fy of [0.22, 0.72]) {
    const p1 = dPt(0.03, fy), p2 = dPt(0.46, fy), p3 = dPt(0.46, fy + 0.09), p4 = dPt(0.03, fy + 0.09);
    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.lineTo(p3.x, p3.y); ctx.lineTo(p4.x, p4.y);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#23232a';
    for (const fx of [0.08, 0.4]) {
      const bp = dPt(fx, fy + 0.045);
      ctx.beginPath(); ctx.arc(bp.x, bp.y, 1.3, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#3a3a42';
  }
  const hp = dPt(0.84, 0.52);
  ctx.fillStyle = '#23232a';
  ctx.beginPath(); ctx.arc(hp.x, hp.y - 3, 2.4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#2c2c33';
  ctx.lineWidth = 1.9;
  ctx.beginPath(); ctx.arc(hp.x, hp.y + 1.6, 3.6, 0, Math.PI * 2); ctx.stroke();
  // Round loft window, lamplit: a warm halo, then glass that glows.
  const glow = ctx.createRadialGradient(doorX - 6, doorY - 66, 2, doorX - 6, doorY - 66, 24);
  glow.addColorStop(0, 'rgba(255, 196, 96, 0.5)');
  glow.addColorStop(1, 'rgba(255, 196, 96, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(doorX - 6, doorY - 66, 24, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = PALETTE.trim;
  ctx.beginPath(); ctx.arc(doorX - 6, doorY - 66, 9, 0, Math.PI * 2); ctx.fill();
  const glass = ctx.createRadialGradient(doorX - 8, doorY - 69, 1, doorX - 6, doorY - 66, 7);
  glass.addColorStop(0, '#ffedb0');
  glass.addColorStop(0.6, '#f7b955');
  glass.addColorStop(1, '#c47b2d');
  ctx.fillStyle = glass;
  ctx.beginPath(); ctx.arc(doorX - 6, doorY - 66, 6, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = PALETTE.trim;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(doorX - 12, doorY - 66); ctx.lineTo(doorX, doorY - 66);
  ctx.moveTo(doorX - 6, doorY - 72); ctx.lineTo(doorX - 6, doorY - 60);
  ctx.stroke();
  // Shutters flanking the loft window, slatted, in the barn's dark red —
  // and its own little flower box under the sill.
  for (const [f0, f1] of [[0.435, 0.495], [0.655, 0.715]]) {
    faceQuad(ctx, box.B, box.C, f0, f1, 57, 81);
    ctx.fillStyle = PALETTE.barnRedDark;
    ctx.fill();
    ctx.save();
    faceQuad(ctx, box.B, box.C, f0, f1, 57, 81);
    ctx.clip();
    ctx.strokeStyle = 'rgba(40, 8, 4, 0.4)';
    ctx.lineWidth = 1.3;
    for (const up of [62, 67, 72, 77]) {
      const s0 = fp(box.B, box.C, f0, up), s1 = fp(box.B, box.C, f1, up);
      ctx.beginPath(); ctx.moveTo(s0.x, s0.y); ctx.lineTo(s1.x, s1.y); ctx.stroke();
    }
    ctx.restore();
    faceQuad(ctx, box.B, box.C, f0, f1, 57, 81);
    ctx.strokeStyle = 'rgba(255, 240, 220, 0.35)';
    ctx.lineWidth = 1.1;
    ctx.stroke();
  }
  flowerBox(ctx, box.B, box.C, 0.475, 0.675, 50.5, 9);
  // A lantern hangs by the door on its bracket — lit in the storm.
  const lp = fp(box.B, box.C, 0.3, 74);
  ctx.strokeStyle = '#33333d';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(lp.x, lp.y + 8); ctx.lineTo(lp.x, lp.y); ctx.lineTo(lp.x + 6, lp.y); ctx.stroke();
  if (wet) {
    const lg = ctx.createRadialGradient(lp.x + 6, lp.y + 8, 1, lp.x + 6, lp.y + 8, 17);
    lg.addColorStop(0, 'rgba(255, 205, 100, 0.65)');
    lg.addColorStop(1, 'rgba(255, 205, 100, 0)');
    ctx.fillStyle = lg;
    ctx.beginPath(); ctx.arc(lp.x + 6, lp.y + 8, 17, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = wet ? '#ffd873' : '#c8b98f';
  ctx.fillRect(lp.x + 2.6, lp.y + 3.4, 6.8, 8.6);
  ctx.strokeStyle = '#33333d';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(lp.x + 2.6, lp.y + 3.4, 6.8, 8.6);
  ctx.beginPath();
  ctx.moveTo(lp.x + 1.6, lp.y + 3.4); ctx.lineTo(lp.x + 6, lp.y + 0.6); ctx.lineTo(lp.x + 10.4, lp.y + 3.4);
  ctx.closePath();
  ctx.fillStyle = '#33333d';
  ctx.fill();
  // Barrels and a crate stack against the side wall, by the path.
  const bp = fp(box.D, box.C, 0.3, 0);
  barrel(ctx, bp.x + 2, bp.y + 15, 0.92);
  barrel(ctx, bp.x + 27, bp.y + 19, 1);
  crate(ctx, bp.x - 27, bp.y + 18, 23, 14);
  crate(ctx, bp.x - 25, bp.y + 4.5, 19, 12);
  // Weather vane with a rooster on top, turning a little in the breeze.
  const vx = c.x + 6, vy = c.y - box.ridge - 4;
  ctx.strokeStyle = '#33333d';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(vx, vy + 10); ctx.lineTo(vx, vy - 8); ctx.stroke();
  const ang = Math.sin(t * 0.7) * 0.4;
  ctx.beginPath();
  ctx.moveTo(vx - Math.cos(ang) * 9, vy - 8 - Math.sin(ang) * 3);
  ctx.lineTo(vx + Math.cos(ang) * 9, vy - 8 + Math.sin(ang) * 3);
  ctx.stroke();
  // The rooster: tail arcs, plump body, head with a comb, all silhouette.
  ctx.save();
  ctx.translate(vx, vy - 11);
  ctx.rotate(Math.sin(ang) * 0.3);
  ctx.fillStyle = '#33333d';
  ctx.beginPath(); ctx.ellipse(0, 0, 4.6, 3.1, -0.15, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#33333d';
  ctx.lineWidth = 1.7;
  for (const a of [-0.5, -0.95, -1.4]) {
    ctx.beginPath();
    ctx.moveTo(-3.6, -1);
    ctx.quadraticCurveTo(-7.6, -3.4 + a * 2, -8.6, -6.4 + a * 2.6);
    ctx.stroke();
  }
  ctx.beginPath(); ctx.arc(4.3, -3.1, 2.1, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(3.4, -5.2, 1.1, 0, Math.PI * 2); ctx.arc(5.2, -5.4, 1.2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(6.2, -3.1); ctx.lineTo(8.6, -2.2); ctx.lineTo(6.2, -1.4);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

/** The little blue shed with the grey roof, left of the barn. */
export function drawShed(ctx, wet = false) {
  const c = tileToScreen(SHED.x, SHED.y);
  groundShadow(ctx, c.x, c.y + 14, 44, 12, 0.18);
  const box = isoBox(ctx, c.x, c.y, 1.5, 1.3, 46, '#7fa8c9', '#6789ab', '#6b6b78', wet, PALETTE.woodDark);
  // The shed gets the same carpentry at its scale.
  foundation(ctx, box.D, box.C, 31);
  foundation(ctx, box.B, box.C, 47);
  eaveBeam(ctx, box.D, box.C, box.h, 6);
  eaveBeam(ctx, box.B, box.C, box.h, 6);
  cornerPost(ctx, box.D, box.h, 7);
  cornerPost(ctx, box.C, box.h, 7);
  cornerPost(ctx, box.B, box.h, 7);
  // Moss creeping over the front slope's eave and one patch mid-roof.
  const mossAt = (f, s) => ({
    x: box.eD.x + (box.eC.x - box.eD.x) * f + (box.mA.x - box.eD.x) * s,
    y: box.eD.y + (box.eC.y - box.eD.y) * f + (box.mA.y - box.eD.y) * s,
  });
  for (const [f, s, r] of [[0.18, 0.1, 10], [0.5, 0.06, 12], [0.82, 0.12, 9], [0.38, 0.42, 8]]) {
    const mp = mossAt(f, s);
    plump(ctx, mp.x, mp.y, r, r * 0.5, 'rgba(46, 84, 34, 0.5)', 'rgba(74, 118, 54, 0.5)');
  }
  // Its own little window on the side face.
  faceWindow(ctx, box.D, box.C, 0.36, 0.6, 21, 35);
  const doorX = box.B.x + (box.C.x - box.B.x) * 0.5;
  const doorY = box.B.y + (box.C.y - box.B.y) * 0.5;
  const sg = ctx.createLinearGradient(doorX - 9, doorY - 28, doorX + 7, doorY + 6);
  sg.addColorStop(0, '#fffaf0');
  sg.addColorStop(1, '#d9cfb6');
  ctx.fillStyle = sg;
  ctx.beginPath();
  ctx.moveTo(doorX - 9, doorY - 2);
  ctx.lineTo(doorX + 7, doorY + 6);
  ctx.lineTo(doorX + 7, doorY - 20);
  ctx.lineTo(doorX - 9, doorY - 28);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#6789ab';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(doorX - 9, doorY - 28); ctx.lineTo(doorX + 7, doorY - 2);
  ctx.moveTo(doorX - 9, doorY - 2); ctx.lineTo(doorX + 7, doorY - 28);
  ctx.stroke();
  // A knob on the shed door.
  ctx.fillStyle = '#54381c';
  ctx.beginPath(); ctx.arc(doorX + 3.4, doorY - 8, 1.7, 0, Math.PI * 2); ctx.fill();
  // A ladder leaning on the side wall, and the fork and rake beside it.
  const lad = fp(box.D, box.C, 0.3, 0);
  const ladTop = fp(box.D, box.C, 0.3, 43);
  const off = { x: -7, y: 13 };
  ctx.strokeStyle = 'rgba(52, 32, 10, 0.3)';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(lad.x + off.x + 3, lad.y + off.y + 2); ctx.lineTo(ladTop.x + 3, ladTop.y + 2);
  ctx.stroke();
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 3;
  for (const s of [-4.6, 4.6]) {
    ctx.beginPath();
    ctx.moveTo(lad.x + off.x + s * 0.89, lad.y + off.y + s * 0.45);
    ctx.lineTo(ladTop.x + s * 0.89, ladTop.y + s * 0.45);
    ctx.stroke();
  }
  ctx.lineWidth = 2.4;
  for (let i = 1; i <= 5; i++) {
    const f = i / 6;
    const rx = lad.x + off.x + (ladTop.x - lad.x - off.x) * f;
    const ry = lad.y + off.y + (ladTop.y - lad.y - off.y) * f;
    ctx.beginPath();
    ctx.moveTo(rx - 4.1, ry - 2.05); ctx.lineTo(rx + 4.1, ry + 2.05);
    ctx.stroke();
  }
  // Fork and rake leaning by the front corner.
  const tb = fp(box.B, box.C, 0.14, 0);
  ctx.strokeStyle = '#8a6136';
  ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(tb.x - 3, tb.y + 3); ctx.lineTo(tb.x + 3, tb.y - 34); ctx.stroke();
  ctx.strokeStyle = '#4c4c58';
  ctx.lineWidth = 1.7;
  for (const dx of [-3.4, 0, 3.4]) {
    ctx.beginPath(); ctx.moveTo(tb.x + 3 + dx * 0.4, tb.y - 33); ctx.lineTo(tb.x + 3 + dx, tb.y - 40); ctx.stroke();
  }
  ctx.strokeStyle = '#8a6136';
  ctx.beginPath(); ctx.moveTo(tb.x + 8, tb.y + 4); ctx.lineTo(tb.x + 13, tb.y - 30); ctx.stroke();
  ctx.strokeStyle = '#4c4c58';
  ctx.beginPath(); ctx.moveTo(tb.x + 9.4, tb.y - 31); ctx.lineTo(tb.x + 16.6, tb.y - 28.6); ctx.stroke();
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 5; i++) {
    const f = i / 4;
    ctx.beginPath();
    ctx.moveTo(tb.x + 9.8 + 6.4 * f, tb.y - 30.8 + 2 * f);
    ctx.lineTo(tb.x + 10.6 + 6.4 * f, tb.y - 27.4 + 2 * f);
    ctx.stroke();
  }
}
