#!/usr/bin/env node
// The contract test (three.js stage 1, plan row TJ; docs/spec/README.md): the names the stories, the shared engine, the
// studio and the tools rely on, checked on the page as served. It passed on the r128 shell first (networks-v363), which
// proves it describes the app as it is, and was written again on r187 at the flip (step 10: three.min.js is r187); a three.js step or a shell release that breaks a name says so in one line.
// It checks names and their types, never behaviour or drawing: what a name does is the keep list's and the suites' part.
//
//   node tools/spec/contract.mjs                 every check, this checkout served on a free port
//   node tools/spec/contract.mjs --list          the checks' names, runs nothing
//   node tools/spec/contract.mjs --only a,b      those checks
//   node tools/spec/contract.mjs --write         rewrite tools/spec/host.json and page.json after a deliberate change,
//                                                saying what changed (read the lines before committing them)
//   node tools/spec/contract.mjs --write-states  open every package and write its state record (packages/<key>/src/
//                                                state-shape.json) where it has none or its state version rose; never one
//                                                whose shape changed under the same version (raise COLLAB_V first)
//   node tools/spec/contract.mjs --packages a,b  the check stories opens those packages alone (- for none), hidden ones
//                                                too; with --only stories, or with --write-states, nothing else needs the
//                                                time: about ten seconds for one. The line says which were opened
//   node tools/spec/contract.mjs --shard 2/3     that share of the packages (by their place in the index); a shard after
//                                                the first runs the check stories alone, the rest being the first's
//   node tools/spec/contract.mjs --url <app>     the page from a served app (the static checks still read this checkout)
//   node tools/spec/contract.mjs --three <file>  that three.js file in place of three.min.js, through a route of this
//                                                test's own browser only (stage 1's other copy: three-r128.min.js since
//                                                the flip, the way back); never with --write. It must be a classic
//                                                script that sets the global THREE; the route serves three-compat.js
//                                                after it, as the pages load it. The names only one copy's code uses
//                                                (R187_ONLY and R128_ONLY below) may be missing there.
//
// What it reads from the sources is tools/spec/scan.mjs (pure functions, tested by tools/spec/test-contract.mjs).
// Node built-ins and the browser as the other tests launch it (tools/lib/browser.mjs, the soft profile: PLAYWRIGHT_MODULE,
// CHROMIUM_PATH, TEST_GL). A fault of the browser's own (no page can be opened, a target closed, a crash) ends the page
// part at once: its FAIL page line names the step and gives the browser's last log lines; the stories check stops at the
// story where it came; the browser and the server get a few seconds each to close, so a broken browser never keeps the
// run open until the push tier's 300 s (its first run on GitHub, 20 December 2026).
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { serve, portArg } from '../lib/serve.mjs';
import { chromium, launchOptions, browserLog as keepBrowserLog } from '../lib/browser.mjs';
import * as S from './scan.mjs';
import { shardOf, inShard } from '../lib/touched.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '..', '..');
const HOST_JSON = path.join(HERE, 'host.json'), PAGE_JSON = path.join(HERE, 'page.json');
const args = process.argv.slice(2);
const usage = msg => { console.error(msg); process.exit(2); };
// (an argument this tool does not know is refused: a story's key alone, contract.mjs mystory, ran every check for minutes)
const VALUED = ['--only', '--url', '--three', '--packages', '--shard', '--port'], PLAIN = ['--write', '--write-states', '--list'];
args.forEach((a, i) => { if (!PLAIN.includes(a) && !VALUED.includes(a) && !/^--port=/.test(a) && !VALUED.includes(args[i - 1])) usage(`${a}: no such argument (${[...VALUED, ...PLAIN].join(', ')})${a.startsWith('-') ? '' : `; one story's check: --only stories --packages ${a}`}`); });
// an option's value: null when the option is not given; refused when it is given without one
const opt = f => { const i = args.indexOf(f); if (i < 0) return null; const v = args[i + 1]; if (!v || v.startsWith('--')) usage(f + ' needs a value'); return v; };
const WRITE = args.includes('--write'), LIST = args.includes('--list'), WRITE_STATES = args.includes('--write-states');
const ONLY_ARG = opt('--only'), ONLY = ONLY_ARG === null ? null : ONLY_ARG.split(',').map(s => s.trim()).filter(Boolean);
const URL_ARG = opt('--url'), THREE_FILE = opt('--three'), PKG_ARG = opt('--packages'), SHARD_ARG = opt('--shard'), SHARD = SHARD_ARG === null ? null : shardOf(SHARD_ARG);
if (SHARD_ARG !== null && !SHARD) usage(`--shard ${SHARD_ARG}: give it as i/n, 2/3`);
// how long the page may take to start, and a story to open (a story opens in 0.1 to 2 s here)
const OPEN_S = 30, STORY_S = 30;

// the stories the page checks open: a globe story, the cell story, the template's example and the studio
const STORIES = ['airports', 'ppicell', 'hello', 'studio'];
// the page's own globals the tools and the bench read (HOST and THREE are plain script globals: page.evaluate reaches them)
const GLOBALS = ['HOST', 'THREE', 'STORY_EXTRA', '__collabLog'];
// the factory's return every story keeps (AGENTS.md, Layout); info and openStories, the declared hook (the modularity
// review's row 7), as the story is on show: the engine's storyReturn, or the shell's seam (legacyInfo) for an older one
// (a story's whole return shape is held by host.json's factory, below: the studio's busy, lobby, sticks and out, the
// hooks the shell reads of a page, among them; docs/agents/shell.md, "Pages that are not stories: the contract")
const FACTORY = ['inputs', 'caption', 'recenter', 'panels', 'xrPose', 'collab', 'info', 'openStories', 'peek', 'dispose'];
// info's v as each opened story gives it: 1 its own (the engine's storyReturn, or the studio's by hand since MR row 13,
// step 2), 0 the shell's seam (legacyInfo: ppicell, one of INFO_TODO in tools/packages/check.mjs)
const INFO_V = { airports: 1, ppicell: 0, hello: 1, studio: 1 };
// an address switch a story reads, at work: the example story opened at a moment, paused there
const AT = { key: 'hello', t: 30 };
// (the second modularity review's row 7, plan row MR2) every package opened, its return held to the member table
// (surface.json's returns) and its state's shape to its record (src/state-shape.json, beside the build's src/shape.json)
const STATE_FILE = 'state-shape.json';
const STATE_ABOUT = 'The shape of this story\'s collab.state() (keys and value types, not values) as the page reads it when the story opens and again in explore mode, under its state version v (COLLAB_V; none is 0). Written by node tools/spec/contract.mjs --write-states; its check stories fails a shape that changes under the same v (raise COLLAB_V). A value read only as null is not guarded until its kinds are written beside it by hand ("null|string", "array|null"): a record at the same v is never written again. tools/packages/SPEC.md, "What a story returns".';

// the names only r128-only code uses, which a run with --three accepts as missing until r128 goes (three.js stage 1, step
// 11): each with its file, a pattern its use must still match (the line is found afresh) and why r187 never reaches it
// (or, for a vendored loader's write of an r128 name, why reaching it does nothing there)
// (since the flip the default is r187 and these are absent there, so its own run skips them; they count again only with
// --three three-r187.min.js on a tree whose default would still be r128)
const R128_ONLY = {
  'THREE.LuminanceFormat': ['tools/engine/e2_scene.js', /caps\.isWebGL2 \? THREE\.RedFormat : THREE\.LuminanceFormat/, 'the globe mask\'s WebGL 1 branch: r187\'s capabilities.isWebGL2 is always true (three-compat.js aliases it to RedFormat, listed in COMPAT.r128Only)'],
  'THREE.sRGBEncoding': ['tools/studio/vendor/GLTFLoader.js', /material\.map\.encoding = THREE\.sRGBEncoding/, 'the studio\'s vendored r128 loaders (GLTFLoader, KTX2Loader, FBXLoader; vendor is never edited) write it to a texture\'s encoding: on r187 an undefined into a property it no longer reads, no throw and no effect; the studio sets r187\'s colour space itself (tools/studio/engine/convert.js, colorSpace = SRGBColorSpace)'],
  'THREE.LinearEncoding': ['tools/studio/engine/e7e_pics.js', /: \{ k: 'encoding', to: THREE\.LinearEncoding/, 'the pictures\' r128 arm (R187 ? colorSpace : encoding), never reached on r187; the vendored KTX2Loader writes it as it writes sRGBEncoding (dead on r187)'],
  'HOST.renderer.state.bindXRFramebuffer': ['occlusion.js', /if \(r\.state\.bindXRFramebuffer\) r\.state\.bindXRFramebuffer\(/, 'rawEnd calls it only where it is there (r128\'s; r187 binds the session\'s framebuffer itself)'],
};
// the names only r187-only code uses (three.js stage 1, step 10, the flip: the default is r187 and the contract was
// written on it), which a run with --three three-r128.min.js (the way back) accepts as missing: each as R128_ONLY's
const R187_ONLY = {
  'THREE.ColorManagement': ['tools/engine/e6_panels.js', /const cm = THREE\.ColorManagement, own = /, 'a panel part\'s upload by renderer.state.pixelStorei, r187\'s branch only: r128\'s state has no pixelStorei, so the raw gl.pixelStorei lines before it run and it is never read (shared.js, home.js and the studio\'s e8_xr.js: the same lines)'],
  'THREE.Source': ['tools/studio/engine/e7d_lite.js', /if \(R187\) c\.source = new THREE\.Source\(f\.canvas\)/, 'the studio\'s lighter textures\' r187 arm (R187 ? source : image), never reached on r128 (e7f_viewer.js the same)'],
  'HOST.renderer.state.pixelStorei': ['tools/engine/e6_panels.js', /if \(S\.pixelStorei\) \{/, 'asked for before it is used: on r128 the raw gl.pixelStorei branch runs (shared.js, home.js, e8_xr.js the same)'],
  'HOST.renderer.xr.hasDepthSensing': ['extras/bench/bench.js', /r\.xr\.hasDepthSensing \? !!r\.xr\.hasDepthSensing\(\) : null/, 'the bench\'s measured stretch reads it only where it is there (null on r128)'],
  'THREE.Data3DTexture': ['packages/dive3/src/sets/lens.js', /const t = new THREE\.Data3DTexture\(d, n, n, n\)/, 'All the way in 3\'s laptop haze (the lens), which is off on r128, so its noise volume is never made there'],
  'THREE.SRGBColorSpace': ['packages/dive3/src/sets/forms.js', /if \('colorSpace' in t\) t\.colorSpace = THREE\.SRGBColorSpace; else t\.encoding = THREE\.sRGBEncoding/, 'asked for before it is used: on r128 a texture has no colorSpace and the encoding arm runs'],
  'HOST.renderer.capabilities.reversedDepthBuffer': ['packages/dive3/src/engine/e2_scene.js', /!!GL\.renderer\.capabilities\.reversedDepthBuffer/, 'read as yes or no: undefined on r128, which has no reversed depth, and that is the right answer'],
  'THREE.ConstantAlphaFactor': ['packages/airports3d/src/sets/near.js', /blendSrc: THREE\.ConstantAlphaFactor/, 'the living globe\'s near ground (sets/near.js), which is not made on r128 (sets/earth.js asks for the revision: it draws into two pictures at once)'],
  'THREE.OneMinusConstantAlphaFactor': ['packages/airports3d/src/sets/near.js', /blendDst: THREE\.OneMinusConstantAlphaFactor/, 'the same'],
  'HOST.renderer.compileAsync': ['packages/airports3d/src/sets/near.js', /r\.compileAsync\(all, cam\)\.then\(ok, ok\)/, 'the same'],
};
const CHECKS = [
  ['scan', false, 'the HOST names the stories, the engine, the studio and the tools use, the names the shell reads of a story, the roots peek reads (and where the ones no checked story has are declared), the three.js names the app uses, against host.json'],
  ['host', true, 'each HOST member and HOST.a.b form the stories, the tools and the shell\'s modules use exists on the page with the type it had (a module\'s member: still set by its file)'],
  ['factory', true, 'the factory\'s return and its collab object for ' + STORIES.join(', ') + ', and what the shell reads of them'],
  ['peek', true, 'the story globals peek reads (XR, APP, GL, LOAD, X, CH ...) and the members it reads of them (APP.seek, XR.session.visibilityState ...) are there in each of the four stories with their type'],
  ['globals', true, 'the page globals: ' + GLOBALS.join(', ')],
  ['ids', true, 'the shell\'s element ids the stories and tools look up: in the page at start (markup) or still made by their script'],
  ['groups', false, 'each HOST name and HOST.collab member the code uses or sets is in a group of tools/spec/surface.json (story, shell, tools), and each file uses only what its audience may: a story and the engine\'s parts the story group (an only name only in the stories it lists), the shell story and shell names'],
  ['storage', false, 'the storage keys the tools set or read are still named by the shell; every key the shell and the stories keep a setting under is still named'],
  ['switches', true, 'the address switches the tools use are still read by the shell or the stories; #hello opens the example story, &t= puts it at that moment'],
  ['format', true, 'FORMAT (shared.js), the stamp in index.html, version.json and sw.js VERSION agree; the page\'s HOST.shell says the same; no story needs a newer shell'],
  ['storyjson', true, 'the story.json fields the shell reads, every package\'s fields known, every package taken by the page (none refused)'],
  ['stories', true, 'every package in packages/index.json opens on the page: its return, collab and info held to the member table (tools/spec/surface.json returns), and the shape of its collab.state() (as it opens and in explore mode) to its record, packages/<key>/src/' + STATE_FILE + ', under its state version'],
  ['three', true, 'the three.js the page runs (r187 since the flip; with --three the file given): its revision, every THREE.<name> the app uses, and the renderer\'s members the app uses (renderer.xr.getController, R.state.bindTexture ...)'],
];
if (LIST) { for (const [id, page, what] of CHECKS) console.log(id.padEnd(10) + (page ? 'page    ' : 'static  ') + what); process.exit(0); }
if (ONLY) { if (!ONLY.length) usage('--only needs check names (--list names them)'); for (const o of ONLY) if (!CHECKS.some(c => c[0] === o)) usage('no such check: ' + o + ' (--list names them)'); }
if (WRITE && THREE_FILE) usage('--write takes its expectations from the default three.min.js: run it without --three');
if (WRITE && URL_ARG) usage('--write takes its expectations from this checkout served here: run it without --url');
if (WRITE_STATES && (WRITE || ONLY || URL_ARG || THREE_FILE || SHARD)) usage('--write-states runs alone: no --write, --only, --shard, --url or --three (--packages a,b with it)');
if (WRITE && (PKG_ARG !== null || SHARD)) usage('--write reads the four stories it always reads: run it without --packages and --shard');
if (THREE_FILE && !fs.existsSync(THREE_FILE)) usage('--three needs a three.js file: ' + THREE_FILE + ' is not there');
const on = id => (WRITE_STATES ? id === 'stories' : (!ONLY || ONLY.includes(id)) && (!SHARD || SHARD.i === 1 || id === 'stories'));
const readJSON = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { return null; } };
// (MR2 row 7) the packages the stories check may open, every one packages/index.json lists; OPEN: those this run opens
// (--packages, --shard: a push that changes one story opens that one, tools/lib/touched.mjs)
const PACKAGES = ((readJSON(path.join(ROOT, 'packages', 'index.json')) || {}).packages || []).map(p => p.key).filter(Boolean);
const NAMED = PKG_ARG === null ? null : PKG_ARG === '-' ? [] : PKG_ARG.split(',').map(s => s.trim()).filter(Boolean);
for (const k of NAMED || []) if (!PACKAGES.includes(k)) usage(`no package ${k} in packages/index.json (a new one: node tools/packages/scan.mjs first)`);
const SHARE = inShard(PACKAGES, SHARD), OPEN = SHARE.filter(k => !NAMED || NAMED.includes(k));
const needPage = WRITE || CHECKS.some(c => c[1] && on(c[0]) && (c[0] !== 'stories' || OPEN.length));
// the four stories' reads (states, factory, peek): only for the checks that hold them
const needFour = WRITE || ['host', 'factory', 'peek'].some(on);

const T0 = Date.now();
const fails = [], results = [];
const fail = (check, line) => fails.push([check, line]);
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const H = WRITE ? {} : readJSON(HOST_JSON), P = WRITE ? {} : readJSON(PAGE_JSON);
if (!WRITE && (!H || !P)) usage('tools/spec/host.json or page.json is missing or unreadable: run with --write once');

// ---- words: a type as a person reads it
const A = { absent: 'not there', noparent: 'unreadable (what it hangs on is null or not there)', null: 'null', undefined: 'undefined',
  object: 'an object', function: 'a function', array: 'an array', number: 'a number', string: 'a string', boolean: 'true or false', lazy: 'set by a module when it loads', optional: 'never set' };
const say = t => A[t] || t;
const sayAll = t => { const p = String(t).split('|'); return p.length === 1 ? say(p[0]) : p.slice(0, -1).map(say).join(', ') + ' or ' + say(p[p.length - 1]) + ' (by state)'; };

// ---- the sources (static)
// (read only where a check needs them: --only groups, one of the cheap checks, reads neither)
const needScan = WRITE || needPage || on('scan') || on('storage');
const scan = needScan ? S.scanAll(ROOT) : null, pageScan = needScan ? S.scanPage(ROOT) : null;
const shellNames = S.shellFiles(ROOT);
const shellText = Object.fromEntries(shellNames.map(f => [f, read(f)]));
// the shell file that sets HOST.<name> (a module's or a developer tool's member: extras/bench/bench.js sets HOST.bench), or ''
// (index.html's HOST methods set some as this.<name>: HOST.swaps after the first swap)
const setBy = name => shellNames.find(f => !/^stories\//.test(f) && new RegExp('(?<![\\w$.])' + (f === 'index.html' ? '(?:HOST|this)' : 'HOST') + '\\.' + name.replace(/\$/g, '\\$') + '\\s*=(?!=)').test(shellText[f])) || '';

// (v373) the extras whose own names host.json and page.json keep apart (extrasOwn: what that extra's folder alone brings)
// and whose folder is not here: those names are left out of the static checks, so deleting an extra's folder is the
// whole change (the owner: "just removing or replacing the file should be enough"); less(list, J, field) is a list
// without them
const xHere = S.extrasHere(ROOT);
const goneX = WRITE ? [] : [...new Set([...Object.keys((H && H.extrasOwn) || {}), ...Object.keys((P && P.extrasOwn) || {})])].filter(k => !xHere.includes(k)).sort();
const ownOf = (J, field) => new Set(goneX.flatMap(k => ((J && J.extrasOwn && J.extrasOwn[k]) || {})[field] || []));
const less = (list, J, field) => { const o = ownOf(J, field); return (list || []).filter(n => !o.has(n)); };
const goneSaid = () => (goneX.length ? `; left out: the names only ${goneX.map(k => 'extras/' + k + '/').join(', ')} brought (folder gone)` : '');

// two lists the same, or a line per name that came or went
const sameList = (check, what, want, got, hint) => {
  const w = new Set(want || []), g = new Set(got || []);
  for (const n of g) if (!w.has(n)) fail(check, `${what}: ${n} is new (${hint})`);
  for (const n of w) if (!g.has(n)) fail(check, `${what}: ${n} is no longer there (${hint})`);
};
const HINT = 'if meant, run --write and commit host.json';

// the peek roots that are names of the app: seen in one of the four stories (host.json's peek), or declared in a
// story's or the shell's file; the rest are guarded reads of names nothing declares, or text the parser took for a name
const seenRoots = new Set(Object.values((H && H.peek) || {}).flatMap(o => Object.keys(o)));
const realRoots = (seen) => Object.keys(scan.peekRoots).filter(r => seen.has(r) || scan.peekDecl[r]);

if (on('scan') && !WRITE) {
  sameList('scan', 'HOST member the stories use', less(H.members, H, 'members'), Object.keys(scan.members), HINT);
  sameList('scan', 'HOST.a.b form the stories use', less(H.forms, H, 'forms'), Object.keys(scan.forms), HINT);
  sameList('scan', 'HOST member the tools use', less(H.toolMembers, H, 'toolMembers'), Object.keys(scan.toolMembers), HINT);
  sameList('scan', 'HOST.a.b form the tools or the shell\'s modules use', less(H.toolForms, H, 'toolForms'), Object.keys(scan.toolForms), HINT);
  sameList('scan', 'HOST.cur.<name> the shell reads', less(H.curReads, H, 'curReads'), scan.curReads, HINT);
  sameList('scan', 'HOST.cur.collab.<name> the shell reads', less(H.collabReads, H, 'collabReads'), scan.collabReads, HINT);
  const real = realRoots(seenRoots);
  sameList('scan', 'a root peek reads', H.peekRoots, real, HINT);
  // a root none of the four stories has: still declared by one of the files that declared it
  for (const [r, files] of Object.entries(H.peekElsewhere || {})) {
    if (!scan.peekRoots[r]) continue;   // (said above: no longer read)
    if (!files.some(f => (scan.peekDecl[r] || []).includes(f))) fail('scan', `${r}, which the tools peek, is no longer declared in ${files.join(', ')}${scan.peekDecl[r] ? ' (now in ' + scan.peekDecl[r].join(', ') + ')' : ''}`);
  }
  sameList('scan', 'THREE.<name> the app uses', less(H.three, H, 'three'), scan.three, HINT);
  const unknown = Object.keys(scan.peekRoots).filter(r => !real.includes(r));
  results.push(['scan', `${Object.keys(scan.members).length} members and ${Object.keys(scan.forms).length} forms in ${scan.files} story-side sources, ` +
    `${Object.keys(scan.toolMembers).length} members and ${Object.keys(scan.toolForms).length} forms in ${scan.toolFiles} tools and ${scan.moduleFiles} shell modules, ` +
    `${scan.curReads.length} story names the shell reads, ${Object.keys(scan.peekRoots).length} peek roots (${real.length} names of the app, ` +
    `${Object.keys(H.peekElsewhere || {}).length} of them declared only in stories not opened; ${unknown.length} declared nowhere: ${unknown.join(', ') || 'none'}), ` +
    `${scan.three.length} three.js names${goneSaid()}`]);
}

// (the modularity and code review, plan row MR, row 8) HOST's groups: tools/spec/surface.json, edited by hand and never by
// --write, says which audience may use each name; the static scan of what the code sets (HOST's literal, HOST.a = ...) is
// the list of what exists, host.json's types (what the page showed) a second, partial look
if (on('groups') && !WRITE) {
  const SURF = path.join(HERE, 'surface.json'), surf = readJSON(SURF);
  if (!surf) fail('groups', 'tools/spec/surface.json is missing or not JSON (docs/spec/README.md, "HOST\'s groups")');
  else {
    const G = S.groupUses(ROOT, surf.files), r = S.groupBreaks(surf, G, H.types || {});
    for (const l of r.breaks) fail('groups', l);
    const c = r.counts, pageOnly = Object.keys(H.types || {}).filter(n => H.types[n] !== 'optional' && !G.set.has(n));
    results.push(['groups', `${c.story + c.shell + c.tools} HOST names (${c.story} story, ${c.shell} shell, ${c.tools} tools; ${c.only} with only, ${c.forms} split by forms), ` +
      `${c.collab} HOST.collab members grouped, unused ${c.unusedHost} and ${c.unusedCollab}, in ${c.files} files; the page showed ${pageOnly.length} the static scan finds nobody set${pageOnly.length ? ': ' + pageOnly.join(', ') : ''}`]);
  }
}

if (on('storage') && !WRITE) {
  const want = less(P.storage, P, 'storage'), ownSet = ownOf(P, 'settings');
  for (const k of want) if (!Object.values(shellText).some(t => S.quoted(t, k))) fail('storage', `the shell no longer names the storage key ${k}, which the tools set or read`);
  sameList('storage', 'storage key the tools use that the shell names', want, Object.keys(pageScan.storage), 'if meant, run --write and commit page.json');
  const settings = P.settings || {};
  for (const [k, files] of Object.entries(settings)) if (!ownSet.has(k) && !pageScan.settings[k]) fail('storage', `the storage key ${k} is no longer read or written by name (was in ${files.join(', ')}): a person's setting kept under it is lost at the release`);
  for (const k of Object.keys(pageScan.settings)) if (!settings[k]) fail('storage', `storage key the shell or a story keeps: ${k} is new (if meant, run --write and commit page.json)`);
  results.push(['storage', `${want.length} keys the tools use, ${Object.keys(settings).length - ownSet.size} keys the shell and the stories keep${goneSaid()}`]);
}

// (MR2 row 7) the stories check's packages, OPEN, opened one after the other on one page
// (a browser fault stops it where it came: out['(stopped)'] = { key, line }, the FAIL page line; the keys after it untried.
// Each call has a limit (inTime): Playwright's own timeout never came back while the browser's main process hung, here)
async function openEvery(open) {
  const out = {}, t0 = Date.now(), waited = t => ((Date.now() - t) / 1000).toFixed(1);
  const stop = async (key, at, e) => { await settle(); out['(stopped)'] = { key, line: faultLine(at, e) }; out['(total ms)'] = Date.now() - t0; return out; };
  let p;
  try { p = await open(''); } catch (e) { return stop('', 'the stories check\'s first page', e); }
  for (const key of OPEN) {
    const t = Date.now();
    let ok = true;
    try {
      await inTime(p.evaluate(k => HOST.start(k), key), STORY_S, `HOST.start('${key}') did not return within ${STORY_S} s`);
      await inTime(p.waitForFunction(k => HOST.curKey === k && HOST.cur && HOST.cur.peek('typeof LOAD !== "undefined" && LOAD.done'), key, { timeout: STORY_S * 1000 }), STORY_S + 5, `${key}: no answer within ${STORY_S + 5} s`);
    } catch (e) {
      if (browserFault(e)) { out[key] = { ok: false, ms: Date.now() - t, fault: true }; await bounded(p.close()); return stop(key, `the stories check, ${key} after ${waited(t)} s of waiting`, e); }
      ok = false;
    }
    if (!ok) {
      out[key] = { ok, ms: Date.now() - t }; await bounded(p.close());
      try { p = await open(''); } catch (e) { return stop(key, `the stories check: ${key} did not open within ${STORY_S} s, and then no new page could be opened`, e); }
      continue;
    }
    try { out[key] = Object.assign({ ok, ms: Date.now() - t }, await inTime(p.evaluate(([k]) => {
      const K = (0, eval)(k), kind = v => (v === null ? 'null' : Array.isArray(v) ? 'array' : typeof v);
      const shape = v => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.keys(v).sort().map(n => [n, shape(v[n])])) : kind(v));
      const c = HOST.cur, of = o => { const r = {}; if (o && typeof o === 'object') for (const n of Object.keys(o).sort()) r[n] = K(o, n); return r; };
      const r = { ret: of(c), col: of(c.collab), info: of(c.info), iv: c.info && typeof c.info.v === 'number' ? c.info.v : null, s: [], v: 0, err: '' };
      const read = () => { try { const s = c.collab.state(); r.v = Number.isInteger(s && s.v) && s.v > 0 ? s.v : 0; r.s.push(shape(s)); } catch (e) { r.err = String(e && e.message || e); } };
      read();
      try { c.peek('APP.enterExplore && APP.enterExplore()'); } catch (e) { /* a story without explore: its one read */ }
      read();
      return r;
    }, [kindJS]), STORY_S, `reading ${key}: no answer within ${STORY_S} s`)); } catch (e) {
      if (!browserFault(e)) throw e;
      out[key] = { ok: false, ms: Date.now() - t, fault: true }; await bounded(p.close()); return stop(key, `the stories check, reading ${key} once open`, e);
    }
  }
  await bounded(p.close());
  out['(total ms)'] = Date.now() - t0;
  return out;
}

// ---- the page
const kindJS = `(o, n) => { if (o == null) return 'noparent'; if (!(n in Object(o))) return 'absent'; const v = o[n]; return v === null ? 'null' : Array.isArray(v) ? 'array' : typeof v; }`;
let browser = null, srv = null, obs = null, threeHits = 0, pageDead = '', step = 'the launch';
const say1 = line => console.log('FAIL page      - ' + line);   // a page failure as it comes (the summary repeats it)
// the browser's own lines (its launch, its stderr, how it ended), the last kept: the kit's browserLog() (Playwright's
// pw:browser debug log, taken off stderr, never printed), switched on before its first chromium() and only when a page is
// needed; an error after the browser went may carry them too ("Browser logs:", read where no line came)
const browserLog = needPage ? keepBrowserLog() : Object.assign([], { from() {} });
const keepLog = e => browserLog.from(e);
// (a moment after a fault, so the browser's last lines, how it ended among them, are in)
const settle = () => new Promise(r => setTimeout(r, 500));
// a fault of the browser's own, not the page's: a target, context or browser gone, a crash, a protocol call refused
// (run 1 on GitHub: browserContext.newPage: Protocol error (Target.createTarget): Not supported), a launch that failed, or
// a call with no answer past its limit (inTime's "no answer within": a browser that hangs; a page stuck past it while its
// browser lives counts so too, rightly enough, while a story only slow meets Playwright's own 30 s first: not opened)
const browserFault = e => (keepLog(e), /Target (page, context or browser )?(has been |was )?closed|crashed|has been closed|disconnected|Protocol error|browserType\.launch|no answer within/i.test(String(e && e.message || e)) || !!(browser && !browser.isConnected()));
const faultLine = (at, e) => (keepLog(e), `${at}: ${String(e && e.message || e).split('\n')[0].slice(0, 300)}; ` + (browserLog.length
  ? `the browser's last ${Math.min(6, browserLog.length)} lines: ${browserLog.slice(-6).map(l => l.replace(/^\[pid=\d+\]\s*/, '').replace(/\[\d{4}\/\d{6}\.\d+:/, '[').replace(/\s+/g, ' ').slice(0, 160)).join(' | ')}`
  : 'no lines of the browser\'s (Playwright gives them once it has gone)'));
// a promise given CLOSE_S at most, then on ('late'): a broken browser's close, or a server it still holds, can wait for ever
const CLOSE_S = 5;
// (a call's answer, or an error after s seconds: Playwright gives newPage and evaluate no limit, and a browser that hangs
// answers none; a race's own handler takes a late rejection)
const inTime = (pr, s, err) => { let t; return Promise.race([pr, new Promise((_, no) => { t = setTimeout(() => no(new Error(err)), s * 1000); })]).finally(() => clearTimeout(t)); };
const bounded = (pr, s = CLOSE_S) => { let t; return Promise.race([Promise.resolve(pr).then(() => '', e => { keepLog(e); return ''; }), new Promise(r => { t = setTimeout(r, s * 1000, 'late'); })]).finally(() => clearTimeout(t)); };
if (needPage) {
  const errors = [];
  try {
    let base = URL_ARG;
    if (!base) { srv = await serve(ROOT, { port: portArg(args) || 0 }); base = srv.url; }
    if (!base.endsWith('/')) base += '/';
    browser = await (await chromium()).launch(launchOptions('soft'));
    step = 'the context';
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 760 }, serviceWorkers: 'block' });
    // the defaults every test page sets (AGENTS.md, Testing)
    await ctx.addInitScript(() => { try {
      for (const k of ['collabAutoAll', 'collabAutoWelcome', 'tutorialHold', 'runAuto']) localStorage.setItem(k, 'off');
      localStorage.setItem('collabAskDefault', 'walk'); localStorage.setItem('collabMenus', 'full');
    } catch (e) { /* storage blocked */ } });
    if (THREE_FILE) { const body = Buffer.concat([fs.readFileSync(THREE_FILE), Buffer.from('\n'), fs.readFileSync(path.join(ROOT, 'three-compat.js'))]); await ctx.route(/\/three\.min\.js(\?.*)?$/, r => { threeHits++; return r.fulfill({ status: 200, contentType: 'text/javascript', body }); });
      // (the chooser writes three-r187.min.js after a three.min.js that is not r187, a stale cache's: answered with nothing here,
      // so the file asked for stays; tools/lib/three.mjs routeThree does the same)
      await ctx.route(/\/three-r187\.min\.js(\?.*)?$/, r => r.fulfill({ status: 200, contentType: 'text/javascript', body: '/* contract.mjs --three: the file asked for stays */\n' }));
    }
    const open = async hash => {
      const p = await inTime(ctx.newPage(), OPEN_S, `browserContext.newPage: no answer within ${OPEN_S} s`);
      p.on('pageerror', e => errors.push(e.message));
      p.on('console', m => { if (m.type() === 'error' && !/status of 404/.test(m.text())) errors.push(m.text()); });
      await p.goto(base + 'index.html' + (hash || ''));
      try { await p.waitForFunction(() => typeof HOST !== 'undefined' && HOST.packages && HOST.packages.get && !!HOST.packages.get('airports'), null, { timeout: OPEN_S * 1000 }); }
      catch (e) { throw new Error(`the page ${hash ? 'index.html' + hash + ' ' : ''}did not start within ${OPEN_S} s (no HOST.packages with airports)`); }
      return p;
    };
    step = 'the first page';
    const page = await open('');
    // what the page shows: the HOST members and forms in each state (the start page, then each story), the renderer's
    // members, the factories, peek's roots and chains, the globals
    const members = [...new Set([...Object.keys(scan.members), ...Object.keys(scan.toolMembers), ...(H.members || []), ...(H.toolMembers || [])])].sort();
    const forms = [...new Set([...Object.keys(scan.forms), ...Object.keys(scan.toolForms), ...(H.forms || []), ...(H.toolForms || [])])].sort();
    const rend = WRITE ? scan.renderer : Object.keys(H.renderer || {});
    const snap = () => page.evaluate(([k, members, forms, rend]) => {
      const K = (0, eval)(k), m = {}, f = {}, r = {}, R = HOST.renderer;
      for (const n of members) m[n] = K(HOST, n);
      for (const ab of forms) { const [a, b] = ab.split('.'); const pa = K(HOST, a); f[ab] = pa === 'object' || pa === 'function' || pa === 'array' ? K(HOST[a], b) : 'noparent'; }
      for (const c of rend) { const [a, b] = c.split('.'); try { r[c] = b ? (R && R[a] != null ? K(R[a], b) : 'noparent') : K(R, a); } catch (e) { r[c] = 'threw'; } }
      return { m, f, r };
    }, [kindJS, members, forms, rend]);
    step = 'reading the first page';
    obs = { states: { start: await snap() }, factory: {}, infoV: {}, peek: {}, paths: {}, load: {}, globals: {}, errors };
    // (typeof by name: HOST is a script-scope const, no property of the window)
    obs.globals = await page.evaluate(g => Object.fromEntries(g.map(n => { let t; try { t = (0, eval)(`(v => v === null ? 'null' : Array.isArray(v) ? 'array' : typeof v)(typeof ${n} === 'undefined' ? undefined : ${n})`); } catch (e) { t = 'unreachable'; } return [n, t]; })), GLOBALS);
    obs.three = await page.evaluate(() => (typeof THREE !== 'undefined' && THREE.REVISION) || '');
    obs.threeNames = await page.evaluate(([k, names]) => { const K = (0, eval)(k); return Object.fromEntries(names.map(n => [n, typeof THREE === 'undefined' ? 'noparent' : K(THREE, n)])); },
      [kindJS, [...new Set([...scan.three, ...Object.keys(H.threeTypes || {})])]]);
    obs.shell = await page.evaluate(() => HOST.shell && { n: HOST.shell.n, id: HOST.shell.id, format: HOST.shell.format });
    obs.ids = await page.evaluate(ids => Object.fromEntries(ids.map(id => [id, !!document.getElementById(id)])), Object.keys(pageScan.ids).concat(Object.keys((P && P.ids) || {})));
    // (every entry the page took, a hidden story's too: HOST.stories() is the cards' alone, and new.mjs writes a new story hidden)
    obs.entries = await page.evaluate(() => ({ list: HOST.packages.all().map(m => ({ key: m.key, refused: !!m.refused, fields: Object.keys(m).sort() })) }));
    const roots = [...new Set([...Object.keys(scan.peekRoots), ...(H.peekRoots || [])])].sort().filter(r => /^[A-Za-z_$][\w$]*$/.test(r));
    const chains = [...new Set([...scan.peekChains, ...Object.values(H.peekPaths || {}).flatMap(o => Object.keys(o))])].sort();
    for (const key of needFour ? STORIES : []) {
      const t = Date.now();
      step = `the four stories' reads, ${key}`;
      // (a HOST.start with no answer is a story that did not open, as in the stories check; a browser fault, or an error
      // the page threw, goes on to the catch below as before)
      let ok = true, how = '';
      try { await inTime(page.evaluate(k => HOST.start(k), key), STORY_S, `HOST.start('${key}') did not return within ${STORY_S} s`); }
      catch (e) { if (browserFault(e) || !/did not return within/.test(String(e && e.message))) throw e; ok = false; how = ' (HOST.start did not return)'; }
      // (the studio too since the flip: on r187 it waits for its core part before its scene, so its GL's members came
      // or not by the moment it was read, and --write took what a check then missed; once loaded they are always there)
      if (ok) try { await inTime(page.waitForFunction(k => HOST.curKey === k && HOST.cur && HOST.cur.peek('typeof LOAD !== "undefined" && LOAD.done'), key, { timeout: STORY_S * 1000 }), STORY_S + 5, `${key}: no answer within ${STORY_S + 5} s`); }
      catch (e) { if (browserFault(e)) { step += ` after ${((Date.now() - t) / 1000).toFixed(1)} s of waiting`; throw e; } ok = false; }
      obs.load[key] = { ok, ms: Date.now() - t };
      if (!ok) {   // (no use waiting for the others: what broke one breaks them all, mostly)
        const rest = STORIES.slice(STORIES.indexOf(key) + 1);
        const line = `${key} did not open within ${STORY_S} s${how}` + (rest.length ? `, so ${rest.join(', ')} ${rest.length === 1 ? 'was' : 'were'} not tried` : '') +
          (errors.length ? `; the page said: ${errors.slice(0, 3).join(' | ').slice(0, 300)}` : '');
        say1(line); pageDead = line; break;
      }
      obs.states[key] = await snap();
      obs.factory[key] = await page.evaluate(([k]) => { const K = (0, eval)(k), c = HOST.cur, r = {}, cc = {};
        for (const n of Object.keys(c).sort()) r[n] = K(c, n);
        if (c.collab) for (const n of Object.keys(c.collab).sort()) cc[n] = K(c.collab, n);
        return { return: r, collab: cc }; }, [kindJS]);
      obs.infoV[key] = await page.evaluate(() => { try { return HOST.cur.info.v; } catch (e) { return 'unreadable'; } });
      const expr = '(() => { const o = {}; ' + roots.map(r => `try { o[${JSON.stringify(r)}] = typeof ${r}; } catch (e) { o[${JSON.stringify(r)}] = 'unreachable'; }`).join(' ') + ' return o; })()';
      obs.peek[key] = await page.evaluate(e => { try { return HOST.cur.peek(e); } catch (err) { return { '(peek threw)': String(err && err.message || err) }; } }, expr);
      // the chains, for the roots this story has: R.a and R.a.b, each read once (a getter that throws says threw)
      const mine = chains.filter(c => { const r = c.split('.')[0]; return obs.peek[key][r] && obs.peek[key][r] !== 'undefined' && obs.peek[key][r] !== 'unreachable'; });
      const pexpr = '(() => { const K = ' + kindJS + ', o = {}; ' + mine.map(c => { const [r, a, b] = c.split('.');
        return `try { o[${JSON.stringify(c)}] = ${b ? `(${r} == null || ${r}[${JSON.stringify(a)}] == null) ? 'noparent' : K(${r}[${JSON.stringify(a)}], ${JSON.stringify(b)})` : `K(${r}, ${JSON.stringify(a)})`}; } catch (e) { o[${JSON.stringify(c)}] = 'threw'; }`; }).join(' ') + ' return o; })()';
      obs.paths[key] = await page.evaluate(e => { try { return HOST.cur.peek(e); } catch (err) { return { '(peek threw)': String(err && err.message || err) }; } }, pexpr);
    }
    // address switches at work: #hello opens the example story, &t= puts it at that moment, paused
    if (!pageDead && (on('switches') || WRITE)) {
      step = `the address page (#${AT.key}&t=${AT.t})`;
      const p2 = await open(`#${AT.key}&t=${AT.t}`);
      try {
        await p2.waitForFunction(k => HOST.curKey === k && HOST.cur && HOST.cur.peek('typeof LOAD !== "undefined" && LOAD.done'), AT.key, { timeout: STORY_S * 1000 });
        obs.addressOpens = AT.key; obs.addressAt = await p2.evaluate(() => HOST.cur.peek('({ t: APP.t, playing: APP.playing })'));
      } catch (e) { obs.addressOpens = String(await p2.evaluate(() => HOST.curKey)); }
      await p2.close();
    }
    // (MR2 row 7) every package, on a page of its own: its return's members by kind, its state's shape as it opens and in
    // explore mode, its state version; one that does not open is said, and the page started again for the next
    if (!pageDead && on('stories') && !WRITE && OPEN.length) {
      step = 'the stories check';
      obs.pkgs = await openEvery(open);
      // (stopped by a browser fault: the four stories' reads stand, the stories check says which packages were not tried)
      const st = obs.pkgs['(stopped)'];
      if (st) { pageDead = st.line + (errors.length ? `; the page said: ${errors.slice(0, 3).join(' | ').slice(0, 300)}` : ''); say1(pageDead); }
    }
  } catch (e) {
    // the page did not start, or the browser went: one plain line (a browser fault's with its step and the browser's last
    // lines) and what the page said; the static checks still run
    const fault = browserFault(e);
    if (fault) await settle();
    pageDead = (fault ? faultLine(step, e) : String(e && e.message || e).split('\n')[0].slice(0, 300)) + (errors.length ? `; the page said: ${errors.slice(0, 3).join(' | ').slice(0, 300)}` : '');
    say1(pageDead);
    obs = null;
  }
}
if (pageDead) fail('page', pageDead);
if (WRITE && pageDead) { console.error('nothing written: the page must start and every story open'); process.exit(1); }

// how a name read over the states: 'absent at start, an object in airports, ppicell, hello and studio'
const STATE_WORD = s => s === 'start' ? 'at start' : 'in ' + s;
const typesOf = (pick) => { const seen = []; for (const s of Object.values(obs.states)) { const v = pick(s); if (!seen.includes(v)) seen.push(v); } return seen.sort().join('|'); };
const byState = (pick) => { const g = new Map(); for (const [s, v] of Object.entries(obs.states)) { const t = pick(v); (g.get(t) || g.set(t, []).get(t)).push(s); }
  return g.size === 1 ? say([...g.keys()][0]) + ' in every state' : [...g].map(([t, ss]) => say(t) + ' ' + (ss.length === 1 ? STATE_WORD(ss[0]) : 'in ' + ss.join(', '))).join('; '); };
const pageOK = check => { if (!obs) { fail(check, 'not checked: the page did not start'); return false; } return true; };

if (on('host') && !WRITE && pageOK('host')) {
  const names = [...new Set([...(H.members || []), ...(H.toolMembers || [])])];
  let n = 0;
  for (const name of names) {
    const want = H.types[name], got = typesOf(s => s.m[name]);
    if (want === undefined) { fail('host', `HOST.${name}: no expected type in host.json (run --write)`); continue; }
    n++;
    if (H.lazy[name]) {   // (a module's member: whether the module loaded yet is no matter)
      if (setBy(name) !== H.lazy[name]) fail('host', `HOST.${name} is no longer set by ${H.lazy[name]} (the module that gives it)${setBy(name) ? ', now by ' + setBy(name) : ''}`); continue; }
    if (H.optional.includes(name)) { if (got !== 'absent') fail('host', `HOST.${name} was never set and now is (${byState(s => s.m[name])}): a guarded read came alive, check the stories that read it`); continue; }
    if (got !== want) fail('host', `HOST.${name} is now ${byState(s => s.m[name])}; it was ${sayAll(want)}`);
  }
  let nf = 0, nl = 0;
  for (const ab of [...new Set([...(H.forms || []), ...(H.toolForms || [])])]) {
    const want = H.formTypes[ab]; if (want === undefined) continue;
    if (want === 'lazy') { nl++; continue; }
    const got = typesOf(s => s.f[ab]).split('|').filter(t => t !== 'noparent').join('|') || 'noparent';
    nf++;
    if (got === 'noparent') fail('host', `HOST.${ab} cannot be read in any state: HOST.${ab.split('.')[0]} is null or not there; it was ${sayAll(want)}`);
    else if (got !== want) fail('host', `HOST.${ab} is now ${byState(s => s.f[ab])}; it was ${sayAll(want)} (where HOST.${ab.split('.')[0]} is there)`);
  }
  results.push(['host', `${n} members (${Object.keys(H.lazy).length} set by a module, ${H.optional.length} never set: ${H.optional.join(', ') || 'none'}), ` +
    `${nf} forms (${nl} more on a module's member, not read here)`]);
}

if (on('factory') && !WRITE && pageOK('factory')) {
  for (const key of STORIES) {
    if (!obs.load[key] || !obs.load[key].ok) { fail('factory', `${key} did not open, so its factory was not read`); continue; }
    const got = obs.factory[key], want = H.factory[key];
    for (const n of FACTORY) if (!got.return[n] || got.return[n] === 'absent') fail('factory', `${key}'s factory no longer returns ${n}`);
    if (key in INFO_V && obs.infoV[key] !== INFO_V[key]) fail('factory', `${key}'s info.v is ${obs.infoV[key]}, not ${INFO_V[key]} (${INFO_V[key] ? 'its own info' : 'the shell\'s seam'})`);
    if (!want) { fail('factory', `${key}: no expected shape in host.json (run --write)`); continue; }
    for (const [part, g, w] of [['return', got.return, want.return], ['collab', got.collab, want.collab]])
      for (const n of new Set([...Object.keys(g), ...Object.keys(w)]))
        if (g[n] !== w[n]) fail('factory', `${key}'s ${part === 'return' ? 'factory return' : 'collab'}.${n} is ${g[n] ? say(g[n]) : 'gone'}, was ${w[n] ? say(w[n]) : 'not there'}`);
  }
  // (MR2 row 7) each of the four's members is in the member table with its type (a page, the studio, returns fewer: only
  // names and types here; the stories check holds every package to the whole table)
  const RT = (readJSON(path.join(HERE, 'surface.json')) || {}).returns || {};
  for (const key of STORIES) if (obs.factory[key]) for (const l of S.returnsBreaks(RT, { ret: obs.factory[key].return, col: obs.factory[key].collab }, key, false)) fail('factory', l);
  // what the shell reads of a story: returned by one of the four, or known to be optional
  const returned = new Set(Object.values(obs.factory).flatMap(f => Object.keys(f.return)));
  for (const n of H.curReads) if (!returned.has(n) && !(H.curOptional || []).includes(n)) fail('factory', `the shell reads HOST.cur.${n}, which none of ${STORIES.join(', ')} returns`);
  const cret = new Set(Object.values(obs.factory).flatMap(f => Object.keys(f.collab)));
  for (const n of H.collabReads) if (!cret.has(n)) fail('factory', `the shell reads HOST.cur.collab.${n}, which none of the four stories' collab has`);
  results.push(['factory', STORIES.map(k => `${k} ${obs.load[k] ? obs.load[k].ms + ' ms' : '-'} (info v ${obs.infoV[k]})`).join(', ') + `; the shell reads ${H.curReads.length} names of a story`]);
}

if (on('peek') && !WRITE && pageOK('peek')) {
  let n = 0, np = 0;
  for (const key of STORIES) {
    const got = obs.peek[key], want = H.peek[key] || {};
    if (!got) { fail('peek', `${key} did not open, so nothing was read inside it`); continue; }
    if (got['(peek threw)']) { fail('peek', `${key}: peek threw: ${got['(peek threw)']}`); continue; }
    for (const [r, t] of Object.entries(want)) { n++; if (got[r] !== t) fail('peek', `${key}: ${r} is ${got[r] === 'undefined' ? 'gone' : say(got[r])} inside the story, was ${say(t)} (peek reads it)`); }
    // the members: a function stays a function, anything else stays there (its value may be null one moment, an object
    // the next); unreadable because what it hangs on is null right now is no failure
    const gp = obs.paths[key] || {}, wp = (H.peekPaths || {})[key] || {};
    if (gp['(peek threw)']) { fail('peek', `${key}: peek threw reading the members: ${gp['(peek threw)']}`); continue; }
    for (const [c, t] of Object.entries(wp)) {
      np++;
      const g = gp[c];
      if (g === undefined) continue;   // (its root is gone from this story: said above)
      if (g === 'noparent') continue;
      if (g === 'absent') fail('peek', `${key}: ${c} is not there inside the story, was ${say(t)} (peek reads it)`);
      else if (t === 'function' && g !== 'function') fail('peek', `${key}: ${c} is ${say(g)} inside the story, was a function (peek calls it)`);
    }
  }
  results.push(['peek', `${n} story globals and ${np} of their members over ${STORIES.length} stories`]);
}

if (on('globals') && !WRITE && pageOK('globals')) {
  for (const [g, t] of Object.entries(P.globals)) if (obs.globals[g] !== t) fail('globals', `the page global ${g} is ${say(obs.globals[g])}, was ${say(t)}`);
  results.push(['globals', Object.keys(P.globals).join(', ')]);
}

if (on('ids') && !WRITE && pageOK('ids')) {
  let n = 0;
  for (const [id, made] of Object.entries(P.ids)) {
    n++;
    if (made === 'html') { if (!obs.ids[id]) fail('ids', `#${id} is not in the page at start (index.html's markup had it)`); }
    else if (!shellText[made] || !(S.scriptIds(shellText[made]).has(id) || S.markupIds(shellText[made]).has(id))) fail('ids', `#${id} is no longer made by ${made}`);
  }
  sameList('ids', 'shell id the stories or tools look up', Object.keys(P.ids), Object.keys(pageScan.ids), 'if meant, run --write and commit page.json');
  results.push(['ids', `${n} ids (${Object.values(P.ids).filter(m => m === 'html').length} in the markup)`]);
}

if (on('switches') && !WRITE && pageOK('switches')) {
  const reads = new Set(); for (const t of Object.values(shellText)) S.switchReads(t).forEach(x => reads.add(x));
  for (const s of P.switches) if (!reads.has(s)) fail('switches', `the shell no longer reads the address switch ${s} (hp.get or hp.has), which the tools put in an address`);
  sameList('switches', 'address switch the tools use that the shell reads', P.switches, pageScan.switches, 'if meant, run --write and commit page.json');
  sameList('switches', 'address switch the tools use that a story reads', P.storySwitches, pageScan.storySwitches, 'if meant, run --write and commit page.json');
  if (obs.addressOpens !== AT.key) fail('switches', `index.html#${AT.key}&t=${AT.t} did not open the example story (HOST.curKey ${obs.addressOpens})`);
  else if (!obs.addressAt || Math.abs(obs.addressAt.t - AT.t) > 0.5 || obs.addressAt.playing) fail('switches', `&t=${AT.t} did not put ${AT.key} at ${AT.t} s, paused (APP.t ${obs.addressAt && obs.addressAt.t}, playing ${obs.addressAt && obs.addressAt.playing})`);
  results.push(['switches', `${P.switches.length} the shell reads, ${(P.storySwitches || []).length} the stories read; #${AT.key}&t=${AT.t} opens ${AT.key} at ${AT.t} s`]);
}

if (on('format') && !WRITE) {
  const F = S.formatOf(read('shared.js')), V = S.versionOf(read('sw.js')), st = S.stampOf(read('index.html')), vj = readJSON(path.join(ROOT, 'version.json')) || {};
  if (F !== P.format) fail('format', `FORMAT in shared.js is ${F}, the contract says ${P.format}: a new format locks every older device out of a room (bump on purpose, then --write)`);
  if (!st) fail('format', 'index.html has no shell stamp (shell: { n, id, format }) that release.mjs and the tools read');
  else {
    if (st.format !== F) fail('format', `index.html's stamp says format ${st.format}, shared.js ${F}: run node tools/release.mjs`);
    if (vj.format !== F) fail('format', `version.json says format ${vj.format}, shared.js ${F}`);
    // (v367) the stamp's shell is the release in which the shell last changed: a release of other files alone (the studio's)
    // keeps the older number, as v306, v315 and v344 did; only a shell newer than VERSION is wrong (release.mjs --check
    // says whether the shell changed since its number).
    const vn = +(/^networks-v(\d+)$/.exec(V || '') || [])[1];
    if (!(vn >= st.n)) fail('format', `sw.js VERSION ${V} is older than the stamp's shell ${st.n}: run node tools/release.mjs`);
    if (vj.version !== V) fail('format', `version.json says ${vj.version}, sw.js ${V}`);
    if (!vj.shell || vj.shell.n !== st.n || vj.shell.id !== st.id) fail('format', `version.json's shell ${JSON.stringify(vj.shell)} is not the stamp's { n: ${st.n}, id: '${st.id}' }`);
    if (st.n < P.shellFloor) fail('format', `the shell's number ${st.n} is below ${P.shellFloor}: stories that need a newer shell would be refused`);
    const top = S.topNeeds(ROOT);
    if (top.n > st.n) fail('format', `${top.key} needs shell ${top.n}, the stamp is ${st.n}: it would be refused`);
    if (obs && obs.shell) { if (obs.shell.n !== st.n || obs.shell.id !== st.id || obs.shell.format !== st.format) fail('format', `the page's HOST.shell ${JSON.stringify(obs.shell)} is not the checkout's stamp (another version served?)`); }
    results.push(['format', `${F}, ${V}, shell ${st.n} ${st.id}, the highest needs ${top.n} (${top.key})`]);
  }
}

if (on('storyjson') && !WRITE && pageOK('storyjson')) {
  sameList('storyjson', 'story.json field the shell reads (entry() in index.html)', P.entryFields, pageScan.entryFields, 'if meant, run --write and commit page.json');
  const known = new Set([...(P.entryFields || []), ...Object.keys(P.storyFieldsElsewhere || {})]);
  for (const f of pageScan.storyFields) if (!known.has(f)) fail('storyjson', `a story.json has the field ${f}, which neither the shell's entry() nor the tools named in page.json read`);
  const idx = readJSON(path.join(ROOT, 'packages', 'index.json')) || { packages: [] };
  const keys = (idx.packages || []).map(p => p.key), seen = new Map(obs.entries.list.map(e => [e.key, e]));
  for (const k of keys) { const e = seen.get(k); if (!e) fail('storyjson', `the page took no entry for the package ${k}`); else if (e.refused) fail('storyjson', `the page refuses the package ${k} (an api, needs or engine it cannot take)`); }
  results.push(['storyjson', `${(P.entryFields || []).length} fields read, ${keys.length} packages taken, none refused`]);
}

if (on('three') && !WRITE && pageOK('three')) {
  if (THREE_FILE) {
    // (a minified build keeps its revision in a variable: the route's own count says whether the file was served)
    if (!threeHits) fail('three', `the page never asked for three.min.js, so ${THREE_FILE} was not used`);
    if (!obs.three) fail('three', 'the page has no THREE.REVISION with the file given');
  } else if (obs.three !== P.three) fail('three', `the page runs three.js r${obs.three}, the contract says r${P.three}`);
  // every THREE.<name> the app uses that the default copy has: still there, a function (a class) still a function; with
  // --three, one only one copy's code uses may be missing (R187_ONLY, R128_ONLY: its use still where the list says, else
  // that fails)
  let nt = 0;
  const r128Only = [], only128 = (name, gone) => {
    const e = R187_ONLY[name] || R128_ONLY[name], list = R187_ONLY[name] ? 'R187_ONLY' : 'R128_ONLY';
    if (!THREE_FILE || !e) return false;
    const lines = read(e[0]).split('\n'), at = lines.findIndex(l => e[1].test(l));
    if (at < 0) { fail('three', `${name} is in contract.mjs's ${list}, but ${e[0]} no longer matches ${e[1]}: update the list`); return false; }
    r128Only.push(`${name} (${gone ? 'not there' : 'there'}; ${e[0]}:${at + 1}: ${e[2]})`);
    return gone;
  };
  for (const [n, t] of Object.entries(H.threeTypes || {})) {
    if (t === 'absent') continue;   // (named but not in r128: a guarded feature test, or the studio's loaders asking)
    nt++;
    const g = obs.threeNames[n];
    if (only128('THREE.' + n, g === 'absent' || g === 'noparent')) continue;
    if (g === 'absent' || g === 'noparent') fail('three', `THREE.${n} is not there${THREE_FILE ? ' in ' + path.basename(THREE_FILE) : ''}; the app uses it (${say(t)} in r${P.three})`);
    else if (g !== t) fail('three', `THREE.${n} is ${say(g)}, was ${say(t)} in r${P.three}`);
  }
  // the renderer's members the app uses: there while a story runs, a function still a function
  let nr = 0;
  for (const [c, t] of Object.entries(H.renderer || {})) {
    nr++;
    const got = [...new Set(STORIES.filter(k => obs.states[k]).map(k => obs.states[k].r[c]).filter(x => x !== 'noparent'))];
    const where = 'HOST.renderer.' + c + (THREE_FILE ? ' with ' + path.basename(THREE_FILE) : '');
    if (only128('HOST.renderer.' + c, got.includes('absent'))) continue;
    if (!got.length) fail('three', `${where} cannot be read while a story runs; it was ${say(t)}`);
    else if (got.includes('absent')) fail('three', `${where} is not there while a story runs; it was ${say(t)}`);
    else if (t === 'function' && got.some(x => x !== 'function')) fail('three', `${where} is ${got.map(say).join(' or ')}, was a function`);
  }
  const absent = Object.entries(H.threeTypes || {}).filter(([, t]) => t === 'absent').map(([n]) => n);
  results.push(['three', `r${obs.three}${THREE_FILE ? ` from ${THREE_FILE} (served ${threeHits} time${threeHits === 1 ? '' : 's'}; the default is r${P.three})` : ''}; ` +
    `${nt} THREE names (${absent.length} named but not in r${P.three}: ${absent.join(', ') || 'none'}), ${nr} renderer members` +
    (THREE_FILE ? `; one copy's only, accepted: ${r128Only.join('; ') || 'none'}` : '')]);
}

// (MR2 row 7) every package: its return to the member table, its state's shape to its record under its version
const stateRec = key => path.join(ROOT, 'packages', key, 'src', STATE_FILE);
const isDraft = key => { const sj = readJSON(path.join(ROOT, 'packages', key, 'story.json')), sh = readJSON(path.join(ROOT, 'packages', key, 'src', 'shape.json'));
  return !!((sj && sj.list === 'hidden') || (sh && sh.draft === true)); };
// (the review of row 7) a draft here that main already has released (listed there and no draft there; main, else
// origin/main): its state reached other devices, so it is held as any story is; false where main does not have it, or git
// is not here
const gitShow = f => { for (const ref of ['main', 'origin/main']) { try { return JSON.parse(execFileSync('git', ['-C', ROOT, 'show', ref + ':' + f], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })); } catch (e) { /* not there: the next */ } } return null; };
const inMain = key => { const sj = gitShow(`packages/${key}/story.json`), sh = sj ? gitShow(`packages/${key}/src/shape.json`) : null; return !!sj && sj.list !== 'hidden' && !(sh && sh.draft === true); };
// the stories the shell gives info and openStories through its seam (legacyInfo, info.v 0): tools/packages/check.mjs's
// INFO_TODO, read from its text (a script, not a module); null when it cannot be read
const infoTodo = () => { let t = ''; try { t = read('tools/packages/check.mjs'); } catch (e) { /* none here */ } const m = /\bconst INFO_TODO = (\[[^\]]*\])/.exec(t); try { return m ? JSON.parse(m[1].replace(/'/g, '"')) : null; } catch (e) { return null; } };
const statesNow = {};   // key -> { v, shape, rec, diff, why }: what --write-states writes
// what this run was asked not to open, in words: '' when it opens every one
const LEFT = PACKAGES.length - OPEN.length, leftSaid = !LEFT ? '' : `; ${LEFT} of the ${PACKAGES.length} not opened here (${[NAMED && (NAMED.length ? '--packages ' + NAMED.join(',') : '--packages -: none asked for'), SHARD && `shard ${SHARD.i} of ${SHARD.n}`].filter(Boolean).join('; ')})`;
if (on('stories') && !WRITE && !OPEN.length) results.push(['stories', `no package opened${leftSaid || ': packages/index.json lists none'}`]);
if (on('stories') && !WRITE && OPEN.length && pageOK('stories') && obs.pkgs) {
  const R = (readJSON(path.join(HERE, 'surface.json')) || {}).returns || {}, keys = OPEN, TODO = infoTodo(), drafts = [];
  let slow = ['', 0], n = 0, v0 = 0, seam = 0;
  const stopped = obs.pkgs['(stopped)'], untried = [];
  if (!TODO) fail('stories', 'tools/packages/check.mjs has no INFO_TODO this check can read (const INFO_TODO = [\'key\', ...])');
  for (const key of keys) {
    const o = obs.pkgs[key];
    if (!o && stopped) { untried.push(key); continue; }
    if (o && o.fault) { fail('stories', `${key} did not open: the browser failed while it opened (the FAIL page line says how)`); continue; }
    if (!o || !o.ok) { fail('stories', `${key} did not open within ${STORY_S} s`); continue; }
    n++;
    if (o.ms > slow[1]) slow = [key, o.ms];
    const marked = isDraft(key), released = marked && inMain(key), draft = marked && !released;
    if (draft) drafts.push(key);
    for (const l of S.returnsBreaks(R, o, key, true)) fail('stories', l);
    // (the review of row 7) info and openStories are the shell's own for the stories its seam serves (info.v 0): their rows
    // are held to the seam's there, so a story whose own factory stopped returning them is caught here, not only by check.mjs
    if (o.iv === 0) { seam++; if (TODO && !TODO.includes(key)) fail('stories', `${key}'s info is the shell's seam (legacyInfo, info.v 0): its factory returns no info and openStories, which every story returns (the engine's storyReturn gives them; only the older stories in tools/packages/check.mjs's INFO_TODO are served by the seam, a list that only shrinks)`); }
    if (o.err) { fail('stories', `${key}'s collab.state() threw: ${o.err.slice(0, 200)}`); continue; }
    const shape = o.s.reduce((a, b) => S.shapeMerge(a, b), undefined), rec = readJSON(stateRec(key)), rel = `packages/${key}/src/${STATE_FILE}`;
    if (!o.v) v0++;
    const st = statesNow[key] = { v: o.v, shape, rec, diff: [], why: '' };
    if (!rec || typeof rec !== 'object' || !rec.shape) { st.why = 'new'; if (!WRITE_STATES) fail('stories', `${key} has no state record (${rel}): node tools/spec/contract.mjs --write-states --packages ${key} writes it (publish.mjs does it too)`); continue; }
    if (rec.v !== o.v) { st.why = `version ${rec.v} -> ${o.v}`; if (!WRITE_STATES) fail('stories', `${key}'s state version is ${o.v}, its record's ${rec.v}: ${o.v > rec.v ? `node tools/spec/contract.mjs --write-states --packages ${key} writes the new shape` : 'versions only rise (tools/packages/SPEC.md, "What a story returns")'}`); continue; }
    st.diff = S.shapeDiff(rec.shape, shape);
    // (a draft, as the build's src/shape.json has it: a story still hidden, or whose record says draft, reaches no other
    // device yet, so its record is written again under the same version)
    const said = `${st.diff.slice(0, 6).join('; ')}${st.diff.length > 6 ? ` (and ${st.diff.length - 6} more)` : ''}`;
    if (st.diff.length && draft) { st.why = 'a draft\'s new shape'; if (!WRITE_STATES) fail('stories', `${key}'s state changed shape (${said}); a draft (hidden, or src/shape.json says draft), so node tools/spec/contract.mjs --write-states --packages ${key} records it again under the same version`); }
    else if (st.diff.length) fail('stories', `${key}'s state changed shape under the same version ${o.v}: ${said}. Raise COLLAB_V (add it at 1 where the story has none), then node tools/spec/contract.mjs --write-states --packages ${key} (tools/packages/SPEC.md, "What a story returns")${released ? '; it says draft here, but main has it released, so it is no draft' : ''}`);
  }
  if (untried.length) fail('stories', `${untried.length} not tried, the check stopped ${stopped.key ? 'at ' + stopped.key : 'before the first'} (the FAIL page line says why): ${untried.join(', ')}`);
  results.push(['stories', `${n} of ${keys.length} packages opened in ${((obs.pkgs['(total ms)'] || 0) / 1000).toFixed(1)} s (slowest ${slow[0]} ${slow[1]} ms), each held to the ${Object.keys(R).length} rows of the member table (${seam} with info and openStories from the shell's seam, INFO_TODO); ${Object.keys(statesNow).length} state shapes compared with their records (${v0} at version 0; drafts, whose records are written again: ${drafts.join(', ') || 'none'})${leftSaid}`,
    `opened, seconds each: ${keys.filter(k => obs.pkgs[k]).map(k => `${k} ${(obs.pkgs[k].ms / 1000).toFixed(1)}`).join(', ')}`]);
}

// the page's own errors (a 404 for a narration MP3 is expected and left out)
if (obs && obs.errors.length && !WRITE) fail('page', `the page logged ${obs.errors.length} error(s): ${obs.errors.slice(0, 3).join(' | ').slice(0, 300)}`);

// ---- --write: the expectation files, and what changed
if (WRITE) {
  const oldH = readJSON(HOST_JSON) || {}, oldP = readJSON(PAGE_JSON) || {};
  const types = {}, lazy = {}, optional = [], formTypes = {};
  for (const name of [...new Set([...Object.keys(scan.members), ...Object.keys(scan.toolMembers)])].sort()) {
    const t = typesOf(s => s.m[name]);
    if (t === 'absent') { const f = setBy(name); if (f) { lazy[name] = f; types[name] = 'lazy'; } else { optional.push(name); types[name] = 'optional'; } }
    else types[name] = t;
  }
  for (const ab of [...new Set([...Object.keys(scan.forms), ...Object.keys(scan.toolForms)])].sort()) {
    const t = typesOf(s => s.f[ab]).split('|').filter(x => x !== 'noparent').join('|');
    formTypes[ab] = t || 'lazy';
  }
  const factory = {}, peek = {}, peekPaths = {};
  for (const key of STORIES) {
    factory[key] = obs.factory[key];
    peek[key] = Object.fromEntries(Object.entries(obs.peek[key] || {}).filter(([, t]) => t !== 'undefined' && t !== 'unreachable').sort());
    peekPaths[key] = Object.fromEntries(Object.entries(obs.paths[key] || {}).filter(([, t]) => !['absent', 'noparent', 'threw'].includes(t)).sort());
  }
  const returned = new Set(Object.values(factory).flatMap(f => f ? Object.keys(f.return) : []));
  const seen = new Set(Object.values(peek).flatMap(o => Object.keys(o)));
  const real = realRoots(seen);
  const peekElsewhere = Object.fromEntries(real.filter(r => !seen.has(r)).map(r => [r, scan.peekDecl[r]]));
  // the renderer's members: the candidates the r128 renderer has while a story runs, with their type
  const renderer = {};
  for (const c of scan.renderer) {
    const ts = [...new Set(STORIES.map(k => obs.states[k].r[c]).filter(x => !['noparent', 'absent', 'threw'].includes(x)))];
    if (ts.length) renderer[c] = ts.includes('function') ? 'function' : ts.sort().join('|');
  }
  const threeTypes = Object.fromEntries(scan.three.map(n => [n, obs.threeNames[n]]));
  const H2 = {
    about: 'Written by node tools/spec/contract.mjs --write (docs/spec/README.md). The names the stories, the engine, the studio, the shell\'s modules and the tools use, and what the page showed for them on the shell of ' + (S.versionOf(read('sw.js')) || '?') + '. Types: over the start page and the four stories, joined by |; lazy: set by a module when it loads; optional: read behind a guard, never set. peekPaths: the members peek reads of a story\'s globals; peekElsewhere: roots none of the four stories has, with the files that declare them; threeTypes: each THREE.<name> the app uses in r' + obs.three + ' (absent: named but not there); renderer: the r' + obs.three + ' renderer\'s members the app uses; extrasOwn: the names only an extra\'s folder brings (extras/<key>/), left out of the checks in a copy without that folder.',
    members: Object.keys(scan.members), forms: Object.keys(scan.forms), toolMembers: Object.keys(scan.toolMembers), toolForms: Object.keys(scan.toolForms),
    curReads: scan.curReads, curOptional: scan.curReads.filter(n => !returned.has(n)), collabReads: scan.collabReads, peekRoots: real, peekElsewhere,
    types, lazy, optional, formTypes, factory, peek, peekPaths, three: scan.three, threeTypes, renderer,
  };
  // (v373) what each extra's folder alone brings (scanned again without it): kept apart, so a copy without that folder
  // leaves those names out of the checks (goneX above)
  const xOwnH = {}, xOwnP = {}, minus = (x, y) => x.filter(n => !y.includes(n)), some = o => Object.fromEntries(Object.entries(o).filter(([, v]) => v.length));
  for (const k of xHere) {
    S.leaveExtras([k]);
    const a = S.scanAll(ROOT), b = S.scanPage(ROOT);
    S.leaveExtras([]);
    const h = some({ members: minus(Object.keys(scan.members), Object.keys(a.members)), forms: minus(Object.keys(scan.forms), Object.keys(a.forms)),
      toolMembers: minus(Object.keys(scan.toolMembers), Object.keys(a.toolMembers)), toolForms: minus(Object.keys(scan.toolForms), Object.keys(a.toolForms)),
      curReads: minus(scan.curReads, a.curReads), collabReads: minus(scan.collabReads, a.collabReads), three: minus(scan.three, a.three) });
    const g = some({ storage: minus(Object.keys(pageScan.storage), Object.keys(b.storage)), settings: minus(Object.keys(pageScan.settings), Object.keys(b.settings)) });
    if (Object.keys(h).length) xOwnH[k] = h;
    if (Object.keys(g).length) xOwnP[k] = g;
  }
  H2.extrasOwn = xOwnH;
  const top = S.topNeeds(ROOT);
  const P2 = {
    about: 'Written by node tools/spec/contract.mjs --write (docs/spec/README.md). The page side of the contract: ids (where each is made: html = index.html\'s markup), the storage keys the tools use that the shell names, the keys the shell and the stories keep settings under (with the files that name them), the address switches the tools use that the shell or a story reads, the globals, FORMAT, the shell number every story needs at least (the highest needs), the three.js revision, the story.json fields, and extrasOwn: the storage keys only an extra\'s folder names (extras/<key>/), left out of the checks in a copy without that folder.',
    // (an id="x" in index.html that is not in the page at start is made by its script: written in a template)
    ids: Object.fromEntries(Object.entries(pageScan.ids).map(([k, v]) => [k, v.made === 'html' && !obs.ids[k] ? 'index.html' : v.made])),
    storage: Object.keys(pageScan.storage), settings: pageScan.settings, switches: pageScan.switches, storySwitches: pageScan.storySwitches,
    globals: obs.globals, format: S.formatOf(read('shared.js')), shellFloor: top.n, three: obs.three,
    entryFields: pageScan.entryFields, storyFieldsElsewhere: { order: 'tools/packages/scan.mjs (the Stories screen\'s order, written into packages/index.json)' },
    extrasOwn: xOwnP,
  };
  if (obs.errors.length) console.log('note: the page logged ' + obs.errors.length + ' error(s): ' + obs.errors.slice(0, 3).join(' | ').slice(0, 300));
  if (obs.addressOpens !== AT.key || !obs.addressAt || Math.abs(obs.addressAt.t - AT.t) > 0.5) console.log(`note: #${AT.key}&t=${AT.t} did not open the story at that moment (${JSON.stringify(obs.addressAt || obs.addressOpens)})`);
  // what changed, one line a name
  const diff = (label, a, b) => {
    if (Array.isArray(a) || Array.isArray(b)) { const x = new Set(a || []), y = new Set(b || []); for (const n of y) if (!x.has(n)) console.log(`  + ${label}: ${n}`); for (const n of x) if (!y.has(n)) console.log(`  - ${label}: ${n}`); return; }
    if (a && b && typeof a === 'object' && typeof b === 'object') { for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) diff(label + '.' + k, a[k], b[k]); return; }
    if (JSON.stringify(a) !== JSON.stringify(b)) console.log(`  ~ ${label}: ${JSON.stringify(a) === undefined ? '(none)' : JSON.stringify(a)} -> ${JSON.stringify(b) === undefined ? '(none)' : JSON.stringify(b)}`);
  };
  console.log('host.json:'); for (const k of Object.keys(H2)) if (k !== 'about') diff(k, oldH[k], H2[k]);
  console.log('page.json:'); for (const k of Object.keys(P2)) if (k !== 'about') diff(k, oldP[k], P2[k]);
  fs.writeFileSync(HOST_JSON, JSON.stringify(H2, null, 1) + '\n');
  fs.writeFileSync(PAGE_JSON, JSON.stringify(P2, null, 1) + '\n');
  console.log(`written tools/spec/host.json and page.json (${((Date.now() - T0) / 1000).toFixed(1)} s)`);
}

// --write-states (MR2 row 7): a record written where a package has none or its version moved; a changed shape under the
// same version is refused (the check's line says so) and the run fails
if (WRITE_STATES) {
  let wrote = 0;
  for (const [key, st] of Object.entries(statesNow)) {
    if (!st.why) continue;   // (the same version: kept, changed or not; a change is the check's failure above)
    if (st.rec && typeof st.rec.v === 'number' && st.v < st.rec.v) continue;   // (a version that fell: never written)
    fs.mkdirSync(path.dirname(stateRec(key)), { recursive: true });
    fs.writeFileSync(stateRec(key), JSON.stringify({ about: STATE_ABOUT, v: st.v, shape: st.shape }, null, 1) + '\n');
    console.log(`wrote packages/${key}/src/${STATE_FILE} (${st.why}, v ${st.v})`); wrote++;
  }
  console.log(`${wrote} state record${wrote === 1 ? '' : 's'} written`);
}

// (a few seconds each, then on: a broken browser's close, or a server whose connections it holds, may never end; what
// still waits then would keep the run open, so it ends itself below, its lines written first)
const late = [];
if (browser && await bounded(browser.close()) === 'late') late.push('the browser');
if (srv && await bounded(srv.close()) === 'late') late.push('the server');
if (late.length) console.log(`note: ${late.join(' and ')} did not close within ${CLOSE_S} s: the run ends without waiting for ${late.length === 1 ? 'it' : 'them'}`);

if (!WRITE) {
  for (const [id] of CHECKS) if (on(id)) {
    const f = fails.filter(x => x[0] === id), r = results.find(x => x[0] === id);
    console.log((f.length ? 'FAIL ' : 'ok   ') + id.padEnd(10) + (r ? r[1] : ''));
    if (r && r[2]) console.log('     ' + r[2]);
    for (const [, line] of f) console.log('     - ' + line);
  }
  for (const [, line] of fails.filter(x => x[0] === 'page')) console.log('FAIL page      - ' + line);
  console.log(`${fails.length ? fails.length + ' broken' : 'all kept'}${on('stories') ? `, ${OPEN.length} of ${PACKAGES.length} packages opened` : ''} (${((Date.now() - T0) / 1000).toFixed(1)} s${THREE_FILE ? ', three.js from ' + THREE_FILE : ''}${URL_ARG ? ', page ' + URL_ARG : ''})`);
  process.exitCode = fails.length ? 1 : 0;
}
if (late.length) process.stdout.write('', () => process.exit(process.exitCode || 0));
