// The whole farm in one object: day and coins, the well and the can, seed
// and harvest inventories, 24 beds with crop/growth/moisture, the animals,
// the day's orders and the upgrades owned. sim.js mutates it; renderers
// only read it.

import { BED_TILES } from './farm-layout.js';
import { CROPS } from './crops.js';
import { rollForecast } from './weather.js';
import { rollOrders } from './orders.js';

export const WELL_CAPACITY = 60;
export const DEEP_WELL_CAPACITY = 95;
export const CAN_CAPACITY = 10;

export function seasonOf(day) {
  return Math.floor((day - 1) / 7) % 4;
}

export function createState(seed = 1) {
  const state = {
    seed,
    day: 1,
    coins: 60,
    well: WELL_CAPACITY,
    can: CAN_CAPACITY,
    hay: 4,
    seeds: {},       // cropId -> seed count (the seed inventory)
    harvest: {},     // cropId -> produce count (the harvest inventory)
    milk: 0,
    eggs: 0,
    beds: BED_TILES.map((t) => ({ x: t.x, y: t.y, crop: null, growth: 0, moisture: 55 })),
    cows: [
      { name: 'Bess', fed: false, milkReady: false, spot: { x: 2.2, y: 8.6 } },
      { name: 'Mabel', fed: false, milkReady: false, spot: { x: 3.6, y: 9.3 } },
      { name: 'Clover', fed: false, milkReady: false, spot: { x: 4.3, y: 8.2 } },
    ],
    hens: 5,
    eggsReady: 0,
    forecast: rollForecast(seed),
    orders: [],
    upgrades: new Set(),
    filledOrders: 0,
    stolenFruit: 0,
    hensLost: 0,
    farmer: { x: 5, y: 3, tx: 5, ty: 3, tool: 'can', action: null, actionT: 0 },
    selectedCrop: 'tomato',
    message: '',
    over: false,
  };
  for (const c of CROPS) {
    state.seeds[c.id] = c.id === 'tomato' ? 6 : c.id === 'radish' ? 6 : 3;
    state.harvest[c.id] = 0;
  }
  state.orders = rollOrders(seed, 1, 0);
  return state;
}

/** Litres the planted beds will drink tomorrow if nobody waters. */
export function thirstOf(state) {
  let total = 0;
  for (const bed of state.beds) if (bed.crop) total += 2;
  return total;
}

export function ripeCount(state) {
  return state.beds.filter((b) => b.crop && b.growth >= 1).length;
}

export function plantedCount(state) {
  return state.beds.filter((b) => b.crop).length;
}
