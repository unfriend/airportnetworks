#!/usr/bin/env node
// The contract test (three.js stage 1, plan row TJ; docs/spec/README.md): the names the stories, the shared engine, the
// studio and the tools rely on, checked on the page as served. It passed on the r128 shell first (networks-v363), which
// proves it describes the app as it is; a three.js step or a shell release that breaks a name says so in one line.
//
//   node tools/spec/contract.mjs                 every check, this checkout served on a free port
//   node tools/spec/contract.mjs --list          the checks' names, runs nothing
//   node tools/spec/contract.mjs --only a,b      those checks
//   node tools/spec/contract.mjs --write         rewrite tools/spec/host.json and page.json after a deliberate change,
//                                                saying what changed (read the lines before committing them)
//   node tools/spec/contract.mjs --url <app>     the page from a served app (the static checks still read this checkout)
//   node tools/spec/contract.mjs --three <file>  that three.js file in place of three.min.js, through a route of this
//                                                test's own browser only (stage 1's second copy); never with --write
//
// What it reads from the sources is tools/spec/scan.mjs (pure functions, tested by tools/spec/test-contract.mjs).
// Node built-ins and the Playwright the other tests use (PLAYWRIGHT_MODULE, CHROMIUM_PATH as in tools/smoke.mjs).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { serve, portArg } from '../lib/serve.mjs';
import * as S from './scan.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '..', '..');
const HOST_JSON = path.join(HERE, 'host.json'), PAGE_JSON = path.join(HERE, 'page.json');
const args = process.argv.slice(2);
const opt = f => { const i = args.indexOf(f); return i >= 0 ? (args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : '') : null; };
const WRITE = args.includes('--write'), LIST = args.includes('--list');
const ONLY = opt('--only') ? opt('--only').split(',').map(s => s.trim()).filter(Boolean) : null;
const URL_ARG = opt('--url'), THREE_FILE = opt('--three');

// the stories the page checks open: a globe story, the cell story, the template's example and the studio
const STORIES = ['airports', 'ppicell', 'hello', 'studio'];
// the page's own globals the tools and the bench read (HOST and THREE are plain script globals: page.evaluate reaches them)
const GLOBALS = ['HOST', 'THREE', 'STORY_EXTRA', '__collabLog'];
// the factory's return every story keeps (AGENTS.md, Layout)
const FACTORY = ['inputs', 'caption', 'recenter', 'panels', 'xrPose', 'collab', 'peek', 'dispose'];

const CHECKS = [
  ['scan', false, 'the HOST names the stories, the engine, the studio and the tools use, the names the shell reads of a story and the roots peek reads, against host.json'],
  ['host', true, 'each HOST member and HOST.a.b form those use exists on the page with the type it had (a module\'s member: still set by its file)'],
  ['factory', true, 'the factory\'s return and its collab object for ' + STORIES.join(', ') + ', and what the shell reads of them'],
  ['peek', true, 'the story globals peek reads (XR, APP, GL, LOAD, X, CH ...) are there in each of the four stories with their type'],
  ['globals', true, 'the page globals: ' + GLOBALS.join(', ')],
  ['ids', true, 'the shell\'s element ids the stories and tools look up: in the page at start (markup) or still made by their script'],
  ['storage', false, 'the storage keys the tools set or read are still named by the shell'],
  ['switches', true, 'the address switches the tools use are still read by the shell; #hello opens the example story'],
  ['format', true, 'FORMAT (shared.js), the stamp in index.html, version.json and sw.js VERSION agree; the page\'s HOST.shell says the same; no story needs a newer shell'],
  ['storyjson', true, 'the story.json fields the shell reads, every package\'s fields known, every package taken by the page (none refused)'],
  ['three', true, 'the three.js the page runs (r128 today; with --three the file given)'],
];
if (LIST) { for (const [id, page, what] of CHECKS) console.log(id.padEnd(10) + (page ? 'page    ' : 'static  ') + what); process.exit(0); }
if (ONLY) for (const o of ONLY) if (!CHECKS.some(c => c[0] === o)) { console.error('no such check: ' + o + ' (--list names them)'); process.exit(2); }
if (WRITE && THREE_FILE) { console.error('--write takes its expectations from the default three.min.js: run it without --three'); process.exit(2); }
if (THREE_FILE !== null && !(THREE_FILE && fs.existsSync(THREE_FILE))) { console.error('--three needs a three.js file: ' + (THREE_FILE || '(none given)')); process.exit(2); }
const on = id => !ONLY || ONLY.includes(id);
const needPage = WRITE || CHECKS.some(c => c[1] && on(c[0]));

