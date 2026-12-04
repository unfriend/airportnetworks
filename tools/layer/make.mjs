// The headset layer's texts (tools/layer/build.mjs; docs/agents/shell.md, "The layer (experiment)"): layer.js, and the
// layered e5 block and the bind line a story's build pastes in place of its own copy of the parts.
//   declared(text)        the names a text declares at its top level (column 0: function N, function* N, async function N,
//                         class N, const|let|var N, every top-level comma name of that list, and destructured names)
//   layerText()           the text of layer.js
//   layered(text, area)   a story's e5 block (its engine file e5_xr.js, //#use lines and its own text) as taken from the layer
//   bindLine()            the story's call that hands the layer the IN items (border.mjs), pasted just before `return {`
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { parts } from '../engine/parts.mjs';
import { border } from './border.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, '..', '..');
const read = f => fs.readFileSync(path.join(here, f), 'utf8');
export { border };

// ---- a small scanner: where the text's top-level statements start (outside strings, templates, comments, regexes and brackets)
const ID = /[A-Za-z_$][\w$]*/y;
function tops(text) {
  const out = [];
  let i = 0, depth = 0, prev = '';   // prev: the last significant character, to tell a regex from a division
  const stack = [];   // template nesting: the brace depth at which a ${ ... } closes back into its template
  const n = text.length;
  const skipStr = q => { i++; while (i < n && text[i] !== q) { if (text[i] === '\\') i++; i++; } i++; };
  const skipTpl = () => {   // from just after a backtick (or a closing }), to the closing backtick or a ${
    while (i < n) {
      const ch = text[i];
      if (ch === '\\') { i += 2; continue; }
      if (ch === '`') { i++; return; }
      if (ch === '$' && text[i + 1] === '{') { i += 2; stack.push(depth); depth++; return; }
      i++;
    }
  };
  while (i < n) {
    const ch = text[i];
    if (depth === 0 && (i === 0 || text[i - 1] === '\n') && /[A-Za-z_$]/.test(ch)) out.push(i);
    if (ch === '/' && text[i + 1] === '/') { while (i < n && text[i] !== '\n') i++; continue; }
    if (ch === '/' && text[i + 1] === '*') { i = text.indexOf('*/', i + 2) + 2; continue; }
    if (ch === '\'' || ch === '"') { skipStr(ch); prev = 'a'; continue; }
    if (ch === '`') { i++; skipTpl(); prev = 'a'; continue; }
    if (ch === '/' && (prev === '' || '(,=:[!&|?{};+-*%<>~^\n'.includes(prev) || /\b(return|typeof|case|in|of)$/.test(text.slice(Math.max(0, i - 8), i).trimEnd()))) {
      i++; let cls = false;
      while (i < n && (cls || text[i] !== '/')) { if (text[i] === '\\') i++; else if (text[i] === '[') cls = true; else if (text[i] === ']') cls = false; i++; }
      i++; while (/[a-z]/.test(text[i] || '')) i++; prev = 'a'; continue;
    }
    if ('([{'.includes(ch)) depth++;
    else if (')]}'.includes(ch)) {
      depth--;
      if (ch === '}' && stack.length && stack[stack.length - 1] === depth) { stack.pop(); i++; skipTpl(); prev = 'a'; continue; }
    }
    if (!/\s/.test(ch)) prev = /[\w$]/.test(ch) ? 'a' : ch;
    i++;
  }
  return out;
}
// the end of the statement that starts at s: the first ; at its own depth, or the end of the line that closes its brackets
function stmtEnd(text, s) {
  const next = tops(text).find(t => t > s);
  return next === undefined ? text.length : next;
}
// names a binding pattern declares ({ a, b: c, ...d } or [a, , b])
function patternNames(p) {
  const inner = p.slice(1, -1), names = [];
  for (let part of splitTop(inner)) {
    part = part.trim();
    if (!part) continue;
    if (part.startsWith('...')) part = part.slice(3);
    const eq = topIndex(part, '='); if (eq >= 0) part = part.slice(0, eq).trim();
    const col = p[0] === '{' ? topIndex(part, ':') : -1;
    if (col >= 0) part = part.slice(col + 1).trim();
    if (/^[{[]/.test(part)) names.push(...patternNames(part));
    else if (/^[A-Za-z_$][\w$]*$/.test(part)) names.push(part);
  }
  return names;
}
function topIndex(s, c) {
  let d = 0, q = '';
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (q) { if (ch === '\\') i++; else if (ch === q) q = ''; continue; }
    if (ch === '\'' || ch === '"' || ch === '`') q = ch;
    else if ('([{'.includes(ch)) d++;
    else if (')]}'.includes(ch)) d--;
    else if (d === 0 && ch === c && !(c === '=' && (s[i + 1] === '>' || s[i + 1] === '=' || s[i - 1] === '=' || s[i - 1] === '!' || s[i - 1] === '<' || s[i - 1] === '>'))) return i;
  }
  return -1;
}
// splits at the top-level commas (strings, templates, comments and brackets skipped; regexes as tops() reads them)
function splitTop(s) {
  const res = [];
  let d = 0, last = 0, i = 0, prev = '';
  while (i < s.length) {
    const ch = s[i];
    if (ch === '/' && s[i + 1] === '/') { while (i < s.length && s[i] !== '\n') i++; continue; }
    if (ch === '/' && s[i + 1] === '*') { i = s.indexOf('*/', i + 2) + 2; continue; }
    if (ch === '\'' || ch === '"') { i++; while (i < s.length && s[i] !== ch) { if (s[i] === '\\') i++; i++; } i++; prev = 'a'; continue; }
    if (ch === '`') {   // a template: skip it whole, ${ } nesting included
      i++; let td = 0;
      while (i < s.length) {
        if (s[i] === '\\') { i += 2; continue; }
        if (td === 0 && s[i] === '`') { i++; break; }
        if (s[i] === '$' && s[i + 1] === '{') { td++; i += 2; continue; }
        if (td && s[i] === '}') td--;
        i++;
      }
      prev = 'a'; continue;
    }
    if (ch === '/' && (prev === '' || '(,=:[!&|?{};+-*%<>~^'.includes(prev))) {
      i++; let cls = false;
      while (i < s.length && (cls || s[i] !== '/')) { if (s[i] === '\\') i++; else if (s[i] === '[') cls = true; else if (s[i] === ']') cls = false; i++; }
      i++; prev = 'a'; continue;
    }
    if ('([{'.includes(ch)) d++;
    else if (')]}'.includes(ch)) d--;
    else if (d === 0 && ch === ',') { res.push(s.slice(last, i)); last = i + 1; }
    if (!/\s/.test(ch)) prev = /[\w$]/.test(ch) ? 'a' : ch;
    i++;
  }
  res.push(s.slice(last));
  return res;
}
// the declarations at the text's top level: [{ name, kind, at }] (kind: function, class, const, let, var)
export function declarations(text) {
  const out = [];
  for (const s of tops(text)) {
    const head = text.slice(s, s + 200);
    let m = /^(?:async\s+)?function\s*\*?\s*([A-Za-z_$][\w$]*)/.exec(head);
    if (m) { out.push({ name: m[1], kind: 'function', at: s }); continue; }
    m = /^class\s+([A-Za-z_$][\w$]*)/.exec(head);
    if (m) { out.push({ name: m[1], kind: 'class', at: s }); continue; }
    m = /^(const|let|var)\s+/.exec(head);
    if (!m) continue;
    let body = text.slice(s + m[0].length, stmtEnd(text, s)).replace(/;\s*(\/\/[^\n]*)?\s*$/, '');
    for (let d of splitTop(body)) {
      d = d.replace(/^(\s|\/\/[^\n]*\n|\/\*[\s\S]*?\*\/)*/, '');
      if (/^[{[]/.test(d)) {
        const eq = topIndex(d, '=');
        for (const nm of patternNames(d.slice(0, eq).trim())) out.push({ name: nm, kind: m[1], at: s });
      } else {
        ID.lastIndex = 0;
        const x = ID.exec(d);
        if (x) out.push({ name: x[0], kind: m[1], at: s });
      }
    }
  }
  return out;
}
export const declared = text => declarations(text).map(d => d.name);
// every top-level `const ` becomes `let `, so put can replace a const part too (the layer's text only: parts unchanged)
export function letOf(text) {
  let res = '', last = 0;
  for (const s of tops(text)) if (text.startsWith('const ', s)) { res += text.slice(last, s) + 'let '; last = s + 6; }
  return res + text.slice(last);
}

// ---- the layer's parts: e5.js here, //#from <area> lines naming the parts file of the //#use lines after them
const kit = () => fs.readFileSync(path.join(root, 'tools', 'engine', 'kit.js'), 'utf8')
  .replace("if (typeof module !== 'undefined') module.exports = { makeKit };\n", '')
  .replace(/^(\/\/.*\n)+/, '// Shared helpers for the 3D sets (the tour\'s kit): makeKit(THREE) returns K.\n');
// the list of the layer's parts in order: [{ area, name, text }] (its own comment lines dropped)
export function layerParts() {
  const res = [];
  let area = 'e5_xr';
  for (const line of read('e5.js').split('\n')) {
    let m = /^\/\/#from (\S+)/.exec(line);
    if (m) { area = m[1]; continue; }
    m = /^\/\/#use (.+)$/.exec(line);
    if (!m) continue;
    for (const n of m[1].trim().split(/\s+/)) {
      const P = parts(area);
      if (!P.has(n)) throw new Error(`tools/engine/${area}.js has no part ${n} (tools/layer/e5.js)`);
      res.push({ area, name: n, text: n === 'K' && area === 'e1_head' ? P.get(n).replace('//@@KIT@@\n', () => kit()) : P.get(n) });
    }
  }
  return res;
}
const IN = Object.keys(border.in), OPT = Object.keys(border.optional);
const SINKS = Object.keys(border.writes);
export function layerText() {
  const P = layerParts(), helpers = P.filter(p => p.area !== 'e5_xr'), e5 = P.filter(p => p.area === 'e5_xr');
  const hText = helpers.map(p => p.text).join('\n'), eText = e5.map(p => p.text).join('\n');
  const hNames = declared(hText), eNames = declared(eText), all = [...IN, ...OPT, ...SINKS, ...hNames, ...eNames];
  const dup = all.filter((n, i) => all.indexOf(n) !== i);
  if (dup.length) throw new Error('the layer would declare twice: ' + [...new Set(dup)].join(' '));
  for (const [n, w] of Object.entries(border.writes)) if (!eNames.includes(w.by) || !IN.includes(w.as)) throw new Error(`border.writes.${n}: ${w.by} or ${w.as} is not there`);
  const slots = [...hNames, ...eNames, ...IN, ...OPT];
  const wrap = Object.entries(border.writes).map(([n, w]) =>
    `{ const f = ${w.by}; ${w.by} = function () { const r = f.apply(this, arguments); ${w.as}(); return r; }; }   // (${n}: the story's own, through ${w.as})`).join('\n');
  const cases = (fn) => slots.map(fn).join(' ');
  return [
    '// Built by tools/layer/build.mjs from tools/layer/ and the shared engine parts (tools/engine/): do not edit by hand.',
    '// The headset layer (an experiment, v275): the example story\'s headset code (controllers, rays, presses, grabbing,',
    '// placement), the same part texts the stories paste, offered by the shell as HOST.layer (docs/agents/shell.md, "The layer',
    '// (experiment)"). Nothing runs at load but setting HOST.layer; HOST.layer.xr() makes one instance a story start, its parts',
    '// in one closure. The border (what a story hands in, what it gets back, each marked core or open): tools/layer/border.mjs.',
    '(function () {',
    '\'use strict\';',
    'function xr() {',
    '// what the story hands in (L.bind), then what a story may have (read with typeof), then the parts\' write sink',
    `let ${IN.join(', ')};`,
    `let ${OPT.join(', ')};`,
    SINKS.map(n => `let ${n} = 0;   // (written by the parts, never read: the story's own goes through ${border.writes[n].as})`).join('\n'),
    letOf(hText),
    letOf(eText),
    wrap,
    'const L = { side: null, extra: {} };',
    `L.bind = o => { ({ ${IN.join(', ')} } = o); ${OPT.map(n => `${n} = o.${n};`).join(' ')} L.side = o; return L; };`,
    `L.put = (n, v) => { switch (n) { ${cases(n => `case '${n}': ${n} = v; break;`)} default: L.extra[n] = v; return L; } if (Object.prototype.hasOwnProperty.call(L.names, n)) L.names[n] = v; return L; };`,
    `L.get = n => { switch (n) { ${cases(n => `case '${n}': return ${n};`)} default: return L.extra[n]; } };`,
    `L.names = { ${eNames.join(', ')} };`,
    'return L;',
    '}',
    `HOST.layer = { api: ${border.api}, oldest: ${border.oldest}, xr, xrNames: ${JSON.stringify(eNames)} };`,
    '})();',
    '',
  ].join('\n');
}
// the names the layer's e5 text declares (what xrNames lists)
export const layerNames = () => declared(layerParts().filter(p => p.area === 'e5_xr').map(p => p.text).join('\n'));

// ---- a story's side
// text: the story's engine file e5_xr.js (its //#use lines and its own text). Returns { text, take, put }: the block to
// paste in place of today's expansion, the names it takes from the layer (destructured), the names it puts back
export function layered(text, area = 'e5_xr') {
  const P = parts(area), held = new Map(layerParts().filter(p => p.area === area).map(p => [p.name, p.text]));
  const takenParts = [], pasted = [];
  const body = text.replace(/^\/\/#use (.+)\n?/gm, (_, names) => {
    const mine = [];
    for (const n of names.trim().split(/\s+/)) {
      if (!P.has(n)) throw new Error(`tools/engine/${area}.js has no part ${n}`);
      if (held.get(n) === P.get(n)) takenParts.push(P.get(n));
      else { mine.push(P.get(n)); pasted.push(n); }
    }
    return mine.length ? mine.join('\n') + '\n' : '';
  });
  const own = declared(body), lnames = layerNames();
  const take = declared(takenParts.join('\n')).filter(n => !own.includes(n));
  const put = own.filter(n => lnames.includes(n) || IN.includes(n) || OPT.includes(n));
  const out = [
    `// (the headset layer, HOST.layer: this block's shared parts come from layer.js, tools/layer/; ${take.length} names taken, ${put.length} put back)`,
    `const XRL = HOST.layer.xr(); const { ${take.join(', ')} } = XRL.names;`,
    body.replace(/\n*$/, ''),
    ...put.map(n => `XRL.put('${n}', ${n});`),
  ].filter(s => s !== '').join('\n') + '\n';
  return { text: out, take, put, pasted };
}
// the story's bind call: the IN items bare (a missing one fails loudly), the write sinks as their events, the optional ones by typeof
export function bindLine() {
  const ins = IN.map(n => {
    const w = Object.entries(border.writes).find(([, v]) => v.as === n);
    return w ? `${n}: () => { ${w[0]} = 0; }` : n;
  });
  const opt = OPT.map(n => `${n}: typeof ${n} !== 'undefined' ? ${n} : undefined`);
  return `XRL.bind({ ${[...ins, ...opt].join(', ')} });   // (the headset layer: what the story hands it, tools/layer/border.mjs)\n`;
}
