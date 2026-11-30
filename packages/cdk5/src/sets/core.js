// The core: the close-up at the map's centre (SPEC.md, "core"; manifest core.md). Each scene's proteins pulled into the
// centre (CDATA.scene(k).centre, and the partners' star's CDATA.scene(k).moved, at their places in CDATA.layout(k): the
// authors' layouts, scaled up about CDK5's middle place to CENTRE_R; never laid out again), each as balls of its own
// residues (sets/balls.js, CDK5_BALLS: about one ball per 5 residues; predicted shapes from AlphaFold with the residues
// it is not confident about cut, experimental ones from the PDB for CDK5 with p25, SEMA4D with PLXNB1 and Tau's
// filament), in its node's colour in the authors' scene, and the scene's links among them as lit tubes in the links'
// colours (CDATA's, exactly the authors'), cross-fading as core_scene moves from one scene to the next (the engine keys
// it with net_scene; the map of processes and the landscape have no centre). Within a scene every protein is to one
// scale (scene units an angstrom), the largest at which no two neighbours' bodies overlap (measured at load from the
// layout and the balls; at most SMAX); between scenes the scale moves with the scene. A protein follows its point in the
// net set when the engine hands the core the net's places (api().posFrom: the net's own stagger); alone (the harness) it
// moves straight between the two layouts. All the balls are one draw (PBALLS); a card that cannot draw them gets a lit
// ball a protein instead. p35 (CDK5R1: only its part in the crystal with CDK5, 1H4L, residues 147 to 293, with a plain
// ball for its rest, which the cut breaks off) docks onto CDK5 as in that crystal (core_dock); Tau's filament (5O3L) is
// a close-up beside the centre (Tau is not in the Alzheimer's pathway's list: it is a partner of CDK5 in the
// interactome, and its thread to CDK5 is that link). Ours: the drawing (balls, tubes, names), the scale, the pulses, the
// cut and the phosphate tags.
// Params: core_a (fade), core_scene (0..8, eased), core_names (1 every name, 0 only those the params show), core_hyper
// (CDK5 green to red, pulsing faster), core_cut (the CDK5 - calpain link the authors drew appears and flashes once;
// p35's rest breaks off, p35 becomes p25), core_flow (pulses run along the pathway's links: NTRK2's from BDNF and NTF4,
// the semaphorins' from the semaphorins, NPAS4's from NPAS4, the Alzheimer's from CDK5; a function of t), core_dock (p35
// at its own place 0, docked on CDK5 1), core_mP35 (p35 brought to CDK5 and named), core_mCdk5, core_p39, core_mCapn,
// core_mBdnf, core_mTrkb, core_mSema, core_mNpas4 (a name each, with its role), core_tau (Tau beside the centre: a
// plain ball, its name and its thread), core_mTau (its filament), core_phos (phosphate tags gathering on Tau). Four
// draw calls (balls, tubes, glows, the proteins' balls).
SETS.core = function (K) {
  const { THREE, clamp, smooth } = K;
  const set = K.newSet('core'), LK = TLOOK(K, set), CD = CDATA, RGB = CLOOK.RGB;
  const SC = CD.SCENES, NS = SC.length, TAU = Math.PI * 2;
  const prog = (x, a, b) => smooth((x - a) / (b - a));
  const sOf = k => SC.indexOf(k), S_CAL = sOf('calpain'), S_NP = sOf('npas4');
  const BP = typeof CDK5_BALLS !== 'undefined' ? CDK5_BALLS : null;
  // ------------------------------------------------------------- the data
  // every protein the core draws in some scene (U: each scene's centre, and the star's partners), and per scene: in it
  // (IN), coloured by it (NM: or one of the activators' scene's three), its colour (COL: the story's palette, for the
  // plain balls; BCOL: the node's own colour in the authors' scene, for its balls), its place (POS, the layout's)
  const U = [], UI = new Map(), CENT = new Set();
  for (const k of SC) for (const i of [...CD.scene(k).centre, ...CD.scene(k).moved]) if (!UI.has(i)) { UI.set(i, U.length); U.push(i); }
  for (const k of SC) for (const i of CD.scene(k).centre) CENT.add(i);
  const NU = U.length, CDK5 = CD.cdk5, R1 = CD.r1, R2 = CD.r2, CAPN1 = CD.capn1, NPAS4 = CD.npas4, MAPT = CD.find('MAPT');
  const jOf = i => (UI.has(i) ? UI.get(i) : -1), J5 = jOf(CDK5), J1 = jOf(R1);
  // the scene's colour names (CDATA) as the story's colours; the activators light green wherever they are named
  const CNAME = { green: RGB.cdk5, mint: RGB.cdk5, cyan: RGB.pathway, teal: RGB.pathway, yellow: RGB.calpain, orange: RGB.alz, red: RGB.hyper, olive: RGB.activator };
  const FAINT = [0.5, 0.58, 0.56];
  // the balls' colours: the centre's own proteins keep the colours their structures had (scene by scene the same); every
  // other protein its node's colour in the authors' scene, brightened (the same hue) where it is too dark to read lit
  const OWN = { CDK5R1: '#b6ec98', CDK5R2: CLOOK.C.activator, CAPN1: '#f2e25a', BDNF: '#8ff7ef', NTRK2: '#3fd6e8', SEMA4D: '#5fe6d6', PLXNB1: '#9ad7ff', NPAS4: '#6ff0ff', MAPT: '#ffb347' };
  const lift = (r, g, b) => { const m = Math.max(r, g, b); return m <= 0.01 ? FAINT.slice() : m < 0.6 ? [r * 0.6 / m, g * 0.6 / m, b * 0.6 / m] : [r, g, b]; };
  const IN = [], NM = [], LB = [], COL = [], BCOL = [], POS = [], LINKS = [];
  SC.forEach((k, s) => {
    const sc = CD.scene(k), L = CD.layout(k), cen = new Set([...sc.centre, ...sc.moved]), cl = cen.size ? CD.colours(k) : null;
    const inA = new Float32Array(NU), nmA = new Float32Array(NU), col = Array.from({ length: NU }, () => FAINT), pos = new Float32Array(3 * NU);
    const bcol = Array.from({ length: NU }, (x, j) => { const i = U[j], o = OWN[CD.sym[i]]; return o ? CLOOK.rgb(o) : cl && cen.has(i) ? lift(cl[4 * i], cl[4 * i + 1], cl[4 * i + 2]) : FAINT; });
    for (let j = 0; j < NU; j++) { const i = U[j]; pos[3 * j] = L[3 * i]; pos[3 * j + 1] = L[3 * i + 1]; pos[3 * j + 2] = L[3 * i + 2]; if (cen.has(i)) inA[j] = 1; }
    for (const name in sc.colours) for (const i of sc.colours[name]) { const j = jOf(i); if (j >= 0 && cen.has(i)) { nmA[j] = 1; col[j] = CNAME[name] || FAINT; } }
    if (k === 'subunits') for (const i of sc.centre) nmA[jOf(i)] = 1;
    // (named only at a centre: the star's partners are the net's to name)
    const lbA = new Float32Array(NU); for (const i of sc.centre) lbA[jOf(i)] = nmA[jOf(i)];
    for (const i of [R1, R2]) { const j = jOf(i); if (j >= 0 && nmA[j]) col[j] = RGB.activator; }
    // its links among its proteins (the map's own links, between proteins on the sphere, stay the net's); the two the
    // authors added (CDK5 - calpain, CDK5 - NPAS4) marked
    const lk = [];
    for (const c of sc.links) for (let n = 0; n < c.pairs.length; n += 2) {
      const a = c.pairs[n], b = c.pairs[n + 1];
      if (!cen.has(a) || !cen.has(b)) continue;
      const add = (a === CDK5 && b === CAPN1) || (a === CAPN1 && b === CDK5), addN = (a === CDK5 && b === NPAS4) || (a === NPAS4 && b === CDK5);
      lk.push({ a: jOf(a), b: jOf(b), col: c.rgba.slice(0, 3), al: Math.max(c.rgba[3], 0.45), five: a === CDK5 || b === CDK5, add, addN, key: Math.min(a, b) + ',' + Math.max(a, b) });
    }
    IN.push(inA); NM.push(nmA); LB.push(lbA); COL.push(col); BCOL.push(bcol); POS.push(pos); LINKS.push(lk);
  });
  // the signal (core_flow): a breadth-first order from its sources over the scene's links; each link carries a pulse
  // from its nearer end to its further one as the wave passes that level (links within a level carry none)
  const FLOW = {};
  const flowOf = (s, src, col) => {
    if (s < 0) return;
    const lv = new Int16Array(NU).fill(-1), q = [];
    for (const i of src) { const j = jOf(i); if (j >= 0 && IN[s][j]) { lv[j] = 0; q.push(j); } }
    const adj = Array.from({ length: NU }, () => []);
    for (const l of LINKS[s]) { adj[l.a].push(l.b); adj[l.b].push(l.a); }
    for (let h = 0; h < q.length; h++) for (const b of adj[q[h]]) if (lv[b] < 0) { lv[b] = lv[q[h]] + 1; q.push(b); }
    const edges = [];
    for (const l of LINKS[s]) {
      if (lv[l.a] < 0 || lv[l.b] < 0 || lv[l.a] === lv[l.b]) continue;
      edges.push(lv[l.a] < lv[l.b] ? [l.a, l.b, lv[l.a]] : [l.b, l.a, lv[l.b]]);
    }
    FLOW[s] = { lv, edges, L: Math.max(0, ...lv), col };
  };
  flowOf(sOf('ntrk2'), [CD.find('BDNF'), CD.find('NTF4')], RGB.pathway);
  flowOf(sOf('sema'), CD.scene('sema').centre.filter(i => /^SEMA/.test(CD.sym[i])), RGB.pathway);
  flowOf(S_NP, [NPAS4], RGB.pathway);
  flowOf(sOf('alzheimer'), [CDK5], RGB.alz);
  const HOP = 0.75, REST = 1.6;   // seconds a level, and the pause before the next wave
  // for each move from scene k to k + 1: each of k's links' twin in k + 1 (or null), and k + 1's links new to it
  const TWIN = [], NEW = [];
  for (let k = 0; k + 1 < NS; k++) {
    const by = new Map(LINKS[k + 1].map(m => [m.key, m])), was = new Set(LINKS[k].map(m => m.key));
    TWIN.push(LINKS[k].map(l => by.get(l.key) || null));
    NEW.push(LINKS[k + 1].filter(l => !was.has(l.key)));
  }

  // ------------------------------------------------------ the proteins' balls
  // a slot a protein of CDK5_BALLS (its balls, in angstroms about its kept part's middle; a predicted one turned by a
  // seeded turn of its own, the two crystal pairs and Tau's filament as their entries have them, so a pair keeps its
  // fit), and three more: Tau's filament beside the centre, Tau's plain ball before it, and p35's rest (residues 1 to 98, the
  // piece calpain's cut takes away: no structure, a plain ball the size of a compact chain of its 98 residues; 99 to 146 go
  // with p25 and are not drawn). REACH: how far its balls reach (angstroms);
  // SIZE: its body (the balls' root-mean-square distance from its middle plus their mean radius), for the scale
  const SLOT = new Map(), SPI = [], SOFF = [], STONE = [], REACH = [], SIZE = [], SAT = [];
  const ONE = n => 3.2 * Math.cbrt(n);   // (a compact chain of n residues: the generator's single ball, angstroms)
  const turn = seed => {   // (a seeded uniform turn, as a 3 x 3 matrix)
    const r = K.rng(seed), u1 = r(), u2 = r() * TAU, u3 = r() * TAU, a = Math.sqrt(1 - u1), b = Math.sqrt(u1);
    const x = a * Math.sin(u2), y = a * Math.cos(u2), z = b * Math.sin(u3), w = b * Math.cos(u3);
    return [1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w), 2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w), 2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)];
  };
  const dec = b => { const s = typeof atob === 'function' ? atob(b) : ''; const u8 = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u8[i] = s.charCodeAt(i); return new Int16Array(u8.buffer); };
  const addSlot = (pi, off, tone, at) => {
    const k = SPI.length, nb = off.length / 4;
    let m = 0, g = 0, rr = 0;
    for (let j = 0; j < nb; j++) { const d = Math.hypot(off[4 * j], off[4 * j + 1], off[4 * j + 2]); m = Math.max(m, d + off[4 * j + 3]); g += d * d; rr += off[4 * j + 3]; }
    SPI.push(pi); SOFF.push(off); STONE.push(tone); REACH.push(m); SIZE.push(Math.sqrt(g / nb) + rr / nb); SAT.push(at || null);
    return k;
  };
  let TAU_K = -1, TAUB_K = -1, TAIL_K = -1;
  if (BP) {
    for (const sym in BP.p) {
      const e = BP.p[sym], q = dec(e.b), nb = e.n, off = new Float32Array(4 * nb), M = e.frame || e.chains ? null : turn(1 + e.i);
      for (let j = 0; j < nb; j++) {
        const x = q[4 * j] / 10, y = q[4 * j + 1] / 10, z = q[4 * j + 2] / 10;
        off[4 * j] = M ? M[0] * x + M[1] * y + M[2] * z : x; off[4 * j + 1] = M ? M[3] * x + M[4] * y + M[5] * z : y; off[4 * j + 2] = M ? M[6] * x + M[7] * y + M[8] * z : z;
        off[4 * j + 3] = q[4 * j + 3] / 10;
      }
      // (Tau's filament: two strands of five layers, its chains alternating between them, one strand a little darker)
      let tone = null;
      if (e.chains) { tone = new Float32Array(nb); let n = 0; e.chains.forEach(([c, m], l) => { for (let j = 0; j < m; j++) tone[n++] = l % 2 ? 0.84 : 1; }); }
      SLOT.set(e.i, addSlot(e.i, off, tone, e.at ? e.at.map(v => v / 10) : null));
    }
    if (SLOT.has(MAPT)) TAU_K = addSlot(MAPT, SOFF[SLOT.get(MAPT)], STONE[SLOT.get(MAPT)]);
    TAUB_K = addSlot(MAPT, new Float32Array([0, 0, 0, ONE(BP.p.MAPT ? BP.p.MAPT.len : 441)]), null);
    TAIL_K = addSlot(R1, new Float32Array([0, 0, 0, ONE(98)]), null);
  }
  const NSL = SPI.length;
  // the scale of each scene (scene units an angstrom): the largest at which no two of its proteins' bodies (SIZE)
  // overlap at the authors' places, at most SMAX (the activators' and calpain's scenes, two or three proteins far
  // apart); a scene with no centre (the map, the landscape: only a picked protein shows) takes the partners' star's
  const SMAX = 1.8e-3;
  const SCL = SC.map((k, s) => {
    const ids = U.filter((i, j) => IN[s][j] && SLOT.has(i)), L = CD.layout(k);
    if (ids.length < 2) return 0;
    let m = Infinity;
    for (let a = 0; a < ids.length; a++) for (let b = a + 1; b < ids.length; b++) {
      const i = ids[a], j = ids[b], d = Math.hypot(L[3 * i] - L[3 * j], L[3 * i + 1] - L[3 * j + 1], L[3 * i + 2] - L[3 * j + 2]);
      m = Math.min(m, d / (SIZE[SLOT.get(i)] + SIZE[SLOT.get(j)]));
    }
    return Math.min(SMAX, m);
  });
  const SPICK = SCL[sOf('partners')] || 5e-4;
  for (let s = 0; s < NS; s++) if (!SCL[s]) SCL[s] = SPICK;
  // the drawer (null: this card cannot draw the balls; a lit ball a protein then)
  const PB = BP && PBALLS.ok() ? PBALLS.make(set, SOFF.map((off, k) => ({ off, tone: STONE[k] }))) : null;

  // ----------------------------------------------------------- the drawing
  const balls = LK.balls(PB ? 8 : NSL + 8), tubes = LK.tubes(420), halos = LK.halos(340);
  set.group.add(tubes.mesh, balls.mesh, halos.mesh);
  if (PB) set.group.add(PB.points);
  // where each protein is now (P: also its anchor, PA[j]), how much it is there (A), named (NA), its colour (CL: the
  // story's palette; BC: its balls')
  const P = new Float32Array(3 * NU), PA = Array.from({ length: NU }, () => [0, 0, 0]), A = new Float32Array(NU), NA = new Float32Array(NU);
  const CL = Array.from({ length: NU }, () => [0, 0, 0]), BC = Array.from({ length: NU }, () => [0, 0, 0]), LA = new Float32Array(NU);
  // where each protein is drawn now (DR: PA's own arrays, but p35 where it docks), and how far it is faded by the eye
  // there (DE): the tubes, the pulses and the cut's middle end at the protein as drawn, so a link shortens as p35 comes in
  // to CDK5 and is hidden inside the two once they are docked (the owner, 30 November 2026)
  const DR = PA.slice(), DE = new Float32Array(NU);
  // each slot drawn now: its place, its radius (scene units) and how far in (for picking and pos)
  const SP = new Float32Array(3 * Math.max(1, NSL)), SR = new Float32Array(Math.max(1, NSL)), SA = new Float32Array(Math.max(1, NSL));
  let posFrom = null;   // the net's places (api().posFrom)
  // the viewer (api().eye: in the set's frame) and how near nothing may be drawn (CLR, in the set's units: the engine's,
  // 0.35 m in a headset); a protein, tube or glow fades out as its nearest part comes within CLR to 1.6 CLR of the eye
  const EYE = [0, 0, 4.4], EF = new Float32Array(NU).fill(1);
  let CLR = 0.06;
  const eyeFade = (p, r = 0) => { const d = Math.hypot(p[0] - EYE[0], p[1] - EYE[1], p[2] - EYE[2]) - r; return smooth((d - CLR) / (0.6 * CLR)); };
  const _o = [0, 0, 0], _c = [0, 0, 0], _c2 = [0, 0, 0], c5 = [0, 0, 0], _w = [1, 1, 1], _b = [0, 0, 0];
  const cur = { s: 1, k0: 1, k1: 1, f: 0, sc: SMAX, cutW: 0, cut: 0, mid: [0, 0, 0], midN: [0, 0, 0], midNW: 0, tag: [0, 0, 0], p35: [0, 0, 0], p35A: 0, tail: [0, 0, 0], tau: [0, 0, 0], tauR: 0.05 };
  const NOSHAPE = [0.62, 0.62, 0.62];   // (p35's rest: no shape known, so half grey)
  const mix3 = (a, b, t, o) => { o[0] = a[0] + (b[0] - a[0]) * t; o[1] = a[1] + (b[1] - a[1]) * t; o[2] = a[2] + (b[2] - a[2]) * t; return o; };
  // a slot drawn at p (s: the scale), in col, a how far in: its balls, or (no drawer) a lit ball as far as they reach
  const dot = (k, p, s, col, a) => {
    if (k < 0 || a <= 0.004) return;
    SP[3 * k] = p[0]; SP[3 * k + 1] = p[1]; SP[3 * k + 2] = p[2]; SR[k] = REACH[k] * s; SA[k] = a;
    if (PB) PB.put(k, p[0], p[1], p[2], s, col[0], col[1], col[2], a);
    else balls.add(p, Math.max(0.006, 0.75 * REACH[k] * s), col, a);
  };
  // Tau beside the centre (TAUP), on the side the close-ups face (the core's default view looks from 20 degrees round,
  // so its right is (cos 20, 0, -sin 20)); its thread to CDK5 the interactome's link
  const TAUP = [0.5 * Math.cos(20 * Math.PI / 180), 0.1, -0.5 * Math.sin(20 * Math.PI / 180)];
  const fnd = s => CD.find(s);
  const K5 = SLOT.has(CDK5) ? SLOT.get(CDK5) : -1, K1 = SLOT.has(R1) ? SLOT.get(R1) : -1, C35 = CLOOK.rgb(OWN.CDK5R1);
  const tailAt = [0, 0, 0], p35At = [0, 0, 0], tailC = [0, 0, 0];
  // p35: at its own place in the scene (or, where the scene has none, on CDK5), docking onto CDK5 as in the crystal as
  // core_dock and core_mP35 rise (its part's middle then sits where 1H4L puts it from CDK5's: the two share the entry's
  // frame and the scale); its rest beside it, on the far side from CDK5, until the cut takes it away
  // (where p35 is drawn, from the params alone: CDK5's place (c5p) and p35's own (op), how far it is in the scene (own)
  // and CDK5 (five), and the scene's scale; also for the net, whose ring, glow and name of a picked p35 sit where it is
  // drawn: api().drawnAt)
  const _d5 = [0, 0, 0], _d1 = [0, 0, 0], P35W = { a: 0, d: 0 };
  const placeOf = (j, k0, k1, f, out) => {
    if (posFrom) return posFrom(U[j], out);
    for (let a = 0; a < 3; a++) out[a] = POS[k0][3 * j + a] + (POS[k1][3 * j + a] - POS[k0][3 * j + a]) * f;
    return out;
  };
  function p35Where(S, s, own, five, c5p, op, out) {
    const want = clamp(S.core_mP35 || 0, 0, 1), dock = clamp(S.core_dock || 0, 0, 1);
    P35W.a = Math.max(own, want * five); P35W.d = own > 0.3 ? dock * want : 1;
    if (P35W.a <= 0.004 || K1 < 0) return null;
    // the docked place: CDK5's middle plus the crystal's offset between the two middles
    const at5 = SAT[K5] || [0, 0, 0], at1 = SAT[K1] || [0, 0, 0];
    const dx = c5p[0] + (at1[0] - at5[0]) * s, dy = c5p[1] + (at1[1] - at5[1]) * s, dz = c5p[2] + (at1[2] - at5[2]) * s;
    const d = P35W.d, o = own > 0.004 ? op : c5p;
    out[0] = o[0] + (dx - o[0]) * d; out[1] = o[1] + (dy - o[1]) * d; out[2] = o[2] + (dz - o[2]) * d;
    return out;
  }
  // p35 where it is drawn now (or null where the core does not draw it away from its own place), from the params alone
  function drawnAt(i, S, out) {
    if (i !== R1 || J1 < 0 || J5 < 0 || !S || (S.core_a || 0) <= 0.003) return null;
    const s = clamp(S.core_scene, 0, NS - 1), k0 = Math.min(Math.floor(s), NS - 2), f = s - k0, k1 = k0 + 1;
    const sc = Math.exp(Math.log(SCL[k0]) * (1 - f) + Math.log(SCL[k1]) * f);
    const own = IN[k0][J1] * (1 - f) + IN[k1][J1] * f, five = IN[k0][J5] * (1 - f) + IN[k1][J5] * f;
    placeOf(J5, k0, k1, f, _d5);
    if (own > 0.004) placeOf(J1, k0, k1, f, _d1);
    const r = p35Where(S, sc, own, five, _d5, _d1, out);
    return r && P35W.d > 0.001 ? r : null;
  }
  function placeP35(S, s) {
    const cut = clamp(S.core_cut || 0, 0, 1);
    const own = J1 >= 0 ? A[J1] : 0, five = J5 >= 0 ? A[J5] : 0, c5p = J5 >= 0 ? PA[J5] : _d5;
    cur.p35A = clamp(S.core_mP35 || 0, 0, 1) * five;
    if (!p35Where(S, s, own, five, c5p, J1 >= 0 ? PA[J1] : c5p, p35At)) return 0;
    const a = P35W.a;
    const ef = eyeFade(p35At, REACH[K1] * s);
    DR[J1] = p35At; DE[J1] = ef;
    const col = own > 0.004 ? BC[J1] : C35;
    dot(K1, p35At, s, col, a * ef);
    const r = REACH[K1] * s;
    cur.p35[0] = p35At[0]; cur.p35[1] = p35At[1] + r + 0.012; cur.p35[2] = p35At[2];
    // its rest: outward from CDK5, breaking off and falling away with the cut; half grey, as no measured shape
    let ox = p35At[0] - c5p[0], oy = p35At[1] - c5p[1], oz = p35At[2] - c5p[2], ol = Math.hypot(ox, oy, oz);
    if (ol < 1e-6) { ox = 0; oy = 1; oz = 0; ol = 1; }
    const sep = prog(cut, 0.45, 0.95), tr = REACH[TAIL_K] * s, go = r + tr + sep * 4 * r;
    tailAt[0] = p35At[0] + ox / ol * go; tailAt[1] = p35At[1] + oy / ol * go - 2 * r * sep; tailAt[2] = p35At[2] + oz / ol * go;
    const ta = a * ef * (1 - prog(cut, 0.55, 1));
    if (ta > 0.004) { cur.tail[0] = tailAt[0]; cur.tail[1] = tailAt[1]; cur.tail[2] = tailAt[2]; dot(TAIL_K, tailAt, s, mix3(col, NOSHAPE, 0.5, tailC), ta); }
    return a * ef;
  }

  function update(S, t) {
    const s = clamp(S.core_scene, 0, NS - 1), k0 = Math.min(Math.floor(s), NS - 2), f = s - k0, k1 = k0 + 1;
    cur.s = s; cur.k0 = k0; cur.k1 = k1; cur.f = f;
    const sc = Math.exp(Math.log(SCL[k0]) * (1 - f) + Math.log(SCL[k1]) * f);
    cur.sc = sc;
    const hy = clamp(S.core_hyper, 0, 1);
    mix3(RGB.cdk5, RGB.hyper, hy, c5);
    SA.fill(0);
    // the scene's flow, by the nearest scene with one (its weight falling as the scene moves on)
    const sn = Math.round(s), fl = FLOW[sn], flW = fl ? clamp(S.core_flow, 0, 1) * clamp(1 - 2 * Math.abs(s - sn), 0, 1) : 0;
    const T = fl ? (fl.L + 1) * HOP + REST : 1, ph = fl ? ((t % T) + T) % T : 0;
    for (let j = 0; j < NU; j++) {
      const w0 = IN[k0][j] * (1 - f), w1 = IN[k1][j] * f, w = w0 + w1;
      A[j] = w;
      if (w <= 0.004) { NA[j] = 0; LA[j] = 0; continue; }
      if (posFrom) { posFrom(U[j], _o); P[3 * j] = _o[0]; P[3 * j + 1] = _o[1]; P[3 * j + 2] = _o[2]; }
      else for (let a = 0; a < 3; a++) P[3 * j + a] = POS[k0][3 * j + a] + (POS[k1][3 * j + a] - POS[k0][3 * j + a]) * f;
      PA[j][0] = P[3 * j]; PA[j][1] = P[3 * j + 1]; PA[j][2] = P[3 * j + 2];
      const sl = SLOT.has(U[j]) ? SLOT.get(U[j]) : -1;
      EF[j] = DE[j] = eyeFade(PA[j], sl >= 0 ? REACH[sl] * sc : 0);
      const n0 = NM[k0][j], n1 = NM[k1][j], na = (n0 * w0 + n1 * w1) / w;
      NA[j] = na;
      LA[j] = clamp(((LB[k0][j] * (1 - f) + LB[k1][j] * f) - 0.55) / 0.35, 0, 1) * clamp((w - 0.6) / 0.3, 0, 1);
      if (j === J5) { CL[j][0] = BC[j][0] = c5[0]; CL[j][1] = BC[j][1] = c5[1]; CL[j][2] = BC[j][2] = c5[2]; }
      else {
        mix3(n0 ? COL[k0][j] : FAINT, n1 ? COL[k1][j] : FAINT, w > 0 ? w1 / w : 0, CL[j]);
        // (its node's colour, darker where the scene does not colour it)
        const m0 = 0.55 + 0.45 * n0, m1 = 0.55 + 0.45 * n1, b0 = BCOL[k0][j], b1 = BCOL[k1][j], u = w > 0 ? w1 / w : 0;
        for (let a = 0; a < 3; a++) BC[j][a] = b0[a] * m0 + (b1[a] * m1 - b0[a] * m0) * u;
      }
      // the wave reaching this protein brightens it
      if (flW > 0 && fl.lv[j] >= 0) { const g = flW * Math.max(0, 1 - Math.abs(ph - fl.lv[j] * HOP) / 0.4); if (g > 0) { mix3(CL[j], _w, 0.55 * g, CL[j]); mix3(BC[j], _w, 0.55 * g, BC[j]); } }
    }
    // CDK5's state: green to red, glowing brighter and pulsing faster as it turns (and brighter while p35 is docked)
    const osc = (1 - hy) * (0.5 + 0.5 * Math.sin(TAU * 0.45 * t)) + hy * (0.5 + 0.5 * Math.sin(TAU * 1.7 * t));
    balls.begin();
    // every protein here as its balls (p35 by itself: it docks)
    for (let j = 0; j < NU; j++) {
      if (A[j] <= 0.004 || j === J1) continue;
      const k = SLOT.has(U[j]) ? SLOT.get(U[j]) : -1;
      if (k >= 0) dot(k, PA[j], sc, BC[j], A[j] * EF[j]);
      else balls.add(PA[j], 0.016 + 0.012 * NA[j], CL[j], A[j] * EF[j]);
    }
    if (J1 >= 0) DR[J1] = PA[J1];
    const p35a = placeP35(S, sc);
    // Tau beside the centre: a plain ball, then its filament (at the scene's scale)
    const tauA = clamp(S.core_tau || 0, 0, 1), tauM = clamp(S.core_mTau || 0, 0, 1), tk = TAU_K >= 0 ? TAU_K : TAUB_K;
    cur.tauR = (tk >= 0 ? REACH[tk] : 50) * sc;
    if (tauA > 0.004) {
      const ef = eyeFade(TAUP, cur.tauR), tc = OWN.MAPT ? CLOOK.rgb(OWN.MAPT) : RGB.alz;
      dot(TAUB_K, TAUP, sc, tc, tauA * (1 - tauM) * ef);
      dot(TAU_K, TAUP, sc, tc, tauA * tauM * ef);
    }
    // a protein picked in explore (net_pick) that is not here: its balls at its point, at the scene's scale
    const pk = S.net_pick;
    if (pk >= 0 && SLOT.has(pk) && pk !== R1) {
      const j = jOf(pk), k = SLOT.get(pk);
      if (j < 0 || A[j] <= 0.004) {
        if (posFrom) posFrom(pk, _b);
        else { const L0 = CD.layout(SC[k0]), L1 = CD.layout(SC[k1]); for (let a = 0; a < 3; a++) _b[a] = L0[3 * pk + a] + (L1[3 * pk + a] - L0[3 * pk + a]) * f; }
        dot(k, _b, sc, RGB.pick, eyeFade(_b, REACH[k] * sc));
      }
    }
    // (no drawer: CDK5's lit ball pulses as before)
    if (!PB && J5 >= 0 && A[J5] > 0.004) balls.add(PA[J5], 0.045 * (1 + 0.1 * hy * osc), c5, A[J5] * EF[J5]);
    balls.end();
    if (PB) PB.end();
    // the links, the two scenes' cross-faded (one in both stays, its colour mixing); the link the authors drew between
    // CDK5 and calpain only as far as the cut has come, flashing once
    cur.cut = clamp(S.core_cut, 0, 1);
    const flash = Math.sin(Math.PI * clamp((cur.cut - 0.3) / 0.7, 0, 1));
    cur.cutW = 0; cur.midNW = 0;
    // (tubes thinner as the proteins get smaller: about a ball's width)
    const tr = clamp(sc / SMAX, 0.45, 1);
    tubes.begin();
    const drawL = (l, a, col) => {
      if (A[l.a] <= 0.004 || A[l.b] <= 0.004) return;
      let al = a * Math.min(A[l.a] * DE[l.a], A[l.b] * DE[l.b]), r = (l.five ? 0.0055 : 0.0042) * tr;
      if (l.add) {
        const cw = prog(cur.cut, 0.05, 0.4);
        cur.cutW = Math.max(cur.cutW, a * cw);
        al *= cw; r = 0.006 + 0.006 * flash;
        col = mix3(col, _w, 0.7 * flash, _c);
        mix3(DR[l.a], DR[l.b], 0.5, cur.mid);
      }
      if (l.addN) { cur.midNW = Math.max(cur.midNW, al); mix3(DR[l.a], DR[l.b], 0.5, cur.midN); }
      tubes.add(DR[l.a], DR[l.b], r, col, al);
    };
    const L0 = LINKS[k0], TW = TWIN[k0], NW = NEW[k0];
    for (let n = 0; n < L0.length; n++) { const l = L0[n], o = TW[n]; drawL(l, (1 - f) * l.al + (o ? f * o.al : 0), o ? mix3(l.col, o.col, f, _c2) : l.col); }
    for (let n = 0; n < NW.length; n++) drawL(NW[n], f * NW[n].al, NW[n].col);
    // Tau's thread: the interactome's link from CDK5 to Tau (MAPT), in CDK5's colour
    if (tauA > 0.004 && J5 >= 0 && A[J5] > 0.004) tubes.add(PA[J5], TAUP, 0.005 * tr, c5, 0.7 * tauA * A[J5]);
    tubes.end();
    // glows: CDK5's, the cut's flash, the signal's pulses, the phosphate tags on Tau
    halos.begin();
    const dockGlow = cur.p35A * clamp(S.core_dock || 0, 0, 1) * (p35a > 0.004 ? 1 : 0);
    if (J5 >= 0 && A[J5] > 0.004) halos.add(PA[J5], 0.15 * (1 + 0.25 * osc) + 0.05 * hy + 0.06 * dockGlow, c5, A[J5] * EF[J5] * (0.45 + 0.35 * hy + 0.25 * dockGlow) * (0.7 + 0.3 * osc));
    if (cur.cutW > 0.01 && flash > 0.01) halos.add(cur.mid, 0.07 + 0.12 * flash, RGB.calpain, 0.8 * cur.cutW * flash * eyeFade(cur.mid));
    if (flW > 0.004) {
      for (let n = 0; n < fl.edges.length; n++) {
        const e = fl.edges[n], a = e[0], b = e[1], u = (ph - e[2] * HOP) / HOP;
        if (u <= 0 || u >= 1 || A[a] <= 0.004 || A[b] <= 0.004) continue;
        mix3(DR[a], DR[b], u, _o);
        const ea = Math.min(A[a] * DE[a], A[b] * DE[b]);
        halos.add(_o, 0.045, fl.col, flW * Math.pow(Math.sin(Math.PI * u), 0.6) * ea);
        halos.add(_o, 0.016, _w, 0.8 * flW * Math.sin(Math.PI * u) * ea);
      }
    }
    // phosphate tags: pulses run down the thread from CDK5 and stay on Tau, more and more of them (core_phos); on the
    // filament, as far out as it reaches
    const ph2 = clamp(S.core_phos || 0, 0, 1);
    if (ph2 > 0.004 && tauA > 0.004 && J5 >= 0) {
      const nT = Math.round(ph2 * PH_N), tk2 = cur.tauR / 0.11;
      for (let k = 0; k < nT; k++) { const o = PH_OFF[k]; _o[0] = TAUP[0] + o[0] * tk2; _o[1] = TAUP[1] + o[1] * tk2; _o[2] = TAUP[2] + o[2] * tk2; halos.add(_o, Math.max(0.012, 0.028 * tk2), RGB.hyper, 0.75 * tauA); }
      for (let k = 0; k < 3; k++) {
        const u = ((t * 0.7 + k / 3) % 1);
        mix3(PA[J5], TAUP, u, _o);
        halos.add(_o, 0.035, RGB.hyper, tauA * Math.sin(Math.PI * u) * Math.min(1, ph2 * 4));
      }
    }
    halos.end();
    if (J5 >= 0) { cur.tag[0] = PA[J5][0]; cur.tag[1] = PA[J5][1] - 0.07; cur.tag[2] = PA[J5][2]; }
    cur.tau[0] = TAUP[0]; cur.tau[1] = TAUP[1] + cur.tauR + 0.03; cur.tau[2] = TAUP[2];
    LK.depth();
  }
  // the phosphate tags' places on Tau (fixed, seeded): within a sphere of about 0.11 (scaled to the filament's reach)
  const PH_N = 26, PH_OFF = [];
  { const rr = K.rng(5); for (let k = 0; k < PH_N; k++) { const u = rr() * 2 - 1, a = rr() * TAU, q = Math.sqrt(1 - u * u), d = 0.05 + 0.06 * rr(); PH_OFF.push([q * Math.cos(a) * d, u * d * 1.4, q * Math.sin(a) * d]); } }

  // ---------------------------------------------------------- the names
  // every protein at a scene's centre its gene symbol (CDK5 is the net's own label; the star's partners none: the net
  // names a pick), only with core_names (explore); the ones with a part in the story by their own params, with a role
  const ROLE = { BDNF: ['BDNF', ' · growth factor', 'core_mBdnf'], NTRK2: ['NTRK2', ' · its receptor', 'core_mTrkb'], CDK5R2: ['p39', ' · CDK5R2', 'core_p39'],
    CAPN1: ['calpain', ' · CAPN1', 'core_mCapn'], SEMA4D: ['SEMA4D', ' · a semaphorin', 'core_mSema'], PLXNB1: ['PLXNB1', ' · its receptor', 'core_mSema'],
    NPAS4: ['NPAS4', '', 'core_mNpas4'] };
  const labels = [];
  U.forEach((i, j) => {
    if (i === CDK5 || i === R1 || !CENT.has(i)) return;
    const sym = CD.sym[i], role = ROLE[sym];
    const cls = i === R2 ? 'grn' : i === CAPN1 ? 'amb' : CD.scene('alzheimer').centre.includes(i) && !CD.scene('ntrk2').centre.includes(i) ? 'amb' : 'cyn';
    labels.push({ text: role ? [role[0], role[1]] : [sym, ''], at: () => PA[j], cls, minor: !role,
      alpha: S => LA[j] * clamp(Math.max(role ? S[role[2]] || 0 : 0, S.core_names * 2 - 1), 0, 1) });
  });
  // p35 over its balls, p25 once the cut has taken its rest away; Tau beside the centre; the links the authors drew
  // (not interactions of the interactome)
  const p35L = S => Math.max(J1 >= 0 ? LA[J1] * clamp(S.core_names * 2 - 1, 0, 1) : 0, cur.p35A);
  labels.push({ text: ['p35', ' · CDK5R1'], at: 'p35', cls: 'grn', alpha: S => p35L(S) * (1 - prog(S.core_cut, 0.5, 0.7)) });
  labels.push({ text: ['p25', ' · what is left of p35'], at: 'p35', cls: 'amb', alpha: S => p35L(S) * prog(S.core_cut, 0.6, 0.85) });
  labels.push({ text: ['Tau', ' · MAPT, a partner of CDK5'], at: 'tau', cls: 'amb', alpha: S => clamp(S.core_tau || 0, 0, 1) });
  labels.push({ text: ['Drawn by the authors', ' · calpain cuts p35'], at: 'cutMid', cls: '', minor: true,
    alpha: S => 0.9 * prog(S.core_cut, 0.6, 1) * clamp(1 - 2 * Math.abs(cur.s - S_CAL), 0, 1) * (S.core_names >= 0.99 ? 1 : 0) });
  labels.push({ text: ['Drawn by the authors', ''], at: 'npasMid', cls: '', minor: true,
    alpha: S => 0.9 * cur.midNW * clamp(1 - 2 * Math.abs(cur.s - S_NP), 0, 1) * (S.core_names >= 0.99 ? 1 : 0) });

  // -------------------------------------------------------------- picking
  const _inv = new THREE.Matrix4(), _ray = new THREE.Ray();
  // a ray (a THREE.Raycaster in world coordinates) to the nearest protein whose balls it passes through (a little
  // generously): its index, or -1
  function pick(raycaster) {
    if (set.uA.value < 0.5) return -1;
    set.group.updateMatrixWorld();
    _ray.copy(raycaster.ray).applyMatrix4(_inv.copy(set.group.matrixWorld).invert());
    const o = _ray.origin, d = _ray.direction;
    let best = -1, bs = 1;
    const test = (x, y, z, r, i) => {
      x -= o.x; y -= o.y; z -= o.z;
      const along = x * d.x + y * d.y + z * d.z;
      if (along <= 0) return;
      const off = Math.sqrt(Math.max(0, x * x + y * y + z * z - along * along)), q = off / (r * 1.2 + 0.004 * along);
      if (q < bs) { bs = q; best = i; }
    };
    if (BP) { for (let k = 0; k < NSL; k++) if (SA[k] >= 0.3) test(SP[3 * k], SP[3 * k + 1], SP[3 * k + 2], Math.max(SR[k], 0.006), SPI[k]); }
    else for (let j = 0; j < NU; j++) if (A[j] >= 0.3) test(P[3 * j], P[3 * j + 1], P[3 * j + 2], 0.03, U[j]);
    return best;
  }
  const ap = i => { const j = jOf(i); return j >= 0 ? PA[j] : [0, 0, 0]; };
  // the close-ups' views (the net's frame, as the core is drawn): p35 docking, NTRK2's pair, the semaphorin and its
  // receptor, NPAS4, the cut, Tau; each from the data's places (the default view's angle, nearer)
  const lay = (k, i) => { const L = CD.layout(k); return [L[3 * i], L[3 * i + 1], L[3 * i + 2]]; };
  const midOf = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
  const near = (az, el, d, p) => [az, el, d, p[0], p[1], p[2]];
  const cams = {
    default: [20, 10, 1.9, 0, 0, 0], low: [32, -16, 1.9, 0, -0.04, 0],
    dock: near(20, 12, 1.45, midOf([0, 0, 0], lay('subunits', R1))),
    trk: near(24, 8, 0.8, midOf(lay('ntrk2', fnd('BDNF')), lay('ntrk2', fnd('NTRK2')))),
    sema: near(18, 10, 1.0, midOf(lay('sema', fnd('SEMA4D')), lay('sema', fnd('PLXNB1')))),
    npas: near(20, 10, 1.7, midOf(lay('npas4', NPAS4), [0, 0, 0])),
    cut: near(20, 12, 1.3, midOf([0, 0, 0], lay('calpain', CAPN1))),
    tau: near(20, 8, 0.9, [TAUP[0] * 0.9, TAUP[1] * 0.9, TAUP[2] * 0.9]),
  };
  const API = {
    pick,
    // a protein's place now (in the net's frame, as the core is drawn), or null when the core does not draw it
    pos(i, out) {
      const j = jOf(i), o = out || [0, 0, 0];
      if (j >= 0 && A[j] > 0.004 && i !== R1) { o[0] = PA[j][0]; o[1] = PA[j][1]; o[2] = PA[j][2]; return o; }
      const k = SLOT.has(i) ? SLOT.get(i) : -1;
      if (k >= 0 && SA[k] > 0.004) { o[0] = SP[3 * k]; o[1] = SP[3 * k + 1]; o[2] = SP[3 * k + 2]; return o; }
      // (Tau beside the centre: its plain ball or filament)
      if (i === MAPT && ((TAU_K >= 0 && SA[TAU_K] > 0.004) || (TAUB_K >= 0 && SA[TAUB_K] > 0.004))) { o[0] = TAUP[0]; o[1] = TAUP[1]; o[2] = TAUP[2]; return o; }
      return null;
    },
    // the engine hands the net's places over (fn(i, out): a protein's current place)
    posFrom(fn) { posFrom = typeof fn === 'function' ? fn : null; },
    // where the core draws protein i away from its node's place (p35 coming in to CDK5), from the params alone, or null
    drawnAt,
    // where the viewer is, in the set's frame, and how near nothing may be drawn (in the set's units)
    eye(x, y, z, clr) { EYE[0] = x; EYE[1] = y; EYE[2] = z; if (clr > 0) CLR = clr; },
    // the proteins the core draws in some scene (indices), for the panes
    proteins: () => U.slice(),
    // the balls (for the panes): whether they are drawn, each scene's scale (scene units an angstrom, by key), the cap
    drawn: !!PB,   // (the balls drawn: a constant, for the pick memo)
    balls: () => ({ on: !!PB, slots: NSL, balls: PB ? PB.balls : 0, scale: Object.fromEntries(SC.map((k, s) => [k, SCL[s]])), smax: SMAX, pick: SPICK }),
  };
  return Object.assign(set, {
    params: { core_a: 1, core_scene: 1, core_names: 1, core_hyper: 0, core_cut: 0, core_flow: 0, core_dock: 0, core_mCdk5: 0, core_mP35: 0, core_p39: 0,
      core_mCapn: 0, core_mBdnf: 0, core_mTrkb: 0, core_mSema: 0, core_mNpas4: 0, core_tau: 0, core_mTau: 0, core_phos: 0 },
    update,
    anchors: { centre: [0, 0, 0], cdk5: () => ap(CDK5), capn1: () => ap(CAPN1), bdnf: () => ap(fnd('BDNF')), ntrk2: () => ap(fnd('NTRK2')),
      sema: () => ap(fnd('SEMA4D')), npas4: () => ap(NPAS4), p35: () => cur.p35, tail: () => cur.tail, tau: () => cur.tau, tauAt: TAUP,
      app: () => ap(fnd('APP')), top: [0, CD.CENTRE_R + 0.12, 0], cutTag: () => cur.tag, cutMid: () => cur.mid, npasMid: () => cur.midN },
    labels,
    cam: cams,
    controls: [], explore() { return {}; },
    api: () => API,
  });
};
