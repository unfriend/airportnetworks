// The story's one set: the airports story's globe (sets/model.js, made once as the story starts: AM, below),
// built by its own buildScene as the hand-written story built it (its globe the shared globe parts', @globe-look, with the
// story's options, GLOBE), behind the set contract (packages/lbi/src/SPEC.md, "What
// a set exports"). What that story's frame did to the globe (applyUniforms, updateLight) is done here from this set's
// params, in its own words where it can be:
//   globe_nodes and globe_routes (the airports and the routes, revealed), globe_route_a (the routes' brightness),
//   globe_ex and globe_ex_a (London to New York), globe_ams and globe_ams_a (Amsterdam's routes), globe_anc and
//   globe_anc_a (Anchorage's), globe_path and globe_path_a (the shortest path, hop by hop, or explore's path),
//   globe_focus (the path's airports stand out), globe_wdeg, globe_wbtw and globe_wcomm (colour by routes, betweenness or
//   community), globe_degh and globe_btwh (the pillars' heights by routes or betweenness), globe_rnd and globe_tgt (the
//   random and the most central airports closed: 0 to 1, and 0 to 4 quarters of a hundred), globe_xrm (explore's
//   closures shown); and explore mode's own (never keyed in the story): globe_x (1 in explore mode), globe_iso (the
//   community shown alone), globe_sel (the airport picked), globe_selp (its routes' glow).
// Radius 1, centred on the origin, y up, lon 0 towards +x, lon 90 E towards -z (as in the hand-written story).

// the globe's options (the shared globe parts, tools/engine/SPEC.md, "The globe parts"): the defaults are this story's look;
// its explore mode opens on [lat 26, lon -55, 3.5 above the surface] (where the hand-written story opened it). Here among
// the sets, not in engine/e2_scene.js, so the set harness draws the set by itself (tools/engine/shot.mjs airports globe);
// globeOptions is a function, there before its part's line in the program
const GLOBE = globeOptions({ explore: [26, -55, 3.5, 0, 0] });
// the airports story's globe, made once as the story starts (sets/model.js, wrapped by build.mjs as AIRPORTS_GLOBE): its
// network and maths now, its scene when the set is built (below). Its own renderer is never made: the engine's is the one
// (buildScene), and the globe's scene goes into the set's group. (Its renderer stands in for the engine's, which owns the
// canvas: the globe asks it only how big a land texture the graphics card takes, when the set is built)
const AM = AIRPORTS_GLOBE({ makeRenderer: () => ({ xr: {}, setPixelRatio() {}, capabilities: GL.renderer.capabilities }), globe: GLOBE });

