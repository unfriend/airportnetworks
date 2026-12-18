// node tools/studio/test-top.mjs
// tools/studio/top.mjs, the studio's top level read without a parser (statements, declared, topClash), in a second or two:
// 1. small texts: a statement starts only at depth 0 and column 0, never inside a template literal (a `let M` at column 0
//    in a worker's source, as engine/ktx2.js and engine/netconv.js write them), a ${} with braces and a template inside,
//    a string, a regular expression or a comment; the names each declares (functions, classes, const, let and var with
//    several declarators and { } and [ ] patterns, a comment's or a regular expression's quote passed over); topClash's
//    names and places;
// 2. the studio as built (stories/studio.js, the build's --check first): no name declared twice at its top level, its
//    workers' `let M` lines inside template literals (three of them, which a line-by-line reading would take for
//    declarations) not read as statements, and the time topClash takes on it;
// 3. the build's refusal, end to end: tools/studio/, tools/engine/ and ik.js copied to a folder of the system's own
//    temporary place, a second top-level const of an existing name added to one engine file there, and the copy's build
//    must fail naming the name and both places (file and line). The folder is kept, not removed (the house rule: nothing
//    deleted on a tool's own word): one a checkout, named by a hash of its path, overwritten at each run; the build reads
//    its files by name, never by listing a folder, so nothing left there from an earlier run is read.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { statements, declared, topNames, topClash } from './top.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '..', '..');
let fails = 0, checks = 0;
const ok = (c, what, more) => { checks++; if (!c) { fails++; console.log('FAIL ' + what + (more !== undefined ? ': ' + more : '')); } };
const J = x => JSON.stringify(x);

// ---- 1. small texts
{
  const src = [
    'const A = 1, B = { x: [1, 2] }, [C, , D = 3] = [], { E, F: G, H = 4 } = {};',
    'function f(a) {',
    'const notTop = 1;',
    '  return a;',
    '}',
    'async function g() {}',
    'function* h() {}',
    'class K {}',
    'let W = `worker',
    'let M = null, ready = null;',
    'function inTemplate() {}',
    '${ { a: `inner ${ 1 }` }.a }',
    'var Q = 2;',
    '`;',
    "const S = 'it\\'s', R = /['`{]/g, T = 5;   // a comment's ` and ' and {",
    '/* a block comment',
    'const InComment = 1;',
    '*/',
    'const U = 6, /* V\'s */ V = 7;',
    'const Y = a / 2, Z = 1;',
    'foo(1,',
    'const NotTop2 = 1);',
    '(function () {})();',
  ].join('\n');
  const st = statements(src), names = st.flatMap(declared);
  ok(J(names) === J(['A', 'B', 'C', 'D', 'E', 'G', 'H', 'f', 'g', 'h', 'K', 'W', 'S', 'R', 'T', 'U', 'V', 'Y', 'Z']), 'the names declared at the top level', J(names));
  ok(st.length === 11, 'the statements found', st.length + ': ' + J(st.map(t => t.split('\n')[0].slice(0, 20))));
  ok(!st.some(t => /^(let M|function inTemplate|var Q|const InComment|const NotTop2)/.test(t)), 'no statement starts inside a template literal, a comment or brackets');
  ok(J(topNames(src).map(x => x.name)) === J(names), 'topNames gives the same names as statements and declared');
  ok(topClash(src).length === 0, 'no clash in a text without one', J(topClash(src)));
  const two = src + '\nfunction g() {}\nconst Z = 2, A = 0;\nlet A2 = 1;\nclass K {}';
  const tc = topClash(two);
  ok(J(tc.map(x => x.name)) === J(['g', 'Z', 'A', 'K']), 'the names declared twice, in the order the second comes', J(tc.map(x => x.name)));
  ok(tc.every(x => x.at.length === 2), 'two places each');
  const at = tc.find(x => x.name === 'Z').at;
  ok(two.slice(at[0]).startsWith('const Y') && two.slice(at[1]).startsWith('const Z = 2'), 'each place is the start of its statement', J(at.map(a => two.slice(a, a + 12))));
  const from = 'HOST.register(\'x\', function (HOST) {\nconst A = 1;\nconst A = 2;\n});\n';
  ok(topClash(from).length === 0 && J(topClash(from, from.indexOf('\n') + 1).map(x => x.name)) === J(['A']), 'from: the closure\'s body read from its offset on');
}

