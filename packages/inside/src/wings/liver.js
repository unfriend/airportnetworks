// The end of the liver's wing (src/wings/liver.mjs): All the way in 3's levels from the liver's skin to the double helix, in that story's own scope, driven by our view. What it is for the story: what src/wing.js is for a
// wing of the film layer's sets (order, S, on, SETS, drive, dispose), and one group, root, in which all of it hangs, for its light is worked out in that group's frame.
//   The levels hold one point still, a base pair 6 mm under the skin (F). They lie flat on the figure's liver at first, their up out of the body; then they tip (V.tip, degrees: sets/tree.js), till a page looks down
//   on them at 55 degrees and a headset's wearer stands over them, level, as that story has it on each.
const LIVER = yield* (function* () {
  const PARTS = DIVE_CHAIN.filter(k => k !== 'chromatin' && k !== 'helix'), K1 = diveKit(makeKit(THREE)), root = new THREE.Group(), sets = {}, S = {}, on = {}, P = { dz: -1 }, D = Math.PI / 180, LOG = Math.log10;
  root.name = 'liver'; for (const k of DIVE_CHAIN) { yield; const s = sets[k] = SETS[k](K1); s.uA.value = 1; s.group.visible = false; root.add(s.group); }
  yield; diveSetup(K1, sets, root); yield; const FILES = Object.fromEntries(DIVE_CHAIN.map(k => [k, ['places', 'shaders', ...(sets[k].files || [])]])); FILES.cell.push('cells');   // (one's lids are the tissue's: whoever comes straight to one cell has not seen the tissue)
  // (a unit of theirs: as large in a headset's room as it is there, .36 m; on a page so that their eye stands where ours does)
  const UNIT = xr => (xr ? .36 / .45 : 3.6 / DIVE.seat.page), F = [0, 0, -.006], give = {}, got = {}, up = {};
  let told = false;
  for (const k of PARTS) {
    S[k] = {}; on[k] = 0;
    give[k] = {
      // (the next level's files are asked for as soon as this one's are in, the networks' not: they bring their own; the light's grain is made in a Worker)
      prep: ms => { if (!(got[k] = got[k] || FORMS.load(FILES[k]))(ms)) return false; const n = PARTS.find(j => FILES[j] && !got[j]); if (n) got[n] = FORMS.load(FILES[n]); return D3.prep(ms, true); },
      bits: function* () {
        // (the programs' texts as that story has them ready, data/shaders.bin: worked out here they take a headset some fifty milliseconds each)
        if (!told) { told = true; D3.given(FORMS.table('shaders.list'), FORMS.table('shaders.of')); yield; }
        if (!DIVE.bg) { const g = new THREE.SphereGeometry(DIVE.far, 24, 16); g.userData = { box: [[0, 0, 0], [1, 1, 1]], thickMax: 1 }; const m = new THREE.Mesh(g, D3.mat('haze', { geo: g })); yield; while (D3.lean && D3.lean(m.material)) yield; m.name = 'd3:back'; m.frustumCulled = false; m.renderOrder = 1000; m.visible = false; if (D3.hook) D3.hook(m); root.add(DIVE.bg = m); yield; }
        let group; { const s = sets[k], b = s.build && s.build(K1, DIVE.F[k]); if (b && b.next) yield* b; else if (b === true) while (s.build(K1, DIVE.F[k]) === true) yield; s.stood = true; group = s.group; yield* diveLean(group, s.mats); }
        up[k] = true; const uA = { value: 0 }; return { group, uA, labels: [], anchors: {}, setAlpha(a) { uA.value = a; group.visible = a > 0; if (turned[k]) group.quaternion.copy(turned[k]); }, update() {} };
      },
    };
  }
  // the switch's networks on this way (sets/net_cells.js, net_map.js, net_small.js), in micrometres and nanometres: the slice lies in the plane of our lobule's top; the map stands in the cell as that level has it, bent as it is bent
  const turned = {};     // (how a level lies, that story's own turn: the engine's updateSets, which comes after us, sets every set's turn about its up to 0; setAlpha puts it back)
  const NIGH = 'c1.z = uNigh * (c1.z + c1.w) - c1.w;', um = {}, lies = {}, its = {}; let lwNow = 0;     // (um: takes the root's own turn and size away again, for the light and the haze are reckoned in view units; lies: how each lies in them)
  const hung = (k, unit = 1e-6) => ({ name: k, world: { unit }, TRIP: { view: VIEW, level: set => { const g = lies[k] = new THREE.Group(); g.matrixAutoUpdate = false; set.group.add(g); return its[k] = { g, lw: 0, on: false, put() { this.lw = lwNow; g.visible = this.on = true; return true; } }; } } }), roomOf = () => { let m = null; sets.cell.group.traverse(o => { if (!m && o.isMesh && o.material && o.material.uniforms && o.material.uniforms.uSpread) m = o; }); return m; };
  function bend() {
    const u = roomOf().material.uniforms, own = { uNigh: D3.u.uNigh }; for (const n of ['uWin', 'uBowl', 'uOver', 'uMid', 'uWide', 'uRide', 'uUpto', 'uSpread', 'uFold', 'uRibo']) own[n] = u[n];
    return { uniforms: own, depth: NIGH, head: CELL_NUM(PL.cell, CELL_RIDE).replace('float vMelt;', '').replace(/highp vec3 ceEye\(\)[^\n]*\n/, '') + ' uniform highp float uNigh;',
      call: (P, mc) => `{ CeR R = ceRide(${mc} / 12.5); ${P} = ${P} * R.g + vec3(0.0, (R.y + uRide) * 12.5, 0.0); highp float fd = length(vec3(${mc}.x * R.g, ${P}.y, ${mc}.y * R.g)) / 12.5 * uFold.x, fo = max(fd - 0.62, 0.0) * 2.5; ${P}.y -= fo * fo * uFold.y * 12.5; }` };
  }
  const NETS = { net_cells: function* () { return yield* netCellsSet.bits(K, Object.assign(hung('net_cells'), { ride: { head: 'uniform highp float uNigh;', uniforms: { uNigh: D3.u.uNigh }, depth: NIGH } })); }, net_map: () => netMapSet.bits(K, Object.assign(hung('net_map'), { cell: 'liver', ride: bend() })),
    net_small: function* () { return yield* netSmallSet.bits(K, Object.assign(hung('net_small', 1e-9), { net: 'gene', fat: 1.35, front: 9, ride: { head: 'uniform highp float uNigh;', uniforms: { uNigh: D3.u.uNigh }, depth: NIGH } })); } };
  for (const k in NETS) {
    PARTS.push(k); S[k] = {}; on[k] = 0; const g = um[k] = new THREE.Group(); g.matrixAutoUpdate = false; root.add(g);
    give[k] = { prep: ms => (k === 'net_map' ? NETPROT.load(ms) && !!up.cell : k === 'net_small' ? !!up.mol_gene : netCellsSet.prep(ms)), bits: function* () { const s = yield* NETS[k](); g.add(s.group); up[k] = s; return s; } };
  }
  // where they hang: the slice by the view's own width (root's unit is ten to the Z metres), the map by the matrix of the giver's own cell
  const M = new THREE.Matrix4(), M2 = new THREE.Matrix4(), ex = new THREE.Vector3(), ey = new THREE.Vector3(), ez = new THREE.Vector3(), I = new THREE.Matrix4(); let room = null;
  // (the far tissue goes on writing its depth until the last of it has faded, and goes over the open cell: what is drawn after it would be hidden behind next to nothing)
  let field = null, clear = false;
  function farther(map) {
    if (!map && !clear) return; if (!field) { field = []; root.traverse(m => { if (m.isMesh && /^lob\.field/.test(m.name)) field.push(m.material); }); if (!field.length) { field = null; return; } }
    clear = map; for (const m of field) if (m.transparent || !map) m.depthWrite = !map;
  }
  function nets(V, Z) {
    lwNow = V.lw; const N = V.nets || {}; for (const k in NETS) { Object.assign(S[k], N); on[k] = up[k] && N[k === 'net_small' ? 'net_gene' : k] > 0 ? 1 : 0; }
    farther(on.net_map > 0); if (!on.net_cells && !on.net_map && !on.net_small) return light(N);
    I.copy(root.matrix).invert(); for (const k in NETS) if (on[k]) { um[k].matrix.copy(I); um[k].matrixWorldNeedsUpdate = true; }
    // (whatever is on show, its upper face lies at one height over the middle of the picture: uPlane; there the slice comes to rest)
    // (forty micrometres nearer than the middle, so that it lies in the middle of what one sees when it fills the picture)
    if (on.net_cells) { const s = Math.pow(10, -6 - Z), a = V.xr ? 0 : diveAz(-3.6) * D; lies.net_cells.matrix.copy(root.matrix).multiply(M.makeScale(s, s, s).setPosition(-Math.sin(a) * 40 * s, D3.u.uPlane.value, Math.cos(a) * 40 * s)); }
    if (on.net_map) { room = room || roomOf(); room.updateWorldMatrix(true, false); lies.net_map.matrix.copy(root.matrix).multiply(M.copy(root.matrixWorld).invert()).multiply(room.matrixWorld).multiply(M2.makeScale(1 / 12.5, 1 / 12.5, 1 / 12.5)); }
    // (the start of the gene: along the bare stretch of the DNA, which a page has turned back to lie across the picture; its face towards the eye, from however high that looks down)
    if (on.net_small) { const s = Math.pow(10, -9 - Z), e = DIVE.light.eye; ex.set(1, 0, 0); ez.set(e.x, e.y, e.z).addScaledVector(ex, -(e.x * ex.x + e.y * ex.y + e.z * ex.z)).normalize(); ey.crossVectors(ez, ex); lies.net_small.matrix.copy(root.matrix).multiply(M2.makeBasis(ex, ey, ez).multiply(M.makeScale(s, s, s))); }
    for (const k in lies) lies[k].matrixWorldNeedsUpdate = true; light(N);
  }
  // the end of the way, from inside the nucleus on: ours (sets/mol_gene.js), in place of that story's thread, its helix and what stood round them. It hangs in the view itself, not in the turned root: level
  // before a headset's wearer (and a little to the right there, SIDE, clear of the text), on a page tipped towards you, less and less, till you look on it from as high as there
  const GENE = { mol_nuc: molNucSet, mol_fibre: molFibreSet, mol_gene: molGeneSet }, FROM_G = { mol_nuc: -5.4, mol_fibre: -6.2, mol_gene: -6.7 }, SIDE = .5, qg = new THREE.Quaternion(), pg = new THREE.Vector3();
  for (const k in GENE) { PARTS.push(k); S[k] = {}; on[k] = 0; um[k] = new THREE.Group(); um[k].matrixAutoUpdate = false; root.add(um[k]); give[k] = { prep: ms => GENE[k].prep(ms), bits: function* () { const s = yield* GENE[k].bits(K, Object.assign(hung(k, 1e-9), { xr: () => xrNow, turn: qg, eye: v => v.set(0, 0, xrNow ? 2.8 : 3.6).applyMatrix4(M.copy(lies[k].matrix).invert()) })); um[k].add(s.group); up[k] = s; return s; } }; }
  let xrNow = false;
  function gene(V) {
    lwNow = V.lw; xrNow = !!V.xr; for (const k in GENE) {
      on[k] = up[k] && V.lw < FROM_G[k] ? 1 : 0; if (!on[k]) { if (its[k]) its[k].on = false; continue; } if (V.lw < -5.9) FX.hide(false); const x = Math.max(0, Math.min(1, (-6.4 - V.lw) / 1.3)), s = Math.pow(10, -9 - V.lw);
      um[k].matrix.copy(root.matrix).invert(); um[k].matrixWorldNeedsUpdate = true; qg.setFromAxisAngle(X, V.xr ? 0 : (55 - 27 * x * x * (3 - 2 * x)) * D); pg.copy(root.position); if (V.xr) pg.x += SIDE * x * x * (3 - 2 * x); { const g = lies[k]; g.position.copy(pg); g.quaternion.copy(qg); g.scale.set(s, s, s); g.updateMatrix(); } lies[k].matrixWorldNeedsUpdate = true;
    }
  }
  function light(N) {
    // (this story's light is its own: the place falls to 45 % by it)
    const k = NETSHOW.light(N.net_dim || 0, 1), U = D3.u; if (k < 1) { for (const c of ['uKeyC', 'uSky', 'uRim', 'uThruC', 'uFillA', 'uFillB', 'uTop']) U[c].value.multiplyScalar(k); U.uExp.value *= k; const m = U.uMed.value; m.set(m.x * k, m.y * k, m.z * k, m.w); }
  }
  const q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z1 = new THREE.Vector3(0, 0, 1), v = new THREE.Vector3(), o = {};
  function drive(V) {
    const xr = !!V.xr, u = UNIT(xr), w = Math.pow(10, V.lw), Z = V.lw + LOG(2 * u), U = D3.u, G = DIVE.light, e = G.eye;
    DIVE.z = P.dz = Z; DIVE.xr = DIVE.sur.on = xr; DIVE.ar = !!(xr && V.ar);
    // (how they lie: tipped so far from facing you; on a page they turn slowly about their up, and at the end the view swings round to the helix's side: both that story's own)
    const s = xr ? 0 : diveSwing(Z), E = 90 - V.tip + s * DIVE_SWING.tilt, az = xr ? 0 : diveAz(Z) + s * DIVE_SWING.turn; DIVE.E = E; DIVE.az = az;
    q1.set(V.q[0], V.q[1], V.q[2], V.q[3]); root.quaternion.setFromAxisAngle(Z1, -s * DIVE_SWING.lean * D).multiply(q1).multiply(q0.setFromAxisAngle(X, E * D)).multiply(q0.setFromAxisAngle(Y, az * D));
    root.position.set(F[0] - V.f[0], F[1] - V.f[1], F[2] - V.f[2]).multiplyScalar(1 / w).applyQuaternion(q1); root.scale.setScalar(u); root.updateMatrixWorld(true);
    U.uRootW.value.copy(root.matrixWorld); U.uCI.value.copy(root.matrixWorld).invert(); v.set(0, 0, xr ? 2.8 : 3.6); if (root.parent) root.parent.localToWorld(v); v.applyMatrix4(U.uCI.value); e[0] = e.x = v.x; e[1] = e.y = v.y; e[2] = e.z = v.z;
    U.uPx.value = K.U.uPx.value * u; G.az = az; G.xr = xr; G.ar = DIVE.ar; G.linear = FX.u.uFin.value < .5;   // (a page's lens finishes the whole picture)
    G.near = GL.camera.near / u; G.far = GL.camera.far / u; D3.apply(Z, V.t, G);
    let any = false; DIVE_CHAIN.forEach((k, i) => { const l = sets[k], x = up[k] && Z < LOG(2 * u) + FROM && diveOn(i, Z) && !(V.lw < -6.39 && (k === 'nucleus' || k === 'cell')), c = Math.pow(10, l.L - Z); on[k] = x ? 1 : 0; l.group.scale.setScalar(c); l.f = c; if (l.mats) divePx(l, c * u); if (x) { any = true; l.group.visible = true; l.update(P, V.t); (turned[k] = turned[k] || new THREE.Quaternion()).copy(l.group.quaternion);
      // (as our own inside of the nucleus closes round you, what is left of the cell sinks under its floor)
      const p = l.group.position, y = Math.max(0, Math.min(1, (-6.24 - V.lw) / .15)); if (p.y !== l.sunk) l.flat = p.y; p.y = l.sunk = l.flat - y * y * 3 / u; } });
    nets(V, Z);
    if (DIVE.bg) DIVE.bg.visible = any && !DIVE.ar; gene(V);
  }
  const FROM = -1.52;   // (from there on the whole picture is liver: its own edge and the wall behind it stand outside)
  return { order: PARTS, S, on, SETS: give, models: null, root, drive, K: K1, D3, DIVE, FORMS, dispose() { if (DIVE.bg) { DIVE.bg.geometry.dispose(); DIVE.bg.material.dispose(); } if (FORMS.dispose) FORMS.dispose(); } };
})();
