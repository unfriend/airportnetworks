// node tools/studio/test-kinds.mjs [--no-build] [<commit>]
// The studio's registry of kinds (tools/studio/engine/kinds.js: KIND, kindOn; the modularity and code review, plan row MR,
// row 12, steps 3a and 3b: docs/agents/studio.md, "The registry of kinds") in Node, in a few seconds, without a browser:
// a. every kind in records.js has an entry, all of one shape, and every one of the thirteen has the hooks its chains asked
//    for and no other (EXPECT below, from the chains as they stood before): each function the old chain called by name the
//    same function (by name, from the stand-ins below), each of its own a function, and each value (a width, a fade, how
//    a second hand sizes it, whether it is pointed at by its unseen box or has no place) the one the old chain read;
// b. kindOn is called only at a file's top level (so no hook and no entry is made in a function: none per frame, per
//    pointer move or per grip step), only in the file that is each kind's own (OWN), once a kind; it.K is set in one
//    place, makeItem, and nowhere written; every read of it.K names a hook;
// c. the functions on a frame, hover or grip path that read it.K (FRAME, named by hand: the frame's loop over the items
//    and what it calls, the cubes' step and the editing ticks, the tags' and lines' places, the pointer's picks, the
//    grip's carry and steps, the page's arrows' drag) read a field of it.K, and make nothing of the registry (no kindOn,
//    no KIND, no kindEntry in them);
// d. the build before step 3a (makeItem, itemSub) and before step 3b (itemCard, itemBlocks) against the build now, with the
//    same stand-ins, over the 23 items of the all-kinds scene (tools/studio/test/all-kinds.mjs): each item carries it.K,
//    its own letter's entry, and is otherwise made the same (the same fields, looks and calls to the scene's groups); its
//    line in a list the same; its card (tile, words, state) the same, without picks and with a cube picking and selected;
//    its card's blocks the same, editing and not (each run's text, or the same error);
// e. the tests of a kind's letter (=== or !== and one of the thirteen letters) left in the engine's files: never more than
//    the list below, file by file (a shrink-only list; the groups left are named in docs/agents/studio.md);
// f. no kind pointed at by its unseen box but a link card and a data network reaches visitPick's look.hit branch: its gate
//    (the grab and press lists, goggles, link cards, data networks) lets none of them through.
// --no-build: no build's --check first (tools/checks.mjs runs it as its check studio, before this one). <commit>: the build
// before step 3b, by default the parent of the commit that gave the kinds' entries make for every kind (found by git);
// the build before step 3a is the parent of the commit that added kinds.js.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { loadThree, threeRev } from '../lib/three.mjs';
import { take, statements } from './top.mjs';
import { RAW } from './test/all-kinds.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '..', '..');
const git = (...a) => spawnSync('git', a, { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 << 20 });
const firstWith = (grep, file) => git('log', '--format=%H', '-S', grep, '--', file).stdout.trim().split('\n').filter(Boolean).pop();
const added = git('log', '--diff-filter=A', '--format=%H', '--', 'tools/studio/engine/kinds.js').stdout.trim().split('\n').filter(Boolean).pop();
const BASE3A = added ? added + '^' : 'studio-tables';
const at3b = firstWith('noplace:', 'tools/studio/engine/kinds.js');
const BASE = process.argv.slice(2).find(a => !a.startsWith('--')) || (at3b ? at3b + '^' : 'studio-kinds-a');
const THREE = loadThree(null, threeRev(), ROOT);
let fails = 0, checks = 0;
const ok = (c, what, more) => { checks++; if (!c) { fails++; console.log('FAIL ' + what + (more !== undefined ? ': ' + String(more).slice(0, 400) : '')); } };
const J = x => JSON.stringify(x);

// ---- the fixtures: what the old chains asked of each kind (as they stood on studio-kinds-a, before step 3b, and on
// studio-tables, before step 3a), kind by kind
const HOOKS = ['make', 'drop', 'rec', 'box', 'wmax', 'hit', 'sub', 'tile', 'blocks', 'noplace', 'fade', 'both'];
// (each kind's own file: where its kindOn call is; o, c, s and e have no file of their own, their code is e6_items.js's)
const OWN = { o: 'e6_items.js', c: 'e6_items.js', s: 'e6_items.js', x: 'e6b_cuts.js', g: 'e6c_groups.js', p: 'e6d_shapes.js', e: 'e6_items.js',
  v: 'e6q_screens.js', d: 'e6r_paint.js', q: 'e6s_seq.js', n: 'e6zn_net.js', k: 'e6zp_link.js', w: 'e6zp_dnet.js' };