const T0 = Date.now();
const fails = [], results = [];
const fail = (check, line) => fails.push([check, line]);
const readJSON = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { return null; } };
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const H = WRITE ? {} : readJSON(HOST_JSON), P = WRITE ? {} : readJSON(PAGE_JSON);
if (!WRITE && (!H || !P)) { console.error('tools/spec/host.json or page.json is missing or unreadable: run with --write once'); process.exit(2); }

// ---- the sources (static)
const scan = S.scanAll(ROOT), pageScan = S.scanPage(ROOT);
const shellNames = S.shellFiles(ROOT);
const shellText = Object.fromEntries(shellNames.map(f => [f, read(f)]));
// the shell file that sets HOST.<name> (a module's member: bench.js sets HOST.bench), or ''
// (index.html's HOST methods set some as this.<name>: HOST.swaps after the first swap)
const setBy = name => shellNames.find(f => !/^stories\//.test(f) && new RegExp('(?<![\\w$.])' + (f === 'index.html' ? '(?:HOST|this)' : 'HOST') + '\\.' + name.replace(/\$/g, '\\$') + '\\s*=(?!=)').test(shellText[f])) || '';

// two lists the same, or a line per name that came or went
const sameList = (check, what, want, got, hint) => {
  const w = new Set(want || []), g = new Set(got || []);
  for (const n of g) if (!w.has(n)) fail(check, `${what}: ${n} is new (${hint})`);
  for (const n of w) if (!g.has(n)) fail(check, `${what}: ${n} is no longer there (${hint})`);
};
const HINT = 'if meant, run --write and commit host.json';

if (on('scan') && !WRITE) {
  sameList('scan', 'HOST member the stories use', H.members, Object.keys(scan.members), HINT);
  sameList('scan', 'HOST.a.b form the stories use', H.forms, Object.keys(scan.forms), HINT);
  sameList('scan', 'HOST member the tools use', H.toolMembers, Object.keys(scan.toolMembers), HINT);
  sameList('scan', 'HOST.cur.<name> the shell reads', H.curReads, scan.curReads, HINT);
  sameList('scan', 'HOST.cur.collab.<name> the shell reads', H.collabReads, scan.collabReads, HINT);
  sameList('scan', 'a root peek reads', H.peekRoots, Object.keys(scan.peekRoots), HINT);
  results.push(['scan', `${Object.keys(scan.members).length} members and ${Object.keys(scan.forms).length} forms in ${scan.files} story-side sources, ` +
    `${Object.keys(scan.toolMembers).length} members in ${scan.toolFiles} tools, ${scan.curReads.length} story names the shell reads, ${Object.keys(scan.peekRoots).length} peek roots`]);
}

if (on('storage') && !WRITE) {
  const want = P.storage || [];
  for (const k of want) if (!Object.values(shellText).some(t => S.quoted(t, k))) fail('storage', `the shell no longer names the storage key ${k}, which the tools set or read`);
  sameList('storage', 'storage key the tools use that the shell names', want, Object.keys(pageScan.storage), 'if meant, run --write and commit page.json');
  results.push(['storage', `${want.length} keys`]);
}

// ---- the page
const kindJS = `(o, n) => { if (o == null) return 'noparent'; if (!(n in Object(o))) return 'absent'; const v = o[n]; return v === null ? 'null' : Array.isArray(v) ? 'array' : typeof v; }`;
let page = null, browser = null, srv = null, obs = null, threeHits = 0;
if (needPage) {
  const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
  let base = URL_ARG;
  if (!base) { srv = await serve(ROOT, { port: portArg(args) || 0 }); base = srv.url; }
  if (!base.endsWith('/')) base += '/';
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined,
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 760 }, serviceWorkers: 'block' });
  // the defaults every test page sets (AGENTS.md, Testing)
  await ctx.addInitScript(() => { try {
    for (const k of ['collabAutoAll', 'collabAutoWelcome', 'tutorialHold', 'runAuto']) localStorage.setItem(k, 'off');
    localStorage.setItem('collabAskDefault', 'walk'); localStorage.setItem('collabMenus', 'full');
  } catch (e) { /* storage blocked */ } });
  if (THREE_FILE) { const body = fs.readFileSync(THREE_FILE); await ctx.route(/\/three\.min\.js(\?.*)?$/, r => { threeHits++; return r.fulfill({ status: 200, contentType: 'text/javascript', body }); }); }
  const errors = [];
  const open = async hash => {
    const p = await ctx.newPage();
    p.on('pageerror', e => errors.push(e.message));
    p.on('console', m => { if (m.type() === 'error' && !/status of 404/.test(m.text())) errors.push(m.text()); });
    await p.goto(base + 'index.html' + (hash || ''));
    await p.waitForFunction(() => typeof HOST !== 'undefined' && HOST.packages && HOST.packages.get && !!HOST.packages.get('airports'), null, { timeout: 60000 });
    return p;
  };
  page = await open('');
  // what the page shows: the HOST members and forms in each state (the start page, then each story), the factories,
  // peek's roots, the globals
  const members = [...new Set([...Object.keys(scan.members), ...Object.keys(scan.toolMembers), ...(H.members || []), ...(H.toolMembers || [])])].sort();
  const forms = [...new Set([...Object.keys(scan.forms), ...(H.forms || [])])].sort();
  const roots = [...new Set([...Object.keys(scan.peekRoots), ...(H.peekRoots || [])])].sort().filter(r => /^[A-Za-z_$][\w$]*$/.test(r));
  const snap = () => page.evaluate(([k, members, forms]) => {
    const K = (0, eval)(k), m = {}, f = {};
    for (const n of members) m[n] = K(HOST, n);
    for (const ab of forms) { const [a, b] = ab.split('.'); const pa = K(HOST, a); f[ab] = pa === 'object' || pa === 'function' || pa === 'array' ? K(HOST[a], b) : 'noparent'; }
    return { m, f };
  }, [kindJS, members, forms]);
  obs = { states: { start: await snap() }, factory: {}, peek: {}, load: {}, globals: {}, errors };
  // (typeof by name: HOST is a script-scope const, no property of the window)
  obs.globals = await page.evaluate(g => Object.fromEntries(g.map(n => { let t; try { t = (0, eval)(`(v => v === null ? 'null' : Array.isArray(v) ? 'array' : typeof v)(typeof ${n} === 'undefined' ? undefined : ${n})`); } catch (e) { t = 'unreachable'; } return [n, t]; })), GLOBALS);
  obs.three = await page.evaluate(() => (typeof THREE !== 'undefined' && THREE.REVISION) || '');
  obs.shell = await page.evaluate(() => HOST.shell && { n: HOST.shell.n, id: HOST.shell.id, format: HOST.shell.format });
  obs.ids = await page.evaluate(ids => Object.fromEntries(ids.map(id => [id, !!document.getElementById(id)])), Object.keys(pageScan.ids).concat(Object.keys((P && P.ids) || {})));
  obs.entries = await page.evaluate(() => { const all = (HOST.stories ? HOST.stories() : HOST.list) || [];
    return { list: all.filter(m => m && m.pkg).map(m => ({ key: m.key, refused: !!m.refused, fields: Object.keys(m).sort() })) }; });
  for (const key of STORIES) {
    const t = Date.now();
    await page.evaluate(k => HOST.start(k), key);
    let ok = true;
    try { await page.waitForFunction(k => HOST.curKey === k && HOST.cur && (k === 'studio' || HOST.cur.peek('typeof LOAD !== "undefined" && LOAD.done')), key, { timeout: 120000 }); }
    catch (e) { ok = false; }
    obs.load[key] = { ok, ms: Date.now() - t };
    if (!ok) continue;
    obs.states[key] = await snap();
    obs.factory[key] = await page.evaluate(([k]) => { const K = (0, eval)(k), c = HOST.cur, r = {}, cc = {};
      for (const n of Object.keys(c).sort()) r[n] = K(c, n);
      if (c.collab) for (const n of Object.keys(c.collab).sort()) cc[n] = K(c.collab, n);
      return { return: r, collab: cc }; }, [kindJS]);
    const expr = '(() => { const o = {}; ' + roots.map(r => `try { o[${JSON.stringify(r)}] = typeof ${r}; } catch (e) { o[${JSON.stringify(r)}] = 'unreachable'; }`).join(' ') + ' return o; })()';
    obs.peek[key] = await page.evaluate(e => { try { return HOST.cur.peek(e); } catch (err) { return { '(peek threw)': String(err && err.message || err) }; } }, expr);
  }
  // an address switch at work: #hello opens the example story
  if (on('switches') || WRITE) {
    const p2 = await open('#hello');
    try { await p2.waitForFunction(() => HOST.curKey === 'hello', null, { timeout: 60000 }); obs.addressOpens = 'hello'; } catch (e) { obs.addressOpens = String(await p2.evaluate(() => HOST.curKey)); }
    await p2.close();
  }
}

