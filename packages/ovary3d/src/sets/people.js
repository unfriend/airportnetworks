// 255 people (src/README.md, "people"): a glass slide for each, upright round you on the terraces of a dark valley, the first at your feet, the last over your
// head, and by each one small warm light. They stand in the study's 20 age groups, in order round the ring, the youngest and the oldest on the two sides of its
// one opening: how many stand in a group is the study's (OVARY3D_DATA.groups); a group is a cluster, no column and no chart. Nobody is told apart: the
// slides are of one kind, which piece of tissue lies on which is drawn by lot, the frosted ends are empty; none can be picked, none is given an age of its own,
// and no light ever goes out. On the page the opening is toward the camera, which so looks in; in a headset the whole ring is turned (SEAT) so that your panel
// hangs in the opening: the youngest stand just to the right of it, and the ages go round you from there.
//   people_on    0 dark .. 1 all lit, one after another round the ring; a light first, then its slide fills with it from the foot up
//   people_ring  0 the first lights are where the scars are (sets/mark.js, its diary) .. 1 at their places in the ring
//   people_pick  0 .. 1  the ring goes dark but for the one slide the story's gold light went into (FOL: any one would do, and nothing is said of it); it comes
//                out to you, its slice fades from the glass, and it goes to where the bench's slide lies (sets/bench.js)
//   people_sort  0 .. 1  they stand mixed up, dim; each lifts off its step and sails round to the place its age gives it (1: in order, as they always stand)
//   people_wave  -1, or 0 .. 1  a wave of light from the youngest round to the oldest; what it has passed is paler, the older the more
//   people_give  0 .. 1  a spark from each slide goes to the middle of the scene before you, where the ovary comes out of them (sets/organ.js)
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
  // the one the gold light goes into, on the first step; and where each stands while they are mixed up: in another's place, some way round
  const FOL = P.reduce((b, p, i) => (p.row === 1 && Math.abs(p.a0 + 116 * D2R) < Math.abs(P[b].a0 + 116 * D2R) || P[b].row !== 1 ? i : b), 0);
  { const J = P.map((_, i) => i); for (let i = 0; i < N; i++) { const j = clamp(i + Math.round((r() - .5) * 150), 0, N - 1), t = J[i]; J[i] = J[j]; J[j] = t; } P.forEach((p, i) => { const q = P[J[i]]; p.j = [q.a0 - p.a0, q.R, q.y, r()]; }); }
  // the first lights come out of the scars: the white one, then the older ones round it
  const mark = typeof GL !== 'undefined' && GL.sets && GL.sets.mark && GL.sets.mark.api ? GL.sets.mark.api() : null, FIRST = mark && mark.old ? Math.min(24, mark.n + 1) : 15, from = i => { const q = mark && mark.old ? (i ? mark.old(i - 1) : GL.sets.mark.anchors.center.map((v, k) => v + (k > 1 ? .08 : 0))) : [i ? 1.3 * Math.cos(i * 2.4) : 0, i ? 1.05 * Math.sin(i * 2.4) : 0, .06]; return [q[0], q[1], q[2] - BACK]; };
  const uOn = { value: 1 }, uRing = { value: 1 }, uDim = { value: 1 }, uDown = { value: EYE }, uTurn = { value: 0 }, uHere = { value: 1 }, uSort = { value: 1 }, uWave = { value: -1 }, uGive = { value: 0 }, U = { uOn, uRing, uDim, uDown, uTurn, uHere, uSort, uWave, uGive };   // (uTurn: how far the ring is turned against the scars its first lights come from; uHere: the night comes once the scars have gone)
  const HEAD = `
uniform float uOn, uRing, uDim, uDown, uTurn, uHere, uSort, uWave, uGive;
const vec3 WARM = vec3(1.0, 0.66, 0.30);
float lampAt(float k) { return smoothstep(k * 0.95, k * 0.95 + 0.05, uOn); }
float fillAt(float k) { return clamp((uOn - k * 0.95 - 0.012) / 0.075, 0.0, 1.0); }
// the wave (x: how much light there is at a place in the order, y: how far it has been passed), and what is left of a light that gives its spark away
vec2 waveAt(float k) { if (uWave < 0.0) return vec2(mix(1.0, 0.40, smoothstep(-1.0, 0.0, uWave)), 0.0); float d = uWave * 1.16 - 0.05 - k, on = smoothstep(-0.012, 0.016, d); return vec2(mix(0.40, 1.05 + 2.5 * exp2(-max(d, 0.0) * 22.0), on), smoothstep(0.0, 0.05, d)); }
float goAt(float k, float s) { float q = clamp(uGive * 1.9 - 0.55 * k - 0.35 * s, 0.0, 1.0); return q; }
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
    const m = FX.solid(set, { geo: g, side: THREE.FrontSide, uniforms: Object.assign({ uFlames: { value: tex } }, U), head: 'STEP_V\nvarying vec2 vS;\n' + HEAD, fhead: 'uniform sampler2D uFlames;', move: 'vS = aS; if (uAR > 0.5 && (aS.y < 0.5 || aS.y > 8.5)) on = 0.0;', body: `
  float R = length(vP.xz), A = atan(vP.x, -vP.z), k = A / ${(2 * HALF * D2R).toFixed(5)} + 0.5, L = lampAt(clamp(k, 0.0, 1.0)) * smoothstep(-0.02, 0.0, k) * smoothstep(1.02, 1.0, k) * uDim * mix(waveAt(k).x, 0.25, smoothstep(0.2, 0.9, uGive)) * mix(0.30, 1.0, uSort), e = 1.0 - max(V.y, 0.0), fr = 0.04 + 0.96 * e * e * e * e * e; vec3 c;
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
  float ho = vOn * uHere, nz = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))); gl_FragColor = vec4(fxFin(c) + (nz - 0.5) / 255.0 * uFin, 1.0) * ho; return;` });
    FX.over(m); m.depthWrite = true;   // (it comes in over the place that was before, sets/place.js, and goes from before the next one)
    m.vertexShader = m.vertexShader.replace('STEP_V', 'attribute vec2 aS;'); m.fragmentShader = m.fragmentShader.replace('STEP_V', '');
    const e = new THREE.Mesh(g, m); e.frustumCulled = false; e.renderOrder = -80; set.group.add(e); }
  yield;
  // ================================================================ the slides, and once more upside down in the floor before them
  const PO = MODELS.arr('people', 'pos'), NO = MODELS.arr('people', 'nrm'), IX = MODELS.arr('people', 'idx'), tiles = Array.from({ length: 256 }, (_, i) => i);   // (which piece lies on which slide: by lot, none twice the same way round, none near its own likeness)
  for (let i = 0; i < 256; i++) { let j = i; for (let q = 0; q < 60; q++) { j = i + Math.floor(r() * (256 - i)); let ok = true; for (let b = Math.max(0, i - 26); b < i; b++) if ((tiles[b] & 63) === (tiles[j] & 63)) { ok = false; break; } if (ok) break; } const t = tiles[i]; tiles[i] = tiles[j]; tiles[j] = t; }
  const NS = N - 1, LO = new Float32Array(NS), IJ = new Float32Array(4 * NS);
  const order = P.map((_, i) => i).filter(i => i !== FOL).sort((a, b) => Math.hypot(P[b].x, P[b].z) - Math.hypot(P[a].x, P[a].z));   // (the far ones first: what is laid over what)
  const slab = (n, fill) => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(PO), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(NO), 3)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(IX), 1)); const A = new Float32Array(4 * n), B = new Float32Array(4 * n); for (let i = 0; i < n; i++) fill(i, A, B); g.setAttribute('iP', new THREE.InstancedBufferAttribute(A, 4)); g.setAttribute('iS', new THREE.InstancedBufferAttribute(B, 4)); g.instanceCount = n; return g; };
  const RING = slab(NS, (i, A, B) => { const p = P[order[i]]; A.set([p.x, p.y, p.z, p.a], 4 * i); B.set([p.on, tiles[order[i]], p.s * p.side, order[i] && order[i] < FIRST ? 1 : 0], 4 * i); LO[i] = p.lo; IJ.set(p.j, 4 * i); }); RING.setAttribute('iLo', new THREE.InstancedBufferAttribute(LO, 1)); RING.setAttribute('iJ', new THREE.InstancedBufferAttribute(IJ, 4));
  const H = M.H, FROST = H * .845, GLASS = `
