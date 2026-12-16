// Which three.js the tools load (three.js stage 1, plan row TJ; tools/three/README.md): the one place that knows the two
// copies' files. Since the flip (step 10) r187 is three.min.js, the default, and r128 three-r128.min.js (three-r187.min.js
// stays beside them, the same bytes as three.min.js, for the shells from before the flip). A tree from before the flip
// (no three-r128.min.js: an older checkout or archive a tool compares against) keeps its own files: r128 three.min.js, its
// default, and r187 three-r187.min.js; every function taking a root looks its files up there.
//   import { threeRev, threeFile, threeFiles, loadThree, routeThree } from '../lib/three.mjs';
//   threeRev()            THREE_REV from the environment (128 or 187; 187 when unset), or the value given
//   threeFile(rev, root)  the copy's file in the tree's root: 128 three-r128.min.js, 187 three.min.js (before the flip:
//                         128 three.min.js, 187 three-r187.min.js)
//   threeFiles(rev, root) [the copy's file, 'three-compat.js']: the scripts a page loads, in order
//   defaultRev(root)      the revision the tree's three.min.js holds: 187, or 128 in a tree from before the flip
//   loadThree(ctx, rev, root)   into a vm context (both files run in it; returns ctx.THREE), or with ctx null through
//                         require (the copy's THREE with compat applied; require's cache keeps one per copy and process)
//   routeThree(ctx, rev, root)   a Playwright browser context (or page): its requests for /three.min.js answered with
//                         that copy and the compat file of the tree root (the tools' --three <rev>); the copy whose file
//                         is the tree's three.min.js (its default: the page's own) routes nothing; r128 also answers
//                         /three-r187.min.js with nothing (the chooser's stale-cache mend would load r187). Returns { hits, rev }
//                         (hits: how many times it answered), or null
//   threeArg(args, flag)  --three <rev> (or the flag given) from an argument list: the revision, null when absent; a value
//                         that is no copy exits with its reason
// Node built-ins only.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const FILES = { 128: 'three-r128.min.js', 187: 'three.min.js' };
// (a tree from before the flip: no three-r128.min.js)
const OLD_FILES = { 128: 'three.min.js', 187: 'three-r187.min.js' };
export const COMPAT_FILE = 'three-compat.js';
export const REVS = Object.keys(FILES).map(Number);
export const DEFAULT_REV = 187;
const flipped = root => path.resolve(root) === ROOT || fs.existsSync(path.join(root, FILES[128]));
const filesOf = root => (flipped(root) ? FILES : OLD_FILES);
export const defaultRev = (root = ROOT) => (flipped(root) ? DEFAULT_REV : 128);

const revOf = (v, from) => {
  const n = +v;
  if (!FILES[n]) throw new Error(`${from} ${v}: no such three.js copy (${REVS.join(' or ')})`);
  return n;
};
export const threeRev = v => (v !== undefined && v !== null && v !== '' ? revOf(v, 'three.js') : process.env.THREE_REV ? revOf(process.env.THREE_REV, 'THREE_REV=') : DEFAULT_REV);
export const threeFile = (rev = threeRev(), root = ROOT) => filesOf(root)[revOf(rev, 'three.js')];
export const threeFiles = (rev = threeRev(), root = ROOT) => [threeFile(rev, root), COMPAT_FILE];

export function loadThree(ctx, rev = threeRev(), root = ROOT) {
  if (ctx) {
    for (const f of threeFiles(rev, root)) vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, { filename: f });
    return ctx.THREE || (ctx.self && ctx.self.THREE);
  }
  const req = createRequire(path.join(root, 'package.json'));
  const T = req(path.join(root, threeFile(rev, root)));
  return req(path.join(root, COMPAT_FILE))(T);
}

// the bytes a route answers /three.min.js with: the copy, then the compat file (since step 2 the app's page also loads
// three-compat.js itself, after three.js; it runs once however often it is loaded)
export const threeBody = (rev, root = ROOT) => Buffer.concat(threeFiles(rev, root).map(f => {
  const p = path.join(root, f);
  if (!fs.existsSync(p)) throw new Error(`${p} is not there: the tree has no three.js r${rev} (${f})`);
  return Buffer.concat([fs.readFileSync(p), Buffer.from('\n')]);
}));
export async function routeThree(ctx, rev, root = ROOT) {
  if (rev === null || rev === undefined || threeFile(rev, root) === 'three.min.js') return null;
  const body = threeBody(revOf(rev, '--three'), root), out = { hits: 0, rev: +rev };
  await ctx.route(/\/three\.min\.js(\?.*)?$/, r => { out.hits++; return r.fulfill({ status: 200, contentType: 'text/javascript', headers: { 'Cache-Control': 'no-store' }, body }); });
  // (r128 under the plain name: since the flip the page's chooser writes three-r187.min.js after a three.min.js that is
  // not r187, a stale cache's; answered here with nothing, so the copy asked for stays)
  if (+rev !== 187) await ctx.route(/\/three-r187\.min\.js(\?.*)?$/, r => r.fulfill({ status: 200, contentType: 'text/javascript', headers: { 'Cache-Control': 'no-store' }, body: '/* the tools\' --three ' + rev + ': this copy stays */\n' }));
  return out;
}

export function threeArg(args, flag = '--three') {
  const i = args.indexOf(flag);
  if (i < 0) return null;
  try { return revOf(args[i + 1], flag); } catch (e) { console.log(e.message); process.exit(2); }
}
