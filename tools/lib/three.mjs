// Which three.js the tools load (three.js stage 1, plan row TJ; tools/three/README.md): the one place that knows the two
// copies' files. At the flip only FILES changes.
//   import { threeRev, threeFile, threeFiles, loadThree, routeThree } from '../lib/three.mjs';
//   threeRev()            THREE_REV from the environment (128 or 187; 128 when unset), or the value given
//   threeFile(rev)        the copy's file in the app's root: 128 three.min.js, 187 three-r187.min.js
//   threeFiles(rev)       [the copy's file, 'three-compat.js']: the scripts a page loads, in order
//   loadThree(ctx, rev)   into a vm context (both files run in it; returns ctx.THREE), or with ctx null through require
//                         (the copy's THREE with compat applied; require's cache keeps one per copy and process)
//   routeThree(ctx, rev, root)   a Playwright browser context (or page): its requests for /three.min.js answered with
//                         that copy and the compat file of the tree root (the tools' --three <rev>); the copy whose file
//                         is three.min.js (r128 until the flip: the page's own) routes nothing. Returns { hits, rev }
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
const FILES = { 128: 'three.min.js', 187: 'three-r187.min.js' };
export const COMPAT_FILE = 'three-compat.js';
export const REVS = Object.keys(FILES).map(Number);
export const DEFAULT_REV = 128;

const revOf = (v, from) => {
  const n = +v;
  if (!FILES[n]) throw new Error(`${from} ${v}: no such three.js copy (${REVS.join(' or ')})`);
  return n;
};
export const threeRev = v => (v !== undefined && v !== null && v !== '' ? revOf(v, 'three.js') : process.env.THREE_REV ? revOf(process.env.THREE_REV, 'THREE_REV=') : DEFAULT_REV);
export const threeFile = (rev = threeRev()) => FILES[revOf(rev, 'three.js')];
export const threeFiles = (rev = threeRev()) => [threeFile(rev), COMPAT_FILE];

export function loadThree(ctx, rev = threeRev(), root = ROOT) {
  if (ctx) {
    for (const f of threeFiles(rev)) vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, { filename: f });
    return ctx.THREE || (ctx.self && ctx.self.THREE);
  }
  const req = createRequire(path.join(root, 'package.json'));
  const T = req(path.join(root, threeFile(rev)));
  return req(path.join(root, COMPAT_FILE))(T);
}

// the bytes a route answers /three.min.js with: the copy, then the compat file (since step 2 the app's page also loads
// three-compat.js itself, after three.js; it runs once however often it is loaded)
export const threeBody = (rev, root = ROOT) => Buffer.concat(threeFiles(rev).map(f => {
  const p = path.join(root, f);
  if (!fs.existsSync(p)) throw new Error(`${p} is not there: the tree has no three.js r${rev} (${f})`);
  return Buffer.concat([fs.readFileSync(p), Buffer.from('\n')]);
}));
export async function routeThree(ctx, rev, root = ROOT) {
  if (rev === null || rev === undefined || threeFile(rev) === 'three.min.js') return null;
  const body = threeBody(revOf(rev, '--three'), root), out = { hits: 0, rev: +rev };
  await ctx.route(/\/three\.min\.js(\?.*)?$/, r => { out.hits++; return r.fulfill({ status: 200, contentType: 'text/javascript', headers: { 'Cache-Control': 'no-store' }, body }); });
  return out;
}

export function threeArg(args, flag = '--three') {
  const i = args.indexOf(flag);
  if (i < 0) return null;
  try { return revOf(args[i + 1], flag); } catch (e) { console.log(e.message); process.exit(2); }
}
