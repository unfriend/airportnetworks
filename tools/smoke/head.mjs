// The smoke test's head: what tools/smoke.mjs (the runner) and every block file (NN-words.mjs here) share. The command
// line, read once; the registry of blocks (block, group, code: each file registers its blocks when it is imported, and
// nothing of them runs then); setup(), which the runner calls before the first block: the browser, the first page on
// the start page, the stories' keys; and step(), errors and the rest the blocks use. page, browser and the others set by
// setup() are live bindings (export let): a block reads them when it runs, after setup().
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { routeThree, threeArg } from '../lib/three.mjs';
import { chromium as kitChromium, launch, setTestPage } from '../lib/browser.mjs';
import { XR_SEAT, XR_SEATS } from '../lib/fakexr.mjs';
import { stories as storiesOf } from '../stories.mjs';

export { routeThree };
// The address of tools/smoke.mjs: what import.meta.url was in the blocks while they were pasted into it, so a block's
// paths made from it (the checkout's root as new URL('..', SMOKE_URL)) are what they were
export const SMOKE_URL = new URL('../smoke.mjs', import.meta.url).href;

export const ARGS = process.argv.slice(2), ONLY_AT = ARGS.indexOf('--only'), ONLY = ONLY_AT >= 0 ? ARGS[ONLY_AT + 1] || '' : '';
// --block <id>: exactly one block (its id as --blocks prints it), every step in it, nothing else (tools/smoke-all.mjs runs
// the whole test so, a block at a time)
export const BLOCK_AT = ARGS.indexOf('--block'), BLOCK = BLOCK_AT >= 0 ? ARGS[BLOCK_AT + 1] || '' : '';
// --three <rev> (three.js stage 1, plan row TJ): every page's /three.min.js answered with that copy and three-compat.js
// (tools/lib/three.mjs routeThree; 187, the default since the flip, routes nothing; 128 serves three-r128.min.js)
export const THREE_AT = ARGS.indexOf('--three'), SMOKE_THREE = threeArg(ARGS);
export const SMOKE_ROOT = fileURLToPath(new URL('..', SMOKE_URL));   // (this checkout: the copies' files)
export const SKIP_MISSING = ARGS.includes('--skip-missing');
export const base = ARGS.filter((a, i) => !a.startsWith('--') && (ONLY_AT < 0 || i !== ONLY_AT + 1) && (BLOCK_AT < 0 || i !== BLOCK_AT + 1) && (THREE_AT < 0 || i !== THREE_AT + 1))[0] || 'http://127.0.0.1:8123/';
// (a block of steps runs when --only names it, a step of it or nothing)
export const runs = tag => (BLOCK ? tag === BLOCK : !ONLY || tag.startsWith(ONLY) || ONLY.startsWith(tag));
// a group of top-level steps that is no runs() block (with --only their names choose them, as before); with --block, its id
export const inGroup = id => !BLOCK || id === BLOCK;

