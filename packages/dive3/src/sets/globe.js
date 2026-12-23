// All the way in 3, globe: the Earth from 4,281 km off Vienna round to its far side, the air at its edge and the stars; and what the
// ground of globe.js and region.js have in common (EARTH): one shader text and one round picture about the spot in two halves
// (src/models/earth-bake.mjs), so the two meshes are one surface with one light and there is no seam to hide.
// The picture holds real colours, the real weather of one day and the light a low sun lays on real heights; what changes
// slowly over a ball is worked out a corner: day, dusk and night by the sun's height there, light reddened by its way
// through the air, the air over the ground (thick at the limb), the sky as water mirrors it. A pixel adds the fine half of
// the picture, the sun's sheen on open water, and near by the fields, from far the lights of the night side. The way light
// reddens, the air by its path, the sea's sheen: after the living globe's Earth, packages/airports3d, commit 95542fac2.
const EARTH = (() => {
  // a corner's own eye, in the frame of the mesh, and how many view units one of its units is
  const EYE = 'mat3 B = mat3(uCI) * mat3(modelMatrix); float m2 = dot(B[0], B[0]); vec3 e = ((uCI * vec4(cameraPosition, 1.0)).xyz - (uCI * vec4(modelMatrix[3].xyz, 1.0)).xyz) * B / m2;';
  // water as an eye sees it (V: the way to it, n: up). It has next to no colour of its own: it mirrors the sky, little where one looks down
  // into it and more the flatter one looks, and the sun where its ripples lean half way between the eye and it (r2: how much they
  // lean, squared): a broad path that ends in nothing, never a painted line
  const WATER = `uniform highp vec4 uEs; uniform highp vec3 uSun, uAmb, uAir;
vec3 d3Sky(float nv) { float f = 1.0 - nv; f *= f; return uAir * mix(vec3(0.30, 0.47, 0.82), vec3(1.0, 1.05, 1.08), f) * (0.028 + 0.60 * f * f); }
float d3Shine(vec3 V, vec3 n, float r2) {
  vec3 h = normalize(V + uKey); float c = max(dot(n, h), 0.05), k = 1.0 - max(dot(h, V), 0.0); c *= c; float g = exp2(1.4427 * (c - 1.0) / (c * r2)) / (3.1416 * r2 * c * c) * 0.25 / max(0.25, 0.35 * (max(dot(n, uKey), 0.0) + max(dot(n, V), 0.0)));
  k = k * k * k * k * k; g *= 0.02 + 0.98 * k; return g / (1.0 + 0.7 * g);
}
vec3 d3Water(vec3 V, vec3 n, float r2) { return vec3(0.0110, 0.0215, 0.0195) * (uAmb * 1.7 + uSun * (0.25 + 2.0 * max(dot(n, uKey), 0.0))) + d3Sky(max(dot(n, V), 0.0)) + uSun * vec3(1.0, 0.84, 0.60) * d3Shine(V, n, r2); }
`;
  // uEs: 1 / (the sun's height at Vienna + 0.05), the sheen, the painted lights, how much of the air. uGr: over 0, uDusk holds the
  // tiles of real fields instead of the lights, so many tiles a unit of the mesh; how strong the fields are; the sun on the
  // ground; the red band and the blue night. uSun, uAmb, uAir: the sun, the light of the sky, the colour of the air
  // the light on land (n: up there, V: the way to the eye): lSun times the light its slope takes (1/4 on the level), lAmb from the whole sky, lOver the air before it.
  // The city's own ground stands in the same light where it meets the land (CITY_GMOVE in city.js)
  const LIGHT = `float mu = dot(n, uKey), nv = max(dot(n, V), 0.0), up = max(mu, 0.0), low = 1.0 / (up + 0.05) - uEs.x; vec3 X = vec3(-0.06, -0.13, -0.26);
  // the band where the sun is setting: gold on its day side, rose on the other
  float t = (mu - 0.02) * 9.5; vec3 band = mix(vec3(0.58, 0.30, 0.25), vec3(0.95, 0.58, 0.29), smoothstep(-0.05, 0.08, mu)) * (exp2(-t * t) * uGr.w);
`, LAID = `float day = smoothstep(-0.10, 0.10, mu), air = (1.0 - exp2(-0.10 / (nv + 0.055))) * uEs.w, o = 1.0 - air;
    vec3 T = exp2(X * low) * day, sky = uAmb * ((0.03 + day) * o), lOver = uAir * T * air + band * uSun * (0.006 + 0.07 * air) + vec3(0.0016, 0.0036, 0.0105) * ((1.0 - day) * (0.55 + 2.0 * air)),
      lSun = uSun * T * (4.0 * o * uGr.z * (up + 0.04) / (up + 0.30)) + sky * vec3(0.52, 0.30, 0.0), lAmb = sky * vec3(0.80, 0.94, 1.16) + (band * uSun * 0.17 + vec3(0.030, 0.056, 0.118) * (1.0 - day)) * o;
`;
  const MOVE = WATER + `varying highp vec3 vSun, vAmb, vHalf, vRef; varying highp vec4 vOver; varying highp vec2 vLs, vG;
uniform highp vec4 uAirR, uGr;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  ${EYE}
  vSun = vec3(0.0); vAmb = vec3(0.0); vHalf = vec3(0.0); vRef = vec3(0.0); vLs = vec2(0.0); vG = vUv; float h = vUv.y * vUv.y;
  if (vKind.x > 2.5) {
    // the stars: on no surface, small and round, gone by the time the sky is not black; none in your room
    float d = 27.0 / sqrt(m2), s = d * 0.0011; vec3 r = normalize(cross(n, abs(n.y) < 0.9 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0)));
    float mid = 1.0 - step(0.1, abs(vUv.x - 0.5) + abs(vUv.y - 0.5)); p = e + n * d + (r * (vUv.x - 0.5) - cross(n, r) * (vUv.y - 0.5)) * (2.0 * s);
    vOver = vec4(mix(vec3(1.0, 0.82, 0.62), vec3(0.70, 0.82, 1.0), vKind.w) * (mid * vKind.y * uAirR.w * (1.0 - uMed.w)), 0.0); return;
  }
  if (vKind.x > 1.5) {
    // the air at the limb: laid, for each eye, on the looks that pass the Earth's edge, from it up to where no air is left
    // (from inside the air: well up the sky). uv: round it, and how high. uAirR: the air's height, the ball's radius (units of
    // the mesh, the middle of the Earth at -y), how bright, how bright the stars
    vec3 a = e + vec3(0.0, uAirR.y, 0.0); float d = length(a), x = (uAirR.y + uAirR.x * (1.0 + 0.8 * uMed.w)) / d, dip = acos(min(uAirR.y / d, 1.0)); a /= d;
    float w = dip - acos(min(x, 1.0)) + 30.0 * max(x - 1.0, 0.0), up = w * (h - 0.004) - dip, f = vUv.x * 6.2831853;
    vec3 u = normalize(cross(a, abs(a.x) < 0.8 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 0.0, 1.0))), v = cross(a, u);
    p = e + ((u * cos(f) + v * sin(f)) * cos(up) + a * sin(up)) * (1.004 * d * sin(dip)); n = normalize(p + vec3(0.0, uAirR.y, 0.0));
  }
  vec3 V = normalize(e - p); ${LIGHT}  if (vKind.x > 1.5) {
    // (added to what lies behind, so in your room, which is bright, half as much, and blue down to the ground)
    float g = exp2(-34.0 * h) * (1.0 - 0.85 * uMed.w), day = smoothstep(-0.16, 0.12, mu);
    vOver = vec4((uAir * exp2(X * min(low, 14.0) * g) * mix(vec3(0.55, 0.74, 1.05), vec3(1.2, 1.08, 0.94), g) * day + band * uAir * (1.6 * g)) * (exp2(-8.5 * h) * (1.0 - h) * uAirR.z * (1.0 - 0.65 * uMed.w)), 0.0);
  } else {
    ${LAID}    vOver = vec4(lOver, 1.0); vSun = lSun; vAmb = lAmb;
    vRef = d3Sky(nv) * T * o; vHalf = normalize(V + uKey); { float k = 1.0 - max(dot(vHalf, V), 0.0); k = k * k * k * k * k; vLs.x = uEs.y * day * o * (0.02 + 0.98 * k) / max(0.25, 0.35 * (up + nv)); }
    if (uGr.x > 0.0) { vG = p.xz * uGr.x; vLs.y = uGr.y * smoothstep(0.18, 0.36, vUv.y); } else vLs.y = (1.0 - smoothstep(-0.10, 0.06, mu)) * uEs.z * o;
  }
}`;
  // a: the ground's colour and (its alpha) the light on its relief, 1/4 on the flat; uFine: how much brighter this very place is. w: open water, by its
  // colour. The sun's sheen on it: a small bright heart in a wide dim patch, by how far the surface is from standing half way
  // between the look and the sun. From far the lights of the night side (uDusk, a root); from near two tiles of real fields
  // (r, b light against dark, g, a warm against green): the coarser one only where the picture itself has none of it, none on
  // water, cloud and snow, little in the woods
  const HEAD = `varying highp vec3 vSun, vAmb, vHalf, vRef; varying highp vec4 vOver; varying highp vec2 vLs, vG; uniform sampler2D uDay, uFine, uDusk; uniform highp vec4 uGr; uniform highp vec3 uSun;
void d3Body(inout Surf s, vec3 L) {
  vec4 a = texture2D(uDay, vUv); vec3 d = vHalf - s.N; a.rgb *= exp2(5.0 * texture2D(uFine, vUv).r - 2.5);
  float w = clamp(1.3 * a.b / (a.r + 0.004) - 1.9, 0.0, 1.0), q = dot(d, d); q = 2.2 * exp2(-60.0 * q) + 0.9 * exp2(-15.0 * q); s.sun = 0.0; s.ao = 0.0;
`, SUM = 'a.rgb * (vSun * (a.a * a.a) + vAmb) + (vRef + uSun * (vLs.x * q)) * w + vOver.rgb', FAR_BODY = HEAD + `  float b = texture2D(uDusk, vG).r;
  s.glow = ${SUM} + mix(vec3(1.0, 0.42, 0.13), vec3(1.0, 0.72, 0.40), b) * (b * b * vLs.y); d3Hz.x *= vOver.a;
}`, NEAR_BODY = HEAD + `  vec2 k = ((texture2D(uDusk, vG).rg - 0.5) * vLs.y + (texture2D(uDusk, vG.yx * vec2(3.6923, -3.6923) + 0.37).ba - 0.5) * uGr.y) * ((1.0 - w) * clamp(9.0 * a.g, 0.25, 1.0) * clamp(1.8 - 5.0 * a.g, 0.0, 1.0));
  a.rgb *= 1.0 + 1.25 * k.x; a.r += a.r * 0.5 * k.y;
  s.glow = ${SUM}; d3Hz.x *= vOver.a;
}`;
  // the river: a ribbon with both edges on its middle line, drawn apart; laid a little nearer to each eye than the ground. Where a pixel is
  // finer than some 80 m and the strip knows the river (vKind.z), it is drawn as it is: the strip says for each place how far it is
  // to the water's edge, so arms, islands and the changing width are there and the edge is as sharp as the pixel. Farther
  // off it is a line of its measured width (vKind.w, of 1,200 m): under a pixel wide it grows no thicker, only fainter. Its water is
  // the sea's (d3Water): dark, unless the sun mirrors in it. uWide: a metre, a pixel of the headset's at distance 1 (uPx goes with
  // the set's scale), how far towards the eye, how much of it is there; uBand: half the strip in metres and in the picture, what a full texel says
  const RIVER_MOVE = WATER + `varying highp vec4 vRiv; varying highp vec3 vWat, vVeil; uniform highp vec4 uWide, uBand; uniform highp float uLift;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  ${EYE}
  vec3 t = d3Tan(n, aBake.w); p += n * (aBake.z * uThickMax * uLift); float d = distance(p, e), side = dot(cross(n, t), (e - p) / d), px = max(uWide.y, sqrt(m2) / (uPx * projectionMatrix[1][1])) * d / max(sqrt(1.0 - side * side), 0.12) / uWide.x, own = 600.0 * vKind.w, W = max(max(own, 0.8 * px) + px, uBand.x * vKind.z);
  vec3 V = normalize(e - p); float nv = max(dot(n, V), 0.0), air = (1.0 - exp2(-0.10 / (nv + 0.055))) * uEs.w;
  vWat = d3Water(V, n, 0.022) * (1.0 - air); vVeil = uAir * air; vRiv = vec4((vKind.y * 2.0 - 1.0) * W, own, px, vKind.z * smoothstep(120.0, 60.0, px));
  p += cross(n, t) * (vRiv.x * uWide.x); p = mix(p, e, uWide.z);
}`;
  const RIVER_BODY = `varying highp vec4 vRiv; varying highp vec3 vWat, vVeil; uniform sampler2D uRiver; uniform highp vec4 uWide, uBand; uniform highp float uWind;
void d3Body(inout Surf s, vec3 L) {
  float o = abs(vRiv.x), l = max(vRiv.y, 0.8 * vRiv.z), c = clamp((l - o) / vRiv.z + 0.5, 0.0, 1.0) * vRiv.y / l;
  float d = (texture2D(uRiver, vec2(vUv.x, vUv.y + vRiv.x / uBand.x * uBand.y)).r * 2.0 - 1.0) * uBand.z; c = mix(c, clamp(d / vRiv.z + 0.5, 0.0, 1.0) * smoothstep(1.0, 0.9, o / uBand.x), vRiv.w);
  s.sun = 0.0; s.ao = 0.0; s.glow = vWat * (0.80 + 0.55 * texture2D(uNoise, L.xz * uWind).r) + vVeil; d3Hz.y *= c * uWide.w;
}`;
  // a puff of cloud: a small picture turned to the eye. vK: the sun in the picture's own frame; vC, vD: the sun and the sky that reach it; vE: how high
  // over the flat base this corner stands (halves of its size), how much of the puff is there, the light that comes through a rim
  const PUFF_MOVE = `varying highp vec3 vK, vC, vD, vE; uniform highp vec4 uPuff; uniform highp vec3 uSun, uAmb, uAir;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  ${EYE}
  vec3 V = e - p; float d = length(V), a = aCol.a * 6.2831853, s = uPuff.x * aCol.b * aCol.b; V /= d; vec2 c = vec2(mod(vKind.x, 2.0), floor(vKind.x * 0.5)) * vec2(2.0, -2.0) + vec2(-1.0, 1.0);
  // (kind.y: a flat one is broad and low from the side, and as broad every way from above)
  float f = vKind.y, tall = mix(1.0 - 0.70 * f, 1.0 + 0.9 * f, V.y * V.y);
  vec3 r = normalize(cross(vec3(0.0, 1.0, 0.0), V)), u = cross(V, r), x = r * cos(a) + u * sin(a), y = u * cos(a) - r * sin(a), o = (r * ((cos(a) * c.x - sin(a) * c.y) * (1.0 + 0.9 * f)) + u * ((sin(a) * c.x + cos(a) * c.y) * tall)) * s; p += o;
  vK = vec3(dot(uKey, x), dot(uKey, y), dot(uKey, V)); float air = 1.0 - exp2(-d * uPuff.z), z = max(-vK.z, 0.0);
  vC = uSun * vec3(4.0, 3.2, 2.15) * (aCol.r * aCol.r * (1.0 - air)); vD = (uAmb * vec3(0.44, 0.64, 0.66) * (aCol.g * aCol.g) + uSun * vec3(0.12, 0.09, 0.06)) * (1.0 - air) + uAir * (0.9 * air);
  vE = vec3((aBake.x * 3.0 + o.y / s) / tall, uPuff.y * aBake.z * smoothstep(0.7, 1.6, s / (uPuff.w * d)), z * z);
}`;
  const PUFF_BODY = `varying highp vec3 vK, vC, vD, vE; uniform sampler2D uSkin;
void d3Body(inout Surf s, vec3 L) {
  vec4 m = texture2D(uSkin, vUv); float a = m.a * smoothstep(-0.10, 0.42, vE.x) * vE.y, l = clamp(0.42 + dot(m.rg - 0.5, vK.xy) * 1.4 + 0.20 * vK.z, 0.0, 1.3);
  s.sun = 0.0; s.ao = 0.0; s.glow = vC * (l * (0.55 + 0.45 * m.b) + vE.z * (1.0 - m.a)) + vD * (0.42 + 0.34 * m.b + 0.35 * min(vE.x, 1.0)); d3Hz.y *= a;
}`;
  // the lamps near by, points: each lit once its own sun is down, at its own moment, so none by day; a little nearer to the eye than the ground.
  const LAMP_MOVE = `uniform highp vec4 uOn; void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  ${EYE}
  vec3 u = normalize(p + vec3(0.0, uOn.x, 0.0)); float mu = dot(u, uKey);
  vCol.rgb *= smoothstep(0.02, -0.07, mu + 0.05 * (vKind.y - 0.5)) * smoothstep(0.02, 0.20, dot(u, normalize(e - p))) * uOn.w; p = mix(p, e, 0.010);
}`;
  let U = null, zU = NaN;
  // the uniforms both sets share; made once the pictures are in
  function shared() {
    if (U) return U; const day = FORMS.tex('earth.day'), fine = FORMS.tex('earth.fine.r'), dusk = FORMS.tex('earth.dusk.r'), grain = FORMS.tex('earth.grain'); grain.wrapT = THREE.RepeatWrapping; for (const t of [day, fine, dusk, grain]) t.wrapS = THREE.RepeatWrapping; day.anisotropy = 8; fine.anisotropy = grain.anisotropy = 16;
    // (the tiles hold numbers, not colours)
    if ('colorSpace' in grain) grain.colorSpace = THREE.NoColorSpace; else grain.encoding = THREE.LinearEncoding;
    U = { uDay: { value: day }, uFine: { value: fine }, uDusk: { value: dusk }, uEs: { value: new THREE.Vector4() }, uGr: { value: new THREE.Vector4(0, 0, 1, 1) }, uAirR: { value: new THREE.Vector4(.016, 1, 0, 0) }, uSun: { value: new THREE.Vector3() }, uAmb: { value: new THREE.Vector3() }, uAir: { value: new THREE.Vector3() } }; U.uDusk.pics = [dusk, grain]; U.uLater = { value: grain }; return U;   // (uLater: no shader reads it; the load sends to the card what a material names)
  }
  const at = (T, Z) => { for (let i = 1; i < T.length; i++) if (Z >= T[i][0]) { const a = T[i - 1], b = T[i], f = Math.min(1, Math.max(0, (a[0] - Z) / (a[0] - b[0]))); return a[1] + (b[1] - a[1]) * f * f * (3 - 2 * f); } return T[T.length - 1][1]; };
  const SHEEN = [[7.3, .55], [6.4, .5], [5.8, .40], [2, .4]], LAMPS = [[7.3, 2.0], [6.4, 1.9], [6.0, 1.2], [5.72, 0]], VEIL = [[7.3, 1], [5.5, 1], [4.4, .8], [3, .3]], LIT = [[7.3, 1.45], [6.4, 1.75], [5.7, 2.7], [4.6, 2.5], [3, 1.9]];
  // (from Z 5.7 in the tiles of fields take the place of the lights in the one slot: from up there both are their own mean, so nobody sees the change)
  const FIELDS = [[5.7, 1], [2, 1]], BAND = [[6.4, 1], [5.9, .45], [5.2, .12]], TINT = [[6.2, 0], [5.4, 1]], TILE = 5.7;
  // (the mood's light, nearer to white by so much: a land under a wholly orange sun is orange)
  const pale = (v, c, k, s) => { const g = .3 * c.x + .59 * c.y + .11 * c.z; return v.set((c.x + (g - c.x) * k) * s, (c.y + (g - c.y) * k) * s, (c.z + (g - c.z) * k) * s); };
  function light(Z) {
    if (Z === zU) return; zU = Z; const g = Z < TILE, D = D3.u, k = D.uKeyC.value, y = .3 * k.x + .59 * k.y + .11 * k.z; U.uEs.value.set(1 / (Math.max(D.uKey.value.y, 0) + .05), at(SHEEN, Z), at(LAMPS, Z) * D.uLamps.value, at(VEIL, Z));
    U.uDusk.value = U.uDusk.pics[g ? 1 : 0]; U.uGr.value.set(g ? ZF('size_region') / 2 / 24000 : 0, g ? at(FIELDS, Z) : 0, at(LIT, Z), at(BAND, Z));
    pale(U.uSun.value, k, .48, 1); { const f = at(TINT, Z), s = U.uSun.value; s.set(s.x * (1 - .12 * f), s.y * (1 + .06 * f), s.z * (1 - .12 * f)); } pale(U.uAmb.value, D.uFillA.value, .22, 1); U.uAir.value.set(.21, .27, .37).multiplyScalar(y);
  }
  // (what is laid over the ground keeps the ground's own share of the picture whole: in AR nothing of the land lets your room through)
  const over = (m, whole) => { m.transparent = true; m.depthWrite = false; m.premultipliedAlpha = true; m.blending = THREE.CustomBlending; m.blendSrc = THREE.OneFactor; m.blendDst = THREE.OneMinusSrcAlphaFactor; if (whole) { m.blendSrcAlpha = THREE.ZeroFactor; m.blendDstAlpha = THREE.OneFactor; } return m; };
  const some = (...n) => { const u = shared(), o = {}; for (const k of n) o[k] = u[k]; return o; };
  const ground = (geo, own, near) => D3.mat('dry', { geo, pull: true, move: MOVE, body: near ? NEAR_BODY : FAR_BODY, uniforms: Object.assign({}, shared(), own) });
  const river = (geo, own) => over(D3.mat('dry', { geo, pull: true, side: 'both', move: RIVER_MOVE, body: RIVER_BODY, uniforms: Object.assign(some('uEs', 'uSun', 'uAmb', 'uAir'), { uRiver: { value: FORMS.tex('earth.strip.r') } }, own) }), true);
  const puff = (geo, own) => over(D3.mat('dry', { geo, pull: true, side: 'both', move: PUFF_MOVE, body: PUFF_BODY, uniforms: Object.assign(some('uSun', 'uAmb', 'uAir'), { uSkin: { value: FORMS.tex('earth.puff') } }, own) }));
  const lamps = (geo, own) => D3.mat('lamp', { geo, pull: true, move: LAMP_MOVE, uniforms: own });
  // (light added to what lies behind, in AR to your room; it hides nothing)
  const air = (geo, own, near) => { const m = over(ground(geo, own, near), true); m.blendDst = THREE.OneFactor; return m; };
  // a mesh of the set: at the foot of the focus, the set's own turn undone (the models lie as the content does: x east, y up)
  function mesh(set, geo, mat, name, order = 0, points) { const o = new (points ? THREE.Points : THREE.Mesh)(geo, mat), u = ZF(DIVE_LKEY[set.key]) / 2; o.name = name; o.frustumCulled = false; o.renderOrder = order; const q = dqInv(DIVE.Q[set.key]); o.quaternion.set(q[0], q[1], q[2], q[3]); o.position.set(...dqRot(q, [0, (PL.body.blanketTop - PL.body.Fo[2] - .012) / u, 0])); set.group.add(o); set.mats.push(mat); set.prime.push(geo); return o; }
  return { WATER, LIGHT, LAID, ground, air, puff, river, lamps, light, mesh, shared, over, some, at, TILE, forget() { U = null; zU = NaN; } };
})();

