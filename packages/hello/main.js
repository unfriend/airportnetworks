//#from e1_head
// A story package (tools/packages/SPEC.md): what it shows, who made it and where its numbers come from are in the
// README.md beside this file.
// Runs inside index.html, which owns the page, the renderer and the headset session.
// Built by src/build.mjs from the app's kit (tools/engine/kit.js), the shared engine parts (tools/engine/), the default
// engine files (tools/engine/defaults/) and the sets and engine files in src/: edit those, not this file.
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
// The story's data and the numbers it quotes (tools/packages/AUTHORING.md, section 3, "A file of data or helpers"): a file of
// sets/ that is not a set, first in build.mjs's SETS. The example's network, after Watts and Strogatz (Nature, 1998): N
// people on a ring, each knowing the K/2 nearest on either side; each of those links may be rewired, keeping one end and
// moving the other to someone anywhere on the ring (a seeded draw, so every device and every run shows the same network).
// A link is rewired at probability p when its own draw u is below p, so raising p only adds shortcuts and lowering it takes
// them back. Every number the story and the panes quote is computed here, on this example (HELLO_DATA.facts, FACTS in the
// text; stats and path as explore mode asks), never typed in; src/test-data.mjs checks them again in Node.
const HELLO_DATA = (() => {
  const N = 60, K = 4, SEED = 20251119;
  // the few shortcuts the story shows (P1: 5 % of the links rewired) and the two people across the ring it follows, A and B
  const P1 = 0.05, A0 = 0, B0 = 30;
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
  // what the text quotes, computed from the network above at the rewiring the story shows: none, a few shortcuts (P1) and
  // every link; hops, the handshakes from A to B
  const at = p => Object.assign({ hops: (path(p, A0, B0) || []).length - 1 }, stats(p));
  const facts = { n: N, k: K, links: links.length, none: at(0), few: at(P1), all: at(1) };
  return { N, K, SEED, P1, A0, B0, links, pOf, levelOf, graph, stats, path, pos, arc, ringD, facts };
})();

