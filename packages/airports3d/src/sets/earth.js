// The living globe's Earth: the ground (its mesh finer where the mountains are, data/ground.bin), the sea, the clouds and
// the air. LG.make's W in, { group, update(S, t) } out. The maps: src/data/README.md.
const EARTH = W => {
  const { U, L, PAGE, mat } = W, group = new THREE.Group(), UM = { value: 0 };
  // ================= ground and sea: one mesh, one program, one layer of the picture =================
  const surfPage = () => mat('ground', {
    defines: { MEAN: (Math.log2(LG.F) - 7).toFixed(1) },
    uniforms: { uComm: UM },
    vs: `
attribute float aH; varying vec3 vP, vV; varying float vH;
void main() {
  vec4 w = modelMatrix * vec4(position * (1.0 + aH), 1.0);
  vP = position; vH = aH; vV = toEye(w.xyz);
  gl_Position = projectionMatrix * viewMatrix * w;
}`,
    fs: `
uniform samplerCube tCol, tDat, tSky, tFlow, tComm; uniform float uComm; const mat3 TURN = mat3(0.36, 0.48, -0.8, -0.8, 0.6, 0.0, 0.48, 0.64, 0.6); float cover(vec3 q) { return cloudy(textureCube(tSky, q).b, q); } varying vec3 vP, vV; varying float vH;
void main() {
  vec3 p = normalize(vP), v = normalize(vV);
  vec3 e = normalize(vec3(p.z, 0.0, -p.x) + vec3(1e-5, 0.0, 0.0)), nn = cross(p, e);
  vec4 d = textureCube(tDat, p), s = textureCube(tSky, p);
  vec2 g = (d.rg * 255.0 - 128.0) / 127.0 * 1.6;
  float coast = (d.b * 255.0 - 128.0) / 127.0;                      // the way to the water's edge: + over water, 1 = 1.6 degrees
  float mu = dot(p, uSun), vz = max(dot(p, v), 0.0), dist = length(vV), slope = min(length(g), 1.0);
  vec4 n1 = texture(tVol, p * 9.0), n2 = texture(tVol, p * 31.0);
  float near = 1.0 - smoothstep(0.25, 1.3, dist), stepped = steps();
#ifdef PAGE
  // near by the map's own detail runs out (a texel is 0.0008 wide): finer noise takes over, each octave gone before a pixel
  // is as wide as it is (its mips say so)
  vec4 n3 = texture(tVol, p * 113.0 + n1.rgb * 0.3), n4 = vec4(0.5), n5 = vec4(0.5); float close = 1.0 - smoothstep(0.15, 0.75, dist); vec3 px3 = dFdx(p), py3 = dFdy(p), off = vec3(0.0);
  if (close > 0.0) {
    // (each octave is turned and gently bent, or the noise's own tiles would show side by side; bent more, it looks like fur)
    n4 = textureGrad(tVol, TURN * p * 419.0 + n1.rgb * 0.8, TURN * px3 * 419.0, TURN * py3 * 419.0); n5 = textureGrad(tVol, p * TURN * 1613.0 + n2.rgb * 0.5, px3 * TURN * 1613.0, py3 * TURN * 1613.0);
    off = ((n3.rgb - 0.5) * 0.0026 + (n4.rgb - 0.5) * 0.0013) * close;                      // (ragged edges: shores, woods, snow)
    coast += ((n3.a - 0.5) * 0.034 + (n4.a - 0.5) * 0.016) * close;
  }
  vec3 raw = textureGrad(tCol, p + off, px3, py3).rgb;
#else
  vec3 raw = textureCube(tCol, p).rgb;
#endif
  float px = fwidth(coast) + 1e-4, sea = smoothstep(-0.7 * px, 0.7 * px, coast);

  // the clouds' shadow, cast along the sun's rays from their height
  vec3 cs = normalize(p + (uSun - p * mu) * (0.0105 / max(mu, 0.16)));
  float shade = cover(cloudAt(cs)); shade = 1.0 - 0.62 * smoothstep(0.08, 0.85, shade) * smoothstep(0.0, 0.12, mu);

  vec3 sun = sunLight(mu), sky = skyLight(mu), c;
  // ---- the land
  raw *= raw; vec3 alb = raw * (1.0 + (n1.a - 0.5) * 0.18 + (n2.a - 0.5) * 0.45 * near), dn = (n2.rgb - 0.5) * 0.5 * near * (0.15 + slope);
#ifdef PAGE
  if (close > 0.0) {
    float snow = smoothstep(0.28, 0.55, raw.b), green = smoothstep(-0.02, 0.22, (raw.g - raw.r) / (raw.g + 0.004)) * (1.0 - snow), lum = dot(raw, vec3(0.3, 0.6, 0.1)), flat1 = 1.0 - smoothstep(0.10, 0.45, slope);
    // woods: dark, clumped; fields between them where the land is level and neither forest nor desert: a patch, a tone
    float clump = smoothstep(0.38, 0.62, n4.a * 0.6 + n5.a * 0.4), farm = flat1 * smoothstep(0.025, 0.05, lum) * (1.0 - smoothstep(0.12, 0.20, lum)) * (1.0 - snow);
    alb *= mix(1.0, mix(0.55, 1.30, clump), close * (0.25 + 0.75 * green) * (1.0 - 0.8 * snow));
    vec3 cq = p * 620.0 + (n3.rgb - 0.5) * 1.8 + (n4.rgb - 0.5) * 0.5, id = floor(cq); float wide = 620.0 * max(length(px3), length(py3)), tone = hash1(dot(id, vec3(1.0, 57.0, 113.0)));
    alb *= 1.0 + (mix(vec3(0.62, 0.70, 0.66), vec3(1.50, 1.38, 1.12), tone) - 1.0) * farm * close * 0.55 * (1.0 - smoothstep(0.15, 0.6, wide));
    // deserts: gravel and rock, paler sand blown over them
    float dry = smoothstep(0.10, 0.20, lum) * (1.0 - snow) * smoothstep(0.0, 0.25, (raw.r - raw.g) / (raw.r + 0.004)); alb *= mix(vec3(1.0), mix(vec3(0.80, 0.76, 0.73), vec3(1.05, 1.04, 1.03), smoothstep(0.32, 0.62, n3.a * 0.42 + n2.a * 0.30 + n4.a * 0.28)), dry * close);
    // bare rock where it is steep, through the snow too
    float rock = smoothstep(0.50, 0.95, slope + (n3.a - 0.5) * 0.9 + (n4.a - 0.5) * 0.7) * close;
    alb = mix(alb, vec3(0.105, 0.096, 0.088) * (0.55 + 0.9 * n4.a), rock * mix(0.55, 0.72, snow));
    dn += ((n3.rgb - 0.5) * 0.6 * (0.12 + slope) + (n4.rgb - 0.5) * 0.65 * (0.08 + slope) + (n5.rgb - 0.5) * 0.45 * (0.08 + slope)) * close;
  }
#endif
  // stepped back (world_dim): slate, its relief kept and drawn a little deeper, its colours nearly gone
  alb = mix(alb, vec3(0.050, 0.064, 0.090) * (0.55 + 1.5 * sqrt(dot(alb, vec3(0.3, 0.6, 0.1)))), stepped);
  vec3 n = normalize(p - (e * g.x + nn * g.y) * (1.25 + 1.3 * stepped) + dn);
  float nl = max(dot(n, uSun), 0.0);
  // (a slope that looks away from a low sun is in its own shade, softly)
  vec3 land = alb * (sun * nl * shade + sky * (0.75 + 0.25 * dot(n, p)));

  // ---- the sea
  float deep = smoothstep(0.25, 1.0, s.g), shoal = clamp(1.0 - s.g * 4.0, 0.0, 1.0);      // (the sea's tone: src/data/bake_sky.py; the shallows' own colour is in tCol)
  vec3 cur = textureCube(tFlow, p).rgb * 2.0 - 1.0; vec3 fl = (e * cur.x + nn * cur.y);
  // the currents: a pattern carried along by them, in two turns that hand over to each other
  float ph = uTime * 0.05, f0 = fract(ph), f1 = fract(ph + 0.5), k = abs(f0 * 2.0 - 1.0);
  vec4 s0 = texture(tVol, (p - fl * f0 * 0.10) * 5.0), s1 = texture(tVol, (p - fl * f1 * 0.10) * 5.0 + 0.37);
  float str = mix(s0.a, s1.a, k), eddy = smoothstep(0.40, 0.62, str);
  // the waves: two swells through the noise, chop on top when near; they never slide, they rise and fall as they go
  float T = uTime * 0.026;
  vec3 w1 = texture(tVol, p * 13.0 + vec3(T, T * 0.7, -T)).rgb - 0.5, w2 = texture(tVol, p * 37.0 - vec3(T * 2.0, -T, T * 1.6)).rgb - 0.5;
  vec3 w = w1 * 0.55 + w2 * 0.75;
  float amp = (0.15 + 0.16 * near) * (0.55 + 0.9 * eddy) * smoothstep(0.0, 0.10, coast + 0.02);
#ifdef PAGE
  vec4 w3 = texture(tVol, p * 97.0 + vec3(-T * 3.0, T * 2.0, T * 4.0)); w += (w3.rgb - 0.5) * 1.1 * near + (texture(tVol, p * 233.0 + vec3(T * 6.0, -T * 7.0, T * 5.0)).rgb - 0.5) * 1.1 * close;
#endif
  vec3 sn = normalize(p + (w - p * dot(w, p)) * amp);
  vec3 h = normalize(uSun + v); float nh = max(dot(sn, h), 0.0), a = 0.17 + 0.09 * eddy, a2 = a * a, q = nh * nh * (a2 - 1.0) + 1.0;
  float fr = 0.02 + 0.98 * pow(1.0 - max(dot(sn, v), 0.0), 5.0), fs = 0.02 + 0.98 * pow(1.0 - max(dot(h, v), 0.0), 5.0);
  float rz = 1.0 - max(dot(reflect(-v, sn), p), 0.0);
  float glint = a2 / (3.14159 * q * q) * fs * 0.25 / max(0.25, 0.35 * (max(mu, 0.0) + vz));
  vec3 water = mix(vec3(0.0075, 0.040, 0.066), vec3(0.0036, 0.0150, 0.040), sqrt(deep));
  // (from far off the open sea is nearly black, its blue the air's; the sea's ice lies over the water like a shoal, white and dull)
  float ice = shoal * smoothstep(0.22, 0.45, raw.g), wet = 1.0 - ice;
  water *= (0.80 + 0.42 * str) * mix(1.0, 0.62, smoothstep(0.5, 1.6, dist)); water = mix(water, raw * (0.80 + 0.42 * mix(0.48, str, wet)), shoal * mix(0.90, 1.0, ice)); water = mix(water, water * vec3(0.16, 0.20, 0.26) + vec3(0.0006, 0.0016, 0.0040), stepped);
  vec3 seaC = water * (sun * max(mu, 0.0) * shade * 1.15 + sky * 1.4) + (sky * fr * mix(vec3(0.28, 0.50, 1.0), vec3(0.95, 1.05, 1.10), rz * rz) * 0.62 + sun * glint * shade * 2.2 * smoothstep(-0.02, 0.10, mu)) * wet * (1.0 - 0.72 * stepped);
  // (the sky in the water: deep blue overhead, pale near the horizon)
  // the surf: lines that run in to the shore and break up
  float sh = coast * 16.0, run = sin(sh * 6.2831 * 1.4 + uTime * 0.9 + (n1.a - 0.5) * 9.0);
  float foam = (1.0 - smoothstep(0.0, 0.9, sh)) * (0.20 + 0.80 * smoothstep(0.1, 0.95, run)) * smoothstep(0.42, 0.66, n2.a);
#ifdef PAGE
  foam *= smoothstep(-0.16, -0.02, (textureLod(tDat, p, MEAN).b * 255.0 - 128.0) / 127.0);      // (no surf on a lake or up a river's mouth: much land round about)
#endif
  seaC = mix(seaC, vec3(0.62, 0.70, 0.74) * (sun * max(mu, 0.0) * shade + sky), foam * 0.42 * (1.0 - smoothstep(0.12, 0.55, dist)));
  c = mix(land, seaC, sea);

  // ---- the night: cities, seen through the clouds as a glow
  float night = 1.0 - smoothstep(-0.10, 0.06, mu), li = s.r * s.r, under = cover(cloudAt(p));
  if (night > 0.0 && li > 0.0004) {
    // a town is a web of lit streets, brighter where the town is wide, with dark gaps between them: no blob is ever white
    float web = 0.50 + 0.62 * (1.0 - smoothstep(0.0, 0.16, abs(n2.a - 0.5)));
#ifdef PAGE
    float mass = textureLod(tSky, p, 2.8).r, wide4 = 419.0 * 12.0 * max(length(px3), length(py3)), fine4 = 1.0 - smoothstep(0.70, 2.20, wide4);
    float roads = 1.0 - smoothstep(0.0, 0.055, abs(n3.a - 0.5)), lanes = mix(0.28, 1.0 - smoothstep(0.0, 0.05, abs(n4.a - 0.5)), fine4), dots = mix(0.32, smoothstep(0.46, 0.68, n4.a * 0.45 + n5.a * 0.55), fine4);
    web = mix(web, (0.04 + 0.30 * roads + 0.22 * lanes + (1.15 + 0.5 * roads) * dots) * (0.22 + 1.15 * mass * mass), close);
#endif
    li *= web * min(1.0, 0.35 + vz); li = li / (1.0 + 0.8 * li);
    c += mix(vec3(1.0, 0.47, 0.15), vec3(1.0, 0.68, 0.34), smoothstep(0.10, 0.60, li)) * li * 1.35 * night * (1.0 - 0.75 * smoothstep(0.1, 0.8, under));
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
    uniforms: { uComm: UM },
    vs: LG.LIGHT_AT + `
attribute float aH; varying highp vec3 vP, vV; varying vec3 vSu, vSk; varying vec4 vHz; varying float vN;
void main() {
  vec4 w = modelMatrix * vec4(position * (1.0 + aH), 1.0);
  vP = position; vV = toEye(w.xyz); float mu = dot(position, uSun), d = length(vV);
  vSu = sunLight(mu); vSk = skyLight(mu); vHz = air(position, vV / d, mu, aH); vN = 1.0 - smoothstep(0.25, 1.3, d);
  gl_Position = projectionMatrix * viewMatrix * w;
}`,
    fs: `
uniform samplerCube tCol, tDat, tSky, tComm; uniform float uComm; varying highp vec3 vP, vV;
precision mediump float;
varying vec3 vSu, vSk; varying vec4 vHz; varying float vN;
void main() {
  highp vec3 p = vP, hv = normalize(vV); vec3 v = hv, P = p, S = uSun;
  vec3 e = normalize(vec3(p.z, 0.0, -p.x) + vec3(1e-4, 0.0, 0.0)), nn = cross(P, e);
  vec4 d = textureCube(tDat, p), s = textureCube(tSky, p); vec3 raw = textureCube(tCol, p).rgb;
  vec2 g = (d.rg * 255.0 - 128.0) * (1.6 / 127.0); float coast = (d.b * 255.0 - 128.0) / 127.0;
  highp float hmu = dot(p, uSun); float mu = hmu, slope = min(length(g), 1.0), px = fwidth(coast) + 1e-3, sea = smoothstep(-0.7 * px, 0.7 * px, coast), stepped = steps();
  highp vec3 dp = fwidth(p); float lod = log2(max(max(dp.x, dp.y), dp.z) * 48.0), night = 1.0 - smoothstep(-0.10, 0.06, mu);
  raw *= raw; vec4 n2 = textureLod(tVol, p * 31.0, lod + 4.95);
  float shade = 1.0;
  if (mu > 0.0) { highp vec3 cs = cloudAt(p + (uSun - p * hmu) * (0.0105 / max(hmu, 0.16))); shade = 1.0 - 0.62 * smoothstep(0.08, 0.85, cloudy(textureCubeLodEXT(tSky, cs, max(lod + 5.0, 0.0)).b, cs)) * smoothstep(0.0, 0.12, mu); }
  vec3 land = vec3(0.0), seaC = vec3(0.0), n = P;
  if (sea < 1.0) {
    vec3 alb = raw * (1.0 + (n2.a - 0.5) * 0.45 * vN);
    alb = mix(alb, vec3(0.050, 0.064, 0.090) * (0.55 + 1.5 * sqrt(dot(alb, vec3(0.3, 0.6, 0.1)))), stepped);
    n = normalize(P - (e * g.x + nn * g.y) * (1.25 + 1.3 * stepped) + (n2.rgb - 0.5) * 0.5 * vN * (0.15 + slope));
    land = alb * (vSu * (max(dot(n, S), 0.0) * shade) + vSk * (0.75 + 0.25 * dot(n, P)));
  }
  if (sea > 0.0) {
    // the same sea in three reads: a slow swirl for the tone, two swells through the noise for the light on it
    highp float T = uTime * 0.026; float deep = smoothstep(0.25, 1.0, s.g), shoal = clamp(1.0 - s.g * 4.0, 0.0, 1.0);
    float str = textureLod(tVol, p * 5.0 + T * 0.35, lod + 2.3).a, eddy = smoothstep(0.40, 0.62, str);
    vec3 w = (textureLod(tVol, p * 13.0 + vec3(T, T * 0.7, -T), lod + 3.7).rgb - 0.5) * 0.55 + (textureLod(tVol, p * 37.0 - vec3(T * 2.0, -T, T * 1.6), lod + 5.2).rgb - 0.5) * 0.75;
    vec3 sn = normalize(P + (w - P * dot(w, P)) * ((0.15 + 0.16 * vN) * (0.55 + 0.9 * eddy) * smoothstep(0.0, 0.10, coast + 0.02)));
    highp vec3 h = normalize(uSun + hv); highp float nh = max(dot(vec3(sn), h), 0.0), a = 0.17 + 0.09 * eddy, a2 = a * a, q = nh * nh * (a2 - 1.0) + 1.0;
    float f1 = 1.0 - max(dot(sn, v), 0.0), f2 = 1.0 - max(dot(vec3(h), v), 0.0), f3 = f1 * f1, f4 = f2 * f2, fr = 0.02 + 0.98 * f3 * f3 * f1, fs = 0.02 + 0.98 * f4 * f4 * f2;
    float rz = 1.0 - max(dot(reflect(-v, sn), P), 0.0), glint = min(a2 / (3.14159 * q * q) * 0.25, 60.0) * fs / max(0.25, 0.35 * (max(mu, 0.0) + max(dot(P, v), 0.0)));
    float ice = shoal * smoothstep(0.22, 0.45, raw.g), wet = 1.0 - ice, tone = 0.80 + 0.42 * str;
    vec3 water = mix(vec3(0.0075, 0.040, 0.066), vec3(0.0036, 0.0150, 0.040), sqrt(deep)) * tone * mix(0.62, 1.0, vN);
    water = mix(water, raw * mix(1.0, tone, wet), shoal * mix(0.90, 1.0, ice)); water = mix(water, water * vec3(0.16, 0.20, 0.26) + vec3(0.0006, 0.0016, 0.0040), stepped);
    seaC = water * (vSu * (max(mu, 0.0) * shade * 1.15) + vSk * 1.4) + (vSk * fr * mix(vec3(0.28, 0.50, 1.0), vec3(0.95, 1.05, 1.10), rz * rz) * 0.62 + vSu * (glint * shade * 2.2 * smoothstep(-0.02, 0.10, mu))) * (wet * (1.0 - 0.72 * stepped));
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
  const surf = PAGE ? surfPage() : surfLean();
  const ground = new THREE.Mesh(L.mesh || new THREE.SphereGeometry(1, 128, 64), surf); ground.name = 'ground'; ground.renderOrder = 0; group.add(ground);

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
  float side = q > 0.0 ? 0.0 : clamp((sqrt(max(dot(vP, vP) - b * b, 0.0)) - C0) / CT, 0.0, 1.0); lp += 2.0 * smoothstep(0.0, 0.3, side);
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
  a *= uA * smoothstep(0.0, 0.10 + 0.12 * far, b) * mix(0.70, 1.0, smoothstep(-0.12, 0.05, mu));
  vec3 c = vec3(0.97, 0.98, 1.0) * (sunLight(mu) * (0.10 + 0.90 * day) * lit * mix(0.40, 0.56, far) + skyLight(mu) * (0.20 + 0.22 * lit));
  gl_FragColor = vec4(finish(dimmed(haze(c, p0, v, mu, 0.014))) * a, a);
}` });
  // the headset's clouds: the satellite's picture where the line of sight comes to mid height, so they stand over their
  // shadows and shift against the ground as the head moves; the light over their relief; near by, billows from the noise
  const cloudLean = () => mat('clouds', {
    defines: { C0: C0.toFixed(6), CT: CT.toFixed(6) },
    more: { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor },
    vs: LG.LIGHT_AT + LG.CLOUDY + `
varying highp vec3 vX, vW, vT; varying vec3 vSu, vSk; varying vec4 vHz; varying vec2 vN;
void main() {
  vec3 q = position * (C0 + CT); vec4 w = modelMatrix * vec4(q, 1.0); vec3 V = toEye(w.xyz); float d = length(V), mu = dot(position, uSun);
  vX = cloudAt(q); vW = cloudAt(V); vec3 s = cloudAt(uSun), n = cloudAt(position), t = s - n * dot(s, n); vT = t * (0.0035 / max(length(t), 0.05));
  vSu = sunLight(mu) * (0.10 + 0.90 * smoothstep(-0.04, 0.55, mu)) * 0.56; vSk = skyLight(mu); vHz = air(position, V / d, mu, 0.014);
  vN = vec2(1.0 - smoothstep(0.35, 1.3, d), 1.0 - smoothstep(0.05, 0.75, mu)) ;
  gl_Position = projectionMatrix * viewMatrix * w; }`,
    fs: `
uniform samplerCube tSky; varying highp vec3 vX, vW, vT;
precision mediump float;
varying vec3 vSu, vSk; varying vec4 vHz; varying vec2 vN;
void main() {
  highp vec3 v = normalize(vW); highp float b = dot(vX, v), q = b * b - ((C0 + CT) * (C0 + CT) - C0 * C0), gr = max(q, 0.0) / sqrt(max(q, 0.0) + 0.0012), way = b - gr;
  highp vec3 xm = vX - v * (way * 0.45);
  float side = q > 0.0 ? 0.0 : clamp((sqrt(max(dot(vX, vX) - b * b, 0.0)) - C0) / CT, 0.0, 1.0), g = gr, thick = clamp(way * (0.7 / CT), 1.0, 4.0);
  float c1 = cloudy(textureCube(tSky, xm, 2.0 * side).b, xm);
  highp vec3 dp = fwidth(xm); float lod = log2(max(max(dp.x, dp.y), dp.z) * 48.0 * 24.0);
  if (vN.x > 0.01) c1 = clamp(c1 + (textureLod(tVol, xm * 24.0 - uTime * 0.0030, lod).a - 0.5) * 0.85 * vN.x * smoothstep(0.02, 0.35, c1) * (1.0 - 0.6 * c1), 0.0, 1.0);
  float c0 = c1 * (1.0 - smoothstep(c1 * 0.9, c1 * 0.9 + 0.3, side)), r1 = c1 - cloudy(textureCube(tSky, xm + vT, 0.6 + 2.0 * side).b, xm);
  float a = 1.0 - exp(-3.1 * c0 * c0 * thick), lit = (0.60 + 0.42 * smoothstep(0.35, 1.0, c0)) * clamp(1.0 + r1 * (0.80 + 1.45 * vN.y) * smoothstep(0.02, 0.20, g), 0.35, 1.35);
  a *= uA * smoothstep(0.0, 0.22, float(b)) * mix(0.70, 1.0, min(vSk.b * 8.0, 1.0));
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
  return { group, ground, clouds, shell, surf, update(S) { UM.value = S.world_wcomm; clouds.visible = S.world_cloud > 0.003; shell.visible = W.dist > 1.0; } };
};
