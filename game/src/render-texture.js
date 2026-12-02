// Painterly helpers shared by every renderer: seeded speckles, grass tufts,
// flower flecks, planks and stones — the texture kit that keeps any surface
// from ever reading as a flat fill.

import { makeRng } from './random.js';

/** Scatter tiny two-tone flecks inside a rect (deterministic per seed). */
export function speckle(ctx, rng, x, y, w, h, count, colours, size = 2) {
  for (let i = 0; i < count; i++) {
    ctx.fillStyle = colours[Math.floor(rng.next() * colours.length)];
    const s = size * (0.6 + rng.next() * 0.8);
    ctx.fillRect(x + rng.next() * w, y + rng.next() * h, s, s * 0.6);
  }
}

/** Little three-blade grass tufts along a band. */
export function grassTufts(ctx, rng, x, y, w, count, tone = '#5da344') {
  ctx.strokeStyle = tone;
  ctx.lineWidth = 1.6;
  for (let i = 0; i < count; i++) {
    const gx = x + rng.next() * w;
    const gy = y + rng.next() * 6;
    const h = 4 + rng.next() * 5;
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.lineTo(gx - 2, gy - h);
    ctx.moveTo(gx + 2, gy);
    ctx.lineTo(gx + 3, gy - h * 0.8);
    ctx.moveTo(gx, gy);
    ctx.lineTo(gx, gy - h - 1);
    ctx.stroke();
  }
}

/** Flower flecks: a dot of colour with a lighter heart. */
export function flowerFlecks(ctx, rng, x, y, w, h, count) {
  const petals = ['#ffffff', '#ffd7e8', '#ffe066', '#ffb3c8'];
  for (let i = 0; i < count; i++) {
    const fx = x + rng.next() * w;
    const fy = y + rng.next() * h;
    ctx.fillStyle = petals[Math.floor(rng.next() * petals.length)];
    ctx.beginPath(); ctx.arc(fx, fy, 1.8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f7b731';
    ctx.beginPath(); ctx.arc(fx, fy, 0.8, 0, Math.PI * 2); ctx.fill();
  }
}

/** A rounded blob with a lighter top — the base of every plump sprite. */
export function plump(ctx, cx, cy, rx, ry, base, light) {
  const g = ctx.createRadialGradient(cx - rx * 0.3, cy - ry * 0.45, rx * 0.2, cx, cy, rx * 1.05);
  g.addColorStop(0, light);
  g.addColorStop(1, base);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

/** Soft dark outline used sparingly to keep sprites readable when shrunk. */
export function outline(ctx, alpha = 0.22) {
  ctx.strokeStyle = `rgba(58, 42, 24, ${alpha})`;
  ctx.lineWidth = 1.4;
  ctx.stroke();
}

function rgbOf(hex) {
  return [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
}

function hexOf([r, g, b]) {
  const c = (v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
  return `#${c(r)}${c(g)}${c(b)}`;
}

/** Multiply a hex colour toward black (f < 1) or white (f > 1). */
export function shade(hex, f) {
  const [r, g, b] = rgbOf(hex);
  if (f <= 1) return hexOf([r * f, g * f, b * f]);
  const t = Math.min(1, f - 1);
  return hexOf([r + (255 - r) * t, g + (255 - g) * t, b + (255 - b) * t]);
}

/** Blend two hex colours: t = 0 gives a, t = 1 gives b. */
export function mix(a, b, t) {
  const ca = rgbOf(a), cb = rgbOf(b);
  return hexOf(ca.map((v, i) => v + (cb[i] - v) * t));
}

/** A large soft tonal blotch — a radial gradient that melts into whatever
 *  is under it. The painterly patchiness of real ground and foliage. */
export function blotch(ctx, cx, cy, r, colour, alpha) {
  const [cr, cg, cb] = rgbOf(colour);
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(1, 0.62);
  const g = ctx.createRadialGradient(0, 0, r * 0.1, 0, 0, r);
  g.addColorStop(0, `rgba(${cr}, ${cg}, ${cb}, ${alpha})`);
  g.addColorStop(1, `rgba(${cr}, ${cg}, ${cb}, 0)`);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** One glossy fruit: a soft contact shadow, a radial-lit body, a specular
 *  dot. Shared by orchard fruit and crop fruit so both read as round. */
export function glossyFruit(ctx, fx, fy, r, colour) {
  ctx.fillStyle = 'rgba(28, 56, 18, 0.28)';
  ctx.beginPath(); ctx.arc(fx + r * 0.32, fy + r * 0.48, r * 0.92, 0, Math.PI * 2); ctx.fill();
  const g = ctx.createRadialGradient(fx - r * 0.38, fy - r * 0.42, r * 0.2, fx, fy, r * 1.05);
  g.addColorStop(0, shade(colour, 1.38));
  g.addColorStop(0.55, colour);
  g.addColorStop(1, shade(colour, 0.78));
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(fx, fy, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  ctx.beginPath(); ctx.arc(fx - r * 0.34, fy - r * 0.38, r * 0.3, 0, Math.PI * 2); ctx.fill();
}