// The ring set: the example's 60 people on a ring of radius 1 (HELLO_DATA), each with a link to the four nearest, and the
// shortcuts that rewiring makes, arching over the ring; in the middle a counter, a stack of discs as high as the
// average number of handshakes between two people (computed for the network on show).
// params: ring_people (0..1, the people appear round the ring), ring_links (0..1, their links drawn), ring_rw (the
// rewiring level 0..1: HELLO_DATA.pOf gives the probability; each link moves at its own level, its old line fading as the
// new arch grows), ring_count (0..1, the counter).
SETS.ring = function (K) {
  const { THREE, clamp, prog, rgb } = K;
  const set = K.newSet('ring');
  const H = HELLO_DATA, N = H.N, L = H.links, SEG = 16;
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
  // (what the frame shows, kept in one object: no allocation a frame)
  const cur = { p: 0, s: H.stats(0), count: 0 };
  function update(S) {
    const lv = clamp(S.ring_rw, 0, 1), p = H.pOf(lv), st = H.stats(p), show = clamp(S.ring_people, 0, 1);
    cur.p = p; cur.s = st; cur.count = clamp(S.ring_count, 0, 1);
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

// The path set: the shortest chain of friends between two people of the ring (HELLO_DATA.path, on the network the ring set
// shows: it reads ring_rw), as a glowing tube that runs hop by hop along the links, the two people ringed.
// params: path_from, path_to (the two people, by number; -1 none: they jump, never ease), path_show (0..1, the hops
// drawn one after the other). Drawn over the ring set, in the same frame.
SETS.path = function (K) {
  const { THREE, clamp, rgb } = K;
  const set = K.newSet('path');
  const H = HELLO_DATA, N = H.N, SEG = 12, MAXH = 24;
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
  // (what the frame shows, kept in one object: no allocation a frame)
  const cur = { path: null, from: -1, to: -1 };
  function update(S) {
    const p = H.pOf(clamp(S.ring_rw || 0, 0, 1)), from = Math.round(S.path_from), to = Math.round(S.path_to);
    const path = from >= 0 && to >= 0 && from !== to ? H.path(p, from, to) : null, hops = path ? Math.min(MAXH, path.length - 1) : 0;
    cur.path = path; cur.from = from; cur.to = to;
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
    for (let k = 0; k < 2; k++) { const i = k ? to : from; ends[k].visible = i >= 0 && i < N; if (ends[k].visible) ends[k].position.fromArray(H.pos(i)); }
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

// ============================================================= TIMELINE ==
// the timeline as data: src/timeline.json, pasted by the build with its fingerprint (tools/engine/SPEC.md, "The timeline as data")
const TIMELINE = {"v":1,"chapters":[{"key":"ring","name":"Ring","a":0,"b":24},{"key":"far","name":"Far","a":24,"b":46},{"key":"short","name":"Shortcuts","a":46,"b":72},{"key":"small","name":"Small world","a":72,"b":94}],"start":{"ring_people":0,"ring_links":0,"ring_rw":0,"ring_count":0,"path_from":"$A0","path_to":"$B0","path_show":0},"ev":[{"t":0,"on":"camera","what":"cam","set":"ring","view":"low","spin":-30},{"t":0.2,"on":"ring","what":"show","dur":1.3},{"t":0.6,"on":"panel","what":"line","line":"ring.title"},{"t":1.6,"on":"panel","what":"line","line":"ring.lede"},{"t":2.5,"on":"ring_people","what":"ramp","dur":4,"from":0,"to":1},{"t":2.5,"on":"sound","what":"cue","name":"patter","set":"ring","at":"front","opt":{"dur":4,"gain":0.3},"note":"the people appear"},{"t":3,"on":"panel","what":"line","line":"ring.people","dur":11.5},{"t":6,"on":"ring_links","what":"ramp","dur":4,"from":0,"to":1},{"t":6,"on":"sound","what":"cue","name":"grow","set":"ring","at":"centre","opt":{"dur":4,"gain":0.35},"note":"their links"},{"t":8,"on":"labels","what":"label","set":"ring","at":"side","html":"{lbl.friends}","dur":6.5,"cls":"cyn"},{"t":9,"on":"camera","what":"cam","set":"ring","view":"default","spin":-12},{"t":9,"on":"panel","what":"line","line":"ring.village","dur":5.5},{"t":15,"on":"panel","what":"line","line":"ring.ask"},{"t":15.5,"on":"ring_count","what":"ramp","dur":2.5,"from":0,"to":1},{"t":15.5,"on":"sound","what":"cue","name":"rise","set":"ring","at":"top","opt":{"dur":2.5,"gain":0.5},"note":"the counter"},{"t":18,"on":"panel","what":"line","line":"ring.here"},{"t":23.5,"on":"camera","what":"cam","set":"ring","view":"default","spin":6,"ease":"spin"},{"t":24.6,"on":"panel","what":"line","line":"far.title"},{"t":25,"on":"path","what":"show","dur":1},{"t":25.2,"on":"panel","what":"line","line":"far.ab","dur":12.3},{"t":27,"on":"camera","what":"cam","set":"ring","view":"top","spin":-4},{"t":28,"on":"path_show","what":"ramp","dur":8,"from":0,"to":1},{"t":28,"on":"panel","what":"line","line":"far.hops","dur":9.5},{"t":38,"on":"panel","what":"line","line":"far.grows"},{"t":45.5,"on":"camera","what":"cam","set":"ring","view":"top","spin":6,"ease":"spin"},{"t":46.6,"on":"panel","what":"line","line":"short.title"},{"t":47.2,"on":"panel","what":"line","line":"short.swap","dur":14.3},{"t":49,"on":"camera","what":"cam","set":"ring","view":"low","spin":-10},{"t":51,"on":"ring_rw","what":"ramp","dur":9,"from":0,"to":"$L1"},{"t":51,"on":"panel","what":"line","line":"short.links","dur":10.5},{"t":61,"on":"camera","what":"cam","set":"ring","view":"default","spin":0},{"t":62,"on":"panel","what":"line","line":"short.drop"},{"t":65,"on":"panel","what":"line","line":"short.local"},{"t":71.5,"on":"camera","what":"cam","set":"ring","view":"default","spin":10,"ease":"spin"},{"t":72.6,"on":"panel","what":"line","line":"small.title"},{"t":73,"on":"ring_rw","what":"ramp","dur":6,"from":"$L1","to":1},{"t":73,"on":"sound","what":"cue","name":"whoosh","set":"ring","at":"centre","opt":{"dur":6,"pitch":0.8},"note":"every link rewired"},{"t":73.2,"on":"panel","what":"line","line":"small.tangle","dur":10.3},{"t":74,"on":"camera","what":"cam","set":"ring","view":"default","spin":4},{"t":83,"on":"ring_rw","what":"ramp","dur":4,"from":1,"to":"$L1"},{"t":83,"on":"sound","what":"cue","name":"whoosh","set":"ring","at":"centre","opt":{"dur":4,"pitch":1.1},"note":"and back to a few"},{"t":84,"on":"panel","what":"line","line":"small.enough"},{"t":88,"on":"panel","what":"line","line":"small.strangers"},{"t":90.5,"on":"panel","what":"line","line":"small.go"},{"t":91,"on":"panel","what":"line","line":"small.credits"},{"t":94,"on":"camera","what":"cam","set":"ring","view":"default","spin":22,"ease":"spin"}],"fp":"fb6a50d0","narration":{"sync":[[0,0],[94,94]],"ends":{}}};

// ================================================================= TEXT ==
// the story's words by key and language: src/text.json, pasted by the build (tools/engine/SPEC.md, "Translations as data (T1)")
const TEXT = {"langs":["en"],"strings":{"ch.ring":{"en":"Ring"},"ch.far":{"en":"Far"},"ch.short":{"en":"Shortcuts"},"ch.small":{"en":"Small world"},"ring.lede":{"en":"How a few shortcuts make a big world small"},"ring.people":{"en":"{0} people stand in a ring. Each one knows the {1} people on either side: {2} friends each."},"ring.village":{"en":"Friends of friends mostly know each other too, as in a village: {0} of the pairs of anyone's friends are friends."},"lbl.friends":{"en":"<b>Four friends</b> · each"},"ring.ask":{"en":"How many handshakes link two people, on average? Count them along the friendships."},"ring.here":{"en":"Here: {0}, the stack in the middle."},"far.title":{"en":"A long way round"},"far.ab":{"en":"Take two people on opposite sides of the ring, A and B."},"far.hops":{"en":"A message passed from friend to friend needs {0} handshakes to get from A to B."},"far.grows":{"en":"In a ring, the way across grows with its size: twice the people, twice the handshakes."},"short.title":{"en":"A few shortcuts"},"short.swap":{"en":"Now a few people swap one friend for someone anywhere on the ring, picked at random."},"short.links.name":{"en":"{0} of {1} friendships"},"short.links":{"en":"move: each one a shortcut, arching over the ring"},"short.drop":{"en":"The way from A to B drops to {0} handshakes, and the average to {1}."},"short.local":{"en":"Yet the ring still looks local: {0} of friends' friends still know each other, against {1} before."},"small.title":{"en":"Small worlds"},"small.tangle":{"en":"Rewire every link and the ring becomes a random tangle: {0} handshakes on average, but only {1} of friends' friends know each other."},"small.enough":{"en":"A few shortcuts are enough: close like a random network, local like a village. Duncan Watts and Steven Strogatz called this a small world."},"small.strangers":{"en":"It helps explain why strangers are often only a few handshakes apart."},"small.go":{"en":"Rewire it yourself"},"small.credits":{"en":"An example network of {0} people, made and measured here. After D. J. Watts and S. H. Strogatz, Collective dynamics of 'small-world' networks, Nature 393, 440 to 442 (1998)."},"tab.network":{"en":"Network"},"scene.ring":{"en":"Ring"},"scene.ring.about":{"en":"{0} people, each knowing their {1} nearest; rewire some of the friendships at random."},"x.sub.page":{"en":"Rewire some of the friendships at random, and pick two people on the ring to see the shortest chain of handshakes between them. Every number is computed as you choose."},"x.sub.xr":{"en":"Rewire some of the friendships at random, and point at two people on the ring to see the shortest chain of handshakes between them."},"x.rw":{"en":"Rewired links"},"x.two.page":{"en":"Two people (click them on the ring)"},"x.two.xr":{"en":"Two people (press on them)"},"x.a":{"en":"A: {0}"},"x.b":{"en":"B: {0}"},"x.person":{"en":"person {0}"},"x.person.big":{"en":"Person {0}"},"x.none":{"en":"none"},"x.friends":{"en":"{0} friends"},"x.across":{"en":"Across the ring"},"x.clear":{"en":"Clear"},"x.avg":{"en":"Handshakes"},"x.avg.more":{"en":"between two people, on average"},"x.most":{"en":"At most"},"x.most.more":{"en":"the longest way between two"},"x.clust":{"en":"Friends' friends"},"x.clust.more":{"en":"who know each other"},"x.short":{"en":"Shortcuts"},"x.short.more":{"en":"of {0} friendships moved"},"x.ab":{"en":"A to B"},"x.ab.none":{"en":"no chain"},"x.ab.more":{"en":"handshakes"},"x.ab.pick":{"en":"pick two people"},"x.apart":{"en":"Apart"},"x.apart.more":{"en":"pairs no chain links"},"x.view":{"en":"View"},"x.note":{"en":"An example network of {0} people, made and measured here. After Watts and Strogatz (Nature, 1998)."}}};

// the sets, in the order the build names them (src/build.mjs), written by the build (tools/engine/SPEC.md, "One list of sets")
const SET_ORDER = ['ring', 'path'];

//#from e2_scene
//#use head GL
// (SET_ORDER, the sets in the order the story shows them: the build writes it from build.mjs's list, unless the story
// declares its own; tools/engine/SPEC.md, "One list of sets")
// on a small screen held sideways the scene stands back to fit the strip above the panel (resize)
//#use STRIP_FIT frameOf buildScene buildSet sceneJoin updateSets~2 _vd viewDir narrowK lowK applyCamera _yA keepCamera resize
//#use LV updateLight
// The default scene (tools/engine/defaults/e2_scene.js, its later changes reaching this story) and this story's own lines
// after it. FRAME: the default says no set is drawn in another's frame; here the path lies on the ring, so the two always
// turn together
const FRAME = { path: 'ring' };
// The frame's three hooks (the default's frameLife line, which declares them empty, is dropped in engine/e7_app.js; they
// stand here because e7_app.js's own lines come after the story's return, where a const is never reached): nothing life
// size or low; frameFloor, the frame's hook before the sets, reads the headset bench's example switch
const frameLife = () => false, frameLow = () => {}, frameFloor = () => manyStep();
// The bench's example switch (tools/bench/SPEC.md 23.2; README, "Switches for the bench"): hello.many, 0 to 200 more cubes
// under the ring, default 0 (the story as shipped: none). Read every frame; outside a bench job that set it, HOST.bench.ab
// gives the default. A higher count builds the cubes it lacks, 25 a frame, saying GL.jobPend meanwhile, so the bench's build
// wait sees a switch that rebuilds. Each cube is drawn always (no culling): one draw call an eye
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
//#from e3_story
// ================================================================== STORY ==
// Six handshakes' content: how far back a view stands on a phone, the numbers it quotes, each chapter's words and what its
// timeline works out rather than places. The rest is shared (the group @story-std: tools/engine/SPEC.md, "The standard story
// and explore mode"). The sets are listed once, in build.mjs, which writes SET_ORDER from that list. The chapters and the
// timed changes are data, src/timeline.json (tools/packages/AUTHORING.md, section 4); retime a copy in the studio's lane view
// and bake it back with node tools/engine/bake.mjs hello. The words are data too, src/text.json (section 15), read here by
// T('<key>', ...values) ({0}, {1} ... filled in), a chapter's name by ch.<key>. No recording: captions only, the story on its
// own clock (the timeline's narration, [[0, 0], [94, 94]]).
//#use head
// the story's words by key and language (T1: src/text.json), before the chapters, which are named in the language on show
//#use LANGS langStart LANG T num chName langSwitch storyPanel langRows setLang
// the chapters and the narration's timing, both the timeline's data (src/timeline.json: its chapters and its narration)
//#use TL_KINDS tlNorm tlChapters~2 TLX CH tlNarration storyT narrT T_END chNarrT
//#use DEF_MORE C DEF buildDefaults TR key ramp evalTrack storyState fadeVal ST view fitShift
//#use FIT narrowOf anchorOf API f2 word listOf inkCol swCol
//#use MORPH buildCamera setYaw smoothSeg spinEase storyCam LBL labelEl label~2 sfxSpan buildSetLabels labelText
//#use tlLines tlCheck tlBuild tlRun tlAt tlApply
//#use setLabelAlpha~2 _v labelPos _placed placeLabels curCh updateStoryDOM trackHTML buildTimeline ICON_PLAY ICON_PAUSE
//#use lastTick updateTimeline
// how much further back a view stands on a phone held upright: the ring is wide
const NARROW = { ring: { default: 1.25, top: 1.25, low: 1.2 } };
const CYAN = '#46d9ff', AMBER = '#ffb43b';
// the numbers the story quotes, computed once from the data (sets/data.js), never typed into the text; the rewiring the
// story shows (P1) and the two people across the ring it follows (A0 and B0, people 1 and 31)
const FACTS = HELLO_DATA.facts, P1 = HELLO_DATA.P1, A0 = HELLO_DATA.A0, B0 = HELLO_DATA.B0;
// a number with one decimal and a share as a percentage (num() writes whole numbers only)
const f1 = x => (Math.round(x * 10) / 10).toFixed(1);
const pct = x => `${Math.round(100 * x)}%`;

// Each chapter's text. A line carries a name, data-line="<chapter>.<name>": its line event in timeline.json says when it
// comes in (and, with a dur, when it goes). The headset's panel cannot scroll, so no chapter shows more than fits at once:
// parts that take turns in one place (turns), each fading out as the next comes.
function storyHTML() {
  const F = FACTS, Z = F.none, S1 = F.few, R = F.all;
  const step = (line, col, b, text) => `<li data-line="${line}" data-col="${col}" style="border-left-color:${swCol(col)}"><b style="color:${inkCol(col)}">${esc(b)}</b>${text}</li>`;
  const turns = (...parts) => `<div style="display:grid">${parts.map(p => `<div style="grid-area:1/1">${p}</div>`).join('')}</div>`;
  return {
    ring: `<h1 data-line="ring.title">${esc(XR_TITLE)}</h1>
      <p class="lede" data-line="ring.lede">${T('ring.lede')}</p>
      ${turns(`<p data-line="ring.people">${T('ring.people', cap(word(F.n)), word(F.k / 2), word(F.k))}</p>
        <p data-line="ring.village">${T('ring.village', pct(Z.clust))}</p>`,
      `<p data-line="ring.ask">${T('ring.ask')}</p>
        <p data-line="ring.here" class="amber">${T('ring.here', f1(Z.avg))}</p>`)}`,
    far: `<h2 data-line="far.title">${T('far.title')}</h2>
      ${turns(`<p data-line="far.ab">${T('far.ab')}</p>
        <p data-line="far.hops">${T('far.hops', Z.hops)}</p>`,
      `<p data-line="far.grows" class="amber">${T('far.grows')}</p>`)}`,
    short: `<h2 data-line="short.title">${T('short.title')}</h2>
      ${turns(`<p data-line="short.swap">${T('short.swap')}</p>
        <ul class="steps">${step('short.links', AMBER, T('short.links.name', cap(word(S1.rewired)), num(F.links)), T('short.links'))}</ul>`,
      `<p data-line="short.drop" class="amber">${T('short.drop', S1.hops, f1(S1.avg))}</p>
        <p data-line="short.local">${T('short.local', pct(S1.clust), pct(Z.clust))}</p>`)}`,
    small: `<h2 data-line="small.title">${T('small.title')}</h2>
      ${turns(`<p data-line="small.tangle">${T('small.tangle', f1(R.avg), pct(R.clust))}</p>`,
      `<p data-line="small.enough">${T('small.enough')}</p>
        <p data-line="small.strangers" class="amber">${T('small.strangers')}</p>
        <p data-line="small.go"><button class="btn primary" id="btnGoExplore" type="button">${T('small.go')}</button></p>
        <p class="credits" data-line="small.credits">${T('small.credits', num(F.n))}</p>`)}`,
  };
}
// the values the timeline names as "$name": the shortcuts' rewiring level ($L1: every link with a smaller draw has moved)
// and the two people ($A0, $B0)
function storyVals() { return { L1: HELLO_DATA.levelOf(P1), A0, B0 }; }
// the moment the ramp from t0 to t1 (v0 to v1, eased as evalTrack eases it) crosses v
const rampAt = (t0, t1, v0, v1, v) => { let lo = 0, hi = 1; for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (v0 + (v1 - v0) * smooth(m) < v) lo = m; else hi = m; } return t0 + (t1 - t0) * lo; };
// what the timeline works out rather than places: the sound effects that follow the data's ramps (tlAt finds each ramp by
// its values, which a retime keeps: the chain's from 0 to 1, the shortcuts' from 0 to $L1), so a retimed copy moves them
// with its ramps. sfxCue: story time, a sound, where it comes from (set, anchor), its options
function storyTimed() {
  const Z = FACTS.none, L1 = HELLO_DATA.levelOf(P1);
  const ps = tlAt('path_show', { from: 0, to: 1 }), rw = tlAt('ring_rw', { from: 0, to: '$L1' });
  if (ps) for (let h = 0; h < Z.hops; h += 3) sfxCue(ps.t + ps.dur * h / Z.hops, 'pulse', 'path', 'a', { pitch: Math.pow(2, h / 24), gain: 0.4, seq: true });   // the chain, hop by hop
  if (rw) HELLO_DATA.links.filter(l => l.lv < L1).forEach((l, i) => sfxCue(rampAt(rw.t, rw.t + rw.dur, 0, L1, l.lv), 'snap', 'ring', 'centre', { pitch: Math.pow(2, i / 12), gain: 0.45 }));   // each shortcut as it moves
}
// the story panel from storyHTML(), then everything timed, built from the data (@story-end)
function buildStory() {
//#use panelWrite
//#use cam storyRun
}
//#from e4_explore
// ================================================================ EXPLORE ==
// Explore mode, one tab: rewire the ring (the ring set's own control, as chips), pick two people (on the ring, or the pair
// across it) and see the shortest chain of handshakes between them, with the network's numbers, computed as you choose
// (HELLO_DATA). The rest is shared: the group @explore-std, last (tools/engine/SPEC.md, "The standard story and explore
// mode"; tools/packages/AUTHORING.md, section 5), less the parts this story writes itself, named on its line: STEP (two
// params that jump), ctlSound (its own sounds) and the four that pick (pickWith, pickPos, pickText, choosePick).
// the scenes: [set, name, words]; each a set of build.mjs's list
const SCENES = [
  ['ring', T('scene.ring'), T('scene.ring.about', num(HELLO_DATA.N), word(HELLO_DATA.K))],
];
const TABS = [['network', T('tab.network')]];
const isPerson = i => Number.isInteger(i) && i >= 0 && i < HELLO_DATA.N;
// the shared state beyond the tab, the scene and the ring's controls, each field once (XDEF: its first value, its kind and
// check, its setter): a and b, the two people picked (by number, 0 to 59; null none), set together
const XDEF = {
  'a b': { first: [A0, B0], kind: 'int|null', ok: isPerson, set: (a, b) => setPair(a, b, false) },
};
// the shape of the shared state (the build records it in src/shape.json and refuses a changed shape under the same v)
const COLLAB_V = 1;
// the network the chips ask for: its probability and numbers, and the chain from A to B
const rwP = () => Math.max(0, Math.min(1, +ctlValue('ring', ctlOf('ring', 'rw')) || 0));
const netNow = () => { const p = rwP(), s = HELLO_DATA.stats(p), path = isPerson(X.a) && isPerson(X.b) && X.a !== X.b ? HELLO_DATA.path(p, X.a, X.b) : null; return { p, s, path }; };
const who = i => (isPerson(i) ? T('x.person', i + 1) : T('x.none'));
// the network's numbers, as rows [name, value, more] for both panes
function statRows() {
  const { s, path } = netNow();
  return [[T('x.avg'), f1(s.avg), T('x.avg.more')], [T('x.most'), String(s.most), T('x.most.more')],
    [T('x.clust'), pct(s.clust), T('x.clust.more')], [T('x.short'), String(s.rewired), T('x.short.more', num(s.links))],
    [T('x.ab'), path ? String(path.length - 1) : isPerson(X.a) && isPerson(X.b) ? T('x.ab.none') : '–', path ? T('x.ab.more') : T('x.ab.pick')]]
    .concat(s.apart ? [[T('x.apart'), String(s.apart), T('x.apart.more')]] : []);
}
// the Network tab described once (PANES): the page's pane and the headset's both come from it, each row with its words for
// each side where they differ and the headset's sizes where they are not the defaults
const PANES = {
  network: () => [
    { sub: { page: T('x.sub.page'), xr: T('x.sub.xr') } },
    { head: T('x.rw'), ctl: ['ring', 'rw'], px: 24, h: 56 },
    { head: { page: T('x.two.page'), xr: T('x.two.xr') } },
    { chips: () => [[{ id: 'who:a', label: T('x.a', who(X.a)), col: CYAN }, { id: 'who:b', label: T('x.b', who(X.b)), col: AMBER }],
      [{ id: 'across', label: T('x.across'), on: X.a === A0 && X.b === B0, act: () => setPair(A0, B0) }, { id: 'clear', label: T('x.clear'), act: () => setPair(null, null) }]], gap: 16 },
    { stats: statRows },
    { head: T('x.view'), ctl: ['ring', 'view'] },
    { note: T('x.note', num(HELLO_DATA.N)), room: 40, lines: 2 },
  ],
};
//#use SCENE_SHORT ctlsOf ctlShown~2 XKEYS xFirst X XS orbit ctlValue ctlOf CAM_ALIAS camFor viewCam viewIs~2 api NEXT
// each control described once (F4): a field's slider, switch and param, from XDEF
//#use xOf xCtl NUM TOGGLE sOf vOf numOf xSet setNum syncNums xToggle xParams
//#use exploreTargets~2 exploreStep pushState openScene setCtl showView flyTo orbitStep flyNear sceneCtl
//#use collabView collabSetView xOk~2 xApply collabState collabApply
//#use chip cap buildExplore setTurn showTab pickTab renderAll sceneRows
//#use PANE_ACT paneWords paneRows~2 ctlRow paneItems paneCtl paneKey renderPane renderPanes paneClick paneInput paneEnter updateExtraLabels
//#use _rc pickAt bindCanvas
// the page's rows of numbers (the stats row above draws with it; the build names such a part when a row needs one)
//#use statsHtml
// params that pick something by number jump to their new value instead of easing through the ones in between
const STEP = new Set(['path_from', 'path_to']);
// (sound effects: a control changed: the links move, or the view)
function ctlSound(k, key, v) {
  if (key === 'rw') sfxAct('snap', 'ring', 'centre', { pitch: 0.8 + 0.4 * Math.sqrt(+v || 0) }); else sfxAct('whoosh', k, null, { dur: 0.7, pitch: 1.1 });
}
// over the ring the chain from A to B, drawn hop by hop from the moment it was picked by hand (pickT; 0: shown at once), as
// what the scene's targets add (exploreMore: what XDEF's fields cannot say as one param each)
let pickT = 0;
function exploreMore(tg) {
  Object.assign(tg, { path_a: isPerson(X.a) ? 1 : 0, path_from: isPerson(X.a) ? X.a : -1, path_to: isPerson(X.b) ? X.b : -1, path_show: clamp((performance.now() - pickT) / 1500, 0, 1) });
}
// --------------------------------------------------------------- actions --
// the two people: a and b (null none). Picked by hand (ui true) the chain is drawn again from A; a shared room's pair
// arriving (ui false) shows at once.
function setPair(a, b, ui = true) {
  a = isPerson(a) ? a : null; b = isPerson(b) && b !== a ? b : null;
  if (a === X.a && b === X.b) return;
  X.a = a; X.b = b;
  pickT = ui ? performance.now() : 0;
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
// what a ray (a THREE.Raycaster in world coordinates) points at: { person } on the ring, or null
function pickWith(rc) {
  if (APP.mode !== 'explore' || X.scene !== 'ring') return null;
  const i = api('ring').pick ? api('ring').pick(rc) : -1;
  return isPerson(i) ? { person: i } : null;
}
// where a pick is, in its set's own frame (for the headset's ray and tip)
function pickPos(p) { return p && isPerson(p.person) ? HELLO_DATA.pos(p.person) : null; }
const pickText = p => {
  const i = p.person, d = HELLO_DATA.graph(rwP()).adj[i].length;
  return [T('x.person.big', i + 1), T('x.friends', d) + (i === X.a ? ' · A' : i === X.b ? ' · B' : '')];
};
function choosePick(p) { if (p) pickPerson(p.person); }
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
//#use sigMainS
// explore mode in the main panel's signature: everything its panes show (drawn again only when this changes): the tab,
// the scene, the controls and XDEF's fields, and sigMainXS()'s terms where the story declares it
//#use sigMainX
// the parts' settings: the station's story and the panel's title, story.json's (XR_HERE, XR_TITLE), a point's lines
// at most and its colour on the headset's panel (XR_STEP_LINES 4, XR_STEP_COL amber), each chip in its own font
// (FLOW_BOLD); a story with its own value writes that const here and takes the name off this line
//#use XR_HERE XR_TITLE XR_STEP_LINES FLOW_BOLD xrLandingClose drawStoriesPane
//#use xrHint drawMain
// under the story the line and the hint, and with more than one language the language switch (T1)
//#use drawMainFoot

//#use STY storyOpacity FADEB drawStoryPane drawStoryEl
//#use drawExplorePane
// explore mode's pane for each tab (drawExplorePane): the panes described once (PANES, in e4_explore.js), drawn as the
// page's (drawPane)
//#use drawTabPane drawPane flow head~2 vSlider stats

//#use sigFoot drawFoot drawFootX
//#from e7_app
//#use AUD
// ------------------------------------------------------------- narration --
// Captions only, unless the package has a recording, audio/narration.mp3 (the narration's timing matches the story to it:
// src/timeline.json's narration since F6, which tools/voice/narrate.mjs writes with the recording; NARRATION_SYNC in
// e3_story.js before): it plays once the index lists it, and without one no request for it is made. (T1) A recording a
// language: audio/narration.mp3 for the first, audio/narration-<language>.mp3 for another (the first's where it has none),
// changed with the language (audioLang)
//#use narrationName narrationFile~2 hasNarration~2 audioInit~2 audioLang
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
//#use pageIdle frame applyTheme LOAD init loadStep warm
// the rest of the start, the load's last step: the story's listeners, a link's place, the frame loop
function initEnd() {
  // the shared start (initStart, initKeys, initPlay): the theme, the buttons, the space bar, playing or paused, and hp, the
  // address's fields (&t read)
//#use initStart initKeys initPlay
  if (hp.has('explore')) {
    APP.enterExplore();
    // #<key>&explore&scene=<set>&<control key>=<option> (an option by its key or its name), &tab=<tab>, &now (no easing)
    const sc = hp.get('scene');
    if (sc && GL.sets[sc]) openScene(sc, false);
    orbit.cur = view(X.scene, viewCam(X.scene) || 'default'); orbit.to = null;
    for (const c of ctlsOf(X.scene)) {
      const q = String(hp.get(c.key) || '').toLowerCase(), o = q && c.options.find(([v, n]) => v.toLowerCase() === q || String(n).toLowerCase() === q);
      if (o) setCtl(X.scene, c.key, o[0]);
    }
    if (hp.get('tab') && TABS.some(t => t[0] === hp.get('tab'))) pickTab(hp.get('tab'));
    if (hp.has('now')) { Object.assign(XS, exploreTargets()); orbit.cur = orbit.to || orbit.cur; orbit.to = null; }
    renderAll();
  }
  // the frame loop, a headset session taken over, the loading card gone
//#use initGo
}
LOAD.t = setTimeout(init, 40);

//#use ARR

// what the app shell needs to change story (storyReturn: the inputs, the caption, the shared room's hooks, arrangements,
// peek and dispose)
//#use storyReturn
// The default app (tools/engine/defaults/e7_app.js, its later changes reaching this story) less its frameLife line: the
// frame's three hooks are this story's own, in engine/e2_scene.js (the bench's switch, hello.many)
});
