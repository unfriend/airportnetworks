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
//                              key as it is (nothing asks for that now: a copied lock reacts to its own key's copy, as
//                              Duplicate of a group does, the owner, 7 December 2026)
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
// Slices P3 and P4 (8 December 2026): a prefab's picture and its bundle, the plain parts:
//   LISTS                      per kind, its list in layout.json (objects, cubes ...)
//   text(o)                    a layout's text as the relay writes one (relay/scenes.mjs, layoutText): a prefab's file
//   picOf(path)                a prefab's picture beside it: previews/<its path>.jpg (the relay's rule for pictures)
//   refileLayout(j, map)       a prefab's file (its lists and its files list) with every file and folder taken through map
//   BUNDLE, bundleOf(o), bundleRead(m, names)   a bundle's index (bundle.json in the ZIP): written, and read back checked
//   lodge(sets, o)             where the sets of files coming into a scene go (P2's rule): their paths, or under
//                              from-<scene>/ when the scene holds another file by one of their names, or numbered
//   nameTries(name)            the names a prefab tries in turn when its own is taken (Door, Door 2, Door 3 ...)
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

  // ---- slice P3 and P4: the file, its picture, its bundle (docs/agents/studio.md, "Prefabs")
  const LISTS = { o: 'objects', c: 'cubes', s: 'sounds', x: 'cuts', g: 'groups', p: 'shapes', e: 'empties', v: 'screens', d: 'paintings', q: 'sequences', n: 'networks', k: 'links', w: 'datanets' };
  // a layout's text, one item a line, as the relay writes layout.json (relay/scenes.mjs, layoutText: the same)
  const text = o => {
    const lines = Object.entries(o).map(([k, v]) => '  ' + JSON.stringify(k) + ': ' + (Array.isArray(v) && v.length && v.every(x => x && typeof x === 'object') ? '[\n' + v.map(x => '    ' + JSON.stringify(x)).join(',\n') + '\n  ]' : JSON.stringify(v)));
    return lines.length ? '{\n' + lines.join(',\n') + '\n}\n' : '{}\n';
  };
  // (a prefab's picture: a picture as a model's is, previews/<the prefab's path>.jpg, which the relay takes (at most 200 KB)
  // and removes with it into .trash/)
  const picOf = p => 'previews/' + p + '.jpg';
  // a prefab's file with its records' files and folders, and its files list, taken through map (the rest as it was)
  function refileLayout(j, map) {
    const get = getter(map), o = copy(j);
    for (const k of KINDS) {
      const ln = LISTS[k];
      if (Array.isArray(o[ln])) o[ln] = refile(o[ln].filter(r => r && typeof r === 'object').map(r => ({ id: r.id, kind: k, rec: r })), map).map(x => x.rec);
    }
    if (Array.isArray(o.files)) o.files = o.files.map(f => (f && typeof f.path === 'string' && get(f.path) ? Object.assign({}, f, { path: get(f.path) }) : f));
    return o;
  }
  // ---- a bundle (P4): a ZIP of stored entries (netconv.js writes and reads it), each file at its path in the scene, and
  // its index, bundle.json: { studio: 1, bundle: 1, prefab (its path), pic (its picture's, or none), from (the scene it
  // came from), made (when), sets: [{ main, folder?, list }] (each file its records name with what that file brings: a
  // glTF's .bin, an FBX's pictures; a data network's folder with every file in it), pics: { main: its model's picture } }
  const BUNDLE = 'bundle.json';
  const bundleOf = o => ({ studio: 1, bundle: 1, prefab: o.prefab, ...(o.pic ? { pic: o.pic } : {}), from: o.from || '', made: o.made || '',
    sets: o.sets.map(S => (S.folder ? { main: S.main, folder: true, list: S.list } : { main: S.main, list: S.list })), pics: o.pics || {} });
  // (a path a bundle may carry: relative, no .., no dot file or folder, no backslash; the relay judges it again)
  const okPath = p => typeof p === 'string' && p.length > 0 && p.length <= 200 && !p.startsWith('/') && !/[\\\0]/.test(p) && !p.split('/').some(s => !s || s.startsWith('.'));
  // a bundle's index read back against the ZIP's entries (names): { prefab, pic, sets, pics, from } or { why }. A set whose
  // files are not all there, or not in its folder, is left out (its records then keep the paths they name)
  function bundleRead(m, names) {
    const has = new Set(names || []);
    if (!m || typeof m !== 'object' || m.studio !== 1 || m.bundle !== 1) return { why: `its ${BUNDLE} is not a prefab bundle's` };
    if (!okPath(m.prefab) || !/^prefabs\/[^/]+\.json$/.test(m.prefab) || !has.has(m.prefab)) return { why: 'it holds no prefab' };
    const sets = [];
    for (const S of Array.isArray(m.sets) ? m.sets : []) {
      if (!S || !okPath(S.main) || !Array.isArray(S.list) || !S.list.length || S.list.length > 100000) continue;
      const list = [...new Set(S.list)];
      if (!list.every(p => okPath(p) && has.has(p) && p !== m.prefab && p !== BUNDLE && !p.startsWith('previews/'))) continue;
      if (S.folder ? !list.every(p => p.startsWith(S.main + '/')) : list[0] !== S.main) continue;
      sets.push({ main: S.main, folder: !!S.folder, list });
    }
    const pics = {};
    for (const [k, p] of Object.entries(m.pics && typeof m.pics === 'object' ? m.pics : {})) if (sets.some(S => !S.folder && S.main === k) && p === picOf(k) && has.has(p)) pics[k] = p;
    const pic = m.pic === picOf(m.prefab) && has.has(m.pic) ? m.pic : '';
    return { prefab: m.prefab, pic, sets, pics, from: typeof m.from === 'string' ? m.from.slice(0, 64) : '' };
  }
  // where the sets of files coming into a scene go (P2's rule, the same for another scene's prefab and for a bundle): a set
  // whose files the scene lacks, or holds the same of (o.same: [[given, here]] -> Promise of [true/false]), goes to its own
  // paths (the same ones used as they are); a set with a file by one of its names that holds something else goes under
  // from-<scene>/ (an original under originals/from-<scene>/; from-<scene> 2/ when that too is taken, up to 5), so a model
  // still finds what it names beside it and the scene's own file is never swapped; a recording or a painting, which keep to
  // their folders, and a set too deep for a folder of its own, each file numbered where it is (o.free(path, taken)); a data
  // network's folder that cannot go under from-<scene>/ is refused (thrown). o.has(path): the scene holds it; o.seg: a
  // folder's name made safe; o.from: the scene it comes from.
  // -> { map (each set's main path -> its new one, those that changed), copy: [{ from, to }], kept: [paths used as they
  // are], moved (sets not at their own paths) }
  async function lodge(sets, o) {
    const seg = o.seg || (s => s), pre = i => seg('from-' + (o.from || 'elsewhere') + (i > 1 ? ' ' + i : ''));
    const under = (p, i) => {
      if (i === 0) return p;
      if (/^(recordings|paintings)\//.test(p)) return '';   // (numbered in their folder, below)
      const q = /^originals\//i.test(p) ? 'originals/' + pre(i) + '/' + p.slice(10) : pre(i) + '/' + p;
      return q.split('/').length <= 5 && q.length <= 200 ? q : '';
    };
    const map = new Map(), copy = [], kept = [], planned = q => copy.find(c => c.to === q);
    let moved = 0;
    for (const S of sets) {
      let chose = null;
      for (let i = 0; i < 6 && !chose; i++) {
        const to = S.list.map(p => under(p, i));
        if (to.some(q => !q)) continue;
        // (a path another set already brings a different file to is taken; the same file is fine)
        if (to.some((q, j) => planned(q) && planned(q).from !== S.list[j])) continue;
        const pairs = S.list.map((p, j) => [p, to[j]]).filter(([, q]) => o.has(q) && !planned(q));
        const same = pairs.length ? await o.same(pairs) : [];
        if (pairs.every((x, k) => same[k] === true)) chose = to;
      }
      if (!chose && S.folder) throw new Error(`the folder ${S.main} could not be brought from ${o.from || 'elsewhere'}: this scene has another by that name, and from-${o.from || 'elsewhere'}/ would be too deep`);
      if (!chose) chose = S.list.map(p => o.free(p, q => o.has(q) || !!planned(q)));
      if (chose[0] !== S.list[0]) moved++;
      S.list.forEach((p, j) => { const q = chose[j]; if (planned(q)) return; if (o.has(q)) { if (!kept.includes(q)) kept.push(q); } else copy.push({ from: p, to: q }); });
      map.set(S.main, S.folder ? chose[0].slice(0, chose[0].length - (S.list[0].length - S.main.length)) : chose[0]);
    }
    for (const [a, b] of [...map]) if (a === b) map.delete(a);
    return { map, copy, kept, moved };
  }

  // the names a prefab tries in turn when its own is taken, 100 at most: Door, Door 2, Door 3 ...; one numbered as these are
  // (2 to 99 after a space) goes on from its number, so Door 2 taken gives Door 3, never Door 2 2 (review of P4, 8
  // December 2026); another number is part of its name (Room 101 gives Room 101 2, Level 1 gives Level 1 2)
  function nameTries(name) {
    const m = /^(.*\S) ([2-9]|[1-9]\d)$/.exec(name), base = m ? m[1] : name, out = [name];
    for (let n = m ? +m[2] + 1 : 2; out.length < 100; n++) out.push(base + ' ' + n);
    return out;
  }

  return { KINDS, PLACED, TURNED, REFS, FILES, FOLDERS, OUT, each, remap, refsOut, files, refile, quarterOf, turnFor, pivotOf, turnP, turnQ, turnYaw, turnKeys, turnMotion, toFrame, fromFrame,
    LISTS, text, picOf, refileLayout, BUNDLE, bundleOf, bundleRead, lodge, nameTries };
}
// the studio's own (placing and saving prefabs: e6zq_prefab.js)
const PREF = makePREF();
