// How a story opens in a headset: started in a session of a pretend one (tools/lib/fakexr.mjs), whose frames a clock of their own
// asks for, in a browser slowed six times (a Quest 3 is some 3 to 4 times slower than one core here), every turn of the load
// timed. It fails when a turn has grown long, when a twin's work was refused and the page did it after all, and at any error.
//   node tools/story/opening.mjs <key> [--steps] [--parts] [--top 20]
// What counts is a turn's processor time, not the clock: this machine is seldom left alone, and a turn that was made to wait is
// not a long one. The clock's numbers (how long it took, frames that came late) are printed to be read beside another run's of
// the same quarter of an hour, no more. The push tier runs it for the stories that ask for it (tools.json, opening.push:
// tools/test-own.mjs --opening). The limits, ms of the slowed processor (about three times a Quest 3's): no turn over 160, at most
// 90 over 15 and 30 over 30; a story may have its own. The five stories whose load is cut into turns had, in four openings and more
// of each on 26 December 2026, 19 to 54 turns over 15 (66 once, on a machine twice as busy as it has cores), 4 to 18 over 30 (27
// that once), the longest 47 to 112: the two counts may be 1.7 times the most seen, the longest 1.4 times. Uncut, such a load had
// 430, 141 and 255 ms. One opening in fifteen had a single turn of 292 ms that no other of that story had. So a limit is broken
// when an opening breaks it and the next one, in a fresh browser, breaks the same one; the last line says when it took two.
import fs from 'node:fs';
import os from 'node:os';
import { tool, root, fail } from './lib.mjs';
import { SAID, whyNot } from '../lib/refused.mjs';
const { serve } = await import('../lib/serve.mjs'), { launch, setTestPage } = await import('../lib/browser.mjs'), { FPS_FAKE } = await import('../lib/fakexr.mjs');
const { S, V } = tool({ name: 'opening', usage: 'node tools/story/opening.mjs <key> [--steps] [--parts] [--top 20]',
  about: 'How the built story opens in a pretend headset on a slowed processor: its longest turns.',
  flags: {
    steps: { type: 'boolean', help: 'by step of the load: turns, ms together, the longest' }, parts: { type: 'boolean', help: 'what the longest turns did' }, top: { type: 'number', least: 1, value: '<n>', help: 'the n longest turns (40 with --parts)' },
    fine: { type: 'boolean', help: 'a turn for every piece between two cuts: what cannot get shorter' }, page: { type: 'boolean', help: 'on a page, with no session (nothing is held to a limit)' }, vr: { type: 'boolean', help: 'a VR session, not AR' },
    rate: { type: 'number', least: 1, value: '<n>', default: 6, help: 'how many times slower (6)' }, hz: { type: 'number', over: 0, value: '<n>', default: 90, help: 'the session\'s frames a second (90)' }, runs: { type: 'number', least: 1, value: '<n>', default: 1, help: 'so many times over' },
    main: { type: 'string', value: '<file>', help: 'another build of its main.js' }, json: { type: 'string', value: '<file>', help: 'everything measured' }, trace: { type: 'string', value: '<file>', help: 'the browser\'s trace' },
  } });
const PAGE = V.page, RATE = V.rate, HZ = V.hz, TOP = V.top || (V.parts ? 40 : 0), MAIN = V.main && fs.readFileSync(V.main), f1 = x => x.toFixed(1);
const own = S.decl.opening || {}, HELD = !!S.decl.opening, MOST = own.most || 160, MANY = [[15, own.over15 === undefined ? 90 : own.over15], [30, own.over30 === undefined ? 30 : own.over30]];
const not = whyNot(root, S.key); if (not) fail(not);
const srv = await serve(root);

