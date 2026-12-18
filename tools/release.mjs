// The release's version file, for live updates (index.html's HOST.live asks for it about once a minute): writes
// version.json at the app's root and stamps the shell's release into index.html (HOST.shell). Run it as the last step of
// a release, after bumping VERSION in sw.js (docs/setup-and-release.md), and commit both files.
// usage (from the repository root): node tools/release.mjs          -> writes version.json (and index.html's stamp, and
//                                                                      the lists stamped from tools/app-files.mjs)
//                                   node tools/release.mjs --check  -> exits 1 if either is not current, if
//                                                                      whatsnew.json does not name this release, or if a
//                                                                      story package needs a newer shell than it stamps,
//                                                                      a stamped list is out of step with
//                                                                      tools/app-files.mjs, or a fingerprint copy differs
//                                   --root <dir>: another copy of the app (the live test's)
// version.json: { app, version (sw.js VERSION), format (shared.js FORMAT), shell: { n, id }, list, stories: { <key>:
// { fp, needs[, build] } } }. The shell is the files tools/app-files.mjs gives a place in its fingerprint (shell: index.html,
// shared.js, the two copies of three.js and their bridge, the modules and the files loaded on demand); its id is their fingerprint
// (index.html without its stamp and its head's title and link-preview lines, which a running page never shows), and n
// the release in which they last changed (VERSION's number: a new shell needs a new VERSION). sw.js is not part of it:
// the service worker updates itself, and adding a story changes its list of files. list: the fingerprint of the list of
// stories (stories/list.js's STORY_LIST), as the page computes it. Each story (and each page in STORY_EXTRA, such as the
// studio, so live updates reach it too; a page taken out of the list, as the design room at v217, is no longer listed): its file's fingerprint and the oldest shell it needs
// (its entry's own needs, else the shell of the release in which its file last changed). A page compares: another shell
// or format, or a story that needs a newer shell, is asked about (Reload now or Later); a new or changed story is taken.
// The fingerprint is tools/lib/fingerprint.mjs, whose copies in index.html (HOST.fingerprint), sw.js and
// relay/api/files.mjs --check holds to it, so they agree.
// The app's files (17 December 2026, the modularity and code review, plan row MR, row 1): tools/app-files.mjs is the one
// list; sw.js's SHELL, index.html's HOST.mods FILES, HOW and MODS_FP and relay/api/files.mjs's APP_FILES, APP_DIRS and
// SHELL_FILES are stamped from it here (tools/lib/app-files.mjs's STAMPS), and --check fails when one is out of step or
// the list names a file that is not there.
// The story packages are not in it (4 December 2026: its packages block, the fp and needs of each of the app's own, went
// with packages/order.json; no page read it): a page reads packages/index.json itself (HOST.packages), and a package's
// change needs no run of this. STORY_LIST is empty since v187 (every story is a package).
// --check also runs node tools/packages/scan.mjs --check (and the builds' checks below: home.js, engine.js and, since 16
// December 2026, tools/paste.mjs --check: shared.js and index.html as their parts paste them). index.html is
// pasted from its parts (tools/shell/index/): the stamp goes into the parts that hold it, then index.html is pasted.
// A write also runs node tools/engine/pack.mjs --keep (17 December 2026, the engine contract): the part names the stories'
// main.js files take are added to tools/engine/kept-names.json, which a later engine.js must still answer (pack.mjs).
// The state lines (November 2026): between <!-- state (tools/release.mjs) --> and <!-- /state --> in HANDOVER.md and
// docs/setup-and-release.md, the release, the room format and whatsnew.json's date, written here and checked by --check
// (a copy without the file, a test's, skips it; a file without the markers is out of date). Nothing else in them is touched.
// whatsnew.json (developer mode's box, HOST.dev: { version, date, new, test, untested }, lists of short sentences) is
// written by hand at every release; this script only checks it: a file that does not name sw.js's VERSION (or is not in
// that shape) is a warning, and --check fails on it, so a release does not go out with an old box. Each release's file is
// also kept in whatsnew/ (see below), so developer mode can page back through them.
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { execFileSync } from 'child_process';
import { args as parseFlags } from './lib/args.mjs';
import { fingerprint, copies } from './lib/fingerprint.mjs';
import { storyRun, shellIdFiles, MODULES, STAMPS, stamp, missing, problems } from './lib/app-files.mjs';

