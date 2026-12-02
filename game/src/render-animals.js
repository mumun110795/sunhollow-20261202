// The animals, drawn plump and front-facing like the postcard: cows with
// big eyes and pink muzzles, hens that peck, Bram the dog at his corner,
// the fox who counts hens, and crows that circle the corn. All original
// sprites, all soft-shaded shapes with a lighter top. The detail pass
// gives every animal its own markings: each cow's spot pattern is rolled
// from its seed, hens wear scalloped feathers and fan tails, the dog has
// a collar and an eye patch, the fox gets legs, socks and an eye glint.

import { tileToScreen, groundShadow } from './iso.js';
import { makeRng, hashSeed } from './random.js';
import { plump, shade } from './render-texture.js';

/** An irregular patch: a few overlapping ellipses read as one marking. */
function patch(ctx, x, y, r, rng, colour) {
  ctx.fillStyle = colour;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.ellipse(x + rng.range(-r * 0.4, r * 0.4), y + rng.range(-r * 0.26, r * 0.26),
      r * rng.range(0.45, 0.75), r * rng.range(0.3, 0.5), rng.range(-0.5, 0.5), 0, Math.PI * 2);
    ctx.fill();
  }
}

/** A SUNHOLLOW cow: brown body with its own seeded spot pattern, cream
 *  face, big eyes, pink muzzle, horns. The lead cow wears the red collar
 *  and the bell; one of the others shows an udder. */
