// MUSCLE_DATA: what The living muscle quotes and what its network scenes draw, all of it worked out from the first story's data
// (NMD_DATA, 'nmd/data' in build.mjs), once, and shared by the sets, the panel and explore mode. A helpers file, not a set.
// src/test-data.mjs checks the numbers.
//   MUSCLE_DATA.facts                 the numbers the panel's lines need (storyHTML, engine/e3_story.js)
//   MUSCLE_DATA.colours               the colours that mean something
//   MUSCLE_DATA.join                  where two chapters meet: places, sizes and views that both sets keep to (SPEC.md, section 5)
//   MUSCLE_DATA.beat(t, rate), .atria(t, rate)   how far the heart's chambers have drawn together at a time, 0 to 1
//   MUSCLE_DATA.genes, .pos, .links(l), .adj(l), .known[g], .members[g], .strands[g], .sites, .cross, .ropes, .steps, .visits(g), .scoring(..)   (below)
// The genes' part is worked out when it is first asked for; a set that uses it lets the load do it in pieces: SETS.<name>.prep = ms => MUSCLE_DATA.prep(ms)
const MUSCLE_DATA = (() => {
  const D = NMD_DATA, N = D.genes.length, LN = D.layers.length, GN = D.groups.length;
  // the groups and layers the story names: congenital myopathies, hereditary cardiomyopathies; proteins that bind in skeletal muscle, in the heart
  const MUSCLE = 5, HEART = 11, L_MUSCLE = D.layers.findIndex(l => l.key === 'ppi_skeletal_muscle'), L_HEART = D.layers.findIndex(l => l.key === 'ppi_heart');
  // the three strands that come forward, by their number (c) in the group's own list, and the heart's strand that shares most with the first
  const PICKS = [13, 11, 7], MATCH = 7, NAMED = { 13: ['TTN', 'MYH7', 'MYPN'], 11: ['MYH2', 'TNNT1', 'MYL1'], 7: ['RYR2', 'CACNA1C', 'JPH1'] };   // (NAMED: of each of the three the genes that are named, those that do what the strand is called by: test-data.mjs, "named")
  const W = D.walk, ZMIN = W.zMin, RESTART = W.restart, SWITCH = W.switch;
  const bytes = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
  const rng = seed => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };   // (mulberry32)

  // colours that mean something, and nothing else uses (SPEC.md, section 1); places: the five of the breaks chapter, in its order; picks: the three strands
  const colours = { titin: '#f2b84b', nerve: '#cfe9ff', messenger: '#8ef0c0', calcium: '#b9a2ff', muscle: D.groups[MUSCLE].col, heart: D.groups[HEART].col, walker: '#fff3dc', places: [0, 1, 4, MUSCLE, HEART].map(g => D.groups[g].col), picks: ['#8be06a', '#ff6b5e', '#a98cff'] };

  // =========================================================== where chapters meet ==
  // World units: a set fits a ball of radius 1.1 round (0, 0, 0); x right, y up, z towards your seat. view: [az, el, dist, x, y, z], the camera both
  // sets stand under as the one gives way to the other; fit: what is added to it beside the page's panel (engine/e3_story.js). The two sets share one camera, so a thing is where it was only if both draw it
  // at the same place and in the same size.
  // The arm's figure is turned a little: the body's front is FRONT (right and towards you), its right side SIDE (left and towards you).
  const FRONT = [0.866, 0, 0.5], SIDE = [-0.5, 0, 0.866];
  const join = {
    front: FRONT, side: SIDE,
    // arm to cord: the point in the neck where the thread of light begins is the middle of the slice (r its radius, lying flat, its front towards
    // FRONT). out: which way the thread, and so the front root, leaves it
    neck: { at: [-0.21, 0.80, -0.34], r: 0.26, out: [-0.12, -0.32, 0.94], view: [10, 36, 1.05, -0.21, 0.78, -0.32] },
    // cord to gap: where the end of one branch sits on its fibre. gap builds in units of its own, (0, 0, 0) the top of the fibre under that end, and
    // stands in the world at this place and in this scale (s). from: where the branch comes in, in gap's units
    end: { at: [0.02, -0.065, 0.20], s: 0.25, from: [-0.62, 0.95, 0.10], view: [14, 16, 0.86, 0.02, -0.05, 0.20] },
    // gap to sarco: the fibre itself: its axis goes through at, r its radius (0.42 in gap's units); sarco's first fibre (sarco_in 0) stands there
    fibre: { at: [0.26, -0.17, 0.20], axis: [1, 0, 0], r: 0.105, half: 0.30, view: [30, 12, 0.86, 0.26, -0.17, 0.20] },
    // sarco to head: the thin thread the motor pulls on, along x, both sets at full size
    thread: { at: [0, 0.28, 0], axis: [1, 0, 0], half: 1.05, r: 0.035, view: [6, 8, 2.9, 0, 0.05, 0] },
    // head to heart: seen from far enough off (head's view back) the threads are one striped band; heart's first cell (heart_cells 1) lies there with
    // the same stripes. pitch: from stripe to stripe; phase: a stripe stands at x = 0
    stripes: { at: [0, 0, 0], axis: [1, 0, 0], r: 0.30, half: 1.0, pitch: 0.2, view: [8, 10, 3.3, 0, 0, 0] },
    // heart to arm: the small heart's place, its size (s: how much of the heart set's own) and its turn about y (degrees: its front to FRONT)
    home: { at: [0.0, 0.16, -0.32], s: 0.19, yaw: 60, view: [4, 8, 3.5, 0, 0.16, 0], fit: [0, 0, 0.55, 0.05, 0, 0] },
    // arm to stack: the first layer: a disc facing you (its normal is z). A gene's place on it: disc.at + r * (pos[2 i], pos[2 i + 1], 0)
    disc: { at: [0, 0, 0], r: 0.86, normal: [0, 0, 1], view: [0, 6, 3.3, 0, 0, 0], fit: [0, 0, 0.35, 0, 0, 0] },
    // stack to twin: the rope along x. half: half its length; twist: how far all of it turns from its middle to an end, inner: a strand in itself
    // (radians). Where a thread runs: MUSCLE_DATA.ropeAt
    rope: { at: [0, 0, 0], axis: [1, 0, 0], half: 0.95, r: 0.13, twist: 2.2, inner: 4, view: [0, 8, 3.0, 0, 0, 0], fit: [0, 0, 1.1, 0, 0, 0] },
    // twin to arm: the two ropes parted (twin_part 1), and as arm takes them over (arm_ropes 0): each from a to b, r its radius
    part: { muscle: { a: [-0.40, 0.44, 0.44], b: [-0.38, -0.30, 0.46], r: 0.075 }, heart: { a: [0.03, 0.42, 0.02], b: [0.01, -0.10, 0.06], r: 0.055 }, view: [2, 6, 3.2, -0.06, 0.12, 0], fit: [0, 0, 0.55, 0.05, 0, 0] },
    // where the ropes settle (arm_ropes 1): along the biceps, and in the small heart
    biceps: { a: [-0.35, 0.36, 0.10], b: [-0.34, -0.26, 0.10], r: 0.085 },
    heart: { a: [0.02, 0.26, -0.30], b: [0.0, 0.04, -0.30], r: 0.10 },
  };

  // ================================================================ the heart's beat ==
  // a formula, not a recording, and the heart's own (SETS.heart.curves: sets/heart.js, notes/heart.md): how far the chambers below are drawn together, and the two above
  const s01 = x => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x)), HC = { c: 0, w: 0, a: 0, v: 0, s: 0, p: 0 }, beat = (t, rate) => SETS.heart.curves(HC, t, rate).c, atria = (t, rate) => SETS.heart.curves(HC, t, rate).a;

  // ===================================================================== the genes ==
  // made in this order, each piece once (jobs); a field asked for makes what it stands on first
  const o = {}, jobs = [];
  const job = f => { jobs.push(f); return jobs.length; };
  let done = 0; const upTo = n => { while (done < n) { const f = jobs[done]; done++; f(); } };
  const lazy = (n, names) => { for (const k of names) Object.defineProperty(out, k, { enumerable: true, configurable: true, get: () => { upTo(n); return o[k]; } }); };
  const PLACES = ['neuron', 'nerve', 'junction', 'muscle', 'heart'];
  const inn = (mask, g) => (mask >> g & 1) === 1;

  const J_GENES = job(() => {
    // genes[i]: { sym, seed (bits: the groups it is known to cause), added (those the walk added it to), groups (either), endo[g] (its endotype there, c), ppi }
    o.genes = D.genes.map(row => { const f = row.split('|'), seed = +f[2], added = +f[3]; return { sym: f[0], endo: f[1].split('.').map(Number), seed, added, groups: seed | added, ppi: f[7] === '1' }; });
    o.ix = new Map(o.genes.map((g, i) => [g.sym, i]));
    // where each stands in every layer, x and y in a disc of radius 1
    const P = new Int16Array(bytes(D.pos).buffer); o.pos = Float32Array.from(P, v => v / 32000);
    const all = o.genes.map((g, i) => i);
    o.known = D.groups.map((_, g) => all.filter(i => inn(o.genes[i].seed, g)));
    o.members = D.groups.map((_, g) => all.filter(i => inn(o.genes[i].groups, g)));
    o.anyKnown = all.filter(i => o.genes[i].seed);
    // strands[g]: the group's endotypes, [{ c, n, name, terms, genes }]
    o.strands = D.groups.map((G, g) => G.endo.map(e => ({ c: e.c, n: e.n, name: e.name, terms: e.terms, genes: o.members[g].filter(i => o.genes[i].endo[g] === e.c) })));
    // sites: the five places it can break, in the story's order; genes: those known there; group[k]: the group that gives gene k's point its colour
    o.sites = PLACES.map(key => { const gs = D.groups.map((G, g) => g).filter(g => D.groups[g].site === key), genes = o.anyKnown.filter(i => gs.some(g => inn(o.genes[i].seed, g))); return { key, groups: gs, genes, group: genes.map(i => gs.find(g => inn(o.genes[i].seed, g))) }; });
  });
  const J_LINKS = job(() => {
    // the links as they come: protein layers share pairs (a bit a layer), the others one layer each
    const E = new Uint32Array(bytes(D.edges).buffer), X = new Uint16Array(bytes(D.extra).buffer); o.E = E; o.X = X;
    const n = new Int32Array(LN); for (let k = 1; k < E.length; k += 2) for (let m = E[k], p = 0; m; m >>>= 1, p++) if (m & 1) n[D.ppi[p]]++;
    for (let k = 2; k < X.length; k += 3) n[X[k]]++; o.count = n;
  });
  const J_LISTS = job(() => {
    const { E, X, count } = o, L = o.lists = Array.from(count, n => new Uint16Array(2 * n)), at = new Int32Array(LN);
    for (let k = 0; k < E.length; k += 2) { const a = E[k] >>> 16, b = E[k] & 65535; for (let m = E[k + 1], p = 0; m; m >>>= 1, p++) if (m & 1) { const l = D.ppi[p]; L[l][at[l]++] = a; L[l][at[l]++] = b; } }
    for (let k = 0; k < X.length; k += 3) { const l = X[k + 2]; L[l][at[l]++] = X[k]; L[l][at[l]++] = X[k + 1]; }
    o.full = Array.from(count, n => n > 0); o.adjs = [];
  });
  const J_CROSS = job(() => {
    // the two layers the story lays side by side: the links both have, and those of one alone
    const { E } = o, bm = D.ppi.indexOf(L_MUSCLE), bh = D.ppi.indexOf(L_HEART), S = o.two = { both: 0, muscle: 0, heart: 0 };
    // cross: every link between proteins, in whatever tissue, from a gene of the muscle's group alone to one of the heart's alone: pairs [muscle gene, heart
    // gene, ...], those between known genes (known) and those of the whole modules (all)
    const G = o.genes, all = [], known = [], side = m => (inn(m, MUSCLE) ? (inn(m, HEART) ? 0 : 1) : inn(m, HEART) ? 2 : 0), A = Uint8Array.from(G, g => side(g.groups)), B = Uint8Array.from(G, g => side(g.seed));
    for (let k = 0; k < E.length; k += 2) {
      const a = E[k] >>> 16, b = E[k] & 65535, w = E[k + 1], m = w >>> bm & 1, h = w >>> bh & 1; if (m & h) S.both++; else if (m) S.muscle++; else if (h) S.heart++;
      if (A[a] + A[b] === 3 && A[a] * A[b]) { if (A[a] === 1) all.push(a, b); else all.push(b, a); }
      if (B[a] + B[b] === 3 && B[a] * B[b]) { if (B[a] === 1) known.push(a, b); else known.push(b, a); }
    }
    o.cross = { known: Uint16Array.from(known), all: Uint16Array.from(all) };
    o.both = o.members[MUSCLE].filter(i => inn(G[i].groups, HEART));
    o.matched = o.strands[MUSCLE].find(e => e.c === PICKS[0]).genes.filter(i => G[i].endo[HEART] === MATCH);
  });
  const J_ROPES = job(() => { o.ropes = { muscle: rope(MUSCLE), heart: rope(HEART) }; });
  const J_WALK = job(() => { o.steps = walker(MUSCLE, 1024); });

  // ---- a rope: the threads (one a gene) of a group's module, its endotypes the strands ----
  // { g, genes: [gene, ...] strand by strand, strand[k]: which strand thread k is in, n: strands, first[s], count[s], cx[s], cy[s], cr[s]: a strand's middle and
  // radius, ox[k], oy[k]: a thread's place in its strand: all in units of the rope's radius }
  function rope(g) {
    const S = o.strands[g], n = S.length, genes = [], strand = [], first = [], count = [], cx = new Float32Array(n), cy = new Float32Array(n), cr = new Float32Array(n);
    S.forEach((e, s) => { first.push(genes.length); count.push(e.genes.length); for (const i of e.genes) { genes.push(i); strand.push(s); } });
    // (round strands pushed apart and drawn in until they lie close: the largest in the middle)
    const all = count.reduce((a, b) => a + b, 0), order = count.map((c, s) => s).sort((a, b) => count[b] - count[a] || a - b); order.forEach((s, k) => { cr[s] = 0.84 * Math.sqrt(count[s] / all); const a = k * 2.39996, r = 0.62 * Math.sqrt(k / n); cx[s] = r * Math.cos(a); cy[s] = r * Math.sin(a); });
    for (let it = 0; it < 240; it++) {
      for (let a = 0; a < n; a++) { cx[a] *= 0.985; cy[a] *= 0.985; }
      for (let a = 0; a < n; a++) for (let b = 0; b < a; b++) { const x = cx[a] - cx[b], y = cy[a] - cy[b], d = Math.hypot(x, y) || 1e-3, q = cr[a] + cr[b] - d; if (q > 0) { const k = 0.5 * q / d; cx[a] += k * x; cy[a] += k * y; cx[b] -= k * x; cy[b] -= k * y; } }
    }
    let R = 0; for (let a = 0; a < n; a++) R = Math.max(R, Math.hypot(cx[a], cy[a]) + cr[a]); for (let a = 0; a < n; a++) { cx[a] /= R; cy[a] /= R; cr[a] /= R; }
    const ox = new Float32Array(genes.length), oy = new Float32Array(genes.length); genes.forEach((_, k) => { const s = strand[k], j = k - first[s], r = 0.86 * cr[s] * Math.sqrt((j + 0.5) / count[s]), a = j * 2.39996; ox[k] = r * Math.cos(a); oy[k] = r * Math.sin(a); });
    return { g, genes, strand, n, first, count, cx, cy, cr, ox, oy };
  }
  // where thread k of a rope runs at u (-1 one end, 1 the other), across it, in units of the rope's radius: into p[0], p[1] (y and z where the rope lies along x)
  function ropeAt(R, k, u, p) {
    const J = join.rope, s = R.strand[k], a = J.inner * u, b = J.twist * u, ca = Math.cos(a), sa = Math.sin(a), x = R.cx[s] + R.ox[k] * ca - R.oy[k] * sa, y = R.cy[s] + R.ox[k] * sa + R.oy[k] * ca, cb = Math.cos(b), sb = Math.sin(b);
    p[0] = x * cb - y * sb; p[1] = x * sb + y * cb; return p;
  }

  // the same in space, for a rope that lies from a to b, r its radius (numbers in lists: a join's muscle, heart, biceps ...): into p, x y z
  const _q = [0, 0];
  function ropeOn(a, b, r, R, k, u, p) {
    ropeAt(R, k, u, _q); let x = b[0] - a[0], y = b[1] - a[1], z = b[2] - a[2]; const l = Math.sqrt(x * x + y * y + z * z) || 1; x /= l; y /= l; z /= l;
    const m = Math.sqrt(Math.max(1e-6, 1 - z * z)), fx = -z * x / m, fy = -z * y / m, fz = (1 - z * z) / m, ex = fy * z - fz * y, ey = fz * x - fx * z, ez = fx * y - fy * x, v = 0.5 + 0.5 * u, c = r * _q[0], d = r * _q[1];   // (f: across it, as near to towards you as it goes; e: across both)
    p[0] = a[0] + (b[0] - a[0]) * v + ex * c + fx * d; p[1] = a[1] + (b[1] - a[1]) * v + ey * c + fy * d; p[2] = a[2] + (b[2] - a[2]) * v + ez * c + fz * d; return p;
  }

  // ---- layers ----
  const links = l => { upTo(J_LISTS); return o.lists[l]; };
  function adj(l) {   // a gene's neighbours in layer l: nb[off[i]] to nb[off[i + 1] - 1]
    upTo(J_LISTS); if (o.adjs[l]) return o.adjs[l];
    const A = o.lists[l], off = new Int32Array(N + 1); for (let k = 0; k < A.length; k++) off[A[k] + 1]++; for (let i = 0; i < N; i++) off[i + 1] += off[i];
    const nb = new Uint16Array(A.length), f = off.slice(0, N); for (let k = 0; k < A.length; k += 2) { nb[f[A[k]]++] = A[k + 1]; nb[f[A[k + 1]]++] = A[k]; }
    return (o.adjs[l] = { off, nb });
  }
  const deg = (i, l) => { const a = adj(l); return a.off[i + 1] - a.off[i]; };

  // ================================================================== the walk ==
  // As the first story has it (packages/nmd/src/sets/tower.js): from a gene in a layer, 7 times out of 10 home to a known gene; else half of the time over to another
  // layer first, by the layers' weights, and one step along a line there. A group's weights are the protein layers its known genes hang together in.
  function weights(g, on) {
    upTo(J_LISTS); const w = new Float64Array(LN);
    if (g >= 0) D.ppi.forEach((l, p) => { const z = D.groups[g].z[p]; if (z >= ZMIN) w[l] = z; });
    if (!w.some(x => x > 0)) for (const l of D.ppi) w[l] = 1;
    if (on) { for (let l = 0; l < LN; l++) if (!on[l]) w[l] = 0; if (!w.some(x => x > 0)) for (let l = 0; l < LN; l++) if (on[l] && o.full[l]) w[l] = 1; }   // (kinds that no weight speaks for: all alike)
    for (let l = 0; l < LN; l++) if (!o.full[l]) w[l] = 0;
    return w;
  }
  // how often each gene is come by, in the long run, worked out rather than walked: a generator that gives way after each round (a round: about half a
  // millisecond), so that explore mode can spread it over frames. seeds: gene indices; w: weights(). Returns { heat: Float32Array(N), 0 to 1 (1: a seed), top: the others, most visited first }
  function* scoring(seeds, w) {
    upTo(J_LISTS); seeds = [...new Set(seeds.filter(i => i >= 0 && i < N))]; const act = []; for (let l = 0; l < LN; l++) if (w[l] > 0 && o.full[l]) act.push(l);
    const heat = new Float32Array(N), top = []; for (const s of seeds) heat[s] = 1; if (!seeds.length || !act.length) return { heat, top };
    const A = act.length, p0 = new Float64Array(A * N), wsum = new Float64Array(N), AD = []; for (const l of act) { AD.push(adj(l)); yield; } const dg = (a, i) => AD[a].off[i + 1] - AD[a].off[i];
    let s0 = 0; for (const s of seeds) { let t = 0; act.forEach((l, a) => { if (dg(a, s)) t += w[l]; }); if (t > 0) act.forEach((l, a) => { if (dg(a, s)) { p0[a * N + s] += w[l] / t; s0 += w[l] / t; } }); }
    if (!(s0 > 0)) return { heat, top }; for (let k = 0; k < p0.length; k++) p0[k] /= s0;
    for (let i = 0; i < N; i++) for (let a = 0; a < A; a++) if (dg(a, i)) wsum[i] += w[act[a]];
    let x = p0.slice(), y = new Float64Array(A * N); const sw = new Float64Array(N);
    for (let it = 0; it < 60; it++) {
      y.fill(0); sw.fill(0); let lost = 0, diff = 0;
      for (let a = 0; a < A; a++) { const { off, nb } = AD[a]; for (let i = 0; i < N; i++) { const m = x[a * N + i]; if (!m) continue; const go = m * (1 - RESTART), d0 = off[i], d1 = off[i + 1]; if (!(wsum[i] > 0)) { lost += go; continue; } sw[i] += go * SWITCH; const st = go * (1 - SWITCH); if (d1 === d0) { lost += st; continue; } const v = st / (d1 - d0); for (let k = d0; k < d1; k++) y[a * N + nb[k]] += v; } }
      for (let i = 0; i < N; i++) { if (!sw[i]) continue; for (let a = 0; a < A; a++) { const { off, nb } = AD[a], d0 = off[i], d1 = off[i + 1]; if (d1 === d0) continue; const v = sw[i] * w[act[a]] / wsum[i] / (d1 - d0); for (let k = d0; k < d1; k++) y[a * N + nb[k]] += v; } }
      for (let k = 0; k < y.length; k++) { const v = y[k] + (RESTART + lost) * p0[k]; diff += Math.abs(v - x[k]); y[k] = v; }
      const q = x; x = y; y = q; yield; if (diff < 1e-7) break;
    }
    const score = new Float64Array(N), is = new Uint8Array(N); for (const s of seeds) is[s] = 1; let mx = 0; for (let a = 0; a < A; a++) for (let i = 0; i < N; i++) score[i] += x[a * N + i];
    for (let i = 0; i < N; i++) if (!is[i] && score[i] > mx) mx = score[i]; for (let i = 0; i < N; i++) if (!is[i] && score[i] > 1e-12) { heat[i] = Math.min(0.996, 0.996 * Math.sqrt(score[i] / mx)); top.push(i); }
    top.sort((a, b) => score[b] - score[a] || a - b); return { heat, top };
  }
  const score = (seeds, w) => { const g = scoring(seeds, w); let r; do r = g.next(); while (!r.done); return r.value; };
  // the authors' own visits for a group, 0 to 1 by gene (1: its known genes)
  const heats = []; const visits = g => heats[g] || (heats[g] = Float32Array.from(bytes(D.heat[g]), v => v / 255));

  // one walker's steps, always the same ones: gene[k], layer[k] where it stands after k steps; kind[k] how step k is made: 0 along a line of its layer, 1 the
  // same gene in another layer, 2 home to a known gene. (SEED was looked for, so that the first twelve, which the camera watches, show all three kinds in an order that is
  // easy to follow: a line, across, a line, home, a line, home, across, a line, and home four times. The chances are the walk's own. It keeps to the module's genes; a step
  // across and the line after it count as two here.)
  const SEED = 11926;
  function walker(g, n, seed = SEED) {
    const R = rng(seed), w = weights(g), G = o.genes, home = o.known[g], gene = new Uint16Array(n + 1), layer = new Uint8Array(n + 1), kind = new Uint8Array(n), mine = i => inn(G[i].groups, g), nbs = [];
    const over = (i, not) => { let t = 0; for (let l = 0; l < LN; l++) if (w[l] > 0 && l !== not && deg(i, l)) t += w[l]; let x = R() * t; for (let l = 0; l < LN; l++) if (w[l] > 0 && l !== not && deg(i, l)) { x -= w[l]; if (x <= 0) return l; } return -1; };
    const start = home.filter(i => over(i, -1) >= 0), back = () => start[Math.floor(R() * start.length)];
    let a = back(), l = over(a, -1), along = false;
    for (let k = 0; k <= n; k++) {
      gene[k] = a; layer[k] = l; if (k === n) break;
      if (!along && k && R() < RESTART) { kind[k] = 2; let b = back(); if (b === a) b = back(); a = b; l = over(a, -1); continue; }
      if (!along && R() < SWITCH) { const m = over(a, l); if (m >= 0) { kind[k] = 1; l = m; along = true; continue; } }
      along = false; const { off, nb } = adj(l); nbs.length = 0; for (let q = off[a]; q < off[a + 1]; q++) if (mine(nb[q])) nbs.push(nb[q]);
      if (!nbs.length) { kind[k] = 2; a = back(); l = over(a, -1); continue; }
      kind[k] = 0; a = nbs[Math.floor(R() * nbs.length)];
    }
    return { n, gene, layer, kind };
  }

  // ================================================================== the numbers ==
  const facts = {
    // the nerve to the arm's muscles, musculocutaneous, healthy adults: about 60 m/s (Trojaborg 1976, J Neurol Neurosurg Psychiatry 39: 890)
    speed: 60,
    // muscle fibres of one motor unit in the biceps, estimates: 209 to 750 (reviewed in Piasecki et al. 2016, Biogerontology 17: 485, after Buchthal 1959 and Gath and Stålberg 1981)
    unitFrom: 209, unitTo: 750,
    // one signal at a human junction sets free 20 to 30 bubbles' worth, some 10,000 molecules of acetylcholine in each (Slater 2017, Int J Mol Sci 18: 2183)
    bubblesFrom: 20, bubblesTo: 30, molecules: 10000,
    // 60 to 80 beats a minute at rest: 86,000 to 115,000 a day; told as about 100,000
    beats: 100000,
    // the walk goes home with a chance of 0.7 at every step
    homeInTen: Math.round(10 * RESTART),
    genes: N, layers: LN, groups: GN, endotypes: D.groups.reduce((s, g) => s + g.endo.length, 0), strands: D.groups[MUSCLE].endo.length,
    seeds: D.groups[MUSCLE].seeds, added: D.groups[MUSCLE].added, module: D.groups[MUSCLE].seeds + D.groups[MUSCLE].added, heartGenes: D.groups[HEART].seeds + D.groups[HEART].added,
    // (counted from the genes and the links when first read)
    get sites() { return out.sites.map(s => s.genes.length); }, get known() { return out.anyKnown.length; }, get layersFull() { upTo(J_LINKS); let n = 0; for (const c of o.count) if (c) n++; return n; },
    get linksBoth() { return out.two.both; }, get linksHeart() { return out.two.heart; }, get shared() { return out.both.length; }, get crossKnown() { return out.cross.known.length / 2; }, get crossAll() { return out.cross.all.length / 2; }, get matched() { return out.matched.length; },
  };
  const out = {
    facts, join, colours, beat, atria, N, LN, GN, MUSCLE, HEART, L_MUSCLE, L_HEART, PICKS, MATCH, NAMED, groups: D.groups, layers: D.layers, ropeAt, ropeOn, links, adj, deg, weights, scoring, score, visits, walker,
    // a gene's terms: { go: [name, ...], hpo, kegg }
    terms: i => { const f = D.genes[i].split('|'), l = s => (s ? s.split('.').map(k => D.terms[+k]) : []); return { go: l(f[4]), hpo: l(f[5]), kegg: l(f[6]) }; },
    // the load's: a piece or more, within ms; true when all is there
    prep: ms => { const end = performance.now() + ms; while (done < jobs.length) { upTo(done + 1); if (performance.now() > end) break; } return done >= jobs.length; },
  };
  lazy(J_GENES, ['genes', 'ix', 'pos', 'known', 'members', 'anyKnown', 'strands', 'sites']); lazy(J_LISTS, ['count', 'full']); lazy(J_CROSS, ['two', 'cross', 'both', 'matched']); lazy(J_ROPES, ['ropes']); lazy(J_WALK, ['steps']);
  return out;
})();
