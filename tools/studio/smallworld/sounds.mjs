// Small World's sounds: short mono 16-bit WAV files at 11,025 Hz, synthesised here from sine tones with envelopes and seeded
// noise (our own; no samples, no music of anyone else), gentle, one-shots only (no background: the owner's rule). The studio
// plays them as sound items the network's events start (layout.mjs, `on`), so they follow the Sound button alone, as every
// emitter does. Each node's own note, the two-note chime of a new thread, the count's ticks, the spark's notes hop by hop
// and the chord at one world are the engine's own (e6zn_net.js netChime: pitched live by each node's place in the list), so
// they are not here; these sit beside them: the swell as two islands join, a shimmer over the chord at one world, the spark's
// crackle as it sets off, a far call as the shortcuts begin, and the end's chord under the constellation.
// Deterministic: the same bytes every run. makeSounds() -> [{ path, bytes }]
const RATE = 11025;   // (every partial here is under 4 kHz)
const rng = seed => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
function wav(f32) {
  const n = f32.length, b = Buffer.alloc(44 + n * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVE', 8); b.write('fmt ', 12); b.writeUInt32LE(16, 16);
  b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(RATE, 24); b.writeUInt32LE(RATE * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34);
  b.write('data', 36); b.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, f32[i])) * 32767), 44 + i * 2);
  return b;
}
const buf = s => new Float32Array(Math.round(s * RATE));
const hz = m => 440 * Math.pow(2, (m - 69) / 12);   // (a MIDI note's frequency; 60 is middle C, the engine's base)
const norm = (out, peak) => { let m = 0; for (const v of out) m = Math.max(m, Math.abs(v)); const k = m ? peak / m : 1; for (let i = 0; i < out.length; i++) out[i] *= k; return out; };
// (the last 30 ms faded to silence: no click at the end)
const tail = out => { const n = Math.round(0.03 * RATE); for (let i = 0; i < n; i++) out[out.length - 1 - i] *= i / n; return out; };
// a bell-like note: a few partials, each dying away, added at t seconds into out
function bell(out, t, f, len, amp, o = {}) {
  const P = o.partials || [[1, 1, 1], [2.01, 0.3, 1.8], [3.02, 0.12, 2.6]], i0 = Math.round(t * RATE), n = Math.round(len * RATE);
  for (let i = 0; i < n && i0 + i < out.length; i++) {
    const s = i / RATE, att = Math.min(1, s / (o.attack || 0.004));
    let v = 0;
    for (const [k, a, d] of P) v += a * Math.sin(2 * Math.PI * f * k * s) * Math.exp(-s * d * (o.decay || 3));
    out[i0 + i] += amp * att * v;
  }
}
// a soft pad note: a sine and its octave, slowly in (attack s) and slowly out, with a little vibrato
function pad(out, t, f, len, amp, attack) {
  const i0 = Math.round(t * RATE), n = Math.round(len * RATE);
  for (let i = 0; i < n && i0 + i < out.length; i++) {
    const s = i / RATE, env = Math.min(1, s / attack) * Math.min(1, (len - s) / (len * 0.45)), w = 2 * Math.PI * f * (s + 0.0015 * Math.sin(2 * Math.PI * 5 * s));
    out[i0 + i] += amp * env * env * (Math.sin(w) + 0.25 * Math.sin(2 * w) + 0.08 * Math.sin(3 * w));
  }
}

const SOUNDS = {
  // two islands join: a rising swell of an open fifth, 1.6 s (a breath in, then away)
  'sounds/merge-swell.wav': () => { const o = buf(1.6); pad(o, 0, hz(55), 1.6, 0.6, 0.7); pad(o, 0.05, hz(62), 1.55, 0.45, 0.75); pad(o, 0.1, hz(67), 1.5, 0.3, 0.8); return tail(norm(o, 0.42)); },
  // one world: a shimmer over the engine's chord, a quick rising run of high bells and a soft low C under it, 2.2 s
  'sounds/one-world.wav': () => { const o = buf(2.2); [72, 76, 79, 84, 86, 88].forEach((m, i) => bell(o, 0.05 + i * 0.07, hz(m), 1.6, 0.35, { decay: 2.2 })); pad(o, 0, hz(48), 2.2, 0.5, 0.25); return tail(norm(o, 0.45)); },
  // the spark sets off: a little crackle of seeded clicks, brighter at first, over a short rising zip, 0.8 s
  'sounds/spark-crackle.wav': () => {
    const o = buf(0.8), r = rng(23);
    for (let i = 0; i < o.length; i++) { const s = i / RATE; o[i] += 0.35 * Math.sin(2 * Math.PI * (600 + 1400 * s) * s) * Math.exp(-s * 6); }
    for (let k = 0; k < 46; k++) {
      const t0 = Math.pow(r(), 1.6) * 0.7, i0 = Math.round(t0 * RATE), a = (0.4 + 0.6 * r()) * Math.exp(-t0 * 3), f = 1500 + 2000 * r();
      for (let j = 0; j < 90 && i0 + j < o.length; j++) o[i0 + j] += a * Math.sin(2 * Math.PI * f * j / RATE) * Math.exp(-j / 14) * (r() * 0.6 + 0.4);
    }
    return tail(norm(o, 0.4));
  },
  // the shortcuts begin: a far call, two soft bells a fifth apart falling to the low C, as from across a valley, 1.5 s
  'sounds/far-call.wav': () => { const o = buf(1.5); bell(o, 0, hz(79), 1.2, 0.5, { decay: 2, attack: 0.03 }); bell(o, 0.32, hz(72), 1.1, 0.5, { decay: 2, attack: 0.03 }); pad(o, 0.5, hz(60), 1.0, 0.35, 0.3); return tail(norm(o, 0.38)); },
  // the end: a warm chord (C, G, E, D: a major ninth spread wide) swelling in under the constellation and fading, 3.2 s
  'sounds/end-chord.wav': () => { const o = buf(3.2); [[48, 0.55], [55, 0.45], [64, 0.4], [74, 0.3]].forEach(([m, a], i) => pad(o, i * 0.12, hz(m), 3.2 - i * 0.12, a, 0.9)); [84, 86, 88].forEach((m, i) => bell(o, 0.9 + i * 0.25, hz(m), 1.4, 0.18, { decay: 2.4 })); return tail(norm(o, 0.42)); },
};
export const SOUND_FILES = Object.keys(SOUNDS);
export function makeSounds() { return Object.entries(SOUNDS).map(([path, f]) => ({ path, bytes: wav(f()) })); }
