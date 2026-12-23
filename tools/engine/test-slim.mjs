// node tools/engine/test-slim.mjs [--quick | --all]     about 6 s; --quick 2, --all half a minute
// tools/engine/slim.mjs, which takes the comments and the needless white space out of a story's program, in Node, nothing written:
// - the hard cases one by one: // and /* */ inside strings, regular expressions and template strings; a / that divides and one that begins an
//   expression; templates inside templates; comments in shader text, #define lines carried on by a backslash, comments a ${..} or a backslash
//   stands in; + + and - -; a line that ends where only a line break ends the statement; the lines the shell and the tools read; a licence notice;
// - what it refuses, with the line named;
// - pick(): of a shared file only what is named, and what that needs;
// - whole programs (dive3's sources and four other stories' built main.js; --all: every built story's; --quick: dive3's alone), each against another reader: the
//   syntax tree of acorn (Node's own copy, from --expose-internals) must be the same before and after but for the shaders' texts, and those the
//   same once their comments and margins are taken out by eleven lines here that share nothing with slim.mjs; the line breaks of every text as many.
import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { spawnSync } from 'child_process';
import { fileURLToPath } from 'url';
import { slim, tokens, isGlsl, names, pick } from './slim.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, '..', '..');

// ---- the other reader, in a process of its own (this file run again with Node's flag) ----
if (process.argv[2] === '--trees') {
  const { createRequire } = await import('module'), acorn = createRequire(import.meta.url)('internal/deps/acorn/acorn/dist/acorn');
  const bare = s => {   // (a shader's text without comments, margins and doubled blanks)
    let o = '', i = 0;
    while (i < s.length) {
      if (s.startsWith('//', i)) { while (i < s.length && s[i] !== '\n') i++; continue; }
      if (s.startsWith('/*', i)) { const j = s.indexOf('*/', i + 2), e = j < 0 ? s.length : j + 2; o += ' ' + s.slice(i, e).replace(/[^\n]/g, ''); i = e; continue; }
      o += s[i++];
    }
    return o.split('\n').map(l => l.replace(/[ \t]+/g, ' ').trim()).join('\n');
  };
  const read = t => acorn.parse(t, { ecmaVersion: 'latest', sourceType: 'script' }), bad = []; let shaders = 0, nodes = 0;
  const [a, b] = JSON.parse(fs.readFileSync(0, 'utf8')).map(read);
  const walk = (x, y, at) => {
    if (bad.length > 4) return;
    if (!x || typeof x !== 'object') { if (!Object.is(x, y)) bad.push(`${at}: ${String(x).slice(0, 60)} is ${String(y).slice(0, 60)}`); return; }
    if (x instanceof RegExp) { if (String(x) !== String(y)) bad.push(`${at}: ${x} is ${y}`); return; }
    if (!y || typeof y !== 'object' || x.type !== y.type) { bad.push(`${at}: ${x.type} is ${y && y.type}`); return; } nodes++;
    if (x.type === 'TemplateLiteral') {
      const S = [x, y].map(n => n.quasis.map(q => q.value.cooked).join('\u0001'));
      if (S[0] !== S[1]) { shaders++; const w = 'at ' + x.start; if (!/\b(vec[234]|float|mat[234]|gl_\w+|sampler\w+)\b/.test(S[0])) bad.push(`${w}: a text that is no shader was changed: ${S[0].slice(0, 60)}`); else if (bare(S[0]) !== bare(S[1])) bad.push(`${w}: a shader is not the same without its comments: ${S[0].slice(0, 60)}`); if (S[0].split('\n').length !== S[1].split('\n').length) bad.push(`${w}: line breaks lost`); }
      if (x.quasis.length !== y.quasis.length) bad.push(`at ${x.start}: pieces`); x.expressions.forEach((e, i) => walk(e, y.expressions[i], at)); return;
    }
    for (const k of Object.keys(x)) if (k !== 'start' && k !== 'end' && k !== 'raw') walk(x[k], y[k], /^\d+$/.test(k) ? at : k);
    if (Array.isArray(x) && x.length !== y.length) bad.push(`${at}: ${x.length} is ${y.length}`);
  };
  walk(a, b, 'program'); console.log(JSON.stringify({ bad, nodes, shaders })); process.exit(0);
}

