// In the slime: the net of mucins on the lawn's hairs at the size of a virus, and the race in it (carpet.race). Units: 1 nm, the origin 7.15 um over WORLD.SITE. Sources, sizes and what is
// illustrative: notes/carpet.md. The net rides on the belt (BELT, sets/carpet.js), everything in it sways by one field (SWAY); viruses hang in it, stuck by their sugars. Ours is held by four strands;
// its scissors free it from one after the other (MARK.cut1, cut2, cut3, free), it sinks out of the slime and falls between the hairs, till the set virus has it at the skin, at the same place, in the same turn.
SETS.gel = function (K) {
  const { THREE } = K, set = K.newSet('gel'), f = FX.of(set), L = TRIP.level(set, SETS.gel.world), G = L.g, u1 = v => ({ value: v }), V3 = (x, y, z) => new THREE.Vector3(x, y, z), V4 = (a, b, c, d) => new THREE.Vector4(a, b, c, d);
  const sm = (a, b, x) => { x = (x - a) / (b - a); return x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x); }, mix = (a, b, t) => a + (b - a) * t, rnd = s => () => { s = Math.imul(s, 48271) % 2147483647; return (s & 0xffffff) / 16777216; };
  f.fog(3.9, .15); f.gain(1.15, 1.05, .9, 1.06);
  const UP = 7150, HOME = [0, 0, -60], U = { uBelt: u1(0), uW: u1(200) };
  // ------------------------------------------------------------------ the sway --
  // the slime gives and comes back, all of it together: the same on the card and here
  const SWAY = `
uniform highp float uBelt, uW;
vec3 gSway(vec3 p) { return vec3(6.0 * sin(p.y * 0.0031 + uT * 0.83) + 3.0 * sin(p.z * 0.0053 + uT * 0.51 + 1.0), 7.0 * sin(p.x * 0.0043 + uT * 0.97) + 4.0 * sin(p.z * 0.0061 - uT * 0.63 + 2.0), 5.0 * sin(p.x * 0.0037 - uT * 0.71 + p.y * 0.004)); }
float gHash(float x) { return fract(sin(x * 91.7) * 4371.13); }
`;
  const sway = (o, x, y, z, t) => { o[0] = x + 6 * Math.sin(y * .0031 + t * .83) + 3 * Math.sin(z * .0053 + t * .51 + 1); o[1] = y + 7 * Math.sin(x * .0043 + t * .97) + 4 * Math.sin(z * .0061 - t * .63 + 2); o[2] = z + 5 * Math.sin(x * .0037 - t * .71 + y * .004); return o; };
  // ------------------------------------------------------------------ who hangs in it --
  // [x, y, z, how it is turned, 1 near enough for its spikes one by one]; the first is ours, where it hangs
  const r0 = rnd(9021), OTHERS = [[-292, 118, -300, 1, 1], [318, -96, -430, 2, 1], [120, 300, -640, 3, 0], [-560, -190, -800, 4, 0], [660, 250, -980, 5, 0], [-240, 420, -1250, 6, 0], [-1050, 330, -1500, 7, 0], [1150, -120, -1650, 8, 0]];
  for (let i = 0; i < 15; i++) { const x = (r0() - .5) * 9000, z = -350 - 2900 * Math.pow(r0(), 1.4); OTHERS.push([x + Math.sign(x) * 700, -520 + 1250 * r0(), z, 9 + i, 0]); }
  // ------------------------------------------------------------------ the net --
  // long threads that wander through it, some side by side in ropes, thin links between them. None goes through a virus: it is pushed to its hooks; none hangs in the shaft ours falls through
  const BODY = [[...HOME, 112], ...OTHERS.map(o => [o[0], o[1], o[2], 60])];
  const push = p => { for (const b of BODY) { const x = p[0] - b[0], y = p[1] - b[1], z = p[2] - b[2], q = x * x + y * y + z * z; if (q > 9 * b[3] * b[3]) continue; const l = Math.sqrt(q) + 1e-6, k = Math.cbrt(l * l * l + b[3] ** 3) / l; p[0] = b[0] + x * k; p[1] = b[1] + y * k; p[2] = b[2] + z * k; }
    if (p[1] < 20) { const w = 105 * sm(20, -120, p[1]), x = p[0] - HOME[0], z = p[2] - HOME[2], l = Math.hypot(x, z) + 1e-6; if (l < 5 * w) { const k = Math.sqrt(l * l + w * w) / l; p[0] = HOME[0] + x * k; p[2] = HOME[2] + z * k; } } return p; };
  const SEG = [], NEAR = [], r1 = rnd(4711), g1 = () => (r1() + r1() + r1() - 1.5) * 1.15;
  // a thread through a place: its points, a step apart
  function wander(x, y, z, len, step, bend) {
    let az = (r1() < .5 ? 0 : Math.PI) + .75 * g1(), el = .55 * g1(); const half = dir => { const P = []; let q = [x, y, z], a = az + (dir < 0 ? Math.PI : 0), e = el * dir, wa = 0, we = 0; for (let s = step; s < len; s += step) { wa = wa * .86 + bend * g1(); we = we * .86 + bend * g1() - .012 * e; a += wa; e = Math.max(-1.1, Math.min(1.1, e + we)); q = [q[0] + step * Math.cos(a) * Math.cos(e), q[1] + step * Math.sin(e), q[2] + step * Math.sin(a) * Math.cos(e)]; P.push(q); } return P; };
    return [...half(-1).reverse(), [x, y, z], ...half(1)];
  }
  // its pieces: ends, their half widths, their tangents, a chance number, how pale
  function lay(P, w, seed, pale, to = SEG, round = 0) {
    if (round) P = P.map(([x, y, z]) => { const l = Math.hypot(x, z + 200) + 1e-6, k = Math.cbrt(l * l * l + round ** 3) / l; return [x * k, y, (z + 200) * k - 200]; });
    const n = P.length, own = typeof w === 'function';
    P = P.map(p => { p = push(p.slice()); p[1] = p[1] > 700 ? 700 + 400 * Math.tanh((p[1] - 700) / 400) : p[1] < -520 ? -520 - 280 * Math.tanh((-520 - p[1]) / 280) : p[1]; return p; });   // (the slime's own two faces bend it back)
    const W = i => (own ? w(i / (n - 1)) : w * Math.min(1, .12 + .3 * i, .12 + .3 * (n - 1 - i)) * sm(170, 60, P[i][2]));   // (it runs out thin; so does what comes near the cut)
    for (let i = 0; i + 1 < n; i++) { const a = P[i], b = P[i + 1], a0 = P[Math.max(0, i - 1)], b1 = P[Math.min(n - 1, i + 2)]; if (Math.max(a[2], b[2]) > 170) continue; to.push([...a, W(i), ...b, W(i + 1), (b[0] - a0[0]) / 2, (b[1] - a0[1]) / 2, (b[2] - a0[2]) / 2, seed, (b1[0] - a[0]) / 2, (b1[1] - a[1]) / 2, (b1[2] - a[2]) / 2, pale]); }
    return P;
  }
  const PTS = [];
  for (let i = 0; i < 78; i++) {
    const x = (r1() - .5) * 2600, y = -760 + 1780 * r1(), z = (Math.hypot(x, y) < 420 ? -230 : 150) - 1500 * Math.pow(r1(), .9), rope = r1() < .2 && Math.hypot(x, y) + (z > -260 ? 0 : 1e3) > 900, P = wander(x, y, z, 700 + 700 * r1(), 40, .075), sd = r1();
    const Q = lay(P, rope ? 9 + 8 * r1() : 2.6 + 1.2 * r1(), sd, .25 + .6 * r1()); if (!rope) for (let k = 1; k < Q.length; k += 3) PTS.push(Q[k]);
    if (rope || r1() < .45) { const n = rope ? 2 : 1; for (let c = 0; c < n; c++) { const a0 = 6.28 * r1(), b0 = 6.28 * r1(), far = 14 + 60 * r1(), tw = .16 + .1 * r1(); lay(P.map(([X, Y, Z], k) => { const o = (rope ? 9 : 5) + far * Math.pow(.5 + .5 * Math.sin(k * .16 + b0), 3), a = a0 + tw * k; return [X, Y + o * Math.cos(a), Z + o * Math.sin(a)]; }), rope ? 4 + 4 * r1() : 2.4, r1(), .25 + .6 * r1()); } }
  }
  for (let i = 0, n = 0; i < 9000 && n < 460; i++) { const a = PTS[Math.floor(r1() * PTS.length)], b = PTS[Math.floor(r1() * PTS.length)], d = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); if (d < 60 || d > 300) continue; n++; const sag = [.18 * d * g1(), .18 * d * g1() - .05 * d, .18 * d * g1()], w = 1.3 + 1.5 * r1(); lay([0, .25, .5, .75, 1].map(u => [0, 1, 2].map(k => a[k] + (b[k] - a[k]) * u + sag[k] * 4 * u * (1 - u))), u => w * (1 + 2.6 * Math.pow(Math.abs(2 * u - 1), 6)), r1(), .3 + .5 * r1()); }
  const INNER = SEG.length;
  for (let i = 0; i < 230; i++) { const x = (r1() - .5) * 15000, y = -800 + 1900 * r1(), z = 60 - 7200 * Math.pow(r1(), 1.25); lay(wander(x, y, z, 1400 + 2200 * r1(), 190, .11), 6 + 13 * Math.pow(r1(), 2), r1(), .2 + .6 * r1(), SEG, 1150); }
  // -- the threads: ribbons turned to the eye, lit as the round cords they stand for
  const attrs = (g, list, dyn) => { const A = ['iA', 'iB', 'iTa', 'iTb'].map(() => new Float32Array(4 * list.length)); list.forEach((s, i) => { for (let k = 0; k < 4; k++) for (let c = 0; c < 4; c++) A[k][4 * i + c] = s[4 * k + c]; }); ['iA', 'iB', 'iTa', 'iTb'].forEach((n, k) => { const a = new THREE.InstancedBufferAttribute(A[k], 4); if (dyn) a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, a); }); g.instanceCount = list.length; g.boundingSphere = new THREE.Sphere(V3(0, 0, 0), 1e5); return g; };
  const flat = (P, N, I) => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); return g; };
  const HEAD = SWAY + `
#ifdef attribute
attribute vec4 iA, iB, iTa, iTb; uniform float uHeld;
vec3 gAt(float s, out vec3 T) { float s2 = s * s, s3 = s2 * s; T = (6.0 * s2 - 6.0 * s) * (iA.xyz - iB.xyz) + (3.0 * s2 - 4.0 * s + 1.0) * iTa.xyz + (3.0 * s2 - 2.0 * s) * iTb.xyz; vec3 P = (2.0 * s3 - 3.0 * s2 + 1.0) * iA.xyz + (s3 - 2.0 * s2 + s) * iTa.xyz + (3.0 * s2 - 2.0 * s3) * iB.xyz + (s3 - s2) * iTb.xyz; if (uHeld < 0.5) { P += gSway(P); P.x += uBelt; } return P; }
#endif
varying vec3 vSide; varying vec4 vU;`;
  const HAZE = `{ vec3 e = fxEye() - vP; vBk = fxBack(normalize(mat3(uS) * -e)); vOn = uA * mix(1.0, fxFog(length(e)), uFogK.z); }`;
  const cordG = list => attrs(flat([-1, 0, 0, 1, 0, 0, -1, 1, 0, 1, 1, 0], Array(12).fill(.577), [0, 1, 2, 1, 3, 2]), list, list.length < 200);
  const REST = u1(1), over = [];   // (all but ours and what held it: let go once the fall has left it over the picture)
  const cord = held => { const list = held || SEG, g = cordG(list), m = FX.solid(set, { part: held ? undefined : REST, geo: g, rough: .22, coat: 1, wrap: .3, col: '#ffffff', side: THREE.DoubleSide, head: HEAD, fhead: 'uniform highp sampler2DArray uGrain;', uniforms: { ...U, uHeld: u1(held ? 1 : 0) }, move: 'vCol = vec4(1.0, 1.0, 1.0, uRM.x);', last: `
  { float s = position.y; vec3 T, P = gAt(s, T); float w = mix(iA.w, iB.w, s), sc = length((uSI * modelMatrix)[0].xyz); vP = (uSI * modelMatrix * vec4(P, 1.0)).xyz; vec3 E = fxEye() - vP, Tw = mat3(uSI * modelMatrix) * T, sd = cross(E, Tw); sd /= max(length(sd), 1e-6);
    float px = fxWide(fxClip(vP)), real = w * sc, few = clamp(real / (0.62 * px), 0.0, 1.0), wide = max(real, 0.62 * px) * smoothstep(gHash(iTa.w) * 0.9, gHash(iTa.w) * 0.9 + 0.1, few); wide *= smoothstep(1.12, 1.9, length(fxSeat() - vP));
    vP += sd * (wide * position.x); vV = fxEye() - vP; vSide = sd; vN = normalize(cross(Tw, sd)); if (dot(vN, vV) < 0.0) vN = -vN; vU = vec4(position.x, (iTa.w * 37.0 + s) * 40.0, w, iTb.w); vBake = vec4(1.0, 1.0, 0.0, 0.0); on = wide > 0.0 ? on : 0.0; ${HAZE} }`,
    body: `
  { float a = clamp(vU.x, -1.0, 1.0); vec3 T = normalize(cross(vN, vSide)), S = normalize(vSide); vec2 q = vec2(vU.y * 0.008, a * vU.z * 0.016 + vU.w * 7.0); vec4 g = texture(uGrain, vec3(q, 3.0)), g2 = texture(uGrain, vec3(q * vec2(1.3, 5.0) + 0.31, 1.0)); float thick = smoothstep(4.0, 10.0, vU.z);
    // wet and clear: what lies behind shows through it, golden; the light from above gathers on the side away from it; a wet line of light on top
    m.n = normalize(normalize(vN) * sqrt(max(1.0 - a * a, 0.03)) + S * (a + thick * 0.16 * (g2.x - 0.5) + 0.5 * (g.x - 0.5)) + T * (0.55 * (g.y - 0.5)));
    vec3 amber = mix(vec3(0.70, 0.36, 0.12), vec3(0.98, 0.78, 0.48), clamp(vU.w + 0.7 * (g.z - 0.5), 0.0, 1.0)); vec3 side = m.n - V * dot(m.n, V); float low = smoothstep(0.15, 0.95, -dot(side, normalize(uKey + vec3(0.0, 0.8, 0.0)))), body = 0.5 + 0.5 * a * a * a * a;
    m.col = amber * mix(0.42, 0.62, thick); m.open = 0.9; m.emi = amber * vBk * (0.95 - 0.55 * body) + amber * amber * (0.05 + 0.55 * low) * (0.7 + 0.6 * g.z); }` }); const e = new THREE.Mesh(g, m); e.frustumCulled = false; e.renderOrder = 1; G.add(e); return e; };
  const net = cord(); net.name = 'net';
  // -- the brush: the sugars that stand all round a thread, each a stalk and a round tip, both turned to the eye. position: round the thread, along the piece, how far out; normal: across, up, stalk or tip
  const tuft = (n, c = 7) => { const P = [], N = [], I = [], r = rnd(77 + n); for (let i = 0; i < n; i++) { const a = i * 2.399963 + .5 * r(), s = (i + .8 * r()) / n, l = .55 + .45 * r(); let o = P.length / 3; for (const y of [0, 1]) for (const x of [-1, 1]) { P.push(a, s, l); N.push(x, y, 0); } I.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); o += 4; P.push(a, s, l); N.push(0, 0, 1); for (let k = 0; k < c; k++) { P.push(a, s, l); N.push(Math.cos(k * 6.2832 / c), Math.sin(k * 6.2832 / c), 1); I.push(o, o + 1 + k, o + 1 + (k + 1) % c); } } return [P, N, I]; };
  const brush = (list, n, held) => { const g = attrs(flat(...tuft(n, 5)), list, !!held), m = FX.solid(set, { part: held ? undefined : REST, geo: g, rough: .34, coat: .5, wrap: .5, thin: .5, col: '#ffffff', side: THREE.DoubleSide, head: HEAD, uniforms: { ...U, uHeld: u1(held ? 1 : 0) }, move: 'vCol = vec4(1.0, 1.0, 1.0, uRM.x);', last: `
  { float s = position.y, sd = iTa.w, far = smoothstep(780.0, 420.0, uW); vec3 T, P = gAt(s, T); T = normalize(T); vec3 rf = abs(T.y) > 0.8 ? vec3(1.0, 0.0, 0.2) : vec3(0.0, 1.0, 0.2), n1 = normalize(cross(T, rf)), n2 = cross(T, n1); float h = gHash(position.x * 0.37 + sd * 13.0 + iA.x * 0.01), a = position.x + 6.28 * gHash(sd + iA.y * 0.013) + 0.10 * sin(uT * 2.3 + h * 40.0), w = mix(iA.w, iB.w, s);
    vec3 d = normalize(n1 * cos(a) + n2 * sin(a) + T * (0.7 * (h - 0.5) + 0.08 * sin(uT * 1.9 + h * 77.0))); float len = (w * 0.7 + mix(5.6, 8.6, uHeld) * position.z * (0.75 + 0.5 * h)) * far; mat3 M3 = mat3(uSI * modelMatrix); float sc = length(M3[0]);
    vec3 R = (uSI * modelMatrix * vec4(P, 1.0)).xyz, D = M3 * d, tip = R + D * len, E = fxEye() - tip; float el = length(E), rt = mix(1.3, 1.7, uHeld) * sc * (0.8 + 0.4 * h) * far * smoothstep(1.12, 1.9, length(fxSeat() - tip)); vec3 F = E / el;
    if (normal.z < 0.5) { vec3 side = normalize(cross(F, D)); vec3 at3 = mix(R, tip, normal.y); vP = at3 + side * (normal.x * rt * mix(0.42, 0.26, normal.y)); vN = normalize(F + side * normal.x * 0.8); vU = vec4(normal.y, h, 0.0, iTb.w); }
    else { vec3 X = normalize(cross(vec3(0.0, 1.0, 0.0), F)), Y = cross(F, X); vP = tip + (X * normal.x + Y * normal.y) * rt; vN = normalize(X * normal.x + Y * normal.y + F * 0.35 * (1.0 - dot(normal.xy, normal.xy)) + F * 0.12); vU = vec4(1.0, h, 1.0, iTb.w); }
    vV = fxEye() - vP; vSide = vec3(0.0); vBake = vec4(1.0, 1.0, 1.0, 0.0); on = rt > 0.0 ? on : 0.0; ${HAZE} }`,
    body: `{ m.col = mix(vec3(0.80, 0.50, 0.24), vec3(0.97, 0.62, 0.27), vU.z) * (0.80 + 0.35 * vU.y); m.open = mix(0.6, 1.0, vU.x); m.sun = m.open; m.thin = 0.6 * vU.z; m.emi = m.col * vec3(1.0, 0.72, 0.36) * (0.05 + 0.13 * vU.z); }` }); const e = new THREE.Mesh(g, m); e.frustumCulled = false; e.renderOrder = 1; G.add(e); return e; };
  { const at = SEG.slice(0, INNER).filter(s => s[3] < 4.4 && Math.hypot(s[0] - HOME[0], s[1] - HOME[1], (s[2] - HOME[2]) * .8) < 560); const d = s => Math.hypot(s[0], s[1], s[2] - 560); at.sort((a, b) => d(a) - d(b)); NEAR.push(...at); }
  const furA = brush(NEAR.slice(0, 90), 26), furB = brush(NEAR.slice(90, 330), 11); furA.name = 'brush'; furB.name = 'brushfar';

  // ------------------------------------------------------------------ the viruses: the story's own model --
  const SP = MODELS.arr('virus', 'spikes'), NS = SP.length / 10, ax = V3(0, 0, 0), q1 = new THREE.Quaternion(), Qi = new THREE.Quaternion(), eul = new THREE.Euler(), eye = V3(0, 0, 0), sq = c => FX.lin(c).map(x => Math.round(255 * Math.sqrt(Math.min(1, x))));
  const TINT = new Uint8Array(4 * NS), DIR = new Float32Array(3 * NS); for (let i = 0; i < NS; i++) { const a = SP[10 * i + 8], b = SP[10 * i + 9], na = SP[10 * i + 7], l = Math.hypot(SP[10 * i], SP[10 * i + 1], SP[10 * i + 2]); TINT.set([255 - 26 * a, 255 - 26 * a - (na ? 14 : 34) * b, 255 - 26 * a - (na ? 24 : 20) * (1 - b), 255 * b], 4 * i); for (let k = 0; k < 3; k++) DIR[3 * i + k] = SP[10 * i + k] / l; }
  // iC: the middle it belongs to (the net's frame), and how it is lit: 0 ours, 1 another. A spike's stem stands in the dark between its neighbours; the virus's far side from the light is in its own shade
  const VHEAD = SWAY + `
#ifdef attribute
attribute vec4 iC;
#endif
`;
  const copies = (geo, n, emi, dyn, part) => { const g = FX.inst(geo, n), c = new THREE.InstancedBufferAttribute(new Float32Array(4 * n), 4); g.setAttribute('iC', c); if (dyn) for (const k of ['iPos', 'iQuat', 'iTint']) g.attributes[k].setUsage(THREE.DynamicDrawUsage);
    const m = FX.solid(set, { part, geo: g, rough: .62, wrap: .42, near: 1.06, head: VHEAD, uniforms: U, move: `
  float aSun = 1.0, aSky = 1.0; if (iC.w < 1.5) { if (length(iPos.xyz - iC.xyz) > 1.0) { float h = p.y / 13.6; aSky = mix(0.16, 1.0, smoothstep(0.10, 0.86, h)); aSun = mix(0.05, 1.0, smoothstep(0.34, 0.90, h)); p.xz += p.y * 0.012 * h * vec2(sin(uT * 1.9 + tint.a * 41.0) + 0.6 * sin(uT * 3.1 + tint.a * 77.0), sin(uT * 2.1 + tint.a * 97.0) + 0.6 * sin(uT * 2.9 + tint.a * 53.0)); } else { aSky = 0.62; aSun = 0.42; } }
  vec3 mid = iC.xyz; if (iC.w > 0.5) { vec3 w = gSway(iC.xyz) + vec3(uBelt, 0.0, 0.0); at.xyz += w; mid += w; }`, last: `
  if (iC.w < 1.5) { vec3 c = (W * vec4(mid, 1.0)).xyz, o = vP - c; float d = dot(o / max(length(o), 1e-5), uKey); aSun *= smoothstep(-0.30, 0.34, d + 0.12); aSky *= 0.62 + 0.38 * smoothstep(-0.9, 0.6, d); } vBake.x *= aSky; vBake.y *= aSun;` }); if (emi) m.uniforms.uEmi = emi; const e = new THREE.Mesh(g, m); e.frustumCulled = false; return { g, e, m, P: g.attributes.iPos.array, Q: g.attributes.iQuat.array, C: g.attributes.iTint.array, M: c.array, n: 0 }; };
  // ours: its spikes at two sizes, sorted by which way they face
  const v = new THREE.Group(); G.add(v); const NAE = u1(V3(0, 0, 0)), geo = (n, l) => MODELS.geo('virus', n, l), OWN = [[geo('ha', 1), 300], [geo('ha', 3), 300], [geo('na', 1), 40, NAE], [geo('na', 2), 40, NAE]].map(([g, n, e]) => { const o = copies(g, n, e, true); v.add(o.e); return o; });
  { const o = copies(geo('envelope', 1), 1); v.add(o.e); o.P[3] = 1; }
  function sort(e, small) {
    for (const o of OWN) o.n = 0;
    for (let i = 0; i < NS; i++) { const c = DIR[3 * i] * e.x + DIR[3 * i + 1] * e.y + DIR[3 * i + 2] * e.z; if (c < -.5) continue; const o = OWN[(SP[10 * i + 7] ? 2 : 0) + (c > .12 && !small ? 0 : 1)], j = 4 * o.n++; for (let k = 0; k < 3; k++) o.P[j + k] = SP[10 * i + k]; o.P[j + 3] = 1; for (let k = 0; k < 4; k++) { o.Q[j + k] = SP[10 * i + 3 + k]; o.C[j + k] = TINT[4 * i + k]; } }
    for (const o of OWN) { const A = o.g.attributes; o.g.instanceCount = o.n; o.e.visible = o.n > 0; A.iPos.needsUpdate = A.iQuat.needsUpdate = A.iTint.needsUpdate = true; }
  }
  // the others: laid once, only the spikes on the side you see; the far ones with every third
  { const list = [[], [], []]; OTHERS.forEach(([x, y, z, s, near], b) => {
      q1.setFromEuler(eul.set(s * 1.7, s * 2.3, s * .9)); Qi.copy(q1).invert(); eye.set(-x * .8, 90 - y, 560 - z).normalize().applyQuaternion(Qi); const far = z < -1700 || Math.abs(x) > 1600, of = near ? 1 : far ? 7 : 3, big = near ? 1 : far ? 1.75 : 1.36; let c = 0;
      for (let i = 0; i < NS; i++) { const na = SP[10 * i + 7], d = DIR[3 * i] * eye.x + DIR[3 * i + 1] * eye.y + DIR[3 * i + 2] * eye.z; if (d < (near ? -.2 : -.02) || c++ % of) continue; ax.set(SP[10 * i], SP[10 * i + 1], SP[10 * i + 2]).multiplyScalar(far ? .93 : 1).applyQuaternion(q1); const w = new THREE.Quaternion(SP[10 * i + 3], SP[10 * i + 4], SP[10 * i + 5], SP[10 * i + 6]).premultiply(q1); list[na && near ? 1 : 0].push([ax.x + x, ax.y + y, ax.z + z, big, w.x, w.y, w.z, w.w, TINT[4 * i], TINT[4 * i + 1], TINT[4 * i + 2], TINT[4 * i + 3], x, y, z, 1]); }
      list[2].push([x, y, z, near ? 1 : far ? 1.12 : 1.04, q1.x, q1.y, q1.z, q1.w, 255, 255, 255, 0, x, y, z, 1]); });
    [['ha', 3], ['na', 2], ['envelope', 2]].forEach(([n, l], k) => { const o = copies(geo(n, l), list[k].length, null, false, REST); over.push(o.e); list[k].forEach((e, i) => { for (let c = 0; c < 4; c++) { o.P[4 * i + c] = e[c]; o.Q[4 * i + c] = e[4 + c]; o.C[4 * i + c] = e[8 + c]; o.M[4 * i + c] = e[12 + c]; } }); o.e.name = 'others' + k; G.add(o.e); }); }
  // soot: branched chains of round grains, 30 nm each
  { const rs = rnd(65), P = []; for (const [x, y, z, n] of [[-210, -190, -330, 46], [470, 190, -560, 60], [-900, 60, -1050, 90], [1500, -160, -1300, 120], [-2300, 240, -1150, 150], [2900, 300, -2100, 150]]) { const C = [[x, y, z, 17]]; while (C.length < n) { const b = C[Math.floor(Math.pow(rs(), .6) * C.length)], r = 12 + 9 * rs(), a = 6.283 * rs(), e = Math.asin(2 * rs() - 1), d = (b[3] + r) * .86, q = [b[0] + d * Math.cos(a) * Math.cos(e), b[1] + .8 * d * Math.sin(e), b[2] + d * Math.sin(a) * Math.cos(e), r]; if (C.some(c => Math.hypot(c[0] - q[0], c[1] - q[1], c[2] - q[2]) < (c[3] + r) * .74)) continue; C.push(q); } P.push(...C); }
    const o = FX.beads(set, P.length, { part: REST, rough: .55, wrap: .2, minPx: .6, uniforms: U, head: '#ifdef attribute\n' + SWAY + '\n#endif\n', move: 'P += gSway(P); P.x += uBelt;' }); P.forEach((p, i) => { const k = 34 + 26 * rs(); o.at.iPos.set(p, 4 * i); o.at.iCol.set([k * 1.06, k, k * .98, 0], 4 * i); }); o.sent(); o.name = 'soot'; G.add(o); }

  // ------------------------------------------------------------------ the strands that hold ours --
  // its turn while it hangs: the scissors to your side. Each strand lies on its hooks beside a cluster of scissors: where on the picture's circle, how long to its two ends
  const QH = new THREE.Quaternion().setFromEuler(new THREE.Euler(.25, 1.15, .5)), CUT = [MARK.cut1, MARK.cut2, MARK.cut3, MARK.free], NH = 28, HOLD = [[2.35, 520, 430, .22], [.62, 430, 560, .28], [5.75, 470, 520, .20], [3.95, 420, 540, .24]].map(([a, la, lb, up], i) => {
    const want = V3(Math.cos(a), Math.sin(a), .34).normalize(); let b = 0, d0 = -9; for (let k = 300; k < NS; k++) { ax.set(DIR[3 * k], DIR[3 * k + 1], DIR[3 * k + 2]).applyQuaternion(QH); const d = ax.dot(want); if (d > d0) { d0 = d; b = k; } }
    const n = V3(DIR[3 * b], DIR[3 * b + 1], DIR[3 * b + 2]).applyQuaternion(QH).lerp(want, .45).normalize(), t = V3(-Math.sin(a), Math.cos(a), .25 * (i % 2 ? 1 : -1)).normalize(); t.addScaledVector(n, -t.dot(n)).normalize(); const c = n.clone().multiplyScalar(66), end = (l, s) => { const p = c.clone().addScaledVector(t, s * l).addScaledVector(n, l * up); p.z -= .30 * l; return [p.x + HOME[0], p.y + HOME[1], p.z + HOME[2]]; };
    return { n, t, c, A: end(la, -1), B: end(lb, 1), sc: la / (la + lb), L: la + lb, cut: CUT[i], P: [0, 0, 0], own: ax.copy(c).applyQuaternion(q1.copy(QH).invert()).toArray() }; });
  const HP = [], pieces = []; for (let i = 0; i < 4; i++) { HP.push(Array.from({ length: NH + 1 }, () => [0, 0, 0])); for (let k = 0; k < NH; k++) pieces.push([0, 0, 0, 3.4, 0, 0, 0, 3.4, 1, 0, 0, (i * 7.3 + k * .61) % 1, 1, 0, 0, .75]); }
  const heldC = cord(pieces), heldB = brush(pieces, 24, true); heldC.name = 'strands'; heldB.name = 'strandsbrush';
  { const A = heldB.geometry.attributes, B = heldC.geometry.attributes; for (const k of ['iA', 'iB', 'iTa', 'iTb']) heldB.geometry.setAttribute(k, B[k]); }
  // where a strand runs now: along its own easy line, pulled to the hooks that hold it (h 1), taut just before the cut, and let go: it swings past its line and comes to rest
  const _a = [0, 0, 0], _b = [0, 0, 0], sp = (x, r) => (x + Math.sqrt(x * x + r * r)) / 2;
  function strand(i, t, at, D) {
    const H = HOLD[i], q = HP[i], tau = at - H.cut, h = tau < 0 ? 1 : Math.exp(-2.3 * tau) * Math.cos(6.6 * tau), taut = tau < 0 ? sm(-.75, -.12, tau) : 0, sag = (1 - taut) * (tau < 0 ? 1 : 0), snap = tau > 0 ? Math.exp(-2.8 * tau) * Math.sin(15 * tau) : 0;
    sway(_a, H.A[0], H.A[1], H.A[2], t); sway(_b, H.B[0], H.B[1], H.B[2], t); _a[0] += D; _b[0] += D; const la = H.sc * H.L, lb = H.L - la, c = H.P;
    for (let k = 0; k <= NH; k++) { const s = k / NH, x = (s - H.sc) * H.L, fa = sp(-x, 26) / la, fb = sp(x, 26) / lb, w = 4 * s * (1 - s), wob = Math.sin(6.2832 * 1.5 * s + i * 2) * 9 * w + Math.sin(6.2832 * 3.1 * s + i) * 4 * w, o = q[k];
      for (let j = 0; j < 3; j++) { const n = j === 0 ? H.n.x : j === 1 ? H.n.y : H.n.z, z = j === 2 ? 1 : 0, y = j === 1 ? 1 : 0, held = c[j] + (_a[j] - c[j]) * fa + (_b[j] - c[j]) * fb + sag * (z * .6 + n * .5) * wob * .55 + (tau < 0 && taut > 0 ? n * taut * 1.1 * Math.sin(t * 60) * w : 0), ease = _a[j] + (_b[j] - _a[j]) * s + n * 26 * w + (n * .7 + z * .7) * wob - y * 6 * w; o[j] = ease + (held - ease) * h + n * snap * 13 * Math.sin(6.2832 * 2 * s) * w; } }
    const g = heldC.geometry.attributes, A = g.iA.array, B = g.iB.array, Ta = g.iTa.array, Tb = g.iTb.array; for (let k = 0; k < NH; k++) { const a = q[k], b = q[k + 1], a0 = q[Math.max(0, k - 1)], b1 = q[Math.min(NH, k + 2)], j = 4 * (i * NH + k); for (let c1 = 0; c1 < 3; c1++) { A[j + c1] = a[c1]; B[j + c1] = b[c1]; Ta[j + c1] = (b[c1] - a0[c1]) / 2; Tb[j + c1] = (b1[c1] - a[c1]) / 2; } }
  }
  // the sugars' tips on the hooks, snipped off and adrift; and other small stuff in the slime
  const r2 = rnd(313), NT = 16, loose = FX.beads(set, NT + 130, { rough: .4, wrap: .5, minPx: .6, uniforms: U, head: '#ifdef attribute\n' + SWAY + '\n#endif\n', move: 'if (iAux.y > 0.5) { P += gSway(P) * 1.6; P.x += uBelt; } if (uW > 700.0) r = 0.0;' }), TIP = Array.from({ length: NT }, (_, i) => ({ h: i >> 2, o: [(r2() - .5) * 16, (r2() - .5) * 16], v: [9 * (r2() - .5), 5 + 6 * r2(), 5 * (r2() - .5)], r: 1.7 + .7 * r2() })); loose.name = 'loose';
  const GOLD = sq('#ffd08a'), CYAN = sq(INF_DATA.colours.shut); { const c1 = GOLD, c2 = sq('#cfae93'); for (let i = 0; i < NT + 130; i++) { const own = i < NT, c = own || r2() < .4 ? c1 : c2; loose.at.iCol.set([...c, own ? 60 : 14], 4 * i); loose.at.iAux.set([255, own ? 0 : 255, 0, 0], 4 * i); if (!own) { const p = push([(r2() - .5) * 1300, -500 + 1100 * r2(), 130 - 900 * r2()]); loose.at.iPos.set([...p, 1.3 + 2.4 * r2() * r2()], 4 * i); } } loose.sent(); G.add(loose); }
  // the cuts: a small cyan light, for a moment
  const flash = FX.glow(set, 8, { light: 1, fall: 9 }); flash.name = 'flash'; { const c = sq(INF_DATA.colours.shut); for (let i = 0; i < 8; i++) flash.at.iCol.set([...c, 0], 4 * i); } G.add(flash);

  // ------------------------------------------------------------------ where ours is --
  const pos = [0, 0, 0], Q = new THREE.Quaternion(), Qv = new THREE.Quaternion(), { nz } = VIRUS;
  // the way the set virus begins (sets/virus.js, WAY_ up to its touch at .2, and its unrest): the last of the fall ends in it
  const VW = [[0, -70, 205, -60], [.06, 34, 142, -34], [.12, -16, 112, -30], [.17, 14, 98, -26], [.2, 27, 87, -24], [.26, 13, 82, -23]], door = [0, 0, 0];
  function atDoor(u, t) { let i = 0; while (i < VW.length - 2 && VW[i + 1][0] <= u) i++; const a = VW[Math.max(0, i - 1)], b = VW[i], c = VW[i + 1], d = VW[Math.min(VW.length - 1, i + 2)], x = Math.min(1, Math.max(0, (u - b[0]) / (c[0] - b[0]))), x2 = x * x, x3 = x2 * x, h = c[0] - b[0], sb = i ? h / (c[0] - a[0]) : .5, sc = h / (d[0] - b[0]);
    for (let k = 1; k < 4; k++) { const m0 = i ? (c[k] - a[k]) * sb : c[k] - b[k], m1 = (d[k] - b[k]) * sc; door[k - 1] = (2 * x3 - 3 * x2 + 1) * b[k] + (x3 - 2 * x2 + x) * m0 + (3 * x2 - 2 * x3) * c[k] + (x3 - x2) * m1; } const j = 5.2 * VIRUS.loose(u) + .3; door[0] += j * nz(t, .3); door[1] += j * .8 * nz(t, 2.9) - UP; door[2] += j * .7 * nz(t, 5.1); }
  const give = (tau, n) => (tau <= 0 ? 0 : 1 - Math.exp(-3 * tau) * Math.cos(8.5 * tau) * (n || 1));
  
  return Object.assign(set, { params: { virus_in: 0, trip_at: 0 }, mood: BELT.MOOD,
    update(S, t) {
      if (!L.put(S)) return; const at = S.trip_at || 0, w = L.w * 1e9, D = BELT.at(at) * 1000, p = TRIP.pose(at); U.uBelt.value = D; U.uW.value = w;
      // held: with the belt; each strand let go lets it swing away from it and sink a little. Then it sinks and falls in the middle of the picture, to where the set virus has it
      const tau = at - MARK.free, rest = .5 + .5 * sm(0, 1, tau); sway(pos, HOME[0], HOME[1], HOME[2], t); pos[0] += D; for (const H of HOLD) { const k = give(at - H.cut); pos[0] -= 7 * H.n.x * k; pos[1] -= (6 * H.n.y + 5) * k; pos[2] -= 5 * H.n.z * k; } for (let k = 0; k < 3; k++) pos[k] += rest * 1.6 * nz(t * 1.3, 2.1 + 3 * k); if (tau > 0) { pos[0] -= D; pos[1] -= 26 * tau * tau + 14 * tau; }
      const g = sm(.55, 1.9, tau), o = [-.02 + .05 * nz(t * .5, 1), mix(-.10, -.48, sm(1.4, 3.2, tau)), 0]; if (g > 0) { pos[0] = mix(pos[0], (p.f[0] - WORLD.SITE[0]) * 1e9 + w * o[0], g); pos[1] = mix(pos[1], (p.f[1] - WORLD.SITE[1]) * 1e9 - UP + w * o[1], g); }
      const e = sm(MARK.land - .92, MARK.land - .34, at);   // (there before the set virus begins to show, at 1.9 um a view unit: never two of it)
      if (e > 0) { atDoor(S.virus_in, t); for (let k = 0; k < 3; k++) pos[k] = mix(pos[k], door[k], e); const lo = (p.f[1] - WORLD.SITE[1]) * 1e9 - UP - 1.1 * w; if (at < MARK.land - .34 && pos[1] < lo) pos[1] = lo; }   // (nor does it leave the picture: it waits at its lower edge for the skin to come in)
      let a = .03 * nz(t, 3) * rest; for (const H of HOLD) a += (H.n.x > 0 ? 1 : -1) * .10 * give(at - H.cut); q1.setFromAxisAngle(ax.set(.2, .1, 1).normalize(), a); Q.copy(q1).multiply(QH); { const k = sm(.3, 3.2, tau); if (k > 0) { Qv.setFromEuler(VIRUS.euler(eul, S.virus_in, t, 0)); Q.slerp(Qv, k); } }
      v.position.set(pos[0], pos[1], pos[2]); v.quaternion.copy(Q); v.visible = at < MARK.land + .02 || L.lw > -5.95;
      if (v.visible) { ax.copy(v.position).applyQuaternion(G.quaternion).multiplyScalar(L.k).add(G.position); eye.set(-ax.x, -ax.y, 3.6 - ax.z).normalize(); Qi.copy(G.quaternion).multiply(Q).invert(); sort(eye.applyQuaternion(Qi), w > 700); }
      { const k = sm(MARK.cut1 - 1.1, MARK.cut1 - .5, at) * (1 - sm(MARK.free + .1, MARK.free + .9, at)); NAE.value.set(.20 * k, .15 * k, .05 * k); }
      REST.value = 1 - sm(MARK.free + 2.35, MARK.free + 2.85, at); for (const e of over) e.visible = REST.value > .003; if (!over.soot) { over.soot = true; for (const e of G.children) if (e.name === 'soot' || e.name === 'net') over.push(e); }
      const near = w < 900 && REST.value > .003; heldC.visible = heldB.visible = w < 3000; if (heldC.visible) { for (let i = 0; i < 4; i++) { const H = HOLD[i]; ax.set(...H.own).applyQuaternion(Q); if (at < H.cut) for (let k = 0; k < 3; k++) H.P[k] = pos[k] + (k === 0 ? ax.x : k === 1 ? ax.y : ax.z); else { H.P[0] = H.c.x + HOME[0] + D; H.P[1] = H.c.y + HOME[1]; H.P[2] = H.c.z + HOME[2]; } strand(i, t, at, D); } const A = heldC.geometry.attributes; A.iA.needsUpdate = A.iB.needsUpdate = A.iTa.needsUpdate = A.iTb.needsUpdate = true; }
      heldB.visible = heldB.visible && near; furA.visible = furB.visible = loose.visible = near; net.geometry.instanceCount = w < 420 ? INNER : SEG.length;
      if (near) for (let i = 0; i < NT; i++) { const T = TIP[i], H = HOLD[T.h], tc = at - H.cut, k = Math.max(tc, 0), j = 4 * i, hot = tc < -.05 ? 0 : sm(-.05, .05, tc) * (1 - sm(.35, 1.1, tc)), off = tc > 0 ? 1 : 0, A = loose.at.iPos; for (let c = 0; c < 3; c++) { const n = c === 0 ? H.n.x : c === 1 ? H.n.y : H.n.z, tt = c === 0 ? H.t.x : c === 1 ? H.t.y : H.t.z; A[j + c] = H.P[c] - 4 * n + tt * T.o[0] * 1.4 + (c === 2 ? 1 : 0) * T.o[1] * .5 + off * (n * 16 * (1 - Math.exp(-2.2 * k)) + T.v[c] * k + 2 * Math.sin(t * 1.7 + i * 2 + c)); } A[j + 3] = T.r * (1 + 1.1 * hot); const I = loose.at.iCol; for (let c = 0; c < 3; c++) I[j + c] = mix(GOLD[c], CYAN[c], hot); I[j + 3] = 60 + 195 * hot; } loose.geometry.attributes.iCol.needsUpdate = near; loose.geometry.attributes.iPos.needsUpdate = near;
      let lit = 0; for (let i = 0; i < 4; i++) { const H = HOLD[i], tc = at - H.cut, k = tc < -.03 || tc > .75 ? 0 : tc < .05 ? sm(-.03, .05, tc) : Math.exp(-5.2 * (tc - .05)); lit = Math.max(lit, k); for (const b of [0, 1]) { const j = 4 * (2 * i + b), A = flash.at.iPos; for (let c = 0; c < 3; c++) A[j + c] = H.P[c] - 2 * (c === 0 ? H.n.x : c === 1 ? H.n.y : H.n.z) + (c === 2 ? 8 : 0); A[j + 3] = b ? 15 : 46; flash.at.iCol[j + 3] = 255 * k * (b ? 1 : .55); } } flash.visible = lit > .003; if (lit) { flash.geometry.attributes.iPos.needsUpdate = flash.geometry.attributes.iCol.needsUpdate = true; }
    },
    anchors: { origin: [0, 0, 0] }, labels: [], cam: { default: [0, 0, 3.6, 0, 0, 0] } });
};
SETS.gel.prep = ms => MODELS.prep('virus', ms);
SETS.gel.world = { unit: 1e-9, at: [WORLD.SITE[0], WORLD.SITE[1] + 7.15e-6, WORLD.SITE[2]], lw: [-5.0, -5.45, -12, -12], when: [[MARK.slime - 6, MARK.land + 1.2, 0, .4]] };
