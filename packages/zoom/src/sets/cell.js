// One liver cell (chapter 6, the start of chapter 9, and the stage of chapter 12's way back; src/SPEC.md; manifest
// sets/cell.md). The model cell and the protein network of ppicell's cell (pasted unchanged: ZUSE_PPICELL), the
// interactome of Menche et al. (2015) placed by the Human Protein Atlas's locations: ppicell's cell is built once as a
// source only (its numbers, CELL, and the network it draws for show: api().net(0), about 2,000 of the 141,296 links, the
// most important first, every located protein a dot), never drawn itself (its skins are 108,000 triangles, over a stop's
// budget, and it sizes its points from GL.camera at the world's origin). Here the same places are drawn again, coarser,
// in ppicell's colours, and the dots and links in this story's look: measured links solid and warm (ZCOL.measured).
// The thread: ATP5F1A, the alpha chain of ATP synthase, lit in one mitochondrion with its direct partners in the data
// (a protein of the mitochondria is in every one of them; ppicell draws each location's dot in one, chosen by its
// community: the thread's copy is drawn in the mitochondrion this story follows, its partners there with it). Partners
// that share its space (the matrix) bright; those listed elsewhere in the cell faint (a contact there needs a gate or a
// place the Atlas misses); partners without a place not drawn. Counts for the panel are computed at load (counts).
// Arriving from outside: the outline, then the places, then the network; going in (to a mitochondrion, to the nucleus)
// the membrane leaves first, the dots thin out, and the part handed over fades as its own stop grows. Params besides
// the zoom's: cell_net (the network, 0..1: the story reveals it), cell_thread (ATP5F1A and its partners, 0..1),
// cell_web (the mitochondria joined in a branching web, 0..1: drawn), cell_shell (the organelles, 0..1). Draws: 13.

// what the story's load builds before the set (SETS.cell.prep, a step each): ppicell's files, its cell, its network
const ZC_PRE = { step: 0, mod: null, inner: null, src: null };
function zcStep(K) {
  const Q = ZC_PRE;
  if (Q.src) return true;
  if (!Q.mod) { Q.mod = ZUSE_PPICELL(); return false; }             // (its data decoded: about 90 ms)
  if (!Q.inner) { Q.inner = Q.mod.SETS.cell(K); return false; }     // (its cell built: about 90 ms; never drawn)
  const api = Q.inner.api(), nd = api.net(0);                        // (its network for show: about 120 ms)
  Q.src = { P: Q.mod.PDATA, CELL: api.CELL, PC: api.placeCol, PN: api.places, nd, degP: Q.inner.stats().degP };
  Q.inner = null;   // (its skins and buffers go: only the numbers are kept)
  return true;
}

