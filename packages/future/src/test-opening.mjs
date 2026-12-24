// How the story opens in a headset (src/SPEC.md, section 7): the story is started in a session of a pretend one (tools/lib/fakexr.mjs), whose frames
// a clock of their own asks for, in a browser slowed six times (a Quest 3 is some 3 to 4 times slower than one core here), and every turn of the load is
// timed. It fails when a turn has grown long, when a twin's work was refused and the page did it after all, and at any error.
//   PLAYWRIGHT_MODULE=/opt/node22/lib/node_modules/playwright/index.mjs node packages/future/src/test-opening.mjs [options]
// What counts is a turn's processor time, not the clock: this machine is seldom left alone, and a turn that was made to wait is not a long one. The
// clock's numbers (how long it took, frames that came late) are printed to be read beside another run's of the same quarter of an hour, no more.
// To measure with: --page (no session) --rate <n> --hz <n> --mode immersive-vr --runs <n> --main <another build of main.js> --steps (by step) --parts (what
// the longest turns did) --fine (a turn for every piece between two cuts: what cannot get shorter) --top <n> --json <file> --trace <file>
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const { serve } = await import('../../../tools/lib/serve.mjs'), { launch, setTestPage } = await import('../../../tools/lib/browser.mjs'), { FPS_FAKE } = await import('../../../tools/lib/fakexr.mjs');
const argv = process.argv.slice(2), opt = (n, d) => { const i = argv.indexOf('--' + n); return i < 0 ? d : argv[i + 1]; }, flag = n => argv.includes('--' + n);
const PAGE = flag('page'), RATE = +opt('rate', 6), HZ = +opt('hz', 90), TOP = +opt('top', flag('parts') ? 40 : 0), MAIN = opt('main', '') && fs.readFileSync(opt('main', '')), f1 = x => x.toFixed(1);
// the limits, ms of the slowed processor (about three times a Quest 3's; the numbers they come from: SPEC.md, section 7): the longest turn, and how
// many may take over 15 and over 30
const MOST = 160, MANY = [[15, 90], [30, 24]];
const srv = await serve(root), b = await launch('soft');

