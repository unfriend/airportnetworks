// The static half of tools/spec/contract.mjs: the names the stories, the shared engine, the shell and the tools use, read
// from their source text (Node built-ins only). Pure functions on text, so tools/spec/test-contract.mjs can test them
// without a page; the file walks are at the end.
import fs from 'node:fs';
import path from 'node:path';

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
// shared.js, bench.js and perfrun.js as hp)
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
  for (const f of ['tools/smoke.mjs', 'tools/smoke', 'tools/collab.mjs', 'tools/live.mjs', 'tools/update.mjs', 'tools/perf.mjs', 'tools/audio.mjs', 'tools/sfx-cues.mjs',
    'tools/output/test-page.mjs', 'tools/bench', 'tools/notes', 'tools/voice/narrate.mjs', 'tools/voice/check.mjs', 'tools/pace.mjs',
    'tools/narration.mjs', 'tools/packages/check.mjs', 'tools/engine/test-bake.mjs']) walk(path.join(root, f), /\.(mjs|js)$/, files);
  return files.map(f => rel(root, f)).sort();
}
// The shell's own files (the app outside the packages)
export const SHELL_FILES = ['index.html', 'shared.js', 'home.js', 'engine.js', 'sfx.js', 'occlusion.js', 'notes.js', 'perfrun.js', 'bench.js',
  'takes.js', 'bodies.js', 'ik.js', 'flight.js', 'output.js', 'stories/studio.js', 'stories/studio-edit.js', 'stories/studio-convert.js', 'stories/list.js', 'sw.js'];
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
export const shellFiles = root => SHELL_FILES.filter(f => fs.existsSync(path.join(root, f))).concat(extraScripts(root));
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
// the files whose peek calls count: the shell's and the tools'
export const peekFiles = root => ['index.html', 'shared.js', 'bench.js', 'perfrun.js', 'notes.js', 'takes.js'].filter(f => fs.existsSync(path.join(root, f)))
  .concat(toolSources(root));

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
