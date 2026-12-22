// All the way in 3, liver: the liver's front with its sharp edge and the cord between its lobes (data/organs.bin; src/models/organs.mjs,
// src/notes/S5.md). Up to 29.5 mm from the axis it is the ball PL.body.dome, the ground the lobules stand in.
//   Z -.46           first shown, under the opening in the skin (inner.js, bodyOpen): it lies there whole, nothing of it fades in
//   -.70 to -1.52    the lobules' plan comes up, a speckle at first, in the capsule's own colour and light (uNet), and the sun that is baked in goes
//   -1.40 to -1.55   where the plane will cut, the capsule takes on the lobules' own red (uCutTone), so their ground has no edge
//   -1.52            the plane reaches the dome's top: what is over it is the lobules' own ground from here
//   -2.4             gone: that ground has filled the view
SETS.liver = function (K) {
  const { THREE } = K, set = K.newSet('liver'), L = ZL('size_liver'), U = ZF('size_liver') / 2, Rd = PL.body.Rd / U, WIDE = .12, Z0 = -.46, Z1 = -2.4, NAME = 'organs.liver', COMB = .56;
  const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, px = Z => DIVE_PX * WIDE / U * Math.pow(10, L - Z), on = Z => Z < Z0 && Z > Z1;
  // (uNet: how much of the plan shows, in its slopes and in how light it is. uDusk: how far the baked sun is gone, what is there instead, the
  // shade while the hole is narrow. uCutTone: the colour near the plane, and how much of it. Worked out at the corners: vBake.w is what is left of the plan there)
  const N = { uComb: { value: null }, uNet: { value: new THREE.Vector2(0, 0) }, uDusk: { value: new THREE.Vector3(0, .7, 1) }, uCutTone: { value: new THREE.Vector4(1.02, .68, .94, 0) } };
  const MOVE = `uniform vec3 uDusk; uniform vec4 uCutTone;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  vBake.y = mix(vBake.y, uDusk.y, uDusk.x); vBake.x *= uDusk.z;
  float k = 1.0 - clamp((uPlane - (uCI * (modelMatrix * vec4(p, 1.0))).y) * 2.6, 0.0, 1.0); k *= k * uCutTone.w; vBake.w = 1.0 - 0.6 * k; vCol.rgb *= 1.0 + (uCutTone.rgb - 1.0) * k;
}`;
  const BODY = `uniform sampler2D uComb; uniform vec2 uNet;
void d3Body(inout Surf s, vec3 L) {
  vec3 c = texture2D(uComb, L.xz * ${(1 / COMB).toFixed(4)} + 0.5).xyz - 0.5; vec2 k = uNet * vBake.w;
  s.alb *= 1.0 + k.y * c.z; s.N = normalize(s.N - vec3(c.x, 0.0, c.y) * k.x);
}
`;
  let mesh = null, tris = 0, lv = [];
  return Object.assign(set, {
    L, Lkey: 'size_liver', child: diveChild('liver'), files: ['organs'], far: null, prime: [], labels: [],
    build() {
      N.uComb.value = FORMS.tex('organs.comb.nrm'); const geo = FORMS.geo(NAME, 0);
      mesh = new THREE.Mesh(geo, D3.mat('wet', { geo, cut: 'plane', move: MOVE, body: BODY, uniforms: N })); mesh.name = NAME; mesh.frustumCulled = false; mesh.visible = false; set.group.add(mesh); set.mats.push(mesh.material); BODY_FAR.own([mesh.material]); set.prime.push(geo);
      tris = geo.index.count / 3; lv = [{ px: FORM_PX(NAME, 0), tris }]; return false;
    },
    update(S) {
      const Z = S.dz; mesh.visible = on(Z); if (!mesh.visible) return; const c = .2 * sm(-.70, -.95, Z) + .8 * sm(-1.10, -1.52, Z);
      N.uNet.value.set(1.25 * c, c); N.uCutTone.value.w = sm(-1.40, -1.55, Z); N.uDusk.value.set(sm(-1.35, -1.7, Z), .7, .3 + .7 * bodyOpen(Z));
    },
    load(Z) { return on(Z) ? [{ family: 'wet', share: bodyOpen(Z) * (1 - .8 * sm(-1.3, -1.75, Z)) * Math.min(.8, .20 * Math.pow(10, -2 * (Z + .75))), over: 1.05, ops: D3.ops(mesh.material).f, name: 'liver' }] : []; },
    counts(Z) { const k = on(Z) ? 0 : -1; return { draws: k < 0 ? 0 : 1, tris: k < 0 ? 0 : tris, points: 0, segs: 0, glass: 0, models: [{ name: NAME, px: px(Z), level: k, levels: lv, here: k >= 0 }] }; },
    // (places here are from the ball's middle, as every level's own)
    sdf: p => Math.hypot(p[0], p[1], p[2]) - Rd, contains(p, r = 0) { return set.sdf(p) + r <= 1e-12; },
    cover(Z, view = 1) { const s = Math.pow(10, L - Z), F = dqRot(DIVE.Q.liver, set.F || [0, 0, 0]); return diveDiscCover(Math.hypot(F[0], F[2]) * s, s * Rd, view); },
  });
};
