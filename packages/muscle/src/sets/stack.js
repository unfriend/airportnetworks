// The network of 71 layers (notes/stack.md): a leaf of glass with a light for each gene and the lines of one kind of evidence; a second beside it; all of them in a
// row with each gene's thread drawn through, turned until it lies there as a striped fibre; the walk, the module, layers taken away, the module drawn out as a rope.
// Everything is placed and lit in the vertex shaders from the params (update sets a few numbers and no more); what is picked (show) is one small picture, a point a gene.
// The row: along its own z, the first layer in front; stack_turn lays it along the world's x, the first layer at the left, a gene's x towards you.
SETS.stack = function (K) {
  const { THREE, clamp, lerp } = K, set = K.newSet('stack'), M = MUSCLE_DATA, J = M.join, C = M.colours, N = M.N, LN = M.LN, R0 = J.disc.r, H = 1.0, RR = 0.42, R2 = 0.52, X2 = 0.56, fx = FX.of(set);
  const s01 = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }, sq = c => (Array.isArray(c) ? c : FX.lin(c)).map(x => Math.round(255 * Math.sqrt(clamp(x, 0, 1)))), low = q => (q ? 31 - Math.clz32(q & -q) : -1);
  const HUE = new Map(); M.sites.forEach(s => s.genes.forEach((g, i) => HUE.set(g, s.group[i]))); const hue = i => (HUE.has(i) ? HUE.get(i) : low(M.genes[i].seed));
  const RND = i => { const x = Math.sin(i * 12.9898 + 4.1414) * 43758.5453; return x - Math.floor(x); }, X = i => M.pos[2 * i], Y = i => M.pos[2 * i + 1], v4 = (x = 0, y = 0, z = 0, w = 0) => ({ value: new THREE.Vector4(x, y, z, w) }), v3 = c => ({ value: new THREE.Vector3(...c) });

  // ================================================================ the row's order ==
  // muscle, heart; then tissue by tissue what binds there and what is switched on together there, so that layers full of links and bare ones take turns; between them, spread, the
  // five that are about no tissue. A layer's place along the row (u, 0 to 1): a tissue's layers stand closer together, and none quite evenly.
  const TISSUES = [['skeletal_muscle heart', 'SMU HRV HRA'], ['prostate', 'PRS'], ['pancreas', 'PNC'], ['salivary_gland', 'MSG'], ['testes', 'TST'], ['=HP'], ['uterus', 'UTR VGN'], ['lymph_nodes', 'LCL'], ['adrenal_gland', 'ARG'], ['=reactome_copathway'], ['small_intestine', 'ITI CLT CLS'], ['brain', 'BRO BRC'], ['kidney', 'KDN ATC'],
    ['amygdala', 'BRB'], ['liver', 'LVR'], ['=MP'], ['dorsal_root_ganglia', 'TNV'], ['stomach', 'STM GEJ'], ['core', 'core'], ['=drugs_NedRex'], ['lung', 'LNG EMC'], ['bone_marrow', 'WBL'], ['mammary_gland', 'BST'], ['ovary', 'OVR EMS'], ['adipose_tissue', 'ADS ADV'], ['=co-essential'], ['pituitary_gland', 'PIT'], ['hypothalamus', 'THY'], ['spleen', 'SPL'], ['placenta', 'ATT ATA'], ['bone', 'SKN FIB']];
  const ORDER = [], U = new Float32Array(LN), SLOT = new Uint8Array(LN);
  { const ix = new Map(M.layers.map((L, l) => [L.key, l])), gap = []; const add = (k, g) => { if (ix.has(k) && !ORDER.includes(ix.get(k))) { ORDER.push(ix.get(k)); gap.push(g); } };
    for (const [a, b] of TISSUES) { if (a[0] === '=') { add(a.slice(1), 1.15); continue; } a.split(' ').forEach((t, i) => add('ppi_' + t, i ? 1 : 1.3)); (b || '').split(' ').forEach((t, i) => add('coex_' + t, i ? 0.85 : 0.72)); } M.layers.forEach(L => add(L.key, 1));
    let s = 0; for (let k = 0; k < LN; k++) { if (k) s += gap[k] * (0.90 + 0.20 * RND(k + 7)); U[k] = s; SLOT[ORDER[k]] = k; } for (let k = 0; k < LN; k++) U[k] = 0.004 + 0.992 * U[k] / s; }
  // when each goes (stack_out): by lot, one fixed lot; none while the param rests at a half, at .86 or at .97, so that nothing is ever left hanging in the air
  const LOSE = new Float32Array(LN), FALL = 0.06; { const L = Array.from({ length: LN }, (_, k) => k).filter(k => k !== 0 && k !== 46).sort((a, b) => RND(a + 31) - RND(b + 31)); L.forEach((k, i) => { LOSE[k] = i < 36 ? 0.004 + 0.43 * i / 36 : i < 61 ? 0.505 + 0.29 * (i - 36) / 25 : 0.862 + 0.045 * (i - 61) / 8; }); LOSE[0] = 1.2; LOSE[46] = 1.1; }

  // ================================================================ what the shaders read ==
  // a point a layer (its place, how full of links, when it goes, its kind; its tint, on or off); a point a gene (known, module, visits, the one picked or titin); how many
  // partners a gene has in a layer (what makes its thread light up there); which layer is nearest to a place along the row; the walk's steps
  const KIND = { ppi: '#a9c4c4', coex: '#9db58a', pheno: '#c39ab0', path: '#cdb184', drug: '#c69684', ess: '#a99bc4' }, KINDS = Object.keys(KIND);
  const tex = (a, w, h, f, t, near = true) => { const x = new THREE.DataTexture(a, w, h, f, t); x.minFilter = x.magFilter = near ? THREE.NearestFilter : THREE.LinearFilter; x.needsUpdate = true; return x; };
  const aLeaf = new Float32Array(LN * 8), most = 5000; for (let k = 0; k < LN; k++) { const L = M.layers[ORDER[k]], n = M.count[ORDER[k]]; aLeaf.set([U[k], n ? 0.35 + 0.65 * Math.min(1, Math.sqrt(n / most)) : 0, LOSE[k], KINDS.indexOf(L.cat)], 4 * k); aLeaf.set([...FX.lin(KIND[L.cat]), 1], 4 * (LN + k)); }
  const PP = ORDER.map((l, k) => k).filter(k => M.layers[ORDER[k]].cat === 'ppi' && k !== 1);   // (the broad bright bands: layers of proteins that bind; muscle's and heart's stand close and make one)
  const aGene = new Uint8Array(4 * N), aNear = new Uint8Array(4 * 2048), aKnot = new Uint8Array(N * LN); for (let i = 0; i < 2048; i++) { const u = (i + 0.5) / 2048; let b = 0; for (let k = 1; k < LN; k++) if (Math.abs(U[k] - u) < Math.abs(U[b] - u)) b = k; let c = 0; for (let j = 1; j < PP.length; j++) if (Math.abs(U[PP[j]] - u) < Math.abs(U[PP[c]] - u)) c = j;
    const d = u - U[PP[c]], o = PP[c + (d > 0 ? 1 : -1)], h = o === undefined ? 0.02 : Math.abs(U[o] - U[PP[c]]) / 2, x = Math.abs(d) / h; aNear.set([b, PP[c], 255 * (1 - s01((x - 0.30) / 0.42)), 0], 4 * i); }
  for (let k = 0; k < LN; k++) { const P = M.links(ORDER[k]), d = new Uint16Array(N); for (let j = 0; j < P.length; j++) d[P[j]]++; for (let i = 0; i < N; i++) aKnot[i * LN + k] = d[i] ? Math.min(255, 70 + 46 * Math.log2(1 + d[i])) : 0; }
  const W = M.steps, aWalk = new Float32Array(4 * (W.n + 1)); for (let k = 0; k <= W.n; k++) aWalk.set([X(W.gene[k]), Y(W.gene[k]), SLOT[W.layer[k]], k < W.n ? W.kind[k] : 0], 4 * k);
  const tLeaf = tex(aLeaf, LN, 2, THREE.RGBAFormat, THREE.FloatType), tGene = tex(aGene, N, 1, THREE.RGBAFormat, THREE.UnsignedByteType), tNear = tex(aNear, 2048, 1, THREE.RGBAFormat, THREE.UnsignedByteType), tKnot = tex(aKnot, LN, N, THREE.RedFormat, THREE.UnsignedByteType), tWalk = tex(aWalk, W.n + 1, 1, THREE.RGBAFormat, THREE.FloatType);
  const q = { qLeaf: { value: tLeaf }, qGene: { value: tGene }, qNear: { value: tNear }, qKnot: { value: tKnot }, qWalk: { value: tWalk }, qRow: v4(0, 0, 0, 1), qL0: v4(0, 0, 0, R0), qL1: v4(0, 0, 0, R0), qOff: v4(0, 0, 0, 1), qLit: v4(), qEnd: v4(), qTwo: v4(), qAt: v4(-1, -1, 0, 0), qMore: v4(), qCol: v3(FX.lin(C.muscle)) };
  const HEAD = `
uniform highp sampler2D qLeaf, qGene, qNear, qKnot, qWalk;
uniform highp vec4 qRow;   // x: the two leaves are in the row, y: how far the row is drawn, z w: sine and cosine of its turn
uniform highp vec4 qL0, qL1, qOff, qLit, qEnd, qTwo, qAt, qMore; uniform highp vec3 qCol;   // a leaf's place and radius; the fibre's place and light; known, worn, module, titin; layers gone, frayed, rope, first links; second leaf there, its own links drawn, those it shares drawn, the first leaf's quietened; the walker's layers and how much; walk's dusk, the field, something else than the story's own picked, its gain
float q01(float x) { x = clamp(x, 0.0, 1.0); return x * x * (3.0 - 2.0 * x); }
vec4 leafOf(float k) { return texelFetch(qLeaf, ivec2(int(k + 0.5), 0), 0); }
vec4 tintOf(float k) { return texelFetch(qLeaf, ivec2(int(k + 0.5), 1), 0); }
vec4 geneOf(float i) { return texelFetch(qGene, ivec2(int(i + 0.5), 0), 0); }
float goneOf(float lose) { return clamp((qEnd.x - lose) / ${FALL.toFixed(3)}, 0.0, 1.0); }
`, PLACE = HEAD + `
vec3 turned(vec3 p) { return vec3(qRow.w * p.x - qRow.z * p.z, p.y, qRow.z * p.x + qRow.w * p.z); }
// a place g in the disc (radius 1), u along the row: the fibre is a little fuller in the middle, and bends a little, slowly
vec3 rowAt(vec2 g, float u) {
  float m = 2.0 * u - 1.0, b = ${RR.toFixed(3)} * (0.965 + 0.055 * (1.0 - m * m)); vec2 p = g * b;
  p += qRow.x * vec2(0.012 * sin(2.6 * u + 0.4 + 0.11 * uT), 0.016 * sin(3.4 * u - 0.5 + 0.13 * uT) - 0.004);
  return vec3(p, ${H.toFixed(1)} - ${(2 * H).toFixed(1)} * u);
}
vec3 fibre(vec2 g, float u) { return turned(rowAt(g, u)) + qOff.xyz; }
// where layer k stands while the row is being drawn: all of them go back in one pack, and each stays behind at its own place
float placeOf(float k, float own) { float f = qRow.y * 1.10 - 0.0013 * (70.0 - k), d = own - f; return max(0.0, 0.5 * (own + f - sqrt(d * d + 0.00016))); }
// a point of leaf k (0 and 1 stand free first, then in the row; a layer taken away falls)
vec3 onLeaf(vec2 g, float k, out float light) {
  vec4 L = leafOf(k); float f = goneOf(L.z), u = k < 1.5 ? L.x : placeOf(k, L.x); light = tintOf(k).a * (1.0 - q01(1.7 * f - 0.7));
  vec3 P = fibre(g, u), ax = turned(vec3(0.0, 0.0, 1.0));
  if (k < 1.5) { vec4 A = k < 0.5 ? qL0 : qL1; float e = k < 0.5 ? qRow.x : q01(1.25 * qRow.x - 0.25); P = mix(vec3(A.xyz + vec3(g * A.w, 0.0)), P, e); if (k > 0.5) light *= qTwo.x; }
  float r = fract(k * 0.618 + 0.13) - 0.5; P += vec3(0.0, -1.25 * f * f, 0.0) + ax * (f * (0.10 * r + 0.30 * r * g.y));
  return P;
}
// how much of the lamp's light comes down to a place in the bundle, and how much of what is there comes out to the eye
vec2 inside(vec2 g, vec3 E) {
  vec3 a = turned(vec3(1.0, 0.0, 0.0)), b = vec3(0.0, 1.0, 0.0); vec2 l = vec2(dot(a, uKey), uKey.y), e = vec2(dot(a, E), E.y); l /= max(length(l), 1e-3); e /= max(length(e), 1e-3); float h = max(1.0 - dot(g, g), 0.0), x = dot(g, l), y = dot(g, e);
  return exp(-vec2(1.25 * (sqrt(x * x + h) - x), 0.55 * (sqrt(y * y + h) - y)));
}
`;
  const own = more => Object.assign({}, q, more), add = m => { set.group.add(m); return m; };

  // ================================================================ the first two leaves ==
  // their links, along the ways data/stack.bin has for them: lines that go much the same way run together. What both layers have is quiet, what one alone has is not
  const E2 = MODELS.arr('stack', 'ends'), OF = MODELS.arr('stack', 'of'), BE = MODELS.arr('stack', 'bends'), WAY = MODELS.arr('stack', 'way'), THICK = MODELS.arr('stack', 'thick'), NP = OF.length, rowPieces = { n: 0 };
  const LA = (() => {
    let n = 0; for (let p = 0; p < NP; p++) n += (BE[p] + 1) * (OF[p] === 0 ? 2 : 1);
    const m = FX.threads(set, n, { light: 1, minPx: 0.66, maxPx: 3, hot: 0.05, uniforms: own(), head: PLACE + 'varying float vNew;', depth: false, move: `{
  float s = k < 0.5 ? s2.x : s2.y, leaf = iB.x, kind = iB.y, rank = iB.z, len = iB.w; vec4 ga = geneOf(iTa.z), gb = geneOf(iTb.z);
  float late = 0.45 * rank + 0.55 * iAux.z, g = leaf < 0.5 ? clamp(qEnd.w * 1.65 - 0.65 * late, 0.0, 1.0) : kind > 1.5 ? clamp(qTwo.y * 1.5 - 0.5 * late, 0.0, 1.0) : clamp(qTwo.z * 1.5 - 0.5 * late, 0.0, 1.0); g = g * g * (3.0 - 2.0 * g);
  float e = clamp((g - s2.x) / max(s2.y - s2.x, 1e-4), 0.0, 1.0), h = k * e; vec2 at = mix(iA.xy, iA.zw, h), way = mix(iTa.xy, iTb.xy, h); s = mix(s2.x, s2.y, h);
  float on; A = onLeaf(at, leaf, on); float o1; B = onLeaf(at + 0.02 * way, leaf, o1); Ta = B - A; Tb = Ta; B = A; s2 = vec2(s, s + 1e-4);
  float mod = min(ga.y, gb.y) * qLit.z, quiet = kind < 0.5 ? mix(1.0, 0.27, qTwo.w) : 1.0, r = qRow.x;
  col = kind > 1.5 ? vec3(1.0, 0.30, 0.58) : mix(vec3(0.42, 0.68, 0.72), vec3(0.60, 0.70, 0.68), 0.5 * qTwo.w);
  float cr = iAux.w, flat_ = mix(1.0, 0.16 + 0.84 * abs(dot(normalize(fxEye() - A), turned(vec3(0.0, 0.0, 1.0)))), r); light = on * flat_ * quiet * (kind > 1.5 ? 0.24 + 0.5 * (1.0 - g) : 0.15 + 0.5 * (1.0 - g) * step(leaf, 0.5)) / (1.0 + 9.0 * cr * cr) * (1.0 - 0.5 * sin(3.1416 * s) * smoothstep(0.2, 0.9, len));
  light *= mix(1.0, 0.55 * step(rank, 0.14) * (1.0 - 0.6 * max(qLit.y, qLit.z)), r); col = mix(col, tintOf(leaf).rgb, 0.5 * r);
  if (mod > 0.0) { col = mix(col, qCol, mod * r); light = max(light, 0.30 * mod * on * flat_); }
  light *= qOff.w; if (g <= 0.0 || e <= 0.0) light = 0.0; light *= 1.0 + 0.2 * (1.0 - r); w2 = vec2(mix(0.0013, 0.0010, r)); }` });
    const { iA, iB, iTa, iTb, iAux, iCol } = m.at; iCol.fill(255); let i = 0, w = 0, pc = 0; const xs = new Float32Array(12), ys = new Float32Array(12), L = new Float32Array(12);
    for (let p = 0; p < NP; p++) {
      const a = E2[2 * p], b = E2[2 * p + 1], c = BE[p] + 1, rank = p / NP; xs[0] = X(a); ys[0] = Y(a); xs[c] = X(b); ys[c] = Y(b); for (let j = 1; j < c; j++, w += 2) { xs[j] = WAY[w] / 32000; ys[j] = WAY[w + 1] / 32000; }
      L[0] = 0; for (let j = 1; j <= c; j++) L[j] = L[j - 1] + Math.hypot(xs[j] - xs[j - 1], ys[j] - ys[j - 1]); const all = L[c] || 1, rnd = Math.floor(255 * RND(p));
      for (const leaf of OF[p] === 0 ? [0, 1] : [OF[p] - 1]) for (let j = 0; j < c; j++, i++) {
        iA[4 * i] = xs[j]; iA[4 * i + 1] = ys[j]; iA[4 * i + 2] = xs[j + 1]; iA[4 * i + 3] = ys[j + 1]; iB[4 * i] = leaf; iB[4 * i + 1] = OF[p]; iB[4 * i + 2] = rank; iB[4 * i + 3] = all;
        const p0 = Math.max(0, j - 1), p1 = Math.min(c, j + 1), n1 = Math.min(c, j + 2), t0x = xs[p1] - xs[p0], t0y = ys[p1] - ys[p0], t1x = xs[n1] - xs[j], t1y = ys[n1] - ys[j], l0 = Math.hypot(t0x, t0y) || 1, l1 = Math.hypot(t1x, t1y) || 1;
        iTa[3 * i] = t0x / l0; iTa[3 * i + 1] = t0y / l0; iTa[3 * i + 2] = a; iTb[3 * i] = t1x / l1; iTb[3 * i + 1] = t1y / l1; iTb[3 * i + 2] = b; iAux[4 * i] = Math.round(255 * L[j] / all); iAux[4 * i + 1] = Math.round(255 * L[j + 1] / all); iAux[4 * i + 2] = rnd; iAux[4 * i + 3] = THICK[pc + j];
      } pc += c;
      if (rank <= 0.14) rowPieces.n = i;
    }
    rowPieces.all = n; return add(m);
  })();
  // their genes: a bead each, in the colour its point of light had in the arm (one of the groups it is known to cause); as the arm's points of light let go of them (J.disc)
  const BD = FX.beads(set, 2 * N, { rough: 0.5, glow: 1.25, minPx: 0.85, uniforms: own(), head: PLACE, move: `{
  float leaf = P.z, id = iAux.y * 255.0 * 256.0 + iAux.z * 255.0; vec2 g = P.xy; vec4 ge = geneOf(id); float l; P = onLeaf(g, leaf, l); float s = mix(leaf < 0.5 ? qL0.w : qL1.w, 0.46, qRow.x);
  r *= mix(0.62, 1.0, s / ${R0.toFixed(2)}) * l * qOff.w; float lift = min(iAux.w + uAlone * 1.2, 1.0); r *= lift; if (leaf > 0.5) r *= 1.0 - qRow.x;
  float mk = max(ge.x * qLit.x, ge.y * qLit.z) * qRow.x * (1.0 - q01(3.0 * qEnd.z)), dim = max(max(qLit.x * 0.6, qLit.y), qLit.z) * qRow.x; col = mix(col * (1.0 - 0.6 * dim), qCol, mk); lit = mix(lit * (1.0 - 0.7 * dim), 0.9, mk); r *= (1.0 + 0.5 * mk) * mix(1.0, 0.72, qRow.x); col *= mix(1.0, 0.75, qRow.x); lit *= mix(1.0, 0.6, qRow.x) * qOff.w; col *= qOff.w; }` });
  { const { iPos, iCol, iAux } = BD.at; for (let i = 0; i < N; i++) { const g = hue(i), c = sq(g < 0 ? '#8d8073' : M.groups[g].col); for (let l = 0; l < 2; l++) { const j = 4 * (l * N + i); iPos.set([X(i), Y(i), l, g < 0 ? 0.0052 : 0.00845], j); iCol.set([...c, g < 0 ? 46 : 200], j); iAux.set([255, i >> 8, i & 255, g < 0 ? 0 : 255], j); } } }
  add(BD);

  // ================================================================ the row ==
  // a leaf's edge: polished glass seen edge on, bright where it looks at a lamp. The two that stand free have two, a front one and a back one
  const RS = 56, RA = 112, RM_ = (() => {
    const m = FX.threads(set, 4 * RA + (LN - 2) * RS, { light: 1, minPx: 0.75, maxPx: 3, uniforms: own(), head: PLACE, move: `{
  float s = k < 0.5 ? iA.x : iA.y, leaf = iB.x, side = iB.y, on; vec2 g = vec2(cos(s), sin(s)); A = onLeaf(1.004 * g, leaf, on); float o1; B = onLeaf(1.004 * (g + 0.05 * vec2(-g.y, g.x)), leaf, o1); Ta = B - A; Tb = Ta;
  vec3 ax = turned(vec3(0.0, 0.0, 1.0)), rad = normalize(mix(vec3(g, 0.0), turned(vec3(g, 0.0)), qRow.x)); if (leaf < 1.5) ax = normalize(mix(vec3(0.0, 0.0, 1.0), ax, qRow.x)); A -= ax * (side * 0.011); B = A;
  vec3 V = normalize(fxEye() - A); float key = max(dot(rad, uKey), 0.0), far = max(-dot(rad, uKey), 0.0), cool = max(dot(rad, normalize(vec3(0.86, 0.22, -0.52))), 0.0), up = abs(dot(V, ax)), full = leafOf(leaf).y;
  float free = leaf < 1.5 ? 1.0 - qRow.x : 0.0, here = exp(-4.0 * abs(leaf - qAt.x)) * qAt.z + exp(-4.0 * abs(leaf - qAt.y)) * qAt.w;
  float glint = 0.05 + 1.5 * pow(key, 5.0) + 0.55 * pow(far, 7.0) + 0.7 * pow(cool, 6.0);
  vec3 tn = tintOf(leaf).rgb; col = mix(mix(vec3(0.80, 0.88, 0.90), tn * tn / max(dot(tn, vec3(0.333)), 0.05) * 1.25, 0.85), vec3(0.80, 0.88, 0.90), free) * mix(1.0, 0.8, side);
  light = on * mix(glint * (0.10 + 0.12 * full) * (1.0 - 0.72 * smoothstep(0.3, 0.85, up)) * (0.35 + 0.65 * smoothstep(-0.5, 0.5, dot(rad, V))) * (1.0 - 0.55 * max(qLit.y, qLit.z) - 0.3 * qMore.x), glint + 0.10, free); if (side > 0.5) light *= free * 0.6;
  { float f = goneOf(leafOf(leaf).z), d = f * (1.0 - f) * 4.0; light = max(light, on * 0.62 * sqrt(d) * qLit.z * (1.0 - 0.55 * qMore.y)); col = mix(col, vec3(1.0, 0.80, 0.70), 0.6 * d); }
  light = max(light, here * 0.75 * on); col = mix(col, vec3(1.0, 0.86, 0.66), min(here, 1.0) * 0.7);
  if (leaf > 1.5) { light *= smoothstep(0.02, 0.10, qRow.y); float d = qRow.y * 1.10 - 0.0013 * (70.0 - leaf) - leafOf(leaf).x; light *= mix(0.5, 1.0, q01(d / 0.05 + 0.3)) * (1.0 + 2.2 * exp(-900.0 * (d - 0.03) * (d - 0.03)) * step(qRow.y, 0.999)); }
  light *= qOff.w; w2 = vec2(0.0020); }` });
    const { iA, iB, iCol, iAux } = m.at; iCol.fill(255); let i = 0; const ring = (k, n, side) => { for (let j = 0; j < n; j++, i++) { iA[4 * i] = 2 * Math.PI * j / n; iA[4 * i + 1] = 2 * Math.PI * (j + 1) / n; iB[4 * i] = k; iB[4 * i + 1] = side; iAux[4 * i + 1] = 255; } };
    for (const s of [0, 1]) for (const k of [0, 1]) ring(k, RA, s); for (let k = 2; k < LN; k++) ring(k, RS, 0); return add(m);
  })();
  // some of the links of every other layer: straight, a few of its own and all those between genes of what is picked (fill, below)
  const LRN = 6400, LR = add(FX.links(set, LRN, { light: 1, minPx: 0.7, maxPx: 2.5, uniforms: own(), head: PLACE, depth: false, move: `{
  vec2 g = k < 0.5 ? iA.xy : iA.zw; float leaf = iB.x, on; A = onLeaf(g, leaf, on); float o1; Ta = onLeaf(iA.zw, leaf, o1) - onLeaf(iA.xy, leaf, o1); Tb = Ta; B = A; float s = k; s2 = vec2(s, s + 1e-4);
  vec3 V = normalize(fxEye() - A); vec2 sh = inside(g, V); float mod = iB.y * qLit.z, flat_ = 0.22 + 0.78 * abs(dot(V, turned(vec3(0.0, 0.0, 1.0)))); vec4 T = tintOf(leaf);
  col = mix(mix(T.rgb, vec3(0.9, 0.62, 0.5), 0.35), qCol, mod); light = on * flat_ * smoothstep(0.03, 0.12, qRow.y) * mix(iB.z * (0.012 + 0.075 * sh.x) * sh.y * (1.0 - 0.75 * max(qLit.y, qLit.z) - 0.45 * qMore.x), 0.15 * (0.35 + 0.65 * sh.y) * sh.x, mod) * qOff.w * (1.0 - q01(5.0 * qEnd.z)) * (1.0 - 0.5 * sin(3.1416 * s) * iB.w); { float f = goneOf(leafOf(leaf).z); light *= 1.0 + 7.0 * f * (1.0 - f); } w2 = vec2(0.0011); }` }));
  // the threads, one a gene: hair-fine, lit as silk is, by the lamp, by how deep they lie in the bundle and by their turn to the light; brighter where they pass a layer in which their gene
  // has partners, which is what makes the stripes. The module's have more pieces: they are drawn out into the rope
  const RP = M.ropes.muscle, ROPE = new Map(RP.genes.map((g, k) => [g, k])), S1 = 9, S2 = 26, TT = M.ix.get('TTN');
  const THREAD = `
flat varying float vId; varying vec4 vKn, vMid; varying vec3 vHair;
vec3 ropeAt(vec4 c, float u) { float a = ${J.rope.inner.toFixed(3)} * u, b = ${J.rope.twist.toFixed(3)} * u, x = c.x + c.z * cos(a) - c.w * sin(a), y = c.y + c.z * sin(a) + c.w * cos(a); return vec3(u * ${J.rope.half.toFixed(3)}, ${J.rope.r.toFixed(3)} * (x * cos(b) - y * sin(b)), ${J.rope.r.toFixed(3)} * (x * sin(b) + y * cos(b))); }
`, THREADV = `
vec3 threadAt(vec2 g, float s, vec4 rope, float rnd, float isRope) {
  vec2 w = 0.011 * vec2(sin(5.1 * s + 5.0 * g.y + 1.7 * g.x) + 0.35 * sin(17.0 * s + 40.0 * rnd), cos(4.3 * s + 4.0 * g.x - 2.0 * g.y) + 0.35 * cos(14.0 * s + 71.0 * rnd)) * smoothstep(0.0, 0.22, s) * smoothstep(-0.15, 0.25, 1.0 - s);
  float fr = qEnd.y; if (fr > 0.0) w += fr * vec2(sin(40.0 * rnd + 3.0 * s), cos(63.0 * rnd - 4.0 * s)) * (0.05 + 0.22 * rnd) * sin(3.1416 * s) - vec2(0.0, 0.10 * fr * rnd * sin(3.1416 * s));
  vec3 P = turned(rowAt(g + w, s)) + qOff.xyz;
  if (isRope > 0.5 && qEnd.z > 0.0) { float e = q01(qEnd.z * 1.35 - 0.35 * rnd), u = 2.0 * s - 1.0, arc = sin(3.1416 * e); vec3 Q = turned(rowAt(g, s)); P = mix(Q, ropeAt(rope, u), e) + vec3(0.0, 0.10 * arc * (1.0 - 0.6 * u * u), 0.34 * arc * (1.0 - 0.35 * u * u)); }
  return P;
}
`;
  // (they lie in some thirty bundles, as a fibre's own strands do: each its own brightness, its broad bands a little before or behind its neighbours')
  const near = (x, y) => { let b = 0, m = 9; for (let j = 0; j < 30; j++) { const r = Math.sqrt((j + 0.5) / 30), a = j * 2.39996, d = Math.hypot(r * Math.cos(a) - x, r * Math.sin(a) - y); if (d < m) { m = d; b = j; } } return b; };
  const TH = (() => {
    const n = (N - RP.genes.length) * S1 + RP.genes.length * S2, m = FX.threads(set, n, { light: 1, minPx: 0.8, maxPx: 4, hot: 0.12, uniforms: own(), head: PLACE + THREAD + '\n#define V_ONLY', depth: false, move: `{
  float s0 = s2.x, s = min(k < 0.5 ? s2.x : s2.y, qRow.y), id = iTa.z, rnd = iTb.x, base = iTb.y, isR = iTb.z; vec2 g = iTa.xy; vec4 ge = geneOf(id);
  A = threadAt(g, s, iB, rnd, isR); B = threadAt(g, s + 0.012, iB, rnd, isR); Ta = B - A; Tb = Ta; B = A; s2 = vec2(s, s + 1e-4);
  vec3 V = normalize(fxEye() - A), T = normalize(Ta), H = normalize(V + uKey); float rope = isR * q01(1.6 * qEnd.z), th = dot(T, H), sheen = pow(max(1.0 - th * th, 0.0), 70.0); vec2 sh = mix(inside(g, V), vec2(0.75, 0.85), rope);
  float sd = ge.x * qLit.x, wn = ge.z * ge.z * qLit.y, md = ge.y * qLit.z, gd = ge.w * qLit.w, any = max(max(0.8 * qLit.x, qLit.y), max(qLit.z, qMore.x)), hush = 1.0 - 0.72 * any;
  vec3 silk = mix(vec3(0.80, 0.33, 0.25), col, 0.26), c = silk * (0.08 + 1.05 * sh.x) + vec3(1.0, 0.70, 0.52) * (0.60 * sheen * sh.x), kn = mix(silk, vec3(1.0, 0.78, 0.62), 0.40) * (0.12 + 1.3 * sh.x);
  silk = mix(silk, vec3(0.42, 0.37, 0.34), 0.75 * qMore.z); float dy = sh.y * sh.y * sh.y; c *= base * hush * dy * 0.80; kn *= base * hush * dy * 0.50; float wd = 0.0013, hold = 0.0;
  float dp = 0.35 + 0.65 * sh.y; vec3 warm = mix(vec3(0.75, 0.20, 0.055), vec3(1.0, 0.42, 0.13), wn), gold = vec3(0.90, 0.47, 0.075);
  if (wn > 0.002) { c = mix(c, warm, min(1.0, 1.5 * wn)) * mix(1.0, 0.46 * sh.y * sh.y * wn + 0.04, min(1.0, 2.0 * wn)); kn += warm * (0.30 * wn * sh.y * sh.y); wd += 0.0026 * wn; hold = max(hold, wn); }
  if (sd > 0.002) { c = mix(c, mix(qCol * 0.16 * dp, c, min(1.0, 1.6 * wn)), sd); kn = mix(kn, (qCol * 1.25 + 0.04) * (dp * (1.0 - 0.75 * min(1.0, 2.0 * wn))) + kn * wn, sd); wd = max(wd, 0.0030 * sd); hold = max(hold, 0.5 * sd); }
  if (md > 0.002) { float own = mix(0.05 + 0.42 * rnd * rnd * rnd, 0.50, ge.x), hi = 0.16 + 1.0 * sh.x * sh.x + 1.1 * sheen * sh.x; dp = 0.12 + 0.88 * sh.y * sh.y; c = mix(c, (qCol * hi + vec3(0.10 * sheen)) * own * dp * (1.0 + qMore.w), md); kn = mix(kn, (qCol * 0.9 + 0.06) * (0.3 + 0.7 * ge.x) * dp * (0.4 + 0.8 * sh.x), md); wd = mix(wd, mix(0.0017, 0.0027, ge.x), md); hold = max(hold, md); }
  if (rope > 0.0) { float e = q01(qEnd.z * 1.35 - 0.35 * rnd); vec3 Q = mix(vec3(0.0, (g.y + 0.12) * 2.6, (g.x - 0.46) * 2.6), vec3(0.0, A.yz / ${J.rope.r.toFixed(3)}), e * e); float rr = length(Q), fr = dot(Q / max(length(Q), 1e-4), vec3(0.0, V.yz)), up = dot(Q / max(length(Q), 1e-4), uKey); rr = min(rr, 1.2); float l = (0.030 + 0.24 * smoothstep(-0.1, 1.0, fr * rr)) * (0.45 + 0.85 * max(up, 0.0)) + 0.30 * sheen * smoothstep(0.0, 0.8, fr * rr); l *= 1.0 - q01((uOther - 0.30 * rnd) / 0.32); c = mix(c, qCol * l * mix(0.55, 1.05, rnd), rope); kn *= 1.0 - rope; wd = mix(wd, 0.0029, rope); hold = 1.0; }
  if (gd > 0.002) { c = mix(c, gold * (0.85 + 0.9 * sheen) + vec3(0.10, 0.05, 0.0), min(1.0, 1.4 * gd)); kn = mix(kn, gold * 1.5, gd); wd = mix(wd, mix(0.0074, 0.0042, rope), gd); hold = max(hold, gd); }
  if (qMore.x > 0.0) { float back = 1.0 - 0.80 * qMore.x * (1.0 - 0.8 * wn); c *= back; kn *= back; }
  float gl = isR > 0.5 ? mix(qOff.w, 1.0, q01(2.0 * qEnd.z) ) : qOff.w; vId = id; vHair = vec3(0.0, hold, iCol.a - 0.5); c *= gl; kn *= gl; light = s0 >= qRow.y || (base * hush + wn + sd + md + gd + rope) * gl < 0.004 || (rope > 0.99 && gd < 0.01 && uOther > 0.32 + 0.30 * rnd) ? 0.0 : 1.0; col = c; w2 = vec2(wd);
  vKn = vec4(kn, rnd); vMid = vec4(rope, max(md, gd), sh.x, base); }`, last: 'vKn.rgb *= light * uGain.w;', body: `
  { float s = vX.y, kk = floor(texture2D(qNear, vec2(s, 0.5)).r * 255.0 + 0.5); vec4 bn = texture2D(qNear, vec2(s + 0.016 * vHair.z, 0.5)); float kp = floor(bn.g * 255.0 + 0.5); vec4 L = leafOf(kk); float live = tintOf(kk).a * (1.0 - smoothstep(0.0, 0.35, goneOf(L.z))), d = s - L.x, px = fwidth(s), w = 0.0042, ww = sqrt(w * w + px * px);
    float kn = texelFetch(qKnot, ivec2(int(kk), int(vId + 0.5)), 0).r * step(L.x, qRow.y + 0.002), bell = exp(-d * d / (ww * ww)) * (w / ww), run = 0.5 + 0.5 * cos(6.2832 * (s * 1.1 - uT * 0.045 + 0.22 * vKn.w)); run *= run; run *= run; run *= run;
    float livp = tintOf(kp).a * (1.0 - smoothstep(0.0, 0.6, goneOf(leafOf(kp).z))), band = mix(bn.b, 0.5, smoothstep(0.006, 0.02, px)), body = mix(mix(0.30, 0.85, vHair.y), mix(0.07, 0.62, vHair.y) + mix(1.25, 0.45, vHair.y) * band, livp); if (vMid.x > 0.0) { body = mix(body, 1.0, vMid.x); kn *= 1.0 - vMid.x; }
    if (qEnd.y > 0.0) body *= mix(1.0, smoothstep(0.0, 0.25, fract(vKn.w * 7.0 + s * (2.0 + 3.0 * vKn.w)) - 0.75 * qEnd.y * (0.4 + 0.8 * fract(vKn.w * 13.0))), qEnd.y);
    kn = mix(kn, max(kn, 0.55), max(vHair.y * 0.0, qLit.x * step(0.45, vHair.y)));
    c = c * (body * (1.0 + 1.1 * run)) + vKn.rgb * (bell * kn * live * mix(0.35 + 0.65 * band, 1.0, vHair.y) * (1.0 + 0.8 * run)); }`, fhead: '' });
    // (the way a thread runs is the vertex shader's alone)
    m.material.vertexShader = m.material.vertexShader.replace('#define V_ONLY', THREADV); m.material.fragmentShader = m.material.fragmentShader.replace('#define V_ONLY', '');
    const { iA, iB, iTa, iTb, iCol, iAux } = m.at; let i = 0; for (let g = 0; g < N; g++) { const k = ROPE.has(g) ? ROPE.get(g) : -1, S = k < 0 ? S1 : S2, r = RND(g + 101), sd = hue(g), c = sq(sd < 0 ? '#a08f80' : M.groups[sd].col), b = near(X(g), Y(g)), base = r < 0.30 ? 0 : (0.16 + 0.84 * Math.pow((r - 0.30) / 0.70, 2.2)) * (0.55 + 0.7 * RND(b + 900)), p = k < 0 ? [0, 0, 0, 0] : [RP.cx[RP.strand[k]], RP.cy[RP.strand[k]], RP.ox[k], RP.oy[k]];
      for (let j = 0; j < S; j++, i++) { iB.set(p, 4 * i); iTa.set([X(g), Y(g), g], 3 * i); iTb.set([RND(g + 501), base, k < 0 ? 0 : 1], 3 * i); iCol.set([...c, Math.round(255 * RND(b + 700))], 4 * i); iAux[4 * i] = Math.round(255 * j / S); iAux[4 * i + 1] = Math.round(255 * (j + 1) / S); } }
    return add(m);
  })();

  // (a strip of haze also takes light from what lies behind it: FX's threads only add)
  const covers = (m, how) => { const f = m.material; f.fragmentShader = f.fragmentShader.replace('gl_FragColor = vec4(o, 0.0);', `gl_FragColor = vec4(o, ${how});`).replace(/if \(uAR > 0\.5\) \{[^\n]*\n/, '\n'); Object.defineProperty(f, 'blendDst', { configurable: true, enumerable: true, get: () => THREE.OneMinusSrcAlphaFactor, set() {} }); return m; };
  // what the threads lie in: a deep red haze, as thick as the fibre is where you look through it, lit from above and striped with it. One strip along the axis, turned to you
  const HZ = (() => {
    const n = 8, m = FX.threads(set, n, { light: 1, minPx: 0.5, maxPx: 1e5, hot: 0, order: 58, uniforms: own(), head: PLACE + 'varying vec4 vSkin; varying float vVeil;', fhead: 'float veil;', depth: false, move: `{
  float s = mix(-0.30, qRow.y + 0.30, k < 0.5 ? s2.x : s2.y); A = fibre(vec2(0.0), s); B = fibre(vec2(0.0), s + 0.01); Ta = B - A; Tb = Ta; B = A; s2 = vec2(s, s + 1e-4); vec3 T = normalize(Ta), V = normalize(fxEye() - A), S = normalize(cross(V, T)), F = cross(T, S);
  float m = 2.0 * s - 1.0, R = ${RR.toFixed(3)} * (0.965 + 0.055 * (1.0 - m * m)); vSkin = vec4(dot(S, uKey), dot(F, uKey), dot(V, T) / max(length(V - T * dot(V, T)), 0.2) * 0.92 * R / ${(2 * H).toFixed(1)}, max(max(0.8 * qLit.x, qLit.y), max(qLit.z, qMore.x)));
  col = vec3(1.0); light = 1.0; vVeil = smoothstep(0.02, 0.12, qRow.y) * (1.0 - smoothstep(0.80, 0.94, abs(dot(V, T)))) * qOff.w * (1.0 - 0.55 * qEnd.x - 0.4 * qEnd.y); w2 = vec2(R * 1.02); }`, body: `
  { float x0 = vX.x, z = sqrt(max(x, 0.0)), sn = vX.y + vSkin.z * z, sf = vX.y - vSkin.z * z, lo = min(sn, sf), hi = max(sn, sf), in_ = clamp((min(hi, qRow.y) - max(lo, 0.0) + 0.004) / (hi - lo + 0.008), 0.0, 1.0), s = clamp(sn, 0.0, qRow.y), cap = smoothstep(0.0, 0.012, abs(sn - s)), up = clamp((dot(vSkin.xy, vec2(x0, z)) + 0.30) / 1.30, 0.0, 1.0) * (1.0 - 0.8 * cap); vec4 bn = texture2D(qNear, vec2(s, 0.5)); float kp = floor(bn.g * 255.0 + 0.5), livp = tintOf(kp).a * (1.0 - smoothstep(0.0, 0.6, goneOf(leafOf(kp).z)));
    float band = mix(mix(0.24, 0.16 + 1.2 * bn.b, livp), 0.42, cap) * in_, g1 = max(g, 1e-3);
    vec3 h = vec3(0.058, 0.0082, 0.0064) * (z * (0.22 + 0.9 * up)) + vec3(0.070, 0.0165, 0.0112) * (up * up * smoothstep(0.0, 0.35, z)); { float gr = dot(h, vec3(0.45, 0.35, 0.2)); h = mix(h, gr * vec3(1.0, 0.86, 0.78), 0.75 * qMore.z); } veil = vVeil * z * in_; c = c * h * band * vVeil * (1.0 - 0.62 * vSkin.w) / g1 * smoothstep(0.0, 0.05, x); }` });
    for (let i = 0; i < n; i++) { m.at.iAux[4 * i] = Math.round(255 * i / n); m.at.iAux[4 * i + 1] = Math.round(255 * (i + 1) / n); } m.at.iCol.fill(255); covers(m, '0.72 * veil * uAlone'); return add(m);
  })();

  // Light leaves no depth, and the page's lens would blur all of this as the wall behind it: for the lens alone (never in a headset) the two leaves, and the fibre or the rope, are drawn
  // once more as plain shapes, depth and no colour, and so stay as sharp as they are
  const flatly = (e, body) => {
    const m = e.material, i = m.fragmentShader.lastIndexOf('void main('), f = new THREE.ShaderMaterial({ name: 'stack-depth', defines: Object.assign({}, m.defines), uniforms: m.uniforms, vertexShader: m.vertexShader, fragmentShader: `${m.fragmentShader.slice(0, i)}void main() { ${body} gl_FragColor = vec4(0.0); }`, transparent: true, depthWrite: true, colorWrite: false, toneMapped: false });
    set.mats.push(f); e.material = f; e.renderOrder = 900; let on = false; Object.defineProperty(e, 'visible', { configurable: true, get: () => on && f.uniforms.uFin.value < 0.5, set(x) { on = x; } }); return add(e);
  };
  const DL = flatly(FX.links(set, 2, { light: 1, minPx: 0.5, maxPx: 1e5, uniforms: own(), head: PLACE, depth: false, move: `{ vec4 C0 = iB.x < 0.5 ? qL0 : qL1; float R = C0.w * 1.02; A = C0.xyz - vec3(R, 0.0, 0.0); B = C0.xyz + vec3(R, 0.0, 0.0); Ta = vec3(1.0, 0.0, 0.0); Tb = Ta; s2 = vec2(0.0, 1.0); w2 = vec2(R); light = iB.x < 0.5 ? 1.0 : step(0.5, qTwo.x); }` }), 'float a = 2.0 * vX.y - 1.0; if (a * a + vX.x * vX.x > 1.0) discard;');
  DL.at.iB[4] = 1; DL.at.iCol.fill(255);
  const DF = flatly(FX.threads(set, 8, { light: 1, minPx: 0.5, maxPx: 1e5, uniforms: own(), head: PLACE, depth: false, move: `{
  vec3 V0 = normalize(fxEye() - qOff.xyz), T0 = turned(vec3(0.0, 0.0, 1.0)); float al = abs(dot(V0, T0)), ex = 0.03 + 0.24 * al / max(sqrt(1.0 - al * al), 0.35), s = mix(-ex, qRow.y + ex, k < 0.5 ? s2.x : s2.y), e = q01(qEnd.z * 1.25 - 0.12), arc = sin(3.1416 * e); vec3 C1 = vec3((2.0 * s - 1.0) * ${J.rope.half.toFixed(3)}, 0.10 * arc, 0.34 * arc), F0 = fibre(vec2(0.0), s) - qOff.xyz, F1 = fibre(vec2(0.0), s + 0.01) - qOff.xyz;
  A = mix(F0, C1, e); B = A; Ta = mix(F1 - F0, vec3(0.02, 0.0, 0.0), e); Tb = Ta; s2 = vec2(s, s + 1e-4); w2 = vec2(mix(${(RR * 1.03).toFixed(3)}, ${(J.rope.r * 1.1).toFixed(3)}, e)); light = 1.0; }` }), '');
  for (let i = 0; i < 8; i++) { DF.at.iAux[4 * i] = Math.round(255 * i / 8); DF.at.iAux[4 * i + 1] = Math.round(255 * (i + 1) / 8); } DF.at.iCol.fill(255);

  // ================================================================ the walk ==
  // one walker's steps (MUSCLE_DATA.steps): along a line of a layer, over to the same gene in another, home in a low arc. A step takes a unit of stack_walk: first the lines it may
  // take, then the way itself, then a rest. qWalk has a point a step: the gene's place, the layer's slot, how the step from there is made
  const STEPS = `
vec4 stepOf(float n) { return texelFetch(qWalk, ivec2(int(n + 0.5), 0), 0); }
float paceOf(float f, float kind) { return kind > 1.5 ? q01((f - 0.10) / 0.56) : q01((f - 0.24) / 0.60); }
// a place h of the way (0 to 1) of step n
vec3 wayAt(float n, float h) {
  vec4 a = stepOf(n), b = stepOf(n + 1.0); if (a.w > 1.5) { vec3 P = mix(fibre(a.xy, leafOf(a.z).x), fibre(b.xy, leafOf(b.z).x), h); return P + vec3(0.0, 0.17, 0.12) * sin(3.1416 * h); }
  return a.w > 0.5 ? fibre(a.xy, mix(leafOf(a.z).x, leafOf(b.z).x, h)) : fibre(mix(a.xy, b.xy, h), leafOf(a.z).x);
}
`, TRAIL = 6, BITS = 14, FANS = 1200;
  // its trail: the last steps, the line it is on drawn ahead of it. iB.x: how many steps ago, .y: 1 the line ahead
  const WT = (() => {
    const m = FX.threads(set, (TRAIL + 1) * BITS, { light: 1, minPx: 0.9, maxPx: 6, hot: 0.25, order: 61, uniforms: own({ qW: v4() }), head: PLACE + STEPS + 'uniform highp vec4 qW;', move: `{
  float n = floor(qW.x) - iB.x, f = qW.x - floor(qW.x), h = k < 0.5 ? s2.x : s2.y; light = 0.0; A = B = vec3(0.0);
  if (n >= 0.0) { vec4 a = stepOf(n); float now = step(iB.x, 0.5), e = now > 0.5 ? paceOf(f, a.w) : 1.0; if (iB.y > 0.5) e = a.w < 0.5 ? q01(f / 0.24) : 0.0; h = min(h, e); A = wayAt(n, h); B = wayAt(n, h + 0.01); Ta = B - A; Tb = Ta; B = A;
    float age = qW.x - n - h * 0.8; light = s2.x >= e ? 0.0 : max(2e-4, qW.y * (iB.y > 0.5 ? 0.42 * (1.0 - 0.7 * q01((f - 0.8) / 0.2)) : 1.5 * exp(-0.85 * max(age, 0.0)) * (a.w > 1.5 ? 0.75 : 1.0) * (1.0 - smoothstep(${(TRAIL - 1.5).toFixed(1)}, ${(TRAIL - 0.2).toFixed(1)}, age)))); w2 = vec2(iB.y > 0.5 ? 0.0026 : 0.0052 * mix(1.0, 0.4, clamp(age / 5.0, 0.0, 1.0))); }
  col = vec3(1.0, 0.80, 0.55); s2 = vec2(h, h + 1e-4); }` });
    let i = 0; for (let t = 0; t <= TRAIL; t++) for (let j = 0; j < BITS; j++, i++) { m.at.iB[4 * i] = t < TRAIL ? t : 0; m.at.iB[4 * i + 1] = t < TRAIL ? 0 : 1; m.at.iAux[4 * i] = Math.round(255 * j / BITS); m.at.iAux[4 * i + 1] = Math.round(255 * (j + 1) / BITS); } m.at.iCol.fill(255); return add(m);
  })();
  const qW = WT.material.uniforms.qW, qWP = v4();
  // the lines it might take from where it stands (iB.y: the step, seen while it chooses); or, with a gene picked, that gene's lines in every layer (iB.y -1)
  const WF = add(FX.links(set, FANS, { light: 1, minPx: 0.8, maxPx: 3, uniforms: own({ qW }), head: PLACE + 'uniform highp vec4 qW;', depth: false, move: `{
  float x = qW.x - iB.y, g = iB.y < 0.0 ? qRow.x : q01((x + 0.30) / 0.35), dim = iB.y < 0.0 ? 1.0 : (1.0 - 0.85 * q01((x - 0.45) / 0.45)) * qW.y, on; if (iB.y >= 0.0 && (x < -0.30 || x > 0.90)) dim = 0.0;
  float h = k * g; A = onLeaf(mix(iA.xy, iA.zw, h), iB.x, on); float o1; Ta = onLeaf(iA.zw, iB.x, o1) - onLeaf(iA.xy, iB.x, o1); Tb = Ta; B = A; s2 = vec2(h, h + 1e-4);
  col = iB.y < 0.0 ? mix(vec3(1.0, 0.92, 0.82), tintOf(iB.x).rgb, 0.55) : vec3(0.95, 0.74, 0.55); light = on * dim * qOff.w * mix(0.52, 0.20, h) * (iB.y < 0.0 ? 0.8 : 1.0); w2 = vec2(0.0018); }` }));
  // the lamp
  const lampMove = '{ P = qWP.xyz; light *= qWP.w; }', lamp = add(FX.glow(set, 2, { light: 1, fall: 9, order: 63, uniforms: own({ qWP }), head: 'uniform highp vec4 qWP;', move: lampMove })), bulb = add(FX.beads(set, 1, { rough: 0.4, glow: 3.2, uniforms: own({ qWP }), head: 'uniform highp vec4 qWP;', move: '{ P = qWP.xyz; r *= qWP.w; }' }));
  lamp.at.iPos.set([0, 0, 0, 0.15, 0, 0, 0, 0.045]); lamp.at.iCol.set([...sq([1, 0.55, 0.24]), 60, ...sq([1, 0.80, 0.54]), 200]); bulb.at.iPos[3] = 0.0135; bulb.at.iCol.set([...sq(C.walker), 255]);
  // and many like it, each on its own stretch of the same thousand steps: short streaks of the same light
  const MANY = 260, WM = (() => {
    const m = FX.threads(set, MANY * 3, { light: 1, minPx: 0.9, maxPx: 5, hot: 0.4, order: 61, uniforms: own({ qW }), head: PLACE + STEPS + 'uniform highp vec4 qW;', depth: false, move: `{
  float x = mod(iB.x + (qW.x - 12.0) * iB.z + uT * 0.9 * iB.z, 1000.0), n = floor(x), kd = stepOf(n).w, f = x - n, e = paceOf(f, kd), tail = k < 0.5 ? s2.x : s2.y, h = max(0.0, e - (1.0 - tail) * 0.34 * sin(3.1416 * clamp(e, 0.02, 0.98)) - 0.015 * (1.0 - tail));
  A = wayAt(n, h); B = wayAt(n, h + 0.01); Ta = B - A; Tb = Ta; B = A; s2 = vec2(tail, tail + 1e-4); light = step(iB.y, qW.z) * max(2e-4, tail * tail * 0.6 * (kd > 1.5 ? 0.55 : 1.0)); col = vec3(1.0, 0.72, 0.42); w2 = vec2(0.0046 * (0.35 + 0.65 * tail)); }` });
    for (let j = 0; j < MANY; j++) for (let t = 0; t < 3; t++) { const i = 3 * j + t; m.at.iB.set([1000 * RND(j + 1300), (j + 0.5) / MANY, 0.75 + 0.5 * RND(j + 1700), 0], 4 * i); m.at.iAux[4 * i] = 85 * t; m.at.iAux[4 * i + 1] = 85 * (t + 1); } m.at.iCol.fill(255); return add(m);
  })();

  // ================================================================ the field ==
  // other fibres like this one, row behind row to the horizon, each with other layers missing: the haze of each (one strip, striped as the real one is, with its own gaps), and the
  // threads of its bundle
  const FI = []; { let f = 0; for (let r = 9; r >= 0; r--) { const z = -2.7 - 1.8 * r - 0.09 * r * r, half = 2.4 + 0.62 * (3.4 - z), n = Math.ceil(2 * half / 2.8); for (let c = 0; c < n; c++, f++) FI.push([(c + 0.5 - n / 2) * 2.8 + (r % 2 ? 0.9 : -0.5) + 0.3 * (RND(f + 40) - 0.5), -0.72 + 0.26 * (RND(f + 80) - 0.5), z + 0.4 * (RND(f + 120) - 0.5), 0.10 * (RND(f + 160) - 0.5), 0.10 + 0.86 * RND(f + 200), f, r]); } }
  const FMOVE = `
  float fr = q01(qMore.y * 1.9 - 0.9 * (1.0 - iB.w)) * (1.0 - smoothstep(0.55, 0.96, iB.w)), yaw = iA.w; vec3 ax = vec3(cos(yaw), 0.0, sin(yaw)), C0 = iA.xyz; float far = length(C0 - fxSeat());`, FN = FI.length;
  const FH = (() => {
    const m = FX.links(set, FN, { light: 1, minPx: 0.7, maxPx: 1e5, order: 57, uniforms: own(), depth: false, head: PLACE + 'varying vec4 vSkin; flat varying vec4 vF;\nfloat lot(float a, float b) { return fract(sin(a * 12.9898 + b * 78.233) * 43758.5453); }', fhead: 'float veil;', move: `{ ${FMOVE}
  float s = mix(-0.08, 1.08, k); A = C0 + ax * (2.0 * s - 1.0); B = A; Ta = ax; Tb = ax; s2 = vec2(s, s + 1e-4); vec3 V = normalize(fxEye() - A), S = normalize(cross(V, ax)), F = cross(ax, S); vSkin = vec4(dot(S, uKey), dot(F, uKey), dot(V, ax) / max(length(V - ax * dot(V, ax)), 0.2) * 0.21, 0.0); vF = vec4(iB.x, iB.y, fr, 1.0 - exp(-0.115 * max(far - 4.5, 0.0)));
  col = vec3(1.0); light = fr; w2 = vec2(0.42); }`, body: `
  { float x0 = vX.x, z = sqrt(max(x, 0.0)), s = vX.y + vSkin.z * z, up = clamp(dot(vSkin.xy, vec2(x0, z)), 0.0, 1.0); vec4 bn = texture2D(qNear, vec2(s, 0.5)); float kp = floor(bn.g * 255.0 + 0.5), px = fwidth(s), there = step(vF.y, lot(vF.x, kp)), soft = smoothstep(0.004, 0.02, px);
    float band = mix(0.20 + 0.70 * bn.b * bn.b * there, 0.20 + 0.36 * (1.0 - vF.y), soft) * smoothstep(0.0, 0.01, s) * smoothstep(0.0, 0.01, 1.0 - s), hx = fwidth(x0) * 30.0, hq = asin(clamp(x0, -1.0, 1.0)) * 30.0, hair = mix(lot(floor(hq), vF.x), lot(floor(hq) + 1.0, vF.x), smoothstep(0.0, 1.0, fract(hq))); hair = mix(0.25 + 1.5 * hair * hair, 0.75, smoothstep(0.35, 1.2, hx));
    veil = z * vF.z * smoothstep(0.0, 0.01, s) * smoothstep(0.0, 0.01, 1.0 - s); vec3 h = vec3(0.085, 0.017, 0.012) * (z * (0.18 + 0.8 * up)) + vec3(0.13, 0.045, 0.032) * (up * up * smoothstep(0.0, 0.35, z)); c = c * mix(h * band * hair, vec3(0.0200, 0.0104, 0.0078) * z, vF.w) / max(g, 1e-3) * smoothstep(0.0, 0.05, x) * smoothstep(0.0, 0.01, s) * smoothstep(0.0, 0.01, 1.0 - s); }` });
    FI.forEach((f, i) => { m.at.iA.set([f[0], f[1], f[2], f[3]], 4 * i); m.at.iB.set([f[5] + 3, f[4], 0, f[6] / 10], 4 * i); }); m.at.iCol.fill(255); covers(m, '0.8 * veil'); m.material.depthWrite = true; return add(m);
  })();
  const FC = (() => {
    const num = f => (f[6] < 1 ? 34 : f[6] < 2 ? 20 : f[6] < 4 ? 8 : f[6] < 6 ? 3 : 0), n = FI.reduce((a, f) => a + num(f), 0), m = FX.links(set, n, { light: 1, minPx: 0.75, maxPx: 3, uniforms: own(), depth: false, head: PLACE + 'flat varying vec3 vF;\nfloat lot(float a, float b) { return fract(sin(a * 12.9898 + b * 78.233) * 43758.5453); }', move: `{ ${FMOVE}
  A = C0 + ax * (2.0 * k - 1.0) + vec3(0.0, iB.y, iB.z); B = A; Ta = ax; Tb = ax; vF = vec3(floor(iB.x), fract(iB.x), 0.0); col = mix(vec3(0.75, 0.36, 0.28), qCol, step(0.5, iAux.w)); light = fr * exp(-0.30 * max(far - 4.6, 0.0)) * iCol.a * 0.62; w2 = vec2(0.0022 + 0.0003 * far); }`, body: `
  { float s = vX.y; vec4 bn = texture2D(qNear, vec2(s, 0.5)); float kp = floor(bn.g * 255.0 + 0.5), there = step(vF.y, lot(vF.x, kp)), px = fwidth(s); c *= (0.62 + mix(0.55 * bn.b * there, 0.25, smoothstep(0.004, 0.02, px))) * smoothstep(0.0, 0.10, s) * smoothstep(0.0, 0.10, 1.0 - s); }` });
    let i = 0; const mod = M.members[M.MUSCLE]; for (const f of FI) { const c = num(f), core = Math.ceil(0.62 * c); for (let j = 0; j < c; j++, i++) { const g = j < core ? mod[Math.floor((j + 0.5) / core * mod.length)] : Math.floor(RND(i + 5) * N); m.at.iA.set([f[0], f[1], f[2], f[3]], 4 * i); m.at.iB.set([f[5] + 3 + Math.min(0.99, f[4]), RR * Y(g), RR * X(g), f[6] / 10], 4 * i); m.at.iCol.set([255, 255, 255, j < core ? (f[4] > 0.9 ? 50 : 60 + 90 * RND(i + 77)) * (f[6] ? 0.5 : 1) : 60], 4 * i); m.at.iAux[4 * i + 3] = j < core ? 255 : 0; m.at.iAux[4 * i + 2] = 255 * RND(i); } }
    return add(m);
  })();

  // ================================================================ what is lit: the story's own, or what explore mode shows ==
  const OWN = { seeds: M.known[M.MUSCLE], mod: M.members[M.MUSCLE], heat: M.visits(M.MUSCLE), col: C.muscle, gene: -1, layer: M.L_MUSCLE, on: new Uint8Array(LN).fill(1) }; let V = OWN;
  function show(v) {
    V = v || OWN; aGene.fill(0); for (const i of V.seeds) aGene[4 * i] = 255; for (const i of V.mod) aGene[4 * i + 1] = 255; 
    // (a walk run here: its own visits fall off so fast that only its start would show; the thirtieth most visited, and all above it, are drawn as full)
    if (V.heat) { const top = V === OWN ? 1 : Math.max(1e-6, Float32Array.from(V.heat).sort()[N - 30]); for (let i = 0; i < N; i++) aGene[4 * i + 2] = Math.round(255 * Math.min(1, V.heat[i] / top)); } if (V === OWN) aGene[4 * TT + 3] = 255; tGene.needsUpdate = true;
    for (let k = 0; k < LN; k++) aLeaf[4 * (LN + k) + 3] = V.on[ORDER[k]] ? 1 : 0; tLeaf.needsUpdate = true; q.qCol.value.set(...FX.lin(V.col)); q.qMore.value.z = V === OWN || !V.mod.length ? 0 : 1; q.qMore.value.w = V === OWN ? 0 : clamp(Math.sqrt(240 / Math.max(20, V.mod.length)) - 0.8, 0, 1.1); fill(); fans();
  }
  // the row's own links: in every layer some of all, and those between genes of what is picked, as many as there is room for
  const IN = new Uint8Array(N), HIT = new Int32Array(60000);
  function fill() {
    const { iA, iB, iCol, iAux } = LR.at; for (let g = 0; g < N; g++) IN[g] = aGene[4 * g + 1] ? 1 : 0; let i = 0, full = 0; for (let k = 2; k < LN; k++) if (M.full[ORDER[k]]) full++; const each = Math.floor(LRN / full), put = (k, a, b, m, w) => { iA[4 * i] = X(a); iA[4 * i + 1] = Y(a); iA[4 * i + 2] = X(b); iA[4 * i + 3] = Y(b); iB[4 * i] = k; iB[4 * i + 1] = m; iB[4 * i + 2] = w; iB[4 * i + 3] = Math.min(1, Math.hypot(X(a) - X(b), Y(a) - Y(b)) * 1.6); i++; };
    for (let k = 2; k < LN; k++) { const P = M.links(ORDER[k]), n = P.length / 2; if (!n) continue; let own_ = 0, all = 0; if (V.mod.length) for (let e = 0; e < n; e++) if (IN[P[2 * e]] & IN[P[2 * e + 1]]) { HIT[all++] = e; if (all === HIT.length) break; }
      for (let c = 0, nth = Math.max(1, all / Math.floor(each * 0.5)); c < all; c += nth) { const e = HIT[Math.floor(c)]; put(k, P[2 * e], P[2 * e + 1], 1, 0.6); own_++; } const rest = Math.min(each - own_, n), st = n / rest; for (let e = 0; e < rest; e++) { const j = Math.floor((e + 0.5) * st); put(k, P[2 * j], P[2 * j + 1], 0, 0.55 + 0.45 * RND(e + 9 * k)); } }
    LR.geometry.instanceCount = i; iCol.fill(255); for (let e = 0; e < i; e++) iAux[4 * e + 1] = 255; LR.sent();
  }
  // the lines from one gene: those the walker may choose from at each of its first steps, or all of the picked gene's
  function fans() {
    const { iA, iB, iCol, iAux } = WF.at; let i = 0; const put = (k, a, b, n) => { if (i >= FANS) return; iA[4 * i] = X(a); iA[4 * i + 1] = Y(a); iA[4 * i + 2] = X(b); iA[4 * i + 3] = Y(b); iB[4 * i] = k; iB[4 * i + 1] = n; i++; };
    const star = (g, l, most, ok, n) => { const { off, nb } = M.adj(l), L = []; for (let j = off[g]; j < off[g + 1]; j++) if (!ok || ok(nb[j])) L.push(nb[j]); const st = Math.max(1, L.length / most); for (let j = 0; j < L.length; j += st) put(SLOT[l], g, L[Math.floor(j)], n); };
    if (V.gene >= 0) { star(V.gene, V.layer, 60, null, -1); let full = 0; for (let l = 0; l < LN; l++) if (M.full[l] && M.deg(V.gene, l)) full++; const most = Math.max(4, Math.floor((FANS - 70) / Math.max(1, full))); for (let l = 0; l < LN; l++) if (l !== V.layer && M.full[l]) star(V.gene, l, most, null, -1); }
    else if (V === OWN) { const is = new Set(OWN.mod); for (let n = 0; n < 40; n++) if (W.kind[n] === 0) star(W.gene[n], W.layer[n], 26, x => is.has(x), n); }
    WF.geometry.instanceCount = i; iCol.fill(255); for (let e = 0; e < i; e++) iAux[4 * e + 1] = 255; WF.sent();
  }
  show(null);

  // rowAt and the turn once more, for what the page asks after: the lamp, the names' places, a gene's
  const PO = [0, 0, 0], WP = [0, 0, 0], p0 = [0, 0, 0], p1 = [0, 0, 0];
  function rowJS(x, y, u, o, t) { const m = 2 * u - 1, b = RR * (0.965 + 0.055 * (1 - m * m)), r = q.qRow.value, px = x * b + r.x * 0.012 * Math.sin(2.6 * u + 0.4 + 0.11 * t), pz = H - 2 * H * u; o[1] = y * b + r.x * (0.016 * Math.sin(3.4 * u - 0.5 + 0.13 * t) - 0.004); o[0] = r.w * px - r.z * pz; o[2] = r.z * px + r.w * pz; return o; }
  function update(S, t) {
    const all = S.stack_all, inRow = s01(all / 0.13), two = S.stack_two, slide = s01((two - 0.04) / 0.52), r = lerp(R0, R2, s01(two / 0.4)), a = Math.PI / 2 * s01(S.stack_turn), rp = S.stack_rope, back = s01(1.5 * rp);
    q.qRow.value.set(inRow, clamp((all - 0.10) / 0.86, 0, 1), Math.sin(a), Math.cos(a));
    q.qL0.value.set(-X2 * s01(two / 0.45), 0, 0, r); q.qL1.value.set(lerp(q.qL0.value.x, X2, slide), 0, 0.30 * Math.sin(Math.PI * slide), r);
    q.qOff.value.set(0, -0.62 * back, -1.1 * back, 1 - s01(1.6 * rp)); q.qTwo.value.set(s01(two / 0.10), clamp((two - 0.56) / 0.44, 0, 1), clamp((two - 0.30) / 0.28, 0, 1), s01((two - 0.02) / 0.4) * (1 - inRow));
    const few = 1 - 0.35 * s01((S.stack_out - 0.9) / 0.07);
    q.qLit.value.set(S.stack_seeds * (1 - S.stack_mod), S.stack_worn * (1 - S.stack_mod), S.stack_mod * few, S.stack_gold); q.qEnd.value.set(S.stack_out, s01((S.stack_out - 0.89) / 0.08), rp, S.stack_one);
    // the walk: where the lamp is (as wayAt and paceOf have it), which layers it is between
    const w = S.stack_walk, wk = s01(w * 8) * (1 - s01(3 * S.stack_mod)) * inRow, many = Math.min(s01((w - 12) / 14), s01(5 * S.stack_worn)); qW.value.set(w, wk, many * wk, 0); q.qMore.value.x = 0.85 * wk; q.qMore.value.y = S.stack_field; qWP.value.w = wk;
    if (wk > 0) { const n = Math.min(W.n - 1, Math.floor(w)), f = w - n, kd = W.kind[n], e = kd === 2 ? s01((f - 0.10) / 0.56) : s01((f - 0.24) / 0.60), a = W.gene[n], b = W.gene[n + 1], ka = SLOT[W.layer[n]], kb = SLOT[W.layer[n + 1]];
      if (kd === 2) { rowJS(X(a), Y(a), U[ka], p0, t); rowJS(X(b), Y(b), U[kb], p1, t); const h = Math.sin(Math.PI * e); WP[0] = lerp(p0[0], p1[0], e); WP[1] = lerp(p0[1], p1[1], e) + 0.17 * h; WP[2] = lerp(p0[2], p1[2], e) + 0.12 * h; } else rowJS(lerp(X(a), X(b), e), lerp(Y(a), Y(b), e), lerp(U[ka], U[kb], e), WP, t);
      qWP.value.x = WP[0]; qWP.value.y = WP[1]; qWP.value.z = WP[2]; const calm = wk * (1 - 0.8 * many), to = ka === kb ? 0 : s01((e - 0.6) / 0.4); q.qAt.value.set(ka, kb, calm * (1 - to), calm * to); } else q.qAt.value.set(-9, -9, 0, 0);
    WT.visible = bulb.visible = lamp.visible = wk > 0.002; WM.visible = many * wk > 0.002; WF.visible = V.gene >= 0 ? all > 0.1 && rp < 0.99 : wk > 0.002 && w < 41; FH.visible = FC.visible = S.stack_field > 0.002;
    BD.visible = rp < 0.99; LA.visible = S.stack_one > 0.001 && rp < 0.99; LA.geometry.instanceCount = inRow > 0.999 ? rowPieces.n : rowPieces.all;
    RM_.visible = rp < 0.99; LR.visible = TH.visible = HZ.visible = DF.visible = all > 0.1; DL.visible = inRow < 0.5; if (rp > 0.99) LR.visible = false;
  }

  // ================================================================ what explore mode acts through ==
  // the thread a ray (world) meets first (a lit one sooner than a dark one before it), or, through the row's front leaf, the light there; with a leaf or two on show, the light on one of them
  const inv = new THREE.Matrix4(), O = new THREE.Vector3(), D = new THREE.Vector3();
  function pick(rc) {
    set.group.updateWorldMatrix(true, false); inv.copy(set.group.matrixWorld).invert(); O.copy(rc.ray.origin).applyMatrix4(inv); D.copy(rc.ray.direction).transformDirection(inv); let best = -1, near = 1;
    if (flat()) { for (const L of [q.qL0.value, q.qL1.value]) { if (L === q.qL1.value && q.qTwo.value.x < 0.5) continue; const s = (L.z - O.z) / D.z, x = (O.x + s * D.x - L.x) / L.w, y = (O.y + s * D.y) / L.w; if (s > 0) for (let i = 0; i < N; i++) { const d = Math.hypot(X(i) - x, Y(i) - y) / 0.034; if (d < near) { near = d; best = i; } } } return best; }
    // (into the row's frame, its cross-section x and y, its axis z)
    const s = q.qRow.value.z, c = q.qRow.value.w, ox = c * O.x + s * O.z, oz = -s * O.x + c * O.z, dx = c * D.x + s * D.z, dz = -s * D.x + c * D.z, dd = dx * dx + D.y * D.y;
    if (oz > H && dz < 0) { const v = (H - oz) / dz, x = ox + v * dx, y = O.y + v * D.y, b = 0.965 * RR, sx = 0.012 * Math.sin(0.4), sy = 0.016 * Math.sin(-0.5) - 0.004; for (let i = 0; i < N; i++) { const d = Math.hypot(b * X(i) + sx - x, b * Y(i) + sy - y) / 0.014; if (d < near) { near = d; best = i; } } if (best >= 0) return best; }
    near = 1e9; for (let i = 0; i < N; i++) { const x = RR * X(i) - ox, y = RR * Y(i) - O.y; let v = dd > 1e-6 ? (x * dx + y * D.y) / dd : 0; const z = oz + v * dz; if (Math.abs(z) > H && Math.abs(dz) > 1e-6) v = ((z > 0 ? H : -H) - oz) / dz; if (v <= 0) continue;
      const lit = (aGene[4 * i] && q.qLit.value.x > 0.5) || (aGene[4 * i + 1] && q.qLit.value.z > 0.5) || (i === TT && q.qLit.value.w > 0.5), d = Math.hypot(x - v * dx, y - v * D.y) / 0.012 * (lit ? 0.5 : 1), far = v + 0.12 * d - (lit ? 0.6 : 0); if (d < 1 && far < near) { near = far; best = i; } }
    return best;
  }
  const flat = () => q.qRow.value.x < 0.5, pos = i => { if (flat()) { const L = q.qL0.value; PO[0] = L.x + L.w * X(i); PO[1] = L.y + L.w * Y(i); PO[2] = L.z; return PO; } return rowJS(X(i), Y(i), 0, PO, 0); };
  const clear = S => 1 - s01(3 * S.stack_rope), A1 = [0, 0, 0], A2 = [0, 0, 0], A3 = [0, 0, 0], walking = (k, a, b) => ({ text: () => [T(k), ''], at: 'walker', cls: 'amb', alpha: S => s01(5 * (S.stack_walk - a)) * (1 - s01(6 * (S.stack_walk - b))) }), sm = (() => { let x = 0, y = 0; for (const i of OWN.seeds) { x += X(i); y += Y(i); } return [x / OWN.seeds.length, y / OWN.seeds.length]; })();
  const V1 = J.disc.view, V2 = J.rope.view;
  return Object.assign(set, {
    params: { stack_one: 0, stack_two: 0, stack_all: 0, stack_turn: 0, stack_gold: 0, stack_seeds: 0, stack_walk: 0, stack_worn: 0, stack_mod: 0, stack_out: 0, stack_field: 0, stack_rope: 0 }, mood: { top: '#0f0b0a', low: '#060404', pool: '#2e211c', size: 0.72, up: 0.04 }, update,
    cam: { default: [-14, 10, 3.3, 0, 0, 0], one: V1, two: [0, 6, 3.4, 0, 0, 0], row: [-38, 16, 3.4, 0, 0, 0], side: [-21, 12, 3.1, 0, 0, 0], gold: [-20, 10, 2.7, 0, 0.02, 0], walk: [-32, 14, 3.0, 0, 0, 0], close: [-50, 16, 2.0, -0.55, 0.05, 0], module: [-18, 10, 2.8, 0, 0, 0], out: [-24, 14, 3.3, 0, 0, 0], field: [-20, 16, 5.3, 0.1, 0.22, -0.9], rope: V2 },
    anchors: { one: [0, 0, 0], row: [0.1, 0.52, 0], gold: () => { rowJS(X(TT), Y(TT), 1.03, A1, 0); A1[1] += 0.03; return A1; }, seeds: () => { rowJS(sm[0], sm[1], 1.04, A2, 0); A2[1] += 0.05; return A2; }, walker: () => { A3[0] = WP[0]; A3[1] = WP[1] + 0.085; A3[2] = WP[2]; return A3; }, muscle: [-0.56, 0.60, 0], heart: [0.56, 0.60, 0], first: [0.70, 0.74, 0] },
    labels: [{ text: () => [T('lbl.muscleLayer'), ''], at: 'first', alpha: S => s01(3 * S.stack_one - 1) * (1 - s01(4 * S.stack_two)) }, { text: () => [T('lbl.muscle'), ''], at: 'muscle', alpha: S => s01(3 * S.stack_two - 1.6) * (1 - s01(14 * S.stack_all)) }, { text: () => [T('lbl.heart'), ''], at: 'heart', alpha: S => s01(3 * S.stack_two - 1.6) * (1 - s01(14 * S.stack_all)) }, { text: () => [T('lbl.titin'), ''], at: 'gold', cls: 'amb', alpha: S => s01(3 * S.stack_gold - 1.6) * clear(S) },
      { text: () => [T('lbl.seeds'), ''], at: 'seeds', alpha: S => S.stack_seeds * (1 - s01(5 * S.stack_walk)) * (1 - S.stack_mod) * (V === OWN ? 1 : 0) }, walking('lbl.line', 0.12, 0.88), walking('lbl.across', 1.12, 1.88), walking('lbl.homeward', 3.05, 3.80), { text: () => [T('lbl.module'), ''], at: 'row', alpha: S => s01(3 * S.stack_mod - 2) * (1 - s01(8 * S.stack_out)) * clear(S) * (V === OWN ? 1 : 0), minor: true }],
    controls: [{ key: 'view', label: T('ctl.view'), options: [['side', T('ctl.stack.side')], ['row', T('ctl.stack.row')], ['one', T('ctl.stack.one')], ['two', T('ctl.stack.two')]] }, { key: 'lit', label: T('ctl.stack.lit'), options: [['mod', T('ctl.stack.mod')], ['seeds', T('ctl.stack.seeds')], ['walk', T('ctl.stack.walk')], ['worn', T('ctl.stack.worn')], ['gold', T('ctl.stack.gold')], ['none', T('ctl.none')]] }, { key: 'gone', label: T('ctl.stack.gone'), options: [['no', T('ctl.stack.no')], ['half', T('ctl.stack.half')], ['most', T('ctl.stack.most')]] }],
    explore(c) { const v = c.view, l = c.lit, row = v === 'side' || v === 'row' ? 1 : 0; return { stack_one: 1, stack_two: v === 'two' || row ? 1 : 0, stack_all: row, stack_turn: v === 'side' ? 1 : 0, stack_mod: l === 'mod' && row ? 1 : 0, stack_seeds: (l === 'seeds' || l === 'walk') && row ? 1 : 0, stack_walk: l === 'walk' && row ? 0.001 + (c.t * 0.6) % 1000 : 0, stack_worn: l === 'worn' && row ? 1 : 0, stack_gold: l === 'gold' ? row : 0.35 * row, stack_out: !row || c.gone === 'no' ? 0 : c.gone === 'half' ? 0.5 : 0.86, stack_field: 0, stack_rope: 0 }; },
    api: () => ({ show, pick, pos }),
  });
};
SETS.stack.prep = ms => MODELS.prep('stack', ms) && MUSCLE_DATA.prep(ms);
{ const J = MUSCLE_DATA.join, wide = [0, 0, 1.0, 0, 0, 0]; SETS.stack.fit = { one: J.disc.fit, two: [0, 0, 1.45, -0.08, 0, 0], row: [0, 0, 0.6, 0, 0, 0], side: [0, 0, 1.45, -0.06, 0, 0], walk: [0, 0, 1.6, 0, 0, 0], module: [0, 0, 1.8, 0, 0, 0], out: [0, 0, 1.2, 0, 0, 0], field: wide, gold: [0, 0, 1.8, 0, 0, 0], close: [0, 0, 0.2, -0.05, 0, 0], rope: J.rope.fit }; }
SETS.stack.narrow = { one: 1.25, two: 1.4, side: 1.4, walk: 1.4, module: 1.4, out: 1.4, rope: 1.4 };
