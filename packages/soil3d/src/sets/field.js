// The wheat: the trial's 24 plots, 12 rows each, true in height and spacing. Unit: a metre. What is drawn where is chosen on this side of the card from the width of the view: near you whole plants (stems,
// leaves, ears), further off half a metre of a row as one thing, and under both a dark ridge that closes the row. All of them grow and move in the wind by the same few lines (GROW), so they agree.
//   field_day    1 to 70: height, ears and colour follow the trial's five dates (sets/data.js, TRIAL; the height is ours after the growth stages, the green is the data's leaf green)
//   field_fed    0 to 1: the feed on the ground of the plots that get it (sixteen of them);  field_marks 0 to 1: the pegs and tapes of the plots
//   FIELD.sway(t, wind, H, up, out)   how far the wind pushes our plant at a height (up: a share of its own, H), for the atom in its ear (sets/atom.js): the shader's own lines (GROW)
const FIELD = {
  wind: S => .40 + .55 * (S.sky_rain || 0),
  sway(t, wind, H, up, o) { const [x, , z] = WORLD.PLANT, g = Math.sin(.55 * x + .38 * z - 1.7 * t) * .6 + Math.sin(1.9 * x - 1.1 * z - 2.9 * t) * .25 + .35, tr = Math.sin(7 * t + 20 + 9 * x) * .12, b = wind * (g + tr) * up * up * H; o[0] = .10 * b; o[1] = -.018 * b; o[2] = -.04 * b; return o; },
};
SETS.field = function (K) {
  const { THREE } = K, set = K.newSet('field'), f = FX.of(set), L = TRIP.level(set, SETS.field.world), { PLOTS, PW, PL, ROW } = WORLD, NP = PLOTS.length, R = FORM.rng(9), sm = FORM.sm;
  const uPlot = { value: Array.from({ length: NP }, () => new THREE.Vector4(.1, .2, .05, .4)) }, uDay = { value: new THREE.Vector4(0, 0, 0, 0) };   // (a plot's leaf colour and height; ears out, ripe, the wind, how wide the view is)
  const VHEAD = 'attribute vec4 aMore;' + FX.FROM, HEAD = `varying vec3 vK; varying vec4 vPlot; uniform vec4 uPlot[${NP}]; uniform vec4 uDay;`;
  // aMore: how high on the plant (0 to 1, of the crop's height), what it is (0 stem and leaf, 1 ear, 2 awn), across (-1 to 1: the leaf's own middle rib), a chance number
  const GROW = `
    { int pi = int(floor(tint.a * 255.0 + 0.5)); vPlot = uPlot[min(pi, ${NP - 1})]; tint = vec4(tint.rgb, 1.0); float H = vPlot.w * at.w, ear = step(0.5, aMore.y), up = p.y;
      if (ear > 0.5) { float k = uDay.x; p.xz *= k; up = 0.86 + (up - 0.86) * k; } p.y = up * H; p.xz *= 0.45 + 0.55 * vPlot.w; at.w = 1.0; p.y *= smoothstep(1.05, 1.55, fromSeat(at.xyz + fxTurn(q, vec3(p.x, 0.0, p.z)), H));
      vec3 w0 = at.xyz; float t = uT, g = sin(0.55 * w0.x + 0.38 * w0.z - 1.7 * t) * 0.6 + sin(1.9 * w0.x - 1.1 * w0.z - 2.9 * t) * 0.25 + 0.35, tr = sin(7.0 * t + 40.0 * aMore.w + 9.0 * w0.x) * 0.12;
      float b = uDay.z * (g + tr) * up * up; vec3 push = vec3(0.10, -0.018, -0.04) * b * H; vec4 qi = vec4(-q.xyz, q.w); p += fxTurn(qi, push);
      vK = vec3(aMore.y, up, aMore.z); }`;
  const BODY = `
    { vec3 leaf = vPlot.rgb, ripe = vec3(0.39, 0.31, 0.14); float dry = clamp((1.0 - vK.y) * 1.5 - 0.75, 0.0, 1.0); m.col *= mix(leaf, leaf * vec3(1.35, 1.2, 0.9), 0.55 * dry * step(-0.5, vK.x));
      if (vK.x > 0.5) m.col = mix(vec3(0.20, 0.235, 0.075), ripe, uDay.y) * (vCol.rgb / max(vCol.g, 1e-3)); else m.col *= 1.0 + 0.35 * smoothstep(0.35, 0.0, abs(vK.z)); m.open *= mix(0.30, 1.0, smoothstep(0.0, 0.75, vK.y)); m.sun *= mix(0.35, 1.0, smoothstep(0.1, 0.8, vK.y)); }`;
  const mat = (geo, more = {}) => FX.solid(set, Object.assign({ geo, rough: .46, thin: .55, wrap: .25, side: THREE.DoubleSide, uniforms: { uPlot, uDay }, vhead: VHEAD, head: HEAD, move: GROW, body: BODY }, more));
  // ---- a plant: y is a share of the crop's height
  function leaf(base, len, ang, droop, wide, n, k, seed) {
    const P = [], A = [], I = [], ca = Math.cos(ang), sa = Math.sin(ang);
    for (let i = 0; i <= n; i++) { const u = i / n, out = len * (Math.sin(u * 1.25) * .9) * droop, y = base + len * (u * (1 - .35 * droop) - droop * .95 * u * u * u), w = wide * Math.sin(Math.PI * Math.min(1, .12 + .88 * u) * .98) * (1 - .35 * u), tw = .5 + 1.1 * u; for (const s of [-1, 1]) { P.push(ca * out - sa * s * w * Math.cos(tw), y + s * w * .35 * Math.sin(tw), sa * out + ca * s * w * Math.cos(tw)); A.push(Math.min(1, y), 0, s, seed); } if (i) { const q = 2 * i; I.push(q - 2, q - 1, q, q - 1, q + 1, q); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return { geo: g, A, col: [k, k, k] };
  }
  const withA = (geo, f2) => { const p = geo.attributes.position.array, A = []; for (let i = 0; i < p.length; i += 3) A.push(...f2(p[i], p[i + 1], p[i + 2])); return A; };
  function put(parts) { const g = FORM.join(parts.map(p => ({ geo: p.geo, col: p.col, mat: p.mat || [.46, 0, 1, 1] }))), A = new Float32Array(parts.reduce((s, p) => s + p.A.length, 0)); let i = 0; for (const p of parts) { A.set(p.A, i); i += p.A.length; } g.setAttribute('aMore', new THREE.BufferAttribute(A, 4)); g.deleteAttribute('aMat'); return g; }
  function plant(seed, stems, full, own) {
    const r = FORM.rng(seed), parts = [];
    for (let s = 0; s < stems; s++) {
      const a = 6.28 * r(), q = .028 * Math.sqrt(r()), st0 = own && !s, x = st0 ? 0 : q * Math.cos(a), z = st0 ? 0 : q * Math.sin(a), lx = st0 ? 0 : .05 * (r() - .5), lz = st0 ? 0 : .05 * (r() - .5), top = st0 ? .86 : .84 + .1 * r(), sd = st0 ? .5 : r(), at = y => [x + lx * y * y, y, z + lz * y * y], st = [];
      const ns = full ? 4 : 2; for (let i = 0; i <= ns; i++) st.push(at(top * i / ns)); const T = FORM.tube(st, .0019, { sides: full ? 4 : 3, caps: false }); parts.push({ geo: T, A: withA(T, (X, y) => [y, 0, .9, sd]), col: [.95, 1, .8] });
      const n = full ? 4 : 2; for (let i = 0; i < n; i++) { const h = full ? .12 + .19 * i : .25 + .3 * i, l = leaf(h, .30 + .10 * r() - .02 * i, a + 2.4 * i + r(), .45 + .55 * r() - .1 * i, .0062, full ? 5 : 3, .8 + .35 * r(), sd); const p = l.geo.attributes.position, o = at(h); for (let k = 0; k < p.count; k++) { p.setX(k, p.getX(k) + o[0]); p.setZ(k, p.getZ(k) + o[2]); } parts.push(l); }
      // the ear: spikelets in two rows, awns
      const e0 = at(top), eH = .088, E = FORM.tube((full ? [0, .2, .4, .6, .8, 1] : [0, .3, .7, 1]).map((u, i) => [e0[0] + .012 * u * lx * 20, .86 + eH * u + (top - .86), e0[2]]), (u, i, ph) => .0062 * Math.sin(Math.PI * (.14 + .8 * u)) * (1 + (full ? .22 * Math.sin(u * 44) * Math.cos(ph) : 0)), { sides: full ? 5 : 3, caps: false }); parts.push({ geo: E, A: withA(E, (X, y) => [y, 1, .9, sd]), col: [1, 1, 1] });
      if (full) for (let k = 0; k < 7; k++) { const u = .15 + .8 * k / 7, sd2 = k % 2 ? 1 : -1, b = [e0[0] + sd2 * .004, top + eH * u, e0[2]], P = [b[0], b[1], b[2] - .0004, b[0], b[1], b[2] + .0004, b[0] + sd2 * (.012 + .008 * r()), b[1] + .075, b[2] + .02 * (r() - .5)], g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex([0, 1, 2]); g.computeVertexNormals(); parts.push({ geo: g, A: [b[1], 2, 0, sd, b[1], 2, 0, sd, 1, 2, 0, sd], col: [1, 1, .9] }); }
    } return put(parts);
  }
  // half a metre of a row, seen from further off: a closed body of leaf points, and leaves and ears standing out of it
  function strip(seed) { const r = FORM.rng(seed), parts = [sheet(r, -1, 4, .25, .50, .30), sheet(r, 1, 4, .25, .50, .30)];
    for (let i = 0; i < 9; i++) { const z = (i + r()) / 9 * .5 - .25, x = .04 * (r() - .5), a = 6.28 * r(), l = leaf(.28 + .38 * r(), .30 + .10 * r(), a, .40 + .45 * r(), .0075, 3, .8 + .4 * r(), r()), p = l.geo.attributes.position; for (let k = 0; k < p.count; k++) { p.setX(k, p.getX(k) + x); p.setZ(k, p.getZ(k) + z); } parts.push(l); if (i % 3 === 1) { const E = FORM.tube([[x, .80, z], [x + .004, .92, z], [x + .01, .985, z]], u => .009 * (1 - .6 * u), { sides: 3, caps: false }); parts.push({ geo: E, A: withA(E, (X, y) => [y, 1, .9, .5]), col: [1, 1, 1] }); } }
    return put(parts); }
  // a sheet of n leaf points along half a length of row, leaning to one side (s), lowest and more than that high
  function sheet(r, s, n, half, low, more) { const P = [], N = [], A = [], I = [], w = half / n * 1.45; for (let i = 0; i < n; i++) { const z = -half + 2 * half * (i + .5 + .5 * (r() - .5)) / n, h = low + more * r(), l = s * (.05 + .05 * r()), k = P.length / 3, sd = r(); P.push(s * .02, .02, z - w, s * .02, .02, z + w, l, h, z + w * (r() - .5)); for (let j = 0; j < 3; j++) { N.push((s * .5 + .1) / .95, .8 / .95, 0); A.push(j === 2 ? h : .05, 0, .8, sd); } I.push(k, k + 1, k + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); return { geo: g, A, col: [.92, .92, .92] }; }
  // a whole metre of a row from far off: three sheets of leaf points, leaning apart
  function teeth(seed) { const r = FORM.rng(seed), parts = [-1, 0, 1].map(q => sheet(r, q, 6, .5, .62, .34));
    const E = []; for (let i = 0; i < 3; i++) { const z = -.5 + (i + r()) / 3, x = .05 * (r() - .5), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([x, .82, z - .03, x, .82, z + .03, x + .01, .99, z], 3)); g.setIndex([0, 1, 2]); g.computeVertexNormals(); E.push({ geo: g, A: [.86, 1, .9, .5, .86, 1, .9, .5, .96, 1, .9, .5], col: [1, 1, 1] }); } return put(parts.concat(E)); }
  // ---- the rows, in pieces of half a metre
  const SEG = []; for (const p of PLOTS) for (let i = 0; i < Math.round(PW / ROW); i++) for (let j = 0; j < Math.round(PL / .5); j++) SEG.push({ x: p.x0 + ROW * (i + .5), z: p.z1 - .5 * (j + .5), p: p.i }); const NG = SEG.length, turn = Array.from({ length: 64 }, () => { const a = 3.14159 * R(); return [Math.sin(a), Math.cos(a)]; }), jit = Array.from({ length: 512 }, () => R());
  const CAP = [[plant(21, 3, true), 72, 8], [plant(22, 3, false), 176, 8], [strip(23), 240, 1], [teeth(24), 2304, 1]].map(([g, n, per], i) => { const G = FX.inst(g, n); FORM.mesh(set, G, mat(G, i > 1 ? { thin: .30, keep: true, move: GROW.replace('p.xz *= 0.45', 'p.x *= 0.45') } : i ? {} : { near: 1 }), ['near', 'plants', 'rows', 'far'][i], i); return { G, n, per, P: G.attributes.iPos, Q: G.attributes.iQuat, C: G.attributes.iTint, k: 0 }; });
  // our plant: its first stem stands straight at WORLD.PLANT, so that its ear is where the atom goes (WORLD.EAR)
  const OW = FORM.copies(plant(77, 4, true, true), [{ p: WORLD.PLANT, s: 1, w: WORLD.plot(0, 1, 0).i / 255 }]); FORM.mesh(set, OW, mat(OW, { near: 1 }), 'ours', 0);
  // ---- the feed on the ground, and the pegs and tapes
  const fed = PLOTS.filter(p => p.fert > 0), uFed = { value: 0 }, gr = []; for (const p of fed) for (let i = 0; i < 110; i++) gr.push({ p: [p.x0 + PW * R(), .004, p.z0 + PL * R()], s: .0035, c: p.fert === 2 ? [.98, .98, 1] : [1, .98, .93], w: R() }); const GG = FORM.copies(new THREE.OctahedronGeometry(1.1, 0), gr); FORM.mesh(set, GG, FX.solid(set, { geo: GG, rough: .4, col: '#f2efe6', uniforms: { uFed }, head: 'uniform float uFed;', move: 'on = step(tint.a, uFed); tint.a = 1.0; { float far = length(at.xyz - fxEye()); at.w *= 1.0 + 0.12 * far; }' }), 'feed', 5);
  const uMk = { value: 0 }, pk = []; for (const p of PLOTS) for (const [x, z] of [[p.x0, p.z0], [p.x1, p.z0], [p.x0, p.z1], [p.x1, p.z1]]) pk.push({ geo: FORM.tube([[x, -.02, z], [x, 1.12, z]], .012, { sides: 5 }), col: [.75, .72, .64], mat: [.7, 0, 1, 1] }); const PK = FORM.join(pk); FORM.mesh(set, PK, FX.solid(set, { geo: PK, uniforms: { uMk }, head: 'uniform float uMk;', move: 'p.y = mix(-0.03, p.y, uMk);' }), 'pegs', 5);
  const tp = []; for (const p of PLOTS) for (const [a, b] of [[[p.x0, p.z0], [p.x1, p.z0]], [[p.x1, p.z0], [p.x1, p.z1]], [[p.x1, p.z1], [p.x0, p.z1]], [[p.x0, p.z1], [p.x0, p.z0]]]) tp.push([a, b, p]);
  const TP = FORM.join(tp.map(([a, b, p]) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([a[0], 1.02, a[1], b[0], 1.02, b[1], a[0], 1.06, a[1], b[0], 1.06, b[1]], 3)); g.setIndex([0, 1, 2, 1, 3, 2]); g.computeVertexNormals(); return { geo: g, col: p.line ? [.55, .60, .66] : [.80, .55, .14], mat: [.6, 0, 1, 1] }; })); FORM.mesh(set, TP, FX.solid(set, { geo: TP, side: THREE.DoubleSide, uniforms: { uMk }, head: 'uniform float uMk;', move: 'p.y = mix(-0.03, p.y, uMk);' }), 'tapes', 5);
  // ---- which piece is drawn how: by how big a plant stands in the eye, the nearest first, never more than there is room for. In the ground only the first rows over its edge are there
  const eye = [0, 0, 0], was = [1e9, 0, 0, 0], fwd = new Float64Array(3), Z1 = [0, 0, -1], FAR = [1.45, 4.2, 12], BIN = .1, many = [new Uint16Array(200), new Uint16Array(200)], dist = new Float32Array(NG), ahead = new Uint8Array(NG); let day = -1;
  function choose(w) {
    for (const c of CAP) c.k = 0; many[0].fill(0); many[1].fill(0); TRIP.back(TRIP.last.q, Z1, fwd); const low = eye[1] < -.012;
    for (let s = 0; s < NG; s++) { const g = SEG[s], dx = g.x - eye[0], dz = g.z - eye[2], d = dist[s] = Math.hypot(dx, dz, eye[1] - .4), z = dx * fwd[0] + dz * fwd[2], a = ahead[s] = z > .45 * d - .25 ? 1 : 0, b = d / BIN | 0; if (b < 200) many[a ? 0 : 1][b]++; }
    // (how far each kind reaches: its own distance, or where its pieces run out)
    let n = 0, b = 0, r0 = FAR[0], r1 = FAR[1], r2 = FAR[2]; const c0 = CAP[0].n / 8, c1 = CAP[1].n / 8, c2 = CAP[2].n;
    for (; b * BIN < r0; b++) { n += many[0][b]; if (n > c0) { r0 = b * BIN; break; } } n = 0; for (b = r0 / BIN + .5 | 0; b * BIN < r1; b++) { n += many[0][b]; if (n > c1) { r1 = b * BIN; break; } }
    n = 0; for (b = 0; b * BIN < r1 && b < 200; b++) n += many[1][b]; for (b = r1 / BIN + .5 | 0; b * BIN < r2; b++) { n += many[0][b] + many[1][b]; if (n > c2) { r2 = b * BIN; break; } }
    for (let s = 0; s < NG; s++) {
      const g = SEG[s], d = dist[s]; if (low && d > 1.5) { g.l = -1; continue; } let l = d < r0 ? 0 : d < r1 ? 1 : d < r2 ? 2 : 3; if (l < 2 && !ahead[s]) l = 2; if (l < 3 && CAP[l].k + CAP[l].per > CAP[l].n) l = 3;
      if (l === 3 && (s & 1) && SEG[s - 1].l === 3) { g.l = 3; continue; } g.l = l;   // (far off one piece stands for a whole metre)
      const c = CAP[l], P = c.P.array, Q = c.Q.array, C = c.C.array; for (let j = 0; j < c.per; j++) { const k = c.k++, h = (s * 17 + j * 31) & 511, t = turn[(s * 7 + j * 13) & 63], one = c.per === 1; P[4 * k] = g.x + (one ? 0 : .03 * (jit[h] - .5)); P[4 * k + 1] = 0; P[4 * k + 2] = g.z + (one ? 0 : .0625 * (j - 3.5) + .03 * (jit[(h + 99) & 511] - .5)); P[4 * k + 3] = one ? .95 + .08 * jit[h] : .86 + .2 * jit[(h + 200) & 511]; Q[4 * k + 1] = one ? (jit[h] > .5 ? 1 : 0) : t[0]; Q[4 * k + 3] = one ? (jit[h] > .5 ? 0 : 1) : t[1]; C[4 * k + 3] = g.p; if (l === 3 && !(s & 1)) P[4 * k + 2] -= .25; }
    }
    for (const c of CAP) { c.G.instanceCount = c.k; c.P.needsUpdate = c.Q.needsUpdate = c.C.needsUpdate = true; }
  }
  const GREEN = [[44, .32, .275, .070], [50, .25, .25, .055], [54, .125, .195, .040], [64, .066, .145, .032]];   // (leaf green, SPAD, as a colour: yellowing to deep green)
  function colour(d) {
    const h = TRIAL.height(d), ripe = sm(48, 70, d); uDay.value.x = sm(17, 26, d); uDay.value.y = ripe;
    for (const p of PLOTS) { const s = TRIAL.green(p.line, p.fert, d); let i = 0; while (i < 2 && s > GREEN[i + 1][0]) i++; const a = GREEN[i], b = GREEN[i + 1], u = Math.min(1, Math.max(0, (s - a[0]) / (b[0] - a[0]))); uPlot.value[p.i].set(a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, a[3] + (b[3] - a[3]) * u, h * (.98 + .03 * ((p.i * 7) % 5) / 4)); }
  }
  return Object.assign(set, { params: { trip_at: 0, field_day: 1, field_fed: 0, field_marks: 0, sky_rain: 0 }, anchors: { origin: [0, 0, 0] }, labels: [], cam: { default: [0, 0, 3.6, 0, 0, 0] },
    update(S, t) {
      if (!L.put(S)) return; L.eye(eye); f.fog(150 / L.w, L.w / 8500); uDay.value.z = FIELD.wind(S); if (S.field_day !== day) colour(day = S.field_day);
      if (Math.hypot(eye[0] - was[0], eye[1] - was[1], eye[2] - was[2]) > .06 * L.w || Math.abs(Math.log(L.w / was[3])) > .02) { was[0] = eye[0]; was[1] = eye[1]; was[2] = eye[2]; was[3] = L.w; choose(L.w); }
      uFed.value = S.field_fed; uMk.value = S.field_marks; for (const e of L.g.children) if (e.name === 'feed') e.visible = S.field_fed > .002 && L.w < 9 && L.w > .05 && eye[1] > 0; else if (e.name === 'pegs' || e.name === 'tapes') e.visible = S.field_marks > .002;
    } });
};
SETS.field.world = { unit: 1, at: [0, 0, 0], lw: [2.6, 2.3, -2.1, -2.5] };