// the types a name had over the states, as one string ('null|object': null on the start page, an object in a story)
const typesOf = (pick) => { const seen = []; for (const s of Object.values(obs.states)) { const v = pick(s); if (!seen.includes(v)) seen.push(v); } return seen.sort().join('|'); };

if (on('host') && obs && !WRITE) {
  const names = [...new Set([...(H.members || []), ...(H.toolMembers || [])])];
  let n = 0;
  for (const name of names) {
    const want = H.types[name], got = typesOf(s => s.m[name]);
    if (want === undefined) { fail('host', `HOST.${name}: no expected type in host.json (run --write)`); continue; }
    n++;
    if (H.lazy[name]) {   // (a module's member: whether the module loaded yet is no matter)
      if (setBy(name) !== H.lazy[name]) fail('host', `HOST.${name} is no longer set by ${H.lazy[name]} (the module that gives it)${setBy(name) ? ', now by ' + setBy(name) : ''}`); continue; }
    if (H.optional.includes(name)) { if (got !== 'absent') fail('host', `HOST.${name} was never set and now is (${got}): a guarded read came alive, check the stories that read it`); continue; }
    if (got !== want) fail('host', `HOST.${name} is ${got} on the page, was ${want}`);
  }
  let nf = 0;
  for (const ab of H.forms || []) {
    const want = H.formTypes[ab]; if (want === undefined || want === 'lazy') continue;
    const got = typesOf(s => s.f[ab]).split('|').filter(t => t !== 'noparent').join('|') || 'noparent';
    nf++;
    if (got !== want) fail('host', `HOST.${ab} is ${got} on the page, was ${want}`);
  }
  results.push(['host', `${n} members (${Object.keys(H.lazy).length} set by a module, ${H.optional.length} never set: ${H.optional.join(', ') || 'none'}), ${nf} forms`]);
}

