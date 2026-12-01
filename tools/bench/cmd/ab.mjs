// A/B in one job (tools/bench/SPEC.md 23.3): node tools/bench/bench.mjs ab <story> <name> <a> <b> [...] posts one job (open,
// explore when asked, the ab step) and prints its table; ab --read <id|file> prints it again.
import { readFileSync, existsSync } from 'node:fs';
import { call, die, table, parseVal, r1, r2, stepOut, gpuOf, cell } from './lib.mjs';

const NAME = /^[a-z][a-z0-9-]{0,31}\.[a-z0-9-]{1,32}$/;
const num = (v, what, a, b, int) => { const n = +v; if (!(isFinite(n) && n >= a && n <= b && (!int || Number.isInteger(n)))) die(`Usage: --${what} ${a} to ${b}`); return n; };

// the job: { v, label, steps, ... } (the caller adds with, expect, hs)
export function abJob(pos, O) {
  const [story, name, a, b] = pos;
  if (!story || !name || a === undefined || b === undefined) die('Usage: node tools/bench/bench.mjs ab <story> <name> <a> <b> [--sec 10] [--rounds 2] [--order abba|abab] [--settle 2] [--t s [--play]] [--explore [--tab n]] [--rays sweep] [--view ...] [--hs id] [--no-wait] [--dry]');
  if (!/^[a-z][a-z0-9-]{0,31}$/.test(story)) die('Not a story\'s key: ' + story);
  if (!NAME.test(name)) die(`Not a switch's name: ${name} (the story's key, a dot, the switch: ${story}.grid)`);
  const st = { cmd: 'ab', name, a: parseVal(a), b: parseVal(b) };
  for (const v of [st.a, st.b]) if (!(typeof v === 'number' || typeof v === 'boolean' || (typeof v === 'string' && v.length <= 80))) die('A switch\'s value is a number, true or false, or a string of at most 80 characters');
  if (O.sec !== undefined) st.sec = num(O.sec, 'sec', 2, 120);
  if (O.rounds !== undefined) st.rounds = num(O.rounds, 'rounds', 1, 8, true);
  if (O.order !== undefined) { if (O.order !== 'abba' && O.order !== 'abab') die('Usage: --order abba or abab'); st.order = O.order; }
  if (O.settle !== undefined) st.settle = num(O.settle, 'settle', 0, 30);
  if (O.t !== undefined) st.t = num(O.t, 't', 0, 36000);
  if (O.play) { if (st.t === undefined) die('Usage: --play goes with --t'); st.play = true; }
  if (O.rays !== undefined) { if (!['sweep', 'circle', 'still'].includes(O.rays)) die('Usage: --rays sweep, circle or still'); st.rays = O.rays; }
  const steps = [{ cmd: 'open', story }];
  if (O.explore) { steps.push(O.tab !== undefined ? { cmd: 'explore', tab: parseVal(O.tab) } : { cmd: 'explore' }); steps.push({ cmd: 'wait', sec: 8 }); }
  else if (O.tab !== undefined) die('Usage: --tab goes with --explore');
  steps.push(st);
  const n = (st.rounds || 2) * 4, each = (st.sec || 10) + (st.settle ?? 2) + 30;
  return { v: 1, label: `ab ${name} ${cell(st.a)} / ${cell(st.b)}`.slice(0, 80), steps, adb: true, limit: Math.min(3600, n * each + 300), ttl: 3600 };
}

