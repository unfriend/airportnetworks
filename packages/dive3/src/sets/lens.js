// The laptop's lens (SPEC: the look and the base, section 7): what a camera adds to the picture, on the page only. The
// headset's own shaders draw the scene linear into a target of our own; then air, a shade where things touch, the blur of
// what is out of focus, a little glow, the film curve, a slight blue lift, a vignette and a fine grain. Nothing here is
// needed to read the picture, nothing is made in a headset, and whatever goes wrong the frame is drawn straight.
//
//   LENS.draw(renderer, scene, camera, Z, t, dt)   true: it drew the frame; false: draw it straight (uFin is then 1)
//   LENS.step      3 full, 2 no air, and near things stay sharp, 1 no blur and no shade (glow and grade only), 0 off
//   LENS.set(n, keep = true)   this device's own choice, the most it may use (kept in this browser unless keep is false)
//   LENS.auto      false holds the step where it is (pictures, tests); true: steps by the frame rate
//   LENS.warm(renderer)        one piece of the start a call (a program compiled, the noise), true while there is more: for
//                              a load step; without it the first frame does it all
//   LENS.after     the objects drawn after the lens, straight to the canvas (the ruler); null: GL.sets.scale's group
//   LENS.tune      how much of each part, 1 as designed; all 0 leaves only the film curve (test N)
//   LENS.fail(why)   LENS.dispose()   LENS.why (what failed last)
//
// The passes, with their targets (sizes in the scene target's; every colour half float, linear):
//   scene   full, 4 samples, depth     the story's own render, uFin 0
//   air     a third                    shade where things touch; at step 3 the air: 12 steps through a soft volume    2, 3
//   join    full                       both laid over, by distance; alpha: the blur's radius in px, near plus         2, 3
//   split   half, 4 textures, mips     what is far, what is near, what lies behind near things, each by its weight  2, 3
//   gather  half, 3 textures           the far disc (22 places); at step 3 the near one (32) and what shows under it   2, 3
//   glow    3 to 7 halves              down with a soft filter, up again                                            1 to 3
//   finish  the canvas                 blur put together, glow, curve, lift, vignette, grain
//   up      (the canvas over 2.35 million pixels only: finish goes into a target, and this draws it larger, kept sharp)
//
// Method after "Cloud Forest" by Robin Witzner (MIT, src/render/optics.ts: the blur's formula, contact shade by pairs, the
// glow's and the grade's strengths), written anew; the layers after Jimenez, "Next Generation Post Processing" (2014).
const LENS = (() => {
  const MAXPX = 2.35e6, KEY = 'dive3.lens', NAR = 32, FAR = 22;
  const T = { on: false, w: 0, h: 0, cw: 0, ch: 0, n: 0, spread: 1, step: -1, check: 0, warm: 0, rt: {}, ps: {}, r: null, tri: null, cam: null, noise: null, vol: null, xr: null, gl: null };
  const Q = { n: 0, s: 0, low: 0, high: 0, skip: 2.5, up: 1e9, wait: 0 };       // (the quality steps' own clock, all in seconds of drawn frames)
  const U = {};

  // ------------------------------------------------------------------------------------------------ the shaders --
  const HEAD = `precision highp float; precision highp int; precision highp sampler2D; precision highp sampler3D;
uniform sampler2D uPic, uDep, uNoi;
uniform vec4 uSize, uProj, uCoc;      // px and 1 / px of the scene's target; the lens's own numbers; blur: strength, focus, least, most (px)
uniform vec2 uOff;
in vec2 vUv;
float dist(float d) { return uProj.x / (2.0 * d - 1.0 + uProj.y); }                       // from a depth to the distance along the look
float coc(float z) { return clamp(uCoc.x * (uCoc.y - z) / max(z, 0.02), uCoc.z, uCoc.w); }
vec2 noi(vec2 o) { return texelFetch(uNoi, ivec2(mod(gl_FragCoord.xy + o, 128.0)), 0).rg; }
vec3 clean(vec3 c) { return dot(c, vec3(1.0)) < 1e4 ? clamp(c, 0.0, 16.0) : vec3(0.0); }  // (a bad number in one pixel never spreads)
float luma(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
const mat2 GOLD = mat2(-0.73737, 0.67549, -0.67549, -0.73737);
`;
  const FS = {
    // the air: ambient and beam apart, coloured in join; alpha: the distance it was worked out for, so that join keeps to edges
    air: `layout(location = 0) out vec4 o; uniform highp sampler3D uVol; uniform mat3 uRay; uniform vec3 uEye, uTo, uOct; uniform vec4 uZoom, uAirK;
uniform float uShade;
float touch(float z) {                                // pairs of depths either side: on a flat face, however it leans, the two cancel
  if (z > 24.0 || uShade <= 0.0) return 1.0;
  float sc = 0.5 * uSize.y * uProj.w, rad = clamp(0.15 * sc / z, 3.0, 0.045 * uSize.y), a = noi(vec2(37.0, 11.0)).g * 6.2831853, occ = 0.0;
  vec2 dir = vec2(cos(a), sin(a));
  for (int i = 0; i < 10; i++) {
    float r = rad * (0.06 + 0.1 * float(i));
    vec2 f = dir * uSize.zw * r;
    float p = z - dist(texture(uDep, vUv + f).r), m = z - dist(texture(uDep, vUv - f).r), h = r * z / sc + 1e-4;
    occ += max(clamp(p / h, -1.0, 1.0) + clamp(m / h, -1.0, 1.0) - 0.16, 0.0) * (1.0 - smoothstep(0.06, 0.36, max(abs(p), abs(m))));
    dir = GOLD * dir;
  }
  return 1.0 - uShade * min(occ * 0.05, 0.45);
}
float wisp(vec3 p) {                                  // three sizes that follow the fall: each grows out as the next comes in
  float n = 0.0;                                      // (uOct: each size's own place in the noise, which goes with it when they move up; nothing at either end)
  for (int i = 0; i < 3; i++) { float x = float(i) - uZoom.x; n += texture(uVol, p * exp2(x) * 0.036 + uZoom.yzw + uOct[i]).r * smoothstep(-1.0, 0.0, x) * (1.0 - smoothstep(0.0, 2.0, x)); }
  return n;
}
void main() {
  float z = dist(texelFetch(uDep, ivec2(gl_FragCoord.xy * 3.0), 0).r);
  vec2 nd = vUv * 2.0 - 1.0;
  vec3 d = uRay * vec3((nd.x + uOff.x) / uProj.z, (nd.y + uOff.y) / uProj.w, -1.0);
  float a = dot(d, d), b = dot(uEye, d), q = b * b - a * (dot(uEye, uEye) - 30.0);         // a ball of 5.5 units about the focus
  o = vec4(0.0, 0.0, touch(z), z);
  if (uAirK.x <= 0.0 || q <= 0.0) return;
  float s0 = max((-b - sqrt(q)) / a, 0.3), s1 = min((-b + sqrt(q)) / a, z);
  if (s1 <= s0) return;
  float ds = (s1 - s0) / 12.0, j = noi(vec2(0.0)).r;
  vec3 look = d / sqrt(a);
  float to = 0.5 + 0.5 * dot(look, uTo), ph = 0.35 + 2.2 * to * to * to * to;
  vec2 sum = vec2(0.0);
  for (int i = 0; i < 12; i++) {
    vec3 p = uEye + d * (s0 + ds * (float(i) + j));
    float n = wisp(p), low = exp(-0.75 * max(p.y + 0.4, 0.0)), rim = 1.0 - smoothstep(12.0, 30.0, dot(p, p));
    float den = (0.35 + 0.8 * smoothstep(0.3, 1.1, n)) * low * rim;   // (air, thicker here and thinner there; never patches with clear dark between them, which read as smoke)
    vec3 k = p - uTo * dot(p, uTo);                   // the same all along the light: shafts
    float sh = smoothstep(0.38, 0.72, texture(uVol, k * exp2(-uZoom.x) * 0.05 + 0.61).r * (1.0 - uZoom.x) + texture(uVol, k * exp2(1.0 - uZoom.x) * 0.05 + 0.61).r * uZoom.x);
    sum += vec2(den, den * (0.3 + 0.9 * sh));
  }
  o.xy = sum * ds * sqrt(a) * vec2(1.0, ph);
}`,
    // the small picture laid over the full one
    join: `layout(location = 0) out vec4 o; uniform sampler2D uAirT; uniform vec4 uAirK; uniform vec3 uAmb, uBeam;
void main() {
  ivec2 p = ivec2(gl_FragCoord.xy);
  vec3 c = clean(texelFetch(uPic, p, 0).rgb);
  float z = dist(texelFetch(uDep, p, 0).r);
  {                                                   // nine places of the small picture, those at this distance only
    vec2 s = vec2(textureSize(uAirT, 0)), q = gl_FragCoord.xy / 3.0; ivec2 m = ivec2(s) - 1; vec3 sum = vec3(0.0); float all = 1e-6;
    for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
      ivec2 i = ivec2(q) + ivec2(x, y); vec2 e = max(1.5 - abs(vec2(i) + 0.5 - q), 0.0); vec4 v = texelFetch(uAirT, clamp(i, ivec2(0), m), 0);
      float w = e.x * e.y / (0.03 + abs(v.a - z) / z); sum += v.xyz * w; all += w;
    }
    vec3 a = sum / all; a.xy *= uAirK.x; float k = exp(-a.x * uAirK.y);
    c = c * a.z * k + uAmb * (1.0 - k) + uBeam * (1.0 - exp(-a.y * uAirK.z));
  }
  o = vec4(c, coc(z));
}`,
    // half size: each of the four pixels goes to the far, the near and the behind picture by its weight, with the alpha that
    // undoes it. A pixel beside something nearer goes with that: multisampling has mixed the two (or hairs would break into dashes)
    split: `layout(location = 0) out vec4 oFar; layout(location = 1) out vec4 oNear; layout(location = 2) out vec4 oCoc; layout(location = 3) out vec4 oBack;
void main() {
  ivec2 b = ivec2(gl_FragCoord.xy) * 2 - 1, m = ivec2(uSize.xy) - 1; vec4 s[16];
  for (int i = 0; i < 16; i++) s[i] = texelFetch(uPic, clamp(b + ivec2(i & 3, i >> 2), ivec2(0), m), 0);
  oFar = oNear = oCoc = oBack = vec4(0.0);
  for (int k = 0; k < 4; k++) {
    int i = 5 + (k & 1) + 4 * (k >> 1); vec4 c = s[i];
    float hi = max(max(max(s[i - 5].a, s[i - 4].a), max(s[i - 3].a, s[i - 1].a)), max(max(s[i + 1].a, s[i + 3].a), max(s[i + 4].a, s[i + 5].a)));
    float e = mix(c.a, hi, smoothstep(1.0, 2.5, hi - c.a)), f = smoothstep(0.4, 1.6, -e), g = max(hi, c.a), n = smoothstep(0.6, 2.8, g), a = 1.0 - smoothstep(1.5, 3.0, g);
    oFar += vec4(c.rgb, 1.0) * f; oNear += vec4(c.rgb, 1.0) * n; oCoc += vec4(-e * f, g * n, g * g * n, 0.0); oBack += vec4(c.rgb, 1.0) * a;
  }
  oFar *= 0.25; oNear *= 0.25; oCoc *= 0.25; oBack *= 0.25;
}`,
    // half size: the disc of each. far: the average of the far places whose own disc reaches here. near: each place's light
    // spread over its own disc, so alpha is how much of the view it covers (the nearest things there only: a near ground under a
    // nearer ball goes under it). under: what shows through that edge, from around it
    gather: `layout(location = 0) out vec4 oFar; layout(location = 1) out vec4 oNear; layout(location = 2) out vec4 oUnder;
uniform sampler2D uFar, uNear, uCc, uBack; uniform float uNearOn;
void main() {
  vec2 px = 2.0 * uSize.zw; ivec2 q = ivec2(gl_FragCoord.xy); vec2 uv = gl_FragCoord.xy * px;
  float turn = noi(vec2(71.0, 3.0)).r * 0.5; vec2 dir = vec2(cos(turn), sin(turn));
  oFar = oNear = oUnder = vec4(0.0);
  vec4 fw = textureLod(uFar, uv, 3.0); float rf = 0.0;
  if (fw.a > 0.001) {
    vec4 f0 = texelFetch(uFar, q, 0); rf = mix(textureLod(uCc, uv, 3.0).r / fw.a, texelFetch(uCc, q, 0).r / max(f0.a, 1e-3), smoothstep(0.0, 0.5, f0.a));
    float foot = max(rf * ${Math.sqrt(Math.PI / FAR).toFixed(4)}, 1.0), lod = max(log2(foot * 0.5) + 0.25, 0.0), has = 0.0; vec2 d = dir;
    for (int i = 0; i < ${FAR}; i++) {
      float r = rf * sqrt((float(i) + 0.5) / ${FAR}.0); vec2 u = uv + d * uSize.zw * r; vec4 s = textureLod(uFar, u, lod); has += s.a;
      if (s.a > 0.0) oFar += s * smoothstep(r - 0.6 * foot - 0.5, r + 0.4 * foot, textureLod(uCc, u, lod).r / s.a);
      d = GOLD * d;
    }
    oFar = oFar.a > 1e-3 ? vec4(oFar.rgb / oFar.a, 1.0) : vec4(fw.rgb / fw.a, 1.0);
    oFar *= smoothstep(0.02, 0.15, has / ${FAR}.0);   // (behind a close comb of hairs there is next to nothing to go by: left sharp, not guessed)
  }
  if (uNearOn < 0.5) return;
  float rn = 0.0, top = 0.0;                          // the largest near disc that may reach here; top comes in softly, or its squares would show
  for (int i = 0; i < 5; i++) { vec2 e = i == 0 ? vec2(0.0) : vec2(i < 3 ? -16.0 : 16.0, (i & 1) == 0 ? -16.0 : 16.0); vec4 c = textureLod(uCc, uv + e * px, 4.0); if (c.g > 1e-4) { rn = max(rn, c.b / c.g); top = max(top, c.b / c.g * smoothstep(0.0, 0.3, c.g)); } }
  if (rn <= 0.0) return;
  rn = min(rn * 1.15 + 1.0, uCoc.w);
  // under: a place that is itself not of the nearest things keeps its own light, spread over its own disc, and goes over
  // to what lies round about as the edge covers it; one that is takes that alone. So both sides of an outline meet
  vec4 n0 = texelFetch(uNear, q, 0), own = texelFetch(uBack, q, 0), un = vec4(0.0); own.rgb = mix(own.rgb, oFar.rgb / max(oFar.a, 1e-3) * own.a, smoothstep(0.6, 2.8, rf) * oFar.a);
  float c0 = texelFetch(uCc, q, 0).g / max(n0.a, 1e-3);
  if (n0.a > 0.01 && c0 < 0.65 * top) {
    float foot = max(c0 * 0.56, 1.0), lod = max(log2(foot * 0.5) + 0.5, 0.0); vec2 d = dir;
    for (int i = 0; i < 10; i++) {
      float r = c0 * sqrt((float(i) + 0.5) / 10.0); vec2 u = uv + d * uSize.zw * r; vec4 s = textureLod(uNear, u, lod); d = GOLD * d;
      if (s.a > 0.0) { float c = textureLod(uCc, u, lod).g / s.a; own += s * (smoothstep(r - 0.5 * foot, r + 0.5 * foot, c) * (1.0 - smoothstep(0.35 * top, 0.65 * top, c))); }
    }
  }
  for (int i = 0; i < ${NAR}; i++) {
    float x = (float(i) + 0.5) / ${NAR}.0, r = rn * pow(x, 0.7), da = 1.4 * pow(x, 0.4) / ${NAR}.0, foot = max(rn * sqrt(3.14159 * da), 1.0), lod = max(log2(foot * 0.5) + 0.5, 0.0), by = 1.1 - r / rn;
    vec2 u = uv + dir * uSize.zw * r; vec4 s = textureLod(uNear, u, lod); un += textureLod(uBack, u, lod) * by;
    if (s.a > 0.0) {
      float c = max(textureLod(uCc, u, lod).g / s.a, 1.0), on = smoothstep(r - 0.5 * foot, r + 0.5 * foot, c), front = smoothstep(0.35 * top, 0.65 * top, c);
      oNear += s * (front * on * da * rn * rn / (c * c)); un += s * ((1.0 - front) * by);
    }
    dir = GOLD * dir;
  }
  oNear *= 1.06; if (oNear.a > 1.0) oNear /= oNear.a;
  float mine = min(own.a * 2.0, 1.0), k = max(1.0 - mine, smoothstep(0.12, 0.48, oNear.a)) * smoothstep(0.0, 0.6, un.a);
  if (mine + k > 0.0) oUnder = vec4(mix(own.rgb / max(own.a, 1e-3), un.rgb / max(un.a, 1e-3), k), 1.0) * max(mine, k);
}`,
    // the glow on its way down: thirteen places, so a small light never jumps from one square to the next. The first time only
    // what is brighter than a lit surface goes in (a surface's own glow is a veil: the curve is steep near black), and
    // single bright pixels count less (no sparks)
    down: `layout(location = 0) out vec4 o; uniform sampler2D uSrc; uniform vec4 uStep;
vec4 tap(vec2 e) {
  vec3 c = clean(textureLod(uSrc, vUv + e * uStep.xy, 0.0).rgb);
  if (uStep.z > 0.5) { float l = max(c.r, max(c.g, c.b)); l *= l * l; c *= l / (l + 1.0); }
  return vec4(c, 1.0);
}
vec4 box(vec4 a, vec4 b, vec4 c, vec4 d, float w) { vec4 s = (a + b + c + d) * 0.25; return s * (w * (uStep.z > 0.5 ? 1.0 / (1.0 + 0.3 * luma(s.rgb)) : 1.0)); }
void main() {
  vec4 m = tap(vec2(0.0)), a = tap(vec2(-2.0, -2.0)), b = tap(vec2(0.0, -2.0)), c = tap(vec2(2.0, -2.0)), d = tap(vec2(-2.0, 0.0)), e = tap(vec2(2.0, 0.0)),
    f = tap(vec2(-2.0, 2.0)), g = tap(vec2(0.0, 2.0)), h = tap(vec2(2.0, 2.0)), i = tap(vec2(-1.0, -1.0)), j = tap(vec2(1.0, -1.0)), k = tap(vec2(-1.0, 1.0)), l = tap(vec2(1.0, 1.0));
  vec4 s = box(i, j, k, l, 0.5) + box(a, b, d, m, 0.125) + box(b, c, m, e, 0.125) + box(d, m, f, g, 0.125) + box(m, e, g, h, 0.125);
  o = vec4(s.rgb / s.a, 1.0);
}`,
    rise: `layout(location = 0) out vec4 o; uniform sampler2D uSrc; uniform vec4 uStep;
void main() {
  vec3 s = vec3(0.0);
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) s += textureLod(uSrc, vUv + vec2(x, y) * uStep.xy, 0.0).rgb * float((2 - abs(x)) * (2 - abs(y)));
  o = vec4(s / 16.0, uStep.w);                        // (blended over the level below by this alpha)
}`,
    finish: `layout(location = 0) out vec4 o; uniform sampler2D uFarG, uNearG, uUnder, uGlowT; uniform vec4 uHow, uLook; uniform vec3 uGrain;
vec3 d3Curve(vec3 c) { vec3 q = 6.2 * c; return c * (q + 0.5) / (c * (q + 1.7) + 0.06); }
void main() {
  ivec2 p = ivec2(gl_FragCoord.xy), m = ivec2(uSize.xy) - 1; vec4 C = texelFetch(uPic, p, 0); vec3 col = clean(C.rgb);
  if (uHow.x > 0.5) {
    float c = C.a, w = abs(c); vec3 B = col;
    vec4 n[4]; n[0] = texelFetch(uPic, clamp(p + ivec2(1, 0), ivec2(0), m), 0); n[1] = texelFetch(uPic, clamp(p - ivec2(1, 0), ivec2(0), m), 0);
    n[2] = texelFetch(uPic, clamp(p + ivec2(0, 1), ivec2(0), m), 0); n[3] = texelFetch(uPic, clamp(p - ivec2(0, 1), ivec2(0), m), 0);
    float hi = max(max(max(n[0].a, n[1].a), max(n[2].a, n[3].a)), c);
    if (c < -0.6) { vec4 f = texture(uFarG, vUv); if (f.a > 0.01) B = mix(B, f.rgb / f.a, smoothstep(0.6, 2.8, w) * smoothstep(0.02, 0.3, f.a)); }
    float e = hi - c;
    if (c < -1.0 && e > 1.0 && hi > -2.5) {                      // an edge before a blurred ground: multisampling mixed the two; keep the edge's share
      vec4 F = vec4(0.0), S = vec4(0.0);              // F: the edge's colour; S: the ground's, on the side away from it
      for (int i = 0; i < 4; i++) { float k = smoothstep(0.4, 0.8, (n[i].a - c) / e), a = smoothstep(0.4, 0.8, (n[i ^ 1].a - c) / e); F += vec4(n[i].rgb, 1.0) * k; S += vec4(n[i ^ 1].rgb, 1.0) * (k * (1.0 - a)); }
      if (F.a > 0.01) {
        F.rgb /= F.a; vec3 g = S.a > 0.3 ? S.rgb / S.a : B, x = F.rgb - g; float a = clamp(dot(col - g, x) / max(dot(x, x), 1e-5), 0.0, 1.0);
        B = mix(B, F.rgb, a * smoothstep(1.0, 2.0, e) * smoothstep(-2.5, -1.0, hi));
      }
    }
    if (uHow.y > 0.5) {
      vec4 N = texture(uNearG, vUv);
      vec4 b = texture(uUnder, vUv);                  // under the edge both sides fade to the same, or the thing's own outline would show
      vec4 g = b + vec4(N.rgb, N.a) * (1.0 - b.a);   // (deep inside, where nothing else reaches: its own colour)
      float h = smoothstep(0.6, 2.8, hi), A = min(N.a, 1.0);     // h: how much of this place itself went to the near picture
      if (g.a > 1e-3) B = mix(B, g.rgb / g.a, max(max(h - A, 0.0) / (1.001 - A) * min(g.a * 4.0, 1.0), smoothstep(0.12, 0.48, (A - h) / (1.001 - h)) * b.a));
      B = N.rgb + (1.0 - min(N.a, 1.0)) * B;
    }
    col = B;
  }
  vec3 g = texture(uGlowT, vUv).rgb;
  col += 0.1 * g * uLook.x;
  vec2 v = vUv - 0.5; col *= 1.0 + (0.03 - 0.72 * dot(v, v)) * uLook.y;
  col = d3Curve(col);
  col = mix(col, col * vec3(0.99, 0.993, 0.975) + vec3(0.008, 0.0115, 0.0165), uLook.z);
  if (uHow.z > 0.5) { vec2 a = noi(uGrain.xy); col += (a.x + a.y - 1.0) / 255.0 + (a.x - 0.5) * uGrain.z * (0.55 + 1.8 * col * (1.0 - col)); }
  o = vec4(col, 1.0);
}`,
    // larger than the scene's target: a cubic that keeps edges, on finished colours so that no highlight rings
    up: `layout(location = 0) out vec4 o; uniform sampler2D uSrc; uniform vec3 uGrain;
void main() {
  vec2 s = uSize.xy, p = vUv * s, c = floor(p - 0.5) + 0.5, f = p - c;
  vec2 w0 = f * (-0.5 + f * (1.0 - 0.5 * f)), w1 = 1.0 + f * f * (-2.5 + 1.5 * f), w2 = f * (0.5 + f * (2.0 - 1.5 * f)), w3 = f * f * (-0.5 + 0.5 * f), wm = w1 + w2;
  vec2 a = (c - 1.0) / s, b = (c + w2 / wm) / s, d = (c + 2.0) / s; vec4 k = vec4(0.0);
  k += vec4(texture(uSrc, vec2(b.x, a.y)).rgb, 1.0) * wm.x * w0.y; k += vec4(texture(uSrc, vec2(a.x, b.y)).rgb, 1.0) * w0.x * wm.y;
  k += vec4(texture(uSrc, b).rgb, 1.0) * wm.x * wm.y; k += vec4(texture(uSrc, vec2(d.x, b.y)).rgb, 1.0) * w3.x * wm.y; k += vec4(texture(uSrc, vec2(b.x, d.y)).rgb, 1.0) * wm.x * w3.y;
  vec3 col = clamp(k.rgb / k.a, 0.0, 1.0);
  vec2 n = noi(uGrain.xy); col += (n.x + n.y - 1.0) / 255.0 + (n.x - 0.5) * uGrain.z * (0.55 + 1.8 * col * (1.0 - col));
  o = vec4(col, 1.0);
}`,
  };
  const VS = 'out vec2 vUv; void main() { vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }';
  const NAMES = Object.keys(FS);

  // ------------------------------------------------------------------------------------------ made once, at first use --
  const seeded = a => () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  // two pictures of blue noise, 128 x 128: even at every size, with no clumps (white noise less its own blur, ranked, five times)
  function blue() {
    const n = 128, N = n * n, d = new Uint8Array(4 * N), r = seeded(9241), K = [0.36, 0.23, 0.07, 0.02];
    let a = new Float32Array(N), b = new Float32Array(N); const o = new Uint32Array(N);
    for (let c = 0; c < 2; c++) {
      for (let i = 0; i < N; i++) a[i] = r();
      for (let k = 0; k < 5; k++) {
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let s = 0; for (let e = -3; e <= 3; e++) s += K[Math.abs(e)] * a[y * n + ((x + e) & 127)]; b[y * n + x] = s; }
        for (let i = 0; i < N; i++) o[i] = i;
        const h = new Float32Array(N);
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let s = 0; for (let e = -3; e <= 3; e++) s += K[Math.abs(e)] * b[((y + e) & 127) * n + x]; h[y * n + x] = a[y * n + x] - s; }
        o.sort((i, j) => h[i] - h[j]); for (let i = 0; i < N; i++) a[o[i]] = (i + 0.5) / N;
      }
      for (let i = 0; i < N; i++) d[4 * i + c] = a[i] * 256;
    }
    for (let i = 0; i < N; i++) d[4 * i + 3] = 255;
    const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat); t.needsUpdate = true; return t;
  }
  function volume() {
    const n = 32, d = new Uint8Array(n * n * n), r = seeded(7049); for (let i = 0; i < d.length; i++) d[i] = r() * 256;
    const t = new THREE.Data3DTexture(d, n, n, n); t.format = THREE.RedFormat; t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping; t.needsUpdate = true; return t;
  }
  const PASS = {   // each pass's own uniforms beside HEAD's
    air: ['uVol', 'uRay', 'uEye', 'uTo', 'uOct', 'uZoom', 'uAirK', 'uShade'], join: ['uAirT', 'uAirK', 'uAmb', 'uBeam'], split: [], gather: ['uFar', 'uNear', 'uCc', 'uBack', 'uNearOn'],
    down: ['uSrc', 'uStep'], rise: ['uSrc', 'uStep'], finish: ['uFarG', 'uNearG', 'uUnder', 'uGlowT', 'uHow', 'uLook', 'uGrain'], up: ['uSrc', 'uGrain'],
  };
  function uniforms() {
    const v = (n, x) => { U[n] = { value: x }; };
    for (const n of ['uPic', 'uDep', 'uNoi', 'uVol', 'uAirT', 'uFar', 'uNear', 'uCc', 'uFarG', 'uNearG', 'uBack', 'uUnder', 'uGlowT', 'uSrc']) v(n, null);
    for (const n of ['uSize', 'uProj', 'uCoc', 'uZoom', 'uAirK', 'uStep', 'uHow', 'uLook']) v(n, new THREE.Vector4());
    for (const n of ['uEye', 'uTo', 'uOct', 'uAmb', 'uBeam', 'uGrain']) v(n, new THREE.Vector3());
    v('uOff', new THREE.Vector2()); v('uRay', new THREE.Matrix3()); v('uShade', 0); v('uNearOn', 0);
  }
  function material(k) {
    const u = {}; for (const n of ['uPic', 'uDep', 'uNoi', 'uSize', 'uProj', 'uCoc', 'uOff'].concat(PASS[k])) u[n] = U[n];
    return new THREE.ShaderMaterial(Object.assign({ name: 'lens.' + k, glslVersion: THREE.GLSL3, uniforms: u, vertexShader: VS, fragmentShader: HEAD + FS[k], depthTest: false, depthWrite: false, toneMapped: false },
      k === 'rise' ? { transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor } : { blending: THREE.NoBlending }));
  }
  const _s = new THREE.Vector2(), _m4 = new THREE.Matrix4(), _v = new THREE.Vector3(), _w = new THREE.Vector3(), _cc = new THREE.Color(), _cl = new THREE.Color();

  // one piece of the start a call: the noise, then a program at a time, compiled and asked whether it links
  function warm(r) {
    if (T.warm > NAMES.length) return false;
    if (!T.warm) {
      if (!T.on) { uniforms(); T.on = true; }
      T.gl = r.getContext();
      if (!r.extensions.has('EXT_color_buffer_float') && !r.extensions.has('EXT_color_buffer_half_float')) throw Error('no half-float targets');
      T.tri = new THREE.BufferGeometry(); T.tri.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
      T.cam = new THREE.Camera(); T.noise = blue(); T.vol = volume(); U.uNoi.value = T.noise; U.uVol.value = T.vol;
      T.xr = () => sleep(); r.xr.addEventListener('sessionstart', T.xr); T.r = r;   // (a headset session: every target freed at once)
    } else {
      const k = NAMES[T.warm - 1], m = new THREE.Mesh(T.tri, material(k)); m.frustumCulled = false; m.matrixAutoUpdate = false; T.ps[k] = m;
      r.compile(m, T.cam);
      const p = r.properties.get(m.material).currentProgram;
      if (!p || !T.gl.getProgramParameter(p.program, T.gl.LINK_STATUS)) throw Error('its shader "' + k + '" does not compile');
    }
    T.warm++; return true;
  }
  const target = (w, h, o) => new THREE.WebGLRenderTarget(w, h, Object.assign({ type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, generateMipmaps: false }, o));
  const MIP = { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter };
  // the targets this step needs, at this size; made or freed as the step changes (the first check follows)
  function need(k, on, w, h, o) {
    const R = T.rt;
    if (!on) { if (R[k]) { free(R[k]); R[k] = null; } return; }
    if (R[k]) { if (R[k].width !== w || R[k].height !== h) { R[k].setSize(w, h); T.check = 1; } return; }
    if (k === 'scene') { o = Object.assign({ depthBuffer: true, samples: Math.min(4, T.r.capabilities.maxSamples) }, o); o.depthTexture = new THREE.DepthTexture(w, h, THREE.UnsignedIntType); }
    R[k] = target(w, h, o); T.check = 1;
  }
  function free(rt) { if (rt.depthTexture) rt.depthTexture.dispose(); rt.dispose(); }
  function size(cw, ch, step) {
    const k = Math.min(1, Math.sqrt(MAXPX / (cw * ch))), w = Math.max(8, Math.round(cw * k)), h = Math.max(8, Math.round(ch * k)), hw = Math.ceil(w / 2), hh = Math.ceil(h / 2);
    T.w = w; T.h = h; T.cw = cw; T.ch = ch;
    need('scene', true, w, h); need('join', step > 1, w, h); need('air', step > 1, Math.ceil(w / 3), Math.ceil(h / 3), { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
    need('split', step > 1, hw, hh, Object.assign({ count: 4 }, MIP)); need('gather', step > 1, hw, hh, { count: 3 });
    need('out', w !== cw || h !== ch, w, h);
    const n = Math.max(3, Math.min(7, Math.round(Math.log2(h / 17)))); T.spread = Math.min(1.35, h / (17 << n));   // (the glow's widest ring: the same share of the picture at any size)
    for (let i = 0, x = hw, y = hh; i < 7; i++, x = Math.max(2, Math.ceil(x / 2)), y = Math.max(2, Math.ceil(y / 2))) need('g' + i, i < n, x, y);
    T.n = n;
  }

  // --------------------------------------------------------------------------------------------------- a frame --
  const cast = (r, k, to) => {
    r.setRenderTarget(to);
    if (T.check && to && T.gl.checkFramebufferStatus(T.gl.FRAMEBUFFER) !== T.gl.FRAMEBUFFER_COMPLETE) throw Error('its target for "' + k + '" is not complete');
    r.render(T.ps[k], T.cam);
  };
  // the finished colour whose curve is y, back to linear (the clear colour is a finished one)
  const undo = y => { y = Math.min(y, 0.999); const a = 6.2 * (1 - y), b = 0.5 - 1.7 * y; return (-b + Math.sqrt(b * b + 0.24 * a * y)) / (2 * a); };
  const frac = x => x - Math.floor(x);
  function passes(r, scene, cam, Z, t, step, after) {
    const D = D3.u, mood = D3.mood(Z), R = T.rt, P = cam.projectionMatrix.elements, tn = LENS.tune, w = T.w, h = T.h, S = U.uStep.value;
    // the scene, linear, without what is drawn after the lens
    const ca = r.getClearAlpha(); r.getClearColor(_cc); _cl.setRGB(undo(_cc.r), undo(_cc.g), undo(_cc.b)); r.setClearColor(_cl, 1);
    try {
      r.autoClear = true; r.setRenderTarget(R.scene);
      if (T.check && T.gl.checkFramebufferStatus(T.gl.FRAMEBUFFER) !== T.gl.FRAMEBUFFER_COMPLETE) throw Error('its target for the scene is not complete');
      r.render(scene, cam);
    } finally { r.setClearColor(_cc, ca); }
    r.info.autoReset = false; r.autoClear = false;     // (info keeps the story's own counts: the lens's few draws are taken off again)
    const I = r.info.render, calls = I.calls, tris = I.triangles, pts = I.points, lns = I.lines;
    // the lens: focused on the base pair, or on the ground as high over it as the mood says, along the look
    cam.matrixWorld.extractBasis(_v, _v, _w); _m4.copy(cam.matrixWorld).invert();
    const rw = D.uRootW.value, up = _v.setFromMatrixColumn(rw, 1).normalize().dot(_w);
    const f = Math.max(0.1, -_v.setFromMatrixPosition(rw).applyMatrix4(_m4).z - mood.focusHeight / Math.max(0.2, up)), ap = mood.aperture * tn.blur;
    U.uSize.value.set(w, h, 1 / w, 1 / h); U.uProj.value.set(P[14], P[10], P[0], P[5]); U.uOff.value.set(P[8], P[9]);
    U.uCoc.value.set(0.034 * ap * h, f, -0.016 * h, 0.032 * h);
    U.uDep.value = R.scene.depthTexture; U.uPic.value = R.scene.texture;
    const blur = step > 1 && ap > 0.004, air = step > 2 ? mood.air * tn.air : 0;
    if (step > 1) {
      _m4.multiplyMatrices(D.uCI.value, cam.matrixWorld); U.uRay.value.setFromMatrix4(_m4); U.uEye.value.setFromMatrixPosition(_m4); U.uTo.value.copy(mood.keyDir);
      const k = -Z * 3.3219281, M = D.uMed.value, F = D.uFillA.value; U.uZoom.value.set(frac(k), t * 0.004, -t * 0.0016, t * 0.0011);
      const q = Math.floor(k); U.uOct.value.set(frac(q * 0.37), frac((q + 1) * 0.37), frac((q + 2) * 0.37));   // (by the size's own number, never by its row: or the noise jumps at every doubling)
      U.uAmb.value.set(M.x + 0.12 * F.x, M.y + 0.12 * F.y, M.z + 0.12 * F.z); 
      const c = Math.max(M.x, M.y, M.z, 1e-4), b = (k, m) => k * (0.25 + 0.75 * m / c), K = D.uKeyC.value; U.uBeam.value.set(b(K.x, M.x), b(K.y, M.y), b(K.z, M.z));   // (lit air is mostly of the medium's own colour: the bare key's warm white lay on the navy as grey dirt)
      U.uAirK.value.set(air > 0.002 ? air : 0, 0.026, 0.0075, 0); U.uShade.value = tn.shade;
      cast(r, 'air', R.air); U.uAirT.value = R.air.texture;
      cast(r, 'join', R.join); U.uPic.value = R.join.texture;
      if (blur) {
        cast(r, 'split', R.split); const X = R.split.textures; U.uFar.value = X[0]; U.uNear.value = X[1]; U.uCc.value = X[2]; U.uBack.value = X[3];
        U.uNearOn.value = step > 2 ? 1 : 0;
        cast(r, 'gather', R.gather); U.uFarG.value = R.gather.textures[0]; U.uNearG.value = R.gather.textures[1]; U.uUnder.value = R.gather.textures[2];
      }
    }
    // the glow: down to a few pixels, and up again, each level a share of the next wider one
    let from = U.uPic.value, fw = w, fh = h;
    for (let i = 0; i < T.n; i++) { const g = R['g' + i]; U.uSrc.value = from; S.set(1 / fw, 1 / fh, i ? 0 : 1, 0); cast(r, 'down', g); from = g.texture; fw = g.width; fh = g.height; }
    for (let i = T.n - 2; i >= 0; i--) { const g = R['g' + (i + 1)]; U.uSrc.value = g.texture; S.set(T.spread / g.width, T.spread / g.height, 0, i ? 0.7 : 0.9); cast(r, 'rise', R['g' + i]); }
    U.uGlowT.value = R.g0.texture;
    // together, and to the canvas; the grain changes five times a second of the story
    const k = Math.floor(t * 5), last = !R.out;
    U.uHow.value.set(blur ? 1 : 0, blur && step > 2 ? 1 : 0, last ? tn.grain : 0, 0); U.uLook.value.set(tn.glow, tn.vignette, tn.grade, 0);
    U.uGrain.value.set(Math.floor(frac(k * 0.7548777) * 128), Math.floor(frac(k * 0.5698403) * 128), 0.012 * tn.grain);
    cast(r, 'finish', last ? null : R.out);
    if (!last) { U.uSrc.value = R.out.texture; cast(r, 'up', null); }
    if (T.check) tile(r, scene, cam);
    I.calls = calls; I.triangles = tris; I.points = pts; I.lines = lns;
    // the ruler and the ladder, straight to the canvas, over everything
    if (after.length) { r.clearDepth(); for (const o of after) { o.visible = true; r.render(o, cam); } }
  }
  // new targets: the middle of the canvas read back once. Black, where the frame drawn straight is not: the lens failed
  const _px = new Uint8Array(4 * 256);
  function middle() {
    const g = T.gl; g.readPixels((g.drawingBufferWidth >> 1) - 8, (g.drawingBufferHeight >> 1) - 8, 16, 16, g.RGBA, g.UNSIGNED_BYTE, _px);
    let m = 0; for (let i = 0; i < 1024; i++) if ((i & 3) !== 3 && _px[i] > m) m = _px[i]; return m;
  }
  function tile(r, scene, cam) {
    const m = middle(), e = T.gl.getError(); if (e) throw Error('the graphics card answered with error ' + e);
    if (m < 16) {
      const u = D3.u.uFin.value; D3.u.uFin.value = 1; r.setRenderTarget(null); r.autoClear = true; r.render(scene, cam); r.autoClear = false; D3.u.uFin.value = u;
      if (middle() > 2 * m + 12) throw Error('its picture is black');
      cast(r, T.rt.out ? 'up' : 'finish', null);
    }
    T.check = 0;
  }
  const NONE = [], _af = [null], _on = [];
  function draw(r, scene, cam, Z, t, dt) {
    if (r.xr.isPresenting) return false;
    const U0 = D3.u.uFin, step = LENS.step;
    // (a step changed between D3.apply and here, or the canvas is not where the frame goes: this one frame straight)
    if (!(step > 0) || U0.value > 0.5 || r.getRenderTarget()) { U0.value = 1; if (!(step > 0)) pace(dt); return false; }
    const G = r.getContext(); if (G.isContextLost()) { fail('the graphics card took its context back'); return false; }
    const auto0 = r.autoClear, reset0 = r.info.autoReset; let af = LENS.after || NONE;
    if (!LENS.after && typeof GL !== 'undefined' && GL.sets && GL.sets.scale && GL.sets.scale.group) { _af[0] = GL.sets.scale.group; af = _af; }
    _on.length = 0; for (const o of af) if (o.visible) _on.push(o);
    let ok = false, why = '';
    try {
      if (T.warm <= NAMES.length) { while (G.getError() && !G.isContextLost()); while (warm(r)); }
      r.getDrawingBufferSize(_s); if (T.step !== step || T.cw !== _s.x || T.ch !== _s.y) { size(_s.x, _s.y, step); T.step = step; }
      if (T.check) while (G.getError() && !G.isContextLost());   // (what others left behind is not the lens's)
      for (const o of _on) o.visible = false;
      passes(r, scene, cam, Z, t, step, _on);
      ok = !G.isContextLost(); if (!ok) why = 'the graphics card took its context back';
    } catch (e) { why = String(e && e.message || e); }
    for (const o of _on) o.visible = true;
    r.setRenderTarget(null); r.autoClear = auto0; r.info.autoReset = reset0;
    if (!ok) { fail(why); return false; }
    pace(dt); return true;
  }

  // ------------------------------------------------------------------------------------ steps, failure and the end --
  // under 42 frames a second for 2.1 s: a step down; over 56 for 6.4 s: one up, never over the device's own choice. A step
  // that fell back within 6 s is not tried again for 42 s. Only drawn frames count (pageIdle's quiet ones never come here)
  function pace(dt) {
    if (!LENS.auto || !(dt > 0) || !LENS.top) return;
    dt = Math.min(dt, 0.25); Q.up += dt; if (Q.wait > 0) Q.wait -= dt;   // (one long pause is no slow machine)
    if (Q.skip > 0) { Q.skip -= dt; return; }          // (the first seconds, and those after a change, say nothing)
    Q.n++; Q.s += dt; if (Q.s < 0.7) return;
    const f = Q.n / Q.s; Q.low = f < 42 ? Q.low + Q.s : 0; Q.high = f > 56 ? Q.high + Q.s : 0; Q.n = Q.s = 0;
    if (Q.low >= 2.1 && LENS.step > 0) { if (Q.up < 6) Q.wait = 42; go(LENS.step - 1); }
    else if (Q.high >= 6.4 && LENS.step < LENS.top && Q.wait <= 0) { go(LENS.step + 1); Q.up = 0; }
  }
  function go(n) { LENS.step = n; Q.n = Q.s = Q.low = Q.high = 0; Q.skip = 0.5; if (!n) sleep(); }
  const sleep = () => {                               // the targets go, the programs stay
    for (const k in T.rt) if (T.rt[k]) { free(T.rt[k]); T.rt[k] = null; }
    for (const k in U) if (U[k].value && U[k].value.isTexture && k !== 'uNoi' && k !== 'uVol') U[k].value = null;
    T.step = -1;
  };
  function dispose() {
    sleep(); for (const k in T.ps) { T.ps[k].material.dispose(); delete T.ps[k]; }
    if (T.tri) T.tri.dispose(); if (T.noise) T.noise.dispose(); if (T.vol) T.vol.dispose();
    if (T.xr) T.r.xr.removeEventListener('sessionstart', T.xr);
    if (T.on) U.uNoi.value = U.uVol.value = null;
    T.tri = T.noise = T.vol = T.xr = T.gl = T.r = T.cam = null; T.warm = 0; T.check = 0;
  }
  function fail(why) {
    LENS.why = why; LENS.step = LENS.top = 0; if (typeof D3 !== 'undefined' && D3.u && D3.u.uFin) D3.u.uFin.value = 1;
    try { dispose(); } catch (e) { /* (a lost context: nothing left to free) */ }
    console.warn('The laptop\'s lens is off: ' + why + '. The picture is drawn without it.');
  }
  // off without asking: in a headset's browser, on three.js r128 (a developer's choice), on small touch screens
  const may = () => !(THREE.COMPAT && THREE.COMPAT.rev < 150) && !(typeof navigator !== 'undefined' && /OculusBrowser|Quest|Pico|Wolvic/i.test(navigator.userAgent)) &&
    !(typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches && innerWidth < 900);
  function set(n, keep = true) {
    n = Math.max(0, Math.min(3, Math.round(+n) || 0));
    if (keep) try { localStorage.setItem(KEY, n); } catch (e) { /* (a private window: this visit only) */ }
    LENS.top = LENS.can ? n : 0; Q.up = 1e9; Q.wait = 0; go(LENS.top);
  }
  let first = 3; try { const s = localStorage.getItem(KEY); if (/^[0-3]$/.test(s)) first = +s; } catch (e) { /* (storage blocked) */ }
  const can = typeof THREE !== 'undefined' && may(); if (!can) first = 0;
  const LENS = { step: first, top: first, can, auto: true, after: null, why: '', tune: { blur: 1, glow: 1, air: 1, shade: 1, vignette: 1, grade: 1, grain: 1 }, draw, set, fail, dispose,
    warm: r => { if (!LENS.step || r.xr.isPresenting) return false; try { return warm(r); } catch (e) { fail(String(e && e.message || e)); return false; } }, FS };
  return LENS;
})();
if (typeof module !== 'undefined') module.exports = { LENS };
