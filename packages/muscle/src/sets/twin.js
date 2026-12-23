// A STAND-IN (src/README.md, "Stand-ins"), though it draws the real data: the module as a rope of fourteen strands, a thread a gene; the heart's rope of seven beside it; what they share and how
// they are linked. Its params, views, anchors, api and hand-overs are final; the drawing is plain.
SETS.twin = function (K) {
  const { THREE, clamp, lerp } = K, set = K.newSet('twin'), M = MUSCLE_DATA, J = M.join, C = M.colours, fx = FX.of(set);
  const s01 = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }, sq = c => FX.lin(c).map(x => Math.round(255 * Math.sqrt(Math.min(1, x))));
  const RM = M.ropes.muscle, RH = M.ropes.heart, S5 = M.strands[M.MUSCLE], S11 = M.strands[M.HEART], PK = M.PICKS.map(c => S5.findIndex(e => e.c === c)), MH = S11.findIndex(e => e.c === M.MATCH), TTN = M.ix.get('TTN'), SEG = 22, HALF = J.rope.half, R = J.rope.r;
  const SHARE = new Map(M.both.map((g, i) => [g, i])), NS = M.both.length, MATCHED = new Set(M.matched);
  // each rope: its threads as pieces of light. A thread's place: along the rope, or (open) in its strand laid apart, or (shared) in a row in the middle
  const make = (D, col, of) => { const e = FX.links(set, D.genes.length * SEG, { light: 0.8, minPx: 0.6 }); set.group.add(e); return { D, e, of, col: sq(col), a: [0, 0, 0], b: [0, 0, 0], r: R, share: D.genes.map(g => (SHARE.has(g) ? SHARE.get(g) : -1)), match: D.genes.map((g, k) => (MATCHED.has(g) && D.strand[k] === (of ? MH : PK[0]) ? 1 : 0)) }; };
  const A = make(RM, C.muscle, 0), B = make(RH, C.heart, 1), GOLD = sq(C.titin), WHITE = sq('#fff6e4'), PC = C.picks.map(sq);
  // the strands apart: one above the other as a cable's cores in a fan, the three that are named lowest in front where there is room for them
  const yOf = s => (6.5 - s) * 0.128, _p = [0, 0], P3 = [0, 0, 0];
  // the links between the two: from a gene of the muscle's group alone to one of the heart's alone; first those of the known genes, then the others
  const ka = new Map(RM.genes.map((g, k) => [g, k])), kb = new Map(RH.genes.map((g, k) => [g, k])), known = new Set(), pairs = []; for (let i = 0; i < M.cross.known.length; i += 2) { known.add(M.cross.known[i] * 4096 + M.cross.known[i + 1]); pairs.push([M.cross.known[i], M.cross.known[i + 1], 1]); } for (let i = 0; i < M.cross.all.length; i += 2) if (!known.has(M.cross.all[i] * 4096 + M.cross.all[i + 1])) pairs.push([M.cross.all[i], M.cross.all[i + 1], 2]);
  const X = FX.links(set, pairs.length, { light: 0.6, minPx: 0.5 }), XU = pairs.map((p, i) => ((i * 0.61803) % 1) * 1.7 - 0.85); set.group.add(X); pairs.forEach((p, i) => X.at.iCol.set([...sq('#d9c8ff'), 0], 4 * i));
  let lit = -1;   // (a strand pressed in explore mode: 0 to 13 the muscle's, 14 on the heart's)
  const Q = { open: 0, pick: 0, heart: 0, shared: 0, links: 0, match: 0, gold: 0, part: 0 };
  // where thread k of rope W runs at u, into o
  function at(W, k, u, o) {
    const D = W.D, s = D.strand[k], op = W.of ? 0 : Q.open; M.ropeOn(W.a, W.b, W.r, D, k, u, o);
    if (op > 0) { const a = J.rope.inner * u, ca = Math.cos(a), sa = Math.sin(a), f = 0.75, pk = pickOf(s); const y = yOf(s) + f * R * (D.ox[k] * sa + D.oy[k] * ca) * 1.6, z = -0.35 * (1 - Math.cos((s - 6.5) * 0.16)) + f * R * (D.ox[k] * ca - D.oy[k] * sa) * 1.6 + 0.34 * pk; o[0] = lerp(o[0], u * 0.95, op); o[1] = lerp(o[1], y + 0.02 * Math.sin(3 * u + s), op); o[2] = lerp(o[2], z, op); }
    const m = W.match[k] ? Q.match : 0; if (m > 0 || (Q.match > 0 && s === (W.of ? MH : PK[0]))) { const e = Q.match * (1 - 0.35 * u * u); o[1] = lerp(o[1], (W.of ? -0.07 : 0.07) + (o[1] - (W.a[1] + W.b[1]) / 2) * 0.55, e); o[2] += 0.22 * e; }
    else if (W.share[k] >= 0 && Q.shared > 0) { const e = Q.shared * s01((0.8 - Math.abs(u)) / 0.35), i = W.share[k]; o[1] = lerp(o[1], ((i + 0.5) / NS - 0.5) * 0.26 + (W.of ? -0.004 : 0.004), e); o[2] = lerp(o[2], 0.10, e); }
    return o;
  }
  const pickOf = s => { for (let i = 0; i < 3; i++) if (s === PK[i]) return Math.max(0, 1 - Math.abs(Q.pick - (i + 1))); return 0; };
  const anyPick = () => Math.max(0, 1 - Math.abs(Q.pick - 1), 1 - Math.abs(Q.pick - 2), 1 - Math.abs(Q.pick - 3));
  function write(W) {
    const D = W.D, T = W.e.at, n = D.genes.length, some = Math.max(anyPick(), 0), on = W.of ? Q.heart : 1, quiet = 1 - 0.75 * Math.max(Q.shared * (1 - Q.gold), Q.match, Q.gold); let j = 0;
    for (let k = 0; k < n; k++) {
      const s = D.strand[k], pk = W.of ? 0 : pickOf(s), sh = W.share[k] >= 0, ttn = D.genes[k] === TTN, me = lit >= 0 && lit === (W.of ? 14 + s : s) ? 1 : 0; let c = W.col, l = (W.of || !Q.open ? 120 : 150) * (1 - 0.72 * some * (1 - pk)) * quiet, w = 0.0040;
      if (pk > 0.01) { c = PC[PK.indexOf(s)]; l = lerp(l, 235, pk); w = 0.0052; } if (sh && Q.shared > 0.01) { c = WHITE; l = Math.max(l, 225 * Q.shared * (1 - 0.7 * Q.match) * (1 - 0.8 * Q.gold)); w = 0.0050; } if (Q.match > 0.01 && s === (W.of ? MH : PK[0])) { c = W.match[k] ? WHITE : W.col; l = Math.max(l, (W.match[k] ? 250 : 170) * Q.match); w = W.match[k] ? 0.007 : 0.0045; }
      if (ttn) { c = GOLD; l = Math.max(l, 130 + 125 * Q.gold); w = 0.0042 + 0.009 * Q.gold; } if (lit >= 0) l = me ? 240 : 0.35 * l; l *= on;
      at(W, k, -1, P3); for (let q = 0; q < SEG; q++, j += 4) { T.iA[j] = P3[0]; T.iA[j + 1] = P3[1]; T.iA[j + 2] = P3[2]; at(W, k, 2 * (q + 1) / SEG - 1, P3); T.iB[j] = P3[0]; T.iB[j + 1] = P3[1]; T.iB[j + 2] = P3[2]; T.iA[j + 3] = T.iB[j + 3] = w; T.iCol[j] = c[0]; T.iCol[j + 1] = c[1]; T.iCol[j + 2] = c[2]; T.iCol[j + 3] = l; }
    }
    W.e.sent();
  }
  // the two ropes' places: the one alone in the middle (J.rope); two, one above the other; parted (J.part)
  function lay() {
    const h = Q.heart, p = Q.part, y = 0.40, P = J.part;
    for (let i = 0; i < 3; i++) { const e = i === 0 ? HALF : 0; A.a[i] = lerp(i === 1 ? y * h : -e, P.muscle.a[i], p); A.b[i] = lerp(i === 1 ? y * h : e, P.muscle.b[i], p); B.a[i] = lerp(i === 1 ? -y : i === 0 ? -e + 1.6 * (1 - h) : 0, P.heart.a[i], p); B.b[i] = lerp(i === 1 ? -y : i === 0 ? e + 1.6 * (1 - h) : 0, P.heart.b[i], p); }
    A.r = lerp(R, P.muscle.r, p); B.r = lerp(R * 0.8, P.heart.r, p);
  }
  const KEYS = Object.keys(Q), a3 = [0, 0, 0], b3 = [0, 0, 0]; let was = NaN, ver = 0;
  function update(S) {
    let k = 0; Q.open = s01(S.twin_open); Q.pick = S.twin_pick; Q.heart = s01(S.twin_heart); Q.shared = s01(S.twin_shared); Q.links = S.twin_links; Q.match = s01(S.twin_match); Q.gold = s01(S.twin_gold); Q.part = s01(S.twin_part); for (let i = 0; i < KEYS.length; i++) k = k * 1.6180339 + Q[KEYS[i]] * (i + 1); k += 1000 * ver;
    B.e.visible = Q.heart > 0.001; X.visible = Q.links > 0.01;
    if (k !== was) { was = k; Q.shared *= 1 - Q.part; lay(); write(A); if (B.e.visible) write(B);
      if (X.visible) { const T = X.at; for (let i = 0; i < pairs.length; i++) { const p = pairs[i], j = 4 * i, v = p[2] === 1 ? s01(Q.links) : s01((Q.links - 1) * 1.4 - 0.4 * i / pairs.length); at(A, ka.get(p[0]), XU[i], a3); at(B, kb.get(p[1]), clamp(XU[i] + 0.12 * Math.sin(i), -1, 1), b3); for (let q = 0; q < 3; q++) { T.iA[j + q] = a3[q]; T.iB[j + q] = b3[q]; } T.iA[j + 3] = T.iB[j + 3] = p[2] === 1 ? 0.0042 : 0.0024; T.iCol[j + 3] = (p[2] === 1 ? 190 : 80) * v; } X.sent(); } }

  }

  // ---- the api: a strand is what a ray finds; it is named, and lit when pressed
  const inv = new THREE.Matrix4(), O = new THREE.Vector3(), D3 = new THREE.Vector3(), v = new THREE.Vector3(), PO = [0, 0, 0];
  function pick(rc) {
    set.group.updateWorldMatrix(true, false); inv.copy(set.group.matrixWorld).invert(); O.copy(rc.ray.origin).applyMatrix4(inv); D3.copy(rc.ray.direction).transformDirection(inv); let best = -1, near = 1e9;
    for (const W of [A, B]) { if (!W.e.visible) continue; const T = W.e.at.iA; for (let n = 0; n < T.length; n += 8) { v.set(T[n], T[n + 1], T[n + 2]).sub(O); const s = v.dot(D3), d = Math.sqrt(Math.max(0, v.lengthSq() - s * s)); if (d < 0.05 && s > 0 && s + 6 * d < near) { near = s + 6 * d; best = (W.of ? 14 : 0) + W.D.strand[Math.floor(n / 4 / SEG)]; } } }
    return best;
  }
  const middle = (s, u, o) => { const W = s < 14 ? A : B, D = W.D, k = D.first[s < 14 ? s : s - 14]; return at(W, k, u, o); }, strandAt = i => () => middle(PK[i], 0.72, S3[i]), S3 = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], HP = [0, 0, 0], MP = [0, 0, 0], GP = [0, 0, 0], kT = RM.genes.indexOf(TTN);
  const alone = i => S => Math.max(0, 1 - Math.abs(S.twin_pick - (i + 1))) * s01(S.twin_open);
  return Object.assign(set, {
    params: { twin_open: 0, twin_pick: 0, twin_heart: 0, twin_shared: 0, twin_links: 0, twin_match: 0, twin_gold: 0, twin_part: 0 }, mood: { top: '#17110f', low: '#0b0808', pool: '#4a3a36', size: 0.9, up: 0.05 }, update,
    cam: { default: J.rope.view, rope: J.rope.view, strands: [10, 8, 3.4, 0, 0, 0], names: [16, 6, 2.6, 0.25, 0.05, 0.05], two: [0, 6, 3.3, 0, 0, 0], shared: [8, 6, 2.6, 0, 0, 0], links: [12, 8, 2.9, 0, 0, 0], match: [6, 6, 2.2, 0.05, 0, 0.1], part: J.part.view },
    anchors: { rope: [0, 0.18, 0], s1: strandAt(0), s2: strandAt(1), s3: strandAt(2), heart: () => { HP[0] = (B.a[0] + B.b[0]) / 2 + 0.55 * (1 - Q.part); HP[1] = (B.a[1] + B.b[1]) / 2 - 0.16 * (1 - Q.part); HP[2] = (B.a[2] + B.b[2]) / 2; return HP; }, muscle: () => { MP[0] = (A.a[0] + A.b[0]) / 2 + 0.55 * (1 - Q.part); MP[1] = (A.a[1] + A.b[1]) / 2 + 0.18 * (1 - Q.part); MP[2] = (A.a[2] + A.b[2]) / 2; return MP; }, shared: [0, 0, 0.12], gold: () => at(A, kT, 0.3, GP) },
    labels: [0, 1, 2].map(i => ({ text: () => [T('strands.s' + (i + 1)), ''], at: 's' + (i + 1), alpha: alone(i) })).concat([{ text: () => [T('lbl.muscle'), ''], at: 'muscle', alpha: S => S.twin_heart * (1 - 0.5 * S.twin_part) }, { text: () => [T('lbl.heart'), ''], at: 'heart', alpha: S => S.twin_heart * (1 - 0.5 * S.twin_part) }, { text: () => [T('lbl.titin'), ''], at: 'gold', cls: 'amb', alpha: S => S.twin_gold * (1 - s01(4 * S.twin_part)) }]),
    controls: [{ key: 'view', label: T('ctl.view'), options: [['strands', T('ctl.twin.strands')], ['rope', T('ctl.twin.rope')], ['two', T('ctl.twin.two')]] }, { key: 'pick', label: T('ctl.twin.pick'), options: [['none', T('ctl.none')], ['s1', T('strands.s1')], ['s2', T('strands.s2')], ['s3', T('strands.s3')]] }, { key: 'show', label: T('ctl.show'), options: [['none', T('ctl.none')], ['shared', T('ctl.twin.shared')], ['known', T('ctl.twin.known')], ['all', T('ctl.twin.all')], ['match', T('ctl.twin.match')], ['gold', T('lbl.titin')]] }],
    explore(c) { const two = c.view === 'two' ? 1 : 0, s = c.show; return { twin_open: c.view === 'strands' ? 1 : 0, twin_pick: c.pick === 'none' ? 4 : +c.pick[1], twin_heart: two, twin_shared: s === 'shared' ? two : 0, twin_links: s === 'known' ? two : s === 'all' ? 2 * two : 0, twin_match: s === 'match' ? two : 0, twin_gold: s === 'gold' ? 1 : 0, twin_part: 0 }; },
    api: () => ({ pick, show(i) { lit = i; ver++; }, pos: i => middle(i, 0.35, PO), name: i => { const e = i < 14 ? S5[i] : S11[i - 14]; return [e.name, T('x.d.n', e.genes.length)]; } }),
  });
};
SETS.twin.prep = ms => MUSCLE_DATA.prep(ms);
{ const J = MUSCLE_DATA.join, wide = [0, 0, 1.0, 0, 0, 0]; SETS.twin.fit = { rope: J.rope.fit, strands: wide, names: [0, 0, 0.7, 0, 0, 0], two: wide, shared: wide, links: wide, match: [0, 0, 0.8, 0, 0, 0], part: J.part.fit }; }
SETS.twin.narrow = { rope: 1.4, strands: 1.4, two: 1.4, shared: 1.3, links: 1.4, part: 1.2 };
