// The lists of the app's files, read from the one list a person edits, tools/app-files.mjs (17 December 2026, the
// modularity and code review, plan row MR, row 1), and the text tools/release.mjs stamps from it into the files that
// cannot import it: sw.js's SHELL, index.html's HOST.mods FILES and HOW (its MODS_FP is stamped in release.mjs, beside the other
// fingerprints) and relay/api/files.mjs's APP_FILES, APP_DIRS with APP_DEEP and SHELL_FILES.
//   import { ... } from './lib/app-files.mjs';
//   storyRun(root)        { list, extra, files }: stories/list.js's STORY_LIST and STORY_EXTRA, and the story files they
//                         name (stories/list.js first), as sw.js SHELL holds them
//   swShell(root)         sw.js SHELL's entries without './' ('' the app's address), the story files in their place
//   shellIdFiles()        the files of the shell's fingerprint, in its order (tools/release.mjs)
//   watchFiles()          the relay's --watch list (SHELL_FILES): those and sw.js
//   relayFiles()          the files at the top the relay serves (APP_FILES); RELAY_DIRS, RELAY_DEEP its folders
//   appFiles()            the top-level files of the app itself (kind app and release: what a page loads), for a copy of it
//   scanFiles(root)       the shell's code the three.js spec's scan reads (tools/spec/scan.mjs)
//   roles()               { file: [gives, when] } for the architecture page
//   STAMPS                each stamped text: { file, what, find, text(root) }; stamp(file, text, root) writes them all
//                         into that file's text; problems(root) what is wrong with the list or the page's linked();
//                         how() each module's HOW entry as the page's table holds it
// Node built-ins only.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { FILES, MODULES, DIRS } from '../app-files.mjs';

export { FILES, MODULES, DIRS };
const q = s => `'${s}'`;

export function storyRun(root) {
  const ctx = { self: {} }, f = path.join(root, 'stories/list.js');
  // (a tree without the file has no list: release.mjs says so)
  if (fs.existsSync(f)) vm.runInNewContext(fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, ''), ctx, { filename: 'stories/list.js' });
  const list = ctx.self.STORY_LIST, extra = Array.isArray(ctx.self.STORY_EXTRA) ? ctx.self.STORY_EXTRA : [];
  return { list, extra, files: ['stories/list.js', ...(Array.isArray(list) ? list : []).concat(extra).map(m => `stories/${m.key}.js`)] };
}

// SHELL's entries in lines: a run of single files on one line, each folder's files on a line of their own
function shellLines(root) {
  const lines = [[]];
  for (const e of FILES.filter(x => x.cache)) {
    if (e.stories) lines[lines.length - 1].push(...storyRun(root).files);
    else if (e.files) { lines.push(e.files.map(f => e.file + f)); lines.push([]); }
    else lines[lines.length - 1].push(e.file);
  }
  return lines.filter(l => l.length);
}
export const swShell = root => shellLines(root).flat();
export const shellIdFiles = () => FILES.filter(e => Number.isInteger(e.shell)).sort((a, b) => a.shell - b.shell).map(e => e.file);
export const watchFiles = () => shellIdFiles().concat(FILES.filter(e => e.watch).map(e => e.file));
const top = e => e.file && !e.stories && !e.file.includes('/');
export const relayFiles = () => FILES.filter(top).map(e => e.file);
export const RELAY_DIRS = DIRS.map(d => d.dir), RELAY_DEEP = DIRS.filter(d => d.deep).map(d => d.dir);
export const appFiles = () => FILES.filter(e => top(e) && (e.kind === 'app' || e.kind === 'release')).map(e => e.file);
export const scanFiles = root => FILES.filter(e => e.scan).flatMap(e => (e.stories ? storyRun(root).files : [e.file]));
export const roles = () => Object.assign({}, ...FILES.map(e => (e.stories ? e.roles : e.role ? { [e.file]: e.role } : {})));