// ---- 2. the studio as built
{
  const b = spawnSync(process.execPath, [path.join(HERE, 'build.mjs'), '--check'], { encoding: 'utf8' });
  ok(b.status === 0, 'stories/studio.js is what the sources build (its guard among the checks)', (b.stdout + b.stderr).trim().slice(0, 600));
  const src = fs.readFileSync(path.join(ROOT, 'stories', 'studio.js'), 'utf8'), OPEN = "HOST.register('studio', function (HOST) {\n";
  ok(src.startsWith(OPEN), 'stories/studio.js opens with the studio\'s closure');
  const t0 = performance.now(), tc = topClash(src, OPEN.length), ms = performance.now() - t0;
  ok(tc.length === 0, 'no name declared twice at the studio\'s top level', J(tc.map(x => x.name)));
  const names = topNames(src, OPEN.length);
  ok(names.length > 2000, 'the studio\'s top-level names read', names.length);
  const lineM = [...src.matchAll(/\nlet M = null, ready = null;/g)].length;
  ok(lineM >= 3, 'the workers\' `let M` lines at column 0 are in the built studio (ktx2.js twice, netconv.js once)', lineM);
  ok(!names.some(x => x.name === 'M' || x.name === 'ready'), 'and none of them is read as a top-level declaration');
  const naive = src.split('\n').filter(l => /^let M\b/.test(l)).length;
  ok(naive === lineM, 'a line-by-line reading would have taken each for one', naive);
  console.log(`the built studio: ${names.length} top-level names, none twice; topClash took ${ms.toFixed(0)} ms on its ${(src.length / 1e6).toFixed(1)} MB`);
}

// ---- 3. the build's refusal, end to end, on a copy outside the repository
{
  const tmp = path.join(os.tmpdir(), 'studio-top-' + createHash('sha1').update(ROOT).digest('hex').slice(0, 10));
  {
    const copy = rel => fs.cpSync(path.join(ROOT, rel), path.join(tmp, rel), { recursive: true });
    for (const f of ['build.mjs', 'top.mjs', 'taken.txt', 'engine', 'sets', 'vendor', 'vendor-r187']) copy(path.join('tools', 'studio', f));
    copy(path.join('tools', 'engine'));
    copy('ik.js');
    fs.mkdirSync(path.join(tmp, 'stories'), { recursive: true });
    // a name an engine file without a //#from line declares (e5_models.js), declared again at the end of another (e6d_shapes.js)
    const own = fs.readFileSync(path.join(tmp, 'tools/studio/engine/e5_models.js'), 'utf8').split('\n');
    const k = own.findIndex(l => /^const [A-Za-z_$][\w$]* = /.test(l)), name = /^const ([\w$]+)/.exec(own[k])[1];
    const dup = path.join(tmp, 'tools/studio/engine/e6d_shapes.js'), lines = fs.readFileSync(dup, 'utf8').replace(/\n$/, '').split('\n');
    fs.writeFileSync(dup, lines.join('\n') + `\nconst ${name} = 'twice';\n`);
    const r = spawnSync(process.execPath, [path.join(tmp, 'tools/studio/build.mjs'), '--check'], { encoding: 'utf8' }), say = r.stdout + r.stderr;
    ok(r.status !== 0, 'the copy\'s build fails with a top-level name declared twice', r.status);
    ok(say.includes('declares a name at the top level of its closure more than once'), 'and says why', say.slice(0, 400));
    ok(say.includes(`${name}, in tools/studio/engine/e5_models.js line ${k + 1}: const ${name} = `), 'naming the first place, file and line', say.slice(0, 600));
    ok(say.includes(`and in tools/studio/engine/e6d_shapes.js line ${lines.length + 1}: const ${name} = 'twice';`), 'and the second', say.slice(0, 600));
    console.log(`the build refuses ${name} declared again in a copy: ${(/Error: (.*)/.exec(say) || ['', say])[1].slice(0, 300)}`);
    console.log(`(the copy is kept in ${tmp}, overwritten at the next run)`);
  }
}

console.log(fails ? `${fails} of ${checks} checks failed` : `all ${checks} checks passed`);
process.exitCode = fails ? 1 : 0;