SETS.cell = function (K) {
  const { THREE, clamp, v3 } = K;
  const set = K.newSet('cell');
  const L = ZB.cell.L;
  while (!zcStep(K)) { /* (the harness: all at once) */ }
  const { P, CELL, PC, PN, nd, degP } = ZC_PRE.src;
  const NUC = CELL.nuc, fmt = n => Math.round(n).toLocaleString('en-GB');

  // ------------------------------------------------------------------ the thread's places --
  // the mitochondrion the story follows: the one nearest where the other stops were told it is (the stub's mito,
  // src/SPEC.md "Stubs"), so their numbers stay close; its long axis, two cross axes
  const STUB_MITO = [0.55, -0.2, 0.3];
  let mi = 0;
  CELL.mitos.forEach((m, i) => { if (v3.dist(m.c, STUB_MITO) < v3.dist(CELL.mitos[mi].c, STUB_MITO)) mi = i; });
  const MT = CELL.mitos[mi], AX = MT.axis;
  const perpTo = (d, ax) => v3.norm(v3.sub(d, v3.mul(ax, v3.dot(d, ax))));
  const Q1 = perpTo(v3.norm([0.3, 0.4, 0.85]), AX), Q2 = v3.cross(AX, Q1);   // (Q1: across it, towards the default view)
  const inMito = (u0, u1, u2) => v3.add(MT.c, v3.add(v3.mul(AX, MT.a * u0), v3.add(v3.mul(Q1, MT.b * u1), v3.mul(Q2, MT.b * u2))));
  // a point on its outer skin along d from its centre
  const onMito = d => { const x = v3.dot(d, AX) / MT.a, y = v3.dot(d, Q1) / MT.b, z = v3.dot(d, Q2) / MT.b; return v3.add(MT.c, v3.mul(d, 1 / Math.hypot(x, y, z))); };
  const toM = v3.norm(v3.sub(MT.c, NUC.c));   // from the nucleus towards it
  const A = {
    protein: inMito(0.1, 0.5, 0.0),                                  // ATP5F1A's copy: in the matrix by the inner membrane
    mito: MT.c.slice(),
    nucleus: NUC.c.slice(),
    pore: v3.add(NUC.c, v3.mul(toM, NUC.r)),                         // a pore on the side facing the mitochondrion
    ribosome: v3.add(v3.add(NUC.c, v3.mul(toM, NUC.r + 0.24)), [0, 0.03, 0]),   // free in the cytosol, past the ER
  };
  A.tom = onMito(v3.sub(A.ribosome, MT.c));                          // the import site: its outer skin facing the ribosome
  // label places: the nucleus's top; another mitochondrion's (the one furthest from the thread's, so the two labels
  // stay apart); the upper left inside the membrane (the network's count)
  const LM = CELL.mitos.reduce((b, o) => (v3.dist(o.c, MT.c) > v3.dist(b.c, MT.c) ? o : b), MT);
  A.nucTop = v3.add(NUC.c, [0, NUC.r * 1.02, 0]);
  A.mitoTop = v3.add(LM.c, [0, LM.b * 1.2, 0]);
  A.edge = [-0.6 * CELL.pm[0], 0.62 * CELL.pm[1], 0.25 * CELL.pm[2]];

  // ------------------------------------------------------------------ the skins (ppicell's places, coarser) --
  // one material for every skin: a rim-lit glass in each vertex's colour; ER: the cell map's sheet pattern (its
  // numbers, CELL.erMask's, in the shader); MITO: cristae across each mitochondrion (aO its own coordinates, aP its half
  // length)
  function shell(a0, a1, o = {}) {
    const m = new THREE.ShaderMaterial({
      uniforms: { uA: set.uA, uK: { value: 1 }, uG: { value: new THREE.Vector3(...CELL.gdir) } },
      transparent: true, depthWrite: false, side: o.side || THREE.DoubleSide,
      vertexShader: `attribute vec3 aO, aC; attribute float aP; varying vec3 vN, vW, vO, vC; varying float vP;
void main() { vO = aO; vP = aP; vC = aC; vN = normalize((modelMatrix * vec4(normal, 0.0)).xyz); vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: (o.er ? '#define ER\n' : o.mito ? '#define MITO\n' : '') + `uniform vec3 uG; uniform float uA, uK; varying vec3 vN, vW, vO, vC; varying float vP;
void main() {
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW);
  float rim = pow(1.0 - abs(dot(n, v)), 2.5);
  float a = ${a0.toFixed(3)} + ${a1.toFixed(3)} * rim;
  vec3 col = vC * (0.78 + 0.22 * abs(n.y));
#ifdef ER
  vec3 d = normalize(vO); float k = vP;
  float m = sin(5.3 * d.x + 1.7 * k + 0.3) * sin(4.1 * d.y - 0.9 * k + 1.1) * sin(4.7 * d.z + 2.3 * k + 0.5)
    + 0.45 * sin(9.1 * d.x - 6.3 * d.z + 3.1 * k) * sin(7.7 * d.y + 5.2 * d.x - 1.3 * k) + 0.18 - max(0.0, dot(d, uG) - 0.72) * 6.0;
  float sheet = smoothstep(0.0, 0.06, m);
  if (sheet < 0.01) discard;
  a = (a + 0.07 * (1.0 - smoothstep(0.06, 0.24, m))) * sheet;
#endif
#ifdef MITO
  float x = vO.x / vP;
  float crista = 1.0 - smoothstep(0.0, 0.16, abs(fract(x * 4.5 + 0.5) - 0.5) * 2.0);
  a += 0.16 * crista * (1.0 - abs(x));
  col += vec3(0.3, 0.12, 0.4) * crista;
#endif
  gl_FragColor = vec4(col, a * uA * uK);
}`,
    });
    set.mats.push(m);
    return m;
  }
  // geometries merged into one: each piece { g (indexed, with normals), m (a Matrix4), c (colour), k (aP), o (aO: its
  // own coordinates, the geometry's unless given as a function of them) }
  function skin(list) {
    let nv = 0, ni = 0;
    for (const o of list) { nv += o.g.attributes.position.count; ni += o.g.index.count; }
    const Pp = new Float32Array(nv * 3), N = new Float32Array(nv * 3), O = new Float32Array(nv * 3), Cc = new Float32Array(nv * 3), Ap = new Float32Array(nv), I = new Uint32Array(ni);
    const nm = new THREE.Matrix3(), v = new THREE.Vector3();
    let ov = 0, oi = 0;
    for (const o of list) {
      const gp = o.g.attributes.position, gn = o.g.attributes.normal, m = o.m || new THREE.Matrix4();
      nm.getNormalMatrix(m);
      for (let i = 0; i < gp.count; i++) {
        const j = 3 * (ov + i);
        v.fromBufferAttribute(gp, i); O[j] = v.x; O[j + 1] = v.y; O[j + 2] = v.z;
        v.applyMatrix4(m); Pp[j] = v.x; Pp[j + 1] = v.y; Pp[j + 2] = v.z;
        v.fromBufferAttribute(gn, i).applyMatrix3(nm).normalize(); N[j] = v.x; N[j + 1] = v.y; N[j + 2] = v.z;
        Cc[j] = o.c[0]; Cc[j + 1] = o.c[1]; Cc[j + 2] = o.c[2]; Ap[ov + i] = o.k || 0;
      }
      for (let i = 0; i < o.g.index.count; i++) I[oi + i] = o.g.index.array[i] + ov;
      ov += gp.count; oi += o.g.index.count;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(Pp, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3));
    g.setAttribute('aO', new THREE.BufferAttribute(O, 3)); g.setAttribute('aC', new THREE.BufferAttribute(Cc, 3)); g.setAttribute('aP', new THREE.BufferAttribute(Ap, 1));
    g.setIndex(new THREE.BufferAttribute(I, 1));
    return g;
  }
  const M4 = (p, q, s) => new THREE.Matrix4().compose(new THREE.Vector3(...(p || [0, 0, 0])), q || new THREE.Quaternion(), new THREE.Vector3(...(s || [1, 1, 1])));
  const sph = (w, h, t) => new THREE.SphereGeometry(1, w, h, 0, Math.PI * 2, 0, t || Math.PI);
  const mesh = (g, mat, order) => { const o = new THREE.Mesh(g, mat); o.renderOrder = order; o.frustumCulled = false; set.group.add(o); return o; };
  const MITO_IN = 0.72;   // (a mitochondrion's inner membrane, as a share of its outer one: ppicell's)
  const mitoQ = o => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), new THREE.Vector3(...o.axis));
  const mitoPieces = o => [1, MITO_IN].map(f => { const g = sph(24, 12); g.scale(o.a * f, o.b * f, o.b * f); return { g, m: M4(o.c, mitoQ(o)), c: PC[5], k: o.a * f }; });
  // the outline: the plasma membrane
  const outline = mesh(skin([{ g: sph(48, 32), m: M4(null, null, CELL.pm), c: PC[9] }]), shell(0.03, 0.42), 1);
  // the places
  const nucM = mesh(skin([{ g: sph(40, 28), m: M4(NUC.c, null, [NUC.r, NUC.r, NUC.r]), c: PC[1] },
    { g: sph(18, 12), m: M4(CELL.nucl.c, null, [CELL.nucl.r, CELL.nucl.r, CELL.nucl.r]), c: PC[2] }]), shell(0.045, 0.5), 2);
  const erM = mesh(skin(CELL.er.r.map((r, k) => { const g = sph(40, 28); g.scale(r, r, r); return { g, m: M4(NUC.c), c: PC[3], k }; })),
    shell(0.06, 0.3, { er: true, side: THREE.FrontSide }), 3);
  const gq = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...CELL.gdir));
  const golM = mesh(skin(CELL.golgi.r.map((r, k) => { const g = sph(32, 6, CELL.golgi.ang[k]); g.scale(r, r, r); return { g, m: M4(NUC.c, gq), c: PC[4] }; })), shell(0.14, 0.45), 4);
  const mitoM = mesh(skin(CELL.mitos.filter((o, i) => i !== mi).flatMap(mitoPieces)), shell(0.08, 0.45, { mito: true }), 5);
  const ourM = mesh(skin(mitoPieces(MT)), shell(0.1, 0.5, { mito: true }), 5);   // (the one the thread goes into: its own fade)
  const small = [[CELL.lysos, PC[6]], [CELL.endos, PC[7]], [CELL.peroxs, PC[8]]].flatMap(([l, c]) => l.map(o => ({ g: sph(12, 8), m: M4(o.c, null, [o.r, o.r, o.r]), c })));
  const smallM = mesh(skin(small), shell(0.12, 0.5), 6);
  // the cytoskeleton: ppicell's microtubules from the centrosome (drawn)
  const seg = [];
  CELL.mts.forEach(m => { for (let k = 0; k < m.length - 1; k++) seg.push(m[k], m[k + 1]); });
  const csG = K.linesGeo(seg.length / 2), csU = { uK: { value: 1 } };
  seg.forEach((p, i) => { csG.attributes.position.array.set(p, 3 * i); csG.attributes.aCol.array.set([0.75, 0.82, 0.9], 3 * i); csG.attributes.aA.array[i] = 0.16; });
  const csL = new THREE.LineSegments(csG, K.lines(set, { uniforms: csU, head: 'uniform float uK;', vertex: 'vA *= uK;' }));
  csL.renderOrder = 3; csL.frustumCulled = false; set.group.add(csL);
  // the web (cell_web, drawn): the mitochondria joined end to end along the shortest tree through them, kept clear of the
  // nucleus and inside the membrane, and a few loose branches; a living cell's network joins and splits all the time
  const ends = o => [1, -1].map(s => v3.add(o.c, v3.mul(o.axis, s * o.a * 0.92)));
  const keepIn = p => { const d = v3.sub(p, NUC.c), r = v3.len(d); if (r < NUC.r + 0.12) p = v3.add(NUC.c, v3.mul(d, (NUC.r + 0.12) / r)); const e = CELL.eScale(p); return e > 0.86 ? v3.mul(p, 0.86 / e) : p; };
  const tubes = [], Ms = CELL.mitos, inT = [0], wr = K.rng(23), RT = MT.b * 0.55;
  const tubeTo = (a, b, bend) => { const mid = keepIn(v3.add(v3.lerp(a, b, 0.5), v3.mul(K.unit(wr), bend))); tubes.push({ g: K.tube([a, mid, b], RT, 18, 6), c: PC[5] }); };
  while (inT.length < Ms.length) {   // (Prim's tree over the ends)
    let best = null;
    for (const i of inT) for (let j = 0; j < Ms.length; j++) {
      if (inT.includes(j)) continue;
      for (const a of ends(Ms[i])) for (const b of ends(Ms[j])) { const d = v3.dist(a, b); if (!best || d < best[0]) best = [d, a, b, j]; }
    }
    tubeTo(best[1], best[2], 0.06); inT.push(best[3]);
  }
  Ms.forEach((o, i) => { if (i % 2 === 0) { const e = ends(o)[i % 4 ? 1 : 0]; tubeTo(e, keepIn(v3.add(e, v3.mul(v3.norm(v3.add(o.axis, K.unit(wr))), 0.16))), 0.03); } });
  const webM = mesh(skin(tubes), shell(0.08, 0.42), 5);

  // ------------------------------------------------------------------ the network (ppicell's, for show) --
  // one dot per drawn location (every located protein, once per place, and the copies its links need), in its place's
  // colour, sized by its number of links; aR: a random number (the reveal and the thinning), aK: 0 the cell, 1 in the
  // nucleus (hidden as the nucleus stop takes over), 2 in the thread's mitochondrion (hidden as that stop takes over)
  const n = nd.n, nucPl = new Set([1, 2, 10]);
  let maxDeg = 1;
  for (let i = 0; i < n; i++) maxDeg = Math.max(maxDeg, degP[nd.prot[i]]);
  const dG = K.pointsGeo(n), dP = dG.attributes.position.array, dC = dG.attributes.aCol.array, dS = dG.attributes.aSize.array, dA = dG.attributes.aA.array;
  const dR = new Float32Array(n), dK = new Float32Array(n), rr = K.rng(61);
  dP.set(nd.pos.subarray(0, 3 * n));
  for (let i = 0; i < n; i++) {
    const pl = nd.place[i], c = PC[pl] || PC[13], p = dP.subarray(3 * i, 3 * i + 3);
    dC[3 * i] = c[0] * 0.85; dC[3 * i + 1] = c[1] * 0.85; dC[3 * i + 2] = c[2] * 0.85;
    dS[i] = 0.011 + 0.009 * Math.log(1 + degP[nd.prot[i]]) / Math.log(1 + maxDeg);
    dA[i] = 0.85; dR[i] = rr();
    dK[i] = nucPl.has(pl) ? 1 : pl === 5 && v3.dist(p, MT.c) < MT.a * 1.3 ? 2 : 0;
  }
  dG.setAttribute('aR', new THREE.BufferAttribute(dR, 1)); dG.setAttribute('aK', new THREE.BufferAttribute(dK, 1));
  const DU = { uNet: { value: 1 }, uThin: { value: 0 }, uHide: { value: new THREE.Vector3(1, 1, 1) } };
  const dots = new THREE.Points(dG, K.points(set, { additive: false, uniforms: DU, head: 'attribute float aR, aK; uniform float uNet, uThin; uniform vec3 uHide;',
    vertex: 'vA *= clamp((uNet * 1.15 - aR) / 0.15, 0.0, 1.0) * step(uThin, aR) * (aK < 0.5 ? uHide.x : aK < 1.5 ? uHide.y : uHide.z);' }));
  dots.renderOrder = 10; dots.frustumCulled = false; set.group.add(dots);
  // its links: measured contacts, solid and warm (ZCOL.measured), revealed in a random order with the dots
  const nl = nd.ab.length / 2, lG = K.linesGeo(nl), lP = lG.attributes.position.array, lC = lG.attributes.aCol.array, lA = lG.attributes.aA.array, lT = lG.attributes.aT.array;
  const warm = K.rgb(ZCOL.measured), lr = K.rng(67), LU = { uK: { value: 1 } };
  for (let j = 0; j < nl; j++) {
    const a = nd.ab[2 * j], b = nd.ab[2 * j + 1], t = lr();
    lP.set(nd.pos.subarray(3 * a, 3 * a + 3), 6 * j); lP.set(nd.pos.subarray(3 * b, 3 * b + 3), 6 * j + 3);
    lC.set(warm, 6 * j); lC.set(warm, 6 * j + 3); lA[2 * j] = lA[2 * j + 1] = 0.2; lT[2 * j] = lT[2 * j + 1] = t;
  }
  const links = new THREE.LineSegments(lG, zLinkMat(K, set, 'measured', { uniforms: LU, head: 'uniform float uK;', vertex: 'vA *= uK;' }));
  links.renderOrder = 9; links.frustumCulled = false; set.group.add(links);

  // ------------------------------------------------------------------ the thread: ATP5F1A and its partners --
  const TP = P.sym.indexOf('ATP5F1A'), pl0 = TP >= 0 ? P.pl[TP] & 8191 : 0;
  const part = new Map();   // partner -> its judgement (0 shares a space, 1 through a gate, 2 impossible, -1 no place)
  let notContact = 0;
  for (let i = 0; i < P.E && TP >= 0; i++) {
    const a = P.la[i], b = P.lb[i];
    if (a === b || (a !== TP && b !== TP)) continue;
    const q = a === TP ? b : a;
    if (!P.contact(i)) { notContact++; continue; }
    if (!part.has(q)) part.set(q, P.judge(pl0, P.pl[q] & 8191, false));
  }
  const byJ = j => [...part].filter(e => e[1] === j).map(e => e[0]).sort((x, y) => degP[y] - degP[x] || x - y);
  const same = byJ(0), far = byJ(1).concat(byJ(2));
  // a far partner's dot: its drawn dot nearest the thread's copy (ppicell's layout)
  const near = new Map();
  for (let i = 0; i < n; i++) {
    const q = nd.prot[i];
    if (!part.has(q) || part.get(q) === 0) continue;
    const d = Math.hypot(nd.pos[3 * i] - A.protein[0], nd.pos[3 * i + 1] - A.protein[1], nd.pos[3 * i + 2] - A.protein[2]);
    if (!near.has(q) || d < near.get(q)[0]) near.set(q, [d, i]);
  }
  const farDrawn = far.filter(q => near.has(q));
  const tr = K.rng(71), sameAt = same.map(() => { const u = K.unit(tr), s = Math.cbrt(tr()); return inMito(0.62 * s * u[0], 0.58 * s * u[1], 0.58 * s * u[2]); });
  const nT = 1 + same.length, tG = K.pointsGeo(nT), tPa = tG.attributes.position.array, tC = tG.attributes.aCol.array, tS = tG.attributes.aSize.array;
  tPa.set(A.protein, 0); tC.set(K.rgb(ZCOL.node), 0); tS[0] = 0.042;
  same.forEach((q, i) => { tPa.set(sameAt[i], 3 * (i + 1)); tC.set(v3.lerp(PC[5], [1, 1, 1], 0.35), 3 * (i + 1)); tS[i + 1] = 0.016; });
  const TU = { uK: { value: 1 }, uKo: { value: 1 } };
  const tDots = new THREE.Points(tG, K.points(set, { uniforms: TU, head: 'uniform float uK, uKo;', vertex: 'vA *= aSize > 0.03 ? uKo : uK;' }));   // (ATP5F1A: the only one that large)
  tDots.renderOrder = 12; tDots.frustumCulled = false; set.group.add(tDots);
  const nTl = same.length + farDrawn.length, tlG = K.linesGeo(Math.max(1, nTl)), tlP = tlG.attributes.position.array, tlC = tlG.attributes.aCol.array, tlA = tlG.attributes.aA.array, tlT = tlG.attributes.aT.array;
  same.forEach((q, i) => { tlP.set(A.protein, 6 * i); tlP.set(sameAt[i], 6 * i + 3); });
  farDrawn.forEach((q, i) => { const k = same.length + i, d = near.get(q)[1]; tlP.set(A.protein, 6 * k); tlP.set(nd.pos.subarray(3 * d, 3 * d + 3), 6 * k + 3); });
  for (let k = 0; k < nTl; k++) {
    tlC.set(warm, 6 * k); tlC.set(warm, 6 * k + 3);
    tlA[2 * k] = tlA[2 * k + 1] = k < same.length ? 0.95 : 0.3;
    tlT[2 * k] = tlT[2 * k + 1] = 0.05 + 0.9 * k / Math.max(1, nTl);
  }
  if (!nTl) tlA.fill(0);
  const tLinks = new THREE.LineSegments(tlG, zLinkMat(K, set, 'measured', { uniforms: { uK: TU.uK }, head: 'uniform float uK;', vertex: 'vA *= uK;' }));
  tLinks.renderOrder = 11; tLinks.frustumCulled = false; set.group.add(tLinks);

  // ------------------------------------------------------------------ counts for the panel (from the data, at load) --
  const protDrawn = new Set();
  for (let i = 0; i < n; i++) if (nd.place[i] < 13) protDrawn.add(nd.prot[i]);
  const counts = {
    proteins: protDrawn.size, proteinsAll: P.N, dots: n, links: nl, linksAll: P.E, places: PN.length, mitos: CELL.mitos.length,
    thread: { sym: TP >= 0 ? P.sym[TP] : '', partners: part.size, shared: same.length, gate: byJ(1).length, impossible: byJ(2).length,
      noPlace: byJ(-1).length, farDrawn: farDrawn.length, notContact },
  };
  if (TP < 0) console.warn('zoom cell: ATP5F1A is not in ppicell\'s data: the thread\'s protein is drawn without partners');

  // ------------------------------------------------------------------ update --
  const zOf = S => (isFinite(S.zoom) ? S.zoom : L);
  const rest = (S, a, b) => 1 - K.prog(Math.abs(zOf(S) - L), a, b);
  const shellMs = [nucM, erM, golM, mitoM, smallM].map(o => o.material);
  let web = 0;
  return Object.assign(set, {
    params: { cell_a: 1, cell_in: 1, cell_out: 0, cell_net: 1, cell_thread: 1, cell_web: 0, cell_shell: 1 },
    update(S) {
      const x = zOf(S) - L, by = ZOOM.now.by, go = -x;   // x > 0: the cell smaller than the view (coming from outside)
      const trip = by.trip && by.trip.on, toNuc = by.nucleus && by.nucleus.on, toMito = by.mito && by.mito.on;
      // from outside: the outline, then the places (by 0.7 decades out), then the network (by 0.45); going in, the
      // membrane leaves first (it would cover the view), the dots thin out (a fill cost close up)
      const outK = 1 - K.prog(go, 0.06, 0.3), placeK = (1 - K.prog(x, 0.3, 0.75)) * clamp(S.cell_shell, 0, 1);
      const netK = (1 - K.prog(x, 0.12, 0.45)) * clamp(S.cell_net, 0, 1) * (trip ? 0.35 : 1);
      outline.material.uniforms.uK.value = outK;
      for (const m of shellMs) m.uniforms.uK.value = placeK;
      csU.uK.value = placeK;
      // handing over: the nucleus to its stop, the thread's mitochondrion to its own
      const nucK = toNuc ? 1 - K.prog(go, 0.05, 0.3) : 1, ourK = toMito ? 1 - K.prog(go, 0.2, 0.6) : 1;
      nucM.material.uniforms.uK.value = placeK * nucK;
      web = clamp(S.cell_web, 0, 1);
      ourM.material.uniforms.uK.value = Math.max(placeK, clamp(S.cell_thread, 0, 1) * (1 - K.prog(x, 0.3, 0.75))) * ourK;
      webM.material.uniforms.uK.value = placeK * web;
      outline.visible = outK > 0.003; webM.visible = placeK * web > 0.003; csL.visible = placeK > 0.003;
      for (const o of [nucM, erM, golM, mitoM, smallM]) o.visible = o.material.uniforms.uK.value > 0.003;
      ourM.visible = ourM.material.uniforms.uK.value > 0.003;
      DU.uNet.value = netK; DU.uThin.value = 0.85 * K.prog(go, 0.1, 0.45);
      DU.uHide.value.set(1, nucK, ourK);
      LU.uK.value = netK * (1 - K.prog(go, 0.05, 0.35));
      dots.visible = netK > 0.003; links.visible = LU.uK.value > 0.003;
      // the thread: ATP5F1A lit (also on the way back, faint behind the trip), its partners while you are here
      const th = clamp(S.cell_thread, 0, 1) * (1 - K.prog(x, 0.2, 0.6));
      TU.uKo.value = th * (toMito ? 1 - K.prog(go, 0.3, 0.7) : 1);
      TU.uK.value = th * (trip ? 0 : 1) * ourK * (toNuc ? nucK : 1);
      tLinks.material.uniforms.uReveal.value = th;
      tDots.visible = TU.uKo.value > 0.003; tLinks.visible = TU.uK.value > 0.003 && nTl > 0;
    },
    anchors: A,
    labels: [
      { text: [counts.thread.sym, ' · the thread'], at: 'protein', cls: 'amb', alpha: S => clamp(S.cell_thread, 0, 1) * rest(S, 0.2, 0.45) },
      { text: () => ['Mitochondria', web > 0.5 ? ' · joined in a web (drawn)' : ` · ${counts.mitos} drawn apart`], at: 'mitoTop', cls: 'mag', alpha: S => clamp(S.cell_shell, 0, 1) * rest(S, 0.1, 0.3), minor: true },
      { text: ['Nucleus', ''], at: 'nucTop', cls: 'mag', alpha: S => clamp(S.cell_shell, 0, 1) * rest(S, 0.1, 0.3) },
      { text: [`${fmt(counts.proteins)} proteins`, ` · ${fmt(counts.links)} of ${fmt(counts.linksAll)} contacts drawn`], at: 'edge', cls: 'cyn',
        alpha: S => clamp(S.cell_net, 0, 1) * rest(S, 0.08, 0.25), minor: true },
    ],
    // views at rest (hand-overs use the thread's): outside, the thread's mitochondrion across its long axis
    cam: (() => {
      const d = perpTo(v3.norm(v3.add(v3.norm(MT.c), [0, 0.35, 0.4])), AX), deg = r => r * 180 / Math.PI;
      return { default: [20, 14, 3.6, 0, 0, 0], mito: [deg(Math.atan2(d[0], d[2])), deg(Math.asin(clamp(d[1], -1, 1))), 0.65, ...MT.c] };
    })(),
    controls: [
      { key: 'net', label: 'Network', options: [['all', 'All'], ['thread', 'ATP5F1A'], ['off', 'Off']] },
      { key: 'web', label: 'Mitochondria', options: [['0', 'Apart'], ['1', 'A web']] },
      { key: 'shells', label: 'Organelles', options: [['1', 'On'], ['0', 'Off']] },
      { key: 'view', label: 'View', options: [['default', 'Outside'], ['mito', 'Mitochondrion']] },
    ],
    explore(c) {
      return { cell_net: c.net === 'thread' || c.net === 'off' ? 0 : 1, cell_thread: c.net === 'off' ? 0 : 1, cell_web: c.web === '1' ? 1 : 0, cell_shell: c.shells === '0' ? 0 : 1 };
    },
    // numbers for the panel, counted from the data at load (see sets/cell.md)
    counts,
  });
};
// the story's load asks prep until it says done (buildSet, a step at a time): ppicell's data, its cell, its network,
// each a step of about 100 ms, so the set's own step stays short
SETS.cell.prep = () => (typeof K !== 'undefined' && K.newSet ? zcStep(K) : true);
