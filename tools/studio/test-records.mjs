// node tools/studio/test-records.mjs [<commit>]
// The studio's records described once (tools/studio/engine/records.js, the modularity and code review, plan row MR, row 12,
// step 1a: docs/agents/studio.md, "The records described once") in Node, in seconds, without a browser:
// a. every table derived from the description deep-equals the literal it replaced (the literals kept below as fixtures,
//    the same values in the same order: order is behaviour), records.js as pasted into stories/studio.js the same as
//    records.js loaded here, and the old code's scrubs (a file's and Undo's, kept below as fixtures) against RECS.scrub and
//    RECS.undoBack on every case;
// b. the round trip, the build before against the build after: readLayout, layoutOut, keyOf, roomState and collabApply
//    taken out of stories/studio.js as <commit> built it (git show; by default the commit this step started from, the
//    build before records.js) and as built now (the build's --check first: a stale built file is refused), over every
//    committed layout (examples/*/layout.json, tools/studio/test/**/layout.json) and the all-kinds scene
//    (tools/studio/test/all-kinds.mjs, with a screen playing and data networks whose cards are held and not): what
//    readLayout gives, the saved text, keyOf's string and the room's state byte for byte the same, and collabApply(roomState())
//    giving roomState() back on both builds; the saved text read back and saved again is the same text; and undoList taken
//    out of both builds, run on the same steps, giving the same calls to putItem, removeItem and putSettings;
// c. the oddity kept as it is (reported, not changed without the owner's word): keyOf leaves a screen's play out but not a
//    held data network card's h;
// d. the description against norm, as far as step 1a's tables need it: every kind norm keeps is described (no other
//    letter makes a record), every field the description names is one norm keeps, and the fields a save leaves out of a
//    record norm kept are exactly the description's 'file' fields (a field norm keeps that the save drops and the
//    description lacks fails it). Step 1b's full form (every field norm keeps, followed through the helper norms) is not
//    here yet.
// The stubs the studio's code is run with, named: time (Date: a fixed clock for layoutOut's saved), HOST.collab (joined,
// by the name Tester, at no station), STU (a fresh one for each run: the scene, its items, settings and the room's maps),
// putItem and removeItem (the items' map only: no three.js object is made; undoList's calls to them recorded), circleBack (a
// stand-in that shows what it was given), groupUndone and changed (nothing), openScene (the scene's name only), putSettings,
// exLeave and dirty (nothing); three.js and the picture reader as test-prefab.mjs gives them; anything else a stand-in.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { loadThree, threeRev } from '../lib/three.mjs';
import { take } from './top.mjs';
import { RAW } from './test/all-kinds.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '..', '..');
// (the build before: by default the parent of the commit that added records.js (release v387, dccd684), found by git so it
// stays right after merges; give a later commit when a change means the saved text, the room's state or Undo to change. The
// base must be an ancestor of HEAD, and is printed: a merge that changed one of the functions compared (readLayout,
// layoutOut, keyOf, roomState, collabApply, undoList) on another branch needs that merge's parent on dev given here.)
const git = (...a) => spawnSync('git', a, { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 << 20 });
const added = git('log', '--diff-filter=A', '--format=%H', '--', 'tools/studio/engine/records.js').stdout.trim().split('\n').filter(Boolean).pop();
const BASE = process.argv[2] || (added ? added + '^' : 'dccd684');
const THREE = loadThree(null, threeRev(), ROOT);
const IM = new Function(fs.readFileSync(path.join(HERE, 'engine', 'images.js'), 'utf8') + '\nreturn makeImages;')()(null);
let fails = 0, checks = 0;
const ok = (c, what, more) => { checks++; if (!c) { fails++; console.log('FAIL ' + what + (more !== undefined ? ': ' + String(more).slice(0, 400) : '')); } };
const J = x => JSON.stringify(x);
const keysOf = o => (o && typeof o === 'object' ? Object.keys(o) : []);

