// The two big hand-edited files of the app pasted from their parts (the owner, 16 December 2026: "Break up the big files.
// Use the existing paste-parts build for shared.js, index.html and the smoke test."):
//   shared.js        from tools/shell/shared/   (the shared-room client and the headset menu, cut at its sections)
//   index.html       from tools/shell/index/    (the shell: its head and style, the page, the script cut at its modules)
// (The smoke test was pasted too until the owner took that back on 17 December 2026, "Yes, plain files": its blocks are
// plain ES modules in tools/smoke/ that tools/smoke.mjs loads, nothing pasted.)
// A built file is its parts joined in the order of their names, byte for byte: no header and nothing between them, so the
// built files are what they were before the split and stay committed (GitHub Pages serves the folder with no build step;
// nothing changes at run time). A part is whole lines, each ending in a newline, named NN-words.ext (two digits, then
// lower-case words; a part put between 04 and 05 is 04a-words.ext); its extension says what it holds (.js script alone,
// .html anything with a tag line). Any other file in a parts folder (README.md) is not pasted.
// Edit the parts, never the built file, then run this (docs/agents/releases.md, "Built files").
// usage (from anywhere): node tools/paste.mjs [file ...]          -> brings each built file and its parts into step (below)
//                        node tools/paste.mjs --check [file ...]  -> exits 1 if one is out of step with its parts
//                        node tools/paste.mjs --adopt [file ...]  -> the built file wins: its differences go into the parts
//                        node tools/paste.mjs --from-parts [...]  -> the parts win: the built file written from them
//                        node tools/paste.mjs --list [file ...]   -> each part with the built file's lines it holds
//                        node tools/paste.mjs --where shared.js:12345 [...]  -> the part and its line for a built line
//                                                                    (a browser's stack trace)
//                        --root <dir>: another copy of the app (default: this file's, one folder up)
// (file: shared.js or index.html; none: both.) Not named build.mjs: the relay's --build takes every
// tools/<dir>/build.mjs for a story's (tools/engine/pack.mjs).
// Bringing into step without --adopt or --from-parts: a built file the same as its parts is left alone. Otherwise the last
// commit (git's HEAD, where the two were in step) says which side was edited: the parts alone (the normal way) -> the built
// file is written from them; the built file alone (a hand edit, or a merge of a branch from before the split) -> its
// edit is taken into the parts as --adopt does; both, or no commit to ask (a copy without git, HEAD itself out of step,
// as after a merge commit of such a branch): nothing is written and it says so, with the two choices.
// --adopt maps the built file's differences (git diff --no-index --histogram, line by line) onto the parts by the built
// lines each part holds: a change inside one part goes into it, lines added where two parts meet go to the end of the
// earlier one; a change that spans two parts is refused (nothing of that file is written: edit those parts by hand). After
// any write the parts pasted are proved to give the built file byte for byte.
// The writers of a built file use rewrite() below (tools/release.mjs's stamps in index.html): their change is made in the
// part that holds the text, then pasted, so the parts never fall behind.
import fs from 'fs';
import os from 'os';
import path from 'path';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';

const here = path.dirname(fileURLToPath(import.meta.url));
// the built files and their parts' folders, relative to the app's root (forward slashes)
export const TARGETS = { 'shared.js': 'tools/shell/shared', 'index.html': 'tools/shell/index' };
const PART = /^\d\d[a-z]?-[a-z0-9]+(?:-[a-z0-9]+)*\.(?:js|html)$/;
const lines = t => (t === '' ? [] : t.split(/(?<=\n)/));
const abs = (root, rel) => path.join(root, ...rel.split('/'));
const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);

// the parts of a built file as they are on disk, in order: [{ name, file (relative), text }]; strays: the folder's files
// that are neither parts nor README.md
export function partsOf(root, target) {
  const dir = abs(root, TARGETS[target]);
  if (!fs.existsSync(dir)) return null;
  const names = fs.readdirSync(dir).sort(), out = [];
  for (const n of names) if (PART.test(n)) out.push({ name: n, file: TARGETS[target] + '/' + n, text: fs.readFileSync(path.join(dir, n), 'utf8') });
  out.strays = names.filter(n => !PART.test(n) && n !== 'README.md');
  return out;
}
export const paste = P => P.map(p => p.text).join('');
// each part's first built line (0-based) and the line after its last
function spans(P) {
  let at = 0;
  return P.map(p => { const n = lines(p.text).length, s = { s: at, e: at + n }; at += n; return s; });
}
// what a part must be: whole lines (each part but the last ends with a newline)
function shapeOf(P) {
  const bad = [];
  P.forEach((p, i) => { if (i < P.length - 1 && p.text !== '' && !p.text.endsWith('\n')) bad.push(`${p.file} does not end with a newline (a part is whole lines)`); });
  return bad;
}

