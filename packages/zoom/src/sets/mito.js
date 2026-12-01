// A mitochondrion (chapter 7, and the way back through it; src/SPEC.md; notes in sets/mito.md): one piece of the
// mitochondrial web, cut open lengthwise on the side facing you. Two skins (the outer membrane and the inner boundary
// membrane), the inner one folded into lamellar cristae (plates across the tube, each a flat sac with a rounded free
// edge: one merged, opaque mesh with the skins and the stubs where it joins its neighbours); ATP synthase in rows of
// dimers along those free edges, the ridges, heads facing the matrix (dots, a stalk each); the other respiratory
// complexes as plainer dots on the flat faces; TOM and TIM, the import gates, as pairs across the two skins; a few rings
// of its own DNA in the matrix, one with MT-ATP8 and MT-ATP6 marked; and the web it belongs to, drawn (dashed: not data).
// Everything here is drawn, not data: the shapes follow textbook electron tomography, the counts are a sketch. The
// thread's node is one synthase on a ridge (anchor atp); its size and its place on the membrane follow the machine's
// stop (ZB.atp.L), so the hand-over meets. Params besides the zoom's: mito_cut (the cut-away, 0..1), mito_web (the
// branching web, 0..1). Draws: 4 (the skins and cristae, the dots, the lines, the web).

// MT-ATP8 and MT-ATP6 on the mitochondrial genome: positions on the revised Cambridge Reference Sequence (NC_012920.1,
// GenBank annotation), only to place the two marks on the drawn ring (the ring's length is FACTS.mtdna_bp)
const MT_GENES = [['MT-ATP8', 8366, 8572], ['MT-ATP6', 8527, 9207]];
// the colour of what the mitochondrion's own DNA makes (its rings here; subunit a in the machine, sets/atp.js)
const ZMT_COL = '#c77dff';

