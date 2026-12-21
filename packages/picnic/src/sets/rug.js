// The rug: the blanket (lying on the grass, pressed under the body, one corner turned over, a short fringe on its short
// sides) and the picnic things on it, three meshes from data/scene.bin (src/data/gen_scene.mjs) with three programs:
// blanket (the tartan worked out in the shader, the twill tile, the blanket's shade map), gloss (the bottle, the apples,
// the mug and the sunglasses: one program, a branch on the region) and craft (the wicker basket, its weave and bump from
// a formula; the paperback). The sunglasses are on the face: the sky in the lenses.
SETS.rug = function (K) {
  const { THREE } = K, D = PICNIC_DATA, P = PLOOK, set = K.newSet('rug');
  // the blanket: our own sett (in the dive picnic's family of red, cream and green) both ways, the twill's mask saying
  // which thread is on top; its lines smoothed over a pixel's footprint there (vFoot, no derivatives), which a grazing
  // view stretches along the way it looks (by 1 / cos of the angle, at most 8 times), each way of the sett its own width
  // (the lines running away from the eye stay sharp); the twill's mask and bump fading to their mean as the footprint
  // passes its threads (no moire at the far edge); the wool's sheen at grazing angles; the shade map's sun and contact
  // (the turned corner and the fringe: their own baked terms); the bottle's green caustic in its shadow
  const blanket = P.hero(set, 'blanket', { side: THREE.DoubleSide, defines: { PL_FRINGE: 1 }, uniforms: { uTwill: { value: P.tex.twill || null } }, fs: `
uniform sampler2D uShadeB, uTwill;
uniform vec4 uShadeBBox;
float plBand(float x, float a, float b, float w) { return smoothstep(a - w, a + w, x) * (1.0 - smoothstep(b - w, b + w, x)); }
vec3 plSett(float x, float w) {
  float q = fract(x / 0.32) * 0.32;
  vec3 cream = vec3(0.80, 0.66, 0.42), c = vec3(0.40, 0.018, 0.016);
  c = mix(c, vec3(0.022, 0.11, 0.040), plBand(q, 0.030, 0.100, w));
  c = mix(c, cream, plBand(q, 0.200, 0.262, w));
  c = mix(c, vec3(0.008, 0.008, 0.012), plBand(q, 0.150, 0.158, w));
  return mix(c, cream, plBand(q, 0.296, 0.301, w));
}
void main() {
  vec3 N = normalize(vN);
  N = gl_FrontFacing ? N : -N;
  vec3 V = normalize(vV), T = plTan(N);
  float reg = plReg(), wool = step(reg, 20.5);
  vec4 tw = texture2D(uTwill, vUv * 42.0), sh = texture2D(uShadeB, vUv * uShadeBBox.zw);
  float sun = mix(1.0, mix(vBake.g, sh.r, wool), uSw.z), ao = mix(1.0, mix(vBake.r, sh.g, wool), uSw.z);
  // (the footprint along the sett's two ways, u along T and v along N x T: vFoot / nv stretched by how much of the view
  // lies along each, from the surface's own normal before the bump)
  float ng = max(abs(dot(N, V)), 0.12), tu = dot(T, V), tv = dot(cross(N, T), V);
  float wu = max(vFoot * sqrt(ng * ng + tu * tu) / ng, 0.0006), wv = max(vFoot * sqrt(ng * ng + tv * tv) / ng, 0.0006);
  float fade = smoothstep(0.002, 0.006, max(wu, wv));
  N = plBump(N, T, (tw.rg - 0.5) * 2.0, 0.3 * (1.0 - fade));
  vec3 alb = reg > 21.5 ? vTint.rgb * vTint.rgb : mix(plSett(vUv.y, wv), plSett(vUv.x, wu), mix(tw.a, 0.5, fade));
  alb *= 0.8 + 0.4 * tw.b;
  float nl = dot(N, uSunDir), nv = clamp(dot(N, V), 0.0, 1.0);
  vec3 col = alb * (uSunCol * plWrap(nl, vec3(0.25)) * sun + plHemi(N, ao));
  col += alb * uSunCol * sun * pow(1.0 - nv, 4.0) * 0.35 * smoothstep(-0.2, 0.3, nl);
  col += vec3(0.20, 0.55, 0.18) * uSunCol * sh.b * 0.3 * wool;
  gl_FragColor = vec4(plTone(col), uA);
}` }, 6);
  // the glossy things: lit, the green glass lit through from behind, and the glint (the world and the sun reflected, per
  // eye); the lenses (roughness 0.05) the clearest
  const gloss = P.hero(set, 'gloss', { fs: `
void main() {
  vec3 N = normalize(vN), V = normalize(vV);
  float reg = plReg(), rough = max(vMisc.g, 0.05), glass = 1.0 - step(30.5, reg);
  vec3 alb = vTint.rgb * vTint.rgb;
  float ao = mix(1.0, vBake.r, uSw.z), sun = mix(1.0, vBake.g, uSw.z);
  vec3 col = alb * (uSunCol * max(dot(N, uSunDir), 0.0) * sun + plHemi(N, ao)) * (1.0 - 0.6 * glass);
  if (uSw.w > 0.5) col += glass * alb * uSunCol * plTrans(N, uSunDir, V, 0.002, vec3(1.0)) * 1.2;
  if (uSw.x > 0.5) col += plGlint(N, V, rough, mix(0.045, 0.04, glass), ao, sun);
  gl_FragColor = vec4(plTone(col), uA);
}` }, 4);
  // the wicker (weavers 8 mm apart over and under stakes 2.5 cm apart: the height and its slope from the formula) and the
  // book (its pages' edges striped, to their mean where a stripe is smaller than a pixel)
  const craft = P.hero(set, 'craft', { fs: `
void main() {
  vec3 N = normalize(vN), V = normalize(vV), T = plTan(N);
  float reg = plReg(), rough = vMisc.g;
  vec3 alb = vTint.rgb * vTint.rgb;
  float ao = mix(1.0, vBake.r, uSw.z), sun = mix(1.0, vBake.g, uSw.z);
  float fv = vUv.y / 0.008, row = floor(fv), fu = vUv.x / 0.025 + 0.5 * row, pv = fract(fv);
  vec4 nz = plN(vec2(row * 0.137, vUv.x * 0.3));
  if (reg < 40.5) {
    float ov = sin(PL_PI * fu), h = sin(PL_PI * pv) * (0.75 + 0.25 * ov);
    vec2 sl = vec2(sin(PL_PI * pv) * 0.25 * PL_PI * cos(PL_PI * fu) / 0.025, PL_PI * cos(PL_PI * pv) * (0.75 + 0.25 * ov) / 0.008) * 0.0012;
    N = plBump(N, T, sl, 1.0);
    alb *= (0.7 + 0.5 * nz.g) * (0.55 + 0.45 * h);
  } else if (reg > 41.5) alb *= 1.0 - 0.12 * sin(vP.y * 9000.0) * (1.0 - smoothstep(0.0002, 0.0008, vFoot));
  vec3 col = alb * (uSunCol * plWrap(dot(N, uSunDir), vec3(0.15)) * sun + plHemi(N, ao));
  col += uSunCol * sun * plSpec(N, V, uSunDir, max(rough, 0.3)) * plFres(0.04, dot(V, normalize(V + uSunDir))) * uSw.x;
  gl_FragColor = vec4(plTone(col), uA);
}` }, 5);
  const b = D.THINGS.bottle;
  return Object.assign(set, {
    params: { rug_a: 1 },
    update(S, t) { PLOOK.tick(t); },
    anchors: { bottle: [b.at[0], D.BLANKET.y + b.h * 0.75, b.at[1]], blanket: [D.BLANKET.c[0], D.BLANKET.y, D.BLANKET.c[1]] },
    labels: [],
    cam: { default: [9.5, 43.6, 2.10, -0.25, 0.15, -1.5] },
    controls: [],
    explore() { return {}; },
    meshes: { blanket, gloss, craft },
  });
};
