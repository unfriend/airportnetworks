// Does a change alter the page's search box? (slice P1-8, step 15: the proof that endo, lbi and nmd's search on the page
// behaved the same once they took searchBox and attachSuggest; until the fix round a scratch test, now kept here.) In two
// copies of the app, each story opens in explore mode on its search tab (a headless Chromium, the page only, no service
// worker), and the same steps are taken in both: the box focused, a query typed, the arrows, Enter on a marked suggestion
// and with none marked, a suggestion clicked (mousedown), cleared, Escape, a query with no match and Enter, a blur; lbi
// and airports also a route typed and entered, its From and To fields picked by Enter and by a click, Find route. After each step the
// box's HTML (its list emptied), #q's value, aria-expanded, whether the list is open and its HTML, the story's info pane,
// the address, the focus and lbi's route fields are recorded; every step's record must be the same in both copies, and
// the page errors too. Like panelsame, it compares two copies: the state before (a worktree of the commit before) and
// after (this checkout, or a copy with the release stamped where the stories' needs is newer than the shell's VERSION).
// usage: node tools/engine/pagesearch.mjs <before dir> <after dir> [--keys endo,nmd,lbi,airports]
// (Playwright with Chromium, as the smoke test; PLAYWRIGHT_MODULE names another copy of it.) Exits 1 when a step differs.
import { serve } from '../lib/serve.mjs';
const ARGS = process.argv.slice(2), opt = n => { const i = ARGS.indexOf(n); return i >= 0 ? ARGS[i + 1] : undefined; };
const [A, B] = ARGS.filter((a, i) => !a.startsWith('--') && ARGS[i - 1] !== '--keys');
if (!A || !B) { console.log('usage: node tools/engine/pagesearch.mjs <before dir> <after dir> [--keys endo,nmd,lbi,airports]'); process.exit(2); }
// each story's search tab, its info pane, and its queries: a prefix, a name, a word of a group, a whole name, none, a prefix
const TAB = { endo: 'genes', nmd: 'genes', lbi: 'protein', airports: 'airport' };
const INFO = { endo: '#ginfo', nmd: '#ginfo', lbi: '#pinfo', airports: '#pane-airport' };
const Q = { endo: ['sn', 'snap2', 'synaps', 'COLQ', 'zzqx', 'ag'], nmd: ['my', 'myh7', 'sarcomere', 'TTN', 'zzqx', 'de'], lbi: ['tp', 'brc', 'kinase', 'EGFR', 'zzqx', 'ps'],
  airports: ['am', 'lon', 'tokyo', 'SYD', 'zzqx', 'ne'] };