// The plan (shared with sets/atp.js, which needs the way from the machine to the DNA ring): the tube's frame, the plates,
// the rings and the anchors, in mito units (radius 1 = ZF('size_mito') / 2). Its long axis is the cell's mitochondrion's
// (the cell set's pick: ppicell's CELL.mitos nearest its mito anchor; sets/cell.md), laid level, so it grows out of the
// same shape; on its own (the harness) a fixed one.
const ZMITO = { plan: null };
function zMitoPlan(K) {
  if (ZMITO.plan) return ZMITO.plan;
  const { v3 } = K;
  let ax = null;
  try {
    const src = typeof ZC_PRE !== 'undefined' && ZC_PRE.src, ms = src && src.CELL && src.CELL.mitos;
    if (ms && ms.length) {
      const ca = typeof GL !== 'undefined' && GL.sets && GL.sets.cell && GL.sets.cell.anchors ? GL.sets.cell.anchors.mito : null;
      const want = (typeof ca === 'function' ? ca() : ca) || [0.55, -0.2, 0.3];
      ax = ms.reduce((b, m) => (v3.dist(m.c, want) < v3.dist(b.c, want) ? m : b), ms[0]).axis;
    }
  } catch (e) { ax = null; }
  let A = ax ? [ax[0], 0, ax[2]] : null;
  if (!A || Math.hypot(A[0], A[2]) < 0.3) A = [0.94, 0, -0.34];
  A = v3.norm(A);
  const UP = [0, 1, 0], V = v3.cross(A, UP);   // the long axis, up, across (all level but up)
  const W3 = (u, v, h) => [u * A[0] + v * V[0], u * A[1] + v * V[1] + h, u * A[2] + v * V[2]];
  // the tube (drawn): outer radius, half length, the end's fullness, the gap between the two skins
  const R0 = 0.5, HL = 1.18, PW = 4, GAP = 0.04;
  const prof = (u, r, hl) => r * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u) / hl, PW)), 1 / PW);
  const rO = u => prof(u, R0, HL), rI = u => prof(u, R0 - GAP, HL - GAP);
  // the cristae: plates across the tube (SP apart, 2 W thick), each attached to the inner skin round most of its rim and
  // free along one or two straight edges (a direction th in the cross-section, degrees from up, and how far past the
  // middle the plate reaches, as a share of its radius); plate NODE is the thread's, its free edge level at the top
  const SP = 0.165, W = 0.024, NODE = 5;
  const TH = [0, 180, 20, 95, 180, 0, 160, 0, -85, 185, 10], EE = [0.25, 0.2, 0.3, 0.15, 0.3, 0.2, 0.22, 0.28, 0.2, 0.25, 0.3];
  const TWO = { 1: [75, 0.3], 4: [-70, 0.32], 8: [80, 0.3] };
  const D2R = Math.PI / 180;
  const plates = TH.map((th, i) => {
    const u = (i - (TH.length - 1) / 2) * SP, R = Math.min(rI(u - W), rI(u + W)) - 0.003;
    const cut = [[Math.sin(th * D2R), Math.cos(th * D2R), EE[i] * R]];   // [v, h of the edge's outward normal, its offset]
    if (TWO[i]) { const t2 = th + TWO[i][0]; cut.push([Math.sin(t2 * D2R), Math.cos(t2 * D2R), TWO[i][1] * R]); }
    return { i, u, R, cut };
  });
  // the machine's size here and how high its middle stands off the membrane (lbi's atp.js: its membrane's mid-plane at
  // y = -0.377 of its set, the head's centre at +0.27)
  const rM = Math.pow(10, ZB.atp.L - ZB.mito.L), OFF = 0.377 * rM, HEAD = 0.65 * rM;
  // the node: one of a dimer on plate NODE's ridge, in the middle of the edge (on the cut's line, so it always shows)
  const pn = plates[NODE], ph = 30 * D2R, e0 = pn.cut[0][2];
  const nd = [Math.sin(ph), Math.cos(ph)];                                     // [along the axis, up]: its outward normal
  const nm = [pn.u + W * nd[0], e0 + W * nd[1]];                               // its foot on the membrane
  const atp = W3(nm[0] + OFF * nd[0], 0, nm[1] + OFF * nd[1]);
  // the rings of its own DNA, in the matrix between plates (gap g: between plates g and g + 1), level with the plates
  const rings = [[3, 0, 0.15, 0.065, 0.12], [1, 0.12, -0.12, 0.05, -0.2], [6, -0.14, -0.05, 0.05, 0.25], [8, 0.1, 0.16, 0.048, 0.15]]
    .map(([g, v, h, r, tilt]) => ({ c: W3(plates[g].u + SP / 2, v, h), r, tilt }));
  // an import site (TOM over TIM) on the top, on the cut's line
  const tomU = -0.5, tom = W3(tomU, 0, rO(tomU) + 0.004);
  ZMITO.plan = { A, V, UP, W3, R0, HL, GAP, rO, rI, SP, W, NODE, plates, rM, OFF, HEAD, nd, nm, atp, rings, tom, mtdna: rings[0].c };
  return ZMITO.plan;
}

