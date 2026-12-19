// ================================================================ NETWORKS ==
// Small World (the owner, 2 December 2026: "max creativity and make it a fun game too"; docs/agents/studio.md, "Networks").
// A network is an item of kind n (no place, no holder of its own, as a sequence has none):
//   { name, near, hold, fill, beat, weave, shortcut, nodes: [stand-ins' ids], start?, board?, arch?, bench?, on?, locked? }
// Its nodes are the people who walked through its arch (a trigger cube) and are not on its bench (another), and its
// stand-ins (objects, shapes or empties: lantern-keepers), shown so that people + stand-ins = max(people, fill), 12 at most.
// Two nodes whose middles stay within near (m, along the floor) for hold (s) get a thread. Islands (connected groups) take
// colours; the node with the most threads wears a crown; a spark runs along the threads one hop a beat; in a game each node
// may add one shortcut to a node at least 3 hops away (or on another island).
// What goes to the room (the owner's rule for a scene that opts in by holding a network, said on the arch's sign): one
// outcome a network, nr.<id> in the studio's state() beside qr. and pr.: { g, at, pn?, nodes, links: [[a, b, t, s]], best? }
// (the game's number and start, the stone's press it took, the node list: '@' + a member id or an item id, never a name; the
// threads: two node ids, the room moment it formed, 1 for a shortcut; the room's best). Written by ONE device, the referee
// (the lowest member id among the headsets at the station; outside a room this device), at most 4 times a second; Forget
// writes it from any device. Never in layout.json, Undo, the draft or a log line. Every phase of a game is a function of
// its start and the threads (netDerive, netPhase), so every device, a late joiner too, shows the same. Nothing else is sent:
// positions are presence's, each person's red "far" marks, the sounds and the drawing are each device's own.
const NET_MAX = 12, NET_LINKS = 66, NET_ON_MAX = 16, NET_EV = ['link', 'merge', 'one', 'count', 'spark', 'hop', 'far', 'end'];
const NET_NODE_KINDS = RECS.kindsWith('netNode'), NET_BOARD_KINDS = RECS.kindsWith('netBoard');
// (ms: the count, the spark's tail after its last hop (its result read on the board: about 5 s) and its longest spread, the
// end's constellation, its rise and settle, the referee's writes at most every 250 ms, a moment an event still fires within
// (a late frame or a late joiner: no older), the weave's end after one world)
const NET_COUNT = 3000, NET_TAIL = 5000, NET_SPARK_MAX = 15000, NET_END = 20000, NET_RISE = 2000, NET_WRITE = 250, NET_LATE = 1500, NET_ONE = 5000;
const NET_CHEST = 1.3, NET_SKY = 2.3, NET_HOP = 0.7, NET_SKY_R = 1.4, NET_SKY_RING = 0.3, NET_RING_Y = 0.036, NET_RING_R = 0.3, NET_BAND = 0.055, NET_GAP = 0.15;
// (the meshes' room: every network a scene may hold (LIMITS.n); a node's ring, a band a thread (11 at most), the spark's flare
// and the one-world flare)
const NET_RINGS = LIMITS.n * NET_MAX * (NET_MAX + 3), NET_LINES = LIMITS.n * NET_LINKS;
const NET_PAL = ['#46d9ff', '#ff6b8b', '#ffd166', '#7ae582', '#b388ff', '#ff9f43', '#4dd0e1', '#f78fb3', '#c5e1a5', '#90caf9', '#ffab91', '#e6ee9c'];
const NET_PENTA = [0, 2, 4, 7, 9], NET_BASE = 261.63;   // (C major pentatonic from middle C)
const NET_NONE = Object.freeze([]);
// rev: the items' revision the list was made at; root and its four instanced meshes (made once); log: what fired here
// (tests); me, ref: a test's pretend own node id and referee ('' nobody; null: as worked out); chimes: asked for here
const NET = { rev: -1, list: [], root: null, rings: null, threads: null, sparks: null, crown: null, log: [], me: null, ref: null, chimes: 0, heard: 0, said: '' };
Object.assign(STU, { nr: new Map() });
// (ms: the room's clock; the tests set their own, as trgClock)
let netClock = () => behNow();
const netRec = id => { const n = STU.items.get(id); return n && n.kind === 'n' ? n : null; };
const netItems = () => { if (NET.rev !== STU.rev) { NET.rev = STU.rev; NET.list = [...STU.items.values()].filter(n => n.kind === 'n'); } return NET.list; };
const netLog = (ev, d) => { NET.log.push([ev, d]); if (NET.log.length > 200) NET.log.shift(); };

// ---------------------------------------------------------------- the record --
// an event's entries: { ev, on, what, clip?, how } (what a cube's entry starts: a clip, a sound, a recorded path or a motion,
// once or stop); one that is not one dropped, one a network per event, item and what, 16 at most
function normNetOn(list) {
  const out = [], seen = new Set();
  for (const e of list) {
    if (out.length >= NET_ON_MAX) break;
    if (!e || typeof e !== 'object' || Array.isArray(e) || !NET_EV.includes(e.ev) || !okId(e.on) || !SEQ_RUN.includes(e.what)) continue;
    const how = e.how === undefined ? 'once' : e.how;
    if (how !== 'once' && how !== 'stop') continue;
    const r = { ev: e.ev, on: e.on, what: e.what };
    if (e.what === 'clip' && how !== 'stop') { if (typeof e.clip !== 'string' || !e.clip.trim()) continue; r.clip = e.clip.slice(0, 120); }
    r.how = how;
    const k = r.ev + '|' + r.on + '|' + r.what;
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(r);
  }
  return out;
}
// the record (null: a bad one). Numbers held at their limits and rounded; ids that are not ids, or the network's own,
// dropped from nodes (12 at most, each once); a named start, board, arch or bench that is not an id makes it bad
function normNet(x, name, self) {
  const has = k => x[k] !== undefined && x[k] !== null;
  const num = (k, d, lo, hi, rd) => (!has(k) ? d : fin(x[k]) ? rd(clamp(x[k], lo, hi)) : null);
  const r = { name: name('Network') };
  r.near = num('near', 1.1, 0.3, 3, r2); r.hold = num('hold', 1.5, 0.3, 10, r2); r.fill = num('fill', 8, 0, NET_MAX, Math.round);
  r.beat = num('beat', 1.2, 0.4, 4, r2); r.weave = num('weave', 45, 10, 300, Math.round); r.shortcut = num('shortcut', 25, 5, 120, Math.round);
  if (has('nodes')) { if (!Array.isArray(x.nodes)) return null; r.nodes = [...new Set(x.nodes.filter(i => okId(i) && i !== self))].slice(0, NET_MAX); } else r.nodes = [];
  for (const k of ['start', 'board', 'arch', 'bench']) if (has(k)) { if (!okId(x[k]) || x[k] === self) return null; r[k] = x[k]; }
  if (has('on')) { if (!Array.isArray(x.on)) return null; const l = normNetOn(x.on); if (l.length) r.on = l; }
  return lockOf(x, r);
}
// what each field may name, by item kind (a layout drops what names an item it lacks or one of the wrong kind: netLayoutTidy)
const NET_CUBE = RECS.kindsWith('netCube');   // (an arch and a bench: records.js, CAN; made once, read only)
const netKinds = k => (k === 'nodes' ? NET_NODE_KINDS : k === 'start' ? PRESS_KINDS : k === 'board' ? NET_BOARD_KINDS : NET_CUBE);
function netLayoutTidy(rec, kinds) {
  rec.nodes = rec.nodes.filter(i => NET_NODE_KINDS.includes(kinds.get(i)));
  for (const k of ['start', 'board', 'arch', 'bench']) if (rec[k] && !netKinds(k).includes(kinds.get(rec[k]))) delete rec[k];
  if (rec.on) { const l = rec.on.filter(e => PLAY_KINDS[e.what].includes(kinds.get(e.on))); if (l.length) rec.on = l; else delete rec.on; }
}
// a node's id: '@' and a member id (a person), or an item's id (a stand-in)
const netNodeId = s => typeof s === 'string' && (okId(s) || /^@[A-Za-z0-9_.:-]{1,48}$/.test(s));
// the room's outcome (null: not one). Fields in this order; nodes each once, 12 at most; a link naming a node not in the
// list, itself, a time that is not one or s other than 0 or 1 dropped, each pair once (a < b), 66 at most
function normNr(v) {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return null;
  if (!Number.isInteger(v.g) || v.g < 0 || !fin(v.at) || v.at < 0 || !Array.isArray(v.nodes) || !Array.isArray(v.links)) return null;
  if (v.pn !== undefined && (!Number.isInteger(v.pn) || v.pn < 0)) return null;
  if (v.best !== undefined && (!Number.isInteger(v.best) || v.best < 0 || v.best > 99)) return null;
  const nodes = [...new Set(v.nodes.filter(netNodeId))].slice(0, NET_MAX), on = new Set(nodes), seen = new Set(), links = [];
  for (const l of v.links) {
    if (links.length >= NET_LINKS) break;
    if (!Array.isArray(l) || l.length !== 4) continue;
    let a = l[0], b = l[1];
    if (!on.has(a) || !on.has(b) || a === b || !fin(l[2]) || l[2] < 0 || (l[3] !== 0 && l[3] !== 1)) continue;
    if (a > b) { const c = a; a = b; b = c; }
    const k = a + ' ' + b;
    if (seen.has(k)) continue;
    seen.add(k);
    links.push([a, b, Math.round(l[2]), l[3]]);
  }
  const r = { g: v.g, at: Math.round(v.at) };
  if (v.pn !== undefined) r.pn = v.pn;
  r.nodes = nodes; r.links = links;
  if (v.best !== undefined) r.best = v.best;
  return r;
}

