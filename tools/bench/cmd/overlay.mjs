// The overlay (tools/bench/SPEC.md 22.4): a story package's files from this checkout served by the test place's relay to a
// page in bench mode, without a deploy. Packages only, never the shell: the relay must serve this checkout's shell.
//   overlay put <key ...> [--build] [--new] [--ttl 2h|<s>] [--dry] [--root <dir>]   (--new: a story the deploy does not have)
//   overlay status
//   overlay clear [<key ...>]
import { readFileSync, existsSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { call, die, table, cell, hhmm, fingerprint, RELAY, ROOT, TOKEN, onMain } from './lib.mjs';
import { appFiles, DIRS } from '../../lib/app-files.mjs';

// (SPEC 21.5: whatever the relay says, never through the main site or its relay: lib.mjs's onMain, the one list)
const NOOV = 'This relay has no overlay: start it with --bench-overlay (the test place only).';
// the app's files outside packages/ (tools/app-files.mjs: the relay's files and folders, less what no story's page loads:
// the licences, README.txt, the logbook's, headset overview's and architecture pages and the p2p and room-test pages, whose
// change need not refuse an overlay): a change there is the shell's, never overlaid (extras/ too: like the shell's own)
const APP_TOP = new Set(appFiles());
const APP_DIRS = new Set(DIRS.filter(d => !d.test && d.dir !== 'packages').map(d => d.dir));
const ttlOf = v => {
  const m = /^(\d+(?:\.\d+)?)(h|m|s)?$/.exec(String(v).trim());
  const s = m ? Math.round(+m[1] * (m[2] === 'h' ? 3600 : m[2] === 'm' ? 60 : 1)) : NaN;
  if (!(s >= 10 && s <= 43200)) die('Usage: --ttl 10 s to 12 h (2h, 30m or seconds)');
  return s;
};
// the files of packages/<k>/ (paths inside it) that git ignores; a tracked file never is (git check-ignore without
// --no-index). A folder outside any git checkout ignores nothing; git not installed, or failing otherwise, stops the put
function ignored(root, k, paths) {
  if (!paths.length) return [];
  // (fails closed: [] only when git says this is no git repository; another failure, such as git's "dubious ownership" on
  // a checkout another user owns, would otherwise upload git-ignored files)
  const w = spawnSync('git', ['-C', root, 'rev-parse', '--is-inside-work-tree'], { encoding: 'utf8' });
  if (w.error || w.stdout == null) die(`${k}: git is needed to put an overlay (${String((w.error && w.error.message) || 'no answer from git').slice(0, 200)}).`);
  if (w.status !== 0) {
    if (/not a git repository/i.test(String(w.stderr || ''))) return [];
    die(`${k}: git could not say whether ${root} is a checkout (${String(w.stderr || w.status).trim().slice(0, 200)}): an overlay is put from a git checkout git can read.`);
  }
  if (w.stdout.trim() !== 'true') return [];
  const r = spawnSync('git', ['-C', root, 'check-ignore', '--stdin'], { input: paths.map(p => 'packages/' + k + '/' + p).join('\n') + '\n', encoding: 'utf8' });
  if (r.status !== 0 && r.status !== 1) die(`${k}: git could not say which files it ignores (${String(r.stderr || r.error || r.status).trim().slice(0, 200)}): an overlay is put from a git checkout.`);
  const got = new Set(String(r.stdout || '').split('\n').map(l => l.trim()).filter(Boolean));
  return paths.filter(p => got.has('packages/' + k + '/' + p));
}
const readJ = f => { try { return JSON.parse(readFileSync(f, 'utf8').replace(/^﻿/, '')); } catch (e) { return null; } };
async function raw(p) {
  let r;
  try { r = await fetch(RELAY + p, { headers: TOKEN ? { Authorization: 'Bearer ' + TOKEN } : {} }); } catch (e) { die('Could not reach ' + RELAY + ': ' + e.message); }
  if (!r.ok) return null;
  try { return await r.json(); } catch (e) { return null; }
}
async function status0() {
  const a = await call('/api/overlay', undefined, { soft: true });
  if (a.status === 404 && a.j && a.j.error === 'this relay has no overlay') die(NOOV, 2);
  if (a.status !== 200) die('The relay answered ' + a.status + (a.j && a.j.error ? ': ' + a.j.error : '') + ' (/api/overlay)');
  return a.j;
}
// the overlay a relay's ping names, as one line for send, run and whole ('' none)
export async function overlayLine() {
  const p = await call('/api/ping', undefined, { soft: true });
  const o = p && p.j && p.j.overlay;
  return o && o.keys && Object.keys(o.keys).length ? `Overlay: ${Object.keys(o.keys).join(', ')} (until ${hhmm(o.until)})` : '';
}

export async function overlayCmd(sub, keys, O) {
  if (onMain(RELAY)) die(`Never through ${RELAY}: an overlay is for the test place's relay only (NOTES_RELAY).`);
  if (sub === 'status') {
    const s = await status0(), b = await call('/api/bench');
    const K = Object.entries(s.keys || {});
    if (!K.length) { console.log(`No overlay holds (uploads waiting: ${s.blobs || 0}).`); return 0; }
    // (which headsets run it: a report's loaded[k] is the main.js the page ran (HOST.fp), not the package's fingerprint, so
    // it is compared with the overlay's main.js (GET /api/overlay's main; an older relay: this checkout's index when it is
    // the overlay's). An overlay whose main.js is the deploy's shows only in the index the page read (packages[k]) with
    // the story on show: said as such. The Quest's first run: status said "no headset yet" with hello open on the overlay)
    const deploy = await raw('/packages/index.json'), local = readJ(join(ROOT, 'packages', 'index.json'));
    const entryOf = (idx, k) => (idx && Array.isArray(idx.packages) ? idx.packages.find(p => p && p.key === k) : null) || null;
    const runs = k => {
      const v = s.keys[k], le = entryOf(local, k), de = entryOf(deploy, k);
      const main = v.main || (le && le.fp === v.fp && le.files ? le.files['main.js'] : null), dmain = de && de.files ? de.files['main.js'] : null;
      return (b.headsets || []).map(h => {
        const R = h.report || {}, f = R.loaded && (typeof R.loaded[k] === 'string' ? R.loaded[k] : R.loaded[k] && R.loaded[k].fp), pk = R.packages && R.packages[k];
        if (main && main !== dmain) return f === main ? h.hs : '';
        return pk === v.fp && R.story === k ? h.hs + ' (its index; main.js is the deploy\'s)' : '';
      }).filter(Boolean);
    };
    console.log(table(['story', 'overlay fp', 'deploy fp', 'until', 'files', 'sent', 'KB', 'running on'], K.map(([k, v]) => [k, String(v.fp).slice(0, 8), String(v.base).slice(0, 8) || 'new', hhmm(v.until), v.files, (v.sent || []).join(', '), Math.round((v.bytes || 0) / 1024), runs(k).join(', ') || 'no headset yet'])));
    console.log(`\n(the overlay's ${Math.round((s.bytes || 0) / 1024)} KB in the relay's memory; uploads waiting: ${s.blobs || 0})`);
    return 0;
  }
  if (sub === 'clear') {
    await status0();
    const done = [];
    if (!keys.length) { const a = await call('/api/overlay/clear', {}); done.push(...(a.cleared || [])); }
    else for (const k of keys) { const a = await call('/api/overlay/' + encodeURIComponent(k) + '/clear', {}); done.push(...(a.cleared || [])); }
    console.log(done.length ? 'Cleared: ' + done.join(', ') + ' (the headsets swap back within 20 s, at a quiet moment)' : 'Nothing to clear.');
    return 0;
  }
  if (sub !== 'put' || !keys.length) die('Usage: node tools/bench/bench.mjs overlay put <key ...> [--build] [--new] [--ttl 2h|<s>] [--dry] [--root <dir>] | overlay status | overlay clear [<key ...>]');
  const root = O.root ? resolve(O.root) : ROOT;
  for (const k of keys) if (!/^[a-z][a-z0-9-]{0,31}$/.test(k)) die('Not a story\'s key: ' + k);
  const ttl = O.ttl !== undefined ? ttlOf(O.ttl) : 7200;
  // the index current: built and scanned (--build), or checked
  const node = (args, what) => { const r = spawnSync(process.execPath, args, { cwd: root, encoding: 'utf8' }); if (r.status !== 0) die(`${what} failed:\n${(r.stdout || '') + (r.stderr || '')}`.trim()); return r; };
  if (O.build) {
    for (const k of keys) if (existsSync(join(root, 'packages', k, 'src', 'build.mjs'))) node([join(root, 'packages', k, 'src', 'build.mjs')], `node packages/${k}/src/build.mjs`);
    node([join(ROOT, 'tools', 'packages', 'scan.mjs'), '--root', root], 'the scan');
  } else {
    const r = spawnSync(process.execPath, [join(ROOT, 'tools', 'packages', 'scan.mjs'), '--check', '--root', root], { cwd: root, encoding: 'utf8' });
    if (r.status !== 0) die('packages/index.json is not current here: node tools/packages/scan.mjs (or overlay put --build)\n' + ((r.stdout || '') + (r.stderr || '')).trim());
  }
  // the shell must match: this checkout's version.json and the relay's own; a changed shell file here is named
  const mine = readJ(join(root, 'version.json')), theirs = await raw('/version.json');
  const sh = v => (v && v.shell ? v.shell : {});
  if (!theirs) die('The relay serves no version.json: it does not serve the app (--static).');
  if (sh(mine).id !== sh(theirs).id || sh(mine).n !== sh(theirs).n) die(`The test place serves shell ${cell(sh(theirs).n)} (${String(sh(theirs).id || '-').slice(0, 8)}), this checkout ${cell(sh(mine).n)} (${String(sh(mine).id || '-').slice(0, 8)}): ${+sh(theirs).n > +sh(mine).n ? 'this checkout is behind, pull first (git fetch origin dev && git merge origin/dev).' : +sh(theirs).n < +sh(mine).n ? 'push to dev first.' : 'push to dev first, or pull if the test place\'s is the newer.'}`);
  // (a version.json that differs from the deploy's only in the entries of the packages being put is no shell change:
  // tools/release.mjs run after a package-only change wrote that package's new fingerprint there, 3 December 2026; since
  // 4 December 2026 version.json has no packages block, so this matters only beside a deploy of an older release)
  const sameBut = (a, b) => { const c = v => { const o = JSON.parse(JSON.stringify(v || {})); if (o.packages) { for (const k of keys) delete o.packages[k]; if (!Object.keys(o.packages).length) delete o.packages; } return JSON.stringify(o); }; return c(a) === c(b); };
  const gs = spawnSync('git', ['-C', root, 'status', '--porcelain'], { encoding: 'utf8' });
  if (gs.status === 0) {
    const changed = gs.stdout.split('\n').map(l => l.slice(3).trim().replace(/^.* -> /, '').replace(/^"|"$/g, '')).filter(Boolean)
      .filter(f => { const s = f.split('/'); return s[0] !== 'packages' && ((s.length === 1 && APP_TOP.has(s[0])) || (s.length > 1 && APP_DIRS.has(s[0]))); })
      .filter(f => !(f === 'version.json' && sameBut(mine, theirs)));
    if (changed.length) die(`${changed.join(', ')} changed here: shell files are not overlaid, push them.`);
  }
  const ov = await status0();
  const local = readJ(join(root, 'packages', 'index.json')), deploy = await raw('/packages/index.json');
  if (!local || !Array.isArray(local.packages)) die('No packages/index.json here.');
  if (!deploy || !Array.isArray(deploy.packages)) die('The relay serves no packages/index.json.');
  const rows = [], left = [];
  for (const k of keys) {
    let E = local.packages.find(p => p && p.key === k);
    const D = deploy.packages.find(p => p && p.key === k);
    if (!E) die(`${k}: not a package here (packages/index.json)`);
    const was = D ? String(D.fp).slice(0, 8) : 'new';
    // (a story the deploy does not have: only by --new, and only once it keeps the rules a pushed one keeps, tools/packages/check.mjs)
    if (!D && !O.new) die(`${k}: not a package of the test place's deploy (a new story: overlay put ${k} --new, seen by bench pages alone, or a push to dev)`);
    if (!D) node([join(ROOT, 'tools', 'packages', 'check.mjs'), join(root, 'packages', k)], `node tools/packages/check.mjs packages/${k}`);
    if (D && E.fp === D.fp) {
      // (an overlay still held for it would keep serving the older files to bench pages: cleared, as the checkout is the deploy's)
      const held = ov.keys && ov.keys[k];
      if (held && !O.dry) { const a = await call('/api/overlay/' + encodeURIComponent(k) + '/clear', {}, { soft: true }); if (a.status !== 200) die(`${k}: the relay would not clear its overlay: ${(a.j && a.j.error) || a.status}`); }
      rows.push([k, 'already served (the deploy\'s)' + (held ? (O.dry ? '; its overlay would be cleared' : '; its overlay cleared') : ''), String(D.fp).slice(0, 8), held ? String(held.fp).slice(0, 8) : '-', 0, 0, '-']);
      continue;
    }
    let send = Object.keys(E.files).filter(p => !D || !D.files || D.files[p] !== E.files[p]);
    // (the scan walks the folder, not git: a file git ignores (the owner's own scene files, the authors' data) is never
    // uploaded. It is left out of the entry, whose fingerprint and bytes are counted again; the tool says which)
    const out = ignored(root, k, send);
    if (out.length) {
      send = send.filter(p => !out.includes(p));
      const files = Object.fromEntries(Object.entries(E.files).filter(([p]) => !out.includes(p)));
      E = { ...E, files, fp: fingerprint(Object.entries(files).map(([p, v]) => p + ' ' + v).join('\n')), bytes: E.bytes - out.reduce((n, p) => n + statSync(join(root, 'packages', k, ...p.split('/'))).size, 0) };
      left.push(`${k}: ${out.join(', ')}`);
      if (D && E.fp === D.fp) { rows.push([k, 'already served (the deploy\'s, without the files git ignores)', String(D.fp).slice(0, 8), '-', 0, 0, '-']); continue; }
    }
    if (ov.keys && ov.keys[k] && ov.keys[k].fp === E.fp) { rows.push([k, 'already overlaid', was, String(E.fp).slice(0, 8), 0, 0, hhmm(ov.keys[k].until)]); continue; }
    // (what this key's overlay already holds is not sent again; an older relay does not say: all of it)
    const has = (ov.keys && ov.keys[k] && ov.keys[k].has) || {};
    send = send.filter(p => has[p] !== E.files[p]);
    let bytes = 0;
    if (!O.dry) for (const p of send) {
      const buf = readFileSync(join(root, 'packages', k, ...p.split('/')));
      bytes += buf.length;
      const a = await call('/api/overlay/blob?name=' + encodeURIComponent(p), buf, { soft: true });
      if (a.status !== 200) die(`${k}/${p}: the relay refused it: ${(a.j && a.j.error) || a.status}`);
      if (a.j.fp !== E.files[p]) die(`${k}/${p}: the relay's fingerprint ${a.j.fp} is not the index's ${E.files[p]}: node tools/packages/scan.mjs`);
    } else for (const p of send) bytes += readFileSync(join(root, 'packages', k, ...p.split('/'))).length;
    if (O.dry) { rows.push([k, 'would send ' + (send.join(', ') || 'nothing'), was, String(E.fp).slice(0, 8), send.length, Math.round(bytes / 1024), '-']); continue; }
    const a = await call('/api/overlay/' + k, { entry: E, ttl, ...(D ? {} : { fresh: true }) }, { soft: true });
    if (a.status !== 200) die(`${k}: the relay refused the overlay: ${(a.j && a.j.error) || a.status}`);
    rows.push([k, 'sent ' + (send.join(', ') || 'nothing'), String(a.j.base).slice(0, 8) || 'new', String(a.j.fp).slice(0, 8), send.length, Math.round(bytes / 1024), hhmm(a.j.until)]);
  }
  console.log(table(['story', 'files', 'deploy fp', 'overlay fp', 'sent', 'KB', 'until'], rows));
  if (left.length) console.log(`\nLeft out, as git ignores them (never uploaded; the overlay serves them as missing): ${left.join('; ')}. The overlay's fingerprint is then not this checkout's index's: give a job --fp <key>=<overlay fp> or --any-fp.`);
  if (O.dry) console.log('\n(--dry: nothing sent)');
  else console.log('\n(a headset in bench mode takes it within 20 s; a job\'s expect is this checkout\'s fingerprint, now the overlay\'s)');
  return 0;
}