// (each kind's hooks: 'own' a function of its own; a name, the function the old chain called by that name; a value, the
// value the old chain read; a hook not named here is null. make: makeItem's branch; drop: removeItem's; rec: applyRec's;
// box: itemTopInto's and groupBox's (shapeBox, paintBox); wmax: the width poseOf, groupMove, carryWrite, holdRange and
// tcRead clamped to; hit: pickables' look.hit (a sound's, an empty's, a painting's too); sub: itemSub's; tile: itemCard's;
// blocks: itemBlocks's (a group, a network and a sequence: their card whole, so their own); noplace: g, q, n skipped by
// applyRec, itemsStep, triggerStep, editStep and shownFor; fade: itemsStep's d||w snap, editing o||p||v||k, x a cut-out's,
// c||e while editing, else shown; both: carryItem's o||x||p||v||d||k||w, of them x||p||v||d||k||w every side)
const EXPECT = {
  o: { make: 'own', drop: 'own', rec: 'own', sub: 'own', tile: 'objectTile', blocks: 'objectBlocks', fade: 'hide', both: 1 },
  c: { make: 'own', rec: 'own', sub: 'own', tile: 'own', blocks: 'cubeBlocks', fade: 'edit' },
  s: { make: 'own', drop: 'own', rec: 'own', hit: true, sub: 'own', tile: 'own', blocks: 'soundBlocks' },
  x: { make: 'own', rec: 'own', sub: 'own', tile: 'own', blocks: 'cutBlocks', fade: 'cut', both: 3 },
  g: { make: 'own', sub: 'own', blocks: 'own', noplace: true },
  p: { make: 'own', rec: 'own', box: 'shapeBox', sub: 'own', tile: 'own', blocks: 'shapeBlocks', fade: 'hide', both: 3 },
  e: { make: 'own', rec: 'own', hit: true, sub: 'own', tile: 'own', blocks: 'emptyBlocks', fade: 'edit' },
  v: { make: 'own', drop: 'screenDrop', rec: 'screenRec', box: 'screenBox', wmax: 20, hit: true, sub: 'own', tile: 'own', blocks: 'screenBlocks', fade: 'hide', both: 3 },
  d: { make: 'own', drop: 'paintDrop', rec: 'paintRec', box: 'paintBox', hit: true, sub: 'own', tile: 'own', blocks: 'paintingBlocks', fade: 'snap', both: 3 },
  q: { make: 'own', sub: 'own', tile: 'own', blocks: 'own', noplace: true },
  n: { make: 'own', drop: 'netDrop', sub: 'own', tile: 'own', blocks: 'own', noplace: true },
  k: { make: 'own', drop: 'linkDrop', rec: 'linkRec', box: 'linkBox', wmax: 'LK_WMAX', hit: true, sub: 'own', tile: 'own', blocks: 'linkBlocks', fade: 'hide', both: 3 },
  w: { make: 'own', drop: 'dnetDrop', rec: 'dnetRec', box: 'dnetBox', wmax: 'DN_WMAX', hit: true, sub: 'own', tile: 'own', blocks: 'dnetBlocks', fade: 'snap', both: 3 },
};
const NAMED = [...new Set(Object.values(EXPECT).flatMap(e => Object.values(e).filter(v => typeof v === 'string' && /[A-Z]/.test(v) && !/^[A-Z_]+$/.test(v))))];
// (the frame, hover and grip paths that read it.K, by hand: the frame's loop over the items (itemsStep: no place, its
// fade; poseOf for a glide), the cubes' step (triggerStep) and the editing ticks (editStep); the tags, ticks, trails and
// networks it places (itemTopInto, groupBox through it); the pointer's picks (pickables, rayPick's list; visitPick, each
// frame in a headset); the grip's carry (carryItem, both hands) and steps (carryWrite, holdRange, groupMove); the page's
// arrows' drag (tcRead). Found as: every function of the built studio that reads it.K, less those run on a change, a
// card or a test (applyRec, makeItem, removeItem, itemSub, itemCard, itemBlocks, shownFor), each checked a callee of the
// frame loop (itemsStep, triggerStep, editStep, labelsStep's itemTopInto), the ray and hover paths or the grip's step)
const FRAME = ['itemsStep', 'triggerStep', 'editStep', 'poseOf', 'itemTopInto', 'groupBox', 'groupMove', 'carryItem', 'carryWrite', 'holdRange', 'pickables', 'visitPick', 'tcRead'];
const OFF_FRAME = ['applyRec', 'makeItem', 'removeItem', 'itemSub', 'itemCard', 'itemBlocks', 'shownFor'];
// (e: the tests of a kind's letter left, at most, by file: the target step 3b set and reached; each group left and why:
// docs/agents/studio.md, "The registry of kinds")
const LEFT = {
  'e10_app.js': 6, 'e2_scene.js': 1, 'e4_files.js': 14, 'e5_models.js': 1, 'e6_items.js': 130, 'e6b_cuts.js': 17, 'e6c_groups.js': 37, 'e6d_shapes.js': 25,
  'e6e_motion.js': 8, 'e6f_path.js': 22, 'e6g_behave.js': 2, 'e6h_ghost.js': 13, 'e6i_tex.js': 14, 'e6j_voice.js': 5, 'e6l_puppet.js': 5, 'e6m_anim.js': 2,
  'e6n_plays.js': 17, 'e6o_walls.js': 2, 'e6q_screens.js': 11, 'e6r_paint.js': 12, 'e6s_seq.js': 27, 'e6t_press.js': 5, 'e6u_send.js': 20, 'e6v_stream.js': 7,
  'e6w_loops.js': 3, 'e6x_trails.js': 3, 'e6y_walks.js': 2, 'e6z_goggles.js': 2, 'e6zn_net.js': 4, 'e6zo_board.js': 14, 'e6zp_dnet.js': 6, 'e6zp_link.js': 8,
  'e6zq_prefab.js': 54, 'e7_explore.js': 77, 'e7b_upload.js': 6, 'e7d_lite.js': 2, 'e7f_viewer.js': 1, 'e7h_colour.js': 5, 'e7h_seqview.js': 2, 'e8_xr.js': 38,
  'images.js': 1, 'prefab.js': 14,
};
const LETTER = /[=!]== '[ocsxgpevdqnkw]'|'[ocsxgpevdqnkw]' [=!]==/g;