let bad = 0, n = 0; const ok = (what, x, more = '') => { n++; if (!x) bad++; if (!x || !quiet) console.log(`${x ? 'ok  ' : 'FAIL'} ${what}${more ? `: ${more}` : ''}`); }, quiet = false;
const is = (what, from, to) => { let r; try { r = slim(from); } catch (e) { r = 'threw ' + e.message; } ok(what, r === to + '\n', r === to + '\n' ? '' : JSON.stringify(r) + ' for ' + JSON.stringify(to + '\n')); };
const no = (what, from, why) => { let m = ''; try { slim(from); } catch (e) { m = e.message; } ok(what, m.includes(why), m || 'nothing thrown'); };
const B = '\\', Q = '`';

// ---- one by one ----
is('a comment and the blanks go', 'const a = 1;   // one\n\n/* two */ const b = [ 1, 2 ];', 'const a=1;\nconst b=[1,2];');
is('// and /* */ in strings stay', "const u = 'http://a//b', v = \"/* no */\", w = 'it" + B + "'s // here';   // gone", "const u='http://a//b',v=\"/* no */\",w='it" + B + "'s // here';");
is('in a regular expression too', 'const r = /[/*]//* gone */, s = /a' + B + '/' + B + '/b/g.test(x);   // gone', 'const r=/[/*]/,s=/a' + B + '/' + B + '/b/g.test(x);');
is('a / that divides', 'const a = b / c / d, e = (f) / 2, g = h[1] / 2 /* x */ / 3, k = i++ / 2;', 'const a=b/c/d,e=(f)/2,g=h[1]/2/3,k=i++/2;');
is('a / after an if (..) and after return begins an expression', "if (a) /b'/.test(c);\nfunction f() { return /'/.test(d) / 2; }", "if(a)/b'/.test(c);\nfunction f(){return/'/.test(d)/2;}");
is('a / after an object', 'const a = { b: 1 } / 2;', 'const a={b:1}/2;');
is('a / after ${..}`', 'const a = ' + Q + '${ b }' + Q + ' / 2 / c;', 'const a=' + Q + '${b}' + Q + '/2/c;');
is('a word after a dot is a name, not a word', 'const a = b.return / 2 / c, d = b.in /* e */ / 2;', 'const a=b.return/2/c,d=b.in/2;');
is('a template string stays to the letter', 'const t = ' + Q + 'a  // b  /* c */' + '\n   d' + Q + ';', 'const t=' + Q + 'a  // b  /* c */\n   d' + Q + ';');
is('one in another, and the code between', 'const t = ' + Q + 'a ${ b ? ' + Q + '} // ${ { c: "}" }.c /* gone */ } x' + Q + ' : 0 } //' + Q + ';', 'const t=' + Q + 'a ${b?' + Q + '} // ${{c:"}"}.c} x' + Q + ':0} //' + Q + ';');
is('an escaped ` and ${', 'const t = ' + Q + 'a ' + B + Q + ' // ' + B + '${ b } ' + B + B + Q + ' + 1;', 'const t=' + Q + 'a ' + B + Q + ' // ' + B + '${ b } ' + B + B + Q + '+1;');
is('+ + and - - stay apart', 'a = b + +c - -d + ++e - --f; g = h+ + +i;', 'a=b+ +c- -d+ ++e- --f;g=h+ + +i;');
is('a ? .5 : b (never a ?.) and a?.b', 'a = b ? .5 : c?.d; e = 1 .toFixed(); f = 1. / 2;', 'a=b? .5:c?.d;e=1 .toFixed();f=1./2;');
is('words stay apart', 'for (const [k, v] of Object.entries(a)) if (k in b) delete c [ k ]; else throw new Error("x");\nconst async = 1, f = async () => { await 1; }; class A { static #b = 1; get c() { return this.#b; } }',
  'for(const[k,v]of Object.entries(a))if(k in b)delete c[k];else throw new Error("x");\nconst async=1,f=async()=>{await 1;};class A{static#b=1;get c(){return this.#b;}}');
