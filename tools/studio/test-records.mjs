// node tools/studio/test-records.mjs [<commit>]          (the test)
// node tools/studio/test-records.mjs --doc [--check]      (docs/agents/studio.md's records table: written, or said stale)
// The studio's records described once (tools/studio/engine/records.js, the modularity and code review, plan row MR, row 12,
// steps 1a and 1b: docs/agents/studio.md, "The records described once") in Node, in seconds, without a browser:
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
//    letter makes a record), every field described as never in a file or kept by Undo is one norm keeps, and the fields a
//    save leaves out of a record norm kept are exactly the description's 'file' fields;
// e. (step 1b) every field norm keeps is described, two ways: e1 every field of the records norm keeps from the fixtures
//    and every committed layout; e2 every field norm's code sets, read without running it, through the helper norms it
//    follows (named there), and every field described set somewhere, or listed as reached only through a helper it does
//    not follow (the shared viewer's NETVS.norm and NETVS.pose);
// f. (step 1b) the names, the plurals, every list of kinds, the groups' need table, prefab.js's tables and content against
//    the literals they replaced (kept below as fixtures), the panes' orders held as they are, and every use of RECS inside a
//    function named (nothing made on a frame);
// g. (step 1b) the build before step 1b against the build now: every table, a prefab's capture and file, prefab.js's
//    functions and the groups' need check, byte for byte (its base and stubs: its own head, below).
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
import { take, statements, declared } from './top.mjs';
import { RAW, TRK } from './test/all-kinds.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '..', '..');
// (the build before: by default the parent of the commit that added records.js (release v387, dccd684), found by git so it
// stays right after merges; give a later commit when a change means the saved text, the room's state or Undo to change. The
// base must be an ancestor of HEAD, and is printed: a merge that changed one of the functions compared (readLayout,
// layoutOut, keyOf, roomState, collabApply, undoList) on another branch needs that merge's parent on dev given here.)
const git = (...a) => spawnSync('git', a, { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 << 20 });
const added = git('log', '--diff-filter=A', '--format=%H', '--', 'tools/studio/engine/records.js').stdout.trim().split('\n').filter(Boolean).pop();
const BASE = process.argv.slice(2).find(a => !a.startsWith('--')) || (added ? added + '^' : 'dccd684');
const THREE = loadThree(null, threeRev(), ROOT);
const IM = new Function(fs.readFileSync(path.join(HERE, 'engine', 'images.js'), 'utf8') + '\nreturn makeImages;')()(null);
let fails = 0, checks = 0;
const ok = (c, what, more) => { checks++; if (!c) { fails++; console.log('FAIL ' + what + (more !== undefined ? ': ' + String(more).slice(0, 400) : '')); } };
const J = x => JSON.stringify(x);
const keysOf = o => (o && typeof o === 'object' ? Object.keys(o) : []);

