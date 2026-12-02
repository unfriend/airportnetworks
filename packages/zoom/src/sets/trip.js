// The way back (chapter 12; src/SPEC.md; notes in sets/trip.md): from the gene to the machine, drawn in the cell's frame
// (the trip's L is the cell's, and the zoom draws the cell faintly behind it: ZB.trip.with). The message leaves the gene
// (anchor `gene`, where chromosome 18 lies in the nucleus set) coiled, unspools 5' end first through the cell's nuclear
// pore (`pore`), and runs to a ribosome (`ribosome`, the node) whose two parts close on it; the ribosome reads it, the
// message sliding through, while the chain grows out of it residue by residue (FACTS.atp5f1a_aa of them, its first
// FACTS.atp5f1a_mts the delivery tag, in their own colour); the ribosome lets go, the chain is carried to the
// mitochondrion's gates (`tom`: TOM in the outer skin, TIM in the inner), pulled through tag first, the tag cut off, and
// the rest folds into the empty alpha place in a machine's head (`machine`: where the mito set puts its synthase, so the
// zoom into the machine and back out through the mitochondrion meet). Everything moving here is drawn, not data, and
// drawn far larger than life (a ribosome is about 25 nm; here it is as wide as a mitochondrion), except the message's
// length, which is to scale with the cell. As the zoom goes on into the machine the drawing shrinks about it to true
// size (the machine's own drawing then matches the atp set's). Deterministic in trip_t (0..1, the journey; the story
// keys it) and the time. Draws: 4 (dots, lines, spheres, rings).
SETS.trip = function (K) {
  const { THREE, clamp, v3 } = K;
  const set = K.newSet('trip');
  const L = ZB.trip.L, ML = Math.pow(10, ZB.mito.L - L), NL = Math.pow(10, ZB.nucleus.L - L), UA = Math.pow(10, ZB.atp.L - L);
  const NAA = Math.round(ZF('atp5f1a_aa')), MTS = Math.round(ZF('atp5f1a_mts'));
  const EM = 20;   // the drawing's enlargement at rest (the machine: 20 times its true size)

  // ------------------------------------------------------------------ the places (the cell's, the nucleus's, the mito's) --
  // read from the sets when they are there (cell units); else the cell set's numbers (sets/cell.md)
  const anc = (k, n) => { const s = typeof GL !== 'undefined' && GL.sets ? GL.sets[k] : null; let p = s && s.anchors ? s.anchors[n] : null; if (typeof p === 'function') p = p(); return p ? p.slice() : null; };
  const PL = { done: false };
  function plan() {
    if (PL.done) return PL;
    const nucC = anc('cell', 'nucleus') || [-0.12, 0, -0.05], pore = anc('cell', 'pore') || [0.14, -0.091, 0.149];
    const rib = anc('cell', 'ribosome') || [0.324, -0.125, 0.29], tom = anc('cell', 'tom') || [0.481, -0.205, 0.411];
    const mitoC = anc('cell', 'mito') || [0.508, -0.219, 0.431];
    const chr = anc('nucleus', 'chr18');
    const nP = v3.norm(v3.sub(pore, nucC));
    // the gene: chromosome 18's place in the nucleus set (nucleus units), else inside the nucleus, off towards the pore
    const gene = chr ? v3.add(nucC, v3.mul(chr, NL)) : v3.add(nucC, v3.mul(v3.norm(v3.add(nP, [0, 0.5, -0.4])), 0.72 * NL));
    // the machine: the mito set's synthase (its anchor atp, mito units) in the cell's mitochondrion
    let ma = anc('mito', 'atp');
    if (!ma && typeof zMitoPlan === 'function') { try { ma = zMitoPlan(K).atp.slice(); } catch (e) { ma = null; } }
    const machine = v3.add(mitoC, v3.mul(ma || [0, 0.4, 0], ML));
    // the alpha place in its head (atp units): the atp set's lit alpha chain, else lbi's front alpha roughly
    const al = anc('atp', 'alpha') || [0.15, 0.3, 0.16];
    const nT = v3.norm(v3.sub(tom, mitoC));
    // the ribosome's two parts sit on the message's way, across it; the chain leaves the large part away from the nucleus
    const tR = v3.norm(v3.sub(v3.add(rib, v3.mul(nP, 0.02)), pore));
    let nR = v3.norm(v3.cross(tR, [0, 1, 0]));
    if (v3.dot(nR, v3.sub(tom, rib)) < 0) nR = v3.mul(nR, -1);
    Object.assign(PL, { nucC, pore, rib, tom, mitoC, gene, machine, al, nP, nT, tR, nR, tim: v3.sub(tom, v3.mul(nT, 0.011)),
      done: !!(GL && GL.sets && GL.sets.cell && GL.sets.nucleus && GL.sets.mito && GL.sets.atp) });
    // the message's way: from the gene inside the nucleus, out through the pore, through the ribosome and on a little
    const pts = [gene, v3.add(pore, v3.mul(nP, -0.035)), pore, v3.add(pore, v3.mul(nP, 0.05)), rib, v3.add(rib, v3.mul(tR, 0.14))];
    const cv = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), false, 'centripetal');
    const NW = 400, W = new Float32Array(3 * (NW + 1)), len = cv.getLength(), q = new THREE.Vector3();
    for (let i = 0; i <= NW; i++) { cv.getPointAt(i / NW, q); W[3 * i] = q.x; W[3 * i + 1] = q.y; W[3 * i + 2] = q.z; }
    // the arc length at which the way passes the pore and the ribosome
    const near = p => { let b = 0, bd = 9; for (let i = 0; i <= NW; i++) { const d = Math.hypot(W[3 * i] - p[0], W[3 * i + 1] - p[1], W[3 * i + 2] - p[2]); if (d < bd) { bd = d; b = i; } } return b / NW * len; };
    Object.assign(PL, { W, NW, wlen: len, qPore: near(pore), qRib: near(rib) });
    return PL;
  }

  // ------------------------------------------------------------------ what is drawn --
  // dots: the message's beads, the chain's residues, the gene's spot, the alpha place's glow; lines: the message and the
  // chain, bead to bead
  const NB = 150, MLEN = 0.17;              // the message: beads, drawn length (cell units; its true length is about 0.2)
  const SPM = MLEN / (NB - 1), SPC = 0.0011; // spacing of the message's beads, of the chain's residues as drawn
  const NP = NB + NAA + 2, NS = (NB - 1) + (NAA - 1);
  const pg = K.pointsGeo(NP), lg = K.linesGeo(NS);
  const PP = pg.attributes.position.array, PC = pg.attributes.aCol.array, PS = pg.attributes.aSize.array, PA = pg.attributes.aA.array;
  const LP = lg.attributes.position.array, LC = lg.attributes.aCol.array, LA = lg.attributes.aA.array;
  const cMsg = K.rgb('#ff6fa6'), cMsgU = K.rgb('#ffa3c4'), cChain = K.rgb(ZCOL.thread), cTag = K.rgb('#46d9ff'), cGene = K.rgb(ZCOL.node);
  // the message's beads: the coding part brighter (from the exon table's counts: where the recipe starts and ends)
  const mRNA = ZF('atp5f1a_mrna'), utr5 = (() => { const G = ATP5F1A_EXONS, e = G.exons[0]; return G.strand < 0 ? e[1] - G.cds[1] : G.cds[0] - e[0]; })();
  const f5 = utr5 / mRNA, f3 = (utr5 + ZF('atp5f1a_coding')) / mRNA;
  for (let j = 0; j < NB; j++) { const f = j / (NB - 1); PC.set(f >= f5 && f <= f3 ? cMsg : cMsgU, 3 * j); PS[j] = f >= f5 && f <= f3 ? 0.007 : 0.005; }
  for (let i = 0; i < NAA; i++) { PC.set(i < MTS ? cTag : cChain, 3 * (NB + i)); PS[NB + i] = 0.0032; }
  PC.set(cGene, 3 * (NP - 2)); PS[NP - 2] = 0.03;
  PC.set(K.rgb(ZCOL.node), 3 * (NP - 1)); PS[NP - 1] = 0.009;
  for (let j = 0; j < NB - 1; j++) { const c = PC.subarray(3 * j, 3 * j + 3); LC.set(c, 6 * j); LC.set(c, 6 * j + 3); }
  for (let i = 0; i < NAA - 1; i++) { const o = NB - 1 + i, c = i < MTS - 1 ? cTag : cChain; LC.set(c, 6 * o); LC.set(c, 6 * o + 3); }
  const uE = { value: 1 };
  const dots = new THREE.Points(pg, K.points(set, { uniforms: { uE }, head: 'uniform float uE;', vertex: 'gl_PointSize = pointPx(aSize * uE, mv);' }));
  const lines = new THREE.LineSegments(lg, K.lines(set));
  dots.frustumCulled = false; lines.frustumCulled = false; dots.renderOrder = 4; lines.renderOrder = 3;
  // spheres (instanced): the ribosome's two parts, the head's five other chains (the alpha place is the chain's), the
  // central stalk, the c-ring; rings (instanced): the nuclear pore, TOM, TIM
  const NSPH = 2 + 5 + 3 + 8;
  const sphMat = K.fade(set, new THREE.MeshStandardMaterial({ roughness: 0.6, metalness: 0 }), 1);
  const sph = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 2), sphMat, NSPH);
  const ringMat = K.fade(set, new THREE.MeshStandardMaterial({ roughness: 0.5, metalness: 0, emissive: 0x0b1a14 }), 1);
  const rings = new THREE.InstancedMesh(new THREE.TorusGeometry(1, 0.26, 8, 28), ringMat, 3);
  const col = new THREE.Color();
  const SC = ['#8b96b8', '#b6c0dc', '#e0a46a', '#a9b56c', '#e0a46a', '#a9b56c', '#a9b56c', '#7aa0c8', '#7aa0c8', '#7aa0c8'].concat(Array(8).fill('#6c8fb0'));
  SC.forEach((c, i) => sph.setColorAt(i, col.set(c)));
  ['#8fd3ff', '#9df0c8', '#63c9a0'].forEach((c, i) => rings.setColorAt(i, col.set(c)));
  sph.frustumCulled = false; rings.frustumCulled = false;
  // all of it in one group, which shrinks about the machine as the zoom goes into it
  const act = new THREE.Group();
  act.add(sph, rings, lines, dots);
  set.group.add(act);

  // ------------------------------------------------------------------ the journey, a function of trip_t --
  const m4 = new THREE.Matrix4(), qt = new THREE.Quaternion(), vS = new THREE.Vector3(), vP = new THREE.Vector3(), Z_ = new THREE.Vector3(0, 0, 1), vN = new THREE.Vector3();
  const setInst = (mesh, i, p, s, n) => {
    vP.set(p[0], p[1], p[2]); vS.set(s, s, s);
    if (n) qt.setFromUnitVectors(Z_, vN.set(n[0], n[1], n[2])); else qt.identity();
    mesh.setMatrixAt(i, m4.compose(vP, qt, vS));
  };
  const wayAt = (q, out, o) => {   // the message's way at arc length q (0..its length) into out at o
    const P = plan(), f = clamp(q / P.wlen, 0, 1) * P.NW, i = Math.min(P.NW - 1, Math.floor(f)), u = f - i, W = P.W;
    for (let c = 0; c < 3; c++) out[o + c] = W[3 * i + c] + (W[3 * i + 3 + c] - W[3 * i + c]) * u;
  };
  const tmp = [0, 0, 0], e2 = [0, 0, 0], e3 = [0, 0, 0], O = [0, 0, 0], E1 = [0, 0, 0], tagC = [0, 0, 0];
  const basis = (a) => {   // two unit vectors across a (into e2, e3)
    const r = Math.abs(a[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
    const c = v3.norm(v3.cross(a, r)), d = v3.cross(a, c);
    e2[0] = c[0]; e2[1] = c[1]; e2[2] = c[2]; e3[0] = d[0]; e3[1] = d[1]; e3[2] = d[2];
  };
  // the chain's drawn coil: arc s from the frame's origin along E1, coiled about it
  const RG = 0.008, WG = 2 * Math.PI / 0.055, AG = 0.14;
  const coilAt = (s, out, o) => {
    const c = Math.cos(WG * s), sn = Math.sin(WG * s);
    for (let k = 0; k < 3; k++) out[o + k] = O[k] + E1[k] * AG * s + RG * (e2[k] * c + e3[k] * sn);
  };
  const Lc = (NAA - 1) * SPC;
  // the machine's parts (atp units: lbi's head at y 0.27, the membrane's middle at y -0.377), drawn EM times larger
  const HEAD = [0, 0.27, 0];
  function update(S, t) {
    const P = plan(), T = clamp(+S.trip_t || 0, 0, 1), x = (isFinite(S.zoom) ? S.zoom : L) - L;
    // going on into the machine, the drawing shrinks about it to true size
    const intoM = ZOOM.now.by.atp && ZOOM.now.by.atp.on && x < 0 ? K.prog(-x, 0.05, 0.9) : 0;
    const e = Math.pow(1 / EM, intoM);
    act.scale.setScalar(e); act.position.set(P.machine[0] * (1 - e), P.machine[1] * (1 - e), P.machine[2] * (1 - e));
    uE.value = e;
    // ---- the message: bead j at q = Qm - j SPM on the way (q < 0: still coiled at the gene)
    const nMade = NAA * K.prog(T, 0.37, 0.63);
    const Qread = P.qRib + f5 * MLEN + (f3 - f5) * MLEN * nMade / NAA;
    const Qm = T < 0.3 ? P.qRib * K.prog(T, 0.05, 0.3) : T < 0.37 ? P.qRib + f5 * MLEN * K.prog(T, 0.3, 0.37) : Qread;
    const mA = 1 - K.prog(T, 0.66, 0.74);
    for (let j = 0; j < NB; j++) {
      const q = Qm - j * SPM;
      if (q >= 0) wayAt(q, PP, 3 * j);
      else {   // coiled at the gene (a small helix, as the gene set's message, much smaller here)
        const s = -q, a = s / 0.03 * 2 * Math.PI;
        PP[3 * j] = P.gene[0] + 0.012 * Math.cos(a); PP[3 * j + 1] = P.gene[1] + 0.06 * s - 0.004; PP[3 * j + 2] = P.gene[2] + 0.012 * Math.sin(a);
      }
      // a slight wobble across the way (deterministic in its bead and the time)
      const w = 0.0025 * Math.sin(j * 0.9 + t * 1.3);
      PP[3 * j] += w * P.nR[0]; PP[3 * j + 1] += w * 0.7; PP[3 * j + 2] += w * P.nR[2];
      PA[j] = mA;
    }
    for (let j = 0; j < NB - 1; j++) { LP.set(PP.subarray(3 * j, 3 * j + 6), 6 * j); LA[2 * j] = LA[2 * j + 1] = 0.75 * mA; }
    // ---- the ribosome: its two parts close on the message (T 0.3 to 0.36), let go (0.64 to 0.7)
    const rk = K.prog(T, 0.3, 0.36) * (1 - K.prog(T, 0.64, 0.7)), sep = 1 + 1.5 * K.prog(T, 0.62, 0.7);
    const RL = 0.03 * rk, RSm = 0.021 * rk;
    for (let k = 0; k < 3; k++) { tmp[k] = P.rib[k] + P.nR[k] * (RL * 0.78) * sep; }
    setInst(sph, 0, tmp, Math.max(RL, 1e-6));
    for (let k = 0; k < 3; k++) { tmp[k] = P.rib[k] - P.nR[k] * (RSm * 0.72) * sep; }
    setInst(sph, 1, tmp, Math.max(RSm, 1e-6));
    // ---- the chain
    const exit = [P.rib[0] + P.nR[0] * 0.058, P.rib[1] + P.nR[1] * 0.058, P.rib[2] + P.nR[2] * 0.058];
    const carry = K.prog(T, 0.64, 0.8), ig = NAA * K.prog(T, 0.8, 0.9), fold = K.prog(T, 0.9, 0.99);
    // its frame: at the ribosome's exit, pointing away; carried to the gates, pointing at them (the tag ends there)
    const toTom = [P.tom[0] + P.nT[0] * Lc * AG, P.tom[1] + P.nT[1] * Lc * AG, P.tom[2] + P.nT[2] * Lc * AG];
    let e1 = v3.lerp(P.nR, v3.mul(P.nT, -1), carry);
    if (v3.len(e1) < 0.2) e1 = v3.add(e1, [0, 0.3, 0]);
    e1 = v3.norm(e1);
    const cA = K.smooth(carry);
    if (T < 0.64) { for (let k = 0; k < 3; k++) { O[k] = exit[k]; E1[k] = P.nR[k]; } basis(E1); }
    else {
      for (let k = 0; k < 3; k++) E1[k] = e1[k];
      basis(E1);
      // (the coil's far end lands on TOM itself)
      const c = Math.cos(WG * Lc), sn = Math.sin(WG * Lc);
      for (let k = 0; k < 3; k++) O[k] = exit[k] + (toTom[k] - exit[k]) * cA - cA * RG * (e2[k] * c + e3[k] * sn);
    }
    // inside: through TOM and TIM, then gathered in a small coil towards the machine
    const slot = [P.machine[0] + P.al[0] * UA * EM, P.machine[1] + P.al[1] * UA * EM, P.machine[2] + P.al[2] * UA * EM];
    const inAx = v3.norm(v3.sub(slot, P.tim)), gate = v3.dist(P.tom, P.tim);
    const nIn = Math.abs(inAx[1]) < 0.9 ? v3.norm(v3.cross(inAx, [0, 1, 0])) : [1, 0, 0], bIn = v3.cross(inAx, nIn);
    const tagCut = T > 0.86, tagGo = K.prog(T, 0.86, 0.94);
    const ballR = 0.17 * UA * EM, n0 = Math.max(1, NAA - MTS);
    const made = T < 0.64 ? nMade : NAA;
    tagC[0] = tagC[1] = tagC[2] = 0;
    for (let i = 0; i < NAA; i++) {
      const o = 3 * (NB + i);
      let a = 1;
      if (i >= made) { a = 0; PP[o] = exit[0]; PP[o + 1] = exit[1]; PP[o + 2] = exit[2]; }
      else if (T < 0.64) {   // growing out of the ribosome: the newest at the exit
        coilAt((made - 1 - i) * SPC, PP, o);
      } else if (i >= ig) coilAt((NAA - 1 - i + ig) * SPC, PP, o);   // outside, sliding towards the gates
      else {   // inside: d along TOM to TIM, then the coil
        const d = (ig - i) * SPC;
        const di = i < MTS && tagCut ? (NAA * K.prog(0.86, 0.8, 0.9) - i) * SPC : d;   // the tag stays where it was cut
        if (di <= gate) for (let k = 0; k < 3; k++) PP[o + k] = P.tom[k] - P.nT[k] * di;
        else {
          const s = di - gate, c = Math.cos(WG * s), sn = Math.sin(WG * s), r = RG * 0.8 * K.smooth(s / 0.02);
          for (let k = 0; k < 3; k++) PP[o + k] = P.tim[k] + inAx[k] * 0.06 * s + r * (nIn[k] * c + bIn[k] * sn);
        }
        if (i < MTS && tagCut) {   // the tag, cut off: it drifts away and fades
          for (let k = 0; k < 3; k++) PP[o + k] += (bIn[k] * 0.025 - inAx[k] * 0.01) * tagGo;
          a = 1 - tagGo;
        }
      }
      // folding: the mature chain gathers into a ball in the alpha place
      if (i >= MTS && fold > 0) {
        const f = (i - MTS + 0.5) / n0, z = 1 - 2 * f, rr = Math.sqrt(Math.max(0, 1 - z * z)), ph = (i - MTS) * 2.39996, rb = ballR * Math.cbrt(f * 0.85 + 0.15);
        const bx = slot[0] + rb * rr * Math.cos(ph), by = slot[1] + rb * z, bz = slot[2] + rb * rr * Math.sin(ph);
        const g = K.smooth(clamp(fold * 1.3 - 0.3 * (1 - f), 0, 1));
        PP[o] += (bx - PP[o]) * g; PP[o + 1] += (by - PP[o + 1]) * g; PP[o + 2] += (bz - PP[o + 2]) * g;
      }
      if (i < MTS) for (let k = 0; k < 3; k++) tagC[k] += PP[o + k] / MTS;
      PA[NB + i] = a;
    }
    for (let i = 0; i < NAA - 1; i++) {
      const o = NB - 1 + i;
      LP.set(PP.subarray(3 * (NB + i), 3 * (NB + i) + 6), 6 * o);
      const a = Math.min(PA[NB + i], PA[NB + i + 1]) * (i === MTS - 1 && tagCut ? 0 : 1);
      LA[2 * o] = LA[2 * o + 1] = 0.7 * a;
    }
    // ---- the gene's spot, the alpha place's glow
    PP.set(P.gene, 3 * (NP - 2)); PA[NP - 2] = 0.9 * (1 - K.prog(T, 0.1, 0.25));
    PP.set(slot, 3 * (NP - 1)); PA[NP - 1] = K.prog(T, 0.85, 0.92) * (1 - 0.6 * fold);
    // ---- the gates and the pore (rings across their skins), the machine (its head's five other chains, the stalk, the c-ring)
    const gk = K.prog(T, 0.05, 0.12), tk = K.prog(T, 0.62, 0.72), mk = K.prog(T, 0.7, 0.8);
    setInst(rings, 0, P.pore, Math.max(1e-6, 0.022 * gk), P.nP);
    setInst(rings, 1, P.tom, Math.max(1e-6, 0.011 * tk), P.nT);
    setInst(rings, 2, P.tim, Math.max(1e-6, 0.008 * tk), P.nT);
    const ms = UA * EM * mk, hc = [P.machine[0] + HEAD[0] * UA * EM, P.machine[1] + HEAD[1] * UA * EM, P.machine[2] + HEAD[2] * UA * EM];
    const a0 = Math.atan2(P.al[2] - HEAD[2], P.al[0] - HEAD[0]), rH = Math.hypot(P.al[0] - HEAD[0], P.al[2] - HEAD[2]) || 0.2;
    for (let k = 1; k < 6; k++) {
      const a = a0 + k * Math.PI / 3;
      tmp[0] = hc[0] + rH * UA * EM * Math.cos(a); tmp[1] = P.machine[1] + P.al[1] * UA * EM; tmp[2] = hc[2] + rH * UA * EM * Math.sin(a);
      setInst(sph, 1 + k, tmp, Math.max(1e-6, 0.15 * ms));
    }
    for (let k = 0; k < 3; k++) { tmp[0] = P.machine[0]; tmp[1] = P.machine[1] + (0.12 - 0.17 * k) * UA * EM; tmp[2] = P.machine[2]; setInst(sph, 7 + k, tmp, Math.max(1e-6, 0.06 * ms)); }
    for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4;
      tmp[0] = P.machine[0] + 0.2 * UA * EM * Math.cos(a); tmp[1] = P.machine[1] - 0.377 * UA * EM; tmp[2] = P.machine[2] + 0.2 * UA * EM * Math.sin(a);
      setInst(sph, 10 + k, tmp, Math.max(1e-6, 0.065 * ms));
    }
    sph.instanceMatrix.needsUpdate = true; rings.instanceMatrix.needsUpdate = true;
    sph.visible = rk > 0.001 || mk > 0.001; rings.visible = gk > 0.001;
    K.upload(pg.attributes.position, NP); K.upload(pg.attributes.aA, NP);
    K.upload(lg.attributes.position, 2 * NS); K.upload(lg.attributes.aA, 2 * NS);
  }

  // ------------------------------------------------------------------ anchors, labels --
  const A_ = {
    gene: () => plan().gene, pore: () => plan().pore, ribosome: () => plan().rib, tom: () => plan().tom, machine: () => plan().machine,
    tag: () => tagC, note: () => { const P = plan(); return v3.add(P.rib, [0, 0.09, 0]); },
  };
  const zOf = S => (isFinite(S.zoom) ? S.zoom : L);
  const rest = (S, a, b) => 1 - K.prog(Math.abs(zOf(S) - L), a, b);
  const win = (S, a, b, c, d) => { const T = clamp(+S.trip_t || 0, 0, 1); return K.prog(T, a, b) * (1 - K.prog(T, c, d)); };
  const mts = FACTS.atp5f1a_mts ? FACTS.atp5f1a_mts.text : '', aa = FACTS.atp5f1a_aa ? FACTS.atp5f1a_aa.text : '';
  return Object.assign(set, {
    params: { trip_a: 1, trip_in: 1, trip_out: 0, trip_t: 0 },
    update,
    anchors: A_,
    labels: [
      { text: ['The gene', ' · ATP5F1A on chromosome 18, copied'], at: 'gene', cls: 'amb', alpha: S => rest(S, 0.2, 0.45) * win(S, -1, 0, 0.1, 0.2) },
      { text: ['A nuclear pore', ' · the message leaves the nucleus'], at: 'pore', cls: 'cyn', alpha: S => rest(S, 0.2, 0.45) * win(S, 0.06, 0.12, 0.3, 0.36) },
      { text: ['A ribosome', ` · reads the message, builds the chain: ${aa}`], at: 'ribosome', cls: 'amb', alpha: S => rest(S, 0.2, 0.45) * win(S, 0.3, 0.36, 0.64, 0.7) },
      { text: ['TOM · TIM', ' · the gates in the two skins'], at: 'tom', cls: 'grn', alpha: S => rest(S, 0.2, 0.45) * win(S, 0.7, 0.76, 0.86, 0.9) },
      { text: ['The delivery tag', ` · ${mts} links, cut off inside`], at: 'tag', cls: 'cyn', alpha: S => rest(S, 0.2, 0.45) * win(S, 0.84, 0.87, 0.93, 0.96), minor: true },
      { text: ['Into the machine', ' · folded, one alpha chain of its head'], at: 'machine', cls: 'amb', alpha: S => rest(S, 0.15, 0.35) * win(S, 0.92, 0.96, 2, 3) },
      { text: ['Drawn, not to scale', ' · the ribosome, chain and gates far larger than life'], at: 'note', cls: '', alpha: S => rest(S, 0.15, 0.35) * win(S, 0.25, 0.32, 0.9, 0.95), minor: true },
    ],
    cam: (() => {   // at rest: the way across the cell (the anchors are the cell's, so the views come from its numbers)
      const P = plan(), c = v3.lerp(P.pore, P.tom, 0.5);
      return { default: [20, 12, 3.6, 0, 0, 0], way: [35, 18, 1.3, ...c], ribosome: [35, 16, 0.6, ...P.rib], import: [30, 16, 0.45, ...P.tom] };
    })(),
    controls: [
      { key: 'stage', label: 'Stage', options: [['play', 'Play'], ['0.15', 'The pore'], ['0.5', 'The ribosome'], ['0.85', 'The gates'], ['1', 'The machine']] },
      { key: 'view', label: 'View', options: [['way', 'The way'], ['default', 'The cell']] },
    ],
    explore(c) {
      const st = c.stage || 'play';
      return { trip_t: st === 'play' ? Math.min(1, (c.t % 30) / 26) : parseFloat(st) };
    },
  });
};
