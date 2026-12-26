// The names a story writes in words and the app looks up without a word when they are wrong (25 December 2026): a set's
// view (view() falls back to the set's default view), a control and its value (setCtl leaves an unknown one, a pane row of
// an unknown control is empty), a param an XDEF control, exploreMore or the timeline drives (nothing reads it), the place of a
// label or a sound (anchorOf gives the set's middle for one it has not), and a set of the build's list that nothing ever shows. Read off the sources, each with its file and line, nothing run; the same calls are asked
// again of the running story by node tools/packages/check.mjs <package> --load, which knows every set's views and controls,
// also those a set works out in code.
//   namesOf(key, src, sets, tld)   the build's own call: { out: refused, warn: said }
//   nameFaults(src, sets, tld)   what is wrong: [one message each]; sets: the sets' text as the build pastes it, or the
//                                built main.js; tld: src/timeline.json's data (or null)
//   unshown(src, sets, tld)      the sets nothing shows, { set, text, run } each: a warning (tools/packages/check.mjs); run: only
//                                the running story can say it, of a film that shows its sets by the way itself
//   named(src, tld)              every view, control, value and place the story names in words: [{ what, set, name, key, file, line, call }]
//   declared(sets)               what the sets' text declares: { views, controls, params, anchors }, each a Map(set -> names, or null)
//   nearest(name, list)          the name of the list a misspelt one is closest to, or ''
//   scriptFaults(src, sets, tld) what a story takes from its script, its words and the engine by name and has not: { out, warn } (marks, stops,
//                                the words of tempo, chips, labels and the ruler, params read, hooks)
// The rule: what the text does not say for sure is unknown (null), and nothing unknown is refused: a name given by a variable; a
// set whose object is not the one written out where the set is made (with its update), or goes through a function that names
// what it gives; views, controls, values and params changed after they are written, in the set or by another file; a story's
// own setCtl, showView, view ... that does something else than the engine's. The story's own tables are read with them: VIEW_KEY
// (which control showView sets), OWN_CTL (controls beside the sets'), DEF_MORE (params beside the sets').
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { strip } from '../packages/lint.mjs';
import { isFilm } from './groups.mjs';
import { HOOKS, STATED } from './hooks.mjs';

