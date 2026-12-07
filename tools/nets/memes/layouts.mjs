// node tools/nets/memes/layouts.mjs --tables <build.mjs's folder> --fp <fingerprints: clip.f32, its ids beside it> --work <dir>
//                                   --out <set folder> [--python <venv python>] [--seed 1] [--redo looks,net,...] [--only ...]
// The meme set's five layouts in 3D (tools/nets/SPEC.md, "The meme set", part 2), each computed from the main set only
// (set_c main: the entries whose page was read and the hubs they link to) and the extra set (the list's entries without a
// page) then placed into it without moving the main set:
//   looks      (the table's default x y z, the first view) the picture fingerprints (embed.py's CLIP) in 3D by UMAP, so
//              pictures that look alike lie together;
//   net        the network written by people (mention, series, origin) with the hubs: tools/nets/convert.mjs's own seeded
//              layout (netconv.js, multilevel force-directed with Barnes-Hut);
//   net_memes  the same network without the hubs (memes and types only), for when hubs are switched off; each hub then at
//              the middle of the memes it links with;
//   tags       the tag vectors (idf weighted, the tag links' weights, the build's --drop-tags rule left out) in 3D by UMAP;
//   time       across the year (1990 to the last year, a year a unit, the entries of a year spread by their KYM id, which
//              grows as KYM adds entries; before 1990 squeezed into a short stretch at the start; the memes and types of
//              unknown or impossible years in a block of their own before it), up the views (log), in depth where the meme
//              started (a lane each for the 12 largest origins, the rest in one lane; the lanes by their median year).
// An extra entry is placed near its neighbours in the main set: in looks by its 5 nearest pictures, in tags by its 5
// nearest tag sets, in net and net_memes by both and by any link a main page made to it; in time by its own year, views
// and origin. A main node with nothing to place it by in a map (a hub without a picture, an entry without a shared tag, a
// hub without a year in time) goes to the middle of its linked nodes; one with none at all to a small cloud beside the map.
// Each placed node is spread a little round its spot (seeded). In the four maps the few far nodes are then pulled in (past
// the main set's 95th percentile from its middle, scaled()), so they no longer set the box; every layout is centred and
// scaled so its box's longest side is 40 units (tools/nets/convert.mjs's own layout of this network is about that size),
// and no two nodes are left nearer than SEP (separate()).
// Resumable: each step writes its result into --work (umap-*.f32, near-*.txt, lay-<name>.f32) and is skipped when it is
// there (--redo names steps to make again). Writes into --out the set's folder for tools/nets/convert.mjs: nodes.tsv (the
// tables' columns, x y z and x_<name> y_<name> z_<name> for each layout, views_log_n for the size, color by the year),
// edges.tsv, data_description.txt, config.json (the size column as wwiznet's preset), and img/ as hard links to the
// tables' pictures (build.mjs --copy-images; a file left there by another run is replaced, never kept stale). --out and
// --work must lie outside the repository. A set too small for UMAP (under MIN_UMAP rows) or with no extra pictures skips
// those steps: its nodes are placed by their links.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { NETK } from '../netk.mjs';
import { NETC } from '../netc.mjs';
import { readEmbeddings } from './looks.mjs';
import { userTagRules } from './tags.mjs';
import { insideRepo, TAG_SEP } from './build.mjs';
const SELF = fileURLToPath(import.meta.url), HERE = path.dirname(SELF);

export const NAMES = ['looks', 'net', 'net_memes', 'tags', 'time'];
export const SIZE = 40;   // every layout's box, its longest side
const NET_KINDS = new Set(['mention', 'series', 'origin']);
const HUBS = new Set(['site', 'culture', 'subculture', 'event', 'person', 'origin']);
export const NOW_YEAR = 2026, FROM_YEAR = 1990, LANES = 12;
// config.json: wwiznet's preset (the size column) and the studio's hints (step 17; tools/nets/SPEC.md, "The studio's
// hints"; the owner's decisions of 7 December 2026): the links' kind column, the main links mention, series and origin on
// and family, tags and looks off (family, our choice: the site's own Related Entries and Sub-entries boxes, never a link a
// page's writer made, the pairs series says already left out by build.mjs; 9,532 of its 11,659 links pair a parent's
// other children with each other, so a large family draws a clique that says only "the same parent"), the looks
// map (default) drawing only its looks links by itself and the tag map (tags) only its tag links (tags and looks are
// layers, each its own map's links: the review of step 17), the hubs of kind_c (on, each kind a switch), net glides to
// net_memes once its hubs are hidden (types stay: net_memes has them), the extra layer (set_c) off, the layouts' names
// shown, the time layout's years (year_n along x) and lanes (origin across z), the legend of the colours (by year_n)
export const CONFIG = { version: 1, lastUsedPreset: 'memes', presets: { memes: {
  nodeSizeAttribute: 'views_log_n', edgeKindAttribute: 'kind', edgeKindsOff: ['family', 'tags', 'looks'], layoutEdgeKinds: { default: ['looks'], tags: ['tags'] },
  nodeKindAttribute: 'kind_c', hubKinds: ['site', 'culture', 'subculture', 'event', 'person', 'origin', 'type'],
  layoutWithoutHubs: { net: { layout: 'net_memes', without: [...HUBS] } }, nodeLayerAttribute: 'set_c', layersOff: ['extra'],
  layerLabels: { main: 'main (pages read)', extra: 'extra (list only)' }, layoutLabels: { default: 'looks alike' },
  timeAxes: { layout: 'time', x: 'year_n', z: 'origin' }, colorLegend: 'year_n' } } };
export const MIN_UMAP = 20;   // (UMAP needs more rows than its 15 neighbours)

