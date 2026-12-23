// All the way in 3, liver: the liver's front with its sharp edge and the cord between its lobes (data/organs.bin; src/models/organs.mjs,
// src/notes/S5.md). Up to 29.5 mm from the axis it is the ball PL.body.dome, the ground the lobules stand in.
//   Z -.46           first shown, under the opening in the skin (inner.js, bodyOpen): it lies there whole, nothing of it fades in
//   -.70 to -1.52    the lobules' plan comes up, a speckle at first, in the capsule's own colour and light (uNet), and the sun that is baked in goes
//   -1.52            the plane reaches the dome's top: what is over it is the lobules' own ground from here. The capsule over it opens lobule by
//                    lobule (uLift), over the outer half of the cut at first, a third and less later, so the cut has no edge
//   -2.4             gone: that ground has filled the view
SETS.liver = function (K) {
  const { THREE } = K, set = K.newSet('liver'), L = ZL('size_liver'), U = ZF('size_liver') / 2, Rd = PL.body.Rd / U, WIDE = .12, Z0 = -.46, Z1 = -2.4, NAME = 'organs.liver', COMB = .56;
  const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, px = Z => DIVE_PX * WIDE / U * Math.pow(10, L - Z), on = Z => Z < Z0 && Z > Z1;
  // (uNet: how much of the plan shows, in its slopes, late, and in how light it is. uDusk: how far the baked sun is gone, what is there instead, the
  // shade while the hole is narrow)
  const N = { uComb: { value: null }, uNet: { value: new THREE.Vector2(0, 0) }, uDusk: { value: new THREE.Vector3(0, .7, 1) } };
  // The capsule opens lobule by lobule: where the plane has come through, some of the dome over it still stands, up to uLift, each piece till its own
  // turn (the plan says which: the borders between two lobules, where it is steepest, stand longest). So the lobules' ground comes in as more and more small openings, never as one round hole
  const DC = (PL.body.Fo[2] - PL.body.C[2]) / U, FLAT = D3.u.uPlane.value; N.uPlane = { value: FLAT }; N.uLift = { value: 0 }; N.uRaise = { value: 0 }; N.uTone = { value: new THREE.Vector3(1, 1, 1) };
  // (vBake.w: how much of the plan is seen, less and less away from the axis: the picture ends at 28 mm)
  // (uRaise: a hair over its own place, so that the ground's low tops never look through it along the cut. uTone: its colour goes over to that ground's)
  const MOVE = 'uniform vec3 uDusk; uniform highp float uRaise; void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) { vBake.y = mix(vBake.y, uDusk.y, uDusk.x); vBake.x *= uDusk.z; vBake.w = 1.0 - 0.9 * smoothstep(0.13, 0.28, length(p.xz)); p += n * uRaise; }';
  // (a look that cuts by a share of the pixel, d3Cov, gets a soft edge here too; the older one drops the pixel)
  const SOFT = D3.melt ? 'd3Cov *= d3Edge(over); if (d3Cov <= 0.0) discard;' : 'if (over <= 0.0) discard;';
  const OPENS = `
  if (uLift > 0.0) {
    float b = texture2D(uComb, w, 4.0).z;
    highp float over = uPlane - vP.y - uLift * clamp(1.1 * b + 0.10 - 2.5 * length(c.xy), 0.0, 0.95); ${SOFT}
  }`;
  const BODY = `uniform sampler2D uComb; uniform vec2 uNet; uniform float uLift; uniform vec3 uTone;
void d3Body(inout Surf s, vec3 L) {
  vec2 w = L.xz * ${(1 / COMB).toFixed(4)} + 0.5; vec3 c = texture2D(uComb, w).xyz - 0.5; vec2 k = uNet * vBake.w;
  s.alb *= uTone + k.y * c.z; s.N.xz -= c.xy * k.x; s.N = normalize(s.N);${OPENS}
}
`;
  let mesh = null, tris = 0, lv = [];
  return Object.assign(set, {
    L, Lkey: 'size_liver', child: diveChild('liver'), files: ['organs'], far: null, prime: [], labels: [],
    build() {
      N.uComb.value = FORMS.tex('organs.comb.nrm'); const geo = FORMS.geo(NAME, 0);
      // (.05: after the lobules' ground. A piece's edge is a share of a pixel, and drawn first it is a bright grain of your room in AR)
      mesh = new THREE.Mesh(geo, D3.mat('wet', { geo, cut: 'plane', move: MOVE, body: BODY, uniforms: N })); mesh.name = NAME; mesh.renderOrder = .05; mesh.frustumCulled = false; mesh.visible = false; set.group.add(mesh); set.mats.push(mesh.material); BODY_FAR.own([mesh.material]); set.prime.push(geo);
      tris = geo.index.count / 3; lv = [{ px: FORM_PX(NAME, 0), tris }]; return false;
    },
    update(S) {
      const Z = S.dz; mesh.visible = on(Z); if (!mesh.visible) return; const c = .2 * sm(-.70, -.95, Z) + .8 * sm(-1.10, -1.52, Z);
      { const s = Math.pow(10, L - Z), top = s * (Rd - DC) - FLAT; N.uLift.value = Math.min(.8 * Math.max(0, top), .11 + .04 * sm(-1.6, -1.8, Z)); N.uRaise.value = .034 * sm(-1.38, -1.5, Z) / s; N.uPlane.value = FLAT + N.uLift.value + N.uRaise.value * s + Math.min(.04, .3 * Math.max(0, top)); }   // (past the cut's own edge it is never open: there is no ground. .04: nor just inside it, or from the page one saw past the ground's far rim, a pale slit at Z -1.62)
      { const k = sm(-1.36, -1.6, Z); N.uTone.value.set(1 - .10 * k, 1 - .25 * k, 1 - .12 * k); }
      N.uNet.value.set(.45 * c + .75 * sm(-1.40, -1.56, Z), c); N.uDusk.value.set(sm(-1.35, -1.7, Z), .7, .3 + .7 * bodyOpen(Z));
    },
    load(Z) { return on(Z) ? [{ family: 'wet', share: bodyOpen(Z) * (1 - .8 * sm(-1.3, -1.75, Z)) * Math.min(.8, .20 * Math.pow(10, -2 * (Z + .75))), over: 1.05, ops: D3.ops(mesh.material).f, name: 'liver' }] : []; },
    counts(Z) { const k = on(Z) ? 0 : -1; return { draws: k < 0 ? 0 : 1, tris: k < 0 ? 0 : tris, points: 0, segs: 0, glass: 0, models: [{ name: NAME, px: px(Z), level: k, levels: lv, here: k >= 0 }] }; },
    // (places here are from the ball's middle, as every level's own)
    sdf: p => Math.hypot(p[0], p[1], p[2]) - Rd, contains(p, r = 0) { return set.sdf(p) + r <= 1e-12; },
    cover(Z, view = 1) { const s = Math.pow(10, L - Z), F = dqRot(DIVE.Q.liver, set.F || [0, 0, 0]); return diveDiscCover(Math.hypot(F[0], F[2]) * s, s * Rd, view); },
  });
};
