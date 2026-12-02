// The beds and what grows in them. A bed is a raised soil diamond with
// furrow rows; moisture darkens the soil so yesterday's watering is still
// visible today. Every crop is recognisable at every stage: seed dots,
// sprout, leafy growth, and a ripe stage heavy with its own fruit.

import { PALETTE } from './config.js';
import { tileToScreen, diamond } from './iso.js';
import { makeRng, hashSeed } from './random.js';
import { CROP_BY_ID, stageOf } from './crops.js';
import { speckle, glossyFruit } from './render-texture.js';

/** One bed: wooden frame, furrowed soil, wetness you can read at a glance. */
export function drawBedSoil(ctx, bed) {
  const c = tileToScreen(bed.x, bed.y);
  const rng = makeRng(hashSeed(bed.x * 13, bed.y * 29));
  const wet = bed.moisture / 100;
  const base = soilRgb(wet);
  const rgb = ([r, g, b]) => `rgb(${r}, ${g}, ${b})`;
  const scale = (f) => base.map((v) => Math.max(0, Math.min(255, Math.round(v * f))));
  // Wooden frame, lit on its top rim, dark at its foot.
  ctx.save();
  diamond(ctx, bed.x, bed.y, -2);
  const frame = ctx.createLinearGradient(0, c.y - 26, 0, c.y + 26);
  frame.addColorStop(0, '#96683a');
  frame.addColorStop(0.5, PALETTE.woodDark);
  frame.addColorStop(1, '#5f3f1e');
  ctx.fillStyle = frame;
  ctx.fill();
  // Soil: a gradient across the diamond — sunlit at the back rim, deeper
  // toward the front, and the whole thing darkened by moisture.
  diamond(ctx, bed.x, bed.y, 2);
  const soil = ctx.createLinearGradient(0, c.y - 22, 0, c.y + 22);
  soil.addColorStop(0, rgb(scale(1.14)));
  soil.addColorStop(0.5, rgb(base));
  soil.addColorStop(1, rgb(scale(0.76)));
  ctx.fillStyle = soil;
  ctx.fill();
  ctx.clip();
  // Furrow rows, embossed: a dark cut with a lit ridge just below it, the
  // cut deepening as the soil gets wetter.
  for (let i = -2; i <= 2; i++) {
    ctx.strokeStyle = `rgba(255, 232, 190, ${0.10 + wet * 0.05})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(c.x - 34, c.y + i * 7 - 0.6);
    ctx.lineTo(c.x + 34, c.y + i * 7 + 5.4);
    ctx.stroke();
    ctx.strokeStyle = `rgba(46, 26, 10, ${0.34 + wet * 0.18})`;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(c.x - 34, c.y + i * 7 - 3);
    ctx.lineTo(c.x + 34, c.y + i * 7 + 3);
    ctx.stroke();
  }
  speckle(ctx, rng, c.x - 36, c.y - 17, 72, 34, 30, ['rgba(0,0,0,0.12)', 'rgba(255,235,190,0.12)'], 2);
  ctx.restore();
  // Inner shadow where the soil meets the frame's front edge.
  diamond(ctx, bed.x, bed.y, 3);
  ctx.strokeStyle = 'rgba(40, 22, 8, 0.20)';
  ctx.lineWidth = 2;
  ctx.stroke();
  return c;
}

function soilRgb(wet) {
  // Lerp the soil colour toward its wet tone by moisture.
  const dry = [138, 90, 51], wetC = [112, 76, 42];
  return dry.map((v, i) => Math.round(v + (wetC[i] - v) * wet));
}

function leaves(ctx, x, y, s, colour, rng) {
  // Two tones per leaf: a shaded blade, then a smaller lit blade laid over
  // its top-left, so a plant reads as layered foliage, not a green star.
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + rng.next() * 0.5;
    const lx = x + Math.cos(a) * s * 0.5, ly = y - s * 0.3 + Math.sin(a) * s * 0.2;
    ctx.fillStyle = shadeLeaf(colour, 0.78);
    ctx.beginPath();
    ctx.ellipse(lx + 0.7, ly + 0.9, s * 0.55, s * 0.26, a, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.ellipse(lx, ly, s * 0.55, s * 0.26, a, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.beginPath();
    ctx.ellipse(lx - s * 0.14, ly - s * 0.1, s * 0.3, s * 0.13, a, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Darken/lighten a #rrggbb leaf colour by a plain multiplier. */
function shadeLeaf(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const c = (v) => Math.max(0, Math.min(255, Math.round(v * f)));
  return `rgb(${c(n >> 16)}, ${c((n >> 8) & 255)}, ${c(n & 255)})`;
}

function fruitDots(ctx, x, y, n, colour, r, rng, spread = 13) {
  for (let i = 0; i < n; i++) {
    const fx = x - spread + rng.next() * spread * 2;
    const fy = y - 4 - rng.next() * 12;
    glossyFruit(ctx, fx, fy, r, colour);
  }
}

/** The crop itself, drawn for its stage: 0 seed, 1 sprout, 2 growing, 3 ripe. */
export function drawCrop(ctx, bed, t) {
  if (!bed.crop) return;
  const crop = CROP_BY_ID[bed.crop];
  const stage = stageOf(bed);
  const c = tileToScreen(bed.x, bed.y);
  const rng = makeRng(hashSeed(bed.x * 41, bed.y * 17));
  const bob = Math.sin(t * 1.6 + bed.x * 2 + bed.y) * 0.7;
  const spots = [{ dx: -22, dy: 4 }, { dx: 0, dy: 10 }, { dx: 22, dy: 4 }, { dx: -10, dy: -5 }, { dx: 11, dy: -5 }];

  if (stage === 0) {
    ctx.fillStyle = '#e8dcc0';
    for (const s of spots) {
      ctx.beginPath(); ctx.arc(c.x + s.dx, c.y + s.dy, 1.8, 0, Math.PI * 2); ctx.fill();
    }
    return;
  }
  if (stage === 1) {
    for (const s of spots) {
      ctx.strokeStyle = crop.leaf;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(c.x + s.dx, c.y + s.dy);
      ctx.quadraticCurveTo(c.x + s.dx - 2, c.y + s.dy - 6, c.x + s.dx - 4, c.y + s.dy - 7);
      ctx.moveTo(c.x + s.dx, c.y + s.dy);
      ctx.quadraticCurveTo(c.x + s.dx + 2, c.y + s.dy - 6, c.x + s.dx + 4, c.y + s.dy - 7);
      ctx.stroke();
    }
    return;
  }
  const ripe = stage === 3;
  const s = ripe ? 1.45 : 1.05;
  for (const spot of spots) {
    const x = c.x + spot.dx, y = c.y + spot.dy + bob * 0.3;
    drawPlant(ctx, crop, x, y, s, ripe, rng);
  }
  if (ripe) {
    // A soft golden glint over ripe beds — harvest reads at a glance.
    ctx.fillStyle = 'rgba(255, 214, 110, 0.10)';
    diamond(ctx, bed.x, bed.y, 3);
    ctx.fill();
  }
}

function drawPlant(ctx, crop, x, y, s, ripe, rng) {
  switch (crop.kind) {
    case 'root': {
      leaves(ctx, x, y, 9 * s, crop.leaf, rng);
      if (ripe) {
        ctx.fillStyle = crop.fruit;
        ctx.beginPath(); ctx.ellipse(x, y + 1, 5.5, 4, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.5)';
        ctx.beginPath(); ctx.ellipse(x - 1.6, y - 0.6, 2, 1.3, 0, 0, Math.PI * 2); ctx.fill();
      }
      break;
    }
    case 'leafy': {
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        ctx.fillStyle = i % 2 ? crop.leaf : crop.fruit;
        ctx.beginPath();
        ctx.ellipse(x + Math.cos(a) * 5 * s, y - 3 + Math.sin(a) * 2.4, 6.4 * s, 3.6 * s, a * 0.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = crop.fruit;
      ctx.beginPath(); ctx.arc(x, y - 4, 4.4 * s, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case 'berry': {
      leaves(ctx, x, y, 10 * s, crop.leaf, rng);
      if (ripe) fruitDots(ctx, x, y, 4, crop.fruit, 3.1, rng);
      break;
    }
    case 'vine': {
      ctx.strokeStyle = '#7a5a33';
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(x, y + 2); ctx.lineTo(x, y - 16 * s); ctx.stroke();
      leaves(ctx, x, y - 8 * s, 9 * s, crop.leaf, rng);
      if (ripe) fruitDots(ctx, x, y - 2, 3, crop.fruit, 3.6, rng, 9);
      break;
    }
    case 'flower': {
      ctx.strokeStyle = crop.leaf;
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(x, y + 2); ctx.lineTo(x, y - 20 * s); ctx.stroke();
      leaves(ctx, x, y, 8 * s, crop.leaf, rng);
      if (ripe) {
        ctx.fillStyle = '#8a5a33';
        ctx.beginPath(); ctx.arc(x, y - 24 * s, 6.4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = crop.fruit;
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          ctx.beginPath();
          ctx.ellipse(x + Math.cos(a) * 7.4, y - 24 * s + Math.sin(a) * 7.4, 3.6, 2.2, a, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      break;
    }
    case 'stalk': {
      ctx.strokeStyle = crop.leaf;
      ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(x, y + 2); ctx.lineTo(x, y - 24 * s); ctx.stroke();
      ctx.lineWidth = 1.6;
      for (const dy of [-8, -15, -21]) {
        ctx.beginPath();
        ctx.moveTo(x, y + dy * s);
        ctx.quadraticCurveTo(x - 8, y + (dy - 3) * s, x - 10, y + (dy + 3) * s);
        ctx.moveTo(x, y + dy * s);
        ctx.quadraticCurveTo(x + 8, y + (dy - 3) * s, x + 10, y + (dy + 3) * s);
        ctx.stroke();
      }
      if (ripe) {
        ctx.fillStyle = crop.fruit;
        ctx.beginPath(); ctx.ellipse(x + 4, y - 13 * s, 3.2, 6, 0.5, 0, Math.PI * 2); ctx.fill();
      }
      break;
    }
    case 'gourd': {
      ctx.strokeStyle = crop.leaf;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(x - 12, y + 3);
      ctx.quadraticCurveTo(x, y - 3, x + 12, y + 3);
      ctx.stroke();
      leaves(ctx, x - 7, y, 8 * s, crop.leaf, rng);
      leaves(ctx, x + 7, y, 8 * s, crop.leaf, rng);
      if (ripe) {
        ctx.fillStyle = crop.fruit;
        ctx.beginPath(); ctx.ellipse(x, y + 1, 8.6, 5.6, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(120, 50, 0, 0.35)';
        ctx.lineWidth = 1.2;
        for (const dx of [-4, 0, 4]) {
          ctx.beginPath(); ctx.ellipse(x + dx, y + 1, 1.6, 5.2, 0, 0, Math.PI * 2); ctx.stroke();
        }
        ctx.fillStyle = 'rgba(255,255,255,0.45)';
        ctx.beginPath(); ctx.ellipse(x - 2.6, y - 1, 2.6, 1.5, 0, 0, Math.PI * 2); ctx.fill();
      }
      break;
    }
    default: break;
  }
}
