// ================================================================ RECORDS ==
// The studio's records described once (the modularity and code review, plan row MR, row 12, step 1a, 19 December 2026):
// the kinds of item a scene holds, in layout.json's order, and the traits of the fields that are not plain, as data. The
// tables the studio read from literals copied by hand (LIMITS, LAYOUT_LISTS, the save's order, the room's item keys, the
// count collabApply keeps, what a file and Undo leave out) are derived from it, under their old names, with the same values
// in the same order: order is behaviour (readLayout keeps the first of an id met twice, roomState's keys go in order, the
// saved bytes). norm (e6_items.js) stays code: its cross-field rules are the behaviour. Plain JavaScript, no page and no
// three.js: one module in two places, the studio (pasted into stories/studio.js before e4_files.js by
// tools/studio/build.mjs) and tools/studio/test-records.mjs (Node), which holds every derived table against the literal it
// replaced and the load, save and room functions of the build before against the build after, byte for byte.
// makeRECS({ nets }) (nets: the data networks a scene keeps, NETK.LIMITS.nets) gives:
//   KINDS          the description: [{ k, list, limit, save, always }] in layout.json's order (k the kind's letter, list its
//                  list in layout.json, limit how many a scene keeps, save its place in the order a save writes the lists,
//                  always whether a save writes the list when it is empty)
//   FIELDS         per kind, the fields that are not plain, by path ('play', 'card.h'): file (never in layout.json: dropped
//                  as a layout is read and as one is saved) and undo (kept by Undo: an Undo step puts the record back with
//                  the current one's value, 'kept' laid over the snapshot when the item is still there, 'current' only
//                  the current one's, none when the item is gone)
//   K              each kind's entry by its letter
//   LIMITS         { o: 300, ... } in layout order
//   LAYOUT_LISTS   [[k, list], ...] in layout order; LAYOUT_NAME { k: list }
//   SAVE_ORDER     the entries in the order a save writes their lists (the seven always written first)
//   ITEM_KEY       a room key of an item ('o.ab12cd'); ITEM_RE the same with the letter and the id taken (collabApply)
//   zero()         { o: 0, ... }: a fresh count of every kind, in layout order
//   scrub(kind, rec, how)   the record without the fields of that trait (how 'file' or 'undo'): the same record when it
//                           has none, else a copy (and a copy of each object on the way to a nested field) in the same key
//                           order; the record given is never changed
//   undoBack(kind, before, cur, fix)   the record an Undo step puts back: before, with each field Undo keeps taken from cur
//                           (the item's current record, null when it is gone), fix(field, value, before) the value's last
//                           step (a data network's card moved back with its circle: circleBack, e6d_shapes.js)
// Step 1b adds the rest of the description (names, plurals, the capability lists, the fields that name an item, a file or
// a folder, what is not a prefab's content) and derives prefab.js's tables from it.
function makeRECS(lim) {
  const KINDS = [
    { k: 'o', list: 'objects', limit: 300, save: 0, always: true },
    { k: 'c', list: 'cubes', limit: 100, save: 1, always: true },
    { k: 's', list: 'sounds', limit: 60, save: 2, always: true },
    { k: 'x', list: 'cuts', limit: 100, save: 3, always: true },
    { k: 'g', list: 'groups', limit: 50, save: 4, always: true },
    { k: 'p', list: 'shapes', limit: 200, save: 5, always: true },
    { k: 'e', list: 'empties', limit: 100, save: 6, always: true },
    { k: 'v', list: 'screens', limit: 20, save: 10 },   // (v143)
    { k: 'd', list: 'paintings', limit: 50, save: 9 },   // (v144)
    { k: 'q', list: 'sequences', limit: 50, save: 8 },   // (v146)
    { k: 'n', list: 'networks', limit: 2, save: 7 },   // (v259)
    { k: 'k', list: 'links', limit: 20, save: 11 },   // (link cards, v297: e6zp_link.js)
    { k: 'w', list: 'datanets', limit: lim.nets, save: 12 },   // (data networks, slice N2: e6zp_dnet.js)
  ];
  // a screen's play state is never saved (a scene opens paused at its first entry) and never taken back by Undo (what the
  // bar did since stays: v143); a data network's card's place is never taken back by Undo (anyone moves it: V2), and
  // nobody holds the card in a file (its h)
  const FIELDS = {
    v: { play: { file: true, undo: 'kept' } },
    w: { card: { undo: 'current' }, 'card.h': { file: true } },
  };
  for (const e of KINDS) e.always = !!e.always;
  const K = Object.fromEntries(KINDS.map(e => [e.k, e]));
  for (const k in FIELDS) if (!K[k]) throw new Error(`records.js: FIELDS names a kind ${k} that is not described`);
  const LIMITS = Object.fromEntries(KINDS.map(e => [e.k, e.limit]));
  const LAYOUT_LISTS = KINDS.map(e => [e.k, e.list]);
  const LAYOUT_NAME = Object.fromEntries(LAYOUT_LISTS);
  const SAVE_ORDER = KINDS.slice().sort((a, b) => a.save - b.save);
  const letters = KINDS.map(e => e.k).join('');
  const ITEM_KEY = new RegExp(`^[${letters}]\\.[a-z0-9]{6}$`), ITEM_RE = new RegExp(`^([${letters}])\\.([a-z0-9]{6})$`);
  const zero = () => Object.fromEntries(KINDS.map(e => [e.k, 0]));
  // (per trait, per kind, the paths of its fields, each split once: { file: { v: [['play']], w: [['card', 'h']] }, undo: ... })
  const TRAIT = { file: {}, undo: {} };
  for (const k in FIELDS) for (const p in FIELDS[k]) for (const t in TRAIT) if (FIELDS[k][p][t]) (TRAIT[t][k] = TRAIT[t][k] || []).push(p.split('.'));
  const UNDO = {};
  for (const k in FIELDS) for (const p in FIELDS[k]) if (FIELDS[k][p].undo) (UNDO[k] = UNDO[k] || []).push([p, FIELDS[k][p].undo]);
  const without = (o, path, i) => {
    if (!o || typeof o !== 'object' || !(path[i] in o)) return o;
    const r = Object.assign({}, o);
    if (i === path.length - 1) delete r[path[i]]; else r[path[i]] = without(o[path[i]], path, i + 1);
    return r;
  };
  function scrub(kind, rec, how) {
    const ps = TRAIT[how][kind];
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
  return { KINDS, FIELDS, K, LIMITS, LAYOUT_LISTS, LAYOUT_NAME, SAVE_ORDER, ITEM_KEY, ITEM_RE, zero, scrub, undoBack };
}
// the studio's own (the data networks' limit is the shared viewer's: tools/nets/SPEC.md)
const RECS = makeRECS({ nets: NETK.LIMITS.nets });
