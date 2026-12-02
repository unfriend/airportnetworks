// The story's one set: the protein story's cell and its network (sets/model.js, made once as the story starts: CM in
// e2_scene.js), built by its own buildScene as the hand-written story built it, behind the set contract
// (packages/lbi/src/SPEC.md, "What a set exports"). What that story's frame did to the cell (applyUniforms, updateLight)
// is done here from this set's params, in its own words where it can be:
//   cell_nodes (the proteins revealed: the hand-written story's node_reveal), cell_routes and cell_route_a (the
//   interactions revealed and their brightness: route_reveal, route_alpha), cell_wdeg, cell_wbtw, cell_wcomm (colour by
//   partners, by betweenness, by module: w_deg, w_btw, w_comm), cell_degh and cell_btwh (the pillars' heights: deg_h,
//   btw_h), cell_focus (the proteins marked glow, the rest dims: path_focus), cell_path (how far a path has grown:
//   path_prog), cell_rnd and cell_tgt (the random and the targeted knockouts: rnd_rm, tgt_rm), cell_xrm (explore's
//   knockouts shown: xrm), and each highlight's growth and brightness: cell_ex and cell_ex_a (p53 and MDM2), cell_ams
//   and cell_ams_a (p53's partners), cell_anc and cell_anc_a (the breast cancer module), cell_ex2 and cell_ex2_a (PARP1
//   next to it), cell_path_a (the path from BACE1); and explore mode's own (never keyed in the story): cell_x (1 in
//   explore mode), cell_iso (the module shown alone), cell_sel (the protein picked), cell_selp (its links' glow).
//   This set's own fade is cell_a, the engine's.
// What the story and explore mode mark on the proteins (the set of them that glows, the path, the knockouts) are the
// model's attributes, set by setPathAttribute, setFocusSet and setClosedAttributes as the hand-written story set them.
// Radius 1 (the cell's membrane), centred on the origin; the nucleus is the inner sphere.
SETS.cell = function (K) {
  const { THREE, clamp } = K;
  const set = K.newSet('cell');
  const O = CM;
  O.buildScene(null);
  const G = O.GL, NET = O.NET;
  set.group.add(G.world);
  // every shader of the model fades with the set (its alpha times the set's fade, appended to its fragment shader before
  // it is first compiled)
  const faded = new WeakSet();
  function fadeMat(m) {
    if (!m || !m.isShaderMaterial || faded.has(m)) return;
    faded.add(m);
    m.uniforms.uSetA = set.uA;
    m.fragmentShader = 'uniform float uSetA;\n' + m.fragmentShader.replace(/\}\s*$/, '  gl_FragColor.a *= uSetA;\n}\n');
  }
  G.world.traverse(o => fadeMat(o.material));
  // a bright overlay along interactions (the model's setHighlight), faded with the set; in a headset the tubes are
  // thicker (hlScale: the hand-written story's 1.4 there)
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

  // the model's updateLight, for this set: the membrane lit from over the viewer's left shoulder (turning with the camera on
  // a screen, fixed in the room in a headset), and the proteins' size (on a screen it follows the camera's distance; in a
  // headset they keep their size in the cell). Run just before the set is drawn (the camera read from its matrixWorld: a
  // draw hook never recomposes the camera it is handed, v228)
  const LV = new THREE.Vector3(), _q = new THREE.Quaternion(), _c = new THREE.Vector3(), _m = new THREE.Matrix4();
  function look(renderer, cam) {
    const xr = !!(renderer.xr && renderer.xr.isPresenting), rig = set.group.parent && set.group.parent.parent;
    if (xr && rig) rig.getWorldQuaternion(_q); else _q.setFromRotationMatrix(cam.matrixWorld);
    LV.set(-0.55, 0.42, 1.0).normalize().applyQuaternion(_q);
    G.globeMat.uniforms.uL.value.copy(LV);
    const U = G.U;
    if (xr) { U.uScale.value = 1; U.uPx.value = 0.0028 * K.U.uPx.value * set.group.scale.x; return; }
    U.uPx.value = 0;
    _c.setFromMatrixPosition(cam.matrixWorld).applyMatrix4(_m.copy(G.world.matrixWorld).invert());
    U.uScale.value = renderer.getPixelRatio() * clamp(3.6 / Math.max(_c.length(), 1e-3), 0.75, 2.4);
  }
  const probe = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3)),
    new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }));
  probe.frustumCulled = false; probe.renderOrder = -100;
  probe.onBeforeRender = (renderer, scene, cam) => look(renderer, cam);
  set.group.add(probe);

  const params = { cell_a: 1, cell_nodes: 0, cell_routes: 0, cell_route_a: 1, cell_ex: 0, cell_ex_a: 1, cell_ex2: 0, cell_ex2_a: 1,
    cell_ams: 0, cell_ams_a: 1, cell_anc: 0, cell_anc_a: 1, cell_path: 0, cell_path_a: 1, cell_focus: 0, cell_wdeg: 0, cell_wbtw: 0,
    cell_wcomm: 0, cell_degh: 0, cell_btwh: 0, cell_rnd: 0, cell_tgt: 0, cell_xrm: 0, cell_x: 0, cell_iso: -1, cell_sel: -1, cell_selp: 0 };
  // the pillars' heights as last drawn (labels on a protein stand on its pillar: labelAt)
  const H = { deg: 0, btw: 0 };
  function update(S) {
    const U = G.U, RU = G.RU, explore = S.cell_x > 0.5;
    H.deg = S.cell_degh; H.btw = S.cell_btwh;
    U.uReveal.value = S.cell_nodes; U.uWDeg.value = S.cell_wdeg; U.uWBtw.value = S.cell_wbtw; U.uWComm.value = S.cell_wcomm;
    U.uFocus.value = S.cell_focus; U.uPathProg.value = S.cell_path; U.uRndRm.value = S.cell_rnd; U.uTgtRm.value = S.cell_tgt;
    U.uXrm.value = S.cell_xrm; U.uDegH.value = S.cell_degh; U.uBtwH.value = S.cell_btwh;
    U.uIso.value = explore ? S.cell_iso : -1; U.uSel.value = explore ? S.cell_sel : -1;
    RU.uReveal.value = S.cell_routes; RU.uAlpha.value = 0.55 * S.cell_route_a; RU.uWComm.value = S.cell_wcomm;
    RU.uRndRm.value = S.cell_rnd; RU.uTgtRm.value = S.cell_tgt; RU.uXrm.value = S.cell_xrm; RU.uIso.value = U.uIso.value;
    G.pillars.visible = S.cell_degh + S.cell_btwh > 0.002;
    G.routes.visible = RU.uReveal.value > 0.0001 && RU.uAlpha.value > 0.001;   // (an invisible set of routes costs a draw and its triangles)
    const HL = G.highlights;
    const hl = (k, p, a) => { const m = HL[k]; if (!m) return; m.material.uniforms.uProg.value = p; m.material.uniforms.uAlpha.value = a; m.visible = a > 0.003 && p > 0.001; };
    hl('ex', S.cell_ex, explore ? 0 : S.cell_ex_a);
    hl('ex2', S.cell_ex2, explore ? 0 : S.cell_ex2_a);
    hl('ams', S.cell_ams, explore ? 0 : S.cell_ams_a);
    hl('anc', S.cell_anc, explore ? 0 : S.cell_anc_a);
    hl('path', S.cell_path, explore ? 0 : S.cell_path_a);
    hl('sel', S.cell_selp, explore ? 0.9 : 0);
    hl('xpath', S.cell_path, explore ? 1 : 0);
  }

  // where a label on protein i stands (in the set's frame): just above it, on top of its pillar when h says so ('deg':
  // the pillars as last drawn), as the hand-written story's labels stood; into o where given (a label's own, kept: no
  // new array a frame), else a new array
  function labelAt(i, h, o) {
    const hh = h ? G.attr.aHDeg[i] * H.deg + G.attr.aHBtw[i] * H.btw : 0, r = NET.R[i] + hh + 0.01;
    o = o || [0, 0, 0];
    o[0] = NET.P[3 * i] * r; o[1] = NET.P[3 * i + 1] * r; o[2] = NET.P[3 * i + 2] * r;
    return o;
  }
  // the protein nearest a ray (a THREE.Raycaster, world coordinates; the hand-written story's pickAirportWith, in this
  // frame): on top of its pillar, big hubs win ties. -1: none
  const _o = new THREE.Vector3(), _d = new THREE.Vector3(), _inv = new THREE.Matrix4();
  function pick(ray) {
    _inv.copy(G.world.matrixWorld).invert();
    const o = _o.copy(ray.ray.origin).applyMatrix4(_inv), d = _d.copy(ray.ray.direction).transformDirection(_inv);
    const { P, N, deg, maxDeg } = NET, ah = G.attr.aHDeg, bh = G.attr.aHBtw;
    let best = -1, bs = Infinity;
    for (let i = 0; i < N; i++) {
      const px = P[3 * i], py = P[3 * i + 1], pz = P[3 * i + 2];
      const r = NET.R[i] + ah[i] * H.deg + bh[i] * H.btw;
      const vx = px * r - o.x, vy = py * r - o.y, vz = pz * r - o.z, t = vx * d.x + vy * d.y + vz * d.z;
      if (t <= 0) continue;
      const ang = Math.sqrt(Math.max(0, vx * vx + vy * vy + vz * vz - t * t)) / t;
      if (ang > 0.026) continue;
      const sc = ang - 0.008 * Math.sqrt(deg[i] / maxDeg);
      if (sc < bs) { bs = sc; best = i; }
    }
    return best;
  }

  return Object.assign(set, {
    params, update,
    anchors: { centre: [0, 0, 0] },
    labels: [],
    // the explore view the hand-written story opened on ([lat 26, lon -55, 3.5 above the surface]), as a view
    cam: { default: [35, 26, 4.5, 0, 0, 0] },
    highlight, hlScale, labelAt, pick,
    model: O,
  });
};
