// The draw lab's bench plan, bench/plans/drawlab.json, written from the ladders and ways in sets/lab.js (src/README.md,
// "What the bench can show"): the bench's own steps only (open, explore, view, ctl, wait, measure, pic), a scene group
// after each open, so that tools/bench/bench.mjs run cuts it into jobs the relay takes (at most 200 steps a job, cut only
// before an open: tools/bench/SPEC.md 8), each of which stands by itself. And (step 10) bench/plans/drawlab-ab.json: the
// shared drawing parts against the lab's own drawing, one ab step on the switch drawlab.parts at each rung that decided the
// parts' defaults (below); and bench/plans/molc-ab.json: MOLC's middle level again after its fix (7 December 2026), with
// controls (below); and bench/plans/hidden.json: the hidden balls scene's crowds and cuts at its three sizes (below).
// usage: node packages/drawlab/src/plan.mjs           -> writes bench/plans/drawlab.json, drawlab-ab.json, molc-ab.json and
//                                                        hidden.json (the hidden balls scene's cuts, below)
//        node packages/drawlab/src/plan.mjs --check   -> exits 1 if a plan is not what this writes, or if run would cut
//                                                        it into a job the relay refuses (its own parseJob)
import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';
import { planJobs, refusal } from '../../../tools/bench/cmd/lib.mjs';
import { parts as engineParts } from '../../../tools/engine/parts.mjs';
import { loadThree, threeRev } from '../../../tools/lib/three.mjs';   // (three.js stage 1: THREE_REV picks the copy, three-compat.js applied)
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, '..', '..', '..');
const require = createRequire(import.meta.url);
const THREE = loadThree(null, threeRev(), root);
const { makeKit } = require(path.join(root, 'tools', 'engine', 'kit.js'));
const K = makeKit(THREE);
const LAB = vm.runInNewContext(['MATHS', 'SLICE'].map(n => engineParts('e1_head').get(n)).join('\n') + '\n' + fs.readFileSync(path.join(here, 'sets', 'lab.js'), 'utf8') + '\n;LAB', { THREE, K, performance, Math, Float32Array, Uint8Array, Uint16Array, Uint32Array, Map, Array, Object, String, Number, Error });
const L = LAB.LADDER, MID = LAB.MID, sh = LAB.short, WAYS = LAB.WAYS;

let S = [];
const soft = o => S.push(Object.assign(o, { soft: true }));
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

// ---- the A/B plan, bench/plans/drawlab-ab.json (step 10, src/README.md, "Switches for the bench"): each shared part
// (BALLD, MOLC, LABELD) against the lab's own drawing of the same things, at the rungs that decided the parts' defaults
// (tools/packages/DRAWING.md, "What drawlab measured"), one ab step each on the switch drawlab.parts (a 0: the lab's own,
// b 1: the parts; ABBA, 6 s a stretch, 2 s to settle: two stretches an arm, the fewest the tool's verdict takes), the
// scene's ready check before each (the parts' balls placed and pictures sent, the models in); a picture of the parts' look
// after each scene's first (the switch is back at its default, the parts, once its step ends); then the labels on small
// pages, and the far scene's mixed crowd measured by itself (three measures). One round each (the owner, 3 December 2026:
// one A/B round where an effect over 1 ms is expected, more only where one leaves the verdict open: then run that step
// again with --rounds 2). The labels' arm b (the part) sorts each page farthest first, but only when the eye or a label
// moves: at the bench's still views once, so both arms draw the same labels and the sort is not in b's frames (its cost
// while the eye moves is not measured here); the small pages' part is painted and sent when 'page' first says small, its
// ready check before the step. One job, about 12 minutes
S = [];
for (const k of Object.keys(was)) delete was[k];
for (const k of Object.keys(L)) want[k] = Object.assign({ n: String(L[k][0]) }, ...WAYS[k].map(([key, , o]) => ({ [key]: o[0][0] })));
const ab = label => { ready(); soft({ cmd: 'ab', name: 'drawlab.parts', a: 0, b: 1, sec: 6, rounds: 1, order: 'abba', settle: 2, label }); };
S.push({ cmd: 'report' });
part();
scene('balls');
ways('balls', { way: 'imp' }); ctl('n', 200000); ab('balls impostors 200k'); pic();
ways('balls', { way: 'ico20' }); ctl('n', 30000); ab('balls ico20 30k');
ways('balls', { way: 'ico80' }); ctl('n', 10000); ab('balls ico80 10k');
ways('balls', { way: 'imp' }); ctl('n', 100000);
view('near'); ab('balls impostors 100k near');
view('inside'); ab('balls impostors 100k inside');
view('fixed');
scene('molfar'); ctl('n', 20000); ab('molfar 20k'); pic();
scene('molmid'); ctl('n', 3000); ab('molmid 3k'); pic();
scene('molnear'); ctl('n', 100); ab('molnear 100');
view('near'); ab('molnear 100 near'); view('fixed');
scene('labels'); ways('labels', { way: 'batch' }); ctl('n', 200); ab('labels batch 200'); pic();
view('near'); ab('labels batch 200 near'); view('fixed');
// the labels on pages of 1,024 x 1,024 (the same 200 over several pages, a draw each) against the lab's own one atlas
ways('labels', { page: 'small' }); ctl('n', 200); ab('labels batch 200 small pages'); ways('labels', { page: 'big' });
ctl('n', 0);
// the mixed crowd (step 10's fix round): the far scene's 20,000 molecules at MOLC's own levels by distance with its default
// budgets (DRAW's molMid 3,000, molNear 100, molTris 1,000 k) and fade, turning so molecules cross the boundaries and fade,
// all three levels drawn at once: the parts' side alone (the lab's own has no levels), measured as it is at the fixed view,
// near and inside (the crowd around the eye), each after its ready check, with a picture inside
scene('molfar'); ways('molfar', { lod: 'mixed' }, 3); ctl('n', 20000);
ready(); measure('molfar mixed 20k');
view('near', 4); ready(); measure('molfar mixed 20k near');
view('inside', 4); ready(); measure('molfar mixed 20k inside'); pic();
view('fixed'); ways('molfar', { lod: 'far' }); ctl('n', 0);
const planAB = { v: 1, label: 'drawlab A/B: the shared drawing parts against the lab\'s own, by hand only',
  need: 'xr', limit: 1200, ttl: 3600, adb: true, with: { occl: 'off', auto: false, hz: 120, fps: false, fov: 'story' }, steps: S };

