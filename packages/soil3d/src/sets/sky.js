// The one light of the story: the hour over the field (sky_hour), the ground round you once you are in it (sky_under), rain (sky_rain). It is always there, at every scale, and carries the
// mood everything is lit by (sets/look.js, FX); the smallest scales lay their own over it. The sky itself is the story's backdrop (FX.stage, which takes SKY's shader): clouds, stars, the sun and the moon.
//   HOURS: 0 dawn, 1 rain, 2 noon, 3 evening, 4 night, 5 sunrise. az, el: where the sun (at night the moon) stands, degrees from north and over the horizon (the view looks to WORLD.HEADING, north-east)
//   sky_hour runs between two of them; sky_under 0 to 1; sky_rain 0 to 1
// On the way to the wild grass one rises through the clouds, over a closed sea of them that hides the ground (then the land under it is another: sets/land.js), and comes down out of it somewhere else. SKY.over(t): [how closed they are, how far
// they have gone by (metres), how much of the light is the dry country's], by the way's own seconds (MARK.over: when the land changes); SKY.DECK: how high they stand, metres
const SKY = {
  HOURS: [
    { az: 62, el: 6, sunC: [2.1, 1.56, 1.12], top: '#5d7da6', hor: '#efc79c', low: '#a08c74', pool: '#ffeac4', size: .55, gnd: [.10, .078, .05], sky: [.34, .36, .44], cloud: .50, star: 0, disc: 1 },
    { az: 120, el: 48, sunC: [.50, .52, .55], top: '#89949f', hor: '#b7bec2', low: '#7f8580', pool: '#c2c9cc', size: 1.2, gnd: [.10, .09, .075], sky: [.50, .53, .57], cloud: 1, star: 0, disc: 0 },
    { az: 140, el: 42, sunC: [2.6, 2.38, 2.02], top: '#3973b6', hor: '#c2d7e4', low: '#a9b3a6', pool: '#b9d2df', size: .5, gnd: [.15, .13, .09], sky: [.40, .48, .60], cloud: .46, star: 0, disc: 1 },
    { az: 300, el: 9, sunC: [2.3, 1.25, .70], top: '#4b6592', hor: '#e2b18c', low: '#8c7a6a', pool: '#ffd2a0', size: .8, gnd: [.09, .07, .05], sky: [.26, .29, .38], cloud: .42, star: 0, disc: 1 },
    { az: 109, el: 18, sunC: [.15, .19, .28], top: '#060b19', hor: '#1c2a45', low: '#0b0f17', pool: '#33476a', size: .6, gnd: [.010, .011, .014], sky: [.040, .056, .092], cloud: .30, star: 1, disc: .5 },
    { az: 62, el: 3.7, sunC: [2.35, 1.42, .82], top: '#4d6a9a', hor: '#dca077', low: '#94796a', pool: '#ffc27a', size: .30, gnd: [.10, .078, .05], sky: [.34, .35, .43], cloud: .72, star: 0, disc: 1 },
  ],
  // in the ground: no sky, a soft lamp from the upper left behind you, and the dark earth all round
  UNDER: { sun: [-.52, .66, .56], sunC: [1.75, 1.55, 1.30], top: '#241911', hor: '#2a1d13', low: '#120b07', pool: '#4a3524', size: 1.1, at: [0, .05, -1], gnd: [.075, .052, .034], sky: [.20, .175, .15] },
  // the light over the dry country: the same sun in dustier air
  DRY: { az: 140, el: 42, sunC: [2.72, 2.36, 1.88], top: '#4a80b4', hor: '#dad8cc', low: '#b9aa8c', pool: '#dcd6c6', size: .6, gnd: [.21, .17, .11], sky: [.40, .455, .54] },
  DECK: 1650, over: (() => { const o = [0, 0, 0], sm = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }; return t => { const d = t - MARK.over; o[0] = d < 0 ? sm(-2.7, -.9, d) : 1 - sm(1.0, 2.5, d); o[1] = 4600 * sm(-1.6, 2.2, d); o[2] = t < MARK.graft ? sm(-.6, 2.4, d) : 0; return o; }; })(),
  uSky: { value: new THREE.Vector4(0, 0, 1, 0) },   // (clouds, stars, the sun's disc, how far one is in the ground)
  // the stars that are really there: the bright ones over Tsukuba (36.05 north) half an hour past one in the first nights of June, when the half moon has just come up in the east (18.9 hours of star time):
  // [right ascension in hours, declination in degrees, magnitude, how warm its light is, 0 to 1]
  STARS: [[.675, 56.5, 2.2, .7], [.153, 59.2, 2.3, .4], [.945, 60.7, 2.2, 0], [1.430, 60.2, 2.7, .2], [1.907, 63.7, 3.3, 0], [2.530, 89.3, 2, .5], [21.310, 62.6, 2.5, .2], [21.478, 70.6, 3.2, 0], [23.656, 77.6, 3.2, .7], [22.828, 66.2, 3.5, .7], [22.181, 58.2, 3.4, .8],
    [.140, 29.1, 2.1, 0], [1.162, 35.6, 2.1, 1], [2.065, 42.3, 2.1, .8], [.655, 30.9, 3.3, .8], [23.063, 28.1, 2.4, 1], [23.079, 15.2, 2.5, 0], [.220, 15.2, 2.8, 0], [21.736, 9.9, 2.4, .9], [22.717, 30.2, 2.9, .6], [3.405, 49.9, 1.8, .4], [3.136, 41, 2.1, 0], [3.964, 40, 2.9, 0], [3.902, 31.9, 2.8, 0], [3.080, 53.5, 2.9, .5], [3.715, 47.8, 3, 0],
    [20.690, 45.3, 1.25, .1], [20.371, 40.3, 2.2, .5], [20.770, 34, 2.5, .8], [19.750, 45.1, 2.9, 0], [19.512, 28, 3.1, .8], [18.616, 38.8, 0, 0], [18.835, 33.4, 3.5, 0], [18.982, 32.7, 3.2, 0], [19.846, 8.9, .8, .2], [19.771, 10.6, 2.7, .9], [19.090, 13.9, 3, 0], [22.961, -29.6, 1.2, .1], [2.120, 23.5, 2, .9], [1.911, 20.8, 2.6, .2],
    [11.062, 61.8, 1.8, .7], [11.031, 56.4, 2.4, 0], [11.897, 53.7, 2.4, 0], [12.257, 57, 3.3, 0], [12.900, 56, 1.8, 0], [13.399, 54.9, 2.2, 0], [13.792, 49.3, 1.9, 0], [14.845, 74.2, 2.1, .9], [15.345, 71.8, 3, .1], [17.943, 51.5, 2.2, 1], [17.507, 52.3, 2.8, .6], [16.400, 61.5, 2.7, .6], [16.688, 31.6, 2.8, .4], [16.504, 21.5, 2.8, .6], [17.582, 12.6, 2.1, .2], [15.578, 26.7, 2.2, 0], [14.261, 19.2, 0, .9], [16.490, -26.4, 1.1, 1], [2.319, -3, 3, 1], [.726, -18, 2, .8]],
  STAR_TIME: 18.9, NORTH: 36.05,
  // the clouds are one sheet, a kilometre or two up: how thick it is comes from one tile at three sizes, and the tile's own slopes say which side of a cloud the sun strikes (no second look towards the sun).
  // By day they stand in heaps, at dawn and in the evening they lie in bars across the sun, in the rain they are all there is
  shader: `
vec3 skyOver(vec3 c, vec3 d) {
  float up = smoothstep(0.0, 0.012, d.y) * (1.0 - uSky.w); if (up < 0.004) return c;
  vec3 L = uPoolD.xyz; float s = dot(d, L), warm = smoothstep(0.26, 0.46, (uKeyC.r - uKeyC.b) / max(uKeyC.r, 1e-3)) * (1.0 - uSky.y), rain = smoothstep(0.75, 1.0, uSky.x), t = uT * 0.0010;
  vec2 q = d.xz / (d.y + 0.09), ax = normalize(L.xz + vec2(1e-4, 0.0)), qa = vec2(dot(q, ax), dot(q, vec2(-ax.y, ax.x)));
  vec2 p = mix(q * 0.050, vec2(qa.x * 0.085, qa.y * 0.021) + 0.02 * sin(qa.yx * 0.9), warm);
  float lo = max(0.0, log2(0.32 / (d.y + 0.09))); vec4 A = textureLod(uGrain, vec3(p + vec2(t, 0.31), 2.0), 4.2 + 0.5 * lo), B = textureLod(uGrain, vec3(p * 2.3 + vec2(2.0 * t, 0.12), 0.0), 3.0 + lo), C = textureLod(uGrain, vec3(p * 7.1 + vec2(0.52, 3.0 * t), 0.0), 1.9 + lo);
  float m = 0.56 * A.z + 0.29 * B.z + 0.15 * C.z, th = mix(0.585, 0.40, uSky.x), k = smoothstep(th - 0.02 - 0.05 * warm, th + 0.13, m);
  vec2 g = (A.xy - 0.5) * 1.5 + (B.xy - 0.5) * 1.1 + (C.xy - 0.5) * 0.5, sd = mix(ax, vec2(1.0, 0.0), warm); float side = clamp(0.5 - 1.6 * dot(g, sd), 0.0, 1.0), deep = smoothstep(th, th + 0.26, m);
  k *= mix(smoothstep(0.03, 0.20, d.y), smoothstep(0.012, 0.075, d.y) * 0.9, warm); float near = exp2((s - 1.0) * 5.0);
  vec3 lit = mix(uHor * 0.80 + uKeyC * (0.10 + 0.16 * near), uKeyC * mix(vec3(0.30, 0.18, 0.21), vec3(0.62, 0.42, 0.27), near), warm), dim = mix(uHor * 0.62 + uTop * 0.20, uHor * vec3(0.42, 0.36, 0.44) + uTop * 0.25, warm); dim = mix(dim, uHor * 0.66, rain);
  c *= mix(vec3(1.0), mix(vec3(0.74, 0.74, 0.92), vec3(1.0), smoothstep(-0.7, 0.75, s)), warm * smoothstep(0.0, 0.10, d.y));
  c += uKeyC * mix(vec3(1.0), vec3(1.0, 0.80, 0.52), warm) * ((0.10 * exp2((s - 1.0) * 900.0) + warm * (0.34 * exp2((s - 1.0) * 420.0) + 0.16 * exp2((s - 1.0) * 60.0))) * (uSky.z < 0.02 ? 0.0 : 1.0) * (1.0 - uSky.y));
  c = mix(c, mix(lit, dim, clamp(mix(side, 1.0 - side, 0.0) * (0.35 + 0.75 * deep), 0.0, 1.0) * (1.0 - 0.45 * rain) + 0.45 * rain * deep), k * mix(0.86, 0.92, warm) * up);
  if (s > 0.9995 && uSky.z > 0.02) {
    vec3 X = normalize(cross(vec3(0.0, 1.0, 0.0), L)), Y = cross(L, X); vec2 o = vec2(dot(d, X), dot(d, Y)) / 0.0062; float r = length(o), w = fwidth(r), e = clamp((1.0 - r) / max(w, 1e-3) + 0.5, 0.0, 1.0);
    if (uSky.y > 0.02) { float z = sqrt(max(1.0 - r * r, 0.0)), l = smoothstep(-0.05, 0.25, dot(vec3(o, z), vec3(0.80, -0.55, 0.22))), sea = texture(uGrain, vec3(o * 0.045 + 0.4, 2.0), 1.5).z; c = mix(c, mix(uHor * 1.1, vec3(1.35, 1.32, 1.18) * (0.55 + 0.75 * sea), l), e * uSky.y * (1.0 - 0.8 * k)); }
    else { vec3 disc = mix(vec3(14.0, 13.0, 11.0), vec3(9.0, 4.6, 1.30) * (0.70 + 0.30 * sqrt(max(1.0 - r * r, 0.0))), warm); c = mix(c, disc, e * min(1.0, uSky.z) * (1.0 - 0.72 * k) * up); }
  }
  return c;
}`,
};
SETS.sky = function (K) {
  const { THREE } = K, set = K.newSet('sky'); FX.of(set); TRIP.level(set, SETS.sky.world);
  const H = SKY.HOURS.map(h => FX.moodSet(Object.assign({}, h, { sun: WORLD.dir(h.az, h.el) }))), Un = FX.moodSet(SKY.UNDER), M = Float64Array.from(H[0]), n = M.length, u = SKY.uSky.value;
  // rain: fine streaks about the seat, falling (view units, so the same at every width there is rain)
  const N = 700, r = FORM.rng(31), uR = { value: new THREE.Vector4() }, uUpS = FX.u.uUp;
  const rain = FX.links(set, N, { minPx: .55, maxPx: 1.6, light: .30, order: 70, depth: false, uniforms: { uR }, head: 'uniform vec4 uR;', move: `
    { vec3 c = vec3(iA.x, 0.0, iA.z), up = uUp; float y = fract(iA.y - uT * uR.y * (0.8 + 0.4 * iAux.z)) * 5.0 - 2.2; vec3 X = normalize(cross(up, vec3(0.0, 0.0, 1.0))), Z = cross(X, up); A = X * c.x + Z * c.z + up * y; B = A + up * uR.z; Ta = up; Tb = up; light *= step(iAux.z, uR.x) * (1.0 - uR.w); }` });
  for (let i = 0; i < N; i++) { let x, z; do { const a = 6.2832 * r(), q = .5 + 5.5 * Math.sqrt(r()); x = q * Math.cos(a); z = q * Math.sin(a) * .8 - 1.8; } while (Math.hypot(x, z - 3.1) < 2);   // (none falls where you sit)
    rain.at.iA.set([x, r(), z, .0022], 4 * i); rain.at.iB.set([0, 0, 0, .0022], 4 * i); rain.at.iCol.set([215, 222, 230, 255], 4 * i); rain.at.iAux[4 * i + 2] = 255 * r(); } rain.sent(); rain.name = 'rain'; set.group.add(rain);
  // the stars, far off in the directions they really have (compass and height worked out from the star time)
  const nS = SKY.STARS.length, uSt = { value: 0 }, stars = FX.glow(set, nS, { light: 1, fall: 9, order: 61, uniforms: { uSt }, head: 'uniform float uSt;', move: 'light *= uSt * (0.86 + 0.14 * sin(uT * (5.0 + 3.0 * fract(iPos.x * 7.3)) + iPos.z)) * smoothstep(0.02, 0.22, normalize(iPos.xyz).y);' });
  SKY.STARS.forEach(([ra, dec, mag, warm], i) => { const D = WORLD.D, ha = (SKY.STAR_TIME - ra) * 15 * D, de = dec * D, la = SKY.NORTH * D, sa = Math.sin(la) * Math.sin(de) + Math.cos(la) * Math.cos(de) * Math.cos(ha), el = Math.asin(sa), az = Math.atan2(-Math.cos(de) * Math.sin(ha), Math.sin(de) * Math.cos(la) - Math.cos(de) * Math.cos(ha) * Math.sin(la)), v = WORLD.dir(az / D, el / D), b = Math.pow(10, -.4 * (mag - 1.5) * .62); stars.at.iPos.set([v[0] * 150, v[1] * 150, v[2] * 150, .34 * Math.pow(b, .38)], 4 * i); stars.at.iCol.set([255 * (.86 + .14 * warm), 238, 255 * (1 - .28 * warm), 255 * Math.min(1, .62 * b)], 4 * i); }); stars.sent(); stars.name = 'stars'; set.group.add(stars);
  // ---- the clouds one passes. What both kinds share: how the noon sun and the sky light a cloud (n: which way it faces, up: how far out of its hollows it stands, sh: what stands between it and the sun)
  // (a cloud's own tile, drawn here: heads on heads, in four sizes, that run into one another softly, the small ones on the tops of the large. RG: how it slopes, B: how high, A: the largest two sizes alone)
  const uCloud = { value: null }; { const N = 256, H = new Float32Array(N * N), W = new Float32Array(N * N), K = [5, 11, 23, 47], KW = [.50, .26, .13, .06], r = FORM.rng(5), C = K.map(k => { const a = new Float32Array(3 * k * k); for (let i = 0; i < a.length; i++) a[i] = r(); return a; }), px = new Uint8Array(4 * N * N);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = 6.283185 * x / N, v = 6.283185 * y / N, wx = .010 * Math.sin(u + 2 * v + 1) + .004 * Math.sin(3 * v - 2 * u), wy = .010 * Math.sin(2 * u - v) + .004 * Math.sin(3 * u + 2 * v + 2); let h = 0; for (let o = 0; o < 4; o++) { const k = K[o], X = (x / N + wx) * k + k, Y = (y / N + wy) * k + k, a = Math.floor(X), b = Math.floor(Y), c = C[o]; let q = 0; for (let j = b - 1; j < b + 2; j++) for (let i = a - 1; i < a + 2; i++) { const e = 3 * ((j % k) * k + i % k), dx = i + .1 + .8 * c[e] - X, dy = j + .1 + .8 * c[e + 1] - Y; const d = 1 - (dx * dx + dy * dy) / (.50 + .5 * c[e + 2]); if (d > 0) q += Math.exp(7 * Math.sqrt(d) * (.55 + .45 * c[e + 2])) - 1; } h += KW[o] * Math.log(q + 1) / 7 * (o ? .35 + h : 1); if (o === 1) W[y * N + x] = h; } H[y * N + x] = h; }
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const at = (a, b) => H[(b & 255) * N + (a & 255)], e = 4 * (y * N + x), c = v => Math.max(0, Math.min(255, Math.round(v))); px[e] = c(127.5 + 1000 * (at(x + 1, y) - at(x - 1, y))); px[e + 1] = c(127.5 + 1000 * (at(x, y + 1) - at(x, y - 1))); px[e + 2] = c(300 * at(x, y)); px[e + 3] = c(330 * W[y * N + x]); }
    const t = uCloud.value = new THREE.DataTexture(px, N, N, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; }
  const L = set.level, E = [0, 0, 0], uE = { value: new THREE.Vector4() }, uDeck = { value: new THREE.Vector4(SKY.DECK, 0, 0, 0) }, CLOUD = `uniform highp vec4 uE, uDeck; uniform highp sampler2D uCloud; uniform highp sampler2DArray uGrain;
vec3 cloudLit(vec3 n, vec3 V, float up, float sh) { float k = smoothstep(-0.45, 0.95, dot(n, uKey)) * (1.0 - 0.72 * sh), rim = exp2((dot(V, -uKey) - 1.0) * 3.0); return uKeyC * (0.015 + 0.345 * k + 0.07 * rim) + mix(mix(uHor, uTop, 0.72) * 0.25, mix(uHor, uTop, 0.30) * 0.44, clamp(0.5 + 0.5 * dot(n, uUp), 0.0, 1.0) * up); }`;
  // the sea of clouds: rings round the eye, drawn from the furthest in, so that it can be soft everywhere: the tile laid askew over itself twice, so that nothing comes back, the higher one showing
  { const NR = 46, NS = 132, P = [], I = []; for (let i = 0; i <= NR; i++) for (let j = 0; j < NS; j++) { const a = 6.283185 * (j + .5 * (i & 1)) / NS; P.push(Math.sin(a), i ? 260 * Math.pow(1.135, i - 1) : 0, -Math.cos(a)); } for (let i = NR - 1; i >= 0; i--) for (let j = 0; j < NS; j++) { const p = i * NS + j, q = i * NS + (j + 1) % NS, u = p + NS, v = q + NS; if (i & 1) I.push(p, q, v, p, v, u); else I.push(p, q, u, q, v, u); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((v, i) => (i % 3 === 1 ? 1 : 0)), 3)); g.setIndex(I);
    const DEEP = `
const mat2 TWO = mat2(0.8, 0.6, -0.6, 0.8); float bigC(vec2 m) { return textureLod(uGrain, vec3(m / 23000.0 + 0.13, 2.0), 3.4).z - 0.5; }
float thick(float a, float b, float big) { float d = a - b; return 0.5 * (a + b + sqrt(d * d + 0.012)) + 0.95 * big + 0.95 * (uDeck.y - 0.70); }   // (over 0: cloud)`;
    const deck = FORM.mesh(set, g, FX.over(FX.glass(set, { geo: g, side: THREE.FrontSide, uniforms: { uCloud, uE, uDeck }, head: CLOUD + DEEP + 'varying highp vec2 vM; varying highp vec3 vW;', move: `
  { vec2 q = uE.xz + p.xz * p.y; vM = q + uDeck.z * vec2(0.42, -0.91); float l = max(1.6, log2(p.y * 0.05 / 24.0)); float a = textureLod(uCloud, vM / 6700.0, l).a - 0.45, b = textureLod(uCloud, TWO * vM / 4900.0 + 0.4, l + 0.4).a - 0.45; float d = thick(a, b, bigC(vM)); p = vec3(q.x, uDeck.x + 820.0 * max(d, -0.10) - 260.0, q.y); vW = p; }`, body: `{
  float far = length(vW.xz - uE.xz), near = length(vV); vec4 A = texture(uCloud, vM / 6700.0, 0.4), B = texture(uCloud, TWO * vM / 4900.0 + 0.4, 0.4), C = texture(uCloud, vM.yx / 1430.0, 0.8); float a = A.a - 0.45, b = B.a - 0.45, big = bigC(vM), k = smoothstep(-0.09, 0.09, a - b), hi = mix(B.b, A.b, k) - 0.5;
  float fine = exp2(-far / 9000.0), d = thick(a, b, big) + 0.30 * (hi - max(a, b)) + 0.10 * (C.b - 0.5) * fine; float al = smoothstep(0.0, 0.17, d) * smoothstep(1.0, 1.45, near); if (al < 0.004) discard;
  vec2 s = mix((B.xy - 0.5) * TWO, A.xy - 0.5, k) * 4.6 + 1.5 * (C.yx - 0.5) * fine; vec3 n = normalize(vec3(-s.x, 0.8, -s.y) * uW);
  vec2 S = vM + 520.0 * normalize((uW * uKey).xz); float h2 = thick(textureLod(uCloud, S / 6700.0, 2.5).a - 0.45, textureLod(uCloud, TWO * S / 4900.0 + 0.4, 2.9).a - 0.45, bigC(S)), sh = smoothstep(0.0, 0.22, h2 - d);
  vec3 c = cloudLit(n, V, smoothstep(-0.02, 0.50, d) * (0.62 + 0.38 * smoothstep(0.25, 0.6, mix(B.b, A.b, k))), sh); float on = exp2(-pow(far / 17000.0, 1.3)); al *= mix(1.0, 0.9 , 1.0 - on) * uA * uMelt * (1.0 - smoothstep(40000.0, 62000.0, far)); gl_FragColor = vec4(fxFin(mix(vBk, c, on)), 1.0) * al; return; }` })), 'deck', 64); deck.frustumCulled = false; set.deck = deck; }
  // and single ones on our way up and down, soft all through: each a sheet turned to the eye. [x, height, z, how wide]; metres
  { const r = FORM.rng(77), list = [], way = [[[8, 700, 60], [60, 1150, -150], [150, 1750, -420], [230, 2150, -640]], [[620, 2050, -1500], [720, 1500, -1720], [800, 950, -1950]]]; way.forEach((w, q) => { for (let i = 0; i < (q ? 34 : 38); i++) { const u = r() * (w.length - 1), j = Math.min(w.length - 2, Math.floor(u)), f = u - j, a = 6.283 * r(), size = (190 + 430 * r() * r() + (q ? 40 : 0)) * (!q && j === 2 ? 1.5 : 1), out = size * .9 + (500 + 900 * f) * Math.sqrt(r()); list.push([w[j][0] + (w[j + 1][0] - w[j][0]) * f + out * Math.cos(a), w[j][1] + (w[j + 1][1] - w[j][1]) * f + 260 * (r() - .5), w[j][2] + (w[j + 1][2] - w[j][2]) * f + out * Math.sin(a), size, q, r()]); } });
    list.sort((a, b) => a[4] - b[4] || a[1] - b[1]); const quad = new THREE.BufferGeometry(); quad.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0], 3)); quad.setAttribute('normal', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], 3)); quad.setIndex([0, 1, 2, 2, 1, 3]);
    const g = FX.inst(quad, list.length); list.forEach((e, i) => { g.attributes.iPos.array.set(e.slice(0, 4), 4 * i); g.attributes.iQuat.array.set([0, 0, 0, 1], 4 * i); g.attributes.iTint.array.set([255, 255, 255 * e[4], 255 * e[5]], 4 * i); }); const uP = { value: new THREE.Vector4() };
    const puffs = FORM.mesh(set, g, FX.over(FX.glass(set, { geo: g, uniforms: { uCloud, uE, uDeck, uP }, head: CLOUD + 'uniform vec4 uP; varying highp vec2 vC; varying highp vec4 vT;', move: `
  { vC = p.xy; vec3 F = normalize(uE.xyz - at.xyz), X = normalize(cross(vec3(0.0, 1.0, 0.0), F)), Y = cross(F, X); p = X * p.x * 1.25 + Y * p.y * 0.85 + F * 0.25 * (1.0 - dot(p.xy, p.xy)); vT = vec4(fract(tint.a * 7.31), fract(tint.a * 23.7), tint.b > 0.5 ? uP.y : uP.x, 0.0); if (vT.z < 0.004) on = 0.0; tint = vec4(1.0); }`, body: `{
  float near = length(vV); vec2 q = vC * vec2(0.30, 0.21) + vT.xy; vec4 A = texture(uCloud, q * 0.9, 0.5), B = texture(uCloud, q * 2.3 + 0.3, 0.8), C = texture(uGrain, vec3(q * 0.9 + 0.6, 3.0), 2.0); float r = dot(vC, vC), flatb = smoothstep(-0.95, -0.25, vC.y + 0.25 * (C.z - 0.5)); float d = 0.72 - r + 1.5 * (A.b - 0.5) + 0.35 * (B.b - 0.5) + 1.3 * (C.z - 0.5); float al = smoothstep(0.0, 0.75, d) * flatb * smoothstep(1.05, 2.3, near) * vT.z * smoothstep(1.0, 0.72, r) * 0.93; if (al < 0.004) discard;
  vec3 X = normalize(cross(uUp, V)), Y = cross(V, X); vec2 s = vC * vec2(0.9, 1.0) - 1.7 * (A.xy - 0.5) - 0.7 * (B.xy - 0.5); vec3 n = normalize(X * s.x + Y * (s.y + 0.15) + V * 0.55); vec3 c = cloudLit(n, V, 0.25 + 0.75 * smoothstep(-0.9, 0.5, vC.y + 0.8 * (A.z - 0.5)), 0.30 * smoothstep(0.3, 1.2, d) * smoothstep(0.3, -0.8, vC.y)); float on = exp2(-pow(near * uE.w / 17000.0, 1.3)); al *= uA * uMelt; gl_FragColor = vec4(fxFin(mix(vBk, c, on)), 1.0) * al; return; }` })), 'puffs', 66); set.puffs = puffs; puffs.uP = uP.value; }
  const DRY = FX.moodSet(Object.assign({}, SKY.DRY, { sun: WORLD.dir(SKY.DRY.az, SKY.DRY.el) }));
  return Object.assign(set, { params: { trip_at: 0, sky_hour: 0, sky_under: 0, sky_rain: 0 }, mood: M, labels: [], anchors: { origin: [0, 0, 0] }, cam: { default: [0, 0, 3.6, 0, 0, 0] },
    update(S) {
      set.level.put(S); const h = Math.min(4.999, Math.max(0, S.sky_hour)), i = Math.floor(h), k = h - i, a = H[i], b = H[i + 1], d = FORM.sm(0, 1, S.sky_under);
      for (let c = 0; c < n; c++) M[c] = a[c] + (b[c] - a[c]) * k;
      // (between the evening and the night the light does not travel along the sky: the sun's goes out where it set, greyer and greyer, and then the moon's comes up where the moon is)
      if (i === 3) { const m = k < .5 ? a : b, f = Math.abs(2 * k - 1), g = (m[19] + m[20] + m[21]) / 3; for (let c = 9; c < 19; c++) M[c] = m[c] * (c < 12 ? f : 1); for (let c = 19; c < 22; c++) M[c] = f * (g + (m[c] - g) * f); }
      const T = S.trip_at || 0, o = SKY.over(T); if (o[2]) for (let c = 0; c < n; c++) M[c] += (DRY[c] - M[c]) * o[2];
      if (d) for (let c = 0; c < n; c++) M[c] += (Un[c] - M[c]) * d;
      { const story = TRIP.own.u === 0, e = T - MARK.over; L.eye(E); uE.value.set(E[0], E[1], E[2], L.w); uDeck.value.y = o[0]; uDeck.value.z = o[1]; set.deck.visible = story && o[0] > .01 && E[1] > 500; set.puffs.uP.x = FORM.sm(-3.9, -2.9, e) * (1 - FORM.sm(-.4, .1, e)); set.puffs.uP.y = FORM.sm(.2, .8, e) * (1 - FORM.sm(3.2, 3.9, e)); set.puffs.visible = story && (set.puffs.uP.x > .01 || set.puffs.uP.y > .01); }
      const p = SKY.HOURS[i], q = SKY.HOURS[i + 1]; u.set((p.cloud + (q.cloud - p.cloud) * k) * (1 - .45 * o[2]), p.star + (q.star - p.star) * k, p.disc + (q.disc - p.disc) * k, d);
      uSt.value = u.y * (1 - d); stars.visible = uSt.value > .01 && FX.u.uAR.value < .5; { const Q = TRIP.last.q; stars.quaternion.set(Q[0], Q[1], Q[2], Q[3]); stars.position.set(0, 0, 3.6); }
      const w = set.level.w; uR.value.set(S.sky_rain, 9 * Math.min(1.6, .35 / Math.max(w, .02)) * .35, .16, FORM.sm(.05, .02, w)); rain.visible = S.sky_rain > .01 && uR.value.w < 1 && S.sky_under < .5;
    } });
};
SETS.sky.prep = () => FX.prep();
SETS.sky.world = { unit: 1, at: [0, 0, 0] };
