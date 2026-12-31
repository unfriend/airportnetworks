// The flu virus's own nine proteins as a network (net_small.js), on the virus at the cell's door, opened as flu_in.js opens it. Its frame is the picture: nanometres from the virus's middle, x right, y up, z towards the eye, the virus lying as it lies at rest
// (FLUIN.Q0) and seen from as far above as at the stop (TILT); so every protein stands on its own part of the drawing (models/net_small.json, at: measured on the drawn hooks, coat, rods and copiers). The virus rocks a little on its sugars, and the net goes with it
SETS.net_flu = function (K) { return SETS.net_flu.on(netSmallSet(K, SETS.net_flu.with())); };
SETS.net_flu.bits = function* (K) { return SETS.net_flu.on(yield* netSmallSet.bits(K, SETS.net_flu.with())); };
SETS.net_flu.with = () => ({ TRIP, name: 'net_flu', net: 'flu', front: 30, whole: true, fall: .12, big: 1.3, hold: [.18, .13], home: () => FLUIN.v ? FLUIN.v.position : new THREE.Vector3(), world: SETS.net_flu.world });
SETS.net_flu.world = { unit: 1e-9, at: WORLD.SITE, q: [0, 0, 0, 1], lw: [-6.5, -6.6, -12, -12] };
SETS.net_flu.on = set => { const own = set.update, inn = set.th.parent; inn.quaternion.setFromAxisAngle(new THREE.Vector3(1, 0, 0), -FLUIN.TILT); set.update = function (S, t, dt) { if (FLUIN.v) inn.position.copy(FLUIN.v.position); return own.call(this, S, t, dt); }; return set; };
