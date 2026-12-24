// STAND-IN. One virus on the skin of the cell: hooks and sugars, the wrapping, the budding. Units: 1 nm; the skin at y 0, the cut plane z 0.
// virus_in 0 to 1: it lands (.2), holds (.4), the skin wraps it (.8), it is inside (1); virus_out 0 to 1 the new ones come out; virus_anti 0 to 1 antibodies sit on its hooks
SETS.virus = function (K) {
  const { THREE } = K, set = K.newSet('virus'), f = FX.of(set), L = TRIP.level(set, SETS.virus.world), G = L.g; f.fog(6, .1);
  const ball = new THREE.SphereGeometry(42, 48, 32), v = new THREE.Group(); G.add(v); v.add(new THREE.Mesh(ball, FX.solid(set, { geo: ball, col: '#b8505f', rough: .5 })));
  const s = new THREE.CapsuleGeometry(2.6, 9, 4, 10); s.translate(0, 49, 0); const I = FX.inst(s, 340), sp = new THREE.Mesh(I, FX.solid(set, { geo: I, col: '#ff7d8c', rough: .5 })); sp.frustumCulled = false; v.add(sp);
  for (let i = 0; i < 340; i++) { const y = 1 - 2 * (i + .5) / 340, a = i * 2.399963, r = Math.sqrt(1 - y * y), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(r * Math.cos(a), y, r * Math.sin(a))); I.attributes.iPos.array.set([0, 0, 0, 1], 4 * i); I.attributes.iQuat.array.set([q.x, q.y, q.z, q.w], 4 * i); I.attributes.iTint.array.set([1, 1, 1, 0], 4 * i); }
  const skin = new THREE.PlaneGeometry(900, 450, 180, 90); skin.rotateX(-Math.PI / 2); skin.translate(0, 0, -225); const uIn = { value: 0 }, sk = new THREE.Mesh(skin, FX.solid(set, { geo: skin, col: '#d9a08c', rough: .6, side: THREE.DoubleSide, head: 'uniform float uIn;', move: '{ float dd = length(p.xz - vec2(0.0, -60.0)); p.y -= uIn * 130.0 * exp(-dd * dd / 3600.0); }', uniforms: { uIn } })); sk.frustumCulled = false; G.add(sk);
  return Object.assign(set, { params: { virus_in: 0, virus_out: 0, virus_anti: 0, trip_at: 0 }, mood: { top: '#22202c', low: '#100e16', pool: '#4a3a4c', size: .8, up: .1 },
    update(S, t) { if (!L.put(S)) return; const u = S.virus_in; uIn.value = Math.max(0, Math.min(1, (u - .4) / .6)); v.position.set(0, 58 + 160 * Math.max(0, .2 - u) * 5 - 110 * uIn.value, -60); v.rotation.y = t * .1; }, anchors: { origin: [0, 0, 0] }, labels: [], cam: { default: [0, 0, 3.6, 0, 0, 0] } });
};
SETS.virus.prep = () => FX.prep();
SETS.virus.world = { unit: 1e-9, at: WORLD.SITE, lw: [-5.3, -5.7, -12, -12], near: 6e-7 };
