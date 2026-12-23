// All the way in 3, city (S2): Vienna at evening from about 10 km up to the edge of the park. The models are data/city.bin
// (src/models/city.mjs and city-*.mjs, src/notes/S2.md), in metres about the spot, laid by one scale and one place: nothing is placed here.
//
// One text for houses, landmarks, bridges, trees and wood. aKind.x says what a face is: 0 a wall with windows, 1 a roof, 2 a flat roof or paving, 3 stone, 4 a glass front, 5 leaves; aUv its place on the wall (metres / 512, / 256).
// The shade of the houses over the way: aBake.y holds how high they stand towards the evening sun, as a tangent, so the edge of the shade climbs
// the walls as the sun does. All that can be worked out a corner is: d3Move leaves in the varyings, for the body,
//   vKind.x 0 a front, 1 a plain face, 2 leaves (they wear the picture of crowns);  vKind.z the sun, before its clamp;  a front: vUv in windows, vKind.w windows a pixel (one over), vBake.y
//   how far it has gone into its mean, vBake.z that mean;  a plain face: vUv in the noise, vBake.y its light, vBake.z how strong the noise is.
// The models' files are in metres; the set lays them in its own units of CITY_U metres (float32 and 16 bits hold there).
const CITY_U = 15000, CITY_LIFT = `uniform sampler2D uHigh;
float cityLift(inout vec3 p) {
  vec3 m = p * 15000.0; m.y += texture2D(uHigh, m.xz / 16500.0 + 0.5).r * 400.0 - dot(m.xz, m.xz) / 12742000.0; p = m / 15000.0;
  return distance((uCI * (modelMatrix * vec4(p, 1.0))).xyz, uSeat) * exp2(3.3219281 * uZ) / 2856.0;   // (metres a pixel of the headset)
}
`;
const CITY_LAMPS = CITY_LIFT + 'void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) { cityLift(p); }';
const CITY_MOVE = CITY_LIFT + `uniform highp vec3 uSun, uAmb, uAir; uniform highp vec4 uEs;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  float w = cityLift(p), k = vKind.x, dark = 1.0 - vBake.x; vec2 m = p.xz * 15000.0;
  vKind.z = 7.14 * (max(uKey.y / length(uKey.xz), 0.30) - vBake.y * 2.75 + 0.75) + 0.5;
  if (k < 2.5) {   // (houses of a few pixels go towards their mean, or they glitter as they grow; far: the same for the picture's own pixels, a small window)
    float far = smoothstep(5.0, 18.0, w * 2856.0 * length(modelMatrix[0].xyz) / (uPx * projectionMatrix[1][1]));
    vCol.rgb = mix(vCol.rgb, vec3(0.17, 0.13, 0.105), max(0.34 * smoothstep(1.5, 6.0, w), 0.88 * far)); n = normalize(mix(n, vec3(0.0, 1.0, 0.0), 0.7 * far));
  }
  if (k > 5.5) {   // (the canal by the park: the colour of the river, CITY_GMOVE, on its own mesh: aUv runs along it)
    vec3 e = (uCI * vec4(cameraPosition, 1.0)).xyz - (uCI * (modelMatrix * vec4(p, 1.0))).xyz, V = normalize(e), S = normalize(vec3(uKey.x, 0.0, uKey.z)); float f = 1.0 - max(V.y, 0.0), g = clamp(0.42 - 0.50 * dot(normalize(V.xz + 1e-4), S.xz), 0.0, 1.0); f *= f * f; g *= g * 0.5;
    vCol.rgb *= vec3(0.030, 0.070, 0.078) * (uAmb * 1.7 + uSun * 0.35) + mix(uAir * vec3(0.46, 0.64, 0.92), uSun * vec3(1.0, 0.88, 0.68) * 0.66, g) * (0.26 + 0.74 * max(g, f));
    vKind.x = 3.0; vUv *= vec2(9.0, 23.0); vBake.z = 0.26 * (1.0 - smoothstep(0.8, 3.0, w)); n = vec3(0.0, 1.0, 0.0);
  } else if (k < 0.5 || k > 3.5 && k < 4.5) {
    vec2 z = k < 0.5 ? vec2(0.36, 0.27) : vec2(0.02, 0.24);
    vUv = (vUv * vec2(512.0, 256.0) - vec2(0.0, 1.0)) * z; vBake.y = smoothstep(0.5, 1.4, w); vBake.z = k < 0.5 ? 0.22 : 0.62; vKind.w = 1.0 / (z.y * w + 0.02); vBake.w = 0.5 + (k < 0.5 ? 0.25 : 0.42) * vKind.w; vKind.y *= 0.36; vKind.x = 0.0; vCol.a = 4.0 * vBake.z * vKind.y + 0.19 * dark;
    if (k > 3.5) vCol.rgb *= 0.7 + 0.006 * p.y * 15000.0;   // (glass: it takes the sky the higher up the more)
  } else {
    vKind.x = k > 4.5 ? 2.0 : 1.0;
    vUv = m * (k > 4.5 ? 0.00390625 : 0.0041);
    vBake.z = k < 1.5 ? 0.42 * (1.0 - smoothstep(3.0, 7.0, w)) : 0.0;
    vBake.y = k > 2.5 && k < 3.5 ? vKind.y * (2.4 + 3.6 * exp2(-p.y * 330.0)) : k > 4.5 ? 0.0 : k > 1.5 ? dark * 0.6 : dark * 2.0;
  }
}`;
const CITY_BODY = `uniform sampler2D uPic; uniform vec3 uLit, uDusk;
void d3Body(inout Surf s, vec3 L) {
  s.sun = clamp(vKind.z, 0.0, 1.0);
  if (vKind.x > 2.5) { vec4 h = texture2D(uNoise, vUv); s.glow = s.alb * (1.0 + vBake.z * (h.g + h.b - 1.0)); s.alb = vec3(0.0); }
  else if (vKind.x > 1.5) s.alb *= 2.6 * texture2D(uPic, vUv).rgb;
  else {
    vec2 q = vUv; if (vKind.x < 0.5) q = floor(vUv * vec2(0.5, 1.0)) * 0.00390625 + s.wet * 0.7;
    vec4 h = textureLod(uNoise, q, 0.0);
    if (vKind.x > 0.5) { s.alb *= 1.0 + vBake.z * (h.b - 0.5); s.glow = s.alb * (uLit * vBake.y); }
    else {
      vec2 f = clamp(vBake.w - abs(fract(vUv) - 0.5) * vKind.w, 0.0, 1.0);
      float pane = mix(f.x * f.y, vBake.z, vBake.y), foot = max(1.0 - 0.36 * vUv.y, 0.0);
      s.alb *= 1.0 - 0.72 * pane; s.glow = uLit * mix(step(1.0 - s.wet, h.a) * pane * h.b * 8.0 + foot * foot * (1.0 - s.ao), s.rough, vBake.y);   // (rough: a wall's mean light, for far off: a wall of a pixel would blink)
    }
  }
  s.glow += s.alb * uDusk;
}
`;
// The ground: the painted picture; its alpha: under .08 water (0 its middle), from .14 on the tangent of the horizon towards the sun. The street lamps
// shine where it is pale, most in the shade: the roads. A corner: vKind.z the sun before the picture's tangent is taken off, vBake.y how strong the
// noise is, vBake.z how much softer the picture is read
const CITY_GMOVE = CITY_LIFT + `varying highp vec3 vAir, vWater; uniform highp vec3 uRim, uDusk, uSun, uAmb, uAir; uniform highp vec4 uEs, uOut; uniform float uFar;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  float w = cityLift(p); vKind.z = 7.14 * (max(uKey.y / length(uKey.xz), 0.30) + 0.75) + 3.70; vBake.y = 0.26 * (1.0 - smoothstep(2.0, 6.0, w)); vBake.z = 0.8 * smoothstep(1.0, 3.0, w);
  float r = max(vCol.r, uFar); vAir = mix(uDusk, uRim * mix(vec3(0.94, 0.78, 0.68), vec3(1.0), vCol.r), r); vBake.x = 1.0 - r;
  { float o = clamp(uOut.x - uOut.y * dot(p.xz, p.xz) + uOut.z * (sin(19.0 * p.x + 5.0 * p.z) + sin(23.0 * p.z - 7.0 * p.x)), 0.0, 1.0); vBake.w = o * o * (3.0 - 2.0 * o) * uOut.w; }
  // (the water is lit word for word as the region's river is, RIVER_MOVE in globe.js, its run through the town taken as one straight line: one river)
  mat3 B = mat3(uCI) * mat3(modelMatrix); vec3 e = ((uCI * vec4(cameraPosition, 1.0)).xyz - (uCI * vec4(modelMatrix[3].xyz, 1.0)).xyz) * B / dot(B[0], B[0]), V = normalize(e - p), S = normalize(vec3(uKey.x, 0.0, uKey.z)), H = vec3(-V.x, 0.0, -V.z);
  float nv = max(V.y, 0.0), f = 1.0 - nv, air = (1.0 - exp2(-0.10 / (nv + 0.055))) * uEs.w, k = clamp(0.36 + 0.60 * dot(p.xz, S.xz) / (length(p.xz) + 0.4 * length(e)) + 0.36 * dot(H / max(length(H), 1e-4), S) + 0.05, 0.0, 1.0); k *= k * 0.5; f *= f * f;
  vWater = (vec3(0.035, 0.075, 0.105) * (uAmb * 1.7 + uSun * 0.35) + mix(uAir * vec3(0.42, 0.62, 0.95), uSun * vec3(1.0, 0.88, 0.68) * 0.66, k) * (0.30 + 0.70 * max(k, f))) * (1.0 - air) + uAir * air;
}`;
const CITY_GROUND = `varying highp vec3 vAir, vWater; uniform sampler2D uPic; uniform vec3 uLit;
void d3Body(inout Surf s, vec3 L) {
  vec4 c = texture2D(uPic, vUv, vBake.z), g = texture2D(uNoise, L.xz * 210.0); float wet = clamp(2.9 - 12.0 * c.a, 0.0, 1.0), shade = clamp(3.0 * c.a - 1.25, 0.0, 1.0);
  c.rgb *= 1.0 + vBake.y * (g.b - 0.5); s.sun = 1.5 * clamp(vKind.z - 22.8 * c.a, 0.0, 1.0); s.ao = 1.0 - 0.25 * shade;
  s.glow = mix(uLit * (max(c.r - 0.24, 0.0) * (1.2 + 2.2 * shade)) + c.rgb * vAir, vWater * (0.72 + 2.0 * min(c.a, 0.08) + vBake.y * (g.g - 0.5)), wet);
  s.alb = c.rgb * (vBake.x * (1.0 - wet));
  d3Hz.y *= vBake.w * clamp(1.3 - 2.3 * s.wet + 5.0 * s.wet * (1.0 - s.wet) * (g.b - 0.5), 0.0, 1.0);   // (into the park it goes in rags)
}
`;
// the blocks' index, left out of the file: each face is a fan of its own corners, as many as aKind.z says; the last two corners only stretch the box.
// And the ball round what is really there, for the frustum
function* cityFans(g) {
  const K = g.attributes.aKind.array, P = g.attributes.position.array, b = g.userData.box, n = K.length / 4 - 2, lo = [9, 9, 9], hi = [-9, -9, -9]; let m = 0, w = 0, k = 0;
  for (let i = 0; i < n; k++) { if (k % 8192 === 8191) yield; const c = K[4 * i + 2]; m += c - 2; i += c; } yield;
  const id = new (n > 65535 ? Uint32Array : Uint16Array)(3 * m);
  for (let i = 0; i < n; k++) { if (k % 4096 === 4095) yield; const c = K[4 * i + 2]; for (let q = 1; q + 1 < c; q++) { id[w++] = i; id[w++] = i + q; id[w++] = i + q + 1; } i += c; }
  for (let i = 0; i < 3 * n; i++) { if (i % 24576 === 24575) yield; const v = P[i] / 65535, q = i % 3; if (v < lo[q]) lo[q] = v; if (v > hi[q]) hi[q] = v; }
  g.setIndex(new THREE.BufferAttribute(id, 1)); g.userData.tris = m;
  const e = b[1], v = q => b[0][q] + (lo[q] + hi[q]) / 2 * e[q]; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(v(0), v(1), v(2)), Math.hypot(...[0, 1, 2].map(q => (hi[q] - lo[q]) * e[q])) / 2 + 60 / CITY_U); return g;
}
// a mesh of the file, in the set's units
function cityGeo(name) {
  const g = FORMS.geo(name), b = g.userData.box; if (g.userData.laid) return g; g.userData.laid = true;
  g.userData.box = [0, 1].map(i => b[i].map(v => v / CITY_U)); g.boundingSphere.center.divideScalar(CITY_U); g.boundingSphere.radius /= CITY_U; return g;
}
SETS.city = function (K) {
  const set = K.newSet('city'), Lkey = DIVE_LKEY.city, L = ZL(Lkey), U = ZF(Lkey) / 2, sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, P = [];
  const zAt = r => Math.log10(2 * r / DIVE.air), FINE = 3.0, UP = [4.05, 3.7], DOWN = [2.92, 2.62], AWAY = [3.32, 3.04], OUT = [3.55, 3.35], high = { value: null }, HAND = REGION_CITY.hand;
  // the ground's height out to 8 km, one picture of 96 x 96, read by every corner
  const heights = function* () { const n = 96, d = new Uint8Array(4 * n * n); for (let j = 0; j < n; j++, yield) for (let i = 0; i < n; i++) { const e = ((i + .5) / n - .5) * 16500, s = ((j + .5) / n - .5) * 16500; d[4 * (j * n + i)] = Math.max(0, Math.min(255, Math.round(255 * PL.ground(e, -s) / 400))); d[4 * (j * n + i) + 3] = 255; } const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; t.name = 'city heights'; return t; };
  function add(name, geo, mat, o) { const m = new (o.points ? THREE.Points : THREE.Mesh)(geo, mat), f = diveRotP([PL.body.Fo[0], PL.body.Fo[1], 0]); m.name = name; m.position.set(-f[0] / U, (diveFoot() + (o.up || 0)) / U, -f[2] / U); m.visible = false; m.renderOrder = o.order || 0; m.frustumCulled = !!o.cull; set.group.add(m); set.mats.push(mat); set.prime.push(geo); P.push(Object.assign({ name, mesh: m, mat, geo }, o)); }
  // the lamps' colour now
  const uLit = { value: new THREE.Vector3() }, uDusk = { value: new THREE.Vector3() }, uRim = { value: new THREE.Vector3() }, uFar = { value: 0 };
  // how much of the painted ground is there: whole out to REGION_CITY.fade[0], nothing from fade[1] on, its edge wavy; w: how far it has come in over the land
  const FADE = REGION_CITY.fade.map(r => (r / CITY_U) ** 2), uOut = { value: new THREE.Vector4(FADE[1] / (FADE[1] - FADE[0]), 1 / (FADE[1] - FADE[0]), .13, 1) };
  // (the lamps burn on until the houses are close: the mood has let them go by then)
  function light(Z) { EARTH.light(Z); const u = D3.u, l = Math.max(u.uLamps.value, .8 * sm(2.7, 3.2, Z)), k = u.uKey.value; uLit.value.set(l, .56 * l, .24 * l);
    // (uDusk: the light of the whole evening sky that the mood's two fills leave out of the streets. uRim: the region's own light on level land, EARTH in globe.js,
    // for our ground's rim, and by uFar for all of it while the town is a patch in that land)
    uFar.value = sm(3.75, 4.25, Z);
    uOut.value.w = Math.min(1, Math.max(0, (HAND - Z) / REGION_CITY.slow));
    const c = u.uKeyC.value, h = .8 + .5 * sm(3.5, 4.1, Z); uDusk.value.set((.06 * c.x + .11) * h, (.06 * c.y + .095) * h, (.06 * c.z + .06) * h); const E = EARTH.shared();
    const y = Math.max(k.y, 0), low = 1 / (y + .05) - E.uEs.value.x, g = 4 * .22 * E.uGr.value.z * (y + .04) / (y + .30), S = E.uSun.value, A = E.uAmb.value, V = E.uAir.value, v = (i, k) => (S[i] * g + .6 * V[i]) * 2 ** (-k * low) + 1.03 * A[i]; uRim.value.set(.77 * v('x', .06), .78 * v('y', .13), .82 * v('z', .26)); }
  // how much of an eye a disc of r metres fills that is seen from where you sit
  // (the shares below are of what is seen: the ground is drawn after the houses that stand on it)
  const disc = (r, Z) => Math.min(1, .063 * Math.pow(2 * r / Math.pow(10, Z), 2));
  const solid = (geo, ground, dirt = [.20, .165, .135]) => D3.mat('dry', { geo, pull: true, move: ground ? CITY_GMOVE : CITY_MOVE, body: ground ? CITY_GROUND : CITY_BODY, uniforms: Object.assign({ uHigh: high, uLit, uDusk, uRim, uFar, uOut }, EARTH.some('uSun', 'uAmb', 'uAir', 'uEs'), { uGround: { value: new THREE.Vector4(...dirt, 1) } }, { uPic: { value: FORMS.tex(ground || 'crowns') } }) });
  // (the ground goes over the land it lies on: a blend, its depth kept)
  const laid = (geo, pic) => { const m = EARTH.over(solid(geo, pic)); m.depthWrite = true; lay.push(m); return m; }, lay = [];
  const born = Z => sm(UP[0], UP[1], Z), here = (p, Z) => Z <= (p.from === undefined ? 99 : p.from) && Z > p.to - (p.melt ? D3.meltW(Z) : 0), count = (p, Z) => (p.geo.index ? p.geo.index.count : p.geo.attributes.position.count);
  // (UP: the houses rise out of the picture of their own roofs as you come; OUT, DOWN: those of the outer and then the middle districts, by then a few
  // pixels high at the skyline, sink into it again and leave)
  const built = function* () {
    high.value = yield* heights(); yield;
    for (const [n, from, to] of [['core', HAND, 3.95], ['ground', HAND, zAt(2300)]]) { const g = cityGeo('city.' + n); yield; add('ground', g, laid(g, 'C2'), { up: n === 'core' ? -5 : .8, from, to, order: 8, share: Z => .08 * disc(2300, Z) }); yield; }
    { const h = cityGeo('city.land'); yield; add('ground', h, laid(h, 'C1'), { up: .8, from: HAND, to: zAt(2300), order: 8, share: Z => .24 * disc(8000, Z) }); yield; }
    const t = FORMS.tex('crowns'); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.needsUpdate = true;
    for (const [n, d] of [['mid0', DOWN], ['mid1', AWAY], ['outer', OUT]]) { const g = yield* cityFans(cityGeo('city.' + n)); add(n, g, solid(g), { from: UP[0], to: d[1], share: Z => .05 * disc(5000, Z), born: Z => born(Z) * (1 - sm(d[0], d[1], Z)) }); yield; }
    for (let i = 0; FORMS.has('mesh', 'city.near' + i); i++) { const g = yield* cityFans(cityGeo('city.near' + i)); add('near ' + i, g, solid(g), { from: FINE, to: i ? 1.2 : 1.9, cull: true, share: .05, over: 1.25, melt: true }); yield; }
    { const c = yield* cityFans(cityGeo('city.coarse')); add('coarse', c, solid(c), { from: UP[0], to: FINE, share: Z => .15 * disc(3000, Z), born, melt: true }); yield; }
    { const g = cityGeo('city.marks'); yield; add('marks', g, solid(g, null, [.055, .085, .04]), { from: UP[0], to: .9, share: Z => .085 * disc(4000, Z), born }); yield; }   // (landmarks, bridges, quays, the ring's bands, hedges and woods)
    const s = cityGeo('city.lamps'), g = new THREE.BufferGeometry(); for (const k in s.attributes) g.setAttribute(k, s.attributes[k]); g.userData = s.userData; g.boundingSphere = s.boundingSphere; yield;
    add('lamps', g, D3.mat('lamp', { geo: g, pull: true, move: CITY_LAMPS, uniforms: { uHigh: high, uDot: { value: new THREE.Vector4(9 / U, 2.8, 6, 2.2) } } }), { points: true, up: .8, order: 20, from: HAND, to: 2.62, share: .01 });
  };
  return Object.assign(set, {
    L, Lkey, child: diveChild('city'), files: ['city'], far: 'C1', prime: [], labels: [],
    build() { P.length = 0; return built(); },
    drawn: Z => Z <= HAND && Z > zAt(480),
    update(S) { const Z = S.dz; light(Z); for (const p of P) { const on = p.mesh.visible = here(p, Z); if (!on) continue; if (p.born) p.mat.uniforms.uBorn.value = p.born(Z); if (p.melt || p.from === UP[0]) D3.melt(p.mat, p.from === FINE ? FINE - Z : p.from === UP[0] ? (UP[0] - Z) * D3.meltW(Z) / .06 : Infinity, p.to === FINE ? FINE - Z : -Infinity, D3.meltW(Z), 0);
        p.mesh.renderOrder = p.mat.userData.d3.melts ? p.from === FINE ? 8.7 : 8.6 : p.order || 0; }   // (while it melts it is drawn over the painted ground, which blends too)
      // (while the houses and woods are still flat the ground lies up to 12 m of depth under them, or it would flicker through them)
      { const h = Z <= UP[0] ? 12 * (1 - born(Z)) : 0; for (const m of lay) { m.polygonOffset = h > 0; m.polygonOffsetUnits = 14e4 * h / Math.pow(10, Z); } } },
    load(Z) { return P.filter(p => here(p, Z)).map(p => ({ family: p.mat.userData.d3.family, share: typeof p.share === 'function' ? p.share(Z) : p.share, over: p.over || 1.05, ops: D3.ops(p.mat).f, name: p.name })); },
    counts(Z) { const c = { draws: 0, tris: 0, points: 0, segs: 0, glass: 0, models: [] }; if (!set.drawn(Z)) return c; for (const p of P) if (here(p, Z)) { c.draws++; if (p.points) c.points += count(p, Z); else c.tris += count(p, Z) / 3; } return c; },
    sdf: p => Math.hypot(p[0], p[1], p[2]) - 1, contains(p, r = 0) { return set.sdf(p) + r <= 1e-12; },
    cover(Z, view = 1) { const s = Math.pow(10, L - Z), F = dqRot(DIVE.Q.city, set.F || [0, 0, 0]); return diveDiscCover(Math.hypot(F[0], F[2]) * s, s, view); },
  });
};
