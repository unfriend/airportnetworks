// The timeline as data (step 16, slice P1-9; tools/engine/SPEC.md, "The timeline as data"), Node's side: a story's
// src/timeline.json read and checked, its fingerprint, the line the build pastes into the program (const TIMELINE = ...),
// that line found again in a main.js, and the file written in its one form (tools/engine/bake.mjs writes it so). The events
// are checked by the very code the story runs, tools/engine/e3_story.js's parts TL_KINDS and tlNorm, run here in a vm.
// exports: FILE, KINDS, norm, check, canon, fp, read, pasteText, extract, format, chaptersOf
import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { parts } from './parts.mjs';

export const FILE = 'timeline.json';
// tlNorm and TL_KINDS as the story has them
const P = parts('e3_story'), box = {};
vm.runInNewContext(`${P.get('TL_KINDS')}\n${P.get('tlNorm')}\nthis.KINDS = TL_KINDS; this.norm = tlNorm;`, box, { filename: 'tools/engine/e3_story.js (TL_KINDS, tlNorm)' });
export const KINDS = box.KINDS;
// { ev, bad } (tlNorm: names a Set of the value names the story gives, or absent for any)
export const norm = (list, names) => { const r = box.norm(list, names); return { ev: JSON.parse(JSON.stringify(r.ev)), bad: JSON.parse(JSON.stringify(r.bad)) }; };
const TOP = ['v', 'about', 'chapters', 'start', 'ev'];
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
  if (d.start !== undefined && (!d.start || typeof d.start !== 'object' || Array.isArray(d.start) || !Object.entries(d.start).every(([k, v]) => /^[A-Za-z_]\w{0,59}$/.test(k) && isVal(v)))) out.push('start: { <param>: a number or a $name }');
  if (!Array.isArray(d.ev)) out.push('ev: [events]');
  else for (const b of norm(d.ev).bad) {
    const e = d.ev[b.i], what = e && typeof e === 'object' ? [e.what, e.on, num(e.t) ? e.t + ' s' : ''].filter(Boolean).join(' ') : '';
    out.push(`ev[${b.i}]${what ? ` (${what})` : ''}: ${b.why}`);
  }
  return out;
}
// what the fingerprint is taken of: the form, the chapters, the start values and the events as tlNorm puts them (about,
// key order, spacing and the order of events at different times left out: events at one time keep theirs, the order they are made in)
export const canon = d => ({ v: d.v, chapters: d.chapters.map(c => ({ key: c.key, name: c.name, a: c.a, b: c.b })), start: d.start || {}, ev: norm(d.ev).ev });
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
  const c = canon(d), o = { v: c.v, chapters: c.chapters, start: c.start, ev: c.ev, fp: fp(d) };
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
// a value in the file's form: an object on one line, { "k": v, ... }; arrays [a, b]
const one = v => (Array.isArray(v) ? '[' + v.map(one).join(', ') + ']' : v && typeof v === 'object' ? '{ ' + Object.entries(v).map(([k, x]) => JSON.stringify(k) + ': ' + one(x)).join(', ') + ' }' : JSON.stringify(v));
// the file in its one form: the fields in TOP's order, a chapter and an event a line, the events as tlNorm puts them
export function format(d) {
  const c = canon(d), L = ['{', '  "v": 1,'];
  if (typeof d.about === 'string') L.push(`  "about": ${JSON.stringify(d.about)},`);
  L.push('  "chapters": [', c.chapters.map(x => '    ' + one(x)).join(',\n'), '  ],');
  L.push(`  "start": ${one(c.start)},`);
  L.push('  "ev": [', c.ev.map(x => '    ' + one(x)).join(',\n'), '  ]', '}');
  return L.filter(l => l !== '').join('\n') + '\n';
}
// the chapter an event's time falls in (its key), for messages
export const chaptersOf = (d, t) => { const c = (d.chapters || []).find(x => t >= x.a && t < x.b) || (d.chapters || [])[d.chapters.length - 1]; return c ? c.key : ''; };