const STAMPED = '(stamped by tools/release.mjs from tools/app-files.mjs, where each file\'s reason is: edit that, then run it)';
// (the line above sw.js's SHELL and the page's module table, written with them: a stamp's own comment says so where a
// person reads the text, 17 December 2026)
const ABOVE = '(stamped from tools/app-files.mjs by node tools/release.mjs: never edited by hand)';
// each module's HOW in the page: what it needs first (after), the global it makes (makes), the HOST.<link> it is handed
export const how = () => Object.fromEntries(MODULES.filter(m => m.after || m.makes || m.link).map(m => [m.key, Object.fromEntries(['after', 'makes', 'link'].filter(k => m[k]).map(k => [k, m[k]]))]));
export const STAMPS = [
  { file: 'sw.js', what: 'SHELL', find: /^(?:\/\/ \(stamped from [^\n]*\n)?const SHELL = \[[^\]]*\];/m,
    text: root => `// ${ABOVE}\nconst SHELL = [${shellLines(root).map(l => l.map(f => q('./' + f)).join(', ')).join(',\n  ')}];` },
  { file: 'index.html', what: "HOST.mods's FILES and HOW", find: /^[ \t]*(?:\/\/ \(stamped from [^\n]*\n[ \t]*)?const FILES = \{[^}\n]*\};\n[ \t]*const HOW = [^\n]*;$/m,
    text: () => `  // ${ABOVE}\n  const FILES = { ${MODULES.map(m => `${m.key}: ${q(m.file)}`).join(', ')} };\n  const HOW = ${JSON.stringify(how())};` },
  { file: 'relay/api/files.mjs', what: 'APP_FILES', find: /^const APP_FILES = new Set\(\[[^\]]*\]\);[^\n]*/m,
    text: () => `const APP_FILES = new Set([${relayFiles().map(q).join(', ')}]);   // ${STAMPED}` },
  { file: 'relay/api/files.mjs', what: 'APP_DIRS and APP_DEEP', find: /^const APP_DIRS = new Set\(\[[^\]]*\]\), APP_DEEP = new Set\(\[[^\]]*\]\);[^\n]*/m,
    text: () => `const APP_DIRS = new Set([${RELAY_DIRS.map(q).join(', ')}]), APP_DEEP = new Set([${RELAY_DEEP.map(q).join(', ')}]);   // ${STAMPED}` },
  { file: 'relay/api/files.mjs', what: 'SHELL_FILES', find: /^const SHELL_FILES = \[[^\]]*\];[^\n]*/m,
    text: () => `const SHELL_FILES = [${watchFiles().map(q).join(', ')}];   // ${STAMPED}` },
];
// the file's text with every stamp of it written (a stamp whose text is not found is left: problems() names it)
export function stamp(file, text, root) {
  let t = text;
  for (const s of STAMPS) if (s.file === file && s.find.test(t)) { const out = s.text(root); t = t.replace(s.find, () => out); }
  return t;
}
// the stamps of a file whose text has none of the place (a file the tree has not: nothing)
export const missing = (file, text) => STAMPS.filter(s => s.file === file && !s.find.test(text)).map(s => `${file} has no ${s.what} for tools/release.mjs to stamp`);

// what is wrong with the list itself, or with the page's linked() (index.html's text, when given), as sentences
export function problems(root, index) {
  const out = [], seen = new Set(), ids = new Set();
  for (const e of FILES) {
    const k = e.stories ? '(stories)' : e.file;
    if (seen.has(k)) out.push(`tools/app-files.mjs names ${k || "'' (the app's address)"} twice`);
    seen.add(k);
    if (typeof e.cache !== 'boolean') out.push(`tools/app-files.mjs: ${k} says neither cache: true nor cache: false`);
    if (!['app', 'release', 'notice', 'page'].includes(e.kind)) out.push(`tools/app-files.mjs: ${k} has no kind (app, release, notice or page)`);
    if (e.shell !== undefined) { if (!Number.isInteger(e.shell) || ids.has(e.shell)) out.push(`tools/app-files.mjs: ${k}'s place in the shell's fingerprint (shell: ${e.shell}) is not a number of its own`); ids.add(e.shell); }
    if (e.files && !e.file.endsWith('/')) out.push(`tools/app-files.mjs: ${k} has files but is no folder (a name ending in /)`);
    // (the app's own files must be there: one missing from SHELL fails the whole offline install; a notice or a page
    // beside the app that a copy leaves out is only a 404)
    if (e.kind === 'app') for (const f of e.files ? e.files.map(x => e.file + x) : e.stories || !e.file ? [] : [e.file]) if (root && !fs.existsSync(path.join(root, f))) out.push(`tools/app-files.mjs names ${f}, which is not there`);
  }
  // (a gap is allowed: a file that leaves the shell, as the developer tools did for extras/ (the developer tools as folders,
  // plan row MR, row 10), leaves its place empty, and the others keep theirs, so two such moves never renumber each other)
  if ([...ids].some(n => n < 1)) out.push('tools/app-files.mjs: a place in the shell\'s fingerprint is below 1');
  const keys = new Set();
  for (const m of MODULES) {
    if (keys.has(m.key)) out.push(`tools/app-files.mjs: the module ${m.key} is named twice`);
    keys.add(m.key);
    const f = FILES.find(e => e.file === m.file);
    if (!f || !f.cache) out.push(`tools/app-files.mjs: the module ${m.key}'s file ${m.file} is not a cached file in FILES`);
    for (const n of m.needs || []) if (!MODULES.some(x => x.key === n)) out.push(`tools/app-files.mjs: the module ${m.key} needs ${n}, which is no module`);
    // (after: loaded first by HOST.mods, so each must be a module before this one, and never itself)
    for (const n of m.after || []) if (!MODULES.slice(0, MODULES.indexOf(m)).some(x => x.key === n)) out.push(`tools/app-files.mjs: the module ${m.key} comes after ${n}, which is no module before it`);
    for (const k of ['makes', 'link']) if (m[k] !== undefined && !(typeof m[k] === 'string' && /^[A-Za-z_$][\w$]*$/.test(m[k]))) out.push(`tools/app-files.mjs: the module ${m.key}'s ${k} is no name`);
  }
  if (index !== undefined) {
    // (linked() hands a module the HOST.<link> the stamped HOW names: its one line must be there, reading the table, 17
    // December 2026; before that each link had a line of its own)
    if (MODULES.some(m => m.link) && !/if \(l && m && m\.link && HOST\[l\]\) m\.link\(HOST\[l\]\);/.test(index)) out.push("index.html's linked() does not hand a module the link HOW names (its line: if (l && m && m.link && HOST[l]) m.link(HOST[l]);, tools/shell/index/11-modules-extras-and-miniatures.js)");
  }
  return out;
}
