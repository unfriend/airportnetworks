// The story's words as data (T1, 9 December 2026; tools/engine/SPEC.md, "Translations as data (T1)"), Node's side: a
// story's src/text.json read and checked, the line the build pastes into the program (const TEXT = ...), that line found
// again in a main.js, the build's checks of the words against the story (every key in every language the story lists; a
// chapter's name against the timeline's; the keys the story's own text and the timeline's labels name) and the keys no
// one names (tools/packages/check.mjs warns on them).
// The file: { "about": "...", "langs": ["en", "de"], "strings": { "<key>": { "en": "<words>", "de": "<words>" }, ... } }.
// The first language is the one the story is written in (its recording audio/narration.mp3, a chapter's name as the
// timeline has it); {0}, {1} ... in the words are the values the story fills in (T(key, ...values)). Words are what the
// place they go to takes: HTML on the story panel and in a label (a <b> may stand there), plain text in the panes.
// exports: FILE, LANG_RE, KEY_RE, check, read, pasteText, extract, storyFaults, unused
import fs from 'fs';
import path from 'path';

export const FILE = 'text.json';
const TOP = ['about', 'langs', 'strings'];
// a language: its code, two or three lower-case letters, then -<region or script> where one is needed ('pt-BR')
export const LANG_RE = /^[a-z]{2,3}(?:-[A-Za-z0-9]{2,8})?$/;
// a key: a letter, then letters, digits, _ . or - (the story panel's line names, 'title.lede', are keys as they are)
export const KEY_RE = /^[A-Za-z][\w.-]{0,79}$/;
const own = (o, k) => !!o && typeof o === 'object' && Object.prototype.hasOwnProperty.call(o, k);
const holes = s => [...new Set(String(s).match(/\{\d+\}/g) || [])].sort();
// what is wrong with the words' data: { out, warn }, one message a fault (out: the build refuses it) or a doubt (warn: a
// translation that fills other values than the first language's, which may have dropped a number)
export function check(d) {
  const out = [], warn = [];
  if (!d || typeof d !== 'object' || Array.isArray(d)) return { out: ['not an object { langs, strings }'], warn };
  for (const k of Object.keys(d)) if (!TOP.includes(k)) out.push(`${k}: no field of the story's words (${TOP.join(', ')})`);
  if (d.about !== undefined && typeof d.about !== 'string') out.push('about: words');
  const L = d.langs;
  if (!Array.isArray(L) || !L.length || !L.every(l => typeof l === 'string' && LANG_RE.test(l))) {
    out.push('langs: the story\'s languages, the first the one it is written in (["en"], or ["en", "de"] ...): each a language code, two or three lower-case letters, then -<region> where one is needed');
  } else if (new Set(L).size !== L.length) out.push(`langs: ${L.join(', ')} names a language twice`);
  if (!d.strings || typeof d.strings !== 'object' || Array.isArray(d.strings)) { out.push('strings: { "<key>": { "<language>": "<words>", ... }, ... }'); return { out, warn }; }
  const langs = Array.isArray(L) ? L.filter(l => typeof l === 'string' && LANG_RE.test(l)) : [];
  for (const [k, v] of Object.entries(d.strings)) {
    if (!KEY_RE.test(k)) { out.push(`"${k}" is no key: a letter, then letters, digits, _ . or - (80 at most)`); continue; }
    if (!v || typeof v !== 'object' || Array.isArray(v)) { out.push(`"${k}": { "<language>": "<words>", ... }, its words in each of the story's languages (${langs.join(', ')})`); continue; }
    for (const l of langs) if (!own(v, l)) out.push(`"${k}" has no "${l}", a language the story lists (langs: ${langs.join(', ')}): write its words in ${l}`);
    for (const l of Object.keys(v)) {
      if (!langs.includes(l)) out.push(`"${k}" has "${l}", a language the story does not list (langs: ${langs.join(', ')}): add ${l} to langs, or take its words out`);
      else if (typeof v[l] !== 'string') out.push(`"${k}" in ${l}: words, a string`);
    }
    const h0 = holes(v[langs[0]]);
    for (const l of langs.slice(1)) if (typeof v[l] === 'string' && holes(v[l]).join() !== h0.join()) warn.push(`"${k}" in ${l} fills ${holes(v[l]).join(' ') || 'no value'}, in ${langs[0]} ${h0.join(' ') || 'none'}: a number or a name may be missing`);
  }
  return { out, warn };
}
// a story's src/text.json: { data, text, file } or null when it has none; throws with the faults when it is not one (its
// doubts are check's warn, which the build prints)
export function read(src) {
  const file = path.join(src, FILE);
  if (!fs.existsSync(file)) return null;
  const text = fs.readFileSync(file, 'utf8');
  let data;
  try { data = JSON.parse(text.replace(/^﻿/, '')); } catch (e) { throw new Error(`src/${FILE} is not JSON: ${e.message}`); }
  const c = check(data);
  if (c.out.length) throw new Error(`src/${FILE}:\n${c.out.map(b => '  ' + b).join('\n')}`);
  return { data, text, file, warn: c.warn };
}
// the line the build pastes after the sets and the timeline: the languages and the words, without the about, on one line
// that extract() finds again
export function pasteText(d) {
  const o = { langs: d.langs.slice(), strings: {} };
  for (const k of Object.keys(d.strings)) { o.strings[k] = {}; for (const l of d.langs) o.strings[k][l] = d.strings[k][l]; }
  return '// ================================================================= TEXT ==\n' +
    `// the story's words by key and language: src/${FILE}, pasted by the build (tools/engine/SPEC.md, "Translations as data (T1)")\n` +
    `const TEXT = ${JSON.stringify(o)};\n\n`;
}
// the TEXT a program or main.js holds (pasteText's line), or null
export function extract(text) {
  const m = /^const TEXT = (\{.*\});$/m.exec(String(text));
  if (!m) return null;
  try { return JSON.parse(m[1]); } catch (e) { return null; }
}
// a story's text without the words' own line (a key is named by the story only outside it)
const withoutText = text => String(text).replace(/^const TEXT = \{.*\};$/m, '');
// the keys the story's own text names by T('<key>' ...) (a key written whole as T's first argument)
const tKeys = text => new Set([...withoutText(text).matchAll(/\bT\(\s*(['"`])([A-Za-z][\w.-]*)\1\s*[,)]/g)].map(m => m[2]));
// the {key} a label's words name (a word of the story's in a label of the timeline: label~2 puts it in)
const braceKeys = html => [...String(html).matchAll(/\{([A-Za-z][\w.-]*)\}/g)].map(m => m[1]);
// the build's checks of the words against the story: { out, warn }. own: the story's own text (main.js as the build writes
// it); tl: its timeline's data, or null
export function storyFaults(d, ownText, tl) {
  const out = [], warn = [], S = d.strings, first = d.langs[0];
  for (const k of tKeys(ownText)) if (!own(S, k)) out.push(`T('${k}') in the story's text: src/${FILE} has no "${k}" (write its words there, in ${d.langs.join(', ')})`);
  if (tl) {
    for (const c of tl.chapters || []) {
      const k = 'ch.' + c.key;
      if (own(S, k)) { if (S[k][first] !== c.name) out.push(`"${k}" in ${first} is ${JSON.stringify(S[k][first])}, the timeline's chapter ${c.key} ${JSON.stringify(c.name)}: the timeline's name is the first language's (the studio and the bake read it there), so write the same in both`); }
      else if (d.langs.length > 1) warn.push(`the chapter ${c.key} has no "${k}" in src/${FILE}: its name reads ${JSON.stringify(c.name)} in every language`);
    }
    for (const e of tl.ev || []) if (e && e.what === 'label' && typeof e.html === 'string') for (const k of braceKeys(e.html)) if (!own(S, k)) out.push(`the label at ${e.t} s in src/timeline.json names {${k}}: src/${FILE} has no "${k}"`);
  }
  return { out, warn };
}
// the keys of the words the story's text (main.js) names nowhere: [key]. A key is named when it is quoted whole ('key',
// "key", `key`), written {key} (a timeline's label), begins with a prefix T is given with a value after it (T('color.' + v),
// T(`color.${v}`)), or is one the shared parts read by name: ch.<chapter>, tab.<tab>, scene.<scene>, scene.<scene>.about,
// whose <chapter>, <tab> or <scene> is quoted in the text. Words looked up some other way are reported too: a warning only
export function unused(d, text) {
  const T = withoutText(text), q = new Set([...T.matchAll(/(['"`])([A-Za-z][\w.-]*)\1/g)].map(m => m[2]));
  for (const m of T.matchAll(/\{([A-Za-z][\w.-]*)\}/g)) q.add(m[1]);
  const pre = [...T.matchAll(/\bT\(\s*(?:(['"])([\w.-]+)\1\s*\+|`([\w.-]+)\$\{)/g)].map(m => m[2] || m[3]);
  return Object.keys(d.strings).filter(k => {
    if (q.has(k) || pre.some(p => k.startsWith(p))) return false;
    const m = /^(ch|tab|scene)\.([\w-]+)(\.about)?$/.exec(k);
    return !(m && (m[1] === 'scene' || !m[3]) && q.has(m[2]));
  });
}
