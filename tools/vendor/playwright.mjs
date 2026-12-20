#!/usr/bin/env node
// Playwright for the push tier on GitHub (.github/workflows/push-tier.yml, 20 December 2026; the second modularity
// review's row 3, plan row MR2): a test tool, so never vendored and never a dependency of the repository (the third tier,
// tools/vendor/README.md): npm ci installs exactly tools/vendor/playwright-lock.json (every package's version and sha512
// integrity, npm checks each) into a folder outside the tree, and tools/lib/browser.mjs takes it through
// PLAYWRIGHT_MODULE. The cloud machine's tools use its own copy (/opt/node22's): keep PLAYWRIGHT that copy's version.
//   node tools/vendor/playwright.mjs --install <dir>   the lock installed into <dir> (npm, network; a folder outside the
//                                                      tree): prints one line, the path PLAYWRIGHT_MODULE takes
//                                                      (<dir>/node_modules/playwright/index.mjs); what it did on stderr
//   node tools/vendor/playwright.mjs --lock            tools/vendor/playwright-lock.json written again from PLAYWRIGHT
//                                                      (npm, network)
// Exit 1 when npm cannot install or write it (offline: never taken for a pass), 2 on a wrong call.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ROOT, lockDeps, writeLock, installLock } from './manifest.mjs';

const PLAYWRIGHT = 'playwright@1.63.0';   // (tools/vendor/vendor.mjs --check holds the lock to it)
const LOCK = path.join(ROOT, 'tools', 'vendor', 'playwright-lock.json'), NAME = 'networks-push-tier';
const A = process.argv.slice(2);
const die = (m, code = 1) => { console.error(m); process.exit(code); };
const [pkg, version] = PLAYWRIGHT.split('@');

if (A.includes('--help') || A.includes('-h') || !A.length) {
  const text = fs.readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n');
  console.log(text.slice(1, text.findIndex((l, i) => i > 0 && !l.startsWith('//'))).map(l => l.replace(/^\/\/ ?/, '')).join('\n'));
  process.exit(A.length ? 0 : 2);
}
if (A[0] === '--lock') {
  const r = writeLock(LOCK, NAME, { [pkg]: version });
  if (r.err) die(`npm install --package-lock-only failed (offline?):\n${r.err}`);
  console.log(`wrote tools/vendor/playwright-lock.json: ${r.count} packages for ${PLAYWRIGHT}, each with its sha512 integrity`);
} else if (A[0] === '--install' && A[1]) {
  const dir = path.resolve(A[1]);
  if (dir === ROOT || dir.startsWith(ROOT + path.sep)) die(`--install ${A[1]}: a folder outside the tree, never in it`, 2);
  if (JSON.stringify(lockDeps(fs.readFileSync(LOCK, 'utf8'))) !== JSON.stringify({ [pkg]: version })) die(`tools/vendor/playwright-lock.json is not ${PLAYWRIGHT}'s lock: node tools/vendor/playwright.mjs --lock`);
  const r = installLock(LOCK, NAME, dir);
  if (r.err) die(`npm ci could not install tools/vendor/playwright-lock.json (offline?): ${r.err}`);
  const mod = path.join(dir, 'node_modules', 'playwright', 'index.mjs');
  if (!fs.existsSync(mod)) die(`npm ci ran, but ${mod} is not there`);
  console.error(`installed ${PLAYWRIGHT} (npm ci, every integrity checked against tools/vendor/playwright-lock.json) into ${dir}${r.secs ? ` in ${r.secs.toFixed(1)} s` : ' (there already)'}`);
  console.log(mod);
} else die(`no mode ${A.join(' ')}: --install <dir> or --lock (--help)`, 2);
