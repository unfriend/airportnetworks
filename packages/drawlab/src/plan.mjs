// The draw lab's bench plan, bench/plans/drawlab.json, written from the ladders and ways in sets/lab.js (src/README.md,
// "What the bench can show"): the bench's own steps only (open, explore, view, ctl, wait, measure, pic), a scene group
// after each open, so that tools/bench/bench.mjs run cuts it into jobs the relay takes (at most 200 steps a job, cut only
// before an open: tools/bench/SPEC.md 8), each of which stands by itself.
// usage: node packages/drawlab/src/plan.mjs           -> writes bench/plans/drawlab.json
//        node packages/drawlab/src/plan.mjs --check   -> exits 1 if the plan is not what this writes, or if run would cut
//                                                        it into a job the relay refuses (its own parseJob)
import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';
import { planJobs, refusal } from '../../../tools/bench/cmd/lib.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, '..', '..', '..');
const require = createRequire(import.meta.url);
const THREE = require(path.join(root, 'three.min.js'));
const { makeKit } = require(path.join(root, 'tools', 'engine', 'kit.js'));
const K = makeKit(THREE);
const LAB = vm.runInNewContext(fs.readFileSync(path.join(here, 'sets', 'lab.js'), 'utf8') + '\n;LAB', { THREE, K, performance, Math, Float32Array, Uint8Array, Uint16Array, Uint32Array, Map, Array, Object, String, Number });
const L = LAB.LADDER, MID = LAB.MID, sh = LAB.short, WAYS = LAB.WAYS;

const S = [], soft = o => S.push(Object.assign(o, { soft: true }));
// a control set (one the scene on show is known to have at that value in this part is left out: setting it again would
// change nothing). was: what this part of the plan has set, per scene; want: what the plan wants each control at (a scene's
// defaults until the plan sets one: its first rung, each way's first option), which a scene entered in a new part gets again
const was = {}, want = {};
let on = '';
const ctl = (key, value, label) => {
  const v = String(value);
  if (key === 'scene') on = v;
  else if (key !== 'ready') { (want[on] = want[on] || {})[key] = v; const c = was[on] = was[on] || {}; if (c[key] === v) return; c[key] = v; }
  soft(Object.assign({ cmd: 'ctl', key, value: v }, label ? { label } : {}));
};
for (const k of Object.keys(L)) want[k] = Object.assign({ n: String(L[k][0]) }, ...WAYS[k].map(([key, , o]) => ({ [key]: o[0][0] })));
const wait = sec => soft({ cmd: 'wait', sec });
const measure = name => soft({ cmd: 'measure', sec: 4, name });
const pic = () => soft({ cmd: 'pic', w: 640 });
const view = (mode, sec = 2) => { soft({ cmd: 'view', mode }); wait(sec); };
// the scene's check that it draws what is asked (its models in, its pictures on the card): fails, and so marks the
// measure after it, when not (READY in e4_explore.js)
const ready = () => ctl('ready', 'yes');
// a scene brought up at a count (its first rung unless given), then each of its ways as the plan last wanted it (set again
// only when this part has not set it: after an open nothing the page holds is taken as known), the last one's fade let pass
const scene = (k, n = L[k][0]) => { ctl('scene', k, k); ctl('n', n); for (const [key] of WAYS[k]) ctl(key, want[k][key]); wait(3); };
// a part of the plan that stands by itself as a job (each job begins with the page's own report, SPEC 5.4): the lab opened
// (an open of the story on show keeps it as it is, "was", so its controls may be anyone's: every one is set again), explore
// mode, the fixed view placed afresh
const part = () => {
  for (const k of Object.keys(was)) delete was[k];
  soft({ cmd: 'open', story: 'drawlab' });
  soft({ cmd: 'explore' });
  view('fixed', 3);
};
// a way set: the count back at the first rung first (so no top rung is drawn the new way in passing), then the controls
const ways = (k, set, sec = 1) => { ctl('n', L[k][0]); for (const [key, v] of Object.entries(set)) ctl(key, v); wait(sec); };
// a ladder's rungs (all, or those given), each measured; a picture at the middle rung when asked; pre: steps before each
const ladder = (k, tag, o = {}) => {
  for (const n of o.rungs || L[k]) {
    ctl('n', n);
    if (o.pre) o.pre();
    measure([k, tag, sh(n), o.at].filter(Boolean).join(' '));
    if (o.pic && n === MID[k]) pic();
  }
};

