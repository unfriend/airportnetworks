// One gene, ATP5F1A (chapter 11, and the hand-over to the way back; src/SPEC.md; notes in sets/gene.md). The gene's DNA,
// to scale from ATP5F1A_EXONS (Ensembl's exon table, facts.js): 0.34 nm a letter, laid in a loose coil about the x axis
// (the coil is drawn: in the nucleus this DNA is wound on nucleosomes and looped). The transcript starts at the left
// (anchor `start`, the promoter marked by a bent arrow) on a short straight stretch along +x, as the chromatin's helix
// runs there; reading runs to the right (a slow glow travels that way). Exons are thick and bright where they carry the
// recipe (the coding part), thinner where they do not (the parts before and after it), introns thin and dim; exon 1 is
// the thread's node. Close in (the route arrives here at the helix's size), the first letters are a double helix whose
// rungs are coloured by the gene's real sequence there (Ensembl: colours stand for letters); pulling back, the helix
// gives way to the drawn strand, which thickens so the exons read. Then (gene_splice, or by itself as the zoom leaves for
// the way back) a copy of the transcribed part lifts off the gene, its introns shrink away and its exons slide together
// into the message, a smaller coil along the axis, to scale too (anchor `message`); the gene itself stays. Params besides
// the zoom's: gene_splice (0..1). Draws: 5 (the strand, the close helix, the copy, dots, lines).
SETS.gene = function (K) {
  const { THREE, clamp, v3 } = K;
  const set = K.newSet('gene');
  const L = ZB.gene.L, UM = 2 / Math.pow(10, L), NM = 1e-9 * UM;   // a metre and a nanometre in this set's units
  const G = ATP5F1A_EXONS;
  // ------------------------------------------------------------------ the gene in letters (from the table) --
  // b: letters from the transcript's start in its own direction (the gene is on chromosome 18's minus strand)
  const tb = g => (G.strand < 0 ? G.tss - g : g - G.tss);
  const EX = G.exons.map(([a, c]) => [Math.min(tb(a), tb(c)), Math.max(tb(a), tb(c))]);   // reading order
  const TX = EX[EX.length - 1][1] + 1, CDS = [Math.min(tb(G.cds[0]), tb(G.cds[1])), Math.max(tb(G.cds[0]), tb(G.cds[1]))];
  const UP = 180, DN = 160;          // flanking DNA drawn as a strand before the start and after the end (letters), then as fading lines
  const RISE = 0.34 * NM, BPT = 10.5, RH = ZF('size_helix') / 2 * UM;   // B-DNA: 0.34 nm a letter, 10.5 letters a turn, its radius
  // the exon letter b is in (a letter covers [b, b + 1)), or -1
  const exonOf = b => EX.findIndex(x => b >= x[0] && b < x[1] + 1);
  // what a letter b is: 0 flank, 1 intron, 2 exon outside the recipe (UTR), 3 exon, coding
  const kindAt = b => {
    if (b < 0 || b >= TX) return 0;
    const e = exonOf(b);
    return e < 0 ? 1 : b >= CDS[0] && b < CDS[1] + 1 ? 3 : 2;
  };
  // the message: each exon's start in the joined message (letters)
  const MOFF = []; { let m = 0; for (const e of EX) { MOFF.push(m); m += e[1] - e[0] + 1; } }
  const MLEN = MOFF[MOFF.length - 1] + EX[EX.length - 1][1] - EX[EX.length - 1][0] + 1;
  const msgAt = b => { const e = exonOf(b); if (e >= 0) return MOFF[e] + b - EX[e][0]; let i = 0; while (i < EX.length && EX[i][1] + 1 <= b) i++; return i > 0 ? MOFF[i - 1] + EX[i - 1][1] - EX[i - 1][0] + 1 : 0; };

  // ------------------------------------------------------------------ the strand's path (drawn: a loose coil) --
  // a straight lead-in along +x through the start (to letter +100), a coil about the x axis whose radius grows from 0
  // (so it leaves the axis smoothly) and shrinks back at the end, and a straight way out; arc length = letters x RISE
  const XA = -1.32, X0 = XA + (UP + 100) * RISE, X1 = -X0, RC = 0.6, RAMP = Math.PI;
  const need = (TX - 100 + DN) * RISE, XOUT = 0.3;   // the coil and the way out together carry the rest
  const coil = (TH, n) => {   // dense samples of a coil of TH radians from X0 to X1: [points]
    const a = (X1 - X0) / TH, out = [];
    for (let i = 0; i <= n; i++) {
      const th = TH * i / n, r = RC * K.smooth(Math.min(th, TH - th) / RAMP);
      out.push([X0 + a * th, r * Math.sin(th), -r * Math.cos(th)]);
    }
    return out;
  };
  const plen = P => { let s = 0; for (let i = 1; i < P.length; i++) s += v3.dist(P[i - 1], P[i]); return s; };
  let lo = 10, hi = 120;
  for (let it = 0; it < 40; it++) { const m = (lo + hi) / 2; if (plen(coil(m, 3000)) < need - XOUT) lo = m; else hi = m; }
  const CP = coil((lo + hi) / 2, 9000);
  // the whole path: lead-in, coil, way out (the way out is as long as the coil leaves over)
  const PATH = [[XA, 0, 0]].concat(CP);
  const rest = need - plen(CP);
  PATH.push([X1 + rest, 0, 0]);
  const CUM = [0];
  for (let i = 1; i < PATH.length; i++) CUM.push(CUM[i - 1] + v3.dist(PATH[i - 1], PATH[i]));
  // a point at arc length s (and the tangent)
  const at = s => {
    let a = 0, c = CUM.length - 1;
    s = clamp(s, 0, CUM[c]);
    while (c - a > 1) { const m = (a + c) >> 1; if (CUM[m] <= s) a = m; else c = m; }
    const f = (s - CUM[a]) / Math.max(1e-12, CUM[c] - CUM[a]);
    return { p: v3.lerp(PATH[a], PATH[c], f), t: v3.norm(v3.sub(PATH[c], PATH[a])) };
  };
  const sOf = b => (b + UP) * RISE;   // arc length of letter b
  const posB = b => at(sOf(b)).p;

  // a tube's rings along a path: frames by parallel transport. rings: [{ s, r, col, glow, k, b }] in order (s rising);
  // at(s) gives { p, t }; writes into arrays of the given attribute lists
  const RAD = (n, a) => 2 * Math.PI * a / n;
  function frames(rings, atF) {
    let N = [0, 1, 0];
    return rings.map(g => {
      const { p, t } = atF(g.s);
      N = v3.sub(N, v3.mul(t, v3.dot(N, t)));
      if (v3.len(N) < 1e-6) N = Math.abs(t[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
      N = v3.norm(N);
      return { p, t, N: N.slice(), B: v3.cross(t, N) };
    });
  }
  const tubeIdx = (nr, rad) => { const idx = []; for (let i = 0; i + 1 < nr; i++) for (let j = 0; j < rad; j++) { const a = i * rad + j, b = i * rad + (j + 1) % rad; idx.push(a, a + rad, b, b, a + rad, b + rad); } return idx; };

  // the rings of the gene's strand: every so often, and twice at each change of kind (a step in thickness)
  const STEP = 0.02, R_K = [0.007, 0.008, 0.017, 0.028];
  const C_K = ['#4b5568', '#69798f', '#d4ad6c', ZCOL.thread].map(c => K.rgb(c));
  const cuts = new Set([-UP, TX + DN - 1]);
  for (const e of EX) { cuts.add(e[0]); cuts.add(e[1] + 1); }
  cuts.add(CDS[0]); cuts.add(CDS[1] + 1); cuts.add(0); cuts.add(TX);
  const rings = [];
  const ringAt = (b, side) => { const k = kindAt(b), e = k >= 2 ? exonOf(b) : -1; rings.push({ s: sOf(b), b, k, r: R_K[k], col: C_K[k], glow: e === 0 ? 1 : 0 }); };
  const bs = [];
  for (let s = 0; s <= sOf(TX + DN - 1) + 1e-9; s += STEP) bs.push(s / RISE - UP);
  const all = bs.map(b => [b, 0]).concat([...cuts].map(b => [b, 1])).sort((x, y) => x[0] - y[0]);
  for (const [b, c] of all) {
    if (c) { ringAt(b - 0.01); ringAt(b); } else ringAt(b);
  }
  // the gene's strand: one mesh (aC centre, aO the ring's direction, aR its drawn radius, aS its letter)
  const RADG = 8, FR = frames(rings, at), nv = rings.length * RADG;
  const gC = new Float32Array(3 * nv), gO = new Float32Array(3 * nv), gR = new Float32Array(nv), gS = new Float32Array(nv), gCol = new Float32Array(3 * nv), gGl = new Float32Array(nv), gP = new Float32Array(3 * nv);
  rings.forEach((g, i) => {
    const F = FR[i];
    for (let j = 0; j < RADG; j++) {
      const q = i * RADG + j, a = RAD(RADG, j), o = v3.add(v3.mul(F.N, Math.cos(a)), v3.mul(F.B, Math.sin(a)));
      gC.set(F.p, 3 * q); gO.set(o, 3 * q); gR[q] = g.r; gS[q] = g.b; gCol.set(g.col, 3 * q); gGl[q] = g.glow;
      gP.set(v3.add(F.p, v3.mul(o, g.r)), 3 * q);
    }
  });
  const gg = new THREE.BufferGeometry();
  gg.setAttribute('position', new THREE.BufferAttribute(gP, 3));
  gg.setAttribute('aC', new THREE.BufferAttribute(gC, 3)); gg.setAttribute('aO', new THREE.BufferAttribute(gO, 3));
  gg.setAttribute('aR', new THREE.BufferAttribute(gR, 1)); gg.setAttribute('aS', new THREE.BufferAttribute(gS, 1));
  gg.setAttribute('aCol', new THREE.BufferAttribute(gCol, 3)); gg.setAttribute('aGl', new THREE.BufferAttribute(gGl, 1));
  gg.setIndex(tubeIdx(rings.length, RADG));
  // the window the close helix stands in (letters): the strand is not drawn there while the helix is
  const WIN = [G.seq.from, G.seq.from + G.seq.s.length];
  const LIT = `
vec3 zgLit(vec3 c, vec3 n) { vec3 l = normalize(vec3(0.35, 0.75, 0.55)); float d = 0.36 + 0.64 * max(dot(n, l), 0.0); float r = pow(1.0 - abs(n.z), 2.0); return c * d + c * 0.25 * r; }`;
  const U_G = { uThick: { value: 1 }, uTrue: { value: RH }, uWin: { value: new THREE.Vector2(WIN[0] - 0.5, WIN[1] + 0.5) }, uHid: { value: 0 }, uDim: { value: 0 }, uLetters: { value: TX } };
  const geneMat = K.solid(new THREE.ShaderMaterial({
    uniforms: Object.assign({ uA: set.uA, uTime: K.U.uTime }, U_G),
    vertexShader: `attribute vec3 aC, aO, aCol; attribute float aR, aS, aGl; uniform float uThick, uTrue;
varying vec3 vN, vC; varying float vS, vG;
void main() {
  float r = mix(uTrue, aR, uThick);
  vN = normalize(normalMatrix * aO); vC = aCol; vS = aS; vG = aGl;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(aC + aO * r, 1.0);
}`,
    fragmentShader: `uniform float uA, uTime, uHid, uDim, uLetters; uniform vec2 uWin; varying vec3 vN, vC; varying float vS, vG;${LIT}
void main() {
  if (uHid > 0.5 && vS > uWin.x && vS < uWin.y) discard;
  vec3 c = zgLit(vC, normalize(vN)) * (1.0 - uDim) + vC * vG * 0.45;
  // reading runs from the start onward: a glow travels that way through the transcript (one pass in 6 s)
  float ph = fract(vS / uLetters - uTime / 6.0), on = step(0.0, vS) * step(vS, uLetters);
  c += on * vec3(1.0, 0.93, 0.78) * 0.32 * smoothstep(0.0, 0.015, ph) * smoothstep(0.07, 0.015, ph);
  gl_FragColor = vec4(c, uA);
}`,
  }));
  set.mats.push(geneMat);
  const gene = new THREE.Mesh(gg, geneMat);
  gene.frustumCulled = false;
  set.group.add(gene);

  // ------------------------------------------------------------------ close in: the double helix, letters as colours --
  // on the straight lead-in, through the start: two backbones (right-handed, a turn every 10.5 letters, the minor groove
  // between them) and a rung for each pair, each half coloured by its letter (the gene's own strand from Ensembl, and its
  // partner): colours stand for letters
  const LCOL = { A: '#5fd38d', T: '#ff6b6b', C: '#5aa9ff', G: '#ffd24a' }, PAIR = { A: 'T', T: 'A', C: 'G', G: 'C' };
  const RB = RH - 0.24 * NM, OFF = 155 * Math.PI / 180;
  const hx = (b, ph) => { const a = 2 * Math.PI * b / BPT + ph, p = posB(b); return [p[0], p[1] + RB * Math.cos(a), p[2] + RB * Math.sin(a)]; };
  const cyl = (a, b, r, n) => {
    const d = v3.sub(b, a), len = v3.len(d), g = new THREE.CylinderGeometry(r, r, len, n, 1, true);
    g.deleteAttribute('uv');
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...v3.norm(d)));
    g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(q)); const m = v3.lerp(a, b, 0.5); g.translate(m[0], m[1], m[2]);
    return g;
  };
  const hParts = [];
  for (const [ph, col] of [[0, '#ffd690'], [OFF, '#f2ad62']]) {
    const sp = [];
    for (let b = WIN[0]; b <= WIN[1] - 1; b += 0.5) sp.push(hx(b, ph));
    const g = K.tube(sp, 0.24 * NM, sp.length, 5, false);
    g.deleteAttribute('uv'); hParts.push(K.paint(g, col));
  }
  for (let i = 0; i < G.seq.s.length; i++) {
    const b = G.seq.from + i, ch = G.seq.s[i], a = hx(b, 0), c = hx(b, OFF), m = v3.lerp(a, c, 0.5);
    hParts.push(K.paint(cyl(a, m, 0.17 * NM, 5), LCOL[ch] || '#cfd8ea'), K.paint(cyl(m, c, 0.17 * NM, 5), LCOL[PAIR[ch]] || '#cfd8ea'));
  }
  const helixMat = K.fade(set, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0, emissive: 0x161208 }), 1);
  const helix = new THREE.Mesh(K.merge(hParts), helixMat);
  for (const g of hParts) g.dispose();
  helix.frustumCulled = false;
  set.group.add(helix);
  const helixTris = helix.geometry.attributes.position.count / 3;

  // ------------------------------------------------------------------ the copy and the message --
  // the copy of the transcribed part (letters 0 .. TX): each ring has a place on the gene (aP0, lifted towards the axis
  // by aD as the copy comes off) and a place in the message (aP1: an exon's letter at its place in the joined message;
  // an intron's at the joint it is cut out of, where it shrinks to nothing)
  const XM = 0.62, RM = 0.24, mNeed = MLEN * RISE;
  const mcoil = (TH, n) => { const a = 2 * XM / TH, out = []; for (let i = 0; i <= n; i++) { const th = TH * i / n; out.push([-XM + a * th, RM * Math.sin(th + 1.2), RM * Math.cos(th + 1.2)]); } return out; };
  lo = 5; hi = 80;
  for (let it = 0; it < 40; it++) { const m = (lo + hi) / 2; if (plen(mcoil(m, 2000)) < mNeed) lo = m; else hi = m; }
  const MP = mcoil((lo + hi) / 2, 6000), MC = [0];
  for (let i = 1; i < MP.length; i++) MC.push(MC[i - 1] + v3.dist(MP[i - 1], MP[i]));
  const mat_ = s => { let a = 0, c = MC.length - 1; s = clamp(s, 0, MC[c]); while (c - a > 1) { const m = (a + c) >> 1; if (MC[m] <= s) a = m; else c = m; } const f = (s - MC[a]) / Math.max(1e-12, MC[c] - MC[a]); return { p: v3.lerp(MP[a], MP[c], f), t: v3.norm(v3.sub(MP[c], MP[a])) }; };
  const R_M = [0, 0.006, 0.012, 0.019], C_M = ['#000000', '#f2b7cd', '#ffa3c4', '#ff6fa6'].map(c => K.rgb(c));
  const cr = rings.filter(g => g.b >= 0 && g.b < TX);
  const FR0 = frames(cr, at), FR1 = frames(cr.map(g => ({ s: msgAt(g.b) * RISE })), mat_);
  const RADC = 6, nc = cr.length * RADC;
  const A = { aP0: 3, aD: 3, aP1: 3, aO0: 3, aO1: 3, aR: 1, aK: 1, aCol: 3 }, cA = {};
  for (const k in A) cA[k] = new Float32Array(A[k] * nc);
  const cPos = new Float32Array(3 * nc);
  cr.forEach((g, i) => {
    const F0 = FR0[i], F1 = FR1[i], ax = [0, F0.p[1], F0.p[2]], dl = v3.len(ax), D = dl > 0.05 ? v3.mul(ax, -1 / dl) : [0, 1, 0];
    for (let j = 0; j < RADC; j++) {
      const q = i * RADC + j, a = RAD(RADC, j);
      cA.aP0.set(F0.p, 3 * q); cA.aD.set(D, 3 * q); cA.aP1.set(F1.p, 3 * q);
      cA.aO0.set(v3.add(v3.mul(F0.N, Math.cos(a)), v3.mul(F0.B, Math.sin(a))), 3 * q);
      cA.aO1.set(v3.add(v3.mul(F1.N, Math.cos(a)), v3.mul(F1.B, Math.sin(a))), 3 * q);
      cA.aR[q] = R_M[g.k]; cA.aK[q] = g.k >= 2 ? 1 : 0; cA.aCol.set(C_M[g.k], 3 * q);
      cPos.set(F1.p, 3 * q);
    }
  });
  const cg = new THREE.BufferGeometry();
  cg.setAttribute('position', new THREE.BufferAttribute(cPos, 3));
  for (const k in A) cg.setAttribute(k, new THREE.BufferAttribute(cA[k], A[k]));
  cg.setIndex(tubeIdx(cr.length, RADC));
  const U_C = { uLift: { value: 0 }, uCut: { value: 0 }, uSlide: { value: 0 } };
  const copyMat = K.solid(new THREE.ShaderMaterial({
    uniforms: Object.assign({ uA: set.uA }, U_C),
    vertexShader: `attribute vec3 aP0, aD, aP1, aO0, aO1, aCol; attribute float aR, aK; uniform float uLift, uCut, uSlide;
varying vec3 vN, vC;
void main() {
  float sl = aK > 0.5 ? uSlide : uCut;
  vec3 c = mix(aP0 + aD * 0.075 * uLift, aP1, sl), o = normalize(mix(aO0, aO1, sl) + vec3(1e-4));
  float r = aR * uLift * (aK > 0.5 ? 1.0 : 1.0 - uCut);
  vN = normalize(normalMatrix * o); vC = aCol;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(c + o * r, 1.0);
}`,
    fragmentShader: `uniform float uA; varying vec3 vN, vC;${LIT}
void main() { gl_FragColor = vec4(zgLit(vC, normalize(vN)), uA); }`,
  }));
  set.mats.push(copyMat);
  const copy = new THREE.Mesh(cg, copyMat);
  copy.frustumCulled = false;
  set.group.add(copy);

  // ------------------------------------------------------------------ dots and lines --
  // dots: exon 1's glow (the node), the start, each exon's middle (so the exons show from afar); lines: the promoter's
  // bent arrow, the flanking DNA running on (fading), and the arrow of reading along the way out
  const D_ = [], LN = [];
  const mid = e => posB((EX[e][0] + EX[e][1]) / 2);
  D_.push([mid(0), K.rgb(ZCOL.node), 0.075, 1]);
  D_.push([posB(0), K.rgb('#9df0c8'), 0.04, 1]);
  for (let e = 1; e < EX.length; e++) D_.push([mid(e), K.rgb(ZCOL.thread), 0.032, 0.8]);
  const pS = posB(0), cP = K.rgb('#9df0c8'), cF = K.rgb('#4b5568');
  const seg = (p, q, c, a0, a1) => LN.push([p, q, c, a0, a1 === undefined ? a0 : a1]);
  const up = v3.add(pS, [0, 0.1, 0]), tip = v3.add(up, [0.11, 0, 0]);
  seg(pS, up, cP, 0.9); seg(up, tip, cP, 0.9); seg(tip, v3.add(tip, [-0.03, 0.018, 0]), cP, 0.9); seg(tip, v3.add(tip, [-0.03, -0.018, 0]), cP, 0.9);
  // the DNA runs on beyond what is drawn (fading lines along x)
  const pA = posB(-UP), pB = posB(TX + DN - 1);
  for (let i = 0; i < 6; i++) { seg(v3.add(pA, [-0.035 * i, 0, 0]), v3.add(pA, [-0.035 * (i + 1), 0, 0]), cF, 0.7 * (1 - i / 6), 0.7 * (1 - (i + 1) / 6)); seg(v3.add(pB, [0.035 * i, 0, 0]), v3.add(pB, [0.035 * (i + 1), 0, 0]), cF, 0.7 * (1 - i / 6), 0.7 * (1 - (i + 1) / 6)); }
  const pg = K.pointsGeo(D_.length), lg = K.linesGeo(LN.length);
  D_.forEach(([p, c, s, a], i) => { pg.attributes.position.array.set(p, 3 * i); pg.attributes.aCol.array.set(c, 3 * i); pg.attributes.aSize.array[i] = s; pg.attributes.aA.array[i] = a; });
  LN.forEach(([p, q, c, a0, a1], i) => { const P = lg.attributes.position.array; P.set(p, 6 * i); P.set(q, 6 * i + 3); lg.attributes.aCol.array.set(c, 6 * i); lg.attributes.aCol.array.set(c, 6 * i + 3); lg.attributes.aA.array[2 * i] = a0; lg.attributes.aA.array[2 * i + 1] = a1; });
  const uFar = { value: 1 };
  const dots = new THREE.Points(pg, K.points(set, { uniforms: { uFar }, head: 'uniform float uFar;', vertex: 'vA *= uFar;' }));
  const lines = new THREE.LineSegments(lg, K.lines(set, { additive: false, uniforms: { uFar }, head: 'uniform float uFar;', vertex: 'vA *= uFar;' }));
  dots.frustumCulled = false; lines.frustumCulled = false; dots.renderOrder = 3;
  set.group.add(lines, dots);

  // ------------------------------------------------------------------ anchors, labels, update --
  const big = EX.slice(0, -1).map((e, i) => [EX[i + 1][0] - e[1], i]).sort((x, y) => y[0] - x[0])[0][1];   // the longest intron
  const atgB = CDS[0], mMid = mat_(MC[MC.length - 1] * 0.5).p;
  const anchors = {
    start: pS.slice(), exon1: mid(0), message: mMid,
    promoter: tip, lastExon: v3.add(mid(EX.length - 1), [0, 0.05, 0]), intron: v3.add(posB((EX[big][1] + EX[big + 1][0]) / 2), [0, 0.03, 0]),
    letters: v3.add(posB(-12), [0, 2.2 * RH, 0]), atg: v3.add(posB(atgB + 1), [0, 1.6 * RH, 0]),
    msgEnd: v3.add(MP[0], [0, 0.04, 0]),
  };
  const zOf = S => (isFinite(S.zoom) ? S.zoom : L);
  const xOf = S => zOf(S) - L;   // 0 at rest; -2.1 at the helix's size
  const farK = S => K.prog(xOf(S), -1.2, -0.7), closeK = S => 1 - K.prog(xOf(S), -1.45, -1.1);
  const atRest = (S, a, b) => 1 - K.prog(Math.abs(xOf(S)), a, b);
  const toTrip = () => !!(ZOOM.now.by.trip && ZOOM.now.by.trip.on);
  const spliceOf = S => Math.max(clamp(S.gene_splice || 0, 0, 1), toTrip() ? K.prog(S.gene_out || 0, 0, 0.45) : 0);
  const fmt = n => Math.round(n).toLocaleString('en-GB');
  const nEx = EX.length, msgText = FACTS.atp5f1a_mrna ? FACTS.atp5f1a_mrna.text : fmt(MLEN) + ' letters';
  function update(S) {
    const x = xOf(S), sp = spliceOf(S), hk = closeK(S), far = farK(S), uA = set.uA.value;
    // close: the helix; pulling back: the strand thickens to its drawn width
    U_G.uThick.value = K.prog(x, -1.35, -0.55);
    U_G.uHid.value = hk > 0.02 ? 1 : 0;
    const ho = uA * hk;
    helixMat.opacity = ho; helixMat.depthWrite = ho > 0.97; helix.visible = ho > 0.003;
    // the splice
    U_C.uLift.value = K.prog(sp, 0, 0.2); U_C.uCut.value = K.prog(sp, 0.2, 0.5); U_C.uSlide.value = K.prog(sp, 0.45, 0.95);
    U_G.uDim.value = 0.55 * K.prog(sp, 0.1, 0.45);
    copy.visible = sp > 0.001;
    uFar.value = far * (1 - 0.6 * K.prog(sp, 0.1, 0.4));
    dots.visible = lines.visible = uFar.value > 0.003;
    geneMat.depthWrite = copyMat.depthWrite = uA > 0.97;
  }
  return Object.assign(set, {
    params: { gene_a: 1, gene_in: 1, gene_out: 0, gene_splice: 0 },
    update,
    anchors,
    labels: [
      { text: ['Start of the copy', ' · the promoter just before; read this way'], at: 'promoter', cls: 'grn', alpha: S => farK(S) * atRest(S, 0.3, 0.6) * (1 - spliceOf(S)) },
      { text: ['Exon 1', ' · the thread'], at: 'exon1', cls: 'amb', alpha: S => farK(S) * atRest(S, 0.2, 0.5) * (1 - spliceOf(S)) },
      { text: [`Exon ${nEx}`, ' · mostly a tail after the recipe'], at: 'lastExon', cls: '', alpha: S => farK(S) * atRest(S, 0.15, 0.35) * (1 - spliceOf(S)), minor: true },
      { text: ['Introns', ' · cut out of the copy'], at: 'intron', cls: '', alpha: S => farK(S) * atRest(S, 0.15, 0.35) * (1 - spliceOf(S)), minor: true },
      { text: ['Colours stand for letters', ' · the gene\'s own first letters (Ensembl); green A, red T, blue C, yellow G'], at: 'letters', cls: 'amb', alpha: S => closeK(S) * (1 - K.prog(xOf(S), -1.9, -1.6)) },
      { text: ['ATG', ' · where the recipe starts'], at: 'atg', cls: 'grn', alpha: S => closeK(S) * K.prog(xOf(S), -2.0, -1.75), minor: true },
      { text: ['The message', ` · ${nEx} exons joined, ${msgText}; the introns cut out`], at: 'message', cls: 'mag', alpha: S => K.prog(spliceOf(S), 0.7, 0.95) * (S.gene_out > 0.5 ? 0 : 1) },
    ],
    cam: { default: [20, 12, 3.6, 0, 0, 0], start: [28, 14, 0.9, ...pS] },
    controls: [
      { key: 'view', label: 'View', options: [['default', 'Whole gene'], ['start', 'The start']] },
      { key: 'splice', label: 'Copy', options: [['0', 'Gene'], ['1', 'Message']] },
    ],
    explore(c) { return { gene_splice: c.splice === '1' ? 1 : 0 }; },
    // computed, for the panel or a check
    counts: { exons: nEx, letters: TX, messageLetters: MLEN, codingLetters: CDS[1] - CDS[0] + 1, rings: rings.length, tris: gg.index.count / 3 + cg.index.count / 3 + helixTris, helixLetters: G.seq.s.length },
  });
};
