// audio.js — the whole soundtrack is synthesized, no audio files: a blip for
// a click, a chime for a pickup, a low purr for the cat, a hum for the lamp,
// and a small motif when the light comes back. M mutes it.

export function createAudio() {
  return { ctx: null, muted: false, hum: null };
}

function ensureCtx(audio) {
  if (audio.ctx) return audio.ctx;
  try {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    audio.ctx = new Ctor();
  } catch {
    return null;
  }
  return audio.ctx;
}

function tone(audio, freq, dur, type, gain, when = 0) {
  const ctx = ensureCtx(audio);
  if (!ctx || audio.muted) return;
  const t0 = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g);
  g.connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export function playClick(audio) { tone(audio, 660, 0.07, 'triangle', 0.08); }
export function playPickup(audio) {
  tone(audio, 523, 0.12, 'sine', 0.1);
  tone(audio, 784, 0.18, 'sine', 0.1, 0.09);
}
export function playPurr(audio) { tone(audio, 110, 0.5, 'sawtooth', 0.04); }
export function playClunk(audio) { tone(audio, 180, 0.16, 'square', 0.06); }
export function playWin(audio) {
  [523, 659, 784, 1047].forEach((f, i) => tone(audio, f, 0.5, 'sine', 0.1, i * 0.16));
}

/** The lamp's low hum, started once the fuse is fitted, stopped on mute. */
export function startHum(audio) {
  const ctx = ensureCtx(audio);
  if (!ctx || audio.muted || audio.hum) return;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(98, ctx.currentTime);
  g.gain.setValueAtTime(0.0001, ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.02, ctx.currentTime + 1.2);
  osc.connect(g);
  g.connect(ctx.destination);
  osc.start();
  audio.hum = { osc, gain: g };
}

export function stopHum(audio) {
  if (!audio.hum) return;
  try {
    audio.hum.gain.gain.setTargetAtTime(0.0001, audio.ctx.currentTime, 0.2);
    audio.hum.osc.stop(audio.ctx.currentTime + 0.6);
  } catch { /* already gone */ }
  audio.hum = null;
}

export function toggleMute(audio) {
  audio.muted = !audio.muted;
  if (audio.muted) stopHum(audio);
  return audio.muted;
}
