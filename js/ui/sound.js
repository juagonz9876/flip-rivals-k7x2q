// Sound effects made in code. No audio files. The browser allows sound only after a tap.
let ctx = null;
let muted = false;

export const isMuted = () => muted;
export function setMuted(v) { muted = v; }

function start() {
  if (muted) return null;
  const Audio = window.AudioContext ?? window.webkitAudioContext;
  if (!Audio) return null;
  try { ctx ??= new Audio(); if (ctx.state === 'suspended') ctx.resume().catch(() => {}); return ctx; } catch { return null; }
}

function tone(freq, at, length, volume = 0.12, type = 'sine', slideTo = freq) {
  const t = ctx.currentTime + at;
  const osc = ctx.createOscillator(); const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  osc.frequency.exponentialRampToValueAtTime(slideTo, t + length);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(volume, t + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t); osc.stop(t + length + 0.02);
}

// Filtered noise that sweeps like a blade across ice.
function scrape(at, length, from, to, volume = 0.1) {
  const t = ctx.currentTime + at;
  const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * length), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const noise = ctx.createBufferSource(); const filter = ctx.createBiquadFilter(); const gain = ctx.createGain();
  noise.buffer = buffer;
  filter.type = 'bandpass'; filter.Q.value = 2.2;
  filter.frequency.setValueAtTime(from, t); filter.frequency.exponentialRampToValueAtTime(to, t + length);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(volume, t + length * 0.35);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
  noise.connect(filter).connect(gain).connect(ctx.destination);
  noise.start(t); noise.stop(t + length);
}

const SCALE = [523.25, 659.25, 783.99, 987.77, 1174.66, 1318.51, 1567.98, 1975.53, 2349.32];
const bell = (f, at, v = 0.1) => { tone(f, at, 0.7, v); tone(f * 2.01, at, 0.35, v * 0.35); };
const sparkle = (n, at = 0, v = 0.05) => { for (let i = 0; i < n; i++) tone(1800 + Math.random() * 2200, at + i * 0.05, 0.16, v); };
const TIERS = ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic', 'exotic'];

const SOUNDS = {
  tap: () => tone(620, 0, 0.06, 0.05, 'triangle', 480),
  glide: () => scrape(0, 0.28, 1400, 3600, 0.07),
  offer: () => { tone(392, 0, 0.1, 0.07, 'triangle'); tone(523, 0.08, 0.14, 0.07, 'triangle'); },
  agree: () => { bell(659.25, 0); bell(987.77, 0.11); },
  left: () => { tone(330, 0, 0.2, 0.08, 'triangle', 262); tone(262, 0.18, 0.35, 0.08, 'triangle', 196); },
  found: () => { tone(880, 0, 0.09, 0.08, 'triangle'); tone(698, 0.09, 0.16, 0.08, 'triangle'); },
  clear: () => tone(988, 0, 0.12, 0.05),
  fixed: () => { scrape(0, 0.16, 2600, 4200, 0.09); scrape(0.17, 0.16, 2600, 4200, 0.09); bell(1174.66, 0.34, 0.07); },
  failed: () => { tone(220, 0, 0.16, 0.09, 'sawtooth', 150); tone(165, 0.15, 0.25, 0.07, 'sawtooth', 110); },
  knock: () => { bell(1046.5, 0, 0.06); bell(1318.51, 0.1, 0.05); },
  sale: () => { [0, 2, 4, 6].forEach((n, i) => bell(SCALE[n], i * 0.08)); sparkle(6, 0.3); },
  loss: () => { tone(392, 0, 0.2, 0.07, 'triangle'); tone(349, 0.16, 0.3, 0.07, 'triangle'); },
  special: () => { [0, 4, 2, 6, 4, 8].forEach((n, i) => bell(SCALE[n], 0.25 + i * 0.16, 0.08)); sparkle(16, 0.9, 0.035); },
};
for (const [i, tier] of TIERS.entries()) {
  SOUNDS[tier] = () => {
    if (i > 2) scrape(0, 0.5, 700, 3800, 0.08);
    const from = i > 2 ? 0.45 : 0.1;
    for (let n = 0; n <= i + 1; n++) bell(SCALE[Math.min(n, 8)], from + n * 0.09, 0.05 + i * 0.008);
    if (i > 1) sparkle(i * 3, from + 0.2);
  };
}

export function play(name) {
  if (!start()) return;
  try { SOUNDS[name]?.(); } catch { /* sound is never worth breaking the game for */ }
}
