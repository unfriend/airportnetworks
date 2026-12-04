//#from e1_head
// Six handshakes, the example story package (tools/packages/SPEC.md): 60 people on a ring, each knowing their four
// nearest; rewiring a few links at random makes everyone close while the ring still looks local (after Watts and
// Strogatz, Nature 1998). The network is an example, made and measured here (HELLO); nothing is typed in.
// Runs inside index.html, which owns the page, the renderer and the headset session.
// Built by src/build.mjs from the app's kit (tools/engine/kit.js), the shared engine parts (tools/engine/) and the sets and
// engine files in src/: edit those, not this file.
HOST.register('hello', function (HOST) {
'use strict';
//#use D2R $ fmt esc css K d_smooth_clamp
// the package's key (its folder's name, from story.json) and its files' addresses: everything it loads goes through
// HOST.pkgUrl, which gives each file's address with its fingerprint (a changed file is fetched anew)
const KEY = 'hello';
const pkgUrl = file => (HOST.pkgUrl ? HOST.pkgUrl(KEY, file) : `packages/${KEY}/${file}`);
// what the index says about this package (its title, its files), or null
const pkgMeta = () => (HOST.packages && HOST.packages.get(KEY)) || (HOST.meta && HOST.meta(KEY)) || null;
// ================================================================== SETS ==
// Each set is one 3D scene of the story, centred on the origin. The story fades sets in and out and drives them
// through their params (see SETS.x.params); the set contract is packages/lbi/src/SPEC.md, "What a set exports".
const SETS = {};
// The example's network, after Watts and Strogatz (Nature, 1998): N people on a ring, each knowing the K/2 nearest on
// either side; each of those links may be rewired, keeping one end and moving the other to someone anywhere on the ring
// (a seeded draw, so every device and every run shows the same network). A link is rewired at probability p when its
// own draw u is below p, so raising p only adds shortcuts and lowering it takes them back. Every number the story and
// the panes quote is computed here, on this example (HELLO.stats, HELLO.path), never typed in.
const HELLO = (() => {
  const N = 60, K = 4, SEED = 20251119;
  // a small seeded generator (mulberry32)
  const rng = s => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const r = rng(SEED), ringD = (a, b) => { const d = Math.abs(a - b) % N; return Math.min(d, N - d); };
  // the links, in Watts and Strogatz's order (the nearest neighbours round the ring, then the next): i to j0 = i + d; u,
  // the draw that says when it is rewired; t, the new far end (never i, never one of i's own ring neighbours)
  const links = [];
  for (let d = 1; d <= K / 2; d++) for (let i = 0; i < N; i++) {
    const u = r();
    let t;
    do t = Math.floor(r() * N); while (ringD(i, t) <= K / 2);
    links.push({ i, j0: (i + d) % N, u, t });
  }
  // the rewiring level r (0..1, what the story keys and eases) and the probability p: p = (1000^r - 1) / 999, so the
  // small p where the change happens take most of the way (r 0.33 is about 1 %, 0.5 about 3 %, 0.67 about 10 %)
  const pOf = lv => (lv <= 0 ? 0 : lv >= 1 ? 1 : (Math.pow(1000, lv) - 1) / 999);
  const levelOf = p => (p <= 0 ? 0 : p >= 1 ? 1 : Math.log(1 + 999 * p) / Math.log(1000));
  links.forEach(L => { L.lv = levelOf(L.u); });
  // the network at p: each person's friends (sorted, no repeats), cached by how many links are rewired
  const cache = new Map();
  function graph(p) {
    const on = links.map(L => L.u < p), id = on.reduce((s, x, k) => (x ? s + ',' + k : s), '');
    if (cache.has(id)) return cache.get(id);
    const adj = Array.from({ length: N }, () => new Set());
    links.forEach((L, k) => { const j = on[k] ? L.t : L.j0; adj[L.i].add(j); adj[j].add(L.i); });
    const g = { adj: adj.map(s => [...s].sort((a, b) => a - b)), rewired: on.filter(Boolean).length, m: 0 };
    g.m = g.adj.reduce((s, a) => s + a.length, 0) / 2;
    cache.set(id, g);
    return g;
  }
  // hops from person a to everyone (breadth first); -1 where no chain of friends reaches
  function hops(g, a, prev) {
    const d = new Array(N).fill(-1), q = [a];
    d[a] = 0;
    for (let h = 0; h < q.length; h++) for (const j of g.adj[q[h]]) if (d[j] < 0) { d[j] = d[q[h]] + 1; if (prev) prev[j] = q[h]; q.push(j); }
    return d;
  }
  // the network's numbers at p: the average number of handshakes between two people (over the pairs that are linked at
  // all), the most (the network's diameter), how many pairs no chain links, and how often two of a person's friends know
  // each other (the clustering coefficient, averaged over everyone with two friends or more)
  const stats = p => {
    const g = graph(p);
    if (g.stats) return g.stats;
    let sum = 0, n = 0, most = 0, apart = 0, cl = 0, cn = 0;
    for (let a = 0; a < N; a++) {
      const d = hops(g, a);
      for (let b = a + 1; b < N; b++) if (d[b] < 0) apart++; else { sum += d[b]; n++; most = Math.max(most, d[b]); }
      const f = g.adj[a], k = f.length;
      if (k >= 2) {
        let t = 0;
        for (let x = 0; x < k; x++) for (let y = x + 1; y < k; y++) if (g.adj[f[x]].includes(f[y])) t++;
        cl += t / (k * (k - 1) / 2); cn++;
      }
    }
    return (g.stats = { avg: n ? sum / n : 0, most, apart, clust: cn ? cl / cn : 0, rewired: g.rewired, links: links.length, m: g.m });
  };
  // the shortest chain of friends from a to b at p (the first found, friends taken in order, so the same on every device),
  // as a list of people from a to b; null when there is none
  function path(p, a, b) {
    if (!(a >= 0 && a < N && b >= 0 && b < N)) return null;
    const g = graph(p), prev = new Array(N).fill(-1), d = hops(g, a, prev);
    if (d[b] < 0) return null;
    const out = [b];
    while (out[0] !== a) out.unshift(prev[out[0]]);
    return out;
  }
  // where person i stands: on a ring of radius 1, the first at the front, going round anticlockwise seen from above
  const pos = i => { const th = 2 * Math.PI * i / N; return [Math.sin(th), 0, Math.cos(th)]; };
  // the shape of a link from i to j, n + 1 points: a ring link stays on the ring (a chord), a shortcut arches over it,
  // the higher the longer
  function arc(i, j, n) {
    const a = pos(i), b = pos(j), c = Math.hypot(b[0] - a[0], b[2] - a[2]), up = ringD(i, j) <= K / 2 ? 0 : 0.75 * c, out = [];
    for (let s = 0; s <= n; s++) {
      const f = s / n;
      out.push([a[0] + (b[0] - a[0]) * f, up * 2 * f * (1 - f), a[2] + (b[2] - a[2]) * f]);
    }
    return out;
  }
  return { N, K, links, pOf, levelOf, graph, stats, path, pos, arc, ringD };
})();

// The ring set: the example's 60 people on a ring of radius 1 (HELLO), each with a link to the four nearest, and the
// shortcuts that rewiring makes, arching over the ring; in the middle a counter, a stack of discs as high as the
// average number of handshakes between two people (computed for the network on show).
// params: ring_people (0..1, the people appear round the ring), ring_links (0..1, their links drawn), ring_rw (the
// rewiring level 0..1: HELLO.pOf gives the probability; each link moves at its own level, its old line fading as the
// new arch grows), ring_count (0..1, the counter).
SETS.ring = function (K) {
  const { THREE, clamp, prog, rgb } = K;
  const set = K.newSet('ring');
  const H = HELLO, N = H.N, L = H.links, SEG = 16;
  const COL = { person: '#d8e6ff', ring: rgb('#5fa8ff'), short: rgb('#ffb43b'), disc: '#46d9ff' };
  // the people: lit balls, and a soft glow under each
  const ball = new THREE.SphereGeometry(0.034, 16, 12);
  const people = new THREE.InstancedMesh(ball, K.fade(set, new THREE.MeshStandardMaterial({ color: COL.person, roughness: 0.4, metalness: 0.05 })), N);
  set.group.add(people);
  const glow = K.pointsGeo(N);
  for (let i = 0; i < N; i++) { glow.attributes.position.array.set(H.pos(i), 3 * i); glow.attributes.aCol.array.set(rgb('#7fc4ff'), 3 * i); glow.attributes.aSize.array[i] = 0.16; }
  set.group.add(new THREE.Points(glow, K.points(set)));
  // the links: each one's ring line (one segment, a chord) and its shortcut (SEG segments, an arch), both drawn always,
  // their alpha set by how far the link has moved
  const lg = K.linesGeo(L.length * (1 + SEG)), LP = lg.attributes.position.array, LC = lg.attributes.aCol.array, LA = lg.attributes.aA.array, LT = lg.attributes.aT.array;
  L.forEach((l, k) => {
    const a = H.pos(l.i), b = H.pos(l.j0), o = k * (1 + SEG);
    LP.set([...a, ...b], 6 * o); LC.set([...COL.ring, ...COL.ring], 6 * o);
    const pts = H.arc(l.i, l.t, SEG);
    for (let s = 0; s < SEG; s++) { LP.set([...pts[s], ...pts[s + 1]], 6 * (o + 1 + s)); LC.set([...COL.short, ...COL.short], 6 * (o + 1 + s)); }
    // (the ring lines are revealed round the ring by ring_links: aT is the link's place)
    LT.fill(((l.i + (l.j0 === (l.i + 1) % N ? 0 : 0.5)) / N) * 0.98, 2 * o, 2 * o + 2);
  });
  const lm = K.lines(set);
  set.group.add(new THREE.LineSegments(lg, lm));
  // the counter: up to 16 discs, one per handshake (the last one a part), on a thin stem
  const DISC = 0.045, discs = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.11, 0.11, DISC * 0.7, 32), K.fade(set, new THREE.MeshStandardMaterial({ color: COL.disc, roughness: 0.35, metalness: 0.2, emissive: 0x0b3a4a })), 16);
  set.group.add(discs);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), sc = new THREE.Vector3();
  let cur = { p: 0, s: H.stats(0), count: 0 };
  function update(S) {
    const lv = clamp(S.ring_rw, 0, 1), p = H.pOf(lv), st = H.stats(p), show = clamp(S.ring_people, 0, 1);
    cur = { p, s: st, count: clamp(S.ring_count, 0, 1) };
    for (let i = 0; i < N; i++) {
      const a = prog(show, i / N * 0.85, i / N * 0.85 + 0.15);
      v.fromArray(H.pos(i)); sc.setScalar(Math.max(1e-4, a));
      people.setMatrixAt(i, m4.compose(v, q, sc));
      glow.attributes.aA.array[i] = 0.35 * a;
    }
    people.instanceMatrix.needsUpdate = true;
    K.upload(glow.attributes.aA, N);
    lm.uniforms.uReveal.value = clamp(S.ring_links, 0, 1);
    // each link: its ring line fades out and its arch grows from its own end as the level passes the link's own
    const reveal = clamp(S.ring_links, 0, 1);
    L.forEach((l, k) => {
      const f = clamp((lv - l.lv) / 0.04 + 0.5, 0, 1), o = k * (1 + SEG);
      LA[2 * o] = LA[2 * o + 1] = 0.75 * (1 - f);
      for (let s = 0; s < SEG; s++) { const g = clamp(f * SEG - s, 0, 1) * (reveal >= 0.999 ? 1 : 0); LA[2 * (o + 1 + s)] = LA[2 * (o + 1 + s) + 1] = 0.95 * g; }
    });
    K.upload(lg.attributes.aA, L.length * (1 + SEG) * 2);
    // the counter: as many discs as handshakes on average
    const h = st.avg * cur.count;
    for (let d = 0; d < 16; d++) {
      const part = clamp(h - d, 0, 1);
      v.set(0, DISC * (d + 0.5 * part), 0); sc.set(part > 0 ? 1 : 1e-4, Math.max(1e-4, part), part > 0 ? 1 : 1e-4);
      discs.setMatrixAt(d, m4.compose(v, q, sc));
    }
    discs.instanceMatrix.needsUpdate = true;
  }
  // picking: the person a ray (world coordinates) passes nearest, or -1
  const inv = new THREE.Matrix4(), ray = new THREE.Ray(), pp = new THREE.Vector3();
  function pick(rc) {
    inv.copy(set.group.matrixWorld).invert();
    ray.copy(rc.ray).applyMatrix4(inv);
    // (the one the ray passes closest: neighbours 0.1 apart can both be in reach seen from low down)
    let best = -1, bd = 0.07 * 0.07;
    for (let i = 0; i < N; i++) {
      const d = ray.distanceSqToPoint(pp.fromArray(H.pos(i)));
      if (d < bd && pp.sub(ray.origin).dot(ray.direction) > 0) { bd = d; best = i; }
    }
    return best;
  }
  const f1 = x => (Math.round(x * 10) / 10).toFixed(1);
  return Object.assign(set, {
    params: { ring_a: 1, ring_people: 1, ring_links: 1, ring_rw: 0, ring_count: 1 },
    update,
    anchors: { centre: [0, 0, 0], front: H.pos(0), back: H.pos(30), top: () => [0, DISC * cur.s.avg * cur.count + 0.05, 0], side: [1.05, 0.05, 0.25] },
    labels: [{ text: () => [`${f1(cur.s.avg)} handshakes`, 'on average'], at: 'top', cls: 'cyn', alpha: S => prog(S.ring_count, 0.6, 1) }],
    cam: { default: [0, 34, 5.2, 0, 0.12, 0], top: [0, 78, 5.0, 0, 0, 0], low: [24, 9, 4.4, 0, 0.22, 0] },
    controls: [
      { key: 'rw', label: 'Rewired links', options: [['0', 'None'], ['0.01', '1%'], ['0.05', '5%'], ['0.1', '10%'], ['0.3', '30%'], ['1', 'All']] },
      { key: 'view', label: 'View', options: [['default', 'Tilted'], ['top', 'From above'], ['low', 'Low']] },
    ],
    explore(c) { return { ring_people: 1, ring_links: 1, ring_count: 1, ring_rw: H.levelOf(+c.rw || 0) }; },
    api: () => ({ pick, pos: i => H.pos(i), now: () => cur }),
  });
};

