// audio.js — fully synthesized WebAudio: soft gamelan-ish plucks, a whale
// hum while gliding, swing whooshes and quest chimes. No audio files.
let ctx = null, muted = false, humOsc = null, humGain = null;
export function ensureAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
}
export function toggleMute() { muted = !muted; if (humGain) humGain.gain.value = muted ? 0 : 0.035; return muted; }
function tone(freq, dur = 0.35, type = 'sine', vol = 0.12, slide = 0) {
  if (!ctx || muted) return;
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur);
}
const SCALE = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];
export const sfx = {
  pickup: () => { tone(SCALE[Math.floor(Math.random() * 4) + 2], 0.4, 'triangle', 0.14); },
  quest: () => { [0, 2, 4, 5].forEach((i, k) => setTimeout(() => tone(SCALE[i], 0.6, 'triangle', 0.15), k * 110)); },
  swing: () => tone(720, 0.16, 'sawtooth', 0.045, -520),
  hit: () => tone(160, 0.2, 'square', 0.1, -70),
  hurt: () => tone(220, 0.3, 'square', 0.11, -120),
  splash: () => tone(340, 0.45, 'sine', 0.1, -180),
  talk: () => tone(659.25, 0.25, 'triangle', 0.09),
  boss: () => { tone(98, 0.9, 'sawtooth', 0.14, -30); setTimeout(() => tone(146.8, 0.9, 'sawtooth', 0.1), 180); },
};
export function setWhaleHum(on) {
  if (!ctx) return;
  if (on && !humOsc) {
    humOsc = ctx.createOscillator(); humGain = ctx.createGain();
    humOsc.type = 'sine'; humOsc.frequency.value = 174;
    const lfo = ctx.createOscillator(), lg = ctx.createGain();
    lfo.frequency.value = 0.35; lg.gain.value = 26;
    lfo.connect(lg).connect(humOsc.frequency);
    humGain.gain.value = muted ? 0 : 0.035;
    humOsc.connect(humGain).connect(ctx.destination);
    humOsc.start(); lfo.start();
  } else if (!on && humOsc) {
    try { humOsc.stop(); } catch { /* already stopped */ }
    humOsc = null; humGain = null;
  }
}
