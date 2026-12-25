// The static half of tools/spec/contract.mjs: the names the stories, the shared engine, the shell and the tools use, read
// from their source text (Node built-ins only). Pure functions on text, so tools/spec/test-contract.mjs can test them
// without a page; the file walks are at the end.
import fs from 'node:fs';
import path from 'node:path';
import { scanFiles } from '../lib/app-files.mjs';

// A source's text with its comments taken out and everything else kept (strings, template literals and regular
// expressions stay as they are, so '//' in an address or a pattern is no comment). A regular expression is told from a
// division by the character before it, as a reader would: after an operator, an opening bracket, a comma or a keyword
// such as return. Good enough for this repository's sources; a stray slash at worst keeps a comment in.
export function stripComments(src) {
  // pieces are pushed and joined once (a string grown a character at a time and searched again and again made this
  // quadratic on the megabyte data files); tail keeps the last few characters kept, for the keyword before a slash
  const parts = [];
  let i = 0, prev = '', tail = '', from = 0;   // prev: the last character that is not white space, outside comments
  const n = src.length, RE_BEFORE = /[(,=:[!&|?{};+\-*%<>~^]/;
  const keep = (a, b) => { if (b > a) { parts.push(src.slice(a, b)); tail = (tail + src.slice(Math.max(a, b - 24), b)).slice(-24); } };
  const word = () => { const m = /([A-Za-z_$][\w$]*)\s*$/.exec(tail); return m ? m[1] : ''; };
  while (i < n) {
    const c = src[i], d = src[i + 1];
    if (c === '/' && d === '/') { keep(from, i); while (i < n && src[i] !== '\n') i++; from = i; continue; }
    if (c === '/' && d === '*') { keep(from, i); const e = src.indexOf('*/', i + 2); i = e < 0 ? n : e + 2; parts.push(' '); tail += ' '; from = i; continue; }
    if (c === '\'' || c === '"' || c === '`') {
      let j = i + 1;
      while (j < n && src[j] !== c) { if (src[j] === '\\') j++; else if (c !== '`' && src[j] === '\n') break; j++; }
      i = j + 1; prev = c; continue;
    }
    if (c === '/') {
      keep(from, i); from = i;
      if (prev === '' || RE_BEFORE.test(prev) || /^(return|typeof|case|in|of|delete|void|throw|new|else|do)$/.test(word())) {
        let j = i + 1, cls = false;
        while (j < n && src[j] !== '\n') {
          if (src[j] === '\\') { j += 2; continue; }
          if (src[j] === '[') cls = true; else if (src[j] === ']') cls = false; else if (src[j] === '/' && !cls) break;
          j++;
        }
        if (src[j] === '/') { j++; while (j < n && /[a-z]/.test(src[j])) j++; i = j; prev = '/'; continue; }
      }
    }
    if (!(c === ' ' || c === '\n' || c === '\t' || c === '\r')) prev = c;
    i++;
  }
  keep(from, n);
  return parts.join('');
}

// HOST.<a> and HOST.<a>.<b> in a text (comments out first): { one: Map name -> count, two: Map 'a.b' -> count }
export function hostUses(src, { strip = true } = {}) {
  const t = strip ? stripComments(src) : src, one = new Map(), two = new Map();
  for (const m of t.matchAll(/(?<![\w$.])HOST\.([A-Za-z_$][\w$]*)(?:\.([A-Za-z_$][\w$]*))?/g)) {
    one.set(m[1], (one.get(m[1]) || 0) + 1);
    if (m[2]) two.set(m[1] + '.' + m[2], (two.get(m[1] + '.' + m[2]) || 0) + 1);
  }
  return { one, two };
}

// What the shell reads of the story's factory return: HOST.cur.<x> and this.cur.<x> (inside HOST's own methods), and
// HOST.cur.collab.<y>
export function curReads(src) {
  const t = stripComments(src), cur = new Set(), collab = new Set();
  for (const m of t.matchAll(/(?<![\w$.])(?:HOST|this)\.cur\.([A-Za-z_$][\w$]*)(?:\.([A-Za-z_$][\w$]*))?/g)) {
    cur.add(m[1]);
    if (m[1] === 'collab' && m[2]) collab.add(m[2]);
  }
  return { cur, collab };
}

// the string given to .peek(...) when it is a literal ('...', "..." or `...` with its ${...} taken out), one per call
export function peekArgs(src) {
  const out = [];
  for (const m of src.matchAll(/\.peek\(\s*(['"`])/g)) {
    const q = m[1]; let j = m.index + m[0].length, s = '', depth = 0;
    while (j < src.length) {
      const c = src[j];
      if (depth === 0 && c === q) break;
      if (c === '\\') { if (depth === 0) s += src[j + 1] === q ? q : ' '; j += 2; continue; }
      if (q === '`' && depth === 0 && c === '$' && src[j + 1] === '{') { depth = 1; j += 2; s += ' 0 '; continue; }
      if (depth > 0) { if (c === '{') depth++; else if (c === '}') depth--; j++; continue; }
      s += c; j++;
    }
    out.push(s);
  }
  return out;
}

const NOT_ROOTS = new Set(('break case catch class const continue debugger default delete do else export extends finally for function if import in ' +
  'instanceof let new of return super switch this throw try typeof var void while with yield await async static get set true false null undefined ' +
  'NaN Infinity Math JSON Object Array Number String Boolean Date Map Set WeakMap WeakSet Promise Symbol Error RegExp Float32Array Float64Array Uint8Array ' +
  'Uint16Array Uint32Array Int32Array Int16Array Int8Array Uint8ClampedArray ArrayBuffer DataView parseInt parseFloat isNaN isFinite performance ' +
  'console window self document location navigator globalThis setTimeout clearTimeout setInterval clearInterval requestAnimationFrame ' +
  'THREE HOST localStorage sessionStorage fetch URL Blob structuredClone queueMicrotask encodeURIComponent decodeURIComponent eval arguments').split(' '));

// The names a peek expression starts from (its free identifiers): XR in 'XR.on && XR.stories', showTab in "showTab('x')".
// Strings inside it, property names after a dot, object keys, arrow and function parameters and its own declarations are
// not roots, nor JavaScript's own words and the page's globals (NOT_ROOTS).
export function peekRoots(expr) {
  const t = peekText(expr), local = declared(t);
  for (const m of t.matchAll(/\bfunction\s+([A-Za-z_$][\w$]*)/g)) local.add(m[1]);
  for (const m of t.matchAll(/\bcatch\s*\(\s*([A-Za-z_$][\w$]*)/g)) local.add(m[1]);
  for (const m of t.matchAll(/(?:^|[^\w$.])([A-Za-z_$][\w$]*)\s*=>/g)) local.add(m[1]);
  for (const m of t.matchAll(/\(([^()]*)\)\s*=>/g)) for (const p of m[1].split(',')) { const w = /^[\s{[.]*([A-Za-z_$][\w$]*)/.exec(p); if (w) local.add(w[1]); }
  for (const m of t.matchAll(/\bfunction\s*[\w$]*\s*\(([^()]*)\)/g)) for (const p of m[1].split(',')) { const w = /^\s*([A-Za-z_$][\w$]*)/.exec(p); if (w) local.add(w[1]); }
  const roots = new Set();
  for (const m of t.matchAll(/(?<![\w$.])([A-Za-z_$][\w$]*)/g)) {
    const w = m[1], after = t.slice(m.index + w.length);
    if (NOT_ROOTS.has(w) || local.has(w) || /^\d/.test(w)) continue;
    if (/^\s*:(?!:)/.test(after) && /[{,]\s*$/.test(t.slice(0, m.index))) continue;   // an object key
    if (/^\s*\.\.\./.test(t.slice(Math.max(0, m.index - 3), m.index))) { /* spread: a root all the same */ }
    roots.add(w);
  }
  return roots;
}

// a peek expression's text as the parsers read it: comments out, each string a 0
const peekText = expr => stripComments(expr).replace(/(['"])(?:\\.|(?!\1)[^\\])*\1/g, ' 0 ');

// the names a text declares with const, let or var: every declarator of a list (const a = f(1, 2), b = 3), and the
// names inside a destructuring pattern (let { b, c: d } = o declares b and d)
export function declared(t) {
  const out = new Set(), n = t.length;
  const pattern = (i) => {   // a { ... } or [ ... ] pattern from i; returns the index after it
    const open = t[i], close = open === '{' ? '}' : ']'; let depth = 0, j = i, part = '';
    for (; j < n; j++) {
      const c = t[j];
      if (c === '{' || c === '[') { depth++; if (depth > 1) part += c; continue; }
      if (c === '}' || c === ']') { depth--; if (depth === 0) { names(part); return j + 1; } part += c; continue; }
      if (c === ',' && depth === 1) { names(part); part = ''; continue; }
      part += c;
    }
    names(part); return j;
    function names(p) { const w = /([A-Za-z_$][\w$]*)\s*(?:=.*)?$/s.exec(p.split(':').pop().replace(/^\s*\.\.\./, '')); if (w) out.add(w[1]); }
  };
  for (const m of t.matchAll(/\b(?:const|let|var)\s+/g)) {
    let i = m.index + m[0].length;
    for (;;) {
      while (i < n && /\s/.test(t[i])) i++;
      if (t[i] === '{' || t[i] === '[') i = pattern(i);
      else { const w = /^[A-Za-z_$][\w$]*/.exec(t.slice(i, i + 80)); if (!w) break; out.add(w[0]); i += w[0].length; }
      // the initialiser, to the next comma at this depth (another declarator) or the end of the statement
      let depth = 0, more = false;
      for (; i < n; i++) {
        const c = t[i];
        if (c === '(' || c === '[' || c === '{') depth++;
        else if (c === ')' || c === ']' || c === '}') { if (depth === 0) break; depth--; }
        else if (depth === 0 && c === ',') { more = true; i++; break; }
        else if (depth === 0 && c === ';') break;
        else if (depth === 0 && /\bof\s$|\bin\s$/.test(t.slice(i - 3, i + 1))) break;
      }
      if (!more) break;
    }
  }
  return out;
}

// The chains a peek expression reads from its roots, one and two members deep: XR.session and XR.session.visibilityState
// in 'XR.session && XR.session.visibilityState', APP.seek in 'APP.seek(3)'. Computed members (APP[k]) end a chain.
export function peekChains(expr) {
  const t = peekText(expr), roots = peekRoots(expr), out = new Set();
  for (const m of t.matchAll(/(?<![\w$.])([A-Za-z_$][\w$]*)((?:\s*\??\.\s*[A-Za-z_$][\w$]*){1,2})/g)) {
    if (!roots.has(m[1])) continue;
    const parts = m[2].split('.').map(x => x.replace(/[\s?]/g, '')).filter(Boolean);
    out.add(m[1] + '.' + parts[0]); if (parts[1]) out.add(m[1] + '.' + parts[0] + '.' + parts[1]);
  }
  return out;
}

// the three.js names a text uses: THREE.Mesh, THREE.LuminanceFormat (comments out first)
export function threeNames(src, { strip = true } = {}) {
  const t = strip ? stripComments(src) : src;
  return new Set([...t.matchAll(/(?<![\w$.])THREE\.([A-Za-z_$][\w$]*)/g)].map(m => m[1]));
}

// The renderer members a text may use, as candidates: renderer.<a>, GL.renderer.<a>, R.<a> and r.<a> (the shell's own
// names for HOST.renderer), and one member further into its parts (renderer.xr.getController, R.state.bindTexture,
// R.properties.get, renderer.info.render). R and r name other things too: the page keeps only those the r128 renderer has;
// in the tools (short: false) only renderer.<a> counts, as their r is mostly a result.
export const RENDERER_PARTS = ['xr', 'state', 'properties', 'info', 'capabilities', 'extensions', 'shadowMap'];
export function rendererNames(src, { strip = true, short = true } = {}) {
  const t = strip ? stripComments(src) : src, out = new Set();
  const re = short ? /(?:(?<![\w$])renderer|(?<![\w$.])(?:R|r))\.([A-Za-z_$][\w$]*)(?:\.([A-Za-z_$][\w$]*))?/g : /(?<![\w$])renderer\.([A-Za-z_$][\w$]*)(?:\.([A-Za-z_$][\w$]*))?/g;
  for (const m of t.matchAll(re)) {
    if (m[1] in Object.prototype || (m[2] && m[2] in Object.prototype)) continue;   // (toString and the like: any object's)
    out.add(m[1]);
    if (m[2] && RENDERER_PARTS.includes(m[1])) out.add(m[1] + '.' + m[2]);
  }
  return out;
}

// the address switches read by hp.get('x') and hp.has('x') (index.html's URLSearchParams of the hash, also handed to
// shared.js and every extra's scripts as hp: the bench's among them)
export function switchReads(src) {
  return new Set([...src.matchAll(/\bhp\.(?:get|has)\(\s*['"]([\w-]+)['"]\s*\)/g)].map(m => m[1]));
}

// a key in quotes ('collabMenus', or the start of a family such as 'collabRoom.'), as a shell file would write it
export const quoted = (src, key) => src.includes('\'' + key + '\'') || src.includes('"' + key + '"') || src.includes('`' + key);

// a FORMAT line: const FORMAT = 'networks-78'
export const formatOf = src => { const m = /\bconst FORMAT = '([^']+)'/.exec(src); return m ? m[1] : null; };
export const versionOf = src => { const m = /\bconst VERSION = '([^']+)'/.exec(src); return m ? m[1] : null; };
export const stampOf = src => { const m = /shell: \{ n: (\d+), id: '([0-9a-f]*)', format: '([^']*)' \},/.exec(src); return m ? { n: +m[1], id: m[2], format: m[3] } : null; };


// ---- the page: element ids, storage keys, address switches, story.json fields

// ids in a page's markup: id="x"
export const markupIds = html => new Set([...html.matchAll(/\bid="([A-Za-z][\w-]*)"/g)].map(m => m[1]));
// ids a script makes: id="x" in a template, .id = 'x', id: 'x' (a candidate list: checked against the uses)
export const scriptIds = src => new Set([...src.matchAll(/\bid\s*(?:=|:)\s*\\?['"`]([A-Za-z][\w-]*)\\?['"`]/g)].map(m => m[1]));
// the ids a text looks up: getElementById('x'), $('x') / byId('x'), querySelector('#x'), '#x' at the start of a string
export function idRefs(src) {
  const out = new Set();
  for (const m of src.matchAll(/(?:getElementById|\bbyId|(?<![\w$.])\$)\(\s*['"`]([A-Za-z][\w-]*)['"`]\s*\)/g)) out.add(m[1]);
  for (const m of src.matchAll(/['"`]#([A-Za-z][\w-]*)(?![\w-])/g)) out.add(m[1]);
  for (const m of src.matchAll(/\[id=['"]?([A-Za-z][\w-]*)/g)) out.add(m[1]);
  return out;
}
// storage keys a text reads or writes by name: localStorage / sessionStorage getItem, setItem, removeItem('x')
export function storageKeys(src) {
  const out = new Set();
  for (const m of src.matchAll(/(?:(?:localStorage|sessionStorage|\bls|\bLS)\.(?:getItem|setItem|removeItem)|\bses\.(?:get|put)|\b(?:getJ|setJ))\(\s*['"`]([A-Za-z][\w.-]*)['"`]/g)) out.add(m[1]);
  // (the shell's settings, one table: a def's store key, and HOST.settings's raw store by name)
  for (const m of src.matchAll(/(?:\bstore:\s*|\bsettings\.(?:raw|put)\(\s*)['"`]([A-Za-z][\w.-]*)['"`]/g)) out.add(m[1]);
  return out;
}
// the address switches a text names in an address: #x, &x, ?x followed by = & or the end of the string
export function addressNames(src) {
  const out = new Set();
  for (const m of src.matchAll(/[#&?]([a-z][a-z0-9]*)(?=[=&'"`])/g)) out.add(m[1]);
  return out;
}
// the story.json fields the shell's entry() reads (index.html's HOST.packages): o.<field> and files['<name>']
export function entryFields(html) {
  const a = html.indexOf('function entry(o) {'); if (a < 0) return null;
  const b = html.indexOf('\n    return m;\n  }', a); if (b < 0) return null;
  const body = html.slice(a, b);
  return [...new Set([...body.matchAll(/\bo\.([a-z][A-Za-z]*)/g)].map(m => m[1]))].sort();
}

// ---- the files

const walk = (d, re, out = []) => {
  if (!fs.existsSync(d)) return out;
  if (fs.statSync(d).isFile()) { out.push(d); return out; }
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) { if (!/^(vendor|node_modules|local|test)$/.test(e.name)) walk(p, re, out); } else if (re.test(e.name)) out.push(p);
  }
  return out;
};
const rel = (root, f) => path.relative(root, f).split(path.sep).join('/');

// The stories' side: every package's src/ (its .js sources: sets, engine layer, data), the shared engine (tools/engine),
// the shell's Stories screen (tools/home) and the studio's engine and sets (tools/studio, never vendor/). Node tools
// (.mjs) are not run in the page and are left out.
export function storySources(root) {
  const files = [];
  for (const k of fs.readdirSync(path.join(root, 'packages')).sort()) walk(path.join(root, 'packages', k, 'src'), /\.js$/, files);
  for (const d of ['tools/engine', 'tools/home', 'tools/studio/engine', 'tools/studio/sets']) walk(path.join(root, d), /\.js$/, files);
  return files.map(f => rel(root, f)).sort();
}
// The tools that drive the page (the suites, the bench and its adb helper, the notes and output tools)
export function toolSources(root) {
  const files = [];
  for (const f of ['tools/smoke.mjs', 'tools/smoke', 'tools/collab.mjs', 'tools/collab', 'tools/live.mjs', 'tools/update.mjs', 'tools/perf.mjs', 'tools/audio.mjs', 'tools/sfx-cues.mjs',
    'tools/output/test-page.mjs', 'tools/bench', 'tools/notes', 'tools/voice/narrate.mjs', 'tools/voice/check.mjs', 'tools/pace.mjs',
    'tools/narration.mjs', 'tools/packages/check.mjs', 'tools/engine/test-bake.mjs']) walk(path.join(root, f), /\.(mjs|js)$/, files);
  return files.map(f => rel(root, f)).sort();
}
// The shell's own files (the app outside the packages): those tools/app-files.mjs marks scan, the story files in their place
// (v373: and the extras' scripts, extras/<key>/*.js: the shell's modules in all but where they live and how they come; none
// in a copy without them). extrasHere: the extras' folders that hold a script; leaveExtras(keys): the scans that follow
// read as if those folders were gone (contract.mjs --write: what each extra alone brings, so a copy without it is not
// read as broken)
let LEAVE = new Set();
export const leaveExtras = keys => { LEAVE = new Set(keys || []); };
export const extrasHere = root => {
  const d = path.join(root, 'extras');
  try { return fs.readdirSync(d, { withFileTypes: true }).filter(e => e.isDirectory() && fs.readdirSync(path.join(d, e.name)).some(f => f.endsWith('.js'))).map(e => e.name).sort(); } catch (e) { return []; }
};
const extraScripts = root => extrasHere(root).filter(k => !LEAVE.has(k)).flatMap(k => fs.readdirSync(path.join(root, 'extras', k)).filter(f => f.endsWith('.js')).map(f => 'extras/' + k + '/' + f)).sort();
export const shellFiles = root => scanFiles(root).filter(f => fs.existsSync(path.join(root, f))).concat(extraScripts(root));
// the developer tools' folders here (extras/<key>/ whose extra.json says dev: true; the developer tools as folders, the
// modularity and code review, plan row MR, row 10): their scripts are the tools' code wherever they live, so their peek
// calls count (peekFiles) and they speak for the tools (audienceFiles), with no line per tool in either list
export const devExtras = root => extrasHere(root).filter(k => !LEAVE.has(k)).filter(k => { try { return JSON.parse(fs.readFileSync(path.join(root, 'extras', k, 'extra.json'), 'utf8')).dev === true; } catch (e) { return false; } });
const devScripts = root => devExtras(root).flatMap(k => fs.readdirSync(path.join(root, 'extras', k)).filter(f => f.endsWith('.js')).map(f => 'extras/' + k + '/' + f)).sort();
// the shell's modules: its files but the page itself, the stories' built files and the service worker (their HOST.a.b
// forms are pinned with the tools')
export const moduleFiles = root => shellFiles(root).filter(f => !/^stories\//.test(f) && !['index.html', 'engine.js', 'sw.js'].includes(f));
// the files whose top-level names a peek root may be: every package's built main.js, the studio's built files and the
// shell's own files
export const declFiles = root => fs.readdirSync(path.join(root, 'packages')).sort().map(k => 'packages/' + k + '/main.js')
  .filter(f => fs.existsSync(path.join(root, f))).concat(shellFiles(root).filter(f => f !== 'sw.js'));
// the names a file declares (function, const, let, var or class at any depth: a candidate list, as peek reaches a
// story's closure)
export const declNames = src => new Set([...src.matchAll(/\b(?:function\*?|const|let|var|class)\s+([A-Za-z_$][\w$]*)/g)].map(m => m[1]));
// the files whose peek calls count: the shell's and the tools' (the developer tools in extras/ among them: devScripts)
export const peekFiles = root => ['index.html', 'shared.js'].filter(f => fs.existsSync(path.join(root, f)))
  .concat(devScripts(root), toolSources(root));

// the highest shell number a package's story.json needs, and which package
export function topNeeds(root) {
  let n = 0, key = '';
  for (const k of fs.readdirSync(path.join(root, 'packages')).sort()) {
    const f = path.join(root, 'packages', k, 'story.json');
    let j = null; try { j = JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { /* no story.json */ }
    if (j && Number.isInteger(j.needs) && j.needs > n) { n = j.needs; key = k; }
  }
  return { n, key };
}

const sorted = m => Object.fromEntries([...m].sort((a, b) => a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));

// Everything the static scan finds, in the shape tools/spec/host.json keeps (counts only for the report: the check
// compares names)
export function scanAll(root) {
  const read = f => fs.readFileSync(path.join(root, f), 'utf8');
  const add = (into, from) => { for (const [k, v] of from) into.set(k, (into.get(k) || 0) + v); };
  const s1 = new Map(), s2 = new Map(), t1 = new Map(), t2 = new Map(), three = new Set(), rend = new Set();
  const src = storySources(root), tools = toolSources(root), mods = moduleFiles(root);
  for (const f of src) { const x = read(f), u = hostUses(x); add(s1, u.one); add(s2, u.two); threeNames(x).forEach(n => three.add(n)); rendererNames(x).forEach(n => rend.add(n)); }
  for (const f of tools) { const x = read(f), u = hostUses(x); add(t1, u.one); add(t2, u.two); threeNames(x).forEach(n => three.add(n)); rendererNames(x, { short: false }).forEach(n => rend.add(n)); }
  for (const f of mods) add(t2, hostUses(read(f)).two);
  // three.js names and renderer members in the shell too (its built files: the studio pastes r128's own loaders)
  for (const f of shellFiles(root).concat(fs.existsSync(path.join(root, 'lowpoly.js')) ? ['lowpoly.js'] : [])) { const x = read(f); threeNames(x).forEach(n => three.add(n)); rendererNames(x).forEach(n => rend.add(n)); }
  const cur = new Set(), collab = new Set();
  for (const f of shellFiles(root)) { if (/^stories\//.test(f)) continue; const r = curReads(read(f)); r.cur.forEach(x => cur.add(x)); r.collab.forEach(x => collab.add(x)); }
  const roots = new Map(), chains = new Set();
  for (const f of peekFiles(root)) for (const a of peekArgs(read(f))) { for (const r of peekRoots(a)) roots.set(r, (roots.get(r) || 0) + 1); peekChains(a).forEach(c => chains.add(c)); }
  // where each root is declared (a root declared nowhere is a guarded read, or text the parser took for a name)
  const decl = {};
  for (const f of declFiles(root)) { const d = declNames(read(f)); for (const r of roots.keys()) if (d.has(r)) (decl[r] ||= []).push(f); }
  const switches = new Set();
  for (const f of shellFiles(root)) switchReads(read(f)).forEach(x => switches.add(x));
  return { files: src.length, toolFiles: tools.length, moduleFiles: mods.length, members: sorted(s1), forms: sorted(s2), toolMembers: sorted(t1),
    toolForms: sorted(t2), curReads: [...cur].sort(), collabReads: [...collab].sort(), peekRoots: sorted(roots), peekDecl: Object.fromEntries(Object.entries(decl).sort((a, b) => a[0] < b[0] ? -1 : 1)),
    peekChains: [...chains].sort(), three: [...three].sort(), renderer: [...rend].sort(), switches: [...switches].sort() };
}

// The page side, in the shape tools/spec/page.json keeps: the shell's element ids that the stories (with the engine and
// the studio) or the tools look up, where each is made ('html' for index.html's markup, else the shell file whose script
// makes it) and who looks it up; the storage keys the tools read or write that the shell names too; the address switches
// the shell reads that the tools put in an address; the story.json fields the shell's entry() reads and the fields the
// packages' story.json files hold
export function scanPage(root) {
  const read = f => fs.readFileSync(path.join(root, f), 'utf8');
  const html = read('index.html'), shell = shellFiles(root).filter(f => !/^stories\//.test(f) && f !== 'engine.js');   // (engine.js: the stories' own parts)
  const made = new Map();
  for (const id of markupIds(html)) made.set(id, 'html');
  for (const f of shell) for (const id of scriptIds(read(f))) if (!made.has(id)) made.set(id, f);
  const who = new Map(), mark = (ids, w) => { for (const id of ids) if (made.has(id)) (who.get(id) || who.set(id, new Set()).get(id)).add(w); };
  for (const f of storySources(root)) mark(idRefs(stripComments(read(f))), 'stories');
  for (const f of toolSources(root)) mark(idRefs(read(f)), 'tools');
  const ids = {};
  for (const id of [...who.keys()].sort()) ids[id] = { made: made.get(id), by: [...who.get(id)].sort().join('+') };
  const shellText = shell.map(read).join('\n');
  const storage = {};
  for (const f of toolSources(root)) for (const k of storageKeys(read(f))) if (quoted(shellText, k)) (storage[k] ||= new Set()).add(f);
  const tk = {}; for (const k of Object.keys(storage).sort()) tk[k] = [...storage[k]].sort();
  // every storage key the shell and the stories read or write by name (a person's settings survive a release only under
  // the same names), each with where it is named
  const settings = {};
  for (const f of shell.concat(storySources(root))) for (const k of storageKeys(read(f))) (settings[k] ||= new Set()).add(f);
  const sk = {}; for (const k of Object.keys(settings).sort()) sk[k] = [...settings[k]].sort();
  const shellSw = new Set(); for (const f of shell) switchReads(read(f)).forEach(x => shellSw.add(x));
  const storySw = new Set(); for (const f of storySources(root)) switchReads(stripComments(read(f))).forEach(x => storySw.add(x));
  const toolSw = new Set(); for (const f of toolSources(root)) addressNames(read(f)).forEach(x => toolSw.add(x));
  const fields = new Set();
  for (const k of fs.readdirSync(path.join(root, 'packages')).sort()) {
    const f = path.join(root, 'packages', k, 'story.json');
    if (fs.existsSync(f)) try { Object.keys(JSON.parse(fs.readFileSync(f, 'utf8'))).forEach(x => fields.add(x)); } catch (e) { fields.add('(unreadable ' + k + ')'); }
  }
  return { ids, storage: tk, settings: sk, switches: [...shellSw].filter(x => toolSw.has(x)).sort(), shellSwitches: [...shellSw].sort(),
    storySwitches: [...storySw].filter(x => toolSw.has(x) && !shellSw.has(x)).sort(),
    entryFields: entryFields(html), storyFields: [...fields].sort() };
}

// ---- HOST's groups (the modularity and code review, plan row MR, row 8; docs/spec/README.md, "HOST's groups")
// tools/spec/surface.json puts every HOST name, and every HOST.collab member, in one of three groups: story (a story's
// code and the engine's parts may use it), shell (the shell's own code, its Stories screen, its modules, the extras) and
// tools (the bench, the developer modules, the tests). A group is the lowest audience allowed: the shell may use story
// names, the tools any. only: [keys] narrows a story name to those stories (the older stories' seam; the studio is the key
// studio); forms splits a name by its second name (HOST.bench.ab story, the rest of HOST.bench tools). Its files map says
// which audience each file speaks for. These functions are pure but for the file walks; contract.mjs's groups check and
// tools/packages/check.mjs call them.
export const GROUPS = ['story', 'shell', 'tools'];
const RANK = { story: 0, shell: 1, tools: 2 };
// the default files map (seedSurface writes it; surface.json is edited by hand from then on). The first glob that matches
// a file is its audience: story (every story: what the engine runs reaches them all), story:<key> (that story alone;
// story:<package> is the package the path names), shell, tools, or skip (a built file whose sources are read, or a file
// whose text only names HOST). ** is any folders, * any name within one
export const FILES_SEED = {
  'packages/pass/src/gen/**': 'skip',   // (another story's sources copied in by the pass story's build, git-ignored)
  'packages/*/src/**': 'story:<package>',
  'tools/engine/**/*.js': 'story',
  'tools/packages/template*/engine/**': 'story', 'tools/packages/template*/sets/**': 'story',
  'tools/studio/engine/**': 'story:studio',
  'tools/studio/sets/**': 'story:studio',
  'index.html': 'skip', 'shared.js': 'skip', 'home.js': 'skip', 'engine.js': 'skip', 'globe-land.js': 'skip', 'film-layer.js': 'skip', 'stories/studio*.js': 'skip',
  'architecture.html': 'skip',
  'tools/shell/**': 'shell',
  'tools/home/*.js': 'shell',
  'tools/extras/template/**': 'shell',
  'extras/*/*.js': 'shell',
  'stories/list.js': 'shell',
  'sw.js': 'shell', 'sfx.js': 'shell', 'occlusion.js': 'shell', 'ik.js': 'shell', 'bodies.js': 'shell', 'flight.js': 'shell', 'output.js': 'shell',
  'tools/spec/**': 'skip',
  'tools/**': 'tools',
};

// a glob of the files map as a pattern: ** any folders (and the files in them), * any name within one folder
export const globRe = g => new RegExp('^' + g.split(/(\*\*\/?|\*)/).map(p => (p === '**/' ? '(?:.*/)?' : p === '**' ? '.*' : p === '*' ? '[^/]*'
  : p.replace(/[.+?^${}()|[\]\\]/g, '\\$&'))).join('') + '$');

// the audience a file speaks for, by the first glob of the files map that matches its path: { aud, key, glob } (aud story,
// shell, tools or skip; key the one story it speaks for, '' every story), or null when no glob matches
export function audienceOf(file, files) {
  for (const [g, v] of Object.entries(files || {})) {
    if (!globRe(g).test(file)) continue;
    const [aud, key = ''] = String(v).split(':');
    return { aud, key: key === '<package>' ? file.split('/')[1] || '' : key, glob: g };
  }
  return null;
}

// the files the groups are read in: the app's own (row 1's list, tools/app-files.mjs, with the extras' scripts), every
// other top-level script and page of the app, the story files, every package's src/ and every tool (vendor, node_modules,
// local and test folders left out), each with its audience ({ file, aud, key, glob }; aud null when no glob matches). A
// developer tool's folder (devExtras) speaks for the tools before the files map is asked (its glob given as
// 'extras/<key>/ (dev: true)'), so a tool moved into extras/ keeps its audience with no line of its own
export function audienceFiles(root, files) {
  const dev = devExtras(root), devOf = f => { const m = /^extras\/([^/]+)\//.exec(f); return m && dev.includes(m[1]) ? { aud: 'tools', key: '', glob: 'extras/' + m[1] + '/ (dev: true)' } : null; };
  const out = new Set(shellFiles(root));
  for (const e of fs.readdirSync(root, { withFileTypes: true })) if (e.isFile() && /\.(js|html)$/.test(e.name)) out.add(e.name);
  for (const d of ['stories', 'extras', 'packages', 'tools']) {
    const re = d === 'tools' ? /\.(m?js|html)$/ : /\.js$/;
    for (const f of walk(path.join(root, d), re)) { const r = rel(root, f); if (d !== 'packages' || /^packages\/[^/]+\/src\//.test(r)) out.add(r); }
  }
  return [...out].sort().map(f => { const a = devOf(f) || audienceOf(f, files); return { file: f, aud: a ? a.aud : null, key: a ? a.key : '', glob: a ? a.glob : '' }; });
}

// A write of HOST.a (or HOST.a.b) as the groups read it (the second modularity review's row 7, story-contract-3, and its
// review): = after it, with any space before it (+=, ||= and the like too; never == or =>), ++ or -- after it on its line or
// before it, delete before it, the target of a for (... of / in), or a destructuring target ([HOST.a] = ..., ({ k: HOST.a }
// = o), nested too). t: the text (comments out or not), i: where HOST starts, j: where the name ends. A deeper member
// (HOST.a.b.c = ..., HOST.a[0] = ...) is a write into a's or a.b's object, read through it: WRITE_RE sees no = at j
export const WRITE_RE = /^(?:\s*(?:[-+*/%&|^]|\*\*|<<|>>>?|&&|\|\||\?\?)?=(?![=>])|[ \t]*(?:\+\+|--))/;
const WRITE_HEAD = /(?:\+\+|--|(?<![\w$.])delete)\s*$/, ENDS = /^\s*(?:\??\.|\[|\(|`)/;
export function isWrite(t, i, j) {
  if (WRITE_RE.test(t.slice(j, j + 400))) return true;
  if (ENDS.test(t.slice(j, j + 40))) return false;   // (the chain goes on: a deeper member's, or a call's)
  const head = t.slice(Math.max(0, i - 40), i);
  if (WRITE_HEAD.test(head)) return true;
  if (/(?<![\w$.])for\s*\(\s*$/.test(head) && /^\s+(?:of|in)(?![\w$])/.test(t.slice(j, j + 20))) return true;
  return inPattern(t, i, j);
}
// is t[i, j) a destructuring target: an element of [ ... ] or a value of { ... } (never a member's [ ]) whose closing
// bracket is followed by a bare = (a pattern inside a pattern too, four deep at most); the scan stops at a ; or ( first
const OPENS = '([{', CLOSES = ')]}', P_HEAD = /(?:[[,:]|\.\.\.)\s*$/, P_TAIL = /^\s*[,\]}]/;
function inPattern(t, i, j) {
  if (!P_HEAD.test(t.slice(Math.max(0, i - 8), i)) || !P_TAIL.test(t.slice(j, j + 8))) return false;
  let a = i, b = j;
  for (let level = 0; level < 4; level++) {
    let d = 0, o = -1, e = -1;
    for (let k = a - 1; k >= 0 && k >= a - 2000; k--) {
      const c = t[k];
      if (c === ';' && !d) return false;
      if (CLOSES.includes(c)) d++;
      else if (OPENS.includes(c)) { if (!d) { o = k; break; } d--; }
    }
    if (o < 0 || t[o] === '(') return false;
    if (t[o] === '[' && /[\w$)\]]\s*$/.test(t.slice(Math.max(0, o - 40), o))) return false;   // (a member's [ ]: x[HOST.a] = ...)
    d = 0;
    for (let k = b; k < t.length && k < b + 4000; k++) {
      const c = t[k];
      if (OPENS.includes(c)) d++;
      else if (CLOSES.includes(c)) { if (!d) { e = k; break; } d--; }
    }
    if (e < 0 || CLOSES.indexOf(t[e]) !== OPENS.indexOf(t[o])) return false;
    const rest = t.slice(e + 1, e + 400);
    if (/^\s*=(?![=>])/.test(rest)) return true;
    if (!P_TAIL.test(rest) || !P_HEAD.test(t.slice(Math.max(0, o - 8), o))) return false;   // (no pattern inside a pattern either)
    a = o; b = e + 1;
  }
  return false;
}
// HOST names in a text as the groups read them (comments out first): one: Map a -> count of HOST.a; two: Map 'a.b' ->
// count of HOST.a.b; bare: Map a -> count of HOST.a with no second name (a read of the whole: if (HOST.bench), const Co =
// HOST.collab). An alias (const Co = HOST.collab) counts each Co.<b> of the file as HOST.collab.<b>. A write HOST.a = ...
// (isWrite: the shell setting its own member; +=, ++, delete and a destructuring target too) is no use: it goes into
// write, Map a -> count (the second modularity review's row 7, story-contract-3: in a story's file a write is a use that
// needs the entry's w); a write HOST.a.b = ... is a use of the form a.b and goes into write2 too, Map 'a.b' -> count (in a
// story's file it needs the form's or the collab member's w). Nor is a template's HOST.${...}. Space around the first dot
// (HOST . a) is read as HOST.a
export function hostForms(src) {
  const t = stripComments(src), one = new Map(), two = new Map(), bare = new Map(), write = new Map(), write2 = new Map(), inc = (m, k) => m.set(k, (m.get(k) || 0) + 1);
  for (const m of t.matchAll(/(?<![\w$.])HOST\s*\.\s*([A-Za-z_$][\w$]*)(?:\s*\??\.\s*([A-Za-z_$][\w$]*))?/g)) {
    const j = m.index + m[0].length, after = t.slice(j, j + 3);
    if (m[1].endsWith('$') && after[0] === '{') continue;
    const w = isWrite(t, m.index, j);
    if (!m[2] && w) { inc(write, m[1]); continue; }
    inc(one, m[1]);
    if (m[2]) { inc(two, m[1] + '.' + m[2]); if (w) inc(write2, m[1] + '.' + m[2]); } else inc(bare, m[1]);
  }
  // (an alias's reach: from its declaration to the end of the block it is declared in, braces counted)
  for (const a of t.matchAll(/\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*HOST\.([A-Za-z_$][\w$]*)\s*[;,\n]/g)) {
    let end = a.index + a[0].length, depth = 0;
    for (; end < t.length; end++) { const c = t[end]; if (c === '{') depth++; else if (c === '}' && --depth < 0) break; }
    const re = new RegExp('(?<![\\w$.])' + a[1].replace(/\$/g, '\\$') + '\\s*\\??\\.\\s*([A-Za-z_$][\\w$]*)', 'g');
    for (const m of t.slice(a.index + a[0].length, end).matchAll(re)) inc(two, a[2] + '.' + m[1]);
  }
  return { one, two, bare, write, write2 };
}

// The ways of reaching HOST that hostForms cannot read, as [{ form, at }] (at: the index of its first use on a line that is
// no comment, in the text as it is; -1 when none is found): a whole-object alias (const H = HOST), destructuring
// (const { collab } = HOST), HOST passed as a value (f(HOST)), HOST?.a, HOST[name] and window.HOST (self., globalThis.).
// A story's code is refused them, so a use cannot slip past its group; typeof HOST, a parameter named HOST
// (function (HOST)) and a test of it (HOST && HOST.a) stay
const ESCAPES = [
  ['window.HOST', /(?<![\w$.])(?:window|self|globalThis)\s*\.\s*HOST(?![\w$])/g],
  ['HOST?.', /(?<![\w$.])HOST\s*\?\./g],
  ['HOST[', /(?<![\w$.])HOST\s*\[/g],
  ['} = HOST', /\}\s*=\s*HOST(?![\w$])(?!\s*(?:\??\.|\[))/g],
  ['= HOST', /(?<![=!<>}\s])\s*=\s*HOST(?![\w$])(?!\s*(?:\??\.|\[|=))/g],
  ['f(HOST)', /(?<!\bfunction\s*(?:[A-Za-z_$][\w$]*\s*)?)(?:\(|,)\s*HOST\s*(?=[,)])/g],
];
export function hostEscapes(src) {
  const t = stripComments(src), out = [];
  for (const [form, re] of ESCAPES) {
    if (!(re.lastIndex = 0, re.test(t))) continue;
    let at = -1;
    for (const m of src.matchAll(new RegExp(re.source, 'g'))) {
      const line = src.slice(src.lastIndexOf('\n', m.index) + 1, m.index);
      if (!/^\s*(\/\/|\/?\*)/.test(line) && !line.includes('//')) { at = m.index; break; }
    }
    out.push({ form, at });
  }
  return out;
}

// the keys of an object literal whose head a pattern finds (const HOST = {, HOST.collab = {): its own keys, getters and
// methods, not those of objects inside it; null when the head is not in the text
export function literalKeys(src, head) {
  const t = stripComments(src), a = t.search(head);
  if (a < 0) return null;
  const n = t.length, out = [];
  let i = t.indexOf('{', a), depth = 0, expect = false;
  for (; i < n; i++) {
    const c = t[i];
    if (c === '\'' || c === '"' || c === '`') { let j = i + 1; while (j < n && t[j] !== c) { if (t[j] === '\\') j++; j++; } i = j; expect = false; continue; }
    if (c === '/') {   // (a regular expression: skipped whole, so a brace in it is not counted)
      const before = t.slice(Math.max(0, i - 12), i).replace(/\s+$/, '');
      if (/[(,=:[!&|?{};]$/.test(before) || /\breturn$/.test(before)) {
        let j = i + 1, cls = false;
        while (j < n && t[j] !== '\n') { if (t[j] === '\\') { j += 2; continue; } if (t[j] === '[') cls = true; else if (t[j] === ']') cls = false; else if (t[j] === '/' && !cls) break; j++; }
        if (t[j] === '/') { i = j; continue; }
      }
    }
    if (c === '{' || c === '(' || c === '[') { depth++; if (depth === 1) expect = true; continue; }
    if (c === '}' || c === ')' || c === ']') { if (--depth === 0) return out; continue; }
    if (depth === 1 && c === ',') { expect = true; continue; }
    if (depth === 1 && expect && /\S/.test(c)) {
      const m = /^(?:(?:get|set|async)\s+(?=[A-Za-z_$*]))?\*?\s*([A-Za-z_$][\w$]*)\s*[:(,}]/.exec(t.slice(i, i + 200));
      if (m) out.push(m[1]);
      expect = false;
    }
  }
  return out;
}

// What the code reads and sets, for the groups: uses (name -> Map file -> { aud, key, one, bare, two: Map b -> count, write:
// the count of HOST.name = ... in a story's file, w2: Map b -> the count of HOST.name.b = ... in a story's file }),
// collabUses (member -> Map file -> { aud, key, write: the count of HOST.collab.member = ... in a story's file }), nowhere (the files that use HOST in no audience), escapes (a story's
// file reaching HOST in a form the groups cannot read: { file, key, form }), set (name -> the files
// that set it: HOST's literal, HOST.a = in the app's files), collabSet (the members of HOST.collab's literal) and files.
export function groupUses(root, files) {
  const list = audienceFiles(root, files), uses = new Map(), collabUses = new Map(), set = new Map(), nowhere = [], escapes = [];
  let collabSet = null;
  const read = f => fs.readFileSync(path.join(root, f), 'utf8');
  for (const e of list) {
    const text = read(e.file);
    if (!/(?<![\w$.])HOST\b/.test(text)) continue;
    // (what the app sets: its own files, the parts they are pasted from and the built files skipped below)
    if (!/^(tools|packages)\//.test(e.file) || /^tools\/shell\//.test(e.file)) {
      const st = stripComments(text);
      for (const m of st.matchAll(/(?<![\w$.])HOST\.([A-Za-z_$][\w$]*)\s*=(?![=>])/g)) (set.get(m[1]) || set.set(m[1], new Set()).get(m[1])).add(e.file);
      if (/\bconst HOST = \{/.test(st)) for (const k of literalKeys(text, /\bconst HOST = \{/) || []) (set.get(k) || set.set(k, new Set()).get(k)).add(e.file);
      if (!collabSet && /\bHOST\.collab = \{/.test(st)) collabSet = literalKeys(text, /\bHOST\.collab = \{/);
    }
    if (e.aud === 'skip') continue;
    if (e.aud === 'story') for (const x of hostEscapes(text)) escapes.push({ file: e.file, key: e.key, form: x.form });
    const u = hostForms(text), wr = e.aud === 'story' ? u.write : new Map(), wr2 = e.aud === 'story' ? u.write2 : new Map();   // (a story's file: its writes are uses too, row 7)
    if (!u.one.size && !u.two.size && !wr.size) continue;
    if (!e.aud) { nowhere.push(e.file); continue; }
    for (const [a, c] of u.one) {
      const by = uses.get(a) || uses.set(a, new Map()).get(a);
      by.set(e.file, { aud: e.aud, key: e.key, one: c, bare: u.bare.get(a) || 0, two: new Map(), write: 0, w2: new Map() });
    }
    for (const [a, c] of wr) {
      const by = uses.get(a) || uses.set(a, new Map()).get(a);
      if (!by.has(e.file)) by.set(e.file, { aud: e.aud, key: e.key, one: 0, bare: 0, two: new Map(), write: 0, w2: new Map() });
      by.get(e.file).write = c;
    }
    for (const [ab, c] of u.two) {
      const [a, b] = ab.split('.'), by = uses.get(a) || uses.set(a, new Map()).get(a);
      if (!by.has(e.file)) by.set(e.file, { aud: e.aud, key: e.key, one: 0, bare: 0, two: new Map(), write: 0, w2: new Map() });
      by.get(e.file).two.set(b, c);
      if (wr2.has(ab)) by.get(e.file).w2.set(b, wr2.get(ab));
      if (a === 'collab') { const cm = collabUses.get(b) || collabUses.set(b, new Map()).get(b); cm.set(e.file, { aud: e.aud, key: e.key, write: wr2.get(ab) || 0 }); }
    }
  }
  return { uses, collabUses, set, collabSet: collabSet || [], nowhere, escapes, files: list };
}

// may an audience (aud, key) use an entry ({ g, only })? tools any; shell story and shell; a story (key '' every story, as
// the engine's parts) only story entries, and one with only: [keys] only where its key is listed
export function allowed(entry, aud, key) {
  if (!entry || !(entry.g in RANK)) return false;
  if (aud === 'tools') return true;
  if (aud === 'shell') return RANK[entry.g] <= 1;
  if (aud !== 'story' || entry.g !== 'story') return false;
  return !entry.only || (!!key && entry.only.includes(key));
}
// a name's entry for a second name: its forms' entry where it has one (a group, or { g, only }), else its rest's (the
// second modularity review's row 7: rest: "shell" on HOST.xr, room and anchor, whose forms list the members stories use, so
// a member not listed is the shell's), else its own
export const formEntry = (e, b) => { const f = e && e.forms && b !== undefined ? e.forms[b] : undefined; return f !== undefined ? (typeof f === 'string' ? { g: f } : f) : e && e.rest && b !== undefined ? { g: e.rest, rest: true } : e; };
const said = e => e.g + (e.only ? ` (only ${e.only.join(', ')})` : '');
const PLACE = 'tools/spec/surface.json';
export const ESCAPE_FIX = 'write each use out as HOST.name or HOST.name.member (an alias of one name, const Co = HOST.collab, is read; typeof HOST and a test of HOST stay)';

// What breaks the groups, as sentences: a file using HOST in no audience, a name or member used or set in no group, a use
// its audience may not make, an only name in code every story runs, an entry that is malformed or names nothing. surface:
// the parsed surface.json; G: groupUses(root, surface.files); page: host.json's types (the page's second look: a name it
// showed counts as set). Returns { breaks, counts }
export function groupBreaks(surface, G, page = {}) {
  const S = surface || {}, H = S.host || {}, C = S.collab || {}, U = S.unused || {}, unusedH = new Set(U.host || []), unusedC = new Set(U.collab || []);
  const breaks = [], say = l => breaks.push(l);
  const firstOf = by => { const fs2 = [...by.keys()]; return fs2[0] + (fs2.length > 1 ? ` and ${fs2.length - 1} more` : ''); };
  for (const x of G.escapes || []) say(`${x.file} (${x.key ? 'the story ' + x.key : 'code every story runs (the engine\'s parts)'}) reaches HOST as ${x.form}, which the groups cannot read: ${ESCAPE_FIX}`);
  for (const f of G.nowhere) say(`${f} uses HOST but is in no audience: add a glob for it to ${PLACE}'s files (story, story:<key>, shell, tools or skip)`);
  // the entries themselves
  const entryBad = (where, e, form) => {
    if (!e || typeof e !== 'object') return `${where} is no entry: write { "g": "story" }, "shell" or "tools" as g`;
    if (!(e.g in RANK)) return `${where} has g ${JSON.stringify(e.g)}: one of story, shell, tools`;
    if (e.only !== undefined && (!Array.isArray(e.only) || !e.only.length || e.only.some(k => typeof k !== 'string'))) return `${where}'s only is no list of story keys`;
    if (e.only && e.g !== 'story') return `${where} has only but is ${e.g}: only narrows a story name`;
    if (e.w !== undefined && e.w !== true) return `${where}'s w is ${JSON.stringify(e.w)}: true (a story may write it) or none`;
    if (e.w && e.g !== 'story') return `${where} has w but is ${e.g}: w lets a story write a story name`;
    if (e.does !== undefined && typeof e.does !== 'string') return `${where}'s does is no text`;
    if (e.rest !== undefined && (form || !(e.rest in RANK) || RANK[e.rest] <= RANK[e.g])) return `${where}'s rest is ${JSON.stringify(e.rest)}: the group of a second name its forms do not list, shell or tools, above the name's own`;
    if (!form && e.forms !== undefined) {
      if (!e.forms || typeof e.forms !== 'object') return `${where}'s forms is no object`;
      for (const [b, f] of Object.entries(e.forms)) { const x = entryBad(`${where}.forms.${b}`, typeof f === 'string' ? { g: f } : f, true); if (x) return x; }
    }
    return '';
  };
  for (const [n, e] of Object.entries(H)) { const x = entryBad(`HOST.${n}`, e); if (x) say(x); }
  for (const [n, e] of Object.entries(C)) { const x = entryBad(`HOST.collab.${n}`, e, true); if (x) say(x); }
  // HOST names: each used one in a group, each use allowed
  const pageHas = n => page[n] && page[n] !== 'optional';
  for (const [n, by] of [...G.uses].sort()) {
    const e = H[n];
    if (!e) { say(`HOST.${n}, used by ${firstOf(by)}, is in no group: add "${n}": { "g": "story" } to ${PLACE}'s host (or "shell", "tools": the lowest audience that may use it; story only if a story or the engine's parts may)` + (unusedH.has(n) ? ', and take it out of unused' : '')); continue; }
    if (unusedH.has(n)) say(`HOST.${n} is listed as unused, but ${firstOf(by)} uses it: take it out of ${PLACE}'s unused`);
    if (n === 'collab') continue;   // (its members: below)
    for (const [f, u] of by) {
      const bad = [];
      // (row 7, story-contract-3: a story's HOST.a = ... is a use of a, and one its entry lets a story write: w)
      if (u.write && allowed(e, u.aud, u.key) && !e.w) say(writeBad(f, u, n));
      if (u.write && !allowed(e, u.aud, u.key)) bad.push([`HOST.${n} = ...`, e]);
      if (u.bare && !allowed(e, u.aud, u.key) && !Object.keys(e.forms || {}).some(b => allowed(formEntry(e, b), u.aud, u.key))) bad.push([`HOST.${n}`, e]);
      for (const b of u.two.keys()) { const fe = formEntry(e, b); if (!allowed(fe, u.aud, u.key)) bad.push([`HOST.${n}.${b}`, fe]); else if (u.w2 && u.w2.get(b) && !fe.w) say(writeBad(f, u, `${n}.${b}`)); }
      for (const [what, fe] of bad) say(useBad(f, u, what, fe));
    }
  }
  // HOST.collab's members, the same way
  if (H.collab) {
    for (const [m, by] of [...G.collabUses].sort()) {
      const e = C[m];
      if (!e) { say(`HOST.collab.${m}, used by ${firstOf(by)}, is in no group: add "${m}": { "g": "story" } to ${PLACE}'s collab (or "shell", "tools")` + (unusedC.has(m) ? ', and take it out of unused' : '')); continue; }
      if (unusedC.has(m)) say(`HOST.collab.${m} is listed as unused, but ${firstOf(by)} uses it: take it out of ${PLACE}'s unused`);
      for (const [f, u] of by) { if (!allowed(e, u.aud, u.key)) say(useBad(f, u, `HOST.collab.${m}`, e)); else if (u.write && !e.w) say(writeBad(f, u, `collab.${m}`)); }
    }
  }
  // what is set: each in a group or listed as unused; each entry names something set or used
  const setNames = new Set([...G.set.keys(), ...Object.keys(page).filter(pageHas)]);
  for (const n of [...setNames].sort()) if (!H[n] && !unusedH.has(n) && !G.uses.has(n)) say(`HOST.${n} is set by ${[...(G.set.get(n) || ['the page (host.json)'])].join(', ')} but is in no group: add it to ${PLACE}'s host ({ "g": ... }) or, with no caller, to unused.host`);
  for (const n of Object.keys(H)) if (!setNames.has(n) && !G.uses.has(n)) say(`HOST.${n} is in ${PLACE} but nothing sets or uses it: take it out`);
  for (const n of unusedH) if (!setNames.has(n)) say(`HOST.${n} is in ${PLACE}'s unused but nothing sets it: take it out`);
  const cset = new Set(G.collabSet);
  for (const m of [...cset].sort()) if (!C[m] && !unusedC.has(m) && !G.collabUses.has(m)) say(`HOST.collab.${m} is a member of HOST.collab but is in no group: add it to ${PLACE}'s collab ({ "g": ... }) or, with no caller, to unused.collab`);
  for (const m of Object.keys(C)) if (!cset.has(m) && !G.collabUses.has(m)) say(`HOST.collab.${m} is in ${PLACE} but HOST.collab has no such member and nothing uses it: take it out`);
  for (const m of unusedC) if (!cset.has(m)) say(`HOST.collab.${m} is in ${PLACE}'s unused but HOST.collab has no such member: take it out`);
  const by = g => Object.values(H).filter(e => e && e.g === g).length;
  return { breaks, counts: { story: by('story'), shell: by('shell'), tools: by('tools'), only: Object.values(H).filter(e => e && e.only).length,
    forms: Object.values(H).filter(e => e && e.forms).length, collab: Object.keys(C).length, unusedHost: unusedH.size, unusedCollab: unusedC.size,
    files: G.files.filter(f => f.aud && f.aud !== 'skip').length } };
}
// One file's uses its audience may not make, as [{ what, entry, at, write }] (entry null: a name or member in no group;
// write: true for a story's HOST.a = ... its entry does not let it make, w; at: the
// index of its first use in the text that is not in a comment, -1 when none is found, as through an alias), for
// tools/packages/check.mjs: a story's own sources, read alone
export function useBreaks(surface, aud, key, text) {
  const H = (surface && surface.host) || {}, C = (surface && surface.collab) || {}, u = hostForms(text), out = [];
  // (the first use on a line that is no comment, in the text as it is: its line number is the file's)
  // (a write's: the first HOST.a = ...)
  const at = (what, w) => {
    for (const m of text.matchAll(new RegExp('(?<![\\w$.])' + what.replace(/[.$]/g, '\\$&') + '(?![\\w$])', 'g'))) {
      const line = text.slice(text.lastIndexOf('\n', m.index) + 1, m.index);
      if (w && !isWrite(text, m.index, m.index + m[0].length)) continue;
      if (!/^\s*(\/\/|\/?\*)/.test(line) && !line.includes('//')) return m.index;
    }
    return -1;
  };
  for (const n of u.one.keys()) {
    const e = H[n];
    if (!e) out.push({ what: 'HOST.' + n, entry: null });
    else if (u.bare.get(n) && !allowed(e, aud, key) && !Object.keys(e.forms || {}).some(b => allowed(formEntry(e, b), aud, key))) out.push({ what: 'HOST.' + n, entry: e });
  }
  for (const ab of u.two.keys()) {
    const [a, b] = ab.split('.'), e = H[a];
    if (!e) continue;   // (said above)
    const fe = a === 'collab' ? C[b] || null : formEntry(e, b);
    if (!fe || !allowed(fe, aud, key)) out.push({ what: 'HOST.' + ab, entry: fe });
  }
  // (row 7, story-contract-3) a write, HOST.a = ...: a use of a that its entry lets a story write (w: true); write: true
  // on the break, and at the write's own place
  for (const n of u.write.keys()) {
    const e = H[n];
    if (aud === 'story' && (e ? !allowed(e, aud, key) || !e.w : !u.one.has(n))) out.push({ what: 'HOST.' + n, entry: e || null, write: true });
  }
  // (and its review) a write HOST.a.b = ...: a use of the form a.b (said above where its audience may not make it) that
  // the form's, or the collab member's, entry lets a story write
  for (const ab of u.write2.keys()) {
    const [a, b] = ab.split('.'), e = H[a], fe = !e ? null : a === 'collab' ? C[b] || null : formEntry(e, b);
    if (aud === 'story' && fe && allowed(fe, aud, key) && !fe.w) out.push({ what: 'HOST.' + ab, entry: fe, write: true });
  }
  for (const o of out) o.at = at(o.what, o.write);
  return out;
}
// the sentence for a story's write of a name it may read but not write (row 7, story-contract-3)
export const WRITE_FIX = 'a story writes a HOST name only where its entry says w: true (tools/spec/surface.json; the shell\'s own state otherwise: ask the shell for a call that sets it)';
function writeBad(file, u, n) {
  const who = u.key ? `the story ${u.key}` : 'code every story runs (the engine\'s parts)';
  return `${file} (${who}) writes HOST.${n} = ..., which a story may read but not write: ${WRITE_FIX}`;
}
// the sentence for a use its audience may not make
function useBad(file, u, what, e) {
  const who = u.aud === 'story' ? (u.key ? `the story ${u.key}` : 'code every story runs (the engine\'s parts)') : `the ${u.aud}`;
  if (u.aud === 'story' && e.g === 'story' && e.only && !u.key) return `${file} (${who}) uses ${what}, which is only for ${e.only.join(', ')}: an only name may not be used where every story runs it; make it plain story in ${PLACE} (take only out) or move the use`;
  if (u.aud === 'story' && e.g === 'story' && e.only) return `${file} (${who}) uses ${what}, which is only for ${e.only.join(', ')}: use what the story group offers instead (${PLACE})`;
  // (row 7: a member a name with rest does not list: the shell's until the shell's side writes its row in that name's forms)
  if (e.rest === true) return `${file} (${who}) uses ${what}, which is ${said(e)}: ${what.split('.').slice(0, 2).join('.')} lists a story's members one by one and this is not one of them (${PLACE}; move the use, or ask for a row in its forms, with what it does)`;
  return `${file} (${who}) uses ${what}, which is ${said(e)}: ${u.aud === 'story' ? 'a story uses only the story group' : 'the shell uses only story and shell names'} (${PLACE}; move the use, or the name to a lower group if it is meant for ${u.aud === 'story' ? 'stories' : 'the shell'})`;
}

// A first surface.json from the code as it is (the plan: seeded once, then edited by hand; nothing rewrites it): each name
// and member used in the group of the lowest audience that uses it; a story name used by no code every story runs gets
// only: the stories that use it; what is set but used nowhere is listed as unused. files: the files map (FILES_SEED)
export function seedSurface(G, files = FILES_SEED, page = {}) {
  const lowest = by => {
    const us = [...by.values()], st = us.filter(u => u.aud === 'story');
    if (st.length) { const keys = [...new Set(st.map(u => u.key))]; return keys.includes('') ? { g: 'story' } : { g: 'story', only: keys.sort() }; }
    return { g: us.some(u => u.aud === 'shell') ? 'shell' : 'tools' };
  };
  const host = {}, collab = {};
  for (const [n, by] of [...G.uses].sort()) host[n] = lowest(by);
  for (const [m, by] of [...G.collabUses].sort()) collab[m] = lowest(by);
  const set = new Set([...G.set.keys(), ...Object.keys(page).filter(n => page[n] !== 'optional')]);
  return { files, host, collab, unused: { host: [...set].filter(n => !G.uses.has(n)).sort(), collab: G.collabSet.filter(m => !G.collabUses.has(m)).sort() } };
}

// ---- a story's return and its state's shape (the second modularity review's row 7, plan row MR2; tools/packages/SPEC.md,
// "What a story returns")
// what a member of a story's return reads as on the page ('function', 'object', 'array', 'null', 'undefined', 'absent' ...)
// held to the member table (surface.json's returns: name, collab.<m> or info.<m> -> { t, need }). got: { ret, col, info },
// each name -> its kind. all: a package (every row of need every must be there); a page (the studio) is held only to the
// types and the names. Lines a person reads, about the story key
const RET_GONE = new Set(['absent', 'undefined']);
export function returnsBreaks(R, got, key, all = true) {
  const out = [], parts = [['', got.ret || {}], ['collab.', got.col || {}], ['info.', got.info || {}]];
  const SAY = 'tools/packages/SPEC.md, "What a story returns"';
  for (const [pre, g] of parts) {
    const rows = Object.entries(R || {}).filter(([k]) => (pre ? k.startsWith(pre) : !/^(?:collab|info)\./.test(k)));
    if (pre && RET_GONE.has((got.ret || {})[pre.slice(0, -1)] || 'absent')) continue;   // (its object missing: said once, above)
    const known = new Set(rows.map(([k]) => k.slice(pre.length)));
    for (const [k, r] of rows) {
      const n = k.slice(pre.length), t = g[n] || 'absent';
      if (RET_GONE.has(t)) { if (all && r.need === 'every') out.push(`${key} returns no ${k}, which every story returns (${SAY})`); continue; }
      if (t !== r.t) out.push(`${key}'s ${k} is ${t === 'object' || t === 'array' ? 'an ' + t : t === 'null' ? 'null' : 'a ' + t}, not the ${r.t} the member table says (${SAY})`);
    }
    for (const n of Object.keys(g).sort()) if (!known.has(n) && !RET_GONE.has(g[n])) out.push(`${key} returns ${pre}${n}, which is in no row of the member table: add its row to tools/spec/surface.json's returns (what it is, who reads it), or drop it (${SAY})`);
  }
  return out;
}
// two reads of a state's shape as one: keys and kinds ('number', 'string', 'boolean', 'array', 'null' or an object of the
// same), null taking the other's kind, two kinds joined as 'a|b', an object's keys the union of both
export function shapeMerge(a, b) {
  if (a === undefined) return b;
  if (b === undefined) return a;
  const oa = a && typeof a === 'object', ob = b && typeof b === 'object';
  if (oa && ob) { const o = {}; for (const k of [...new Set([...Object.keys(a), ...Object.keys(b)])].sort()) o[k] = shapeMerge(a[k], b[k]); return o; }
  if (oa || ob) return oa ? a : b;   // (an object and null, or an object and a kind: the object; shapeDiff says the kind)
  if (a === b || b === 'null') return a;
  if (a === 'null') return b;
  return [...new Set([...String(a).split('|'), ...String(b).split('|')])].sort().join('|');
}
// what changed from a recorded shape to one read now: a line a change ('' none). null matches any kind (a value not
// chosen yet), a kind the record joins ('number|string') matches either; a key new or gone is a change
export function shapeDiff(want, got, at = 'state()') {
  const out = [], ow = want && typeof want === 'object', og = got && typeof got === 'object';
  if (ow && og) {
    for (const k of Object.keys(got).sort()) if (!(k in want)) out.push(`${at}.${k} is new`);
    for (const k of Object.keys(want).sort()) if (!(k in got)) out.push(`${at}.${k} is gone`);
    for (const k of Object.keys(want).sort()) if (k in got) out.push(...shapeDiff(want[k], got[k], `${at}.${k}`));
    return out;
  }
  if (want === 'null' || got === 'null') return out;
  if (ow || og) { out.push(`${at} was ${ow ? 'an object' : want}, is now ${og ? 'an object' : got}`); return out; }
  const w = String(want).split('|').filter(x => x !== 'null'), g = String(got).split('|').filter(x => x !== 'null');
  if (w.length && g.length && !g.every(x => w.includes(x))) out.push(`${at} was ${want}, is now ${got}`);
  return out;
}
// a story's state version as shared.js reads it (svInt: a whole number from 1, else 0)
export const stateV = s => (s && typeof s === 'object' && Number.isInteger(s.v) && s.v > 0 ? s.v : 0);