// The path set: the shortest chain of friends between two people of the ring (HELLO.path, on the network the ring set
// shows: it reads ring_rw), as a glowing tube that runs hop by hop along the links, the two people ringed.
// params: path_from, path_to (the two people, by number; -1 none: they jump, never ease), path_show (0..1, the hops
// drawn one after the other). Drawn over the ring set, in the same frame.
SETS.path = function (K) {
  const { THREE, clamp, rgb } = K;
  const set = K.newSet('path');
  const H = HELLO, N = H.N, SEG = 12, MAXH = 24;
  // the hops: short cylinders along each hop's shape (a chord on the ring, an arch for a shortcut)
  const tube = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.014, 0.014, 1, 8, 1, true), K.fade(set, new THREE.MeshBasicMaterial({ color: '#ff5ad9' })), MAXH * SEG);
  set.group.add(tube);
  // the two people, ringed (A cyan, B amber), and a glow on everyone the chain passes
  const ringG = new THREE.TorusGeometry(0.075, 0.009, 8, 40);
  const ends = [rgb('#46d9ff'), rgb('#ffb43b')].map(c => {
    const m = new THREE.Mesh(ringG, K.fade(set, new THREE.MeshBasicMaterial({ color: new THREE.Color(...c) })));
    m.rotation.x = Math.PI / 2; set.group.add(m); return m;
  });
  const glow = K.pointsGeo(MAXH + 1);
  for (let i = 0; i <= MAXH; i++) { glow.attributes.aCol.array.set(rgb('#ff8ae6'), 3 * i); glow.attributes.aSize.array[i] = 0.2; }
  set.group.add(new THREE.Points(glow, K.points(set)));
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), a = new THREE.Vector3(), b = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), sc = new THREE.Vector3();
  const hide = new THREE.Matrix4().makeScale(1e-4, 1e-4, 1e-4);
  let cur = { path: null, from: -1, to: -1 };
  function update(S) {
    const p = H.pOf(clamp(S.ring_rw || 0, 0, 1)), from = Math.round(S.path_from), to = Math.round(S.path_to);
    const path = from >= 0 && to >= 0 && from !== to ? H.path(p, from, to) : null, hops = path ? Math.min(MAXH, path.length - 1) : 0;
    cur = { path, from, to };
    const shown = clamp(S.path_show, 0, 1) * hops;
    let n = 0;
    for (let h = 0; h < hops; h++) {
      const pts = H.arc(path[h], path[h + 1], SEG), f = clamp(shown - h, 0, 1);
      for (let s = 0; s < SEG; s++, n++) {
        const g = clamp(f * SEG - s, 0, 1);
        if (g <= 0) { tube.setMatrixAt(n, hide); continue; }
        a.fromArray(pts[s]); b.fromArray(pts[s + 1]); b.sub(a);
        const len = b.length() * g;
        q.setFromUnitVectors(up, b.normalize());
        a.addScaledVector(b, len / 2);
        tube.setMatrixAt(n, m4.compose(a, q, sc.set(1, len, 1)));
      }
    }
    for (; n < MAXH * SEG; n++) tube.setMatrixAt(n, hide);
    tube.instanceMatrix.needsUpdate = true;
    [from, to].forEach((i, k) => { ends[k].visible = i >= 0 && i < N; if (ends[k].visible) ends[k].position.fromArray(H.pos(i)); });
    for (let i = 0; i <= MAXH; i++) {
      const on = path && i <= hops && clamp(shown - i + 1, 0, 1) > 0;
      glow.attributes.aA.array[i] = on ? 0.55 : 0;
      if (on) glow.attributes.position.array.set(H.pos(path[i]), 3 * i);
    }
    glow.attributes.position.needsUpdate = true; glow.attributes.aA.needsUpdate = true;
  }
  const at = i => () => (i >= 0 && i < N ? H.pos(i).map((x, k) => (k === 1 ? x + 0.1 : x * 1.12)) : [0, 0, 0]);
  return Object.assign(set, {
    params: { path_a: 1, path_from: 0, path_to: 30, path_show: 1 },
    update,
    anchors: { a: () => at(cur.from)(), b: () => at(cur.to)() },
    labels: [
      { text: () => (cur.from >= 0 ? ['A', `person ${cur.from + 1}`] : ['', '']), at: 'a', cls: 'cyn', alpha: S => clamp(S.path_show * 4, 0, 1) },
      { text: () => (cur.to >= 0 ? ['B', cur.path ? `${cur.path.length - 1} handshakes from A` : `person ${cur.to + 1}`] : ['', '']), at: 'b', cls: 'amb', alpha: S => clamp(S.path_show * 4 - 3, 0, 1) },
    ],
    cam: { default: [0, 34, 5.2, 0, 0.12, 0] },
    api: () => ({ now: () => cur }),
  });
};