// a seeded xorshift for each node and layout: the same spread every run
const rng = seed => { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return (s >>> 0) / 4294967296; }; };
const ball = (r, R) => { let x, y, z; do { x = r() * 2 - 1; y = r() * 2 - 1; z = r() * 2 - 1; } while (x * x + y * y + z * z > 1); return [x * R, y * R, z * R]; };

// the tables -> what the layouts need: { n, id, kind, set, kym, year, views, tags (arrays), net (CSR of the network's
// links, both ways: mention, series, origin), any (CSR of every link kind, both ways), originOf (each node's origin
// target or -1), T }
export function readTables(dir) {
  const rd = f => fs.readFileSync(path.join(dir, f), 'utf8');
  const T = NETK.tables({ nodes: rd('nodes.tsv'), edges: rd('edges.tsv') });
  const c = name => T.nodes.cols.find(x => x.name === name), n = T.n;
  const kindE = T.edges.cols.find(x => x.name === 'kind').v, wE = T.edges.cols.find(x => x.name === 'weight').v;
  const csr = keep => {
    const deg = new Uint32Array(n + 1);
    for (let k = 0; k < T.m; k++) if (keep(k) && T.ea[k] !== T.eb[k]) { deg[T.ea[k] + 1]++; deg[T.eb[k] + 1]++; }
    for (let i = 0; i < n; i++) deg[i + 1] += deg[i];
    const nb = new Uint32Array(deg[n]), w = new Float32Array(deg[n]), fill = deg.slice(0, n);
    for (let k = 0; k < T.m; k++) if (keep(k) && T.ea[k] !== T.eb[k]) { const a = T.ea[k], b = T.eb[k], x = Number.isFinite(wE[k]) ? wE[k] : 1; nb[fill[a]] = b; w[fill[a]++] = x; nb[fill[b]] = a; w[fill[b]++] = x; }
    return { ro: deg, nb, w };
  };
  const originOf = new Int32Array(n).fill(-1);
  for (let k = 0; k < T.m; k++) if (kindE[k] === 'origin' && originOf[T.ea[k]] < 0) originOf[T.ea[k]] = T.eb[k];
  const year = c('year_n').v, views = c('views_n').v;
  return { T, n, id: T.nodes.cols[0].v, kind: c('kind_c').v, set: c('set_c').v, kym: c('kym').v, year, views,
    tags: c('tags').v.map(s => (s ? s.split(TAG_SEP) : [])), net: csr(k => NET_KINDS.has(kindE[k])), any: csr(() => true), originOf, kindE };
}

