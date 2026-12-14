// Tiny WebAudio cues: cast plip, bite bell, reel clicks, landing chime. No audio files.
let ctx = null;
export function unlockAudio() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
  if (ctx && ctx.state === 'suspended') ctx.resume();
}
function tone(freq, dur, type = 'sine', gain = 0.08, slide = 0) {
  if (!ctx) return;
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
  g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur);
}
export const sfx = {
  cast: () => tone(520, 0.18, 'sine', 0.06, -320),
  bite: () => { tone(1320, 0.14, 'triangle', 0.1); setTimeout(() => tone(1760, 0.16, 'triangle', 0.1), 110); },
  hook: () => tone(240, 0.22, 'sawtooth', 0.05, 260),
  reel: () => tone(900 + Math.random() * 300, 0.04, 'square', 0.018),
  snap: () => tone(160, 0.3, 'sawtooth', 0.09, -110),
  land: () => [660, 880, 1180].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'triangle', 0.09), i * 120)),
  coin: () => tone(1560, 0.12, 'triangle', 0.07),
};
