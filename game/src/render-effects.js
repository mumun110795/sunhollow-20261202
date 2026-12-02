// Weather and sparkle: storm clouds banking over the farm, two depths of
// rain, lightning wash, harvest sparkles and the little +coins floaters
// that answer every action at once (criterion: feel and polish).

import { makeRng, hashSeed } from './random.js';
import { VIEW } from './config.js';

/** Dark plump storm clouds along the top of the farm, seeded and still. */
export function drawStormClouds(ctx, seed) {
  const rng = makeRng(hashSeed(seed, 99));
  for (let i = 0; i < 9; i++) {
    const cx = 60 + i * 148 + rng.range(-24, 24);
    const cy = 66 + rng.range(-8, 16);
    const r = 44 + rng.next() * 30;
    const g = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.4, r * 0.2, cx, cy, r * 1.1);
    g.addColorStop(0, '#6d7686');
    g.addColorStop(1, '#454c5c');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(cx, cy, r, r * 0.52, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + r * 0.5, cy + 6, r * 0.7, r * 0.4, 0, 0, Math.PI * 2); ctx.fill();
  }
}

/** Rain in two sheets; `t` scrolls it. Deterministic in shot mode (t fixed). */
export function drawRain(ctx, t, heavy = true) {
  ctx.strokeStyle = 'rgba(190, 220, 250, 0.55)';
  ctx.lineWidth = 1.6;
  const drops = heavy ? 130 : 70;
  const rng = makeRng(4242);
  ctx.beginPath();
  for (let i = 0; i < drops; i++) {
    const bx = rng.next() * VIEW.width;
    const by = rng.next() * VIEW.height;
    const fall = (t * 620 + i * 37) % (VIEW.height + 60);
    const y = (by + fall) % (VIEW.height + 40) - 20;
    ctx.moveTo(bx, y);
    ctx.lineTo(bx - 3.4, y + 13);
  }
  ctx.stroke();
}

/** A soft dark wash for storm light, with a warm pool left on the farm. */
export function drawStormShade(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, 800);
  g.addColorStop(0, 'rgba(30, 38, 58, 0.42)');
  g.addColorStop(0.45, 'rgba(30, 38, 58, 0.16)');
  g.addColorStop(1, 'rgba(30, 38, 58, 0.05)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
}

/** The frame's light, laid over the finished world (never the HUD): on a
 *  fair day a warm sun-glow from the top-left, a breath of shade pooling
 *  at the far corner, and a gentle vignette; in the storm the same
 *  vignette deeper, plus a cold wet sheen across the top of the frame. */
export function drawLightPass(ctx, storm) {
  if (storm) {
    const sheen = ctx.createLinearGradient(0, 60, 0, 420);
    sheen.addColorStop(0, 'rgba(205, 226, 248, 0.07)');
    sheen.addColorStop(1, 'rgba(205, 226, 248, 0)');
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    vignette(ctx, 'rgba(8, 12, 22, 0.26)');
    return;
  }
  const sun = ctx.createRadialGradient(215, 95, 40, 215, 95, 660);
  sun.addColorStop(0, 'rgba(255, 219, 138, 0.16)');
  sun.addColorStop(0.55, 'rgba(255, 219, 138, 0.06)');
  sun.addColorStop(1, 'rgba(255, 219, 138, 0)');
  ctx.fillStyle = sun;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  const far = ctx.createLinearGradient(1280, 800, 620, 300);
  far.addColorStop(0, 'rgba(38, 58, 26, 0.10)');
  far.addColorStop(1, 'rgba(38, 58, 26, 0)');
  ctx.fillStyle = far;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  vignette(ctx, 'rgba(26, 38, 14, 0.17)');
}

function vignette(ctx, edge) {
  const g = ctx.createRadialGradient(640, 390, 470, 640, 390, 1010);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, edge);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
}

/** Golden sparkles over a point — used on ripe beds and coin gains. */
export function drawSparkles(ctx, sx, sy, t, seed = 0) {
  const rng = makeRng(hashSeed(seed, 7));
  ctx.fillStyle = 'rgba(255, 224, 130, 0.95)';
  for (let i = 0; i < 5; i++) {
    const a = rng.next() * Math.PI * 2 + t * 1.4;
    const r = 8 + rng.next() * 9;
    const x = sx + Math.cos(a) * r;
    const y = sy - 8 + Math.sin(a) * r * 0.5 - (t * 6 % 4);
    const s = 1.6 + rng.next() * 1.6;
    ctx.beginPath();
    ctx.moveTo(x, y - s * 1.8); ctx.lineTo(x + s * 0.5, y - s * 0.4); ctx.lineTo(x + s * 1.8, y);
    ctx.lineTo(x + s * 0.5, y + s * 0.4); ctx.lineTo(x, y + s * 1.8); ctx.lineTo(x - s * 0.5, y + s * 0.4);
    ctx.lineTo(x - s * 1.8, y); ctx.lineTo(x - s * 0.5, y - s * 0.4);
    ctx.closePath(); ctx.fill();
  }
}
