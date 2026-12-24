// The one light of the story: the hour over the field (sky_hour), the ground round you once you are in it (sky_under), rain (sky_rain). It is always there, at every scale, and carries the
// mood everything is lit by (sets/look.js, FX); the smallest scales lay their own over it. The sky itself is the story's backdrop (FX.stage, which takes SKY's shader): clouds, stars, the sun and the moon.
//   HOURS: 0 dawn, 1 rain, 2 noon, 3 evening, 4 night, 5 sunrise. az, el: where the sun (at night the moon) stands, degrees from north and over the horizon (the view looks to WORLD.HEADING, north-east)
//   sky_hour runs between two of them; sky_under 0 to 1; sky_rain 0 to 1
const SKY = {
  HOURS: [
    { az: 62, el: 6, sunC: [2.1, 1.56, 1.12], top: '#5d7da6', hor: '#efc79c', low: '#a08c74', pool: '#ffeac4', size: .55, gnd: [.10, .078, .05], sky: [.34, .36, .44], cloud: .42, star: 0, disc: 1 },
    { az: 120, el: 48, sunC: [.50, .52, .55], top: '#89949f', hor: '#b7bec2', low: '#7f8580', pool: '#c2c9cc', size: 1.2, gnd: [.10, .09, .075], sky: [.50, .53, .57], cloud: 1, star: 0, disc: 0 },
    { az: 262, el: 40, sunC: [2.6, 2.4, 2.05], top: '#3f7cc0', hor: '#c4d9e6', low: '#a3ab98', pool: '#eef5f6', size: .8, gnd: [.16, .13, .09], sky: [.42, .50, .62], cloud: .45, star: 0, disc: 1 },
    { az: 300, el: 9, sunC: [2.3, 1.25, .70], top: '#4b6592', hor: '#e2b18c', low: '#8c7a6a', pool: '#ffd2a0', size: .8, gnd: [.09, .07, .05], sky: [.26, .29, .38], cloud: .35, star: 0, disc: 1 },
    { az: 98, el: 34, sunC: [.13, .17, .26], top: '#060b19', hor: '#1a2740', low: '#0b0f17', pool: '#33476a', size: .7, gnd: [.010, .011, .014], sky: [.040, .056, .092], cloud: .3, star: 1, disc: .5 },
    { az: 62, el: 4.5, sunC: [2.1, 1.56, 1.12], top: '#5d7da6', hor: '#efc79c', low: '#a08c74', pool: '#ffeac4', size: .55, gnd: [.10, .078, .05], sky: [.34, .36, .44], cloud: .42, star: 0, disc: 1 },
  ],
  // in the ground: no sky, a soft lamp from the upper left behind you, and the dark earth all round
  UNDER: { sun: [-.52, .66, .56], sunC: [1.75, 1.55, 1.30], top: '#241911', hor: '#2a1d13', low: '#120b07', pool: '#4a3524', size: 1.1, at: [0, .05, -1], gnd: [.075, .052, .034], sky: [.20, .175, .15] },
  uSky: { value: new THREE.Vector4(0, 0, 1, 0) },   // (clouds, stars, the sun's disc, how far one is in the ground)
  shader: `
vec3 skyOver(vec3 c, vec3 d) {
  float up = smoothstep(0.0, 0.05, d.y) * (1.0 - uSky.w); if (up < 0.004) return c;
  vec2 q = d.xz / (d.y + 0.12); float t = uT * 0.0012;
  float a = texture(uGrain, vec3(q * 0.055 + vec2(t, 0.3), 2.0)).z, b = texture(uGrain, vec3(q * 0.17 + vec2(1.7 * t, 0.1), 2.0)).z, e = texture(uGrain, vec3(q * 0.43 + 0.5, 2.0)).z, m = 0.58 * a + 0.28 * b + 0.14 * e;
  float k = smoothstep(0.62 - 0.36 * uSky.x, 0.80 - 0.22 * uSky.x, m) * smoothstep(0.02, 0.22, d.y) * min(1.0, 1.4 * uSky.x), s = max(dot(d, uPoolD.xyz), 0.0);
  vec3 lit = uHor * 0.85 + uKeyC * (0.05 + 0.16 * pow(s, 6.0));
  c += (vec3(1.0, 0.93, 0.8) * 14.0) * uSky.z * smoothstep(0.99990, 0.99995, s) * (1.0 - 0.9 * k) + uKeyC * (0.10 * uSky.z) * exp2((s - 1.0) * 900.0);
  c = mix(c, lit * (0.75 + 0.5 * m), k * 0.72 * up);
  if (uSky.y > 0.01) { vec3 p = d * 90.0, i = floor(p); vec3 h = fract(sin(vec3(dot(i, vec3(127.1, 311.7, 74.7)), dot(i, vec3(269.5, 183.3, 246.1)), dot(i, vec3(113.5, 271.9, 124.6)))) * 43758.5453); float r = length(fract(p) - 0.25 - 0.5 * h); c += vec3(0.8, 0.88, 1.0) * (step(0.965, h.x) * smoothstep(0.10, 0.02, r) * (0.15 + 0.8 * h.y * h.y) * uSky.y * (1.0 - k) * smoothstep(0.02, 0.25, d.y)); }
  return c;
}`,
};
SETS.sky = function (K) {
  const { THREE } = K, set = K.newSet('sky'); FX.of(set); TRIP.level(set, SETS.sky.world);
  const H = SKY.HOURS.map(h => FX.moodSet(Object.assign({}, h, { sun: WORLD.dir(h.az, h.el) }))), Un = FX.moodSet(SKY.UNDER), M = Float64Array.from(H[0]), n = M.length, u = SKY.uSky.value;
  // rain: fine streaks about the seat, falling (view units, so the same at every width there is rain)
  const N = 700, r = FORM.rng(31), uR = { value: new THREE.Vector4() }, uUpS = FX.u.uUp;
  const rain = FX.links(set, N, { minPx: .55, maxPx: 1.6, light: .30, order: 70, depth: false, uniforms: { uR }, head: 'uniform vec4 uR;', move: `
    { vec3 c = vec3(iA.x, 0.0, iA.z), up = uUp; float y = fract(iA.y - uT * uR.y * (0.8 + 0.4 * iAux.z)) * 5.0 - 2.2; vec3 X = normalize(cross(up, vec3(0.0, 0.0, 1.0))), Z = cross(X, up); A = X * c.x + Z * c.z + up * y; B = A + up * uR.z; Ta = up; Tb = up; light *= step(iAux.z, uR.x) * (1.0 - uR.w); }` });
  for (let i = 0; i < N; i++) { let x, z; do { const a = 6.2832 * r(), q = .5 + 5.5 * Math.sqrt(r()); x = q * Math.cos(a); z = q * Math.sin(a) * .8 - 1.8; } while (Math.hypot(x, z - 3.1) < 2);   // (none falls where you sit)
    rain.at.iA.set([x, r(), z, .0022], 4 * i); rain.at.iB.set([0, 0, 0, .0022], 4 * i); rain.at.iCol.set([215, 222, 230, 255], 4 * i); rain.at.iAux[4 * i + 2] = 255 * r(); } rain.sent(); rain.name = 'rain'; set.group.add(rain);
  return Object.assign(set, { params: { trip_at: 0, sky_hour: 0, sky_under: 0, sky_rain: 0 }, mood: M, labels: [], anchors: { origin: [0, 0, 0] }, cam: { default: [0, 0, 3.6, 0, 0, 0] },
    update(S) {
      set.level.put(S); const h = Math.min(4.999, Math.max(0, S.sky_hour)), i = Math.floor(h), k = h - i, a = H[i], b = H[i + 1], d = FORM.sm(0, 1, S.sky_under);
      for (let c = 0; c < n; c++) { const v = a[c] + (b[c] - a[c]) * k; M[c] = v + (Un[c] - v) * d; }
      const p = SKY.HOURS[i], q = SKY.HOURS[i + 1]; u.set(p.cloud + (q.cloud - p.cloud) * k, p.star + (q.star - p.star) * k, p.disc + (q.disc - p.disc) * k, d);
      const w = set.level.w; uR.value.set(S.sky_rain, 9 * Math.min(1.6, .35 / Math.max(w, .02)) * .35, .16, FORM.sm(.05, .02, w)); rain.visible = S.sky_rain > .01 && uR.value.w < 1;
    } });
};
SETS.sky.prep = () => FX.prep();
SETS.sky.world = { unit: 1, at: [0, 0, 0] };