// in the page: the story started, the session's frames asked for until it stands, and what it says of its load
const run = async ([key, hz, page, parts, fine, more]) => {
  const F = window.__fp, R = { gaps: [], own: [] }, step = 1000 / hz, t0 = performance.now(); let last = 0, stop = false;
  const done = () => { try { return HOST.curKey === key && HOST.cur && HOST.cur.peek('LOAD.done'); } catch (e) { return false; } }, wait = ms => new Promise(r => setTimeout(r, ms));
  if (!page) { let due = t0; const go = () => { if (stop) return; const a = performance.now(); if (last) R.gaps.push(a - last); last = a; F.step(1); R.own.push(performance.now() - a); due = Math.max(due + step, performance.now()); setTimeout(go, Math.max(0, due - performance.now())); }; go(); }
  HOST.go(key);
  // (each turn, and with --parts each larger function's call, named in the trace)
  const NAMES = 'buildScene lookStage resize buildDefaults buildStory buildSetLabels buildTimeline arrLoad buildExplore bindCanvas audioInit xrSetup updateStoryDOM panelLook panelBackDraw updateSets updateLight initEnd loadSay frame sendAsk sendPlaces sendDraw sendTurn sendFind'.split(' ');
  const w = setInterval(() => {
    if (HOST.curKey !== key || !HOST.cur) return; clearInterval(w);
    HOST.cur.peek("loadStep = (f => function () { const i = LOAD.i, a = performance.now(), r = f.apply(this, arguments); performance.measure('turn ' + i + ' ' + LOAD.steps[i][0], { start: a, end: performance.now() }); return r; })(loadStep), 0");
    if (fine) HOST.cur.peek("typeof loadNext === 'function' && (loadNext = (f => w => { f(w); PACE.ms = 0.01; })(loadNext)), 0");
    if (parts) HOST.cur.peek(`(() => { if (typeof MODELS !== 'undefined') MODELS.log = []; const on = (n, f) => function () { const t = performance.now(), r = f.apply(this, arguments), e = performance.now(); if (e - t > 0.5) performance.measure('part ' + n, { start: t, end: e }); return r; }; for (const k in SETS) if (SETS[k].prep) SETS[k].prep = on('prep ' + k, SETS[k].prep); ${['FX.prep', ...more, ...NAMES].map(n => `try { ${n} = on('${n}', ${n}); } catch (e) { /* not in this build */ }`).join(' ')} })()`);
  }, 1);
  while (!done() && !window.__bad.length && !(R.not = window.__said(key)) && performance.now() - t0 < 200000) await wait(20);
  R.ok = !!done(); const n0 = window.__frames || 0, t1 = performance.now(); while (R.ok && (window.__frames || 0) < n0 + 2 && performance.now() - t1 < 30000) await wait(5);
  R.took = performance.now() - t0; await wait(1000); stop = true; const look = s => { try { return HOST.cur.peek(s); } catch (e) { return null; } };
  R.ms = look('LOAD.ms') || []; R.progs = look('GL.renderer.info.programs.length'); R.log = look('MODELS.log'); R.no = look('MODELS.refused') || {}; R.turns = look("typeof loadNext === 'function'") || false;
  return R;
};
// the tasks of the page's thread, each with its processor time and what of the story's ran in it
function tasks(T) {
  const names = {}, B = {}, M = [], sum = {}, id = e => e.pid + ':' + e.tid, at = e => (e.id2 ? e.id2.local : e.id);
  for (const e of T) { if (e.name === 'thread_name') names[id(e)] = e.args.name; if (/^(turn|part) /.test(e.name)) { if (e.ph === 'b') B[at(e)] = e; else if (e.ph === 'e' && B[at(e)]) { M.push({ n: e.name, a: B[at(e)].ts, b: e.ts, on: id(e) }); } } }
  for (const m of M) sum[m.on] = (sum[m.on] || 0) + 1;
  const own = Object.keys(sum).sort((a, c) => sum[c] - sum[a])[0], turns = M.filter(m => /^turn/.test(m.n)); if (!turns.length) return [];
  const t0 = Math.min(...turns.map(m => m.a)), t1 = Math.max(...turns.map(m => m.b)), L = T.filter(e => id(e) === own && e.ph === 'X' && /RunTask/.test(e.name) && e.ts > t0 - 3e6 && e.ts < t1 + 1e6 && e.tdur > 300).sort((a, c) => a.ts - c.ts); M.sort((a, c) => a.a - c.a);
  // (a page's clock is rounded to a tenth of a millisecond, so a turn's ends may stand just outside its task: its middle is asked. By its ends up to two turns in three went uncounted)
  return L.map(t => { const m = M.filter(m => { const c = (m.a + m.b) / 2; return c >= t.ts - 50 && c <= t.ts + t.dur + 50; }), q = m.find(x => /^turn/.test(x.n)); return { at: (t.ts - t0) / 1e6, cpu: t.tdur / 1e3, wall: t.dur / 1e3, turn: q ? q.n.replace(/^turn \d+ /, '') : '', parts: m.filter(x => x !== q).map(x => x.n.slice(5) + ' ' + f1((x.b - x.a) / 1e3)) }; });
}
// (a browser of its own each time: the second opening in the same one took nearly twice the processor's time, turn for turn, whatever else the machine did)
async function open() {
  const b = await launch('soft'), ctx = await b.newContext({ viewport: { width: 480, height: 300 } }), p = await ctx.newPage(), errors = []; p.setDefaultTimeout(240000);
  await setTestPage(ctx); await ctx.addInitScript(`window.__said = ${SAID}`); await ctx.addInitScript(() => { window.__bad = []; window.addEventListener('error', e => window.__bad.push(String(e.message))); }); if (!PAGE) await ctx.addInitScript(FPS_FAKE);
  p.on('pageerror', e => errors.push(e.stack || e.message)); p.on('console', m => { if (m.text().startsWith(S.key + ': ') || (m.type() === 'error' && !/favicon|Failed to load resource/.test(m.text()))) errors.push(m.text()); });
  if (MAIN) await ctx.route(`**/packages/${S.key}/main.js*`, r => r.fulfill({ contentType: 'text/javascript', body: MAIN }));
  await p.goto(srv.url + 'index.html'); await p.waitForFunction(() => typeof HOST !== 'undefined' && HOST.bare && document.getElementById('btnVR') && (!window.__fp || !document.getElementById('btnVR').hidden));
  if (!PAGE) { await p.click(!V.vr ? '#btnAR' : '#btnVR'); await p.waitForFunction(() => HOST.session && HOST.home && HOST.home.mode === 'bare'); }
  await p.evaluate(() => new Promise(r => setTimeout(r, 1500)));
  const cdp = await ctx.newCDPSession(p), bc = await b.newBrowserCDPSession(); await cdp.send('Emulation.setCPUThrottlingRate', { rate: RATE }); await cdp.send('Performance.enable', { timeDomain: 'threadTicks' });
  const cpu = async () => { const o = { page: 0, card: 0, thread: (await cdp.send('Performance.getMetrics')).metrics.find(m => m.name === 'TaskDuration').value }; for (const q of (await bc.send('SystemInfo.getProcessInfo')).processInfo) { if (q.type === 'renderer') o.page += q.cpuTime; if (q.type === 'GPU') o.card += q.cpuTime; } return o; };
  await b.startTracing(p, { categories: ['toplevel', 'blink.user_timing', ...(V.trace ? ['devtools.timeline', 'v8', 'v8.compile', 'disabled-by-default-v8.gc'] : [])] });
  const c0 = await cpu(), r = await p.evaluate(run, [S.key, HZ, PAGE, V.parts, V.fine, own.parts || []]), c1 = await cpu(), buf = await b.stopTracing(); if (V.trace) fs.writeFileSync(V.trace, buf);
  await b.close(); r.cpu = {}; for (const k in c0) r.cpu[k] = c1[k] - c0[k]; r.errors = errors; r.tasks = tasks(JSON.parse(buf.toString()).traceEvents); return r;
}
let bad = 0, broken = null; const runs = [], first = [], check = (what, ok, but) => { if (!ok) bad++; console.log(`  ${ok ? 'ok  ' : 'FAIL'} ${what}${ok ? '' : ': ' + but}`); };
// (broken: the limits every opening so far has broken; two openings at the least say so)
for (let i = 0; i < V.runs || (i === 1 && broken && broken.size); i++) {
  if (V.runs > 1 || i) process.stderr.write(`  opening ${i + 1} of ${Math.max(V.runs, i + 1)}\n`);
  const r = await open(); runs.push(r); const by = {}, late = r.gaps.filter(g => g > 1500 / HZ).sort((x, y) => y - x), turns = r.tasks.filter(t => t.turn), c = turns.map(t => t.cpu).sort((x, y) => y - x), wide = ms => c.filter(x => x > ms).length;
  for (const t of turns) { const s = by[t.turn] = by[t.turn] || [0, 0, 0]; s[0]++; s[1] += t.cpu; s[2] = Math.max(s[2], t.cpu); }
  console.log(`${PAGE ? 'a page' : 'a pretend headset'}, slowed ${RATE} times: open in ${f1(r.took / 1000)} s${PAGE ? '' : `, ${late.length} of ${r.gaps.length} frames late, the longest ${late.slice(0, 5).map(x => Math.round(x)).join(', ')} ms`}; processor: the page ${f1(r.cpu.page)} s (its thread ${f1(r.cpu.thread)}), the card's process ${f1(r.cpu.card)} s; ${r.progs} programs`);
  console.log(`  ${turns.length} turns, ms of processor: together ${Math.round(c.reduce((s, x) => s + x, 0))}, the longest ${c.slice(0, 10).map(x => Math.round(x)).join(' ')}; ${MANY.map(([ms]) => `over ${ms} ms ${wide(ms)}`).join(', ')}`);
  if (V.parts || V.steps) for (const l in by) console.log('    ' + l.padEnd(44) + by[l].map(x => String(Math.round(x)).padStart(7)).join(''));
  for (const t of r.tasks.slice().sort((x, y) => y.cpu - x.cpu).slice(0, TOP)) console.log(`    ${f1(t.at).padStart(5)} s ${f1(t.cpu).padStart(6)} ms (clock ${f1(t.wall)})  ${t.turn || '(no turn)'}  ${t.parts.join(', ')}`.slice(0, 220));
  if (r.log && r.log.length) console.log('    twins: ' + r.log.map(l => `${l[0] - r.log[0][0]} ${l[1]} ${l[2]}`).join('; '));
  check('it opened', r.ok, r.not ? whyNot(root, S.key, r.not) : 'not in ' + f1(r.took / 1000) + ' s'); check('no errors', !r.errors.length, r.errors.slice(0, 4).join(' | ').slice(0, 900));
  if (PAGE) continue;
  // (a story whose load is not cut into turns, tools/engine/SPEC.md, "The film layer": a turn is a whole step of it, told and held to nothing)
  if (!r.turns && !HELD) { console.log(`  its load is not cut into turns: the limits (none over ${MOST} ms, ${MANY.map(([ms, n]) => `${n} over ${ms}`).join(', ')}) are not asked of it`); continue; }
  check('the twins gave everything', !Object.keys(r.no).length, JSON.stringify(r.no)); check('its turns were timed', c.length > 50, c.length + ' of them');
  const over = [[`the longest turn, ${MOST} ms at most`, c[0] > MOST, c.slice(0, 3).map(f1).join(', ')], ...MANY.map(([ms, n]) => [`turns over ${ms} ms, ${n} at most`, wide(ms) > n, wide(ms)])], now = new Set(over.filter(x => x[1]).map(x => x[0]));
  for (const [what, yes, but] of over) { console.log(`  ${yes ? 'over' : 'ok  '} ${what}${yes ? ': ' + but : ''}`); if (yes) first.push(`${what}: ${but}`); }
  broken = broken ? new Set([...broken].filter(x => now.has(x))) : now; if (now.size && V.runs === 1 && !i) console.log('  once more: a limit is broken when two openings running break it');
}
if (!broken) broken = new Set();
for (const what of broken) check(`${what}`, false, `over in ${runs.length} openings running${os.loadavg()[0] > os.cpus().length ? ` (the machine is busy: load ${f1(os.loadavg()[0])} on ${os.cpus().length} cores; look again when it is not)` : ''}`);
await srv.close();
if (V.json) fs.writeFileSync(V.json, JSON.stringify(runs));
console.log(bad ? `opening of ${S.key}: ${bad} FAILED` : `opening of ${S.key}: ok${first.length ? ` (${runs.length} openings; not each time: ${first.join('; ')})` : ''}`); process.exitCode = bad ? 1 : 0;
