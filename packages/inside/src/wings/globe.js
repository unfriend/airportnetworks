// The wing `globe`: the living Earth of the airports in 3D (packages/airports3d/src/sets, unchanged), as the full body explorer sees it. This
// text runs at the end of that story's own set program, in its scope (bundle.mjs). What is ours: its size and turn from the trunk's pose, the one
// evening's sun, the clouds that come to stand as they stand in the other Earth, the mountains that sink.
//   LIVING.root, .set              the group it hangs in; the giver's set
//   LIVING.prep(ms) -> true        its files and models, a slice a call; LIVING.make() once they are in
//   LIVING.put(P, t, o)            this frame: P the trunk's pose (outside.js), o: { net: 0 to 1 the network switch }
const LIVING = (() => {
  const CLOUDS = -3 * Math.PI / 180;   // (dive3's: the day's clouds three degrees west of where the satellite saw them)
  const root = new THREE.Group(), q = new THREE.Quaternion(), v = new THREE.Vector3(), EARTH2HALL = new THREE.Matrix4().makeBasis(new THREE.Vector3(...OUTSIDE.toHall([1, 0, 0])), new THREE.Vector3(...OUTSIDE.toHall([0, 1, 0])), new THREE.Vector3(...OUTSIDE.toHall([0, 0, 1])));
  const own = new THREE.Quaternion().setFromRotationMatrix(EARTH2HALL), over = { value: 1 }, S = {}; root.name = 'globe'; let set = null;
  // where the other Earth's clouds are open (dive3's earth-bake.mjs, CLEAR: latitude, longitude, half height, half width, degrees), as that place's own axes in the clouds' frame:
  // x, y in those halves, z over nothing on its own side of the globe
  const CLEAR = [[47.7, 15.4, 2.6, 8.2], [42.6, 13.0, 5.2, 5.0]].map(([la, lo, h, w]) => { const D = Math.PI / 180, F = OUTSIDE.frame(la, lo), c = Math.cos(CLOUDS), s = Math.sin(CLOUDS), at = v => [c * v[0] - s * v[2], v[1], s * v[0] + c * v[2]], x = at(F.E).map(v => v / (w * D * Math.cos(la * D))), y = at(F.N).map(v => v / (h * D)), z = at(F.U); return new THREE.Matrix3().set(...x, ...y, ...z); });
  // the two Earths' light, measured against each other on one pose (pictures of the same places): the living one's dark tones are lifted by so much of themselves (the
  // land's and the sea's; its clouds are as white already), and a little of the air's blue laid over all, once it is about to go
  const GAIN = [1.25, .92, .62], VEIL = [0, 0, .010];
  // (its ground goes first, under its clouds, and then they do, over the very same clouds of the other: so nothing of the weather ever thins)
  // (as it goes it is a sheet over the other Earth and all that is on it: drawn after it, a hair nearer to the eye, thinner and thinner)
  function make() { set = SETS.world(K); root.add(set.group); Object.assign(S, set.params, { world_a: 1 }); set.uA.value = 1; set.group.traverse(o => { if (o.isGroup) o.renderOrder = 10; if (/^(clouds|air)$/.test(o.name)) o.material.uniforms.uA = over; if (o.material) { o.material.polygonOffset = true; o.material.polygonOffsetFactor = 0; o.material.polygonOffsetUnits = -9000; } }); return set; }
  function put(P, t, o = {}) {
    if (!set) return;
    const W = set.W, U = W.U, k = P.k, sun = OUTSIDE.sun;
    WING.xr = P.xr; WING.uRelief.value = .05 + .95 * P.relief; { const m = P.like; WING.uGain.value.set(...GAIN.map(v => v * m)); WING.uVeil.value.set(...VEIL.map(v => v * m)); }
    WING.uOpen1.value.copy(CLEAR[0]); WING.uOpen2.value.copy(CLEAR[1]);
    root.scale.setScalar(OUTSIDE.R / P.w); root.quaternion.set(P.q[0], P.q[1], P.q[2], P.q[3]); v.set(-P.f[0], -OUTSIDE.R - P.f[1], -P.f[2]).multiplyScalar(1 / P.w).applyQuaternion(root.quaternion); root.position.copy(v); root.quaternion.multiply(own);
    S.world_life = P.life; S.world_planes = P.life * (P.xr ? .55 : 1); S.world_nodes = S.world_routes = (o.net || 0) * P.life; root.updateMatrixWorld(true);
    set.setAlpha(1 - P.swap); over.value = 1 - P.swapc; set.update(S, t); U.uSun.value.set(sun[0], sun[1], sun[2]);
    { let a = (t * .0012) % (2 * Math.PI); a += (CLOUDS - a) * k; U.uCl.value.set(Math.cos(a), Math.sin(a)); } U.uClear.value.w = P.like;
  }
  return { root, prep: ms => SETS.world.prep(ms), make, put, get set() { return set; }, K, LG, AIRPORTS3D_DATA };
})();