// (the flags declared once, tools/lib/args.mjs, plan row MR: an unknown flag or --root without its folder exits 2 with the
// usage; a test that copies this file alone copies tools/lib/ with it)
const flags = parseFlags({
  tool: 'tools/release.mjs', usage: 'node tools/release.mjs [--check] [--root <dir>]',
  about: 'Writes version.json, index.html\'s stamps, sw.js\'s story files, whatsnew/ and the state lines; --check writes nothing.',
  flags: {
    check: { type: 'boolean', help: 'exits 1 if one is not current, whatsnew.json names another release, or a package needs a newer shell' },
    root: { type: 'string', value: '<dir>', help: 'another copy of the app (the live test\'s)' },
  },
}).values;
const check = flags.check;
const root = flags.root ? path.resolve(flags.root) : path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8').replace(/^﻿/, '');
const fail = msg => { console.log(msg); process.exit(1); };

const version = (/const VERSION = '([^']+)'/.exec(read('sw.js')) || [])[1];
const format = (/const FORMAT = '([^']+)'/.exec(read('shared.js')) || [])[1];
if (!version || !/\d+$/.test(version)) fail('sw.js has no VERSION ending in a number');
if (!format) fail('shared.js has no FORMAT');
const vnum = +/(\d+)$/.exec(version)[1];
const { list, extra } = storyRun(root);
if (!Array.isArray(list)) fail('stories/list.js gives no STORY_LIST (an empty list since v187: every story is a package)');

const STAMP = /shell: \{ n: \d+, id: '[0-9a-f]*', format: '[^']*' \},/;
const index = read('index.html');
if (!STAMP.test(index)) fail("index.html has no shell stamp (shell: { n: 0, id: '', format: '' }, in HOST)");
// (stories/list.js is loaded as stories/list.js?v=<its fingerprint>, stamped here too: a browser that still holds the
// old list (ten minutes on GitHub Pages, and the memory cache of a page reloaded for a new shell) would otherwise give a
// new page an old list, naming stories that have moved into packages since. Not part of the shell's id.)
const LISTTAG = /<script src="stories\/list\.js(\?v=[0-9a-f]*)?"><\/script>/;
if (!LISTTAG.test(index)) fail('index.html does not load stories/list.js as <script src="stories/list.js?v=0"></script>');
// (v268: home.js, the shell's own headset Stories screen built from tools/home/, loaded as home.js?v=<its fingerprint>,
// stamped here as the list is; unlike the list it is part of the shell's id: a change to it, or to an engine part it
// pastes, is a release)
const HOMETAG = /<script src="home\.js(\?v=[0-9a-f]*)?"><\/script>/;
if (!HOMETAG.test(index)) fail('index.html does not load home.js as <script src="home.js?v=0"></script>');
// (the shell's modules loaded on demand, HOST.mods, v226 review: their fingerprints stamped into index.html's MODS_FP, so a
// page fetches <file>?v=<fp> and refuses a file of another release. Not part of the shell's id: the files themselves are)
// (17 December 2026: the modules are tools/app-files.mjs's MODULES, which also stamps the page's FILES and HOW, below)
const MODSTAMP = /const MODS_FP = \{[^}\n]*\};/;
if (!MODSTAMP.test(index)) fail('index.html has no MODS_FP stamp (const MODS_FP = {};, in HOST.mods)');
// (index.html as it will be once the page's HOST.mods FILES is stamped from tools/app-files.mjs, so a run that writes that
// table gives the id the next run finds)
const shellText = [
  stamp('index.html', index, root).replace(STAMP, 'shell: {},').replace(MODSTAMP, 'const MODS_FP = {};').replace(LISTTAG, '<script src="stories/list.js"></script>').replace(HOMETAG, '<script src="home.js"></script>').replace(/^<(title>|meta (name="(description|twitter:[^"]*)"|property="og:[^"]*"))[^\n]*$/gm, ''),
  ...shellIdFiles().slice(1).map(read),   // (the shell's files after index.html, in their order: tools/app-files.mjs's shell)
].join('\n\u0000\n');
const id = fingerprint(shellText);

