// The interactome: every protein of the map a bead, its links threads of light. Where all of it stands, which links are drawn (16,807
// threads stand for the 141,296 links in a headset; a page may draw 22,034) and the course of each, the way out from TP53, the ten groups, the
// signal and immunity's genes come from data/net.bin (models/layout.mjs, models/net.mjs); here only how it looks and how the params move it.
// Meshes: the map's beads (twice: far ones cheap), its threads, the story's own threads (`marks`: groups, ATP synthase, the rare disease, the
// signal; each drawn only while it is on), immunity's web, soft lights, rings, three capsules, TP53's own folded shape and its first
// threads (the first picture; it closes into its bead as the map grows), and what a hand picks. A frame writes only uniforms and how many copies are drawn.
//   api().show(i, path)   a protein picked, or a way       api().detail(k)   k times a headset's threads (up to 2; less than 1: a far view)
const NETS = {
  // community by community, a quiet tint: amber, slate, rose, sage, ivory and what lies between
  tint: ['#e6a046', '#8aa2c2', '#d5836f', '#9db47e', '#f0d298', '#dd7f38', '#7f98ba', '#c97486', '#d0b95e', '#86b39c'],
  FAMILY: ['g', 'a', 'r', 'h'], done: null, job: null,
  // threads unpacked into straight pieces, a slice of `ms` at a time: ends with half widths, colour and light, where along the thread, which way it
  // runs at each end (and its light there), the ends on the plane, when it grows
  start() {
    const a = k => MODELS.arr('net', k), M = MODELS.meta('net'), q = M.q, pos = a('pos'), flat = a('flat'), com = a('com'), lin = NETS.tint.map(c => FX.lin(c)), warm = FX.lin('#ffc684'), out = { first: [] }, XYZ = [0, 1, 2];
    const tone = i => (com[i] < 255 ? lin[com[i] % lin.length] : warm), moved = new Set(M.iei.map(g => g[0])), room = np => ({ np, A: new Float32Array(4 * np), B: new Float32Array(4 * np), col: new Uint8Array(4 * np), aux: new Uint8Array(4 * np), ta: new Int8Array(4 * np), tb: new Int8Array(4 * np), f: new Int16Array(4 * np), t: new Uint16Array(2 * np), kk: new Uint8Array(np) });
    // (one thread: its ends' numbers x and y, its four points in the room and on the plane, n pieces from piece k on)
    const P = new Float64Array(3 * 20), D = new Float64Array(3 * 20), F = new Int32Array(2 * 20);
    const put = (o, k, x, y, m, O3, i3, O2, i2, w, light, G, g, t0, t1, seed, free, ca, cb) => {
      const early = o === out.t && k < M.fanPieces, way = u => (early ? u * (0.5 + 0.5 * u) : u);   // (TP53's own threads bend most where they leave it: their pieces are shortest there)
      for (let j = 0; j <= m; j++) { const s = way(j / m), r = 1 - s, f = 3 * r * r * s, h = 3 * r * s * s, df = 3 * r * (1 - 3 * s), dh = 3 * s * (2 - 3 * s); let l = 0; for (let c = 0; c < 3; c++) { const p = pos[3 * x + c], d = pos[3 * y + c] - p, u = O3[i3 + c], v = O3[i3 + 3 + c]; P[3 * j + c] = q * (p + d * s + f * u + h * v); const e = D[3 * j + c] = d + df * u + dh * v; l += e * e; } l = Math.sqrt(l) || 1; for (let c = 0; c < 3; c++) D[3 * j + c] /= l; for (let c = 0; c < 2; c++) { const p = flat[2 * x + c], d = flat[2 * y + c] - p; F[2 * j + c] = Math.round(p + d * s + f * O2[i2 + c] + h * O2[i2 + 2 + c]); } }
      for (let j = 0; j < m; j++, k++) {
        const v = (j + 0.5) / m; for (let c = 0; c < 3; c++) { o.A[4 * k + c] = P[3 * j + c]; o.B[4 * k + c] = P[3 * j + 3 + c]; o.col[4 * k + c] = Math.round(255 * Math.sqrt(ca[c] + (cb[c] - ca[c]) * v)); o.ta[4 * k + c] = Math.round(127 * D[3 * j + c]); o.tb[4 * k + c] = Math.round(127 * D[3 * j + 3 + c]); }
        const g0 = G[g + j], g1 = G[g + j + 1]; o.A[4 * k + 3] = w * (0.62 + 0.75 * g0 / 255); o.B[4 * k + 3] = w * (0.62 + 0.75 * g1 / 255); o.col[4 * k + 3] = light; o.ta[4 * k + 3] = g0 >> 1; o.tb[4 * k + 3] = g1 >> 1; o.aux[4 * k] = Math.round(255 * way(j / m)); o.aux[4 * k + 1] = Math.round(255 * way((j + 1) / m)); o.aux[4 * k + 2] = seed; o.aux[4 * k + 3] = free;
        for (let c = 0; c < 4; c++) o.f[4 * k + c] = F[2 * j + c]; o.t[2 * k] = t0; o.t[2 * k + 1] = t1;
      } return k; };
    const set = h => ({ ends: a(h + 'ends'), n: a(h + 'n'), T: a(h + 't'), L: a(h + 'lit'), O3: a(h + 'off3'), O2: a(h + 'off2'), G: a(h + 'glow') });
    const slow = g => ms => { const end = performance.now() + ms; do { if (g.next().done) return true; } while (performance.now() < end); return false; };
    function* map() {   // (the free number: 255 a thread of one of immunity's genes, 128 one of TP53's fan. A chance number only for the long ones: sparks run along them)
      const { ends, n, T, L, O3, O2, G } = set('t'), count = n.length; let np = 0; for (let i = 0; i < count; i++) np += n[i]; const o = out.t = room(np), mixed = (c, u) => [0, 1, 2].map(j => warm[j] * 0.14 + Math.pow(c[j], 1.25) * 1.0), tones = lin.map(c => mixed(c, 1)), pale = mixed(warm, 1), of = i => (com[i] < 255 ? tones[com[i] % lin.length] : pale); let k = 0, g = 0, shown = 0; const dirs = [];
      for (let i = 0; i < count; i++) { if ((i & 127) === 0) yield; const x = ends[2 * i], y = ends[2 * i + 1], m = n[i]; let free = moved.has(x) || moved.has(y) ? 255 : 0; if (x === M.tp53) { free = 128; if (shown < 14) { const d = [0, 1, 2].map(c => pos[3 * y + c] - pos[3 * x + c] + O3[6 * i + c]), l = Math.hypot(...d), to = Math.abs(-0.418 * d[0] + 0.139 * d[1] + 0.897 * d[2]) / l; if (l * q > 0.24 && to < 0.8 && dirs.every(e => (e[0] * d[0] + e[1] * d[1] + e[2] * d[2]) / l < 0.80)) { dirs.push(d.map(v => v / l)); shown++; out.first.push({ at: XYZ.map(c => q * pos[3 * x + c]), d: XYZ.map(c => q * (pos[3 * y + c] - pos[3 * x + c])), f: XYZ.map(c => q * O3[6 * i + c]), h: XYZ.map(c => q * O3[6 * i + 3 + c]), light: (1 - 0.8 * to) * (0.45 + 0.55 * ((shown * 7) % 5) / 4), col: of(y) }); } } }
        k = put(o, k, x, y, m, O3, 6 * i, O2, 4 * i, 0.00032 + 0.00078 * L[i] / 255, L[i], G, g, T[2 * i], T[2 * i + 1], m > 3 ? 1 + ((Math.imul(i + 1, 2654435761) >>> 8) % 255) : 0, free, of(x), of(y)); g += m + 1; }
    }
    function* marks() {
      const { ends, n, T, L, O3, O2, G } = set('m'), kind = a('mkind'), count = n.length, D = FUTURE_DATA, line = [...D.mods.map(m => m.col), '#36c6e6', '#f23568', '#2fa566', '#ff8a3a'].map(c => FX.lin(c)), GOLD = FX.lin('#ffc65e'), both = new Set(M.both), fam = k => (k < 10 ? 'g' : k === 10 ? 'a' : k < 13 ? 'r' : 'h'), size = { g: 10, a: 0, r: 0, h: 0 }, at = { g: 0, a: 0, r: 0, h: 0 };
      for (let i = 0; i < count; i++) size[fam(kind[i])] += n[i]; for (const f in size) out[f] = room(size[f]); let g = 0;
      for (let i = 0; i < count; i++) { if ((i & 63) === 0) yield; const h = kind[i], f = fam(h), o = out[f], c = (h === 11 || h === 12) && both.has(ends[2 * i + 1]) ? GOLD : line[h], w = h < 10 ? 0.00085 : h === 10 ? 0.0007 : c === GOLD ? 0.0012 : 0.00075, k0 = at[f]; at[f] = put(o, k0, ends[2 * i], ends[2 * i + 1], n[i], O3, 6 * i, O2, 4 * i, w, L[i], G, g, T[2 * i], T[2 * i + 1], 1 + (i * 53) % 255, 0, c, c); o.kk.fill(h, k0, at[f]); g += n[i] + 1; }
      // (from each knot's rim a hair of its colour up to where its name hangs)
      const o = out.g; M.groupAt.forEach((p, h) => { const k = at.g++, b = M.nameAt[h], d = [0, 1, 2].map(c => b[c] - p[c]), l = Math.hypot(...d), s = Math.min(0.7, Math.min(0.12, 0.8 * p[3]) / l), e = 1; for (let c = 0; c < 3; c++) { o.A[4 * k + c] = p[c] + d[c] * s; o.B[4 * k + c] = p[c] + d[c] * e; o.ta[4 * k + c] = o.tb[4 * k + c] = Math.round(127 * d[c] / l); o.col[4 * k + c] = Math.round(255 * Math.sqrt(line[h][c])); } o.A[4 * k + 3] = o.B[4 * k + 3] = 0.0011; o.col[4 * k + 3] = 200; o.ta[4 * k + 3] = 50; o.tb[4 * k + 3] = 110; o.aux[4 * k + 1] = 255; o.kk[k] = 20 + h; for (let c = 0; c < 2; c++) { o.f[4 * k + c] = Math.round(p[2 * c] / q); o.f[4 * k + 2 + c] = Math.round(p[2 * c] / q); } });
    }
    const jobs = [slow(map()), slow(marks()), slow(NETS.beads(out)), slow(NETS.web(out))]; NETS.job = ms => { while (jobs.length) { if (!jobs[0](ms)) return false; jobs.shift(); } NETS.done = out; return true; };
  },
  kit() {
    const D = FUTURE_DATA, N = D.net, P = D.place, I = MODELS.meta('net'), arr = k => MODELS.arr('net', k), lin = c => FX.lin(c), lerp = (a, b, k) => a + (b - a) * k, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), q8 = v => Math.round(255 * clamp(v, 0, 1));
    const size = arr('wide'), wide = i => (i < N.N ? size[i] / 1e6 : 0.0015), many = N.N + P.iei.filter(g => g.i >= N.N).length, pos = i => [P.p[3 * i], P.p[3 * i + 1], P.p[3 * i + 2]];
    return { D, N, P, I, arr, lin, lerp, clamp, q8, wide, many, pos, IC: NETS.immune() };
  },
  immune: () => FUTURE_DATA.loom.right.map(c => { const l = FX.lin(c[3]), g = 0.32 * (l[0] + l[1] + l[2]) + 0.10; return l.map(x => g + (x - g) * 0.62); }),   // (immunity's cluster colours, muted)
  luck: i => ((Math.imul(i + 1, 2654435761) >>> 9) & 0xffff) / 65535,   // (a protein's own chance number: when a gene of immunity leaves)
  // the beads, those that can grow largest first (so the near ones' costly light is asked for only as many as may need it)
  *beads(out) {
    const { N, P, I, arr, lin, lerp, clamp, q8, wide, many, pos } = NETS.kit(), wh = arr('when'), ht = arr('heat'), hot = arr('hot'), com = arr('com'), f0 = arr('flat'), p0 = P.p, big = new Float32Array(many), gap = (a, b) => Math.hypot(...[0, 1, 2].map(k => p0[3 * a + k] - p0[3 * b + k])), g4 = new Uint8Array(4 * many).fill(255), when = new Uint16Array(4 * many), go = new Float32Array(3 * many);
    let s = 5; const RND = () => { s = Math.imul(s, 48271) % 2147483647; return (s & 0xffffff) / 16777216; }, TINT = NETS.tint.map(lin), WARM = lin('#f0c58c'), IVORY = lin('#fff0d2'), AMBER = lin('#f0a040'), run = new Set(I.runners), luck = Float32Array.from({ length: 2 * many }, RND); yield;   // (TP53 keeps the colour it began with)
    const mark = (i, k, t) => { g4[4 * i + 1] = k; when[4 * i + 2] = Math.round(65535 * clamp(t, 0, 1)); };
    for (let i = 0; i < many; i++) { const has = i < N.N, r = big[i] = 1.3 * wide(i); if (has) { g4[4 * i] = N.modOf[i] < 0 ? 255 : N.modOf[i]; g4[4 * i + 3] = hot[i]; when[4 * i] = wh[i]; when[4 * i + 1] = ht[i] === 255 ? 65535 : Math.round(ht[i] / 250 * 65535); if (hot[i] > 115 || run.has(i)) big[i] = 2 * r; } when[4 * i + 3] = Math.round(65535 * NETS.luck(i)); }
    for (const i of I.atpNb) mark(i, 7, 0); for (const i of I.atp) { mark(i, 1, 0); big[i] = 0.014; } for (const i of P.rareNb) mark(i, 3, 0.05 + 0.3 * gap(P.rare, i)); for (const i of P.drugNb) mark(i, 5, 0.45 + 0.25 * gap(P.drug, i)); for (const i of I.both) mark(i, 6, 0.05 + 0.3 * gap(P.rare, i)); mark(P.rare, 2, 0); mark(P.drug, 4, 0.4); for (const i of [P.rare, P.drug, P.cause, ...I.both, ...P.seeds]) big[i] = 0.05;
    for (const g of P.iei) { const p = g.i < N.N ? pos(g.i) : g.p; g4[4 * g.i + 2] = g.c; big[g.i] = Math.max(big[g.i], 0.02); if (g.i >= N.N) { when[4 * g.i] = 65535; when[4 * g.i + 1] = 65535; } go.set([0, 1, 2].map(c => g.p[c] - p[c]), 3 * g.i); }
    yield; const at = Uint16Array.from({ length: many }, (e, i) => i).sort((a, b) => big[b] - big[a]), o = out.b = { iPos: new Float32Array(4 * many), iCol: new Uint8Array(4 * many), g4: new Uint8Array(4 * many), when: new Uint16Array(4 * many), go: new Float32Array(3 * many), fl: new Int16Array(2 * many), big: Float32Array.from(at, i => big[i]) }, lostAt = new Map(P.iei.filter(g => g.i >= N.N).map(g => [g.i, g.p]));
    for (let j = 0; j < many; j++) {
      if ((j & 255) === 0) yield; const i = at[j], has = i < N.N, d = has ? N.deg[i] : 0, t = i === P.tp53 ? AMBER : has && com[i] < 255 ? TINT[com[i] % TINT.length] : WARM, v = 0.5 + 0.5 * luck[2 * i], up = clamp(Math.log(1 + d) / 6, 0, 1), pale = 0.22 * luck[2 * i + 1] + 0.16 * up, p = has ? pos(i) : lostAt.get(i);
      o.iPos.set([...p, wide(i)], 4 * j); for (let c = 0; c < 2; c++) o.fl[2 * j + c] = has ? f0[2 * i + c] : Math.round(p[2 * c] / I.q);
      for (let c = 0; c < 3; c++) { o.iCol[4 * j + c] = q8(Math.sqrt(Math.min(1, v * lerp(t[c], IVORY[c], i === P.tp53 ? 0 : pale)))); o.go[3 * j + c] = go[3 * i + c]; } o.iCol[4 * j + 3] = q8(0.26 + 0.40 * up); for (let c = 0; c < 4; c++) { o.g4[4 * j + c] = g4[4 * i + c]; o.when[4 * j + c] = when[4 * i + c]; }
    }
  },
  // immunity's web: threads whose ends go with the genes. Between two of a cluster (or, faint, of two), and from each gene to a few of its partners in
  // the map, which it draws after it as it leaves
  *web(out) {
    const { N, P, I, q8, pos, IC } = NETS.kit(), L = [], SLATE = FX.lin('#8fa3bd'); yield;
    const luck = NETS.luck, at = g => (g.i < N.N ? pos(g.i) : g.p), go = g => { const p = at(g); return [0, 1, 2].map(c => g.p[c] - p[c]); };
    I.ieiLinks.forEach(([a, b, t]) => { const x = P.iei[a], y = P.iei[b]; L.push({ a: at(x), b: at(y), ga: go(x), gb: go(y), da: luck(x.i), db: luck(y.i), ca: IC[x.c], cb: IC[y.c], w: t === 1 ? 0.0017 : t ? 0.0012 : 0.0006, l: t === 1 ? 1 : t ? 0.6 : 0.14, k: 0, n: t ? 3 : 6 }); }); yield;
    for (const g of P.iei) if (g.i < N.N) { const nb = N.partners(g.i).sort((p, q) => Math.hypot(...[0, 1, 2].map(c => P.p[3 * p + c] - P.p[3 * g.i + c])) - Math.hypot(...[0, 1, 2].map(c => P.p[3 * q + c] - P.p[3 * g.i + c]))), n = Math.min(4, nb.length); for (let j = 0; j < n; j++) { const p = nb[Math.floor(j * nb.length / n)]; L.push({ a: pos(p), b: at(g), ga: [0, 0, 0], gb: go(g), da: 0, db: luck(g.i), ca: SLATE, cb: IC[g.c], w: 0.0006, l: 0.5, k: 1, n: 6 }); } }
    let np = 0; for (const l of L) np += l.n; const o = out.w = { np, A: new Float32Array(4 * np), B: new Float32Array(4 * np), col: new Uint8Array(4 * np), aux: new Uint8Array(4 * np), ga: new Float32Array(3 * np), gb: new Float32Array(3 * np), d: new Float32Array(3 * np) }; let k = 0;
    for (let i = 0; i < L.length; i++) { if ((i & 63) === 0) yield; const l = L[i]; for (let j = 0; j < l.n; j++, k++) { const v = (j + 0.5) / l.n; o.A.set([...l.a, l.w], 4 * k); o.B.set([...l.b, l.w], 4 * k); o.ga.set(l.ga, 3 * k); o.gb.set(l.gb, 3 * k); o.d.set([l.da, l.db, l.k], 3 * k); for (let c = 0; c < 3; c++) o.col[4 * k + c] = q8(Math.sqrt(l.ca[c] + (l.cb[c] - l.ca[c]) * v)); o.col[4 * k + 3] = q8(l.l); o.aux.set([q8(j / l.n), q8((j + 1) / l.n), (i * 53) & 255, 0], 4 * k); } }
  },
  prep(ms) { if (NETS.done) return true; NETS.go = NETS.go || MODELS.away('net/all', function* () { NETS.start(); while (!NETS.job(4)) yield; return NETS.done; })(); const end = performance.now() + Math.min(12, ms || 12); do { const r = NETS.go.next(); if (r.done) { NETS.done = r.value; return true; } } while (performance.now() < end); return false; },
};
SETS.net = function (K) {
  const { THREE, v3, clamp, prog, smooth, lerp } = K, set = K.newSet('net'), D = FUTURE_DATA, N = D.net, P = D.place, J = D.join, I = MODELS.meta('net'), arr = k => MODELS.arr('net', k), root = set.group;
  const size = arr('wide'), wide = i => (i < N.N ? size[i] / 1e6 : 0.0015), pos = i => (i < N.N ? [P.p[3 * i], P.p[3 * i + 1], P.p[3 * i + 2]] : P.iei.find(g => g.i === i).p), lin = c => FX.lin(c), v3s = list => { const a = new Float32Array(3 * list.length); list.forEach((c, i) => a.set(typeof c === 'string' ? lin(c) : c, 3 * i)); return a; }, q8 = v => Math.max(0, Math.min(255, Math.round(255 * v)));
  const MC = D.mods.map(m => m.col), IC = NETS.immune(), ROSE = '#f23568', LEAF = '#2fa566', CYAN = '#36c6e6', many = N.N + P.iei.filter(g => g.i >= N.N).length, HOME = pos(P.tp53);
  // uPart: how much light the map keeps where it steps back (beads, threads) and how far it goes to one cool slate (z)
  const u = { uPath: { value: new Float32Array(10) }, uMC: { value: v3s(MC) }, uIC: { value: v3s(IC) }, uPart: { value: new THREE.Vector4(1, 1, 0, 0) }, uBig: { value: new THREE.Vector2() }, uHome: { value: new THREE.Vector3(...HOME) }, uFrom: { value: new THREE.Vector4() }, uCap: { value: [0, 1, 2].map(() => new THREE.Vector4()) } }; for (const k of ['uGo', 'uFlat', 'uAtp', 'uRare', 'uIei', 'uHeat', 'uCand', 'uMany']) u[k] = { value: 0 }; u.uMany.value = 1;
  // what beads and threads share: how deep a place lies in the map as the eye sees it, the way down to the plane, a gene's flight to its cluster
  const HEAD = `uniform float uGo, uFlat, uAtp, uRare, uIei, uHeat, uCand, uMany; uniform float uPath[10]; uniform vec3 uMC[10], uIC[19], uHome; uniform vec4 uPart, uFrom, uCap[3]; uniform vec2 uBig;
`, FUN = `float deep(vec3 p) { vec3 e = fxEye(); float D = length(e); return clamp((distance(e, p) - max(D - 0.95, 0.22)) / 1.75, 0.0, 1.0); }
vec3 sink(vec3 p, vec2 f, float up) { if (uFlat <= 0.0) return p; float e = clamp(1.4 * uFlat - 0.4 * (0.5 + 0.5 * p.y), 0.0, 1.0); e = e * e * (3.0 - 2.0 * e); return mix(p, vec3(f.x * 1.2, ${J.discY.toFixed(3)} + up, f.y * 1.2), e); }
// (as the map comes or goes, uA: how far a place of it is in. All together, or, uFrom.w, from one place outwards)
float come(vec3 p) { if (uA >= 1.0) return 1.0; float e = uFrom.w > 0.0 ? (uA * 1.9 - 0.36 - 0.80 * min(distance(p, uFrom.xyz) / uFrom.w, 1.0)) / 0.72 : (uA - 0.25) / 0.75; e = clamp(e, 0.0, 1.0); return e * e * (3.0 - 2.0 * e); }
vec3 fall(vec3 p) { float e = smoothstep(0.05, 0.75, uIei); return mix(p, 0.86 * p + vec3(0.09, 0.0, -0.62), e); }   // (while immunity's genes gather the map falls back behind them)
float leave(float d) { float e = clamp((uIei - 0.16 - 0.20 * d) / 0.5, 0.0, 1.0); return e * e * (3.0 - 2.0 * e); }
vec3 ember(float t) { return mix(mix(vec3(0.42, 0.022, 0.012), vec3(1.0, 0.20, 0.03), smoothstep(0.0, 0.5, t)), vec3(1.0, 0.72, 0.30), smoothstep(0.45, 1.0, t)); }
vec3 slate(vec3 c, float k) { return mix(c, dot(c, vec3(0.3, 0.5, 0.2)) * vec3(0.62, 0.84, 1.22) + vec3(0.004, 0.007, 0.012), k); }
`;
  // ---------------------------------------------------------------------------------------------- the beads
  const B = FX.beads(set, many, { adds: true, rough: 0.42, coat: 0.3, wrap: 0.35, glow: 2.6, minPx: 0.75, uniforms: u, head: HEAD, move: `
  float dp = deep(P), born = uGo >= 1.0 || aT.x < 0.00001 ? 1.0 : clamp((uGo - aT.x) / 0.018, 0.0, 1.0), flash = uGo >= 1.0 ? 0.0 : born * exp(-26.0 * (uGo - aT.x)), rest = uPart.x, own = 0.0, fall0 = 1.0; vec3 tone = col;
  if (aT.x < 0.00001 && uBig.y > 0.001) on = 0.0;   // (the first bead is a ball of its own while it is large)
  if (uGo < 1.0) fall0 = mix(1.0 - 0.55 * smoothstep(0.1, 0.8, distance(P, uHome)), 1.0, smoothstep(0.75, 1.0, uGo));   // (while the map grows, what is far from the first bead stays dim, its threads and its soft light with it)
  int g = int(aG.x + 0.5), k = int(aG.y + 0.5), c = int(aG.z + 0.5); bool best = aT.y > 0.81 && aT.y < 0.83;
  if (g < 10) { float a = uPath[g]; tone = mix(tone, uMC[g], a); own = a; r *= 1.0 + 0.25 * a; }
  if (k == 1 || k == 7) { float a = k == 1 ? uAtp : 0.45 * uAtp; tone = mix(tone, vec3(0.05, 0.56, 0.86), a); own = max(own, a); r = mix(r, k == 1 ? clamp(1.35 * r, 0.0056, 0.0088) : max(1.2 * r, 0.003), a); }
  else if (k > 1 && k < 7) { float a = clamp((uRare * 1.25 - aT.z) / 0.16, 0.0, 1.0); a = a * a * (3.0 - 2.0 * a); vec3 h = k == 2 ? vec3(0.95, 0.02, 0.13) : k == 3 ? vec3(0.62, 0.05, 0.14) : k == 4 ? vec3(0.015, 0.50, 0.14) : k == 5 ? vec3(0.03, 0.27, 0.10) : vec3(1.0, 0.56, 0.14); tone = mix(tone, h, a); own = max(own, a * (k == 3 || k == 5 ? 0.75 : 1.0)); r = mix(r, k == 2 ? 0.017 : k == 4 ? 0.015 : k == 6 ? 0.0125 : clamp(1.1 * r, 0.0024, 0.0062), a); }
  if (aT.y < 0.99 && uHeat > 0.0) { float a = clamp((uHeat - aT.y) / 0.05, 0.0, 1.0), w = aG.w / 255.0, keep = smoothstep(0.38, 0.5, w), cool = exp(-13.0 * max(uHeat - aT.y, 0.0)), still = keep * (0.35 + 0.65 * w) * (best ? 1.0 : 1.0 - 0.45 * uCand); tone = mix(tone, best ? mix(ember(0.9), vec3(1.0, 0.045, 0.20), uCand) : ember(mix(0.35 + 0.4 * w, 1.0, cool)), a * max(keep, min(1.0, 1.4 * cool + 0.12))); own = max(own, a * max(still, cool)); r *= 1.0 + (0.5 * keep + 0.5 * cool) * a; if (aT.y < 0.03) r = max(r, 0.0125 * a); if (best) r = mix(r, 0.021, a * uCand); }
  if (c < 19) { float a = smoothstep(0.0, 0.16, uIei - 0.10 * aT.w), e = leave(aT.w); P += aGo * e; tone = mix(tone, uIC[c], a); own = max(own, a); r = mix(r, 0.0078 + 0.95 * r, a); if (aT.x > 0.99999) r *= a; }   // (first its colour where it stands, then the way to its cluster)
  else if (uIei > 0.0) P = fall(P);
  P = sink(P, aF, r); r *= born * (1.0 + 0.8 * (1.0 - born)); r *= 1.0 - 0.25 * uFlat * (1.0 - own);
  float far = mix(dp, 0.35 * dp, own), k1 = mix(1.05, 0.20, far) * (1.0 + 0.35 * own); vec3 calm = slate(tone, max(0.35 * far, uPart.z));
  if (uAR > 0.5) { col = mix(calm * 0.42, tone * 0.62, own); shade *= mix(0.75, 1.0, own); lit *= 0.35; }   // (in a room a bead is a dark drop before the wall)
  else { col = mix(calm, tone, own) * mix(sqrt(rest), 1.0, own) * k1 * fall0 * (1.0 + 0.7 * flash); shade *= mix(rest * mix(1.0, 0.5, far) * fall0, 1.0, own); }
  lit = clamp(mix(lit * (1.0 + 0.8 * uFlat) * fall0, uAR > 0.5 ? 0.12 : 0.34, own) + 0.40 * flash + (k == 2 || k == 4 || k == 6 ? 0.30 * uRare : 0.0) + (best ? 0.45 * uCand : 0.0), 0.0, 1.0);
  float seat = distance(fxSeat(), P); r *= come(P) * smoothstep(0.10, 0.34, seat);   // (as the map comes and goes its beads grow and shrink; so does one the story's own camera passes close by)
  if (uIei > 0.0 && c >= 19) for (int i = 0; i < 3; i++) if (uCap[i].w > 0.0) { vec3 S = fxSeat(), w = uCap[i].xyz - S; float l = length(w), t = dot(P - S, w) / l; r *= 1.0 - uCap[i].w * smoothstep(0.17, 0.08, distance(P - S, w * (t / l)) * l / max(t, 0.1)) * smoothstep(l + 0.75, l + 0.25, t); }   // (clear air round a capsule wherever it is on its way: no bead of the map before it or close behind)
`, last: `r *= 1.0 + (k == 6 ? 9.0 : 3.0) * own; if (uAR > 0.5) vOn *= mix(rest * rest, 1.0, min(1.0, 2.5 * own));` });   // (last: what is lit stands a little nearer, so the dark beads it grew into do not bite pieces out of it; in a room what steps back thins out instead of darkening)
  FX.of(set).gain(1.5, 0.4, 1.35);
  const Z = NETS.done.b; B.at.iPos.set(Z.iPos); B.at.iCol.set(Z.iCol);
  const gap = (a, b) => v3.len(v3.sub(pos(a), pos(b)));
  const TYPE = ['', 'float', 'vec2', 'vec3', 'vec4'], fun = e => { for (const m of [e, ...e.children]) m.material.vertexShader = m.material.vertexShader.replace('void main()', FUN + 'void main()'); }, attr = (e, name, size, a, unit) => { e.geometry.setAttribute(name, new THREE.InstancedBufferAttribute(a, size, !!unit)); for (const m of [e, ...e.children]) m.material.vertexShader = m.material.vertexShader.replace('void main()', `attribute ${TYPE[size]} ${name};\nvoid main()`); };
  // (near: a drop of amber glass. The light that enters it at the upper left gathers again inside its far side; its middle glows, its rim is deep)
  const DROP = `vec3 kv = uKey - V * dot(uKey, V); float e = 1.0 - z, gather = max(dot(m.n, normalize(V * 0.5 - normalize(kv + 1e-4) * 0.87)), 0.0); gather *= gather; gather *= gather * gather; vec3 body = m.col; m.col *= mix(vec3(0.34, 0.31, 0.29), vec3(0.17, 0.12, 0.10), e);
  m.emi = body * ((uAR > 0.5 ? 0.3 : 1.0) * (0.9 * gather * vSh * (0.5 + vCol.a) + vCol.a * (0.10 + 1.15 * z * z * z * z))) + body * body * (0.5 * vCol.a * z);
  vec3 c = fxLight(m, V);`; B.material.fragmentShader = B.material.fragmentShader.replace('vec3 c = fxLight(m, V);', DROP);
  fun(B); attr(B, 'aG', 4, Z.g4); attr(B, 'aT', 4, Z.when, 1); attr(B, 'aGo', 3, Z.go); attr(B, 'aF', 2, Z.fl, 1); root.add(B);
  // (the beads stand in the order of how large each can grow: of the near ones' draw only as many are asked for as can come out over four pixels)
  const _q = new THREE.Quaternion(), _r = new THREE.Quaternion(), _v = new THREE.Vector3(), _w = new THREE.Vector3(), _m = new THREE.Matrix4(), UP = new THREE.Vector3(0, 1, 0);
  { const g = B.geometry, n = new THREE.InstancedBufferGeometry(); n.index = g.index; n.attributes = g.attributes; n.boundingSphere = g.boundingSphere; n.instanceCount = many; B.geometry = n;
    B.onBeforeRender = (rd, sc, cam) => { const e = cam.matrixWorld.elements, M = root.matrixWorld, s = Math.min(1, M.getMaxScaleOnAxis()); _v.set(e[12], e[13], e[14]).applyMatrix4(_m.copy(M).invert()); const px = 2.2 * s * Math.max(0.03, _v.length() - 1.25) / Math.max(1, FX.u.uPx.value * cam.projectionMatrix.elements[5]); let a = 0, b = many; while (a < b) { const h = (a + b) >> 1; if (Z.big[h] > px) a = h + 1; else b = h; } n.instanceCount = Math.max(1, a); }; }
  // ---------------------------------------------------------------------------------------------- the threads
  const uHero = { value: new THREE.Vector2(0, 1) };   // (TP53 at the start: how round it has become, how much light is in it)
  const GROW = `if (cut < s2.y) { float e = clamp((cut - s2.x) / max(s2.y - s2.x, 0.002), 0.0, 1.0); B = mix(A, B, e); Tb = mix(Ta, Tb, e); w2.y = mix(w2.x, w2.y, e); s2.y = mix(s2.x, s2.y, e); if (e <= 0.0) light = 0.0; at = mix(s2.x, s2.y, k); }`;
  // before a light wall light alone cannot be seen: in a room a thread covers what it lies over, half of it, in a darker colour
  const over = m => { const add = Object.getOwnPropertyDescriptor(m, 'blendDst'), was = m.blendDst; m.fragmentShader = m.fragmentShader.replace('vec4(o, uAR * 0.7 * max(o.r, max(o.g, o.b)))', '(uAR > 0.5 ? vec4(o * 0.50, 0.92 * max(o.r, max(o.g, o.b))) : vec4(o, 0.0))'); Object.defineProperty(m, 'blendDst', { configurable: true, enumerable: true, get: () => (FX.u.uAR.value > 0.5 ? THREE.OneMinusSrcAlphaFactor : add && add.get ? add.get() : was), set() {} }); };
  const ROOM = '\n  if (uAR > 0.5) { col = pow(col, vec3(1.1, 1.12, 1.15)); light *= 1.1; }', mesh = (Q, o) => { const e = FX.links(set, Q.np, Object.assign({ uniforms: u, head: HEAD, own: { iA: Q.A, iB: Q.B, iCol: Q.col, iAux: Q.aux } }, o, { move: o.move + ROOM })); fun(e); over(e.material); root.add(e); return e; }, bent = (e, Q) => { attr(e, 'aTa', 4, Q.ta, 1); attr(e, 'aTb', 4, Q.tb, 1); attr(e, 'aF', 4, Q.f, 1); attr(e, 'aT', 2, Q.t, 1); return e; };
  const NEAR = 'pow(clamp(uLine.x * fxWide(fxClip(mix(A, B, k))) / max(w2.x, 1e-6), 0.06, 1.0), 0.8)';   // (near the eye a thread is wide: its light spreads over it)
  const START = fall => `vec3 A0 = A, B0 = B;${fall ? ' A = fall(A); B = fall(B);' : ''} A = sink(A, aF.xy, 0.0015); B = sink(B, aF.zw, 0.0015); Ta = mix(aTa.xyz, normalize(B - A + 1e-6), uFlat); Tb = mix(aTb.xyz, normalize(B - A + 1e-6), uFlat); float dp = deep(mix(A, B, k)), at = mix(s2.x, s2.y, k), glow = max(2.0 * mix(aTa.w, aTb.w, k), 0.02), off = distance(fxEye(), mix(A, B, k)), in0 = come(A), in1 = come(B);
  light *= ${NEAR} * mix(0.35, 1.0, smoothstep(0.12, 0.6, off)) * (max(in0, in1) > 0.0 ? max(mix(in0, in1, k), 0.02) : 0.0); w2 *= mix(0.5, 1.0, uA);
`;
  // (a thread's light never comes to nothing at one end alone: FX.links takes an end without light out of the picture, and the piece would point there)
  // (sparks: now and then a short bright piece runs along a long thread)
  const SPARK = 'if (vX.z > 0.002) { float z = fract(vX.z * 17.31 + uT * 0.065); if (z < 0.09 && fract(vX.z * 53.17) < 0.34) { float h = (vX.y - (z / 0.09 * 1.3 - 0.15)) * 12.0; c *= 1.0 + 3.2 * uPart.y * exp(-h * h); } }';
  const E = bent(mesh(NETS.done.t, { light: 1.0, minPx: 0.8, body: SPARK, move: START(true) + `float fan = iAux.w > 0.4 && iAux.w < 0.7 ? 1.0 : 0.0; w2 *= 1.0 - 0.3 * uRare; light *= glow * mix(1.6, 0.15, sqrt(dp)) * uPart.y * uMany * (uFin > 0.5 ? 1.0 : 1.5) * (1.0 - 0.35 * uFlat) * (1.0 - step(0.9, iAux.w) * smoothstep(0.0, 0.16, uIei)); col = slate(col, max(0.5 * dp, uPart.z));
  if (uGo < 1.0) { float cut = clamp((uGo - aT.x) / max(aT.y - aT.x, 0.002), 0.0, 1.0), calm = smoothstep(0.80, 1.0, uGo);
    ${GROW}
    float front = cut < 1.0 ? 2.6 * exp(-10.0 * (cut - at)) : 1.1 * exp(-24.0 * max(uGo - aT.y, 0.0)), stay = mix(fan > 0.5 ? 2.4 - 1.6 * smoothstep(0.36, 0.7, uGo) : 0.26, 1.0, calm); light *= (stay + front) * mix(1.0 - 0.72 * smoothstep(0.15, 0.85, distance(mix(A0, B0, k), uHome)) * (1.0 - fan), 1.0, calm) * mix(0.25 + 0.75 * smoothstep(0.1, 0.75, off), 1.0, calm); }   // (what has grown cools, so that the light is where the map is growing)
  ` }), NETS.done.t);
  E.geometry.instanceCount = I.headPieces;
  // the first threads, while TP53 stands alone: fourteen of its own, that drift like hairs in water, taper and lose their light within a hand's breadth.
  // With every beat of the light inside it (1.9 s) a gleam runs out along each. As the map grows they come to rest where their threads run, and give way
  const NF = 34, FIRST = NETS.done.first, first = FX.links(set, NF * FIRST.length, { light: 1, minPx: 0.8, order: 61, uniforms: { uHero }, head: 'varying vec2 vRun; uniform vec2 uHero;', move: `
  float idle = 1.0 - smoothstep(0.0, 1.0, uHero.x * 2.0), p = 40.0 * iAux.z; vec2 a2 = aS.xy * aS.xy / (aS.xy + 0.10) * (0.20 * idle);
  A += a2.x * vec3(sin(9.0 * aS.x - 0.62 * uT + p), 0.8 * sin(7.5 * aS.x - 0.54 * uT + 1.7 * p + 2.0), sin(8.0 * aS.x - 0.57 * uT + 2.3 * p + 4.0)); B += a2.y * vec3(sin(9.0 * aS.y - 0.62 * uT + p), 0.8 * sin(7.5 * aS.y - 0.54 * uT + 1.7 * p + 2.0), sin(8.0 * aS.y - 0.57 * uT + 2.3 * p + 4.0));
  float run = mix(aS.x, aS.y, k); w2 = 0.0011 * (0.35 + 1.4 * exp(-14.0 * aS.xy)); vRun = vec2(run, aS.z); light = 1.0; col = mix(vec3(1.0, 0.56, 0.20), col, 0.6 * smoothstep(0.08, 0.42, run));`,
    body: `float q = fract(uT / 1.9 - 0.12 - 0.30 * fract(vX.z * 7.7) - vRun.x / 0.20), run = exp(-6.5 * q) * smoothstep(0.0, 0.04, q); c *= vRun.y * smoothstep(0.44, 0.12, vRun.x) * (1.1 * exp(-15.0 * vRun.x) + 0.07 + 1.5 * run * exp(-3.0 * vRun.x)) * (1.0 - smoothstep(0.35, 0.9, uHero.x)); if (uAR > 0.5) c = vec3(1.0, 0.42, 0.10) * min(1.8 * max(c.r, max(c.g, c.b)), 0.8);` }); over(first.material);   // (in a room: dyed, not lit)
  { const aS = new Float32Array(4 * NF * FIRST.length); let k = 0; FIRST.forEach((c, i) => { const at = s => { const r = 1 - s; return [0, 1, 2].map(j => c.at[j] + c.d[j] * s + 3 * r * r * s * c.f[j] + 3 * r * s * s * c.h[j]); }, len = Math.hypot(...c.d), top = Math.min(1, 0.46 / len); for (let j = 0; j < NF; j++, k++) { const s0 = top * j / NF, s1 = top * (j + 1) / NF; first.at.iA.set([...at(s0), 0.001], 4 * k); first.at.iB.set([...at(s1), 0.001], 4 * k); for (let h = 0; h < 3; h++) first.at.iCol[4 * k + h] = q8(Math.sqrt(c.col[h])); first.at.iCol[4 * k + 3] = 255; first.at.iAux.set([0, 255, (i * 97) & 255, 0], 4 * k); aS.set([s0 * len, s1 * len, c.light, 0], 4 * k); } }); attr(first, 'aS', 4, aS); root.add(first); }
  // the story's own threads: inside the ten groups, round ATP synthase, the gene's and the target's, the signal's
  const MARK = START(true) + `int h = int(aK + 0.5); float on = h < 10 ? uPath[h] : h >= 20 ? uPath[h - 20] * (1.0 - smoothstep(0.0, 0.3, uFlat)) : h == 10 ? uAtp : h < 13 ? step(0.0001, uRare) : step(0.0001, uHeat); light *= on * mix(1.25, 0.5, dp) * (h == 10 ? 0.2 + 0.8 * iCol.a : 1.0) * (h < 10 ? 1.15 * glow : 0.95 * glow) * (1.0 - 0.4 * uFlat);
  if (h > 10 && h < 14) { float go = h == 13 ? uHeat : uRare * 1.25, cut = clamp((go - aT.x) / max(aT.y - aT.x, 0.002), 0.0, 1.0); ${GROW}
    if (h == 13) { float cool = exp(-15.0 * max(go - mix(aT.x, aT.y, at), 0.0)), keep = smoothstep(0.60, 0.72, iCol.a), last = aT.y > 0.819 && aT.y < 0.821 ? 1.0 : 0.0; col = mix(ember(mix(0.2 + 0.35 * iCol.a, 1.0, cool)), vec3(1.0, 0.16, 0.20), last * uCand); light *= mix(0.05 + 0.32 * keep, 1.7, cool) / max(iCol.a, 0.2) * mix(1.0, last > 0.5 ? 1.8 : 0.55, uCand); }
    else light *= 1.0 + 1.5 * (cut < 1.0 ? exp(-10.0 * (cut - at)) : exp(-10.0 * max(go - aT.y, 0.0))); }`;
  const F = {}; for (const f of NETS.FAMILY) { const Q = NETS.done[f], e = F[f] = bent(mesh(Q, { light: 0.95, minPx: 0.85, order: 61, move: MARK }), Q); attr(e, 'aK', 1, Q.kk); e.visible = false; }
  // immunity's web: each thread's ends go where its genes go
  const W = NETS.done.w, web = mesh(W, { light: 2.1, minPx: 1.0, order: 61, move: `
  float ea = leave(aD.x), eb = leave(aD.y), tail = aD.z; vec3 pa = tail > 0.5 ? fall(A) : A + aGa * ea, pb = B + aGb * eb, ax = cross(pb - pa, vec3(0.3, 1.0, 0.25)); float L = distance(pa, pb); ax *= L * 0.36 * (iAux.z - 0.5) / max(length(ax), 1e-5);
  A = mix(pa, pb, s2.x) + ax * 4.0 * s2.x * (1.0 - s2.x); B = mix(pa, pb, s2.y) + ax * 4.0 * s2.y * (1.0 - s2.y); Ta = pb - pa + ax * 4.0 * (1.0 - 2.0 * s2.x); Tb = pb - pa + ax * 4.0 * (1.0 - 2.0 * s2.y);
  float at = mix(s2.x, s2.y, k), dp = deep(mix(A, B, k)); light *= ${NEAR} * mix(1.3, 0.45, dp) * max(come(B), 0.02) * smoothstep(0.0, 0.14, uIei) * (tail > 0.5 ? (0.12 + 0.88 * at * at) * (1.0 - smoothstep(0.52, 0.92, uIei)) : 1.0 - 0.5 * 4.0 * at * (1.0 - at) * smoothstep(0.1, 0.5, L));` });
  attr(web, 'aGa', 3, W.ga); attr(web, 'aGb', 3, W.gb); attr(web, 'aD', 3, W.d); web.visible = false;
  // ---------------------------------------------------------------------------------------------- soft lights, rings, the first bead, the capsules
  const TP = P.tp53, when = arr('when'), com = arr('com'), tintOf = i => NETS.tint[(com[i] < 255 ? com[i] : 0) % NETS.tint.length];
  const spots = [...D.mods.map((m, k) => [P.modAt[k], Math.min(0.2, Math.max(0.1, 2.3 * P.modR[k])), m.col]), [J.atp, 0.10, CYAN], [pos(P.rare), 0.11, ROSE], [pos(P.drug), 0.10, LEAF], [pos(P.cause), 0.10, ROSE], ...P.seeds.map(i => [pos(i), 0.08, '#ff9a4a']), [HOME, 0.13, '#ff9a4a'], [HOME, 0.42, '#c8702c'], ...I.stars.map(i => [pos(i), 0.026 + 0.028 * Math.min(1, N.deg[i] / 450), i === TP ? '#ffb45c' : tintOf(i)]), ...P.ieiAt.map((p, k) => [p, 0.05 + 1.35 * I.ieiRad[k], IC[k]]), ...I.both.map(i => [pos(i), 0.04, '#ffc65e'])], halo = FX.glow(set, spots.length, { light: 1, fall: 22, move: 'light *= smoothstep(0.30, 0.75, distance(fxSeat(), P));' });
  const S0 = 19, S1 = S0 + I.stars.length, S2 = S1 + 19, born = I.stars.map(i => when[i] / 65535), away = I.stars.map(i => 1 - 0.85 * smooth(prog(v3.len(v3.sub(pos(i), HOME)), 0.1, 0.8)));
  spots.forEach(([p, r, c], k) => { halo.at.iPos.set([...p, r], 4 * k); const l = typeof c === 'string' ? lin(c) : c; for (let j = 0; j < 3; j++) halo.at.iCol[4 * k + j] = q8(Math.sqrt(l[j])); }); root.add(halo);
  // (rings: one round the gene the signal ends on, smaller ones round the next in the ranking)
  const RING = [[P.cause, 0.060, '#ff5a7a'], ...I.runners.map((i, k) => [i, 0.030 - 0.0022 * k, '#ffb067'])], ring = FX.glow(set, RING.length, { light: 1, order: 63, body: 'float x = (sqrt(q) - 0.86) / max(fwidth(sqrt(q)) * 0.9, 0.035); c = vC * exp(-x * x);' }); RING.forEach(([i, r, c], k) => { ring.at.iPos.set([...pos(i), r], 4 * k); const l = lin(c); for (let j = 0; j < 3; j++) ring.at.iCol[4 * k + j] = q8(Math.sqrt(l[j])); }); ring.visible = false; root.add(ring);
  // (TP53 itself: its folded shape as wax round a lamp. The light inside sits a little towards the studio's own, so one side stays deep; what it has to go
  // through takes its blue first, then its green. As the camera draws back it closes into the round bead it is in the map: uHero.x)
  const R1 = wide(TP), R0 = 0.040, HG = MODELS.geo('net', 'p53'), hero = new THREE.Mesh(HG, FX.solid(set, { geo: HG, coat: 0.18, wrap: 0.35, uniforms: { uHero, uHome: u.uHome, uBig: u.uBig }, head: 'uniform vec2 uHero, uBig; uniform vec3 uHome;', move: 'vec3 dir = p / max(length(p), 1e-4); p = mix(p, dir, uHero.x); n = normalize(mix(n, dir, uHero.x));',
    body: `float z = max(dot(m.n, V), 0.0), g = 1.0 - vBake.z, r1 = uHero.x, e = 1.0 - z; vec3 Q = (vP - uHome) / uBig.x, L = Q - vec3(-0.26, 0.24, 0.16); m.sun = mix(0.25 + 0.75 * m.open, 1.0, r1); m.open = mix(m.open * m.open, 0.8, r1);
  float way = length(L), out1 = 0.22 + 0.78 * max(dot(m.n, L / way), 0.0), tau = max(way - 0.45, 0.0) * 2.0 + 1.5 * (1.0 - g) + 1.1 * e * e + 2.6 * smoothstep(0.45, -0.75, dot(normalize(Q), vec3(-0.67, 0.62, 0.41)));
  vec3 inside = vec3(1.0, 0.66, 0.30) * exp(-vec3(0.70, 1.35, 2.7) * tau) * (0.98 * out1 * uHero.y); m.col *= vec3(0.20, 0.17, 0.15); m.rough = 0.42;
  vec3 kv = uKey - V * dot(uKey, V); float gather = max(dot(m.n, normalize(V * 0.5 - normalize(kv + 1e-4) * 0.87)), 0.0); gather *= gather; gather *= gather * gather; vec3 amb = ${`vec3(${lin('#f0a040').map(v => v.toFixed(4)).join(', ')})`};
  m.emi = mix(inside, amb * (0.9 * gather + 0.10 + 0.70 * z * z * z * z) + amb * amb * 0.3 * z, r1); if (uAR > 0.5) m.emi *= 1.0 - 0.82 * r1 * r1;` })); hero.frustumCulled = false; hero.position.set(...HOME); root.add(hero);
  const CG = FX.inst(MODELS.geo('net', 'capsule'), 3), caps = new THREE.Mesh(CG, FX.solid(set, { geo: CG, rough: 0.3, coat: 0.8, thin: 0.35, wrap: 0.2 })); caps.frustumCulled = false; root.add(caps);
  // (each comes in from the front and comes to rest beside its cluster, side on, clear of every gene: models/net.mjs)
  const DOCK = I.dock.map((d, i) => { const at = d.slice(0, 3), ax = d.slice(3, 6), out = d.slice(6, 9); return { at, ax, far: v3.add(at, v3.add(v3.mul(out, 0.75), [0.12 * (i - 1), 0.25, 0.35])) }; }), DC = [4, 1, 17];
  // ---------------------------------------------------------------------------------------------- a protein picked, or a way
  const PN = 2048, PICK = FX.links(set, PN, { light: 1, minPx: 0.95, order: 63 }), ball = FX.beads(set, 512, { rough: 0.25, coat: 0.5, glow: 2.0, minPx: 1.6, last: 'r *= 4.0;' }); PICK.visible = ball.visible = false; root.add(PICK, ball);
  let sel = -1, showing = false; const paths = Array.from({ length: 10 }, (_, k) => 'net_path' + k), BLUE = lin('#7fd3ff'), GOLD = lin('#ffb84a');
  function show(i, path) {
    sel = i; const way = path && path.length > 1, list = way ? path.slice(1).map((b, k) => [path[k], b]) : i >= 0 ? N.partners(i).slice(0, 500).map(j => [i, j]) : []; showing = i >= 0 || way;
    const n = list.length ? Math.max(1, Math.min(way ? 10 : 6, Math.floor(PN / list.length))) : 0, c = way ? GOLD : BLUE, T = PICK.at; let k = 0;
    for (const [a, b] of list) { const p = pos(a), q = pos(b), m = v3.mul(v3.add(p, q), 0.5 * (1 - 0.16 * Math.min(1, v3.len(v3.sub(p, q))))), f = t => [0, 1, 2].map(j => (1 - t) * (1 - t) * p[j] + 2 * t * (1 - t) * m[j] + t * t * q[j]); for (let s = 0; s < n; s++, k++) { T.iA.set([...f(s / n), way ? 0.003 : 0.0012], 4 * k); T.iB.set([...f((s + 1) / n), way ? 0.003 : 0.0012], 4 * k); T.iCol.set([q8(Math.sqrt(c[0])), q8(Math.sqrt(c[1])), q8(Math.sqrt(c[2])), way ? 255 : q8(clamp(9 / Math.sqrt(list.length + 60), 0.28, 0.9) * Math.min(1, 0.3 + 1.4 * s / n))], 4 * k); } }
    PICK.geometry.instanceCount = k; PICK.visible = k > 0; PICK.material.depthTest = !way; PICK.sent();   // (a way shines through the knots it runs through)
    const dots = [...new Set(way ? path : i >= 0 ? [i, ...list.map(l => l[1])] : [])].slice(0, 512); dots.forEach((j, s) => { const main = j === i || way; ball.at.iPos.set([...pos(j), main ? 0.02 : Math.max(0.004, 1.4 * wide(j))], 4 * s); const l = main ? lin('#ffe0a6') : lin('#bfe6ff'); ball.at.iCol.set([q8(Math.sqrt(l[0])), q8(Math.sqrt(l[1])), q8(Math.sqrt(l[2])), main ? 110 : 60], 4 * s); });
    ball.geometry.instanceCount = dots.length; ball.visible = dots.length > 0; ball.sent();
  }
  let pieces = I.headPieces; const detail = k => { const n = pieces = Math.max(2000, Math.min(NETS.done.t.np, Math.round(I.headPieces * k))); E.geometry.instanceCount = n; u.uMany.value = Math.pow(I.headPieces / n, n > I.headPieces ? 1.1 : 0.45); return n; };
  // the leader from the machine's fifteen to the name that stands beside them
  const TAG = v3.add(J.atp, [0.115, 0.075, 0.02]), lead = FX.links(set, 1, { light: 1, minPx: 0.6, order: 63 }); lead.at.iA.set([...v3.add(J.atp, [0.045, 0.026, 0.01]), 0.0006]); lead.at.iB.set([...TAG, 0.0006]); lead.at.iCol.set([95, 190, 215, 230]); lead.at.iAux.set([0, 255, 0, 0]); lead.sent(); lead.visible = false; root.add(lead);
  const anchors = { core: [0, 0, 0], bead: HOME, atp: J.atp, atpTag: TAG, rare: v3.add(J.rare, [0, 0.05, 0]), treat: v3.add(pos(P.drug), [0, 0.05, 0]), seed: pos(P.seeds.reduce((a, b) => (gap(b, P.cause) > gap(a, P.cause) ? b : a))), causal: pos(P.cause), pick: () => (sel >= 0 ? pos(sel) : [0, 0, 0]) };
  I.nameAt.forEach((p, k) => { anchors['mod' + k] = p; }); P.ieiAt.forEach((p, k) => { anchors['iei' + k] = p; });
  let was = -1; const C = halo.at.iCol, light = (k, v) => { C[4 * k + 3] = q8(v); };
  return Object.assign(set, {
    mood: { top: '#0a0c14', low: '#060608', pool: '#181b29', size: 0.9, up: 0.05 },
    params: Object.assign({ net_reveal: 1, net_atp: 0, net_flat: 0, net_rare: 0, net_iei: 0, net_drugs: 0, net_heat: 0, net_cand: 0 }, Object.fromEntries(paths.map(k => [k, 0]))),
    update(S, t) {
      const g = clamp(S.net_reveal, 0, 1), fl = clamp(S.net_flat, 0, 1); let lit = 0; for (let k = 0; k < 10; k++) { const v = clamp(S[paths[k]], 0, 1); u.uPath.value[k] = v; if (v > lit) lit = v; }
      u.uGo.value = g; u.uFlat.value = fl; u.uAtp.value = S.net_atp; u.uRare.value = S.net_rare; u.uIei.value = S.net_iei; u.uHeat.value = S.net_heat; u.uCand.value = S.net_cand; B.material.uniforms.uBead.value.x = FX.u.uAR.value > 0.5 ? 1.15 : 0.75;
      const rare = smooth(prog(S.net_rare, 0, 0.4)), iei = smooth(prog(S.net_iei, 0, 0.45)), heat = smooth(prog(S.net_heat, 0, 0.3)), most = Math.max(S.net_atp, rare, iei, heat, showing ? 1 : 0), one = 1 - smooth(prog(g, 0.03, 0.42)), part = u.uPart.value;
      part.x = (1 - 0.66 * lit) * (1 - Math.max(0.74 * most, 0.82 * S.net_atp)); part.y = (1 - 0.72 * lit) * (1 - Math.max(0.86 * S.net_atp, 0.82 * rare, 0.90 * iei, 0.80 * heat, showing ? 0.78 : 0)); part.z = Math.max(0.80 * lit, 0.60 * S.net_atp, 0.80 * rare, 0.92 * iei, 0.85 * heat, showing ? 0.5 : 0); u.uBig.value.set(lerp(R1, R0, one), one);
      { const f = S.net_rare > 1e-4 ? J.rare : S.net_atp > 1e-4 || (S.atp_shrink > 1e-4 && S.atp_shrink < 1) ? J.atp : null, w = u.uFrom.value; if (f) w.set(f[0], f[1], f[2], 1.35); else w.set(0, 0, 0, 0); }
      hero.visible = first.visible = one > 0.001; if (hero.visible) { hero.scale.setScalar(u.uBig.value.x * 1.004); hero.rotation.y = 0.6 + 0.21 * t; const c = 0.5 + 0.5 * Math.cos(2 * Math.PI * t / 1.9); uHero.value.set(1 - smooth(prog(one, 0.02, 0.45)), 0.86 + 0.30 * c * c * c); }
      F.g.visible = lit > 0.001; F.a.visible = S.net_atp > 0.001; lead.visible = S.net_atp > 0.9 && u.uFlat.value < 0.01; lead.material.uniforms.uLine.value.y = smooth(prog(S.net_atp, 0.9, 1)); F.r.visible = S.net_rare > 0.001; F.h.visible = S.net_heat > 0.001; web.visible = S.net_iei > 0.001;
      E.geometry.instanceCount = g < 0.36 ? Math.min(pieces, I.fanPieces) : Math.round(pieces * (1 - Math.max(0.45 * smooth(prog(S.net_iei, 0.45, 0.9)), 0.35 * smooth(prog(S.net_rare, 0.3, 1)), 0.3 * smooth(prog(S.net_heat, 0.3, 1)), 0.18 * S.net_atp, 0.14 * lit, 0.65 * (1 - smooth(prog(set.uA.value, 0.35, 1))), 0.62 * smooth(prog(smooth(S.crowd_a || 0), 0.02, 0.2)))));   // (first only TP53's own threads; where the map steps back, or comes and goes, its least threads are left out, and as long as the square lies before it)
      const sum = lit + S.net_atp + S.net_rare + S.net_heat + S.net_cand + S.net_iei + one, air = (1 - 0.8 * Math.min(1, most)) * (1 - iei) * (1 - 0.7 * lit) * (1 - smooth(prog(fl, 0, 0.2))) * 0.6; halo.visible = sum + air > 0.001;
      if (halo.visible || was > 0) {
        for (let k = 0; k < 10; k++) light(k, 0.26 * u.uPath.value[k] * (1 - smooth(prog(fl, 0, 0.3)))); light(10, 0.30 * S.net_atp); light(11, 0.24 * smooth(prog(S.net_rare, 0, 0.25))); light(12, 0.18 * smooth(prog(S.net_rare, 0.4, 0.65))); light(13, 0.30 * S.net_cand); for (let k = 0; k < 3; k++) light(14 + k, 0.36 * smooth(prog(S.net_heat, 0, 0.05)) * (1 - 0.45 * S.net_heat) * (1 - smooth(prog(S.net_iei, 0.05, 0.6))));
        const beat = 1 + 0.10 * Math.sin(1.35 * t); light(17, 0.10 * beat * one); light(18, 0.045 * beat * one * smooth(prog(one, 0.2, 1)));
        for (let k = S0; k < S1; k++) light(k, air * (g >= 1 ? 1 : smooth(prog(g, born[k - S0], born[k - S0] + 0.08)) * (0.4 + 0.6 * smooth(prog(g, 0.75, 1))) * lerp(away[k - S0], 1, smooth(prog(g, 0.75, 1))))); for (let k = S1; k < S2; k++) light(k, 0.055 * smooth(prog(S.net_iei, 0.45, 1))); for (let i = 0; i < 3; i++) light(S1 + DC[i], 0.055 * smooth(prog(S.net_iei, 0.45, 1)) + 0.12 * smooth(prog(S.net_drugs, 0.22 * i + 0.4, 0.22 * i + 0.6)));
        for (let k = S2; k < spots.length; k++) light(k, 0.42 * smooth(prog(S.net_rare, 0.55, 0.9))); halo.geometry.attributes.iCol.needsUpdate = true; } was = sum + air;
      ring.visible = S.net_cand > 0.002; if (ring.visible) { const R = ring.at, e = smooth(prog(S.net_cand, 0, 0.8)); for (let k = 0; k < RING.length; k++) { const v = smooth(prog(S.net_cand, 0.09 * k, 0.09 * k + 0.45)); R.iPos[4 * k + 3] = RING[k][1] * (1 + 1.2 * (1 - v)); R.iCol[4 * k + 3] = q8(v * (k ? 0.42 - 0.05 * k : 0.85)); } if (e > 0) ring.sent(); }
      caps.visible = S.net_drugs > 0.002; if (!caps.visible) for (let k = 0; k < 3; k++) u.uCap.value[k].w = 0;
      if (caps.visible) { const p = CG.attributes.iPos, q = CG.attributes.iQuat; for (let k = 0; k < 3; k++) { const d = DOCK[k], e = smooth(prog(S.net_drugs, 0.22 * k, 0.22 * k + 0.56)), a = 1 - e, o = k * 2.1; _w.set(d.ax[0], d.ax[1], d.ax[2]); _q.setFromUnitVectors(UP, _w); _r.setFromAxisAngle(_v.set(0.5, 0.2, 0.84).normalize(), a * 2.6 + 0.07 * Math.sin(0.5 * t + o)); _q.premultiply(_r);
        for (let j = 0; j < 3; j++) p.array[4 * k + j] = d.at[j] + (d.far[j] - d.at[j]) * a * a + (j === 1 ? 0.16 * a * e + 0.004 * Math.sin(0.5 * t + o) : 0); u.uCap.value[k].set(p.array[4 * k], p.array[4 * k + 1], p.array[4 * k + 2], smooth(prog(S.net_drugs, 0.22 * k, 0.22 * k + 0.14))); p.array[4 * k + 3] = I.capsule * smooth(prog(S.net_drugs, 0.22 * k, 0.22 * k + 0.14)); q.array[4 * k] = _q.x; q.array[4 * k + 1] = _q.y; q.array[4 * k + 2] = _q.z; q.array[4 * k + 3] = _q.w; } p.needsUpdate = q.needsUpdate = true; }
    },
    focus(eye, at) { at.lerp(eye, 0.22 * smooth(prog(eye.distanceTo(at), 1.0, 1.9)) - 0.05 * smooth(prog(eye.distanceTo(at), 2.2, 3.2))); },   // (as the camera draws back the page's lens is set nearer than what it looks at, in the near half: a knot there is no smudge on the glass, what lies behind is the softer)
    anchors,
    labels: D.mods.map((m, k) => ({ text: () => [T('mod.' + k), ''], at: 'mod' + k, cls: 'm' + k, alpha: S => smooth(prog(S['net_path' + k], 0.3, 0.9)) * (1 - S.net_flat) })).concat([{ text: () => [sel >= 0 ? N.sym[sel] : '', ''], at: 'pick', cls: 'amb', alpha: () => (sel >= 0 ? 1 : 0) }]),
    cam: { default: [15, 10, 3.35, 0, 0.09, 0], bead: [-25, 8, 0.62, ...pos(P.tp53)], paths: [-10, 8, 3.7, 0, 0, 0], screen: [0, 3, 3.9, 0, 0, 0], atp: [-8, 12, 0.85, ...v3.add(J.atp, [0.02, -0.05, 0])], flat: [8, 30, 3.3, 0, -0.2, 0], rare: [-6, 8, 1.27, 0.02, -0.06, 0.47], iei: [-10, 6, 3.3, 0, 0, 0], iein: [-22, 9, 1.75, 0.12, 0.02, 0.1], heat: [-4, 8, 2.4, -0.1, 0, 0.3], core: [20, 8, 2.2, 0, 0, 0] },
    controls: [{ key: 'view', label: T('ctl.view'), options: [['default', T('net.v.all')], ['atp', T('net.v.atp')], ['rare', T('net.v.rare')], ['heat', T('net.v.heat')], ['flat', T('net.v.flat')]] },
      { key: 'colour', label: T('ctl.colour'), options: [['paths', T('net.c.paths')], ['none', T('net.c.none')], ['iei', T('net.c.iei')]] },
      { key: 'drugs', label: T('ctl.drugs'), options: [['off', T('ctl.off')], ['on', T('ctl.on')]] }],
    explore(c) {
      const o = { net_atp: c.view === 'atp' ? 1 : 0, net_rare: c.view === 'rare' ? 1 : 0, net_heat: c.view === 'heat' ? 1 : 0, net_cand: c.view === 'heat' ? 1 : 0, net_flat: c.view === 'flat' ? 1 : 0, net_iei: c.colour === 'iei' ? 1 : 0, net_drugs: c.drugs === 'on' ? 1 : 0 };
      for (const k of paths) o[k] = c.colour === 'paths' && (c.view === 'default' || c.view === 'flat') ? 1 : 0;
      return o;
    },
    api: () => ({ show, pos, detail, sel: () => sel, pick(rc) {   // the bead nearest a ray (world), within 2 hundredths of it
      set.group.worldToLocal(_w.copy(rc.ray.origin)); _v.copy(rc.ray.direction).transformDirection(_m.copy(set.group.matrixWorld).invert());
      let best = -1, bd = 1e9; const ox = _w.x, oy = _w.y, oz = _w.z, dx = _v.x, dy = _v.y, dz = _v.z, p = P.p;
      for (let i = 0; i < N.N; i++) { const x = p[3 * i] - ox, y = p[3 * i + 1] - oy, z = p[3 * i + 2] - oz, t = x * dx + y * dy + z * dz; if (t < 0.02) continue; const q = Math.sqrt(Math.max(0, x * x + y * y + z * z - t * t)), r = 0.004 + 0.004 * t + 0.0009 * Math.sqrt(N.deg[i]); if (q < r) { const s = t + 8 * q; if (s < bd) { bd = s; best = i; } } }
      return best;
    } }),
  });
};
// (the file, the studio's light and the grain, then the threads unpacked, each a slice a step)
SETS.net.prep = ms => MODELS.prep('net', ms) && NETS.prep(ms);
