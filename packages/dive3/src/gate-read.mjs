// Reads one record of All the way in 3's gate and prints its table filled in (src/notes/G.md): the still tests of
// bench/plans/dive3-gate.json, or a fall by chapter (bench/plans/dive3-fall.json, dive3-fall-vr.json, or bench.mjs whole).
// usage: node packages/dive3/src/gate-read.mjs <record.json> [<record.json> ..]     (node tools/bench/bench.mjs show <id> --json > record.json)
//        node packages/dive3/src/gate-read.mjs --test      its own arithmetic on a made-up record
// The GPU's share is the adb helper's (VrApi, about a row a second) inside each stretch, its first and last row left out. A
// still test's cost is its share less the empty eye's (between the empty stretches before and after it) times the refresh.
// A share of 97 % or more is a floor; a GPU clock level that is not the same as the empty eye's makes the two shares not
// comparable, and is said instead of a verdict. It judges nothing it was not given: no rows, no verdict.
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const { gpuOf } = await import(pathToFileURL(path.join(root, 'tools', 'bench', 'cmd', 'lib.mjs')).href);
const OVER = 1.3, f = (v, d = 1) => (v === null || v === undefined || !isFinite(v) ? '-' : v.toFixed(d)), mean = a => (a.length ? a.reduce((s, v) => s + v, 0) / a.length : null);
const levels = (r, a, b) => { const V = r.adb && r.adb.vrapi; if (!V || !V.cols) return []; const t = V.cols.indexOf('t'), g = V.cols.indexOf('gpuLvl'); return g < 0 ? [] : [...new Set(V.rows.filter(x => x[t] >= a && x[t] <= b && x[g] != null).map(x => x[g]))].sort(); };