// ------------------------------------------------------------- the graph --
// links (as derived: { a, b, t, s } by node index) with t before T, as an adjacency matrix (N by N)
function netAdj(N, links, T) {
  const A = new Uint8Array(N * N);
  for (const l of links) if (l.t < T) A[l.a * N + l.b] = A[l.b * N + l.a] = 1;
  return A;
}
// hops from s to each node (-1: not reached), neighbours taken in index order (so every device draws the same route), and
// each one's parent on that route
function netBfs(A, N, s) {
  const d = new Int8Array(N).fill(-1), par = new Int8Array(N).fill(-1), q = [s];
  if (s < 0 || s >= N) return { d, par, h: 0, n: 0 };
  d[s] = 0;
  let h = 0, n = 1;
  for (let k = 0; k < q.length; k++) {
    const u = q[k];
    for (let v = 0; v < N; v++) if (A[u * N + v] && d[v] < 0) { d[v] = d[u] + 1; par[v] = u; q.push(v); n++; if (d[v] > h) h = d[v]; }
  }
  return { d, par, h, n };
}
// every pair's hops (-1: on another island)
function netHops(A, N) {
  const H = new Int8Array(N * N);
  for (let i = 0; i < N; i++) H.set(netBfs(A, N, i).d, i * N);
  return H;
}
// islands by union-find: each node's island, numbered by its lowest node index (so a colour stays with the older nodes)
function netComps(A, N) {
  const p = new Int8Array(N);
  for (let i = 0; i < N; i++) p[i] = i;
  const f = i => { while (p[i] !== i) { p[i] = p[p[i]]; i = p[i]; } return i; };
  for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) if (A[i * N + j]) { const a = f(i), b = f(j); if (a !== b) p[Math.max(a, b)] = Math.min(a, b); }
  const c = new Int8Array(N), roots = new Set();
  for (let i = 0; i < N; i++) { c[i] = f(i); roots.add(c[i]); }
  return { c, n: roots.size };
}
// the moment the threads formed before T first made the N nodes one island (-1: never)
function netOneAt(N, links, T) {
  if (N < 2) return -1;
  const p = new Int8Array(N), f = i => { while (p[i] !== i) i = p[i] = p[p[i]]; return i; };
  for (let i = 0; i < N; i++) p[i] = i;
  let n = N;
  for (const l of links.filter(x => x.t < T).sort((x, y) => x.t - y.t)) { const a = f(l.a), b = f(l.b); if (a !== b) { p[Math.max(a, b)] = Math.min(a, b); if (--n === 1) return l.t; } }
  return -1;
}
// the network's game as the room's outcome and its record make it (made again only when either changes): its nodes,
// threads, islands, degrees and hub; with a game its moments (at: the count; s1: the first spark; x1: the shortcuts; s2:
// the second spark; e: the end; done: back to the people), each spark's start, hops and route, who is far from whom in the
// woven web, the shortcuts made, the timeline of events and this game's best. The weave ends 5 s after one world (the
// thread that made it), and with nobody 3 hops from anybody (no shortcut possible) the shortcuts and the second spark are
// skipped (skip: the second spark is the first)
function netDerive(it) {
  const cur = STU.nr.get(it.id) || null, rec = it.rec;
  if (it.nd && it.nd.cur === cur && it.nd.rec === rec) return it.nd;
  const nodes = cur ? cur.nodes : NET_NONE, N = nodes.length, idx = new Map();
  nodes.forEach((n, i) => idx.set(n, i));
  const links = (cur ? cur.links : NET_NONE).map(l => ({ a: idx.get(l[0]), b: idx.get(l[1]), t: l[2], s: l[3] }));
  const D = { cur, rec, nodes, N, idx, links, at: cur ? cur.at : 0, g: cur ? cur.g : 0, best: cur && cur.best !== undefined ? cur.best : -1 };
  const A = D.adj = netAdj(N, links, Infinity), C = netComps(A, N);
  D.comp = C.c; D.ncomp = C.n;
  D.deg = new Int8Array(N);
  for (const l of links) { D.deg[l.a]++; D.deg[l.b]++; }
  D.hub = -1;
  for (let i = 0; i < N; i++) if (D.deg[i] > 0 && (D.hub < 0 || D.deg[i] > D.deg[D.hub] || (D.deg[i] === D.deg[D.hub] && nodes[i] < nodes[D.hub]))) D.hub = i;
  D.tl = [];
  if (D.at && N) {
    const beat = rec.beat * 1000;
    const w1 = D.at + NET_COUNT + rec.weave * 1000;
    D.one = netOneAt(N, links, w1);
    D.s1 = D.one >= 0 ? Math.max(D.at + NET_COUNT, Math.min(w1, D.one + NET_ONE)) : w1;
    const A1 = netAdj(N, links, D.s1), deg1 = new Int8Array(N);
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) deg1[i] += A1[i * N + j];
    // (the spark's start: the least-linked node that has a thread, ties the lowest id; nobody linked: the lowest id)
    let s = -1;
    for (let i = 0; i < N; i++) { const ok = deg1[i] > 0 || !deg1.some(v => v > 0); if (ok && (s < 0 || deg1[i] < deg1[s] || (deg1[i] === deg1[s] && nodes[i] < nodes[s]))) s = i; }
    D.start = s;
    D.sp1 = netBfs(A1, N, s);
    D.L1 = Math.min(NET_SPARK_MAX, (D.sp1.h + 1) * beat) + NET_TAIL;
    D.far = netHops(A1, N);   // (the woven web's hops: the shortcuts' test)
    D.skip = !D.far.some(h => h < 0 || h >= 3);
    D.x1 = D.s1 + D.L1; D.s2 = D.x1 + (D.skip ? 0 : rec.shortcut * 1000);
    D.sc = new Uint8Array(N);   // (the nodes with a shortcut)
    for (const l of links) if (l.s) D.sc[l.a] = D.sc[l.b] = 1;
    D.sp2 = D.skip ? D.sp1 : netBfs(netAdj(N, links, D.s2), N, s);
    D.L2 = D.skip ? 0 : Math.min(NET_SPARK_MAX, (D.sp2.h + 1) * beat) + NET_TAIL;
    D.e = D.s2 + D.L2; D.done = D.e + NET_END;
    // (this game's best: the fewest hops of a spark that reached every node, two nodes at least)
    D.bestNew = -1;
    for (const S of [D.sp1, D.sp2]) if (N >= 2 && S.n === N && (D.bestNew < 0 || S.h < D.bestNew)) D.bestNew = S.h;
    // the timeline: the count (and its ticks), each spark and its hops, the shortcuts, the end
    D.tl.push([D.at, 'count', 3], [D.at + 1000, 'tick', 2], [D.at + 2000, 'tick', 1], [D.s1, 'spark', 1]);
    for (let h = 1; h <= D.sp1.h; h++) D.tl.push([D.s1 + h * beat, 'hop', h]);
    if (!D.skip) {
      D.tl.push([D.x1, 'far', 0], [D.s2, 'spark', 2]);
      for (let h = 1; h <= D.sp2.h; h++) D.tl.push([D.s2 + h * beat, 'hop', -h]);
    }
    D.tl.push([D.e, 'end', 0]);
    D.lay = null;   // (the constellation: made as the end begins, netLayout)
  }
  return (it.nd = D);
}
// is node i far from node me in the shortcut phase (3 hops or more in the woven web, or on another island, neither with a
// shortcut yet: its ring red for me)
const netFarOf = (D, me, i) => me !== undefined && me !== i && !D.sc[me] && !D.sc[i] && (D.far[me * D.N + i] < 0 || D.far[me * D.N + i] >= 3);
// where a game is at room moment Tr: 'idle' (no game, or over: threads still form, the quiet mode), 'count', 'weave',
// 'spark', 'shortcut', 'spark2' or 'end'
function netPhase(D, Tr) {
  if (!D.at || !D.N) return 'idle';
  if (Tr < D.at + NET_COUNT) return 'count';
  if (Tr < D.s1) return 'weave';
  if (Tr < D.x1) return 'spark';
  if (Tr < D.s2) return 'shortcut';
  if (Tr < D.e) return 'spark2';
  if (Tr < D.done) return 'end';
  return 'idle';
}
// the constellation: each node's place in the sky (x, z about its middle), a pure function of the outcome (the same on
// every device): the hub in the middle, the others on rings by their hops from it (NET_HOP apart, the outermost at most
// NET_SKY_R: about 2.8 m across), each ring's nodes spread evenly by angle in the order of a walk down the spark-like tree
// from the hub (neighbours in index order, so a node's children sit together) and turned to sit by their parents, so threads
// cross little; the nodes of other islands from the ring outside on, island by island, each from its lowest node. Made once as the end begins (D.lay)
function netLayout(D) {
  if (D.lay) return D.lay;
  const N = D.N, x = new Float64Array(N), z = new Float64Array(N), dep = new Int8Array(N).fill(-1), par = new Int8Array(N).fill(-1), order = [];
  if (!N) return (D.lay = { x, z, k: 1 });
  const c = D.hub >= 0 ? D.hub : 0, T = netBfs(D.adj, N, c);
  // (the walk: depth first down the tree, children in index order)
  const walk = (r, B, d0) => {
    const st = [r];
    while (st.length) {
      const u = st.pop();
      dep[u] = d0 + B.d[u]; order.push(u);
      for (let v = N - 1; v >= 0; v--) if (B.par[v] === u && B.d[v] === B.d[u] + 1) { par[v] = u; st.push(v); }
    }
  };
  walk(c, T, 0);
  // (other islands: one ring outside, each island walked from its lowest node)
  for (let i = 0; i < N; i++) if (dep[i] < 0) walk(i, netBfs(D.adj, N, i), T.h + 1);
  let top = 0;
  for (let i = 0; i < N; i++) if (dep[i] > top) top = dep[i];
  const sp = top ? Math.min(NET_HOP, NET_SKY_R / top) : NET_HOP, ang = new Float64Array(N);
  for (let h = 1; h <= top; h++) {
    const ring = order.filter(i => dep[i] === h), n = ring.length;
    if (!n) continue;
    // (turned so the ring's nodes sit by their parents on the ring inside: the mean of the angles between)
    let sx = 0, sz = 0;
    ring.forEach((i, k) => { if (par[i] >= 0 && dep[par[i]] > 0) { const a = ang[par[i]] - 2 * Math.PI * k / n; sx += Math.cos(a); sz += Math.sin(a); } });
    const ph = sx || sz ? Math.atan2(sz, sx) : -Math.PI / 2;
    ring.forEach((i, k) => { ang[i] = ph + 2 * Math.PI * k / n; x[i] = Math.cos(ang[i]) * sp * h; z[i] = Math.sin(ang[i]) * sp * h; });
  }
  // (k: the sky rings' and bands' size, shrunk with the spacing (a deep web's rings closer than NET_HOP, or a crowded ring) so
  // no two nodes' outermost bands come nearer than a fifth of their reach; made here once, never a frame)
  let k = 1;
  for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
    const d = Math.hypot(x[i] - x[j], z[i] - z[j]), r = 1.2 * NET_SKY_RING * (2 * NET_RING_R + NET_BAND * (D.deg[i] + D.deg[j]));
    if (d < r * k) k = Math.max(0.05, d / r);
  }
  return (D.lay = { x, z, k });
}

