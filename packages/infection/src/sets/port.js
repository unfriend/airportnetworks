// STAND-IN. The land about Vienna's airport from high up down to its terminal, at blue hour.
// port_land 0 to 1: the plane comes in and stands at its gate; port_day 0 blue hour, 1 morning
SETS.port = function (K) {
  const { THREE } = K, set = K.newSet('port'), f = FX.of(set), L = TRIP.level(set, SETS.port.world), G = L.g, rnd = K.rng ? K.rng(7) : Math.random; f.fog(9, .02);
  const box = (w, h, d, x, y, z, col, emi) => { const g = new THREE.BoxGeometry(w, h, d), m = new THREE.Mesh(g, FX.solid(set, { geo: g, col, emi, rough: .6 })); m.position.set(x, y, z); G.add(m); return m; };
  const disc = new THREE.CircleGeometry(1, 64); disc.rotateX(-Math.PI / 2); for (const [r, y, c] of [[400000, -900, '#141c2b'], [30000, -60, '#161f2e'], [3000, -4, '#1b2432'], [300, -.6, '#20262f']]) { const m = new THREE.Mesh(disc, FX.solid(set, { geo: disc, col: c, rough: .9 })); m.scale.setScalar(r); m.position.y = y; G.add(m); }
  const lamps = FX.beads(set, 3000, { minPx: 1 }); for (let i = 0; i < 3000; i++) { const r = Math.pow(10, 2.2 + 3 * rnd()), a = 6.283 * rnd(); lamps.at.iPos.set([r * Math.cos(a), 3, r * Math.sin(a), 2 + r * .0015], 4 * i); lamps.at.iCol.set([255, 190, 110, 255], 4 * i); lamps.at.iAux[4 * i] = 255; } lamps.sent(); G.add(lamps);
  box(160, 1, 60, 0, 14, 0, '#3a4048'); for (let i = -7; i <= 7; i++) box(1, 14, 60, i * 11, 7, 0, '#5a6068'); box(160, 12, .4, 0, 7, 30, '#ffca80', [.5, .3, .12]);
  box(3500, .5, 45, 0, -.2, -900, '#101318'); const plane = box(37, 4, 4, 0, 6, -900, '#c8d0d8');
  return Object.assign(set, { params: { port_land: 0, port_day: 0, trip_at: 0 }, mood: { top: '#101a33', low: '#0b0f1a', pool: '#2a2a3c', size: .8, up: .1 },
    update(S) { if (!L.put(S)) return; const u = S.port_land; plane.position.set(-3000 * (1 - u) * (1 - u) + 200, 6 + 160 * (1 - u) * (1 - u), -900); }, anchors: { origin: [0, 0, 0] }, labels: [], cam: { default: [0, 0, 3.6, 0, 0, 0] } });
};
SETS.port.prep = () => FX.prep();
SETS.port.world = { unit: 1, at: [0, 0, 0], lw: [6.2, 5.2, .55, .3] };
