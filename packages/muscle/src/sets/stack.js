// The network of 71 layers (notes/stack.md): leaves of dark glass, one a layer, with a light for each gene, always at the same place, and the lines of one kind of evidence rising over them in arcs.
// First one leaf, then the heart's over it, then floor on floor; all 71 in a tower; the tower laid down, a thread drawn through every copy of a gene; the threads swell to the fibres of a
// muscle; the walk over three of the floors; what it wears; the module; whole leaves pulled out; many such rows; the band falling apart, and drawn out as a rope.
// Where each leaf stands is worked out here (update) and handed to the shaders as one small picture, 71 points wide (tLeaf); everything else they do themselves. The row: its axis goes up
// (a tower) or, turned, along the world's x, the first layer at the left, a gene's x towards you.
SETS.stack = function (K) {
  const { THREE, clamp, lerp } = K, set = K.newSet('stack'), M = MUSCLE_DATA, J = M.join, C = M.colours, N = M.N, LN = M.LN, R0 = J.disc.r, RT = 0.42, FN = 6, fx = FX.of(set), PI = Math.PI;
  const s01 = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }, out3 = x => { x = 1 - clamp(x, 0, 1); return 1 - x * x * x; }, sq = c => (Array.isArray(c) ? c : FX.lin(c)).map(x => Math.round(255 * Math.sqrt(clamp(x, 0, 1)))), low = q => (q ? 31 - Math.clz32(q & -q) : -1);
  const HUE = new Map(); M.sites.forEach(s => s.genes.forEach((g, i) => HUE.set(g, s.group[i]))); const hue = i => (HUE.has(i) ? HUE.get(i) : low(M.genes[i].seed));
  const RND = i => { const x = Math.sin(i * 12.9898 + 4.1414) * 43758.5453; return x - Math.floor(x); }, X = i => M.pos[2 * i], Y = i => M.pos[2 * i + 1], v4 = (x = 0, y = 0, z = 0, w = 0) => ({ value: new THREE.Vector4(x, y, z, w) }), v3 = c => ({ value: new THREE.Vector3(...c) }), F = (x, n = 4) => x.toFixed(n);
  const A = k => MODELS.arr('stack', k), arc = len => 0.010 + 0.30 * len * (0.35 + 0.65 * len);   // (arc: how high a link of this length rises; arcOf in the shaders)

  // ================================================================ the row's order ==
  // the six floors we walk through first; then tissue by tissue what binds there and what is switched on together there, the five about no tissue spread between. No gap is quite like the next
  const FLOORS = ['ppi_skeletal_muscle', 'ppi_heart', 'ppi_brain', 'ppi_kidney', 'coex_HRA', 'HP'], LAST = 'ppi_small_intestine';
  const TISSUES = [['', 'SMU HRV'], ['prostate', 'PRS'], ['pancreas', 'PNC'], ['salivary_gland', 'MSG'], ['testes', 'TST'], ['uterus', 'UTR VGN'], ['lymph_nodes', 'LCL'], ['adrenal_gland', 'ARG'], ['=reactome_copathway'], ['', 'ITI CLT CLS'], ['', 'BRO BRC'], ['', 'KDN ATC'],
    ['amygdala', 'BRB'], ['liver', 'LVR'], ['=MP'], ['dorsal_root_ganglia', 'TNV'], ['stomach', 'STM GEJ'], ['core', 'core'], ['=drugs_NedRex'], ['lung', 'LNG EMC'], ['bone_marrow', 'WBL'], ['mammary_gland', 'BST'], ['ovary', 'OVR EMS'], ['adipose_tissue', 'ADS ADV'], ['=co-essential'], ['pituitary_gland', 'PIT'], ['hypothalamus', 'THY'], ['spleen', 'SPL'], ['placenta', 'ATT ATA'], ['bone', 'SKN FIB']];
  const ORDER = [], U = new Float32Array(LN), SLOT = new Uint8Array(LN);
  { const ix = new Map(M.layers.map((L, l) => [L.key, l])), gap = [], add = (k, g) => { if (ix.has(k) && k !== LAST && !ORDER.includes(ix.get(k))) { ORDER.push(ix.get(k)); gap.push(g); } }; FLOORS.forEach(k => add(k, 1));
    for (const [a, b] of TISSUES) { if (a[0] === '=') { add(a.slice(1), 1.12); continue; } if (a) add('ppi_' + a, 1.2); (b || '').split(' ').forEach((t, i) => add('coex_' + t, i ? 0.9 : 0.8)); } M.layers.forEach(L => add(L.key, 1)); ORDER.push(ix.get(LAST)); gap.push(1);
    let s = 0; for (let k = 0; k < LN; k++) { if (k) s += gap[k] * (0.90 + 0.20 * RND(k + 7)); U[k] = s; SLOT[ORDER[k]] = k; } for (let k = 0; k < LN; k++) U[k] /= s; }
  // when each is pulled out: by lot, one fixed lot. A few (7, two and three of them neighbours, so that a gap is a hole), half (36), nearly all (62), and at the very end all but two
  const LUCK = 37, STAGE = new Uint8Array(LN), LOSE = new Float32Array(LN); { const few = [17, 18, 31, 32, 33, 52, 53], rest = Array.from({ length: LN }, (_, k) => k).filter(k => !few.includes(k) && k !== 0 && k !== LN - 1).sort((a, b) => RND(a + 31) - RND(b + 31)), stay = [9, 23, 28, 41, 47, 60, 64], L = few.concat(rest.filter(k => !stay.includes(k)), stay);
    L.forEach((k, i) => { STAGE[k] = i < 7 ? 1 : i < 36 ? 2 : i < 62 ? 3 : 4; LOSE[k] = i < 36 ? 0.004 + 0.43 * i / 36 : i < 62 ? 0.505 + 0.29 * (i - 36) / 26 : 0.862 + 0.045 * (i - 62) / 7; }); LOSE[0] = 1.2; LOSE[LN - 1] = 1.1; }

  // ================================================================ what the shaders read ==
  // tLeaf, a point a layer, five rows: 0 where its middle stands, its radius; 1 how it leans (an axis times an angle, in the leaf), how high its hills are, whether it is there; 2 its edge's
  // light, its ground's light, its veins' share, how far the leaf itself has spread (above 1: how far it is only a hoop); 3 its tint, which veins it has; 4 the way of the threads there: how far along the axis, their spread, aside
  const TINT = { ppi: '#9ecfd6', coex: '#dcbf9c', pheno: '#f07d78', path: '#dcb765', drug: '#c08d6a', ess: '#aba0c8' }, OWNT = ['#8adfee', '#f29be0', '#93a4ff', '#b3d780'];
  // (a layer of its own question, so a shade of its own: cool ones where proteins bind, warm ones where genes are switched on together)
  const KIN = { ppi: ['#8fdcee', '#7fb0f4', '#8ee4cc', '#a9a6f4'], coex: ['#f0bd80', '#ee957e', '#dc94cf', '#ecd488', '#f0a99a'] }, tintOf = k => { const c = M.layers[ORDER[k]].cat, f = KIN[c]; return FX.lin(k < 4 ? OWNT[k] : f && k > 5 ? f[(k * 7) % f.length] : TINT[c]); };
  const tex = (a, w, h, f, t) => { const x = new THREE.DataTexture(a, w, h, f, t); x.minFilter = x.magFilter = THREE.NearestFilter; x.needsUpdate = true; return x; }, pic = (a, s) => { const x = new THREE.DataTexture(a, s, s, THREE.RGBAFormat, THREE.UnsignedByteType); x.magFilter = THREE.LinearFilter; x.minFilter = THREE.LinearMipmapLinearFilter; x.generateMipmaps = true; x.anisotropy = 8; x.needsUpdate = true; return x; };
  const ROWS = 5, aL = new Float32Array(4 * LN * ROWS), aWas = new Float32Array(aL.length), tLeaf = tex(aL, LN, ROWS, THREE.RGBAFormat, THREE.FloatType), aTint = new Float32Array(3 * LN), aOn = new Float32Array(LN).fill(1), aVein = new Float32Array(LN);
  for (let k = 0; k < LN; k++) { const L = M.layers[ORDER[k]]; aTint.set(tintOf(k), 3 * k); aVein[k] = !M.count[ORDER[k]] ? 0 : L.cat === 'coex' ? 2 : L.cat === 'pheno' ? 3 : 1; }
  const aGene = new Uint8Array(4 * N), aKnot = new Uint8Array(N * LN); for (let k = 0; k < LN; k++) { const P = M.links(ORDER[k]), d = new Uint16Array(N); for (let j = 0; j < P.length; j++) d[P[j]]++; for (let i = 0; i < N; i++) aKnot[i * LN + k] = d[i] ? Math.min(255, 58 + 34 * Math.log2(d[i])) : 0; }
  // the walks: row 0 the one the camera watches, on two floors (data/stack.bin), row 1 the one through all layers (MUSCLE_DATA.steps); a point a step: the gene's place, the leaf, how the step from there is made
  const W = M.steps, W3 = { n: 1024, gene: A('wgene'), slot: A('wslot'), kind: A('wkind') }, aWalk = new Float32Array(4 * 1025 * 2); for (let k = 0; k <= 1024; k++) { aWalk.set([X(W3.gene[k]), Y(W3.gene[k]), W3.slot[k], W3.kind[k]], 4 * k); aWalk.set([X(W.gene[k]), Y(W.gene[k]), SLOT[W.layer[k]], k < W.n ? W.kind[k] : 0], 4 * (1025 + k)); }
  const LS = 256, aLit = new Uint8Array(4 * LS * LS), tLit = pic(aLit, LS), HILL = A('ground'), HS = MODELS.meta('stack').size;
  const tGene = tex(aGene, N, 1, THREE.RGBAFormat, THREE.UnsignedByteType), tKnot = tex(aKnot, LN, N, THREE.RedFormat, THREE.UnsignedByteType), tWalk = tex(aWalk, 1025, 2, THREE.RGBAFormat, THREE.FloatType);
  const q = { qLeaf: { value: tLeaf }, qGene: { value: tGene }, qKnot: { value: tKnot }, qWalk: { value: tWalk }, qGround: { value: pic(HILL, HS) }, qVeins: { value: pic(A('veins'), HS) }, qLitT: { value: tLit }, qRot: { value: new THREE.Matrix3() }, qOff: v4(0, 0, 0, 1), qLit: v4(), qEnd: v4(), qTwo: v4(), qMore: v4(), qHead: v4(1, 0, 0, 0), qGl: v4(1, 1, 0, 0), qPool: v4(0, 0, -9, 0), qW: v4(), qWave: v4(-1), qThin: { value: 1 }, qChg: v4(), qBody: v4(), qCol: v3(FX.lin(C.muscle)), qHome: v3(FX.lin(C.muscle)), qSlot: { value: new Float32Array(FN) } };
  const HEAD = `
uniform highp sampler2D qLeaf, qGene, qKnot, qWalk, qGround, qVeins, qLitT; uniform highp mat3 qRot;   // (its columns: a gene's x, a gene's y, the axis)
uniform highp vec4 qOff, qLit, qEnd, qTwo, qChg, qBody, qMore, qHead, qGl, qPool, qW, qWave; uniform highp vec3 qCol, qHome; uniform highp float qSlot[${FN}], qThin;
// qOff: the row's place, its light. qLit: known, worn, module, titin. qEnd: how far the module's body has come apart, the rope, the first links, the swell to a muscle.
// qBody: how far the module's threads are gathered to a body, how thick they are, how far the leaves are only hoops round it, half the row's length. qTwo: how few of the threads show, the lines the heart takes over, how far the light has run along the muscle's stripes, how dim the genes stand while the lines change
// qChg: the change from the muscle's lines to the heart's: how grey what stays has gone, how far those are that go, how far the new ones have come, how much light runs along them
// qMore: the walk's dusk, the field, something else than the story's own picked, its gain. qHead: how far the threads are drawn, their light at rest, the open floors, titin drawn out. qGl: the ground's lights, veins, known, worn
// qThin: how many of the first two leaves' lines are drawn. qPool: the walker's gene place, leaf, light. qW: the walker's step, light, how many others, which walk
float q01(float x) { x = clamp(x, 0.0, 1.0); return x * x * (3.0 - 2.0 * x); }
vec4 lf(float k, int r) { return texelFetch(qLeaf, ivec2(int(k + 0.5), r), 0); }
vec4 geneOf(float i) { return texelFetch(qGene, ivec2(int(i + 0.5), 0), 0); }
const vec3 WARM = vec3(1.0, 0.44, 0.13), LAMP = vec3(1.0, 0.76, 0.48), RUN = vec3(1.0, 0.60, 0.28);
// the walker's light over the field: how bright it is at a place just now, and whether it has been there (qWave: how far out the ring is, by doublings; whether it has gone over all once)
vec2 waveAt(vec3 p, float lag) { float d = qWave.x + lag - log2(1.0 + length(vec2(0.75 * p.x, p.z)) / 2.5); return vec2(d > 0.0 ? exp(-3.4 * d) : exp(-60.0 * d * d), max(q01(2.0 * d), qWave.y)); }
`, PLACE = HEAD + `
float hill(vec2 g) { return textureLod(qGround, 0.5 + g * ${F(0.5 / 1.04, 6)}, 0.0).a; }
vec3 lean(vec2 d, vec3 p) { float a = length(d); if (a < 1e-3) return p; d /= a; float t = dot(p.xy, d), s = sin(a), c = cos(a); p.xy += d * (t * c - p.z * s - t); p.z = t * s + p.z * c; return p; }
// a point of leaf k: g in the leaf (radius 1), h over its ground (in its radii)
vec3 onLeaf(vec2 g, float k, float h) { vec4 a = lf(k, 0), b = lf(k, 1); return a.xyz + qRot * (lean(b.xy, vec3(g, h + b.z * hill(g))) * a.w); }
// a place g of the bundle, s along it (0 the first layer, 1 the last)
// the known genes light one after another
float known(float id) { return qLit.x > 0.999 ? 1.0 : q01(qLit.x * 3.0 - 2.0 * fract(id * 0.618)); }
vec4 spine(float s) { float x = clamp(s, 0.0, 1.0) * ${F(LN - 1, 1)}, i = min(floor(x), ${F(LN - 2, 1)}); return mix(lf(i, 4), lf(i + 1.0, 4), x - i); }
vec3 axisAt(vec2 g, float s) { vec4 a = spine(s); return qRot * vec3(g * a.y + a.zw, a.x) + qOff.xyz; }
float arcOf(float len) { return 0.010 + 0.30 * len * (0.35 + 0.65 * len); }
// how much of the lamp's light comes down to a place in the bundle, and how much of what is there comes out to the eye
vec2 inside(vec2 g, vec3 E) {
  vec2 l = vec2(dot(qRot[0], uKey), dot(qRot[1], uKey)), e = vec2(dot(qRot[0], E), dot(qRot[1], E)); l /= max(length(l), 1e-3); e /= max(length(e), 1e-3); float h = max(1.0 - dot(g, g), 0.0), x = dot(g, l), y = dot(g, e);
  return exp(-vec2(1.25 * (sqrt(x * x + h) - x), 0.55 * (sqrt(y * y + h) - y)));
}
`;
  // (a piece with one end too dim to be drawn and the other not would be drawn across the whole eye: both or none)
  const BOTH = 'if (light > 0.0) light = max(light, 2e-4);', own = more => Object.assign({}, q, more), add = m => { set.group.add(m); return m; };
  // a link of several pieces: FX's straight one with more corners along it, so that it can bend (its move says where the point k of it is)
  const strip = (m, n) => { const g0 = m.geometry, g = new THREE.InstancedBufferGeometry(), P = [], I = []; for (let i = 0; i <= n; i++) P.push(2 * i / n - 1, -1, 0, 2 * i / n - 1, 1, 0); for (let i = 0; i < n; i++) I.push(2 * i, 2 * i + 2, 2 * i + 1, 2 * i + 1, 2 * i + 2, 2 * i + 3); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I);
    for (const k in g0.attributes) if (k !== 'position') g.setAttribute(k, g0.attributes[k]); g.instanceCount = g0.instanceCount; g.boundingSphere = g0.boundingSphere; m.geometry = g; for (const c of m.children) c.geometry = g; return m; };

  // the same pieces, only those of a list; and a second thing drawn with the same material and, under the page's lens, the same depth
  const some = (g0, L) => { const g = new THREE.InstancedBufferGeometry(); g.index = g0.index; for (const k in g0.attributes) { const a = g0.attributes[k], c = a.itemSize; if (!a.isInstancedBufferAttribute) { g.setAttribute(k, a); continue; } const to = new a.array.constructor(L.length * c); L.forEach((e, j) => { for (let i = 0; i < c; i++) to[c * j + i] = a.array[c * e + i]; }); g.setAttribute(k, new THREE.InstancedBufferAttribute(to, c, a.normalized)); } g.instanceCount = L.length; g.boundingSphere = g0.boundingSphere; return g; };
  const alike = (g0, n) => { const g = new THREE.InstancedBufferGeometry(); g.index = g0.index; for (const k in g0.attributes) g.setAttribute(k, g0.attributes[k]); g.instanceCount = n; g.boundingSphere = g0.boundingSphere; return g; };
  const twinOf = (m, g, gd, when) => { const e = new THREE.Mesh(g, m.material); e.frustumCulled = false; e.renderOrder = m.renderOrder; const d = m.children[0]; if (d && gd) { const w = new THREE.Mesh(gd, d.material); w.frustumCulled = false; w.renderOrder = d.renderOrder; Object.defineProperty(w, 'visible', { configurable: true, get: () => d.visible && (!when || when()), set() {} }); e.add(w); } return add(e); };

  // (under the lens a line's depth is drawn wide enough, w, that no pixel of it is missed: it would come out dotted; and a dim line, under so much, has none: it would only cut a dark one into the blur behind it)
  const wideDeep = (m, w, dim) => { const d = m.children[0].material, l = d.uniforms.uLine.value.clone(); l.x = w; d.uniforms = Object.assign({}, d.uniforms, { uLine: { value: l } }); d.fragmentShader = d.fragmentShader.replace('< 0.02 +', '< ' + dim + ' +'); };

  // ================================================================ the leaves ==
  // dark glass with low hills under what has many partners, a rolled edge that takes the light; on it the glow of its lights, its veins, and what is lit: the known, the worn, the module's
  // neighbourhood with its edge, the walker's lamp. One picture each for the glow, the veins and what is lit, the same for every leaf
  const leafGeo = (nr, ns, n, plain) => {
    const P = [], Nn = [], I = [], ring = (r, h, a, b) => { for (let j = 0; j < ns; j++) { const t = 2 * PI * j / ns; P.push(r * Math.cos(t), r * Math.sin(t), h); Nn.push(a * Math.cos(t), a * Math.sin(t), b); } }, join = (a, b) => { for (let j = 0; j < ns; j++) { const c = (j + 1) % ns; I.push(a + j, b + j, a + c, a + c, b + j, b + c); } };
    for (let i = 0; i <= nr; i++) ring(i ? 0.968 * i / nr : 1e-3, 0, 0, 1); for (let i = 0; i < nr; i++) join(i * ns, (i + 1) * ns);   // (its middle a ring too, a very small one: the ground can draw back to the edge, and the leaf is a hoop)
    // (the edge: h above 0.5 marks it)
    const lip = plain ? [[0.968, 1.4, -0.3, 0.9], [1.0, 1.2, 0.9, 0.5]] : [[0.968, 0.6, -0.8, 0.6], [0.978, 1.6, -0.3, 0.95], [0.992, 1.6, 0.6, 0.8], [1.0, 1.0, 1, 0.1], [0.994, 0.52, 0.8, -0.6]]; let at = P.length / 3; lip.forEach(([r, h, a, b], i) => { ring(r, h, a, b); if (i) join(at + (i - 1) * ns, at + i * ns); });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(Nn, 3)); g.setIndex(I); return FX.inst(g, n);
  };
  const LEAF = { side: THREE.DoubleSide, rough: 0.30, uniforms: own(), head: PLACE + 'varying vec2 vG; varying float vLip; flat varying vec4 vTn, vSt; flat varying float vK;', move: `{
  float k = iPos.x > 70.5 ? iPos.x - 71.0 : iPos.x; bool far = iPos.w > 0.5; vec4 a = lf(k, 0), b = lf(k, 1), e = lf(k, 2), t = lf(k, 3); vec3 pp = p; vK = k; vG = p.xy; vLip = p.z > 0.55 ? 1.0 : p.z > 0.5 ? 0.6 : 0.0; vTn = t; vSt = e; at = vec4(0.0, 0.0, 0.0, 1.0); q = at; tint = vec4(1.0);
  float thick = 0.0085; { float r = length(p.xy); if (p.z < 0.5) p.xy *= mix(r, max(r, 0.925 + 0.043 * r), far ? step(0.5, qBody.z) : max(e.w - 1.0, 0.0)) / r; } vec2 g = p.xy * min(e.w, 1.0); vG = g; if (vLip > 0.0) p.z = (p.z - 1.0) * thick; else { p.z = 0.0; if (b.z > 0.0) { float d = 0.022; n = normalize(vec3((hill(g - vec2(d, 0.0)) - hill(g + vec2(d, 0.0))) * b.z / (2.0 * d), (hill(g - vec2(0.0, d)) - hill(g + vec2(0.0, d))) * b.z / (2.0 * d), 1.0)); } }
  vec3 v = lean(b.xy, vec3(g, p.z + b.z * hill(g)));
  if (far) { float grow = q01((1.6 * q01(qMore.y * 2.4) - iQuat.w - 0.35 * iPos.y) / 0.25); on = step(0.02, grow); v = vec3(p.xy * grow, p.z); { float r = length(v.xy), px = 1.25 * fxWide(fxClip(iQuat.xyz)) / ${F(RT)}; if (vLip > 0.0) { v.z = (r < 0.98 ? 0.55 : -0.55) * px; if (r < 0.98) v.xy *= min(1.0, (1.0 - px) / 0.968); } } p = iQuat.xyz + vec3((2.0 * iPos.y - 1.0) * 1.65, 0.0, 0.0) + mat3(0.0, 0.0, 1.0, 0.0, -1.0, 0.0, 1.0, 0.0, 0.0) * (v * ${F(RT)}); n = mat3(0.0, 0.0, 1.0, 0.0, -1.0, 0.0, 1.0, 0.0, 0.0) * n; { vec2 wv = waveAt(iQuat.xyz + vec3((2.0 * iPos.y - 1.0) * 1.65, 0.0, 0.0), 0.0); vTn = vec4(mix(iTint.rgb, RUN, 0.7 * wv.x), 0.0); vSt = vec4(0.42 + 0.8 * wv.x, 0.25, 0.0, 1.0); } on *= step(0.02, qMore.y); vK = iPos.y > 0.999 ? -4.0 : -5.0; }
  else { p = a.xyz + qRot * (v * a.w); n = qRot * lean(b.xy, n); on = b.w > 0.01 && a.w > 1e-3 ? 1.0 : 0.0; } }`, body: `
  { vec2 uv = 0.5 + vG * ${F(0.5 / 1.04, 6)}; vec3 gr = texture2D(qGround, uv).rgb, ve = texture2D(qVeins, uv).rgb; vec4 li = texture2D(qLitT, uv); float back = gl_FrontFacing ? 1.0 : 0.30, face = 1.0 - vLip, field = step(vK, -4.5);
    gr *= gr; gr = mix(dot(gr, vec3(0.35, 0.45, 0.2)) * (vTn.rgb * 1.5 + 0.12), gr, 0.30); float vein = vTn.w < 0.5 ? 0.0 : vTn.w < 1.5 ? ve.r : vTn.w < 2.5 ? ve.g : ve.b, w = fwidth(li.b) + 1e-4, inn = smoothstep(0.5 - w, 0.5 + w, li.b), edge = 1.0 - smoothstep(0.7, 1.9, abs(li.b - 0.5) / w), hush = mix(1.0, mix(0.10, 0.45, inn), qLit.z);
    vec3 e = gr * (vSt.y * qGl.x * hush) + mix(vTn.rgb, vec3(0.75, 0.86, 0.88), 0.25) * (vein * vein * vSt.z * qGl.y * hush);
    e += qHome * (li.r * (0.35 + 0.65 * li.r) * qGl.z) + WARM * (li.g * (0.35 + 0.65 * li.g) * qGl.w) + qCol * ((edge * 1.35 + inn * 0.045 + li.a * li.a * 0.75 * inn) * qLit.z * (1.0 - field));
    if (abs(vK - qPool.z) < 0.5) { vec2 d = vG - qPool.xy; float r2 = dot(d, d); e += LAMP * (qPool.w * (0.55 * exp(-r2 * 90.0) + 0.16 * exp(-r2 * 14.0))); }
    m.col = mix(vec3(0.020, 0.026, 0.030) + vTn.rgb * 0.028, (vTn.rgb * 0.30 + 0.10) * (1.0 - 0.45 * max(qLit.z, 0.6 * qLit.y)), vLip); m.rough = mix(0.34, 0.24, vLip); if (!gl_FrontFacing) m.n = -m.n;
    m.emi = e * (face * back) + mix(mix(vTn.rgb, vec3(1.0), 0.25), vec3(0.62, 0.66, 0.70), 0.75 * max(qLit.y, qLit.z) * step(1.5, vK)) * (vLip * vSt.x); m.open = 1.0; m.sun = mix(0.45, 1.0, vLip); }` };
  // (the field's edges are never finer than a pixel, from the side neither)
  // (the floors one may stand on, with hills; all the others; a coarser one for the field's)
  const SH = add(new THREE.Mesh(leafGeo(13, 64, FN), FX.solid(set, Object.assign({ geo: leafGeo(1, 8, 1) }, LEAF)))), SR = add(new THREE.Mesh(leafGeo(1, 40, LN - FN), SH.material)); SH.frustumCulled = SR.frustumCulled = false;
  { const a = SH.geometry.attributes, b = SR.geometry.attributes; for (let k = 0; k < FN; k++) a.iPos.array[4 * k] = k; for (let k = FN; k < LN; k++) b.iPos.array[4 * (k - FN)] = LN + FN - 1 - k; }   // (the last leaf first: it stands before the others as we mostly look)

  // ================================================================ their genes ==
  // a light each, standing on the ground, the larger the more partners it has in that leaf; the colour is the one its point of light had in the arm (a group it is known to cause)
  const BD = FX.beads(set, FN * N, { rough: 0.42, glow: 1.5, minPx: 0.85, uniforms: own(), head: PLACE, move: `{
  int sl = int(P.z + 0.5); float k = qSlot[sl], id = iAux.y * 255.0 * 256.0 + iAux.z * 255.0; if (k < -0.5) { on = 0.0; k = 0.0; } vec2 g = P.xy; vec4 ge = geneOf(id), a = lf(k, 0), b = lf(k, 1); float d = texelFetch(qKnot, ivec2(int(k + 0.5), int(id + 0.5)), 0).r, lay = qGl.x > 0.0 ? qHead.z : 0.0;
  float join = r / ${F(R0, 3)}; r = mix(join, 0.0036 + 0.0080 * d * d, q01(4.0 * lay)); lit = mix(lit, 0.34 + 0.5 * d, q01(4.0 * lay));
  lit *= 1.0 - 0.62 * qTwo.w; r *= 1.0 - 0.18 * qTwo.w; col = mix(col, vec3(dot(col, vec3(0.3, 0.5, 0.2)) * 0.8 + 0.1), 0.5 * qTwo.w);
  float k1 = known(id), kn = ge.x * k1, wn = ge.z * ge.z * qLit.y, md = ge.y * qLit.z, any = clamp(max(max(qLit.x, qLit.y), qLit.z), 0.0, 1.0), mk = max(kn, md);
  col *= 1.0 - 0.72 * any; lit *= 1.0 - 0.55 * any; col = mix(col, WARM * vec3(0.95, 0.80, 0.55), wn * (1.0 - 0.6 * kn)); lit = mix(mix(lit, 0.62, mk), 0.74, wn); r += 0.0085 * wn; col = mix(col, mix(qCol, qHome, step(md, 0.5 * kn)), mk * (1.0 - 0.75 * wn * (1.0 - qLit.z))); r += ((0.0045 + 0.0060 * qHead.z) * kn + 0.0030 * md) * (1.0 - 0.5 * wn);
  r += 0.010 * kn * (1.0 - k1) * 4.0 * k1;
  { vec2 e = g - qPool.xy; float near = qPool.w * exp(-dot(e, e) * 60.0) * step(abs(k - qPool.z), 0.5); col += LAMP * (0.35 * near); lit = min(1.0, lit + 0.4 * near); }
  col = mix(col, (lf(k, 3).rgb * 0.8 + 0.2) * (0.35 + dot(col, vec3(0.4, 0.5, 0.2))), 0.42 * lay * (1.0 - max(wn, mk))); P = onLeaf(g, k, 0.9 * r); r *= a.w * b.w * qOff.w * min(iAux.w + uAlone * 1.2, 1.0); r *= 1.0 - qBody.z; if (b.w < 0.01) on = 0.0; }` });
  { const { iPos, iCol, iAux } = BD.at; for (let i = 0; i < N; i++) { const g = hue(i), c = sq(g < 0 ? '#a99c8c' : M.groups[g].col); for (let l = 0; l < FN; l++) { const j = 4 * (l * N + i); iPos.set([X(i), Y(i), l, g < 0 ? 0.0052 : 0.00845], j); iCol.set([...c, g < 0 ? 46 : 200], j); iAux.set([255, i >> 8, i & 255, g < 0 ? 0 : 255], j); } } }
  add(BD);

  // ================================================================ their lines ==
  // the first two leaves': every link, along the ways data/stack.bin has for them in space: lines of a kind that go much the same way run together in streams, what both leaves have low over the ground, what only one
  // has in arcs above it. The heart's leaf takes over the muscle's lines (GN: those it has not); as it changes all go to a dim grey, those flare and are gone, and its own rise, in its colour
  const E2 = A('ends'), OF = A('of'), BE = A('bends'), WAY = A('way'), THICK = A('thick'), WHERE = A('where'), RISE = A('rise'), HIGH = MODELS.meta('stack').high, NP = OF.length, RK = 40;
  // (LA: both leaves' lines; its twin L1 the first leaf's alone, until the second lands. at[r] and deep[r]: how many pieces to draw when only the first r / RK of what both share are shown)
  const { LA, L1, GN } = (() => {
    // (first the few drawn while one walks there, FEW of what both share; then those only one of the two has; then the rest they share, the crowded and the short ones first: qThin and the number drawn leave out the last)
    let n = 0; for (let p = 0; p < NP; p++) n += (BE[p] + 1) * (OF[p] < 2 ? 2 : 1); const SEQ = [], WA = new Uint32Array(NP + 1), PA = new Uint32Array(NP + 1); for (let p = 0; p < NP; p++) { WA[p + 1] = WA[p] + 2 * BE[p]; PA[p + 1] = PA[p] + BE[p] + 1; } const both = []; for (let p = 0; p < NP; p++) if (!OF[p]) both.push(p); const NS = both.length, few = Math.floor(0.11 * NS); SEQ.push(...both.slice(0, few)); for (let p = 0; p < NP; p++) if (OF[p]) SEQ.push(p); SEQ.push(...both.slice(few)); const FEW = (few + 0.5) / NS;
    const m = FX.threads(set, n, { light: 1, minPx: 0.7, maxPx: 3.2, hot: 0.06, uniforms: own(), last: 'light *= 1.0 - 0.66 * uAR; ' + BOTH, head: PLACE, move: `{
  float leaf = iB.x, kind = iB.y, rank = iB.z, len = iB.w; vec4 ga = geneOf(iTa.z), gb = geneOf(iTb.z), st = lf(leaf, 1), C0 = lf(leaf, 0);
  float late = 0.40 * rank + 0.60 * iAux.z, g = leaf < 0.5 ? clamp(qEnd.z * 1.7 - 0.7 * late, 0.0, 1.0) : kind > 1.5 ? clamp(qChg.z * 1.7 - 0.7 * late, 0.0, 1.0) : clamp(qTwo.y * 1.5 - 0.5 * late, 0.0, 1.0); g = g * g * (3.0 - 2.0 * g);
  float s = mix(s2.x, s2.y, k), h = min(s, g), f = clamp((h - s2.x) / max(s2.y - s2.x, 1e-4), 0.0, 1.0), z0 = (iCol.r * 65280.0 + iCol.g * 255.0) * HI, z1 = (iCol.b * 65280.0 + iCol.a * 255.0) * HI; vec2 way = mix(iTa.xy, iTb.xy, k), at = mix(iA.xy, iA.zw, f);
  A = onLeaf(at, leaf, 0.006 + mix(z0, z1, f)); Ta = qRot * vec3(way, (z1 - z0) / max(distance(iA.xy, iA.zw), 0.01)); Tb = Ta; B = A;
  float lone = step(0.5, kind), gone = lone * step(abs(leaf - 1.0), 0.5) * step(kind, 1.5), calm = qChg.x, wear = ga.z * gb.z * qLit.y, mod = min(ga.y, gb.y) * qLit.z, dusk = max(max(qMore.x, qLit.z), 0.6 * qLit.x);
  vec3 pale = vec3(0.50, 0.74, 0.78); col = mix(pale, vec3(0.50, 0.55, 0.60), calm); if (lone > 0.5) col = mix(pale, kind > 1.5 ? vec3(1.0, 0.11, 0.46) : vec3(0.08, 0.58, 1.0), kind > 1.5 ? 1.0 : calm);
  float cr = iAux.w * (lone > 0.5 ? 0.75 : 1.0), tip = (1.0 - g) * exp(-40.0 * (g - s) * (g - s)), thin = 1.0 + 16.0 * cr * cr;
  light = mix(0.46, lone > 0.5 ? (kind > 1.5 ? 0.72 : 0.42) : 0.10, calm) / thin + 0.9 * tip * (kind > 1.5 ? 0.6 : 1.0); float wd = 0.0012 + 0.0008 * calm * lone;
  // (those that go: once bright, from end to end, and then put out from both ends inwards)
  if (gone > 0.5) { float x = qChg.y, fl = q01(x / 0.22) * (1.0 - q01((x - 0.45) / 0.5)), cut = q01((x - 0.40) / 0.5) * 0.5; col = mix(col, vec3(0.62, 0.92, 1.0), fl); light = light * (1.0 - q01(x / 0.5)) + 1.25 * fl / sqrt(thin); wd += 0.0016 * fl; light *= smoothstep(cut - 0.001, cut + 0.06, min(h, 1.0 - h) + 1e-3); if (x > 0.985) light = 0.0; }
  // (the new ones: a light runs along each, so that they stay the ones one looks at)
  if (kind > 1.5) { float r = fract(h - 0.35 * uT + iAux.z) - 0.5; light *= 1.0 + 1.5 * qChg.w * exp(-r * r * 90.0); }
  light *= (0.55 + 0.45 * sin(3.1416 * h)) * (1.0 - 0.93 * dusk);
  if (wear > 0.01) { col = mix(col, WARM, min(1.0, 3.0 * wear)); light = max(light, 0.55 * wear); } if (mod > 0.0) { col = mix(col, qCol, mod); light = max(light, 0.20 * mod); }
  light *= st.w * qOff.w * step(s2.x, g) * smoothstep(0.0, 0.02, g); light *= lone > 0.5 ? smoothstep(0.16, 0.36, qThin) : 1.0 - smoothstep(qThin - 0.06, qThin, rank) * step(qThin, 1.0); w2 = vec2(C0.w * (wd + 0.0022 * min(wear, 1.0))); s2 = vec2(h, h + 1e-4); }`.replace(/HI/g, F(HIGH / 65535, 9)) });
    const { iA, iB, iTa, iTb, iAux, iCol } = m.at; let i = 0, sh = 0; const zs = new Uint16Array(32), xs = new Float32Array(32), ys = new Float32Array(32), L = new Float32Array(32), hs = new Uint8Array(32), ranks = new Float32Array(n);
    for (const p of SEQ) {
      const a = E2[2 * p], b = E2[2 * p + 1], c = BE[p] + 1, pc = PA[p], rank = OF[p] ? 0 : (sh++ + 1) / NS; let w = WA[p]; hs[0] = 0; hs[c] = 255; xs[0] = X(a); ys[0] = Y(a); xs[c] = X(b); ys[c] = Y(b); for (let j = 1; j < c; j++, w += 2) { xs[j] = WAY[w] / 32000; ys[j] = WAY[w + 1] / 32000; hs[j] = WHERE[w >> 1]; zs[j] = RISE[w >> 1]; } zs[0] = zs[c] = 0;
      L[0] = 0; for (let j = 1; j <= c; j++) L[j] = L[j - 1] + Math.hypot(xs[j] - xs[j - 1], ys[j] - ys[j - 1]); const all = L[c] || 1, rnd = Math.floor(255 * RND(p));
      for (const leaf of OF[p] < 2 ? [0, 1] : [1]) for (let j = 0; j < c; j++, i++) {
        iA[4 * i] = xs[j]; iA[4 * i + 1] = ys[j]; iA[4 * i + 2] = xs[j + 1]; iA[4 * i + 3] = ys[j + 1]; iB[4 * i] = leaf; iB[4 * i + 1] = OF[p]; iB[4 * i + 2] = rank; iB[4 * i + 3] = all; ranks[i] = rank;
        const p0 = Math.max(0, j - 1), p1 = Math.min(c, j + 1), n1 = Math.min(c, j + 2), t0x = xs[p1] - xs[p0], t0y = ys[p1] - ys[p0], t1x = xs[n1] - xs[j], t1y = ys[n1] - ys[j], l0 = Math.hypot(t0x, t0y) || 1, l1 = Math.hypot(t1x, t1y) || 1;
        iTa[3 * i] = t0x / l0; iTa[3 * i + 1] = t0y / l0; iTa[3 * i + 2] = a; iTb[3 * i] = t1x / l1; iTb[3 * i + 1] = t1y / l1; iTb[3 * i + 2] = b; iAux[4 * i] = hs[j]; iAux[4 * i + 1] = hs[j + 1]; iAux[4 * i + 2] = rnd; iAux[4 * i + 3] = THICK[pc + j]; iCol[4 * i] = zs[j] >> 8; iCol[4 * i + 1] = zs[j] & 255; iCol[4 * i + 2] = zs[j + 1] >> 8; iCol[4 * i + 3] = zs[j + 1] & 255;
      }
    }
    // (how many: of a list of pieces, those before the last one of rank r. Under the first few no line that only one of the two has)
    const upTo = Q => { const o = new Uint32Array(RK + 1); Q.forEach((e, j) => { if (iB[4 * e + 1] < 0.5) for (let r = ranks[e] <= FEW ? 4 : Math.ceil(ranks[e] * RK - 1e-6); r <= RK; r++) o[r] = j + 1; }); return o; };
    // (the lens needs the depth of a line only where nothing stands behind it: the long ones', which rise over the leaf's far edge)
    const lost = e => iB[4 * e] === 1 && iB[4 * e + 1] === 1, whole = Array.from({ length: n }, (_, e) => e), every = whole.filter(e => !lost(e)), tall = e => (iCol[4 * e] + iCol[4 * e + 2]) / 510 * HIGH > 0.10, one = every.filter(e => iB[4 * e] === 0), T2 = every.filter(tall), T1 = one.filter(tall);
    wideDeep(m, 1.7, '0.045'); m.children[0].geometry = some(m.geometry, T2);
    const u = twinOf(m, some(m.geometry, one), some(m.geometry, T1)), gone = twinOf(m, some(m.geometry, whole.filter(lost)), some(m.geometry, whole.filter(e => lost(e) && tall(e)))), whole_ = m.geometry; m.geometry = some(whole_, every); const T3 = T2.filter(e => iB[4 * e] === 1); m.userData = { at: upTo(every), deep: upTo(T2), geo: m.children[0].geometry, upper: upTo(T3), geo3: some(whole_, T3) }; u.userData = { at: upTo(one), deep: upTo(T1) }; return { LA: add(m), L1: u, GN: gone };
  })();
  // the next four floors', and the last leaf's: as many as there is room for, evenly picked, a long one in up to four parts. Brain and kidney grow like the first; what is switched on together lights all at once
  const LRM = 620, LRN = [0], LRH = [0], { LR, LE } = (() => {
    const rows = [], put = (k, cut) => { const P = M.links(ORDER[k]), n = P.length / 2, c = Math.min(LRM, n); for (let e = 0; e < c; e++) { const j = Math.floor((e + 0.5) * n / c), a = P[2 * j], b = P[2 * j + 1], len = Math.hypot(X(a) - X(b), Y(a) - Y(b)), m = Math.min(4, 1 + Math.floor(len / cut)); for (let q = 0; q < m; q++) rows.push([k, a, b, len, RND(e + 60 * k), q / m, (q + 1) / m]); } };
    for (const k of [2, 3, 4, 5]) { put(k, 0.4); LRN.push(rows.length); } put(LN - 1, 0.8);
    const m = strip(FX.links(set, rows.length, { light: 1, minPx: 0.7, maxPx: 3, uniforms: own(), last: 'light *= 1.0 - 0.66 * uAR; ' + BOTH, head: PLACE, move: `{
  float leaf = iB.x, len = iB.z, up = arcOf(len); vec4 st = lf(leaf, 1), e = lf(leaf, 2), C0 = lf(leaf, 0), tn = lf(leaf, 3); float gr = clamp(e.z * 1.6 - 0.6 * iB.y, 0.0, 1.0); if (abs(leaf - 4.0) < 0.5) gr = step(0.35, e.z); gr = q01(gr); float h = mix(iAux.x, iAux.y, k) * gr;
  A = onLeaf(mix(iA.xy, iA.zw, h), leaf, 0.006 + up * 4.0 * h * (1.0 - h)); Ta = qRot * vec3(iA.zw - iA.xy, up * 4.0 * (1.0 - 2.0 * h)); Tb = Ta; B = A; s2 = vec2(h, h + 1e-4);
  float flash = abs(leaf - 4.0) < 0.5 ? 1.0 + 2.0 * exp(-9.0 * max(e.z - 0.35, 0.0)) : 1.0; vec4 ga = geneOf(iB.w), gb = geneOf(iCol.r * 65025.0 + iCol.g * 255.0); float mod = min(ga.y, gb.y) * qLit.z;
  col = mix(tn.rgb, vec3(0.9), 0.08); light = 0.26 * flash * st.w * qOff.w * smoothstep(0.0, 0.03, gr) * (0.5 + 0.5 * sin(3.1416 * h)) * (1.0 - 0.8 * max(qMore.x, qLit.z)); if (mod > 0.0) { col = mix(col, qCol, mod); light = max(light, 0.24 * mod * st.w); } w2 = vec2(C0.w * 0.0017); }` }), 5), { iA, iB, iCol, iAux } = m.at;
    rows.forEach(([k, a, b, len, late, h0, h1], i) => { iA.set([X(a), Y(a), X(b), Y(b)], 4 * i); iB.set([k, late, len, a], 4 * i); iCol.set([b >> 8, b & 255, 0, 255], 4 * i); iAux.set([Math.round(255 * h0), Math.round(255 * h1), 0, 0], 4 * i); });
    // (their depth, for the lens: only what rises, and only while they are few)
    const T = []; for (let i = 0; i < LRN[4]; i++) { const h = Math.max(rows[i][5], Math.min(rows[i][6], 0.5)); if (arc(rows[i][3]) * 4 * h * (1 - h) > 0.08) T.push(i); for (let n = 1; n <= 4; n++) if (i < LRN[n]) LRH[n] = T.length; }
    wideDeep(m, 1.7, '0.02'); m.children[0].geometry = some(m.geometry, T); const last = twinOf(m, some(m.geometry, rows.map((r, i) => i).slice(LRN[4]))); m.geometry.instanceCount = 0; return { LR: add(m), LE: last };
  })();

  // ================================================================ the threads ==
  // one a gene through all its copies, light on light. The module's have more pieces: they are drawn out into the rope
  const RP = M.ropes.muscle, ROPE = new Map(RP.genes.map((g, k) => [g, k])), TT = M.ix.get('TTN'), PK = A('pack'), BR = 0.205, CUTS = [0, 1, 2, 3, 4, 5, 6, 14, 22, 30, 38, 46, 54, 62, 70].map(x => x / 70), S2 = 26, CUT2 = Array.from({ length: S2 + 1 }, (e, j) => (j < 6 ? j / 70 : lerp(5 / 70, 1, (j - 5) / (S2 - 5))));
  // (the rope as the next scene has it, and the module's body in the row: the same places, wider apart, less twisted, as long as the row)
  const ROPES = `
vec3 ropeAt(vec4 c, float u) { float a = ${F(J.rope.inner, 3)} * u, b = ${F(J.rope.twist, 3)} * u, x = c.x + c.z * cos(a) - c.w * sin(a), y = c.y + c.z * sin(a) + c.w * cos(a); return vec3(u * ${F(J.rope.half, 3)}, ${F(J.rope.r, 3)} * (x * cos(b) - y * sin(b)), ${F(J.rope.r, 3)} * (x * sin(b) + y * cos(b))); }
vec3 bodyAt(vec4 c, float u) { float a = 2.2 * u, b = 1.5 * u, x = c.x + c.z * cos(a) - c.w * sin(a), y = c.y + c.z * sin(a) + c.w * cos(a); return vec3(u * qBody.w, ${F(BR, 3)} * (x * cos(b) - y * sin(b)), ${F(BR, 3)} * (x * sin(b) + y * cos(b))) + qOff.xyz; }
`, THREAD = `
flat varying float vId; varying vec4 vKn; varying float vGold;
` + ROPES, THREADV = `
vec3 threadAt(vec2 g, float s, vec4 rope, float rnd, float isRope, float gold) {
  vec2 w = 0.009 * (1.0 - qHead.z) * vec2(sin(5.1 * s + 5.0 * g.y + 1.7 * g.x) + 0.35 * sin(17.0 * s + 40.0 * rnd), cos(4.3 * s + 4.0 * g.x - 2.0 * g.y) + 0.35 * cos(14.0 * s + 71.0 * rnd)); vec3 P = axisAt(g + w, s);
  if (gold > 0.5 && qHead.w > 0.0) { float bow = sin(3.1416 * clamp(s, 0.0, 1.0)); bow *= bow; P += (0.30 * vec3(0.0, 1.0, 0.0) + 0.26 * vec3(0.0, 0.0, 1.0)) * (bow * qHead.w); }
  if (isRope > 0.5 && qBody.x > 0.0) P = mix(P, bodyAt(rope, 2.0 * s - 1.0), qBody.x);
  if (isRope > 0.5 && qEnd.y > 0.0) { float e = q01(qEnd.y * 1.35 - 0.35 * rnd), u = 2.0 * s - 1.0, arc = sin(3.1416 * e); P = mix(P, ropeAt(rope, u), e) + (1.0 - qBody.x) * vec3(0.0, 0.10 * arc * (1.0 - 0.6 * u * u), 0.20 * arc * (1.0 - 0.35 * u * u)); }
  return P;
}
`;
  const { TH, TM } = (() => {
    const S1 = CUTS.length - 1, GO = RP.genes.length, n = (N - GO) * S1 + GO * S2, m = FX.threads(set, n, { light: 1, minPx: 0.8, maxPx: 4.5, hot: 0.14, uniforms: own(), last: BOTH, head: PLACE + THREAD + '\n#define V_ONLY', move: `{
  float s0 = iA.x, s = min(mix(iA.x, iA.y, k), qHead.x), id = iTa.z, rnd = iTb.x, base = iTb.y, isR = iTb.z; vec2 g = iTa.xy; vec4 ge = geneOf(id); vGold = 0.0;
  float gd = ge.w * qLit.w; A = threadAt(g, s, iB, rnd, isR, ge.w); B = threadAt(g, s + 0.010, iB, rnd, isR, ge.w); Ta = B - A; Tb = Ta; B = A; s2 = vec2(s, s + 1e-4);
  vec3 V = normalize(fxEye() - A), T = normalize(Ta), H = normalize(V + uKey); float rope = isR * q01(1.6 * qEnd.y), th = dot(T, H), sheen = pow(max(1.0 - th * th, 0.0), 70.0); vec2 sh = mix(inside(g, V), vec2(0.75, 0.85), rope); float open = qHead.z, dp = mix(0.10 + 0.90 * sh.y * sh.y, 0.8, open);
  float sd = ge.x * known(id), wn = ge.z * ge.z * smoothstep(0.03, 0.10, ge.z * ge.z) * qLit.y, md = ge.y * qLit.z;
  vec3 c = mix(vec3(0.62, 0.80, 0.84), col, mix(0.80, 0.30, qTwo.x)) * (mix(base, base * base * base, qTwo.x) * qHead.y * mix(0.25 + 0.75 * sh.x, 1.0, open) * mix(sh.y, 1.0, open)); float wd = 0.0012;
  c += mix(qCol, qHome, open) * (sd * (0.42 * dp) * (1.0 - 0.7 * qLit.z) * (1.0 - 0.86 * open)); c *= 1.0 - open * smoothstep(1.02 / 70.0, 1.6 / 70.0, s); wd = max(wd, mix(0.0032, 0.0024, open) * sd); c = mix(c, WARM * (0.52 * wn * dp), min(1.0, 2.2 * wn) * (1.0 - 0.85 * qLit.z)); wd = max(wd, 0.0042 * wn);
  // (whether a thread is drawn at all is a matter of its gene alone, never of one end of a piece: a piece with one end put away is a stray line)
  float drawn = max(max(0.12 * mix(base, base * base * base, qTwo.x) * qHead.y, max(sd, gd)), max(wn, rope));
  if (md > 0.002) { float own_ = mix((0.06 + 0.78 * rnd * rnd * rnd) * smoothstep(0.38, 0.54, rnd), 0.95, ge.x); drawn = max(drawn, md * own_); c = mix(c, qCol * (own_ * 0.72 * (0.30 + 0.70 * sh.x + 1.1 * sheen) * dp * (1.0 + qMore.w)), md); wd = mix(wd, mix(0.0024, 0.0040, ge.x), md); }
  if (rope > 0.0) { float e = q01(qEnd.y * 1.35 - 0.35 * rnd); vec3 Q = mix(vec3(0.0, (g.y + 0.12) * 2.6, (g.x - 0.46) * 2.6), vec3(0.0, A.yz / ${F(J.rope.r, 3)}), e * e); float rr = length(Q), fr = dot(Q / max(length(Q), 1e-4), vec3(0.0, V.yz)), up = dot(Q / max(length(Q), 1e-4), uKey); rr = min(rr, 1.2); float l = (0.030 + 0.24 * smoothstep(-0.1, 1.0, fr * rr)) * (0.45 + 0.85 * max(up, 0.0)) + 0.30 * sheen * smoothstep(0.0, 0.8, fr * rr); l *= 1.0 - q01((uOther - 0.30 * rnd) / 0.32); c = mix(c, qCol * l * mix(0.55, 1.05, rnd), rope); wd = mix(wd, 0.0029, rope); }
  if (gd > 0.002) { vec3 gold = vec3(0.95, 0.50, 0.075); float out_ = clamp(qHead.w, 0.0, 1.0); c = mix(c, gold * (0.85 + 0.9 * sheen + 1.6 * out_) + vec3(0.10, 0.05, 0.0) * (1.0 + 2.0 * out_), min(1.0, 1.4 * gd)); wd = mix(wd, mix(0.0074 + 0.030 * out_, 0.0042, rope), gd); vGold = out_ * gd * (1.0 - rope); c *= mix(1.0, smoothstep(0.0, 0.10, s) * smoothstep(0.0, 0.10, 1.0 - s), vGold); }
  float gl = isR > 0.5 ? mix(qOff.w, 1.0, q01(2.0 * qEnd.y)) : qOff.w; if (isR < 0.5) gl *= 1.0 - q01(2.5 * qEnd.y); c *= gl; if (isR > 0.5 && gd < 0.01) { float in_ = (1.0 - rope) * smoothstep(0.35, 0.98, qBody.y); c *= 1.0 - 0.6 * in_; wd *= 1.0 - 0.92 * in_; } vId = id;
  light = s0 >= qHead.x || drawn < 0.004 || (rope > 0.99 && gd < 0.01 && uOther > 0.32 + 0.30 * rnd) ? 0.0 : 1.0; col = c; w2 = vec2(wd); vKn = vec4(rnd, rope, gd, 0.0); }`, body: `
  { float s = vX.y, run = 0.5 + 0.5 * cos(6.2832 * (s * 1.3 - uT * 0.10 + vKn.x)); run *= run; run *= run; run *= run; c *= 1.0 + 1.2 * run * (1.0 - vKn.y);
    float hd = qHead.x - s; if (qHead.x < 0.9999) c += (c * 2.0 + vec3(0.30, 0.42, 0.44)) * exp(-abs(hd) * 60.0);
    if (vGold > 0.0) { float z = x * x; z *= z; z *= z; z *= z; c = mix(c, c * (0.085 * x + 1.5 * z) + vec3(1.0, 0.86, 0.55) * (0.9 * z * z * step(0.01, c.r)), vGold); }   // (drawn out it burns: a fine core in a wide glow)
  }`, fhead: '' });
    // (the way a thread runs is the vertex shader's alone)
    for (const o of [m, ...m.children]) { o.material.vertexShader = o.material.vertexShader.replace('#define V_ONLY', THREADV); o.material.fragmentShader = o.material.fragmentShader.replace('#define V_ONLY', ''); }
    // (first the threads that are not the module's, those between the first six floors before the rest, a floor at a time: until all layers are there only they are drawn, and only as far as they have grown; then the module's, in the same way, a mesh of its own)
    const { iA, iB, iTa, iTb, iCol } = m.at, far = []; let i = 0; for (const part of [0, 1, 2, 3]) { for (let lap = 0; lap < (part % 2 ? 1 : 5); lap++) for (let g = 0; g < N; g++) { const k = ROPE.has(g) ? ROPE.get(g) : -1; if ((k >= 0) !== (part > 1)) continue; const S = k < 0 ? S1 : S2, r = RND(g + 101), sd = hue(g), c = sq(sd < 0 ? '#c9c2b6' : M.groups[sd].col), base = 0.10 + 0.90 * Math.pow(r, 2.2), p = k < 0 ? [0, 0, 0, 0] : [RP.cx[RP.strand[k]], RP.cy[RP.strand[k]], RP.ox[k], RP.oy[k]];
      for (let j = part % 2 ? 5 : lap; j < (part % 2 ? S : lap + 1); j++, i++) { iA.set([k < 0 ? CUTS[j] : CUT2[j], k < 0 ? CUTS[j + 1] : CUT2[j + 1], 0, 0], 4 * i); iB.set(p, 4 * i); iTa.set([X(g), Y(g), g], 3 * i); iTb.set([RND(g + 501), base, k < 0 ? 0 : 1], 3 * i); iCol.set([...c, 255], 4 * i); } } far.push(i); }
    // (and the module's once more, each piece in two, for the time they gather, and in three, as they are drawn into the rope: bent there, straight before)
    wideDeep(m, 1.1, '0.02'); const all = m.geometry, list = (a, b) => Array.from({ length: b - a }, (_, e) => a + e), plain = some(all, list(far[1], n)), [fine, finer] = [2, 3].map(k => strip({ geometry: plain, children: [] }, k).geometry), TM = twinOf(m, plain, plain, () => TM.userData.deep);
    m.geometry = some(all, list(0, far[1])); m.children[0].geometry = alike(m.geometry, 0); m.userData = { few: N - GO, n: far[1] }; TM.userData = { few: GO, n: S2 * GO, plain, fine, finer, deep: false }; return { TH: add(m), TM };
  })();

  // ================================================================ the muscle ==
  // the same threads swollen to fibres: solid, wet, in bundles, each pressed to its place (pack); full in the middle, drawn together into pale sinew at the ends. Only the outer ones are drawn, the outermost first
  const FB = (() => {
    const L = Array.from({ length: N }, (e, i) => i).sort((a, b) => Math.hypot(PK[2 * b], PK[2 * b + 1]) - Math.hypot(PK[2 * a], PK[2 * a + 1])).slice(0, 560), BU = A('bund'), CO = A('core'), n = 20, P = [], Nn = [], I = []; for (let i = 0; i <= n; i++) for (const x of [-1, 0, 1]) { P.push(x, i / n, 1 - x * x); Nn.push(0, 0, 1); } for (let i = 0; i < n; i++) for (const k of [3 * i, 3 * i + 1]) I.push(k, k + 1, k + 3, k + 3, k + 1, k + 4);
    const g0 = new THREE.BufferGeometry(); g0.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g0.setAttribute('normal', new THREE.Float32BufferAttribute(Nn, 3)); g0.setIndex(I); const g = FX.inst(g0, L.length), a = g.attributes; L.forEach((i, j) => { const b = BU[i]; a.iPos.array.set([PK[2 * i] / 32000, PK[2 * i + 1] / 32000, i, RND(i + 900)], 4 * j); a.iQuat.array.set([CO[2 * b] / 32000, CO[2 * b + 1] / 32000, RND(b + 300), 0], 4 * j); });
    const m = FX.solid(set, { geo: g, rough: 0.40, coat: 0.9, side: THREE.DoubleSide, uniforms: own(), head: PLACE + 'varying vec3 vSd, vMac; varying vec4 vF; varying vec2 vS2;', fhead: 'uniform highp sampler2DArray uGrain;', move: `{
  float s = mix(-0.20, 1.20, p.y), e = max(max(-s, s - 1.0), 0.0) / 0.20, sw = qEnd.w, side_ = p.x; vec2 pk = at.xy, co = q.xy; float rnd = at.w, brnd = q.z; at = vec4(0.0, 0.0, 0.0, 1.0); q = at; tint = vec4(1.0);
  vec3 c[2]; float R = 0.0; for (int i = 0; i < 2; i++) { float ss = s + 0.012 * float(i), ee = max(max(-ss, ss - 1.0), 0.0) / 0.20; vec4 a = spine(ss); float len = abs(lf(70.0, 4).x - lf(0.0, 4).x), tw = 0.55 * (ss - 0.5), ct = cos(tw), st = sin(tw), Rr = a.y * 1.06 * (1.0 - 0.80 * q01(ee * 1.15)); vec2 r = vec2(ct * pk.x - st * pk.y, st * pk.x + ct * pk.y); r += 0.010 * vec2(sin(9.0 * ss + 40.0 * rnd), cos(8.0 * ss + 70.0 * rnd)); c[i] = qRot * vec3(r * Rr + a.zw, a.x + (ss < 0.5 ? -1.0 : 1.0) * ee * 0.20 * len) + qOff.xyz; if (i == 0) R = Rr; }
  vec3 T = normalize(c[1] - c[0]), E = fxEye() - c[0], Sd = normalize(cross(E, T)), Fc = normalize(cross(T, Sd)); if (dot(Fc, E) < 0.0) Fc = -Fc; float rf = 0.0322 * R * sw * (0.90 + 0.22 * rnd);
  float tw = 0.55 * (s - 0.5), ct = cos(tw), st = sin(tw); vec2 d1 = (pk - co) / 0.17, mg = normalize(pk) * 0.55 + d1 * 0.62; mg = vec2(ct * mg.x - st * mg.y, st * mg.x + ct * mg.y); vMac = normalize(qRot * vec3(mg, 0.05)); vSd = Sd; vF = vec4(rnd, brnd, e, clamp(1.15 - 0.62 * smoothstep(0.45, 1.05, length(d1)) - 1.6 * (1.0 - length(pk) * 1.03), 0.10, 1.0)); vS2 = vec2(side_, s);
  p = c[0] + Sd * (side_ * rf * 1.10) + Fc * rf * (0.2 + 1.0 * rnd + 0.8 * p.z); n = Fc; on = sw > 0.004 ? 1.0 : 0.0; }`, body: `
  { float x = vS2.x, s = vS2.y, z = sqrt(max(1.0 - x * x, 0.0)); vec3 nf = normalize(vN * z + vSd * x); vec4 tx = texture(uGrain, vec3(s * 5.0 + vF.x * 7.0, x * 0.11 + vF.x * 13.0, 3.0)); float pale = q01(1.6 * vF.z + 0.35 * (tx.z - 0.5) + 0.16 * smoothstep(0.30, 0.5, abs(s - 0.5)) * vF.x);
    float st = s * 70.0 + 0.7 * vF.y + 0.12 * vF.x, px = fwidth(st), bd = abs(fract(st) - 0.5) * 2.0, line_ = smoothstep(0.62, 0.90, bd) * (1.0 - smoothstep(0.35, 1.0, px)); m.n = normalize(mix(nf, vMac, 0.46) + vSd * ((texture(uGrain, vec3(s * 0.8 + vF.x * 7.0, x * 0.45 + vF.x * 13.0, 3.0)).x - 0.5) * 0.5));
    vec4 ty = texture(uGrain, vec3(s * 9.0 + vF.x * 3.0, x * 0.35 + vF.x * 5.0, 3.0));
    vec3 meat = mix(vec3(0.20, 0.014, 0.012), vec3(0.40, 0.046, 0.030), vF.x * vF.x) * (0.70 + 0.55 * vF.y) * (0.50 + 0.60 * tx.z + 0.40 * ty.z); meat *= 1.0 - 0.20 * line_; meat += vec3(0.05, 0.018, 0.014) * smoothstep(0.35, 0.0, bd) * (1.0 - smoothstep(0.35, 1.0, px));
    // (what the stripes are: the light runs along, and each layer's edge shines in its own colour as it passes)
    vec3 ring = vec3(0.0); { float r = qTwo.z - s; if (r > -0.2 && r < 0.6) ring = mix(lf(clamp(floor(s * 70.0 + 0.5), 0.0, 70.0), 3).rgb, vec3(1.0, 0.72, 0.52), 0.55) * 0.75 * ((1.0 - smoothstep(0.10, 0.42, abs(fract(s * 70.0 + 0.5) - 0.5) + 0.25 * min(px, 1.0))) * (r > 0.0 ? exp(-7.0 * r) : exp(-900.0 * r * r)) * z * step(abs(s - 0.5), 0.5)); }
    m.col = mix(meat, vec3(0.62, 0.50, 0.40) * (0.75 + 0.5 * tx.z), pale); m.open = vF.w * (0.55 + 0.45 * z); m.sun = m.open; m.rough = 0.34 + 0.22 * (tx.w - 0.5) + 0.14 * pale; m.emi = m.col * 0.05 + ring * vF.w; float g = max(qHead.w, 0.6 * qLit.w); m.col *= 1.0 - 0.45 * g; m.open *= 1.0 - 0.25 * g; m.sun *= 1.0 - 0.38 * g; }` });
    const e = new THREE.Mesh(g, m); e.frustumCulled = false; return add(e);
  })();

  // ================================================================ the module's body ==
  // the module's threads gathered to one solid thing along the row, a cable of its strands: what the test is about. Whole it stays whole; as it frays (qEnd.x) each strand gives at a place of its
  // own, its fibres part there and stand off, outwards, as steel does: nothing hangs. Each fibre is two pieces that meet where it will give
  const FM = (() => {
    const n = 14, P = [], Nn = [], I = [], GO = RP.genes.length; for (let i = 0; i <= n; i++) for (const x of [-1, 0, 1]) { P.push(x, i / n, 1 - x * x); Nn.push(0, 0, 1); } for (let i = 0; i < n; i++) for (const k of [3 * i, 3 * i + 1]) I.push(k, k + 1, k + 3, k + 3, k + 1, k + 4);
    const g0 = new THREE.BufferGeometry(); g0.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g0.setAttribute('normal', new THREE.Float32BufferAttribute(Nn, 3)); g0.setIndex(I); const g = FX.inst(g0, 2 * GO), a = g.attributes;
    for (let j = 0; j < GO; j++) for (let h = 0; h < 2; h++) { const st = RP.strand[j], i = 2 * j + h; a.iPos.array.set([RP.cx[st], RP.cy[st], RP.ox[j], RP.oy[j]], 4 * i); a.iQuat.array.set([RND(RP.genes[j] + 501), h, RND(st + 40), RND(RP.genes[j] + 77)], 4 * i); }
    const m = FX.solid(set, { geo: g, rough: 0.34, coat: 0.6, side: THREE.DoubleSide, uniforms: own(), head: PLACE + ROPES + 'varying vec3 vSd, vMac; varying vec4 vF; varying vec2 vS2;', fhead: 'uniform highp sampler2DArray uGrain;', move: `{
  vec4 c = at; float rnd = q.x, half_ = q.y, srnd = q.z, r2 = q.w, sx = p.x; at = vec4(0.0, 0.0, 0.0, 1.0); q = at; tint = vec4(1.0);
  float gives = q01(qEnd.x * 1.7 - 0.7 * srnd), b = 0.16 + 0.68 * fract(srnd * 5.31) + 0.05 * (rnd - 0.5), s = half_ < 0.5 ? b * p.y : b + (1.0 - b) * p.y, e = q01(qEnd.y * 1.35 - 0.35 * rnd);
  vec3 C[2]; for (int i = 0; i < 2; i++) { float ss = s + (i > 0 ? 0.01 : 0.0), u = 2.0 * ss - 1.0, x = half_ < 0.5 ? ss / b : (1.0 - ss) / (1.0 - b); vec3 P = bodyAt(c, u); vec2 out_ = normalize((P - qOff.xyz).yz + 0.02 * vec2(cos(40.0 * srnd), sin(40.0 * srnd))); float reach = min(b, 1.0 - b) * 2.0 * qBody.w;
    x = max(x, 0.0); x *= x; P.yz += (out_ * (0.30 + 0.75 * r2) + 0.34 * vec2(cos(17.0 * rnd + 4.0 * x), sin(23.0 * rnd - 4.0 * x))) * (0.58 * gives * x * x); P.x += (half_ < 0.5 ? -1.0 : 1.0) * gives * x * (0.06 + 0.34 * r2); C[i] = mix(P, ropeAt(c, u), e); }
  vec3 T = normalize(C[1] - C[0]), E = fxEye() - C[0], Sd = normalize(cross(E, T)), Fc = normalize(cross(T, Sd)); if (dot(Fc, E) < 0.0) Fc = -Fc; float end_ = smoothstep(0.0, 0.03, min(s, 1.0 - s) + 0.004), tip = smoothstep(0.0, 0.10, abs(s - b)), rf = ${F(BR * 0.0385, 5)} * qBody.y * mix(1.0, 0.42, e) * end_ * mix(1.0, 0.25 + 0.75 * tip, min(1.0, 3.0 * gives));
  vec3 ax = qOff.xyz + vec3(C[0].x, 0.0, 0.0); vec2 k1 = vec2(cos(1.5 * (2.0 * s - 1.0)), sin(1.5 * (2.0 * s - 1.0))), cc = vec2(c.x * k1.x - c.y * k1.y, c.x * k1.y + c.y * k1.x) * ${F(BR, 3)}; vec3 o1 = (C[0] - ax) / ${F(BR, 3)}, o2 = vec3(0.0, (C[0] - ax).yz - cc) / ${F(BR * 0.22, 4)};
  vMac = normalize(o1 * 0.55 + o2 * 0.65 + 1e-4); vSd = Sd; float deep = length(o1.yz); vF = vec4(rnd, srnd, gives * tip, mix(clamp(0.22 + 1.0 * smoothstep(0.45, 0.98, deep) - 0.30 * (1.0 - smoothstep(0.4, 0.9, length(o2.yz))), 0.12, 1.0), 1.0, min(1.0, 2.0 * gives))); vS2 = vec2(sx, s);
  p = C[0] + Sd * (sx * rf * 1.08) + Fc * rf * p.z; n = Fc; on = qBody.y > 0.01 && qEnd.y < 0.98 ? 1.0 : 0.0; }`, body: `
  { float x = vS2.x, z = sqrt(max(1.0 - x * x, 0.0)); vec3 nf = normalize(vN * z + vSd * x); vec4 tx = texture(uGrain, vec3(vS2.y * 7.0 + vF.x * 7.0, x * 0.11 + vF.x * 13.0, 3.0)); m.n = normalize(mix(nf, vMac, 0.42));
    float run = 0.5 + 0.5 * cos(6.2832 * (vS2.y * 1.5 - uT * 0.12 + 0.12 * vF.x)); run *= run; run *= run; run *= run;
    m.col = qCol * mix(0.55, 1.0, vF.x) * (0.80 + 0.4 * tx.z) + vec3(0.05, 0.06, 0.06); m.open = vF.w * (0.5 + 0.5 * z); m.sun = m.open; m.rough = 0.30 + 0.2 * (tx.w - 0.5); m.emi = qCol * ((0.10 + 0.55 * run * run) * vF.w * z); }` });
    const e = new THREE.Mesh(g, m); e.frustumCulled = false; return add(e);
  })();

  // ================================================================ the walk ==
  // one walker's steps: along a line of a floor, up or down the gene's own thread to another floor, home in a high arc. A step takes a unit of stack_walk: first the lines it may take, then the
  // way itself, then a rest
  const STEPS = `
vec4 stepOf(float n, float w) { return texelFetch(qWalk, ivec2(int(n + 0.5), int(w + 0.5)), 0); }
float paceOf(float f, float kind) { if (kind > 1.5) { f = 1.0 - clamp((f - 0.08) / 0.24, 0.0, 1.0); return 1.0 - f * f; } return q01((f - 0.26) / 0.52); }
float overOf(float len) { return 0.06 + 0.36 * len; }   // (how high a step along a line goes)
// (once the leaves stand in the row a way keeps to the row, whatever leaves have been taken out of it; round the module's body, over it)
vec3 onWay(vec2 g, float k, float h) { if (qHead.z > 0.0) return onLeaf(g, k, h); vec4 a = lf(k, 4); if (qBody.x > 0.0) g = mix(g, normalize(g + 1e-3) * 0.56, qBody.x); return qRot * vec3(g * a.y + a.zw, a.x + h * a.y) + qOff.xyz; }
// a place h of the way (0 to 1) of step n of walk w
vec3 wayAt(float n, float w, float h) {
  vec4 a = stepOf(n, w), b = stepOf(n + 1.0, w); float len = distance(a.xy, b.xy), bow = 4.0 * h * (1.0 - h); if (a.w > 1.5) { vec3 p0 = onWay(a.xy, a.z, 0.02), p1 = onWay(b.xy, b.z, 0.02); return mix(p0, p1, h) + qRot[2] * (bow * lf(a.z, 0).w * (0.05 + 0.10 * len) * qHead.z) + (1.0 - qHead.z) * bow * vec3(0.0, 0.17, 0.12); }
  return a.w > 0.5 ? mix(onWay(a.xy, a.z, 0.02), onWay(a.xy, b.z, 0.02), h) : onWay(mix(a.xy, b.xy, h), a.z, 0.02 + overOf(len) * bow);
}
`, BITS = 40, FANS = 1200;
  // the walker's tail, a comet's: only of the step it is making, drawn in as it arrives. Home it goes by another way: a snap, in the colour of home, that stands for a moment and is drawn in. iB.y: 1 the line it takes, ahead of it
  const WT = (() => {
    const m = FX.threads(set, 2 * BITS, { light: 1, minPx: 0.9, maxPx: 9, hot: 0.22, order: 61, uniforms: own(), last: BOTH, head: PLACE + STEPS, move: `{
  float n = floor(qW.x), f = qW.x - n, x = k < 0.5 ? s2.x : s2.y; vec4 a = stepOf(n, qW.w); bool home = a.w > 1.5, ahead = iB.y > 0.5; float e1 = paceOf(f, a.w), e0 = home ? q01((f - 0.50) / 0.42) : paceOf(f - 0.20, a.w), h = ahead ? x * q01((f - 0.06) / 0.18) : mix(e0, e1, x);
  A = wayAt(n, qW.w, h); B = wayAt(n, qW.w, h + 0.01); Ta = B - A; Tb = Ta; B = A;
  float up = e1 - e0 > 1e-3 ? 1.0 : 0.0, tail = home ? 0.35 + 0.65 * x : x * x; col = home ? vec3(1.0, 0.20, 0.02) : mix(vec3(1.0, 0.62, 0.34), vec3(1.0, 0.93, 0.82), x);
  light = qW.y * (ahead ? (a.w < 0.5 ? 0.30 * q01((f - 0.06) / 0.1) * (1.0 - q01((f - 0.60) / 0.2)) : 0.0) : up * (home ? 0.95 : 1.9) * tail); w2 = vec2(ahead ? 0.0026 : home ? 0.0130 : 0.0030 + 0.0100 * x); s2 = vec2(x, x + 1e-4); }` });
    for (let i = 0; i < 2 * BITS; i++) { const j = i % BITS; m.at.iB[4 * i + 1] = i < BITS ? 0 : 1; m.at.iAux[4 * i] = Math.round(255 * j / BITS); m.at.iAux[4 * i + 1] = Math.round(255 * (j + 1) / BITS); } m.at.iCol.fill(255); return add(m);
  })();
  // the lines it might take from where it stands (iB.y: the step, seen while it chooses); or, with a gene picked, that gene's lines in every layer (iB.y -1)
  const WF = strip(FX.links(set, FANS, { light: 1, minPx: 0.8, maxPx: 3, uniforms: own(), last: BOTH, head: PLACE, depth: false, move: `{
  float x = qW.x - iB.y, pick = step(iB.y, -0.5), g = pick > 0.5 ? 1.0 : q01((x - 0.06) / 0.20), dim = pick > 0.5 ? 1.0 : 0.55 * (1.0 - q01((x - 0.34) / 0.36)) * qW.y; if (pick < 0.5 && (x < 0.06 || x > 0.72)) dim = 0.0;
  float h = k * g, up = pick > 0.5 ? arcOf(iB.z) : 0.06 + 0.36 * iB.z; vec4 st = lf(iB.x, 1), C0 = lf(iB.x, 0); A = onLeaf(mix(iA.xy, iA.zw, h), iB.x, 0.008 + up * 4.0 * h * (1.0 - h)); Ta = qRot * vec3(iA.zw - iA.xy, up * 4.0 * (1.0 - 2.0 * h)); Tb = Ta; B = A; s2 = vec2(h, h + 1e-4);
  col = pick > 0.5 ? mix(vec3(1.0, 0.92, 0.82), lf(iB.x, 3).rgb, 0.55) : vec3(0.95, 0.74, 0.55); light = st.w * dim * qOff.w * mix(0.55, 0.22, h); w2 = vec2(max(0.0016, C0.w * 0.0024)); }` }), 9); add(WF); WF.material.depthTest = false;
  // the lamp; and a ring that opens where it comes home
  const lamp = add(FX.glow(set, 3, { light: 1, fall: 9, order: 63, uniforms: own({ qWP: v4(), qWH: v4() }), head: PLACE + STEPS + 'uniform highp vec4 qWP, qWH;', move: `{ float h = step(1.5, iPos.x); P = mix(qWP.xyz, qWH.xyz, h); if (iPos.x < 0.5 && stepOf(floor(qW.x), qW.w).w > 1.5) col = vec3(1.0, 0.30, 0.05); if (h > 0.5) { col = vec3(1.0, 0.34, 0.07); r *= 0.6 + 0.9 * (1.0 - min(qWH.w, 1.0)); } P += normalize(fxEye() - P) * (0.12 * (1.0 - step(0.5, iPos.x)) + 0.10 * h); light *= mix(qWP.w, qWH.w, h); }` })), qWP = lamp.material.uniforms.qWP, qWH = lamp.material.uniforms.qWH;
  lamp.at.iPos.set([0, 0, 0, 0.20, 1, 0, 0, 0.066, 2, 0, 0, 0.26]); lamp.at.iCol.set([...sq([1, 0.70, 0.42]), 96, ...sq([1, 0.95, 0.86]), 255, 255, 255, 255, 235]);
  // and many like it, each on its own stretch of the same thousand steps: short streaks of the same light
  const MANY = 300, WM = (() => {
    const m = FX.threads(set, MANY * 3, { light: 1, minPx: 0.9, maxPx: 6, hot: 0.4, order: 61, uniforms: own(), last: BOTH, head: PLACE + STEPS, depth: false, move: `{
  float w = iB.w, x = mod(iB.x + uT * 1.5 * iB.z, 1000.0), n = floor(x), kd = stepOf(n, w).w, f = x - n, e = paceOf(f, kd), tail = k < 0.5 ? s2.x : s2.y, h = max(0.0, e - (1.0 - tail) * 0.42 * sin(3.1416 * clamp(e, 0.02, 0.98)) - 0.015 * (1.0 - tail));
  A = wayAt(n, w, h); B = wayAt(n, w, h + 0.01); Ta = B - A; Tb = Ta; B = A; s2 = vec2(tail, tail + 1e-4); vec4 a = stepOf(n, w), b = stepOf(n + 1.0, w); light = step(iB.y, qW.z) * max(2e-4, tail * tail * 0.95 * (kd > 1.5 ? 0.6 : 1.0)) * (kd < 0.5 || qHead.z > 0.0 ? min(lf(a.z, 1).w, lf(b.z, 1).w) * step(length(lf(a.z, 0).xyz - onWay(a.xy, a.z, 0.0)), 1.5) : 1.0) * (1.0 + 1.2 * qLit.z); col = LAMP; w2 = vec2(mix(0.0046 + 0.0004 * qLit.z, 0.0080, qHead.z) * (1.0 - 0.75 * smoothstep(0.8, 1.0, tail)) * (0.35 + 0.65 * tail)); }` });
    for (let j = 0; j < MANY; j++) for (let t = 0; t < 3; t++) { const i = 3 * j + t; m.at.iB.set([1000 * RND(j + 1300), (j + 0.5) / MANY, 0.75 + 0.5 * RND(j + 1700), j % 2], 4 * i); m.at.iAux[4 * i] = 85 * t; m.at.iAux[4 * i + 1] = 85 * (t + 1); } m.at.iCol.fill(255); return add(m);
  })();

  // ================================================================ the field ==
  // other networks like this one, each with other leaves missing, in order like the racks of a great computer: ours alone in front, behind it row upon row with aisles between them, to the horizon, a low mist
  // on the ground. The nearest have real hoops, all others are a strip each on which they are painted; in each the module's body, broken in those that have lost nearly all. And the walker's run over all of
  // them (stack_wave, once a unit): a ring of its light that goes out from our row; where it has been a network's band is brighter
  const PITCH = 4.2, FI = []; for (let r = 1, f = 0; r < 24; r++) { const z = -2.05 * r - 0.035 * r * r, n = Math.ceil((3.6 + 0.85 * (5 - z)) / PITCH); for (let c = -n; c <= n; c++, f++) FI.push({ x: PITCH * c, y: 0, z, gone: 0.12 + 0.80 * RND(f + 200), id: f + 3, r, c }); }
  const NEAR = 4, FRONT = [[1, 0, 0.40], [2, 0, 0.72], [1, -1, 0.22], [2, -1, 0.55]]; FRONT.forEach(([r, c, g], i) => { const f = FI.find(f => f.r === r && f.c === c); f.near = i + 1; f.gone = g; }); FI.sort((a, b) => (a.near || 99) - (b.near || 99) || a.r - b.r); FI.forEach(f => { f.late = Math.min(1, Math.hypot(f.x, f.z) / 48); });
  const lot = (a, b) => { const x = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return x - Math.floor(x); }, there = (f, k) => k === 0 || k === LN - 1 || lot(f.id, k) > f.gone;
  const LOT = 'float lot(float a, float b) { return fract(sin(a * 12.9898 + b * 78.233) * 43758.5453); }', COME = 'float come = q01(qMore.y * 2.0 - 1.0 * iB.w); vec3 C0 = iA.xyz; float far = length(C0 - fxSeat());';
  const FD = (() => {
    const L = []; for (const f of FI.slice(0, NEAR)) for (let k = LN - 1; k >= 0; k--) if (there(f, k)) L.push([f, k]); const e = new THREE.Mesh(leafGeo(1, 26, L.length, true), SH.material), a = e.geometry.attributes; e.frustumCulled = false;
    L.forEach(([f, k], i) => { a.iPos.array.set([71 + k, U[k], 0, 1], 4 * i); a.iQuat.array.set([f.x, f.y, f.z, 0.02 + 0.9 * f.late], 4 * i); a.iTint.array.set([...tintOf(k).map(v => Math.round(255 * v)), 0], 4 * i); }); return add(e);
  })();
  const FS = (() => {
    const W2 = 0.64, m = FX.links(set, FI.length, { light: 1, minPx: 0.7, maxPx: 1e5, hot: 0, order: 57, uniforms: own(), depth: false, head: PLACE + 'varying vec4 vSkin; varying vec3 vAt; flat varying vec4 vF; flat varying float vHi;\n' + LOT, move: `{ ${COME}
  vec3 ax = vec3(1.0, 0.0, 0.0); float s = mix(-0.137, 1.137, k); A = C0 + ax * (3.30 * s - 1.65); B = A; Ta = ax; Tb = ax; s2 = vec2(s, s + 1e-4); vec3 V = normalize(fxEye() - A), S = normalize(cross(V, ax)); vSkin = vec4(S.y, S.z, dot(V, ax) / max(length(V - ax * dot(V, ax)), 0.2) * ${F(RT / 3.3)}, iA.w); vF = vec4(iB.x, iB.y, come, exp(-0.058 * max(far - 6.0, 0.0))); vAt = A;
  col = vec3(1.0); light = come; vHi = 1.0 + 1.7 * smoothstep(16.0, 52.0, far); w2 = vec2(${F(W2)} * vHi); }`, body: `
  { float cy = vX.x * vHi * ${F(W2 / RT)}, z2 = 1.0 - cy * cy, z = sqrt(max(z2, 0.0)), fs = fwidth(vX.y), hx = fwidth(cy), px = fs * 70.0, kz = vSkin.z, rim = smoothstep(0.0, 2.0 * hx, z2), sF = vX.y + kz * z, sB = vX.y - kz * z, sum = 0.0; vec3 shade = 0.86 + 0.26 * cos(6.2832 * (lot(floor(sF * 70.0 + 0.5), 3.0) + vec3(0.0, 0.33, 0.67))); shade = mix(shade, vec3(0.86), smoothstep(0.3, 0.8, px));
    float inF = smoothstep(-fs, fs, sF) * smoothstep(-fs, fs, 1.0 - sF), inB = smoothstep(-fs, fs, sB) * smoothstep(-fs, fs, 1.0 - sB), cap = inB * (1.0 - inF);
    // (the leaves' edges, before and, fainter, behind; where a pixel spans more than one leaf, what they come to)
    for (int j = 0; j < 2; j++) { float s = (j == 0 ? sF : sB) * 70.0, kk = floor(s + 0.5), th = step(0.0, kk) * step(kk, 70.0) * max(step(vF.y, lot(vF.x, kk)), step(abs(kk - 35.0), 34.5) < 0.5 ? 1.0 : 0.0), d = abs(s - kk), w = 0.075 + 0.5 * px; sum += (j == 0 ? inF : 0.22 * inB * (1.0 - inF * 0.4)) * mix(th * (1.0 - smoothstep(w - 0.5 * px, w + 0.5 * px, d)) * min(1.0, 0.26 / w), 0.26 * (1.0 - vF.y), smoothstep(0.7, 1.6, px)); }
    // (the module's body in it, round, of strands; where nearly all layers are gone its strands have given)
    float by = cy / ${F(BR / RT)}, b2 = 1.0 - by * by, bz = sqrt(max(b2, 0.0)), sx = vX.y, inS = smoothstep(-fs, fs, sx) * smoothstep(-fs, fs, 1.0 - sx), turn = 2.2 * asin(clamp(by, -1.0, 1.0)) + 5.0 * sx + 6.0 * lot(vF.x, 5.0), fine_ = smoothstep(1.2, 0.4, fwidth(turn)), strand = lot(floor(turn), vF.x), groove = mix(0.8, 0.62 + 0.38 * smoothstep(0.0, 0.25, 0.5 - abs(fract(turn) - 0.5)), fine_);
    float gave = smoothstep(0.86, 0.88, vF.y) * smoothstep(0.05, 0.11, 0.07 + 0.10 * strand - abs(sx - 0.30 - 0.4 * strand)), mask = smoothstep(0.0, 2.0 * hx / ${F(BR / RT)}, b2) * inS * (1.0 - gave); vec2 wv = waveAt(vAt, 0.35 * (strand - 0.5));
    float top = 0.30 + 0.70 * smoothstep(-0.7, 0.9, cy), band = mask * (0.25 + 0.75 * bz) * groove * (0.55 + 0.45 * smoothstep(-0.6, 0.8, by)), lone = 1.0 - min(1.0, 1.6 * wv.x);
    vec3 hoop = vec3(0.54, 0.68, 0.76) * shade * ((0.35 + 0.65 * z) * top * 0.80) * (1.0 - 0.6 * wv.x) * (1.0 - vSkin.w), body_ = qCol * (band * (0.20 + 0.42 * wv.y) * lone) + RUN * (wv.x * 1.7 * band), o_ = mix(hoop * sum + RUN * (wv.x * 0.30 * sum * z * (1.0 - vSkin.w)), body_ + hoop * (sum * 0.45 * inF), mask);
    // (the air between: far rows are lost in it, their light longest; and it lies on the ground)
    vec3 air = vec3(0.021, 0.037, 0.047) * (1.0 + 0.75 * (1.0 - vF.w)); float there = max(max(inF, inB) * rim * (1.0 - vSkin.w) * 0.90, mask), y = (cy + 1.18) / (0.5 + 1.25 * (vHi - 1.0)), low = exp(-y * y) * smoothstep(0.0, 0.25, x) * 0.80 * smoothstep(0.92, 0.35, vF.w); o_ = o_ * vF.w + air * (1.0 - vF.w) + (qCol * (0.5 * band * wv.y * (1.0 - min(1.0, 1.6 * wv.x))) + RUN * (2.0 * wv.x * band)) * (0.30 * (1.0 - vF.w));
    float go = vF.z * smoothstep(0.03, 0.16, vF.w); dark = (there * (1.0 - low) + low) * go; o_ = o_ * (there * (1.0 - low)) + (air * 1.35 + RUN * (0.10 * wv.x)) * low; c = c * o_ * (smoothstep(0.03, 0.16, vF.w) / max(g, 1e-3)); }` });
    // (the far ones first, and dark where their bodies are: a row hides what lies behind it)
    Object.defineProperty(m.material, 'blendDst', { configurable: true, enumerable: true, get: () => THREE.OneMinusSrcAlphaFactor, set() {} }); m.material.fragmentShader = m.material.fragmentShader.replace('gl_FragColor = vec4(o, 0.0);', 'gl_FragColor = vec4(o, dark);').replace('void main() {', 'float dark = 0.0; void main() {');
    FI.slice().sort((a, b) => b.r - a.r).forEach((f, i) => { m.at.iA.set([f.x, f.y, f.z, f.near ? 1 : 0], 4 * i); m.at.iB.set([f.id, f.gone, 0, f.late], 4 * i); }); m.at.iCol.fill(255); return add(m);
  })();

  // ================================================================ what is lit: the story's own, or what explore mode shows ==
  const OWN = { seeds: M.known[M.MUSCLE], mod: M.members[M.MUSCLE], heat: M.visits(M.MUSCLE), col: C.muscle, gene: -1, layer: M.L_MUSCLE, on: new Uint8Array(LN).fill(1) }; let V = OWN;
  function show(v) {
    V = v || OWN; aGene.fill(0); for (const i of V.seeds) aGene[4 * i] = 255; for (const i of V.mod) aGene[4 * i + 1] = 255;
    // (a walk run here: its own visits fall off so fast that only its start would show; the thirtieth most visited, and all above it, are drawn as full)
    if (V.heat) { const top = V === OWN ? 1 : Math.max(1e-6, Float32Array.from(V.heat).sort()[N - 30]); for (let i = 0; i < N; i++) aGene[4 * i + 2] = Math.round(255 * Math.min(1, V.heat[i] / top)); } if (V === OWN) aGene[4 * TT + 3] = 255; tGene.needsUpdate = true;
    for (let k = 0; k < LN; k++) aOn[k] = V.on[ORDER[k]] ? 1 : 0; q.qCol.value.set(...FX.lin(V.col)); q.qMore.value.z = V === OWN || !V.mod.length ? 0 : 1; q.qMore.value.w = V === OWN ? 0 : clamp(Math.sqrt(240 / Math.max(20, V.mod.length)) - 0.8, 0, 1.1); picture(); fans();
  }
  // the picture of what is lit (tLit): r a pool of light under each known gene, g under each visited one, by its visits, b how close the module's genes stand (its edge where this is a half), a a small light under each of them
  const DEN = new Float32Array(LS * LS), SUM = new Float32Array(LS * LS * 3), blobs = new Map();
  function splat(to, w, c, i, sg, v) {   // (w numbers a pixel, into the c-th)
    const s = sg * LS / 2.08, r = Math.ceil(2.8 * s); let B = blobs.get(sg); if (!B) { B = new Float32Array(2 * r + 1); for (let a = -r; a <= r; a++) B[a + r] = Math.exp(-a * a / (2 * s * s)); blobs.set(sg, B); }
    const x = Math.round((0.5 + 0.5 * X(i) / 1.04) * LS - 0.5), y = Math.round((0.5 + 0.5 * Y(i) / 1.04) * LS - 0.5); for (let b = Math.max(-r, -y); b <= r && y + b < LS; b++) { const e = v * B[b + r]; for (let a = Math.max(-r, -x); a <= r && x + a < LS; a++) to[w * ((y + b) * LS + x + a) + c] += e * B[a + r]; }
  }
  function picture() {
    DEN.fill(0); SUM.fill(0); for (const i of V.seeds) { splat(SUM, 3, 0, i, 0.016, 0.85); splat(SUM, 3, 0, i, 0.045, 0.28); } for (let i = 0; i < N; i++) { const h = aGene[4 * i + 2] / 255; if (h > 0.12) { splat(SUM, 3, 1, i, 0.016, 0.8 * h * h); splat(SUM, 3, 1, i, 0.045, 0.30 * h * h); } } for (const i of V.mod) { splat(DEN, 1, 0, i, 0.06, 1); splat(SUM, 3, 2, i, 0.013, 0.8); }
    let level = 1; if (V.mod.length) { const at = V.mod.map(i => DEN[Math.round((0.5 + 0.5 * Y(i) / 1.04) * LS - 0.5) * LS + Math.round((0.5 + 0.5 * X(i) / 1.04) * LS - 0.5)]).sort((a, b) => a - b); level = Math.max(1e-3, 0.8 * at[Math.floor(0.04 * at.length)]); }
    for (let k = 0; k < LS * LS; k++) { const x = ((k % LS + 0.5) / LS * 2 - 1) * 1.04, y = ((Math.floor(k / LS) + 0.5) / LS * 2 - 1) * 1.04, r = Math.hypot(x, y); aLit[4 * k] = 255 * Math.min(1, SUM[3 * k]); aLit[4 * k + 1] = 255 * Math.min(1, SUM[3 * k + 1]); aLit[4 * k + 2] = V.mod.length ? 255 * Math.min(1, 0.5 * Math.pow(DEN[k] / level, 0.6)) * clamp((0.985 - r) / 0.03, 0, 1) : 0; aLit[4 * k + 3] = 255 * Math.min(1, SUM[3 * k + 2]); } tLit.needsUpdate = true;
  }
  // the lines from one gene: those the walker may choose from at each of its first steps, or all of the picked gene's
  function fans() {
    const { iA, iB, iCol, iAux } = WF.at; let i = 0; const put = (k, a, b, n) => { if (i >= FANS) return; iA[4 * i] = X(a); iA[4 * i + 1] = Y(a); iA[4 * i + 2] = X(b); iA[4 * i + 3] = Y(b); iB[4 * i] = k; iB[4 * i + 1] = n; iB[4 * i + 2] = Math.hypot(X(a) - X(b), Y(a) - Y(b)); i++; };
    const star = (g, l, most, ok, n) => { const { off, nb } = M.adj(l), L = []; for (let j = off[g]; j < off[g + 1]; j++) if (!ok || ok(nb[j])) L.push(nb[j]); const st = Math.max(1, L.length / most); for (let j = 0; j < L.length; j += st) put(SLOT[l], g, L[Math.floor(j)], n); };
    if (V.gene >= 0) { star(V.gene, V.layer, 60, null, -1); let full = 0; for (let l = 0; l < LN; l++) if (M.full[l] && M.deg(V.gene, l)) full++; const most = Math.max(4, Math.floor((FANS - 70) / Math.max(1, full))); for (let l = 0; l < LN; l++) if (l !== V.layer && M.full[l]) star(V.gene, l, most, null, -1); }
    else if (V === OWN) { const is = new Set(OWN.mod); for (let n = 0; n < 40; n++) if (W3.kind[n] === 0) star(W3.gene[n], ORDER[W3.slot[n]], 22, x => is.has(x), n); }
    WF.geometry.instanceCount = i; iCol.fill(255); for (let e = 0; e < i; e++) iAux[4 * e + 1] = 255; WF.sent();
  }
  show(null);

  // ================================================================ where everything stands ==
  // the frame of the row, its columns a gene's x, a gene's y, the axis; the leaves' middles, radii, the threads' way (Z along the axis, B their spread, OX OY aside)
  const E1 = [1, 0, 0], E2_ = [0, 1, 0], E3 = [0, 0, 1], Z = new Float32Array(LN), B = new Float32Array(LN), OX = new Float32Array(LN), OY = new Float32Array(LN), PX = new Float32Array(LN), PY = new Float32Array(LN), PZ = new Float32Array(LN), RA = new Float32Array(LN), LX = new Float32Array(LN), LY = new Float32Array(LN), HI = new Float32Array(LN), P0 = [0, 0, 0], P1 = [0, 0, 0], PO = [0, 0, 0], WP = [0, 0, 0];
  const turnBy = (v, x, y, z, a, b, c) => { let s = Math.sin(a), k = Math.cos(a), t = y * k + z * s; z = -y * s + z * k; y = t; s = Math.sin(b); k = Math.cos(b); t = x * k + z * s; z = -x * s + z * k; x = t; s = Math.sin(c); k = Math.cos(c); v[0] = x * k - y * s; v[1] = x * s + y * k; v[2] = z; };
  const FLOOR = 0.62, floorZ = k => FLOOR * k, wideZ = k => (k < 2 ? -0.43 + 0.86 * k : 1.29 + 0.34 * (k - 2));
  function hillJS(x, y) { const u = clamp((0.5 + 0.5 * x / 1.04) * HS - 0.5, 0, HS - 1.001), v = clamp((0.5 + 0.5 * y / 1.04) * HS - 0.5, 0, HS - 1.001), a = Math.floor(u), b = Math.floor(v), f = u - a, g = v - b, i = 4 * (b * HS + a) + 3; return ((HILL[i] * (1 - f) + HILL[i + 4] * f) * (1 - g) + (HILL[i + 4 * HS] * (1 - f) + HILL[i + 4 * HS + 4] * f) * g) / 255; }
  function leafJS(o, x, y, k, h) {   // (onLeaf)
    let z = h + HI[k] * hillJS(x, y); const a = Math.hypot(LX[k], LY[k]); if (a > 1e-3) { const dx = LX[k] / a, dy = LY[k] / a, t = x * dx + y * dy, s = Math.sin(a), c = Math.cos(a), m = t * c - z * s - t; x += dx * m; y += dy * m; z = t * s + z * c; } const r = RA[k];
    o[0] = PX[k] + r * (E1[0] * x + E2_[0] * y + E3[0] * z); o[1] = PY[k] + r * (E1[1] * x + E2_[1] * y + E3[1] * z); o[2] = PZ[k] + r * (E1[2] * x + E2_[2] * y + E3[2] * z); return o;
  }
  function axisJS(o, x, y, s) { const u = clamp(s, 0, 1) * (LN - 1), i = Math.min(LN - 2, Math.floor(u)), f = u - i, r = lerp(B[i], B[i + 1], f), a = x * r + lerp(OX[i], OX[i + 1], f), b = y * r + lerp(OY[i], OY[i + 1], f), z = lerp(Z[i], Z[i + 1], f); for (let j = 0; j < 3; j++) o[j] = E1[j] * a + E2_[j] * b + E3[j] * z; o[0] += q.qOff.value.x; o[1] += q.qOff.value.y; o[2] += q.qOff.value.z; return o; }
  const arc_ = len => 0.010 + 0.30 * len * (0.35 + 0.65 * len), put = (r, k, a, b, c, d) => { const i = 4 * (r * LN + k); aL[i] = a; aL[i + 1] = b; aL[i + 2] = c; aL[i + 3] = d; };
  const stage = [0, 0, 0, 0, 0];
  const HOMEC = [1, 0.47, 0.16], now = { open: 0, all: 0, turn: 0, two: 0 };

  function update(S, t) {
    const all = S.stack_all, eAll = s01(all / 0.9), two = S.stack_two, more = S.stack_more, turn = s01(S.stack_turn), lay = s01(S.stack_lay), open = s01(S.stack_open), flesh = s01(S.stack_flesh), flex = S.stack_flex, rp = S.stack_rope, back = s01(1.5 * rp), face = Math.max(s01(S.stack_face), turn), body = S.stack_body, fray = S.stack_fray;
    now.open = open; now.all = eAll; now.turn = turn; now.two = more > 0.4 ? 0 : two; const a = PI / 2 * lay, b = -PI / 2 * face, c = -PI / 2 * turn; turnBy(E1, 1, 0, 0, a, b, c); turnBy(E2_, 0, 1, 0, a, b, c); turnBy(E3, 0, 0, 1, a, b, c); q.qRot.value.set(E1[0], E2_[0], E3[0], E1[1], E2_[1], E3[1], E1[2], E2_[2], E3[2]);
    const L = lerp(lerp(2.0, 3.3, s01(S.stack_air)) + 1.5 * Math.max(0, S.stack_air - 1), 2.0 * (1 - 0.20 * flex), flesh), hi = 0.105 * lay * (1 - eAll * (1 - open)), off = q.qOff.value; off.set(0, 0, 0, 1);
    stage[1] = S.stack_few; stage[2] = S.stack_half; stage[3] = S.stack_most; stage[4] = S.stack_last;
    for (let k = 0; k < LN; k++) {
      // the three ways to stand: floor on floor, in the row, three floors wide apart; how each comes in
      const u = U[k], m = 2 * u - 1, belly = lerp(1, (0.46 + 0.80 * Math.pow(Math.max(0, Math.sin(PI * (0.04 + 0.92 * u))), 0.9)) * (1 + 0.32 * flex * (1 - m * m)), flesh), zT = (u - 0.5) * L, rT = RT * belly; let zA = floorZ(Math.min(k, FN)), rA = R0, on = 1, dx = 0, dy = 0, dz = 0, lx = 0, ly = 0, flare = 0.10, e = eAll;
      if (k === 1) { const x = out3(two / 0.42); on = two > 0.001 || all > 0.02 ? 1 : 0; dy = 1.25 * (1 - x) * (1 - eAll); lx = 0.30 * (1 - x) * (1 - eAll); flare += 0.8 * (1 - x); }
      else if (k > 1 && k < FN) { const x = clamp(more - (k - 2), 0, 1), y = out3(x), w = 1 - Math.max(y, s01(all * 4)); on = x > 0.001 || all > 0.02 ? 1 : 0; dx = 2.6 * w; dy = 0.30 * w; dz = (k % 2 ? -1.3 : -0.2) * w; ly = -0.55 * w; lx = 0.20 * w * (k % 2 ? 1 : -1); flare += 0.9 * w; }
      else if (k >= FN) { const x = clamp(all * 1.45 - 0.05 - 0.42 * (k - FN) / (LN - FN), 0, 1); e = out3(x); on = x > 0.001 ? 1 : 0; zA = zT + 3.4; rA = lerp(R0, RT, eAll); flare += 1.1 * (1 - e) * on; }
      let z = lerp(zA, zT, e), r = lerp(rA, rT, k >= FN ? eAll : e); if (open > 0) { z = lerp(z, wideZ(k), open); r = lerp(r, R0, open); if (k > 1) flare *= 1 - 0.7 * open; }
      const tight = eAll * (1 - open), sway = tight * (1 - flesh), ox = sway * 0.014 * Math.sin(2.6 * u + 0.4 + 0.11 * t), oy = sway * 0.018 * Math.sin(3.4 * u - 0.5 + 0.13 * t); Z[k] = z; B[k] = lerp(rA, rT, eAll) * (1 - open) + R0 * open; OX[k] = ox; OY[k] = oy;
      if (all < 0.5 && k >= FN && open === 0) { Z[k] = floorZ(FN); }
      let px = E1[0] * ox + E2_[0] * oy + E3[0] * z + dx, py = E1[1] * ox + E2_[1] * oy + E3[1] * z + dy, pz = E1[2] * ox + E2_[2] * oy + E3[2] * z + dz; if (k > 1) r *= 1 - s01((open - 0.45) / 0.50); r *= (1 - 0.10 * flesh - 0.45 * s01((flesh - 0.25) / 0.35)) * (1 - s01((rp - 0.10) / 0.50));
      // taken away: up out of the row (a few towards you), its edge alight, it hangs there a moment, and goes
      const r1 = RND(k + 311), r2 = RND(k + 517), st = STAGE[k]; let g = clamp((S.stack_out - LOSE[k]) / 0.06, 0, 1); if (st) g = Math.max(g, clamp(stage[st] * 1.35 - 0.35 * r1, 0, 1));
      if (g > 0) { const up = out3(g / 0.62), gone = s01((g - 0.66) / 0.34), way = st > 1 && k % 3 === 0 ? -1 : 1; py += way * (up * (1.02 + 0.30 * r2) + 0.30 * gone); pz += up * 0.34 * (r1 - 0.3); px += up * 0.10 * (r2 - 0.5); lx += 0.42 * up * (r1 - 0.4) * way; ly += 0.35 * up * (r2 - 0.5); flare += 1.5 * s01(g / 0.18) * (1 - gone); r *= 1 - gone; if (gone > 0.995) on = 0; }
      if (k === LUCK && S.stack_doubt > 0) { const w = s01(S.stack_doubt); py += 0.52 * w; flare += 2.0 * w; }
      if (open > 0 && k >= FN) { r *= 1 - open; if (open > 0.995) on = 0; }
      if (flesh > 0.985 || rp > 0.6) on = 0; PX[k] = px; PY[k] = py; PZ[k] = pz; RA[k] = r; LX[k] = lx; LY[k] = ly; HI[k] = hi; if (!aOn[k]) on = 0;
      const lit = S.stack_mod > 0.01 || S.stack_seeds > 0.01 ? 0.5 : 1; put(0, k, px, py, pz, r); put(1, k, lx, ly, hi, on); put(2, k, flare * (1 - flesh) * (1 - 0.6 * back) * (1 - 0.72 * S.stack_line * (1 - open) * (1 - s01(2 * S.stack_mod))), k === LUCK ? 1 + 1.5 * S.stack_doubt : 1, k === 0 ? s01(1.4 * S.stack_one - 0.4) * 0.8 : k === 1 ? s01(2.6 * two - 1.4) * 0.8 : k < FN ? Math.max(s01(all * 4), clamp(more - (k - 2) - 0.0, 0, 1)) : k === LN - 1 ? 1 : lit, k ? 1 + s01(body * 1.2) * (1 - s01(5 * g)) : s01(lay * 2.2) + s01(body * 1.2)); put(3, k, aTint[3 * k], aTint[3 * k + 1], aTint[3 * k + 2], aVein[k]); put(4, k, Z[k], B[k], ox, oy);
    }
    let same = true; for (let i = 0; i < aL.length; i++) if (aL[i] !== aWas[i]) { same = false; break; } if (!same) { aWas.set(aL); tLeaf.needsUpdate = true; }

    const w = S.stack_walk, wk = s01(w * 18) * (1 - s01((S.stack_worn - 0.75) * 4)) * (1 - s01(3 * S.stack_mod)), seeds = S.stack_seeds, worn = S.stack_worn, mod = S.stack_mod, thr = S.stack_line, gold = S.stack_gold, tw = s01(two / 0.42), kin = Math.max(seeds, worn, mod);
    q.qLit.value.set(seeds, worn, mod, gold); q.qBody.value.set(s01(body / 0.75), s01((body - 0.45) / 0.55) * (1 - s01((rp - 0.45) / 0.5)), s01(body * 1.2), 0.515 * Math.abs(Z[LN - 1] - Z[0])); q.qEnd.value.set(fray, rp, S.stack_one, flesh);
    q.qTwo.value.set(1 - s01(4 * all), clamp((two - 0.30) / 0.20, 0, 1), S.stack_rings > 0 && S.stack_rings < 1 ? lerp(-0.1, 1.5, S.stack_rings) : -9, s01((two - 0.50) / 0.10) * (1 - s01(more))); q.qChg.value.set(s01((two - 0.50) / 0.10) * (1 - s01(3 * all)), clamp((two - 0.58) / 0.20, 0, 1), clamp((two - 0.74) / 0.26, 0, 1), s01((two - 0.88) / 0.12) * (1 - s01(3 * more)));
    { const h = q.qHome.value, c = q.qCol.value, x = Math.max(open, wk, s01(3 * worn)) * (1 - s01(2 * mod)); h.set(lerp(c.x, HOMEC[0], x), lerp(c.y, HOMEC[1], x), lerp(c.z, HOMEC[2], x)); }   // (the walker's homes: warm, like windows at night)
    q.qMore.value.x = 0.85 * Math.max(wk, 0.8 * worn, 0.5 * s01(3 * seeds)); q.qMore.value.y = S.stack_field; { const w = S.stack_wave, k = Math.floor(w); q.qWave.value.set(-0.35 + 5.3 * (w - k), k > 0 ? 1 : 0, 0, 0); }
    // (threads: between the two leaves as the second takes its place; on each new floor; then through all)
    const plumb = s01((two - 0.18) / 0.30) * (1 - s01((two - 0.5) / 0.3) * (1 - 0.35 * s01(more))), upTo = all < 0.02 ? (1 + clamp(more, 0, 4)) / 70 * s01((two - 0.18) / 0.24) : Math.max(5 / 70 * (1 - s01(all * 5)), thr); q.qHead.value.set(open > 0.5 || kin > 0.01 && all > 0.5 ? 1 : upTo, (all < 0.02 ? 0.22 * plumb : lerp(0.42 * (1 - s01(5 * all)), 0.85, s01(thr * 6))) * (1 - 0.94 * kin) * (1 - flesh) * (1 - open), lerp(lay, open, eAll), S.stack_lift);
    q.qGl.value.set((1 - 0.62 * q.qTwo.value.w) * lerp(1 - 0.35 * s01(S.stack_one), 0.62 + 0.5 * (1 - turn) * (1 - kin), tight0(eAll, open)) * (1 - 0.72 * s01(1.5 * kin)), (1 - 0.6 * s01(1.5 * kin)) * lerp(0.16, 0.42, tight0(eAll, open)), seeds * 0.8 * (1 - mod) * (1 - 0.8 * worn), worn * 1.0 * (1 - 0.75 * mod));
    TH.material.depthTest = all < 0.5;
    // the walk: where the lamp is (as wayAt and paceOf have it)
    const wide = open > 0.5 ? 0 : 1, G = wide ? W : W3; q.qW.value.set(w, wk * (1 - s01((w - 16) / 8) * s01(4 * S.stack_many)), S.stack_many, wide); qWP.value.w = wk * (1 - s01((w - 14) / 6) * s01(4 * S.stack_many)); q.qPool.value.set(0, 0, -9, 0); qWH.value.w = 0;
    if (wk > 0) { const n = Math.min(1023, Math.floor(w)), f = w - n, kd = G.kind[n], e = kd === 2 ? 1 - Math.pow(1 - clamp((f - 0.08) / 0.24, 0, 1), 2) : s01((f - 0.26) / 0.52), g0 = G.gene[n], g1 = G.gene[n + 1], ka = wide ? SLOT[W.layer[n]] : W3.slot[n], kb = wide ? SLOT[W.layer[n + 1]] : W3.slot[n + 1], len = Math.hypot(X(g0) - X(g1), Y(g0) - Y(g1)), bow = 4 * e * (1 - e), op = open;
      if (kd === 0) leafJS(WP, lerp(X(g0), X(g1), e), lerp(Y(g0), Y(g1), e), ka, 0.02 + (0.06 + 0.36 * len) * bow); else { leafJS(P0, X(g0), Y(g0), ka, 0.02); leafJS(P1, X(g1), Y(g1), kb, 0.02); const h = kd === 2 ? bow * RA[ka] * (0.05 + 0.10 * len) * op : 0; for (let j = 0; j < 3; j++) WP[j] = lerp(P0[j], P1[j], e) + E3[j] * h; if (kd === 2) { WP[1] += (1 - op) * bow * 0.17; WP[2] += (1 - op) * bow * 0.12; } }
      WT.material.depthTest = lamp.material.depthTest = !(kd === 1 && op > 0.99 && e > 0 && e < 1);   // (from one layer to the next the light is seen through the dark glass of the upper one, or most of the way would be hidden)
      qWP.value.x = WP[0]; qWP.value.y = WP[1]; qWP.value.z = WP[2]; const near = kd === 0 ? 1 - 0.6 * bow : Math.pow(Math.abs(2 * e - 1), 3); q.qPool.value.set(lerp(X(g0), X(g1), e), lerp(Y(g0), Y(g1), e), kd === 0 || e < 0.5 ? ka : kb, qWP.value.w * near);
      if (kd === 2 && f > 0.28) { const x = clamp((f - 0.28) / 0.62, 0, 1); leafJS(P1, X(g1), Y(g1), kb, 0.03); qWH.value.set(P1[0], P1[1], P1[2], qWP.value.w * 1.7 * Math.sin(PI * Math.pow(x, 0.38))); } }
    // who is drawn
    const row = eAll * (1 - open), sl = q.qSlot.value; for (let k = 0; k < FN; k++) sl[k] = row > 0.97 ? (k === 0 && flesh < 0.5 ? LN - 1 : -1) : k < (open > 0.95 ? 2 : FN) ? k : -1; { const n = clamp(more > 0.001 || all > 0.02 ? FN : two > 0.001 ? 2 : 1, 1, FN); SH.geometry.instanceCount = all > 0.02 ? FN : Math.min(n, 2 + Math.ceil(more)); }
    BD.geometry.instanceCount = N * (row > 0.97 ? 1 : open > 0.95 ? 2 : Math.min(FN, 1 + (two > 0.001 ? 1 : 0) + Math.ceil(more))); for (const o of BD.children) o.geometry = BD.geometry;
    BD.visible = rp < 0.5 && flesh < 0.9 && body < 0.85; const thin = q.qThin.value = lerp(lerp(lerp(0.57, 0.55, s01((two - 0.02) / 0.28)), 0.30, s01(1.7 * more)), 0.11, all > 0.02 ? 1 : Math.max(open, s01(more - 1)));
    { const first = two <= 0.30 && all < 0.001, r = thin < 0.115 ? 4 : Math.min(RK, Math.ceil(thin * RK)), on = S.stack_one > 0.001 && row < 0.98, m = first ? L1 : LA; L1.visible = on && first; LA.visible = on && !first; GN.visible = on && two > 0.30 && two < 0.779 && open < 0.001;  m.geometry.instanceCount = m.userData.at[r]; const u = m.userData, high = !first && more > 0.001; if (!first) m.children[0].geometry = high ? u.geo3 : u.geo; m.children[0].geometry.instanceCount = all > 0.001 && open < 0.001 ? 0 : (high ? u.upper : u.deep)[r]; }
    LR.visible = more > 0.001 && all < 0.98 && open < 0.02; LE.visible = row > 0.97 && flesh < 0.5 && rp < 0.3 && body < 0.5; { const n = clamp(Math.ceil(more), 0, 4); LR.geometry.instanceCount = LRN[n]; LR.children[0].geometry.instanceCount = all > 0.001 ? 0 : LRH[n]; }
    { const far = q.qHead.value.x, few = far < 5.001 / 70 || open > 0.995, up = open > 0.995 ? 1 : clamp(Math.ceil(70 * far - 0.001), 0, 5), deep = (plumb > 0.02 && all < 0.02 || kin > 0.002 || gold > 0.002 || rp > 0) && S.stack_field < 0.05 && flesh < 0.02, a = TH.userData, b = TM.userData; TH.geometry.instanceCount = few ? up * a.few : a.n; TH.children[0].geometry.instanceCount = !deep || !few && V === OWN ? 0 : TH.geometry.instanceCount; TM.geometry = rp >= 0.4 ? b.finer : body > 0 || rp > 0 ? b.fine : b.plain; TM.geometry.instanceCount = few ? up * b.few : b.n; b.deep = deep; TM.children[0].geometry = TM.geometry; }
    SH.visible = SR.visible = flesh < 0.62 && rp < 0.65; SR.visible = SR.visible && all > 0.01 && open < 0.995;
    TM.visible = q.qHead.value.x > 0.001 && (q.qHead.value.y > 0.002 || kin > 0.001 || gold > 0.001 || rp > 0); FM.visible = body > 0.45 && rp < 0.98; TH.visible = TM.visible && rp < 0.4 && body < 0.5; if (body > 0.99 && rp < 0.3) TM.visible = false; FB.visible = flesh > 0.004 && rp < 0.01; WT.visible = qWP.value.w > 0.002 || q.qW.value.y > 0.002; lamp.visible = qWP.value.w > 0.002; WM.visible = S.stack_many > 0.002; WF.visible = V.gene >= 0 ? all > 0.1 && rp < 0.99 : q.qW.value.y > 0.002 && w < 41 && !wide; FD.visible = FS.visible = S.stack_field > 0.002;
    set.stop = lerp(1, 1.4, Math.max(lay * (1 - eAll), open)) * (1 - 0.9 * S.stack_field);
  }
  const tight0 = (e, o) => e * (1 - o);

  // ================================================================ what explore mode acts through ==
  // what a ray (world) meets first: a gene on a floor that is there, or a thread of the row (a lit one sooner than a dark one before it), or a light of the row's last leaf
  const inv = new THREE.Matrix4(), O = new THREE.Vector3(), D = new THREE.Vector3(), dot3 = (a, v) => a[0] * v.x + a[1] * v.y + a[2] * v.z;
  function pick(rc) {
    set.group.updateWorldMatrix(true, false); inv.copy(set.group.matrixWorld).invert(); O.copy(rc.ray.origin).applyMatrix4(inv); D.copy(rc.ray.direction).transformDirection(inv); let best = -1, near = 1, first = 1e9;
    const ox = dot3(E1, O), oy = dot3(E2_, O), oz = dot3(E3, O), dx = dot3(E1, D), dy = dot3(E2_, D), dz = dot3(E3, D), on = k => aL[4 * (LN + k) + 3] > 0.5;
    const leaf = (k, reach) => { if (!on(k) || Math.abs(dz) < 1e-4) return; const s = (dot3(E3, { x: PX[k], y: PY[k], z: PZ[k] }) - oz) / dz, x = (ox + s * dx - (E1[0] * PX[k] + E1[1] * PY[k] + E1[2] * PZ[k])) / RA[k], y = (oy + s * dy - (E2_[0] * PX[k] + E2_[1] * PY[k] + E2_[2] * PZ[k])) / RA[k]; if (s <= 0 || s > first || x * x + y * y > 1.05) return; let b = -1, m = 1; for (let i = 0; i < N; i++) { const d = Math.hypot(X(i) - x, Y(i) - y) / reach; if (d < m) { m = d; b = i; } } first = s; best = b; };
    if (now.all < 0.5 || now.open > 0.5) { for (let k = 0; k < FN; k++) leaf(k, 0.034); return best; }
    if (dz < 0) { leaf(LN - 1, 0.036); if (best >= 0) return best; } best = -1;
    const lo = Z[0], hi = Z[LN - 1], dd = dx * dx + dy * dy, R = B[35]; near = 1e9; for (let i = 0; i < N; i++) { const x = R * X(i) - ox, y = R * Y(i) - oy; let v = dd > 1e-6 ? (x * dx + y * dy) / dd : 0; const z = oz + v * dz; if ((z < lo || z > hi) && Math.abs(dz) > 1e-6) v = ((z > hi ? hi : lo) - oz) / dz; if (v <= 0) continue;
      const lit = (aGene[4 * i] && q.qLit.value.x > 0.5) || (aGene[4 * i + 1] && q.qLit.value.z > 0.5) || (i === TT && q.qLit.value.w > 0.5), d = Math.hypot(x - v * dx, y - v * dy) / 0.012 * (lit ? 0.5 : 1), far = v + 0.12 * d - (lit ? 0.6 : 0); if (d < 1 && far < near) { near = far; best = i; } }
    return best;
  }
  const pos = i => (now.all < 0.5 ? leafJS(PO, X(i), Y(i), 0, 0.03) : now.open > 0.5 ? leafJS(PO, X(i), Y(i), 1, 0.03) : axisJS(PO, X(i), Y(i), 1));

  // ================================================================ the light round it ==
  // stack_mood: 0 night green (the floors), 1 wine (the muscle), 2 dusk (the walk), 3 cold steel (the test), 4 warm charcoal (the rope, as the next scene has it). In steps so small that none is seen: each a mood of its own, made once
  const MOODS = [['#0b1416', '#05090a', '#183a3e', 0.95, 0.0], ['#120a09', '#070403', '#41201a', 0.80, 0.02], ['#110b10', '#070406', '#36212a', 0.85, 0.0], ['#0b0f13', '#050709', '#26343f', 0.95, 0.06], ['#0f0b0a', '#060404', '#2e211c', 0.72, 0.04]], FINE = 40, MD = [];
  { const c = (a, b, f) => '#' + [1, 3, 5].map(i => Math.round(lerp(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), f)).toString(16).padStart(2, '0')).join(''); for (let i = 0; i <= 4 * FINE; i++) { const k = Math.min(3, Math.floor(i / FINE)), f = i / FINE - k, a = MOODS[k], b = MOODS[k + 1]; MD.push({ top: c(a[0], b[0], f), low: c(a[1], b[1], f), pool: c(a[2], b[2], f), size: lerp(a[3], b[3], f), up: lerp(a[4], b[4], f) }); } }
  let moodAt = 0;

  // ================================================================ names, views, controls ==
  const A1 = [0, 0, 0], A2 = [0, 0, 0], A3 = [0, 0, 0], AF = Array.from({ length: FN }, () => [0, 0, 0]), clear = S => 1 - s01(3 * S.stack_rope), sm = (() => { let x = 0, y = 0; for (const i of OWN.seeds) { x += X(i); y += Y(i); } return [x / OWN.seeds.length, y / OWN.seeds.length]; })();
  const some_ = n => String(n).replace(/\B(?=(\d{3})+$)/g, ','), changed = (at, x) => (at === 'heart' ? (x < 0.56 ? '' : x < 0.80 ? T('lbl.linesGone', some_(M.two.muscle)) : T('lbl.linesNew', some_(M.two.heart))) : x < 0.80 ? '' : T('lbl.linesOnly', some_(M.two.muscle)));
  const walking = (k, a, b) => ({ text: () => [T(k), ''], at: 'walker', cls: 'amb', alpha: S => S.stack_open * s01(5 * (S.stack_walk - a)) * (1 - s01(6 * (S.stack_walk - b))) }), floorAt = k => () => { const a = AF[k], r = RA[k]; a[0] = PX[k] + 0.68 * r; a[1] = PY[k] + 0.04; a[2] = PZ[k] + 0.76 * r; return a; };
  const V1 = J.disc.view, V2 = J.rope.view, base = update;
  Object.assign(set, {
    params: { stack_one: 0, stack_two: 0, stack_all: 0, stack_turn: 0, stack_gold: 0, stack_seeds: 0, stack_walk: 0, stack_worn: 0, stack_mod: 0, stack_out: 0, stack_field: 0, stack_rope: 0,
      stack_lay: 0, stack_more: 0, stack_line: 0, stack_air: 0, stack_flesh: 0, stack_flex: 0, stack_rings: 0, stack_lift: 0, stack_face: 0, stack_open: 0, stack_many: 0, stack_doubt: 0, stack_few: 0, stack_half: 0, stack_most: 0, stack_last: 0, stack_body: 0, stack_fray: 0, stack_mood: 0, stack_wave: 0 },
    update(S, t) { base(S, t); moodAt = Math.round(clamp(S.stack_mood, 0, 4) * FINE); },
    cam: { default: [24, 16, 4.6, 0, 0, 0], one: V1, low: [-16, 21, 2.75, 0.0, 0.08, 0.02], two: [10, 21, 3.1, 0, 0.36, 0], floor2: [16, 20, 2.7, 0, 1.02, 0], floor3: [8, 20, 2.7, 0, 1.64, 0], floor4: [0, 20, 2.7, 0, 2.26, 0], floor5: [-10, 21, 2.8, 0, 2.86, 0], tower: [-24, 14, 2.8, 0, 0.9, 0],
      row: [34, 15, 4.3, 0, 0, 0], side: [18, 13, 4.6, 0, 0, 0], along: [52, 9, 2.3, 0.6, 0, 0], muscle: [-12, 9, 3.3, 0, 0, 0], gold: [-24, 9, 2.3, 0, 0.12, 0.1],
      walk: [-7, 29, 2.95, 0, 0.0, 0.03], worn: [6, 27, 3.0, 0, 0.03, 0.05], tall: [14, 20, 2.6, 0, 0.6, 0.05], roof: [14, 44, 2.3, 0, 2.42, 0.05], module: [26, 24, 4.4, 0, 0.1, 0], out: [30, 14, 4.4, 0, 0.12, 0], near: [38, 10, 3.0, 0.35, 0.1, 0], field: [23, 14, 6.8, 0.3, 0.35, -2.0], held: [-20, 9, 3.2, 0.1, -0.05, 0], rope: V2 },
    anchors: { one: [0, 0, 0], row: [0.1, 0.52, 0], gold: () => { axisJS(A1, X(TT), Y(TT), 0.62); A1[1] += 0.34; A1[2] += 0.20; return A1; }, seeds: () => { leafJS(A2, sm[0] + 0.24, sm[1] + 0.05, 0, 0.10); return A2; }, walker: () => { A3[0] = WP[0]; A3[1] = WP[1] + 0.07; A3[2] = WP[2]; return A3; }, muscle: floorAt(0), heart: floorAt(1), brain: floorAt(2), kidney: floorAt(3), together: floorAt(4), symptoms: floorAt(5), first: floorAt(0), body: () => { A3[0] = 0.62; A3[1] = -0.30; A3[2] = 0.30; return A3; }, roof: () => { leafJS(A3, 0.96, 0.30, LN - 1, 0.05); return A3; } },
    labels: [{ text: () => [T('lbl.muscleLayer'), ''], at: 'first', alpha: S => s01(3 * S.stack_one - 1) * (1 - s01(6 * S.stack_two)) }, ...[['lbl.muscle', 'muscle'], ['lbl.heart', 'heart']].map(([k, at]) => ({ text: () => [T(k), now.all > 0 || now.open > 0 ? '' : changed(at, now.two)], at, alpha: S => Math.max(s01(5 * S.stack_two - 1.6) * (1 - s01(2 * S.stack_more)) * (1 - s01(14 * S.stack_all)), S.stack_open * (1 - s01(4 * S.stack_worn)) * s01(8 * S.stack_seeds)) })),
      ...[['lbl.brain', 'brain', 2], ['lbl.kidney', 'kidney', 3], ['lbl.together', 'together', 4], ['lbl.symptoms', 'symptoms', 5]].map(([k, at, n]) => ({ text: () => [T(k), ''], at, alpha: S => s01(3 * (S.stack_more - (n - 2)) - 1.4) * (1 - s01(2.2 * (S.stack_more - (n - 1)))) * (1 - s01(14 * S.stack_all)) })),
      { text: () => [T('lbl.titin'), ''], at: 'gold', cls: 'amb', alpha: S => s01(3 * S.stack_gold - 1.6) * clear(S) }, { text: () => [T('lbl.seeds'), ''], at: 'seeds', alpha: S => S.stack_seeds * S.stack_open * (1 - s01(5 * S.stack_walk)) * (1 - S.stack_mod) * (V === OWN ? 1 : 0) }, walking('lbl.line', 0.22, 0.85), walking('lbl.across', 1.2, 1.88), walking('lbl.homeward', 4.2, 4.95),
      { text: () => [T('lbl.module'), ''], at: 'roof', alpha: S => s01(3 * S.stack_mod - 2) * (1 - S.stack_turn) * clear(S) * (V === OWN ? 1 : 0), minor: true }, { text: () => [T('lbl.module'), ''], at: 'body', alpha: S => s01(4 * S.stack_body - 3) * (1 - s01(4 * S.stack_field)) * (1 - s01(3 * S.stack_fray)) * clear(S) }],
    controls: [{ key: 'view', label: T('ctl.view'), options: [['side', T('ctl.stack.side')], ['row', T('ctl.stack.row')], ['one', T('ctl.stack.one')], ['two', T('ctl.stack.two')], ['muscle', T('ctl.stack.muscle')]] }, { key: 'lit', label: T('ctl.stack.lit'), options: [['mod', T('ctl.stack.mod')], ['seeds', T('ctl.stack.seeds')], ['walk', T('ctl.stack.walk')], ['worn', T('ctl.stack.worn')], ['gold', T('ctl.stack.gold')], ['none', T('ctl.none')]] }, { key: 'gone', label: T('ctl.stack.gone'), options: [['no', T('ctl.stack.no')], ['half', T('ctl.stack.half')], ['most', T('ctl.stack.most')]] }],
    explore(c) { const v = c.view, l = c.lit, meat = v === 'muscle' ? 1 : 0, row = v === 'side' || v === 'row' ? 1 : 0; return { stack_lay: v === 'one' ? 0.62 : 1, stack_one: 1, stack_two: v === 'two' || row || meat ? 1 : 0, stack_all: row || meat, stack_turn: row || meat, stack_air: row, stack_line: row || meat, stack_flesh: meat, stack_flex: 0, stack_mod: l === 'mod' && row ? 1 : 0, stack_seeds: (l === 'seeds' || l === 'walk') && row ? 1 : 0, stack_walk: l === 'walk' && row ? 0.001 + (c.t * 0.6) % 1000 : 0, stack_worn: l === 'worn' && row ? 0.74 : 0, stack_gold: l === 'gold' ? Math.max(row, meat) : 0, stack_lift: l === 'gold' && meat ? 1 : 0, stack_out: !row || c.gone === 'no' ? 0 : c.gone === 'half' ? 0.5 : 0.86, stack_field: 0, stack_rope: 0, stack_mood: meat }; },
    api: () => ({ show, pick, pos }),
  });
  Object.defineProperty(set, 'mood', { configurable: true, enumerable: true, get: () => MD[moodAt] });
  return set;
};
SETS.stack.prep = ms => MODELS.prep('stack', ms) && MUSCLE_DATA.prep(ms);
{ const J = MUSCLE_DATA.join; SETS.stack.fit = { one: J.disc.fit, low: [0, 0, 0.35, -0.03, 0, 0], two: [0, 0, 0.7, -0.03, 0, 0], floor2: [0, 0, 0.5, 0, 0, 0], floor3: [0, 0, 0.5, 0, 0, 0], floor4: [0, 0, 0.5, 0, 0, 0], floor5: [0, 0, 0.5, 0, 0, 0], row: [0, 0, 1.0, 0, 0, 0], side: [0, 0, 1.6, 0, 0, 0], muscle: [0, 0, 0.9, 0, 0, 0], gold: [0, 0, 0.7, 0, 0, 0], walk: [0, 0, 0.55, -0.03, 0, 0], worn: [0, 0, 0.55, -0.03, 0, 0], module: [0, 0, 0.6, 0, 0, 0], out: [0, 0, 1.4, 0, 0, 0], field: [0, 0, 0.8, 0, 0, 0], held: [0, 0, 2.1, -0.40, 0, 0], rope: J.rope.fit }; }
SETS.stack.narrow = { one: 1.25, low: 1.3, two: 1.4, floor2: 1.4, floor3: 1.4, floor4: 1.4, floor5: 1.4, side: 1.5, row: 1.4, muscle: 1.5, gold: 1.25, walk: 1.35, worn: 1.35, tall: 1.2, roof: 1.3, module: 1.4, out: 1.5, field: 1.15, held: 1.6, rope: 1.4 };