// --------------------------------------------------------------- the nodes --
// the stand-ins shown: those the outcome names as nodes; with no outcome yet, the first fill of them
function netKeepers(it) {
  const cur = STU.nr.get(it.id), rec = it.rec, ok = i => { const t = STU.items.get(i); return !!t && NET_NODE_KINDS.includes(t.kind); };
  if (cur) return rec.nodes.filter(i => ok(i) && cur.nodes.includes(i));
  return rec.nodes.filter(ok).slice(0, Math.min(rec.fill, NET_MAX));
}
// in triggerStep with the sequences and the presses: the stand-ins not shown are hidden (one more source of the cubes' rule,
// always the last: a network decides its own stand-ins)
function netShowHide(S, H) {
  for (const it of netItems()) {
    const R = it.nt || (it.nt = netRt());
    if (R.kRec !== it.rec || R.kCur !== STU.nr.get(it.id)) { R.kRec = it.rec; R.kCur = STU.nr.get(it.id); R.kHide = it.rec.nodes.filter(i => !netKeepers(it).includes(i)); }
    for (const i of R.kHide) if (enteredLater(R.src, H.get(i))) H.set(i, R.src);
  }
}
// the network's own runtime here (never sent): the referee's linger timers and who walked through the arch; the nodes'
// places this frame; the colours shown; the events seen; the crown's hop
function netRt() {
  const v = () => Array.from({ length: NET_MAX }, () => new THREE.Vector3());
  return { src: { id: '', since: 1e15, cut: false }, kRec: null, kCur: null, kHide: NET_NONE, tm: new Map(), keys: null, keyN: null, inn: new Map(), wAt: -1e9, clrAt: 0, nl: 0,
    gp: v(), top: v(), have: new Uint8Array(NET_MAX), col: Array.from({ length: NET_MAX }, () => new THREE.Color()), colId: [], swell: new Float64Array(NET_MAX),
    ev: null, oneAt: -1e9, cT: -1, crown: { i: -1, from: new THREE.Vector3(), at: -1e9, p: new THREE.Vector3(), seen: false } };
}
// this device's own node ('@' and its member id; outside a room '@me'), or a test's
const netMe = () => { if (NET.me !== null) return NET.me; const m = behMe(); if (NET.meSrc !== m) { NET.meSrc = m; NET.meId = '@' + m; } return NET.meId; };
// the head of node n ('@' and its member id) among the heads, without making a string a frame
function netHead(hs, n) {
  for (let k = 0; k < hs.length; k++) { const id = hs[k].id; if (n.length === id.length + 1 && n.endsWith(id)) return hs[k]; }
  return null;
}
// the referee: the lowest member id among the headsets at the station (pretend heads never count); outside a room this
// device; nobody ('') when no headset is there
function netReferee(hs) {
  if (NET.ref !== null) return NET.ref;
  if (!behStation()) return behMe();
  const fake = Array.isArray(BEH.fake) ? BEH.fake : NET_NONE;
  let r = '';
  for (const h of hs) if (!fake.some(f => f.id === h.id) && (!r || h.id < r)) r = h.id;
  return r;
}
// each node's place this frame into R (gp: on the floor, its middle; top: where its crown sits); have[i] 0 where it is not
// here (a person whose head this device has not heard for 2 s: the shell's heads() leaves those out; a stand-in hidden)
function netPlaces(it, D, hs) {
  const R = it.nt;
  for (let i = 0; i < D.N; i++) {
    const n = D.nodes[i];
    R.have[i] = 0;
    if (n[0] === '@') {
      const h = netHead(hs, n);
      if (h) { R.gp[i].set(h.p.x, 0, h.p.z); R.top[i].set(h.p.x, h.p.y + 0.32, h.p.z); R.have[i] = 1; }
    } else {
      const t = STU.items.get(n);
      // (one look a frame: the top's x and z are the middle's)
      if (t && t.shown && !t.notHere) { itemTopInto(t, R.top[i], false); R.gp[i].set(R.top[i].x, 0, R.top[i].z); R.top[i].y += 0.22; R.have[i] = 1; }
    }
  }
}

