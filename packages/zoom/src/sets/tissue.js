// One liver lobule (chapter 5; src/SPEC.md; notes in sets/liver.md). DRAWN after textbook histology, not data: a
// hexagonal prism (ZLOB, liver.js: the same hexagon the liver's surface draws, so the hand-over meets), the central vein
// along its axis (y), a portal triad at each of the six corners (portal venule, arteriole, bile ductule), and plates of
// liver cells one cell thick radiating from the vein like spokes (they branch as they widen), with sinusoids between
// them where red blood cells seep from the corners to the vein. A cell is the cell stop's size (FACTS size_hepatocyte),
// drawn as a point with a cell's look (one nucleus, or two in about a quarter of them, as liver cells often have). The
// network: who touches whom (in its plate, above and below, where plates branch), computed from the generated places at
// build (seeded): one LineSegments, illustrative (dashed, cool). One cell lit (the thread's node, anchor `cell`); going
// in, the others thin away round it, so it alone fills the view as the cell stop takes over.
// One param besides the zoom's: tissue_web (0 the cells; 1 the cells shrink to nodes and the network shows).
// Draws at most 5: the cells, the blood, the network, the outlines, the vessels.
SETS.tissue = function (K) {
  const { THREE, clamp } = K;
  const set = K.newSet('tissue');
  const L = ZB.tissue.L, RC = Math.pow(10, ZB.cell.L - L), D = 2 * RC;   // a cell: the cell stop's radius here, and its width
  const HR = ZLOB.R, HH = ZLOB.H, AP = HR * Math.cos(Math.PI / 6), S60 = Math.PI / 3;
  // drawn proportions (not measurements): the central vein's radius, the plates' spacing (a cell and a sinusoid)
  const RV = 2.8 * RC, SPC = 1.9 * D;
  const rmax = th => { const a = ((th % S60) + S60) % S60; return AP / Math.cos(a - S60 / 2); };   // the hexagon's edge at angle th
  const R = K.rng(5210);
  const NJ = Math.max(2, Math.floor(2 * HH / D)), yOf = j => (j - (NJ - 1) / 2) * D;

  // ------------------------------------------------------------------ the plates and their cells (generated) --
  const CP = [], CI = [], LINKS = [], RINGS = [];   // cell places, [lit, random] per cell, links [a, b], each ring's plate angles
  const TWO = 2 * Math.PI, wrap = a => ((a % TWO) + TWO) % TWO;
  let plates = [], pid = 0;
  const r0 = RV + 0.6 * D, n0 = Math.max(5, Math.round(TWO * r0 / SPC));
  for (let i = 0; i < n0; i++) plates.push({ id: pid++, th: wrap((i + 0.3 * (R() - 0.5)) / n0 * TWO), v: 0, ph: R() * 6.3, prev: new Array(NJ).fill(-1), born: null });
  for (let i = 0, r = r0; r < HR - 0.3 * D; i++, r += D) {
    // each plate wanders a little, and spreads towards the middle of its neighbours (so they fan out like spokes)
    for (const p of plates) { p.v = 0.7 * p.v + 0.3 * (R() - 0.5); p.th = wrap(p.th + 0.45 * p.v * D / r); }
    plates.sort((a, b) => a.th - b.th);
    const n = plates.length, mids = plates.map((p, k) => { const a = plates[(k - 1 + n) % n].th, b = plates[(k + 1) % n].th; return wrap(a + wrap(b - a) / 2); });
    plates.forEach((p, k) => { p.th = wrap(p.th + 0.3 * (((mids[k] - p.th + 3 * Math.PI) % TWO) - Math.PI)); });
    plates.sort((a, b) => a.th - b.th);
    // plates that drift together join (the one ends at the other); a wide gap gets a new plate, branching off the plate
    // beside it (one cell over: it touches it) and spreading into the gap over the next rings
    for (let k = 0; k < plates.length && plates.length > 3; k++) {
      const a = plates[k], kb = (k + 1) % plates.length, b = plates[kb], gap = wrap(b.th - a.th) * r;
      if (gap < 0.6 * SPC) { b.prev.forEach((c, j) => { if (c >= 0 && a.prev[j] >= 0) LINKS.push([c, a.prev[j]]); }); plates.splice(kb, 1); if (kb < k) k--; k--; }
    }
    const add = [];
    for (let k = 0; k < plates.length; k++) {
      const a = plates[k], b = plates[(k + 1) % plates.length], gap = wrap(b.th - a.th);
      if (gap * r > 2 * SPC) add.push({ id: pid++, th: wrap(a.th + 1.05 * D / r), v: 0.5, ph: R() * 6.3, prev: new Array(NJ).fill(-1), born: a });
    }
    plates = plates.concat(add).sort((a, b) => a.th - b.th);
    RINGS.push({ r, th: plates.map(p => p.th) });
    for (const p of plates) {
      const cur = p.cur = new Array(NJ).fill(-1);
      if (r > rmax(p.th) - 0.4 * D) continue;   // (past the lobule's edge here)
      for (let j = 0; j < NJ; j++) {
        const th = p.th + 0.2 * D / r * Math.sin(1.3 * j + p.ph), rr = r + 0.08 * D * (R() - 0.5);
        const c = CP.length / 3;
        CP.push(rr * Math.cos(th), yOf(j) + 0.06 * D * (R() - 0.5), rr * Math.sin(th));
        CI.push(0, R());
        cur[j] = c;
        if (j > 0 && cur[j - 1] >= 0) LINKS.push([c, cur[j - 1]]);   // above and below, in its plate
        if (p.prev[j] >= 0) LINKS.push([c, p.prev[j]]);              // inwards, in its plate
      }
    }
    for (const p of plates) {
      if (p.born) { p.cur.forEach((c, j) => { if (c >= 0 && p.born.cur && p.born.cur[j] >= 0) LINKS.push([c, p.born.cur[j]]); }); p.born = null; }   // where it branched off
      p.prev = p.cur;
    }
  }
  const NC = CP.length / 3;
  // the thread's cell: in the top layer, halfway out, on the side towards the default view (+z)
  let lit = 0, ls = Infinity;
  for (let c = 0; c < NC; c++) {
    if (CP[3 * c + 1] < yOf(NJ - 1) - 0.3 * D) continue;
    const x = CP[3 * c], z = CP[3 * c + 2], s = Math.abs(Math.hypot(x, z) - 0.52) + 0.35 * Math.abs(Math.atan2(z, x) - Math.PI / 2);
    if (s < ls) { ls = s; lit = c; }
  }
  CI[2 * lit] = 1;
  const cellP = [CP[3 * lit], CP[3 * lit + 1], CP[3 * lit + 2]];

  // ------------------------------------------------------------------ the cells --
  const cg = new THREE.BufferGeometry();
  cg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(CP), 3));
  cg.setAttribute('aI', new THREE.BufferAttribute(new Float32Array(CI), 2));
  const cNode = new THREE.Color(...K.rgb(ZCOL.node));
  const cellMat = K.solid(new THREE.ShaderMaterial({
    uniforms: { uA: set.uA, uPx: K.U.uPx, uSz: { value: D }, uWeb: { value: 0 }, uDeep: { value: 0 }, uLitP: { value: new THREE.Vector3(...cellP) },
      uNode: { value: cNode }, uPulse: { value: 1 } },
    vertexShader: `uniform float uPx, uSz, uWeb, uDeep; uniform vec3 uLitP;
attribute vec2 aI; varying float vA, vR, vLit, vWeb;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  float lit = step(0.5, aI.x), sz = uSz * mix(1.0 - 0.64 * uWeb, 1.0, lit);
  float px = sz * uPx * projectionMatrix[1][1] / max(-mv.z, 1e-4);
  // going in, the cells thin away round the thread's cell (a fill cost close up, and it alone takes the view)
  float kr = 0.06 + (1.0 - uDeep) * 2.2;
  vA = mix(1.0 - smoothstep(kr, kr + 0.25, distance(position, uLitP)), 1.0, lit);
  // (one passing the eye is drawn whole, as large as the card allows: until 4 December 2026 it faded from 320 pixels and
  // was never drawn past 420; the owner: "Take them all out")
  vR = aI.y; vLit = lit; vWeb = uWeb * (1.0 - lit);
  gl_PointSize = max(px, 1.5);
  gl_Position = projectionMatrix * mv;
  if (vA < 0.02) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}`,
    fragmentShader: `uniform float uA, uPulse; uniform vec3 uNode; varying float vA, vR, vLit, vWeb;
void main() {
  vec2 c = (gl_PointCoord - 0.5) * 2.0;
  float an = vR * 6.2832, cs = cos(an), sn = sin(an);
  vec2 q = vec2(cs * c.x - sn * c.y, sn * c.x + cs * c.y);
  // a rounded block: liver cells are many-sided, pressed against each other
  float rr = mix(length(c), max(abs(q.x), abs(q.y)) * 1.06, 0.4 * (1.0 - vWeb));
  if (rr > 1.0) discard;
  float h = sqrt(max(0.0, 1.0 - rr * rr)), lm = max(0.0, dot(normalize(vec3(c.x, -c.y, h)), normalize(vec3(-0.4, 0.5, 0.75))));
  vec3 cy = mix(vec3(0.86, 0.54, 0.6), vec3(0.92, 0.68, 0.6), fract(vR * 7.3));
  // one nucleus, or two (about a quarter of liver cells), each with its nucleolus
  vec2 o = (vR < 0.25 ? 0.34 : 0.0) * vec2(cs, sn);
  float n1 = length(c - o), n2 = vR < 0.25 ? length(c + o) : 9.0, nr = vR < 0.25 ? 0.25 : 0.32;
  float nu = 1.0 - smoothstep(nr - 0.05, nr, min(n1, n2)), no = 1.0 - smoothstep(0.05, 0.09, min(n1, n2));
  vec3 col = cy * (0.45 + 0.65 * lm);
  col = mix(col, vec3(0.34, 0.2, 0.5) * (0.6 + 0.5 * lm), nu * (1.0 - vWeb));
  col = mix(col, vec3(0.2, 0.1, 0.32), no * (1.0 - vWeb));
  col *= 1.0 - 0.35 * smoothstep(0.82, 1.0, rr);   // its membrane
  col = mix(col, vec3(0.86, 0.9, 0.96) * (0.5 + 0.6 * lm), vWeb * 0.7);   // as a node of the network: pale
  // the thread's cell: warm, its rim glowing
  col = mix(col, mix(col, uNode, 0.45) + uNode * smoothstep(0.7, 1.0, rr) * 0.6 * uPulse, vLit);
  float a = vA * uA;
  if (a < (uA > 0.999 ? 0.5 : 0.01)) discard;
  gl_FragColor = vec4(col, a);
}`,
  }));
  set.mats.push(cellMat);
  const cells = new THREE.Points(cg, cellMat);
  set.group.add(cells);

  // ------------------------------------------------------------------ the network: who touches whom (illustrative) --
  const NL = LINKS.length, ng = K.linesGeo(NL), NPa = ng.attributes.position.array, NCa = ng.attributes.aCol.array, NAa = ng.attributes.aA.array;
  const cI = K.rgb(ZCOL.illustrative), cN = K.rgb(ZCOL.node);
  let litLinks = 0;
  LINKS.forEach(([a, b], i) => {
    for (let c = 0; c < 3; c++) { NPa[6 * i + c] = CP[3 * a + c]; NPa[6 * i + 3 + c] = CP[3 * b + c]; }
    const own = a === lit || b === lit;
    if (own) litLinks++;
    NCa.set(own ? cN : cI, 6 * i); NCa.set(own ? cN : cI, 6 * i + 3);
    NAa[2 * i] = NAa[2 * i + 1] = own ? 0.95 : ZCOL.aIllus;
  });
  zDashL(ng);
  const netMat = zLinkMat(K, set, 'illustrative', { dashLen: 0.012, uniforms: { uWeb: { value: 0 }, uDeep: { value: 0 }, uLitP: cellMat.uniforms.uLitP },
    head: 'uniform float uWeb, uDeep; uniform vec3 uLitP;',
    vertex: 'float kr = 0.06 + (1.0 - uDeep) * 2.2; vA *= uWeb * (1.0 - smoothstep(kr, kr + 0.25, distance(position, uLitP)));' });
  const net = new THREE.LineSegments(ng, netMat);
  set.group.add(net);

  // ------------------------------------------------------------------ the blood in the sinusoids --
  // paths from the lobule's edge to the vein, each keeping to the gap between two plates ring by ring (inwards: the gap
  // that holds it, its middle); red cells ride them at a drawn, slowed pace, each place a function of the time alone
  const NR = RINGS.length, NPATH = 140, PATH = new Float32Array(NPATH * NR), PEND = new Int16Array(NPATH);
  for (let p = 0; p < NPATH; p++) {
    let th = (p + R()) / NPATH * TWO, last = -1;
    for (let i = NR - 1; i >= 0; i--) {
      const A = RINGS[i].th, n = A.length;
      let k = 0;
      while (k < n && A[k] <= th) k++;
      const a = A[(k - 1 + n) % n], b = A[k % n], gap = wrap(b - a);
      const mid = wrap(a + gap / 2);
      th = i === NR - 1 ? mid : wrap(th + 0.6 * (((mid - th + 3 * Math.PI) % TWO) - Math.PI));
      PATH[p * NR + i] = th;
      if (last < 0 && RINGS[i].r < rmax(th) - 0.3 * D) last = i;
    }
    for (let i = 1; i < NR; i++) { let d = PATH[p * NR + i] - PATH[p * NR + i - 1]; while (d > Math.PI) d -= TWO; while (d < -Math.PI) d += TWO; PATH[p * NR + i] = PATH[p * NR + i - 1] + d; }   // (unwrapped)
    PEND[p] = Math.max(1, last);
  }
  const NB = 3 * NPATH, bg = K.pointsGeo(NB), BP = bg.attributes.position.array, BS = bg.attributes.aSize.array, BC = bg.attributes.aCol.array, BA = bg.attributes.aA.array;
  const BPATH = new Int16Array(NB), BPH = new Float32Array(NB), BY = new Float32Array(NB), BV = new Float32Array(NB);
  for (let i = 0; i < NB; i++) {
    BPATH[i] = Math.floor(R() * NPATH); BPH[i] = R(); BY[i] = (R() * 2 - 1) * (HH - 0.2 * D); BV[i] = 0.08 + 0.05 * R();
    BS[i] = 0.32 * D; BA[i] = 0.9; BC.set(K.rgb(R() < 0.5 ? '#c8323c' : '#b02634'), 3 * i);
  }
  const bloodMat = K.points(set, { additive: false, hard: true, uniforms: { uB: { value: 1 } }, head: 'uniform float uB;', vertex: 'vA *= uB;' });
  const blood = new THREE.Points(bg, bloodMat);
  set.group.add(blood);
  function bloodAt(t) {
    const rIn = RV + 0.25 * D;
    for (let i = 0; i < NB; i++) {
      const p = BPATH[i], e = PEND[p], rOut = RINGS[e].r + 0.4 * D, len = rOut - rIn;
      const u = (BPH[i] + t * BV[i] / len) % 1, r = rOut - u * len;
      const f = clamp((r - RINGS[0].r) / D, 0, e), k = Math.min(e - 1, Math.floor(f)), w = f - k;
      const th = PATH[p * NR + k] + (PATH[p * NR + k + 1] - PATH[p * NR + k]) * w;
      BP[3 * i] = r * Math.cos(th); BP[3 * i + 1] = BY[i]; BP[3 * i + 2] = r * Math.sin(th);
    }
    K.upload(bg.attributes.position, NB);
  }

  // ------------------------------------------------------------------ outlines: this lobule, and its neighbours' --
  const hexPts = (cx, cz, y) => Array.from({ length: 6 }, (_, k) => [cx + HR * Math.cos(k * S60), y, cz + HR * Math.sin(k * S60)]);
  const OL = [];
  const top = hexPts(0, 0, HH + 0.5 * D), bot = hexPts(0, 0, -HH - 0.5 * D);
  for (let k = 0; k < 6; k++) { OL.push([top[k], top[(k + 1) % 6], 0.4], [bot[k], bot[(k + 1) % 6], 0.25], [top[k], bot[k], 0.3]); }
  for (let n = 0; n < 6; n++) {   // the six around it share its edges and corners: their other edges, fainter
    const a = S60 / 2 + n * S60, h = hexPts(2 * AP * Math.cos(a), 2 * AP * Math.sin(a), HH + 0.5 * D);
    for (let k = 0; k < 6; k++) OL.push([h[k], h[(k + 1) % 6], 0.16]);
  }
  const og = K.linesGeo(OL.length);
  OL.forEach(([a, b, al], i) => { og.attributes.position.array.set(a, 6 * i); og.attributes.position.array.set(b, 6 * i + 3); og.attributes.aCol.array.set(cI, 6 * i); og.attributes.aCol.array.set(cI, 6 * i + 3); og.attributes.aA.array[2 * i] = og.attributes.aA.array[2 * i + 1] = al; });
  const outMat = K.lines(set, { uniforms: { uO: { value: 1 } }, head: 'uniform float uO;', vertex: 'vA *= uO;' });
  const outline = new THREE.LineSegments(og, outMat);
  set.group.add(outline);

  // ------------------------------------------------------------------ the vessels: central vein, portal triads --
  const parts = [];
  const tubeY = (x, z, r, col, h) => {
    const t = new THREE.CylinderGeometry(r, r, h, Math.max(8, Math.round(r * 260)), 1, true);
    t.deleteAttribute('uv'); t.translate(x, 0, z);
    const n = t.attributes.position.count, a = new Float32Array(3 * n), c = K.rgb(col);
    for (let i = 0; i < n; i++) a.set(c, 3 * i);
    t.setAttribute('aCol', new THREE.BufferAttribute(a, 3));
    parts.push(t);
  };
  const VH = 2 * HH + 3 * D;
  tubeY(0, 0, RV, '#5b4f9e', VH);
  for (let k = 0; k < 6; k++) {   // each corner: the portal venule (inwards), the arteriole and the bile ductule beside it
    const a = k * S60, cx = HR * Math.cos(a), cz = HR * Math.sin(a), ux = Math.cos(a), uz = Math.sin(a), tx = -uz, tz = ux;
    tubeY(cx - 0.012 * ux, cz - 0.012 * uz, 1.5 * RC, '#6f63c8', VH * 0.98);
    tubeY(cx + 0.045 * ux + 0.03 * tx, cz + 0.045 * uz + 0.03 * tz, 0.55 * RC, '#d4504c', VH * 0.96);
    tubeY(cx + 0.045 * ux - 0.032 * tx, cz + 0.045 * uz - 0.032 * tz, 0.65 * RC, '#5aae62', VH * 0.96);
  }
  const vg = K.merge(parts);
  for (const t of parts) t.dispose();
  const vesMat = K.solid(new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: { uA: set.uA, uV: { value: 1 } },
    vertexShader: `attribute vec3 aCol; varying vec3 vC, vN, vV;
void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); vC = aCol; vN = normalize(normalMatrix * normal); vV = -mv.xyz; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform float uA, uV; varying vec3 vC, vN, vV;
void main() {
  vec3 n = normalize(vN), v = normalize(vV), l = normalize(vec3(-0.45, 0.6, 0.65));
  float back = dot(n, v) < 0.0 ? 1.0 : 0.0;
  if (back > 0.5) n = -n;
  float df = max(dot(n, l), 0.0), fr = pow(1.0 - max(dot(n, v), 0.0), 2.2);
  vec3 col = vC * (0.3 + 0.75 * df) + mix(vC, vec3(1.0), 0.5) * fr * 0.35;
  gl_FragColor = vec4(mix(col, vC * 0.35, back), uA * uV);   // (inside a vessel: darker)
}`,
  }), 'uV');
  set.mats.push(vesMat);
  const vessels = new THREE.Mesh(vg, vesMat);
  set.group.add(vessels);

  // ------------------------------------------------------------------ update --
  function update(S, t) {
    const z = S.zoom === undefined ? L : S.zoom, uA = set.uA.value;
    const deep = K.prog(L - z, 0.0, 0.6), web = clamp(S.tissue_web === undefined ? 0 : S.tissue_web, 0, 1);
    const cu = cellMat.uniforms;
    cu.uWeb.value = web; cu.uDeep.value = deep; cu.uPulse.value = 0.7 + 0.3 * Math.sin(t * 2.4);
    cellMat.depthWrite = uA >= 0.999;
    netMat.uniforms.uWeb.value = web; netMat.uniforms.uDeep.value = deep;
    net.visible = web > 0.003;
    // the blood, the outlines and the vessels leave as the zoom goes into the cell (they are far from it)
    const away = 1 - K.prog(deep, 0.1, 0.6);
    bloodMat.uniforms.uB.value = away * (1 - 0.5 * web);
    blood.visible = away > 0.003;
    if (blood.visible) bloodAt(t);
    outMat.uniforms.uO.value = away;
    outline.visible = away > 0.003;
    vesMat.uniforms.uV.value = away;
    vesMat.depthWrite = uA >= 0.999 && away >= 0.999;
    vessels.visible = away > 0.003;
  }
  bloodAt(0);

  const corner = k => [HR * Math.cos(k * S60), HH + 2 * D, HR * Math.sin(k * S60)];
  const anchors = { cell: cellP, vein: [0, HH + 2.5 * D, 0], triad: corner(1), sinusoid: [0.3, HH + D, -0.62], hex: corner(5) };
  const shown = (S, k) => { const dz = (S.zoom === undefined ? L : S.zoom) - L; return k * (1 - K.prog(-dz, 0.04, 0.2)) * (1 - K.prog(dz, 0.1, 0.35)); };
  const webOf = S => clamp(S.tissue_web === undefined ? 0 : S.tissue_web, 0, 1);
  set.counts = { cells: NC, links: NL, litLinks, plates: pid };   // (for the panel or a check: computed, not typed)
  return Object.assign(set, {
    params: { tissue_a: 1, tissue_in: 1, tissue_out: 0, tissue_web: 0 },
    update,
    anchors,
    labels: [
      { text: ['One liver cell', ' · the thread'], at: 'cell', cls: 'amb', alpha: S => shown(S, 1) },
      { text: ['Central vein', ''], at: 'vein', cls: '', alpha: S => shown(S, 0.9) },
      { text: ['Portal triad', ' · vein, artery, bile duct'], at: 'triad', cls: '', alpha: S => shown(S, 0.9 * (1 - webOf(S))) },
      { text: ['Sinusoids', ' · blood between the plates'], at: 'sinusoid', cls: '', alpha: S => shown(S, 0.9 * (1 - webOf(S))) },
      { text: ['Neighbours', ' · drawn, not data'], at: 'hex', cls: '', alpha: S => shown(S, webOf(S)) },
    ],
    cam: { default: [20, 34, 3.2, 0, 0, 0], top: [20, 72, 2.9, 0, 0, 0], side: [30, 10, 3.2, 0, 0, 0] },
    controls: [{ key: 'look', label: 'Show', options: [['cells', 'Cells'], ['web', 'Who touches whom']] }],
    explore(c) { return { tissue_web: c.look === 'web' ? 1 : 0 }; },
  });
};
