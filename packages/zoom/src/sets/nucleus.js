// The nucleus (chapter 9; src/SPEC.md; notes in sets/nucleus.md). DRAWN, not data: the double envelope (two skins, the
// cell's nuclear colour) pierced by FACTS n_pores pores (instanced eight-sided rings, the pore complex's eightfold
// symmetry, its size from ZN_DIM), a nucleolus or two (ppicell's place for the big one, so the cell's hand-over meets),
// and 46 chromosome TERRITORIES, not X shapes: each chromosome a soft cloud of points along a seeded, confined random
// walk (one long molecule), its volume in proportion to its length (ZN_MB: GRCh38, Ensembl 116), two copies of 1 to 22,
// X and Y (a man's cell), each chromosome its own colour (both copies alike, as a spectral karyotype paints them).
// Where each sits is a TENDENCY, drawn: gene-poor ones (18 among them) nearer the edge, gene-rich ones (19 among them)
// nearer the middle (Croft et al. 1999, J Cell Biol 145:1119; Boyle et al. 2001 for the others by gene density), and
// the five that carry the ribosomal genes (13, 14, 15, 21, 22) round the nucleolus. One copy of chromosome 18 lit (the
// thread's node, anchor `chr18`; its walk drawn as one thread): near the edge, on the side the story's camera looks
// from in chapter 9 (thread view, az about 212). The network: territories that touch (illustrative, dashed: who sits
// next to whom, drawn). An inset, off to one side, for a moment (nucleus_x): the condensed X form of chromosome 18 that
// appears only in division (drawn).
// Params besides the zoom's: nucleus_web (0 the clouds, the network faint; 1 the network, the clouds dimmed),
// nucleus_x (0..1: the X-form inset, for the story to key while the narration says "Those only appear when a cell
// divides"). Draws: at most 8 (two skins, the pores, the clouds with nucleoli and nodes, chromosome 18's thread, the
// links, the inset).

// GRCh38 chromosome lengths, million letters (Ensembl 116 via the facts checker): 1 to 22, X, Y. Derived numbers: the
// territories' sizes and point counts follow them (no number shown is typed here: FACTS gives those)
const ZN_MB = [249.0, 242.2, 198.3, 190.2, 181.5, 170.8, 159.3, 145.1, 138.4, 133.8, 135.1, 133.3, 114.4, 107.0, 102.0, 90.3,
  83.3, 80.4, 58.6, 64.4, 46.7, 50.8, 156.0, 57.2];
const ZN_NAME = i => (i < 22 ? String(i + 1) : i === 22 ? 'X' : 'Y');
// where each tends to sit (a drawn tendency, not measured places): -1 nearer the edge (gene-poor), 1 nearer the middle
// (gene-rich), 0 between; the ribosomal-gene carriers (acrocentric) sit at the nucleolus
const ZN_RADIAL = { 1: 1, 16: 1, 17: 1, 19: 1, 22: 1, 20: 0.5, 4: -1, 5: -0.5, 13: -1, 18: -1, X: -0.5, Y: -0.5 };
const ZN_NOR = new Set(['13', '14', '15', '21', '22']);
// drawing dimensions (metres; drawn after textbook figures, from memory, not FACTS numbers shown): a pore complex about
// 120 nm across with a central channel about 40 nm; the two membranes about 40 nm apart
const ZN_DIM = { pore: 1.2e-7, channel: 4.0e-8, gap: 4.0e-8 };
// chromosome 18's colour (the chromatin stop paints its loops in it too) and the others' (hues kept off its orange)
const ZN_COL18 = '#ffab52';
function znCol(K, i) {
  if (i === 17) return K.rgb(ZN_COL18);
  const h = (0.16 + ((i * 0.6180339) % 1) * 0.86) % 1, s = 0.5, l = i % 2 ? 0.66 : 0.58;
  const f = n => { const k = (n + h * 12) % 12, a = s * Math.min(l, 1 - l); return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); };
  return [f(0), f(8), f(4)];
}
// a lit, solid surface for this stop and chromatin's (instanced or not; colour: instanceColor, a vertex aCol with
// opts.acol, or opts.color); its fade is uA times uK (K.solid: it draws see-through only below 1)
function znLit(K, set, opts = {}) {
  const { THREE } = K;
  const m = new THREE.ShaderMaterial({
    side: opts.side || THREE.FrontSide,
    uniforms: { uA: set.uA, uK: { value: 1 }, uC: { value: new THREE.Color(...K.rgb(opts.color || '#ffffff')) }, uE: { value: opts.emit || 0 } },
    vertexShader: (opts.acol ? '#define ACOL\nattribute vec3 aCol;\n' : '') + `uniform vec3 uC; varying vec3 vC, vN, vV;
void main() {
  vec4 p = vec4(position, 1.0); vec3 n = normal; vC = uC;
#ifdef USE_INSTANCING
  p = instanceMatrix * p; n = mat3(instanceMatrix) * n;
#endif
#ifdef USE_INSTANCING_COLOR
  vC = instanceColor;
#endif
#ifdef ACOL
  vC = aCol;
#endif
  vec4 mv = modelViewMatrix * p; vN = normalize(normalMatrix * n); vV = -mv.xyz; gl_Position = projectionMatrix * mv;
}`,
    fragmentShader: `uniform float uA, uK, uE; varying vec3 vC, vN, vV;
void main() {
  vec3 n = normalize(vN), v = normalize(vV), l = normalize(vec3(-0.45, 0.6, 0.65));
  if (dot(n, v) < 0.0) n = -n;
  float df = max(dot(n, l), 0.0), fr = pow(1.0 - max(dot(n, v), 0.0), 2.2);
  vec3 col = vC * (0.34 + 0.72 * df + uE) + mix(vC, vec3(1.0), 0.5) * fr * 0.35;
  gl_FragColor = vec4(col, uA * uK);
}`,
  });
  K.solid(m, 'uK');
  set.mats.push(m);
  return m;
}
// a set's solid materials write depth only at full fade (nothing written to depth while fading)
const znDepth = (ms, a) => { for (const m of ms) m.depthWrite = a * m.uniforms.uK.value >= 0.999; };

