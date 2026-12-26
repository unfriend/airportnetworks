// The motor unit (the muscle's network at a millimetre): one nerve cell's branch comes up in the one bundle that stands out of the cut (mu_cut.js), divides, and each twig goes to one muscle fibre. The fibres it holds lie
// scattered among all the others, as they do in a real muscle, and light up together when the muscle pulls. Which fibres are its own, and the twigs' ways, are ours; that they lie scattered, and that a real one holds
// some hundreds, is textbook. The frame is the cut's: millimetres. It needs of the cut's model (models/mu_cut.py) the array `ends`: the middle of every fibre's cut end of that bundle, thousandths of a millimetre, 16 bit.
SETS.net_unit = function (K) {
  const { THREE } = K, set = K.newSet('net_unit'), L = TRIP.level(set, SETS.net_unit.world), file = FLESH.file('mu_cut'), E = file.arr('ends'), all = E.length / 3, U = NETKIT.uni(), rnd = NETKIT.dice(41), n = Math.min(120, Math.floor(all / 6)), pos = new Float32Array(3 * n);
  const mid = [0, 0, 0]; for (let i = 0; i < 3 * all; i++) mid[i % 3] += E[i] / 1000 / all; const V = i => [pos[3 * i], pos[3 * i + 1], pos[3 * i + 2]];
  // (never two that touch: the next is always one that lies far from those it has, of a few drawn at random)
  { const got = []; while (got.length < n) { let best = -1, far = -1; for (let k = 0; k < 5; k++) { const j = Math.floor(rnd() * all), p = [E[3 * j], E[3 * j + 1], E[3 * j + 2]]; let d = 1e9; for (const g of got) d = Math.min(d, Math.hypot(g[0] - p[0], g[2] - p[2])); if (d > far) { far = d; best = j; } } if (far <= 0) continue; const p = [E[3 * best], E[3 * best + 1], E[3 * best + 2]]; got.push(p); } got.forEach((p, i) => { for (let c = 0; c < 3; c++) pos[3 * i + c] = p[c] / 1000; }); }
  // the pull runs through it as it runs through the cut
  const uFall = { value: new THREE.Vector3(...MU.fall) }, uAxis = { value: new THREE.Vector3(...MU.axis) }, uPull = { value: new THREE.Vector3(1, 1, 0) }, more = { uFall, uAxis, uPull };
  const HEAD = 'uniform vec3 uFall, uAxis, uPull; vec3 nuPull(vec3 p) { vec3 d = p - uFall; float a = dot(d, uAxis); return uFall + (d - uAxis * a) * uPull.y + uAxis * (a * uPull.x); }';
  // each hair is one twig: together they come up along the bundle as one cord, part by neighbours, and go each to its own fibre
  const wide = Math.max(...Array.from({ length: n }, (_, i) => Math.hypot(pos[3 * i] - mid[0], pos[3 * i + 2] - mid[2]))), root = [mid[0] - .35 * wide, mid[1] - 4.6 * wide, mid[2] + .55 * wide], SUB = 5, PTS = 6, th = NETKIT.silk(set, n * (PTS - 1), U, { sub: SUB, sheen: .9, base: .45, lit: .7, uniforms: more, head: HEAD, move: 'A = nuPull(A); B = nuPull(B); light = min(1.0, light + 0.5 * uPull.z);', last: `D = P + V * (${(2.4 * wide).toFixed(3)} * sc);` });
  let at = 0; for (let i = 0; i < n; i++) {
    const p = V(i), x = (p[0] - mid[0]) / wide, z = (p[2] - mid[2]) / wide, a = Math.atan2(z, x), lane = .035 * wide * Math.sqrt(rnd()), turn = 6.28 * rnd(), b1 = Math.round(a / 1.05) * 1.05, pts = [root];
    // (branch by branch: the fork all share, the one its side shares, its own)
    for (const [t, k, m] of [[.34, .10, 0], [.62, .34, .3], [.84, .68, .75], [.95, .92, 1]]) { const w = b1 + (a - b1) * m, r = Math.hypot(x, z) * k * wide, y = root[1] + (p[1] - root[1]) * t; pts.push([mid[0] + (root[0] - mid[0]) * (1 - t) + r * Math.cos(w), y, mid[2] + (root[2] - mid[2]) * (1 - t) + r * Math.sin(w)]); } pts.push(p);
    at = NETKIT.lay(th, at, { pts, off: pts.map((_, j) => { const r = lane * (1 - j / (PTS - 1)); return [r * Math.cos(turn + j), 0, r * Math.sin(turn + j)]; }), w: .011, col: ['#ffd596', '#ffc27a', '#ffe6bf'][i % 3], light: .3 + .4 * rnd(), when: .02 + .5 * rnd(), seed: rnd() });
  }
  const pe = NETKIT.pearls(set, n, U, { uniforms: more, head: HEAD, key: 1, shine: .5, lit: .8, move: 'P = nuPull(P); lit = min(1.0, lit + 0.6 * uPull.z); r *= 1.0 + 0.25 * uPull.z;', last: 'D += F * (0.05 * length(W[0].xyz));' }); for (let i = 0; i < n; i++) NETKIT.pearl(pe, i, V(i), .021, FX.lin('#ffcf8c'), .35, .1 + .5 * rnd());
  L.g.add(th, pe);
  return Object.assign(set, {
    params: { net_unit: 0, net_node: 0, net_link: 0, net_sel: '' }, U, pos, n, pe, th, facts: { fibres: n }, nameOf: i => 'unit:' + i,
    update(S, t) { const a = S.net_unit || 0; if (!L.put(S) || a <= 0) { L.g.visible = false; return; } FX.of(set).uMelt.value = Math.min(FX.of(set).uMelt.value, a); const u = U.uNet.value, b = MU.beat(t, L.lw); u.x = S.net_node; u.y = S.net_link; uPull.value.set(b[0], b[1], MU.act(t)); U.uNetB.value.x = Math.max(1, Math.min(2.5, Math.pow(10, L.lw + 3.3) / 2.2)); },
  });
};
SETS.net_unit.world = { unit: 1e-3, at: [0, 0, 0], q: [0, 0, 0, 1], lw: [-2.05, -2.2, -4.2, -4.35] };
SETS.net_unit.prep = ms => SETS.mu_cut.prep(ms);