SETS.globe = function (K) {
  const set = K.newSet('globe'), L = ZL('size_earth'), OFF = 5.7, STARS = [[6.9, .9], [6.4, .5], [5.85, 0]], RIM = [[7.3, 1.1], [6.4, .8], [5.4, .36], [4.4, .24], [3.3, 0]];   // (the region reaches past the horizon from OFF on)
  const share = Z => Math.min(.75, .35 * Math.pow(10, 7.1 - Z) ** 2); let ball = null, air = null, ring = null;
  return Object.assign(set, {
    L, Lkey: 'size_earth', child: diveChild('globe'), files: ['earth'], far: null, prime: [], labels: [],
    *build() {
      EARTH.forget(); EARTH.shared(); yield; const g = FORMS.geo('earth.globe'); yield; const a = FORMS.geo('earth.air'); ring = FORMS.anchor('earth.air'); yield; ball = EARTH.mesh(set, g, EARTH.ground(g), 'ground');
      yield; const v = { uAirR: { value: new THREE.Vector4(.016, 1, 1, 0) } }; air = []; for (const near of [false, true]) { yield; air.push(EARTH.mesh(set, a, EARTH.air(a, v, near), 'air', 20)); }   // (each with the ground's own program of its Z)
    },
    drawn: Z => Z > 3.3,
    update(S) {
      const Z = S.dz; EARTH.light(Z); ball.visible = Z > OFF; const v = air[0].material.uniforms.uAirR.value;
      // the air's true height, 100 km where nothing of it is left, but never so thin that its glow is under a pixel or so
      v.x = Math.max(.0157, .0157 * .55 * Math.pow(10, Z - 6.8)); v.z = EARTH.at(RIM, Z); v.w = EARTH.at(STARS, Z); air[0].visible = v.z > 0 && Z >= EARTH.TILE; air[1].visible = v.z > 0 && Z < EARTH.TILE; air[0].geometry.setDrawRange(0, v.w > 0 ? ring.count : ring.ring);
    },
    load(Z) { return [{ family: 'dry', share: Z > OFF ? share(Z) * Math.min(1, Math.pow(10, Z - 6.1)) : 0, over: 1, ops: ball ? D3.ops(ball.material).f : 130, name: 'ground' }, { family: 'dry', share: .06, over: 1, ops: air ? D3.ops(air[Z < EARTH.TILE ? 1 : 0].material).f : 60, name: 'air' }]; },
    counts(Z) { const c = { draws: 0, tris: 0, points: 0, segs: 0, glass: 0, models: [] }; if (!ball || !set.drawn(Z)) return c; if (Z > OFF) { c.draws++; c.tris += ball.geometry.userData.tris; } if (!(EARTH.at(RIM, Z) > 0)) return c; c.draws++; c.tris += (EARTH.at(STARS, Z) > 0 ? ring.count : ring.ring) / 3; c.glass = .06; return c; },
    sdf: p => Math.hypot(p[0], p[1], p[2]) - 1.025, contains: (p, r = 0) => set.sdf(p) + r <= 1e-12,
    cover(Z, view = 1) { const s = Math.pow(10, L - Z), F = dqRot(DIVE.Q.globe, set.F || [0, 0, 0]); return diveDiscCover(Math.hypot(F[0], F[2]) * s, s, view); },
  });
};
