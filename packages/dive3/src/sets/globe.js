// All the way in 3, globe: the Earth from 4,281 km off Vienna round to its far side, and the air at its edge; and what the
// ground of globe.js and region.js have in common (EARTH): one shader text and two round pictures about the spot
// (src/models/earth-bake.mjs), so the two meshes are one surface with one light and there is no seam to hide.
// The pictures hold real colours, the real weather of one day and the light a low sun lays on real heights; the rest is
// worked out a corner (all of it changes slowly over a ball): day, dusk and night by the sun's height there, light reddened
// by its way through the air, the sun's broad sheen on open water, the air over the ground (thick at the limb), the cities'
// lamps where it is dark. The river and the air at the limb are the same shader. The way light reddens and the air by its
// path: after the living globe's Earth, packages/airports3d, commit 66aab76fc.
const EARTH = (() => {
  // uEs: 1 / (the sun's height at Vienna + 0.05), the sheen, the lamps, how much of the air. uGr: over 0, uDusk holds the
  // grain of real fields instead of the lamps, so many tiles a unit of the mesh; how strong the grain is, the sun on the
  // ground, the sky in the river. uSun, uAmb, uAir: the sun, the light of the sky, the colour of the air
  const MOVE = `varying highp vec3 vSun, vAmb, vShe; varying highp vec4 vOver; varying highp float vLamp;
uniform highp vec4 uWide, uAirR, uEs, uGr; uniform highp vec3 uSun, uAmb, uAir;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  mat3 B = mat3(uCI) * mat3(modelMatrix); vec3 e = ((uCI * vec4(cameraPosition, 1.0)).xyz - (uCI * vec4(modelMatrix[3].xyz, 1.0)).xyz) * B / dot(B[0], B[0]);
  float riv = 0.0, gli = 0.0, h = vUv.y * vUv.y;
  // 1, the river: a ribbon with both edges on its middle line (vKind.y: which, the sunward one the brighter; vKind.w: how wide it is here), drawn apart by its width or uWide.y of its
  // distance, and a little nearer to each eye than the ground, so a coarser ground never covers it
  if (vKind.x > 0.5 && vKind.x < 1.5) {
    vec3 t = d3Tan(n, aBake.w); float w = max(uWide.x * (0.7 + 0.6 * vKind.w), uWide.y * distance(p, e)), g = dot(t, normalize(uKey - n * dot(n, uKey)));
    p += cross(n, t) * (w * (vKind.y * 2.0 - 1.0)); p = mix(p, e, uWide.z); riv = min(1.0, 2.2 * uWide.x / w) * uWide.w; gli = (0.35 + 0.9 * g * g) * (0.6 + 0.8 * vKind.y);
  }
  // 2, the air at the limb: laid, for each eye, on the looks that pass the Earth's edge, from it up to where no air is left
  // (from inside the air: well up the sky). uv: round it, and how high. uAirR: the air's height, the ball's radius (units of
  // the mesh, the middle of the Earth at -y), how bright
  if (vKind.x > 1.5) {
    vec3 a = e + vec3(0.0, uAirR.y, 0.0); float d = length(a), x = (uAirR.y + uAirR.x) / d, dip = acos(min(uAirR.y / d, 1.0)); a /= d;
    float w = dip - acos(min(x, 1.0)) + 30.0 * max(x - 1.0, 0.0), up = w * (h - 0.004) - dip, f = vUv.x * 6.2831853;
    vec3 u = normalize(cross(a, abs(a.x) < 0.8 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 0.0, 1.0))), v = cross(a, u);
    p = e + ((u * cos(f) + v * sin(f)) * cos(up) + a * sin(up)) * (1.004 * d * sin(dip)); n = normalize(p + vec3(0.0, uAirR.y, 0.0));
  }
  vec3 V = normalize(e - p), R = reflect(-V, n), X = vec3(-0.06, -0.13, -0.26); float mu = dot(n, uKey), nv = max(dot(n, V), 0.0), up = max(mu, 0.0), k = 0.5 + 0.5 * dot(R, uKey), low = 1.0 / (up + 0.05) - uEs.x;
  if (vKind.x > 1.5) {
    float g = exp2(-34.0 * h); vSun = vec3(0.0); vAmb = vec3(0.0); vShe = vec3(0.0); vLamp = 0.0;
    vOver = vec4(uAir * exp2(X * min(low, 14.0) * g) * mix(vec3(0.55, 0.74, 1.05), vec3(1.2, 1.08, 0.94), g) * (exp2(-8.5 * h) * (1.0 - h) * smoothstep(-0.16, 0.12, mu) * uAirR.z), 0.0);
  } else {
    float day = smoothstep(-0.10, 0.10, mu), air = (1.0 - exp2(-0.10 / (nv + 0.055))) * uEs.w, o = 1.0 - air;
    vec3 T = exp2(X * low) * day, sun = uSun * T * (uGr.z * (up + 0.04) / (up + 0.30)), amb = uAmb * (0.03 + day);
    vec3 water = vec3(0.05, 0.08, 0.10) * (sun + amb) + mix(uAir, uSun, k * k * k) * (gli * uGr.w);
    vOver = vec4(uAir * T * air + water * (o * riv), 1.0); o *= 1.0 - riv;
    vSun = sun * (4.0 * o); vAmb = amb * o; vShe = uSun * T * (exp2((k - 1.0) * 34.0) * uEs.y * o); vLamp = (1.0 - smoothstep(-0.10, 0.10, mu)) * uEs.z * o;
  }
}`;
  const BODY = `varying highp vec3 vSun, vAmb, vShe; varying highp vec4 vOver; varying highp float vLamp; uniform sampler2D uDay, uDusk; uniform highp vec4 uGr;
void d3Body(inout Surf s, vec3 L) {
  vec4 a = texture2D(uDay, vUv); vec3 b = texture2D(uDusk, uGr.x > 0.0 ? vL.xz * uGr.x : vUv).rgb;
  float w = clamp(a.b / (a.r + 0.004) * 2.0 - 2.2, 0.0, 1.0);
  s.sun = 0.0; s.ao = 0.0; d3Hz.x *= vOver.a;
  s.glow = a.rgb * (vSun * (a.a * a.a * (1.0 + (b.g - 0.5) * uGr.y * (1.0 - w))) + vAmb) + vShe * w + b * vLamp + vOver.rgb;
}`;
  // a cloud: which way its small heads face and how open they lie is in the picture; the light goes round and through it,
  // and where it is thin, at its rim, what lies behind shows
  // vK: the sun in the cloud's own frame, for a way it faces written 0 to 1; vC, vD: sun and sky behind so much air; vE: how
  // squarely we look on it, and the light that comes through a rim
  const PUFF_MOVE = `varying highp vec3 vK, vC, vD; varying highp vec2 vE; uniform highp float uPuff, uThick; uniform highp vec3 uSun, uAmb, uAir;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  p *= uPuff; vec2 r = vec2(1.0 - 2.0 * q.y * q.y, 2.0 * q.y * q.w), k = vec2(uKey.x * r.x - uKey.z * r.y, uKey.x * r.y + uKey.z * r.x);
  mat3 B = mat3(uCI) * mat3(modelMatrix); vec3 c = (uCI * (modelMatrix * vec4(at.xyz, 1.0))).xyz, V = normalize((uCI * vec4(cameraPosition, 1.0)).xyz - c - B * (d3Turn(q, p) * at.w)), N = d3Turn(q, n);
  float nv = max(dot(N, V), 0.0), e = 1.0 - nv, t = max(-dot(V, uKey), 0.0), o = exp2(-distance((uCI * vec4(cameraPosition, 1.0)).xyz, c) * uThick);
  vK = vec3(2.0 * k, max(N.y, 0.0) * uKey.y - k.x - k.y); vC = uSun * vec3(1.71, 1.39, 1.04) * o; vD = uAmb * ((0.44 + 0.26 * max(N.y, 0.0)) * o); vE = vec2(nv, 0.24 * t * t * e * e * max(N.y, 0.0));
}`;
  const PUFF_BODY = `varying highp vec3 vK, vC, vD; varying highp vec2 vE; uniform sampler2D uSkin; uniform highp vec3 uAir;
void d3Body(inout Surf s, vec3 L) {
  vec3 m = texture2D(uSkin, vUv).rgb; float open = m.b;
  s.sun = 0.0; s.ao = 0.0; s.glow = vC * (smoothstep(-0.25, 0.60, dot(m.rg, vK.xy) + vK.z) * (0.25 + 0.75 * open) + vE.y * open) + vD * open + uAir * 0.12;
  d3Hz.y *= smoothstep(0.08, 0.60, vE.x * (0.45 + 1.1 * open));
}`;
  let U = null, zU = NaN;
  // the uniforms both sets share; made once the pictures are in
  function shared() {
    if (U) return U; const day = FORMS.tex('earth.day'), dusk = FORMS.tex('earth.dusk'), grain = FORMS.tex('earth.grain'); grain.wrapT = THREE.RepeatWrapping; for (const t of [day, dusk, grain]) { t.wrapS = THREE.RepeatWrapping; t.anisotropy = 8; }
    U = { uDay: { value: day }, uDusk: { value: dusk }, uEs: { value: new THREE.Vector4() }, uGr: { value: new THREE.Vector4(0, 0, 1, 1) }, uAirR: { value: new THREE.Vector4(.016, 1, 0, 0) }, uWide: { value: new THREE.Vector4(0, 0, 0, 0) }, uSun: { value: new THREE.Vector3() }, uAmb: { value: new THREE.Vector3() }, uAir: { value: new THREE.Vector3() } }; U.uDusk.pics = [dusk, grain]; return U;
  }
  const at = (T, Z) => { for (let i = 1; i < T.length; i++) if (Z >= T[i][0]) { const a = T[i - 1], b = T[i], f = Math.min(1, Math.max(0, (a[0] - Z) / (a[0] - b[0]))); return a[1] + (b[1] - a[1]) * f * f * (3 - 2 * f); } return T[T.length - 1][1]; };
  const GLINT = [[5.3, 1.1], [4.6, .6], [3.6, .42]], SHEEN = [[7.3, .5], [6.4, .6], [5.8, .35], [2, .35]], LAMPS = [[7.3, 2.2], [6.4, 1.9], [5.9, 1.3], [5.3, 0]], VEIL = [[7.3, 1], [5.5, 1], [4.4, .8], [3, .3]], LIT = [[7.3, 1.35], [6.4, 1.6], [5.7, 2.9], [4.6, 2.7], [3, 1.9]];
  // (the mood's light, nearer to white by so much: a land under a wholly orange sun is orange)
  const pale = (v, c, k, s) => { const g = .3 * c.x + .59 * c.y + .11 * c.z; return v.set((c.x + (g - c.x) * k) * s, (c.y + (g - c.y) * k) * s, (c.z + (g - c.z) * k) * s); };
  function light(Z) {
    if (Z === zU) return; zU = Z; const g = Z < 5.3, D = D3.u, k = D.uKeyC.value, y = .3 * k.x + .59 * k.y + .11 * k.z; U.uEs.value.set(1 / (Math.max(D.uKey.value.y, 0) + .05), at(SHEEN, Z), at(LAMPS, Z) * D.uLamps.value, at(VEIL, Z));
    U.uDusk.value = U.uDusk.pics[g ? 1 : 0]; U.uGr.value.set(g ? ZF('size_region') / 2 / 24000 : 0, g ? 1.2 : 0, at(LIT, Z), at(GLINT, Z));
    pale(U.uSun.value, k, .45, 1); pale(U.uAmb.value, D.uFillA.value, .4, 1); U.uAir.value.set(.21, .27, .37).multiplyScalar(y);
  }
  const ground = (geo, own) => D3.mat('dry', { geo, pull: true, move: MOVE, body: BODY, uniforms: Object.assign({}, shared(), own) });
  const puff = (geo, own) => { const u = shared(), m = D3.mat('dry', { geo, pull: true, move: PUFF_MOVE, body: PUFF_BODY, uniforms: Object.assign({ uSkin: { value: FORMS.tex('earth.puff') }, uSun: u.uSun, uAmb: u.uAmb, uAir: u.uAir }, own) }); m.transparent = true; m.premultipliedAlpha = true; m.blending = THREE.CustomBlending; m.blendSrc = THREE.OneFactor; m.blendDst = THREE.OneMinusSrcAlphaFactor; return m; };
  function air(geo, own) {
    const m = ground(geo, own);
    // (light added to what lies behind, in AR to your room; it hides nothing)
    m.transparent = true; m.depthWrite = false; m.blending = THREE.CustomBlending; m.blendSrc = m.blendDst = THREE.OneFactor; m.blendSrcAlpha = THREE.ZeroFactor; m.blendDstAlpha = THREE.OneFactor; return m;
  }
  // a mesh of the set: at the foot of the focus, the set's own turn undone (the models lie as the content does: x east, y up)
  function mesh(set, geo, mat, name, order = 0) { if (geo.isInstancedBufferGeometry) geo.instanceCount = geo.userData.n; const o = new THREE.Mesh(geo, mat), u = ZF(DIVE_LKEY[set.key]) / 2; o.name = name; o.frustumCulled = false; o.renderOrder = order; const q = dqInv(DIVE.Q[set.key]); o.quaternion.set(q[0], q[1], q[2], q[3]); o.position.set(...dqRot(q, [0, (PL.body.blanketTop - PL.body.Fo[2] - .012) / u, 0])); set.group.add(o); set.mats.push(mat); set.prime.push(geo); return o; }
  return { ground, air, puff, light, mesh, shared, at, R: () => ZF('size_earth') / 2, forget() { U = null; zU = NaN; } };
})();

