// 255 people (src/README.md, "people"): a glass slide for each, upright round you on the terraces of a dark valley, the first at your feet, the last over your
// head, and by each one small warm light. They stand in the study's 20 age groups, in order round the ring, the youngest and the oldest on the two sides of its
// one opening: how many stand in a group is the study's (OVARY3D_DATA.groups); a group is a cluster, no column and no chart. Nobody is told apart: the
// slides are of one kind, which piece of tissue lies on which is drawn by lot, the frosted ends are empty; none can be picked, none has an age of its own,
// and no light ever goes out. On the page the opening is toward the camera, which so looks in; in a headset the whole ring is turned (SEAT) so that your panel
// hangs in the opening: the youngest stand just to the right of it, and the ages go round you from there.
//   people_on    0 dark .. 1 all lit, one after another round the ring; a light first, then its slide fills with it from the foot up
//   people_ring  0 the first lights are where the scars are (sets/mark.js, its diary) .. 1 at their places in the ring
//   people_pick  0 .. 1  one more slide, clean and blank, of nobody, comes up in the middle and goes to where the bench's slide lies (sets/bench.js)
//   people_walk  -1 .. 1, 0 at rest  on the page the ring turns by up to 35 degrees under the low camera (view arc), which so walks along it; in a headset
//                it stands still: there you look round yourself
SETS.people = calmParts(function* (K) {
  const { THREE, clamp, smooth, lerp } = K, set = K.newSet('people'), fx = FX.of(set), M = MODELS.meta('people'), r = K.rng(255), GR = OVARY3D_DATA.groups, N = GR.reduce((s, g) => s + g.n, 0), EYE = 1.35, BACK = 2, D2R = Math.PI / 180;   // (metres; the floor at 0, the group hangs EYE lower. The ring's middle, where you sit in a headset, is BACK behind the middle of the scenes before and after: so those are before you as one hands over to the other, never round your head)
  fx.gain(1, 1, 1, 1).fog(9, 0);
  yield;
  // ================================================================ where each stands
  // set down one by one, as people would: each where there is most room left in its cluster, on one of four low steps
  const HALF = 160, GAP = 2.6, ROWS = 6, P = [], Y0 = [0, .42, .90, 1.42, 1.96, 2.52], E0 = [0, 3.28, 3.70, 4.10, 4.46, 4.80, 5.35], sm = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };   // P: x, step, z, turn, order 0 to 1, row
  // the terraces: their height and their edge at an angle from the front; none runs quite level or quite round, and all come down where the ring opens
  const yOf = (k, a) => (k ? (Y0[k] + (.03 + .012 * k) * Math.sin(2 * a + 1.7 * k) + .025 * Math.sin(5 * a + 2.9 * k)) * (1 - .93 * sm(147 * D2R, 181 * D2R, Math.abs(a))) : 0), eOf = (k, a) => E0[k] + (k > 5 ? 0 : .055 * Math.sin(3 * a + 2.3 * k) + .025 * Math.sin(7 * a + 1.1 * k));
  { const all = N + GAP * (GR.length - 1), A = u => (-HALF + 2 * HALF * u / all) * D2R; let u0 = 0;
    for (const g of GR) { const mine = []; for (let i = 0; i < g.n; i++) { if (!(i & 3)) yield; let best = null, far = -1; for (let c = 0; c < 200; c++) { const row = Math.floor(ROWS * r()) % ROWS, a = A(u0 + (g.n + .5) * r() + .9 * Math.sin(row * 2.1 + u0)), R = row ? eOf(row, a) + (row < 3 ? .10 + .15 * r() : .085 + .05 * r()) : 2.86 + .28 * r(); let d = 9; for (let k = Math.max(0, P.length - 46); k < P.length; k++) { const q = P[k]; d = Math.min(d, Math.hypot((a - q.a0) * Math.min(R, q.R), (row - q.row) * .34)); } if (d > far) { far = d; best = { row, R, a0: a }; } } P.push(best); mine.push(best); } mine.sort((p, q) => p.a0 - q.a0).forEach((p, i) => { p.k = (u0 + i + .5) / all; }); u0 += g.n + GAP; }
    for (const p of P) { p.x = p.R * Math.sin(p.a0); p.z = -p.R * Math.cos(p.a0); p.y = yOf(p.row, p.a0); p.a = -p.a0 + .30 * (r() - .5); p.s = .02 + .98 * r(); p.side = r() < .5 ? -1 : 1; p.lo = p.row ? eOf(p.row, p.a0) + .014 : 0; p.hi = eOf(p.row + 1, p.a0) - .004; p.sl = (yOf(p.row, p.a0 + .02) - yOf(p.row, p.a0 - .02)) / (.04 * p.R); } P.sort((p, q) => p.k - q.k); for (const p of P) p.on = clamp(p.k + .07 * (r() - .5), 0, 1); }
  // the first lights come out of the scars: the white one, then the older ones round it
  const mark = typeof GL !== 'undefined' && GL.sets && GL.sets.mark && GL.sets.mark.api ? GL.sets.mark.api() : null, FIRST = mark && mark.old ? Math.min(24, mark.n + 1) : 15, from = i => { const q = mark && mark.old ? (i ? mark.old(i - 1) : GL.sets.mark.anchors.center.map((v, k) => v + (k > 1 ? .08 : 0))) : [i ? 1.3 * Math.cos(i * 2.4) : 0, i ? 1.05 * Math.sin(i * 2.4) : 0, .06]; return [q[0], q[1], q[2] - BACK]; };
  const uOn = { value: 1 }, uRing = { value: 1 }, uDim = { value: 1 }, uDown = { value: EYE }, uTurn = { value: 0 }, uHere = { value: 1 }, U = { uOn, uRing, uDim, uDown, uTurn, uHere };   // (uTurn: how far the ring is turned against the scars its first lights come from; uHere: the night comes once the scars have gone)
  const HEAD = `
uniform float uOn, uRing, uDim, uDown, uTurn, uHere;
const vec3 WARM = vec3(1.0, 0.66, 0.30);
float lampAt(float k) { return smoothstep(k * 0.95, k * 0.95 + 0.05, uOn); }
float fillAt(float k) { return clamp((uOn - k * 0.95 - 0.012) / 0.075, 0.0, 1.0); }
float breath(float s) { return 1.0 + 0.05 * sin(uT * (0.90 + 0.35 * s) + s * 40.0); }
`;
  yield;
  // ================================================================ the terraces, dark polished stone, only just there, and the night over them: one mesh
  { const ns = 180, Q = [], V = [], S = [], I = [], strip = L => { const at = Q.length / 3; L.forEach((f, i) => { for (let j = 0; j < ns; j++) { const a = j / ns * 2 * Math.PI, [R, y, up, lip, kind] = f(a > Math.PI ? a - 2 * Math.PI : a); Q.push(R * Math.sin(a), y, -R * Math.cos(a)); V.push(up ? 0 : -Math.sin(a), up, up ? 0 : Math.cos(a)); S.push(lip, kind); if (i) { const b = at + (i - 1) * ns + j, c = at + (i - 1) * ns + (j + 1) % ns; I.push(b, c, b + ns, c, c + ns, b + ns); } } }); };
    strip([0, 1.4, 2.4, 0].map((R, i) => a => [i === 3 ? eOf(1, a) : R, 0, 1, 0, 0]));   // (kind: 0 the floor, 1 to 5 a terrace, 9 what lies beyond; lip: how far under its edge, or, less than 0, behind it)
    for (let k = 1; k < ROWS; k++) { strip([a => [eOf(k, a), yOf(k - 1, a), 0, yOf(k, a) - yOf(k - 1, a), k], a => [eOf(k, a), yOf(k, a) - .010, 0, .010, k], a => [eOf(k, a) + .010, yOf(k, a), 1, 0, k], a => [eOf(k + 1, a), yOf(k, a), 1, eOf(k, a) - eOf(k + 1, a), k]]); }
    strip([[5.35, 1], [6.6, .86], [9, .4], [12.4, 0]].map(([R, h]) => a => [R, yOf(5, a) * h, 1, 0, 9]).concat([[12.6, 1.5], [12.6, 2.4], [12.4, 3.8], [11.7, 6], [10.2, 8.6], [7.6, 11], [4, 12.6], [0, 13.1]].map(([R, y]) => () => [R, y, 1, 0, 9])));
    // what the flames lay on the stone round each: along a terrace, a picture of how near the next one is
    const TW = 1024, T = new Float32Array(TW * 8); for (const p of P) { if (loadLate()) yield; const c = Math.cos(p.a), n = Math.sin(p.a), lx = p.x + c * p.side * (.058 + .014 * p.s) + n * .066, lz = p.z - n * p.side * (.058 + .014 * p.s) + c * .066, la = Math.atan2(lx, -lz), lr = Math.hypot(lx, lz); for (let j = -60; j <= 60; j++) { const i = Math.round((la / (2 * Math.PI) + .5) * TW) + j, d = ((i + .5) / TW - .5 - la / (2 * Math.PI)) * 2 * Math.PI * lr, m = ((i % TW) + TW) % TW; T[p.row * TW + m] += .72 * Math.exp(-d * d * 46) + .28 * Math.exp(-d * d * 420); } }
    const px = new Uint8Array(4 * TW * 8); for (let i = 0; i < TW * 8; i++) px[4 * i] = 255 * Math.min(1, T[i]); const tex = new THREE.DataTexture(px, TW, 8, THREE.RGBAFormat); tex.magFilter = tex.minFilter = THREE.LinearFilter; tex.wrapS = THREE.RepeatWrapping; tex.needsUpdate = true;
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(Q, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(V, 3)); g.setAttribute('aS', new THREE.Float32BufferAttribute(S, 2)); g.setIndex(I);
    const m = FX.solid(set, { geo: g, side: THREE.DoubleSide, uniforms: Object.assign({ uFlames: { value: tex } }, U), head: 'STEP_V\nvarying vec2 vS;\n' + HEAD, fhead: 'uniform sampler2D uFlames;', move: 'vS = aS; if (uAR > 0.5 && (aS.y < 0.5 || aS.y > 8.5)) on = 0.0;', body: `
  float R = length(vP.xz), A = atan(vP.x, -vP.z), k = A / ${(2 * HALF * D2R).toFixed(5)} + 0.5, L = lampAt(clamp(k, 0.0, 1.0)) * smoothstep(-0.02, 0.0, k) * smoothstep(1.02, 1.0, k) * uDim, e = 1.0 - max(V.y, 0.0), fr = 0.04 + 0.96 * e * e * e * e * e; vec3 c;
  if (vS.y < 8.5) { // the stone: its polish has a little of the night in it; each flame warms the edge it stands on and runs a little way down the face under it
    float row = floor(vS.y + 0.5), fl = texture2D(uFlames, vec2(A / 6.28318530718 + 0.5, (row + 0.5) / 8.0)).r, un = row > 0.5 ? texture2D(uFlames, vec2(A / 6.28318530718 + 0.5, (row - 0.5) / 8.0)).r : 0.0, dn = max(vS.x, 0.0), bk = row > 0.5 ? max(-vS.x, 0.0) : 6.0 * abs(R - 2.92), up = smoothstep(0.3, 0.8, abs(m.n.y));
    c = vec3(0.0028, 0.0046, 0.0098) + vec3(0.0036, 0.0064, 0.0140) * fr * up;
    c += WARM * (L * (fl * mix(0.105 * exp2(-dn * 15.0) + 0.0140 * exp2(-dn * 3.6), 0.012 * exp2(-bk * 5.0), up) + un * (1.0 - up) * 0.022 * exp2(-max(0.40 - dn, 0.0) * 7.0)));
    if (uAR > 0.5) { // (over a room only what the flames lay on it, and the stone darkens what is behind it: its own faint night, added to a lit wall, would be a pale curtain)
      vec3 li = max(c - vec3(0.0028, 0.0046, 0.0098) - vec3(0.0036, 0.0064, 0.0140) * fr * up, 0.0); float al = mix(0.62 * exp2(-dn * 4.0), 0.50 * exp2(-bk * 4.0), up) * uA; gl_FragColor = vec4(fxFin(li * 0.7) * uA, al); return; } }
  else { // the night, a dome: near black overhead, a little blue low down, and warm where many lights stand before it: over the last of them it dies away slowly
    float el = (vP.y - uDown) / length(vec2(R, vP.y - uDown)), over = max(el - 0.27, 0.0); c = mix(vec3(0.0050, 0.0092, 0.0205), vec3(0.0022, 0.0038, 0.0094), smoothstep(0.0, 0.80, el));
    c += vec3(0.66, 0.37, 0.19) * ((0.020 * exp2(-over * 24.0) + 0.0036 * exp2(-over * 7.5)) * smoothstep(5.0, 8.0, R) * uDim * smoothstep(-0.04, 0.28, uOn - 0.72 * clamp(k, 0.0, 1.0)) * smoothstep(0.0, 0.12, uOn) *   // (the glow of many together: it follows them slowly, with no front)
      smoothstep(-0.05, 0.06, k) * smoothstep(1.05, 0.94, k)); c = mix(vec3(0.0028, 0.0046, 0.0098), c, smoothstep(5.4, 11.5, R) * step(vP.y, 1.4) + step(1.4, vP.y) * smoothstep(5.4, 6.6, R + max(vP.y - 2.6, 0.0) * 9.0)); }
  float ho = vOn * uHere; c = c * ho + vBk * (1.0 - ho); float nz = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))); gl_FragColor = vec4(fxFin(c) + (nz - 0.5) / 255.0 * uFin, 1.0); return;` });
    m.vertexShader = m.vertexShader.replace('STEP_V', 'attribute vec2 aS;'); m.fragmentShader = m.fragmentShader.replace('STEP_V', '');
    const e = new THREE.Mesh(g, m); e.frustumCulled = false; e.renderOrder = 40; set.group.add(e); }
  yield;
  // ================================================================ the slides, and once more upside down in the floor before them
  const PO = MODELS.arr('people', 'pos'), NO = MODELS.arr('people', 'nrm'), IX = MODELS.arr('people', 'idx'), tiles = Array.from({ length: 256 }, (_, i) => i);   // (which piece lies on which slide: by lot, none twice the same way round, none near its own likeness)
  for (let i = 0; i < 256; i++) { let j = i; for (let q = 0; q < 60; q++) { j = i + Math.floor(r() * (256 - i)); let ok = true; for (let b = Math.max(0, i - 26); b < i; b++) if ((tiles[b] & 63) === (tiles[j] & 63)) { ok = false; break; } if (ok) break; } const t = tiles[i]; tiles[i] = tiles[j]; tiles[j] = t; }
  const LO = new Float32Array(N);
  const order = P.map((_, i) => i).sort((a, b) => Math.hypot(P[b].x, P[b].z) - Math.hypot(P[a].x, P[a].z));   // (the far ones first: what is laid over what)
  const slab = (n, fill) => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(PO), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(NO), 3)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(IX), 1)); const A = new Float32Array(4 * n), B = new Float32Array(4 * n); for (let i = 0; i < n; i++) fill(i, A, B); g.setAttribute('iP', new THREE.InstancedBufferAttribute(A, 4)); g.setAttribute('iS', new THREE.InstancedBufferAttribute(B, 4)); g.instanceCount = n; return g; };
  const RING = slab(N, (i, A, B) => { const p = P[order[i]]; A.set([p.x, p.y, p.z, p.a], 4 * i); B.set([p.on, tiles[order[i]], p.s * p.side, order[i] < FIRST ? 1 : 0], 4 * i); LO[i] = p.lo; }); RING.setAttribute('iLo', new THREE.InstancedBufferAttribute(LO, 1));
  const H = M.H, FROST = H * .845, GLASS = `
uniform sampler2D uTissue; varying vec3 vQ, vL, vE; varying vec2 vR; flat varying vec4 vI;
vec4 fxSlide(float lit, float full, float clean) {   // its light laid over what is behind it (premultiplied), in the slide's own frame: x across, y up from the foot, z to the middle of the ring
  float s = abs(vI.z), side = sign(vI.z), y = vQ.y, x = vQ.x, px = max(fwidth(vQ.x), fwidth(vQ.y)) + 1e-6, face = smoothstep(0.75, 0.95, abs(vL.z)), up = smoothstep(full * ${(1.3 * H).toFixed(3)} + 0.001, full * ${(1.3 * H).toFixed(3)} - 0.12, y);
  vec3 I = normalize(vQ - vE), lp = vec3(side * (0.058 + 0.014 * s), 0.024, 0.066), w = lp - vQ; float lx = abs(x - lp.x), way = lx + y;
  vec2 b = max(vec2(${(M.W / 2).toFixed(4)} - abs(x), ${H.toFixed(4)} - y), 0.0); float foot = smoothstep(0.004, 0.030, y), bd = min(b.x, b.y);
  // its light goes into the glass at the foot, runs up inside and leaves by the ground edge: warm and strong near the light, paler and greener the longer the way
  float line = max((1.0 - smoothstep(0.0012 + 0.5 * px, 0.0030 + 1.3 * px, bd)) * min(1.0, 0.0042 / px + 0.35) * mix(0.25, 1.0, foot), (1.0 - face) * foot), bleed = exp2(-bd * 150.0), run = exp2(-way * 6.5), uneven = 0.78 + 0.22 * sin(y * 23.0 + s * 60.0) * sin(y * 9.0 + s * 31.0 + x * 40.0);
  vec3 ec = mix(vec3(0.34, 0.62, 0.60), vec3(1.0, 0.68, 0.34), clamp(1.25 * run, 0.0, 1.0)) * ((0.095 + 1.5 * run * run + 0.30 * run) * uneven);
  vec3 c = ec * (line + 0.13 * bleed * face) * up * lit; float a = line * 0.45 * up;
  // the frosted end, empty: ground fine, a little uneven, thinning out at its lower edge; what light has come up through the glass stays in it, most at the bottom and along the edges
  float gn = fract(sin(dot(floor(vQ.xy * 900.0), vec2(12.9898, 78.233)) + s * 9.0) * 43758.5453), gk = clamp(0.0011 / px, 0.0, 1.0), cl = sin(x * 61.0 + s * 40.0 + 2.0 * sin(y * 43.0 + s * 17.0)) * sin(y * 74.0 - s * 23.0 + x * 30.0), fd = y - ${FROST.toFixed(4)}, fe = smoothstep(-0.0045, 0.0045, fd + 0.0016 * (gn - 0.5) * gk + 0.0007 * cl) * face * (1.0 - line), lift = max(fd, 0.0), body = 0.86 + 0.14 * cl + 0.34 * (gn - 0.5) * gk;
  c += mix(vec3(0.42, 0.55, 0.62), vec3(1.0, 0.70, 0.42), 0.30 + 0.62 * exp2(-lift * 26.0)) * ((0.012 + 0.125 * exp2(-lift * 30.0) + 0.040 * exp2(-lift * 9.0) + 0.060 * exp2(-b.x * 150.0) + 0.035 * exp2(-b.y * 130.0)) * body * (0.75 + 0.5 * exp2(-lx * 22.0)) * fe * up * lit); a += (0.13 + 0.10 * exp2(-lift * 30.0)) * fe * up;
  // the slice, under its cover glass
  if (clean < 0.5) { vec2 q = vec2(x, y - ${(H * .43).toFixed(4)}), cg = vec2(${(M.W / 2 - .0095).toFixed(4)}, ${(H * .255).toFixed(4)}) - abs(q); float cd = abs(min(cg.x, cg.y)); c += ec * ((1.0 - smoothstep(0.2 * px, 1.4 * px, cd)) * min(1.0, 0.0022 / px) * face * 0.30 * up * lit);
    float id = floor(vI.y + 0.5), fl = floor(id / 64.0), t8 = mod(id, 8.0), t9 = floor(mod(id, 64.0) / 8.0), ta = (s - 0.5) * 0.12; q -= vec2(fract(s * 29.0) - 0.5, (fract(s * 53.0) - 0.5) * 2.0) * 0.007; vec2 u = vec2(cos(ta) * q.x - sin(ta) * q.y, sin(ta) * q.x + cos(ta) * q.y) / vec2(${((M.W / 2 - .0095) * 2 * .985).toFixed(4)}, ${(H * .51 * .985).toFixed(4)}); if (mod(fl, 2.0) > 0.5) u.x = -u.x; if (fl > 1.5) u.y = -u.y;
    vec4 t = texture2D(uTissue, vec2((clamp(u.x, -0.5, 0.5) * 0.985 + 0.5 + t8) / 8.0, 1.0 - (clamp(u.y, -0.5, 0.5) * 0.985 + 0.5 + t9) / 8.0)); float la = t.a * face * (1.0 - line) * step(max(abs(u.x), abs(u.y)), 0.5); vec3 tc = t.rgb * t.rgb; tc = mix(vec3(dot(tc, vec3(0.3, 0.5, 0.2))), tc, 0.92) * 1.12;
    float near = 0.0042 / (dot(w, w) + 0.0060); c = c * (1.0 - 0.8 * la) + tc * (vec3(1.0, 0.75, 0.50) * (1.30 * near + 0.085) + vec3(0.030, 0.050, 0.085)) * (la * up * lit); a = mix(a, 0.72, la * up); }
  // the light seen again in the polished face: once in its front, once, a little further in, in its back
  float cz = abs(I.z), f = 1.0 - cz; f = (0.045 + 0.955 * f * f * f * f * f) * smoothstep(0.0, 0.10, cz); vec3 R = vec3(I.xy, -I.z);
  if (clean < 0.5) { float t = max(dot(w, R), 0.0), d2 = dot(w, w) - t * t; vec3 w2 = w + vec3(0.0, 0.0, 0.017); float t2 = max(dot(w2, R), 0.0), d3 = dot(w2, w2) - t2 * t2; c += vec3(1.0, 0.70, 0.38) * ((exp2(-d2 * 9000.0) * 1.5 + 0.10 * exp2(-d2 * 700.0) + exp2(-d3 * 12000.0) * 0.6) * f * 2.6 * smoothstep(0.05, 0.22, cz) * face * step(0.0, vL.z) * up * lit); }
  float sh = exp2(-pow((R.x * 0.9 + R.y * 0.55 + (s - 0.5) * 0.7) * 3.2, 2.0)); c += vec3(0.07, 0.10, 0.155) * (f * (0.5 + 2.6 * sh * fract(s * 17.0))) * face * up * (0.5 + 0.5 * lit); a += f * 0.3 * up * face;
  return vec4(c, min(a, 1.0));
}
`, SV = 'attribute vec4 iP, iS; attribute float iLo;', ST = { uTissue: { value: MODELS.tex('people', 'tissue') } };
  const PUT = `
  float full = fillAt(iS.x) * mix(1.0, smoothstep(0.86, 1.0, uRing), iS.w), ca = cos(iP.w), sa = sin(iP.w); vec3 at0 = iP.xyz; vQ = vec3(position.x, position.y + ${(H / 2).toFixed(4)}, position.z); vL = normal; vI = iS;
  vec3 g = vec3(ca * vQ.x + sa * vQ.z, vQ.y, -sa * vQ.x + ca * vQ.z); float st = iP.y; n = vec3(ca * normal.x + sa * normal.z, normal.y, -sa * normal.x + ca * normal.z); if (full <= 0.0) on = 0.0; vR = vec2(full, 0.0); { vec3 e = fxEye() - at0; vE = vec3(ca * e.x - sa * e.z, e.y, sa * e.x + ca * e.z); }`;
  const glassy = (g, o) => { const m = FX.solid(set, { geo: g, uniforms: Object.assign({}, U, ST, o.uniforms), head: 'PEOPLE_V\n' + HEAD + GLASS, move: o.move, last: o.last, body: o.body, side: o.side }); m.vertexShader = m.vertexShader.replace('PEOPLE_V', '#define fwidth(x) 0.0\n' + SV); m.fragmentShader = m.fragmentShader.replace('PEOPLE_V', ''); return m; };
  { const m = FX.over(glassy(RING, { move: PUT + ' p = at0 + g;', body: 'vec4 s = fxSlide(breath(abs(vI.z)) * uDim, vR.x, 0.0); gl_FragColor = vec4(fxFin(s.rgb * uA), s.a * uA); return;' })), e = new THREE.Mesh(RING, m); e.frustumCulled = false; e.renderOrder = 47; set.group.add(e); }
  { // in the stone: each point where the look at its mirror image meets the terrace it stands on; only what is near its flame, and only on the terraces you look down on
    const m = FX.add(glassy(RING, { side: THREE.BackSide, move: PUT + ' vQ.y = min(vQ.y, 0.17); g.y = vQ.y; vE.y = -vE.y; vec3 mq = vec3(at0.x, st - g.y, at0.z) + vec3(g.x, 0.0, g.z), ey = fxEye(); float ms = (ey.y - st) / max(ey.y - mq.y, 1e-3); p = mix(ey, mq, ms); p.y = st + 0.0015; n.y = -n.y; if (uAR > 0.5 || ey.y < st + 0.12) on = 0.0; vR.y = iLo;',
      body: 'if (length(vP.xz) < vR.y) discard; float e = 1.0 - max(V.y, 0.0), fr = 0.10 + 0.90 * e * e * e * e, dn = 1.0 - vQ.y / 0.17; vec4 s = fxSlide(breath(abs(vI.z)) * uDim, vR.x, 0.0); gl_FragColor = vec4(fxFin(s.rgb * (fr * 1.1 * uA * dn * dn)), 0.0); return;' })), e = new THREE.Mesh(RING, m); e.frustumCulled = false; e.renderOrder = 43; m.polygonOffset = true; m.polygonOffsetFactor = -2; m.polygonOffsetUnits = -20; set.group.add(e); }
  yield;
  // ================================================================ the lights: a drop of glass with a flame's light in it, its glow, the light it lays on the floor
  const LV = Float32Array.from({ length: 4 * N }), FV = new Float32Array(4 * N), at = i => { const p = P[i], c = Math.cos(p.a), s = Math.sin(p.a), x = p.side * (.058 + .014 * p.s), z = .066; return [p.x + c * x + s * z, p.y, p.z - s * x + c * z]; };
  P.forEach((p, i) => { const f = i < FIRST ? from(i) : [0, 0, 0]; FV.set([f[0], f[1], f[2], i < FIRST ? 1 : 0], 4 * i); LV.set([p.on, p.s, p.y, i / N], 4 * i); });
  const give = (g, two) => { const a = new Float32Array(4 * N * (two ? 2 : 1)), b = new Float32Array(a.length); for (let k = 0; k < (two ? 2 : 1); k++) { a.set(LV, 4 * N * k); b.set(FV, 4 * N * k); } if (two) for (let i = N; i < 2 * N; i++) a[4 * i + 3] = 2; g.setAttribute('iL', new THREE.InstancedBufferAttribute(a, 4)); g.setAttribute('iF', new THREE.InstancedBufferAttribute(b, 4)); };
  // (a light on its way from its scar: up a little, round your head, never past it, and down into its place)
  const FLY = `float lamp = lampAt(iL.x), fly = clamp(uRing * 1.35 - 0.35 * fract(iL.y * 7.0), 0.0, 1.0), go = iF.w > 0.5 ? fly * fly * (3.0 - 2.0 * fly) : 1.0; if (iF.w > 0.5) { float tc = cos(uTurn), ts = sin(uTurn); vec3 a = vec3(tc * iF.x - ts * iF.z, iF.y + uDown, ts * iF.x + tc * iF.z), hd = vec3(0.0, uDown, 0.0); P = mix(a, P, go); P.y += 0.55 * sin(3.14159 * go); float hl = length(P - hd); P = hd + (P - hd) * (sqrt(hl * hl + 0.8 * smoothstep(2.2, 0.6, hl)) / max(hl, 1e-3)); }`;
  const vonly = m => { m.vertexShader = m.vertexShader.replace('PEOPLE_L', 'attribute vec4 iL, iF;'); m.fragmentShader = m.fragmentShader.replace('PEOPLE_L', ''); };
  const glow = FX.glow(set, 2 * N, { light: 1, fall: 9, uniforms: U, head: 'PEOPLE_L\nvarying float vGo;\n' + HEAD, body: `{ vec2 p = vQ * 0.095 - vec2(0.0, 0.004); c *= mix(1.0, smoothstep(-0.026, 0.012, p.y), vGo); float u = clamp((p.y + 0.013) / 0.036, 0.0, 1.0), hw = 0.0205 * sqrt(u) * pow(1.0 - u, 0.72), aa = 0.0012 + fwidth(p.x), k = smoothstep(hw + aa, hw - aa, abs(p.x)) * step(0.001, u) * step(u, 0.999); c = c * 0.55 + vC * vec3(1.0, 0.92, 0.80) * (k * (2.4 + 3.6 * exp2(-pow(abs(p.x) / (hw + 1e-4), 2.0) * 3.0 - pow((u - 0.34) * 2.6, 2.0)))); }`, move: `${FLY} light *= lamp * breath(iL.y) * uDim; r *= mix(1.5, 1.0, go) * (0.7 + 0.3 * lamp); vGo = go;
  if (iL.w > 1.5) { vec3 ey = fxEye(); float st = iL.z; P.y = 2.0 * st - P.y; float s = (ey.y - st) / max(ey.y - P.y, 1e-3); P = mix(ey, P, s); r *= s; light *= 0.26 * go; if (uAR > 0.5 || ey.y < st + 0.12) light = 0.0; P += normalize(ey - P) * 0.05; }
  else P += normalize(fxEye() - P) * 0.03;` }); vonly(glow.material); give(glow.geometry, true); glow.renderOrder = 48;
  for (let i = 0; i < N; i++) { const q = at(i); for (const j of [i, i + N]) { glow.at.iPos.set([q[0], q[1] + .020, q[2], .095], 4 * j); glow.at.iCol.set([255, 205, 138, 150], 4 * j); } } glow.sent(); set.group.add(glow);
  { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, -1, 1, 0, -1, 1, 0, 1, -1, 0, 1], 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3)); g.setIndex([0, 2, 1, 0, 3, 2]); const A = new Float32Array(4 * N), C = new Float32Array(3 * N); for (let i = 0; i < N; i++) { const q = at(i); A.set([q[0], q[1], q[2], .22], 4 * i); C.set([P[i].lo - .010, P[i].hi, P[i].sl], 3 * i); } g.setAttribute('iP', new THREE.InstancedBufferAttribute(A, 4)); g.setAttribute('iR', new THREE.InstancedBufferAttribute(C, 3)); give(g); g.instanceCount = N;
    const m = FX.add(FX.solid(set, { geo: g, uniforms: U, head: 'LAY_V\n' + HEAD + 'varying vec4 vQ;', move: 'vQ = vec4(position.xz, iR.xy); float lamp = lampAt(iL.x) * breath(iL.y) * uDim * (iF.w > 0.5 ? smoothstep(0.80, 1.0, uRing) : 1.0), rr = length(iP.xz); p = iP.xyz + position * iP.w; p.y += 0.002 + iR.z * dot(position.xz * iP.w, vec2(-iP.z, iP.x) / rr); vTint = lamp; if (lamp <= 0.0 || fxEye().y < iP.y + 0.12) on = 0.0;', body: 'float q = dot(vQ.xy, vQ.xy); if (q > 1.0) discard; float R = length(vP.xz); if (R < vQ.z || R > vQ.w) discard; float e = 1.0 - q; e *= e; vec3 c = WARM * (vTint * e * (0.018 * exp2(-q * 2.0) + 0.16 * exp2(-q * 19.0))); gl_FragColor = vec4(fxFin(c * vOn * mix(1.0, 1.6, uAR)), 0.0); return;', side: THREE.DoubleSide }));
    m.vertexShader = m.vertexShader.replace('LAY_V', 'attribute vec4 iP, iL, iF; attribute vec3 iR; varying float vTint;'); m.fragmentShader = m.fragmentShader.replace('LAY_V', 'varying float vTint;'); m.polygonOffset = true; m.polygonOffsetFactor = -1; m.polygonOffsetUnits = -8; const e = new THREE.Mesh(g, m); e.frustumCulled = false; e.renderOrder = 42; set.group.add(e); }
  yield;
  // ================================================================ one slide more: clean, blank, of nobody. Up out of the dark middle, towards you, and down to lie where the bench's slide lies
  const bench = typeof GL !== 'undefined' && GL.sets && GL.sets.bench && GL.sets.bench.api ? GL.sets.bench.api() : null, LIE = Object.assign({ at: [.86, -.38, .12], long: .80 }, bench && bench.slide), ONE = slab(1, (i, A, B) => { A.fill(0); B.set([0, 0, .4, 0], 0); });
  const one = new THREE.Mesh(ONE, FX.over(glassy(ONE, { uniforms: { uShow: { value: 0 } }, move: `vQ = vec3(position.x, position.y + ${(H / 2).toFixed(4)}, position.z); vL = normal; vI = iS; vR = vec2(1.0, 0.0); vE = vec3(0.0, 0.3, 3.0);`,
    body: 'vec3 nn = normalize(vN); vec4 s = fxSlide(1.7, 1.0, 1.0); s.rgb += textureLod(uEnv, reflect(-V, nn), 1.5).rgb * 0.06; gl_FragColor = vec4(fxFin(s.rgb * uA * uShow), s.a * uA * uShow); return;' }))), uShow = one.material.uniforms.uShow; one.frustumCulled = false; one.renderOrder = 49; set.group.add(one);
  one.material.vertexShader = one.material.vertexShader.replace('PEOPLE_U', ''); one.material.fragmentShader = one.material.fragmentShader.replace('void main()', 'uniform float uShow;\nvoid main()');
  const QY = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), Q0 = new THREE.Quaternion(), Q1 = new THREE.Quaternion().setFromEuler(new THREE.Euler(-.25, .35, .12)), Q2 = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0))), A0 = [-.15, .30, -2.35], A1 = [.10, 1.45, -1.55];
  // (GL.seat: the tools' pictures from the headset's seat, src/pages.mjs)
  const seated = () => (typeof XR !== 'undefined' && XR.on) || (typeof GL !== 'undefined' && !!GL.seat);
  function take(k, down, turn) {
    one.visible = k > .001; if (!one.visible) return; const A2 = LIE.at, u = smooth(k), v = 1 - u, w = [v * v, 2 * v * u, u * u]; uShow.value = smooth(clamp(k / .22, 0, 1));
    one.position.set(w[0] * A0[0] + w[1] * A1[0] + w[2] * A2[0], w[0] * A0[1] + w[1] * A1[1] + w[2] * (A2[1] + down), w[0] * A0[2] + w[1] * A1[2] + w[2] * (A2[2] - BACK)); one.scale.setScalar(lerp(1, LIE.long / H, smooth(clamp((k - .3) / .7, 0, 1))));
    if (turn) { const c = Math.cos(turn), n = Math.sin(turn), x = one.position.x, z = one.position.z; one.position.x = c * x - n * z; one.position.z = n * x + c * z; }   // (it does not turn with the ring)
    if (u < .5) one.quaternion.copy(Q0).slerp(Q1, smooth(2 * u)); else one.quaternion.copy(Q1).slerp(Q2, smooth(2 * u - 1)); if (turn) one.quaternion.premultiply(QY.setFromAxisAngle(UP, -turn));
  }
  // (in a headset your panel hangs in the ring's opening, 28 degrees to the left: the youngest stand just to the right of it and the ages go round you from there, read from left to right)
  const SEAT = 208 * D2R;
  // your own floor: in a headset the slides stand on your real one, whatever your height
  const down = () => (typeof XR !== 'undefined' && XR.on && GL.world && GL.rig ? clamp(GL.rig.position.y / Math.max(.2, GL.world.scale.y), .8, 2) : EYE);
  const spot = (deg, y = .75, R = 3.4) => [R * Math.sin(deg * D2R), y, -R * Math.cos(deg * D2R)], YOUNG = spot(-152, 1.25), OLD = spot(152, 1.25);
  return Object.assign(set, {
    mood: { top: '#04060d', low: '#03050a', pool: '#0e1830', size: 1.6, up: -.05 },
    params: { people_on: 0, people_ring: 1, people_pick: 0, people_walk: 0 },
    update(S) {
      const h = down(), hs = seated(), w = hs ? SEAT : 35 * D2R * clamp(S.people_walk, -1, 1), k = clamp(S.people_pick, 0, 1); set.group.position.set(0, -h, BACK); set.group.rotation.y = w; uDown.value = h; uTurn.value = w;
      uRing.value = clamp(S.people_ring, 0, 1); uOn.value = Math.min(clamp(S.people_on, 0, 1) * 1.02, .10 + 1.3 * Math.max(0, uRing.value - .2));   // (those that do not come from a scar wait until the scars have gone)
      uHere.value = smooth(clamp((uRing.value - .08) / .30, 0, 1)); uDim.value = 1 - .6 * smooth(k); take(k, h, w);
    },
    anchors: { center: [0, EYE, 0], young: YOUNG, old: OLD, front: spot(0, .9) },
    labels: [],
    // (diary: mark's own; pick: the bench's default; arc: low between them, for the walk; whole: all of them, the youngest at the left end, the oldest at the right; seat: where you sit in a headset, in the middle)
    cam: { default: [0, 11, 8.4, 0, .26, 1.6], ring: [0, 11, 8.4, 0, .26, 1.6], arc: [20, 3, 3, -2.92, -.90, -.41], whole: [0, 30, 12.4, 0, -.45, 1.8], diary: [-4, 5, 4.9, 0, 0, 0], pick: [0, 14, 3.7, 0, -.05, 0], near: [8, 10, 1.6, -.57, -1.03, -1.46], seat: [0, 0, .1, 0, 0, 1.9] },
    xr: { unit: 1, seat: 'seat' },
    controls: [],
    explore: () => ({ people_on: 1, people_ring: 1, people_pick: 0, people_walk: 0 }),
    api: () => ({ n: N, groups: GR.map(g => g.n) }),
  });
});
SETS.people.prep = ms => MODELS.prep('people', ms);
