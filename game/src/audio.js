// Tiny WebAudio answers: a pop for planting, a splash for watering, a
// chime for coins. Everything is synthesised, everything is guarded — the
// game stays silent rather than ever throwing over a sound.

let actx = null;

function tone(freq, dur = 0.09, type = 'sine', gain = 0.05, slide = 0) {
  try {
    if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
    const t0 = actx.currentTime;
    const osc = actx.createOscillator();
    const g = actx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t0 + dur);
    g.gain.setValueAtTime(gain, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g).connect(actx.destination);
    osc.start(t0);
    osc.stop(t0 + dur);
  } catch {
    /* silence is fine */
  }
}

export const sfx = {
  plant: () => tone(300, 0.08, 'triangle', 0.06, 160),
  water: () => { tone(700, 0.16, 'sine', 0.035, -420); tone(520, 0.2, 'sine', 0.025, -300); },
  harvest: () => { tone(520, 0.07, 'triangle', 0.05, 120); setTimeout(() => tone(760, 0.09, 'triangle', 0.05, 80), 55); },
  coin: () => { tone(880, 0.07, 'square', 0.03); setTimeout(() => tone(1320, 0.11, 'square', 0.03), 60); },
  click: () => tone(440, 0.05, 'sine', 0.03),
  thud: () => tone(140, 0.1, 'sine', 0.05, -40),
};
