// The end of the liver's wing (src/wings/liver.mjs): our own cut through the liver, one even plane from its skin to the DNA in a cell's nucleus (sets/lv_cut.js, mol_nuc.js), and the copying of a gene on it, in the scope and
// the light of All the way in 3, driven by our view. What it is for the story: what src/wing.js is for a wing of the film layer's sets (order, S, on, SETS, drive, dispose), and one group, root, in which all of it hangs, for
// its light is worked out in that group's frame.
//   All of it holds one point still, the gene that is copied, 9 mm under the skin (F), and lies in one frame, the cut's: x right, y out of it. The cut lies at first as the figure's own liver lies about it, and turns out of that
//   once nothing of that liver is to be seen (LIES); it tips (V.tip, degrees:
//   sets/tree.js) till one looks down on it. The gene's thread hangs across a clear pocket of the nucleus, turned about its own length so that one sees it as it was laid (LOOK).
const LIVER = yield* (function* () {
  const PARTS = [], K1 = diveKit(makeKit(THREE)), root = new THREE.Group(), S = {}, on = {}, up = {}, give = {}, D = Math.PI / 180, LOG = Math.log10; root.name = 'liver';
  yield; DIVE.root = root;
  // (a unit of theirs: as large in a headset's room as it is there, .36 m; on a page so that their eye stands where ours does)
  const UNIT = xr => (xr ? .36 / .45 : 3.6 / DIVE.seat.page), F = [.0009, .0134, -.0032], NIGH = 'c1.z = uNigh * (c1.z + c1.w) - c1.w;', ride = { head: 'uniform highp float uNigh;', uniforms: { uNigh: D3.u.uNigh }, depth: NIGH, call: () => '' };
  // (um: takes the root's own turn and size away again, for the light and the haze are reckoned in view units; lies: how each lies in them)
  const um = {}, lies = {}, its = {}; let lwNow = 0, xrNow = false, told = null;
  const hung = (k, unit = 1e-6) => ({ name: k, world: { unit }, TRIP: { view: VIEW, level: set => { const g = lies[k] = new THREE.Group(); g.matrixAutoUpdate = false; set.group.add(g); return its[k] = { g, lw: 0, on: false, put() { this.lw = lwNow; g.visible = this.on = true; return true; } }; } } });
  const part = (k, prep, bits) => { PARTS.push(k); S[k] = {}; on[k] = 0; um[k] = new THREE.Group(); um[k].matrixAutoUpdate = false; root.add(um[k]); give[k] = { prep, bits: function* () { const s = yield* bits(); um[k].add(s.group); up[k] = s; return s; } }; };
  // what stands behind all of it: a ball of nothing but haze, in that story's own shader (its text as that story has it ready, data/shaders.bin: worked out here it takes a headset some fifty milliseconds)
  function* back() { D3.given(FORMS.table('shaders.list'), FORMS.table('shaders.of')); yield; if (!DIVE.bg) { const g = new THREE.SphereGeometry(DIVE.far, 24, 16); g.userData = { box: [[0, 0, 0], [1, 1, 1]], thickMax: 1 }; const m = new THREE.Mesh(g, D3.mat('haze', { geo: g })); yield; while (D3.lean && D3.lean(m.material)) yield; m.name = 'd3:back'; m.frustumCulled = false; m.renderOrder = 1000; m.visible = false; if (D3.hook) D3.hook(m); root.add(DIVE.bg = m); yield; } }
  // the cut: the tissue and our cell; then its nucleus, whose plates come in over that one's last. (The figure's own liver is laid open as far as the cut's plane: its pictures are lent to that, VIEW.slab, sets/organs.js. WIDE: between which widths the plates themselves take over from it, from the middle outward; from -1.822, when its edge is out of a page's picture, over that too, for a headset sees more: from 35 mm on, as a round that grows, since the edge's own limits alone, let out evenly, made a pointed corner in the air beside the liver; GONE: from there on they are whole and that liver goes, src/ways/liver.js has the same)
  const CUT = 'lv_cut', NUC = 'mol_nuc', CUTS = { WIDE: [-1.58, -1.775], GONE: -1.872, OFF: -6.45, wide(lw) { const t = (this.WIDE[0] - lw) / (this.WIDE[0] - this.WIDE[1]); const g = Math.max(0, (-1.822 - lw) / .05); return lw < this.GONE ? 1e5 : t <= 0 ? 0 : Math.max(Math.pow(10, lw + 3) * 2.3 * Math.pow(Math.min(t, 1), 1.15), g && 35 + 89 * g * g); } }, soft = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  part(CUT, ms => { told = told || FORMS.load(['places', 'shaders']); return told(ms) && D3.prep(ms, true) && lvCutSet.prep(ms); }, function* () { if (!DIVE.bg) yield* back(); return yield* lvCutSet.bits(K, Object.assign(hung(CUT), { ride, finer: { w: 8.8, on: () => !!up[NUC] && on[NUC] > 0 } })); });
  part(NUC, () => molNucSet.prep() && !!up[CUT], function* () { return yield* molNucSet.bits(K, Object.assign(hung(NUC), { ride, coarser: up[CUT].last })); });
  // on it, from where they are to be seen: the DNA's spools as things of their own, and the gene that is copied (nanometres)
  const GENE = { mol_fibre: molFibreSet, mol_gene: molGeneSet }, FROM_G = { mol_fibre: -5.98, mol_gene: -6.7 }, M = new THREE.Matrix4(), M2 = new THREE.Matrix4(), I = new THREE.Matrix4();
  for (const k in GENE) part(k, ms => GENE[k].prep(ms), () => GENE[k].bits(K, Object.assign(hung(k, 1e-9), { xr: () => xrNow, eye: v => v.set(0, 0, xrNow ? 2.8 : 3.6).applyMatrix4(M.copy(lies[k].matrix).invert()) })));
  // the switch's networks on this way (sets/net_cells.js, net_map.js, net_small.js): the slice is held up before it; the map on the cut through our cell, who is at home in the nucleus over ours; the start of the gene along the thread
  const CELL = [-.4, .2], CORE = [-1.72, -2.02, 3.86], NETS = { net_cells: function* () { return yield* netCellsSet.bits(K, Object.assign(hung('net_cells'), { ride })); },
    net_map: () => netMapSet.bits(K, Object.assign(hung('net_map'), { cell: 'liver', ride, ahead: .1, put(q, inside, C) { const x = q[0] - C[0], z = q[2] - C[2], h = q[1]; if (inside) { const d = Math.hypot(x, z) / C[3], k = CORE[2] / C[3] * (d > .96 ? .96 / d : 1); q[0] = CORE[0] + x * k; q[2] = CORE[1] + z * k; q[1] = .34 + .05 * Math.max(-4, Math.min(2, h)); return; } q[0] += CELL[0]; q[2] += CELL[1]; { const a = q[0] - CORE[0], b = q[2] - CORE[1], d = Math.hypot(a, b) || 1, r = CORE[2] + .35; if (d < r) { q[0] = CORE[0] + a * r / d; q[2] = CORE[1] + b * r / d; } } q[1] = .42 + .05 * Math.max(-6, Math.min(2, h)); },
      core: [0, 0, 0], way: [[9.6, .4, -6], [7.8, .4, -1.2], [5.4, .4, -4.6], [3.9, .4, -.4], [.6, .4, 3.6], [-4, .4, 3.4], [-7, .4, -.6], [-3.2, .4, -2.6], [-.6, .4, -.8]] })),
    net_small: function* () { return yield* netSmallSet.bits(K, Object.assign(hung('net_small', 1e-9), { net: 'gene', front: 9, fill: [.8, 1.5], ride })); } };
  for (const k in NETS) part(k, ms => (k === 'net_map' ? NETPROT.load(ms) && !!up[CUT] : k === 'net_small' ? !!up.mol_gene : netCellsSet.prep(ms)), NETS[k]);
  // how the liver's skin lies over our cell, in the figure's frame: its up is that skin's (models/lv_cut.py, OUTW). AIM: at their stop our whole block stands in the middle of the view, not our cell (micrometres)
  const LIES = (() => { const o = new THREE.Vector3(-.277, .060, .959).normalize(), z = new THREE.Vector3(0, -1, 0).addScaledVector(o, o.y).normalize(), x = new THREE.Vector3().crossVectors(o, z); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, o, z)); })(), AIM = [35, 0, -300], LOOK = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -32 * D), pc = new THREE.Vector3(), qc = new THREE.Quaternion(), sc = new THREE.Vector3(), qv = new THREE.Quaternion(), dusk = new THREE.Color(), ex = new THREE.Vector3(), ey = new THREE.Vector3(), ez = new THREE.Vector3();
  function lay(V) {
    const n = Math.pow(10, -9 - V.lw), s = S[CUT], B = FX.u, k = soft(-4.5, -5.5, V.lw); lwNow = V.lw; xrNow = !!V.xr; I.copy(root.matrix).invert();
    // (what all goes over into far off: the warm dark of the tissue, then the nucleus's own dusk, which is behind all from there on)
    { const p = B.uTop.value, q = B.uLow.value, r = B.uPool.value; dusk.setRGB(.56 * q.x + .44 * p.x + .5 * r.x, .56 * q.y + .44 * p.y + .5 * r.y, .56 * q.z + .44 * p.z + .5 * r.z); } if (up[CUT]) up[CUT].dusk(dusk, k); if (up[NUC]) up[NUC].dusk(dusk);
    { const m = D3.u.uMed.value, r = .034 + (dusk.r - .034) * k, g = .0085 + (dusk.g - .0085) * k, b = .0065 + (dusk.b - .0065) * k; m.set(r, g, b, m.w); }
    VIEW.slab = up[CUT] && V.lw < -.98 && V.lw > CUTS.GONE - .05 ? Object.assign(up[CUT].slab, { wide: lw => CUTS.wide(lw) }) : null; s.cut_wide = CUTS.wide(V.lw) * (V.lw < CUTS.GONE ? 1 : 1000);
    on[CUT] = up[CUT] && V.lw < CUTS.WIDE[0] && V.lw > CUTS.OFF ? 1 : 0; on[NUC] = up[NUC] && V.lw < -4.6 ? 1 : 0; for (const g in GENE) { on[g] = up[g] && V.lw < FROM_G[g] ? 1 : 0; if (!on[g] && its[g]) its[g].on = false; } if (V.lw < -5.9) FX.hide(false);
    for (const p in lies) {
      if (!on[p]) continue; const k = n * (p === CUT || p === NUC || p === 'net_cells' || p === 'net_map' ? 1000 : 1); um[p].matrix.copy(I); um[p].matrixWorldNeedsUpdate = true; if (p === 'net_small') continue;
      M.makeBasis(ex.set(1, 0, 0), ey.set(0, 1, 0), ez.set(0, 0, 1)); lies[p].matrix.compose(root.position, p in GENE ? qv.copy(root.quaternion).multiply(LOOK) : root.quaternion, sc.setScalar(k)); lies[p].matrixWorldNeedsUpdate = true;
    }
    if (on[CUT]) {   // (from the way it lies in the figure over to that)
      const m = lies[CUT].matrix, e = 1 - soft(-2.25, -3.0, V.lw), g = soft(-2.3, -2.75, V.lw) * (1 - soft(-3.2, -3.75, V.lw)); if (e > 0) { m.decompose(pc, qc, sc); qv.set(V.q[0], V.q[1], V.q[2], V.q[3]).multiply(LIES); m.compose(pc.lerp(root.position, e), qc.slerp(qv, e), sc); } if (g > 0) m.multiply(M.makeTranslation(-AIM[0] * g, -AIM[1] * g, -AIM[2] * g));
    }
  }
  function nets(V) {
    const N = V.nets || {}; for (const k in NETS) { Object.assign(S[k], N); on[k] = up[k] && N[k === 'net_small' ? 'net_gene' : k] > 0 ? 1 : 0; } return N;
  }
  function gate(Z) {
    // (the start of the gene: along the bare stretch of the DNA, which a page has turned back to lie across the picture; its face towards the eye, from however high that looks down)
    { const s = Math.pow(10, -9 - Z), e = DIVE.light.eye; ex.set(1, 0, 0); ez.set(e.x, e.y, e.z).addScaledVector(ex, -(e.x * ex.x + e.y * ex.y + e.z * ex.z)).normalize(); ey.crossVectors(ez, ex); lies.net_small.matrix.copy(root.matrix).multiply(M2.makeBasis(ex, ey, ez).multiply(M.makeScale(s, s, s))); }
    lies.net_small.matrixWorldNeedsUpdate = true;
  }
  function light(N) {
    // (this story's light is its own: the place falls to 45 % by it)
    const k = NETSHOW.light(N.net_dim || 0, 1), U = D3.u; if (k < 1) { for (const c of ['uKeyC', 'uSky', 'uRim', 'uThruC', 'uFillA', 'uFillB', 'uTop']) U[c].value.multiplyScalar(k); U.uExp.value *= k; const m = U.uMed.value; m.set(m.x * k, m.y * k, m.z * k, m.w); }
  }
  const q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), X = new THREE.Vector3(1, 0, 0), v = new THREE.Vector3(), FROM = -1.52;   // (from there on the whole picture is liver: its own edge and the wall behind it stand outside)
  function drive(V) {
    const xr = !!V.xr, u = UNIT(xr), w = Math.pow(10, V.lw), Z = V.lw + LOG(2 * u), U = D3.u, G = DIVE.light, e = G.eye; DIVE.z = Z; DIVE.xr = DIVE.sur.on = xr; DIVE.ar = !!(xr && V.ar);
    const E = 90 - V.tip; DIVE.E = E; DIVE.az = 0;
    q1.set(V.q[0], V.q[1], V.q[2], V.q[3]); root.quaternion.copy(q1).multiply(q0.setFromAxisAngle(X, E * D)); root.position.set(F[0] - V.f[0], F[1] - V.f[1], F[2] - V.f[2]).multiplyScalar(1 / w).applyQuaternion(q1); root.scale.setScalar(u); root.updateMatrixWorld(true);
    U.uRootW.value.copy(root.matrixWorld); U.uCI.value.copy(root.matrixWorld).invert(); v.set(0, 0, xr ? 2.8 : 3.6); if (root.parent) root.parent.localToWorld(v); v.applyMatrix4(U.uCI.value); e[0] = e.x = v.x; e[1] = e.y = v.y; e[2] = e.z = v.z;
    U.uPx.value = K.U.uPx.value * u; G.az = 0; G.xr = xr; G.ar = DIVE.ar; G.linear = FX.u.uFin.value < .5; G.near = GL.camera.near; G.far = GL.camera.far; D3.apply(Z, V.t, G);   // (as the camera has them, whatever the root's size: a cut writes its depth by them)
    const N = nets(V); lay(V); if (on.net_small) gate(Z); light(N); if (DIVE.bg) DIVE.bg.visible = !DIVE.ar && V.lw < CUTS.GONE && on[CUT] + on[NUC] > 0;   // (behind all, over the story's own backdrop (50), once the body is gone)
  }
  return { order: PARTS, S, on, SETS: give, models: null, root, drive, K: K1, D3, DIVE, FORMS, dispose() { VIEW.slab = null; if (DIVE.bg) { DIVE.bg.geometry.dispose(); DIVE.bg.material.dispose(); } if (FORMS.dispose) FORMS.dispose(); } };
})();