{
  const b = spawnSync(process.execPath, [path.join(HERE, 'build.mjs'), '--check'], { encoding: 'utf8' });
  if (b.status !== 0) { console.log('FAIL stories/studio.js is not what the sources build (run node tools/studio/build.mjs first): ' + (b.stdout + b.stderr).trim()); process.exit(1); }
}

// ---- the studio's code, run with the stubs named above
const FIXED = Date.UTC(2026, 11, 19, 12, 0, 0);
class FixedDate extends Date { constructor(...a) { if (a.length) super(...a); else super(FIXED); } static now() { return FIXED; } }
const freshSTU = scene => ({ scene, items: new Map(), settings: { others: 'shown', real: 'device' }, story: null, qr: new Map(), pr: new Map(), sw: new Map(), nr: new Map(), wr: new Map(), bt: null, fresh: false, write: false, stId: '', listing: 'ok' });
const NAMES = ['readLayout', 'layoutOut', 'keyOf', 'roomState', 'collabApply', 'undoList', 'norm', 'normSettings', 'NETK'];
function studio(src) {
  const G = {
    THREE, CONV: { IM }, Date: FixedDate, STU: freshSTU(''),
    HOST: { collab: { joined: true, name: 'Tester', live: () => null }, link: { why: () => '' } },
    putItem: (id, kind, rec) => { const it = { id, kind, rec }; G.STU.items.set(id, it); return it; },
    removeItem: id => { G.STU.items.delete(id); },
    openScene: name => { G.STU.scene = name; },
    putSettings: S => { G.STU.settings = S; },
    exLeave: () => {}, dirty: () => {},
    // (for undoList: circleBack a stand-in that shows what it was given, the groups' and the panes' follow-ups nothing)
    circleBack: (c, circ, b) => ({ back: c, circ, from: b }), groupUndone: () => {}, changed: () => {},
  };
  const S = take(src, NAMES, G);
  S.G = G;
  return S;
}
const NOW = fs.readFileSync(path.join(ROOT, 'stories', 'studio.js'), 'utf8');
const NEW = studio(NOW), ST = studio(NOW);   // (ST: the new build's norm for the fixtures)
const ST_RECS = take(NOW, ['RECS'], { THREE, CONV: { IM } }).RECS;
const RECS = new Function('NETK', fs.readFileSync(path.join(HERE, 'engine', 'records.js'), 'utf8') + '\nreturn makeRECS;')(NEW.NETK)({ nets: NEW.NETK.LIMITS.nets });
console.log(`records.js loaded in Node, and the studio's code taken from stories/studio.js (${NOW.length} bytes)`);

