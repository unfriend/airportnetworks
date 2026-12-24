// The ground of our plot: its surface, and the clean cut through it (z = 0) that the view goes down along. Unit: a centimetre, round the origin (the foot of our plant). The cut is one sheet, finest at the hall between
// the crumbs (sets/crumbs.js), where it steps back into a cave. On it: stones half in the wall, burrows, crumbs of every size on the surface, and our grain among the others.
//   ground_... nothing of its own: the rain (sky_rain) wets it, the grain melts by MARK.land, melt, gone; trial_open  0 to 1: how far the long trench before the fed plots stands open (before that the cut is only as wide as our plant's own hole)
SETS.ground = function (K) {
  const { THREE } = K, set = K.newSet('ground'), f = FX.of(set), L = TRIP.level(set, SETS.ground.world), R = FORM.rng(17), { PIT, GRAIN } = WORLD, CM = 100, sm = FORM.sm, uWet = { value: new THREE.Vector4(0, 0, 1, 0) }, G0 = GRAIN.map(v => v * CM);
  const HALL = [3.22, -3.90], WORM = [7.6, -5.2, .45], WORM2 = [-11, -23, .4];
  // ---- the surface behind the cut, and the ground before the hole
  const top = (x, z) => .25 * FORM.fbm(x * .32, 0, z * .32, 3) + .10 * FORM.fbm(x * 1.7, 3, z * 1.7, 2) + .55 * Math.exp(-Math.pow(((x + 1250) % 25) - 12.5, 2) / 60) * 0, spread = (t, k, a) => a * Math.sinh(t * k) / Math.sinh(k);
  const surf = FORM.grid(80, 56, (u, v) => { const x = Math.max(PIT[0] * CM - 60, Math.min(PIT[1] * CM + 60, G0[0] + spread(2 * u - 1, 7, 620))), z = -spread(v, 7, 700), y = top(x, z) * (z < -.01 ? 1 : .8) - .02; return [x, y, z]; }, true);
  const soil = (x, y, z) => { const d = 1 - sm(-34, -2, y), n = 1 + .22 * FORM.fbm(x * .09, y * .13, z * .1 + 4, 3); return [(.118 - .040 * d) * n, (.077 - .028 * d) * n, (.049 - .019 * d) * n]; };
  // ---- the cut: a wall that steps back at the hall and at the burrows
  const cave = (x, y) => { const e = 1 + .18 * FORM.fbm(x * 3, y * 3, 2, 2), q = Math.hypot((x - HALL[0]) / .56, (y - HALL[1]) / .62) / e, w1 = Math.hypot(x - WORM[0], y - WORM[1]) / (WORM[2] * (1 + .06 * FORM.noise(x * 4, y * 4, 1))), w2 = Math.hypot(x - WORM2[0], y - WORM2[1]) / WORM2[2]; const tq = Math.hypot((x - 2.76) / .36, (y + 4.85) / .55) / e; return -.95 * (1 - sm(.80, 1.10, q)) - .55 * (1 - sm(.75, 1.15, tq)) - 2.2 * (1 - sm(.92, 1.06, w1)) - 2.2 * (1 - sm(.92, 1.06, w2)); };
  const wall = FORM.grid(120, 92, (u, v) => { const x = Math.max(PIT[0] * CM, Math.min(PIT[1] * CM, HALL[0] + spread(2 * u - 1, 9, 560))), a = v < .62 ? spread(v / .62, 6, 1) : 1, y = v < .62 ? 0 : 0, yy = v < .40 ? HALL[1] * (1 - spread(1 - v / .40, 3.2, 1)) : HALL[1] + (-75 - HALL[1]) * spread((v - .40) / .60, 6.5, 1); return [x, yy + (yy > -.02 ? top(x, 0) * .8 - .02 : 0), .16 * FORM.fbm(x * .55, yy * .55, 0, 4) * (1 - sm(-.6, 0, yy)) + cave(x, yy)]; });
  const W = FORM.join([{ geo: wall, col: soil, mat: [.95, 0, 1, 1] }]), W2 = FORM.join([{ geo: surf, col: (x, y, z) => soil(x, 0, z).map(v => v * 1.22), mat: [.95, 0, 1, 1] }]);
  const WET = `
  { float wet = uWet.x, spot = uWet.y * smoothstep(uWet.z * 1.5, uWet.z * 0.5, length((vG - uG0) * vec3(1.0, 0.6, 1.0))); wet = max(wet, spot); m.col *= mix(1.0, 0.52, wet); m.rough = mix(m.rough, 0.42, 0.8 * wet); }`;
  const wetU = { uWet, uG0: { value: new THREE.Vector3(...G0) } }, wetH = 'uniform vec4 uWet; uniform vec3 uG0; varying vec3 vG;';
  for (const [G, n] of [[W, 'cut'], [W2, 'top']]) FORM.mesh(set, G, FX.solid(set, { geo: G, near: 1, earth: { tile: 0, bump: .85, max: 5 }, uniforms: wetU, head: wetH, move: 'vG = p;', body: WET }), n, 3);
  // the other sides of the hole, and its floor
  const box = [], q4 = (a, b, c, d) => { const n = 14; return FORM.grid(n, 6, (u, v) => [0, 1, 2].map(i => (a[i] + (b[i] - a[i]) * u) * (1 - v) + (d[i] + (c[i] - d[i]) * u) * v), true); }, X0 = PIT[0] * CM, X1 = PIT[1] * CM, Z1 = PIT[3] * CM, Y0 = -PIT[4] * CM; for (const s of [q4([X0, Y0, 0], [X1, Y0, 0], [X1, Y0, Z1], [X0, Y0, Z1]), q4([X0, Y0, 0], [X0, Y0, Z1], [X0, 0, Z1], [X0, 0, 0]), q4([X1, 0, 0], [X1, 0, Z1], [X1, Y0, Z1], [X1, Y0, 0]), q4([X0, 0, Z1], [X0, Y0, Z1], [X1, Y0, Z1], [X1, 0, Z1])]) box.push({ geo: s, col: soil, mat: [.95, 0, .8, 1] });
  const B = FORM.join(box); FORM.mesh(set, B, FX.solid(set, { geo: B, side: THREE.DoubleSide, earth: { tile: 0, bump: .7, max: 5 } }), 'hole', 3);
  // ---- stones and crumbs: on the surface, and half in the wall
  const uSt = { value: 1 }, kinds = [[31, .34, 0, 2], [32, .42, .3, 1], [33, .25, .7, 1]].map(([s, l, fa, dt]) => FORM.stone({ detail: dt, seed: s, lump: l, facet: fa, squash: [1, .78, .9] })), put = [[], [], []];
  const tone = () => { const k = .74 + .40 * R(); return [Math.min(1, .40 * k), Math.min(1, .325 * k), Math.min(1, .26 * k)]; };
  for (let i = 0; i < 230; i++) { const far = i > 120, x = G0[0] + (far ? 130 : 9) * (R() - .5) * (far ? 1 : 2), z = -(far ? 60 : 8) * R() - .1, s = (far ? .35 + 1.5 * R() * R() * R() : .05 + .40 * R() * R()); if (Math.hypot(x - G0[0], z - G0[2]) < s + .28) continue; put[(!far && s > .20) ? 0 : 1].push({ p: [x, top(x, z) + .18 * s, z], s, q: FORM.turned(R), c: tone() }); }
  for (let i = 0; i < 170; i++) { const near = i < 110, x = HALL[0] + (near ? 9 : 90) * (R() - .5) * 2, y = -.4 - (near ? 13 : 60) * R(), s = near ? .05 + .26 * R() * R() : .3 + 1.1 * R() * R(); if (Math.hypot((x - HALL[0]) / .85, (y - HALL[1]) / .95) < 1 + s || Math.hypot(x - WORM[0], y - WORM[1]) < .6 + s) continue; put[2].push({ p: [x, y, -.35 * s], s, q: FORM.turned(R), c: tone() }); }
  put.forEach((l, i) => { const G = FORM.copies(kinds[i], l); FORM.mesh(set, G, FX.solid(set, { geo: G, rough: .92, earth: { tile: 0, bump: .5, max: 2 }, uniforms: Object.assign({ uSt }, wetU), head: wetH, vhead: 'uniform float uSt;', move: 'vG = at.xyz; at.w *= uSt; on = step(0.01, uSt);', body: WET }), 'stones' + i, 3); });
  // ---- the grains of feed that fall round ours, and ours: a grain of the kind farmers spread, about three millimetres
  const N = 90, fallS = MARK.cast, grains = []; for (let i = 0; i < N; i++) { const x = G0[0] + (i < 14 ? 9 : 190) * (R() - .5), z = -(i < 14 ? 6 : 150) * R() - .5; if (Math.hypot(x - G0[0], z - G0[2]) < 1.2) continue; grains.push({ p: [x, top(x, z) + .13, z], s: .135 + .035 * R(), q: FORM.turned(R), w: R() }); }
  const uFall = { value: new THREE.Vector4() }, prill = FORM.stone({ detail: 3, seed: 8, lump: .10, fine: .5 }), PG = FORM.copies(FORM.stone({ detail: 1, seed: 8, lump: .06 }), grains), PM = { rough: .38, col: '#f3efe4', thin: .35, wrap: .35, grain: { tile: 2, scale: .9, bump: .35, col: .12 } };
  FORM.mesh(set, PG, FX.solid(set, Object.assign({ geo: PG, uniforms: { uFall }, vhead: FX.FROM, head: 'uniform vec4 uFall;', move: '{ float t0 = uFall.x - 5.0 * tint.a, h = max(0.0, 62.0 - 470.0 * 0.5 * t0 * t0); at.y += h; on = step(0.0, t0); at.w *= uFall.y * smoothstep(1.1, 1.5, fromSeat(at.xyz, 0.0)) + 1e-4; tint = vec4(tint.rgb, 1.0); }' }, PM)), 'grains', 2);
  const O = FORM.copies(prill, [{ p: G0, s: .16 }]); const own = FORM.mesh(set, O, FX.solid(set, Object.assign({ geo: O }, PM)), 'grain', 2), oP = O.attributes.iPos;
  // drops standing on the ground while it rains, where they strike
  const T = [0, 0, 0], eye = [0, 0, 0];
  const N1 = TRIP.names(L, [['grain', () => own.visible ? [oP.array[0], oP.array[1] + .2, oP.array[2]] : G0, MARK.land - 1.6, MARK.melt + 1], ['worm', [WORM[0], WORM[1] + .5, 0], MARK.gone + 2.2, MARK.gone + 5.4]]);
  return Object.assign(set, N1, { params: { trip_at: 0, sky_rain: 0 }, cam: { default: [0, 0, 3.6, 0, 0, 0] },
    update(S) {
      if (!L.put(S)) return; f.fog(1.5 / L.w + 20, .05); const t = S.trip_at, shows = t >= MARK.graft || t < MARK.cast ? 0 : 1;
      uSt.value = 1 - sm(.30, .42, L.w); L.eye(eye); const up = eye[1] > -.4; for (const e of L.g.children) { const n = e.name; if (n === 'stones2') e.visible = uSt.value > .01 && L.w > .004; else if (n === 'stones0' || n === 'stones1') e.visible = up && uSt.value > .01; else if (n === 'top') e.visible = up; else if (n === 'grains') e.visible = up && t > MARK.cast && t < MARK.trial; } uWet.value.x = t < MARK.rain ? 0 : t < MARK.trial ? .75 * sm(MARK.rain, MARK.rain + 6, t) : t < MARK.night ? .22 : .4; uWet.value.y = sm(MARK.melt, MARK.melt + 1.5, t) * (t < MARK.trial ? 1 : 0); uWet.value.z = .3 + .9 * sm(MARK.melt, MARK.gone, t);
      uFall.value.set(t - MARK.cast, t < MARK.trial ? 1 - .999 * sm(MARK.melt, MARK.gone + 3, t) : 1, 0, 0);
      const u = Math.min(1, Math.max(0, (t - MARK.cast - .6) / (MARK.land - MARK.cast - .6))), m = sm(MARK.melt, MARK.gone, t); TRIP.fall(t, T); own.visible = !!shows && m < 1; oP.array[0] = T[0] * CM; oP.array[1] = T[1] * CM - .08 * m; oP.array[2] = T[2] * CM; oP.array[3] = .16 * (1 - .95 * m); oP.needsUpdate = true;
    } });
};
SETS.ground.world = { unit: .01, at: [0, 0, 0], lw: [.75, .56, -3.0, -3.4] };