// ------------------------------------------------------------- the referee --
// the people who are in now: through the arch (any head inside it; without an arch, anyone at the station) and not on the
// bench (a head inside it is out, until it walks through the arch again); the order they came in. The people the outcome
// names are in already (a referee taking over knows them so); one not heard for 10 s is out
// (the arch and the bench are looked at every frame, netGate, so a head that passes through the arch between two writes
// still counts; nothing made there). An arch or a bench switched off by another cube (c.on false) lets nobody in or out
function netGate(it, hs, nodes, Tr) {
  const R = it.nt, arch = STU.items.get(it.rec.arch), bench = STU.items.get(it.rec.bench);
  const A = arch && arch.kind === 'c' ? arch : null, B = bench && bench.kind === 'c' ? bench : null;
  for (const n of nodes) if (n[0] === '@' && !R.inn.has(n)) R.inn.set(n, Tr);
  for (const h of hs) {
    const id = '@' + h.id;
    if (B && B.on !== false && inCube(B.rec, h.p)) R.inn.delete(id);
    else if (R.inn.has(id) || !A || (A.on !== false && inCube(A.rec, h.p))) R.inn.set(id, Tr);
  }
}
function netPeople(it, hs, nodes, Tr) {
  const R = it.nt;
  netGate(it, hs, nodes, Tr);
  for (const [id, t] of [...R.inn]) if (Tr - t > 10000) R.inn.delete(id);
  return [...R.inn.keys()];
}
// the referee's step: the stone's new press starts a game; the nodes (frozen from the first spark to the end); threads where
// two nodes have lingered; the room's best. Timers every frame; a write at most every 250 ms
function netReferee1(it, D, hs, Tr) {
  const R = it.nt, rec = it.rec, cur = D.cur, ph = netPhase(D, Tr);
  // (linger: each pair of nodes here within near, since when (room ms); a pair apart by near + 15 cm forgets)
  if (R.keyN !== D.nodes) { R.keyN = D.nodes; R.keys = []; for (let i = 0; i < D.N; i++) for (let j = i + 1; j < D.N; j++) { const a = D.nodes[i], b = D.nodes[j]; R.keys.push(a < b ? a + ' ' + b : b + ' ' + a); } for (const k of [...R.tm.keys()]) if (!R.keys.includes(k)) R.tm.delete(k); }
  let k = 0;
  for (let i = 0; i < D.N; i++) for (let j = i + 1; j < D.N; j++, k++) {
    if (!R.have[i] || !R.have[j]) { R.tm.delete(R.keys[k]); continue; }
    const d = Math.hypot(R.gp[i].x - R.gp[j].x, R.gp[i].z - R.gp[j].z);
    if (d <= rec.near) { if (!R.tm.has(R.keys[k])) R.tm.set(R.keys[k], Tr); } else if (d > rec.near + NET_GAP) R.tm.delete(R.keys[k]);
  }
  // (the threads cleared since the last look, by a new game or Forget from any device: lingering counts again from now)
  const nl = cur ? cur.links.length : 0;
  if (!nl && R.nl) R.clrAt = Tr;
  R.nl = nl;
  if (Tr - R.wAt < NET_WRITE) { netGate(it, hs, D.nodes, Tr); return; }
  let g = cur ? cur.g : 0, at = cur ? cur.at : 0, pn = cur && cur.pn !== undefined ? cur.pn : -1, nodes = D.nodes, links = cur ? cur.links : NET_NONE, best = cur && cur.best !== undefined ? cur.best : -1, ch = !cur;
  // (a new press of the stone, not during a game: a game from its moment, the threads cleared; an old one only remembered)
  const stone = rec.start && STU.items.get(rec.start), st = stone && PRESS_KINDS.includes(stone.kind) ? STU.pr.get(rec.start) : null;
  if (st && st.n !== pn) {
    pn = st.n; ch = true;
    if ((ph === 'idle' || ph === 'end') && Tr - st.at < 10000) { g++; at = Math.min(st.at, Tr); links = NET_NONE; }
  }
  const phNow = at !== (cur ? cur.at : 0) ? 'count' : ph, frozen = phNow === 'spark' || phNow === 'shortcut' || phNow === 'spark2' || phNow === 'end';
  if (!frozen) {
    // (the nodes: people first as they came, 12 at most, then the stand-ins to make up fill; the order kept for those staying)
    const ppl = netPeople(it, hs, nodes, Tr).slice(0, NET_MAX), want = Math.max(0, Math.min(rec.fill, NET_MAX) - ppl.length);
    const keep = rec.nodes.filter(i => { const t = STU.items.get(i); return !!t && NET_NODE_KINDS.includes(t.kind); }).slice(0, want);
    const all = new Set(ppl.concat(keep)), nn = nodes.filter(n => all.has(n));
    for (const n of ppl.concat(keep)) if (!nn.includes(n)) nn.push(n);
    if (nn.length !== nodes.length || nn.some((n, i) => n !== nodes[i])) { nodes = nn; const s = new Set(nn); links = links.filter(l => s.has(l[0]) && s.has(l[1])); ch = true; }
  }
  // (threads: free outside a game and while weaving; while shortcutting only shortcuts, each node one, to a node 3 hops away
  // or more in the woven web or on another island; none while counting, sparking or at the end)
  if (phNow === 'idle' || phNow === 'weave' || phNow === 'shortcut') {
    const has = new Set(links.map(l => l[0] + ' ' + l[1])), sc = new Set();
    if (phNow === 'shortcut') for (const l of links) if (l[3]) { sc.add(l[0]); sc.add(l[1]); }
    // (lingering counts only from the phase's start: the weave's, the shortcuts', the end of the last game, the threads last
    // cleared (a new game, Forget): two who stood together all along are joined a hold after it, never before it)
    const from = Math.max(R.clrAt, phNow === 'weave' ? D.at + NET_COUNT : phNow === 'shortcut' ? D.x1 : D.at ? D.done : 0);
    let add = null;
    for (const [key, t0] of R.tm) {
      const since = Math.max(t0, from);
      if (Tr - since < rec.hold * 1000 || has.has(key)) continue;
      const [a, b] = key.split(' ');
      if (!nodes.includes(a) || !nodes.includes(b)) continue;
      let s = 0;
      if (phNow === 'shortcut') {
        const i = D.idx.get(a), j = D.idx.get(b);
        if (i === undefined || j === undefined || sc.has(a) || sc.has(b)) continue;
        const h = D.far ? D.far[i * D.N + j] : -1;
        if (h >= 0 && h < 3) continue;
        sc.add(a); sc.add(b); s = 1;
      }
      (add || (add = [])).push([a, b, Math.round(since + rec.hold * 1000), s]);
      has.add(key);
    }
    if (add) { links = links.concat(add).slice(0, NET_LINKS); ch = true; }
  }
  // (the room's best, as the end begins)
  if (ph === 'end' && D.bestNew >= 0 && (best < 0 || D.bestNew < best)) { best = D.bestNew; ch = true; }
  if (!ch) return;
  const v = normNr(Object.assign({ g, at, nodes, links }, pn >= 0 ? { pn } : {}, best >= 0 ? { best } : {}));
  if (!v || (cur && JSON.stringify(v) === JSON.stringify(cur))) return;
  STU.nr.set(it.id, v); R.wAt = Tr;
  netLog('write', { id: it.id, g: v.g, nodes: v.nodes.length, links: v.links.length });
  dirty();
}
// Forget (the network's card; anyone, any device): the threads cleared and a game under way ended; the nodes and the best kept
function netForget(id) {
  const it = netRec(id);
  if (!it || editLocked()) return false;
  const cur = STU.nr.get(id) || { g: 0, at: 0, nodes: [], links: [] };
  const v = normNr(Object.assign({}, cur, { at: 0, links: [] }));
  if (!v) return false;
  STU.nr.set(id, v); netLog('forget', { id });
  dirty();
  return true;
}

