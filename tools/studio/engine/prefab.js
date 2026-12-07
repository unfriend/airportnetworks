// ================================================================= PREFABS ==
// What a prefab needs of the records, in one place (docs/agents/studio.md, "Prefabs"; the owner approved prefabs on 7
// December 2026: a group saved, copies of it placed from a shelf). Slice P0: the tables and the plain maths, nothing a user
// sees yet. Plain JavaScript, no page and no three.js: one module in two places, the studio (pasted into stories/studio.js
// by tools/studio/build.mjs) and tools/studio/test-prefab.mjs (Node), which holds the tables against norm (e6_items.js):
// a field norm keeps an id or a file in, that is in neither table nor the test's list of words that are neither, fails
// it, so a field added later cannot slip past.
// Records as readLayout and STU.items hold them: [{ id, kind, rec }]. Nothing is changed in place: every function gives
// new records, as the studio never changes a record in place either.
// makePREF() gives:
//   KINDS, PLACED, TURNED      every kind of record (layout.json's lists), those placed in the scene's frame (p), and those
//                              also turned there (q; a cube has its yaw instead)
//   REFS, FILES, FOLDERS       per kind, the fields that name an item, a file of the scene and a folder of it, as paths:
//                              'on' a field, 'show[]' a list of them, 'tex[].on' a field of each entry of a list
//   OUT                        what becomes of a reference to an item outside a set, by kind and field, and its words
//   each(rec, path, fn)        fn(value, set) for every value at a path of REFS, FILES or FOLDERS (set(v) writes v there)
//   remap(records, map, opts)  the records with every id, their own and every REFS field's, taken through map (a Map, an
//                              object or a function; an id it gives nothing for is kept); opts.key false keeps a cube's
//                              key as it is (Duplicate's way today: the owner has not decided whether a copied lock reacts
//                              to the copy of its key or to the original)
//   refsOut(records, ids, opts) the references from the records whose ids are in ids to items outside them, each once:
//                              [{ id, kind, name, field, to, toName, left, drop, say }] (OUT's rule and its words; names
//                              from opts.names, a Map, an object or a function, else the records'; opts.where: 'the group').
//                              For the words only: a record naming one outside item twice in one list (two press.do[]
//                              entries) gives one line, so what to leave out is found from REFS and OUT, not from this list
//   files(records)             the files and folders the records name, each once, sorted: [{ path, folder }] ('@live',
//                              the room's live sound, and '', a sequence's own picture back, are none)
//   refile(records, map)       the records with every file and folder path taken through map (as remap's map)
//   the frame, on plain arrays: quarterOf(dx, dz), turnFor(front, dx, dz), pivotOf(points), turnP, turnQ, turnYaw,
//   turnKeys, turnMotion, toFrame(records, pivot), fromFrame(records, at, k): below
function makePREF() {
  const KINDS = ['o', 'c', 's', 'x', 'g', 'p', 'e', 'v', 'd', 'q', 'n', 'k', 'w'];
  // (placed in the scene's frame: everything with a p but a cut-out, whose p and q are in its object's frame; a group, a
  // sequence and a network have no place)
  const PLACED = ['o', 'c', 's', 'p', 'e', 'v', 'd', 'k', 'w'], TURNED = ['o', 'p', 'e', 'v', 'd', 'k', 'w'];
  // every field that names an item by its id, per kind (checked against norm by tools/studio/test-prefab.mjs):
  // g its members; c what it shows and hides (other cubes too), its key, the objects whose pictures it changes, what it
  // starts things on (a sequence too); x the object it cuts; s what it follows, the item whose recorded path it plays
  // with; o, p and e the item a behaviour follows (kind item), o and p what pressing and pointing act on; q what each
  // event acts on (another sequence too); n its stand-ins, its stone, board, arch and bench, what its events start things on
  const REFS = {
    g: ['items[]'],
    c: ['show[]', 'hide[]', 'key', 'tex[].on', 'plays[].on'],
    x: ['on'],
    s: ['on', 'sync'],
    o: ['behaviour.target', 'press.do[].on', 'press.hover[].on'],
    p: ['behaviour.target', 'press.do[].on', 'press.hover[].on'],
    e: ['behaviour.target'],
    q: ['ev[].on'],
    n: ['nodes[]', 'start', 'board', 'arch', 'bench', 'on[].on'],
    v: [], d: [], k: [], w: [],
  };
  // every field that names a file of the scene: an object's model, a sound's file, a recorded path kept as a file
  // (recordings/), a cube's pictures, a sequence's picture events, a screen's videos and sounds, a painting kept as a file
  // (paintings/), a link card's picture; and a folder: a data network's (its pack and pictures). Not here: the Add pane's
  // picture of a model (previews/<path>.jpg, made from the model) and the files a glTF or an FBX finds by name (copySet)
  const FILES = {
    o: ['file', 'path.src'], s: ['file', 'path.src'], p: ['path.src'], e: ['path.src'],
    c: ['tex[].file'], q: ['ev[].file'], v: ['list[]'], d: ['src'], k: ['pic'],
    x: [], g: [], n: [], w: [],
  };
  const FOLDERS = { w: ['src'] };
  for (const k of KINDS) if (!FOLDERS[k]) FOLDERS[k] = [];
  const NOT_FILE = v => v === '@live' || v === '';

  // ---- paths: 'a', 'a[]', 'a[].b', 'a.b' (compiled once)
  const PATHS = new Map();
  const parse = p => { if (!PATHS.has(p)) PATHS.set(p, p.split('.').map(s => (s.endsWith('[]') ? { k: s.slice(0, -2), list: true } : { k: s, list: false }))); return PATHS.get(p); };
  // fn(value, set) for every value at path p in rec (an absent field, or a list that is not one, has none)
  function each(rec, p, fn) {
    const P = parse(p);
    const go = (o, i) => {
      if (!o || typeof o !== 'object') return;
      const { k, list } = P[i], v = o[k], last = i === P.length - 1;
      if (v === undefined || v === null) return;
      if (!list) { if (last) fn(v, x => { o[k] = x; }); else go(v, i + 1); return; }
      if (!Array.isArray(v)) return;
      v.forEach((e, j) => { if (last) fn(e, x => { v[j] = x; }); else go(e, i + 1); });
    };
    go(rec, 0);
  }
  const copy = r => JSON.parse(JSON.stringify(r));
  const getter = m => (typeof m === 'function' ? m : m instanceof Map ? k => m.get(k) : k => (m && Object.prototype.hasOwnProperty.call(m, k) ? m[k] : undefined));

  // ---- ids
  function remap(records, map, opts) {
    const get = getter(map), key = !(opts && opts.key === false);
    return records.map(x => {
      const rec = copy(x.rec);
      for (const p of REFS[x.kind] || []) if (key || x.kind !== 'c' || p !== 'key') each(rec, p, (v, set) => { const n = typeof v === 'string' ? get(v) : undefined; if (n) set(n); });
      return { id: get(x.id) || x.id, kind: x.kind, rec };
    });
  }
  // what becomes of a reference to an item outside the set: left 'entry' (that id or entry leaves its list), 'field' (drop:
  // the fields that go with it) or 'record' (the record is left out); say(a, b, w) its words: a the record's name, b the
  // outside item's, w where (the group)
  const OUT = {
    'g items[]': { left: 'entry', say: (a, b, w) => `the group ${a} also holds ${b}, outside ${w}` },
    'c show[]': { left: 'entry', say: (a, b, w) => `${a} no longer shows ${b}, outside ${w}` },
    'c hide[]': { left: 'entry', say: (a, b, w) => `${a} no longer hides ${b}, outside ${w}` },
    'c key': { left: 'field', drop: ['key'], say: (a, b, w) => `${a}'s key (${b}) is outside ${w}` },
    'c tex[].on': { left: 'entry', say: (a, b, w) => `${a} no longer changes a picture on ${b}, outside ${w}` },
    'c plays[].on': { left: 'entry', say: (a, b, w) => `${a} no longer starts anything on ${b}, outside ${w}` },
    'x on': { left: 'record', say: (a, b, w) => `the cut-out ${a}, on ${b} outside ${w}` },
    's on': { left: 'field', drop: ['on', 'bone', 'o'], say: (a, b) => `${a} no longer follows ${b} and sounds where it is now` },
    's sync': { left: 'field', drop: ['sync', 'skip', 'len'], say: (a, b) => `${a} no longer plays with ${b}'s recorded path` },
    'q ev[].on': { left: 'record', say: (a, b, w) => `the sequence ${a}, which also acts on ${b} outside ${w}` },
  };
  for (const k of ['o', 'p', 'e']) OUT[k + ' behaviour.target'] = { left: 'field', drop: ['behaviour'], say: (a, b, w) => `${a} no longer follows ${b}, outside ${w}` };
  for (const k of ['o', 'p']) {
    OUT[k + ' press.do[].on'] = { left: 'entry', say: (a, b, w) => `pressing ${a} no longer acts on ${b}, outside ${w}` };
    OUT[k + ' press.hover[].on'] = { left: 'entry', say: (a, b, w) => `pointing at ${a} no longer acts on ${b}, outside ${w}` };
  }
  for (const p of REFS.n) OUT['n ' + p] = { left: 'record', say: (a, b, w) => `the network ${a}, which also names ${b} outside ${w}` };
  function refsOut(records, ids, opts) {
    const O = opts || {}, inSet = ids instanceof Set ? ids : new Set(ids), where = O.where || 'the group';
    const own = new Map(records.map(x => [x.id, x.rec && x.rec.name])), given = O.names ? getter(O.names) : () => undefined;
    const nameOf = id => given(id) || own.get(id) || 'an item';
    const out = [], seen = new Set();
    for (const x of records) {
      if (!inSet.has(x.id)) continue;
      for (const p of REFS[x.kind] || []) each(x.rec, p, v => {
        const k = x.id + ' ' + p + ' ' + v;
        if (typeof v !== 'string' || inSet.has(v) || seen.has(k)) return;
        seen.add(k);
        const R = OUT[x.kind + ' ' + p], a = nameOf(x.id), b = nameOf(v);
        out.push({ id: x.id, kind: x.kind, name: a, field: p, to: v, toName: b, left: R.left, drop: R.drop || [], say: R.say(a, b, where) });
      });
    }
    return out;
  }

  // ---- files
  function fileFields(kind, fn) { for (const p of FILES[kind] || []) fn(p, false); for (const p of FOLDERS[kind] || []) fn(p, true); }
  function files(records) {
    const m = new Map();
    for (const x of records) fileFields(x.kind, (p, folder) => each(x.rec, p, v => { if (typeof v === 'string' && !NOT_FILE(v) && !m.has(v)) m.set(v, folder); }));
    return [...m].sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0)).map(([path, folder]) => ({ path, folder }));
  }
  function refile(records, map) {
    const get = getter(map);
    return records.map(x => {
      const rec = copy(x.rec);
      fileFields(x.kind, p => each(rec, p, (v, set) => { if (typeof v !== 'string' || NOT_FILE(v)) return; const n = get(v); if (n) set(n); }));
      return { id: x.id, kind: x.kind, rec };
    });
  }

  // ---- the frame. A prefab keeps the scene's axes; its origin is its group's pivot (the mean of its members' middles, on
  // the floor: groupPivot), heights kept. Placing turns it by quarter turns about the vertical, three.js's way (a quarter
  // takes +x to -z, +z to +x), then moves it. What a turn changes: a place (p), a turn (q) or a cube's yaw, a sound's own
  // recorded path (its keys are in the scene's axes: d' = r d, q' = r q r^-1, as pathTurned, e6f_path.js; one kept as a
  // file is turned into a new file by the caller, as sceneToCircleFiles does) and a motion's axis (the motions' axes are
  // the scene's, e6e_motion.js: x and z trade places, the speed's sign keeping the way it goes; a wobble's and an orbit's
  // start round their axis cannot be kept, there being no phase in a record: they start a quarter further on). What it
  // leaves: a cut-out (its object's frame), a sound's offset on what it follows (that item's frame), an object's, a
  // shape's and an empty's recorded path (its own frame). Numbers rounded as norm keeps them (p to the mm, a turn to 4
  // decimals), so norm gives back what these give
  const r3 = v => Math.round(v * 1000) / 1000, r4 = v => Math.round(v * 1e4) / 1e4, nz = v => (v === 0 ? 0 : v);
  const quarter = k => (((Math.round(k) || 0) % 4) + 4) % 4;
  // the quarter whose +z (turned) points nearest along (dx, dz) on the floor: +z 0, +x 1, -z 2, -x 3
  const quarterOf = (dx, dz) => quarter(Math.atan2(dx, dz) / (Math.PI / 2));
  // the quarters a prefab saved with front (the quarter that faced the one saving it) turns by to face along (dx, dz)
  const turnFor = (front, dx, dz) => quarter(quarterOf(dx, dz) - front);
  // the mean of points on the floor (y 0), to the mm
  const pivotOf = pts => { const n = pts.length || 1, s = pts.reduce((a, p) => [a[0] + p[0], a[1] + p[2]], [0, 0]); return [nz(r3(s[0] / n)), 0, nz(r3(s[1] / n))]; };
  const turnP = (p, k) => { const [x, y, z] = p, q = quarter(k); return (q === 1 ? [z, y, -x] : q === 2 ? [-x, y, -z] : q === 3 ? [-z, y, x] : [x, y, z]).map(nz); };
  const S = Math.SQRT1_2, QT = [[0, 0, 0, 1], [0, S, 0, S], [0, 1, 0, 0], [0, -S, 0, S]];
  // (three.js's product a b, the same sums in the same order)
  const qmul = (a, b) => [a[0] * b[3] + a[3] * b[0] + a[1] * b[2] - a[2] * b[1], a[1] * b[3] + a[3] * b[1] + a[2] * b[0] - a[0] * b[2], a[2] * b[3] + a[3] * b[2] + a[0] * b[1] - a[1] * b[0], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
  // (a turn as norm keeps it: normalised only when it is more than a hair off, then to 4 decimals: quatOf)
  const qkeep = q => { const n = Math.hypot(...q); return (Math.abs(n - 1) > 2e-3 && n > 1e-6 ? q.map(c => c / n) : q).map(c => nz(r4(c))); };
  const turnQ = (q, k) => qkeep(qmul(QT[quarter(k)], q));
  const turnYaw = (yaw, k) => { let y = yaw + quarter(k) * Math.PI / 2; if (Math.abs(y) > 3.1416) y = Math.atan2(Math.sin(y), Math.cos(y)); return nz(r4(y)); };
  const turnKeys = (K, k) => { const r = QT[quarter(k)], ri = [-r[0], -r[1], -r[2], r[3]]; return K.map(e => [e[0]].concat(turnP(e.slice(1, 4), k).map(v => nz(r3(v))), qkeep(qmul(qmul(r, e.slice(4, 8)), ri)))); };
  const AXES = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] };
  function turnMotion(m, k) {
    const r = Object.assign({}, m);
    if (!quarter(k) || !AXES[m.axis]) return r;
    const v = turnP(AXES[m.axis], k), i = v.findIndex(c => c !== 0);
    r.axis = 'xyz'[i];
    // (a pulse has no way round, so its speed is left; its axis, unused while it pulses, turns with the rest, since the
    // motion card keeps the axis when the kind changes: a copy made a spin later spins as the original would, turned)
    if (v[i] < 0 && m.kind !== 'pulse') r.speed = -m.speed;
    return r;
  }
  const moved = (p, d) => p.map((v, i) => nz(r3(v + d[i])));
  // the records with their places measured from the pivot (on the floor: its height left out)
  const toFrame = (records, pivot) => records.map(x => {
    const rec = copy(x.rec);
    if (PLACED.includes(x.kind) && Array.isArray(rec.p)) rec.p = moved(rec.p, [-pivot[0], 0, -pivot[2]]);
    return { id: x.id, kind: x.kind, rec };
  });
  // the records turned by k quarters about the frame's origin, then moved to at ([x, y, z] in the scene's frame)
  function fromFrame(records, at, k) {
    const d = [at[0], at[1] || 0, at[2]];
    return records.map(x => {
      const rec = copy(x.rec);
      if (PLACED.includes(x.kind) && Array.isArray(rec.p)) rec.p = moved(turnP(rec.p, k), d);
      if (TURNED.includes(x.kind) && Array.isArray(rec.q)) rec.q = turnQ(rec.q, k);
      if (x.kind === 'c' && typeof rec.yaw === 'number') rec.yaw = turnYaw(rec.yaw, k);
      if (x.kind === 's' && rec.path && Array.isArray(rec.path.k)) rec.path.k = turnKeys(rec.path.k, k);
      if (TURNED.includes(x.kind) && rec.motion) rec.motion = turnMotion(rec.motion, k);   // (objects, shapes and empties have one)
      return { id: x.id, kind: x.kind, rec };
    });
  }

  return { KINDS, PLACED, TURNED, REFS, FILES, FOLDERS, OUT, each, remap, refsOut, files, refile, quarterOf, turnFor, pivotOf, turnP, turnQ, turnYaw, turnKeys, turnMotion, toFrame, fromFrame };
}
// the studio's own (slice P1's placing and saving will use it; nothing does yet)
const PREF = makePREF();
