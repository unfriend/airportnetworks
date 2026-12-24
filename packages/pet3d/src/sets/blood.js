// In the blood: a small vessel cut open along its length, the red cells tumbling through it, and among them the sugar that carries a light. One unit is about
// ten micrometres; the sugar is drawn very much larger than it is. blood_dose: how much of the sugar has come (0 to 1).
SETS.blood = function (K) {
  const { clamp } = K, set = K.newSet('blood'), G = set.group, r = K.rng(4), HI = LK.hi(); set.uHz = { value: new THREE.Vector4(3.6, .28, .75, 0) }; set.uEdge = { value: new THREE.Vector3(2.4, 4.4, .97) }; set.lens = 1; set.uMood = { value: new THREE.Vector2(.95, .8) };
  const L = 9.6, R = 1.18;
  // ---- the wall: flat cells side by side, each with its nucleus pushing in; seen from the side that is cut away
  const nu = HI ? 260 : 130, nv = HI ? 90 : 46, p = [], nn = [], c = [], ix = [], cell = (u, v) => { const row = Math.floor(v * 7), a = v * 7 - row, x = u * 9 + row * .5 + .10 * Math.sin(v * 50 + u * 20), f = x - Math.floor(x), k = Math.floor(x), e = Math.min(f, 1 - f, a * .55, (1 - a) * .55), h = Math.hypot((f - .5) * 2.6, (a - .5) * 1.5); return { edge: clamp(e / .09, 0, 1), nuc: Math.exp(-h * h * 9), id: (k * 7 + row * 13) % 5 }; };
  const pt = (u, v) => { const q = cell(u, v), t = .98 + v * (Math.PI * 2 - 1.86), d = R * (1 + .035 * Math.sin(u * 7 + 1)) - .055 * q.nuc - .018 * q.edge; return [(u - .5) * L, d * Math.sin(t) * 1.0, d * Math.cos(t) * 1.0]; };
  const cA = LK.rgb('#b5525a'), cB = LK.rgb('#c96a66'), cN = LK.rgb('#7d3a5c');
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const u = i / nu, v = j / nv, a = pt(u, v), b = pt(u + 1e-3, v), d = pt(u, v + 1e-3), e1 = b.map((x, k) => x - a[k]), e2 = d.map((x, k) => x - a[k]), n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]], l = Math.hypot(...n) || 1, s = (n[1] * -a[1] + n[2] * -a[2]) > 0 ? 1 : -1, q = cell(u, v); p.push(...a); nn.push(...n.map(x => x / l * s)); const w = q.id / 5; for (let k = 0; k < 3; k++) c.push((cA[k] * (1 - w) + cB[k] * w) * (1 - q.nuc * .55) * (.35 + .65 * q.edge) + cN[k] * q.nuc * .55); if (i && j) { const o = i * (nv + 1) + j; ix.push(o, o - 1, o - nv - 2, o, o - nv - 2, o - nv - 1); } }
  const wall = LK.copyGeo({ p, n: nn, c, i: ix }, { iP: new Float32Array([0, 0, 0]), iD: new Float32Array([0, 0, 1]), iS: new Float32Array([1, 1]), iL: new Float32Array([.62, .75]) }); LK.show(set, new THREE.Mesh(wall), LK.copies(set, { side: THREE.DoubleSide, grain: .4 })).name = 'wall';
  // ---- the red cells: the measured outline (Evans and Fung 1972), 7.8 micrometres across
  const rows = [], PER = 11, N = 6 * PER, D = .78, z = q => D * Math.sqrt(Math.max(0, 1 - 4 * q * q)) * (.0518 + 2.0026 * q * q - 4.491 * q * q * q * q), m = HI ? 22 : 11; for (let i = 0; i <= m; i++) { const q = .5 * Math.sin(i / m * Math.PI / 2); rows.push([Math.max(1e-4, q * D), -z(q)]); } for (let i = m - 1; i >= 0; i--) { const q = .5 * Math.sin(i / m * Math.PI / 2); rows.push([Math.max(1e-4, q * D), z(q)]); }
  const iP = new Float32Array(3 * N), iD = new Float32Array(3 * N), iS = new Float32Array(2 * N).fill(1), iL = new Float32Array(2 * N), W = []; for (let i = 0; i < N; i++) { const k = i % 6, a = k * 1.2566 + .35, d = k === 5 ? .06 : .73; W.push([(Math.floor(i / 6) + (k * .38) % 1 + .12 * r()) / PER, d, a, r() * 6.283, r(), .5 + r()]); iS[2 * i] = iS[2 * i + 1] = .93 + .14 * r(); iL[2 * i] = .82; iL[2 * i + 1] = .92; }
  const g = LK.copyGeo(LK.turned(rows, HI ? 44 : 24, '#a8160f'), { iP, iD, iS, iL }); for (const k of ['iP', 'iD']) g.attributes[k].setUsage(THREE.DynamicDrawUsage); LK.show(set, new THREE.Mesh(g), LK.copies(set, { grain: .16 })).name = 'red cells';
  // ---- the sugar with its light
  const M = HI ? 210 : 130, S = LK.glows(set, { n: M, size: .115, col: '#ff9d2b', min: 3, core: 1.1, name: 'sugar' }), Q = []; for (let i = 0; i < M; i++) Q.push([r(), Math.sqrt(r()) * 1.02, r() * 6.283, r() * 6.283, r()]);
  const st = { d: 0 };
  return Object.assign(set, {
    params: { blood_a: 0, blood_dose: 0 },
    update(P, t) {
      for (let i = 0; i < N; i++) { const w = W[i], v = .042, x = ((w[0] + t * v) % 1 + 1) % 1, a = w[2] + .10 * Math.sin(t * .3 + w[3]), d = w[1] + .04 * Math.sin(t * .5 * w[5] + w[3]); iP[3 * i] = (x - .5) * L; iP[3 * i + 1] = d * Math.sin(a); iP[3 * i + 2] = d * Math.cos(a) - .12; const s = t * (.12 + .16 * w[4]) + w[3], u = w[3] * 3 + .3 * Math.sin(t * .2 + w[3]); iD[3 * i] = .75 * Math.cos(s) + .5; iD[3 * i + 1] = Math.sin(s) * Math.cos(u); iD[3 * i + 2] = Math.sin(s) * Math.sin(u); } g.attributes.iP.needsUpdate = g.attributes.iD.needsUpdate = true;
      const dose = clamp(P.blood_dose, 0, 1); for (let i = 0; i < M; i++) { const w = Q[i], x = ((w[0] + t * .055 * (1.2 - .4 * w[1] * w[1])) % 1 + 1) % 1, a = w[2] + .22 * Math.sin(t * .7 + w[3]), d = w[1] + .05 * Math.sin(t * 1.1 + w[3] * 2), e = clamp((dose * 1.25 - x) * 9, 0, 1) * Math.min(1, x * 12, (1 - x) * 12); S.put(i, (x - .5) * L, d * Math.sin(a) + .02 * Math.sin(t * 2.3 + w[3]), d * Math.cos(a) - .08, e * (.55 + .45 * Math.sin(t * 3 + w[3] * 5) ** 2) * 1.5, .7 + .6 * w[4]); } S.done();
    },
    anchors: { sugar: [.2, .2, .7], cell: [-.6, .3, .5], wall: [0, -1.05, 0] },
    cam: { default: [14, 9, 3.4, 0, 0, 0], along: [62, 7, 3.0, .4, 0, 0], close: [6, 3, 1.9, .2, -.35, 0] },
    controls: [{ key: 'view', label: 'View', options: [['default', 'From the side'], ['along', 'Along it'], ['close', 'Closer']] }],
    explore() { return { blood_dose: 1 }; },
  });
};