// ---------------------------------------------------------------- events --
// each node's own note (its place in the node list on the pentatonic set), k steps higher
const netHz = (i, k) => { const s = (i % 7) + (k || 0); return NET_BASE * Math.pow(2, (12 * Math.floor(s / 5) + NET_PENTA[s % 5]) / 12); };
const _nw = new THREE.Vector3();
// a chime here (each device its own; the Sound button alone silences it, as the scene's emitters): a bell-like note at a
// point in the scene's frame, through the shell's context (HOST.audio.fx()) and an HRTF panner; delay in s
function netChime(f, p, delay, vol) {
  NET.chimes++;
  const A = HOST.audio, ctx = A && A.fx ? A.fx() : null;
  if (!ctx || A.muted || APP.mode !== 'explore' || sfxHidden() || !STU.scene) return false;
  try {
    const t = ctx.currentTime + 0.01 + Math.max(0, delay || 0), g = ctx.createGain(), g2 = ctx.createGain(), pan = ctx.createPanner(), o1 = ctx.createOscillator(), o2 = ctx.createOscillator();
    pan.panningModel = 'HRTF'; pan.distanceModel = 'inverse'; pan.refDistance = 1.5; pan.rolloffFactor = 1; pan.maxDistance = 50;
    setPos(pan, _nw.copy(p).applyMatrix4(GL.items.matrixWorld));
    o1.type = o2.type = 'sine'; o1.frequency.value = f; o2.frequency.value = f * 2.76; g2.gain.value = 0.2;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.001, vol), t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);
    o1.connect(g); o2.connect(g2); g2.connect(g); g.connect(pan); pan.connect(ctx.destination);
    o1.start(t); o2.start(t); o1.stop(t + 1.5); o2.stop(t + 1.5);
    o1.onended = () => { try { g2.disconnect(); g.disconnect(); pan.disconnect(); } catch (e) { /* closed */ } };
    NET.heard++;
    return true;
  } catch (e) { return false; }
}
// an event's entries fired (what a cube starts, through its runs; source 'net'), at room moment t
function netFire(it, ev, t, k) {
  netLog('ev', { id: it.id, ev, k: typeof k === 'number' ? k : -1, t: Math.round(t) });   // (a thread's key names people: never logged)
  if (!it.rec.on) return;
  const T = trgClock() - (netClock() - t);
  it.rec.on.forEach((e, i) => { if (e.ev === ev) trgStart({ c: it, e, ek: it.id + '|' + ev + '|' + i + '|' + k, src: 'net' }, T, false); });
}
// a node's chime place (chest height over its place; the middle when it is not here)
const netChestAt = (R, i, out) => (R.have[i] ? out.copy(R.gp[i]).setY(NET_CHEST) : out.set(0, NET_CHEST, 0));
// each frame: the timeline's moments crossed since the last frame (none older than 1.5 s: a late joiner hears nothing
// past), and the threads new in the outcome (a chime for the pair; an island joined; one world)
function netEvents(it, D, Tr) {
  const R = it.nt, E = R.ev || (R.ev = { Tr, cur: D.cur, keys: new Set(D.links.map(l => D.nodes[l.a] + ' ' + D.nodes[l.b])), ncomp: D.ncomp, N: D.N, g: D.g });
  if (E.g !== D.g) { E.g = D.g; E.Tr = Math.min(E.Tr, D.at - 1); }   // (a new game heard a moment after its start: its count still fires)
  for (let x = 0; x < D.tl.length; x++) {
    const t = D.tl[x][0], ev = D.tl[x][1], k = D.tl[x][2];
    if (t <= E.Tr || t > Tr || Tr - t > NET_LATE) continue;
    if (ev === 'tick') { netChime(netHz(0, 0) / 2, netChestAt(R, 0, _nw), 0, 0.12); continue; }
    if (ev === 'count') netChime(netHz(0, 0) / 2, netChestAt(R, 0, _nw), 0, 0.12);
    if (ev === 'spark' && D.start >= 0) netChime(netHz(D.start, 0), netChestAt(R, D.start, _nw), 0, 0.3);
    if (ev === 'hop') {
      const S = k > 0 ? D.sp1 : D.sp2, h = Math.abs(k);
      let n = 0;
      for (let i = 0; i < D.N; i++) if (S.d[i] === h) n++;
      for (let i = 0; i < D.N; i++) if (S.d[i] === h) netChime(netHz(i, h), netChestAt(R, i, _nw), 0, 0.3 / Math.sqrt(n));
    }
    if (ev === 'end') for (let i = 0; i < D.N; i++) if (D.sp2.d[i] >= 0) netChime(netHz(i, 0), netChestAt(R, i, _nw), i * 0.08, 0.12);
    netFire(it, ev, t, k);
  }
  if (E.cur !== D.cur) {
    const keys = new Set();
    let fresh = 0;
    for (const l of D.links) {
      const key = D.nodes[l.a] + ' ' + D.nodes[l.b];
      keys.add(key);
      if (E.keys.has(key) || Tr - l.t > 3000) continue;
      fresh++;
      netChime(netHz(l.a, 0), netChestAt(R, l.a, _nw), 0, 0.25); netChime(netHz(l.b, 0), netChestAt(R, l.b, _nw), 0.18, 0.25);
      netFire(it, 'link', Math.min(Tr, l.t), key);
    }
    if (fresh && D.ncomp < E.ncomp && D.N === E.N) {
      for (let i = 0; i < D.N; i++) R.swell[i] = Tr;
      netFire(it, 'merge', Tr, D.ncomp);
      if (D.ncomp === 1 && D.N >= 2) { R.oneAt = Tr; for (let i = 0; i < D.N; i++) netChime(netHz(i, 0), netChestAt(R, i, _nw), 0.35, 0.3 / Math.sqrt(D.N)); netFire(it, 'one', Tr, D.g); }
    }
    E.cur = D.cur; E.keys = keys; E.ncomp = D.ncomp; E.N = D.N;
  }
  E.Tr = Tr;
}