is('every line break between two tokens stays', 'const a = 1\nconst b = a\n  ++c\nreturn_\n(d)', 'const a=1\nconst b=a\n ++c\nreturn_\n(d)');
is('a line break inside a comment is one', 'a = b /* one\n two */ c++', 'a=b\n c++');
is('the left edge is still the left edge', 'function f() {\n      if (a) {\n   b();\n      }\n}\nf();', 'function f(){\n if(a){\n b();\n }\n}\nf();');
is('the lines the shell and the tools read stay', '//#from e1_head\n//#use A b_c\n//@@KIT@@\nconst a = 1;   // check: allow document (why)\n  // check: allow window (why)\nb();', '//#from e1_head\n//#use A b_c\n//@@KIT@@\nconst a=1; // check: allow document (why)\n // check: allow window (why)\nb();');
is('a licence notice stays, on a line of its own', '// Method after "X" by Y (MIT): LICENSE-x.txt\n// more of it\nconst a = 1;', '// Method after "X" by Y (MIT): LICENSE-x.txt\nconst a=1;');
is('numbers', 'a = [ 1e-6, .5, 0.25, 0xFF, 1_000, 5n, 1.5E+3 ];', 'a=[1e-6,.5,0.25,0xFF,1_000,5n,1.5E+3];');
is('names beyond ASCII', 'const µm = "é", 名 = µm;', 'const µm="é",名=µm;');
// shaders
const sh = (a, b) => ['const S = ' + Q + a + Q + ';', 'const S=' + Q + b + Q + ';'];
is('a shader: comments, margins and what trails a line go, its lines stay', ...sh('\n  uniform vec2 a;   // the size\n\n  /* two\n     lines */ vec2 b = a;  \n', '\nuniform vec2 a;\n\n\nvec2 b = a;\n'));
is('a comment between two words leaves a blank', ...sh('vec2 b; float/* x */a = 1.;', 'vec2 b; float a = 1.;'));
is('#define lines as they were', ...sh('float a;\n  #define A(x) (x) // one\n  #define B 2.0\n', 'float a;\n#define A(x) (x)\n#define B 2.0\n'));
is('a #define carried on by a backslash, and the line after it', ...sh('float a;\n#define C(x) ' + B + B + '\n    (x * 2.0) // no\nfloat b;', 'float a;\n#define C(x) ' + B + B + '\n    (x * 2.0)\nfloat b;'));
is('${..} in a shader is code', ...sh('float a = ${ b /* c */ ? ' + Q + 'x' + Q + ' : 1 };   // d\nfloat e;', 'float a = ${b?' + Q + 'x' + Q + ':1};\nfloat e;'));
is('a comment with a ${..} in it is left alone to its line\'s end', ...sh('float a;  // the ${ b } of c\n  float d;  // e', 'float a;  // the ${b} of c\nfloat d;'));
is('/* */ with a ${..} in it too', ...sh('float a; /* ${ b } // */ float c; // d', 'float a; /* ${b} // */ float c;'));
is('a comment with a backslash is left alone', ...sh('float a; // x' + B + 'n y\n  float b;', 'float a; // x' + B + 'n y\nfloat b;'));
is('// in an address is no comment', 'const u = ' + Q + 'https://${ h }/vec3 a;  // b' + Q + ';', 'const u=' + Q + 'https://${h}/vec3 a;  // b' + Q + ';');
ok('what reads as shader text', isGlsl('vec3 a = b;') && isGlsl('gl_Position = p;') && !isGlsl('a float in the water, // see') && !isGlsl('<b>vec3 a;</b>'));
// refused
no('a / after a } that only a parser could read', 'if (a) { b(); }\n/c/.test(d);', 'line 2: a / after a }');
no('a string that does not end', "a = 1;\nb = 'c\n';", 'line 2: a string that does not end');
no('a comment that does not end', 'a = 1; /* b', 'a comment that does not end');
no('a bracket that closes nothing', 'a = (1];', 'closes nothing');
no('a bracket left open', 'a = [1;', 'not closed');
no('<!--, which a script reads as a comment', 'a <!--b;', 'reads this as a comment');
no('a carriage return', 'a;\r\nb;', 'carriage return');
no('a /* */ that is to stay', '/* (MIT) */\na;', 'as a // comment');
// where a line comes from; made slim twice; what it names
{
  const t = '// head\n\nconst a = ' + Q + '\n  vec2 b;\n\n  float c;' + Q + ';\n// x\nd();\n', r = slim(t, { where: true }), L = t.split('\n'), M = r.text.split('\n');
  ok('where: the source\'s line of each line', M.slice(0, -1).every((l, i) => l.replace(/\s/g, '') === L[r.lines[i]].replace(/\/\/.*|\s/g, '')), r.lines.join(' '));
  ok('names: what a text mentions, not a property\'s', [...names('a.b = { c: d ? "e" : ' + Q + 'f ${ g }' + Q + ' };')].join(' ') === 'a c d g');
}
// pick
{
  const F = '// head\n\nconst A = 1, B = 2;\n// of f\nfunction f(x) {\n  return g(x) + B;\n}\nconst g = x => x;\nconst T = {\n  one: [1, 2],\n  two: { three: 3 },\n};\nlet h = () => T.one;\nh.x = 1;\nconst { p } = q;\nclass K { m() { return A; } }\n';
  const r = pick(F, new Set(['f']), { fields: { T: k => k === 'one' } });
  ok('pick: what is named, what that needs, and what is no declaration', r.left.join(' ') === 'T.two K' && /^\/\/ head/.test(r.text) && !r.text.includes('class') && !r.text.includes('three') && r.text.includes('const { p } = q;'), r.left.join(' '));
  const s = pick(F.replace('h.x = 1;\n', ''), new Set(['g'])); ok('pick: nothing else', s.left.join(' ') === 'A B f T h K' && s.text.includes('const g') && !s.text.includes('function'), s.left.join(' '));
  new vm.Script(r.text); new vm.Script(s.text);
}
// ---- whole programs, against another reader ----
const P = path.join(root, 'packages');
const keys = process.argv.includes('--quick') ? ['dive3'] : !process.argv.includes('--all') ? ['airports', 'dive3', 'lbi', 'mutation', 'pass'] : fs.readdirSync(P).filter(k => fs.existsSync(path.join(P, k, 'main.js')) && fs.existsSync(path.join(P, k, 'src', 'build.mjs')));
for (const k of keys) {
  // (dive3 is written slim already: its sources, each set in a block of its own, its engine files as the one function they make)
  const all = d => fs.readdirSync(path.join(P, k, 'src', d)).filter(f => f.endsWith('.js')).sort().map(f => fs.readFileSync(path.join(P, k, 'src', d, f), 'utf8').replace(/^export (?=const |let |function |class )/gm, ''));
  const T = k !== 'dive3' ? fs.readFileSync(path.join(P, k, 'main.js'), 'utf8') : [...all('sets'), ...all('stubs')].map(t => `{\n${t}\n}\n`).join('') + all('engine').join('');
  let s; try { s = slim(T); } catch (e) { ok(k, false, e.message); continue; }
  const r = spawnSync(process.execPath, ['--expose-internals', fileURLToPath(import.meta.url), '--trees'], { input: JSON.stringify([T, s]), encoding: 'utf8', maxBuffer: 1 << 26 });
  let o = null; try { o = JSON.parse(r.stdout); } catch (e) { ok(k, false, 'the other reader stopped: ' + (r.stderr || '').split('\n').find(l => /Error/.test(l))); continue; }
  ok(`${k}: the same syntax tree`, !o.bad.length && slim(s) === s, o.bad.join(' | ') || `${o.nodes} nodes, ${o.shaders} shaders shorter, ${(T.length / 1024).toFixed(0)} -> ${(s.length / 1024).toFixed(0)} KB; made slim twice, the same`);
}
console.log(bad ? `${bad} of ${n} failed` : `all ${n} right`); process.exit(bad ? 1 : 0);
