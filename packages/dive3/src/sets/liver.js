// All the way in 3, liver: the liver's front with its sharp edge and the cord between its lobes (data/organs.bin; src/models/organs.mjs,
// src/notes/S5.md). Up to 29.5 mm from the axis it is the ball PL.body.dome, 6 mm over the focus.
//   Z -.46           first shown, under the opening in the skin (inner.js, bodyOpen): it lies there whole, nothing of it fades in
//   to -1.5          a wet smooth skin: one sharp light on it, a few fine vessels in it; late the lobules show through from the depth under it, as a colour alone, no relief (uNet)
//   -1.54            it grows thin where you look through it and opens (LOB_FILM, cells.js): under it stand the lobules, lobule.js
//   -2.26            your eyes are through; from inside it is the roof over them (lob.sky, lobule.js)
SETS.liver = function (K) {
  const { THREE } = K, set = K.newSet('liver'), L = ZL('size_liver'), U = ZF('size_liver') / 2, Rd = PL.body.Rd / U, WIDE = .12, Z0 = -.46, Z1 = -2.45, NAME = 'organs.liver', COMB = .56;
  const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, px = Z => DIVE_PX * WIDE / U * Math.pow(10, L - Z), on = Z => Z < Z0 && Z > Z1;
  // (uNet: how much of the lobules' colour shows through, how much of the vessels. uDusk: how far the baked sun is gone, what is there instead, the shade while the hole is narrow)
  const N = { uComb: { value: null }, uNet: { value: new THREE.Vector2(0, 0) }, uDusk: { value: new THREE.Vector3(0, .7, 1) }, uLamp: LOB_GLEAM.uLamp, uHole: LOB_FILM.uHole, uGleam: { value: new THREE.Vector4() }, uThin: { value: new THREE.Vector3(...D3.lin('#a84a34')) }, uShut: { value: 0 } };
  // (the picture ends at 28 mm and past that it goes on mirrored: what it shows ends where the side turns away from it. vGleam: half way between your eyes and the lamp)
  const MOVE = `uniform vec3 uDusk, uLamp; uniform vec4 uGleam; varying vec3 vGleam; void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) { vBake.y = mix(vBake.y, uDusk.y, uDusk.x); vBake.x *= uDusk.z; vBake.w = 1.0; vKind.w = smoothstep(0.25, 0.6, n.y); vUv = p.xz * ${(1 / COMB).toFixed(4)} + 0.5; }`;
  // (towards the hole the skin grows thin: first the lobules show stronger through it, then one sees them, at its very edge there is only a wet film, lit through by the sun)
  const BODY = LOB_FILM.glsl + `uniform sampler2D uComb; uniform vec2 uNet; uniform vec4 uGleam; uniform vec3 uThin; uniform float uShut; varying vec3 vGleam;
void d3Body(inout Surf s, vec3 L) {
  vec4 c = texture2D(uComb, vUv); float e = lobOpen(vP.xz), w = 0.18 + 0.30 * uHole.z, t = clamp(1.0 - e / w, 0.0, 1.0) * uShut; d3Cov *= mix(1.0, smoothstep(0.0, 0.55 * w, e), uShut); if (d3Cov < 0.004) discard;
  s.alb *= (0.6 + 0.8 * c.b) * (1.0 + (uNet.x * vKind.w * (1.0 + t)) * (c.r - 0.5) * vec3(1.0, 1.35, 1.25)) * (1.0 - (uNet.y * vKind.w * c.g) * vec3(0.45, 0.72, 0.66)); s.rough = mix(s.rough, 0.34, uGleam.w); s.wet = mix(s.wet, 0.42, uGleam.w);
  float h = max(dot(s.N, vGleam), 0.0); h *= h; h *= h; h *= h; h *= h; h *= h; float g = h * h; g *= g; g *= g; s.glow = uGleam.rgb * (0.05 * h + g) + uThin * (t * t * (1.0 - 0.6 * c.g));
}
`, GLEAMV = m => { m.vertexShader = m.vertexShader.replace(/}\s*$/, '  vGleam = normalize(uLamp + normalize(vV) + 0.05 * vec3(sin(uT * 1.309 + 0.9 * vP.z), 0.0, sin(uT * 1.309 + 1.1 * vP.x + 1.0)));\n}\n'); return m; };
  let mesh = null, tris = 0, lv = [];
  return Object.assign(set, {
    L, Lkey: 'size_liver', child: diveChild('liver'), files: ['organs'], far: null, prime: [], labels: [],
    *build() {
      N.uComb.value = FORMS.tex('organs.comb'); N.uComb.value.wrapS = N.uComb.value.wrapT = THREE.MirroredRepeatWrapping; const geo = FORMS.geo(NAME, 0);
      mesh = new THREE.Mesh(geo, GLEAMV(D3.mat('wet', { geo, soft: true, move: MOVE, body: BODY, uniforms: N }))); mesh.name = NAME; mesh.renderOrder = -3; mesh.frustumCulled = false; mesh.visible = false; set.group.add(mesh); set.mats.push(mesh.material); BODY_FAR.own([mesh.material]); set.prime.push(geo);
      tris = geo.index.count / 3; lv = [{ px: FORM_PX(NAME, 0), tris }];
    },
    update(S) {
      const Z = S.dz; LOB_FILM.at(Z); mesh.visible = on(Z) && !(DIVE.xr && Z < -2.32); if (!mesh.visible) return;
      const wet = sm(-.8, -1.3, Z), g = 2.4 * wet; LOB_GLEAM.at(Z); N.uGleam.value.set(g, .96 * g, .92 * g, wet); N.uShut.value = sm(LOB_FILM.OPENS + .1, LOB_FILM.OPENS - .02, Z); { const open = Z < LOB_FILM.OPENS + .1; D3.melting(mesh.material, open); mesh.renderOrder = open ? .05 : -3; }   // (its thin edge lies over what stands under it: after it)
      N.uNet.value.set(.55 * sm(-1.2, -1.5, Z), .8 * sm(-.7, -1.1, Z));
      N.uDusk.value.set(sm(-1.35, -1.7, Z), .7, .3 + .7 * bodyOpen(Z));
    },
    load(Z) { return on(Z) ? [{ family: 'wet', share: bodyOpen(Z) * (1 - .8 * sm(-1.3, -1.75, Z)) * Math.min(.8, .20 * Math.pow(10, -2 * (Z + .75))), over: 1.05, ops: D3.ops(mesh.material).f, name: 'liver' }] : []; },
    counts(Z) { const k = on(Z) ? 0 : -1; return { draws: k < 0 ? 0 : 1, tris: k < 0 ? 0 : tris, points: 0, segs: 0, glass: 0, models: [{ name: NAME, px: px(Z), level: k, levels: lv, here: k >= 0 }] }; },
    // (places here are from the ball's middle, as every level's own)
    sdf: p => Math.hypot(p[0], p[1], p[2]) - Rd, contains(p, r = 0) { return set.sdf(p) + r <= 1e-12; },
    cover(Z, view = 1) { const s = Math.pow(10, L - Z), F = dqRot(DIVE.Q.liver, set.F || [0, 0, 0]); return diveDiscCover(Math.hypot(F[0], F[2]) * s, s * Rd, view); },
  });
};