// git's copy at HEAD of a file (relative path), or null
function atHead(root, rel) {
  try { return execFileSync('git', ['-C', root, 'show', 'HEAD:./' + rel], { encoding: 'utf8', maxBuffer: 256 << 20, stdio: ['ignore', 'pipe', 'ignore'] }); } catch (e) { return null; }
}
function partsAtHead(root, target) {
  let names;
  try { names = execFileSync('git', ['-C', root, 'ls-tree', '--name-only', 'HEAD', './' + TARGETS[target] + '/'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).split('\n').filter(Boolean).map(f => f.split('/').pop()); } catch (e) { return null; }
  names = names.filter(n => PART.test(n)).sort();
  if (!names.length) return null;
  const P = [];
  for (const n of names) { const t = atHead(root, TARGETS[target] + '/' + n); if (t === null) return null; P.push({ name: n, text: t }); }
  return P;
}
// which side was edited since the last commit: 'current', 'parts', 'built', 'both', 'head' (HEAD itself out of step) or
// 'unknown' (no commit to ask)
export function sideOf(root, target, P, B) {
  const T = paste(P);
  if (T === B) return 'current';
  const Bh = atHead(root, target), Ph = partsAtHead(root, target), Th = Ph && paste(Ph);
  if (Bh === null || Th === null) return 'unknown';
  if (Bh !== Th) return 'head';
  if (B === Bh) return 'parts';
  if (T === Th) return 'built';
  return 'both';
}

// the differences between two texts as hunks { a (0-based old line), del (old lines taken out), add: [new lines] }
export function hunks(oldText, newText) {
  if (oldText === newText) return [];
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'paste-'));
  try {
    const A = path.join(d, 'a'), Bf = path.join(d, 'b');
    fs.writeFileSync(A, oldText); fs.writeFileSync(Bf, newText);
    let out = '';
    try { out = execFileSync('git', ['-c', 'core.quotepath=off', 'diff', '--no-index', '--no-color', '--no-ext-diff', '--no-textconv', '--histogram', '-U0', A, Bf], { encoding: 'utf8', maxBuffer: 256 << 20, stdio: ['ignore', 'pipe', 'pipe'] }); }
    catch (e) { if (e.status !== 1) throw new Error('git diff --no-index failed: ' + String(e.stderr || e.message).split('\n')[0]); out = e.stdout; }
    const N = lines(newText), H = [];
    for (const m of out.matchAll(/^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/gm)) {
      const os_ = +m[1], oc = m[2] === undefined ? 1 : +m[2], ns = +m[3], nc = m[4] === undefined ? 1 : +m[4];
      H.push({ a: oc === 0 ? os_ : os_ - 1, del: oc, add: nc === 0 ? [] : N.slice(ns - 1, ns - 1 + nc) });
    }
    return H;
  } finally { fs.rmSync(d, { recursive: true, force: true }); }
}
// the parts with the built file's new text mapped onto them: { P (new parts), refused: [what could not be placed] }
export function adoptText(P, newText) {
  const S = spans(P), H = hunks(paste(P), newText), edits = P.map(() => []), refused = [];
  for (const h of H) {
    let i = -1;
    if (h.del > 0) i = S.findIndex(s => s.s <= h.a && h.a + h.del <= s.e);
    else { for (let k = 0; k < S.length; k++) if (S[k].e > S[k].s && S[k].s < h.a) i = k; if (i < 0) i = S.findIndex(s => s.e > s.s); if (i < 0) i = 0; }
    if (i < 0) {
      const over = P.filter((p, k) => S[k].s < h.a + h.del && S[k].e > h.a).map(p => p.file);
      refused.push(`built lines ${h.a + 1} to ${h.a + h.del} change across ${over.join(' and ')}`);
      continue;
    }
    edits[i].push({ at: h.a - S[i].s, del: h.del, add: h.add });
  }
  if (refused.length) return { P: null, refused };
  const NP = P.map((p, i) => {
    if (!edits[i].length) return p;
    const L = lines(p.text);
    for (const e of edits[i].sort((x, y) => y.at - x.at)) L.splice(e.at, e.del, ...e.add);
    return Object.assign({}, p, { text: L.join('') });
  });
  if (paste(NP) !== newText) throw new Error('the parts pasted do not give the new text (a fault of tools/paste.mjs): nothing written');
  return { P: NP, refused: [] };
}
function writeParts(root, P, NP) {
  const changed = [];
  NP.forEach((p, i) => { if (p.text !== P[i].text) { fs.writeFileSync(abs(root, p.file), p.text); changed.push(p.file); } });
  return changed;
}

