// Shared parts of the built stories' engine file e1_head.js: see tools/engine/parts.mjs. Edit a part here, then
// rebuild every story that uses it (node tools/engine/all.mjs); node tools/engine/parts.mjs lists who uses what.
//#part D2R
const D2R = Math.PI / 180;
//#part $
const $ = s => document.querySelector(s);
//#part fmt
const fmt = n => Math.round(n).toLocaleString('en-US');
//#part esc
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
//#part css
const css = name => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

//#part K
// =================================================================== KIT ==
//@@KIT@@
const K = makeKit(THREE);
//#part d_smooth_clamp
const { smooth, clamp } = K;

//#part MATHS
// ============================================================ KIT MATHS ==
// The small maths the sets kept copying into themselves (counted 7 December 2026 over packages/*/src and the studio's
// engine: the kit's seeded random numbers written out again in 16 files, the golden-angle sphere and disc in 18 places
// of 16 files, a sine hash in 5, a colour mix in 7 looks, rampAt in 6 stories' e3_story.js (5 the same line), a seeded
// shuffle in 4), here once, opt-in (//#use MATHS), outside kit.js, which every built story pastes whole. Plain
// JavaScript: no three.js, no page; every function gives the numbers the copies give (tools/engine/test-draw.mjs checks
// them against them), and takes an out array where it makes one, so nothing new is made in a frame. Here in e1_head, not
// e2_scene: the sets are pasted in e1_head (//@@SETS@@), and a set file that makes its tables at load (drawlab's layouts)
// calls it before e2_scene's parts are declared. drawlab takes it (step 10); no other story moves onto it in this step: a
// story takes it when it is next rebuilt for its own reasons.
// MATHS: { GA (the golden angle), rng(seed) (the kit's K.rng, mulberry32), hash(a, b, c) (whole numbers -> [0, 1), no
//   state; of one number the pet story's own), hashSin(a, b, kx, ky) (the sets' fract(sin(a kx + b ky) 43758.5453), kx
//   12.9898 and ky 78.233 by default), shuffle(a, r), sphere(i, n, out) (point i of n evenly over the unit sphere, y
//   from 1 to -1, the golden spiral), spherePts(n, rad, out) (all of them, Float32Array(3n)), disc(i, n, out) (point i
//   of n over the unit disc, the sunflower: r = sqrt((i + 0.5) / n)), ball(i, n, out) (through the unit ball: the
//   sphere's direction at r = cbrt((i + 0.5) / n)), quat(r, out) (a turn at random, every one alike likely: Shoemake's
//   [x, y, z, w]), smooth, smoother (5th order), ease.in, ease.out, ease.inOut (cubic), rampAt(t0, t1, f) (when a
//   smoothed ramp from t0 to t1 reaches f), mix3(a, b, t, out), ramp(stops, t, out) (K.ramp without a new array),
//   hsl(h, s, l, out) (three.js's setHSL without three.js) }
const MATHS = (() => {
  const GA = Math.PI * (3 - Math.sqrt(5));
  const rng = seed => () => {
    seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const hash = (a, b = 0, c = 0) => {
    let h = Math.imul((a | 0) ^ 0x2c1b3c6d, 0x297a2d39);
    if (b || c) h ^= Math.imul((b | 0) + 0x632be5ab, 0x85ebca77) ^ Math.imul((c | 0) + 0x165667b1, 0xc2b2ae35);
    h ^= h >>> 15; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
  const hashSin = (a, b = 0, kx = 12.9898, ky = 78.233) => { const x = Math.sin(a * kx + b * ky) * 43758.5453; return x - Math.floor(x); };
  const shuffle = (a, r) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  const sphere = (i, n, out) => {
    const y = 1 - 2 * (i + 0.5) / n, s = Math.sqrt(Math.max(0, 1 - y * y)), a = i * GA;
    out = out || [0, 0, 0]; out[0] = s * Math.cos(a); out[1] = y; out[2] = s * Math.sin(a);
    return out;
  };
  const spherePts = (n, rad = 1, out) => { out = out || new Float32Array(3 * n); const v = [0, 0, 0]; for (let i = 0; i < n; i++) { sphere(i, n, v); out[3 * i] = v[0] * rad; out[3 * i + 1] = v[1] * rad; out[3 * i + 2] = v[2] * rad; } return out; };
  const disc = (i, n, out) => { const rr = Math.sqrt((i + 0.5) / n), a = i * GA; out = out || [0, 0]; out[0] = rr * Math.cos(a); out[1] = rr * Math.sin(a); return out; };
  const ball = (i, n, out) => { out = sphere(i, n, out); const rr = Math.cbrt((i + 0.5) / n); out[0] *= rr; out[1] *= rr; out[2] *= rr; return out; };
  const quat = (r, out) => {
    const a = r(), b = r() * 2 * Math.PI, c = r() * 2 * Math.PI, s1 = Math.sqrt(1 - a), s2 = Math.sqrt(a);
    out = out || [0, 0, 0, 1]; out[0] = s1 * Math.sin(b); out[1] = s1 * Math.cos(b); out[2] = s2 * Math.sin(c); out[3] = s2 * Math.cos(c);
    return out;
  };
  const smooth = x => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
  const smoother = x => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * x * (x * (6 * x - 15) + 10));
  const ease = {
    in: x => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * x),
    out: x => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - (1 - x) * (1 - x) * (1 - x)),
    inOut: x => (x <= 0 ? 0 : x >= 1 ? 1 : x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2),
  };
  const rampAt = (t0, t1, f) => { let lo = 0, hi = 1; for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (smooth(m) < f) lo = m; else hi = m; } return t0 + (t1 - t0) * lo; };
  const mix3 = (a, b, t, out) => { const o = out || [0, 0, 0]; o[0] = a[0] + (b[0] - a[0]) * t; o[1] = a[1] + (b[1] - a[1]) * t; o[2] = a[2] + (b[2] - a[2]) * t; return o; };
  const ramp = (stops, t, out) => {
    if (t <= stops[0][0]) return mix3(stops[0][1], stops[0][1], 0, out);
    for (let i = 1; i < stops.length; i++) if (t <= stops[i][0]) return mix3(stops[i - 1][1], stops[i][1], (t - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0]), out);
    const l = stops[stops.length - 1][1];
    return mix3(l, l, 0, out);
  };
  // (three.js r128's Color.setHSL: hue wrapped, saturation and lightness clamped to 0..1)
  const hsl = (h, s, l, out) => {
    const o = out || [0, 0, 0], H = ((h % 1) + 1) % 1, S = Math.min(1, Math.max(0, s)), Lc = Math.min(1, Math.max(0, l));
    if (S === 0) { o[0] = o[1] = o[2] = Lc; return o; }
    const hue = (p, q, t) => { if (t < 0) t += 1; if (t > 1) t -= 1; if (t < 1 / 6) return p + (q - p) * 6 * t; if (t < 1 / 2) return q; if (t < 2 / 3) return p + (q - p) * 6 * (2 / 3 - t); return p; };
    const p = Lc <= 0.5 ? Lc * (1 + S) : Lc + S - Lc * S, q = 2 * Lc - p;
    o[0] = hue(q, p, H + 1 / 3); o[1] = hue(q, p, H); o[2] = hue(q, p, H - 1 / 3);
    return o;
  };
  return { GA, rng, hash, hashSin, shuffle, sphere, spherePts, disc, ball, quat, smooth, smoother, ease, rampAt, mix3, ramp, hsl };
})();
//#part SLICE
// ========================================================== BUILD SLICES ==
// A large set built across frames within the build budget (BUILD, buildTurn), the way the sets wrote it by hand (ovary's
// organ and section, pet's organs, micro's hier, nmd's heart: a step(ms) of work, idle(dt, ms) for the hidden set's turn,
// finish() at once for screenshots and tests, early(ms) for a load step, a slice in update while it is on show), once.
// Opt-in (//#use SLICE); here in e1_head, not in e2_scene, because a set's tables are made where the sets are pasted
// (e1_head's //@@SETS@@): a set file that slices its data at load (drawlab's BALLS_LAB) runs before e2_scene's parts are
// declared. Seeking stays exact as long as the work depends on nothing but its inputs (never the story's time): a slice
// only decides when a piece is ready, and the set draws its stand-in (or nothing) until it is; finish() gives the same
// buffers as any number of slices (tools/engine/test-draw.mjs checks it). Reads K (its showMs) only with typeof.
// SLICE.job(pieces, o) -> job; pieces (one or a list, done in order): a function f(ms) -> true once it is done (it is
//   given the milliseconds left, Infinity for finish), a generator object (next() until done; the piece { gen, done(v) }
//   hands its value on), or items { n, each(i), every } (each(0) to each(n - 1), the clock read every `every` items, 256
//   by default); o: { idleMs (a hidden set's slice when buildTurn gives none: 3), showMs (on show: 4, as K.showMs
//   trims it in a headset), done() (once, when the last piece is) }
// job: { step(ms) (work until ms have passed; true once all is done), idle(dt, ms) (buildTurn's: ms this frame, 0 only
//   the answer; true while there is more), show(dt) (a set's update while it is on show and not built: a slice of
//   K.showMs(dt, showMs)), finish() (all now), early(ms) (a load step's: as step), done(), progress() (0..1: pieces done,
//   and the items of the one under way), late() { n, worst } (calls that overran their milliseconds by half again: a piece
//   that does not slice itself, worst in ms; SLICE.warn = true logs the first of a job), hook(set) (the set's idle and
//   finish are the job's; returns the set) }. o.name names the job in that line. A function piece is given the time left
//   and must keep to it itself; a generator piece runs one next() at least; an items piece reads the clock every `every`
//   items: what one call of a piece does is what a slice can overrun by.
const SLICE = (() => {
  const now = () => performance.now();
  function piece(p) {
    if (typeof p === 'function') return { run: until => p(until === Infinity ? Infinity : Math.max(0, until - now())), part: () => 0 };
    if (p && typeof p.next === 'function') p = { gen: p };
    if (p && p.gen) {
      const g = p.gen;
      return { run(until) { for (;;) { const r = g.next(); if (r.done) { if (p.done) p.done(r.value); return true; } if (now() > until) return false; } }, part: () => 0 };
    }
    if (p && typeof p.each === 'function') {
      const n = Math.max(0, p.n | 0), every = Math.max(1, (p.every | 0) || 256);
      let i = 0;
      return { run(until) { while (i < n) { p.each(i++); if (i % every === 0 && now() > until) return i >= n; } return true; }, part: () => (n ? i / n : 1) };
    }
    throw new Error('SLICE: a piece is a function, a generator or { n, each }');
  }
  function job(pieces, o) {
    o = o || {};
    const P = [].concat(pieces).map(piece);
    let k = 0, fin = !P.length, told = false;
    const tell = () => { if (fin && !told) { told = true; if (o.done) o.done(); } return fin; };
    // (a call that ran past its milliseconds by half again, and a millisecond, is counted: a piece that does not slice
    // itself shows there; SLICE.warn true says so on the console, once a job)
    const late = { n: 0, worst: 0, told: false };
    const over = (t1, ms) => {
      const d = now() - t1;
      if (ms === Infinity || d <= 1.5 * ms + 1) return;
      late.n++; if (d > late.worst) late.worst = d;
      if (SLICE.warn && !late.told) { late.told = true; console.warn(`SLICE: a step of ${ms.toFixed(1)} ms took ${d.toFixed(1)} ms (piece ${k + 1} of ${P.length}${o.name ? ', ' + o.name : ''})`); }
    };
    function step(ms) {
      if (fin) return tell();
      ms = ms === Infinity ? Infinity : Math.max(0, ms || 0);
      const t1 = now(), until = ms === Infinity ? Infinity : t1 + ms;
      while (k < P.length) { if (!P[k].run(until)) { over(t1, ms); return false; } k++; if (k < P.length && now() > until) { over(t1, ms); return false; } }
      over(t1, ms);
      fin = true;
      return tell();
    }
    const J = {
      step, early: ms => step(ms), finish: () => step(Infinity), done: () => fin,
      idle(dt, ms) { if (ms === undefined) ms = o.idleMs === undefined ? 3 : o.idleMs; if (ms > 0) step(ms); return !fin; },
      show(dt) { if (fin) return true; const ms = o.showMs === undefined ? 4 : o.showMs; return step(typeof K !== 'undefined' && K && K.showMs ? K.showMs(dt, ms) : ms); },
      progress: () => (P.length ? Math.min(1, (k + (k < P.length ? P[k].part() : 0)) / P.length) : 1),
      late: () => ({ n: late.n, worst: late.worst }),
      hook(set) { set.idle = (dt, ms) => J.idle(dt, ms); set.finish = () => { J.finish(); }; return set; },
    };
    return J;
  }
  const SLICE = { job, warn: false };
  return SLICE;
})();
//#part NETG
// =========================================================== GRAPH MATHS ==
// A network's graph maths (tools/nets/SPEC.md, "NETG"): its adjacency as CSR, the search from a node, the shortest paths,
// the parts that hang together and what stays joined as nodes are taken out. A part of its own since 7 December 2026 (the
// airports pilot's fix round), so a story that needs only these takes about 7 KB of program, not NETK's 53 (tables, packs,
// picture pages, the pick grid): NETK is built on it and hands each of these on under the same name (NETK.csr is NETG.csr
// ...), so whatever takes NETK takes NETG before it (//#use NETG NETK; a story's build refuses NETK without NETG before it,
// tools/engine/story.mjs). Plain JavaScript with no three.js and no page, as NETK; nothing here runs until called.
const NETG = (() => {
  // no node (a slot, a pick or a part that is none): NETK's NONE too
  const NONE = 0xffffffff;
  // ---- the graph: adjacency as CSR (ro: each node's first entry, n + 1 of them; rn: the neighbour, re: the link), each
  // node's row in link order; in a pack links come strongest first, so every row does too (sorted: true)
  function csr(n, e, m) {
    const ro = new Uint32Array(n + 1);
    for (let k = 0; k < m; k++) { const a = e[2 * k], b = e[2 * k + 1]; ro[a + 1]++; if (b !== a) ro[b + 1]++; }
    for (let i = 0; i < n; i++) ro[i + 1] += ro[i];
    const rn = new Uint32Array(ro[n]), re = new Uint32Array(ro[n]), fill = ro.slice(0, n);
    for (let k = 0; k < m; k++) {
      const a = e[2 * k], b = e[2 * k + 1];
      rn[fill[a]] = b; re[fill[a]++] = k;
      if (b !== a) { rn[fill[b]] = a; re[fill[b]++] = k; }
    }
    return { n, m, ro, rn, re };
  }
  const degree = (G, i) => G.ro[i + 1] - G.ro[i];
  // hops from s to every node (-1: not reached), at most o.max hops; o.par: an Int32Array(n) filled with each node's parent;
  // o.skip: nodes taken out (skip[i] truthy: never entered, and an s taken out reaches nothing; the airports story's
  // closed airports)
  function bfs(G, s, o) { return reach(G, s, o).dist; }
  // the same search, with the nodes in the order it reached them: { dist, order (a Uint32Array of n, its first n s and
  // then the rest by hops, each hop's in the order met), n (how many were reached) }
  function reach(G, s, o) {
    const n = G.n, d = new Int32Array(n).fill(-1), q = new Uint32Array(n), max = o && o.max >= 0 ? o.max : Infinity, par = o && o.par, skip = o && o.skip;
    if (par) par.fill(-1);
    let h = 0, t = 0;
    if (!(skip && skip[s])) { d[s] = 0; q[t++] = s; }
    while (h < t) {
      const u = q[h++];
      if (d[u] >= max) continue;
      for (let k = G.ro[u], e = G.ro[u + 1]; k < e; k++) { const v = G.rn[k]; if (d[v] < 0 && !(skip && skip[v])) { d[v] = d[u] + 1; if (par) par[v] = u; q[t++] = v; } }
    }
    return { dist: d, order: q, n: t };
  }
  // a shortest path (fewest links) from a to b: its nodes, a first; [] when none
  function path(G, a, b) {
    const par = new Int32Array(G.n), d = bfs(G, a, { par });
    if (d[b] < 0) return [];
    const out = [];
    for (let v = b; v !== -1; v = par[v]) out.push(v);
    return out.reverse();
  }
  // a shortest path from a to b that, among the equally short, goes through the heaviest nodes (o.weight(i), summed over
  // the nodes between a and b; of two as heavy, the neighbour met first in a node's row), and how many shortest paths
  // there are: { path (its nodes, a first), count } or null when b is not reached; o.skip as bfs's. (The airports story's
  // bestPath, weight Math.log(degree): of the equally short, the one through the big hubs people know)
  function best(G, a, b, o) {
    const { dist, order, n } = reach(G, a, o), w = o && o.weight;
    if (dist[b] < 0) return null;
    const score = new Float64Array(G.n).fill(-Infinity), prev = new Int32Array(G.n).fill(-1), sigma = new Float64Array(G.n);
    score[a] = 0; sigma[a] = 1;
    for (let q = 1; q < n; q++) {
      const v = order[q], dv = dist[v];
      if (dv > dist[b]) break;
      let top = -Infinity, bp = -1;
      for (let k = G.ro[v], e = G.ro[v + 1]; k < e; k++) {
        const u = G.rn[k];
        if (dist[u] !== dv - 1) continue;
        sigma[v] += sigma[u];
        const sc = score[u] + (u === a || !w ? 0 : w(u));
        if (sc > top) { top = sc; bp = u; }
      }
      score[v] = top; prev[v] = bp;
    }
    const path = [b];
    while (path[path.length - 1] !== a) path.push(prev[path[path.length - 1]]);
    return { path: path.reverse(), count: sigma[b] };
  }
  // connected components: { of (each node's component, numbered as first met; NONE for a node o.skip takes out), sizes,
  // count }
  function components(G, o) {
    const n = G.n, of = new Uint32Array(n).fill(NONE), q = new Uint32Array(n), sizes = [], skip = o && o.skip;
    for (let s = 0; s < n; s++) {
      if (of[s] !== NONE || (skip && skip[s])) continue;
      const c = sizes.length; let h = 0, t = 0;
      of[s] = c; q[t++] = s;
      while (h < t) { const u = q[h++]; for (let k = G.ro[u], e = G.ro[u + 1]; k < e; k++) { const v = G.rn[k]; if (of[v] === NONE && !(skip && skip[v])) { of[v] = c; q[t++] = v; } } }
      sizes.push(t);
    }
    return { of, sizes, count: sizes.length };
  }
  // what stays joined once the nodes skip names are taken out (skip[i] truthy; none: skip null), all n nodes still counted:
  // { pairs (the share of the n (n - 1) ordered pairs of nodes some path still joins), lcc (the largest part's share of the
  // n nodes), lost (the links with an end taken out, each once: a graph csr() made holds a link in both its ends' rows and a
  // loop once in its own, so a link between two nodes taken out is counted from its lower end), parts (how many parts are
  // left) }. (The airports story's robustness: its connectivity, asked 186 times when its Closures tab first shows. So a
  // search of its own over bytes, not components(): in headless Chromium those 186 calls take about 29 ms the first time
  // and 23 ms warm, against 34 to 41 and 27 ms for the story's own union of parts and 32 to 70 and 27 ms through
  // components(), each the first time in a fresh page)
  function joined(G, skip) {
    const n = G.n, ro = G.ro, rn = G.rn, out = skip || new Uint8Array(n), met = new Uint8Array(n), q = new Int32Array(n);
    let pairs = 0, big = 0, lost = 0, parts = 0;
    for (let s = 0; s < n; s++) {
      if (met[s] || out[s]) continue;
      let h = 0, t = 0;
      met[s] = 1; q[t++] = s;
      while (h < t) { const u = q[h++]; for (let k = ro[u], e = ro[u + 1]; k < e; k++) { const v = rn[k]; if (!met[v] && !out[v]) { met[v] = 1; q[t++] = v; } } }
      parts++; pairs += t * (t - 1); if (t > big) big = t;
    }
    if (skip) for (let u = 0; u < n; u++) if (skip[u]) for (let k = ro[u], e = ro[u + 1]; k < e; k++) { const v = rn[k]; if (!skip[v] || v >= u) lost++; }
    return { pairs: pairs / (n * (n - 1)), lcc: big / n, lost, parts };
  }
  return { NONE, csr, degree, bfs, reach, path, best, components, joined };
})();
//#part NETK
// ============================================================== NETWORKS ==
// Networks (tools/nets/SPEC.md; the owner, 6 December 2026: the studio's Data network first, stories later): wwiznet's
// tables read and written, one binary pack that loads without parsing, the graph maths (NETG's, the part before this one,
// handed on: take //#use NETG NETK), the storage limits and the pick grid. Plain JavaScript with no three.js and no page,
// so the Node tools (tools/nets/) run this very text. NETD (e2_scene.js) draws a pack; DRAW (e2_scene.js) is what may be
// drawn. Nothing here runs until called.
const NETK = (() => {
  // the graph maths: NETG's (the part before this one), under the same names
  const { NONE, csr, degree, bfs, reach, path, best, components, joined } = NETG;
  // what may be stored, the owner's starting limits (6 December 2026; guesses until the bench measures them): a scene's data
  // networks, nodes and links each, and wwiznet's named layouts. Advice only: no call refuses a count; tables() and pack()
  // take o.limits to override any of them and say in their warn list what is over. (Links drawn are DRAW's.) kinds: the
  // links' kinds a pack names (step 17: a switch each in the studio; past it the commonest keep their names, the rest one)
  const LIMITS = { nets: 4, nodes: 100000, links: 1000000, layouts: 8, kinds: 32 };
  const lim = o => Object.assign({}, LIMITS, (o && o.limits) || {});

  // ---- wwiznet's tables (its data-folder guide, v0.14.0: nodes.tsv with id first, edges.tsv with source and target, a
  // column's suffix its kind). Each column is kept whole: 'f' (Float32Array, NaN for an empty cell) for the layouts'
  // coordinates (a cell that is no number read as empty, and counted) and for the _n, _norm and weight columns whose every
  // cell is a number or a missing value (NA, n/a, NaN, null, inf: read as empty, and counted, so one NA does not turn a
  // column of strengths into text); else 's' (the cells' text exactly). A number past a 32-bit float (1e39) is empty too.
  const NUM = /^[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?$/, MISS = /^[-+]?(?:nan|na|n\/a|null|inf|infinity)$/i;
  // a layout's coordinate: x, y, z (the default layout) or x_<name> ... with no kind suffix (x_count_n is an attribute)
  const coord = c => { const m = /^([xyz])(?:_(.+))?$/.exec(c); return m && !(m[2] && /_(n|norm|c|a|kv)$/.test(m[2])) ? { ax: 'xyz'.indexOf(m[1]), name: m[2] || 'default' } : null; };
  const numeric = (c, edges) => /_(n|norm)$/.test(c) || (edges && c === 'weight');
  // the shortest decimal that reads back as the same 32-bit float ('' for none): what the writer writes, so a table it
  // wrote reads back and writes again to the same bytes
  function f32(v) {
    if (v !== v) return '';
    const f = Math.fround(v);
    if (f === 0) return Object.is(f, -0) ? '-0' : '0';
    for (let p = 1; p < 10; p++) { const s = +f.toPrecision(p); if (Math.fround(s) === f) return String(s); }
    return String(f);
  }
  // one TSV text -> { head, n, cols: [{ name, k, v, bad }], extra, bad } (blank lines and a BOM skipped, CR LF read as LF;
  // a row short of cells reads them empty; extra counts the rows with cells past the header, bad the coordinates that are
  // no finite number, a column's bad its cells read as empty that were not)
  function tsv(text, edges) {
    const t = String(text || '').replace(/^﻿/, '');
    let i = 0, head = null;
    const rows = [];
    while (i <= t.length) {
      let j = t.indexOf('\n', i); if (j < 0) j = t.length;
      const line = t.charCodeAt(j - 1) === 13 ? t.slice(i, j - 1) : t.slice(i, j);
      i = j + 1;
      if (!line.trim()) continue;
      if (!head) head = line.split('\t').map(c => c.trim()); else rows.push(line);
    }
    head = head || [];
    const n = rows.length, raw = head.map(() => new Array(n));
    let extra = 0, bad = 0;
    for (let r = 0; r < n; r++) {
      const f = rows[r].split('\t');
      if (f.length > head.length) extra++;
      for (let c = 0; c < head.length; c++) raw[c][r] = c < f.length ? f[c] : '';
    }
    const cols = head.map((name, c) => {
      const v = raw[c], xyz = !edges && coord(name);
      if (xyz || (numeric(name, edges) && v.every(s => { s = s.trim(); return !s || NUM.test(s) || MISS.test(s); }))) {
        const a = new Float32Array(n);
        let b = 0;
        for (let r = 0; r < n; r++) { const s = v[r].trim(); a[r] = s && NUM.test(s) ? +s : NaN; if (!Number.isFinite(a[r])) { a[r] = NaN; if (s) b++; } }
        if (xyz) bad += b;
        return { name, k: 'f', v: a, bad: b };
      }
      return { name, k: 's', v, bad: 0 };
    });
    return { head, n, cols, extra, bad };
  }
  const col = (tb, name) => tb.cols.find(c => c.name === name) || null;
  // a wwiznet folder's files -> its tables: files = { nodes, edges (texts), config (text or object), description (text) }.
  // -> { nodes, edges (each { head, n, cols }), ea, eb (each edge's two node indices), config (version 1 only, else null),
  //      description, skipped (links naming an id the nodes lack: left out), dup (rows repeating an id: left out), warn }
  function tables(files, o) {
    const L = lim(o), warn = [], nodes = tsv(files.nodes, false), edges = tsv(files.edges, true);
    const idc = nodes.cols[0];
    if (!idc || (idc.name !== 'id' && idc.name !== '_id')) throw new Error('nodes.tsv: its first column is not id');
    const at = new Map(), keep = [];
    for (let r = 0; r < nodes.n; r++) { const id = String(idc.v[r]).trim(); if (!at.has(id)) { at.set(id, keep.length); keep.push(r); } }
    const dup = nodes.n - keep.length;
    if (dup) { cut(nodes, keep); warn.push(`${dup} node rows repeat an id: the first kept`); }
    const sc = col(edges, 'source'), tc = col(edges, 'target');
    if (!sc || !tc) throw new Error('edges.tsv: no source and target columns');
    const ea = [], eb = [], ek = [];
    for (let r = 0; r < edges.n; r++) {
      const a = at.get(String(sc.v[r]).trim()), b = at.get(String(tc.v[r]).trim());
      if (a === undefined || b === undefined) continue;
      ea.push(a); eb.push(b); ek.push(r);
    }
    const skipped = edges.n - ek.length;
    if (skipped) { cut(edges, ek); warn.push(`${skipped} links name an id the nodes lack: left out`); }
    let config = files.config == null ? null : files.config;
    if (typeof config === 'string') { try { config = JSON.parse(config); } catch (e) { config = null; warn.push('config.json is no JSON: not read'); } }
    if (config && config.version !== 1) { warn.push(`config.json is version ${config.version}: only version 1 is read`); config = null; }
    if (nodes.n > L.nodes) warn.push(`${nodes.n} nodes: over the limit of ${L.nodes}`);
    if (edges.n > L.links) warn.push(`${edges.n} links: over the limit of ${L.links}`);
    if (nodes.extra || edges.extra) warn.push(`${nodes.extra + edges.extra} rows have cells past their header: not read`);
    if (nodes.bad) warn.push(`${nodes.bad} coordinates are no finite number: read as empty`);
    for (const c of nodes.cols.filter(c => !coord(c.name)).concat(edges.cols)) if (c.bad) warn.push(`${c.bad} cells of ${c.name} are no finite number (NA, NaN, inf): read as empty`);
    return { nodes, edges, n: nodes.n, m: edges.n, ea: Uint32Array.from(ea), eb: Uint32Array.from(eb), config,
      description: files.description == null ? null : String(files.description), skipped, dup, warn };
  }
  // a table's rows cut to those listed (in that order)
  function cut(tb, rows) {
    for (const c of tb.cols) c.v = c.k === 'f' ? Float32Array.from(rows, r => c.v[r]) : rows.map(r => c.v[r]);
    tb.n = rows.length;
  }
  // the tables written: { nodes, edges, config, description } (texts; config and description null where the tables have
  // none). Columns in their header's order, numbers as f32() writes them, text cells as read; LF line ends
  function write(T) {
    const one = tb => {
      const out = [tb.head.join('\t')], C = tb.cols.map(c => (c.k === 'f' ? Array.from(c.v, f32) : c.v));
      for (let r = 0; r < tb.n; r++) { let s = ''; for (let c = 0; c < C.length; c++) s += (c ? '\t' : '') + C[c][r]; out.push(s); }
      return out.join('\n') + '\n';
    };
    return { nodes: one(T.nodes), edges: one(T.edges), config: T.config ? JSON.stringify(T.config, null, 2) + '\n' : null, description: T.description };
  }
  // the layouts the node table holds: [{ name, c: [x, y, z columns (z may be null: flat)] }], the default first, then the
  // named ones in the order their x columns come, at most limits.layouts named ones (the rest left out, and said)
  function layouts(T, o) {
    const L = lim(o), by = new Map();
    for (const c of T.nodes.cols) {
      const k = coord(c.name);
      if (!k || c.k !== 'f') continue;
      if (!by.has(k.name)) by.set(k.name, [null, null, null]);
      by.get(k.name)[k.ax] = c;
    }
    const out = [];
    if (by.has('default') && by.get('default')[0] && by.get('default')[1]) out.push({ name: 'default', c: by.get('default') });
    let named = 0, left = 0;
    for (const [name, c] of by) if (name !== 'default' && c[0] && c[1]) { if (named < L.layouts) { out.push({ name, c }); named++; } else left++; }
    return { list: out, left };
  }

  // ---- the links by strength (the graph itself, its searches and its parts are NETG's, above)
  // the links strongest first (weights w, higher stronger; NaN last; ties by index): all of them, a permutation
  function order(w, m) {
    const key = i => (w[i] === w[i] ? w[i] : -Infinity);
    return Uint32Array.from({ length: m }, (_, i) => i).sort((a, b) => key(b) - key(a) || a - b);
  }
  // links kept within a budget, for any story: the k strongest of the links listed (idx, or all m), strongest first, ties
  // by index; found without sorting them all (a threshold picked in linear time, then only the k sorted)
  function keep(w, k, idx, m) {
    const list = idx || Uint32Array.from({ length: m === undefined ? w.length : m }, (_, i) => i), n = list.length;
    const key = i => (w[i] === w[i] ? w[i] : -Infinity), cmp = (a, b) => key(b) - key(a) || a - b;
    if (k >= n) return Uint32Array.from(list).sort(cmp);
    if (k <= 0) return new Uint32Array(0);
    const a = Uint32Array.from(list);
    let lo = 0, hi = n - 1;
    while (lo < hi) {   // (quickselect: a[0..k) the k first by cmp, in no order)
      const p = a[(lo + hi) >> 1];
      let i = lo, j = hi;
      while (i <= j) { while (cmp(a[i], p) < 0) i++; while (cmp(a[j], p) > 0) j--; if (i <= j) { const t = a[i]; a[i++] = a[j]; a[j--] = t; } }
      if (k - 1 <= j) hi = j; else if (k - 1 >= i) lo = i; else break;
    }
    return a.slice(0, k).sort(cmp);
  }
  // the k strongest links of node i (link indices, strongest first; a row holds each of its links once)
  function strongest(G, i, k, w) {
    const row = G.re.subarray(G.ro[i], G.ro[i + 1]);
    return G.sorted ? row.slice(0, Math.max(0, k)) : keep(w, k, row);
  }
  // the k strongest links of the whole graph (in a pack: the first k)
  const top = (G, k, w) => (G.sorted ? Uint32Array.from({ length: Math.min(k, G.m) }, (_, i) => i) : keep(w, k, null, G.m));
  // the selection's links: every link of the nodes listed, each once, the strongest k (of a pack: first k by index); ok(e),
  // when given, keeps only the links it says yes to (step 17: the kinds switched on, the other end not hidden)
  function selLinks(G, nodes, k, w, ok) {
    const seen = new Set();
    for (const i of nodes) for (let x = G.ro[i], e = G.ro[i + 1]; x < e; x++) if (!ok || ok(G.re[x])) seen.add(G.re[x]);
    const list = Uint32Array.from(seen);
    return G.sorted ? list.sort().slice(0, k) : keep(w, k, list);
  }

  // ---- thumbnails grouped by where their nodes sit (the picture pages, tools/nets/SPEC.md): the nodes with a picture in
  // the order of a 3D Morton curve through the layout's box, cut into pages of cols x rows cells, and in a page each next
  // node in the next cell of a 2D Morton curve, so the cells near each other hold nodes near each other.
  // pos: one layout (Float32Array, 3 a node); has(i): whether node i has a picture; o: { cols, rows } (128 x 64: 32 px
  // cells in 4,096 x 2,048). -> Uint32Array: each node's slot, page * cols * rows + row * cols + col (NONE: no picture)
  function slots(pos, n, has, o) {
    const cols = (o && o.cols) || 128, rows = (o && o.rows) || 64, per = cols * rows, lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
    const list = [];
    for (let i = 0; i < n; i++) if (has(i)) { list.push(i); for (let a = 0; a < 3; a++) { const v = pos[3 * i + a]; if (v < lo[a]) lo[a] = v; if (v > hi[a]) hi[a] = v; } }
    const spread = x => { x &= 1023; x = (x | (x << 16)) & 0x030000ff; x = (x | (x << 8)) & 0x0300f00f; x = (x | (x << 4)) & 0x030c30c3; return (x | (x << 2)) & 0x09249249; };
    const q = (v, a) => (hi[a] > lo[a] ? Math.min(1023, Math.floor((v - lo[a]) / (hi[a] - lo[a]) * 1024)) : 0);
    // (each node's 30-bit Morton key; the nodes sorted by it, ties in node order: no packed key, so no count limit)
    const mk = Uint32Array.from(list, i => spread(q(pos[3 * i], 0)) | (spread(q(pos[3 * i + 1], 1)) << 1) | (spread(q(pos[3 * i + 2], 2)) << 2));
    const key = Uint32Array.from(list, (_, j) => j).sort((a, b) => mk[a] - mk[b] || a - b);
    // (a 2D Morton curve over a cols x rows page, both powers of two: bit by bit, x first, while each side has room)
    const xb = Math.log2(cols), yb = Math.log2(rows), cell = new Uint32Array(per);
    for (let r = 0; r < per; r++) {
      let x = 0, y = 0, bx = 0, by = 0, b = 0;
      while (bx < xb || by < yb) { if (bx < xb && (by >= yb || bx <= by)) x |= ((r >> b++) & 1) << bx++; if (by < yb && (bx >= xb || by < bx)) y |= ((r >> b++) & 1) << by++; }
      cell[r] = y * cols + x;
    }
    const out = new Uint32Array(n).fill(NONE);
    for (let j = 0; j < key.length; j++) out[list[key[j]]] = Math.floor(j / per) * per + cell[j % per];
    return out;
  }

  // ---- the pack (tools/nets/SPEC.md, "The pack, byte by byte"): 'NETP', its format's version, a 64-bit fingerprint of all
  // that follows it, the header's length, the header (JSON: counts, layouts and their boxes, fields and columns, each
  // array's place), then the arrays, each 8-byte aligned. Every index is 32-bit, so past 100,000 nodes needs no new format.
  const MAGIC = 0x5054454e, VERSION = 2;   // (the newest this reads: 2, links with kinds, step 17; 1 without)
  const SHOW_MAX = 65536, SHOW = ['edgeKindsOff', 'layoutEdgeKinds', 'edgeKindColors', 'nodeKindAttribute', 'hubKinds', 'layoutWithoutHubs', 'nodeLayerAttribute', 'layersOff', 'layerLabels', 'layoutLabels', 'timeAxes', 'colorLegend', 'nodeBalls'];
  const TYPES = { f32: Float32Array, u32: Uint32Array, u8: Uint8Array };
  const hex = x => (x >>> 0).toString(16).padStart(8, '0');
  // the fingerprint: two 32-bit hashes of the bytes taken four at a time (a pack's are a multiple of 8; any 1 to 3 left
  // over are taken as one more word), as 16 hex digits
  // (worked out a part at a time: hashing(u).step(words) takes at most that many 4-byte words, '' while it goes on, then the
  // hash; hash(u) all at once, the same)
  function hashing(u) {
    if (u.byteOffset & 3) u = u.slice();
    const w = new Uint32Array(u.buffer, u.byteOffset, u.length >> 2), tail = u.length & 3;
    let a = 0x811c9dc5 ^ u.length, b = 0x9e3779b9, i = 0, out = '';
    const step = most => {
      if (out) return out;
      let A = a, B = b, k = i;   // (locals in the loop: a closure's own are slower there)
      const end = Math.min(w.length, k + most);
      for (; k < end; k++) { const x = w[k]; A = Math.imul(A ^ x, 0x01000193); B = Math.imul(B ^ x ^ (B >>> 15), 0x5bd1e995); }
      a = A; b = B; i = k;
      if (i < w.length) return '';
      if (tail) { let x = 0; for (let j = 0; j < tail; j++) x |= u[u.length - tail + j] << (8 * j); a = Math.imul(a ^ x, 0x01000193); b = Math.imul(b ^ x ^ (b >>> 15), 0x5bd1e995); }
      a = Math.imul(a ^ (a >>> 16), 0x85ebca6b); a = Math.imul(a ^ (a >>> 13), 0xc2b2ae35); a ^= a >>> 16;
      b = Math.imul(b ^ (b >>> 16), 0x85ebca6b); b = Math.imul(b ^ (b >>> 13), 0xc2b2ae35); b ^= b >>> 16;
      return (out = hex(a) + hex(b));
    };
    return { step };
  }
  function hash(u) { return hashing(u).step(Infinity); }
  // a pack's fingerprint checked a part at a time (the studio's load: a share a frame, so no frame hashes a whole pack of
  // 100,000 nodes, about 25 MB): v = verifier(buf); v.step(words) -> undefined while it goes on, then true (its bytes are
  // its fingerprint's) or false. What is no pack at all is left to load (true at once), which refuses it in words
  function verifier(buf) {
    let u = buf instanceof Uint8Array ? buf : ArrayBuffer.isView(buf) ? new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength) : new Uint8Array(buf);
    if (u.byteOffset % 8) u = u.slice();
    if (u.length < 24) return { step: () => true };
    const dv = new DataView(u.buffer, u.byteOffset, u.byteLength), fp = hex(dv.getUint32(8, true)) + hex(dv.getUint32(12, true)), h = hashing(u.subarray(16));
    return { step: most => { const got = h.step(most); return got ? got === fp : undefined; } };
  }
  const rgb = s => { const m = /^#?([0-9a-f]{6})$/i.exec(String(s).trim()); return m ? parseInt(m[1], 16) : -1; };
  // tables -> the pack's bytes (Uint8Array; the same tables give the same bytes). o: { weight (the links' strength column:
  // 'weight' by default, ones where it is missing), size (the node column for sizes: config's nodeSizeAttribute where it
  // names a number column, else the degree), pics (each node's slot, as slots() gives; by default slots() over the first
  // layout for the nodes with an image; false: none, for a pack whose pages nobody makes, the studio's own), page ({ w, h, px }: 4,096 x 2,048, 32 px cells), seed, limits, big (the 512-pixel
  // pictures' bundles, as bundles() gives them: { px, type, files (each bundle's bytes), at (3 a node: bundle, offset,
  // length; NONE none) }: the index kept in the pack, the bundles beside it, big/big-00.bin ...) }
  function pack(T, o) {
    o = o || {};
    const L = lim(o), n = T.n, warn = T.warn.slice(), nb = T.nodes;
    const pre = T.config && T.config.presets && T.config.lastUsedPreset && T.config.presets[T.config.lastUsedPreset];
    const ly = layouts(T, o);
    if (ly.left) warn.push(`${ly.left} named layouts past the limit of ${L.layouts}: left out`);
    const A = {};
    // positions, every layout one after another (a layout's empty cells: 0, and said)
    const lays = ly.list.length ? ly.list : [{ name: 'default', c: [null, null, null] }];
    if (!ly.list.length) warn.push('no layout (x, y, z): a seeded scatter in a cube (a stand-in, not a layout)');
    const pos = A.pos = new Float32Array(lays.length * n * 3), boxes = [];
    let r = (o.seed >>> 0) || 1;
    const rnd = () => { r ^= r << 13; r ^= r >>> 17; r ^= r << 5; return (r >>> 0) / 4294967296; };
    lays.forEach((l, li) => {
      const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
      let empty = 0;
      for (let i = 0; i < n; i++) for (let a = 0; a < 3; a++) {
        let v = l.c[a] ? l.c[a].v[i] : ly.list.length ? 0 : rnd() * 2 - 1;
        if (!Number.isFinite(v)) { v = 0; empty++; }   // (empty or past a float: 0, so every box and pick grid is finite)
        pos[(li * n + i) * 3 + a] = v; if (v < lo[a]) lo[a] = v; if (v > hi[a]) hi[a] = v;
      }
      if (empty) warn.push(`layout ${l.name}: ${empty} empty coordinates read as 0`);
      boxes.push({ name: l.name, lo: n ? lo : [0, 0, 0], hi: n ? hi : [0, 0, 0] });
    });
    // colours (#rrggbb; the fourth byte 255 where given, 0 where not: the drawing's own colour)
    const cc = col(nb, 'color'), cl = A.col = new Uint8Array(4 * n);
    if (cc) for (let i = 0; i < n; i++) { const c = rgb(cc.v[i]); if (c >= 0) { cl[4 * i] = c >> 16; cl[4 * i + 1] = (c >> 8) & 255; cl[4 * i + 2] = c & 255; cl[4 * i + 3] = 255; } }
    // links, strongest first (a strength column named but missing or not all numbers: said, every link 1)
    const wn = o.weight || 'weight', wc = col(T.edges, wn), wk = wc && wc.k === 'f' ? wc.v : null, m = T.m;
    if (wc && !wk) warn.push(`the links' strength column ${wn} is not all numbers: every link weighs 1`);
    else if (!wc && o.weight) warn.push(`no links' strength column ${wn}: every link weighs 1`);
    const ord = wk ? order(wk, m) : Uint32Array.from({ length: m }, (_, i) => i);
    const e = A.e = new Uint32Array(2 * m), w = A.w = new Float32Array(m);
    let wlo = Infinity, whi = -Infinity;
    for (let k = 0; k < m; k++) { const s = ord[k]; e[2 * k] = T.ea[s]; e[2 * k + 1] = T.eb[s]; const v = wk ? wk[s] : 1; w[k] = v; if (Number.isFinite(v)) { if (v < wlo) wlo = v; if (v > whi) whi = v; } }
    // the links' kinds (step 17): a text column of the edges that config.json's preset names (edgeKindAttribute, or
    // o.kind), each link's kind a code (the array k, u8, in e's order: so a kind's links stay strongest first), their names
    // in the header (kinds), in the order the table first gives them; an empty cell the kind '-'. Past limits.kinds the
    // commonest keep their names and the rest are one kind, 'other' (said). Without one: no k and no kinds (one kind)
    const kn = o.kind || (pre && typeof pre.edgeKindAttribute === 'string' ? pre.edgeKindAttribute : ''), kc = kn ? col(T.edges, kn) : null;
    let kinds = null, kcode = null;
    if (kn && !kc) warn.push(`no links' kind column ${kn}: every link one kind`);
    else if (kc) {
      const cell = s => (kc.k === 'f' ? f32(kc.v[s]) : String(kc.v[s]).trim()) || '-', cnt = new Map();
      for (let s = 0; s < m; s++) { const v = cell(s); cnt.set(v, (cnt.get(v) || 0) + 1); }
      let names = [...cnt.keys()];
      const most = Math.max(2, Math.min(255, L.kinds | 0));
      if (names.length > most) {
        const keep = new Set(names.slice().sort((a, b) => cnt.get(b) - cnt.get(a) || names.indexOf(a) - names.indexOf(b)).slice(0, most - 1));
        warn.push(`${names.length} kinds of link: over the limit of ${most}, the ${names.length - most + 1} least common one kind, other`);
        names = names.filter(x => keep.has(x));
        names.push(names.includes('other') ? 'other kinds' : 'other');
      }
      const code = new Map(names.map((x, i) => [x, i])), rest = names.length - 1;
      kcode = new Uint8Array(m);
      for (let k = 0; k < m; k++) { const c = code.get(cell(ord[k])); kcode[k] = c === undefined ? rest : c; }
      kinds = names;
    }
    const G = csr(n, e, m);
    A.ro = G.ro; A.rn = G.rn; A.re = G.re;
    // sizes 0..1: a number column, linear from its least to its most, or the degree on a log scale
    const want = o.size || (pre && pre.nodeSizeAttribute), sz = want && col(nb, want), sc = sz && sz.k === 'f' ? sz : null;
    if (want && !sz) warn.push(`no size column ${want}: sizes from the degree`);
    else if (sz && !sc) warn.push(`the size column ${want} is not all numbers: sizes from the degree`);
    const size = A.size = new Float32Array(n), val = i => (sc ? sc.v[i] : Math.log1p(degree(G, i)));
    let slo = Infinity, shi = -Infinity;
    for (let i = 0; i < n; i++) { const v = val(i); if (Number.isFinite(v)) { if (v < slo) slo = v; if (v > shi) shi = v; } }
    for (let i = 0; i < n; i++) { const v = val(i); size[i] = !Number.isFinite(v) ? 0 : shi > slo ? (v - slo) / (shi - slo) : 0.5; }
    // pictures: each node's slot on the picture pages
    const page = Object.assign({ w: 4096, h: 2048, px: 32 }, o.page || {}), cols = page.w / page.px, rows = page.h / page.px;
    const ic = col(nb, 'image');
    let pics = null;
    if (o.pics !== false && (o.pics || (ic && ic.v.some(s => String(s).trim())))) {
      A.pic = o.pics ? Uint32Array.from(o.pics) : slots(pos, n, i => !!String(ic.v[i]).trim(), { cols, rows });
      let most = -1; for (let i = 0; i < n; i++) if (A.pic[i] !== NONE && A.pic[i] > most) most = A.pic[i];
      pics = { w: page.w, h: page.h, px: page.px, per: cols * rows, pages: most < 0 ? 0 : Math.floor(most / (cols * rows)) + 1 };
    }
    // the strings, one block: ids, names, image keys, urls, then every other text column, each field n strings
    const special = new Set(['id', '_id', 'name', 'image', 'url', 'color']);
    const fields = ['id', 'name', 'image', 'url'], src = [nb.cols[0], col(nb, 'name'), ic, col(nb, 'url')], cols2 = [];
    for (const c of nb.cols.slice(1)) {
      if (special.has(c.name) || (coord(c.name) && c.k === 'f')) continue;
      if (c.k === 'f') { const key = 'c' + cols2.length; A[key] = Float32Array.from(c.v); cols2.push({ name: c.name, a: key }); }
      else { cols2.push({ name: c.name, f: fields.length }); fields.push(c.name); src.push(c); }
    }
    const enc = new TextEncoder(), so = A.so = new Uint32Array(fields.length * n + 1);
    let txt = new Uint8Array(1 << 16), tl = 0;
    src.forEach((c, f) => {
      for (let i = 0; i < n; i++) {
        const s = c ? String(c.v[i]) : '';
        if (tl + s.length * 3 > txt.length) { const g = new Uint8Array(Math.max(txt.length * 2, tl + s.length * 3)); g.set(txt.subarray(0, tl)); txt = g; }
        tl += enc.encodeInto(s, txt.subarray(tl)).written;
        so[f * n + i + 1] = tl;
      }
    });
    A.txt = txt.slice(0, tl);
    // the 512-pixel pictures' index, when bundles were made (bundles(): tools/nets/SPEC.md, "The bundles"; load checks it)
    let big = null;
    if (o.big) { A.big = Uint32Array.from(o.big.at); big = { px: o.big.px | 0, type: String(o.big.type), files: Array.from(o.big.files, Number) }; }
    if (kcode) A.k = kcode;   // (last, so every other array lies where a pack without kinds has it)
    // the studio's hints (step 17), as config.json's preset gives them: copied as they are (JSON), each checked where it
    // is used (e6zp_dnet.js, dnHints): which link kinds start off (edgeKindsOff) and which a layout draws by itself
    // (layoutEdgeKinds), their colours, the node column whose values are hubs (nodeKindAttribute, hubKinds) and the layout
    // made without them (layoutWithoutHubs), the layer column and the layers that start off (nodeLayerAttribute,
    // layersOff, layerLabels), the layouts' names shown (layoutLabels), the time layout's axes (timeAxes), the column the
    // colours follow (colorLegend) and (V3) its nodes drawn as spheres up to DRAW.netBallsMax nodes (nodeBalls: true)
    let show = null;
    if (pre && typeof pre === 'object') for (const key of SHOW) if (pre[key] !== undefined && pre[key] !== null) { try { const v = JSON.parse(JSON.stringify(pre[key])); if (v !== undefined) (show = show || {})[key] = v; } catch (er) { /* not JSON: left out */ } }
    if (show && JSON.stringify(show).length > SHOW_MAX) { warn.push(`the studio's hints are over ${SHOW_MAX} characters: left out`); show = null; }
    // the header and the bytes
    const kind = a => (a instanceof Float32Array ? 'f32' : a instanceof Uint32Array ? 'u32' : 'u8');
    const at = {}; let off = 0;
    for (const [k, a] of Object.entries(A)) { at[k] = [off, a.length, kind(a)]; off = (off + a.byteLength + 7) & ~7; }
    const ver = kinds ? 2 : 1;   // (version 2: the links carry kinds; a pack without them stays version 1, byte for byte)
    const head = { v: ver, n, m, layouts: boxes, fields, cols: cols2, weight: wk ? wc.name : null, w: wlo <= whi ? [wlo, whi] : null,
      size: sc ? sc.name : 'degree', pics, skipped: T.skipped, dup: T.dup, warn, a: at };
    if (big) head.big = big;
    if (kinds) { head.kinds = kinds; head.kind = kc.name; }
    if (show) head.show = show;
    let js = enc.encode(JSON.stringify(head));
    const J = (js.length + 4 + 7) & ~7;   // (the header padded with spaces so the arrays start 8-byte aligned)
    const pad = new Uint8Array(J - 4).fill(32); pad.set(js); js = pad;
    const out = new Uint8Array(20 + js.length + off), dv = new DataView(out.buffer);
    dv.setUint32(0, MAGIC, true); dv.setUint32(4, ver, true); dv.setUint32(16, js.length, true);
    out.set(js, 20);
    const D = 20 + js.length;
    for (const [k, a] of Object.entries(A)) out.set(new Uint8Array(a.buffer, a.byteOffset, a.byteLength), D + at[k][0]);
    const fp = hash(out.subarray(16));
    dv.setUint32(8, parseInt(fp.slice(0, 8), 16), true); dv.setUint32(12, parseInt(fp.slice(8), 16), true);
    return out;
  }
  // a pack's bytes -> the network: views on them, nothing parsed but the header, nothing copied unless the bytes sit
  // unaligned. { head, fp, n, m, pos (all layouts), col, size, pic, e, w, ro, rn, re, so, txt, sorted, layout(l) (one
  // layout's positions), str(field, i), id(i), name(i), image(i), url(i), num(column, i), find(id) (the index or -1) }.
  // o.verify: check the fingerprint first (reads every byte once; a pack fetched from elsewhere is loaded with it). Always
  // checked, so a damaged or lying pack is refused in words and never sends the graph maths or NETD into a long loop: the
  // header's counts, layouts, fields and pictures; every array's type, place and length as the counts say (and no name a
  // member of the network takes); and, reading each once (a few ms for 100,000 nodes), that every link and neighbour names
  // a node, the adjacency's rows and the strings' starts only rise, and every slot lies on a page.
  const ARRAYS = { pos: 'f32', col: 'u8', e: 'u32', w: 'f32', ro: 'u32', rn: 'u32', re: 'u32', size: 'f32', pic: 'u32', so: 'u32', txt: 'u8', big: 'u32', k: 'u8' };
  const TAKEN = new Set(['head', 'fp', 'n', 'm', 'bytes', 'sorted', 'layouts', 'layout', 'str', 'id', 'name', 'image', 'url', 'num', 'find', 'bigOf', 'kinds', 'codes']);
  // (the bundles' pictures: their types, the most a bundle holds, the most one picture may take)
  const BIG_TYPES = ['image/jpeg', 'image/webp', 'image/png'], BIG_FILE = 256 * 1048576, BIG_ONE = 16 * 1048576;
  function load(buf, o) {
    let u = buf instanceof Uint8Array ? buf : ArrayBuffer.isView(buf) ? new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength) : new Uint8Array(buf);
    if (u.byteOffset % 8) u = u.slice();
    const dv = new DataView(u.buffer, u.byteOffset, u.byteLength);
    if (u.length < 24 || dv.getUint32(0, true) !== MAGIC) throw new Error('not a network pack');
    if (dv.getUint32(4, true) > VERSION) throw new Error('a newer network pack: update the app');
    const fp = hex(dv.getUint32(8, true)) + hex(dv.getUint32(12, true));
    if (o && o.verify && hash(u.subarray(16)) !== fp) throw new Error('a network pack whose fingerprint does not match its bytes');
    const J = dv.getUint32(16, true), D = 20 + J;
    if (D > u.length) throw new Error('a network pack cut short');
    const bad = why => new Error(`a network pack with a damaged header (${why})`), worn = why => new Error(`a network pack with damaged arrays (${why})`);
    let head = null;
    try { head = JSON.parse(new TextDecoder().decode(u.subarray(20, D))); } catch (e) { throw bad('no JSON'); }
    const int = (x, most) => Number.isInteger(x) && x >= 0 && x <= most, box = b => Array.isArray(b) && b.length === 3 && b.every(Number.isFinite);
    if (!head || typeof head !== 'object' || !int(head.n, 2147483647) || !int(head.m, 2147483647)) throw bad('its counts');
    if (D % 8) throw bad('its arrays not 8-byte aligned');
    const n = head.n, m = head.m, F = head.fields, L = head.layouts, pics = head.pics, C = head.cols;
    if (!Array.isArray(L) || !L.length || !L.every(l => l && typeof l.name === 'string' && box(l.lo) && box(l.hi))) throw bad('its layouts');
    if (!Array.isArray(F) || F.length < 4 || !F.every(f => typeof f === 'string')) throw bad('its fields');
    if (pics != null && !(pics && [pics.w, pics.h, pics.px, pics.per, pics.pages].every(x => int(x, 1 << 30)) && pics.px > 0 && pics.w % pics.px === 0 && pics.h % pics.px === 0 && pics.per === (pics.w / pics.px) * (pics.h / pics.px) && pics.pages <= Math.ceil(n / pics.per))) throw bad('its pictures');   // (no more pages than its nodes fill: NETD keeps a count and an object a page)
    if (!head.a || typeof head.a !== 'object' || Array.isArray(head.a)) throw bad('its arrays');
    const BG = head.big;
    if (BG != null && !(BG && int(BG.px, 1 << 16) && BG.px > 0 && BIG_TYPES.includes(BG.type) && Array.isArray(BG.files) && BG.files.length <= 1024 && BG.files.every(x => int(x, BIG_FILE)))) throw bad('its bundles');
    const KN = head.kinds;   // (the links' kinds, version 2: their names, at most 255, each a string, none twice)
    if (KN != null && !(Array.isArray(KN) && KN.length >= 1 && KN.length <= 255 && KN.every(x => typeof x === 'string' && x.length <= 200) && new Set(KN).size === KN.length)) throw bad('its kinds');
    if (KN != null && !(typeof head.kind === 'string' && head.kind.length <= 200)) throw bad('its kinds\' column');
    // (the hints: an object of at most SHOW_MAX characters as JSON, as pack() writes them; each hint is checked where it is
    // used, the studio's dnHints, which trusts none of them further)
    if (head.show != null && (typeof head.show !== 'object' || Array.isArray(head.show) || JSON.stringify(head.show).length > SHOW_MAX)) throw bad('its hints');
    const want = { pos: L.length * n * 3, col: 4 * n, e: 2 * m, w: m, ro: n + 1, size: n, pic: n, so: F.length * n + 1, big: 3 * n, k: m };
    const P = { head, fp, n, m, bytes: u.length, sorted: true, layouts: L.map(l => l.name) };
    for (const [k, v] of Object.entries(head.a)) {
      const [off, len, t] = Array.isArray(v) ? v : [], T = Object.prototype.hasOwnProperty.call(TYPES, t) ? TYPES[t] : null;
      if (!/^[a-z][a-z0-9]*$/i.test(k) || TAKEN.has(k) || !T || !int(off, 2 ** 52) || !int(len, 2 ** 52) || off % T.BYTES_PER_ELEMENT) throw bad(`its array ${k}`);
      if ((ARRAYS[k] && ARRAYS[k] !== t) || (want[k] !== undefined && len !== want[k]) || (/^c\d+$/.test(k) && (t !== 'f32' || len !== n))) throw bad(`its array ${k}: ${t} x ${len}`);
      if (D + off + len * T.BYTES_PER_ELEMENT > u.length) throw new Error('a network pack cut short');
      P[k] = new T(u.buffer, u.byteOffset + D + off, len);
    }
    for (const k of Object.keys(ARRAYS)) if (!!P[k] !== (k === 'pic' ? !!pics : k === 'big' ? !!BG : k === 'k' ? !!KN : true)) throw bad(k === 'pic' ? 'its slots and pictures' : k === 'big' ? 'its bundles\' index' : k === 'k' ? 'its links\' kinds' : `no array ${k}`);   // (pic only with pictures, big only with bundles, k only with kinds)
    if (!Array.isArray(C) || !C.every(c => c && typeof c.name === 'string' && (c.a !== undefined ? /^c\d+$/.test(c.a) && P[c.a] : int(c.f, F.length - 1) && c.f >= 4))) throw bad('its columns');
    // (the arrays read once: every index in range, rows and starts rising; each loop only gathers, the verdict after it)
    const { ro, rn, re, e, so, pic } = P, top = a => { let x = 0; for (let k = 0; k < a.length; k++) if (a[k] > x) x = a[k]; return x; };
    const rising = a => { let ok = 1; for (let k = 1; k < a.length; k++) ok &= a[k] >= a[k - 1] ? 1 : 0; return ok === 1; };
    if (rn.length !== ro[n] || re.length !== ro[n] || ro[0] !== 0 || !rising(ro)) throw worn('ro');
    if ((n && top(rn) >= n) || (m && top(re) >= m)) throw worn('rn, re');
    if (m && top(e) >= n) throw worn('e');
    if (so[0] !== 0 || so[so.length - 1] > P.txt.length || !rising(so)) throw worn('so');
    if (pic) { const most = pics.pages * pics.per; let bad = 0; for (let i = 0; i < n; i++) bad |= pic[i] !== NONE && pic[i] >= most ? 1 : 0; if (bad) throw worn('pic'); }
    // (each node's picture in a bundle: none (NONE, 0, 0), or a bundle the header names, within it, at most BIG_ONE)
    if (P.big) { const g = P.big, fl = BG.files; let bad = 0; for (let i = 0; i < 3 * n; i += 3) { const b = g[i]; bad |= b === NONE ? (g[i + 1] | g[i + 2] ? 1 : 0) : b >= fl.length || !g[i + 2] || g[i + 2] > BIG_ONE || g[i + 1] + g[i + 2] > fl[b] ? 1 : 0; } if (bad) throw worn('big'); }
    if (P.k && m && top(P.k) >= KN.length) throw worn('k');
    // (the links' kinds: their names, one kind where the pack has none (version 1); kindOf(e) a link's)
    P.kinds = KN ? KN.slice() : null;
    const dec = new TextDecoder();
    P.layout = l => P.pos.subarray(l * n * 3, (l + 1) * n * 3);
    P.str = (f, i) => { const k = typeof f === 'number' ? f : F.indexOf(f); return k < 0 ? '' : dec.decode(P.txt.subarray(P.so[k * n + i], P.so[k * n + i + 1])); };
    P.id = i => P.str(0, i); P.name = i => P.str(1, i); P.image = i => P.str(2, i); P.url = i => P.str(3, i);
    P.num = (c, i) => { const d = C.find(x => x.name === c); return d && d.a ? P[d.a][i] : NaN; };
    let ids = null;
    P.find = id => { if (!ids) { ids = new Map(); for (let i = 0; i < n; i++) ids.set(P.id(i), i); } const i = ids.get(String(id)); return i === undefined ? -1 : i; };
    // node i's 512-pixel picture: { b (its bundle), off, len (its bytes there), type }, or null (none, or no bundles)
    P.bigOf = i => (P.big && i >= 0 && i < n && P.big[3 * i] !== NONE ? { b: P.big[3 * i], off: P.big[3 * i + 1], len: P.big[3 * i + 2], type: BG.type } : null);
    // a text field's values as codes (step 17: the hubs' and the layers' columns, read once and kept): { names (each value,
    // in the order the nodes first give it), of (Uint32Array: each node's) }. The field's block is decoded at once (an
    // ASCII block cut by its byte starts, else node by node), so 100,000 nodes take a few ms, not one decode each
    const CODES = new Map();
    P.codes = f => {
      const k = typeof f === 'number' ? f : F.indexOf(f);
      if (k < 0 || k >= F.length) return null;
      if (CODES.has(k)) return CODES.get(k);
      const a = P.so[k * n], b = P.so[k * n + n], blk = P.txt.subarray(a, b), s = dec.decode(blk), ascii = s.length === blk.length;
      const names = [], at = new Map(), of = new Uint32Array(n);
      for (let i = 0; i < n; i++) {
        const v = ascii ? s.slice(P.so[k * n + i] - a, P.so[k * n + i + 1] - a) : P.str(k, i);
        let c = at.get(v);
        if (c === undefined) { c = names.length; names.push(v); at.set(v, c); }
        of[i] = c;
      }
      const out = { names, of };
      CODES.set(k, out);
      return out;
    };
    return P;
  }

  // ---- the picture pages' size by how many nodes have a picture (the owner, 6 December 2026: "30k images enough for now,
  // but can be more points in some cases up to 100k"; docs/plan-2026-12-06.md, row 7): up to 30,000 thumbnails of 64 px,
  // 2,048 on a 4,096 x 2,048 page (15 pages for 30,000: 15 + 5 draws an eye, within DRAW.draws, about 84 MB on the chip
  // with their mips in ETC2), more of 32 px, 8,192 on a 4,096 x 2,048 page (13 for 100,000, 73 MB). Never 4,096 x 4,096:
  // the encoder the app ships (basis/) refuses a page of more than 12,582,912 texels (4,096 x 3,072), and a page that is
  // not a power of two on each side is left out (its mips' odd sizes). pack()'s own default stays 4,096 x 2,048 at 32 px;
  // the tools pass pageFor(count) as its page
  const SHARP = 30000;
  const pageFor = count => (count <= SHARP ? { w: 4096, h: 2048, px: 64 } : { w: 4096, h: 2048, px: 32 });

  // ---- the bundles (tools/nets/SPEC.md, "The bundles"): the 512-pixel pictures, each one picture file's bytes (JPEG, WebP
  // or PNG, all of one type), laid one after another into files of at most o.max bytes (256 MB), in node order. A node's
  // picture is fetched by one byte-range request (its bundle, offset and length: the pack's big array, pack(.., { big })).
  // get(i) -> Uint8Array or null (no picture). Nothing is copied: -> { px, type, files: [{ parts: [Uint8Array], bytes }],
  // at (Uint32Array, 3 a node: bundle, offset, length; NONE, 0, 0 for none), count, bytes }
  function bundles(n, get, o) {
    o = o || {};
    const max = Math.min(BIG_FILE, o.max || BIG_FILE), files = [], at = new Uint32Array(3 * n);
    let cur = null, count = 0, all = 0;
    for (let i = 0; i < n; i++) {
      const u = get(i);
      at[3 * i] = NONE;
      if (!u || !u.length) continue;
      if (u.length > BIG_ONE) throw new Error(`node ${i}'s picture is over ${BIG_ONE >> 20} MB`);
      if (!cur || cur.bytes + u.length > max) files.push(cur = { parts: [], bytes: 0 });
      at[3 * i] = files.length - 1; at[3 * i + 1] = cur.bytes; at[3 * i + 2] = u.length;
      cur.parts.push(u); cur.bytes += u.length; count++; all += u.length;
    }
    return { px: o.px || 512, type: o.type || 'image/jpeg', files, at, count, bytes: all };
  }

  // ---- the pick grid: built once for a layout (at load, and again only when another layout is chosen: never each frame,
  // never while positions ease). A tree of boxes, not cells of one size: each box split at its nodes' median along its
  // longest side down to o.leaf (16) nodes, each holding its nodes' tight bounds, so a crowded core is split as finely as an
  // empty edge (a grid of even cells put a dense cluster's 99,000 nodes in one cell: 10 ms a ray). near(x, y, z, r) the
  // nearest node within r of a point, ray(ox, oy, oz, dx, dy, dz, r) the node whose ball of radius r the ray meets first
  // (d of length 1, t >= 0), each walking the boxes nearest first and leaving any that cannot hold a nearer one. Each ->
  // { i (-1: none), d (distance) or t (where the ray meets its ball) }; ties to the lower index. A query reads nothing
  // new: no garbage. skip (a byte a node, optional: step 17's hidden nodes) leaves out every node whose byte is not 0.
  // nearest(x, y, z, k, r, out, d2, skip): the k nearest nodes within r, nearest first (ties to the lower index), into out
  // (and their squared distances into d2, when given) -> how many (step 17: the nodes near the eye, without a walk of all).
  // gridSteps(pos, n, o) the same grid built a slice a call: step(ms) works about ms milliseconds (a box at least) and gives
  // the grid once it is built, else null (step 17's follow-up: a load's prep builds a large layout's grid over several
  // frames, 48 ms headless for 100,000 nodes in one); grid(pos, n, o) is step(Infinity), the same boxes in the same order
  function grid(pos, n, o) { return gridSteps(pos, n, o).step(Infinity); }
  function gridSteps(pos, n, o) {
    const leaf = Math.max(1, (o && o.leaf) | 0 || 16), most = 2 * Math.ceil(n / Math.max(1, (leaf + 1) >> 1)) + 1;
    let items = null, B = null, kid = null, ia = null, ib = null, kv = null, done = null;
    let count = 0, depth = 0;
    const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity], todo = [];
    // (a box of items[a..b) under a loose box lb (the parent's, cut at the split), taken from todo depth first, the lower
    // half first, so the boxes are numbered as a recursion would (its lower half k + 1, its upper half kid[k]): split at the
    // median along lb's longest side (a quickselect), its halves put back on todo; a leaf's tight bounds from its nodes, a
    // split box's from its halves' once all are built, the last numbered first)
    const box = (a, b, lb, dep, up) => {
      const k = count++, o6 = 6 * k;
      if (up >= 0) kid[up] = k;
      if (dep > depth) depth = dep;
      ia[k] = a; ib[k] = b;
      if (b - a <= leaf) {
        for (let c = 0; c < 3; c++) { B[o6 + c] = Infinity; B[o6 + 3 + c] = -Infinity; }
        for (let q = a; q < b; q++) for (let c = 0; c < 3; c++) { const v = pos[3 * items[q] + c]; if (v < B[o6 + c]) B[o6 + c] = v; if (v > B[o6 + 3 + c]) B[o6 + 3 + c] = v; }
        return;
      }
      const ax = lb[3] - lb[0] >= lb[4] - lb[1] ? (lb[3] - lb[0] >= lb[5] - lb[2] ? 0 : 2) : (lb[4] - lb[1] >= lb[5] - lb[2] ? 1 : 2), mid = (a + b) >> 1;
      for (let q = a; q < b; q++) kv[q] = pos[3 * items[q] + ax];   // (the keys beside the items, moved with them)
      let l0 = a, h0 = b - 1;
      while (l0 < h0) {
        const p = kv[(l0 + h0) >> 1];
        let i = l0, j = h0;
        while (i <= j) { while (kv[i] < p) i++; while (kv[j] > p) j--; if (i <= j) { const t = items[i], v = kv[i]; items[i] = items[j]; kv[i++] = kv[j]; items[j] = t; kv[j--] = v; } }
        if (mid <= j) h0 = j; else if (mid >= i) l0 = i; else break;
      }
      const cut = kv[mid], l1 = lb.slice(), l2 = lb.slice();
      l1[3 + ax] = cut; l2[ax] = cut;
      todo.push([mid, b, l2, dep + 1, k], [a, mid, l1, dep + 1, -1]);
    };
    function step(ms) {
      if (done) return done;
      const t0 = ms === Infinity ? 0 : performance.now();
      let did = false;   // (this call has built a box: the time asked is looked at before each box from then on)
      if (!items) {
        items = new Uint32Array(n); B = new Float32Array(6 * most); kid = new Uint32Array(most); ia = new Uint32Array(most); ib = new Uint32Array(most); kv = new Float32Array(n);
        for (let i = 0; i < n; i++) items[i] = i;
        for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) { const v = pos[3 * i + c]; if (v < lo[c]) lo[c] = v; if (v > hi[c]) hi[c] = v; }
        if (!n) for (let c = 0; c < 3; c++) { lo[c] = 0; hi[c] = 0; }
        if (n) todo.push([0, n, lo.concat(hi), 0, -1]);
        if (ms !== Infinity && n) return null;   // (the arrays and the bounds a call of their own: the first box, a quickselect of every node, the next)
      }
      while (todo.length) {
        if (did && ms !== Infinity && performance.now() - t0 >= ms) return null;
        const t = todo.pop(); box(t[0], t[1], t[2], t[3], t[4]); did = true;
      }
      for (let k = count - 1; k >= 0; k--) { const r = kid[k], o6 = 6 * k; if (r) for (let c = 0; c < 3; c++) { B[o6 + c] = Math.min(B[6 * (k + 1) + c], B[6 * r + c]); B[o6 + 3 + c] = Math.max(B[6 * (k + 1) + 3 + c], B[6 * r + 3 + c]); } }
      kv = null;
      return (done = queries(pos, n, leaf, items, B, kid, ia, ib, count, depth, lo, hi));
    }
    return { step };
  }
  // (a built grid's queries)
  function queries(pos, n, leaf, items, B, kid, ia, ib, count, depth, lo, hi) {
    const big = Math.max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) || 1;
    const stack = new Uint32Array(2 * depth + 8), stT = new Float64Array(2 * depth + 8), res = { i: -1, d: 0, t: 0 };
    // (where a ray enters box k grown by R, from t = 0; Infinity where it misses it)
    let T0 = 0, T1 = 0;
    const slab = (l, h, o, d) => { if (d === 0) { if (o < l || o > h) T1 = -1; return; } let ta = (l - o) / d, tb = (h - o) / d; if (ta > tb) { const t = ta; ta = tb; tb = t; } if (ta > T0) T0 = ta; if (tb < T1) T1 = tb; };
    const enter = (k, ox, oy, oz, dx, dy, dz, R) => { const b = 6 * k; T0 = 0; T1 = Infinity; slab(B[b] - R, B[b + 3] + R, ox, dx); slab(B[b + 1] - R, B[b + 4] + R, oy, dy); slab(B[b + 2] - R, B[b + 5] + R, oz, dz); return T0 <= T1 ? T0 : Infinity; };
    // (a point's squared distance from box k: 0 inside it)
    const gap = (v, l, h) => (v < l ? l - v : v > h ? v - h : 0);
    const away = (k, x, y, z) => { const b = 6 * k, gx = gap(x, B[b], B[b + 3]), gy = gap(y, B[b + 1], B[b + 4]), gz = gap(z, B[b + 2], B[b + 5]); return gx * gx + gy * gy + gz * gz; };
    function near(x, y, z, r, skip) {
      res.i = -1; res.d = Infinity;
      const r2 = r * r;
      let sp = 0;
      if (n && away(0, x, y, z) <= r2) { stack[0] = 0; stT[0] = away(0, x, y, z); sp = 1; }
      while (sp) {
        let k = stack[--sp];
        if (stT[sp] > (res.i < 0 ? r2 : res.d)) continue;
        for (;;) {
          const lim = res.i < 0 ? r2 : res.d, c = kid[k];
          if (!c) {
            for (let q = ia[k], e = ib[k]; q < e; q++) {
              const p = items[q], ddx = pos[3 * p] - x, ddy = pos[3 * p + 1] - y, ddz = pos[3 * p + 2] - z, d2 = ddx * ddx + ddy * ddy + ddz * ddz;
              if (d2 <= r2 && (d2 < res.d || (d2 === res.d && p < res.i)) && !(skip && skip[p])) { res.d = d2; res.i = p; }
            }
            break;
          }
          const da = away(k + 1, x, y, z), db = away(c, x, y, z), nk = da <= db ? k + 1 : c, fk = da <= db ? c : k + 1, nd = Math.min(da, db), fd = Math.max(da, db);
          if (fd <= lim) { stack[sp] = fk; stT[sp++] = fd; }
          if (nd > lim) break;
          k = nk;
        }
      }
      res.d = res.i < 0 ? Infinity : Math.sqrt(res.d);
      return res;
    }
    function ray(ox, oy, oz, dx, dy, dz, r, skip) {
      res.i = -1; res.t = Infinity;
      if (!n) return res;
      // (the boxes grown a hair past r, so rounding never leaves out a ball the ray meets on a box's face)
      const r2 = r * r, R = r + 1e-9 * (r + big + Math.abs(ox) + Math.abs(oy) + Math.abs(oz));
      let sp = 0;
      const t0 = enter(0, ox, oy, oz, dx, dy, dz, R);
      if (t0 < Infinity) { stack[0] = 0; stT[0] = t0; sp = 1; }
      while (sp) {
        let k = stack[--sp];
        if (stT[sp] > res.t) continue;
        for (;;) {
          const c = kid[k];
          if (!c) {
            for (let q = ia[k], e = ib[k]; q < e; q++) {
              const p = items[q], px = pos[3 * p] - ox, py = pos[3 * p + 1] - oy, pz = pos[3 * p + 2] - oz;
              const tp = px * dx + py * dy + pz * dz, d2 = px * px + py * py + pz * pz - tp * tp;
              if (d2 > r2 || (skip && skip[p])) continue;
              const h = Math.sqrt(r2 - d2);
              if (tp + h < 0) continue;   // (its ball wholly behind the ray's start)
              const tt = Math.max(0, tp - h);
              if (tt < res.t || (tt === res.t && p < res.i)) { res.t = tt; res.i = p; }
            }
            break;
          }
          const ta = enter(k + 1, ox, oy, oz, dx, dy, dz, R), tb = enter(c, ox, oy, oz, dx, dy, dz, R);
          const nk = ta <= tb ? k + 1 : c, fk = ta <= tb ? c : k + 1, nt = Math.min(ta, tb), ft = Math.max(ta, tb);
          if (ft < Infinity && ft <= res.t) { stack[sp] = fk; stT[sp++] = ft; }
          if (nt === Infinity || nt > res.t) break;
          k = nk;
        }
      }
      return res;
    }
    // (a max-heap of the k best so far: HD their squared distances, HI the nodes; the root the worst kept. Made once, grown
    // when a larger k is asked)
    let HD = new Float64Array(0), HI = new Int32Array(0), hc = 0;
    const worse = (da, ia2, db, ib2) => da > db || (da === db && ia2 > ib2);
    const hpush = (d, p, k) => {
      if (hc < k) { let c = hc++; while (c > 0) { const q = (c - 1) >> 1; if (!worse(d, p, HD[q], HI[q])) break; HD[c] = HD[q]; HI[c] = HI[q]; c = q; } HD[c] = d; HI[c] = p; return; }
      if (!worse(HD[0], HI[0], d, p)) return;
      let c = 0;
      for (;;) {
        const l = 2 * c + 1, rr = l + 1;
        let b = c, bd = d, bi = p;
        if (l < hc && worse(HD[l], HI[l], bd, bi)) { b = l; bd = HD[l]; bi = HI[l]; }
        if (rr < hc && worse(HD[rr], HI[rr], bd, bi)) b = rr;
        if (b === c) break;
        HD[c] = HD[b]; HI[c] = HI[b]; c = b;
      }
      HD[c] = d; HI[c] = p;
    };
    function nearest(x, y, z, k, r, out, d2, skip) {
      k = Math.max(0, k | 0); hc = 0;
      if (!n || !k) return 0;
      if (HD.length < k) { HD = new Float64Array(k); HI = new Int32Array(k); }
      const r2 = r === undefined || r === Infinity ? Infinity : r * r;
      let sp = 0;
      if (away(0, x, y, z) <= r2) { stack[0] = 0; stT[0] = away(0, x, y, z); sp = 1; }
      while (sp) {
        let kk = stack[--sp];
        if (stT[sp] > (hc < k ? r2 : HD[0])) continue;
        for (;;) {
          const lim = hc < k ? r2 : HD[0], c = kid[kk];
          if (!c) {
            for (let q = ia[kk], e = ib[kk]; q < e; q++) {
              const p = items[q];
              if (skip && skip[p]) continue;
              const ddx = pos[3 * p] - x, ddy = pos[3 * p + 1] - y, ddz = pos[3 * p + 2] - z, dd = ddx * ddx + ddy * ddy + ddz * ddz;
              if (dd <= r2) hpush(dd, p, k);
            }
            break;
          }
          const da = away(kk + 1, x, y, z), db = away(c, x, y, z), nk = da <= db ? kk + 1 : c, fk = da <= db ? c : kk + 1, nd = Math.min(da, db), fd = Math.max(da, db);
          if (fd <= lim) { stack[sp] = fk; stT[sp++] = fd; }
          if (nd > lim) break;
          kk = nk;
        }
      }
      // (the heap taken out worst first, so out is nearest first)
      const got = hc;
      for (let j = got - 1; j >= 0; j--) {
        out[j] = HI[0]; if (d2) d2[j] = HD[0];
        const ld = HD[--hc], li = HI[hc];
        if (!hc) break;
        let c = 0;
        for (;;) {
          const l = 2 * c + 1, rr = l + 1;
          let b = c, bd = ld, bi = li;
          if (l < hc && worse(HD[l], HI[l], bd, bi)) { b = l; bd = HD[l]; bi = HI[l]; }
          if (rr < hc && worse(HD[rr], HI[rr], bd, bi)) b = rr;
          if (b === c) break;
          HD[c] = HD[b]; HI[c] = HI[b]; c = b;
        }
        HD[c] = ld; HI[c] = li;
      }
      return got;
    }
    return { n, lo, hi, leaf, boxes: count, depth, near, ray, nearest, bytes: items.byteLength + B.byteLength + kid.byteLength + ia.byteLength + ib.byteLength };
  }

  return { LIMITS, NONE, f32, tsv, tables, write, layouts, csr, degree, bfs, reach, path, best, components, joined, order, keep, strongest, top,
    selLinks, slots, pack, load, hash, hashing, verifier, grid, gridSteps, bundles, pageFor, SHARP };
})();
//#part NETVS
// ===================================================== NETWORK VIEW STATE ==
// The network viewer's view, the pack's hints, a node card's fields and the viewer's controls as data (V1, 8 December
// 2026; the owner: "if we create a unified network viewer for the stories it should also be used by the network viewer in
// the studio scenes i guess so we do not write that twice?"; tools/engine/SPEC.md, "The network viewer"). Plain JavaScript
// with no three.js and no page, as NETK (tools/nets/test.mjs runs it in Node); nothing here runs until called; DRAW read
// only with typeof (the links' budget). NETV (e2_scene.js) is the live viewer that draws it; the studio's Data network
// (tools/studio/engine/e6zp_dnet.js) its first user, which keeps the view in its record w.<id>; a story keeps it in XDEF
// fields (V3). Moved here from the studio (normDnet's view fields, DN_LK, dnHints, dnShow, dnView, dnName, dnValues, its
// pane rows and its edits), each the same as it was there.
// The view (what is shown: outcomes only, the same on every device): { look ('pictures' | 'discs' | 'glow'), links (at
//   most so many drawn, kept only when set: else DRAW.links), size, color, label (a column of the nodes, kept only when
//   set: else the pack's own; size 'degree': by links, label 'id': its id), lay (a layout's name, kept only when set: else
//   the first), kinds (the link kinds drawn, by name, else as the hints say by layout), layers (the layers on, else all but
//   those the hints start off), hide (the hub kinds hidden), marks (false: the map's own labels off; at most LIST names a
//   list), and the look: nodeK, nodeB, picK, linkW, linkB, nameK (each kept only when it differs from 1, within LK's
//   range; LK's net names NETD's look field it sets) }
// NETVS.norm(x, r, mid) -> r: x's view fields put on r, each optional one only when good and never as null (a view read
//   again is the same view; r.look is the caller's, its default its own); mid(r), when given, runs after lay and before
//   kinds (the studio's sync stands there: its record's order kept)
// NETVS.sel(v) -> a selection { fp (the pack's fingerprint), n (at most SEL nodes, each once; empty: nothing selected, kept
//   so a clear reaches everyone), at (a clock's ms) }, or null when v is not one
// NETVS.hints(P), show(D, r), view(P, r), name(P, r, i), values(P, r, i), num(v): below, each where it is written
// NETVS.pose(x) -> the node card's shared place (V2, 8 December 2026) as a host keeps it: { p (3 numbers within 1 km, to
//   the millimetre: in the frame the card hangs in), q (a turn: 4 numbers, normalised, to 4 decimals), ts (the moment it was
//   moved by hand, a clock's ms), h (1 while a hand or a drag holds it; else absent) }, or null when x is not one;
//   samePose(a, b): the same place (p and q; ts and h left out, as every comparison of a move by hand leaves them out; null
//   and null the same)
// NETVS.controls(c) -> the viewer's controls as data, in the pane's order; NETVS.press(key, v, c) -> the change a press
//   makes, a patch of the view (a field undefined: it goes) or null (none). c: { r (the view), P, H (hints'), S (show's, as
//   drawn now), kc (each link kind's colour), big (pages larger than the chip takes: discs), marks (the map's labels made),
//   st (NETD's stats(), null while nothing is drawn), dev ({ pics, names }: this device's switches), balls (V3: its discs
//   drawn as spheres, where st does not say so yet) }. A control: { id,
//   kind, label, dev (this device's, not the view's: anyone may press it), opts: [{ id, key, v, label, on, sw, dis }] },
//   where kind is 'seg' (one of the opts), 'toggle' (each on or off, and buttons for all at once), 'step' (a ladder of
//   LK's steps: less, more and back to 1; value, text the value as said, ladder) or 'num' (the links drawn along LINKS:
//   fewer, more; value, text, ladder); or a note { kind: 'note', text, tone, dev }. An opt's key and v are what its press
//   gives NETVS.press (the device's keys pics and names give none: the host switches them), dis that it would change
//   nothing (a ladder's end); a host adds its own gate (the studio's editing). The studio makes its pane's blocks from
//   them (dnetBlocks), a story its PANES rows (V3)
const NETVS = (() => {
  const LOOKS = ['pictures', 'discs', 'glow'], LINKS = [0, 2000, 5000, 10000, 20000, 40000, 60000], SEL = 12, LIST = 32;
  const PAL = ['#46d9ff', '#ff6b8b', '#ffd166', '#7ae582', '#b388ff', '#ff9f43', '#4dd0e1', '#f78fb3', '#c5e1a5', '#90caf9', '#ffab91', '#e6ee9c'];
  // the look (NA, 8 December 2026; docs/plan-2026-12-08.md, NA; the owner: "Network viewer in studio mode needs way more
  // options like node size/image size link size etc", and of links and nodes "how thick they are and how bright they
  // are"): each 1 by default and kept only when it differs, held within lo and hi; a press steps along steps (the tops set
  // from the headset's numbers: bench/plans/memes.json's look part). Each names NETD's look field (net): node size and
  // brightness (a factor), picture size (a factor on top of the node's, where pictures are drawn: they stop growing at the
  // chip's largest point), link thickness (pixels: past 1 every drawn link a band, NETD's thick links), link brightness (a
  // factor), name size (the names' and the map's labels' height, a factor)
  const LK = {
    nodeK: { lo: 0.25, hi: 4, steps: [0.25, 0.5, 0.75, 1, 1.5, 2, 3, 4], net: 'node' },
    nodeB: { lo: 0.25, hi: 3, steps: [0.25, 0.5, 0.75, 1, 1.5, 2, 3], net: 'nodeB' },
    picK: { lo: 0.5, hi: 4, steps: [0.5, 0.75, 1, 1.5, 2, 3, 4], net: 'pics' },
    linkW: { lo: 1, hi: 6, steps: [1, 2, 3, 4, 6], net: 'linkW' },
    linkB: { lo: 0.25, hi: 4, steps: [0.25, 0.5, 1, 2, 4], net: 'linkA' },   // (x8 missed frames alone on the Quest 3: headset-runs 2026-12-08 part 25)
    nameK: { lo: 0.5, hi: 3, steps: [0.5, 0.75, 1, 1.5, 2, 3], net: 'names' },
  };
  const LKK = Object.keys(LK), lkOf = k => (Object.prototype.hasOwnProperty.call(LK, k) ? LK[k] : null);
  const fin = v => typeof v === 'number' && isFinite(v), r2 = v => Math.round(v * 100) / 100, clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
  const words = (s, n) => String(s).replace(/\s+/g, ' ').trim().slice(0, n);
  const budget = () => (typeof DRAW !== 'undefined' ? DRAW : { links: 20000, linksMax: 60000 });
  // a column's or a name's text: 1 to 64 characters, no control characters; a list of them, each once, at most LIST
  const col = v => (typeof v === 'string' && v.trim() && v.length <= 64 && !/[\u0000-\u001f\u007f]/.test(v) ? v : null);
  const list = v => (Array.isArray(v) ? [...new Set(v.filter(s => col(s)))].slice(0, LIST) : null);
  function norm(x, r, mid) {
    if (Number.isInteger(x.links) && x.links >= 0) r.links = Math.min(x.links, budget().linksMax);
    for (const k of ['size', 'color', 'label', 'lay']) if (col(x[k])) r[k] = x[k];
    if (mid) mid(r);
    for (const k of ['kinds', 'layers']) { const l = list(x[k]); if (l) r[k] = l; }   // (an empty list kept: none on)
    const h = list(x.hide);
    if (h && h.length) r.hide = h;
    if (x.marks === false) r.marks = false;
    for (const k of LKK) if (fin(x[k])) { const L = LK[k], v = r2(clamp(x[k], L.lo, L.hi)); if (v !== 1) r[k] = v; }
    return r;
  }
  function sel(v) {
    if (!v || typeof v !== 'object' || Array.isArray(v) || typeof v.fp !== 'string' || !/^[0-9a-f]{16}$/.test(v.fp) || !Array.isArray(v.n) || !fin(v.at) || v.at < 0) return null;
    const n = [...new Set(v.n.filter(i => Number.isInteger(i) && i >= 0 && i < 1e7))].slice(0, SEL);
    return { fp: v.fp, n, at: Math.round(v.at) };
  }
  function pose(x) {
    if (!x || typeof x !== 'object' || Array.isArray(x)) return null;
    const p = x.p, q = x.q;
    if (!Array.isArray(p) || p.length !== 3 || !p.every(v => fin(v) && Math.abs(v) <= 1000)) return null;
    if (!Array.isArray(q) || q.length !== 4 || !q.every(v => fin(v) && Math.abs(v) <= 2)) return null;
    const n = Math.hypot(q[0], q[1], q[2], q[3]);
    if (n < 1e-6 || (x.ts !== undefined && !(fin(x.ts) && x.ts >= 0)) || (x.h !== undefined && x.h !== 1)) return null;
    const r = { p: p.map(v => Math.round(v * 1000) / 1000 || 0), q: q.map(v => Math.round(v / n * 1e4) / 1e4 || 0) };
    if (x.ts !== undefined) r.ts = Math.round(x.ts);
    if (x.h === 1) r.h = 1;
    return r;
  }
  const samePose = (a, b) => (!a || !b ? !a && !b : a.p[0] === b.p[0] && a.p[1] === b.p[1] && a.p[2] === b.p[2] && a.q[0] === b.q[0] && a.q[1] === b.q[1] && a.q[2] === b.q[2] && a.q[3] === b.q[3]);
  const lv = (r, k) => (r[k] === undefined ? 1 : r[k]);
  // (the next step from cur along field k's ladder: d 1 the next above, -1 the next below (undefined past its ends), 0 back
  // to 1; the press and its button's state both from here, so a button is off exactly when its press would change nothing,
  // a value off the ladder (the bench's) included)
  const lkTo = (k, cur, d) => {
    const S = LK[k].steps;
    if (d > 0) return S.find(x => x > cur + 1e-6);
    if (d < 0) { let to; for (const x of S) if (x < cur - 1e-6) to = x; return to; }
    return 1;
  };
  // (the view's look as NETD takes it; the same as the one applied last: compared field by field, nothing made, as a move
  // makes a new record each frame of its gesture)
  const lookOf = r => { const o = {}; for (const k of LKK) o[LK[k].net] = lv(r, k); return o; };
  const sameLook = (a, b) => { if (!a) return false; for (let j = 0; j < LKK.length; j++) if (a[LKK[j]] !== b[LKK[j]]) return false; return true; };
  // what NETD is made with (its look, size and colour columns): another one remakes it (compared field by field, no string
  // made for it)
  const mk = r => ({ look: r.look, size: r.size || '', color: r.color || '' });
  const mkNot = (r, m) => !m || r.look !== m.look || (r.size || '') !== m.size || (r.color || '') !== m.color;
  const lay = (P, r) => Math.max(0, r.lay ? P.layouts.indexOf(r.lay) : 0);
  // The pack's hints (step 17: head.show, as tools/nets/ copied them from config.json's preset; tools/nets/SPEC.md, "The
  // studio's hints"), each checked against the pack and left out when it is not as expected: { kindsOff (link kinds that
  // start off), layKinds (layout name -> the kinds it draws by itself), kindCols, hubCol (a text column) and hubs (its
  // values that are hubs, a switch each), without (layout name -> { layout (the one made without them), without (hub
  // kinds) }), layerCol and layers (its values, at most 16), layersOff, layerLabels, layLabels (layout name -> its name
  // shown), time ({ l, x (a number column: the years), z (a text column: the lanes) }), legend (the number column the
  // colours follow), balls (V3: nodeBalls true, its nodes drawn as spheres up to DRAW.netBallsMax nodes: NETV) }
  function hints(P) {
    const S = P.head.show && typeof P.head.show === 'object' && !Array.isArray(P.head.show) ? P.head.show : {}, K = P.kinds || [], L = P.layouts;
    const obj = v => !!v && typeof v === 'object' && !Array.isArray(v), of = (v, among) => (list(v) || []).filter(x => among.includes(x));
    const text = c => (col(c) && P.head.fields.includes(c) ? c : null), num = c => (col(c) && P.head.cols.some(y => y.name === c && y.a) ? c : null);
    const H = { kindsOff: of(S.edgeKindsOff, K), layKinds: {}, kindCols: K.map(() => null), hubCol: text(S.nodeKindAttribute), hubs: [], without: {}, layerCol: null, layers: [], layersOff: [], layerLabels: {}, layLabels: {}, time: null, legend: num(S.colorLegend), balls: S.nodeBalls === true };
    if (obj(S.layoutEdgeKinds)) for (const l of L) if (S.layoutEdgeKinds[l] !== undefined) H.layKinds[l] = of(S.layoutEdgeKinds[l], K);
    if (obj(S.edgeKindColors)) K.forEach((k, q) => { const c = S.edgeKindColors[k]; if (typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c)) H.kindCols[q] = c; });
    if (H.hubCol) H.hubs = of(S.hubKinds, P.codes(H.hubCol).names);
    if (obj(S.layoutWithoutHubs)) for (const l of L) { const w = S.layoutWithoutHubs[l]; if (obj(w) && L.includes(w.layout) && w.layout !== l) { const wo = of(w.without, H.hubs); if (wo.length) H.without[l] = { layout: w.layout, without: wo }; } }
    const lc = text(S.nodeLayerAttribute), ln = lc ? P.codes(lc).names : [];
    if (lc && ln.length <= 16 && ln.every(x => col(x))) {
      H.layerCol = lc; H.layers = ln.slice(); H.layersOff = of(S.layersOff, ln);
      if (obj(S.layerLabels)) for (const x of ln) if (col(S.layerLabels[x])) H.layerLabels[x] = S.layerLabels[x];
    }
    if (obj(S.layoutLabels)) for (const l of L) if (col(S.layoutLabels[l])) H.layLabels[l] = S.layoutLabels[l];
    const T = S.timeAxes;
    if (obj(T) && L.includes(T.layout)) { const x = num(T.x), z = text(T.z); if (x || z) H.time = { l: L.indexOf(T.layout), x, z }; }
    return H;
  }
  // the text columns the hints name, which hints() decodes (P.codes keeps each): a host decodes them first, one a frame (the
  // meme set's lanes, 5,297 values, about 8 ms the first time), then calls hints() in a frame of its own
  const hintCols = P => { const S = P.head.show || {}, F = P.head.fields; return [S.nodeKindAttribute, S.nodeLayerAttribute, S.timeAxes && S.timeAxes.z].filter((c, k, a) => typeof c === 'string' && F.includes(c) && a.indexOf(c) === k); };
  // what the view and the hints make of it: { lay (the layout drawn: one made with the hubs, once every hub kind its hint
  // names is hidden, the one made without them), base (the view's own), on and sel (a flag a link kind: drawn; kept in a
  // selection's ribbons), lon (the layers on), hidden (the hub kinds hidden), hide (a byte a node, or null), hk (what hides
  // them: the mask made again only when it changes) }. The kinds: the view's when it names them (on and in a selection
  // alike); else the chosen layout's own (in a selection with those that start on), else all but those that start off.
  // D: { P, H } and the cache of the mask, D.hide and D.hideK (written here)
  function show(D, r) {
    const P = D.P, H = D.H, K = P.kinds || [], base = lay(P, r), ln = P.layouts[base];
    const hidden = new Set((r.hide || []).filter(x => H.hubs.includes(x))), lon = new Set(r.layers ? r.layers.filter(x => H.layers.includes(x)) : H.layers.filter(x => !H.layersOff.includes(x)));
    const wo = H.without[ln], l = wo && wo.without.every(x => hidden.has(x)) ? P.layouts.indexOf(wo.layout) : base;
    const dflt = K.map(k => !H.kindsOff.includes(k)), lk = H.layKinds[ln];
    const on = r.kinds ? K.map(k => r.kinds.includes(k)) : lk ? K.map(k => lk.includes(k)) : dflt;
    const sl = r.kinds ? on : lk ? K.map((k, q) => dflt[q] || on[q]) : dflt;
    const layHid = H.layers.some(x => !lon.has(x)), hk = [...hidden].sort().join('|') + '/' + (layHid ? H.layers.filter(x => lon.has(x)).join('|') : '*');
    let hide = null;
    if (hidden.size || layHid) {
      if (D.hideK === hk && D.hide) hide = D.hide;
      else {
        hide = new Uint8Array(P.n);
        if (hidden.size) { const C = P.codes(H.hubCol), off = C.names.map(x => hidden.has(x)); for (let i = 0; i < P.n; i++) if (off[C.of[i]]) hide[i] = 1; }
        if (layHid) { const C = P.codes(H.layerCol), off = C.names.map(x => !lon.has(x)); for (let i = 0; i < P.n; i++) if (off[C.of[i]]) hide[i] = 1; }
        D.hide = hide; D.hideK = hk;
      }
    }
    return { lay: l, base, on, sel: sl, lon, hidden, hide, hk };
  }
  // (a view shown again only when a field show() reads changed: compared with the view shown last, item by item; each change
  // makes a new view and new lists, and a move or a size makes one each frame of its gesture, which none of this need follow)
  const sameL = (a, b) => { if (a === b) return true; if (!a || !b || a.length !== b.length) return false; for (let k = 0; k < a.length; k++) if (a[k] !== b[k]) return false; return true; };
  const sameShow = (a, b) => !!a && a.lay === b.lay && a.marks === b.marks && sameL(a.kinds, b.kinds) && sameL(a.hide, b.hide) && sameL(a.layers, b.layers);
  // the pack as the view shows it: its sizes from another number column (or by links), its colours from a column (a number
  // column a ramp from blue to amber, a text column a colour a value); the pack itself never changed
  function view(P, r) {
    if (!r.size && !r.color) return P;
    const Q = Object.create(P), n = P.n, C = P.head.cols, cs = name => C.find(c => c.name === name) || null;
    const sc = r.size && r.size !== 'degree' ? cs(r.size) : null;
    if (r.size === 'degree' || (sc && sc.a)) {
      const v = i => (sc ? P[sc.a][i] : Math.log1p(P.ro[i + 1] - P.ro[i])), out = new Float32Array(n);
      let lo = Infinity, hi = -Infinity;
      for (let i = 0; i < n; i++) { const x = v(i); if (Number.isFinite(x)) { if (x < lo) lo = x; if (x > hi) hi = x; } }
      for (let i = 0; i < n; i++) { const x = v(i); out[i] = !Number.isFinite(x) ? 0 : hi > lo ? (x - lo) / (hi - lo) : 0.5; }
      Q.size = out;
    }
    const cc = r.color ? cs(r.color) : null;
    if (cc) {
      const out = new Uint8Array(4 * n), put = (i, c) => { out[4 * i] = (c >> 16) & 255; out[4 * i + 1] = (c >> 8) & 255; out[4 * i + 2] = c & 255; out[4 * i + 3] = 255; };
      if (cc.a) {
        const a = P[cc.a];
        let lo = Infinity, hi = -Infinity;
        for (let i = 0; i < n; i++) if (Number.isFinite(a[i])) { if (a[i] < lo) lo = a[i]; if (a[i] > hi) hi = a[i]; }
        const A = [0x2c, 0x7b, 0xd6], B = [0xff, 0xb3, 0x3b];
        for (let i = 0; i < n; i++) { const t = Number.isFinite(a[i]) && hi > lo ? (a[i] - lo) / (hi - lo) : 0.5; put(i, (Math.round(A[0] + (B[0] - A[0]) * t) << 16) | (Math.round(A[1] + (B[1] - A[1]) * t) << 8) | Math.round(A[2] + (B[2] - A[2]) * t)); }
      } else {
        const seen = new Map();
        for (let i = 0; i < n; i++) { const s = P.str(cc.f, i); let k = seen.get(s); if (k === undefined) { k = seen.size; seen.set(s, k); } put(i, parseInt(PAL[k % PAL.length].slice(1), 16)); }
      }
      Q.col = out;
    }
    return Q;
  }
  // a node card's fields: what node i is called (the view's label column, else its name, else its id), a number as the card
  // says it, and three of its values (the colour's and the size's columns first, the label's never)
  const num = v => (Number.isFinite(v) ? (Math.abs(v) >= 1e5 || (Math.abs(v) < 1e-3 && v !== 0) ? v.toExponential(2) : String(+v.toPrecision(4))) : '-');
  function name(P, r, i) {
    const c = r.label ? P.head.cols.find(x => x.name === r.label) : null;
    let s = '';
    if (r.label === 'id') s = P.id(i); else if (c) s = c.a ? num(P[c.a][i]) : P.str(c.f, i);
    return words(s || P.name(i) || P.id(i), 80);
  }
  function values(P, r, i) {
    const C = P.head.cols, first = [r.color, r.size].filter(Boolean), out = [];
    const order = C.filter(c => first.includes(c.name)).concat(C.filter(c => !first.includes(c.name) && c.name !== r.label));
    for (const c of order) {
      if (out.length >= 3) break;
      const v = c.a ? num(P[c.a][i]) : words(P.str(c.f, i), 40);
      if (v !== '') out.push([c.name.replace(/_[nca]$|_norm$/, ''), v]);
    }
    return out;
  }
  // (a link kind's name on its switch: an empty cell's kind, '-', said in words)
  const kindName = k => (k === '-' ? 'no kind' : k);
  const times = v => '×' + v, px = v => v + ' px';
  // a ladder's row: its three opts (less, more, back to 1), their ids as the studio's pane has them
  const step = (r, k, label, less, more, one, f) => {
    const v = lv(r, k);
    return { id: k, kind: 'step', label, value: v, text: f(v), ladder: LK[k].steps, opts: [{ id: k + ':-', key: 'lk', v: k + ':-1', label: less, dis: lkTo(k, v, -1) === undefined },
      { id: k + ':+', key: 'lk', v: k + ':1', label: more, dis: lkTo(k, v, 1) === undefined }, { id: k + ':1', key: 'lk', v: k + ':0', label: one, on: v === 1 }] };
  };
  const note = (text, dev) => ({ kind: 'note', text, tone: 'faint', dev: !!dev });
  function controls(c) {
    const r = c.r, P = c.P, H = c.H, S = c.S, st = c.st, out = [];
    // this device's, anyone may switch them: the sharp pictures near you, the names near you (only while it is drawn)
    if (st) {
      const sharp = !!(P.big && !c.big && r.look === 'pictures'), dev = c.dev || {};
      out.push({ id: 'near', kind: 'toggle', dev: true, label: 'Near you, on this device', opts: (sharp ? [{ id: 'near:pics', key: 'pics', label: 'Sharp pictures', on: !!dev.pics }] : []).concat([{ id: 'near:names', key: 'names', label: 'Names', on: !!dev.names }]) });
      // (no live count here: a picture coming would redraw the pane, in a headset the whole card; the bench reads the counts)
      if (st.sharp.on && st.sharp.n) out.push(note(`Sharp pictures: at most ${st.sharp.n} near you at once` + (st.sharp.failed ? '; some could not be read, asked again later' : '') + '.', true));
    }
    // the view's: its look, sizes and brightness, a step a press along each ladder (changed in place), the layout, the
    // links' kinds (each in its colour), the hubs of each kind, the layers, the map's own labels, the links drawn, what the
    // sizes, colours and names follow
    // (V3: a small network's discs drawn as spheres, NETV's balls (c.balls: the discs' button draws spheres, whatever the
    // look now) or NETD's mode: its button says so, and a note while they are drawn)
    const asBalls = !!(st && st.mode === 'balls'), balls = !!c.balls || asBalls;
    out.push({ id: 'look', kind: 'seg', label: 'Look', opts: [['pictures', 'Pictures'], ['discs', balls ? 'Spheres' : 'Discs'], ['glow', 'Glow']].map(([k, n]) => ({ id: 'look:' + k, key: 'look', v: k, label: n, on: r.look === k })) });
    if (asBalls) out.push(note(`A small network: its ${st.nodes.toLocaleString('en-GB')} nodes drawn as spheres.`));
    const pics = !!(P && P.head.pics && !c.big && r.look === 'pictures');
    out.push(step(r, 'nodeK', 'Node size', 'Smaller', 'Larger', '×1', times), step(r, 'nodeB', 'Node brightness', 'Dimmer', 'Brighter', '×1', times));
    if (pics) out.push(step(r, 'picK', 'Picture size', 'Smaller', 'Larger', '×1', times));
    if (st && !asBalls && (lv(r, 'nodeK') > 1 || (pics && lv(r, 'picK') > 1))) out.push(note(`Near you a node stops growing at ${st.maxPt} pixels, the most this device's graphics draw a point.`));
    if (P && P.layouts.length > 1) {
      const at = lay(P, r);
      out.push({ id: 'lay', kind: 'seg', label: 'Layout', opts: P.layouts.map((n, k) => ({ id: 'lay:' + k, key: 'lay', v: n, label: (H && H.layLabels[n]) || n, on: at === k })) });
      if (S && S.lay !== S.base) out.push(note(`Its hubs hidden: drawn as ${(H.layLabels[P.layouts[S.lay]]) || P.layouts[S.lay]}, the layout made without them.`));
    }
    if (P && P.kinds && S) {
      const lk = H.layKinds[P.layouts[S.base]];
      out.push({ id: 'kinds', kind: 'toggle', label: 'Links of each kind', opts: P.kinds.map((k, q) => ({ id: 'k:' + q, key: 'kind', v: k, label: kindName(k), on: !!S.on[q], sw: c.kc ? c.kc[q] : undefined })).concat([{ id: 'k:reset', key: 'kinds', label: 'As the data says', on: !r.kinds }]) });
      if (!r.kinds && lk) out.push(note(`This layout draws ${lk.length ? lk.map(kindName).join(', ') : 'no'} links by itself; a selection shows its node's other links too.`));
    }
    if (H && H.hubs.length) {
      const hid = S ? S.hidden : new Set();
      out.push({ id: 'hubs', kind: 'toggle', label: 'Hubs', opts: H.hubs.map(h => ({ id: 'h:' + h, key: 'hub', v: h, label: h, on: !hid.has(h) })).concat([{ id: 'h:all', key: 'hubs', v: 'on', label: 'All on', on: !hid.size }, { id: 'h:none', key: 'hubs', v: 'off', label: 'All off', on: hid.size === H.hubs.length }]) });
    }
    if (H && H.layers.length > 1 && S) out.push({ id: 'layers', kind: 'toggle', label: 'Layers', opts: H.layers.map(x => ({ id: 'ly:' + x, key: 'layer', v: x, label: H.layerLabels[x] || x, on: S.lon.has(x) })) });
    if (c.marks) out.push({ id: 'marks', kind: 'seg', label: 'Labels on the map', opts: [{ id: 'mk:on', key: 'marks', v: 'on', label: 'Shown', on: r.marks !== false }, { id: 'mk:off', key: 'marks', v: 'off', label: 'Hidden', on: r.marks === false }] });
    const k = r.links === undefined ? budget().links : r.links;
    out.push({ id: 'links', kind: 'num', label: 'Links drawn', value: k, text: `at most ${k.toLocaleString('en-GB')}, the strongest`, ladder: LINKS, opts: [{ id: 'lk:-', key: 'links', v: -1, label: 'Fewer', dis: k <= 0 }, { id: 'lk:+', key: 'links', v: 1, label: 'More', dis: k >= budget().linksMax }] },
      step(r, 'linkW', 'Link thickness', 'Thinner', 'Thicker', '1 px', px), step(r, 'linkB', 'Link brightness', 'Dimmer', 'Brighter', '×1', times));
    if (lv(r, 'linkW') > 1) out.push(note('Past one pixel each link is a band facing you: more for the graphics to fill than lines, the more so near.'));
    if (P) {
      const nums = P.head.cols.filter(x => x.a).slice(0, 8), all = P.head.cols.slice(0, 8), texts = P.head.cols.filter(x => !x.a).slice(0, 6);
      out.push({ id: 'size', kind: 'seg', label: 'Size by', opts: [{ id: 'sz:', key: 'size', v: '', label: 'Its own', on: !r.size }, { id: 'sz:degree', key: 'size', v: 'degree', label: 'Links', on: r.size === 'degree' }].concat(nums.map(x => ({ id: 'sz:' + x.name, key: 'size', v: x.name, label: x.name, on: r.size === x.name }))) },
        { id: 'color', kind: 'seg', label: 'Colour by', opts: [{ id: 'co:', key: 'color', v: '', label: 'Its own', on: !r.color }].concat(all.map(x => ({ id: 'co:' + x.name, key: 'color', v: x.name, label: x.name, on: r.color === x.name }))) },
        { id: 'label', kind: 'seg', label: 'Names from', opts: [{ id: 'lb:', key: 'label', v: '', label: 'name', on: !r.label }, { id: 'lb:id', key: 'label', v: 'id', label: 'id', on: r.label === 'id' }].concat(texts.map(x => ({ id: 'lb:' + x.name, key: 'label', v: x.name, label: x.name, on: r.label === x.name }))) });
    }
    out.push(step(r, 'nameK', 'Name size', 'Smaller', 'Larger', '×1', times));   // (the names near you and the map's labels)
    return out;
  }
  // a press: the view's change (a field undefined goes), or null. c as controls() takes it (r, and P, H, S where a press
  // reads them: a layout, a kind, a hub or a layer pressed before they are known changes nothing)
  function press(key, v, c) {
    const r = c.r, P = c.P, H = c.H, S = c.S, K = P && P.kinds;
    const colOr = x => (x ? col(x) || undefined : undefined);
    switch (key) {
      case 'look': return LOOKS.includes(v) ? { look: v } : null;
      case 'lay': return P && P.layouts.includes(v) ? { lay: P.layouts.indexOf(v) ? v : undefined } : null;
      case 'links': {
        const B = budget(), k = r.links === undefined ? B.links : r.links, j = LINKS.findIndex(x => x >= k), n = LINKS[clamp((j < 0 ? LINKS.length - 1 : j) + (+v || 0), 0, LINKS.length - 1)];
        return { links: n === B.links ? undefined : n };
      }
      case 'size': return { size: colOr(v) };
      case 'color': return { color: colOr(v) };
      case 'label': return { label: colOr(v) };
      // (a link kind switched on or off, from what is drawn now: the view then names the kinds on, in every layout; kinds:
      // back to the hints')
      case 'kind': return K && S && K.includes(v) ? { kinds: K.filter((k, q) => (k === v ? !S.on[q] : S.on[q])) } : null;
      case 'kinds': return { kinds: undefined };
      // (a hub kind shown or hidden; every hub kind at once)
      case 'hub': {
        if (!H || !H.hubs.includes(v)) return null;
        const h = new Set((r.hide || []).filter(x => H.hubs.includes(x)));
        if (h.has(v)) h.delete(v); else h.add(v);
        return { hide: h.size ? H.hubs.filter(x => h.has(x)) : undefined };
      }
      case 'hubs': return H && H.hubs.length ? { hide: v === 'off' ? H.hubs.slice() : undefined } : null;
      // (a layer on or off; as the hints start them: the field goes)
      case 'layer': {
        if (!H || !S || !H.layers.includes(v)) return null;
        const on = H.layers.filter(x => (x === v ? !S.lon.has(x) : S.lon.has(x))), dflt = H.layers.filter(x => !H.layersOff.includes(x));
        return { layers: on.join('\n') === dflt.join('\n') ? undefined : on };
      }
      case 'marks': return { marks: v === 'off' ? false : undefined };
      // (the look: v 'field:d', a step along the field's ladder (d -1 or 1; nothing past its ends), d 0 back to 1 (the field
      // gone))
      case 'lk': {
        const [k, d] = String(v).split(':');
        if (!lkOf(k)) return null;
        const cur = lv(r, k), to = lkTo(k, cur, +d || 0);
        return to === undefined || to === cur ? null : { [k]: to === 1 ? undefined : to };
      }
    }
    return null;
  }
  return { LOOKS, LINKS, PAL, SEL, LIST, LK, LKK, lkOf, col, list, norm, sel, lv, lkTo, lookOf, sameLook, mk, mkNot, lay, hints, hintCols, show, sameShow, view,
    num, name, values, kindName, controls, press, pose, samePose };
})();
//#part netGen
// ============================================================== A NETWORK MADE ==
// (V3, 9 December 2026; tools/nets/SPEC.md, "netGen") a network made from a seed, the same on every device and every run:
// wwiznet's tables as texts, which NETK.tables reads and NETK.pack packs, so its pack's bytes and fingerprint are the same
// everywhere (a selection carries the fingerprint: NETVS.sel). Bit for bit because it does only what every JavaScript
// engine does exactly alike: an integer generator (mulberry32, Math.imul), + - * /, Math.sqrt (correctly rounded by the
// standard), floor, ceil and round; never Math.sin, cos, pow, exp or cbrt (each engine's own, to the last bit): its sine and
// cosine are a series of its own. Each place written as NETK.f32 writes a 32-bit float. Plain JavaScript with no three.js
// (tools/nets/test.mjs runs this very text in Node); needs NETK.
// netGen(o) -> { nodes, edges, config, n, m } (nodes.tsv's and edges.tsv's texts and config.json's object, as NETK.tables
// takes them); netGen.pack(o) -> the pack's bytes (no picture pages: its nodes are discs or spheres); netGen.job(o) -> { step(ms)
// (true once made), out (the texts then, else null), part() (how far, 0 to 1) }: the same made a slice at a time, the force
// layout's rounds until ms passed, for a load's steps (netPrep). o: { kind ('smallworld' | 'scalefree' | 'communities' |
//   'ring' | 'grid'; 'smallworld'), n (nodes, 4 to 10,000: 300), k (links a node, about: 4), p (smallworld: the share of
//   its ring's links moved elsewhere: 0.1), groups (communities: 1 to 12, 5), out (communities: the share of a node's links
//   to anywhere: 0.1), seed (a whole number: 1), layouts (their names in order among force, ring, sphere, grid and groups;
//   by kind: smallworld and ring: ring, force; scalefree: force, sphere; communities: force, groups; grid: grid, force),
//   labels ({ <layout>: the name a pane shows }), name (i -> node i's name: 'Node <i + 1>'), group (g -> group g's name:
//   'Group A' ...), rounds (the force layout's: 150, 60 past 2,000 nodes), balls (true: the hint nodeBalls, spheres up to DRAW.netBallsMax) }
// Each node: its id (n1 ...), name, group (communities), colour (its group's; else cyan to amber by its links) and its place
// in each layout (x_<name>, y_<name>, z_<name>); each link once, no loops. The layouts: force (springs along the links,
// every two nodes nearer than 1.5 pushed apart through a grid of cells, a pull to the middle, cooling over its rounds),
// ring (in order round a circle facing you), sphere (a golden spiral), grid (rows), groups (each group's force places drawn
// smaller about its own middle, the middles round a circle)
const netGen = (() => {
  const KINDS = ['smallworld', 'scalefree', 'communities', 'ring', 'grid'], LAYS = ['force', 'ring', 'sphere', 'grid', 'groups'];
  const BY = { smallworld: ['ring', 'force'], ring: ['ring', 'force'], scalefree: ['force', 'sphere'], communities: ['force', 'groups'], grid: ['grid', 'force'] };
  const NAMES = { force: 'Springs', ring: 'Ring', sphere: 'Sphere', grid: 'Grid', groups: 'Groups' };
  const PAL = ['#46d9ff', '#ff6b8b', '#ffd166', '#7ae582', '#b388ff', '#ff9f43', '#4dd0e1', '#f78fb3', '#c5e1a5', '#90caf9', '#ffab91', '#e6ee9c'];
  const PI2 = 6.283185307179586, GA = 2.399963229728653;   // (a turn; the golden angle)
  const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
  // (mulberry32: 0 <= x < 1, from whole numbers alone)
  const rng = s => { let a = s >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  // (the sine and cosine of t as a series to the 21st power, after bringing t within half a turn: about 1e-11 from the true
  // ones, the same last bit everywhere) -> out [sin, cos]
  function sc(t, out) {
    const x = t - PI2 * Math.floor(t / PI2 + 0.5), x2 = x * x;
    let s = 1, c = 1;
    for (let k = 10; k >= 1; k--) { s = 1 - x2 / (2 * k * (2 * k + 1)) * s; c = 1 - x2 / ((2 * k - 1) * 2 * k) * c; }
    out[0] = x * s; out[1] = c;
    return out;
  }
  const int = (v, lo, hi, d) => (Number.isFinite(v) ? Math.max(lo, Math.min(hi, Math.round(v))) : d);
  const num = (v, lo, hi, d) => (Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : d);
  function opts(o) {
    o = o || {};
    const kind = KINDS.includes(o.kind) ? o.kind : 'smallworld', want = Array.isArray(o.layouts) ? o.layouts.filter((l, i, a) => LAYS.includes(l) && a.indexOf(l) === i) : [];
    const n = int(o.n, 4, 10000, 300);
    return { kind, n, k: int(o.k, 1, 32, 4), p: num(o.p, 0, 1, 0.1), groups: int(o.groups, 1, 12, 5), out: num(o.out, 0, 1, 0.1),
      seed: Number.isInteger(o.seed) ? o.seed >>> 0 : 1, layouts: want.length ? want : BY[kind], labels: o.labels && typeof o.labels === 'object' ? o.labels : {},
      name: typeof o.name === 'function' ? o.name : i => 'Node ' + (i + 1), group: typeof o.group === 'function' ? o.group : g => 'Group ' + String.fromCharCode(65 + g),
      rounds: int(o.rounds, 0, 1000, n > 2000 ? 60 : 150), balls: o.balls === true };
  }
  // the links, each once (a * n + b with a < b, in the order made: A, B), and each node's group
  function graph(o, R) {
    const n = o.n, k = o.k, E = new Set(), grp = new Int32Array(n);
    const key = (a, b) => (a < b ? a * n + b : b * n + a), add = (a, b) => { if (a !== b) E.add(key(a, b)); };
    if (o.kind === 'ring' || o.kind === 'smallworld') {
      // (a ring, each node linked to its k / 2 nearest on each side; a small world moves each such link's far end, at the
      // share p, to a node drawn at random that it does not reach yet)
      const h = Math.max(1, Math.floor(k / 2));
      for (let i = 0; i < n; i++) for (let j = 1; j <= h; j++) {
        let b = (i + j) % n;
        if (o.kind === 'smallworld' && R() < o.p) for (let t = 0; t < 32; t++) { const c = Math.floor(R() * n); if (c !== i && !E.has(key(i, c))) { b = c; break; } }
        add(i, b);
      }
    } else if (o.kind === 'scalefree') {
      // (growth with preference: a few nodes all linked, then each new node linked to k / 2 of those before it, drawn from
      // the list of every link's two ends, so a node with more links is drawn more often)
      const m = Math.max(1, Math.round(k / 2)), rep = [];
      for (let a = 0; a <= m && a < n; a++) for (let b = 0; b < a; b++) { add(a, b); rep.push(a, b); }
      for (let v = m + 1; v < n; v++) {
        const got = [];
        for (let t = 0; got.length < m && t < 64 * m; t++) { const c = rep[Math.floor(R() * rep.length)]; if (!got.includes(c)) got.push(c); }
        for (const c of got) { add(v, c); rep.push(v, c); }
      }
    } else if (o.kind === 'communities') {
      // (groups of nodes in order, each node linked to about k (1 - out) / 2 of its own group and k out / 2 of anyone)
      const g = Math.min(n, o.groups), kin = Math.max(1, Math.round(k * (1 - o.out) / 2)), kout = Math.round(k * o.out / 2), mem = [];
      for (let q = 0; q < g; q++) mem.push([]);
      for (let i = 0; i < n; i++) { grp[i] = Math.floor(i * g / n); mem[grp[i]].push(i); }
      for (let i = 0; i < n; i++) {
        const M = mem[grp[i]];
        for (let t = 0; t < kin; t++) add(i, M[Math.floor(R() * M.length)]);
        for (let t = 0; t < kout; t++) add(i, Math.floor(R() * n));
      }
    } else {
      // (a grid: rows of ceil(sqrt n), each node linked to its right and lower neighbour)
      const w = Math.max(1, Math.ceil(Math.sqrt(n)));
      for (let i = 0; i < n; i++) { if ((i + 1) % w && i + 1 < n) add(i, i + 1); if (i + w < n) add(i, i + w); }
    }
    const A = new Int32Array(E.size), B = new Int32Array(E.size);
    let e = 0;
    for (const x of E) { A[e] = Math.floor(x / n); B[e] = x - A[e] * n; e++; }
    return { A, B, m: E.size, grp, g: o.kind === 'communities' ? Math.min(n, o.groups) : 1 };
  }
  // the force layout into P (3 a node), a piece at a time (a generator: job's slices; true at a round's end, false within
  // one, every 1,024 nodes pushed apart, so that a slice at 10,000 nodes stays short); the same rounds whatever the slices
  function* force(n, G, R, rounds, P) {
    let c3 = 1;
    while ((c3 + 1) * (c3 + 1) * (c3 + 1) <= n) c3++;
    const side = 1.5 * c3, D = new Float64Array(3 * n), cellOf = new Int32Array(n), next = new Int32Array(n), RC = 1.5, RC2 = RC * RC, t0 = side / 8;
    for (let i = 0; i < 3 * n; i++) P[i] = (R() - 0.5) * side;
    const lo = [0, 0, 0], W = [0, 0, 0], gd = [0, 0, 0];
    for (let r = 0; r < rounds; r++) {
      D.fill(0);
      // (every node in a cell at least RC wide, at most 65 a side, so a cell and its 26 neighbours hold every node nearer than RC)
      for (let a = 0; a < 3; a++) {
        let l = Infinity, h = -Infinity;
        for (let i = 0; i < n; i++) { const v = P[3 * i + a]; if (v < l) l = v; if (v > h) h = v; }
        lo[a] = l; W[a] = Math.max(RC, (h - l) / 64); gd[a] = Math.floor((h - l) / W[a]) + 1;
      }
      const head = new Int32Array(gd[0] * gd[1] * gd[2]).fill(-1);
      for (let i = 0; i < n; i++) {
        const cx = Math.min(gd[0] - 1, Math.floor((P[3 * i] - lo[0]) / W[0])), cy = Math.min(gd[1] - 1, Math.floor((P[3 * i + 1] - lo[1]) / W[1])), cz = Math.min(gd[2] - 1, Math.floor((P[3 * i + 2] - lo[2]) / W[2]));
        const c = (cx * gd[1] + cy) * gd[2] + cz;
        cellOf[i] = c; next[i] = head[c]; head[c] = i;
      }
      // (pushed apart: 1 / d along the line between, each pair once)
      for (let i = 0; i < n; i++) {
        const c = cellOf[i], cz = c % gd[2], cy = Math.floor(c / gd[2]) % gd[1], cx = Math.floor(c / (gd[1] * gd[2]));
        for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (let dz = -1; dz <= 1; dz++) {
          const x = cx + dx, y = cy + dy, z = cz + dz;
          if (x < 0 || y < 0 || z < 0 || x >= gd[0] || y >= gd[1] || z >= gd[2]) continue;
          for (let j = head[(x * gd[1] + y) * gd[2] + z]; j >= 0; j = next[j]) {
            if (j <= i) continue;
            let ux = P[3 * i] - P[3 * j], uy = P[3 * i + 1] - P[3 * j + 1], uz = P[3 * i + 2] - P[3 * j + 2], d2 = ux * ux + uy * uy + uz * uz;
            if (d2 >= RC2) continue;
            if (d2 < 1e-12) { ux = 1e-3; uy = 0; uz = 0; d2 = 1e-6; }
            const f = 1 / d2;
            D[3 * i] += ux * f; D[3 * i + 1] += uy * f; D[3 * i + 2] += uz * f;
            D[3 * j] -= ux * f; D[3 * j + 1] -= uy * f; D[3 * j + 2] -= uz * f;
          }
        }
        if ((i & 1023) === 1023) yield false;
      }
      // (drawn together along each link: d squared along the line, so d times the vector)
      for (let e = 0; e < G.m; e++) {
        const a = G.A[e], b = G.B[e], ux = P[3 * b] - P[3 * a], uy = P[3 * b + 1] - P[3 * a + 1], uz = P[3 * b + 2] - P[3 * a + 2], d = Math.sqrt(ux * ux + uy * uy + uz * uz);
        D[3 * a] += ux * d; D[3 * a + 1] += uy * d; D[3 * a + 2] += uz * d;
        D[3 * b] -= ux * d; D[3 * b + 1] -= uy * d; D[3 * b + 2] -= uz * d;
      }
      // (a pull to the middle, then each node moved, no further than the temperature, which cools to nearly nothing)
      const tp = t0 * (1 - r / rounds) + 0.01;
      for (let i = 0; i < n; i++) {
        let x = D[3 * i] - 0.05 * P[3 * i], y = D[3 * i + 1] - 0.05 * P[3 * i + 1], z = D[3 * i + 2] - 0.05 * P[3 * i + 2];
        const l = Math.sqrt(x * x + y * y + z * z);
        if (l > tp) { const k = tp / l; x *= k; y *= k; z *= k; }
        P[3 * i] += x; P[3 * i + 1] += y; P[3 * i + 2] += z;
      }
      yield true;
    }
    // (its middle at the origin)
    for (let a = 0; a < 3; a++) { let s = 0; for (let i = 0; i < n; i++) s += P[3 * i + a]; s /= n; for (let i = 0; i < n; i++) P[3 * i + a] -= s; }
  }
  // the other layouts, written into Q (3 a node); F the force layout's places (groups is made from them)
  function place(name, o, G, F, Q) {
    const n = o.n, cs = [0, 0];
    if (name === 'ring') { const R = n / PI2; for (let i = 0; i < n; i++) { sc(PI2 * i / n, cs); Q[3 * i] = R * cs[1]; Q[3 * i + 1] = R * cs[0]; Q[3 * i + 2] = 0; } }
    else if (name === 'sphere') {
      const R = Math.sqrt(n) / 2;
      for (let i = 0; i < n; i++) { const y = 1 - (2 * i + 1) / n, r = Math.sqrt(Math.max(0, 1 - y * y)); sc(GA * i, cs); Q[3 * i] = R * r * cs[1]; Q[3 * i + 1] = R * y; Q[3 * i + 2] = R * r * cs[0]; }
    } else if (name === 'grid') {
      const w = Math.max(1, Math.ceil(Math.sqrt(n))), h = Math.ceil(n / w);
      for (let i = 0; i < n; i++) { Q[3 * i] = (i % w) - (w - 1) / 2; Q[3 * i + 1] = (h - 1) / 2 - Math.floor(i / w); Q[3 * i + 2] = 0; }
    } else if (name === 'groups') {
      // (each group's force places about its own middle, two thirds as large; the middles round a circle whose length is
      // about 1.3 times the groups' widths together)
      const g = G.g, mid = new Float64Array(3 * g), cnt = new Float64Array(g), spr = new Float64Array(g);
      for (let i = 0; i < n; i++) { const q = G.grp[i]; cnt[q]++; for (let a = 0; a < 3; a++) mid[3 * q + a] += F[3 * i + a]; }
      for (let q = 0; q < g; q++) for (let a = 0; a < 3; a++) mid[3 * q + a] /= Math.max(1, cnt[q]);
      for (let i = 0; i < n; i++) { const q = G.grp[i]; let d = 0; for (let a = 0; a < 3; a++) { const u = F[3 * i + a] - mid[3 * q + a]; d += u * u; } if (d > spr[q]) spr[q] = d; }
      let sum = 0;
      for (let q = 0; q < g; q++) { spr[q] = Math.sqrt(spr[q]) * 2 / 3; sum += spr[q]; }
      const Rg = g > 1 ? 1.3 * sum / (PI2 / 2) : 0;
      for (let i = 0; i < n; i++) {
        const q = G.grp[i];
        sc(PI2 * q / g, cs);
        Q[3 * i] = Rg * cs[1] + (F[3 * i] - mid[3 * q]) * 2 / 3; Q[3 * i + 1] = Rg * cs[0] + (F[3 * i + 1] - mid[3 * q + 1]) * 2 / 3; Q[3 * i + 2] = (F[3 * i + 2] - mid[3 * q + 2]) * 2 / 3;
      }
    } else Q.set(F);
  }
  const hex = v => (v < 16 ? '0' : '') + v.toString(16);
  function job(o0) {
    const o = opts(o0), n = o.n, R = rng(o.seed), G = graph(o, R), needF = o.layouts.includes('force') || o.layouts.includes('groups');
    const F = new Float64Array(3 * n), it = needF ? force(n, G, R, o.rounds, F) : null;
    let out = null, rd = 0, ran = !it, fg = null;
    // (the texts, a generator too: the other layouts, then the nodes' rows 256 at a time, then the links: job's slices)
    function* finish() {
      const deg = new Int32Array(n);
      for (let e = 0; e < G.m; e++) { deg[G.A[e]]++; deg[G.B[e]]++; }
      let dl = Infinity, dh = -Infinity;
      for (let i = 0; i < n; i++) { if (deg[i] < dl) dl = deg[i]; if (deg[i] > dh) dh = deg[i]; }
      const L = o.layouts.map(name => { if (name === 'force') return F; const Q = new Float64Array(3 * n); place(name, o, G, F, Q); return Q; });
      yield;
      const head = ['id', 'name'].concat(o.kind === 'communities' ? ['group'] : [], ['color'], ...o.layouts.map(l => ['x_' + l, 'y_' + l, 'z_' + l]));
      const rows = [head.join('\t')], clean = s => String(s).replace(/[\t\r\n]+/g, ' ').trim();
      for (let i = 0; i < n; i++) {
        let col;
        if (o.kind === 'communities') col = PAL[G.grp[i] % PAL.length];
        else { const t = dh > dl ? (deg[i] - dl) / (dh - dl) : 0; col = '#' + hex(Math.round(0x46 + (0xff - 0x46) * t)) + hex(Math.round(0xd9 + (0xb4 - 0xd9) * t)) + hex(Math.round(0xff + (0x3b - 0xff) * t)); }
        const cells = ['n' + (i + 1), clean(o.name(i)) || 'Node ' + (i + 1)];
        if (o.kind === 'communities') cells.push(clean(o.group(G.grp[i])) || 'Group ' + (G.grp[i] + 1));
        cells.push(col);
        for (const Q of L) cells.push(NETK.f32(Q[3 * i]), NETK.f32(Q[3 * i + 1]), NETK.f32(Q[3 * i + 2]));
        rows.push(cells.join('\t'));
        if ((i & 255) === 255) yield;
      }
      const er = ['source\ttarget'];
      for (let e = 0; e < G.m; e++) er.push('n' + (G.A[e] + 1) + '\tn' + (G.B[e] + 1));
      const labels = {};
      for (const l of o.layouts) labels[l] = typeof o.labels[l] === 'string' && o.labels[l].trim() ? o.labels[l].trim().slice(0, 64) : NAMES[l];
      const pre = { layoutLabels: labels };
      if (o.balls) pre.nodeBalls = true;
      out = { nodes: rows.join('\n') + '\n', edges: er.join('\n') + '\n', config: { version: 1, lastUsedPreset: 'net', presets: { net: pre } }, n, m: G.m };
    }
    return {
      step(ms) {
        if (out) return true;
        const t0 = now();
        // (the rounds, then the texts, a piece at a time until ms passed)
        if (!ran) for (;;) { const s = it.next(); if (s.done) { ran = true; break; } if (s.value) rd++; if (now() - t0 >= ms) return false; }
        if (!fg) fg = finish();
        for (;;) { if (fg.next().done) return true; if (now() - t0 >= ms) return false; }
      },
      get out() { return out; },
      part: () => (out ? 1 : o.rounds ? rd / o.rounds : 0),
    };
  }
  const gen = o => { const j = job(o); j.step(Infinity); return j.out; };
  gen.job = job;
  gen.pack = o => NETK.pack(NETK.tables(gen(o)), { pics: false });
  gen.opts = opts;
  gen.sc = sc;
  gen.KINDS = KINDS; gen.LAYS = LAYS;
  return gen;
})();
//#part smin
// (slice P1-5) a smooth minimum of a and b over a width k: the soft union of two distances, which the sets' bodies and
// organs are shaped with (seven copies, the same code: lbi's body, micro's organs, nmd's muscle, the ovary, pet's liver,
// organs and scan; dive's body writes it with kk). Those copies stay: taking the part changes each of those programs
// by 2 to 10 lines (tools/engine/SPEC.md, "Blocks and helpers as parts"), and dive's and zoom's harness bundle (their
// build.mjs --harness, which dive's test-dive.mjs runs too) holds the kit and the sets alone, where a part is not. A
// new set takes this one: //#use smin (and smax) in the story's own engine/e1_head.js, before //@@SETS@@; such a set
// is drawn by tools/engine/shot.mjs (the set program brings the head's parts), never by a page that loads set files
// with the kit alone (it stops: smin is not defined)
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
//#part smax
// (slice P1-5) its smooth maximum, for a soft cut (five copies stay: micro's organs, nmd's muscle, the ovary, pet's liver and
// organs); takes smin
const smax = (a, b, k) => -smin(-a, -b, k);
//#part perp
// (slice P1-5) a unit vector at right angles to the unit vector d. It reads K.v3, so it is no drop-in for the four copies
// (the cell sets of cellstress, the exposome twice and ppicell write it with the set's own v3 and keep their copies; the
// exposome hands its two to the cut of ppicell's cell). A new set takes this one as smin: //#use perp in the story's own
// engine/e1_head.js, before //@@SETS@@ (the same harness limit)
const perp = d => K.v3.norm(Math.abs(d[0]) < 0.9 ? K.v3.cross(d, [1, 0, 0]) : K.v3.cross(d, [0, 1, 0]));
//#part CELLK
// ================================================================== A CELL ==
// (S1, 9 December 2026; tools/engine/SPEC.md, "The cell (S1)") the cell as a standard, its data half: an illustrative human
// cell (about 20 micrometres across, scaled to radius 1: the plasma membrane, the nucleus with its envelope, pores and
// nucleolus, the ER, the Golgi, mitochondria, lysosomes, endosomes, peroxisomes and the cytoskeleton), its thirteen places,
// a story's proteins read from lines of text, each placed where it is documented (a place of the short list, HPA and
// UniProt style), and a protein moving from one place to another (seekable). Generalised from the two cells the app had
// (ppicell's sets/cell.js and spatial's sets/model.js, whose numbers model() gives again: tools/engine/test-cell.mjs proves
// it); the data, which proteins and where, is the story's. Plain JavaScript with no three.js (tools/engine/cellk.mjs runs
// this very text in Node); the cell drawn is CELLD and cellSet (e2_scene, the group @cell).
// CELLK.model(o) -> the cell: { pm (the membrane's ellipsoid's radii), nuc { c, r }, nucl { c, r }, gdir (the Golgi's side), er
//   { r: [3 sheets] }, golgi { r, ang }, centro, erMask(d, k) (> 0 where sheet k is, along the unit direction d), eScale(p)
//   (1 on the membrane), mitos [{ c, axis, a, b }], lysos, endos, peroxs [{ c, r }], pores [unit directions], mts [[points]]
//   (microtubules from the centrosome) }; o: { seed (17), pores (44), axes ('ppicell', the default, or 'spatial': the two
//   cells turn each mitochondrion's axis from a different perpendicular, the only number in which they differ) }
// CELLK.PLACES [[key, name, short, [r, g, b], organelle]] (spatial's thirteen, in its order and colours); CELLK.ORGS [[key,
//   name]] (the organelles in the order a story reveals them: cellSet's <k>_org); CELLK.ix(key) (a place's number, -1 for
//   none or ''), CELLK.org(key) (its organelle's number, -1 for the cytosol), CELLK.hex(key) ('#rrggbb'), CELLK.HINTS,
//   CELLK.HINT_AT (each hint's places)
// CELLK.parse(text) -> [{ sym, name, what, at: [{ place, hint }] }]: one protein a line, "SYM|name|what it does|place[:hint]
//   place2[:hint] ..." (spatial's PROTEINS format; # starts a comment line), its first place its usual one; a place is a key
//   of PLACES; a hint says where in it: in (inside an organelle, its lumen or matrix; the envelope's inner face), out (an
//   organelle's or the envelope's outer face, the cytosol's side), pore (in a nuclear pore; pore-in and pore-out at its
//   nuclear and its cytosolic face, as spatial's list has them), mt and actin (on microtubules,
//   on actin under the membrane); none: in the membrane for the membranes and organelles, through the volume for the
//   others. Throws, naming the line, on a line it cannot read (a | inside a field among them), a place or hint it does not
//   know, a hint where it means nothing (in and out only on pm ne er golgi mito lyso endo perox, the pores only on ne, mt
//   and actin only on cytosk), more than one hint a place, a symbol twice
// CELLK.spot(C, place, hint, r) -> [x, y, z]: a spot in the place, drawn with the random numbers r
// CELLK.layout(C, P, o) -> { n, ball (Float32Array(4n): x, y, z, radius), place (Uint8Array: each ball's place), prot
//   (Uint16Array: its protein), rand (Float32Array: its turn to show, 0 to 1), runs [[protein, place, first, count]], of
//   (protein -> [first, count]: its balls together), used (the places that hold a protein, in PLACES' order) }: per balls a
//   protein in each of its places (o.per: 6), each of radius o.size (0.013), from a seed of its own (the protein's symbol,
//   its place and o.seed: 1), so a protein added changes no other's spots
// CELLK.moves(C, L, P, list) -> [{ prot, from, to, a, b, first, count, to0, toN, via (a pore's direction or null), T
//   (Float32Array: each traveller's end) }]: list [{ sym, from, to, at: [a, b] }]: the protein's balls in from travel to to
//   as the move's param goes from a to b (0 and 1 unsaid); they end on its balls in to where it lists to (hidden while it
//   moves: cellSet), else on spots there of their own; through the nearest nuclear pore when one place is inside the
//   nucleus and the other not. CELLK.moveAt(C, L, m, u, out) writes the travellers' places at the move's progress u (0 to 1)
//   into out (a Float32Array of 4 a ball, as L.ball), each a little after the last (by its rand), all home at 1: a function
//   of u alone, so seeking works; CELLK.moveU(m, u) a ball's own progress
// CELLK.anchors(C) -> { centre, pm, nuc, nucl, ne, er, golgi, mito, lyso, endo, perox, cytosk, centro }: label places
// CELLK.SEG(detail) -> each skin's segments at a detail (1: the segments the two cells use; 0.5: the exposome's halved spheres,
//   cellSet's default), CELLK.tris(detail) -> { <skin>: triangles, all } as three.js r128 makes them (CELLD builds from SEG;
//   its total is CELLD's, not either cell's: CELLD draws two mitochondrion membranes as ppicell does, spatial one)
const CELLK = (() => {
  const PLACES = [
    ['ext', 'Outside the cell', 'Outside', [0.86, 0.90, 0.97], 'pm'],
    ['pm', 'Plasma membrane', 'Membrane', [0.30, 0.78, 1.00], 'pm'],
    ['cyto', 'Cytosol', 'Cytosol', [1.00, 0.82, 0.30], ''],
    ['cytosk', 'Cytoskeleton', 'Cytoskeleton', [0.70, 0.76, 0.86], 'cytosk'],
    ['nuc', 'Nucleus', 'Nucleus', [0.64, 0.52, 1.00], 'nuc'],
    ['nucl', 'Nucleolus', 'Nucleolus', [0.96, 0.62, 1.00], 'nucl'],
    ['ne', 'Nuclear envelope', 'Envelope', [0.44, 0.60, 1.00], 'nuc'],
    ['er', 'Endoplasmic reticulum', 'ER', [0.26, 0.88, 0.56], 'er'],
    ['golgi', 'Golgi apparatus', 'Golgi', [1.00, 0.62, 0.22], 'golgi'],
    ['mito', 'Mitochondria', 'Mitochondria', [1.00, 0.36, 0.33], 'mito'],
    ['lyso', 'Lysosomes', 'Lysosomes', [1.00, 0.36, 0.76], 'lyso'],
    ['endo', 'Endosomes and vesicles', 'Endosomes', [0.16, 0.86, 0.80], 'endo'],
    ['perox', 'Peroxisomes', 'Peroxisomes', [0.76, 0.93, 0.26], 'perox'],
  ];
  const ORGS = [['pm', 'Plasma membrane'], ['nuc', 'Nucleus'], ['nucl', 'Nucleolus'], ['er', 'Endoplasmic reticulum'], ['golgi', 'Golgi apparatus'],
    ['mito', 'Mitochondria'], ['lyso', 'Lysosomes'], ['endo', 'Endosomes'], ['perox', 'Peroxisomes'], ['cytosk', 'Cytoskeleton']];
  const HINTS = ['in', 'out', 'pore', 'pore-in', 'pore-out', 'mt', 'actin'];
  // (the places each hint means something in: spot reads in and out on the membranes and organelles, the pores on the
  // envelope, mt and actin on the cytoskeleton; any other pair is refused, not quietly ignored)
  const IO = ['pm', 'ne', 'er', 'golgi', 'mito', 'lyso', 'endo', 'perox'];
  const HINT_AT = { in: IO, out: IO, pore: ['ne'], 'pore-in': ['ne'], 'pore-out': ['ne'], mt: ['cytosk'], actin: ['cytosk'] };
  const PIX = new Map(PLACES.map((p, i) => [p[0], i])), OIX = new Map(ORGS.map((o, i) => [o[0], i]));
  const ix = k => (PIX.has(k) ? PIX.get(k) : -1);
  const org = k => { const p = PLACES[ix(k)]; return p && p[4] ? OIX.get(p[4]) : -1; };
  const hex = k => { const p = PLACES[ix(k)]; return p ? '#' + p[3].map(c => Math.round(c * 255).toString(16).padStart(2, '0')).join('') : '#8090a0'; };
  // (the two cells' own helpers, the same operations in the same order, so model() gives their numbers to the last bit)
  const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
  const v3 = {
    add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
    sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
    mul: (a, s) => [a[0] * s, a[1] * s, a[2] * s],
    dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
    len: a => Math.hypot(a[0], a[1], a[2]),
    norm: a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
    cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
    lerp: (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t],
  };
  const rng = seed => () => {
    seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  // (ppicell's perpendicular, and spatial's)
  const perpP = d => v3.norm(Math.abs(d[0]) < 0.9 ? v3.cross(d, [1, 0, 0]) : v3.cross(d, [0, 1, 0]));
  const perpS = d => v3.norm(v3.cross(d, Math.abs(d[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]));
  const unit = r => { const z = r() * 2 - 1, t = r() * Math.PI * 2, s = Math.sqrt(1 - z * z); return [s * Math.cos(t), z, s * Math.sin(t)]; };
  const inBall = (r, c, R) => v3.add(c, v3.mul(unit(r), R * Math.cbrt(r())));
  // (a string's 32-bit hash, FNV-1a: a protein's own seed)
  const hash = s => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); } return h >>> 0; };
  function model(o) {
    o = o || {};
    const rnd = rng(o.seed === undefined ? 17 : o.seed), perp = o.axes === 'spatial' ? perpS : perpP;
    const pm = [1.0, 0.8, 0.94], nuc = { c: [-0.12, 0.0, -0.05], r: 0.34 }, nucl = { c: [-0.035, 0.075, 0.025], r: 0.095 };
    const gdir = v3.norm([0.55, 0.3, 0.62]), er = { r: [0.41, 0.455, 0.5] };
    const golgi = { r: [0.575, 0.605, 0.635, 0.665, 0.695], ang: [0.36, 0.34, 0.31, 0.28, 0.24] };
    const centro = v3.add(nuc.c, v3.mul(gdir, 0.53));
    const eScale = p => Math.sqrt((p[0] / pm[0]) ** 2 + (p[1] / pm[1]) ** 2 + (p[2] / pm[2]) ** 2);
    // (the ER's sheets, perforated: the same formula as CELLD's ER shader)
    const erMask = (d, k) => {
      const a = Math.sin(5.3 * d[0] + 1.7 * k + 0.3) * Math.sin(4.1 * d[1] - 0.9 * k + 1.1) * Math.sin(4.7 * d[2] + 2.3 * k + 0.5);
      const b = Math.sin(9.1 * d[0] - 6.3 * d[2] + 3.1 * k) * Math.sin(7.7 * d[1] + 5.2 * d[0] - 1.3 * k);
      return a + 0.45 * b + 0.18 - Math.max(0, v3.dot(d, gdir) - 0.72) * 6;
    };
    // (free spots in the cytoplasm for the organelles, away from the membrane, the nucleus and its ER, the Golgi and each other)
    const spots = [];
    const okSpot = (p, r) => {
      if (eScale(p) > 0.9 - r * 1.2) return false;
      const dg = v3.sub(p, nuc.c), dn = v3.len(dg);
      if (dn < 0.56 + r) return false;
      if (Math.acos(clamp(v3.dot(v3.norm(dg), gdir), -1, 1)) < 0.5 && dn < 0.8) return false;
      return spots.every(s => v3.len(v3.sub(s.c, p)) > s.r + r + 0.05);
    };
    const place = (n, r, rmin, rmax) => {
      const out = [];
      for (let t = 0; t < 4000 && out.length < n; t++) {
        const z = rnd() * 2 - 1, th = rnd() * Math.PI * 2, s = Math.sqrt(1 - z * z), rr = rmin + (rmax - rmin) * rnd();
        const p = [s * Math.cos(th) * rr * pm[0], z * rr * pm[1], s * Math.sin(th) * rr * pm[2]];
        if (okSpot(p, r)) { const q = { c: p, r }; spots.push(q); out.push(q); }
      }
      return out;
    };
    // (mitochondria: long, lying across the radial direction)
    const mitos = place(7, 0.12, 0.55, 0.86).map(q => {
      const radial = v3.norm(q.c), t = perp(radial), b = v3.cross(radial, t), a = rnd() * Math.PI;
      return { c: q.c, axis: v3.norm(v3.add(v3.mul(t, Math.cos(a)), v3.mul(b, Math.sin(a)))), a: 0.115 + 0.03 * rnd(), b: 0.036 };
    });
    const lysos = place(7, 0.05, 0.5, 0.78).map(q => ({ c: q.c, r: 0.044 + 0.01 * rnd() }));
    const endos = place(8, 0.045, 0.62, 0.92).map(q => ({ c: q.c, r: 0.038 + 0.01 * rnd() }));
    const peroxs = place(5, 0.035, 0.5, 0.88).map(q => ({ c: q.c, r: 0.03 }));
    // (nuclear pores, evenly over the envelope: spatial's; no random numbers)
    const pores = [], NP = o.pores === undefined ? 44 : o.pores, ga = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < NP; i++) {
      const y = 1 - 2 * (i + 0.5) / NP, s = Math.sqrt(1 - y * y), th = ga * i + 0.4;
      pores.push(v3.norm([Math.cos(th) * s, y, Math.sin(th) * s]));
    }
    // (microtubules: from the centrosome out to the cell's edge, bending round the nucleus)
    const mts = [];
    for (let i = 0; i < 34; i++) {
      const z = 1 - 2 * (i + 0.5) / 34, s = Math.sqrt(1 - z * z), th = ga * i * 1.3 + 1.1;
      const d = v3.norm([Math.cos(th) * s, z * 0.8, Math.sin(th) * s]);
      if (v3.dot(d, v3.norm(v3.sub(nuc.c, centro))) > 0.55) continue;
      const pts = [centro.slice()];
      let p = centro.slice(), dir = d;
      for (let k = 0; k < 40; k++) {
        p = v3.add(p, v3.mul(dir, 0.045));
        const off = v3.sub(p, nuc.c), dn = v3.len(off);
        if (dn < 0.53) p = v3.add(nuc.c, v3.mul(off, 0.53 / dn));
        dir = v3.norm(v3.add(dir, v3.mul(v3.norm(v3.sub(p, nuc.c)), 0.12)));
        pts.push(p.slice());
        if (eScale(p) > 0.93) break;
      }
      if (pts.length > 4) mts.push(pts);
    }
    return { pm, nuc, nucl, gdir, er, golgi, centro, erMask, eScale, mitos, lysos, endos, peroxs, pores, mts };
  }
  function parse(text) {
    const out = [], seen = new Set();
    String(text || '').split('\n').forEach((raw, n) => {
      const line = raw.trim();
      if (!line || line[0] === '#') return;
      const f = line.split('|').map(s => s.trim()), at = `line ${n + 1} (${line.slice(0, 60)})`;
      if (f.length !== 4 || !f[0] || !f[3]) throw new Error(`CELLK.parse: ${at}: write SYM|name|what it does|place[:hint] ... (four fields, | between them: no | inside one)`);
      if (seen.has(f[0])) throw new Error(`CELLK.parse: ${at}: ${f[0]} is there twice`);
      seen.add(f[0]);
      const places = f[3].split(/\s+/).map(w => {
        const [place, hint, ...more] = w.split(':');
        if (more.length) throw new Error(`CELLK.parse: ${at}: ${w}: one hint a place (place:hint)`);
        return { place, hint: hint || '' };
      });
      for (const a of places) {
        if (ix(a.place) < 0) throw new Error(`CELLK.parse: ${at}: no place ${a.place} (the places: ${PLACES.map(p => p[0]).join(' ')})`);
        if (a.hint && !HINTS.includes(a.hint)) throw new Error(`CELLK.parse: ${at}: no hint ${a.hint} (the hints: ${HINTS.join(' ')})`);
        if (a.hint && !HINT_AT[a.hint].includes(a.place)) throw new Error(`CELLK.parse: ${at}: ${a.place}:${a.hint}: the hint ${a.hint} fits only ${HINT_AT[a.hint].join(' ')}`);
      }
      if (new Set(places.map(a => a.place)).size !== places.length) throw new Error(`CELLK.parse: ${at}: a place named twice`);
      out.push({ sym: f[0], name: f[1] || f[0], what: f[2], at: places });
    });
    return out;
  }
  // a spot in a place: on its membrane (the membranes and organelles unless hinted), inside it (in), on its outer face (out),
  // through the volume (the cytosol, nucleus, nucleolus and outside), in a pore, on a microtubule or on actin
  function spot(C, place, hint, r) {
    const N = C.nuc, h = hint || '';
    const many = { mito: C.mitos, lyso: C.lysos, endo: C.endos, perox: C.peroxs }[place];
    switch (place) {
      case 'ext': { const d = unit(r); return v3.mul(d, (1.06 + 0.12 * Math.cbrt(r())) / C.eScale(d)); }
      case 'pm': { const d = unit(r); return v3.mul(d, (h === 'in' ? 0.972 : h === 'out' ? 1.012 : 0.99) / C.eScale(d)); }
      case 'cyto': for (let k = 0; k < 200; k++) { const p = inBall(r, [0, 0, 0], 0.9), q = [p[0] * C.pm[0], p[1] * C.pm[1], p[2] * C.pm[2]]; if (v3.len(v3.sub(q, N.c)) > 0.56 && C.eScale(q) < 0.88) return q; }
        return v3.mul(C.pm, 0.7);
      case 'cytosk': {
        if (h === 'actin') { const d = unit(r); return v3.mul(d, (0.925 + 0.02 * r()) / C.eScale(d)); }
        const m = C.mts[Math.floor(r() * C.mts.length)], k = Math.floor(r() * (m.length - 1));
        return v3.add(v3.lerp(m[k], m[k + 1], r()), v3.mul(unit(r), 0.008));
      }
      case 'nuc': for (let k = 0; k < 200; k++) { const p = inBall(r, N.c, N.r * 0.9); if (v3.len(v3.sub(p, C.nucl.c)) > C.nucl.r * 1.15) return p; }
        return N.c.slice();
      case 'nucl': return inBall(r, C.nucl.c, C.nucl.r * 0.85);
      case 'ne': {
        if (h.startsWith('pore') && C.pores.length) { const d = C.pores[Math.floor(r() * C.pores.length)], a = r() * Math.PI * 2, t = perpP(d), b = v3.cross(d, t), k = r();
          return v3.add(N.c, v3.add(v3.mul(d, N.r * (h === 'pore-in' ? 0.955 + 0.01 * k : h === 'pore-out' ? 1.035 + 0.01 * k : 0.99 + 0.02 * k)), v3.mul(v3.add(v3.mul(t, Math.cos(a)), v3.mul(b, Math.sin(a))), 0.0125))); }
        const d = unit(r); return v3.add(N.c, v3.mul(d, N.r * (h === 'in' ? 0.975 : h === 'out' ? 1.025 : 1.0)));
      }
      case 'er': case 'golgi': {
        const n = place === 'er' ? 3 : 5, off = h === 'in' ? 0 : h === 'out' ? 0.008 : 0.004 * (r() < 0.5 ? -1 : 1);
        for (let t = 0; t < 400; t++) {
          const k = Math.floor(r() * n), d = unit(r);
          if (place === 'er' ? C.erMask(d, k) > 0.05 : Math.acos(clamp(v3.dot(d, C.gdir), -1, 1)) < C.golgi.ang[k]) return v3.add(N.c, v3.mul(d, (place === 'er' ? C.er.r[k] : C.golgi.r[k]) + off));
        }
        return v3.add(N.c, v3.mul(C.gdir, C.golgi.r[0]));
      }
      case 'mito': {
        const m = many[Math.floor(r() * many.length)], p1 = perpP(m.axis), p2 = v3.cross(m.axis, p1), u = h === 'in' ? inBall(r, [0, 0, 0], 0.62) : unit(r), s = h === 'in' ? 1 : h === 'out' ? 1.08 : 1;
        return v3.add(m.c, v3.add(v3.mul(m.axis, s * m.a * u[0]), v3.add(v3.mul(p1, s * m.b * u[1]), v3.mul(p2, s * m.b * u[2]))));
      }
      default: {   // (lysosomes, endosomes, peroxisomes)
        const o = many[Math.floor(r() * many.length)];
        return h === 'in' ? inBall(r, o.c, o.r * 0.8) : v3.add(o.c, v3.mul(unit(r), o.r * (h === 'out' ? 1.14 : 1.0)));
      }
    }
  }
  function layout(C, P, o) {
    o = o || {};
    const per = Math.max(1, (o.per === undefined ? 6 : o.per) | 0), size = o.size || 0.013, seed = o.seed === undefined ? 1 : o.seed;
    const runs = [], of = [];
    let n = 0;
    P.forEach((p, i) => { of.push([n, p.at.length * per]); for (const a of p.at) { runs.push([i, ix(a.place), n, per]); n += per; } });
    const ball = new Float32Array(4 * n), place = new Uint8Array(n), prot = new Uint16Array(n), rand = new Float32Array(n);
    for (const [i, q, a, c] of runs) {
      const at = P[i].at.find(x => ix(x.place) === q), r = rng(hash(P[i].sym + '@' + at.place + '#' + seed));
      for (let j = a; j < a + c; j++) {
        const s = spot(C, at.place, at.hint, r);
        ball[4 * j] = s[0]; ball[4 * j + 1] = s[1]; ball[4 * j + 2] = s[2]; ball[4 * j + 3] = size;
        place[j] = q; prot[j] = i; rand[j] = r();
      }
    }
    const used = PLACES.map(p => p[0]).filter((k, q) => runs.some(x => x[1] === q));
    return { n, ball, place, prot, rand, runs, of, used, per, size };
  }
  function moves(C, L, P, list) {
    const out = [], inside = q => q === 'nuc' || q === 'nucl';
    for (const mv of list || []) {
      const pi = P.findIndex(p => p.sym === mv.sym);
      if (pi < 0) throw new Error(`CELLK.moves: no protein ${mv.sym}`);
      if (ix(mv.from) < 0 || ix(mv.to) < 0) throw new Error(`CELLK.moves: ${mv.sym}: no place ${ix(mv.from) < 0 ? mv.from : mv.to}`);
      const R = L.runs.find(x => x[0] === pi && x[1] === ix(mv.from));
      if (!R) throw new Error(`CELLK.moves: ${mv.sym} lists no ${mv.from}: a move starts where the protein is`);
      const T = L.runs.find(x => x[0] === pi && x[1] === ix(mv.to)), first = R[2], count = R[3], E = new Float32Array(3 * count);
      const at = (mv.at || [0, 1]), r = rng(hash(mv.sym + '>' + mv.to));
      for (let j = 0; j < count; j++) {
        const s = T && j < T[3] ? [L.ball[4 * (T[2] + j)], L.ball[4 * (T[2] + j) + 1], L.ball[4 * (T[2] + j) + 2]] : spot(C, mv.to, '', r);
        E[3 * j] = s[0]; E[3 * j + 1] = s[1]; E[3 * j + 2] = s[2];
      }
      // (the pore nearest the travellers' middle on the side outside the nucleus)
      let via = null;
      if (inside(mv.from) !== inside(mv.to) && C.pores.length) {
        const src = inside(mv.from) ? E : L.ball, st = inside(mv.from) ? 3 : 4, o0 = inside(mv.from) ? 0 : first, m = [0, 0, 0];
        for (let j = 0; j < count; j++) for (let a = 0; a < 3; a++) m[a] += src[st * (o0 + j) + a] / count;
        const d = v3.norm(v3.sub(m, C.nuc.c));
        let best = -2;
        for (const p of C.pores) { const c = v3.dot(p, d); if (c > best) { best = c; via = p; } }
      }
      out.push({ prot: pi, from: mv.from, to: mv.to, a: at[0], b: at[1], first, count, to0: T ? T[2] : -1, toN: T ? T[3] : 0, via, T: E });
    }
    return out;
  }
  const sm = x => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
  // (a ball's own progress: the move's share of u, each ball a little after the last by its turn, all home at 1)
  const moveU = (m, u, rd) => { const w = m.b > m.a ? clamp((u - m.a) / (m.b - m.a), 0, 1) : u >= m.b ? 1 : 0; return clamp(w * 1.3 - rd * 0.3, 0, 1); };
  // (no new arrays a ball and a frame while a move runs: the way's corners A and B and the place q in scratch, the lerps
  // written out; the same operations in the same order as v3's, so the places are the same to the last bit)
  const _A = [0, 0, 0], _B = [0, 0, 0], _q = [0, 0, 0];
  const lerpTo = (o, a0, a1, a2, b0, b1, b2, t) => { o[0] = a0 + (b0 - a0) * t; o[1] = a1 + (b1 - a1) * t; o[2] = a2 + (b2 - a2) * t; };
  function moveAt(C, L, m, u, out) {
    const N = C.nuc, c = N.c, H = L.ball, T = m.T, R = N.r * 1.08, into = m.to === 'nuc' || m.to === 'nucl';
    if (m.via) {
      // (the leg in the cytosol kept off the envelope: a traveller on the nucleus's far side goes round it, not through)
      const d = m.via, ka = N.r * (into ? 1.08 : 0.9), kb = N.r * (into ? 0.9 : 1.08);
      _A[0] = c[0] + d[0] * ka; _A[1] = c[1] + d[1] * ka; _A[2] = c[2] + d[2] * ka;
      _B[0] = c[0] + d[0] * kb; _B[1] = c[1] + d[1] * kb; _B[2] = c[2] + d[2] * kb;
    }
    for (let j = 0; j < m.count; j++) {
      const i = m.first + j, w = moveU(m, u, L.rand[i]);
      const a0 = H[4 * i], a1 = H[4 * i + 1], a2 = H[4 * i + 2], b0 = T[3 * j], b1 = T[3 * j + 1], b2 = T[3 * j + 2];
      if (!m.via) lerpTo(_q, a0, a1, a2, b0, b1, b2, sm(w));
      else {
        if (w < 0.45) lerpTo(_q, a0, a1, a2, _A[0], _A[1], _A[2], sm(w / 0.45));
        else if (w < 0.6) lerpTo(_q, _A[0], _A[1], _A[2], _B[0], _B[1], _B[2], sm((w - 0.45) / 0.15));
        else lerpTo(_q, _B[0], _B[1], _B[2], b0, b1, b2, sm((w - 0.6) / 0.4));
        if (into ? w < 0.45 : w >= 0.6) {
          const d0 = _q[0] - c[0], d1 = _q[1] - c[1], d2 = _q[2] - c[2], l = Math.hypot(d0, d1, d2);
          if (l < R) { const f = R / (l || 1); _q[0] = c[0] + d0 * f; _q[1] = c[1] + d1 * f; _q[2] = c[2] + d2 * f; }
        }
      }
      out[4 * i] = _q[0]; out[4 * i + 1] = _q[1]; out[4 * i + 2] = _q[2];
    }
  }
  function anchors(C) {
    const on = d => v3.mul(v3.norm(d), 1 / C.eScale(v3.norm(d)));
    let erA = null;
    for (let i = 0; i < 400 && !erA; i++) { const d = v3.norm([Math.cos(i), 0.35 + 0.3 * Math.sin(i * 1.7), Math.sin(i)]); if (C.erMask(d, 2) > 0.4 && v3.dot(d, C.gdir) < 0) erA = d; }
    return { centre: [0, 0, 0], pm: on([0.5, 0.7, 0.35]), nuc: v3.add(C.nuc.c, [0.05, C.nuc.r * 0.95, 0.1]), nucl: C.nucl.c.slice(), ne: v3.add(C.nuc.c, v3.mul(v3.norm([-0.6, 0.5, 0.6]), C.nuc.r)),
      er: v3.add(C.nuc.c, v3.mul(erA || [-1, 0, 0], C.er.r[2])), golgi: v3.add(C.nuc.c, v3.mul(C.gdir, C.golgi.r[4] + 0.02)), mito: C.mitos[0].c.slice(),
      lyso: C.lysos[0].c.slice(), endo: C.endos[0].c.slice(), perox: C.peroxs[0].c.slice(), cytosk: C.mts[Math.floor(C.mts.length / 2)][6].slice(), centro: C.centro.slice() };
  }
  // (each skin's sphere segments [around, down] at a detail; a torus's pore [radial, tubular]; the centrosome's cylinder)
  const seg = (n, d, lo) => Math.max(lo, Math.round(n * d));
  const SEG = d => {
    d = d === undefined ? 0.5 : d;
    return { pm: [seg(128, d, 12), seg(80, d, 8)], nuc: [seg(96, d, 12), seg(64, d, 8)], nucl: [seg(48, d, 8), seg(32, d, 6)], er: [seg(80, d, 12), seg(56, d, 8)],
      golgi: [seg(64, d, 8), seg(10, d, 3)], mito: [seg(40, d, 8), seg(20, d, 6)], ball: [seg(28, d, 8), seg(18, d, 6)], pore: [seg(6, d, 3), seg(14, d, 6)], centro: [seg(12, d, 6), 1] };
  };
  // (three.js r128's triangles: a whole sphere 2w(h - 1), a cap from the pole 2wh - w, a torus 2rt, a closed cylinder 2rh + 2r)
  function tris(d, C) {
    C = C || model();
    const S = SEG(d), sp = ([w, h]) => 2 * w * (h - 1), t = {
      pm: sp(S.pm), nuc: sp(S.nuc), pores: C.pores.length * 2 * S.pore[0] * S.pore[1], nucl: sp(S.nucl), er: 3 * sp(S.er), golgi: 5 * (2 * S.golgi[0] * S.golgi[1] - S.golgi[0]),
      mito: 2 * C.mitos.length * sp(S.mito), lyso: C.lysos.length * sp(S.ball), endo: C.endos.length * sp(S.ball), perox: C.peroxs.length * sp(S.ball), centro: 2 * (2 * S.centro[0] * S.centro[1] + 2 * S.centro[0]) };
    t.all = Object.values(t).reduce((a, b) => a + b, 0);
    return t;
  }
  return { PLACES, ORGS, HINTS, HINT_AT, ix, org, hex, model, parse, spot, layout, moves, moveU, moveAt, anchors, SEG, tris, hash, rng };
})();
//#part PROTK
// ============================================================== PROTEINS ==
// (S2, 9 December 2026; tools/engine/SPEC.md, "Proteins (S2)") proteins as a standard, their data half: a story's proteins
// read from lines of text, each the structure file of its own models/ folder (tools/mol/build.py's .mol, its key the file's
// name), and a crowd of them packed in a cube, none overlapping. Generalised from ppicell's crowd (sets/crowd.js, its CROWD:
// tools/engine/test-protein.mjs proves PROTK.packer packs ppicell's cube again to the last bit); which proteins, their shares
// and the crowd's size are the story's. Plain JavaScript with no three.js (tools/engine/protk.mjs runs this very text in
// Node); the proteins drawn are protSet (e2_scene, the group @prot: one protein at three distances and the crowd at three
// distances, MOLC).
// PROTK.parse(text) -> [{ key, name, what, credit, share, syms }]: one protein a line, "key|name|what it does|credit|share"
//   with an optional sixth field, "|SYM SYM" (# starts a comment line): key the structure file's name (models/<key>.mol: a
//   lower-case letter, then up to 31 lower-case letters, digits, _ or -), its name and what it does in a few words, its credit
//   (where the structure comes from: "PDB 1UBQ (Vijay-Kumar et al., 1987)", the file's own credit), its share of a crowd (a
//   number above 0; the shares are taken relative to their sum), and the gene symbols it stands for in a cell story's lines
//   (CELLK.parse's SYM: the bridge to S1, PROTK.bySym). Throws, naming the line, on a line it cannot read (a | inside a field
//   among them), a key twice, a key an anchor of protSet names (centre, hero, sel, corner, chain<n>), more than 255 proteins
//   (a crowd's kinds are bytes)
// PROTK.PAL: the muted colours a crowd's kinds take in turn (ppicell's crowd's five first, in its order); PROTK.CHAINS: a
//   protein's chains' colours, near (each residue a ball)
// PROTK.rng(seed) -> () => a number in [0, 1): mulberry32, ppicell's crowd's
// PROTK.quat(x, y, z, out) -> out [x, y, z, w]: the turn of Euler angles x, y, z (radians, order XYZ) as three.js r128's
//   setFromEuler makes it, to the last bit; PROTK.turn(q, v, out) -> out: v turned by q as three.js r128's applyQuaternion
// PROTK.reach(balls) -> how far a molecule reaches from its middle: the largest |b| + r of its balls [[x, y, z, r], ...]
// PROTK.packer(o) -> { step(ms) -> true once done, done(), mols, arrays() }: a crowd packed a slice at a time (ms milliseconds a
//   call: a set's prep, 25 a load step), as ppicell packed its cube: the kinds largest first (by reach; a tie keeps the given
//   order), each molecule a random middle in the cube (its reach inside it) and a random turn (Euler angles, each 0 to 6.283),
//   kept where none of its balls comes nearer another's than tol times their two radii (a grid of cells two balls across),
//   a kind stopping at its share of want or after misses tries in a row; o: { kinds ([{ balls (its coarse balls, any unit:
//   the cube's), share, want (its count, over share) }]), side (the cube's side, the balls' unit), want (all the molecules),
//   tol (0.9), seed (23), misses (400), obst ([{ p: [x, y, z], r }]: room kept free, as the hero's place in the middle) }.
//   mols: [{ k (its kind's number), c [x, y, z] (its middle), q [x, y, z, w] (its turn), ph (a phase, 0 to 6.283) }] in the
//   order packed; arrays() -> { n, kind (Uint8Array), pos (Float32Array(3n)), quat (Float32Array(4n)), ph (Float32Array),
//   count (each kind's) }, what MOLC.make takes (pos scaled by the story). The same options give the same crowd, on every
//   device and at every seek: nothing in it is live
// PROTK.bySym(P, sym) -> the number of the protein that stands for a cell protein's symbol, -1 none
const PROTK = (() => {
  const PAL = [[0.55, 0.72, 0.6], [0.76, 0.7, 0.55], [0.78, 0.62, 0.72], [0.55, 0.62, 0.8], [0.66, 0.7, 0.76], [0.8, 0.6, 0.5], [0.5, 0.72, 0.76], [0.72, 0.72, 0.5]];
  const CHAINS = [[0.98, 0.7, 0.32], [0.4, 0.72, 0.98], [0.56, 0.9, 0.5], [0.94, 0.52, 0.82], [0.95, 0.9, 0.45], [0.55, 0.92, 0.9]];
  const KEY = /^[a-z][a-z0-9_-]{0,31}$/, SYM = /^[A-Za-z0-9][A-Za-z0-9.-]{0,19}$/, ANCHOR = /^(centre|hero|sel|corner|chain\d+)$/;
  function parse(text) {
    const out = [], seen = new Set();
    String(text == null ? '' : text).split('\n').forEach((raw, li) => {
      const l = raw.trim();
      if (!l || l[0] === '#') return;
      const at = `line ${li + 1} ("${l.length > 70 ? l.slice(0, 67) + '...' : l}")`, f = l.split('|').map(s => s.trim()), bad = m => { throw new Error(`PROTK.parse: ${at}: ${m}`); };
      if (f.length < 5 || f.length > 6) bad('five or six fields with | between them, key|name|what it does|credit|share, then |SYM SYM if it stands for cell proteins (so no | inside a field)');
      const [key, name, what, credit, sh, syms] = f;
      if (!KEY.test(key)) bad(`${key} is not a key: a lower-case letter, then up to 31 lower-case letters, digits, _ or - (its structure file is models/${key}.mol)`);
      if (ANCHOR.test(key)) bad(`${key} is a name protSet's anchors take for themselves (centre, hero, sel, corner, chain<n>): name its file otherwise`);
      if (seen.has(key)) bad(`${key} twice`);
      if (!name || !what || !credit) bad('its name, what it does and its credit (where its structure comes from) each say something');
      const share = Number(sh);
      if (!(share > 0) || !isFinite(share)) bad(`its share, ${sh || '(none)'}, is a number above 0 (its part of a crowd)`);
      const sy = (syms || '').split(/\s+/).filter(Boolean);
      for (const s of sy) if (!SYM.test(s)) bad(`${s} is not a gene symbol (letters and digits, as a cell story's lines name its proteins)`);
      seen.add(key);
      out.push({ key, name, what, credit, share, syms: sy });
    });
    if (out.length > 255) throw new Error(`PROTK.parse: ${out.length} proteins: at most 255 (a crowd's kinds are bytes)`);
    return out;
  }
  const rng = seed => { let s = seed | 0; return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  // (three.js r128's own arithmetic, in its order, so a turn here is the one ppicell's crowd made with THREE.Euler)
  function quat(x, y, z, out) {
    const l = Math.cos(x / 2), c = Math.cos(y / 2), h = Math.cos(z / 2), u = Math.sin(x / 2), d = Math.sin(y / 2), p = Math.sin(z / 2);
    out[0] = u * c * h + l * d * p; out[1] = l * d * h - u * c * p; out[2] = l * c * p + u * d * h; out[3] = l * c * h - u * d * p;
    return out;
  }
  function turn(q, v, out) {
    const e = v[0], n = v[1], i = v[2], r = q[0], s = q[1], a = q[2], o = q[3];
    const l = o * e + s * i - a * n, c = o * n + a * e - r * i, h = o * i + r * n - s * e, u = -r * e - s * n - a * i;
    out[0] = l * o + u * -r + c * -a - h * -s; out[1] = c * o + u * -s + h * -r - l * -a; out[2] = h * o + u * -a + l * -s - c * -r;
    return out;
  }
  // (a loop, no array made: the crowd's pick reads it per molecule; the same numbers as Math.max over them, NaN included)
  const reach = balls => { if (!balls || !balls.length) return 0; let r = -Infinity; for (const b of balls) r = Math.max(r, Math.hypot(b[0], b[1], b[2]) + b[3]); return r; };
  const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
  function packer(o) {
    o = o || {};
    const side = +o.side || 1, HALF = side / 2, TOL = o.tol === undefined ? 0.9 : o.tol, MISS = o.misses === undefined ? 400 : o.misses;
    const kinds = (o.kinds || []).map((k, ki) => ({ ki, balls: k.balls || [], reach: reach(k.balls), share: +k.share || 0, want: k.want }));
    const sum = kinds.reduce((t, k) => t + k.share, 0), norm = Math.abs(sum - 1) > 1e-9 && sum > 0 ? sum : 1;
    for (const k of kinds) if (k.want === undefined) k.want = k.balls.length ? Math.round((o.want || 0) * k.share / norm) : 0;
    const order = kinds.slice().sort((a, b) => b.reach - a.reach || a.ki - b.ki);
    const maxR = Math.max(1e-9, ...kinds.flatMap(k => k.balls.map(b => b[3]))), CW = 2 * maxR, obst = o.obst || [];
    const rnd = rng(o.seed === undefined ? 23 : o.seed);
    const st = { oi: 0, n: 0, tries: 0, done: false }, mols = [];
    let grid = new Map();
    const key = (a, b, c) => a + 2000 * b + 4e6 * c, cell = v => Math.floor((v + HALF) / CW);
    const Q = [0, 0, 0, 1], V = [0, 0, 0];
    function fits(pts) {
      for (const [x, y, z, r] of pts) {
        for (const b of obst) if (Math.hypot(b.p[0] - x, b.p[1] - y, b.p[2] - z) < TOL * (b.r + r)) return false;
        const gx = cell(x), gy = cell(y), gz = cell(z);
        for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (let dz = -1; dz <= 1; dz++) {
          for (const q of grid.get(key(gx + dx, gy + dy, gz + dz)) || []) if (Math.hypot(q[0] - x, q[1] - y, q[2] - z) < TOL * (q[3] + r)) return false;
        }
      }
      return true;
    }
    function step(ms) {
      const t0 = now();
      while (!st.done && now() - t0 < ms) {
        const k = order[st.oi];
        if (!k || st.n >= k.want || st.tries > MISS) { if (!k) { st.done = true; break; } st.oi++; st.n = 0; st.tries = 0; continue; }
        const room = HALF - k.reach, c = [0, 1, 2].map(() => (rnd() * 2 - 1) * room);
        quat(rnd() * 6.283, rnd() * 6.283, rnd() * 6.283, Q);
        const pts = k.balls.map(b => { V[0] = b[0]; V[1] = b[1]; V[2] = b[2]; turn(Q, V, V); return [c[0] + V[0], c[1] + V[1], c[2] + V[2], b[3]]; });
        if (!fits(pts)) { st.tries++; continue; }
        st.tries = 0; st.n++;
        mols.push({ k: k.ki, c, q: Q.slice(), ph: rnd() * 6.283 });
        for (const b of pts) {
          const g = key(cell(b[0]), cell(b[1]), cell(b[2]));
          if (!grid.has(g)) grid.set(g, []);
          grid.get(g).push(b);
        }
      }
      if (st.done) grid = null;
      return st.done;
    }
    function arrays() {
      const n = mols.length, kind = new Uint8Array(n), pos = new Float32Array(3 * n), quat4 = new Float32Array(4 * n), ph = new Float32Array(n), count = kinds.map(() => 0);
      mols.forEach((m, i) => { kind[i] = m.k; count[m.k]++; pos.set(m.c, 3 * i); quat4.set(m.q, 4 * i); ph[i] = m.ph; });
      return { n, kind, pos, quat: quat4, ph, count };
    }
    return { step, done: () => st.done, mols, arrays, kinds };
  }
  const bySym = (P, sym) => P.findIndex(p => p.syms.includes(sym));
  return { PAL, CHAINS, parse, rng, quat, turn, reach, packer, bySym };
})();
