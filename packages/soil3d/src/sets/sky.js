// The one light of the story: the hour over the field (sky_hour), the ground round you once you are in it (sky_under), rain (sky_rain). It is always there, at every scale, and carries the
// mood everything is lit by (sets/look.js, FX); the smallest scales lay their own over it. The sky itself is the story's backdrop (FX.stage, which takes SKY's shader): clouds, stars, the sun and the moon.
//   HOURS: 0 dawn, 1 rain, 2 noon, 3 evening, 4 night, 5 sunrise. az, el: where the sun (at night the moon) stands, degrees from north and over the horizon (the view looks to WORLD.HEADING, north-east)
//   sky_hour runs between two of them; sky_under 0 to 1; sky_rain 0 to 1
const SKY = {
  HOURS: [
    { az: 62, el: 6, sunC: [2.1, 1.56, 1.12], top: '#5d7da6', hor: '#efc79c', low: '#a08c74', pool: '#ffeac4', size: .55, gnd: [.10, .078, .05], sky: [.34, .36, .44], cloud: .50, star: 0, disc: 1 },
    { az: 120, el: 48, sunC: [.50, .52, .55], top: '#89949f', hor: '#b7bec2', low: '#7f8580', pool: '#c2c9cc', size: 1.2, gnd: [.10, .09, .075], sky: [.50, .53, .57], cloud: 1, star: 0, disc: 0 },
    { az: 140, el: 42, sunC: [2.6, 2.38, 2.02], top: '#3973b6', hor: '#c2d7e4', low: '#a9b3a6', pool: '#b9d2df', size: .5, gnd: [.15, .13, .09], sky: [.40, .48, .60], cloud: .46, star: 0, disc: 1 },
    { az: 300, el: 9, sunC: [2.3, 1.25, .70], top: '#4b6592', hor: '#e2b18c', low: '#8c7a6a', pool: '#ffd2a0', size: .8, gnd: [.09, .07, .05], sky: [.26, .29, .38], cloud: .42, star: 0, disc: 1 },
    { az: 109, el: 18, sunC: [.15, .19, .28], top: '#060b19', hor: '#1c2a45', low: '#0b0f17', pool: '#33476a', size: .6, gnd: [.010, .011, .014], sky: [.040, .056, .092], cloud: .30, star: 1, disc: .5 },
    { az: 62, el: 3.7, sunC: [2.35, 1.42, .82], top: '#4d6a9a', hor: '#dca077', low: '#94796a', pool: '#ffc27a', size: .30, gnd: [.10, .078, .05], sky: [.34, .35, .43], cloud: .72, star: 0, disc: 1 },
  ],
  // in the ground: no sky, a soft lamp from the upper left behind you, and the dark earth all round
  UNDER: { sun: [-.52, .66, .56], sunC: [1.75, 1.55, 1.30], top: '#241911', hor: '#2a1d13', low: '#120b07', pool: '#4a3524', size: 1.1, at: [0, .05, -1], gnd: [.075, .052, .034], sky: [.20, .175, .15] },
  uSky: { value: new THREE.Vector4(0, 0, 1, 0) },   // (clouds, stars, the sun's disc, how far one is in the ground)
  // the stars that are really there: the bright ones over Tsukuba (36.05 north) half an hour past one in the first nights of June, when the half moon has just come up in the east (18.9 hours of star time):
  // [right ascension in hours, declination in degrees, magnitude, how warm its light is, 0 to 1]
  STARS: [[.675, 56.5, 2.2, .7], [.153, 59.2, 2.3, .4], [.945, 60.7, 2.2, 0], [1.430, 60.2, 2.7, .2], [1.907, 63.7, 3.3, 0], [2.530, 89.3, 2, .5], [21.310, 62.6, 2.5, .2], [21.478, 70.6, 3.2, 0], [23.656, 77.6, 3.2, .7], [22.828, 66.2, 3.5, .7], [22.181, 58.2, 3.4, .8],
    [.140, 29.1, 2.1, 0], [1.162, 35.6, 2.1, 1], [2.065, 42.3, 2.1, .8], [.655, 30.9, 3.3, .8], [23.063, 28.1, 2.4, 1], [23.079, 15.2, 2.5, 0], [.220, 15.2, 2.8, 0], [21.736, 9.9, 2.4, .9], [22.717, 30.2, 2.9, .6], [3.405, 49.9, 1.8, .4], [3.136, 41, 2.1, 0], [3.964, 40, 2.9, 0], [3.902, 31.9, 2.8, 0], [3.080, 53.5, 2.9, .5], [3.715, 47.8, 3, 0],
    [20.690, 45.3, 1.25, .1], [20.371, 40.3, 2.2, .5], [20.770, 34, 2.5, .8], [19.750, 45.1, 2.9, 0], [19.512, 28, 3.1, .8], [18.616, 38.8, 0, 0], [18.835, 33.4, 3.5, 0], [18.982, 32.7, 3.2, 0], [19.846, 8.9, .8, .2], [19.771, 10.6, 2.7, .9], [19.090, 13.9, 3, 0], [22.961, -29.6, 1.2, .1], [2.120, 23.5, 2, .9], [1.911, 20.8, 2.6, .2],
    [11.062, 61.8, 1.8, .7], [11.031, 56.4, 2.4, 0], [11.897, 53.7, 2.4, 0], [12.257, 57, 3.3, 0], [12.900, 56, 1.8, 0], [13.399, 54.9, 2.2, 0], [13.792, 49.3, 1.9, 0], [14.845, 74.2, 2.1, .9], [15.345, 71.8, 3, .1], [17.943, 51.5, 2.2, 1], [17.507, 52.3, 2.8, .6], [16.400, 61.5, 2.7, .6], [16.688, 31.6, 2.8, .4], [16.504, 21.5, 2.8, .6], [17.582, 12.6, 2.1, .2], [15.578, 26.7, 2.2, 0], [14.261, 19.2, 0, .9], [16.490, -26.4, 1.1, 1], [2.319, -3, 3, 1], [.726, -18, 2, .8]],
  STAR_TIME: 18.9, NORTH: 36.05,
  // the clouds are one sheet, a kilometre or two up: how thick it is comes from one tile at three sizes, and the tile's own slopes say which side of a cloud the sun strikes (no second look towards the sun).
  // By day they stand in heaps, at dawn and in the evening they lie in bars across the sun, in the rain they are all there is
  shader: `
vec3 skyOver(vec3 c, vec3 d) {
  float up = smoothstep(0.0, 0.012, d.y) * (1.0 - uSky.w); if (up < 0.004) return c;
  vec3 L = uPoolD.xyz; float s = dot(d, L), warm = smoothstep(0.26, 0.46, (uKeyC.r - uKeyC.b) / max(uKeyC.r, 1e-3)) * (1.0 - uSky.y), rain = smoothstep(0.75, 1.0, uSky.x), t = uT * 0.0010;
  vec2 q = d.xz / (d.y + 0.09), ax = normalize(L.xz + vec2(1e-4, 0.0)), qa = vec2(dot(q, ax), dot(q, vec2(-ax.y, ax.x)));
  vec2 p = mix(q * 0.050, vec2(qa.x * 0.085, qa.y * 0.021) + 0.02 * sin(qa.yx * 0.9), warm);
  float lo = max(0.0, log2(0.32 / (d.y + 0.09))); vec4 A = textureLod(uGrain, vec3(p + vec2(t, 0.31), 2.0), 4.2 + 0.5 * lo), B = textureLod(uGrain, vec3(p * 2.3 + vec2(2.0 * t, 0.12), 0.0), 3.0 + lo), C = textureLod(uGrain, vec3(p * 7.1 + vec2(0.52, 3.0 * t), 0.0), 1.9 + lo);
  float m = 0.56 * A.z + 0.29 * B.z + 0.15 * C.z, th = mix(0.585, 0.40, uSky.x), k = smoothstep(th - 0.02 - 0.05 * warm, th + 0.13, m);
  vec2 g = (A.xy - 0.5) * 1.5 + (B.xy - 0.5) * 1.1 + (C.xy - 0.5) * 0.5, sd = mix(ax, vec2(1.0, 0.0), warm); float side = clamp(0.5 - 1.6 * dot(g, sd), 0.0, 1.0), deep = smoothstep(th, th + 0.26, m);
  k *= mix(smoothstep(0.03, 0.20, d.y), smoothstep(0.012, 0.075, d.y) * 0.9, warm); float near = exp2((s - 1.0) * 5.0);
  vec3 lit = mix(uHor * 0.80 + uKeyC * (0.10 + 0.16 * near), uKeyC * mix(vec3(0.30, 0.18, 0.21), vec3(0.62, 0.42, 0.27), near), warm), dim = mix(uHor * 0.62 + uTop * 0.20, uHor * vec3(0.42, 0.36, 0.44) + uTop * 0.25, warm); dim = mix(dim, uHor * 0.66, rain);
  c *= mix(vec3(1.0), mix(vec3(0.74, 0.74, 0.92), vec3(1.0), smoothstep(-0.7, 0.75, s)), warm * smoothstep(0.0, 0.10, d.y));
  c += uKeyC * mix(vec3(1.0), vec3(1.0, 0.80, 0.52), warm) * ((0.10 * exp2((s - 1.0) * 900.0) + warm * (0.34 * exp2((s - 1.0) * 420.0) + 0.16 * exp2((s - 1.0) * 60.0))) * (uSky.z < 0.02 ? 0.0 : 1.0) * (1.0 - uSky.y));
  if (uSky.y > 0.02) c += vec3(0.62, 0.72, 0.92) * (uSky.y * (0.040 * exp2((s - 1.0) * 3200.0) + 0.022 * exp2((s - 1.0) * 170.0)));   // (the moon's own haze)
  c = mix(c, mix(lit, dim, clamp(mix(side, 1.0 - side, 0.0) * (0.35 + 0.75 * deep), 0.0, 1.0) * (1.0 - 0.45 * rain) + 0.45 * rain * deep), k * mix(0.86, 0.92, warm) * up);
  if (s > 0.9995 && uSky.z > 0.02) {
    vec3 X = normalize(cross(vec3(0.0, 1.0, 0.0), L)), Y = cross(L, X); vec2 o = vec2(dot(d, X), dot(d, Y)) / 0.0062; float r = length(o), w = fwidth(r), e = clamp((1.0 - r) / max(w, 1e-3) + 0.5, 0.0, 1.0);
    if (uSky.y > 0.02) { float z = sqrt(max(1.0 - r * r, 0.0)), l = smoothstep(-0.05, 0.25, dot(vec3(o, z), vec3(0.80, -0.55, 0.22))), sea = smoothstep(0.36, 0.62, texture(uGrain, vec3(o * 0.11 + 0.37, 2.0), 1.0).z); c = mix(c, vec3(1.05, 1.02, 0.91) * mix(0.42, 1.0, sea) * (0.72 + 0.28 * l), l * e * uSky.y * (1.0 - 0.8 * k)); }   // (its dark side is the sky before it)
    else { vec3 disc = mix(vec3(14.0, 13.0, 11.0), vec3(9.0, 4.6, 1.30) * (0.70 + 0.30 * sqrt(max(1.0 - r * r, 0.0))), warm); c = mix(c, disc, e * min(1.0, uSky.z) * (1.0 - 0.72 * k) * up); }
  }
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
  // the stars, far off in the directions they really have (compass and height worked out from the star time)
  const nS = SKY.STARS.length, uSt = { value: 0 }, stars = FX.glow(set, nS, { light: 1, fall: 9, order: 61, uniforms: { uSt }, head: 'uniform float uSt;', move: 'light *= uSt * (0.86 + 0.14 * sin(uT * (5.0 + 3.0 * fract(iPos.x * 7.3)) + iPos.z)) * smoothstep(0.02, 0.22, normalize(iPos.xyz).y);' });
  SKY.STARS.forEach(([ra, dec, mag, warm], i) => { const D = WORLD.D, ha = (SKY.STAR_TIME - ra) * 15 * D, de = dec * D, la = SKY.NORTH * D, sa = Math.sin(la) * Math.sin(de) + Math.cos(la) * Math.cos(de) * Math.cos(ha), el = Math.asin(sa), az = Math.atan2(-Math.cos(de) * Math.sin(ha), Math.sin(de) * Math.cos(la) - Math.cos(de) * Math.cos(ha) * Math.sin(la)), v = WORLD.dir(az / D, el / D), b = Math.pow(10, -.4 * (mag - 1.5) * .62); stars.at.iPos.set([v[0] * 150, v[1] * 150, v[2] * 150, .34 * Math.pow(b, .38)], 4 * i); stars.at.iCol.set([255 * (.86 + .14 * warm), 238, 255 * (1 - .28 * warm), 255 * Math.min(1, .62 * b)], 4 * i); }); stars.sent(); stars.name = 'stars'; set.group.add(stars);
  return Object.assign(set, { params: { trip_at: 0, sky_hour: 0, sky_under: 0, sky_rain: 0 }, mood: M, labels: [], anchors: { origin: [0, 0, 0] }, cam: { default: [0, 0, 3.6, 0, 0, 0] },
    update(S) {
      set.level.put(S); const h = Math.min(4.999, Math.max(0, S.sky_hour)), i = Math.floor(h), k = h - i, a = H[i], b = H[i + 1], d = FORM.sm(0, 1, S.sky_under);
      for (let c = 0; c < n; c++) M[c] = a[c] + (b[c] - a[c]) * k;
      // (into the night and out of it the sky itself darkens by its share, not by steps: else it stays bright to the last over a field that is long dark. What it gives the field goes evenly)
      if (i > 2) for (let c = 0; c < 12; c++) M[c] += .85 * (Math.pow(Math.max(a[c], 1e-3), 1 - k) * Math.pow(Math.max(b[c], 1e-3), k) - M[c]);
      // (between the evening and the night the light does not travel along the sky: the sun's goes out where it set, greyer and greyer, and then the moon's comes up where the moon is)
      if (i === 3) { const m = k < .5 ? a : b, f = Math.pow(Math.abs(2 * k - 1), k < .5 ? 1.7 : 1), g = (m[19] + m[20] + m[21]) / 3; for (let c = 9; c < 19; c++) M[c] = m[c] * (c < 12 ? f : 1); for (let c = 19; c < 22; c++) M[c] = f * (g + (m[c] - g) * f); }
      if (i > 2) for (let c = 0; c < 3; c++) { const g = 4 * k * (1 - k) * M[3 + c]; M[25 + c] += .62 * g; M[22 + c] += .10 * g; }   // (the glow over the horizon, once the sun is under it, is what the field still has)
      if (d) for (let c = 0; c < n; c++) M[c] += (Un[c] - M[c]) * d;
      const p = SKY.HOURS[i], q = SKY.HOURS[i + 1]; u.set(p.cloud + (q.cloud - p.cloud) * k, p.star + (q.star - p.star) * k, p.disc + (q.disc - p.disc) * k, d);
      uSt.value = u.y * (1 - d); stars.visible = uSt.value > .01 && FX.u.uAR.value < .5; { const Q = TRIP.last.q; stars.quaternion.set(Q[0], Q[1], Q[2], Q[3]); stars.position.set(0, 0, 3.6); }
      const w = set.level.w; uR.value.set(S.sky_rain, 9 * Math.min(1.6, .35 / Math.max(w, .02)) * .35, .16, FORM.sm(.05, .02, w)); rain.visible = S.sky_rain > .01 && uR.value.w < 1 && S.sky_under < .5;
    } });
};
SETS.sky.prep = () => FX.prep();
SETS.sky.world = { unit: 1, at: [0, 0, 0] };