S.push({ cmd: 'report' });
part();
// the lab's own frame with nothing drawn (the baseline of every row; again at the end, which also shows any drift)
scene('balls', 0);
measure('empty start');
// balls: spheres of 20 triangles, impostors, spheres of 80 (up to 8 million triangles here; above that at the plan's end)
ways('balls', { way: 'ico20' });
ladder('balls', 'ico20', { pic: true });
ways('balls', { way: 'imp' });
ladder('balls', 'impostors');
ways('balls', { way: 'ico80' });
ladder('balls', 'ico80', { rungs: L.balls.filter(n => n * 80 <= 8e6) });
// near and inside the crowd at its middle rung
ctl('n', MID.balls);
view('near');
ctl('way', 'imp'); measure(`balls impostors ${sh(MID.balls)} near`);
ctl('way', 'ico20'); measure(`balls ico20 ${sh(MID.balls)} near`);
view('inside');
ctl('way', 'imp'); measure(`balls impostors ${sh(MID.balls)} inside`); pic();
view('fixed');
// molecules at three distances (the middle and near ones' models checked in)
part();
for (const k of ['molfar', 'molmid', 'molnear']) {
  scene(k);
  if (k !== 'molfar') ready();
  ladder(k, '', { pic: true });
}
ctl('n', 100); view('near'); measure('molnear 100 near'); pic(); view('fixed');
// labels: a sprite each, one draw; then near
part();
scene('labels');
for (const w of ['sprite', 'batch']) { ways('labels', { way: w }); ladder('labels', w, { pic: w === 'sprite' }); }
const LT = L.labels[L.labels.length - 1];
view('near');
ctl('way', 'sprite'); measure(`labels sprite ${sh(LT)} near`); pic();
ctl('way', 'batch'); measure(`labels batch ${sh(LT)} near`);
view('fixed');
// meshes: each its own, merged, instanced
part();
scene('meshes');
for (const w of ['own', 'merged', 'inst']) { ways('meshes', { way: w }); ladder('meshes', w, { pic: w === 'own' }); }
// lines: none (its nodes alone), then two ways, two blends; then near the head
part();
scene('lines', 0);
measure('lines 0');
for (const [w, b] of [['line', 'add'], ['line', 'opaque'], ['ribbon', 'add'], ['ribbon', 'opaque']]) {
  ways('lines', { way: w, blend: b });
  ladder('lines', `${w} ${b}`, { pic: w === 'line' && b === 'add' });
}
view('near');
for (const [w, b] of [['ribbon', 'opaque'], ['ribbon', 'add'], ['line', 'add']]) {
  ctl('way', w); ctl('blend', b);
  for (const n of [MID.lines, L.lines[L.lines.length - 1]]) { ctl('n', n); measure(`lines ${w} ${b} ${sh(n)} near`); if (w === 'ribbon' && b === 'add' && n !== MID.lines) pic(); }
}
view('fixed');
// points: two ways at the network's sizes; the discs as large as the glow; both three times; then near
part();
scene('points');
for (const w of ['glow', 'disc']) { ways('points', { way: w, size: 'net' }); ladder('points', w, { pic: w === 'glow' }); }
const PT = L.points.slice(-2);
ways('points', { way: 'disc', size: 'same' });
ladder('points', 'disc same', { rungs: PT });
for (const w of ['glow', 'disc']) { ways('points', { way: w, size: 'big' }); ladder('points', `${w} big`, { rungs: PT }); }
ctl('size', 'net'); ctl('n', PT[1]);
view('near');
ctl('way', 'glow'); measure(`points glow ${sh(PT[1])} near`); pic();
ctl('way', 'disc'); measure(`points disc ${sh(PT[1])} near`);
view('fixed');
// picture points: compressed (at the network's size and three times, and one level a point), uncompressed; near; inside.
// A way picked is read and its pages sent to the card a frame at a time (the other way's freed): a wait after it; a
// ready check before every measure (it fails, marking the measure, while the pictures are not all on the card)
const PX = L.pics.slice(-2), pics = (tag, o = {}) => ladder('pics', tag, Object.assign({ pre: () => { wait(1); ready(); } }, o));
part();
scene('pics');
ways('pics', { tex: 'ktx2', size: 'net', lod: 'net' }, 3);
pics('ktx2', { pic: true });
ctl('size', 'big'); pics('ktx2 big', { rungs: PX }); ctl('size', 'net');
ctl('lod', 'exact'); pics('ktx2 exact', { rungs: PX }); ctl('lod', 'net');
ways('pics', { tex: 'raw' }, 3);
pics('raw');
ctl('size', 'big'); pics('raw big', { rungs: PX.slice(-1) }); ctl('size', 'net');
view('near');
pics('raw', { rungs: PX, at: 'near' }); pic();
ctl('tex', 'ktx2'); wait(3);
pics('ktx2', { rungs: PX, at: 'near' }); pic();
ctl('lod', 'exact'); pics('ktx2 exact', { rungs: PX.slice(-1), at: 'near' }); ctl('lod', 'net');
view('inside');
pics('ktx2', { rungs: PX.slice(-1), at: 'inside' }); pic();
view('fixed');
// the baseline again, then the heaviest balls last (16 and 32 million triangles), so a frame too long for the headset
// costs no other measure
part();
scene('balls', 0);
measure('empty end');
ctl('way', 'ico80'); wait(1);
ladder('balls', 'ico80', { rungs: L.balls.filter(n => n * 80 > 8e6) });
ctl('n', 0);

