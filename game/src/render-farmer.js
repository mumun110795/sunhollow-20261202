// The farmer: a plump chibi gardener in a straw hat and green apron who
// carries the day's tool in hand — seed bag, watering can, basket or hay
// fork. While watering, the can tips and a bright arc of droplets falls on
// the bed: the watering can in hand the bounty asks to see.

import { tileToScreen, groundShadow } from './iso.js';
import { plump } from './render-texture.js';

export function drawFarmer(ctx, farmer, t) {
  const c = tileToScreen(farmer.x, farmer.y);
  const walking = Math.hypot(farmer.tx - farmer.x, farmer.ty - farmer.y) > 0.03;
  const stride = walking ? Math.sin(t * 11) * 2.2 : 0;
  const bob = walking ? Math.abs(Math.sin(t * 11)) * 1.6 : Math.sin(t * 2) * 0.7;
  const y = c.y - bob;
  groundShadow(ctx, c.x, c.y + 8, 15, 5.4, 0.18);
  // Legs in boots.
  ctx.fillStyle = '#5b4632';
  ctx.fillRect(c.x - 7, y - 2 + stride * 0.4, 5.4, 10);
  ctx.fillRect(c.x + 2, y - 2 - stride * 0.4, 5.4, 10);
  ctx.fillStyle = '#7a4a26';
  ctx.fillRect(c.x - 7.6, y + 6 + stride * 0.4, 6.6, 3.4);
  ctx.fillRect(c.x + 1.4, y + 6 - stride * 0.4, 6.6, 3.4);
  // Body: shirt and green apron, both gradient-lit.
  plump(ctx, c.x, y - 14, 11.4, 10.4, '#d7e1ea', '#ffffff');
  const ag = ctx.createLinearGradient(0, y - 19, 0, y - 1);
  ag.addColorStop(0, '#5da34c');
  ag.addColorStop(1, '#3c7030');
  ctx.fillStyle = ag;
  ctx.beginPath();
  ctx.moveTo(c.x - 8, y - 18);
  ctx.lineTo(c.x + 8, y - 18);
  ctx.lineTo(c.x + 6.4, y - 2);
  ctx.lineTo(c.x - 6.4, y - 2);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#3c7030';
  ctx.fillRect(c.x - 4, y - 10, 8, 6); // apron pocket
  // Head with rosy cheeks, lit from the top-left.
  const skin = ctx.createRadialGradient(c.x - 3.4, y - 34, 2, c.x, y - 30, 10.4);
  skin.addColorStop(0, '#ffdcb0');
  skin.addColorStop(0.65, '#f7c795');
  skin.addColorStop(1, '#eda96f');
  ctx.fillStyle = skin;
  ctx.beginPath(); ctx.arc(c.x, y - 30, 9.4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(240, 120, 110, 0.45)';
  ctx.beginPath(); ctx.arc(c.x - 5.4, y - 27.4, 2.4, 0, Math.PI * 2); ctx.arc(c.x + 5.4, y - 27.4, 2.4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3a2a18';
  ctx.beginPath(); ctx.arc(c.x - 3.2, y - 30.6, 1.4, 0, Math.PI * 2); ctx.arc(c.x + 3.2, y - 30.6, 1.4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#3a2a18';
  ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.arc(c.x, y - 27.8, 3.4, 0.3, Math.PI - 0.3); ctx.stroke();
  // Hair and the straw hat with its red band.
  ctx.fillStyle = '#8a5a2a';
  ctx.beginPath(); ctx.arc(c.x, y - 34.4, 8.8, Math.PI, Math.PI * 2); ctx.fill();
  // Brim: shaded underside, then a lit top; the dome gets a radial light
  // and a woven ring so the hat reads as straw, not plastic.
  ctx.fillStyle = '#d9a94e';
  ctx.beginPath(); ctx.ellipse(c.x, y - 36.6, 15.4, 4.6, 0, 0, Math.PI * 2); ctx.fill();
  const brim = ctx.createLinearGradient(c.x - 15, y - 38, c.x + 15, y - 38);
  brim.addColorStop(0, '#f7dc8a');
  brim.addColorStop(0.6, '#f2cd6b');
  brim.addColorStop(1, '#dfae45');
  ctx.fillStyle = brim;
  ctx.beginPath(); ctx.ellipse(c.x, y - 37.8, 15.4, 4.6, 0, 0, Math.PI * 2); ctx.fill();
  const dome = ctx.createRadialGradient(c.x - 3, y - 42.4, 1.6, c.x, y - 39.6, 9.4);
  dome.addColorStop(0, '#f9e29a');
  dome.addColorStop(1, '#e5b34c');
  ctx.fillStyle = dome;
  ctx.beginPath(); ctx.ellipse(c.x, y - 39.6, 8.6, 5.4, 0, Math.PI, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(170, 125, 40, 0.4)';
  ctx.lineWidth = 0.9;
  ctx.beginPath(); ctx.ellipse(c.x, y - 39.2, 6.4, 3.9, 0, Math.PI, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#d94f3d';
  ctx.fillRect(c.x - 8.6, y - 39.4, 17.2, 3);
  // Arm out to the tool.
  ctx.strokeStyle = '#f7c795';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(c.x + 8, y - 17);
  ctx.lineTo(c.x + 17, y - 11);
  ctx.stroke();
  drawTool(ctx, farmer, c.x + 19, y - 9, t);
}

/** The held tool — and, for the can, the pour itself. */
function drawTool(ctx, farmer, hx, hy, t) {
  const pouring = farmer.action === 'water';
  if (farmer.tool === 'can' || pouring) {
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(pouring ? 0.62 : 0.12);
    // Body of the can: green, with a band and a rose spout.
    ctx.fillStyle = '#3f7d4e';
    ctx.beginPath(); ctx.ellipse(0, 0, 9.4, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#356b41';
    ctx.fillRect(-9.4, -1.6, 18.8, 3);
    ctx.strokeStyle = '#2c5a37';
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(0, -6.4, 5.4, Math.PI, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(7, -2); ctx.lineTo(15, 3.4); ctx.lineTo(16.4, 0.4); ctx.lineTo(8.6, -4.6);
    ctx.closePath();
    ctx.fillStyle = '#356b41';
    ctx.fill();
    ctx.restore();
    if (pouring) {
      // The pour: a bright dashed arc of droplets onto the bed.
      ctx.fillStyle = 'rgba(120, 205, 250, 0.9)';
      for (let i = 0; i < 9; i++) {
        const p = ((t * 2.4 + i / 9) % 1);
        const dx = hx + 14 + p * 20;
        const dy = hy + 6 + p * p * 26 - p * 6;
        ctx.beginPath(); ctx.arc(dx, dy, 2.1 - p * 0.7, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = 'rgba(160, 220, 255, 0.5)';
      ctx.beginPath(); ctx.ellipse(hx + 33, hy + 29, 9, 3, 0, 0, Math.PI * 2); ctx.fill();
    }
    return;
  }
  if (farmer.tool === 'seed') {
    ctx.fillStyle = '#c98d4e';
    ctx.beginPath(); ctx.ellipse(hx, hy + 2, 7.6, 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#a9713d';
    ctx.fillRect(hx - 7.6, hy - 4, 15.2, 3.4);
    ctx.fillStyle = '#e84a6f';
    ctx.beginPath(); ctx.arc(hx, hy + 3, 2.6, 0, Math.PI * 2); ctx.fill();
    return;
  }
  if (farmer.tool === 'basket') {
    ctx.fillStyle = '#b98a4e';
    ctx.beginPath();
    ctx.moveTo(hx - 9, hy - 2); ctx.lineTo(hx + 9, hy - 2); ctx.lineTo(hx + 6.4, hy + 8); ctx.lineTo(hx - 6.4, hy + 8);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#8a5a33';
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(hx, hy - 2, 8, Math.PI, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#e23c2a';
    ctx.beginPath(); ctx.arc(hx - 3, hy - 3.4, 3, 0, Math.PI * 2); ctx.arc(hx + 3.4, hy - 3.8, 3.2, 0, Math.PI * 2); ctx.fill();
    return;
  }
  // Hay fork.
  ctx.strokeStyle = '#8a5a33';
  ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.moveTo(hx - 4, hy + 9); ctx.lineTo(hx + 3, hy - 8); ctx.stroke();
  ctx.strokeStyle = '#b9c2cc';
  ctx.lineWidth = 1.8;
  for (const dx of [-3, 0, 3]) {
    ctx.beginPath(); ctx.moveTo(hx + 3 + dx * 0.4, hy - 8); ctx.lineTo(hx + 3 + dx, hy - 14); ctx.stroke();
  }
  ctx.fillStyle = '#f5cd6b';
  ctx.beginPath(); ctx.ellipse(hx + 1, hy - 12, 6.4, 3.4, 0.6, 0, Math.PI * 2); ctx.fill();
}
