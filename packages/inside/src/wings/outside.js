// The way down from the living globe to the hall's roof, and up again: the trunk above the hall (src/SPEC.md, section 2 and
// section 5), as pure functions of one number. No three.js and no giver in here: node can read it (test-outside.mjs), the
// two outer wings (globe.js, vienna.js) and the driver page (outside.html) go by it.
//   Z        log10 of the picture's width in metres. lw, the film layer's: log10 metres a view unit, Z - .30 on every device
//   OUTSIDE.pose(Z, o)   { Z, D, lw, w, f, q, k .. }: what is looked at (metres, the hall's frame: x right, y up, z towards you,
//            the origin on the hall's floor), a view unit in metres, the turn [x, y, z, w]; D: dive3's own zoom number for it (in a
//            headset its unit was .36 m, ours is .45: what it draws and when goes by the size a thing has in the room).
//            o: { xr, turned: 0 to 1, how far the ball has turned from where somebody left it till Vienna faces you (a stretch of the
//            rail of its own, before the picture narrows), held: where it was left, a turn of the hall's frame (OUTSIDE.face), az: degrees more }
//   OUTSIDE.SUN          the one evening the whole world stands at: the sun's bearing and height over Vienna, degrees
//   OUTSIDE.sun          the same as a direction in the Earth's own frame (y the north pole, lon 0 = +x, 90 E = -z)
//   OUTSIDE.toHall(v), .toEarth(v)   a direction from the Earth's own frame into the hall's, and back
//   OUTSIDE.face(lat, lon)           the turn that brings a place to face you, north up;  OUTSIDE.apart(a, b) two turns, degrees between them
const OUTSIDE = (() => {
  const D = Math.PI / 180, R = 6371000, LAT = 48.2155, LON = 16.39464, HEAD = 47;
  // where each thing changes, Z: from, to
  const AT = {
    top: 7.2, topXR: 7.0,          // the far stop
    land: [7.15, 6.6],             // what is looked at goes from the ball's middle to its ground
    level0: [7.0, 6.6],            // in a headset the ball, till then leaning so that Vienna faces you, comes to lie level under you
    relief: [6.72, 6.36],          // the mountains, twenty times too high, sink to dive3's
    like: [6.70, 6.34],            // the living Earth's light and clouds become the other's
    life: [6.40, 6.33],            // ships, planes, routes go
    swap: [6.30, 6.21], swapc: [6.23, 6.15],   // one Earth gives way to the other: its ground, its clouds and air
    hold: 1.4,                     // from here on a page turns no further: the hall's own heading
    level: [1.35, .35],            // a page's view comes down from 55 degrees to the figures' height
    seat: [.8, .15],               // a headset's focus leaves the ground for the figures
    stop: .32, stopXR: .15,        // the figures
  };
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
  // a page's height over the ground it looks at: straight down till Z 6, 55 degrees from Z 4 on (dive3's diveTilt), then down to the figures' own (8 degrees)
  const tilt = Z => { const a = Z >= 6 ? 90 : Z <= 4 ? 55 : 55 + 35 * step((Z - 4) / 2); return a + (8 - a) * on(AT.level, Z, step); };
  const az = Z => Math.min(HEAD, 8 * (7.3 - Z));   // (a page's slow turn, dive3's own eight degrees a decade; it has come to the hall's heading by Z 1.4)
  const MID = [0, .98, 0];   // (what the last stop looks at: between the figures, at the height of their hearts)
  const LEAN = 60;   // (degrees: a headset looks down on the ball from 30 over the level)
  function pose(Z, o = {}) {
    const xr = !!o.xr, k = on(AT.land, Z), l = lw(Z), w = Math.pow(10, l);
    // in a headset the ground lies level and never turns; on a page it is seen from above
    let q = xr ? about(1, 0, 0, LEAN * (1 - on(AT.level0, Z))) : mul(about(1, 0, 0, tilt(Z)), about(0, 1, 0, az(Z) - HEAD));
    if (o.held && o.turned < 1) q = slerp(o.held, q, o.turned || 0); if (o.az) q = mul(q, about(0, 1, 0, o.az));
    const u = xr ? on(AT.seat, Z, step) : on([1.35, .30], Z, step), f = k < 1 ? [0, -R * (1 - k), 0] : [MID[0] * u, MID[1] * u, MID[2] * u];
    return { Z, D: xr ? Z - GIVER : Z, lw: l, w, f, q, k, xr, az: xr ? HEAD : az(Z) + (o.az || 0), relief: 1 - on(AT.relief, Z, step), life: 1 - on(AT.life, Z, step), like: on(AT.like, Z, step), swap: on(AT.swap, Z, step), swapc: on(AT.swapc, Z, step) };
  }
  const apart = (a, b) => 2 * Math.acos(Math.min(1, Math.abs(a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]))) / D;
  // one summer evening, from the globe to the meadow: about six on 8 August, the sun due west and 22 degrees up, as the park's own shadows have it (dive3's
  // park-sun.mjs). dive3's sun climbs as it falls, from 4 degrees over the plain to 22 over the park; ours stands still
  const SUN = [270, 22];
  const bearing = (brg, up) => { const b = brg * D, e = up * D, s = Math.cos(e) * Math.sin(b), c = Math.cos(e) * Math.cos(b), u = Math.sin(e); return V.E.map((x, i) => x * s + V.N[i] * c + V.U[i] * u); }, sun = bearing(...SUN);
  // the house on the meadow, its outside in the hall's frame, metres [x, x, z, z], and how far off a place of dive3's park is (e east, s south of the spot): what stands nearer than CLEAR has gone
  const HOUSE = [-16.4, 16.4, -16.4, 18.4], CLEAR = 20, clear = (e, s) => { const x = e * ch + s * sh, z = -e * sh + s * ch, u = Math.max(HOUSE[0] - x, x - HOUSE[1]), v = Math.max(HOUSE[2] - z, z - HOUSE[3]); return u > 0 && v > 0 ? Math.hypot(u, v) : Math.max(u, v); };
  return { HOUSE, CLEAR, clear, R, LAT, LON, HEAD, AT, D, dir, frame, face, toHall, toEarth, X, Y, W, lw, z, pose, SUN, sun, bearing, apart, tilt, az, on, step, ease, mul, about, rot, slerp };
})();
if (typeof module !== 'undefined') module.exports = { OUTSIDE };
