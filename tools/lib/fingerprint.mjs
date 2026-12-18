// A file's fingerprint (a 64-bit hash of its text, as 16 hex digits): the one function every Node tool uses (17 December
// 2026, the modularity and code review, plan row MR, row 1). It decides which file a device fetches: the packages' and
// extras' indexes (tools/packages/scan.mjs), version.json and the shell's stamps (tools/release.mjs), a story's main.js as
// the page loads it. Three copies must stay text, since they run where no tool is: the page's HOST.fingerprint
// (tools/shell/index/09-story-loading.js), the service worker's (sw.js) and the relay's (relay/api/files.mjs: its image
// holds no tools/, .dockerignore). copies(root) evaluates each of them on a few sample texts against this one, and
// node tools/release.mjs --check fails on a copy that differs or cannot be found.
//   import { fingerprint, copies } from './lib/fingerprint.mjs';
// Node built-ins only.
import fs from 'node:fs';
import path from 'node:path';

export function fingerprint(s) {
  let a = 0xdeadbeef, b = 0x41c6ce57;
  for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (b >>> 0).toString(16).padStart(8, '0') + (a >>> 0).toString(16).padStart(8, '0');
}

// the copies that stay text: the file, and the pattern that finds the function's whole text there (from its first line to
// the closing brace at the start of a line)
export const COPIES = [
  { file: 'index.html', find: /^HOST\.fingerprint = (function \(s\) \{\n[\s\S]*?\n\});$/m },
  { file: 'sw.js', find: /^(function fingerprint\(s\) \{\n[\s\S]*?\n\})$/m },
  { file: 'relay/api/files.mjs', find: /^(function fingerprint\(s\) \{\n[\s\S]*?\n\})$/m },
];

// the sample texts: empty, ASCII, non-ASCII (accents, CJK, an emoji's surrogate pair, a BOM) and 1 MB of mixed text
export const SAMPLES = (() => {
  let big = '', x = 12345;
  const ABC = 'abcdefghijklmnopqrstuvwxyz ABC 0123456789 {}();\n\täöü ß é 日本語 \u2014 \ud83c\udfa7 \ufeff';
  while (big.length < 1 << 20) { x = (x * 1103515245 + 12345) & 0x7fffffff; big += ABC[x % ABC.length]; }
  return ['', 'hello, world', 'Grüße aus Zürich \u2014 日本語 \ud83c\udfa7 \ufeff', big];
})();

// each copy in the tree at root: { file, found, same, wrong } (wrong: the samples it answers otherwise, by index). A
// file the tree does not have (a test's copy of the app) is left out
export function copies(root) {
  const out = [];
  for (const c of COPIES) {
    let text;
    try { text = fs.readFileSync(path.join(root, c.file), 'utf8'); } catch (e) { continue; }
    const m = c.find.exec(text);
    if (!m) { out.push({ file: c.file, found: false, same: false, wrong: [] }); continue; }
    let fn = null;
    try { fn = new Function('return (' + m[1].replace(/^function fingerprint/, 'function') + ');')(); } catch (e) { /* below */ }
    const wrong = fn ? SAMPLES.map((s, i) => (fn(s) === fingerprint(s) ? -1 : i)).filter(i => i >= 0) : SAMPLES.map((s, i) => i);
    out.push({ file: c.file, found: true, same: !wrong.length, wrong });
  }
  return out;
}
