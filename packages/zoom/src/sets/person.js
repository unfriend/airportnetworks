// One person and their organs (chapters 3 and 4's start; src/SPEC.md; manifest sets/person.md). A plain standing figure,
// a mannequin of our own in the pose and proportions of lbi's body.js figure, turns see-through into body.js's point
// figure (pasted unchanged: ZUSE_LBI_BODY, its steady scan, never its organ network); then micro's organ models (ORGAN3D)
// grow at the body's own organ places, and a drawn wiring of the main vessels joins them (the body-scale network: organ
// nodes linked by vessels, illustrative). The liver is the thread's node; leaving, it grows to the liver stop's size,
// and the scan's points thin out as the zoom passes through them (they are max-blended: a fill cost close up).
// One param besides the zoom's: person_show (0 the plain figure; 0.3 see-through, the scan; 0.6 the organs; 0.85 the
// vessels; 1 the liver lit). Draws at most 5: the figure, the scan, the organs, the vessels, the nodes.

// micro's models at body.js's organ places: [model, body.js anchor, drawn radius (set units: a person's height is 2),
// turn about y, x moved by this factor (0: on the midline; -1: the other of a pair), a nudge (body.js's units)]. Sizes are
// drawn at about life size in this figure, not measured; the liver's grows to the liver stop's own size as you leave
// (src/sets/zoom.js, LADDER). (The lungs' anchor is the right lung's: the pair sits on the midline, a little lower.)
const ZP_ORG = [
  ['brain', 'brain', 0.088, -Math.PI / 2, 1], ['thyroid', 'thyroid', 0.03, 0, 1], ['lungs', 'lungs', 0.13, 0, 0, [0, -0.025, -0.01]],
  ['heart', 'heart', 0.068, 0, 1], ['liver', 'liver', 0.105, 0, 0.6], ['stomach', 'stomach', 0.072, 0, 1],
  ['spleen', 'spleen', 0.05, 0, 1], ['pancreas', 'pancreas', 0.072, 0, 1], ['kidney', 'kidneys', 0.058, 0, 1],
  ['kidney', 'kidneys', 0.058, Math.PI, -1], ['smallint', 'intestine', 0.11, 0, 1], ['bladder', 'bladder', 0.045, 0, 1],
];
const ZP_IDS = [...new Set(ZP_ORG.map(o => o[0]))], ZP_PRE = { body: null };