let prev = null;
try { prev = JSON.parse(read('version.json')); } catch (e) { /* the first release with a version file */ }
let n = vnum;
if (prev && prev.shell && prev.shell.id === id) n = prev.shell.n;
else if (prev && prev.shell && vnum <= prev.shell.n) {
  fail(check ? `version.json is out of date: the shell changed since release ${prev.shell.n} (bump VERSION in sw.js, then run node tools/release.mjs)` :
    `The shell changed since version.json was written (release ${prev.shell.n}): bump VERSION in sw.js first, then run this again.`);
}
const stories = {};
for (const m of list.concat(extra)) {
  const f = `stories/${m.key}.js`;
  if (!fs.existsSync(path.join(root, f))) fail(`${f} is in the list but not there`);
  const fp = fingerprint(read(f)), was = prev && prev.stories && prev.stories[m.key];
  const needs = Number.isInteger(m.needs) ? m.needs : was && was.fp === fp && Number.isInteger(was.needs) ? was.needs : n;
  stories[m.key] = { fp, needs };
  // (v246: a page that stamps its build, the studio's STUDIO_BUILD (tools/studio/build.mjs), names it too: the headset bench
  // opens it only when the one running is this one)
  const b = /\bconst STUDIO_BUILD = '([0-9a-f]{16})';/.exec(read(f));
  if (b) stories[m.key].build = b[1];
}
const out = JSON.stringify({ app: 'networks', version, format, shell: { n, id }, list: fingerprint(JSON.stringify(list)), stories }, null, 2) + '\n';
// (the airports pilot's review, 7 December 2026) a story package that needs a newer shell than the one this release stamps
// (its needs in packages/index.json above n) is refused by every page (index.html: needs above HOST.shell.n), the first
// story too: --check fails on one, so a push of packages cannot go out ahead of the shell they need (a shared part's floor,
// tools/engine/story.mjs PART_FLOOR, holds a story's needs at the release that first carries the part). A normal run only
// says so: tools/live.mjs makes such a package on purpose
const ahead = (() => {
  let I = null;
  try { I = JSON.parse(read('packages/index.json')); } catch (e) { return []; }   // (a copy without the packages' index)
  return (Array.isArray(I && I.packages) ? I.packages : []).filter(p => p && Number.isInteger(p.needs) && p.needs > n).map(p => `${p.key} (needs ${p.needs})`);
})();
const aheadLine = `packages that need a newer shell than this release's (${n}): ${ahead.join(', ')}. Every page would refuse them: bump VERSION in sw.js to the release that carries the shell they need (then run node tools/release.mjs), or lower their needs`;

// sw.js's SHELL story files, written from stories/list.js (v171): its STORY_LIST's files (empty since v187: every story is a
// package, whose files are its own) and STORY_EXTRA's (the studio), in that order. So adding or removing a page is its
// entry in stories/list.js, and a file that is gone never stays in SHELL, where one missing file fails the whole offline
// install. (The narrations' AUDIO list went with audio/ at v190: each story's is in its package.)
// (17 December 2026: the whole of SHELL is stamped from tools/app-files.mjs, the story files in their place there; so are
// the page's HOST.mods FILES and the relay's lists, APP_FILES, APP_DIRS and SHELL_FILES (its image holds no tools/), each
// written by a normal run and held by --check. A copy without relay/api/files.mjs, a test's, has no relay lists)
const swText = read('sw.js');
const relayHere = fs.existsSync(path.join(root, 'relay/api/files.mjs')), relayText = relayHere ? read('relay/api/files.mjs') : '';
const listProblems = [...missing('sw.js', swText), ...missing('index.html', index), ...(relayHere ? missing('relay/api/files.mjs', relayText) : []), ...problems(root, index),
  ...(shellIdFiles()[0] === 'index.html' ? [] : ["tools/app-files.mjs: index.html is not first in the shell's fingerprint (shell: 1)"])];
