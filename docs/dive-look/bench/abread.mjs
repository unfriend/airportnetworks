// dive-ft: every ab step of a job (a plan holds several), each as bench.mjs ab --read prints the first, and one summary
// table: B - A in mean ms, its standard error (stretch to stretch), GPU busy, missed frames a second.
// usage (from the dive-ft worktree): node <this> <job id|file.json ...> [--full]
import { pathToFileURL } from 'url'; import path from 'path';
const W = process.env.DIVE_FT || '/home/user/airportnetworks/.claude/worktrees/dive-ft';
const { abMd, recordOf } = await import(pathToFileURL(path.join(W, 'tools/bench/cmd/ab.mjs')).href);
const { gpuOf } = await import(pathToFileURL(path.join(W, 'tools/bench/cmd/lib.mjs')).href);
const args = process.argv.slice(2), full = args.includes('--full'), ids = args.filter(a => !a.startsWith('--'));
const mean = x => x.reduce((s, v) => s + v, 0) / x.length, sd = x => (x.length > 1 ? Math.sqrt(x.reduce((s, v) => s + (v - mean(x)) ** 2, 0) / (x.length - 1)) : NaN);
const f = (v, d = 2) => (v == null || !isFinite(v) ? '-' : (+v).toFixed(d));
const rows = [];
for (const id of ids) {
  const r = await recordOf(id);
  const steps = ((r.result && r.result.steps) || []).filter(s => s && s.cmd === 'ab');
  if (!steps.length) { console.log(`${id}: ${r.state} ${r.why || ''}: no ab step done`); continue; }
  for (const st of steps) {
    if (full) console.log(abMd(Object.assign({}, r, { result: Object.assign({}, r.result, { steps: [st] }) })).md);
    const o = st.out; if (!o || !o.segs) { rows.push([id, st.i, '-', 'failed: ' + (st.err || '')]); continue; }
    const seg = o.segs.filter(g => g.settled !== false);
    // (nh: a stretch's mean without its longest frame when that is over 100 ms: a variant's shader compiles when its
    // material first draws, which can fall inside the first B stretch, one frame of 100 to 300 ms: the trial, 163 ms)
    const nh = g => (g.max > 100 && g.n > 1 ? (g.mean * g.n - g.max) / (g.n - 1) : g.mean);
    const arm = k => seg.filter(g => g.arm === k), ms = k => arm(k).map(nh), raw = k => arm(k).map(g => g.mean), gp = k => arm(k).map(g => (g.w0 && g.w1 ? gpuOf(r, g.w0, g.w1, true) : null)).filter(v => v != null && isFinite(v));
    const mps = k => arm(k).map(g => (g.miss || 0) / Math.max(1e-3, (g.w1 - g.w0) / 1000 || o.sec));
    const A = ms('a'), B = ms('b'), d = mean(B) - mean(A), se = Math.sqrt(sd(A) ** 2 / A.length + sd(B) ** 2 / B.length);
    rows.push([id, st.i, o.name, `${JSON.stringify(o.a)} / ${JSON.stringify(o.b)}`, f(mean(A)), f(mean(B)), f(d), f(se), f(mean(raw('b')) - mean(raw('a'))), `${A.length}+${B.length}`, f(mean(gp('a')), 1), f(mean(gp('b')), 1), f(mean(mps('a')), 1), f(mean(mps('b')), 1), f(Math.max(...seg.map(nh)) - Math.min(...seg.map(nh)))]);
  }
}
console.log('| job | step | switch | A / B | A ms | B ms | B - A ms | SE ms | B - A raw | stretches | GPU % A | GPU % B | missed/s A | missed/s B | range ms |');
console.log('|---|---:|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|');
for (const x of rows) console.log('| ' + x.join(' | ') + ' |');
