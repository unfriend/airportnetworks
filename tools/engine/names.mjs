// The names a story writes in words and the app looks up without a word when they are wrong (25 December 2026): a set's
// view (view() falls back to the set's default view), a control and its value (setCtl leaves an unknown one, a pane row of
// an unknown control is empty), a param an XDEF control or exploreMore drives (nothing reads it), and a set of the build's
// list that nothing ever shows. Read off the sources, each with its file and line, nothing run; the same calls are asked
// again of the running story by node tools/packages/check.mjs <package> --load, which knows every set's views and controls,
// also those a set works out in code.
//   namesOf(key, src, sets, tld)   the build's own call: { out: refused, warn: said }
//   nameFaults(src, sets, tld)   what is wrong: [one message each]; sets: the sets' text as
//                                the build pastes it, tld: src/timeline.json's data (or null)
//   unshown(src, sets, tld)      the sets nothing shows, { set, text } each: a warning (tools/packages/check.mjs)
//   named(src, tld)              every view, control and value the story names in words: [{ what, set, name, key, file, line, call }]
//   declared(sets)               what the sets' text declares: { views, controls, params }, each a Map(set -> names, or null
//                                where the text does not write them all out: those the build leaves to the run)
//   nearest(name, list)          the name of the list a misspelt one is closest to, or ''
// A name given by a variable, a set whose text is not found, and a list a set works out in code are left alone: no false refusal.
import fs from 'fs';
import path from 'path';

