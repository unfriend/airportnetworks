// All the way in 3, liver: the liver's front with its sharp edge and the cord between its lobes (data/organs.bin; src/models/organs.mjs,
// src/notes/S5.md). Up to 29.5 mm from the axis it is the ball PL.body.dome, 6 mm over the focus.
//   Z -.46           first shown, under the opening in the skin (inner.js, bodyOpen): it lies there whole, nothing of it fades in
//   to -1.5          a wet smooth skin: one sharp light on it, a few fine vessels in it; late the lobules show through from the depth under it (uNet)
//   -1.54            it grows thin where you look through it and opens (LOB_FILM, cells.js): under it stand the lobules, lobule.js
//   -2.26            your eyes are through; from inside it is the roof over them (lob.sky, lobule.js)
SETS.liver = function (K) {
  const { THREE } = K, set = K.newSet('liver'), L = ZL('size_liver'), U = ZF('size_liver') / 2, Rd = PL.body.Rd / U, WIDE = .12, Z0 = -.46, Z1 = -2.45, NAME = 'organs.liver', COMB = .56;
  const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, px = Z => DIVE_PX * WIDE / U * Math.pow(10, L - Z), on = Z => Z < Z0 && Z > Z1;
  // (uNet: how much of the lobules' colour shows through, how much of the vessels. uDusk: how far the baked sun is gone, what is there instead, the shade while the hole is narrow)
  const N = { uComb: { value: null }, uNet: { value: new THREE.Vector2(0, 0) }, uDusk: { value: new THREE.Vector3(0, .7, 1) }, uLamp: LOB_GLEAM.uLamp, uHole: LOB_FILM.uHole, uHold: BODY_HOLD.u, uThin: { value: new THREE.Vector3(...D3.lin('#a84a34')) }, uRim2: { value: new THREE.Vector4(0, 0, 0, 1) } };
  // (the picture is 56 mm wide and goes on mirrored, over all that is seen from above: the liver has its lobules everywhere, and they come up everywhere at once, by how many pixels one is wide
  // (uNet); where they are smaller the picture's own coarser levels even them out. Only its underside has none. vGleam: how straight a corner looks half way between your eyes and the lamp (a little over 1 at most: with it the glints' strength is in the fortieth power already); how readily it glints; how light it is)
  const MOVE = LOB_FILM.glsl + BODY_HOLD.glsl + `uniform vec3 uDusk, uLamp; uniform vec2 uNet; varying vec3 vGleam; varying vec4 vHere;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  vBake.y = uDusk.y * mix(vBake.y, 1.0, uDusk.x); vBake.x *= uDusk.z; vBake.w = 1.0; vUv = p.xz * ${(1 / COMB).toFixed(4)} + 0.5; vHere.zw = 1.25 * uNet * smoothstep(0.0, 0.3, n.y); vGleam.z = 0.75 - 0.5 * vHere.z; vCol.rgb *= 0.8; vCol.a = 0.62; bool cord = vKind.x > 0.5 && vKind.x < 1.5; vKind.y = cord ? 0.36 : 0.26; vBake.z = cord ? 0.6 : 0.0; vGleam.y = cord ? -0.36 : -0.39; d3Hold(p);
}`;
  // (towards the hole the skin grows thin, lit through by the sun; at its very edge there is only a wet film. uRim2: with q the square of the way to the hole's middle, the thinness is x - y q and
  // the film's cover z q + w, so that no root is needed. vHere: the way there, and how strongly the lobules show and the vessels, against how cloudy the skin is)
  // Its wetness is a broad faint sheen of the sky, and in it, only where the relief (uComb's alpha) leans towards the light, w, small sharp glints: of the lamp here, of the sun by the look's own gloss. The cord is smooth, and glints along its whole ridge
  const BODY = `uniform sampler2D uComb; uniform highp vec4 uRim2; uniform vec3 uThin; varying vec3 vGleam; varying vec4 vHere;
void d3Body(inout Surf s, vec3 L) {
  vec4 c = texture2D(uComb, vUv); float q = dot(vHere.xy, vHere.xy); d3Cov *= min(q * uRim2.z + uRim2.w, 1.0); if (d3Cov < 0.004) discard;
  s.alb *= vGleam.z + c.b + vHere.z * c.r - vHere.w * c.g;
  float h = vGleam.x, g = max(c.a * 0.86 + vGleam.y, 0.0), w = g * g; h *= h; h *= h; h *= h; g = h * h; s.rough -= w; s.glow = uThin * max(uRim2.x - q * uRim2.y, 0.0) + uSky * (h * (0.0666 + w * g * g));
}
`, GLEAMV = m => { m.vertexShader = m.vertexShader.replace(/}\s*$/, '  vHere.xy = lobHole(vP.xz); vGleam.x = 1.0764 * max(dot(vN, normalize(uLamp + normalize(vV) + 0.05 * vec3(sin(uT * 1.309 + 0.9 * vP.z), 0.0, sin(uT * 1.309 + 1.1 * vP.x + 1.0)))), 0.0);\n}\n'); return m; };
  const S2 = x => x * x;
  const here = Z => on(Z) && !(DIVE.xr && Z < -2.32);   // (round you it is over you by then: lob.sky)
  let mesh = null, tris = 0, lv = [];
  return Object.assign(set, {
    L, Lkey: 'size_liver', child: diveChild('liver'), files: ['organs'], far: null, prime: [], labels: [],
    *build() {
      N.uComb.value = FORMS.tex('organs.comb'); N.uComb.value.wrapS = N.uComb.value.wrapT = THREE.MirroredRepeatWrapping; const geo = FORMS.geo(NAME, 0);
      mesh = new THREE.Mesh(geo, GLEAMV(D3.mat('wet', { geo, soft: true, tuck: true, move: MOVE, body: BODY, uniforms: N }))); mesh.name = NAME; mesh.renderOrder = -1.95; mesh.frustumCulled = false; mesh.visible = false; set.group.add(mesh); set.mats.push(mesh.material); BODY_FAR.own([mesh.material]); set.prime.push(geo);
      tris = geo.index.count / 3; lv = [{ px: FORM_PX(NAME, 0), tris }];
    },
    update(S) {
      const Z = S.dz; LOB_FILM.at(Z); mesh.visible = here(Z); if (!mesh.visible) return;
      LOB_GLEAM.at(Z); { const r = LOB_FILM.uHole.value.z, w = .18 + .30 * Math.max(0, r), v = .45 * w;   // (before it opens, r under 0, it is thinnest in the middle)
        const a = r < 0 ? Math.max(0, 1 + r / w) : 1 + r * r / (S2(r + w) - r * r), b = r < 0 ? (a ? a / S2(r + w) : 0) : (a - 1) / (r * r || 1) || 1 / (w * w), d = r < 0 ? Math.min(1, -r / v) : -r * r / (S2(r + v) - r * r); N.uRim2.value.set(a, b, r < 0 ? (d < 1 ? (1 - d) / S2(r + v) : 0) : 1 / (S2(r + v) - r * r), d); }
      { const open = Z < LOB_FILM.OPENS + .1; D3.melting(mesh.material, open); mesh.renderOrder = open ? .05 : -1.95; }   // (its thin edge lies over what stands under it: after it)
      N.uNet.value.set(.70 * sm(-1.2, -1.5, Z), .62 * sm(-.7, -1.1, Z));
      N.uDusk.value.set(sm(-1.35, -1.7, Z), .7, .3 + .7 * bodyOpen(Z));
    },
    load(Z) { return here(Z) ? [{ family: 'wet', share: bodyOpen(Z) * (1 - .8 * sm(LOB_FILM.OPENS, -2.05, Z)) * Math.min(.8, .20 * Math.pow(10, -2 * (Z + .75))), over: 1.05, ops: D3.ops(mesh.material).f, name: 'liver' }] : []; },
    counts(Z) { const k = here(Z) ? 0 : -1; return { draws: k < 0 ? 0 : 1, tris: k < 0 ? 0 : tris, points: 0, segs: 0, glass: 0, models: [{ name: NAME, px: px(Z), level: k, levels: lv, here: k >= 0 }] }; },
    // (places here are from the ball's middle, as every level's own)
    sdf: p => Math.hypot(p[0], p[1], p[2]) - Rd, contains(p, r = 0) { return set.sdf(p) + r <= 1e-12; },
    cover(Z, view = 1) { const s = Math.pow(10, L - Z), F = dqRot(DIVE.Q.liver, set.F || [0, 0, 0]); return diveDiscCover(Math.hypot(F[0], F[2]) * s, s * Rd, view); },
  });
};
