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
  // the sea as an eye sees it (V: the way to it, n: up): it mirrors the sky, little where one looks down into it and more the flatter one looks
  // uHz: how the air thickens towards the horizon, how much a low sun's way through it reddens, how high the warm part of the limb's glow is. The land
  // lies in the shade of the evening's cloud but for one wide pool of low sun (d3Pool: 1 in it, 0 in the shade, soft and a little uneven, one place on the land): uPl: its middle, 1 / its
  // half widths, view units; uSh: what is left of the sky's three colours in the shade, and of the sun; uReach: how far that shade reaches. uGl: where on the ground the low sun mirrors in the river (view units east and south of the
  // focus: a bend of the river), how broad (its ripples' lean, squared), how bright. The spot is ours to place: always up the river, towards the sun; from each
  // eye the light that falls there is thrown back, so it is one place on the land and swims with no head.
  // d3Glint: how far a place's ripples would have to lean to throw the sun into this eye, in shares of how far they do: two numbers a corner that change evenly over the water, so
  // that a pixel, which works out the spot itself (exp2 of less their square), has one soft lobe on it and no plates however wide the corners stand
  const WATER = `uniform highp vec4 uEs, uGl, uPl, uSh, uHz; uniform highp vec3 uSun, uAmb, uAir; uniform highp float uReach;
vec3 d3Sky(float nv) { float f = 1.0 - nv; f *= f; return uAir * mix(vec3(0.30, 0.47, 0.82), vec3(1.0, 1.05, 1.08), f) * (0.028 + 0.60 * f * f); }
float d3Thick(float nv) { return (1.0 - exp2(-uHz.x / (nv + uHz.y))) * uEs.w; }
float d3Pool(vec2 p) {
  vec2 q = (p - uPl.xy) * uPl.zw; float r = dot(q, q) * (1.0 + 0.24 * sin(1.9 * q.x + 1.4 * sin(1.7 * q.y + 0.6)) + 0.20 * sin(2.6 * q.y - 1.1 * q.x) + 0.26 * sin(5.3 * q.y + 2.2 * sin(3.7 * q.x + 0.9)) + 0.15 * sin(8.9 * q.x + 2.6 * sin(6.7 * q.y))),
    far = 0.5 * uEs.w * smoothstep(0.50, 0.85, sin(2.3 * q.x + 1.9 * sin(1.3 * q.y + 0.4)) * sin(3.1 * q.y + 1.5 * sin(1.7 * q.x + 2.0))) * smoothstep(2.0, 5.0, r);
  // (and in the pool, once one is low enough to tell: the shadows of single clouds, none over the town itself. h: half the view's width, km)
  float h = sqrt(uReach) * 3500.0, w = 1.0 - smoothstep(40.0, 110.0, h); vec2 k = p * h;
  w *= 0.42 * smoothstep(6.5, 14.0, length(k)) * smoothstep(0.10, 0.70, sin(k.x * 0.29 + 1.7 * sin(k.y * 0.17 + 1.0)) * sin(k.y * 0.41 + 1.9 * sin(k.x * 0.21)));
  return 1.0 - exp2(-uReach * dot(p, p)) * (1.0 - far) * (1.0 - exp2(-r * r) * (1.0 - w));
}
// a river: a green-grey body, dim, and over it the sky it throws back, blue from overhead, pale from the horizon and warm on the sun's side
vec3 d3Water(vec3 V, vec3 n, float s) {
  float nv = max(dot(n, V), 0.0), k = 1.0 - nv, f = k * k; f *= f * k; f = 0.04 + 0.54 * f; float w = max(dot(normalize(-V.xz), normalize(uKey.xz)), 0.0) * k; vec3 sun = uSun * mix(uSh.w, 1.0, s), amb = uAmb * mix(uSh.rgb, vec3(1.0), s);
  return vec3(0.0185, 0.0315, 0.0300) * (amb * 0.75 + sun * (0.25 + 2.0 * max(dot(n, uKey), 0.0))) * (1.0 - f) + (uAir * mix(vec3(0.62, 0.86, 1.25), vec3(1.35, 1.36, 1.36), k * k) + sun * vec3(0.17, 0.10, 0.045) * (w * w)) * f;
}
vec2 d3Glint(vec3 e, vec3 p, vec3 V, float u) {
  vec3 g = normalize(e - vec3(uGl.x, 0.0, uGl.y) / u), h = V + vec3(-g.x, g.y, -g.z); return h.xz * (1.2011 / (h.y * sqrt(uGl.z)));
}
`;
  // uEs: 1 / (the sun's height at Vienna + 0.05), the sheen, the painted lights, how much of the air. uGr: over 0, uDusk holds the
  // tile of real fields instead of the lights, so many tiles a unit of the mesh; how strong the fields are; the sun on the
  // ground; the red band and the blue night. uSun, uAmb, uAir: the sun, the light of the sky, the colour of the air
  // the light on land (n: up there, V: the way to the eye): lSun times the light its slope takes (1/4 on the level), lAmb from the whole sky, lOver the air before it.
  // The city's own ground stands in the same light where it meets the land (CITY_GMOVE in city.js)
  const LIGHT = `float mu = dot(n, uKey), nv = max(dot(n, V), 0.0), up = max(mu, 0.0), low = 1.0 / (up + 0.05) - uEs.x; vec3 X = vec3(-0.06, -0.13, -0.26) * uHz.z;
  // the band where the sun is setting: gold on its day side, rose on the other
  float t = (mu - 0.02) * 9.5; vec3 band = mix(vec3(0.58, 0.30, 0.25), vec3(0.95, 0.58, 0.29), smoothstep(-0.05, 0.08, mu)) * (exp2(-t * t) * uGr.w);
`, LAID = `float day = smoothstep(-0.10, 0.10, mu), air = d3Thick(nv), o = 1.0 - air, pool = d3Pool(p.xz * sqrt(dot(B[0], B[0])));
    vec3 T = exp2(X * low) * day, sky = uAmb * mix(uSh.rgb, vec3(1.0), pool) * ((0.03 + day) * o), lOver = uAir * T * air + band * uSun * (0.006 + 0.07 * air) + vec3(0.0016, 0.0036, 0.0105) * ((1.0 - day) * (0.55 + 2.0 * air)),
      lSun = uSun * T * (mix(uSh.w, 1.0, pool) * 4.0 * o * uGr.z * (up + 0.04) / (up + 0.30)) + sky * vec3(0.52, 0.30, 0.0), lAmb = sky * vec3(0.80, 0.94, 1.16) + (band * uSun * 0.17 + vec3(0.030, 0.056, 0.118) * (1.0 - day)) * o;
`;
  const MOVE = WATER + `varying highp vec3 vSun, vAmb, vHalf, vRef; varying highp vec4 vOver, vG; varying highp vec2 vLs; varying highp vec3 vQ;
uniform highp vec4 uAirR, uGr, uTi;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  ${EYE}
  vSun = vec3(0.0); vAmb = vec3(0.0); vHalf = vec3(0.0); vRef = vec3(0.0); vLs = vec2(0.0); vQ = vec3(0.0); vG = vUv.xyxy; float h = vUv.y * vUv.y;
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
    float g = exp2(-uHz.w * h) * (1.0 - 0.85 * uMed.w), day = smoothstep(-0.16, 0.12, mu);
    vOver = vec4((uAir * exp2(X * min(low, 14.0) * g) * mix(vec3(0.55, 0.74, 1.05), vec3(1.20, 1.08, 0.94) + vec3(0.36, 0.08, -0.14) * (1.0 - uHz.w / 34.0), g) * day + band * uAir * (1.6 * g)) * (exp2(-8.5 * h) * (1.0 - h) * uAirR.z * (1.0 - 0.65 * uMed.w)), 0.0);
  } else {
    ${LAID}    vOver = vec4(lOver, 1.0); vSun = 0.1768 * lSun; vAmb = 0.1768 * lAmb;   // (2^-2.5: the finer half's middle)
    // (far off under the evening's shade the land loses its tan, and its relief two thirds of its height: heights are drawn too tall there for a low sun)
    { float f = (1.0 - exp2(-25.0 * uReach * dot(p.xz, p.xz) * m2)) * clamp(1.25 - 1.25 * uSh.w, 0.0, 1.0); vec3 c = mix(vec3(1.0), vec3(0.50, 0.80, 1.12), f); vAmb = (vAmb + 0.17 * f * vSun) * c; vSun *= (1.0 - 0.68 * f) * c; }
    vRef = d3Sky(nv) * T * (1.3 * o); vHalf = normalize(V + uKey); { float k = 1.0 - max(dot(vHalf, V), 0.0); k = k * k * k * k * k; vLs.x = 3.43 * uEs.y * day * o * (0.02 + 0.98 * k) / max(0.25, 0.35 * (up + nv)); }
    if (uGr.x > 0.0) { vG = vec4(p.xz, uTi.x * p.x - uTi.y * p.z, uTi.y * p.x + uTi.x * p.z) * uGr.x; float f = uGr.y * (0.40 + 0.60 * smoothstep(0.08, 0.18, vUv.y)); vQ = f * vec3(1.0, uTi.z, 0.5 + 0.5 * uTi.z); vec3 d = vHalf - n; vLs.y = -24.0 * dot(d, d); } else vLs.y = (1.0 - smoothstep(-0.10, 0.06, mu)) * uEs.z * o;
  }
}`;
  // a: the ground's colour and (its alpha) the light on its relief, 1/4 on the flat; uFine: how much brighter this very place is. w: open water, by its
  // colour. The sun's sheen on it: a wide dim patch, by how far the surface is from standing half way between the look and the sun. From far the lights of
  // the night side (uDusk, a root); from near, in the same slot, a tile of real fields (light against dark; little on what is dark: water and the woods),
  // laid twice, the second time turned (uTi: that turn and its scale, how strong): 5.3 times finer from Z 4.1 down, where its lanes and trees are there when
  // the first one's texels grow wide; from Z 4.2 up a third as fine, for the big fields that are finer than the round picture and coarser than the first
  const BODY = fine => `varying highp vec3 vSun, vAmb, vHalf, vRef; varying highp vec4 vOver, vG; varying highp vec2 vLs; uniform sampler2D uDay, uFine, uDusk; uniform highp vec3 uSun; uniform highp vec4 uTi;
void d3Body(inout Surf s, vec3 L) {
  vec4 a = texture2D(uDay, vUv); vec3 d = vHalf - s.N; float b = texture2D(uDusk, vG.xy).r; a.rgb *= exp2(5.0 * ${fine});
  s.sun = 0.0; s.ao = 0.0; s.glow = a.rgb * (vSun * (a.a * a.a) + vAmb) + (vRef + uSun * (vLs.x * exp2(-24.0 * dot(d, d)))) * clamp(a.b / (a.r + 0.0226) - 1.46, 0.0, 0.77) + vOver.rgb`;
  // (from far the fine half is read a third of a step softer, or the thinnest veils of cloud crawl)
  const FAR_BODY = BODY('texture2D(uFine, vUv, 0.35).r') + ` + vec3(1.0, 0.58, 0.27) * (b * b * vLs.y); d3Hz.x *= vOver.a;
}`;
  // (near: what each corner can work out it does: the sheen's power of two (vLs.y), how much of each laying of the fields (vQ))
  const NEAR_BODY = `varying highp vec3 vSun, vAmb, vRef, vQ; varying highp vec4 vOver, vG; varying highp vec2 vLs; uniform sampler2D uDay, uFine, uDusk; uniform highp vec3 uSun; uniform highp vec4 uTi;
void d3Body(inout Surf s, vec3 L) {
  vec4 a = texture2D(uDay, vUv); float q = texture2D(uDusk, vG.xy).r * vQ.x + texture2D(uDusk, vG.zw).r * vQ.y - vQ.z;
  a.rgb *= exp2(5.0 * texture2D(uFine, vUv).r + q * clamp(9.0 * a.g, 0.25, 1.0)) + vec3(3.4, 0.68, -1.81) * (q * uTi.w);
  s.sun = 0.0; s.ao = 0.0; s.glow = a.rgb * (vSun * (a.a * a.a) + vAmb) + (vRef + uSun * (vLs.x * exp2(vLs.y))) * clamp(a.b / (a.r + 0.0226) - 1.46, 0.0, 0.77) + vOver.rgb; d3Hz.x *= vOver.a;
}`;
  // the river: a ribbon with both edges on its middle line, drawn apart; laid a little nearer to each eye than the ground. Where a pixel is
  // finer than some 80 m and the strip knows the river (vKind.z), it is drawn as it is: the strip says for each place how far it is
  // to the water's edge, so arms, islands and the changing width are there and the edge is as sharp as the pixel. Farther
  // off it is a line of its measured width (vKind.w, of 1,200 m): under a pixel wide it grows no thicker, only fainter. Its water is
  // the sea's (d3Water): dark, unless the sun mirrors in it. uWide: a metre, a pixel of the headset's at distance 1 (uPx goes with
  // the set's scale), how far towards the eye, how much of it is there; uBand: half the strip in metres and in the picture, what a full texel says
  // In the river: slow lanes of wind; along its banks the woods lie in it, dark, and here and there a bar of gravel stands out, pale. Where the sun mirrors
  // (d3Glint) it is broken by those lanes and stronger on the reaches that run towards the sun, so it changes from bend to bend
  const RIVER_MOVE = WATER + `varying highp vec4 vRiv, vWat, vTell, vBank, vAt, vVeil; varying highp vec3 vBar, vGl; uniform highp vec4 uWide, uBand; uniform highp float uLift, uWind;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  ${EYE}
  vec3 t = d3Tan(n, aBake.w); p += n * (aBake.z * uThickMax * uLift); float d = distance(p, e), side = dot(cross(n, t), (e - p) / d), px = max(uWide.y, sqrt(m2) / (uPx * projectionMatrix[1][1])) * d / max(sqrt(1.0 - side * side), 0.12) / uWide.x, own = 600.0 * vKind.w, W = max(max(own, px) + px, uBand.x * vKind.z);
  vec3 V = normalize(e - p); float air = d3Thick(max(dot(n, V), 0.0)), run = dot(t.xz, normalize(uKey.xz));
  float pool = d3Pool(p.xz * sqrt(m2)); vWat = vec4(d3Water(V, n, pool) * ((1.0 - air) * (1.0 + smoothstep(60.0, 200.0, px) * (1.3 + 2.4 * smoothstep(0.75, 0.45, dot(n, V))))), 0.0); vVeil = vec4(uAir * air, 0.0); { vec2 g = d3Glint(e, p, V, sqrt(m2)); vWat.a = g.x; vVeil.a = g.y; }
  vBar = (uAmb * mix(uSh.rgb, vec3(1.0), pool) * vec3(0.16, 0.16, 0.155) + uSun * mix(uSh.w, 1.0, pool) * vec3(0.32, 0.28, 0.21)) * (1.0 - air); vGl = uSun * vec3(1.0, 0.86, 0.66) * uGl.w * (1.0 - air) * (0.30 + 0.70 * run * run) * (0.62 + 0.38 * sin(p.x / uWide.x / 4300.0 + 1.9 * sin(p.z / uWide.x / 6100.0))); float x = (vKind.y * 2.0 - 1.0) * W, l = max(own, px), k = vKind.z * smoothstep(120.0, 60.0, px), b = 0.35 * k * px / (20.0 + 2.5 * px);
  vRiv = vec4(x, l / px + 0.5, 1.0 / px, k); vTell = vec4(vec3(2.0 * uBand.z, 5.0, -uBand.z - 2.5) / px + vec3(0.0, 0.0, 0.5), 0.55 * k); vBank = vec4(1.0 - 0.35 * k - 0.5 * b, b, px / 26.0, 3.76 - px / 52.0);
  p += cross(n, t) * (x * uWide.x); p = mix(p, e, uWide.z); vAt = vec4(vUv.x, vUv.y + x / uBand.x * uBand.y, vec2(dot(p.xz, vec2(0.8, 0.6)) * 3.0, dot(p.xz, vec2(-0.6, 0.8))) * uWind); vBar *= vTell.w; vBank.x = max(vBank.x, 0.5); vUv = vec2(sqrt(own / l), 10.0 / uBand.x);
}`;
  // (d: how far inside the water, in pixels; the corners bring all that does not change within a face: vTell what the strip and the noise say of d, vBank how the
  // bank darkens and where gravel lies, vUv how faint a thread it is and where the strip ends)
  const RIVER_BODY = `varying highp vec4 vRiv, vWat, vTell, vBank, vAt, vVeil; varying highp vec3 vBar, vGl; uniform sampler2D uRiver; uniform highp vec4 uWide;
void d3Body(inout Surf s, vec3 L) {
  vec4 h = texture2D(uNoise, vAt.zw); float o = abs(vRiv.x), d = texture2D(uRiver, vAt.xy).r * vTell.x + h.b * vTell.y + vTell.z, lane = h.r + 0.7 * h.b;
  s.sun = 0.0; s.ao = 0.0; vec2 g = vec2(vWat.a, vVeil.a) + 1.3 * h.rg - 0.65; s.glow = (vWat.rgb * (0.62 + 0.44 * lane) + vGl * exp2(2.4 * lane - 2.2 - dot(g, g))) * min(vBank.x + d * vBank.y, 1.0) + vBar * clamp(7.0 * h.g - d * vBank.z - vBank.w, 0.0, 1.0) + vVeil.rgb;
  d3Hz.y *= mix(clamp(vRiv.y - o * vRiv.z, 0.0, 1.0) * vUv.x, clamp(min(d, 10.0 - o * vUv.y), 0.0, 1.0), vRiv.w) * uWide.w;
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
  // the evening's cloud: one broken sheet 7 km up, thicker and thinner over hundreds of kilometres, open over Vienna (the pool of sun is what falls through), the way down goes through its gap and leaves it overhead. Drawn from two layings of the soft
  // noise, a wide one and a finer one; a third look, a little nearer to the sun, says which side of a body is lit, a fourth has what is finer yet, for when it hangs over you. vS: where the noise is read; vSw: towards the sun there, and how much of the finest; vU: how closed it is, how much of it is
  // there, how much of the light's side counts; vC, vD: the sun and the sky that reach it; vE: the air before it
  const SHEET_MOVE = WATER + `varying highp vec4 vS; varying highp vec3 vSw, vU, vC, vD, vE; uniform highp vec4 uGr, uSheet;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  ${EYE}
  vec3 V = normalize(e - p); float u = sqrt(m2), r = length(p.xz) * uSheet.z; ${LIGHT} float day = smoothstep(-0.10, 0.10, mu), side = dot(n, V), air = d3Thick(abs(side)), o = 1.0 - air; vec3 T = exp2(X * low) * day;
  vec2 m = p.xz * uSheet.z; float hole = dot(m, m) * uSheet.w;
  vS = vec4(m / 390.0, dot(m, vec2(0.8, 0.6)) / 104.0, dot(m, vec2(-0.6, 0.8)) / 84.0); vSw = vec3(dot(uKey.xz, vec2(0.8, 0.6)) * 0.071, dot(uKey.xz, vec2(-0.6, 0.8)) * 0.089, mix(0.75, 0.40, step(0.0, side)) * uSheet.x);
  vU = vec3(uSheet.y + 0.15 * sin(m.x / 150.0 + 1.6 * sin(m.y / 210.0 + 0.7)) * sin(m.y / 125.0 + 1.3 * sin(m.x / 260.0 + 2.0)) - 1.15 * exp2(-hole) - 0.25 * smoothstep(500.0, 1500.0, r), uSheet.x * (1.0 - smoothstep(1500.0, 2300.0, r)) * smoothstep(0.0, 0.05, abs(side)) * (1.0 - uMed.w * step(side, 0.0)), step(0.0, side));   // (uMed.w: in your room no cloud stands over your head: that is your room's place)
  vC = uSun * T * vec3(0.98, 0.84, 0.70) * (o * mix(0.35, 1.0, vU.z)); vD = uAmb * vec3(0.17, 0.225, 0.29) * (o * (0.25 + 0.75 * day)); vE = uAir * T * air;
}`;
  const SHEET_BODY = `varying highp vec4 vS; varying highp vec3 vSw, vU, vC, vD, vE;
