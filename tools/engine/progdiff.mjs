// What a change to a story's sources does to its whole program, comments and layout aside (the independence plan, slice
// S1): for each key, `node <dir>/packages/<key>/src/build.mjs --full -` in the base checkout and in this one, each
// program normalised by tools/engine/hooks.mjs's norm (// comments out, runs of spaces folded, lines trimmed, blank lines
// dropped), then a line diff (- the base's line, + this checkout's) and its count. A move that only renames, reorders
// or shares code shows exactly the lines it meant to move; 0 lines is the same program but for comments and spacing.
// usage: node tools/engine/progdiff.mjs <base dir> <key ...> [--max n] [--quiet]
//   --max n: print at most n diff lines a key (default 400); --quiet: the counts only. Exit 1 when a build fails.
import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';
import { norm } from './hooks.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(here, '..', '..');
// the whole program of a story in a checkout (a build from before --full writes main.js and prints a line: refused)
export const full = (dir, key) => {
  const f = path.join(dir, 'packages', key, 'src', 'build.mjs');
  if (!fs.existsSync(f)) throw new Error(`no ${f}`);
  if (!/--full/.test(fs.readFileSync(f, 'utf8')) && !/tools\/engine\/story\.mjs|'engine', 'story\.mjs'|engine\/story\.mjs/.test(fs.readFileSync(f, 'utf8'))) throw new Error(`${f} has no --full (a build from before tools/engine/story.mjs)`);
  const t = execFileSync(process.execPath, [f, '--full', '-'], { cwd: dir, encoding: 'utf8', maxBuffer: 256 << 20, stdio: ['ignore', 'pipe', 'pipe'] });
  if (!/HOST\.register\(/.test(t)) throw new Error(`${f} --full - wrote no program`);
  return t;
};
// a line diff (Myers, O((n + m) d)): [['-', line] | ['+', line] | [' ', line]]
export function diff(a, b) {
  let s = 0; while (s < a.length && s < b.length && a[s] === b[s]) s++;
  let ea = a.length, eb = b.length; while (ea > s && eb > s && a[ea - 1] === b[eb - 1]) { ea--; eb--; }
  const A = a.slice(s, ea), B = b.slice(s, eb), n = A.length, m = B.length, max = n + m, off = max + 1;
  const V = new Int32Array(2 * max + 3), trace = [];
  let found = n === 0 && m === 0;
  for (let d = 0; d <= max && !found; d++) {
    trace.push(V.slice());
    for (let k = -d; k <= d; k += 2) {
      let x = k === -d || (k !== d && V[off + k - 1] < V[off + k + 1]) ? V[off + k + 1] : V[off + k - 1] + 1, y = x - k;
      while (x < n && y < m && A[x] === B[y]) { x++; y++; }
      V[off + k] = x;
      if (x >= n && y >= m) { found = true; break; }
    }
  }
  const ops = [];
  let x = n, y = m;
  for (let d = trace.length - 1; d >= 0 && (x > 0 || y > 0); d--) {
    const Vd = trace[d], k = x - y;
    const pk = k === -d || (k !== d && Vd[off + k - 1] < Vd[off + k + 1]) ? k + 1 : k - 1, px = Vd[off + pk], py = px - pk;
    while (x > px && y > py) { ops.push([' ', A[--x]]); y--; }
    if (d > 0) { if (x === px) ops.push(['+', B[--y]]); else ops.push(['-', A[--x]]); }
  }
  ops.reverse();
  return [...a.slice(0, s).map(l => [' ', l]), ...ops, ...a.slice(ea).map(l => [' ', l])];
}
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const ARGS = process.argv.slice(2), mi = ARGS.indexOf('--max'), MAX = mi >= 0 ? +ARGS[mi + 1] : 400, QUIET = ARGS.includes('--quiet');
  const pos = ARGS.filter((a, i) => !a.startsWith('--') && ARGS[i - 1] !== '--max');
  if (pos.length < 2) { console.log('usage: node tools/engine/progdiff.mjs <base dir> <key ...> [--max n] [--quiet]'); process.exit(1); }
  const BASE = path.resolve(pos[0]), KEYS = pos.slice(1);
  let failed = 0;
  const counts = [];
  for (const key of KEYS) {
    let a, b;
    try { a = norm(full(BASE, key)).split('\n'); b = norm(full(ROOT, key)).split('\n'); }
    catch (e) { failed++; console.log(`${key}: the build failed: ${String(e.stderr || e.message).trim().split('\n').slice(-2).join(' | ')}`); continue; }
    const D = diff(a, b).filter(o => o[0] !== ' '), minus = D.filter(o => o[0] === '-').length;
    counts.push(`${key} ${D.length}`);
    console.log(`== ${key}: ${D.length} lines differ (${minus} -, ${D.length - minus} +), of ${a.length} and ${b.length} normalised lines`);
    if (!QUIET) { for (const [o, l] of D.slice(0, MAX)) console.log(`${o} ${l.length > 220 ? l.slice(0, 220) + ' ...' : l}`); if (D.length > MAX) console.log(`... ${D.length - MAX} more (--max)`); }
  }
  console.log(`progdiff against ${BASE}: ${counts.join(', ')}`);
  process.exit(failed ? 1 : 0);
}