if (listProblems.length && !check) fail(listProblems.join('\n') + '\n(nothing written)');
const swOut = stamp('sw.js', swText, root), relayOut = relayHere ? stamp('relay/api/files.mjs', relayText, root) : '';
// (the fingerprint's copies that stay text, in the page, the service worker and the relay: each the same as
// tools/lib/fingerprint.mjs on a few sample texts)
const fpWrong = copies(root).filter(c => !c.same).map(c => c.found ? `${c.file}'s fingerprint differs from tools/lib/fingerprint.mjs's (samples ${c.wrong.join(', ')})` : `${c.file} has no fingerprint function where tools/lib/fingerprint.mjs looks for it`);
const stampOf = t => stamp('index.html', t, root).replace(STAMP, `shell: { n: ${n}, id: '${id}', format: '${format}' },`).replace(LISTTAG, `<script src="stories/list.js?v=${fingerprint(read('stories/list.js'))}"></script>`)
  .replace(HOMETAG, `<script src="home.js?v=${fingerprint(read('home.js'))}"></script>`)
  .replace(MODSTAMP, `const MODS_FP = ${JSON.stringify(Object.fromEntries(MODULES.map(m => [m.key, fingerprint(read(m.file))])))};`);
const stamped = stampOf(index);
// (16 December 2026) index.html is pasted from its parts, tools/shell/index/ (tools/paste.mjs): the stamps are written into
// the parts that hold them, then index.html pasted from them (paste.mjs's rewrite). A copy without the parts or the tool (a
// test's, which copies this file alone) has index.html written by itself, as before
const pasteTool = path.join(root, 'tools', 'paste.mjs'), pasted = fs.existsSync(pasteTool) && fs.existsSync(path.join(root, 'tools', 'shell', 'index'));
const PASTE = pasted ? await import(pathToFileURL(pasteTool).href) : null;
// (a normal run writes nothing while index.html is out of step with its parts: --check says so through paste.mjs's)
if (PASTE && !check && PASTE.paste(PASTE.partsOf(root, 'index.html')) !== index) fail('index.html is out of step with its parts in tools/shell/index/: run node tools/paste.mjs first (nothing written)');

// what is new in this release (whatsnew.json, by hand): it names this release, and its lists are sentences
let news = '';
if (!fs.existsSync(path.join(root, 'whatsnew.json'))) news = `there is no whatsnew.json: write one for ${version} (what is new, what to test, what is untested)`;
else {
  let w = null;
  try { w = JSON.parse(read('whatsnew.json')); } catch (e) { news = 'whatsnew.json is not valid JSON'; }
  if (w && w.version !== version) news = `whatsnew.json is for ${typeof w.version === 'string' && w.version ? w.version : 'no release'}, not ${version}: rewrite it for this release (what is new, what to test, what is untested)`;
  else if (w && !['new', 'test', 'untested'].every(k => Array.isArray(w[k]) && w[k].every(x => typeof x === 'string'))) news = 'whatsnew.json: new, test and untested must each be a list of sentences';
}
const warn = () => { if (news) console.log('Warning: ' + news); };

