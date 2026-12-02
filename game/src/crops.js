// The nine SUNHOLLOW crops. Each pays on its own schedule: radish is coins
// in two days, pumpkin asks six days and a lot of water but pays the fair's
// best price — and every crop has a season where it pays double, so what to
// plant now is a real choice against what the season rewards.

export const STAGE_NAMES = ['SEED', 'SPROUT', 'GROWING', 'RIPE'];

export const CROPS = [
  { id: 'radish',    name: 'Radish',    days: 2, water: 1, seedCost: 2, sell: 5,  season: 0, fruit: '#e84a6f', leaf: '#57a047', kind: 'root' },
  { id: 'lettuce',   name: 'Lettuce',   days: 3, water: 1, seedCost: 3, sell: 8,  season: 0, fruit: '#8fd45e', leaf: '#6fbf4a', kind: 'leafy' },
  { id: 'carrot',    name: 'Carrot',    days: 3, water: 1, seedCost: 3, sell: 9,  season: 2, fruit: '#f07f22', leaf: '#4e9b3a', kind: 'root' },
  { id: 'strawberry',name: 'Strawberry',days: 4, water: 2, seedCost: 6, sell: 16, season: 0, fruit: '#e83a3a', leaf: '#3f8f31', kind: 'berry' },
  { id: 'tomato',    name: 'Tomato',    days: 4, water: 2, seedCost: 5, sell: 15, season: 1, fruit: '#e23c2a', leaf: '#478f36', kind: 'vine' },
  { id: 'sunflower', name: 'Sunflower', days: 5, water: 1, seedCost: 4, sell: 14, season: 1, fruit: '#f7b731', leaf: '#4e9b3a', kind: 'flower' },
  { id: 'corn',      name: 'Corn',      days: 5, water: 2, seedCost: 6, sell: 18, season: 1, fruit: '#f5c542', leaf: '#5da344', kind: 'stalk' },
  { id: 'pumpkin',   name: 'Pumpkin',   days: 6, water: 3, seedCost: 8, sell: 26, season: 2, fruit: '#ef7d1a', leaf: '#3f8f31', kind: 'gourd' },
  { id: 'melon',     name: 'Melon',     days: 6, water: 3, seedCost: 9, sell: 30, season: 1, fruit: '#7ec850', leaf: '#478f36', kind: 'gourd' },
];

export const CROP_BY_ID = Object.fromEntries(CROPS.map((c) => [c.id, c]));

/** Growth stage 0..3; bed.growth is a 0..1 fraction of the crop's days. */
export function stageOf(bed) {
  if (!bed.crop) return -1;
  if (bed.growth >= 1) return 3;
  if (bed.growth >= 0.55) return 2;
  if (bed.growth >= 0.2) return 1;
  return 0;
}

/** Sell price with the season bonus applied (double in its own season). */
export function sellPrice(crop, seasonIdx) {
  return crop.sell * (crop.season === seasonIdx ? 2 : 1);
}
