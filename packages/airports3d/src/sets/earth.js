// The living globe's Earth: the ground (its mesh finer where the mountains are, data/ground.bin), the sea, the clouds and
// the air. LG.make's W in, { group, update(S, t) } out. The maps: src/data/README.md.
const EARTH = W => {
  const { U, L, PAGE, mat } = W, group = new THREE.Group(), UM = { value: 0 }, MOON = { value: new THREE.Vector3(0, 1, 0) };
  // ---- the sea's face, for a page. From up here no wave is a shape: what shows is how rough the wind has made it, and only
  // where the sun (or by night the moon) shines back from it: there a slick is a mirror, and all round it is dark
  const TURNS = `
const highp mat3 SPIN = mat3(-0.23041, 0.83294, -0.50311, 0.30744, 0.55285, 0.77449, 0.92325, 0.02378, -0.38346), SPUN = mat3(0.41039, 0.70332, -0.58045, -0.87543, 0.48210, -0.03479, 0.25536, 0.52242, 0.81355);      // (turns that never bring two sizes of noise into step)
`, SEA = `
// soft noise about 0, worked out, not read: it has no tile, and no grid shows however near one looks
float soft(vec3 x) {
  vec3 i = floor(x), f = x - i, u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0); float s = 0.0;
  for (int n = 0; n < 8; n++) { ivec3 c = ivec3(n & 1, (n >> 1) & 1, n >> 2); vec3 d = vec3(c), w = mix(1.0 - u, u, d); s += w.x * w.y * w.z * dot(cell(ivec3(i) + c) * 2.0 - 1.0, f - d); }
  return s * 1.6;
}
// which way the noise volume climbs at x (its coarse half, read smoothly: read as it is, a line bent by it would have corners)
vec3 climb(vec3 x) { x = x * 12.0 + 0.5; vec3 i = floor(x), f = x - i; return textureLod(tVol, (i + f * f * f * (f * (f * 6.0 - 15.0) + 10.0) - 0.5) / 12.0, 2.0).rgb - 0.5; }
// a line where x goes through 0: a hard edge below, a soft slope above; e: how much x changes in a pixel
float drawn(float x, float e) { return (x > 0.0 ? exp(-x) : exp(x * 7.0 / (1.0 + 7.0 * e))) / (1.0 + 0.6 * e); }
// glitter: a net of cells about a pixel and a half wide, each with a brightness of its own that comes and goes (about 1)
float glitter(vec3 x, float t) {
  vec3 i = floor(x), f = x - i; f = f * f * (3.0 - 2.0 * f); float s = 0.0;
  for (int n = 0; n < 8; n++) { ivec3 c = ivec3(n & 1, (n >> 1) & 1, n >> 2); vec3 w = mix(1.0 - f, f, vec3(c)), r = cell(ivec3(i) + c); float b = 0.5 + 0.5 * sin(r.x * 6.2832 + t * (0.7 + 1.3 * r.y)); s += w.x * w.y * w.z * b * b * b; }
  return s * 3.2;
}
// a light's shine from water that leans to n and is r2 rough (the mean square of its slopes): how bright, and how far from the mirror's own place (0 in it)
vec2 shine(vec3 n, vec3 to, vec3 v, float r2, float low) {
  vec3 h = normalize(to + v); float c = max(dot(n, h), 0.05), c2 = c * c, t = (1.0 - c2) / c2, f = 1.0 - max(dot(h, v), 0.0), f2 = f * f;
  return vec2(exp(-t / r2) / (3.14159 * r2 * c2 * c2) * (0.02 + 0.98 * f2 * f2 * f) * 0.25 / max(0.25, 0.35 * low), t / r2);
}
// what the face is like at p. wd: the wind's way; to: the way to the shore, its length how near that is; fl: the current;
// wide: a pixel's width; far: 1 from where the whole Earth is in view, and the patches run together. Out: how rough, and lean, which way the swell tilts it
float seaFace(vec3 p, vec3 wd, vec3 to, vec3 fl, float wide, float far, out vec3 lean) {
  // the eddies wind the water up: the place is carried back round a few large ones, then round small ones
  vec3 q = p; for (int i = 0; i <= SIZES; i++) q += cross(p, climb(SPIN * q * 6.3 + uTime * 0.0006) * SPIN) * 0.0170;
  vec3 q1 = q; for (int i = 0; i < SIZES; i++) q += cross(p, climb(SPUN * q * 23.7 - uTime * 0.0016) * SPUN) * 0.0030;
  // carried along by the currents: two turns that hand over to each other
  float ph = uTime * 0.05, f0 = fract(ph), f1 = fract(ph + 0.5), k = abs(f0 * 2.0 - 1.0); vec3 c0 = fl * f0 * 0.05, c1 = fl * f1 * 0.05;
  float big = mix(soft((q1 - c0) * SPIN * 13.0), soft((q1 - c1) * SPIN * 13.0), k), mid = mix(soft(SPUN * (q - c0) * 41.0), soft(SPUN * (q - c1) * 41.0), k), fine = soft(SPIN * q * 119.0);
  // the wind: broad patches of it, their edges frayed; none in the lee of the land
  float wl = log2(wide * 48.0), silk = ((textureLod(tVol, SPIN * q * 61.0, wl + 5.9).a - 0.5) * 0.9 + (textureLod(tVol, SPUN * q * 197.0 + uTime * 0.02, wl + 7.6).a - 0.5) * 0.7) * (0.35 + 0.65 * smoothstep(-0.25, 0.35, fine + big * 0.6));
  float along = dot(wd, to), lee = smoothstep(0.10, 0.55, -along), wind = smoothstep(-0.50, 0.55, big + mid * 0.45 + fine * 0.25 + silk * 0.35); wind = mix(wind, 0.36 + 0.46 * wind, far) * (1.0 - 0.60 * lee);
  // slicks: long threads of still water, drawn out and wound up
  float e1 = clamp(fwidth(mid) / 0.07, 0.0, 8.0), e2 = clamp(fwidth(fine) / 0.10, 0.0, 8.0);
  float slick = max(drawn((mid - 0.05) / 0.09, e1) * (1.0 - smoothstep(-0.45, 0.05, big)) * 0.8, drawn((fine + 0.08) / 0.12, e2) * 0.6 * smoothstep(-0.05, 0.40, mid)) * smoothstep(-0.45, 0.25, silk + fine * 0.3) * (1.0 - 0.5 * far);
  float r2 = mix(0.018, 0.046, wind) * (1.0 - 0.55 * slick) * (1.0 + 0.55 * silk * (1.0 - 0.4 * far));
  // the swell: three trains, each in groups, turning towards a shore; gone before a pixel is as wide as a third of a wave
  vec3 d0 = normalize(wd + to * 0.8), d1 = normalize(wd * 0.80 + cross(p, wd) * 0.60 + to * 0.8), d2 = normalize(wd * 0.92 - cross(p, wd) * 0.39 + to * 0.8);
  float b0 = 1.0 - smoothstep(0.10, 0.30, wide * 290.0), b1 = 1.0 - smoothstep(0.10, 0.30, wide * 640.0), b2 = 1.0 - smoothstep(0.10, 0.30, wide * 1500.0); lean = vec3(0.0);
  if (b0 > 0.0) {
    float g0 = textureLod(tVol, SPUN * p * 7.1, 1.0).a, g1 = textureLod(tVol, SPIN * p * 11.3, 1.0).a;
    lean += d0 * waves(SPIN * p * 41.0, SPIN * d0 * 44.0, -uTime * 1.1).y * 0.015 * b0 * smoothstep(0.50, 0.72, g0);
    lean += d1 * waves(SPUN * p * 88.0, SPUN * d1 * 45.0, -uTime * 1.6).y * 0.015 * b1 * smoothstep(0.48, 0.70, g1);
#if SIZES > 3
    lean += d2 * waves(SPIN * p * 215.0, SPIN * d2 * 43.0, -uTime * 2.4).y * 0.014 * b2 * (1.0 - smoothstep(0.36, 0.56, g0));
#endif
    lean *= (1.0 - 0.8 * lee) * (0.40 + 0.60 * wind);
  }
  return r2;
}
`;
  // ================= ground and sea: one mesh, one program, one layer of the picture =================
  // (the near ground, sets/near.js: the same program draws its mesh, disc 1, and cuts the coarse one out where that stands)
  const near = PAGE && !LG.SMALL && parseInt(THREE.REVISION, 10) > 150 ? NEAR.make(W) : null;      // (r128 cannot draw into two pictures at once)
  const surfPage = disc => mat('ground', {
    defines: Object.assign({ MEAN: (Math.log2(LG.F) - 7).toFixed(1), SIZES: LG.SMALL ? 3 : 4 }, near ? { NEAR: 1 } : {}),      // (gullies, streets and swells of so many sizes: a phone does without the finest)
    uniforms: Object.assign({ uComm: UM, uMoon: MOON, uDisc: { value: disc } }, near && near.u),
    vs: (near ? NEAR.VERT : '') + `
attribute float aH; varying vec3 vP, vV; varying float vH;
void main() {
  vec3 p = position; float h = aH;
#ifdef NEAR
  if (uDisc > 0.5) p = nearPoint(position.xy, h);
#endif
  vec4 w = modelMatrix * vec4(p * (1.0 + h), 1.0);
  vP = p; vH = h; vV = toEye(w.xyz);
  gl_Position = projectionMatrix * viewMatrix * w;
#ifdef NEAR
  if (uDisc > 0.5 && uNear.z < 0.5) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
#endif
}`,
    fs: (near ? NEAR.FRAG : '') + `
uniform samplerCube tCol, tDat, tSky, tFlow, tComm; uniform float uComm; uniform vec3 uMoon; varying vec3 vP, vV; varying float vH;
const mat3 TURN = mat3(0.36, 0.48, -0.8, -0.8, 0.6, 0.0, 0.48, 0.64, 0.6);
float cover(vec3 q) { return cloudy(textureCube(tSky, q).b, q); }
// three numbers of a cell's own, 0 to 1
vec3 cell(ivec3 c) { uvec3 v = uvec3(c) * 1664525u + 1013904223u; v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y; v ^= v >> 16u; v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y; return vec3(v >> 16u) / 65535.0; }
// waves across a direction (k, its length how close they stand), each cell's with a start of its own: their crests run on,
// fork and end, as gullies down a flank do, and swells on the sea. Their height and how it changes along k, 1 at most
vec2 waves(vec3 x, vec3 k, float run) {
  vec3 i = floor(x), f = x - i, u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0); vec2 s = vec2(0.0);
  for (int n = 0; n < 8; n++) {
    ivec3 c = ivec3(n & 1, (n >> 1) & 1, n >> 2); vec3 d = vec3(c), w = mix(1.0 - u, u, d);
    float a = dot(f - d, k) + cell(ivec3(i) + c).x * 6.2832 + run; s += w.x * w.y * w.z * vec2(cos(a), -sin(a));
  }
  return s;
}
${TURNS}${SEA}// a place on one of six flat sides, -1 to 1 across it (the lights' streets and the ice's plates are laid out there)
vec2 flat6(vec3 p, int f) { vec2 q = f < 2 ? p.zy / abs(p.x) : f < 4 ? p.xz / abs(p.y) : p.xy / abs(p.z); return atan(q) * 1.27324; }
// one size of a country's lights: knots, a few of them bright, and the lit roads from knot to knot. x: the place in cells,
// J: how it changes from pixel to pixel (so a lamp is a round point and a road a thin line from wherever they are seen),
// share: how many are lit. The roads' light and the lamps'
vec2 streets(vec2 x, mat2 J, int seed, float share) {
  ivec2 i = ivec2(floor(x)); vec2 f = fract(x), P[9]; float h[9]; vec2 l = vec2(0.0); mat2 K = inverse(J);
  for (int n = 0; n < 9; n++) { ivec2 c = ivec2(n % 3 - 1, n / 3 - 1); vec3 r = cell(ivec3(i + c, seed)); P[n] = K * (vec2(c) + 0.12 + 0.76 * r.xy - f); h[n] = r.z; float d = dot(P[n], P[n]); l.y += step(r.z, share) * (0.10 + 2.2 * pow(fract(r.z * 57.0), 5.0)) * (exp(-d * 0.9) + 0.10 * exp(-d * 0.10)); }
  for (int n = 0; n < 8; n++) {
    int a = n < 4 ? 4 : n < 6 ? 1 : 7, b = n < 4 ? n * 2 + 1 : (n & 1) == 0 ? 3 : 5; float r = fract((h[a] + h[b]) * 41.0);
    vec2 q = P[b] - P[a]; float d = length(P[a] - q * clamp(dot(P[a], q) / dot(q, q), 0.0, 1.0));
    l.x += step(r, share * 0.8) * step(max(h[a], h[b]), share * 1.3) * exp(-d * d * 0.8) * (0.4 + 0.6 * fract(r * 77.0));
  }
  return l;
}
// the ice's plates, the cells round points strewn over a flat side: how far to a plate's edge, the edge's own number, the plate's
vec3 plates(vec2 x, int seed) {
  ivec2 i = ivec2(floor(x)); vec2 f = fract(x), A = vec2(0.0), B = vec2(0.0); float a = 9.0, b = 9.0, ha = 0.0, hb = 0.0;
  for (int n = 0; n < 9; n++) { ivec2 c = ivec2(n % 3 - 1, n / 3 - 1); vec3 r = cell(ivec3(i + c, seed)); vec2 q = vec2(c) + 0.08 + 0.84 * r.xy - f; float d = dot(q, q); if (d < a) { b = a; B = A; hb = ha; a = d; A = q; ha = r.z; } else if (d < b) { b = d; B = q; hb = r.z; } }
  return vec3((b - a) / (2.0 * max(length(A - B), 1e-3)), fract((ha + hb) * 57.0), ha);
}
int sideOf(vec3 p) { vec3 a = abs(p); return a.x > a.y && a.x > a.z ? (p.x < 0.0 ? 1 : 0) : a.y > a.z ? (p.y < 0.0 ? 3 : 2) : p.z < 0.0 ? 5 : 4; }
void main() {
  vec3 p = normalize(vP), v = normalize(vV), up = p * (1.0 + vH);
  vec3 e = normalize(vec3(p.z, 0.0, -p.x) + vec3(1e-5, 0.0, 0.0)), nn = cross(p, e);
  vec4 d = textureCube(tDat, p), s = textureCube(tSky, p);
  vec2 g = (d.rg * 255.0 - 128.0) / 127.0 * 1.6;
  float coast = (d.b * 255.0 - 128.0) / 127.0;                      // the way to the water's edge: + over water, 1 = 1.6 degrees
  float mu = dot(p, uSun), vz = max(dot(p, v), 0.0), dist = length(vV), slope = min(length(g), 1.0);
  vec3 px3 = dFdx(p), py3 = dFdy(p), ux = dFdx(up), uy = dFdy(up); float wide = max(length(px3), length(py3));      // (a pixel's width there; at the rim of a mountain two neighbours lie far apart, and mean nothing)
  { float cap = min(1.0, 0.02 * dist / wide); px3 *= cap; py3 *= cap; ux *= cap; uy *= cap; wide *= cap; }
#ifdef NEAR
  if (uDisc < 0.5 && uNear.z > 0.5) { vec3 q = uN0 * p; if (q.z > 0.0 && dot(q.xy, q.xy) < NEAR_CUT) discard; }
#endif
  // (the noise is asked at the raised ground, not at the sphere under it, or it would run down every steep face in streaks)
  vec4 n1 = texture(tVol, p * 9.0), n2 = texture(tVol, up * 31.0);
  float near = 1.0 - smoothstep(0.25, 1.3, dist), close = 1.0 - smoothstep(0.15, 0.75, dist), stepped = steps();
  // near by the map's own detail runs out (a texel is 0.0008 wide): finer noise takes over, each octave gone before a pixel
  // is as wide as it is (its mips say so); each is turned and gently bent, or the noise's own tiles would show side by side
  vec4 n3 = texture(tVol, up * 113.0 + n1.rgb * 0.3), n4 = vec4(0.5), n5 = vec4(0.5); vec3 off = vec3(0.0);
  if (close > 0.0) {
    n4 = textureGrad(tVol, TURN * up * 419.0 + n1.rgb * 0.8, TURN * ux * 419.0, TURN * uy * 419.0); n5 = textureGrad(tVol, up * TURN * 1613.0 + n2.rgb * 0.5, ux * TURN * 1613.0, uy * TURN * 1613.0);
    off = ((n3.rgb - 0.5) * 0.0020 + (n4.rgb - 0.5) * 0.0008) * close;                      // (ragged edges: woods, snow)
    // the shore: the map's straight pieces rounded off, then ragged, finer and finer
    vec3 ex = e * 0.0007, ny = nn * 0.0007; float c4 = (textureLod(tDat, p + ex + ny, 0.0).b + textureLod(tDat, p + ex - ny, 0.0).b + textureLod(tDat, p - ex + ny, 0.0).b + textureLod(tDat, p - ex - ny, 0.0).b) * 0.25;
    coast = mix(coast, (c4 * 255.0 - 128.0) / 127.0, close) + ((n3.a - 0.5) * 0.030 + ((n4.a - 0.5) * 0.020 + (n5.a - 0.5) * 0.008) * smoothstep(0.35, 0.62, n2.a + slope * 0.4)) * close;      // (some of it beaches, some rock)
  }
  vec3 raw = textureGrad(tCol, p + off, px3, py3).rgb, broad = textureLod(tCol, p + off, max(1.6, log2(wide / 0.0008))).rgb; raw = mix(raw, broad, close * 0.40); raw *= raw;
  // the land as finely as it was measured, where it is here (real: how much of it): its own colour, fall, shore and lights, the
  // edges of its texels broken by the finest noise; what is made up below gives way to it
  float real = 0.0, made = close, hot = 0.0; vec3 rawC = raw, tint = broad; vec2 lit = vec2(1.0);
#ifdef NEAR
  if (uNear.w > 0.0) {
    vec3 nc; vec4 nd; real = nearAt(normalize(p + ((n4.rgb - 0.5) * 0.00022 + (n5.rgb - 0.5) * 0.00030) * close), nc, nd, lit) * uNear.w; made = close * (1.0 - real); lit = mix(vec2(1.0), vec2(0.26, 0.10) + lit * vec2(0.74, 0.90), real);
    raw = mix(raw, nc * nc, real); broad = mix(broad, nc, real); g = mix(g, nd.rg, real); slope = min(length(g), 1.0); s.r = mix(s.r, min(nd.a / 0.7, 1.0), real); hot = clamp((nd.a - 0.7) / 0.3, 0.0, 1.0) * real;
    float way = sign(nd.b) * max(sign(nd.b) * coast, 0.0735); coast = mix(coast, mix(nd.b * 0.0735 + (n5.a - 0.5) * 0.006 * close, way, smoothstep(0.75, 0.98, abs(nd.b))), real);
  }
#endif
  float px = fwidth(clamp(coast, -0.06, 0.06)) + 1e-4, sea = smoothstep(-1.0 * px, 1.0 * px, coast);

  // the clouds' shadow, cast along the sun's rays from their height (where they have opened for a near viewer, none falls in from beside)
  vec3 cs = normalize(p + (uSun - p * mu) * (0.0105 / max(mu, 0.16)));
  float shade = cover(cloudAt(cs)); shade = 1.0 - 0.62 * smoothstep(0.08, 0.85, shade) * smoothstep(0.0, 0.12, mu) * (1.0 - opened(cloudAt(p)));

  // the towns: roads and lamps as the measured light of the night says how much of them there is; near by they come out one
  // size after another, the great roads between towns first, a town's own streets last. By day the same net is the town
  float li = s.r * s.r, mass = textureLod(tSky, p, 3.0).r, v1 = 1.0 - smoothstep(0.10, 0.26, wide * 255.0), ashore = 1.0 - smoothstep(0.0, 0.02, coast), road = 0.0, lamp = 0.0;
  if (v1 * ashore > 0.0 && s.r + mass > 0.015) {
    int sd = sideOf(p); vec2 x = flat6(p, sd); mat2 J = mat2(flat6(p + px3, sd) - x, flat6(p + py3, sd) - x); x += sin(x.yx * 610.0) * 0.0004; float N = 200.0;
    for (int o = 0; o < SIZES; o++) {
      float see = 1.0 - smoothstep(0.16, 0.40, wide * N * 1.27); if (see <= 0.0) break;
      vec2 l = streets(x * N, J * N, sd + 7 * o, o == 0 ? smoothstep(0.0, 0.20, s.r + mass * 0.4) * 0.8 : o == 1 ? smoothstep(0.03, 0.50, s.r + mass * 0.15) : smoothstep(0.08, 0.75, s.r)) * see * ashore;
      road += l.x * (o == 0 ? 0.30 : o == 1 ? 0.16 : 0.06); lamp += l.y; N *= 2.9;
    }
  }
  vec3 sun = sunLight(mu), sky = skyLight(mu), c;
  // ---- the land
  float lum = dot(raw, vec3(0.3, 0.6, 0.1)), tone = mix(lum, dot(tint * tint, vec3(0.3, 0.6, 0.1)), real), white = smoothstep(0.48, 0.80, broad.b);
  if (real > 0.0) { float chalk = white * real * (1.0 - smoothstep(0.50, 0.62, abs(p.y))) * (1.0 - smoothstep(0.0045, 0.0080, vH)); raw *= mix(vec3(1.0), vec3(0.80, 0.69, 0.53), chalk); white *= 1.0 - chalk; }      // (low in the hot lands what is that pale is chalk or salt, not snow)
  { float k = 1.0 - (0.34 + 0.10 * real) * smoothstep(0.09, 0.24, tone) * smoothstep(0.10, 0.70, mu); raw *= k; rawC *= k; }                      // (a desert at noon keeps its shape, and so does snow)
  // the wind, over sea and snow: patches it works on and slicks it leaves alone, drawn out along it in streaks
  float wa = 0.6 + (texture(tVol, p * 1.7).a - 0.5) * 2.8, streak = 0.0; vec3 wd = e * cos(wa) + nn * sin(wa);
  if (near > 0.0) { float wl = log2(wide * 48.0) + 6.2; vec3 dw = wd * uTime * 0.004 * sea; for (int i = -3; i < 4; i++) streak += textureLod(tVol, p * 74.0 + wd * (float(i) * 0.034) - dw, wl).a; streak = (streak / 7.0 - 0.5) * 2.6 * near; }
  vec3 alb = raw * (1.0 + ((n1.a - 0.5) * 0.16 + (n2.a - 0.5) * (0.30 * near - 0.18 * close)) * (1.0 - 0.8 * real)), dn = (n2.rgb - 0.5) * 0.4 * near * (0.10 + slope) * (1.0 - real);
  if (made > 0.001 && sea < 1.0) {
    // gullies: three sizes, the smaller running down into the larger, as steep as the flank they cut
    vec2 gs = (textureLod(tDat, p, 1.7).rg * 255.0 - 128.0) / 127.0 * 1.6, G = gs; g = mix(g, gs, made * 0.4); float rise = 0.0, wear = smoothstep(0.03, 0.40, length(gs)), f = 170.0, amp = 0.58;      // (the fall of the land as a whole says which way they run)
    for (int o = 0; o < SIZES; o++) {
      vec2 a = vec2(-G.y, G.x) / max(length(G), 1e-3), w = waves(up * f, (e * a.x + nn * a.y) * 7.0, 0.0); w /= length(w) + 0.12;      // (sharp crests, straight flanks)
      w *= 1.0 - smoothstep(0.14, 0.40, wide * f); G += a * w.y / sqrt(w.y * w.y + 0.06) * amp * wear * (0.30 + 0.9 * slope); rise += w.x * amp; f *= 2.2; amp *= 0.56;
    }
    float steep = length(G); g += (G - gs) * made; alb = mix(alb, vec3(dot(alb, vec3(0.3, 0.6, 0.1))), 0.18 * made);
    // what grows and lies there, quietly: woods a soft dark grain, dry ground gravel and sand
    float fine1 = (n3.a - 0.5) * 0.28 + (n4.a - 0.5) * 0.36 + (n5.a - 0.5) * 0.40;
    alb *= 1.0 + made * (fine1 * (0.40 - 0.15 * wear) + rise * wear * 0.16);
    // farmland is a mosaic, too fine and too pale to be more than a texture
    vec3 q1 = TURN * up * 2300.0 + (n4.rgb - 0.5) * 0.9, q2 = up * TURN * 6100.0; float farm = smoothstep(0.03, 0.05, lum) * (1.0 - smoothstep(0.13, 0.22, lum)) * (1.0 - smoothstep(0.08, 0.35, slope)) * (1.0 - white) * made;
    alb *= 1.0 + farm * vec3(0.17, 0.16, 0.13) * ((cell(ivec3(floor(q1))).x - 0.5) * (1.0 - smoothstep(0.15, 0.5, wide * 2300.0)) + (cell(ivec3(floor(q2))).x - 0.5) * 0.7 * (1.0 - smoothstep(0.15, 0.5, wide * 6100.0)));
    // bare rock where it is steep, and snow over it: on ledges and crests, never on a wall, its lower edge broken
    float frost = smoothstep(0.62, 0.85, broad.b / (broad.r + 0.01)) * smoothstep(0.34, 0.50, broad.b);      // (the map's own snow, thinned by its blur: ground again)
    vec3 rock = vec3(0.115, 0.102, 0.092) * (0.90 + 0.7 * fine1 + 0.14 * rise);
    float bare = smoothstep(0.75, 1.75, length(vec2(slope, steep * 0.75)) + fine1 * 0.8 + white * 0.5), lies = smoothstep(-0.16, 0.22, white - 0.42 + rise * 0.34 * wear + fine1 * 0.30 - 0.30 * smoothstep(0.8, 1.9, steep)) * smoothstep(0.02, 0.20, white);
    alb = mix(alb, mix(alb, rock, max(bare * 0.7, max(frost, smoothstep(0.0, 0.25, white)))), made); alb = mix(alb, vec3(0.42, 0.455, 0.51) * mix(1.4, 1.0, smoothstep(0.10, 0.70, mu)) * (0.94 + 0.2 * fine1), lies * made);
    // an ice sheet is swept by one wind: long low drifts and hollows, and bare blue ice where it blows hardest
    float sheet = white * lies * (1.0 - smoothstep(0.10, 0.40, slope)) * made; alb *= mix(vec3(1.0), mix(vec3(0.74, 0.85, 0.96), vec3(1.06), smoothstep(-0.55, 0.25, streak + (n1.a - 0.5) * 1.2)), sheet);
    dn += cross(p, wd) * (streak * 0.10 + (n4.a - 0.5) * 0.10) * sheet;
    dn += ((n3.rgb - 0.5) * 0.22 * (0.14 + slope) + (n4.rgb - 0.5) * 0.18 * (0.14 + slope) + (n5.rgb - 0.5) * 0.14 * (0.14 + slope)) * made;
  }
  // a town by day: a pale stain without an edge, near by a broken grain of roofs and streets, parks left out
  if (real > 0.0) {
    // the measured ground: snow as bright as the light allows and no brighter, bare rock where it is steep, and a faint grain
    // finer than the finest texel: gravel, woods, the smallest gullies down a flank
    float fine2 = (n4.a - 0.5) * 0.30 + (n5.a - 0.5) * 0.70, steep = smoothstep(0.55, 1.6, length(g) + fine2 * 0.9);
    alb = mix(alb, vec3(lum), 0.34 * real * (1.0 - white) * smoothstep(0.35, 0.75, 1.0 - alb.b / (alb.r + 1e-3)) * (1.0 - smoothstep(0.07, 0.16, lum)));      // (dark heath and scree, in the light of snow beside them, would glow like rust)
    vec3 r = alb * mix(1.0, 0.62 * mix(1.35, 1.0, smoothstep(0.10, 0.70, mu)), white); r = mix(r, vec3(0.115, 0.104, 0.096) * (0.9 + 0.8 * fine2), steep * mix(0.12, 0.70, white) * (1.0 - white * (1.0 - smoothstep(0.0010, 0.0030, vH))));      // (a shelf of ice breaks off white)
    // (farmland is a mosaic finer than the map: felt, not seen)
    vec3 q1 = TURN * up * 2300.0 + (n4.rgb - 0.5) * 0.9, q2 = up * TURN * 6100.0; float farm = smoothstep(0.03, 0.05, lum) * (1.0 - smoothstep(0.13, 0.22, lum)) * (1.0 - smoothstep(0.06, 0.28, slope)) * (1.0 - white) * close;
    r *= 1.0 + farm * vec3(0.13, 0.12, 0.10) * ((cell(ivec3(floor(q1))).x - 0.5) * (1.0 - smoothstep(0.15, 0.5, wide * 2300.0)) + (cell(ivec3(floor(q2))).x - 0.5) * (1.0 - smoothstep(0.15, 0.5, wide * 6100.0)));
    // (and the finest of all, from the nearest place there is: woods against fields, stones against sand)
    float n6 = (texture(tVol, up * 4700.0).a - 0.5) * (1.0 - smoothstep(0.35, 0.9, wide * 4700.0));
    alb = mix(alb, r * (1.0 + (fine2 * 0.55 + n6 * 0.62 * (1.0 - 0.6 * white)) * close), real); dn += ((n4.rgb - 0.5) * 0.20 + (n5.rgb - 0.5) * 0.34) * close * real * (0.06 + slope);
  }
  float town = (1.0 - 0.75 * real) * smoothstep(0.32, 1.10, s.r + ((n3.a - 0.5) * 0.7 + (n4.a - 0.5) * 0.9 + (n5.a - 0.5) * 0.4) * (close - 0.7 * real * close)) * (1.0 - 0.7 * smoothstep(0.15, 0.6, slope));
  vec3 q3 = TURN * up * 5200.0; float roofs = (cell(ivec3(floor(q3))).x - 0.5) * (1.0 - smoothstep(0.15, 0.5, wide * 5200.0)) + (n5.a - 0.5) * 0.6;
  alb = mix(alb, vec3(0.094, 0.091, 0.086) * (1.0 + 0.8 * roofs * close + min(road, 0.4) * 0.9 + min(lamp, 1.0) * 0.3), town * 0.60);
  // stepped back (world_dim): slate, its relief kept and drawn a little deeper, its colours nearly gone
  alb = mix(alb, vec3(0.050, 0.064, 0.090) * (0.55 + 1.5 * sqrt(dot(alb, vec3(0.3, 0.6, 0.1)))), stepped);
  vec3 n = normalize(p - (e * g.x + nn * g.y) * (1.25 - 0.15 * real + 1.3 * stepped) + dn);
  float nl = max(mix(dot(n, uSun), 0.08 + 0.92 * dot(n, uSun), close * smoothstep(0.0, 0.2, mu)), 0.0), night = 1.0 - smoothstep(-0.10, 0.06, mu);
  // the night is never quite black: a moon stands over the dark side
  vec3 ml = vec3(0.078, 0.128, 0.205) * night;
  // (a slope that looks away from a low sun is in its own shade, softly)
  float lit0 = 0.5 + 0.5 * dot(n, uMoon); vec3 land = alb * (sun * nl * shade * lit.x + sky * (0.75 + 0.25 * dot(n, p)) * lit.y) + mix(alb, vec3(dot(alb, vec3(0.3, 0.6, 0.1))), 0.6) * ml * (0.10 + lit0 * lit0 * lit0) * (1.0 + 5.5 * near * (1.0 - stepped));      // (near by the eye gets used to the dark: hills and coasts show)
  raw = rawC;

  // ---- the sea
  float shoal = clamp(1.0 - s.g * 4.0, 0.0, 1.0);      // (the sea's tone: src/data/bake_sky.py; the shallows' own colour is in tCol)
  float cold = smoothstep(0.74, 0.81, abs(p.y));      // (only there is a white shoal ice: elsewhere it is a coral bank, or a river's mud)
  if (close * shoal * cold > 0.0 && raw.r > 0.12) {
    // near by the plates of the pack break into smaller ones, their edges hairs of thin grey ice, some of them open
    int sd = sideOf(p); vec2 x = flat6(p, sd) + (n3.rg - 0.5) * 0.0010; vec3 a = plates(x * 300.0, 31), b = plates(x * 930.0, 47); float wa = wide * 382.0, wb = wide * 1184.0, torn = smoothstep(0.40, 0.62, n2.a + (n1.a - 0.5) * 0.6);
    float ka = (1.0 - smoothstep(0.0, 0.012 + 0.05 * pow(a.y, 6.0) + wa, a.x)) * mix(0.40, 1.0, smoothstep(0.30, 0.60, a.y)) * (1.0 - smoothstep(0.06, 0.22, wa)), kb = (1.0 - smoothstep(0.0, 0.02 + wb, b.x)) * mix(0.35, 1.0, smoothstep(0.35, 0.80, b.y)) * (1.0 - smoothstep(0.06, 0.22, wb));
    raw *= 1.0 + (((a.z - 0.5) * 0.22 + (b.z - 0.5) * 0.10 * (1.0 - smoothstep(0.10, 0.40, wb)) + (n4.a - 0.5) * 0.16 + streak * 0.08) - (ka * (0.16 + 0.40 * torn) + kb * 0.34 * torn)) * close;
  }
  float ice = shoal * cold * smoothstep(0.14, 0.32, raw.r), wet = 1.0 - ice;
  // (a bank, or a river's mud, reaches to the shore itself: right at it the map is half land, so its colour is fetched from a little way out)
  vec3 bed = raw; float edge = close * (1.0 - smoothstep(0.02, 0.09, coast)), silt = 0.5;
  if (edge * wet > 0.0) {
    vec4 at = vec4(raw, 1.0) * 0.004; float of = 0.0; for (int i = 0; i < 4; i++) { vec3 o = p + (e * float((i & 1) * 2 - 1) + nn * float((i & 2) - 1)) * 0.0013, k = textureLod(tCol, o, 1.0).rgb; float w = clamp(1.0 - textureLod(tSky, o, 0.0).g * 4.0, 0.0, 1.0); at += vec4(k * k, 1.0) * w; of += w * w; }
    bed = mix(raw, at.rgb / at.w, edge); shoal = mix(shoal, max(shoal, of / at.w), edge * wet);
  }
  // its own colour: nearly black blue over the deep, a little greener and lighter over the shelves, the banks' own milk and
  // turquoise; it changes slowly, over hundreds of miles, and shows no wave
  float slow = texture(tVol, SPIN * p * 2.3).a + texture(tVol, SPUN * p * 5.9).a - 1.0, shelf = 1.0 - smoothstep(0.27, 0.52, mix(s.g, textureLod(tSky, p, 3.0).g, 0.5));
  vec3 water = mix(vec3(0.0024, 0.0088, 0.0215), vec3(0.0044, 0.0205, 0.0300), shelf) * (1.0 + 0.30 * slow) * mix(0.72, 0.62, smoothstep(0.5, 1.6, dist));
  if (near * max(shelf, shoal) > 0.0) {      // what the coast's waters carry: a little milk, drawn out along the shore in threads
    vec3 q = p + cross(p, climb(SPIN * p * 17.0) * SPIN) * 0.0060; q += cross(p, climb(SPUN * q * 45.0) * SPUN) * 0.0022;
    silt = mix(0.5, smoothstep(0.34, 0.72, textureLod(tVol, SPIN * q * 31.0 + uTime * 0.0010, log2(wide * 48.0) + 5.0).a), near); water += vec3(0.0085, 0.0170, 0.0125) * silt * exp(-max(coast, 0.0) * 7.0) * shelf * near;
  }
  water = mix(water, bed * (0.92 + 0.35 * slow * wet), shoal * mix((0.90 - 0.30 * close) * (0.85 + 0.30 * silt), 1.0, ice));
  water = mix(water, water * vec3(0.16, 0.20, 0.26) + vec3(0.0006, 0.0016, 0.0040), stepped);
  // (a lake is as dark as the deep sea: much land lies round about it)
  float open = smoothstep(-0.16, -0.02, (textureLod(tDat, p, MEAN).b * 255.0 - 128.0) / 127.0); water = mix(vec3(0.0026, 0.0088, 0.0180) * (1.0 + 0.30 * slow), water, max(open, ice));
  // the sky in it: deep blue overhead, pale near the horizon, dulled by the waves
  float fz = max(1.0 - vz, 0.0), fr = 0.02 + 0.98 * pow(fz, 2.9) / 3.0; vec3 seaC = water * (sun * max(mu, 0.0) * shade * 1.15 + sky * 1.4 + ml * 0.9) + sky * fr * mix(vec3(0.24, 0.44, 0.90), vec3(0.95, 1.05, 1.10), fz * fz) * 0.55 * wet * (1.0 - 0.72 * stepped);
  // the lights that shine back from it: the sun, and by night faintly the moon
  float low = max(mu, 0.0) + vz, some = max(shine(p, uSun, v, 0.09, low).x * smoothstep(-0.02, 0.10, mu), shine(p, uMoon, v, 0.12, low).x * night);
  if (sea * wet > 0.0 && some > 0.0004) {
    vec3 cur = textureCube(tFlow, p).rgb * 2.0 - 1.0, lean; float far0 = (textureLod(tDat, p + e * 0.004, 2.0).b - textureLod(tDat, p - e * 0.004, 2.0).b), far1 = (textureLod(tDat, p + nn * 0.004, 2.0).b - textureLod(tDat, p - nn * 0.004, 2.0).b);
    vec3 to = -(e * far0 + nn * far1); to *= (1.0 - smoothstep(0.02, 0.40, coast)) / max(length(to), 0.02);
    float r2 = seaFace(p, wd, to, e * cur.x + nn * cur.y, wide, smoothstep(0.3, 1.3, dist), lean); vec3 sn = normalize(p + lean);
    // (seen whole, the glint has no round edge: broad patches of wind spread it wide and dim, calms between them hold it small and bright)
    float afar = smoothstep(0.35, 1.4, dist); r2 *= mix(1.0, mix(0.62, 1.7, smoothstep(-0.34, 0.34, texture(tVol, SPIN * p * 2.7 + uTime * 0.0022).a + texture(tVol, SPUN * p * 6.7 - uTime * 0.0044).a - 1.0)), afar);
    vec2 a = shine(sn, uSun, v, r2, low), b = shine(sn, uMoon, v, r2 + 0.03, low);
    float l = -log2(wide * 1.1), l0 = floor(l), gl = mix(glitter(SPIN * p * exp2(l0), uTime * 1.7), glitter(SPUN * p * exp2(l0 + 1.0), uTime * 1.7), l - l0); gl = mix(1.0, gl, clamp(0.04 + 0.04 * a.y, 0.0, 0.10 + 0.06 * near));
    // (seen whole, the Earth's glint is a silver sheen with one small bright heart, not a lamp: weaker, and falling off all the way)
    float sheen = mix(0.88, 0.16 + 0.36 * exp(-1.6 * a.y), afar);
    seaC += (sun * mix(vec3(1.0, 0.95, 0.85), vec3(0.93, 0.96, 0.97), afar) * a.x / (1.0 + 2.0 * a.x) * sheen * gl * shade * 2.4 * smoothstep(-0.02, 0.10, mu) + ml * b.x * 2.0 * mix(1.0, 0.6, afar)) * wet * (1.0 - 0.88 * stepped);
  }
  // a harbour town's light on the water before it
  if (night * wet > 0.0) { float by = textureLod(tSky, p, 4.5).r; seaC += vec3(1.0, 0.50, 0.19) * by * by * 0.060 * night * close; }
  // the surf: on an open shore a white hair along the water's edge, in pieces, and further out now and then a second one that comes in
  if (close * open * wet > 0.0 && coast < 0.03) {
    float x = coast / max(px * 1.1, 0.0025), y = fract(n3.a * 5.0 - uTime * 0.09), rough = smoothstep(0.42, 0.62, n3.a * 0.5 + n4.a * 0.5);      // (x: how many hairs' breadths out)
    float foam = rough * (exp(-x * x * 0.8) * (0.6 + 0.4 * sin(uTime * 0.8 + n4.a * 30.0)) + 0.35 * exp(-(x - 3.0 * (1.0 - y)) * (x - 3.0 * (1.0 - y)) * 2.0) * y * (1.0 - y) * 4.0 * smoothstep(0.50, 0.60, n4.a));
    seaC = mix(seaC, vec3(0.42, 0.46, 0.48) * (sun * max(mu, 0.0) * shade + sky), foam * 0.30 * close);
  }
  seaC *= 0.976 + 0.048 * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));      // (so dark and so smooth, it would show the screen's own steps)
  c = mix(land, seaC, sea);

  // ---- the night: cities, seen through the clouds as a glow
  if (night > 0.0 && s.r + mass > 0.01) {
    // from far off a town is a web of light with dark gaps; nearer, the glow over it sinks and its roads and lamps come out,
    // white-gold in the heart of a large one, rust in its outskirts
    float web = 0.50 + 0.62 * (1.0 - smoothstep(0.0, 0.16, abs(n2.a - 0.5))), glow = li * web * min(1.0, 0.35 + vz), heart = mass * mass; glow = glow / (1.0 + 0.8 * glow);
    vec3 far1 = mix(vec3(1.0, 0.47, 0.15), vec3(1.0, 0.68, 0.34), smoothstep(0.10, 0.60, glow)) * glow * 1.35, soft = vec3(1.0, 0.42, 0.13) * (li * 0.09 + heart * 0.06);
    vec3 lamps = (mix(vec3(1.0, 0.46, 0.15), vec3(1.0, 0.74, 0.44), heart) * road + mix(vec3(1.0, 0.54, 0.20), vec3(1.0, 0.88, 0.68), heart) * lamp) * (0.10 + li * (0.55 + 2.3 * heart));
    vec3 made1 = mix(far1, soft, v1) + lamps;
    // (where the lights are measured finely they are the picture: rust in the villages, gold in the towns, white in a city's
    // heart; the streets and lamps only break them up from close by)
    if (real > 0.0) { vec3 m = mix(vec3(1.0, 0.40, 0.11), vec3(1.0, 0.60, 0.25), smoothstep(0.04, 0.70, li)); m = mix(m, vec3(1.0, 0.86, 0.64), hot) * (li * (0.16 + 0.44 * li) + 1.9 * hot * sqrt(hot)) * mix(1.0, 0.50 + 1.1 * min(road, 0.5) + 0.45 * min(lamp, 1.5) + (n5.a - 0.5) * 0.8, v1 * 0.8); made1 = mix(made1, m + soft * 0.5, real); }
    c += made1 * night * (1.0 - 0.75 * smoothstep(0.1, 0.8, cloudy(textureLod(tSky, cloudAt(p), max(log2(wide / 0.0008), 0.0)).b, cloudAt(p))));
  }
  c = dimmed(haze(c, p, v, mu, vH));
  // the communities (world_wcomm): the ground's own light and shade in their colours; by night a faint light of their own,
  // laid over the relief from the north-west as on a printed map
  if (uComm > 0.003) {
    vec3 w = textureCube(tComm, p).rgb; float m = max(w.r, max(w.g, w.b)); w = mix(vec3(dot(w, vec3(0.33))), w, 0.80) / max(m, 0.03);
    float l = dot(c, vec3(0.30, 0.55, 0.15)), rel = clamp(dot(n, p * 0.60 + nn * 0.52 - e * 0.60) * 1.6, 0.0, 1.8);
    c = mix(c, w * (l * 1.35 + 0.075 * rel * rel * (0.35 + 1.6 * sqrt(dot(raw, vec3(0.3, 0.6, 0.1))))), smoothstep(0.02, 0.80, m) * uComm * 0.55 * (1.0 - 0.85 * sea));
  }
  gl_FragColor = vec4(finish(c), uA);
}` });
  // In a headset the graphics chip draws the globe twice, 90 times a second, and what it minds is work a pixel (measured on a
  // Quest 3): the light and the air are worked out at the mesh's points, land and sea read only what they need, by night
  // nothing of the day's, and no loop stands anywhere in a program, taken or not (the clouds' cost 14 ms a frame untaken)
  const surfLean = () => mat('ground', {
    uniforms: { uComm: UM, uMoon: MOON },
    vs: LG.LIGHT_AT + `
attribute float aH; varying highp vec3 vP, vV; varying vec3 vSu, vSk; varying vec4 vHz;
void main() {
  vec4 w = modelMatrix * vec4(position * (1.0 + aH), 1.0);
  vP = position * (1.0 + aH); vV = toEye(w.xyz); float mu = dot(position, uSun), d = length(vV);      // (the raised place: the noise asked there does not run down the slopes)
  vSu = sunLight(mu); vSk = skyLight(mu); vHz = air(position, vV / d, mu, aH);
  gl_Position = projectionMatrix * viewMatrix * w;
}`,
    fs: `
uniform samplerCube tCol, tDat, tSky, tComm; uniform float uComm; uniform vec3 uMoon; varying highp vec3 vP, vV;
precision mediump float;
varying vec3 vSu, vSk; varying vec4 vHz;
${TURNS}void main() {
  highp vec3 p = vP, hv = normalize(vV); vec3 v = hv, P = p, S = uSun;
  vec3 e = normalize(vec3(p.z, 0.0, -p.x) + vec3(1e-4, 0.0, 0.0)), nn = cross(P, e);
  vec4 d = textureCube(tDat, p), s = textureCube(tSky, p); vec3 raw = textureCube(tCol, p).rgb;
  vec2 g = (d.rg * 255.0 - 128.0) * (1.6 / 127.0); float coast = (d.b * 255.0 - 128.0) / 127.0;
  highp float hmu = dot(p, uSun); float mu = hmu, slope = min(length(g), 1.0), px = fwidth(coast) + 1e-3, sea = smoothstep(-px, px, coast), stepped = steps();
  highp vec3 dp = fwidth(p); float lod = log2(max(max(dp.x, dp.y), dp.z) * 48.0), night = 1.0 - smoothstep(-0.10, 0.06, mu);
  raw *= raw; raw *= 1.0 - 0.34 * clamp(dot(raw, vec3(2.0, 4.0, 0.7)) - 0.6, 0.0, 1.0) * clamp(mu * 1.7 - 0.15, 0.0, 1.0);      // (a desert at noon keeps its shape)
  vec4 n2 = textureLod(tVol, p * 31.0, lod + 4.95); vec3 ml = vec3(0.078, 0.128, 0.205) * night;      // (the moon over the dark side)
  float shade = 1.0;
  if (mu > 0.0) { highp vec3 cs = cloudAt(p + (uSun - p * hmu) * (0.0105 / max(hmu, 0.16))); shade = 1.0 - 0.62 * smoothstep(0.08, 0.85, cloudy(textureCubeLodEXT(tSky, cs, max(lod + 5.0, 0.0)).b, cs)) * smoothstep(0.0, 0.12, mu); }
  vec3 land = vec3(0.0), seaC = vec3(0.0), n = P;
  if (sea < 1.0) {
    vec3 alb = mix(raw * (1.0 + (n2.a - 0.5) * 0.35), vec3(0.094, 0.091, 0.086), clamp(s.r * 0.75 - 0.24, 0.0, 0.5));      // (a town by day: a pale stain)
    alb = mix(alb, vec3(0.050, 0.064, 0.090) * (0.55 + 1.5 * sqrt(dot(alb, vec3(0.3, 0.6, 0.1)))), stepped);
    n = normalize(P - (e * g.x + nn * g.y) * (1.25 + 1.3 * stepped) + (n2.rgb - 0.5) * 0.5 * (0.15 + slope));
    float lit0 = 0.5 + 0.5 * dot(n, uMoon); land = alb * (vSu * (max(dot(n, S), 0.0) * shade) + vSk * (0.75 + 0.25 * dot(n, P)) + ml * (0.10 + lit0 * lit0 * lit0));
  }
  if (sea > 0.0) {
    // the page's sea in three reads: a slow swirl, which bends the place the next two are read at, so wind and slicks lie in
    // drawn-out threads; how rough they make it shows in the light that shines back, and nowhere else
    float shoal = clamp(1.0 - s.g * 4.0, 0.0, 1.0), ice = shoal * smoothstep(0.74, 0.81, abs(P.y)) * smoothstep(0.14, 0.32, raw.r), wet = 1.0 - ice;
    highp float T = uTime * 0.0022; vec4 big = textureLod(tVol, SPIN * p * 2.7 + T, max(lod + 1.4, 0.9)); highp vec3 q = p + cross(P, big.rgb - 0.5) * 0.022;
    vec4 mid = textureLod(tVol, SPUN * q * 6.7 - T * 2.0, lod + 2.75), fine = textureLod(tVol, q * SPIN * (57.0 + 1.1 * sin(uTime * 0.13)) + T * 8.0, lod + 5.8);      // (it goes through the volume as much as along it: the pattern changes where it is, it does not slide)
    float wind = smoothstep(0.26, 0.70, big.a * 0.42 + mid.a * 0.43 + fine.a * 0.15), thread = 1.0 - smoothstep(0.0, 0.07, abs(mid.a - 0.42)), r2 = mix(0.025, 0.043, wind) * (1.0 - 0.20 * thread * big.a) * (0.73 + 0.54 * fine.a), afar = smoothstep(0.35, 1.4, length(vV));
    r2 *= mix(1.0, mix(0.62, 1.7, smoothstep(-0.34, 0.34, big.a + mid.a - 1.0)), afar);      // (seen whole the glint has no round edge: wide and dim where the wind blows, small and bright in the calms)
    // the sun shines back from it, by night faintly the moon
    bool day = mu > -0.02; highp vec3 to = day ? uSun : uMoon, h = normalize(to + hv); vec3 lean = (fine.rgb - 0.5) * 0.035; highp float nh = max(dot(normalize(P + lean - P * dot(lean, P)), h), 0.05), c2 = nh * nh;
    float f2 = 1.0 - max(dot(vec3(h), v), 0.0), f4 = f2 * f2, vz = max(dot(P, v), 0.0), fz = 1.0 - vz;
    float off = (1.0 - c2) / (c2 * r2);
    float glint = exp(-off) / (3.14159 * r2 * c2 * c2) * (0.02 + 0.98 * f4 * f4 * f2) * 0.25 / max(0.25, 0.35 * (max(mu, 0.0) + vz)) ; glint = 1.25 * glint / (1.0 + 2.0 * glint) * mix(0.88, 0.16 + 0.36 * exp(-1.6 * off), afar);      // (a silver sheen with a small bright heart, never a lamp: as on a page)
    // its own colour: nearly black blue over the deep, greener over the shelves, the banks' own milk and turquoise
    vec3 water = mix(vec3(0.0024, 0.0088, 0.0215), vec3(0.0044, 0.0205, 0.0300), 1.0 - smoothstep(0.27, 0.52, s.g)) * (0.70 + 0.60 * big.a) * 0.66;
    water = mix(water, raw * mix(vec3(0.92, 0.80, 0.74), vec3(1.0), ice), shoal); water = mix(water, water * vec3(0.16, 0.20, 0.26) + vec3(0.0006, 0.0016, 0.0040), stepped);
    seaC = water * (vSu * (max(mu, 0.0) * shade * 1.15) + vSk * 1.4 + ml * 0.9) + (vSk * (0.02 + 0.33 * fz * fz * fz) * mix(vec3(0.24, 0.44, 0.90), vec3(0.95, 1.05, 1.10), fz * fz) * 0.55 + (day ? vSu * mix(vec3(1.0, 0.95, 0.85), vec3(0.93, 0.96, 0.97), afar) * (shade * 1.9 * smoothstep(-0.02, 0.10, mu)) : ml * (2.0 * smoothstep(0.02, 0.12, -mu))) * (glint * (1.0 - 0.55 * stepped))) * (wet * (1.0 - 0.72 * stepped));
  }
  vec3 c = mix(land, seaC, sea);
  float li = s.r * s.r * night;
  if (li > 0.0004) {
    li *= (0.50 + 0.62 * (1.0 - smoothstep(0.0, 0.16, abs(n2.a - 0.5)))) * min(1.0, 0.35 + max(dot(P, v), 0.0)); li = li / (1.0 + 0.8 * li);
    c += mix(vec3(1.0, 0.47, 0.15), vec3(1.0, 0.68, 0.34), smoothstep(0.10, 0.60, li)) * (li * 1.35);
  }
  c = dimmed(c * (1.0 - vHz.a * vec3(0.62, 0.80, 1.0)) + vHz.rgb);
  if (uComm > 0.003) {
    vec3 w = textureCubeLodEXT(tComm, p, max(lod + 3.0, 0.0)).rgb; float m = max(w.r, max(w.g, w.b)); w = mix(vec3(dot(w, vec3(0.33))), w, 0.80) / max(m, 0.03);
    float l = dot(c, vec3(0.30, 0.55, 0.15)), rel = clamp(dot(n, P * 0.60 + nn * 0.52 - e * 0.60) * 1.6, 0.0, 1.8);
    c = mix(c, w * (l * 1.35 + 0.075 * rel * rel * (0.35 + 1.6 * sqrt(dot(raw, vec3(0.3, 0.6, 0.1))))), smoothstep(0.02, 0.80, m) * uComm * 0.55 * (1.0 - 0.85 * sea));
  }
  gl_FragColor = vec4(finish(c), uA);
}` });
  const surf = PAGE ? surfPage(0) : surfLean();
  const ground = new THREE.Mesh(L.mesh || new THREE.SphereGeometry(1, 128, 64), surf); ground.name = 'ground'; ground.renderOrder = 0; group.add(ground);
  if (near) { group.add(near.mesh(surfPage(1))); W.near = near; }

  // ================= the clouds: one shell round their tops. From far off they are the satellite's own picture, every tone
  // of it, with the light laid over its relief; near by a line of sight is followed down through them in short steps, so a
  // cloud has a body, a lit side and a shaded one, and is seen from its side when we look along the ground =================
  const ST = LG.SMALL ? 10 : 24, C0 = 1.0068, CT = 0.0092, sg = new THREE.IcosahedronGeometry(1, PAGE ? 40 : 24);
  const cloudPage = () => mat('clouds', {
    defines: { FACE: LG.F.toFixed(1), FAR: (Math.log2(LG.F) - 5.6).toFixed(2), STEPS: ST, C0: C0.toFixed(6), CT: CT.toFixed(6) },
    more: { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor },
    vs: `
varying vec3 vP, vV;
void main() { vP = position * (C0 + CT); vec4 w = modelMatrix * vec4(vP, 1.0); vV = toEye(w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }`,
    fs: `
uniform samplerCube tSky; varying vec3 vP, vV;
float cover(vec3 q, float l) { return cloudy(textureLod(tSky, q, l).b, q); }
void main() {
  vec3 v = normalize(vV), p0 = normalize(vP); float dist = length(vV), b = dot(vP, v), q = b * b - ((C0 + CT) * (C0 + CT) - C0 * C0);
  // the way through the layer: down to its floor, or, past the Earth's edge, to where it comes lowest (what lies behind that is
  // hidden or a pixel's worth: followed on, the steps would leap from pixel to pixel)
  float gr = max(q, 0.0) / sqrt(max(q, 0.0) + 0.0012), way = b - gr, st = way / float(STEPS), mu = dot(p0, uSun);
  // how wide a pixel is there, and a step: nothing finer is read (inside the branch below the card could not tell); towards
  // the Earth's edge a pixel covers a long strip of cloud, and is read as wide
  float px = max(length(dFdx(v)), length(dFdy(v))) * dist, fine = max(px, st * 0.75), g1 = clamp(gr, 0.03, 1.0), lp = max(0.0, log2(px * FACE * 0.64 / (sqrt(g1) * min(1.0, g1 / 0.12)))), lc = max(0.0, log2(fine * FACE * 0.64)), lv = max(0.0, log2(max(px, st * 0.30) * 48.0 * 24.0));
  vec3 cv = cloudAt(v), cs = cloudAt(uSun), x0 = cloudAt(vP); vec4 n1 = texture(tVol, x0 * 6.0 + uTime * 0.0012);
  float far = smoothstep(0.42, 0.85, dist), day = smoothstep(-0.04, 0.55, mu);

  // ---- the picture: how much cloud the satellite saw where the line of sight comes to mid height
  vec3 xm = normalize(x0 - cv * way * 0.45), ts = cs - xm * dot(cs, xm); ts /= max(length(ts), 0.05);
  // (past the Earth's edge it is seen from its side: as high as it is thick)
  float low0 = sqrt(max(dot(vP, vP) - b * b, 0.0)), side = clamp((low0 - C0) / CT, 0.0, 1.0); lp += 2.0 * smoothstep(0.0, 0.3, side);
  // (and for a near viewer the clouds behind the horizon sink into the haze there: standing over it, they would float in the sky)
  float sunk = smoothstep(0.9900, 1.0015, low0) * (1.0 - smoothstep(0.8, 1.7, dist)); lp += 2.0 * sunk;
  float c1 = cover(xm, lp), c0 = c1 * (1.0 - smoothstep(c1 * 0.9, c1 * 0.9 + 0.3, side)), t2 = c0 * c0, a2 = 1.0 - exp(-3.1 * t2 * clamp(way / CT * 0.7, 1.0, 4.0)), lit2 = 0.60 + 0.42 * smoothstep(0.35, 1.0, c0);
  // its relief: what is thicker than its neighbour on the sun's side catches the light, what is thinner lies in its shade
  float low = 1.0 - smoothstep(0.05, 0.75, mu), r1 = 0.0;
  if (c0 > 0.01) r1 = (c1 - cover(xm + ts * 0.0035, lp + 0.6)) * 0.65 + (c1 - cover(xm + ts * 0.0120, lp + 2.0)) * 0.55;
  lit2 *= clamp(1.0 + r1 * (0.55 + 1.25 * low) * smoothstep(0.02, 0.20, gr), 0.35, 1.35);
  float a = 0.0, lit = 0.0;
  float w0 = far < 1.0 ? textureLod(tSky, x0, FAR).b : 0.0, w1 = far < 1.0 ? textureLod(tSky, x0 - cv * way, FAR).b : 0.0;
  if (max(w0, w1) > 0.012) {
    float was = -1.0, low1 = 1.0 + 2.5 * (1.0 - smoothstep(0.0, 0.14, gr)) * (1.0 - smoothstep(0.25, 0.80, dist)), half1 = 0.13 - (n1.a - 0.5) * 0.25;
    for (int i = 0; i <= STEPS; i++) {
      vec3 x = x0 - cv * st * float(i); float r = length(x), hh = clamp((r - C0) / CT, 0.0, 1.0);
      float hk = low1 * mix(3.4, 0.85, smoothstep(0.10, 0.62, mix(w0, w1, float(i) / float(STEPS))));      // (a small cloud alone is a low one, not a post; and none stands up like a wall behind the horizon of a near viewer)
      vec4 n2 = textureLod(tVol, x * 24.0 - uTime * 0.0030, lv);
      vec3 wp = (n2.rgb - 0.5) * 0.0020;
      float cov = min(1.0, cover(x + wp, lc) * 1.25);
      // round at the top and at the floor; the billows eat into it, the finer the nearer
      float body = cov * 1.05 + (n2.a - 0.5) * 0.36 * smoothstep(0.0, 0.3, cov) - half1 - hk * hh * hh - 0.30 * (1.0 - smoothstep(0.0, 0.16, hh));
#ifdef PAGE
      if (body > -0.3 && cov > 0.02) { body += (textureLod(tVol, x * 83.0 + uTime * 0.0045, lv + 1.8).a - 0.52) * 0.62; if (dist < 0.9) body += (textureLod(tVol, x * 231.0 - uTime * 0.0060, lv + 3.3).a - 0.5) * 0.32 * (1.0 - smoothstep(0.3, 0.9, dist)); if (dist < 0.3) body += (textureLod(tVol, x * 617.0 + uTime * 0.0080, lv + 4.7).a - 0.5) * 0.26 * (1.0 - smoothstep(0.1, 0.3, dist)); }
#endif
      // the cloud between the last step and this one, its edge found on the line between the two
      float hi = max(was, body), lo = min(was, body), seg = lo > 0.0 ? 0.5 * (was + body) : hi > 0.0 ? 0.5 * hi * hi / max(hi - lo, 1e-4) : 0.0, len = st * (was < 0.0 && body > 0.0 ? body / (body - was) : 1.0); was = body;
      if (seg > 0.0005) {
        // the light is asked for where the line of sight ends in it, not where the step happened to fall, or long steps would show as shelves
        float dens = min(seg, 0.36); x += cv * (len - min(len, 0.0005 / max(dens, 0.02))); hh = clamp((length(x) - C0) / CT, 0.0, 1.0);
        // how much cloud stands between here and the sun
        vec3 xs = x + cs * 0.0042; float hs = clamp((length(xs) - C0) / CT, 0.0, 1.5);
        float ds = max(0.0, min(1.0, cover(xs + wp, lc + 0.7) * 1.25) * 1.05 + (textureLod(tVol, xs * 24.0 - uTime * 0.0030, lv).a - 0.5) * 0.36 - half1 - hk * hs * hs);
        float l = exp(-ds * 4.2) * 0.86 + 0.14 * hh, k = (1.0 - exp(-dens * st * 2800.0)) * (1.0 - a);
        lit += (l * (0.55 + 0.45 * hh) + 0.05) * k; a += k; if (a > 0.985) break;
      }
    }
    lit = lit / max(a, 1e-3) * (0.30 + 0.72 * lit2); a = min(a * 1.015, 1.0);      // (the satellite's tones on the bodies too)
  }
  // near by the picture's thin sheets lie under the bodies; further off there is only the picture
  float ve = a2 * mix(0.45, 1.0, far); a *= 1.0 - far; lit = mix(lit2, lit, a / max(a + ve * (1.0 - a), 1e-3)); a += ve * (1.0 - a);
  a *= uA * smoothstep(0.0, 0.10 + 0.12 * far, b) * mix(0.70, 1.0, smoothstep(-0.12, 0.05, mu)) * (1.0 - 0.93 * sunk);
  vec3 c = vec3(0.97, 0.98, 1.0) * (sunLight(mu) * (0.10 + 0.90 * day) * lit * mix(0.40, 0.56, far) + skyLight(mu) * (0.20 + 0.22 * lit));
  gl_FragColor = vec4(finish(dimmed(haze(c, p0, v, mu, 0.014))) * a, a);
}` });
  // the headset's clouds: the satellite's picture where the line of sight comes to mid height, so they stand over their
  // shadows and shift against the ground as the head moves; the light over their relief; near by, billows from the noise
  const cloudLean = () => mat('clouds', {
    defines: { C0: C0.toFixed(6), CT: CT.toFixed(6) },
    more: { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor },
    vs: LG.LIGHT_AT + LG.CLOUDY + `
varying highp vec3 vX, vW, vT; varying vec3 vSu, vSk; varying vec4 vHz; varying float vN;
void main() {
  vec3 q = position * (C0 + CT); vec4 w = modelMatrix * vec4(q, 1.0); vec3 V = toEye(w.xyz); float d = length(V), mu = dot(position, uSun);
  vX = cloudAt(q); vW = cloudAt(V); vec3 s = cloudAt(uSun), n = cloudAt(position), t = s - n * dot(s, n); vT = t * (0.0035 / max(length(t), 0.05));
  vSu = sunLight(mu) * (0.10 + 0.90 * smoothstep(-0.04, 0.55, mu)) * 0.56; vSk = skyLight(mu); vHz = air(position, V / d, mu, 0.014);
  vN = 1.0 - smoothstep(0.05, 0.75, mu);
  gl_Position = projectionMatrix * viewMatrix * w; }`,
    fs: `
uniform samplerCube tSky; varying highp vec3 vX, vW, vT;
precision mediump float;
varying vec3 vSu, vSk; varying vec4 vHz; varying float vN;
void main() {
  highp vec3 v = normalize(vW); highp float b = dot(vX, v), q = b * b - ((C0 + CT) * (C0 + CT) - C0 * C0), gr = max(q, 0.0) / sqrt(max(q, 0.0) + 0.0012), way = b - gr;
  highp vec3 xm = vX - v * (way * 0.45);
  highp float low0 = sqrt(max(dot(vX, vX) - b * b, 0.0)); float side = clamp((low0 - C0) / CT, 0.0, 1.0), sunk = smoothstep(0.9900, 1.0015, low0), g = gr, thick = clamp(way * (0.7 / CT), 1.0, 4.0);
  float c1 = cloudy(textureCube(tSky, xm, 2.0 * side).b, xm);
  highp vec3 dp = fwidth(xm); float lod = log2(max(max(dp.x, dp.y), dp.z) * 48.0 * 24.0);
  c1 = clamp(c1 + (textureLod(tVol, xm * 24.0 - uTime * 0.0030, lod).a - 0.5) * 0.85 * smoothstep(0.02, 0.35, c1) * (1.0 - 0.6 * c1), 0.0, 1.0);
  float c0 = c1 * (1.0 - smoothstep(c1 * 0.9, c1 * 0.9 + 0.3, side)), r1 = c1 - cloudy(textureCube(tSky, xm + vT, 0.6 + 2.0 * side).b, xm);
  float a = 1.0 - exp(-3.1 * c0 * c0 * thick), lit = (0.60 + 0.42 * smoothstep(0.35, 1.0, c0)) * clamp(1.0 + r1 * (0.80 + 1.45 * vN) * smoothstep(0.02, 0.20, g), 0.35, 1.35);
  a *= uA * smoothstep(0.0, 0.22, float(b)) * mix(0.70, 1.0, min(vSk.b * 8.0, 1.0)) * (1.0 - 0.93 * sunk);
  vec3 c = vec3(0.97, 0.98, 1.0) * (vSu * lit + vSk * (0.20 + 0.22 * lit));
  gl_FragColor = vec4(finish(dimmed(c * (1.0 - vHz.a * vec3(0.62, 0.80, 1.0)) + vHz.rgb)) * a, a);
}` });
  const cloud = PAGE ? cloudPage() : cloudLean();
  const clouds = new THREE.Mesh(sg, cloud); clouds.name = 'clouds'; clouds.renderOrder = 6; clouds.frustumCulled = false; group.add(clouds);

  // ================= the air: the thin bright line round the disc =================
  const air = mat('air', {
    side: THREE.BackSide, more: { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor },
    vs: `
varying vec3 vP, vV;
void main() { vec4 w = modelMatrix * vec4(position * 1.09, 1.0); vP = position * 1.09; vV = toEye(w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }`,
    fs: `
varying vec3 vP, vV;
void main() {
  vec3 v = normalize(vV), c = vP - v * dot(vP, v);        // where the line of sight comes nearest the globe's middle
  float r = length(c), h = max(r - 1.0, 0.0); vec3 p = c / r; float mu = dot(p, uSun), s = max(dot(v, -uSun), 0.0);
  float edge = max(1.0 - h / 0.085, 0.0), a = (0.95 * exp(-h * 120.0) + 0.13 * exp(-h * 38.0)) * edge * edge;
  float day = smoothstep(-0.26, 0.20, mu);
  vec3 col = mix(vec3(0.95, 0.40, 0.14), vec3(0.23, 0.50, 1.0), smoothstep(-0.12, 0.22, mu - h * 1.5));
  col = mix(col, vec3(0.66, 0.84, 1.0), 0.55 * exp(-h * 150.0) * smoothstep(0.0, 0.3, mu));
  vec3 L = col * day * a * (1.0 + 2.6 * pow(s, 6.0)) + vec3(0.010, 0.022, 0.050) * a;
  float al = clamp(a * day * 0.55, 0.0, 1.0);
  gl_FragColor = vec4(finish(dimmed(L * 1.15)), al) * uA;
}` });
  const shell = new THREE.Mesh(new THREE.IcosahedronGeometry(1, PAGE ? 20 : 14), air); shell.name = 'air'; shell.renderOrder = 5; group.add(shell);
  // (a head put inside the globe sees through it, not a painted sky)
  // (the moon: over the dark side, a little to one hand of its middle, so that a coast and a ridge still show there)
  const moon = () => { const s = U.uSun.value; MOON.value.set(-0.77 * s.x - 0.64 * s.z, 0.15 - 1.5 * s.y, 0.64 * s.x - 0.77 * s.z).normalize(); };
  return { group, ground, clouds, shell, surf, near, look(r, cam) { if (near) near.look(r, cam); }, update(S) { UM.value = S.world_wcomm; moon(); clouds.visible = S.world_cloud > 0.003; shell.visible = W.dist > 1.0; } };
};