// ---------------------------------------------------------------------------------------------- the registry --
// Every block file registers what it holds, in its order: block(id, [{ timeout }], fn) a block that runs when runs(id)
// (--only or --block names it, or nothing does), group(id, [{ timeout }], fn) one that runs when inGroup(id), code(fn)
// top-level steps that always run (the stories' blocks: their steps choose themselves by runs(key)). timeout: the
// seconds tools/smoke-all.mjs gives that block's process when it needs more than its default (900 s).
const ENTRIES = [];
// (the file a block came from, read off the call's stack: the runner imports the files in the order of their names, and a
// file imported early by another's import still keeps its place)
const fileOf = () => { for (const m of String(new Error().stack).matchAll(/\/tools\/smoke\/([^/:]+\.mjs):\d+/g)) if (m[1] !== 'head.mjs') return m[1]; return ''; };
const add = (kind, id, a, b) => { const fn = typeof a === 'function' ? a : b, o = typeof a === 'function' ? {} : a || {}; ENTRIES.push({ kind, id, fn, timeout: o.timeout || 0, file: fileOf(), at: ENTRIES.length }); };
export const block = (id, a, b) => add('block', id, a, b);
export const group = (id, a, b) => add('group', id, a, b);
export const code = fn => add('code', null, fn);
// the blocks in the order they run: by file name, then as each file registered them
export const entries = () => ENTRIES.slice().sort((x, y) => (x.file < y.file ? -1 : x.file > y.file ? 1 : x.at - y.at));
// whether an entry runs with this command line
export const chosen = e => (e.kind === 'code' ? true : e.kind === 'block' ? runs(e.id) : inGroup(e.id));
// --list: every block and step name, as written: each block's id, then the step names its own function holds (its text,
// Function.prototype.toString: a step on the block's first line or on an unindented line is a top-level step, as when
// the blocks were one file, each on its own line)
export function listing() {
  const q = /\bstep\((['"`])((?:\\.|(?!\1)[^\\])*)\1/g, out = [];
  for (const e of entries()) {
    if (e.id !== null) out.push('block ' + e.id);
    String(e.fn).split('\n').forEach((line, i) => { for (const m of line.matchAll(q)) out.push((i && /^\s/.test(line) ? '  step ' : 'step ') + m[2]); });
  }
  return out;
}
// the block ids (--blocks, and the list printed when --only matches nothing): the registered blocks' ids, and each story
// on a set of cards (its steps, its load and anchored placement) by its key: tools/stories.mjs's listedKeys, which
// follows the page's own HOST.stories() (the Stories screen's, then the Experiments', the earlier ones too, each in the index's order; less
// those the page refuses). The second modularity review, row 5: until then only the stories the index's order names had a
// block, so a story on the Experiments set with no order (the starters, hello, a story moved there from new.mjs's hidden)
// had none. A hidden package (list: "hidden", as tools/packages/new.mjs writes a new story) has no block: a story gets its
// block once it is on a set of cards (check.mjs --load covers a hidden one). setup() fails a story block whose story the
// page does not list, and a story the page lists that has no block
export function blockIds() {
  const ids = [...new Set(entries().filter(e => e.id !== null).map(e => e.id))];
  let keys = [];
  try { keys = storiesOf(SMOKE_ROOT).listedKeys; } catch (e) { /* no packages: the stories left out */ }
  return [...new Set([ids[0], ...keys, ...ids.slice(1)])];   // (the stories' steps come right after the start page's)
}
// each block's timeout in seconds as its block declares it (0: none, the default), for --block-times
export const blockTimes = () => new Map(blockIds().map(id => [id, Math.max(0, ...entries().filter(e => e.id === id).map(e => e.timeout))]));

// ------------------------------------------------------------------------------------------------- the run --
export let chromium, browser, page, startSW, STORY_KEYS, EXTRA, stepsRun = 0;
export const errors = [], startReqs = [];
// (a block passed over that counts as run: its line starts 'skip ')
export const stepRan = () => { stepsRun++; };
// A step that ran but that --list does not name (its name not written as a string in step(...), so the listing, which reads
// each block's text, cannot see it, and --only cannot find it by name) is said under its line, not dropped in silence: a
// listed name's ${...} parts and escapes match anything
let LISTED = null;
const listed = name => {
  if (!LISTED) LISTED = listing().filter(l => /^ *step /.test(l)).map(l => new RegExp('^' + l.replace(/^ *step /, '').split(/(\$\{[^}]*\}|\\.)/).map((p, i) => (i % 2 ? '[^]*' : p.replace(/[.*+?^$()|[\]{}\\]/g, '\\$&'))).join('') + '$'));
  return LISTED.some(r => r.test(name));
};
export const step = async (name, fn, always) => { if (!BLOCK && ONLY && !always && !name.startsWith(ONLY)) return; stepsRun++; const n = errors.length, t0 = Date.now(); try { await fn(); } catch (e) { errors.push(name + ': ' + (e.stack || e.message)); } console.log((errors.length > n ? 'FAIL ' : 'ok   ') + name); if (process.env.SMOKE_TIMES) console.log('time  ' + ((Date.now() - t0) / 1000).toFixed(1) + ' s'); if (!listed(name)) console.log('note  this step is not in --list: write its name as a string in step(...)'); if (errors.length > n && process.env.SMOKE_SHOW) console.log(errors.slice(n).map(e => '     ' + String(e).slice(0, 1500)).join('\n')); };
export const smokeStep = step;
// The browser and the first page, on the start page; the stories' keys and the pages that are no stories
export async function setup() {
  // (the browser: tools/lib/browser.mjs, software graphics)
  chromium = await kitChromium();
  browser = await launch('soft');
  // every page here starts with the headsets' welcome off (v124, Getting around: once a session, in front of a pretend
  // headset's view, which the steps that read pixels or panels back do not expect) and the tutorial's narration hold off
  // (v173: it waits for the voice only in a real session, but every test page says so); browser.newPage makes its context
  // through browser.newContext, so this covers both. And with the studio's textures JPEG/PNG at most 2,048 px (v151: a page
  // makes KTX2 by default, which a plain GLTFLoader cannot read back), as the steps written before it expect; the KTX2
  // steps' pages ask for none ({ studioTex: null }: the default, KTX2 up to 8k)
  // Every context is one pretend headset standing at its own seat (XR_SEAT, tools/lib/fakexr.mjs): the next of XR_SEATS in turn, or the
  // origin with { xrSeat: 'origin' } for a check that truly needs it (say why where it is asked)
  const newContext = browser.newContext.bind(browser);
  let seatN = 0;
  browser.newContext = async (o = {}) => {
    const { studioTex = 'img2', xrSeat, ...rest } = o, ctx = await newContext(rest);
    await routeThree(ctx, SMOKE_THREE, SMOKE_ROOT);
    // (the test page's settings, tools/lib/browser.mjs; the room's All stories and ask left as they were here)
    await setTestPage(ctx, { collabAutoAll: null, collabAskDefault: null, studioTexKind: studioTex || null });
    // (SMOKE_SEAT=origin puts every pretend headset back at the origin: to tell a red the seat brings out from one it does not)
    await ctx.addInitScript(XR_SEAT, xrSeat === 'origin' || process.env.SMOKE_SEAT === 'origin' ? null : XR_SEATS[seatN++ % XR_SEATS.length]);
    return ctx;
  };
  page = await browser.newPage({ viewport: { width: 1280, height: 760 } });
  page.on('pageerror', e => errors.push(e.stack || e.message));
  page.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errors.push(m.text()); });
  // (v219: what the start page asks for, from its first request: a story's file or a narration is a failure below)
  const onStartReq = r => startReqs.push(r.url());
  page.on('request', onStartReq);
  await page.goto(base + 'index.html');
  // (v220: watched until the service worker is active, two minutes at most, and 4 s at least: its install takes every
  // listed story's main.js and miniatures, sw.js takeMains, in the worker; the page itself still asks for none. v219 watched
  // 4 s, and the page's own ask came after 30 s)
  const startT0 = Date.now();
  startSW = await page.evaluate(() => Promise.race([navigator.serviceWorker ? navigator.serviceWorker.ready.then(r => !!(r && r.active)) : false, new Promise(r => setTimeout(() => r(false), 120000))])).catch(() => false);
  await page.waitForTimeout(Math.max(0, 4000 - (Date.now() - startT0)));
  page.off('request', onStartReq);
  // the stories (HOST.stories() as the page has it: the Stories screen's and the Experiments set's, every package on a set
  // of cards, so a story added, removed or moved needs no change here; v171, v185; the steps that test one story by name
  // are that story's own; a story's file is HOST.meta(k)'s: stories/<k>.js or packages/<k>/main.js), and the pages that
  // are not stories (STORY_EXTRA: the studio since v217, when the design room was parked), which keep the same hook lines
  // as every story: each check of those lines covers both
  // (v188: the Experiments set's own stories too, HOST.stories; a card there is clicked after its set is opened, HOST.menu)
  // (the second modularity review, row 5: every package on a set of cards, not only those the index's order names, app:
  // true, which left out every story new.mjs makes; a card that needs a newer shell, refused, cannot be opened here)
  STORY_KEYS = await page.evaluate(() => HOST.stories().filter(s => !s.refused).map(s => s.key));
  if (STORY_KEYS.length < 2) { console.log('FAIL the page gives no list of stories (stories/list.js)'); process.exit(1); }
  // (the story blocks, blockIds(), against the page's list: a story block whose story the page does not give would run no
  // step, its steps choosing themselves by STORY_KEYS; a story the page gives with no block of its own would never run
  // under tools/smoke-all.mjs. Either is tools/stories.mjs's listedKeys out of step with HOST.stories(): a failure, said
  // in the story's own block, and in the start page's block for a story with none)
  const own = entries().filter(e => e.id !== null).map(e => e.id), storyIds = blockIds().filter(id => !own.includes(id));
  if (BLOCK && storyIds.includes(BLOCK) && !STORY_KEYS.includes(BLOCK)) errors.push(`--block ${BLOCK}: a story block whose story the page does not list (HOST.stories(), less the refused: ${STORY_KEYS.join(', ')}): its steps would run none. tools/stories.mjs's listedKeys and the page disagree`);
  const noBlock = STORY_KEYS.filter(k => !storyIds.includes(k));
  if (noBlock.length && inGroup(own[0])) errors.push(`the page lists ${noBlock.join(', ')}, with no smoke block (tools/stories.mjs's listedKeys: ${storyIds.join(', ')}): tools/smoke-all.mjs would never run their steps`);
  EXTRA = await page.evaluate(() => (self.STORY_EXTRA || []).map(s => s.key));
}
// The program the shell runs for a story (or a page in STORY_EXTRA, or 'home': home.js), as text, for the checks that read
// the lines every story keeps (the hook lines, the session line, the away lines). Since v282 a story whose index entry says
// engine is its own text with //#use lines, put together by engine.js when it opens (HOST.loadLate): its main.js alone
// lacks the shared lines, so it is put together here the same way (HOST.engine.assemble, with the parts engine.js keeps
// apart that it names, the globe's land) before a check reads it; any other file (the studio's stories/studio.js, built
// whole) as it is fetched. progIn(p) gives page p window.__prog(key) (each key's text once a page load) and
// window.__prog(null, text): a made-up story's text put together, a check's proof that it can fail. Call it before a
// p.evaluate that uses it (a page that went elsewhere since needs it again). A program that cannot be had (engine.js or
// the land refused, missing or old, a file that is not there) throws, naming the key and saying it is that, not a hook line
// missing: the check that asked fails with that text, never as a story that lost its lines
export const progIn = p => p.evaluate(() => {
  if (window.__prog) return;
  const got = {};
  const no = (k, why) => new Error('progIn: no program for ' + k + ' (' + why + '; not a missing hook line)');
  const text = async (k, url) => { const r = await fetch(url); if (!r.ok) throw no(k, url + ' gave ' + r.status); return r.text(); };
  const whole = async (k, t) => {
    const E = await HOST.mods.load('engine', true);
    if (!E || typeof E.assemble !== 'function') throw no(k, HOST.mods.failed('engine') ? 'engine.js did not load' : E ? 'engine.js has no assemble' : 'engine.js was refused as another release\'s, or made no HOST.engine');
    const away = HOST.mods.away(t), came = await Promise.all(away.map(m => HOST.mods.load(m, true)));
    if (away.some((m, i) => !came[i])) throw no(k, 'the parts engine.js keeps apart did not come: ' + away.filter((m, i) => !came[i]).join(', '));
    HOST.mods.join();
    try { return E.assemble(t, E.parts, E.kit); } catch (e) { throw no(k, 'engine.js could not put it together: ' + e.message); }
  };
  const one = async k => {
    if (k === 'home') return text(k, 'home.js');
    const m = HOST.meta(k), pk = m && m.pkg && HOST.packages.get(k);
    const t = await text(k, m && m.pkg ? m.base + 'main.js' : 'stories/' + k + '.js');
    return pk && pk.engine ? whole(k, t) : t;
  };
  window.__prog = (k, made) => (k === null ? whole('a made-up story', made) : got[k] || (got[k] = one(k)));
});