// ---- a. the derived tables against the literals they replaced (e4_files.js:374, 446-447, 465-471 and e6_items.js:2259,
// 2272, 2277 as they stood at release v387)
const NETS = NEW.NETK.LIMITS.nets;
const OLD = {
  LIMITS: { o: 300, c: 100, s: 60, x: 100, g: 50, p: 200, e: 100, v: 20, d: 50, q: 50, n: 2, k: 20, w: NETS },
  LAYOUT_LISTS: [['o', 'objects'], ['c', 'cubes'], ['s', 'sounds'], ['x', 'cuts'], ['g', 'groups'], ['p', 'shapes'], ['e', 'empties'], ['v', 'screens'], ['d', 'paintings'], ['q', 'sequences'], ['n', 'networks'], ['k', 'links'], ['w', 'datanets']],
  // (layoutOut's order: the seven written always, then networks, sequences, paintings, screens, links and datanets when they
  // hold an item)
  SAVE: ['objects', 'cubes', 'sounds', 'cuts', 'groups', 'shapes', 'empties', 'networks', 'sequences', 'paintings', 'screens', 'links', 'datanets'],
  ALWAYS: ['objects', 'cubes', 'sounds', 'cuts', 'groups', 'shapes', 'empties'],
  ITEM_KEY: /^[ocsxgpevdqnkw]\.[a-z0-9]{6}$/,
  ITEM_RE: /^([ocsxgpevdqnkw])\.([a-z0-9]{6})$/,
  ZERO: { o: 0, c: 0, s: 0, x: 0, g: 0, p: 0, e: 0, v: 0, d: 0, q: 0, n: 0, k: 0, w: 0 },
};
ok(typeof NETS === 'number' && NETS > 0, 'NETK.LIMITS.nets is a number', NETS);
ok(J(RECS.LIMITS) === J(OLD.LIMITS), 'LIMITS is the literal it replaced, in its order', J(RECS.LIMITS));
ok(J(RECS.LAYOUT_LISTS) === J(OLD.LAYOUT_LISTS), 'LAYOUT_LISTS is the literal it replaced', J(RECS.LAYOUT_LISTS));
ok(J(RECS.LAYOUT_NAME) === J(Object.fromEntries(OLD.LAYOUT_LISTS)), 'LAYOUT_NAME is Object.fromEntries of the old LAYOUT_LISTS');
ok(J(RECS.SAVE_ORDER.map(e => e.list)) === J(OLD.SAVE), 'SAVE_ORDER is layoutOut\'s old order', J(RECS.SAVE_ORDER.map(e => e.list)));
ok(J(RECS.SAVE_ORDER.filter(e => e.always).map(e => e.list)) === J(OLD.ALWAYS), 'the lists a save always writes are the old seven');
ok(J(RECS.SAVE_ORDER.slice(0, 7).map(e => e.list)) === J(OLD.ALWAYS), 'the seven always written come first in the save\'s order');
ok(new Set(RECS.KINDS.map(e => e.save)).size === RECS.KINDS.length, 'each kind has a place of its own in the save\'s order');
for (const n of ['ITEM_KEY', 'ITEM_RE']) ok(RECS[n].source === OLD[n].source && RECS[n].flags === OLD[n].flags, `${n} is the old regular expression`, RECS[n].source);
ok(J(RECS.zero()) === J(OLD.ZERO) && RECS.zero() !== RECS.zero(), 'zero() is the old count, a fresh one each call');
ok(J(ST_RECS.KINDS) === J(RECS.KINDS) && J(ST_RECS.FIELDS) === J(RECS.FIELDS) && J(ST_RECS.LIMITS) === J(RECS.LIMITS), 'RECS in stories/studio.js is records.js\'s');
// (the names the tests and the other files read keep their values: LIMITS, LAYOUT_LISTS, LAYOUT_NAME and ITEM_KEY in the build)
{
  const T = take(NOW, ['LIMITS', 'LAYOUT_LISTS', 'LAYOUT_NAME', 'ITEM_KEY'], { THREE, CONV: { IM } });
  ok(J(T.LIMITS) === J(OLD.LIMITS) && J(T.LAYOUT_LISTS) === J(OLD.LAYOUT_LISTS) && J(T.LAYOUT_NAME) === J(Object.fromEntries(OLD.LAYOUT_LISTS)) && T.ITEM_KEY.source === OLD.ITEM_KEY.source, 'the built studio\'s LIMITS, LAYOUT_LISTS, LAYOUT_NAME and ITEM_KEY are the old literals');
}