// positions: Float64Array 3 n and have (Uint8Array: 0 to place, 1 or 2 placed, 3 out of play: neither placed nor a
// neighbour): node i placed at the weighted middle of its placed neighbours (nb: [[j, w]]), spread round it by a quarter of
// their mean distance from that middle (at least eps), seeded by i
const placed = h => h === 1 || h === 2;
function placeAt(P, have, i, nb, eps, seed) {
  let sw = 0, x = 0, y = 0, z = 0;
  for (const [j, w] of nb) if (placed(have[j])) { sw += w; x += w * P[3 * j]; y += w * P[3 * j + 1]; z += w * P[3 * j + 2]; }
  if (!(sw > 0)) return false;
  x /= sw; y /= sw; z /= sw;
  let d = 0, c = 0;
  for (const [j] of nb) if (placed(have[j])) { d += Math.hypot(P[3 * j] - x, P[3 * j + 1] - y, P[3 * j + 2] - z); c++; }
  const R = Math.max(eps, 0.25 * d / c), o = ball(rng(seed * 2654435761 + i * 40503 + 7), R);
  P[3 * i] = x + o[0]; P[3 * i + 1] = y + o[1]; P[3 * i + 2] = z + o[2];
  return true;
}
// a box's size and middle of the placed nodes (none placed: a box of 1 round the origin)
function boxOf(P, have, n) {
  const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < n; i++) if (placed(have[i])) for (let a = 0; a < 3; a++) { const v = P[3 * i + a]; if (v < lo[a]) lo[a] = v; if (v > hi[a]) hi[a] = v; }
  if (!(lo[0] <= hi[0])) return { lo: [-0.5, -0.5, -0.5], hi: [0.5, 0.5, 0.5], size: 1 };
  return { lo, hi, size: Math.max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) || 1 };
}
// the nodes still to place (have 0): first by the given neighbours (first(i) -> [[j, w]]), then again and again by their
// links (the network's, then any kind) to placed nodes, then the rest in a small cloud beside the box. -> counts
export function fill(D, P, have, first, seed) {
  const n = D.n, B = boxOf(P, have, n), eps = B.size * 0.002, out = { first: 0, net: 0, any: 0, aside: 0 };
  const row = (G, i) => { const r = []; for (let e = G.ro[i]; e < G.ro[i + 1]; e++) r.push([G.nb[e], 1]); return r; };
  if (first) for (let i = 0; i < n; i++) if (have[i] === 0) { const nb = first(i); if (nb && nb.length && placeAt(P, have, i, nb, eps, seed)) { have[i] = 2; out.first++; } }
  for (const [G, key] of [[D.net, 'net'], [D.any, 'any']]) {
    for (let more = true, rounds = 0; more && rounds < 20; rounds++) {
      more = false;
      const now = [];
      for (let i = 0; i < n; i++) if (have[i] === 0 && placeAt(P, have, i, row(G, i), eps, seed)) now.push(i);
      for (const i of now) have[i] = 2;
      out[key] += now.length; more = now.length > 0;
    }
  }
  const r = rng(seed * 7 + 3), mid = [B.hi[0] + B.size * 0.15, (B.lo[1] + B.hi[1]) / 2, (B.lo[2] + B.hi[2]) / 2];
  for (let i = 0; i < n; i++) if (have[i] === 0) { const o = ball(r, B.size * 0.05); for (let a = 0; a < 3; a++) P[3 * i + a] = mid[a] + o[a]; have[i] = 2; out.aside++; }
  return out;
}
// the main set's nodes without a place first (by their links among the main set only), then the extra set (first(i): its
// neighbours in the main set) -> { main, extra } counts
export function fillBoth(D, P, hv, isMain, first, seed) {
  const st = Uint8Array.from(hv, (x, i) => (isMain[i] ? x : 3));
  const main = fill(D, P, st, null, seed);
  const all = Uint8Array.from(hv, (x, i) => (isMain[i] ? 1 : x));
  return { main, extra: fill(D, P, all, first, seed + 1) };
}
// the largest connected part of the network (mention, series, origin) among the nodes keep(i) takes -> Uint8Array
export function largestPart(D, keep) {
  const n = D.n, c = new Int32Array(n).fill(-1), size = [];
  for (let s = 0; s < n; s++) {
    if (c[s] >= 0 || !keep(s)) continue;
    const id = size.length, st = [s];
    c[s] = id; let k = 0;
    while (st.length) { const i = st.pop(); k++; for (let e = D.net.ro[i]; e < D.net.ro[i + 1]; e++) { const j = D.net.nb[e]; if (c[j] < 0 && keep(j)) { c[j] = id; st.push(j); } } }
    size.push(k);
  }
  let best = 0; for (let k = 1; k < size.length; k++) if (size[k] > size[best]) best = k;
  return Uint8Array.from(c, x => (x === best && size.length ? 1 : 0));
}
// a layout centred on its box's middle, its longest side SIZE -> Float32Array. o.pull (the four maps, not the timeline,
// whose axes are years, views and lanes) with o.main: first the far nodes pulled in: past R, the main set's 95th-percentile
// distance from its middle (the median on each axis), a node's distance r from that middle becomes R (1 + ln(r / R) / 4),
// its direction and order kept (at twice R it lands at 1.17 R, at ten times at 1.58 R); so a few far nodes no longer set the
// box the studio fits (NETD fits each layout's box) and leave the body small in it
export const PULL = 0.95, PULL_K = 0.25;
export function scaled(P, n, o = {}) {
  let Q = P;
  if (o.pull && o.main) {
    Q = Float64Array.from(P.subarray ? P.subarray(0, 3 * n) : P);
    const med = [0, 1, 2].map(a => { const v = []; for (let i = 0; i < n; i++) if (o.main[i]) v.push(Q[3 * i + a]); v.sort((x, y) => x - y); return v.length ? v[v.length >> 1] : 0; });
    const dist = i => Math.hypot(Q[3 * i] - med[0], Q[3 * i + 1] - med[1], Q[3 * i + 2] - med[2]), d = [];
    for (let i = 0; i < n; i++) if (o.main[i]) d.push(dist(i));
    d.sort((x, y) => x - y);
    const R = d.length ? d[Math.min(d.length - 1, Math.floor(d.length * PULL))] : 0;
    if (R > 0) for (let i = 0; i < n; i++) { const r = dist(i); if (r > R) { const k = R * (1 + Math.log(r / R) * PULL_K) / r; for (let a = 0; a < 3; a++) Q[3 * i + a] = med[a] + (Q[3 * i + a] - med[a]) * k; } }
  }
  const have = new Uint8Array(n).fill(1), B = boxOf(Q, have, n), k = SIZE / B.size, out = new Float32Array(3 * n);
  for (let i = 0; i < n; i++) for (let a = 0; a < 3; a++) out[3 * i + a] = (Q[3 * i + a] - (B.lo[a] + B.hi[a]) / 2) * k;
  return out;
}
// no two nodes on one spot: each node at least SEP from every node settled before it (the main set first, among itself, so
// the main set's places never hang on the extra set's; then the extra set). A node too near is first moved away from its
// nearest along their line (a seeded direction where the two coincide); where that spot is crowded too, it goes to the
// first free spot round its own place, a seeded direction at a distance growing by a quarter of SEP a try. SEP is a third
// of the smallest node NETD draws (0.006 of the box): two nodes that near still show as two. L (Float32Array, scaled)
// changed in place -> the count of nodes moved
export const SEP = SIZE * 0.002;
export function separate(L, n, isMain, seed = 1, eps = SEP) {
  const grid = new Map(), cellOf = v => Math.floor(v / eps);
  const key = (x, y, z) => ((x + 4096) * 8192 + (y + 4096)) * 8192 + (z + 4096);
  // (the settled node nearest to p within eps, or -1)
  const nearest = p => {
    const x = cellOf(p[0]), y = cellOf(p[1]), z = cellOf(p[2]);
    let best = -1, bd = eps;
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (let dz = -1; dz <= 1; dz++) {
      const a = grid.get(key(x + dx, y + dy, z + dz));
      if (a) for (const j of a) { const d = Math.hypot(p[0] - L[3 * j], p[1] - L[3 * j + 1], p[2] - L[3 * j + 2]); if (d < bd) { bd = d; best = j; } }
    }
    return best;
  };
  const order = [];
  for (let i = 0; i < n; i++) if (isMain[i]) order.push(i);
  for (let i = 0; i < n; i++) if (!isMain[i]) order.push(i);
  let moved = 0;
  for (const i of order) {
    const at = [L[3 * i], L[3 * i + 1], L[3 * i + 2]];
    let p = at, j = nearest(p);
    if (j >= 0) {
      const r = rng(seed * 2654435761 + i * 40503 + 13);
      let v = [0, 1, 2].map(a => at[a] - L[3 * j + a]), d = Math.hypot(...v);
      if (d < eps * 1e-3) { v = ball(r, 1); d = Math.hypot(...v) || 1; }
      p = [0, 1, 2].map(a => L[3 * j + a] + v[a] / d * eps * 1.01);
      for (let t = 0; nearest(p) >= 0; t++) { const u = ball(r, 1), k = eps * (1 + t / 4) / (Math.hypot(...u) || 1); p = [0, 1, 2].map(a => at[a] + u[a] * k); }
      for (let a = 0; a < 3; a++) L[3 * i + a] = p[a];
      moved++;
    }
    const k = key(cellOf(L[3 * i]), cellOf(L[3 * i + 1]), cellOf(L[3 * i + 2])), a = grid.get(k);
    if (a) a.push(i); else grid.set(k, [i]);
  }
  return moved;
}
// the tag vectors: each tag weighed by idf = ln(entries / entries carrying it) over every entry with a KYM id (the tag
// links' weights, tags.mjs), the dropped rule's tags left out. -> { S (each node's tags kept), idf (Map), df }
export function tagVectors(D, drop) {
  const S = D.tags.map(ts => [...new Set(ts.filter(t => !(drop && drop.has(t))))]);
  let n = 0;
  const df = new Map();
  for (let i = 0; i < D.n; i++) if (D.kym[i]) { n++; for (const t of S[i]) df.set(t, (df.get(t) || 0) + 1); }
  const idf = new Map();
  for (const [t, c] of df) idf.set(t, Math.log(n / c));
  return { S, idf, df };
}
// each of the rows' k nearest of the targets by the cosine of their tag vectors (only tags on 2 or more entries counted
// in the overlap, every tag in the length: the tag links' rule). -> Map row -> [[target, score]]
export function tagNear(V, rows, targets, k = 5) {
  const post = new Map(), norm = new Map(), nrm = i => { let v = norm.get(i); if (v === undefined) { v = Math.sqrt(V.S[i].reduce((a, t) => a + (V.idf.get(t) || 0) ** 2, 0)) || 1; norm.set(i, v); } return v; };
  for (const j of targets) for (const t of V.S[j]) if (V.df.get(t) >= 2) { let p = post.get(t); if (!p) post.set(t, p = []); p.push(j); }
  const out = new Map(), acc = new Map();
  for (const i of rows) {
    acc.clear();
    for (const t of V.S[i]) { const p = post.get(t); if (!p) continue; const w = V.idf.get(t) ** 2; for (const j of p) if (j !== i) acc.set(j, (acc.get(j) || 0) + w); }
    const c = [...acc].map(([j, s]) => [j, s / (nrm(i) * nrm(j))]).sort((a, b) => b[1] - a[1] || a[0] - b[0]).slice(0, k);
    if (c.length) out.set(i, c);
  }
  return out;
}