uniform sampler2D uTissue; varying vec3 vQ, vL, vE; varying vec2 vR; flat varying vec4 vI; flat varying vec3 vWv;   // (vWv: its light, how far the wave has passed it, its place in the order)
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
    vec4 t = texture2D(uTissue, vec2((clamp(u.x, -0.5, 0.5) * 0.985 + 0.5 + t8) / 8.0, 1.0 - (clamp(u.y, -0.5, 0.5) * 0.985 + 0.5 + t9) / 8.0)); float la = t.a * face * (1.0 - line) * step(max(abs(u.x), abs(u.y)), 0.5); vec3 tc = t.rgb * t.rgb; tc = mix(vec3(dot(tc, vec3(0.3, 0.5, 0.2))), tc, 0.92) * 1.12; { float old = vWv.y * smoothstep(0.02, 0.95, vWv.z); tc = mix(tc, (0.30 + 0.85 * dot(tc, vec3(0.3, 0.5, 0.2))) * vec3(1.0, 0.90, 0.74), 0.88 * old); ec = mix(ec, dot(ec, vec3(0.4)) * vec3(1.0, 0.93, 0.80), 0.7 * old); } la *= TIS;
    float near = 0.0042 / (dot(w, w) + 0.0060); c = c * (1.0 - 0.8 * la) + tc * (vec3(1.0, 0.75, 0.50) * (1.30 * near + 0.085) + vec3(0.030, 0.050, 0.085)) * (la * up * lit); a = mix(a, 0.72, la * up); }
  // the light seen again in the polished face: once in its front, once, a little further in, in its back
  float cz = abs(I.z), f = 1.0 - cz; f = (0.045 + 0.955 * f * f * f * f * f) * smoothstep(0.0, 0.10, cz); vec3 R = vec3(I.xy, -I.z);
  if (clean < 0.5) { float t = max(dot(w, R), 0.0), d2 = dot(w, w) - t * t; vec3 w2 = w + vec3(0.0, 0.0, 0.017); float t2 = max(dot(w2, R), 0.0), d3 = dot(w2, w2) - t2 * t2; c += vec3(1.0, 0.70, 0.38) * ((exp2(-d2 * 9000.0) * 1.5 + 0.10 * exp2(-d2 * 700.0) + exp2(-d3 * 12000.0) * 0.6) * f * 2.6 * smoothstep(0.05, 0.22, cz) * face * step(0.0, vL.z) * up * lit); }
  float sh = exp2(-pow((R.x * 0.9 + R.y * 0.55 + (s - 0.5) * 0.7) * 3.2, 2.0)); c += vec3(0.07, 0.10, 0.155) * (f * (0.5 + 2.6 * sh * fract(s * 17.0))) * face * up * (0.5 + 0.5 * lit); a += f * 0.3 * up * face;
  return vec4(c, min(a, 1.0));
}
`, SV = 'attribute vec4 iP, iS, iJ; attribute float iLo;', ST = { uTissue: { value: MODELS.tex('people', 'tissue') } };
  const PUT = `
  float full = fillAt(iS.x) * mix(1.0, smoothstep(0.86, 1.0, uRing), iS.w), q0 = 1.0, tw = iP.w; vec3 at0 = iP.xyz;
  if (uSort < 1.0) { q0 = clamp(uSort * 1.7 - 0.7 * iJ.w, 0.0, 1.0); q0 = q0 * q0 * (3.0 - 2.0 * q0); float A1 = atan(iP.x, -iP.z) + iJ.x * (1.0 - q0), up = sin(3.14159 * q0), RR = mix(iJ.y, length(iP.xz), q0) - 0.35 * up * fract(iJ.w * 5.3); at0 = vec3(RR * sin(A1), mix(iJ.z, iP.y, q0) + (0.22 + 0.40 * fract(iJ.w * 9.1)) * up, -RR * cos(A1)); tw -= iJ.x * (1.0 - q0) - 0.9 * up * (iJ.w - 0.5); }
  { vec2 wv = waveAt(iS.x); vWv = vec3(wv.x * breath(abs(iS.z)) * uDim * mix(1.0, 0.42, smoothstep(0.0, 0.5, goAt(iS.x, abs(iS.z)))) * (uSort < 1.0 && uWave < 0.0 ? mix(1.0, mix(0.90, 0.40, q0) + 0.90 * sin(3.14159 * q0), smoothstep(0.0, 1.0, -uWave)) : 1.0), wv.y, iS.x); }
  float ca = cos(tw), sa = sin(tw); vQ = vec3(position.x, position.y + ${(H / 2).toFixed(4)}, position.z); vL = normal; vI = iS;
  vec3 g = vec3(ca * vQ.x + sa * vQ.z, vQ.y, -sa * vQ.x + ca * vQ.z); float st = iP.y; n = vec3(ca * normal.x + sa * normal.z, normal.y, -sa * normal.x + ca * normal.z); if (full <= 0.0) on = 0.0; vR = vec2(full, 0.0); { vec3 e = fxEye() - at0; vE = vec3(ca * e.x - sa * e.z, e.y, sa * e.x + ca * e.z); }`;
  const glassy = (g, o) => { const m = FX.solid(set, { geo: g, uniforms: Object.assign({}, U, ST, o.uniforms), head: 'PEOPLE_V\n' + (o.uniforms && o.uniforms.uTis ? 'uniform float uTis;\n#define TIS uTis\n' : '#define TIS 1.0\n') + HEAD + GLASS, move: o.move, last: o.last, body: o.body, side: o.side }); m.vertexShader = m.vertexShader.replace('PEOPLE_V', '#define fwidth(x) 0.0\n' + SV); m.fragmentShader = m.fragmentShader.replace('PEOPLE_V', ''); return m; };
  { const m = FX.over(glassy(RING, { move: PUT + ' p = at0 + g;', body: 'vec4 s = fxSlide(vWv.x, vR.x, 0.0); gl_FragColor = vec4(fxFin(s.rgb * uA), s.a * uA); return;' })), e = new THREE.Mesh(RING, m); e.frustumCulled = false; e.renderOrder = 47; set.group.add(e); }
  { // in the stone: each point where the look at its mirror image meets the terrace it stands on; only what is near its flame, and only on the terraces you look down on
    const m = FX.add(glassy(RING, { side: THREE.BackSide, move: PUT + ' vQ.y = min(vQ.y, 0.17); g.y = vQ.y; vE.y = -vE.y; vec3 mq = vec3(at0.x, st - g.y, at0.z) + vec3(g.x, 0.0, g.z), ey = fxEye(); float ms = (ey.y - st) / max(ey.y - mq.y, 1e-3); p = mix(ey, mq, ms); p.y = st + 0.0015; n.y = -n.y; if (uAR > 0.5 || ey.y < st + 0.12 || q0 < 1.0) on = 0.0; vR.y = iLo;',
      body: 'if (length(vP.xz) < vR.y) discard; float e = 1.0 - max(V.y, 0.0), fr = 0.10 + 0.90 * e * e * e * e, dn = 1.0 - vQ.y / 0.17; vec4 s = fxSlide(vWv.x, vR.x, 0.0); gl_FragColor = vec4(fxFin(s.rgb * (fr * 1.1 * uA * dn * dn)), 0.0); return;' })), e = new THREE.Mesh(RING, m); e.frustumCulled = false; e.renderOrder = 43; m.polygonOffset = true; m.polygonOffsetFactor = -2; m.polygonOffsetUnits = -20; set.group.add(e); }
  yield;
  // ================================================================ the lights: a drop of glass with a flame's light in it, its glow, the light it lays on the floor
  const LV = Float32Array.from({ length: 4 * N }), FV = new Float32Array(4 * N), at = i => { const p = P[i], c = Math.cos(p.a), s = Math.sin(p.a), x = p.side * (.058 + .014 * p.s), z = .066; return [p.x + c * x + s * z, p.y, p.z - s * x + c * z]; };
  P.forEach((p, i) => { const g = i === FOL, f = g ? from(0) : i && i < FIRST ? from(i) : [0, 0, 0]; FV.set([f[0], f[1], f[2], g ? 2 : i && i < FIRST ? 1 : 0], 4 * i);   // (2: the gold one, out of the white scar)
    LV.set([p.on, p.s, p.y, i / N], 4 * i); });
  const give = (g, two) => { const a = new Float32Array(4 * N * (two ? 2 : 1)), b = new Float32Array(a.length); for (let k = 0; k < (two ? 2 : 1); k++) { a.set(LV, 4 * N * k); b.set(FV, 4 * N * k); } if (two) for (let i = N; i < 2 * N; i++) a[4 * i + 3] = 2; g.setAttribute('iL', new THREE.InstancedBufferAttribute(a, 4)); g.setAttribute('iF', new THREE.InstancedBufferAttribute(b, 4)); };
  // (a light on its way from its scar: up a little, round your head, never past it, and down into its place)
  const FLY = `float lamp = lampAt(iL.x), fly = clamp(uRing * 1.35 - 0.35 * fract(iL.y * 7.0), 0.0, 1.0), go = iF.w > 0.5 ? fly * fly * (3.0 - 2.0 * fly) : 1.0; if (iF.w > 0.5) { float tc = cos(uTurn), ts = sin(uTurn); vec3 a = vec3(tc * iF.x - ts * iF.z, iF.y + uDown, ts * iF.x + tc * iF.z), hd = vec3(0.0, uDown, 0.0); P = mix(a, P, go); P.y += 0.55 * sin(3.14159 * go); float hl = length(P - hd); P = hd + (P - hd) * (sqrt(hl * hl + 0.8 * smoothstep(2.2, 0.6, hl)) / max(hl, 1e-3)); }`;
  const vonly = m => { m.vertexShader = m.vertexShader.replace('PEOPLE_L', 'attribute vec4 iL, iF;'); m.fragmentShader = m.fragmentShader.replace('PEOPLE_L', ''); };
  const glow = FX.glow(set, 2 * N, { light: 1, fall: 9, uniforms: Object.assign({ uHand: { value: new THREE.Vector4() } }, U), head: 'PEOPLE_L\nvarying float vGo; uniform vec4 uHand;   // (uHand: where the one that is followed has gone, and how far)\n' + HEAD, body: `{ vec2 p = vQ * 0.095 - vec2(0.0, 0.004); c *= mix(1.0, smoothstep(-0.026, 0.012, p.y), vGo); float u = clamp((p.y + 0.013) / 0.036, 0.0, 1.0), hw = 0.0205 * sqrt(u) * pow(1.0 - u, 0.72), aa = 0.0012 + fwidth(p.x), k = smoothstep(hw + aa, hw - aa, abs(p.x)) * step(0.001, u) * step(u, 0.999); c = c * 0.55 + vC * vec3(1.0, 0.92, 0.80) * (k * (2.4 + 3.6 * exp2(-pow(abs(p.x) / (hw + 1e-4), 2.0) * 3.0 - pow((u - 0.34) * 2.6, 2.0)))); }`, move: `${FLY} bool gold = iF.w > 1.5; float give = goAt(iL.x, iL.y), gg = give * give * (3.0 - 2.0 * give), rest = uSort < 1.0 ? 0.0 : 1.0;
  light *= lamp * breath(iL.y) * (gold ? mix(1.0, 0.0, smoothstep(0.80, 1.0, uHand.w)) * (uSort < 1.0 || uWave >= 0.0 ? waveAt(iL.x).x : 1.0) : uDim * waveAt(iL.x).x) * rest; r *= mix(1.5, 1.0, go) * (0.7 + 0.3 * lamp) * (gold ? 1.7 : 1.0); vGo = go; if (gold) { P = mix(P, uHand.xyz, step(1e-3, uHand.w)); vGo = uHand.w > 0.0 ? 0.0 : go; }
  if (gg > 0.0) { // (its spark on the way to the middle, where the ovary comes out of all of them)
    float tc = cos(uTurn), ts = sin(uTurn), h1 = fract(iL.y * 91.7) * 2.0 - 1.0, h2 = fract(iL.y * 37.3 + iL.x * 11.0) * 6.2831853, hr = sqrt(1.0 - h1 * h1); vec3 b = vec3(0.86 * h1, 0.50 * hr * sin(h2), 0.40 * hr * cos(h2) - 2.0), to = vec3(tc * b.x - ts * b.z, b.y + uDown, ts * b.x + tc * b.z), hd = vec3(0.0, uDown, 0.0);
    P = mix(P, to, gg); P.y += (0.5 + 0.5 * iL.y) * sin(3.14159 * gg) * 0.6; float hl = length(P - hd); P = hd + (P - hd) * (sqrt(hl * hl + 0.9 * smoothstep(2.0, 0.6, hl)) / max(hl, 1e-3)); vGo = 0.0; r *= 1.0 - 0.45 * gg; light *= (1.0 + 0.8 * gg) * (1.0 - smoothstep(0.90, 1.0, give)); }

  if (iL.w > 1.5) { vec3 ey = fxEye(); float st = iL.z; P.y = 2.0 * st - P.y; float s = (ey.y - st) / max(ey.y - P.y, 1e-3); P = mix(ey, P, s); r *= s; light *= 0.26 * go * (1.0 - smoothstep(0.0, 0.15, gg)) * step(uHand.w, 0.001 + step(iF.w, 1.5)); if (uAR > 0.5 || ey.y < st + 0.12) light = 0.0; P += normalize(ey - P) * 0.05; }
  else P += normalize(fxEye() - P) * 0.03;` }); vonly(glow.material); give(glow.geometry, true); glow.renderOrder = 48;
  for (let i = 0; i < N; i++) { const q = at(i); for (const j of [i, i + N]) { glow.at.iPos.set([q[0], q[1] + .020, q[2], .095], 4 * j); glow.at.iCol.set(i === FOL ? [255, 190, 96, 235] : [255, 205, 138, 150], 4 * j); } } glow.sent(); set.group.add(glow);
  { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, -1, 1, 0, -1, 1, 0, 1, -1, 0, 1], 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3)); g.setIndex([0, 2, 1, 0, 3, 2]); const A = new Float32Array(4 * N), C = new Float32Array(3 * N); for (let i = 0; i < N; i++) { const q = at(i); A.set([q[0], q[1], q[2], .22], 4 * i); C.set([P[i].lo - .010, P[i].hi, P[i].sl], 3 * i); } g.setAttribute('iP', new THREE.InstancedBufferAttribute(A, 4)); g.setAttribute('iR', new THREE.InstancedBufferAttribute(C, 3)); give(g); g.instanceCount = N;
    const m = FX.add(FX.solid(set, { geo: g, uniforms: U, head: 'LAY_V\n' + HEAD + 'varying vec4 vQ;', move: 'vQ = vec4(position.xz, iR.xy); float lamp = smoothstep(0.90, 1.0, uSort) * waveAt(iL.x).x * (1.0 - 0.8 * goAt(iL.x, iL.y)) * lampAt(iL.x) * breath(iL.y) * (iF.w > 1.5 ? 1.3 * (1.0 - smoothstep(0.0, 0.3, 1.0 - uDim)) : uDim) * (iF.w > 0.5 ? smoothstep(0.80, 1.0, uRing) : 1.0), rr = length(iP.xz); p = iP.xyz + position * iP.w; p.y += 0.002 + iR.z * dot(position.xz * iP.w, vec2(-iP.z, iP.x) / rr); vTint = lamp; if (lamp <= 0.0 || fxEye().y < iP.y + 0.12) on = 0.0;', body: 'float q = dot(vQ.xy, vQ.xy); if (q > 1.0) discard; float R = length(vP.xz); if (R < vQ.z || R > vQ.w) discard; float e = 1.0 - q; e *= e; vec3 c = WARM * (vTint * e * (0.018 * exp2(-q * 2.0) + 0.16 * exp2(-q * 19.0))); gl_FragColor = vec4(fxFin(c * vOn * mix(1.0, 1.6, uAR)), 0.0); return;', side: THREE.DoubleSide }));
    m.vertexShader = m.vertexShader.replace('LAY_V', 'attribute vec4 iP, iL, iF; attribute vec3 iR; varying float vTint;'); m.fragmentShader = m.fragmentShader.replace('LAY_V', 'varying float vTint;'); m.polygonOffset = true; m.polygonOffsetFactor = -1; m.polygonOffsetUnits = -8; const e = new THREE.Mesh(g, m); e.frustumCulled = false; e.renderOrder = 42; set.group.add(e); }
  yield;
  // ================================================================ the one that is followed: a slide of the ring like the others till they go dark; then out to you, its slice fading from the glass, and down to lie where the bench's slide lies
  const bench = typeof GL !== 'undefined' && GL.sets && GL.sets.bench && GL.sets.bench.api ? GL.sets.bench.api() : null, LIE = Object.assign({ at: [.86, -.38, .12], long: .80 }, bench && bench.slide), F = P[FOL], ONE = slab(1, (i, A, B) => { A.fill(0); B.set([0, tiles[FOL], F.s * F.side, 0], 0); });
  const uOne = { uShow: { value: new THREE.Vector4(1, 1, 0, 0) }, uTis: { value: 1 }, uInv: { value: new THREE.Matrix4() } };   // (uShow: how full of light, how bright, how far the wave has passed it, its place in the order)
  const one = new THREE.Mesh(ONE, FX.over(glassy(ONE, { uniforms: uOne, move: `vQ = vec3(position.x, position.y + ${(H / 2).toFixed(4)}, position.z); vL = normal; vI = iS; vR = vec2(uShow.x, 0.0); vWv = uShow.yzw; vE = (uInv * vec4(fxEye(), 1.0)).xyz + vec3(0.0, ${(H / 2).toFixed(4)}, 0.0);`,
    body: 'vec3 nn = normalize(vN); vec4 s = fxSlide(vWv.x, vR.x, 0.0); s.rgb += textureLod(uEnv, reflect(-V, nn), 1.5).rgb * 0.05 * (1.0 - TIS); gl_FragColor = vec4(fxFin(s.rgb * uA), s.a * uA); return;' }))), uShow = uOne.uShow.value; one.frustumCulled = false; one.renderOrder = 47.5; one.matrixAutoUpdate = false; set.group.add(one);
  for (const k of ['vertexShader', 'fragmentShader']) one.material[k] = one.material[k].replace('void main()', 'uniform vec4 uShow; uniform mat4 uInv;\nvoid main()');
  const UP = new THREE.Vector3(0, 1, 0), Q0 = new THREE.Quaternion(), Q1 = new THREE.Quaternion(), Q2 = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0))), QT = new THREE.Quaternion(), E1 = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), hand = glow.material.uniforms.uHand.value, Q = { x: 0, y: 0, z: 0, s: 1, q: 1, c: 1, n: 0 };
  // (GL.seat: the tools' pictures from the headset's seat, src/pages.mjs)
  const seated = () => (typeof XR !== 'undefined' && XR.on) || (typeof GL !== 'undefined' && !!GL.seat), sst = (a, b, x) => smooth(clamp((x - a) / (b - a), 0, 1)), exp2 = x => Math.pow(2, x);
  // k: how far it has gone (people_pick); down: how high your eyes are; turn: how far the ring is turned; sort, wave: the ring's own numbers
  function pose(k, down, turn, sort) {   // (Q: its place, turn and size in the scene's own frame)
    // in the ring: the same sums as its fellows' (PUT)
    let x = F.x, y = F.y, z = F.z, tw = F.a, q = 1; if (sort < 1) { q = smooth(clamp(sort * 1.7 - .7 * F.j[3], 0, 1)); const A = F.a0 + F.j[0] * (1 - q), up = Math.sin(Math.PI * q), RR = lerp(F.j[1], F.R, q) - .35 * up * ((F.j[3] * 5.3) % 1); x = RR * Math.sin(A); y = lerp(F.j[2], F.y, q) + (.22 + .40 * ((F.j[3] * 9.1) % 1)) * up; z = -RR * Math.cos(A); tw -= F.j[0] * (1 - q) - .9 * up * (F.j[3] - .5); }
    const u = smooth(k), c = Math.cos(turn), n = Math.sin(turn), wx = c * x + n * z, wz = -n * x + c * z;   // (where that is when the ring's turn is taken out: the scene's own frame, which the bench shares)
    const v = 1 - u, a = v * v * v, b = 3 * v * v * u, d = 3 * v * u * u, e = u * u * u, M1 = [wx * .55, down + .10, wz * .55 - .35], M2 = [.35, down + .12, -BACK + .25], A2 = [LIE.at[0], LIE.at[1] + down, LIE.at[2] - BACK];
    const px = a * wx + b * M1[0] + d * M2[0] + e * A2[0], py = a * (y + H / 2) + b * M1[1] + d * M2[1] + e * A2[1], pz = a * wz + b * M1[2] + d * M2[2] + e * A2[2], sc = lerp(1, LIE.long / H, sst(.35, 1, k));
    Q0.setFromAxisAngle(UP, tw + turn); Q1.setFromEuler(E1.set(-.20, .18, .10)); QT.copy(Q0); if (u > 0) { if (u < .5) QT.slerp(Q1, sst(0, .5, u)); else QT.copy(Q1).slerp(Q2, sst(.5, 1, u)); }
    Q.x = px; Q.y = py; Q.z = pz; Q.s = sc; Q.q = q; Q.c = c; Q.n = n; return Q;
  }
  function take(k, down, turn, sort, wave, on, t) {
    const { x: px, y: py, z: pz, s: sc, q, c, n } = pose(k, down, turn, sort);
    one.position.set(c * px - n * pz, py, n * px + c * pz); one.quaternion.setFromAxisAngle(UP, -turn).multiply(QT); one.scale.setScalar(sc); one.updateMatrix(); uOne.uInv.value.copy(one.matrix).invert();
    const kk = F.on, dw = wave * 1.16 - .05 - kk, wv = wave < 0 ? 1 : lerp(.13, .85 + 2.3 * exp2(-Math.max(dw, 0) * 26), sst(-.012, .016, dw)), fill = clamp((on - kk * .95 - .012) / .075, 0, 1) * sst(.86, 1, uRing.value);
    uShow.set(fill, (sort < 1 ? lerp(.62, wave < -.5 ? .55 : .13, q) + .75 * Math.sin(Math.PI * q) : wv) * (1 + .05 * Math.sin(t * 1.1)) * (1 + .75 * sst(0, .25, k)), wave < 0 ? 0 : sst(0, .05, dw), kk); uOne.uTis.value = 1 - sst(.12, .44, k);
    // its gold light stays at its foot, inside the glass
    _p.set(F.side * (.058 + .014 * F.s) * (1 - .6 * sst(0, .3, k)), -H / 2 + .020, .066 * (1 - sst(0, .3, k))).applyQuaternion(one.quaternion).multiplyScalar(sc).add(one.position); hand.set(_p.x, _p.y, _p.z, k > .001 ? Math.max(k, .002) : 0);
  }
  // (in a headset your panel hangs in the ring's opening, 40 degrees to the left: the youngest stand just to the right of it and the ages go round you from there, read from left to right)
  const SEAT = 222 * D2R;
  // your own floor: in a headset the slides stand on your real one, whatever your height
  const down = () => (typeof XR !== 'undefined' && XR.on && GL.world && GL.rig ? clamp(GL.rig.position.y / Math.max(.2, GL.world.scale.y), .8, 2) : EYE);
  const spot = (deg, y = .75, R = 3.4) => [R * Math.sin(deg * D2R), y, -R * Math.cos(deg * D2R)], YOUNG = spot(-152, 1.25), OLD = spot(152, 1.25);
  return Object.assign(set, {
    mood: { top: '#04060d', low: '#04070c', pool: '#090f19', size: 1.6, up: -.05 },
    params: { people_on: 0, people_ring: 1, people_pick: 0, people_walk: 0, people_sort: 1, people_wave: -1, people_give: 0 },
    update(S, t) {
      const h = down(), hs = seated(), k = clamp(S.people_pick, 0, 1), w = hs ? SEAT : D2R * (35 * clamp(S.people_walk, -1, 1) - 82 * smooth(clamp(k / .5, 0, 1)));   // (on the page the dark ring turns till the one that is lit stands before the camera)
      set.group.position.set(0, -h, BACK); set.group.rotation.y = w; uDown.value = h; uTurn.value = w;
      uRing.value = clamp(S.people_ring, 0, 1); uOn.value = Math.min(clamp(S.people_on, 0, 1) * 1.02, .10 + 1.3 * Math.max(0, uRing.value - .2));   // (those that do not come from a scar wait until the scars have gone)
      uHere.value = set.wall = smooth(clamp((uRing.value - .08) / .30, 0, 1)); uSort.value = clamp(S.people_sort, 0, 1); uWave.value = S.people_wave; uGive.value = clamp(S.people_give, 0, 1);
      uDim.value = (1 - .965 * smooth(clamp(k / .45, 0, 1))) * (hs || !(S.people_sort < 1 || S.people_wave >= 0) ? 1 : 1.45);   // (seen whole from the page they are small: more light)
      take(k, h, w, uSort.value, uWave.value, uOn.value, t || 0);
    },
    anchors: { center: [0, EYE, 0], young: YOUNG, old: OLD, front: spot(0, .9) },
    labels: [],
    // (diary: mark's own; pick: the bench's default; arc: low between them, for the walk; whole: all of them, the youngest at the left end, the oldest at the right; seat: where you sit in a headset, in the middle)
    cam: { default: [0, 11, 8.4, 0, .26, 1.6], ring: [0, 11, 8.4, 0, .26, 1.6], arc: [20, 3, 3, -2.92, -.90, -.41], whole: [0, 30, 12.4, 0, -.45, 1.8], order: [0, 25, 10.3, 0, -.55, 1.0], diary: [-4, 5, 4.9, 0, 0, 0], pick: [0, 14, 3.7, 0, -.05, 0], near: [8, 10, 1.6, -.57, -1.03, -1.46], seat: [0, 0, .1, 0, 0, 1.9] },
    xr: { unit: 1, seat: 'seat' },
    controls: [],
    explore: () => ({ people_on: 1, people_ring: 1, people_pick: 0, people_walk: 0, people_sort: 1, people_wave: -1, people_give: 0 }),
    api: () => ({ n: N, groups: GR.map(g => g.n), stop: (at, q) => { const h = down(), w = seated() ? SEAT : -82 * D2R; pose(.5, h, w, 1); at.set(Q.x, Q.y - h, Q.z + BACK); q.copy(QT); return Q.s * H; } }),   // (stop: where the followed slide stands half way, and how long it is there: the bench takes it from there)
  });
});
SETS.people.prep = ms => MODELS.prep('people', ms);
