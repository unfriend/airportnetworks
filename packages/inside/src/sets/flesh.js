// What the ways down the heart and the arm's muscle share (flesh.js): the two branches' own frames and ways, the beat that runs through every level, how a set of packages/muscle is hung into a
// branch at its true size, and the few numbers of that story its sets ask for. A file of helpers, not a set. (Where each number comes from: notes/ht_cell.md, notes/mu_cut.md)
const FLESH = (() => {
  const D = Math.PI / 180, smooth = x => { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };
  // the heart's rhythm in every level of its way: the giver's own curve at 62 beats a minute (0 rest, 1 drawn together); the arm's: a soft pull and let go, every 3.2 seconds
  const B = { c: 0, w: 0, a: 0, v: 0, s: 0, p: 0 };
  const heart = t => (SETS.heart && SETS.heart.curves ? SETS.heart.curves(B, t, 62) : B);
  const arm = t => { const x = (t / 3.2) % 1; return smooth(x / .16) * (1 - smooth((x - .34) / .34)); };
  const quat = (x, y, z, w) => [x, y, z, w], about = (ax, deg) => { const a = deg * D / 2, s = Math.sin(a); return [ax[0] * s, ax[1] * s, ax[2] * s, Math.cos(a)]; };
  const times = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
  // a giver's set, hung so that a point of it lies where it should in the branch, at its true size, however large the giver draws it: inner: the matrix the giver gave its group; want: the one it should have
  // (in the level's own frame); the wrapper takes the difference
  const _i = typeof THREE !== 'undefined' ? new THREE.Matrix4() : null;
  const fitTo = (wrap, want, inner) => { wrap.matrixAutoUpdate = false; wrap.matrix.multiplyMatrices(want, _i.copy(inner).invert()); wrap.matrixWorldNeedsUpdate = true; };
  // packages/muscle's `head`, hung into a way: its closest look, .042 view units a nanometre, brought to its true size outside it. turns: how often the motor we watch has pulled (a turn: hold, swing, let go, reach)
  const U1 = .042;
  function motor(K, set, name, mood, turns = t => t * .16) {
    // (of the giver's scene only the motor we watch, the thin thread it pulls and the thick one it stands on: all the others are FLESH.rods's, before, round and behind it. So it is always its closest look, and light)
    const { THREE } = K, was = set.update, kids = [...set.group.children], root = kids[0]; set.key = name; set.params = { trip_at: 0 }; set.labels = []; set.controls = []; set.anchors = { origin: [0, 0, 0] }; set.explore = () => ({}); set.cam = { default: [0, 0, 3.6, 0, 0, 0] }; set.mood = mood; delete set.stop;
    const L = TRIP.level(set, SETS[name].world), wrap = new THREE.Group(), inner = new THREE.Matrix4(), v = new THREE.Vector3(), S0 = { head_a: 1, head_turns: .1, head_all: 0, head_far: 0, head_mark: 0, head_near: 0, head_round: 0 }, hide = [], pts = new Set(), U = {}; L.g.add(wrap); for (const k of kids) wrap.add(k);
    // (its things in the order it makes them, known by what they carry: iQ0 the other heads; iN0 the necks, the first is ours; iR2 its own rods; the threads of the others share one shape of 14)
    let necks = 0; root.traverse(m => {
      const u = m.material && m.material.uniforms, g = m.geometry && m.geometry.attributes; if (!u) return; for (const k of ['uHaze', 'uSpot', 'uSpotR', 'uGlowH']) if (u[k]) U[k] = u[k]; if (u.uPt) pts.add(u.uPt);
      if (m.isPoints || u.uLt || u.uLine || g.iQ0 || g.iR2 || (g.iN0 && necks++)) hide.push(m); if (m.at && m.max && !g.iN0) hide.push(m);
      if (u.uPal) for (const c of u.uPal.value) if (c.x > 2.6 * c.z && c.y > .45 * c.x && c.x > c.y * 1.2) c.set(...FX.lin('#6b4a36').map(x => 2 * x));
    });
    const haze = U.uHaze || { value: new THREE.Vector4() }, spot = U.uSpot || { value: new THREE.Vector4() };
    set.update = (S, t) => {
      if (!L.put(S)) return; const near = smooth((-7.15 - L.lw) / .4); S0.head_turns = turns(t); was(S0, t);
      if (U.uGlowH) U.uGlowH.value = 0; haze.value.z = 60; haze.value.w = 61; haze.value.x = 9; spot.value.w = .60 - .45 * near; for (const m of hide) m.visible = false;
      root.updateMatrix(); inner.copy(root.matrix); fitTo(wrap, _one, inner); const k1 = 1e-9 / L.w / U1;     // (k1: how much larger or smaller than it thinks it stands)
      for (const u of pts) for (const p of u.value) { v.set(p.x, p.y, p.z).applyMatrix4(wrap.matrix); v.multiplyScalar(L.k).applyQuaternion(L.g.quaternion).add(L.g.position); p.x = v.x; p.y = v.y; p.z = v.z; p.w /= k1 * k1; }
    };
    return set;
  }
  // (in place of the 80,000 places of its points of light: none)
  const dark = () => ({ p: new Float32Array(3), s: new Uint8Array(4), go: new Float32Array(1), stay: 1, back: 0 });
  // nothing near the face: in the picture's frame (+z to the viewer, the focus at 0) what stands up from the focus is pressed back, softly and in its order, so that nothing comes nearer than two thirds of the way (.9 m in a headset);
  // and what lies far to the side goes into the dusk. uPress: how much of the one, how much of the other, from and to how far out. For FX.solid's `last`
  const LOW = 'uniform vec4 uPress;\n', LOWED = '{ float h9 = vP.z - 0.25; if (h9 > 0.0) vP.z -= uPress.x * (h9 - 0.55 * (1.0 - exp(-h9 / 0.55))); vOn *= 1.0 - uPress.y * smoothstep(uPress.z, uPress.w, length(vP.xy)); } ';
  const _one = _i ? new THREE.Matrix4() : null;
  return { D, smooth, heart, arm, quat, about, times, fitTo, motor, dark, LOW, LOWED };
})();
// the heart's way. roll: how far the wall's fibres are turned from the branch's x (degrees; reckoned from the giver's focus and its turn in the chest). deep: how far under the skin the last sheet's cells lie (m).
// open: the window torn into our own cell, in its own frame (x along it, z out of the wall, um, the giver's `tis`): middle, half axes; at: where the fall ends, on one rod of its muscle
const HT = (() => {
  const roll = 17.797, deep = 2.6e-3, open = [-20.5, -2.25, 27, 7.9], slant = .11, mline = -20, fall = [mline - .45, -2.9, 5.6], c = Math.cos(roll * FLESH.D), s = Math.sin(roll * FLESH.D);
  const place = (x, y, z) => [(x * c - y * s) * 1e-6, (x * s + y * c) * 1e-6, z * 1e-6 - deep];
  // how far outside the window's torn edge a place of the skin is (um; under 0: open)
  const TEAR = `float htTear(vec2 p, vec4 o) { vec2 q = p - o.xy; q.y -= ${slant.toFixed(3)} * q.x; float a = atan(q.y / o.w, q.x / o.z), r = length(q / o.zw), e = 1.0 + 0.07 * sin(a * 5.0 + 1.3) + 0.05 * sin(a * 11.0 + 0.4) + 0.025 * sin(a * 23.0 + 2.0); return (r - e) * o.w; }
`;
  // the squeeze of a cell with the beat: along it and across it, about the fall's end: a sarcomere 2.2 um long at rest and 1.8 drawn together (its bulk kept)
  const beat = (t, lw = -9) => { const c = FLESH.heart(t).c, g = FLESH.smooth((-3.5 - lw) / .7), c2 = c * (1 - .9 * FLESH.smooth((-5.9 - lw) / .8)), x = (1 - .07 * c) * (1 - g) + (1.1 - .2 * c2) * g; return [x, 1 / Math.sqrt(x)]; }, mood = { top: '#26120f', low: '#160a08', pool: '#56291f', size: 1.45, up: .04 };
  // among the motors: one stroke a beat (packages/muscle's turn: it pulls from .25 to .55 of one), and the thin threads go with it, 12 nm a stroke. act: how many of the motors hold
  let t0 = null; const T0 = 60 / 62, start = () => { if (t0 !== null) return t0; let b = 0, was = FLESH.heart(0).c; t0 = 0; for (let i = 1; i <= 200; i++) { const c = FLESH.heart(i / 200 * T0).c; if (c - was > b) { b = c - was; t0 = i / 200 * T0; } was = c; } t0 -= .06; return t0; };
  const turns = t => { const x = (t - start()) / T0 + 400, n = Math.floor(x), f = x - n; return n + .27 + .55 * f + .45 * FLESH.smooth(f / .34) - (f > .6 ? 0 : 0); }, glide = t => 12.0 * turns(t), act = t => FLESH.heart(t).c;
  return { roll, deep, open, fall, mline, place, TEAR, beat, mood, turns, glide, act };
})();