//#from e2_scene
//#use head GL
// the sets, in the order they appear in the story (each sets/<name>.js defines SETS.<name>; list the files in build.mjs)
const SET_ORDER = ['ring', 'path'];
// sets drawn in another set's frame: the path lies on the ring, so the two always turn together
const FRAME = { path: 'ring' };
// on a small screen held sideways the scene stands back to fit the strip above the panel (resize)
const STRIP_FIT = 0.9;
//#use frameOf buildScene buildSet sceneJoin updateSets~2 _vd viewDir narrowK lowK applyCamera _yA keepCamera resize
//#use LV updateLight
//#from e3_story
//#use head
// ================================================================== STORY ==
// The chapters, on story time (seconds): a key, the name on the timeline, and where each begins and ends.
const CH = [
  { key: 'ring', name: 'Ring', a: 0, b: 24 },
  { key: 'far', name: 'Far', a: 24, b: 46 },
  { key: 'short', name: 'Shortcuts', a: 46, b: 72 },
  { key: 'small', name: 'Small world', a: 72, b: 94 },
];
// Narration timing: [time in the recording, story time] pairs. No recording (captions only): the story's own clock.
const NARRATION_SYNC = [[0, 0], [CH[CH.length - 1].b, CH[CH.length - 1].b]];
//#use storyT narrT T_END
CH.forEach(c => { c.na = narrT(c.a); c.nb = narrT(c.b); }); // chapter times on the recording's clock
// the engine's own params beside the sets' (DEF): none here; none keyed at an even pace or on a log scale (evalTrack)
const DEF_MORE = {}, LIN = new Set(), LOG = new Set();
//#use C DEF buildDefaults TR key ramp evalTrack storyState fadeVal ST view fitShift
// each set's views nudged so they fit beside the side panel on a wide screen: none here
const FIT = {};
// how much further back a view stands on a phone held upright: the ring is wide
const NARROW = { ring: { default: 1.25, top: 1.25, low: 1.2 } };
//#use narrowOf anchorOf
//#use word
//#use inkCol swCol
const CYAN = '#46d9ff', AMBER = '#ffb43b', MAGENTA = '#ff5ad9';
// ------------------------------------------------------------------ facts --
// The numbers the story quotes, computed from the example's network (HELLO) at the rewiring the story shows: none,
// a few shortcuts (P1) and all links (1); the two people across the ring are A = 1 and B = 31.
const P1 = 0.05, A0 = 0, B0 = 30;
const f1 = x => (Math.round(x * 10) / 10).toFixed(1);
const pct = x => `${Math.round(100 * x)}%`;
const FACTS = (() => {
  const H = HELLO, at = p => Object.assign({ hops: (H.path(p, A0, B0) || []).length - 1 }, H.stats(p));
  return { n: H.N, k: H.K, links: H.links.length, none: at(0), few: at(P1), all: at(1) };
})();

