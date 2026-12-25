// The engine contract and the part reach (plan row EC, 17 December 2026; tools/engine/SPEC.md, "The engine contract" and
// "The part-reach record"), on made-up changes to the packed parts, nothing written:
// - contract() (tools/engine/pack.mjs) passes on the sources as they are; a part a story's main.js takes, taken out of the
//   packed parts, is refused with the stories named; ALIAS mapping it to a part lets it through; a kept name gone is
//   refused; an alias whose old name is a part again, whose part is gone or is kept apart (AWAY) is refused, and a main.js
//   naming both an old name and its alias's part (pasted twice);
// - assemble() (late.mjs) reads an alias as its part, and refuses a name that is neither; engine.js's HOST.engine carries
//   ALIAS and its assemble uses it when the shell passes none;
// - the reach (tools/engine/reach.mjs): engine.js on disk against the sources is no change; a part's code changed names
//   the stories whose record takes it (an aliased part changed: those that name its old name), a comment changed names
//   none, the kit changed names every story that takes K.
// usage: node tools/engine/test-contract.mjs   (about two seconds)
import fs from 'fs';
import path from 'path';
import vm from 'vm';
import os from 'os';
import { fileURLToPath } from 'url';
import { packed, contract, storyNames, kept, ALIAS, engineText, AWAY } from './pack.mjs';
import { assemble } from './late.mjs';
import { engineAt, partsChanged, takers, ownLines } from './reach.mjs';
import { ownCopies } from './hooks.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, '..', '..');
let checks = 0, fails = 0;
const ok = (c, what, more) => { checks++; if (c) console.log('ok   ' + what); else { fails++; console.log('FAIL ' + what + (more ? '\n     ' + String(more).slice(0, 600) : '')); } };
const clone = P => ({ parts: Object.fromEntries(Object.entries(P.parts).map(([a, X]) => [a, { ...X }])), kit: P.kit, alias: JSON.parse(JSON.stringify(P.alias || {})) });

