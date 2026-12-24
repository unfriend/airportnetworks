// A winter evening over the plain of Vienna: a sheet of low fog some 300 m deep, lit from below by the towns under it; an airliner comes in and sinks into it, and the
// view goes down after it, through the glow, to the hall.
//   fog_plane 0 to 1    the plane's way: from just over the fog into it
// Units: metres, the origin on the hall's floor (WORLD). The fog is a height over the ground, not a param: what hides the view is worked out from where the seat is.
// Three things are drawn: the sheet seen from above (sea), the airliner with its lights, and, while the seat is in the fog, the fog itself (veil) with the lamps in it.
SETS.fog = function (K) {
  const { THREE } = K, set = K.newSet('fog'), f = FX.of(set), L = TRIP.level(set, SETS.fog.world), G = L.g, D = Math.PI / 180, v1 = x => ({ value: x }), v3 = (x = 0, y = 0, z = 0) => ({ value: new THREE.Vector3(x, y, z) }), v4 = (x = 0, y = 0, z = 0, w = 0) => ({ value: new THREE.Vector4(x, y, z, w) }), rnd = K.rng ? K.rng(11) : Math.random;
  const sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, U = FX.u, TOP = 300, LONG = 64;   // (TOP: how high the fog stands; LONG: the plane's length)
  // the plane: over this place as it touches the fog, going this way (it comes down more steeply than a real one, 5 degrees, or it would take a minute)
  const AT = [-560, TOP + 4, -330], GO = (() => { const v = [.80, -.085, .60], l = Math.hypot(...v); return v.map(x => x / l); })(), RUN = 430;

  // ---------------------------------------------------------------- its soft shapes: one small tile of noise, laid over itself at five sizes that follow the zoom
  const NN = 256, tNoise = (() => {
    const C = 8, g = new Float32Array(C * C * 2), px = new Uint8Array(4 * NN * NN), h = new Float32Array(NN * NN); let at = 0; const next = () => { for (let i = 0; i < C * C; i++) { const a = 6.2832 * rnd(); g[2 * i] = Math.cos(a); g[2 * i + 1] = Math.sin(a); } };
    const noise = (x, y, c) => { const X = Math.floor(x), Y = Math.floor(y), u = x - X, v = y - Y, dot = (i, j) => { const k = 2 * (((Y + j) % c) * C + ((X + i) % c)); return g[k] * (u - i) + g[k + 1] * (v - j); }, s = t => t * t * t * (t * (6 * t - 15) + 10), a = s(u), b = s(v); return (dot(0, 0) * (1 - a) + dot(1, 0) * a) * (1 - b) + (dot(0, 1) * (1 - a) + dot(1, 1) * a) * b; };
    next(); for (let y = 0; y < NN; y++) for (let x = 0; x < NN; x++) { const n = noise(x / NN * C, y / NN * C, C); h[y * NN + x] = .62 * n + .5 * (Math.sqrt(n * n + .012) - .22); }   // (soft waves with rounded backs)
    for (let y = 0; y < NN; y++) for (let x = 0; x < NN; x++) { const i = y * NN + x, e = (y * NN) + (x + 1) % NN, w = (y * NN) + (x + NN - 1) % NN, s = ((y + 1) % NN) * NN + x, n = ((y + NN - 1) % NN) * NN + x, q = v => Math.max(0, Math.min(255, Math.round(127.5 + 127.5 * v))); px.set([q(h[i]), q((h[e] - h[w]) * 5), q((h[s] - h[n]) * 5), 255], 4 * i); }
    const t = new THREE.DataTexture(px, NN, NN, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; t.name = 'fog shapes'; return t;
  })();
  // ---------------------------------------------------------------- the towns under it: the globe's own lamps (data/globe.bin), spread as 300 m of fog spreads them, in two maps, 420 and 44 km wide
  const GN = 192, BOX = MODELS.meta('globe').box, lamp = MODELS.arr('globe', 'lamp'), glow = MODELS.arr('globe', 'glow'), nl = lamp.length / 2, bright = glow.length / nl, WIDE = [210000, 22000], tGlow = (() => {
    const px = new Uint8Array(4 * GN * GN), acc = [new Float32Array(GN * GN), new Float32Array(GN * GN)], lay = (m, x, z, r, k) => { const s = GN / 2 / WIDE[m], cx = (x * s) + GN / 2, cz = (z * s) + GN / 2, q = Math.max(1.1, r * s), R = Math.ceil(2.6 * q), D2 = (1000 * s / q) ** 2; if (cx < -R || cz < -R || cx > GN + R || cz > GN + R) return; for (let j = Math.max(0, Math.floor(cz - R)); j <= Math.min(GN - 1, cz + R); j++) for (let i = Math.max(0, Math.floor(cx - R)); i <= Math.min(GN - 1, cx + R); i++) { const e = ((i + .5 - cx) ** 2 + (j + .5 - cz) ** 2) / (q * q); acc[m][j * GN + i] += k * Math.exp(-e) * D2; } };   // (light a square kilometre, so both maps agree)
    for (let i = MODELS.meta('globe').lamps; i < nl; i++) {
      const la = BOX[0] + (BOX[2] - BOX[0]) * lamp[2 * i] / 65535, lo = BOX[1] + (BOX[3] - BOX[1]) * lamp[2 * i + 1] / 65535, d = WORLD.dir(la, lo), x = d[0] * WORLD.R, z = d[2] * WORLD.R; if (Math.abs(x) > 230000 || Math.abs(z) > 230000) continue;
      const k = glow[bright * i] / 255; lay(0, x, z, 3200, .19 * k); if (Math.abs(x) < 28000 && Math.abs(z) < 28000) { lay(1, x, z, 3200, .12 * k); for (let j = 0; j < 4; j++) lay(1, x + 1800 * (rnd() - .5), z + 1800 * (rnd() - .5), 330 + 700 * rnd() * rnd(), .016 * k); }
    }
    // (the lamps round the hall itself: nearer than the satellite's picture can tell)
    for (let i = 0; i < 26; i++) { const a = 6.283 * rnd(), r = 260 + 2300 * rnd() * rnd(); lay(1, r * Math.cos(a), r * Math.sin(a), 240 + 160 * rnd(), .03); }
    for (let i = 0; i < GN * GN; i++) { px[4 * i] = 255 * Math.sqrt(1 - Math.exp(-acc[0][i])); px[4 * i + 1] = 255 * Math.sqrt(1 - Math.exp(-acc[1][i])); px[4 * i + 3] = 255; }
    const t = new THREE.DataTexture(px, GN, GN, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.generateMipmaps = false; t.needsUpdate = true; t.name = 'fog towns'; return t;
  })();
  set.group.addEventListener('removed', () => { tNoise.dispose(); tGlow.dispose(); });

  const uF = v3(), uZoom = v4(1, 0, 1, 0), uPl = v4(), uBl = v4(), uVeil = v4(), uGo = v3(...GO), uEye = v3();   // uZoom: a view unit, metres; its log2; how closed the sheet is; how far it reaches. uPl: the plane's place, how deep in. uBl: strobe, beacon, landing lights
  const uni = { tNoise: v1(tNoise), tGlow: v1(tGlow), uF, uZoom, uPl, uBl, uVeil, uGo, uEye, uA: set.uA, uMelt: f.uMelt, uFin: U.uFin, uAR: U.uAR, uPx: K.U.uPx };
  const HEAD = `uniform highp sampler2D tNoise, tGlow; uniform highp vec4 uZoom, uPl, uBl, uVeil; uniform highp vec3 uF, uGo, uEye; uniform highp float uA, uMelt, uFin, uAR, uPx;
vec3 curve(vec3 c) { vec3 q = 6.2 * max(c, vec3(0.0)); return c * (q + 0.5) / (c * (q + 1.7) + 0.06); }
vec3 fin(vec3 c) { return uFin > 0.5 ? curve(c) : c; }
`, VERT = `vec3 eyeL() { return (cameraPosition - modelMatrix[3].xyz) * mat3(modelMatrix) / dot(modelMatrix[0].xyz, modelMatrix[0].xyz); }
vec4 clipL(vec3 p) { return projectionMatrix * (modelViewMatrix * vec4(p, 1.0)); }
`, SEA = `
// how high the fog stands over its mean at a place (metres), and how it slopes there: five sizes of the one tile, from some eight view units to a quarter, each fading in and out as the zoom goes on
vec3 relief(vec2 p) {
  vec3 s = vec3(0.0); float b = floor(uZoom.y) + 2.0, high = 0.5; vec2 bend = vec2(0.0);
  for (int i = 0; i < 5; i++) {
    float k = b - float(i), x = k - uZoom.y, w = smoothstep(2.0, 1.0, x) * smoothstep(-3.0, -2.0, x), len = exp2(k), a = k * 2.1; mat2 R = mat2(cos(a), sin(a), -sin(a), cos(a));
    vec3 t = texture2D(tNoise, R * (p + bend * len) / (8.0 * len) + vec2(0.137, 0.731) * k).xyz * 2.0 - 1.0; float amp = min(0.30 * len, 26.0 + 0.004 * len) * (0.55 + 0.9 * high); bend = mix(bend, 0.55 * (t.yz * R), w); high = mix(high, 0.5 + 0.5 * t.x, 0.7 * w);
    s += vec3(t.x * amp, (t.yz * R) * (amp / len * 3.2)) * w;
  }
  // (and the furrow the plane has drawn)
  vec2 d = normalize(uGo.xz), r = p - uPl.xz; float al = -dot(r, d), c = r.x * d.y - r.y * d.x, k = uPl.w * smoothstep(-4.0, 70.0, al) * exp(-max(al, 0.0) / 700.0), wd = 9.0 + 0.035 * max(al, 0.0), e = exp(-c * c / (wd * wd)), y = -17.0 * k * e + 7.0 * k * exp(-pow((abs(c) - 1.9 * wd) / wd, 2.0));
  s.x += y; s.yz += vec2(d.y, -d.x) * (34.0 * k * e * c / (wd * wd)); return s;
}
vec2 bendOf(vec2 p) { return 90.0 * (texture2D(tNoise, p / 1100.0).yz * 2.0 - 1.0); }   // (no dome is a perfect round)
// from near, the villages' and roads' own lamps: each a soft dome of light in the fog over it, as many as the satellite's picture says there is light (a cell of 210 m holds one or none)
float domes(vec2 p) {
  vec2 q = p / 210.0, c = floor(q); float s = 0.0;
  for (int i = 0; i < 9; i++) { vec2 k = c + vec2(float(i % 3) - 1.0, float(i / 3) - 1.0); vec3 h = fract(sin(vec3(dot(k, vec2(127.1, 311.7)), dot(k, vec2(269.5, 183.3)), dot(k, vec2(419.2, 371.9)))) * 4375.5453); vec2 d = q - k - 0.15 - 0.7 * h.xy; float r = 0.13 + 0.20 * h.x * h.z; s += step(0.42, h.z) * (0.35 + 0.65 * h.y) * exp(-dot(d, d) / (r * r)); }
  return s;
}
vec3 towns(vec2 p) { vec2 a = p / ${(2 * WIDE[0]).toFixed(1)} + 0.5, b = p / ${(2 * WIDE[1]).toFixed(1)} + 0.5; float n = smoothstep(0.48, 0.24, length(b - 0.5)), g = texture2D(tGlow, a).x, h = texture2D(tGlow, b).y; g = mix(g, h, n * smoothstep(17.5, 14.5, uZoom.y)); g *= g; g *= 0.35 + 0.65 * g; return mix(vec3(1.0, 0.38, 0.10), vec3(1.0, 0.62, 0.32), g) * g; }
`;
  function mesh(geo, name, vs, fs, order) {
    const m = new THREE.ShaderMaterial({ name: 'fog-' + name, uniforms: uni, vertexShader: HEAD + VERT + SEA + vs, fragmentShader: HEAD + SEA + fs, transparent: true, depthWrite: false, side: THREE.DoubleSide }); m.toneMapped = false; set.mats.push(m);
    m.blending = THREE.CustomBlending; m.blendEquation = THREE.AddEquation; m.blendSrc = m.blendSrcAlpha = THREE.OneFactor; m.blendDst = m.blendDstAlpha = THREE.OneMinusSrcAlphaFactor; const e = new THREE.Mesh(geo, m); e.name = 'fog ' + name; e.frustumCulled = false; e.renderOrder = order; G.add(e); return e;
  }

  // ---------------------------------------------------------------- the sheet from above
  const disc = (() => { const p = [0, 0, 0], x = [], N = 48, R = [.12, .35, .7, 1]; for (const r of R) for (let i = 0; i < N; i++) p.push(r * Math.cos(6.28318 * i / N), 0, r * Math.sin(6.28318 * i / N)); for (let i = 0; i < N; i++) { x.push(0, 1 + (i + 1) % N, 1 + i); for (let j = 0; j < 3; j++) { const a = 1 + j * N + i, b = 1 + j * N + (i + 1) % N; x.push(a, b, a + N, b, b + N, a + N); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(x); return g; })();
  const sea = mesh(disc, 'sheet', `varying vec3 vP, vE; void main() { vP = vec3(uF.x + position.x * uZoom.w, ${TOP}.0, uF.z + position.z * uZoom.w); vE = eyeL(); gl_Position = clipL(vP); }`, `
varying vec3 vP, vE;
void main() {
  vec3 E = vE - vP; float far = length(E); vec3 e = E / far; vec2 p = vP.xz; vec2 sh = e.xz / max(e.y, 0.18);
  p += sh * relief(p).x; vec3 h = relief(p); vec3 n = normalize(vec3(-h.y, 1.0, -h.z));
  float hill = clamp(h.x / (30.0 + 0.006 * uZoom.x), -1.0, 1.2), thick = 1.0 + 0.9 * hill, back = pow(clamp(0.5 + 0.5 * dot(n, normalize(vec3(-0.25, 0.30, -1.0))), 0.0, 1.0), 3.0), lee = 0.5 + 0.5 * n.y, pit = smoothstep(-0.9, 0.7, hill);
  vec3 c = vec3(0.024, 0.040, 0.086) * (0.35 + 0.65 * lee * lee) * (0.45 + 0.75 * pit) + vec3(0.105, 0.085, 0.125) * back * (0.35 + 0.65 * pit); c *= mix(0.60, 1.0, smoothstep(15.5, 11.5, uZoom.y));   // (from far up as dark as the land)
  { vec3 t = towns(p); float near = smoothstep(11.6, 9.4, uZoom.y); if (near > 0.01) t = mix(t, t * 0.55 + vec3(1.0, 0.60, 0.27) * (0.62 * domes(p + bendOf(p)) * smoothstep(0.0, 0.10, t.r)), near); c += t * (0.80 * exp(-1.25 * thick) * (1.0 + 2.4 * smoothstep(10.5, 14.5, uZoom.y))); }
  // the plane's own lamps on the fog about it: the white flash at its wings' ends, the red one, and the two beams it lands by
  vec3 q = vec3(p.x, ${TOP}.0 + h.x, p.y) - uPl.xyz; float dd = dot(q, q); vec3 b = q - uGo * 95.0; float al = dot(b, uGo), ac = length(b - uGo * al);
  c += vec3(0.85, 0.92, 1.0) * (uBl.x * 0.34 / (1.0 + dd / 520.0 + dd * dd / 1.2e6)) + vec3(1.0, 0.10, 0.06) * (uBl.y * 0.30 / (1.0 + dd / 420.0 + dd * dd / 9.0e5)) + vec3(1.0, 0.80, 0.54) * (0.34 * uBl.z * exp(-al * al / 4200.0 - ac * ac / 520.0)) + vec3(1.0, 0.78, 0.5) * (0.10 * uBl.w / (1.0 + dd / 500.0));
  // seen from high up it lies in the hollows of the land: over the plain and along the rivers, and thins out towards the hills
  float m = texture2D(tNoise, p / 330000.0 + 0.31).x + 0.45 * texture2D(tNoise, p / 91000.0).x, r = length(p) / 125000.0, a = smoothstep(0.92, 1.12, m + 0.75 * (1.0 - r) * 0.9); a = mix(a, 1.0, uZoom.z);
  float o = length(vP.xz - uF.xz) / uZoom.w; a *= smoothstep(1.0, 0.72, o) * uA * uMelt; if (uAR > 0.5) a *= smoothstep(2.6, 1.7, length(vP.xz - uF.xz) / uZoom.x); else c = mix(c, vec3(0.030, 0.045, 0.085), 1.0 - exp(-pow(far / uZoom.x / 16.0, 2.0)));
  if (a < 0.003) discard; gl_FragColor = vec4(fin(c) * a, a);
}`, 20); sea.material.depthTest = false;   // (seen from far up the Earth's own hills and its curve would cut through a flat sheet)

  // ---------------------------------------------------------------- the airliner (its shape: packages/airports3d, our own; from the globe's data)
  const jetGeo = new THREE.BufferGeometry(); jetGeo.setAttribute('position', new THREE.BufferAttribute(MODELS.arr('globe', 'jet'), 3)); jetGeo.setAttribute('aN', new THREE.BufferAttribute(MODELS.arr('globe', 'jetN'), 4)); jetGeo.setIndex(new THREE.BufferAttribute(MODELS.arr('globe', 'jetX'), 1));
  const BASIS = 'vec3 R = normalize(cross(uGo, vec3(0.0, 1.0, 0.0))), Y = cross(R, uGo);';
  const jet = mesh(jetGeo, 'airliner', `attribute vec4 aN; varying vec3 vP, vN, vE, vM; varying float vK;
void main() { ${BASIS} vec3 q = (position + vec3(0.5, 0.0, 0.0)) * ${LONG}.0, n = aN.xyz / 127.0; vM = position; vK = aN.w; vN = uGo * n.x + Y * n.y + R * n.z; vP = uPl.xyz + uGo * q.x + Y * q.y + R * q.z; vE = eyeL() - vP; gl_Position = clipL(vP); }`, `
varying vec3 vP, vN, vE, vM; varying float vK;
void main() {
  vec3 n = normalize(vN), e = normalize(vE); if (dot(n, e) < 0.0) n = -n; float up = 0.5 + 0.5 * n.y, rim = pow(1.0 - max(dot(n, e), 0.0), 3.0), back = pow(max(dot(n, normalize(vec3(-0.25, 0.16, -1.0))), 0.0), 1.4);
  vec3 t = towns(vP.xz), c = vec3(0.075, 0.105, 0.185) * (0.20 + 0.80 * up * up) + (vec3(0.13, 0.075, 0.04) + t * 0.6) * (1.0 - up) * (1.0 - up) + vec3(0.62, 0.36, 0.34) * (0.55 * back * back) + vec3(0.34, 0.46, 0.72) * rim * 0.7; if (vK > 2.5 && vK < 4.5) c *= 0.72;
  { vec3 h = normalize(e + normalize(vec3(-0.25, 0.30, -1.0))); c += vec3(0.95, 0.72, 0.66) * (0.55 * pow(max(dot(n, h), 0.0), 60.0)); }   // (its polish)
  float fin_ = smoothstep(0.055, 0.075, vM.y) * smoothstep(-0.80, -0.86, vM.x) * step(abs(vM.z), 0.02); c += vec3(0.95, 0.93, 0.86) * 0.42 * fin_ * smoothstep(0.17, 0.05, vM.y);   // (the tail's lamps on its fin)
  c += vec3(0.8, 0.9, 1.0) * uBl.x * 0.10 + vec3(1.0, 0.1, 0.05) * uBl.y * 0.16 * step(vM.y, 0.0);
  float row = step(vK, 0.5) * step(0.004, vM.y) * step(vM.y, 0.0115) * step(-0.86, vM.x) * step(vM.x, -0.10), one = smoothstep(0.62, 0.42, abs(fract(vM.x * 92.0) - 0.5) * 1.4); float seat = floor(vM.x * 92.0), dark = step(0.80, fract(sin(seat * 12.9898) * 43758.5453)), mine = step(abs(seat + 41.0), 0.5) * step(0.0, vM.z); c += (mix(vec3(3.1, 2.15, 1.10), vec3(0.25, 0.20, 0.16), dark) * (1.0 - mine) + vec3(5.2, 0.62, 0.95) * mine) * row * one;   // (one of them sits our passenger's: the virus's colour)
  float top = ${TOP}.0 + relief(vP.xz).x, a = exp(-max(top + 3.0 - vP.y, 0.0) / 9.0) * uA * uMelt; if (a < 0.01) discard; gl_FragColor = vec4(fin(c) * a, a);
}`, 32); jet.material.depthWrite = true; jet.material.side = THREE.FrontSide;
  // its lamps, each a soft star, wider the deeper it is in the fog. aL: place on the plane, size (metres); aC: colour, which of uBl it follows
  const quads = (n, own) => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = n; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6); for (const k in own) g.setAttribute(k, new THREE.InstancedBufferAttribute(new Float32Array(own[k].flat()), 4)); return g; };
  const LAMPS = [[-.67, .045, -.49, 5], [-.67, .045, .49, 5], [-.68, .045, -.49, 9], [-.68, .045, .49, 9], [-.42, -.055, 0, 8], [-1, .03, 0, 4], [-.33, -.035, -.05, 13], [-.33, -.035, .05, 13], [-.4405, .0075, .052, 3.4]], LCOL = [[1, .08, .05, 3], [.1, 1, .35, 3], [.85, .92, 1, 0], [.85, .92, 1, 0], [1, .1, .06, 1], [1, .95, .85, 3], [1, .88, .7, 2], [1, .88, .7, 2], [1, .13, .24, 3]];   // (the last: the window behind which the virus sits)
  const stars = mesh(quads(9, { aL: LAMPS, aC: LCOL }), 'lamps of the plane', `attribute vec4 aL, aC; varying vec2 vQ; varying vec3 vC;
void main() { ${BASIS} vec3 P = uPl.xyz + (uGo * (aL.x + 0.5) + Y * aL.y + R * aL.z) * ${LONG}.0, E = normalize(eyeL() - P), X = normalize(cross(vec3(0.0, 1.0, 0.0), E)), Z = cross(E, X); float in_ = smoothstep(6.0, -14.0, P.y - ${TOP}.0), k = aC.w < 0.5 ? uBl.x : aC.w < 1.5 ? uBl.y : aC.w < 2.5 ? uBl.z * (0.35 + 0.65 * pow(max(dot(E, uGo), 0.0), 2.0)) : uBl.w, r = aL.w * (1.0 + 1.7 * in_);
  vQ = position.xy; vC = aC.rgb * (k * uA * uMelt * mix(1.0, 0.42, in_) * exp(-max(${TOP}.0 - 26.0 - P.y, 0.0) / 14.0)); gl_Position = k < 0.01 ? vec4(2.0, 2.0, 2.0, 1.0) : clipL(P + (X * position.x + Z * position.y) * r + E * 6.0); }`, `
varying vec2 vQ; varying vec3 vC; void main() { float q = dot(vQ, vQ); if (q > 1.0) discard; float a = (1.0 - q) * (1.0 - q); vec3 c = vC * a * (2.6 * exp(-q * 90.0) + 0.42 * exp(-q * 9.0) + 0.06); c = fin(c); gl_FragColor = vec4(c, uAR * 0.5 * max(c.r, max(c.g, c.b))); }`, 40);

  // ---------------------------------------------------------------- in the fog: what it hides, as a shell about the seat, and the lamps that come out of it
  const veil = mesh(new THREE.SphereGeometry(1, 24, 16), 'fog', `varying vec3 vD; void main() { vD = position; vec4 c = projectionMatrix * vec4(mat3(viewMatrix) * mat3(modelMatrix) * position, 1.0); gl_Position = vec4(c.xy, 0.0, c.w); }`, `
varying vec3 vD;
void main() {
  vec3 d = normalize(vD), t = normalize(uF - uEye); float c0 = dot(d, t), down = -d.y; vec3 X = normalize(cross(vec3(0.0, 1.0, 0.0), t)), Y = cross(t, X); vec2 q = vec2(dot(d, X), dot(d, Y)) / max(0.35 + c0, 0.25);
  // drifts of it that come towards you as you go down: two sizes of the tile, each growing from the middle and fading
  float l = uZoom.y * 1.1, g = fract(l), s = 0.0; for (int i = 0; i < 2; i++) { float k = g + float(i); s += (texture2D(tNoise, q * 0.16 * exp2(k) + vec2(0.37, 0.11) * (float(i) - floor(l))).x - 0.5) * (i == 0 ? g : 1.0 - g) * 2.0; }
  float warm = uVeil.y * exp(-(1.0 - c0) * 5.5) + 0.20 * smoothstep(-0.2, 0.9, down);
  vec3 c = vec3(0.017, 0.025, 0.046) * (1.15 - 0.45 * down) + vec3(1.0, 0.50, 0.20) * (0.085 * warm); c *= 1.0 + 1.15 * s;
  float a = clamp(uVeil.x * (1.0 + 0.35 * s * (1.0 - uVeil.x)), 0.0, 1.0) * uA * (uAR > 0.5 ? 0.75 : 1.0); if (a < 0.003) discard; gl_FragColor = vec4(fin(c) * a, a);
}`, 90); veil.material.depthTest = false; veil.material.side = THREE.BackSide;
  const spots = [], tints = []; for (let i = -3; i <= 3; i++) for (let j = -1; j <= 1; j++) { spots.push([i * 12, 9, -4 + 19 * j, 44]); tints.push([1, .56, .23, .16]); }                       // (the hall's own light, through its glass)
  for (let i = 0; i < 46; i++) { const a = 6.283 * rnd(), r = 60 + 300 * Math.sqrt(rnd()); if (Math.abs(r * Math.sin(a)) < 45 && Math.abs(r * Math.cos(a)) < 95) continue; const cool = rnd() < .35; spots.push([r * Math.cos(a), 9, r * Math.sin(a), 12]); tints.push(cool ? [.72, .84, 1, .8] : [1, .62, .30, 1]); }
  const halos = mesh(quads(spots.length, { aL: spots, aC: tints }), 'lamps in the fog', `attribute vec4 aL, aC; varying vec2 vQ; varying vec3 vC; varying float vH;
void main() { vH = step(aL.w, 20.0); vec3 P = aL.xyz, E = eyeL() - P; float d = length(E); E /= d; vec3 X = normalize(cross(vec3(0.0, 1.0, 0.0), E)), Z = cross(E, X); float k = aC.w * uVeil.z * uA * exp(-d / 230.0) * smoothstep(12.0, 45.0, d); vQ = position.xy; vC = aC.rgb * k; gl_Position = k < 0.002 ? vec4(2.0, 2.0, 2.0, 1.0) : clipL(P + (X * position.x + Z * position.y) * (aL.w * (1.0 + d / 260.0))); }`, `
varying vec2 vQ; varying vec3 vC; varying float vH; void main() { float q = dot(vQ, vQ); if (q > 1.0) discard; float a = (1.0 - q) * (1.0 - q); vec3 c = fin(vC * a * (vH > 0.5 ? 1.7 * exp(-q * 60.0) + 0.75 * exp(-q * 6.0) + 0.16 : 0.24)); gl_FragColor = vec4(c, uAR * 0.5 * max(c.r, max(c.g, c.b))); }`, 91); halos.material.depthTest = false;

  // (vH: a lamp has a core, the hall's light through its glass is one glow)
  const back = [0, 0, 3.6], seat = [0, 0, 0], q1 = [0, 0, 0, 1];
  return Object.assign(set, { params: { fog_plane: 0, trip_at: 0 }, mood: { top: '#070b18', low: '#0c1322', pool: '#1b2438', size: 1.4, up: .5 },
    update(S, t) {
      if (!L.put(S)) return; const p = TRIP.pose(S.trip_at || 0), w = p.w, lw = p.lw, u = S.fog_plane;
      q1[0] = -p.q[0]; q1[1] = -p.q[1]; q1[2] = -p.q[2]; q1[3] = p.q[3]; TRIP.turn(q1, back, seat); const y = p.f[1] + seat[1] * w; uEye.value.set(p.f[0] + seat[0] * w, y, p.f[2] + seat[2] * w); uF.value.set(p.f[0], p.f[1], p.f[2]);
      uZoom.value.set(w, Math.log2(w), 1 - sm(4.95, 5.2, lw), Math.min(40 * w, 260000 + 40 * Math.max(0, 12000 - w)));
      // (the seat's height over the ground says how much fog there is about you: none over it, all of it inside, less again near the ground)
      const inside = 1 - sm(TOP + 1, TOP + 120, y), low = sm(15, 62, y), v = lw < 3.4 ? inside * low : 0; uVeil.value.set(v, 1 - sm(60, 420, y), lw < 3.2 ? inside * sm(14, 30, y) : 0, 0);
      const s = (u - .5) * RUN; uPl.value.set(AT[0] + GO[0] * s, AT[1] + GO[1] * s, AT[2] + GO[2] * s, sm(.18, .62, u));
      const b = (S.trip_at || 0) % 1.3, r = ((S.trip_at || 0) + .7) % 1.1, seen = sm(3.6, 3.2, lw); uBl.value.set((b < .05 ? b / .05 : b < .40 ? Math.exp(-(b - .05) * 11) : 0) * seen, (r < .4 ? Math.sin(Math.PI * r / .4) : 0) * seen, seen, seen);
      sea.visible = v < .999 && y > TOP - 40; jet.visible = stars.visible = lw < 3.7 && u > 0 && u < 1 && v < .98; veil.visible = v > .003; halos.visible = uVeil.value.z > .003;
    }, anchors: { origin: [0, 0, 0] }, labels: [], cam: { default: [0, 0, 3.6, 0, 0, 0] } });
};
SETS.fog.prep = ms => MODELS.prep('globe', ms) && FX.prep();
SETS.fog.world = { unit: 1, at: [0, 0, 0], lw: [5.6, 5.0, 1.05, .8] };
