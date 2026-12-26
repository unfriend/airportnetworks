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
  // packages/muscle's `head`, hung into a way: its own scale runs from .042 view units a nanometre (one motor) over .0155 (many) down to .0009 (whole threads); which of its looks shows follows from the
  // way's width, and what is left of size and place is taken up outside. turns: how often the motor we watch has pulled (a turn: hold, swing, let go, reach)
  const U1 = .042, MANY = .37, clampT = x => (x < 0 ? 0 : x > 1 ? 1 : x), zoomed = far => { const y = clampT(far), x = .5 - Math.sin(Math.asin(1 - 2 * y) / 3), a = .26, b = .30, v = 1 / (1 - .5 * a - .5 * b); return x < a ? v * x * x / (2 * a) : x < 1 - b ? v * (x - .5 * a) : 1 - v * (1 - x) * (1 - x) / (2 * b); };
  const undo = (f, y) => { let a = 0, b = 1; for (let i = 0; i < 34; i++) { const m = (a + b) / 2; if (f(m) < y) a = m; else b = m; } return (a + b) / 2; };
  function motor(K, name, mood, turns = t => t * .16, tone) {
    let glow = { value: 0 }, haze = { value: new K.THREE.Vector4() }; const { THREE } = K, set = SETS.head(K), was = set.update, kids = [...set.group.children], root = kids[0], RANGE = Math.log(U1 * MANY / SETS.head.FB.END);
    set.key = name; set.params = { trip_at: 0 }; set.labels = []; set.controls = []; set.anchors = { origin: [0, 0, 0] }; set.explore = () => ({}); set.cam = { default: [0, 0, 3.6, 0, 0, 0] }; set.mood = mood; delete set.stop;
    const L = TRIP.level(set, SETS[name].world), wrap = new THREE.Group(), inner = new THREE.Matrix4(), v = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1), S0 = { head_a: 1, head_turns: .1, head_all: 0, head_far: 0, head_mark: 0, head_near: 0, head_round: 0 }, hide = [], pts = new Set(); L.g.add(wrap); for (const k of kids) wrap.add(k);
    root.traverse(m => { const u = m.material && m.material.uniforms; if (m.isPoints || (m.material && m.geometry.attributes.iR2) || (u && u.uLt)) hide.push(m); if (u && u.uPt) pts.add(u.uPt); if (u && u.uGlowH) glow = u.uGlowH; if (u && u.uHaze) haze = u.uHaze; if (u && u.uPal) for (const c of u.uPal.value) if (c.x > 2.6 * c.z && c.y > .45 * c.x) c.set(...FX.lin('#7c5a40').map(x => 2 * x)); }); 
    set.update = (S, t) => {
      if (!L.put(S)) return; const lu = Math.log(1e-9 / L.w); S0.head_turns = turns(t);
      if (lu >= Math.log(U1 * MANY)) { S0.head_far = 0; S0.head_all = undo(smooth, clampT((Math.log(U1) - lu) / -Math.log(MANY))); } else { S0.head_all = 1; S0.head_far = undo(zoomed, clampT((Math.log(U1 * MANY) - lu) / RANGE)); }
      was(S0, t); glow.value = 0; haze.value.z = 8; haze.value.w = 9; for (const m of hide) m.visible = false; root.updateMatrix(); inner.copy(root.matrix); fitTo(wrap, _one, inner);
      for (const u of pts) for (const p of u.value) { v.set(p.x, p.y, p.z).applyMatrix4(wrap.matrix); v.multiplyScalar(L.k).applyQuaternion(L.g.quaternion).add(L.g.position); p.x = v.x; p.y = v.y; p.z = v.z; }
    };
    return set;
  }
  const _one = _i ? new THREE.Matrix4() : null;
  return { D, smooth, heart, arm, quat, about, times, fitTo, motor };
})();
// the heart's way. roll: how far the wall's fibres are turned from the branch's x (degrees; reckoned from the giver's focus and its turn in the chest). deep: how far under the skin the last sheet's cells lie (m).
// open: the window torn into our own cell, in its own frame (x along it, z out of the wall, um, the giver's `tis`): middle, half axes; at: where the fall ends, on one rod of its muscle
const HT = (() => {
  const roll = 17.797, deep = 2.6e-3, open = [-20.5, -2.25, 27, 7.9], slant = .11, mline = -20, fall = [mline - .45, -2.9, 5.6], c = Math.cos(roll * FLESH.D), s = Math.sin(roll * FLESH.D);
  const place = (x, y, z) => [(x * c - y * s) * 1e-6, (x * s + y * c) * 1e-6, z * 1e-6 - deep];
  // how far outside the window's torn edge a place of the skin is (um; under 0: open)
  const TEAR = `float htTear(vec2 p, vec4 o) { vec2 q = p - o.xy; q.y -= ${slant.toFixed(3)} * q.x; float a = atan(q.y / o.w, q.x / o.z), r = length(q / o.zw), e = 1.0 + 0.07 * sin(a * 5.0 + 1.3) + 0.05 * sin(a * 11.0 + 0.4) + 0.025 * sin(a * 23.0 + 2.0); return (r - e) * o.w; }
`;
  // the way down as [place, metres a view unit, turn]: the turn lies the cells level as we come among them, and tips the view a little so that one looks along the wall and not only at it
  const flat = -roll, T = (yaw, pitch, r) => FLESH.times(FLESH.about([1, 0, 0], pitch), FLESH.times(FLESH.about([0, 1, 0], yaw), FLESH.about([0, 0, 1], r)));
  // (from the cell on it turns to the side, so that one looks along the threads and into the break and not at a wall of them)
  const near = (dx, dy, dz) => place(fall[0] + dx, fall[1] + dy, fall[2] + dz);
  const rail = [[[0, 0, 0], 10 ** -1.0, T(0, 0, 0)], [[0, 0, -.5e-3], 10 ** -2, T(0, 0, 0)], [place(0, 0, 0), 10 ** -3, T(0, 0, 0)], [place(-19, -2.4, 6), 10 ** -4, T(8, 4, 0)], [near(0, 0, .1), 10 ** -5, T(20, 8, 0)], [near(.05, 0, .06), 10 ** -6, T(32, 10, 0)], [near(.02, -.01, 0), 10 ** -6.7, T(32, 10, 0)], [near(0, -5e-3, 0), 10 ** -7.25, T(26, 8, 0)], [near(0, -6.7e-3, 0), 10 ** -7.62, T(16, 5, 0)], [near(-1e-3, -5e-3, 2e-3), 10 ** -7.9, T(12, 4, 0)]];
  // the squeeze of a cell with the beat: along it and across it, about the fall's end: a sarcomere 2.2 um long at rest and 1.8 drawn together (its bulk kept)
  const beat = (t, lw = -9) => { const c = FLESH.heart(t).c, g = FLESH.smooth((-3.5 - lw) / .7), c2 = c * (1 - .9 * FLESH.smooth((-5.9 - lw) / .8)), x = (1 - .07 * c) * (1 - g) + (1.1 - .2 * c2) * g; return [x, 1 / Math.sqrt(x)]; }, mood = { top: '#1d0e0c', low: '#0c0605', pool: '#45211a', size: 1.35, up: .04 };
  // among the motors: one stroke a beat (packages/muscle's turn: it pulls from .25 to .55 of one), and the thin threads go with it, 12 nm a stroke. act: how many of the motors hold
  let t0 = null; const T0 = 60 / 62, start = () => { if (t0 !== null) return t0; let b = 0, was = FLESH.heart(0).c; t0 = 0; for (let i = 1; i <= 200; i++) { const c = FLESH.heart(i / 200 * T0).c; if (c - was > b) { b = c - was; t0 = i / 200 * T0; } was = c; } t0 -= .06; return t0; };
  const turns = t => { const x = (t - start()) / T0 + 400, n = Math.floor(x), f = x - n; return n + .27 + .55 * f + .45 * FLESH.smooth(f / .34) - (f > .6 ? 0 : 0); }, glide = t => 12.0 * turns(t), act = t => FLESH.heart(t).c;
  return { roll, deep, open, fall, mline, place, TEAR, rail, beat, mood, turns, glide, act };
})();
