// STAND-IN. Your head and throat, opened along the middle: nose, shelves, palate, throat, windpipe. Units: 1 cm.
// head_open 0 to 1 the near half goes from the nose outwards; head_air 0 to 1 the air is drawn in; head_catch 0 to 1 what is caught glows where it sticks
SETS.head = function (K) {
  const { THREE } = K, set = K.newSet('head'), f = FX.of(set), L = TRIP.level(set, SETS.head.world), G = L.g; f.fog(6, .1);
  const ext = (pts, d, col, z) => { const s = new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1]))), g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }), m = new THREE.Mesh(g, FX.solid(set, { geo: g, col, rough: .5, wrap: .3 })); m.position.z = z; G.add(m); };
  ext([[-8, 0], [-6.6, 1.5], [-6.4, 4], [-5.6, 7.5], [-1, 11], [6, 10.6], [10.5, 6], [10, 0], [7.5, -4], [7, -12], [9, -18], [-3, -18], [-2, -11], [-5.2, -8.2], [-6.4, -6], [-6.2, -3.5], [-7, -2], [-6.4, -.8]], 7, '#b9705e', -7);
  ext([[-6.8, .1], [-4, 3.4], [0, 3.2], [1.2, 1], [2.4, -4], [2.4, -9], [3, -18], [1.3, -18], [.6, -9], [1, -4], [.2, -.6], [-.6, 0], [-6, -.1]], .3, '#5a1f26', .02);
  return Object.assign(set, { params: { head_open: 1, head_air: 0, head_catch: 0, trip_at: 0 }, mood: { top: '#2c1a1a', low: '#140b0c', pool: '#5a3230', size: .8, up: .1 },
    update(S) { L.put(S); }, anchors: { origin: [0, 0, 0] }, labels: [], cam: { default: [0, 0, 3.6, 0, 0, 0] } });
};
SETS.head.prep = () => FX.prep();
SETS.head.world = { unit: .01, at: WORLD.SITE, lw: [-.45, -.7, -3.2, -3.7] };