SETS.nucleus = function (K) {
  const { THREE, clamp, v3 } = K;
  const set = K.newSet('nucleus');
  const L = ZB.nucleus.L, UM = 2 / Math.pow(10, L);   // one metre in this set's units (its radius-1 ball is 10^L m across)
  const R = K.rng(1809);
  const NCH = ZN_MB.length;
  if (2 * (NCH - 2) + 2 !== ZF('n_chromosomes')) console.warn('zoom nucleus: the chromosome table does not give FACTS n_chromosomes');

  // ------------------------------------------------------------------ the nucleoli (ppicell's place for the big one) --
  // ppicell's cell: nucleus at [-0.12, 0, -0.05] r 0.34, nucleolus at [-0.035, 0.075, 0.025] r 0.095: here in the
  // nucleus's own units, so the cell's nucleolus and this one meet at the hand-over
  const NUCL = [{ c: [0.25, 0.22, 0.22], r: 0.28 }, { c: [0.1, -0.42, -0.3], r: 0.12 }];

  // ------------------------------------------------------------------ the territories --
  // the copies: 1 to 22 twice, X, Y; radius by volume in proportion to length (they fill about half the nucleus)
  const CH = [];
  for (let i = 0; i < NCH; i++) for (let c = 0; c < (i < 22 ? 2 : 1); c++) CH.push({ i, name: ZN_NAME(i), mb: ZN_MB[i], copy: c });
  const MBT = CH.reduce((s, c) => s + c.mb, 0), FILL = 0.5;
  for (const c of CH) {
    c.r = Math.cbrt(FILL * c.mb / MBT) * 0.97;
    const t = ZN_RADIAL[c.name] || 0;
    c.tr = clamp(0.47 - 0.24 * t, 0.15, 0.95 - c.r);   // the radius it tends to sit at
    c.nor = ZN_NOR.has(c.name);
    c.p = v3.mul(K.unit(R), 0.3 + 0.4 * R());
  }
  // chromosome 18's lit copy: fixed near the edge, at the upper left as the story's camera sees it in chapter 9 (az 212,
  // el 12: the thread's view then), a little towards it
  const lit = CH.find(c => c.name === '18' && c.copy === 0), D18 = v3.norm([0.4, 0.82, -0.42]);
  lit.p = v3.mul(D18, 0.96 - lit.r * 0.95); lit.fixed = true;
  // relax: push apart where they overlap, out of the nucleoli, towards their own radius (or the nucleolus's skin)
  for (let it = 0; it < 260; it++) {
    for (let a = 0; a < CH.length; a++) for (let b = a + 1; b < CH.length; b++) {
      const A = CH[a], B = CH[b], d = v3.sub(B.p, A.p), l = v3.len(d) || 1e-6, m = 0.92 * (A.r + B.r);
      if (l >= m) continue;
      const push = (m - l) * 0.5, wa = A.fixed ? 0 : B.fixed ? 1 : 0.5, wb = 1 - wa;
      A.p = v3.sub(A.p, v3.mul(d, push * 2 * wa / l)); B.p = v3.add(B.p, v3.mul(d, push * 2 * wb / l));
    }
    for (const c of CH) {
      if (c.fixed) continue;
      for (const n of NUCL) {
        const d = v3.sub(c.p, n.c), l = v3.len(d) || 1e-6, m = n.r + 0.55 * c.r;
        if (l < m) c.p = v3.add(n.c, v3.mul(d, m / l));
        else if (c.nor && n === NUCL[0]) c.p = v3.add(c.p, v3.mul(d, -0.06 * (l - m) / l));   // drawn to the nucleolus
      }
      const l = v3.len(c.p) || 1e-6;
      if (!c.nor) c.p = v3.mul(c.p, 1 + 0.05 * (c.tr - l) / l);
      const lm = 0.97 - 0.8 * c.r;
      if (v3.len(c.p) > lm) c.p = v3.mul(c.p, lm / v3.len(c.p));
    }
  }

  // ------------------------------------------------------------------ the clouds: a confined walk each --
  // about four points a million letters (ten filled the headset's view about five times over, chapter 9 at 71 % GPU busy,
  // v258: now fewer, a little bigger, about two thirds of the fill); a walk with some persistence, steered back into its
  // own tilted ellipsoid (an irregular cloud) and into the nucleus
  const PPM = 4, SZ = 0.028;
  const NP = Math.round(CH.reduce((s, c) => s + c.mb * PPM, 0)), NN = [2200, 500], NNODE = CH.length;
  const NTOT = NP + NN[0] + NN[1] + NNODE;
  const pg = K.pointsGeo(NTOT), PP = pg.attributes.position.array, PC = pg.attributes.aCol.array, PS = pg.attributes.aSize.array, PA = pg.attributes.aA.array;
  const KIND = new Float32Array(NTOT);   // 0 a cloud's point, 1 a nucleolus's, 2 a network node, 3 chromosome 18's lit copy
  const litWalk = [];
  let o = 0;
  for (const c of CH) {
    const n = Math.round(c.mb * PPM), col = znCol(K, c.i), isLit = c === lit;
    const e1 = K.unit(R), e2 = v3.norm(v3.cross(e1, K.unit(R))), e3 = v3.cross(e1, e2);
    const sa = 0.75 + 0.55 * R(), sb = 0.75 + 0.55 * R(), sc = 1 / (sa * sb);
    const ax = [[e1, sa * c.r], [e2, sb * c.r], [e3, Math.max(0.7, Math.min(1.4, sc)) * c.r]];
    const step = c.r * 0.085 * Math.sqrt(10 / PPM) * 0.85;   // (the walk as long as with ten a million letters, or nearly)
    let p = v3.add(c.p, v3.mul(K.unit(R), 0.3 * c.r)), d = K.unit(R);
    for (let k = 0; k < n; k++, o++) {
      const u = K.unit(R), q = v3.sub(p, c.p);
      let e = 0;
      for (const [ev, s] of ax) { const x = v3.dot(q, ev) / s; e += x * x; }
      e = Math.sqrt(e);
      d = v3.norm(v3.add(v3.mul(d, 0.8), v3.mul(u, 0.6)));
      if (e > 0.8) d = v3.norm(v3.sub(d, v3.mul(v3.norm(q), 2.5 * (e - 0.8))));
      const lp = v3.len(p);
      if (lp > 0.94) d = v3.norm(v3.sub(d, v3.mul(p, 3 * (lp - 0.94) / lp)));
      p = v3.add(p, v3.mul(d, step));
      PP[3 * o] = p[0]; PP[3 * o + 1] = p[1]; PP[3 * o + 2] = p[2];
      const b = 0.82 + 0.3 * R();
      PC[3 * o] = col[0] * b; PC[3 * o + 1] = col[1] * b; PC[3 * o + 2] = col[2] * b;
      PS[o] = SZ * (0.8 + 0.4 * R()) * (isLit ? 1.25 : 1);
      PA[o] = isLit ? 1 : 0.5;
      KIND[o] = isLit ? 3 : 0;
      if (isLit) litWalk.push(p);
    }
  }
  // the nucleoli: granular, dense (pale)
  NUCL.forEach((nu, j) => {
    for (let k = 0; k < NN[j]; k++, o++) {
      const p = v3.add(nu.c, v3.mul(K.unit(R), nu.r * Math.cbrt(R())));
      PP.set(p, 3 * o); PC.set(v3.mul([0.86, 0.72, 0.98], 0.8 + 0.3 * R()), 3 * o);
      PS[o] = 0.016 + 0.01 * R(); PA[o] = 0.4; KIND[o] = 1;
    }
  });
  // the network's nodes: each territory's middle (chromosome 18's lit copy: the thread's node)
  const cIl = K.rgb(ZCOL.illustrative), cNode = K.rgb(ZCOL.node);
  const o0 = o;
  for (const c of CH) { PP.set(c.p, 3 * o); PC.set(c === lit ? cNode : cIl, 3 * o); PS[o] = c === lit ? 0.07 : 0.04; PA[o] = c === lit ? 1 : 0.8; KIND[o] = 2; o++; }
  pg.setAttribute('aKind', new THREE.BufferAttribute(KIND, 1));
  // the cloud's points: dimmed for the network (uCloud), its nodes shown with it (uNode); going in, the others thin away
  // round chromosome 18's lit copy (uKr: the radius they keep to)
  const ptMat = K.points(set, {
    additive: false,
    uniforms: { uCloud: { value: 1 }, uNode: { value: 0.3 }, uLit: { value: 1 }, uKr: { value: 9 }, uFoc: { value: new THREE.Vector3(...lit.p) } },
    head: 'attribute float aKind; uniform float uCloud, uNode, uLit, uKr; uniform vec3 uFoc;',
    vertex: 'vA *= aKind < 1.5 ? uCloud : aKind < 2.5 ? uNode : uLit; vA *= 1.0 - smoothstep(uKr, uKr + 0.25, distance(position, uFoc));',
  });
  const clouds = new THREE.Points(pg, ptMat);
  set.group.add(clouds);
  // chromosome 18's lit copy: one long molecule, its walk drawn as a thread
  const NW = litWalk.length - 1, wg = K.linesGeo(NW), WP = wg.attributes.position.array, WC = wg.attributes.aCol.array, WA = wg.attributes.aA.array;
  const c18 = K.rgb(ZN_COL18), cTh = K.rgb(ZCOL.thread);
  for (let k = 0; k < NW; k++) {
    WP.set(litWalk[k], 6 * k); WP.set(litWalk[k + 1], 6 * k + 3);
    const cc = v3.lerp(c18, cTh, 0.5); WC.set(cc, 6 * k); WC.set(cc, 6 * k + 3); WA[2 * k] = WA[2 * k + 1] = 0.55;
  }
  const walkMat = K.lines(set, { uniforms: { uW: { value: 1 } }, head: 'uniform float uW;', vertex: 'vA *= uW;' });
  const walk = new THREE.LineSegments(wg, walkMat);
  set.group.add(walk);

  // ------------------------------------------------------------------ the network: who sits next to whom (drawn) --
  const LK = [];
  for (let a = 0; a < CH.length; a++) for (let b = a + 1; b < CH.length; b++) if (v3.dist(CH[a].p, CH[b].p) < 1.12 * (CH[a].r + CH[b].r)) LK.push([a, b]);
  const lg = K.linesGeo(LK.length), LP = lg.attributes.position.array, LC = lg.attributes.aCol.array, LA = lg.attributes.aA.array;
  let litLinks = 0;
  LK.forEach(([a, b], k) => {
    LP.set(CH[a].p, 6 * k); LP.set(CH[b].p, 6 * k + 3);
    const own = CH[a] === lit || CH[b] === lit;
    if (own) litLinks++;
    LC.set(own ? cNode : cIl, 6 * k); LC.set(own ? cNode : cIl, 6 * k + 3);
    LA[2 * k] = LA[2 * k + 1] = own ? 0.9 : ZCOL.aIllus;
  });
  zDashL(lg);
  const netMat = zLinkMat(K, set, 'illustrative', { dashLen: 0.035, uniforms: { uW: { value: 1 } }, head: 'uniform float uW;', vertex: 'vA *= uW;' });
  const net = new THREE.LineSegments(lg, netMat);
  set.group.add(net);

  // ------------------------------------------------------------------ the envelope: two skins --
  const envO = K.rim(set, { color: [0.66, 0.54, 1.0], a0: 0.025, a1: 0.42 }), envI = K.rim(set, { color: [0.6, 0.5, 0.95], a0: 0.0, a1: 0.18 });
  const GAP = ZN_DIM.gap * UM;
  const skinO = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 40), envO), skinI = new THREE.Mesh(new THREE.SphereGeometry(1 - GAP, 48, 30), envI);
  set.group.add(skinO, skinI);

  // ------------------------------------------------------------------ the pores: instanced eight-sided rings --
  const NPORE = Math.round(ZF('n_pores')), RO = ZN_DIM.pore * UM / 2, RI = ZN_DIM.channel * UM / 2;
  const ring = new THREE.RingGeometry(RI, RO, 8, 1);
  ring.deleteAttribute('uv');
  const poreMat = znLit(K, set, { side: THREE.DoubleSide, color: '#7a70a8' });
  const pores = new THREE.InstancedMesh(ring, poreMat, NPORE);
  const PDIR = new Float32Array(3 * NPORE), mtx = new THREE.Matrix4(), qq = new THREE.Quaternion(), vz = new THREE.Vector3(0, 0, 1), vd = new THREE.Vector3(), vs = new THREE.Vector3(1, 1, 1), vp = new THREE.Vector3();
  const cPore = new THREE.Color(...K.rgb('#7a70a8')), cPoreLit = new THREE.Color(...K.rgb(ZCOL.node));
  const GA = Math.PI * (3 - Math.sqrt(5)), RP = 1 - GAP / 2;
  // (the instances in a shuffled order, so drawing only the first n of them thins the pores evenly: while the cell is
  // still drawn in a hand-over, only a few are, so the two stops together keep near the budget)
  const SLOT = Array.from({ length: NPORE }, (_, i) => i), RS = K.rng(4207);
  for (let i = NPORE - 1; i > 0; i--) { const j = Math.floor(RS() * (i + 1)), t = SLOT[i]; SLOT[i] = SLOT[j]; SLOT[j] = t; }
  for (let f = 0; f < NPORE; f++) {   // spread evenly (a jittered Fibonacci sphere)
    const y = 1 - 2 * (f + 0.5) / NPORE, s = Math.sqrt(1 - y * y), th = f * GA + 0.35 * (R() - 0.5), k = SLOT[f];
    vd.set(s * Math.cos(th), y, s * Math.sin(th)).normalize();
    PDIR[3 * k] = vd.x; PDIR[3 * k + 1] = vd.y; PDIR[3 * k + 2] = vd.z;
    pores.setMatrixAt(k, mtx.compose(vp.copy(vd).multiplyScalar(RP), qq.setFromUnitVectors(vz, vd), vs));
    pores.setColorAt(k, cPore);
  }
  set.group.add(pores);
  // the lit pore (anchor `pore`): the one facing the cell's (where the message leaves: the cell set's pore, seen from its
  // nucleus), found once the cell set is there; until then the one facing the cell's mitochondrion as its stub had it
  let litPore = -1, poreFromCell = false;
  const poreP = [0, 0, 0];
  function lightPore(dir) {
    let best = 0, bd = -2;
    for (let k = 0; k < NPORE; k++) { const d = PDIR[3 * k] * dir[0] + PDIR[3 * k + 1] * dir[1] + PDIR[3 * k + 2] * dir[2]; if (d > bd) { bd = d; best = k; } }
    if (litPore >= 0) { vd.fromArray(PDIR, 3 * litPore); pores.setMatrixAt(litPore, mtx.compose(vp.copy(vd).multiplyScalar(RP), qq.setFromUnitVectors(vz, vd), vs.set(1, 1, 1))); pores.setColorAt(litPore, cPore); }
    if (best !== 0) {   // (the lit pore first, so it is drawn however few are)
      for (let c = 0; c < 3; c++) { const t = PDIR[c]; PDIR[c] = PDIR[3 * best + c]; PDIR[3 * best + c] = t; }
      vd.fromArray(PDIR, 3 * best); pores.setMatrixAt(best, mtx.compose(vp.copy(vd).multiplyScalar(RP), qq.setFromUnitVectors(vz, vd), vs.set(1, 1, 1))); pores.setColorAt(best, cPore);
      best = 0;
    }
    litPore = best; vd.fromArray(PDIR, 3 * best);
    pores.setMatrixAt(best, mtx.compose(vp.copy(vd).multiplyScalar(RP), qq.setFromUnitVectors(vz, vd), vs.set(1.7, 1.7, 1.7)));
    pores.setColorAt(best, cPoreLit);
    vs.set(1, 1, 1);
    pores.instanceMatrix.needsUpdate = true; pores.instanceColor.needsUpdate = true;
    poreP[0] = vd.x; poreP[1] = vd.y; poreP[2] = vd.z;
  }
  lightPore(v3.norm([0.67, -0.2, 0.35]));
  const ancOf = a => (typeof a === 'function' ? a() : a);
  function poreCell() {
    if (poreFromCell) return;
    const c = typeof GL !== 'undefined' && GL.sets ? GL.sets.cell : null;
    if (!c || !c.anchors || !c.anchors.pore || !c.anchors.nucleus) return;
    poreFromCell = true;
    lightPore(v3.norm(v3.sub(ancOf(c.anchors.pore), ancOf(c.anchors.nucleus))));
  }
  poreCell();

  // ------------------------------------------------------------------ the inset: the X form, only in division (drawn) --
  // chromosome 18 condensed for division: two sister chromatids joined at the centromere (about a quarter of the way
  // along: its short arm, GRCh38's centromere at about 15 to 21 of its 80 million letters, from memory), about 2.5 µm long
  // (drawn); off to the view's left in chapter 9's camera, a little towards it
  const xg = new THREE.Group();
  {
    const LEN = 2.5e-6 * UM, RW = 0.12 * LEN, CEN = 0.23, parts = [];
    for (const j of [-1, 1]) {
      const cen = [j * RW * 0.9, 0, 0];
      const arm = (len, sgn) => { const tip = [j * (RW * 1.1 + 0.3 * len), sgn * len, 0], mid = [j * (RW * 1.0 + 0.12 * len), sgn * len * 0.5, 0]; return [cen, mid, tip]; };
      for (const [len, sgn] of [[LEN * CEN, 1], [LEN * (1 - CEN), -1]]) {
        const pts = arm(len, sgn);
        parts.push(K.tube(pts, RW, 14, 10, false));
        const cap = new THREE.SphereGeometry(RW, 10, 8); cap.translate(...pts[2]); parts.push(cap);
      }
      const cc = new THREE.SphereGeometry(RW * 0.92, 10, 8); cc.translate(...cen); parts.push(cc);
    }
    for (const g of parts) g.deleteAttribute('uv');
    const xgeo = K.merge(parts);
    for (const g of parts) g.dispose();
    const xm = new THREE.Mesh(xgeo, znLit(K, set, { color: ZN_COL18 }));
    xm.position.y = -LEN * 0.27;
    xg.add(xm);
  }
  const XAT = [0.64, 0.41, -0.96];
  xg.position.set(...XAT);
  set.group.add(xg);
  const xMat = xg.children[0].material;

  // ------------------------------------------------------------------ update --
  const solids = [poreMat, xMat];
  const zOf = S => (isFinite(S.zoom) ? S.zoom : L);
  function update(S, t) {
    poreCell();
    const x = L - zOf(S), web = clamp(S.nucleus_web === undefined ? 0 : S.nucleus_web, 0, 1), uA = set.uA.value;
    // going in to chromosome 18: the skins and pores leave first (they would pass the eye), the others thin away round it
    const deep = K.prog(x, 0.02, 0.4), skin = 1 - K.prog(x, 0.08, 0.4);
    envO.uniforms.uK.value = skin; envI.uniforms.uK.value = skin;
    // (the inner skin, 40 nm inside, is one with the outer from any distance the story keeps: drawn only going in, when
    // the edge comes near; at rest it was two more see-through layers over the whole nucleus)
    skinO.visible = skin > 0.003; skinI.visible = skinO.visible && deep > 0.003;
    poreMat.uniforms.uK.value = skin; pores.visible = skin > 0.003;
    const cb = ZOOM.now.by.cell, pk = 1 - K.prog(cb && cb.on ? cb.a : 0, 0.1, 0.9);
    pores.count = Math.max(1, Math.round(NPORE * pk * pk));
    const U = ptMat.uniforms;
    U.uCloud.value = (1 - 0.7 * web) * (1 - 0.5 * deep); U.uNode.value = (0.25 + 0.75 * web) * (1 - deep); U.uKr.value = 0.22 + 4 * (1 - deep);
    walkMat.uniforms.uW.value = 0.35 + 0.65 * web;
    netMat.uniforms.uW.value = (0.35 + 0.65 * web) * (1 - deep);
    net.visible = netMat.uniforms.uW.value > 0.003;
    // the inset: in, a slow turn, out (and never while going in)
    const xa = clamp(S.nucleus_x === undefined ? 0 : S.nucleus_x, 0, 1) * (1 - K.prog(x, 0.02, 0.15)) * (1 - K.prog(-x, 0.05, 0.3));
    xMat.uniforms.uK.value = xa; xg.visible = xa > 0.003;
    xg.rotation.y = 0.35 * t;
    xg.scale.setScalar(0.6 + 0.4 * K.smooth(xa));
    znDepth(solids, uA);
  }

  // ------------------------------------------------------------------ anchors, labels, views --
  const nucTop = v3.add(NUCL[0].c, [0, NUCL[0].r * 1.05, 0]);
  const c19 = CH.find(c => c.name === '19');
  const anchors = {
    chr18: lit.p.slice(),
    pore: () => poreP,
    chr18Top: v3.add(lit.p, [0, lit.r * 1.15, 0]),
    nucleolus: nucTop,
    chr19: v3.add(c19.p, [0, -c19.r * 0.5, 0]),
    envelope: v3.norm([0.43, -0.49, -0.76]),
    xform: [XAT[0], XAT[1] - 0.5, XAT[2]],
    net: v3.mul(v3.norm([0.62, -0.35, -0.7]), 0.7),
  };
  const shown = (S, k) => { const dz = zOf(S) - L; return k * (1 - K.prog(-dz, 0.04, 0.2)) * (1 - K.prog(dz, 0.05, 0.2)); };
  const webOf = S => clamp(S.nucleus_web === undefined ? 0 : S.nucleus_web, 0, 1);
  const xOf = S => clamp(S.nucleus_x === undefined ? 0 : S.nucleus_x, 0, 1);
  set.counts = { territories: CH.length, points: NP, links: LK.length, litLinks, pores: NPORE };   // (computed, for the panel or a check)
  const deg = r => r * 180 / Math.PI, d18 = v3.norm(lit.p);
  return Object.assign(set, {
    params: { nucleus_a: 1, nucleus_in: 1, nucleus_out: 0, nucleus_web: 0, nucleus_x: 0 },
    update,
    anchors,
    labels: [
      { text: ['Chromosome 18', ' · ours, near the edge'], at: 'chr18Top', cls: 'amb', alpha: S => shown(S, 1) },
      { text: ['Nuclear pores', ` · ${FACTS.n_pores ? FACTS.n_pores.text : ''}`], at: 'pore', cls: '', alpha: S => shown(S, 0.9) },
      { text: ['Nucleolus', ''], at: 'nucleolus', cls: 'mag', alpha: S => shown(S, 0.8 * (1 - webOf(S))), minor: true },
      { text: ['Chromosome 19', ' · gene-rich, inner'], at: 'chr19', cls: '', alpha: S => shown(S, 0.75 * (1 - webOf(S))), minor: true },
      { text: ['Double envelope', ' · 46 territories, placed by a tendency (drawn)'], at: 'envelope', cls: 'cyn', alpha: S => shown(S, 0.8), minor: true },
      { text: ['Neighbours', ' · drawn, not data'], at: 'net', cls: '', alpha: S => shown(S, webOf(S)) },
      { text: ['Only in division', ' · condensed, X-shaped (drawn)'], at: 'xform', cls: 'amb', alpha: S => shown(S, xOf(S)) },
    ],
    // at rest: the whole nucleus from the side chromosome 18 faces; close to chromosome 18
    cam: { default: [212, 12, 3.6, 0, 0, 0], edge: [deg(Math.atan2(d18[0], d18[2])) + 18, 16, 1.25, ...lit.p] },
    controls: [
      { key: 'show', label: 'Show', options: [['all', 'Territories'], ['web', 'Neighbours']] },
      { key: 'x', label: 'In division', options: [['0', 'Hidden'], ['1', 'X form']] },
      { key: 'view', label: 'View', options: [['default', 'Whole'], ['edge', 'Chromosome 18']] },
    ],
    explore(c) { return { nucleus_web: c.show === 'web' ? 1 : 0, nucleus_x: c.x === '1' ? 1 : 0 }; },
  });
};
