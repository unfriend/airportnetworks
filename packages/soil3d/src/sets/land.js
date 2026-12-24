// The country round the trial, true to size: the plain with its fields, a line of trees, a few roofs, the double peak of Mount Tsukuba (877 m, some 20 km off), the sand and the sea behind it that the
// wild grass stands on. Unit: a metre, round the field's own origin. The plain is a disc of rings laid round the eye, so there is always enough of it near you; what is on it is painted by its place.
SETS.land = function (K) {
  const { THREE } = K, set = K.newSet('land'), f = FX.of(set), L = TRIP.level(set, SETS.land.world), R = FORM.rng(3), { PIT, DUNE } = WORLD, uEye = { value: new THREE.Vector4() }, uSea = { value: new THREE.Vector4(DUNE[0], DUNE[2], 330, 0) };
  // ---- the plain
  const NR = 46, NS = 80, P = [], I = []; for (let i = 0; i <= NR; i++) for (let j = 0; j < NS; j++) { const a = j / NS * 6.28318; P.push(Math.cos(a), i ? .25 * Math.pow(1.315, i - 1) : 0, Math.sin(a)); if (i < NR) { const p = i * NS + j, q = i * NS + (j + 1) % NS; I.push(p, q, p + NS, q, q + NS, p + NS); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((v, i) => (i % 3 === 1 ? 1 : 0)), 3)); g.setIndex(I);
  const uCut = { value: 0 }, HEAD = `uniform float uCut; uniform vec4 uEye, uSea; varying highp vec3 vW;
float hs(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }`;
  FORM.mesh(set, g, FX.solid(set, { geo: g, rough: .95, soft: true, earth: { tile: 0, bump: .5, min: -7, max: -1 }, uniforms: { uEye, uSea, uCut }, head: HEAD,
    move: 'float rr = p.y * max(uEye.y, 0.05); p = vec3(uEye.x + p.x * rr, -0.006, uEye.z + p.z * rr); vW = p;',
    fhead: `
// the fields: strips between lanes, each its own crop
vec4 fields(vec2 p) { float a = 0.20, c = cos(a), s = sin(a); p = mat2(c, s, -s, c) * p; vec2 z = vec2(74.0, 128.0), i = floor(p / z), q = fract(p / z); i.y += 0.0; vec2 e = min(q, 1.0 - q) * z; float edge = smoothstep(1.0, 2.6, min(e.x, e.y)), h = hs(i + 3.1), k = hs(i + 9.7);
  vec3 col = h < 0.34 ? vec3(0.070, 0.105, 0.030) : h < 0.55 ? vec3(0.105, 0.130, 0.042) : h < 0.72 ? vec3(0.115, 0.078, 0.048) : h < 0.88 ? vec3(0.048, 0.080, 0.028) : vec3(0.170, 0.145, 0.062);
  float row = (0.5 + 0.5 * sin((k < 0.5 ? p.x : p.y) * 6.28 / (0.7 + k))), px = length(fwidth(p)); col *= 1.0 - 0.32 * row * (1.0 - smoothstep(0.2, 0.9, px)); col *= 0.86 + 0.28 * hs(floor(p / 9.0));
  return vec4(mix(vec3(0.105, 0.100, 0.052), col, edge), h); }`,
    body: `
  vec2 w = vW.xz; { float in1 = (1.0 - uSea.w) * step(${PIT[0].toFixed(2)}, w.x) * step(w.x, ${PIT[1].toFixed(2)}) * step(0.0, w.y) * step(w.y, ${PIT[3].toFixed(2)}); fxCov *= 1.0 - in1; fxCov *= 1.0 - uCut * step(length(w - uSea.xy), 318.0); }
  vec4 fi = fields(w); vec3 own = vec3(0.120, 0.080, 0.050);   // (the trial's own ground: bare earth between the plots and round them)
  { vec2 r = vec2(abs(w.x - 1.625) , -w.y); float px = mod(w.x + 1.625 + 7.5, 7.5), pz = mod(r.y, 5.0), in2 = step(r.x, 11.0) * step(0.0, r.y) * step(r.y, 19.5) * (smoothstep(-0.05, 0.12, px) * (1.0 - smoothstep(2.88, 3.05, px)) + smoothstep(3.45, 3.62, px) * (1.0 - smoothstep(6.38, 6.55, px))) * smoothstep(0.0, 0.15, pz) * (1.0 - smoothstep(3.9, 4.1, pz)); own *= 1.0 - 0.58 * in2; }   // (in the plants' shade)
  vec2 t = abs(w - vec2(1.625, -9.0)) - vec2(12.6, 12.0); float trial = 1.0 - smoothstep(0.0, 1.2, max(t.x, t.y)); vec2 d2 = w - uSea.xy; float dune = length(d2 * vec2(0.55, 1.0) + 60.0 * vec2(sin(w.y * 0.011), sin(w.x * 0.009))), sand = 1.0 - smoothstep(uSea.z * 0.8, uSea.z * 1.25, dune), shore = d2.y + 210.0 + 40.0 * sin(w.x * 0.006), sea = smoothstep(6.0, -6.0, shore);
  vec3 base = mix(mix(fi.rgb, own, trial), vec3(0.255, 0.205, 0.130), sand);
  m.col = base * (m.col / max(vCol.rgb, vec3(1e-3))); m.rough = mix(0.95, 0.9, sand);
  if (sea > 0.0) { m.col = mix(m.col, vec3(0.020, 0.060, 0.070), sea); m.rough = mix(m.rough, 0.22, sea); m.n = normalize(mix(m.n, uUp, 0.7 * sea)); m.open = mix(m.open, 1.0, sea); }` }), 'plain', 2);
  // ---- trees: a trunk and crowns of leaf masses, three kinds; a wood on the left, a hedge line, single ones
  const leaf = (x, y, z) => { const n = FORM.fbm(x * 1.7, y * 1.7, z * 1.7, 3), k = .72 + .5 * n + .16 * y / 6; return [.060 * k, .105 * k, .030 * k]; };
  const tree = seed => { const r = FORM.rng(seed), parts = [{ geo: FORM.tube([[0, -.2, 0], [.1, 2, .05], [.05, 5, 0]], u => .22 * (1 - .6 * u), { sides: 6, caps: false }), col: [.09, .065, .045], mat: [.95, 0, .7, 1] }];
    for (let i = 0; i < 4; i++) { const a = 6.28 * i / 4 + r(), h = 3.4 + 5.2 * r(), q = i ? (1.9 * (1 - (h - 3) / 9)) : 0; parts.push({ geo: FORM.stone({ detail: 1, seed: seed * 7 + i, lump: .55, fine: .9, squash: [2.2 + .7 * r(), 1.7 + .5 * r(), 2.2 + .7 * r()] }), at: [q * Math.cos(a), i ? h : 8.6, q * Math.sin(a)], col: leaf, mat: [.9, 0, .85, 1] }); } return FORM.join(parts); };
  const put = [[], [], []], stand = (x, z, s) => put[Math.floor(3 * R())].push({ p: [x, 0, z], s, q: [0, Math.sin(3 * R()), 0, 1].map((v, i, a) => v / Math.hypot(a[1], 1)), c: [.86 + .2 * R(), .88 + .12 * R(), .8 + .2 * R()].map(v => Math.min(1, v)) });
  for (let i = 0; i < 32; i++) stand(-150 + 190 * R() - 40, -165 - 46 * R(), .8 + .5 * R()); for (let i = 0; i < 16; i++) stand(70 + 16 * i + 9 * R(), -210 - 24 * R() - 5 * i, .7 + .5 * R()); for (let i = 0; i < 18; i++) { const a = 6.28 * R(), q = 260 + 700 * R(); stand(q * Math.cos(a), q * Math.sin(a) - 60, .8 + .6 * R()); }
  put.forEach((l, i) => { const t = tree(11 + i), G = FORM.copies(t, l); FORM.mesh(set, G, FX.solid(set, { geo: G, wrap: .5, grain: { tile: 3, scale: .33, bump: 1.6, col: .9 } }), 'tree' + i, 1); });
  // ---- a few farm roofs under the trees
  const house = []; for (let i = 0; i < 5; i++) { const x = [-96, -66, -34, 58, 92][i] + 6 * R(), z = -172 - 14 * R(), w = 4.5 + 2.5 * R(), d = 3.6 + 1.6 * R(), h = 2.7 + .6 * R(), c = [[.30, .26, .20], [.20, .15, .10], [.34, .32, .28]][i % 3]; const B = new THREE.BoxGeometry(2 * w, h, 2 * d); B.translate(x, h / 2, z); house.push({ geo: B, col: c, mat: [.8, 0, 1, 1] });
    const T = new THREE.BufferGeometry(), e = .7, y0 = h - .1, y1 = h + 3.2, X = [x - w - e, x + w + e], Z = [z - d - e, z + d + e]; T.setAttribute('position', new THREE.Float32BufferAttribute([X[0], y0, Z[1], X[1], y0, Z[1], X[1], y1, z, X[0], y1, z, X[0], y0, Z[0], X[1], y0, Z[0], X[1], y1, z, X[0], y1, z, X[0], y0, Z[1], X[0], y1, z, X[0], y0, Z[0], X[1], y0, Z[1], X[1], y1, z, X[1], y0, Z[0]], 3)); T.setIndex([0, 1, 2, 0, 2, 3, 5, 4, 7, 5, 7, 6, 8, 9, 10, 11, 13, 12]); T.computeVertexNormals(); house.push({ geo: T, col: [.085, .095, .11], mat: [.45, .1, 1, 1] }); }
  const H = FORM.join(house); FORM.mesh(set, H, FX.solid(set, { geo: H, side: THREE.DoubleSide }), 'roofs', 1);
  // ---- the hills: ridges far off; Tsukuba's two peaks to the left
  const ridge = (d, az0, az1, h, n) => FORM.grid(n, 5, (u, v) => { const a = (az0 + (az1 - az0) * u) * WORLD.D, e = Math.max(0, h(az0 + (az1 - az0) * u)) * (1 - v) , r = d * (1 + .06 * (1 - v)); return [r * Math.sin(a), e * (1 + .08 * FORM.noise(u * 60, v * 4, 1) * v), -r * Math.cos(a)]; }, true);
  const TS = 8.2 - WORLD.HEADING, bump = (x, c, w) => Math.exp(-(x - c) * (x - c) / (w * w)), hills = [{ geo: ridge(19600, TS - 24, TS + 24, a => 877 * bump(a, TS, 1.7) + 850 * bump(a, TS - 1.8, 1.4) + 420 * bump(a, TS, 5.5) + 330 * bump(a, TS + 8, 6) + 240 * bump(a, TS - 10, 6) + 60 * FORM.fbm(a * 1.3, 0, 3, 3), 120), col: [.050, .075, .050] },
    { geo: ridge(15000, -95, 95, a => 60 + 90 * FORM.fbm(a * .12, 5, 1, 4) + 60 * bump(a, 30, 20), 160), col: [.055, .078, .045] }];
  const Hi = FORM.join(hills); FORM.mesh(set, Hi, FX.solid(set, { geo: Hi, rough: .95, side: THREE.DoubleSide }), 'hills', 1);
  const E = [0, 0, 0];
  return Object.assign(set, { params: { trip_at: 0, sky_rain: 0 }, anchors: { origin: [0, 0, 0] }, labels: [], cam: { default: [0, 0, 3.6, 0, 0, 0] },
    update(S) { if (!L.put(S)) return; L.eye(E); if (E[1] < -.012) { L.g.visible = false; return; }   // (in the ground: nothing of it shows over the edge)
      uEye.value.set(E[0], Math.max(.15, E[1]), E[2], 0); uSea.value.w = FORM.sm(2.3, 3.3, L.w); uCut.value = S.dunes_a > 0 ? 1 : 0; f.fog(150 / L.w, L.w / (13000 - 9500 * (S.sky_rain || 0))); } });
};
SETS.land.world = { unit: 1, at: [0, 0, 0], both: false, lw: [9, 9, -1.9, -2.35] };
