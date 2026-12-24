// ORB: the shape of an orb web, for the web of proteins (sets/web.js) and the one in the window (sets/table.js). A helpers file, not a set.
//   const W = ORB({ spokes, turns, r0, r1, size, hub: [x, y, z], sag, bowl, wild })     wild (0 to 1): how far from drawn with a compass: no true circle, turns uneven, some strands slack, some stuck to their neighbours
//   W.at(turn, a)      a place on the sticky spiral: its turn and how far round it (0 to 1), hanging between two spokes; W.rad(turn + a) its radius, 1 at the last turn
//   W.curves({ w, col, light, deep })   every thread as FX.threads takes them: spokes, frame, moorings, hub, spiral; free: 0 for the frame, then .1 to 1 along the spiral from the rim inwards (as a spider spins it)
// After Araneus diadematus: the hub over the middle, the lower half larger, spokes not quite even, a hub of small loose threads, an empty ring round it, the spiral's threads slack between the spokes.
const ORB = (o = {}) => {
  const S = o.spokes || 44, T = o.turns || 30, r0 = o.r0 || .085, r1 = o.r1 || 1, size = o.size || .86, H = o.hub || [0, .1, 0], sag = o.sag === undefined ? .17 : o.sag, bowl = o.bowl === undefined ? .16 : o.bowl, TAU = 6.283185307;
  const wild = o.wild || 0, rnd = s => { let x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }, wob = Array.from({ length: S }, (_, k) => rnd(k + (o.seed || 0)) - .5), deep = Array.from({ length: S }, (_, k) => rnd(k + 90) - .5);
  const phi = k => TAU * (k + (.42 + .35 * wild) * wob[((k % S) + S) % S]) / S, rad = u => r0 + (r1 - r0) * Math.pow(Math.max(0, u) / (T - 1), .93);
  const lap = (x, s) => { const i = Math.floor(x), f = x - i, g = f * f * (3 - 2 * f); return rnd(i * 1.37 + s) * (1 - g) + rnd((i + 1) * 1.37 + s) * g - .5; };
  // where the strand's n-th knot sits (a knot a spoke, turn after turn): its own place, a slow wander, and here and there a stretch that has stuck to the next turn in
  const knot = n => { const u = n / S; if (!wild) return rad(u); const t = Math.floor(u), gap = (r1 - r0) / (T - 1), stuck = Math.max(0, lap(n / 5.5, 7) * 2 - .52) * 2.2; return Math.max(r0 * .9, rad(u) + wild * gap * (.75 * lap(n / 7, 3) + .30 * lap(n, 11) - (t % 2 ? Math.min(.85, stuck) : 0))); };
  const spoke = (k, r) => { const f = phi(k), R = r * size * (1 - .13 * Math.sin(f)) * (1 + wild * r * (.075 * Math.sin(f * 2 + .9) + .05 * Math.sin(f * 3 + 2.3) + .035 * Math.sin(f * 5 + 4.1))), j = ((k % S) + S) % S; return [H[0] + R * Math.cos(f), H[1] + R * Math.sin(f), H[2] + size * (bowl * r * r + .035 * deep[j] * r)]; };
  const chord = (t, k, f) => { const A = spoke(k, knot(t * S + k)), B = spoke(k + 1, knot(t * S + k + 1)), len = Math.hypot(A[0] - B[0], A[1] - B[1]), l = rnd(t * 57 + k), g = 4 * f * (1 - f) * len * sag * (.55 + .9 * l + (wild && l > .93 ? 2.2 * wild : 0)); return [A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f - g, A[2] + (B[2] - A[2]) * f + .25 * g]; };
  const at = (t, a) => { const s = (a - Math.floor(a)) * S, k = Math.min(S - 1, Math.floor(s)); return chord(t, k, s - k); };
  // the frame: seven moorings, and between them threads drawn in by the spokes that hang on them
  const M = 7, moor = Array.from({ length: M }, (_, i) => Math.round((i + .3 * (rnd(i + 40) - .5)) * S / M)), edge = k => { let i = M - 1; while (i > 0 && moor[i] > k) i--; const a = moor[i], b = i === M - 1 ? moor[0] + S : moor[i + 1], f = Math.max(0, Math.min(1, (k - a) / (b - a))); return 1.055 + .13 * Math.pow(Math.abs(2 * f - 1), 1.7); };
  function curves(c = {}) {
    const L = [], w = c.w || .0009, col = c.col || '#cfdde8', li = c.light === undefined ? .5 : c.light, add = (pts, k, l, free, seed) => L.push({ pts, w: w * k, col, light: Math.min(1, li * l), free, seed }), fine = c.fine || 3;
    for (let k = 0; k < S; k++) { const e = edge(k); add(Array.from({ length: 7 }, (_, i) => spoke(k, .014 + (e - .014) * (wild ? Math.pow(i / 6, 1.6) : i / 6))), .9, 1, 0, rnd(k)); }
    for (let i = 0; i < M; i++) { const a = moor[i], b = i === M - 1 ? moor[0] + S : moor[i + 1]; add(Array.from({ length: 2 * (b - a) + 1 }, (_, j) => { const k = a + j / 2, k0 = Math.floor(k), A = spoke(k0, edge(k0 % S)), B = spoke(k0 + 1, edge((k0 + 1) % S)), f = k - k0; return A.map((v, q) => v + (B[q] - v) * f); }), 1.5, 1.2, 0, rnd(i + 7));
      const p = spoke(a, edge(a % S)), d = [p[0] - H[0], p[1] - H[1], p[2] - H[2]], l = Math.hypot(...d), q = c.reach || .42; for (let j = 0; j < 4; j++) add([j / 4, (j + 1) / 4].map(f => p.map((v, z) => v + d[z] / l * q * f)), 1.7, 1.2 * (1 - j / 4), 0, rnd(i + 17)); }
    if (!wild) add(Array.from({ length: 6 * 22 + 1 }, (_, i) => { const u = i / 22, k = u * S, k0 = Math.floor(k), r = .016 + .046 * u / 6 + .004 * (rnd(i) - .5); return spoke(k0, r); }), .7, .8, .02, .3);
    else { for (let q = 0; q < 7; q++) { const n = 20, k0 = Math.floor(S * rnd(q + 61)), P = []; for (let i = 0; i <= n; i++) P.push(spoke(k0 + Math.round(i * S * (.8 + .4 * rnd(q + 5)) / n), .015 + .0085 * q + .010 * (rnd(q * 31 + i) - .5) + .004 * i / n)); add(P, .55, .7, .02, rnd(q + 3)); }
      for (let q = 0; q < 26; q++) { const k = Math.floor(S * rnd(q + 200)), a = .012 + .055 * rnd(q + 300); add([spoke(k, a), spoke(k + 1 + Math.floor(3 * rnd(q + 400)), a + .016 * (rnd(q + 500) - .3))], .5, .6, .02, rnd(q)); } }
    for (let t = 0; t < T; t++) for (let k = 0; k < S; k++) { const n = wild && rnd(t * 57 + k) > .93 ? 8 : fine; add(Array.from({ length: n + 1 }, (_, i) => chord(t, k, i / n)), .75, .85, .1 + .9 * (1 - (t + k / S) / T), rnd(k + 31 * t)); }
    return L;
  }
  return { S, T, rad, spoke, at, curves, size, hub: H, moor: moor.map(a => { const p = spoke(a, edge(a % S)), d = [p[0] - H[0], p[1] - H[1], p[2] - H[2]], l = Math.hypot(...d); return p.map((v, z) => v + d[z] / l * .42); }) };
};