// a text with its comments blanked (strings, template literals and regular expressions kept, so an index and a line mean
// the same in both)
export function bare(t) {
  let out = '', last = '';
  const blank = s => s.replace(/[^\n]/g, ' ');
  for (let i = 0; i < t.length;) {
    const c = t[i], d = t[i + 1];
    if (c === '/' && d === '/') { const e = t.indexOf('\n', i), s = e < 0 ? t.length : e; out += blank(t.slice(i, s)); i = s; continue; }
    if (c === '/' && d === '*') { const e = t.indexOf('*/', i + 2), s = e < 0 ? t.length : e + 2; out += blank(t.slice(i, s)); i = s; continue; }
    let j = 0;
    if (c === '"' || c === "'" || c === '`') { for (j = i + 1; j < t.length && t[j] !== c && (c === '`' || t[j] !== '\n'); j++) if (t[j] === '\\') j++; j++; } else if (c === '/' && !/[\w$)\]'"`]/.test(last)) {
      let k = i + 1, cls = false;
      for (; k < t.length && t[k] !== '\n' && (cls || t[k] !== '/'); k++) { if (t[k] === '\\') k++; else if (t[k] === '[') cls = true; else if (t[k] === ']') cls = false; }
      if (t[k] === '/') j = k + 1;
    }
    if (j) { out += t.slice(i, j); last = t[j - 1]; i = j; continue; }
    out += c; i++;
    if (/\S/.test(c)) last = c;
  }
  return out;
}
// from just after an opening bracket: the pieces between commas at its own depth, [[from, to]], and where it closes (null: never)
function pieces(t, i) {
  const out = [];
  let d = 0, from = i;
  for (; i < t.length; i++) {
    const c = t[i];
    if (c === '"' || c === "'" || c === '`') { for (i++; i < t.length && t[i] !== c; i++) if (t[i] === '\\') i++; continue; }
    if ('([{'.includes(c)) d++;
    else if (')]}'.includes(c)) { if (d--) continue; if (t.slice(from, i).trim()) out.push([from, i]); return { list: out, end: i }; } else if (c === ',' && !d) { out.push([from, i]); from = i + 1; }
  }
  return null;
}
const word = s => { const m = /^\s*(['"])([\w-]+)\1\s*$/.exec(s); return m ? m[2] : null; };
const lineOf = (t, i) => t.slice(0, i).split('\n').length;
const oneLine = s => { const t = s.replace(/\s+/g, ' ').trim(); return t.length > 90 ? t.slice(0, 87) + '...' : t; };
export function nearest(name, list) {
  // (two letters swapped count as one slip)
  const dist = (a, b) => { const D = [Array.from({ length: b.length + 1 }, (_, j) => j)]; for (let i = 1; i <= a.length; i++) { const q = D[i] = [i]; for (let j = 1; j <= b.length; j++) { q[j] = Math.min(D[i - 1][j] + 1, q[j - 1] + 1, D[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) q[j] = Math.min(q[j], D[i - 2][j - 2] + 1); } } return D[a.length][b.length]; };
  let best = '', d = Infinity;
  for (const n of list) { const x = dist(String(name).toLowerCase(), String(n).toLowerCase()); if (x < d) { d = x; best = n; } }
  // (a param's set, ring_, is the same in every one of them: only what follows it counts)
  return d <= Math.max(1, Math.floor(String(name).replace(/^[a-z0-9]+_(?=.)/i, '').length / 3)) ? best : '';
}
// the keys an object literal writes out, from just after its {: null where one is not (a spread, a computed key)
function keysOf(t, i) {
  const P = pieces(t, i);
  if (!P) return null;
  const out = [];
  for (const [a, b] of P.list) {
    const m = /^\s*(?:(['"])([\w-]+)\1|([\w$]+))\s*(?=[:,(]|$)/.exec(t.slice(a, b));
    if (!m) return null;
    out.push(m[2] || m[3]);
  }
  return out;
}
// each set's text: from its SETS.<name> = to the next one's (written slim, tools/engine/slim.mjs, or as the sources are)
const SET_AT = /(?<![\w$.])(?=SETS\.[\w$]+\s*=(?!=))/;
const setTexts = sets => bare(sets).split(SET_AT).map(c => [(/^SETS\.([\w$]+)\s*=/.exec(c) || [])[1], c]).filter(x => x[0]);
export function declared(sets) {
  const views = new Map(), controls = new Map(), params = new Map();
  for (const [k, t] of setTexts(sets)) {
    // (one property cam: { ... } or params: { ... } written out; none, several, or one changed later in the text: not read)
    const prop = n => { const all = [...t.matchAll(new RegExp(`(?<![\\w$.])${n}\\s*:\\s*`, 'g'))], m = all[0]; return all.length === 1 && t[m.index + m[0].length] === '{' && !new RegExp(`\\.${n}(?:\\.[\\w$]+|\\[[^\\]]*\\])\\s*=(?!=)|Object\\.assign\\([\\w$.]+\\.${n}\\b`).test(t) ? keysOf(t, m.index + m[0].length + 1) : null; };
    views.set(k, prop('cam'));
    params.set(k, prop('params'));
    // (the controls: a list of { key: '...', options: [['<value>', ...], ...] } written out, each entry whole)
    const cs = [...t.matchAll(/(?<![\w$.])controls\s*[:=]\s*/g)], at = cs.length === 1 ? cs[0].index + cs[0][0].length : -1, P = at >= 0 && t[at] === '[' ? pieces(t, at + 1) : null;
    let C = P ? new Map() : null;
    for (const [a, b] of P ? P.list : []) {
      const e = t.slice(a, b), key = (/(?<![\w$.])key\s*:\s*(['"])([\w-]+)\1/.exec(e) || [])[2], o = /(?<![\w$.])options\s*:\s*\[/.exec(e), O = key && o ? pieces(e, o.index + o[0].length) : null;
      if (!/^\s*\{/.test(e) || !key) { C = null; break; }
      const vals = O ? O.list.map(([x, y]) => (/^\s*\[\s*(['"])([^'"]*)\1/.exec(e.slice(x, y)) || [])[2]) : [undefined];
      C.set(key, vals.includes(undefined) ? null : vals);
    }
    controls.set(k, C);
  }
  return { views, controls, params };
}
// the story's own files, as written: [{ file, text (its comments blanked) }]
export function ownFiles(src) {
  const out = [];
  for (const d of ['engine', 'sets']) {
    const dir = path.join(src, d);
    if (fs.existsSync(dir)) for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.js')).sort()) out.push({ file: `src/${d}/${f}`, text: bare(fs.readFileSync(path.join(dir, f), 'utf8')) });
  }
  return out;
}
// the calls that name a view or a control in words, and which of their arguments do (set, key: a control's; v: its value; view)
const CALLS = { cam: { set: 1, view: 2 }, view: { set: 0, view: 1 }, showView: { set: 0, opt: 1 }, viewIs: { set: 0, opt: 1 }, setCtl: { set: 0, key: 1, v: 2 }, sceneCtl: { set: 0, key: 1, v: 2 }, ctlOf: { set: 0, key: 1 } };
export function named(src, tld, files = ownFiles(src)) {
  const out = [];
  for (const { file, text } of files) {
    for (const m of text.matchAll(/(?<![\w$.])(cam|view|showView|viewIs|setCtl|sceneCtl|ctlOf)\(/g)) {
      if (/\bfunction\s*$/.test(text.slice(Math.max(0, m.index - 12), m.index))) continue;   // (its own declaration)
      const A = CALLS[m[1]], P = pieces(text, m.index + m[0].length), a = P ? P.list.map(([x, y]) => text.slice(x, y)) : [], w = i => (i === undefined || a[i] === undefined ? null : word(a[i]));
      const set = w(A.set), at = { file, line: lineOf(text, m.index), call: P ? oneLine(text.slice(m.index, P.end + 1)) : m[1] + '(...)' };
      if (!set) continue;
      if (w(A.view)) out.push({ what: 'view', set, name: w(A.view), ...at });
      if (w(A.opt)) out.push({ what: 'value', set, key: 'view', name: w(A.opt), ...at });
      if (w(A.key)) out.push({ what: 'control', set, name: w(A.key), ...at });
      if (w(A.key) && w(A.v)) out.push({ what: 'value', set, key: w(A.key), name: w(A.v), ...at });
    }
    // (a pane row of a set's control: { ctl: ['<set>', '<key>'] })
    if (file.startsWith('src/engine/')) for (const m of text.matchAll(/(?<=[{,]\s*)ctl\s*:\s*\[\s*(['"])([\w-]+)\1\s*,\s*(['"])([\w-]+)\3\s*\]/g)) out.push({ what: 'control', set: m[2], name: m[4], file, line: lineOf(text, m.index), call: oneLine(m[0]) });
  }
  // (the timeline's data: a camera event's view, at the line of the file that writes it)
  const tf = path.join(src, 'timeline.json');
  if (tld && Array.isArray(tld.ev)) {
    const lines = fs.existsSync(tf) ? fs.readFileSync(tf, 'utf8').split('\n') : [];
    for (const e of tld.ev) if (e && e.what === 'cam' && typeof e.view === 'string') {
      const i = lines.findIndex(l => new RegExp(`"t":\\s*${String(e.t).replace('.', '\\.')}\\s*,`).test(l) && l.includes(JSON.stringify(e.view)) && l.includes(JSON.stringify(e.set)));
      out.push({ what: 'view', set: e.set, name: e.view, file: 'src/timeline.json', line: i + 1, call: `the camera at ${e.t} s` });
    }
  }
  return out;
}
const place = (pre, n) => `${pre}${n.file}${n.line ? ':' + n.line : ''}`;
// what is wrong with one named thing n, given the names there are (views, controls: a set's, or null and undefined where not
// known): '' or the message without its place. The build and the load check say it in the same words
export function wrong(n, views, controls) {
  const say = (kind, list, none) => { const g = nearest(n.name, list); return `${g ? ` (did you mean '${g}'?)` : ''}: ${list.length ? `${kind} ${list.join(', ')}` : none}`; };
  if (n.what === 'view') return views && !views.includes(n.name) ? `${n.call} names the view '${n.name}' of the set ${n.set}, which has none of that name${say('its views (cam) are', views, 'it declares no cam')}. The camera would show the set's default view without a word: write one of these, or add '${n.name}' to the set's cam` : '';
  if (!controls) return '';
  const keys = [...controls.keys()];
  if (n.what === 'control') return controls.has(n.name) ? '' : `${n.call} names the control '${n.name}' of the set ${n.set}, which has none of that name${say('its controls are', keys, 'it has no controls')}. Nothing would happen: write one of these, or add it to the set's controls`;
  const vals = controls.get(n.key);
  return vals && !vals.includes(n.name) ? `${n.call} names the value '${n.name}' of ${n.set}'s control ${n.key}, which offers none of that name${say('its values are', vals, 'it has no options')}. Nothing would happen: write one of these, or add it to the control's options` : '';
}
// the faults that stood when this check came, by package and by a piece of their message: the build says them as a warning
// until they are mended (an entry whose fault is gone is told of too, so the list only shrinks)
export const NAME_TODO = {
  muscle: ["names the view 'home' of the set arm"],   // (it shows arm's default view, which is the one meant: J.home.view)
};
// the build's own call: { out: what it refuses, warn: what it says }
export function namesOf(key, src, sets, tld) {
  const all = nameFaults(src, sets, tld), todo = NAME_TODO[key] || [], known = m => todo.some(t => m.includes(t));
  return { out: all.filter(m => !known(m)), warn: [...all.filter(known), ...todo.filter(t => !all.some(m => m.includes(t))).map(t => `NAME_TODO in tools/engine/names.mjs still lists "${t}", which is mended: take the entry out`)] };
}
// ---- what the build refuses
export function nameFaults(src, sets, tld, pre = '') {
  const D = declared(sets), out = [], files = ownFiles(src);
  for (const n of named(src, tld, files)) { const w = wrong(n, D.views.get(n.set), D.controls.get(n.set)); if (w) out.push(`${place(pre, n)}: ${w}`); }
  for (const p of drivenParams(files)) {
    const have = D.params.get(p.set);
    if (have && p.name !== p.set + '_a' && !have.includes(p.name)) out.push(`${place(pre, p)}: ${noParam(p.how, p.name, p.set, have)}`);
  }
  return [...new Set(out)];
}
export const noParam = (how, name, set, have) => { const g = nearest(name, have); return `${how} drives ${name}, which the set ${set} has no param of${g ? ` (did you mean ${g}?)` : ''}: its params are ${have.join(', ') || 'none'}. The control would move and nothing in the picture would follow: write one of these, or add ${name} to the set's params and read it in its update`; };
// the params the explore mode's controls drive: XDEF's param (a string, or the names a function gives) and exploreMore's
// tg.<set>_<param> = ..., each with its place
function drivenParams(files) {
  const out = [];
  for (const { file, text } of files.filter(f => f.file.startsWith('src/engine/'))) {
    const add = (name, i, how) => { const set = /^([a-z][a-z0-9]*)_\w+$/.exec(name); if (set) out.push({ name, set: set[1], file, line: lineOf(text, i), how }); };
    const X = /^const XDEF = \{/m.exec(text), XP = X ? pieces(text, X.index + X[0].length) : null;
    if (XP) for (const [a, b] of XP.list) {
      const e = text.slice(a, b), key = (/^\s*(['"]?)([\w$ ]+)\1\s*:/.exec(e) || [])[2], p = /(?<![\w$.])param\s*:\s*/.exec(e);
      if (!key || !p) continue;
      // (the value: a string, or the keys of what its function gives)
      const at = a + p.index + p[0].length, E = pieces(e, p.index + p[0].length), v = E && E.list.length ? e.slice(...E.list[0]) : '';
      const s = /^\s*(['"])(\w+)\1/.exec(v);
      if (s) add(s[2], at, `XDEF's ${key} (param)`);
      else for (const q of v.matchAll(/(?<=[{,]\s*)([a-z][a-z0-9]*_\w+)\s*:/g)) add(q[1], at + q.index, `XDEF's ${key} (param)`);
    }
    const M = /(?:^|\n)(?:function exploreMore\s*\(\s*([\w$]+)[^)]*\)\s*\{|const exploreMore = \(?\s*([\w$]+)[^=]*=>\s*\{)/.exec(text), MP = M ? pieces(text, M.index + M[0].length) : null;
    if (MP) { const body = M.index + M[0].length, tg = M[1] || M[2]; for (const q of text.slice(body, MP.end).matchAll(new RegExp(`(?<![\\w$.])${tg.replace(/\$/g, '\\$')}\\.([a-z][a-z0-9]*_\\w+)\\s*=(?!=)`, 'g'))) add(q[1], body + q.index, 'exploreMore'); }
  }
  return out;
}
// ---- the sets nothing shows (a warning: a set kept for a later chapter is the author's to keep)
// shown: the timeline fades it in, SCENES opens it, or any text of the story but its own file names its fade (<set>_a), or,
// in a story that shows sets in code (no timeline data, or a fade's name put together, k + '_a'), its name in quotes
export function unshown(src, sets, tld, pre = '') {
  const files = ownFiles(src), out = [], T = setTexts(sets), whole = files.map(f => f.text).join('\n');
  const S = /(?<![\w$.])(?:const|let|var)\s+SCENES\s*=\s*\[/.exec(whole), SP = S ? pieces(whole, S.index + S[0].length) : null;
  const scenes = new Set(SP ? SP.list.map(([a, b]) => (/^\s*\[\s*(['"])([\w-]+)\1/.exec(whole.slice(a, b)) || [])[2]) : []);
  // (a film that moves through one world shows its sets by the way itself, way.js: known only once it runs)
  if (/(?<![\w$.])(?:TRIP|wayStep)\b/.test(files.filter(f => f.file.startsWith('src/engine/')).map(f => f.text).join('\n'))) return out;
  const readable = !!tld && Array.isArray(tld.ev) && !!SP && !scenes.has(undefined) && !/\+\s*(['"])_a\1|\}_a`/.test(files.filter(f => f.file.startsWith('src/engine/')).map(f => f.text).join('\n'));
  // (a story that lists its sets itself builds those alone: SET_ORDER, in its engine files or its sets)
  const O = /(?<![\w$.])(?:const|let|var)\s+SET_ORDER\s*=\s*\[([^\]]*)\]/.exec(whole), order = O ? new Set([...O[1].matchAll(/(['"])([\w-]+)\1/g)].map(m => m[2])) : null;
  for (const [k] of T) {
    if (order && !order.has(k)) continue;
    const ev = tld && Array.isArray(tld.ev) ? tld.ev : [];
    if (scenes.has(k) || ev.some(e => e && ((e.on === k && e.what === 'show') || (e.on === k + '_a' && [e.v, e.to, e.from].some(x => x === undefined || typeof x === 'string' || x > 0))))) continue;
    if (tld && tld.start && tld.start[k + '_a']) continue;
    // (every text but the set's own: another set's, the engine files')
    const rest = [...T.filter(x => x[0] !== k).map(x => x[1]), ...files.filter(f => f.file.startsWith('src/engine/')).map(f => f.text)].join('\n');
    if (new RegExp(`(?<![\\w$])(?:${k}_a|SETS\\.${k})(?![\\w$])`).test(rest) || (!readable && new RegExp(`(['"])${k}\\1`).test(rest))) continue;
    const at = new RegExp(`(?<![\\w$.])SETS\\.${k}\\s*=(?!=)`), f = files.find(f => at.test(f.text));
    out.push({ set: k, text: `${pre}${f ? `${f.file}:${lineOf(f.text, f.text.search(at))}` : 'src/build.mjs'}: the set ${k} is never shown: no show event of the timeline fades it in (${k}_a), and no scene of explore mode (SCENES) opens it. Show it ({ "t": ..., "on": "${k}", "what": "show" } in src/timeline.json, or an entry in SCENES), or take it out of src/build.mjs's list: it is built all the same, which costs every load` });
  }
  return out;
}
