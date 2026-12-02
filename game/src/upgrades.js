// The five farm upgrades, each priced against a loss you can count: the
// Ledger screen shows every one as a before -> after line, never a vibe.

export const UPGRADES = [
  {
    id: 'scarecrow', name: 'Scarecrow', cost: 40,
    line: 'Crows steal 2 ripe fruit a day -> 0',
    detail: 'Old Hatty stands in the top beds and the crows keep off.',
  },
  {
    id: 'dog', name: 'Bram the Dog', cost: 55,
    line: 'Fox takes 1 hen on storm dusks -> 0',
    detail: 'Bram sleeps by the stall and counts the hens at dusk.',
  },
  {
    id: 'trough', name: 'Wide Trough', cost: 35,
    line: 'Feeding the cows: 3 trips -> 1 trip',
    detail: 'One hay load feeds all three cows at the long trough.',
  },
  {
    id: 'sprinkler', name: 'Sprinkler Line', cost: 90,
    line: 'Dawn watering by hand: 24 beds -> the 6 driest done for you',
    detail: 'A pipe from the well tops up the six driest beds each dawn.',
  },
  {
    id: 'deepwell', name: 'Deep Well', cost: 70,
    line: 'Well water each dawn: 60 L -> 95 L',
    detail: 'Dug two fathoms deeper; the bucket comes up cold and full.',
  },
];
