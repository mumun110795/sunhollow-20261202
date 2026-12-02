// Every verb the farmer can do, and the end-of-day reckoning: soil dries by
// the weather, crops grow only in moist soil (moisture carries between
// days — yesterday's watering is still in the ground), cows give milk when
// fed, hens lay, crows and the fox take their chances, orders refresh.

import { CROP_BY_ID, stageOf } from './crops.js';
import { WEATHERS } from './weather.js';
import { rollOrders } from './orders.js';
import { seasonOf, WELL_CAPACITY, DEEP_WELL_CAPACITY, CAN_CAPACITY } from './state.js';
import { makeRng } from './random.js';

export function bedAt(state, x, y) {
  return state.beds.find((b) => b.x === x && b.y === y) || null;
}

export function plant(state, bed) {
  if (bed.crop || state.seeds[state.selectedCrop] <= 0) return false;
  state.seeds[state.selectedCrop]--;
  bed.crop = state.selectedCrop;
  bed.growth = 0;
  return true;
}

export function waterBed(state, bed) {
  const crop = bed.crop ? CROP_BY_ID[bed.crop] : null;
  const need = crop ? crop.water * 2 : 2;
  if (state.can < need || bed.moisture >= 96) return false;
  state.can -= need;
  bed.moisture = Math.min(100, bed.moisture + 45);
  return true;
}

export function harvestBed(state, bed) {
  if (!bed.crop || stageOf(bed) !== 3) return false;
  state.harvest[bed.crop] += 2; // a ripe bed yields two produce
  bed.crop = null;
  bed.growth = 0;
  return true;
}

export function refillCan(state) {
  const take = Math.min(CAN_CAPACITY - state.can, state.well);
  state.can += take;
  state.well -= take;
  return take > 0;
}

export function feedCows(state) {
  if (state.hay <= 0) return false;
  const trips = state.upgrades.has('trough') ? 1 : 3;
  if (state.hay < 1) return false;
  state.hay -= 1;
  for (const cow of state.cows) cow.fed = true;
  return trips >= 1;
}

export function collectMilk(state) {
  const n = state.cows.filter((c) => c.milkReady).length;
  if (!n) return 0;
  for (const cow of state.cows) cow.milkReady = false;
  state.milk += n;
  return n;
}

export function collectEggs(state) {
  const n = state.eggsReady;
  state.eggsReady = 0;
  state.eggs += n;
  return n;
}

export function sellHarvest(state) {
  const season = seasonOf(state.day);
  let coins = 0;
  for (const id of Object.keys(state.harvest)) {
    const crop = CROP_BY_ID[id];
    const price = crop.sell * (crop.season === season ? 2 : 1);
    coins += price * state.harvest[id];
    state.harvest[id] = 0;
  }
  coins += state.milk * 6 + state.eggs * 3;
  state.milk = 0;
  state.eggs = 0;
  state.coins += coins;
  return coins;
}

export function fillOrder(state, order) {
  if (state.harvest[order.crop] < order.qty) return false;
  state.harvest[order.crop] -= order.qty;
  state.coins += order.pays;
  state.filledOrders++;
  state.orders = state.orders.filter((o) => o !== order);
  return true;
}

export function buySeed(state, cropId) {
  const crop = CROP_BY_ID[cropId];
  if (state.coins < crop.seedCost) return false;
  state.coins -= crop.seedCost;
  state.seeds[cropId] += 2;
  return true;
}

export function buyUpgrade(state, upgrade) {
  if (state.upgrades.has(upgrade.id) || state.coins < upgrade.cost) return false;
  state.coins -= upgrade.cost;
  state.upgrades.add(upgrade.id);
  return true;
}

/** The day ends: weather lands, soil and growth settle, animals produce. */
export function endDay(state) {
  const weather = WEATHERS[state.forecast[state.day - 1]];
  const rng = makeRng(state.seed ^ (state.day * 7919));

  if (weather.dries === 0) {
    for (const bed of state.beds) bed.moisture = Math.min(100, bed.moisture + 55);
  }
  for (const bed of state.beds) {
    if (!bed.crop) {
      bed.moisture = Math.max(0, bed.moisture - weather.dries / 2);
      continue;
    }
    const crop = CROP_BY_ID[bed.crop];
    if (bed.moisture >= 30) bed.growth = Math.min(1, bed.growth + 1 / crop.days);
    bed.moisture = Math.max(0, bed.moisture - weather.dries - crop.water * 4);
  }

  // Crows take ripe fruit the scarecrow would have saved.
  if (!state.upgrades.has('scarecrow')) {
    const ripe = state.beds.filter((b) => b.crop && stageOf(b) === 3);
    if (ripe.length && rng.chance(0.6)) {
      const bed = rng.pick(ripe);
      state.harvest[bed.crop] += 0; // stolen before it reaches the basket
      bed.crop = null; bed.growth = 0;
      state.stolenFruit += 2;
    }
  }

  // The fox hunts on storm dusks; Bram turns him back.
  if (state.forecast[state.day - 1] === 'storm' && !state.upgrades.has('dog') && state.hens > 0) {
    state.hens -= 1;
    state.hensLost += 1;
  }

  for (const cow of state.cows) {
    if (cow.fed) cow.milkReady = true;
    cow.fed = false;
  }
  state.eggsReady += Math.min(state.hens, 1 + rng.int(0, state.hens));

  state.day += 1;
  if (state.day > 28) { state.over = true; state.day = 28; }
  state.well = state.upgrades.has('deepwell') ? DEEP_WELL_CAPACITY : WELL_CAPACITY;
  state.can = Math.min(CAN_CAPACITY, state.can + 4);
  if (state.upgrades.has('sprinkler')) {
    const dry = [...state.beds].filter((b) => b.crop).sort((a, b) => a.moisture - b.moisture).slice(0, 6);
    for (const bed of dry) bed.moisture = Math.min(100, bed.moisture + 40);
  }
  state.orders = rollOrders(state.seed, state.day, seasonOf(state.day));
}
