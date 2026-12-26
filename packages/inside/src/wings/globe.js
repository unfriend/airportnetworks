// The wing `globe`: the living Earth of the airports in 3D (packages/airports3d/src/sets, unchanged), as the full body explorer sees it. This
// text runs at the end of that story's own set program, in its scope (globe.mjs, outer.mjs). What is ours: its size and turn from the trunk's pose, the one
// evening's sun, the clouds that come to stand as they stand in the other Earth, the mountains that sink.
//   LIVING.root, .set              the group it hangs in; the giver's set
//   LIVING.prep(ms) -> true        its files and models, a slice a call; LIVING.make() once they are in
//   LIVING.put(P, t, o)            this frame: P the trunk's pose (outside.js), o: { net: 0 to 1 the network switch }
//   LIVING.pick(rc), .press(sel, p), .say(sel)   while the network is on: what a ray points at, { air: 'VIE', at: its place in the view, city, land, routes } or null; what is chosen once it is
//                                  pressed; what the panel can say of it. What is chosen is a word, the story's X.sel: 'air:VIE' an airport, 'air:VIE-SYD' the shortest way between two, a ^ after it: each
//                                  airport a tower, as tall as it has routes
//                                  while nothing is picked Vienna's own flights light up on the way down, and go over into VIA's (routes.js), over the region
const LIVING = (() => {
  const CLOUDS = -3 * Math.PI / 180;   // (dive3's: the day's clouds three degrees west of where the satellite saw them)
  const root = new THREE.Group(), q = new THREE.Quaternion(), v = new THREE.Vector3(), EARTH2HALL = new THREE.Matrix4().makeBasis(new THREE.Vector3(...OUTSIDE.toHall([1, 0, 0])), new THREE.Vector3(...OUTSIDE.toHall([0, 1, 0])), new THREE.Vector3(...OUTSIDE.toHall([0, 0, 1])));
  const own = new THREE.Quaternion().setFromRotationMatrix(EARTH2HALL), over = { value: 1 }, S = { world: {}, flights: {} }, on = { world: 0, flights: 0 }, up = {}; root.name = 'globe'; let set = null;
  // where the other Earth's clouds are open (dive3's earth-bake.mjs, CLEAR: latitude, longitude, half height, half width, degrees), as that place's own axes in the clouds' frame:
  // x, y in those halves, z over nothing on its own side of the globe
  const CLEAR = [[47.7, 15.4, 2.6, 8.2], [42.6, 13.0, 5.2, 5.0]].map(([la, lo, h, w]) => { const D = Math.PI / 180, F = OUTSIDE.frame(la, lo), c = Math.cos(CLOUDS), s = Math.sin(CLOUDS), at = v => [c * v[0] - s * v[2], v[1], s * v[0] + c * v[2]], x = at(F.E).map(v => v / (w * D * Math.cos(la * D))), y = at(F.N).map(v => v / (h * D)), z = at(F.U); return new THREE.Matrix3().set(...x, ...y, ...z); });
  // the two Earths' light, measured against each other on one pose (pictures of the same places): the living one's dark tones are lifted by so much of themselves (the
  // land's and the sea's; its clouds are as white already), and a little of the air's blue laid over all, once it is about to go
  const GAIN = [1.25, .92, .62], VEIL = [0, 0, .010];
  // (its ground goes first, under its clouds, and then they do, over the very same clouds of the other: so nothing of the weather ever thins)
  // (as it goes it is a sheet over the other Earth and all that is on it: drawn after it, a hair nearer to the eye, thinner and thinner)
  function make() {
    set = SETS.world(K); root.add(set.group); Object.assign(S.world, set.params, { world_a: 1 }); set.uA.value = 1;
    set.group.traverse(o => { if (o.isGroup) o.renderOrder = 10; if (/^(clouds|air)$/.test(o.name)) o.material.uniforms.uA = over; if (o.material) { o.material.polygonOffset = true; o.material.polygonOffsetFactor = 0; o.material.polygonOffsetUnits = -9000; plain(o.material); } }); return set;
  }
  // (a page's lens finishes the whole picture, by the film layer's own curve: what is drawn here is finished already, so there it is given as the light that will show as it is meant)
  const uPlain = { value: 0 }, BACK = `
uniform float uPlain; vec3 unCurve(vec3 y) { y = max(y, 0.0); y = min(y, 0.78) + 0.13 * (1.0 - exp(-max(y - 0.78, 0.0) / 0.13)); vec3 b = 0.5 - 1.7 * y, a = 12.4 * (1.0 - y); return (sqrt(max(b * b + 0.744 * y * (1.0 - y), 0.0)) * 1.0 - b) / a; }
void main() { mainAsItWas(); if (uPlain > 0.5) {
#ifdef THIN
  gl_FragColor = vec4(unCurve(gl_FragColor.rgb), 1.0 - (1.0 - gl_FragColor.a) * (1.0 - gl_FragColor.a));
#else
#ifdef OVERLAID
  float k = max(gl_FragColor.a, 0.02); gl_FragColor.rgb = gl_FragColor.a > 0.02 ? unCurve(gl_FragColor.rgb / k) * k : unCurve(gl_FragColor.rgb);
#else
  gl_FragColor.rgb = unCurve(gl_FragColor.rgb);
#endif
#endif
} }`;
  function plain(m) { if (!m.fragmentShader || m.userData.plain) return; m.userData.plain = true; if (m.fragmentShader.split('void main()').length !== 2) throw new Error('globe: a shader with no main of its own: ' + m.name); m.fragmentShader = m.fragmentShader.replace('void main()', 'void mainAsItWas()') + BACK; m.uniforms.uPlain = uPlain; if (m.name === 'air') m.defines = Object.assign({ THIN: 1 }, m.defines); else if (m.premultipliedAlpha || (m.blending === THREE.CustomBlending && m.blendSrc === THREE.OneFactor)) m.defines = Object.assign({ OVERLAID: 1 }, m.defines); m.needsUpdate = true; }   // (THIN: a glow over the dark; laid over it in light, it would shine far out. OVERLAID: its colour is given times its alpha already; the ground's is not, and taken for such it shone while it gave way to the other)
  // ---- the network: what is picked, a way between two, the towers (its explore mode's own look; what is left out: communities, closures)
  const AIR = /^air:(?:([A-Z0-9]{3,4})(?:-([A-Z0-9]{3,4}))?)?(\^)?$/, parse = s => { const m = AIR.exec(s || ''), of = c => (c && AIRNET.NET.index.has(c) ? AIRNET.NET.index.get(c) : -1); return m ? [of(m[1]), of(m[2]), !!m[3]] : [-1, -1, false]; }, word = (a, b, t) => (a < 0 && !t ? '' : 'air:' + (a < 0 ? '' : AIRNET.NET.code[a] + (b < 0 ? '' : '-' + AIRNET.NET.code[b])) + (t ? '^' : ''));
  const NETS = (() => {
    const { NET, bestPath } = AIRNET, N = { sel: -1, way: null, towers: false, t0: 0, tower: 0 }, CYAN = [.30, .88, 1], VIOLET = [.72, .52, 1], ok = i => Number.isInteger(i) && i >= 0 && i < NET.N, SHOW = [6.98, 6.62]; let shown = null, hl = null;
    const light = i => { if (shown === i) return; shown = i; const nb = ok(i) ? Array.from(NET.adj.subarray(NET.adjS[i], NET.adjS[i + 1])) : null; hl = set.highlight('sel', nb && nb.map(j => [i, j]), CYAN, { radius: .0015, spread: .5, seed: i + 1 }); };
    Object.assign(N, {
      pick: ray => set.pick(ray), at: i => set.top(i, true, .006), name: i => [NET.code[i], NET.city[i], NET.country[i], NET.deg[i]],
      select(i) { N.none(); if (ok(i)) { N.sel = i; N.t0 = -1; } }, none() { N.sel = -1; N.way = null; set.onPath(null); set.highlight('xpath', null); },
      path(i, j) { N.none(); const r = ok(i) && ok(j) && i !== j ? bestPath(i, j, null) : null; N.way = r && r.path; if (r) { N.t0 = -1; set.onPath(r.path); set.highlight('xpath', r.path.slice(0, -1).map((p, k) => [p, r.path[k + 1]]), VIOLET, { radius: .0026, hops: r.path.slice(0, -1).map((_, k) => k + 1) }); } return N.way; },
      // (what is chosen, by its word: the same on every device of a room)
      show(s) { if (N.word === s) return; N.word = s; const [a, b, up] = parse(s); N.towers = up; if (b >= 0 && a !== b) N.path(a, b); else N.select(a); },
      put(P, net, t) {
        if (N.t0 < 0) N.t0 = t; const own = ok(N.sel), way = N.way, near = OUTSIDE.on(SHOW, P.Z, x => x), a = net * P.life; N.tower += ((N.towers ? 1 : 0) - N.tower) * .08; light(way ? -1 : own ? N.sel : near > 0 ? VIA.HOME : -1);
        Object.assign(S.world, { world_x: 1, world_xrm: 1, world_nodes: a, world_routes: a, world_route_a: way ? .3 : own ? .45 : 1 - .7 * near, world_focus: way ? 1 : 0, world_sel: own ? N.sel : -1, world_degh: a * N.tower, world_dim: a * (own || way ? .34 : .26),
          world_path: way ? Math.min(way.length - 1, (t - N.t0) / .8) : 0, world_selp: way || a <= 0 ? 0 : own ? Math.min(1, (t - N.t0) / 1.4) : near });
      },
      // (Vienna's own go over into the region's, one curve into the same curve, a little before the rest is gone)
      after(P, net) { if (hl && shown === VIA.HOME) hl.material.uniforms.uHA.value = .9 * net * (1 - OUTSIDE.on([6.42, 6.33], P.Z, OUTSIDE.step)); },
    }); return N;
  })();
  function put(P, t, o = {}) {
    if (!set) return;
    const W = set.W, U = W.U, k = P.k, sun = OUTSIDE.sun;
    WING.xr = P.xr; WING.uRelief.value = .05 + .95 * P.relief; { const m = P.like; WING.uGain.value.set(...GAIN.map(v => v * m)); WING.uVeil.value.set(...VEIL.map(v => v * m)); }
    WING.uOpen1.value.copy(CLEAR[0]); WING.uOpen2.value.copy(CLEAR[1]);
    root.scale.setScalar(OUTSIDE.R / P.w); root.quaternion.set(P.q[0], P.q[1], P.q[2], P.q[3]); v.set(-P.f[0], -OUTSIDE.R - P.f[1], -P.f[2]).multiplyScalar(1 / P.w).applyQuaternion(root.quaternion); root.position.copy(v); root.quaternion.multiply(own);
    S.world.world_life = P.life; S.world.world_planes = P.life * (P.xr ? .55 : 1); NETS.show(o.sel || ''); NETS.put(P, o.net || 0, t); root.updateMatrixWorld(true);
    set.setAlpha(1 - P.swap); over.value = 1 - P.swapc; set.update(S.world, t); NETS.after(P, o.net || 0); U.uSun.value.set(sun[0], sun[1], sun[2]);
    { let a = (t * .0012) % (2 * Math.PI); a += (CLOUDS - a) * k; U.uCl.value.set(Math.cos(a), Math.sin(a)); } U.uClear.value.w = P.like;
  }
  // ---- the stars: far away, turning with the view, few and faint beside a lit Earth; gone before the ground fills the picture
  const STARS = 26, sky = (() => {
    let n = 1; const N = 1100, rnd = () => { n = (n * 16807) % 2147483647; return n / 2147483647; }, p = new Float32Array(N * 3), c = new Float32Array(N * 3), g = new THREE.BufferGeometry();
    for (let i = 0; i < N; i++) { const y = rnd() * 2 - 1, a = rnd() * 2 * Math.PI, r = Math.sqrt(1 - y * y), b = .10 + .90 * Math.pow(rnd(), 7), h = rnd(); p.set([r * Math.cos(a), y, r * Math.sin(a)], 3 * i); c.set([b * (h < .3 ? 1 : .84), b * .92, b * (h < .3 ? .78 : 1)], 3 * i); }
    g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1.01);
    const m = new THREE.ShaderMaterial({ name: 'stars', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uA: { value: 1 }, uSize: { value: 2 } }, vertexShader: 'attribute vec3 color; varying vec3 vC; uniform float uSize, uA; void main() { float b = color.g; vC = color * uA * (0.35 + 0.65 * b); gl_PointSize = uSize * (0.75 + 0.9 * b); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'precision mediump float; varying vec3 vC; void main() { vec2 q = gl_PointCoord * 2.0 - 1.0; gl_FragColor = vec4(vC * max(1.0 - dot(q, q), 0.0), 1.0); }' });
    const o = new THREE.Points(g, m); o.name = 'stars'; o.scale.setScalar(STARS); o.renderOrder = -5; return o;
  })();
  // ---- as the story has a wing (SPEC 9.3)
  const all = new THREE.Group(); all.name = 'living';
  // (in a group of its own, for the story turns a set's group; space is dark, and from out there nothing is out of focus)
  const thing = (k, what) => { const uA = { value: 0 }, group = new THREE.Group(); group.add(what); all.add(group); up[k] = true; return { group, uA, labels: [], anchors: {}, mood: { top: '#04060b', low: '#04060b', pool: '#070a12', size: 1.2 }, scene: 'world', stop: .001, setAlpha(a) { uA.value = a; group.visible = a > 0; }, update() {} }; };
  const give = {
    flights: { prep: () => true, bits: function* () { VIA.make(); VIA.root.traverse(o => { if (o.material) plain(o.material); }); yield; return thing('flights', VIA.root); } },
    world: { prep: ms => SETS.world.prep(ms), bits: function* () { make(); yield; const w = thing('world', root); w.group.add(sky); return w; } },
  };
  const seat = new THREE.Vector3(), _z = new THREE.Vector2(), o = { net: 0 };
  function drive(V) {
    const P = OUTSIDE.seen(V), px = V.xr ? 0 : 2 / (Math.max(1, GL.renderer.domElement.clientHeight || 800) * GL.camera.projectionMatrix.elements[5]); uPlain.value = FX.u.uFin.value < .5 ? 1 : 0; o.net = V.netOn || 0; o.sel = V.sel || ''; K.U.uTime.value = V.t; K.U.uPx.value = V.xr ? XR.viewH * .5 * XR.R : GL.renderer.getDrawingBufferSize(_z).y * .5;
    { const a = V.ar ? 0 : 1 - OUTSIDE.on([6.75, 6.35], P.Z, OUTSIDE.step); sky.visible = a > 0; sky.quaternion.set(P.q[0], P.q[1], P.q[2], P.q[3]); sky.material.uniforms.uA.value = a; sky.material.uniforms.uSize.value = V.xr ? 4 : 2.4 * GL.renderer.getPixelRatio(); }
    root.visible = !!up.world && P.swapc < 1; on.world = root.visible ? 1 : 0; if (root.visible) put(P, V.t, o);
    on.flights = up.flights && VIA.put(P, V.t, o.net, px, seat.set(0, 0, V.xr ? 0 : 99)) ? 1 : 0;
  }
  // ---- pointed at and pressed: an airport of the globe, or, over the region, where one of Vienna's flights lands
  const _a = new THREE.Vector3(), _b = new THREE.Vector3(), here = (p, o) => { _a.set(p[0], p[1], p[2]).applyMatrix4(o.matrixWorld); GL.sets.trip.group.worldToLocal(_a); return [_a.x, _a.y, _a.z]; };
  function pick(rc) {
    if (o.net < .5) return null; const { NET } = AIRNET, tell = (i, at) => ({ air: NET.code[i], at, city: NET.city[i], land: NET.country[i], routes: NET.deg[i] });
    if (on.world && S.world.world_nodes > .5) { const i = NETS.pick(rc); return i < 0 ? null : tell(i, here(NETS.at(i), set.group)); } if (!on.flights) return null;
    let best = null, least = .022; for (const e of VIA.ends) { _b.set(...e.at).applyMatrix4(VIA.root.matrixWorld).sub(rc.ray.origin); const l = _b.length(), c = _b.dot(rc.ray.direction) / l, w = Math.sqrt(Math.max(0, 1 - c * c)); if (c > 0 && l > .8 && w < least) { least = w; best = e; } }
    return best && Object.assign(tell(best.i, here(best.at, VIA.root)), { only: true });
  }
  // (the first press: its routes; a second airport: the way between; the same again: nothing chosen)
  function press(sel, p) { const [a, b, up] = parse(sel), i = AIRNET.NET.index.get(p.air); if (p.only) return sel; return b < 0 && a >= 0 && i !== a ? word(a, i, up) : i === a && b < 0 ? word(-1, -1, up) : word(i, -1, up); }
  function say(sel) { const { NET } = AIRNET, [a, b, up] = parse(sel), n = i => NET.city[i], way = b >= 0 && a !== b ? AIRNET.bestPath(a, b, null) : null; return { from: a < 0 ? '' : n(a), code: a < 0 ? '' : NET.code[a], routes: a < 0 ? 0 : NET.deg[a], to: b < 0 || a === b ? '' : n(b), by: way && way.path ? way.path.slice(1, -1).map(n) : null, up, turn: word(a, b, !up) }; }
  return { pick, press, say, order: ['world', 'flights'], S, on, SETS: give, models: null, root: all, drive, net: NETS, via: VIA, get set() { return set; }, K, LG, AIRPORTS3D_DATA, dispose() {} };
})();
