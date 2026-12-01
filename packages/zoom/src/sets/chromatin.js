// Chromatin (chapter 10; src/SPEC.md; notes in sets/nucleus.md): A TEXTBOOK SKETCH, drawn, not data. Inside chromosome
// 18's cloud (this stop's centre sits on the nucleus's `chr18`; its loops in chromosome 18's colour, ZN_COL18) the
// thread of the cloud resolves into loops: one string, gathered into loops whose two feet are held together (the loop
// contacts: the network here, illustrative and dashed; drawn, not data). A haze of fine points says the real fibre is
// far denser than drawn. Along one loop (the thread's) the string is drawn as it is, to scale: beads on a string,
// nucleosomes (instanced discs of histone with the DNA wound round each 1.65 turns, left-handed, linker DNA between,
// built as one chain so each linker leaves its bead along the DNA's own line), and in the middle a stretch of bare
// DNA (anchor `helix`: where the gene set takes over) that shows, as you come close, as the double helix itself (two
// backbones and the base pairs, right-handed; the letters are not drawn). No 30 nm fibre is claimed. The bare stretch
// runs along +x through the anchor (the whole sketch is turned so): a gene drawn along +x at its `start` meets it.
// Sizes from FACTS (size_helix) where it has them, and drawing dimensions (ZC_DIM, nm: after textbook figures of the
// nucleosome, from memory) where it has not.
// One param besides the zoom's: chromatin_web (0 the loop contacts faint, 1 shown). Draws: at most 7 (the points, the
// contacts, the histones, the wound DNA, the linkers, the bare stretch, the helix).
SETS.chromatin = function (K) {
  const { THREE, clamp, v3 } = K;
  const set = K.newSet('chromatin');
  const L = ZB.chromatin.L, UM = 2 / Math.pow(10, L), NM = 1e-9 * UM;   // a metre and a nanometre in this set's units
  const zd = (k, v) => (FACTS[k] && isFinite(FACTS[k].n) && FACTS[k].n > 0 ? FACTS[k].n : v);   // (a FACTS number if there is one)
  // drawing dimensions, nm (drawn after textbook figures of the nucleosome core particle, Luger et al. 1997, from
  // memory): the histone octamer's disc, the DNA's superhelix round it, linkers, the double helix's backbones
  const ZC_DIM = { core: 3.4, coreH: 5.6, sup: 4.2, supPitch: 2.6, linker: [14, 20], bare: 50, rise: 0.34, bpTurn: 10.5, bb: 0.24, rung: 0.15, groove: 155 };
  const TURNS = zd('nuc_turns', 1.65), RH = ZF('size_helix') / 2 * UM, RDNA = RH;   // the DNA's radius (half its width)
  const R = K.rng(1810);

  // ------------------------------------------------------------------ the loops (a sketch) --
  // a wandering axis through the ball; along it, loops: the string leaves the axis at one foot, goes out and comes back
  // to the other foot, near the first (the two feet held together: a loop contact); between loops, a short stretch
  const modes = [0, 1, 2].map(() => [0, 1, 2].map(m => [0.6 + 0.7 * m + 0.4 * R(), R() * 6.283, (0.42 / (1 + m)) * (0.7 + 0.6 * R())]));
  const axis = u => modes.map(ax => ax.reduce((s, [f, ph, a]) => s + a * Math.sin(6.283 * f * u + ph), 0));
  const NLOOP = 26, LOOPS = [];
  for (let i = 0; i < NLOOP; i++) {
    const u0 = (i + 0.2) / NLOOP, u1 = (i + 0.8) / NLOOP, b0 = axis(u0), b1 = axis(u1), tb = v3.norm(v3.sub(b1, b0));
    const out = v3.add(K.unit(R), v3.mul(v3.norm(v3.lerp(b0, b1, 0.5)), 0.7));
    const n1 = v3.norm(v3.sub(out, v3.mul(tb, v3.dot(out, tb)))), n2 = v3.cross(n1, tb);
    LOOPS.push({ u0, u1, b0, b1, n1, n2, rho: 0.26 + 0.3 * R(), cr: [0, 1, 2].map(m => [K.unit(R), m + 2, R() * 6.283, 0.5 + 0.5 * R()]) });
  }
  // the thread's loop: a big, smooth one with its top near the middle
  let iL = 0;
  LOOPS.forEach((lp, i) => { const a = v3.len(v3.add(v3.lerp(lp.b0, lp.b1, 0.5), v3.mul(lp.n1, 0.5))); if (Math.abs(a - 0.4) < Math.abs(v3.len(v3.add(v3.lerp(LOOPS[iL].b0, LOOPS[iL].b1, 0.5), v3.mul(LOOPS[iL].n1, 0.5))) - 0.4)) iL = i; });
  LOOPS[iL].rho = 0.55; LOOPS[iL].lit = true;
  const loopAt = (lp, s) => {
    const w = Math.sin(Math.PI * s), k = lp.lit ? 0.07 : 0.2;
    let p = v3.add(v3.lerp(lp.b0, lp.b1, s), v3.mul(v3.add(v3.mul(lp.n1, w), v3.mul(lp.n2, 0.42 * Math.sin(2 * Math.PI * s))), lp.rho));
    for (const [e, m, ph, a] of lp.cr) p = v3.add(p, v3.mul(e, lp.rho * k * a * w * Math.sin(m * Math.PI * s + ph)));
    return p;
  };
  // dense samples of the whole string, in order: [point, loop index (-1 the axis between loops)]
  const SMP = [];
  for (let i = 0; i < NLOOP; i++) {
    const lp = LOOPS[i];
    for (let k = 0; k <= 360; k++) SMP.push([loopAt(lp, k / 360), i]);
    if (i < NLOOP - 1) { const ua = lp.u1, ub = LOOPS[i + 1].u0; for (let k = 1; k < 24; k++) SMP.push([axis(ua + (ub - ua) * k / 24), -1]); }
  }
  // turn the sketch so the thread's loop runs along +x at its top (the bare helix's line, for the gene set) with its
  // top pointing up (+y)
  const apexI = SMP.findIndex(s => s[1] === iL) + 180;
  const Ht = v3.norm(v3.sub(SMP[apexI + 1][0], SMP[apexI - 1][0]));
  const up0 = v3.sub(SMP[apexI][0], v3.lerp(LOOPS[iL].b0, LOOPS[iL].b1, 0.5));
  const EX = Ht, EY = v3.norm(v3.sub(up0, v3.mul(Ht, v3.dot(up0, Ht)))), EZ = v3.cross(EX, EY);
  const turn = p => [v3.dot(p, EX), v3.dot(p, EY), v3.dot(p, EZ)];
  for (const s of SMP) s[0] = turn(s[0]);
  for (const lp of LOOPS) { lp.b0 = turn(lp.b0); lp.b1 = turn(lp.b1); }
  const H = SMP[apexI][0].slice();
  // arc length along the string
  const ARC = new Float64Array(SMP.length);
  for (let k = 1; k < SMP.length; k++) ARC[k] = ARC[k - 1] + v3.dist(SMP[k][0], SMP[k - 1][0]);
  const sH = ARC[apexI];
  const guide = s => {   // the string's point at arc length s
    let lo = 0, hi = SMP.length - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (ARC[m] < s) lo = m; else hi = m; }
    const f = clamp((s - ARC[lo]) / Math.max(1e-9, ARC[hi] - ARC[lo]), 0, 1);
    return v3.lerp(SMP[lo][0], SMP[hi][0], f);
  };

  // ------------------------------------------------------------------ the thread's stretch, to scale: beads on a string --
  // the nucleosome's template (its own frame: x along the string, the disc's axis z, the dyad -y): the DNA's centre line
  // wound left-handed TURNS times round the histones, entering at the front low on one side and leaving at the back low
  // on the other, the two crossing under the bead (as in the crystal structure); beads every BEAD along the string, each
  // turned about it at random (no regular fibre), joined by linker DNA that sags between them (a smooth curve from one
  // bead's exit, along its line, into the next one's entry, along its line)
  const RS = ZC_DIM.sup * NM, HP = ZC_DIM.supPitch * NM, PHI = TURNS * Math.PI;
  const wAt = f => [RS * Math.sin(f), -RS * Math.cos(f), -HP * f / (2 * Math.PI)];
  const wD = f => v3.norm([RS * Math.cos(f), RS * Math.sin(f), -HP / (2 * Math.PI)]);
  const PE = wAt(-PHI), TE = wD(-PHI), PX = wAt(PHI), TX = wD(PHI);
  const BARE = ZC_DIM.bare * NM / 2, BEAD = (ZC_DIM.coreH + ZC_DIM.linker[0]) * NM, REACH = 0.42;
  const tanAt = s => v3.norm(v3.sub(guide(s + 0.004), guide(s - 0.004)));
  const BEADS = [], CHAIN = [];   // beads: { O, X, Y, Z (its frame), near }; the chain: [point, tangent] in order
  let psi = R() * 6.283;
  const bead = s => {
    const g = tanAt(s), r0 = Math.abs(g[2]) < 0.9 ? [0, 0, 1] : [0, 1, 0], u0 = v3.norm(v3.cross(g, r0)), w0 = v3.cross(g, u0);
    psi += Math.PI * (0.45 + 0.5 * R()) * (R() < 0.5 ? 1 : -1);
    const Y = v3.add(v3.mul(u0, Math.cos(psi)), v3.mul(w0, Math.sin(psi))), Z = v3.cross(g, Y);
    const O = v3.add(guide(s), v3.mul(Y, 0.75 * RS));
    const loc = q => v3.add(O, v3.add(v3.mul(g, q[0]), v3.add(v3.mul(Y, q[1]), v3.mul(Z, q[2]))));
    const b = { O, X: g, Y, Z, near: Math.abs(s - sH) };
    BEADS.push(b);
    CHAIN.push([loc(PE), v3.norm(v3.add(v3.mul(g, TE[0]), v3.add(v3.mul(Y, TE[1]), v3.mul(Z, TE[2])))), 'in']);
    CHAIN.push([loc(PX), v3.norm(v3.add(v3.mul(g, TX[0]), v3.add(v3.mul(Y, TX[1]), v3.mul(Z, TX[2])))), 'out']);
  };
  const s0 = sH - REACH, s1 = sH + REACH;
  CHAIN.push([guide(s0 - 0.01), tanAt(s0 - 0.01), 'end']);
  for (let s = s0; s < sH - BARE - 0.6 * BEAD; s += BEAD * (0.85 + 0.3 * R())) bead(s);
  CHAIN.push([v3.add(H, [-BARE, 0, 0]), [1, 0, 0], 'bare']);
  CHAIN.push([v3.add(H, [BARE, 0, 0]), [1, 0, 0], 'bare']);
  for (let s = sH + BARE + 0.6 * BEAD; s < s1; s += BEAD * (0.85 + 0.3 * R())) bead(s);
  CHAIN.push([guide(s1 + 0.01), tanAt(s1 + 0.01), 'end']);
  const reached = [s0 - 0.01, s1 + 0.01];
  const NBD = BEADS.length;

  // ------------------------------------------------------------------ the points: the loops, the haze, the loop feet --
  const SP = 0.011, PTS = [];   // [x, y, z, kind]: 0 a loop, 1 the haze, 2 a loop's foot, 3 the thread's loop
  let lastS = -1;
  for (let k = 0; k < SMP.length; k++) {
    if (ARC[k] - lastS < SP) continue;
    lastS = ARC[k];
    const lp = SMP[k][1];
    if (lp === iL && ARC[k] > reached[0] - 0.01 && ARC[k] < reached[1] + 0.01) continue;   // (drawn as the chain there)
    PTS.push([...SMP[k][0], lp === iL ? 3 : 0]);
  }
  const NHAZE = 9000;
  for (let k = 0; k < NHAZE; k++) { const p = v3.mul(K.unit(R), 1.05 * Math.cbrt(R())); PTS.push([...p, 1]); }
  for (const lp of LOOPS) { PTS.push([...lp.b0, 2]); PTS.push([...lp.b1, 2]); }
  const NPT = PTS.length, pg = K.pointsGeo(NPT), PP = pg.attributes.position.array, PC = pg.attributes.aCol.array, PS = pg.attributes.aSize.array, PA = pg.attributes.aA.array;
  const KIND = new Float32Array(NPT), c18 = K.rgb(ZN_COL18), cLit = v3.lerp(K.rgb(ZN_COL18), K.rgb(ZCOL.thread), 0.6), cIl = K.rgb(ZCOL.illustrative);
  PTS.forEach(([x, y, z, kd], i) => {
    PP[3 * i] = x; PP[3 * i + 1] = y; PP[3 * i + 2] = z; KIND[i] = kd;
    const b = 0.8 + 0.3 * R();
    PC.set(kd === 2 ? cIl : kd === 3 ? cLit : v3.mul(c18, kd === 1 ? 0.8 : b), 3 * i);
    PS[i] = kd === 1 ? 0.009 : kd === 2 ? 0.026 : 0.02;
    PA[i] = kd === 1 ? 0.22 : kd === 2 ? 0.9 : kd === 3 ? 0.85 : 0.5;
  });
  pg.setAttribute('aKind', new THREE.BufferAttribute(KIND, 1));
  const ptMat = K.points(set, {
    uniforms: { uFar: { value: 1 }, uHaze: { value: 1 }, uNode: { value: 0.4 } },
    head: 'attribute float aKind; uniform float uFar, uHaze, uNode;',
    vertex: 'vA *= aKind < 0.5 ? uFar : aKind < 1.5 ? uHaze : aKind < 2.5 ? uNode : uFar;',
  });
  const pts = new THREE.Points(pg, ptMat);
  set.group.add(pts);

  // ------------------------------------------------------------------ the network: loop contacts (drawn) --
  const lg = K.linesGeo(NLOOP), LP = lg.attributes.position.array, LC = lg.attributes.aCol.array, LA = lg.attributes.aA.array, cNode = K.rgb(ZCOL.node);
  LOOPS.forEach((lp, i) => {
    LP.set(lp.b0, 6 * i); LP.set(lp.b1, 6 * i + 3);
    const own = i === iL;
    LC.set(own ? cNode : cIl, 6 * i); LC.set(own ? cNode : cIl, 6 * i + 3);
    LA[2 * i] = LA[2 * i + 1] = own ? 0.95 : ZCOL.aIllus;
  });
  zDashL(lg);
  const netMat = zLinkMat(K, set, 'illustrative', { dashLen: 0.012, uniforms: { uW: { value: 1 } }, head: 'uniform float uW;', vertex: 'vA *= uW;' });
  const net = new THREE.LineSegments(lg, netMat);
  set.group.add(net);

  // ------------------------------------------------------------------ the beads: histones and the DNA wound round them --
  const coreG = new THREE.CylinderGeometry(ZC_DIM.core * NM, ZC_DIM.core * NM, ZC_DIM.coreH * NM, 20, 1, false);
  coreG.rotateX(Math.PI / 2); coreG.deleteAttribute('uv');
  const WN = 40, wrapG = K.tube(Array.from({ length: WN + 1 }, (_, k) => wAt(-PHI + 2 * PHI * k / WN)), RDNA, 48, 6, false);
  wrapG.deleteAttribute('uv');
  const coreMat = znLit(K, set, { color: '#8e8ad8' }), dnaMat = znLit(K, set, { color: '#e9c48e' });
  const cores = new THREE.InstancedMesh(coreG, coreMat, NBD), wraps = new THREE.InstancedMesh(wrapG, dnaMat, NBD);
  const mtx = new THREE.Matrix4(), one = new THREE.Vector3(1, 1, 1), qq = new THREE.Quaternion(), va = new THREE.Vector3(), vb = new THREE.Vector3(), vo = new THREE.Vector3(), vc = new THREE.Vector3();
  BEADS.forEach((b, i) => {
    mtx.makeBasis(va.set(...b.X), vb.set(...b.Y), vc.set(...b.Z)).setPosition(b.O[0], b.O[1], b.O[2]);
    cores.setMatrixAt(i, mtx); wraps.setMatrixAt(i, mtx);
  });
  set.group.add(cores, wraps);
  const cyl = (a, b, r, rad) => {
    const len = v3.dist(a, b), g = new THREE.CylinderGeometry(r, r, len, rad, 1, true);
    g.deleteAttribute('uv');
    g.applyMatrix4(mtx.compose(vo.set(...v3.lerp(a, b, 0.5)), qq.setFromUnitVectors(va.set(0, 1, 0), vb.set(...v3.norm(v3.sub(b, a)))), one));
    return g;
  };
  // the linkers: each a smooth curve from one bead's exit to the next one's entry, along both lines (one mesh)
  const lkParts = [];
  for (let k = 0; k + 1 < CHAIN.length; k += 2) {
    const [p0, t0] = CHAIN[k], [p1, t1] = CHAIN[k + 1], m = v3.dist(p0, p1) * 0.9, sp = [];
    for (let i = 0; i <= 10; i++) {
      const u = i / 10, u2 = u * u, u3 = u2 * u, h00 = 2 * u3 - 3 * u2 + 1, h10 = u3 - 2 * u2 + u, h01 = -2 * u3 + 3 * u2, h11 = u3 - u2;
      sp.push([0, 1, 2].map(c => h00 * p0[c] + h10 * m * t0[c] + h01 * p1[c] + h11 * m * t1[c]));
    }
    const g = K.tube(sp, RDNA, 14, 6, false);
    g.deleteAttribute('uv'); lkParts.push(g);
  }
  const links = new THREE.Mesh(K.merge(lkParts), dnaMat);
  for (const g of lkParts) g.dispose();
  set.group.add(links);
  // the bare stretch, as a plain string from afar (the thread's colour) ...
  const bareMat = znLit(K, set, { color: ZCOL.thread, emit: 0.2 });
  const bare = new THREE.Mesh(cyl(v3.add(H, [-BARE, 0, 0]), v3.add(H, [BARE, 0, 0]), RDNA, 10), bareMat);
  set.group.add(bare);
  // ... and close up, the double helix: two backbones (right-handed, one turn every bpTurn letters; the minor groove
  // between them) and a rung for each base pair
  const RISE = zd('dna_rise', ZC_DIM.rise * 1e-9) * UM, BPT = zd('dna_bp_turn', ZC_DIM.bpTurn), NBP = Math.floor(2 * BARE / RISE);
  const RB = RH - ZC_DIM.bb * NM, OFF = ZC_DIM.groove * Math.PI / 180;
  const hx = (k, ph) => { const a = 2 * Math.PI * k / BPT + ph; return [H[0] - BARE + k * RISE, H[1] + RB * Math.cos(a), H[2] + RB * Math.sin(a)]; };
  const hParts = [];
  const colG = (g, c) => { const n = g.attributes.position.count, a = new Float32Array(3 * n), cc = K.rgb(c); for (let i = 0; i < n; i++) a.set(cc, 3 * i); g.setAttribute('aCol', new THREE.BufferAttribute(a, 3)); return g; };
  for (const [ph, col] of [[0, '#ffd690'], [OFF, '#f2ad62']]) {
    const sp = [];
    for (let k = 0; k <= NBP; k += 0.5) sp.push(hx(k, ph));
    const g = K.tube(sp, ZC_DIM.bb * NM, sp.length, 5, false);
    g.deleteAttribute('uv'); hParts.push(colG(g, col));
  }
  for (let k = 0; k <= NBP; k++) hParts.push(colG(cyl(hx(k, 0), hx(k, OFF), ZC_DIM.rung * NM, 5), '#cfd8ea'));
  const helixMat = znLit(K, set, { acol: true });
  const helix = new THREE.Mesh(K.merge(hParts), helixMat);
  for (const g of hParts) g.dispose();
  set.group.add(helix);

  // ------------------------------------------------------------------ update --
  const solids = [coreMat, dnaMat, bareMat, helixMat];
  const zOf = S => (isFinite(S.zoom) ? S.zoom : L);
  function update(S, t) {
    const x = L - zOf(S), web = clamp(S.chromatin_web === undefined ? 0 : S.chromatin_web, 0, 1), uA = set.uA.value;
    // the loops' points leave as you go down the string (they would be blobs in front of it), the haze first
    const U = ptMat.uniforms, far = 1 - K.prog(x, 1.0, 1.5);
    U.uFar.value = far; U.uHaze.value = 1 - K.prog(x, 0.3, 0.8); U.uNode.value = (0.35 + 0.65 * web) * (1 - K.prog(x, 0.4, 0.9));
    pts.visible = far > 0.003 || U.uNode.value > 0.003;
    netMat.uniforms.uW.value = U.uNode.value; net.visible = U.uNode.value > 0.003;
    // the bare stretch: a plain string, then the double helix
    const hk = K.prog(x, 1.55, 1.95);
    helixMat.uniforms.uK.value = hk; helix.visible = hk > 0.003;
    bareMat.uniforms.uK.value = 1 - hk; bare.visible = hk < 0.997;
    bareMat.uniforms.uE.value = 0.15 + 0.12 * Math.sin(t * 2.4);
    znDepth(solids, uA);
  }

  // ------------------------------------------------------------------ anchors, labels, views --
  // the loops' label: on the top of a loop to the left of the middle (not the thread's)
  const apexOf = i => SMP[SMP.findIndex(s => s[1] === i) + 180][0], LAB = [-0.5, 0.25, 0.3];
  let labLoop = iL === 0 ? 1 : 0;
  LOOPS.forEach((lp, i) => { if (i !== iL && v3.dist(apexOf(i), LAB) < v3.dist(apexOf(labLoop), LAB)) labLoop = i; });
  const bead3 = BEADS.filter(b => b.O[0] > H[0]).sort((a, b) => a.near - b.near)[2] || BEADS[0];
  const anchors = {
    helix: H.slice(),
    loop: v3.add(apexOf(labLoop), [0, 0.04, 0]),
    contact: v3.lerp(LOOPS[iL].b0, LOOPS[iL].b1, 0.5),
    bead: v3.add(bead3.O, [0, 8 * NM, 0]),
    helixTop: v3.add(H, [0, 1.6 * RH, 0]),
  };
  const zR = S => L - zOf(S);
  const rest = (S, k) => { const x = zR(S); return k * (1 - K.prog(x, 0.15, 0.4)) * (1 - K.prog(-x, 0.1, 0.3)); };
  const webOf = S => clamp(S.chromatin_web === undefined ? 0 : S.chromatin_web, 0, 1);
  set.counts = { loops: NLOOP, beads: NBD, points: NPT, basePairs: NBP };   // (computed, for the panel or a check)
  return Object.assign(set, {
    params: { chromatin_a: 1, chromatin_in: 1, chromatin_out: 0, chromatin_web: 0 },
    update,
    anchors,
    labels: [
      { text: ['Loops', ' · a textbook sketch, drawn'], at: 'loop', cls: 'amb', alpha: S => rest(S, 0.9) },
      { text: ['Loop contacts', ' · drawn, not data'], at: 'contact', cls: '', alpha: S => rest(S, 0.35 + 0.65 * webOf(S)), minor: true },
      { text: ['Nucleosomes', ` · ${FACTS.n_nucleosomes ? FACTS.n_nucleosomes.text : ''} in a nucleus`], at: 'bead', cls: 'cyn',
        alpha: S => { const x = zR(S); return K.prog(x, 0.6, 0.9) * (1 - K.prog(x, 1.6, 1.85)); } },
      { text: ['The double helix', ` · ${FACTS.size_helix ? FACTS.size_helix.text : ''} wide`], at: 'helixTop', cls: 'amb', alpha: S => K.prog(zR(S), 1.8, 2.1) },
    ],
    // at rest: the loops; close to the thread's stretch (its beads)
    cam: { default: [20, 14, 3.6, 0, 0, 0], string: [12, 22, 0.55, ...H] },
    controls: [
      { key: 'web', label: 'Loop contacts', options: [['0', 'Faint'], ['1', 'Shown']] },
      { key: 'view', label: 'View', options: [['default', 'Loops'], ['string', 'Beads on a string']] },
    ],
    explore(c) { return { chromatin_web: c.web === '1' ? 1 : 0 }; },
  });
};
