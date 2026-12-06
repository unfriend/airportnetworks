'use strict';
// ================================================================== sound effects ==
// HOST.sfx: the shell's sound effects (the owner, 29 October 2026: "nice sound effects to everything"; after listening to
// phase 1: "sounds are fine, go on"). Phase 1: the shell's own sounds (the headset menu, pointing at the shell's things,
// the circles, the locks, notices, a story loaded, walking into a circle, people coming and going) and a quiet
// background for two stories. Phase 2: sounds inside the stories (their story sounds, tied to their timelines and explore
// actions, kind 'story', played through the same HOST.sfx.play with pitch, dur and n; the stories' cue lines are in
// docs/agents/shell.md, "Sound effects") and a continuous sound a story keeps going while it wants it (HOST.sfx.drone: a robot
// vacuum). Every sound is made here from Web Audio nodes and short generated buffers: no files. The rules:
//  - it plays through HOST.audio's one AudioContext (HOST.audio.fx()), never a context of its own: nothing before the
//    first tap, nothing while the page or the headset is out of view, nothing while only the <audio> element engine
//    runs (Web Audio out, or the element chosen in Sound check), and nothing while the sound is off (the bar's Sound
//    button, or the headset panel's: it silences the narration, the effects and the background alike);
//  - in a headset a sound can come from a place in the room (an HRTF panner; the listener follows your head (kept each frame
//    from shared.js's tick, HOST.sfx.listen; moved while such a sound plays); on a screen it is plain stereo;
//  - it ducks under the narration (-9 dB, down in about 0.4 s, back in about 1.5 s) while HOST.audio.speaking();
//  - at most 16 voices at once (the one quietest now makes room, the oldest of equals), and each sound a minimum gap;
//    at most 4 continuous sounds besides (a fifth replaces the quietest when it is louder);
//  - on or off for every story at once (the Sound effects switch: the headset menu, the page's Shared dialog and Sound
//    check): in a shared room the room's, for everyone in it (HOST.xr.sfx(), key look), else this device's own (sfxOn;
//    ON by default since the owner approved the sounds, a device that saved 'off' stays off); #sfx=on|off in a link.
//    The volume (sfxVolume, 0 to 1, squared as a loudness taper; 0.75 by default) is always this device's own. Never in
//    a story's collab.state();
//  - a quiet looping background (a bed) for two stories only, chosen from the key: the flock dusk air and distant birds,
//    the pass story a deep sea hush with bubbles (the owner, 30 October 2026, after listening to every story's track:
//    "remove the background hums, they are not good ... flock and pass it on can keep their sounds as is, all other
//    background noise can go"). Faded in once the story is built, out when it goes (another story, the Stories screen,
//    a headset in a shared room away from every station), ducked under the voice, off with the effects.
// SFX_LIB holds the recipes, the beds and the engine for any context: tools/sfx.html (the sound board) plays them
// with an engine of its own and renders every one to a file with an OfflineAudioContext (tools/sfx-render.mjs, which
// also renders a story's whole sound track with --story).
(function (root) {
  const MAX = 16;                                  // voices at once
  const DUCK = Math.pow(10, -9 / 20);              // under the voice: -9 dB
  const DUCK_IN = 0.14, DUCK_OUT = 0.5;            // the duck's ramps (time constants, s): down quickly, back gently
  const BED_IN = 3, BED_OUT = 1.5;                 // a bed's fades (s)
  const LEAD = 0.03;                               // a sound starts this far ahead of the context's clock (s)
  const STORY = 1.41;                              // the stories' sounds over their recipes' own levels (+3 dB: one knob for all)
  const VOLS = [0.25, 0.5, 0.75, 1];               // the headset menu's volume steps
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  // ---- seeded randomness: the same sound each time it is made with the same seed (renders do), a little different each play
  function rng(seed) { let s = (seed >>> 0) || 0x9e3779b9; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  const hash = str => { let h = 2166136261; for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619); return h >>> 0; };

  // ---- generated buffers, made once per context
  const CACHE = new WeakMap();
  const cache = c => { let m = CACHE.get(c); if (!m) CACHE.set(c, (m = {})); return m; };
  // 6 s of white, pink or brown noise that loops without a seam (its first 60 ms fade from the tail's continuation)
  function noise(c, kind) {
    const m = cache(c), k = 'n:' + kind;
    if (m[k]) return m[k];
    const n = Math.round(c.sampleRate * 6), F = Math.round(c.sampleRate * 0.06), x = new Float32Array(n + F), r = rng(hash(kind));
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0, last = 0;
    for (let i = 0; i < n + F; i++) {
      const w = r() * 2 - 1;
      if (kind === 'pink') {   // (Paul Kellet's filter)
        b0 = 0.99886 * b0 + w * 0.0555179; b1 = 0.99332 * b1 + w * 0.0750759; b2 = 0.969 * b2 + w * 0.153852;
        b3 = 0.8665 * b3 + w * 0.3104856; b4 = 0.55 * b4 + w * 0.5329522; b5 = -0.7616 * b5 - w * 0.016898;
        x[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11; b6 = w * 0.115926;
      } else if (kind === 'brown') { last = (last + 0.02 * w) / 1.02; x[i] = last * 3.5; }
      else x[i] = w;
    }
    const b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = i < F ? x[i] * Math.sqrt(i / F) + x[n + i] * Math.sqrt(1 - i / F) : x[i];
    return (m[k] = b);
  }
  // 32 s of slow, smooth random values between -1 and 1 (a new one about every `step` s), looped without a seam: the
  // beds' gusts, swells and drifts, so they never repeat audibly
  function wander(c, seed, step) {
    const m = cache(c), k = 'w:' + seed + ':' + step;
    if (m[k]) return m[k];
    const sr = 8000, secs = 32, n = sr * secs, r = rng(seed), P = Math.max(2, Math.round(secs / step)), pts = [];
    for (let i = 0; i < P; i++) pts.push(r() * 2 - 1);
    pts.push(pts[0]);
    const b = c.createBuffer(1, n, sr), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) {
      const u = i / n * P, j = Math.floor(u), f = (1 - Math.cos((u - j) * Math.PI)) / 2;
      d[i] = pts[j] * (1 - f) + pts[j + 1] * f;
    }
    return (m[k] = b);
  }
  // a small room's reverberation (1.8 s, stereo, darker as it fades), for chimes and distant things
  function impulse(c) {
    const m = cache(c);
    if (m.ir) return m.ir;
    const sr = c.sampleRate, n = Math.round(sr * 1.8), pre = Math.round(sr * 0.012), b = c.createBuffer(2, n, sr);
    for (let ch = 0; ch < 2; ch++) {
      const d = b.getChannelData(ch), r = rng(77 + ch);
      let y = 0;
      for (let i = pre; i < n; i++) {
        const t = (i - pre) / sr, a = 0.85 - 0.6 * Math.min(1, t / 1.2);
        y += a * ((r() * 2 - 1) - y);
        d[i] = y * Math.exp(-6.9 * t / 1.3);
      }
    }
    return (m.ir = b);
  }
  // the output's safety: exactly level below 0.6 of full scale, gently rounded above it (a pile of voices never clips)
  function softCurve() {
    const n = 4097, k = new Float32Array(n);
    for (let i = 0; i < n; i++) { const x = i / (n - 1) * 2 - 1, a = Math.abs(x); k[i] = a < 0.6 ? x : Math.sign(x) * (0.6 + 0.4 * Math.tanh((a - 0.6) / 0.4)); }
    return k;
  }

  // ---- the graph on a context: voices into fx (and their reverb send), the bed into bed; both through the volume, the
  // duck and the safety curve to the speakers (or to `dest`, for a render)
  function graph(c, dest) {
    const G = { c };
    G.out = c.createWaveShaper(); G.out.curve = softCurve(); G.out.connect(dest || c.destination);
    G.duck = c.createGain(); G.duck.connect(G.out);
    G.vol = c.createGain(); G.vol.connect(G.duck);
    G.fx = c.createGain(); G.fx.connect(G.vol);
    G.bed = c.createGain(); G.bed.connect(G.vol);
    G.verb = c.createConvolver(); G.verb.buffer = impulse(c);
    G.wet = c.createGain(); G.wet.gain.value = 0.6; G.verb.connect(G.wet); G.wet.connect(G.vol);
    return G;
  }

  // ---- building blocks for the recipes. x: { c, out (the voice's dry input), wet (its reverb send), t (its start),
  // srcs (every source, so a voice cut short stops them), r (its random numbers) }. Times are seconds after x.t.
  function track(x, s, at, dur, offset) { s.start(x.t + at, offset || 0); s.stop(x.t + at + dur); x.srcs.push(s); return s; }
  // a gain with a linear attack (a s) to peak, held (hold s), then an exponential fall to silence over d s
  function amp(x, peak, at, a, d, hold) {
    const g = x.c.createGain(), p = g.gain, t = x.t + at, h = hold || 0;
    p.setValueAtTime(0, t); p.linearRampToValueAtTime(peak, t + a);
    if (h) p.setValueAtTime(peak, t + a + h);
    p.exponentialRampToValueAtTime(peak * 0.0005, t + a + h + d); p.linearRampToValueAtTime(0, t + a + h + d + 0.01);
    return g;
  }
  function send(x, g, k) { if (!k || !x.wet) return; const s = x.c.createGain(); s.gain.value = k; g.connect(s); s.connect(x.wet); }
  // a tone: { type, peak, a, d, hold, f1 (glided to over glide s), detune (cents), send, dest }
  function tone(x, f, at, o) {
    const c = x.c, s = c.createOscillator(), t = x.t + at, a = o.a || 0.004;
    s.type = o.type || 'sine';
    s.frequency.setValueAtTime(f, t);
    if (o.f1) s.frequency.exponentialRampToValueAtTime(o.f1, t + (o.glide || a + o.d));
    if (o.detune) s.detune.value = o.detune;
    const g = amp(x, o.peak, at, a, o.d, o.hold);
    s.connect(g); g.connect(o.dest || x.out); send(x, g, o.send);
    track(x, s, at, a + (o.hold || 0) + o.d + 0.03);
    return g;
  }
  // filtered noise: { kind, type (filter), f, f1 (swept to over glide s), q, peak, a, d, hold, send, dest }
  function hiss(x, at, o) {
    const c = x.c, s = c.createBufferSource(), fl = c.createBiquadFilter(), t = x.t + at, a = o.a || 0.002;
    s.buffer = noise(c, o.kind || 'white'); s.loop = true;
    fl.type = o.type || 'bandpass'; fl.Q.value = o.q || 1;
    fl.frequency.setValueAtTime(o.f, t);
    if (o.f1) fl.frequency.exponentialRampToValueAtTime(o.f1, t + (o.glide || a + (o.hold || 0) + o.d));
    const g = amp(x, o.peak, at, a, o.d, o.hold);
    s.connect(fl); fl.connect(g); g.connect(o.dest || x.out); send(x, g, o.send);
    track(x, s, at, a + (o.hold || 0) + o.d + 0.03, x.r() * 5);
    return g;
  }
  // a soft glass chime: a sine and three quiet partials above it that fade sooner
  function bell(x, f, at, peak, d, wet) {
    for (const [k, g, dk] of [[1, 1, 1], [2.001, 0.15, 0.5], [3.007, 0.06, 0.32], [4.23, 0.03, 0.2]]) tone(x, f * k, at, { peak: peak * g, a: 0.005, d: d * dk, send: wet });
  }
  // a short pitched blip that settles onto its note (the toggles)
  function blip(x, f, at, peak, d) {
    tone(x, f * 1.012, at, { peak, a: 0.002, d, f1: f, glide: 0.018 });
    tone(x, f * 2, at, { peak: peak * 0.12, a: 0.002, d: d * 0.4 });
  }
  // a soft mallet on wood (a sine with a quick, higher overtone): people coming and going
  function mallet(x, f, at, peak, d, wet) {
    tone(x, f, at, { peak, a: 0.003, d, send: wet });
    tone(x, f * 3.98, at, { peak: peak * 0.18, a: 0.001, d: d * 0.16 });
    hiss(x, at, { type: 'bandpass', f: f * 6, q: 1.2, peak: peak * 0.25, a: 0.0008, d: 0.012 });
  }
  // the touch of a button: a short noise tap with a little pitched body
  function tap(x, at, peak, f) {
    hiss(x, at, { type: 'bandpass', f: f * 2.1, q: 0.9, peak, a: 0.0008, d: 0.016 });
    tone(x, f, at, { peak: peak * 0.55, a: 0.001, d: 0.034, f1: f * 0.72, glide: 0.03 });
    tone(x, f * 0.32, at, { peak: peak * 0.3, a: 0.002, d: 0.028, type: 'triangle' });
  }
  // a soft thud with a falling pitch and a short wooden knock over it (things set down on the floor). Kept above about
  // 150 Hz: a headset's speakers give little below that
  function thud(x, at, peak, f0, f1, d) {
    tone(x, f0, at, { peak, a: 0.003, d, f1, glide: d * 0.6 });
    tone(x, f0 * 2.37, at, { peak: peak * 0.35, a: 0.002, d: d * 0.3, f1: f1 * 2.37, glide: d * 0.3, type: 'triangle' });
    hiss(x, at, { kind: 'pink', type: 'bandpass', f: 900, q: 0.8, peak: peak * 0.6, a: 0.001, d: 0.035 });
  }
  // air moving: noise through a band that sweeps from f0 to f1, swelling over its first 40 %
  function swish(x, at, dur, f0, f1, peak, wet) {
    hiss(x, at, { kind: 'pink', type: 'bandpass', f: f0, f1, glide: dur, q: 1.4, peak, a: dur * 0.4, d: dur * 0.6, send: wet });
  }

  // a place inside a sound: grains of a texture spread left and right, on a screen only (a sound from a place in a
  // headset stays one point)
  function spot(x, pan) { if (x.sp || !x.c.createStereoPanner) return x.out; const p = x.c.createStereoPanner(); p.pan.value = clamp(pan, -1, 1); p.connect(x.out); return p; }
  // two octaves of A major's pentatonic scale from A5 (the grains of a network growing)
  const PENTA = [880, 987.77, 1108.73, 1318.51, 1479.98, 1760, 1975.53, 2217.46, 2637.02, 2959.96];

  // ---- the sounds. kind: 'ui' (interface), 'room' (the shared room), 'story' (inside the stories, phase 2); gap: the
  // least time between two of them (ms); level: how loud it is, roughly (the voice limit makes room by it); make(x)
  // returns when it has ended (s, the context's)
  const N = { A5: 880, B5: 987.77, Cs6: 1108.73, E6: 1318.51, E5: 659.26, A4: 440, Fs5: 739.99 };
  const SOUNDS = {
    click: { kind: 'ui', gap: 35, level: 0.35, desc: 'A quiet click: a button on the page or in the headset\'s menu.',
      make(x) { const v = 1 + (x.r() - 0.5) * 0.05; tap(x, 0, 0.13, 1650 * v); return x.t + 0.09; } },
    toggleOn: { kind: 'ui', gap: 35, level: 0.45, desc: 'A switch turned on: a tap and two blips going up.',
      make(x) { tap(x, 0, 0.055, 1500); blip(x, N.B5, 0.004, 0.06, 0.12); blip(x, N.E6, 0.06, 0.07, 0.16); return x.t + 0.3; } },
    toggleOff: { kind: 'ui', gap: 35, level: 0.4, desc: 'A switch turned off: a tap and two blips going down.',
      make(x) { tap(x, 0, 0.05, 1350); blip(x, N.E6, 0.004, 0.055, 0.1); blip(x, N.B5, 0.06, 0.06, 0.15); return x.t + 0.28; } },
    hover: { kind: 'ui', gap: 70, level: 0.15, desc: 'Pointing at something of the shell\'s (a menu button, the clock, a circle): a soft high tick.',
      make(x) { const v = 1 + (x.r() - 0.5) * 0.06; tone(x, 2700 * v, 0, { peak: 0.028, a: 0.0012, d: 0.022 }); hiss(x, 0, { type: 'highpass', f: 5200, q: 0.7, peak: 0.022, a: 0.0005, d: 0.007 }); return x.t + 0.05; } },
    open: { kind: 'ui', gap: 120, level: 0.6, desc: 'The menu opens from the clock: air rising and two notes going up.',
      make(x) { swish(x, 0, 0.24, 520, 2600, 0.06, 0.1); bell(x, N.A5, 0.07, 0.055, 0.45, 0.12); bell(x, N.E6, 0.14, 0.05, 0.55, 0.15); return x.t + 0.85; } },
    close: { kind: 'ui', gap: 120, level: 0.5, desc: 'The menu closes: air falling and two notes going down.',
      make(x) { swish(x, 0, 0.22, 2400, 560, 0.05, 0.08); bell(x, N.E6, 0.02, 0.045, 0.35, 0.1); bell(x, N.A5, 0.09, 0.045, 0.45, 0.12); return x.t + 0.7; } },
    lock: { kind: 'ui', gap: 120, level: 0.55, desc: 'Locked (the circles, or a story): a crisp two-part latch closing.',
      make(x) {
        hiss(x, 0, { type: 'highpass', f: 2600, q: 0.8, peak: 0.12, a: 0.0006, d: 0.012 });
        tone(x, 2350, 0, { peak: 0.03, a: 0.001, d: 0.04 });
        hiss(x, 0.032, { type: 'bandpass', f: 1800, q: 1.1, peak: 0.13, a: 0.0006, d: 0.016 });
        tone(x, 430, 0.032, { peak: 0.09, a: 0.002, d: 0.06, f1: 270, glide: 0.05, type: 'triangle' });
        return x.t + 0.16;
      } },
    unlock: { kind: 'ui', gap: 120, level: 0.45, desc: 'Unlocked: a lighter latch opening and a small note going up.',
      make(x) {
        hiss(x, 0, { type: 'bandpass', f: 2200, q: 1, peak: 0.17, a: 0.0006, d: 0.014 });
        tone(x, 300, 0, { peak: 0.075, a: 0.002, d: 0.05, f1: 430, glide: 0.04, type: 'triangle' });
        tone(x, 1900, 0.03, { peak: 0.05, a: 0.003, d: 0.08, f1: 2600, glide: 0.05 });
        hiss(x, 0.055, { type: 'highpass', f: 4200, q: 0.8, peak: 0.11, a: 0.0006, d: 0.01 });
        return x.t + 0.2;
      } },
    notice: { kind: 'ui', gap: 600, level: 0.8, desc: 'A notice in front of you: a soft two-note chime.',
      make(x) { bell(x, N.Cs6, 0, 0.06, 0.9, 0.22); bell(x, N.A5, 0.15, 0.06, 1.1, 0.25); return x.t + 1.4; } },
    ready: { kind: 'ui', gap: 1500, level: 0.85, desc: 'A story has loaded: three soft notes going up.',
      make(x) {
        bell(x, N.A5, 0, 0.047, 1.1, 0.28); bell(x, N.Cs6, 0.1, 0.043, 1.2, 0.3); bell(x, N.E6, 0.2, 0.043, 1.4, 0.32);
        tone(x, N.A4, 0, { peak: 0.026, a: 0.06, d: 1.3, send: 0.2 });
        return x.t + 1.8;
      } },
    enter: { kind: 'room', gap: 1500, level: 0.9, desc: 'Walking into a circle: a gentle swell, opening and fading.',
      make(x) {
        const c = x.c, t = x.t, lp = c.createBiquadFilter();
        lp.type = 'lowpass'; lp.Q.value = 0.7;
        lp.frequency.setValueAtTime(260, t); lp.frequency.exponentialRampToValueAtTime(2300, t + 0.95); lp.frequency.exponentialRampToValueAtTime(650, t + 2.6);
        const g = amp(x, 0.05, 0, 0.9, 1.6, 0.25);
        lp.connect(g); g.connect(x.out); send(x, g, 0.35);
        for (const [f, k] of [[220, 0.55], [329.63, 0.38], [440, 0.3], [554.37, 0.17], [659.26, 0.1]]) for (const d of [-5, 5]) {
          const s = c.createOscillator(), sg = c.createGain();
          s.type = 'triangle'; s.frequency.value = f; s.detune.value = d; sg.gain.value = k;
          s.connect(sg); sg.connect(lp); track(x, s, 0, 2.85);
        }
        return t + 2.9;
      } },
    grab: { kind: 'room', gap: 150, level: 0.55, desc: 'A circle picked up: air rising and a soft lift.',
      make(x) { swish(x, 0, 0.2, 320, 1700, 0.09); tone(x, 210, 0.02, { peak: 0.1, a: 0.02, d: 0.16, f1: 340, glide: 0.12 }); tone(x, 420, 0.02, { peak: 0.03, a: 0.02, d: 0.12, f1: 680, glide: 0.12 }); tap(x, 0, 0.04, 900); return x.t + 0.3; } },
    drop: { kind: 'room', gap: 150, level: 0.6, desc: 'A circle let go: air falling and a soft landing.',
      make(x) { swish(x, 0, 0.18, 1500, 320, 0.08); thud(x, 0.12, 0.15, 210, 105, 0.2); return x.t + 0.45; } },
    place: { kind: 'room', gap: 30, level: 0.6, desc: 'A circle placed (Arrange all, Add here, Move here, the room map): a soft wooden thunk.',
      make(x) { thud(x, 0, 0.17, 175, 88, 0.24); tone(x, 520, 0, { peak: 0.035, a: 0.002, d: 0.05, f1: 450, glide: 0.04, type: 'triangle', send: 0.12 }); return x.t + 0.38; } },
    join: { kind: 'room', gap: 400, level: 0.5, desc: 'Someone joins the room: two soft wooden notes going up, from where they stand.',
      make(x) { mallet(x, N.E5, 0, 0.09, 0.32, 0.18); mallet(x, N.A5, 0.11, 0.1, 0.4, 0.2); return x.t + 0.7; } },
    leave: { kind: 'room', gap: 400, level: 0.45, desc: 'Someone leaves: the same two notes going down, softer.',
      make(x) { mallet(x, N.A5, 0, 0.075, 0.26, 0.15); mallet(x, N.E5, 0.12, 0.08, 0.36, 0.18); return x.t + 0.65; } },
    // ---- the spaceships (ships.js, v132; kind 'game'): short and dry, at the shell's levels, from where it happens (HRTF in
    // a headset). No engine sound: the owner's rule, no hums or drones unless asked
    zap: { kind: 'game', gap: 60, level: 0.3, desc: 'A ship fires: a quick bright zap falling in pitch.',
      make(x) {
        const v = 1 + (x.r() - 0.5) * 0.06;
        tone(x, 1900 * v, 0, { type: 'square', peak: 0.04, a: 0.002, d: 0.075, f1: 520 * v, glide: 0.07 });
        tone(x, 950 * v, 0, { type: 'triangle', peak: 0.057, a: 0.002, d: 0.06, f1: 300 * v, glide: 0.06 });
        hiss(x, 0, { type: 'highpass', f: 4200, q: 0.7, peak: 0.038, a: 0.0005, d: 0.012 });
        return x.t + 0.12;
      } },
    zapLow: { kind: 'game', gap: 80, level: 0.3, desc: 'A drone fires: a lower, buzzier zap.',
      make(x) {
        tone(x, 820, 0, { type: 'sawtooth', peak: 0.04, a: 0.003, d: 0.12, f1: 210, glide: 0.11 });
        tone(x, 410, 0, { type: 'triangle', peak: 0.07, a: 0.003, d: 0.1, f1: 160, glide: 0.1 });
        return x.t + 0.18;
      } },
    shieldHit: { kind: 'game', gap: 60, level: 0.4, desc: 'A hit taken by a shield: a bright shimmering ping.',
      make(x) {
        for (const [f, pk, d] of [[1480, 0.05, 0.22], [2230, 0.03, 0.16], [3110, 0.016, 0.1]]) tone(x, f, 0, { peak: pk, a: 0.002, d, f1: f * 0.94, glide: d, send: 0.15 });
        hiss(x, 0, { type: 'bandpass', f: 3600, q: 1.5, peak: 0.05, a: 0.001, d: 0.06 });
        return x.t + 0.3;
      } },
    hullHit: { kind: 'game', gap: 60, level: 0.45, desc: 'A hit on the hull: a dull crunch with a short rattle.',
      make(x) {
        thud(x, 0, 0.15, 260, 140, 0.16);
        hiss(x, 0, { kind: 'pink', type: 'bandpass', f: 1300, q: 0.9, peak: 0.1, a: 0.001, d: 0.09 });
        for (const at of [0.03, 0.055, 0.085]) tap(x, at, 0.05, 1200 + x.r() * 500);
        return x.t + 0.3;
      } },
    boost: { kind: 'game', gap: 300, level: 0.5, desc: 'A boost: air rushing up and a rising tone.',
      make(x) { swish(x, 0, 0.5, 380, 2800, 0.1, 0.15); tone(x, 220, 0, { type: 'triangle', peak: 0.06, a: 0.04, d: 0.42, f1: 640, glide: 0.4 }); return x.t + 0.6; } },
    boom: { kind: 'game', gap: 150, level: 0.8, desc: 'A ship, a drone or a target destroyed: a soft burst that rumbles and falls away (kept above about 120 Hz).',
      make(x) {
        hiss(x, 0, { kind: 'pink', type: 'lowpass', f: 3200, f1: 260, glide: 0.8, q: 0.8, peak: 0.17, a: 0.004, d: 0.85, send: 0.25 });
        thud(x, 0, 0.14, 210, 95, 0.5);
        for (const at of [0.06, 0.13, 0.22]) hiss(x, at, { type: 'bandpass', f: 1800 + x.r() * 1400, q: 1.2, peak: 0.042, a: 0.001, d: 0.05 });
        return x.t + 1.1;
      } },
    bump: { kind: 'game', gap: 120, level: 0.3, desc: 'A ship bounces off the arena\'s edge or a wall: a soft rubbery bump.',
      make(x) { thud(x, 0, 0.09, 330, 210, 0.09); tone(x, 620, 0, { type: 'triangle', peak: 0.025, a: 0.002, d: 0.05, f1: 480, glide: 0.04 }); return x.t + 0.18; } },
    launch: { kind: 'game', gap: 600, level: 0.6, desc: 'A ship launched: air rising and two notes going up a fifth.',
      make(x) { swish(x, 0, 0.45, 300, 2400, 0.08, 0.2); blip(x, N.E5, 0.08, 0.06, 0.25); blip(x, N.B5, 0.2, 0.06, 0.35); return x.t + 0.65; } },
    land: { kind: 'game', gap: 600, level: 0.5, desc: 'A ship landed: air falling and two notes going down.',
      make(x) { swish(x, 0, 0.4, 2200, 320, 0.07, 0.2); blip(x, N.B5, 0.05, 0.055, 0.22); blip(x, N.E5, 0.17, 0.055, 0.32); return x.t + 0.6; } },
    respawn: { kind: 'game', gap: 600, level: 0.6, desc: 'A new ship: three quick bright notes going up.',
      make(x) { bell(x, N.E5, 0, 0.045, 0.5, 0.2); bell(x, N.A5, 0.07, 0.045, 0.55, 0.2); bell(x, N.E6, 0.14, 0.045, 0.7, 0.22); return x.t + 0.9; } },
    pickup: { kind: 'game', gap: 200, level: 0.55, desc: 'A pickup taken: a quick sparkling run up.',
      make(x) { [N.A5, N.Cs6, N.E6, 1760].forEach((f, i) => bell(x, f, i * 0.045, 0.04, 0.35, 0.18)); return x.t + 0.6; } },
    pickupEnd: { kind: 'game', gap: 400, level: 0.4, desc: 'A pickup\'s time runs out: two soft notes going down.',
      make(x) { bell(x, N.E6, 0, 0.035, 0.4, 0.15); bell(x, N.A5, 0.12, 0.035, 0.5, 0.18); return x.t + 0.75; } },
    // (the sound board's 3D demo: a bright little shake that is easy to place)
    circle: { kind: 'demo', gap: 0, level: 0.4, desc: 'The 3D demo\'s sound: a small bright shake, easy to place by ear.',
      make(x) { hiss(x, 0, { type: 'bandpass', f: 3200, q: 0.6, peak: 0.3, a: 0.004, d: 0.05 }); tone(x, 1250, 0, { peak: 0.08, a: 0.002, d: 0.05 }); return x.t + 0.1; } },

    // ---- story sounds (phase 2): inside the stories, at moments of their timelines and for their explore actions. x.k is
    // the pitch (a frequency factor: play's `pitch`), x.dur a length in seconds (play's `dur`; each recipe has its own
    // default), x.o play's own options (`n`, a count; `rise`). Soft and rounded, mostly above 150 Hz, and a little
    // quieter than the interface's: they play under the voice, and ten headsets at one station play them within a
    // quarter of a second of each other (open-ear speakers)
    grow: { kind: 'story', gap: 400, level: 0.5, desc: 'A network growing: a soft shimmer of glassy grains that thickens and rises over its length (dur, 4 s by default).',
      uses: 'Nodes and links appearing in every network story (the airports lighting up, the routes weaving in, an interactome, a co-occurrence network).',
      make(x) {
        const D = x.dur || 4, k = x.k, r = x.r, n = Math.round(10 + 6 * D);
        for (let i = 0; i < n; i++) {   // more grains as it goes (t = D * sqrt(u)), and higher
          const u = (i + r() * 0.9) / n, at = D * Math.sqrt(u), j = Math.min(PENTA.length - 1, Math.floor((0.1 + 0.68 * u + 0.22 * r()) * PENTA.length));
          const f = PENTA[j] * k, pk = (0.03 + 0.03 * r()) * (0.55 + 0.45 * u), d = 0.2 + 0.3 * r(), pan = (r() * 2 - 1) * 0.6;
          later(x, at, 7, () => {
            const out = spot(x, pan);
            tone(x, f, at, { peak: pk, a: 0.003, d, send: 0.25, dest: out });
            tone(x, f * 2.76, at, { peak: pk * 0.16, a: 0.002, d: d * 0.35, dest: out });
          });
        }
        hiss(x, 0, { kind: 'pink', type: 'bandpass', f: 2400 * k, f1: 4000 * k, glide: D, q: 0.8, peak: 0.03, a: D * 0.75, d: D * 0.25 + 0.6 });
        return x.t + D + 0.8;
      } },
    link: { kind: 'story', gap: 60, level: 0.35, desc: 'A link snapping on: a bright tick with a short glassy ring.',
      uses: 'One edge drawn (London to New York), two things meeting, a part clicking into place, drugs docking.',
      make(x) { const k = x.k; tap(x, 0, 0.18, 1150 * k); bell(x, 1760 * k, 0.004, 0.1, 0.24, 0.08); return x.t + 0.32; } },
    snap: { kind: 'story', gap: 120, level: 0.4, desc: 'A link breaking: a dry crack and a short falling tone.',
      uses: 'A pair breaking, a network cut in two, the shuffle, CFTR stuck on its way.',
      make(x) {
        const k = x.k;
        hiss(x, 0, { type: 'highpass', f: 3200 * k, q: 0.7, peak: 0.19, a: 0.0004, d: 0.018 });
        hiss(x, 0.011, { type: 'bandpass', f: 1900 * k, q: 1.2, peak: 0.13, a: 0.0004, d: 0.02 });
        tone(x, 900 * k, 0.006, { type: 'triangle', peak: 0.09, a: 0.002, d: 0.24, f1: 300 * k, glide: 0.2 });
        return x.t + 0.32;
      } },
    whoosh: { kind: 'story', gap: 150, level: 0.5, desc: 'Air moving past: a swish whose band sweeps up (pitch above 1) or down (below 1) over its length (dur, 0.9 s by default).',
      uses: 'Flights between scenes, things flying in or apart, a set opening, a scene changed in explore mode.',
      make(x) {
        const D = x.dur || 0.9, k = x.k, ratio = 1.5 * Math.pow(k, 4), mid = 1000 * Math.sqrt(k);
        const f0 = clamp(mid / Math.sqrt(ratio), 160, 7000), f1 = clamp(mid * Math.sqrt(ratio), 160, 7000);
        swish(x, 0, D, f0, f1, 0.42, 0.14); swish(x, 0.02, D, f0 * 1.07, f1 * 1.07, 0.32, 0.14);
        return x.t + D + 0.1;
      } },
    bubble: { kind: 'story', gap: 50, level: 0.3, desc: 'A bubble: a quick rising blip with a soft pop.',
      uses: 'Things appearing one by one: the cell\'s compartments, the jars, the robots added, the fish.',
      make(x) {
        const k = x.k;
        tone(x, 420 * k, 0, { peak: 0.15, a: 0.003, d: 0.08, f1: 900 * k, glide: 0.06 });
        hiss(x, 0.055, { type: 'bandpass', f: 2600 * k, q: 2, peak: 0.055, a: 0.0005, d: 0.008 });
        return x.t + 0.14;
      } },
    pick: { kind: 'story', gap: 60, level: 0.35, desc: 'Something picked: a soft pluck with a short ring.',
      uses: 'Explore mode\'s picks (an airport, a gene, a cell, a plot, an organ), a thing singled out in the story.',
      make(x) {
        const k = x.k;
        tone(x, 587.33 * k * 1.015, 0, { type: 'triangle', peak: 0.135, a: 0.0015, d: 0.17, f1: 587.33 * k, glide: 0.02 });
        tone(x, 1174.66 * k, 0, { peak: 0.04, a: 0.001, d: 0.06 });
        hiss(x, 0, { type: 'bandpass', f: 2800 * k, q: 1.5, peak: 0.07, a: 0.0005, d: 0.01 });
        return x.t + 0.24;
      } },
    ping: { kind: 'story', gap: 300, level: 0.5, desc: 'A result: a small two-note chime going up a fifth (higher and drier than a notice).',
      uses: 'A path found, a top candidate, a score, an answer shown, the end of a story.',
      make(x) { const k = x.k; bell(x, 1760 * k, 0, 0.05, 0.6, 0.08); bell(x, 2637.02 * k, 0.11, 0.045, 0.75, 0.1); return x.t + 1.0; } },
    step: { kind: 'story', gap: 60, level: 0.3, desc: 'One step of a sequence: a short glassy tick (its pitch set per step).',
      uses: 'The hops of a path, the codes on a chip, a circuit\'s gates, dates, decades, a slider passing a named stop.',
      make(x) { const k = x.k; tone(x, 1320 * k, 0, { type: 'triangle', peak: 0.09, a: 0.0015, d: 0.07 }); tap(x, 0, 0.055, 1320 * k); return x.t + 0.12; } },
    rise: { kind: 'story', gap: 600, level: 0.8, desc: 'A reveal: a soft chord that swells, opens and rises a fourth over its length (dur, 2 s by default), then fades.',
      uses: 'A set or a big structure appearing: the globe, the tower of scales, the pyramid, every airport open again.',
      make(x) {
        const c = x.c, t = x.t, D = x.dur || 2, k = x.k, lp = c.createBiquadFilter();
        lp.type = 'lowpass'; lp.Q.value = 0.7;
        lp.frequency.setValueAtTime(320 * k, t); lp.frequency.exponentialRampToValueAtTime(3400 * k, t + D * 0.6); lp.frequency.exponentialRampToValueAtTime(1000 * k, t + D * 1.15);
        const g = amp(x, 0.045, 0, D * 0.45, D * 0.65, D * 0.08);
        lp.connect(g); g.connect(x.out); send(x, g, 0.3);
        for (const [f, kk] of [[220, 0.5], [329.63, 0.36], [440, 0.3], [554.37, 0.2], [659.26, 0.14], [880, 0.06]]) for (const dt of [-6, 6]) {
          const s = c.createOscillator(), sg = c.createGain();
          s.type = 'triangle'; s.detune.value = dt; sg.gain.value = kk;
          s.frequency.setValueAtTime(f * k, t); s.frequency.exponentialRampToValueAtTime(f * k * 4 / 3, t + D * 0.85);
          s.connect(sg); sg.connect(lp); track(x, s, 0, D * 1.2 + 0.05);
        }
        return t + D * 1.2 + 0.1;
      } },
    knock: { kind: 'story', gap: 200, level: 0.55, desc: 'A closure or a knockout: a soft low thud with a dull knock (a robot\'s bump at pitch 1.8).',
      uses: 'Airports closing, layers knocked out, cores lifting, a slice falling flat, a robot bumping into something.',
      make(x) { const k = x.k; thud(x, 0, 0.16, 230 * k, 135 * k, 0.26); tone(x, 400 * k, 0.002, { type: 'triangle', peak: 0.06, a: 0.002, d: 0.07, f1: 310 * k, glide: 0.05 }); return x.t + 0.4; } },
    heart: { kind: 'story', gap: 800, level: 0.5, desc: 'A heartbeat: lub-dub, two low soft thuds.',
      uses: 'The heart in the motor unit.',
      make(x) {
        const k = x.k;
        for (const [at, pk, f] of [[0, 0.16, 180], [0.16, 0.115, 205]]) {   // (above 150 Hz, where a headset's speakers still give)
          tone(x, f * k, at, { peak: pk, a: 0.006, d: 0.15, f1: f * 0.65 * k, glide: 0.12 });
          tone(x, f * 2.4 * k, at, { type: 'triangle', peak: pk * 0.4, a: 0.003, d: 0.06 });
          hiss(x, at, { kind: 'pink', type: 'lowpass', f: 520, q: 0.7, peak: pk * 0.35, a: 0.002, d: 0.05 });
        }
        return x.t + 0.5;
      } },
    flutter: { kind: 'story', gap: 300, level: 0.5, desc: 'Wings: a fast flutter of feathered air passing by (dur, 0.6 s by default).',
      uses: 'The flock passing near you, the flock bursting away from a falcon, the birds\' number changed.',
      make(x) {
        const c = x.c, t = x.t, D = x.dur || 0.6, k = x.k, r = x.r, env = amp(x, 0.7, 0, D * 0.35, D * 0.65);
        env.connect(x.out); send(x, env, 0.12);
        for (const [f0, f1, lv, rate] of [[900, 1700, 1, 14 + r() * 2], [2600, 3800, 0.45, 16 + r() * 2]]) {   // two bands, each beating 14 to 18 times a second
          const s = c.createBufferSource(), bp = c.createBiquadFilter(), fl = c.createGain(), w = c.createOscillator(), wg = c.createGain();
          s.buffer = noise(c, 'pink'); s.loop = true;
          bp.type = 'bandpass'; bp.Q.value = 0.9; bp.frequency.setValueAtTime(f0 * k, t); bp.frequency.exponentialRampToValueAtTime(f1 * k, t + D);
          fl.gain.value = 0.5 * lv; w.frequency.value = rate; wg.gain.value = 0.5 * lv; w.connect(wg); wg.connect(fl.gain);
          s.connect(bp); bp.connect(fl); fl.connect(env);
          track(x, s, 0, D + 0.05, r() * 5); track(x, w, 0, D + 0.05);
        }
        return t + D + 0.1;
      } },
    rush: { kind: 'story', gap: 300, level: 0.6, desc: 'Water rushing: a deep swell of noise that opens and closes (dur, 1.2 s by default).',
      uses: 'The shark, the school turning, flows (the Sankey diagram, the nitrogen seeping, the soil\'s flows).',
      make(x) {
        const c = x.c, t = x.t, D = x.dur || 1.2, k = x.k, r = x.r, lp = c.createBiquadFilter(), hp = filter(c, 'highpass', 160, 0.7), hp2 = filter(c, 'highpass', 160, 0.7), env = amp(x, 0.2, 0, D * 0.45, D * 0.55);
        lp.type = 'lowpass'; lp.Q.value = 0.8;
        lp.frequency.setValueAtTime(300 * k, t); lp.frequency.exponentialRampToValueAtTime(1400 * k, t + D * 0.45); lp.frequency.exponentialRampToValueAtTime(400 * k, t + D);
        lp.connect(hp); hp.connect(hp2); hp2.connect(env); env.connect(x.out); send(x, env, 0.1);
        for (const [kind, lv] of [['brown', 1], ['pink', 0.35]]) {
          const s = c.createBufferSource(), g = c.createGain();
          s.buffer = noise(c, kind); s.loop = true; g.gain.value = lv; s.connect(g); g.connect(lp); track(x, s, 0, D + 0.05, r() * 5);
        }
        return t + D + 0.1;
      } },
    patter: { kind: 'story', gap: 300, level: 0.45, desc: 'Many small things landing: a patter of tiny clicks over its length (dur, 1.5 s by default), thinning at the end.',
      uses: 'Fertiliser falling, crumbs spilled, slides flying onto a wall, read-outs piling up, random closures.',
      make(x) {
        const D = x.dur || 1.5, k = x.k, r = x.r, n = Math.max(3, Math.round(25 * D));
        for (let i = 0; i < n; i++) {   // (t = D * u^1.3: fewer as it goes)
          const u = (i + r()) / n, at = D * Math.pow(u, 1.3), f = (2000 + 3000 * r()) * k;
          hiss(x, at, { type: 'bandpass', f, q: 2.2, peak: (0.14 + 0.3 * r()) * (1 - 0.6 * u), a: 0.0005, d: 0.008 + 0.014 * r(), dest: spot(x, (r() * 2 - 1) * 0.7) });
        }
        return x.t + D + 0.1;
      } },
    spark: { kind: 'story', gap: 120, level: 0.35, desc: 'A nerve impulse or a signal: a quick crackle and a falling zap.',
      uses: 'Impulses running down a nerve, a junction firing, a signal starting its relay.',
      make(x) {
        const c = x.c, k = x.k, lp = c.createBiquadFilter();
        lp.type = 'lowpass'; lp.frequency.value = 3600 * k; lp.Q.value = 0.7; lp.connect(x.out);
        for (const [at, pk] of [[0, 0.19], [0.012, 0.13], [0.03, 0.095]]) hiss(x, at, { type: 'highpass', f: 2800 * k, q: 0.8, peak: pk, a: 0.0004, d: 0.003 });
        tone(x, 2400 * k, 0.004, { type: 'square', peak: 0.048, a: 0.002, d: 0.2, f1: 600 * k, glide: 0.18, dest: lp });
        return x.t + 0.3;
      } },
    pulse: { kind: 'story', gap: 400, level: 0.45, desc: 'A signal spreading: a soft round ping with a slight fall and a long tail.',
      uses: 'A module glowing, walkers setting out, a disease neighbourhood lighting up, an outbreak started.',
      make(x) {
        const k = x.k;
        tone(x, 660 * k, 0, { peak: 0.077, a: 0.008, d: 1.1, f1: 620 * k, glide: 1.0, send: 0.3 });
        tone(x, 990 * k, 0, { peak: 0.018, a: 0.01, d: 0.8, send: 0.3 });
        return x.t + 1.3;
      } },
    clink: { kind: 'story', gap: 80, level: 0.35, desc: 'Glass: a high, bright clink with an inharmonic ring.',
      uses: 'Glass slides, the qubits\' little cubes, a slide picked.',
      make(x) {
        const k = x.k;
        for (const [m, g, dk] of [[1, 1, 1], [2.76, 0.5, 0.6], [5.4, 0.25, 0.35], [8.9, 0.12, 0.2]]) if (2100 * k * m < 16000) tone(x, 2100 * k * m, 0, { peak: 0.066 * g, a: 0.0015, d: 0.35 * dk, send: 0.1 });
        hiss(x, 0, { type: 'highpass', f: 6000, q: 0.7, peak: 0.03, a: 0.0003, d: 0.004 });
        return x.t + 0.45;
      } },
    ratchet: { kind: 'story', gap: 300, level: 0.4, desc: 'A mechanism turning: n small clicks with a body, evenly over its length (dur, 2 s and n 8 by default), each a little higher with rise.',
      uses: 'Gears, slices scanned, stacks filling, a sum built brick by brick, trees voting.',
      make(x) {
        const D = x.dur || 2, k = x.k, n = clamp(Math.round(+x.o.n || 8), 1, 64), up = !!x.o.rise;
        for (let i = 0; i < n; i++) {
          const at = D * i / n, f = (i % 2 ? 1450 : 1100) * k * (up ? Math.pow(1.04, i) : 1);
          tap(x, at, 0.125, f); tone(x, f * 0.5, at, { type: 'triangle', peak: 0.07, a: 0.001, d: 0.03 });
        }
        return x.t + D + 0.15;
      } },
  };
  // the order the sound board and the samples list them in: the shell's sounds, then the stories'
  const ORDER = ['click', 'toggleOn', 'toggleOff', 'hover', 'open', 'close', 'lock', 'unlock', 'notice', 'ready', 'enter', 'grab', 'drop', 'place', 'join', 'leave',
    'zap', 'zapLow', 'shieldHit', 'hullHit', 'boost', 'boom', 'bump', 'launch', 'land', 'respawn', 'pickup', 'pickupEnd'];   // (the last twelve: the spaceships', ships.js)
  const ORDER_STORY = ['grow', 'link', 'snap', 'whoosh', 'bubble', 'pick', 'ping', 'step', 'rise', 'knock', 'heart', 'flutter', 'rush', 'patter', 'spark', 'pulse', 'clink', 'ratchet'];

  // what a recipe reads (x): its context, where it goes (out, and its reverb send wet), its start, its sources, its random
  // numbers, and play's options: pitch (k, a frequency factor), dur (its length, s; 0: the recipe's own), o (all of them:
  // n, rise ...); sp: it comes from a place in a headset (one point: no stereo inside it)
  function xOf(c, out, wet, t, r, o, sp) {
    o = o || {};
    const x = { c, out, wet, t, srcs: [], r, k: clamp(+o.pitch || 1, 0.25, 4), dur: +o.dur > 0 ? clamp(+o.dur, 0.05, 40) : 0, o, sp: !!sp, pend: null };
    if (o.defer) x.pend = [];   // (the engine's: grains are made as they fall due, `later`; a render or a dry run makes them at once)
    return x;
  }
  // a grain a recipe hands to the engine's 100 ms step (v137: a long texture made all its grains in one task, 70 to 200
  // nodes): fn makes it, `at` seconds after the voice starts, w is about how many nodes it makes. Its random numbers are
  // drawn by the recipe before, in the same order, so the sound is the same either way. Without a scheduler (a render, a
  // dry run) it is made at once
  function later(x, at, w, fn) { if (x.pend) x.pend.push([x.t + at, w, fn]); else fn(); }
  // one sound: its recipe into a dry gain (through an HRTF panner at a place in a headset, or a stereo panner on a
  // screen) and a reverb send. o: { gain, at: [x, y, z], spatial, pan (-1 left .. 1 right), seed, pitch, dur, n ... }
  function voice(G, name, t, o) {
    const R = SOUNDS[name], c = G.c, k = (o.gain == null ? 1 : o.gain) * (R.kind === 'story' ? STORY : 1);
    const g = c.createGain(), w = c.createGain();
    g.gain.value = k; w.gain.value = k;
    let p = null;
    if (o.at && o.spatial && c.createPanner) {
      p = c.createPanner();
      p.panningModel = 'HRTF'; p.distanceModel = 'inverse'; p.refDistance = 1; p.rolloffFactor = 0.8; p.maxDistance = 100;
      if (p.positionX) { p.positionX.value = o.at[0]; p.positionY.value = o.at[1]; p.positionZ.value = o.at[2]; } else p.setPosition(o.at[0], o.at[1], o.at[2]);
    } else if (o.pan && c.createStereoPanner) { p = c.createStereoPanner(); p.pan.value = clamp(o.pan, -1, 1); }
    if (p) { g.connect(p); p.connect(G.fx); } else g.connect(G.fx);
    w.connect(G.verb);
    const sp = !!(p && p.panningModel), x = xOf(c, g, w, t, rng(o.seed == null ? hash(name) : o.seed), o, sp);
    const end = R.make(x);
    return { name, g, w, p, srcs: x.srcs, t0: t, end, level: (R.level || 0.5) * k, spatial: sp, pend: x.pend };
  }
  // a stand-in context that records nothing, for a dry run of a recipe (its length): nodes that do nothing, buffers
  // that keep nothing, at a low rate (its noise is made once)
  let DRY = null;
  function dry() {
    if (DRY) return DRY;
    const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {}, cancelScheduledValues() {} });
    const node = () => ({ connect() {}, disconnect() {}, start() {}, stop() {}, setPosition() {}, gain: param(), frequency: param(), detune: param(), Q: param(), pan: param(),
      positionX: param(), positionY: param(), positionZ: param() });
    const buf = new Float32Array(1);
    return (DRY = { sampleRate: 8000, currentTime: 0, createGain: node, createOscillator: node, createBiquadFilter: node, createBufferSource: node, createStereoPanner: node,
      createPanner: node, createBuffer: () => ({ getChannelData: () => buf }) });
  }
  // how long a sound lasts (s) with these options (pitch, dur, n ...): from a dry run, as renderSound sizes its render;
  // the tests' overlap check. 0 for a name it does not know
  function length(name, o) {
    const R = SOUNDS[name];
    if (!R) return 0;
    const c = dry();
    return R.make(xOf(c, c.createGain(), null, 0, rng(1), o || {}, false));
  }

  // ---- continuous sounds (drones): a story keeps one going by asking for it every frame (HOST.sfx.drone); it fades in,
  // follows its gain, pitch and place smoothly, and fades out once nobody asks. d: { c, out (the recipe's output),
  // srcs, t, r, tune (the [AudioParam, value at pitch 1] pairs its pitch moves) }; level: its gain at full
  const DRONES = {
    vacuum: { level: 1, desc: 'A robot vacuum: a soft motor whine and brushed air; its pitch follows the robot\'s speed.',
      uses: 'The robot gang: the two robots nearest you while they move.',
      make(d) {
        const c = d.c, s = osc(d, 'sawtooth', 220), lp = filter(c, 'lowpass', 900, 0.8), g = gain(c, 0.04);
        s.connect(lp); lp.connect(g); g.connect(d.out);
        lfo(d, 5.3, 2.5, s.frequency);   // (a little wobble in the motor)
        const n = loop(d, 'white'), bp = filter(c, 'bandpass', 1500, 1.2), ng = gain(c, 0.02);
        n.connect(bp); bp.connect(ng); ng.connect(d.out);
        lfo(d, 0.7, 0.006, ng.gain);
        d.tune.push([s.frequency, 220], [bp.frequency, 1500], [lp.frequency, 900]);
      } },
  };
  const ORDER_DRONE = ['vacuum'];   // (the machine's hum went with the backgrounds, 30 October 2026)
  // one continuous sound on G from t: its gain (lv, from 0: the caller fades it), its panner (HRTF at a place in a
  // headset, stereo on a screen) into G.fx, a little reverb. o: { at, spatial, pan, pitch }
  function droneVoice(G, name, t, o, seed) {
    const c = G.c, R = DRONES[name], lv = gain(c, 0), out = gain(c, R.level || 1), wet = gain(c, 0.12);
    out.connect(lv); lv.connect(wet); wet.connect(G.verb);
    let p = null;
    if (o.spatial && o.at && c.createPanner) {
      p = c.createPanner();
      p.panningModel = 'HRTF'; p.distanceModel = 'inverse'; p.refDistance = 1; p.rolloffFactor = 0.8; p.maxDistance = 100;
      if (p.positionX) { p.positionX.value = o.at[0]; p.positionY.value = o.at[1]; p.positionZ.value = o.at[2]; } else p.setPosition(o.at[0], o.at[1], o.at[2]);
    } else if (c.createStereoPanner) { p = c.createStereoPanner(); p.pan.value = clamp(+o.pan || 0, -1, 1); }
    if (p) { lv.connect(p); p.connect(G.fx); } else lv.connect(G.fx);
    const d = { c, name, out, lv, p, wet, t, srcs: [], r: rng(seed == null ? hash(name) : seed), tune: [], k: 1, gn: 0, at: o.at ? o.at.slice() : null, pan: +o.pan || 0,
      sp: !!(p && p.panningModel) };
    R.make(d);
    const k = clamp(+o.pitch || 1, 0.25, 4);
    if (k !== 1) { for (const [q, b] of d.tune) q.value = b * k; d.k = k; }
    return d;
  }
  // a drone follows what it is asked for, smoothly (0.08 s), changed only where it changed (few automation events). (v299,
  // as Talk's voices, shared.js talkTo: each glide clears the param's events from t on first, t the context's time now, so
  // a "running" context whose clock stands still, an unworn headset, never piles them up as a robot moves; while the clock
  // runs there are none from t on but this frame's own, which the new glide replaced anyway: the same sound. Only
  // droneOff schedules ahead, on a drone no longer followed)
  const follow = (P, v, t, k) => { P.cancelScheduledValues(t); P.setTargetAtTime(v, t, k); };
  function droneFollow(d, o, t) {
    const gn = clamp(o.gain == null ? 1 : +o.gain || 0, 0, 2), k = clamp(+o.pitch || 1, 0.25, 4);
    if (Math.abs(gn - d.gn) > 0.004) { follow(d.lv.gain, gn, t, d.gn ? 0.08 : 0.1); d.gn = gn; }
    if (Math.abs(k - d.k) > 0.002) { for (const [q, b] of d.tune) follow(q, b * k, t, 0.08); d.k = k; }
    if (d.sp && o.at && d.p.positionX && (!d.at || Math.hypot(o.at[0] - d.at[0], o.at[1] - d.at[1], o.at[2] - d.at[2]) > 0.01)) {
      follow(d.p.positionX, o.at[0], t, 0.08); follow(d.p.positionY, o.at[1], t, 0.08); follow(d.p.positionZ, o.at[2], t, 0.08); d.at = o.at.slice();
    } else if (!d.sp && d.p && d.p.pan && o.pan != null && Math.abs(o.pan - d.pan) > 0.01) { follow(d.p.pan, clamp(+o.pan || 0, -1, 1), t, 0.08); d.pan = +o.pan || 0; }
  }
  function droneOff(d, t, secs) {
    try {
      const p = d.lv.gain;
      p.cancelScheduledValues(t); p.setValueAtTime(p.value, t); p.linearRampToValueAtTime(0, t + secs);
      for (const s of d.srcs) { try { s.stop(t + secs + 0.05); } catch (e) { /* stopped */ } }
    } catch (e) { /* its context is gone */ }
    d.gone = t + secs + 0.1;
  }

  // ---- the beds: loops that run until faded out. b: { c, out (the bed's gain), wet (its reverb send), r, next }. level:
  // each made about -35 LUFS at full effects volume (measured: tools/sfx-render.mjs), some 20 dB under the narration
  const BEDS = {
    dusk: { desc: 'The flock: dusk air, swaying, and distant birds now and then.', level: 1.66 },
    sea: { desc: 'Pass it on (the fish): a deep sea hush that swells slowly, and a bubble now and then.', level: 0.172 },
  };
  // only the flock and the pass story have one (the owner: "flock and pass it on can keep their sounds as is, all other
  // background noise can go"); every other story, and the design room, none ('')
  const bedOf = key => ({ flock: 'dusk', pass: 'sea' }[key] || '');
  function loop(b, kind, pan) {
    const c = b.c, s = c.createBufferSource();
    s.buffer = noise(c, kind); s.loop = true;
    b.srcs.push(s); s.start(b.t, b.r() * 5);
    if (!pan || !c.createStereoPanner) return s;
    const p = c.createStereoPanner(); p.pan.value = pan; s.connect(p);
    return p;
  }
  function filter(c, type, f, q) { const n = c.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q == null ? 0.7 : q; return n; }
  function gain(c, v) { const g = c.createGain(); g.gain.value = v; return g; }
  // a steady sine (or other) wave moving a parameter up and down by depth
  function lfo(b, rate, depth, param, type) {
    const c = b.c, s = c.createOscillator(), g = gain(c, depth);
    s.type = type || 'sine'; s.frequency.value = rate; s.connect(g); g.connect(param);
    b.srcs.push(s); s.start(b.t);
    return s;
  }
  // a slow random drift of a parameter by depth (the same seed: the same drift, so gusts can move several things at once)
  function drift(b, seed, step, depth, param) {
    const c = b.c, s = c.createBufferSource(), g = gain(c, depth);
    s.buffer = wander(c, seed, step); s.loop = true; s.connect(g); g.connect(param);
    b.srcs.push(s); s.start(b.t, b.r() * 20);
    return s;
  }
  function osc(b, type, f, detune) {
    const c = b.c, s = c.createOscillator();
    s.type = type; s.frequency.value = f; if (detune) s.detune.value = detune;
    b.srcs.push(s); s.start(b.t);
    return s;
  }
  // one-off sounds a bed schedules ahead of time (birds, bubbles): not tracked, they stop by themselves
  function bedLater(b, t, w, fn) { if (b.pend) b.pend.push([t, w, fn]); else fn(); }
  // (the random numbers are drawn at once, in the order they always were; the nodes are made when the bed's step finds
  // the chirp due, `later`)
  function chirp(b, t, f, dur, peak, pan) {
    const r = b.r, P = { vg: f * (0.02 + r() * 0.05), up: f * (1.08 + r() * 0.3), dn: f * (0.82 + r() * 0.25), vf: 28 + r() * 40 };
    bedLater(b, t, 9, () => chirpMake(b, t, f, dur, peak, pan, P));
  }
  function chirpMake(b, t, f, dur, peak, pan, P) {
    const c = b.c, s = c.createOscillator(), v = c.createOscillator(), vg = gain(c, P.vg), g = c.createGain();
    s.frequency.setValueAtTime(f, t); s.frequency.linearRampToValueAtTime(P.up, t + dur * 0.45); s.frequency.linearRampToValueAtTime(P.dn, t + dur);
    v.frequency.value = P.vf; v.connect(vg); vg.connect(s.frequency);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + 0.008); g.gain.exponentialRampToValueAtTime(peak * 0.001, t + dur); g.gain.linearRampToValueAtTime(0, t + dur + 0.01);
    const lp = filter(c, 'lowpass', 5200, 0.5);
    s.connect(g); g.connect(lp);
    let o = lp;
    if (c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = pan; lp.connect(p); o = p; }
    o.connect(b.out); const w = gain(c, 1.6); o.connect(w); w.connect(b.wet);   // (distant: more of the room than of the bird)
    s.start(t); v.start(t); s.stop(t + dur + 0.02); v.stop(t + dur + 0.02);
  }
  function bubble(b, t, f, peak, pan) {
    const d = 0.05 + b.r() * 0.04, up = f * (1.8 + b.r() * 0.8);
    bedLater(b, t, 6, () => bubbleMake(b, t, f, peak, pan, d, up));
  }
  function bubbleMake(b, t, f, peak, pan, d, up) {
    const c = b.c, s = c.createOscillator(), g = c.createGain();
    s.frequency.setValueAtTime(f, t); s.frequency.exponentialRampToValueAtTime(up, t + d);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + 0.004); g.gain.exponentialRampToValueAtTime(peak * 0.001, t + d + 0.03); g.gain.linearRampToValueAtTime(0, t + d + 0.04);
    const lp = filter(c, 'lowpass', 2400, 0.5);
    s.connect(g); g.connect(lp);
    let o = lp;
    if (c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = pan; lp.connect(p); o = p; }
    o.connect(b.out); const w = gain(c, 0.6); o.connect(w); w.connect(b.wet);
    s.start(t); s.stop(t + d + 0.05);
  }
  const MAKE = {
    dusk(b) {
      const c = b.c;
      for (const [pan, seed] of [[-0.7, 21], [0.7, 22]]) {
        const n = loop(b, 'pink', pan), hp = filter(c, 'highpass', 110), lp = filter(c, 'lowpass', 1300), g = gain(c, 0.07);
        n.connect(hp); hp.connect(lp); lp.connect(g); g.connect(b.out);
        drift(b, seed, 4, 0.028, g.gain); drift(b, seed + 10, 5, 380, lp.frequency);
      }
      const hi = loop(b, 'white'), bp = filter(c, 'bandpass', 5200, 0.5), hg = gain(c, 0.0035);
      hi.connect(bp); bp.connect(hg); hg.connect(b.out);
      b.next = b.t + 1 + b.r() * 2;
      b.fill = until => {   // a phrase of two to five chirps from somewhere far off, every two to seven seconds
        while (b.next < until) {
          const pan = (b.r() * 2 - 1) * 0.9, n = 2 + Math.floor(b.r() * 4), f = 2600 + b.r() * 2000, peak = 0.01 + b.r() * 0.014;
          let t = b.next;
          for (let i = 0; i < n; i++) { const d = 0.05 + b.r() * 0.08; chirp(b, t, f * (0.9 + b.r() * 0.25), d, peak * (0.7 + b.r() * 0.3), pan); t += d + 0.04 + b.r() * 0.12; }
          b.next += 2 + b.r() * 5;
        }
      };
    },
    sea(b) {
      const c = b.c;
      for (const [pan, seed] of [[-0.6, 31], [0.6, 32]]) {
        const n = loop(b, 'brown', pan), hp = filter(c, 'highpass', 140, 0.6), lp = filter(c, 'lowpass', 560, 0.5), g = gain(c, 0.5);
        n.connect(hp); hp.connect(lp); lp.connect(g); g.connect(b.out);
        lfo(b, 0.07 + (seed - 31) * 0.013, 200, lp.frequency); drift(b, seed, 6, 120, lp.frequency);
        lfo(b, 0.09 + (seed - 31) * 0.011, 0.07, g.gain);
      }
      const sh = loop(b, 'pink'), bp = filter(c, 'bandpass', 900, 0.7), sg = gain(c, 0.02);
      sh.connect(bp); bp.connect(sg); sg.connect(b.out); drift(b, 33, 4, 0.014, sg.gain);
      b.next = b.t + 1.5 + b.r() * 2;
      b.fill = until => {   // a bubble or a little run of them, every one to four seconds
        while (b.next < until) {
          const pan = (b.r() * 2 - 1) * 0.8, n = 1 + Math.floor(b.r() * 3);
          let t = b.next;
          for (let i = 0; i < n; i++) { bubble(b, t, 280 + b.r() * 420, 0.006 + b.r() * 0.01, pan); t += 0.06 + b.r() * 0.12; }
          b.next += 1 + b.r() * 3;
        }
      };
    },
  };
  // a bed for a story's key, starting at t (silent until faded in), or null for a story without one
  function bed(G, key, t, seed, defer) {
    const kind = bedOf(key);
    if (!kind) return null;
    const c = G.c, out = gain(c, 0), lv = gain(c, BEDS[kind].level), wet = gain(c, 1);
    out.connect(lv); lv.connect(G.bed); wet.connect(G.verb);
    const b = { c, key, kind, out, lv, wet, t, srcs: [], r: rng(seed == null ? hash(key) : seed), next: Infinity, fill: () => {}, pend: defer ? [] : null };
    MAKE[kind](b);
    return b;
  }
  function bedIn(b, t, secs) { const p = b.out.gain; p.cancelScheduledValues(t); p.setValueAtTime(p.value, t); p.linearRampToValueAtTime(1, t + secs); }
  function bedOut(b, t, secs) {
    const p = b.out.gain;
    p.cancelScheduledValues(t); p.setValueAtTime(p.value, t); p.linearRampToValueAtTime(0, t + secs);
    for (const s of b.srcs) { try { s.stop(t + secs + 0.05); } catch (e) { /* stopped */ } }
    b.gone = t + secs + 0.1;
  }

  // ---- the engine. A: { fx() (the context to play through now, or null), speaking() (the narration sounds now),
  // bed() (the story on show, whose bed plays if it has one; '' none), spatial() (in a headset: sounds come from places),
  // get(k), put(k, v) (this device's settings; null keeps them in memory), muted() (optional: the sound is off, Sound
  // line), on() and set(on) (optional: the Sound effects switch kept elsewhere, the app's HOST.xr: in a shared room the
  // room's; on() gives a boolean, set(on) true once it took it; without them the engine keeps its own, sfxOn) }
  const MAXD = 4;                                  // continuous sounds at once (besides the 16 voices)
  function engine(A) {
    const S = { on: true, vol: 0.75, c: null, G: null, voices: [], gone: [], last: {}, played: 0, cut: 0, lastAt: 0, lastName: '', lastSpatial: false,
      speak: false, bed: null, bedKey: '', old: [], head: null, n: 0, an: null, buf: null, drones: new Map(), dold: [], was: null };
    const get = k => { try { return A.get ? A.get(k) : null; } catch (e) { return null; } };
    const put = (k, v) => { try { if (A.put) A.put(k, v); } catch (e) { /* storage blocked */ } };
    // on by default (the owner approved the sounds, 29 October 2026): only a device that turned them off keeps them off
    S.on = get('sfxOn') !== 'off';
    { const v = parseFloat(get('sfxVolume')); if (isFinite(v)) S.vol = clamp(v, 0, 1); }
    // on or off now: the switch kept elsewhere when there is one (the app's: a shared room's, or this device's), else ours
    const isOn = () => { try { const v = A.on ? A.on() : null; if (typeof v === 'boolean') return v; } catch (e) { /* ours */ } return S.on; };
    const taper = v => v * v;
    // the context to play through, the graph built on it (again when HOST.audio started a new one); null while off or silent
    function ctx() {
      let c = null;
      try { c = A.fx(); } catch (e) { c = null; }
      if (!isOn() || !c) return null;
      if (c !== S.c) build(c);
      return c;
    }
    function build(c) {
      for (const d of S.drones.values()) droneOff(d, d.c.currentTime, 0.05);   // (on the context before, if it still runs)
      S.voices = []; S.gone = []; S.bed = null; S.bedKey = ''; S.old = []; S.an = null; S.speak = false; S.drones.clear(); S.dold = [];
      S.c = c; S.G = graph(c);
      S.G.vol.gain.value = taper(S.vol);
      listener();
    }
    const now = () => performance.now();
    function prune(c) {
      const t = c.currentTime;
      for (let i = S.voices.length - 1; i >= 0; i--) if (S.voices[i].end + 0.1 < t) { off(S.voices[i]); S.voices.splice(i, 1); }
      for (let i = S.gone.length - 1; i >= 0; i--) if (S.gone[i].end + 0.1 < t) { off(S.gone[i]); S.gone.splice(i, 1); }
      for (let i = S.old.length - 1; i >= 0; i--) if (S.old[i].gone < t) { try { S.old[i].out.disconnect(); S.old[i].wet.disconnect(); } catch (e) { /* gone */ } S.old.splice(i, 1); }
      for (let i = S.dold.length - 1; i >= 0; i--) if (S.dold[i].gone < t) { const d = S.dold[i]; try { d.lv.disconnect(); d.wet.disconnect(); if (d.p) d.p.disconnect(); } catch (e) { /* gone */ } S.dold.splice(i, 1); }
    }
    function off(v) { try { v.g.disconnect(); v.w.disconnect(); if (v.p) v.p.disconnect(); } catch (e) { /* gone */ } }
    // make room: the voice quietest now (its level times what is left of it), the oldest of equals, fades in 25 ms
    function quietest(t) {
      let best = null, bs = Infinity;
      for (const v of S.voices) { const s = v.level * clamp((v.end - t) / Math.max(0.01, v.end - v.t0), 0, 1); if (s < bs - 1e-9) { bs = s; best = v; } }
      return best;
    }
    function cut(v, t) {
      for (const p of [v.g.gain, v.w.gain]) { p.cancelScheduledValues(t); p.setValueAtTime(p.value, t); p.linearRampToValueAtTime(0, t + 0.025); }
      for (const s of v.srcs) { try { s.stop(t + 0.03); } catch (e) { /* stopped */ } }
      if (v.pend) v.pend.length = 0;
      v.end = t + 0.03; S.voices.splice(S.voices.indexOf(v), 1); S.gone.push(v); S.cut++;
    }
    // play a sound now. o: { at: [x, y, z] (where, in the headset's reference space; used in a headset), pan (on a screen,
    // -1 .. 1), gain, delay (s), force (no minimum gap: the sound board's and the tests' bursts), pitch (a frequency
    // factor), dur (s: a texture's or a sweep's length), n (a count: the ratchet's clicks) }. The voice, or null (off,
    // silent, too soon after the last, or a name this shell does not know: an older shell plays nothing for a newer story)
    function play(name, o) {
      o = o || {};
      const R = SOUNDS[name], c = R && ctx();
      if (!c) return null;
      const t0 = now();
      if (!o.force && t0 - (S.last[name] || -1e9) < (R.gap || 0)) return null;
      S.last[name] = t0;
      const t = c.currentTime;
      prune(c);
      while (S.voices.length >= MAX) cut(quietest(t), t);
      let sp = false;
      try { sp = !!(o.at && A.spatial()); } catch (e) { /* no headset */ }
      if (sp) hear();   // (the listener where the head is now, before the voice is placed)
      const v = voice(S.G, name, t + LEAD + Math.max(0, +o.delay || 0), Object.assign({}, o, { spatial: sp, seed: hash(name) + (++S.n), defer: true }));
      S.voices.push(v); pump(c); S.played++; S.lastAt = t0; S.lastName = name; S.lastSpatial = v.spatial;
      return v;
    }
    // a continuous sound (DRONES) that goes on while it is asked for: call it every frame (at least every 250 ms) with the
    // same id; o: { at, pan, gain, pitch }, followed smoothly. Made on the first call (faded in over 0.3 s), faded out over
    // 0.4 s once not asked for 0.3 s (step), at once (0.3 s) when the effects go off or silent. At most 4 at once (a fifth
    // replaces the quietest); not counted in the 16 voices. The drone, or null
    function drone(id, name, o) {
      o = o || {};
      const R = DRONES[name], c = R && ctx();
      if (!c || !id) return null;
      id = String(id);
      let sp = false;
      try { sp = !!(o.at && A.spatial()); } catch (e) { /* no headset */ }
      const t = c.currentTime;
      let d = S.drones.get(id);
      if (d && (d.name !== name || d.sp !== sp)) { droneOff(d, t, 0.3); S.dold.push(d); S.drones.delete(id); d = null; }   // (another sound, or a headset came or went)
      if (!d) {
        if (S.drones.size >= MAXD) {
          let q = null;
          for (const x of S.drones.values()) if (!q || x.gn < q.gn) q = x;
          // (only a louder one replaces it: five asked for every frame must not take turns, a new voice built each frame)
          if (q.gn >= clamp(o.gain == null ? 1 : +o.gain || 0, 0, 2)) return null;
          droneOff(q, t, 0.3); S.dold.push(q); S.drones.delete(q.id);
        }
        if (sp) hear();
        d = droneVoice(S.G, name, t + LEAD, Object.assign({}, o, { spatial: sp }), hash(id) + (++S.n));
        d.id = id; S.drones.set(id, d);
      }
      droneFollow(d, o, t);
      d.seen = now();
      return d;
    }
    function dronesOff(secs, all) {
      const tn = now();
      for (const d of [...S.drones.values()]) if (all || tn - d.seen > 300) {
        droneOff(d, d.c.state === 'closed' ? 0 : d.c.currentTime, secs); S.dold.push(d); S.drones.delete(d.id);
      }
    }
    // the grains and chirps that fall due in the next 300 ms are made now, at most about 30 nodes in one task (the rest
    // wait for the next step, 100 ms on): a long grow was 70 to 200 nodes in the task that played it
    function pump(c) {
      const hor = c.currentTime + 0.3;
      let n = 0;
      const run = p => { while (p.length && p[0][0] <= hor && (n === 0 || n + p[0][1] <= 30)) { const e = p.shift(); n += e[1]; try { e[2](); } catch (err) { /* a node refused: skip the grain */ } } };
      for (const v of S.voices) if (v.pend && v.pend.length) run(v.pend);
      if (S.bed && S.bed.pend && S.bed.pend.length) run(S.bed.pend);
    }
    // every 100 ms (and at once on a change): the bed wanted now, the duck, the voices that have ended
    function step() {
      // turned off (here, or by someone else in a shared room): what still sounds stops at once
      const o = isOn();
      if (o !== S.was) { S.was = o; if (!o && S.c && S.c.state !== 'closed') { const t = S.c.currentTime; while (S.voices.length) cut(S.voices[0], t); } }
      const c = ctx();
      if (S.drones.size) dronesOff(c ? 0.4 : 0.3, !c);   // (not asked for lately; or all, the effects off or silent)
      let want = '';
      if (c) { try { want = A.bed() || ''; } catch (e) { want = ''; } }
      if (S.bed && (want !== S.bedKey || !c)) {
        bedOut(S.bed, S.bed.c.currentTime, c ? BED_OUT : 0.3); S.bed.pend.length = 0; S.old.push(S.bed); S.bed = null; S.bedKey = '';
      }
      if (!c) { if (S.c && S.c.state !== 'closed') prune(S.c); return; }
      if (want && !S.bed && bedOf(want)) {   // (a story without a bed of its own: none)
        S.bed = bed(S.G, want, c.currentTime + LEAD, hash(want) + (++S.n), true); S.bedKey = want;
        bedIn(S.bed, c.currentTime + LEAD, BED_IN);
      }
      if (S.bed) S.bed.fill(c.currentTime + 1.5);
      pump(c);
      let sp = false;
      try { sp = !!A.speaking(); } catch (e) { sp = false; }
      if (sp !== S.speak) {
        S.speak = sp;
        const p = S.G.duck.gain, t = c.currentTime;
        p.cancelScheduledValues(t); p.setValueAtTime(p.value, t); p.setTargetAtTime(sp ? DUCK : 1, t, sp ? DUCK_IN : DUCK_OUT);
      }
      prune(c);
    }
    // the listener at your head (a headset's frame; the reference space's coordinates), or back at the origin. (v299, as the
    // shell's sound zone, index.html setP: each param's automation events cleared before it is set, so a context that does
    // not render never piles them up; only instant settings are written to the listener, so the sound is the same)
    const setP = (P, v) => { P.cancelScheduledValues(0); P.value = v; };
    function listener() {
      const c = S.c;
      if (!c || !c.listener) return;
      const L = c.listener, h = S.head || { p: [0, 0, 0], f: [0, 0, -1], u: [0, 1, 0] };
      try {
        if (L.positionX) {
          setP(L.positionX, h.p[0]); setP(L.positionY, h.p[1]); setP(L.positionZ, h.p[2]);
          setP(L.forwardX, h.f[0]); setP(L.forwardY, h.f[1]); setP(L.forwardZ, h.f[2]);
          setP(L.upX, h.u[0]); setP(L.upY, h.u[1]); setP(L.upZ, h.u[2]);
        } else { L.setPosition(h.p[0], h.p[1], h.p[2]); L.setOrientation(h.f[0], h.f[1], h.f[2], h.u[0], h.u[1], h.u[2]); }
      } catch (e) { /* an old engine: the listener stays */ }
    }
    // p: { x, y, z }, q: { x, y, z, w } (the head), or null (no headset: the listener goes back to the origin). Called
    // every headset frame (shared.js): the pose is only kept here, and the listener moved from it about 25 times a second
    // while a spatial voice or drone of this file sounds, and as one starts (hear); the shell's sound zone, Talk and the
    // studio's emitters set the same listener themselves while they play
    const HP = { x: 0, y: 0, z: 0 }, HQ = { x: 0, y: 0, z: 0, w: 1 };
    let hasHead = false, heardAt = 0;
    function listen(p, q) {
      if (!p || !q) { hasHead = false; if (S.head) { S.head = null; listener(); } return; }
      HP.x = p.x; HP.y = p.y; HP.z = p.z; HQ.x = q.x; HQ.y = q.y; HQ.z = q.z; HQ.w = q.w; hasHead = true;
      const tn = now();
      if (tn - heardAt < 40 || !spatialLive()) return;
      heardAt = tn; hear();
    }
    function spatialLive() {
      const c = S.c;
      if (!c) return false;
      const t = c.currentTime;
      for (const v of S.voices) if (v.spatial && v.end > t) return true;
      for (const d of S.drones.values()) if (d.sp) return true;
      for (const d of S.dold) if (d.sp) return true;
      return false;
    }
    // the listener from the last head pose kept
    function hear() {
      if (!hasHead) return;
      const p = HP, q = HQ;
      const rot = (vx, vy, vz) => {   // v rotated by q
        const ix = q.w * vx + q.y * vz - q.z * vy, iy = q.w * vy + q.z * vx - q.x * vz, iz = q.w * vz + q.x * vy - q.y * vx, iw = -q.x * vx - q.y * vy - q.z * vz;
        return [ix * q.w + iw * -q.x + iy * -q.z - iz * -q.y, iy * q.w + iw * -q.y + iz * -q.x - ix * -q.z, iz * q.w + iw * -q.z + ix * -q.y - iy * -q.x];
      };
      const f = rot(0, 0, -1), u = rot(0, 1, 0), h = S.head;
      // (still: a move under 1 mm and 0.1 degrees leaves the listener alone; at most about 25 times a second)
      if (h && Math.abs(h.p[0] - p.x) + Math.abs(h.p[1] - p.y) + Math.abs(h.p[2] - p.z) < 0.001
        && h.f[0] * f[0] + h.f[1] * f[1] + h.f[2] * f[2] > 0.9999985 && h.u[0] * u[0] + h.u[1] * u[1] + h.u[2] * u[2] > 0.9999985) return;
      S.head = { p: [p.x, p.y, p.z], f, u };
      listener();
    }
    // the Sound effects switch: kept where A keeps it (a shared room's, or this device's), else here (sfxOn)
    function set(on) {
      on = !!on;
      let took = false;
      try { took = !!(A.set && A.set(on)); } catch (e) { took = false; }
      if (!took) { if (on === S.on) return; S.on = on; put('sfxOn', on ? 'on' : 'off'); }
      step();
    }
    function setVolume(v) {
      v = clamp(+v || 0, 0, 1);
      S.vol = v; put('sfxVolume', String(Math.round(v * 100) / 100));
      if (S.G) { const p = S.G.vol.gain, t = S.c.currentTime; p.cancelScheduledValues(t); p.setValueAtTime(p.value, t); p.setTargetAtTime(taper(v), t, 0.04); }
    }
    // the headset menu's volume button: the next step up, after the loudest the quietest
    const nextVolume = () => VOLS.find(v => v > S.vol + 0.01) || VOLS[0];
    // the output's loudest sample in the last 20 ms (0 .. 1): for tests and the sound board's meter
    function level() {
      if (!S.G || !S.c || S.c.state === 'closed') return 0;
      if (!S.an) { S.an = S.c.createAnalyser(); S.an.fftSize = 1024; S.G.out.connect(S.an); S.buf = new Float32Array(S.an.fftSize); }
      S.an.getFloatTimeDomainData(S.buf);
      let m = 0;
      for (const v of S.buf) m = Math.max(m, Math.abs(v));
      return m;
    }
    // a taste of every interface and room sound, one after another (Sound check's Try them)
    // (from timers, each as it is due: scheduled all at once, the 22 would be over the 16 voices and six cut before they sounded)
    function demo() {
      (S.demoT || []).forEach(clearTimeout);
      const list = ['click', 'toggleOn', 'toggleOff', 'hover', 'open', 'close', 'lock', 'unlock', 'notice', 'grab', 'drop', 'place', 'join', 'leave', 'enter', 'ready']
        .map((n, i) => [n, {}, i * 0.75])
        // and six of the stories' (phase 2)
        .concat([['grow', { dur: 2.5 }], ['link'], ['whoosh', { pitch: 1.2 }], ['pulse'], ['rise'], ['knock']].map(([n, o], i) => [n, o || {}, 12.6 + i * 1.6]));
      S.demoT = list.map(([n, o, d]) => setTimeout(() => play(n, Object.assign({ force: true }, o)), d * 1000));
    }
    const pct = () => Math.round(S.vol * 100) + ' %';
    const muted = () => { try { return !!(A.muted && A.muted()); } catch (e) { return false; } };
    return {
      play, drone, step, listen, set, setVolume, nextVolume, level, demo,
      on: isOn, volume: () => S.vol, count: () => S.played, context: () => S.c,
      sig: () => (isOn() ? 'F' : 'f') + Math.round(S.vol * 100),
      // the line in Sound check (page and headset)
      line: () => 'Sound effects: ' + (isOn() ? 'on, volume ' + pct() + (muted() ? ', silent while the sound is off (the Sound button)' : S.c && S.G && S.c === (A.fx() || null) ? ', ' + S.voices.length + ' playing' +
        (S.drones.size ? ', ' + S.drones.size + ' continuous' : '') + (S.bedKey ? ', background ' + bedOf(S.bedKey) + ' (' + S.bedKey + ')' : '') + (S.speak ? ', ducked under the voice' : '') : ', silent (Web Audio not running here yet)') : 'off (volume ' + pct() + ')'),
      state: () => ({ on: isOn(), volume: S.vol, voices: S.voices.length, played: S.played, cut: S.cut, last: S.lastName, spatial: S.lastSpatial, bed: S.bedKey,
        bedKind: S.bedKey ? bedOf(S.bedKey) : '', speak: S.speak, duck: S.G ? S.G.duck.gain.value : 1, ctx: S.c ? S.c.state : '', head: S.head,
        drones: [...S.drones.values()].map(d => ({ id: d.id, name: d.name, gain: d.gn, pitch: d.k, spatial: d.sp })) }),
    };
  }

  // ---- renders (the sound board and tools/sfx-render.mjs): each into an OfflineAudioContext through the same graph
  const SR = 44100;
  function offline(secs, ch) { const C = root.OfflineAudioContext || root.webkitOfflineAudioContext; return new C(ch || 2, Math.ceil(secs * SR), SR); }
  // one sound with play's options (pitch, dur, n ...), its reverb's tail after it
  function renderSound(name, o) {
    o = o || {};
    const c = offline(length(name, o) + 0.6, 2), G = graph(c);
    voice(G, name, 0.02, Object.assign({}, o, { seed: o.seed == null ? hash(name) : o.seed }));
    return c.startRendering();
  }
  // a continuous sound on G from t0 to t1 (faded in and out as the engine fades it); o: { gain, pitch, pan }
  function droneSpan(G, name, t0, t1, o, seed) {
    o = o || {};
    const d = droneVoice(G, name, t0, { pan: o.pan, pitch: o.pitch }, seed), p = d.lv.gain;
    p.setValueAtTime(0, t0); p.setTargetAtTime(clamp(o.gain == null ? 1 : +o.gain || 0, 0, 2), t0, 0.1);
    p.setTargetAtTime(0, t1, 0.13);
    for (const s of d.srcs) s.stop(t1 + 0.8);
    return d;
  }
  // a continuous sound for secs, its pitch gliding from p0 to p1 over the middle (the sound board's samples)
  function renderDrone(name, secs, p0, p1) {
    const c = offline(secs + 0.5, 2), G = graph(c), d = droneSpan(G, name, 0.05, secs - 0.45, { pitch: p0 || 1 });
    if (p1 && p1 !== p0) for (const [q, b] of d.tune) { q.setValueAtTime(b * (p0 || 1), secs * 0.3); q.exponentialRampToValueAtTime(b * p1, secs * 0.7); }
    return c.startRendering();
  }
  // a stretch of a story's sound track (tools/sfx-render.mjs --story, the sound board's A story's sounds): from T0 to T1
  // on the story's clock (the recording's), with `pre` seconds before it rendered and cut off (sounds that started
  // earlier ring on into it). info: { key, cues: [{ n, name, o, pan }], spans: [{ n0, n1, name, o, pan }], speaking (the
  // narration plays throughout: everything ducked under it, as in the app), voice (its decoded AudioBuffer, or null) };
  // vol: the effects volume (1: full, as the samples). Each cue's random numbers come from its place in the list, so a
  // stretch sounds the same however the track is cut
  function renderStory(info, T0, T1, pre, vol) {
    pre = pre == null ? 3 : pre;
    // (earlier still while a cue that is still sounding then started before: a sound renders from its start)
    let s0 = Math.max(0, T0 - pre);
    for (let more = true; more;) { more = false; for (const q of info.cues) if (SOUNDS[q.name] && q.n < s0 && q.n + length(q.name, q.o) + 0.6 > s0) { s0 = q.n; more = true; } }
    // (all of it 1 dB down: the recorded narration peaks at -0.2 dBFS, and the effects on top must not clip it)
    const secs = T1 - s0, c = offline(secs, 2), all = gain(c, 0.89), G = graph(c, all), at = n => n - s0;
    all.connect(c.destination);
    G.vol.gain.value = vol == null ? 1 : vol * vol;
    if (info.speaking) G.duck.gain.value = DUCK;
    const b = bed(G, info.key, 0, hash(info.key) + Math.floor(s0 / 60));   // (the bed's random numbers: its own per minute; none for most stories)
    if (b) {
      b.out.gain.setValueAtTime(s0 < 0.5 ? 0 : 1, 0); if (s0 < 0.5) b.out.gain.linearRampToValueAtTime(1, BED_IN);
      b.fill(secs);
      for (const s of b.srcs) s.stop(secs);
    }
    info.cues.forEach((q, i) => {
      if (q.n < s0 || q.n >= T1 || !SOUNDS[q.name]) return;
      voice(G, q.name, at(q.n) + LEAD, Object.assign({}, q.o, { pan: q.pan || 0, seed: hash(q.name) + i * 7919 }));
    });
    (info.spans || []).forEach((q, i) => {
      if (q.n1 < s0 || q.n0 >= T1 || !DRONES[q.name]) return;
      droneSpan(G, q.name, Math.max(0, at(q.n0)), at(q.n1), Object.assign({}, q.o, { pan: q.pan || 0 }), hash(q.name) + i);
    });
    if (info.voice) {
      const v = c.createBufferSource();
      v.buffer = info.voice; v.connect(all);
      if (s0 < info.voice.duration) v.start(0, s0, Math.min(secs, info.voice.duration - s0));
    }
    return c.startRendering().then(buf => ({ buf, cut: Math.round((T0 - s0) * SR) }));
  }
  function renderBed(key, secs) {
    const c = offline(secs, 2), G = graph(c), b = bed(G, key, 0);
    b.fill(secs);
    const p = b.out.gain; p.setValueAtTime(0, 0); p.linearRampToValueAtTime(1, 1.5); p.setValueAtTime(1, secs - 1.5); p.linearRampToValueAtTime(0, secs);
    return c.startRendering();
  }
  // the 3D demo: the small shake circling your head twice (ear height, 1.5 m away, a step every quarter second), HRTF
  function render3d(secs) {
    const c = offline(secs, 2), G = graph(c);
    for (let i = 0, t = 0.2; t < secs - 0.4; i++, t += 0.25) {
      const a = i * Math.PI / 6;
      voice(G, 'circle', t, { at: [1.5 * Math.sin(a), 0, -1.5 * Math.cos(a)], spatial: true, seed: 900 + i });
    }
    return c.startRendering();
  }
  // the duck: the flock's bed and a few clicks, with the narration (a decoded AudioBuffer, from `from` s for `len` s)
  // speaking in the middle; the duck moves exactly as the engine moves it
  function renderDuck(voiceBuf, from, len) {
    const secs = len + 7.5, c = offline(secs, 2), G = graph(c), b = bed(G, 'flock', 0);
    b.out.gain.setValueAtTime(0, 0); b.out.gain.linearRampToValueAtTime(1, 1.2);
    b.fill(secs);
    for (const s of b.srcs) s.stop(secs);
    const on = 3, offT = 3 + len, p = G.duck.gain;
    p.setValueAtTime(1, 0); p.setTargetAtTime(DUCK, on, DUCK_IN); p.setTargetAtTime(1, offT, DUCK_OUT);
    if (voiceBuf) {
      const s = c.createBufferSource(), g = c.createGain();
      s.buffer = voiceBuf; s.connect(g); g.connect(c.destination);
      g.gain.setValueAtTime(0, on); g.gain.linearRampToValueAtTime(1, on + 0.03); g.gain.setValueAtTime(1, offT - 0.05); g.gain.linearRampToValueAtTime(0, offT);
      s.start(on, from, len); s.stop(offT + 0.05);
    }
    for (const [t, n] of [[1.5, 'click'], [on + 1.2, 'click'], [on + 2.4, 'toggleOn'], [offT + 2.5, 'click'], [offT + 3.4, 'toggleOn']]) voice(G, n, t, { seed: hash(n) + t * 10 });
    b.out.gain.setValueAtTime(1, secs - 1.2); b.out.gain.linearRampToValueAtTime(0, secs);
    return c.startRendering();
  }

  const LIB = { SOUNDS, ORDER, ORDER_STORY, DRONES, ORDER_DRONE, BEDS, MAX, MAXD, DUCK, DUCK_IN, DUCK_OUT, BED_IN, BED_OUT, VOLS, bedOf, graph, voice, bed, bedIn,
    bedOut, engine, length, droneVoice, droneSpan, renderSound, renderDrone, renderBed, render3d, renderDuck, renderStory, hash };
  root.SFX_LIB = LIB;

  // ---- in the app: HOST.sfx, on HOST.audio's context
  // (HOST is the page's top-level const: a global name, not a property of window)
  const H = typeof HOST !== 'undefined' ? HOST : null;
  if (!H || !H.audio || typeof document === 'undefined') return;
  const quiet = fn => { const q = H.quiet; H.quiet = true; try { return fn(); } finally { H.quiet = q; } };
  const E = engine({
    // the bar's Sound button (and the headset panel's) silences the effects and the background too, not only the voice:
    // a visitor who turns the sound off expects silence (Sound check keeps the finer switch, effects on or off)
    fx: () => (H.audio.muted ? null : H.audio.fx ? H.audio.fx() : null),
    muted: () => !!H.audio.muted,
    speaking: () => !!(H.audio.speaking && H.audio.speaking()),
    spatial: () => !!H.session,
    // the Sound effects switch: HOST.xr's (in a shared room the room's, for everyone in it, key look; else this device's
    // sfxOn); an older shell without it: the engine's own
    on: () => (H.xr && H.xr.sfx ? H.xr.sfx() : null),
    set: on => { if (!H.xr || !H.xr.setSfx) return false; H.xr.setSfx(on); return true; },
    // the story on show, once built (its frame loop given), not behind a Stories screen (page or headset), nor in a shared
    // room while the headset is away from every station (the story hidden)
    bed: () => (H.cur && H.curKey && !H.busy && H.loading && H.loading.ran && !H.picking && !H.onStories && !(H.room && H.room.away && H.room.away()) ? H.curKey : ''),
    get: k => localStorage.getItem(k), put: (k, v) => localStorage.setItem(k, v),
  });
  H.sfx = Object.assign(E, {
    // a story has loaded (HOST.loading: its frame loop given): a soft chime, unless it loaded behind the Stories screen
    // (asked after this task: a card's click closes the Stories screen just after the story starts); its bed follows
    ready() { setTimeout(() => { if (!H.picking) E.play('ready'); E.step(); }, 0); },
  });
  // the shell's own timer, never a story's (a story change removes only a story's listeners)
  setInterval(E.step, 100);
  // page buttons: a quiet click (a switch with aria-pressed: on or off), unless the press made a sound of its own (a lock,
  // the effects turned on); after the button's own handlers, so the switch's new state is known. Stereo by where it is.
  quiet(() => window.addEventListener('click', ev => {
    if (!E.on()) return;
    const b = ev.target && ev.target.closest ? ev.target.closest('button, [role="button"], summary') : null;
    if (!b || b.disabled || b.closest('[data-sfx="none"]')) return;
    const n = E.count(), r = b.getBoundingClientRect(), pan = innerWidth > 0 ? clamp(((r.left + r.width / 2) / innerWidth) * 2 - 1, -1, 1) * 0.35 : 0;
    setTimeout(() => {
      if (E.count() !== n || !b.isConnected) return;
      const p = b.getAttribute('aria-pressed');
      E.play(p === 'true' ? 'toggleOn' : p === 'false' ? 'toggleOff' : 'click', { pan });
    }, 0);
  }));
})(typeof self !== 'undefined' ? self : this);