// ---- the MOLC plan, bench/plans/molc-ab.json (7 December 2026): drawlab-ab's job 20261207-053757-7fas found MOLC's middle
// level slower than the lab's own at 3,000 molecules (B 11.03 ms, 7 missed a second; A 8.35 ms, the same draws and
// triangles: tools/packages/DRAWING.md, "MOLC's middle level and the discard"). Its fix draws molecules shown whole
// without the dither's discard; this judges it: the same A/B at molmid 3k (expected now: no difference), and as controls
// molmid 1k, molfar 20k and molnear 100 (no difference before, none expected), each as drawlab-ab's steps (ready, ab on
// drawlab.parts, ABBA, 6 s a stretch, 2 s to settle, one round); then the far scene's mixed crowd (the parts alone, where
// molecules fade all the time: the dithered copies in use) measured at the fixed view and near, against 7fas's 14.78 and
// 11.15 ms (steps 101 and 105). One job, about 5 minutes
S = [];
for (const k of Object.keys(was)) delete was[k];
for (const k of Object.keys(L)) want[k] = Object.assign({ n: String(L[k][0]) }, ...WAYS[k].map(([key, , o]) => ({ [key]: o[0][0] })));
S.push({ cmd: 'report' });
part();
scene('molmid'); ctl('n', 3000); ab('molmid 3k'); pic();
ctl('n', 1000); ab('molmid 1k');
scene('molfar'); ctl('n', 20000); ab('molfar 20k');
scene('molnear'); ctl('n', 100); ab('molnear 100');
scene('molfar'); ways('molfar', { lod: 'mixed' }, 3); ctl('n', 20000);
ready(); measure('molfar mixed 20k');
view('near', 4); ready(); measure('molfar mixed 20k near'); pic();
view('fixed'); ways('molfar', { lod: 'far' }); ctl('n', 0);
const planMOLC = { v: 1, label: 'MOLC A/B: the middle level after its fix, with controls, by hand only',
  need: 'xr', limit: 900, ttl: 3600, adb: true, with: { occl: 'off', auto: false, hz: 120, fps: false, fov: 'story' }, steps: S };

