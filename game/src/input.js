// Mouse and keyboard for live play. Clicks on the bars pick tools, seeds
// and buttons; clicks on the farm send the farmer walking there, and the
// day's tool does its work when he arrives. Keys mirror the buttons.

import { screenToTile } from './iso.js';
import { CROPS } from './crops.js';
import { bedAt, plant, waterBed, harvestBed, refillCan, feedCows, collectMilk, collectEggs, sellHarvest, endDay, fillOrder, buyUpgrade } from './sim.js';
import { UPGRADES } from './upgrades.js';
import { WELL, STALL } from './farm-layout.js';
import { sfx } from './audio.js';

export function attachInput(canvas, state, ui) {
  canvas.addEventListener('click', (ev) => {
    const rect = canvas.getBoundingClientRect();
    const px = ((ev.clientX - rect.left) / rect.width) * 1280;
    const py = ((ev.clientY - rect.top) / rect.height) * 800;
    handleClick(state, ui, px, py);
  });
  window.addEventListener('keydown', (ev) => {
    const k = ev.key.toLowerCase();
    if (k === 'escape') ui.view = 'world';
    else if (k === 'l') ui.view = ui.view === 'ledger' ? 'world' : 'ledger';
    else if (k === 'a') ui.view = ui.view === 'almanac' ? 'world' : 'almanac';
    else if (k === 'n') { endDay(state); sfx.thud(); }
    else if (k >= '1' && k <= '4') {
      state.farmer.tool = ['seed', 'can', 'hand', 'fork'][Number(k) - 1];
      sfx.click();
    }
  });
}

function handleClick(state, ui, px, py) {
  if (ui.view !== 'world') {
    if (ui.view === 'ledger') handleLedgerClick(state, px, py);
    ui.view = 'world';
    return;
  }
  // Bottom bar: tools.
  if (py >= 712 && py <= 758 && px >= 20 && px <= 268) {
    const i = Math.floor((px - 20) / 62);
    state.farmer.tool = ['seed', 'can', 'hand', 'fork'][i];
    sfx.click();
    return;
  }
  // Bottom bar: seed chips.
  if (py >= 718 && py <= 770 && px >= 282 && px <= 282 + CROPS.length * 62) {
    const i = Math.floor((px - 282) / 62);
    state.selectedCrop = CROPS[i].id;
    state.farmer.tool = 'seed';
    sfx.click();
    return;
  }
  // Bottom bar: sell and sleep.
  if (py >= 716 && py <= 746 && px >= 1096 && px <= 1172) {
    if (sellHarvest(state) > 0) sfx.coin();
    return;
  }
  if (py >= 716 && py <= 746 && px >= 1180 && px <= 1256) {
    endDay(state);
    sfx.thud();
    return;
  }
  // Orders card opens the Ledger.
  if (px >= 14 && px <= 252 && py >= 108 && py <= 256) {
    ui.view = 'ledger';
    sfx.click();
    return;
  }
  // The farm itself: walk there, then work.
  const tile = screenToTile(px, py);
  state.farmer.tx = clamp(tile.x, 0, 12);
  state.farmer.ty = clamp(tile.y, 0, 10);
  ui.pendingTile = { x: state.farmer.tx, y: state.farmer.ty };
}

function handleLedgerClick(state, px, py) {
  // Upgrade rows on the right of the Ledger.
  if (px >= 652 && px <= 1188) {
    UPGRADES.forEach((up, i) => {
      const y = 168 + i * 80;
      if (py >= y && py <= y + 72 && buyUpgrade(state, up)) sfx.coin();
    });
  }
  // Order rows: deliver when clicked with a full basket.
  if (px >= 92 && px <= 612) {
    for (const [i, order] of state.orders.slice(0, 3).entries()) {
      const y = 172 + i * 108;
      if (py >= y && py <= y + 96 && fillOrder(state, order)) {
        sfx.coin();
        break;
      }
    }
  }
}

/** When the farmer arrives at his tile, the held tool does its work. */
export function runPendingAction(state, ui) {
  const tile = ui.pendingTile;
  if (!tile) return;
  ui.pendingTile = null;
  const farmer = state.farmer;
  const bed = bedAt(state, tile.x, tile.y);
  if (bed) {
    if (farmer.tool === 'seed' && plant(state, bed)) sfx.plant();
    else if (farmer.tool === 'can' && waterBed(state, bed)) {
      farmer.action = 'water';
      farmer.actionT = 0.9;
      sfx.water();
    } else if (farmer.tool === 'hand' && harvestBed(state, bed)) sfx.harvest();
    return;
  }
  if (tile.x === WELL.x && tile.y === WELL.y) {
    if (refillCan(state)) sfx.water();
    return;
  }
  if (tile.x >= 1 && tile.x <= 5 && tile.y >= 7 && tile.y <= 10) {
    if (farmer.tool === 'fork') { if (feedCows(state)) sfx.thud(); }
    else {
      if (collectMilk(state) > 0) sfx.harvest();
      if (collectEggs(state) > 0) sfx.harvest();
    }
    return;
  }
  if (tile.x === STALL.x && tile.y === STALL.y) ui.view = 'ledger';
}

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}