// the old code's scrubs, kept as fixtures: readLayout's (in place on a fresh record), layoutOut's (a copy, with its id), and
// undoList's two lines (e4_files.js:398-399, 469, 471; e6_items.js:1867-1871 at release v387)
const oldRead = (kind, rec) => { rec = JSON.parse(J(rec)); if (kind === 'v') delete rec.play; if (kind === 'w' && rec.card) delete rec.card.h; return rec; };
const oldOut = (kind, rec, id) => {
  if (kind === 'v') { const r = Object.assign({ id }, rec); delete r.play; return r; }
  const r = Object.assign({ id }, rec);
  return kind === 'w' && r.card && r.card.h ? Object.assign(r, { card: { p: r.card.p, q: r.card.q, ts: r.card.ts } }) : r;
};
const circleBack = (c, circ, b) => ({ back: c, circ, from: b });   // (a stand-in that shows what it was given)
const oldUndo = (u, cur) => {
  u = Object.assign({}, u);
  if (u.kind === 'v' && u.before) { if (cur && cur.kind === 'v') u.before = Object.assign({}, u.before, { play: cur.rec.play }); }
  if (u.kind === 'w' && u.before) { const b = Object.assign({}, u.before); delete b.card; if (cur && cur.kind === 'w' && cur.rec.card) b.card = u.circ ? circleBack(cur.rec.card, u.circ, u.before.card) : cur.rec.card; u.before = b; }
  return u.before;
};
const newUndo = (u, cur) => (u.before && u.kind !== 'set' ? RECS.undoBack(u.kind, u.before, cur && cur.kind === u.kind ? cur.rec : null, (f, v, b) => (u.circ ? circleBack(v, u.circ, b[f]) : v)) : u.before);
// (the records: the all-kinds scene, and a screen playing and not, data networks with a card held, let go and none)
const CARD = { p: [0.5, 1, 0.2], q: [0, 0, 0, 1], ts: 1700000000000 };
const EXTRA = [
  ['scrb01', 'v', { name: 'Paused', p: [1, 1.5, -4], list: ['video/a.mp4'] }],
  ['dntb01', 'w', { name: 'Held', p: [5, 1, -1], src: 'nets/memes', card: Object.assign({}, CARD, { h: 1 }), shows: 'ar' }],
  ['dntc01', 'w', { name: 'Let go', p: [6, 1, -1], src: 'nets/memes', card: CARD, locked: true }],
  ['dntd01', 'w', { name: 'No time', p: [7, 1, -1], src: 'nets/memes', card: { p: [0, 1, 0], q: [0, 0, 0, 1], h: 1 } }],
];
const ALL = [...RAW, ...EXTRA].map(([id, kind, x]) => { const rec = ST.norm(kind, x, id); ok(rec, `the fixture's ${kind} ${id} is a record norm keeps`); return { id, kind, rec: rec || {} }; });
ok(ALL.some(x => x.kind === 'v' && x.rec.play) && ALL.some(x => x.kind === 'w' && x.rec.card && x.rec.card.h) && ALL.some(x => x.kind === 'w' && x.rec.card && !x.rec.card.h), 'the fixtures hold a screen playing and data network cards held and let go');
for (const { id, kind, rec } of ALL) {
  const before = J(rec), r = RECS.scrub(kind, rec, 'file');
  ok(J(r) === J(oldRead(kind, rec)) && J(keysOf(r)) === J(keysOf(oldRead(kind, rec))), `scrub 'file' is readLayout's old lines for ${kind} ${id}`, J(r));
  ok(J(Object.assign({ id }, r)) === J(oldOut(kind, rec, id)), `scrub 'file' is layoutOut's old lines for ${kind} ${id}`, J(r));
  ok(J(rec) === before, `scrub leaves the record given as it was (${kind} ${id})`);
  ok(!RECS.FIELDS[kind] || r !== rec || J(oldRead(kind, rec)) === before, `scrub copies a record it changes (${kind} ${id})`);
  ok(RECS.FIELDS[kind] || r === rec, `scrub gives the same record for a kind with nothing to leave out (${kind} ${id})`);
}
// Undo: every kind with and without the item still there, the current record with and without its kept value, with and
// without a circle's move; and the scene's settings
{
  let n = 0;
  for (const b of ALL) for (const c of [null, ...ALL.filter(x => x.kind === b.kind), { id: b.id, kind: b.kind === 'o' ? 'p' : 'o', rec: {} }]) for (const circ of [undefined, { d: [1, 0, 0] }]) {
    const u = { id: b.id, kind: b.kind, before: b.rec, circ }, o = oldUndo(u, c), w = newUndo(u, c);
    ok(J(w) === J(o) && J(keysOf(w)) === J(keysOf(o)), `undoBack is undoList's old lines (${b.kind} ${b.id}, current ${c ? c.kind + ' ' + c.id : 'gone'}, ${circ ? 'a circle\'s move' : 'no move'})`, J(w) + ' against ' + J(o));
    if (b.kind === 'v' && c && c.kind === 'v') ok('play' in w === 'play' in o, 'undoBack keeps the play key as the old line did, undefined or not');
    n++;
  }
  const s = { id: '@set', kind: 'set', before: { others: 'hidden', real: 'device' } };
  ok(newUndo(s, null) === s.before, 'undoBack leaves the settings\' step alone');
  console.log(`a. the tables against their literals; scrub 'file' on ${ALL.length} records; undoBack on ${n} cases`);
}