// ----------------------------------------------------------------- the board --
// the words the board shows now (the owner's, verbatim; the numbers filled in), line 0 its heading: { lines, rev, text }
// (rev moves on only when the words change, so the board's picture is drawn again only then)
function netWords(it, D, Tr) {
  const ph = netPhase(D, Tr), hops = h => `${h} hop${h === 1 ? '' : 's'}`, left = t => { const s = Math.max(0, Math.ceil((t - Tr) / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const spark = (S, s) => {
    if (Tr < s + Math.min(S.h * it.rec.beat * 1000 + 500, NET_SPARK_MAX)) return ['SPARK', 'It travels only along threads.'];
    const L = ['SPARK', `It reached ${S.n} of ${D.N} in ${hops(S.h)}.`];
    if (D.N - S.n > 0) L.push(`${D.N - S.n} never heard of it.`);
    return L;
  };
  if (ph === 'count') return [String(Math.max(1, 3 - Math.floor((Tr - D.at) / 1000)))];
  if (ph === 'weave') {
    // (the colours left: the room's own island count (the outcome's), live, while more than one; so every device agrees, one
    // with places for fewer nodes too)
    const n = D.ncomp;
    return n > 1 ? [D.ncomp === 1 && D.N >= 2 ? 'ONE WORLD' : 'WEAVE', 'Get the whole room into one colour.', `${n} colours left.`, left(D.s1)] : [D.ncomp === 1 && D.N >= 2 ? 'ONE WORLD' : 'WEAVE', 'Get the whole room into one colour.', left(D.s1)];
  }
  if (ph === 'spark') return spark(D.sp1, D.s1);
  if (ph === 'shortcut') {
    // (this device's own words: not a node (on the bench, or joined after the nodes were fixed); its shortcut made; nobody red
    // for it, while others are still far apart)
    const me = D.idx.get(netMe());
    if (me === undefined) return ['SHORTCUT', 'Watch the shortcuts.', left(D.s2)];
    if (D.sc[me]) return ['SHORTCUT', 'Your shortcut is made.', left(D.s2)];
    let red = false;
    for (let i = 0; i < D.N && !red; i++) red = netFarOf(D, me, i);
    if (!red) return ['SHORTCUT', 'Nobody is far from you.', 'Help two others meet.', left(D.s2)];
    return ['SHORTCUT', 'One new thread each, to someone glowing red. They are far from you in the web.', left(D.s2)];
  }
  if (ph === 'spark2') return spark(D.sp2, D.s2);
  if (ph === 'end') {
    // (the small world only where the shortcuts shortened the same reach; already small only where both reached everyone in 3
    // hops at most; else what the second spark did, in the spark's own words)
    const b = [D.best, D.bestNew].filter(v => v >= 0), a1 = D.sp1, a2 = D.sp2, L = [`${hops(a1.h)}, then ${a2.h}.`];
    if (a2.n === a1.n && a2.h < a1.h) L.push('A few shortcuts make a small world.');
    else if (a1.n === D.N && a2.n === D.N && a1.h <= 3) L.push('The web was already small.');
    else { L.push(`It reached ${a2.n} of ${D.N} in ${hops(a2.h)}.`); if (D.N - a2.n > 0) L.push(`${D.N - a2.n} never heard of it.`); }
    if (b.length) L.push(`Room best: ${hops(Math.min(...b))}`);
    return L;
  }
  return ['SMALL WORLD', 'Stand close to someone and a thread joins you.', 'Press the stone to play.'];
}
function netBoard(id, Tr) {
  const it = netRec(id);
  if (!it) return null;
  const R = it.nt || (it.nt = netRt()), L = netWords(it, netDerive(it), Tr === undefined ? netClock() : Tr), text = L.join('\n');
  if (R.bText !== text) { R.bText = text; R.bRev = (R.bRev || 0) + 1; R.bLines = L; }
  return { lines: R.bLines, rev: R.bRev, text };
}
// the words the arch's sign, the bench's sign and the stone show (the owner's, verbatim)
const NET_SIGNS = { arch: ['Walk through to become a node.', 'Who is in, and who you stand close to, is shared with this room until the next game or Forget.', 'The bench is for watching.'], bench: ['Watch from here'], start: ['Press to play', 'Please walk.'] };

// ----------------------------------------------------------------- drawing --
// one root in the items' frame: the rings and their bands and flares (one instanced draw), the threads (one), the sparks
// (one) and the crown (one); made once, sized for two networks of 12 nodes and 66 threads; opaque (nothing see-through while editing either)
function netBuild() {
  const root = NET.root = new THREE.Group();
  root.matrixAutoUpdate = false; root.name = 'networks';
  const mk = (geo, mat, n) => {
    const m = new THREE.InstancedMesh(geo, mat, n);
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3); m.instanceColor.setUsage(THREE.DynamicDrawUsage);
    m.frustumCulled = false; m.matrixAutoUpdate = false; m.raycast = () => {}; m.count = 0;
    root.add(m);
    return m;
  };
  const ring = new THREE.RingGeometry(0.86, 1, 40, 1); ring.rotateX(-Math.PI / 2);
  const thread = new THREE.CylinderGeometry(1, 1, 1, 6, 1, true); thread.translate(0, 0.5, 0);
  NET.rings = mk(ring, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), NET_RINGS);
  NET.threads = mk(thread, new THREE.MeshBasicMaterial(), NET_LINES);
  NET.sparks = mk(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshBasicMaterial(), NET_LINES);
  NET.crown = mk(netCrownGeo(), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), LIMITS.n);
  GL.items.add(root);
  wkTouch(root);
}
// a small crown: a band with eight points, 16 cm across
function netCrownGeo() {
  const n = 16, P = [];
  const at = (k, y) => { const a = 2 * Math.PI * k / n; return [Math.cos(a) * 0.08, y, Math.sin(a) * 0.08]; };
  for (let k = 0; k < n; k++) {
    const a0 = at(k, 0), a1 = at(k + 1, 0), b0 = at(k, k % 2 ? 0.05 : 0.1), b1 = at(k + 1, (k + 1) % 2 ? 0.05 : 0.1);
    P.push(...a0, ...a1, ...b1, ...a0, ...b1, ...b0);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  return g;
}
function netDispose() {
  if (!NET.root) return;
  if (NET.root.parent) NET.root.parent.remove(NET.root);
  for (const m of [NET.rings, NET.threads, NET.sparks, NET.crown]) { m.geometry.dispose(); m.material.dispose(); m.dispose && m.dispose(); }
  NET.root = NET.rings = NET.threads = NET.sparks = NET.crown = null;
}
const _nm = new THREE.Matrix4(), _nq = new THREE.Quaternion(), _ns = new THREE.Vector3(), _np = new THREE.Vector3(), _np2 = new THREE.Vector3(), _ny = new THREE.Vector3(0, 1, 0), _nd = new THREE.Vector3();
const _nc = new THREE.Color(), _nc2 = new THREE.Color(), _nGold = new THREE.Color('#ffc933'), _nRed = new THREE.Color('#ff3b3b'), _nWhite = new THREE.Color('#ffffff');
const _nPal = NET_PAL.map(c => new THREE.Color(c));
// a node's place as drawn at room moment Tr into out: on the floor (y: the rings') or at chest height (the threads'); at
// the end lifted into the constellation over the stone (or the nodes' middle)
function netAt(it, D, i, Tr, chest, mid, out) {
  const R = it.nt, g = R.gp[i];
  out.set(g.x, chest ? NET_CHEST : NET_RING_Y, g.z);
  const k = netLift(D, Tr);
  if (k > 0) { const L = netLayout(D); out.lerp(_np2.set(mid.x + L.x[i], NET_SKY, mid.z + L.z[i]), k); }
  return out;
}
// how far the end has lifted the web into the sky (0 on the floor, 1 risen): 2 s up, 2 s down
const netLift = (D, Tr) => (D.at && Tr >= D.e && Tr < D.done ? smooth(Math.min(1, (Tr - D.e) / NET_RISE)) * smooth(Math.min(1, (D.done - Tr) / NET_RISE)) : 0);
const _nMid = new THREE.Vector3();
// a ring this frame (nr: the rings so far, the frame's own count)
let _nr = 0;
function netRing(p, r, c) { if (_nr >= NET_RINGS) return; _nm.makeScale(r, 1, r).setPosition(p); NET.rings.setMatrixAt(_nr, _nm); NET.rings.setColorAt(_nr, c); _nr++; }
function netUsed(m, n) { m.count = n; m.visible = n > 0; if (n) { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; } }
// this frame's drawing of every network here (all of them share the four meshes)
function netDraw(Tr, hsOk) {
  let nt = 0, ns = 0, nc = 0;
  const RG = NET.rings, TH = NET.threads, SP = NET.sparks, CR = NET.crown, ring = netRing;
  _nr = 0;
  for (const it of netItems()) {
    const D = netDerive(it), R = it.nt, ph = netPhase(D, Tr), me = D.idx.get(netMe());
    if (!hsOk || !D.N) continue;
    // (the constellation's middle: the stone's place, else the nodes')
    const stone = it.rec.start && STU.items.get(it.rec.start);
    if (stone) itemTopInto(stone, _nMid, true); else { _nMid.set(0, 0, 0); let n = 0; for (let i = 0; i < D.N; i++) if (R.have[i]) { _nMid.add(R.gp[i]); n++; } if (n) _nMid.divideScalar(n); }
    const S = ph === 'spark' || ph === 'shortcut' ? D.sp1 : ph === 'spark2' || ph === 'end' ? D.sp2 : null, s0 = ph === 'spark' || ph === 'shortcut' ? D.s1 : D.s2, beat = it.rec.beat * 1000;
    // the rings: the island's colour, eased (a swell as islands join); dark while a spark has not reached them; red for you
    // while shortcutting (far: 3 hops or more from you, or on another island, neither of you with a shortcut yet)
    // (the colours eased by the time since the last frame, a tenth of a second: the same at any frame rate)
    const ek = R.cT < 0 ? 1 : 1 - Math.exp(-clamp(Tr - R.cT, 0, 1000) / 100);
    R.cT = Tr;
    // (in the sky the rings and their bands shrink to NET_SKY_RING of their size, about 9 cm, less in a deep or crowded web
    // (the layout's k), and the threads thin)
    const lk = netLift(D, Tr), rs = 1 + (NET_SKY_RING * (lk > 0 ? netLayout(D).k : 1) - 1) * lk;
    for (let i = 0; i < D.N; i++) {
      const want = _nPal[D.comp[i] % _nPal.length];
      if (R.colId[i] !== D.nodes[i]) { R.colId[i] = D.nodes[i]; R.col[i].copy(want); }
      if (!R.have[i]) continue;
      R.col[i].lerp(want, ek);
      const sw = Tr - R.swell[i] < 800 ? 1 + 0.35 * Math.sin(Math.PI * (Tr - R.swell[i]) / 800) : 1;
      netAt(it, D, i, Tr, false, _nMid, _np);
      _nc.copy(R.col[i]);
      if (S && ph !== 'end') { const reached = S.d[i] >= 0 && Tr >= s0 + S.d[i] * beat; if (!reached) _nc.multiplyScalar(0.22); }
      const far = ph === 'shortcut' && netFarOf(D, me, i);
      // (far: larger, brighter and 3 mm up, so it reads over the bands)
      if (far) { _nc.copy(_nRed).multiplyScalar(0.88 + 0.12 * Math.sin(Tr / 160)); _np.y += 0.003; ring(_np, NET_RING_R * 1.35 * sw, _nc); _np.y -= 0.003; } else ring(_np, NET_RING_R * sw * rs, _nc);
      for (let b = 0; b < D.deg[i]; b++) ring(_np, (NET_RING_R + NET_BAND * (b + 1)) * sw * rs, R.col[i]);
      // (the spark's flare as it arrives: a ring that grows for 0.6 s)
      if (S) { const ta = s0 + S.d[i] * beat; if (S.d[i] >= 0 && Tr >= ta && Tr < ta + 600) ring(_np, NET_RING_R + 0.6 * (Tr - ta) / 600, _nWhite); }
      // (one world: a gold ring from every node at once, 0.9 s)
      if (Tr - R.oneAt >= 0 && Tr - R.oneAt < 900) ring(_np, NET_RING_R + 0.9 * (Tr - R.oneAt) / 900, _nGold);
    }
    // the threads at chest height (in the constellation, between the lifted nodes): the island's colour; a shortcut whiter;
    // the first spark's route gold at the end; one a spark has crossed brighter
    for (const l of D.links) {
      if (!R.have[l.a] || !R.have[l.b] || nt >= NET_LINES) continue;
      netAt(it, D, l.a, Tr, true, _nMid, _np); netAt(it, D, l.b, Tr, true, _nMid, _np2);
      _nd.subVectors(_np2, _np);
      const len = _nd.length();
      if (len < 1e-4) continue;
      _nq.setFromUnitVectors(_ny, _nd.divideScalar(len));
      _nm.compose(_np, _nq, _ns.set(0.012 - 0.004 * lk, len, 0.012 - 0.004 * lk));
      TH.setMatrixAt(nt, _nm);
      _nc.copy(R.col[l.a]);
      if (l.s) _nc.lerp(_nWhite, 0.45);
      if (ph === 'end' && (D.sp1.par[l.b] === l.a || D.sp1.par[l.a] === l.b)) _nc.copy(_nGold);
      else if (S && ph !== 'end') { const da = S.d[l.a], db = S.d[l.b], lo = Math.min(da, db); if (da >= 0 && db >= 0 && Math.abs(da - db) === 1 && Tr >= s0 + (lo + 1) * beat) _nc.lerp(_nWhite, 0.5); }
      TH.setColorAt(nt, _nc);
      nt++;
      // (a spark crossing it now: from the nearer node to the farther, one beat)
      if (S && ph !== 'end' && ns < NET_LINES) {
        const da = S.d[l.a], db = S.d[l.b];
        if (da >= 0 && db >= 0 && Math.abs(da - db) === 1) {
          const lo = Math.min(da, db), u = (Tr - (s0 + lo * beat)) / beat;
          if (u >= 0 && u < 1) {
            const from = da < db ? _np : _np2, to = da < db ? _np2 : _np;
            _nm.makeScale(0.05, 0.05, 0.05).setPosition(_nd.lerpVectors(from, to, smooth(u)));
            SP.setMatrixAt(ns, _nm); SP.setColorAt(ns, _nWhite); ns++;
          }
        }
      }
    }
    // the crown over the hub (lifted with it at the end); it hops there when the lead changes
    if (D.hub >= 0 && R.have[D.hub] && nc < LIMITS.n) {
      const C = R.crown, ph2 = ph === 'end';
      if (ph2) netAt(it, D, D.hub, Tr, false, _nMid, _np).y += 0.25 - 0.13 * lk; else _np.copy(R.top[D.hub]);
      if (C.i !== D.hub) { if (C.seen) { C.from.copy(C.p); C.at = Tr; } C.i = D.hub; C.seen = true; }
      const u = (Tr - C.at) / 600;
      if (u < 1) _np.lerpVectors(C.from, _np, smooth(u)).y += 0.5 * Math.sin(Math.PI * u);
      C.p.copy(_np);
      _nq.setFromAxisAngle(_ny, (Tr / 1500) % (2 * Math.PI));
      _nm.compose(_np, _nq, _ns.setScalar(1 - 0.3 * lk));
      CR.setMatrixAt(nc, _nm); CR.setColorAt(nc, _nGold); nc++;
    }
  }
  netUsed(RG, _nr); netUsed(TH, nt); netUsed(SP, ns); netUsed(CR, nc);
  const W = NET.drawn || (NET.drawn = { rings: 0, threads: 0, sparks: 0, crown: 0 });
  W.rings = _nr; W.threads = nt; W.sparks = ns; W.crown = nc;
  NET.root.visible = _nr + nt + ns + nc > 0;
  if (NET.root.visible) wkTouch(NET.root);
}

// ------------------------------------------------------------- each frame --
// after the items have their places this frame (e10_app.js): the heads, each network's referee step (on the referee's
// device), its events and the drawing. Nothing at all in a scene without a network
function netStep() {
  const L = netItems();
  if (!L.length) { if (NET.root) NET.root.visible = false; return; }
  if (!NET.root) netBuild();
  const Tr = netClock(), away = xrAway() || APP.mode !== 'explore' || !STU.scene, hs = away ? NET_NONE : behHeads(Tr), ref = away ? '' : netReferee(hs);
  NET.refNow = ref;
  for (const it of L) {
    if (!it.nt) it.nt = netRt();
    it.nt.src.id = it.id;
    let D = netDerive(it);
    if (away) continue;
    netPlaces(it, D, hs);
    if (ref && ref === behMe()) { netReferee1(it, D, hs, Tr); D = netDerive(it); netPlaces(it, D, hs); }
    netEvents(it, D, Tr);
  }
  netDraw(Tr, !away);
}

// ------------------------------------------------------------ the item ---
// deleted with others (deleteItems): the networks that name them let them go (one Undo step with the delete)
function netDeleted(gone) {
  for (const it of netItems()) {
    if (gone.has(it.id)) continue;
    const r = it.rec, patch = {};
    if (r.nodes.some(i => gone.has(i))) patch.nodes = r.nodes.filter(i => !gone.has(i));
    for (const k of ['start', 'board', 'arch', 'bench']) if (r[k] && gone.has(r[k])) patch[k] = undefined;
    if (r.on && r.on.some(e => gone.has(e.on))) { const l = r.on.filter(e => !gone.has(e.on)); patch.on = l.length ? l : undefined; }
    if (Object.keys(patch).length) setRec(it.id, patch);
  }
}
// the item gone: its outcome here too (the room's goes with the next state: roomState names only networks in the scene)
function netDrop(it) { STU.nr.delete(it.id); it.nt = it.nd = null; }
// the card (page and headset twins: the blocks; the cards builder adds the rest): what it is, where the game is, Forget
const netSub = r => `${r.nodes.length} stand-in${r.nodes.length === 1 ? '' : 's'} · fill ${r.fill}`;
function netBlocks(it, B, dis, ed) {
  const D = netDerive(it), Tr = netClock(), ph = netPhase(D, Tr), r = it.rec;
  B.push({ h: r.name, sub: 'Network' + (r.locked ? ' · locked' : '') });
  B.push({ p: `${D.N} node${D.N === 1 ? '' : 's'} · ${D.links.length} thread${D.links.length === 1 ? '' : 's'} · ${D.ncomp} island${D.ncomp === 1 ? '' : 's'}` + (ph === 'idle' ? '' : ' · game: ' + ph), c: 'muted' });
  B.push({ row: [{ id: 'netStart', label: '▶ Start a game', act: 'netStart', v: it.id, dis: editLocked() || !netCanStart(it) }, { id: 'netForget', label: 'Forget', act: 'netForget', v: it.id, dis: editLocked() || (!D.links.length && !D.at) }] });
  B.push({ p: 'Start presses its stone (as anyone may). Forget clears every thread here for everyone at this circle and ends a game under way.', c: 'faint' });
  if (!ed) return;
  netEditBlocks(it, B, dis);   // (the steppers and its parts: e6zo_board.js)
  B.push(...lockBlocks(it, dis));
  B.push({ row: [{ id: 'dup', label: 'Duplicate', act: 'i:dup', dis: dis || !canAdd('n') }, { id: 'del', label: 'Delete', act: 'i:del', dis: dis || !!r.locked, col: 'red' }] });
  B.push({ p: 'Duplicate copies its settings only: pick the copy\'s stand-ins and parts on its card.', c: 'faint' });
  B.splice(1, 0, ...lockTop(it));
}
const NET_ACT = { netForget: v => netForget(v) };

// ----------------------------------------------------------------- tests --
// STUDIO.net(id): the record, the outcome, the phase and the moments, the nodes (kind, island, degree, place, far for you,
// reached by each spark), the threads, the islands, the hub, the referee, the board's words, each spark, the room's best,
// what was drawn, the last events
function netState(id) {
  const it = netRec(id);
  if (!it) return null;
  const D = netDerive(it), Tr = netClock(), R = it.nt || (it.nt = netRt()), me = D.idx.get(netMe());
  const far = i => netPhase(D, Tr) === 'shortcut' && netFarOf(D, me, i);
  const sp = S => (S ? { start: D.nodes[D.start] || '', h: S.h, n: S.n, N: D.N, d: Array.from(S.d) } : null);
  return {
    rec: JSON.parse(JSON.stringify(it.rec)), out: STU.nr.get(id) || null, phase: netPhase(D, Tr), now: Tr,
    times: D.at ? { at: D.at, s1: D.s1, x1: D.x1, s2: D.s2, e: D.e, done: D.done } : null,
    nodes: D.nodes.map((n, i) => ({ id: n, kind: n[0] === '@' ? 'person' : 'keeper', comp: D.comp[i], deg: D.deg[i], here: !!R.have[i], at: R.have[i] ? [r3(R.gp[i].x), r3(R.gp[i].z)] : null, far: !!(D.at && far(i)) })),
    links: D.links.map(l => [D.nodes[l.a], D.nodes[l.b], l.t, l.s]), comps: D.ncomp, hub: D.hub >= 0 ? D.nodes[D.hub] : '',
    referee: NET.refNow || '', me: netMe(), keepers: netKeepers(it), hidden: R.kHide.slice(),
    board: netBoard(id, Tr), spark1: D.at ? sp(D.sp1) : null, spark2: D.at ? sp(D.sp2) : null, best: D.best, bestNew: D.at ? D.bestNew : -1,
    drawn: NET.drawn ? Object.assign({}, NET.drawn) : null, chimes: NET.chimes, heard: NET.heard, log: NET.log.slice(-40),
  };
}
const netStates = () => Object.fromEntries(netItems().map(it => [it.id, netState(it.id)]));
// a network's hooks in the registry of kinds (kinds.js; plan row MR, row 12, step 3b): what the shared code once asked with
// its letter, n. No place: it draws its nodes' rings and threads itself
kindOn('n', {
  make(it) { it.look = { col: SEQ_COL, drop() { /* nothing made */ } }; it.holder = new THREE.Group(); },
  drop: netDrop,   // (its outcome here)
  sub(it) { return netSub(it.rec) + (it.rec.locked ? ' · locked' : ''); },
  tile(it, card) { card.tile = { k: 'seq', col: NET_PAL[0] }; card.sub = 'Network · ' + netSub(it.rec); },
  blocks(it, B, dis, mv, ed) { netBlocks(it, B, dis, ed); return true; },   // (its card whole)
  noplace: true,
});
