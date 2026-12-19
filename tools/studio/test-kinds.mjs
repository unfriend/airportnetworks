// node tools/studio/test-kinds.mjs [--no-build] [<commit>]
// The studio's registry of kinds (tools/studio/engine/kinds.js: KIND, kindOn; the modularity and code review, plan row MR,
// row 12, step 3a: docs/agents/studio.md, "The registry of kinds") in Node, in about a second, without a browser:
// a. every kind in records.js has an entry, all of one shape, and the kinds step 3a registers (screens v, link cards k,
//    data networks w) have every hook their chains needed, each the function the old chain called (by name, from the
//    stand-ins below) or the width the old chain clamped to; the other ten have none (each answers as the chain's else
//    branch did);
// b. kindOn is called only at a file's top level (so no hook and no entry is made in a function: none per frame, per
//    pointer move or per grip step), only in each kind's own file, once a kind; it.K is set in one place, makeItem, and
//    nowhere written; every read of it.K names a hook;
// c. the functions on a frame, hover or grip path that read it.K (named by hand below, FRAME: the frame's loop and what it
//    calls, the pointer's picks, the grip's and the arrows' steps) read a field of it.K and call it, and make nothing of the
//    registry (no kindOn, no KIND, no kindEntry in them);
// d. the items the all-kinds scene (tools/studio/test/all-kinds.mjs) makes, made by makeItem of the build before step 3a
//    and of the build now with the same stand-ins: each carries it.K, its own letter's entry, and is otherwise the same
//    (the same fields, the same looks and the same calls to the scene's groups); and itemSub, the list's words, the same
//    for the three kinds;
// e. the tests of a screen-like kind's letter (=== or !== 'v', 'k', 'w') left in the shared files: never more than the
//    list below, file by file (a shrink-only list; each one left is named in docs/agents/studio.md).
// f. no screen reaches visitPick's look.hit branch: it.K.hit is true for screens, but visitPick's gate (the grab and
//    press lists, goggles, link cards) lets none through.
// --no-build: no build's --check first (tools/checks.mjs runs it as its check studio, before this one). <commit>: the build
// before, by default the parent of the commit that added kinds.js, found by git.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { loadThree, threeRev } from '../lib/three.mjs';
import { take, statements } from './top.mjs';
import { RAW } from './test/all-kinds.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '..', '..');
const git = (...a) => spawnSync('git', a, { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 << 20 });
const added = git('log', '--diff-filter=A', '--format=%H', '--', 'tools/studio/engine/kinds.js').stdout.trim().split('\n').filter(Boolean).pop();
const BASE = process.argv.slice(2).find(a => !a.startsWith('--')) || (added ? added + '^' : 'studio-tables');
const THREE = loadThree(null, threeRev(), ROOT);
let fails = 0, checks = 0;
const ok = (c, what, more) => { checks++; if (!c) { fails++; console.log('FAIL ' + what + (more !== undefined ? ': ' + String(more).slice(0, 400) : '')); } };
const J = x => JSON.stringify(x);