// in the page: the story started, the session's frames asked for until it stands, and what it says of its load
const run = async ([hz, page, parts, fine]) => {
  const F = window.__fp, R = { gaps: [], own: [] }, step = 1000 / hz, t0 = performance.now(); let last = 0, stop = false;
  const done = () => { try { return HOST.curKey === 'future' && HOST.cur && HOST.cur.peek('LOAD.done'); } catch (e) { return false; } }, wait = ms => new Promise(r => setTimeout(r, ms));
  if (!page) { let due = t0; const go = () => { if (stop) return; const a = performance.now(); if (last) R.gaps.push(a - last); last = a; F.step(1); R.own.push(performance.now() - a); due = Math.max(due + step, performance.now()); setTimeout(go, Math.max(0, due - performance.now())); }; go(); }
  HOST.go('future');
  // (each turn, and with --parts each larger function's call, named in the trace)
  const NAMES = 'buildScene lookStage resize buildDefaults buildStory buildSetLabels buildTimeline arrLoad buildExplore bindCanvas audioInit xrSetup updateStoryDOM panelLook panelBackDraw updateSets updateLight initEnd loadSay frame sendAsk sendPlaces sendDraw sendTurn sendFind'.split(' ');
  const w = setInterval(() => {
    if (HOST.curKey !== 'future' || !HOST.cur) return; clearInterval(w);
    HOST.cur.peek("loadStep = (f => function () { const i = LOAD.i, a = performance.now(), r = f.apply(this, arguments); performance.measure('turn ' + i + ' ' + LOAD.steps[i][0], { start: a, end: performance.now() }); return r; })(loadStep), 0");
    if (fine) HOST.cur.peek('loadNext = (f => w => { f(w); PACE.ms = 0.01; })(loadNext), 0');
    if (parts) HOST.cur.peek(`(() => { MODELS.log = []; const on = (n, f) => function () { const t = performance.now(), r = f.apply(this, arguments), e = performance.now(); if (e - t > 0.5) performance.measure('part ' + n, { start: t, end: e }); return r; }; for (const k in SETS) if (SETS[k].prep) SETS[k].prep = on('prep ' + k, SETS[k].prep); FX.prep = on('FX.prep', FX.prep); PLANET.prep = on('PLANET.prep', PLANET.prep); ${NAMES.map(n => `try { ${n} = on('${n}', ${n}); } catch (e) { /* not in this build */ }`).join(' ')} })()`);
  }, 1);
  while (!done() && !window.__bad.length && performance.now() - t0 < 200000) await wait(20);
  R.ok = !!done(); const n0 = window.__frames || 0, t1 = performance.now(); while (R.ok && (window.__frames || 0) < n0 + 2 && performance.now() - t1 < 30000) await wait(5);
  R.took = performance.now() - t0; await wait(1000); stop = true; const look = s => { try { return HOST.cur.peek(s); } catch (e) { return null; } };
  R.ms = look('LOAD.ms') || []; R.progs = look('GL.renderer.info.programs.length'); R.log = look('MODELS.log'); R.no = look('MODELS.refused') || {};
  // (sets/planet.js makes the balls of the air and the clouds itself, a strip a turn: the same numbers as three.js's)
  R.balls = R.ok ? look('PLANET.ball ? [0, 3, 12].filter(d => { const g = PLANET.ball(d); let r; while (!(r = g.next()).done); const a = r.value.attributes.position.array, b = new THREE.IcosahedronGeometry(1, d).attributes.position.array; return a.length !== b.length || a.some((v, i) => v !== b[i]); }) : []') : []; return R;
};
// the tasks of the page's thread, each with its processor time and what of the story's ran in it
function tasks(T) {
  const names = {}, B = {}, M = [], sum = {}, id = e => e.pid + ':' + e.tid, at = e => (e.id2 ? e.id2.local : e.id);
  for (const e of T) { if (e.name === 'thread_name') names[id(e)] = e.args.name; if (/^(turn|part) /.test(e.name)) { if (e.ph === 'b') B[at(e)] = e; else if (e.ph === 'e' && B[at(e)]) { M.push({ n: e.name, a: B[at(e)].ts, b: e.ts, on: id(e) }); } } }
  for (const m of M) sum[m.on] = (sum[m.on] || 0) + 1;
  const own = Object.keys(sum).sort((a, c) => sum[c] - sum[a])[0], turns = M.filter(m => /^turn/.test(m.n)); if (!turns.length) return [];
  const t0 = Math.min(...turns.map(m => m.a)), t1 = Math.max(...turns.map(m => m.b)), L = T.filter(e => id(e) === own && e.ph === 'X' && /RunTask/.test(e.name) && e.ts > t0 - 3e6 && e.ts < t1 + 1e6 && e.tdur > 300).sort((a, c) => a.ts - c.ts); M.sort((a, c) => a.a - c.a);
  return L.map(t => { const m = M.filter(m => m.a >= t.ts - 50 && m.b <= t.ts + t.dur + 50), q = m.find(x => /^turn/.test(x.n)); return { at: (t.ts - t0) / 1e6, cpu: t.tdur / 1e3, wall: t.dur / 1e3, turn: q ? q.n.replace(/^turn \d+ /, '') : '', parts: m.filter(x => x !== q).map(x => x.n.slice(5) + ' ' + f1((x.b - x.a) / 1e3)) }; });
}
async function open() {
  const ctx = await b.newContext({ viewport: { width: 480, height: 300 } }), p = await ctx.newPage(), errors = []; p.setDefaultTimeout(240000);
  await setTestPage(ctx); await ctx.addInitScript(() => { window.__bad = []; window.addEventListener('error', e => window.__bad.push(String(e.message))); }); if (!PAGE) await ctx.addInitScript(FPS_FAKE);
  p.on('pageerror', e => errors.push(e.stack || e.message)); p.on('console', m => { if (/^future: /.test(m.text()) || (m.type() === 'error' && !/favicon|Failed to load resource/.test(m.text()))) errors.push(m.text()); });
  if (MAIN) await ctx.route('**/packages/future/main.js*', r => r.fulfill({ contentType: 'text/javascript', body: MAIN }));
  await p.goto(srv.url + 'index.html'); await p.waitForFunction(() => typeof HOST !== 'undefined' && HOST.bare && document.getElementById('btnVR') && (!window.__fp || !document.getElementById('btnVR').hidden));
  if (!PAGE) { await p.click(opt('mode', 'immersive-ar') === 'immersive-ar' ? '#btnAR' : '#btnVR'); await p.waitForFunction(() => HOST.session && HOST.home && HOST.home.mode === 'bare'); }
  await p.evaluate(() => new Promise(r => setTimeout(r, 1500)));
  const cdp = await ctx.newCDPSession(p), bc = await b.newBrowserCDPSession(); await cdp.send('Emulation.setCPUThrottlingRate', { rate: RATE }); await cdp.send('Performance.enable', { timeDomain: 'threadTicks' });
  const cpu = async () => { const o = { page: 0, card: 0, thread: (await cdp.send('Performance.getMetrics')).metrics.find(m => m.name === 'TaskDuration').value }; for (const q of (await bc.send('SystemInfo.getProcessInfo')).processInfo) { if (q.type === 'renderer') o.page += q.cpuTime; if (q.type === 'GPU') o.card += q.cpuTime; } return o; };
  await b.startTracing(p, { categories: ['toplevel', 'blink.user_timing', ...(opt('trace', '') ? ['devtools.timeline', 'v8', 'v8.compile', 'disabled-by-default-v8.gc'] : [])] });
  const c0 = await cpu(), r = await p.evaluate(run, [HZ, PAGE, flag('parts'), flag('fine')]), c1 = await cpu(), buf = await b.stopTracing(); if (opt('trace', '')) fs.writeFileSync(opt('trace', ''), buf);
  await ctx.close(); r.cpu = {}; for (const k in c0) r.cpu[k] = c1[k] - c0[k]; r.errors = errors; r.tasks = tasks(JSON.parse(buf.toString()).traceEvents); return r;
}
let bad = 0; const runs = [], check = (what, ok, but) => { if (!ok) bad++; console.log(`  ${ok ? 'ok  ' : 'FAIL'} ${what}${ok ? '' : ': ' + but}`); };
for (let i = 0; i < +opt('runs', 1); i++) {
  const r = await open(); runs.push(r); const by = {}, late = r.gaps.filter(g => g > 1500 / HZ).sort((x, y) => y - x), turns = r.tasks.filter(t => t.turn), c = turns.map(t => t.cpu).sort((x, y) => y - x), wide = ms => c.filter(x => x > ms).length;
  for (const t of turns) { const s = by[t.turn] = by[t.turn] || [0, 0, 0]; s[0]++; s[1] += t.cpu; s[2] = Math.max(s[2], t.cpu); }
  console.log(`${PAGE ? 'a page' : 'a pretend headset'}, slowed ${RATE} times: open in ${f1(r.took / 1000)} s${PAGE ? '' : `, ${late.length} of ${r.gaps.length} frames late, the longest ${late.slice(0, 5).map(x => Math.round(x)).join(', ')} ms`}; processor: the page ${f1(r.cpu.page)} s (its thread ${f1(r.cpu.thread)}), the card's process ${f1(r.cpu.card)} s; ${r.progs} programs`);
  console.log(`  ${turns.length} turns, ms of processor: together ${Math.round(c.reduce((s, x) => s + x, 0))}, the longest ${c.slice(0, 10).map(x => Math.round(x)).join(' ')}; ${MANY.map(([ms]) => `over ${ms} ms ${wide(ms)}`).join(', ')}`);
  if (flag('parts') || flag('steps')) for (const l in by) console.log('    ' + l.padEnd(44) + by[l].map(x => String(Math.round(x)).padStart(7)).join(''));
  for (const t of r.tasks.slice().sort((x, y) => y.cpu - x.cpu).slice(0, TOP)) console.log(`    ${f1(t.at).padStart(5)} s ${f1(t.cpu).padStart(6)} ms (clock ${f1(t.wall)})  ${t.turn || '(no turn)'}  ${t.parts.join(', ')}`.slice(0, 220));
  if (r.log && r.log.length) console.log('    twins: ' + r.log.map(l => `${l[0] - r.log[0][0]} ${l[1]} ${l[2]}`).join('; '));
  check('it opened', r.ok, 'not in ' + f1(r.took / 1000) + ' s'); check('no errors', !r.errors.length, r.errors.slice(0, 4).join(' | ').slice(0, 900)); check('its balls are three.js\'s', r.balls && !r.balls.length, 'not at ' + r.balls);
  if (!PAGE) { check('the twins gave everything', !Object.keys(r.no).length, JSON.stringify(r.no)); check(`no turn over ${MOST} ms`, c.length > 50 && c[0] <= MOST, c.length + ' turns, ' + c.slice(0, 3).map(f1).join(', ')); for (const [ms, n] of MANY) check(`at most ${n} turns over ${ms} ms`, wide(ms) <= n, wide(ms)); }
}
await b.close(); await srv.close();
if (opt('json', '')) fs.writeFileSync(opt('json', ''), JSON.stringify(runs));
console.log(bad ? `test-opening: ${bad} FAILED` : 'test-opening: ok'); process.exitCode = bad ? 1 : 0;
