// A giver's readers and the copies by hand (plan row IR, 17 December 2026; tools/engine/SPEC.md, "Taking another story's
// sets: uses"), nothing in the checkout written:
// - tools/engine/readers.mjs: each reader's own tests found (topo has one; endo, micro, ovary, pet and zoom none);
//   proveReaders on a made-up root runs a passing and a failing test, names the story with none, and loads nothing
//   when asked not to;
// - tools/engine/copies.mjs: the two copies of the checkout listed (cellstress's cell from spatial's model, cdk5's net from
//   soil's), each as seen; on a made-up root a comment added to the original moves nothing, code added moves it and
//   warns, a missing original or copy is named; copiesOf finds the copies of a file.
// usage: node tools/engine/test-readers.mjs   (about a second)
import fs from 'fs';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';
import { testsOf, proveReaders } from './readers.mjs';
import { copiesList, copyWarnings, copiesOf, fpOf, COPIES_FILE } from './copies.mjs';
import { usesTable } from './uses.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, '..', '..');
let checks = 0, fails = 0;
const ok = (c, what, more) => { checks++; if (c) console.log('ok   ' + what); else { fails++; console.log('FAIL ' + what + (more ? '\n     ' + String(more).slice(0, 600) : '')); } };

// ---- the readers in the checkout: who reads another story's file, and which of them have a test
const { table } = await usesTable(root);
const readers = Object.keys(table).filter(k => table[k].length).sort();
const none = readers.filter(k => !testsOf(k, root).length);
ok(testsOf('topo', root).length >= 1 && testsOf('topo', root).every(t => /^packages\/topo\/src\/test-.*\.mjs$/.test(t)), 'topo\'s own test found');
ok(['endo', 'micro', 'ovary', 'pet', 'zoom'].every(k => none.includes(k)), `the readers with no test of their own: ${none.join(' ')}`);

// ---- a made-up root: three stories, one test passing, one failing, one none
const T = fs.mkdtempSync(path.join(os.tmpdir(), 'readers-test-'));
const put = (f, t) => { fs.mkdirSync(path.dirname(path.join(T, f)), { recursive: true }); fs.writeFileSync(path.join(T, f), t); };
put('packages/good/src/test-a.mjs', 'console.log("2 of 2 checks passed");\n');
put('packages/bad/src/test-a.mjs', 'console.log("FAIL one"); process.exit(1);\n');
put('packages/bare/src/sets/x.js', '// nothing\n');
const lines = [];
const r = await proveReaders(['good', 'bad', 'bare'], { root: T, load: false, say: s => lines.push(s) });
ok(r.failed.length === 1 && /^bad's own test test-a\.mjs/.test(r.failed[0]) && r.noTest.join(' ') === 'bare' && !r.loaded, 'proveReaders: the failing test named, the story with none named, nothing loaded', JSON.stringify(r));
ok(lines.some(l => /^  ok   good's own test test-a\.mjs: 2 of 2 checks passed/.test(l)) && lines.some(l => /readers with no test of their own .*: bare/.test(l)) && lines.some(l => /^proving bad \(1 of 3; \d+ s so far\)$/.test(l)), 'its lines say each, and which reader it is on', lines.join('\n'));

// ---- the copies in the checkout
const C = copiesList(root);
ok(C.length === 2 && C.some(c => c.key === 'cellstress' && c.file === 'packages/cellstress/src/sets/cell.js' && c.from === 'packages/spatial/src/sets/model.js')
  && C.some(c => c.key === 'cdk5' && c.file === 'packages/cdk5/src/sets/net.js' && c.from === 'packages/soil/src/sets/net.js'), 'the two copies by hand listed', JSON.stringify(C));
ok(C.every(c => !c.bad && /^[0-9a-f]{16}$/.test(c.seen)), 'each with a seen fingerprint and both files there');
ok(copiesOf('packages/soil/src/sets/net.js', root).map(c => c.key).join() === 'cdk5' && !copiesOf('packages/soil/src/sets/look.js', root).length, 'copiesOf: soil\'s net has cdk5\'s copy, its look none');

// ---- a made-up root: an original moved, a comment that moves nothing, a missing file
const orig = 'const a = 1;\nfunction f() { return a; }\n';
put('packages/giver/src/sets/g.js', orig);
put('packages/copier/src/sets/c.js', '// adapted\n');
put('packages/copier/src/' + COPIES_FILE, JSON.stringify({ copies: [{ file: 'sets/c.js', from: 'packages/giver/src/sets/g.js', seen: fpOf(orig) }] }));
ok(copiesList(T).length === 1 && !copiesList(T)[0].moved && !copyWarnings(T).length, 'as seen: no warning');
put('packages/giver/src/sets/g.js', '// a comment\n' + orig.replace('const a = 1;', 'const a  =  1;'));
ok(!copiesList(T)[0].moved, 'a comment and spaces in the original: still as seen');
put('packages/giver/src/sets/g.js', orig + 'const b = 2;\n');
const W = copyWarnings(T);
ok(copiesList(T)[0].moved && W.length === 1 && /packages\/giver\/src\/sets\/g\.js changed since packages\/copier\/src\/sets\/c\.js was adapted from it .*--seen copier/.test(W[0]), 'code added to the original: moved, and a warning that says how to record the look', W.join('\n'));
put('packages/copier/src/' + COPIES_FILE, JSON.stringify({ copies: [{ file: 'sets/c.js', from: 'packages/giver/src/sets/zz.js', seen: '' }, { file: 'sets/zz.js', from: 'packages/giver/src/sets/g.js', seen: '' }] }));
const W2 = copyWarnings(T);
ok(W2.length === 2 && /zz\.js, the original of/.test(W2[0]) && /packages\/copier\/src\/sets\/zz\.js is not there/.test(W2[1]), 'a missing original and a missing copy: named', W2.join('\n'));
fs.rmSync(T, { recursive: true, force: true });
console.log(`${checks - fails} of ${checks} checks ${fails ? 'passed, ' + fails + ' FAILED' : 'passed'}`);
process.exit(fails ? 1 : 0);