// the history of what is new (whatsnew/<version>.json, one file a release, and whatsnew/index.json = { versions: [newest
// first], at }: HOST.dev's Older and Newer): this release's whatsnew.json copied in as its own file, the index listing every
// networks-vN file there, `at` the newest's date (so it is the same on every run). Written by a normal run, checked by --check
const wdir = path.join(root, 'whatsnew');
const wnum = f => +/^networks-v(\d+)\.json$/.exec(f)[1];
const wfiles = () => (fs.existsSync(wdir) ? fs.readdirSync(wdir) : []).filter(f => /^networks-v\d+\.json$/.test(f));
let wnow = null;   // (the current release's file as it will be written)
if (!news) wnow = JSON.stringify(JSON.parse(read('whatsnew.json')), null, 2) + '\n';
const wnames = new Set(wfiles()); if (wnow) wnames.add(version + '.json');
const wlist = [...wnames].sort((a, b) => wnum(b) - wnum(a));
const wdate = f => { try { return JSON.parse(f === version + '.json' && wnow ? wnow : fs.readFileSync(path.join(wdir, f), 'utf8')).date || ''; } catch (e) { return ''; } };
const windex = JSON.stringify({ versions: wlist.map(f => f.replace(/\.json$/, '')), at: wlist.length ? wdate(wlist[0]) : '' }, null, 2) + '\n';
const wold = f => { try { return fs.readFileSync(path.join(wdir, f), 'utf8'); } catch (e) { return null; } };
const wstale = () => (wnow && wold(version + '.json') !== wnow ? [version + '.json'] : []).concat(wold('index.json') !== windex ? ['index.json'] : []);

// the state lines in the handover pages (only the text between the markers)
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const wdate0 = (() => { try { const w = JSON.parse(read('whatsnew.json')); return w.version === version && /^\d{4}-\d\d-\d\d$/.test(w.date || '') ? w.date : ''; } catch (e) { return ''; } })();
const longDate = d => d ? `${+d.slice(8)} ${MONTHS[+d.slice(5, 7) - 1]} ${d.slice(0, 4)}` : 'no date yet (whatsnew.json names another release)';
const STATE = /(<!-- state \(tools\/release\.mjs\) -->\n)[^]*?(<!-- \/state -->)/;
const stateLine = `The current release is \`${version}\` (shell ${n}), the room format \`${format}\`, released ${longDate(wdate0)}. (Written by \`node tools/release.mjs\`, checked by its \`--check\`.)\n`;
const stateFiles = ['HANDOVER.md', 'docs/setup-and-release.md'].filter(f => fs.existsSync(path.join(root, f))).map(f => {
  const text = read(f), has = STATE.test(text);
  return { f, text, has, out: has ? text.replace(STATE, (m, a, b) => a + stateLine + b) : text };
});
const stateStale = stateFiles.filter(s => !s.has || s.out !== s.text).map(s => s.f + (s.has ? '' : ' (no state markers)'));