void d3Body(inout Surf s, vec3 L) {
  vec4 a = texture2D(uNoise, vS.xy), b = texture2D(uNoise, vS.zw); float c = texture2D(uNoise, vS.zw + vSw.xy).r, h = texture2D(uNoise, vS.zw * 5.3 + 0.37).r - 0.5, d = 0.60 * a.r + 0.30 * b.r + 0.10 * b.b + vU.x - 0.5 + 0.30 * vSw.z * h, l = clamp(0.40 + 2.1 * (b.r - c) + 0.5 * (a.r - 0.5) * vU.z - vSw.z * (0.9 * h + 0.8 * d - 0.1), 0.0, 1.25);
  s.sun = 0.0; s.ao = 0.0; s.glow = vC * (l * l) + vD * (0.6 + 0.8 * b.b) + vE; d3Hz.y *= smoothstep(0.0, 0.24, d) * vU.y * 0.95;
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
    if (U) return U; const day = FORMS.tex('earth.day'), fine = FORMS.tex('earth.fine.r'), dusk = FORMS.tex('earth.dusk.r'), grain = FORMS.tex('earth.grain.r'); grain.wrapT = THREE.RepeatWrapping; for (const t of [day, fine, dusk, grain]) t.wrapS = THREE.RepeatWrapping; day.anisotropy = fine.anisotropy = grain.anisotropy = 16;
    U = { uDay: { value: day }, uFine: { value: fine }, uDusk: { value: dusk }, uEs: { value: new THREE.Vector4() }, uGr: { value: new THREE.Vector4(0, 0, 1, 1) }, uAirR: { value: new THREE.Vector4(.016, 1, 0, 0) }, uSun: { value: new THREE.Vector3() }, uAmb: { value: new THREE.Vector3() }, uAir: { value: new THREE.Vector3() }, uGl: { value: new THREE.Vector4(0, 0, .03, 0) }, uHz: { value: new THREE.Vector4(.1, .055, 0, 1) }, uPl: { value: new THREE.Vector4(0, 0, 1, 1) }, uSh: { value: new THREE.Vector4(1, 1, 1, 1) }, uReach: { value: 0 }, uTi: { value: new THREE.Vector4(0, 0, 0, 0) } }; U.uDusk.pics = [dusk, grain]; U.uLater = { value: grain }; return U;   // (uLater: no shader reads it; the load sends to the card what a material names)
  }
  const at = (T, Z) => { for (let i = 1; i < T.length; i++) if (Z >= T[i][0]) { const a = T[i - 1], b = T[i], f = Math.min(1, Math.max(0, (a[0] - Z) / (a[0] - b[0]))); return a[1] + (b[1] - a[1]) * f * f * (3 - 2 * f); } return T[T.length - 1][1]; };
  const SHEEN = [[7.3, .55], [6.4, .5], [5.8, .40], [2, .4]], LAMPS = [[7.3, 2.0], [6.4, 1.9], [6.0, 1.2], [5.72, 0]], VEIL = [[7.3, 1], [4.4, 1], [3.4, .95], [2.6, .5]];
  // the evening on the land. LIT: the sun, SKYLIT: the sky, on it: from Z 3.6 down together the light the mood lays on level ground (look.js), so land, town and park are one; GOLD: from where on the sun keeps its own
  // colour (from space it is nearer to white); REDDEN: a low sun's red, of the day's edge as one sees it from space. AIR, NEAR: how thick the air is, how near by it begins (uHz): near by none, the horizon wholly in it
  const LIT = [[7.3, 1.45], [6.4, 1.8], [5.7, 3.9], [5.4, 3.2], [4.6, 2.25], [4.2, 2.1], [3.6, 1.85], [3.3, 1.8], [3, 1.9], [2.6, 1.96]], SKYLIT = [[6.4, 1], [5.7, 1.2], [5.4, 1.3], [4.6, 1.7], [4.2, 2.1], [3.6, 2.7], [3.3, 3.3], [2.6, 3.3]],
    GOLD = [[6.3, 0], [5.6, 1]], REDDEN = [[6.36, 1], [5.95, .1]], GLOW = [[6.3, 34], [5.3, 11]], AIR = [[5.4, .10], [4.4, .04]], NEAR = [[5.4, .055], [4.4, .008]], HAZE = [[5.1, 0], [4.2, 1]];
  // the pool of sun (d3Pool): its middle (metres east and south of the spot), half its width along the sun's way by Z (m) and how much of that across it; SHADY: how much of the sun the shade round it has, SHADE: of the sky's three colours; it ends some 3,500 km off. EMBER: how much more orange than the mood's sun the light of that pool is, from high up, where all of it is one patch
  const POOL = [7000, 1000, .66], WIDE = [[5.9, 105000], [5.0, 62000], [4.2, 90000]], SHADY = [[6.36, 1], [5.9, .11]], SHADE = [.36, .74, 1.10], EMBER = [[6.2, 0], [5.75, 1], [4.9, .5], [3.6, .40], [2.6, 0]];
  // (from Z 5.7 in the tile of fields takes the place of the lights in the one slot: from up there both are their own mean, so nobody sees the change)
  const FIELDS = [[5.7, .40], [4.9, .42], [4.3, .66], [3.8, .85], [2, .85]], WIDER = [[5.4, 0], [4.9, .7], [4.4, .9], [4.15, 0]], FINER = [[4.15, 0], [3.95, 1.0], [3.7, 1.0], [2, 1.0]], DYE = [[4.2, 1], [3.8, .25]], GLINT = [[6.1, 0], [5.7, 1.4], [4.9, .85], [4.3, 1.05], [3.6, 1.3], [3.1, 0]], REACH = [[5.1, .6], [4.4, 1.0]], FLAT = [[5.6, 1.4], [5.1, 2.3], [4.6, 1.3], [4.2, .9]], RIPPLE = [[5.6, .045], [4.9, .014], [4.3, .0026], [3.6, .0020]], BAND = [[6.4, 1], [5.9, .2], [5.7, .04]], TILE = 5.7;
  // (the mood's light, nearer to white by so much: a land under a wholly orange sun is orange)
  const pale = (v, c, k, s) => { const g = .3 * c.x + .59 * c.y + .11 * c.z; return v.set((c.x + (g - c.x) * k) * s, (c.y + (g - c.y) * k) * s, (c.z + (g - c.z) * k) * s); };
  // the Danube so many metres up the river from the spot, as the crow flies: [east, north]
  let up = null; const bend = r => { if (!up) { const d = PL.danube(); let k = 0; d.forEach((p, i) => { if (Math.hypot(p[0], p[1]) < Math.hypot(d[k][0], d[k][1])) k = i; }); up = d.slice(0, k + 1).reverse(); } let i = 1; while (i < up.length - 1 && Math.hypot(up[i][0], up[i][1]) < r) i++; const a = up[i - 1], b = up[i], x = Math.hypot(a[0], a[1]), y = Math.hypot(b[0], b[1]), f = Math.min(1, Math.max(0, (r - x) / (y - x || 1))); return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; };
  function light(Z) {
    if (Z === zU) return; zU = Z; const g = Z < TILE, D = D3.u, k = D.uKeyC.value, y = .3 * k.x + .59 * k.y + .11 * k.z; U.uEs.value.set(1 / (Math.max(D.uKey.value.y, 0) + .05), at(SHEEN, Z), at(LAMPS, Z) * D.uLamps.value, at(VEIL, Z));
    U.uDusk.value = U.uDusk.pics[g ? 1 : 0]; U.uGr.value.set(g ? ZF('size_region') / 2 / 13000 : 0, g ? at(FIELDS, Z) : 0, at(LIT, Z), at(BAND, Z));
    { const n = Z < 4.15, s = n ? 5.3 : .37; U.uTi.value.set(.8 * s, .6 * s, g ? at(n ? FINER : WIDER, Z) : 0, at(DYE, Z)); }
    { const f = at(GOLD, Z), e = at(EMBER, Z), v = pale(U.uSun.value, k, .56 * (1 - f), 1); v.set(v.x * (1 + .26 * e), v.y * (1 - .13 * e), v.z * (1 - .34 * e)); } pale(U.uAmb.value, D.uFillA.value, .22, at(SKYLIT, Z)); U.uAir.value.set(.21, .27, .37).multiplyScalar(y);
    // (from Z 5 down the air ends in the sky's own colour at the horizon, so far land goes over into it and no edge stands there)
    { const f = at(HAZE, Z), m = D.uMed.value, v = U.uAir.value; v.set(v.x + (m.x * 1.08 - v.x) * f, v.y + (m.y * 1.08 - v.y) * f, v.z + (m.z * 1.08 - v.z) * f); const h = Math.pow(10, Z) / 2, w = at(WIDE, Z) / h; U.uHz.value.set(at(AIR, Z), at(NEAR, Z), at(REDDEN, Z), at(GLOW, Z)); U.uPl.value.set(POOL[0] / h, POOL[1] / h, 1 / w, 1 / w / POOL[2]);
      const left = at(SHADY, Z), q = (1 - left) / (1 - SHADY[1][1]); U.uSh.value.set(...SHADE.map(c => 1 + (c - 1) * q), left); U.uReach.value = (h / 3500000) ** 2; }
    { const page = D.uSeat.value.length() < 3.7, h = Math.pow(10, Z) / 2, b = bend(Math.max((page ? .55 : at(REACH, Z)) * h, 2300)); U.uGl.value.set(b[0] / h, -b[1] / h, at(RIPPLE, Z) * (page ? 1 : 2.5), at(GLINT, Z) * (page ? 1 : at(FLAT, Z))); }
  }
  // LAID on level ground at the spot, as a painted picture of the town takes it (cityLand, sets/city.js), seen from the seat (w: how much of the air lies before it): for what stands there in the mood's light (sets/park.js)
  // what is left of that light where the sun does not come, f of it: a street under its houses (sets/city.js)
  const street = (f, v) => { const up = Math.max(D3.u.uKey.value.y, 0), a = U.uAmb.value, c = U.uSun.value, n = U.uGr.value.z * (up + .04) / (up + .30), to = (i, warm, all) => 1 - f * (c[i] * n + 1.03 * a[i] * warm) / (c[i] * n + 1.03 * a[i] * all); return v.set(to('x', .13, .93), to('y', .075, 1.015), to('z', 0, 1.16)); };
  const level = (Z, v) => {
    light(Z); const D = D3.u, u = U.uHz.value, s = D.uSeat.value, up = Math.max(D.uKey.value.y, 0), air = (1 - Math.pow(2, -u.x / (s.y / s.length() + u.y))) * U.uEs.value.w, o = 1 - air, a = U.uAmb.value, c = U.uSun.value, m = 1.03 * o, n = o * U.uGr.value.z * (up + .04) / (up + .30), t = Math.min(1, Math.max(0, (Z - 3.5) / .5)), k = 1 - .22 * t * t * (3 - 2 * t);
    return v.set((c.x * n + a.x * m * .93) * .44 * k, (c.y * n + a.y * m * 1.015) * .45 * k, (c.z * n + a.z * m * 1.16) * .48 * k, air);
  };
  // (what is laid over the ground keeps the ground's own share of the picture whole: in AR nothing of the land lets your room through)
  const over = (m, whole) => { m.transparent = true; m.depthWrite = false; m.premultipliedAlpha = true; m.blending = THREE.CustomBlending; m.blendSrc = THREE.OneFactor; m.blendDst = THREE.OneMinusSrcAlphaFactor; if (whole) { m.blendSrcAlpha = THREE.ZeroFactor; m.blendDstAlpha = THREE.OneFactor; } return m; };
  const some = (...n) => { const u = shared(), o = {}; for (const k of n) o[k] = u[k]; return o; };
  const ground = (geo, own, near) => D3.mat('dry', { geo, pull: true, move: MOVE, body: near ? NEAR_BODY : FAR_BODY, uniforms: Object.assign({}, shared(), own) });
  const river = (geo, own) => over(D3.mat('dry', { geo, pull: true, side: 'both', move: RIVER_MOVE, body: RIVER_BODY, uniforms: Object.assign(some('uEs', 'uSun', 'uAmb', 'uAir', 'uGl', 'uHz', 'uPl', 'uSh', 'uReach'), { uRiver: { value: FORMS.tex('earth.strip.r') } }, own) }), true);
  const puff = (geo, own) => over(D3.mat('dry', { geo, pull: true, side: 'both', move: PUFF_MOVE, body: PUFF_BODY, uniforms: Object.assign(some('uSun', 'uAmb', 'uAir'), { uSkin: { value: FORMS.tex('earth.puff') } }, own) }));
  const sheet = (geo, own) => over(D3.mat('dry', { geo, pull: true, side: 'both', move: SHEET_MOVE, body: SHEET_BODY, uniforms: Object.assign(some('uEs', 'uSun', 'uAmb', 'uAir', 'uGl', 'uHz', 'uPl', 'uSh', 'uReach', 'uGr'), own) }));
  const lamps = (geo, own) => D3.mat('lamp', { geo, pull: true, move: LAMP_MOVE, uniforms: own });
  // (light added to what lies behind, in AR to your room; it hides nothing)
  const air = (geo, own, near) => { const m = over(ground(geo, own, near), true); m.blendDst = THREE.OneFactor; return m; };
  // a mesh of the set: at the foot of the focus, the set's own turn undone (the models lie as the content does: x east, y up)
  function mesh(set, geo, mat, name, order = 0, points) { const o = new (points ? THREE.Points : THREE.Mesh)(geo, mat), u = ZF(DIVE_LKEY[set.key]) / 2; o.name = name; o.frustumCulled = false; o.renderOrder = order; const q = dqInv(DIVE.Q[set.key]); o.quaternion.set(q[0], q[1], q[2], q[3]); o.position.set(...dqRot(q, [0, (PL.body.blanketTop - PL.body.Fo[2] - .012) / u, 0])); set.group.add(o); set.mats.push(mat); set.prime.push(geo); return o; }
  return { street, WATER, LIGHT, LAID, ground, air, puff, sheet, river, lamps, light, level, mesh, shared, over, some, at, TILE, forget() { U = null; zU = NaN; } };
})();

SETS.globe = function (K) {
  const set = K.newSet('globe'), L = ZL('size_earth'), OFF = 5.7, STARS = [[6.9, .9], [6.4, .5], [5.85, 0]], RIM = [[7.3, 1.1], [6.4, .8], [5.4, .28], [4.4, .20], [3.3, 0]];   // (the region reaches past the horizon from OFF on)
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