// a text read: code (its comments blanked) and bare (its strings' and patterns' words blanked too: every bracket and name left is
// code), as long as the text itself. The last one is kept: a story's sets are a long text, asked for by each check here
let kept = { src: null };
const read = src => (kept.src === src ? kept : (kept = { src, ...strip(src) }));
// (all below: t is a bare text) from just after an opening bracket: the pieces between commas at its own depth, [[from, to]],
// and where it closes (null: never)
function pieces(t, i) {
  const list = [];
  for (let d = 0, from = i; i < t.length; i++) {
    const c = t[i];
    if ('([{'.includes(c)) d++;
    else if (')]}'.includes(c)) { if (d--) continue; if (t.slice(from, i).trim()) list.push([from, i]); return { list, end: i }; } else if (c === ',' && !d) { list.push([from, i]); from = i + 1; }
  }
  return null;
}
// where the expression that begins at i ends: a ; a , or a bracket not its own, or a line's end after which another statement begins
const WORD = /\s*[\w$]/y;
function endOf(t, i) {
  for (let d = 0, last = ''; i < t.length; i++) {
    const c = t[i];
    if ('([{'.includes(c)) d++;
    else if (')]}'.includes(c)) { if (!d--) return i; } else if (!d && (c === ';' || c === ',')) return i;
    else if (!d && c === '\n' && /[\w$)\]}'"`]/.test(last)) { WORD.lastIndex = i; if (WORD.test(t)) return i; }
    if (/\S/.test(c)) last = c;
  }
  return i;
}
// an object literal's fields, from just after its {: Map(name -> [from, to] of its value; a method, or a name alone: of itself),
// null where one is not written out (a spread, a computed name)
function fields(T, i) {
  const P = pieces(T.bare, i), out = new Map();
  if (!P) return null;
  for (const [a, b] of P.list) {
    const m = /^\s*(?:async\s+)?(?:(['"])([\w-]+)\1|([\w$]+))\s*(:|(?=[,(]|$))/.exec(T.code.slice(a, b));
    if (!m) return null;
    out.set(m[2] || m[3], m[4] ? [a + m[0].length, b] : [a, b]);
  }
  return out;
}
const word = s => { const m = /^\s*(['"])([^'"\\\n]+)\1\s*$/.exec(s); return m ? m[2] : null; };
const lineOf = (t, i) => t.slice(0, i).split('\n').length;
const oneLine = s => { const t = s.replace(/\s+/g, ' ').trim(); return t.length > 90 ? t.slice(0, 87) + '...' : t; };
// how many slips one name is from another (two letters swapped count as one)
export const slips = (a, b) => { const D = [Array.from({ length: b.length + 1 }, (_, j) => j)]; for (let i = 1; i <= a.length; i++) { const q = D[i] = [i]; for (let j = 1; j <= b.length; j++) { q[j] = Math.min(D[i - 1][j] + 1, q[j - 1] + 1, D[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) q[j] = Math.min(q[j], D[i - 2][j - 2] + 1); } } return D[a.length][b.length]; };
export function nearest(name, list) {
  let best = '', d = Infinity;
  for (const n of list) { const x = slips(String(name).toLowerCase(), String(n).toLowerCase()); if (x < d) { d = x; best = n; } }
  // (a param's set, ring_, is the same in every one of them: only what follows it counts)
  return d <= Math.max(1, Math.floor(String(name).replace(/^[a-z0-9]+_(?=.)/i, '').length / 3)) ? best : '';
}
// ---- what a set declares
// the sets of a text: [name, [from, to] of what its SETS.<name> = is given (null where it is given twice), where that begins]
const SET_AT = /(?<![\w$.])SETS\.([\w$]+)\s*=(?!=)/g;
function setsOf(T) {
  const out = new Map();
  for (const m of T.bare.matchAll(SET_AT)) { const a = m.index + m[0].length; out.set(m[1], [m[1], out.has(m[1]) ? null : [a, endOf(T.bare, a)], m.index]); }
  return [...out.values()];
}
// n (.cam, .controls, .options, .params, DEF_MORE ...) given anew, one of its entries given a value, or something put into it or taken
// out. (Not: a number, new or null given, as a camera's or a list's own fields are)
const ENTRY = '(?:(?:\\.\\s*(?!length\\b)[\\w$]+|\\[[^\\]\\n]*\\])\\s*)?';
const changed = n => new RegExp(`${n}(?![\\w$])\\s*(?:${ENTRY}(?:\\|\\||&&|\\?\\?)?=(?![=>])(?!\\s*(?:new|null|true|false)\\b|\\s*-?[\\d.])|\\.\\s*(?:push|splice|unshift|pop|shift)\\s*\\()|\\bObject\\.(?:assign|defineProperty|defineProperties)\\(\\s*(?:[\\w$.[\\]'"]*)${n}\\s*,`, 'g');
const CHANGED = Object.fromEntries(['cam', 'controls', 'options', 'params', 'anchors'].map(n => [n, changed('\\.\\s*' + n)]));
const hits = (re, t) => { re.lastIndex = 0; return re.test(t); };
// whether the function F, which a set or its object is put through, leaves its n alone: the engine's own does, and one whose text
// never names it
const quiet = (T, F, n) => { if (F === 'inSlices') return true; const D = [...T.bare.matchAll(new RegExp(`(?<![\\w$.])(?:function\\*?\\s+${F.replace(/\$/g, '\\$')}\\s*(?=\\()|(?:const|let|var)\\s+${F.replace(/\$/g, '\\$')}\\s*=(?!=))`, 'g'))]; return D.length === 1 && !new RegExp(`\\b${n}\\b`).test(T.code.slice(D[0].index, endOf(T.bare, D[0].index + D[0][0].length))); };
// whether the object that i stands in is the set's own: Object.assign(set, { ... }) or the one its function returns, with the update every
// set has, and nothing spread or assigned over it afterwards
function home(T, a, i, n) {
  const t = T.bare;
  let j = i;
  for (let d = 0; --j >= a;) { const c = t[j]; if (')]}'.includes(c)) d++; else if ('([{'.includes(c) && !d--) break; }
  const P = j >= a && t[j] === '{' ? pieces(t, j + 1) : null;
  if (!P || !P.list.some(([x, y]) => /^\s*update\s*(?:[:(]|$)/.test(t.slice(x, y))) || P.list.some(([x, y]) => x > i && /^\s*\.\.\./.test(t.slice(x, y)))) return false;
  const pre = t.slice(a, j), O = /(?<![\w$.])Object\.assign\([\w$\s,]*,\s*$/.exec(pre);
  if (!O) return /(?:(?<![\w$.])return|=>\s*\()\s*$/.test(pre);
  if (!/^\s*\)/.test(t.slice(P.end + 1, P.end + 40))) return false;
  const F = /([\w$.]+)\s*\(\s*$/.exec(pre.slice(0, O.index));
  return !F || quiet(T, F[1], n);
}
// where the entries of the set's n begin (cam, params: { ... }; controls: [ ... ]), its text at [a, b): -1 where the text does not say for
// sure which there are
function written(T, [a, b], n) {
  const t = T.bare, own = t.slice(a, b), open = n === 'controls' ? '[' : '{', F = /^\s*([\w$.]+)\s*\(/.exec(own);
  if (F && F[1] !== 'function' && F[1] !== 'async' && !quiet(T, F[1], n)) return -1;
  let at = -1, by = -1;
  for (const m of own.matchAll(new RegExp(`(?<![\\w$.])${n}(?![\\w$])\\s*(?::\\s*|(?=[,}]))`, 'g'))) {
    const i = a + m.index, v = m[0].includes(':') ? i + m[0].length : -1;
    if (!home(T, a, i, n)) { if (v >= 0 && t[v] === open) return -1; continue; }
    if (at >= 0 || by >= 0) return -1;
    if (v < 0) by = i; else if (t[v] === open) at = v; else return -1;
  }
  // (the name alone: the const of that name)
  let decl = -1;
  if (by >= 0) {
    const D = [...own.matchAll(new RegExp(`(?:(?<![\\w$.])(?:const|let|var)\\s+|,\\s*)${n}\\s*=(?!=)\\s*`, 'g'))];
    if (D.length !== 1 || t[a + D[0].index + D[0][0].length] !== open) return -1;
    at = a + D[0].index + D[0][0].length; decl = a + D[0].index + D[0][0].lastIndexOf(n);
  }
  const P = at >= 0 ? pieces(t, at + 1) : null;
  if (!P || !(by >= 0 ? /^\s*(?:[;,]|\n)/ : /^\s*[,}]/).test(t.slice(P.end + 1, P.end + 200))) return -1;
  // (every other place that names it only reads one of its entries, or calls something of that name)
  for (const m of own.matchAll(new RegExp(`${by >= 0 ? '(?<![\\w$])' : '(?<=\\.\\s*)'}${n}(?![\\w$])`, 'g'))) {
    const i = a + m.index;
    if (i !== by && i !== decl && !/^\s*(?:\(|(?:\.\s*[\w$]+|\[[^\]\n]*\])(?![\w$])(?!\s*(?:\|\||&&|\?\?)?=(?![=>])))/.test(t.slice(i + n.length, i + 200))) return -1;
  }
  return hits(CHANGED[n], own) ? -1 : at + 1;
}
// a list of controls written out, { key: '...', options: [['<value>', ...], ...] } each, from just after its [: Map(key -> its values, or
// null), null where an entry is not written whole
function ctlList(T, i) {
  const P = pieces(T.bare, i), C = new Map();
  if (!P) return null;
  for (const [a, b] of P.list) {
    const at = T.bare.indexOf('{', a), E = /^\s*\{/.test(T.bare.slice(a, b)) ? fields(T, at + 1) : null, key = E && E.has('key') ? word(T.code.slice(...E.get('key'))) : null;
    if (!key || T.bare.slice(pieces(T.bare, at + 1).end + 1, b).trim()) return null;
    const [x, y] = E.get('options') || [0, 0], o = x + (/^\s*/.exec(T.bare.slice(x, y))[0].length), O = T.bare[o] === '[' && y ? pieces(T.bare, o + 1) : null;
    const vals = O && !T.bare.slice(O.end + 1, y).trim() ? O.list.map(([p, q]) => { const s = T.bare.indexOf('[', p), V = /^\s*\[/.test(T.bare.slice(p, q)) ? pieces(T.bare, s + 1) : null; return V && V.list.length ? word(T.code.slice(...V.list[0])) : null; }) : [null];
    C.set(key, vals.includes(null) ? null : vals);
  }
  return C;
}
export function declared(sets) {
  const T = read(sets), views = new Map(), controls = new Map(), params = new Map(), anchors = new Map();
  for (const [k, at] of setsOf(T)) {
    const names = n => { const i = at ? written(T, at, n) : -1, F = i >= 0 ? fields(T, i) : null; return F && [...F.keys()]; };
    views.set(k, names('cam'));
    params.set(k, names('params'));
    // (a set may find a place by itself, point(at): then any name may be one)
    anchors.set(k, at && !/(?<![\w$])point(?![\w$])/.test(T.bare.slice(...at)) ? names('anchors') : null);
    const i = at ? written(T, at, 'controls') : -1, C = i >= 0 ? ctlList(T, i) : null;
    if (C && hits(CHANGED.options, T.bare.slice(...at))) for (const c of C.keys()) C.set(c, null);
    controls.set(k, C);
  }
  return { views, controls, params, anchors };
}
// ---- the story's own files, as written: [{ file, code, bare }], and what they make of the engine's lookups
export function ownFiles(src) {
  const out = [];
  for (const d of ['engine', 'sets']) {
    const dir = path.join(src, d);
    if (fs.existsSync(dir)) for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.js')).sort()) { const { code, bare } = strip(fs.readFileSync(path.join(dir, f), 'utf8')); out.push({ file: `src/${d}/${f}`, code, bare }); }
  }
  return out;
}
const engineOf = files => files.filter(f => f.file.startsWith('src/engine/'));
// a table of the story's by name (const <name> = { ... } in an engine file): undefined where it has none, null where it is not written out,
// or changed later, else { T, F: its fields }
function table(files, name) {
  const E = engineOf(files), at = E.flatMap(T => [...T.bare.matchAll(new RegExp(`(?<![\\w$.])${name}\\s*=(?!=)\\s*`, 'g'))].map(m => [T, m.index + m[0].length]));
  if (!at.length) return undefined;
  const [T, i] = at[0], P = at.length === 1 && T.bare[i] === '{' ? pieces(T.bare, i + 1) : null, F = P && /^\s*(?:[;,]|\n|$)/.test(T.bare.slice(P.end + 1, P.end + 200)) ? fields(T, i + 1) : null;
  const re = changed(`(?<![\\w$.])${name}`);
  return F && E.every(f => [...f.bare.matchAll(re)].every(m => f === T && m.index + m[0].length <= i)) ? { T, F } : null;
}
// what a function of the story's own must do to mean what the engine's of that name does (tools/engine/e3_story.js, e4_explore.js): one
// that does not is a lookup of another kind, and its calls are left alone
const MEANS = {
  view: /\(\s*(\w+)\s*,\s*(\w+)\b[\s\S]*\.sets\[\1\]\.cam\b/, cam: /\(\s*\w+\s*,\s*(\w+)\s*,\s*(\w+)\b[\s\S]*\bview\(\s*\1\s*,\s*\2\s*\)/,
  showView: /'view'|\bviewKey\(/, viewIs: /'view'|\bviewKey\(/, setCtl: /\.options\.some\(/, sceneCtl: /\bsetCtl\(/, ctlOf: /\b(?:ctlsOf|allCtl)\(|\.controls\b/,
};
const declares = (T, n) => [...T.bare.matchAll(new RegExp(`(?<![\\w$.])(?:function\\*?\\s+${n}\\s*(?=\\()|(?:const|let|var)\\s+${n}\\s*=(?!=))`, 'g'))].map(m => T.code.slice(m.index, endOf(T.bare, m.index + m[0].length)));
// (whether the call n means the engine's in the file f: in its own functions too)
const means = (files, n, f) => files.every(g => (g !== f && !g.file.startsWith('src/engine/')) || declares(g, n).every(d => MEANS[n].test(d)));
// what is known of the sets once the story's own files have had their say: { views, controls, params } as declared(), and viewKey(set):
// the control showView and viewIs read, or null
function known(sets, files) {
  const D = declared(sets), T = read(sets), at = setsOf(T), all = m => { for (const k of m.keys()) m.set(k, null); };
  // (changed from outside the set: GL.sets.<name>.cam.<view> = ... is that set's, any other could be every set's)
  const inside = i => at.some(([, r]) => r && i >= r[0] && i < r[1]);
  for (const [n, M] of [['cam', D.views], ['controls', D.controls], ['params', D.params], ['anchors', D.anchors], ['options', null]]) for (const [X, sure] of [[T, inside], ...engineOf(files).map(f => [f, () => false])]) {
    const said = [...X.bare.matchAll(CHANGED[n])].filter(m => !sure(m.index)).map(m => (/(?:\bsets|\bSETS)\.([\w$]+)\s*$/.exec(X.bare.slice(0, m.index)) || [])[1]);
    if (n !== 'options') for (const m of X.code.matchAll(new RegExp(`\\bdefineProperty\\([^()]*?(['"])${n}\\1`, 'g'))) if (!sure(m.index)) said.push(undefined);
    for (const k of said) if (!M) for (const C of D.controls.values()) { if (C) all(C); } else if (k) M.set(k, null); else all(M);
  }
  // (the story's own list of a scene's controls: a filter of its sets' leaves only some out; any other may add)
  if (engineOf(files).some(f => ['ctlsOf', 'allCtl'].some(n => declares(f, n).some(d => !/\.controls\b|\b(?:ctlsOf|allCtl)\(/.test(d) || /\bconcat\b|\bpush\b|\.\.\./.test(d))))) all(D.controls);
  const OWN = table(files, 'OWN_CTL');
  if (OWN === null) all(D.controls);
  else if (OWN) for (const [k, [a, b]] of OWN.F) { const i = OWN.T.bare.indexOf('[', a), L = /^\s*\[/.test(OWN.T.bare.slice(a, b)) ? ctlList(OWN.T, i + 1) : null, C = D.controls.get(k); D.controls.set(k, L && C ? new Map([...C, ...L]) : null); }
  const MORE = table(files, 'DEF_MORE');
  if (MORE === null || engineOf(files).some(f => hits(changed('(?<![\\w$.])DEF'), f.bare))) all(D.params);
  else if (MORE) for (const [k, P] of D.params) if (P) D.params.set(k, [...P, ...MORE.F.keys()].filter(n => P.includes(n) || n.startsWith(k + '_')));
  const VK = table(files, 'VIEW_KEY');
  return { ...D, viewKey: k => (VK === undefined ? 'view' : VK === null ? null : VK.F.has(k) ? word(VK.T.code.slice(...VK.F.get(k))) : 'view') };
}
// ---- the calls that name a view or a control in words, and which of their arguments do (set, key: a control's; v: its value; view)
const CALLS = { cam: { set: 1, view: 2 }, view: { set: 0, view: 1 }, showView: { set: 0, opt: 1 }, viewIs: { set: 0, opt: 1 }, setCtl: { set: 0, key: 1, v: 2 }, sceneCtl: { set: 0, key: 1, v: 2 }, ctlOf: { set: 0, key: 1 } };
export function named(src, tld, files = ownFiles(src)) {
  const out = [];
  for (const f of files) {
    const { file, code, bare } = f, sure = {};
    for (const m of bare.matchAll(/(?<![\w$.])(cam|view|showView|viewIs|setCtl|sceneCtl|ctlOf)\(/g)) {
      const n = m[1], A = CALLS[n], P = pieces(bare, m.index + m[0].length), w = i => (P && P.list[i] ? word(code.slice(...P.list[i])) : null), set = w(A.set);
      if (!set || /\bfunction\*?\s*$/.test(bare.slice(Math.max(0, m.index - 12), m.index))) continue;   // (its own declaration)
      if (sure[n] === undefined) sure[n] = means(files, n, f) && (n !== 'sceneCtl' || means(files, 'setCtl', f));
      if (!sure[n]) continue;
      const at = { file, line: lineOf(code, m.index), call: oneLine(code.slice(m.index, P.end + 1)) };
      if (w(A.view)) out.push({ what: 'view', set, name: w(A.view), ...at });
      if (w(A.opt)) out.push({ what: 'value', set, key: 'view', own: true, name: w(A.opt), ...at });   // (own: the control the story's VIEW_KEY puts in its place)
      if (w(A.key)) out.push({ what: 'control', set, name: w(A.key), ...at });
      if (w(A.key) && w(A.v)) out.push({ what: 'value', set, key: w(A.key), name: w(A.v), ...at });
    }
    // (a pane row of a set's control: { ctl: ['<set>', '<key>'] })
    if (file.startsWith('src/engine/')) for (const m of bare.matchAll(/(?<=[{,]\s*)ctl\s*:\s*\[/g)) {
      const P = pieces(bare, m.index + m[0].length), [k, c, more] = P ? P.list.map(x => word(code.slice(...x))) : [];
      if (k && c && more === undefined) out.push({ what: 'control', set: k, name: c, file, line: lineOf(code, m.index), call: oneLine(code.slice(m.index, P.end + 1)) });
    }
  }
  // (the timeline's data: a camera event's view, a label's and a sound's place, at the line of the file that writes it)
  if (tld && Array.isArray(tld.ev)) {
    const at = lineIn(src);
    for (const e of tld.ev) if (e && e.what === 'cam' && typeof e.view === 'string') out.push({ what: 'view', set: e.set, name: e.view, file: 'src/timeline.json', line: at(e.t, e.view, e.set), call: `the camera at ${e.t} s` });
      else if (e && (e.what === 'label' || e.what === 'cue') && typeof e.set === 'string' && typeof e.at === 'string') out.push({ what: 'place', set: e.set, name: e.at, file: 'src/timeline.json', line: at(e.t, e.at, e.set), call: `the ${e.what === 'cue' ? `sound ${e.name}` : 'label'} at ${e.t} s` });
  }
  return out;
}
// the line of src/timeline.json that writes the event at t which names these words: 0, none
function lineIn(src) {
  const f = path.join(src, 'timeline.json'), lines = fs.existsSync(f) ? fs.readFileSync(f, 'utf8').split('\n') : [];
  return (t, ...words) => lines.findIndex(l => new RegExp(`"t":\\s*${String(t).replace('.', '\\.')}\\s*,`).test(l) && words.every(w => l.includes(JSON.stringify(w)))) + 1;
}
const place = (pre, n) => `${pre}${n.file}${n.line ? ':' + n.line : ''}`;
// what is wrong with one named thing n, given the names there are (views, controls, places: a set's, or null and undefined where not
// known): '' or the message without its place. The build and the load check say it in the same words
export function wrong(n, views, controls, places) {
  const say = (kind, list, none) => { const g = nearest(n.name, list); return `${g ? ` (did you mean '${g}'?)` : ''}: ${list.length ? `${kind} ${list.join(', ')}` : none}`; };
  if (n.what === 'view') return views && !views.includes(n.name) ? `${n.call} names the view '${n.name}' of the set ${n.set}, which has none of that name${say('its views (cam) are', views, 'it declares no cam')}. The camera would show the set's default view without a word: write one of these, or add '${n.name}' to the set's cam` : '';
  if (n.what === 'place') return places && !places.includes(n.name) ? `${n.call} names the place '${n.name}' of the set ${n.set}, which has none of that name${say('its places (anchors) are', places, 'it has no anchors')}. It would be at the set's middle without a word: write one of these, or add '${n.name}' to the set's anchors` : '';
  if (!controls) return '';
  const keys = [...controls.keys()];
  if (n.what === 'control') return controls.has(n.name) ? '' : `${n.call} names the control '${n.name}' of the set ${n.set}, which has none of that name${say('its controls are', keys, 'it has no controls')}. Nothing would happen: write one of these, or add it to the set's controls`;
  const vals = controls.get(n.key);
  return vals && !vals.includes(n.name) ? `${n.call} names the value '${n.name}' of ${n.set}'s control ${n.key}, which offers none of that name${say('its values are', vals, 'it has no options')}. Nothing would happen: write one of these, or add it to the control's options` : '';
}
// faults known and not yet mended, by package and by a piece of their message, { muscle: ["names the view 'home'"] }: the build says
// them as a warning until they are (an entry whose fault is gone is told of too, so the list only shrinks). None now
export const NAME_TODO = {};
// the build's own call: { out: what it refuses, warn: what it says }
export function namesOf(key, src, sets, tld) {
  const script = scriptFaults(src, sets, tld), all = [...nameFaults(src, sets, tld), ...script.out], todo = NAME_TODO[key] || [], known = m => todo.some(t => m.includes(t));
  return { out: all.filter(m => !known(m)), warn: [...all.filter(known), ...script.warn, ...todo.filter(t => !all.some(m => m.includes(t))).map(t => `NAME_TODO in tools/engine/names.mjs still lists "${t}", which is mended: take the entry out`)] };
}
// ---- what the build refuses
export function nameFaults(src, sets, tld, pre = '') {
  const files = ownFiles(src), D = known(sets, files), out = [];
  for (const n of named(src, tld, files)) {
    const key = n.own ? D.viewKey(n.set) : n.key;
    const w = key === null ? '' : wrong({ ...n, key }, D.views.get(n.set), D.controls.get(n.set), D.anchors.get(n.set));
    if (w) out.push(`${place(pre, n)}: ${w}`);
  }
  out.push(...unread(src, sets, tld, files, D).map(n => `${place(pre, n)}: ${n.text}`));
  // (a param named anywhere else in the story's code is read by something of its own)
  const P = drivenParams(files), said = n => files.reduce((s, f) => s + (f.code.match(new RegExp(`(?<![\\w$])${n}(?![\\w$])`, 'g')) || []).length, 0);
  for (const p of P) {
    const have = D.params.get(p.set);
    if (have && p.name !== p.set + '_a' && !have.includes(p.name) && said(p.name) <= P.filter(q => q.name === p.name).length) out.push(`${place(pre, p)}: ${noParam(p.how, p.name, p.set, have)}`);
  }
  return [...new Set(out)];
}
// ---- what a story takes by name from its script (sets/way.js, written by tools/story/score.mjs), from its words (text.json) and from the engine
// A mark or a stop the script gives no more would be undefined somewhere in the engine; words that are not there show as their key; a param read that no set has is NaN in the picture;
// a function whose name is a letter off one the engine asks for is never called. out: refused, warn: said (what the text alone cannot say for sure)
export function scriptFaults(src, sets = '', tld = null, files = ownFiles(src), D = known(sets, files)) {
  const out = [], warn = [], file = f => { try { return fs.readFileSync(path.join(src, f), 'utf8'); } catch (e) { return ''; } }, words = (t => { try { return JSON.parse(t).strings || null; } catch (e) { return null; } })(file('text.json'));
  const way = file('sets/way.js'), made = way.startsWith('// Written by node tools/story/score.mjs'), given = n => { const m = new RegExp(`^const ${n} = (\\{.*\\});$`, 'm').exec(way); return m ? JSON.parse(m[1]) : {}; };
  const G = { MARK: given('MARK'), STOPS: given('STOPS') }, mine = files.filter(f => f.file !== 'src/sets/way.js'), where = (f, i) => `${f.file}:${lineOf(f.code, i)}`, like = (n, list) => { const g = nearest(n, list); return g ? ` (did you mean ${g}?)` : ''; };
  // the declaration of n among the story's files: [file, from, to, where its value begins], or null
  const declOf = n => { for (const f of mine) { const m = new RegExp(`(?<![\\w$.])(?:function\\*?\\s+${n}\\s*(?=\\()|${n}\\s*=(?![=>])\\s*)`).exec(f.bare); if (m) return [f, m.index, endOf(f.bare, m.index + m[0].length), m.index + m[0].length]; } return null; };
  // the list a piece of code is, or names: [[file, from, to] of each entry], null where it is not written out
  const listAt = (f, a, b) => {
    const t = f.bare.slice(a, b), n = /^\s*([A-Za-z_][\w]*)\s*$/.exec(t); if (n) { const d = declOf(n[1]); return d && d[0].bare[d[3]] === '[' ? listAt(d[0], d[3], d[2]) : null; }
    const i = a + /^\s*/.exec(t)[0].length, P = f.bare[i] === '[' ? pieces(f.bare, i + 1) : null; return P && P.list.map(([x, y]) => [f, x, y]);
  };
  // each entry's first word, of [['cell', ...], ...]: [word, file, place]
  const firsts = L => (L || []).flatMap(([f, x, y]) => { const E = listAt(f, x, y), w = E && E.length ? word(E[0][0].code.slice(E[0][1], E[0][2])) : null; return w ? [[w, f, E[0][1]]] : []; });
  const needWords = (pre, w, at, how) => { if (words && !words[pre + w]) out.push(`${at}: ${how}, and src/text.json has no "${pre}${w}"${like(w, Object.keys(words).filter(k => k.startsWith(pre) && !k.endsWith('.is')).map(k => k.slice(pre.length)))}: it would show as its key. Write the words there, or the right name here`); };
  // marks and stops
  const hand = mine.some(f => /(?<![\w$.])wayHand\(/.test(f.bare));   // (without any stop: said once, below)
  if (made) for (const f of mine) {
    const ask = (from, n, i) => { if (n in G[from] || n in {}) return; const all = Object.keys(G[from]); if (from === 'STOPS' && !all.length && hand) return; out.push(`${where(f, i)} goes by ${from}.${n}, but src/script.mjs gives no ${from === 'MARK' ? 'mark' : 'stop'} of that name${like(n, all)} (it has: ${all.join(', ') || 'none'})`); };
    for (const m of f.code.matchAll(/(?<![\w.$])(MARK|STOPS)\s*(?:\??\.\s*([\w$]+)|\[\s*(['"])([^'"\n]+)\3\s*\])/g)) if (f.bare.startsWith(m[1], m.index)) ask(m[1], m[2] || m[4], m.index);
    for (const m of f.bare.matchAll(/\{([^{}]*)\}\s*=\s*(MARK|STOPS)(?![\w$.[])/g)) for (const x of m[1].matchAll(/(?:^|,)\s*([\w$]+)/g)) ask(m[2], x[1], m.index + 1 + x.index + x[0].length - x[1].length);
  }
  // the lines panelSays speaks of, there or in a list of its own that it names
  const says = declOf('panelSays');
  if (says && words) {
    const chapters = new Set(((tld && tld.chapters) || []).map(c => c.key)), lines = Object.keys(words).filter(k => chapters.has(k.split('.')[0]) && !k.endsWith('.say')), seen = new Set(['panelSays']), todo = [says];
    for (let d; (d = todo.shift());) {
      const [f, a, b] = d;
      for (const m of f.code.slice(a, b).matchAll(/(['"])([a-z][\w-]*\.[\w-]+)\1/g)) if (!words[m[2]] && (d === says || chapters.has(m[2].split('.')[0]) || nearest(m[2], lines))) out.push(`${where(f, a + m.index)}: panelSays speaks of the line ${m[2]}, which src/script.mjs does not have${like(m[2], lines)}`);
      for (const m of f.bare.slice(a, b).matchAll(/(?<![\w$.])[A-Za-z_]\w*/g)) if (!seen.has(m[0])) { seen.add(m[0]); const e = declOf(m[0]); if (e && e[0].file !== 'src/sets/data.js') todo.push(e); }
    }
  }
  // a number written out, or worked out from marks and stops: MARK.dive + 1.2; undefined where the text alone does not say it
  const valueOf = t => { const x = t.replace(/(?<![\w.$])(MARK|STOPS)\.([\w$]+)/g, (m, o, n) => (n in G[o] ? `(${G[o][n]})` : 'x')).trim(); if (!x || !/^(?:[\d.]+(?:e[-+]?\d+)?|[-+*/()\s])+$/i.test(x)) return undefined; try { const v = Function(`return (${x});`)(); return Number.isFinite(v) ? v : undefined; } catch (e) { return undefined; } };
  const nums = (f, L) => L.map(([x, y]) => valueOf(f.code.slice(x, y))), ends = tld && tld.chapters && tld.chapters.length ? tld.chapters[tld.chapters.length - 1].b : Infinity, s1 = x => +x.toFixed(2);
  const window = (a, b, at, what) => { if (a === undefined || b === undefined) return; if (b <= a) out.push(`${at}: ${what} from ${s1(a)} to ${s1(b)} s: never, since the second moment must be the later one`); else if (a >= ends) out.push(`${at}: ${what} from ${s1(a)} s on: never, since the story ends at ${s1(ends)} s`); };
  // what the script's way names and the file that makes the way does not give; a way for explore mode without a stop
  { const N = /^const WAY = \(\{ ([^}]*) \}\) =>/m.exec(way), uses = N && made ? N[1].split(',').map(x => x.trim()).filter(Boolean) : [];
    if (uses.length) for (const f of mine) for (const m of f.bare.matchAll(/(?<![\w$.])WAY\(\s*\{/g)) { const F = fields(f, m.index + m[0].length); if (!F || /\.\.\./.test(f.bare.slice(m.index, endOf(f.bare, m.index + m[0].length)))) continue; for (const n of uses) if (!F.has(n)) out.push(`${where(f, m.index)} makes the way of the view without ${n}, which src/script.mjs names (way: { names })${like(n, [...F.keys()])}: give it its place in metres there, WAY({ ..., ${n}: [x, y, z] })`); }
    if (made && !Object.keys(G.STOPS).length) for (const f of mine) for (const m of f.bare.matchAll(/(?<![\w$.])wayHand\(/g)) out.push(`${where(f, m.index)}: explore mode's way goes from stop to stop, and src/script.mjs gives none: [2, 'stop', '<name>'] on the line where each place is reached, and its words, ctl.<name>, in src/text.json`); }
  // a level shown at no time
  for (const f of mine) for (const m of f.bare.matchAll(/(?<![\w$.])when\s*:\s*(?=\[)/g)) for (const [g, x, y] of listAt(f, m.index + m[0].length, endOf(f.bare, m.index + m[0].length)) || []) { const E = listAt(g, x, y); if (E && E.length > 1) window(...nums(g, E.slice(0, 2).map(e => e.slice(1))), where(g, x + /^\s*/.exec(g.bare.slice(x, y))[0].length), 'this level shows'); }
  // the words of the ruler (its marks, how fast time runs), of a scene's labels and of explore mode's chips
  for (const f of mine) {
    for (const m of f.bare.matchAll(/(?<![\w$.])wayRuler\(/g)) {
      const A = pieces(f.bare, m.index + m[0].length), o = A && A.list[1], F = o && /^\s*\{/.test(f.bare.slice(...o)) ? fields(f, f.bare.indexOf('{', o[0]) + 1) : null; if (!F) continue;
      if (F.has('marks')) for (const [w, g, i] of firsts(listAt(f, ...F.get('marks')))) needWords('mark.', w, where(g, i), `the ruler has a mark '${w}'`);
      // (a thing on the ladder needs a size, and one between its two ends, or a little over them)
      if (F.has('marks')) for (const [g, x, y] of listAt(f, ...F.get('marks')) || []) {
        const E = listAt(g, x, y); if (!E || E.length < 2) continue; const m1 = valueOf(g.code.slice(E[1][1], E[1][2])), end1 = (n, d) => (F.has(n) ? valueOf(f.code.slice(...F.get(n))) : d), top = end1('top', 7), bot = end1('bot', -9), w = word(g.code.slice(E[0][1], E[0][2])), l = Math.log10(m1); if (m1 === undefined || top === undefined || bot === undefined) continue;
        if (!(m1 > 0)) out.push(`${where(g, E[1][1])}: the ruler's mark '${w}' is ${m1} m long: its size in metres belongs there`); else if (l > top + .5 || l < bot - .5) out.push(`${where(g, E[1][1])}: the ruler's mark '${w}', ${m1} m, is off the ladder, which goes from 10^${top} to 10^${bot} m: another thing, or another end (${l > top ? 'top' : 'bot'}: ${l > top ? Math.ceil(l) : Math.floor(l)})`);
      }
      if (made && F.has('tempo') && /^\s*TEMPO\s*$/.test(f.bare.slice(...F.get('tempo')))) for (const x of new Map([...((/^const TEMPO = (.*);$/m.exec(way) || [])[1] || '').matchAll(/\[([\d.-]+), '([^']+)'\]/g)].reverse().map(x => [x[2], x[1]]))) needWords('pace.', x[0], 'src/script.mjs', `from ${x[1]} s on it says how fast time runs, '${x[0]}'`);
    }
    for (const m of f.bare.matchAll(/(?<![\w$.])([A-Za-z_]\w*)\.names\(/g)) {
      const d = declOf(m[1]), A = d && /^wayPath\(/.test(d[0].bare.slice(d[3], d[2])) ? pieces(f.bare, m.index + m[0].length) : null; if (!A || !A.list[1]) continue;
      for (const [w, g, i] of firsts(listAt(f, ...A.list[1]))) needWords('lbl.', w, where(g, i), `the scene has a label '${w}'`);
      for (const [g, x, y] of listAt(f, ...A.list[1]) || []) { const E = listAt(g, x, y); if (E && E.length > 3) window(...nums(g, E.slice(2, 4).map(e => e.slice(1))), where(g, E[2][1] + /^\s*/.exec(g.bare.slice(E[2][1], E[2][2]))[0].length), `the label ${word(g.code.slice(E[0][1], E[0][2])) || (g.code.slice(E[0][1], E[0][2])).trim().slice(0, 30)} shows`); }
    }
    for (const m of f.bare.matchAll(/(?<![\w$.])([A-Za-z_]\w*)\s*=\s*wayHand\(/g)) if (made && mine.some(g => new RegExp(`(?<![\\w$.])${m[1]}\\.stops(?![\\w$])`).test(g.bare))) for (const k of Object.keys(G.STOPS)) needWords('ctl.', k, 'src/script.mjs', `it has a stop '${k}', a chip in explore mode (${m[1]}.stops)`);
  }
  // a param read, S.<set>_<name>, that its set has not and nothing gives (S, the params of the moment; another object's names may be anything)
  const code = [read(sets).code, ...files.map(f => f.code)].join('\n'), sent = new Set([...((tld && tld.ev) || []).map(e => e && e.on), ...Object.keys((tld && tld.start) || {})]), told = new Set();
  for (const f of mine) for (const m of f.bare.matchAll(/(?<![\w$.])(XS|S)\.([a-z][a-z0-9]*_\w+)(?![\w$])(?!\s*(?:[-+*/]|\*\*|\|\||&&|\?\?)?=(?!=))/g)) {
    const p = m[2], of = [...D.params.keys()].filter(k => p.startsWith(k + '_')).sort((a, b) => b.length - a.length)[0], have = of && D.params.get(of), rest = of && p.slice(of.length); if (!have || rest === '_a' || have.includes(p) || sent.has(p) || told.has(f.file + p)) continue;
    told.add(f.file + p); if (new RegExp(`(?<![\\w$])${p}['"]?\\s*(?::|[-+*/|&?]*=(?!=))|(['"\`])${p}\\1|(['"\`}])${rest}['"\`]`).test(code)) continue;
    out.push(`${where(f, m.index)} reads ${m[1]}.${p}, which the set ${of} has no param of${like(p, have)} (its params are ${have.join(', ') || 'none'}) and nothing gives: it would be no number. Write one of these, or add ${p} to the set's params`);
  }
  // a function or a value whose name is nearly one the engine asks for, and which nobody calls
  const asked = [...Object.values(HOOKS).flatMap(o => Object.keys(o)), ...Object.keys(STATED)], times = n => mine.reduce((s, f) => s + (f.bare.match(new RegExp(`(?<![\\w$])${n}(?![\\w$])`, 'g')) || []).length, 0);
  for (const f of mine) for (const m of f.bare.matchAll(/^(?:(?:async )?function\*? |const |let |var )([A-Za-z_]\w*)\s*(?=[=(])/gm)) {
    const n = m[1], g = asked.includes(n) ? '' : nearest(n, asked); if (!g || times(n) > 1 || new RegExp(`(?<![\\w$])${n}(?![\\w$])`).test(engineText())) continue;
    if (slips(n.toLowerCase(), g.toLowerCase()) < 2) out.push(`${where(f, m.index)}: ${n} is called by nobody: the name the engine asks for is ${g} (did you mean that?). Write it so, or take ${n} out`);
    else if (slips(n.toLowerCase(), g.toLowerCase()) === 2) warn.push(`${where(f, m.index)}: ${n} is used nowhere; the engine asks a story for ${g}, if that is what it should be`);
  }
  return { out: [...new Set(out)], warn: [...new Set(warn)] };
}
// ---- the params the timeline moves, or starts with, that nothing can read: no set declares one of that name, and it stands nowhere in the story's code or the
// engine's (its comments left out), whole or put together from a set's name and '_<rest>'. Of a set whose params are not known for sure nothing is said
let ENGINE = null;
const engineText = () => (ENGINE = ENGINE || (d => fs.readdirSync(d).filter(f => /^e\d\w*\.js$/.test(f)).map(f => strip(fs.readFileSync(path.join(d, f), 'utf8')).code).join('\n'))(path.dirname(fileURLToPath(import.meta.url))));
export function unread(src, sets, tld, files = ownFiles(src), D = known(sets, files)) {
  if (!tld || !Array.isArray(tld.ev)) return [];
  const names = [...D.params.keys()], all = [...D.params.values()].flatMap(p => p || []), at = lineIn(src), out = [], done = new Set();
  const code = [read(sets).code.replace(/^const (?:TIMELINE|TEXT) = .*$/gm, ''), ...files.map(f => f.code), engineText()].join('\n');
  for (const e of [...tld.ev.filter(e => e && ['ramp', 'jump', 'key'].includes(e.what)), ...Object.keys(tld.start || {}).map(on => ({ on, what: 'start' }))]) {
    const p = e.on; if (typeof p !== 'string' || done.has(p) || all.includes(p)) continue; done.add(p);
    const of = names.filter(k => p.startsWith(k + '_')).sort((a, b) => b.length - a.length)[0], rest = p.slice(of ? of.length : p.lastIndexOf('_')), word = x => x.replace(/\$/g, '\\$');
    if (rest === '_a' && of || of && !D.params.get(of) || new RegExp(`(?<![\\w$])${word(p)}(?![\\w$])`).test(code) || rest !== '_a' && rest.length > 1 && new RegExp(`(?<![\\w$])${word(rest)}(?:['"\`]|(?![\\w$]))`).test(code)) continue;
    const s = of || nearest(p.slice(0, p.length - rest.length), names), g = nearest(p, all) || (s && nearest(s + rest, D.params.get(s) || []));
    out.push({ file: 'src/timeline.json', line: e.what === 'start' ? 0 : at(e.t, p), text: `${e.what === 'start' ? `"start" gives ${p} a value` : `the timeline moves ${p} at ${e.t} s`}, which no set has as a param and nothing in the story's code reads${g ? ` (did you mean ${g}?)` : ''}${of ? `: the params of ${of} are ${D.params.get(of).join(', ') || 'none'}` : ''}. Nothing in the picture would follow: write the param's name, or add ${p} to a set's params` });
  }
  return out;
}
export const noParam = (how, name, set, have) => { const g = nearest(name, have); return `${how} drives ${name}, which the set ${set} has no param of${g ? ` (did you mean ${g}?)` : ''}: its params are ${have.join(', ') || 'none'}. The control would move and nothing in the picture would follow: write one of these, or add ${name} to the set's params and read it in its update`; };
// the params the explore mode's controls drive: XDEF's param (a string, or the names a function gives) and exploreMore's
// tg.<set>_<param> = ..., each with its place
function drivenParams(files) {
  const out = [];
  for (const { file, code, bare } of engineOf(files)) {
    const add = (name, i, how) => { const set = /^([a-z][a-z0-9]*)_\w+$/.exec(name); if (set) out.push({ name, set: set[1], file, line: lineOf(code, i), how }); };
    const X = /^const XDEF = \{/m.exec(bare), XP = X && pieces(bare, X.index + X[0].length);
    for (const [a, b] of XP ? XP.list : []) {
      const key = (/^\s*(['"]?)([\w$ ]+)\1\s*:\s*(?=\{)/.exec(code.slice(a, b)) || [])[2], E = key && pieces(bare, bare.indexOf('{', a) + 1), q = E && E.list.find(x => /^\s*param\s*:/.test(bare.slice(...x)));
      if (!q) continue;
      const at = [bare.indexOf(':', q[0]) + 1, q[1]];
      // (the value: a string, or the keys of what its function gives)
      const s = word(code.slice(...at)), from = at[0] + /^\s*/.exec(bare.slice(...at))[0].length;
      if (s) add(s, from, `XDEF's ${key} (param)`);
      else for (const q of bare.slice(...at).matchAll(/(?<=[{,]\s*)([a-z][a-z0-9]*_\w+)\s*:/g)) add(q[1], at[0] + q.index, `XDEF's ${key} (param)`);
    }
    const M = /(?:^|\n)(?:function exploreMore\s*\(\s*([\w$]+)[^)]*\)\s*\{|const exploreMore = \(?\s*([\w$]+)[^=]*=>\s*\{)/.exec(bare), MP = M ? pieces(bare, M.index + M[0].length) : null;
    if (MP) { const body = M.index + M[0].length, tg = M[1] || M[2]; for (const q of bare.slice(body, MP.end).matchAll(new RegExp(`(?<![\\w$.])${tg.replace(/\$/g, '\\$')}\\.([a-z][a-z0-9]*_\\w+)\\s*=(?!=)`, 'g'))) add(q[1], body + q.index, 'exploreMore'); }
  }
  return out;
}
// ---- the sets nothing shows (a warning: a set kept for a later chapter is the author's to keep)
// shown: the timeline fades it in, SCENES opens it, or any text of the story but its own file names its fade (<set>_a), or,
// in a story that shows sets in code (no timeline data, or a fade's name put together, k + '_a'), its name in quotes
export function unshown(src, sets, tld, pre = '') {
  const files = ownFiles(src), E = engineOf(files), out = [], T = read(sets), at = setsOf(T), ev = tld && Array.isArray(tld.ev) ? tld.ev : [];
  const list = n => { for (const f of files) { const m = new RegExp(`(?<![\\w$.])(?:const|let|var)\\s+${n}\\s*=\\s*\\[`).exec(f.bare), P = m && pieces(f.bare, m.index + m[0].length); if (P) return P.list.map(x => f.code.slice(...x)); } return null; };
  const SC = list('SCENES'), scenes = new Set((SC || []).map(s => (/^\s*\[\s*(['"])([\w-]+)\1/.exec(s) || [])[2]));
  // (a story that lists its sets itself builds those alone: SET_ORDER, in its engine files or its sets)
  const SO = list('SET_ORDER'), order = SO && new Set(SO.map(word));
  // (a film that moves through one world shows its sets by the way itself, way.js: known only once it runs)
  const way = isFilm(src) || E.some(f => /(?<![\w$.])(?:TRIP|wayStep)\b/.test(f.bare));
  const readable = !!tld && Array.isArray(tld.ev) && !!SC && !scenes.has(undefined) && !E.some(f => /\+\s*(['"])_a\1|\}_a`/.test(f.code));
  for (const [k, r, begins] of at) {
    if (order && !order.has(k)) continue;
    const def = new RegExp(`(?<![\\w$.])SETS\\.${k}\\s*=(?!=)`), f = files.find(f => def.test(f.bare));
    const say = (how, show) => out.push({ set: k, run: way, text: `${pre}${f ? `${f.file}:${lineOf(f.code, f.bare.search(def))}` : 'src/build.mjs'}: the set ${k} is never shown: ${how}. ${show}, or take it out of src/build.mjs's list: it is built all the same, which costs every load` });
    if (way) { say('at no moment of the story, played through, and in no scene of explore mode was it on show', 'Show it on the way (TRIP), or in a scene (SCENES)'); continue; }
    if (scenes.has(k) || ev.some(e => e && ((e.on === k && e.what === 'show') || (e.on === k + '_a' && [e.v, e.to, e.from].some(x => x === undefined || typeof x === 'string' || x > 0))))) continue;
    if (tld && tld.start && tld.start[k + '_a']) continue;
    // (every text but the set's own and the timeline's line: another set's, a helper's, the engine files')
    const rest = [r ? T.code.slice(0, begins) + T.code.slice(r[1]) : T.code, ...E.map(f => f.code)].join('\n').replace(/^const (?:TIMELINE|TEXT) = .*$/gm, '');
    if (new RegExp(`(?<![\\w$])(?:${k}_a|SETS\\.${k})(?![\\w$])(?!\\.\\w+\\s*=(?!=))`).test(rest) || (!readable && new RegExp(`(['"])${k}\\1`).test(rest))) continue;
    say(`no show event of the timeline fades it in (${k}_a), and no scene of explore mode (SCENES) opens it`, `Show it ({ "t": ..., "on": "${k}", "what": "show" } in src/timeline.json, or an entry in SCENES)`);
  }
  return out;
}
