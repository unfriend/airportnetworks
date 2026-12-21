// The person, asleep on their back on the blanket, life size: skin (the body, the face sculpted with closed lids under
// the sunglasses, the ears, the hands with their knuckles and nails, the feet with their toes), hair (a short crop with
// its flow) and cloth (a linen shirt with its placket, collar, seams and hems, chino shorts, the knit jumper as a pillow),
// three meshes from data/scene.bin (src/data/gen_scene.mjs) with three programs. The skin: the generator's paint (warmer
// nose, cheeks, ears, knuckles and knees, paler palms and soles, the lips' vermilion, the brows; the T-zone's lower
// roughness), varied by the noise, the pore tile through the baked uv and tangent, light wrapped per channel and widened by
// curvature, light through the ears and fingers, the sun's lobe and an oil lobe on the T-zone, the world reflected, the
// nails smooth and glossy; the hair: two shifted highlights along the strand and a coloured rim; the cloth: a tile per
// fabric, wrapped, a grazing sheen, glossy buttons with four holes and a rim. Breathing (4.6 s, in for 40 %) moves the
// chest, the belly and the shirt over them along the normal, the hand and forearm on the belly straight up, by a baked
// weight: a function of the time alone. Drawn after the cloth and the hair (bench switch picnic.order 1, the default): the skin, the costliest
// program, then fails the depth test under them instead of being shaded and painted over (picnic.order 0: the skin
// first, as before, for the bench's A/B); the blanket and the things after all three. The glass test (bench switch
// picnic.glass, sets/glass.js) swaps the skin, and at 2 the shirt, for glass with the organs inside.
SETS.person = function (K) {
  const { THREE } = K, D = PICNIC_DATA, P = PLOOK, set = K.newSet('person');
  // (the pore tile read whatever the region, outside any branch on it: its mip level from the quad's own derivatives; the
  // nails then take none of it; the noise's and the pores' coordinates straight from the vertex stage, PL_UVS)
  const skin = P.hero(set, 'skin', { defines: { PL_BREATH: 1, PL_UVS: 1 }, uniforms: { uPore: { value: P.tex.pore || null } }, fs: `
uniform sampler2D uPore;
void main() {
  vec3 N = normalize(vN), V = normalize(vV), L = uSunDir, T = plTan(N);
  float reg = plReg(), rough = vMisc.g;
  vec3 alb = vTint.rgb * vTint.rgb;
  vec4 nz = plN(vUvN);
  alb *= 0.93 + 0.14 * mix(nz.r, nz.g, 0.5);
  // (the flush, the lips and the brows are in the paint) wet parts a little darker and redder; the nails no pores
  alb *= mix(vec3(1.0), vec3(0.94, 0.86, 0.86), vTint.a);
  if (uSw2.x > 0.5) {
    vec4 pr = texture2D(uPore, vUvP);
    float pk = step(0.5, abs(reg - 5.0));
    N = plBump(N, T, (pr.rg - 0.5) * 2.0, 0.22 * pk);
    alb *= 1.0 + pk * (0.12 * pr.b - 0.06);
  }
  float ao = mix(1.0, vBake.r, uSw.z), sun = mix(1.0, vBake.g, uSw.z), thick = vBake.b * 0.03, curv = vBake.a * 2.0 - 1.0, nl = dot(N, L);
  vec3 diff = vec3(max(nl, 0.0)) * sun, trans = vec3(0.0);
  if (uSw.w > 0.5) {
    diff = plWrap(nl, vec3(0.35, 0.15, 0.10) * (1.0 + 1.5 * clamp(curv * 4.0, 0.0, 1.0))) * sun;
    trans = plTrans(N, L, V, thick, vec3(1.0, 0.32, 0.16)) * (0.35 + 0.65 * sun);
  }
  vec3 col = alb * (uSunCol * (diff + trans) + plHemi(N, ao));
  float r = max(rough, 0.25), tz = (reg > 0.5 && reg < 1.5) || (reg > 6.5 && reg < 7.5) ? smoothstep(0.40, 0.32, rough) : 0.0;
  col += uSunCol * sun * (plSpec(N, V, L, r) * plFres(0.028, dot(V, normalize(V + L))) + tz * 0.15 * plSpec(N, V, L, max(r * 0.5, 0.12)));
  if (uSw.x > 0.5) col += plEnv(reflect(-V, N), r) * plFres(0.028, dot(N, V)) * ao * (rough < 0.35 ? 1.0 : 0.5);
  gl_FragColor = vec4(plTone(col), uA);
}` }, 3);
  const hair = P.hero(set, 'hair', { fs: `
void main() {
  vec3 N = normalize(vN), V = normalize(vV), L = uSunDir, Tn = plTan(N);
  float ao = mix(1.0, vBake.r, uSw.z), sun = mix(1.0, vBake.g, uSw.z);
  vec4 nz = plN(vec2(vUv.x * 60.0, vUv.y * 1.5));
  float sh = (nz.g - 0.5) * 0.3;
  vec3 H = normalize(L + V), T1 = normalize(Tn + N * (sh + 0.08)), T2 = normalize(Tn + N * (sh - 0.06));
  float h1 = dot(T1, H), h2 = dot(T2, H);
  float s1 = pow(sqrt(max(1.0 - h1 * h1, 0.0)), 180.0), s2 = pow(sqrt(max(1.0 - h2 * h2, 0.0)), 30.0);
  vec3 alb = vTint.rgb * vTint.rgb * (0.7 + 0.6 * nz.b) * mix(0.6, 1.0, ao);
  vec3 col = alb * (uSunCol * plWrap(dot(N, L), vec3(0.25)) * sun + plHemi(N, ao));
  col += uSunCol * sun * (0.12 * s1 + 0.25 * s2 * alb * 4.0) * smoothstep(-0.1, 0.3, dot(N, L)) * uSw.x;
  col += alb * uSunCol * pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 4.0) * max(dot(-V, L) + 0.3, 0.0) * 0.8 * ao;
  gl_FragColor = vec4(plTone(col), uA);
}` }, 2);
  // the buttons' four holes and rim, drawn on the button's own pixels from the header's middles and axes (scene.bin's
  // buttons, at rest: vP0 before the breath); none when the file could not be had
  const BT = (P.head && P.head.header.buttons) || { c: [], u: [1, 0, 0], v: [0, 0, 1] }, V3 = a => new THREE.Vector3(a[0], a[1], a[2]);
  const btnC = [0, 1, 2, 3, 4].map(i => V3(BT.c[i] || [1e3, 1e3, 1e3]));
  const cloth = P.hero(set, 'cloth', { defines: { PL_BREATH: 1, PL_BTN: 1 }, uniforms: { uLinen: { value: P.tex.linen || null }, uTwill: { value: P.tex.twill || null }, uKnit: { value: P.tex.knit || null }, uBtnC: { value: btnC }, uBtnU: { value: V3(BT.u) }, uBtnV: { value: V3(BT.v) } }, fs: `
uniform sampler2D uLinen, uTwill, uKnit;
uniform vec3 uBtnC[5], uBtnU, uBtnV;
void main() {
  vec3 N = normalize(vN), V = normalize(vV), T = plTan(N);
  float reg = plReg(), rough = vMisc.g, nv = clamp(dot(N, V), 0.0, 1.0);
  vec3 alb = vTint.rgb * vTint.rgb;
  float ao = mix(1.0, vBake.r, uSw.z), sun = mix(1.0, vBake.g, uSw.z);
  vec4 tl;
  if (reg < 10.5) tl = textureLod(uLinen, vUv / 0.02, plLod(0.02, nv));
  else if (reg < 11.5) tl = textureLod(uTwill, vUv / 0.03, plLod(0.03, nv));
  else tl = textureLod(uKnit, vUv / 0.06, plLod(0.06, nv));
  float btn = step(12.5, reg);
  N = plBump(N, T, (tl.rg - 0.5) * 2.0, 0.5 * (1.0 - btn));
  alb *= mix(0.78 + 0.4 * tl.b, 1.0, btn);
  // (a button's four holes, 1.2 mm off its middle, and the rim's groove, smoothed over the pixel's footprint: no
  // derivatives, only on the buttons' pixels)
  float hole = 0.0;
  if (btn > 0.5) {
    vec3 d = vP0 - uBtnC[0];
    for (int i = 1; i < 5; i++) { vec3 e = vP0 - uBtnC[i]; if (dot(e, e) < dot(d, d)) d = e; }
    vec2 b = vec2(dot(d, uBtnU), dot(d, uBtnV));
    float w = max(vFoot, 0.0002), q = length(abs(b) - vec2(0.0012)), rr = length(b);
    hole = 1.0 - smoothstep(0.00065 - w, 0.00065 + w, q);
    float rim = smoothstep(0.0040 - w, 0.0040 + w, rr) * (1.0 - smoothstep(0.0047 - w, 0.0047 + w, rr));
    alb *= (1.0 - 0.6 * hole) * (1.0 - 0.15 * rim);
    ao *= 1.0 - 0.35 * hole;
  }
  float nl = dot(N, uSunDir);
  vec3 col = alb * (uSunCol * plWrap(nl, vec3(0.25)) * sun + plHemi(N, ao));
  col += alb * uSunCol * sun * pow(1.0 - nv, 3.0) * 0.3 * smoothstep(-0.2, 0.3, nl);
  if (uSw.x > 0.5 && btn > 0.5) col += plGlint(N, V, rough, 0.045, ao, sun) * (1.0 - hole);
  gl_FragColor = vec4(plTone(col), uA);
}` }, 1);
  // where the labels point: the lenses' middle and the ear towards the seat, from the meshes themselves
  const centroid = (g, test) => {
    if (!g || !g.attributes.aMisc) return null;
    const m = g.attributes.aMisc.array, p = g.attributes.position.array, s = [0, 0, 0];
    let n = 0;
    for (let i = 0; i < m.length / 4; i++) if (test(m[4 * i], p[3 * i], p[3 * i + 1], p[3 * i + 2])) { s[0] += p[3 * i]; s[1] += p[3 * i + 1]; s[2] += p[3 * i + 2]; n++; }
    return n ? s.map(v => v / n) : null;
  };
  const lens = centroid(P.geo.gloss, r => r === 33) || [-0.55, 0.31, -1.31];
  const earZ = centroid(P.geo.skin, r => r === 3), ear = (earZ && centroid(P.geo.skin, (r, x, y, z) => r === 3 && z > earZ[2])) || [-0.52, 0.21, -1.25];
  const glassOf = { skin, cloth };
  return Object.assign(set, {
    params: { person_a: 1 },
    update(S, t) {
      const sw = PLOOK.tick(t), o = sw.order;
      skin.renderOrder = o ? 3 : 1; cloth.renderOrder = o ? 1 : 3;   // (hair 2 either way)
      PGLASS.frame(set, sw, glassOf);   // (the glass test, picnic.glass: nothing at all until it is first on or a bench job sets it)
    },
    anchors: { lenses: lens, ear },
    labels: [],
    cam: { default: [9.5, 43.6, 2.10, -0.25, 0.15, -1.5] },
    controls: [],
    explore() { return {}; },
    meshes: { skin, hair, cloth },
  });
};