SETS.globe = function (K) {
  const set = K.newSet('globe'), L = ZL('size_earth'), OFF = 5.7;   // (the region reaches past the horizon from there on)
  const share = Z => Math.min(.75, .35 * Math.pow(10, 7.1 - Z) ** 2); let ball = null, air = null;
  return Object.assign(set, {
    L, Lkey: 'size_earth', child: diveChild('globe'), files: ['earth'], far: null, prime: [], labels: [],
    build() {
      EARTH.forget(); const g = FORMS.geo('earth.globe'), a = FORMS.geo('earth.air'); ball = EARTH.mesh(set, g, EARTH.ground(g), 'ground');
      air = EARTH.mesh(set, a, EARTH.air(a, { uAirR: { value: new THREE.Vector4(.016, 1, 1, 0) } }), 'air', 20); const u = EARTH.shared(); set.prime.push(u.uDay.value, ...u.uDusk.pics); return false;
    },
    drawn: Z => Z > 3.3,
    update(S) {
      const Z = S.dz; EARTH.light(Z); ball.visible = Z > OFF; const v = air.material.uniforms.uAirR.value;
      // the air's true height, 100 km where nothing of it is left, but never so thin that its glow is under a pixel or so
      v.x = Math.max(.0157, .0157 * .55 * Math.pow(10, Z - 6.8)); v.z = EARTH.at([[7.3, 1.1], [6.4, .8], [5.4, .36], [4.4, .24], [3.3, 0]], Z); air.visible = v.z > 0;
    },
    load(Z) { return [{ family: 'dry', share: Z > OFF ? share(Z) * Math.min(1, Math.pow(10, Z - 6.1)) : 0, over: 1, ops: ball ? D3.ops(ball.material).f : 130, name: 'ground' }, { family: 'dry', share: .06, over: 1, ops: air ? D3.ops(air.material).f : 60, name: 'air' }]; },
    counts(Z) { const c = { draws: 0, tris: 0, points: 0, segs: 0, glass: 0, models: [] }; if (!ball || !set.drawn(Z)) return c; if (Z > OFF) { c.draws++; c.tris += ball.geometry.userData.tris; } c.draws++; c.tris += air.geometry.userData.tris; c.glass = .06; return c; },
    sdf: p => Math.hypot(p[0], p[1], p[2]) - 1.025, contains: (p, r = 0) => set.sdf(p) + r <= 1e-12,
    cover(Z, view = 1) { const s = Math.pow(10, L - Z), F = dqRot(DIVE.Q.globe, set.F || [0, 0, 0]); return diveDiscCover(Math.hypot(F[0], F[2]) * s, s, view); },
  });
};