function buildStory() {
  const F = FACTS, Z = F.none, S1 = F.few, R = F.all, H = HELLO;
  // fade a set in over [t0, t1] and out over [t2, t3]
  const show = (k, t0, t1, t2, t3) => { ramp(k + '_a', t0, t1, 0, 1); if (t2 !== undefined) ramp(k + '_a', t2, t3, 1, 0); };
  // values a set starts the story with (keyed at time 0, so a set's resting defaults never leak into the story)
  const start = vals => { for (const n in vals) if (n in DEF) key(n, 0, vals[n]); };
  const step = (at, out, col, b, text) => `<li data-at="${at}"${out ? ` data-out="${out}"` : ''} data-col="${col}" style="border-left-color:${swCol(col)}"><b style="color:${inkCol(col)}">${esc(b)}</b>${text}</li>`;
  // ------------------------------------------------------------ panel copy
  // (the headset's panel cannot scroll: parts that take turns in one place, each fading out as the next comes)
  const turns = (...parts) => `<div style="display:grid">${parts.map(p => `<div style="grid-area:1/1">${p}</div>`).join('')}</div>`;
  const html = {
    ring: `<h1 data-at="0.6">${esc(XR_TITLE)}</h1>
      <p class="lede" data-at="1.6">How a few shortcuts make a big world small</p>
      ${turns(`<p data-at="3" data-out="14.5">${cap(word(F.n))} people stand in a ring. Each one knows the ${word(F.k / 2)} people on either side: ${word(F.k)} friends each.</p>
        <p data-at="9" data-out="14.5">Friends of friends mostly know each other too, as in a village: ${pct(Z.clust)} of the pairs of anyone's friends are friends.</p>`,
      `<p data-at="15">How many handshakes link two people, on average? Count them along the friendships.</p>
        <p data-at="18" class="amber">Here: ${f1(Z.avg)}, the stack in the middle.</p>`)}`,
    far: `<h2 data-at="0.6">A long way round</h2>
      ${turns(`<p data-at="1.2" data-out="13.5">Take two people on opposite sides of the ring, A and B.</p>
        <p data-at="4" data-out="13.5">A message passed from friend to friend needs ${Z.hops} handshakes to get from A to B.</p>`,
      `<p data-at="14" class="amber">In a ring, the way across grows with its size: twice the people, twice the handshakes.</p>`)}`,
    short: `<h2 data-at="0.6">A few shortcuts</h2>
      ${turns(`<p data-at="1.2" data-out="15.5">Now a few people swap one friend for someone anywhere on the ring, picked at random.</p>
        <ul class="steps">${step(5, 15.5, AMBER, `${cap(word(S1.rewired))} of ${F.links} friendships`, 'move: each one a shortcut, arching over the ring')}</ul>`,
      `<p data-at="16" class="amber">The way from A to B drops to ${S1.hops} handshakes, and the average to ${f1(S1.avg)}.</p>
        <p data-at="19">Yet the ring still looks local: ${pct(S1.clust)} of friends' friends still know each other, against ${pct(Z.clust)} before.</p>`)}`,
    small: `<h2 data-at="0.6">Small worlds</h2>
      ${turns(`<p data-at="1.2" data-out="11.5">Rewire every link and the ring becomes a random tangle: ${f1(R.avg)} handshakes on average, but only ${pct(R.clust)} of friends' friends know each other.</p>`,
      `<p data-at="12">A few shortcuts are enough: close like a random network, local like a village. Duncan Watts and Steven Strogatz called this a small world.</p>
        <p data-at="16" class="amber">It helps explain why strangers are often only a few handshakes apart.</p>
        <p data-at="18.5"><button class="btn primary" id="btnGoExplore" type="button">Rewire it yourself</button></p>
        <p class="credits" data-at="19">An example network of ${F.n} people, made and measured here. After D. J. Watts and S. H. Strogatz, Collective dynamics of 'small-world' networks, Nature 393, 440 to 442 (1998).</p>`)}`,
  };

  const story = $('#story');
  story.innerHTML = CH.map(c => `<section class="ch" data-ch="${c.key}">${html[c.key]}</section>`).join('');
  CH.forEach(c => {
    const sec = story.querySelector(`[data-ch="${c.key}"]`);
    ST.items.push({ sec, ch: c, els: Array.from(sec.querySelectorAll('[data-at]')).map(el => ({
      el, at: c.a + parseFloat(el.dataset.at), out: el.dataset.out ? c.a + parseFloat(el.dataset.out) : c === CH[CH.length - 1] ? Infinity : c.b - 0.05, o: -1 })),
      grow: [] });
  });

  // ------------------------------------------------------------ timeline keys
  const wp = [];
  // a camera waypoint at time t: a set's named view, turned by spin degrees, optionally nudged
  const cam = (t, k, name, spin, ease, nudge) => {
    const v = view(k, name);
    v[0] += spin || 0;
    if (nudge) for (let i = 0; i < nudge.length; i++) v[i] += nudge[i] || 0;
    wp.push([t, ...v, ease, frameOf(k), narrowOf(k, name), fitShift(k, name)]);
  };
  // (the shortcuts' level: every link with a smaller draw has moved)
  const L1 = H.levelOf(P1);
  start({ ring_people: 0, ring_links: 0, ring_rw: 0, ring_count: 0, path_from: A0, path_to: B0, path_show: 0 });
  let a, b;
  // Sixty people in a ring, their links drawn round it, then the counter
  a = C.ring.a; b = C.ring.b;
  show('ring', 0.2, 1.5);
  ramp('ring_people', a + 2.5, a + 6.5, 0, 1);
  ramp('ring_links', a + 6, a + 10, 0, 1);
  ramp('ring_count', a + 15.5, a + 18, 0, 1);
  cam(a, 'ring', 'low', -30);
  cam(a + 9, 'ring', 'default', -12);
  cam(b - 0.5, 'ring', 'default', 6, 'spin');
  // A long way round: the chain from A to B, hop by hop
  a = C.far.a; b = C.far.b;
  show('path', a + 1, a + 2);
  ramp('path_show', a + 4, a + 12, 0, 1);
  cam(a + 3, 'ring', 'top', -4);
  cam(b - 0.5, 'ring', 'top', 6, 'spin');
  // A few shortcuts: the level rises to P1, each link moving at its own; the chain and the counter follow
  a = C.short.a; b = C.short.b;
  ramp('ring_rw', a + 5, a + 14, 0, L1);
  cam(a + 3, 'ring', 'low', -10);
  cam(a + 15, 'ring', 'default', 0);
  cam(b - 0.5, 'ring', 'default', 10, 'spin');
  // Small worlds: every link rewired, then back to a few
  a = C.small.a; b = C.small.b;
  ramp('ring_rw', a + 1, a + 7, L1, 1);
  ramp('ring_rw', a + 11, a + 15, 1, L1);
  cam(a + 2, 'ring', 'default', 4);
  cam(b, 'ring', 'default', 22, 'spin');
  // ---- sound effects (sfxCue: story time, a sound, where it comes from (set, anchor), its options)
  sfxCue(C.ring.a + 2.5, 'patter', 'ring', 'front', { dur: 4, gain: 0.3 });             // the people appear
  sfxCue(C.ring.a + 6, 'grow', 'ring', 'centre', { dur: 4, gain: 0.35 });               // their links
  sfxCue(C.ring.a + 15.5, 'rise', 'ring', 'top', { dur: 2.5, gain: 0.5 });              // the counter
  for (let h = 0; h < Z.hops; h += 3) sfxCue(C.far.a + 4 + 8 * h / Z.hops, 'pulse', 'path', 'a', { pitch: Math.pow(2, h / 24), gain: 0.4, seq: true });   // the chain, hop by hop
  // each shortcut as it moves (the level crossing its link's own)
  const rampAt = (t0, t1, v0, v1, v) => { let lo = 0, hi = 1; for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (v0 + (v1 - v0) * smooth(m) < v) lo = m; else hi = m; } return t0 + (t1 - t0) * lo; };
  H.links.filter(l => l.lv < L1).forEach((l, i) => sfxCue(rampAt(C.short.a + 5, C.short.a + 14, 0, L1, l.lv), 'snap', 'ring', 'centre', { pitch: Math.pow(2, i / 12), gain: 0.45 }));
  sfxCue(C.small.a + 1, 'whoosh', 'ring', 'centre', { dur: 6, pitch: 0.8 });              // every link rewired
  sfxCue(C.small.a + 11, 'whoosh', 'ring', 'centre', { dur: 4, pitch: 1.1 });             // and back to a few
  for (const n in TR) TR[n].sort((x, y) => x[0] - y[0]);
  buildCamera(wp);

  // --------------------------------------------------------- story labels
  // (the sets label their own parts; the story adds what the scene alone does not say)
  label('ring', 'side', '<b>Four friends</b> · each', C.ring.a + 8, C.ring.a + 14.5, 'cyn');
}
// no set turns into another at a hand-over (buildCamera's MORPH)
const MORPH = {};
//#use buildCamera setYaw smoothSeg spinEase storyCam LBL labelEl label sfxSpan buildSetLabels labelText
//#use setLabelAlpha~2 _v labelPos _placed placeLabels curCh updateStoryDOM trackHTML buildTimeline ICON_PLAY ICON_PAUSE
//#use lastTick updateTimeline
//#from e4_explore
// ================================================================ EXPLORE ==
// Explore mode, one tab: rewire the ring (the ring set's own control, as chips), pick two people (on the ring, or the
// pair across it) and see the shortest chain of handshakes between them, with the network's numbers, computed as you
// choose (HELLO).
const SCENES = [
  ['ring', 'Ring', 'Sixty people, each knowing their four nearest; rewire some of the friendships at random.'],
];
const SCENE_SHORT = {};
const TABS = [['network', 'Network']];
//#use ctlsOf ctlShown~2
// a, b: the two people picked (by number, 0 to 59; null none); pickT: when the last was picked (the chain is drawn
// from then)
const X = { tab: 'network', scene: 'ring', ctl: { ring: { rw: '0.05' } }, t0: 0, turn: 'on', a: A0, b: B0, pickT: 0 };
//#use XS
// params that pick something by number jump to their new value instead of easing through the ones in between
const STEP = new Set(['path_from', 'path_to']);
//#use orbit ctlValue ctlOf
// a view option's camera: the cam view of the same name
const CAM_ALIAS = {};
//#use camFor viewCam viewIs~2
// what the sets know (their api()): the ring's picking
const API = {};
//#use api NEXT
const isPerson = i => Number.isInteger(i) && i >= 0 && i < HELLO.N;
// the network the chips ask for: its probability and numbers, and the chain from A to B
const rwP = () => Math.max(0, Math.min(1, +ctlValue('ring', ctlOf('ring', 'rw')) || 0));
const netNow = () => { const p = rwP(), s = HELLO.stats(p), path = isPerson(X.a) && isPerson(X.b) && X.a !== X.b ? HELLO.path(p, X.a, X.b) : null; return { p, s, path }; };

// what the scene and the picks ask for: the ring with the chips' rewiring, and over it the chain from A to B, drawn
// hop by hop from the moment it was picked
function exploreTargets(t = performance.now()) {
  const k = X.scene, s = GL.sets[k], tg = Object.assign({}, s.params);
  tg[k + '_a'] = 1;
  const c = { t: (t - X.t0) / 1000 };
  for (const ct of s.controls || []) c[ct.key] = ctlValue(k, ct);
  if (s.explore) Object.assign(tg, s.explore(c));
  Object.assign(tg, { path_a: isPerson(X.a) ? 1 : 0, path_from: isPerson(X.a) ? X.a : -1, path_to: isPerson(X.b) ? X.b : -1, path_show: clamp((t - X.pickT) / 1500, 0, 1) });
  const out = {};
  for (const n in DEF) out[n] = n in tg ? tg[n] : n.endsWith('_a') ? 0 : XS[n];
  return out;
}
//#use exploreStep pushState openScene setCtl
// (sound effects: a control changed: the links move, or the view)
function ctlSound(k, key, v) {
  if (key === 'rw') sfxAct('snap', 'ring', 'centre', { pitch: 0.8 + 0.4 * Math.sqrt(+v || 0) }); else sfxAct('whoosh', k, null, { dur: 0.7, pitch: 1.1 });
}
//#use showView flyTo orbitStep flyNear sceneCtl
// --------------------------------------------------------------- actions --
// the two people: a and b (null none). Picked by hand (ui true) the chain is drawn again from A; a shared room's pair
// arriving (ui false) shows at once.
function setPair(a, b, ui = true) {
  a = isPerson(a) ? a : null; b = isPerson(b) && b !== a ? b : null;
  if (a === X.a && b === X.b) return;
  X.a = a; X.b = b;
  X.pickT = ui ? performance.now() : 0;
  if (ui && a !== null) sfxAct('clink', 'ring', 'centre', { pitch: b === null ? 1 : 1.25 });   // (sound effects: a person picked)
  renderAll();
}
// a person picked on the ring: the first is A, the next B; a third starts again from A; picking A or B again lets go
function pickPerson(i) {
  if (!isPerson(i)) return;
  if (i === X.a) setPair(X.b, null);
  else if (i === X.b) setPair(X.a, null);
  else if (X.a === null || X.b !== null) setPair(i, null);
  else setPair(X.a, i);
}

// ------------------------------------------------------- shared rooms --
// What everyone at a station sees alike in explore mode: the tab, the scene, the ring's controls (its rewiring and
// view) and the two people. The camera is each person's own. v: the shape of this state (a package changes it only
// together with v, which apply checks).
const COLLAB_V = 1;
//#use collabView collabSetView
function collabState() {
  const ctl = {};
  for (const [k] of SCENES) ctl[k] = Object.fromEntries(ctlsOf(k).map(c => [c.key, ctlValue(k, c)]));
  return { v: COLLAB_V, tab: X.tab, scene: X.scene, ctl, a: X.a, b: X.b };
}
// show another person's state with the story's own setters (so both panels follow); every field is checked, and the
// camera stays where this person has it
function collabApply(v) {
  if (!v || typeof v !== 'object' || v.v !== COLLAB_V) return;
  if (TABS.some(t => t[0] === v.tab) && v.tab !== X.tab) showTab(v.tab);
  if (SCENES.some(s => s[0] === v.scene) && v.scene !== X.scene) openScene(v.scene);
  for (const [k] of SCENES) for (const c of ctlsOf(k)) {
    const x = v.ctl && v.ctl[k] && v.ctl[k][c.key];
    if (!c.options.some(o => o[0] === x) || ctlValue(k, c) === x) continue;
    if (k === X.scene) setCtl(k, c.key, x); else (X.ctl[k] = X.ctl[k] || {})[c.key] = x;
  }
  if ((v.a === null || isPerson(v.a)) && (v.b === null || isPerson(v.b))) setPair(v.a, v.b, false);
  renderAll();
}

//#use chip cap
const who = i => (isPerson(i) ? `person ${i + 1}` : 'none');
// the network's numbers, as rows [name, value, more] for both panes
function statRows() {
  const { s, path } = netNow();
  return [['Handshakes', f1(s.avg), 'between two people, on average'], ['At most', String(s.most), 'the longest way between two'],
    ['Friends\' friends', pct(s.clust), 'who know each other'], ['Shortcuts', String(s.rewired), `of ${s.links} friendships moved`],
    ['A to B', path ? String(path.length - 1) : isPerson(X.a) && isPerson(X.b) ? 'no chain' : '–', path ? 'handshakes' : 'pick two people']]
    .concat(s.apart ? [['Apart', String(s.apart), 'pairs no chain links']] : []);
}
const NOTE = 'An example network of 60 people, made and measured here. After Watts and Strogatz (Nature, 1998).';
function buildExplore() {
  $('#explore').innerHTML = `
    <div class="tabs" role="tablist">${TABS.map(([k, n]) => `<button role="tab" type="button" data-tab="${k}" aria-selected="${k === X.tab}">${n}</button>`).join('')}</div>
    ${TABS.map(([k]) => `<div class="pane" id="pane-${k}" role="tabpanel"></div>`).join('')}`;
  document.querySelectorAll('#explore .tabs button').forEach(b => b.addEventListener('click', () => pickTab(b.dataset.tab)));
  // one click handler for the panes: buttons carry what they do in data attributes
  $('#explore').addEventListener('click', ev => {
    const b = ev.target.closest('[data-act]');
    if (!b) return;
    const v = b.dataset.v;
    ({
      scene: () => openScene(v),
      ctl: () => sceneCtl(b.dataset.scene || X.scene, b.dataset.ctl, v),
      across: () => setPair(A0, B0), clear: () => setPair(null, null),
    }[b.dataset.act] || (() => {}))();
  });
  renderAll();
  $('#viewctl').innerHTML = `<div class="grp"><span>Turn</span><div class="seg" data-ctl="turn" role="group" aria-label="Turn">${[['on', 'On'], ['off', 'Off']].map(([v, n]) => `<button type="button" data-v="${v}" aria-pressed="${X.turn === v}">${n}</button>`).join('')}</div></div>`;
  $('#viewctl').addEventListener('click', ev => {
    const b = ev.target.closest('[data-v]'), seg = b && b.closest('[data-ctl]');
    if (seg && seg.dataset.ctl === 'turn') setTurn(b.dataset.v);
  });
  showTab(X.tab);
}
//#use setTurn showTab
// a tab picked by hand
function pickTab(k) { showTab(k); }
function renderAll() { renderNetwork(); updateExtraLabels(); }
function renderNetwork() {
  const pane = $('#pane-network');
  if (!pane) return;
  const ch = c => c.options.map(([v, n]) => chip(`data-act="ctl" data-scene="ring" data-ctl="${c.key}" data-v="${v}"`, esc(n), ctlValue('ring', c) === v)).join('');
  pane.innerHTML = `<p class="sub">Rewire some of the friendships at random, and pick two people on the ring to see the shortest chain of handshakes between them. Every number is computed as you choose.</p>
    <p class="grp-h">Rewired links</p><div class="chips">${ch(ctlOf('ring', 'rw'))}</div>
    <p class="grp-h">Two people (click them on the ring)</p>
    <div class="chips">${chip('disabled', 'A: ' + who(X.a), false, CYAN)}${chip('disabled', 'B: ' + who(X.b), false, AMBER)}</div>
    <div class="chips">${chip('data-act="across"', 'Across the ring', X.a === A0 && X.b === B0)}${chip('data-act="clear"', 'Clear', false)}</div>
    <dl class="stats">${statRows().map(([k, v, more]) => `<dt>${esc(k)}</dt><dd>${esc(v)}<small>${esc(more)}</small></dd>`).join('')}</dl>
    <p class="grp-h">View</p><div class="chips">${ch(ctlOf('ring', 'view'))}</div>
    <p class="note">${esc(NOTE)}</p>`;
}
//#use updateExtraLabels

//#use _rc
// what a ray (a THREE.Raycaster in world coordinates) points at: { person } on the ring, or null
function pickWith(rc) {
  if (APP.mode !== 'explore' || X.scene !== 'ring') return null;
  const i = api('ring').pick ? api('ring').pick(rc) : -1;
  return isPerson(i) ? { person: i } : null;
}
//#use pickAt
// where a pick is, in its set's own frame (for the headset's ray and tip)
function pickPos(p) { return p && isPerson(p.person) ? HELLO.pos(p.person) : null; }
const pickText = p => {
  const i = p.person, g = HELLO.graph(rwP()), d = g.adj[i].length;
  return [`Person ${i + 1}`, `${d} friends${i === X.a ? ' · A' : i === X.b ? ' · B' : ''}`];
};
function choosePick(p) { if (p) pickPerson(p.person); }
//#use bindCanvas
//#from e5_xr
//#use WEBXR XR _xd _xq2 _xa _xX xrPlace xrPlaceLife xrCap xrRecenterAsk xrRecenter xrLifeHome xrLabelMode xrCardMode
//#use xrFreeOn xrSig xrWalking xrPanels xrRoomOnly xrAway _xrNoWalk xrIdle compileLate xrWarm xrCards xrAllHere xrCaption _fq yawOf
//#use xrQ xrSceneRot xrPanelPose xrRigTurn xrFace xrSettings LBL_STYLE labelWords labelPaint labelTex labelRedraw
//#use labelSprite labelSign dropSprite hideLabelXR placeLabelXR xrLabelH xrTip _prc pickMemo pickRay xrController xrLetGo buzz
//#use rayAngles startDrag dragGlobe xrPress xrPressScene xrRelease xrReleaseScene xrGrab xrGrabScene _gq carry
//#use xrCarryScene xrResize xrPoint xrBallHit xrSceneHit xrDrag xrSticks _xUp xrBegin xrPosed xrPointed xrUpdate
//#use xrExtraAlpha xrClickPick xrMinD xrZoom xrMsg xrStart xrOnReset xrEnterScene xrOnEnter xrStars XR_AWAY_MS
//#use xrVisibility xrFreshStart xrAdopt xrEnded xrOnEnd xrSetup

// the shell's Stories screen and the sticks on a carried scene or panel (v270)
//#use XR_HOME xrHomeOK xrHome steers stkCarry trigOnly trigFree holdStick HS holdSticks HOLD holdDz holdTrig holdInit OWN_ORDER ownNear ownUp ownFacing ownTurn ownIdx
//#from e6_panels
//#use head VC vfont cssColor rr wrapLines textBlock fitText fitTitle vButton swatch makePanel panelDepth panelTick
//#use panelPaint FADE FADECV panelFade panelSend panelPatch
//#use sigMain
// the story's own part of the main panel's signature (sigMain): '' (nothing beyond the chapter and its lines)
const sigMainS = () => '';
// explore mode in the main panel's signature: everything its panes show (drawn again only when this changes)
function sigMainX() {
  return ['x', audioLabel(), xrSig(), X.tab, X.scene, JSON.stringify(X.ctl), X.a, X.b].join('|');
}
// the station's story (slideshow, sound effects, shared rooms) and the panel's title: story.json's
const XR_HERE = KEY;
const XR_TITLE = (pkgMeta() || {}).title || KEY;
// the story's points (ul.steps) on the headset's panel (drawStoryEl): lines at most, and the colour of one without
// its own
const XR_STEP_LINES = 4, XR_STEP_COL = 'var(--amber)';
const FLOW_BOLD = true;
//#use xrLandingClose drawStoriesPane
//#use xrHint drawMain

//#use STY storyOpacity FADEB drawStoryPane drawStoryEl
//#use drawExplorePane
// explore mode's pane for each tab (drawExplorePane): the headset's twin of renderNetwork
function drawTabPane(ctx, P, x, y, W, bottom) { drawNetworkPane(ctx, P, x, y, W, bottom); }
//#use flow head~2 vSlider stats
function drawNetworkPane(ctx, P, x, y, W, bottom) {
  const ch = c => c.options.map(([v, n]) => ({ id: 'ctl:' + c.key + ':' + v, label: n, on: ctlValue('ring', c) === v, fn: () => sceneCtl('ring', c.key, v) }));
  y += textBlock(ctx, 'Rewire some of the friendships at random, and point at two people on the ring to see the shortest chain of handshakes between them.', x, y, W, 23, 32, VC.muted, 400, 3) + 12;
  y += head(ctx, x, y, 'Rewired links');
  y += flow(ctx, P, ch(ctlOf('ring', 'rw')), x, y, W, bottom, { px: 24, h: 56 }) + 14;
  y += head(ctx, x, y, 'Two people (press on them)');
  y += flow(ctx, P, [{ id: 'who:a', label: 'A: ' + who(X.a), col: CYAN }, { id: 'who:b', label: 'B: ' + who(X.b), col: AMBER },
    { id: 'across', label: 'Across the ring', on: X.a === A0 && X.b === B0, fn: () => setPair(A0, B0) }, { id: 'clear', label: 'Clear', fn: () => setPair(null, null) }], x, y, W, bottom, { px: 22, h: 50 }) + 16;
  y += stats(ctx, x, y, W, statRows()) + 10;
  y += head(ctx, x, y, 'View');
  y += flow(ctx, P, ch(ctlOf('ring', 'view')), x, y, W, bottom, { px: 22, h: 50 }) + 14;
  if (y + 40 < bottom) textBlock(ctx, NOTE, x, y, W, 21, 29, VC.faint, 400, Math.max(1, Math.min(2, Math.floor((bottom - y) / 29))));
}

//#use sigFoot drawFoot drawFootX
//#from e7_app
//#use AUD
// ------------------------------------------------------------- narration --
// Captions only by default. A recording, audio/narration.mp3 in the package (and NARRATION_SYNC in e3_story.js to
// match it), is played as soon as the index lists it (node tools/packages/scan.mjs): no file, no request for one.
const narrationFile = () => pkgUrl('audio/narration.mp3');
const hasNarration = () => { const m = pkgMeta(); return !!(m && m.files && m.files['audio/narration.mp3']); };
// (the shared audioInit, only when there is a recording: AUD stays null without one, and the lines that would play it
// do nothing, as in the design room)
function audioInit() {
  if (!hasNarration() && !ARR.url) return;
  AUD = HOST.audio.narration(arrVoice(), AUD_HOOKS);   // (an arrangement's recording, or the story's own)
  // react at once to play/pause, seeks, chapter jumps and mode changes
  for (const name of ['seek', 'togglePlay', 'enterExplore', 'enterStory']) {
    const f = APP[name];
    APP[name] = function (...args) { const r = f.apply(APP, args); if (AUD) { AUD.seeked(); audioSync(); } return r; };   // (AUD: a copy's recording may come and go)
  }
}
//#use audioSync audioFollow audioLabel audioToggle SLIDE slidesOn slideStop slideVoice slideStep slideTail slideSound
//#use slideNext slideToggle slideSig slideDOM SFXQ sfxCue sfxHold sfxN _sfv sfxWhere sfxPlay sfxHidden sfxAct sfxStep
//#use sfxPos
// ================================================================== APP ==
const APP = {
  mode: 'story', t: 0, playing: true,
  seek(t) { this.t = clamp(t, 0, T_END - 0.01); if (this.mode !== 'story') this.enterStory(this.t); },
  togglePlay() { if (this.mode !== 'story') return; if (this.t >= T_END - 0.05) this.t = 0; this.playing = !this.playing; },
  enterExplore() {
    if (this.mode === 'explore') return;
    this.mode = 'explore';
    document.body.classList.add('exploring');
    $('#btnMode').textContent = 'Replay story';
    // carry on from what the story shows: its look, its camera, its scene
    const ts = storyT(this.t), S = storyState(ts);
    for (const n in DEF) XS[n] = S[n];
    // (the set on show, or the one about to come: a short fade between two of the same set's views shows none)
    const S2 = storyState(Math.min(ts + 1.5, T_END));
    let best = SET_ORDER[0], ba = 0;
    for (const k of SET_ORDER) { const a = Math.max(S[k + '_a'], 0.9 * S2[k + '_a']); if (a > ba + 0.01 && SCENES.some(s => s[0] === k)) { ba = a; best = k; } }
    // the story's view, taken back into the set's own frame (explore shows sets unturned)
    const v = storyCam(ts).slice(0, 6), r = -setYaw(best, ts) * D2R, x = v[3], z = v[5];
    v[0] += r / D2R; v[3] = x * Math.cos(r) + z * Math.sin(r); v[5] = -x * Math.sin(r) + z * Math.cos(r);
    orbit.cur = v; orbit.to = null;
    X.scene = best; X.t0 = performance.now();
    // and pick the scene's controls that come closest to what the story was showing
    const s = GL.sets[best];
    X.ctl[best] = {};
    for (const ct of ctlsOf(best)) {
      let bo = ct.options[0][0], bd = Infinity;
      for (const [v] of ct.options) {
        const c = { t: 1e3 };
        for (const c2 of s.controls || []) c[c2.key] = c2 === ct ? v : ctlValue(best, c2);
        const tg = s.explore ? s.explore(c) : {};
        let d = 0;
        for (const n in tg) if (n in S && !n.endsWith('_a')) d += (tg[n] - S[n]) ** 2;
        if (d < bd) { bd = d; bo = v; }
      }
      X.ctl[best][ct.key] = bo;
    }
    // the story's two people carry over (shown at once), or the pair across the ring
    if (S.path_a > 0.5) { X.a = Math.round(S.path_from); X.b = Math.round(S.path_to); } else { X.a = A0; X.b = B0; }
    X.pickT = 0;
    ST.labels.forEach(L => { L.el.style.opacity = 0; L.o = 0; });
    showTab(X.tab); pushState(); renderAll();
    $('#panel').scrollTop = 0;
  },
  enterStory(t) {
    this.mode = 'story';
    document.body.classList.remove('exploring');
    $('#btnMode').textContent = 'Explore now';
    NEXT.length = 0; pushState();
    $('#tip').style.opacity = 0;
    this.t = t || 0; this.playing = true; curCh = null;
  },
};

//#use lastNow EXV
// (frame: nothing life size, low or on a floor; frameFloor, the frame's hook before the sets, reads the bench's switch)
const frameLife = () => false, frameLow = () => {}, frameFloor = () => manyStep();
// the headset bench's example switch (tools/bench/SPEC.md 23.2; README, "Switches for the bench"): hello.many, 0 to 200
// more cubes under the ring, default 0 (the story as shipped: none). Read every frame; outside a bench job that set it,
// HOST.bench.ab gives the default. A higher count builds the cubes it lacks, 25 a frame, saying GL.jobPend meanwhile, so
// the bench's build wait sees a switch that rebuilds. Each cube is drawn always (no culling): one draw call an eye
const MANY = { made: [], g: null, geo: null, mat: null };
function manyStep() {
  const v = HOST.bench && HOST.bench.ab ? +HOST.bench.ab('hello.many', 0) : 0, n = Number.isFinite(v) ? Math.max(0, Math.min(200, Math.round(v))) : 0;
  if (!n && !MANY.g) return;
  if (!MANY.g) { MANY.g = new THREE.Group(); GL.world.add(MANY.g); MANY.geo = new THREE.BoxGeometry(0.04, 0.04, 0.04); MANY.mat = new THREE.MeshStandardMaterial({ color: '#ffb43b', roughness: 0.6 }); }
  for (let k = 0; k < 25 && MANY.made.length < n; k++) {
    const i = MANY.made.length, m = new THREE.Mesh(MANY.geo, MANY.mat);
    m.position.set(((i % 20) - 9.5) * 0.08, -0.6 - Math.floor(i / 20) * 0.08, 0.3); m.frustumCulled = false;
    MANY.g.add(m); MANY.made.push(m);
  }
  GL.jobPend = MANY.made.length < n;
  for (let i = 0; i < MANY.made.length; i++) MANY.made[i].visible = i < n;
}
//#use pageIdle frame applyTheme LOAD init loadStep warm
// the rest of the start, the load's last step: the story's listeners, a link's place, the frame loop
function initEnd() {
  LBL.storyAll = ST.labels.concat(LBL.sets);
  LBL.exploreAll = () => LBL.sets.concat(LBL.extra);
  applyTheme();
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);
  (GL.mo = new MutationObserver(applyTheme)).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  $('#btnMode').addEventListener('click', () => (APP.mode === 'story' ? APP.enterExplore() : APP.enterStory(0)));
  document.addEventListener('click', ev => { if (ev.target.id === 'btnGoExplore') APP.enterExplore(); });
  document.addEventListener('keydown', ev => {
    if (ev.target.closest('input, textarea')) return;
    if (ev.key === ' ' && APP.mode === 'story' && !ev.target.closest('button')) { APP.togglePlay(); ev.preventDefault(); }
  });
  APP.playing = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  // the start screen pauses the story; picking this story again starts it from the top
  if (HOST.picking) APP.playing = false;
  window.addEventListener('storypause', () => { APP.playing = false; });
  window.addEventListener('storyrestart', () => { APP.enterStory(0); APP.playing = true; });
  const hp = new URLSearchParams(location.hash.slice(1));
  if (hp.has('t')) { APP.t = clamp(parseFloat(hp.get('t')) || 0, 0, T_END - 0.01); APP.playing = false; }
  if (hp.has('explore')) {
    APP.enterExplore();
    // #hello&explore&rw=0.1 (or 10%: the rewired links)&view=top, &a=1&b=31 (the two people), &tab=network, &now (no easing)
    const sc = hp.get('scene');
    if (sc && GL.sets[sc]) openScene(sc, false);
    orbit.cur = view(X.scene, viewCam(X.scene) || 'default'); orbit.to = null;
    for (const c of ctlsOf(X.scene)) {
      const q = String(hp.get(c.key) || '').toLowerCase(), o = q && c.options.find(([v, n]) => v.toLowerCase() === q || String(n).toLowerCase() === q);
      if (o) setCtl(X.scene, c.key, o[0]);
    }
    // &a=1&b=31: the two people, by their number on the ring (1 to 60; 0 none)
    if (hp.has('a') || hp.has('b')) setPair(parseInt(hp.get('a'), 10) - 1, parseInt(hp.get('b'), 10) - 1, false);
    if (hp.get('tab') && TABS.some(t => t[0] === hp.get('tab'))) pickTab(hp.get('tab'));
    if (hp.has('now')) { Object.assign(XS, exploreTargets()); orbit.cur = orbit.to || orbit.cur; orbit.to = null; }
    renderAll();
  }
  GL.renderer.setAnimationLoop(frame); // also drives the headset's frame loop
  if (HOST.session && GL.renderer.xr.isPresenting) xrAdopt();
  LOAD.t = setTimeout(() => $('#loading').classList.add('gone'), 120);   // (dispose clears it: a story picked meanwhile keeps its loading screen)
}
LOAD.t = setTimeout(init, 40);

//#use ARR

// what the app shell needs to change story (the same contract as stories/<key>.js)
return {
  inputs: () => XR.ctrls.map(c => c.src),
  caption: xrCaption,
  recenter: xrRecenterAsk,
  panels: () => (XR.main && XR.foot ? { main: XR.main, foot: XR.foot } : null),   // (for the shell's menu, its Story tab)
  xrPose: () => (XR.on ? { rp: GL.rig.position.clone(), rq: GL.rig.quaternion.clone(), off: XR.globeOff.clone(), s: XR.size, held: XR.ctrls.map(c => (c.grab ? c.grab.target : '')).join(' '),
    pp: XR.panelGroup.position.clone(), pr: yawOf(XR.panelGroup.quaternion, XR.panelGroup.rotation.y), rot: XR.rot.clone(), pq: XR.panelGroup.quaternion.clone() } : null),
  // shared rooms (shared.js): the clock is APP's, the shared state the explore panes, and there are no effects
  collab: {
    APP, scene: () => (LOAD.done ? GL.scene : null), state: collabState, apply: v => { SFXQ.quiet++; try { return collabApply(v); } finally { SFXQ.quiet--; } }, view: collabView, setView: collabSetView,
    hover: i => { const c = XR.ctrls[i]; return c && c.hover ? c.ray.scale.z : 0; },
    panel(p, yaw, q) { xrPanelPose(p, yaw, q); },
    place(o, s, q) { XR.globeOff.fromArray(o); XR.size = s; xrSceneRot(q); },
  },
  // arrangements (tools/engine/SPEC.md): the story's own timeline as data, an arrangement laid over it, the one laid
  arrange: ARR_API,
  // for tests and the browser console: HOST.cur.peek('APP.t')
  peek: src => eval(src),
  dispose() {
    // timers left running must not write into the next story's panes (they share ids) or build this one after all
    LOAD.gone = true; clearTimeout(LOAD.t); clearTimeout(xrMsg.t);
    if (GL.mo) GL.mo.disconnect();
    if (XR.session) XR.session.removeEventListener('visibilitychange', xrVisibility);
    if (GL.scene) GL.scene.traverse(o => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) [].concat(o.material).forEach(m => { if (m.map) m.map.dispose(); if (m.uniforms) for (const u of Object.values(m.uniforms)) if (u.value && u.value.isTexture) u.value.dispose(); m.dispose(); });
    });
  },
};
});