// For a tool that writes a built file (tools/release.mjs): fn(text) -> the new text, made in the parts. Each part is
// given to fn on its own (a change of a line that one part holds, as a stamp is, lands there); if that does not give
// fn(the whole), the change is mapped onto the parts as --adopt does. Then the built file is written and the parts are
// proved to give it. A built file out of step with its parts first is refused (run node tools/paste.mjs). A copy without
// the parts' folder (a test's) has its built file written alone. Returns { text, parts: [the parts written] }.
export function rewrite(root, target, fn) {
  const file = abs(root, target), B = fs.readFileSync(file, 'utf8'), P = partsOf(root, target);
  const want = fn(B);
  if (!P || !P.length) { if (want !== B) fs.writeFileSync(file, want); return { text: want, parts: [] }; }
  if (paste(P) !== B) throw new Error(`${target} is out of step with its parts in ${TARGETS[target]}/: run node tools/paste.mjs first`);
  let NP = P.map(p => Object.assign({}, p, { text: fn(p.text) }));
  if (paste(NP) !== want) {
    const r = adoptText(P, want);
    if (!r.P) throw new Error(`${target}: the change could not be made in its parts (${r.refused.join('; ')})`);
    NP = r.P;
  }
  const written = writeParts(root, P, NP);
  if (want !== B) fs.writeFileSync(file, want);
  return { text: want, parts: written };
}