const hadOut = (() => { try { return read('version.json'); } catch (e) { return ''; } })();
if (check) {
  let scanOk = true;
  // (a copy without the packages' scan, a test's, has no index to check)
  if (fs.existsSync(path.join(root, 'tools/packages/scan.mjs'))) try { execFileSync(process.execPath, [path.join(root, 'tools/packages/scan.mjs'), '--check', '--root', root], { stdio: 'inherit' }); } catch (e) { scanOk = false; }
  // (v268: home.js built from tools/home/ as it is now; a copy without tools/home/, a test's, has nothing to check)
  let homeOk = true;
  if (fs.existsSync(path.join(root, 'tools/home/build.mjs'))) try { execFileSync(process.execPath, [path.join(root, 'tools/home/build.mjs'), '--check'], { stdio: 'inherit' }); } catch (e) { homeOk = false; }
  // (v276: engine.js, the engine in the shell packed from tools/engine/, likewise)
  if (fs.existsSync(path.join(root, 'tools/engine/pack.mjs'))) try { execFileSync(process.execPath, [path.join(root, 'tools/engine/pack.mjs'), '--check'], { stdio: 'inherit' }); } catch (e) { homeOk = false; }
  // (16 December 2026: shared.js and index.html pasted from their parts as they are now, tools/paste.mjs)
  if (pasted) try { execFileSync(process.execPath, [pasteTool, '--check', '--root', root], { stdio: 'inherit' }); } catch (e) { homeOk = false; }
  const ok = hadOut === out && stamped === index && scanOk && homeOk && !stateStale.length, ws = wstale(), swOk = swOut === swText, relayOk = relayOut === relayText;
  console.log(hadOut === out && stamped === index ? `version.json and index.html's stamp are current (${version}, shell ${n})` :
    `${hadOut !== out ? 'version.json' : "index.html's stamp"} is out of date: run node tools/release.mjs`);
  console.log(swOk ? "sw.js's SHELL is current" : "sw.js's SHELL is out of date (tools/app-files.mjs, stories/list.js): run node tools/release.mjs");
  if (relayHere) console.log(relayOk ? "the relay's file lists are current" : "relay/api/files.mjs's file lists are out of date (tools/app-files.mjs): run node tools/release.mjs");
  console.log(listProblems.length ? listProblems.join('\n') : `the list of the app's files is sound (tools/app-files.mjs)`);
  console.log(fpWrong.length ? fpWrong.join('\n') : `the fingerprint's copies agree (${copies(root).map(c => c.file).join(', ') || 'none here'})`);
  console.log(stateStale.length ? `the state lines are out of date (${stateStale.join(', ')}): run node tools/release.mjs` : `the state lines are current (${stateFiles.map(s => s.f).join(', ') || 'none here'})`);
  console.log(ws.length ? `whatsnew/ is out of date (${ws.join(', ')}): run node tools/release.mjs` : `whatsnew/ is current (${wlist.length} releases)`);
  console.log(ahead.length ? aheadLine : `no package needs a newer shell than ${n}`);
  warn();
  process.exit(ok && swOk && relayOk && !listProblems.length && !fpWrong.length && !news && !ws.length && !ahead.length ? 0 : 1);
}
// (the engine contract, 17 December 2026: the part names every story's main.js takes added to the kept list, so a later
// engine that drops one is refused unless an alias maps it; tools/engine/pack.mjs --keep, which only ever adds)
if (fs.existsSync(path.join(root, 'tools/engine/pack.mjs'))) try { execFileSync(process.execPath, [path.join(root, 'tools/engine/pack.mjs'), '--keep'], { stdio: 'inherit' }); } catch (e) { fail('tools/engine/pack.mjs --keep failed (above)'); }
if (swOut !== swText) { fs.writeFileSync(path.join(root, 'sw.js'), swOut); console.log("wrote sw.js's SHELL (from tools/app-files.mjs and stories/list.js)"); }
if (relayOut !== relayText) { fs.writeFileSync(path.join(root, 'relay/api/files.mjs'), relayOut); console.log("wrote relay/api/files.mjs's file lists (from tools/app-files.mjs)"); }
if (fpWrong.length) console.log('Warning: ' + fpWrong.join('\nWarning: '));
if (stamped !== index) {
  if (!pasted) fs.writeFileSync(path.join(root, 'index.html'), stamped);
  else {
    try { const r = PASTE.rewrite(root, 'index.html', stampOf); console.log(`wrote index.html's stamp into ${r.parts.join(', ') || 'no part'}, then index.html from its parts`); }
    catch (e) { fail(String(e.message)); }
  }
}
if (hadOut !== out) fs.writeFileSync(path.join(root, 'version.json'), out);
for (const s of stateFiles) {
  if (!s.has) console.log(`${s.f} has no state markers (<!-- state (tools/release.mjs) --> and <!-- /state -->): add them where its state line goes`);
  else if (s.out !== s.text) { fs.writeFileSync(path.join(root, s.f), s.out); console.log(`wrote ${s.f}'s state line`); }
}
if (wstale().length) {
  fs.mkdirSync(wdir, { recursive: true });
  if (wnow) fs.writeFileSync(path.join(wdir, version + '.json'), wnow);
  fs.writeFileSync(path.join(wdir, 'index.json'), windex);
  console.log(`wrote whatsnew/ (${wlist.length} releases, newest ${wlist.length ? wlist[0].replace(/\.json$/, '') : 'none'})`);
}
console.log(`wrote version.json (${version}, format ${format}, shell ${n} ${id}, ${list.length} stories)` + (stamped !== index ? " and index.html's stamp" : ''));
if (ahead.length) console.log('Warning: ' + aheadLine);
warn();
