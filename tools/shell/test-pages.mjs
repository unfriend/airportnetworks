// The contract for pages that are not stories (the studio; the modularity and code review, plan row MR, row 13): a page
// declares how a shared room treats it in its STORY_EXTRA entry's room (stories/list.js), and the shell and shared.js
// read it only through HOST.page(key) and HOST.pages() (tools/shell/index/14-starting-and-swapping-stories.js), never
// by its key. docs/agents/shell.md, "Pages that are not stories: the contract".
//   node tools/shell/test-pages.mjs        exit 1 on a failure (one of the cheap checks: node tools/checks.mjs pages)
// Node built-ins only; no browser. Four parts:
//  1. Each STORY_EXTRA entry's room holds only the known fields, each of its type (lock 'room' or 'own').
//  2. The shell's parts (tools/shell/index/, tools/shell/shared/) name no page in code: no STUDIO, no comparison with
//     'studio'; the lines of code that still say studio (the facade member HOST.collab.studio, the menu's button words,
//     the link cards, the relay layout's studio: 1, words a person reads) are counted per file against ALLOW below,
//     which only shrinks: a count above it fails, one below it asks for ALLOW to be lowered. Comments do not count.
//  3. HOST.page, run in a sandbox: the same frozen object twice, the defaults filled, null for a story, a new object
//     after a new list (HOST.live), the defaults for an entry without room.
//  4. The studio's seed (a scene's circle: st.<id>.x = { scene }) carries the studio's COLLAB_V if it ever has one.
import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { fileURLToPath } from 'url';
import { lex } from './units.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
let fails = 0, n = 0;
const ok = (c, what, more) => { n++; if (!c) { fails++; console.log('FAIL ' + what + (more ? ': ' + more : '')); } };
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');

// the fields of room, each with its type (and lock's two words)
export const FIELDS = { lock: 'string', hide: 'boolean', pick: 'boolean', many: 'boolean', scenes: 'boolean', title: 'string', present: 'string' };
// the lines of code that may still say studio, per part (shrink only)
export const ALLOW = {
  'tools/shell/index/02-body.html': 3,   // markup: the trackers' button title, the Add list's hint and its label
  'tools/shell/index/16-menu-and-address.js': 5,   // the link cards' data (open 'studio') and their words
  'tools/shell/index/24-story-copy-and-editor.js': 2,   // the relay's layout of a scene: studio: 1
  'tools/shell/shared/08-headset-menu.js': 2,   // the menu's button words, keyed by page (PAGE_ROW)
  'tools/shell/shared/11-getting-around-and-trackers.js': 1,   // words a person reads
  'tools/shell/shared/17-phone-ar-and-dialog.js': 2,   // words a person reads (the relay's password, the output page)
  'tools/shell/shared/18-talk-and-live-sound.js': 1,   // the facade member HOST.collab.studio (tools/collab.mjs calls it)
};

// ---- 1. the declaration
const sb = { self: {} };
vm.runInNewContext(read('stories/list.js'), sb);
const EXTRA = Array.isArray(sb.self.STORY_EXTRA) ? sb.self.STORY_EXTRA : [];
ok(EXTRA.length > 0, 'stories/list.js declares STORY_EXTRA');
for (const m of EXTRA) {
  const r = m && m.room;
  if (r === undefined) continue;
  ok(r && typeof r === 'object' && !Array.isArray(r), m.key + ': room is an object');
  for (const [k, v] of Object.entries(r || {})) {
    ok(k in FIELDS, m.key + ': room.' + k + ' is a known field', 'known: ' + Object.keys(FIELDS).join(', '));
    if (k in FIELDS) ok(typeof v === FIELDS[k], m.key + ': room.' + k + ' is a ' + FIELDS[k], JSON.stringify(v));
  }
  if (r && 'lock' in r) ok(['room', 'own'].includes(r.lock), m.key + ': room.lock is room or own', JSON.stringify(r.lock));
}
ok(EXTRA.filter(m => m && m.room && m.room.scenes).length <= 1, 'one page at most takes the relay\'s scenes (scenes: a flag, not a mechanism)');

