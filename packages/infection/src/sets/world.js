// One world, in metres (WORLD, TRIP): the whole story happens at one place on the Earth, the arrivals hall of Vienna's airport, and every
// scale of it lies where it really would: the globe under the hall's floor, the nose in the head of somebody who stands on it, a cell on
// that somebody's soft palate, a virus on the cell. The view is a pose of that world (what is looked at, how wide, from where), a
// pure function of one number, S.trip_at (story seconds along the way), so the shot has no cut and a jump gives the picture playing gives.
// A helpers file, not a set.
//   WORLD.CHI                 Chicago's airport on the ground, where the story begins
//   WORLD.R, SITE, HEADING    the Earth's radius; the spot on the soft palate (metres); which way the hall looks (degrees from north)
//   WORLD.dir(la, lo)         a place's direction from the Earth's middle, in the world's frame: x right, y up at the hall, z towards you
//   WORLD.face(la, lo)        the turn that brings a place to face you, north up
//   TRIP                      the way of the view through it: pose, level, drive ... (the engine's wayPath: tools/engine/SPEC.md, "The film layer"), and
//   TRIP.at(x, y, z)          a place in the nose, metres from SITE; TRIP.UM, NM: a millionth and a thousand-millionth of a metre
const WORLD = (() => {
  const D = Math.PI / 180, R = 6371000, LAT = 48.1206, LON = 16.5650, HEADING = 300;
  const ecef = (la, lo) => [Math.cos(la * D) * Math.cos(lo * D), Math.cos(la * D) * Math.sin(lo * D), Math.sin(la * D)];
  const frame = (la, lo) => ({ U: ecef(la, lo), N: [-Math.sin(la * D) * Math.cos(lo * D), -Math.sin(la * D) * Math.sin(lo * D), Math.cos(la * D)], E: [-Math.sin(lo * D), Math.cos(lo * D), 0] });
  const H = frame(LAT, LON), ch = Math.cos(HEADING * D), sh = Math.sin(HEADING * D), mix = (a, s, b, c) => a.map((v, i) => v * s + b[i] * c), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const X = mix(H.N, -sh, H.E, ch), Y = H.U, Z = mix(H.N, -ch, H.E, -sh), into = v => [dot(v, X), dot(v, Y), dot(v, Z)];
  const dir = (la, lo) => into(ecef(la, lo));
  // a rotation given by its rows, as a quaternion [x, y, z, w]
  function rows(a, b, c) {
    const m = [a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]], t = m[0] + m[4] + m[8]; let q, s;
    if (t > 0) { s = Math.sqrt(t + 1) * 2; q = [(m[7] - m[5]) / s, (m[2] - m[6]) / s, (m[3] - m[1]) / s, s / 4]; }
    else if (m[0] > m[4] && m[0] > m[8]) { s = Math.sqrt(1 + m[0] - m[4] - m[8]) * 2; q = [s / 4, (m[1] + m[3]) / s, (m[2] + m[6]) / s, (m[7] - m[5]) / s]; }
    else if (m[4] > m[8]) { s = Math.sqrt(1 + m[4] - m[0] - m[8]) * 2; q = [(m[1] + m[3]) / s, s / 4, (m[5] + m[7]) / s, (m[2] - m[6]) / s]; }
    else { s = Math.sqrt(1 + m[8] - m[0] - m[4]) * 2; q = [(m[2] + m[6]) / s, (m[5] + m[7]) / s, s / 4, (m[3] - m[1]) / s]; }
    return q;
  }
  const face = (la, lo) => { const F = frame(la, lo); return rows(into(F.E), into(F.N), into(F.U)); };
  return { R, LAT, LON, HEADING, D, dir, face, rows, X, Y, Z, C: [0, -R, 0], CHI: dir(41.98, -87.90).map((v, i) => v * R - (i === 1 ? R : 0)), SITE: [0.2500, 1.5230, 0] };
})();

// the way (sets/way.js, written from src/script.mjs) through that world
const TRIP = (() => {
  const S0 = WORLD.SITE, at = (x, y, z = 0) => [S0[0] + x, S0[1] + y, S0[2] + z], UM = 1e-6, NM = 1e-9, { face, C, CHI } = WORLD;
  // (not: the opening is at Chicago: what stands at Vienna is not there, nor its light)
  return Object.assign(wayPath(WAY({ C, CHI, face, ground: wayPath.ground, at, UM, NM }), { steps: 12, far: 40, not: (L, p) => p.at < MARK.seed && L.unit < 1e6 && !L.first && !L.here }), { at, UM, NM });
})();
