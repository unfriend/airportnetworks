// The way down from the living globe to the hall's roof, and up again: the trunk above the hall (src/SPEC.md, section 2 and
// section 5), as pure functions of one number. No three.js and no giver in here: node can read it (test-outside.mjs), the
// two outer wings (globe.js, vienna.js) and the driver page (outside.html) go by it.
//   Z        log10 of the picture's width in metres. lw, the film layer's: log10 metres a view unit, Z - .30 on every device
//   OUTSIDE.pose(Z, o)   { Z, D, lw, w, f, q, k .. }: what is looked at (metres, the hall's frame: x right, y up, z towards you,
//            the origin on the hall's floor), a view unit in metres, the turn [x, y, z, w]: the camera stands 3.6 view units before it, a headset's seat 2.8, and looks level; D: dive3's own zoom number for it (in a
//            headset its unit was .36 m, ours is .45: what it draws and when goes by the size a thing has in the room).
//            o: { xr, eye: a headset's eyes over the real floor, metres (1.4), turned: 0 to 1, how far the ball has turned from where somebody left it till Vienna faces you (a stretch of the
//            rail of its own, before the picture narrows), held: where it was left, a turn of the hall's frame (OUTSIDE.face), az: degrees more }
//   OUTSIDE.seen(V)      the same for the view as the story has it (V: { lw, f, q, xr })
//   OUTSIDE.keys(o)      the same way as rows [lw, f, pitch, yaw] for a rail (sets/tree.js);  OUTSIDE.eyeOf(P)   where the eye is
//   OUTSIDE.stands(lw)   how many times further off, and larger, a headset's view stands than its seat says: 1 in the hall, about 3 outdoors
//   OUTSIDE.SUN          the one evening the whole world stands at: the sun's bearing and height over Vienna, degrees
//   OUTSIDE.sun          the same as a direction in the Earth's own frame (y the north pole, lon 0 = +x, 90 E = -z)
//   OUTSIDE.toHall(v), .toEarth(v)   a direction from the Earth's own frame into the hall's, and back
//   OUTSIDE.face(lat, lon)           the turn that brings a place to face you, north up;  OUTSIDE.apart(a, b) two turns, degrees between them
const OUTSIDE = (() => {
  const D = Math.PI / 180, R = 6371000, LAT = 48.2155, LON = 16.39464, HEAD = 47;
  // where each thing changes, Z: from, to
  const AT = {
    top: 7.2, topXR: 7.05,         // the far stop
    land: [7.3, 6.32],             // what is looked at goes from the ball's middle to its ground
    level0: [7.05, 6.3],           // in a headset the ball, till then at the height of your eyes, north up, Vienna facing you, comes to lie level under you
    relief: [6.72, 6.36],          // the mountains, twenty times too high, sink to dive3's
    like: [6.70, 6.34],            // the living Earth's light and clouds become the other's
    life: [6.40, 6.33],            // ships, planes, routes go
    swap: [6.30, 6.21], swapc: [6.27, 6.03],   // one Earth gives way to the other: its ground, its clouds and air
    roof: 3.4, lid: [1.5, 1.1],    // the house is there; its roof light slides open
    park: .68,                     // the eye is in: the park goes
    stop: .32, stopXR: .30,        // the figures (lw .02; in a headset 0)
  };
  const WHOLE = .383;   // (with the real room behind it: from here on, lw, the whole house stands, sets/hall.js, and the park outside is there, vienna.js)
  const step = x => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x)), ease = x => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * x * (x * (6 * x - 15) + 10));
  const on = (r, Z, f = ease) => f((r[0] - Z) / (r[0] - r[1]));   // (0 above r[0], 1 below r[1])
  const UNIT = Math.log10(2), GIVER = Math.log10(.45 / .36), lw = Z => Z - UNIT, z = l => l + UNIT;
  // ---- frames
  const dir = (la, lo) => { const a = la * D, b = lo * D, c = Math.cos(a); return [c * Math.cos(b), Math.sin(a), -c * Math.sin(b)]; };
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = v => { const l = Math.hypot(...v); return v.map(x => x / l); };
  const frame = (la, lo) => { const U = dir(la, lo), E = unit(cross([0, 1, 0], U)); return { U, E, N: cross(U, E) }; }, V = frame(LAT, LON);
  const sh = Math.sin(HEAD * D), ch = Math.cos(HEAD * D), X = V.E.map((e, i) => e * ch - V.N[i] * sh), Y = V.U, W = V.E.map((e, i) => -e * sh - V.N[i] * ch);   // (the hall's axes in the Earth's frame: -z looks to the bearing)
  const toHall = v => [dot(v, X), dot(v, Y), dot(v, W)], toEarth = v => [0, 1, 2].map(i => X[i] * v[0] + Y[i] * v[1] + W[i] * v[2]);
  // ---- turns, [x, y, z, w]
  const mul = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
  const about = (x, y, z, deg) => { const s = Math.sin(deg * D / 2); return [x * s, y * s, z * s, Math.cos(deg * D / 2)]; };
  const rot = (q, v) => { const [x, y, z, w] = q, tx = 2 * (y * v[2] - z * v[1]), ty = 2 * (z * v[0] - x * v[2]), tz = 2 * (x * v[1] - y * v[0]); return [v[0] + w * tx + y * tz - z * ty, v[1] + w * ty + z * tx - x * tz, v[2] + w * tz + x * ty - y * tx]; };
  function rows(a, b, c) {   // (the turn whose rows these are)
    const m = [...a, ...b, ...c], t = m[0] + m[4] + m[8]; let s;
    if (t > 0) { s = Math.sqrt(t + 1) * 2; return [(m[7] - m[5]) / s, (m[2] - m[6]) / s, (m[3] - m[1]) / s, s / 4]; }
    if (m[0] > m[4] && m[0] > m[8]) { s = Math.sqrt(1 + m[0] - m[4] - m[8]) * 2; return [s / 4, (m[1] + m[3]) / s, (m[2] + m[6]) / s, (m[7] - m[5]) / s]; }
    if (m[4] > m[8]) { s = Math.sqrt(1 + m[4] - m[0] - m[8]) * 2; return [(m[1] + m[3]) / s, s / 4, (m[5] + m[7]) / s, (m[2] - m[6]) / s]; }
    s = Math.sqrt(1 + m[8] - m[0] - m[4]) * 2; return [(m[2] + m[6]) / s, (m[5] + m[7]) / s, s / 4, (m[3] - m[1]) / s];
  }
  function slerp(a, b, k) { let c = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]; if (c < 0) { b = b.map(v => -v); c = -c; } if (c > .99999) { const r = a.map((v, i) => v + (b[i] - v) * k), l = Math.hypot(...r); return r.map(v => v / l); } const t = Math.acos(c), s = Math.sin(t), p = Math.sin((1 - k) * t) / s, q = Math.sin(k * t) / s; return a.map((v, i) => p * v + q * b[i]); }
  // the ball upright, north up, a place facing you: as a turn of the hall's frame
  const face = (la, lo) => { const F = frame(la, lo); return rows(toHall(F.E), toHall(F.N), toHall(F.U)); };

  // ---- the way
  // a cubic through rows [x, y, ..], no corner in it, still at both ends: its column c at x
  function through(L, c = 1) {
    const n = L.length, X = L.map(r => r[0]), Yy = L.map(r => r[c]), h = X.slice(1).map((x, i) => x - X[i]), M = Array(n).fill(0), u = Array(n).fill(0), g = Array(n).fill(0);
    u[0] = .5; g[0] = 3 / h[0] * ((Yy[1] - Yy[0]) / h[0]);
    for (let i = 1; i < n - 1; i++) { const p = 2 * (X[i + 1] - X[i - 1]) - h[i - 1] * u[i - 1]; u[i] = h[i] / p; g[i] = (6 * ((Yy[i + 1] - Yy[i]) / h[i] - (Yy[i] - Yy[i - 1]) / h[i - 1]) - h[i - 1] * g[i - 1]) / p; }
    { const k = h[n - 2]; M[n - 1] = (-6 * (Yy[n - 1] - Yy[n - 2]) / k - k * g[n - 2]) / (k * (2 - u[n - 2])); } for (let i = n - 2; i >= 0; i--) M[i] = g[i] - u[i] * M[i + 1];
    return x => { if (x <= X[0]) return Yy[0]; if (x >= X[n - 1]) return Yy[n - 1]; let i = 0; while (X[i + 1] < x) i++; const t = x - X[i], k = h[i]; return Yy[i] + t * ((Yy[i + 1] - Yy[i]) / k - k * (2 * M[i] + M[i + 1]) / 6) + t * t * M[i] / 2 + t * t * t * (M[i + 1] - M[i]) / (6 * k); };
  }
  // a page looks at the spot from this height, degrees over the level: straight down till Z 6, 55 degrees over the city (dive3's diveTilt), then lower and lower, so that it goes in by the roof light, to the figures' own 3.5. [lw, degrees]
  const PAGE = [[.02, 3.5], [.30, 20.5], [.52, 32.5], [.75, 39.5], [1.05, 45], [1.6, 50.5], [2.6, 54.3], [3.7, 55]], tiltAt = through(PAGE), tilt = Z => (Z >= 6 ? 90 : Z >= 4 ? 55 + 35 * step((Z - 4) / 2) : tiltAt(lw(Z)));
  const az = Z => Math.min(HEAD, 8 * (7.3 - Z));   // (a page's slow turn, dive3's own eight degrees a decade; it has come to the hall's heading by Z 1.4)
  // a headset's ground lies level and never turns; what goes is the seat over it: [lw, up, back], view units from the spot. .70 m under your eyes and 1.09 m ahead of them outdoors; steeper over the house,
  // so that nothing of it comes nearer than .40 m in the room; its roof light is passed in the middle, at lw .46; then to the hall's stop, its floor on the real floor (eye: metres from there to your eyes)
  const OVER = [1.556, 2.42], SEAT = eye => [[0, eye / .45, 2.8], [.25, 2.592, 3.347], [.5, 2.634, 3.217], [.75, 2.715, 2.729], [1, 2.491, 2.423], [1.3, 2.057, 2.249], [1.7, 1.633, 2.24], [2.1, ...OVER]], seats = new Map();
  const seat = eye => { let s = seats.get(eye); if (!s) { const L = SEAT(eye); seats.set(eye, s = [through(L, 1), through(L, 2)]); } return s; };
  // (a headset's globe: a ball of about a metre straight ahead, its near side a metre off; [how far off that is, view units, how far under the level its middle hangs, degrees], and how Vienna stands on it: 62 degrees round towards you, north up)
  const HANG = [2.3, 2], LEAN = 62;
  const BACK = { page: 3.6, xr: 2.8 };   // (how far before the camera what is looked at stands, view units: the film layer's)
  function pose(Z, o = {}) {
    const xr = !!o.xr, k = on(AT.land, Z), l = lw(Z), w = Math.pow(10, l), pitch = xr ? LEAN * (1 - on(AT.level0, Z)) : tilt(Z), yaw = xr ? -HEAD * (1 - on(AT.level0, Z)) : az(Z) - HEAD;
    let q = mul(about(1, 0, 0, pitch), about(0, 1, 0, yaw)), f = [0, -R * (1 - k), 0];
    if (xr) {
      const [up, back] = seat(o.eye || 1.6), t = 1 - on(AT.level0, Z), un = v => rot([-q[0], -q[1], -q[2], q[3]], v); let v;
      // (still a ball before you: its middle by how far off its near side is and how low it hangs, from the globe's place to where the ground lies under the seat)
      if (t > 0) { const r = R / w, y = up(l) + r, z0 = back(l), a = Math.atan2(y, z0), b = a + (HANG[1] * D - a) * t, g = Math.hypot(y, z0) - r, d = r + g + (HANG[0] - g) * t; v = un([0, Math.sin(b) * d, Math.cos(b) * d - BACK.xr]); f = [w * v[0], w * v[1] - R, w * v[2]]; }
      else { v = un([0, up(l), back(l) - BACK.xr]); f = f.map((x, i) => x + w * v[i]); }
    }
    else f[1] += .97 * on([1.6, .32], Z, step);
    if (o.held && o.turned < 1) q = slerp(o.held, q, o.turned || 0); if (o.az) q = mul(q, about(0, 1, 0, o.az));
    return { Z, D: xr ? Z - GIVER : Z, lw: l, w, f, q, k, xr, pitch, yaw, az: xr ? HEAD : az(Z) + (o.az || 0), relief: 1 - on(AT.relief, Z, step), life: 1 - on(AT.life, Z, step), like: on(AT.like, Z, step), swap: on(AT.swap, Z, step), swapc: on(AT.swapc, Z, step) };
  }
  // the same as the story gives it (V: lw, f, q, xr), wherever a hand has turned the view by then: one object, filled anew
  const _s = { Z: 0, D: 0, lw: 0, w: 1, f: null, q: null, k: 0, xr: false, az: 0, relief: 0, life: 0, like: 0, swap: 0, swapc: 0 };
  function seen(V) { const Z = z(V.lw), P = _s; P.Z = Z; P.xr = !!V.xr; P.D = P.xr ? Z - GIVER : Z; P.lw = V.lw; P.w = Math.pow(10, V.lw); P.f = V.f; P.q = V.q; P.k = on(AT.land, Z); P.az = HEAD + 2 * Math.atan2(V.q[1], V.q[3]) / D; P.relief = 1 - on(AT.relief, Z, step); P.life = 1 - on(AT.life, Z, step); P.like = on(AT.like, Z, step); P.swap = on(AT.swap, Z, step); P.swapc = on(AT.swapc, Z, step); return P; }
  // where the eye is, the hall's frame
  const eyeOf = P => { const v = rot([-P.q[0], -P.q[1], -P.q[2], P.q[3]], [0, 0, P.xr ? BACK.xr : BACK.page]); return P.f.map((x, i) => x + P.w * v[i]); };
  // Outdoors a headset's whole view stands further off, and is larger by as much, so that every angle stays what it is and only its depth grows: nothing of it, the clouds neither, comes nearer than CLEARS metres,
  // or a ball that grows goes through the panel, which hangs a metre off. 1 in the hall and as one goes in by its roof, where a metre is a metre: [lw, times]
  const CLEARS = 2.3, UNIT_M = .45, STANDS = (() => { const L = []; for (let l = 0; l < 6.99; l += .05) { const P = pose(z(Math.max(l, 2)), { xr: true }), e = eyeOf(P), near = (Math.hypot(e[0], e[1] + R, e[2]) - R * (1 + .012 * step((l - 5.4) / .6))) / P.w; L.push(1 + (Math.max(1, CLEARS / (UNIT_M * near)) - 1) * step((l - .95) / 1.15)); } return L; })();
  const stands = l => { const x = Math.min(STANDS.length - 1.001, Math.max(0, l / .05)), i = Math.floor(x); return STANDS[i] + (STANDS[i + 1] - STANDS[i]) * (x - i); };
  // the same way as a list of keys, from the ball down to the hall: [lw, what is looked at, pitch, yaw]
  const keys = (o = {}) => { const L = [], a = lw(o.xr ? AT.topXR : AT.top), z0 = o.xr ? 0 : .02, n = Math.round((a - z0) / .05); for (let i = 0; i <= n; i++) { const P = pose(z(a + (z0 - a) * i / n), o); L.push([P.lw, P.f, P.pitch, P.yaw]); } return L; };
  const apart = (a, b) => 2 * Math.acos(Math.min(1, Math.abs(a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]))) / D;
  // one summer evening, from the globe to the meadow: about six on 8 August, the sun due west and 22 degrees up, as the park's own shadows have it (dive3's
  // park-sun.mjs). dive3's sun climbs as it falls, from 4 degrees over the plain to 22 over the park; ours stands still
  const SUN = [270, 22];
  const bearing = (brg, up) => { const b = brg * D, e = up * D, s = Math.cos(e) * Math.sin(b), c = Math.cos(e) * Math.cos(b), u = Math.sin(e); return V.E.map((x, i) => x * s + V.N[i] * c + V.U[i] * u); }, sun = bearing(...SUN);
  // the house on the meadow, its outside in the hall's frame, metres [x, x, z, z], and how far off a place of dive3's park is (e east, s south of the spot): what stands nearer than CLEAR has gone
  const HOUSE = [-18.4, 18.4, -16.4, 20.4], CLEAR = 18, clear = (e, s) => { const x = e * ch + s * sh, z = -e * sh + s * ch, u = Math.max(HOUSE[0] - x, x - HOUSE[1]), v = Math.max(HOUSE[2] - z, z - HOUSE[3]); return u > 0 && v > 0 ? Math.hypot(u, v) : Math.max(u, v); };
  return { WHOLE, HOUSE, CLEAR, clear, BACK, eyeOf, stands, CLEARS, seen, keys, R, LAT, LON, HEAD, AT, D, dir, frame, face, toHall, toEarth, X, Y, W, lw, z, pose, SUN, sun, bearing, apart, tilt, az, on, step, ease, mul, about, rot, slerp };
})();
if (typeof module !== 'undefined') module.exports = { OUTSIDE };
