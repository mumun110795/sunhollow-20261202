// The staged dossier scenes. Each ?shot= name builds a believable mid-game
// farm from the seed — beds at every growth stage, the farmer mid-action,
// pressures labelled — renders it once at a fixed time phase, and flags
// window.__shotDone so the capture tool can take the picture.

import { createState } from './state.js';
import { rollOrders } from './orders.js';
import { CROPS } from './crops.js';

// A believable day-12 farm: mixed crops at mixed stages, varied moisture.
function stageFarm(seed) {
  const state = createState(seed);
  state.day = 12;
  state.coins = 137;
  state.well = 34;
  state.can = 6;
  state.hay = 5;
  state.milk = 2;
  state.eggs = 4;
  state.eggsReady = 3;
  state.cows[0].milkReady = true;
  state.cows[1].milkReady = true;
  state.filledOrders = 4;
  state.stolenFruit = 2;
  // Orders the staged basket nearly fills, priced exactly as rollOrders prices them.
  state.orders = [
    { id: 'd12-0', buyer: 'Widow Marta', crop: 'tomato', qty: 4, market: 60, pays: 67, premium: 7 },
    { id: 'd12-1', buyer: 'Baker Ansel', crop: 'radish', qty: 5, market: 25, pays: 30, premium: 5 },
    { id: 'd12-2', buyer: 'Innkeep Rosa', crop: 'strawberry', qty: 3, market: 48, pays: 56, premium: 8 },
  ];
  const plan = [
    ['tomato', 1], ['tomato', 0.7], ['strawberry', 1], ['corn', 0.6],
    ['radish', 1], ['lettuce', 0.35], ['tomato', 0.85], ['strawberry', 0.5],
    ['corn', 1], ['pumpkin', 0.3], ['carrot', 0.9], ['melon', 0.15],
    ['sunflower', 0.65], ['radish', 0.1], ['lettuce', 1], null,
    ['tomato', 0.45], ['strawberry', 0.95], ['corn', 0.25], ['pumpkin', 0.8],
    ['carrot', 0.55], ['melon', 1], ['sunflower', 0.05], ['lettuce', 0.75],
  ];
  state.beds.forEach((bed, i) => {
    const p = plan[i % plan.length];
    if (!p) return;
    bed.crop = p[0];
    bed.growth = p[1];
    bed.moisture = 26 + ((i * 37) % 68);
  });
  state.harvest.tomato = 3;
  state.harvest.radish = 2;
  state.harvest.strawberry = 1;
  for (const c of CROPS) state.seeds[c.id] = 4;
  state.seeds.tomato = 6;
  return state;
}

export function stageShot(name, seed) {
  const state = stageFarm(seed);
  if (name === 'storm') {
    state.day = 13;
    state.well = 58;
    state.orders = rollOrders(seed, 13, 1);
    for (const bed of state.beds) bed.moisture = Math.min(100, bed.moisture + 30);
    state.farmer.x = 5.7; state.farmer.y = 8.7;
    state.farmer.tx = 5.7; state.farmer.ty = 8.7;
    state.farmer.tool = 'fork';
    return { state, scene: 'storm', t: 5.1, view: 'world' };
  }
  if (name === 'ledger') return { state, scene: 'cover', t: 2.35, view: 'ledger' };
  if (name === 'almanac') return { state, scene: 'cover', t: 2.35, view: 'almanac' };
  // cover
  state.farmer.x = 6.45; state.farmer.y = 3.4;
  state.farmer.tx = 6.45; state.farmer.ty = 3.4;
  state.farmer.tool = 'can';
  state.farmer.action = 'water';
  return { state, scene: 'cover', t: 2.35, view: 'world' };
}
