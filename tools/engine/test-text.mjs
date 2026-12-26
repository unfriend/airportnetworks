// node tools/engine/test-text.mjs
// The story's words as data (T1; tools/engine/SPEC.md, "Translations as data (T1)"), in Node, nothing written: the build's
// reading of the keys a story gives T (tools/engine/text.mjs, storyFaults and unused), on made-up texts and on airports:
// - a key written whole, each whole value of T's first argument (a ternary's two), and each whole value the text gives a
//   property T is handed (T(X.pathErr): X.pathErr = 'a' and X.pathErr = c ? 'b' : 'c'), each refused when the file lacks
//   it; a comparison's string ('btw' === m), a part of a sum and a call inside the argument are no keys;
// - foo.T(...), new T(...) and function T( are not the story's T: neither a key demanded nor a prefix that hides an unused
//   word (the fix round's finding: \bT\( took them);
// - a key put together (T('color.' + v), T(`color.${v}`)): a warning when no key begins so, none when one does, none for
//   the shared parts' own ch., tab. and scene.;
// - airports: its file against its main.js has no fault and no unused key, and each key its text gives T by a ternary or
//   a property (paths.flight, p.flights.one, p.more, p.err.ends, p.err.noneClosed: those the first check missed) is
//   refused once taken out of the file.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { storyFaults, unused, check } from './text.mjs';
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '..', '..');
let fails = 0, checks = 0;
const ok = (c, what, more) => { checks++; if (!c) fails++; console.log(`${c ? 'ok  ' : 'FAIL'} ${what}${!c && more !== undefined ? ' (' + more + ')' : ''}`); };
const words = keys => ({ langs: ['en'], strings: Object.fromEntries(keys.map(k => [k, { en: k }])) });
const missing = (keys, text) => storyFaults(words(keys), text, null).out.map(m => /^T\('([^']+)'\)/.exec(m)[1]).sort().join(' ');

// keys read off the text
ok(missing([], "const a = T('a.b');") === 'a.b' && missing(['a.b'], "const a = T('a.b', 3);") === '', 'a key written whole: refused when the file lacks it, not when it has it');
ok(missing([], "x.textContent = T(n === 1 ? 'p.one' : 'p.many', n);") === 'p.many p.one', 'each whole value of a ternary in T\'s first argument', missing([], "T(n === 1 ? 'p.one' : 'p.many', n)"));
ok(missing([], "T(a || 'p.def'); T(b ?? 'p.dflt'); T(c && 'p.and');") === 'p.and p.def p.dflt', '|| ?? && values');
ok(missing([], "T(m === 'btw' ? 'mode.a' : 'mode.b'); T('x' + v); T(f('zz.call')); T(q ? 'k.a' + v : 'k.b');") === 'k.b mode.a mode.b',
  'a comparison\'s string, a part of a sum and a call\'s argument are no keys', missing([], "T(m === 'btw' ? 'mode.a' : 'mode.b'); T('x' + v); T(f('zz.call')); T(q ? 'k.a' + v : 'k.b');"));
const PROP = "X.err = null;\nif (a) X.err = 'p.err.ends';\nelse if (b) X.err = 'p.err.same';\nif (!X.err && !r) X.err = c || d ? 'p.err.closed' : e() ? 'p.err.none2' : 'p.err.none';\nX.err == 'zz.cmp';\nrows.push({ sub: T(X.err) });\n";
ok(missing([], PROP) === 'p.err.closed p.err.ends p.err.none p.err.none2 p.err.same', 'T(X.err): each whole value the text gives X.err (a comparison with == not one)', missing([], PROP));
ok(missing([], "T(k); T(X[k]);") === '', 'a plain name or a computed property: not read (said in SPEC)');
ok(missing([], "const s = `${T(c ? 'tp.a' : 'tp.b')} and ${T('tp.c')}`;") === 'tp.a tp.b tp.c', 'calls inside a template literal\'s ${...}');
ok(missing([], "T('a.b' /* 'zz.comment' */); T(\n  'a.c', // 'zz.line'\n  1);") === 'a.b a.c', 'comments inside the argument stepped over');

// not the story's T (finding: \bT\( also took foo.T and the like)
ok(missing([], "foo.T('zz.method'); new T('zz.ctor'); function T(k, ...a) { return k; } $T('zz.dollar'); storyT('zz.name');") === '',
  'foo.T(...), new T(...), function T(, $T( and storyT( demand no key', missing([], "foo.T('zz.method'); new T('zz.ctor'); function T(k) {} $T('zz.dollar'); storyT('zz.name');"));
