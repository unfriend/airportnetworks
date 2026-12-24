// STAND-IN. The Earth at night with its airline network, the outbreak on it, and the unfolded map.
// globe_day: the day of the outbreak (0 to 90; -1: none yet); globe_fold 0 to 1: the airports leave the globe for the map of effective distance; globe_net 0 to 1 the routes' light; globe_dawn 0 to 1 the sun comes round
SETS.globe = function (K) {
  const { THREE } = K, set = K.newSet('globe'), f = FX.of(set), L = TRIP.level(set, SETS.globe.world), { NET, A } = AIRNET, N = NET.N, D = Math.PI / 180;
  f.fog(60, .01); const face = 10, col = la => WORLD.dir(la, 0);
  const x = WORLD.dir(0, face + 90), y = WORLD.dir(90, 0), z = WORLD.dir(0, face), turn = new THREE.Group(); L.g.add(turn);
  turn.quaternion.set(...WORLD.rows([x[0], y[0], z[0]], [x[1], y[1], z[1]], [x[2], y[2], z[2]]));
  const planet = PLANET.make(K, set, { face, radius: 1, drift: 0 }), sky = { sun: [-15, 200], up: 1, night: .5, dim: .2, cloud: .6, lamps: 1 }; turn.add(planet.group);
  const pos = new Float32Array(3 * N), flat = new Float32Array(3 * N); for (let i = 0; i < N; i++) { const d = WORLD.dir(NET.lat[i], NET.lon[i]); for (let c = 0; c < 3; c++) pos[3 * i + c] = d[c] * 1.012; }
  const run = EPI.run(A('ORD'), { days: 120 }), q = WORLD.face(40, -42), qi = [-q[0], -q[1], -q[2], q[3]], o = [0, 0, 0];
  for (let i = 0; i < N; i++) { const r = Math.min(26, run.d[i]) / 26 * 1.05; TRIP.turn(qi, [r * Math.cos(run.ang[i]), r * Math.sin(run.ang[i]), 1.05], o); flat.set(o, 3 * i); }
  const dots = FX.beads(set, N, { minPx: 1.2 }); L.g.add(dots);
  const ends = [...Array(NET.E).keys()].sort((a, b) => NET.deg[NET.eu[b]] * NET.deg[NET.ev[b]] - NET.deg[NET.eu[a]] * NET.deg[NET.ev[a]]).slice(0, 1500), wires = FX.links(set, 1500 * 6, { light: .35, minPx: .8 }); L.g.add(wires);
  { const a = [0, 0, 0]; ends.forEach((e, n) => { const u = NET.eu[e], v = NET.ev[e]; for (let s = 0; s <= 6; s++) { const k = s / 6; for (let c = 0; c < 3; c++) o[c] = pos[3 * u + c] * (1 - k) + pos[3 * v + c] * k; const l = Math.hypot(...o), h = (1.012 + .16 * (1 - l) * 4 * k * (1 - k) + .02 * 4 * k * (1 - k)) / l; for (let c = 0; c < 3; c++) o[c] *= h; if (s) { const j = 4 * (6 * n + s - 1); wires.at.iA.set([...a, .0009], j); wires.at.iB.set([...o, .0009], j); wires.at.iCol.set([255, 200, 140, 90], j); } for (let c = 0; c < 3; c++) a[c] = o[c]; } }); wires.sent(); }
  let was = '';
  return Object.assign(set, { params: { globe_day: -1, globe_fold: 0, globe_net: 1, globe_dawn: 0, trip_at: 0 }, mood: { top: '#0a0f1c', low: '#05070d', pool: '#16233c', size: 1, up: 0 },
    update(S, t) {
      if (!L.put(S)) return; sky.sun[1] = 200 - 150 * S.globe_dawn; sky.up = Math.max(0, 1 - 1.6 * S.globe_fold); planet.update(sky, t); wires.visible = S.globe_fold < .02 && S.globe_net > .02;
      const day = Math.max(0, Math.min(118, S.globe_day)), key = day.toFixed(2) + S.globe_fold.toFixed(3) + (S.globe_day < 0); if (key === was) return; was = key;
      const d0 = Math.floor(day), u = day - d0, e = S.globe_fold * S.globe_fold * (3 - 2 * S.globe_fold);
      for (let i = 0; i < N; i++) { const I = S.globe_day < 0 ? 0 : run.inf[i + N * d0] * (1 - u) + run.inf[i + N * (d0 + 1)] * u, a = Math.min(1, I * 14), j = 4 * i; for (let c = 0; c < 3; c++) dots.at.iPos[j + c] = pos[3 * i + c] * (1 - e) + flat[3 * i + c] * e; dots.at.iPos[j + 3] = .0022 + .0007 * Math.sqrt(NET.deg[i]) + .006 * a; dots.at.iCol[j] = 230; dots.at.iCol[j + 1] = 200 - 140 * a; dots.at.iCol[j + 2] = 160 - 50 * a; dots.at.iCol[j + 3] = 90 + 165 * a; dots.at.iAux[j] = 255; }
      dots.sent();
    }, anchors: { origin: [0, 0, 0] }, labels: [], cam: { default: [0, 0, 3.6, 0, 0, 0] } });
};
SETS.globe.prep = ms => PLANET.prep(ms) && FX.prep();
SETS.globe.world = { unit: WORLD.R, at: WORLD.C, lw: [9, 9, 5.4, 4.9] };
