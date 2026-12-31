// The cut through the biceps (lw -1.1 to -3.6). One clean cut goes right across the round muscle of mu_arm.js, and its upper half is lifted away: on the lower face lie bundles and bundles of bundles between the pale walls that hold them
// together, vessels, nerve twigs and a little soft fat, wet under the lamp; one bundle stands out of it, its sleeve let down, and before its flank one fibre is drawn forward, on which the fall ends, one among some nine hundred.
// Meshes (models/mu_cut.py): the cut; that bundle whole as one sees it from afar, and its fibres, which come out of it as one comes nearer. All are written with the cut shut; muWound opens it. Its frame: the branch's own, millimetres.
// (Every number: notes/mu_cut.md)
// the ends of some two and a half thousand single fibres round the one bundle, and the fat cells among them: the file says where each stands, how high, how far it reaches in eight directions and its shade (models/mu_cut.py, FIELD); here
// each gets its shape: a many-sided end, its edge rounded, a little aslant as it tore. Those before the others first. A turn at a time, ms long: the mesh, or null
MU.field = (file, ms = 1e9) => { const u = MU.field; if (u.got) return u.got; const t0 = performance.now(), job = u.job || (u.job = MU.fields(file)); do { const r = job.next(); if (r.done) { u.job = null; return u.got = r.value; } } while (performance.now() - t0 < ms); return null; };
MU.fields = function* (file) {
  const P = file.arr('field_p'), R = file.arr('field_r'), [lo, sz, fibres] = file.meta.field, n = P.length / 3, NEAR = 1.3, W = 10, DEEP = .034, c = file.meta.bundle, far = i => Math.hypot(lo[0] + P[3 * i] / 65535 * sz[0] - c[0], lo[2] + P[3 * i + 2] / 65535 * sz[2] - c[1]), rings = i => (i >= fibres || far(i) < NEAR ? 3 : 2), sides = r => (r === 3 ? 8 : 6), pad = .4, box = [lo.map(v => v - pad), sz.map(v => v + 2 * pad)];
  let nv = 0, nt = 0; for (let i = 0; i < n; i++) { const r = rings(i), s = sides(r); nv += s * r + 1; nt += 2 * s * (r - 1) + s; } yield;
  const pos = new Uint16Array(3 * nv), nor = new Int16Array(2 * nv), bake = new Uint8Array(4 * nv), kind = new Uint8Array(4 * nv), uv = new Uint16Array(2 * nv).fill(32768), col = new Uint8Array(4 * nv).fill(128), I = new Uint32Array(3 * nt); let v = 0, t = 0;
  const put = (x, y, z, a, b, d, ao, key, k, tone) => { const q = [x, y, z], l = Math.abs(a) + Math.abs(b) + Math.abs(d) || 1; for (let j = 0; j < 3; j++) pos[3 * v + j] = Math.max(0, Math.min(65535, (q[j] - box[0][j]) / box[1][j] * 65535)); a /= l; b /= l; if (d < 0) { const e = (1 - Math.abs(b)) * (a >= 0 ? 1 : -1); b = (1 - Math.abs(a)) * (b >= 0 ? 1 : -1); a = e; } nor[2 * v] = Math.round(a * 32767); nor[2 * v + 1] = Math.round(b * 32767); bake.set([255 * ao, 255 * key, 60, 0], 4 * v); kind.set([k, 254, tone, 0], 4 * v); return v++; };
  const hash = (i, j) => { const s = Math.sin(i * 12.9898 + j * 78.233) * 43758.5453; return s - Math.floor(s); };
  for (let i = 0; i < n; i++) {
    if (i % 60 === 59) yield; const x = lo[0] + P[3 * i] / 65535 * sz[0], y = lo[1] + P[3 * i + 1] / 65535 * sz[1], z = lo[2] + P[3 * i + 2] / 65535 * sz[2], turn = R[W * i + 9] / 255 * .8, tone = R[W * i + 8], fat = i >= fibres, m = rings(i), S = sides(m), tx = (hash(i, 1) - .5) * .30, tz = (hash(i, 2) - .5) * .30;
    const reach = k => { if (S === 8) return R[W * i + k] / 255 * .09; const q = k * 8 / S, a = Math.floor(q), f = q - a; return (R[W * i + a % 8] * (1 - f) + R[W * i + (a + 1) % 8] * f) / 255 * .09; };
    // (rings from below: how far down, how broad, how its slope leans, how open to the light)
    const L = fat ? [[-.75, .72, -.5, .35, .4], [0, 1, .1, .7, .8], [.62, .74, .7, 1, 1]] : m === 3 ? [[-DEEP, 1, .15, .42, .50], [-.0030, .998, .60, .88, .92], [0, .955, .97, 1, 1]] : [[-DEEP, 1, .25, .42, .50], [0, .97, .95, .97, 1]], b0 = v; let mean = 0; for (let k = 0; k < 8; k++) mean += R[W * i + k] / 255 * .09 / 8;
    for (const [d, w, up, ao, key] of L) for (let k = 0; k < S; k++) { const a = turn + k * 2 * Math.PI / S, r = reach(k), cs = Math.cos(a), sn = Math.sin(a), s = Math.sqrt(1 - Math.min(1, up * up)); if (!fat && d < -.003) { uv[2 * v] = (k * mean * .785 / 8 + .5) * 65535; uv[2 * v + 1] = ((d - 3) / 8 + .5) * 65535; } put(x + r * w * cs, y + (fat ? d * r : d + (d > -.02 ? r * w * (tx * cs + tz * sn) : 0)), z + r * w * sn, s * cs - (fat ? 0 : up * tx), up, s * sn - (fat ? 0 : up * tz), ao, key, fat ? 1 : 7, tone); if (!fat && d < -.02) kind[4 * v - 3] = 0; }
    const top = put(x, y + (fat ? mean : .05 * mean), z, fat ? 0 : -tx, 1, fat ? 0 : -tz, 1, 1, fat ? 1 : 7, tone);
    for (let q = 0; q < m - 1; q++) for (let k = 0; k < S; k++) { const a = b0 + S * q + k, b = b0 + S * q + (k + 1) % S; I.set([a, a + S, b, b, a + S, b + S], 3 * t); t += 2; }
    for (let k = 0; k < S; k++) { I.set([b0 + S * (m - 1) + k, top, b0 + S * (m - 1) + (k + 1) % S], 3 * t); t++; }
  }
  const g = new THREE.BufferGeometry(), at = (k, a, s, one = true) => g.setAttribute(k, new THREE.BufferAttribute(a, s, one)); at('position', pos, 3); at('aN', nor, 2); at('aCol', col, 4); at('aBake', bake, 4); at('aKind', kind, 4, false); at('aUv', uv, 2); g.setIndex(new THREE.BufferAttribute(I, 1)); g.name = 'mu_cut/ends'; g.userData = { box, tris: t }; g.boundingBox = new THREE.Box3(new THREE.Vector3(...box[0]), new THREE.Vector3(...box[0].map((q, j) => q + box[1][j]))); g.boundingSphere = g.boundingBox.getBoundingSphere(new THREE.Sphere()); return g;
};
SETS.mu_cut = function (K) {
  const { THREE } = K, set = K.newSet('mu_cut'), fx = FX.of(set), L = TRIP.level(set, SETS.mu_cut.world), file = FLESH.file('mu_cut'), val = v => ({ value: v }), sm = FLESH.smooth;
  set.mood = MU.mood;
  const uFall = val(new THREE.Vector3(...MU.fall)), uAxis = val(new THREE.Vector3(...MU.axis)), uPull = val(new THREE.Vector4(0, 1, 1, 0)), uPress = val(new THREE.Vector4(1, 1, 4.2, 7.5)), uSkin = val(0), uDim = val(0), uLay = val(1), uTile = val(FLESH.tile()), uMeat = val(FLESH.meat()), D = file.meta;
  const n1 = x => (Number.isInteger(x) ? x + '.0' : String(x)), [LIFT, FREE, BULGE, SWELL, AX, AZ, EDGE, ROUND, SINK] = D.open;
  const WOUND = `vec3 muWound(vec3 p, float sd, float k) { float q = p.x * p.x / ${n1(AX * AX)} + (p.z + ${n1(AZ)}) * (p.z + ${n1(AZ)}) / ${n1(AZ * AZ)}, e = clamp(1.0 - q, 0.0, 1.0), s = clamp((sqrt(q) - ${n1(1 - ROUND)}) / ${n1(ROUND)}, 0.0, 1.0); return vec3(0.0, k * (-sd * ${n1(BULGE)} * e * exp(-abs(p.y) / ${n1(SWELL)}) + sd * ${n1(EDGE)} * (1.0 - sqrt(1.0 - s * s)) * exp(-abs(p.y) / ${n1(SINK)}) + max(sd, 0.0) * ${n1(LIFT)} * (1.0 - smoothstep(0.0, ${n1(FREE)}, p.y))), 0.0); }
`;
  // uPull: how far the wound is open, how long and how thick the muscle is with its pull, how large the smallest things are now (mm); uSkin: how far the whole bundle has gone back under its fibres (mm)
  const PULLED = '{ vec3 d9 = p - uFall; float a9 = dot(d9, uAxis); p = uFall + (d9 - uAxis * a9) * uPull.z + uAxis * (a9 * uPull.y); }';
  // (scale: how large the picture its uv measure is, mm; sink: 1 it goes back under its fibres as one comes closer, -1 it comes up out of the face)
  const make = (name, scale, sink) => {
    const G = sink < 0 ? MU.field(file) : file.geo(name), m = FX.solid(set, { geo: G, uv: true, rough: .38, wrap: .16, thin: .5, uniforms: { uFall, uAxis, uPull, uPress, uSkin, uTile, uMeat, uFur: val(FLESH.fur()), uDim, uOwn: val(new THREE.Vector2(scale, sink)), uLay }, head: `#ifdef attribute
attribute vec4 aKind;
${WOUND}#endif
${FLESH.LOW}uniform vec3 uFall, uAxis; uniform vec4 uPull; uniform vec2 uOwn; uniform float uSkin, uDim, uLay; varying vec4 vKn; varying vec3 vRest; flat varying vec3 vAx;
`, fhead: 'uniform sampler2D uTile, uMeat, uFur;\n' + FLESH.FUR + MU.SKIN, move: `vKn = aKind; p += muWound(p, mod(aKind.y, 2.0) > 0.5 ? 1.0 : -1.0, uPull.x); vRest = p; if (uOwn.y < -0.5) p.y -= uLay; p -= n * (uSkin * max(uOwn.y, 0.0) + (uOwn.x < 9.0 ? 0.0045 * uDim : 0.0)); ${PULLED}`,
      last: 'vAx = normalize(A[0] * uAxis.x + A[1] * uAxis.y + A[2] * uAxis.z); ' + FLESH.LOWED,
      body: `
vec3 N = normalize(vN), Ng = m.n - N, T = normalize(cross(vAx, N) + 1e-4), Bn = cross(N, T); float px = length(fwidth(vRest)) * 0.6, kd = vKn.x, cut = vKn.y / 255.0, chance = vKn.z / 255.0; vec2 q = (vUv - 0.5) * uOwn.x;     // (one text for all three, with their own measure of a picture: one graphics program)
 bool face = cut > 0.5; if (kd > 6.5 && kd < 7.5 && !face) { N = normalize(N - vAx * (dot(N, vAx) * 0.92)); T = normalize(cross(vAx, N)); Bn = cross(N, T); Ng = vec3(0.0); }     // (along its side a fibre looks aside, up to its very end: with the slant its last corners have, it had a pale nail there)
  m.coat = 0.70;     // (how wet it is. No second mirror for it: a look into the picture of the room at every pixel, on a face that fills the view; the one mirror is made sharper by it, at the end)
if (kd < 0.5 || (kd > 7.5 && kd < 8.5)) {
  // a bundle: on its cut the ends of its fibres; along it its fibres under a thin skin
  vec4 t2 = texture2D(uTile, q * 0.043 + chance), t3 = t2.bgar;
  if (face) {
    vec4 t = texture2D(uMeat, q / 1.28 + chance); float fine = 1.0 - smoothstep(0.016, 0.055, px), near8 = 1.0 - smoothstep(0.0018, 0.0070, px), dots = near8 > 0.0 ? texture2D(uTile, q * 11.0 + chance).a - 0.5 : 0.0; vec2 e = (t.rg - 0.5) * 2.0;
    m.col = mix(vec3(0.150, 0.010, 0.011), vec3(0.400, 0.044, 0.034), clamp(0.26 * chance + 0.16 * t2.a + 0.24 + 1.05 * fine * (t.a - 0.5) + 0.5 * near8 * dots, 0.0, 1.0)); m.col = mix(m.col, vec3(0.470, 0.215, 0.170), (1.0 - t.b) * mix(0.34, 0.56, near8) * fine + 0.06 * (1.0 - fine)); { float f8 = smoothstep(0.80, 0.94, abs(dot(N, vAx))); N = normalize(mix(N, vAx * sign(dot(N, vAx)), 0.92 * f8)); m.open = mix(m.open, 0.96, 0.88 * f8); m.sun = mix(m.sun, 0.92, 0.80 * f8); } m.n = normalize(N + (fine * 0.34) * (T * e.x + Bn * e.y) + near8 * dots * 0.4 * T + 0.18 * (T * (t3.a - 0.5) + Bn * (t3.b - 0.5)) + 0.14 * (T * (t2.a - 0.5) + Bn * (t2.b - 0.5))); m.open *= mix(1.0, 0.92 + 0.08 * t.b, fine); m.rough = 0.60 + 0.14 * t3.a; { float e8 = smoothstep(0.20, 0.90, dot(N, V)); m.coat *= 0.06 + 0.12 * e8; }     // (all but flat, as a clean cut leaves it: rounded at each edge the bundles lay there as pebbles do. The ends of its fibres: some darker, some paler, in thin walls; from near, each finely dotted with the ends of its rods)
  } else {
    vec4 g = texture2D(uTile, vec2(q.y * 0.011 + chance, q.x * 0.105)), g2 = texture2D(uTile, vec2(q.y * 0.030, q.x * 0.37 + chance)); float film = smoothstep(0.38, 0.66, t2.a + 0.25 * (g.b - 0.5)) * smoothstep(0.6, 5.0, -q.y * sign(1.0));
    m.col = mix(vec3(0.170, 0.012, 0.013), vec3(0.380, 0.046, 0.036), 0.25 * chance + 0.75 * smoothstep(0.25, 0.75, g.b)); m.col = mix(m.col, vec3(0.560, 0.330, 0.285), film * (0.22 + 0.38 * smoothstep(0.45, 0.75, g2.b))); float calm = 1.0 - 0.75 * smoothstep(0.012, 0.070, px); m.n = normalize(N + T * ((g.b - 0.5) * 0.9 * calm + (g2.b - 0.5) * 0.7 * calm)); m.rough = mix(0.52, 0.30, calm) + 0.12 * film; m.coat *= (0.85 + 0.5 * film) * mix(0.35, 1.0, calm);
  }
} else if (kd < 1.5) {
  // fat: soft, light goes into it
  vec4 t = texture2D(uTile, vRest.xy * 0.16 + chance), t2 = texture2D(uTile, vRest.xz * 2.3 + vRest.yy * 1.7); m.col = mix(vec3(0.520, 0.310, 0.085), vec3(0.720, 0.500, 0.200), 0.5 * chance + 0.5 * t.a); m.col = mix(m.col, vec3(0.50, 0.17, 0.10), 0.30 * smoothstep(0.45, 0.75, t2.r)); m.n = normalize(N + 0.5 * vec3(t.a - 0.5, t2.a - 0.5, t.b - 0.5)); m.thin = max(m.thin, 0.7); m.rough = 0.36;
} else if (kd < 2.5) {
  // the thin sheath at the rim, cut across: silvery, and the flesh shines through it
  vec4 t = texture2D(uTile, q * 0.30), t2 = texture2D(uTile, q * 1.1 + 0.3); m.col = mix(vec3(0.420, 0.130, 0.100), vec3(0.760, 0.560, 0.460), smoothstep(0.30, 0.75, 0.6 * t.a + 0.4 * t2.b)); m.n = normalize(N + 0.4 * (T * (t2.a - 0.5) + Bn * (t2.b - 0.5))); m.rough = 0.48; m.coat *= 0.4;
} else if (kd < 3.5) {
  // the pale tissue between the bundles: a felt of fine strands, wet, stained
  // (threads that run every way and cross, in bundles, some lying over others: three looks at one picture of threads; between them darker, where one sees in. vKn.w: how much of it is fat, whose cells lie in it like foam)
  vec2 a1 = vec2(q.x * 0.91 + q.y * 0.42, q.y * 0.91 - q.x * 0.42), a2 = vec2(q.x * 0.64 - q.y * 0.77, q.y * 0.64 + q.x * 0.77); vec4 w0 = texture2D(uTile, q * 0.33), t = texture2D(uTile, vec2(a1.x * 0.30 + w0.a * 0.30, a1.y * 1.9 + w0.b * 0.10)), t2 = texture2D(uTile, vec2(a2.x * 0.34 + w0.b * 0.25, a2.y * 2.3) + 0.3), t3 = px < 0.014 ? texture2D(uTile, vec2(q.y * 1.1 + w0.a * 0.4, q.x * 7.0)) : vec4(0.5); float k2 = 1.0 - smoothstep(0.010, 0.050, px), k3 = 1.0 - smoothstep(0.003, 0.014, px), over = smoothstep(-0.10, 0.10, t.b - t2.b + 0.3 * (w0.a - 0.5)), hi = mix(t2.b, t.b, over), st = clamp(0.55 + 0.85 * k2 * (hi - 0.5) + 0.35 * k3 * (t3.b - 0.5) + 0.5 * (w0.a - 0.5), 0.0, 1.0), fat = vKn.w / 255.0;
  m.col = mix(mix(vec3(0.270, 0.070, 0.055), vec3(0.540, 0.265, 0.205), smoothstep(0.10, 0.75, st)), mix(vec3(0.400, 0.165, 0.125), vec3(0.720, 0.520, 0.410), smoothstep(0.10, 0.75, st)), smoothstep(0.10, 0.85, chance)); m.n = normalize(N + (T * mix(t2.r - 0.5, t.g - 0.5, over) + Bn * mix(t2.g - 0.5, t.r - 0.5, over)) * 0.5 * k2 + T * (t3.b - 0.5) * 0.25 * k3 + 0.35 * (T * (w0.a - 0.5) + Bn * (w0.b - 0.5))); m.open *= 0.60 + 0.40 * smoothstep(0.1, 0.6, st); m.rough = 0.62; m.coat *= 0.18;
  if (fat > 0.02) { vec4 f = textureLod(uFur, q * 0.42, 1.0); float f9 = smoothstep(0.30, 0.62, fat + 0.5 * (f.b - 0.45) + 0.25 * (w0.a - 0.5)); m.col = mix(m.col, mix(vec3(0.470, 0.240, 0.080), vec3(0.800, 0.575, 0.265), smoothstep(0.15, 0.65, f.b)), f9); m.n = normalize(mix(m.n, normalize(N + (T * (f.r - 0.5) + Bn * (f.g - 0.5)) * 1.5 * (1.0 - smoothstep(0.010, 0.040, px))), f9)); m.rough = mix(m.rough, 0.34, f9); m.thin = max(m.thin, 0.6 * f9); }
} else if (kd < 5.5) {
  // a vessel, cut across: its wall, and the wet dark in it (vKn.w: 255 there); an artery's thick and pale, a vein's thin and bluish
  bool art = kd < 4.5; vec4 t = texture2D(uTile, q * 0.7 + chance), t2 = texture2D(uTile, q * 3.1 + chance); float in9 = smoothstep(0.25, 0.75, vKn.w / 255.0);
  m.col = art ? mix(vec3(0.560, 0.200, 0.155), vec3(0.760, 0.440, 0.350), 0.5 * t.a + 0.5 * t2.b) : mix(vec3(0.290, 0.120, 0.145), vec3(0.470, 0.255, 0.270), 0.5 * t.a + 0.5 * t2.b); m.col = mix(m.col, art ? vec3(0.150, 0.007, 0.007) : vec3(0.075, 0.006, 0.014), in9); m.n = normalize(N + (0.4 - 0.25 * in9) * (T * (t.a - 0.5) + Bn * (t.b - 0.5))); m.rough = mix(0.40, 0.16, in9);
} else if (kd < 6.5) {
  // a nerve, cut across: cream and honey, each cord in its pale ring and full of the ends of its own fine fibres (vKn.w: how far out in its cord one is; 255: the soft sheath round all of them)
  float w = vKn.w / 255.0, f = min(w / 0.9, 1.0), sh = smoothstep(0.93, 0.97, w), ring = smoothstep(0.80, 0.87, f) * (1.0 - smoothstep(0.95, 1.0, f)), rim = smoothstep(0.93, 1.0, f), fine = 1.0 - smoothstep(0.006, 0.030, px); vec4 t = texture2D(uMeat, q * 5.2 + chance), t2 = texture2D(uTile, q * 0.9 + chance), w0 = texture2D(uTile, q * 0.33), s1 = texture2D(uTile, vec2((q.x * 0.91 + q.y * 0.42) * 0.8 + w0.a * 0.5, (q.y * 0.91 - q.x * 0.42) * 4.0 + w0.b * 0.3)), s2 = texture2D(uTile, vec2((q.x * 0.64 - q.y * 0.77) * 0.9 + w0.b * 0.5, (q.y * 0.64 + q.x * 0.77) * 4.6) + 0.3);
  vec3 cord = mix(vec3(0.440, 0.245, 0.105), vec3(0.760, 0.540, 0.285), clamp(0.50 + 0.9 * (t2.a - 0.5) + fine * 1.1 * (t.a - 0.5) - fine * 0.5 * (1.0 - t.b), 0.0, 1.0)); m.col = mix(cord, vec3(0.760, 0.640, 0.490), 0.85 * ring); m.col *= 1.0 - 0.55 * rim * (1.0 - sh);
  float st = 0.5 * (s1.b + s2.b); m.col = mix(m.col, mix(vec3(0.340, 0.160, 0.105), vec3(0.700, 0.500, 0.365), smoothstep(0.28, 0.72, st + 0.4 * (w0.a - 0.5))), sh);     // (each cord bulges a little out of its ring, as a cut nerve's do; between them a loose felt)
  m.n = normalize(N + (1.0 - sh) * 0.45 * (T * (t.r - 0.5) + Bn * (t.g - 0.5)) * fine + 0.3 * (T * (t2.a - 0.5) + Bn * (t2.b - 0.5)) + sh * 0.8 * (T * (s1.g - 0.5) + Bn * (s2.g - 0.5))); m.rough = mix(0.46, 0.62, sh); m.coat *= mix(0.35, 0.12, sh);
} else if (kd < 7.5) {
  // one fibre: a thread of a hair's half breadth. On its cut the ends of its rods, along it its bands and, under its skin, the nuclei
  vec4 t = texture2D(uTile, vRest.xz * 3.0 + chance), t2 = texture2D(uTile, vRest.xz * 14.0 + chance); vec3 c = mix(vec3(0.175, 0.012, 0.012), vec3(0.420, 0.054, 0.040), chance * 0.65 + 0.35 * t.a);
  if (face) { float r1 = 1.0 - smoothstep(0.0010, 0.0040, px); m.col = mix(c, vec3(0.470, 0.150, 0.118), 0.08) * (0.90 + 0.35 * t2.a) * mix(1.0, 0.66 + 0.62 * t2.r, r1); m.n = normalize(N + (T * (t2.a - 0.5) + Bn * (t2.b - 0.5)) * 0.9 + (T * (t.a - 0.5) + Bn * (t.b - 0.5)) * 0.5); m.rough = 0.52; m.coat *= 0.30; }     // (torn flesh, dull and moist, finely dotted with the ends of its rods)
  else {
    muFibre(q, px * 0.8, chance, 0.0, N, T, vAx, V, m.col, m.n, m.rough);
  }
  // (the one drawn forward keeps the light; its neighbours go back into the dusk)
  if (!face) m.col = mix(m.col, vKn.w > 127.0 ? m.col * vec3(1.26, 1.20, 1.16) : mix(m.col * 0.66, vec3(0.040, 0.026, 0.040), 0.14), uDim);     // (word for word as in mu_fibre, which stands on them from lw -2.99 on)
} else if (kd < 9.5) { vec4 t = texture2D(uTile, q * vec2(0.35, 0.60)), f1 = flFur(uFur, vec2(q.y * 0.8 + q.x * 0.45, q.x), px * 1.2), f2 = flFur(uFur, vec2(q.y * 0.6 - q.x * 0.8, q.x * 0.7) + 0.4, px * 1.2); float hi = max(f1.b, f2.b * 0.96 + 0.3 * (t.b - 0.5)); m.col = mix(vec3(0.400, 0.140, 0.108), vec3(0.690, 0.440, 0.345), smoothstep(0.25, 0.85, hi + 0.16 * (t.a - 0.5))); m.n = normalize(N + T * ((f1.g - 0.5) * 0.7 + (f2.r - 0.5) * 0.4) + Bn * ((f1.r - 0.5) * 0.3 + (f2.g - 0.5) * 0.6)); m.rough = 0.38; { float e8 = smoothstep(0.15, 0.85, dot(N, V)); m.coat *= 0.9 * e8 * e8; m.rough = mix(0.95, m.rough, e8); } m.col = mix(mix(vec3(0.330, 0.045, 0.036), vec3(0.560, 0.220, 0.170), 0.5 * t.a + 0.5 * hi), m.col, clamp(vKn.w / 255.0 * 1.2 - 0.10 + 0.8 * (hi - 0.55), 0.0, 1.0));     // (its sleeve: a felt of threads; where a last piece of it clings, wet and thin, the flesh shows through)
}
if (!face && (kd < 0.5 || (kd > 6.5 && kd < 8.5))) { float e9 = smoothstep(0.12, 0.85, dot(N, V)); m.coat *= (kd < 0.5 ? 0.40 : 0.75) * e9 * e9; m.rough = mix(0.98, max(m.rough, kd < 0.5 ? 0.44 : 0.0), e9); }     // (what is seen from its side mirrors no sky: no white edges between fibres or bundles)
if (face && vAx.y * dot(N, vAx) < 0.0) { m.coat *= 0.30; m.rough = max(m.rough, 0.62); m.emi += m.col * vec3(0.30, 0.16, 0.13) * m.open; }     // (the upper half hangs over it and looks down: lit by what the lower one gives back, no sky in it)
m.n = normalize(m.n + Ng); m.rough = mix(m.rough, 0.24, 0.75 * m.coat * smoothstep(0.12, 0.65, m.open)); if (kd > 6.5 && kd < 7.5) m.sun = mix(m.sun, 0.72, 0.88);     // (as in mu_fibre: worked out at the corners of long triangles, at full strength it lay on the fibres in sharp dark patches)
` });
    const e = new THREE.Mesh(G, m); e.frustumCulled = false; L.g.add(e); return e;
  };
  const cut = make('cut', 192, 0), whole = make('whole', 192, 1), fib = make('fibres', 8, 0), ends = make('ends', 8, -1); fib.renderOrder = -4; ends.renderOrder = whole.renderOrder = -3; cut.renderOrder = -2;     // (what stands before the rest first)
  set.update = (S, t) => {
    if (!L.put(S)) return; set.mood = FLESH.air(MU.mood); const lw = L.lw, b = MU.beat(t, lw), net = sm((-1.4 - lw) / .4), far = sm((lw + 1.9) / .4), go = MU.lift(lw); { const G = cut.geometry, U = D.upto; if (!G.all) G.all = G.index.count; let k = 0; while (k < U.length && U[k][0] < 9e3 * L.w) k++; G.setDrawRange(0, k < U.length ? 3 * U[k][1] : G.all); } { const k = MU.broad(S.who, lw); for (const e of [cut, whole, fib, ends]) e.scale.set(k, 1, k); } cut.visible = go > 0; uPull.value.set(go, b[0], b[1], L.w * 1e3);
    uSkin.value = .10 * sm((-2.15 - lw) / .30); whole.visible = go > 0 && lw > -2.46; fib.visible = lw < -2.0 && lw > -3.56; fib.geometry.setDrawRange(0, lw < -2.99 ? 3 * D.fib : 1e9);     // (from there on mu_fibre has all of them that one sees)
    ends.visible = lw < -2.42 && lw > -3.36; uLay.value = .05 * (1 - sm((-2.42 - lw) / .22)); uDim.value = sm((-2.5 - lw) / .6); uPress.value.set(net, 1, 4.2 + 1.8 * (1 - net), 7.5 + 1.3 * (1 - net)); fx.gain(1.30 - .38 * far, 1.10 - .26 * far, .7 - .1 * far).fog(4.2, .30 * sm((-2.6 - lw) / .7));
  };
  return set;
};
SETS.mu_cut.world = { unit: 1e-3, at: [0, 0, 0], q: [0, 0, 0, 1], lw: [-1.0, -1.02, -3.86, -3.98] };
SETS.mu_cut.prep = ms => FLESH.file('mu_cut').prep() && !!MU.field(FLESH.file('mu_cut'), ms || 8) && !!FLESH.tile(ms || 8) && !!FLESH.meat(ms || 8) && !!FLESH.fur(ms || 8);