SETS.person = function (K) {
  const { THREE, clamp, v3 } = K;
  const set = K.newSet('person');
  const L = ZB.person.L, RL = Math.pow(10, ZB.liver.L - L);   // the liver stop's radius in this one's units (the hand-over)
  // body.js's figure: sole to crown 1.776 of its units (feet at -0.95, the crown at 0.824); the person stop's ball is a
  // person's height across (L from FACTS size_person), so the figure is scaled to stand 2 units tall
  const FIG = 2 / 1.776, XS = 0.9;   // (XS: body.js slims its figure across by this)

  // ------------------------------------------------------------------ the scan (lbi's body.js, as pasted) --
  const inner = ZP_PRE.body || ZUSE_LBI_BODY().body(K);   // (built in the load's step before this one: SETS.person.prep)
  ZP_PRE.body = null;
  inner.group.scale.setScalar(FIG);
  set.group.add(inner.group);
  for (const m of inner.mats) set.mats.push(m);
  const SB = { body_pet: 1, body_net: 0, body_state: 0, body_blank: 0 };   // its steady scan, never its network (its own params stay out of the story)
  const scanMat = inner.mats.find(m => m.uniforms && m.uniforms.uDim);
  const scan = inner.group.children.find(o => o.isPoints && o.material === scanMat);
  // thinning: a random number per point; points under uThin are dropped (a fill cost close up: max-blended sprites)
  let thin = null;
  if (scan && scanMat.vertexShader.includes('attribute float aI, aSz;') && scanMat.vertexShader.includes('if (I < 0.01 || uA < 0.004)')) {
    const n = scan.geometry.attributes.position.count, r = K.rng(31), a = new Float32Array(n);
    for (let i = 0; i < n; i++) a[i] = r();
    scan.geometry.setAttribute('aZr', new THREE.BufferAttribute(a, 1));
    thin = scanMat.uniforms.uThin = { value: 0 };
    scanMat.vertexShader = scanMat.vertexShader.replace('attribute float aI, aSz;', 'attribute float aI, aSz, aZr; uniform float uThin;')
      .replace('if (I < 0.01 || uA < 0.004)', 'if (I < 0.01 || uA < 0.004 || aZr < uThin)');
    scanMat.needsUpdate = true;
    scan.renderOrder = 1;
  } else console.warn('zoom person: body.js\'s scan shader changed: its points are not thinned');
  const bodyAt = name => { let p = inner.anchors[name]; if (typeof p === 'function') p = p(); return p.slice(); };   // (body.js's units, slimmed)
  const toSet = p => [p[0] * FIG, p[1] * FIG, p[2] * FIG];

  // ------------------------------------------------------------------ the plain figure --
  // body.js's pose and outline (its torso rings, joints and limb radii), as smooth surfaces: one merged mesh
  const RINGS = [[-0.135, 0.145, 0.092, -0.012], [-0.08, 0.158, 0.104, -0.012], [-0.01, 0.160, 0.102, -0.002], [0.08, 0.142, 0.097, 0.008],
    [0.18, 0.140, 0.100, 0.010], [0.30, 0.153, 0.108, 0.006], [0.40, 0.160, 0.104, 0.0], [0.47, 0.150, 0.088, -0.010], [0.53, 0.090, 0.060, -0.016]];
  const J = { shoulder: [0.172, 0.468, -0.012], elbow: [0.33, 0.79, -0.002], hip: [0.086, -0.07, 0.0], knee: [0.094, -0.47, 0.012],
    ankle: [0.100, -0.872, -0.014], heel: [0.100, -0.918, -0.036], toe: [0.126, -0.93, 0.165] };
  const tips = { 1: [-0.045, 0.93, 0.038], [-1]: [0.045, 0.925, 0.004] }, wrists = { 1: [0.108, 0.902, 0.026], [-1]: [-0.108, 0.898, 0.006] };
  const mir = (p, s) => [p[0] * s, p[1], p[2]];
  const parts = [], _q = new THREE.Quaternion(), _m = new THREE.Matrix4(), Y = new THREE.Vector3(0, 1, 0), _d = new THREE.Vector3();
  const clean = g => { g.deleteAttribute('uv'); return g; };
  const ellipsoid = (c, r, ws = 16, hs = 12) => parts.push(clean(new THREE.SphereGeometry(1, ws, hs)).applyMatrix4(_m.makeScale(r[0], r[1], r[2]).setPosition(c[0], c[1], c[2])));
  const capsule = (a, b, ra, rb) => {
    _d.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const len = _d.length();
    _q.setFromUnitVectors(Y, _d.normalize());
    parts.push(clean(new THREE.CylinderGeometry(rb, ra, len, 14, 1, true)).applyMatrix4(_m.compose(new THREE.Vector3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), _q, new THREE.Vector3(1, 1, 1))));
    ellipsoid(a, [ra, ra, ra], 14, 8); ellipsoid(b, [rb, rb, rb], 14, 8);
  };
  {   // the torso: a loft through the rings (eased between them, as body.js's torso is)
    const NY = 22, NA = 28, y0 = RINGS[0][0], y1 = RINGS[RINGS.length - 1][0], P = [], I = [];
    for (let j = 0; j <= NY; j++) {
      const y = y0 + (y1 - y0) * j / NY;
      let i = 0;
      while (i < RINGS.length - 2 && y > RINGS[i + 1][0]) i++;
      const f = K.smooth((y - RINGS[i][0]) / (RINGS[i + 1][0] - RINGS[i][0])), at = c => K.lerp(RINGS[i][c], RINGS[i + 1][c], f);
      for (let k = 0; k <= NA; k++) { const th = k / NA * Math.PI * 2; P.push(at(1) * Math.sin(th), y, at(3) + at(2) * Math.cos(th)); }
    }
    for (let j = 0; j < NY; j++) for (let k = 0; k < NA; k++) { const a = j * (NA + 1) + k, b = a + NA + 1; I.push(a, a + 1, b, a + 1, b + 1, b); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3));
    g.setIndex(I); g.computeVertexNormals();
    parts.push(g);
    ellipsoid([0, y0, RINGS[0][3]], [RINGS[0][1], 0.05, RINGS[0][2]]);          // (closing the loft below and above)
    ellipsoid([0, y1, RINGS[RINGS.length - 1][3]], [RINGS[RINGS.length - 1][1], 0.03, RINGS[RINGS.length - 1][2]]);
  }
  capsule([0, 0.49, -0.014], [0, 0.645, -0.004], 0.05, 0.046);                   // the neck, the head, the jaw
  ellipsoid([0, 0.712, 0.002], [0.077, 0.112, 0.097], 20, 14);
  ellipsoid([0, 0.632, 0.03], [0.058, 0.045, 0.066]);
  for (const s of [1, -1]) {
    capsule(mir(J.shoulder, s), mir(J.elbow, s), 0.048, 0.037);
    capsule(mir(J.elbow, s), wrists[s], 0.035, 0.024);
    capsule(wrists[s], v3.lerp(wrists[s], tips[s], 0.82), 0.024, 0.02);
    capsule(mir(J.hip, s), mir(J.knee, s), 0.084, 0.049);
    capsule(mir(J.knee, s), mir(J.ankle, s), 0.047, 0.027);
    capsule(mir(J.heel, s), mir(J.toe, s), 0.032, 0.022);
    ellipsoid([0.097 * s, -0.59, -0.022], [0.046, 0.11, 0.05]);                    // the calves
    ellipsoid(mir(J.shoulder, s), [0.06, 0.055, 0.055]);                           // the shoulders, rounded
  }
  const fg = K.merge(parts);
  for (const g of parts) g.dispose();
  {   // slimmed across as body.js slims its points (normals the other way)
    const P = fg.attributes.position.array, N = fg.attributes.normal.array;
    for (let i = 0; i < P.length; i += 3) {
      P[i] *= XS; N[i] /= XS;
      const l = Math.hypot(N[i], N[i + 1], N[i + 2]) || 1; N[i] /= l; N[i + 1] /= l; N[i + 2] /= l;
    }
  }
  // the figure's look: matte and lit while solid (uSkin 1); see-through, only a cool rim stays (uSkin 0, uG its strength)
  const skinMat = K.solid(new THREE.ShaderMaterial({
    uniforms: { uA: set.uA, uSkin: { value: 1 }, uG: { value: 1 }, uC: { value: new THREE.Color(0.72, 0.76, 0.82) } },
    vertexShader: `varying vec3 vN, vV;
void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = -mv.xyz; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform float uA, uSkin, uG; uniform vec3 uC; varying vec3 vN, vV;
void main() {
  vec3 n = normalize(vN), v = normalize(vV), l = normalize(vec3(-0.45, 0.6, 0.65));
  if (dot(n, v) < 0.0) n = -n;
  float df = max(dot(n, l), 0.0), hemi = 0.5 + 0.5 * n.y, fr = pow(1.0 - max(dot(n, v), 0.0), 2.0);
  vec3 lit = uC * (0.2 + 0.24 * hemi + 0.62 * df) + vec3(0.5, 0.65, 0.85) * fr * 0.22;
  float a = mix(0.26 * fr * fr * fr * uG, 1.0, uSkin) * uA;
  if (a < 0.006) discard;
  gl_FragColor = vec4(mix(vec3(0.5, 0.72, 1.0) * (0.45 + 0.8 * fr), lit, uSkin), a);
}`,
  }), 'uSkin');
  set.mats.push(skinMat);
  const fig = new THREE.Mesh(fg, skinMat);
  fig.scale.setScalar(FIG);
  set.group.add(fig);

  // ------------------------------------------------------------------ the organs (micro's ORGAN3D) --
  const O = ZUSE_MICRO_ORGANS();
  O.build(ZP_IDS, 1e9);   // (the story's load has built them already: SETS.person.prep; the harness builds them here)
  const NO = ZP_ORG.length, OP = ZP_ORG.map(o => { const p = bodyAt(o[1]); p[0] *= o[4]; if (o[5]) for (let c = 0; c < 3; c++) p[c] += o[5][c]; return toSet(p); });
  const iLiver = ZP_ORG.findIndex(o => o[0] === 'liver');
  const M = O.merged(ZP_ORG.map(o => o[0])), og = new THREE.BufferGeometry();
  og.setAttribute('position', new THREE.BufferAttribute(M.pos, 3)); og.setAttribute('normal', new THREE.BufferAttribute(M.nrm, 3));
  og.setAttribute('aCol', new THREE.BufferAttribute(M.col, 3)); og.setAttribute('aSlot', new THREE.BufferAttribute(M.slot, 1));
  og.setIndex(new THREE.BufferAttribute(M.idx, 1));
  const uP = ZP_ORG.map(() => new THREE.Vector4(0, 0, 0, 0)), uQ = ZP_ORG.map(o => new THREE.Vector4(1, 0, o[3], 0));
  const osh = O.shader(NO);
  const orgMat = K.solid(new THREE.ShaderMaterial({ uniforms: { uA: set.uA, uP: { value: uP }, uQ: { value: uQ }, uTint: { value: new THREE.Color(...K.rgb(ZCOL.measured)) } },
    vertexShader: osh.vertex, fragmentShader: osh.fragment }));
  set.mats.push(orgMat);
  const organs = new THREE.Mesh(og, orgMat);
  organs.frustumCulled = false;
  set.group.add(organs);

  // ------------------------------------------------------------------ the vessels (drawn: the body-scale network) --
  // organ centres in body.js's units (slimmed), and the main vessels between them as smooth paths: illustrative, after
  // textbook anatomy (the aorta and its branches, the vena cava, the portal vein into the liver, the hepatic artery)
  const C = {};
  ZP_ORG.forEach((o, i) => { const k = o[4] < 0 ? o[1] + 'L' : o[1]; C[k] = OP[i].map(v => v / FIG); });
  const arch = bodyAt('aorta'), split = [0.004, -0.01, -0.025], coel = [0.012, 0.19, -0.01], pj = [-0.02, 0.16, 0.0];
  // [name, points, when it draws on (0..1 of the vessels' reveal), to the liver]
  const VES = [
    ['aorta', [C.heart, [0.02, 0.36, 0.045], arch, [0.016, 0.40, -0.04], [0.016, 0.30, -0.05], [0.014, 0.18, -0.045], [0.01, 0.08, -0.035], split], 0],
    ['carotid', [arch, [0.02, 0.5, 0.0], [0.024, 0.6, 0.0], C.brain], 0.15], ['thyroid', [[0.02, 0.5, 0.0], C.thyroid], 0.25],
    ['lungR', [C.heart, [-0.03, 0.34, 0.03], [-0.07, 0.37, 0.0]], 0.1], ['lungL', [C.heart, [0.06, 0.35, 0.02], [0.08, 0.37, 0.0]], 0.1],
    ['coeliac', [[0.014, 0.2, -0.045], coel], 0.3], ['spleenA', [coel, [0.06, 0.19, -0.03], C.spleen], 0.35], ['gastric', [coel, C.stomach], 0.35],
    ['renalR', [[0.012, 0.1, -0.04], C.kidneys], 0.3], ['renalL', [[0.012, 0.1, -0.04], C.kidneysL], 0.3],
    ['mesenteric', [[0.012, 0.15, -0.04], [0.01, 0.1, 0.0], C.intestine], 0.3], ['iliac', [split, [0.02, -0.07, 0.0], C.bladder], 0.35],
    ['cava', [[-0.02, -0.02, -0.025], [-0.024, 0.1, -0.035], [-0.028, 0.2, -0.03], [-0.015, 0.29, 0.03], C.heart], 0.4],
    ['splenicV', [C.spleen, C.pancreas, pj], 0.5],
    ['hepaticA', [coel, [-0.02, 0.2, 0.0], C.liver], 0.65, true], ['portal', [C.intestine, [-0.01, 0.1, 0.01], pj, C.liver], 0.7, true],
    ['hepaticV', [C.liver, [-0.026, 0.24, -0.025]], 0.75, true],
  ];
  const SEGS = VES.map(v => { const c = new THREE.CatmullRomCurve3(v[1].map(p => new THREE.Vector3(p[0], p[1], p[2]))); return Math.max(4, Math.ceil(c.getLength() * FIG / 0.012)); });
  const NS = SEGS.reduce((a, b) => a + b, 0), lg = K.linesGeo(NS);
  const LP = lg.attributes.position.array, LC = lg.attributes.aCol.array, LA = lg.attributes.aA.array, LT = lg.attributes.aT.array, LL = new Float32Array(2 * NS);
  const cI = K.rgb(ZCOL.illustrative), mark = {};
  let q = 0;
  VES.forEach((v, e) => {
    const c = new THREE.CatmullRomCurve3(v[1].map(p => new THREE.Vector3(p[0] * FIG, p[1] * FIG, p[2] * FIG))), P = c.getSpacedPoints(SEGS[e]);
    let acc = 0;
    for (let i = 0; i < SEGS[e]; i++, q++) {
      const a = P[i], b = P[i + 1], len = a.distanceTo(b);
      LP.set([a.x, a.y, a.z, b.x, b.y, b.z], 6 * q); LC.set(cI, 6 * q); LC.set(cI, 6 * q + 3);
      LA[2 * q] = LA[2 * q + 1] = v[3] ? 0.85 : ZCOL.aIllus;
      LT[2 * q] = LT[2 * q + 1] = v[2] + 0.25 * i / SEGS[e];   // (drawn on along its length, after the vessels before it)
      LL[2 * q] = acc; LL[2 * q + 1] = acc += len;
    }
    mark[v[0]] = P[Math.round(SEGS[e] * (v[0] === 'aorta' ? 0.15 : 0.3))].toArray();   // (where a label sits)
  });
  lg.setAttribute('aL', new THREE.BufferAttribute(LL, 1));   // (dashes along each whole vessel, not each piece: zLinkMat's aL)
  const vesMat = zLinkMat(K, set, 'illustrative', { dashLen: 0.025, uniforms: { uV: { value: 1 } }, head: 'uniform float uV;', vertex: 'vA *= uV;' });
  const vessels = new THREE.LineSegments(lg, vesMat);
  vessels.frustumCulled = false;
  set.group.add(vessels);

  // ------------------------------------------------------------------ the nodes: each organ, the liver lit --
  const pg = K.pointsGeo(NO), PA = pg.attributes.aA.array, PS = pg.attributes.aSize.array;
  ZP_ORG.forEach((o, i) => {
    pg.attributes.position.array.set(OP[i], 3 * i);
    pg.attributes.aCol.array.set(K.rgb(i === iLiver ? ZCOL.node : '#cfe0f0'), 3 * i);
  });
  const nodeMat = K.points(set);
  nodeMat.depthTest = false;   // (a node sits inside its organ)
  const nodes = new THREE.Points(pg, nodeMat);
  nodes.frustumCulled = false; nodes.renderOrder = 3;
  set.group.add(nodes);

  // ------------------------------------------------------------------ update --
  let scanVis = 0;
  const sa = set.setAlpha;
  set.setAlpha = a => { sa(a); inner.setAlpha(a * scanVis); };
  const liverP = OP[iLiver];
  function update(S, t, dt) {
    const sh = clamp(S.person_show === undefined ? 1 : S.person_show, 0, 1), z = S.zoom === undefined ? L : S.zoom;
    const inside = K.prog(L - z, 0.05, 0.5);   // passing in (towards the liver, or out of it)
    const uA = set.uA.value;
    // the figure: solid, then see-through; its rim leaves as the zoom passes in
    const skin = 1 - K.prog(sh, 0.04, 0.3), ghost = 1 - K.prog(L - z, 0.08, 0.4);
    skinMat.uniforms.uSkin.value = skin; skinMat.uniforms.uG.value = ghost;
    skinMat.depthWrite = skin >= 0.999 && uA >= 0.999;
    fig.visible = skin > 0.003 || ghost > 0.02;
    // the scan: in as the figure clears; it cools and dims to a ghost as the organs come (as body.js's own network does)
    const og = K.prog(sh, 0.42, 0.7);
    scanVis = K.prog(sh, 0.06, 0.3);
    inner.setAlpha(uA * scanVis);
    if (scanVis > 0.003) {
      inner.update(SB, t, dt);
      scanMat.uniforms.uK.value = 1 - 0.3 * og; scanMat.uniforms.uDim.value = 1 - 0.45 * og;
      if (thin) thin.value = 0.9 * inside;
    }
    // the organs grow in one by one; the liver lit, and growing to the liver stop's size as you go in
    const lit = K.prog(sh, 0.86, 1), pulse = 0.5 + 0.5 * Math.sin(t * 2.4);
    let any = false;
    for (let i = 0; i < NO; i++) {
      let g = K.prog(sh, 0.42 + 0.022 * i, 0.56 + 0.022 * i), r = ZP_ORG[i][2] * g;
      if (i === iLiver) { g = Math.max(g, inside); r = K.lerp(ZP_ORG[i][2], RL, K.prog(L - z, 0.02, 0.35)) * g; uQ[i].y = lit * (0.25 + 0.25 * pulse); uQ[i].w = 0.25 * lit; }
      uP[i].set(OP[i][0], OP[i][1], OP[i][2], r);
      if (g > 0.001) any = true;
      PA[i] = i === iLiver ? Math.max(g * 0.5, lit) * (0.55 + 0.25 * pulse) : 0.5 * g * (1 - inside);
      PS[i] = i === iLiver ? 0.025 + 0.015 * lit : 0.016;
    }
    organs.visible = any;
    orgMat.depthWrite = uA >= 0.999;
    K.upload(pg.attributes.aA, NO); K.upload(pg.attributes.aSize, NO);
    // the vessels draw on, artery by vein, the liver's last; they leave as the zoom passes in
    const rv = K.prog(sh, 0.55, 0.86);
    vesMat.uniforms.uReveal.value = rv * 1.0001; vesMat.uniforms.uV.value = 1 - inside;
    vessels.visible = rv > 0.001 && inside < 0.999;
  }

  const anchors = { liver: liverP, heart: OP[ZP_ORG.findIndex(o => o[0] === 'heart')], aorta: mark.aorta, cava: mark.cava, portal: mark.portal,
    head: toSet(bodyAt('head')), feet: toSet(bodyAt('feet')) };
  // a label shows only near the rest: not while the person is a speck far off, nor once the zoom passes in
  const shown = (S, a, b) => { const dz = (S.zoom === undefined ? L : S.zoom) - L; return K.prog(S.person_show === undefined ? 1 : S.person_show, a, b) * (1 - K.prog(-dz, 0.03, 0.15)) * (1 - K.prog(dz, 0.15, 0.4)); };
  return Object.assign(set, {
    params: { person_a: 1, person_in: 1, person_out: 0, person_show: 1 },
    update,
    anchors,
    labels: [
      { text: ['Liver', ' · the thread'], at: 'liver', cls: 'amb', alpha: S => shown(S, 0.86, 0.95) },
      { text: ['Portal vein', ''], at: 'portal', cls: '', alpha: S => shown(S, 0.8, 0.9) },
      { text: ['Aorta', ''], at: 'aorta', cls: '', alpha: S => shown(S, 0.62, 0.72) },
    ],
    cam: { default: [18, 6, 3.5, 0, 0, 0], torso: [22, 6, 1.5, -0.02, 0.25, 0], side: [90, 4, 3.5, 0, 0, 0] },
    controls: [{ key: 'look', label: 'Show', options: [['organs', 'Organs and vessels'], ['inside', 'Inside'], ['figure', 'Figure']] }],
    explore(c) { return { person_show: c.look === 'figure' ? 0 : c.look === 'inside' ? 0.4 : 1 }; },
  });
};
// the story's load asks prep until it says done (buildSet, a step at a time): the organ models in slices of ms
// milliseconds, then body.js's scan in a step of its own (about 100 ms), so the set's own step stays short
SETS.person.prep = ms => {
  if (!ZUSE_MICRO_ORGANS().build(ZP_IDS, ms)) return false;
  if (!ZP_PRE.body && typeof K !== 'undefined' && K.newSet) { ZP_PRE.body = ZUSE_LBI_BODY().body(K); return false; }
  return true;
};
