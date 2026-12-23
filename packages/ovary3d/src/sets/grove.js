// The random forest: thin trees of glass in mist, each with one vote (src/README.md, "grove"). An illustration: no count of trees is said, and none of these is the study's.
//   grove_in     0 .. 1  a string of beads (one square's numbers) comes in and drops a spark at every tree's foot
//   grove_climb  0 .. 1  each spark climbs, left or right at each fork, to one leaf, which lights in a kind's color
//   grove_vote   0 .. 1  the lights run down and pool; the square takes the color most of them have
// A stand-in: models/grove.mjs.
SETS.grove = function (K) {
  const { THREE, clamp, lerp } = K, M = MODELS.meta('grove'), W = MODELS.arr('grove', 'way'), D = OVARY3D_DATA, set = K.newSet('grove'), fx = FX.of(set), r = K.rng(40), st = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, FY = -.74;
  // the trees: round the place where you stand, none nearer than .8, an open way to the front and behind you
  const T = []; for (let k = 0; k < 9000 && T.length < 42; k++) { const a = r() * 6.2832, d = .85 + 1.75 * Math.sqrt(r()), x = d * Math.sin(a), z = -.35 - d * Math.cos(a); if (Math.abs(x) < .34 && z > -1.5) continue; if (z > .25 && Math.abs(x) < .8) continue; if (T.some(t => Math.hypot(t.x - x, t.z - z) < .34)) continue; T.push({ x, z, a: r() * 6.2832, s: .95 + .5 * r(), v: T.length % M.trees, leaf: Math.floor(r() * M.leaves), wait: r() }); }
  const N = T.length, VOTE = i => (i % 20 < 12 ? 'follicle' : i % 20 < 16 ? 'vessel' : i % 20 < 19 ? 'albicans' : 'macrophage'), col = T.map((_, i) => FX.lin(D.col[VOTE(i)]).map(v => Math.sqrt(v) * 255));
  for (let v = 0; v < M.trees; v++) { const mine = T.filter(t => t.v === v), g = FX.inst(MODELS.geo('grove', 'tree' + v), mine.length); mine.forEach((t, i) => { g.attributes.iPos.array.set([t.x, FY, t.z, t.s], 4 * i); g.attributes.iQuat.array.set([0, Math.sin(t.a / 2), 0, Math.cos(t.a / 2)], 4 * i); }); const m = new THREE.Mesh(g, FX.solid(set, { geo: g, wrap: .4, thin: 1.2, coat: 1 })); m.frustumCulled = false; set.group.add(m); }
  const floor = FX.floor(set, { r: 3.4, y: FY, col: '#1f2a30', rough: .35 }); set.group.add(floor);
  // each tree's way from foot to lit leaf, in the set's frame
  const way = T.map(t => { const o = 3 * M.points * (t.v * M.leaves + t.leaf), c = Math.cos(t.a), s = Math.sin(t.a), p = [[t.x, FY, t.z]]; for (let i = 0; i < M.points; i++) { const x = W[o + 3 * i] * t.s, y = W[o + 3 * i + 1] * t.s, z = W[o + 3 * i + 2] * t.s; p.push([t.x + c * x + s * z, FY + y, t.z - s * x + c * z]); } return p; });
  const NB = 64, POOL = [0, FY + .06, -.62], SQ = [0, -.10, -.75], beads = FX.beads(set, NB + N, { split: false, minPx: 1, glow: 2.4, rough: .3 }), glow = FX.glow(set, N + 1, { light: 1.2, fall: 10 }), val = Array.from({ length: NB }, () => r()); set.group.add(beads, glow);
  for (let i = 0; i < NB; i++) { const c = FX.lin('#9fd4e6').map(v => Math.sqrt(v * (.25 + .75 * val[i])) * 255); beads.at.iCol.set([...c, 60 + 160 * val[i]], 4 * i); }
  // the square, plain gray until the votes are in
  const uWon = { value: 0 }, sq = new THREE.Mesh(new THREE.PlaneGeometry(.21, .21), FX.solid(set, { rough: .4, side: THREE.DoubleSide, uniforms: { uWon }, head: 'uniform float uWon;', col: '#8d8792', body: `m.emi += mix(vec3(0.20, 0.17, 0.22), vec3(${FX.lin(D.col.follicle).map(v => v.toFixed(3)).join(', ')}) * 0.9, uWon);` })); sq.position.set(...SQ); sq.frustumCulled = false; set.group.add(sq);
  const p = [0, 0, 0], at = (w, k) => { const x = clamp(k, 0, 1) * (w.length - 1), i = Math.min(w.length - 2, Math.floor(x)), f = x - i; for (let q = 0; q < 3; q++) p[q] = lerp(w[i][q], w[i + 1][q], f); return p; };
  return Object.assign(set, {
    mood: { top: '#0b1216', low: '#070b0d', pool: '#26383d', size: 1.4, up: .02 },
    params: { grove_in: 0, grove_climb: 0, grove_vote: 0 },
    update(S, t) {
      const a = clamp(S.grove_in, 0, 1), c = clamp(S.grove_climb, 0, 1), v = clamp(S.grove_vote, 0, 1), P = beads.at.iPos, G = glow.at;
      for (let i = 0; i < NB; i++) { const k = clamp(1.5 * a - .5 * i / NB, 0, 1), s = 6.2832 * (1.2 * k + i / NB * .8), R = .30 * Math.sin(Math.PI * k), y = lerp(SQ[1], FY + .05, st(.55, 1, k)); P[4 * i] = SQ[0] + R * Math.sin(s) + (i / NB - .5) * .8 * st(0, .3, k) * (1 - st(.7, 1, k)); P[4 * i + 1] = y + .12 * Math.sin(Math.PI * k); P[4 * i + 2] = SQ[2] + .02 + R * Math.cos(s) * .8; P[4 * i + 3] = .011 * st(0, .06, k) * (1 - st(.93, 1, k)); }
      for (let i = 0; i < N; i++) {
        const T0 = T[i], up = st(0, 1, clamp(1.5 * c - .5 * T0.wait, 0, 1)), dn = st(0, 1, clamp(1.6 * v - .6 * T0.wait, 0, 1)), come = st(.72, .95, a), w = at(way[i], up); let x = w[0], y = w[1], z = w[2];
        if (up <= 0) { const h = lerp(0, 1, come); x = lerp(SQ[0], x, h); z = lerp(SQ[2], z, h); y = FY + .03 + .10 * Math.sin(Math.PI * h); }
        if (dn > 0) { const q = i * 2.4, f = .16 * Math.sqrt((i + .5) / N); x = lerp(x, POOL[0] + f * Math.cos(q), dn); y = lerp(y, POOL[1], dn * dn); z = lerp(z, POOL[2] + f * Math.sin(q), dn); }
        const j = NB + i, lk = st(.85, 1, up), C = col[i], s = come > 0 || up > 0 ? 1 : 0; P[4 * j] = x; P[4 * j + 1] = y; P[4 * j + 2] = z; P[4 * j + 3] = .013 * s * (1 + .8 * lk);
        for (let q = 0; q < 3; q++) { beads.at.iCol[4 * j + q] = lerp([235, 240, 250][q], C[q], lk); G.iCol[4 * i + q] = beads.at.iCol[4 * j + q]; } beads.at.iCol[4 * j + 3] = 255; G.iPos[4 * i] = x; G.iPos[4 * i + 1] = y; G.iPos[4 * i + 2] = z; G.iPos[4 * i + 3] = .06 + .10 * lk * (1 - .5 * dn); G.iCol[4 * i + 3] = 170 * s;
      }
      const won = st(.75, 1, v); uWon.value = won; G.iPos.set([...SQ, .34], 4 * N); G.iCol.set([255, 205, 120, 150 * won], 4 * N); beads.sent(); glow.sent(); fx.gain(.42, .85, 1, 1); fx.fog(1.6, .42);
    },
    anchors: { center: [0, 0, 0], square: [SQ[0], SQ[1] + .13, SQ[2]], tree: [way[0][5][0], way[0][5][1], way[0][5][2]], pool: [POOL[0], POOL[1] + .05, POOL[2] + .15], numbers: [.35, -.2, -.5] },
    labels: [],
    // (seat: where you sit in a headset, between the trunks)
    cam: { default: [0, -3, 2.1, 0, -.08, -.75], low: [0, -3, 2.1, 0, -.08, -.75], wide: [14, 10, 3.6, 0, -.05, -.5], seat: [0, 2, .12, 0, -.02, 0] },
    xr: { unit: 1.6, seat: 'seat' },
    controls: [],
    explore: () => ({ grove_in: 1, grove_climb: 1, grove_vote: 1 }),
    api: () => ({ n: N }),
  });
};
SETS.grove.prep = ms => MODELS.prep('grove', ms);