if (on('factory') && obs && !WRITE) {
  for (const key of STORIES) {
    if (!obs.load[key] || !obs.load[key].ok) { fail('factory', `${key} did not open within 120 s`); continue; }
    const got = obs.factory[key], want = H.factory[key];
    for (const n of FACTORY) if (!got.return[n] || got.return[n] === 'absent') fail('factory', `${key}'s factory no longer returns ${n}`);
    if (!want) { fail('factory', `${key}: no expected shape in host.json (run --write)`); continue; }
    for (const [part, g, w] of [['return', got.return, want.return], ['collab', got.collab, want.collab]])
      for (const n of new Set([...Object.keys(g), ...Object.keys(w)]))
        if (g[n] !== w[n]) fail('factory', `${key}'s ${part === 'return' ? 'factory return' : 'collab'}.${n} is ${g[n] || 'gone'}, was ${w[n] || 'not there'}`);
  }
  // what the shell reads of a story: returned by one of the four, or known to be optional
  const returned = new Set(Object.values(obs.factory).flatMap(f => Object.keys(f.return)));
  for (const n of H.curReads) if (!returned.has(n) && !(H.curOptional || []).includes(n)) fail('factory', `the shell reads HOST.cur.${n}, which none of ${STORIES.join(', ')} returns`);
  const cret = new Set(Object.values(obs.factory).flatMap(f => Object.keys(f.collab)));
  for (const n of H.collabReads) if (!cret.has(n)) fail('factory', `the shell reads HOST.cur.collab.${n}, which none of the four stories' collab has`);
  results.push(['factory', STORIES.map(k => `${k} ${obs.load[k] ? obs.load[k].ms + ' ms' : '-'}`).join(', ') + `; the shell reads ${H.curReads.length} names of a story`]);
}

