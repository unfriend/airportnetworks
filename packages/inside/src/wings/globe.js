// The wing `globe`: the living Earth of the airports in 3D (packages/airports3d/src/sets, unchanged), as the full body explorer sees it. This
// text runs at the end of that story's own set program, in its scope (bundle.mjs). What is ours: its size and turn from the trunk's pose, the one
// evening's sun, the clouds that come to stand as they stand in the other Earth, the mountains that sink.
//   LIVING.root, .set              the group it hangs in; the giver's set
//   LIVING.prep(ms) -> true        its files and models, a slice a call; LIVING.make() once they are in
//   LIVING.put(P, t, o)            this frame: P the trunk's pose (outside.js), o: { net: 0 to 1 the network switch }
const LIVING = (() => {
  const root = new THREE.Group(), q = new THREE.Quaternion(), v = new THREE.Vector3(), EARTH2HALL = new THREE.Matrix4().makeBasis(new THREE.Vector3(...OUTSIDE.toHall([1, 0, 0])), new THREE.Vector3(...OUTSIDE.toHall([0, 1, 0])), new THREE.Vector3(...OUTSIDE.toHall([0, 0, 1])));
  const own = new THREE.Quaternion().setFromRotationMatrix(EARTH2HALL), S = {}; root.name = 'globe'; let set = null;
  const CLOUDS = -3 * Math.PI / 180;   // (dive3's: the day's clouds three degrees west of where the satellite saw them)
  function make() { set = SETS.world(K); root.add(set.group); Object.assign(S, set.params, { world_a: 1 }); set.uA.value = 1; return set; }
  function put(P, t, o = {}) {
    if (!set) return;
    const W = set.W, U = W.U, k = P.k, sun = OUTSIDE.sun;
    WING.xr = P.xr; WING.relief = .1 + .9 * P.relief;
    root.scale.setScalar(OUTSIDE.R / P.w); root.quaternion.set(P.q[0], P.q[1], P.q[2], P.q[3]); v.set(-P.f[0], -OUTSIDE.R - P.f[1], -P.f[2]).multiplyScalar(1 / P.w).applyQuaternion(root.quaternion); root.position.copy(v); root.quaternion.multiply(own);
    S.world_life = P.life; S.world_planes = P.life; S.world_nodes = S.world_routes = (o.net || 0) * P.life; root.updateMatrixWorld(true);
    if (set.setAlpha) set.setAlpha(1); set.update(S, t); U.uSun.value.set(sun[0], sun[1], sun[2]);
    { let a = (t * .0012) % (2 * Math.PI); a += (CLOUDS - a) * k; U.uCl.value.set(Math.cos(a), Math.sin(a)); }
  }
  return { root, prep: ms => SETS.world.prep(ms), make, put, get set() { return set; }, K, LG, AIRPORTS3D_DATA };
})();
