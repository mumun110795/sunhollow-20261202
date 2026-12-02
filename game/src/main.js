// SUNHOLLOW — boot and frame loop. Two modes: live play (title, walking
// farmer, a 75-second day that ends cleanly) and the staged ?shot= mode
// the dossier screenshots are taken from, which renders one fixed frame.

import { createState } from './state.js';
import { drawWorld } from './render-scene.js';
import { drawLedger, drawAlmanac } from './screens.js';
import { attachInput, runPendingAction } from './input.js';
import { endDay } from './sim.js';
import { stageShot } from './shots.js';
import { roundRect } from './labels.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 1);

function drawTitle(ctx2, state) {
  drawWorld(ctx2, state, 'cover', 2.35);
  ctx2.fillStyle = 'rgba(38, 30, 16, 0.45)';
  ctx2.fillRect(0, 0, 1280, 800);
  ctx2.save();
  ctx2.shadowColor = 'rgba(30,20,8,0.4)';
  ctx2.shadowBlur = 10;
  ctx2.shadowOffsetY = 3;
  ctx2.fillStyle = 'rgba(253, 246, 224, 0.97)';
  roundRect(ctx2, 340, 250, 600, 240, 16);
  ctx2.fill();
  ctx2.restore();
  ctx2.strokeStyle = '#8a6a3a';
  ctx2.lineWidth = 2;
  roundRect(ctx2, 340, 250, 600, 240, 16);
  ctx2.stroke();
  ctx2.fillStyle = '#3a2a18';
  ctx2.font = '700 54px Georgia, serif';
  ctx2.textAlign = 'center';
  ctx2.fillText('SUNHOLLOW', 640, 322);
  ctx2.font = '15.5px Georgia, serif';
  ctx2.fillStyle = '#8a6a3a';
  ctx2.fillText('One well, twenty-four beds, and a fox that counts your hens.', 640, 352);
  ctx2.fillText('9 crops · 3 cows · 5 hens · 12 market orders · 4 seasons · 28 days', 640, 378);
  ctx2.fillStyle = '#7cb350';
  roundRect(ctx2, 530, 404, 220, 48, 10);
  ctx2.fill();
  ctx2.fillStyle = '#ffffff';
  ctx2.font = '700 19px Georgia, serif';
  ctx2.fillText('START FARMING', 640, 435);
  ctx2.font = '12px Georgia, serif';
  ctx2.fillStyle = '#8a6a3a';
  ctx2.fillText('click a bed to work it · 1-4 tools · L ledger · A almanac · N sleep', 640, 472);
  ctx2.textAlign = 'left';
}

if (params.has('shot')) {
  const { state, scene, t, view } = stageShot(params.get('shot'), seed);
  const render = () => {
    if (view === 'ledger') { drawWorld(ctx, state, scene, t); drawLedger(ctx, state); }
    else if (view === 'almanac') { drawWorld(ctx, state, scene, t); drawAlmanac(ctx, state); }
    else drawWorld(ctx, state, scene, t);
    window.__shotDone = true;
  };
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(render);
  else render();
} else {
  const state = createState(seed);
  const ui = { view: 'world', pendingTile: null, started: false };
  attachInput(canvas, state, ui);
  canvas.addEventListener('click', () => { ui.started = true; }, { once: true });
  let last = performance.now();
  let dayClock = 0;
  const DAY_SECONDS = 75;
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const t = now / 1000;
    if (ui.started && ui.view === 'world') {
      // Walk the farmer, then let his tool work on arrival.
      const f = state.farmer;
      const dx = f.tx - f.x, dy = f.ty - f.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 0.04) {
        const step = Math.min(dist, dt * 3.4);
        f.x += (dx / dist) * step;
        f.y += (dy / dist) * step;
      } else if (ui.pendingTile) runPendingAction(state, ui);
      if (f.actionT > 0) {
        f.actionT -= dt;
        if (f.actionT <= 0) f.action = null;
      }
      dayClock += dt;
      if (dayClock >= DAY_SECONDS) {
        dayClock = 0;
        endDay(state);
      }
    }
    const scene = state.forecast[state.day - 1] === 'storm' ? 'storm' : 'plain';
    if (!ui.started) drawTitle(ctx, state);
    else if (ui.view === 'ledger') { drawWorld(ctx, state, scene === 'storm' ? 'storm' : 'plain', t); drawLedger(ctx, state); }
    else if (ui.view === 'almanac') { drawWorld(ctx, state, 'plain', t); drawAlmanac(ctx, state); }
    else {
      drawWorld(ctx, state, scene, t);
      // Day progress: a thin sun-track under the top bar.
      ctx.fillStyle = 'rgba(90, 70, 40, 0.3)';
      ctx.fillRect(8, 60, 1264, 3);
      ctx.fillStyle = '#f2b33d';
      ctx.fillRect(8, 60, 1264 * (dayClock / DAY_SECONDS), 3);
    }
    if (state.over) {
      ctx.fillStyle = 'rgba(38, 30, 16, 0.6)';
      ctx.fillRect(0, 0, 1280, 800);
      ctx.fillStyle = '#fdf6e0';
      ctx.font = '700 34px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('THE YEAR IS DONE', 640, 380);
      ctx.font = '17px Georgia, serif';
      ctx.fillText(`${state.coins} coins in hand · ${state.filledOrders} orders filled · ${state.hens} hens still clucking`, 640, 420);
      ctx.textAlign = 'left';
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
