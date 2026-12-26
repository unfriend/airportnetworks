// The end of the liver's wing (src/wings/liver.mjs): All the way in 3's levels from the liver's skin to the double helix, in that story's own scope, driven by our view. What it is for the story: what src/wing.js is for a
// wing of the film layer's sets (order, S, on, SETS, drive, dispose), and one group, root, in which all of it hangs, for its light is worked out in that group's frame.
//   The levels hold one point still, a base pair 6 mm under the skin (F). They lie flat on the figure's liver at first, their up out of the body; then they tip (V.tip, degrees: sets/tree.js), till a page looks down
//   on them at 55 degrees and a headset's wearer stands over them, level, as that story has it on each.
const LIVER = yield* (function* () {
  const PARTS = [...DIVE_CHAIN, 'around'], K1 = diveKit(makeKit(THREE)), root = new THREE.Group(), sets = {}, S = {}, on = {}, P = { dz: -1 }, D = Math.PI / 180, LOG = Math.log10;
  root.name = 'liver'; for (const k of DIVE_CHAIN) { yield; const s = sets[k] = SETS[k](K1); s.uA.value = 1; s.group.visible = false; root.add(s.group); }
  yield; diveSetup(K1, sets, root); yield; const FILES = Object.fromEntries(DIVE_CHAIN.map(k => [k, ['places', 'shaders', ...(sets[k].files || [])]])); FILES.cell.push('cells');   // (one's lids are the tissue's: whoever comes straight to one cell has not seen the tissue)
  FILES.around = [...new Set(['nucleus', 'chromatin', 'helix'].flatMap(k => FILES[k]).concat(AROUND.files))];
  // (a unit of theirs: as large in a headset's room as it is there, .36 m; on a page so that their eye stands where ours does)
  const UNIT = xr => (xr ? .36 / .45 : 3.6 / DIVE.seat.page), F = [0, 0, -.006], give = {}, got = {}, up = {};
  let told = false;
  for (const k of PARTS) {
    S[k] = {}; on[k] = 0;
    give[k] = {
      // (the next level's files are asked for as soon as this one's are in; the light's grain is made in a Worker)
      prep: ms => { if (!(got[k] = got[k] || FORMS.load(FILES[k]))(ms)) return false; const n = PARTS.find(j => !got[j]); if (n) got[n] = FORMS.load(FILES[n]); return D3.prep(ms, true); },
      bits: function* () {
        // (the programs' texts as that story has them ready, data/shaders.bin: worked out here they take a headset some fifty milliseconds each)
        if (!told) { told = true; D3.given(FORMS.table('shaders.list'), FORMS.table('shaders.of')); yield; }
        if (!DIVE.bg) { const g = new THREE.SphereGeometry(DIVE.far, 24, 16); g.userData = { box: [[0, 0, 0], [1, 1, 1]], thickMax: 1 }; const m = new THREE.Mesh(g, D3.mat('haze', { geo: g })); yield; while (D3.lean && D3.lean(m.material)) yield; m.name = 'd3:back'; m.frustumCulled = false; m.renderOrder = 1000; m.visible = false; if (D3.hook) D3.hook(m); root.add(DIVE.bg = m); yield; }
        let group; if (k === 'around') { while (AROUND.build()) yield; group = AROUND.group; yield* diveLean(group); } else { const s = sets[k], b = s.build && s.build(K1, DIVE.F[k]); if (b && b.next) yield* b; else if (b === true) while (s.build(K1, DIVE.F[k]) === true) yield; s.stood = true; group = s.group; yield* diveLean(group, s.mats); }
        up[k] = true; const uA = { value: 0 }; return { group, uA, labels: [], anchors: {}, setAlpha(a) { uA.value = a; group.visible = a > 0; }, update() {} };
      },
    };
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
    let any = false; DIVE_CHAIN.forEach((k, i) => { const l = sets[k], x = up[k] && Z < LOG(2 * u) + FROM && diveOn(i, Z), c = Math.pow(10, l.L - Z); on[k] = x ? 1 : 0; l.group.scale.setScalar(c); l.f = c; if (l.mats) divePx(l, c * u); if (x) { any = true; l.group.visible = true; l.update(P, V.t); } });
    if (DIVE.bg) DIVE.bg.visible = any && !DIVE.ar; if (up.around) { AROUND.apply(Z); on.around = AROUND.group.visible ? 1 : 0; }
  }
  const FROM = -1.3;
  return { order: PARTS, S, on, SETS: give, models: null, root, drive, K: K1, D3, DIVE, FORMS, dispose() { if (DIVE.bg) { DIVE.bg.geometry.dispose(); DIVE.bg.material.dispose(); } if (FORMS.dispose) FORMS.dispose(); } };
})();