if (on('peek') && obs && !WRITE) {
  let n = 0;
  for (const key of STORIES) {
    const got = obs.peek[key], want = H.peek[key] || {};
    if (!got) continue;   // (factory says it did not open)
    if (got['(peek threw)']) { fail('peek', `${key}: peek threw: ${got['(peek threw)']}`); continue; }
    for (const [r, t] of Object.entries(want)) { n++; if (got[r] !== t) fail('peek', `${key}: ${r} is ${got[r] === 'undefined' ? 'gone' : got[r]} inside the story, was ${t} (peek reads it)`); }
  }
  results.push(['peek', `${n} story globals over ${STORIES.length} stories`]);
}

if (on('globals') && obs && !WRITE) {
  for (const [g, t] of Object.entries(P.globals)) if (obs.globals[g] !== t) fail('globals', `the page global ${g} is ${obs.globals[g]}, was ${t}`);
  results.push(['globals', Object.keys(P.globals).join(', ')]);
}

if (on('ids') && obs && !WRITE) {
  let n = 0;
  for (const [id, made] of Object.entries(P.ids)) {
    n++;
    if (made === 'html') { if (!obs.ids[id]) fail('ids', `#${id} is not in the page at start (index.html's markup had it)`); }
    else if (!shellText[made] || !(S.scriptIds(shellText[made]).has(id) || S.markupIds(shellText[made]).has(id))) fail('ids', `#${id} is no longer made by ${made}`);
  }
  sameList('ids', 'shell id the stories or tools look up', Object.keys(P.ids), Object.keys(pageScan.ids), 'if meant, run --write and commit page.json');
  results.push(['ids', `${n} ids (${Object.values(P.ids).filter(m => m === 'html').length} in the markup)`]);
}

if (on('switches') && obs && !WRITE) {
  const reads = new Set(); for (const t of Object.values(shellText)) S.switchReads(t).forEach(x => reads.add(x));
  for (const s of P.switches) if (!reads.has(s)) fail('switches', `the shell no longer reads the address switch ${s} (hp.get or hp.has), which the tools put in an address`);
  sameList('switches', 'address switch the tools use that the shell reads', P.switches, pageScan.switches, 'if meant, run --write and commit page.json');
  if (obs.addressOpens !== 'hello') fail('switches', `index.html#hello did not open the example story (HOST.curKey ${obs.addressOpens})`);
  results.push(['switches', `${P.switches.length} switches, #hello opens hello`]);
}