const U = { langs: ['en'], strings: { 'color.red': { en: 'Red' }, 'color.blue': { en: 'Blue' } } };
ok(unused(U, "obj.T('color.' + v);").sort().join(' ') === 'color.blue color.red' && unused(U, "T('color.' + v);").length === 0 && unused(U, 'T(`color.${v}`);').length === 0,
  'unused: a prefix given to foo.T does not hide unused words; one given to T does (+ and a template literal)', unused(U, "obj.T('color.' + v);").join(' '));
{
  // (25 December 2026) the voice's own words of a line, and a prefix a function of the story's own puts before a value
  const L = { strings: { 'title.a': {}, 'title.a.say': {}, 'ttile.a.say': {}, 'lbl.heart': {} } }, line = "const line = k => `<p data-say=\"${T(k + '.say')}\">${T(k)}</p>`; ['title.a'];";
  ok(unused(L, line).join(' ') === 'ttile.a.say lbl.heart' && unused(L, "['title.a'];").join(' ') === 'title.a.say ttile.a.say lbl.heart', 'unused: a named line\'s .say is named where T is given k + \'.say\', one of no line is not', unused(L, line).join(' '));
  { const R = { strings: { 'mark.pond': {}, 'mark.lake': {}, 'pace.real': {} } }, by = "const TEMPO = [[0, 'real']]; const R = wayRuler(TRIP, { marks: [['pond', 12]] });"; ok(unused(R, by).join() === 'mark.lake' && unused(R, by.replace('wayRuler', 'other')).length === 3, 'unused: the ruler of a way reads its marks\' and its tempi\'s words by name', unused(R, by).join()); }
  ok(unused(L, "//#use storyHTML\nconst T = ['title.a']; TRIP.names(L, [['heart', at, 1, 2]]);").join() === 'ttile.a.say', 'unused: the part storyHTML reads a line\'s .say, the way its names\' lbl.<name>');
  ok(!unused(L, line + " const w = k => T(k); w('lbl.' + what);").includes('lbl.heart'), 'unused: a prefix quoted by itself, for the story\'s own function that puts keys together');
}

// keys put together
const pw = (keys, text) => storyFaults(words(keys), text, null).warn;
ok(pw([], "T('color.' + v);").length === 1 && /T\('color\.' \+ \.\.\.\) in the story's text puts keys together under color\., but src\/text\.json has no key that begins so/.test(pw([], "T('color.' + v);")[0])
  && pw([], 'T(`color.${v}`);').length === 1 && !pw(['color.red'], "T('color.' + v);").length && !pw([], "T('ch.' + c.key); T('tab.' + t[0]); T('scene.' + s[0] + '.about');").length,
  'T(\'color.\' + v) with no color. key warned (+ and a template literal), with one not; the shared parts\' ch., tab., scene. not', pw([], "T('color.' + v);").join(' / '));

// the file's own check (one sample: the rest runs in every build)
ok(check({ langs: ['en', 'de'], strings: { 'a.b': { en: 'x' } } }).out.some(m => /"a\.b" has no "de"/.test(m)), 'check: a key without a listed language refused');

// airports: its file against its main.js, and the keys the first check could not see
const A = path.join(ROOT, 'packages', 'airports');
const main = fs.readFileSync(path.join(A, 'main.js'), 'utf8'), d = JSON.parse(fs.readFileSync(path.join(A, 'src', 'text.json'), 'utf8'));
const tl = JSON.parse(fs.readFileSync(path.join(A, 'src', 'timeline.json'), 'utf8'));
const af = storyFaults(d, main, tl);
ok(!af.out.length && !af.warn.length && !unused(d, main).length, 'airports: its words against its main.js: no fault, no warning, no unused key', JSON.stringify(af) + ' ' + unused(d, main).join(' '));
for (const k of ['paths.flight', 'p.flights.one', 'p.more', 'p.err.ends', 'p.err.noneClosed']) {
  const e = JSON.parse(JSON.stringify(d));
  delete e.strings[k];
  const out = storyFaults(e, main, tl).out;
  ok(out.length === 1 && out[0].startsWith(`T('${k}') in the story's text: src/text.json has no "${k}"`), `airports without "${k}" (a ternary's or a property's value): refused`, out.join(' / '));
}
const nc = JSON.parse(JSON.stringify(d));
for (const k of Object.keys(nc.strings)) if (k.startsWith('color.')) delete nc.strings[k];
ok(storyFaults(nc, main, tl).warn.some(w => w.startsWith("T('color.' + ...)")), 'airports without its color.* words: warned (a key put together)');

console.log(`${checks - fails} of ${checks} checks ${fails ? 'passed, ' + fails + ' FAILED' : 'passed'}`);
process.exit(fails ? 1 : 0);