// ---- the fixtures: what the old chains did, kind by kind (as they stood on studio-tables, before step 3a)
const HOOKS = ['make', 'drop', 'rec', 'box', 'wmax', 'hit', 'sub', 'tile', 'blocks'];
const OWN = { v: 'e6q_screens.js', k: 'e6zp_link.js', w: 'e6zp_dnet.js' };   // (each kind's own file)
// (the functions the old chains called by name: removeItem, applyRec, itemTopInto and groupBox, itemPane; the widths
// poseOf, groupMove, carryWrite, holdRange and tcRead clamped to: a screen's 20 written out, the others' constants)
const CALLED = {
  v: { drop: 'screenDrop', rec: 'screenRec', box: 'screenBox', blocks: 'screenBlocks' },
  k: { drop: 'linkDrop', rec: 'linkRec', box: 'linkBox', blocks: 'linkBlocks' },
  w: { drop: 'dnetDrop', rec: 'dnetRec', box: 'dnetBox', blocks: 'dnetBlocks' },
};
const WMAX = { v: 20, k: 'LK_WMAX', w: 'DN_WMAX' };
// (the frame, hover and grip paths that read it.K: the frame's loop over the items (itemsStep, which calls poseOf for a
// glide) and the tags, ticks, trails and networks it places (itemTopInto, groupBox through it); the pointer's picks
// (pickables, rayPick's list; visitPick, each frame in a headset); the grip's steps (carryWrite, holdRange, groupMove);
// the page's arrows' drag (tcRead). By hand: the moved chains each named with the path it is on)
const FRAME = ['poseOf', 'itemTopInto', 'groupBox', 'groupMove', 'carryWrite', 'holdRange', 'pickables', 'visitPick', 'tcRead'];
// (e: the tests of a screen-like kind's letter left in the shared files, at most, by file; the kinds' own files and
// kinds.js not counted)
const LEFT = { 'e6_items.js': 13, 'e7_explore.js': 3, 'e8_xr.js': 7, 'e6c_groups.js': 6, 'e6zo_board.js': 4, 'e6d_shapes.js': 3, 'e7h_colour.js': 2, 'e6zq_prefab.js': 2, 'e7b_upload.js': 1, 'e6x_trails.js': 1, 'e4_files.js': 1 };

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
  // (the functions the hooks name, each a stand-in that says its name; the looks, a record of what was made)
  const given = () => {
    const G = { log: [] };
    for (const k in CALLED) for (const h in CALLED[k]) G[CALLED[k][h]] = named(CALLED[k][h]);
    const look = from => id => ({ from, id, body: { userData: {}, n: from + '.body' }, hit: { userData: {} }, bar: { userData: {} }, deco: { n: from + '.deco' }, drop() {} });
    Object.assign(G, { screenLook: look('screenLook'), linkLook: look('linkLook'), dnetLook: look('dnetLook'),
      GL: { edit: { add: o => G.log.push('edit+' + ((o && o.n) || typeof o)) }, items: { add: o => G.log.push('items+' + ((o && o.n) || typeof o)) } },
      performance: { now: () => 1000 },
      screenSub: r => `screenSub(${r.name})`, linkSub: r => `linkSub(${r.name})`, dnetSub: r => `dnetSub(${r.name})` });
    return G;
  };

  // ---- a. the entries and their hooks
  const G = given();
  const S = take(NOW, ['KIND', 'KIND_HOOKS', 'kindOn', 'RECS', 'LK_WMAX', 'DN_WMAX'], Object.assign(G, { THREE }), isOn);
  const { KIND, KIND_HOOKS } = S;
  ok(J(Object.keys(KIND_HOOKS)) === J(HOOKS), 'the hooks are the nine step 3a names', Object.keys(KIND_HOOKS).join(' '));
  ok(J(Object.keys(KIND)) === J(S.RECS.KINDS.map(e => e.k)), 'KIND has an entry for every kind in records.js, in its order', Object.keys(KIND).join(''));
  const shape = J(Object.keys(KIND.o));
  for (const k in KIND) {
    const E = KIND[k];
    ok(E.k === k && E.desc === S.RECS.K[k], `${k}: its entry names its letter and its description`);
    ok(J(Object.keys(E)) === shape, `${k}: its entry has the one shape every entry has`, Object.keys(E).join(' '));
    for (const h of HOOKS) {
      if (!OWN[k]) { ok(E[h] === null, `${k}: no hook ${h} until step 3b (its chains answer as their else branch)`, typeof E[h]); continue; }
      ok(E[h] !== null && typeof E[h] === KIND_HOOKS[h], `${k} (${S.RECS.K[k].name}): has the hook ${h}, a ${KIND_HOOKS[h]}`, E[h]);
    }
    if (!OWN[k]) continue;
    for (const h in CALLED[k]) ok(E[h] && E[h].tag === CALLED[k][h], `${k}: its ${h} is ${CALLED[k][h]}, as the old chain called`, E[h] && E[h].tag);
    const w = typeof WMAX[k] === 'number' ? WMAX[k] : S[WMAX[k]];
    ok(typeof w === 'number' && E.wmax === w, `${k}: its wmax is ${WMAX[k]} (${w}), the width the old chains clamped to`, E.wmax);
    ok(E.hit === true, `${k}: pointed at by its look's hit, as pickables pushed`);
  }
  console.log(`a. ${Object.keys(KIND).length} entries of one shape; v, k and w with the ${HOOKS.length} hooks, the other ten with none`);

  // ---- b. where the registry is filled and read
  const src = f => fs.readFileSync(path.join(HERE, 'engine', f), 'utf8');
  const files = fs.readdirSync(path.join(HERE, 'engine')).filter(f => f.endsWith('.js'));
  const calls = [];
  for (const f of files) {
    const s = src(f), top = statements(s).filter(isOn);
    const all = [...s.replace(/\/\/.*$/gm, '').matchAll(/(?<![\w$.]|function )kindOn\(/g)].length;   // (in the code, not its comments; kinds.js's declaration not a call)
    ok(top.length === all, `${f}: every kindOn call at its top level (none in a function)`, `${all} calls, ${top.length} at the top`);
    for (const t of top) { const k = (/^kindOn\('([a-z])'/.exec(t) || [])[1]; calls.push(k); ok(OWN[k] === f, `kindOn('${k}') in its kind's own file`, f); }
  }
  ok(J(calls.slice().sort()) === J(Object.keys(OWN).sort()), 'one kindOn call a registered kind', calls.join(' '));
  ok(ST.filter(isOn).length === Object.keys(OWN).length, 'the built studio\'s kindOn calls are its top-level statements', ST.filter(isOn).length);
  ok([...body.matchAll(/\bK: kindEntry\(kind\)/g)].length === 1 && /^function makeItem\(/.test(ST.find(t => t.includes('K: kindEntry(kind)')) || ''), 'it.K is set in one place, makeItem');
  const writes = [...body.matchAll(/\.K(?:\.\w+)?\s*=(?!=)/g)].map(m => body.slice(m.index - 30, m.index + 20));
  ok(!writes.length, 'nothing writes it.K or a hook through it', writes.join(' | '));
  const reads = [...body.matchAll(/\bit\.K\.(\w+)/g)].map(m => m[1]), bad = reads.filter(h => !HOOKS.includes(h));
  ok(!bad.length, 'every read of it.K names a hook', bad.join(' '));
  console.log(`b. kindOn at the top level of each kind's own file (${calls.join(', ')}); it.K set in makeItem alone, read ${reads.length} times, written nowhere`);

  // ---- c. the frame, hover and grip paths
  for (const f of FRAME) {
    const t = ST.find(x => new RegExp(`^function ${f}\\(`).test(x));
    ok(!!t, `${f}: a function at the studio's top level`);
    if (!t) continue;
    ok(/\bit\.K\.\w+/.test(t), `${f}: reads it.K (a moved chain is in it)`);
    ok(!/\bkindOn\(|\bKIND\b|\bkindEntry\(/.test(t), `${f}: makes nothing of the registry (no kindOn, KIND or kindEntry)`);
  }
  console.log(`c. ${FRAME.length} functions on a frame, hover or grip path read it.K and make nothing of the registry: ${FRAME.join(', ')}`);

  // ---- d. the items, made by the build before and the build now
  const base = git('show', `${BASE}:stories/studio.js`);
  if (base.status !== 0) console.log(`SKIP d. no build at ${BASE} (${(base.stderr || '').trim().slice(0, 200)})`);
  else {
    const OLD = base.stdout;
    const run = (code, on) => { const g = given(); return { g, F: take(code, ['makeItem', 'itemSub', 'kindEntry', 'KIND', 'kindOn'].filter(n => on || !/^(kindEntry|KIND|kindOn)$/.test(n)), Object.assign(g, { THREE: stand, LOOKS: stand, STU: { items: new Map() } }), on ? isOn : undefined) }; };
    const A = run(OLD, false), B = run(NOW, true);
    const strip = it => { const o = {}; for (const k in it) if (k !== 'K') o[k] = it[k] && it[k].from ? it[k].from : it[k] && it[k].n ? it[k].n : typeof it[k] === 'function' ? 'fn' : it[k]; return J(o); };
    let n = 0;
    for (const [id, kind, rec] of RAW) {
      A.g.log.length = 0; B.g.log.length = 0;
      const a = A.F.makeItem(id, kind), b = B.F.makeItem(id, kind);
      ok(b.K === B.F.KIND[kind], `${id} (${kind}): it.K is its own letter's entry`);
      ok(strip(a) === strip(b), `${id} (${kind}): made as the build before made it`, strip(a) + ' / ' + strip(b));
      ok(J(A.g.log) === J(B.g.log), `${id} (${kind}): the same looks put in the same groups`, J(A.g.log) + ' / ' + J(B.g.log));
      if (OWN[kind]) for (const sync of [undefined, 'own']) {
        const r = Object.assign({}, rec, { sync, locked: sync === 'own' });
        a.rec = r; b.rec = r; a.shown = b.shown = true;
        ok(A.F.itemSub(a) === B.F.itemSub(b), `${id} (${kind}): itemSub's words the same (sync ${sync})`, A.F.itemSub(a) + ' / ' + B.F.itemSub(b));
      }
      n++;
    }
    console.log(`d. ${n} items of the all-kinds scene made by makeItem at ${BASE} and now: each with its own entry, otherwise the same; itemSub the same for v, k and w`);
  }

  // ---- f. a screen never reaches visitPick's look.hit branch: its gate lets through only what anyone may move (visitMove:
  // CAN.grab, or a data network), what is pressed (CAN.press), goggles (a shape, kind p) and link cards (linkable, kind k).
  // it.K.hit is true for screens too, so a screen let through there would be picked by its look's hit (before step 3a
  // only k and w were); this check makes a later change to those lists meet that first (docs/agents/studio.md)
  const gate = n => ST.find(x => new RegExp(`^const ${n} = `).test(x)) || '';
  ok(!S.RECS.CAN.grab.includes('v') && !S.RECS.CAN.press.includes('v'), 'f. no screen in CAN.grab or CAN.press (visitPick\'s gate)', `grab ${S.RECS.CAN.grab}, press ${S.RECS.CAN.press}`);
  ok(/it\.kind === 'w' \? /.test(gate('visitMove')) && /PRESS_KINDS\.includes\(it\.kind\)/.test(gate('pressable')) && /it\.kind === 'p'/.test(gate('isGoggles')) && /it\.kind === 'k'/.test(gate('linkable')), 'f. visitPick\'s gates name their kinds as this check reads them (visitMove w or GRAB_KINDS, pressable PRESS_KINDS, goggles p, linkable k)');
  console.log('f. no screen passes visitPick\'s gate (grab and press lists without v; goggles p; link cards k)');

  // ---- e. the letter tests left
  for (const f of files) {
    if (OWN.v === f || OWN.k === f || OWN.w === f || f === 'kinds.js') continue;
    const n = [...src(f).matchAll(/[=!]== '[vkw]'|'[vkw]' [=!]==/g)].length;
    ok(n <= (LEFT[f] || 0), `${f}: at most ${LEFT[f] || 0} tests of a screen-like kind's letter (a new chain: a hook in kinds.js)`, n);
  }
  console.log(`e. the tests of a screen-like kind's letter left in the shared files, at most: ${Object.entries(LEFT).map(([f, n]) => `${f} ${n}`).join(', ')}`);

  console.log(fails ? `${fails} of ${checks} checks failed` : `all ${checks} checks passed`);
  process.exitCode = fails ? 1 : 0;
}
main();