// the timeline's last year: counted up from the main entries' median year, the last before two years without a main
// entry after which at most one in a thousand of them comes (the scrape ends there; a lone year after such a gap is a
// typing error like 2050: 2025 on an entry KYM numbered in 2011). -> a year (NOW_YEAR at most)
export function lastYearOf(D, isMain) {
  const c = new Map(), ys = [];
  for (let i = 0; i < D.n; i++) { const y = D.year[i]; if (isMain[i] && D.kym[i] && Number.isFinite(y) && y >= 1 && y <= NOW_YEAR) { c.set(y, (c.get(y) || 0) + 1); ys.push(y); } }
  if (!ys.length) return NOW_YEAR;
  ys.sort((p, q) => p - q);
  for (let y = ys[ys.length >> 1]; y < NOW_YEAR; y++) {
    if (c.get(y) || c.get(y + 1)) continue;
    let after = 0; for (const [z, k] of c) if (z > y) after += k;
    if (after <= ys.length * 0.001) return y - 1;
  }
  return NOW_YEAR;
}

// the 3D timeline (no learning: the same from the main set alone, and an extra entry placed by its own year, views and
// origin): every entry (a node with a KYM id) with a year, and every meme or type without one (in the unknown block); a
// node without an id (a hub named only by a link, an origin of its own's text) or a hub entry without a year (no year to
// know: a site, a person) is left to the caller (have 0), to go to the middle of its linked entries, as every hub without
// a year is. Years after last (lastYearOf) are impossible ones. -> { P (Float64Array 3 n), have (Uint8Array), lanes:
// [{ id, n, median year }], old, unknown, last }
export function timeline(D, isMain, last = lastYearOf(D, isMain)) {
  const n = D.n, P = new Float64Array(3 * n);
  const yr = i => { const y = D.year[i]; return Number.isFinite(y) && y >= 1 && y <= last ? y : null; };
  // (lanes: the 12 origins the most main entries began at, ordered by their entries' median year; then the rest)
  const cnt = new Map();
  for (let i = 0; i < n; i++) if (isMain[i] && D.originOf[i] >= 0) cnt.set(D.originOf[i], (cnt.get(D.originOf[i]) || 0) + 1);
  const top = [...cnt].sort((a, b) => b[1] - a[1] || a[0] - b[0]).slice(0, LANES).map(([o, c]) => {
    const ys = []; for (let i = 0; i < n; i++) if (isMain[i] && D.originOf[i] === o && yr(i)) ys.push(yr(i));
    ys.sort((a, b) => a - b);
    return { o, id: D.id[o], n: c, median: ys.length ? ys[ys.length >> 1] : NOW_YEAR };
  }).sort((a, b) => a.median - b.median || b.n - a.n);
  const laneOf = new Map(top.map((L, k) => [L.o, k])), lane = i => (laneOf.has(D.originOf[i]) ? laneOf.get(D.originOf[i]) : top.length);
  const LANE_W = 1.6, OLD_W = 3, GAP = 1.5, UNK_W = 4, YS = 1.6;
  // (x: each year's main entries spread by their KYM id over 0.9 of its unit; the old ones by year, then id, over OLD_W
  // before 1990; the unknown ones by id over UNK_W before that, a gap between)
  const idn = i => (D.kym[i] ? +D.kym[i] : Infinity), byYear = new Map(), old = [], unk = [];
  const entry = i => !!D.kym[i] && (yr(i) != null || !(D.kind && HUBS.has(D.kind[i])));
  for (let i = 0; i < n; i++) {
    if (!isMain[i] || !entry(i)) continue;
    const y = yr(i);
    if (y == null) unk.push(i); else if (y < FROM_YEAR) old.push(i); else { let a = byYear.get(y); if (!a) byYear.set(y, a = []); a.push(i); }
  }
  for (const a of byYear.values()) a.sort((p, q) => idn(p) - idn(q) || p - q);
  old.sort((p, q) => yr(p) - yr(q) || idn(p) - idn(q) || p - q);
  unk.sort((p, q) => idn(p) - idn(q) || p - q);
  const X = new Float64Array(n);
  for (const [y, a] of byYear) a.forEach((i, k) => { X[i] = (y - FROM_YEAR) + 0.05 + 0.9 * (k + 0.5) / a.length; });
  old.forEach((i, k) => { X[i] = -OLD_W + OLD_W * (k + 0.5) / old.length; });
  unk.forEach((i, k) => { X[i] = -OLD_W - GAP - UNK_W + UNK_W * (k + 0.5) / unk.length; });
  // (an extra entry: in the gap at its id's place among the main entries of its year, or among the old or unknown ones;
  // the extra entries of one gap spread evenly across it, by id, so none shares another's place)
  const gaps = new Map(), byId = (p, q) => idn(p) - idn(q), byOld = (p, q) => yr(p) - yr(q) || idn(p) - idn(q);
  for (let i = 0; i < n; i++) {
    if (isMain[i] || !entry(i)) continue;
    const y = yr(i), [blk, arr, x0, w, cmp] = y == null ? ['u', unk, -OLD_W - GAP - UNK_W, UNK_W, byId] : y < FROM_YEAR ? ['o', old, -OLD_W, OLD_W, byOld] : ['y' + y, byYear.get(y) || [], (y - FROM_YEAR) + 0.05, 0.9, byId];
    let lo = 0, hi = arr.length;
    while (lo < hi) { const m = (lo + hi) >> 1; if (cmp(arr[m], i) < 0) lo = m + 1; else hi = m; }
    const k = blk + ':' + lo;
    let g = gaps.get(k); if (!g) gaps.set(k, g = { arr, x0, w, lo, cmp, items: [] });
    g.items.push(i);
  }
  for (const g of gaps.values()) {
    g.items.sort((p, q) => g.cmp(p, q) || p - q);
    const s = g.w / (g.arr.length + 1);
    g.items.forEach((i, j) => { X[i] = g.x0 + s * (g.lo + (j + 0.5) / g.items.length); });
  }
  const have = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    if (!entry(i)) continue;
    have[i] = 1;
    const r = rng(i * 2654435761 + 11), v = D.views[i];
    P[3 * i] = X[i] + (r() - 0.5) * 0.02;
    P[3 * i + 1] = (Number.isFinite(v) && v > 0 ? Math.log10(1 + v) : 0) * YS + (r() - 0.5) * 0.06;
    P[3 * i + 2] = lane(i) * LANE_W + (r() - 0.5) * LANE_W * 0.6;
  }
  return { P, have, lanes: top.map(L => ({ id: L.id, n: L.n, median: L.median })).concat([{ id: '(the rest)', n: null, median: null }]), old: old.length, unknown: unk.length, last };
}

