// Twinlight sound: tiny WebAudio synth, no audio files, no network.
// Every sound is a few oscillators with envelopes; created lazily on the
// first user gesture so browsers never block it.

let ctx = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, start, dur, type, gainPeak, slideTo) {
  const ac = ensure();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  const t0 = ac.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(gainPeak, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export function playFound(combo) {
  const base = 660 + Math.min(combo, 6) * 60;
  tone(base, 0, 0.16, 'sine', 0.16);
  tone(base * 1.5, 0.07, 0.22, 'sine', 0.14);
}

export function playWrong() {
  tone(190, 0, 0.22, 'triangle', 0.16, 130);
}

export function playHint() {
  tone(880, 0, 0.3, 'sine', 0.1, 1320);
}

export function playClick() {
  tone(520, 0, 0.07, 'triangle', 0.08);
}

export function playWin() {
  [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.11, 0.34, 'sine', 0.15));
  tone(1318, 0.46, 0.5, 'sine', 0.12);
}

export function playLose() {
  [392, 330, 262].forEach((f, i) => tone(f, i * 0.16, 0.34, 'triangle', 0.13));
}

export function playTick() {
  tone(1050, 0, 0.05, 'square', 0.035);
}

// Warm two-note chime when a new scene opens, so scene changes are audible
// even before the first click lands.
export function playSceneStart() {
  tone(587, 0, 0.2, 'sine', 0.1);
  tone(880, 0.09, 0.28, 'sine', 0.1);
}
