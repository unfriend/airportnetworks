// The Earth (chapter 1 and the last pull-back): the friendship globe of the LBI tour (packages/lbi/src/sets/web.js, pasted
// unchanged: ZUSE_LBI_WEB, src/SPEC.md "Reuse"), wrapped. Its bright lights sit at the airports story's airports; its faint
// lights and all its ties are generated (illustrative), and the panel says so. The wrapper shows only the globe (no
// internet tree), turns it so Vienna faces the view (earth_face) and adds the thread's first link: one long tie from far
// away (an illustrative friendship, drawn in the thread's colour, dashed) that ends in Vienna, the thread's node.
// Its own: earth_ties (how far the globe's ties are drawn: 0.24 the local ones alone, 1 all), earth_thread (the thread's
// tie drawn from its far end to Vienna, 0 to 1), earth_face (the view's turn, degrees, that Vienna faces: key it to the
// camera's az where the story arrives at the Earth from a turned view, as in the last pull-back).
SETS.earth = function (K) {
  const { THREE } = K, D2R = Math.PI / 180, TAU = Math.PI * 2;
  const set = K.newSet('earth');
  const W = ZUSE_LBI_WEB();
  if (!W.web.netMax) W.web.netMax = 1000;   // only the globe is shown: a small internet tree it never draws (as soil does)
  const inner = W.web(K);
  set.group.add(inner.group);
  set.mats.push(...inner.mats);
  const sa = set.setAlpha;
  set.setAlpha = a => { sa(a); inner.setAlpha(a); };
  // The globe's city lights are many glow sprites: as the globe grows past the view their sizes grow with the square
  // root of its scale, not the scale itself (a fill cost: they would reach the 160 px cap within a decade). The zoom's
  // zPx leaves a material alone whose uPx is not the kit's shared one.
  const lpx = { value: K.U.uPx.value }, lmats = inner.mats.filter(m => m.uniforms && m.uniforms.uPx === K.U.uPx);
  for (const m of lmats) m.uniforms.uPx = lpx;
  // web.js's longitude that faces +z at spin 0 (its L0), read back from its europe anchor (50 N, 10 E) before any turn
  const eu = inner.anchors.europe(), L0 = isFinite(eu[0]) ? 10 - Math.atan2(eu[0], eu[2]) / D2R : -12;
  const ll = (lat, lon, R) => { const a = lat * D2R, b = (lon - L0) * D2R; return [R * Math.cos(a) * Math.sin(b), R * Math.sin(a), R * Math.cos(a) * Math.cos(b)]; };
  // Vienna (the brief's place: 16.37 E, 48.21 N) and the far end of the thread's tie (an illustrative friend across the
  // Atlantic, about São Paulo; no person, no data)
  const VIE = [48.21, 16.37], FAR = [-23.55, -46.63];
  const vie0 = ll(VIE[0], VIE[1], 1.004), far0 = ll(FAR[0], FAR[1], 1.004);
  const spinOf = face => (face - (VIE[1] - L0)) / 360;   // web_spin that turns Vienna's meridian to face the view's turn
  // the turned frame (the globe's spin): the thread's tie and the markers live in it
  const turn = new THREE.Group();
  set.group.add(turn);

  // ---- the thread's first link: a great-circle arc lifted as web.js lifts its long ties; dash continuous along it
  const NS = 48, lg = K.linesGeo(NS), LP = lg.attributes.position.array, LC = lg.attributes.aCol.array, LA = lg.attributes.aA.array, LT = lg.attributes.aT.array;
  const aL = new Float32Array(NS * 2);
  {
    const T = Math.acos(K.clamp(K.v3.dot(K.v3.norm(vie0), K.v3.norm(far0)), -1, 1)), sn = Math.sin(T), h = 0.004 + 0.2 * Math.pow(T / Math.PI, 1.1);
    const A = K.v3.norm(far0), B = K.v3.norm(vie0), cT = K.rgb(ZCOL.thread);
    const at = f => { const R = 1.004 + h * Math.sin(Math.PI * f), u = Math.sin((1 - f) * T) / sn * R, w = Math.sin(f * T) / sn * R; return [A[0] * u + B[0] * w, A[1] * u + B[1] * w, A[2] * u + B[2] * w]; };
    let cum = 0;
    for (let i = 0; i < NS; i++) {
      const p = at(i / NS), q = at((i + 1) / NS), d = K.v3.dist(p, q);
      LP.set(p, 6 * i); LP.set(q, 6 * i + 3); LC.set(cT, 6 * i); LC.set(cT, 6 * i + 3);
      LA[2 * i] = LA[2 * i + 1] = 0.9; LT[2 * i] = i / NS; LT[2 * i + 1] = (i + 1) / NS;
      aL[2 * i] = cum; aL[2 * i + 1] = (cum += d);
    }
    lg.setAttribute('aL', new THREE.BufferAttribute(aL, 1));
  }
  // a glint runs along it towards Vienna; blended normally, so it reads over the bright web of Europe
  const tieMat = zLinkMat(K, set, 'illustrative', { dashLen: 0.035, additive: false, vertex: 'vA *= 0.75 + 0.9 * smoothstep(0.86, 1.0, fract(aT * 1.5 - uTime * 0.3));' });
  const tie = new THREE.LineSegments(lg, tieMat);
  tie.frustumCulled = false;
  tie.renderOrder = 3;
  // ---- the markers: Vienna (the thread's node, lit, with a soft halo) and the far end. Drawn over the sea (no depth test:
  // a sprite on a curved surface is cut by it), hidden by hand as Vienna turns away (uFace)
  const pg = K.pointsGeo(3), PP = pg.attributes.position.array, PC = pg.attributes.aCol.array, PS = pg.attributes.aSize.array, PA = pg.attributes.aA.array;
  PP.set(vie0, 0); PC.set(K.rgb(ZCOL.node), 0); PS[0] = 0.028; PA[0] = 1;
  PP.set(vie0, 3); PC.set(K.rgb(ZCOL.thread), 3); PS[1] = 0.085; PA[1] = 0.35;
  PP.set(far0, 6); PC.set(K.rgb(ZCOL.thread), 6); PS[2] = 0.018; PA[2] = 0.8;
  pg.setAttribute('aW', new THREE.BufferAttribute(new Float32Array([0, 0.5, 1]), 1));   // which: Vienna, its halo, the far end
  const uFace = { value: 1 }, uFar = { value: 1 };
  const markMat = K.points(set, { uniforms: { uFace, uFar }, head: 'attribute float aW; uniform float uFace, uFar;',
    vertex: 'vA *= aW > 0.75 ? uFar : uFace; if (aW < 0.25) gl_PointSize *= 1.0 + 0.18 * sin(uTime * 3.0);' });
  markMat.depthTest = false;
  const marks = new THREE.Points(pg, markMat);
  marks.frustumCulled = false;
  marks.renderOrder = 2;
  // two rings round Vienna on the ground, solid bands (a line is one pixel: lost in the bright web of Europe)
  const ringMat = K.fade(set, new THREE.MeshBasicMaterial({ color: ZCOL.thread, side: THREE.DoubleSide, depthWrite: false }), 0.95);
  const rings = new THREE.Mesh(K.merge([new THREE.RingGeometry(0.026, 0.032, 40), new THREE.RingGeometry(0.044, 0.047, 40)]), ringMat);
  rings.position.set(...vie0); rings.lookAt(vie0[0] * 2, vie0[1] * 2, vie0[2] * 2);
  rings.renderOrder = 3;
  turn.add(tie, rings, marks);
  // where the camera is, in the set's own frame (for the markers and the label on the far side): read from the camera's
  // matrixWorld only (src/SPEC.md: never getWorld* on a camera)
  const camL = new THREE.Vector3(0, 0, 10);
  marks.onBeforeRender = (rd, sc, cam) => { camL.setFromMatrixPosition(cam.matrixWorld); set.group.worldToLocal(camL); };

  // ---- anchors (in the set's frame, turned with the globe; arrays rewritten in place, so nothing is made a frame)
  const vienna = [0, 0, 0], far = [0, 0, 0];
  let spin = 0;
  const turned = (p, out) => { const a = spin * TAU, c = Math.cos(a), s = Math.sin(a); out[0] = p[0] * c + p[2] * s; out[1] = p[1]; out[2] = -p[0] * s + p[2] * c; return out; };
  const place = face => { spin = spinOf(face); turned(vie0, vienna); turned(far0, far); };
  place(0);
  // 0 behind the globe's horizon as seen from the camera, 1 well in front (as web.js's facing)
  const facing = p => { const l = camL.length() || 1; return K.prog((p[0] * camL.x + p[1] * camL.y + p[2] * camL.z) / (l * 1.004) - 1 / l, 0.02, 0.2); };
  const P = { web_a: 1, web_net: 0, web_globe: 1, web_ties: 1, web_spin: 0 };   // the inner set's own params (never the story's)

  return Object.assign(set, {
    params: { earth_a: 1, earth_in: 1, earth_out: 0, earth_ties: 1, earth_thread: 1, earth_face: 0 },
    update(S, t, dt) {
      place(isFinite(S.earth_face) ? S.earth_face : 0);
      P.web_ties = K.clamp(S.earth_ties, 0, 1); P.web_spin = spin;
      inner.update(P, t, dt);
      turn.rotation.y = spin * TAU;
      const e = ZOOM.now.by.earth, s = e && e.on ? e.s : 1;
      lpx.value = K.U.uPx.value * (s <= 1 ? s : Math.sqrt(s));
      for (const m of lmats) m.uniforms.uPx = lpx;   // (the harness swaps every uPx: take ours back)
      tieMat.uniforms.uReveal.value = K.clamp(S.earth_thread, 0, 1);
      uFace.value = facing(vienna); uFar.value = facing(far) * K.prog(S.earth_thread, 0, 0.1);
    },
    anchors: { vienna, far },
    labels: [
      { text: ['Vienna', ''], at: 'vienna', cls: 'amb', alpha: S => facing(vienna) * (1 - K.prog(Math.abs((isFinite(S.zoom) ? S.zoom : ZB.earth.L) - ZB.earth.L), 0.2, 0.5)) },
      { text: ['A friend far away', ' (drawn)'], at: 'far', cls: 'cyn', alpha: S => facing(far) * K.prog(S.earth_thread, 0.2, 0.6) * (1 - K.prog(Math.abs((isFinite(S.zoom) ? S.zoom : ZB.earth.L) - ZB.earth.L), 0.1, 0.3)) },
    ],
    // views at rest (earth_face 0: Vienna faces +z); the zoom's hand-overs use the thread's
    cam: { default: [0, 18, 3.6, 0, 0, 0], vienna: [0, 34, 2.2, ...K.v3.mul(K.v3.norm(vie0), 0.75)], far: [-30, -8, 3.2, 0, 0, 0] },
    controls: [{ key: 'ties', label: 'Ties', options: [['all', 'All'], ['local', 'Local only']] }],
    // explore: web.js draws the local ties first, so 0.24 shows them alone (and that most ties are local)
    explore(c) { return { earth_ties: c.ties === 'local' ? 0.24 : 1, earth_thread: 1, earth_face: 0 }; },
    // numbers for the panel, counted from the set at load (web.js's)
    cities: inner.cities, tieCount: inner.tieCount, localShare: inner.localShare,
  });
};