// a year's colour: deep blue (1990 and before) through teal and green to amber and red (now); grey for none or an
// impossible year (after last: the timeline's, lastYearOf)
export function yearColour(y, last = NOW_YEAR) {
  if (!Number.isFinite(y) || y < 1 || y > last) return '#8c8c8c';
  const stops = [[1990, [49, 54, 149]], [2004, [69, 117, 180]], [2009, [116, 173, 209]], [2012, [171, 217, 233]], [2015, [254, 224, 144]], [2018, [253, 174, 97]], [2021, [244, 109, 67]], [NOW_YEAR, [165, 0, 38]]];
  const t = Math.max(stops[0][0], Math.min(NOW_YEAR, y));
  let k = 0; while (k < stops.length - 2 && t > stops[k + 1][0]) k++;
  const [y0, a] = stops[k], [y1, b] = stops[k + 1], f = (t - y0) / (y1 - y0 || 1);
  return '#' + a.map((v, j) => Math.round(v + (b[j] - v) * f).toString(16).padStart(2, '0')).join('');
}

// the Python steps (embed.py in the virtual environment of README.md)
function py(o, args) {
  const r = spawnSync(o.python, ['-I', '-B', path.join(HERE, 'embed.py'), ...args], { stdio: ['ignore', 'pipe', 'pipe'], encoding: 'utf8', maxBuffer: 64 << 20 });
  const text = (r.stdout || '') + (r.stderr || '').split('\n').filter(l => !/warn|Warning|^\s*$|warnings\.warn/i.test(l)).join('\n');
  if (o.log) o.log(text.trim().split('\n').map(l => '    ' + l).join('\n'));
  if (r.status !== 0) throw new Error(`embed.py ${args[0]} failed (${r.status}): ${(r.stderr || '').slice(-800)}`);
}
const writeRows = (base, keys, rowsOf, dim) => {
  const f = new Float32Array(keys.length * dim);
  keys.forEach((k, r) => f.set(rowsOf(k), r * dim));
  fs.writeFileSync(base + '.f32', Buffer.from(f.buffer));
  fs.writeFileSync(base + '.ids.txt', keys.map(k => k + '\n').join(''));
};
const readF32 = base => { const b = fs.readFileSync(base + '.f32'); return { v: new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)), keys: fs.readFileSync(base + '.ids.txt', 'utf8').split('\n').filter(Boolean) }; };
const readNear = file => { const m = new Map(); for (const line of fs.readFileSync(file, 'utf8').split('\n')) { const c = line.trim().split(/\s+/); if (c.length < 2) continue; m.set(+c[0], c.slice(1).map(x => { const [j, s] = x.split(':'); return [+j, Math.max(0.01, +s)]; })); } return m; };

