// Checks a story package against the rules it keeps (tools/packages/SPEC.md, "The rules a package keeps"): story.json
// field by field, main.js registering its own key, and the story rules of AGENTS.md that can be read off the code (sound
// only through HOST.audio, HOST.makeRenderer, never navigating, HOST.go, never reading A or X, no eval but the engine's
// own peek, nothing fetched from another origin, no draw hook moving the camera it is handed), a story sharing its state
// with no COLLAB_V (but the ones listed in STATE_V0), and the sizes; and warns
// (tools/packages/lint.mjs: never a failure) where the story's own code breaks a rule nothing else checks: dice or a clock
// in a set's update, an allocation or a walk of every object each frame, a timer dispose() does not clear, the clock in
// a panel signature's first part (tools/packages/AUTHORING.md, section 8), a key of src/text.json the story names nowhere
// (T1, 9 December 2026: tools/engine/text.mjs, unused; AUTHORING.md, section 15), and a set nothing shows. It fails on a view, a
// control, a value or a param named in words that no set has (tools/engine/names.mjs). With --build or --load it first
// runs the package's src/build.mjs --check, and fails on a main.js its sources do not build (the second modularity
// review, row 1). With --load it also serves the app with this package (an index of its own, so the folder may be
// anywhere and packages/index.json need not be current), opens it headless, waits for it to load (an error meanwhile
// stops it at once), plays every chapter through and the story's end into explore mode, opens every explore scene
// (SCENES) and fails on every page error, console error or failed file of the package, each message once, with its
// count and the chapter, scene or tab it came in (the same row: it played 3 s and paused at half the story); it also
// paints the headset's panel on the page as a headset does (XR.main, panelTick: once during the story and once on each
// explore tab, F1, 8 December 2026), failing on a throw there (a pane row without its drawing part threw only on a
// headset) and, for a story the engine puts together (engine: 1), where there is no panel to paint (any other story: a
// warning).
// Since 25 December 2026 it looks at the running story too (look.mjs): a picture of one colour and a control nothing follows
// fail; a view that holds nothing, a leap of the view, a moment that differs when jumped to, a set never shown and words changed
// since the recording (tools/voice/words.mjs) are warnings, and so is a control of explore mode that moves nothing (each is given its other values in
// every scene: neither the params, the picture nor the words change); the panel is painted in every explore scene; and an error names the
// author's own file and line (where.mjs). CHECK_NUMBERS=<file> (the environment) writes what was measured there, as JSON.
// A story with more than one language (T1): the page's switch and the headset's lang:<code> regions found, each other
// language put on (setLang, not kept), its words changed and both panels painted in the story and in explore mode, then
// the first put back.
// usage (from the repository root): node tools/packages/check.mjs packages/<key> [--build] [--load] [--shots <dir>] [--phone]
// One line per finding (FAIL or warn), then a summary; exits 1 on any failure, 2 on a flag it does not know (the usage
// then; --help prints it). --load needs Playwright with Chromium,
// as the smoke test does (PLAYWRIGHT_MODULE, or `playwright` from node_modules; the failure says how to get it). --shots
// keeps the page's pictures and the headset panel's (<key>-<page>-panel-story.png, -panel-<tab>.png).
// node tools/packages/check.mjs --link <address>: what the shell's link gate (HOST.link, v297) says of an address: ok, or why
// it is refused (exits 1 then).
// node tools/packages/check.mjs --engine: the same warnings for the engine's shared parts (tools/engine/e*.js part by part,
// kit.js), which a story's own code does not hold (exits 0).
import fs from 'fs';
import http from 'http';
import path from 'path';
import vm from 'vm';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';
import { strip, lint } from './lint.mjs';
import { shellRelease } from '../lib/shell.mjs';
import { fingerprint } from '../lib/fingerprint.mjs';
import { args as parseFlags } from '../lib/args.mjs';
import { whyNot } from '../lib/refused.mjs';
import { sources } from './where.mjs';
import { looker } from './look.mjs';
import { named as namedIn, wrong, nearest, unshown, namesOf, NAME_TODO } from '../engine/names.mjs';
import * as VOICE from '../voice/words.mjs';
// (the build's warnings on XDEF's controls, ctlWarnings: none where tools/engine/story.mjs cannot be read)
const CTL_WARN = await import('../engine/story.mjs').then(m => m.ctlWarnings, () => null);
// (T1) the story's words: the keys main.js names nowhere (tools/engine/text.mjs)
const WORDS = await import('../engine/text.mjs').catch(() => null);
const SLIM = await import('../engine/slim.mjs').then(m => m.slim, () => null);