// a stand-in that answers anything (as take's own) and one that says its name, for the functions a hook names
const stand = new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => 0 : k === Symbol.iterator ? function* () {} : typeof k === 'symbol' || k === 'then' ? undefined : stand), apply: () => stand, construct: () => stand });
const named = name => Object.assign(function () { return stand; }, { tag: name });

function main() {
  if (!process.argv.includes('--no-build')) {
    const b = spawnSync(process.execPath, [path.join(HERE, 'build.mjs'), '--check'], { encoding: 'utf8' });
    if (b.status !== 0) { console.log('FAIL stories/studio.js is not what the sources build (run node tools/studio/build.mjs first): ' + (b.stdout + b.stderr).trim()); process.exit(1); }
  }
  const NOW = fs.readFileSync(path.join(ROOT, 'stories', 'studio.js'), 'utf8');
  const body = NOW.slice(NOW.indexOf('\n') + 1), ST = statements(body);
  const isOn = t => /^kindOn\(/.test(t);

  // ---- a. the entries and their hooks
  const G = { THREE };
  for (const n of NAMED) G[n] = named(n);
  const S = take(NOW, ['KIND', 'KIND_HOOKS', 'kindOn', 'RECS', 'LK_WMAX', 'DN_WMAX'], G, isOn);
  const { KIND, KIND_HOOKS } = S;
  ok(J(Object.keys(KIND_HOOKS)) === J(HOOKS), 'the hooks are the twelve kinds.js names', Object.keys(KIND_HOOKS).join(' '));
  ok(J(Object.keys(KIND)) === J(S.RECS.KINDS.map(e => e.k)), 'KIND has an entry for every kind in records.js, in its order', Object.keys(KIND).join(''));
  ok(J(Object.keys(EXPECT).sort()) === J(Object.keys(KIND).sort()), 'the fixtures name every kind');
  const shape = J(Object.keys(KIND.o));
  let filled = 0;
  for (const k in KIND) {
    const E = KIND[k], X = EXPECT[k] || {};
    ok(E.k === k && E.desc === S.RECS.K[k], `${k}: its entry names its letter and its description`);
    ok(J(Object.keys(E)) === shape, `${k}: its entry has the one shape every entry has`, Object.keys(E).join(' '));
    for (const h of HOOKS) {
      const want = X[h], has = E[h];
      if (want === undefined) { ok(has === null, `${k} (${S.RECS.K[k].name}): no hook ${h} (its chains answer as their else branch, or never ask it)`, typeof has); continue; }
      filled++;
      ok(has !== null && typeof has === KIND_HOOKS[h], `${k} (${S.RECS.K[k].name}): has the hook ${h}, a ${KIND_HOOKS[h]}`, has);
      if (want === 'own') ok(typeof has === 'function' && !has.tag, `${k}: its ${h} is a function of its own`, has && has.tag);
      else if (typeof want === 'string' && NAMED.includes(want)) ok(has && has.tag === want, `${k}: its ${h} is ${want}, as the old chain called`, has && has.tag);
      else { const v = typeof want === 'string' && /^[A-Z_]+$/.test(want) ? S[want] : want; ok(has === v, `${k}: its ${h} is ${want} (${v}), as the old chain read`, has); }
    }
  }
  for (const h of ['make', 'sub', 'blocks']) ok(Object.values(KIND).every(E => typeof E[h] === 'function'), `every kind has ${h} (makeItem, itemSub and itemBlocks call it without a test)`);
  ok(Object.values(KIND).every(E => typeof E.rec === 'function' || E.noplace), 'every kind with a place has rec (applyRec calls it without a test)');
  ok(Object.values(KIND).every(E => typeof E.tile === 'function' || E.k === 'g'), 'every kind but a group has tile (itemCard calls it without a test; a group has a heading of its own, never a card)');
  console.log(`a. ${Object.keys(KIND).length} entries of one shape, ${filled} hooks filled, each as its chains asked (${Object.entries(EXPECT).map(([k, e]) => k + ' ' + Object.keys(e).length).join(', ')})`);

  // ---- b. where the registry is filled and read
  const src = f => fs.readFileSync(path.join(HERE, 'engine', f), 'utf8');
  const files = fs.readdirSync(path.join(HERE, 'engine')).filter(f => f.endsWith('.js'));
  const calls = [];
  for (const f of files) {
    const s = src(f), top = statements(s).filter(isOn);
    const all = [...s.replace(/\/\/.*$/gm, '').matchAll(/(?<![\w$.]|function )kindOn\(/g)].length;   // (in the code, not its comments; kinds.js's declaration not a call)
    ok(top.length === all, `${f}: every kindOn call at its top level (none in a function)`, `${all} calls, ${top.length} at the top`);
    for (const t of top) { const k = (/^kindOn\('([a-z])'/.exec(t) || [])[1]; calls.push(k); ok(OWN[k] === f, `kindOn('${k}') in its kind's own file, ${OWN[k]}`, f); }
  }
  ok(J(calls.slice().sort()) === J(Object.keys(OWN).sort()), 'one kindOn call a kind', calls.join(' '));
  ok(ST.filter(isOn).length === Object.keys(OWN).length, 'the built studio\'s kindOn calls are its top-level statements', ST.filter(isOn).length);
  ok([...body.matchAll(/\bK: kindEntry\(kind\)/g)].length === 1 && /^function makeItem\(/.test(ST.find(t => t.includes('K: kindEntry(kind)')) || ''), 'it.K is set in one place, makeItem');
  const writes = [...body.matchAll(/\.K(?:\.\w+)?\s*=(?!=)/g)].map(m => body.slice(m.index - 30, m.index + 20));
  ok(!writes.length, 'nothing writes it.K or a hook through it', writes.join(' | '));
  const reads = [...body.matchAll(/\bit\.K\.(\w+)/g)].map(m => m[1]), bad = reads.filter(h => !HOOKS.includes(h));
  ok(!bad.length, 'every read of it.K names a hook', bad.join(' '));
  console.log(`b. kindOn at the top level of each kind's own file (${Object.entries(OWN).map(([k, f]) => k + ' ' + f).join(', ')}); it.K set in makeItem alone, read ${reads.length} times, written nowhere`);

  // ---- c. the frame, hover and grip paths
  const fnOf = n => ST.find(x => new RegExp(`^function ${n}\\(`).test(x));
  for (const f of FRAME) {
    const t = fnOf(f);
    ok(!!t, `${f}: a function at the studio's top level`);
    if (!t) continue;
    ok(/\bit\.K\.\w+/.test(t), `${f}: reads it.K (a moved chain is in it)`);
    ok(!/\bkindOn\(|\bKIND\b|\bkindEntry\(/.test(t), `${f}: makes nothing of the registry (no kindOn, KIND or kindEntry)`);
  }
  // (and the list is whole: every function reading it.K is on it or named as off every frame path)
  const readers = ST.filter(t => /\bit\.K\.\w+/.test(t)).map(t => (/^function (\w+)/.exec(t) || /^const (\w+)/.exec(t) || [, '?'])[1]);
  const unlisted = readers.filter(n => !FRAME.includes(n) && !OFF_FRAME.includes(n));
  ok(!unlisted.length, 'every function that reads it.K is named here, on a frame path or off it', unlisted.join(' '));
  console.log(`c. ${FRAME.length} functions on a frame, hover or grip path read it.K and make nothing of the registry: ${FRAME.join(', ')}; off them: ${OFF_FRAME.join(', ')}`);

  // ---- d. the items, made by the builds before and the build now
  const runs = { make: 0, sub: 0, tile: 0, blocks: 0, pushed: 0, stopped: 0 };
  const given = () => {
    const g = { log: [] };
    const look = from => id => ({ from, id, col: '#' + from, body: { userData: {}, n: from + '.body' }, group: { userData: {}, n: from + '.group' }, hit: { userData: {} }, fill: { userData: {} }, mesh: { userData: {} },
      corners: [{ userData: {} }], bar: { userData: {} }, deco: { n: from + '.deco' }, ring: { n: from + '.ring' }, link: { n: from + '.link' }, drop() {} });
    Object.assign(g, { screenLook: look('screenLook'), linkLook: look('linkLook'), dnetLook: look('dnetLook'), paintLook: look('paintLook'),
      LOOKS: { cube: look('cube'), cut: look('cut'), shape: look('shape'), empty: look('empty'), speaker: look('speaker'), group: look('group'), grey: () => ({ group: { userData: {}, add() {}, n: 'grey' } }), unseen: m => m, hidBox: () => ({ n: 'hidBox' }) },
      GL: { edit: { add: o => g.log.push('edit+' + ((o && o.n) || typeof o)) }, items: { add: o => g.log.push('items+' + ((o && o.n) || typeof o)) } },
      performance: { now: () => 1000 }, uwOwn: o => o, BOX1: {}, HIDDEN: {}, walkShown: named('walkShown'),
      lockTop: () => [{ p: 'lockTop' }], lockBlocks: () => [{ p: 'lockBlocks' }], keyBlocks: () => [{ p: 'keyBlocks' }],   // (the card's top and a cube's key: their own words, not the kinds')
      screenSub: r => `screenSub(${r.name})`, linkSub: r => `linkSub(${r.name})`, dnetSub: r => `dnetSub(${r.name})` });
    return g;
  };
  const strip = it => { const o = {}; for (const k in it) if (k !== 'K') o[k] = it[k] && it[k].from ? it[k].from : it[k] && it[k].n ? it[k].n : typeof it[k] === 'function' ? 'fn' : it[k]; return J(o); };
  const tryJ = f => { try { return J(f()); } catch (e) { return 'throws ' + String(e && e.message).slice(0, 120); } };
  // (a card's blocks as far as they go: the blocks pushed, then the error a stand-in met, if one did; the same in both builds)
  const blk = (F, it, ed) => { const L = []; try { F.itemBlocks(it, L, ed); return J(L); } catch (e) { return J(L) + ' then throws ' + String(e && e.message).slice(0, 120); } };
  const pane = (F, P, sel) => ({ P, GP: null, selCube: sel, stands: () => '',
    // (as the Items pane makes them, e7_explore.js: an item's place on the list picked for, and its ticks with a cube selected)
    pk: id => (P ? (P.rec.show.includes(id) ? 'show' : P.rec.hide.includes(id) ? 'hide' : '') : ''),
    ticks: id => (sel && id !== sel.id ? [['show', sel.rec.show.includes(id)], ['hide', sel.rec.hide.includes(id)]] : null) });
  const compare = (BEFORE, label, fns, body) => {
    const base = git('show', `${BEFORE}:stories/studio.js`);
    if (base.status !== 0) { console.log(`SKIP d. no build at ${BEFORE} (${(base.stderr || '').trim().slice(0, 200)})`); return; }
    const run = (code, on) => { const g = given(); const items = new Map(); return { g, items, F: take(code, fns.filter(n => on || !/^(kindEntry|KIND|kindOn)$/.test(n)), Object.assign(g, { THREE: stand, STU: { items, fileMap: new Map(), sel: '', whole: new Set(), cutF: new Set(), files: [], seen: new Set() } }), on ? isOn : undefined) }; };
    const A = run(base.stdout, /\nkindOn\(/.test(base.stdout)), B = run(NOW, true);   // (a build with the registry: its kindOn calls run, so its kinds have the hooks they had)
    body(A, B);
    console.log(`d. ${label}: the build at ${BEFORE.slice(0, 12)} and now`);
  };
  compare(BASE3A, 'makeItem over the 23 items (each with its own entry) and itemSub', ['makeItem', 'itemSub', 'kindEntry', 'KIND', 'kindOn'], (A, B) => {
    for (const [id, kind, rec] of RAW) {
      A.g.log.length = 0; B.g.log.length = 0;
      const a = A.F.makeItem(id, kind), b = B.F.makeItem(id, kind);
      ok(b.K === B.F.KIND[kind], `${id} (${kind}): it.K is its own letter's entry`);
      ok(strip(a) === strip(b), `${id} (${kind}): made as the build before made it`, strip(a) + ' / ' + strip(b));
      ok(J(A.g.log) === J(B.g.log), `${id} (${kind}): the same looks put in the same groups`, J(A.g.log) + ' / ' + J(B.g.log));
      runs.make++;
      for (const sync of [undefined, 'own']) {
        const r = Object.assign({}, rec, { sync, locked: sync === 'own' });
        a.rec = r; b.rec = r; a.shown = b.shown = !sync; a.heard = b.heard = !!sync;
        const x = tryJ(() => A.F.itemSub(a)), y = tryJ(() => B.F.itemSub(b));
        ok(x === y, `${id} (${kind}): itemSub's words the same (sync ${sync})`, x + ' / ' + y);
        runs.sub++;
      }
    }
  });
  compare(BASE, 'the item card (itemCard: its tile, words and state) and its blocks (itemBlocks, editing and not) over the 23 items', ['makeItem', 'itemCard', 'itemBlocks', 'kindEntry', 'KIND', 'kindOn'], (A, B) => {
    const made = (R, id, kind, rec) => { const it = R.F.makeItem(id, kind); it.rec = rec; it.shown = true; R.items.set(id, it); return it; };
    for (const [id, kind, rec] of RAW) { made(A, id, kind, rec); made(B, id, kind, rec); }
    const cube = R => R.items.get('cuba01');
    for (const [id, kind] of RAW) {
      const a = A.items.get(id), b = B.items.get(id);
      for (const [pick, P] of [['no picks', null], ['a cube picking and selected', 'cuba01']]) {
        if (kind !== 'g') {
          const x = tryJ(() => A.F.itemCard(a, pane(A.F, P && cube(A), P && cube(A)))), y = tryJ(() => B.F.itemCard(b, pane(B.F, P && cube(B), P && cube(B))));
          ok(x === y, `${id} (${kind}): its card the same (${pick})`, x + ' / ' + y);
          runs.tile++;
        }
      }
      for (const ed of [true, false]) {
        const x = blk(A.F, a, ed), y = blk(B.F, b, ed);
        const cutAt = y.lastIndexOf(' then throws '); runs.pushed += JSON.parse(cutAt < 0 ? y : y.slice(0, cutAt)).length; if (/ then throws /.test(y)) runs.stopped++;
        ok(x === y, `${id} (${kind}): its card's blocks the same (editing ${ed})`, x.slice(0, 200) + ' / ' + y.slice(0, 200));
        runs.blocks++;
      }
    }
  });
  console.log(`d. compared: ${runs.make} items made, ${runs.sub} lines, ${runs.tile} cards, ${runs.blocks} cards' blocks (${runs.pushed} blocks pushed; ${runs.stopped} of the runs stopped alike in both builds on a stand-in, after the blocks they pushed)`);

  // ---- f. no kind pointed at by its unseen box reaches visitPick's look.hit branch but link cards and data networks: its
  // gate lets through only what anyone may move (visitMove: CAN.grab, or a data network), what is pressed (CAN.press),
  // goggles (a shape, kind p) and link cards (linkable, kind k). it.K.hit is true for screens, sounds, empties and paintings
  // too (pickables' look.hit), so one let through there would be picked by its look's hit (before step 3a only k and w
  // were); this check makes a later change to those lists meet that first (docs/agents/studio.md)
  const gate = n => ST.find(x => new RegExp(`^const ${n} = `).test(x)) || '';
  const hitters = Object.keys(KIND).filter(k => KIND[k].hit && k !== 'k' && k !== 'w');
  for (const k of hitters) ok(!S.RECS.CAN.grab.includes(k) && !S.RECS.CAN.press.includes(k) && k !== 'p', `f. ${k} (pointed at by its unseen box) in neither CAN.grab nor CAN.press, nor goggles (visitPick's gate)`, `grab ${S.RECS.CAN.grab}, press ${S.RECS.CAN.press}`);
  ok(/it\.kind === 'w' \? /.test(gate('visitMove')) && /PRESS_KINDS\.includes\(it\.kind\)/.test(gate('pressable')) && /it\.kind === 'p'/.test(gate('isGoggles')) && /it\.kind === 'k'/.test(gate('linkable')), 'f. visitPick\'s gates name their kinds as this check reads them (visitMove w or GRAB_KINDS, pressable PRESS_KINDS, goggles p, linkable k)');
  console.log(`f. none of ${hitters.join(', ')} passes visitPick's gate (grab and press lists without them; goggles p; link cards k)`);

  // the lists step 3b put in place of hand-written chains, against those chains' own letters: turnAbout's and a group's
  // copy's p e v d k w (TURNED_KINDS less the object, which has its own branch first) and groupBox's solid o p v d k w
  // (PF_SOLID, records.js CAN.solid)
  ok(S.RECS.kindsWith('turned').filter(k => k !== 'o').join('') === 'pevdkw', 'g. TURNED_KINDS less the object is turnAbout\'s and a group copy\'s old list, p e v d k w', S.RECS.kindsWith('turned').join(''));
  ok(S.RECS.kindsWith('solid').join('') === 'opvdkw', 'g. PF_SOLID is groupBox\'s old solid list, o p v d k w', S.RECS.kindsWith('solid').join(''));
  ok(/^const TURNED_KINDS = RECS\.kindsWith\('turned'\)/m.test(NOW) && /PF_SOLID = RECS\.kindsWith\('solid'\)/.test(NOW), 'g. TURNED_KINDS and PF_SOLID are records.js\'s lists in the build');

  // ---- e. the letter tests left
  let total = 0;
  for (const f of files) {
    const n = [...src(f).matchAll(LETTER)].length; total += n;
    ok(n <= (LEFT[f] || 0), `${f}: at most ${LEFT[f] || 0} tests of a kind's letter (a new chain: a hook in kinds.js, or a capability in records.js)`, n);
  }
  const most = Object.values(LEFT).reduce((a, b) => a + b, 0);
  console.log(`e. the tests of a kind's letter left in the engine's files: ${total}, at most ${most} (807 before step 3a, 754 before step 3b)`);

  console.log(fails ? `${fails} of ${checks} checks failed` : `all ${checks} checks passed`);
  process.exitCode = fails ? 1 : 0;
}
main();