// every layout made (or read from --work): o { tables, fp, work, python, seed, redo (Set), log } -> { D, lay: { name:
// Float32Array }, times, said }
export async function layouts(o) {
  const say = o.log || (() => {}), times = {}, said = {}, t0 = Date.now();
  fs.mkdirSync(o.work, { recursive: true });
  const W = f => path.join(o.work, f), fresh = (name, f) => o.redo.has(name) || o.redo.has('all') || !fs.existsSync(W(f));
  let t = Date.now();
  const D = readTables(o.tables), n = D.n, isMain = D.set.map(s => s === 'main'), last = lastYearOf(D, isMain);
  times.read = Date.now() - t;
  said.lastYear = last;
  say(`the tables: ${n} nodes (${isMain.filter(Boolean).length} main), ${D.T.m} links (${times.read} ms)`);
  // the fingerprints, by KYM id
  t = Date.now();
  const E = readEmbeddings(o.fp), fpRow = new Map();
  E.keys.forEach((k, r) => fpRow.set(+k, r));
  const rowOf = i => (D.kym[i] && fpRow.has(+D.kym[i]) ? fpRow.get(+D.kym[i]) : -1), vec = i => E.v.subarray(rowOf(i) * E.dim, (rowOf(i) + 1) * E.dim);
  const mainFp = [], extraFp = [];
  for (let i = 0; i < n; i++) if (rowOf(i) >= 0) (isMain[i] ? mainFp : extraFp).push(i);
  said.fp = { pictures: E.keys.length, dim: E.dim, main: mainFp.length, extra: extraFp.length };
  say(`the fingerprints: ${E.keys.length} of ${E.dim} numbers; main ${mainFp.length}, extra ${extraFp.length} with one`);
  // the tag rule the build applied, made again from the tables (its report names it)
  let drop = null;
  try {
    const rule = JSON.parse(fs.readFileSync(path.join(o.tables, 'report.json'), 'utf8')).links.tags.dropped;
    if (rule) { const names = new Set(D.T.nodes.cols.find(c => c.name === 'name').v.map(s => s.toLowerCase())); drop = userTagRules(D.tags.filter((ts, i) => D.kym[i]), new Set(), names)[rule].tags; said.dropTags = { rule, tags: drop.size }; }
  } catch (e) { said.dropTags = { rule: null, why: String(e.message || e) }; }
  const V = tagVectors(D, drop);
  times.prep = Date.now() - t;
  const lay = {};
  // (each layout scaled, the four maps' far nodes pulled in, no two nodes left on one spot)
  const done = (name, P, extra) => {
    const L = scaled(P, n, { pull: name !== 'time', main: isMain });
    extra.separated = separate(L, n, isMain, o.seed);
    fs.writeFileSync(W(`lay-${name}.f32`), Buffer.from(L.buffer)); lay[name] = L; say(`  ${name}: ${JSON.stringify(extra)}`);
  };
  const have = name => !fresh(name, `lay-${name}.f32`) && (lay[name] = readF32Lay(W(`lay-${name}.f32`), n));
  // the neighbours the extra set is placed by (and the main nodes without a picture or a tag)
  let looksNear = null, tagsNear = null;
  const nearLooks = () => {
    if (looksNear) return looksNear;
    if (fresh('near', 'near-looks.txt')) {
      const t1 = Date.now();
      // (no extra picture, or no main one to be near: nothing to ask Python)
      if (!mainFp.length || !extraFp.length) fs.writeFileSync(W('near-looks.txt'), '');
      else {
        writeRows(W('looks-main'), mainFp, vec, E.dim); writeRows(W('looks-extra'), extraFp, vec, E.dim);
        py(Object.assign({ log: say }, o), ['near', '--main', W('looks-main.f32'), '--extra', W('looks-extra.f32'), '--out', W('near-looks.txt'), '--k', '5']);
      }
      times.nearLooks = Date.now() - t1;
    }
    return (looksNear = readNear(W('near-looks.txt')));
  };
  const nearTags = () => {
    if (tagsNear) return tagsNear;
    const t1 = Date.now();
    const mainT = [], rest = [];
    for (let i = 0; i < n; i++) if (V.S[i].some(x => V.df.get(x) >= 2)) (isMain[i] ? mainT : rest).push(i);
    tagsNear = tagNear(V, rest, mainT, 5);
    times.nearTags = Date.now() - t1;
    return tagsNear;
  };
  // (an extra node's neighbours in the main set: all of the kinds named, or with or the first kind it has)
  const extraNb = (i, which, or) => {
    const nb = [];
    for (const k of which) {
      if (k === 'net') for (let e = D.net.ro[i]; e < D.net.ro[i + 1]; e++) nb.push([D.net.nb[e], 1]);
      if (k === 'looks') for (const x of nearLooks().get(i) || []) nb.push(x);
      if (k === 'tags') for (const x of nearTags().get(i) || []) nb.push(x);
      if (or && nb.length) break;
    }
    return nb;
  };
  // ---- looks: UMAP of the main set's fingerprints (a set too small for UMAP: placed by its links alone)
  if (!have('looks')) {
    t = Date.now();
    if (mainFp.length >= MIN_UMAP && fresh('looks', 'umap-looks.f32')) {
      writeRows(W('looks-main'), mainFp, vec, E.dim);
      py(Object.assign({ log: say }, o), ['umap', '--in', W('looks-main.f32'), '--out', W('umap-looks'), '--metric', 'cosine', '--neighbors', '15', '--min-dist', '0.25', '--seed', String(o.seed)]);
    }
    const U = mainFp.length >= MIN_UMAP ? readF32(W('umap-looks')) : { keys: [], v: new Float32Array(0) }, P = new Float64Array(3 * n), hv = new Uint8Array(n);
    if (mainFp.length >= MIN_UMAP && (U.keys.length !== mainFp.length || U.keys.some((k, r) => +k !== mainFp[r]))) throw new Error('umap-looks: not the main set\'s pictures (run with --redo looks)');
    U.keys.forEach((k, r) => { const i = +k; for (let a = 0; a < 3; a++) P[3 * i + a] = U.v[3 * r + a]; hv[i] = 1; });
    // (the main nodes without a picture by their links among the main set; then the extra set by its pictures, or its tags)
    const pl = fillBoth(D, P, hv, isMain, i => extraNb(i, ['looks', 'tags'], true), o.seed);
    times.looks = Date.now() - t;
    done('looks', P, { umap: U.keys.length, placed: pl, ms: times.looks });
  }
  // ---- net and net_memes: the converter's own force layout of the network among the main set (net_memes: memes and types)
  for (const name of ['net', 'net_memes']) {
    if (have(name)) continue;
    t = Date.now();
    // (the force layout on the network's largest connected part: the nodes it leaves alone, unlinked or in a small part
    // of their own, would drift to the box's edge under its weak pull to the middle and make the box, which the studio
    // fits, many times the network's size; they are placed by their other links instead, below)
    const keep = i => isMain[i] && (name === 'net' || !HUBS.has(D.kind[i])), comp = largestPart(D, keep), idx = [], back = new Int32Array(n).fill(-1);
    for (let i = 0; i < n; i++) if (keep(i) && comp[i]) { back[i] = idx.length; idx.push(i); }
    const ea = [], eb = [];
    for (let k = 0; k < D.T.m; k++) if (NET_KINDS.has(D.kindE[k])) { const a = back[D.T.ea[k]], b = back[D.T.eb[k]]; if (a >= 0 && b >= 0 && a !== b) { ea.push(a); eb.push(b); } }
    const pos = idx.length > 1 ? NETC.layout(idx.length, Uint32Array.from(ea), Uint32Array.from(eb), { seed: o.seed }) : new Float32Array(3 * idx.length);
    const P = new Float64Array(3 * n), hv = new Uint8Array(n);
    idx.forEach((i, r) => { for (let a = 0; a < 3; a++) P[3 * i + a] = pos[3 * r + a]; hv[i] = 1; });
    const tl = Date.now() - t;
    const pl = fillBoth(D, P, hv, isMain, i => extraNb(i, ['net', 'looks', 'tags']), o.seed);
    times[name] = Date.now() - t;
    done(name, P, { nodes: idx.length, of: D.set.filter((x, i) => keep(i)).length, links: ea.length, layoutMs: tl, placed: pl, ms: times[name] });
  }
  // ---- tags: UMAP of the main set's tag vectors (rows with a tag on 2 or more entries)
  if (!have('tags')) {
    t = Date.now();
    const rows = [];
    for (let i = 0; i < n; i++) if (isMain[i] && V.S[i].some(x => V.df.get(x) >= 2)) rows.push(i);
    if (rows.length >= MIN_UMAP && fresh('tags', 'umap-tags.f32')) {
      const col = new Map(), lines = [];
      for (const i of rows) lines.push(i + ' ' + V.S[i].map(x => { if (!col.has(x)) col.set(x, col.size); return col.get(x) + ':' + V.idf.get(x).toFixed(5); }).join(' '));
      fs.writeFileSync(W('tags-main.txt'), lines.join('\n') + '\n');
      py(Object.assign({ log: say }, o), ['umap', '--in', W('tags-main.txt'), '--out', W('umap-tags'), '--metric', 'cosine', '--neighbors', '15', '--min-dist', '0.25', '--seed', String(o.seed)]);
    }
    const U = rows.length >= MIN_UMAP ? readF32(W('umap-tags')) : { keys: [], v: new Float32Array(0) }, P = new Float64Array(3 * n), hv = new Uint8Array(n);
    if (rows.length >= MIN_UMAP && (U.keys.length !== rows.length || U.keys.some((k, r) => +k !== rows[r]))) throw new Error('umap-tags: not the main set\'s tag rows (run with --redo tags)');
    U.keys.forEach((k, r) => { const i = +k; for (let a = 0; a < 3; a++) P[3 * i + a] = U.v[3 * r + a]; hv[i] = 1; });
    const pl = fillBoth(D, P, hv, isMain, i => extraNb(i, ['tags', 'looks'], true), o.seed);
    times.tags = Date.now() - t;
    done('tags', P, { umap: U.keys.length, placed: pl, ms: times.tags });
  }
  // ---- time
  if (!have('time')) {
    t = Date.now();
    const TL = timeline(D, isMain, last), pl = fillBoth(D, TL.P, TL.have, isMain, null, o.seed);
    times.time = Date.now() - t;
    said.lanes = TL.lanes; said.old = TL.old; said.unknown = TL.unknown;
    done('time', TL.P, { lanes: TL.lanes.map(L => `${L.id} ${L.n == null ? '' : L.n + ' from ' + L.median}`), old: TL.old, unknown: TL.unknown, last: TL.last, placed: pl, ms: times.time });
  }
  times.all = Date.now() - t0;
  return { D, lay, times, said, isMain };
}
const readF32Lay = (f, n) => { const b = fs.readFileSync(f); const L = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); if (L.length !== 3 * n) throw new Error(`${f}: not ${n} nodes (made from other tables: --redo all)`); return L; };