if (on('format') && !WRITE) {
  const F = S.formatOf(read('shared.js')), V = S.versionOf(read('sw.js')), st = S.stampOf(read('index.html')), vj = readJSON(path.join(ROOT, 'version.json')) || {};
  if (F !== P.format) fail('format', `FORMAT in shared.js is ${F}, the contract says ${P.format}: a new format locks every older device out of a room (bump on purpose, then --write)`);
  if (!st) fail('format', 'index.html has no shell stamp (shell: { n, id, format }) that release.mjs and the tools read');
  else {
    if (st.format !== F) fail('format', `index.html's stamp says format ${st.format}, shared.js ${F}: run node tools/release.mjs`);
    if (vj.format !== F) fail('format', `version.json says format ${vj.format}, shared.js ${F}`);
    if (V !== 'networks-v' + st.n) fail('format', `sw.js VERSION ${V} and the stamp's shell ${st.n} differ: run node tools/release.mjs`);
    if (vj.version !== V) fail('format', `version.json says ${vj.version}, sw.js ${V}`);
    if (!vj.shell || vj.shell.n !== st.n || vj.shell.id !== st.id) fail('format', `version.json's shell ${JSON.stringify(vj.shell)} is not the stamp's { n: ${st.n}, id: '${st.id}' }`);
    if (st.n < P.shellFloor) fail('format', `the shell's number ${st.n} is below ${P.shellFloor}: stories that need a newer shell would be refused`);
    let top = 0, who = '';
    for (const k of fs.readdirSync(path.join(ROOT, 'packages'))) { const j = readJSON(path.join(ROOT, 'packages', k, 'story.json')); if (j && Number.isInteger(j.needs) && j.needs > top) { top = j.needs; who = k; } }
    if (top > st.n) fail('format', `${who} needs shell ${top}, the stamp is ${st.n}: it would be refused`);
    if (obs && obs.shell) { if (obs.shell.n !== st.n || obs.shell.id !== st.id || obs.shell.format !== st.format) fail('format', `the page's HOST.shell ${JSON.stringify(obs.shell)} is not the checkout's stamp (another version served?)`); }
    results.push(['format', `${F}, ${V}, shell ${st.n} ${st.id}, the highest needs ${top} (${who})`]);
  }
}

if (on('storyjson') && obs && !WRITE) {
  sameList('storyjson', 'story.json field the shell reads (entry() in index.html)', P.entryFields, pageScan.entryFields, 'if meant, run --write and commit page.json');
  const known = new Set([...(P.entryFields || []), ...Object.keys(P.storyFieldsElsewhere || {})]);
  for (const f of pageScan.storyFields) if (!known.has(f)) fail('storyjson', `a story.json has the field ${f}, which neither the shell's entry() nor the tools named in page.json read`);
  const idx = readJSON(path.join(ROOT, 'packages', 'index.json')) || { packages: [] };
  const keys = (idx.packages || []).map(p => p.key), seen = new Map(obs.entries.list.map(e => [e.key, e]));
  for (const k of keys) { const e = seen.get(k); if (!e) fail('storyjson', `the page took no entry for the package ${k}`); else if (e.refused) fail('storyjson', `the page refuses the package ${k} (an api, needs or engine it cannot take)`); }
  results.push(['storyjson', `${(P.entryFields || []).length} fields read, ${keys.length} packages taken, none refused`]);
}