// (the stories with routes: a route typed in the box and entered, its From and To fields picked by Enter and by a click,
// Find route; step 18 added airports, whose box is above its tabs and whose route opens the Paths tab)
const ROUTE = { lbi: ['TP53 to BRCA1', 'egf', 'cas'], airports: ['AMS to SYD', 'ush', 'tik'] };
const KEYS = (opt('--keys') || 'endo,nmd,lbi,airports').split(',').filter(Boolean);
for (const k of KEYS) if (!TAB[k]) { console.log(`pagesearch: no steps for ${k} (it knows ${Object.keys(TAB).join(' ')})`); process.exit(2); }
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
// (read in the page) what a step left: the box, its list, the info pane, the address, the focus, lbi's route fields
const SNAP = inf => {
  const q = document.querySelector('#q'), s = document.querySelector('#qs'), g = sel => document.querySelector(sel);
  const box = q.parentElement.cloneNode(true);
  box.querySelector('ul').innerHTML = '';
  return { box: box.outerHTML, v: q.value, exp: q.getAttribute('aria-expanded'), on: s.classList.contains('on'), list: s.innerHTML,
    info: (g(inf) || {}).innerHTML || '', hash: location.hash, focus: document.activeElement && document.activeElement.id,
    pr: (g('#presult') || {}).innerHTML || '', pf: (g('#pf') || {}).value, pt: (g('#pt') || {}).value,
    pfs: (g('#pfs') || {}).innerHTML || '', pfOn: g('#pfs') ? g('#pfs').classList.contains('on') : null };
};
async function run(dir, key) {
  const srv = await serve(dir, { port: 0 });
  const ctx = await browser.newContext({ viewport: { width: 1200, height: 800 }, serviceWorkers: 'block' });
  const p = await ctx.newPage(), errs = [], log = [];
  p.on('pageerror', e => errs.push(String(e.message).split('\n')[0]));
  await p.goto(`${srv.url}index.html?nosw#${key}&explore&tab=${TAB[key]}`);
  await p.waitForFunction(k => typeof HOST === 'object' && HOST.curKey === k && HOST.cur && HOST.cur.peek('LOAD.done'), key, { timeout: 240000 });
  await p.waitForSelector('#q', { timeout: 60000 });
  await p.waitForTimeout(800);
  const snap = async what => log.push([what, await p.evaluate(SNAP, INFO[key])]);
  const [q1, q2, q3, q4, qz, q5] = Q[key];
  const fresh = async t => { await p.fill('#q', ''); await p.click('#q'); if (t) await p.keyboard.type(t, { delay: 20 }); };
  await snap('start');
  await p.click('#q'); await snap('focus');
  await p.keyboard.type(q1, { delay: 20 }); await snap('typed ' + q1);
  await p.keyboard.press('ArrowDown'); await p.keyboard.press('ArrowDown'); await snap('down2');
  await p.keyboard.press('ArrowUp'); await snap('up');
  await p.keyboard.press('Enter'); await p.waitForTimeout(300); await snap('enter marked');
  await fresh(q2); await snap('typed ' + q2);
  await p.keyboard.press('Enter'); await p.waitForTimeout(300); await snap('enter none marked');
  await fresh(q3); await snap('typed ' + q3);
  const li = await p.$$('#qs li');
  if (li.length > 1) { await li[1].dispatchEvent('mousedown'); await p.waitForTimeout(300); }
  await snap('mousedown 2nd');
  await fresh(''); await snap('cleared');
  await p.keyboard.type(q4, { delay: 20 }); await p.keyboard.press('Escape'); await snap('escape');
  await p.keyboard.press('Enter'); await p.waitForTimeout(300); await snap('enter after escape');
  await fresh(qz); await snap('typed none');
  await p.keyboard.press('Enter'); await p.waitForTimeout(300); await snap('enter none');
  await fresh(q5); await p.evaluate(() => document.activeElement.blur()); await p.waitForTimeout(400); await snap('blur');
  if (ROUTE[key]) {
    const [rq, rf, rt] = ROUTE[key];
    await fresh(rq); await snap('route typed');
    await p.keyboard.press('Enter'); await p.waitForTimeout(500); await snap('route enter');
    await p.click('#pf'); await p.fill('#pf', ''); await p.keyboard.type(rf, { delay: 20 }); await snap('pf typed');
    await p.keyboard.press('ArrowDown'); await p.keyboard.press('Enter'); await snap('pf picked');
    await p.click('#pt'); await p.fill('#pt', ''); await p.keyboard.type(rt, { delay: 20 });
    const l2 = await p.$$('#pts li');
    if (l2.length) await l2[0].dispatchEvent('mousedown');
    await snap('pt picked');
    await p.click('#pgo'); await p.waitForTimeout(500); await snap('route go');
  }
  await ctx.close(); await srv.close();
  return { log, errs };
}
let bad = 0;
for (const k of KEYS) {
  const a = await run(A, k), b = await run(B, k);
  const diffs = [];
  a.log.forEach(([w, x], i) => { const y = b.log[i] && b.log[i][1]; for (const f of Object.keys(x)) if (!y || x[f] !== y[f]) diffs.push(`${w}.${f}: ${JSON.stringify(x[f]).slice(0, 200)} | ${y ? JSON.stringify(y[f]).slice(0, 200) : '-'}`); });
  if (JSON.stringify(a.errs) !== JSON.stringify(b.errs)) diffs.push('errors: ' + JSON.stringify(a.errs) + ' | ' + JSON.stringify(b.errs));
  const opened = a.log.filter(([, x]) => x.on).length, infos = new Set(a.log.map(([, x]) => x.info)).size;
  console.log(`${k}: ${a.log.length} steps, the list open at ${opened}, ${infos} different infos, ${new Set(a.log.map(([, x]) => x.list)).size} different lists, errors ${a.errs.length}/${b.errs.length}: ${diffs.length ? diffs.length + ' differ' : 'same'}`);
  for (const d of diffs.slice(0, 12)) console.log('   ' + d);
  bad += diffs.length;
}
await browser.close();
process.exit(bad ? 1 : 0);