// ---- b. the round trip, the build before against the build after
const LAYOUTS = [
  ...fs.readdirSync(path.join(ROOT, 'examples')).map(d => path.join('examples', d, 'layout.json')),
  ...['examples', 'scenes'].flatMap(f => fs.readdirSync(path.join(HERE, 'test', f)).map(d => path.join('tools', 'studio', 'test', f, d, 'layout.json'))),
].filter(f => fs.existsSync(path.join(ROOT, f))).sort();
const base = git('show', `${BASE}:stories/studio.js`);
const anc = git('merge-base', '--is-ancestor', BASE, 'HEAD').status === 0;
ok(base.status !== 0 || anc, `the base ${BASE} is an ancestor of HEAD (a build before this branch's)`);
const OLDB = base.status === 0 && anc ? studio(base.stdout) : null;
if (OLDB) console.log(`the build before: stories/studio.js at ${BASE} (${git('rev-parse', '--short', BASE).stdout.trim()})`);
if (!OLDB) console.log(`SKIP b. the round trip: no build at ${BASE} in this checkout (git show: ${(base.stderr || '').trim().slice(0, 200)}); give a commit whose stories/studio.js is the build before: node tools/studio/test-records.mjs <commit>`);
// one run of a build over a layout: what readLayout gives, the saved text, keyOf's strings, the room's state, and the room's
// state again after collabApply of it on a fresh STU
function run(B, name, j, placed) {
  const G = B.G, out = {};
  G.STU = freshSTU(name);
  const L = B.readLayout(JSON.parse(J(j)));
  out.read = J(L);
  for (const x of placed || L.items) G.STU.items.set(x.id, { id: x.id, kind: x.kind, rec: x.rec });
  G.STU.settings = L.settings;
  out.saved = J(B.layoutOut());
  out.key = B.keyOf();
  out.keyItems = B.keyOf(placed || L.items, L.settings);
  const s = B.roomState();
  out.room = J(s);
  G.STU = freshSTU(name);
  B.collabApply(JSON.parse(out.room));
  out.back = J(B.roomState());
  // (the saved text read back and saved again: the same text)
  G.STU = freshSTU(name);
  const L2 = B.readLayout(JSON.parse(out.saved));
  for (const x of L2.items) G.STU.items.set(x.id, { id: x.id, kind: x.kind, rec: x.rec });
  G.STU.settings = L2.settings;
  out.again = J(B.layoutOut());
  return out;
}
const scenes = LAYOUTS.map(f => ({ name: path.basename(path.dirname(f)), file: f, j: JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8')) }));
{
  const j = { studio: 1, scene: 'All kinds', saved: '2026-12-19T10:00:00.000Z', settings: { others: 'hidden', real: 'always', grid: 'hidden' } };
  for (const [k, ln] of OLD.LAYOUT_LISTS) j[ln] = ALL.filter(x => x.kind === k).map(x => Object.assign({ id: x.id }, x.rec));
  scenes.push({ name: 'All kinds', file: 'tools/studio/test/all-kinds.mjs (placed as norm keeps it: a screen playing, cards held)', j, placed: ALL });
}
let bytes = 0;
const seen = { saved: 0, room: 0 };
for (const S of scenes) {
  const a = OLDB ? run(OLDB, S.name, S.j, S.placed) : null, b = run(NEW, S.name, S.j, S.placed);
  bytes += J(S.j).length;
  ok(JSON.parse(b.read).items.length > 0 || S.name === 'tiny', `${S.file}: readLayout reads items`, b.read.slice(0, 200));
  ok(b.back === b.room, `${S.file}: collabApply(roomState()) gives roomState() back (the build after)`, b.back.slice(0, 300));
  ok(b.again === b.saved, `${S.file}: the saved text read back and saved again is the same (the build after)`);
  if (!a) continue;
  for (const k of ['read', 'saved', 'key', 'keyItems', 'room', 'back', 'again']) ok(a[k] === b[k], `${S.file}: ${k} is byte for byte the build before's`, `${a[k].length} bytes against ${b[k].length}`);
  ok(a.back === a.room, `${S.file}: collabApply(roomState()) gives roomState() back (the build before)`);
  seen.saved += b.saved.length; seen.room += b.room.length;
  // (c. the oddity, as it is in both builds: keyOf leaves a screen's play out, not a held card's h)
  if (S.placed) for (const B of [a, b]) {
    const sv = JSON.parse(B.saved), kk = JSON.parse(B.keyItems.slice(0, B.keyItems.lastIndexOf(']') + 1)), rm = JSON.parse(B.room);
    const held = 'dntb01', playing = 'scra01', rec = (list, id) => (list.find(r => (Array.isArray(r) ? r[0] : r.id) === id) || []);
    ok(!('play' in rec(sv.screens, playing)) && !('h' in rec(sv.datanets, held).card), 'c. the saved text holds no screen\'s play and no card\'s h');
    ok(!('play' in rec(kk, playing)[2]) && rec(kk, held)[2].card.h === 1, 'c. keyOf leaves a screen\'s play out but keeps a held data network card\'s h (the oddity, kept as it was)');
    ok(!!rm['v.' + playing].play && rm['w.' + held].card.h === 1, 'c. the room\'s state holds a screen\'s play and a held card\'s h');
  }
}
if (OLDB) console.log(`b. the round trip: ${scenes.length} scenes (${LAYOUTS.length} committed layouts and the all-kinds scene, ${bytes} bytes given), readLayout, layoutOut, keyOf (twice), roomState and collabApply on the build at ${BASE} and the build now: ${seen.saved} bytes saved and ${seen.room} bytes of room state the same`);

// the studio's own undoList, the build before against the build after: the same step lists (every record of the fixtures,
// with the item there as each record of its kind, as another kind, or gone, with and without a circle's move; an added
// item; the settings' step) give the same calls to putItem, removeItem and putSettings, with the same records, in order
if (OLDB) {
  const undoRun = (B, u, cur) => {
    const G = B.G, calls = [];
    G.STU = freshSTU('Undo');
    if (cur) G.STU.items.set(u.id, { id: u.id, kind: cur.kind, rec: JSON.parse(J(cur.rec)) });
    const was = { putItem: G.putItem, removeItem: G.removeItem, putSettings: G.putSettings };
    G.putItem = (id, kind, rec) => { calls.push(['put', id, kind, rec]); return was.putItem(id, kind, rec); };
    G.removeItem = id => { calls.push(['remove', id]); was.removeItem(id); };
    G.putSettings = S => { calls.push(['settings', S]); };
    try { B.undoList([JSON.parse(J(u))]); } finally { Object.assign(G, was); }
    return J(calls);
  };
  let n = 0;
  for (const b of ALL) for (const c of [null, ...ALL.filter(x => x.kind === b.kind), { kind: b.kind === 'o' ? 'p' : 'o', rec: {} }]) for (const circ of [undefined, { d: [1, 0, 0] }]) {
    const u = { id: b.id, kind: b.kind, before: b.rec, circ }, o = undoRun(OLDB, u, c), w = undoRun(NEW, u, c);
    ok(o === w && o.length > 2, `undoList is the build before's (${b.kind} ${b.id}, current ${c ? c.kind : 'gone'}, ${circ ? 'a circle\'s move' : 'no move'})`, w + ' against ' + o);
    n++;
  }
  for (const u of [{ id: ALL[0].id, kind: ALL[0].kind, before: null }, { id: '@set', kind: 'set', before: { others: 'hidden', real: 'device' } }]) {
    ok(undoRun(OLDB, u, ALL[0]) === undoRun(NEW, u, ALL[0]), `undoList is the build before's (${u.kind === 'set' ? 'the settings\' step' : 'an added item taken away'})`); n++;
  }
  console.log(`b. undoList taken out of both builds: ${n} steps, the same calls with the same records`);
}

// ---- d. the description against norm (step 1a's part)
{
  const T = take(NOW, ['norm'], { THREE, CONV: { IM }, HOST: { link: { why: () => '' } } });
  const letters = RECS.KINDS.map(e => e.k);
  const other = 'abcdefghijklmnopqrstuvwxyz'.split('').filter(c => !letters.includes(c));
  const kept = other.filter(c => { try { return !!T.norm(c, { name: 'Odd', p: [0, 0, 0] }, 'odd001'); } catch (e) { return false; } });
  ok(!kept.length, 'norm keeps no kind the description lacks', kept.join(', '));
  for (const k of letters) ok(ALL.some(x => x.kind === k), `the fixtures hold a record of kind ${k}`);
  // (each field the description names is one norm keeps: a record of the fixtures holds it)
  const has = (rec, p) => p.split('.').reduce((o, s) => (o && typeof o === 'object' && s in o ? o[s] : undefined), rec) !== undefined;
  // (a data network's card: the old layoutOut rebuilt a held card as { p, q, ts }, scrub only drops h; the two agree only while a
  // card norm keeps holds no key but p, q, ts and h: a new key on the card fails here, to be described before it is saved)
  const CARD_KEYS = ['p', 'q', 'ts', 'h'];
  for (const x of ALL) if (x.kind === 'w' && x.rec.card) ok(keysOf(x.rec.card).every(k => CARD_KEYS.includes(k)), `w ${x.id}: its card holds only p, q, ts and h`, keysOf(x.rec.card).join(', '));
  {
    const r = T.norm('w', { name: 'Odd card', p: [0, 1, 0], src: 'nets/memes', card: { p: [0, 1, 0], q: [0, 0, 0, 1], ts: 1700000000000, h: 1, z: 5, s: 2 } }, 'dntz01');
    ok(r && r.card && keysOf(r.card).every(k => CARD_KEYS.includes(k)), 'norm keeps no key on a card but p, q, ts and h (a new one: describe it in records.js and check the save)', r && r.card && keysOf(r.card).join(', '));
  }
  for (const k in RECS.FIELDS) for (const p in RECS.FIELDS[k]) ok(ALL.some(x => x.kind === k && has(x.rec, p)), `the description's ${k} ${p} is a field norm keeps`);
  // (what a save drops of a record norm kept: exactly the description's 'file' fields, two levels down)
  const paths = (o, pre) => keysOf(o).flatMap(k => [pre + k, ...(o[k] && typeof o[k] === 'object' && !Array.isArray(o[k]) && !pre ? paths(o[k], k + '.') : [])]);
  const dropped = new Set();
  for (const { id, kind, rec } of ALL) {
    const out = Object.assign({ id }, RECS.scrub(kind, rec, 'file')), gone = paths(rec, '').filter(p => !has(out, p));
    const said = Object.keys(RECS.FIELDS[kind] || {}).filter(p => RECS.FIELDS[kind][p].file && has(rec, p));
    const parents = new Set(said.flatMap(p => p.split('.').slice(0, -1).map((s, i, a) => a.slice(0, i + 1).join('.'))));
    const left = gone.filter(p => !said.some(q => p === q || p.startsWith(q + '.')) && !parents.has(p));
    ok(!left.length, `${kind} ${id}: every field the save drops is described as never in a file`, left.join(', '));
    ok(said.every(p => gone.includes(p)), `${kind} ${id}: every field described as never in a file is dropped`);
    for (const p of gone) if (!said.some(q => p.startsWith(q + '.'))) dropped.add(kind + ' ' + p);
  }
  console.log(`d. norm keeps the ${letters.length} kinds described and no other; the fields a save drops: ${[...dropped].sort().join(', ')}`);
}

console.log(fails ? `${fails} of ${checks} checks failed` : `all ${checks} checks passed`);
process.exitCode = fails ? 1 : 0;