SETS.mito = function (K) {
  const { THREE, v3, clamp } = K;
  const set = K.newSet('mito');
  const L = ZB.mito.L, P = zMitoPlan(K), { A, V, UP, W3, W, plates, rO, rI } = P;
  const rr = K.rng(1707), D2R = Math.PI / 180;
  const fmt = n => Math.round(n).toLocaleString('en-GB');

  // ------------------------------------------------------------------ the cut (always on the side facing you) --
  // every surface, dot and line of the mitochondrion is dropped where dot(p, uCutN) > uCutO; uCutN is level, across the
  // long axis, towards the view (ZOOM.az); looking along the axis, or from far, there is no cut (uCutO large)
  const CUT = { uCutN: { value: new THREE.Vector3(0, 0, 1) }, uCutO: { value: 9 } };

  // ------------------------------------------------------------------ the skins, the cristae, the stubs: one mesh --
  const pos = [], nor = [], col = [], idx = [];
  const C_OUT = K.rgb('#c46c55'), C_IN = K.rgb('#e39b7c'), C_CR = K.rgb('#efb593');
  const vert = (p, n, c) => { pos.push(p[0], p[1], p[2]); nor.push(n[0], n[1], n[2]); col.push(c[0], c[1], c[2]); return pos.length / 3 - 1; };
  // a grid of vertices (rows x cols, f(i, j) gives [p, n]) as quads
  const grid = (rows, cols, f, c, wrap) => {
    const b = pos.length / 3;
    for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) { const [p, n] = f(i, j); vert(p, n, c); }
    for (let i = 0; i + 1 < rows; i++) for (let j = 0; j < (wrap ? cols : cols - 1); j++) {
      const a = b + i * cols + j, d = b + i * cols + (j + 1) % cols, e = a + cols, g = d + cols;
      idx.push(a, e, d, d, e, g);
    }
  };
  // the two skins: a tube with full, rounded ends, turned about the long axis
  const NU = 52, NA = 44;
  const skin = (r, hl, c) => grid(NU, NA, (i, j) => {
    const s = -1 + 2 * i / (NU - 1), u = hl * Math.sin(s * Math.PI / 2), ps = j / NA * 2 * Math.PI;
    const ro = r(u), du = 0.002, dr = (r(Math.min(hl, u + du)) - r(Math.max(-hl, u - du))) / (2 * du);
    const rad = [Math.cos(ps), Math.sin(ps)], q = W3(u, ro * rad[1], ro * rad[0]);
    // normal: radial, tipped by the slope (at the very ends, along the axis)
    let n = Math.abs(ro) < 1e-4 ? v3.mul(A, Math.sign(u)) : v3.norm(v3.sub(W3(0, rad[1], rad[0]), v3.mul(A, isFinite(dr) ? dr : 0)));
    return [q, n];
  }, c, true);
  skin(rO, P.HL, C_OUT);
  skin(rI, P.HL - P.GAP, C_IN);
  // the plates: a convex outline in the cross-section (the inner skin's circle cut by the free edges), two flat faces
  // and a half-round rim along each free edge
  const clip = (poly, [nv, nh, e]) => {
    const out = [], dd = q => q[0] * nv + q[1] * nh - e;
    for (let k = 0; k < poly.length; k++) {
      const a = poly[k], b = poly[(k + 1) % poly.length], da = dd(a), db = dd(b);
      if (da <= 0) out.push(a);
      if ((da <= 0) !== (db <= 0)) { const t = da / (da - db); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, 1]); }
    }
    return out;
  };
  const ridges = [];   // each free edge: { pl, a, b (cross-section points [v, h]), n ([v, h] outward) }
  for (const pl of plates) {
    let poly = [];
    for (let k = 0; k < 60; k++) { const a = k / 60 * 2 * Math.PI; poly.push([pl.R * Math.sin(a), pl.R * Math.cos(a)]); }
    for (const c of pl.cut) poly = clip(poly, c);
    pl.poly = poly;
    let cv = 0, ch = 0;
    for (const q of poly) { cv += q[0] / poly.length; ch += q[1] / poly.length; }
    for (const s of [1, -1]) {   // the two faces
      const n = v3.mul(A, s), b = pos.length / 3;
      vert(W3(pl.u + s * W, cv, ch), n, C_CR);
      for (const q of poly) vert(W3(pl.u + s * W, q[0], q[1]), n, C_CR);
      for (let k = 0; k < poly.length; k++) idx.push(b, b + 1 + k, b + 1 + (k + 1) % poly.length);
    }
    for (const c of pl.cut) {
      // the edge on this cut: the two outline points that lie on it
      const on = poly.filter(q => Math.abs(q[0] * c[0] + q[1] * c[1] - c[2]) < 1e-6);
      if (on.length < 2) continue;
      const a = on[0], b = on[on.length - 1], len = Math.hypot(b[0] - a[0], b[1] - a[1]), ns = Math.max(2, Math.ceil(len / 0.03));
      ridges.push({ pl, a, b, n: [c[0], c[1]], len });
      grid(ns + 1, 9, (i, j) => {
        const t = i / ns, f = (j / 8 - 0.5) * Math.PI, q = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
        const nn = v3.add(v3.mul(A, Math.sin(f)), [V[0] * c[0] * Math.cos(f), c[1] * Math.cos(f), V[2] * c[0] * Math.cos(f)]);
        return [W3(pl.u + W * Math.sin(f), q[0] + W * Math.cos(f) * c[0], q[1] + W * Math.cos(f) * c[1]), nn];
      }, C_CR, false);
    }
  }
  // the stubs where it joins its neighbours (two skins each, open at the far end): out of the far end two branches, out
  // of the near end one
  const STUB = [[1, 38, 6], [1, -34, -10], [-1, 8, -6]].map(([sg, yaw, tilt]) => {
    const a = yaw * D2R, t = tilt * D2R, h = v3.mul(A, sg);
    const d = v3.norm(v3.add(v3.add(v3.mul(h, Math.cos(a) * Math.cos(t)), v3.mul(V, Math.sin(a) * Math.cos(t))), [0, Math.sin(t), 0]));
    const p0 = v3.mul(h, P.HL - 0.24), p1 = v3.add(p0, v3.mul(d, 1.45 - (P.HL - 0.24)));
    return { d, p0, p1 };
  });
  for (const s of STUB) {
    const e1 = v3.norm(v3.cross(s.d, Math.abs(s.d[1]) < 0.9 ? UP : A)), e2 = v3.cross(s.d, e1), len = v3.dist(s.p0, s.p1);
    for (const [r, c] of [[0.3, C_OUT], [0.3 - P.GAP, C_IN]]) {
      grid(8, 24, (i, j) => {
        const ps = j / 24 * 2 * Math.PI, rad = v3.add(v3.mul(e1, Math.cos(ps)), v3.mul(e2, Math.sin(ps)));
        return [v3.add(v3.add(s.p0, v3.mul(s.d, len * i / 7)), v3.mul(rad, r)), rad];
      }, c, true);
    }
  }
  // every triangle wound to face the way its normals point (so a lit inside, seen through the cut, is lit)
  for (let k = 0; k < idx.length; k += 3) {
    const a = 3 * idx[k], b = 3 * idx[k + 1], c = 3 * idx[k + 2];
    const ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2], wx = pos[c] - pos[a], wy = pos[c + 1] - pos[a + 1], wz = pos[c + 2] - pos[a + 2];
    const nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx;
    if (nx * (nor[a] + nor[b] + nor[c]) + ny * (nor[a + 1] + nor[b + 1] + nor[c + 1]) + nz * (nor[a + 2] + nor[b + 2] + nor[c + 2]) < 0) { const t = idx[k + 1]; idx[k + 1] = idx[k + 2]; idx[k + 2] = t; }
  }
  const mg = new THREE.BufferGeometry();
  mg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3));
  mg.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(nor), 3));
  mg.setAttribute('color', new THREE.BufferAttribute(new Float32Array(col), 3));
  mg.setIndex(new THREE.BufferAttribute(new Uint32Array(idx), 1));
  const memMat = K.fade(set, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.72, metalness: 0, side: THREE.DoubleSide }), 1);
  memMat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, CUT);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vLoc;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvLoc = position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uCutN; uniform float uCutO; varying vec3 vLoc;')
      .replace('#include <clipping_planes_fragment>', 'if (dot(vLoc, uCutN) > uCutO) discard;\n#include <clipping_planes_fragment>');
  };
  const mem = new THREE.Mesh(mg, memMat);
  mem.frustumCulled = false;
  set.group.add(mem);
  const nTris = idx.length / 3;

  // ------------------------------------------------------------------ the dots and the lines --
  // groups (aG): dots 0 synthases, 1 other complexes, 2 TOM and TIM, 3 the node, 4 the DNA's beads, 5 the web's
  // branch points, 6 the two genes; lines 0 stalks, 1 TOM to TIM, 2 the node's stalk, 3 the DNA, 4 the genes. Groups from
  // 3 on (dots) and 2 on (lines) are never cut away. Each group has its own strength (uG, uLG).
  const D = [], LN = [];   // [p, colour, size, group], [p, q, colour, alpha, group]
  const dot = (p, c, s, g) => D.push([p, c, s, g]);
  const seg = (p, q, c, a, g) => LN.push([p, q, c, a, g]);
  const cSyn = K.rgb('#6ee8d8'), cStalk = K.rgb('#9fe0d4'), cCx = K.rgb('#8494c8'), cTom = K.rgb('#9df0c8'), cTim = K.rgb('#63c9a0');
  const cMt = K.rgb(ZMT_COL), cGene = K.rgb('#f4d2ff'), cNode = K.rgb(ZCOL.node), cWeb = K.rgb(ZCOL.illustrative);
  // ATP synthase: dimers along every ridge, the two of a pair leaning apart over it (heads into the matrix)
  const PITCH = 0.034, LEAN = 30 * D2R;
  let nSyn = 0;
  const synth = (pl, q, n, f, node) => {
    const d2 = [Math.sin(f), Math.cos(f)];                                  // [along the axis, along n]
    const foot = W3(pl.u + W * d2[0], q[0] + W * d2[1] * n[0], q[1] + W * d2[1] * n[1]);
    const dir = v3.add(v3.mul(A, d2[0]), [V[0] * d2[1] * n[0], d2[1] * n[1], V[2] * d2[1] * n[0]]);
    const head = v3.add(foot, v3.mul(dir, P.HEAD));
    seg(foot, head, node ? cNode : cStalk, node ? 0.9 : 0.55, node ? 2 : 0);
    dot(head, node ? cNode : cSyn, node ? 0.036 : 0.022, node ? 3 : 0);
    nSyn++;
  };
  // the node's ridge: the first free edge of plate NODE (level, at the top); its row is laid from the edge's middle
  // (v = 0, on the cut's line), the node the first of the pair there
  const nodeR = ridges.find(r => r.pl.i === P.NODE);
  for (const r of ridges) {
    const t0 = r === nodeR ? -r.a[0] / (r.b[0] - r.a[0]) : 0.5, dt = PITCH / r.len, m = 0.012 / r.len;
    for (let k = -Math.ceil(t0 / dt); t0 + k * dt <= 1 - m; k++) {
      const t = t0 + k * dt;
      if (t < m) continue;
      const q = [r.a[0] + (r.b[0] - r.a[0]) * t, r.a[1] + (r.b[1] - r.a[1]) * t], node = r === nodeR && k === 0;
      synth(r.pl, q, r.n, LEAN, node); synth(r.pl, q, r.n, -LEAN, false);
    }
  }
  // the other complexes of the chain (I to IV): plainer dots on the plates' flat faces, kept off the ridges
  let nCx = 0;
  for (const pl of plates) {
    const inside = q => pl.cut.every(c => q[0] * c[0] + q[1] * c[1] < c[2] - 0.035) && Math.hypot(q[0], q[1]) < pl.R - 0.01;
    for (let k = 0; k < 150; k++) {
      const q = [(rr() * 2 - 1) * pl.R, (rr() * 2 - 1) * pl.R];
      if (!inside(q)) continue;
      const s = rr() < 0.5 ? 1 : -1;
      dot(W3(pl.u + s * (W + 0.007), q[0], q[1]), cCx, 0.011, 1); nCx++;
    }
  }
  // TOM over TIM: pairs across the two skins (the first on the top, on the cut's line: the anchor tom)
  const tomAt = [[-0.5, 0]];
  for (let k = 0; k < 22; k++) tomAt.push([(rr() * 2 - 1) * 0.95, rr() * 2 * Math.PI]);
  tomAt.forEach(([u, ps], k) => {
    const rad = [Math.sin(ps), Math.cos(ps)], po = W3(u, (rO(u) + 0.004) * rad[0], (rO(u) + 0.004) * rad[1]), pi = W3(u, (rI(u) - 0.004) * rad[0], (rI(u) - 0.004) * rad[1]);
    dot(po, cTom, k ? 0.018 : 0.026, k ? 2 : 3); dot(pi, cTim, k ? 0.014 : 0.02, k ? 2 : 3); seg(po, pi, cTom, 0.7, k ? 1 : 2);
  });
  // the DNA rings: loose, twisted loops (beads and a line), the first one's genes marked (from MT_GENES and FACTS)
  const LEN = ZF('mtdna_bp'), NR = 150;
  P.rings.forEach((rg, ri) => {
    const ax = v3.norm(v3.add(A, v3.mul(V, Math.tan(rg.tilt)))), e1 = v3.norm(v3.cross(ax, UP)), e2 = v3.cross(e1, ax);   // (e2: up)
    const at = th => {   // th: 0 at the top of the ring (position 1), round the way the numbering runs
      const w = rg.r * (1 + 0.1 * Math.sin(11 * th + ri)), z = 0.006 * Math.cos(11 * th + ri);
      return v3.add(v3.add(rg.c, v3.add(v3.mul(e2, w * Math.cos(th)), v3.mul(e1, w * Math.sin(th)))), v3.mul(ax, z));
    };
    rg.at = at;
    for (let k = 0; k < NR; k++) {
      const a = at(k / NR * 2 * Math.PI), b = at((k + 1) / NR * 2 * Math.PI);
      seg(a, b, cMt, 0.9, 3);
      if (k % 2 === 0) dot(a, cMt, 0.009, 4);
    }
    if (ri) return;
    for (const [, s, e] of MT_GENES) {
      const t0 = (s - 1) / LEN * 2 * Math.PI, t1 = e / LEN * 2 * Math.PI, n = 6;
      for (let k = 0; k < n; k++) seg(at(t0 + (t1 - t0) * k / n), at(t0 + (t1 - t0) * (k + 1) / n), cGene, 1, 4);
      dot(at((t0 + t1) / 2), cGene, 0.016, 6);
    }
  });
  const gm = (MT_GENES[0][1] + MT_GENES[1][2]) / 2 / LEN * 2 * Math.PI, ring0 = P.rings[0];
  const genesAt = v3.add(ring0.c, v3.mul(v3.sub(ring0.at(gm), ring0.c), 1.35));
  // the web it belongs to: from each stub's end, branches and branches of them (drawn, not data), two of them joined
  const WL = [], tips = [];
  const turn = (d, ang, axis) => { const c = Math.cos(ang), s = Math.sin(ang), k = v3.norm(axis); return v3.add(v3.add(v3.mul(d, c), v3.mul(v3.cross(k, d), s)), v3.mul(k, v3.dot(k, d) * (1 - c))); };
  const grow = (p, d, len, depth, side) => {
    const q = v3.add(p, v3.mul(v3.norm(v3.add(d, v3.mul(K.unit(rr), 0.15))), len));
    WL.push([p, q]); dot(q, cWeb, 0.03, 5);
    if (depth >= 2) { tips.push([q, side]); return; }
    const ax = v3.norm(v3.cross(d, rr() < 0.5 ? UP : V));
    grow(q, turn(d, 0.55 + 0.2 * rr(), ax), len * 0.78, depth + 1, side);
    if (depth < 1 || rr() < 0.7) grow(q, turn(d, -0.5 - 0.2 * rr(), ax), len * 0.74, depth + 1, side);
  };
  STUB.forEach((s, i) => { dot(s.p1, cWeb, 0.04, 5); grow(s.p1, s.d, 0.38, 0, i < 2 ? 1 : -1); });
  const tp = tips.filter(t => t[1] > 0);
  if (tp.length > 2) { WL.push([tp[1][0], tp[tp.length - 2][0]]); }

  const pg = K.pointsGeo(D.length), PA = pg.attributes, aG = new Float32Array(D.length);
  D.forEach(([p, c, s, g], i) => { PA.position.array.set(p, 3 * i); PA.aCol.array.set(c, 3 * i); PA.aSize.array[i] = s; aG[i] = g; });
  pg.setAttribute('aG', new THREE.BufferAttribute(aG, 1));
  const uG = { value: [1, 1, 1, 1, 1, 1, 1] }, uLG = { value: [1, 1, 1, 1, 1] };
  const cutGL = keep => `if (aG < ${keep} && dot(position, uCutN) > uCutO) vA = 0.0;`;
  const dots = new THREE.Points(pg, K.points(set, { additive: false, uniforms: Object.assign({ uG }, CUT),
    head: 'attribute float aG; uniform float uG[7]; uniform vec3 uCutN; uniform float uCutO;', vertex: `vA *= uG[int(aG + 0.5)]; ${cutGL('2.5')}` }));
  dots.frustumCulled = false; dots.renderOrder = 3;
  const lg = K.linesGeo(LN.length), LA = lg.attributes, lG = new Float32Array(2 * LN.length);
  LN.forEach(([p, q, c, a, g], i) => {
    LA.position.array.set(p, 6 * i); LA.position.array.set(q, 6 * i + 3); LA.aCol.array.set(c, 6 * i); LA.aCol.array.set(c, 6 * i + 3);
    LA.aA.array[2 * i] = LA.aA.array[2 * i + 1] = a; lG[2 * i] = lG[2 * i + 1] = g;
  });
  lg.setAttribute('aG', new THREE.BufferAttribute(lG, 1));
  const lines = new THREE.LineSegments(lg, K.lines(set, { additive: false, uniforms: Object.assign({ uLG }, CUT),
    head: 'attribute float aG; uniform float uLG[5]; uniform vec3 uCutN; uniform float uCutO;', vertex: `vA *= uLG[int(aG + 0.5)]; ${cutGL('1.5')}` }));
  lines.frustumCulled = false; lines.renderOrder = 2;
  // the web's links: illustrative (dashed, cool, faint)
  const wg = K.linesGeo(WL.length), WA = wg.attributes, uW = { value: 1 };
  WL.forEach(([p, q], i) => { WA.position.array.set(p, 6 * i); WA.position.array.set(q, 6 * i + 3); WA.aCol.array.set(cWeb, 6 * i); WA.aCol.array.set(cWeb, 6 * i + 3); WA.aA.array[2 * i] = WA.aA.array[2 * i + 1] = ZCOL.aIllus; });
  zDashL(wg);
  const web = new THREE.LineSegments(wg, zLinkMat(K, set, 'illustrative', { additive: false, dashLen: 0.05, uniforms: { uW }, head: 'uniform float uW;', vertex: 'vA *= uW;' }));
  web.frustumCulled = false; web.renderOrder = 2;
  set.group.add(lines, web, dots);

  // ------------------------------------------------------------------ anchors, counts --
  const rc = ridges.find(r => r.pl.i === 7) || ridges[0];
  const A_ = {
    atp: P.atp, mtdna: P.mtdna.slice(), tom: P.tom.slice(), genes: genesAt,
    cristae: W3(rc.pl.u, (rc.a[0] + rc.b[0]) / 2 + 0.05 * rc.n[0], (rc.a[1] + rc.b[1]) / 2 + 0.05 * rc.n[1]),
    skins: W3(0.62, 0, rO(0.62) + 0.03),
    web: STUB[0].p1.slice(),
  };
  const counts = { synthases: nSyn, complexes: nCx, plates: plates.length, ridges: ridges.length, rings: P.rings.length, gates: tomAt.length, tris: nTris, dots: D.length, lines: LN.length };

  // ------------------------------------------------------------------ update --
  const zOf = S => (isFinite(S.zoom) ? S.zoom : L);
  const rest = (S, a, b) => 1 - K.prog(Math.abs(zOf(S) - L), a, b);
  const nV = new THREE.Vector3(), near = (far, k) => 1 - K.prog(far, k, k + 0.4);
  let cutK = 0;
  return Object.assign(set, {
    params: { mito_a: 1, mito_in: 1, mito_out: 0, mito_cut: 1, mito_web: 1 },
    update(S) {
      const x = zOf(S) - L, far = Math.max(0, x), go = K.prog(-x, 0.15, 0.6);   // x > 0: seen from outside; x < 0: going in
      // the cut faces you (level, across the long axis); none from far away or looking along the axis
      const az = ZOOM.az * D2R, cx = Math.sin(az), cz = Math.cos(az), ca = cx * A[0] + cz * A[2];
      const px = cx - ca * A[0], pz = cz - ca * A[2], lc = Math.hypot(px, pz);
      if (lc > 1e-3) nV.set(px / lc, 0, pz / lc);
      cutK = clamp(S.mito_cut, 0, 1) * K.smooth((lc - 0.12) / 0.3) * (1 - K.prog(far, 0.2, 0.55));
      CUT.uCutN.value.copy(nV); CUT.uCutO.value = 0.02 + 4 * (1 - cutK);
      // detail as you come close, thinned as you go in (towards the machine)
      const G = uG.value, LG = uLG.value;
      G[0] = near(far, 0.25) * (1 - go); G[1] = near(far, 0.15) * (1 - go); G[2] = near(far, 0.15) * (1 - go);
      G[3] = 1 - 0.8 * K.prog(-x, 0.25, 0.6); G[4] = near(far, 0.3) * (1 - go); G[6] = G[4];
      const w = Math.max(clamp(S.mito_web, 0, 1), K.prog(far, 0.05, 0.3)) * (1 - go);
      G[5] = w; uW.value = w;
      LG[0] = G[0]; LG[1] = G[2]; LG[2] = G[3]; LG[3] = G[4]; LG[4] = G[4];
      web.visible = w > 0.003;
    },
    anchors: A_,
    labels: [
      { text: ['ATP synthase', ' · rows along the ridges'], at: 'atp', cls: 'amb', alpha: S => rest(S, 0.2, 0.45) },
      { text: ['Its own DNA', ` · a ring of ${FACTS.mtdna_bp ? FACTS.mtdna_bp.text : fmt(LEN)}`], at: 'mtdna', cls: 'mag', alpha: S => rest(S, 0.2, 0.45) },
      { text: ['MT-ATP8 · MT-ATP6', ' · two parts of the machine'], at: 'genes', cls: 'mag', alpha: S => rest(S, 0.15, 0.35), minor: true },
      { text: ['Cristae', ' · the inner membrane folded (drawn)'], at: 'cristae', cls: '', alpha: S => rest(S, 0.15, 0.35), minor: true },
      { text: ['TOM · TIM', ' · gates through both skins'], at: 'tom', cls: 'cyn', alpha: S => rest(S, 0.15, 0.35), minor: true },
      { text: ['A branching web', ' (drawn, not data)'], at: 'web', cls: '', alpha: S => clamp(S.mito_web, 0, 1) * rest(S, 0.2, 0.45), minor: true },
    ],
    // views at rest (hand-overs use the thread's): half along the axis, so the plates show their faces and the ridges
    cam: (() => {
      const c = v3.norm(v3.add(v3.mul(A, Math.cos(50 * D2R)), v3.mul(V, Math.sin(50 * D2R)))), az = Math.atan2(c[0], c[2]) / D2R;
      return { default: [az, 22, 3.4, 0, 0, 0], ridge: [az, 26, 0.6, ...P.atp], dna: [az + 10, 20, 0.6, ...P.mtdna] };
    })(),
    controls: [
      { key: 'view', label: 'View', options: [['default', 'Whole'], ['ridge', 'A ridge'], ['dna', 'Its DNA']] },
      { key: 'cut', label: 'Skins', options: [['1', 'Cut open'], ['0', 'Closed']] },
      { key: 'web', label: 'Web', options: [['1', 'On'], ['0', 'Off']] },
    ],
    explore(c) { return { mito_cut: c.cut === '0' ? 0 : 1, mito_web: c.web === '0' ? 0 : 1 }; },
    counts,
  });
};
