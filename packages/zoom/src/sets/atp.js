// ATP synthase (chapter 8, and the end of chapter 12's way back; src/SPEC.md; notes in sets/atp.md): the tour's machine,
// lbi's atp.js, pasted unchanged (ZUSE_LBI_ATP) and wrapped. Shown assembled in its patch of inner membrane, the rotor
// turning (slowed right down), protons streaming through, ATP coming off the head. Wrapped: the alpha chain the thread
// follows (lbi's front alpha, ATP5A1, today ATP5F1A) painted in the thread's colour; subunit a (MT-ATP6), the one part of
// the model made from the mitochondrion's own DNA, in that DNA's colour (ZMT_COL, sets/mito.js), with a faint line off
// towards where the DNA ring lies (zMitoPlan); and lbi's network of subunit contacts (its EDGES, curated from the
// structures) recoloured as this story's measured links (ZCOL.measured), shown with atp_net. The model is simplified:
// 13 parts (the real enzyme has about 29 chains); MT-ATP8 is not among them. Params besides the zoom's: atp_net (the
// contacts, 0..1; it fades the surface), atp_build (1 assembled, 0 the parts laid out: explore), atp_flow (protons and
// ATP, 0..1), atp_auto (1: the rotor turns with the clock; a switch, never eased) and atp_turns (turns added to it).
// Draws at rest: 5 (lbi's surface, membrane, haze, protons; the line).
SETS.atp = function (K) {
  const { THREE, v3, clamp } = K;
  const set = K.newSet('atp');
  const L = ZB.atp.L;
  const inner = ZUSE_LBI_ATP().atp(K);
  set.group.add(inner.group);
  for (const m of inner.mats) set.mats.push(m);   // (its points and lines take this stop's point scale, zPx)
  const sa = set.setAlpha;
  set.setAlpha = a => { sa(a); inner.setAlpha(a); };
  // what the inner set is told each frame (one object, no allocation)
  const IS = { atp_a: 1, atp_parts: 1, atp_colour: 1, atp_build: 1, atp_turns: 0, atp_flow: 1, atp_net: 0, atp_shrink: 0 };
  inner.update(IS, 0, 0);   // (once, assembled: its anchors sit on the machine)
  const anc = n => { const p = inner.anchors[n]; return typeof p === 'function' ? p() : p; };
  const SYM = inner.parts.map(p => p.sym), A_SYM = 'ATP5A1', MT_SYM = 'MT-ATP6';
  const ia = SYM.indexOf(A_SYM), im = SYM.indexOf(MT_SYM);
  const cThread = K.rgb(ZCOL.thread), cMt = K.rgb(ZMT_COL), cMeas = K.rgb(ZCOL.measured), cNode = K.rgb(ZCOL.node);

  // ------------------------------------------------------------------ the machine's surface, repainted --
  // lbi's surface is one instanced draw of spheres (aTo: centre, aMeta.x: the copy of a part, aC1: the assembled colour);
  // the copy whose spheres' centre is nearest a part's anchor is that part's (the front alpha; subunit a)
  let sph = null, npts = null, nlns = null, glow = null;
  inner.group.traverse(o => {
    const g = o.geometry;
    if (!g || !g.attributes) return;
    if (!sph && o.isMesh && g.attributes.aC1 && g.attributes.aMeta && o.material.colorWrite !== false) sph = o;
    if (o.isPoints && g.attributes.position.count === 2 * SYM.length + 42 && o.material.depthTest === false) npts = o;
    if (o.isLineSegments && o.material.depthTest === false) nlns = o;
    if (o.isInstancedMesh && o.material.uniforms && o.material.uniforms.uC) glow = o;
  });
  // lbi's spheres are 80 triangles each (about 2,100 of them: 168,000 triangles assembled, over a stop's budget): here an
  // icosahedron of 20 with the sphere's own normals (42,000; the spheres are a few pixels across at rest)
  if (sph) {
    const ico = new THREE.IcosahedronGeometry(1, 0).attributes.position, map = new Map(), pv = [], ix = [];
    for (let i = 0; i < ico.count; i++) {
      const x = ico.getX(i), y = ico.getY(i), z = ico.getZ(i), k = `${x.toFixed(4)},${y.toFixed(4)},${z.toFixed(4)}`;
      if (!map.has(k)) { map.set(k, pv.length / 3); pv.push(x, y, z); }
      ix.push(map.get(k));
    }
    const g = sph.geometry;
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pv), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(pv), 3));
    g.setIndex(ix);
  }
  // lbi's depth-only pre-pass (on in the contacts view) is an icosahedron a sphere too: here an octahedron just inside the
  // icosahedron above (8 triangles, not 20: the contacts view 59,000 triangles, not 84,000)
  let pre = null;
  inner.group.traverse(o => { if (!pre && o.isMesh && o.material.colorWrite === false && o.geometry.attributes.aTo) pre = o; });
  if (pre) {
    const r = 0.75, g = pre.geometry;   // (the icosahedron's faces are 0.79 from its centre)
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([r, 0, 0, -r, 0, 0, 0, r, 0, 0, -r, 0, 0, 0, r, 0, 0, -r]), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array([1, 0, 0, -1, 0, 0, 0, 1, 0, 0, -1, 0, 0, 0, 1, 0, 0, -1]), 3));
    g.setIndex([0, 2, 4, 2, 1, 4, 1, 3, 4, 3, 0, 4, 2, 0, 5, 1, 2, 5, 3, 1, 5, 0, 3, 5]);
  }
  const painted = { alpha: false, a: false };
  if (sph) {
    const g = sph.geometry, T = g.attributes.aTo.array, M4 = g.attributes.aMeta.array, C1 = g.attributes.aC1, n = g.attributes.aTo.count;
    sph.parent.updateMatrix();
    const M = sph.parent.matrix, cen = new Map(), v = new THREE.Vector3();
    for (let i = 0; i < n; i++) {
      const c = Math.round(M4[4 * i]), e = cen.get(c) || cen.set(c, [0, 0, 0, 0]).get(c);
      e[0] += T[4 * i]; e[1] += T[4 * i + 1]; e[2] += T[4 * i + 2]; e[3]++;
    }
    const near = p => {
      let best = -1, bd = 1e9;
      cen.forEach((e, c) => { v.set(e[0] / e[3], e[1] / e[3], e[2] / e[3]).applyMatrix4(M); const d = v.distanceTo(new THREE.Vector3(p[0], p[1], p[2])); if (d < bd) { bd = d; best = c; } });
      return bd < 0.2 ? best : -1;
    };
    const paint = (copy, rgb) => {
      if (copy < 0) return false;
      let mx = 0;
      for (let i = 0; i < n; i++) if (Math.round(M4[4 * i]) === copy) mx += Math.max(C1.array[3 * i], C1.array[3 * i + 1], C1.array[3 * i + 2]);
      let cnt = 0;
      for (let i = 0; i < n; i++) if (Math.round(M4[4 * i]) === copy) cnt++;
      const mean = mx / Math.max(1, cnt);
      for (let i = 0; i < n; i++) if (Math.round(M4[4 * i]) === copy) {
        const k = Math.max(C1.array[3 * i], C1.array[3 * i + 1], C1.array[3 * i + 2]) / mean;   // (keeps lbi's shading)
        C1.array[3 * i] = rgb[0] * k; C1.array[3 * i + 1] = rgb[1] * k; C1.array[3 * i + 2] = rgb[2] * k;
      }
      C1.needsUpdate = true;
      return true;
    };
    if (ia >= 0) painted.alpha = paint(near(anc(A_SYM)), cThread.map(x => x * 0.95));
    if (im >= 0) painted.a = paint(near(anc(MT_SYM)), cMt);
  }
  // the contacts: lbi's network in this story's measured colour; the alpha chain's node lit, subunit a's in the DNA's
  if (nlns) { const C = nlns.geometry.attributes.aCol; for (let i = 0; i < C.count; i++) C.array.set(cMeas, 3 * i); C.needsUpdate = true; }
  if (npts) {
    const C = npts.geometry.attributes.aCol, nn = SYM.length;
    for (let i = 0; i < nn; i++) {
      C.array.set(i === ia ? cNode : i === im ? cMt : cMeas, 6 * i);
      C.array.set(i === ia ? cNode : [1, 0.93, 0.8], 6 * i + 3);
    }
    for (let i = 2 * nn; i < C.count; i++) C.array.set([1, 0.88, 0.62], 3 * i);
    C.needsUpdate = true;
  }
  if (glow) glow.material.uniforms.uC.value.setRGB(cMeas[0], cMeas[1], cMeas[2]);
  if (!sph || !painted.alpha || !painted.a || !npts || !nlns || !glow) console.warn('zoom atp: lbi\'s atp.js has changed shape: some of the machine is drawn in lbi\'s own colours', { sph: !!sph, painted, npts: !!npts, nlns: !!nlns, glow: !!glow });

  // ------------------------------------------------------------------ the way to its own DNA --
  // a faint line off subunit a towards the DNA ring (the mitochondrion's plan: the ring's place from the machine's), and
  // a mark where it leaves the view. Frames never turn, so the direction is the same here as in the mitochondrion.
  const plan = zMitoPlan(K), dirMt = v3.norm(v3.sub(plan.mtdna, plan.atp));
  const a0 = anc(MT_SYM) || [0, -0.38, 0], NSEG = 14, LEN = 1.5;
  const mg = K.linesGeo(NSEG), MA = mg.attributes;
  for (let i = 0; i < NSEG; i++) {
    MA.position.array.set(v3.add(a0, v3.mul(dirMt, LEN * i / NSEG)), 6 * i); MA.position.array.set(v3.add(a0, v3.mul(dirMt, LEN * (i + 1) / NSEG)), 6 * i + 3);
    MA.aCol.array.set(cMt, 6 * i); MA.aCol.array.set(cMt, 6 * i + 3);
    MA.aA.array[2 * i] = 0.75 * (1 - i / NSEG); MA.aA.array[2 * i + 1] = 0.75 * (1 - (i + 1) / NSEG);
  }
  const uM = { value: 1 };
  const mline = new THREE.LineSegments(mg, K.lines(set, { uniforms: { uM }, head: 'uniform float uM;', vertex: 'vA *= uM;' }));
  mline.frustumCulled = false; mline.renderOrder = 5;
  set.group.add(mline);

  // ------------------------------------------------------------------ anchors, labels, update --
  const anchors = Object.assign({}, inner.anchors, {
    alpha: () => anc(A_SYM),
    toDna: v3.add(a0, v3.mul(dirMt, 0.95)),
    subA: () => anc(MT_SYM),
  });
  // explore: the rotor turns from wherever it was (explore's clock, c.t); the story's turns follow its own clock
  const RATE = 0.4;   // turns a second, as drawn (slowed down: FACTS.atp_rate is the laboratory's top speed)
  const zOf = S => (isFinite(S.zoom) ? S.zoom : L);
  const rest = (S, a, b) => 1 - K.prog(Math.abs(zOf(S) - L), a, b);
  const built = S => K.prog(clamp(S.atp_build, 0, 1), 0.86, 1);
  const INFO = Object.fromEntries(inner.parts.map(p => [p.sym, p.hgnc]));
  const sym = s => (INFO[s] && INFO[s] !== s ? [INFO[s], ` (${s} in the model)`] : [s, '']);
  // the parts laid out (explore's Parts): lbi's labels, with today's gene symbols
  const partLabels = inner.parts.map(p => ({ text: sym(p.sym), at: p.sym, cls: '', alpha: S => 1 - K.prog(clamp(S.atp_build, 0, 1), 0, 0.1), minor: true }));
  return Object.assign(set, {
    params: { atp_a: 1, atp_in: 1, atp_out: 0, atp_net: 0, atp_build: 1, atp_flow: 1, atp_auto: 1, atp_turns: 0 },
    update(S, t, dt) {
      const build = clamp(S.atp_build, 0, 1), net = clamp(S.atp_net, 0, 1);
      IS.atp_build = build; IS.atp_net = net; IS.atp_flow = clamp(S.atp_flow, 0, 1) * K.prog(build, 0.85, 1);
      IS.atp_turns = (S.atp_auto > 0.5 ? RATE * t : 0) + (+S.atp_turns || 0);
      inner.update(IS, t, dt);
      uM.value = built(S) * rest(S, 0.15, 0.5);
      mline.visible = uM.value > 0.003;
    },
    anchors,
    labels: [
      { text: ['Alpha chain', ' · ATP5F1A, the thread'], at: 'alpha', cls: 'amb', alpha: S => built(S) * rest(S, 0.2, 0.45) },
      { text: ['Subunit a', ' · MT-ATP6: from the mitochondrion\'s own DNA'], at: 'subA', cls: 'mag', alpha: S => built(S) * rest(S, 0.15, 0.35) },
      { text: ['Towards its DNA ring', ' (MT-ATP8, made there too, is not in this model)'], at: 'toDna', cls: 'mag', alpha: S => built(S) * rest(S, 0.15, 0.35), minor: true },
      { text: ['Head', ' · makes ATP'], at: 'head', cls: 'cyn', alpha: S => built(S) * (1 - clamp(S.atp_net, 0, 1)) * rest(S, 0.15, 0.35), minor: true },
      { text: ['Rotor', ' · turned by protons (slowed down)'], at: 'rotor', cls: '', alpha: S => built(S) * (1 - clamp(S.atp_net, 0, 1)) * rest(S, 0.15, 0.35), minor: true },
      { text: ['Contacts between parts', ' · curated from structures (lbi\'s model)'], at: 'matrix', cls: 'amb', alpha: S => clamp(S.atp_net, 0, 1) * rest(S, 0.15, 0.35) },
    ].concat(partLabels),
    cam: Object.assign({}, inner.cam, { default: inner.cam.running }),
    controls: [{ key: 'view', label: 'View', options: [['running', 'Running'], ['network', 'Contacts'], ['parts', 'Parts']] }],
    explore(c) {
      const v = c.view || 'running';
      return { atp_build: v === 'parts' ? 0 : 1, atp_net: v === 'network' ? 1 : 0, atp_flow: v === 'running' ? 1 : 0, atp_auto: 0, atp_turns: RATE * c.t };
    },
    // for the panel: the parts with old and current symbols, the contacts (from lbi's set)
    parts: inner.parts, contacts: inner.contacts,
  });
};