// ---- --doc: docs/agents/studio.md's table of the records (in "`layout.json`", between its two marker lines), written from
// records.js; --doc --check says whether it is current (exit 1 when not) and writes nothing. No build check: about half a
// second (the data networks' limit is the built studio's NETK)
function doc() {
  const R = new Function('NETK', fs.readFileSync(path.join(HERE, 'engine', 'records.js'), 'utf8') + '\nreturn RECS;')(take(fs.readFileSync(path.join(ROOT, 'stories', 'studio.js'), 'utf8'), ['NETK'], { THREE }).NETK);
  const DOC = path.join(ROOT, 'docs', 'agents', 'studio.md');
  const OPEN = '<!-- records: written by node tools/studio/test-records.mjs --doc from tools/studio/engine/records.js; do not edit by hand -->', SHUT = '<!-- /records -->';
  const th = n => ['1st', '2nd', '3rd'][n] || `${n + 1}th`;
  const word = t => [t.ref === 'id' && (t.list ? 'names items' : 'names an item'), t.ref === 'file' && (t.list ? 'names files' : 'names a file'), t.ref === 'folder' && 'names a folder',
    t.file && 'never in a file', t.undo === 'kept' && 'Undo keeps the current one while the item stays', t.undo === 'current' && 'Undo keeps the current one', t.prefab === 'out' && 'not in a prefab', t.prefab === 'own' && 'each copy\'s own'].filter(Boolean);
  const cell = (fields, traits) => fields.split(' ').map(f => { const t = traits(f) || {}, S = t.sub || t.each, w = word(t); return '`' + f + '`' + (S ? (t.each ? ` [${S}]` : ` {${S}}`) : '') + (w.length ? ` (${w.join(', ')})` : ''); }).join(', ');
  // (each capability's words: the comment on its line in records.js's CAN)
  const said = {};
  for (const m of fs.readFileSync(path.join(HERE, 'engine', 'records.js'), 'utf8').matchAll(/^ {4}((?:\w+: '[a-z]+',?\s*)+)\/\/ (.*)$/gm)) for (const c of m[1].matchAll(/(\w+): '/g)) said[c[1]] = m[2];
  const L = [OPEN, '',
    '| Kind | In `layout.json` | At most | A save writes it | Fields, in order (`{sub}` a record inside, `[sub]` a list of them: the second table) |',
    '| --- | --- | --- | --- | --- |',
    ...R.KINDS.map(e => `| \`${e.k}\` ${e.name} (${e.plural}) | \`${e.list}\` | ${e.limit} | ${e.always ? 'always' : 'when it holds one'}, ${th(R.SAVE_ORDER.indexOf(e))} | ${cell(e.fields, f => (R.FIELDS[e.k] || {})[f] || R.FIELDS['*'][f])} |`),
    '', '| Record inside | Fields |', '| --- | --- |',
    ...Object.entries(R.SUBS).map(([S, d]) => `| ${S} | ${cell(d.fields, f => (d.traits || {})[f])} |`),
    '', '| Can | Kinds, in the order the code reads them | What it is |', '| --- | --- | --- |',
    ...Object.entries(R.CAN).map(([c, ks]) => `| \`${c}\` | ${ks.split('').map(k => '`' + k + '`').join(' ')} | ${(said[c] || '').replace(/\|/g, '/')} |`),
    '', SHUT];
  const text = fs.readFileSync(DOC, 'utf8'), a = text.indexOf(OPEN), b = text.indexOf(SHUT);
  if (a < 0 || b < a) { console.log(`docs/agents/studio.md has no records table between its marker lines (${OPEN.slice(0, 40)}...)`); process.exitCode = 1; }
  else {
    const next = text.slice(0, a) + L.join('\n') + text.slice(b + SHUT.length);
    if (process.argv.includes('--check')) { const okd = next === text; console.log(okd ? 'docs/agents/studio.md\'s records table is current' : 'docs/agents/studio.md\'s records table is stale: run node tools/studio/test-records.mjs --doc'); process.exitCode = okd ? 0 : 1; }
    else { if (next !== text) fs.writeFileSync(DOC, next); console.log(next !== text ? 'wrote docs/agents/studio.md\'s records table' : 'docs/agents/studio.md\'s records table was current'); }
  }
}

// ---- the test
function main() {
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

  // ---- d. the description against norm (step 1a's part: the kinds, and the fields a file and Undo leave out)
  const T = take(NOW, ['norm'], { THREE, CONV: { IM }, HOST: { link: { why: () => '' } } });
  const has = (rec, p) => p.split('.').reduce((o, s) => (o && typeof o === 'object' && s in o ? o[s] : undefined), rec) !== undefined;
  {
    const letters = RECS.KINDS.map(e => e.k);
    const other = 'abcdefghijklmnopqrstuvwxyz'.split('').filter(c => !letters.includes(c));
    const kept = other.filter(c => { try { return !!T.norm(c, { name: 'Odd', p: [0, 0, 0] }, 'odd001'); } catch (e) { return false; } });
    ok(!kept.length, 'norm keeps no kind the description lacks', kept.join(', '));
    for (const k of letters) ok(ALL.some(x => x.kind === k), `the fixtures hold a record of kind ${k}`);
    // (a data network's card: the old layoutOut rebuilt a held card as { p, q, ts }, scrub only drops h; the two agree only while a
    // card norm keeps holds no key but p, q, ts and h: a new key on the card fails here, to be described before it is saved)
    const CARD_KEYS = ['p', 'q', 'ts', 'h'];
    for (const x of ALL) if (x.kind === 'w' && x.rec.card) ok(keysOf(x.rec.card).every(k => CARD_KEYS.includes(k)), `w ${x.id}: its card holds only p, q, ts and h`, keysOf(x.rec.card).join(', '));
    {
      const r = T.norm('w', { name: 'Odd card', p: [0, 1, 0], src: 'nets/memes', card: { p: [0, 1, 0], q: [0, 0, 0, 1], ts: 1700000000000, h: 1, z: 5, s: 2 } }, 'dntz01');
      ok(r && r.card && keysOf(r.card).every(k => CARD_KEYS.includes(k)), 'norm keeps no key on a card but p, q, ts and h (a new one: describe it in records.js and check the save)', r && r.card && keysOf(r.card).join(', '));
    }
    // (each field described as never in a file or kept by Undo is one norm keeps: a record of the fixtures holds it)
    for (const k of letters) for (const x of RECS.FLAT[k]) if (x.t.file || x.t.undo) ok(ALL.some(y => y.kind === k && has(y.rec, x.path)), `the description's ${k} ${x.path} is a field norm keeps`);
    // (what a save drops of a record norm kept: exactly the description's 'file' fields, two levels down)
    const paths = (o, pre) => keysOf(o).flatMap(k => [pre + k, ...(o[k] && typeof o[k] === 'object' && !Array.isArray(o[k]) && !pre ? paths(o[k], k + '.') : [])]);
    const dropped = new Set();
    for (const { id, kind, rec } of ALL) {
      const out = Object.assign({ id }, RECS.scrub(kind, rec, 'file')), gone = paths(rec, '').filter(p => !has(out, p));
      const said = RECS.FLAT[kind].filter(x => x.t.file && has(rec, x.path)).map(x => x.path);
      const parents = new Set(said.flatMap(p => p.split('.').slice(0, -1).map((s, i, a) => a.slice(0, i + 1).join('.'))));
      const left = gone.filter(p => !said.some(q => p === q || p.startsWith(q + '.')) && !parents.has(p));
      ok(!left.length, `${kind} ${id}: every field the save drops is described as never in a file`, left.join(', '));
      ok(said.every(p => gone.includes(p)), `${kind} ${id}: every field described as never in a file is dropped`);
      for (const p of gone) if (!said.some(q => p.startsWith(q + '.'))) dropped.add(kind + ' ' + p);
    }
    console.log(`d. norm keeps the ${letters.length} kinds described and no other; the fields a save drops: ${[...dropped].sort().join(', ')}`);
  }

  // ---- e. every field norm keeps is described (step 1b): two ways
  // e1. what norm gives: every field of every record norm keeps from the fixtures (the all-kinds scene and the extras, every
  // committed layout's records) is a field of its kind's description, followed into the records inside it (a sub, or each
  // entry of a list of them); a map's own keys (a puppet's map and cal, by part) are its values, not fields
  function undescribed(kind, rec) {
    const out = [];
    const walk = (o, fields, traits, pre) => {
      const F = fields.split(' ');
      for (const f of keysOf(o)) {
        if (!F.includes(f)) { out.push(pre + f); continue; }
        const t = traits(f) || {}, S = t.sub || t.each, v = o[f];
        if (!S || v == null) continue;
        if (t.each) { if (Array.isArray(v)) v.forEach(e => { if (e && typeof e === 'object') walk(e, RECS.SUBS[S].fields, g => (RECS.SUBS[S].traits || {})[g], pre + f + '[].'); }); }
        else if (typeof v === 'object') walk(v, RECS.SUBS[S].fields, g => (RECS.SUBS[S].traits || {})[g], pre + f + '.');
      }
    };
    walk(rec, RECS.K[kind].fields, f => (RECS.FIELDS[kind] || {})[f] || RECS.FIELDS['*'][f], '');
    return out;
  }
  {
    const seen = new Set();
    let n = 0;
    const recs = ALL.slice();
    for (const S of LAYOUTS.map(f => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8')))) for (const [k, ln] of RECS.LAYOUT_LISTS) for (const r of Array.isArray(S[ln]) ? S[ln] : []) { const rec = r && T.norm(k, r, r.id); if (rec) recs.push({ id: r.id, kind: k, rec }); }
    for (const { id, kind, rec } of recs) {
      const u = undescribed(kind, rec);
      ok(!u.length, `e1. ${kind} ${id}: every field norm keeps is in records.js's description`, u.join(', '));
      const mark = (o, pre) => { for (const k of keysOf(o)) { seen.add(kind + ' ' + pre + k); } };
      mark(rec, ''); n++;
    }
    // (each field of the description is one norm kept in some fixture, or said here)
    const notSeen = RECS.KINDS.flatMap(e => e.fields.split(' ').filter(f => !seen.has(e.k + ' ' + f)).map(f => e.k + ' ' + f));
    console.log(`e1. ${n} records norm kept (the fixtures and every committed layout's), each field in the description; the description's top-level fields no fixture holds: ${notSeen.join(', ') || 'none'}`);
  }
  // e2. what norm's code sets: read without running it, in the built studio, norm's branch for each kind (or the function it
  // hands the kind to) and the helper norms it follows, each field it sets on the record (r.f = ..., r[k] = ... with k taken
  // from the list a for loop names, the keys of the record's object literal, Object.assign(r, { ... }), a helper's returned
  // or pushed literal): every field set is described, and every field described is set, or reached only through a helper
  // the reader does not follow (listed, never passed silently)
  const SCAN = (() => {
    // (a copy of the code with comments, strings, template literals and regular expressions blanked to spaces, the same
    // length, so the code's own brackets can be counted; strings stay readable in the original at the same offsets)
    function mask(src) {
      const out = src.split(''), n = src.length, blank = (a, b) => { for (let k = a; k < b; k++) if (out[k] !== '\n') out[k] = ' '; };
      let i = 0, prev = '';
      while (i < n) {
        const c = src[i], e = src[i + 1];
        if (c === '/' && e === '/') { const j = src.indexOf('\n', i); const end = j < 0 ? n : j; blank(i, end); i = end; continue; }
        if (c === '/' && e === '*') { const j = src.indexOf('*/', i + 2); const end = j < 0 ? n : j + 2; blank(i, end); i = end; continue; }
        if (c === '\'' || c === '"' || c === '`') { let j = i + 1; while (j < n && src[j] !== c) j += src[j] === '\\' ? 2 : 1; blank(i + 1, j); i = j + 1; prev = 'str'; continue; }
        if (c === '/' && !['id', 'num', 'str', ')', ']'].includes(prev)) {
          let j = i + 1, cls = false;
          while (j < n && src[j] !== '\n') { const x = src[j]; if (x === '\\') { j += 2; continue; } if (cls) { if (x === ']') cls = false; } else if (x === '[') cls = true; else if (x === '/') break; j++; }
          blank(i + 1, j); j++; while (j < n && /[a-z]/i.test(src[j])) j++; i = j; prev = 'str'; continue;
        }
        if (/[A-Za-z_$]/.test(c)) { let j = i + 1; while (j < n && /[\w$]/.test(src[j])) j++; const w = src.slice(i, j); prev = ['return', 'typeof', 'case', 'in', 'of', 'new', 'else', 'void', 'delete', 'throw'].includes(w) ? 'kw' : 'id'; i = j; continue; }
        if (/[0-9]/.test(c)) { let j = i + 1; while (j < n && /[\w.]/.test(src[j])) j++; i = j; prev = 'num'; continue; }
        if (!/\s/.test(c)) prev = c;
        i++;
      }
      return out.join('');
    }
    // (from an opening bracket at i in masked code, the offset of its closing one)
    const close = (m, i) => { let d = 0; for (let k = i; k < m.length; k++) { if ('([{'.includes(m[k])) d++; else if (')]}'.includes(m[k]) && --d === 0) return k; } return -1; };
    // (an object literal's own keys, from its opening brace at i)
    function keys(m, i) {
      const end = close(m, i), out = [];
      let d = 0, seg = '';
      for (let k = i + 1; k < end; k++) {
        const c = m[k];
        if ('([{'.includes(c)) d++; else if (')]}'.includes(c)) d--;
        if (c === ',' && d === 0) { out.push(seg); seg = ''; } else seg += c;
      }
      out.push(seg);
      return out.map(s => /^\s*([A-Za-z_$][\w$]*)\s*(?::|$)/.exec(s)).filter(Boolean).map(x => x[1]).concat(out.some(s => /^\s*\.\.\./.test(s)) ? ['...'] : []);
    }
    const body = NOW.slice(NOW.indexOf('\n') + 1), stmts = statements(body);
    const fnText = name => { const s = stmts.find(t => declared(t).includes(name)); if (!s) throw new Error(`e2: the studio declares no ${name}`); return s; };
    const lists = take(NOW, ['BEH_FIELDS', 'PUP_SLOTS'], { THREE, CONV: { IM } });
    // (a for loop's list: a literal list of strings, or a table the studio declares: a list, or a map of lists)
    function listOf(src, m, at, k) {
      const re = new RegExp(`for\\s*\\(\\s*const\\s+${k}\\s+of\\s+`, 'g');
      let last = -1, x;
      while ((x = re.exec(m)) && x.index < at) last = re.lastIndex;
      if (last < 0) return null;
      const expr = src.slice(last, close(m, m.lastIndexOf('(', last)));
      if (expr.trim().startsWith('[')) return [...expr.matchAll(/'([^']*)'/g)].map(y => y[1]);
      const id = /^\s*([A-Z_][A-Z0-9_]*)/.exec(expr);
      const v = id && lists[id[1]];
      return !v ? null : Array.isArray(v) ? v.slice() : [...new Set(Object.values(v).flat())];
    }
    // the fields code sets: vars { name: path ('' the record itself, 'map' a field of it) }, ret: its returned and pushed
    // literals are the record; -> Map(path -> true); dyn: the r[k] it could not read
    function sets(src, vars, ret, rhsOf) {
      const m = mask(src), got = new Set(), dyn = [];
      const at = (p, f) => (p ? p + '.' + f : f);
      if (rhsOf) {   // (a literal written to one field: r.play = cond ? { ... } : null)
        const re = new RegExp(`(?<![\\w$.])${rhsOf.replace('.', '\\.')}\\s*=(?![=>])`, 'g'), x = re.exec(m);
        if (x) { const b = m.indexOf('{', x.index); for (const f of keys(m, b)) got.add(f); }
        return { got, dyn };
      }
      for (const [v, p] of Object.entries(vars)) {
        for (const x of m.matchAll(new RegExp(`(?<![\\w$.])${v}\\.([A-Za-z_$][\\w$]*)\\s*=(?![=>])`, 'g'))) got.add(at(p, x[1]));
        for (const x of m.matchAll(new RegExp(`(?<![\\w$.])${v}\\[\\s*([A-Za-z_$][\\w$]*)\\s*\\]\\s*=(?![=>])`, 'g'))) {
          const L = listOf(src, m, x.index, x[1]);
          if (L) for (const f of L) got.add(p ? p + '.*' : f); else dyn.push(`${v}[${x[1]}]`);
        }
        for (const x of m.matchAll(new RegExp(`(?:const|let)\\s+${v}\\s*=\\s*\\{`, 'g'))) for (const f of keys(m, x.index + x[0].length - 1)) got.add(at(p, f));
        for (const x of m.matchAll(new RegExp(`Object\\.assign\\(\\s*${v}\\s*,\\s*\\{`, 'g'))) for (const f of keys(m, x.index + x[0].length - 1)) got.add(at(p, f));
      }
      if (ret) for (const x of m.matchAll(/(?:return\s*|(?<![\w$.])[A-Za-z_$][\w$]*\(|\.push\(|Object\.assign\(\s*r\s*,\s*)\{/g)) for (const f of keys(m, x.index + x[0].length - 1)) got.add(f);
      return { got, dyn };
    }
    return { mask, close, keys, fnText, sets };
  })();
  {
    const normSrc = SCAN.fnText('norm'), nm = SCAN.mask(normSrc);
    // (each kind's code: its branch of norm, or the function norm hands it to)
    const HANDED = { q: 'normSeq', n: 'normNet', v: 'normScreen', d: 'normPainting', k: 'normLink', w: 'normDnet' };
    const codeOf = k => {
      if (HANDED[k]) return { src: SCAN.fnText(HANDED[k]), from: HANDED[k] };
      const x = new RegExp(`if \\(kind === '${k}'\\) \\{`).exec(normSrc);   // (found in the code itself: the mask blanks the letter)
      if (!x) throw new Error(`e2: norm has no branch for ${k}`);
      const b = x.index + x[0].length - 1;
      return { src: normSrc.slice(b, SCAN.close(nm, b) + 1), from: `norm's branch` };
    };
    // the helpers followed: those that set a record's own fields (each kind's code calls them on r), and the helper norms of
    // the records inside (SUBS), each with the variables it builds the record in
    const TOP = { lockOf: 'locked', showsOf: 'shows', grabOf: 'grab', gaitKeep: 'idle strideK' };
    const SUB = {
      behaviour: { fn: 'normBehaviour', vars: { r: '' } }, motion: { fn: 'normMotion', vars: { m: '' } }, path: { fn: 'normPath', ret: true },
      trk: { fn: 'normTrk', ret: true }, puppet: { fn: 'normPuppet', vars: { r: '', m: 'map', c: 'cal' } }, press: { fn: 'normPressRec', vars: { r: '' } },
      pressEntry: { fn: 'normPressList', vars: { r: '' } }, stream: { fn: 'normStreamOne', vars: { r: '' } }, trail: { fn: 'normTrail', vars: { r: '' } },
      send: { fn: 'normSend', vars: { r: '' } }, tex: { fn: 'normTex', ret: true }, plays: { fn: 'normPlays', vars: { r: '' } },
      pf: { fn: 'normPf', vars: { r: '' } }, play: { fn: 'normScreen', rhsOf: 'r.play' }, stroke: { fn: 'normStroke', vars: { r: '' } },
      ev: { fn: 'normSeqEv', vars: { r: '' } }, netOn: { fn: 'normNetOn', vars: { r: '' } },
    };
    // (the helpers the reader does not follow, and what each reaches: the shared viewer's, tools/engine/, not the studio's)
    const UNFOLLOWED = { 'NETVS.norm': 'a data network\'s look and lists (the shared viewer\'s norm)', 'NETVS.pose': 'a data network\'s card (the shared viewer\'s pose)' };
    const handKept = [], said = [];
    const judge = (what, described, got, dyn, calls, mapOk) => {
      const D = described.split(' ');
      const extra = [...got].filter(f => !D.includes(f) && !(mapOk && mapOk(f)));
      ok(!extra.length, `e2. ${what}: every field its code sets is described in records.js`, extra.join(', '));
      ok(!dyn.length, `e2. ${what}: every field it sets by name can be read`, dyn.join(', '));
      const un = Object.keys(UNFOLLOWED).filter(h => calls.includes(h));
      const missing = D.filter(f => !got.has(f));
      if (missing.length) {
        ok(un.length > 0, `e2. ${what}: every field described is one its code sets (or one a helper the reader does not follow sets)`, missing.join(', '));
        if (un.length) handKept.push(`${what}: ${missing.join(' ')} (through ${un.join(' and ')}, not followed)`);
      }
      said.push(`${what} ${got.size}`);
    };
    const callsIn = src => [...SCAN.mask(src).matchAll(/(?<![\w$])([A-Za-z_$][\w$]*(?:\.[A-Za-z_$][\w$]*)?)\s*\(/g)].map(x => x[1]);
    for (const e of RECS.KINDS) {
      const C = codeOf(e.k), calls = callsIn(C.src), got = SCAN.sets(C.src, { r: '', o: '' }, false).got;
      const dyn = SCAN.sets(C.src, { r: '' }, false).dyn;
      for (const [h, fs] of Object.entries(TOP)) if (calls.includes(h)) { const H = SCAN.sets(SCAN.fnText(h), { r: '' }, false); for (const f of H.got) got.add(f); ok(fs.split(' ').every(f => H.got.has(f)), `e2. ${h} sets ${fs}`, [...H.got].join(', ')); }
      // (a data network's mid callback o => { o.sync = ... } is the record too: { r, o })
      judge(`${e.k} (${C.from})`, e.fields, got, dyn, calls);
    }
    for (const [S, F] of Object.entries(SUB)) {
      const src = SCAN.fnText(F.fn), R = SCAN.sets(src, F.vars || {}, F.ret, F.rhsOf);
      judge(`the ${S} record (${F.fn})`, RECS.SUBS[S].fields, R.got, R.dyn, callsIn(src), f => /^(map|cal)\.\*$/.test(f));
    }
    for (const S of Object.keys(RECS.SUBS)) if (!SUB[S]) {
      // (a record inside no studio helper builds: a data network's card, NETVS.pose)
      ok(S === 'card', `e2. the ${S} record: a helper norm the reader follows, or named as not followed`);
      handKept.push(`the ${S} record: ${RECS.SUBS[S].fields} (through NETVS.pose, not followed)`);
    }
    console.log(`e2. the fields norm's code sets, read without running it (norm's branches and ${Object.keys(HANDED).length} functions it hands kinds to, ${Object.keys(TOP).length} helpers on the record, ${Object.keys(SUB).length} helper norms of the records inside): ${said.join(', ')}; the helpers not followed: ${Object.keys(UNFOLLOWED).join(', ')}`);
    console.log(`e2. described by hand, reached only through a helper not followed: ${handKept.join('; ')}`);
  }

  // ---- f. step 1b's tables against the literals they replaced (as they stood on studio-records, before step 1b: e6_items.js
  // 209-258, e6c_groups.js 247, e6e_motion.js 31, e6f_path.js 70, e6h_ghost.js 134, e6j_voice.js 158, e6n_plays.js 32-33,
  // e6s_seq.js 14, e6t_press.js 15, e6u_send.js 20 and 297, e6v_stream.js 12, e6x_trails.js 15, e6zn_net.js 19, e6zq_prefab.js
  // 144, prefab.js 51-80, 230, 332 and content), the same values in the same order and the same form
  const OLD1B = {
    KIND_NAME: { o: 'object', c: 'trigger cube', s: 'sound', x: 'cut-out', g: 'group', p: 'shape', e: 'empty', v: 'screen', d: 'painting', q: 'sequence', n: 'network', k: 'link card', w: 'data network' },
    KIND_PLURAL: { o: 'objects', c: 'trigger cubes', s: 'sounds', x: 'cut-outs', g: 'groups', p: 'shapes', e: 'empties', v: 'screens', d: 'paintings', q: 'sequences', n: 'networks', k: 'link cards', w: 'data networks' },
    GRAB_KINDS: ['o', 'p'], KEY_KINDS: ['o', 'p', 'e'], GROUP_KINDS: ['o', 's', 'c', 'p', 'e', 'v', 'd', 'k', 'w'], CIRC_KINDS: ['o', 's', 'c', 'p', 'e', 'v', 'd', 'k', 'w'],
    FOLLOW_KINDS: ['o', 'p', 'e'], SHOWS_KINDS: ['o', 's', 'p', 'e', 'v', 'd', 'k', 'w'], MOTION_ITEMS: ['o', 'p', 'e'], PATH_ITEMS: ['o', 'p', 'e', 's'],
    GH_KINDS: 'opes', VOICE_KINDS: ['o', 'p', 'e'],
    PLAY_KINDS: { clip: ['o'], sound: ['s'], path: ['o', 'p', 'e', 's'], motion: ['o', 'p', 'e'], seq: ['q'] }, PLAY_ITEMS: ['o', 's', 'p', 'e', 'q'],
    SEQ_SHOW: ['o', 's', 'p', 'e', 'v', 'd', 'x', 'c', 'k', 'w'], PRESS_KINDS: ['o', 'p'], SW_KINDS: ['o', 'p', 'e', 's', 'c'], OUT_KINDS: ['o', 'p', 'e', 's', 'c', 'q'],
    STREAM_KINDS: ['o', 'p', 'e', 's', 'c'], TRAIL_KINDS: ['o', 'p', 'e', 's'], NET_NODE_KINDS: ['o', 'p', 'e'], NET_BOARD_KINDS: ['o', 'p', 'v'], PF_SOLID: ['o', 'p', 'v', 'd', 'k', 'w'],
  };
  // (groupDupWhy's need, for a group whose prefab placed n sequences)
  const OLD_NEED = n => ({ o: 0, c: 0, s: 0, x: 0, g: 1, p: 0, e: 0, v: 0, d: 0, k: 0, w: 0, q: n });
  const OLD_PREF = {
    KINDS: ['o', 'c', 's', 'x', 'g', 'p', 'e', 'v', 'd', 'q', 'n', 'k', 'w'], PLACED: ['o', 'c', 's', 'p', 'e', 'v', 'd', 'k', 'w'], TURNED: ['o', 'p', 'e', 'v', 'd', 'k', 'w'],
    REFS: { g: ['items[]', 'pf.ids[]'], c: ['show[]', 'hide[]', 'key', 'tex[].on', 'plays[].on'], x: ['on'], s: ['on', 'sync'], o: ['behaviour.target', 'press.do[].on', 'press.hover[].on'],
      p: ['behaviour.target', 'press.do[].on', 'press.hover[].on'], e: ['behaviour.target'], q: ['ev[].on'], n: ['nodes[]', 'start', 'board', 'arch', 'bench', 'on[].on'], v: [], d: [], k: [], w: [] },
    FILES: { o: ['file', 'path.src'], s: ['file', 'path.src'], p: ['path.src'], e: ['path.src'], c: ['tex[].file'], q: ['ev[].file'], v: ['list[]'], d: ['src'], k: ['pic'], x: [], g: [], n: [], w: [] },
    FOLDERS: { w: ['src'], o: [], c: [], s: [], x: [], g: [], p: [], e: [], v: [], d: [], q: [], n: [], k: [] },
    LISTS: { o: 'objects', c: 'cubes', s: 'sounds', x: 'cuts', g: 'groups', p: 'shapes', e: 'empties', v: 'screens', d: 'paintings', q: 'sequences', n: 'networks', k: 'links', w: 'datanets' },
    MEMBERS: ['o', 's', 'c', 'p', 'e', 'v', 'd', 'k', 'w'],
  };
  const oldContent = (kind, rec) => { const r = JSON.parse(J(rec || {})); for (const f of ['name', 'locked', 'trk', 'puppet']) delete r[f]; if (kind === 'v') delete r.play; if (kind === 'w') delete r.card; if (kind === 'g') delete r.pf; return r; };
  const oldClean = m => { const r = JSON.parse(J(m.rec)); delete r.locked; delete r.trk; delete r.puppet; delete r.pf; if (m.kind === 'v') delete r.play; if (m.kind === 'w') delete r.card; return r; };
  // (the Scene pane's and the Items pane's orders, e7_explore.js, kept as they are: fixtures the registry of kinds, step 3,
  // must keep)
  const PANES = [
    "for (const k of ['o', 'c', 's', 'x', 'p', 'e', 'v', 'd', 'q', 'n', 'k', 'w']) if (full(k)) B.push({ p: `The scene has ${LIMITS[k]} ${KIND_PLURAL[k]}: the most it can hold.`, c: 'amber' });",
    "B.push({ h: 'Items', sub: `${countOf('o')} objects · ${countOf('c')} cubes · ${countOf('s')} sounds` + (countOf('x') ? ` · ${countOf('x')} cut-outs` : '') + (countOf('p') ? ` · ${countOf('p')} shapes` : '') + (countOf('v') ? ` · ${countOf('v')} screens` : '') + (countOf('k') ? ` · ${countOf('k')} link cards` : '') + (countOf('w') ? ` · ${countOf('w')} data networks` : '') + (countOf('e') ? ` · ${countOf('e')} empties` : '') + (countOf('g') ? ` · ${countOf('g')} groups` : '')",
    "for (const [k, title] of [['o', 'Objects'], ['v', 'Screens'], ['k', 'Link cards'], ['w', 'Data networks'], ['d', 'Paintings'], ['q', 'Sequences'], ['n', 'Networks'], ['p', 'Shapes'], ['e', 'Empties'], ['c', 'Trigger cubes'], ['s', 'Sounds'], ['x', 'Cut-outs cutting nothing']]) {",
  ];
  const form = v => (typeof v === 'string' ? 'a string' : Array.isArray(v) ? 'a list' : v && typeof v === 'object' ? 'an object' : typeof v);
  const same = (a, b) => J(a) === J(b) && form(a) === form(b) && J(keysOf(a)) === J(keysOf(b));
  {
    const names = Object.keys(OLD1B), B = take(NOW, [...names, 'PREF', 'RECS'], { THREE, CONV: { IM } });
    for (const n of names) {
      ok(same(B[n], OLD1B[n]), `f. ${n} is the literal it replaced: the same values in the same order, ${form(OLD1B[n])}`, `${J(B[n])} (${form(B[n])})`);
      if (n === 'PLAY_KINDS') for (const w in OLD1B[n]) ok(Array.isArray(B[n][w]) && J(B[n][w]) === J(OLD1B[n][w]), `f. PLAY_KINDS.${w} is the old list`);
    }
    ok(B.CIRC_KINDS === B.GROUP_KINDS, 'f. CIRC_KINDS is GROUP_KINDS itself, as it was');
    // (the small lists the sequence, press and network checks wrote by hand: e6s_seq.js 26, e6t_press.js 68, e6zn_net.js 75
    // on studio-records; each function against the old one for every entry it takes)
    {
      const O = OLD1B, oldSeq = w => (w === 'show' || w === 'hide' ? O.SEQ_SHOW : w === 'tex' ? ['o'] : w === 'seq' ? ['q'] : w === 'press' ? O.PRESS_KINDS : w === 'send' ? ['c'].concat(O.PRESS_KINDS) : O.PLAY_KINDS[w]);
      const oldPr = w => (w === 'show' || w === 'hide' ? O.SEQ_SHOW : w === 'seq' ? ['q'] : O.PLAY_KINDS[w]);
      const oldNet = k => (k === 'nodes' ? O.NET_NODE_KINDS : k === 'start' ? O.PRESS_KINDS : k === 'board' ? O.NET_BOARD_KINDS : ['c']);
      const S = take(NOW, ['seqKinds', 'prKinds', 'netKinds', 'SEQ_WHAT', 'PRESS_WHAT'], { THREE, CONV: { IM } });
      for (const w of S.SEQ_WHAT) ok(same(S.seqKinds(w), oldSeq(w)), `f. seqKinds('${w}') is the old list`, J(S.seqKinds(w)));
      for (const w of S.PRESS_WHAT) ok(same(S.prKinds(w), oldPr(w)), `f. prKinds('${w}') is the old list`, J(S.prKinds(w)));
      for (const k of ['nodes', 'start', 'board', 'arch', 'bench']) ok(same(S.netKinds(k), oldNet(k)), `f. netKinds('${k}') is the old list`, J(S.netKinds(k)));
      ok(RECS.CAN.seqSend === 'c' + RECS.CAN.press, 'f. CAN.seqSend is a cube, then what is pressed (CAN.press), as the old list was', RECS.CAN.seqSend);
    }
    // (the need table: groupDupWhy's own line, taken out of the build and run with a group of prefab sequences counted)
    const P = B.PREF, NP = new Function('RECS', fs.readFileSync(path.join(HERE, 'engine', 'prefab.js'), 'utf8') + '\nreturn makePREF;')(RECS)(RECS);
    for (const [n, v] of Object.entries(OLD_PREF)) {
      for (const [who, X] of [['the built studio\'s PREF', P], ['makePREF(RECS) in Node', NP]]) {
        if (['REFS', 'FILES', 'FOLDERS'].includes(n)) {
          // (the same list for every kind, in its order; the keys now in layout order, the old literals' own hand order
          // being read by nothing: each is read by a kind's letter, checked below)
          ok(J(RECS.KINDS.map(e => e.k)) === J(keysOf(X[n])) && RECS.KINDS.every(e => J(X[n][e.k]) === J(v[e.k]) && Array.isArray(X[n][e.k])), `f. ${who}: ${n} is the literal it replaced, kind by kind, each list in its order (the kinds now in layout order)`, J(X[n]));
        } else ok(same(X[n], v), `f. ${who}: ${n} is the literal it replaced`, J(X[n]));
      }
    }
    // (nothing reads REFS, FILES or FOLDERS but by a kind's letter: prefab.js's own lines, and PREF's anywhere in the studio)
    {
      const pf = SCAN.mask(fs.readFileSync(path.join(HERE, 'engine', 'prefab.js'), 'utf8'));
      const end = pf.lastIndexOf('  return { KINDS, PLACED, TURNED, REFS, FILES, FOLDERS');   // (makePREF's own return: the tables given out)
      const odd = [...pf.matchAll(/(?<![\w$.])(REFS|FILES|FOLDERS)\b(?!\s*\[)(?!\.n\b)(?!\s*=[^=])/g)].filter(x => x.index < end).map(x => pf.slice(Math.max(0, x.index - 30), x.index + 30).replace(/\s+/g, ' '));
      ok(!odd.length, 'f. prefab.js reads REFS, FILES and FOLDERS only by a kind\'s letter (REFS.n too)', odd.join(' | '));
      const nm = SCAN.mask(NOW);
      const odd2 = [...nm.matchAll(/PREF\.(REFS|FILES|FOLDERS)\b(?!\s*\[)/g)].map(x => nm.slice(x.index, x.index + 40));
      ok(!odd2.length, 'f. the studio reads PREF.REFS, FILES and FOLDERS only by a kind\'s letter', odd2.join(' | '));
    }
    for (const x of [...ALL, { id: 'odd001', kind: 'v', rec: { name: 'S', play: { i: 1 }, locked: true, trk: TRK, w: 2 } }, { id: 'odd002', kind: 'o', rec: { name: 'A', puppet: {}, s: 1, pf: {} } }]) {
      ok(same(P.content(x.kind, x.rec), oldContent(x.kind, x.rec)) && same(NP.content(x.kind, x.rec), oldContent(x.kind, x.rec)), `f. content is the old function's (${x.kind} ${x.id})`, J(P.content(x.kind, x.rec)));
      ok(same(JSON.parse(J(RECS.scrub(x.kind, x.rec, 'prefab'))), oldClean(x)) || (x.id === 'odd002'), `f. scrub 'prefab' is pfCapture's old clean (${x.kind} ${x.id})`, J(RECS.scrub(x.kind, x.rec, 'prefab')));
    }
    // (the one difference, said: the old clean dropped a pf from any record, the description only a group's; norm keeps a pf
    // on a group alone, so no record the studio holds differs)
    ok(J(RECS.scrub('o', { name: 'A', pf: {} }, 'prefab')) === J({ name: 'A', pf: {} }), 'f. scrub \'prefab\' leaves a pf on another kind than a group (the old clean dropped it; norm keeps none there)');
    // (a kind not described, which norm never lets through: the four every kind's fields left out, as the old functions did)
    { const u = { name: 'U', locked: true, trk: TRK, puppet: {}, s: 2 };
      ok(J(RECS.scrub('z', u, 'content')) === J(oldContent('z', u)) && J(P.content('z', u)) === J(oldContent('z', u)), 'f. content of a kind not described leaves out name, locked, trk and puppet, as before', J(RECS.scrub('z', u, 'content')));
      ok(J(RECS.scrub('z', u, 'prefab')) === J(oldClean({ kind: 'z', rec: u })), 'f. scrub \'prefab\' of a kind not described leaves out locked, trk and puppet, as the old clean did', J(RECS.scrub('z', u, 'prefab'))); }
    for (const n of [0, 1, 3]) ok(J(Object.assign(RECS.zeroOf('copied'), { g: 1, q: n })) === J(OLD_NEED(n)), `f. groupDupWhy's need table is the literal it replaced (${n} prefab sequences)`);
    ok(J(RECS.kindsWith('copied')) === J(RECS.KINDS.map(e => e.k).filter(k => RECS.kindsWith('member').includes(k) || k === 'x' || k === 'g')), 'f. CAN.copied is the members\' kinds, their cut-outs and the group, in layout order');
    ok(J(RECS.kindsWith('member')) === J(OLD1B.GROUP_KINDS) && J(B.RECS.CAN) === J(RECS.CAN) && J(B.RECS.SUBS) === J(RECS.SUBS) && J(B.RECS.KINDS) === J(RECS.KINDS), 'f. RECS in stories/studio.js is records.js\'s (KINDS, SUBS, CAN)');
    for (const t of PANES) ok(NOW.includes(t), 'f. a pane\'s order kept as it was (e7_explore.js)', t.slice(0, 120));
    // (made once: every use of RECS in the built studio is a top-level statement's (a constant made as the studio loads), or
    // inside a function that runs on a load, a save, a step of the room, Undo, a copy or a prefab, never on a frame)
    {
      const body = NOW.slice(NOW.indexOf('\n') + 1), stmts = statements(body);
      const inFn = new Map();
      for (const t of stmts) {
        const m = SCAN.mask(t), d = declared(t)[0] || '?';
        for (const x of m.matchAll(/(?<![\w$.])RECS\.([A-Za-z]+)/g)) {
          const lead = m.slice(0, x.index), fn = /^(?:async\s+)?function\b/.test(t) || /=>/.test(lead) || /function\s*\(/.test(lead) || /^const [\w$]+ = \(/.test(t);
          if (fn) (inFn.get(d) || inFn.set(d, new Set()).get(d)).add(x[1]);
        }
      }
      const ALLOWED = ['readLayout', 'layoutOut', 'collabApply', 'roomState', 'undoList', 'groupDupWhy', 'pfCapture', 'makePREF'];
      const at = [...inFn.keys()].filter(d => !ALLOWED.includes(d));
      ok(!at.length, `f. RECS is read inside no function but ${ALLOWED.join(', ')} (each made once as the studio loads, nothing a frame)`, at.map(d => d + ': ' + [...inFn.get(d)].join(' ')).join('; '));
      console.log(`f. the tables in a function: ${[...inFn].map(([d, s]) => `${d} (${[...s].join(', ')})`).join('; ')}; every other use a constant made as the studio loads`);
    }
    console.log(`f. step 1b's tables against their literals: ${names.length} of the studio's, ${Object.keys(OLD_PREF).length} of prefab.js's and content, the need table, ${PANES.length} pane orders kept`);
  }

  // ---- g. step 1b's byte proof, the build before step 1b against the build now: the commit this step started from (the
  // parent of the commit that first gave records.js its kindsWith, found by git; before that commit exists, HEAD), printed
  // and checked as an ancestor. What the tables steer, taken out of both builds and run on the same records: a prefab's
  // capture and file (pfCapture, pfFile) of the all-kinds scene as one group, of each item alone and of the committed prefab
  // (tools/studio/test/scenes/test/prefabs/door.json, read by readLayout); prefab.js's functions (remap, refsOut, files,
  // refile, toFrame, fromFrame, posed, unposed, follow, handEdits, content, refileLayout, text) on the same records; the
  // groups' need check (groupDupWhy) with every kind at its limit, alone and in pairs; every table of step 1b and the names
  // and plurals the panes print. The stubs: members (a group's items, in order), pfOwnSeqs (none, or the sequences given),
  // countOf (the counts given), atPlaced (runs what it is given), groupPivot and groupBox (the mean and the box of the places),
  // soundPoint (a sound's own place), pfEye (a fixed eye), paintCopyWhy and pathCopyWhy (nothing), and STU (the scene, its
  // items, no files)
  const added1b = git('log', '-S', 'kindsWith', '--format=%H', '--', 'tools/studio/engine/records.js').stdout.trim().split('\n').filter(Boolean).pop();
  const BASE_B = added1b ? added1b + '^' : 'HEAD';
  {
    const base = git('show', `${BASE_B}:stories/studio.js`), anc = git('merge-base', '--is-ancestor', BASE_B, 'HEAD').status === 0;
    ok(base.status === 0 && anc, `g. the build before step 1b, ${BASE_B}, is in this checkout and an ancestor of HEAD`);
    const TABLES = [...Object.keys(OLD1B), 'LIMITS', 'LAYOUT_LISTS'];
    const FN = ['pfCapture', 'pfFile', 'groupDupWhy', 'readLayout', 'PREF', ...TABLES];
    const build = src => {
      const G = {
        THREE, CONV: { IM }, Date: FixedDate,
        HOST: { collab: { joined: true, name: 'Tester', live: () => null }, link: { why: () => '' } },
        STU: { items: new Map(), files: [], fileMap: new Map(), scene: 'Test' },
        members: g => (g && g.kind === 'g' ? g.rec.items.map(id => G.STU.items.get(id)).filter(Boolean) : []),
        pfOwnSeqs: g => (G.seqs || []), countOf: k => (G.counts && G.counts[k]) || 0,
        atPlaced: (l, fn) => fn(),
        groupPivot: (ms, P) => { const pts = ms.map(m => m.rec.p).filter(Array.isArray); P.set(pts.reduce((a, p) => a + p[0], 0) / (pts.length || 1), 0, pts.reduce((a, p) => a + p[2], 0) / (pts.length || 1)); return P; },
        groupBox: (ms, B) => { B.makeEmpty(); for (const m of ms) if (Array.isArray(m.rec.p)) B.expandByPoint(new THREE.Vector3(...m.rec.p)); return B; },
        soundPoint: (S, v) => v.fromArray(S.rec.p), pfEye: v => v.set(3, 1.6, 4),
        paintCopyWhy: () => '', pathCopyWhy: () => '',
      };
      const S = take(src, FN, G);
      S.G = G;
      return S;
    };
    const A = base.status === 0 && anc ? build(base.stdout) : null, Bn = build(NOW);
    if (A) {
      for (const n of TABLES) ok(J(A[n]) === J(Bn[n]) && form(A[n]) === form(Bn[n]), `g. ${n} is the build before's`, J(Bn[n]));
      // (a prefab's capture and file)
      const place = (B, recs) => { B.G.STU.items = new Map(recs.map(x => [x.id, { id: x.id, kind: x.kind, rec: JSON.parse(J(x.rec)) }])); };
      const capture = (B, recs, id) => { place(B, recs); const C = B.pfCapture(B.G.STU.items.get(id)); return J(C) + '\n' + (C.recs ? B.pfFile(C, 'Prefab', '2026-12-19T12:00:00.000Z') : ''); };
      const group = { id: 'grpz01', kind: 'g', rec: { name: 'Everything', items: ALL.filter(x => OLD1B.GROUP_KINDS.includes(x.kind)).map(x => x.id) } };
      const scenes = [['the all-kinds scene as one group', [...ALL.filter(x => x.kind !== 'g'), group], 'grpz01'], ...ALL.map(x => [`${x.kind} ${x.id} alone`, ALL, x.id])];
      {
        const door = JSON.parse(fs.readFileSync(path.join(HERE, 'test', 'scenes', 'test', 'prefabs', 'door.json'), 'utf8'));
        const L = Bn.readLayout(JSON.parse(J(door)));
        ok(J(A.readLayout(JSON.parse(J(door)))) === J(L), 'g. readLayout reads the committed prefab as the build before did');
        scenes.push(['the committed prefab door.json', L.items, 'dgr001']);
      }
      let bytes = 0;
      for (const [what, recs, id] of scenes) {
        const a = capture(A, recs, id), b = capture(Bn, recs, id);
        ok(a === b, `g. pfCapture and pfFile give the build before's text: ${what}`, `${b.length} bytes against ${a.length}`);
        bytes += b.length;
        // (and the file read back by readLayout: the same records)
        const f = b.slice(b.indexOf('\n') + 1);
        if (f) ok(J(A.readLayout(JSON.parse(f))) === J(Bn.readLayout(JSON.parse(f))), `g. the prefab's file read back as the build before reads it: ${what}`);
      }
      // (prefab.js's functions on the same records, both builds')
      const recs = ALL.map(x => ({ id: x.id, kind: x.kind, rec: x.rec })), ids = new Set(recs.filter((x, i) => i % 2).map(x => x.id));
      const map = id => (ids.has(id) ? id.slice(0, 4) + 'zz' : undefined), fmap = f => 'moved/' + f;
      const runs = P => {
        const o = {};
        o.remap = P.remap(recs, map); o.remapKey = P.remap(recs, map, { key: false });
        o.refsOut = P.refsOut(recs, ids, { where: 'the set' }); o.files = P.files(recs); o.refile = P.refile(recs, fmap);
        const piv = P.pivotOf(recs.filter(x => P.PLACED.includes(x.kind) && Array.isArray(x.rec.p)).map(x => x.rec.p));
        o.toFrame = P.toFrame(recs, piv); o.fromFrame = [0, 1, 2, 3].map(k => P.fromFrame(o.toFrame, [1, 0, -2], k));
        o.posed = P.posed(recs, { at: [1, 0, 2], yaw: 0.7, s: 1.5 }); o.unposed = P.unposed(o.posed, { at: [1, 0, 2], yaw: 0.7, s: 1.5 });
        o.content = recs.map(x => P.content(x.kind, x.rec));
        const lay = { studio: 1, scene: 'x' }; for (const [k, ln] of Object.entries(P.LISTS)) { const L = recs.filter(x => x.kind === k).map(x => Object.assign({ id: x.id }, x.rec)); if (L.length) lay[ln] = L; }
        lay.files = o.files; o.refileLayout = P.refileLayout(lay, fmap); o.text = P.text(lay);
        const link = { scene: 'x', path: 'prefabs/a.json', saved: '2026-12-19T12:00:00.000Z', at: [0, 0, 0], yaw: 0, s: 1, pids: recs.slice(0, 6).map(x => x.id), ids: recs.slice(0, 6).map(x => x.id.slice(0, 3) + 'ccc') };
        o.follow = P.follow(recs, link, 'grpq01', id => (link.ids.includes(id) ? recs[link.ids.indexOf(id)] : null), () => false);
        o.handEdits = [...P.handEdits(recs.map(x => ({ id: x.id, kind: x.kind, before: x.rec, now: Object.assign({}, x.rec, { name: 'Renamed' }) })), new Map([['grpq01', link]]))];
        return o;
      };
      const ra = runs(A.PREF), rb = runs(Bn.PREF);
      for (const k of Object.keys(rb)) ok(J(ra[k]) === J(rb[k]), `g. prefab.js's ${k} gives the build before's`, J(rb[k]).slice(0, 200));
      // (the groups' need check: each kind at its limit, alone and in pairs, with and without a prefab's sequences)
      let n = 0;
      const kinds = RECS.KINDS.map(e => e.k), gq = { id: 'grpq02', kind: 'g', rec: { name: 'G', items: ALL.filter(x => OLD1B.GROUP_KINDS.includes(x.kind)).map(x => x.id) } };
      for (const B of [A, Bn]) place(B, [...ALL, gq]);
      for (const k1 of kinds) for (const k2 of kinds) for (const seqs of [[], [{ id: 'seqz01', kind: 'q' }]]) {
        const counts = Object.fromEntries(kinds.map(k => [k, k === k1 || k === k2 ? RECS.LIMITS[k] : 0]));
        const say = B => { B.G.counts = counts; B.G.seqs = seqs; return B.groupDupWhy(B.G.STU.items.get('grpq02')); };
        ok(say(A) === say(Bn), `g. groupDupWhy says what the build before said (${k1} and ${k2} full, ${seqs.length} prefab sequences)`, say(Bn));
        n++;
      }
      console.log(`g. the build before step 1b: stories/studio.js at ${BASE_B} (${git('rev-parse', '--short', BASE_B).stdout.trim()}); ${TABLES.length} tables the same; pfCapture and pfFile on ${scenes.length} captures (${bytes} bytes the same, each read back the same); ${Object.keys(rb).length} of prefab.js's functions the same; groupDupWhy the same in ${n} cases`);
    }
  }

  console.log(fails ? `${fails} of ${checks} checks failed` : `all ${checks} checks passed`);
  process.exitCode = fails ? 1 : 0;
}

if (process.argv.includes('--doc')) doc(); else main();
