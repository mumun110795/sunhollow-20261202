// Isometric projection helpers: grid tile <-> screen point, tile diamond
// paths, and the painter's-order depth key every drawable sorts by.

import { TILE_W, TILE_H, ORIGIN } from './config.js';

/** Screen point of a tile's centre (its ground point). */
export function tileToScreen(x, y) {
  return {
    x: ORIGIN.x + (x - y) * (TILE_W / 2),
    y: ORIGIN.y + (x + y) * (TILE_H / 2),
  };
}

/** Rough inverse for mouse picking: the tile under a screen point. */
export function screenToTile(px, py) {
  const dx = px - ORIGIN.x;
  const dy = py - ORIGIN.y;
  const x = dy / (TILE_H / 2) / 2 + dx / (TILE_W / 2) / 2;
  const y = dy / (TILE_H / 2) / 2 - dx / (TILE_W / 2) / 2;
  return { x: Math.round(x), y: Math.round(y) };
}

/** Path the diamond of tile (x, y), optionally inset by `pad` pixels. */
export function diamond(ctx, x, y, pad = 0) {
  const c = tileToScreen(x, y);
  const hw = TILE_W / 2 - pad;
  const hh = TILE_H / 2 - pad;
  ctx.beginPath();
  ctx.moveTo(c.x, c.y - hh);
  ctx.lineTo(c.x + hw, c.y);
  ctx.lineTo(c.x, c.y + hh);
  ctx.lineTo(c.x - hw, c.y);
  ctx.closePath();
  return c;
}

/** Painter's order: things further down the farm (higher x + y) draw later. */
export function depthOf(x, y, lift = 0) {
  return (x + y) * 100 + lift;
}

/** Soft elliptical ground shadow centred on a screen point: a radial
 *  gradient dense at the middle and feathered to nothing at the rim, so
 *  whatever casts it sits ON the grass instead of floating over it. */
export function groundShadow(ctx, sx, sy, rx, ry, alpha = 0.18) {
  ctx.save();
  ctx.translate(sx, sy);
  ctx.scale(1, ry / rx);
  const g = ctx.createRadialGradient(0, 0, rx * 0.15, 0, 0, rx);
  g.addColorStop(0, `rgba(34, 54, 18, ${alpha})`);
  g.addColorStop(0.62, `rgba(34, 54, 18, ${alpha * 0.62})`);
  g.addColorStop(1, 'rgba(34, 54, 18, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, rx, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
