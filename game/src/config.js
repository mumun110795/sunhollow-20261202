// View, tile metrics and the SUNHOLLOW palette — one place for every constant
// the renderer shares, so the world and the HUD wear the same colours.

export const VIEW = { width: 1280, height: 800 };

// Isometric tiles are 2:1 diamonds; the farm grid is COLS x ROWS tiles.
// Sized so the farm diamond nearly touches all four frame edges — the
// postcard fills its frame, with only a dressed meadow rim outside.
export const TILE_W = 96;
export const TILE_H = 48;
export const GRID = { cols: 13, rows: 11 };
export const ORIGIN = { x: 640, y: 132 };

export const PALETTE = {
  grass: '#7cc35f',
  grassDark: '#5da344',
  grassLight: '#9bd67e',
  soil: '#8a5a33',
  soilDark: '#6f4525',
  soilWet: '#54341d',
  wood: '#a4763f',
  woodDark: '#7d5527',
  barnRed: '#bf3b2d',
  barnRedDark: '#9c2d22',
  roof: '#454552',
  roofLight: '#5b5b6b',
  trim: '#f7f1e3',
  stone: '#cfc7b8',
  stoneDark: '#a89d88',
  water: '#57b7e8',
  waterDeep: '#2f8fc7',
  cream: '#fdf6e0',
  ink: '#3a2a18',
  gold: '#f2b33d',
  leaf: '#4e9b3a',
  leafDark: '#38702a',
};

// The four seasons, seven days each: a 28-day year on the calendar strip.
export const SEASONS = [
  { name: 'SPRING', sky: '#ffe9a8', accent: '#7cc35f' },
  { name: 'SUMMER', sky: '#ffd76e', accent: '#f2b33d' },
  { name: 'AUTUMN', sky: '#ffc98a', accent: '#d97b2f' },
  { name: 'WINTER', sky: '#dfeaf2', accent: '#7fb2d9' },
];

export const DAYS_PER_SEASON = 7;
export const YEAR_DAYS = 28;