// ---- the hidden balls plan, bench/plans/hidden.json (plan row HB, 9 December 2026; src/README.md, "Hidden balls"): on the
// second Quest 3, each crowd (Protein crowds' 100,000 and its million, Back into the cell's cube) and each cut (before, a,
// b1, a+b1, b2, c: LAB.HB.SHOWN, a+b1 right after a and b1) measured at the scene's three sizes from the bench's fixed view:
// 1x outside, 3x at the edge (the head about 0.1 m inside the near face), 10x inside. A part a crowd (the million last,
// its b2 at the end of its part: up to 65,536 spheres of 80 triangles, the frame most likely too long for the headset, so
// it costs no other measure); each opens the lab, picks the scene, the crowd at 1x before (blink off, the pyramid at half
// size), waits for its build (the crowds' own build, the cell order, the sending a piece a frame, the outside set a
// direction a frame: generous waits, since the ready check fails at once while it builds, and marks the measure after it),
// then each size: the size set (the camera flies 1.6 s), then each cut, 1.5 s to settle, the ready check and 4 s
// measured. Pictures: before and c at 1x, every cut at 10x (eight a part). The relay's cut makes two jobs (the bed and the
// cell; the million). About 9 minutes in all
S = [];
for (const k of Object.keys(was)) delete was[k];
S.push({ cmd: 'report' });
const HB = LAB.HB, HBV = HB.VIEWS.map(v => v[0]), HBC = HB.SHOWN.map(c => c[0]);
// (the build waits: the million's 45 s is a guess not yet tried on a Quest; if its first rows come back not ready, raise it)
for (const [crowd, build] of [['c100k', 20], ['cell', 20], ['c1m', 45]]) {
  part();
  ctl('scene', 'hidden', 'hidden balls'); ctl('blink', 'off'); ctl('pyr', 'half'); ctl('view', HBV[0]); ctl('cut', 'before');
  ctl('crowd', crowd); wait(build);
  const one = (v, cut) => {
    ctl('cut', cut); wait(1.5); ready();
    measure(`hidden ${crowd} ${cut} ${v}`);
    if (v === '10x' || (v === '1x' && (cut === 'before' || cut === 'c'))) pic();
  };
  const last = crowd === 'c1m' ? ['b2'] : [];
  for (const v of HBV) { ctl('view', v); wait(3); for (const cut of HBC.filter(x => !last.includes(x))) one(v, cut); }
  for (const cut of last) for (const v of HBV) { ctl('view', v); wait(3); one(v, cut); }
  ctl('cut', 'before');
}
const planHB = { v: 1, label: 'hidden balls: each crowd and cut, outside, at the edge and inside, by hand only',
  need: 'xr', limit: 900, ttl: 3600, adb: true, with: { occl: 'off', auto: false, hz: 120, fps: false, fov: 'story' }, steps: S };

const js = v => JSON.stringify(v).replace(/,"/g, ', "').replace(/":/g, '": ');
const text = P => '{ "v": 1,\n' + Object.entries(P).filter(([k]) => k !== 'v' && k !== 'steps').map(([k, v]) => ` ${JSON.stringify(k)}: ${js(v)}`).join(',\n')
  + ',\n "steps": [\n' + P.steps.map(s => '  ' + js(s)).join(',\n') + '\n ]\n}\n';
// each plan: its text, its sum, its checks (no two measures named alike, its jobs as bench.mjs run would cut them, each as
// the relay checks it: its own parseJob, the body's size), then written or compared
let bad = false;
for (const [name, P] of [['drawlab.json', plan], ['drawlab-ab.json', planAB], ['molc-ab.json', planMOLC], ['hidden.json', planHB]]) {
  const St = P.steps, out = text(P);
  JSON.parse(out);
  const file = path.join(root, 'bench', 'plans', name), c = t => St.filter(s => s.cmd === t).length;
  const sum = `${St.length} steps: ${c('measure')} measures, ${c('ab')} A/B, ${c('ctl')} ctl, ${c('pic')} pictures, ${c('wait')} waits (${St.filter(s => s.cmd === 'wait').reduce((a, s) => a + s.sec, 0)} s), ${c('view')} views, ${c('open')} opens`;
  // the measures' names are the rows of every comparison: never two alike (and the A/B steps' labels)
  const names = St.filter(s => s.cmd === 'measure').map(s => s.name).concat(St.filter(s => s.cmd === 'ab').map(s => s.label)), twice = names.filter((n, i) => names.indexOf(n) !== i);
  if (twice.length) { console.log(`${name}: two measures named alike: ` + twice.join(', ')); process.exit(1); }
  const pj = planJobs(JSON.parse(out));
  if (pj.error) { console.log(`bench.mjs run would refuse ${name}: ` + pj.error); process.exit(1); }
  const jobs = pj.jobs.map(j => { const t = x => j.body.steps.filter(s => s.cmd === x).length; return `${j.name}: ${j.body.steps.length} steps, ${t('measure')} measures, ${t('ab')} A/B, ${t('pic')} pictures`; });
  for (const j of pj.jobs) { const e = refusal(j.body); if (e) { console.log(`the relay would refuse ${name}'s ${j.name}: ${e}`); process.exit(1); } }
  if (process.argv.includes('--check')) {
    const now = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
    if (now !== out) { console.log(`bench/plans/${name} is not current: run node packages/drawlab/src/plan.mjs`); bad = true; continue; }
    console.log(`bench/plans/${name} is current (${sum}); the relay takes its jobs: ${jobs.join('; ')}`);
  } else {
    fs.writeFileSync(file, out);
    console.log(`wrote bench/plans/${name}: ${sum}; its jobs: ${jobs.join('; ')}`);
  }
}
if (bad) process.exit(1);
