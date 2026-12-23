// 255 people (src/README.md, "people"): a glass slide for each, upright in a great ring round you in four low steps, and by each one small warm light. They stand
// in the study's 20 age groups, the youngest behind you on the left, round the front, the oldest behind you on the right, a gap at your back: how many stand
// in a group is the study's (OVARY3D_DATA.groups); a group is a cluster, no column and no chart. Nobody is told apart: the slides are of one kind, no two of the
// smudges on them alike, the frosted ends empty; none can be picked, none has an age of its own, and no light ever goes out.
//   people_on    0 dark .. 1 all lit, one after another round the ring; a light first, then its slide fills with it from the foot up
//   people_ring  0 the first lights are where the scars are (sets/mark.js, its diary) .. 1 at their places in the ring
//   people_pick  0 .. 1  one more slide, clean and blank, of nobody, comes up in the middle and goes to where the bench's slide lies (sets/bench.js)
//   people_walk  -1 .. 1, 0 at rest  on the page the ring turns by up to 35 degrees under the low camera (view arc), which so walks along it; in a headset
//                it stands still: there you look round yourself
SETS.people = function (K) {
  const { THREE, clamp, smooth, lerp } = K, set = K.newSet('people'), fx = FX.of(set), M = MODELS.meta('people'), r = K.rng(255), GR = OVARY3D_DATA.groups, N = GR.reduce((s, g) => s + g.n, 0), EYE = 1.35, BACK = 2, D2R = Math.PI / 180;   // (metres; the floor at 0, the group hangs EYE lower. The ring's middle, where you sit in a headset, is BACK behind the middle of the scenes before and after: so those are before you as one hands over to the other, never round your head)
  fx.gain(1, 1, 1, 1).fog(9, 0);
  // ================================================================ where each stands
  // set down one by one, as people would: each where there is most room left in its cluster, on one of four low steps
  const STEP = [0, .24, .52, .84], EDGE = [3.32, 3.98, 4.66], MID = [2.98, 3.66, 4.33, 5.04], HALF = 154, GAP = 2.6, P = [];   // P: x, step, z, turn, order 0 to 1, row
  { const all = N + GAP * (GR.length - 1), A = u => (-HALF + 2 * HALF * u / all) * D2R; let u0 = 0;
    for (const g of GR) { const mine = []; for (let i = 0; i < g.n; i++) { let best = null, far = -1; for (let c = 0; c < 160; c++) { const row = Math.floor(4 * Math.pow(r(), .85)) % 4, R = MID[row] + .30 * (r() - .5), a = A(u0 + (g.n + .5) * r() + .9 * Math.sin(row * 2.1 + u0)); let d = 9; for (let k = Math.max(0, P.length - 40); k < P.length; k++) { const q = P[k], x = (a - q.a0) * Math.min(R, q.R), z = R - q.R; d = Math.min(d, Math.hypot(x, z * .42)); } if (d > far) { far = d; best = { row, R, a0: a }; } } P.push(best); mine.push(best); } mine.sort((p, q) => p.a0 - q.a0).forEach((p, i) => { p.k = (u0 + i + .5) / all; }); u0 += g.n + GAP; }
    for (const p of P) { p.x = p.R * Math.sin(p.a0); p.z = -p.R * Math.cos(p.a0); p.a = -p.a0 + .30 * (r() - .5); p.s = .02 + .98 * r(); p.side = r() < .5 ? -1 : 1; } P.sort((p, q) => p.k - q.k); for (const p of P) p.on = clamp(p.k + .07 * (r() - .5), 0, 1); }
  // the first lights come out of the scars: the white one, then the older ones round it
  const mark = typeof GL !== 'undefined' && GL.sets && GL.sets.mark && GL.sets.mark.api ? GL.sets.mark.api() : null, FIRST = mark && mark.old ? Math.min(24, mark.n + 1) : 15, from = i => { const q = i && mark && mark.old ? mark.old(i - 1) : [i ? 1.3 * Math.cos(i * 2.4) : 0, i ? 1.05 * Math.sin(i * 2.4) : 0, .06]; return [q[0], q[1], q[2] - BACK]; };
  const uOn = { value: 1 }, uRing = { value: 1 }, uDim = { value: 1 }, uDown = { value: EYE }, U = { uOn, uRing, uDim, uDown };
  const HEAD = `
uniform float uOn, uRing, uDim, uDown;
const vec3 WARM = vec3(1.0, 0.66, 0.30);
float lampAt(float k) { return smoothstep(k * 0.95, k * 0.95 + 0.05, uOn); }
float fillAt(float k) { return clamp((uOn - k * 0.95 - 0.012) / 0.075, 0.0, 1.0); }
float breath(float s) { return 1.0 + 0.05 * sin(uT * (0.90 + 0.35 * s) + s * 40.0); }
`;
  // ================================================================ the steps of the floor, dark polished stone, only just there, and the night over it: one mesh
  { const PR = [[0, 0], [1.4, 0], [2.4, 0], [EDGE[0] - .012, 0], [EDGE[0], .006], [EDGE[0], STEP[1] - .010], [EDGE[0] + .010, STEP[1]], [EDGE[1] - .002, STEP[1]], [EDGE[1], STEP[1] + .006], [EDGE[1], STEP[2] - .010], [EDGE[1] + .010, STEP[2]], [EDGE[2] - .002, STEP[2]], [EDGE[2], STEP[2] + .006], [EDGE[2], STEP[3] - .010], [EDGE[2] + .010, STEP[3]], [5.4, STEP[3]], [6.4, STEP[3]], [8.6, STEP[3]], [12.4, STEP[3]], [12.6, 1.5], [12.6, 2.4], [12.4, 3.8], [11.7, 6], [10.2, 8.6], [7.6, 11], [4, 12.6], [0, 13.1]], ns = 144, Q = [], V = [], I = [];
    PR.forEach(([R, y], i) => { for (let j = 0; j < ns; j++) { const a = j / ns * 2 * Math.PI; Q.push(R * Math.sin(a), y, -R * Math.cos(a)); const f = [4, 5, 8, 9, 12, 13].includes(i) ? 1 : 0; V.push(f ? -Math.sin(a) : 0, f ? 0 : 1, f ? Math.cos(a) : 0); if (i) { const b = (i - 1) * ns + j, c = (i - 1) * ns + (j + 1) % ns; I.push(b, c, b + ns, c, c + ns, b + ns); } } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(Q, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(V, 3)); g.setIndex(I);
    const m = FX.solid(set, { geo: g, side: THREE.DoubleSide, uniforms: U, head: HEAD, move: 'if (uAR > 0.5) on = 0.0;', body: `
  float R = length(vP.xz), A = atan(vP.x, -vP.z), k = A / ${(2 * HALF * D2R).toFixed(5)} + 0.5, L = lampAt(clamp(k, 0.0, 1.0)) * smoothstep(-0.02, 0.0, k) * smoothstep(1.02, 1.0, k) * uDim, up = abs(m.n.y), e = 1.0 - max(V.y, 0.0), fr = 0.04 + 0.96 * e * e * e * e * e;
  vec4 d = vec4(R) - vec4(${MID.map(v => v.toFixed(2)).join(', ')}); d = exp2(-d * d * 7.0); float near = d.x + d.y + d.z + d.w;
  vec3 c = vec3(0.0030, 0.0050, 0.0105) + vec3(0.0066, 0.0118, 0.0258) * fr;
  c += WARM * (L * mix(0.016 * exp2(-(vP.y < ${(STEP[1] - .004).toFixed(3)} ? vP.y : vP.y < ${(STEP[2] - .004).toFixed(3)} ? vP.y - ${(STEP[1] - .004).toFixed(3)} : vP.y - ${(STEP[2] - .004).toFixed(3)}) * 9.0), 0.0035 * near, up));
  // further out the floor is lost in the night; the night itself, a dome: near black overhead, a little blue low down, and warm where many lights stand before it
  float sky = vP.y - ${(STEP[3] + .02).toFixed(2)}, el = max(sky, 0.0) / length(vec2(R, sky)); vec3 nt = mix(vec3(0.0068, 0.0122, 0.0268), vec3(0.0029, 0.0050, 0.0118), smoothstep(0.0, 0.75, el)); c = mix(c, nt, smoothstep(5.0, 11.0, R) + step(1.0, vP.y) * (1.0 - smoothstep(5.0, 11.0, R)));
  c += vec3(0.60, 0.40, 0.30) * (0.017 * max(smoothstep(4.6, 11.0, R), step(1.0, vP.y)) * exp2(-el * 9.0) * uDim * lampAt(clamp(k, 0.0, 1.0)) * smoothstep(-0.09, 0.05, k) * smoothstep(1.09, 0.95, k)); c = c * vOn + vBk * (1.0 - vOn); gl_FragColor = vec4(fxFin(c), 1.0); return;` });
    const e = new THREE.Mesh(g, m); e.frustumCulled = false; e.renderOrder = 40; set.group.add(e); }
  // ================================================================ the slides, and once more upside down in the floor before them
  const PO = MODELS.arr('people', 'pos'), NO = MODELS.arr('people', 'nrm'), IX = MODELS.arr('people', 'idx'), tiles = Array.from({ length: 256 }, (_, i) => i).sort(() => r() - .5);
  const order = P.map((_, i) => i).sort((a, b) => Math.hypot(P[b].x, P[b].z) - Math.hypot(P[a].x, P[a].z));   // (the far ones first: what is laid over what)
  const slab = (n, fill) => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(PO), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(NO), 3)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(IX), 1)); const A = new Float32Array(4 * n), B = new Float32Array(4 * n); for (let i = 0; i < n; i++) fill(i, A, B); g.setAttribute('iP', new THREE.InstancedBufferAttribute(A, 4)); g.setAttribute('iS', new THREE.InstancedBufferAttribute(B, 4)); g.instanceCount = n; return g; };
  const RING = slab(N, (i, A, B) => { const p = P[order[i]]; A.set([p.x, STEP[p.row], p.z, p.a], 4 * i); B.set([p.on, tiles[order[i]], p.s * p.side, order[i] < FIRST ? 1 : 0], 4 * i); });
  const H = M.H, FROST = H * .80, GLASS = `
uniform sampler2D uTissue; varying vec3 vQ, vL, vE; varying vec2 vR; flat varying vec4 vI;
vec4 fxSlide(float lit, float full, float clean) {   // its light laid over what is behind it (premultiplied), in the slide's own frame: x across, y up from the foot, z to the middle of the ring
  float s = abs(vI.z), side = sign(vI.z), y = vQ.y, x = vQ.x, px = max(fwidth(vQ.x), fwidth(vQ.y)) + 1e-6, face = smoothstep(0.75, 0.95, abs(vL.z)), up = smoothstep(full * ${(1.3 * H).toFixed(3)} + 0.001, full * ${(1.3 * H).toFixed(3)} - 0.12, y);
  vec3 I = normalize(vQ - vE), lp = vec3(side * (0.058 + 0.014 * s), 0.024, 0.066), w = lp - vQ; float lx = abs(x - lp.x), way = lx + y;
  vec2 b = vec2(${(M.W / 2).toFixed(4)} - abs(x), ${H.toFixed(4)} - y); float foot = smoothstep(0.004, 0.030, y), bd = min(b.x, b.y);
  // its light goes into the glass at the foot, runs up inside and leaves by the ground edge: warm and strong near the light, paler and greener the longer the way
  float line = max((1.0 - smoothstep(0.0012 + 0.5 * px, 0.0030 + 1.3 * px, bd)) * min(1.0, 0.0042 / px + 0.35) * mix(0.25, 1.0, foot), (1.0 - face) * foot), bleed = exp2(-bd * 150.0), run = exp2(-way * 6.5), uneven = 0.78 + 0.22 * sin(y * 23.0 + s * 60.0) * sin(y * 9.0 + s * 31.0 + x * 40.0);
  vec3 ec = mix(vec3(0.34, 0.62, 0.60), vec3(1.0, 0.68, 0.34), clamp(1.25 * run, 0.0, 1.0)) * ((0.095 + 1.5 * run * run + 0.30 * run) * uneven);
  vec3 c = ec * (line + 0.13 * bleed * face) * up * lit; float a = line * 0.45 * up;
  // the frosted end, empty: what light has come up through the glass stays in it
  float fd = y - ${FROST.toFixed(4)}, fe = smoothstep(-0.7 * px, 0.7 * px, fd) * face * (1.0 - line); c += (mix(vec3(0.40, 0.56, 0.66), vec3(1.0, 0.72, 0.46), 0.55) * (0.022 + 0.135 * exp2(-max(fd, 0.0) * 24.0) + 0.05 * exp2(-b.x * 110.0) + 0.03 * exp2(-b.y * 90.0))) * (fe * up * lit); a += 0.34 * fe * up;
  // the slice, under its cover glass
  if (clean < 0.5) { vec2 q = vec2(x, y - ${(H * .43).toFixed(4)}), cg = vec2(${(M.W / 2 - .0095).toFixed(4)}, ${(H * .255).toFixed(4)}) - abs(q); float cd = abs(min(cg.x, cg.y)); c += ec * ((1.0 - smoothstep(0.2 * px, 1.4 * px, cd)) * min(1.0, 0.0022 / px) * face * 0.30 * up * lit);
    float id = floor(vI.y + 0.5), fl = floor(id / 64.0), t8 = mod(id, 8.0), t9 = floor(mod(id, 64.0) / 8.0), ta = (s - 0.5) * 0.9, sz = ${(H * .325).toFixed(4)} * (0.86 + 0.28 * fract(s * 13.0)); q -= vec2(fract(s * 29.0) - 0.5, (fract(s * 53.0) - 0.5) * 3.0) * 0.012; vec2 u = vec2(cos(ta) * q.x - sin(ta) * q.y, sin(ta) * q.x + cos(ta) * q.y) / vec2(sz * 0.82, sz); if (mod(fl, 2.0) > 0.5) u.x = -u.x; if (fl > 1.5) u.y = -u.y;
    vec4 t = texture2D(uTissue, vec2((clamp(u.x, -0.5, 0.5) * 0.985 + 0.5 + t8) / 8.0, 1.0 - (clamp(u.y, -0.5, 0.5) * 0.985 + 0.5 + t9) / 8.0)); float la = t.a * face * (1.0 - line) * step(max(abs(u.x), abs(u.y)), 0.5); vec3 tc = t.rgb * t.rgb; tc = mix(vec3(dot(tc, vec3(0.3, 0.5, 0.2))), tc, 0.66); tc = tc * (0.55 + 1.35 * tc.g) * 1.45 + 0.02;
    float near = 0.0042 / (dot(w, w) + 0.0060); c = c * (1.0 - 0.8 * la) + tc * (vec3(1.0, 0.75, 0.50) * (1.30 * near + 0.085) + vec3(0.030, 0.050, 0.085)) * (la * up * lit); a = mix(a, 0.72, la * up); }
  // the light seen again in the polished face: once in its front, once, a little further in, in its back
  float cz = abs(I.z), f = 1.0 - cz; f = 0.045 + 0.955 * f * f * f * f * f; vec3 R = vec3(I.xy, -I.z);
  if (clean < 0.5) { float t = max(dot(w, R), 0.0), d2 = dot(w, w) - t * t; vec3 w2 = w + vec3(0.0, 0.0, 0.017); float t2 = max(dot(w2, R), 0.0), d3 = dot(w2, w2) - t2 * t2; c += vec3(1.0, 0.70, 0.38) * ((exp2(-d2 * 9000.0) * 1.5 + 0.10 * exp2(-d2 * 700.0) + exp2(-d3 * 12000.0) * 0.6) * f * 2.6 * face * step(0.0, vL.z) * up * lit); }
  float sh = exp2(-pow((R.x * 0.9 + R.y * 0.55 + (s - 0.5) * 0.7) * 3.2, 2.0)); c += vec3(0.07, 0.10, 0.155) * (f * (0.5 + 2.6 * sh * fract(s * 17.0))) * face * up * (0.5 + 0.5 * lit); a += f * 0.3 * up * face;
  return vec4(c, min(a, 1.0));
}
`, SV = 'attribute vec4 iP, iS;', ST = { uTissue: { value: MODELS.tex('people', 'tissue') } };
  const PUT = `
  float full = fillAt(iS.x) * mix(1.0, smoothstep(0.86, 1.0, uRing), iS.w), ca = cos(iP.w), sa = sin(iP.w); vQ = vec3(position.x, position.y + ${(H / 2).toFixed(4)}, position.z); vL = normal; vI = iS;
  vec3 g = vec3(ca * vQ.x + sa * vQ.z, vQ.y, -sa * vQ.x + ca * vQ.z); float st = iP.y * (1.0 - uAR); n = vec3(ca * normal.x + sa * normal.z, normal.y, -sa * normal.x + ca * normal.z); if (full <= 0.0) on = 0.0; vR = vec2(full, 0.0); { vec3 e = fxEye() - vec3(iP.x, st, iP.z); vE = vec3(ca * e.x - sa * e.z, e.y, sa * e.x + ca * e.z); }`;
  const glassy = (g, o) => { const m = FX.solid(set, { geo: g, uniforms: Object.assign({}, U, ST, o.uniforms), head: 'PEOPLE_V\n' + HEAD + GLASS, move: o.move, last: o.last, body: o.body, side: o.side }); m.vertexShader = m.vertexShader.replace('PEOPLE_V', '#define fwidth(x) 0.0\n' + SV); m.fragmentShader = m.fragmentShader.replace('PEOPLE_V', ''); return m; };
  { const m = FX.over(glassy(RING, { move: PUT + ' p = vec3(iP.x, st, iP.z) + g;', body: 'vec4 s = fxSlide(breath(abs(vI.z)) * uDim, vR.x, 0.0); gl_FragColor = vec4(fxFin(s.rgb * uA), s.a * uA); return;' })), e = new THREE.Mesh(RING, m); e.frustumCulled = false; e.renderOrder = 61; set.group.add(e); }
  { // in the floor: each point where the look at its mirror image meets the step it stands on
    const m = FX.add(glassy(RING, { side: THREE.BackSide, move: PUT + ' vQ.y = min(vQ.y, 0.36); g.y = vQ.y; vE.y = -vE.y; vec3 mq = vec3(iP.x, st - g.y, iP.z) + vec3(g.x, 0.0, g.z), ey = fxEye(); float ms = (ey.y - st) / max(ey.y - mq.y, 1e-3); p = mix(ey, mq, ms); p.y = st + 0.0015; n.y = -n.y; if (uAR > 0.5 || ey.y < st + 0.05) on = 0.0; vR.y = st;',
      body: 'float R = length(vP.xz), lo = vR.y < 0.1 ? 0.0 : vR.y < 0.3 ? 3.335 : vR.y < 0.55 ? 3.995 : 4.675; if (R < lo) discard; float e = 1.0 - max(V.y, 0.0), fr = 0.10 + 0.90 * e * e * e * e; vec4 s = fxSlide(breath(abs(vI.z)) * uDim, vR.x, 0.0); gl_FragColor = vec4(fxFin(s.rgb * (fr * 1.1 * uA * (1.0 - vQ.y / 0.36) * exp2(-vQ.y * 1.6))), 0.0); return;' })), e = new THREE.Mesh(RING, m); e.frustumCulled = false; e.renderOrder = 57; m.polygonOffset = true; m.polygonOffsetFactor = -2; m.polygonOffsetUnits = -20; set.group.add(e); }
  // ================================================================ the lights: a drop of glass with a flame's light in it, its glow, the light it lays on the floor
  const LV = Float32Array.from({ length: 4 * N }), FV = new Float32Array(4 * N), at = i => { const p = P[i], c = Math.cos(p.a), s = Math.sin(p.a), x = p.side * (.058 + .014 * p.s), z = .066; return [p.x + c * x + s * z, STEP[p.row], p.z - s * x + c * z]; };
  P.forEach((p, i) => { const f = i < FIRST ? from(i) : [0, 0, 0]; FV.set([f[0], f[1], f[2], i < FIRST ? 1 : 0], 4 * i); LV.set([p.on, p.s, STEP[p.row], i / N], 4 * i); });
  const give = (g, two) => { const a = new Float32Array(4 * N * (two ? 2 : 1)), b = new Float32Array(a.length); for (let k = 0; k < (two ? 2 : 1); k++) { a.set(LV, 4 * N * k); b.set(FV, 4 * N * k); } if (two) for (let i = N; i < 2 * N; i++) a[4 * i + 3] = 2; g.setAttribute('iL', new THREE.InstancedBufferAttribute(a, 4)); g.setAttribute('iF', new THREE.InstancedBufferAttribute(b, 4)); };
  // (a light on its way from its scar: up a little, round your head, never past it, and down into its place)
  const FLY = `float lamp = lampAt(iL.x), fly = clamp(uRing * 1.35 - 0.35 * fract(iL.y * 7.0), 0.0, 1.0), go = iF.w > 0.5 ? fly * fly * (3.0 - 2.0 * fly) : 1.0; P.y = mix(P.y, P.y - iL.z, uAR); if (iF.w > 0.5) { vec3 a = iF.xyz + vec3(0.0, uDown, 0.0), hd = vec3(0.0, uDown, 0.0); P = mix(a, P, go); P.y += 0.55 * sin(3.14159 * go); float hl = length(P - hd); P = hd + (P - hd) * (sqrt(hl * hl + 0.8 * smoothstep(2.2, 0.6, hl)) / max(hl, 1e-3)); }`;
  const vonly = m => { m.vertexShader = m.vertexShader.replace('PEOPLE_L', 'attribute vec4 iL, iF;'); m.fragmentShader = m.fragmentShader.replace('PEOPLE_L', ''); };
  const glow = FX.glow(set, 2 * N, { light: 1, fall: 9, uniforms: U, head: 'PEOPLE_L\nvarying float vGo;\n' + HEAD, body: `{ vec2 p = vQ * 0.105 - vec2(0.0, 0.004); c *= mix(1.0, smoothstep(-0.026, 0.012, p.y), vGo); float u = clamp((p.y + 0.013) / 0.036, 0.0, 1.0), hw = 0.0205 * sqrt(u) * pow(1.0 - u, 0.72), aa = 0.0012 + fwidth(p.x), k = smoothstep(hw + aa, hw - aa, abs(p.x)) * step(0.001, u) * step(u, 0.999); c = c * 0.55 + vC * vec3(1.0, 0.92, 0.80) * (k * (2.4 + 3.6 * exp2(-pow(abs(p.x) / (hw + 1e-4), 2.0) * 3.0 - pow((u - 0.34) * 2.6, 2.0)))); }`, move: `${FLY} light *= lamp * breath(iL.y) * uDim; r *= mix(1.5, 1.0, go) * (0.7 + 0.3 * lamp); vGo = go;
  if (iL.w > 1.5) { vec3 ey = fxEye(); float st = iL.z * (1.0 - uAR); P.y = 2.0 * st - P.y; float s = (ey.y - st) / max(ey.y - P.y, 1e-3); P = mix(ey, P, s); r *= s; light *= 0.26 * go; if (uAR > 0.5 || ey.y < st + 0.05) light = 0.0; P += normalize(ey - P) * 0.05; }
  else P += normalize(fxEye() - P) * 0.03;` }); vonly(glow.material); give(glow.geometry, true); glow.renderOrder = 62;
  for (let i = 0; i < N; i++) { const q = at(i); for (const j of [i, i + N]) { glow.at.iPos.set([q[0], q[1] + .020, q[2], .105], 4 * j); glow.at.iCol.set([255, 205, 138, 150], 4 * j); } } glow.sent(); set.group.add(glow);
  { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, -1, 1, 0, -1, 1, 0, 1, -1, 0, 1], 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3)); g.setIndex([0, 2, 1, 0, 3, 2]); const A = new Float32Array(4 * N); for (let i = 0; i < N; i++) { const q = at(i); A.set([q[0], q[1], q[2], .30], 4 * i); } g.setAttribute('iP', new THREE.InstancedBufferAttribute(A, 4)); give(g); g.instanceCount = N;
    const m = FX.add(FX.solid(set, { geo: g, uniforms: U, head: 'LAY_V\n' + HEAD + 'varying vec3 vQ;', move: 'vQ = vec3(position.xz, iL.z); float lamp = lampAt(iL.x) * breath(iL.y) * uDim * (iF.w > 0.5 ? smoothstep(0.80, 1.0, uRing) : 1.0); p = vec3(iP.x, iP.y * (1.0 - uAR) + 0.002, iP.z) + position * iP.w; vTint = lamp; if (lamp <= 0.0) on = 0.0;', body: 'float q = dot(vQ.xy, vQ.xy); if (q > 1.0) discard; float R = length(vP.xz), lo = vQ.z < 0.1 ? 0.0 : vQ.z < 0.3 ? 3.335 : vQ.z < 0.55 ? 3.995 : 4.675, hi = vQ.z < 0.1 ? 3.315 : vQ.z < 0.3 ? 3.975 : vQ.z < 0.55 ? 4.655 : 9.0; if (uAR < 0.5 && (R < lo || R > hi)) discard; float e = 1.0 - q; e *= e; vec3 c = WARM * (vTint * e * (0.020 * exp2(-q * 3.0) + 0.16 * exp2(-q * 34.0))); gl_FragColor = vec4(fxFin(c * vOn * mix(1.0, 1.6, uAR)), 0.0); return;' }));
    m.vertexShader = m.vertexShader.replace('LAY_V', 'attribute vec4 iP, iL, iF; varying float vTint;'); m.fragmentShader = m.fragmentShader.replace('LAY_V', 'varying float vTint;'); m.polygonOffset = true; m.polygonOffsetFactor = -1; m.polygonOffsetUnits = -8; const e = new THREE.Mesh(g, m); e.frustumCulled = false; e.renderOrder = 56; set.group.add(e); }
  // ================================================================ one slide more: clean, blank, of nobody. Up out of the dark middle, towards you, and down to lie where the bench's slide lies
  const bench = typeof GL !== 'undefined' && GL.sets && GL.sets.bench && GL.sets.bench.api ? GL.sets.bench.api() : null, LIE = Object.assign({ at: [.86, -.38, .12], long: .80 }, bench && bench.slide), ONE = slab(1, (i, A, B) => { A.fill(0); B.set([0, 0, .4, 0], 0); });
  const one = new THREE.Mesh(ONE, FX.over(glassy(ONE, { uniforms: { uShow: { value: 0 } }, move: `vQ = vec3(position.x, position.y + ${(H / 2).toFixed(4)}, position.z); vL = normal; vI = iS; vR = vec2(1.0, 0.0); vE = vec3(0.0, 0.3, 3.0);`,
    body: 'vec3 nn = normalize(vN); vec4 s = fxSlide(1.7, 1.0, 1.0); s.rgb += textureLod(uEnv, reflect(-V, nn), 1.5).rgb * 0.06; gl_FragColor = vec4(fxFin(s.rgb * uA * uShow), s.a * uA * uShow); return;' }))), uShow = one.material.uniforms.uShow; one.frustumCulled = false; one.renderOrder = 63; set.group.add(one);
  one.material.vertexShader = one.material.vertexShader.replace('PEOPLE_U', ''); one.material.fragmentShader = one.material.fragmentShader.replace('void main()', 'uniform float uShow;\nvoid main()');
  const QY = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), Q0 = new THREE.Quaternion(), Q1 = new THREE.Quaternion().setFromEuler(new THREE.Euler(-.25, .35, .12)), Q2 = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0))), A0 = [-.15, .30, -2.35], A1 = [.10, 1.45, -1.55];
  function take(k, down, turn) {
    one.visible = k > .001; if (!one.visible) return; const A2 = LIE.at, u = smooth(k), v = 1 - u, w = [v * v, 2 * v * u, u * u]; uShow.value = smooth(clamp(k / .22, 0, 1));
    one.position.set(w[0] * A0[0] + w[1] * A1[0] + w[2] * A2[0], w[0] * A0[1] + w[1] * A1[1] + w[2] * (A2[1] + down), w[0] * A0[2] + w[1] * A1[2] + w[2] * (A2[2] - BACK)); one.scale.setScalar(lerp(1, LIE.long / H, smooth(clamp((k - .3) / .7, 0, 1))));
    if (turn) { const c = Math.cos(turn), n = Math.sin(turn), x = one.position.x, z = one.position.z; one.position.x = c * x - n * z; one.position.z = n * x + c * z; }   // (it does not turn with the ring)
    if (u < .5) one.quaternion.copy(Q0).slerp(Q1, smooth(2 * u)); else one.quaternion.copy(Q1).slerp(Q2, smooth(2 * u - 1)); if (turn) one.quaternion.premultiply(QY.setFromAxisAngle(UP, -turn));
  }
  // your own floor: in a headset the slides stand on your real one, whatever your height
  const down = () => (typeof XR !== 'undefined' && XR.on && GL.world && GL.rig ? clamp(GL.rig.position.y / Math.max(.2, GL.world.scale.y), .8, 2) : EYE);
  const spot = (deg, y = .75, R = 3.4) => [R * Math.sin(deg * D2R), y, -R * Math.cos(deg * D2R)];
  return Object.assign(set, {
    mood: { top: '#04060d', low: '#03050a', pool: '#0e1830', size: 1.6, up: -.05 },
    params: { people_on: 0, people_ring: 1, people_pick: 0, people_walk: 0 },
    update(S) { const h = down(), w = typeof XR !== 'undefined' && XR.on ? 0 : 35 * D2R * clamp(S.people_walk, -1, 1); set.group.position.set(0, -h, BACK); set.group.rotation.y = w; uDown.value = h; uOn.value = clamp(S.people_on, 0, 1) * 1.02; uRing.value = clamp(S.people_ring, 0, 1); const k = clamp(S.people_pick, 0, 1); uDim.value = 1 - .6 * smooth(k); take(k, h, w); },
    anchors: { center: [0, EYE, 0], young: spot(-138, .80), old: spot(138, .80), front: spot(0, .9) },
    labels: [],
    // (diary: mark's own; pick: the bench's default; arc: low between them, for the walk; whole: all of them, the youngest at the left end, the oldest at the right; seat: where you sit in a headset, in the middle)
    cam: { default: [0, 22, 4.9, 0, -.24, 1.66], ring: [0, 22, 4.9, 0, -.24, 1.66], arc: [20, 3, 3, -2.92, -.90, -.41], whole: [0, 41, 11.9, 0, -1.2, 2.1], diary: [-4, 5, 4.9, 0, 0, 0], pick: [0, 14, 3.7, 0, -.05, 0], near: [8, 10, 1.6, -.57, -1.03, -1.46], seat: [0, 0, .1, 0, 0, 1.9] },
    xr: { unit: 1, seat: 'seat' },
    controls: [],
    explore: () => ({ people_on: 1, people_ring: 1, people_pick: 0, people_walk: 0 }),
    api: () => ({ n: N, groups: GR.map(g => g.n) }),
  });
};
SETS.people.prep = ms => MODELS.prep('people', ms);