// the set's folder for tools/nets/convert.mjs: the tables with the layouts, the size and the year's colour; img/ linked
export function writeSet(out, tablesDir, R) {
  const { D, lay } = R, n = D.n;
  fs.mkdirSync(out, { recursive: true });
  const lines = fs.readFileSync(path.join(tablesDir, 'nodes.tsv'), 'utf8').split('\n').filter(l => l.trim());
  const head = lines[0].split('\t'), ci = head.indexOf('color');
  const add = [];
  for (const name of NAMES) for (const a of ['x', 'y', 'z']) add.push(name === 'looks' ? a : `${a}_${name}`);
  const outL = [head.concat(add, ['views_log_n']).join('\t')];
  for (let r = 1; r < lines.length; r++) {
    const c = lines[r].split('\t'), i = r - 1;
    if (c[0] !== D.id[i]) throw new Error(`nodes.tsv row ${r}: ${c[0]} is not ${D.id[i]}`);
    if (ci >= 0) c[ci] = yearColour(D.year[i], R.said && R.said.lastYear);
    for (const name of NAMES) for (let a = 0; a < 3; a++) c.push(NETK.f32(lay[name][3 * i + a]));
    const v = D.views[i];
    c.push(Number.isFinite(v) && v >= 0 ? NETK.f32(Math.round(Math.log10(1 + v) * 1000) / 1000) : '');
    outL.push(c.join('\t'));
  }
  fs.writeFileSync(path.join(out, 'nodes.tsv'), outL.join('\n') + '\n');
  // (a hard link: no copy of 1.2 GB of pictures, and a file to the converter, as a symbolic link is not; a copy where the
  // two folders are on different disks, with the source's time. A file already there is kept only when it is the same file
  // (the same inode), or such a copy (the same size and time); any other, a table or picture of another run, is replaced:
  // the new link or copy made under a name of its own, then renamed over it)
  const st = { linked: 0, kept: 0, replaced: 0 };
  let seq = 0;
  const link = (a, b) => {
    const sa = fs.statSync(a);
    let sb = null;
    try { sb = fs.statSync(b); } catch (e) { /* none yet */ }
    if (sb && ((sb.ino === sa.ino && sb.dev === sa.dev) || (sb.size === sa.size && Math.abs(sb.mtimeMs - sa.mtimeMs) < 1 && sb.nlink === 1))) { st.kept++; return; }
    const t = `${b}.${process.pid}-${++seq}.part`;
    try { fs.linkSync(a, t); } catch (e) { fs.copyFileSync(a, t); fs.utimesSync(t, sa.atime, sa.mtime); }
    fs.renameSync(t, b);
    if (sb) st.replaced++; else st.linked++;
  };
  link(path.join(tablesDir, 'edges.tsv'), path.join(out, 'edges.tsv'));
  fs.writeFileSync(path.join(out, 'config.json'), JSON.stringify(CONFIG, null, 2) + '\n');
  // (build.mjs's "; no layout yet." no longer true: its sentence ended there)
  const desc = fs.readFileSync(path.join(tablesDir, 'data_description.txt'), 'utf8').trim().replace(/[;.]? no layout yet\.$/i, '.') +
    ` Layouts (tools/nets/memes/layouts.mjs): x y z, the pictures alike (looks, CLIP fingerprints by UMAP); net, the network of mentions, series and origins with its hubs; net_memes, the same without the hubs; tags, the tag map; time, the years across, the views up, the origins in lanes. Colour: the year; size: the views (log). set_c: main (pages read and the hubs they name), extra (the list's entries without a page).\n`;
  fs.writeFileSync(path.join(out, 'data_description.txt'), desc);
  let pics = 0, stale = 0;
  const src = path.join(tablesDir, 'img');
  if (fs.existsSync(src)) {
    fs.mkdirSync(path.join(out, 'img'), { recursive: true });
    const names = fs.readdirSync(src), now = new Set(names);
    for (const f of names) { link(path.join(src, f), path.join(out, 'img', f)); pics++; }
    // (a picture of an earlier run that the tables no longer name: left, as the converter reads only the pictures named)
    for (const f of fs.readdirSync(path.join(out, 'img'))) if (!now.has(f) && !f.endsWith('.part')) stale++;
  }
  return { rows: lines.length - 1, cols: head.length + add.length + 1, pics, files: st, stale };
}