SETS.globe = function (K) {
  const { THREE, clamp } = K;
  const set = K.newSet('globe');
  const O = AM;
  O.buildScene(null);
  const G = O.GL, NET = O.NET, { P } = NET;
  set.group.add(G.world);
  // every shader of the globe fades with the set (its alpha times the set's fade, appended to its fragment shader before
  // it is first compiled; the story shows the set throughout)
  const faded = new WeakSet();
  function fadeMat(m) {
    if (!m || !m.isShaderMaterial || faded.has(m)) return;
    faded.add(m);
    m.uniforms.uSetA = set.uA;
    m.fragmentShader = 'uniform float uSetA;\n' + m.fragmentShader.replace(/\}\s*$/, '  gl_FragColor.a *= uSetA;\n}\n');
  }
  G.world.traverse(o => fadeMat(o.material));
  // a bright overlay of routes (the globe's setHighlight), faded with the set; in a headset the tubes are thicker
  // (hlScale: the hand-written story's 1.4 there)
  const highlight = (key, pairs, color, opts) => { const m = O.setHighlight(key, pairs, color, opts); if (m) fadeMat(m.material); return m; };
  function hlScale(scale) {
    if ((G.hlScale || 1) === scale) return;
    G.hlScale = scale;
    for (const k of Object.keys(G.highlights)) {
      const m = G.highlights[k], [pairs, color, opts] = m.userData.args, u = m.material.uniforms;
      const prog = u.uProg.value, alpha = u.uAlpha.value, vis = m.visible;
      const n = highlight(k, pairs, color, opts);
      if (n) { n.material.uniforms.uProg.value = prog; n.material.uniforms.uAlpha.value = alpha; n.visible = vis; }
    }
  }

  // the globe's updateLight, for this set: the land lit from over the viewer's left shoulder and the atmosphere's middle and
  // size (the shared globeLight: turning with the camera on a screen, fixed in the room in a headset), and the airports'
  // size (on a screen it follows the camera's distance; in a headset they keep their size on the globe). Run just before
  // the set is drawn (the camera read from its matrixWorld: a draw hook never recomposes the camera it is handed, v228)
  const _c = new THREE.Vector3(), _m = new THREE.Matrix4();
  function look(renderer, cam) {
    const xr = !!(renderer.xr && renderer.xr.isPresenting), mw = G.world.matrixWorld;
    globeLight(renderer, cam, mw, set.group.parent && set.group.parent.parent, G.globeMat, G.atmMat, GLOBE.sun);
    if (xr) { G.U.uScale.value = 1; G.U.uPx.value = 0.0028 * K.U.uPx.value * set.group.scale.x; return; }
    G.U.uPx.value = 0;
    _c.setFromMatrixPosition(cam.matrixWorld).applyMatrix4(_m.copy(mw).invert());
    G.U.uScale.value = renderer.getPixelRatio() * clamp(3.6 / Math.max(_c.length(), 1e-3), 0.75, 2.4);
  }
  const probe = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3)),
    new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }));
  probe.frustumCulled = false; probe.renderOrder = -100;
  probe.onBeforeRender = (renderer, scene, cam) => look(renderer, cam);
  set.group.add(probe);

  const params = { globe_a: 1, globe_nodes: 0, globe_routes: 0, globe_route_a: 1, globe_ex: 0, globe_ex_a: 1, globe_ams: 0, globe_ams_a: 1,
    globe_anc: 0, globe_anc_a: 1, globe_path: 0, globe_path_a: 1, globe_focus: 0, globe_wdeg: 0, globe_wbtw: 0, globe_wcomm: 0,
    globe_degh: 0, globe_btwh: 0, globe_rnd: 0, globe_tgt: 0, globe_xrm: 0, globe_x: 0, globe_iso: -1, globe_sel: -1, globe_selp: 0 };
  // the pillars' heights as last drawn (labels on their tops: top; the headset's picks)
  const H = { deg: 0, btw: 0 };
  // the hand-written story's applyUniforms
  function update(S) {
    const U = G.U, RU = G.RU, explore = S.globe_x > 0.5;
    H.deg = S.globe_degh; H.btw = S.globe_btwh;
    U.uReveal.value = S.globe_nodes; U.uWDeg.value = S.globe_wdeg; U.uWBtw.value = S.globe_wbtw; U.uWComm.value = S.globe_wcomm;
    U.uFocus.value = S.globe_focus; U.uPathProg.value = S.globe_path; U.uRndRm.value = S.globe_rnd; U.uTgtRm.value = S.globe_tgt;
    U.uXrm.value = S.globe_xrm; U.uDegH.value = S.globe_degh; U.uBtwH.value = S.globe_btwh;
    U.uIso.value = explore ? S.globe_iso : -1; U.uSel.value = explore ? S.globe_sel : -1;
    RU.uReveal.value = S.globe_routes; RU.uAlpha.value = 0.2 * S.globe_route_a; RU.uWComm.value = S.globe_wcomm;
    RU.uRndRm.value = S.globe_rnd; RU.uTgtRm.value = S.globe_tgt; RU.uXrm.value = S.globe_xrm; RU.uIso.value = U.uIso.value;
    G.pillars.visible = S.globe_degh + S.globe_btwh > 0.002;
    G.routes.visible = RU.uReveal.value > 0.0001 && RU.uAlpha.value > 0.001;   // (an invisible set of routes costs a draw and its triangles)
    const HL = G.highlights;
    const hl = (k, p, a) => { const m = HL[k]; if (!m) return; m.material.uniforms.uProg.value = p; m.material.uniforms.uAlpha.value = a; m.visible = a > 0.003 && p > 0.001; };
    hl('ex', S.globe_ex, explore ? 0 : S.globe_ex_a);
    hl('ams', S.globe_ams, explore ? 0 : S.globe_ams_a);
    hl('anc', S.globe_anc, explore ? 0 : S.globe_anc_a);
    hl('path', S.globe_path, explore ? 0 : S.globe_path_a * O.PATH_A);
    hl('sel', S.globe_selp, explore ? 0.9 : 0);
    hl('xpath', S.globe_path, explore ? O.PATH_A : 0);
  }
  // an airport's place on the globe, on top of its pillar (h: none, or the pillars' heights as last drawn), a little
  // above it (lift): where its label and the headset's pointer go; into o where given (a label's own, kept: no new array
  // a frame), else a new array
  const top = (i, h, lift, o) => {
    const r = 1 + O.LIFT + (h ? G.attr.aHDeg[i] * H.deg + G.attr.aHBtw[i] * H.btw : 0) + (lift || 0);
    o = o || [0, 0, 0];
    o[0] = P[3 * i] * r; o[1] = P[3 * i + 1] * r; o[2] = P[3 * i + 2] * r;
    return o;
  };
  // how far a point on (or over) the globe shows from the camera at c (both in the set's frame): it fades out as it
  // slips behind the globe (the shared labelFade asks it of every label on the globe, on a screen and in a headset)
  const shows = (p, c) => globeShows(p, c, 1);
  // a point a label (or a sound) names: an airport, on the ground (at(i), or its code: 'LHR') or on top of its pillar
  // (at(i, true), 'AMS.top'), as a function of its own place (kept: no array a frame) that follows the pillars' heights
  const at = (i, onTop) => { const o = [0, 0, 0]; return () => top(i, onTop, 0.004, o); };
  const point = w => { const m = /^([A-Z0-9]{3,4})(\.top)?$/.exec(w), i = m ? NET.index.get(m[1]) : undefined; return i === undefined ? null : at(i, !!m[2]); };

  // the airport nearest a ray (a THREE.Raycaster, world coordinates; the hand-written story's pickAirportWith, in this
  // frame): airports beyond the horizon are skipped, big hubs win ties. -1: none
  const _o = new THREE.Vector3(), _d = new THREE.Vector3(), _inv = new THREE.Matrix4();
  function pick(ray) {
    _inv.copy(G.world.matrixWorld).invert();
    const o = _o.copy(ray.ray.origin).applyMatrix4(_inv), d = _d.copy(ray.ray.direction).transformDirection(_inv);
    const { N, deg, maxDeg } = NET, ah = G.attr.aHDeg, bh = G.attr.aHBtw;
    let best = -1, bs = Infinity;
    for (let i = 0; i < N; i++) {
      const px = P[3 * i], py = P[3 * i + 1], pz = P[3 * i + 2];
      if (px * o.x + py * o.y + pz * o.z < 1.0) continue;
      const r = 1 + O.LIFT + ah[i] * H.deg + bh[i] * H.btw;
      const vx = px * r - o.x, vy = py * r - o.y, vz = pz * r - o.z, t = vx * d.x + vy * d.y + vz * d.z;
      if (t <= 0) continue;
      const ang = Math.sqrt(Math.max(0, vx * vx + vy * vy + vz * vz - t * t)) / t;
      if (ang > 0.026) continue;
      const sc = ang - 0.008 * Math.sqrt(deg[i] / maxDeg);
      if (sc < bs) { bs = sc; best = i; }
    }
    return best;
  }

  // the routes' buffers sent to the graphics card in the load, not in the frame that first shows them (the edges
  // chapter): one draw of the routes alone, every route thrown out by its shader (their alpha is 0 until then), into a
  // 1-pixel target of its own with xr off, both put back at once (the hand-written story's primeRoutes)
  function prime() {
    const r = GL.renderer, rl = G.routes;
    if (!r || !rl) return;
    const rt = new THREE.WebGLRenderTarget(1, 1), sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
    const xe = r.xr.enabled, prev = r.getRenderTarget(), vis = rl.visible, a = G.RU.uAlpha.value;
    cam.position.set(0, 0, 4); cam.updateMatrixWorld();
    sc.autoUpdate = false; sc.children = [rl];   // (a stand-in parent, as warm's: the routes stay in the globe)
    try {
      r.xr.enabled = false; r.setRenderTarget(rt);
      rl.visible = true; G.RU.uAlpha.value = 0;
      r.render(sc, cam);
    } catch (e) { /* sent on first use instead */ } finally {
      rl.visible = vis; G.RU.uAlpha.value = a; sc.children = [];
      r.setRenderTarget(prev); r.xr.enabled = xe;
      rt.dispose();
    }
  }

  return Object.assign(set, {
    params, update,
    anchors: { centre: [0, 0, 0] },
    labels: [],
    // the explore view the hand-written story opened on (GLOBE.explore: [lat 26, lon -55, 3.5 above the surface]), as a view
    cam: { default: globeToView(GLOBE.explore) },
    highlight, hlScale, pick, top, at, point, shows, prime,
    model: O,
  });
};
