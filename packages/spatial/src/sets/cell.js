// The story's one set: the cell map's model cell (sets/model.js, made once as the story starts: CM in e2_scene.js), built
// by its own buildScene as the hand-written story built it, behind the set contract (packages/lbi/src/SPEC.md, "What a
// set exports"). What that story's frame did to the cell (applyUniforms, the travelling proteins of the story and of
// explore mode, updateLight) is done here from this set's params, in its own words where it can be:
//   cell_org (the organelles shown so far, one by one), cell_org_base (all of them faintly), cell_shell (the organelles'
//   brightness: the hand-written story's cell_a; this set's own fade is cell_a, the engine's), cell_nodes, cell_routes and
//   cell_ids (the proteins, their links and the dotted links between copies, revealed), cell_route_a and cell_id_a (their
//   brightness), cell_wplace, cell_wmulti, cell_wdeg (colour by place, by number of places, by partners), cell_focus,
//   cell_path and cell_path_a (the growth signal's path, or explore's path), cell_ex and cell_ex_a (EGF meets its
//   receptor), cell_cue and cell_cue_a (the TNF relay, or explore's cue of a move), cell_prox and cell_prox_r (the
//   proximity bubble), cell_s0 ... cell_s6 (how far each move has gone); and explore mode's own (never keyed in the
//   story): cell_x (1 in explore mode), cell_iso (the place shown alone), cell_sel (the protein picked), cell_selp (its
//   links' glow), cell_bait (the proximity bait's copy).
// Radius 1 (a cell about 20 micrometres across), centred on the origin.
SETS.cell = function (K) {
  const { THREE, clamp, smooth } = K;
  const set = K.newSet('cell');
  const O = CM;
  O.buildScene(null);
  const G = O.GL, NET = O.NET, MOVES = O.MOVES, POS = O.POS;
  set.group.add(G.world);
  // every shader of the model fades with the set (its alpha times the set's fade, appended to its fragment shader before
  // it is first compiled); the cytoskeleton's lines fade by their opacity (update)
  const faded = new WeakSet();
  function fadeMat(m) {
    if (!m || !m.isShaderMaterial || faded.has(m)) return;
    faded.add(m);
    m.uniforms.uSetA = set.uA;
    m.fragmentShader = 'uniform float uSetA;\n' + m.fragmentShader.replace(/\}\s*$/, '  gl_FragColor.a *= uSetA;\n}\n');
  }
  G.world.traverse(o => fadeMat(o.material));
  // a bright overlay along links (the model's setHighlight), faded with the set; in a headset the tubes are thicker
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

  // the model's updateLight, for this set: the organelles lit from over the viewer's left shoulder (turning with the
  // camera on a screen, fixed in the room in a headset), and the proteins' size (on a screen it follows the camera's
  // distance; in a headset they keep their size in the cell). Run just before the set is drawn (the camera read from
  // its matrixWorld: a draw hook never recomposes the camera it is handed, v228)
  const LV = new THREE.Vector3(), _q = new THREE.Quaternion(), _c = new THREE.Vector3(), _m = new THREE.Matrix4();
  function look(renderer, cam) {
    const xr = !!(renderer.xr && renderer.xr.isPresenting), rig = set.group.parent && set.group.parent.parent;
    if (xr && rig) rig.getWorldQuaternion(_q); else _q.setFromRotationMatrix(cam.matrixWorld);
    LV.set(-0.55, 0.42, 1.0).normalize().applyQuaternion(_q);
    for (const mats of G.orgMats) for (const m of mats) if (m.uniforms) m.uniforms.uL.value.copy(LV);
    const U = G.U, AU = G.actorMat.uniforms;
    if (xr) { U.uScale.value = AU.uScale.value = 1; U.uPx.value = AU.uPx.value = 0.0028 * K.U.uPx.value * set.group.scale.x; return; }
    U.uPx.value = AU.uPx.value = 0;
    _c.setFromMatrixPosition(cam.matrixWorld).applyMatrix4(_m.copy(G.world.matrixWorld).invert());
    U.uScale.value = AU.uScale.value = renderer.getPixelRatio() * clamp(3.6 / Math.max(_c.length(), 1e-3), 0.75, 2.4);
  }
  const probe = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3)),
    new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }));
  probe.frustumCulled = false; probe.renderOrder = -100;
  probe.onBeforeRender = (renderer, scene, cam) => look(renderer, cam);
  set.group.add(probe);

  // what the story tells the set once it is written (story): its travelling proteins ({ from, to, t0, t1, a, col, fail }),
  // the proximity bait and radius it shows, and the relay's length in hops (the cue's progress is keyed 0 to 1)
  const STO = { travel: [], bait: -1, r: 1, cueLen: 1 };
  const MK = MOVES.map((_, k) => 'cell_s' + k);
  const params = { cell_a: 1, cell_org: 0, cell_org_base: 0, cell_shell: 1, cell_nodes: 0, cell_routes: 0, cell_route_a: 1, cell_ids: 0, cell_id_a: 1,
    cell_wplace: 1, cell_wmulti: 0, cell_wdeg: 0, cell_focus: 0, cell_path: 0, cell_path_a: 1, cell_ex: 0, cell_ex_a: 1, cell_cue: 0, cell_cue_a: 1,
    cell_prox: 0, cell_prox_r: 0, cell_x: 0, cell_iso: -1, cell_sel: -1, cell_selp: 0, cell_bait: -1 };
  for (const n of MK) params[n] = 0;
  const list = [];
  function update(S, t) {
    const U = G.U, RU = G.RU, IU = G.IU, explore = S.cell_x > 0.5;
    U.uReveal.value = S.cell_nodes; U.uWPlace.value = S.cell_wplace; U.uWMulti.value = S.cell_wmulti; U.uWDeg.value = S.cell_wdeg || 0;
    U.uFocus.value = S.cell_focus; U.uPathProg.value = S.cell_path;
    for (let k = 0; k < MOVES.length; k++) U.uScen.value[k] = S[MK[k]];
    U.uIso.value = explore ? S.cell_iso : -1; U.uSel.value = explore ? S.cell_sel : -1;
    const bait = explore ? S.cell_bait : STO.bait, pr = Math.max(1e-4, S.cell_prox_r * (explore ? 1 : STO.r));
    if (bait >= 0) U.uProx.value.set(POS[3 * bait], POS[3 * bait + 1], POS[3 * bait + 2], pr);
    U.uProxOn.value = S.cell_prox;
    RU.uReveal.value = S.cell_routes; RU.uAlpha.value = 0.55 * S.cell_route_a; RU.uWPlace.value = S.cell_wplace;
    RU.uIso.value = U.uIso.value; RU.uFocus.value = S.cell_focus; RU.uProxOn.value = S.cell_prox;
    G.routes.visible = RU.uReveal.value > 0.0001 && RU.uAlpha.value > 0.001;   // (an invisible set of routes costs a draw and its triangles)
    IU.uReveal.value = S.cell_ids; IU.uAlpha.value = 0.75 * S.cell_id_a; IU.uIso.value = U.uIso.value; IU.uSel.value = U.uSel.value; IU.uFocus.value = S.cell_focus * 0.6;
    // organelles: revealed one by one in the story, dimmed when one place is shown alone
    const isoOrg = explore && S.cell_iso >= 0 ? O.ORG_OF_PLACE[NET.PK[S.cell_iso]] : -2;
    G.orgMats.forEach((mats, k) => {
      let a = Math.max(clamp(S.cell_org - k, 0, 1), S.cell_org_base || 0) * S.cell_shell;
      if (isoOrg > -2) a *= k === isoOrg || k === 0 ? 1 : 0.25;
      for (const m of mats) {
        if (m.uniforms) m.uniforms.uA.value = a;
        else { m.opacity = m.userData.base * a * set.uA.value; m.visible = a * set.uA.value > 0.01; }
      }
    });
    const pb = G.bubble;
    pb.visible = S.cell_prox > 0.01 && bait >= 0;
    if (pb.visible) { pb.position.set(POS[3 * bait], POS[3 * bait + 1], POS[3 * bait + 2]); pb.scale.setScalar(pr); pb.material.uniforms.uA.value = 0.6 * S.cell_prox; }
    const H = G.highlights;
    const hl = (k, p, a) => { const m = H[k]; if (!m) return; m.material.uniforms.uProg.value = p; m.material.uniforms.uAlpha.value = a; m.visible = a > 0.003 && p > 0.001; };
    hl('ex', S.cell_ex, explore ? 0 : S.cell_ex_a);
    hl('cue', S.cell_cue * STO.cueLen, explore ? 0 : S.cell_cue_a);
    hl('path', S.cell_path, explore ? 0 : S.cell_path_a);
    hl('xcue', S.cell_cue, explore ? S.cell_cue_a : 0);
    hl('sel', S.cell_selp, explore ? 0.9 : 0);
    hl('xpath', S.cell_path, explore ? 1 : 0);
    // travelling proteins: in the story the ones it lists, at story time t; in explore mode those of a move under way
    // (a failing one, CFTR, turns red and stops)
    list.length = 0;
    if (!explore) {
      for (const tr of STO.travel) {
        if (t < tr.t0 - 0.2 || t > tr.a + 0.5) continue;
        const x = smooth((t - tr.t0) / (tr.t1 - tr.t0));
        const a = Math.min(smooth((t - tr.t0 + 0.2) / 0.4), 1 - smooth((t - tr.t1) / 0.6));
        list.push({ from: tr.from, to: tr.to, x, a, col: tr.col, fail: tr.fail });
      }
    } else {
      MOVES.forEach((m, j) => {
        const s = S[MK[j]];
        if (s <= 0.002 || s >= 0.998) return;
        const a = Math.min(smooth(s / 0.08), smooth((1 - s) / 0.08));
        m.travelers.forEach(([f, to]) => list.push({ from: f, to, x: s, a, col: [1.0, 0.82, 0.3] }));
        m.fails.forEach(([f, to]) => list.push({ from: f, to, x: s, a: 1, col: [1.0, 0.82, 0.3], fail: true }));
      });
    }
    O.setActors(list);
  }

  // the copy nearest a ray (a THREE.Raycaster, world coordinates; the model's pickCopyWith, in this frame): proteins not
  // there now are skipped, and those outside the place shown alone (iso); big hubs win ties. -1: none
  const _o = new THREE.Vector3(), _d = new THREE.Vector3(), _inv = new THREE.Matrix4();
  function pick(ray, iso) {
    _inv.copy(G.world.matrixWorld).invert();
    const o = _o.copy(ray.ray.origin).applyMatrix4(_inv), d = _d.copy(ray.ray.direction).transformDirection(_inv);
    const { NC, cDeg, maxCDeg } = NET;
    let best = -1, bs = Infinity;
    for (let c = 0; c < NC; c++) {
      if (!O.isThere(c) || (iso >= 0 && NET.cPlace[c] !== iso)) continue;
      const vx = POS[3 * c] - o.x, vy = POS[3 * c + 1] - o.y, vz = POS[3 * c + 2] - o.z, t = vx * d.x + vy * d.y + vz * d.z;
      if (t <= 0) continue;
      const ang = Math.sqrt(Math.max(0, vx * vx + vy * vy + vz * vz - t * t)) / t;
      if (ang > 0.026) continue;
      const sc = ang - 0.008 * Math.sqrt(cDeg[c] / maxCDeg) + t * 0.004;
      if (sc < bs) { bs = sc; best = c; }
    }
    return best;
  }

  return Object.assign(set, {
    params, update,
    anchors: { centre: [0, 0, 0], nucleus: O.CELL.nuc.c },
    labels: [],
    // the explore view the hand-written story opened on ([lat 18, lon 40, 3.4 above the surface]), as a view
    cam: { default: [130, 18, 4.4, 0, 0, 0] },
    highlight, hlScale, pick,
    story: o => Object.assign(STO, o),
    model: O,
  });
};