export function probes(r, o) {   // the still tests: a row a name
  const ms = 1000 / (o.hz || 90), S = o.segs.map(s => ({ ...s, gpu: gpuOf(r, s.w0, s.w1, true), lvl: levels(r, s.w0, s.w1).join('/') })), rows = {};
  const empties = S.filter(s => s.name === 'empty' && s.gpu !== null);
  const floorAt = s => { const a = empties.filter(e => e.k < s.k).pop(), b = empties.find(e => e.k > s.k); return !a || !b ? (a || b || {}).gpu ?? null : a.gpu + (b.gpu - a.gpu) * (s.k - a.k) / (b.k - a.k); };
  for (const s of S) {
    const y = o.says[s.name] || {}, w = rows[s.name] = rows[s.name] || { name: s.name, ops: y.ops, over: y.over, tris: y.tris, want: y.ms, gpu: [], cost: [], p95: [], miss: 0, sec: 0, lvl: new Set(), gl: 0 };
    if (s.gpu !== null) { w.gpu.push(s.gpu); const z = floorAt(s); if (z !== null) w.cost.push((s.gpu - z) / 100 * ms); }
    if (s.p95) w.p95.push(s.p95); w.miss += s.miss || 0; w.sec += o.sec; w.gl += s.gl || 0; if (s.lvl) w.lvl.add(s.lvl);
  }
  const zero = [...((rows.empty || {}).lvl || [])].join(' ');
  for (const w of Object.values(rows)) {
    w.g = mean(w.gpu); w.c = mean(w.cost); w.spread = w.cost.length > 1 ? Math.max(...w.cost) - Math.min(...w.cost) : null; w.p = w.p95.length ? Math.max(...w.p95) : null; w.sat = w.gpu.some(v => v >= 97); w.max = w.want * OVER;
    const lv = [...w.lvl].join(' ');
    w.say = w.name === 'empty' ? 'the floor' : w.c === null ? 'no GPU rows: no verdict' : lv !== zero ? `the GPU's clock level ${lv || '?'} against the empty eye's ${zero || '?'}: not comparable` : w.sat ? (w.c > w.max ? 'over (a floor: the GPU was full)' : 'no verdict (a floor: the GPU was full)') : w.c <= w.max ? 'passed' : 'OVER';
    if (w.name === 'tris' && w.say === 'passed' && (w.p > 12.5 || w.miss / w.sec > .5)) w.say = 'OVER (it missed frames)';
    w.lv = lv;
  }
  return rows;
}
function printProbes(r, o) {
  const R = probes(r, o), L = Object.values(R), ms = 1000 / (o.hz || 90);
  console.log(`The still tests, ${r.id || ''}: ${o.hz || '90 (not said)'} Hz (${ms.toFixed(2)} ms a frame), ${o.sec} s a stretch${o.hz && Math.abs(o.hz - 90) > 2 ? '  ** NOT 90 Hz: run again **' : ''}\n`);
  console.log('| test | operations | layers | triangles | GPU % | cost ms | spread | expected ms | passes at most | p95 ms | missed a second | GPU level | verdict |\n|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|---|');
  for (const w of L) console.log(`| ${w.name} | ${w.ops ?? '-'} | ${f(w.over, 2)} | ${w.tris ?? '-'} | ${f(w.g)} | ${w.name === 'empty' ? '-' : f(w.c, 2)} | ${f(w.spread, 2)} | ${f(w.want, 2)} | ${w.name === 'empty' ? '-' : f(w.max, 2)} | ${f(w.p, 1)} | ${f(w.miss / w.sec, 2)} | ${w.lv || '-'} | ${w.say} |`);
  const e = R.empty; if (e && e.g !== null) console.log(`\nNot the story's (the empty eye, its panel on show): ${f(e.g / 100 * ms, 2)} ms (3.4 to 3.6 before).`);
  for (const k of ['near', 'far', 'low']) { const a = R['loaf.' + k], b = R[`loaf.${k}.whole`]; if (a && b && a.c !== null && b.c !== null) { const d = a.c - b.c, x = a.want - b.want; console.log(`The cut, loaf.${k}: ${f(d, 2)} ms over the same loaves whole (expected ${f(x, 2)}, passes at most ${f(x * OVER, 2)}): ${a.sat || b.sat ? 'a floor' : a.lv !== b.lv ? 'not comparable (GPU level)' : d <= x * OVER ? 'passed' : 'OVER'}`); } }
  const F = L.find(w => /^fill\./.test(w.name)); if (F && F.c !== null) console.log(`The cost line itself (${F.name}): ${(F.c / F.ops).toFixed(4)} ms an operation (0.006 in the line, 22 December 2026).`);
  const gl = L.reduce((s, w) => s + w.gl, 0); console.log(`GL errors: ${gl}. ${o.left ? 'Nothing of the tests left when the switch went off.' : 'The tests did NOT let go when the switch went off.'}`);
  for (const p of o.pics || []) console.log(`Picture ${p.n || '-'}: ${p.name}${p.err ? ', not taken: ' + p.err : p.both ? ', both eyes' : ', the left eye only'}`);
  if (Array.isArray(o.build)) { const B = o.build.filter(x => Array.isArray(x)).sort((a, b) => b[1] - a[1]); console.log(`Load steps, the second opening: ${B.length}, ${B.reduce((s, x) => s + x[1], 0)} ms in all, the longest ${B.slice(0, 4).map(x => `${x[0]} ${x[1]}`).join(', ')} (passes: none over 100 ms)`); }
}
function printFall(r, o) {
  console.log(`The fall, ${r.id || ''} (${r.label || ''}): ended by ${o.why}, ${o.ran} s\n\n| chapter | from s | GPU % | p95 ms | missed a second | longest ms | verdict (at most 85 %, 12.5 ms, 0.5) |\n|---|---:|---:|---:|---:|---:|---|`);
  for (const c of o.chapters) { const g = gpuOf(r, c.w0, c.w1, true), m = c.miss / c.sec, bad = [g !== null && g > 85 && 'GPU', c.p95 > 12.5 && 'p95', m > .5 && 'missed'].filter(Boolean); console.log(`| ${c.ch + 1} | ${f(c.from, 0)} | ${f(g)} | ${f(c.p95)} | ${f(m, 2)} | ${f(c.max)} | ${bad.length ? 'OVER: ' + bad.join(', ') : g === null ? 'frames passed, no GPU rows' : 'passed'} |`); }
}
export function print(r) {
  let any = false;
  const steps = (r.result && r.result.steps) || [];
  for (const s of steps) {
    const o = s && s.out; if (!s) continue;
    if (s.cmd === 'open' && o && o.key === 'dive3' && o.load) console.log(`Opened: ${o.load} ms, its steps ${o.build} ms (passes at most 6,000 ms cold)`);
    if (s.ok === false) console.log(`Step ${s.i} (${s.cmd}) failed: ${s.err}`);
    if (o && o.err && s.cmd === 'script') console.log('The script says: ' + o.err);
    if (o && Array.isArray(o.segs) && o.says) { any = true; printProbes(r, o); } else if (o && Array.isArray(o.chapters)) { any = true; printFall(r, o); }
  }
  if (!any) console.log(`no still tests and no fall in this record (state ${r.state})`);
  return any;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  if (args[0] === '--test') {   // (an empty eye rising from 30 to 34 %, wet 21 % over it, dry 40 % over it, water at another clock level, glass full)
    const names = ['empty', 'wet', 'dry', 'water', 'glass', 'empty'], add = { wet: 21, dry: 40, water: 5, glass: 66 }, rows = [], segs = [];
    names.forEach((n, k) => { const w0 = 1e6 + k * 8000, w1 = w0 + 7000; segs.push({ k, name: n, w0, w1, n: 540, mean: 11.1, p95: 11.6, miss: 0 }); for (let t = w0 + 500; t < w1; t += 1000) rows.push([t, n === 'water' ? 3 : 2, (30 + .8 * k + (add[n] || 0)) / 100]); });
    const R = probes({ adb: { vrapi: { cols: ['t', 'gpuLvl', 'gpuPct'], rows } } }, { hz: 90, sec: 6, segs, says: { empty: { ms: 0 }, wet: { ops: 216, ms: 2.33 }, dry: { ops: 102, ms: 1.24 }, water: { ops: 158, ms: 1.78 }, glass: { ops: 105, ms: 1.87 } } });
    const bad = [[Math.abs(R.wet.c - 21 / 90 * 10) < .02 && R.wet.say === 'passed', 'wet'], [R.dry.say === 'OVER', 'dry'], [/not comparable/.test(R.water.say), 'water'], [/floor/.test(R.glass.say), 'glass']].filter(x => !x[0]).map(x => x[1]);
    console.log(bad.length ? `FAIL gate-read: ${bad.join(', ')}` : 'ok   gate-read: a cost, one over, another clock level and a full GPU told apart'); process.exit(bad.length ? 1 : 0);
  }
  if (!args.length) { console.log('usage: node packages/dive3/src/gate-read.mjs <record.json> .. | --test'); process.exit(1); }
  let ok = true; for (const a of args) ok = print(JSON.parse(fs.readFileSync(a, 'utf8'))) && ok;
  process.exit(ok ? 0 : 1);
}
