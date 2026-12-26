// The timeline as data (step 16, slice P1-9; tools/engine/SPEC.md, "The timeline as data"), Node's side: a story's
// src/timeline.json read and checked, its fingerprint, the line the build pastes into the program (const TIMELINE = ...),
// that line found again in a main.js, and the file written in its one form (tools/engine/bake.mjs writes it so). The events
// are checked by the very code the story runs, tools/engine/e3_story.js's parts TL_KINDS and tlNorm, run here in a vm.
// The narration's timing may be data beside the events (the airports pilot, 7 December 2026): the file's narration, the
// recording's time against story time (sync) and where each chapter's words end in it (ends), which the build pastes into
// TIMELINE and the shared part tlNarration makes the story's NARRATION_SYNC and NARRATION_ENDS; tools/voice/narrate.mjs
// writes it there (narrationWrite) for a story whose file holds it, as code for the others.
// exports: FILE, KINDS, norm, bare, check, checkNarration, storyFaults, canon, fp, read, pasteText, extract, format,
// narrationWrite, narrationLines, chaptersOf
import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { parts } from './parts.mjs';

export const FILE = 'timeline.json';
// tlNorm and TL_KINDS as the story has them
const P = parts('e3_story'), box = {};
vm.runInNewContext(`${P.get('TL_KINDS')}\n${P.get('tlNorm')}\nthis.KINDS = TL_KINDS; this.norm = tlNorm;`, box, { filename: 'tools/engine/e3_story.js (TL_KINDS, tlNorm)' });
export const KINDS = box.KINDS;
// { ev, bad } (tlNorm: names a Set of the value names the story gives, or absent for any; trust, for a copy's events, a Set
// of the label words the story's own hold: any other label's words cut down to text with <b>, <i> and <br>)
export const norm = (list, names, trust) => { const r = box.norm(list, names, trust); return { ev: JSON.parse(JSON.stringify(r.ev)), bad: JSON.parse(JSON.stringify(r.bad)) }; };
// events without their notes (a note is words for the people who read the file: never part of the timing)
export const bare = ev => ev.map(e => { const r = Object.assign({}, e); delete r.note; return r; });
const TOP = ['v', 'about', 'chapters', 'start', 'narration', 'ev'];
const num = x => typeof x === 'number' && Number.isFinite(x);
const isVal = x => num(x) || (typeof x === 'string' && /^\$[A-Za-z_]\w{0,39}$/.test(x));
// what is wrong with a timeline's data: [] or one message a fault (an event's: its place in ev, what it is and why)
export function check(d) {
  const out = [];
  if (!d || typeof d !== 'object' || Array.isArray(d)) return ['not an object { v, chapters, start, ev }'];
  if (d.v !== 1) out.push('v: 1 (the form of this file)');
  for (const k of Object.keys(d)) if (!TOP.includes(k)) out.push(`${k}: no field of a timeline (${TOP.join(', ')})`);
  if (d.about !== undefined && typeof d.about !== 'string') out.push('about: words');
  if (!Array.isArray(d.chapters) || !d.chapters.length) out.push('chapters: [{ key, name, a, b }, ...], at least one');
  else d.chapters.forEach((c, i) => {
    if (!c || typeof c !== 'object' || !/^[a-z][\w-]{0,30}$/.test(c.key || '') || typeof c.name !== 'string' || !num(c.a) || !num(c.b) || c.b <= c.a
      || Object.keys(c).some(k => !['key', 'name', 'a', 'b'].includes(k))) out.push(`chapters[${i}]: { key, name, a, b } with b after a`);
    else if (i && c.a < d.chapters[i - 1].b - 1e-9) out.push(`chapters[${i}] (${c.key}) starts before ${d.chapters[i - 1].key} ends`);
  });
  // (the second modularity review, row 1: start's fault names the param and its value, as an event's does)
  if (d.start !== undefined && (!d.start || typeof d.start !== 'object' || Array.isArray(d.start))) out.push('start: { <param>: a number or a $name }');
  else if (d.start !== undefined) for (const [k, v] of Object.entries(d.start)) {
    if (!/^[A-Za-z_]\w{0,59}$/.test(k)) out.push(`start: ${JSON.stringify(k)} is no param's name (a letter or _, then letters, digits or _)`);
    else if (!isVal(v)) out.push(`start.${k} is ${JSON.stringify(v)}: a number or a $name (a value the story's code gives)`);
  }
  if (d.narration !== undefined) {
    const nb = checkNarration(d.narration, Array.isArray(d.chapters) ? d.chapters.map(c => c && c.key) : null);
    out.push(...nb);
    // (F6, 8 December 2026: the narration's last pair is the story's end, [its end on the recording's clock, the last
    // chapter's end]: T_END is that pair's recording time, so a sync that ends elsewhere cuts the story short or runs it on
    // past its chapters; a story made from a template whose chapters changed, its pairs not, is the case to catch)
    const C = Array.isArray(d.chapters) && d.chapters.length ? d.chapters[d.chapters.length - 1] : null, S = d.narration && d.narration.sync;
    if (!nb.length && C && num(C.b) && Array.isArray(S) && Math.abs(S[S.length - 1][1] - C.b) > 0.01) {
      out.push(`narration.sync ends at story ${S[S.length - 1][1]} s, the last chapter (${C.key}) at ${C.b} s: the last pair is the story's end`
        + ` (with no recording yet, the story's own clock: [[0, 0], [${C.b}, ${C.b}]]; node tools/voice/narrate.mjs <key> writes a voice's pairs, node tools/pace.mjs <url> --write <key> a reading pace's)`);
    }
  }
  if (!Array.isArray(d.ev)) out.push('ev: [events]');
  else for (const b of norm(d.ev).bad) {
    const e = d.ev[b.i], what = e && typeof e === 'object' ? [e.what, e.on, num(e.t) ? e.t + ' s' : ''].filter(Boolean).join(' ') : '';
    out.push(`ev[${b.i}]${what ? ` (${what})` : ''}: ${b.why}`);
  }
  return out;
}
// what is wrong with a timeline's narration (the file's narration: { about, sync, ends }): [] or one message a fault. sync:
// [recording s, story s] pairs, at least two, each time rising in both (storyT and narrT map between them piecewise: an
// equal time divides by nothing); ends: { <chapter key>: recording s }, the chapters' keys (keys: the file's, when known)
const NARR = ['about', 'sync', 'ends'];
export function checkNarration(n, keys) {
  const out = [];
  if (!n || typeof n !== 'object' || Array.isArray(n)) return ['narration: { sync: [[recording s, story s], ...], ends: { <chapter>: recording s } }'];
  for (const k of Object.keys(n)) if (!NARR.includes(k)) out.push(`narration.${k}: no field of a narration (${NARR.join(', ')})`);
  if (n.about !== undefined && typeof n.about !== 'string') out.push('narration.about: words');
  const S = n.sync;
  if (!Array.isArray(S) || S.length < 2) out.push('narration.sync: [[recording s, story s], ...], at least two pairs');
  else S.forEach((p, i) => {
    if (!Array.isArray(p) || p.length !== 2 || !p.every(x => num(x) && x >= 0)) out.push(`narration.sync[${i}]: [recording s, story s], two times of 0 or more`);
    else if (i && Array.isArray(S[i - 1]) && S[i - 1].length === 2 && !(p[0] > S[i - 1][0] && p[1] > S[i - 1][1])) out.push(`narration.sync[${i}] (${p[0]}, ${p[1]}): both times after the pair before's (${S[i - 1][0]}, ${S[i - 1][1]})`);
  });
  if (n.ends !== undefined) {
    if (!n.ends || typeof n.ends !== 'object' || Array.isArray(n.ends)) out.push('narration.ends: { <chapter key>: recording s }');
    else for (const [k, v] of Object.entries(n.ends)) {
      if (!num(v) || v < 0) out.push(`narration.ends.${k}: a time of 0 or more`);
      if (keys && !keys.includes(k)) out.push(`narration.ends.${k}: no chapter ${k}`);
    }
  }
  return out;
}
// what is wrong with a timeline's data against its story's own text and sets, which the build knows and a device finds
// out only when the story is built (tlCheck's console.error): [] or one message a fault. text: the story's own engine text
// (tools/engine/story.mjs texts' own); sets: its set names (setNames). A line event naming a panel line the text has no
// data-line="<name>" for (where the text also makes a data-line by ${...}, as hello's step('short.links', ...): one the
// text has neither so nor as a quoted word), a panel line two events time, and a set (a show's or hide's on, a camera's,
// label's or cue's set) the story has none of (asked only when sets names any). A panel line no event times never shows:
// warn lists those of the text's plain data-line words (not a fault: a copy may take one out)
export function storyFaults(d, text, sets) {
  const out = [], warn = [], ev = norm(d.ev).ev, T = String(text || ''), S = new Set(sets || []);
  const lit = new Set([...T.matchAll(/data-line="([\w.-]+)"/g)].map(m => m[1]));
  // (a legend's line named by a string: legendHTML writes its data-line from an item's third element, so a quoted word
  // last in a [colour, words, at] item inside legendHTML(...) is a line as the text's own data-line is; a legend given no
  // items written out, a list made elsewhere, counts as a line made by ${...})
  // (and the part storyHTML writes every line the words have, src/text.json's keys: a line without words is none)
  let made = /data-line="[^"]*\$\{/.test(T) || /^\/\/#use .*(?<![\w$-])storyHTML(?![\w$~])/m.test(T);
  for (const m of T.matchAll(/legendHTML\(/g)) {
    let i = m.index + m[0].length, d = 1;
    for (; i < T.length && d; i++) d += T[i] === '(' ? 1 : T[i] === ')' ? -1 : 0;
    const arg = T.slice(m.index + m[0].length, i - 1);
    if (!arg.includes('[')) { made = true; continue; }
    for (const q of arg.matchAll(/,\s*(['"`])([\w.-]+)\1\s*\]/g)) lit.add(q[2]);
  }
  const quoted = new Set([...T.matchAll(/['"`]([\w.-]+)['"`]/g)].map(m => m[1]));
  const at = e => `${e.what} at ${e.t} s`, lines = new Map();
  for (const e of ev) {
    if (e.what === 'line') {
      if (lines.has(e.line)) out.push(`${at(e)}: the panel line ${e.line} is timed twice (also by the ${at(lines.get(e.line))}): a line comes in once`);
      else lines.set(e.line, e);
      if (!lit.has(e.line) && !(made && quoted.has(e.line))) out.push(`${at(e)}: no panel line data-line="${e.line}" in the story's text`);
    }
    const k = e.what === 'show' || e.what === 'hide' ? e.on : e.set;
    if (S.size && k !== undefined && !S.has(k)) out.push(`${at(e)}: no set ${k} (the story's sets: ${[...S].join(', ')})`);
  }
  for (const l of lit) if (!lines.has(l)) warn.push(`no event times the panel line data-line="${l}": it never shows`);
  return { out, warn };
}
// what the fingerprint is taken of: the form, the chapters, the start values and the events as tlNorm puts them without
// their notes (about, the notes, key order, spacing and the order of events at different times left out: events at one
// time keep theirs, the order they are made in). A note changed leaves every copy's saved timing standing
export const canon = d => ({ v: d.v, chapters: d.chapters.map(c => ({ key: c.key, name: c.name, a: c.a, b: c.b })), start: d.start || {}, ev: bare(norm(d.ev).ev) });
// FNV-1a, 32 bits, of the canon as JSON: 8 hex digits
export function fp(d) {
  const s = JSON.stringify(canon(d));
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(16).padStart(8, '0');
}
// a story's src/timeline.json: { data, text, file } or null when it has none; throws with the faults when it is not one
export function read(src) {
  const file = path.join(src, FILE);
  if (!fs.existsSync(file)) return null;
  const text = fs.readFileSync(file, 'utf8');
  let data;
  try { data = JSON.parse(text.replace(/^﻿/, '')); } catch (e) { throw new Error(`src/${FILE} is not JSON: ${e.message}`); }
  const bad = check(data);
  if (bad.length) throw new Error(`src/${FILE}:\n${bad.map(b => '  ' + b).join('\n')}`);
  return { data, text, file };
}
// the lines the build pastes after the sets: the data in its one form (the events tlNorm's) with its fingerprint, on one
// line that extract() finds again (the studio reads it from main.js the same way)
export function pasteText(d) {
  const c = canon(d), o = { v: c.v, chapters: c.chapters, start: c.start, ev: norm(d.ev).ev, fp: fp(d) };
  // (the narration's timing after the print, without its about, so a story without one pastes the line as before; never in
  // the print: a new recording leaves every copy's saved timing standing, its events being on story time)
  if (d.narration) o.narration = { sync: d.narration.sync.map(p => p.slice()), ends: Object.assign({}, d.narration.ends) };
  return '// ============================================================= TIMELINE ==\n' +
    `// the timeline as data: src/${FILE}, pasted by the build with its fingerprint (tools/engine/SPEC.md, "The timeline as data")\n` +
    `const TIMELINE = ${JSON.stringify(o)};\n\n`;
}
// the TIMELINE a program or main.js holds (pasteText's line), or null
export function extract(text) {
  const m = /^const TIMELINE = (\{.*\});$/m.exec(String(text));
  if (!m) return null;
  try { return JSON.parse(m[1]); } catch (e) { return null; }
}
// a value in the file's form: an object on one line, { "k": v, ... } (an empty one {}: the globe template's start); arrays
// [a, b]
const one = v => (Array.isArray(v) ? '[' + v.map(one).join(', ') + ']' : v && typeof v === 'object' ? (Object.keys(v).length ? '{ ' + Object.entries(v).map(([k, x]) => JSON.stringify(k) + ': ' + one(x)).join(', ') + ' }' : '{}') : JSON.stringify(v));
// the file in its one form: the fields in TOP's order, a chapter and an event a line, the events as tlNorm puts them (their
// notes kept); the narration's pairs a chapter a line (those whose story time falls in it, the last chapter's end its own;
// split past 100 characters, as narrate.mjs wrote its table), its ends on one line
export function format(d) {
  const c = Object.assign(canon(d), { ev: norm(d.ev).ev }), L = ['{', '  "v": 1,'];
  if (typeof d.about === 'string') L.push(`  "about": ${JSON.stringify(d.about)},`);
  L.push('  "chapters": [', c.chapters.map(x => '    ' + one(x)).join(',\n'), '  ],');
  L.push(`  "start": ${one(c.start)},`);
  if (d.narration) {
    const n = d.narration, rows = [], last = c.chapters.length - 1;
    // (each pair in the file's order, a new line where its chapter changes: the last chapter that starts at or before its
    // story time, a pair at a chapter's end its own chapter's, as narrate.mjs grouped them)
    const chOf = x => { let k = 0; c.chapters.forEach((ch, j) => { if (x >= ch.a && (x < ch.b || j === last || x > ch.b)) k = j; }); return k; };
    let line = '', at = -1;
    for (const p of n.sync) {
      const k = chOf(p[1]), s = one(p);
      if (line && (k !== at || line.length + s.length + 2 > 96)) { rows.push(line); line = ''; }
      at = k; line += (line ? ', ' : '') + s;
    }
    if (line) rows.push(line);
    L.push('  "narration": {');
    if (typeof n.about === 'string') L.push(`    "about": ${JSON.stringify(n.about)},`);
    L.push('    "sync": [', rows.map(r => '      ' + r).join(',\n'), `    ]${n.ends !== undefined ? ',' : ''}`);
    if (n.ends !== undefined) L.push(`    "ends": ${one(n.ends)}`);
    L.push('  },');
  }
  L.push('  "ev": [', c.ev.map(x => '    ' + one(x)).join(',\n'), '  ]', '}');
  return L.filter(l => l !== '').join('\n') + '\n';
}
// a story's narration written into its src/timeline.json (tools/voice/narrate.mjs, tools/pace.mjs): the file read, its
// narration's sync and ends replaced (ends left as they were when not given; its about kept), checked and written in the
// one form; the text written. Only for a file that holds a narration already: a story whose timing is code keeps its tables.
// dry: the text it would write, nothing written (narrate.mjs --dry prints its narration: F6)
export function narrationWrite(src, sync, ends, dry) {
  const r = read(src);
  if (!r || !r.data.narration) throw new Error(`${path.join(src, FILE)}: no narration in it (the story's NARRATION_SYNC is code: write it there)`);
  const d = JSON.parse(JSON.stringify(r.data));
  d.narration.sync = sync.map(p => [p[0], p[1]]);
  if (ends) d.narration.ends = Object.assign({}, ends);
  const bad = check(d);
  if (bad.length) throw new Error(`src/${FILE}, the narration not written:\n${bad.map(b => '  ' + b).join('\n')}`);
  const text = format(d);
  if (!dry) fs.writeFileSync(r.file, text);
  return text;
}
// the narration's lines of a timeline file's text in its one form ("narration": { ... },), for a tool to print
export const narrationLines = text => { const L = String(text).split('\n'), i = L.indexOf('  "narration": {'), j = L.indexOf('  },', i); return i < 0 || j < 0 ? [] : L.slice(i, j + 1); };
// the chapter an event's time falls in (its key), for messages
export const chaptersOf = (d, t) => { const c = (d.chapters || []).find(x => t >= x.a && t < x.b) || (d.chapters || [])[d.chapters.length - 1]; return c ? c.key : ''; };