const plan = { v: 1, label: 'drawlab: every kind of drawing at rising counts, by hand only',  // the relay takes at most 80 characters
  need: 'xr', limit: 1800, ttl: 3600, adb: true, with: { occl: 'off', auto: false, hz: 120, fps: false, fov: 'story' }, steps: S };
const js = v => JSON.stringify(v).replace(/,"/g, ', "').replace(/":/g, '": ');
const out = '{ "v": 1,\n' + Object.entries(plan).filter(([k]) => k !== 'v' && k !== 'steps').map(([k, v]) => ` ${JSON.stringify(k)}: ${js(v)}`).join(',\n')
  + ',\n "steps": [\n' + S.map(s => '  ' + js(s)).join(',\n') + '\n ]\n}\n';
JSON.parse(out);
const file = path.join(root, 'bench', 'plans', 'drawlab.json'), c = t => S.filter(s => s.cmd === t).length;
const sum = `${S.length} steps: ${c('measure')} measures, ${c('ctl')} ctl, ${c('pic')} pictures, ${c('wait')} waits (${S.filter(s => s.cmd === 'wait').reduce((a, s) => a + s.sec, 0)} s), ${c('view')} views, ${c('open')} opens`;
// the measures' names are the rows of every comparison: never two alike
const names = S.filter(s => s.cmd === 'measure').map(s => s.name), twice = names.filter((n, i) => names.indexOf(n) !== i);
if (twice.length) { console.log('two measures named alike: ' + twice.join(', ')); process.exit(1); }
// the jobs bench.mjs run would post, each checked as the relay checks it (its own parseJob, the body's size)
const pj = planJobs(JSON.parse(out));
if (pj.error) { console.log('bench.mjs run would refuse the plan: ' + pj.error); process.exit(1); }
const parts = pj.jobs.map(j => { const t = x => j.body.steps.filter(s => s.cmd === x).length; return `${j.name}: ${j.body.steps.length} steps, ${t('measure')} measures, ${t('pic')} pictures`; });
for (const j of pj.jobs) { const e = refusal(j.body); if (e) { console.log(`the relay would refuse ${j.name}: ${e}`); process.exit(1); } }
if (process.argv.includes('--check')) {
  const now = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  if (now !== out) { console.log('bench/plans/drawlab.json is not current: run node packages/drawlab/src/plan.mjs'); process.exit(1); }
  console.log('bench/plans/drawlab.json is current (' + sum + '); the relay takes its jobs: ' + parts.join('; '));
} else {
  fs.writeFileSync(file, out);
  console.log('wrote bench/plans/drawlab.json: ' + sum + '; its jobs: ' + parts.join('; '));
}
