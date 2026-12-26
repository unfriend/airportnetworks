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
  // when given, keeps only the links it says yes to (step 17: the kinds switched on, the other end not hidden). Of a pack,
  // its rows merged (ringSteps, below: V5), so a hub of 18,751 links gives its first 4,000 in about 0.1 to 0.3 ms in Node
  // once warm (1 to 1.4 ms its first call), not the 2 to 3 ms of every one of its links gathered and sorted (the 0.45 to
  // 1.1 ms V5 first wrote down counted NETD's lit neighbours gathered in a Set with it: tools/nets/SPEC.md, "Measured")
  function selLinks(G, nodes, k, w, ok) {
    if (G.sorted) {
      const L = Array.isArray(nodes) || ArrayBuffer.isView(nodes) ? nodes : Array.from(nodes), R = ringSteps(G, L, L.length, k, ok, w);
      R.step(Infinity);
      return R.out.slice(0, R.n);
    }
    const seen = new Set();
    for (const i of nodes) for (let x = G.ro[i], e = G.ro[i + 1]; x < e; x++) if (!ok || ok(G.re[x])) seen.add(G.re[x]);
    const list = Uint32Array.from(seen);
    return G.sorted ? list.sort().slice(0, k) : keep(w, k, list);
  }
  // the neighbours' links (V5, 9 December 2026: the second-degree links), a step at a time: of the nodes listed (from, nf of
  // them: NETD's lit neighbours of a selection), their strongest k links, each once, strongest first, leaving out those
  // ok(e, a, b) says no to: a the listed node whose row holds it, b its other end (NETD: a loop, a selected or hidden other
  // end, a kind the selection's switches leave out; a link in two listed rows is asked once, from the row it comes off
  // first). In a pack (sorted: each row strongest first) the rows merged through a heap of their places, so the k are found
  // in about k log nf steps, not the rows' whole length (a hub's 4,000 neighbours may hold most of the network's links), and
  // ok reads the other end beside the link in the row (rn), not the links' ends (e, a read across the whole network each);
  // a step takes at most `most` links off the rows, so a caller spreads a large one over frames. Else (no pack) every row's
  // links gathered and the k strongest kept (keep, by w), at once. o: { out (a Uint32Array of at least k), hk, hp, hu
  // (Uint32Arrays of at least nf: the heap's links, places and rows' nodes) }: the caller's own, so a selection makes nothing
  // but the stepper; else made. -> { out, n (found so far, out[0..n) strongest first), done, step(most) -> done }
  function ringSteps(G, from, nf, k, ok, w, o) {
    k = Math.max(0, k | 0); nf = Math.max(0, Math.min(nf | 0, from.length));
    const out = o && o.out && o.out.length >= k ? o.out : new Uint32Array(Math.max(1, k)), R = { out, n: 0, done: false, step: null };
    const fin = () => true;
    if (!k || !nf) { R.done = true; R.step = fin; return R; }
    const ro = G.ro, re = G.re, rn = G.rn;
    if (!G.sorted) {
      const asked = new Set(), yes = [];
      for (let q = 0; q < nf; q++) { const u = from[q]; for (let x = ro[u], e = ro[u + 1]; x < e; x++) { const l = re[x]; if (asked.has(l)) continue; asked.add(l); if (!ok || ok(l, u, rn[x])) yes.push(l); } }
      const kept = keep(w, k, Uint32Array.from(yes));
      out.set(kept); R.n = kept.length; R.done = true; R.step = fin;
      return R;
    }
    const buf = a => (o && o[a] && o[a].length >= nf ? o[a] : new Uint32Array(nf)), hk = buf('hk'), hp = buf('hp'), hu = buf('hu');
    let h = 0, last = -1;
    for (let q = 0; q < nf; q++) { const u = from[q], a = ro[u]; if (a < ro[u + 1]) { hk[h] = re[a]; hp[h] = a; hu[h] = u; h++; } }
    // (a min-heap by link index: a row's place sifted down to where its link, hk (re at its place, kept beside it so a
    // comparison reads no row), is no stronger than its children's)
    const down = i => {
      const v = hk[i], x = hp[i], y = hu[i];
      for (;;) {
        let c = 2 * i + 1;
        if (c >= h) break;
        if (c + 1 < h && hk[c + 1] < hk[c]) c++;
        if (hk[c] >= v) break;
        hk[i] = hk[c]; hp[i] = hp[c]; hu[i] = hu[c]; i = c;
      }
      hk[i] = v; hp[i] = x; hu[i] = y;
    };
    for (let i = (h >> 1) - 1; i >= 0; i--) down(i);
    // (each link taken off in rising order, so a link in two rows (both its ends listed) comes twice in a row: asked once)
    R.step = most => {
      for (let t = 0; h > 0 && R.n < k && t < most; t++) {
        const e = hk[0], x = hp[0], u = hu[0], b = rn[x];
        if (x + 1 < ro[u + 1]) { hk[0] = re[x + 1]; hp[0] = x + 1; } else if (--h > 0) { hk[0] = hk[h]; hp[0] = hp[h]; hu[0] = hu[h]; }
        if (h > 1) down(0);
        if (e === last) continue;
        last = e;
        if (!ok || ok(e, u, b)) out[R.n++] = e;
      }
      return (R.done = h === 0 || R.n >= k);
    };
    return R;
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
    selLinks, ringSteps, slots, pack, load, hash, hashing, verifier, grid, gridSteps, bundles, pageFor, SHARP };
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
//#part BODYK
// =================================================================== THE BODY ==
// (S3, 9 December 2026; tools/engine/SPEC.md, "The body (S3)") the body's data half, the first part of the group @body-data:
// the organs a body story may show, each placed by anatomy in lbi's standing figure (packages/lbi/src/sets/body.js: y up,
// the figure facing +z, the person's left +x, the feet at y -0.95, the crown at 0.82, every x slimmed as lbi slims it) with
// its model (ORGANK's), its body system, its size (the radius of its model's unit sphere) and its turn about the vertical
// (One thread, the zoom story, placed the eleven it shows so, packages/zoom/src/sets/person.js; the rest from micro's map of
// where each tissue lies, packages/micro/src/data/gen_data.mjs). Plain JS, no three.js: tools/engine/bodyk.mjs runs it in
// Node. BODYK: SYSTEMS ([key, name, colour]), ORGANS ([key, name, model, system, sex ('f', 'm' or ''), radius, turn, x, y,
// z, pair]: pair 0 one copy; 1 or -1 two, the first on the person's left (+x, where the table places it, the same side for
// every pair) and the second its mirror image at -x; -1 where the model is a right one (micro's kidney, its hilum facing +x
// in its own frame; its adrenal and ovary, drawn the same way), so the first copy is its mirror image and the second as it is),
// sysIx(key) (-1 none), byKey(key),
// parse(text) (the story's organs, one a line: key|name|what it does; a line it cannot read throws, naming the line),
// blobs(pos, k) (a model's pick spheres: k of them, [x, y, z, r] in its unit frame, from its vertices, the same on every
// device), ANCHORS (head, feet, chest, belly, injection, aorta: lbi's) and TALL (sole to crown, in the set's units)
const BODYK = (() => {
  // the systems, in the order the chips show them (the story's own: only those its organs belong to)
  const SYSTEMS = [
    ['nervous', 'Nerves', '#b694ff'], ['endocrine', 'Hormones', '#ffd34d'], ['breathing', 'Breathing', '#78d8ff'],
    ['circulation', 'Circulation', '#ff5a5a'], ['digestion', 'Digestion', '#ffa64d'], ['urinary', 'Urinary', '#5ad1b0'],
    ['reproductive', 'Reproductive', '#ff7ac8'], ['blood', 'Blood', '#7ee08a'], ['movement', 'Muscle', '#e0905a'], ['skin', 'Skin', '#f0d0b0'],
  ];
  const H = Math.PI / 2;
  // [key, name, model, system, sex, radius, turn (the model as it is), x, y, z, pair (0, 1, or -1: a right model)]
  const ORGANS = [
    ['brain', 'Brain', 'brain', 'nervous', '', 0.088, -H, 0, 0.745, 0, 0],
    ['pituitary', 'Pituitary gland', 'pituitary', 'endocrine', '', 0.012, 0, 0, 0.705, 0.01, 0],
    ['salivary', 'Salivary glands', 'salivary', 'digestion', '', 0.02, 0, 0, 0.645, 0.075, 0],
    ['thyroid', 'Thyroid', 'thyroid', 'endocrine', '', 0.03, 0, 0, 0.548, 0.045, 0],
    ['oesophagus', 'Oesophagus', 'esophagus', 'digestion', '', 0.12, 0, 0, 0.43, -0.03, 0],
    ['lungs', 'Lungs', 'lungs', 'breathing', '', 0.13, 0, 0, 0.35, -0.015, 0],
    ['heart', 'Heart', 'heart', 'circulation', '', 0.068, 0, 0.0405, 0.29, 0.06, 0],
    ['aorta', 'Aorta', 'artery', 'circulation', '', 0.075, -H, 0.01, 0.37, 0.005, 0],
    ['breasts', 'Breasts', 'breast', 'reproductive', '', 0.04, 0, 0.07, 0.36, 0.095, 1],
    ['liver', 'Liver', 'liver', 'digestion', '', 0.105, 0, -0.0459, 0.215, 0.025, 0],
    ['stomach', 'Stomach', 'stomach', 'digestion', '', 0.072, 0, 0.0765, 0.2, 0.05, 0],
    ['spleen', 'Spleen', 'spleen', 'blood', '', 0.05, 0, 0.108, 0.2, -0.056, 0],
    ['pancreas', 'Pancreas', 'pancreas', 'digestion', '', 0.072, 0, 0.027, 0.14, -0.008, 0],
    ['adrenals', 'Adrenal glands', 'adrenal', 'endocrine', '', 0.022, 0, 0.056, 0.155, -0.064, -1],
    ['kidneys', 'Kidneys', 'kidney', 'urinary', '', 0.058, 0, 0.0648, 0.098, -0.066, -1],
    ['intestine', 'Small intestine', 'smallint', 'digestion', '', 0.11, 0, -0.009, 0.02, 0.05, 0],
    ['colon', 'Colon', 'colon', 'digestion', '', 0.13, 0, 0, 0.03, 0.03, 0],
    ['marrow', 'Bone marrow', 'marrow', 'blood', '', 0.05, 0, 0.081, -0.005, -0.045, 1],
    ['bladder', 'Bladder', 'bladder', 'urinary', '', 0.045, 0, 0, -0.112, 0.045, 0],
    ['tubes', 'Fallopian tubes', 'fallopian', 'reproductive', 'f', 0.04, 0, 0.06, -0.04, 0, 1],
    ['ovaries', 'Ovaries', 'ovary', 'reproductive', 'f', 0.018, 0, 0.06, -0.06, 0, -1],
    ['uterus', 'Uterus', 'uterus', 'reproductive', 'f', 0.045, 0, 0, -0.07, 0.02, 0],
    ['cervix', 'Cervix', 'cervix', 'reproductive', 'f', 0.02, 0, 0, -0.1, 0.02, 0],
    ['vagina', 'Vagina', 'vagina', 'reproductive', 'f', 0.03, 0, 0, -0.13, 0.02, 0],
    ['prostate', 'Prostate', 'prostate', 'reproductive', 'm', 0.022, 0, 0, -0.15, 0.01, 0],
    ['testes', 'Testes', 'testis', 'reproductive', 'm', 0.022, 0, 0.03, -0.21, 0.06, 1],
    ['fat', 'Fat', 'adipose', 'skin', '', 0.04, 0, 0.1, -0.22, 0.04, 0],
    ['skin', 'Skin', 'skin', 'skin', '', 0.04, 0, 0.1, -0.7, 0.05, 0],
    ['muscle', 'Muscle', 'muscle', 'movement', '', 0.06, 0, 0.09, -0.62, -0.03, 0],
    ['nerve', 'Nerve', 'nerve', 'nervous', '', 0.05, 0, -0.09, -0.62, 0, 0],
  ];
  const BY = {}, SI = {};
  ORGANS.forEach(o => { BY[o[0]] = o; });
  SYSTEMS.forEach((s, i) => { SI[s[0]] = i; });
  const sysIx = key => (Object.prototype.hasOwnProperty.call(SI, key) ? SI[key] : -1);
  const byKey = key => (Object.prototype.hasOwnProperty.call(BY, key) ? BY[key] : null);
  // the story's organs, one a line: key (an organ of ORGANS) | name (the story's own word for it) | what it does. Blank lines
  // and lines from # are skipped; anything else it cannot read throws, naming the line: a key it does not know, a key
  // twice, a field empty or a field more or less
  function parse(text) {
    const out = [], seen = new Set();
    String(text == null ? '' : text).split('\n').forEach((raw, n) => {
      const l = raw.trim();
      if (!l || l[0] === '#') return;
      const f = l.split('|').map(s => s.trim()), at = `organs, line ${n + 1} ("${l.length > 48 ? l.slice(0, 45) + '...' : l}")`;
      if (f.length !== 3) throw new Error(`${at}: ${f.length} fields, not 3 (key|name|what it does)`);
      if (f.some(s => !s)) throw new Error(`${at}: a field is empty (key|name|what it does)`);
      const o = byKey(f[0]);
      if (!o) throw new Error(`${at}: no organ ${f[0]} (BODYK's: ${ORGANS.map(q => q[0]).join(' ')})`);
      if (seen.has(f[0])) throw new Error(`${at}: ${f[0]} twice`);
      seen.add(f[0]);
      out.push({ i: out.length, key: f[0], name: f[1], what: f[2], model: o[2], sys: o[3], sx: sysIx(o[3]), sex: o[4], r: o[5], turn: o[6], at: [o[7], o[8], o[9]], pair: !!o[10], flip: o[10] < 0 });
    });
    if (!out.length) throw new Error('organs: none (one a line: key|name|what it does)');
    return out;
  }
  // a model's pick spheres: k middles among its vertices (pos, its unit frame), the first the vertex furthest from its middle,
  // each next the furthest from those chosen, then moved to the mean of the vertices nearest each (eight rounds); each sphere
  // reaches nine in ten of its own vertices. A ray meets the organ where it meets one of them: no triangle walked
  function blobs(pos, k = 6) {
    const n = Math.floor(pos.length / 3);
    if (!n) return [];
    k = Math.max(1, Math.min(k, n));
    const C = [], d = new Float64Array(n).fill(Infinity), own = new Int32Array(n);
    let f = 0, fd = -1;
    for (let v = 0; v < n; v++) { const q = pos[3 * v] * pos[3 * v] + pos[3 * v + 1] * pos[3 * v + 1] + pos[3 * v + 2] * pos[3 * v + 2]; if (q > fd) { fd = q; f = v; } }
    for (let c = 0; c < k; c++) {
      C.push([pos[3 * f], pos[3 * f + 1], pos[3 * f + 2]]);
      let nf = 0, nd = -1;
      for (let v = 0; v < n; v++) {
        const x = pos[3 * v] - C[c][0], y = pos[3 * v + 1] - C[c][1], z = pos[3 * v + 2] - C[c][2], q = x * x + y * y + z * z;
        if (q < d[v]) d[v] = q;
        if (d[v] > nd) { nd = d[v]; nf = v; }
      }
      f = nf;
    }
    const near = () => {
      for (let v = 0; v < n; v++) {
        let b = 0, bd = Infinity;
        for (let c = 0; c < k; c++) { const x = pos[3 * v] - C[c][0], y = pos[3 * v + 1] - C[c][1], z = pos[3 * v + 2] - C[c][2], q = x * x + y * y + z * z; if (q < bd) { bd = q; b = c; } }
        own[v] = b; d[v] = Math.sqrt(bd);
      }
    };
    for (let it = 0; it < 8; it++) {
      near();
      const S = C.map(() => [0, 0, 0, 0]);
      for (let v = 0; v < n; v++) { const s = S[own[v]]; s[0] += pos[3 * v]; s[1] += pos[3 * v + 1]; s[2] += pos[3 * v + 2]; s[3]++; }
      S.forEach((s, c) => { if (s[3]) C[c] = [s[0] / s[3], s[1] / s[3], s[2] / s[3]]; });
    }
    near();
    return C.map((c, j) => {
      const r = [];
      for (let v = 0; v < n; v++) if (own[v] === j) r.push(d[v]);
      r.sort((a, b) => a - b);
      return [c[0], c[1], c[2], r.length ? r[Math.min(r.length - 1, Math.floor(r.length * 0.9))] : 0];
    }).filter(b => b[3] > 0);
  }
  // lbi's anchors: the head, the feet, the chest and the belly (fronts), where the tracer goes in (the right forearm's vein)
  // and the aorta's arch
  const ANCHORS = { head: [0, 0.745, 0.04], feet: [0, -0.93, 0.05], chest: [0, 0.36, 0.11], belly: [0, 0.05, 0.11], injection: [-0.189, 0.83, 0.03], aorta: [0, 0.43, 0] };
  return { SYSTEMS, ORGANS, sysIx, byKey, parse, blobs, ANCHORS, TALL: 1.776 };
})();
//#part ORGANK
// (S3, 9 December 2026; tools/engine/SPEC.md, "The body (S3)") the organs' models, the second half of the group @body-data:
// micro's ORGAN3D (packages/micro/src/sets/organs.js) as a shared part, its models to the letter (29 organs and the bone
// marrow, each a signed distance field polygonised by surface nets, centred and scaled to a unit sphere), without its
// queue and its pictures (a story that wants those keeps micro's file). Plain JS, no three.js: tools/engine/bodyk.mjs runs
// it in Node. ORGANK: ids (the 29), extra (the marrow), idOf(name) (MICRO_DATA's names), geo(id) (a model now: { pos, nrm,
// col, idx, view }), lite(id) (a lighter copy), merged(list, opts) (one geometry's arrays, aSlot per model), shader(n, o)
// (the lit material's GLSL, uP[n] place and size, uQ[n] alpha, glow, turn, tint; o.tints a colour per model), build(list,
// ms) (those models, a slice at a time: true once all are), has(id), col(id) (a model's first colour, [r, g, b]),
// version(), names (MICRO_DATA's names -> model)
const ORGANK = (() => {
  const PI = Math.PI, hyp = (x, y, z = 0) => Math.sqrt(x * x + y * y + z * z), clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
  const hex = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16) / 255);
  // ------------------------------------------------------------ distance primitives (after Inigo Quilez)
  const sph = (cx, cy, cz, r) => (x, y, z) => hyp(x - cx, y - cy, z - cz) - r;
  // an ellipsoid (a close bound), turned by rz about z and then ry about y
  const ell = (cx, cy, cz, rx, ry, rz, rotZ = 0, rotY = 0) => {
    const cz0 = Math.cos(rotZ), sz0 = Math.sin(rotZ), cy0 = Math.cos(rotY), sy0 = Math.sin(rotY);
    return (x, y, z) => {
      let px = x - cx, py = y - cy, pz = z - cz;
      const qx = px * cy0 - pz * sy0, qz = px * sy0 + pz * cy0; px = qx; pz = qz;
      const ux = px * cz0 + py * sz0, uy = -px * sz0 + py * cz0;
      const a = ux / rx, b = uy / ry, c = pz / rz, k0 = Math.sqrt(a * a + b * b + c * c), k1 = Math.sqrt(a * a / (rx * rx) + b * b / (ry * ry) + c * c / (rz * rz));
      return k1 > 1e-9 ? k0 * (k0 - 1) / k1 : -Math.min(rx, ry, rz);
    };
  };
  // a cone with round ends from a (radius r1) to b (radius r2)
  const cone = (a, b, r1, r2) => {
    const ba = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l2 = ba[0] * ba[0] + ba[1] * ba[1] + ba[2] * ba[2], rr = r1 - r2, a2 = l2 - rr * rr, il2 = 1 / l2;
    return (x, y, z) => {
      const px = x - a[0], py = y - a[1], pz = z - a[2], yy = px * ba[0] + py * ba[1] + pz * ba[2], zz = yy - l2;
      const qx = px * l2 - ba[0] * yy, qy = py * l2 - ba[1] * yy, qz = pz * l2 - ba[2] * yy, x2 = qx * qx + qy * qy + qz * qz;
      const kk = Math.sign(rr) * rr * rr * x2;
      if (Math.sign(zz) * a2 * zz * zz > kk) return Math.sqrt(x2 + zz * zz * l2) * il2 - r2;
      if (Math.sign(yy) * a2 * yy * yy < kk) return Math.sqrt(x2 + yy * yy * l2) * il2 - r1;
      return (Math.sqrt(x2 * a2 * il2) + yy * rr) * il2 - r1;
    };
  };
  const cap = (a, b, r) => cone(a, b, r, r);
  // a tube through points [x, y, z, r] (smoothed: a Catmull-Rom curve sampled into round cones)
  const tube = (pts, sub = 3) => {
    const P = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
      for (let s = 0; s < sub; s++) {
        const t = s / sub, t2 = t * t, t3 = t2 * t;
        P.push([0, 1, 2, 3].map(c => 0.5 * (2 * p1[c] + (-p0[c] + p2[c]) * t + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * t2 + (-p0[c] + 3 * p1[c] - 3 * p2[c] + p3[c]) * t3)));
      }
    }
    P.push(pts[pts.length - 1]);
    // (each piece with a bounding sphere: a piece that cannot be nearer than the best so far is skipped)
    const C = [], B = [];
    for (let i = 0; i < P.length - 1; i++) {
      const a = P[i], b = P[i + 1];
      C.push(cone(a, b, a[3], b[3]));
      B.push([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, Math.sqrt((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2) / 2 + Math.max(a[3], b[3])]);
    }
    return (x, y, z) => {
      let d = 1e9;
      for (let i = 0; i < C.length; i++) {
        const q = B[i], dx = x - q[0], dy = y - q[1], dz = z - q[2];
        if (Math.sqrt(dx * dx + dy * dy + dz * dz) - q[3] >= d) continue;
        const v = C[i](x, y, z); if (v < d) d = v;
      }
      return d;
    };
  };
  // a rounded box (half sizes)
  const box = (cx, cy, cz, hx, hy, hz, r) => (x, y, z) => {
    const qx = Math.abs(x - cx) - hx + r, qy = Math.abs(y - cy) - hy + r, qz = Math.abs(z - cz) - hz + r;
    return hyp(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qy, qz), 0) - r;
  };
  const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
  const smax = (a, b, k) => -smin(-a, -b, k);
  const mirror = f => (x, y, z) => f(Math.abs(x), y, z);
  const scaleZ = (f, k) => (x, y, z) => f(x, y, z * k) / Math.max(1, k);
  // the bone marrow's frame (its bone built along y, then leant: its top to the right by 0.6 rad, then towards you by
  // 0.75): a point of the model's frame in the bone's, and a field written in the bone's frame read in the model's
  const BONE = (() => {
    const ca = Math.cos(0.6), sa = Math.sin(0.6), cb = Math.cos(0.75), sb = Math.sin(0.75);
    return (x, y, z) => { const y1 = y * cb + z * sb, z1 = -y * sb + z * cb; return [x * ca - y1 * sa, x * sa + y1 * ca, z1]; };
  })();
  const inBone = f => (x, y, z) => { const p = BONE(x, y, z); return f(p[0], p[1], p[2]); };

  // ------------------------------------------------------------ the organs
  // Each: parts [distance, colour, blend], optional cut (subtracted, with its blend), disp (a small displacement:
  // gyri, lobules, folds) and paint (stripes, layers). Local frame: x to the viewer's right, y up, z towards the
  // viewer; about [-1, 1]. Colours are natural (fresh tissue), a little brightened to read on the dark scene.
  const C = {
    flesh: '#c23a44', red: '#d4474f', vein: '#5b6bd2', pale: '#efe2d2', ureter: '#e8d2ad', yellow: '#f2d47e',
  };
  const ORG = {
    brain: { parts: [[ell(0.04, 0.16, 0, 0.92, 0.6, 0.7), '#e8b2b7'], [ell(0.22, -0.2, 0.05, 0.56, 0.3, 0.6), '#e8b2b7', 0.12],
      [ell(-0.62, -0.42, 0, 0.36, 0.24, 0.52), '#d49ba3', 0.06], [cone([-0.24, -0.34, 0], [-0.32, -0.92, 0], 0.12, 0.08), '#e6c2b6', 0.06]],
      cut: [[box(0, 0.5, 0, 1.2, 0.5, 0.022, 0.01), 0.04]],
      disp: (x, y, z) => (x > -0.4 || y > -0.1 ? 0.034 * Math.sin(8 * x + 2.2 * Math.sin(7 * y)) * Math.sin(8.5 * y + 2 * Math.sin(7 * z)) * Math.sin(7 * z + 1.7 * Math.sin(6 * x)) : 0.012 * Math.sin(40 * y)),
      view: [-15, 8], res: 28 },
    thyroid: { parts: [[ell(-0.42, 0.05, 0.12, 0.27, 0.6, 0.24, -0.25), '#b8424f'], [ell(0.42, 0.05, 0.12, 0.27, 0.6, 0.24, 0.25), '#b8424f'],
      [cap([-0.35, -0.22, 0.2], [0.35, -0.22, 0.2], 0.13), '#b8424f', 0.1], [cap([0, -1.0, -0.22], [0, 1.0, -0.22], 0.27), '#eadccf', 0.02]],
      paint: (x, y, z, c, part) => (part === 3 && Math.sin(y * 26) > 0.55 ? c.map(v => v * 0.8) : c), view: [-20, 10] },
    lungs: { parts: [[cone([-0.46, -0.48, 0], [-0.36, 0.56, 0], 0.44, 0.2), '#f19aa7', 0.25], [cone([0.46, -0.5, 0], [0.36, 0.52, 0], 0.42, 0.19), '#f19aa7', 0.25],
      [cap([0, 0.98, 0], [0, 0.28, 0], 0.1), C.pale, 0.05], [cap([0, 0.3, 0], [-0.3, 0.02, 0], 0.08), C.pale, 0.05], [cap([0, 0.3, 0], [0.3, 0.02, 0], 0.08), C.pale, 0.05]],
      cut: [[sph(0.18, -0.38, 0.25, 0.3), 0.1], [box(0, -0.1, 0, 0.1, 0.6, 0.6, 0.05), 0.12]],
      disp: (x, y, z) => 0.008 * Math.sin(30 * x) * Math.sin(30 * y), view: [-12, 6] },
    heart: { parts: [[ell(0.04, -0.14, 0.05, 0.5, 0.7, 0.48, 0.6), C.flesh], [cone([-0.12, 0.12, 0.08], [0.42, -0.68, 0.12], 0.46, 0.1), C.flesh, 0.18],
      [sph(-0.4, 0.34, -0.06, 0.31), '#b33748', 0.12], [sph(0.26, 0.42, -0.2, 0.28), '#b33748', 0.12],
      [tube([[-0.02, 0.3, -0.05, 0.17], [-0.02, 0.74, 0, 0.16], [0.2, 0.93, -0.02, 0.15], [0.42, 0.82, -0.12, 0.14], [0.5, 0.42, -0.28, 0.13]]), '#dd5a61', 0.06],
      [tube([[0.16, 0.24, 0.26, 0.15], [0.22, 0.6, 0.2, 0.14], [0.36, 0.74, 0.05, 0.12]]), '#6d77d6', 0.06],
      [cap([-0.38, 0.5, -0.08], [-0.38, 0.98, -0.08], 0.12), C.vein, 0.05]],
      view: [-10, 6] },
    liver: { parts: [[ell(-0.22, 0.04, 0, 0.88, 0.5, 0.56, -0.1), '#8e3b2d'], [ell(0.52, 0.12, 0.08, 0.5, 0.26, 0.4, 0.15), '#8e3b2d', 0.25],
      [ell(-0.12, -0.36, 0.38, 0.12, 0.2, 0.12, 0.4), '#6c9a46', 0.04]],
      cut: [[(x, y, z) => y + 0.3 - 0.22 * x, 0.18]], view: [-20, 18] },
    spleen: { parts: [[scaleZ(tube([[-0.55, -0.55, 0, 0.16], [-0.62, 0, 0, 0.3], [-0.3, 0.5, 0, 0.32], [0.2, 0.62, 0, 0.26], [0.6, 0.38, 0, 0.15]]), 1.6), '#7d3559']],
      disp: (x, y, z) => 0.012 * Math.sin(12 * x + 4 * y), view: [-15, 8] },
    pancreas: { parts: [[tube([[-0.8, -0.2, 0.05, 0.27], [-0.4, -0.06, 0, 0.22], [0.08, 0.04, 0, 0.19], [0.5, 0.18, -0.04, 0.16], [0.86, 0.34, -0.06, 0.12]]), '#e9b47c'],
      [tube([[-0.6, 0.38, 0.1, 0.12], [-1.0, 0.1, 0.12, 0.13], [-0.98, -0.42, 0.12, 0.13], [-0.5, -0.56, 0.12, 0.12], [-0.1, -0.42, 0.1, 0.11]]), '#e39790', 0.04]],
      disp: (x, y, z) => 0.032 * Math.sin(24 * x) * Math.sin(21 * y + 1) * Math.sin(23 * z + 2), view: [-10, 14] },
    kidney: { parts: [[(e => (h => (x, y, z) => smax(e(x, y, z), -h(x, y, z), 0.16))(sph(0.42, 0, 0, 0.27)))(ell(-0.1, 0, 0, 0.44, 0.72, 0.32)), '#9d3b37'], [tube([[0.22, 0, 0, 0.11], [0.4, -0.22, 0, 0.08], [0.36, -0.98, 0.02, 0.055]]), C.ureter, 0.06],
      [cap([0.2, 0.14, 0.02], [0.8, 0.18, 0.02], 0.065), C.red, 0.04], [cap([0.2, 0.04, 0.09], [0.8, 0.02, 0.12], 0.075), C.vein, 0.04]],
      view: [-10, 6] },
    adrenal: { parts: [[ell(0, 0.32, 0, 0.52, 0.36, 0.15), '#e8a63b'], [ell(-0.34, 0.06, 0, 0.3, 0.3, 0.15), '#e8a63b', 0.12], [ell(0.34, 0.06, 0, 0.3, 0.3, 0.15), '#e8a63b', 0.12],
      [ell(0, -0.6, -0.08, 0.52, 0.48, 0.32), '#9d3b37', 0.03]],
      disp: (x, y, z) => (y > -0.15 ? 0.018 * Math.sin(20 * x + 3) * Math.sin(18 * y) : 0), view: [-22, 14] },
    smallint: { parts: [[tube([[-0.7, 0.62, -0.1, 0.12], [-0.2, 0.74, 0.1, 0.12], [0.3, 0.56, 0.22, 0.12], [0.66, 0.66, -0.05, 0.12], [0.74, 0.3, 0.12, 0.12], [0.36, 0.24, -0.22, 0.12],
      [-0.08, 0.38, -0.1, 0.12], [-0.5, 0.26, 0.24, 0.12], [-0.78, 0.0, -0.06, 0.12], [-0.42, -0.14, -0.26, 0.12], [0.0, 0.0, 0.2, 0.12], [0.46, -0.08, 0.24, 0.12],
      [0.78, -0.32, -0.08, 0.12], [0.36, -0.46, -0.24, 0.12], [-0.06, -0.36, 0.1, 0.12], [-0.5, -0.5, 0.22, 0.12], [-0.7, -0.76, -0.1, 0.12], [-0.2, -0.84, 0.06, 0.12],
      [0.3, -0.78, 0.18, 0.12], [0.62, -0.66, 0.0, 0.12]], 3), '#ea9fa1']],
      disp: (x, y, z) => 0.006 * Math.sin(40 * x + 30 * y), view: [-14, 16] },
    colon: { parts: [[tube([[-0.62, -0.62, 0.05, 0.2], [-0.66, -0.1, 0, 0.19], [-0.6, 0.5, 0, 0.19], [-0.3, 0.68, 0.06, 0.18], [0.1, 0.6, 0.12, 0.18], [0.5, 0.66, 0.02, 0.17],
      [0.68, 0.4, 0, 0.16], [0.68, -0.2, 0, 0.16], [0.56, -0.62, 0.08, 0.15], [0.2, -0.56, 0.16, 0.14], [0.02, -0.74, 0.08, 0.13], [0, -1.0, 0, 0.12]], 5), '#d88a83'],
      [sph(-0.6, -0.78, 0.08, 0.17), '#d88a83', 0.1]],
      disp: (x, y, z) => 0.03 * Math.pow(Math.max(0, Math.sin((Math.abs(x) * 1.5 + y) * 15)), 2) - 0.012, view: [-10, 8] },
    muscle: { parts: [[cone([0, 0, 0], [0.05, 0.72, 0], 0.37, 0.11), '#c03b42', 0.25], [cone([0, 0, 0], [-0.05, -0.72, 0], 0.37, 0.11), '#c03b42', 0.25],
      [cap([0.05, 0.66, 0], [0.08, 1.0, 0], 0.07), C.pale, 0.05], [cap([-0.05, -0.66, 0], [-0.08, -1.0, 0], 0.07), C.pale, 0.05]],
      disp: (x, y, z) => (Math.abs(y) < 0.75 ? 0.014 * Math.sin(16 * Math.atan2(z, x)) : 0),
      paint: (x, y, z, c, part) => (part < 2 && Math.sin(16 * Math.atan2(z, x)) > 0.7 ? c.map(v => v * 0.82) : c), view: [-10, 6] },
    adipose: { parts: [[sph(0, 0, 0, 0.32), '#f5d98a'], [sph(0.42, 0.18, 0.05, 0.27), '#f5d98a', 0.07], [sph(-0.4, 0.2, -0.05, 0.28), '#f5d98a', 0.07], [sph(0.1, 0.5, 0.05, 0.25), '#f5d98a', 0.07],
      [sph(-0.2, -0.42, 0.1, 0.27), '#f5d98a', 0.07], [sph(0.36, -0.36, -0.05, 0.26), '#f5d98a', 0.07], [sph(-0.62, -0.18, 0.08, 0.22), '#f5d98a', 0.07], [sph(0.68, -0.08, 0.1, 0.21), '#f5d98a', 0.07],
      [sph(-0.28, 0.6, 0.0, 0.2), '#f5d98a', 0.07], [sph(0.15, 0.05, 0.38, 0.22), '#f5d98a', 0.07], [sph(-0.1, -0.1, -0.38, 0.25), '#f5d98a', 0.07],
      [tube([[-0.9, 0.7, 0.3, 0.035], [-0.4, 0.42, 0.35, 0.035], [0.1, 0.36, 0.42, 0.03], [0.5, 0.3, 0.32, 0.03]]), C.red, 0.02]], view: [-15, 10] },
    artery: { parts: [[tube([[-0.46, -0.95, 0.1, 0.19], [-0.46, 0.1, 0.1, 0.19], [-0.22, 0.58, 0, 0.18], [0.22, 0.58, -0.06, 0.17], [0.46, 0.15, -0.1, 0.16], [0.46, -0.95, -0.1, 0.15]]), '#d84a52'],
      [cap([-0.2, 0.6, 0], [-0.26, 1.0, 0], 0.075), '#d84a52', 0.06], [cap([0.0, 0.66, -0.03], [0.0, 1.0, -0.03], 0.065), '#d84a52', 0.06], [cap([0.18, 0.62, -0.05], [0.26, 1.0, -0.05], 0.065), '#d84a52', 0.06]],
      cut: [[(x, y, z) => y + 0.9, 0.02], [(x, y, z) => Math.max(hyp(x + 0.46, z - 0.1) - 0.1, y + 0.75), 0.02], [(x, y, z) => Math.max(hyp(x - 0.46, z + 0.1) - 0.08, y + 0.75), 0.02]],
      paint: (x, y, z, c) => (y < -0.86 ? hex('#f3d08a') : c), view: [-10, 14] },
    bladder: { parts: [[ell(0, 0.05, 0, 0.62, 0.55, 0.55), '#e6ad9c'], [cone([0, -0.42, 0], [0, -0.92, 0], 0.18, 0.07), '#e6ad9c', 0.12],
      [tube([[-0.42, 0.22, -0.22, 0.06], [-0.7, 0.6, -0.26, 0.055], [-0.74, 1.0, -0.26, 0.05]]), C.ureter, 0.05], [tube([[0.42, 0.22, -0.22, 0.06], [0.7, 0.6, -0.26, 0.055], [0.74, 1.0, -0.26, 0.05]]), C.ureter, 0.05]],
      cut: [[sph(0, 0.85, 0.1, 0.42), 0.25]], view: [-12, 12] },
    breast: { parts: [[ell(0, 0, 0, 0.74, 0.68, 0.5), '#f0c2aa'], [sph(0, -0.06, 0.49, 0.075), '#b8775f', 0.05], [box(0, 0, -0.12, 0.92, 0.88, 0.09, 0.04), '#e6b49c', 0.06]],
      cut: [[(x, y, z) => z + 0.05, 0.08]], paint: (x, y, z, c) => (z > 0.2 && hyp(x, y + 0.06) < 0.2 ? hex('#c98a70') : c), view: [-55, 10] },
    cervix: { parts: [[cap([0, 0.02, -0.45], [0, 0, 0.45], 0.5), '#e5a2ad'], [cone([0, 0.2, -0.55], [0, 0.42, -0.7], 0.5, 0.36), '#df8f9e', 0.15]],
      cut: [[ell(0, 0, 0.94, 0.16, 0.07, 0.16), 0.05]], paint: (x, y, z, c) => (z > 0.8 && hyp(x, y) < 0.24 ? hex('#cf7f8f') : c), view: [-25, 18] },
    esophagus: { parts: [[tube([[0, 1.0, 0, 0.21], [0.06, 0.4, 0.05, 0.21], [-0.04, -0.3, 0.02, 0.2], [0.08, -0.85, 0.06, 0.22], [0.25, -1.0, 0.1, 0.28]]), '#dc8a8c']],
      cut: [[(x, y, z) => 0.95 - y, 0.02], [(x, y, z) => Math.max(hyp(x, z) - 0.09 - 0.03 * Math.cos(6 * Math.atan2(z, x)), 0.82 - y), 0.02]],
      disp: (x, y, z) => 0.01 * Math.sin(30 * y), paint: (x, y, z, c) => (y > 0.9 && hyp(x, z) < 0.18 ? hex('#f0b8b8') : c), view: [-10, 28] },
    fallopian: { parts: [[tube([[-0.95, -0.38, 0, 0.09], [-0.45, 0.12, 0.05, 0.09], [0.1, 0.38, 0.05, 0.1], [0.55, 0.28, 0, 0.13]]), '#e8a3b7'],
      [cone([0.55, 0.28, 0], [0.82, -0.04, 0.05], 0.13, 0.28), '#e8a3b7', 0.08],
      ...[0, 1, 2, 3, 4, 5].map(k => { const a = -1.9 + k * 0.55; return [cap([0.86 + 0.18 * Math.cos(a), -0.08 + 0.18 * Math.sin(a), 0.05], [0.86 + 0.42 * Math.cos(a), -0.08 + 0.42 * Math.sin(a), 0.05 + 0.04 * Math.sin(3 * k)], 0.045), '#eab0c2', 0.04]; }),
      [ell(0.32, -0.42, 0.12, 0.24, 0.15, 0.15, 0.3), '#f1cbc3', 0.02]],
      cut: [[sph(0.92, -0.12, 0.12, 0.16), 0.05]], view: [-12, 10] },
    salivary: { parts: [[tube([[0, 0.95, 0, 0.06], [0, 0.45, 0, 0.055], [-0.1, 0.1, 0, 0.045]]), C.pale],
      ...[[-0.35, 0.3, 0.05], [0.3, 0.32, 0], [-0.1, 0.05, 0.25], [0.18, 0.02, -0.2], [-0.45, -0.1, -0.1], [0.45, -0.08, 0.12], [-0.2, -0.38, 0.12], [0.2, -0.4, -0.05],
        [0, -0.68, 0.06], [-0.5, -0.5, 0.0], [0.52, -0.46, 0.0], [0.05, 0.38, 0.22], [-0.08, -0.12, -0.32]].map(p => [sph(p[0], p[1], p[2], 0.21), '#e6b08c', 0.05])],
      disp: (x, y, z) => 0.012 * Math.sin(28 * x) * Math.sin(26 * y) * Math.sin(27 * z), view: [-15, 10] },
    nerve: { parts: [[(c => (x, y, z) => smax(c(x, y, z), x - 0.5, 0.03))(cap([-0.8, 0, 0], [0.7, 0, 0], 0.34)), '#e9cf86'],
      ...[[0, 0], [0.17, 0.05], [-0.15, 0.1], [0.05, -0.17], [-0.12, -0.12], [0.16, -0.12], [0.02, 0.18]].map(([py, pz]) => [cap([0.2, py, pz], [0.84, py * 1.1, pz * 1.1], 0.085), '#f6ebbe', 0.01])],
      view: [-34, 12] },
    ovary: { parts: [[ell(0, 0, 0, 0.78, 0.48, 0.44, 0.15), '#f0c2bc'], ...[[0.35, 0.3, 0.2, 0.15], [-0.4, 0.26, 0.18, 0.12], [0.05, 0.36, 0.28, 0.1], [-0.15, -0.18, 0.4, 0.13], [0.5, -0.12, 0.3, 0.11], [-0.6, -0.02, 0.22, 0.09]]
      .map(p => [sph(p[0], p[1], p[2], p[3]), '#f8d9cf', 0.06])], paint: (x, y, z, c) => (hyp(x + 0.3, y + 0.25, z - 0.25) < 0.16 ? hex('#fbf0e4') : c), view: [-15, 12] },
    pituitary: { parts: [[sph(0, -0.3, 0.16, 0.42), '#d8858d'], [sph(0, -0.22, -0.26, 0.3), '#ead0b6', 0.1], [cone([0, 0.04, -0.18], [0, 0.98, -0.08], 0.13, 0.08), '#ead0b6', 0.1]],
      view: [-55, 12] },
    prostate: { parts: [[cone([0, 0.3, 0], [0, -0.55, 0.05], 0.62, 0.24), '#cf8e7e', 0.15], [cap([0, 1.0, 0], [0, -1.0, 0.06], 0.09), C.pale, 0.04],
      [ell(-0.46, 0.56, -0.32, 0.33, 0.14, 0.14, 0.5), '#e0b48f', 0.05], [ell(0.46, 0.56, -0.32, 0.33, 0.14, 0.14, -0.5), '#e0b48f', 0.05]],
      disp: (x, y, z) => 0.015 * Math.sin(12 * x) * Math.sin(14 * y), view: [-14, 12] },
    skin: { parts: [[box(0, -0.18, 0, 0.86, 0.52, 0.6, 0.06), '#f2aba2'],
      ...[[-0.5, 0.1], [-0.1, -0.25], [0.25, 0.2], [0.55, -0.2]].map(([px, pz]) => [cap([px, -0.05, pz], [px + 0.2, 0.7, pz + 0.12], 0.022), '#4a3a32', 0.005])],
      disp: (x, y, z) => (y > 0.2 ? 0.03 * Math.sin(9 * x) * Math.sin(7 * z) : 0),
      paint: (x, y, z, c, part) => (part > 0 ? c : y > 0.26 ? hex('#e9be97') : y < -0.32 ? (Math.sin(20 * x) * Math.sin(20 * z) > 0.2 ? hex('#f6dd8c') : hex('#efcf78')) : c), view: [-25, 22] },
    stomach: { parts: [[tube([[-0.18, 1.0, 0, 0.1], [-0.08, 0.72, 0, 0.17], [0.25, 0.64, 0, 0.42], [0.22, 0.12, 0, 0.46], [0.04, -0.36, 0, 0.38], [-0.36, -0.56, 0, 0.27], [-0.7, -0.42, 0, 0.14], [-0.92, -0.2, 0, 0.12]]), '#e39498']],
      disp: (x, y, z) => 0.006 * Math.sin(30 * x + 20 * y), view: [-10, 6] },
    testis: { parts: [[ell(0, 0, 0, 0.42, 0.62, 0.45, -0.15), '#f0d4c6'], [tube([[0.32, 0.62, -0.08, 0.14], [0.46, 0.2, -0.26, 0.11], [0.4, -0.36, -0.26, 0.1], [0.24, -0.66, -0.14, 0.08]]), '#d79a95', 0.06],
      [tube([[0.24, -0.66, -0.14, 0.05], [0.4, -0.5, -0.36, 0.05], [0.42, 0.2, -0.45, 0.05], [0.32, 1.0, -0.4, 0.05]]), '#e8cfae', 0.03]], view: [-40, 8] },
    uterus: { parts: [[scaleZ(cone([0, 0.32, 0], [0, -0.52, 0], 0.5, 0.22), 1.35), '#e38e9c', 0.2], [cap([0, -0.5, 0], [0, -0.86, 0], 0.18), '#e7a2ad', 0.08],
      [tube([[-0.4, 0.5, 0, 0.07], [-0.72, 0.6, 0, 0.06], [-0.95, 0.38, 0.02, 0.06], [-0.92, 0.14, 0.04, 0.1]]), '#ecaabd', 0.05],
      [tube([[0.4, 0.5, 0, 0.07], [0.72, 0.6, 0, 0.06], [0.95, 0.38, 0.02, 0.06], [0.92, 0.14, 0.04, 0.1]]), '#ecaabd', 0.05],
      [ell(-0.66, 0.16, 0.06, 0.18, 0.12, 0.12, 0.4), '#f2cdc4', 0.02], [ell(0.66, 0.16, 0.06, 0.18, 0.12, 0.12, -0.4), '#f2cdc4', 0.02]], view: [-12, 10] },
    vagina: { parts: [[scaleZ(cone([0, 0.62, 0], [0, -0.86, 0], 0.3, 0.36), 1.3), '#e39aa5', 0.1], [sph(0, 0.72, 0, 0.3), '#e5a2ad', 0.1]],
      cut: [[(x, y, z) => y + 0.95, 0.02], [(x, y, z) => Math.max(hyp(x, z * 1.8) - 0.16, y + 0.7), 0.04]],
      disp: (x, y, z) => 0.014 * Math.sin(34 * y), paint: (x, y, z, c, part) => (part === 1 && y > 0.85 && hyp(x, z) < 0.08 ? hex('#c9737f') : c), view: [-20, 22] },
    // (extra: not one of MICRO_DATA's organs, so not in ids, the queue or the gallery's count: built only when asked for)
    // the bone marrow, for the PET story's network: a short piece of a long bone (its knee end whole, two knuckles
    // capped with cartilage), cut through at the other end, where the red marrow shows inside a ring of hard bone,
    // sunk a little; built along the bone's axis (BONE: the room's frame into the bone's), then leant to show the cut
    marrow: { extra: true, parts: [[inBone(cone([0, -0.25, 0], [0, 0.2, 0], 0.17, 0.13)), '#e6d9bf'], [inBone(cone([0, 0.2, 0], [0, 0.74, 0], 0.13, 0.17)), '#e6d9bf', 0.12],
      [inBone(ell(-0.16, -0.46, 0.04, 0.17, 0.16, 0.2)), '#ecdfc6', 0.12], [inBone(ell(0.16, -0.46, 0.04, 0.17, 0.16, 0.2)), '#ecdfc6', 0.12]],
      cut: [[inBone((x, y, z) => 0.62 - y), 0.04]],
      // (the marrow sunk a little into the cut: a shallow dish, smooth, so no wall thinner than the grid)
      disp: inBone((x, y, z) => (y > 0.42 ? 0.045 * Math.max(0, 1 - (x * x + z * z) / 0.011) * clamp((y - 0.42) / 0.16, 0, 1) : 0)),
      paint: (x, y, z, c) => {
        const [bx, by, bz] = BONE(x, y, z), r = hyp(bx, bz);
        // the marrow: red, with the pale lace of spongy bone through it; the cut ring and the cartilage paler than the shaft
        if (by > 0.48 && r < 0.104) return Math.sin(52 * bx + 5 * Math.sin(31 * bz)) * Math.sin(49 * bz + 4 * Math.sin(29 * bx)) > 0.45 ? hex('#e7b49c') : hex(r < 0.07 ? '#a5212f' : '#c22f3e');
        if (by > 0.575) return hex('#f6eedc');
        if (by < -0.52) return hex('#e9eef0');
        return c;
      }, view: [-15, 10], res: 34 },
  };
  // MICRO_DATA's organs by name -> model
  const BYNAME = { 'adipose': 'adipose', 'adrenal gland': 'adrenal', 'artery': 'artery', 'bladder': 'bladder', 'brain': 'brain', 'breast': 'breast', 'cervix': 'cervix',
    'colon': 'colon', 'esophagus': 'esophagus', 'fallopian tube': 'fallopian', 'heart': 'heart', 'kidney': 'kidney', 'liver': 'liver', 'lung': 'lungs',
    'minor salivary gland': 'salivary', 'muscle': 'muscle', 'nerve': 'nerve', 'ovary': 'ovary', 'pancreas': 'pancreas', 'pituitary': 'pituitary',
    'prostate': 'prostate', 'skin': 'skin', 'small intestine': 'smallint', 'spleen': 'spleen', 'stomach': 'stomach', 'testis': 'testis', 'thyroid': 'thyroid',
    'uterus': 'uterus', 'vagina': 'vagina' };
  const ids = Object.keys(ORG).filter(id => !ORG[id].extra), extra = Object.keys(ORG).filter(id => ORG[id].extra);
  const idOf = name => BYNAME[String(name || '').trim().toLowerCase()] || null;
  for (const id in ORG) { const o = ORG[id]; o.parts = o.parts.map(p => ({ f: p[0], c: hex(p[1]), k: p[2] || 0.06 })); o.cut = (o.cut || []).map(c => ({ f: c[0], k: c[1] })); }

  // the field, and the colour where a point lies (the nearest part's, blended softly near seams)
  const dv = new Float64Array(24);
  function field(o, x, y, z) {
    const P = o.parts;
    let d = 1e9;
    for (let i = 0; i < P.length; i++) { const v = P[i].f(x, y, z); dv[i] = v; d = i ? smin(d, v, P[i].k) : v; }
    for (const c of o.cut) d = smax(d, -c.f(x, y, z), c.k);
    return o.disp ? d + o.disp(x, y, z) : d;
  }
  let fieldLast = 0;
  function colourAt(o, x, y, z) {
    fieldLast = field(o, x, y, z);
    const P = o.parts;
    let m = 1e9, mi = 0;
    for (let i = 0; i < P.length; i++) if (dv[i] < m) { m = dv[i]; mi = i; }
    const c = [0, 0, 0];
    let ws = 0;
    for (let i = 0; i < P.length; i++) { const w = Math.exp(-(dv[i] - m) / 0.025); ws += w; for (let q = 0; q < 3; q++) c[q] += P[i].c[q] * w; }
    let col = c.map(v => v / ws);
    if (o.paint) col = o.paint(x, y, z, col, mi);
    return col;
  }

  // ------------------------------------------------------------ surface nets
  // a coarse pass finds the box the organ fills; then a grid of about RES cells along its longest side is sampled,
  // each cell the surface crosses gets a vertex (the mean of the crossings, pulled onto the surface), and a quad joins
  // the four cells round every crossed grid edge. Normals from the field's gradient; colours darkened in creases (how
  // far the field stays below the distance a little way out along the normal)
  const MESH = {};
  function* polygonise(id, RES = ORG[id].res || 24) {
    const o = ORG[id], f = (x, y, z) => field(o, x, y, z);
    // (the coarse grid's values also spare the fine grid: a fine point in a coarse cell far from the surface takes its sign)
    const cg = 16, ch = 2.4 / cg, c1 = cg + 1, CF = new Float32Array(c1 * c1 * c1), lo = [9, 9, 9], hi = [-9, -9, -9];
    for (let i = 0; i <= cg; i++) for (let j = 0; j <= cg; j++) for (let k = 0; k <= cg; k++) {
      const x = -1.2 + i * ch, y = -1.2 + j * ch, z = -1.2 + k * ch, d = CF[(i * c1 + j) * c1 + k] = f(x, y, z);
      if (d < ch) { const p = [x, y, z]; for (let q = 0; q < 3; q++) { lo[q] = Math.min(lo[q], p[q] - ch); hi[q] = Math.max(hi[q], p[q] + ch); } }
      if (k === cg) yield;   // (a row at a time: a whole pass of an intricate organ took up to 0.1 s)
    }
    const far = new Int8Array(cg * cg * cg), M = 1.9 * ch;
    for (let i = 0; i < cg; i++) for (let j = 0; j < cg; j++) for (let k = 0; k < cg; k++) {
      let s = 0;
      for (let c = 0; c < 8; c++) { const v = CF[((i + (c & 1)) * c1 + j + (c >> 1 & 1)) * c1 + k + (c >> 2 & 1)]; s += v > M ? 1 : v < -M ? -1 : 0; }
      far[(i * cg + j) * cg + k] = s === 8 ? 1 : s === -8 ? -1 : 0;
    }
    const h = Math.max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / RES;
    const nx = Math.ceil((hi[0] - lo[0]) / h) + 2, ny = Math.ceil((hi[1] - lo[1]) / h) + 2, nz = Math.ceil((hi[2] - lo[2]) / h) + 2;
    for (let q = 0; q < 3; q++) lo[q] -= h * 0.5;
    const F = new Float32Array(nx * ny * nz), id3 = (i, j, k) => (i * ny + j) * nz + k, cc = v => Math.min(cg - 1, Math.max(0, Math.floor((v + 1.2) / ch)));
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) for (let k = 0; k < nz; k++) {
      const x = lo[0] + i * h, y = lo[1] + j * h, z = lo[2] + k * h, fr = far[(cc(x) * cg + cc(y)) * cg + cc(z)];
      F[id3(i, j, k)] = fr ? fr * M : f(x, y, z);
      if (k === nz - 1) yield;   // (a row at a time, so a slice of 3 ms stays near 3 ms)
    }
    const VI = new Int32Array(nx * ny * nz).fill(-1), P = [], N = [], Cl = [];
    const EG = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], cv = new Float64Array(8), e = 0.004;
    for (let i = 0; i < nx - 1; i++) for (let j = 0; j < ny - 1; j++) for (let k = 0; k < nz - 1; k++) {
      let neg = 0;
      for (let c = 0; c < 8; c++) { cv[c] = F[id3(i + (c & 1), j + (c >> 1 & 1), k + (c >> 2 & 1))]; if (cv[c] < 0) neg++; }
      if (neg === 0 || neg === 8) continue;
      let sx = 0, sy = 0, sz = 0, ne = 0;
      for (const [a, b] of EG) {
        if ((cv[a] < 0) === (cv[b] < 0)) continue;
        const t = cv[a] / (cv[a] - cv[b]);
        sx += (a & 1) + ((b & 1) - (a & 1)) * t; sy += (a >> 1 & 1) + ((b >> 1 & 1) - (a >> 1 & 1)) * t; sz += (a >> 2 & 1) + ((b >> 2 & 1) - (a >> 2 & 1)) * t; ne++;
      }
      let x = lo[0] + (i + sx / ne) * h, y = lo[1] + (j + sy / ne) * h, z = lo[2] + (k + sz / ne) * h;
      // (the gradient from four samples on a tetrahedron; the colour from the value's own evaluation; one look outwards
      // for the creases)
      const col = colourAt(o, x, y, z), d = fieldLast;
      const a = f(x + e, y - e, z - e), b = f(x - e, y - e, z + e), c = f(x - e, y + e, z - e), w = f(x + e, y + e, z + e);
      const gx = a - b - c + w, gy = -a - b + c + w, gz = -a + b - c + w, gl = hyp(gx, gy, gz) || 1;
      const nxv = gx / gl, nyv = gy / gl, nzv = gz / gl, pull = clamp(d, -h * 0.5, h * 0.5);
      x -= nxv * pull; y -= nyv * pull; z -= nzv * pull;
      const oc = Math.max(0, 0.14 - f(x + nxv * 0.14, y + nyv * 0.14, z + nzv * 0.14));
      const ko = clamp(1 - 4.6 * oc, 0.42, 1);
      VI[id3(i, j, k)] = P.length / 3; P.push(x, y, z); N.push(nxv, nyv, nzv); Cl.push(col[0] * ko, col[1] * ko, col[2] * ko);
      if (P.length % 60 === 0) yield;
    }
    const I = [];
    const quad = (a, b, c, d, dir, axis) => {
      if (a < 0 || b < 0 || c < 0 || d < 0) return;
      // wound to face out: compare the quad's normal with the crossing's direction
      const ux = P[3 * c] - P[3 * a], uy = P[3 * c + 1] - P[3 * a + 1], uz = P[3 * c + 2] - P[3 * a + 2], vx = P[3 * d] - P[3 * b], vy = P[3 * d + 1] - P[3 * b + 1], vz = P[3 * d + 2] - P[3 * b + 2];
      const n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx][axis];
      if (n * dir >= 0) I.push(a, b, c, a, c, d); else I.push(a, c, b, a, d, c);
    };
    for (let i = 1; i < nx - 1; i++) for (let j = 1; j < ny - 1; j++) for (let k = 1; k < nz - 1; k++) {
      if (k === 1 && j === 1) yield;   // (a plane at a time: v136, the quads went in one go, 1 to 2 ms)
      const v0 = F[id3(i, j, k)];
      if (i < nx - 1 && (v0 < 0) !== (F[id3(i + 1, j, k)] < 0)) quad(VI[id3(i, j - 1, k - 1)], VI[id3(i, j, k - 1)], VI[id3(i, j, k)], VI[id3(i, j - 1, k)], v0 < 0 ? 1 : -1, 0);
      if (j < ny - 1 && (v0 < 0) !== (F[id3(i, j + 1, k)] < 0)) quad(VI[id3(i - 1, j, k - 1)], VI[id3(i - 1, j, k)], VI[id3(i, j, k)], VI[id3(i, j, k - 1)], v0 < 0 ? 1 : -1, 1);
      if (k < nz - 1 && (v0 < 0) !== (F[id3(i, j, k + 1)] < 0)) quad(VI[id3(i - 1, j - 1, k)], VI[id3(i, j - 1, k)], VI[id3(i, j, k)], VI[id3(i - 1, j, k)], v0 < 0 ? 1 : -1, 2);
    }
    // centred and scaled to fit a unit sphere
    let cx = 0, cy = 0, cz = 0, r = 0;
    const nv = P.length / 3;
    for (let v = 0; v < nv; v++) { cx += P[3 * v]; cy += P[3 * v + 1]; cz += P[3 * v + 2]; }
    cx /= nv || 1; cy /= nv || 1; cz /= nv || 1;
    for (let v = 0; v < nv; v++) r = Math.max(r, hyp(P[3 * v] - cx, P[3 * v + 1] - cy, P[3 * v + 2] - cz));
    const pos = new Float32Array(P.length);
    for (let v = 0; v < nv; v++) { pos[3 * v] = (P[3 * v] - cx) / r; pos[3 * v + 1] = (P[3 * v + 1] - cy) / r; pos[3 * v + 2] = (P[3 * v + 2] - cz) / r; }
    return { pos, nrm: new Float32Array(N), col: new Float32Array(Cl), idx: I.length > 65535 ? new Uint32Array(I) : new Uint16Array(I), view: o.view || [-15, 10] };
  }
  // a model now (finishing one under way), or built ahead between frames, in slices of at most ms milliseconds
  const JOB = {};
  const run = (id, until) => {
    const g = JOB[id] || (JOB[id] = polygonise(id));
    for (;;) { const r = g.next(); if (r.done) { MESH[id] = r.value; delete JOB[id]; return true; } if (performance.now() > until) return false; }
  };
  const geo = id => (!ORG[id] ? null : MESH[id] || (run(id, Infinity), MESH[id]));
  let ver = 0;
  // another story's own list (the PET story's network, the marrow among them): those not built yet, in slices of at most
  // ms milliseconds, without the queue or the pictures; true once all are
  function build(list, ms) {
    const until = performance.now() + ms;
    for (const id of list) if (ORG[id] && !MESH[id]) { if (!run(id, until)) return false; ver++; }
    return true;
  }
  const has = id => !!MESH[id];

  // ------------------------------------------------------------ a lighter copy, for where a model is small on screen
  // (the atlas's 40 plates): its vertices merged on a grid twice as coarse as it was built on (vertex clustering: the
  // mean place, colour and normal of each cell's vertices; triangles that collapse are dropped), about a third of its
  // triangles. Made once, on first use, from the built model (no new field evaluations)
  const LITE = {};
  function lite(id) {
    if (LITE[id]) return LITE[id];
    const g = geo(id);
    if (!g) return null;
    const cs = 4 / ((ORG[id] && ORG[id].res) || 24), nv = g.pos.length / 3, to = new Int32Array(nv), cell = new Map(), P = [], N = [], C = [], W = [];
    const ix = v => Math.floor((v + 1.5) / cs);
    for (let v = 0; v < nv; v++) {
      const k = ix(g.pos[3 * v]) + 64 * (ix(g.pos[3 * v + 1]) + 64 * ix(g.pos[3 * v + 2]));
      let j = cell.get(k);
      if (j === undefined) { j = W.length; cell.set(k, j); P.push(0, 0, 0); N.push(0, 0, 0); C.push(0, 0, 0); W.push(0); }
      for (let q = 0; q < 3; q++) { P[3 * j + q] += g.pos[3 * v + q]; N[3 * j + q] += g.nrm[3 * v + q]; C[3 * j + q] += g.col[3 * v + q]; }
      W[j]++; to[v] = j;
    }
    for (let j = 0; j < W.length; j++) {
      const nl = hyp(N[3 * j], N[3 * j + 1], N[3 * j + 2]) || 1;
      for (let q = 0; q < 3; q++) { P[3 * j + q] /= W[j]; C[3 * j + q] /= W[j]; N[3 * j + q] /= nl; }
    }
    const I = [], seen = new Set();
    for (let i = 0; i < g.idx.length; i += 3) {
      const a = to[g.idx[i]], b = to[g.idx[i + 1]], c = to[g.idx[i + 2]];
      if (a === b || b === c || a === c) continue;
      const lo = Math.min(a, b, c), hi = Math.max(a, b, c), key = (lo * W.length + (a + b + c - lo - hi)) * W.length + hi;   // (a number, not a sorted string: 3 times quicker)
      if (seen.has(key)) continue;
      seen.add(key); I.push(a, b, c);
    }
    return (LITE[id] = { pos: new Float32Array(P), nrm: new Float32Array(N), col: new Float32Array(C), idx: W.length > 65535 ? new Uint32Array(I) : new Uint16Array(I), view: g.view });
  }

  // ------------------------------------------------------------ one geometry for several models
  // aSlot: which model (its index in the list); the material places, turns and lights each (shader(n)); opts.lite: the
  // lighter copies
  function merged(list, opts = {}) {
    const one = opts.lite ? lite : geo;
    const G = list.map(id => one(id) || one('stomach'));
    const nv = G.reduce((s, g) => s + g.pos.length / 3, 0), ni = G.reduce((s, g) => s + g.idx.length, 0);
    const pos = new Float32Array(nv * 3), nrm = new Float32Array(nv * 3), col = new Float32Array(nv * 3), slot = new Float32Array(nv), idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
    let v0 = 0, i0 = 0;
    G.forEach((g, s) => {
      pos.set(g.pos, 3 * v0); nrm.set(g.nrm, 3 * v0); col.set(g.col, 3 * v0); slot.fill(s, v0, v0 + g.pos.length / 3);
      for (let i = 0; i < g.idx.length; i++) idx[i0 + i] = g.idx[i] + v0;
      v0 += g.pos.length / 3; i0 += g.idx.length;
    });
    return { pos, nrm, col, slot, idx, tris: ni / 3 };
  }
  // GLSL for a lit material over a merged geometry: uP[n] place (xyz) and size (w), uQ[n] alpha (x), glow (y), turn (z,
  // radians about y), and how far the model takes its level colour uTint (w). Light from over the viewer's left shoulder.
  // o.tints: a colour per model instead (uT[n], the PET story's network: each organ in its own colour)
  function shader(n, o = {}) {
    const tint = o.tints ? 'uT[s]' : 'uTint';
    return {
      vertex: `
attribute vec3 aCol; attribute float aSlot;
uniform vec4 uP[${n}], uQ[${n}]; uniform vec3 ${o.tints ? `uT[${n}]` : 'uTint'};
varying vec3 vC, vN, vV; varying float vA, vG;
void main() {
  int s = int(aSlot + 0.5);
  vec4 P = uP[s], Q = uQ[s];
  float c = cos(Q.z), sn = sin(Q.z);
  vec3 p = vec3(position.x * c + position.z * sn, position.y, -position.x * sn + position.z * c);
  vec3 nr = vec3(normal.x * c + normal.z * sn, normal.y, -normal.x * sn + normal.z * c);
  vec4 mv = modelViewMatrix * vec4(P.xyz + p * P.w, 1.0);
  vN = normalize(normalMatrix * nr); vV = -mv.xyz;
  vC = mix(aCol, ${tint} * (0.55 + 0.45 * dot(aCol, vec3(0.33))), Q.w); vA = Q.x; vG = Q.y;
  gl_Position = projectionMatrix * mv;
  if (Q.x < 0.004 || P.w < 1e-4) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}`,
      fragment: `
uniform float uA;
varying vec3 vC, vN, vV; varying float vA, vG;
void main() {
  float a = vA * uA;
  if (a < 0.01) discard;
  vec3 n = normalize(vN), v = normalize(vV), l = normalize(vec3(-0.45, 0.6, 0.65));
  if (dot(n, v) < 0.0) n = -n;
  float df = max(dot(n, l), 0.0), hemi = 0.5 + 0.5 * n.y, fr = pow(1.0 - max(dot(n, v), 0.0), 2.4), sp = pow(max(dot(reflect(-l, n), v), 0.0), 28.0);
  vec3 col = vC * (0.26 + 0.24 * hemi + 0.72 * df) + mix(vC, vec3(1.0), 0.6) * fr * (0.35 + 0.6 * vG) + vec3(sp * 0.28) + vC * vG * 0.35;
  gl_FragColor = vec4(col, a);
}`,
    };
  }
  const col = id => (ORG[id] ? ORG[id].parts[0].c.slice() : [0.8, 0.8, 0.8]);
  return { ids, extra, idOf, geo, lite, merged, shader, build, has, col, version: () => ver, names: BYNAME };
})();
//#part ZOOMK
// ======================================================= THE ZOOM (S4) ==
// (S4, 9 December 2026; tools/engine/SPEC.md, "The zoom across scales (S4)") the zoom's data half: one zoom across scales
// as a chain of levels, each a set with its size in metres (size: what it measures across, shown whole), its unit (the
// metres of one of its set's units) and where it sits inside the level before it; the view's size, Z (log10 of the metres
// across the view ball), the one value the timeline moves; which levels are drawn at a Z and how much (weights: at most
// two), where each stands (frames: the focus at the root's middle, each level scaled and turned into the root's frame), the
// root's tilt, the scale bar's round length and its words (km to nm), and a timeline's pace; no three.js, so Node tests run
// it (tools/engine/zoomk.mjs). Scale Trotter's way (docs/cellview-research.md): two levels at most, the finer inside the
// coarser, the coarser flattened to a canvas round the view before it goes, the thresholds as data, the speed a scale's
const ZOOMK = (() => {
  // when a level is drawn, by lf, log10 of its size over the view's: it comes in as it grows from a dot (in: from 1/160 of
  // the view, whole at a tenth) and goes as it grows past the view (out: from 2.5 times the view, gone at 8; in a headset
  // sooner, outXR: from 1.25 times, gone at 2.5, as the wearer's head stands nearer the focus than a page's camera and a
  // level all round the focus must be gone before it reaches the head: "A free head", nothing moves for a head). A level
  // may give its own in, out and outXR (a globe whose surface lies under the focus, away from the head, keeps longer; its
  // out alone serves the headset too)
  const TIER = { in: [-2.2, -1.0], out: [0.4, 0.9], outXR: [0.1, 0.4] };
  // the pace: a timeline's zoom faster than max decades a second is said by pace (the build's warning, the tests'); explore
  // mode glides to a new Z at most glide decades a second, gaining speed by acc a second (the speed is a scale's: the same
  // decades a second in metres or nanometres, as dive's DIVE_RATE; glide is dive's explore walk, 0.6, min(0.6, 0.12 + 1.2
  // |dZ|): the Earth to a protein, 15 decades, in about 26 s)
  const RATE = { max: 0.5, glide: 0.6, acc: 3 };
  // the view ball's diameter in the root's units: the engine's views stand 3.5 back with a 32-degree lens, about 2 high
  const V = 2;
  const UNITS = [[1e3, 'km'], [1, 'm'], [1e-2, 'cm'], [1e-3, 'mm'], [1e-6, 'µm'], [1e-9, 'nm']];
  const ss = x => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x)), R2 = Math.PI / 180;
  // a length in words, km to nm (three figures, thousands marked): 10,000 km, 1.8 m, 20 cm, 5 µm, 0.5 nm
  function words(m) {
    if (!(m > 0) || !isFinite(m)) return '0 m';
    let u = UNITS[UNITS.length - 1];
    for (const x of UNITS) if (m >= x[0] * 0.9995) { u = x; break; }
    const v = +(m / u[0]).toPrecision(3), [a, b] = String(v).split('.');
    return a.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (b ? '.' + b : '') + ' ' + u[1];
  }
  // the scale bar's lengths: 1, 2 and 5 of each power of ten from 0.1 nm to 50,000 km (each a slot of the bar's labels)
  const E0 = -10, E1 = 7, LABELS = [];
  for (let e = E0; e <= E1; e++) for (const j of [1, 2, 5]) LABELS.push(+(j + 'e' + e));
  // the round length at or below m (1, 2 or 5 of its power of ten) as its slot in LABELS
  function slot(m) {
    const e = Math.floor(Math.log10(m) + 1e-9), f = m / Math.pow(10, e), j = f >= 5 - 1e-6 ? 2 : f >= 2 - 1e-6 ? 1 : 0;
    return Math.max(0, Math.min(LABELS.length - 1, 3 * (e - E0) + j));
  }
  const round = m => LABELS[slot(m)];
  // the scale bar's share of the view at most (BARF): its round length at or below 0.45 of the view
  const BARF = 0.45;
  // the scale bar for a view W metres across: the round length m at or below frac of it (BARF), k its share of the view,
  // its slot (written into out: no new object a frame)
  function bar(W, frac, out) {
    out = out || {};
    const i = slot(W * (frac || BARF));
    out.m = LABELS[i]; out.k = out.m / W; out.slot = i;
    return out;
  }
  // 3 x 3 rotations, row by row (Float64Array(9)): a times b, a's transpose, Euler XYZ in degrees
  const mul = (a, b) => { const o = new Float64Array(9); for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o[3 * r + c] = a[3 * r] * b[c] + a[3 * r + 1] * b[3 + c] + a[3 * r + 2] * b[6 + c]; return o; };
  const tr = a => Float64Array.of(a[0], a[3], a[6], a[1], a[4], a[7], a[2], a[5], a[8]);
  const I3 = () => Float64Array.of(1, 0, 0, 0, 1, 0, 0, 0, 1);
  function euler(d) {
    const [x, y, z] = (d || [0, 0, 0]).map(v => (v || 0) * R2), cx = Math.cos(x), sx = Math.sin(x), cy = Math.cos(y), sy = Math.sin(y), cz = Math.cos(z), sz = Math.sin(z);
    return mul(mul(Float64Array.of(1, 0, 0, 0, cx, -sx, 0, sx, cx), Float64Array.of(cy, 0, sy, 0, 1, 0, -sy, 0, cy)), Float64Array.of(cz, -sz, 0, sz, cz, 0, 0, 0, 1));
  }
  // a level on a globe: its axes in the globe's frame, x east, y up, z south (towards a camera that looks north), turned by
  // yaw degrees about the up; its origin on the surface at [lat, lon] (the globe parts' frame: globeXYZ, globePose)
  function onGlobe(lat, lon, yaw) {
    const la = lat * R2, lo = lon * R2;
    const U = [Math.cos(la) * Math.cos(lo), Math.sin(la), -Math.cos(la) * Math.sin(lo)];
    const N = [-Math.sin(la) * Math.cos(lo), Math.cos(la), Math.sin(la) * Math.sin(lo)], E = [-Math.sin(lo), 0, -Math.cos(lo)];
    return mul(Float64Array.of(E[0], U[0], -N[0], E[1], U[1], -N[1], E[2], U[2], -N[2]), euler([0, yaw || 0, 0]));
  }
  const num3 = p => Array.isArray(p) && p.length === 3 && p.every(v => typeof v === 'number' && isFinite(v));
  // A chain from its levels, each { key, size, unit, globe (true or { r }: a globe, its radius r of its set's units, 1
  // unsaid), place ([lat, lon] on the globe before it, with yaw (degrees about its up) and height (in the globe's radii)), at
  // ([x, y, z] in the set before it; an anchor's name is resolved by zoomSet), origin (its own point set there, [0, 0, 0]),
  // turn ([x, y, z] degrees, Euler XYZ: its axes in the frame of the one before), focus (its own point the view centres on
  // while it is the largest on show: unsaid, where the next sits; the last's, its middle), canvas (the colour of its stuff,
  // '#rrggbb', drawn round the view as it goes and the next comes), in, out, outXR (its windows: TIER), name (its words) },
  // and the options: tilt ([[Z, degrees], ...] from the largest Z down: the root turned about its x by that, 90 looking
  // straight down on a globe's place, north up; unsaid [[5.5, 90], [2, 0]] where the first level is a globe, else none),
  // above and below (the slider's ends past the first level and before the last: 0.6 and 0.4 decades). Refused, err a list
  // of what is wrong, each naming its level: fewer than two levels; a key twice or not one; a size or unit not above 0; a
  // level less than a decade smaller than the one before; place where the level before is no globe, at where it is one; a
  // point that is not three numbers; three levels drawn at once (a level gone before the one after the next comes in);
  // nothing drawn between two levels (in the headset's window, the earlier) without a canvas; a view at the slider's lower
  // end under what the scale bar names (its shortest length, 0.1 nm, at BARF of the view: 0.22 nm across; an atom's level
  // would draw a bar longer than its plate). weights and frames write into the chain's own arrays: no new array a frame
  function chain(levels, opt) {
    opt = opt || {};
    const err = [], n = (levels || []).length, seen = new Set();
    if (n < 2) err.push('a zoom has two levels at least');
    const lv = (levels || []).map((d, i) => {
      d = d || {};
      const k = d.key;
      if (typeof k !== 'string' || !/^[a-z][a-z0-9]{0,23}$/.test(k)) err.push(`level ${i}: its key ${k}: a lower-case letter, then letters or digits`);
      else if (seen.has(k)) err.push(`level ${i}: the key ${k} twice`);
      seen.add(k);
      if (!(d.size > 0) || !(d.unit > 0)) err.push(`${k}: size and unit, in metres, above 0`);
      const out = d.out || TIER.out, o = {
        key: k, name: d.name || k, size: d.size, unit: d.unit, L: Math.log10(d.size), globe: d.globe ? { r: (d.globe && d.globe.r) || 1 } : null,
        in: d.in || TIER.in, out, outXR: d.outXR || (d.out ? d.out : TIER.outXR), canvas: d.canvas || null,
        at: [0, 0, 0], origin: d.origin || [0, 0, 0], A: I3(), f: d.focus || null, R: I3(), q: 1,
      };
      for (const w of ['in', 'out', 'outXR']) if (!(Array.isArray(o[w]) && o[w].length === 2 && o[w][0] < o[w][1])) err.push(`${k}: ${w} is [from, to], from below to`);
      if (!num3(o.origin)) err.push(`${k}: origin is three numbers`);
      if (o.f && !num3(o.f)) err.push(`${k}: focus is three numbers (an anchor's name is resolved by zoomSet)`);
      if (d.canvas && !/^#[0-9a-f]{6}$/i.test(d.canvas)) err.push(`${k}: canvas is a colour, #rrggbb`);
      return [o, d];
    });
    for (let i = 1; i < lv.length; i++) {
      const [o, d] = lv[i], [p] = lv[i - 1];
      o.q = o.unit / p.unit;
      if (p.L - o.L < 1) err.push(`${o.key}: a decade smaller than ${p.key} at least (${words(o.size)} inside ${words(p.size)})`);
      if (p.globe) {
        if (!(Array.isArray(d.place) && d.place.length === 2 && Math.abs(d.place[0]) <= 90 && Math.abs(d.place[1]) <= 180)) { err.push(`${o.key}: on the globe ${p.key}, place is [lat, lon]`); continue; }
        if (d.at !== undefined) err.push(`${o.key}: on a globe, place, not at`);
        o.A = onGlobe(d.place[0], d.place[1], d.yaw);
        const la = d.place[0] * R2, lo = d.place[1] * R2, r = p.globe.r * (1 + (d.height || 0));
        o.at = [r * Math.cos(la) * Math.cos(lo), r * Math.sin(la), -r * Math.cos(la) * Math.sin(lo)];
      } else {
        if (d.place !== undefined) err.push(`${o.key}: place is for a level on a globe; ${p.key} is none: give at`);
        if (d.at !== undefined && !num3(d.at)) err.push(`${o.key}: at is three numbers (an anchor's name is resolved by zoomSet)`);
        else if (d.at) o.at = d.at.slice();
        if (d.turn !== undefined && !num3(d.turn)) err.push(`${o.key}: turn is three numbers, degrees`);
        else o.A = euler(d.turn);
      }
    }
    const L = lv.map(x => x[0]);
    // three at once: level i gone (its out's end) before level i + 2 comes in (its in's start)
    for (let i = 0; i + 2 < n; i++) if (L[i].L - L[i].out[1] < L[i + 2].L - L[i + 2].in[0] - 1e-9)
      err.push(`${L[i + 2].key}: comes in before ${L[i].key} has gone (three levels drawn at once): more room between them, or narrower windows`);
    // nothing drawn: level i gone before level i + 1 comes in (the headset's window, the earlier), and no canvas
    for (let i = 0; i + 1 < n; i++) if (!L[i].canvas && L[i].L - L[i].outXR[1] > L[i + 1].L - L[i + 1].in[0] + 1e-9)
      err.push(`${L[i].key}: nothing is drawn between ${words(Math.pow(10, L[i].L - L[i].outXR[1]))} and ${words(Math.pow(10, L[i + 1].L - L[i + 1].in[0]))} across: give it a canvas`);
    // the focus: each level's own (unsaid, where the next sits; the last's its middle), and when the view moves from it to
    // the next's: from just after the level fills the view (zf0) to when the next comes in (zf1)
    for (let i = 0; i < n; i++) {
      const o = L[i];
      if (!o.f) o.f = i + 1 < n ? L[i + 1].at.slice() : [0, 0, 0];
      if (i + 1 < n) { o.zf1 = L[i + 1].L - L[i + 1].in[0]; o.zf0 = Math.max(o.L + 0.5, o.zf1 + 0.3); }
    }
    // the turns: the first level that is no globe stands upright in the root (its R the identity), the others by their axes
    let ref = L.findIndex(o => !o.globe);
    if (ref < 0) ref = 0;
    for (let i = ref + 1; i < n; i++) L[i].R = mul(L[i - 1].R, L[i].A);
    for (let i = ref - 1; i >= 0; i--) L[i].R = mul(L[i + 1].R, tr(L[i + 1].A));
    const tilt = opt.tilt !== undefined ? opt.tilt : L.length && L[0].globe ? [[5.5, 90], [2, 0]] : [];
    if (!Array.isArray(tilt) || tilt.some((t, j) => !Array.isArray(t) || t.length !== 2 || !isFinite(t[0]) || !isFinite(t[1]) || (j && t[0] >= tilt[j - 1][0])))
      err.push('tilt is [[Z, degrees], ...], Z from the largest down');
    const zMax = n ? L[0].L + (opt.above !== undefined ? opt.above : 0.6) : 0, zMin = n ? L[n - 1].L - (opt.below !== undefined ? opt.below : 0.4) : 0;
    if (n && Math.pow(10, zMin) * BARF < LABELS[0] * (1 - 1e-9))
      err.push(`${L[n - 1].key}: the view at the slider's end, ${words(Math.pow(10, zMin))} across, is under what the scale bar names (${words(LABELS[0] / BARF)} at the least): a larger size or a smaller below`);
    return { n, L, err, ref, tilt, zMin, zMax, V,
      // (the frames' arrays, written by weights and frames; G the focus in each level's own units, P each level's way to it)
      w: new Float64Array(n), c: new Float64Array(n), iw: new Float64Array(n), ow: new Float64Array(n), s: new Float64Array(n),
      G: new Float64Array(3 * n), P: new Float64Array(3 * n), pos: new Float64Array(3 * n), t: new Float64Array(n), z: NaN, top: -1 };
  }
  // where a level stands whole: its size a little under the view's
  const home = (F, i) => Math.max(F.zMin, Math.min(F.zMax, F.L[i].L + 0.2));
  // each level's weight at Z (F.w: its in times its out, the first never coming in, the last never going), the canvas
  // between level i and the next (F.c[i]: as i goes and the next is not yet whole, where i has a canvas) and the largest on
  // show (F.top, the level with the most weight); xr: the headset's out windows
  function weights(Z, xr, F) {
    const L = F.L, n = F.n;
    let top = -1, tw = 0;
    for (let i = 0; i < n; i++) {
      const o = L[i], lf = o.L - Z, wi = o.in, wo = xr ? o.outXR : o.out;
      F.iw[i] = i ? ss((lf - wi[0]) / (wi[1] - wi[0])) : 1;
      F.ow[i] = i < n - 1 ? 1 - ss((lf - wo[0]) / (wo[1] - wo[0])) : 1;
      F.w[i] = F.iw[i] * F.ow[i];
      if (F.w[i] > tw + 1e-9) { tw = F.w[i]; top = i; }
    }
    for (let i = 0; i < n; i++) F.c[i] = i < n - 1 && L[i].canvas ? (1 - F.ow[i]) * (1 - F.iw[i + 1]) : 0;
    F.top = top;
    return F;
  }
  // a point of level i + 1 in level i's units (up), and one of level i in level i + 1's (down): p at pj, into out at oj
  function up(F, i, p, pj, out, oj) {
    const c = F.L[i + 1], A = c.A, q = c.q, x = p[pj] - c.origin[0], y = p[pj + 1] - c.origin[1], z = p[pj + 2] - c.origin[2];
    out[oj] = c.at[0] + q * (A[0] * x + A[1] * y + A[2] * z); out[oj + 1] = c.at[1] + q * (A[3] * x + A[4] * y + A[5] * z); out[oj + 2] = c.at[2] + q * (A[6] * x + A[7] * y + A[8] * z);
  }
  function down(F, i, p, pj, out, oj) {
    const c = F.L[i + 1], A = c.A, q = 1 / c.q, x = p[pj] - c.at[0], y = p[pj + 1] - c.at[1], z = p[pj + 2] - c.at[2];
    out[oj] = c.origin[0] + q * (A[0] * x + A[3] * y + A[6] * z); out[oj + 1] = c.origin[1] + q * (A[1] * x + A[4] * y + A[7] * z); out[oj + 2] = c.origin[2] + q * (A[2] * x + A[5] * y + A[8] * z);
  }
  // each level's frame at Z: its scale s (root units to one of its units: V u / 10^Z) and where its origin stands (pos: the
  // focus at the root's middle, -s R G); R is its turn, fixed (F.L[i].R). The focus G is one point in every level: each
  // level's own focus, moving to the next's as the view closes in (F.t[i], 0 to 1 from zf0 to zf1, eased on the screen, not in
  // the level's units: the next's spot slides to the middle from where it stands on the screen at zf0, its offset there
  // shrinking smoothly as the view closes in, so the view never heads elsewhere and swerves late; a smooth zoom and pan,
  // as van Wijk and Nuij's), worked out in the levels'
  // own units, from the finest up (P: each level's way, its own focus eased towards the next's), then from the first level
  // still on its way (k) up and down the chain, a step at a time, so no level's numbers pass through another's far larger or
  // smaller ones (float64 throughout; float32 only on the card, each level's own sizes)
  function frames(Z, F) {
    const L = F.L, n = F.n, P = F.P, G = F.G, T = F.t;
    for (let i = 0; i < n; i++) T[i] = i === n - 1 ? 1 : Z >= L[i].zf0 ? 0 : 1 - (1 - ss((L[i].zf0 - Z) / (L[i].zf0 - L[i].zf1))) * Math.pow(10, Z - L[i].zf0);
    const fl = L[n - 1].f;
    P[3 * n - 3] = fl[0]; P[3 * n - 2] = fl[1]; P[3 * n - 1] = fl[2];
    for (let i = n - 2; i >= 0; i--) {
      up(F, i, P, 3 * i + 3, P, 3 * i);
      const f = L[i].f, t = T[i];
      for (let a = 0; a < 3; a++) P[3 * i + a] = f[a] + (P[3 * i + a] - f[a]) * t;
    }
    let k = 0;
    while (k < n - 1 && T[k] >= 1) k++;
    G[3 * k] = P[3 * k]; G[3 * k + 1] = P[3 * k + 1]; G[3 * k + 2] = P[3 * k + 2];
    for (let j = k - 1; j >= 0; j--) up(F, j, G, 3 * j + 3, G, 3 * j);
    for (let j = k + 1; j < n; j++) down(F, j - 1, G, 3 * j - 3, G, 3 * j);
    const w = Math.pow(10, -Z) * V;
    for (let i = 0; i < n; i++) {
      const s = F.s[i] = L[i].unit * w, R = L[i].R, x = G[3 * i], y = G[3 * i + 1], z = G[3 * i + 2];
      F.pos[3 * i] = -s * (R[0] * x + R[1] * y + R[2] * z); F.pos[3 * i + 1] = -s * (R[3] * x + R[4] * y + R[5] * z); F.pos[3 * i + 2] = -s * (R[6] * x + R[7] * y + R[8] * z);
    }
    F.z = Z;
    return F;
  }
  // a point p of level i in the root's frame at the last frames (before the tilt), into out
  function toRoot(F, i, p, out) {
    const s = F.s[i], R = F.L[i].R, x = p[0], y = p[1], z = p[2];
    out[0] = F.pos[3 * i] + s * (R[0] * x + R[1] * y + R[2] * z); out[1] = F.pos[3 * i + 1] + s * (R[3] * x + R[4] * y + R[5] * z); out[2] = F.pos[3 * i + 2] + s * (R[6] * x + R[7] * y + R[8] * z);
    return out;
  }
  // the root's tilt at Z, degrees: the list's first above it, its last below, eased between
  function tilt(Z, T) {
    if (!T || !T.length) return 0;
    if (Z >= T[0][0]) return T[0][1];
    for (let j = 1; j < T.length; j++) if (Z >= T[j][0]) { const a = T[j - 1], b = T[j]; return b[1] + (a[1] - b[1]) * ss((Z - b[0]) / (a[0] - b[0])); }
    return T[T.length - 1][1];
  }
  // the ramps of a timeline's events on the param key faster at their peak than max decades a second (RATE.max unsaid; a
  // ramp eases, so its peak is 1.5 times its mean): [{ t, dur, from, to, peak }]; vals: the values of '$name'
  function pace(ev, key, max, vals) {
    const v = x => (typeof x === 'string' && x[0] === '$' && vals ? vals[x.slice(1)] : x), out = [];
    for (const e of ev || []) if (e && e.on === key && e.what === 'ramp') {
      const a = v(e.from), b = v(e.to), peak = 1.5 * Math.abs(b - a) / Math.max(1e-6, e.dur);
      if (typeof a === 'number' && typeof b === 'number' && peak > (max === undefined ? RATE.max : max) + 1e-9) out.push({ t: e.t, dur: e.dur, from: a, to: b, peak: +peak.toFixed(3) });
    }
    return out;
  }
  // explore mode's glide (g: { z, v }) a frame towards want: at most RATE.glide decades a second, slowing as it nears (0.12 +
  // 1.2 decades a second a decade away), gaining speed by RATE.acc a second, never past want
  function glide(g, want, dt, rate) {
    rate = rate || RATE;
    const d = want - g.z;
    if (Math.abs(d) < 1e-4) { g.z = want; g.v = 0; return g; }
    if (!(dt > 0)) return g;
    const sg = Math.sign(d), tgt = sg * Math.min(rate.glide, 0.12 + 1.2 * Math.abs(d));
    if (Math.sign(g.v) === sg && Math.abs(tgt) < Math.abs(g.v)) g.v = tgt;
    else g.v += Math.max(-rate.acc * dt, Math.min(rate.acc * dt, tgt - g.v));
    const step = g.v * dt;
    if (Math.sign(d - step) !== sg) { g.z = want; g.v = 0; } else g.z += step;
    return g;
  }
  // the slider's ends for a story's levels, from their sizes alone (XDEF's num is read before any set is made), as chain's
  const range = (levels, opt) => {
    opt = opt || {};
    return [Math.log10(levels[levels.length - 1].size) - (opt.below !== undefined ? opt.below : 0.4), Math.log10(levels[0].size) + (opt.above !== undefined ? opt.above : 0.6)];
  };
  return { TIER, RATE, V, UNITS, LABELS, BARF, words, round, slot, bar, chain, home, weights, frames, toRoot, up, down, tilt, pace, glide, range, onGlobe, euler, mul };
})();
//#part DATAK
// ============================================== DATA AND SOURCES (S5) ==
// (S5, 9 December 2026; tools/engine/SPEC.md, "Data and sources (S5)") a story's data pack looked up, and where each
// number comes from: one lookup in place of three copies of one idea (topo's TDATA, soil's SDATA, cdk5's CDATA, which keep
// theirs: no story moved). No science here: it decodes what a generator wrote, looks numbers up by field, item and column,
// and says each one's source; every number is the authors' (or the generator's, worked out offline from the authors'
// files, or read off a figure), never worked out in the app. No three.js, so Node tests run it (tools/engine/datak.mjs).
// A pack is { about, sources: [record], fields: { <key>: field }, facts }, written by the story's generator in Node
// (src/data/gen_data.mjs, packing with tools/engine/datak.mjs). A source record: { id, label, by, what, where, kind (one of
// KINDS), how (one of HOW: authors, computed, read, ours, example), readers (how many read a figure off, with how 'read'),
// permission (what it is shown under: a licence, or the authors' word and its date), note, example (true: made up) }; never
// a donor's id nor a path of the authors' files. A field: its numbers as one of v (a plain list: names, a few numbers), b
// (base64 of a typed array of type t: u8 i8 u16 i16 u32 i32 f32 f64, or varint, or bits) or z (the same deflated, raw: read
// once, after ready), with d (values an item, 1 unsaid), n (items), x (the codes made numbers: [[op, k], ...], op + - * /,
// in order, into a typed array of out: f32 unsaid), sum (true: a running sum, before x), src (a source's id, or a list of
// them with si, base64 of one u8 an item or a value: which of the list each comes from), and for the Sources tab name, unit,
// dp (decimals shown), items (the key of a field of names, one an item) and cols (a name a column).
//   open(D)               the lookup: { D, done, ready (a Promise, settled once every deflated field is read: done true;
//                         failed holds why one could not be), has(k), keys(), shown() (the fields with a name), field(k),
//                         col(k) (the decoded values, null until ready), n(k), get(k, i, j), text(k, i, j) (the number with
//                         its unit), label(k, i, j), itemName(k, i), colName(k, j), sourceOf(k, i, j), sourcesOf(k),
//                         source(id), sources() (each record with the fields it gives), about }; open(null): no fields,
//                         done, every lookup null (a story without its data still opens)
//   check(D)              what is wrong with a pack, a list of lines ([] none): the generator's test and the starter's run it
//   bytes(s), typed(b, T), b64(s, T)   base64 to bytes, bytes as a typed array, base64 as one (TDATA's b64, to the bit)
//   varints(b), bits(b, n), apply(a, x, sum, Out)   unsigned varints (cdk5's), a bit set (cdk5's), codes made numbers
//   decode(f, raw)        a field's values (raw: its inflated bytes, for z)
//   inflate(b)            a Promise of the bytes deflated in b (DecompressionStream 'deflate-raw', or setZlib's in Node)
//   advice(D)             what a pack had better do, a list of lines that are no faults ([] none): a plain field so large
//                         that decoding it when the story file runs is a long step (deflate it, z, or open the pack in a
//                         load step), a source's words longer than the headset's lines show; the generator prints them
//   HOW, KINDS, how(s), howWords(s), colour(s), key(s), short(s), cap(t), fmt(v, dp)   how a number was got (in words,
//                         with "(made up)" for an example source whatever its how; a colour; the shell's colour of the
//                         same, a key such as 'cyan', for a pane row; a short word), words begun with a capital, and a
//                         number shown (dp unsaid: a whole number as it is, any other to at most three decimals)
const DATAK = (() => {
  // how a number was got: [key, words, colour, a short word for a list, the shell's colour (a pane row's key: the page's
  // class, the headset's VC; the colour before it is the same in the headset, '' the ink)]
  const HOW = [
    ['authors', 'the authors\' own numbers', '#46d9ff', 'the authors\'', 'cyan'],
    ['computed', 'worked out offline, never in the app', '#3ee08f', 'worked out', 'green'],
    ['read', 'read off a figure', '#ffb43b', 'read off', 'amber'],
    ['ours', 'our own reading', '#b3a4ff', 'ours', 'violet'],
    ['example', 'made up, an example', '#c8c8d0', 'made up', ''],
  ];
  const KINDS = ['paper', 'poster', 'dataset', 'figure', 'slide', 'talk', 'database', 'repository', 'notes', 'map', 'example'];
  const TYPES = { u8: Uint8Array, i8: Int8Array, u16: Uint16Array, i16: Int16Array, u32: Uint32Array, i32: Int32Array, f32: Float32Array, f64: Float64Array };
  let zlib = null;   // (Node: tools/engine/datak.mjs gives zlib's inflateRawSync, so a pack opens at once)
  const bytes = s => {
    const bin = typeof atob === 'function' ? atob(s) : Buffer.from(s, 'base64').toString('binary'), b = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) b[i] = bin.charCodeAt(i);
    return b;
  };
  // (bytes at an offset a multi-byte type cannot start at are copied first)
  const typed = (b, T) => { if (b.byteOffset % T.BYTES_PER_ELEMENT) b = b.slice(); return new T(b.buffer, b.byteOffset, Math.floor(b.length / T.BYTES_PER_ELEMENT)); };
  const b64 = (s, T) => typed(bytes(s), T);
  const varints = b => {
    const out = new Float64Array(b.length);
    let v = 0, sh = 0, k = 0;
    for (let i = 0; i < b.length; i++) { v += (b[i] & 127) * Math.pow(2, sh); if (b[i] & 128) sh += 7; else { out[k++] = v; v = 0; sh = 0; } }
    return out.slice(0, k);
  };
  const bits = (b, n) => { n = n === undefined ? b.length * 8 : n; const out = new Uint8Array(n); for (let i = 0; i < n; i++) out[i] = (b[i >> 3] >> (i & 7)) & 1; return out; };
  // codes made numbers: a running sum first where asked, then each op in order, into Out (f32 unsaid), as the stories did
  // them (TDATA's i16 / 10, SDATA's lo + (hi - lo) * q / 255, CDATA's (u / 65535 - 0.5) * SCALE)
  function apply(a, x, sum, Out) {
    if (!x && !sum) return a;
    const out = new (Out || Float32Array)(a.length);
    let r = 0;
    for (let i = 0; i < a.length; i++) {
      let v = a[i];
      if (sum) { r += v; v = r; }
      if (x) for (const [op, k] of x) v = op === '+' ? v + k : op === '-' ? v - k : op === '*' ? v * k : v / k;
      out[i] = v;
    }
    return out;
  }
  // a field's values: v as it is; b (or z's raw bytes) as its type, then sum and x
  function decode(f, raw) {
    if (f.v !== undefined) return f.v;
    const b = raw || (f.b !== undefined ? bytes(f.b) : null);
    if (!b) return null;
    const a = f.t === 'varint' ? varints(b) : f.t === 'bits' ? bits(b, f.n !== undefined ? f.n * (f.d || 1) : undefined) : typed(b, TYPES[f.t] || Uint8Array);
    return apply(a, f.x, f.sum, f.x || f.sum ? TYPES[f.out || (f.x ? 'f32' : 'f64')] : null);
  }
  function inflate(b) {
    if (zlib) return Promise.resolve(zlib(b));
    if (typeof DecompressionStream === 'function')
      return new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer().then(a => new Uint8Array(a));
    return Promise.reject(new Error('no DecompressionStream here'));
  }
  const how = s => HOW.find(h => h[0] === (s && typeof s === 'object' ? s.how : s)) || null;
  const NUMW = ['', 'one', 'two', 'three', 'four', 'five', 'six'];
  // (an example source says made up whatever its how: a made-up log never reads as the authors' own numbers alone)
  const howWords = s => {
    const h = how(s);
    if (!h) return 'not said';
    const w = h[0] === 'read' && s && s.readers ? `${h[1]} by ${NUMW[s.readers] || s.readers} reader${s.readers > 1 ? 's' : ''}` : h[1];
    return s && typeof s === 'object' && s.example && h[0] !== 'example' ? w + ' (made up)' : w;
  };
  const colour = s => { const h = how(s); return h ? h[2] : '#c8c8d0'; }, key = s => { const h = how(s); return h ? h[4] : ''; }, short = s => { const h = how(s); return h ? h[3] : ''; };
  // (the first letter a capital, past quotation marks and the like; words begun by a number left as they are)
  const cap = t => String(t).replace(/^([^A-Za-z0-9]*)([a-z])/, (m, p, c) => p + c.toUpperCase());
  // one formatter a number of decimals, kept (a Quest makes one slowly); dp unsaid: a whole number as it is, any other to
  // at most three decimals; a number that rounds to nothing shows 0, never -0
  const FMT = new Map();
  const fmtOf = (lo, hi) => { const k = lo + ':' + hi; let f = FMT.get(k); if (!f) FMT.set(k, f = new Intl.NumberFormat('en-GB', { minimumFractionDigits: lo, maximumFractionDigits: hi })); return f; };
  const fmt = (v, dp) => {
    if (typeof v !== 'number') return String(v);
    if (!Number.isFinite(v)) return 'none';
    const said = dp !== undefined && dp !== null, hi = said ? dp : Number.isInteger(v) ? 0 : 3;
    if (Math.abs(v) * Math.pow(10, hi) < 0.5) v = 0;
    return fmtOf(said ? dp : 0, hi).format(v);
  };
  const srcList = f => (f.src === undefined ? [] : Array.isArray(f.src) ? f.src : [f.src]);
  function open(D) {
    const F = (D && D.fields) || {}, S = (D && D.sources) || [], byId = new Map(S.map(s => [s.id, s])), cols = new Map(), si = new Map(), wait = [];
    const L = { D: D || null, done: true, failed: null, ready: Promise.resolve(), about: (D && D.about) || '' };
    for (const k in F) {
      const f = F[k];
      if (Array.isArray(f.src) && f.si) si.set(k, b64(f.si, Uint8Array));
      if (f.z === undefined) { cols.set(k, decode(f)); continue; }
      const z = bytes(f.z);
      if (zlib) cols.set(k, decode(f, zlib(z)));
      else wait.push(inflate(z).then(b => { cols.set(k, decode(f, b)); }));
    }
    if (wait.length) {
      L.done = false;
      L.ready = Promise.all(wait).then(() => { L.done = true; }, e => { L.failed = String((e && e.message) || e); L.done = true; console.warn('data: a deflated field could not be read', e); });
    }
    const has = k => Object.prototype.hasOwnProperty.call(F, k);
    const col = k => (has(k) ? cols.get(k) || null : null);
    const n = k => { if (!has(k)) return 0; const f = F[k], c = col(k); return f.n !== undefined ? f.n : c ? Math.floor(c.length / (f.d || 1)) : 0; };
    const get = (k, i, j) => { const c = col(k), d = has(k) ? F[k].d || 1 : 1, p = i * d + (j || 0); return c && i >= 0 && i < n(k) && (j || 0) < d && p < c.length ? c[p] : null; };
    const field = k => (has(k) ? Object.assign({ key: k, d: F[k].d || 1, n: n(k), src: srcList(F[k]) }, ...['name', 'unit', 'dp', 'items', 'cols'].filter(p => F[k][p] !== undefined).map(p => ({ [p]: F[k][p] }))) : null);
    const itemName = (k, i) => { const it = has(k) && F[k].items; const v = it && it !== k ? get(it, i) : null; return v !== null && v !== undefined ? String(v) : i >= 0 ? '#' + (i + 1) : ''; };
    const colName = (k, j) => { const c = has(k) && F[k].cols; return c && j >= 0 && j < c.length ? c[j] : ''; };
    const text = (k, i, j) => { const v = get(k, i, j), f = F[k]; return v === null ? '' : fmt(v, f.dp) + (f.unit ? ' ' + f.unit : ''); };
    const label = (k, i, j) => (has(k) ? [F[k].name || k, i >= 0 ? itemName(k, i) : '', j >= 0 ? colName(k, j) : ''].filter(Boolean).join(', ') : '');
    // the source of item i (of its value j, where si gives one a value), or of the field when it has one source
    function sourceOf(k, i, j) {
      if (!has(k)) return null;
      const L2 = srcList(F[k]), w = si.get(k), d = F[k].d || 1;
      if (L2.length <= 1 || !w) return byId.get(L2[0]) || null;
      if (!(i >= 0)) return null;
      const p = d > 1 && w.length === (F[k].n !== undefined ? F[k].n : n(k)) * d ? i * d + (j > 0 ? j : 0) : i;
      return p < w.length ? byId.get(L2[w[p]]) || null : null;
    }
    const sourcesOf = k => (has(k) ? srcList(F[k]).map(id => byId.get(id)).filter(Boolean) : []);
    const keys = () => Object.keys(F), shown = () => keys().filter(k => F[k].name);
    const sources = () => S.map(s => Object.assign({}, s, { fields: keys().filter(k => srcList(F[k]).includes(s.id)) }));
    return Object.assign(L, { has, keys, shown, field, col, n, get, text, label, itemName, colName, sourceOf, sourcesOf, source: id => byId.get(id) || null, sources });
  }
  // what is wrong with a pack: every source a record the tab can show, every field read the way it says, from sources listed
  function check(D) {
    const out = [], word = /^[A-Za-z][\w.-]{0,40}$/;
    if (!D || typeof D !== 'object') return ['no pack'];
    if (!Array.isArray(D.sources) || !D.sources.length) out.push('sources: a list of the sources, one at least');
    if (!D.fields || typeof D.fields !== 'object') out.push('fields: an object of the fields, by key');
    const ids = new Set(), path = /(^|[\s("'])(\/[\w.-]+){2,}|[A-Za-z]:\\|\.(csv|tsv|xlsx?|h5ad|h5|rds|parquet|gaf|obo|mtx)\b/i;
    for (const s of D.sources || []) {
      const at = `source ${s && s.id}`;
      if (!s || !word.test(s.id)) { out.push(`${at}: an id, a word`); continue; }
      if (ids.has(s.id)) out.push(`${at}: listed twice`);
      ids.add(s.id);
      for (const p of ['label', 'by', 'what', 'permission']) if (typeof s[p] !== 'string' || !s[p].trim()) out.push(`${at}: ${p}, a line of words`);
      if (!how(s.how)) out.push(`${at}: how, one of ${HOW.map(h => h[0]).join(', ')}`);
      if (s.kind !== undefined && !KINDS.includes(s.kind)) out.push(`${at}: kind, one of ${KINDS.join(', ')}`);
      if (s.readers !== undefined && !(Number.isInteger(s.readers) && s.readers >= 1)) out.push(`${at}: readers, a whole number from 1`);
      for (const p in s) if (typeof s[p] === 'string' && path.test(s[p])) out.push(`${at}: ${p} names a file or a path ("${s[p]}"): a source says where, never a file of the authors'`);
    }
    for (const k in D.fields || {}) {
      const f = D.fields[k], at = `field ${k}`, has = ['v', 'b', 'z'].filter(p => f && f[p] !== undefined);
      if (!word.test(k)) out.push(`${at}: its key, a word`);
      if (has.length !== 1) { out.push(`${at}: one of v, b or z${has.length ? ` (it has ${has.join(' and ')})` : ''}`); continue; }
      if (f.v !== undefined && !Array.isArray(f.v)) out.push(`${at}: v, a list`);
      if (f.v === undefined && !(TYPES[f.t] || f.t === 'varint' || f.t === 'bits')) out.push(`${at}: t, one of ${Object.keys(TYPES).join(' ')} varint bits`);
      if (f.d !== undefined && !(Number.isInteger(f.d) && f.d >= 1)) out.push(`${at}: d, a whole number from 1`);
      if (f.x !== undefined && !(Array.isArray(f.x) && f.x.every(o => Array.isArray(o) && ['+', '-', '*', '/'].includes(o[0]) && Number.isFinite(o[1])))) out.push(`${at}: x, a list of [op, number], op + - * /`);
      if (f.out !== undefined && !TYPES[f.out]) out.push(`${at}: out, one of ${Object.keys(TYPES).join(' ')}`);
      const L2 = srcList(f);
      if (!L2.length) out.push(`${at}: src, the source its numbers come from`);
      for (const id of L2) if (!ids.has(id)) out.push(`${at}: src ${id} is no source listed`);
      if (L2.length > 1 && f.si === undefined) out.push(`${at}: si, which of its ${L2.length} sources each item comes from`);
      let c = null, raw = null;
      try {
        raw = f.z !== undefined ? (zlib ? zlib(bytes(f.z)) : null) : f.b !== undefined ? bytes(f.b) : null;
        c = f.v !== undefined ? decode(f) : raw ? decode(f, raw) : null;
      } catch (e) { out.push(`${at}: cannot be read (${e.message})`); }
      // (bytes that are no whole number of values, or a varint left unfinished: a pack cut short)
      if (raw && TYPES[f.t] && raw.length % TYPES[f.t].BYTES_PER_ELEMENT) out.push(`${at}: its ${raw.length} bytes are not whole ${f.t} values`);
      if (raw && f.t === 'varint' && raw.length && raw[raw.length - 1] & 128) out.push(`${at}: its last varint is unfinished (its last byte has the 128 bit)`);
      const d = f.d || 1;
      if (c) {
        if (c.length % d) out.push(`${at}: ${c.length} values, not a whole number of items of ${d}`);
        if (f.n !== undefined && f.n * d !== c.length) out.push(`${at}: n ${f.n}, but ${c.length / d} items`);
      }
      const N = c ? c.length / d : f.n;
      if (f.si !== undefined) {
        const w = b64(f.si, Uint8Array);
        if (N !== undefined && w.length !== N && w.length !== N * d) out.push(`${at}: si has ${w.length}, one an item (${N}) or one a value (${N * d})`);
        if (w.some(x => x >= L2.length)) out.push(`${at}: si names a source past its src list`);
      }
      if (f.items !== undefined) { const it = (D.fields || {})[f.items]; if (!it || !Array.isArray(it.v)) out.push(`${at}: items ${f.items}, a field of names (v)`); else if (N !== undefined && it.v.length !== N) out.push(`${at}: items ${f.items} has ${it.v.length} names for ${N} items`); }
      if (f.cols !== undefined && !(Array.isArray(f.cols) && f.cols.length === d)) out.push(`${at}: cols, a name for each of its ${d} columns`);
      for (const p of ['name', 'unit']) if (f[p] !== undefined && typeof f[p] !== 'string') out.push(`${at}: ${p}, words`);
    }
    return out;
  }
  // what a pack had better do (no faults: the generator prints them and goes on): a plain field (b) of more than 200 KB of
  // base64 is decoded in one go when the story file runs, before the loading card (deflate it, z, read after ready; or open
  // the pack in a load step); a source's words that the headset's lines cut (the Sources tab gives what and where four
  // lines, what it is shown under and the note four: about 230 characters each)
  function advice(D) {
    const out = [];
    if (!D || typeof D !== 'object') return out;
    for (const k in D.fields || {}) { const f = D.fields[k]; if (f && typeof f.b === 'string' && f.b.length > 200 * 1024) out.push(`field ${k}: ${Math.round(f.b.length / 1024)} KB of base64 decoded when the story file runs: deflate it (z) or open the pack in a load step`); }
    const len = (...p) => p.reduce((a, t) => a + (typeof t === 'string' ? t.length : 0), 0);
    for (const s of D.sources || []) {
      if (!s) continue;
      if (len(s.what, s.where) > 230) out.push(`source ${s.id}: its what and where (${len(s.what, s.where)} characters) are cut in the headset after about 230`);
      if (len(s.permission, s.note) > 230) out.push(`source ${s.id}: what it is shown under and its note (${len(s.permission, s.note)} characters) are cut in the headset after about 230`);
    }
    return out;
  }
  return { HOW, KINDS, TYPES, bytes, typed, b64, varints, bits, apply, decode, inflate, how, howWords, colour, key, short, cap, fmt, open, check, advice, setZlib: f => { zlib = f; } };
})();
//#part CARD
// (The film layer, 25 December 2026: this part and all that follow here, and e7_app's loadTurns, loadSend and loadFilm. Kept out of engine.js, in
// film-layer.js: tools/engine/pack.mjs, AWAY; what each does and what a story states: tools/engine/SPEC.md, "The film layer".)
// ---- what the film layer knows of three.js's inside, all of it: look here first when three.js takes a step ----
// CARD.prog(r, m): the program a material was given at its last compile or drawing (renderer.properties.get(m).currentProgram; the layer reads its
//   program, name, getUniforms() and isReady()). CARD.pic(r, t): the card's own texture (renderer.properties.get(t).__webglTexture)
// loadSend (e7_app) alone leans on the rest, each on what r187 does and no page says it will:
//   sendAttr       an attribute goes to the card as the mesh that holds it is drawn, before three.js sees that its material is not visible
//   sendIndex      an index goes only as it is drawn: a mesh whose drawRange is empty sends it and draws nothing
//   sendPicture    texture.source.dataReady false, and the context's generateMipmap put away, while initTexture() runs: the picture's room without its
//                  numbers; then strips by texSubImage2D and 3D, through renderer.state (bindTexture, pixelStorei) so that three.js's own notes stay true
//   sendAsk        renderer.compile() under a stand-in for a scene (children, traverse, traverseVisible); the program's getUniforms put away meanwhile
//   sendPlaces     renderer.debug.checkShaderErrors off for one call of getUniforms()
// (ovary3d's sets/calm.js and dive3's engine/e7_app.js, loads of their own, lean on the same things in copies of their own)
const CARD = { prog: (r, m) => r.properties.get(m).currentProgram, pic: (r, t) => r.properties.get(t).__webglTexture };
//#part TURN
// ---- turns (loadTurns, e7_app) ----
// Whatever works long at the load does it a turn at a time. late(): whether this turn is over; late8, for loops in loops, asks the clock at every
// eighth call at most, and at each while the pieces between are long. inSlices: what a build makes of SETS.<name> = function (K)
// (tools/engine/slices.mjs): a set made in one go when it is called, as ever, and by its .bits a turn at a time (loadSet)
const TURN = { end: Infinity, n: 0, k: 1, at: 0 };
const late = () => { const t = performance.now(), d = t - TURN.at; TURN.k = d > 0.25 ? 1 : d < 0.06 && TURN.k < 8 ? TURN.k + 1 : TURN.k; TURN.n = TURN.k; TURN.at = t; return t > TURN.end; }, late8 = () => (--TURN.n > 0 ? false : late());
// bitsOf(f)(..): f's own turns, or f in one go where it has none
const inSlices = bits => Object.assign((...a) => { const g = bits(...a); let r; do r = g.next(); while (!r.done); return r.value; }, { bits }), bitsOf = f => f.bits || function* (...a) { return f(...a); };
function* inTurn(l, f) { if (l.length === undefined) { const q = []; l.forEach((v, k) => q.push([v, k])); for (const [v, k] of q) { yield* f(v, k, l); if (late()) yield; } } else for (let i = 0; i < l.length; i++) { if (i in l) yield* f(l[i], i, l); if (late()) yield; } }   // (l.forEach(f), f a generator)
// (These names stand here and not beside their functions: what an engine/e7_app.js writes itself comes after the story's return, where a const is
// never set.) What a step of LOAD may give besides true (more to do) and nothing (done): LOAD_REST, enough for one frame (it has
// sent the card much, or done one thing that cannot be cut): the turn is over where there are frames to keep; LOAD_WAIT, it waits
// for a file, a twin or the driver. Or a generator, which gives the same at each yield (nothing: true).
const LOAD_REST = 'rest', LOAD_WAIT = 'wait';
// ses, at: the session whose frames are kept and when its last came; ms: what of a frame the load takes; ready: the sets whose prep is through;
// one: the next turn does one thing that cannot be cut, so nothing else is put in it; part: how much of the step is done; btn: the buttons held back
const PACE = { ses: null, at: -1e9, ms: 4, due: false, said: -1e9, ch: null, run: null, one: false, part: 0, ready: new Set(), btn: [], wait: 0 };
// what goes to the card: q, pictures and numbers on their way there, a strip a turn; ask, things whose programs are not asked for yet; draw, those
// that are, each to be drawn once; seen, whatever has been found before; the rest is what they are drawn with, unseen
const SEND = { q: [], ask: [], draw: [], seen: new Set(), all: 0, sc: null, cam: null, rt: null, put: null, put2: null };
//#part MODELS
// Reads the data files the model files make (tools/forms/models.mjs, 'FUT1'): data/<name>.bin. A helpers file, not a set.
//   SETS.<name>.prep = ms => MODELS.prep('<name>', ms);     the load waits for the file, a slice a step; several names in one word: 'atp mac'
//   MODELS.geo('atp', 'alpha', level = 0)    a mesh, for FX.solid({ geo }) (packed: aN, aCol, aBake; its box in userData.box)
//   MODELS.levels('atp', 'alpha')            how many levels it has, finest first
//   MODELS.arr('net', 'pos')                 a named array;   MODELS.meta('net')   its plain numbers and lists
//   MODELS.tex('mac', 'label', { repeat, srgb })   a picture as a texture (made once)
//   MODELS.free('atp')                       lets the file's memory go once a set has what it needs
// The set harness and the app get them the same way (pkgUrl). A file that cannot be had, asked twice, stops the load with a sentence.
//   MODELS.away('dna/hall', make)            make, a generator that works something out for a set's prep and returns it: the same generator, but
//                                            in the app a twin of this program in a Worker has done the work and it only hands it over (below)
//   MODELS.send(texture, renderer)           a texture to the graphics card, for a prep: true once it is there (the app: a strip a frame)
//   MODELS.ask(object, material)             its program asked for, for a prep that draws with it: true once it can draw at once
// For the app's load (loadTwins and loadPrep, e7_app): open() asks for every file at once and has a Worker fetch, inflate and read
// them and decode their pictures; twins(text, ..) starts the twins, one a step; due(set): whether a set's prep would still wait for one of them.
const MODELS = (() => {
  const files = {}, geos = {}, texs = {}, TYPE = { u8: Uint8Array, s8: Int8Array, u16: Uint16Array, s16: Int16Array, u32: Uint32Array, f32: Float32Array };
  const ATTR = { position: [3, true], aN: [2, true], aCol: [4, true], aBake: [4, true], aKind: [4, false], aUv: [2, true] };
  const unzip = b => { const h = new Uint8Array(b, 0, 2); return h[0] === 0x1f && h[1] === 0x8b ? new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : b; };
  function get(name) {
    if (files[name]) return files[name];
    return byHand(name, files[name] = { ready: false, error: null });
  }
  function byHand(name, f) {
    const ask = again => fetch(pkgUrl('data/' + name + '.bin')).then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer(); }).then(unzip).catch(e => (again ? ask(false) : Promise.reject(e)));
    ask(true).then(ab => {
      const d = new DataView(ab), u = new Uint8Array(ab, 0, 4); if (String.fromCharCode(...u) !== 'FUT1') throw new Error('not a model file');
      const n = d.getUint32(4, true); f.head = JSON.parse(new TextDecoder().decode(new Uint8Array(ab, 8, n))); f.base = Math.ceil((8 + n) / 4) * 4; f.ab = ab; f.pics = {};
      return Promise.all(Object.entries(AW.give && !AW.pics.includes(name) ? {} : f.head.images).map(([k, [o, len, mime]]) => createImageBitmap(new Blob([new Uint8Array(ab, f.base + o, len)], { type: mime }), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }).then(b => { f.pics[k] = b; })));
    }).then(() => { f.ready = true; }, e => { f.error = new Error(`the models of '${name}' could not be read: ${e.message}`); });
    return f;
  }
  // true once every named file is here (ms is not needed: nothing is worked out in it; geometries are made as they are asked for)
  function prep(names) { let all = true; for (const n of names.split(' ')) { const f = get(n); if (f.error) throw f.error; if (!f.ready) all = false; } return all && (AW.fx || typeof FX === 'undefined' || FX.prep()); }
  const file = n => { const f = files[n]; if (!f || !f.ready) throw new Error(`MODELS: '${n}' is not read yet (SETS.<name>.prep)`); return f; };
  const view = (f, [o, len, t]) => new TYPE[t](f.ab, f.base + o, len);
  function geo(n, mesh, level = 0) {
    const f = file(n), L = f.head.meshes[mesh]; if (!L) throw new Error(`MODELS: ${n} has no mesh ${mesh} (${Object.keys(f.head.meshes).join(', ')})`);
    const i = Math.min(level, L.length - 1), k = n + '/' + mesh + '/' + i; if (geos[k]) return geos[k];
    const l = L[i], g = geos[k] = new THREE.BufferGeometry(), [a, b] = l.box; g.name = k;
    for (const at in l.arrays) { const v = view(f, l.arrays[at]); if (at === 'index') g.setIndex(new THREE.BufferAttribute(v, 1)); else if (ATTR[at]) g.setAttribute(at, new THREE.BufferAttribute(v, ATTR[at][0], ATTR[at][1] && !(v instanceof Float32Array))); }
    g.userData = { box: l.box, thickMax: l.thickMax, tris: l.tris };
    g.boundingBox = new THREE.Box3(new THREE.Vector3(...a), new THREE.Vector3(a[0] + b[0], a[1] + b[1], a[2] + b[2])); g.boundingSphere = g.boundingBox.getBoundingSphere(new THREE.Sphere());
    return g;
  }
  function tex(n, name, o = {}) {
    const k = n + '/' + name; if (texs[k]) return texs[k];
    const b = file(n).pics[name]; if (!b) throw new Error(`MODELS: ${n} has no picture ${name}`);
    const t = texs[k] = new THREE.Texture(b); t.flipY = false; t.wrapS = t.wrapT = o.repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; t.name = k;
    return t;
  }

  // ---- off the page's thread (loadTwins): a function's own text run in a Worker, or a twin of the whole program up to here
  const AW = { crew: new Set(), got: new Map(), no: {}, due: new Map(), fx: false, give: null, pics: [], made: new Map(), sender: null, asker: null };
  // before: what the Worker's program begins with. work(arg, give, hear): its text may name nothing outside itself; got(what it gives); lost(why):
  // it could not begin, failed, or has not been heard of for 20 s (it says every 2 s that it lives). Returns what tells it something, or null
  function worker(before, work, arg, got, lost) {
    if (typeof Worker === 'undefined' || typeof Blob === 'undefined' || typeof URL === 'undefined' || !URL.createObjectURL) return null;
    let w = null, url = '', t = 0, quiet = 0;
    const end = () => { clearTimeout(t); AW.crew.delete(end); if (w) w.terminate(); w = null; if (url) URL.revokeObjectURL(url); url = ''; }, fail = why => { if (AW.crew.has(end)) { end(); lost(why); } };
    const look = () => { if (++quiet > 3) fail('it went silent'); else t = setTimeout(look, 5000); };   // (looks, not one long wait: a page put to sleep wakes with its timers due and the Worker's words still on their way)
    try {
      url = URL.createObjectURL(new Blob([`postMessage(0); setInterval(() => postMessage(0), 2000);\n`, ...before, `\nPromise.resolve().then(() => (${work})(${JSON.stringify(arg)}, (v, own) => postMessage([v], own || []), f => { onmessage = e => f(e.data); })).catch(e => postMessage(String(e && e.message || e)));`], { type: 'text/javascript' }));
      w = new Worker(url);
    } catch (e) { if (url) URL.revokeObjectURL(url); return null; }
    AW.crew.add(end); t = setTimeout(look, 5000);
    w.onmessage = e => { const m = e.data; if (!AW.crew.has(end)) return; quiet = 0; if (Array.isArray(m)) got(m[0], end); else if (m !== 0) fail(m); };
    w.onerror = e => { if (e && e.preventDefault) e.preventDefault(); fail(e && e.message || 'an error'); }; w.onmessageerror = () => fail('a message it could not read');
    return v => { if (w) w.postMessage(v); };
  }
  // (in the Worker) each file as soon as it is there: { name, ab, head, base, pics } or { name, err }
  async function reader(list, give) {
    await Promise.all(list.map(async ([name, url]) => {
      try {
        const ask = async () => { const r = await fetch(url); if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer(); };
        let ab = await ask().catch(ask); const z = new Uint8Array(ab, 0, 2); if (z[0] === 0x1f && z[1] === 0x8b) ab = await new Response(new Blob([ab]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
        const d = new DataView(ab), n = d.getUint32(4, true); if (d.getUint32(0, true) !== 0x31545546) throw new Error('not a model file');
        const head = JSON.parse(new TextDecoder().decode(new Uint8Array(ab, 8, n))), base = Math.ceil((8 + n) / 4) * 4, pics = {};
        await Promise.all(Object.entries(head.images).map(async ([k, [o, len, mime]]) => { pics[k] = await createImageBitmap(new Blob([new Uint8Array(ab, base + o, len)], { type: mime }), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); }));
        give({ name, ab, head, base, pics }, [ab, ...Object.values(pics)]);
      } catch (e) { give({ name, err: String(e && e.message || e) }); }
    }));
  }
  const whole = f => new URL(pkgUrl(f), document.baseURI).href;   // (a Worker made from text has no folder of its own)
  // every file at once; where there is no Worker, or its work failed, the page reads them itself, as it would without this
  function open(names) {
    const left = new Set(names.filter(n => !files[n])), here = () => { for (const n of left) byHand(n, files[n]); left.clear(); }; for (const n of left) files[n] = { ready: false, error: null };
    if (!worker([], reader, [...left].map(n => [n, whole('data/' + n + '.bin')]), (v, end) => {
      const f = files[v.name]; if (!left.delete(v.name) || !f) return; if (v.err) byHand(v.name, f); else { f.ab = v.ab; f.head = v.head; f.base = v.base; f.pics = v.pics; f.ready = true; } if (!left.size) end();
    }, here)) here();
  }
  // what a twin sends of what it made: plain numbers, lists and typed arrays as they are (a copy: it may need its own again), three.js's
  // geometries, textures, vectors and the like by their numbers. A function among them: it cannot be sent, and the page makes the thing itself
  const PLAIN = ['wrapS', 'wrapT', 'wrapR', 'minFilter', 'magFilter', 'anisotropy', 'format', 'type', 'generateMipmaps', 'premultiplyAlpha', 'flipY', 'unpackAlignment', 'colorSpace', 'name'];
  function pack(v, own, seen = new Map()) {
    if (v === null || typeof v !== 'object') { if (typeof v === 'function') throw new Error('a function'); return v; }
    if (seen.has(v)) return seen.get(v); const put = o => { seen.set(v, o); return o; }, on = x => pack(x, own, seen);
    if (ArrayBuffer.isView(v)) { const c = v.slice(); own.push(c.buffer); return put(c); }
    if (Array.isArray(v)) { const o = [], more = Object.keys(v).filter(k => !/^\d+$/.test(k)), box = put(more.length ? { _: 'list', v: o, and: {} } : o); for (const x of v) o.push(on(x)); for (const k of more) box.and[k] = on(v[k]); return box; }
    if (v instanceof Map || v instanceof Set) return put({ _: v instanceof Map ? 'Map' : 'Set', v: [...v].map(on) });
    if (v.isBufferGeometry) { const o = put({ _: 'geo', at: {}, box: null }); o.name = v.name; o.user = on(v.userData); o.inst = v.isInstancedBufferGeometry ? v.instanceCount : -1; if (v.index) o.ix = on(v.index); for (const k in v.attributes) o.at[k] = on(v.attributes[k]); o.box = on(v.boundingBox); o.ball = on(v.boundingSphere); o.from = v.drawRange.start; o.count = v.drawRange.count === Infinity ? -1 : v.drawRange.count; if (v.groups.length) throw new Error('groups'); return o; }
    if (v.isBufferAttribute) return put({ _: 'at', v: on(v.array), n: v.itemSize, norm: v.normalized, per: v.isInstancedBufferAttribute ? v.meshPerAttribute : 0 });
    if (v.isTexture) {
      const o = put({ _: v.isCubeTexture ? 'CubeTexture' : v.isData3DTexture ? 'Data3DTexture' : v.isDataArrayTexture ? 'DataArrayTexture' : v.isDataTexture ? 'DataTexture' : '' }); if (!o._) throw new Error('a picture');
      for (const k of PLAIN) o[k] = v[k]; const im = i => on(i.isTexture ? i : { data: i.data, width: i.width, height: i.height, depth: i.depth }); o.im = Array.isArray(v.image) ? v.image.map(im) : im(v.image); o.mips = v.mipmaps.map(m => (Array.isArray(m.image) ? { image: m.image.map(im) } : im(m))); return o;
    }
    if (v.toArray && v.constructor !== Object) { const k = ['Vector2', 'Vector3', 'Vector4', 'Quaternion', 'Color', 'Matrix3', 'Matrix4', 'Euler'].find(k => v.constructor === THREE[k]); if (k) return put({ _: k, v: v.toArray() }); }
    if (v.isBox3) return put({ _: 'Box3', a: v.min.toArray(), b: v.max.toArray() }); if (v.isSphere) return put({ _: 'Sphere', a: v.center.toArray(), r: v.radius });
    if (v.constructor !== Object) throw new Error('a ' + (v.constructor && v.constructor.name)); const o = put({}); for (const k in v) o[k] = on(v[k]); return o;
  }
  function unpack(o, seen = new Map()) {
    if (o === null || typeof o !== 'object' || ArrayBuffer.isView(o)) return o; if (seen.has(o)) return seen.get(o);
    const put = v => { seen.set(o, v); return v; }, off = x => unpack(x, seen), T = THREE;
    if (Array.isArray(o)) { put(o); for (let i = 0; i < o.length; i++) if (typeof o[i] === 'object') o[i] = off(o[i]); return o; }
    switch (o._) {
      case undefined: put(o); for (const k in o) if (typeof o[k] === 'object') o[k] = off(o[k]); return o;
      case 'list': { const v = put(off(o.v)); for (const k in o.and) v[k] = off(o.and[k]); return v; }
      case 'Map': return put(new Map(o.v.map(off))); case 'Set': return put(new Set(o.v.map(off)));
      case 'geo': { const g = put(o.inst < 0 ? new T.BufferGeometry() : new T.InstancedBufferGeometry()); if (o.inst >= 0) g.instanceCount = o.inst; g.name = o.name; g.userData = off(o.user); if (o.ix) g.setIndex(off(o.ix)); for (const k in o.at) g.setAttribute(k, off(o.at[k])); g.boundingBox = off(o.box); g.boundingSphere = off(o.ball); g.setDrawRange(o.from, o.count < 0 ? Infinity : o.count); return g; }
      case 'at': return put(o.per ? new T.InstancedBufferAttribute(o.v, o.n, o.norm, o.per) : new T.BufferAttribute(o.v, o.n, o.norm));
      case 'Box3': return put(new T.Box3(new T.Vector3(...o.a), new T.Vector3(...o.b))); case 'Sphere': return put(new T.Sphere(new T.Vector3(...o.a), o.r));
      case 'CubeTexture': case 'DataTexture': case 'DataArrayTexture': case 'Data3DTexture': {
        const im = off(o.im), t = put(o._ === 'CubeTexture' ? new T.CubeTexture(im) : new T[o._](im.data, im.width, im.height, im.depth)); for (const k of PLAIN) t[k] = o[k]; t.mipmaps = off(o.mips); t.needsUpdate = true; return t;
      }
      default: { const v = put(new T[o._]()); v.fromArray(o.v); return v; }
    }
  }
  function away(name, make) {
    return function* () {
      if (AW.give) { if (!AW.made.has(name)) { const v = yield* make(); AW.made.set(name, v); AW.give(name, v); } return AW.made.get(name); }
      if (AW.got.has(name)) { const v = AW.got.get(name); AW.got.delete(name); return unpack(v); } return yield* make();
    };
  }
  // the twins: this program's own text up to the end of the sets (a list of its pieces), run in Workers. jobs: [[set, ...], ...], each list one
  // twin's work from beginning to end, the most wanted first; 'fx' is the light's two pictures. Each set's prep is gone through there, and what
  // it makes with away() comes back; then the set is no longer due. A twin that fails: its sets are made here, as without it
  async function twin(A, give, hear) {
    self.window = self; self.matchMedia = () => ({ matches: false, addEventListener() {} }); self.document = { createElement: t => (t === 'canvas' ? new OffscreenCanvas(1, 1) : {}), documentElement: {}, addEventListener() {} };
    const jobs = []; let on = null, t = 0; hear(j => { jobs.push(j); if (on) on(); });
    importScripts(...A.three); const { SETS, MODELS, FX } = STORY({ pkgUrl: (k, f) => A.base + f + (A.tag[f] || ''), register() {} }), rest = ms => new Promise(r => { t = setTimeout(r, ms); });
    // (a light worked out in the shaders has no picture to hand over: its uEnv is then a number)
    let env = false; const light = () => { const v = FX.u.uEnv.value; if (v && !env) { env = true; if (v.isTexture) MODELS.gift('fx/env', v); give({ done: 'env' }); } };
    MODELS.beTwin(A.pics, (name, v) => { const own = []; let p = null, no = ''; try { p = MODELS.pack(v, own); } catch (e) { no = String(e.message || e); } give(no ? { name, no } : { name, v: p }, no ? [] : own); });
    give({ here: 1 });
    for (;;) {
      if (!jobs.length) { await new Promise(r => { on = r; }); on = null; continue; }
      const sets = jobs.shift();
      for (const k of sets) { try { while (!(k === 'fx' ? FX.prep() : SETS[k].prep(40))) { if (k === 'fx') light(); await rest(2); } if (k === 'fx') { light(); MODELS.gift('fx/grain', FX.u.uGrain.value); } give({ done: k }); } catch (e) { give({ done: k, no: String(e && e.message || e) }); } }
      give({ free: 1 });
    }
  }
  // pics: the files whose pictures a set's prep looks into (they are not decoded again for the others)
  function* twins(text, jobs, n, pics = []) {
    const queue = jobs.slice(), arg = { three: [...document.scripts].map(s => s.src).filter(s => /\/three[\w.-]*\.js/.test(s)), base: '', tag: {}, pics }, at = pkgUrl('data/net.bin').indexOf('data/net.bin'); arg.base = new URL(pkgUrl('data/net.bin').slice(0, at), document.baseURI).href;
    const all = (typeof pkgMeta === 'function' && pkgMeta() && pkgMeta().files) || {}; for (const f in all) arg.tag[f] = pkgUrl(f).split(f)[1] || '';
    for (const j of jobs) for (const k of j) { AW.due.set(k, true); if (k === 'fx') AW.due.set('env', true); }
    const gone = j => { for (const k of j) { AW.due.delete(k); if (k === 'fx') AW.due.delete('env'); } };
    for (let i = 0; i < n; i++) {
      let mine = null; const next = () => { mine = queue.shift() || null; if (mine) tell(mine); else end(); }; let end = () => {};
      const tell = worker(text, twin, arg, (v, stop) => {
        end = stop; if (MODELS.log) MODELS.log.push([Math.round(performance.now()), i, v.here ? 'here' : v.free ? 'free' : v.done ? 'done ' + v.done : 'got ' + v.name]); if (v.here || v.free) next(); else if (v.done) { AW.due.delete(v.done); if (v.no) AW.no[v.done] = v.no; } else if (v.no) AW.no[v.name] = v.no; else { if (v.name.startsWith('fx/')) FX.u[v.name === 'fx/env' ? 'uEnv' : 'uGrain'].value = unpack(v.v); else AW.got.set(v.name, v.v); }
      }, why => { console.warn(KEY + ': a twin was lost (' + why + '); its work is done on the page'); gone(mine || []); if (!--on) queue.splice(0).forEach(gone); });
      if (tell) on++; yield;
    }
    if (!on) AW.due.clear();
  }
  let on = 0;
  const due = k => AW.due.has(k);

  return { open, twins, get twin() { return !!AW.give; }, refused: AW.no, due, away, pack, unpack, end: () => { for (const f of [...AW.crew]) f(); AW.got.clear(); AW.due.clear(); }, beTwin: (pics, give) => { AW.pics = pics; AW.give = give; AW.fx = true; }, gift: (name, v) => AW.give(name, v),
    lazyFX: v => { AW.fx = v; }, set sender(f) { AW.sender = f; }, set asker(f) { AW.asker = f; }, ask: (o, m) => !AW.asker || AW.asker(o, m), send: (t, r) => { if (!t) return true; if (AW.sender) return AW.sender(t); r.initTexture(t); return true; },
    get, prep, geo, tex, levels: (n, m) => (file(n).head.meshes[m] || []).length, names: n => Object.keys(file(n).head.meshes), has: (n, m) => !!file(n).head.meshes[m], arr: (n, a) => { const f = file(n), v = f.head.arrays[a]; if (!v) throw new Error(`MODELS: ${n} has no array ${a}`); return view(f, v); }, meta: n => file(n).head.meta, free: n => { const f = files[n]; if (f) f.ab = null; },
    dispose() { MODELS.end(); for (const k in texs) { const b = texs[k].image; texs[k].dispose(); if (b && b.close) b.close(); delete texs[k]; } for (const k in geos) { geos[k].dispose(); delete geos[k]; } for (const k in files) delete files[k]; } };
})();
//#part LENS
// The page's camera: what a lens adds to the picture, on a page only (a headset is drawn straight). The story draws its scene linear into a
// target of ours (FX.u.uFin 0); then a shade where things touch, the blur of what is out of focus, a little glow, the film
// curve, a slight lift, a vignette and a fine grain. Nothing here is needed to read the picture, nothing is made in a headset, and
// whatever goes wrong the frame is drawn straight. Taken over from All the way in 3 (packages/dive3/src/sets/lens.js), less its air.
//
//   LENS.draw(renderer, scene, camera, t, dt)   true: it drew the frame; false: draw it straight (uFin is then 1)
//   LENS.at (a THREE.Vector3, world), LENS.aperture   where it is focused, and how much blurs (0: all sharp; 0.3 a little, 1 a macro shot)
//   LENS.after     the groups drawn after the lens, straight to the canvas, over everything (the ruler)
//   LENS.step      3 full, 2 near things stay sharp, 1 no blur and no shade (glow and grade only), 0 off
//   LENS.set(n, keep = true)   this device's own choice, the most it may use (kept in this browser unless keep is false)
//   LENS.auto      false holds the step where it is (pictures, tests); true: steps by the frame rate
//   LENS.warm(renderer)        one piece of the start a call, true while there is more: for a load step
//   LENS.tune      how much of each part, 1 as designed; all 0 leaves only the film curve
//   LENS.fail(why)   LENS.dispose()   LENS.why (what failed last)
//
// Method after "Cloud Forest" by Robin Witzner (MIT, src/render/optics.ts: the blur's formula, contact shade by pairs, the glow's and
// the grade's strengths), written anew; the layers after Jimenez, "Next Generation Post Processing" (2014).
const LENS = (() => {
  const MAXPX = 2.35e6, STORE = KEY + '.lens', NAR = 32, FAR = 22;
  const T = { on: false, w: 0, h: 0, cw: 0, ch: 0, n: 0, spread: 1, step: -1, check: 0, warm: 0, rt: {}, ps: {}, r: null, tri: null, cam: null, noise: null, xr: null, gl: null };
  const Q = { n: 0, s: 0, low: 0, high: 0, skip: 2.5, up: 1e9, wait: 0 };       // (the quality steps' own clock, all in seconds of drawn frames)
  const U = {};

  // ------------------------------------------------------------------------------------------------ the shaders --
  const HEAD = `precision highp float; precision highp int; precision highp sampler2D; precision highp sampler3D;
uniform sampler2D uPic, uDep, uNoi;
uniform vec4 uSize, uProj, uCoc;      // px and 1 / px of the scene's target; the lens's own numbers; blur: strength, focus, least, most (px)
uniform vec2 uOff;
in vec2 vUv;
float dist(float d) { return uProj.x / (2.0 * d - 1.0 + uProj.y); }                       // from a depth to the distance along the look
float coc(float z) { return clamp(uCoc.x * (uCoc.y - z) / max(z, 0.02), uCoc.z, uCoc.w); }
vec2 noi(vec2 o) { return texelFetch(uNoi, ivec2(mod(gl_FragCoord.xy + o, 128.0)), 0).rg; }
vec3 clean(vec3 c) { return dot(c, vec3(1.0)) < 1e4 ? clamp(c, 0.0, 16.0) : vec3(0.0); }  // (a bad number in one pixel never spreads)
float luma(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
const mat2 GOLD = mat2(-0.73737, 0.67549, -0.67549, -0.73737);
`;
  const FS = {
    // the shade where things touch; alpha: the distance it was worked out for, so that join keeps to edges
    air: `layout(location = 0) out vec4 o; uniform float uShade;
float touch(float z) {                                // pairs of depths either side: on a flat face, however it leans, the two cancel
  if (z > 24.0 || uShade <= 0.0) return 1.0;
  float sc = 0.5 * uSize.y * uProj.w, rad = clamp(0.15 * sc / z, 3.0, 0.045 * uSize.y), a = noi(vec2(37.0, 11.0)).g * 6.2831853, occ = 0.0;
  vec2 dir = vec2(cos(a), sin(a));
  for (int i = 0; i < 10; i++) {
    float r = rad * (0.06 + 0.1 * float(i));
    vec2 f = dir * uSize.zw * r;
    float p = z - dist(texture(uDep, vUv + f).r), m = z - dist(texture(uDep, vUv - f).r), h = r * z / sc + 1e-4;
    occ += max(clamp(p / h, -1.0, 1.0) + clamp(m / h, -1.0, 1.0) - 0.16, 0.0) * (1.0 - smoothstep(0.06, 0.36, max(abs(p), abs(m))));
    dir = GOLD * dir;
  }
  return 1.0 - uShade * min(occ * 0.05, 0.45);
}
void main() {
  float z = dist(texelFetch(uDep, ivec2(gl_FragCoord.xy * 3.0), 0).r);
  o = vec4(0.0, 0.0, touch(z), z);
}`,
    // the small picture laid over the full one
    join: `layout(location = 0) out vec4 o; uniform sampler2D uAirT;
void main() {
  ivec2 p = ivec2(gl_FragCoord.xy);
  vec3 c = clean(texelFetch(uPic, p, 0).rgb);
  float z = dist(texelFetch(uDep, p, 0).r);
  {                                                   // nine places of the small picture, those at this distance only
    vec2 s = vec2(textureSize(uAirT, 0)), q = gl_FragCoord.xy / 3.0; ivec2 m = ivec2(s) - 1; vec3 sum = vec3(0.0); float all = 1e-6;
    for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
      ivec2 i = ivec2(q) + ivec2(x, y); vec2 e = max(1.5 - abs(vec2(i) + 0.5 - q), 0.0); vec4 v = texelFetch(uAirT, clamp(i, ivec2(0), m), 0);
      float w = e.x * e.y / (0.03 + abs(v.a - z) / z); sum += v.xyz * w; all += w;
    }
    c *= sum.z / all;
  }
  o = vec4(c, coc(z));
}`,
    // half size: each of the four pixels goes to the far, the near and the behind picture by its weight, with the alpha that
    // undoes it. A pixel beside something nearer goes with that: multisampling has mixed the two (or hairs would break into dashes)
    split: `layout(location = 0) out vec4 oFar; layout(location = 1) out vec4 oNear; layout(location = 2) out vec4 oCoc; layout(location = 3) out vec4 oBack;
void main() {
  ivec2 b = ivec2(gl_FragCoord.xy) * 2 - 1, m = ivec2(uSize.xy) - 1; vec4 s[16];
  for (int i = 0; i < 16; i++) s[i] = texelFetch(uPic, clamp(b + ivec2(i & 3, i >> 2), ivec2(0), m), 0);
  oFar = oNear = oCoc = oBack = vec4(0.0);
  for (int k = 0; k < 4; k++) {
    int i = 5 + (k & 1) + 4 * (k >> 1); vec4 c = s[i];
    float hi = max(max(max(s[i - 5].a, s[i - 4].a), max(s[i - 3].a, s[i - 1].a)), max(max(s[i + 1].a, s[i + 3].a), max(s[i + 4].a, s[i + 5].a)));
    float e = mix(c.a, hi, smoothstep(1.0, 2.5, hi - c.a)), f = smoothstep(0.4, 1.6, -e), g = max(hi, c.a), n = smoothstep(0.6, 2.8, g), a = 1.0 - smoothstep(1.5, 3.0, g);
    oFar += vec4(c.rgb, 1.0) * f; oNear += vec4(c.rgb, 1.0) * n; oCoc += vec4(-e * f, g * n, g * g * n, 0.0); oBack += vec4(c.rgb, 1.0) * a;
  }
  oFar *= 0.25; oNear *= 0.25; oCoc *= 0.25; oBack *= 0.25;
}`,
    // half size: the disc of each. far: the average of the far places whose own disc reaches here. near: each place's light
    // spread over its own disc, so alpha is how much of the view it covers (the nearest things there only: a near ground under a
    // nearer ball goes under it). under: what shows through that edge, from around it
    gather: `layout(location = 0) out vec4 oFar; layout(location = 1) out vec4 oNear; layout(location = 2) out vec4 oUnder;
uniform sampler2D uFar, uNear, uCc, uBack; uniform float uNearOn;
void main() {
  vec2 px = 2.0 * uSize.zw; ivec2 q = ivec2(gl_FragCoord.xy); vec2 uv = gl_FragCoord.xy * px;
  float turn = noi(vec2(71.0, 3.0)).r * 0.5; vec2 dir = vec2(cos(turn), sin(turn));
  oFar = oNear = oUnder = vec4(0.0);
  vec4 fw = textureLod(uFar, uv, 3.0); float rf = 0.0;
  if (fw.a > 0.001) {
    vec4 f0 = texelFetch(uFar, q, 0); rf = mix(textureLod(uCc, uv, 3.0).r / fw.a, texelFetch(uCc, q, 0).r / max(f0.a, 1e-3), smoothstep(0.0, 0.5, f0.a));
    float foot = max(rf * ${Math.sqrt(Math.PI / FAR).toFixed(4)}, 1.0), lod = max(log2(foot * 0.5) + 0.25, 0.0), has = 0.0; vec2 d = dir;
    for (int i = 0; i < ${FAR}; i++) {
      float r = rf * sqrt((float(i) + 0.5) / ${FAR}.0); vec2 u = uv + d * uSize.zw * r; vec4 s = textureLod(uFar, u, lod); has += s.a;
      if (s.a > 0.0) oFar += s * smoothstep(r - 0.6 * foot - 0.5, r + 0.4 * foot, textureLod(uCc, u, lod).r / s.a);
      d = GOLD * d;
    }
    oFar = oFar.a > 1e-3 ? vec4(oFar.rgb / oFar.a, 1.0) : vec4(fw.rgb / fw.a, 1.0);
    oFar *= smoothstep(0.02, 0.15, has / ${FAR}.0);   // (behind a close comb of hairs there is next to nothing to go by: left sharp, not guessed)
  }
  if (uNearOn < 0.5) return;
  float rn = 0.0, top = 0.0;                          // the largest near disc that may reach here; top comes in softly, or its squares would show
  for (int i = 0; i < 5; i++) { vec2 e = i == 0 ? vec2(0.0) : vec2(i < 3 ? -16.0 : 16.0, (i & 1) == 0 ? -16.0 : 16.0); vec4 c = textureLod(uCc, uv + e * px, 4.0); if (c.g > 1e-4) { rn = max(rn, c.b / c.g); top = max(top, c.b / c.g * smoothstep(0.0, 0.3, c.g)); } }
  if (rn <= 0.0) return;
  rn = min(rn * 1.15 + 1.0, uCoc.w);
  // under: a place that is itself not of the nearest things keeps its own light, spread over its own disc, and goes over
  // to what lies round about as the edge covers it; one that is takes that alone. So both sides of an outline meet
  vec4 n0 = texelFetch(uNear, q, 0), own = texelFetch(uBack, q, 0), un = vec4(0.0); own.rgb = mix(own.rgb, oFar.rgb / max(oFar.a, 1e-3) * own.a, smoothstep(0.6, 2.8, rf) * oFar.a);
  float c0 = texelFetch(uCc, q, 0).g / max(n0.a, 1e-3);
  if (n0.a > 0.01 && c0 < 0.65 * top) {
    float foot = max(c0 * 0.56, 1.0), lod = max(log2(foot * 0.5) + 0.5, 0.0); vec2 d = dir;
    for (int i = 0; i < 10; i++) {
      float r = c0 * sqrt((float(i) + 0.5) / 10.0); vec2 u = uv + d * uSize.zw * r; vec4 s = textureLod(uNear, u, lod); d = GOLD * d;
      if (s.a > 0.0) { float c = textureLod(uCc, u, lod).g / s.a; own += s * (smoothstep(r - 0.5 * foot, r + 0.5 * foot, c) * (1.0 - smoothstep(0.35 * top, 0.65 * top, c))); }
    }
  }
  for (int i = 0; i < ${NAR}; i++) {
    float x = (float(i) + 0.5) / ${NAR}.0, r = rn * pow(x, 0.7), da = 1.4 * pow(x, 0.4) / ${NAR}.0, foot = max(rn * sqrt(3.14159 * da), 1.0), lod = max(log2(foot * 0.5) + 0.5, 0.0), by = 1.1 - r / rn;
    vec2 u = uv + dir * uSize.zw * r; vec4 s = textureLod(uNear, u, lod); un += textureLod(uBack, u, lod) * by;
    if (s.a > 0.0) {
      float c = max(textureLod(uCc, u, lod).g / s.a, 1.0), on = smoothstep(r - 0.5 * foot, r + 0.5 * foot, c), front = smoothstep(0.35 * top, 0.65 * top, c);
      oNear += s * (front * on * da * rn * rn / (c * c)); un += s * ((1.0 - front) * by);
    }
    dir = GOLD * dir;
  }
  oNear *= 1.06; if (oNear.a > 1.0) oNear /= oNear.a;
  float mine = min(own.a * 2.0, 1.0), k = max(1.0 - mine, smoothstep(0.12, 0.48, oNear.a)) * smoothstep(0.0, 0.6, un.a);
  if (mine + k > 0.0) oUnder = vec4(mix(own.rgb / max(own.a, 1e-3), un.rgb / max(un.a, 1e-3), k), 1.0) * max(mine, k);
}`,
    // the glow on its way down: thirteen places, so a small light never jumps from one square to the next. The first time only
    // what is brighter than a lit surface goes in (a surface's own glow is a veil: the curve is steep near black), and
    // single bright pixels count less (no sparks)
    down: `layout(location = 0) out vec4 o; uniform sampler2D uSrc; uniform vec4 uStep;
vec4 tap(vec2 e) {
  vec3 c = clean(textureLod(uSrc, vUv + e * uStep.xy, 0.0).rgb);
  if (uStep.z > 0.5) { float l = max(c.r, max(c.g, c.b)); l *= l * l; c *= l / (l + 1.0); }
  return vec4(c, 1.0);
}
vec4 box(vec4 a, vec4 b, vec4 c, vec4 d, float w) { vec4 s = (a + b + c + d) * 0.25; return s * (w * (uStep.z > 0.5 ? 1.0 / (1.0 + 0.3 * luma(s.rgb)) : 1.0)); }
void main() {
  vec4 m = tap(vec2(0.0)), a = tap(vec2(-2.0, -2.0)), b = tap(vec2(0.0, -2.0)), c = tap(vec2(2.0, -2.0)), d = tap(vec2(-2.0, 0.0)), e = tap(vec2(2.0, 0.0)),
    f = tap(vec2(-2.0, 2.0)), g = tap(vec2(0.0, 2.0)), h = tap(vec2(2.0, 2.0)), i = tap(vec2(-1.0, -1.0)), j = tap(vec2(1.0, -1.0)), k = tap(vec2(-1.0, 1.0)), l = tap(vec2(1.0, 1.0));
  vec4 s = box(i, j, k, l, 0.5) + box(a, b, d, m, 0.125) + box(b, c, m, e, 0.125) + box(d, m, f, g, 0.125) + box(m, e, g, h, 0.125);
  o = vec4(s.rgb / s.a, 1.0);
}`,
    rise: `layout(location = 0) out vec4 o; uniform sampler2D uSrc; uniform vec4 uStep;
void main() {
  vec3 s = vec3(0.0);
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) s += textureLod(uSrc, vUv + vec2(x, y) * uStep.xy, 0.0).rgb * float((2 - abs(x)) * (2 - abs(y)));
  o = vec4(s / 16.0, uStep.w);                        // (blended over the level below by this alpha)
}`,
    finish: `layout(location = 0) out vec4 o; uniform sampler2D uFarG, uNearG, uUnder, uGlowT; uniform vec4 uHow, uLook; uniform vec3 uGrain;
vec3 d3Curve(vec3 c) { vec3 q = 6.2 * c; return c * (q + 0.5) / (c * (q + 1.7) + 0.06); }
void main() {
  ivec2 p = ivec2(gl_FragCoord.xy), m = ivec2(uSize.xy) - 1; vec4 C = texelFetch(uPic, p, 0); vec3 col = clean(C.rgb);
  if (uHow.x > 0.5) {
    float c = C.a, w = abs(c); vec3 B = col;
    vec4 n[4]; n[0] = texelFetch(uPic, clamp(p + ivec2(1, 0), ivec2(0), m), 0); n[1] = texelFetch(uPic, clamp(p - ivec2(1, 0), ivec2(0), m), 0);
    n[2] = texelFetch(uPic, clamp(p + ivec2(0, 1), ivec2(0), m), 0); n[3] = texelFetch(uPic, clamp(p - ivec2(0, 1), ivec2(0), m), 0);
    float hi = max(max(max(n[0].a, n[1].a), max(n[2].a, n[3].a)), c);
    if (c < -0.6) { vec4 f = texture(uFarG, vUv); if (f.a > 0.01) B = mix(B, f.rgb / f.a, smoothstep(0.6, 2.8, w) * smoothstep(0.02, 0.3, f.a)); }
    float e = hi - c;
    if (c < -1.0 && e > 1.0 && hi > -2.5) {                      // an edge before a blurred ground: multisampling mixed the two; keep the edge's share
      vec4 F = vec4(0.0), S = vec4(0.0);              // F: the edge's colour; S: the ground's, on the side away from it
      for (int i = 0; i < 4; i++) { float k = smoothstep(0.4, 0.8, (n[i].a - c) / e), a = smoothstep(0.4, 0.8, (n[i ^ 1].a - c) / e); F += vec4(n[i].rgb, 1.0) * k; S += vec4(n[i ^ 1].rgb, 1.0) * (k * (1.0 - a)); }
      if (F.a > 0.01) {
        F.rgb /= F.a; vec3 g = S.a > 0.3 ? S.rgb / S.a : B, x = F.rgb - g; float a = clamp(dot(col - g, x) / max(dot(x, x), 1e-5), 0.0, 1.0);
        B = mix(B, F.rgb, a * smoothstep(1.0, 2.0, e) * smoothstep(-2.5, -1.0, hi));
      }
    }
    if (uHow.y > 0.5) {
      vec4 N = texture(uNearG, vUv);
      vec4 b = texture(uUnder, vUv);                  // under the edge both sides fade to the same, or the thing's own outline would show
      vec4 g = b + vec4(N.rgb, N.a) * (1.0 - b.a);   // (deep inside, where nothing else reaches: its own colour)
      float h = smoothstep(0.6, 2.8, hi), A = min(N.a, 1.0);     // h: how much of this place itself went to the near picture
      if (g.a > 1e-3) B = mix(B, g.rgb / g.a, max(max(h - A, 0.0) / (1.001 - A) * min(g.a * 4.0, 1.0), smoothstep(0.12, 0.48, (A - h) / (1.001 - h)) * b.a));
      B = N.rgb + (1.0 - min(N.a, 1.0)) * B;
    }
    col = B;
  }
  vec3 g = texture(uGlowT, vUv).rgb;
  col += 0.1 * g * uLook.x;
  vec2 v = vUv - 0.5; col *= 1.0 + (0.03 - 0.72 * dot(v, v)) * uLook.y;
  col = d3Curve(col);
  col = mix(col, col * vec3(0.99, 0.993, 0.975) + vec3(0.008, 0.0115, 0.0165), uLook.z);
  if (uHow.z > 0.5) { vec2 a = noi(uGrain.xy); col += (a.x + a.y - 1.0) / 255.0 + (a.x - 0.5) * uGrain.z * (0.55 + 1.8 * col * (1.0 - col)); }
  o = vec4(col, 1.0);
}`,
    // larger than the scene's target: a cubic that keeps edges, on finished colours so that no highlight rings
    up: `layout(location = 0) out vec4 o; uniform sampler2D uSrc; uniform vec3 uGrain;
void main() {
  vec2 s = uSize.xy, p = vUv * s, c = floor(p - 0.5) + 0.5, f = p - c;
  vec2 w0 = f * (-0.5 + f * (1.0 - 0.5 * f)), w1 = 1.0 + f * f * (-2.5 + 1.5 * f), w2 = f * (0.5 + f * (2.0 - 1.5 * f)), w3 = f * f * (-0.5 + 0.5 * f), wm = w1 + w2;
  vec2 a = (c - 1.0) / s, b = (c + w2 / wm) / s, d = (c + 2.0) / s; vec4 k = vec4(0.0);
  k += vec4(texture(uSrc, vec2(b.x, a.y)).rgb, 1.0) * wm.x * w0.y; k += vec4(texture(uSrc, vec2(a.x, b.y)).rgb, 1.0) * w0.x * wm.y;
  k += vec4(texture(uSrc, b).rgb, 1.0) * wm.x * wm.y; k += vec4(texture(uSrc, vec2(d.x, b.y)).rgb, 1.0) * w3.x * wm.y; k += vec4(texture(uSrc, vec2(b.x, d.y)).rgb, 1.0) * wm.x * w3.y;
  vec3 col = clamp(k.rgb / k.a, 0.0, 1.0);
  vec2 n = noi(uGrain.xy); col += (n.x + n.y - 1.0) / 255.0 + (n.x - 0.5) * uGrain.z * (0.55 + 1.8 * col * (1.0 - col));
  o = vec4(col, 1.0);
}`,
  };
  const VS = 'out vec2 vUv; void main() { vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }';
  const NAMES = Object.keys(FS);

  // ------------------------------------------------------------------------------------------ made once, at first use --
  const seeded = a => () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  // two pictures of blue noise, 128 x 128: even at every size, with no clumps (white noise less its own blur, ranked, five times)
  function blue() {
    const n = 128, N = n * n, d = new Uint8Array(4 * N), r = seeded(9241), K = [0.36, 0.23, 0.07, 0.02];
    let a = new Float32Array(N), b = new Float32Array(N); const o = new Uint32Array(N);
    for (let c = 0; c < 2; c++) {
      for (let i = 0; i < N; i++) a[i] = r();
      for (let k = 0; k < 5; k++) {
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let s = 0; for (let e = -3; e <= 3; e++) s += K[Math.abs(e)] * a[y * n + ((x + e) & 127)]; b[y * n + x] = s; }
        for (let i = 0; i < N; i++) o[i] = i;
        const h = new Float32Array(N);
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let s = 0; for (let e = -3; e <= 3; e++) s += K[Math.abs(e)] * b[((y + e) & 127) * n + x]; h[y * n + x] = a[y * n + x] - s; }
        o.sort((i, j) => h[i] - h[j]); for (let i = 0; i < N; i++) a[o[i]] = (i + 0.5) / N;
      }
      for (let i = 0; i < N; i++) d[4 * i + c] = a[i] * 256;
    }
    for (let i = 0; i < N; i++) d[4 * i + 3] = 255;
    const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat); t.needsUpdate = true; return t;
  }
  const PASS = {   // each pass's own uniforms beside HEAD's
    air: ['uShade'], join: ['uAirT'], split: [], gather: ['uFar', 'uNear', 'uCc', 'uBack', 'uNearOn'],
    down: ['uSrc', 'uStep'], rise: ['uSrc', 'uStep'], finish: ['uFarG', 'uNearG', 'uUnder', 'uGlowT', 'uHow', 'uLook', 'uGrain'], up: ['uSrc', 'uGrain'],
  };
  function uniforms() {
    const v = (n, x) => { U[n] = { value: x }; };
    for (const n of ['uPic', 'uDep', 'uNoi', 'uAirT', 'uFar', 'uNear', 'uCc', 'uFarG', 'uNearG', 'uBack', 'uUnder', 'uGlowT', 'uSrc']) v(n, null);
    for (const n of ['uSize', 'uProj', 'uCoc', 'uStep', 'uHow', 'uLook']) v(n, new THREE.Vector4());
    for (const n of ['uGrain']) v(n, new THREE.Vector3());
    v('uOff', new THREE.Vector2()); v('uShade', 0); v('uNearOn', 0);
  }
  function material(k) {
    const u = {}; for (const n of ['uPic', 'uDep', 'uNoi', 'uSize', 'uProj', 'uCoc', 'uOff'].concat(PASS[k])) u[n] = U[n];
    return new THREE.ShaderMaterial(Object.assign({ name: 'lens.' + k, glslVersion: THREE.GLSL3, uniforms: u, vertexShader: VS, fragmentShader: HEAD + FS[k], depthTest: false, depthWrite: false, toneMapped: false },
      k === 'rise' ? { transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor } : { blending: THREE.NoBlending }));
  }
  const _s = new THREE.Vector2(), _v = new THREE.Vector3(), _cc = new THREE.Color(), _cl = new THREE.Color();

  // one piece of the start a call: the noise, then a program at a time, compiled and asked whether it links
  function warm(r) {
    if (T.warm > NAMES.length) return false;
    if (!T.warm) {
      if (!T.on) { uniforms(); T.on = true; }
      T.gl = r.getContext();
      if (!r.extensions.has('EXT_color_buffer_float') && !r.extensions.has('EXT_color_buffer_half_float')) throw Error('no half-float targets');
      T.tri = new THREE.BufferGeometry(); T.tri.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
      T.cam = new THREE.Camera(); T.noise = blue(); U.uNoi.value = T.noise;
      T.xr = () => sleep(); r.xr.addEventListener('sessionstart', T.xr); T.r = r;   // (a headset session: every target freed at once)
    } else {
      const k = NAMES[T.warm - 1], m = new THREE.Mesh(T.tri, material(k)); m.frustumCulled = false; m.matrixAutoUpdate = false; T.ps[k] = m;
      r.compile(m, T.cam);
      const p = CARD.prog(r, m.material);
      if (!p || !T.gl.getProgramParameter(p.program, T.gl.LINK_STATUS)) throw Error('its shader "' + k + '" does not compile');
    }
    T.warm++; return true;
  }
  const target = (w, h, o) => new THREE.WebGLRenderTarget(w, h, Object.assign({ type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, generateMipmaps: false }, o));
  const MIP = { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter };
  // the targets this step needs, at this size; made or freed as the step changes (the first check follows)
  function need(k, on, w, h, o) {
    const R = T.rt;
    if (!on) { if (R[k]) { free(R[k]); R[k] = null; } return; }
    if (R[k]) { if (R[k].width !== w || R[k].height !== h) { R[k].setSize(w, h); T.check = 1; } return; }
    if (k === 'scene') { o = Object.assign({ depthBuffer: true, samples: Math.min(4, T.r.capabilities.maxSamples) }, o); o.depthTexture = new THREE.DepthTexture(w, h, THREE.UnsignedIntType); }
    R[k] = target(w, h, o); T.check = 1;
  }
  function free(rt) { if (rt.depthTexture) rt.depthTexture.dispose(); rt.dispose(); }
  function size(cw, ch, step) {
    const k = Math.min(1, Math.sqrt(MAXPX / (cw * ch))), w = Math.max(8, Math.round(cw * k)), h = Math.max(8, Math.round(ch * k)), hw = Math.ceil(w / 2), hh = Math.ceil(h / 2);
    T.w = w; T.h = h; T.cw = cw; T.ch = ch;
    need('scene', true, w, h); need('join', step > 1, w, h); need('air', step > 1, Math.ceil(w / 3), Math.ceil(h / 3), { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
    need('split', step > 1, hw, hh, Object.assign({ count: 4 }, MIP)); need('gather', step > 1, hw, hh, { count: 3 });
    need('out', w !== cw || h !== ch, w, h);
    const n = Math.max(3, Math.min(7, Math.round(Math.log2(h / 17)))); T.spread = Math.min(1.35, h / (17 << n));   // (the glow's widest ring: the same share of the picture at any size)
    for (let i = 0, x = hw, y = hh; i < 7; i++, x = Math.max(2, Math.ceil(x / 2)), y = Math.max(2, Math.ceil(y / 2))) need('g' + i, i < n, x, y);
    T.n = n;
  }

  // --------------------------------------------------------------------------------------------------- a frame --
  const cast = (r, k, to) => {
    r.setRenderTarget(to);
    if (T.check && to && T.gl.checkFramebufferStatus(T.gl.FRAMEBUFFER) !== T.gl.FRAMEBUFFER_COMPLETE) throw Error('its target for "' + k + '" is not complete');
    r.render(T.ps[k], T.cam);
  };
  // the finished colour whose curve is y, back to linear (the clear colour is a finished one)
  const undo = y => { y = Math.min(y, 0.999); const a = 6.2 * (1 - y), b = 0.5 - 1.7 * y; return (-b + Math.sqrt(b * b + 0.24 * a * y)) / (2 * a); };
  const frac = x => x - Math.floor(x);
  const after = [];
  function passes(r, scene, cam, t, step) {
    const R = T.rt, P = cam.projectionMatrix.elements, tn = LENS.tune, w = T.w, h = T.h, S = U.uStep.value;
    // the scene, linear, without what is drawn after the lens
    const ca = r.getClearAlpha(); r.getClearColor(_cc); _cl.setRGB(undo(_cc.r), undo(_cc.g), undo(_cc.b)); r.setClearColor(_cl, 1);
    try {
      r.autoClear = true; r.setRenderTarget(R.scene);
      if (T.check && T.gl.checkFramebufferStatus(T.gl.FRAMEBUFFER) !== T.gl.FRAMEBUFFER_COMPLETE) throw Error('its target for the scene is not complete');
      for (const o of after) o.visible = false; r.render(scene, cam);
    } finally { r.setClearColor(_cc, ca); for (const o of after) o.visible = true; }
    r.info.autoReset = false; r.autoClear = false;     // (info keeps the story's own counts: the lens's few draws are taken off again)
    const I = r.info.render, calls = I.calls, tris = I.triangles, pts = I.points, lns = I.lines;
    // the lens: focused where the story looks, along the look
    const f = Math.max(0.1, -_v.copy(LENS.at).applyMatrix4(cam.matrixWorldInverse).z), ap = LENS.aperture * tn.blur;
    U.uSize.value.set(w, h, 1 / w, 1 / h); U.uProj.value.set(P[14], P[10], P[0], P[5]); U.uOff.value.set(P[8], P[9]);
    U.uCoc.value.set(0.034 * ap * h, f, -0.016 * h, 0.032 * h);
    U.uDep.value = R.scene.depthTexture; U.uPic.value = R.scene.texture;
    const blur = step > 1 && ap > 0.004;
    if (step > 1) {
      U.uShade.value = tn.shade * (1 - FX.u.uJoin.value);
      cast(r, 'air', R.air); U.uAirT.value = R.air.texture;
      cast(r, 'join', R.join); U.uPic.value = R.join.texture;
      if (blur) {
        cast(r, 'split', R.split); const X = R.split.textures; U.uFar.value = X[0]; U.uNear.value = X[1]; U.uCc.value = X[2]; U.uBack.value = X[3];
        U.uNearOn.value = step > 2 ? 1 : 0;
        cast(r, 'gather', R.gather); U.uFarG.value = R.gather.textures[0]; U.uNearG.value = R.gather.textures[1]; U.uUnder.value = R.gather.textures[2];
      }
    }
    // the glow: down to a few pixels, and up again, each level a share of the next wider one
    let from = U.uPic.value, fw = w, fh = h;
    for (let i = 0; i < T.n; i++) { const g = R['g' + i]; U.uSrc.value = from; S.set(1 / fw, 1 / fh, i ? 0 : 1, 0); cast(r, 'down', g); from = g.texture; fw = g.width; fh = g.height; }
    for (let i = T.n - 2; i >= 0; i--) { const g = R['g' + (i + 1)]; U.uSrc.value = g.texture; S.set(T.spread / g.width, T.spread / g.height, 0, i ? 0.7 : 0.9); cast(r, 'rise', R['g' + i]); }
    U.uGlowT.value = R.g0.texture;
    // together, and to the canvas; the grain changes five times a second of the story
    const k = Math.floor(t * 5), last = !R.out;
    U.uHow.value.set(blur ? 1 : 0, blur && step > 2 ? 1 : 0, last ? tn.grain : 0, 0); U.uLook.value.set(tn.glow, tn.vignette, tn.grade, 0);
    U.uGrain.value.set(Math.floor(frac(k * 0.7548777) * 128), Math.floor(frac(k * 0.5698403) * 128), 0.012 * tn.grain);
    cast(r, 'finish', last ? null : R.out);
    if (!last) { U.uSrc.value = R.out.texture; cast(r, 'up', null); }
    if (T.check) tile(r, scene, cam);
    I.calls = calls; I.triangles = tris; I.points = pts; I.lines = lns;
    if (after.length) { r.clearDepth(); for (const o of after) r.render(o, cam); }   // (the ruler, straight to the canvas, over everything)
  }
  // new targets: the middle of the canvas read back once. Black, where the frame drawn straight is not: the lens failed
  const _px = new Uint8Array(4 * 256);
  function middle() {
    const g = T.gl; g.readPixels((g.drawingBufferWidth >> 1) - 8, (g.drawingBufferHeight >> 1) - 8, 16, 16, g.RGBA, g.UNSIGNED_BYTE, _px);
    let m = 0; for (let i = 0; i < 1024; i++) if ((i & 3) !== 3 && _px[i] > m) m = _px[i]; return m;
  }
  function tile(r, scene, cam) {
    const m = middle(), e = T.gl.getError(); if (e) throw Error('the graphics card answered with error ' + e);
    if (m < 16) {
      const u = FX.u.uFin.value; FX.u.uFin.value = 1; r.setRenderTarget(null); r.autoClear = true; r.render(scene, cam); r.autoClear = false; FX.u.uFin.value = u;
      if (middle() > 2 * m + 12) throw Error('its picture is black');
      cast(r, T.rt.out ? 'up' : 'finish', null);
    }
    T.check = 0;
  }
  function draw(r, scene, cam, t, dt) {
    if (r.xr.isPresenting) return false;
    const U0 = FX.u.uFin, step = LENS.step;
    // (a step changed between FX.frame and here, or the canvas is not where the frame goes: this one frame straight)
    if (!(step > 0) || U0.value > 0.5 || r.getRenderTarget()) { U0.value = 1; if (!(step > 0)) pace(dt); return false; }
    const G = r.getContext(); if (G.isContextLost()) { fail('the graphics card took its context back'); return false; }
    const auto0 = r.autoClear, reset0 = r.info.autoReset;
    let ok = false, why = '';
    try {
      if (T.warm <= NAMES.length) { while (G.getError() && !G.isContextLost()); while (warm(r)); }
      r.getDrawingBufferSize(_s); if (T.step !== step || T.cw !== _s.x || T.ch !== _s.y) { size(_s.x, _s.y, step); T.step = step; }
      if (T.check) while (G.getError() && !G.isContextLost());   // (what others left behind is not the lens's)
      after.length = 0; for (const o of LENS.after) if (o.visible) after.push(o); passes(r, scene, cam, t, step);
      ok = !G.isContextLost(); if (!ok) why = 'the graphics card took its context back';
    } catch (e) { why = String(e && e.message || e); }
    r.setRenderTarget(null); r.autoClear = auto0; r.info.autoReset = reset0;
    if (!ok) { fail(why); return false; }
    pace(dt); return true;
  }

  // ------------------------------------------------------------------------------------ steps, failure and the end --
  // under 42 frames a second for 2.1 s: a step down; over 56 for 6.4 s: one up, never over the device's own choice. A step
  // that fell back within 6 s is not tried again for 42 s. Only drawn frames count (pageIdle's quiet ones never come here)
  function pace(dt) {
    if (!LENS.auto || !(dt > 0) || !LENS.top) return;
    dt = Math.min(dt, 0.25); Q.up += dt; if (Q.wait > 0) Q.wait -= dt;   // (one long pause is no slow machine)
    if (Q.skip > 0) { Q.skip -= dt; return; }          // (the first seconds, and those after a change, say nothing)
    Q.n++; Q.s += dt; if (Q.s < 0.7) return;
    const f = Q.n / Q.s; Q.low = f < 42 ? Q.low + Q.s : 0; Q.high = f > 56 ? Q.high + Q.s : 0; Q.n = Q.s = 0;
    if (Q.low >= 2.1 && LENS.step > 0) { if (Q.up < 6) Q.wait = 42; go(LENS.step - 1); }
    else if (Q.high >= 6.4 && LENS.step < LENS.top && Q.wait <= 0) { go(LENS.step + 1); Q.up = 0; }
  }
  function go(n) { LENS.step = n; Q.n = Q.s = Q.low = Q.high = 0; Q.skip = 0.5; if (!n) sleep(); }
  const sleep = () => {                               // the targets go, the programs stay
    for (const k in T.rt) if (T.rt[k]) { free(T.rt[k]); T.rt[k] = null; }
    for (const k in U) if (U[k].value && U[k].value.isTexture && k !== 'uNoi') U[k].value = null;
    T.step = -1;
  };
  function dispose() {
    sleep(); for (const k in T.ps) { T.ps[k].material.dispose(); delete T.ps[k]; }
    if (T.tri) T.tri.dispose(); if (T.noise) T.noise.dispose();
    if (T.xr) T.r.xr.removeEventListener('sessionstart', T.xr);
    if (T.on) U.uNoi.value = null;
    T.tri = T.noise = T.xr = T.gl = T.r = T.cam = null; T.warm = 0; T.check = 0;
  }
  function fail(why) {
    LENS.why = why; LENS.step = LENS.top = 0; if (typeof FX !== 'undefined') FX.u.uFin.value = 1;
    try { dispose(); } catch (e) { /* (a lost context: nothing left to free) */ }
    console.warn('The page\'s lens is off: ' + why + '. The picture is drawn without it.');
  }
  // off without asking: in a headset's browser, on three.js r128 (a developer's choice), on small touch screens
  const may = () => !(THREE.COMPAT && THREE.COMPAT.rev < 150) && !(typeof navigator !== 'undefined' && /OculusBrowser|Quest|Pico|Wolvic/i.test(navigator.userAgent)) &&
    !(typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches && innerWidth < 900);
  function set(n, keep = true) {
    n = Math.max(0, Math.min(3, Math.round(+n) || 0));
    if (keep) try { localStorage.setItem(STORE, n); } catch (e) { /* (a private window: this visit only) */ }
    LENS.top = LENS.can ? n : 0; Q.up = 1e9; Q.wait = 0; go(LENS.top);
  }
  let first = 3; try { const s = localStorage.getItem(STORE); if (/^[0-3]$/.test(s)) first = +s; } catch (e) { /* (storage blocked) */ }
  const can = typeof THREE !== 'undefined' && may(); if (!can) first = 0;
  const LENS = { step: first, top: first, can, auto: true, at: new THREE.Vector3(), aperture: 0, after: [], why: '', tune: { blur: 1, glow: 1, shade: 1, vignette: 1, grade: 1, grain: 1 }, draw, set, fail, dispose,
    warm: r => { if (!LENS.step || r.xr.isPresenting) return false; try { return warm(r); } catch (e) { fail(String(e && e.message || e)); return false; } }, FS };
  return LENS;
})();
//#part FXK
// (The film layer's light, 25 December 2026: this part and the next three. What each does, what a story states and a whole example: tools/engine/SPEC.md,
// "The film layer". The shaders' texts in them stand at the left edge and hold no comment: they reach the headset as they are written here, and what is to be
// said of a line stands beside it, in JavaScript. Sets change some of these lines for a thing of their own (m.fragmentShader.replace(..)): a line that is
// looked for is listed in tools/engine/test-extend.mjs, which says so when one goes.)
// ---- what every light of a film story stands on: colours, the studio and the grain as numbers and as pictures, pieces of shader ----
const FXK = (() => {
  const v1 = x => ({ value: x }), v3 = (x, y, z) => ({ value: new THREE.Vector3(x, y, z) }), v4 = (x, y, z, w) => ({ value: new THREE.Vector4(x, y, z, w) });
  // lin('#hex'): a colour as linear light; back('#hex'): the linear light that shows as this colour. The curve is after Hejl and Burgess-Dawson
  const hex = h => (Array.isArray(h) ? h : [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255));
  const toLin = v => (v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4));
  const lin = h => hex(h).map(toLin);
  const curve = c => { const q = 6.2 * c; return c * (q + .5) / (c * (q + 1.7) + .06); };
  const uncurve = v => { v = Math.min(v, .985); const a = 6.2 * (1 - v), b = .5 - 1.7 * v; return (-b + Math.sqrt(b * b + .24 * a * v)) / (2 * a); };
  const back = h => hex(h).map(uncurve);
  const norm = a => { const l = Math.hypot(...a) || 1; return a.map(x => x / l); };
  // a long loop in turns where the story has them (TURN), in one go where it has not (packages/ovary3d)
  const cut = bits => (typeof inSlices === 'undefined' ? (...a) => { const g = bits(...a); let r; do r = g.next(); while (!r.done); return r.value; } : inSlices(bits));
  const over8 = () => (typeof late8 === 'undefined' ? false : late8());

  // ================================================================ the studio ==
  // in a set's own frame: x right, y up, z towards your seat. at: where a box of light stands; w, h: half its size, as seen from the middle (tangents); up:
  // its long side's direction; c: its light; soft: its edge; hot: how much brighter its middle.
  // (room, picture, round and grain name nothing outside themselves but what they are given: a Worker may run their text, packages/ovary3d's AWAY)
  const room = () => {
    const norm = a => { const l = Math.hypot(...a) || 1; return a.map(x => x / l); };
    const KEY = norm([-.62, .66, .58]);
    const BOXES = [
      { at: KEY, up: [.3, 1, 0], w: .46, h: .62, c: [3.1, 2.72, 2.28], soft: .05, hot: .55 },
      { at: norm([.86, .22, -.52]), up: [0, 1, 0], w: .085, h: 1.25, c: [4.6, 6.0, 8.2], soft: .025, hot: .15 },
      { at: norm([-.93, .12, -.36]), up: [0, 1, .1], w: .05, h: .95, c: [2.1, 2.3, 2.7], soft: .03, hot: .1 },
      { at: norm([.12, 1, -.16]), up: [1, 0, 0], w: .42, h: .95, c: [.62, .70, .84], soft: .12, hot: .3 },
      { at: norm([.62, .1, .78]), up: [0, 1, 0], w: .30, h: .62, c: [.26, .25, .27], soft: .22, hot: 0 },
    ];
    for (const b of BOXES) { const d = b.up[0] * b.at[0] + b.up[1] * b.at[1] + b.up[2] * b.at[2]; b.V = norm(b.up.map((x, i) => x - d * b.at[i])); const a = b.at, v = b.V; b.U = [v[1] * a[2] - v[2] * a[1], v[2] * a[0] - v[0] * a[2], v[0] * a[1] - v[1] * a[0]]; }
    const erf = x => { const s = x < 0 ? -1 : 1; x = Math.abs(x); const t = 1 / (1 + .47047 * x); return s * (1 - ((.7478556 * t - .0958798) * t + .3480242) * t * Math.exp(-x * x)); };
    const box1 = (x, h, s) => .5 * (erf((x + h) / s) - erf((x - h) / s));
    // the light from a direction (a unit vector), blurred as a surface this rough sees it; noKey: without the key (its share of
    // plain, unmirrored light is worked out apart, with its shade)
    const O = [0, 0, 0];
    function studio(x, y, z, rough, noKey) {
      const a = rough * rough, wide = .04 + .9 * a;
      // the walls: a dark room, a little lighter low down where the floor sends light back up
      const e = .5 + .5 * Math.max(-1, Math.min(1, y / (.12 + a))), hz = Math.exp(-y * y / (.05 + a * .5));
      O[0] = .050 + (.030 - .050) * e + .030 * hz; O[1] = .046 + (.040 - .046) * e + .032 * hz; O[2] = .052 + (.062 - .052) * e + .040 * hz;
      for (let i = noKey ? 1 : 0; i < BOXES.length; i++) {
        const b = BOXES[i], n = x * b.at[0] + y * b.at[1] + z * b.at[2];
        if (n < .02 - .3 * a) continue;
        const m = Math.max(n, .12), p = (x * b.U[0] + y * b.U[1] + z * b.U[2]) / m, q = (x * b.V[0] + y * b.V[1] + z * b.V[2]) / m, s = b.soft + wide;
        let k = box1(p, b.w, s) * box1(q, b.h, s) * Math.min(1, Math.max(0, (n - (.02 - .3 * a)) / .2));
        if (k < 1e-4) continue;
        k *= 1 - b.hot + 2 * b.hot * Math.exp(-(p * p / (b.w * b.w) + q * q / (b.h * b.h)) * .9 / (1 + 3 * a));
        O[0] += b.c[0] * k; O[1] += b.c[1] * k; O[2] += b.c[2] * k;
      }
      return O;
    }
    return { KEY, BOXES, studio, norm };
  };
  // its picture, a cube's six sides, each level softer (128 dots a side; roughness 1 reads level 5, 4 x 4), in half floats (cut as three.js cuts them)
  const picture = function* (room) {
    const { studio, norm } = room(), SIZE = 128, TOP = 5, levels = [], F1 = new Float32Array(1), B1 = new Uint32Array(F1.buffer);
    const FACE = [(s, t) => [1, -t, -s], (s, t) => [-1, -t, s], (s, t) => [s, 1, t], (s, t) => [s, -1, -t], (s, t) => [s, -t, 1], (s, t) => [-s, -t, -1]];
    const half = v => { F1[0] = Math.min(v, 65504); const b = B1[0], e = (b >> 23) - 127, m = b & 0x7fffff; return e < -27 ? 0 : e < -14 ? (0x400 >> -e - 14) + (m >> -e - 1) : (e + 15 << 10) + (m >> 13); };
    for (let l = 0, n = SIZE; n >= 1; l++, n >>= 1) {
      const faces = [];
      for (let f = 0; f < 6; f++) {
        const d = new Uint16Array(n * n * 4);
        for (let j = 0, k = 0; j < n; j++) {
          for (let i = 0; i < n; i++, k += 4) { const v = norm(FACE[f]((2 * i + 1) / n - 1, (2 * j + 1) / n - 1)), c = studio(v[0], v[1], v[2], Math.min(1, l / TOP)); d[k] = half(c[0]); d[k + 1] = half(c[1]); d[k + 2] = half(c[2]); d[k + 3] = 15360; }
          if (n > 32 && j % 16 === 15) yield 0;
        }
        faces.push(d);
      }
      levels.push(faces); yield 0;
    }
    return levels;
  };
  function studioMap(L) {
    const levels = L.map(faces => faces.map(d => { const n = Math.sqrt(d.length / 4), t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat, THREE.HalfFloatType); t.needsUpdate = true; return t; }));
    const c = new THREE.CubeTexture(levels[0]); c.format = THREE.RGBAFormat; c.type = THREE.HalfFloatType; c.generateMipmaps = false; c.flipY = false;
    c.mipmaps = levels.slice(1).map(image => ({ image })); c.minFilter = THREE.LinearMipmapLinearFilter; c.magFilter = THREE.LinearFilter; c.needsUpdate = true; c.name = 'fx studio';
    return c;
  }
  // light from all round but the key, as a plain surface takes it: a constant and a slope (the first two bands), for each colour
  const round = room => {
    const { studio } = room(), s = [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]], N = 1500;
    for (let i = 0; i < N; i++) { const y = 1 - (2 * i + 1) / N, r = Math.sqrt(1 - y * y), a = i * 2.399963, d = [r * Math.cos(a), y, r * Math.sin(a)], c = studio(d[0], d[1], d[2], .25, true); for (let k = 0; k < 3; k++) { s[k][3] += .72 * c[k] / N; for (let j = 0; j < 3; j++) s[k][j] += 1.44 * c[k] * d[j] / N; } }
    return s;
  };

  // ============================================================ the grain ==
  // small tiles that repeat, drawn at the load: slope (RG), height (B), gloss (A), about 0.5. 0 moulded plastic, 1 brushed metal, 2 pores
  // and stone, 3 wet tissue, 4 membrane, 5 protein, 6 weave, 7 paper. first(kit) -> (x, y) => its height, kit.gloss set: a tile of the story's own in
  // place of the first (kit: { near, NR, fbm, soft })
  const grain = function* (first) {
    const N = 256, sat = x => (x < 0 ? 0 : x > 1 ? 1 : x), soft = x => { x = sat(x); return x * x * (3 - 2 * x); };
    const hash = (x, y, s) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1442695041) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); h = Math.imul(h ^ h >>> 16, 1911520717); return ((h ^ h >>> 15) >>> 0) / 4294967296; };
    function vn(x, y, px, py, s) {
      const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, f = a * a * (3 - 2 * a), g = b * b * (3 - 2 * b), i0 = (i % px + px) % px, j0 = (j % py + py) % py, i1 = (i0 + 1) % px, j1 = (j0 + 1) % py;
      const q = hash(i0, j0, s), r = hash(i1, j0, s), t = hash(i0, j1, s), w = hash(i1, j1, s);
      return q + (r - q) * f + (t - q) * g + (q - r - t + w) * f * g;
    }
    const NR = [0, 0, 0];
    function near(x, y, p, s, jit) {
      const i = Math.floor(x), j = Math.floor(y); let a = 9, b = 9, id = 0;
      for (let dj = -1; dj < 2; dj++) for (let di = -1; di < 2; di++) { const ci = ((i + di) % p + p) % p, cj = ((j + dj) % p + p) % p, px = i + di + .5 + jit * (hash(ci, cj, s) - .5) - x, py = j + dj + .5 + jit * (hash(ci, cj, s + 7) - .5) - y, q = px * px + py * py; if (q < a) { b = a; a = q; id = hash(ci, cj, s + 13); } else if (q < b) b = q; }
      NR[0] = Math.sqrt(a); NR[1] = Math.sqrt(b); NR[2] = id;
    }
    const fbm = (x, y, p, s, n) => { let v = 0, a = .5, k = 0; for (let i = 0; i < n; i++) { v += a * vn(x * p, y * p, p, p, s + i * 31); k += a; a *= .5; p *= 2; } return v / k; };
    let gloss = 0;
    const TILES = [
      (x, y) => { near(x * 44, y * 44, 44, 3, .9); const c = soft((NR[1] - NR[0]) / .5); gloss = .1 * (.5 - c); return .75 * c + .35 * fbm(x, y, 24, 41, 2); },
      (x, y) => { const v = .6 * vn(x * 5, y * 128, 5, 128, 5) + .3 * vn(x * 9, y * 64, 9, 64, 6) + .25 * vn(x * 3, y * 32, 3, 32, 7); gloss = .5 * (v - .55); return v; },
      (x, y) => { near(x * 11, y * 11, 11, 23, .95); const pit = NR[2] > .55 ? 1 - soft(NR[0] / (.12 + .16 * NR[2])) : 0; gloss = .3 * pit; return .8 * fbm(x, y, 7, 41, 5) - .5 * pit; },
      (x, y) => { near((x + .05 * fbm(x, y, 8, 71, 1)) * 8, y * 8, 8, 73, .9); const g = 1 - NR[0] * NR[0] * 1.3; gloss = .22 * (fbm(x, y, 5, 79, 2) - .5) - .1 * g; return .6 * soft(g) + .5 * fbm(x, y, 6, 83, 3); },
      (x, y) => { const m = fbm(x, y, 5, 91, 2); near(x * 30, y * 30, 30, 97, .8); const b = NR[2] > .3 ? soft(1 - NR[0] / .52) : 0; gloss = -.12 * b; return .9 * m + .28 * b * (.6 + .6 * NR[2]); },
      (x, y) => { near(x * 13, y * 13, 13, 101, .85); const r = .5 + .2 * NR[2], k = NR[0] / r, a = k < 1 ? Math.sqrt(1 - k * k) * r : 0; near(x * 24, y * 24, 24, 107, .9); const l = NR[0] / .5, c = l < 1 ? Math.sqrt(1 - l * l) * .27 : 0; gloss = a > c + .12 ? -.1 : .15; return Math.max(a, c + .12); },
      (x, y) => { const X = x * 32, Y = y * 32, i = Math.floor(X), j = Math.floor(Y), a = X - i - .5, b = Y - j - .5, P = Math.PI, w = .5 * Math.cos(P * a) + .3 * Math.cos(P * (b + i + j)), f = .5 * Math.cos(P * b) - .3 * Math.cos(P * (a + i + j)); gloss = .1; return Math.max(w, f) + .15 * vn(x * 128, y * 128, 128, 128, 9); },
      (x, y) => { let v = 0; for (let i = 0; i < 3; i++) { const p = [14, 23, 41][i]; v += Math.abs(2 * vn((x + .3 * vn(x * 4, y * 4, 4, 4, i)) * p, y * p, p, p, 60 + i) - 1) * [.5, .35, .25][i]; } gloss = .1 * v; return .7 * v + .4 * fbm(x, y, 16, 77, 3); },
    ];
    if (first) { const kit = { near, NR, fbm, soft, gloss: 0 }, f = first(kit); TILES[0] = (x, y) => { const v = f(x, y); gloss = kit.gloss; return v; }; }
    const out = new Uint8Array(N * N * 4 * TILES.length), h = new Float32Array(N * N), gl = new Float32Array(N * N);
    for (let k = 0; k < TILES.length; k++) {
      for (let y = 0; y < N; y++) { for (let x = 0; x < N; x++) { h[y * N + x] = TILES[k](x / N, y / N); gl[y * N + x] = gloss; } if (y % 8 === 7) yield 0; }
      const at = (x, y) => h[(y & 255) * N + (x & 255)]; let sum = 0, lo = 1e9, hi = -1e9, av = 0;
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const a = at(x + 1, y) - at(x - 1, y), b = at(x, y + 1) - at(x, y - 1), v = h[y * N + x]; sum += a * a + b * b; av += v; if (v < lo) lo = v; if (v > hi) hi = v; }
      yield 0;
      const s = .30 / Math.sqrt(sum / (2 * N * N)), mean = av / (N * N), r = .5 / Math.max(hi - mean, mean - lo), b8 = v => Math.max(0, Math.min(255, Math.round(255 * v)));
      for (let y = 0, i = k * N * N * 4; y < N; y++) { for (let x = 0; x < N; x++, i += 4) { out[i] = b8(.5 + .5 * s * (at(x + 1, y) - at(x - 1, y))); out[i + 1] = b8(.5 + .5 * s * (at(x, y + 1) - at(x, y - 1))); out[i + 2] = b8(.5 + r * (h[y * N + x] - mean)); out[i + 3] = b8(.5 + gl[y * N + x]); } if (y % 64 === 63) yield 0; }
    }
    return { d: out, n: N, k: TILES.length };
  };
  function grainMap({ d, n, k }) {
    const t = new THREE.DataArrayTexture(d, n, n, k); t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 2; t.needsUpdate = true; t.name = 'fx grain';
    return t;
  }

  // ================================================== pieces of shader ==
  // uni(more, places): the uniforms each of the light's shaders knows; more: a story's own numbers (', uMelt, uPart'), places: its own vec3s
  const uni = (more = '', places = '') => `uniform highp mat4 uS, uSI; uniform highp vec4 uGain, uFogK, uPoolD, uShR, uShG, uShB; uniform highp vec3 uKey, uKeyC, uTop, uLow, uPool${places}; uniform highp float uA, uFin, uAR, uT, uPx, uNear, uAlone, uOther${more};`;
  // CURVE: linear light as it shows (fxFin: only where no lens finishes the picture); BACKDROP: what lies behind, that way
  const CURVE = `vec3 fxCurve(vec3 c) { c = max(c, vec3(0.0)); vec3 q = 6.2 * c; return c * (q + 0.5) / (c * (q + 1.7) + 0.06); }
vec3 fxFin(vec3 c) { return uFin > 0.5 ? fxCurve(c) : c; }
`;
  const BACKDROP = 'vec3 fxBack(vec3 d) { return mix(uLow, uTop, smoothstep(-0.55, 0.65, d.y)) + uPool * exp2((dot(d, uPoolD.xyz) - 1.0) * uPoolD.w); }\n';
  // EYE: fxSeat, the page's camera, in a headset where you sat as the scene was placed (a fade near the eye goes by this, never by your head); fxEye, the
  // eye itself. TURNS: the haze by distance, a turn (a quaternion), a normal unpacked. CLIP: a place of the set's on the picture. WIDE: one pixel's width there
  const EYE = `uniform highp vec3 uSeat; vec3 fxSeat() { return (uSI * vec4(uSeat, 1.0)).xyz; }
vec3 fxEye() { return (uSI * vec4(cameraPosition, 1.0)).xyz; }
`;
  const TURNS = `float fxFog(float d) { float x = max(d * uNear - uFogK.x, 0.0) * uFogK.y; return exp2(-x * sqrt(x)); }
vec3 fxTurn(vec4 q, vec3 v) { vec3 t = 2.0 * cross(q.xyz, v); return v + q.w * t + cross(q.xyz, t); }
vec3 fxOct(vec2 e) { vec3 n = vec3(e, 1.0 - abs(e.x) - abs(e.y)); float t = max(-n.z, 0.0); n.xy += vec2(n.x < 0.0 ? t : -t, n.y < 0.0 ? t : -t); return normalize(n); }
`;
  const CLIP = 'vec4 fxClip(vec3 P) { return projectionMatrix * (viewMatrix * (uS * vec4(P, 1.0))); }\n', WIDE = 'float fxWide(vec4 c) { return max(c.w, 0.01) / (uPx * projectionMatrix[1][1]); }\n';
  // the light on a surface, one text for all six stories. Mat: colour, roughness, metal, coat (a clear skin's share), open (what baked shade leaves of the light all
  // round), sun (of the key), thin (light through it), emi (its own light), n. mirror, skin: what a mirror as rough as a (and one as smooth as a skin) sees that
  // way (R), head: what that needs (unstated: the studio's picture). In a hollow light goes from wall to wall and takes their colour (open); the light all round
  // is never under nought, whatever its slope says (all: four of six copies had that once); the split of the reflection after Karis 2014
  const light = (mirror = 'textureLod(uEnv, R, a * 5.0).rgb', skin = 'textureLod(uEnv, R, 0.35).rgb', head = 'uniform highp samplerCube uEnv;\n') => `
struct Mat { vec3 col; float rough, metal, coat, open, sun, thin, wrap; vec3 emi; vec3 n; };
${head}vec3 fxLight(Mat m, vec3 V) {
float nV = dot(m.n, V), nv = clamp(nV, 0.0, 1.0), nk = dot(m.n, uKey), a = m.rough;
vec3 wr = m.wrap * vec3(1.0, 0.45, 0.3), k3 = clamp((nk + wr) / (1.0 + wr), 0.0, 1.0);
vec4 n1 = vec4(m.n, 1.0);
vec3 all = max(vec3(dot(uShR, n1), dot(uShG, n1), dot(uShB, n1)), 0.0), dc = m.col * (1.0 - m.metal);
vec3 open = m.open / (1.0 - 0.85 * (1.0 - m.open) * min(m.col, vec3(0.9)));
vec3 c = dc * (uKeyC * k3 * (m.sun * uGain.x) + all * open * uGain.y);
vec3 R = 2.0 * nV * m.n - V;
float seen = clamp(m.open * 1.25 + (nv - 1.0) * (1.0 - m.open), 0.0, 1.0) * mix(m.sun, 1.0, 0.55);
vec4 r = a * vec4(-1.0, -0.0275, -0.572, 0.022) + vec4(1.0, 0.0425, 1.04, -0.04);
float f = min(r.x * r.x, exp2(-9.28 * nv)) * r.x + r.y; vec2 ab = vec2(-1.04, 1.04) * f + r.zw;
c += ${mirror} * (mix(vec3(0.04), m.col, m.metal) * ab.x + ab.y) * (seen * uGain.z);
#ifdef FX_COAT
{ float e = 1.0 - nv, fr = 0.04 + 0.96 * e * e * e * e * e; c = c * (1.0 - fr * m.coat) + ${skin} * (fr * m.coat * seen * uGain.z); }
#endif
#ifdef FX_THIN
{ float t = clamp(dot(V, -uKey) * 0.5 + 0.5, 0.0, 1.0); c += sqrt(max(m.col, 0.0)) * m.col * uKeyC * (m.thin * (0.15 + 0.85 * t * t) * uGain.x); }
#endif
return (c + m.emi) * uGain.w;
}
`;
  // clear shells, the pixel half's end: a mirror at the edge, a tint, and nothing in the middle. uMore: x the tint's cover face on, y at the edge, z the mirror's share (mirror: what it sees that way; share: how
  // much of the thing is there)
  const shell = (mirror = 'textureLod(uEnv, R, m.rough * 5.0).rgb', share) => `
float nv = abs(dot(m.n, V)), e = 1.0 - nv, e2 = e * e, fr = 0.04 + 0.96 * e2 * e2 * e; vec3 R = 2.0 * dot(m.n, V) * m.n - V;
float a = clamp(mix(uMore.x, uMore.y, e2 * e) , 0.0, 1.0); vec4 n1 = vec4(m.n, 1.0);
vec3 all = max(vec3(dot(uShR, n1), dot(uShG, n1), dot(uShB, n1)), 0.0) + uKeyC * 0.25;
vec3 c = m.col * all * a + ${mirror} * (fr * uMore.z) + m.emi * (e2 + 0.1);
c *= uGain.w; vec3 o = fxFin(c); a = clamp(a + fr * 0.6 * uMore.z, 0.0, 1.0);
gl_FragColor = vec4(o, a) * ${share ? `(vOn${share})` : 'vOn'};
}
`;

  // ================================================ the backdrop, and pictures ==
  // the backdrop round you, added to the scene once. A sky of the story's own: by: { uniforms, head (names and functions), c (what makes the colour c of vD) }
  function stage(scene, u, shared, { uniforms, head = 'varying vec3 vD; ', c = 'vec3 c = fxFin(fxBack(normalize(vD)));' } = {}) {
    const U = Object.assign({}, u, { uA: v1(1), uS: v1(new THREE.Matrix4()), uSI: v1(new THREE.Matrix4()), uGain: v4(1, 1, 1, 1), uFogK: v4(0, 0, 0, 0), uAlone: v1(1), uOther: v1(0) }, uniforms);
    const m = new THREE.ShaderMaterial({ name: 'fx-back', uniforms: U, side: THREE.BackSide, depthWrite: false, toneMapped: false, blending: THREE.NoBlending,
      vertexShader: shared + 'varying vec3 vD; void main() { vD = position; vec4 c = projectionMatrix * vec4(mat3(viewMatrix) * position * 100.0, 1.0); c.z = c.w * 0.999999; gl_Position = uAR > 0.5 ? vec4(2.0, 2.0, 2.0, 1.0) : c; }',
      fragmentShader: shared + head + 'void main() { ' + c + ' float n = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))); gl_FragColor = vec4(c + (n - 0.5) / 255.0 * uFin, 1.0); }' });
    const e = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 3), m); e.frustumCulled = false; e.renderOrder = 50; e.name = 'fx-back'; scene.add(e);
    return e;
  }
  // for pictures of a set by itself (the harness, tools/engine/shot.mjs): the backdrop, the moods and the lens round every frame it draws. each(o): before each
  function demo(FX, GL, o = {}, each) {
    const r = GL.renderer, real = r.render.bind(r), eye = new THREE.Vector3(), at = new THREE.Vector3(...(o.at || [0, 0, 0])); let busy = false; FX.stage(GL.scene);
    r.render = (s, c) => {
      if (each && s === GL.scene) each(s);
      if (busy || s !== GL.scene) return real(s, c);
      busy = true; const lens = o.lens && typeof LENS !== 'undefined' && LENS.can && !o.ar; if (lens) { LENS.auto = false; LENS.step = LENS.top = 3; LENS.at.copy(at); LENS.aperture = o.aperture || 0; }
      for (const k in GL.sets) if (GL.sets[k].look) GL.sets[k].look(GL.lastS || {});
      FX.mix(GL.sets); eye.setFromMatrixPosition(c.matrixWorld); FX.frame({ t: K.U.uTime.value, eye, at, linear: lens, ar: o.ar });
      if (!lens || !LENS.draw(r, s, c, K.U.uTime.value, .016)) { FX.u.uFin.value = 1; if (o.ar) r.setClearColor(o.room || 0x9a958c, 1); real(s, c); }
      busy = false;
    };
  }
  // what a story states, by its names alone: one that is none of them would do nothing, and nobody would say so
  const only = (who, o, names) => { for (const k in o) if (!names.includes(k)) throw new Error(`${who}: ${k} is no opening of it (${names.join(' ')})`); };
  // what a maker is asked for, each by its kind (fits: the names, the makers' table in tools/engine/SPEC.md, "The light and the makers"): one of another kind would fail somewhere below, or draw nothing
  const row = n => x => Array.isArray(x) && x.length >= n && x.slice(0, n).every(Number.isFinite), num = [x => typeof x === 'boolean' || Number.isFinite(x), 'a number'], ball = [x => x.value && x.value.isVector4, '{ value: new THREE.Vector4(x, y, z, radius) }, in the set\'s frame'];
  const KIND = { colour: [x => row(3)(x) || /^#[0-9a-f]{6}$/i.test(x), "a colour, '#a8242c' or [red, green, blue], each 0 to 1 (more: brighter)"], num, ball, share: [x => Number.isFinite(x.value), '{ value: 0 to 1 }'], pulse: [row(4), '[turns a second, pulses a thread, how short, how bright]'], pic: [x => x.isTexture, 'a texture'], obj: [x => x === true || typeof x === 'object', '{ tile, scale, bump, col, rough }'], text: [x => typeof x === 'string', 'shader text'], fn: [x => typeof x === 'function', '(x, z) => ..'] };
  const LIKE = { col: 'colour', emi: 'colour', gone: 'ball', hole: 'ball', part: 'share', pulse: 'pulse', map: 'pic', grain: 'obj', move: 'text', body: 'text', last: 'text', head: 'text', shade: 'fn', pool: 'fn' }; for (const k of 'rough metal coat thin wrap cover edge shine near r y rings sectors gloss minPx maxPx glow light hot fall order'.split(' ')) LIKE[k] = 'num';
  const fits = (who, o) => { for (const k in o) { const x = o[k], [is, says] = KIND[LIKE[k]] || []; if (is && x !== undefined && x !== null && x !== false && !is(x)) throw new Error(`${who}: ${k} is ${typeof x === 'function' ? 'a function' : Array.isArray(x) ? '[' + x + ']' : typeof x === 'object' ? 'an object' : JSON.stringify(x)}, and wants ${says}`); } };
  return { v1, v3, v4, hex, lin, curve, uncurve, back, norm, cut, over8, only, fits, room, picture, studioMap, round, grain, grainMap, uni, CURVE, BACKDROP, EYE, TURNS, CLIP, WIDE, light, shell, stage, demo };
})();
//#part fxMakers
// ---- the makers of a film story's things, over a light: materials for meshes, and beads, threads and glows ready to fill (what each takes: tools/engine/SPEC.md) ----
//   fxMakers({ u, text, .. }) -> { of, own, shader, solid, glass, floor, over, add, beads, links, threads, glow, inst, seen }
// u: the light's uniforms; text: { shared, vshared, light, mesh, solid, glass, floor }, its shaders' texts. The rest is what differs from the usual: cuts (FXMELT), set(set, f) (numbers of each
// set's own, for all its shaders), ask(o) (what a set asks for, before a shader is made of it), shader (the maker of a material itself), defs(d, o), numbers(U, o) (more defines, more uniforms of a
// mesh), bead(c) (the line that writes a bead's colour c), core (how bright a thread must be before another set to keep its depth), order ({ beads, threads, glow }), focus() (whether threads say
// under the lens how near they are), ready() (called before the first material). A name that is none of these throws
function fxMakers(B) {
  FXK.only('fxMakers', B, ['u', 'text', 'cuts', 'set', 'ask', 'shader', 'defs', 'numbers', 'bead', 'core', 'order', 'focus', 'ready']); FXK.only('order', B.order, ['beads', 'threads', 'glow']); FXK.only('text', B.text, ['shared', 'vshared', 'light', 'mesh', 'solid', 'glass', 'floor']);
  const { u, text, cuts } = B, { v1, v3, v4, lin, norm, cut, over8, fits } = FXK, late1 = () => (typeof late === 'undefined' ? false : late()), order = Object.assign({ beads: 59, threads: 60, glow: 62 }, B.order), share = cuts ? cuts.share : '';
  // each set's own light. The set's matrices are taken as the scene brings them up to date, so never a frame late
  function of(set) {
    if (set.fx) return set.fx;
    const f = set.fx = { uS: v1(new THREE.Matrix4()), uSI: v1(new THREE.Matrix4()), uGain: v4(1, 1, 1, 1), uFogK: v4(3, 0, 1, 0), uA: set.uA, uAlone: v1(1), uOther: v1(0),
      gain(key, fill = 1, shine = 1, exposure = 1) { f.uGain.value.set(key, fill, shine, exposure); return f; }, fog(near, per) { f.uFogK.value.x = near; f.uFogK.value.y = per; return f; } };
    f.more = Object.assign({}, cuts && cuts.set(f), B.set && B.set(set, f)); Object.assign(f, f.more);
    const up = set.group.updateMatrixWorld;
    set.group.updateMatrixWorld = function (force) { up.call(this, force); f.uS.value.copy(this.matrixWorld); f.uSI.value.copy(this.matrixWorld).invert(); if (cuts) cuts.moved(f, u, this.matrixWorld); };
    return f;
  }
  // the uniforms of a set's shader, the light's and its own; more: the shader's, which win (a set may have a uPx of its own: a thing drawn at another size)
  const own = (set, more) => { const f = of(set); return Object.assign({}, u, { uS: f.uS, uSI: f.uSI, uGain: f.uGain, uFogK: f.uFogK, uAlone: f.uAlone, uOther: f.uOther, uA: f.uA }, typeof K !== 'undefined' && K.U ? { uPx: K.U.uPx } : null, f.more, more); };
  const mark = (t, name, by) => t.split(name).join(by || '');
  // (grainAt, grainBy: the point and the normal the grain goes by, where `move` bends the model and the grain must stay on it)
  const shader = B.shader || function (set, kind, vs, fs, o, mine, def) {
    if (B.ready) B.ready();
    if (B.ask) o = B.ask(o);
    vs = text.shared + text.vshared + mark(mark(mark(mark(mark(mark(vs, 'FX_HEAD', o.head), 'FX_MOVE', o.move), 'FX_LAST', o.last), 'FX_GSIZE', o.grainOf || '1.0'), 'FX_GPOS', o.grainAt || 'p'), 'FX_GNOR', o.grainBy || 'n');
    fs = text.shared + text.light + mark(mark(fs, 'FX_HEAD', (o.head || '') + '\n' + (o.fhead || '')), 'FX_BODY', o.body);
    const m = new THREE.ShaderMaterial({ name: 'fx-' + kind, defines: Object.assign({}, def, o.defines), uniforms: own(set, Object.assign({}, cuts && cuts.part(o), mine, o.uniforms)), vertexShader: vs, fragmentShader: fs });
    m.toneMapped = false; set.mats.push(m);
    return m;
  };
  // how a solid thing (bead: one whose edge is a share of the pixel's samples) takes its place on the picture: it covers what is there
  const settle = (m, set, o, bead) => { if (cuts) return cuts.settle(m, of(set), o, bead); m.blending = THREE.NoBlending; if (bead) m.alphaToCoverage = true; return m; };
  function meshDefs(o, set) {
    const g = o.geo, A = g ? g.attributes : {}, d = {};
    if (A.aN) d.FX_PACK = 1; else { if (A.color) d.FX_VCOL = 1; if (A.aMat) d.FX_VMAT = 1; }
    if (A.iPos) d.FX_COPY = 1;
    if (A.aUv && (o.map || o.uv)) d.FX_UV = 1;
    if (o.map) d.FX_MAP = 1;
    if (o.side === THREE.DoubleSide) d.FX_BOTH = 1;
    if (o.coat) d.FX_COAT = 1;
    if (o.thin) d.FX_THIN = 1;
    if (o.grain) d.FX_GRAIN = 1;
    if (cuts) cuts.defs(d, o, of(set)); if (B.defs) B.defs(d, o);
    return d;
  }
  // (every maker's options and arrays, with their forms and what one sees: the table in tools/engine/SPEC.md, "The light and the makers")
  // o: geo; col (colour over the model's own), rough, metal (plain geometries without aMat), coat 0 to 1, thin (light through),
  // wrap (how far light reaches round, soft things), emi (own light, linear), map (a texture on aUv, square-root colours),
  // grain: { tile, scale (tiles a unit), bump, col, rough }, side, head, move, last, body, fhead, uniforms, defines
  function meshOwn(o, set) {
    const g = o.geo, b = (g && g.userData.box) || [[0, 0, 0], [1, 1, 1]], gr = o.grain || {}, c = o.col === undefined ? [1, 1, 1] : lin(o.col), e = typeof o.emi === 'string' ? lin(o.emi) : o.emi || [0, 0, 0];
    const U = { uCol: v3(...c), uRM: v1(new THREE.Vector2(o.rough === undefined ? .5 : o.rough, o.metal || 0)), uEmi: v3(...e), uMore: v4(o.coat || 0, o.thin || 0, o.wrap || 0, 0), uBox0: v3(...b[0]), uBox1: v3(...b[1]) };
    if (o.map) U.uMap = v1(o.map);
    if (o.grain) { U.uGrainK = v4(gr.scale || 3, gr.bump === undefined ? .5 : gr.bump, 0, gr.tile || 0); U.uGrainC = v4(gr.col || 0, gr.rough || 0, 0, 0); }
    if (cuts) cuts.numbers(U, o, of(set)); if (B.numbers) B.numbers(U, o);
    return U;
  }
  function solid(set, o = {}) {
    fits('FX.solid', o); const m = shader(set, 'solid', text.mesh, text.solid, o, meshOwn(o, set), meshDefs(o, set));
    m.side = o.side === undefined ? THREE.FrontSide : o.side;
    return settle(m, set, o);
  }
  function glass(set, o = {}) {
    fits('FX.glass', o); const U = meshOwn(o, set); U.uMore.value.set(o.cover === undefined ? .04 : o.cover, o.edge === undefined ? .35 : o.edge, o.shine === undefined ? 1 : o.shine, 0);
    const m = shader(set, 'glass', text.mesh, text.glass, o, U, Object.assign(meshDefs(o, set), { FX_BOTH: 1 }));
    m.side = o.side === undefined ? THREE.FrontSide : o.side;
    return over(m);
  }
  // laid over what is there: its own light, less what it covers (premultiplied)
  function over(m) { m.transparent = true; m.depthWrite = false; m.blending = THREE.CustomBlending; m.blendSrc = THREE.OneFactor; m.blendDst = THREE.OneMinusSrcAlphaFactor; m.blendEquation = THREE.AddEquation; m.blendSrcAlpha = THREE.OneFactor; m.blendDstAlpha = THREE.OneMinusSrcAlphaFactor; return m; }
  // light added on. Straight to the screen it is laid on so that it never burns out (1 - (1 - a)(1 - b)); under the lens it adds up in linear light
  function add(m) {
    m.transparent = true; m.depthWrite = false; m.blending = THREE.CustomBlending; m.blendEquation = THREE.AddEquation; m.blendSrc = THREE.OneFactor; m.blendSrcAlpha = THREE.OneFactor; m.blendDstAlpha = THREE.OneMinusSrcAlphaFactor;
    Object.defineProperty(m, 'blendDst', { configurable: true, enumerable: true, get: () => (u.uFin.value > .5 ? THREE.OneMinusSrcColorFactor : THREE.OneFactor), set() {} });
    return m;
  }
  // over what is there: all of it covered while the set is alone (no blending at all then), none of it while another set is on show
  function lay(m, f) {
    m.blendEquation = THREE.AddEquation; m.blendSrc = m.blendSrcAlpha = THREE.OneFactor; m.blendDst = m.blendDstAlpha = THREE.OneMinusConstantAlphaFactor; m.blendColor = new THREE.Color(0, 0, 0); m.userData.laid = true;
    Object.defineProperty(m, 'blending', { configurable: true, enumerable: true, get: () => (u.uAR.value > .5 || f.uAlone.value > .999 ? THREE.NoBlending : THREE.CustomBlending), set() {} });
    Object.defineProperty(m, 'transparent', { configurable: true, enumerable: true, get: () => u.uAR.value < .5 && f.uAlone.value <= .999, set() {} });   // (drawn then after the other set's sky too: before it they would keep it off, dark specks)
    Object.defineProperty(m, 'blendAlpha', { configurable: true, enumerable: true, get: () => f.uAlone.value, set() {} });
  }
  // o: r (its radius), y, col, rough, gloss, shade(x, z) -> [open, sun], pool(x, z) -> its share of light, 0 to 1 (else a soft disc). Made in turns, as threads is (TURN)
  const floor = cut(function* (set, o = {}) {
    fits('FX.floor', o); const R = o.r || 2.2, nr = o.rings || 40, ns = o.sectors || 72, P = [], S = [], I = [], sh = o.shade || (() => [1, 1]), po = o.pool || ((x, z) => { const q = Math.min(1, Math.hypot(x, z) / R), k = 1 - q * q; return k * k * k; });
    for (let i = 0; i <= nr; i++) { if (late1()) yield; for (let j = 0; j < ns; j++) { if (over8()) yield; const r = R * Math.pow(i / nr, 1.35), a = j / ns * Math.PI * 2, x = r * Math.cos(a), z = r * Math.sin(a), s = sh(x, z); P.push(x, 0, z); S.push(Math.max(0, s[0]) * 255, Math.max(0, s[1]) * 255, Math.max(0, po(x, z)) * 255, 0); if (i < nr) { const b = i * ns + j, c = i * ns + (j + 1) % ns; I.push(b, c, b + ns, c, c + ns, b + ns); } } }
    if (late1()) yield; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); if (late1()) yield; g.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((e, i) => (i % 3 === 1 ? 1 : 0)), 3)); if (late1()) yield; g.setAttribute('aSh', new THREE.BufferAttribute(new Uint8Array(S), 4, true)); if (late1()) yield; g.setIndex(I); if (late1()) yield;
    const U = meshOwn(Object.assign({ rough: .45 }, o), set); U.uMore.value.set(o.gloss === undefined ? 1 : o.gloss, 0, 0, 0); if (late1()) yield;
    const m = shader(set, 'floor', text.mesh.replace('FX_LAST', 'vBake = aSh; FX_LAST'), text.floor, Object.assign({}, o, { head: 'FX_VONLY\n' + (o.head || '') }), U, {}); if (late1()) yield;
    m.vertexShader = m.vertexShader.replace('FX_VONLY', 'attribute vec4 aSh;'); m.fragmentShader = m.fragmentShader.replace('FX_VONLY', ''); if (late1()) yield;
    over(m); Object.defineProperty(m, 'transparent', { configurable: true, get: () => u.uAR.value > .5, set() {} }); Object.defineProperty(m, 'depthWrite', { configurable: true, get: () => u.uAR.value < .5, set() {} }); if (late1()) yield;
    const e = new THREE.Mesh(g, m); e.position.y = o.y || 0; e.frustumCulled = false; e.renderOrder = 40;
    return e;
  });

  // =============================================================== many small things ==
  const quad = (() => { const a = [], ix = [0, 1, 2, 2, 1, 3]; for (const y of [-1, 1]) for (const x of [-1, 1]) a.push(x, y, 0); return { a, ix }; })();
  function instanced(n, corners, index, attrs, own = {}) {
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(corners, 3)); g.setIndex(index); g.instanceCount = n;
    for (const [k, w, byte] of attrs) { const a = new THREE.InstancedBufferAttribute(own[k] || (byte ? new Uint8Array(n * w) : new Float32Array(n * w)), w, !!byte); g.setAttribute(k, a); }
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4);
    return g;
  }
  const holder = (g, m, order) => { const e = new THREE.Mesh(g, m); e.frustumCulled = false; if (order) e.renderOrder = order; const A = g.attributes; e.at = {}; for (const k in A) if (k !== 'position') e.at[k] = A[k].array; e.sent = () => { for (const k in A) if (k !== 'position') A[k].needsUpdate = true; return e; }; return e; };
  // round beads, two triangles each, lit as solids are. at.iPos: place and radius; at.iCol (bytes): square-root colour, and how much of
  // it is the bead's own light; at.iAux (bytes): shade, then three free numbers. o: rough, metal, coat, minPx, move (may change P, r,
  // col, lit, shade, on), body, deep (its true depth: for balls that meet, dear), adds (as its set comes and goes before another, a bead is light laid
  // over what is there, not a solid turned down into the backdrop's colour: that stands as a dark spot before people or machines). A bead under about four pixels is lit at its corners
  // (FX_FAR, a second draw of the same beads), the others in every pixel: on a Quest 3 13,460 small ones cost 0.8 ms so, 2.3 ms else.
  // In the texts: a bead's depth is its front's, so a thread's end goes in (c1.z); from the one light to the other there is never a step (mix(vLit, c, ..)); its edge is the samples' share alone:
  // taken off the colour as well it would leave a dark ring; and one too dim to be seen before another set is left out (FX_ADDS), or its depth alone would cut a sharp hole into the lens's blur
  const VBEAD = `
attribute vec4 iPos, iCol, iAux; varying vec3 vP, vV, vN, vF, vBk; varying vec4 vCol; varying vec2 vQ; varying float vOn, vPxr, vSh; uniform vec4 uBead, uBead2;
#ifdef FX_SPLIT
varying vec3 vLit;
#endif
FX_HEAD
void main() {
vec3 P = iPos.xyz, col = iCol.rgb * iCol.rgb; float r = iPos.w, lit = iCol.a, shade = iAux.x, on = 1.0;
FX_MOVE
mat4 W = uSI * modelMatrix; r *= length(W[0].xyz); P = (W * vec4(P, 1.0)).xyz;${cuts ? '\n#ifdef FX_PANEL\nr = fxAside(P, r); if (r <= 0.0) on = 0.0;\n#endif' : ''}
vec3 eye = fxEye(), E = eye - P; float d = length(E); vec3 F = E / max(d, 1e-4), X = normalize(cross(vec3(0.0, 1.0, 0.0), F) + vec3(1e-5, 0.0, 0.0)), Y = cross(F, X);
vec4 c0 = fxClip(P); float px = fxWide(c0), least = uBead.x * px, big = max(r, least); vPxr = big / px;
float grow = min(1.0 / sqrt(max(1.0 - big * big / (d * d), 0.05)), 2.0) * (1.0 + 0.6 / vPxr);
vQ = position.xy * grow; vN = X * vQ.x + Y * vQ.y; vF = F; vP = P + vN * big; vV = eye - vP; vCol = vec4(col, lit); vSh = shade;
float thinned = (r * r) / (big * big);
vBk = fxBack(normalize(mat3(uS) * -E)); vOn = uA * mix(1.0, fxFog(d), uFogK.z) * mix(thinned, 1.0, 0.35 * lit);
FX_LAST
vec4 c1 = fxClip(vP), c2 = fxClip(P + F * min(r, 0.5 * d)); c1.z = c2.z / c2.w * c1.w;
#ifdef FX_SPLIT
{ bool far = vPxr < 4.0;
#ifdef FX_FAR
if (!far) on = 0.0;
#else
if (far) on = 0.0;
#endif
vLit = vec3(0.0);
if (on > 0.5 && vPxr < 9.0) { Mat m; vec2 h = position.xy * 0.78; m.n = normalize(X * h.x + Y * h.y + F * 0.72); m.col = col; m.rough = uBead.y; m.metal = uBead.z; m.coat = uBead.w; m.open = shade; m.sun = shade; m.thin = uBead2.x; m.wrap = uBead2.y; m.emi = col * (lit * 0.82 * uBead2.z); vLit = fxLight(m, F); } }
#endif
gl_Position = on > 0.5 && r > 0.0 ? c1 : vec4(2.0, 2.0, 2.0, 1.0);
}
`;
  const bead = B.bead || (c => `${share ? `a *=${share.slice(2)}; ` : ''}gl_FragColor = uAR > 0.5 ? vec4(fxFin(${c}), vOn * a) : vec4(fxFin(mix(vBk, ${c}, vOn)), a);`);
  const FFAR = `
varying vec3 vP, vV, vN, vF, vBk, vLit; varying vec4 vCol; varying vec2 vQ; varying float vOn, vPxr, vSh; uniform vec4 uBead, uBead2;
void main() {
float a = clamp((1.0 - length(vQ)) * vPxr + 0.5, 0.0, 1.0); if (a < 0.02) discard;
#ifdef FX_ADDS
if (uAR < 0.5) { if (dot(vLit, vec3(vOn)) < 0.5 * (1.0 - uAlone)) discard; gl_FragColor = vec4(fxFin(vLit * vOn + vBk * ((1.0 - vOn) * uAlone)), a); return; }
#endif
${bead('vLit')}
}
`;
  const FBEAD = `
varying vec3 vP, vV, vN, vF, vBk; varying vec4 vCol; varying vec2 vQ; varying float vOn, vPxr, vSh; uniform vec4 uBead, uBead2;
#ifdef FX_SPLIT
varying vec3 vLit;
#endif
FX_HEAD
void main() {
float q = dot(vQ, vQ), a = clamp((1.0 - sqrt(q)) * vPxr + 0.5, 0.0, 1.0); if (a < 0.02) discard;
float z = sqrt(max(1.0 - q, 0.0)); vec3 N = normalize(vN + vF * (z + 0.02)), V = normalize(vV); Mat m;
m.col = vCol.rgb; m.rough = uBead.y; m.metal = uBead.z; m.coat = uBead.w; m.open = vSh; m.sun = vSh; m.thin = uBead2.x; m.wrap = uBead2.y; m.n = N;
m.emi = vCol.rgb * (vCol.a * (0.35 + 0.65 * z) * uBead2.z);
FX_BODY
vec3 c = fxLight(m, V);
#ifdef FX_SPLIT
c = mix(vLit, c, smoothstep(4.0, 9.0, vPxr));
#endif
#ifdef FX_ADDS
if (uAR < 0.5) { if (dot(c, vec3(vOn)) < 0.5 * (1.0 - uAlone)) discard; gl_FragColor = vec4(fxFin(c * vOn + vBk * ((1.0 - vOn) * uAlone)), a); return; }
#endif
${bead('c')}
#ifdef FX_DEEP
gl_FragDepth = gl_FragCoord.z;
#endif
}
`;
  function beads(set, n, o = {}) {
    fits('FX.beads', o);
    const g = instanced(n, quad.a, quad.ix, [['iPos', 4], ['iCol', 4, 1], ['iAux', 4, 1]]); g.attributes.iAux.array.fill(255);
    const d = {}; if (o.coat) d.FX_COAT = 1; if (o.thin) d.FX_THIN = 1;
    const split = !o.body && !o.deep && o.split !== false; if (split) d.FX_SPLIT = 1; if (o.adds) d.FX_ADDS = 1;
    const mine = { uBead: v4(o.minPx === undefined ? .8 : o.minPx, o.rough === undefined ? .35 : o.rough, o.metal || 0, o.coat || 0), uBead2: v4(o.thin || 0, o.wrap || .15, o.glow === undefined ? 1.6 : o.glow, 0) };
    if (cuts && cuts.bead) cuts.bead(mine, d, o, of(set));
    const put = m => { if (!o.adds) return settle(m, set, o, true); m.blending = THREE.NoBlending; m.alphaToCoverage = true; lay(m, of(set)); return m; };
    const m = put(shader(set, 'beads', split ? text.light + VBEAD : VBEAD, FBEAD, o, mine, d)), e = holder(g, m, o.adds ? Math.max(order.beads, o.order || 0) : o.order); if (!split) return e;   // (order.beads: after the backdrop, which it is laid over, and every sky; before the threads)
    const f = shader(set, 'beads-far', text.light + VBEAD, FFAR, o, mine, Object.assign({ FX_FAR: 1 }, d)); f.uniforms = m.uniforms; put(f);
    const w = new THREE.Mesh(g, f); w.frustumCulled = false; w.renderOrder = e.renderOrder; w.name = 'far'; e.add(w); return e;
  }
  // threads of light. A link is one straight piece: at.iA, at.iB: its ends, each with its half width; at.iCol (bytes): square-root
  // colour and light; at.iAux (bytes): where along the whole thread this piece begins and ends (of 255), a chance number, a free one.
  // o: minPx (half width, never under), maxPx (never over: 5; near the eye wide threads cost most), light, pulse: [turns a second, pulses a thread, how short, how bright], reveal (uniform uGrow: 0
  // to 1 along each thread), move (may change A, B, w, col, light, s), hot (a white core, 0 to 1), order.
  // In the texts: before another set only what burns brightly keeps the lens's focus (FX_CORE; B.core): a dim thread's depth would cut a sharp dark line into the blur behind it. Light cannot be
  // seen before a bright wall: in a room (uAR) a thread is a dyed one, deep in colour, bright only where it burns
  const VLINK = `
attribute vec4 iA, iB, iCol, iAux; varying vec3 vC; varying vec3 vX; uniform vec4 uLine, uPulse; uniform float uGrow;
#ifdef FX_BENT
attribute vec3 iTa, iTb;
#endif
FX_HEAD
void main() {
vec3 A = iA.xyz, B = iB.xyz, col = iCol.rgb * iCol.rgb; float k = position.x * 0.5 + 0.5, light = iCol.a * uLine.y; vec2 w2 = vec2(iA.w, iB.w), s2 = iAux.xy;
#ifdef FX_BENT
vec3 Ta = iTa, Tb = iTb;
#else
vec3 Ta = B - A, Tb = Ta;
#endif
FX_MOVE
{ float sA = s2.x, sB = max(s2.y, s2.x + 1e-4), e = clamp((uGrow * 1.0001 - sA) / (sB - sA), 0.0, 1.0); if (uGrow < 1.0) { B = mix(A, B, e); s2.y = mix(sA, sB, e); if (e <= 0.0) light = 0.0; } }
mat4 W = uSI * modelMatrix; float s = mix(s2.x, s2.y, k), w = mix(w2.x, w2.y, k) * length(W[0].xyz);
vec3 P = (W * vec4(mix(A, B, k), 1.0)).xyz, T = mat3(W) * mix(Ta, Tb, k), eye = fxEye(), E = eye - P; float d = length(E);
float px = fxWide(fxClip(P)), wide = max(min(w, uLine.w * px), uLine.x * px); vec3 side = cross(E, T); side /= max(length(side), 1e-6);
light *= min(w / wide, 1.0) * uA${share} * mix(1.0, fxFog(d), uFogK.z);
P += side * (wide * position.y);
vX = vec3(position.y, s, iAux.z); vC = col * light * uGain.w;
FX_LAST
gl_Position = light > 1e-4 ? fxClip(P) : vec4(2.0, 2.0, 2.0, 1.0);
}
`;
  const FLINK = `
varying vec3 vC; varying vec3 vX; uniform vec4 uLine, uPulse;
FX_HEAD
void main() {
float x = max(1.0 - vX.x * vX.x, 0.0), g = x * x; vec3 c = vC;
#ifdef FX_CORE
if (x < 0.55 || dot(c, vec3(1.0)) < 0.02 + ${B.core || '0.8'} * (1.0 - uAlone)) discard;
#endif
#ifdef FX_PULSE
{ float p = fract(vX.y * uPulse.y - uT * uPulse.x + vX.z) - 0.5; c *= 1.0 + uPulse.w * exp2(-p * p * uPulse.z); }
#endif
FX_BODY
c = c * g + vec3(dot(c, vec3(0.3, 0.5, 0.2))) * (uLine.z * g * g * g * x);
vec3 o = fxFin(c); float m = max(o.r, max(o.g, o.b));
if (uAR > 0.5) { float k = min(1.9 * m, 0.92); gl_FragColor = vec4(o / max(m, 1e-4) * mix(0.40, 0.88, m * m) * k, k); return; }
gl_FragColor = vec4(o, 0.0);
}
`;
  function line(set, g, o, d) {
    fits(d.FX_BENT ? 'FX.threads' : 'FX.links', o); const p = o.pulse || [0, 1, 200, 0]; if (o.pulse) d.FX_PULSE = 1;
    const m = add(shader(set, 'threads', VLINK, FLINK, o, { uLine: v4(o.minPx === undefined ? .8 : o.minPx, o.light === undefined ? 1 : o.light, o.hot || 0, o.maxPx || 5), uPulse: v4(...p), uGrow: v1(1) }, d));
    const e = holder(g, m, o.order === undefined ? order.threads : o.order);
    if (o.depth === false) return e;
    // (light leaves no depth, so the page's lens would blur a thread as the wall behind it: under the lens its middle is drawn once more, depth alone; page: a headset never sees it)
    const q = new THREE.ShaderMaterial({ name: 'fx-threads-depth', defines: Object.assign({ FX_CORE: 1 }, m.defines), uniforms: m.uniforms, vertexShader: m.vertexShader, fragmentShader: m.fragmentShader, transparent: true, depthWrite: true, colorWrite: false, toneMapped: false }); set.mats.push(q);
    const w = new THREE.Mesh(g, q); w.frustumCulled = false; w.renderOrder = 900; w.userData.page = 1; Object.defineProperty(w, 'visible', { configurable: true, get: () => u.uFin.value < .5 && (!B.focus || B.focus()), set() {} }); e.add(w);
    return e;
  }
  // (o.own: { iA, iB, iCol, iAux }, the numbers themselves where a set has made them already: taken as they are, not copied)
  const links = (set, n, o = {}) => { const e = line(set, instanced(n, quad.a, quad.ix, [['iA', 4], ['iB', 4], ['iCol', 4, 1], ['iAux', 4, 1]], o.own), o, {}); const x = e.at.iAux; if (!o.own || !o.own.iAux) for (let i = 0; i < n; i++) x[4 * i + 1] = 255; return e; };
  // curves: [{ pts: [[x, y, z], ...], w (half width) or [w0, w1], col: '#hex' or [r, g, b] linear, light: 0 to 1, seed }]: bent threads. A number: so many pieces, for a set to write itself
  const threads = cut(function* (set, curves, o = {}) {
    let n = 0; if (typeof curves === 'number') { n = curves; curves = []; } for (const c of curves) n += c.pts.length - 1;
    const g = instanced(n, quad.a, quad.ix, [['iA', 4], ['iB', 4], ['iCol', 4, 1], ['iAux', 4, 1], ['iTa', 3], ['iTb', 3]]), A = g.attributes, q = v => Math.max(0, Math.min(255, Math.round(255 * v))); if (late1()) yield;
    let i = 0; const r = (() => { let s = 7; return () => { s = Math.imul(s, 48271) % 2147483647; return (s & 0xffff) / 65536; }; })();
    for (const c of curves) {
      if (late1()) yield;
      const P = c.pts, m = P.length, L = [0], wa = Array.isArray(c.w) ? c.w[0] : c.w, wb = Array.isArray(c.w) ? c.w[1] : c.w, col = (Array.isArray(c.col) ? c.col : lin(c.col)).map(Math.sqrt), seed = c.seed === undefined ? r() : c.seed;
      for (let k = 1; k < m; k++) { if (over8()) yield; L.push(L[k - 1] + Math.hypot(P[k][0] - P[k - 1][0], P[k][1] - P[k - 1][1], P[k][2] - P[k - 1][2])); }
      const T = k => { const a = P[Math.max(0, k - 1)], b = P[Math.min(m - 1, k + 1)]; return norm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]); }, all = L[m - 1] || 1;
      let t0 = T(0);
      for (let k = 0; k < m - 1; k++, i++) {
        if (over8()) yield;
        const t1 = T(k + 1), s0 = L[k] / all, s1 = L[k + 1] / all;
        A.iA.array.set([...P[k], wa + (wb - wa) * s0], 4 * i); A.iB.array.set([...P[k + 1], wa + (wb - wa) * s1], 4 * i); A.iTa.array.set(t0, 3 * i); A.iTb.array.set(t1, 3 * i);
        A.iCol.array.set([q(col[0]), q(col[1]), q(col[2]), q(c.light === undefined ? 1 : c.light)], 4 * i); A.iAux.array.set([q(s0), q(s1), q(seed), q(c.free || 0)], 4 * i); t0 = t1;
      }
    }
    if (late1()) yield;
    return line(set, g, o, { FX_BENT: 1 });
  });
  // soft lights: at.iPos: place and radius; at.iCol (bytes): square-root colour and light. o: light, fall (how fast it falls off), move
  const VGLOW = `
attribute vec4 iPos, iCol; varying vec3 vC; varying vec2 vQ; uniform vec4 uLine;
FX_HEAD
void main() {
vec3 P = iPos.xyz, col = iCol.rgb * iCol.rgb; float r = iPos.w, light = iCol.a * uLine.x;
FX_MOVE
mat4 W = uSI * modelMatrix; r *= length(W[0].xyz); P = (W * vec4(P, 1.0)).xyz;
vec3 eye = fxEye(), E = eye - P; float d = length(E); vec3 F = E / max(d, 1e-4), X = normalize(cross(vec3(0.0, 1.0, 0.0), F) + vec3(1e-5, 0.0, 0.0)), Y = cross(F, X);
float big = max(r, 1.2 * fxWide(fxClip(P))); vQ = position.xy; vC = col * (light * (r * r) / (big * big) * uA${share} * mix(1.0, fxFog(d), uFogK.z) * uGain.w);
P += (X * vQ.x + Y * vQ.y) * big;
gl_Position = light > 1e-4 && r > 0.0 ? fxClip(P) : vec4(2.0, 2.0, 2.0, 1.0);
}
`;
  const FGLOW = `
varying vec3 vC; varying vec2 vQ; uniform vec4 uLine;
FX_HEAD
void main() { float q = dot(vQ, vQ), e = max(1.0 - q, 0.0); vec3 c = vC * (e * e * (0.12 + exp2(-q * uLine.y)));
FX_BODY
vec3 o = fxFin(c); gl_FragColor = vec4(o, uAR * 0.5 * max(o.r, max(o.g, o.b))); }
`;
  function glow(set, n, o = {}) {
    fits('FX.glow', o); const g = instanced(n, quad.a, quad.ix, [['iPos', 4], ['iCol', 4, 1]]);
    return holder(g, add(shader(set, 'glow', VGLOW, FGLOW, o, { uLine: v4(o.light === undefined ? 1 : o.light, o.fall === undefined ? 14 : o.fall, 0, 0) }, {})), o.order === undefined ? order.glow : o.order);
  }
  // copies of a model placed by hand: at.iPos, at.iQuat, at.iTint on the returned geometry's arrays
  function inst(geometry, n) {
    const g = new THREE.InstancedBufferGeometry(); g.index = geometry.index; for (const k in geometry.attributes) g.setAttribute(k, geometry.attributes[k]); g.userData = geometry.userData; g.instanceCount = n;
    g.setAttribute('iPos', new THREE.InstancedBufferAttribute(new Float32Array(4 * n), 4)); const q = new Float32Array(4 * n); for (let i = 3; i < 4 * n; i += 4) q[i] = 1;
    g.setAttribute('iQuat', new THREE.InstancedBufferAttribute(q, 4)); g.setAttribute('iTint', new THREE.InstancedBufferAttribute(new Uint8Array(4 * n).fill(255), 4, true));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4);
    return g;
  }
  // of a crowd only what the haze leaves: m, a mesh of instances (FX.inst, FX.beads) that stand by their distance from the set's middle, the nearest first; D: those distances, in the units of m's
  // own frame; more: how far one may stand off its place, its own size with it. Where the haze has taken a thing whole (2^-8 of it left, 4 of its steps in) it is not sent to the card: a crowd
  // goes on behind it layer on layer, and each costs a headset as much as the first (13,659 balls, a thousand of them seen: 11.6 ms a frame on a Quest 3 for 8.3)
  function seen(set, m, D, more = 0) {
    const f = of(set), inv = new THREE.Matrix4(), eye = new THREE.Vector3(), g = m.geometry, all = D.length;
    const hook = (r, s, cam) => {
      const k = f.uFogK.value; let n = all;
      if (k.z > .999 && k.y > 0 && !(f.uDeep && f.uDeep.value > 0)) {   // (uDeep: such a set sinks into the dark in a room, and what is dark still hides the room)
        const far = eye.setFromMatrixPosition(cam.matrixWorld).applyMatrix4(inv.copy(m.matrixWorld).invert()).length() + (k.x + 4 / k.y) / u.uNear.value * f.uS.value.getMaxScaleOnAxis() / m.matrixWorld.getMaxScaleOnAxis() + more;
        let a = 0; while (a < n) { const h = (a + n) >> 1; if (D[h] < far) a = h + 1; else n = h; }
      }
      g.instanceCount = n;
    };
    m.traverse(o => { o.onBeforeRender = hook; }); return m;   // (beads are drawn twice, the small ones by themselves)
  }
  return { of, own, shader, solid, glass, floor, over, add, beads, links, threads, glow, inst, seen };
}
//#part FXMELT
// ---- for a story that goes from scale to scale: things melt in over what is there, are cut with a clean edge, and leave the headset's text panel free (a light's `cuts`) ----
//   f = FX.of(set): f.uMelt (0 to 1: how far the set has come in), f.uDeep (1: in a headset the haze sinks things into the dark instead of thinning them out), f.panel = true before its materials
//   (a set all round you leaves the headset's text panel free, seen from where you sat).
// FX.solid, FX.glass, FX.beads .. take, besides: part: { value } its own share (see melts). Cuts with a clean edge, a share of the pixel's samples (each stops the card from sorting by depth first:
// only where needed): near: nothing of it nearer than so many view units to your seat; gone: { value: Vector4 } nothing outside this ball (centre and radius in the set's frame, view units);
// hole: { value: Vector4 } nothing inside this ball; soft: true, a cut of its own: fxCov *= fxEdge(x) in its body, x > 0 where it stays; free: true, in a set with a panel: never before the panel, so
// nothing of it is cut and what is hidden costs nothing; flat: true, with f.uDeep 1: no pixel ever left out, hidden ones cost nothing. (What thins out by the samples' share looks different in the
// sharp middle of the eye's picture and outside it (a box showed), and is shaded even where hidden: hairs 15 deep cost 13 ms a frame on a Quest 3)
const FXMELT = (() => {
  const { v1, v3, v4 } = FXK, ONE = v1(1), _pan = new THREE.Matrix4(), share = ' * uMelt * uPart';
  // a level of the way comes in, and a part of it, by melting over what is there (dive3's way): for as long its solids are drawn last, laid over by their share, and still
  // write their depth. The same program: only the card's state changes. part: { value: 0 to 1 }, a share of a part's own, times the set's (f.uMelt)
  function melts(m, f, part, soft, pre) {
    const whole = () => f.uMelt.value * part.value > .999, get = (k, g) => Object.defineProperty(m, k, { configurable: true, enumerable: true, get: g, set() {} });
    get('blending', () => (whole() ? THREE.NoBlending : THREE.CustomBlending)); get('transparent', () => !whole()); if (soft) get('alphaToCoverage', () => whole() || 1);   // (1, not false: three.js r187 keys a program by !!alphaToCoverage and sets the card by === true, so this is off on the card and yet no second program, 50 to 90 ms in the middle of a melt)
    m.blendEquation = THREE.AddEquation; m.blendSrc = pre ? THREE.OneFactor : THREE.SrcAlphaFactor; m.blendDst = THREE.OneMinusSrcAlphaFactor; m.blendSrcAlpha = THREE.OneFactor; m.blendDstAlpha = THREE.OneMinusSrcAlphaFactor;
    return m;
  }
  const sharp = (o, f) => o.near || o.gone || o.hole || o.soft || f.panel;
  return {
    // the pieces of its shaders. names: the uniforms; PANEL: whether a point stands before the text panel, > 0: not (uPan: into the panel's own frame, metres; uPanE: where you sat, in it), and fxAside, how large a ball may
    // be there without touching the panel's outline as you see it, or the panel from behind (less than a true ball might: it is drawn as a disc across your line of sight, at the ball's front, and half of that
    // came through a panel seen at a slant; .65 and .5 left nothing of it on q3x, 26 December 2026); NEAR, SEAT:
    // the vertex half's, in its head and at its end; HEAD, CUTS, OUT: the pixel half's, in its head, after its body and in place of its last line (CUTS' step( .. * 0.85): a face seen along its edge
    // has a soft edge as wide as itself; OUT's first way out: the edge is the samples' share)
    share, names: ', uMelt, uPart, uDeep', PANEL: `#ifdef FX_PANEL
uniform highp mat4 uPan; uniform highp vec3 uPanE;
float fxPanel(vec3 p, float more) { if (uPanE.z < 0.0) return 1.0; vec3 q = (uPan * vec4(p, 1.0)).xyz; if (q.z < 0.0 || q.z > uPanE.z - 0.02) return 1.0; vec2 h = abs(mix(uPanE.xy, q.xy, uPanE.z / (uPanE.z - q.z)) - vec2(0.0, -0.059)) - vec2(0.325, 0.437); return max(h.x, h.y) - more; }
float fxAside(vec3 p, float r) { vec3 q = (uPan * vec4(p, 1.0)).xyz; float k = uPanE.z - q.z; if (uPanE.z < 0.0 || k < 0.02) return r;
vec2 h = abs(mix(uPanE.xy, q.xy, uPanE.z / k) - vec2(0.0, -0.059)) - vec2(0.325, 0.437); return min(r, max(0.65 * max(max(h.x, h.y), 0.0) * k / uPanE.z, -0.5 * q.z) / length(uPan[0].xyz)); }
#endif
`, NEAR: `#ifdef FX_NEAR
varying vec3 vSeat;
#endif
`, SEAT: `#ifdef FX_NEAR
vSeat = fxSeat() - vP;
#endif
`, HEAD: `float fxCov = 1.0; float fxEdge(float x) { return clamp(x / max(fwidth(x), 1e-9) + 0.5, 0.0, 1.0); }
#ifdef FX_NEAR
varying vec3 vSeat; uniform vec2 uNearK;
#endif
#ifdef FX_LEAVE
uniform vec4 uGone;
#endif
#ifdef FX_HOLE
uniform vec4 uHole;
#endif
`, CUTS: `#ifdef FX_NEAR
{ float d = length(vSeat); fxCov *= fxEdge(d - uNearK.x) * step(uNearK.x * 0.85, d); }
#endif
#ifdef FX_LEAVE
fxCov *= fxEdge(uGone.w - length(vP - uGone.xyz));
#endif
#ifdef FX_PANEL
fxCov *= step(0.0, fxPanel(vP, -0.012));
#endif
#ifdef FX_HOLE
fxCov *= fxEdge(length(vP - uHole.xyz) - uHole.w);
#endif
#ifdef FX_SOFT
if (fxCov < 0.004) discard;
#endif
`, OUT: `#ifdef FX_SOFT
if (cov < 0.999) cov *= fxCov; else { gl_FragColor = uAR > 0.5 ? vec4(fxFin(mix(c, c * vOn + vBk * (0.4 - 0.4 * vOn), uDeep)), mix(vOn, 1.0, uDeep) * fxCov) : vec4(fxFin(mix(vBk, c, vOn)), fxCov); return; }
#endif
#ifdef FX_FLAT
if (uAR > 0.5) { gl_FragColor = vec4(fxFin(c * vOn + vBk * (0.4 - 0.4 * vOn)), 1.0) * cov; return; }
#endif
gl_FragColor = (uAR > 0.5 ? vec4(fxFin(c) * vOn, vOn) : vec4(fxFin(mix(vBk, c, vOn)), 1.0)) * cov;
`,
    // what the makers ask (fxMakers): a set's own numbers; where its panel is, as its matrices come up to date; a material's share; a mesh's defines and uniforms; how a thing takes its place
    set(f) { f.uPan = v1(new THREE.Matrix4()); f.uPanE = v3(0, 0, -1); return { uMelt: v1(1), uDeep: v1(0) }; },
    moved(f, u, world) { if (!f.panel) return; const g = typeof XR !== 'undefined' && XR.on && XR.panelGroup; if (!g || !g.visible) f.uPanE.value.z = -1; else { _pan.copy(g.matrixWorld).invert(); f.uPanE.value.copy(u.uSeat.value).applyMatrix4(_pan); f.uPan.value.multiplyMatrices(_pan, world); } },
    part: o => ({ uPart: o.part || ONE }),
    defs(d, o, f) { if (o.near) d.FX_NEAR = 1; if (o.gone) d.FX_LEAVE = 1; if (o.hole) d.FX_HOLE = 1; if (f.panel && !o.free) d.FX_PANEL = 1; if (o.near || o.gone || o.hole || o.soft || d.FX_PANEL) d.FX_SOFT = 1; if (o.flat) d.FX_FLAT = 1; },
    bead(U, d, o, f) { if (f.panel && !o.free) { d.FX_PANEL = 1; U.uPan = f.uPan; U.uPanE = f.uPanE; } },   // (a ball before the panel is drawn smaller, not cut)
    numbers(U, o, f) { if (o.near) U.uNearK = v1(new THREE.Vector2(o.near, 0)); if (o.gone) U.uGone = o.gone; if (o.hole) U.uHole = o.hole; if (f.panel) { U.uPan = f.uPan; U.uPanE = f.uPanE; } },
    settle: (m, f, o, bead) => (bead ? melts(m, f, o.part || ONE, true) : melts(m, f, o.part || ONE, sharp(o, f), true)),
    // how much of a set counts in the mix of the moods
    of: s => (s.fx ? s.fx.uMelt.value : 1),
    // a cap of haze in a headset, behind all there is of a set that sinks into the dark (f.uDeep 1): the last of the solids, at the far end of the depth, so it costs only where nothing stands (k:
    // brighter, where the haze lies thick on what it closes)
    cap: (u, shared, k = 1) => new THREE.ShaderMaterial({ name: 'fx-cap', uniforms: Object.assign({}, u, { uA: v1(1), uS: v1(new THREE.Matrix4()), uSI: v1(new THREE.Matrix4()), uGain: v4(1, 1, 1, 1), uFogK: v4(0, 0, 0, 0), uAlone: v1(1), uOther: v1(0) }), side: THREE.BackSide, depthWrite: false, toneMapped: false, blending: THREE.NoBlending,
      vertexShader: shared + 'varying vec3 vC; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vC = fxFin(' + (0.4 * k).toFixed(3) + ' * fxBack(normalize(w.xyz - cameraPosition))); vec4 c = projectionMatrix * viewMatrix * w; c.z = c.w * 0.999999; gl_Position = c; }',
      fragmentShader: 'varying vec3 vC; void main() { gl_FragColor = vec4(vC, 1.0); }' }),
  };
})();
//#part fxLight
// ---- a film story's whole light: one studio round everything, a dark backdrop with a pool of light in it, and the makers over them ----
// One studio for the whole story: a warm softbox (the key, high on the left), a cold blue strip (the rim, behind on the right), dark walls that are not black. A set carries its own frame, so the
// studio stands round each set. Everything is worked out in linear light and finished by one line, straight to the screen, or by the lens (LENS; u.uFin 0). Solid things are never see-through: a
// set's fade takes the light off them down into the backdrop (in AR it lets the room through). Threads, glows and glass are laid over by blending.
//   //#use CARD TURN MODELS LENS FXK fxMakers fxLight        and in sets/look.js      const FX = fxLight();
// FX: { u, the makers (fxMakers), lin, back, curve, uncurve, hex, KEY, moodOf, mix(sets, by), frame(o), stage(scene), hide(x), prep(ms), demo(GL, o), code: { shared, vshared, .. } }
// What a story states of its own, each only where it differs (an unknown name throws):
//   uniforms: { uX: { value } } more numbers of the light, with names (their text, ', uX' beside the other floats) and places (', uY[9]' beside the vec3s); head: shader text after them;
//   back: fxBack, what lies behind a direction; eye, clip: fxSeat and fxEye, fxClip in the vertex half (FXK.EYE, FXK.CLIP)
//   cuts: FXMELT; pixel: true, the backdrop behind a point is worked out in the pixel (a page's corners lie far apart); out: { solid, bead } the line that writes a colour
//   set(set, f) more numbers of each set's, { uZ: { value } }; ask(o) the last word on what a set asks for; behind(set, f) how far back a set's depth is moved, 0 to 1, read as it is drawn
//   core, order, focus: fxMakers; mood(o) more numbers of a mood, []; tone(W, sets, a1, a2, first, sum, by) the last word on a frame's mood, before it is written into the light
//   prep(u, ms) the two pictures made another way; each(scene) before each picture of demo's
function fxLight(o = {}) {
  FXK.only('fxLight', o, ['uniforms', 'names', 'places', 'head', 'back', 'eye', 'clip', 'cuts', 'pixel', 'out', 'set', 'ask', 'behind', 'core', 'order', 'focus', 'mood', 'tone', 'prep', 'each']); FXK.only('out', o.out, ['solid', 'bead']);
  const { v1, v3, v4, hex, lin, curve, uncurve, back, room, picture, studioMap, round, grain, grainMap } = FXK, { cuts, out = {} } = o, { KEY } = room();
  const SH = o.prep ? [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]] : round(room);

  // ==================================================================== shared ==
  // the uniforms every one of these shaders knows; each set's own (uS, uSI: its frame; uA, uGain, uFogK) come from its FX.of
  const u = Object.assign({
    uEnv: v1(null), uGrain: v1(null), uFin: v1(1), uAR: v1(0), uT: v1(0), uKey: v3(...KEY), uKeyC: v3(1.02, .93, .80),
    uShR: v4(...SH[0]), uShG: v4(...SH[1]), uShB: v4(...SH[2]),
    uTop: v3(.004, .006, .011), uLow: v3(.003, .003, .005), uPool: v3(.018, .022, .034), uPoolD: v4(0, 0, -1, 7), uPx: v1(400), uNear: v1(1), uSeat: v3(0, 0, 4), uJoin: v1(0),
  }, cuts && { uHs: v1(0) }, o.uniforms);
  const shared = `
${FXK.uni((cuts ? cuts.names : '') + (o.names || ''), o.places)}
${cuts ? cuts.PANEL : ''}${o.head || ''}${FXK.CURVE}${o.back || FXK.BACKDROP}`;
  // (behind: every depth of a set's moved towards the far end by so much of the way: a buffer wiped in the middle of a picture would cost a headset one to two milliseconds)
  const vshared = '\n' + (o.eye || FXK.EYE) + FXK.TURNS + (o.clip || (o.behind ? 'uniform highp float uBehind; vec4 fxClip(vec3 P) { vec4 c = projectionMatrix * (viewMatrix * (uS * vec4(P, 1.0))); c.z += uBehind * (c.w - c.z); return c; }\n' : FXK.CLIP)) + FXK.WIDE, light = FXK.light();
  // (a number no text declares would only be told by the browser's compiler, as a line of shader)
  for (const k in o.uniforms) if (!new RegExp(`\\buniform [^;]*\\b${k}\\b`).test(shared + vshared)) throw new Error(`fxLight: uniforms states ${k}, and no shader declares it: say it in names (', ${k}', a float), in places (', ${k}', a vec3) or in head ('uniform highp vec4 ${k};')`);

  // ================================================================ a mesh ==
  // geometries: a model's file (MODELS: packed, aN aCol aBake), or a plain one (position, normal, and where it has them color,
  // linear; aMat: rough, metal, open, sun). Copies: iPos (place, size), iQuat, iTint (square-root colour, a free number), or
  // THREE.InstancedMesh's own
  const at = o.pixel ? 'centroid varying' : 'varying', P3 = `${at} vec3 vP, vV, vN${o.pixel ? '' : ', vBk'};`, P4 = `${at} vec4 vCol, vBake; varying float vOn;`, ground = 'vBk = fxBack(normalize(mat3(uS) * -vV));', main = `void main() {${o.pixel ? ' ' + ground : ''}`;
  const mesh = `
#ifdef FX_PACK
attribute vec2 aN; attribute vec4 aCol, aBake; uniform vec3 uBox0, uBox1;
#else
#ifdef FX_VCOL
attribute vec3 color;
#endif
#ifdef FX_VMAT
attribute vec4 aMat;
#endif
#endif
#ifdef FX_COPY
attribute vec4 iPos, iQuat, iTint;
#endif
#ifdef FX_UV
attribute vec2 aUv;
varying vec2 vUv;
#endif
#ifdef FX_GRAIN
varying vec3 vL; flat varying vec3 vGA, vGB; flat varying vec2 vGx; uniform vec4 uGrainK;
#endif
${P3} ${P4}
uniform vec3 uCol; uniform vec2 uRM;
FX_HEAD
${cuts ? cuts.NEAR : ''}void main() {
#ifdef FX_PACK
vec3 p = uBox0 + position * uBox1, n = fxOct(aN); vCol = vec4(aCol.rgb * aCol.rgb * uCol, aCol.a); vBake = vec4(aBake.xy, 1.0 - aBake.z, uRM.y);
#else
vec3 p = position, n = normal; vCol = vec4(uCol, uRM.x); vBake = vec4(1.0, 1.0, 0.0, uRM.y);
#ifdef FX_VCOL
vCol.rgb *= color;
#endif
#ifdef FX_VMAT
vCol.a = aMat.x; vBake = vec4(aMat.z, aMat.w, 0.0, aMat.y);
#endif
#endif
float on = 1.0; vec4 tint = vec4(1.0), at = vec4(0.0, 0.0, 0.0, 1.0), q = vec4(0.0, 0.0, 0.0, 1.0);
#ifdef FX_COPY
at = iPos; q = iQuat; tint = vec4(iTint.rgb * iTint.rgb, iTint.a);
#endif
#ifdef FX_UV
vUv = aUv;
#endif
FX_MOVE
vCol.rgb *= tint.rgb;
#ifdef FX_GRAIN
vL = FX_GPOS * (FX_GSIZE); vec3 an = abs(FX_GNOR); float ax = an.x > an.y ? (an.x > an.z ? 0.0 : 2.0) : (an.y > an.z ? 1.0 : 2.0); vGx = vec2(ax, uGrainK.w);
vec3 g1 = ax < 0.5 ? vec3(0.0, 1.0, 0.0) : ax < 1.5 ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0), g2 = ax < 0.5 ? vec3(0.0, 0.0, 1.0) : ax < 1.5 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0);
#endif
#ifdef FX_COPY
p = at.xyz + fxTurn(q, p * at.w); n = fxTurn(q, n);
#ifdef FX_GRAIN
g1 = fxTurn(q, g1); g2 = fxTurn(q, g2);
#endif
#endif
mat4 W = uSI * modelMatrix;
#ifdef USE_INSTANCING
W = W * instanceMatrix;
#endif
mat3 A = mat3(W); vec3 s2 = vec3(dot(A[0], A[0]), dot(A[1], A[1]), dot(A[2], A[2]));
vP = (W * vec4(p, 1.0)).xyz; vN = normalize(A * (n / max(s2, vec3(1e-12))));
#ifdef FX_GRAIN
vGA = normalize(A * g1) * -uGrainK.y; vGB = normalize(A * g2) * -uGrainK.y;
#endif
vec3 eye = fxEye(); vV = eye - vP; float d = length(vV);
${o.pixel ? '' : ground + ' '}vOn = uA * mix(1.0, fxFog(d), uFogK.z);
${cuts ? cuts.SEAT : ''}FX_LAST
gl_Position = on > 0.5 ? fxClip(vP) : vec4(2.0, 2.0, 2.0, 1.0);
}
`;
  const body = `
${P3} ${P4}
uniform vec3 uEmi; uniform vec4 uMore;
${cuts ? cuts.HEAD : ''}#ifdef FX_UV
varying vec2 vUv;
#endif
#ifdef FX_MAP
uniform sampler2D uMap;
#endif
#ifdef FX_GRAIN
varying vec3 vL; flat varying vec3 vGA, vGB; flat varying vec2 vGx; uniform vec4 uGrainK, uGrainC; uniform highp sampler2DArray uGrain;
#endif
${o.pixel ? 'vec3 vBk;\n' : ''}FX_HEAD
${main}
vec3 V = normalize(vV); Mat m;
m.col = vCol.rgb; m.rough = vCol.a; m.open = vBake.x; m.sun = vBake.y; m.thin = vBake.z * uMore.y; m.metal = vBake.w; m.coat = uMore.x; m.wrap = uMore.z; m.emi = uEmi;
#ifdef FX_GRAIN
vec4 g = texture(uGrain, vec3((vGx.x < 0.5 ? vL.yz : vGx.x < 1.5 ? vL.zx : vL.xy) * uGrainK.x, vGx.y));
m.n = normalize(vN + vGA * (g.x - 0.5) + vGB * (g.y - 0.5)); m.col *= 1.0 + uGrainC.x * (g.z - 0.5); m.rough += uGrainC.y * (g.w - 0.5);
#else
m.n = normalize(vN);
#endif
#ifdef FX_BOTH
if (!gl_FrontFacing) m.n = -m.n;
#endif
#ifdef FX_MAP
{ vec3 t = texture2D(uMap, vUv).rgb; m.col *= t * t; }
#endif
FX_BODY
${cuts ? cuts.CUTS : ''}`;
  const solid = `${body}m.rough = clamp(m.rough, 0.04, 1.0);
vec3 c = fxLight(m, V);${cuts ? ` float cov = ${cuts.share.slice(3)};\n${cuts.OUT}` : `\n${out.solid || 'gl_FragColor = uAR > 0.5 ? vec4(fxFin(c) * vOn, vOn) : vec4(fxFin(mix(vBk, c, vOn)), 1.0);'}\n`}}
`;
  // clear shells: a mirror at the edge, a tint, and nothing in the middle. uMore: x the tint's cover face on, y at the edge, z the mirror's share
  const glass = body + FXK.shell(undefined, cuts && cuts.share);
  // the floor: lit in a pool, dark where something stands on it, and lost in the backdrop further out. aSh: open, sun, the pool's share (k: a floor's own body may take from it)
  const floor = `
${P3}${o.pixel ? ' vec3 vBk;' : ''} ${P4} uniform vec3 uEmi; uniform vec4 uMore;
FX_HEAD
${main}
vec3 V = normalize(vV); float e = 1.0 - clamp(V.y, 0.0, 1.0), k = vBake.z; vec3 R = vec3(-V.x, V.y, -V.z);
vec3 c = vCol.rgb * (uKeyC * (max(uKey.y, 0.0) * vBake.y * uGain.x) + vec3(dot(uShR, vec4(0.0, 1.0, 0.0, 1.0)), dot(uShG, vec4(0.0, 1.0, 0.0, 1.0)), dot(uShB, vec4(0.0, 1.0, 0.0, 1.0))) * (vBake.x * uGain.y));
c += textureLod(uEnv, R, vCol.a * 5.0).rgb * ((0.04 + 0.5 * e * e * e * e * e) * vBake.x * uMore.x);
FX_BODY
c *= uGain.w;
gl_FragColor = uAR > 0.5 ? vec4(0.0, 0.0, 0.0, 0.55 * (1.0 - vBake.x) * k * vOn) : vec4(fxFin(mix(vBk, c + vBk * (1.0 - k), k * vOn)), 1.0);
}
`;
  const text = { shared, vshared, light, mesh, solid, glass, floor };
  const makers = fxMakers({ u, text, cuts, ask: o.ask, bead: out.bead, core: o.core, order: o.order, focus: o.focus,
    ready() { if (!u.uEnv.value) while (!prep(Infinity)) { /* (the load asks FX.prep first; a page that does not gets it here, at once) */ } },
    set: (s, f) => Object.assign(o.behind ? { uBehind: { get value() { return o.behind(s, f); }, set value(v) {} } } : {}, o.set && o.set(s, f)) });

  // =========================================================== the backdrop, the frame ==
  // a mood: { top, low, pool: '#rrggbb' as they show on a screen (pool: the brightest, behind the subject), size (how wide the pool, 1),
  // up (how far over the subject's middle it lies, 0.1), and what o.mood reads }
  const MOOD0 = { top: '#0e121b', low: '#090a0f', pool: '#2b3448', size: .8, up: .1 };
  const moods = new Map();
  function moodOf(m) {
    if (moods.has(m)) return moods.get(m);
    const q = Object.assign({}, MOOD0, m), top = back(q.top), low = back(q.low), pk = back(q.pool), r = [...top, ...low, ...pk.map((v, i) => Math.max(0, v - .5 * (top[i] + low[i]))), 7 / (q.size * q.size), q.up, ...(o.mood ? o.mood(q) : [])];
    moods.set(m, r); return r;
  }
  const BASE = moodOf(MOOD0), N = BASE.length, W = new Float64Array(N), _d = new THREE.Vector3();
  // sets: the sets on show, each with its mood and uA. Weighted by how far each is faded in; a little of the plain dark where nothing is
  // (uOther: how much of another set is on show with this one; uAlone: 1 while a set has the picture to itself, 0 as it comes or goes before another)
  const seen = s => (s.group.visible ? (cuts ? s.uA.value * cuts.of(s) : s.uA.value) : 0);
  function mix(sets, by) {
    let sum = 0, a1 = 0, a2 = 0, first = null, next = null; W.fill(0);
    for (const k in sets) { const s = sets[k], a = seen(s); if (a > a1) { a2 = a1; next = first; a1 = a; first = s; } else if (a > a2) { a2 = a; next = s; } }
    u.uJoin.value = next && next.scene && next.scene === first.scene ? 0 : Math.min(1, a2 / .3);   // (1 while two sets hand over: the lens then draws no shade between the one's things and the other's, unless both show one place: `scene`)
    for (const k in sets) { const s = sets[k], f = s.fx; if (!f || !s.group.visible) continue; const o = s === first ? a2 : a1, x = Math.max(0, 1 - o / .5) * Math.min(1, Math.max(0, (s.uA.value - .35) / .6)); f.uOther.value = o; f.uAlone.value = x * x * (3 - 2 * x); }
    for (const k in sets) { const s = sets[k], a = seen(s); if (a <= .003) continue; const r = s.mood ? moodOf(s.mood) : BASE; sum += a; for (let i = 0; i < N; i++) W[i] += a * r[i]; }
    if (sum < .05) { const k = .05 - sum; sum = .05; for (let i = 0; i < N; i++) W[i] += k * BASE[i]; }
    for (let i = 0; i < N; i++) W[i] /= sum;
    if (o.tone) o.tone(W, sets, a1, a2, first, sum, by);
    u.uTop.value.set(W[0], W[1], W[2]); u.uLow.value.set(W[3], W[4], W[5]); u.uPool.value.set(W[6], W[7], W[8]); u.uPoolD.value.w = W[9];
  }
  // q: { t, ar, hs, linear, eye, at }: the time, whether the room is behind, whether a headset shows it (with cuts), whether the lens finishes the picture, where you (or your seat)
  // and the subject are, world
  function frame(q) {
    u.uT.value = q.t || 0; u.uAR.value = q.ar ? 1 : 0; if (cuts) u.uHs.value = q.hs ? 1 : 0; u.uFin.value = q.linear ? 0 : 1; u.uNear.value = 1 / (q.back || 1);   // (back: how much further off than the view was made for we stand, on a phone held upright: the haze steps back with us)
    if (q.eye) u.uSeat.value.copy(q.eye);
    if (q.eye && q.at) { _d.subVectors(q.at, q.eye); const l = _d.length() || 1; _d.y += W[10] * l; _d.normalize(); const p = u.uPoolD.value; p.set(_d.x, _d.y, _d.z, p.w); }
  }
  let stageMesh = null;
  const stage = scene => (stageMesh = FXK.stage(scene, u, shared)), hide = x => { if (stageMesh) stageMesh.visible = !x; };   // (hide: a place of a set's stands before it)
  let job = null, step = 0;
  // (a call works about so many ms; true when both pictures are made)
  function prep(ms = 8) {
    if (u.uGrain.value) return true;
    if (o.prep) return o.prep(u, ms);
    const t0 = performance.now();
    while (performance.now() - t0 < ms) {
      job = job || (step ? grain() : picture(room)); const r = job.next(); if (!r.done) continue;
      job = null; if (step) { u.uGrain.value = grainMap(r.value); return true; } u.uEnv.value = studioMap(r.value); step = 1;
    }
    return false;
  }
  const FX = Object.assign({ u, KEY, lin, back, curve, uncurve, hex, code: text }, makers, { mix, frame, stage, hide, prep, moodOf, demo: (GL, q) => FXK.demo(FX, GL, q, o.each) }, cuts && { cap: k => cuts.cap(u, shared, k) });
  return FX;
}
//#part wayPath
// ---- the way of the view through one world, true to scale (tools/engine/SPEC.md, "The film layer": The way of the view) ----
// TRIP = wayPath(keys, o): the pose of the view as a pure function of one number (a param, trip_at: story seconds along the way), so a shot of any depth has no cut and a jump
// gives the picture playing gives. One world in metres: every scale of it lies where it really would, and is a level that melts in as the view comes down to it.
//   keys: [[story second, what is looked at (metres, [x, y, z]), metres a view unit, the turn (a quaternion [x, y, z, w])], ...]: what the script writes, sets/way.js's WAY(...)
//   o: { soft: how many seconds the way is evened out over (1), steps: with how many poses to either side (32; with fewer its speed changes in steps, which a headset shows), far: how many view units more than its near a level is still seen (0),
//        jump: { at, by }: from story second at on, everything stands by further (a place far off becomes another in one frame), not: (level, pose) => true where a level is not there }
//   TRIP.pose(at)          { f: what is looked at (float64), h: the same without the jump, lw: log10 of a view unit in metres, w: that, q: the turn }; one object, kept (TRIP.last)
//   TRIP.level(set, L)     (also gives the set what every level's would write alike, unless it writes its own: params, anchors, labels, controls, explore, the view default, update) a level: { unit: metres a unit of its own, at: its origin (metres), q: its turn, lw: [a, b, c, d]: it comes in as a view unit falls from 10^a to 10^b and goes from
//                          10^c to 10^d, near: how close the focus must be (metres), when: [[from, to, comes in over, goes over], ...] (story seconds), first: { at, to }: it stands elsewhere until then,
//                          away, both: beyond the jump always, or on both sides, late: how much later it is drawn }. Gives { g: the group to hang things in, in the level's own units; put(S): lays it for this
//                          moment, true where it shows; k: view units a unit of its own now; w, lw; win(a, b, c, d): a part's own share; eye(out), focus(out): in its units; late(n, parts) }
//   TRIP.drive(S)          says which sets are on, <set>_a, by SETS.<name>.world (their level's options, said beside the set: it works before the sets are made). The frame calls it for a story
//                          whose way is called TRIP and which has no frameSets of its own
//   TRIP.names(L, list)    the names a set shows, [[lbl.<key> or a function, where, from, to], ...]: { anchors, labels }
//   TRIP.own               explore mode's own place to stand: { u: 1 while it holds, n: counted on at each change, f, lw, q }; TRIP.wide: the names show so much longer (below 0: not at all);
//   TRIP.room              explore mode's room for a thing on a page (on, k, x, y, ry, hide: the ruler reads the last three); TRIP.ladder: the ruler's ladder's left edge, CSS px, TRIP.ladderOn: how much of it shows
// Between two keys the width runs evenly on a log scale and what is looked at follows it, so a place one falls towards stands still in the picture; all of it is evened out over a second or so.
const wayPath = Object.assign(function (keys, o = {}) {
  const sm = x => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x)), add = (a, b) => a.map((v, i) => v + b[i]), rampIn = (a, b, x) => (a === b ? 1 : sm((a - x) / (a - b))), rampOut = (c, d, x) => (c === d ? 1 : sm((x - d) / (c - d)));
  // (a place the script names and this file does not give is undefined here: said at once, not as a missing length somewhere below)
  keys.forEach((k, i) => { const no = !(k[1] && k[1].length > 2) ? 'what is looked at, a place in metres [x, y, z]' : !(k[2] > 0) ? 'the metres a view unit' : !(k[3] && k[3].length > 3) ? 'the turn, [x, y, z, w]' : ''; if (no) throw Error('the way of the view: its place ' + (i + 1) + ', at ' + k[0] + ' s, lacks ' + no + '. Give WAY({ ... }) every name the script\'s way uses (src/sets/world.js; src/sets/way.js says which)'); });
  const SOFT = o.soft || 1, M = o.steps || 32, JUMP = o.jump ? o.jump.by : [0, 0, 0], FROM = o.jump ? o.jump.at : Infinity, ALL = [9, 9, -12, -12];
  const N = keys.length, KEYS = keys.map(k => ({ t: k[0], f: k[0] >= FROM ? add(k[1], JUMP) : k[1], lw: Math.log10(k[2]), q: k[3] })), END = KEYS[N - 1].t;
  for (let i = 1; i < N; i++) { const a = KEYS[i - 1].q, b = KEYS[i].q; if (a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] < 0) KEYS[i].q = b.map(v => -v); }
  // between two places as the view goes between them: how much of the way from b back to a is left, u of the time on, d: log10 of how much wider the view is at b
  // (exact for a fall towards a fixed point, even where the width hardly changes)
  const left = (u, d) => { if (Math.abs(d) < 1e-3) return 1 - u; const e = Math.pow(10, d); return d < 0 ? (Math.pow(10, d * u) - e) / (1 - e) : 1 - (Math.pow(10, -d * (1 - u)) - 1 / e) / (1 - 1 / e); };
  const raw = { f: new Float64Array(3), lw: 0, q: new Float64Array(4) };
  function rawAt(t) {
    t = t < 0 ? 0 : t > END ? END : t; let i = 0, j = N - 1; while (j - i > 1) { const m = (i + j) >> 1; if (KEYS[m].t <= t) i = m; else j = m; }
    const a = KEYS[i], b = KEYS[j], u = (t - a.t) / (b.t - a.t), lw = a.lw + (b.lw - a.lw) * u, g = left(u, b.lw - a.lw); raw.lw = lw;
    for (let c = 0; c < 3; c++) raw.f[c] = b.f[c] + (a.f[c] - b.f[c]) * g;
    for (let c = 0; c < 4; c++) raw.q[c] = a.q[c] + (b.q[c] - a.q[c]) * u;
    const l = Math.hypot(raw.q[0], raw.q[1], raw.q[2], raw.q[3]); for (let c = 0; c < 4; c++) raw.q[c] /= l;
    return raw;
  }
  const P = { at: NaN, f: new Float64Array(3), h: new Float64Array(3), lw: 0, w: 1, q: new Float64Array(4) }, own = { u: 0, n: 0, f: [0, 0, 0], lw: 0, q: [0, 0, 0, 1] }; let ownN = 0;
  function pose(t) {
    if (P.at === t && ownN === own.n) return P;
    P.at = t; ownN = own.n; const J = t >= FROM;
    if (own.u > 0) { P.lw = own.lw; P.w = Math.pow(10, P.lw); for (let c = 0; c < 3; c++) { P.h[c] = own.f[c]; P.f[c] = own.f[c] + (J ? JUMP[c] : 0); } for (let c = 0; c < 4; c++) P.q[c] = own.q[c]; return P; }
    let s = 0, lw = 0, sw = 0; P.f.fill(0); P.q.fill(0);
    for (let i = -M; i <= M; i++) {
      const x = i / M * 2.4, k = Math.exp(-x * x / 2); rawAt(t + x * SOFT); s += k; lw += k * raw.lw;
      const v = k * Math.pow(10, -raw.lw); sw += v; for (let c = 0; c < 3; c++) P.f[c] += v * raw.f[c]; for (let c = 0; c < 4; c++) P.q[c] += k * raw.q[c];
    }
    P.lw = lw / s; P.w = Math.pow(10, P.lw); for (let c = 0; c < 3; c++) { P.f[c] /= sw; P.h[c] = P.f[c] - (J ? JUMP[c] : 0); }
    const l = Math.hypot(P.q[0], P.q[1], P.q[2], P.q[3]); for (let c = 0; c < 4; c++) P.q[c] /= l;
    return P;
  }
  const { turn, back } = wayPath;
  const placeOf = (L, p) => (L.first && p.at < L.first.to ? L.first.at : o.jump && (L.both || (!L.away && p.at >= FROM)) ? L.at2 || (L.at2 = add(L.at, JUMP)) : L.at || (L.at = [0, 0, 0]));
  // how much of a level is there: its widths, and, where it is said, how near the focus must be, and when
  function share(L, p) {
    if (o.not && o.not(L, p)) return 0;
    const lw = L.lw || ALL; let s = Math.min(rampIn(lw[0], lw[1], p.lw), rampOut(lw[2], lw[3], p.lw));
    if (s && L.near) { const A = placeOf(L, p), r = Math.hypot(p.f[0] - A[0], p.f[1] - A[1], p.f[2] - A[2]); if (r > L.near + (L.far || o.far || 0) * p.w) s = 0; }
    if (s && L.when) { let m = 0; for (let i = 0; i < L.when.length; i++) { const [x, y, a, b] = L.when[i]; if (p.at >= x && p.at <= y) m = Math.max(m, Math.min(a ? sm((p.at - x) / a) : 1, b ? sm((y - p.at) / b) : 1)); } s *= m; }
    return s;
  }
  function level(set, l) {
    const g = new THREE.Group(), v = new Float64Array(3), d = new Float64Array(3), e = new Float64Array(3), Q = l.q ? new THREE.Quaternion(l.q[0], l.q[1], l.q[2], l.q[3]) : null; set.group.add(g);
    // (what a set of the kit must have: the story's own Object.assign(set, { ... }) comes after and wins)
    for (const [k, v] of Object.entries({ params: {}, anchors: { origin: [0, 0, 0] }, labels: [], controls: [], cam: { default: [0, 0, 3.6, 0, 0, 0] }, explore: () => ({}), update(S) { L.put(S); } })) if (set[k] === undefined) set[k] = v;
    if (!l.at) l.at = [0, 0, 0]; if (!l.unit) l.unit = 1;
    const L = { g, o: l, set, k: 1, w: 1, lw: 0, share: 0, on: false, first: false, put(S) {
      const p = pose(S.trip_at || 0); L.w = p.w; L.lw = p.lw; L.k = l.unit / p.w; L.share = share(l, p); L.on = L.share > 0; g.visible = L.on; if (!L.on) return false;
      if (set.fx) { set.fx.uMelt.value = L.share; if (set.fx.uZoom) set.fx.uZoom.value = Math.log2(p.w / l.unit); } else if (set.setAlpha) set.setAlpha(L.share);   // (of the kit's materials, K.fade: faded)
      // (thousands of kilometres from the origin a number is good to a nanometre only: what stands at the focus stands there exactly)
      { const A = placeOf(l, p); L.first = !!l.first && A === l.first.at; for (let c = 0; c < 3; c++) { const x = A[c] - p.f[c]; d[c] = Math.abs(x) < 1e-8 && Math.abs(A[c]) > 1e4 ? 0 : x / p.w; } }
      if (l.late) L.late(l.late); turn(p.q, d, v); g.position.set(v[0], v[1], v[2]); g.scale.setScalar(L.k); g.quaternion.set(p.q[0], p.q[1], p.q[2], p.q[3]); if (Q) g.quaternion.multiply(Q); return true;
    },
    // where the seat is, and where the focus is, in the level's own units (an array of three, the caller's)
    eye(out) { const p = P; e[0] = 0; e[1] = 0; e[2] = 3.6; back(p.q, e, out); const A = placeOf(l, p); for (let c = 0; c < 3; c++) out[c] = (out[c] * p.w + p.f[c] - A[c]) / l.unit; return out; },
    focus(out) { const A = placeOf(l, P); for (let c = 0; c < 3; c++) out[c] = (P.f[c] - A[c]) / l.unit; return out; },
    // what of it is drawn later than it says, by n (parts: their names; all of it without): what hides the rest goes first, or a headset paints the rest for nothing
    late(n, parts) { for (const m of g.children) if (!parts || parts.includes(m.name)) { const was = m.userData.late || 0; if (was !== n) { m.renderOrder += n - was; m.userData.late = n; } } },
    // a part's own share: it comes in as a view unit falls from 10^a to 10^b, goes from 10^c to 10^d (write it into the part's { value }: FX, part)
    win: (a, b, c = -99, f = -99) => Math.min(rampIn(a, b, L.lw), c === f ? (L.lw > c ? 1 : 0) : rampOut(c, f, L.lw)) };
    set.level = L; return L;
  }
  // the names a set shows: [[its words' key (lbl.<key> in text.json, and lbl.<key>.is, what it is) or a function that gives them, where (the level's own units; or a function), from, to (story seconds)], ...]
  function names(L, list) {
    const anchors = { origin: [0, 0, 0] }, v = new THREE.Vector3(), has = k => Object.prototype.hasOwnProperty.call(TEXT.strings, k), labels = list.map(([k, at, a, b], i) => { const id = 'n' + i, q = [0, 0, 0]; anchors[id] = () => { const p = typeof at === 'function' ? at() : at; v.set(p[0], p[1], p[2]).multiplyScalar(L.g.scale.x).applyQuaternion(L.g.quaternion).add(L.g.position); q[0] = v.x; q[1] = v.y; q[2] = v.z; return q; };
      return { text: typeof k === 'function' ? k : () => (has('lbl.' + k + '.is') ? [T('lbl.' + k), T('lbl.' + k + '.is')] : [T('lbl.' + k)]), at: id, alpha: S => { const t = S.trip_at || 0, e = W.wide; return L.on && e >= 0 ? sm((t - a + e) / .6) * (1 - sm((t - b - e + .6) / .6)) : 0; } }; });
    return { anchors, labels };
  }
  function drive(S) { const p = pose(S.trip_at || 0); S.trip_a = 1; for (const k in SETS) { const l = SETS[k].world; if (l) S[k + '_a'] = share(l, p) > 0 ? 1 : 0; } }
  const W = { KEYS, END, last: P, own, wide: 0, room: { on: 0, k: 1, x: 0, y: 0, ry: 0, hide: 0, set: false }, ladder: 0, ladderOn: 0, pose, rawAt, left, names, level, drive, share, turn, back };
  return W;
}, (() => {
  // a vector turned by a quaternion, and back by it; and the turn of a view that looks at the ground: down by pitch, to the right by yaw (degrees; 0, 0: level)
  const turn = (q, v, o) => { const [x, y, z, w] = q, tx = 2 * (y * v[2] - z * v[1]), ty = 2 * (z * v[0] - x * v[2]), tz = 2 * (x * v[1] - y * v[0]); o[0] = v[0] + w * tx + y * tz - z * ty; o[1] = v[1] + w * ty + z * tx - x * tz; o[2] = v[2] + w * tz + x * ty - y * tx; return o; };
  const c = new Float64Array(4), back = (q, v, o) => { c[0] = -q[0]; c[1] = -q[1]; c[2] = -q[2]; c[3] = q[3]; return turn(c, v, o); };
  const ground = (pitch, yaw = 0) => { const D = Math.PI / 180, a = pitch * D / 2, b = yaw * D / 2, x = Math.sin(a), k = Math.cos(a), y = Math.sin(b), d = Math.cos(b); return [x * d, k * y, x * y, k * d]; };
  return { turn, back, ground };
})());
//#part wayRuler
// ---- the way's instrument (SETS.trip): a ruler that is true at what you look at, a ladder of powers of ten with a few things at their true sizes on it, and how fast time runs here ----
// All one fine drawing at the edge of the view: on a page over the window's foot and at its right, in a headset one block beside the scene that turns to face you. (All the way in 3's,
// packages/dive3/src/sets/scale.js, which says why everything in it is as it is; its letters are painted while the story loads.)
//   SETS.trip = wayRuler(TRIP, o).set;   the whole set, its prep and fit with it. With pictures of the story's own to make on the way: const RULER = wayRuler(TRIP, o);
//   SETS.trip = K => { return RULER.set(K); };   SETS.trip.prep = ms => RULER.prep(ms) && FX.prep(ms);   SETS.trip.fit = RULER.fit;
//   o: { marks: [[key, metres], ...] the things on the ladder, the largest first, six to eleven of them (their names: text.json, mark.<key>); tempo: TEMPO (sets/way.js; its words: pace.<word>);
//        top: 7, bot: -9 the powers of ten the ladder goes from and to (10,000 km to a nanometre; 7 is the most); low: [94, 186] on a wide page its place over the window's foot, CSS px, and in
//        focus mode while the story runs (over the subtitles); hide: [[from, to], ...] story seconds in which nothing has a length and neither shows; flat: [[from, to], ...] no ladder on a page }
//   RULER.lay              the layout of this frame, in the set's own plane (lx, top: the ladder's spine and top; per: a decade; cell: a line; bot, nTop: SCALE's)
//   RULER.marks, .names    the things: [{ key, name, L: log10 of its metres, size: in words }]; [height, strength, brightness] of each name now (both null until the words are read)
//   RULER.ladY(L)          a power of ten's height;  RULER.round(m)   a length in words, "0.92 m";  RULER.ss(x, a, b)   a smooth step
function wayRuler(TRIP, o) {
  const SCALE = {
    win: 0.6, y: -0.76, low: o.low || [94, 186], nTop: o.top === undefined ? 7 : o.top, nBot: o.bot === undefined ? -9 : o.bot, top: 0.82,   // (win: the ruler's half length on a page; y: how far under the focus; low: on a wide page, its place over the window's foot, CSS px: just over the timeline, out of the middle; in focus mode, while the story runs, over the subtitles)
    // a headset: the block's middle (view units from the focus: 27 degrees to the right of you, 1.03 m off as the story's panel is, 9 degrees under
    // your eyes: the longest name ends 38 degrees out, inside the picture of the left eye too, which ends at 40 while you look ahead; further out its end was seen by one eye alone),
    // then in its own plane the ruler's half length and height, the spine, the ladder's top and foot, a letter's cell and the ruler's
    xr: { at: [1.296, 1.525, 0.827], win: 0.448, ry: -0.784, lx: -0.176, top: 0.76, bot: -0.336, cell: 0.092, value: 0.112 },
    cell: 26, value: 30, tall: 15,   // (a page's: a line's cell, the ruler's, CSS px, a phone's 19 and 25; how many cells high its ladder is, standing on the ruler's line as the headset's does: as tall as the window it was a thin pole with nothing on it; the letters' size, a name's, is 0.7 of it, a number's 0.86 and a size's 0.8 of that)
    line: [1.6, 2.6], fine: [5, 14],  // (px: a line's least width on a page, in an eye; the least distance of two divisions, and where the finest are in full)
    shade: { page: 0.7, vr: 0.7, ar: 0.85 },   // (how dark the soft shade round lines and letters is, beyond their dark edge)
    grow: [0.1, 0.3],          // (px: how much bolder than drawn the letters are on a page, in an eye: light letters on a dark edge look thin)
    eye: [0.83, 2.92],         // (an eye's picture: 1 / tan of half its height, and the block's distance in units: only for which divisions show)
    lay: { len: 1.2, rx: -0.6, ry: -0.76, lx: 1.05, top: 0.215, per: 0.061, phone: 0, cell: 0.065, value: 0.075, u: 0.0025, side: 1 },
  };
  let SCALE_MARKS = null, SCALE_NAMES = null, TEMPI = null, RULER = null;   // (made as the load asks for them: the words are not read yet when this file runs)
  const scaleMarks = () => o.marks.map(([k, m]) => ({ key: k, name: T('mark.' + k), L: Math.log10(m), size: scaleRound(m) }));
  function scaleRound(m) {
    const u = [[1e3, 'km'], [1, 'm'], [1e-2, 'cm'], [1e-3, 'mm'], [1e-6, '\u00b5m'], [1e-9, 'nm'], [0, 'pm']].find(x => m >= x[0] * .999), v = m / (u[0] || 1e-12); return num(+v.toPrecision(v >= 1000 ? 3 : 2) >= 100 ? Math.round(+v.toPrecision(v >= 1000 ? 3 : 2)) : 0) === '0' ? +v.toPrecision(2) + ' ' + u[1] : num(+v.toPrecision(v >= 1000 ? 3 : 2)) + ' ' + u[1];
  }
  const scaleLadY = L => SCALE.lay.top - (SCALE.nTop - L) * SCALE.lay.per;
  const scaleSs = (x, a, b) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
  // The names at Z (log10 of the view's width in metres): SCALE_NAMES[i] = [height, strength, brightness]. The one whose size is nearest shows, and paler the next smaller one; half way between two the first goes out,
  // then the second slides from where it waited to its own place. By Z alone, so a jump, a fall and a rise give the same
  const SCALE_WAIT = .82, SCALE_GAP = 2, scaleLit = (Z, i) => 1 - scaleSs(Math.abs(Z - SCALE_MARKS[i].L), .3, .7);
  function scaleNames(Z) {
    const M = SCALE_MARKS, G = SCALE.lay, gap = SCALE_GAP * G.cell; for (let i = 0; i < M.length; i++) { const n = SCALE_NAMES[i]; n[0] = scaleLadY(M[i].L); n[1] = n[2] = 0; }
    const turn = i => (M[i - 1].L + M[i].L) / 2, half = i => Math.min(.12, (M[i - 1].L - M[i].L) * .3);   // (where the names change over from i - 1 to i)
    let c = 0; while (c + 1 < M.length && Z < turn(c + 1) + half(c + 1)) c++;
    const u = c ? Math.max(0, Math.min(1, (turn(c) + half(c) - Z) / (2 * half(c)))) : 1, me = SCALE_NAMES[c], y = me[0]; me[1] = 1; me[2] = scaleLit(Z, c);
    if (c && u < 1) {
      const o = SCALE_NAMES[c - 1], y0 = o[0], on = scaleSs(u, .35, .9), far = Math.abs(y - y0) >= gap ? y : y0 - gap;
      o[1] = 1 - scaleSs(u, 0, .45); o[2] = scaleLit(Z, c - 1); me[0] = y + (far - y) * (1 - scaleSs(u, .45, .85)); me[1] = SCALE_WAIT + (1 - SCALE_WAIT) * on; me[2] *= on;
    }
    if (c + 1 < M.length) { const n = SCALE_NAMES[c + 1]; if (Math.abs(n[0] - y) < gap) n[0] = y - gap; n[1] = SCALE_WAIT * (c ? scaleSs(u, .75, 1) : 1); }
  }
  // how fast time runs: [story second from which it holds, its words' key ('': none)], by the script (sets/way.js, TEMPO)
  const TEMPO = o.tempo || [[0, '']], HIDE = o.hide || [], FLAT = o.flat || [];
  const scaleTempi = () => [...new Set(TEMPO.map(p => p[1]).filter(Boolean))].map(k => ({ key: k, text: T('pace.' + k) }));
  // how much of it shows: no ruler where nothing has a length; on a page the ladder stands in the picture, so it comes as the scale changes and goes
  // once it stands still
  const scaleOn = (t, v, xr) => {
    const out = ([a, b]) => Math.min(scaleSs(t, a, a + 1.2), 1 - scaleSs(t, b - 1.2, b)), none = L => { let m = 0; for (const w of L) m = Math.max(m, out(w)); return 1 - m; }, d = none(HIDE), at = s => TRIP.rawAt(t + s).lw, a = at(-1.6), b = at(-.4), c = at(.9);
    return v.set(d, xr ? d : d * scaleSs(Math.abs(b - a) + Math.abs(c - b), .1, .4) * none(FLAT));
  };
  function clockAt(t, v) {
    let i = 0; while (i + 1 < TEMPO.length && TEMPO[i + 1][0] <= t) i++;
    const ix = k => TEMPI.findIndex(p => p.key === k), u = scaleSs(t - TEMPO[i][0], 0, .8), a = i ? TEMPO[i - 1][1] : '', b = TEMPO[i][1];
    return a === b ? v.set(ix(b), b ? 1 : 0, -1, 0) : v.set(a ? ix(a) : -1, a ? 1 - Math.min(1, 2 * u) : 0, b ? ix(b) : -1, b ? Math.max(0, 2 * u - 1) : 0);
  }

  function makeRuler() {
    SCALE_MARKS = scaleMarks(); SCALE_NAMES = SCALE_MARKS.map(() => new Float64Array(3)); TEMPI = scaleTempi();
    const VALUES = [...[7, 6, 5, 4, 3].map(n => num(Math.pow(10, n - 3)) + ' km'), '100 m', '10 m', '1 m', '10 cm', '1 cm', '1 mm', '100 \u00b5m', '10 \u00b5m', '1 \u00b5m', '100 nm', '10 nm', '1 nm', '0.1 nm'].slice(7 - SCALE.nTop);
    const NT = SCALE.nTop, ND = SCALE.nTop - SCALE.nBot + 2, NP = SCALE.nTop - SCALE.nBot + 1, MK = SCALE_MARKS, NM = MK.length, NG = 121;
    // ---- the parts, each a quad: aK (kind, a, b, under: 1 its dark edge and shade), aC (the corner, -1 to 1), aW (a text's width and height, in its letters' size), uv
    //   0 a division: a = its number;  1 the ruler's edge;  2 the bar to 10^a m;  3 the ladder's spine: a = 0 fallen, 1 to come;
    //   4 its tick at 10^a m;  5 a landmark's tick: a = its log10, b = its number;  6 the bead;  7 a name's hairline: b;
    //   8 the bar's value: a;  9 a tick's value: a;  10 a landmark's name: b;  11 its size: b
    const P = [];
    for (const under of [1, 0]) {
      const p = (k, a, b) => P.push({ k, a: a || 0, b: b || 0, under });
      p(1); for (let i = 0; i < NG; i++) p(0, i); for (let i = 0; i < ND; i++) p(2, NT - i);
      p(3, 0); p(3, 1); for (let i = 0; i < NP; i++) p(4, NT - i);
      MK.forEach((m, i) => p(7, m.L, i)); MK.forEach((m, i) => p(5, m.L, i)); p(6);
    }
    // ---- the texts, one picture: the round values, each name and each name's size, as distances to their outline (0.5 on it, more inside, RIM px of the
    // picture to either end). They are measured, placed and painted by set.words, a generator the load runs (else the first update does), so not before the
    // app's letters have come: one after the other on a small canvas and each read back at once. A browser keeps what is drawn on a canvas and paints it when
    // the turn is over: all of them in one go held a Quest 3's page up for 31 to 48 ms, in front of the loading card. Being
    // read, a canvas that is kept in the page's own memory (willReadFrequently) paints there and then, inside the turn
    const TW = 1024, TH = 1024, EM = 36, RIM = 13, UP = 30, DOWN = 9, HIGH = UP + DOWN + 2 * RIM, doc = typeof document !== 'undefined' && document.createElement ? document : null;
    const font = w => `${w} ${EM}px B612, system-ui, sans-serif`;
    let WIDE = 5.5, now = false;   // (WIDE: the longest name's width, cells; now: no waiting for the letters, the first picture is due)
    const pix = doc ? new Uint8Array(TW * TH) : new Uint8Array([0]), tex = new THREE.DataTexture(pix, doc ? TW : 1, doc ? TH : 1, THREE.RedFormat);
    tex.minFilter = tex.magFilter = THREE.LinearFilter; tex.generateMipmaps = false; tex.needsUpdate = !doc;
    const text = (k, a, b, str, w) => { for (const under of [1, 0]) P.push({ k, a, b, under, str, w }); };
    VALUES.forEach((t, i) => { const n = NT - i; text(8, n, 0, t, 700); if (n >= SCALE.nBot && n % 3 === 0) text(9, n, 0, t, 700); });
    MK.forEach((m, i) => { text(10, m.L, i, m.name, 700); text(11, m.L, i, m.size, 400); });
    TEMPI.forEach((p, i) => text(12, 0, i, p.text, 400));   // (how fast time runs)
    P.sort((p, q) => q.under - p.under);   // (every edge and shade first, then every line and letter: none lies on another's)
    const NQ = P.length, aC = new Float32Array(NQ * 12), aK = new Float32Array(NQ * 16), aW = new Float32Array(NQ * 8), uv = new Float32Array(NQ * 8), ix = [];
    P.forEach((q, i) => {
      aC.set([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 12 * i);
      for (let j = 0; j < 4; j++) aK.set([q.k, q.a, q.b, q.under], 16 * i + 4 * j);
      ix.push(4 * i, 4 * i + 1, 4 * i + 2, 4 * i, 4 * i + 2, 4 * i + 3);
    });
    // how far each point of a line of squares lies from the nearest marked one: the lower hull of parabolas (Felzenszwalb and Huttenlocher), squares of px
    const far = 1e12, fF = new Float64Array(TW), fV = new Int32Array(TW), fZ = new Float64Array(TW + 1);
    const hull = (g, o, st, n) => {
      let k = 0; for (let q = 0; q < n; q++) fF[q] = g[o + q * st]; fV[0] = 0; fZ[0] = -Infinity; fZ[1] = Infinity;
      for (let q = 1; q < n; q++) { let s; for (;;) { const v = fV[k]; s = (fF[q] - fF[v] + q * q - v * v) / (2 * (q - v)); if (s > fZ[k]) break; k--; } fV[++k] = q; fZ[k] = s; fZ[k + 1] = Infinity; }
      k = 0; for (let q = 0; q < n; q++) { while (fZ[k + 1] < q) k++; const d = q - fV[k]; g[o + q * st] = d * d + fF[fV[k]]; }
    };
    function* words() {
      if (!doc) return;
      if (doc.fonts && doc.fonts.load) { const L = [font(400), font(700)], t0 = performance.now(); for (const f of L) doc.fonts.load(f).catch(() => {}); while (!now && !L.every(f => doc.fonts.check(f)) && performance.now() - t0 < 3000) yield 'wait'; }
      const cv = doc.createElement('canvas'); cv.width = 512; cv.height = HIGH; const cx = cv.getContext('2d', { willReadFrequently: true }), out = new Float64Array(512 * HIGH), inn = new Float64Array(512 * HIGH), done = new Map(); cx.textBaseline = 'alphabetic';
      let x = 0, y = 0; WIDE = 4;
      for (let i = 0; i < NQ; i++) {
        const q = P[i]; if (!q.str) continue; const key = q.w + q.str; let r = done.get(key);
        if (!r) {
          cx.font = font(q.w); const w = Math.min(512, Math.ceil(cx.measureText(q.str).width) + 2 * RIM); if (w === 512) console.warn('ruler: a name is wider than its canvas: ' + q.str);
          if (x + w > TW) { x = 0; y += HIGH; } r = [x, y, w]; x += w; done.set(key, r); if (y + HIGH > TH) { console.warn('ruler: the letters\' picture is too small'); break; }
          cx.clearRect(0, 0, 512, HIGH); cx.fillStyle = '#fff'; cx.fillText(q.str, RIM, RIM + UP); const d = cx.getImageData(0, 0, w, HIGH).data, N = w * HIGH;
          for (let j = 0; j < N; j++) { const a = d[4 * j + 3] / 255, e = 0.5 - a; out[j] = a <= 0 ? far : a >= 1 ? 0 : e > 0 ? e * e : 0; inn[j] = a >= 1 ? far : a <= 0 ? 0 : e < 0 ? e * e : 0; }
          yield;
          for (const g of [out, inn]) { for (let j = 0; j < w; j++) { hull(g, j, w, HIGH); if (j % 100 === 99) yield; } yield; for (let j = 0; j < HIGH; j++) { hull(g, j * w, 1, w); if (j % 25 === 24) yield; } yield; }
          for (let j = 0; j < N; j++) pix[TW * (TH - 1 - r[1] - (j / w | 0)) + r[0] + j % w] = Math.max(0, Math.min(255, Math.round(255 * (0.5 - (Math.sqrt(out[j]) - Math.sqrt(inn[j])) / (2 * RIM)))));
          yield;
        }
        const a = r[0] / TW, b = 1 - (r[1] + HIGH) / TH, c = (r[0] + r[2]) / TW, e = 1 - r[1] / TH; uv.set([a, b, c, b, c, e, a, e], 8 * i);
        for (let j = 0; j < 4; j++) aW.set([r[2] / EM, HIGH / EM], 8 * i + 2 * j);
        if (q.k === 10) WIDE = Math.max(WIDE, 0.7 * (r[2] - 2 * RIM) / EM);
      }
      tex.needsUpdate = true;
    }
    let job = null, done = false;
    function prep(ms) { if (done) return true; job = job || words(); const end = performance.now() + (ms || 3); let r; do r = job.next(); while (!r.done && r.value !== 'wait' && performance.now() < end); return (done = !!r.done); }
    return { NT, NM, NQ, RIM, DOWN, EM, tex, aC, aK, aW, uv, ix, wide: () => WIDE, prep, all() { now = true; while (!prep(50)) { /* (nobody asked for the letters before) */ } } };
  }
  const ruler = () => RULER || (RULER = makeRuler());

  function make(K) {
    const { THREE } = K, R = ruler(), set = K.newSet('trip'), v3 = c => { const [r, g, b] = K.rgb(c); return { value: new THREE.Color(r, g, b) }; }; let inXR = false; if (!R.prep(1)) R.all();
    // (uR: the ruler's left end, height, length, log10 of the metres it spans; uL: the ladder's spine, top, a decade, the foot's; uG: the finest divisions; uT: a line's cell, the ruler's, the shade, a phone; uN: the names;
    // uSharp: how much bolder the letters are, a line's least width and half its soft edge, px; uClock: which words of time, how strong, twice)
    const U = { uZ: { value: 0 }, uR: { value: new THREE.Vector4() }, uL: { value: new THREE.Vector4() }, uG: { value: new THREE.Vector4() }, uT: { value: new THREE.Vector4() }, uClock: { value: new THREE.Vector4(-1, 0, -1, 0) }, uOn: { value: new THREE.Vector2(1, 1) }, uUp: { value: 0 },
      uN: { value: Array.from({ length: R.NM }, () => new THREE.Vector3()) }, uCol: v3('#e8f1ff'), uLit: v3('#ffd27a'), uGrey: v3('#8fa3bd'), uA: set.uA, uPx: K.U.uPx, uMap: { value: R.tex }, uSharp: { value: new THREE.Vector3(0, SCALE.line[0], .75) } };
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(R.aC, 3)); geo.setAttribute('aK', new THREE.BufferAttribute(R.aK, 4)); geo.setAttribute('aW', new THREE.BufferAttribute(R.aW, 2)); geo.setAttribute('uv', new THREE.BufferAttribute(R.uv, 2)); geo.setIndex(R.ix);
    const mat = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide, vertexShader: `attribute vec4 aK; attribute vec2 aW;
uniform float uZ, uPx; uniform vec3 uSharp; uniform vec4 uR, uL, uG, uT, uClock; uniform vec2 uOn; uniform float uUp; uniform vec3 uN[${R.NM}]; uniform vec3 uCol, uLit, uGrey;
varying vec4 vC, vS; varying vec3 vT;                 // vC: its colour, or -1, a px of the layout in real ones and how far the shade goes: the dark under it; vS: across and along the line, half its width and length, px, or a text's px of its picture in a real one; vT: uv, 1 a text
const vec2 EDGE = vec2(${(R.RIM / R.EM).toFixed(4)}, ${((R.RIM + R.DOWN) / R.EM).toFixed(4)});   // (a text's own corner: how far left of its first letter and under its line, in its size)
const vec4 OUT = vec4(2.0, 2.0, 2.0, 1.0);
float ladY(float L) { return uL.y - (${R.NT.toFixed(1)} - L) * uL.z; }
float ss(float a, float b, float x) { return smoothstep(a, b, x); }
float on(float k) { return k < 2.5 || (k > 7.5 && k < 8.5) ? uOn.x : k > 11.5 ? 1.0 : uOn.y; }   // (the ruler, the ladder; how fast time runs is always said)
void main() {
  float k = aK.x, px = uG.z, a = 1.0, wide = 0.0, round = 0.0; vec2 A = vec2(0.0), B = vec2(0.0); vec3 c = uCol, quiet = mix(uGrey, uCol, 0.7); vT = vec3(uv, 0.0); vS = vec4(0.0);
  if (k > 7.5) {                                      // the texts
    float e = 0.7 * uT.x; vec2 p;   // (e: the letters' size; p: where its line begins)
    if (k < 8.5) {                                    // (over the bar's own end, at zero, where it stands still: letters that slide with a division crawl. One value turns into the next in its place, in a sixth of a second or less: the ruler never stands there without a number)
      float s = pow(10.0, aK.y - uR.w); a = ss(0.0895, 0.0911, s) * (1.0 - ss(0.895, 0.911, s)); e = 0.7 * uT.y; p = vec2(uR.x, uR.y + 21.0 * px);
    } else if (k > 11.5) {                            // (how fast time runs: over the ruler's right end, its own end there)
      a = (abs(aK.z - uClock.x) < 0.5 ? uClock.y : 0.0) + (abs(aK.z - uClock.z) < 0.5 ? uClock.w : 0.0); a *= 1.0 - uT.w; c = quiet; e *= 0.92; p = uOn.x > 0.5 ? vec2(uR.x + uR.z - (aW.x - 2.0 * EDGE.x) * e, uR.y + (22.0 + uUp) * px) : vec2(uR.x, uR.y);   // (over the ruler's end; where there is no ruler, in its corner)
    } else if (k < 9.5) {
      a = 1.0 - uT.w; c = quiet; e *= 0.86; p = vec2(uL.x - 13.0 * px - (aW.x - 2.0 * EDGE.x) * e, ladY(aK.y) - 0.385 * e);
    } else {                                          // (a name on its own height, its size under it)
      vec3 n = uN[int(aK.z + 0.5)]; a = ss(0.0, 0.8, n.y) * uG.w; p = vec2(uL.x + 21.0 * px, n.x - 0.385 * e);
      if (k < 10.5) c = mix(mix(quiet, uCol, ss(0.82, 1.0, n.y)), uLit, n.z); else { c = mix(quiet, uLit, 0.8 * n.z); p.y -= 1.12 * e; e *= 0.8; }
    }
    a *= on(k); if (a < 0.004) { gl_Position = OUT; return; }
    vec4 q = projectionMatrix * modelViewMatrix * vec4(p + e * (0.5 * aW - EDGE), 0.0, 1.0); float u = q.w / (uPx * projectionMatrix[1][1]);   // (u: a real pixel here, in units)
    vS = vec4(u * ${R.EM}.0 / e, 0.0, 0.0, 0.0); vC = aK.w > 0.5 ? vec4(-1.0, px / u, min(5.2 * px / u, ${(R.RIM - 1).toFixed(1)} / vS.x), a) : vec4(c, a); vT.z = 1.0;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p + e * (0.5 * (position.xy + 1.0) * aW - EDGE), 0.0, 1.0); return;
  }
  if (k < 0.5) {                                      // a division: i of the finest that show; S: how far apart its own kind stand, px: what it is as tall and as strong as
    float i = aK.y, s = i * uG.x, t10 = step(abs(mod(i + 0.5, 10.0) - 0.5), 0.1), t100 = step(abs(mod(i + 0.5, 100.0) - 0.5), 0.1), five = step(abs(mod(i + 0.5, 5.0) - 0.5), 0.1);
    float S = i < 0.5 ? 1e4 : uG.y * (t100 > 0.5 ? 100.0 : t10 > 0.5 ? 10.0 : 1.0), mid = five * (1.0 - t10);
    a = mix(ss(${SCALE.fine[0]}.0 + 1.0, ${SCALE.fine[1]}.0, S), ss(${SCALE.fine[0]}.0, ${SCALE.fine[1] - 5}.0, S), mid) * (1.0 - ss(0.9, 1.0, s)) * 0.8;
    if (s > 1.0) a = 0.0;
    float h = mix(5.0, 11.0, ss(1.0, 2.2, log(S) * 0.4342945)) * (1.0 + 0.45 * mid);
    A = vec2(uR.x + uR.z * s, uR.y); B = A + vec2(0.0, h * px);
  } else if (k < 1.5) { A = uR.xy; B = A + vec2(uR.z, 0.0); a = 0.75; }
  else if (k < 2.5) {
    float s = pow(10.0, aK.y - uR.w); a = ss(0.086, 0.094, s) * (1.0 - ss(0.88, 0.97, s)); A = uR.xy;   // (the next, ten times shorter, comes in as it goes)
    B = A + vec2(uR.z * min(s, 1.0), 0.0); wide = 3.2;
  } else if (k < 3.5) {
    float b = ladY(clamp(uZ, ${SCALE.nBot.toFixed(1)}, ${(R.NT + 0.3).toFixed(1)}));
    A = vec2(uL.x, aK.y < 0.5 ? ladY(${(R.NT + 0.3).toFixed(1)}) : b); B = vec2(uL.x, aK.y < 0.5 ? b : ladY(${SCALE.nBot.toFixed(1)})); a = 0.9; if (aK.y > 0.5) c = mix(uGrey, uCol, 0.15);   // (what lies ahead is a quieter colour, no fainter)
  } else if (k < 4.5) {
    float big = step(abs(mod(aK.y + 9.5, 3.0) - 0.5), 0.1); A = vec2(uL.x, ladY(aK.y)); B = A - vec2((big > 0.5 ? 9.0 : 5.0) * px, 0.0); a = 0.9; if (aK.y < uZ) c = mix(uGrey, uCol, big > 0.5 ? 0.4 : 0.15);
  } else if (k < 5.5) {
    vec3 n = uN[int(aK.z + 0.5)]; A = vec2(uL.x, ladY(aK.y)); B = A + vec2(6.0 * px, 0.0); c = mix(aK.y > uZ || n.y > 0.5 ? uCol : quiet, uLit, n.z * n.y); a = max(0.8 * uL.w, 0.9 * n.y);
  } else if (k < 6.5) { A = B = vec2(uL.x, ladY(uZ)); c = uLit; round = 12.0; }
  else {                                              // from the dot to its name, wherever that waits
    vec3 n = uN[int(aK.z + 0.5)]; a = ss(0.0, 0.8, n.y) * uG.w; A = vec2(uL.x + 5.0 * px, ladY(aK.y)); B = vec2(uL.x + 16.5 * px, n.x); c = mix(mix(quiet, uCol, ss(0.82, 1.0, n.y)), uLit, n.z);
  }
  a *= on(k); if (a < 0.004) { gl_Position = OUT; return; }
  // the quad: the line, its soft edge and, under it, the shade. u: a real pixel of this picture at this place, in units; a line is as wide
  // as the layout asks and never under uSharp.y of them
  vec4 q = projectionMatrix * modelViewMatrix * vec4(0.5 * (A + B), 0.0, 1.0);
  float u = q.w / (uPx * projectionMatrix[1][1]), hw = 0.5 * (round > 0.0 ? max(round * px / u, 3.5) : max(max(wide, 1.3) * px / u, uSharp.y));
  vec2 d = B - A; float l = length(d), hl = 0.5 * l / u, e = aK.w > 0.5 ? max(5.2 * px / u, 3.2) : uSharp.z + 0.25;
  d = l > 1e-9 ? d / l : vec2(1.0, 0.0); vec2 o = vec2((hw + e) * position.y, (hl + (round > 0.0 ? hw : 0.0) + e) * position.x);
  vS = vec4(o, hw, round > 0.0 ? -e : hl); vC = aK.w > 0.5 ? vec4(-1.0, px / u, e, a) : vec4(c, a);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(0.5 * (A + B) + u * (d * o.y + vec2(-d.y, d.x) * o.x), 0.0, 1.0);
}`, fragmentShader: `uniform sampler2D uMap; uniform float uA; uniform vec3 uSharp; uniform vec4 uT; varying vec4 vC, vS; varying vec3 vT;
const vec3 DARK = vec3(0.02, 0.03, 0.05);
void main() {
  // the distance to its edge, px: a letter's, a ball's, or a box's
  float d = vT.z > 0.5 ? (0.5 - texture2D(uMap, vT.xy).r) * ${(2 * R.RIM).toFixed(1)} / vS.x - uSharp.x : vS.w < 0.0 ? length(vS.xy) - vS.z : max(abs(vS.x) - vS.z, abs(vS.y) - vS.w);
  if (vC.r < 0.0) {                                   // the dark under it: an edge as wide everywhere, and a soft shade beyond it
    float r = vC.g, s = clamp(1.0 - d / vC.b, 0.0, 1.0); s = max(0.88 * (1.0 - smoothstep(0.55 * r, 2.0 * r, d)), uT.z * s * s);
    gl_FragColor = vec4(DARK, s * pow(vC.a, 0.75) * uA); return;
  }
  float e = uSharp.z * (vT.z > 0.5 ? 0.7 : 1.0); gl_FragColor = vec4(vC.rgb, vC.a * (1.0 - smoothstep(-e, e, d)) * uA);
}` });
    const mesh = new THREE.Mesh(geo, mat); mesh.name = 'ruler'; mesh.frustumCulled = false; mesh.renderOrder = 100;
    set.mats.push(mat); set.group.add(mesh);

    const _sm = new THREE.Matrix4(), _s0 = new THREE.Vector3(), _s1 = new THREE.Vector3(), _s2 = new THREE.Vector3(), _q0 = new THREE.Quaternion(), side = { w: 0, h: 0, bare: null, x: 0 }, foot = { w: 0, h: 0, at: 0, y: 0 };
    // the story's panel on a wide page: its right edge, CSS px (asked for once a size of the page)
    function panelX(w, h) {
      const bare = !!GL.bare; if (side.w === w && side.h === h && side.bare === bare) return side.x;
      const p = GL.wide && !bare && typeof document !== 'undefined' && document.getElementById('panel'), r = p && p.getBoundingClientRect(); if (r && !r.width) return 0;   // (not laid out yet: asked again)
      side.w = w; side.h = h; side.bare = bare; return (side.x = r && r.left < w / 2 ? r.right : 0);
    }
    // and on a phone held upright its upper edge, CSS px from the window's foot (it opens and closes: asked for twice a second)
    function panelY(w, h) {
      const t = performance.now(); if (foot.w === w && foot.h === h && t - foot.at < 500) return foot.y; const p = !GL.bare && typeof document !== 'undefined' && document.getElementById('panel'), r = p && p.getBoundingClientRect();
      foot.w = w; foot.h = h; foot.at = t; return (foot.y = r && r.width > .8 * w && r.top > .3 * h ? h - r.top : 0);
    }
    // the layout, into SCALE.lay, in the group's plane; returns the ruler's length in px (which divisions show)
    function layout() {
      const G = SCALE.lay, c = typeof GL !== 'undefined' && GL.camera, g = set.group;
      if (inXR || !c || !c.projectionMatrix) {
        const X = SCALE.xr, xr = inXR;
        // (it stands where it stands, in the room, and turns on its own middle to face your head: XR.head, in GL.world's frame, only read)
        let hx = 0, hz = 3.6;
        if (xr) {
          if (typeof XR !== 'undefined' && XR.on && GL.rig && GL.world) { _sm.compose(GL.world.position, GL.world.quaternion, GL.world.scale).premultiply(GL.rig.matrixWorld).invert(); _s0.copy(XR.head).applyMatrix4(_sm); hx = _s0.x; hz = _s0.z; }
          g.position.set(X.at[0], X.at[1], X.at[2]); hx -= X.at[0]; hz -= X.at[2];
          g.rotation.set(-0.21, hx * hx + hz * hz > 0.02 ? Math.atan2(hx, hz) : 0, 0, 'YXZ');   // (leaning back 12 degrees, square to your look)
        }
        G.len = 2 * X.win; G.rx = -X.win; G.ry = X.ry; G.lx = X.lx; G.top = X.top; G.per = (X.top - X.bot) / (R.NT - SCALE.nBot); G.phone = 0; G.cell = X.cell; G.value = X.value; G.u = X.cell / SCALE.cell;
        return G.len * (typeof XR !== 'undefined' && XR.viewH || 1600) * 0.5 * SCALE.eye[0] / SCALE.eye[1];
      }
      // (the view's edges at the focus's depth, in the group's own units: the focus and a unit right and up projected, with
      // this frame's matrices: the engine has updated the page camera's matrixWorld; a page at rest draws nothing more, so
      // last frame's would leave a resize half done; nothing asked of a headset's eyes: this is the page's branch)
      g.position.set(0, 0, 0); g.parent.getWorldQuaternion(_q0).invert(); g.quaternion.setFromRotationMatrix(c.matrixWorld).premultiply(_q0); g.updateWorldMatrix(true, false);   // (square to the page, however far explore mode's drag has turned the view)
      _sm.copy(c.matrixWorld).invert().premultiply(c.projectionMatrix).multiply(g.matrixWorld);
      _s0.set(0, 0, 0).applyMatrix4(_sm); _s1.set(1, 0, 0).applyMatrix4(_sm); _s2.set(0, 1, 0).applyMatrix4(_sm);
      const bx = _s1.x - _s0.x, by = _s2.y - _s0.y;
      if (!(bx > 1e-6 && by > 1e-6)) return 400;
      const w = typeof innerWidth === 'number' ? innerWidth : 1280, h = typeof innerHeight === 'number' ? innerHeight : 800, u = 2 / (by * h);   // (u: a CSS px in units)
      // (a phone's chapter title stands in the middle down to 104 px: upright, the ladder starts below it; on its side, where there is
      // width and no height, it stands right of the title, from under the top bar to over the subtitles)
      const phone = w < 640 || h < 500 ? 1 : 0, lying = phone && w > h, xR = (1 - _s0.x) / bx, xL = (-1 - _s0.x) / bx, yT = (1 - _s0.y) / by;
      const cell = SCALE.cell * (phone ? 0.73 : 1) * u, right = xR - (phone ? 6 : 14) * u, names = R.wide() * cell + 5 * u;   // (the longest name's width, and what stands between it and the ladder beside the 16 px below)
      G.cell = cell; G.value = SCALE.value * (phone ? 0.83 : 1) * u; G.u = u; G.phone = phone; const ex = typeof APP !== 'undefined' && APP.mode === 'explore', ft = (-1 - _s0.y) / by, O = TRIP.room;
      G.ry = phone ? Math.max(SCALE.y, lying && !ex ? -9 : ft + ((panelY(w, h) || (ex ? 56 : 0)) + 16) * u) : Math.min(SCALE.y + 0.12, ft + SCALE.low[GL.bare && !ex ? 1 : 0] * u);
      if (ex && O.on) G.ry += (ft + O.ry * u - G.ry) * O.on;   // (explore mode, the whole Earth: right under it)
      G.lx = Math.min(lying ? 330 * u : xR, right - names - 16 * u);
      // the ruler: under the focus, as long as leaves the panel and the ladder's units free
      const from = Math.max(xL + 24 * u, phone ? -9 : panelX(w, h) * 2 / (bx * w) + xL + 28 * u), to = phone ? xR - 24 * u : G.lx - 4.6 * cell;
      G.len = Math.min(2 * SCALE.win, Math.max(0.5, to - from)); G.rx = Math.max(from, Math.min(to - G.len, -0.5 * G.len));
      G.top = lying ? yT - 72 * u : phone ? yT - (ex ? 72 : 128) * u : Math.min(G.ry + SCALE.tall * cell, SCALE.top, yT - 84 * u);
      G.per = Math.max(0.02, (G.top - (lying ? yT - (h - 174) * u : phone ? G.ry + 60 * u : G.ry)) / (R.NT - SCALE.nBot));
      TRIP.ladder = phone ? 0 : (((G.lx - 3.4 * cell) * bx + _s0.x) * .5 + .5) * w;   // (its left edge with its numbers, CSS px: the labels keep clear of it, e3_story.js; TRIP.ladderOn: how much of it shows)
      return G.len / u;
    }
    return Object.assign(set, { params: { trip_at: 0 }, anchors: { origin: [0, 0, 0] }, labels: [], cam: { default: [0, 0, 3.6, 0, 0, 0] },
      update(S) {
        inXR = typeof XR !== 'undefined' && !!XR.on; const ar = inXR && !XR.clear, p = TRIP.pose(S.trip_at || 0), Z = p.lw + .30103, G = SCALE.lay, long = layout(), lg = p.lw + Math.log10(G.len);   // (Z: the width of two view units, what the picture holds)
        const m = Math.ceil(Math.log10(SCALE.fine[0] / long) + lg - 1e-9), step = Math.pow(10, m - lg);   // (the finest divisions that show: the smallest power of ten whose steps stand at least fine[0] px apart)
        U.uZ.value = Z; U.uR.value.set(G.rx, G.ry, G.len, lg); U.uL.value.set(G.lx, G.top, G.per, scaleSs(G.per / G.u, 18, 28)); const w = inXR ? 1 : 0; U.uSharp.value.set(SCALE.grow[w], SCALE.line[w], w ? 1.25 : .75);
        U.uG.value.set(step, step * long, G.u, inXR && XR.lm === 'hidden' ? 0 : 1); U.uT.value.set(G.cell, G.value, inXR ? (ar ? SCALE.shade.ar : SCALE.shade.vr) : SCALE.shade.page, G.phone);
        clockAt(S.trip_at || 0, U.uClock.value); { const ex = typeof APP !== 'undefined' && APP.mode === 'explore'; scaleOn(S.trip_at || 0, U.uOn.value, inXR || ex); if (ex && !inXR) U.uOn.value.y *= 1 - TRIP.room.hide; if (ex && TRIP.own.u) U.uOn.value.y = 0; if (ex) U.uClock.value.y = U.uClock.value.w = 0; TRIP.ladderOn = U.uOn.value.y; }   // (in your own hands the story's time stands still)
        U.uUp.value = !inXR && long < 340 ? 26 : 0; scaleNames(Z); for (let i = 0; i < R.NM; i++) { const n = SCALE_NAMES[i]; U.uN.value[i].set(n[0], n[1], n[2]); }
      } });
  }
  // (a turn for the ruler alone: a browser's first number in words takes it long. On a page the picture's middle stands half way between the panel and the ladder: the page's own shift is enough)
  const prep = ms => { if (!RULER) { ruler(); return false; } return RULER.prep(ms); };
  const fit = { default: [0, 0, 0, 0, 0, 0] }; Object.assign(make, { prep, fit });
  return { set: make, prep, fit, lay: SCALE.lay, nTop: SCALE.nTop, nBot: SCALE.nBot, get marks() { return SCALE_MARKS; }, get names() { return SCALE_NAMES; }, ladY: scaleLadY, round: scaleRound, ss: scaleSs };
}
//#part wayHand
// ---- explore mode along the one way of the view (wayPath, wayRuler; tools/engine/SPEC.md, "The film layer") ----
// Zooming by hand (the wheel, a pinch, the stick) goes along the way, a chip or the slider goes to a place on it, and at each place everything is what the story shows there (storyState): there is
// nothing to keep in step.  const HAND = wayHand({ ... });  in engine/e4_explore.js, for a story whose names are TRIP, RULER and STOPS (sets/way.js):
//   from, to      how far the hand may go, story seconds (unstated: the first of STOPS and the last)
//   label         the slider's words
//   notch         story seconds a tenfold zoom by hand is (from the one end to the other, by its powers of ten);  fast: one travels at most so many a second (the whole way in six seconds)
//   more(S, dt)   every frame, once S holds each param as the story has it there: what explore mode shows otherwise. (A param that a field of XDEF names, param: '<set>_<param>', is the field's all along;
//                 param: v => ({ <set>_<param>: ... }), those it gives for the value of the moment)
// XDEF has  way: { first: STOPS.<name>, kind: 'num', num: HAND.num, set: HAND.set }  (the place alone is the room's: each device travels there by itself), PANES  { chips: HAND.stops }, a chip a
// place of STOPS (its words: ctl.<name>), and { field: 'way' }, the slider. HAND.go(s), HAND.zoom(times): to a place; a step along the way (the headset's Zoom). HAND.at, HAND.S: where this device
// has got to, and the params it shows
function wayHand(o) {
  const L = Object.values(STOPS), from = o.from === undefined ? L[0] : o.from, to = o.to === undefined ? L[L.length - 1] : o.to, tens = Math.abs(TRIP.pose(to).lw - TRIP.pose(from).lw) || 1;
  const notch = o.notch || (to - from) / tens, fast = o.fast || (to - from) / 6, P = { of: null, by: [], now: new Set() }; let sent = 0;
  // the params that are XDEF's: one named by a string all along, and what a function gives of a field's value at this moment
  const own = () => {
    if (!P.of) { const L = Object.entries(xCtl('param')); P.of = L.map(e => e[1]).filter(q => typeof q === 'string'); P.by = L.filter(e => typeof e[1] === 'function'); for (const n of P.of) P.now.add(n); }
    if (P.by.length) { P.now.clear(); for (const n of P.of) P.now.add(n); for (const [n, q] of P.by) for (const p in q(X[n])) P.now.add(p); }
    return P.now;
  };
  const H = {
    at: -1, S: {}, go(s) { X.way = clamp(s, from, to); }, zoom(f) { H.go(X.way - notch * Math.log10(f)); renderAll(); },
    num: { label: o.label, min: from, max: Math.ceil(to * 10) / 10, step: .1, text: v => T('x.wide', RULER.round(2 * TRIP.pose(v).w)) }, set(v) { X.way = v; },
    stops: () => Object.keys(STOPS).map(k => ({ id: 'stop:' + k, label: T('ctl.' + k), on: Math.abs(X.way - STOPS[k]) < .3, act: () => { H.go(STOPS[k]); renderAll(); } })),
    // each frame of explore mode, before the world is laid (frameSets): a zoom by hand is a step along the way (a stick held in a headset pulls slower) and the view's distance is put back; then
    // on towards where one is going, every param as the story has it there, and the story's own on top
    step(S, dt) {
      if (H.at < 0) H.at = X.way;
      if (!orbit.to && Math.abs(orbit.cur[2] - 3.6) > 1e-4) { H.go(X.way + (XR.on ? .4 : 1) * notch * Math.log10(3.6 / orbit.cur[2])); orbit.cur[2] = 3.6; const n = performance.now(); if (n - sent > 120) { sent = n; syncNums(); } }
      const d = X.way - H.at; H.at = Math.abs(d) < .002 ? X.way : H.at + Math.sign(d) * Math.min(Math.abs(d) * 2.6, fast) * dt;
      const V = storyState(H.at, H.S), mine = own(); for (const n of DEFK) if (!mine.has(n)) S[n] = V[n];
      if (o.more) o.more(S, dt);
    },
  };
  return H;
}
