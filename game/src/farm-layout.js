// Where everything stands on the SUNHOLLOW grid. The composition follows
// the classic farm postcard: barn top-centre, dense beds to its right, an
// orchard row down the right edge, the livestock pen in the foreground,
// hay and the shed to the left, and the dog by the market stall corner.

import { GRID } from './config.js';

// 24 planting beds in two blocks: the top block right of the barn, the
// lower block mid-farm. Beds are the hero — everything else frames them.
export const BED_TILES = [];
for (let x = 7; x <= 10; x++) for (let y = 1; y <= 4; y++) BED_TILES.push({ x, y });
for (let x = 3; x <= 6; x++) for (let y = 4; y <= 5; y++) BED_TILES.push({ x, y });

export const BARN = { x: 5.5, y: 0.5, w: 3, d: 2 };       // anchor building
export const SHED = { x: 2, y: 1 };                        // little blue shed
export const WELL = { x: 4, y: 2 };                        // the one well
export const SCARECROW = { x: 8, y: 2 };                   // stands in the top beds
export const STALL = { x: 10, y: 9 };                      // market stall corner
export const DOG_SPOT = { x: 11, y: 8 };                   // the dog's corner
export const LOG_PILE = { x: 12, y: 9 };
export const BENCH = { x: 8, y: 8 };
export const HAY_BALES = [{ x: 0, y: 5 }, { x: 1, y: 5 }, { x: 0, y: 6 }, { x: 1, y: 6 }];
export const LAMPS = [{ x: 6, y: 3 }, { x: 6, y: 6 }, { x: 9, y: 7 }];

// Orchard: a row of rounded apple trees down the right edge, two on the left.
export const TREES = [
  { x: 12, y: 1 }, { x: 12, y: 2.6 }, { x: 12, y: 4.2 }, { x: 12, y: 5.8 }, { x: 11, y: 7 },
  { x: 0, y: 2.4 }, { x: 0, y: 4 },
];

// The livestock pen: fence rectangle in the foreground (grid coords).
export const PEN = { x0: 1, y0: 7, x1: 5, y1: 10 };
export const TROUGH = { x: 2, y: 8 };

// Stone path: a spine from the gate (bottom) up to the barn, one branch
// across to the beds, drawn as individual tiles under everything else.
export const PATH_TILES = new Set();
for (let y = 0; y < GRID.rows; y++) PATH_TILES.add(`6,${y}`);
for (let x = 6; x <= 10; x++) PATH_TILES.add(`${x},6`);
for (let x = 3; x <= 6; x++) PATH_TILES.add(`${x},3`);

export function isPath(x, y) {
  return PATH_TILES.has(`${x},${y}`);
}

export function isPen(x, y) {
  return x >= PEN.x0 && x <= PEN.x1 && y >= PEN.y0 && y <= PEN.y1;
}

export function isBed(x, y) {
  return BED_TILES.some((b) => b.x === x && b.y === y);
}
