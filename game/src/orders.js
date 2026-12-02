// Market orders from the village: named buyers asking for named goods at a
// premium over stall price. Filling an order is the fastest coin on the
// farm — if you planted for it two days ago. Orders refresh each dawn.

import { CROPS } from './crops.js';
import { makeRng } from './random.js';

const BUYERS = ['Widow Marta', 'Baker Ansel', 'Innkeep Rosa', 'Teacher Felix', 'Miller June', 'Priest Aldo'];

export const ORDER_POOL_SIZE = 12; // twelve order cards rotate through the year

export function rollOrders(seed, day, seasonIdx) {
  const rng = makeRng(seed ^ (0x0dde * day));
  const orders = [];
  const used = new Set();
  for (let i = 0; i < 3; i++) {
    let crop = rng.pick(CROPS);
    while (used.has(crop.id)) crop = rng.pick(CROPS);
    used.add(crop.id);
    const qty = rng.int(3, 7);
    const premium = rng.int(4, 9); // extra coins over stall value
    orders.push({
      id: `d${day}-${i}`,
      buyer: BUYERS[(day + i * 2) % BUYERS.length],
      crop: crop.id,
      qty,
      market: crop.sell * qty,
      pays: crop.sell * qty + premium,
      premium,
    });
  }
  return orders;
}