export function drawCow(ctx, spot, t, seedPhase = 0) {
  const c = tileToScreen(spot.x, spot.y);
  const rng = makeRng(hashSeed(777, Math.round(seedPhase * 10) + 3));
  const lead = seedPhase < 0.01;
  const udderCow = Math.abs(seedPhase - 1.7) < 0.01;
  ctx.save();
  ctx.translate(c.x, c.y);
  ctx.scale(1.3, 1.3);
  ctx.translate(-c.x, -c.y);
  const bob = Math.sin(t * 1.3 + seedPhase) * 1.1;
  const graze = Math.sin(t * 0.43 + seedPhase * 2) > 0.55;
  groundShadow(ctx, c.x, c.y + 10, 30, 10);
  // Legs with knee shading and dark hooves.
  for (const dx of [-16, -7, 9, 18]) {
    ctx.fillStyle = '#8a5f36';
    ctx.fillRect(c.x + dx - 2.4, c.y - 2, 4.8, 13);
    ctx.fillStyle = 'rgba(74, 40, 12, 0.3)';
    ctx.fillRect(c.x + dx - 2.4, c.y + 3.4, 4.8, 2.2);
    ctx.fillStyle = '#4c3016';
    ctx.fillRect(c.x + dx - 2.6, c.y + 8.6, 5.2, 2.8);
  }
  // The udder, tucked under the belly between the back legs (one cow).
  if (udderCow) {
    ctx.fillStyle = '#e2a0aa';
    ctx.beginPath(); ctx.ellipse(c.x + 13, c.y - 1 + bob, 6.6, 4.6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#d18b96';
    ctx.beginPath();
    ctx.arc(c.x + 10.4, c.y + 2.4 + bob, 1.3, 0, Math.PI * 2);
    ctx.arc(c.x + 15.4, c.y + 2.4 + bob, 1.3, 0, Math.PI * 2);
    ctx.fill();
  }
  // Body, then this cow's own markings and volume inside its silhouette:
  // seeded patches first, then a sheen along the back and shade pooling
  // at the belly, so the cow is a round animal.
  plump(ctx, c.x, c.y - 14 + bob, 27, 16, '#a9713d', '#c08a4e');
  ctx.save();
  ctx.beginPath(); ctx.ellipse(c.x, c.y - 14 + bob, 27, 16, 0, 0, Math.PI * 2); ctx.clip();
  const patchCount = 3 + Math.floor(rng.next() * 3);
  for (let i = 0; i < patchCount; i++) {
    patch(ctx, c.x + rng.range(-17, 18), c.y - 14 + bob + rng.range(-7, 7),
      rng.range(4.6, 8.4), rng, rng.chance(0.62) ? 'rgba(244, 234, 216, 0.72)' : 'rgba(96, 58, 26, 0.42)');
  }
  const belly = ctx.createLinearGradient(0, c.y - 30 + bob, 0, c.y + 2 + bob);
  belly.addColorStop(0, 'rgba(255, 240, 210, 0.16)');
  belly.addColorStop(0.4, 'rgba(255, 240, 210, 0)');
  belly.addColorStop(0.78, 'rgba(74, 40, 12, 0.14)');
  belly.addColorStop(1, 'rgba(74, 40, 12, 0.38)');
  ctx.fillStyle = belly;
  ctx.fillRect(c.x - 28, c.y - 31 + bob, 56, 34);
  ctx.restore();
  ctx.fillStyle = 'rgba(255,244,220,0.5)';
  ctx.beginPath(); ctx.ellipse(c.x - 8, c.y - 20 + bob, 8, 6, 0.4, 0, Math.PI * 2); ctx.fill();
  // Tail with a dark tuft at its swinging end.
  const tailEnd = { x: c.x + 29, y: c.y + 1 + Math.sin(t * 2 + seedPhase) * 2 };
  ctx.strokeStyle = '#8a5f36';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(c.x + 26, c.y - 22 + bob);
  ctx.quadraticCurveTo(c.x + 32, c.y - 10, tailEnd.x, tailEnd.y);
  ctx.stroke();
  ctx.fillStyle = '#5d3a1e';
  ctx.beginPath(); ctx.ellipse(tailEnd.x, tailEnd.y + 2.6, 3.1, 4.6, 0.25, 0, Math.PI * 2); ctx.fill();
  // The lead cow's red collar, sitting at the neck before the head.
  const hy = c.y - 18 + bob + (graze ? 9 : 0);
  const hx = c.x - 30;
  if (lead) {
    ctx.save();
    ctx.translate(c.x - 24.5, c.y - 13 + bob + (graze ? 5 : 0));
    ctx.rotate(0.42);
    ctx.fillStyle = '#c23b2a';
    ctx.beginPath(); ctx.ellipse(0, 0, 6.4, 10.4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255, 220, 190, 0.4)';
    ctx.beginPath(); ctx.ellipse(-2.4, 0, 1.7, 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  // Head, lowered when grazing — radial-lit like the body.
  plump(ctx, hx, hy, 13.5, 11, '#e6d5b4', '#fdf6e3');
  // Ears and horns, pink inside.
  ctx.fillStyle = '#e8d3ae';
  ctx.beginPath(); ctx.ellipse(hx - 13, hy - 6, 6, 3.6, -0.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(hx + 12, hy - 7, 6, 3.6, 0.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e5a3b4';
  ctx.beginPath(); ctx.ellipse(hx - 12.6, hy - 5.8, 3.4, 1.9, -0.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(hx + 11.8, hy - 6.8, 3.4, 1.9, 0.5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#e8ddc4';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(hx - 8, hy - 9); ctx.quadraticCurveTo(hx - 12, hy - 15, hx - 9, hy - 17);
  ctx.moveTo(hx + 8, hy - 9); ctx.quadraticCurveTo(hx + 12, hy - 15, hx + 9, hy - 17);
  ctx.stroke();
  // Muzzle: the big pink nose of the postcard, lit from above with a
  // damp highlight along its top edge, nostrils, and a mouth line under.
  plump(ctx, hx - 2, hy + 5, 9.6, 6.4, shade('#f2a7b8', 0.88), '#f9cdd6');
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.beginPath(); ctx.ellipse(hx - 4, hy + 1.6, 4.6, 1.7, -0.15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d97e94';
  ctx.beginPath(); ctx.arc(hx - 5.4, hy + 5, 1.7, 0, Math.PI * 2); ctx.arc(hx + 1.6, hy + 5, 1.7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(140, 60, 75, 0.55)';
  ctx.beginPath(); ctx.ellipse(hx - 5.4, hy + 5, 0.8, 0.55, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(hx + 1.6, hy + 5, 0.8, 0.55, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(160, 84, 100, 0.65)';
  ctx.lineWidth = 1.1;
  ctx.beginPath(); ctx.arc(hx - 2, hy + 7.6, 3.6, Math.PI * 0.2, Math.PI * 0.8); ctx.stroke();
  // Big eyes, with lashes.
  for (const dx of [-6.4, 4.4]) {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(hx + dx, hy - 3.4, 3.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2c1c10';
    ctx.beginPath(); ctx.arc(hx + dx + 0.6, hy - 3.2, 1.9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(hx + dx + 1.2, hy - 4, 0.8, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#2c1c10';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(hx + dx - 2.4, hy - 6.2); ctx.lineTo(hx + dx - 3.6, hy - 7.6);
    ctx.moveTo(hx + dx + 0.2, hy - 6.7); ctx.lineTo(hx + dx + 0.2, hy - 8.3);
    ctx.moveTo(hx + dx + 2.6, hy - 6.1); ctx.lineTo(hx + dx + 3.9, hy - 7.3);
    ctx.stroke();
  }
  // Bell — on the lead cow it hangs from her collar strap.
  if (lead) {
    ctx.strokeStyle = '#8a2a1e';
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(c.x - 21.4, c.y - 5 + bob); ctx.lineTo(c.x - 18.6, c.y - 8.4 + bob); ctx.stroke();
  }
  ctx.fillStyle = '#f2b33d';
  ctx.beginPath(); ctx.arc(c.x - 17, c.y - 6 + bob, 3.4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(120, 70, 10, 0.6)';
  ctx.beginPath(); ctx.arc(c.x - 17, c.y - 4.4 + bob, 1.2, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

/** A hen: white plump body in scalloped feathers, red comb and wattle,
 *  a fanned tail, pecking at the seeds spilt in front of her. The first
 *  hen of the flock keeps two chicks at her side. */
export function drawHen(ctx, spot, t, phase = 0) {
  const c = tileToScreen(spot.x, spot.y);
  const peck = Math.sin(t * 2.2 + phase) > 0.72;
  groundShadow(ctx, c.x, c.y + 5, 11, 4, 0.14);
  // Fanned tail feathers behind the body.
  for (const [dx, dy, rot] of [[-10.4, -8.6, -0.7], [-11.8, -6, -0.25], [-11.2, -3.2, 0.2]]) {
    ctx.fillStyle = '#e9dfc9';
    ctx.save();
    ctx.translate(c.x + dx, c.y + dy);
    ctx.rotate(rot);
    ctx.beginPath(); ctx.ellipse(0, 0, 5.6, 2.6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(178, 158, 120, 0.6)';
    ctx.lineWidth = 0.9;
    ctx.beginPath(); ctx.moveTo(-4.6, 0); ctx.lineTo(4.4, 0); ctx.stroke();
    ctx.restore();
  }
  plump(ctx, c.x, c.y - 4, 10.5, 8, '#f4efe4', '#ffffff');
  // Feather scallops: three rows of little arcs over the body and wing.
  ctx.save();
  ctx.beginPath(); ctx.ellipse(c.x, c.y - 4, 10.5, 8, 0, 0, Math.PI * 2); ctx.clip();
  ctx.strokeStyle = 'rgba(186, 166, 130, 0.55)';
  ctx.lineWidth = 1.05;
  for (let row = 0; row < 3; row++) {
    const yy = c.y - 7.6 + row * 3.3;
    for (let k = -1; k <= 1; k++) {
      ctx.beginPath(); ctx.arc(c.x + k * 6.6 + (row % 2) * 3, yy, 3.3, Math.PI * 0.12, Math.PI * 0.88); ctx.stroke();
    }
  }
  ctx.restore();
  // The wing, with its own scalloped edge.
  ctx.fillStyle = '#efe7d6';
  ctx.beginPath(); ctx.ellipse(c.x - 3.4, c.y - 4.6, 6, 4.4, -0.35, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(186, 166, 130, 0.6)';
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.arc(c.x - 4.4, c.y - 3.6, 3.4, Math.PI * 0.1, Math.PI * 0.8); ctx.stroke();
  ctx.beginPath(); ctx.arc(c.x - 1.4, c.y - 2.8, 3, Math.PI * 0.1, Math.PI * 0.8); ctx.stroke();
  const hy = c.y - 11 + (peck ? 3.4 : 0);
  const hx = c.x + 8 + (peck ? 2.4 : 0);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(hx, hy, 5.6, 0, Math.PI * 2); ctx.fill();
  // Comb: three red bumps; wattle swinging under the beak.
  ctx.fillStyle = '#e23c2a';
  ctx.beginPath();
  ctx.arc(hx - 2.2, hy - 5, 2, 0, Math.PI * 2);
  ctx.arc(hx + 0.6, hy - 6.1, 2.5, 0, Math.PI * 2);
  ctx.arc(hx + 3.2, hy - 5, 1.9, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath(); ctx.ellipse(hx + 3.2, hy + 3.6, 1.7, 2.5, 0.2, 0, Math.PI * 2); ctx.fill();
  // Beak with a shaded lower mandible.
  ctx.fillStyle = '#f5a623';
  ctx.beginPath();
  ctx.moveTo(hx + 5, hy - 0.6); ctx.lineTo(hx + 9.4, hy + 1); ctx.lineTo(hx + 5, hy + 2.4); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#dd8f1c';
  ctx.beginPath();
  ctx.moveTo(hx + 5, hy + 1.1); ctx.lineTo(hx + 8.6, hy + 1.6); ctx.lineTo(hx + 5, hy + 2.9); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#2c1c10';
  ctx.beginPath(); ctx.arc(hx + 1.4, hy - 1.4, 1.3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(hx + 1.9, hy - 1.9, 0.5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#e8a13c';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(c.x - 2, c.y + 3); ctx.lineTo(c.x - 2, c.y + 6);
  ctx.moveTo(c.x + 3, c.y + 3); ctx.lineTo(c.x + 3, c.y + 6);
  ctx.stroke();
  // Spilt seeds in front of her — the reason for all the pecking.
  ctx.fillStyle = '#d9a441';
  for (const [dx, dy] of [[13, 5.6], [16.4, 6.6], [11.2, 7.2]]) {
    ctx.beginPath(); ctx.ellipse(c.x + dx, c.y + dy, 1.3, 0.8, 0.4, 0, Math.PI * 2); ctx.fill();
  }
  // Two chicks trail the first hen: yellow fluff, dot eyes, tiny beaks.
  if (phase === 0) {
    for (const [dx, dy, s] of [[17.5, 2.2, 1], [23.4, 4.6, 0.78]]) {
      const kx = c.x + dx, ky = c.y + dy;
      groundShadow(ctx, kx, ky + 2.6, 5.4 * s, 1.9 * s, 0.12);
      plump(ctx, kx, ky - 1.4 * s, 4.6 * s, 3.9 * s, '#f2c53d', '#ffe066');
      ctx.fillStyle = '#ffe98a';
      ctx.beginPath(); ctx.arc(kx + 2.6 * s, ky - 4.4 * s, 2.7 * s, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f5a623';
      ctx.beginPath();
      ctx.moveTo(kx + 4.9 * s, ky - 4.6 * s); ctx.lineTo(kx + 7 * s, ky - 3.8 * s); ctx.lineTo(kx + 4.9 * s, ky - 3.2 * s);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#2c1c10';
      ctx.beginPath(); ctx.arc(kx + 3.2 * s, ky - 4.8 * s, 0.75 * s, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#e8a13c';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(kx - 1 * s, ky + 2 * s); ctx.lineTo(kx - 1 * s, ky + 3.6 * s);
      ctx.moveTo(kx + 1.4 * s, ky + 2 * s); ctx.lineTo(kx + 1.4 * s, ky + 3.6 * s);
      ctx.stroke();
    }
  }
}

/** Bram the dog: brown-and-white with a patch over one eye, a red collar
 *  with a brass tag, sitting proud at the stall corner, tongue out. */
export function drawDog(ctx, spot, t) {
  const c = tileToScreen(spot.x, spot.y);
  groundShadow(ctx, c.x, c.y + 7, 16, 5.4, 0.15);
  plump(ctx, c.x, c.y - 6, 13, 10, '#b0713a', '#c98d4e');
  // A dark saddle spot across his back.
  ctx.fillStyle = 'rgba(122, 74, 32, 0.6)';
  ctx.beginPath(); ctx.ellipse(c.x - 4.6, c.y - 10.4, 6.4, 4.4, -0.3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f4ead8';
  ctx.beginPath(); ctx.ellipse(c.x + 2, c.y - 4, 7.4, 6.4, 0, 0, Math.PI * 2); ctx.fill();
  // The collar, drawn before the head so the head sits over its top.
  ctx.save();
  ctx.translate(c.x + 5.4, c.y - 11.6);
  ctx.rotate(0.35);
  ctx.fillStyle = '#c23b2a';
  ctx.beginPath(); ctx.ellipse(0, 0, 8.2, 4.6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255, 220, 190, 0.45)';
  ctx.beginPath(); ctx.ellipse(0, -1.8, 7.6, 1.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#f2b33d';
  ctx.beginPath(); ctx.arc(c.x + 8.6, c.y - 7.2, 1.9, 0, Math.PI * 2); ctx.fill();
  const hx = c.x + 9, hy = c.y - 17 + Math.sin(t * 1.8) * 0.6;
  plump(ctx, hx, hy, 8.6, 8.6, '#b57a3e', '#d69e58');
  // Ears with pale inners.
  ctx.fillStyle = '#8a5a2a';
  ctx.beginPath(); ctx.ellipse(hx - 7.6, hy - 3, 3.6, 6.4, 0.4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(hx + 7.8, hy - 3, 3.6, 6.4, -0.4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d9a06a';
  ctx.beginPath(); ctx.ellipse(hx - 7.2, hy - 2.6, 1.8, 4.2, 0.4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(hx + 7.4, hy - 2.6, 1.8, 4.2, -0.4, 0, Math.PI * 2); ctx.fill();
  // The patch over his left eye, then the muzzle on top of everything.
  ctx.fillStyle = 'rgba(122, 74, 32, 0.75)';
  ctx.beginPath(); ctx.ellipse(hx - 3.6, hy - 2.4, 4.1, 4.5, 0.15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f4ead8';
  ctx.beginPath(); ctx.ellipse(hx + 1.6, hy + 3.4, 5.4, 4.2, 0, 0, Math.PI * 2); ctx.fill();
  // Tongue, lolling at the muzzle's corner.
  ctx.fillStyle = '#e88ca0';
  ctx.beginPath(); ctx.ellipse(hx + 5.2, hy + 6.2 + Math.sin(t * 3) * 0.3, 1.9, 3, 0.25, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(190, 90, 110, 0.7)';
  ctx.lineWidth = 0.8;
  ctx.beginPath(); ctx.moveTo(hx + 5.2, hy + 4); ctx.lineTo(hx + 5.4, hy + 8); ctx.stroke();
  ctx.fillStyle = '#33302c';
  ctx.beginPath(); ctx.arc(hx + 3.6, hy + 1.8, 2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  ctx.beginPath(); ctx.arc(hx + 4.2, hy + 1.2, 0.7, 0, Math.PI * 2); ctx.fill();
  for (const dx of [-3.4, 3.8]) {
    ctx.fillStyle = '#2c1c10';
    ctx.beginPath(); ctx.arc(hx + dx, hy - 2.6, 1.7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(hx + dx + 0.55, hy - 3.15, 0.55, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = '#b0713a';
  ctx.lineWidth = 3.4;
  const wag = Math.sin(t * 6) * 3;
  ctx.beginPath();
  ctx.moveTo(c.x - 12, c.y - 8);
  ctx.quadraticCurveTo(c.x - 19, c.y - 12, c.x - 17, c.y - 17 + wag);
  ctx.stroke();
}

/** The fox: low, orange, watching the pen from the grass edge — brush
 *  tail with a white tip, dark socks, cream cheeks, amber glinting eyes. */
export function drawFox(ctx, spot, t) {
  const c = tileToScreen(spot.x, spot.y);
  const creep = Math.sin(t * 0.8) * 2;
  groundShadow(ctx, c.x, c.y + 7, 20, 6, 0.16);
  // Legs first, dark-socked, so the body settles over their tops.
  ctx.fillStyle = '#8a4a1c';
  for (const dx of [-12, -5, 8, 14]) ctx.fillRect(c.x + dx + creep - 1.7, c.y - 1.4, 3.4, 7.6);
  ctx.fillStyle = '#4c2a10';
  for (const dx of [-12, -5, 8, 14]) ctx.fillRect(c.x + dx + creep - 1.9, c.y + 4.2, 3.8, 2.2);
  plump(ctx, c.x + creep, c.y - 8, 19, 9.4, '#d96c26', '#ef8a3a');
  // A darker saddle along his back and a cream chest at the front.
  ctx.save();
  ctx.beginPath(); ctx.ellipse(c.x + creep, c.y - 8, 19, 9.4, 0, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = 'rgba(140, 58, 14, 0.35)';
  ctx.beginPath(); ctx.ellipse(c.x + creep - 2, c.y - 15.4, 15, 4.6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(253, 246, 224, 0.9)';
  ctx.beginPath(); ctx.ellipse(c.x + 15 + creep, c.y - 3.4, 6, 5, 0.3, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // Big brush tail, shaded, with its white tip and a dark band between.
  plump(ctx, c.x - 21 + creep, c.y - 7, 10, 6, '#d96c26', '#ef8a3a');
  ctx.fillStyle = '#a34d16';
  ctx.beginPath(); ctx.ellipse(c.x - 26.4 + creep, c.y - 5.2, 3, 4.4, -0.5, 0, Math.PI * 2); ctx.fill();
  plump(ctx, c.x - 29.4 + creep, c.y - 4, 4.6, 3.8, '#f2e7ce', '#fdf6e0');
  const hx = c.x + 18 + creep, hy = c.y - 15;
  ctx.fillStyle = '#ef8a3a';
  ctx.beginPath();
  ctx.moveTo(hx - 8, hy + 4); ctx.lineTo(hx + 2, hy - 6); ctx.lineTo(hx + 10, hy + 3);
  ctx.lineTo(hx + 4, hy + 8); ctx.lineTo(hx - 4, hy + 8); ctx.closePath(); ctx.fill();
  // Ears with dark inners.
  ctx.fillStyle = '#ef8a3a';
  ctx.beginPath();
  ctx.moveTo(hx - 6, hy - 4); ctx.lineTo(hx - 8, hy - 13); ctx.lineTo(hx - 1, hy - 7);
  ctx.moveTo(hx + 5, hy - 5); ctx.lineTo(hx + 6, hy - 14); ctx.lineTo(hx + 10, hy - 5);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#7a3a12';
  ctx.beginPath();
  ctx.moveTo(hx - 5.6, hy - 6); ctx.lineTo(hx - 6.8, hy - 11); ctx.lineTo(hx - 2.8, hy - 7.4);
  ctx.moveTo(hx + 5.6, hy - 6.8); ctx.lineTo(hx + 6.4, hy - 11.6); ctx.lineTo(hx + 8.4, hy - 6.2);
  ctx.closePath(); ctx.fill();
  // Cream cheek fluff and muzzle.
  ctx.fillStyle = '#fdf6e0';
  ctx.beginPath(); ctx.ellipse(hx - 4.6, hy + 3.4, 3.6, 2.6, 0.4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(hx + 3, hy + 5.4, 5, 3.2, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2c1c10';
  ctx.beginPath(); ctx.arc(hx + 6.4, hy + 3.4, 1.7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  ctx.beginPath(); ctx.arc(hx + 6.9, hy + 2.9, 0.6, 0, Math.PI * 2); ctx.fill();
  // Amber eyes with dark pupils and a glint — he is counting the hens.
  for (const [ex, ey] of [[-1, -1], [5, -1.4]]) {
    ctx.fillStyle = '#f5a623';
    ctx.beginPath(); ctx.arc(hx + ex, hy + ey, 1.9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2c1c10';
    ctx.beginPath(); ctx.arc(hx + ex + 0.3, hy + ey, 1.05, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(hx + ex + 0.7, hy + ey - 0.6, 0.5, 0, Math.PI * 2); ctx.fill();
  }
}

/** A crow in flight: dark body, wings mid-flap, over the beds it covets. */
export function drawCrow(ctx, sx, sy, t, phase = 0) {
  const flap = Math.sin(t * 7 + phase) * 5;
  ctx.fillStyle = '#2e2e38';
  ctx.beginPath(); ctx.ellipse(sx, sy, 8.4, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(sx - 4, sy - 2);
  ctx.quadraticCurveTo(sx - 13, sy - 8 - flap, sx - 17, sy - 3 - flap);
  ctx.quadraticCurveTo(sx - 10, sy + 1, sx - 3, sy + 2);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(sx + 4, sy - 2);
  ctx.quadraticCurveTo(sx + 13, sy - 8 - flap, sx + 17, sy - 3 - flap);
  ctx.quadraticCurveTo(sx + 10, sy + 1, sx + 3, sy + 2);
  ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.arc(sx + 8, sy - 2.4, 4.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f5a623';
  ctx.beginPath();
  ctx.moveTo(sx + 11.6, sy - 2.4); ctx.lineTo(sx + 15.6, sy - 1.2); ctx.lineTo(sx + 11.6, sy + 0.4); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath(); ctx.arc(sx + 8.6, sy - 3.2, 1.1, 0, Math.PI * 2); ctx.fill();
}