const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, '..', '..');
// (the second modularity review, row 1: --lood was taken without a word and loaded nothing) the flags declared once
// (tools/lib/args.mjs): one unknown, or one without its value, prints the usage and exits 2
const { values: V, positionals: POS } = parseFlags({
  tool: 'tools/packages/check.mjs',
  usage: ['node tools/packages/check.mjs packages/<key> [--build] [--load] [--shots <dir>] [--phone]', 'node tools/packages/check.mjs --link <address>', 'node tools/packages/check.mjs --engine'],
  flags: {
    build: { type: 'boolean', help: 'runs src/build.mjs --check (main.js not what the sources build fails) and builds the miniatures' },
    load: { type: 'boolean', help: 'the same, then opens the story headless: every chapter played, every explore scene and tab opened' },
    shots: { type: 'string', value: '<dir>', help: 'with --load: keeps the page\'s and the headset panel\'s pictures there' },
    phone: { type: 'boolean', help: 'with --load: a phone\'s page too' },
    link: { type: 'string', value: '<address>', help: 'what the shell\'s link gate (HOST.link) says of an address' },
    engine: { type: 'boolean', help: 'the story rules\' warnings for the engine\'s shared parts' },
  },
  positionals: 'packages/<key>',
});
// The shell's link gate's address rule (v297): the lines between the link-rule marks are the same text as index.html's
// HOST.link (the smoke block 'studio links' compares the two and tests both against one list). A story opens an address
// only through HOST.link (window.open is refused below); an address written in a call of it is checked by this rule
// instead of the other-origin rule.
// link-rule:start (the same lines in index.html, HOST.link, and tools/packages/check.mjs; trimmed, the smoke compares them)
const LINK_MAX = 2000;
const linkSecret = n => {
  const raw = String(n), w = raw.replace(/([a-z0-9])([A-Z])/g, '$1 $2').toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
  if (raw.toLowerCase().startsWith('x-amz-')) return true;
  return w.some(x => /^(keys?|sigs?|auth|authori[sz]ation|bearer|pass|pwd|jwt|otp)\d*$/.test(x) || /(tokens?|secrets?|signatures?|passwds?|passwords?|apikeys?|accesskeys?|privatekeys?|secretkeys?|authkeys?|sessionkeys?|credentials?)\d*$/.test(x));
};
function linkWhy(to) {
  const s = typeof to === 'string' ? to : '';
  if (!s) return 'no address';
  if (s.length > LINK_MAX) return 'longer than 2,000 characters';
  if (/[\s\\\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u2069\ufeff]/.test(s)) return 'a space or a control character in it';
  if (!/^https:\/\/[^/?#]/i.test(s)) return 'not an https:// address';
  let u;
  try { u = new URL(s); } catch (e) { return 'not an address'; }
  if (u.protocol !== 'https:' || !u.hostname) return 'not an https:// address';
  if (u.username || u.password || /^https:\/\/[^/?#]*@/i.test(s)) return 'a name or password in it';
  for (const part of [u.search.slice(1), u.hash.slice(1)]) {
    for (const kv of part.split(/[&;]/)) {
      let n = kv.split('=')[0];
      try { n = decodeURIComponent(n.replace(/\+/g, ' ')); } catch (e) { /* as written */ }
      if (n && linkSecret(n)) return 'a parameter named like a password, key or token';
    }
  }
  return '';
}
// link-rule:end
if (V.link !== undefined) {
  const why = linkWhy(V.link);
  console.log(why ? 'refused: ' + why : 'ok');
  process.exit(why ? 1 : 0);
}
// --engine: the story rules' warnings (tools/packages/lint.mjs) for the engine's shared parts, which no story's own code
// holds: each part of tools/engine/e*.js by itself at its own lines (its name in the warning), then kit.js, a part's line
// warned once rather than in every story that pastes it; dispose() and a timer's named callback are read in the engine's
// files together (e7_app.js's storyReturn). Warnings only: exits 0
if (V.engine) {
  const dir = path.join(root, 'tools', 'engine'), files = fs.readdirSync(dir).filter(f => /^e\d.*\.js$/.test(f)).sort();
  const texts = files.map(f => [f, fs.readFileSync(path.join(dir, f), 'utf8')]), whole = texts.map(t => t[1]).join('\n');
  let n = 0;
  for (const [f, t] of [...texts, ['kit.js', fs.readFileSync(path.join(dir, 'kit.js'), 'utf8')]]) {
    const heads = [...t.matchAll(/^\/\/#part (\S+)\n/gm)], pieces = [];
    if (!heads.length) pieces.push(['', t]);
    heads.forEach((h, i) => {
      const from = h.index + h[0].length, to = i + 1 < heads.length ? heads[i + 1].index : t.length;
      pieces.push([h[1], '\n'.repeat(t.slice(0, from).split('\n').length - 1) + t.slice(from, to)]);
    });
    for (const [part, own] of pieces) for (const w of lint(own, whole)) { n++; console.log(`warn tools/engine/${f}:${w.line}${part ? ` (part ${part})` : ''}: ${w.kind}: ${w.msg}`); }
  }
  console.log(`tools/engine: ok${n ? `, ${n} warning${n > 1 ? 's' : ''}` : ''}`);
  process.exit(0);
}
const dirArg = POS[0];
if (!dirArg) { console.log('usage: node tools/packages/check.mjs packages/<key> [--build] [--load] [--shots <dir>] [--phone]'); process.exit(1); }
if (POS.length > 1) { console.log(`tools/packages/check.mjs: one package at a time (given ${POS.join(', ')})`); process.exit(2); }
const base = path.resolve(dirArg), name = path.basename(base), rel = path.relative(process.cwd(), base), show = !rel ? '.' : rel.startsWith('..') ? base : rel;
const MB = 1 << 20;
let fails = 0, warns = 0;
const fail = (where, m) => { fails++; console.log(`FAIL ${where}: ${m}`); };
const warn = (where, m) => { warns++; console.log(`warn ${where}: ${m}`); };
// (the second modularity review's row 7, plan row MR2) the first shell release whose effects carry the story's state version
const EFFECT_SV_SHELL = 398;
// the 16 stories whose shared state has no COLLAB_V, at version 0 by design since v371 (the review of 17 December 2026
// counted 15: soil's source names COLLAB_V in a comment only; stateV below): a list that only ever shrinks
const STATE_V0 = ['endo', 'flock', 'lbi', 'micro', 'mutation', 'nmd', 'ovary', 'pass', 'pet', 'proteins', 'qubits', 'robots', 'soil', 'spatial', 'topo', 'tutorial'];
// (the declared hook, the modularity review's row 7) the stories whose returned object is their own copy and does not yet
// carry info and openStories (the engine's storyReturn part does): the shell gives them both through its seam, legacyInfo
// (docs/agents/shell.md, "What the shell reads of a story"). The owner moves all twelve in one batch; a list that only shrinks
const INFO_TODO = ['crowds', 'dive', 'drawlab', 'exposome', 'flock', 'pass', 'ppicell', 'proteins', 'robots', 'spatial', 'tutorial', 'zoom'];
// the names info's members and the seam's strings read in the story's program (PRIME and xrHomeOK too, but with typeof in
// both: a story that primes nothing to the card has no PRIME)
const INFO_NAMES = ['CH', 'T_END', 'narrT', 'GL', 'XR'];
// (the modularity and code review, plan row MR, row 8) HOST's groups, tools/spec/surface.json: a story's own sources use only
// its story group (an only name where its list names this story); null in a copy without the file, which then says so
const SURFACE = (() => { try { return JSON.parse(fs.readFileSync(path.join(root, 'tools/spec/surface.json'), 'utf8')); } catch (e) { return null; } })();
// the shell's release of the app this package is checked in and served with (HOST.shell.n): index.html's stamp, written by
// tools/release.mjs (tools/lib/shell.mjs); null in a copy never stamped (id ''), which the shell holds no package's needs against
const SHELL = shellRelease(root);
if (!fs.existsSync(base) || !fs.statSync(base).isDirectory()) { console.log(`FAIL ${show}: no such folder`); process.exit(1); }

// ---------------------------------------------------------------- story.json --
// (the same fields and rules as tools/packages/scan.mjs)
const ctx = { self: {} };
vm.runInNewContext(fs.readFileSync(path.join(root, 'stories/list.js'), 'utf8'), ctx, { filename: 'stories/list.js' });
const taken = new Set([...(ctx.self.STORY_LIST || []), ...(ctx.self.STORY_EXTRA || [])].map(m => m && m.key));
const words = (/never a word the address already uses \(([^)]*)\)/.exec(fs.readFileSync(path.join(here, 'SPEC.md'), 'utf8')) || [])[1] || '';
const reserved = new Set([...words.matchAll(/`([a-z0-9-]+)`/g)].map(m => m[1]));
const KEY = /^[a-z][a-z0-9-]{1,30}$/, COL = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;
const str = v => typeof v === 'string', may = f => v => v === undefined || f(v), full = v => str(v) && v.trim().length > 0 && v.length <= 600;
const MINIFILE = /^[a-z0-9][a-z0-9_-]*\.js$/;
const mini = v => str(v) && /^[a-z][a-z0-9-]*\.[a-z0-9-]+$/.test(v);   // (a miniature's name: checked below, "Miniatures")
const FIELDS = {
  key: str, api: v => Number.isInteger(v) && v >= 1, version: may(str), title: full, kick: full, col: v => str(v) && COL.test(v), desc: full,
  len: may(str), page: may(full), brand: may(full), sub: may(str), aria: may(full), thing: may(full), loading: may(full),
  authors: may(str), life: may(v => typeof v === 'boolean'), list: may(v => ['stories', 'experiments', 'hidden'].includes(v)), earlier: may(v => v === true), needs: may(v => Number.isInteger(v) && v >= 1),
  minis: may(v => str(v) && MINIFILE.test(v)), icon: may(mini), intro: may(v => v === true),
  order: may(v => Number.isInteger(v) && v >= 0),   // (its place on the Stories screen, a whole number: tools/packages/SPEC.md, "The order")
  engine: may(v => Number.isInteger(v) && v >= 1),   // (v276: main.js is put together by the shell when it opens: SPEC.md, "engine")
  aside: may(v => v === true),   // (its program compiled away from the frames: SPEC.md, "aside")
};
const NEED = ['key', 'api', 'title', 'kick', 'col', 'desc'];
const sjf = `${show}/story.json`;
let sj = null;
if (!KEY.test(name)) fail(show, 'the folder\'s name is not a key: a lower-case letter, then 1 to 30 lower-case letters, digits or -');
if (taken.has(name)) fail(show, `${name} is a key of stories/list.js`);
if (reserved.has(name)) fail(show, `${name} is a word the address uses`);
try { sj = JSON.parse(fs.readFileSync(path.join(base, 'story.json'), 'utf8').replace(/^﻿/, '')); }
catch (e) { fail(sjf, fs.existsSync(path.join(base, 'story.json')) ? 'not JSON: ' + e.message : 'missing'); }
if (sj !== null && (typeof sj !== 'object' || Array.isArray(sj))) { fail(sjf, 'not an object'); sj = null; }
if (sj) {
  for (const k of NEED) if (sj[k] === undefined) fail(sjf, `lacks ${k}`);
  for (const k of Object.keys(sj)) {
    if (!FIELDS[k]) fail(sjf, `${k} is not a field`);
    else if (k === 'icon' && !FIELDS.icon(sj.icon)) fail(sjf, `icon ${JSON.stringify(sj.icon).slice(0, 60)} is not a miniature's name (<key>.<set>; icon.png is its card's picture)`);
    else if (sj[k] !== undefined && !FIELDS[k](sj[k])) fail(sjf, `${k} is wrong (${JSON.stringify(sj[k]).slice(0, 60)})`);
  }
  if (sj.key !== undefined && sj.key !== name) fail(sjf, `its key is ${JSON.stringify(sj.key)}, not the folder's name`);
  // one of the app's own stories (an order) names the shell it needs: the shell refuses an unfit package only by it
  if (sj.order !== undefined && sj.needs === undefined) fail(sjf, 'has an order but no needs (the shell release it needs, a whole number)');
  if (sj.order !== undefined && sj.list === 'hidden') warn(sjf, 'a hidden story with an order: the scan leaves it out of the order');
  // (v404: the set Earlier experiments is behind the Experiments one, so only an experiment's card can be on it)
  if (sj.earlier !== undefined && sj.list !== 'experiments') fail(sjf, 'earlier without "list": "experiments" (its card is on the set Earlier experiments: tools/packages/SPEC.md, "story.json")');
  if (Number.isInteger(sj.api) && sj.api > 1) warn(sjf, `api ${sj.api}: this app's Story API is 1, so it would refuse it`);
  // (9 December 2026) and a needs above this app's shell: HOST.shell.n, index.html's stamp, never sw.js's VERSION (which can be
  // ahead of it: tools/release.mjs moves the stamp only when a shell file changes); --load fails it at once ("load", below)
  if (SHELL !== null && Number.isInteger(sj.needs) && sj.needs > SHELL) warn(sjf, `needs ${sj.needs}: this app's shell is release ${SHELL} (index.html's stamp, HOST.shell.n; sw.js's VERSION can be ahead of it), so it would refuse it`);
  // (F5: tools/packages/new.mjs writes FILL IN in the fields it cannot know)
  for (const k of Object.keys(sj)) if (typeof sj[k] === 'string' && /^FILL IN\b/.test(sj[k])) warn(sjf, `${k} still says ${JSON.stringify(sj[k]).slice(0, 70)}: write the story's own`);
}

// ------------------------------------------------------------------- files --
// every file (dot-files left out), and the ones the app serves and loads (src/ and README.md at the top left out, as
// the index does)
const all = [];
(function walk(rel) {
  for (const e of fs.readdirSync(path.join(base, rel), { withFileTypes: true })) {
    const r = rel ? rel + '/' + e.name : e.name;
    if (e.name.startsWith('.') || e.isSymbolicLink()) continue;
    if (e.isDirectory()) walk(r); else if (e.isFile()) all.push(r);
  }
})('');
const served = all.filter(r => !r.startsWith('src/') && r !== 'README.md');
let total = 0;
for (const r of all) {
  const n = fs.statSync(path.join(base, r)).size;
  total += n;
  if (n > 16 * MB) fail(`${show}/${r}`, `${(n / MB).toFixed(1)} MB: a file may be 16 MB at most`);
}
if (total > 64 * MB) fail(show, `${(total / MB).toFixed(1)} MB: a package may be 64 MB at most`);
if (!all.includes('README.md')) warn(show, 'no README.md (who made it, what it shows, its data and the permission to show it)');
for (const r of served) if (r.split('/').length > 5) warn(`${show}/${r}`, 'more than 4 folders deep: not listed in the index, not served');
// (a model file is fetched by everybody who opens the story, whether a scene draws it or not: a film story's load asks for every data/*.bin)
{
  const main = all.includes('main.js') ? fs.readFileSync(path.join(base, 'main.js'), 'utf8') : '';
  for (const f of /\bMODELS\./.test(main) ? all.filter(f => /^data\/[\w-]+\.bin$/.test(f)) : []) { const n = f.slice(5, -4); if (!new RegExp(`['"\`/]${n}['"\`.]`).test(main)) warn(`${show}/${f}`, `nothing in the story names '${n}' (MODELS.prep('${n}'), MODELS.geo('${n}', ..)), and every visitor fetches its ${Math.round(fs.statSync(path.join(base, f)).size / 1024)} KB: it may go, with the script that makes it`); }
}
if (all.includes('icon.png')) {
  const b = fs.readFileSync(path.join(base, 'icon.png')), w = b.length > 24 ? b.readUInt32BE(16) : 0, h = b.length > 24 ? b.readUInt32BE(20) : 0;
  if (b.toString('latin1', 1, 4) !== 'PNG') fail(`${show}/icon.png`, 'not a PNG');
  else if (w !== h || w > 512 || b.length > 200 * 1024) warn(`${show}/icon.png`, `${w} x ${h} px, ${Math.round(b.length / 1024)} KB: it should be square, at most 512 px and 200 KB`);
}

// -------------------------------------------------------------------- code --
// strip (tools/packages/lint.mjs): the code without its comments (strings, template literals with their ${...} and
// regular expressions kept; each comment's newlines kept, so line numbers stay), and every string's text with the line it
// starts on. lint: the warnings for the story rules nothing else checks (below, "The story's own code")
// what the code may not do (SPEC.md): [pattern, why]
const RULES = [
  [/\bnew\s+(?:window\.|self\.)?AudioContext\b|\bwebkitAudioContext\b/, 'creates an AudioContext: sound is the shell\'s (HOST.audio)'],
  [/\bnew\s+THREE\.WebGLRenderer\b/, 'new THREE.WebGLRenderer: the renderer is made with HOST.makeRenderer'],
  [/\blocation\.href\s*=(?!=)|\blocation\.(?:assign|replace)\s*\(|\bhistory\.pushState\s*\(/, 'navigates the page: a story never does (HOST.go to change story)'],
  [/\bHOST\.start\s*\(/, 'HOST.start: from inside a story, HOST.go(key)'],
  [/\bbuttons\s*\[\s*4\s*\]/, 'reads buttons[4] (A or X): kept for the extras (extras/, the spaceship\'s boost)'],
  [/\beval\s*\(|\bnew\s+Function\s*\(/, 'eval or new Function outside the engine\'s own peek'],
  // (v297) an address opens only through the shell's gate, HOST.link: https only, no secrets in it, nothing on the bench, a
  // headset's session ended and its place kept. A lint, not a guarantee: it finds window.open( and window['open']( (and
  // self, globalThis, top, parent), not an alias of window, a bare open( or a link clicked by script
  [/\b(?:window|self|globalThis|top|parent)\s*(?:\.\s*open|\[\s*['"`]open['"`]\s*\])\s*\(/, 'window.open: a story opens an address only through the shell\'s HOST.link(address)'],
  // (v268) HOST.loading.wrap takes a frame loop marked .shell = true as the shell's own (home.js): no chime, no fade, the
  // story never counted as built. Only the shell's home.js marks one so
  [/\.shell\s*=(?!=)\s*true\b|\[\s*['"]shell['"]\s*\]\s*=(?!=)\s*true\b/, 'sets .shell = true: only the shell\'s own Stories screen (home.js) marks its frame loop so (HOST.loading.wrap would take the story\'s loop for the shell\'s)'],
  // (v289) a canvas's size set by setAttribute resets its 2D context's font unseen: the shared text memo (the vfont part's
  // fontTag) hears a size set through the width and height properties only, and would skip a font it believes is set
  [/\.setAttribute\s*\(\s*['"`](?:width|height)['"`]/, 'setAttribute(\'width\' or \'height\'): set a canvas\'s size with its width and height properties, which the panels\' text memo hears (setAttribute resets the context\'s font unseen); another element: setAttributeNS(null, ...)'],
];
// a draw hook (onBeforeRender, onAfterRender) never moves the camera it is handed (v228): in a headset that is one of
// three.js's eye cameras, and a recomposing call there (getWorldDirection ... updateWorldMatrix) put that eye at the
// space's origin (the exposome, v212 to v225). Read camera.matrixWorld instead. Only what can be read off the code: the
// hook's own body (an arrow, a function, or a function of this file named there) and, one call deep, a function of this
// file it hands the camera to; the shell's lock (index.html, makeRenderer) holds whatever this misses
const MOVES = 'getWorld(?:Direction|Position|Quaternion|Scale)|lookAt|updateMatrix(?:World)?|updateWorldMatrix|applyMatrix4|applyQuaternion|rotate(?:X|Y|Z|OnAxis|OnWorldAxis)|translate(?:X|Y|Z|OnAxis)|setRotationFrom\\w+';
function fnAt(code, i) {   // the function that starts at i: its parameters and its body, or null
  const m = /^\s*(?:async\s+)?(?:function\b\s*\w*\s*)?\(([^()]*)\)\s*(=>)?\s*/.exec(code.slice(i, i + 400));
  if (!m) return null;
  const params = m[1].split(',').map(p => p.replace(/=.*$/s, '').trim());
  let j = i + m[0].length, end;
  if (code[j] === '{') { let d = 0; for (end = j; end < code.length; end++) { if (code[end] === '{') d++; else if (code[end] === '}' && !--d) break; } }
  else if (m[2]) { let d = 0; for (end = j; end < code.length; end++) { const c = code[end]; if ('([{'.includes(c)) d++; else if (')]}'.includes(c)) { if (!d) break; d--; } else if (!d && (c === ';' || c === '\n')) break; } }
  else return null;
  return { params, body: code.slice(j, end + 1) };
}
function fnNamed(code, n) {   // a function of this file by its name
  const m = new RegExp(`(?:\\bfunction\\s+${n}\\s*(?=\\()|\\b(?:const|let|var)\\s+${n}\\s*=\\s*(?=(?:async\\s+)?(?:function\\b|\\()))`).exec(code);
  return m ? fnAt(code, m.index + m[0].length - (m[0].endsWith('(') ? 1 : 0)) : null;
}
function hookMoves(code) {   // [index, what] for each draw hook that moves its camera
  const out = [];
  for (const h of code.matchAll(/\.on(?:Before|After)Render\s*=(?!=)\s*/g)) {
    const at = h.index + h[0].length, ref = /^([A-Za-z_$][\w$]*)\s*(?:[;,)\n]|$)/.exec(code.slice(at, at + 80));
    const f = ref ? fnNamed(code, ref[1]) : fnAt(code, at), cam = f && f.params[2];
    if (!cam || !/^[A-Za-z_$][\w$]*$/.test(cam)) continue;
    const bad = new RegExp(`\\b${cam.replace('$', '\\$')}\\s*\\.\\s*(${MOVES})\\s*\\(`), hit = bad.exec(f.body);
    if (hit) { out.push([h.index, `${cam}.${hit[1]}`]); continue; }
    for (const c of f.body.matchAll(/(?<![.\w$])([A-Za-z_$][\w$]*)\s*\(([^()]*)\)/g)) {   // one call deep: a function of this file given the camera
      const k = c[2].split(',').map(a => a.trim()).indexOf(cam), g = k >= 0 && fnNamed(code, c[1]), p = g && g.params[k];
      const hit2 = p && /^[A-Za-z_$][\w$]*$/.test(p) && new RegExp(`\\b${p.replace('$', '\\$')}\\s*\\.\\s*(${MOVES})\\s*\\(`).exec(g.body);
      if (hit2) { out.push([h.index, `${c[1]}(): ${p}.${hit2[1]}`]); break; }
    }
  }
  return out;
}
const PEEK = /peek:\s*src\s*=>\s*eval\(src\)/g;
const W3 = /^https?:\/\/www\.w3\.org$/i;   // (XML namespaces, never fetched)
// (v276: a package whose story.json says engine has its main.js put together first, by the shell's own assemble with the
// app's parts, tools/engine/late.mjs and pack.mjs: the rules read the program that runs, and a part it names must exist)
const late = sj && Number.isInteger(sj.engine) && sj.engine >= 1 ? await (async () => {
  const { assemble } = await import(new URL('../engine/late.mjs', import.meta.url).href), { packed } = await import(new URL('../engine/pack.mjs', import.meta.url).href);
  const P = packed();
  return t => assemble(t, P.parts, P.kit, P.alias);
})() : null;
let SRC = null;   // (the sources' lines, for where a warning's line of main.js comes from: srcOf below)
// (25 December 2026) a line of the program that runs, as an author can open it: the source's file and line (where.mjs; the map
// is made when first asked, and a story written slim has its sources made slim for it, some seconds). PROG: that program's lines
let MAP = null, PROG = [];
const mapOf = () => MAP || (MAP = sources({ base, root, name, show, slim: SLIM && PROG.length && !PROG.some(l => /^SETS\.\w+ = /.test(l)) ? SLIM : null }));
const spot = (where, ln) => { const p = where === `${show}/main.js` && mapOf().at(PROG, ln); return p ? mapOf().say(p) : `${where}:${ln}`; };
const placeOf = e => { const at = PROG.length ? mapOf().stack((e && (e.stack || e.message)) || e, PROG) : ''; return at ? ` (${at})` : ''; };
for (const r of served.filter(r => /\.m?js$/i.test(r))) {
  const where = `${show}/${r}`, raw = fs.readFileSync(path.join(base, r), 'utf8').replace(/^﻿/, '');
  let src = raw;
  if (late && r === 'main.js') try { src = late(raw); } catch (e) { fail(where, `could not be put together (story.json's engine): ${e.message}`); }
  if (r === 'main.js') PROG = src.split('\n');
  const { code, strs } = strip(src);
  const lines = code.replace(PEEK, m => ' '.repeat(m.length)).split('\n');
  lines.forEach((l, i) => { for (const [re, why] of RULES) if (re.test(l)) fail(spot(where, i + 1), why); });
  for (const [at, what] of hookMoves(code)) fail(spot(where, code.slice(0, at).split('\n').length), `a draw hook moves the camera it is handed (${what}): in a headset that is an eye, and the scene would stick to the head; read camera.matrixWorld`);
  // (v297: an address written in a call of HOST.link is a link, not a load: the link rule checks it)
  const linked = new Set([...src.matchAll(/\bHOST\.link\s*\(\s*(['"`])([^'"`\n]*)\1/g)].map(m => m[2]));
  for (const [s, ln] of strs) {
    if (linked.has(s)) { const why = linkWhy(s); if (why) fail(spot(where, ln), `HOST.link with an address the shell's gate refuses: ${why}`); continue; }
    const m = /\b(?:https?|wss?):\/\/[a-z0-9-]+(?:\.[a-z0-9-]+)+/i.exec(s) || /^\/\/[a-z0-9-]+(?:\.[a-z0-9-]+)+/i.exec(s);
    if (m && !W3.test(m[0])) fail(spot(where, ln), `an address on another origin (${m[0]}): a package loads only its own files (HOST.pkgUrl)`);
  }
  if (r === 'main.js') {
    const regs = [...code.matchAll(/\bHOST\.register\s*\(\s*(['"])([^'"]*)\1/g)].map(m => m[2]);
    if (!regs.length) fail(where, `does not call HOST.register('${name}', ...)`);
    for (const k of regs) if (k !== name) fail(where, `registers ${JSON.stringify(k)}, not its own key ${name}`);
    if (src.length > 4 * MB) warn(where, `${(src.length / MB).toFixed(1)} MB: over 4 MB loads slowly in a headset`);
    stateV(where, src);
    if (late) infoHook(where, src);
    storyCode(where, raw, src);
  }
}
// (plan row SF) a story's state version in a shared room is its state's top-level v, its COLLAB_V, a whole number from 1
// (docs/agents/shared-rooms.md, "A story's state version"): a COLLAB_V of any other kind, or a top-level v in collabState that
// is not COLLAB_V, would read as another copy's state and lock the story out of its stations. Warnings (a nested { v: ... }
// in collabState reads the same here: a // check: allow state-v comment on its line keeps it)
function stateV(where, code) {
  // (the small faults, plan row MR, row 6) a story that shares state (collabState, its own or the shared one by //#use)
  // states a COLLAB_V: a failure without one, so no new story is at version 0. STATE_V0 are the stories at version 0 by
  // design since v371 (each rolls to COLLAB_V 1 when its state next changes shape); a list that only shrinks, as
  // tools/engine/hooks.mjs keeps its TODO: a listed story that has a COLLAB_V now is said stale (a warning, so a story's
  // own branch, which never touches tools/, still publishes: take its entry out at the next release)
  const hasV = /\bconst\s+COLLAB_V\s*=/.test(code), shares = /\bcollabState\b/.test(code);
  if (STATE_V0.includes(name)) { if (hasV) warn(where, `${name} has a COLLAB_V now: its entry in tools/packages/check.mjs's STATE_V0 is stale (take it out: the list only shrinks)`); }
  else if (shares && !hasV) fail(where, `shares its state in a room (collabState) with no COLLAB_V: state const COLLAB_V = 1 (docs/agents/shared-rooms.md, "A story's state version"; tools/packages/AUTHORING.md, "Shared rooms")`);
  // (the second modularity review's row 7, plan row MR2) an effect's envelope carries the story's state version from the
  // shell of EFFECT_SV_SHELL on; an older shell sends none, which a newer one reads as 0. So a story at version 1 or above
  // that sends effects needs that shell (story.json needs), or a device on an older shell is heard by nobody at its station
  if (hasV && /\bHOST\.collab\.effect\s*\(/.test(code) && !(sj && Number.isInteger(sj.needs) && sj.needs >= EFFECT_SV_SHELL))
    fail(where, `sends effects (HOST.collab.effect) at state version COLLAB_V but story.json needs ${sj && sj.needs !== undefined ? sj.needs : 'nothing'}: give it needs ${EFFECT_SV_SHELL} or above, the first shell whose effects carry the version (docs/agents/shared-rooms.md, "Effects and their version")`);
  const at = i => code.slice(0, i).split('\n').length, lines = code.split('\n'), allowed = ln => /\/\/\s*check:\s*allow\s+state-v\b/.test(lines[ln - 1] || '');
  for (const m of code.matchAll(/\bconst\s+COLLAB_V\s*=\s*([^;,\n]+)/g))
    if (!/^[1-9]\d*$/.test(m[1].trim())) warn(spot(where, at(m.index)), `COLLAB_V = ${m[1].trim()}: a story's state version is a whole number from 1 (docs/agents/shared-rooms.md, "A story's state version")`);
  for (const f of code.matchAll(/^function collabState\s*\([^)]*\)\s*\{\n[\s\S]*?^\}/gm))
    for (const h of f[0].matchAll(/(?:[{,]\s*v\s*:|\.v\s*=(?!=))(?!\s*COLLAB_V\b)\s*([^,}\n;]*)/g)) {
      const ln = at(f.index + h.index + 1);
      if (!allowed(ln)) warn(spot(where, ln), `collabState gives v = ${h[1].trim() || '?'}: a state's top-level v is its version, COLLAB_V, and nothing else (a shared room takes any other as another copy's state)`);
    }
}
// (the declared hook, the modularity review's row 7) a story the engine puts together returns info and openStories (the
// storyReturn part, or its own copy with the same lines), and declares every name they and the shell's seam read; one in
// INFO_TODO does not carry them yet (the seam serves it): one that does is said stale, as STATE_V0's entries are
function infoHook(where, code) {
  const has = /\binfo\s*:\s*\{\s*v\s*:/.test(code) && /\bopenStories\s*\(/.test(code);
  if (INFO_TODO.includes(name)) { if (has) warn(where, `${name} returns info and openStories now: its entry in tools/packages/check.mjs's INFO_TODO is stale (take it out: the list only shrinks)`); }
  else if (!has) fail(where, `returns no info and openStories: the shell reads a story only through them (take //#use storyReturn, or carry its info and openStories lines: tools/engine/SPEC.md, "storyReturn")`);
  const undecl = INFO_NAMES.filter(k => !new RegExp(`\\b(?:const|let|var|function)\\s+${k}\\b`).test(code));
  if (undecl.length) fail(where, `does not declare ${undecl.join(', ')}, which the story's info (or the shell's seam, legacyInfo) reads`);
}
// (the modularity and code review, plan row MR, row 8) the story's own sources, src/**/*.js (not the program the engine's
// parts go into: those are checked once, by node tools/spec/contract.mjs --only groups), use only HOST's story group: a
// shell or tools name, a member in no group, or an only name whose list leaves this story out, fails
async function hostGroups() {
  const files = all.filter(r => /^src\/.*\.js$/.test(r));
  if (!files.length) return;
  if (!SURFACE) { console.log(`note ${show}: no tools/spec/surface.json here, so HOST's groups are not checked`); return; }
  const { useBreaks, audienceOf, hostEscapes, ESCAPE_FIX, WRITE_FIX, allowed } = await import('../spec/scan.mjs');
  for (const r of files) {
    // (a file the groups skip, as the pass story's git-ignored copies of another story's sources in src/gen/)
    const a = audienceOf(`packages/${name}/${r}`, SURFACE.files);
    if (a && a.aud === 'skip') continue;
    const text = fs.readFileSync(path.join(base, r), 'utf8');
    // (a form the groups cannot read, as const H = HOST or HOST[name]: refused, so no use slips past its group)
    for (const x of hostEscapes(text)) fail(`${show}/${r}${x.at >= 0 ? ':' + text.slice(0, x.at).split('\n').length : ''}`, `reaches HOST as ${x.form}, which HOST's groups cannot read: ${ESCAPE_FIX} (tools/packages/SPEC.md, "What a story may use of HOST")`);
    for (const b of useBreaks(SURFACE, 'story', name, text)) {
      const ln = b.at >= 0 ? ':' + text.slice(0, b.at).split('\n').length : '';
      const e = b.entry, why = !e ? 'which is in no group of tools/spec/surface.json'
        : e.rest === true ? `which ${b.what.split('.').slice(0, 2).join('.')} does not list among a story's members (the others are the ${e.g}'s)`
        : e.g !== 'story' ? `which is in the ${e.g} group, not the story group` : e.only && !allowed(e, 'story', name) ? `which is only for ${e.only.join(', ')}` : 'which a story may read but not write';
      // (the second modularity review's row 7: a write, HOST.a = ..., needs its entry's w)
      if (b.write && e && allowed(e, 'story', name)) fail(`${show}/${r}${ln}`, `writes ${b.what} = ..., ${why}: ${WRITE_FIX} (tools/packages/SPEC.md, "What a story may use of HOST")`);
      else fail(`${show}/${r}${ln}`, `${b.write ? 'writes' : 'uses'} ${b.what}${b.write ? ' = ...' : ''}, ${why}: a story's own code uses only HOST's story group (tools/packages/SPEC.md, "What a story may use of HOST"; a name meant for stories is placed there by the shell's side, in tools/spec/surface.json)`);
    }
  }
}
// (24 December 2026: six cues in three new stories named thud and hit, which sfx.js has not, and played nothing) every
// sound cue of src/timeline.json names a sound of the app's: sfx.js's table (SOUNDS), with what the extras define, or one
// the story defines itself (SFX_LIB.define in main.js). Outside the repository, with no sfx.js, nothing is said
function soundCues() {
  const file = path.join(base, 'src', 'timeline.json'), sfx = path.join(root, 'sfx.js');
  if (!fs.existsSync(file) || !fs.existsSync(sfx)) return;
  let ev;
  try { ev = JSON.parse(fs.readFileSync(file, 'utf8')).ev; } catch (e) { return; }   // (the build says what is wrong with it)
  const cues = (Array.isArray(ev) ? ev : []).filter(e => e && e.on === 'sound' && e.what === 'cue');
  if (!cues.length) return;
  // (sfx.js run by itself, as the sound board does: with no HOST it only gives SFX_LIB)
  const box = vm.createContext({});
  vm.runInContext('var self = globalThis;\n' + fs.readFileSync(sfx, 'utf8'), box, { filename: 'sfx.js' });
  const ex = path.join(root, 'extras');
  for (const d of fs.existsSync(ex) ? fs.readdirSync(ex) : []) {
    try { vm.runInContext(fs.readFileSync(path.join(ex, d, JSON.parse(fs.readFileSync(path.join(ex, d, 'extra.json'), 'utf8')).sounds), 'utf8'), box); } catch (e) { /* no sounds of its own */ }
  }
  const has = box.SFX_LIB.SOUNDS, main = path.join(base, 'main.js'), code = fs.existsSync(main) ? fs.readFileSync(main, 'utf8') : '';
  const own = n => /\bSFX_LIB\b[^\n]*\.define\(|\.define\(\{/.test(code) && new RegExp(`(^|[\\s{,'"])${n.replace(/[^\w-]/g, '\\$&')}['"]?\\s*:\\s*\\{`).test(code);
  for (const c of cues) if (!Object.prototype.hasOwnProperty.call(has, String(c.name)) && !own(String(c.name)))
    fail(`${show}/src/timeline.json`, `the sound cue at ${c.t} s names ${JSON.stringify(c.name)}, which sfx.js does not have, so nothing would play: its story sounds are ${box.SFX_LIB.ORDER_STORY.join(', ')}`);
}
// ------------------------------------------------------ the story's own code --
// (tools/packages/lint.mjs) warnings, never failures, for the story rules nothing else checks but the story's own code can
// show: dice or a clock in a set's update, an allocation or a walk of every object in per-frame code, a timer dispose()
// does not clear, the clock in a panel signature's first part. The own code: main.js as the build writes it for a story
// put together when it opens (story.json's engine; the shared parts are the engine's); a main.js built whole (without
// engine) holds the parts too, so it is left alone. Each warning names its line in main.js and, where the line is found
// once, in the sources (src/, or a set another story's src/sets holds); a // check: allow <kind> comment keeps a
// deliberate one (lint.mjs says where)
function storyCode(where, raw, whole) {
  if (!late && /^function makeKit\s*\(/m.test(raw)) { console.log(`note ${where}: built whole (no engine in story.json), so the story rules' warnings, which read a story's own code, are not given`); return; }
  for (const f of lint(raw, whole, { key: name })) warn(`${where}:${f.line}${srcOf(raw, f.line)}`, `${f.kind}: ${f.msg}`);
  // (F8: the warnings the build gives on XDEF's controls, here too, where an author reads the story's findings: a switch
  // named as a device's setting, a field driving a set that is no scene of explore mode; tools/engine/story.mjs)
  for (const w of CTL_WARN ? CTL_WARN(raw) : []) warn(where, w);
  // (T1: words of src/text.json, pasted as TEXT, that main.js names nowhere: neither quoted whole, nor {key} in a label,
  // nor under a prefix T is given with a value, nor a chapter's, tab's or scene's name the shared parts look up; a warning,
  // since words looked up another way are named too: tools/engine/SPEC.md, "Translations as data (T1)")
  const words = WORDS && WORDS.extract(raw), un = words ? WORDS.unused(words, raw) : [];
  if (un.length) warn(where, `src/text.json has words the story names nowhere: ${un.slice(0, 12).join(', ')}${un.length > 12 ? ` and ${un.length - 12} more` : ''} (take them out, or name them: T('<key>'))`);
}
// where a line of main.js comes from: ' (src/sets/ring.js:41)', or '' when its text is not found exactly once
function srcOf(raw, ln) {
  const t = (raw.split('\n')[ln - 1] || '').trim();
  if (t.length < 12) return '';
  if (!SRC) {
    SRC = [];
    const add = (file, show) => { try { SRC.push([show, fs.readFileSync(file, 'utf8').split('\n')]); } catch (e) { /* unreadable: left out */ } };
    for (const r of all.filter(r => /^src\/.*\.js$/.test(r))) add(path.join(base, r), r);
    // (a set another story's build takes: packages/<owner>/src/sets/<set>.js)
    const pk = path.join(root, 'packages');
    if (path.resolve(base, '..') === pk) for (const k of fs.readdirSync(pk)) if (k !== name && fs.existsSync(path.join(pk, k, 'src', 'sets'))) for (const f of fs.readdirSync(path.join(pk, k, 'src', 'sets'))) if (/\.js$/.test(f)) add(path.join(pk, k, 'src', 'sets', f), `packages/${k}/src/sets/${f}`);
  }
  const hits = [];
  for (const [show, lines] of SRC) lines.forEach((l, i) => { if (l.trim() === t) hits.push(`${show}:${i + 1}`); });
  // (a main.js written slim, as All the way in 3's: the sources' lines made so too, tools/engine/slim.mjs)
  if (!hits.length && SLIM) for (const e of SRC.filter(e => e[0].startsWith('src/'))) {
    if (!e[2]) { try { e[2] = SLIM(e[1].join('\n').replace(/^export (?=const |let |function |class )/gm, ''), { where: true }); } catch (x) { e[2] = { text: '', lines: [] }; } }
    e[2].text.split('\n').forEach((l, i) => { if (l.trim() === t) hits.push(`${e[0]}:${e[2].lines[i] + 1}`); });
  }
  // (the story's own copy first: a set pasted from another story is found in both)
  const own = hits.filter(h => h.startsWith('src/'));
  if (own.length < 2 && hits.length < 2) return own.length ? ` (${own[0]})` : hits.length ? ` (${hits[0]})` : '';
  // (a line written alike in several places: the one whose neighbours read alike too)
  const p = mapOf().at(raw.split('\n'), ln);
  return p && !p.near ? ` (${p.file}:${p.line})` : '';
}
if (!all.includes('main.js')) fail(show, 'no main.js');
// (23 December 2026: the shell's loadAside runs such a story's program from packages/<key>/aside.js and clears that name's old copies away)
if (sj && sj.aside === true && all.includes('aside.js')) fail(`${show}/aside.js`, 'the name is the shell\'s: a story whose story.json says aside has its program run from this address, so the file would be shadowed; call it something else');
if (sj && sj.aside === true && sj.engine === undefined) fail(`${show}/story.json`, 'aside without engine does nothing: only a program the shell puts together (engine) can run aside; take aside out');
// a package built from src/ (the template's build.mjs): is main.js current? Only with --build or --load: that runs the
// author's own build script, so not before someone has read it (a pull request's code is not run by a check of it); --load
// runs the package in a page, the same caveat. (The second modularity review, row 1) a failure, not a warning: after a build
// that failed, the old main.js loaded and passed, and the author took the change for working
// (the review of row 1) a build that hangs is stopped after BUILD_WAIT s, said as such, and its output may run to 64 MB (past
// the default 1 MB the build would be stopped and taken for a failed one)
const BUILD_WAIT = 180;
if ((V.build || V.load) && fs.existsSync(path.join(base, 'src', 'build.mjs')) && all.includes('main.js')) {
  try { execFileSync(process.execPath, [path.join(base, 'src', 'build.mjs'), '--check', '--root', root], { stdio: 'pipe', timeout: BUILD_WAIT * 1000, maxBuffer: 64 << 20 }); }
  catch (e) {
    const inRoot = !path.relative(root, base).startsWith('..'), again = `node ${show}/src/build.mjs${inRoot ? '' : ` --root ${root}`}`;
    if (e.code === 'ETIMEDOUT') fail(`${show}/main.js`, `src/build.mjs --check did not end within ${BUILD_WAIT} s and was stopped, so main.js is not known to be what its sources build: run ${again} --check yourself and see where it waits`);
    else {
      // (what the build said, less its lines that say something is in order)
      const said = String(e.stdout || e.message).split('\n').map(l => l.trim()).filter(l => l && !/ is up to date$| byte for byte | the shared state's shape is the one | are the ones src\/|^note: /.test(l));
      fail(`${show}/main.js`, `not what src/build.mjs makes, so the check would test an older story: build it again, ${again}, and fix what it says (${said.slice(0, 3).join(' / ').slice(0, 400) || `exit ${e.status}${e.code ? `, ${e.code}` : ''}`})`);
    }
  }
}

await hostGroups();
soundCues();
// (25 December 2026) a set nothing shows: a warning here; with --load, once the story has run and still not shown it
const TLD = (f => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { return null; } })(path.join(base, 'src', 'timeline.json'));
const [NAMES, HIDDEN] = all.includes('main.js') && fs.existsSync(path.join(base, 'src')) ? (() => {
  const src = path.join(base, 'src'), text = fs.readFileSync(path.join(base, 'main.js'), 'utf8');
  return [namesOf(name, src, text, TLD), unshown(src, text, TLD)];
})() : [{ out: [], warn: [] }, []];
// (and a view, a control, a value or a param named in words that no set has, as the build refuses it: a pull request's check
// runs no build)
for (const m of NAMES.out) fail(show, m);
for (const m of NAMES.warn) warn(show, m);
if (!V.load) for (const h of HIDDEN) if (!h.run) warn(show, h.text);   // (run: of a film that shows its sets by the way itself, only --load can say it)

// a built story's replacements of the shared headset and panel parts (tools/engine/hooks.mjs): a note, never a failure
if (path.resolve(base, '..') === path.join(root, 'packages') && fs.existsSync(path.join(base, 'src', 'engine'))) {
  try {
    const H = await import('../engine/hooks.mjs'), { rows } = H.table(root, [name]);
    for (const r of rows) if (r.hook.length || r.todo.length || r.own.length || r.new.length)
      console.log(`note ${show}/src/engine/${r.area}.js replaces shared parts: hook ${r.hook.join(' ') || '-'}; todo ${r.todo.join(' ') || '-'}; own ${r.own.join(' ') || '-'}; NEW ${r.new.join(' ') || '-'}`);
  } catch (e) { console.log(`note ${show}: tools/engine/hooks.mjs could not list its replacements (${e.message})`); }
}

// -------------------------------------------------------------- miniatures --
// (SPEC.md, "Miniatures") story.json's minis names a file of the package, each miniature in it named <key>.<set>; icon
// one of them, or another's (warned: it shows only where that package or the shell has it). Building them (each under
// 1,200 triangles, its tris exact, three.js in a sandbox) runs the package's code: only with --build or --load
const minisText = sj && typeof sj.minis === 'string' && MINIFILE.test(sj.minis) && all.includes(sj.minis) ? fs.readFileSync(path.join(base, sj.minis), 'utf8') : '';
if (sj && sj.minis !== undefined && !minisText) fail(sjf, `minis names ${JSON.stringify(sj.minis)}, which is not a .js file of the package (node tools/lowpoly/build.mjs builds it from src/minis.js)`);
if (all.includes('src/minis.js') && sj && sj.minis === undefined) fail(sjf, 'it has src/minis.js but names no minis file (minis: "minis.js")');
const named = [...minisText.matchAll(/(?:^|[^.\w])(?:add|def)\('([^'.]+\.[^']+)'/gm)].map(m => m[1]);   // (add: kit a, def: kit b)
for (const k of named) if (!k.startsWith(name + '.')) fail(`${show}/${sj.minis}`, `the miniature ${k} is not named ${name}.<set>`);
if (sj && typeof sj.icon === 'string' && mini(sj.icon)) {
  const other = sj.icon.split('.')[0];
  if (other === name && minisText && !named.includes(sj.icon) && !minisText.includes(`LOWPOLY_MODELS[${JSON.stringify(sj.icon)}]`)) fail(sjf, `icon ${sj.icon} is not one of its miniatures (${named.join(', ') || 'none'})`);
  else if (other === name && !minisText) fail(sjf, `icon ${sj.icon} is its own, but it names no minis file`);
  else if (other !== name) warn(sjf, `icon ${sj.icon} is ${other}'s: its stations show it where ${other === 'studio' || other === 'all' ? 'the shell has it' : `${other} is listed (else the plain shape)`}`);
}
if (minisText && (V.build || V.load)) {
  const L = await import('../lowpoly/minis.mjs');
  let M = null, got = {};
  try { M = L.list(minisText, sj.minis); got = L.measure(minisText, sj.minis); } catch (e) { fail(`${show}/${sj.minis}`, `does not run: ${e.message}`); }
  if (M) {
    for (const p of L.problems(M, name + '.')) fail(`${show}/${sj.minis}`, p);
    for (const k of Object.keys(M)) {
      if (typeof got[k] === 'string') fail(`${show}/${sj.minis}`, `${k} does not build: ${got[k]}`);
      else if (got[k] !== M[k].tris) fail(`${show}/${sj.minis}`, `${k} lists ${M[k].tris} triangles but has ${got[k]}`);
    }
    if (typeof sj.icon === 'string' && sj.icon.startsWith(name + '.') && !M[sj.icon]) fail(sjf, `icon ${sj.icon} is not registered by ${sj.minis}`);
  }
  if (all.includes('src/minis.js') && path.resolve(base, '..') === path.join(root, 'packages')) {
    try { execFileSync(process.execPath, [path.join(root, 'tools/lowpoly/build.mjs'), '--check', '--only', name], { stdio: 'pipe', timeout: BUILD_WAIT * 1000, maxBuffer: 64 << 20 }); }
    catch (e) { fail(`${show}/${sj.minis}`, e.code === 'ETIMEDOUT' ? `tools/lowpoly/build.mjs --check --only ${name} did not end within ${BUILD_WAIT} s and was stopped: run it yourself and see where it waits` : `not what src/minis.js makes: node tools/lowpoly/build.mjs (${String(e.stdout || e.message).trim().split('\n').pop()})`); }
  }
}

// -------------------------------------------------------------------- load --
// (9 December 2026) a needs above the shell of the app it is served with: the page refuses the story as needing a newer app
// (a console warning, no error), and load()'s wait ran out after 180 s with no reason given. The shell's release is
// index.html's stamp (HOST.shell.n, version.json's shell.n), which tools/release.mjs moves only when a shell file changes, so
// sw.js's VERSION can be ahead of it (v344 kept shell 343): said at once, here, before load() opens anything
if (V.load && !fails && SHELL !== null && sj && Number.isInteger(sj.needs) && sj.needs > SHELL)
  fail(`${show} (loaded)`, `story.json's needs is ${sj.needs}, but the app it is served with runs shell ${SHELL} (index.html's stamp, HOST.shell.n; sw.js's VERSION can be ahead of it): the page refuses the story as needing a newer app. State the lowest needs the build prints, or load it with an app whose shell is ${sj.needs} or later`);
if (V.load && !fails) await load();
console.log(`${show}: ${fails ? `${fails} failure${fails > 1 ? 's' : ''}` : 'ok'}${warns ? `, ${warns} warning${warns > 1 ? 's' : ''}` : ''}`);
process.exit(fails ? 1 : 0);

// (F1, 8 December 2026) what to do when Playwright is not found or has no Chromium, said with the failure: a new git
// worktree has no node_modules of its own (AUTHORING.md, section 10); where a global copy sits beside this Node, its paths
function playwrightFix(msg) {
  if (/Executable doesn't exist|browserType\.launch|playwright install/i.test(msg)) return '. Chromium is missing: run npx playwright install chromium (tools/packages/AUTHORING.md, section 10)';
  if (!/Cannot find (package|module)/i.test(msg)) return '';
  const glob = path.join(path.dirname(process.execPath), '..', 'lib', 'node_modules'), has = fs.existsSync(path.join(glob, 'playwright', 'package.json'));
  if (process.env.PLAYWRIGHT_MODULE) return `. PLAYWRIGHT_MODULE names ${process.env.PLAYWRIGHT_MODULE}, which Node cannot load: give a copy's index.mjs${has ? ` (here: ${path.join(glob, 'playwright', 'index.mjs')})` : ''}, or leave it unset to take playwright from the checkout's node_modules (tools/packages/AUTHORING.md, section 10)`;
  return `. Node finds no playwright from ${root} (a new git worktree has no node_modules of its own): ${has
    ? `link the global one into the checkout, ln -s ${glob} ${path.join(root, 'node_modules')} (git ignores it), or run with PLAYWRIGHT_MODULE=${path.join(glob, 'playwright', 'index.mjs')}`
    : 'install it there, npm i --no-save playwright && npx playwright install chromium, or set PLAYWRIGHT_MODULE to a copy\'s index.mjs'} (tools/packages/AUTHORING.md, section 10)`;
}
async function load() {
  // the index of this package alone, fingerprinted as tools/packages/scan.mjs does (tools/lib/fingerprint.mjs)
  const TEXT = /\.(js|mjs|json|md|txt|css|html|svg|csv|tsv|xml|gltf|obj|mtl|glsl|vert|frag|ya?ml)$/i;
  const files = {};
  for (const r of served.filter(r => r.split('/').length <= 5).sort()) { const b = fs.readFileSync(path.join(base, r)); files[r] = fingerprint(TEXT.test(r) ? b.toString('utf8').replace(/^﻿/, '') : b.toString('latin1')); }
  const fp = fingerprint(Object.entries(files).map(([p, v]) => p + ' ' + v).join('\n'));
  const index = JSON.stringify({ api: 1, packages: [{ ...sj, fp, files }] });
  const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css',
    '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json', '.mp3': 'audio/mpeg', '.wasm': 'application/wasm',
    '.glb': 'model/gltf-binary', '.bin': 'application/octet-stream', '.ktx2': 'image/ktx2' };
  const server = await new Promise(res => {
    const s = http.createServer((q, r) => {
      const u = decodeURIComponent(q.url.split('?')[0]);
      if (u === '/packages/index.json') { r.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }); r.end(index); return; }
      const pre = `/packages/${name}/`, dir = u.startsWith(pre) ? base : root;
      const p = path.join(dir, (u.startsWith(pre) ? u.slice(pre.length) : u).replace(/\/$/, '/index.html'));
      if (!p.startsWith(dir) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); r.end(); return; }
      r.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
      fs.createReadStream(p).pipe(r);
    }).listen(0, '127.0.0.1', () => res(s));
  });
  const url = `http://127.0.0.1:${server.address().port}/`, SHOTS = V.shots || null, where = `${show} (loaded)`;
  let browser;
  try {
    const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
    browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  } catch (e) { fail(where, `could not start Chromium through Playwright: ${e.message.split('\n')[0]}${playwrightFix(e.message)}`); server.close(); return; }
  const views = [['desktop', { viewport: { width: 960, height: 600 } }]];
  if (V.phone) views.push(['phone', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }]);
  const settle = ms => new Promise(r => setTimeout(r, ms));
  if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
  // (F1, 8 December 2026) the headset's main panel (XR.main) painted whole on the page as a headset paints it (panelTick
  // forced: AUTHORING.md, section 10), and its foot (XR.foot, explore mode's bar): a pane row whose drawing part is
  // missing threw only there, on a headset (the trial's slider, numRow). A throw fails the check; --shots keeps the main
  // panel's picture (1,024 x 1,200). No panel to paint (no XR.main or no panelTick) is said once a page: a failure for a
  // story the engine puts together (engine: 1), which always has one, so a slip there never passes unpainted as the
  // trial's slider did (the review of F1); a warning for any other
  const none = new Set();
  const said = e => e.message.split('\n')[0].replace(/^page\.evaluate: /, '') + placeOf(e);
  const panel = async (p, at, what, file) => {
    let r;
    try {
      r = await p.evaluate(shot => HOST.cur.peek(`(() => { if (typeof XR !== 'object' || !XR || !XR.main || typeof panelTick !== 'function') return null;
        XR.stories = false; if (XR.kbd) XR.kbd.open = false;
        const now = performance.now(); panelTick(XR.main, now, true); if (XR.foot) panelTick(XR.foot, now, true);
        return ${shot} ? XR.main.cv.toDataURL() : ''; })()`), !!SHOTS && !!file);
    } catch (e) { fail(at, `the headset's panel throws when painted (${what}): ${said(e)}`); return; }
    if (r === null) {
      if (!none.has(at)) { none.add(at); (sj.engine ? fail : warn)(at, `no headset panel to paint (XR.main or panelTick missing): the headset's panel went unchecked${sj.engine ? ' (a story the engine puts together always has one)' : ''}`); }
      return;
    }
    if (SHOTS && r) fs.writeFileSync(path.join(SHOTS, file), Buffer.from(r.split(',')[1], 'base64'));
    return true;
  };
  // (25 December 2026) the words on the page against the ones the recording was made from (src/recording.json), in each of the
  // story's languages, read where narrate.mjs reads them, at the story's start. A warning, not a failure: an author without the
  // voice's tools can still show the story, and tools/voice/check.mjs, the recording's own test, refuses it
  const READ_NOW = {};
  const words = async (p, at) => {
    if (!all.some(r => /^audio\/narration(?:-[\w]+)?\.mp3$/.test(r))) return;
    let rec = null;
    try { rec = VOICE.record(path.join(base, 'src')); } catch (e) { warn(`${show}/src/${VOICE.RECORD}`, e.message); return; }
    const now = async l => (READ_NOW[l] = VOICE.spoken(await p.evaluate(VOICE.READ, VOICE.SMALL), l).read);
    if (!rec) { await now('en').catch(() => {}); console.log(`note ${show}: it has a recording but no record of the words it was made from (src/${VOICE.RECORD}), so a sentence changed since would not be seen: once you have heard that it says today's words, node tools/voice/words.mjs ${name} --record "<how you know>"`); return; }
    for (const m of VOICE.sounds(rec, base)) warn(show, m);
    try {
      const langs = await p.evaluate(() => HOST.cur.peek("typeof LANGS !== 'undefined' && Array.isArray(LANGS) ? LANGS.slice() : null")), was = langs && await p.evaluate(() => HOST.cur.peek('LANG'));
      for (const l of langs || ['en']) {
        if (langs) await p.evaluate(x => HOST.cur.peek(`setLang(${JSON.stringify(x)}, false)`), l);
        if (!rec.langs[l]) continue;
        const m = VOICE.told(rec, l, await now(l), name);
        if (m) warn(show, m);
      }
      if (langs) await p.evaluate(x => HOST.cur.peek(`setLang(${JSON.stringify(x)}, false)`), was);
    } catch (e) { warn(at, `the story's words could not be read against its recording's: ${said(e)}`); }
  };
  // (25 December 2026) what the running story has against what its sources name (tools/engine/names.mjs: the build refuses the ones
  // it can read off the text; a set that works its views, controls or params out in code is known only here), and the sets never
  // on show
  const told = (N, at) => {
    const src = path.join(base, 'src'), todo = NAME_TODO[name] || [];
    if (N.names && fs.existsSync(src)) {
      const seen = new Set();
      for (const n of namedIn(src, TLD)) {
        const m = N.names.V[n.set] ? wrong(n.own ? { ...n, key: N.names.view[n.set] || 'view' } : n, N.names.V[n.set], new Map(N.names.C[n.set]), N.names.A[n.set]) : '';
        if (m && !seen.has(m) && !NAMES.warn.some(w => w.includes(m))) { seen.add(m); (todo.some(t => m.includes(t)) ? warn : fail)(`${show}/${n.file}${n.line ? ':' + n.line : ''}`, m); }
      }
    }
    const lost = new Map(), never = new Map();
    for (const c of N.scenes) {
      for (const [who, n, k] of c.wiring || []) lost.set(who + ' ' + n, [who, n, k, c.k]);
      for (const [k, n] of c.asked || []) never.set(k + ' ' + n, [k, n, c.k]);
    }
    const near = n => { const L = (N.names && N.names.params) || [], g = nearest(n, L.filter(x => x.split('_')[0] === n.split('_')[0])); return g ? ` (did you mean ${g}?)` : ''; };
    for (const [who, n, k, sc] of lost.values()) fail(at, `explore scene ${sc}: ${who} drives ${n}, which no set has as a param${near(n)}: the control moves and nothing in the picture follows. Write the param's name as the set's params have it, or add it there`);
    for (const [k, n, sc] of never.values()) warn(at, `explore scene ${sc}: the update of the set ${k} reads ${n}, which no set has as a param${near(n)}: it is undefined there, so what it should move stands still`);
    const dead = Object.keys(N.controls).filter(n => N.controls[n] === false);
    for (const n of dead) warn(at, `explore mode's control ${n} moves nothing: whatever value it is given, the params, the picture and the words stay as they are (a field of XDEF needs its param, or the story's own code that reads X.${n.split(': ').pop()}; tools/packages/look.mjs, controls)`);
    // (its card says how long it is: written by hand, and it stays behind when the words change)
    const len = /\b(\d+):(\d\d)\b/.exec(String(sj.len || '')), mmss = `${Math.floor(Math.round(N.T) / 60)}:${String(Math.round(N.T) % 60).padStart(2, '0')}`;
    if (len && N.T > 0 && Math.abs(60 * +len[1] + +len[2] - N.T) > 3) warn(`${show}/story.json`, `"len": ${JSON.stringify(sj.len)}, but the story runs ${mmss}: write ${JSON.stringify(sj.len.replace(len[0], mmss))}`);
    if (N.seen) for (const h of HIDDEN) if (!N.seen.includes(h.set)) warn(show, h.text);
    if (process.env.CHECK_NUMBERS) fs.writeFileSync(process.env.CHECK_NUMBERS, JSON.stringify({ ...N, words: READ_NOW }));   // (what was measured, for whoever sets the limits)
  };
  // a page's errors, a line each: the moment it first came in, the message, how often and in which other moments (five
  // messages at most, then how many more)
  const report = (errs, at) => {
    const E = [...errs.entries()];
    for (const [m, e] of E.slice(0, 5)) fail(at, `${e.at[0]}: ${m}${e.n > 1 || e.at.length > 1 ? ` (${e.n} time${e.n === 1 ? '' : 's'}${e.at.length > 1 ? `; also ${e.at.slice(1, 4).join('; ')}${e.at.length > 4 ? `; and ${e.at.length - 4} more` : ''}` : ''})` : ''}`);
    if (E.length > 5) fail(at, `${E.length - 5} more error message${E.length > 6 ? 's' : ''} besides these five`);
  };
  // (the second modularity review, row 1: the honest load check) the story played through, every chapter, and every explore
  // scene opened: it played 0.5 to 3.5 s and sat paused at half its length, so a set that threw in a later chapter passed
  // (a wobble is not defined fired 223 times in 4 s once the story played there). Seeking is fine, as a set's update depends
  // only on its params and the time: each chapter is walked, the story playing, its clock put on in steps (STEP s: T_END /
  // 150, at least 0.5 and at most 2, so about 150 steps for a story of 75 s to 300 s, fewer for a shorter one and more for a
  // longer one, about 350 for 700 s) with two frames drawn at each and the story paused after them, then the story's end
  // played into explore mode. Each page error, console error or failed file of the package fails the check, named by the
  // moment it came in (while it loads, after it loads, a chapter, an explore scene or tab ...), a message once with its
  // count; an error while the story loads stops the check at once (a factory that threw waited out the 180 s)
  const m2 = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  // (what a story still makes between frames, info.building(): its sets (GL.jobPend) are waited for, up to max ms; PRIME's
  // queue only while it shrinks, since it sends to the card only while frames come at 50 a second or better, and a slow page
  // in software graphics never empties it (pass: 15 left for good). rest is the queue's length known to stand still; at
  // each frame tick() runs (the walk seeks again). 'done', 'primed' (the queue stood still 2 s: rest is its length now)
  // or 'timeout', w the frames it waited; installed in each page of a view, so the walk can call it)
  const CALM = () => { window.__calm = async (max, rest, tick) => {
    const cur = HOST.cur, t0 = performance.now(), now = () => performance.now();
    const st = () => {
      try { if (!(cur.info && cur.info.building())) return null; } catch (e) { return null; }
      try { const [j, q] = cur.peek("[GL.jobPend === true, typeof PRIME !== 'undefined' ? PRIME.q.length : 0]"); return { j: !!j, q: +q || 0 }; } catch (e) { return { j: true, q: 0 }; }
    };
    let s = st(), low = s ? s.q : 0, since = now(), w = 0;
    while (s && (s.j || s.q > rest) && HOST.cur === cur) {
      if (now() - t0 > max) return { how: 'timeout', rest, w };
      if (!s.j && now() - since > 2000) return { how: 'primed', rest: s.q, w };
      w++; await (tick ? tick() : new Promise(r => setTimeout(r, 100)));
      s = st();
      if (s && (s.j || s.q < low)) { since = now(); low = s.q; }
    }
    return { how: 'done', rest, w };
  }; };
  for (const [vn, vo] of views) {
    const c = await browser.newContext({ ...vo, serviceWorkers: 'block' });
    // (as every test page: no automatic welcome or All stories in a room)
    await c.addInitScript(() => { try { localStorage.setItem('collabAutoWelcome', 'off'); localStorage.setItem('collabMenus', 'full'); localStorage.setItem('collabAutoAll', 'off'); localStorage.setItem('collabAskDefault', 'walk'); localStorage.setItem('tutorialHold', 'off'); localStorage.setItem('runAuto', 'off'); } catch (e) { /* blocked */ } });
    await c.addInitScript(CALM);
    const p = await c.newPage(), at = `${where} ${vn}`, began = Date.now();
    // (each message once: how often it came, and the moments it came in, in order)
    const errs = new Map();
    let phase = 'while it loads', broke = null;
    const brokeP = new Promise(r => { broke = r; });
    const err = m => {
      m = m.split(url).join('');
      let e = errs.get(m);
      if (!e) errs.set(m, e = { n: 0, at: [] });
      e.n++;
      if (!e.at.includes(phase)) e.at.push(phase);
      if (phase === 'while it loads') broke();
    };
    // (an error's place: the author's own file and line, where.mjs; else the program's, as the browser gives it)
    const placed = (text, plain) => { const at = placeOf(text); return at ? text.split('\n')[0].trim() + at : plain; };
    p.on('pageerror', e => { const t = e.stack || e.message; err(placed(t, t.split('\n').slice(0, 2).map(l => l.trim()).join(' '))); });
    // (a missing file shows as a response: one of the package's own fails it; the shell's own asks a plain server cannot
    // answer, such as a relay's api/ping, do not)
    p.on('console', m => { if (m.type() === 'error' && !/^Failed to load resource/.test(m.text())) err(placed(m.text(), m.text().slice(0, 300))); });
    p.on('response', r => { const u = r.url().replace(url, ''); if (r.status() >= 400 && u.startsWith(`packages/${name}/`)) err(`${r.status()} for ${u}`); });
    let stopped = false, walked = '';
    try {
      // (a hidden package, opened only by its address: asked for once on a page with no story; if the shell refuses to start
      // it, as it refused the landing from v270 until that package went in v292, it is a note, not a failure, and the checks
      // above still hold for it. No package is hidden since v292: kept for a future one)
      if (sj.list === 'hidden') {
        await p.goto(`${url}index.html?nosw`);
        await p.waitForFunction(k => typeof HOST === 'object' && HOST.packages && HOST.packages.get(k) && !HOST.busy, name, { timeout: 60000 });
        const r = await p.evaluate(async k => { await HOST.start(k); return { cur: HOST.curKey || null, busy: !!HOST.busy }; }, name);
        if (r.cur !== name && !r.busy) {
          console.log(`note ${at}: hidden, and the shell refuses to start it (HOST.start, the story on show ${r.cur || 'none'}): not loaded, played or explored`);
          report(errs, at);
          await c.close();
          continue;
        }
      } else await p.goto(`${url}index.html?nosw#${name}&t=0`);
      // (loaded, or refused by the shell, which then never starts it: said, not waited out; or an error while it loads: the
      // check stops there, after a moment for what follows it)
      const wait = p.waitForFunction(k => {
        if (typeof HOST !== 'object') return false;
        if (HOST.curKey === k && HOST.cur && HOST.cur.peek('LOAD.done')) return 'loaded';
        const m = HOST.packages && HOST.packages.get(k), t = (document.getElementById('ldLine') || {}).textContent || '';
        return m && m.refused ? 'refused' : !HOST.busy && !HOST.cur && /needs a newer version of the app|^Could not load|'s file did not/.test(t) ? t : false;
      }, name, { timeout: 180000 }).then(h => h.jsonValue());
      wait.catch(() => {});
      const got = await Promise.race([wait, brokeP.then(() => 'error')]);
      if (got === 'error') { await settle(500); stopped = true; throw new Error(''); }
      if (got !== 'loaded') throw new Error(whyNot(root, name, got, base));
      // (loaded: an error from here on is named after the load, up to the first chapter, and no longer stops the check)
      phase = 'after it loads';
      const T = await p.evaluate(() => HOST.cur.peek('T_END'));
      // (what the story still builds or primes between frames once loaded, CALM: done first, up to 30 s; zoom primed 66
      // materials for about 5 s in software graphics)
      const calm0 = await p.evaluate(() => window.__calm(30000, 0));
      // (25 December 2026) the words against the recording's (tools/voice/words.mjs), as they stand at the story's start; and what
      // the checks below see of the pictures, the view and the jumps (look.mjs): on the first page of the two alone
      const L = vn === views[0][0] ? looker({ p, name, T, fail: m => fail(at, m), warn: m => warn(at, m), place: placeOf }) : null;
      if (L) await words(p, at);
      if (calm0.how === 'timeout') warn(at, 'the story was still building its sets, or sending them to the card, 30 s after it loaded (info.building()): walked on regardless');
      // every chapter (CH, on the narration's clock: narrT), the story playing: the first a moment by itself (does its clock
      // run?), then each walked in steps from its start to the next one's (the first from 0, the last to the end)
      const chs = await p.evaluate(() => HOST.cur.peek(`(typeof CH !== 'undefined' && Array.isArray(CH) ? CH : []).map(c => [String(c.key || ''), String(c.name || c.key || ''), typeof narrT === 'function' ? narrT(c.a) : c.a])`));
      const spans = (chs.length ? chs : [['', '', 0]]).map((ch, i, a) => ({ ch, from: i ? Math.max(0, ch[2]) : 0, to: i + 1 < a.length ? a[i + 1][2] : T }));
      if (L) await L.start();
      const STEP = Math.min(2, Math.max(0.5, T / 150)), w0 = Date.now(), held = { n: 0, stuck: null, rest: calm0.rest, left: null };
      // (at each step two frames drawn, or half a second on a page that draws none; and while a set is still being made
      // between frames, CALM, frames until it is made, at most 3 s, so a set made when first needed is drawn too: a build
      // that outlasts 3 s is said, and not waited for again. The story paused after each step's frames, and a step put on
      // no later than 0.3 s before its end, as two frames move its clock up to 0.2 s: past its end explore mode opened
      // mid-walk, and the next seek took the story back (the review of row 1); its end is played by its own phase, below. A
      // story that leaves story mode by itself meanwhile is said, and taken back by the next seek)
      const walk = (a, b) => p.evaluate(async ([a, b, d, stuck, rest]) => {
        const fr = () => Promise.race([new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))), new Promise(r => setTimeout(r, 500))]);
        const cur = HOST.cur, A = cur.peek('APP'), look = window.__look, seen = [];
        let n = 0, left = null, odd = null;
        const on = async x => {
          A.seek(Math.min(x, cur.peek('T_END') - 0.3)); A.playing = true; await fr();
          if (A.mode !== 'story' && !left) left = [x, String(A.mode)];
          A.playing = false;
        };
        for (let x = a; x < b - 0.05 && HOST.cur === cur; x += d) {
          await on(x);
          if (stuck === null) {
            const c = await window.__calm(3000, rest, () => on(x));
            if (c.w) n++;
            if (c.how === 'timeout') stuck = x;
            rest = c.rest;
          }
          // (a story that throws as it is drawn throws here too: its page error says it, and the walk goes on)
          if (look) try { seen.push(look.step(x)); } catch (e) { odd = odd || String(e && e.stack || e); }
        }
        return { n, stuck, rest, left, seen, odd };
      }, [a, b, STEP, held.stuck, held.rest]).then(r => { held.n += r.n; held.stuck = r.stuck; held.rest = r.rest; held.left = held.left || r.left; held.odd = held.odd || r.odd; if (L) L.steps(r.seen); });
      for (const [i, s] of spans.entries()) {
        phase = chs.length ? `chapter ${i + 1} of ${chs.length}, ${JSON.stringify(s.ch[1])} (${m2(s.from)} to ${m2(s.to)})` : `the story (0:00 to ${m2(T)})`;
        if (!i) {
          await p.evaluate(f => HOST.cur.peek(`APP.seek(${f}); APP.playing = true`), s.from + 0.05);
          const ran = await p.waitForFunction(f => HOST.cur.peek('APP.t') > f, s.from + 0.15, { timeout: 3000 }).then(() => true, () => false);
          if (!ran) fail(at, `the story does not play (its clock at ${await p.evaluate(() => HOST.cur.peek('APP.t'))} 3 s after ${s.from + 0.05})`);
        }
        await walk(s.from, s.to);
      }
      // its end: played into explore mode, as at the end of a story
      phase = 'the story\'s end';
      await p.evaluate(f => HOST.cur.peek(`APP.seek(${f}); APP.playing = true`), Math.max(0, T - 0.4));
      await p.waitForFunction(() => HOST.cur.peek('APP.mode') !== 'story', null, { timeout: 3000 }).catch(() => {});
      walked = `; ${chs.length ? `its ${chs.length} chapter${chs.length === 1 ? '' : 's'}` : 'the story'} played through in ${Math.round((Date.now() - w0) / 1000)} s${held.n ? ` (waiting at ${held.n} step${held.n === 1 ? '' : 's'} for a set being built)` : ''}`;
      if (held.stuck !== null) warn(at, `a set was still being built, or sent to the card, 3 s after the story reached ${m2(held.stuck)} (info.building()): the walk went on without waiting again, so a set made later may not have been drawn`);
      if (held.left) warn(at, `the story left story mode by itself at ${m2(held.left[0])} (APP.mode ${held.left[1]}), short of its end: the walk took it back to the story and went on`);
      phase = 'the story played again and jumped about';
      // (not a story that has thrown already: it is mended first, and would only say so again)
      if (held.odd && !errs.size) warn(at, `the story's picture could not be measured as it played: ${placed(held.odd, held.odd.split('\n')[0])}`);
      if (L && !errs.size) await L.story();
      // half way, paused: the page's picture and the headset's panel
      phase = 'the story half way';
      await p.evaluate(f => HOST.cur.peek(`APP.seek(${f}); APP.playing = false`), T * 0.5);
      await settle(1500);
      if (SHOTS) await p.screenshot({ path: path.join(SHOTS, `${name}-${vn}-story.png`) });
      let painted = await panel(p, at, 'the story half way', `${name}-${vn}-panel-story.png`) ? 1 : 0;
      // explore mode, and its shared state given back unchanged (apply(state()) is state())
      phase = 'explore mode';
      await p.evaluate(() => HOST.cur.peek('APP.enterExplore()'));
      await settle(2500);
      if (await p.evaluate(() => HOST.cur.peek('APP.mode')) !== 'explore') fail(at, 'explore mode does not open');
      const same = await p.evaluate(() => { const c = HOST.cur.collab, a = JSON.stringify(c.state()); c.apply(JSON.parse(a)); return a === JSON.stringify(c.state()) ? '' : a; });
      if (same) fail(at, `collab.apply(collab.state()) changes the state (${same.slice(0, 120)})`);
      if (SHOTS) await p.screenshot({ path: path.join(SHOTS, `${name}-${vn}-explore.png`) });
      // every explore scene the story declares (SCENES: [key, ...] or a key), opened as its chip opens it (openScene; X.scene
      // and renderAll where a story has none) and drawn a moment; then the first again
      const scenes = await p.evaluate(() => HOST.cur.peek("typeof SCENES !== 'undefined' && Array.isArray(SCENES) ? SCENES.map(s => (Array.isArray(s) ? s[0] : typeof s === 'string' ? s : s && (s.key || s.k || s.id))).filter(k => typeof k === 'string') : []"));
      const scene = () => p.evaluate(() => HOST.cur.peek("typeof X === 'object' && X && typeof X.scene === 'string' ? X.scene : null"));
      const open = k => p.evaluate(s => HOST.cur.peek(`typeof openScene === 'function' ? openScene(${s}) : typeof X === 'object' && X ? (X.scene = ${s}, typeof renderAll === 'function' && renderAll()) : null`), JSON.stringify(k));
      const scene0 = await scene();
      const tabs = await p.evaluate(() => HOST.cur.peek("typeof TABS !== 'undefined' && Array.isArray(TABS) ? TABS.map(t => (Array.isArray(t) ? t[0] : t && (t.key || t.id))).filter(k => typeof k === 'string') : []"));
      // (25 December 2026: the panel had been painted for the first scene only, so one that threw in the second passed) the
      // headset's panel in this scene, on every tab: the tab put on for the panel alone, then the one it had
      const panels = async k => {
        const r = await p.evaluate(ts => HOST.cur.peek(`(() => { if (typeof XR !== 'object' || !XR || !XR.main || typeof panelTick !== 'function' || typeof X !== 'object' || !X) return [0, []];
          const was = X.tab, bad = [], L = ${JSON.stringify(ts)}; XR.stories = false; if (XR.kbd) XR.kbd.open = false;
          for (const t of L.length ? L : [was]) { X.tab = t; const now = performance.now(); try { panelTick(XR.main, now, true); if (XR.foot) panelTick(XR.foot, now, true); } catch (e) { bad.push([t, String((e && e.stack) || e)]); } }
          X.tab = was; return [(L.length || 1) - bad.length, bad]; })()`), tabs).catch(e => [0, [['', e.message]]]);
        for (const [t, e] of r[1].slice(0, 3)) fail(at, `the headset's panel throws when painted (explore scene ${k}${t ? `, tab ${t}` : ''}): ${e.split('\n')[0].replace(/^page\.evaluate: /, '')}${placeOf(e)}`);
        return r[0];
      };
      let opened = 0, inScenes = 0;
      for (const k of scenes) {
        phase = `explore scene ${k}`;
        try { await open(k); } catch (e) { fail(at, `explore scene ${k} does not open: ${said(e)}`); continue; }
        held.rest = (await p.evaluate(r => window.__calm(3000, r), held.rest).catch(() => ({ rest: held.rest }))).rest;
        await settle(600);
        const now = await scene();
        if (now === k || now === null) opened++;
        else warn(at, `explore scene ${k} did not open (openScene left the scene on show at ${now}): its set may not be made`);
        if (L && !errs.size) await L.scene(k);
        if (L && k !== scene0) { const n = await panels(k); painted += n; if (n) inScenes++; }
      }
      if (L) told(await L.end(), at);
      if (scene0 && scenes.length > 1) { phase = 'explore mode'; await open(scene0).catch(() => {}); await settle(300); }
      walked += `, its ${opened} explore scene${opened === 1 ? '' : 's'} opened`;
      // the headset's panel on every explore tab (TABS; each picked as a hand picks it, pickTab, then the first again)
      const tab0 = await p.evaluate(() => HOST.cur.peek("typeof X === 'object' && X && typeof X.tab === 'string' ? X.tab : null"));
      const pick = k => p.evaluate(t => HOST.cur.peek(`typeof pickTab === 'function' ? pickTab(${JSON.stringify(t)}) : (X.tab = ${JSON.stringify(t)})`), k);
      for (const tab of tabs) {
        phase = `explore tab ${tab}`;
        try { await pick(tab); } catch (e) { fail(at, `explore's tab ${tab} does not open: ${said(e)}`); continue; }
        await settle(400);
        if (await panel(p, at, `explore's tab ${tab}`, `${name}-${vn}-panel-${tab.replace(/[^\w-]/g, '_')}.png`)) painted++;
      }
      if (tab0 && tabs.length) { phase = 'explore mode'; await pick(tab0).catch(() => {}); await settle(300); }
      // and back to the story's start
      phase = 'the story again from its start';
      await p.evaluate(() => HOST.cur.peek('APP.enterStory(0)'));
      await settle(800);
      // (T1) a story in more than one language (LANGS, its src/text.json): the switch on the page's story panel (a button a
      // language), on the headset's main panel under the story (a region lang:<language>) and in explore mode's panes (the
      // langRows chips, where the story puts them); each language put on as a press of the switch does (setLang, not kept:
      // the device's choice is left alone), the panels painted in it, the story panel's words changed, and the first again
      const langs = await p.evaluate(() => HOST.cur.peek("typeof LANGS !== 'undefined' && Array.isArray(LANGS) ? LANGS.slice() : []"));
      let langNote = '';
      if (langs.length > 1) {
        const seen = await p.evaluate(() => HOST.cur.peek(`(() => { const XRp = XR.main; XR.stories = false; panelTick(XRp, performance.now(), true);
          return { page: Array.from(document.querySelectorAll('#story [data-lang] button[data-lang]')).map(b => b.dataset.lang), xr: XRp.regions.filter(r => /^lang:/.test(r.id)).map(r => r.id.slice(5)), lang: LANG }; })()`));
        if (seen.page.join() !== langs.join()) fail(at, `the language switch on the page's story panel shows ${seen.page.join(', ') || 'nothing'}, the story's languages ${langs.join(', ')}`);
        if (seen.xr.join() !== langs.join()) fail(at, `the language switch on the headset's panel (its regions lang:<language>) shows ${seen.xr.join(', ') || 'nothing'}, the story's languages ${langs.join(', ')}`);
        const first = seen.lang;
        for (const l of langs.filter(x => x !== first)) {
          phase = `the story in ${l}`;
          const before = await p.evaluate(() => document.querySelector('#story').textContent);
          await p.evaluate(x => HOST.cur.peek(`setLang(${JSON.stringify(x)}, false)`), l);
          await settle(500);
          const now = await p.evaluate(() => ({ lang: HOST.cur.peek('LANG'), text: document.querySelector('#story').textContent, on: (document.querySelector('#story [data-lang] button[aria-pressed="true"]') || {}).dataset }));
          if (now.lang !== l || !now.on || now.on.lang !== l) fail(at, `the language ${l} put on (setLang): LANG ${now.lang}, the page's switch lit ${now.on ? now.on.lang : 'none'}`);
          if (now.text === before) fail(at, `the language ${l} put on (setLang): the story panel's words did not change`);
          if (await panel(p, at, `the story in ${l}`, `${name}-${vn}-panel-story-${l}.png`)) painted++;
          phase = `explore mode in ${l}`;
          await p.evaluate(() => HOST.cur.peek('APP.enterExplore()')); await settle(800);
          if (await panel(p, at, `explore mode in ${l}`, `${name}-${vn}-panel-explore-${l}.png`)) painted++;
          await p.evaluate(() => HOST.cur.peek('APP.enterStory(0)')); await settle(500);
        }
        phase = `the story in ${first} again`;
        await p.evaluate(x => HOST.cur.peek(`setLang(${JSON.stringify(x)}, false)`), first);
        await settle(400);
        // (plan row PL, no story-only code in the shell) the returned object's langs hook, which the headset menu's language
        // buttons read: the same languages, the one on show, and its set puts another on and back (a fresh page: what it
        // keeps goes with it)
        const hook = () => p.evaluate(() => { const L = typeof HOST.cur.langs === 'function' ? HOST.cur.langs() : null;
          return L ? { list: (L.list || []).map(x => (Array.isArray(x) ? x[0] : x)), on: L.on, set: typeof L.set === 'function', lang: HOST.cur.peek('LANG') } : null; });
        const h0 = await hook(), other = langs.find(x => x !== first);
        if (!h0 || h0.list.join() !== langs.join() || h0.on !== first || !h0.set) fail(at, `the langs hook (the headset menu's language buttons) gives ${h0 ? `${h0.list.join(', ')}, on ${h0.on}${h0.set ? '' : ', no set'}` : 'nothing'}, the story's languages ${langs.join(', ')}, on ${first}`);
        else {
          await p.evaluate(x => HOST.cur.langs().set(x), other); await settle(400);
          const h1 = await hook();
          if (!h1 || h1.lang !== other || h1.on !== other) fail(at, `the langs hook's set(${other}): LANG ${h1 && h1.lang}, the hook's on ${h1 && h1.on}`);
          await p.evaluate(x => HOST.cur.langs().set(x), first); await settle(400);
          const h2 = await hook();
          if (!h2 || h2.lang !== first || h2.on !== first) fail(at, `the langs hook's set(${first}) back: LANG ${h2 && h2.lang}, the hook's on ${h2 && h2.on}`);
        }
        langNote = `; the language switch on the page and the headset's panel, ${langs.join(', ')}, each put on and painted, the langs hook the same and its set both ways`;
      } else if (await p.evaluate(() => { try { return typeof HOST.cur.langs === 'function' && HOST.cur.langs() !== null; } catch (e) { return false; } })) fail(at, 'the langs hook gives languages for a story in one language (the headset menu would show a button for it)');
      console.log(`loaded ${name} on a ${vn} page: ${Math.round(T)} s of story, played, explored; the headset's panel painted ${painted} time${painted === 1 ? '' : 's'} (the story, ${tabs.length} tab${tabs.length === 1 ? '' : 's'}${inScenes ? `, and in ${inScenes} more scene${inScenes === 1 ? '' : 's'}` : ''})${langNote}${walked}; ${Math.round((Date.now() - began) / 1000)} s in all`);
    } catch (e) { if (!stopped) fail(at, `${phase}: ${e.message.split('\n')[0].replace(/^page\.\w+: /, '')}`); }
    report(errs, at);
    if (stopped) fail(at, 'the story did not load: the check stopped at the first error while it loaded (above)');
    await c.close();
  }
  await browser.close();
  server.close();
}
