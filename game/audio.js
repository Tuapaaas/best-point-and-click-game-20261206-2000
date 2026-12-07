// The Last Light of Gull Rock — sound: tiny synthesized WebAudio blips, no external files.
// One clear job: make every click, pickup and triumph audible.

let audioCtx = null;
let muted = false;

export function ensureAudio() {
  if (!audioCtx) {
    try { audioCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { audioCtx = null; }
  }
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() { return muted; }

function blip(freq, dur, type, vol, when = 0) {
  if (muted) return;
  const ctx = ensureAudio();
  if (!ctx) return;
  const t0 = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export const sfx = {
  click() { blip(660, 0.08, 'sine', 0.12); },
  step() { blip(180, 0.05, 'triangle', 0.05); },
  pickup() { blip(520, 0.1, 'sine', 0.16); blip(780, 0.14, 'sine', 0.16, 0.09); },
  gull() { blip(1180, 0.09, 'square', 0.07); blip(980, 0.12, 'square', 0.07, 0.1); },
  unlock() { blip(320, 0.08, 'triangle', 0.15); blip(480, 0.12, 'triangle', 0.15, 0.08); blip(640, 0.16, 'triangle', 0.15, 0.16); },
  pour() { blip(240, 0.3, 'sine', 0.1); blip(200, 0.3, 'sine', 0.08, 0.15); },
  spark() { blip(1900, 0.06, 'sawtooth', 0.08); blip(2400, 0.1, 'sawtooth', 0.07, 0.05); },
  win() {
    [523, 659, 784, 1047].forEach((f, i) => blip(f, 0.35, 'sine', 0.16, i * 0.14));
  },
  lose() {
    [392, 330, 262, 196].forEach((f, i) => blip(f, 0.4, 'triangle', 0.14, i * 0.2));
  },
  warning() { blip(440, 0.18, 'square', 0.08); blip(415, 0.18, 'square', 0.08, 0.2); },
};
