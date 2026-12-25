// Who lives on the crumb. Unit: a micrometre, round WORLD.SITE. One small lonely group in a damp hollow, and next to nothing for tens of micrometres round it (they cover under a hundredth of the ground):
//   the archaeon, Nitrososphaera viennensis: an uneven ball 0.8 across in a coat of protein (its S-layer, a six-sided lattice some 21 nanometres from middle to middle), with a few long wavy threads (archaella, 12
//   nanometres thick) and finer ones (pili, 6); it sits in a film of water and a little glue, between flakes of clay that stand on edge
//   the second runner, a nitrite eater after Nitrospira: loose spirals 0.3 thick, a small colony; a heap of its kin that run both legs; and a few others: a branching thread with a chain of spores (Streptomyces), rods, one dividing
//   microbes_slow   0 to 1: the relay slowed by what the root lets out: the traffic thins (drawn, not measured)
// The traffic: fine motes, ammonium (amber) to the archaeon, nitrite (pale blue) on to the second runner, nitrate (blue) away, now and then a lilac one, nitrous oxide. The tints are ours; their size is not theirs.
//
// COCCUS: the archaeon's own shape, for who draws it from outside (here) and from within (sets/enzyme.js):
//   COCCUS.r(x, y, z)       how far its coat's outer face lies from its middle in a direction (a unit vector), micrometres
//   COCCUS.faces            the 20 triangles its lattice is laid on, one of them lying level on top, one of its rows running along x; COCCUS.N: lattice steps along a side
//   COCCUS.dir(f, a, b, c)  a place on a face (shares of its three corners, together 1), as a direction
const COCCUS = (() => {
  const D = Math.PI / 180, V = [[37.377, -90], [79.188, 90], [100.812, -90], [142.623, 90]].flatMap(([p, a]) => [0, 1, 2].map(k => { const f = (a + 120 * k) * D, s = Math.sin(p * D); return [s * Math.cos(f), Math.cos(p * D), s * Math.sin(f)]; }));
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], touch = (a, b) => dot(V[a], V[b]) > .4, faces = [], W = 63.435 * D;
  for (let a = 0; a < 12; a++) for (let b = a + 1; b < 12; b++) for (let c = b + 1; c < 12; c++) if (touch(a, b) && touch(b, c) && touch(a, c)) { const n = FORM.cross(V[b].map((v, i) => v - V[a][i]), V[c].map((v, i) => v - V[a][i])); faces.push((dot(n, V[a]) > 0 ? [a, b, c] : [a, c, b]).map(i => V[i])); }
  faces.sort((p, q) => q[0][1] + q[1][1] + q[2][1] - p[0][1] - p[1][1] - p[2][1]);   // (the level one first)
  const dir = (f, a, b, c) => { const p = Math.sin(a * W), q = Math.sin(b * W), s = Math.sin(c * W), F = faces[f]; return FORM.norm([0, 1, 2].map(i => p * F[0][i] + q * F[1][i] + s * F[2][i])); };
  // lumps, and a few shallow dents where it was pressed or shrank; its top is round and smooth, for that is where one goes in
  const dents = [[.60, -.10, .80, .042, .30], [-.80, .30, .52, .030, .26], [-.30, -.55, .78, .040, .24], [.95, .32, .10, .030, .22], [-.2, .2, -.95, .05, .4]].map(d => [...FORM.norm(d), d[3], d[4]]), TOP = .409;
  function r(x, y, z) {
    let q = .392 * (1 - .05 * y * y + .045 * x * z) + .060 * FORM.noise(x * .95 + 7.4, y * .95 + 2.2, z * .95) + .026 * FORM.noise(x * 2.3 + 8, y * 2.3, z * 2.3); for (const d of dents) { const c = 1 - (x * d[0] + y * d[1] + z * d[2]); q -= d[3] * Math.exp(-2 * c / (d[4] * d[4])); }
    return FORM.mix(q, TOP, FORM.sm(.45, .99, y));
  }
  return { faces, dir, r, N: 25, TOP };
})();
SETS.microbes = function (K) {
  const { THREE } = K, set = K.newSet('microbes'), f = FX.of(set), L = TRIP.level(set, SETS.microbes.world), R = FORM.rng(53), UM = 1e6, { SITE, ARCH, NEXT, BOTH } = WORLD, at = p => p.map((v, i) => (v - SITE[i]) * UM), A = at(ARCH), Nx = at(NEXT), Bo = at(BOTH), sm = FORM.sm, mix = FORM.mix;
  const far = (x, z) => Math.sqrt(Math.max(0, CRUMB.R * CRUMB.R - x * x - z * z)) - CRUMB.R, H = (x, z, least = .12) => far(x, z) + CRUMB.height(x, z, Math.max(least, .14 * Math.hypot(x, z)));   // (the ground as its own mesh has it: coarser further off)

  // ---------------------------------------------------------------- the archaeon's body
  // Each of its lattice's 20 triangles has corners of its own (aB: the shares of the three corners there), so that the pattern runs on over every edge; cut along z = CUT into a front, which melts away as we go
  // in (uShell), and the back
  const uShell = { value: 1 }, uLat = { value: new THREE.Vector3(COCCUS.N, .01, 1) }, CUT = .002, n = 18;
  const point = d => { const q = COCCUS.r(d[0], d[1], d[2]); return [d[0] * q, d[1] * q, d[2] * q]; };
  const lean = d => { const u = FORM.norm(FORM.cross(d, Math.abs(d[1]) > .8 ? [1, 0, 0] : [0, 1, 0])), v = FORM.cross(d, u), e = .03, p = [u, v].map(w => [1, -1].map(s => point(FORM.norm(d.map((x, i) => x + s * e * w[i]))))), a = p[0][0].map((x, i) => x - p[0][1][i]), b = p[1][0].map((x, i) => x - p[1][1][i]), m = FORM.norm(FORM.cross(a, b)); return m[0] * d[0] + m[1] * d[1] + m[2] * d[2] < 0 ? m.map(x => -x) : m; };
  const half = [[], []];   // (front, back: corners of triangles, each [x, y, z, nx, ny, nz, a, b, c])
  for (let k = 0; k < 20; k++) {
    const row = []; for (let i = 0; i <= n; i++) for (let j = 0; j <= n - i; j++) { const a = i / n, b = j / n, d = COCCUS.dir(k, a, b, 1 - a - b), p = point(d), m = lean(d); (row[i] = row[i] || [])[j] = [...p, ...m, a, b, 1 - a - b]; }
    const tri = t => { for (const s of [0, 1]) { const w = s ? -1 : 1, I = v => w * (v[2] - CUT) >= 0, o = []; for (let e = 0; e < 3; e++) { const p = t[e], q = t[(e + 1) % 3]; if (I(p)) o.push(p); if (I(p) !== I(q)) { const u = (CUT - p[2]) / (q[2] - p[2]); o.push(p.map((v, c) => v + (q[c] - v) * u)); } } for (let e = 2; e < o.length; e++) half[s].push(o[0], o[e - 1], o[e]); } };
    for (let i = 0; i < n; i++) for (let j = 0; j < n - i; j++) { tri([row[i][j], row[i + 1][j], row[i][j + 1]]); if (j < n - i - 1) tri([row[i + 1][j], row[i + 1][j + 1], row[i][j + 1]]); }
  }
  const body = l => {
    const N = l.length, P = new Float32Array(3 * N), M = new Float32Array(3 * N), B = new Float32Array(3 * N), C = new Float32Array(3 * N), Q = new Float32Array(4 * N), I = new Uint16Array(N);
    for (let i = 0; i < N; i++) { const v = l[i], g = sm(-.34, .02, v[1]), t = 1 + .22 * FORM.noise(v[0] * 6 + 4, v[1] * 6, v[2] * 6); P.set([v[0] + A[0], v[1] + A[1], v[2] + A[2]], 3 * i); M.set([v[3], v[4], v[5]], 3 * i); B.set([v[6], v[7], v[8]], 3 * i); C.set([mix(.105, .250, g) * t, mix(.078, .188, g) * t, mix(.052, .128, g) * t], 3 * i); Q.set([mix(.30, .46, g), 0, mix(.28, 1, g), mix(.45, 1, g)], 4 * i); I[i] = i; }
    // (winding: outwards)
    for (let i = 0; i < N; i += 3) { const a = l[i], b = l[i + 1], c = l[i + 2], m = FORM.cross([0, 1, 2].map(k => b[k] - a[k]), [0, 1, 2].map(k => c[k] - a[k])); if (m[0] * a[3] + m[1] * a[4] + m[2] * a[5] < 0) { I[i + 1] = i + 2; I[i + 2] = i + 1; } }
    const g = new THREE.BufferGeometry(); for (const [k, a, w] of [['position', P, 3], ['normal', M, 3], ['aB', B, 3], ['color', C, 3], ['aMat', Q, 4]]) g.setAttribute(k, new THREE.BufferAttribute(a, w)); g.setIndex(new THREE.BufferAttribute(I, 1)); return g;
  };
  // the coat: a dome on every lattice point with a small hole in it, arms from each to its six neighbours, a pore between every three; too fine for a far view, so it fades before it shimmers. Here and there the glue lies over it
  const LAT = `
    { vec3 w = 6.283185 * uLat.x * vB, wx = dFdx(w), wy = dFdy(w); float px = max(length(wx), length(wy)) / 6.283185, k = smoothstep(0.42, 0.16, px) * (1.0 - 0.75 * vGl);
      if (k > 0.004) { vec3 c = cos(w), s = sin(w), c2 = 2.0 * c * c - 1.0, s2 = 2.0 * s * c; float q = c.x + c.y + c.z, q2 = c2.x + c2.y + c2.z, h1 = smoothstep(-1.5, -0.6, q), h2 = smoothstep(-0.9, 2.4, q2), h3 = smoothstep(2.35, 3.0, q), k2 = k * smoothstep(0.22, 0.09, px);
        vec3 g = -(0.26 * (1.0 - 0.7 * h3) * s + 0.42 * k2 * s2);   // (low: rings of six round a pore, the small lobes of each, and wider gaps between three rings)
        vec3 X = dFdx(vP), Y = dFdy(vP), n0 = m.n, r1 = cross(Y, n0), r2 = cross(n0, X); float det = dot(X, r1); vec3 t = sign(det) * (dot(g, wx) * r1 + dot(g, wy) * r2);
        m.n = normalize(abs(det) * n0 - uLat.y * k * t); float low = 1.0 - h1; m.col *= 1.0 + k * (0.05 - 0.22 * low - 0.14 * h3) + 0.10 * k2 * (h2 - 0.4); m.open *= 1.0 - k * (0.32 * low + 0.18 * h3); m.sun *= 1.0 - 0.22 * k * low; }
      m.rough = mix(m.rough, 0.26, 0.6 * vGl); m.col = mix(m.col, m.col * vec3(0.80, 0.78, 0.72), vGl); }`;
  const coat = g => FX.solid(set, { geo: g, part: g === GF ? uShell : undefined, thin: .30, wrap: .34, coat: .3, grain: { tile: 4, scale: 2.6, bump: .34, col: .34, rough: .3 }, uniforms: Object.assign({ uLat }, EARTH.uONE), vhead: 'attribute vec3 aB;', head: 'varying vec3 vB; varying float vGl;', fhead: 'uniform vec3 uLat;' + EARTH.ONEH,
    move: `vB = aB; { vec3 q = p - vec3(${A.map(v => v.toFixed(4)).join(',')}); float s = sin(q.x * 9.0 + 1.3) * sin(q.y * 11.0 - 0.7) * sin(q.z * 8.0 + 2.0) + 0.35 * sin(q.x * 23.0 + q.y * 17.0) - 2.6 * q.y; vGl = smoothstep(0.50, 0.85, s) * smoothstep(0.30, 0.05, q.y); }`, body: LAT + EARTH.ONE });
  const GF = body(half[0]), GB = body(half[1]), mb = coat(GB); FORM.mesh(set, GB, mb, 'archaeon', 1); FORM.mesh(set, GF, coat(GF), 'shell', 1);

  // ---------------------------------------------------------------- everything else that is solid, in one mesh. aW: how far it may wave (x), along it (y), its own time (z)
  const parts = [], T = (geo, col, o = {}) => parts.push(Object.assign({ geo, col, mat: [.5, 0, 1, 1], waves: null, foot: .16, fine: false }, o));   // (fine: not drawn while the view is so wide that nobody could see it)
  const q4 = (x, y, z, a) => { const s = Math.sin(a / 2), l = Math.hypot(x, y, z) || 1; return [x / l * s, y / l * s, z / l * s, Math.cos(a / 2)]; }, spin = (q, v) => { const o = [0, 0, 0]; TRIP.turn(q, v, o); return o; };
  const turned = (g, q) => { const a = g.attributes.position; for (let i = 0; i < a.count; i++) { const v = spin(q, [a.getX(i), a.getY(i), a.getZ(i)]); a.setXYZ(i, v[0], v[1], v[2]); } g.computeVertexNormals(); return g; };
  // a body along a way: way(s), s from -1 to 1, is its middle line, len its length, r its radius; round ends; pinch: [where, how deep, how wide] waists
  function bug(way, len, r, { sides = 14, segs = 20, caps = 5, pinch = [] } = {}) {
    const P = [], Q = [], h = len / 2, e = r / h; for (let i = 0; i <= caps; i++) { const a = i / caps * 1.5708; P.push(-1 + e * (1 - Math.cos(a))); Q.push(Math.max(.02, Math.sin(a))); } for (let i = 1; i < segs; i++) { P.push(mix(-1 + e, 1 - e, i / segs)); Q.push(1); } for (let i = caps; i >= 0; i--) { const a = i / caps * 1.5708; P.push(1 - e * (1 - Math.cos(a))); Q.push(Math.max(.02, Math.sin(a))); }
    const w = R() * 50; return FORM.tube(P.map(way), (u, i, a) => { let q = r * Q[i] * (1 + .05 * FORM.noise(P[i] * h / r * .9 + w, Math.cos(a) * 1.2, Math.sin(a) * 1.2 + w)); for (const p of pinch) q *= 1 - p[1] * Math.exp(-Math.pow((P[i] - p[0]) * h / p[2], 2)); return q; }, { sides });
  }
  // a way over the ground: from a middle, in a direction, bending; it lies on what is under it
  const over = (x, z, a, len, r, bend = 0, lift = .72) => s => { const t = s * len / 2, b = a + bend * s * .5, X = x + Math.cos(b) * t, Z = z + Math.sin(b) * t; let y = -9; for (const e of [-.3, 0, .3]) y = Math.max(y, H(x + Math.cos(b) * (t + e * r), z + Math.sin(b) * (t + e * r), r * 1.4)); return [X, y + r * lift, Z]; };
  const wound = (o, d, len, coil, pitch, ph) => { const U = FORM.norm(FORM.cross(d, [0, 1, 0])), V = FORM.cross(U, d); return s => { const t = s * len / 2, a = ph + t / pitch * 6.28318, k = coil * (1 - .35 * s * s); return [0, 1, 2].map(c => o[c] + d[c] * t + k * (Math.cos(a) * U[c] + Math.sin(a) * V[c])); }; };
  // glue: strands that sag from a to b, wide where they hold on
  const strand = (a, b, r, sag, sides = 4) => { const q = [], m = 8, s = R() * 30; for (let i = 0; i <= m; i++) { const u = i / m, e = 4 * u * (1 - u); q.push([a[0] + (b[0] - a[0]) * u + .05 * sag * e * FORM.noise(u * 3, s, 1), a[1] + (b[1] - a[1]) * u - sag * e, a[2] + (b[2] - a[2]) * u + .05 * sag * e * FORM.noise(u * 3, s, 5)]); } T(FORM.tube(q, u => r * (.6 + 1.3 * Math.pow(Math.abs(2 * u - 1), 9)), { sides, caps: false }), [.20, .150, .100], { mat: [.24, 0, .85, .9], foot: 0, fine: true }); };
  const shades = [];   // (what darkens the ground: [x, z, radius, how much])
  const GLUE = [.30, .24, .17], waist = a => { const d = FORM.norm([Math.cos(a), -.55, Math.sin(a)]); return COCCUS.r(d[0], d[1], d[2]) * .876; };
  // the bed it lies in: fine wet earth and glue, drawn up round its foot
  const bed = (x, z) => { const q = Math.hypot(x - A[0], z - A[2]), a = Math.atan2(z - A[2], x - A[0]), e = Math.max(0, q - waist(a)); return H(x, z) + (.200 + .07 * FORM.noise(a * 1.4, 3, 1)) * Math.exp(-e / .15) + .035 * Math.exp(-e / .5) * (1 + FORM.noise(x * 5, 1, z * 5)) - .045 * sm(.5, 1, e); };
  { const P = [], I = []; for (let i = 0; i <= 14; i++) for (let j = 0; j < 44; j++) { const a = j / 44 * 6.28318, q = .24 + 1.15 * Math.pow(i / 14, 1.5), x = A[0] + q * Math.cos(a), z = A[2] + q * Math.sin(a); P.push(x, bed(x, z) + .010 * FORM.noise(x * 17, 2, z * 17), z); if (i < 14) { const k = i * 44 + j, e = i * 44 + (j + 1) % 44; I.push(k, e, k + 44, e, e + 44, k + 44); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.setIndex(I); g.computeVertexNormals(); T(g, (x, y, z) => { const k = .85 + .5 * FORM.noise(x * 7, y * 7, z * 7); return [.104 * k, .070 * k, .045 * k]; }, { mat: [.42, 0, .8, .85], foot: 0, fine: true }); }

  // its threads: they leave through a small collar, go straight a little, then in long waves
  const thread = (d, len, r, bow, wl, sides, segs, amp) => {
    const o = point(d).map((v, c) => A[c] + v * .985), U = FORM.norm(FORM.cross(d, Math.abs(d[1]) > .8 ? [1, 0, 0] : [0, 1, 0])), V = FORM.cross(U, d), q = [], s = R() * 60, ph = 6.28 * R(); for (let i = 0; i <= segs; i++) {
      const u = i / segs, t = len * u, k = sm(0, .22, u), w = 6.28318 * t / wl + ph, p = o.map((v, c) => v + d[c] * (t - .30 * bow * t * u) + k * amp * (Math.cos(w) * U[c] + Math.sin(w) * V[c]) + bow * u * u * len * .55 * FORM.noise(1.7 + s, c * 3.3, u * .8 + s)); p[1] -= .28 * len * u * u; p[1] = Math.max(p[1], H(p[0], p[2]) + .035 + r); q.push(p); }
    T(FORM.tube(q, u => r * (1 + 1.5 * Math.exp(-u * len / .018)) * (u > .985 ? .6 : 1), { sides, caps: false }), [.37, .315, .24], { mat: [.36, 0, 1, 1], waves: { n: sides, m: segs, amp: Math.min(.07, len * .035), wl, z: R() }, foot: 0, fine: true });
  };
  for (const [x, y, z, l] of [[-.86, .28, .42, 2.3], [-.93, .10, .30, 1.9], [-.80, .05, .58, 1.5], [.80, .46, .22, 1.7], [.55, .35, -.75, 1.6]]) thread(FORM.norm([x, y, z]), l, .0062, .5, .62, 5, 46, .055);
  for (let i = 0; i < 15; i++) { const a = 6.28318 * (i + .8 * R()) / 15, y = -.25 + .85 * R(), s = Math.sqrt(1 - y * y); thread([s * Math.cos(a), y, s * Math.sin(a)], .22 + .55 * R() * R() + .1, .0033, .9, 1.4, 3, 9, .02); }
  shades.push([A[0], A[2], .80, .92]);
  // strands of glue from its lower side to the ground round it
  for (let i = 0; i < 34; i++) { const a = 6.28318 * (i + .9 * R()) / 34, y = -.45 + .55 * R() * R(), s = Math.sqrt(1 - y * y), d = [s * Math.cos(a), y, s * Math.sin(a)], p = point(d).map((v, c) => A[c] + v * .985), l = .07 + .30 * R() * R(), b = a + 1.6 * (R() - .5), x = p[0] + l * Math.cos(b), z = p[2] + l * Math.sin(b); strand(p, [x, bed(x, z) + .005 + .16 * R() * R(), z], .0022 + .0040 * R() * R(), .02 + .22 * l * R()); }

  // ---- the nitrite eaters: a small colony of loose spirals; and the heap that runs both legs
  const N0 = [Nx[0], H(Nx[0], Nx[2], .5) + .27, Nx[2]], SLATE = [.118, .108, .090], MAUVE = [.160, .128, .110];
  const coils = (o, d, len, turns, r, coil, col, sides, ph) => { T(bug(wound(o, FORM.norm(d), len, coil, len / turns, ph), len, r, { sides, segs: Math.round(20 * turns), caps: 4 }), col, { mat: [.36, 0, 1, 1] }); shades.push([o[0], o[2], len * .55, .75]); };
  for (const [x, y, z, dx, dy, dz, l, t, c] of [[0, -.03, 0, .86, .16, .42, 1.75, 2.1, 1], [.42, -.10, -.44, .72, .05, .60, 1.45, 1.8, .86], [-.42, -.13, -.50, .90, -.04, -.42, 1.25, 1.6, .92], [.92, -.12, .16, .40, .10, -.90, 1.0, 1.2, 1.06], [.10, -.10, -.95, .80, .0, .25, 1.15, 1.4, .8]]) coils([N0[0] + x, H(N0[0] + x, N0[2] + z, .5) + .21 + y, N0[2] + z], [dx, dy, dz], l, t, .135, .115, SLATE.map(v => v * c), 13, 6.28 * R());
  for (let i = 0; i < 13; i++) { const a = 2.39996 * i, q = .17 * Math.sqrt(i), x = Bo[0] + q * Math.cos(a), z = Bo[2] + q * Math.sin(a), k = .85 + .35 * R(); coils([x, H(x, z, .5) + .05 + .34 * Math.max(0, 1 - q / .55) * (i % 3 !== 1 ? 1 : .4), z], [R() - .5, .5 * (R() - .5), R() - .5], .75 + .35 * R(), 1.1, .118, .075, MAUVE.map((v, c) => v * k * [1, 1 + .1 * R(), 1][c]), 9, i); }

  // ---- the others of the group: a thread that branches and ends in a chain of spores, a rod as it divides, two rods, four balls
  const HYPH = [.165, .140, .105];
  { const y = (x, z) => H(x, z, 1) + .10 + .24 * FORM.noise(x * .5, 3, z * .5), way = s => { const x = -5.5 + 11 * s, z = -9.5 - 5.5 * s + 1.6 * Math.sin(2.6 * s + .6); return [x, y(x, z) + .25 * Math.max(0, FORM.noise(s * 3, 5, 2)), z]; }; T(bug(way, 24, .23, { sides: 9, segs: 54, pinch: [[-.45, .22, .1], [.12, .22, .1], [.55, .22, .1]] }), HYPH, { foot: .3 });
    const b = way(.05), br = s => { const u = (s + 1) / 2; const x = b[0] + 2.1 * u + .5 * u * u, z = b[2] + 3.0 * u; return [x, mix(b[1], y(x, z) + .5 * u, Math.min(1, u * 3)), z]; }; T(bug(br, 3.9, .20, { sides: 9, segs: 18 }), HYPH, { foot: .3 });
    const e = br(1), ch = s => { const u = (s + 1) / 2, a = 1 + 6.6 * u; return [e[0] + .62 * Math.sin(a) - .5, e[1] + .28 + .75 * u, e[2] + .62 * Math.cos(a) - .32]; }; T(bug(ch, 4.4, .26, { sides: 9, segs: 48, pinch: [-6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6].map(i => [i / 7, .62, .10]) }), [.20, .168, .125], { foot: 0 }); shades.push([b[0] - 4, b[2], 1.1, .5], [b[0] + 1.6, b[2] + 1.6, 1.2, .55]); }
  const rod = (x, z, a, len, r, col, o = {}) => { T(bug(over(x, z, a, len, r, o.bend || 0, o.lift || .30), len, r, { sides: o.sides || 14, segs: o.segs || 14, pinch: o.pinch || [] }), col, { foot: r }); for (const s of [-.6, 0, .6]) shades.push([x + Math.cos(a) * s * len / 2, z + Math.sin(a) * s * len / 2, r * 2.6, .6]); };
  rod(6.1, -4.3, 2.55, 2.9, .36, [.150, .140, .104], { pinch: [[.02, .52, .13]], segs: 26 }); rod(-6.3, -4.6, .35, 2.1, .31, [.165, .128, .094], { bend: .5 }); rod(-7.6, 1.2, 1.15, 2.4, .33, [.145, .134, .106], { bend: -.4 });
  for (const [x, z, r] of [[1.7, -6.1, .33], [2.26, -5.92, .31], [2.02, -6.48, .34], [2.52, -6.42, .27]]) { T(FORM.stone({ detail: 2, seed: Math.round(x * 90), lump: .10 }), [.178, .138, .108], { at: [x, H(x, z, .6) + r * .38, z], s: r, foot: r }); shades.push([x, z, r * 2, .6]); }
  // and, tens of micrometres apart, one here, two there
  for (const [x, z, a, l, r, m] of [[-13, 7, .4, 1.6, .3, 1], [19, -9, 1.9, 2.2, .35, 2], [-24, -18, 2.6, 1.3, .32, 1], [9, -31, .8, 3.1, .3, 1], [36, 6, .2, 1.7, .4, 2], [-46, -8, 1.2, 2.4, .36, 3], [31, -48, 2.2, 1.6, .4, 2], [-17, -52, .7, 2.6, .4, 1], [62, -34, 1.5, 2, .45, 2]]) for (let i = 0; i < m; i++) rod(x + i * .78 * Math.sin(a) + .2 * i, z - i * .78 * Math.cos(a), a + .3 * i, l * (1 - .1 * i), r, [.20, .172, .130].map(v => v * (.85 + .3 * R())), { sides: 8, segs: 6 });

  // ---- clay: thin flakes, in stacks, that stand on edge round it and lie about; grains of a finer kind at their feet
  function flake(s, th, bow) {
    const m = 7 + Math.floor(3 * R()), P = [], C = [], ring = [], sq = .62 + .4 * R(), h = R() * 40; for (let i = 0; i < m; i++) { const a = 6.28318 * (i + .35 * R()) / m, q = s * (.78 + .34 * R()); ring.push([q * Math.cos(a), q * Math.sin(a) * sq]); }
    const y = (x, z) => bow * s * ((x * x - .4 * z * z) / (s * s) + .25 * FORM.noise(x / s * 1.6 + h, 1, z / s * 1.6)), tri = (a, b, c) => P.push(...a, ...b, ...c), pt = (x, z, k) => [x, y(x, z) + k * th / 2, z];
    for (let i = 0; i < m; i++) { const [a, b] = ring[i], [c, d] = ring[(i + 1) % m], e = .93; for (const k of [1, -1]) { const o = pt(0, 0, k), p = pt(a * .55, b * .55, k), q = pt(c * .55, d * .55, k), u = pt(a * e, b * e, k), v = pt(c * e, d * e, k); if (k > 0) { tri(o, q, p); tri(p, q, v); tri(p, v, u); } else { tri(o, p, q); tri(p, v, q); tri(p, u, v); } } const t = [pt(a * e, b * e, 1), pt(c * e, d * e, 1), pt(a * e, b * e, -1), pt(c * e, d * e, -1)], w = [a, y(a, b), b], x = [c, y(c, d), d]; tri(t[0], t[1], x); tri(t[0], x, w); tri(w, x, t[3]); tri(w, t[3], t[2]); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.setIndex(P.filter((_, i) => i % 3 === 0).map((_, i) => i)); g.computeVertexNormals(); return g;
  }
  const CLAY = [[.150, .108, .070], [.118, .088, .060], [.190, .150, .108]];
  const stack = (x, z, s, a, up, m, sink) => { const q = q4(Math.cos(a), 0, Math.sin(a), up), nrm = spin(q, [0, 1, 0]), th = Math.max(.012, s * .045), c = CLAY[Math.floor(3 * R())], k = .8 + .45 * R(), y0 = bed(x, z) + s * Math.sin(Math.min(1.57, up)) * .62 * sink; for (let i = 0; i < m; i++) { const g = turned(flake(s * (1 - .13 * i * R()), th, .10 + .10 * R()), q), o = 1.5 * th * i, sl = .16 * s * (R() - .5); T(g, c.map(v => v * k * (.92 + .16 * R())), { at: [x + nrm[0] * o + sl * Math.sin(a), y0 + nrm[1] * o, z + nrm[2] * o - sl * Math.cos(a)], mat: [.62, 0, 1, 1], foot: s * .6, fine: s < .3 }); } if (R() < .7 && s > .12) shades.push([x, z, s * 1.05, .62]); };
  // (round the archaeon: on edge, leaning on one another, lower before it than behind it; none where the atom comes and goes, to its right and over it)
  for (let i = 0; i < 24; i++) { const a = 6.28318 * (i + .5 * R()) / 24, back = -Math.sin(a), q = .56 + .50 * R(), x = q * Math.cos(a), z = q * Math.sin(a), s = (.13 + .13 * R()) * (back > .2 ? 1.75 : back < -.3 ? .85 : 1.15); stack(x, z, s, a + 1.57 + .9 * (R() - .5), 1.15 + .5 * R(), 1 + Math.floor(2.6 * R()), .9); }
  for (let i = 0; i < 40; i++) { const a = 6.28318 * R(), q = 1.2 + 4.2 * R(), x = q * Math.cos(a), z = q * Math.sin(a), s = .16 + .5 * R() * R() * q * .35; if (Math.hypot(x - N0[0], z - N0[2]) < .9 || Math.hypot(x - Bo[0], z - Bo[2]) < .75) continue; stack(x, z, Math.min(s, .36), 6.28 * R(), R() < .25 ? .7 + .5 * R() : .10 + .4 * R(), 1 + Math.floor(3 * R()), .8); }
  for (let i = 0; i < 46; i++) { const a = 6.28318 * R(), q = 6 * Math.pow(12, R()), x = q * Math.cos(a), z = q * Math.sin(a), s = q * (.03 + .06 * R()); if (Math.hypot(x, z + 5) < 3 || z > 14) continue; stack(x, z, s, 6.28 * R(), R() < .5 ? .8 + .7 * R() : .1 + .4 * R(), 1 + Math.floor(3 * R()), .7); }
  // (and over the second runners and the heap: plates that lean on them, half in the same glue)
  for (const [o, n, q0, q1] of [[N0, 15, .55, .75], [Bo, 10, .45, .5]]) for (let i = 0; i < n; i++) { const a = 6.28318 * (i + .7 * R()) / n, q = q0 + q1 * R(); if (Math.sin(a) > .35 && R() < .6) continue; const x = o[0] + .35 * (o === N0) + 1.25 * q * Math.cos(a), z = o[2] - .3 * (o === N0) + .85 * q * Math.sin(a); stack(x, z, .15 + .20 * R(), a + 1.57 + .8 * (R() - .5), .25 + .75 * R(), 1 + Math.floor(2.4 * R()), .7); }
  const lumps = [1, 2, 3].map(s => FORM.stone({ detail: 1, seed: 20 + s, lump: .5, facet: .35 }));
  for (let i = 0; i < 150; i++) { const a = 6.28318 * R(), q = i < 70 ? .42 + .75 * R() : 1.1 * Math.pow(9, R()), x = q * Math.cos(a), z = q * Math.sin(a), s = (i < 70 ? .018 + .045 * R() * R() : .02 * q + .03 * q * R()), k = .75 + .7 * R(); T(turned(lumps[i % 3].clone(), FORM.turned(R)), [.118 * k, .082 * k, .054 * k], { at: [x, bed(x, z) + s * .40, z], s, mat: [.8, 0, 1, 1], foot: s, fine: s < .2 }); }

  // ---- put together: darker and duller at the foot, where little light comes; the threads' waves
  const some = l => { l.sort((a, b) => a.fine - b.fine); let n = 0; for (const p of l) if (!p.fine) n += p.geo.index.count; return n; }, few = some(parts);
  const G = (() => { const g = FORM.join(parts.map(p => ({ geo: p.geo, col: p.col, mat: p.mat, at: p.at, s: p.s, more: { aW: [0, 0, 0] } }))), P = g.attributes.position.array, M = g.attributes.aMat.array, W = g.attributes.aW.array; let i = 0;
    for (const p of parts) { const c = p.geo.attributes.position.count; for (let j = 0; j < c; j++) { const k = i + j; if (p.foot) { const h = P[3 * k + 1] - H(P[3 * k], P[3 * k + 2]), o = .22 + .78 * sm(-.1 * p.foot, 1.25 * p.foot, h); M[4 * k + 2] *= o; M[4 * k + 3] *= .35 + .65 * o; } if (p.waves) { const u = Math.floor(j / p.waves.n) / p.waves.m; W[3 * k] = p.waves.amp * sm(0, .35, u); W[3 * k + 1] = u * 6.28318 * p.waves.m * .035 / p.waves.wl; W[3 * k + 2] = p.waves.z * 6.28318; } } i += c; } return g; })();
  const WAVE = 'if (aW.x > 0.0) { float s = aW.y - 1.1 * uT + aW.z; p += aW.x * vec3(0.45 * sin(s * 0.7 + 1.0), 0.8 * sin(s), cos(s * 0.9 + 0.6)); }' + DEEP.SINK;
  const plain = FX.solid(set, { geo: G, near: 0, thin: .28, wrap: .40, coat: .30, grain: { tile: 7, scale: .8, bump: .55, col: .45, rough: .35 }, vhead: 'attribute vec3 aW;', move: WAVE, uniforms: EARTH.uONE, fhead: EARTH.ONEH, body: 'if (vCol.a > 0.55) m.wrap = 0.05;' + EARTH.ONE }); FORM.mesh(set, G, plain, 'others', 2);

  // ---------------------------------------------------------------- laid over it: shade on the ground, the water's film, sheets of glue. Cover, edge and shine come corner by corner (aMat: roughness, shine / 4, cover, edge)
  const GL = [], disc = (x, z, r, rings, sect, y, look, fine) => { const P = [], I = [], M = [], C = []; for (let i = 0; i <= rings; i++) for (let j = 0; j < sect; j++) { const a = j / sect * 6.28318, q = r(i / rings), X = x + q * Math.cos(a), Z = z + q * Math.sin(a), l = look(i / rings, q, X, Z); P.push(X, y(X, Z, q), Z); M.push(...l.slice(0, 4)); C.push(...l.slice(4)); if (i < rings) { const k = i * sect + j, e = i * sect + (j + 1) % sect; I.push(k, e, k + sect, e, e + sect, k + sect); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.setIndex(I); g.computeVertexNormals(); GL.push({ geo: g, M, C, fine }); };
  for (const [x, z, r, k] of shades) disc(x, z, u => r * u, r > .7 ? 5 : 3, r > .7 ? 16 : 8, (X, Z) => Math.max(H(X, Z), Math.hypot(X, Z) < 1.5 ? bed(X, Z) : -9) + .010 + .004 * r, u => [1, 0, k * Math.pow(1 - u * u, 1.5), k * Math.pow(1 - u * u, 1.5), .012, .008, .005], r < .35);
  // the film: level in the hollow, drawn up where it meets the cell
  { const y0 = .070; disc(A[0], A[2], u => .30 + 1.35 * Math.pow(u, 1.6), 16, 56, (X, Z, q) => { const a = Math.atan2(Z, X), w = waist(a), e = Math.max(0, q - w + .02); return y0 + .165 * Math.exp(-e / .075) + .02 * Math.exp(-e / .4) + .012 * FORM.noise(X * 3, 2, Z * 3); }, (u, q, X, Z) => { const k = 1 - sm(.62, 1, u + .25 * FORM.noise(X * 1.6, 4, Z * 1.6)); return [.07, .42 * k, .13 * k, .40 * k, .30, .26, .20]; }, true); }
  // sheets of glue between the strands
  for (let i = 0; i < 7; i++) { const a = 6.28318 * (i + .5 * R()) / 7, y = -.40 + .3 * R(), w = .22 + .3 * R(), l = .14 + .2 * R(), P = [], I = [], M = [], C = []; for (let s = 0; s <= 6; s++) for (let t = 0; t <= 5; t++) { const u = s / 6, v = t / 5, b = a + w * (u - .5) * (1 - .3 * Math.sin(3.14 * v)), sq = Math.sqrt(1 - y * y), d = [sq * Math.cos(b), y + .06 * Math.sin(u * 5), sq * Math.sin(b)], p = point(FORM.norm(d)).map((e, c) => A[c] + e), x = p[0] + l * v * Math.cos(b), z = p[2] + l * v * Math.sin(b), e = Math.pow(1 - v, 1.9), g0 = bed(x, z); P.push(x, g0 + (p[1] - g0) * e, z); const k = .55 + .45 * Math.abs(2 * u - 1); M.push(.22, .12, .12 * k, .45 * k); C.push(...GLUE); if (s && t) { const q = s * 6 + t; I.push(q - 7, q - 1, q - 6, q - 6, q - 1, q); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.setIndex(I); g.computeVertexNormals(); GL.push({ geo: g, M, C, fine: true }); }
  // glue in which the others lie up to their backs: a low skin drawn over them, thicker between them, thin and torn at its rim
  for (const [x, z, r, h, sx] of [[N0[0] + .25, N0[2] - .32, 1.45, .25, 1.2], [Bo[0], Bo[2], .95, .30, 1], [2.1, -6.25, 1.0, .24, 1.1], [6.1, -4.3, 1.9, .26, 1.2], [-6.3, -4.6, 1.5, .24, 1.2], [-7.6, 1.2, 1.6, .24, 1.1]]) disc(x, z, u => r * u, 9, 26, (X, Z, q) => H(X, Z) + h * Math.pow(Math.max(0, 1 - q * q / (r * r)), .8) * (1 + .45 * FORM.noise(X * 2.2, 3, Z * 2.2)) - .01, (u, q, X, Z) => { const n = FORM.noise(X * 1.9 + 3, 5, Z * 1.9), k = (1 - sm(.45, 1, u + .35 * n)); return [.24, .20 * k, .42 * k, .40 * k, .120, .088, .060]; }, false);
  const wide = some(GL), LG = FORM.join(GL.map(o => ({ geo: o.geo, col: [1, 1, 1] }))); { let i = 0; for (const o of GL) { LG.attributes.aMat.array.set(o.M, 4 * i); LG.attributes.color.array.set(o.C, 3 * i); i += o.M.length / 4; } }
  const wet = FX.glass(set, { geo: LG, side: THREE.DoubleSide, move: DEEP.SINK, body: '\n#define uMore vec4(m.open, m.sun, 4.0 * m.metal, 0.0)\n' }); wet.polygonOffset = true; wet.polygonOffsetFactor = -1; wet.polygonOffsetUnits = -2; FORM.mesh(set, LG, wet, 'wet', 41);

  // ---------------------------------------------------------------- the traffic
  const N = 270, uTr = { value: new THREE.Vector4() }, B = FX.beads(set, N, { rough: .3, wrap: .4, glow: .7, minPx: .9, uniforms: { uTr }, vhead: FX.FROM, head: 'uniform vec4 uTr;', move: `
    { float s = fract(uTr.x * (0.045 + 0.05 * iAux.z) + iAux.y), k = iAux.w * 255.0; on = step(iAux.z, k < 0.5 ? uTr.y : uTr.z); vec3 a, b, c; vec3 o = (vec3(fract(iPos.x * 7.31), fract(iPos.y * 5.17), fract(iPos.z * 3.77)) - 0.5); vec3 AA = vec3(${A.map(v => v.toFixed(3)).join(',')}), NN = vec3(${N0.map(v => v.toFixed(3)).join(',')});
      if (k < 0.5) { a = iPos.xyz; c = AA + 0.40 * normalize(iPos.xyz - AA + vec3(0.0, 0.3, 0.0)); b = mix(a, c, 0.5) + 0.4 * o; } else if (k < 1.5) { a = AA + 0.41 * normalize(NN - AA + 0.7 * o + vec3(0.0, 0.25, 0.0)); c = NN + 0.18 * normalize(AA - NN + o) + 0.5 * o * vec3(1.0, 0.0, 1.0); b = mix(a, c, 0.5) + vec3(0.0, 0.20, 0.0) + 0.35 * o; } else { a = NN + 0.2 * normalize(o + vec3(0.0, 0.3, 0.0)); c = iPos.xyz; b = mix(a, c, 0.4) + 0.4 * o; }
      P = mix(mix(a, b, s), mix(b, c, s), s) + 0.02 * sin(uT * 3.0 + iPos.yzx * 9.0); r *= smoothstep(0.0, 0.08, s) * (1.0 - smoothstep(0.92, 1.0, s)) * smoothstep(1.0, 1.6, fromSeat(P, 0.0)); on *= step(1.0, fromSeat(P, 0.0)); }` });
  for (let i = 0; i < N; i++) { const k = i % 3, a = 6.28 * R(), r = 1.3 + 2.6 * R(), y = .25 + 1.1 * R(), lil = k === 2 && i % 24 === 2; B.at.iPos.set([(k === 2 ? N0[0] : A[0]) + r * Math.cos(a), y, (k === 2 ? N0[2] : A[2]) + r * Math.sin(a), lil ? .0095 : .0070], 4 * i); const c = lil ? [190, 142, 226] : [[250, 184, 80], [136, 192, 236], [92, 150, 232]][k]; B.at.iCol.set([...c, 60], 4 * i); B.at.iAux.set([255, 255 * R(), 255 * R(), k], 4 * i); } B.sent(); B.name = 'traffic'; B.renderOrder = 45; L.g.add(B);
  const N1 = TRIP.names(L, [['archaeon', [A[0] + .1, A[1] + .44, A[2]], MARK.taken - 7.5, MARK.taken - 1.6], ['second', [N0[0], N0[1] + .42, N0[2]], MARK.passed + 1, MARK.wash + .4], ['both', [Bo[0], Bo[1] + .85, Bo[2]], MARK.passed + 4, MARK.wash + .4]]);
  return Object.assign(set, N1, { params: { trip_at: 0, microbes_slow: 0 }, cam: { default: [0, 0, 3.6, 0, 0, 0] },
    update(S) {
      if (!L.put(S)) return; f.fog(9, .03); const t = S.trip_at, slow = 1 - .82 * S.microbes_slow; uLat.value.y = .0040 * L.k; uShell.value = 1 - sm(MARK.taken - 2.2, MARK.taken - 1.1, t) * (1 - sm(MARK.shed - .95, MARK.shed - .30, t));
      // (before the atom is in, only what comes to the archaeon; the rest of the relay once we have seen what it does)
      uTr.value.set(t, slow * mix(.35, .8, sm(MARK.dock, MARK.drop, t)), slow * sm(MARK.dock, MARK.drop, t), 0); B.visible = L.lw < -4.4 && L.lw > -7.2;
      { const all = L.lw < -4.80; G.setDrawRange(0, all ? Infinity : few); LG.setDrawRange(0, all ? Infinity : wide); }
      for (const e of L.g.children) if (e.name === 'shell') e.visible = uShell.value > .004;
    } });
};
SETS.microbes.world = { unit: 1e-6, at: WORLD.SITE, when: [[0, MARK.fly, 0, 0], [MARK.seep - .5, 1e4, .4, 0]], lw: [-3.5, -3.9, -6.84, -7.08] };