const P = packed(), names = storyNames(), K = kept();
ok(contract(P).length === 0, 'the sources as they are: no story and no kept name left without its part', contract(P).join('\n'));
ok(names.length > 1000 && names.every(u => /^e\d_\w+$/.test(u.area)), `every main.js's //#use names read by area (${names.length})`);
ok(Object.keys(K).length >= 7 && Object.values(K).every(v => Array.isArray(v) && v.length), 'the kept list holds names for every parts file');
ok(JSON.stringify(P.alias) === JSON.stringify(ALIAS), 'packed() carries ALIAS');
// (a part most stories take, by name: xrPlace of e5_xr)
const who = names.filter(u => u.area === 'e5_xr' && u.name === 'xrPlace').map(u => u.key);
ok(who.length > 20, `xrPlace taken by ${who.length} stories`);
{
  const Q = clone(P); Q.parts.e5_xr.xrPlace2 = Q.parts.e5_xr.xrPlace; delete Q.parts.e5_xr.xrPlace;
  const bad = contract(Q, root, {});
  ok(bad.length === 1 && bad[0].includes('packages/hello/main.js') && bad[0].includes('xrPlace from e5_xr') && bad[0].includes('ALIAS'), 'a part renamed: refused, the stories that take it named, the alias offered', bad.join('\n'));
  Q.alias = { e5_xr: { xrPlace: 'xrPlace2' } };
  ok(contract(Q, root, {}).length === 0, 'the same with ALIAS mapping the old name to the new: through');
  const txt = '//#from e5_xr\n//#use xrPlace\n';
  ok(assemble(txt, Q.parts, Q.kit, Q.alias) === P.parts.e5_xr.xrPlace + '\n', 'assemble reads the alias as the part it names');
  let threw = '';
  try { assemble(txt, Q.parts, Q.kit); } catch (e) { threw = e.message; }
  ok(/has no part xrPlace/.test(threw), 'without the alias, assemble refuses the old name', threw);
  try { threw = ''; assemble('//#from e5_xr\n//#use zzNone\n', Q.parts, Q.kit, Q.alias); } catch (e) { threw = e.message; }
  ok(/has no part zzNone/.test(threw), 'a name neither a part nor an alias: refused');
}
{
  const Q = clone(P); Q.parts.e1_head = { ...Q.parts.e1_head };
  const bad = contract(Q, root, { e1_head: ['zzReleased'] });
  ok(bad.length === 1 && /a released story took zzReleased from e1_head/.test(bad[0]), 'a kept name no part answers: refused', bad.join('\n'));
  Q.alias = { e1_head: { zzReleased: 'K' } };
  ok(contract(Q, root, { e1_head: ['zzReleased'] }).length === 0, 'the kept name aliased to a part: through');
}
{
  const Q = clone(P);
  Q.alias = { e1_head: { K: 'D2R' } };
  ok(contract(Q, root, {}).some(b => /K is a part of e1_head again: drop the alias/.test(b)), 'an alias whose old name is a part: refused');
  Q.alias = { e1_head: { zzOld: 'zzGone' } };
  ok(contract(Q, root, {}).some(b => /does not have/.test(b)), 'an alias to no part: refused');
  const [m] = Object.keys(AWAY), [area] = Object.keys(AWAY[m].parts), away = AWAY[m].parts[area][0];
  Q.alias = { [area]: { zzOldLand: away } };
  ok(contract(Q, root, {}).some(b => /kept out of engine\.js/.test(b)), 'an alias to a part kept apart (AWAY): refused');
  // (a main.js naming both an old name and the part it is aliased to: pasted twice, refused)
  const Q2 = clone(P); Q2.parts.e5_xr.xrPlace2 = Q2.parts.e5_xr.xrPlace; delete Q2.parts.e5_xr.xrPlace; Q2.alias = { e5_xr: { xrPlace: 'xrPlace2' } };
  const td = fs.mkdtempSync(path.join(os.tmpdir(), 'contract-test-'));
  process.on('exit', () => fs.rmSync(td, { recursive: true, force: true }));
  fs.mkdirSync(path.join(td, 'packages', 'zz'), { recursive: true });
  fs.writeFileSync(path.join(td, 'packages', 'zz', 'main.js'), '//#from e5_xr\n//#use xrPlace xrPlace2\n');
  const tw = contract(Q2, td, {});
  ok(tw.length === 1 && /packages\/zz\/main\.js takes xrPlace and xrPlace2 from e5_xr, which ALIAS makes one part \(xrPlace2\)/.test(tw[0]), 'a main.js naming an old name and its alias\'s part: refused (pasted twice)', tw.join('\n'));
  fs.writeFileSync(path.join(td, 'packages', 'zz', 'main.js'), '//#from e5_xr\n//#use xrPlace\n');
  ok(contract(Q2, td, {}).length === 0, 'the old name alone: through');
  Q.alias = { e9_none: { a: 'b' } };
  ok(contract(Q, root, {}).some(b => /parts file e9_none/.test(b)), 'an alias in no parts file: refused');
}
{
  // (engine.js as pack.mjs writes it: alias carried, and used when the shell passes three arguments)
  const ctx = { HOST: {} };
  vm.runInNewContext(engineText(), ctx, { filename: 'engine.js' });
  const E = ctx.HOST.engine;
  ok(JSON.stringify(E.alias) === JSON.stringify(ALIAS) && typeof E.assemble === 'function', 'engine.js carries ALIAS');
  ok(E.assemble('//#from e1_head\n//#use zzOld\n', E.parts, E.kit, { e1_head: { zzOld: 'D2R' } }) === E.parts.e1_head.D2R + '\n', 'engine.js\'s assemble takes an alias given');
  const hello = fs.readFileSync(path.join(root, 'packages', 'hello', 'main.js'), 'utf8');
  ok(E.assemble(hello, E.parts, E.kit) === assemble(hello, P.parts, P.kit, P.alias), 'engine.js\'s assemble with three arguments, as the shell calls it: the same program as late.mjs');
}
{
  const disk = engineAt(null, root);
  const base = { parts: P.parts, kit: P.kit };
  ok(disk && partsChanged(disk, base).parts.length === 0 && !partsChanged(disk, base).kit, 'engine.js on disk against the sources: no part changed (comments and spaces aside)');
  // (a part some stories take and others not: the first of e2_scene taken by between 2 and 20)
  const cnt = new Map(); for (const u of names) if (u.area === 'e2_scene') cnt.set(u.name, new Set([...(cnt.get(u.name) || []), u.key]));
  const [pn, ks] = [...cnt].find(([, s]) => s.size >= 2 && s.size <= 20);
  const Q = clone(P); Q.parts.e2_scene[pn] = Q.parts.e2_scene[pn] + '\nconst zzReach = 1;';
  const c = partsChanged(base, Q), T = takers(c.parts, c.kit, Q, root);
  ok(c.parts.length === 1 && c.parts[0].name === pn && c.parts[0].how === 'changed' && !c.kit, `a part's code changed (e2_scene ${pn}): that part, and not the kit`);
  ok(JSON.stringify([...T.keys()].sort()) === JSON.stringify([...ks].sort()), `the stories reached are exactly those whose record takes it (${[...T.keys()].join(' ')})`);
  const Cm = clone(P); Cm.parts.e5_xr.xrPlace = '// a comment\n' + Cm.parts.e5_xr.xrPlace;
  ok(partsChanged(base, Cm).parts.length === 0, 'a comment added to a part: no change');
  const Kt = clone(P); Kt.kit = Kt.kit + '\nconst zzKit = 1;\n';
  const ck = partsChanged(base, Kt), TK = takers(ck.parts, ck.kit, Kt, root);
  ok(ck.kit && TK.size === fs.readdirSync(path.join(root, 'packages')).filter(k => fs.existsSync(path.join(root, 'packages', k, 'src', 'program.json'))).length, `the kit changed: every story with a record (${TK.size}) reached through the part that brings it`);
  // (a part renamed with an alias, then changed: the records still say the old name, and reach the same stories)
  const R = clone(P); R.parts.e2_scene[pn + 'X'] = R.parts.e2_scene[pn]; delete R.parts.e2_scene[pn]; R.alias = { e2_scene: { [pn]: pn + 'X' } };
  const R2 = clone(R); R2.parts.e2_scene[pn + 'X'] = R2.parts.e2_scene[pn + 'X'] + '\nconst zzReach = 1;';
  const cr = partsChanged(R, R2), TR = takers(cr.parts, cr.kit, R2, root);
  ok(cr.parts.length === 1 && cr.parts[0].name === pn + 'X' && JSON.stringify([...TR.keys()].sort()) === JSON.stringify([...ks].sort())
    && [...TR.values()].every(h => h.includes(`e2_scene ${pn} (now ${pn}X)`)), `a part aliased (${pn} to ${pn}X), then changed: the stories that name ${pn} reached`, JSON.stringify([...TR]));
  // (25 December 2026: and those it does not reach, which keep a frame of their own; none of them also takes the engine's)
  const F = clone(P); F.parts.e7_app.frame += '\nconst zzReach = 1;';
  const cf = partsChanged(base, F), O = ownCopies(root, cf.parts), TF = takers(cf.parts, cf.kit, F, root), mine = (O.get('e7_app frame') || []).map(([k]) => k);
  const said = fs.readdirSync(path.join(root, 'packages')).filter(k => { const f = path.join(root, 'packages', k, 'src', 'engine', 'e7_app.js'); return fs.existsSync(f) && /^function frame\(/m.test(fs.readFileSync(f, 'utf8')); });
  ok(said.length > 0 && JSON.stringify(mine) === JSON.stringify(said.sort()) && !mine.some(k => TF.has(k)) && ownLines(O).some(l => l.includes(`e7_app frame: ${mine[0]}`)),
    `the engine's frame changed: the stories with a frame of their own named as not reached (${mine.join(' ')})`, said.join(' '));
  // (a hook a story fills is its own by design; a variant is named only for the stories whose own text is nearest to it)
  const V = ownCopies(root, [{ area: 'e7_app', name: 'narrationFile' }, { area: 'e4_explore', name: 'choosePick' }, { area: 'e4_explore', name: 'choosePick~6' }]);
  const all = (V.get('e4_explore choosePick') || []).map(([k]) => k), six = (V.get('e4_explore choosePick~6') || []).map(([k]) => k);
  ok(!V.has('e7_app narrationFile') && six.length > 0 && six.length < all.length && six.every(k => all.includes(k)), `a hook's default changed: nobody named; a variant changed: ${six.length} of the ${all.length} stories with a version of their own`, six.join(' '));
  // (the film layer's light: what a story does itself in a set's file no declaration shows; hooks.mjs's OWN, e1_head, says it)
  { const W = ownCopies(root, ['fxLight', 'fxMakers'].map(name => ({ area: 'e1_head', name }))); ok((W.get('e1_head fxLight') || []).map(([k, n]) => `${k} ${n}`).join() === 'soil3d FX' && !W.has('e1_head fxMakers'), 'the film layer\'s light changed: soil3d, which has its own, is named as not reached; its makers changed: nobody, all take them'); }
  const G = clone(P); delete G.parts.e5_xr.xrPlace;
  ok(partsChanged(base, G).parts.some(p => p.name === 'xrPlace' && p.how === 'gone'), 'a part taken out: named as gone');
}
console.log(`${checks - fails} of ${checks} checks ${fails ? 'passed, ' + fails + ' FAILED' : 'passed'}`);
process.exit(fails ? 1 : 0);