if (on('three') && obs && !WRITE) {
  if (THREE_FILE) {
    // (a minified build keeps its revision in a variable: the route's own count says whether the file was served)
    if (!threeHits) fail('three', `the page never asked for three.min.js, so ${THREE_FILE} was not used`);
    if (!obs.three) fail('three', 'the page has no THREE.REVISION with the file given');
    results.push(['three', `r${obs.three} from ${THREE_FILE} (served ${threeHits} time${threeHits === 1 ? '' : 's'}; the default is r${P.three})`]);
  } else {
    if (obs.three !== P.three) fail('three', `the page runs three.js r${obs.three}, the contract says r${P.three}`);
    results.push(['three', 'r' + obs.three]);
  }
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
  for (const ab of Object.keys(scan.forms)) {
    const t = typesOf(s => s.f[ab]).split('|').filter(x => x !== 'noparent').join('|');
    formTypes[ab] = t || 'lazy';
  }
  const factory = {}, peek = {};
  for (const key of STORIES) {
    if (!obs.factory[key]) { console.error(`${key} did not open: nothing written`); process.exitCode = 1; }
    factory[key] = obs.factory[key];
    peek[key] = Object.fromEntries(Object.entries(obs.peek[key] || {}).filter(([, t]) => t !== 'undefined' && t !== 'unreachable').sort());
  }
  const returned = new Set(Object.values(factory).flatMap(f => f ? Object.keys(f.return) : []));
  const H2 = {
    about: 'Written by node tools/spec/contract.mjs --write (docs/spec/README.md). The names the stories, the engine, the studio and the tools use, and what the page showed for them on the shell of ' + (S.versionOf(read('sw.js')) || '?') + '. Types: over the start page and the four stories, joined by |; lazy: set by a module when it loads; optional: read behind a guard, never set.',
    members: Object.keys(scan.members), forms: Object.keys(scan.forms), toolMembers: Object.keys(scan.toolMembers),
    curReads: scan.curReads, curOptional: scan.curReads.filter(n => !returned.has(n)), collabReads: scan.collabReads, peekRoots: Object.keys(scan.peekRoots),
    types, lazy, optional, formTypes, factory, peek,
  };
  const P2 = {
    about: 'Written by node tools/spec/contract.mjs --write (docs/spec/README.md). The page side of the contract: ids (where each is made: html = index.html\'s markup), the storage keys and address switches the tools use that the shell names, the globals, FORMAT, the shell number every story needs at least, the three.js revision, and the story.json fields.',
    // (an id="x" in index.html that is not in the page at start is made by its script: written in a template)
    ids: Object.fromEntries(Object.entries(pageScan.ids).map(([k, v]) => [k, v.made === 'html' && !obs.ids[k] ? 'index.html' : v.made])),
    storage: Object.keys(pageScan.storage), switches: pageScan.switches,
    globals: obs.globals, format: S.formatOf(read('shared.js')), shellFloor: 360, three: obs.three,
    entryFields: pageScan.entryFields, storyFieldsElsewhere: { order: 'tools/packages/scan.mjs (the Stories screen\'s order, written into packages/index.json)' },
  };
  if (obs.errors.length) console.log('note: the page logged ' + obs.errors.length + ' error(s): ' + obs.errors.slice(0, 3).join(' | ').slice(0, 300));
  // what changed, one line a name
  const diff = (label, a, b) => {
    if (Array.isArray(a) || Array.isArray(b)) { const x = new Set(a || []), y = new Set(b || []); for (const n of y) if (!x.has(n)) console.log(`  + ${label}: ${n}`); for (const n of x) if (!y.has(n)) console.log(`  - ${label}: ${n}`); return; }
    if (a && b && typeof a === 'object' && typeof b === 'object') { for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) diff(label + '.' + k, a[k], b[k]); return; }
    if (JSON.stringify(a) !== JSON.stringify(b)) console.log(`  ~ ${label}: ${JSON.stringify(a) === undefined ? '(none)' : JSON.stringify(a)} -> ${JSON.stringify(b) === undefined ? '(none)' : JSON.stringify(b)}`);
  };
  console.log('host.json:'); for (const k of Object.keys(H2)) if (k !== 'about') diff(k, oldH[k], H2[k]);
  console.log('page.json:'); for (const k of Object.keys(P2)) if (k !== 'about') diff(k, oldP[k], P2[k]);
  if (!process.exitCode) {
    fs.writeFileSync(HOST_JSON, JSON.stringify(H2, null, 1) + '\n');
    fs.writeFileSync(PAGE_JSON, JSON.stringify(P2, null, 1) + '\n');
    console.log(`written tools/spec/host.json and page.json (${((Date.now() - T0) / 1000).toFixed(1)} s)`);
  }
}

if (browser) await browser.close();
if (srv) await srv.close();

if (!WRITE) {
  for (const [id] of CHECKS) if (on(id)) {
    const f = fails.filter(x => x[0] === id), r = results.find(x => x[0] === id);
    console.log((f.length ? 'FAIL ' : 'ok   ') + id.padEnd(10) + (r ? r[1] : ''));
    for (const [, line] of f) console.log('     - ' + line);
  }
  for (const [, line] of fails.filter(x => x[0] === 'page')) console.log('FAIL page      - ' + line);
  console.log(`${fails.length ? fails.length + ' broken' : 'all kept'} (${((Date.now() - T0) / 1000).toFixed(1)} s${THREE_FILE ? ', three.js from ' + THREE_FILE : ''}${URL_ARG ? ', page ' + URL_ARG : ''})`);
  process.exitCode = fails.length ? 1 : 0;
}