// ---------------------------------------------------------------- the command --
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  // (the flags declared once, tools/lib/args.mjs: an unknown flag or --root without its folder exits 2 with the usage)
  const { args: parseFlags } = await import('./lib/args.mjs');
  const { values: O, positionals: args } = parseFlags({
    tool: 'tools/paste.mjs', positionals: '[file ...]',
    usage: ['node tools/paste.mjs [--check | --adopt | --from-parts | --list] [file ...]', 'node tools/paste.mjs --where <file>:<line> ...'],
    about: `file: ${Object.keys(TARGETS).join(' or ')}; none: both. Without a flag: brings each built file and its parts into step.`,
    flags: {
      check: { type: 'boolean', help: 'exits 1 if one is out of step with its parts' },
      adopt: { type: 'boolean', help: 'the built file wins: its differences go into the parts' },
      'from-parts': { type: 'boolean', help: 'the parts win: the built file written from them' },
      list: { type: 'boolean', help: 'each part with the built file\'s lines it holds' },
      where: { type: 'boolean', help: 'the part and its line for a built line (<file>:<line>, a browser\'s stack trace)' },
      root: { type: 'string', value: '<dir>', help: 'another copy of the app (default: this file\'s, one folder up)' },
    },
  });
  const root = path.resolve(O.root || path.join(here, '..'));
  const modes = ['check', 'adopt', 'from-parts', 'list', 'where'].filter(m => O[m]).map(m => '--' + m);
  if (modes.length > 1) { console.log(`tools/paste.mjs: one of ${modes.join(', ')} at a time`); process.exit(2); }
  const mode = modes[0] || '';
  const name = a => a.replace(/\\/g, '/').replace(/^\.\//, '').replace(/:\d+$/, '');
  const known = a => (has(TARGETS, name(a)) ? name(a) : null);
  for (const a of args) if (!known(a)) { console.log(`tools/paste.mjs: ${a} is no built file (${Object.keys(TARGETS).join(', ')})`); process.exit(2); }
  let fail = 0;
  if (mode === '--where') {
    if (!args.length) { console.log('--where needs <file>:<line>, such as shared.js:12345'); process.exit(2); }
    for (const a of args) {
      const t = known(a), n = +(/:(\d+)$/.exec(a) || [])[1], P = partsOf(root, t);
      if (!n || !P) { console.log(`${a}: give a line (${t}:<line>)`); fail = 1; continue; }
      const S = spans(P), k = S.findIndex(s => s.s < n && n <= s.e);
      console.log(k < 0 ? `${a}: past the end of ${t} (${S.length ? S[S.length - 1].e : 0} lines)` : `${t}:${n} is ${P[k].file}:${n - S[k].s}`);
    }
    process.exit(fail);
  }
  const targets = args.length ? [...new Set(args.map(known))] : Object.keys(TARGETS);
  for (const t of targets) {
    const P = partsOf(root, t), file = abs(root, t);
    if (!P || !P.length) { console.log(`${t}: no parts in ${TARGETS[t]}/`); fail = 1; continue; }
    const bad = shapeOf(P).concat(P.strays.map(n => `${TARGETS[t]}/${n} is neither a part (NN-words.js or .html) nor README.md: rename it or move it out`));
    if (bad.length) { for (const b of bad) console.log(b); fail = 1; continue; }
    const B = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '', T = paste(P);
    if (mode === '--list') {
      const S = spans(P);
      console.log(`${t} (${lines(T).length} lines, ${Math.round(Buffer.byteLength(T) / 1024)} KB, ${T === B ? 'in step' : 'OUT OF STEP'}):`);
      P.forEach((p, i) => console.log(`  ${String(S[i].s + 1).padStart(6)}-${String(S[i].e).padEnd(6)} ${String(Math.round(Buffer.byteLength(p.text) / 1024)).padStart(4)} KB  ${p.file}`));
      continue;
    }
    if (mode === '--check') {
      if (T === B) { console.log(`${t} is in step with its ${P.length} parts (${TARGETS[t]}/)`); continue; }
      fail = 1;
      const side = sideOf(root, t, P, B);
      console.log(`${t} is out of step with its parts in ${TARGETS[t]}/: ` + ({
        parts: 'the parts were edited: run node tools/paste.mjs',
        built: `${t} itself was edited (edit the parts, never the built file): node tools/paste.mjs takes the edit into the parts`,
        both: 'both it and its parts were edited since the last commit',
        head: 'the last commit has it out of step with its parts (a merge commit of a branch from before the split?)',
        unknown: 'no commit to ask which side was edited',
      }[side] || 'its side could not be told') + ({ parts: '', built: '' }[side] ?? `: node tools/paste.mjs --adopt ${t} if the built file is right (a merge of a branch from before the split), --from-parts ${t} if the parts are`));
      continue;
    }
    let side = mode === '--adopt' ? 'built' : mode === '--from-parts' ? 'parts' : sideOf(root, t, P, B);
    if (T === B) side = 'current';
    if (side === 'current') { console.log(`${t} is in step with its ${P.length} parts`); continue; }
    if (side === 'parts') {
      fs.writeFileSync(file, T);
      console.log(`wrote ${t} from its ${P.length} parts (${Math.round(Buffer.byteLength(T) / 1024)} KB)`);
      continue;
    }
    if (side === 'built') {
      const r = adoptText(P, B);
      if (!r.P) { console.log(`${t}: its edit was not taken into the parts, nothing written:\n  ${r.refused.join('\n  ')}\n  edit those parts by hand to match, then run node tools/paste.mjs --check`); fail = 1; continue; }
      const w = writeParts(root, P, r.P);
      console.log(`took the edit of ${t} into its parts: ${w.join(', ')}`);
      continue;
    }
    fail = 1;
    console.log(`${t}: nothing written: ${side === 'both' ? 'both it and its parts were edited since the last commit' : side === 'head' ? 'the last commit has it out of step with its parts (a merge commit of a branch from before the split?)' : 'no commit to ask which side was edited'}. ` +
      `node tools/paste.mjs --adopt ${t} takes the built file's text into the parts (what only the parts have is lost); --from-parts ${t} writes it from the parts (what only it has is lost). git diff shows both sides.`);
  }
  process.exit(fail);
}
