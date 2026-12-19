// ================================================================ RECORDS ==
// The studio's records described once (the modularity and code review, plan row MR, row 12, steps 1a and 1b, 19 December
// 2026): the kinds of item a scene holds, in layout.json's order, every field of each with the traits of those that are not
// plain, and what each kind can do, as data. The tables the studio once read from literals copied by hand are derived from
// it, under their old names, with the same values in the same order. Step 1a's: LIMITS, LAYOUT_LISTS, the save's order, the
// room's item keys, the count collabApply keeps, and what a file and Undo leave out. Step 1b's: the rest, below. Order is
// behaviour: readLayout keeps the first of an id met twice, roomState's keys go in order, and so do the saved bytes.
// norm (e6_items.js) stays code: its cross-field rules are the behaviour. Plain JavaScript, no page and no three.js: one
// module in two places, the studio (pasted into stories/studio.js before e4_files.js by
// tools/studio/build.mjs) and tools/studio/test-records.mjs (Node), which holds every derived table against the literal it
// replaced and the load, save and room functions of the build before against the build after, byte for byte.
// makeRECS({ nets }) (nets: the data networks a scene keeps, NETK.LIMITS.nets) gives:
//   KINDS          the description: [{ k, list, name, plural, limit, save, always, fields }] in layout.json's order (k the
//                  kind's letter, list its list in layout.json, name and plural its words, limit how many a scene keeps, save
//                  its place in the order a save writes the lists, always whether a save writes the list when it is empty,
//                  fields every field norm keeps of it)
//   FIELDS, SUBS   the traits of the fields that are not plain, per kind ('*' every kind's), and the records inside a record
//                  (below); tools/studio/test-records.mjs holds every field norm keeps against them
//   CAN            what each kind can do, as lists of letters in their order (below)
//   FLAT           per kind, every field and every field of the records inside, flattened: [{ path, f, t, top, list }]
//   K              each kind's entry by its letter
//   LIMITS         { o: 300, ... } in layout order; NAME { o: 'object', ... } and PLURAL { o: 'objects', ... } likewise
//   LAYOUT_LISTS   [[k, list], ...] in layout order; LAYOUT_NAME { k: list }
//   SAVE_ORDER     the entries in the order a save writes their lists (the seven always written first)
//   ITEM_KEY       a room key of an item ('o.ab12cd'); ITEM_RE the same with the letter and the id taken (collabApply)
//   zero()         { o: 0, ... }: a fresh count of every kind, in layout order
//   kindsWith(c)   the letters of the kinds that can c, in CAN's order (a new list each call); zeroOf(c) the same as a count
//   REFS, FILES, FOLDERS   per kind, the paths of the fields that name an item, a file and a folder ('show[]', 'tex[].on')
//   scrub(kind, rec, how)   the record without the fields of that trait (how 'file': never in layout.json; 'undo': kept by
//                           Undo; 'prefab': never in a prefab's file; 'content': not a prefab's content): the same record
//                           when it has none, else a copy (and a copy of each object on the way to a nested field) in the
//                           same key order; the record given is never changed; a kind not described (norm lets none
//                           through) loses every kind's ('*') fields of that trait
//   undoBack(kind, before, cur, fix)   the record an Undo step puts back: before, with each field Undo keeps taken from cur
//                           (the item's current record, null when it is gone), fix(field, value, before) the value's last
//                           step (a data network's card moved back with its circle: circleBack, e6d_shapes.js)
// Step 1b (the same row, 19 December 2026) added the names, the plurals, every field with its traits, the records inside
// and the capability lists, and derives from them KIND_NAME, KIND_PLURAL, GROUP_KINDS and the other lists of kinds, the
// groups' need table, and prefab.js's tables (makePREF(RECS)). Each is a constant made once as the studio loads.
function makeRECS(lim) {
  // (fields: every field norm keeps of the kind, in the order the tables derived from them list them; the traits of those
  // that are not plain in FIELDS below)
  const KINDS = [
    { k: 'o', list: 'objects', name: 'object', plural: 'objects', limit: 300, save: 0, always: true,
      fields: 'name file p q s light clip anim start idle strideK faces tint bright cutsLocked behaviour motion path trk puppet press stream trail grab shows locked' },
    { k: 'c', list: 'cubes', name: 'trigger cube', plural: 'trigger cubes', limit: 100, save: 1, always: true,
      fields: 'name p yaw size mode show hide key tex plays send all stream locked' },
    { k: 's', list: 'sounds', name: 'sound', plural: 'sounds', limit: 60, save: 2, always: true,
      fields: 'name file p vol r loop start on bone o sync skip len path stream trail shows locked' },
    { k: 'x', list: 'cuts', name: 'cut-out', plural: 'cut-outs', limit: 100, save: 3, always: true, fields: 'name on p q size locked' },
    { k: 'g', list: 'groups', name: 'group', plural: 'groups', limit: 50, save: 4, always: true, fields: 'name items pf locked' },
    { k: 'p', list: 'shapes', name: 'shape', plural: 'shapes', limit: 200, save: 5, always: true,
      fields: 'name shape p q size colour look behaviour motion path trk press stream trail game grab shows locked' },
    { k: 'e', list: 'empties', name: 'empty', plural: 'empties', limit: 100, save: 6, always: true, fields: 'name p q behaviour motion path trk stream trail shows locked' },
    { k: 'v', list: 'screens', name: 'screen', plural: 'screens', limit: 20, save: 10,   // (v143)
      fields: 'name p q w look list loop vol r shuffle sync ctl play shows locked' },
    { k: 'd', list: 'paintings', name: 'painting', plural: 'paintings', limit: 50, save: 9, fields: 'name p q s src n pts strokes shows locked' },   // (v144)
    { k: 'q', list: 'sequences', name: 'sequence', plural: 'sequences', limit: 50, save: 8, fields: 'name len loop start sync col ev send beats locked' },   // (v146)
    { k: 'n', list: 'networks', name: 'network', plural: 'networks', limit: 2, save: 7,   // (v259)
      fields: 'name near hold fill beat weave shortcut nodes start board arch bench on locked' },
    { k: 'k', list: 'links', name: 'link card', plural: 'link cards', limit: 20, save: 11, fields: 'name p q w title text to col pic shows locked' },   // (link cards, v297: e6zp_link.js)
    { k: 'w', list: 'datanets', name: 'data network', plural: 'data networks', limit: lim.nets, save: 12,   // (data networks, slice N2: e6zp_dnet.js)
      fields: 'name p q w src look links size color label lay sync kinds layers hide marks nodeK nodeB picK linkW linkB nameK grab view card shows locked' },
  ];
  // the traits of the fields that are not plain, per kind ('*': every kind's that has the field), by field:
  //   ref     'id' it names an item, 'file' a file of the scene, 'folder' a folder of it (list: true, a list of them):
  //           what a prefab's copy renames and carries (prefab.js's REFS, FILES and FOLDERS)
  //   sub     its value is a record of its own, described in SUBS; each: a list of them
  //   file    never in layout.json: dropped as a layout is read and as one is saved (a screen's play state, v143; nobody
  //           holds a data network's card in a file, its h)
  //   undo    kept by Undo: an Undo step puts the record back with the current one's value, 'kept' laid over the snapshot
  //           when the item is still there, 'current' only the current one's, none when the item is gone (what a screen's
  //           bar did since stays, v143; anyone moves a data network's card, V2)
  //   prefab  not a prefab's content: 'out' never in a prefab's file (its lock, a tracker, who wears it, a group's link to
  //           its prefab, a screen's play, a data network's card's place), 'own' in the file but each copy's own (its name:
  //           a copy renamed still follows its prefab, P5)
  const FIELDS = {
    '*': { name: { prefab: 'own' }, locked: { prefab: 'out' }, trk: { sub: 'trk', prefab: 'out' }, puppet: { sub: 'puppet', prefab: 'out' },
      behaviour: { sub: 'behaviour' }, motion: { sub: 'motion' }, path: { sub: 'path' }, press: { sub: 'press' }, trail: { sub: 'trail' },
      stream: { each: 'stream' }, send: { each: 'send' } },
    o: { file: { ref: 'file' } },
    c: { show: { ref: 'id', list: true }, hide: { ref: 'id', list: true }, key: { ref: 'id' }, tex: { each: 'tex' }, plays: { each: 'plays' } },
    s: { file: { ref: 'file' }, on: { ref: 'id' }, sync: { ref: 'id' } },
    x: { on: { ref: 'id' } },
    g: { items: { ref: 'id', list: true }, pf: { sub: 'pf', prefab: 'out' } },
    v: { list: { ref: 'file', list: true }, play: { sub: 'play', file: true, undo: 'kept', prefab: 'out' } },
    d: { src: { ref: 'file' }, strokes: { each: 'stroke' } },
    q: { ev: { each: 'ev' } },
    n: { nodes: { ref: 'id', list: true }, start: { ref: 'id' }, board: { ref: 'id' }, arch: { ref: 'id' }, bench: { ref: 'id' }, on: { each: 'netOn' } },
    k: { pic: { ref: 'file' } },
    w: { src: { ref: 'folder' }, card: { sub: 'card', undo: 'current', prefab: 'out' } },
  };
  // the records inside a record (sub) or in its lists (each): their fields, and the traits of those that are not plain
  const SUBS = {
    behaviour: { fields: 'kind who range dist speed area side face target at gap', traits: { target: { ref: 'id' } } },   // (e6g_behave.js)
    motion: { fields: 'kind speed amount axis start beat' },   // (e6e_motion.js)
    path: { fields: 'k src len n play start speed sync beats', traits: { src: { ref: 'file' } } },   // (a recorded path, or one kept as a file: e6f_path.js)
    trk: { fields: 'id o q' },   // (the tracker it follows: e6k_trk.js)
    puppet: { fields: 'on rig by map cal s floor mirror' },   // (worn with trackers: e6l_puppet.js)
    press: { fields: 'do hover send who', traits: { do: { each: 'pressEntry' }, hover: { each: 'pressEntry' }, send: { each: 'send' } } },   // (e6t_press.js)
    pressEntry: { fields: 'on what fade clip how', traits: { on: { ref: 'id' } } },
    stream: { fields: 'v min max curve smooth hz cc wide note at vel val ch osc' },   // (e6v_stream.js)
    trail: { fields: 'len w col' },   // (e6x_trails.js)
    send: { fields: 'on t osc note cc val ch hold' },   // (e6u_send.js)
    tex: { fields: 'on mat slot file', traits: { on: { ref: 'id' }, file: { ref: 'file' } } },   // (e6i_tex.js)
    plays: { fields: 'on what clip how when', traits: { on: { ref: 'id' } } },   // (e6n_plays.js)
    pf: { fields: 'scene path name saved kept at yaw s pids ids off', traits: { ids: { ref: 'id', list: true } } },   // (a linked copy's link, P5: e6_items.js)
    play: { fields: 'i on t at' },   // (a screen's shared play state: e6q_screens.js)
    stroke: { fields: 'b c w k sd' },   // (e6r_paint.js)
    ev: { fields: 't on what clip how fade ev mat slot file', traits: { on: { ref: 'id' }, file: { ref: 'file' } } },   // (e6s_seq.js)
    netOn: { fields: 'ev on what clip how', traits: { on: { ref: 'id' } } },   // (e6zn_net.js)
    card: { fields: 'p q ts h', traits: { h: { file: true } } },   // (a data network's card's place: NETVS.pose)
  };
  // what each kind can do, as lists of letters in the order the code reads them (order kept as it was: a picker lists
  // them in it); a list's name below is the studio's name for it
  const CAN = {
    placed: 'ocspevdkw',   // placed in the scene's frame, a cut-out's p being in its object's (prefab.js PLACED)
    turned: 'opevdkw',   // turned there too (prefab.js TURNED; a cube has its yaw)
    member: 'oscpevdkw',   // what a group may hold (GROUP_KINDS, CIRC_KINDS, prefab.js MEMBERS)
    copied: 'ocsxgpevdkw',   // what a group's copy adds to the scene: its members, their cut-outs and the group (groupDupWhy; a prefab's own sequences after them)
    shows: 'ospevdkw',   // may show only in AR or only in VR (SHOWS_KINDS, v137)
    grab: 'op',   // carried by a headset's grip without editing (GRAB_KINDS)
    key: 'ope',   // a cube's key (KEY_KINDS, v140)
    follow: 'ope',   // what a sound may follow (FOLLOW_KINDS)
    motion: 'ope',   // has a motion (MOTION_ITEMS; what a cube's or a sequence's motion start acts on)
    path: 'opes',   // has a recorded path (PATH_ITEMS; what a path start acts on)
    ghost: 'opes',   // stands as a ghost while editing (GH_KINDS, a string: v246)
    voice: 'ope',   // a voice recorded with its movement (VOICE_KINDS)
    clip: 'o', sound: 's', seq: 'q',   // what a clip, a sound and a sequence start acts on (PLAY_KINDS)
    tex: 'o',   // what a sequence's texture change acts on (SEQ_TEX, e6s_seq.js)
    seqSend: 'cop',   // what a sequence's send acts on: a cube's own send entries, then what is pressed (SEQ_SEND, e6s_seq.js)
    netCube: 'c',   // a network's arch and bench, each a trigger cube (NET_CUBE, e6zn_net.js)
    play: 'ospeq',   // started by a cube (PLAY_ITEMS)
    seqShow: 'ospevdxckw',   // shown and hidden by a sequence (SEQ_SHOW)
    press: 'op',   // pressed and pointed at (PRESS_KINDS)
    sw: 'opesc',   // switched from outside by the output page (SW_KINDS: the room's sw.<id>)
    out: 'opescq',   // sends to the output page (OUT_KINDS)
    stream: 'opesc',   // streams to the output page (STREAM_KINDS)
    trail: 'opes',   // leaves a trail of light (TRAIL_KINDS)
    netNode: 'ope', netBoard: 'opv',   // a network's stand-ins and its board (NET_NODE_KINDS, NET_BOARD_KINDS)
    solid: 'opvdkw',   // drawn in a prefab's picture (PF_SOLID)
  };
  for (const e of KINDS) e.always = !!e.always;
  const K = Object.fromEntries(KINDS.map(e => [e.k, e]));
  const fail = why => { throw new Error('records.js: ' + why); };
  for (const k in FIELDS) if (k !== '*' && !K[k]) fail(`FIELDS names a kind ${k} that is not described`);
  for (const k in CAN) for (const c of CAN[k]) if (!K[c] || CAN[k].indexOf(c) !== CAN[k].lastIndexOf(c)) fail(`CAN.${k} names ${c}, not a kind or twice`);
  // (each kind's fields, and the records inside, flattened once in their order: [{ path, f, t, top }], path as prefab.js
  // writes one: 'on', 'show[]', 'tex[].on', 'press.do[].on', 'card.h')
  const traitOf = (k, f) => (FIELDS[k] && FIELDS[k][f]) || (FIELDS['*'][f] && K[k].fields.split(' ').includes(f) ? FIELDS['*'][f] : null) || {};
  const FLAT = {};
  function flatten(out, fields, traits, pre, inList, depth) {
    if (depth > 4) fail('records nested too deep');
    for (const f of fields.split(' ')) {
      const t = traits(f) || {}, path = pre + f;
      if (inList && (t.file || t.undo || t.prefab)) fail(`${path}: a field in a list cannot be left out of a file, kept by Undo or out of a prefab`);
      if (pre && (t.undo || t.prefab)) fail(`${path}: only a record's own fields are kept by Undo or kept out of a prefab`);
      out.push({ path, f, t, top: !pre, list: inList });
      const S = t.sub || t.each;
      if (S && !SUBS[S]) fail(`${path}: no record ${S} in SUBS`);
      if (S) flatten(out, SUBS[S].fields, g => (SUBS[S].traits || {})[g], path + (t.each ? '[].' : '.'), inList || !!t.each, depth + 1);
    }
  }
  for (const e of KINDS) {
    const fs = e.fields.split(' ');
    if (new Set(fs).size !== fs.length) fail(`${e.k}: a field named twice`);
    for (const f in FIELDS[e.k] || {}) if (!fs.includes(f)) fail(`FIELDS.${e.k}.${f} is not one of its fields`);
    flatten(FLAT[e.k] = [], e.fields, f => traitOf(e.k, f), '', false, 0);
  }
  const LIMITS = Object.fromEntries(KINDS.map(e => [e.k, e.limit]));
  const LAYOUT_LISTS = KINDS.map(e => [e.k, e.list]);
  const LAYOUT_NAME = Object.fromEntries(LAYOUT_LISTS);
  const NAME = Object.fromEntries(KINDS.map(e => [e.k, e.name])), PLURAL = Object.fromEntries(KINDS.map(e => [e.k, e.plural]));
  const SAVE_ORDER = KINDS.slice().sort((a, b) => a.save - b.save);
  const letters = KINDS.map(e => e.k).join('');
  const ITEM_KEY = new RegExp(`^[${letters}]\\.[a-z0-9]{6}$`), ITEM_RE = new RegExp(`^([${letters}])\\.([a-z0-9]{6})$`);
  const zero = () => Object.fromEntries(KINDS.map(e => [e.k, 0]));
  // the kinds that can (CAN): a new list each call, in CAN's order (each list the studio keeps is made once, as it loads);
  // zeroOf the same as a count, { o: 0, ... }
  const kindsWith = c => (CAN[c] !== undefined ? CAN[c].split('') : fail(`no capability ${c}`));
  const zeroOf = c => Object.fromEntries(kindsWith(c).map(k => [k, 0]));
  // per kind, the fields that name an item, a file and a folder (prefab.js's REFS, FILES, FOLDERS), in layout order
  const refs = r => Object.fromEntries(KINDS.map(e => [e.k, FLAT[e.k].filter(x => x.t.ref === r).map(x => x.path + (x.t.list ? '[]' : ''))]));
  const REFS = refs('id'), FILES = refs('file'), FOLDERS = refs('folder');
  // (per trait, per kind, the paths of its fields, each split once: { file: { v: [['play']], w: [['card', 'h']] }, ... };
  // prefab: those never in a prefab's file, content: those not a prefab's content)
  const TRAIT = { file: {}, undo: {}, prefab: {}, content: {} };
  const has = { file: t => t.file, undo: t => t.undo, prefab: t => t.prefab === 'out', content: t => !!t.prefab };
  for (const e of KINDS) for (const x of FLAT[e.k]) for (const h in TRAIT) if (has[h](x.t)) (TRAIT[h][e.k] = TRAIT[h][e.k] || []).push(x.path.split('.'));
  // (and every kind's ('*') that the kind lacks, left out of any record given: what a prefab leaves out of any record,
  // as it did before the description)
  for (const e of KINDS) for (const f in FIELDS['*']) for (const h of ['prefab', 'content']) if (has[h](FIELDS['*'][f]) && !FLAT[e.k].some(x => x.path === f)) (TRAIT[h][e.k] = TRAIT[h][e.k] || []).push([f]);
  // (a kind not described, which norm never lets through: every kind's ('*') of that trait, as the old prefab tables left
  // name, locked, trk and puppet out of any record)
  for (const h in TRAIT) for (const f in FIELDS['*']) if (has[h](FIELDS['*'][f])) (TRAIT[h]['*'] = TRAIT[h]['*'] || []).push([f]);
  const UNDO = {};
  for (const e of KINDS) for (const x of FLAT[e.k]) if (x.t.undo) (UNDO[e.k] = UNDO[e.k] || []).push([x.path, x.t.undo]);
  const without = (o, path, i) => {
    if (!o || typeof o !== 'object' || !(path[i] in o)) return o;
    const r = Object.assign({}, o);
    if (i === path.length - 1) delete r[path[i]]; else r[path[i]] = without(o[path[i]], path, i + 1);
    return r;
  };
  function scrub(kind, rec, how) {
    const ps = K[kind] ? TRAIT[how][kind] : TRAIT[how]['*'];
    if (!ps) return rec;
    let r = rec;
    for (const p of ps) r = without(r, p, 0);
    return r;
  }
  function undoBack(kind, before, cur, fix) {
    let b = before;
    for (const [f, how] of UNDO[kind] || []) {
      if (how === 'kept') { if (cur) b = Object.assign({}, b, { [f]: cur[f] }); continue; }
      b = Object.assign({}, b); delete b[f];
      if (cur && cur[f]) b[f] = fix ? fix(f, cur[f], before) : cur[f];
    }
    return b;
  }
  return { KINDS, FIELDS, SUBS, CAN, FLAT, K, LIMITS, LAYOUT_LISTS, LAYOUT_NAME, NAME, PLURAL, SAVE_ORDER, ITEM_KEY, ITEM_RE, zero, kindsWith, zeroOf,
    REFS, FILES, FOLDERS, scrub, undoBack };
}
// the studio's own (the data networks' limit is the shared viewer's: tools/nets/SPEC.md)
const RECS = makeRECS({ nets: NETK.LIMITS.nets });