// ---- 2. no page named by key in the shell's code
// each code token of a source (comments dropped): { v: its text, line }
function codeTokens(src, base = 0) {
  const T = lex(src), out = [], NL = [0];
  for (let i = src.indexOf('\n'); i >= 0; i = src.indexOf('\n', i + 1)) NL.push(i + 1);
  const lineAt = s => { let a = 0, b = NL.length - 1; while (a < b) { const m = (a + b + 1) >> 1; if (NL[m] <= s) a = m; else b = m - 1; } return a + 1 + base; };
  T.forEach((t, k) => {
    let v = t.v;
    if (t.t === 'str') {   // a string's text: to its closing quote
      const q = src[t.s]; let i = t.s + 1;
      while (i < src.length && src[i] !== q) i += src[i] === '\\' ? 2 : 1;
      v = src.slice(t.s, i + 1);
    } else if (t.t === 'tpl') {   // a template's chunk: from its ` (or just after the } of a ${ ... }) to its ` or ${
      const P = T[k - 1];
      let i = P && P.t === 'p' && P.v === '}' && P.s + 1 === t.s ? t.s : t.s + 1;
      while (i < src.length && src[i] !== '`' && !(src[i] === '$' && src[i + 1] === '{')) i += src[i] === '\\' ? 2 : 1;
      v = src.slice(t.s, i + 1);
    }
    out.push({ t: t.t, v: v == null ? '' : v, line: lineAt(t.s) });
  });
  return out;
}
// an .html part: its scripts lexed, its markup read line by line (HTML comments dropped)
function htmlTokens(src) {
  const out = [], re = /<script\b[^>]*>([\s\S]*?)<\/script>/g;
  let m, at = 0;
  const markup = (a, b) => {
    const text = src.slice(a, b).replace(/<!--[\s\S]*?-->/g, c => c.replace(/[^\n]/g, ' ')), base = src.slice(0, a).split('\n').length - 1;
    text.split('\n').forEach((l, i) => out.push({ t: 'html', v: l, line: base + i + 1 }));
  };
  while ((m = re.exec(src))) {
    const s0 = m.index + m[0].indexOf('>') + 1;
    markup(at, s0);
    out.push(...codeTokens(m[1], src.slice(0, s0).split('\n').length - 1));
    at = s0 + m[1].length;
  }
  markup(at, src.length);
  return out;
}
// each folder's parts joined as tools/paste.mjs joins them (an .html part may open or close a script), lines mapped back
const seen = {};
for (const d of ['tools/shell/index', 'tools/shell/shared']) {
  const P = fs.readdirSync(path.join(ROOT, d)).filter(x => /^\d\d.*\.(js|html)$/.test(x)).sort().map(f => ({ file: d + '/' + f, text: read(d + '/' + f) }));
  const src = P.map(p => p.text).join(''), at = [];   // at: [first line, part]
  let line = 1;
  for (const p of P) { at.push([line, p.file]); line += p.text.split('\n').length - 1; }
  const partOf = l => { let k = at.length - 1; while (k > 0 && at[k][0] > l) k--; return [at[k][1], l - at[k][0] + 1]; };
  let T;
  try { T = d.endsWith('index') ? htmlTokens(src) : codeTokens(src); } catch (e) { ok(false, d + ' lexed', e.message); continue; }
  const cmp = x => x && x.t === 'p' && ['===', '!==', '==', '!='].includes(x.v), page = x => x && x.t === 'str' && /^['"]studio['"]$/.test(x.v);
  T.forEach((t, k) => {
    const [file, l] = partOf(t.line), where = file + ':' + l;
    if (/studio/i.test(t.v)) (seen[file] = seen[file] || new Set()).add(l);
    if (t.t === 'id' && t.v === 'STUDIO') ok(false, where + ' names STUDIO (read the page through HOST.page)');
    if (page(t) && (cmp(T[k - 1]) || cmp(T[k + 1]))) ok(false, where + ' compares a key with \'studio\' (read the page through HOST.page)');
  });
}
for (const file of Object.keys(ALLOW)) if (!seen[file]) seen[file] = new Set();
for (const [file, S] of Object.entries(seen)) {
  const L = [...S].sort((a, b) => a - b), allow = ALLOW[file] || 0;
  ok(L.length <= allow, file + ': ' + L.length + ' lines of code say studio, ' + allow + ' allowed', 'lines ' + L.join(', ') + ' (read the page through HOST.page, or name the line in ALLOW with its reason)');
  ok(L.length >= allow, file + ': ALLOW holds ' + allow + ' but ' + L.length + ' lines say studio now', 'lower ALLOW in tools/shell/test-pages.mjs (it only shrinks)');
}
for (const file of Object.keys(ALLOW)) ok(fs.existsSync(path.join(ROOT, file)), 'ALLOW names a part that exists: ' + file);

// ---- 3. HOST.page in a sandbox
{
  const src = read('tools/shell/index/14-starting-and-swapping-stories.js');
  // the block between its two marks, '// <host-page>' and '// </host-page>' (a reformat inside them changes nothing here)
  const A = '// <host-page>\n', a = src.indexOf(A), b = src.indexOf('// </host-page>', a);
  ok(a >= 0 && b > a && src.indexOf(A, a + 1) < 0, 'HOST.page\'s block found once in part 14, between its marks');
  if (a >= 0 && b > a) {
    const self = { STORY_EXTRA: EXTRA }, HOST = {};
    vm.runInNewContext(src.slice(a + A.length, b), { self, HOST });
    const keys = EXTRA.map(m => m.key);
    ok(JSON.stringify(HOST.pages()) === JSON.stringify(keys), 'HOST.pages(): the page keys in STORY_EXTRA order', JSON.stringify(HOST.pages()));
    for (const m of EXTRA) {
      const p = HOST.page(m.key);
      ok(p && p === HOST.page(m.key), m.key + ': HOST.page gives the same object twice');
      ok(p && Object.isFrozen(p), m.key + ': its room is frozen');
      ok(p && JSON.stringify(Object.keys(p)) === JSON.stringify(Object.keys(FIELDS)), m.key + ': every field filled', p && JSON.stringify(p));
      for (const [k, v] of Object.entries((m && m.room) || {})) ok(p && p[k] === v, m.key + ': room.' + k + ' read as declared');
    }
    ok(HOST.page('airports') === null && HOST.page('') === null && HOST.page(undefined) === null, 'HOST.page: null for a story and for nothing');
    // a new list (HOST.live) read again; an entry without room (an older list.js) gets the defaults
    const was = HOST.page(keys[0]);
    self.STORY_EXTRA = [{ key: 'studio' }, { key: 'odd', room: { lock: 'nope', hide: 'yes', title: 7 } }];
    const d = HOST.page('studio'), o = HOST.page('odd');
    ok(d && d !== was && d.lock === 'room' && !d.hide && !d.pick && !d.many && !d.scenes && d.title === '' && d.present === '', 'a page without room: the defaults (nothing special in a room)', JSON.stringify(d));
    ok(o && o.lock === 'room' && o.hide === false && o.title === '', 'wrong types and words read as the defaults', JSON.stringify(o));
    self.STORY_EXTRA = undefined;
    ok(HOST.page('studio') === null && HOST.pages().length === 0, 'no STORY_EXTRA: no pages');
  }
}

// ---- 4. the studio's seed and its state version
{
  const studio = fs.readdirSync(path.join(ROOT, 'tools/studio/engine')).filter(f => /\.js$/.test(f)).map(f => read('tools/studio/engine/' + f)).join('\n');
  const cv = /\bCOLLAB_V\s*=\s*(\d+)/.exec(studio);
  const shared = fs.readdirSync(path.join(ROOT, 'tools/shell/shared')).filter(f => /\.js$/.test(f)).map(f => read('tools/shell/shared/' + f)).join('\n');
  const seeds = shared.match(/\[kX\(id\), \{[^}]*\bscene: name \}\]/g) || [];
  ok(seeds.length === 1, 'the studio\'s seed found once in the shared parts ([kX(id), { scene: name }])', seeds.length + ' found');
  if (cv) ok(seeds.every(s => new RegExp('\\bv: ' + cv[1] + '\\b').test(s)), 'the studio states COLLAB_V ' + cv[1] + ': its seed carries v: ' + cv[1], seeds.join(' '));
}

if (process.argv.includes('--lines')) for (const [f, S] of Object.entries(seen)) console.log(f + ': ' + [...S].join(', '));
console.log((fails ? 'FAILED: ' + fails + ' of ' : 'pages: ') + n + ' checks' + (fails ? '' : ' passed'));
process.exitCode = fails ? 1 : 0;
