// The living globe, the story's one set: its parts (air.js the light, arcs.js the flights' curve, earth.js the ground, sea,
// clouds and air, ports.js the airports, routes.js the routes, planes.js the planes, life.js the rest) joined behind the
// set's own names (src/SPEC.md says what each param means and who reads it).
SETS.world = K => {
  const set = K.newSet('world'), W = ARCS.make(LG.make(K, set)), { NET } = AIRNET, { clamp } = K;
  // the parts read S by the set's params; H: the towers' heights as last drawn (labels and picks stand on their tops)
  W.H = { deg: 0, btw: 0 };
  const earth = EARTH(W), ports = PORTS(W), routes = ROUTES(W), planes = PLANES(W), life = LIFE(W), parts = [earth, ports, routes, planes, life];
  for (const p of parts) set.group.add(p.group);
  // the viewer, once a drawn frame: the eye in the globe's frame (W.eye) and how far it is (W.dist), for sizes and detail
  // W.lean: how far that is from the ground, for what thins out as the view comes down: a page's own view, in a headset the
  // seat's (the rig's origin, where the head was when the globe was placed), so nothing goes because a head comes near
  W.eye = new THREE.Vector3(3, 0, 0); W.dist = 3; W.xr = false; W.lean = 2; const _seat = new THREE.Vector3();
  const _m = new THREE.Matrix4(), _m3 = new THREE.Matrix3(), probe = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3)), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }));
  // the clouds open over the place a near viewer looks at, so the ground, the airfields and the planes there can be seen:
  // none from 0.95 radii away, all from 0.25; round the point in the picture's middle, as wide as that point is far. In a
  // headset the globe is never that near, and the two eyes would not agree: never there
  const _d = new THREE.Vector3(), opens = cam => {
    const e = W.eye, U = W.U, E = cam.matrixWorld.elements; _d.set(-E[8], -E[9], -E[10]).applyMatrix3(_m3.setFromMatrix4(_m)).normalize();
    const b = e.dot(_d), q = b * b - (e.lengthSq() - 1), far = q > 0 ? -b - Math.sqrt(q) : Math.max(-b, 0), n = Math.min(far, 2.2 * (W.dist - 1) + 0.05);
    const o = W.xr ? 0 : clamp((0.95 - n) / 0.7, 0, 1); _d.multiplyScalar(n).add(e).normalize();
    const x = _d.x, z = _d.z, c = U.uCl.value; U.uClear.value.set(c.x * x - c.y * z, _d.y, c.y * x + c.x * z, o * o * (3 - 2 * o)); U.uClearR.value = 1 / Math.pow(Math.max(n, 0.03) * 1.15, 2);
  };
  probe.frustumCulled = false; probe.renderOrder = -100;
  probe.onBeforeRender = (r, sc, cam) => {
    W.xr = !!(r.xr && r.xr.isPresenting); W.eye.setFromMatrixPosition(cam.matrixWorld).applyMatrix4(_m.copy(set.group.matrixWorld).invert()); W.dist = W.eye.length();
    W.lean = (W.xr && typeof GL !== 'undefined' && GL.rig ? _seat.setFromMatrixPosition(GL.rig.matrixWorld).applyMatrix4(_m).length() : W.dist) - 1;
    opens(cam); for (const p of parts) if (p.look) p.look(r, cam);
  };
  set.group.add(probe);
  const params = { world_sun: -40, world_sunl: 12, world_dim: 0, world_cloud: 1, world_planes: 1, world_life: 1,
    world_nodes: 0, world_routes: 0, world_route_a: 1, world_ex: 0, world_ex_a: 1, world_ex_t: 0, world_ams: 0, world_ams_a: 1, world_anc: 0, world_anc_a: 1,
    world_path: 0, world_path_a: 1, world_focus: 0, world_wdeg: 0, world_wbtw: 0, world_wcomm: 0, world_degh: 0, world_btwh: 0,
    world_rnd: 0, world_tgt: 0, world_xrm: 0, world_x: 0, world_iso: -1, world_sel: -1, world_selp: 0 };
  function update(S, t) {
    const U = W.U; U.uTime.value = t; U.uCl.value.set(Math.cos(t * 0.0012), Math.sin(t * 0.0012)); U.uDim.value = S.world_dim;
    { const d = clamp(S.world_dim / 0.8, 0, 1), c = clamp(S.world_cloud, 0, 1) * (1 - 0.85 * d * d * (3 - 2 * d));   // (they go with the stepping back too)
      U.uThin.value.set(1 + 1.6 * (1 - c), 0.35 + 0.65 * c); }
    U.uSun.value.fromArray(LG.dir(S.world_sunl, S.world_sun)); W.H.deg = S.world_degh; W.H.btw = S.world_btwh;
    for (const p of parts) p.update(S, t);
  }
  // an airport's place, on top of its tower (h), a little above it (lift), into o where given
  const top = (i, h, lift, o) => {
    const r = 1 + W.gh[i] + 0.0015 + (h && ports.tall ? ports.tall(i) : 0) + (lift || 0); o = o || [0, 0, 0];
    o[0] = NET.P[3 * i] * r; o[1] = NET.P[3 * i + 1] * r; o[2] = NET.P[3 * i + 2] * r; return o;
  };
  const shows = (p, c) => globeShows(p, c, 1), at = (i, onTop) => { const o = [0, 0, 0]; return () => top(i, onTop, 0.006, o); };
  const point = w => { const m = /^([A-Z0-9]{3,4})(\.top)?$/.exec(w), i = m ? NET.index.get(m[1]) : undefined; return i === undefined ? null : at(i, !!m[2]); };
  return Object.assign(set, {
    params, update, W, top, shows, at, point, clamp,
    pick: ray => (ports.pick ? ports.pick(ray) : -1),
    highlight: (key, pairs, color, o) => routes.highlight && routes.highlight(key, pairs, color, o),
    hlScale: k => routes.hlScale && routes.hlScale(k),
    closed: r => { for (const p of parts) if (p.closed) p.closed(r); },      // explore's closures: a byte an airport, 1 closed
    onPath: path => { for (const p of parts) if (p.onPath) p.onPath(path); },   // the shortest path's airports, or null
    anchors: { centre: [0, 0, 0] }, labels: [], cam: { default: [35, 26, 4.5, 0, 0, 0] },
    controls: [],
  });
};
SETS.world.prep = ms => LG.prep(ms) && ARCS.prep(Math.min(ms || 10, 12)) && [PORTS, ROUTES, PLANES, LIFE].every(p => p.prep(Math.min(ms || 10, 12)));