if (process.argv[1] && path.resolve(process.argv[1]) === SELF) {
  const A = process.argv.slice(2), arg = (k, d) => { const i = A.indexOf(k); return i >= 0 ? A[i + 1] : d; };
  const o = { tables: arg('--tables'), fp: arg('--fp'), work: arg('--work'), out: arg('--out'), python: arg('--python', path.join(os.homedir(), 'memes', 'venv', 'bin', 'python')),
    seed: +arg('--seed', 1), redo: new Set(String(arg('--redo', '')).split(',').filter(Boolean)), log: s => console.log(s) };
  if (!o.tables || !o.fp || !o.work || !o.out) { console.log('usage: node tools/nets/memes/layouts.mjs --tables <dir> --fp <clip.f32> --work <dir> --out <dir> [--python <path>] [--seed 1] [--redo looks,near,net,net_memes,tags,time,all]'); process.exit(2); }
  for (const d of [o.work, o.out]) if (insideRepo(d)) { console.log(`${d} lies inside the repository: the meme data never goes into it`); process.exit(2); }
  try {
    const R = await layouts(o);
    const W = writeSet(o.out, o.tables, R);
    fs.writeFileSync(path.join(o.work, 'layouts.json'), JSON.stringify({ times: R.times, said: R.said }, null, 1) + '\n');
    console.log(`written ${o.out}: nodes.tsv (${W.rows} rows, ${W.cols} columns), edges.tsv, config.json, data_description.txt, img/ (${W.pics} pictures; edges.tsv and the pictures as links: ${W.files.linked} new, ${W.files.kept} kept, ${W.files.replaced} replaced${W.stale ? `; ${W.stale} of an earlier run no longer named, left` : ''}); times ${JSON.stringify(R.times)}`);
  } catch (e) { console.log(String(e && e.stack || e)); process.exit(1); }
}