const mean = xs => (xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : null);
const spread = xs => (xs.length > 1 ? Math.max(...xs) - Math.min(...xs) : 0);
// one stretch's figures, the GPU's from the helper's VrApi rows over w0..w1 (its first and last row left out)
function stretch(r, g, sec) {
  const s = g.w0 && g.w1 ? (g.w1 - g.w0) / 1000 : sec;
  return { arm: g.arm, k: g.k, n: g.n, mean: g.mean, p50: g.p50, p95: g.p95, max: g.max, miss: g.miss, mps: s ? (g.miss || 0) / s : null, js: g.js, calls: g.calls, tri: g.tri, gpu: g.w0 && g.w1 ? gpuOf(r, g.w0, g.w1, true) : null, settled: g.settled, view: g.view };
}
// the record's table and verdict as Markdown: { md, out } (out null: the record has no ab step's out)
export function abMd(r) {
  const st = stepOut(r, 'ab'), o = st && st.out;
  if (!o || !Array.isArray(o.segs)) return { md: `No A/B out in job ${r.id || ''}: ${r.state || ''}${st && st.err ? ' (' + st.err + ')' : r.why ? ' (' + r.why + ')' : ''}`, out: null };
  // (v251: a stretch measured before the story's builds were done is shown but left out of the arms and the verdict)
  const S = o.segs.map(g => stretch(r, g, o.sec)), A = S.filter(x => x.arm === 'a' && x.settled !== false), B = S.filter(x => x.arm === 'b' && x.settled !== false);
  const col = (L, f) => L.map(f).filter(v => v !== null && v !== undefined && isFinite(v));
  const arm = (L, k, x) => ({
    mps: mean(col(L, s => s.mps)), gpu: mean(col(L, s => s.gpu)), js: mean(col(L, s => s.js)), mean: mean(col(L, s => s.mean)), p95: mean(col(L, s => s.p95)),
    max: col(L, s => s.max).length ? Math.max(...col(L, s => s.max)) : null, calls: mean(col(L, s => s.calls)), tri: mean(col(L, s => s.tri)),
    sp: { mps: spread(col(L, s => s.mps)), gpu: spread(col(L, s => s.gpu)), js: spread(col(L, s => s.js)), mean: spread(col(L, s => s.mean)) },
    n: { mps: col(L, s => s.mps).length, gpu: col(L, s => s.gpu).length, js: col(L, s => s.js).length, mean: col(L, s => s.mean).length }, k, x,
  });
  const a = arm(A, 'A', o.a), b = arm(B, 'B', o.b);
  const d = (f, x, y) => (x[f] !== null && y[f] !== null ? y[f] - x[f] : null);
  const row = x => [`${x.k} (${cell(x.x)})`, r2(x.mps), r1(x.gpu), r2(x.js), r2(x.mean), r2(x.p95), r1(x.max), r1(x.calls), x.tri != null ? r1(x.tri / 1000) : null];
  const dif = ['B - A', r2(d('mps', a, b)), r1(d('gpu', a, b)), r2(d('js', a, b)), r2(d('mean', a, b)), r2(d('p95', a, b)), r1(d('max', a, b)), r1(d('calls', a, b)), d('tri', a, b) != null ? r1(d('tri', a, b) / 1000) : null];
  const L = [`# A/B: ${o.name}, A ${cell(o.a)} against B ${cell(o.b)}`, '', `Order ${o.order || '-'}, ${cell(o.sec)} s a stretch, settle ${cell(o.settle)} s; job ${r.id || '-'} (${r.state || '-'}).`, '',
    table(['', 'missed/s', 'GPU %', 'script ms', 'mean ms', 'p95 ms', 'longest ms', 'calls an eye', 'tris k'], [row(a), row(b), dif]), '',
    table(['stretch', 'arm', 'frames', 'missed/s', 'GPU %', 'script ms', 'mean ms', 'p95 ms', 'longest ms', 'calls an eye', 'tris k', 'settled'],
      S.map((s, i) => [i + 1, s.arm.toUpperCase(), s.n, r2(s.mps), r1(s.gpu), r2(s.js), r2(s.mean), r2(s.p95), r1(s.max), r1(s.calls), s.tri != null ? r1(s.tri / 1000) : null, s.settled === false ? 'NO' : 'yes'])), ''];
  // (the verdict, in this order: missed frames a second, GPU busy, script ms; mean ms only when either arm misses)
  const V = [];
  const say = (what, f, unit, fmt, less, more) => {
    const x = d(f, a, b);
    if (x === null) { V.push(`- ${what}: not measured${f === 'gpu' ? ' (no VrApi rows from the adb helper)' : ''}.`); return; }
    // (a spread needs two stretches an arm: with fewer it reads 0 and any difference would pass it)
    if (a.n[f] < 2 || b.n[f] < 2) { V.push(`- ${what}: not enough stretches measured (A ${a.n[f]}, B ${b.n[f]}; two an arm at least): no verdict.`); return; }
    const sa = a.sp[f], sb = b.sp[f], sp = `${fmt(sa)}${unit}, ${fmt(sb)}${unit}`;
    if (Math.abs(x) > Math.max(sa, sb)) V.push(`- ${what}: B ${x < 0 ? less(fmt(-x)) : more(fmt(x))}, more than either arm's spread (${sp}).`);
    else V.push(`- ${what}: within the spread (${sp}): no difference shown.`);
  };
  say('Missed frames', 'mps', '', v => String(r2(v)), v => `misses ${v} fewer frames a second`, v => `misses ${v} more frames a second`);
  say('GPU busy', 'gpu', ' %', v => String(r1(v)), v => `'s GPU is ${v} % less busy`, v => `'s GPU is ${v} % more busy`);
  say('Script', 'js', ' ms', v => String(r2(v)), v => `takes ${v} ms less script a frame`, v => `takes ${v} ms more script a frame`);
  if ((a.mps || 0) > 0 || (b.mps || 0) > 0) say('Mean frame time', 'mean', ' ms', v => String(r2(v)), v => `is ${v} ms a frame faster`, v => `is ${v} ms a frame slower`);
  const unsettled = S.filter(s => s.settled === false).length;
  L.push('Verdict:', '', ...V.map(v => v.replace(/: B '/, ': B\'')));
  if (unsettled) L.push('', `${unsettled} stretch${unsettled > 1 ? 'es' : ''} measured before the story's builds were done (settled: NO): left out of the arms and the verdict.`);
  L.push('', '(missed/s: refreshes with no new frame a second; GPU %: the headset\'s own GPU busy (adb VrApi) over each stretch, its first and last row left out; script ms: the story\'s script a frame; mean, p95, longest: ms between frames; calls an eye and tris k: what one eye draws.)');
  return { md: L.join('\n') + '\n', out: o };
}
// a record from an id at the relay or a file show --json wrote
export async function recordOf(ref) {
  if (existsSync(ref)) { try { return JSON.parse(readFileSync(ref, 'utf8')); } catch (e) { die(ref + ' is not JSON: ' + e.message); } }
  return call('/api/bench/jobs/' + encodeURIComponent(ref));
}
