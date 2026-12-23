// A STAND-IN (src/README.md, "Stand-ins"), though it draws the real data: a layer of genes and links, a second beside it, all of them in a row with each gene's thread drawn
// through, the walk, the module, layers taken away, the module drawn out as a rope. Its params, views, anchors, api and hand-overs are final; the drawing is plain.
// The set's row runs along its own z, its first layer in front; stack_turn turns it so that it lies along the world's x, the first layer at the right.
SETS.stack = function (K) {
  const { THREE, clamp, lerp } = K, set = K.newSet('stack'), M = MUSCLE_DATA, J = M.join, C = M.colours, N = M.N, LN = M.LN, R0 = J.disc.r, H = 1.0, RR = 0.42, fx = FX.of(set);
  const s01 = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }, sq = c => FX.lin(c).map(x => Math.round(255 * Math.sqrt(Math.min(1, x))));
  // the order of the row: muscle's layer, the heart's, the other protein layers, then the rest
  const ORDER = [M.L_MUSCLE, M.L_HEART].concat(M.layers.map((L, l) => l).filter(l => M.layers[l].cat === 'ppi' && l !== M.L_MUSCLE && l !== M.L_HEART), M.layers.map((L, l) => l).filter(l => M.layers[l].cat !== 'ppi')), SLOT = new Uint8Array(LN); ORDER.forEach((l, k) => { SLOT[l] = k; });
  const zOf = k => H - 2 * H * k / (LN - 1), X = i => M.pos[2 * i], Y = i => M.pos[2 * i + 1], RND = i => ((i * 7919) % 1009) / 1009, LOSE = Array.from({ length: LN }, (_, k) => ((k * 29 + 11) % LN) / LN);   // (LOSE: when a layer goes, of stack_out)
  const turn = new THREE.Group(), rest = new THREE.Group(); set.group.add(turn); turn.add(rest);

  // ---- the first two layers: their links and their genes, each in the layer's own units (the disc's radius 1)
  const layer = (l, col) => { const g = new THREE.Group(), P = M.links(l), n = P.length / 2, e = FX.links(set, n, { light: 0.5, minPx: 0.45 }), b = FX.beads(set, N, { rough: 0.6, glow: 1.1, minPx: 0.6 }), c = sq(col); for (let k = 0; k < n; k++) { e.at.iA.set([X(P[2 * k]), Y(P[2 * k]), 0, 0.0016], 4 * k); e.at.iB.set([X(P[2 * k + 1]), Y(P[2 * k + 1]), 0, 0.0016], 4 * k); e.at.iCol.set([...c, 60], 4 * k); }
    for (let i = 0; i < N; i++) { const q = M.genes[i].seed, w = q ? 31 - Math.clz32(q & -q) : -1; b.at.iPos.set([X(i), Y(i), 0, w < 0 ? 0.0055 : 0.0100], 4 * i); b.at.iCol.set([...sq(w < 0 ? '#8a7f74' : M.groups[w].col), w < 0 ? 30 : 170], 4 * i); } g.add(e, b); rest.add(g); return { g, e, b }; };
  const ONE = layer(M.L_MUSCLE, C.muscle), TWO = layer(M.L_HEART, C.heart);
  // ---- every layer's rim, bright where it has links in this copy; and some of the links of each that has
  const tg = new THREE.TorusGeometry(1, 0.008, 6, 72).scale(1, 1, 0.42), ri = FX.inst(tg, LN), rims = new THREE.Mesh(ri, FX.solid(set, { geo: ri, col: '#9a8f86', rough: 0.45 })); rims.frustumCulled = false; rest.add(rims);
  const SHOW = 130, some = []; for (let k = 2; k < LN; k++) { const P = M.links(ORDER[k]), n = P.length / 2, q = Math.min(SHOW, n); for (let j = 0; j < q; j++) { const e = Math.floor(j * n / q); some.push([k, P[2 * e], P[2 * e + 1]]); } }
  const LK = FX.links(set, some.length, { light: 0.4, minPx: 0.4 }); rest.add(LK); some.forEach(([k, a, b], i) => { const z = zOf(k); LK.at.iA.set([X(a), Y(a), z, 0.0022], 4 * i); LK.at.iB.set([X(b), Y(b), z, 0.0022], 4 * i); LK.at.iCol.set([...sq(M.layers[ORDER[k]].cat === 'ppi' ? C.muscle : M.layers[ORDER[k]].cat === 'coex' ? '#3ee08f' : '#ff5ad9'), 0], 4 * i); });
  // ---- a thread a gene, through every layer; the picked ones' beads at its front
  const TH = FX.links(set, N, { light: 0.8, minPx: 0.5 }); rest.add(TH); for (let i = 0; i < N; i++) { TH.at.iA.set([X(i), Y(i), H + 0.02, 0.003], 4 * i); TH.at.iB.set([X(i), Y(i), -H - 0.02, 0.003], 4 * i); }
  const SB = FX.beads(set, 48, { rough: 0.5, glow: 1.6 }); rest.add(SB);
  // ---- the module drawn out: its threads bend from their places to the rope's (MUSCLE_DATA.join.rope), in the world's frame
  const RM = M.ropes.muscle, SEG = 20, RP = FX.links(set, RM.genes.length * SEG, { light: 0.7 }), _p = [0, 0]; set.group.add(RP); { const c = sq(C.muscle), g = sq(C.titin), t = M.ix.get('TTN'); for (let k = 0; k < RM.genes.length; k++) for (let s = 0; s < SEG; s++) RP.at.iCol.set([...(RM.genes[k] === t ? g : c), 150], 4 * (k * SEG + s)); }
  // ---- the walker: a warm lamp, and the last steps it took
  const TRAIL = 7, W = M.steps, lamp = FX.glow(set, 1, { light: 1.2 }), body = FX.beads(set, 1, { rough: 0.4, glow: 3 }), tr = FX.links(set, TRAIL, { light: 1 }); rest.add(lamp, body, tr); lamp.at.iCol.set([...sq(C.walker), 255]); body.at.iCol.set([...sq(C.walker), 255]); for (let i = 0; i < TRAIL; i++) tr.at.iCol.set([...sq(C.walker), 0], 4 * i);
  // ---- the field: other such fibres, as far as one sees, each with other layers missing: a few threads, a core, some rims
  const FN = 40, FT = 9, FR = 12, field = new THREE.Group(), FL = FX.links(set, FN * (FT + 1), { light: 0.5 }), fr = FX.inst(new THREE.TorusGeometry(RR * 0.9, 0.012, 6, 28), FN * FR), frm = new THREE.Mesh(fr, FX.solid(set, { geo: fr, col: '#8a8078', rough: 0.5 })); frm.frustumCulled = false; set.group.add(field); field.add(FL, frm);
  { const c = sq(C.muscle), q = sq('#8d8379'), h = Math.SQRT1_2; for (let f = 0; f < FN; f++) { const row = Math.floor(f / 8), col = f % 8, x = (col - 3.5) * 2.45 + (row % 2) * 1.2, z = -1.6 - row * 1.5, y = -0.55 + 0.1 * Math.sin(f * 3) - 0.12 * row; for (let k = 0; k <= FT; k++) { const n = f * (FT + 1) + k, a = k * 2.39996 + f, r = k ? 0.36 * Math.sqrt(k / FT) : 0, w = k ? 0.004 : 0.05; FL.at.iA.set([x - 1, y + r * Math.cos(a), z + r * Math.sin(a), w], 4 * n); FL.at.iB.set([x + 1, y + r * Math.cos(a), z + r * Math.sin(a), w], 4 * n); FL.at.iCol.set([...(k ? q : c), k ? 90 : 130], 4 * n); }
    for (let k = 0; k < FR; k++) { const n = 4 * (f * FR + k), gone = (k * 5 + f * 7) % 12 < 7; fr.attributes.iPos.array.set([x - 1 + 2 * k / (FR - 1), y, z, gone ? 0 : 1], n); fr.attributes.iQuat.array.set([0, h, 0, h], n); } } }

  // ================================================ what is lit: the story's own, or what explore mode shows (show, below) ==
  const TTN = M.ix.get('TTN'), OWN = { seeds: M.known[M.MUSCLE], mod: M.members[M.MUSCLE], heat: M.visits(M.MUSCLE), col: C.muscle, gene: -1, layer: M.L_MUSCLE, on: new Uint8Array(LN).fill(1) };
  const isSeed = new Uint8Array(N), isMod = new Uint8Array(N); let V = OWN, ver = 0, key = '', col = sq(OWN.col);
  function show(v) { V = v || OWN; ver++; key = ''; isSeed.fill(0); isMod.fill(0); for (const i of V.seeds) isSeed[i] = 1; for (const i of V.mod) isMod[i] = 1; col = sq(V.col); const n = Math.min(48, V.seeds.length); for (let i = 0; i < 48; i++) { const g = i < n ? V.seeds[i] : 0; SB.at.iPos.set([X(g), Y(g), H + 0.03, i < n ? 0.02 : 0], 4 * i); SB.at.iCol.set([...col, 200], 4 * i); } }
  show(null); const GREY = sq('#9d9186'), WARM = sq('#ffd9a0'), GOLD = sq(C.titin), WHITE = sq('#ffffff');
  const live = (k, S) => (V.on[ORDER[k]] ? 1 - s01((S.stack_out - LOSE[k]) / 0.03 + 1) * (S.stack_out > 0 ? 1 : 0) : 0);
  // threads and rims, written again only when one of the params that change them has moved
  let k0 = NaN, k1 = NaN, k2 = NaN, k3 = NaN, k4 = NaN, k5 = NaN, k6 = NaN, k7 = NaN, vw = -1;
  function write(S) {
    if (vw === ver && k0 === S.stack_seeds && k1 === S.stack_worn && k2 === S.stack_mod && k3 === S.stack_gold && k4 === S.stack_out && k5 === S.stack_all && k6 === S.stack_rope && k7 === S.stack_two) return;
    k0 = S.stack_seeds; k1 = S.stack_worn; k2 = S.stack_mod; k3 = S.stack_gold; k4 = S.stack_out; k5 = S.stack_all; k6 = S.stack_rope; k7 = S.stack_two; vw = ver;
    const A = TH.at, few = 1 - 0.9 * s01((k4 - 0.88) / 0.09), heat = V.heat, back = 1 - s01(1.6 * k6), dim = 1 - 0.55 * Math.max(k2, 0.7 * k1, 0.4 * k0);
    for (let i = 0; i < N; i++) {
      const j = 4 * i, sd = isSeed[i] * k0, wn = heat ? heat[i] * heat[i] * k1 : 0, md = isMod[i] * k2 * few, gd = i === TTN && V === OWN ? k3 : 0, pk = i === V.gene ? 1 : 0; let c = GREY, l = 34 * dim, w = 0.0028;
      if (wn > 0.03) { c = WARM; l = Math.max(l, 210 * wn); w = 0.0028 + 0.006 * wn; } if (md > 0.01) { c = col; l = Math.max(l, 200 * md); w = Math.max(w, 0.0066); } if (sd > 0.01) { c = col; l = Math.max(l, 235 * sd * (0.2 + 0.8 * few)); w = Math.max(w, 0.0062); } if (gd > 0.01) { c = GOLD; l = Math.max(l, 255 * gd); w = 0.0028 + 0.010 * gd; } if (pk) { c = WHITE; l = 255; w = 0.012; }
      A.iCol[j] = c[0]; A.iCol[j + 1] = c[1]; A.iCol[j + 2] = c[2]; A.iCol[j + 3] = l * (isMod[i] && k6 > 0.001 ? 0 : 1) * back; A.iA[j + 3] = A.iB[j + 3] = w;
    }
    TH.sent();
    const P = ri.attributes.iPos.array, T = ri.attributes.iTint.array; for (let k = 0; k < LN; k++) { const come = k ? s01(k5 * (LN + 6) / 6 - k / 6) : 1, on = live(k, S), full = M.full[ORDER[k]]; P[4 * k] = P[4 * k + 1] = 0; P[4 * k + 2] = zOf(k); P[4 * k + 3] = (k === 1 ? Math.max(come, k7) : come) * on * (1 - s01(k6)); T[4 * k] = T[4 * k + 1] = T[4 * k + 2] = full ? 255 : 110; } ri.attributes.iPos.needsUpdate = ri.attributes.iTint.needsUpdate = true;
    const L = LK.at.iCol; for (let i = 0; i < some.length; i++) { const k = some[i][0]; L[4 * i + 3] = 46 * s01(k5 * (LN + 6) / 6 - k / 6) * live(k, S) * back; } LK.sent();
    if (k6 > 0.001) rope(k6);
  }
  function rope(v) { const A = RP.at, e = s01(v), G = RM.genes; for (let k = 0, n = 0; k < G.length; k++) { const y0 = RR * Y(G[k]), z0 = -RR * X(G[k]); for (let s = 0; s < SEG; s++, n++) for (let q = 0; q < 2; q++) { const u = 2 * (s + q) / SEG - 1, B = q ? A.iB : A.iA; M.ropeAt(RM, k, u, _p); B[4 * n] = u * lerp(H, J.rope.half, e); B[4 * n + 1] = lerp(y0, J.rope.r * _p[0], e); B[4 * n + 2] = lerp(z0, J.rope.r * _p[1], e); B[4 * n + 3] = lerp(0.0028, 0.0042, e); } } RP.sent(); }

  const WP = [0, 0, 0], q0 = [0, 0, 0], q1 = [0, 0, 0], stand = (k, o) => { const g = W.gene[k]; o[0] = X(g); o[1] = Y(g); o[2] = zOf(SLOT[W.layer[k]]); return o; };
  // the walker after x steps (between two of them: on its way; home in an arc)
  function walkAt(x, o) { const k = Math.min(W.n - 1, Math.floor(x)), e = s01((x - k) / 0.72), home = W.kind[k] === 2; stand(k, q0); stand(k + 1, q1); o[0] = lerp(q0[0], q1[0], e); o[1] = lerp(q0[1], q1[1], e) + (home ? 0.9 * Math.sin(Math.PI * e) : 0); o[2] = lerp(q0[2], q1[2], e); return o; }
  const SEEDS = [0, 0, 0], ROW = [0, 0, 0], a3 = [0, 0, 0], b3 = [0, 0, 0], Q = new THREE.Quaternion(), YA = new THREE.Vector3(0, 1, 0), v3 = new THREE.Vector3();
  // from the row's frame (disc's radius 1) to the set's
  const toSet = (x, y, z, o) => { v3.set(x * RR, y * RR, z).applyQuaternion(Q); o[0] = v3.x; o[1] = v3.y; o[2] = v3.z; return o; };
  function update(S, t) {
    flat = S.stack_all < 0.5; const all = s01(S.stack_all * 5), two = s01(S.stack_two), rp = s01(S.stack_rope), w = S.stack_walk, wk = s01(w * 6) * (1 - s01((S.stack_mod - 0.2) * 3)); write(S);
    Q.setFromAxisAngle(YA, Math.PI / 2 * s01(S.stack_turn)); turn.quaternion.copy(Q); rest.scale.set(RR, RR, 1); rest.position.set(0, 0, 0);
    // the first two layers stand side by side before the row takes them in (their groups: in the row's frame, whose x and y are RR of a unit)
    for (let k = 0; k < 2; k++) { const L = k ? TWO : ONE, r = lerp(k ? 0.52 * two : lerp(R0, 0.52, two), RR, all) / RR, x = k ? 0.56 * lerp(1.6, 1, two) : -0.56 * two; L.g.position.set(x * (1 - all) / RR, 0, lerp(0, zOf(k), all)); L.g.scale.set(Math.max(1e-4, r), Math.max(1e-4, r), 1); L.g.visible = (!k || two > 0.001) && rp < 0.99; L.e.material.uniforms.uGrow.value = k ? s01(two * 1.6 - 0.6) : S.stack_one; L.e.material.uniforms.uLine.value.y = 0.5 * (1 - 0.65 * all) * live(k, S) * (1 - rp); L.b.visible = all < 0.98; if (L.b.visible) L.b.scale.setScalar(1); }
    // (their rims with them)
    { const P = ri.attributes.iPos.array, on = 1 - rp; for (let k = 0; k < 2; k++) { const L = k ? TWO : ONE; P[4 * k] = L.g.position.x; P[4 * k + 2] = L.g.position.z; P[4 * k + 3] = L.g.scale.x * live(k, S) * on * (k ? Math.max(two, all) : 1); } ri.attributes.iPos.needsUpdate = true; }
    TH.visible = S.stack_all > 0.02 && rp < 0.999; TH.material.uniforms.uGrow.value = clamp(S.stack_all * 1.05, 0, 1); LK.visible = S.stack_all > 0.02 && rp < 0.999; rims.visible = rp < 0.999;
    SB.visible = S.stack_seeds > 0.01 && S.stack_all > 0.5 && rp < 0.5; RP.visible = rp > 0.0005; RP.material.uniforms.uLine.value.y = 0.7;
    // the walker
    lamp.visible = body.visible = tr.visible = w > 0.001 && wk > 0.01; if (lamp.visible) { walkAt(w, WP); lamp.at.iPos[0] = body.at.iPos[0] = WP[0]; lamp.at.iPos[1] = body.at.iPos[1] = WP[1]; lamp.at.iPos[2] = body.at.iPos[2] = WP[2]; lamp.at.iPos[3] = 0.5; lamp.at.iCol[3] = 200 * wk; body.at.iPos[3] = 0.05 * wk; lamp.sent(); body.sent();
      for (let i = 0; i < TRAIL; i++) { const j = 4 * i, x1 = Math.floor(w) - i + (i ? 0 : 0), a = Math.max(0, i ? x1 : Math.floor(w)), b = i ? a + 1 : w; stand(a, a3); if (i) stand(Math.min(W.n, b), b3); else walkAt(w, b3); const ok = x1 >= 0 && !(W.kind[a] === 2); tr.at.iA[j] = a3[0]; tr.at.iA[j + 1] = a3[1]; tr.at.iA[j + 2] = a3[2]; tr.at.iB[j] = b3[0]; tr.at.iB[j + 1] = b3[1]; tr.at.iB[j + 2] = b3[2]; tr.at.iA[j + 3] = tr.at.iB[j + 3] = 0.012; tr.at.iCol[j + 3] = ok ? 230 * wk * (1 - i / TRAIL) : 0; } tr.sent(); }
    field.visible = S.stack_field > 0.01; if (field.visible) { FL.material.uniforms.uLine.value.y = 0.6 * s01(S.stack_field); const f = 1 - s01(S.stack_field); field.position.set(0, -2.2 * f, -3 * f); }
    fx.gain(1 - 0.35 * all * Math.max(S.stack_mod, 0.7 * S.stack_worn), 1 - 0.3 * all);
    toSet(X(V.seeds[0] || 0), Y(V.seeds[0] || 0), H, SEEDS); toSet(0, 1.02, 0, ROW);
  }

  // ---- the api explore mode acts through (engine/e4_explore.js says what each is for)
  let flat = false;   // (the row not on show yet: a layer or two)
  const inv = new THREE.Matrix4(), O = new THREE.Vector3(), D = new THREE.Vector3(), PO = [0, 0, 0], GOLDP = [0, 0, 0];
  function pick(rc) {   // the thread a ray (world) passes nearest, within 1.4 hundredths of it (or, with a layer or two on show, the light on one of them)
    rest.updateWorldMatrix(true, false); inv.copy(rest.matrixWorld).invert(); O.copy(rc.ray.origin).applyMatrix4(inv); D.copy(rc.ray.direction).transformDirection(inv); const dd = D.x * D.x + D.y * D.y; let best = -1, near = 0.034;
    if (flat) { for (const L of [ONE, TWO]) { if (!L.g.visible) continue; const s = (L.g.position.z - O.z) / D.z, x = (O.x + s * D.x - L.g.position.x) / L.g.scale.x, y = (O.y + s * D.y) / L.g.scale.x; if (s > 0) for (let i = 0; i < N; i++) { const d = Math.hypot(X(i) - x, Y(i) - y); if (d < near) { near = d; best = i; } } } return best; }
    for (let i = 0; i < N; i++) { const x = X(i) - O.x, y = Y(i) - O.y; let s = dd > 1e-6 ? (x * D.x + y * D.y) / dd : 0; const z = O.z + s * D.z; if (Math.abs(z) > H && Math.abs(D.z) > 1e-6) s = ((z > 0 ? H : -H) - O.z) / D.z; if (s <= 0) continue; const d = Math.hypot(x - s * D.x, y - s * D.y) * (TH.at.iCol[4 * i + 3] > 90 ? 0.6 : 1); if (d < near) { near = d; best = i; } }
    return best;
  }
  const pos = i => (flat ? toSet(ONE.g.position.x + X(i) * ONE.g.scale.x, Y(i) * ONE.g.scale.x, ONE.g.position.z, PO) : toSet(X(i), Y(i), H, PO)), clear = S => 1 - s01(3 * S.stack_rope);
  const V1 = J.disc.view, V2 = J.rope.view, walking = (k, a, b) => ({ text: () => [T(k), ''], at: 'walker', cls: 'amb', alpha: S => s01(4 * (S.stack_walk - a)) * (1 - s01(4 * (S.stack_walk - b))) });
  return Object.assign(set, {
    params: { stack_one: 0, stack_two: 0, stack_all: 0, stack_turn: 0, stack_gold: 0, stack_seeds: 0, stack_walk: 0, stack_worn: 0, stack_mod: 0, stack_out: 0, stack_field: 0, stack_rope: 0 }, mood: { top: '#17120f', low: '#0b0908', pool: '#463a33', size: 0.9, up: 0.05 }, update,
    cam: { default: [18, 12, 3.3, 0, 0, 0], one: V1, two: [0, 6, 3.4, 0, 0, 0], row: [38, 16, 3.4, 0, 0, 0], side: [16, 12, 3.2, 0, 0, 0], gold: [22, 10, 2.7, 0.1, 0.02, 0], walk: [34, 14, 3.0, 0.05, 0, 0], close: [52, 18, 2.0, 0.55, 0.05, 0], module: [20, 10, 2.8, 0, 0, 0], out: [30, 16, 3.3, 0, 0, 0], field: [14, 20, 4.6, 0, -0.1, -0.9], rope: V2 },
    anchors: { one: [0, 0, 0], row: () => ROW, gold: () => toSet(X(TTN), Y(TTN), H, GOLDP), seeds: () => SEEDS, walker: () => toSet(WP[0], WP[1], WP[2], PO), muscle: [-0.56, 0.58, 0], heart: [0.56, 0.58, 0], first: [0.45, 0.72, 0] },
    labels: [{ text: () => [T('lbl.muscleLayer'), ''], at: 'first', alpha: S => s01(3 * S.stack_one - 1) * (1 - s01(3 * S.stack_two)) }, { text: () => [T('lbl.muscle'), ''], at: 'muscle', alpha: S => s01(3 * S.stack_two - 1) * (1 - s01(12 * S.stack_all)) }, { text: () => [T('lbl.heart'), ''], at: 'heart', alpha: S => s01(3 * S.stack_two - 1) * (1 - s01(12 * S.stack_all)) }, { text: () => [T('lbl.titin'), ''], at: 'gold', cls: 'amb', alpha: S => s01(3 * S.stack_gold - 1.6) * clear(S) },
      { text: () => [T('lbl.seeds'), ''], at: 'seeds', alpha: S => S.stack_seeds * (1 - s01(5 * S.stack_walk)) * (1 - S.stack_mod) * (V === OWN ? 1 : 0) }, walking('lbl.line', 0.2, 0.9), walking('lbl.across', 1.1, 1.9), walking('lbl.homeward', 3.1, 3.9), { text: () => [T('lbl.module'), ''], at: 'row', alpha: S => s01(3 * S.stack_mod - 2) * (1 - s01(8 * S.stack_out)) * clear(S) * (V === OWN ? 1 : 0), minor: true }],
    controls: [{ key: 'view', label: T('ctl.view'), options: [['side', T('ctl.stack.side')], ['row', T('ctl.stack.row')], ['one', T('ctl.stack.one')], ['two', T('ctl.stack.two')]] }, { key: 'lit', label: T('ctl.stack.lit'), options: [['mod', T('ctl.stack.mod')], ['seeds', T('ctl.stack.seeds')], ['walk', T('ctl.stack.walk')], ['worn', T('ctl.stack.worn')], ['gold', T('ctl.stack.gold')], ['none', T('ctl.none')]] }, { key: 'gone', label: T('ctl.stack.gone'), options: [['no', T('ctl.stack.no')], ['half', T('ctl.stack.half')], ['most', T('ctl.stack.most')]] }],
    explore(c) { const v = c.view, l = c.lit, row = v === 'side' || v === 'row' ? 1 : 0; return { stack_one: 1, stack_two: v === 'two' || row ? 1 : 0, stack_all: row, stack_turn: v === 'side' ? 1 : 0, stack_mod: l === 'mod' && row ? 1 : 0, stack_seeds: (l === 'seeds' || l === 'walk') && row ? 1 : 0, stack_walk: l === 'walk' && row ? 0.001 + (c.t * 0.6) % 1000 : 0, stack_worn: l === 'worn' && row ? 1 : 0, stack_gold: l === 'gold' ? row : 0.35 * row, stack_out: !row || c.gone === 'no' ? 0 : c.gone === 'half' ? 0.5 : 0.86, stack_field: 0, stack_rope: 0 }; },
    api: () => ({ show, pick, pos }),
  });
};
SETS.stack.prep = ms => MUSCLE_DATA.prep(ms);
{ const J = MUSCLE_DATA.join, wide = [0, 0, 1.0, 0, 0, 0]; SETS.stack.fit = { one: J.disc.fit, two: wide, row: [0, 0, 0.5, 0, 0, 0], side: wide, walk: wide, module: wide, out: wide, field: wide, gold: [0, 0, 0.6, 0, 0, 0], rope: J.rope.fit }; }
SETS.stack.narrow = { one: 1.25, two: 1.4, side: 1.4, walk: 1.4, module: 1.4, out: 1.4, rope: 1.4 };
