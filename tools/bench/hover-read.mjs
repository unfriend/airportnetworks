// Reads the engine.hover A/B job (bench/plans/hover-ab.json, its script step hover-ab.js beside it; node tools/bench/bench.mjs run hover-ab, on a relay with --bench-scripts) and gives the verdict by the slice's rule:
// the hover patches go on in the stories unless the headset shows them worse in a story: missed frames up by more than a
// quarter (B's missed frames over its stretches more than 1.25 times A's), or p95 up by 0.5 ms or more (the median of the
// stretches' p95 a arm), or GPU busy up by 8 points or more (the adb helper's VrApi rows inside each stretch's w0..w1, the
// first and last row of a stretch dropped, their clock being up to a second off: SPEC 23.3). Better, equal or within the
// scatter means on, for the sake of one behaviour. A is engine.hover 0 (today's whole uploads), B is 1 (the patches).
// (the T3 review) A story whose B arm made no hover patch, or whose B arm's whole uploads are not below A's, gets NO VERDICT
// (the pretend ray did not reach the buttons, or the patches did not happen): the three tests would compare two arms that
// did the same. A story without GPU rows in either arm gets a verdict on frames only, said so. The final line names the
// stories the verdict covers, never the stories in general, and reminds that crowds and robots need their live read-outs
// handled before the switch goes on for them.
// usage: node tools/bench/hover-read.mjs <record.json>   (node tools/bench/bench.mjs show <id> --json > record.json)
import fs from 'fs';
const r = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const steps = (r.result && r.result.steps) || r.steps || [];
const V = r.adb && r.adb.vrapi, it = V && Array.isArray(V.cols) ? V.cols.indexOf('t') : -1, ig = V && Array.isArray(V.cols) ? V.cols.indexOf('gpuPct') : -1;
const gpu = (a, b) => { if (!V || it < 0 || ig < 0) return null; const R = V.rows.filter(x => x[it] >= a && x[it] <= b && x[ig] != null).slice(1, -1); return R.length ? R.reduce((s, x) => s + x[ig], 0) / R.length * 100 : null; };
const med = a => { const s = a.filter(x => typeof x === 'number').sort((x, y) => x - y); if (!s.length) return null; const k = s.length >> 1; return s.length % 2 ? s[k] : (s[k - 1] + s[k]) / 2; };
const f = (x, d = 2) => (typeof x === 'number' ? x.toFixed(d) : '-');
const sum = (S, g) => S.reduce((s, x) => s + (g(x) || 0), 0);
let any = 0; const worse = [], none = [], full = [], framesOnly = [], ran = [];
for (const s of steps) {
  const o = s && s.out; if (!o || (!o.segs && !o.err)) continue;
  if (o.err) { console.log(`${o.story || '?'}: ${o.err}`); continue; }
  any++; ran.push(o.story);
  console.log(`\n${o.story}: ${o.segs.length} stretches of ${o.sec} s, a new button every ${o.step} s, ${o.targets.length} buttons (${o.targets.join(' ')})`);
  console.log('k  arm   n     p50    p95    max   miss  gpu%   js ms  hovers        main paints/whole/bands/hover/patches/px      foot paints/whole/bands/hover/patches/px');
  const C = x => `${x.paints}/${x.whole}/${x.bands}/${x.hoverPatches}/${x.patches}/${x.patchPx}`;
  for (const g of o.segs) { g.gpu = gpu(g.w0, g.w1); console.log(`${String(g.k).padEnd(2)} ${g.arm ? 'B on ' : 'A off'} ${String(g.n).padStart(4)} ${f(g.p50).padStart(6)} ${f(g.p95).padStart(6)} ${f(g.max, 1).padStart(6)} ${String(g.miss).padStart(5)} ${f(g.gpu, 0).padStart(5)} ${f(g.js).padStart(7)}  ${String(g.hovers) + '/' + g.frames}`.padEnd(78) + `${C(g.cnt.main).padEnd(46)}${C(g.cnt.foot)}`); }
  const A = o.segs.filter(g => !g.arm), B = o.segs.filter(g => g.arm);
  const arm = S => ({ p50: med(S.map(g => g.p50)), p95: med(S.map(g => g.p95)), miss: sum(S, g => g.miss), sec: S.length * o.sec, gpu: med(S.map(g => g.gpu)), whole: sum(S, g => g.cnt.main.whole + g.cnt.foot.whole), hp: sum(S, g => g.cnt.main.hoverPatches + g.cnt.foot.hoverPatches), px: sum(S, g => g.cnt.main.patchPx + g.cnt.foot.patchPx), paints: sum(S, g => g.cnt.main.paints + g.cnt.foot.paints) });
  const a = arm(A), b = arm(B);
  for (const [n, x] of [['A off', a], ['B on ', b]]) console.log(`${n}: p50 ${f(x.p50)} ms, p95 ${f(x.p95)} ms, missed ${x.miss} (${f(x.miss / x.sec)} a second), GPU busy ${f(x.gpu, 0)} %, paints ${x.paints}, whole uploads ${x.whole}, hover patches ${x.hp}, patched pixels ${x.px}`);
  const why = [];
  if (b.miss > 1.25 * a.miss) why.push(`missed frames ${a.miss} -> ${b.miss} (more than a quarter up${a.miss === 0 ? '; A missed none, so any miss in B counts' : ''})`);
  if (a.p95 != null && b.p95 != null && b.p95 - a.p95 >= 0.5) why.push(`p95 ${f(a.p95)} -> ${f(b.p95)} ms (0.5 ms or more up)`);
  if (a.gpu != null && b.gpu != null && b.gpu - a.gpu >= 8) why.push(`GPU busy ${f(a.gpu, 0)} -> ${f(b.gpu, 0)} % (8 points or more up)`);
  const noGpu = a.gpu == null || b.gpu == null;
  if (noGpu) console.log(`   GPU test MISSING: no GPU rows in ${a.gpu == null && b.gpu == null ? 'either arm' : a.gpu == null ? 'arm A' : 'arm B'} (the helper's rows come after the job; bench.mjs show <id> --json again later); anything below is a verdict on frames only`);
  // (no verdict where the two arms did the same: B never patched, or its whole uploads did not fall)
  const nv = [];
  if (!sum(B, g => g.hovers)) nv.push('the pretend ray hit nothing in B: it did not reach the buttons');
  if (b.hp === 0) nv.push('B made 0 hover patches: the patches did not happen' + (sum(B, g => g.hovers) ? ' (the ray hit the panels, so the switch did not take effect or the hover did not change)' : ''));
  if (!(b.whole < a.whole)) nv.push(`B's whole uploads (${b.whole}) are not below A's (${a.whole}): the patches did not take the uploads' place`);
  if (nv.length) { console.log(`   NO VERDICT for ${o.story}: ${nv.join('; ')}${why.length ? ` (the tests alone would say worse: ${why.join('; ')})` : ''}`); none.push(o.story); continue; }
  console.log(why.length ? `   worse with the patches: ${why.join('; ')}` : `   not worse with the patches (better, equal or within the rule${noGpu ? '; frames only, the GPU test missing' : ''})`);
  if (why.length) worse.push(o.story); else (noGpu ? framesOnly : full).push(o.story);
}
if (!any) { console.log('no stretches in this record (state ' + r.state + ')'); process.exit(1); }
const L = a => a.join(', ');
console.log(`\nStories in this job: ${L(ran)}.${none.length ? ` No verdict for ${L(none)} (see above).` : ''}`);
if (worse.length) console.log(`Verdict: stay OFF (worse in ${L(worse)}).`);
else if (!full.length && !framesOnly.length) console.log('No verdict: no story in this job gave one.');
else console.log(`Verdict: ON for ${L([...full, ...framesOnly])} only${framesOnly.length ? ` (on frames only for ${L(framesOnly)}: the GPU test is missing, not passed)` : ''}; ${none.length ? `not for ${L(none)}, which gave no verdict, nor` : 'not'} for the stories this job did not run.`);
console.log('Reminder: crowds and robots repaint live read-outs their signatures leave out (texture lag, and torn edges next to a lit button in crowds); they need those handled (a stated panelHoverOK, or the read-outs in the signature) before the switch goes on for them.');
