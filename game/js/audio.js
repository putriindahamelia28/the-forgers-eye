// Procedural WebAudio SFX: found chime rises with the streak,
// a wrong mark thuds, the appraisal plays a small arpeggio.
let ctx = null;
let master = null;
let muted = false;

export function setMuted(value) {
  muted = value;
  if (master) master.gain.value = muted ? 0 : 0.5;
}
export function isMuted() { return muted; }

function ensureAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return true; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.5;
    const comp = ctx.createDynamicsCompressor();
    master.connect(comp); comp.connect(ctx.destination);
    return true;
  } catch { return false; }
}
function tone(freq, at, dur, type = 'sine', gain = 0.22) {
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  osc.type = type; osc.frequency.value = freq;
  env.gain.setValueAtTime(0.0001, at);
  env.gain.exponentialRampToValueAtTime(gain, at + 0.015);
  env.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  osc.connect(env); env.connect(master);
  osc.start(at); osc.stop(at + dur + 0.05);
}
export function playFound(streak) {
  if (!ensureAudio()) return;
  const base = 523 * Math.pow(2, Math.min(streak, 8) / 12);
  tone(base, ctx.currentTime, 0.28, 'triangle');
  tone(base * 1.5, ctx.currentTime + 0.07, 0.34, 'triangle', 0.16);
}
export function playWrong() {
  if (!ensureAudio()) return;
  tone(130, ctx.currentTime, 0.22, 'sine', 0.3);
  tone(98, ctx.currentTime + 0.02, 0.26, 'sine', 0.24);
}
export function playHint() {
  if (!ensureAudio()) return;
  tone(880, ctx.currentTime, 0.18, 'sine', 0.12);
  tone(1174, ctx.currentTime + 0.09, 0.22, 'sine', 0.1);
}
export function playAppraisal() {
  if (!ensureAudio()) return;
  [523, 659, 784, 1046].forEach((f, i) => tone(f, ctx.currentTime + i * 0.13, 0.5, 'triangle', 0.2));
}
export function playClick() {
  if (!ensureAudio()) return;
  tone(700, ctx.currentTime, 0.07, 'triangle', 0.08);
}
