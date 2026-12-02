// Weather for every day of the 28-day year, rolled once from the game seed
// and printed on the season calendar: sun, cloud, rain and storm. Rain
// waters every bed for free; a storm waters them too — and the fox hunts
// in the murk while the farmer is indoors.

import { makeRng } from './random.js';
import { YEAR_DAYS } from './config.js';

export const WEATHERS = {
  sun:   { name: 'SUN',   icon: 'sun',   dries: 34 },
  cloud: { name: 'CLOUD', icon: 'cloud', dries: 24 },
  rain:  { name: 'RAIN',  icon: 'rain',  dries: 0 },
  storm: { name: 'STORM', icon: 'storm', dries: 0 },
};

export function rollForecast(seed) {
  const rng = makeRng(seed ^ 0x5eed);
  const out = [];
  for (let d = 0; d < YEAR_DAYS; d++) {
    const r = rng.next();
    out.push(r < 0.42 ? 'sun' : r < 0.68 ? 'cloud' : r < 0.88 ? 'rain' : 'storm');
  }
  // The staged scenes lean on these: day 12 fair, day 13 the storm.
  out[11] = 'sun';
  out[12] = 'storm';
  return out;
}
