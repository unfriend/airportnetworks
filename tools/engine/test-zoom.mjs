// The zoom parts' test (S4, 9 December 2026; tools/engine/SPEC.md, "The zoom across scales (S4)"): e1_head.js's ZOOMK
// (@zoom-data), e2_scene.js's zoomKit, zoomDraw, zoomPrep, zoomMake and zoomSet (@zoom) and e4_explore.js's Zoom tab parts
// (@zoom-pane), in Node, the parts' text as the builds and engine.js paste it (parts.mjs), three.js and the kit as the
// stories have them:
// - the groups and tools/engine/zoomk.mjs (the same text in Node);
// - the scale's words and the bar: ZOOMK.words (km to nm, three figures, thousands marked), the 54 round lengths (1, 2 and 5
//   of each power of ten, 0.1 nm to 50,000 km), ZOOMK.bar (the longest round length within its share of the view);
// - the chain: ZOOMK.chain refuses, naming the level, too few levels, a bad or doubled key, a size or unit not above 0, a
//   level less than a decade below the one before, place without a globe, at on a globe, a point that is not three numbers,
//   three levels drawn at once, a gap with nothing drawn and no canvas, a bad tilt; ZOOMK.range is the chain's ends;
// - the weights: at most two levels drawn at every view, on a page and in a headset (whose windows are the earlier), each
//   weight continuous in Z, the canvas only where a level has gone and the next is not yet whole, the largest on show;
// - the frames: a level's points the same place in the root whichever level they are read in (up, down, toRoot), the focus
//   at the root's middle at every view, every level's place continuous in Z, home within the ends;
// - the pace and the glide: ZOOMK.pace names a ramp over the limit and no other; ZOOMK.glide never past its target, never
//   faster than RATE.glide, there in the time the rate allows;
// - the set: zoomSet on made-up levels (each a set of the kit's), its params, update(S, t) seekable (the same params give
//   the same holders, alphas, canvas, ruler and anchors whatever came before), two levels at most visible, the hidden ones
//   not updated, a level's labels faded with it, explore() merged (a level's own explore last), the glide in explore mode,
//   a level's unit as a function of its made set, zoomPrep a step at a time, its refusals (an anchor that is not there, a
//   chain's fault), dispose (the bar's labels freed on the card), explore() one kept answer, the build turns (one slice a
//   frame between the hidden levels that build in slices, none beside another set still building, the zoom's idle while it
//   is hidden; every hidden level sent to the card once, never a primeStep of the zoom's own);
// - the real levels: bodySet, cellSet and two protSets as the template makes them, in a zoom: a ray on each names its
//   thing, and the tab's words for the thing selected (text with c -1) are the pick's, a crowd's molecule among them;
// - the Zoom tab's parts: zoomOk, zoomSelP (one object, the level's own param), zoomRows, zoomTick and zoomPanelSig (the tab
//   kept up to date at most four times a second while the view glides), the pick's four parts;
// - the template (tools/packages/template-zoom): its data's facts, its levels chained as the story chains them (no fault,
//   two at most), its timeline within the ends and at a scale's pace, its last level as large as its protein's file says,
//   its labels naming its data;
// - the counts (tools/packages/DRAWING.md): the zoom's own draws, the canvas and the bar.
// usage: node tools/engine/test-zoom.mjs   (exits 1 on a failure)
import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';
import { parts } from './parts.mjs';
import { resolve } from './groups.mjs';
import { loadThree, threeRev } from '../lib/three.mjs';   // (three.js stage 1: THREE_REV picks the copy, three-compat.js applied)
const here = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(here, '..', '..');
const require = createRequire(import.meta.url);
const THREE = loadThree(null, threeRev(), ROOT);
const { makeKit } = require(path.join(ROOT, 'tools', 'engine', 'kit.js'));
const K = makeKit(THREE);
let bad = 0, checks = 0;
const ok = (c, m, more) => { checks++; if (!c) { bad++; console.log('FAIL ' + m + (more !== undefined ? ': ' + more : '')); } };
const J = x => JSON.stringify(x);
const near = (a, b, e) => Math.abs(a - b) <= (e === undefined ? 1e-9 : e);

// ---- the parts, as a story takes them: the groups' names in their order (@zoom-data, @zoom, @zoom-pane)
const names = (g, area) => resolve('//#use @' + g, area).text.match(/^\/\/#use .+$/gm).flatMap(l => l.slice(7).trim().split(/\s+/));
const take = (area, list) => { const P = parts(area); return list.map(n => { if (!P.has(n)) throw new Error(`tools/engine/${area}.js has no part ${n}`); return P.get(n); }).join('\n'); };
const N1 = names('zoom-data', 'e1_head'), N2 = names('zoom', 'e2_scene'), N4 = names('zoom-pane', 'e4_explore');
ok(J(N1) === J(['ZOOMK']) && J(N2) === J(['BUILD', 'buildMs', 'buildTurn', 'PRIME', 'primeCheck', 'primeStep', 'zoomKit', 'zoomDraw', 'zoomPrep', 'zoomMake', 'zoomSet'])
  && J(N4) === J(['zoomOk', 'zoomOf', 'zoomSelP', 'zoomPress', 'zoomRows', 'zoomTick', 'zoomPanelSig', 'zoomSig', 'pickWith~6', 'pickPos~6', 'pickText~6', 'choosePick~6']),
'the groups: @zoom-data is ZOOMK; @zoom the build turns, the card\'s priming and the zoom\'s five; @zoom-pane the tab, its keeping up, the pick\'s memo key and its four picks', J([N1, N2, N4]));
const ownE2 = ['zoomKit', 'zoomDraw', 'zoomPrep', 'zoomMake', 'zoomSet'];
// (makeKit given or not: a level's kit of its own, or the story's; env: the story's build turns and card parts, stubbed, and
// its sets, where a check asks for them)
const build = (mk, env = {}) => new Function('THREE', 'K', 'GL', 'makeKit', 'primeCheck', 'primeStep', 'buildMs', 'SET_ORDER', 'const D2R = Math.PI / 180;\n' + take('e1_head', N1) + '\n' + take('e2_scene', ownE2)
  + '\nreturn { ZOOMK, zoomKit, zoomDraw, zoomPrep, zoomMake, zoomSet };')(THREE, K, env.GL || {}, mk, env.primeCheck, env.primeStep, env.buildMs, env.SET_ORDER);
const X = build(makeKit), { ZOOMK } = X;
const NODE = await import('./zoomk.mjs');
ok(NODE.ZOOMK.chain.toString() === ZOOMK.chain.toString() && NODE.ZOOMK.weights.toString() === ZOOMK.weights.toString() && J(NODE.ZOOMK.LABELS) === J(ZOOMK.LABELS),
  'tools/engine/zoomk.mjs runs the same text in Node');

// ---- the scale's words and the bar
const W = [[1.2742e7, '12,700 km'], [1e7, '10,000 km'], [1.8, '1.8 m'], [0.2, '20 cm'], [0.005, '5 mm'], [5e-6, '5 µm'], [2e-5, '20 µm'], [5.5e-8, '55 nm'], [5e-10, '0.5 nm'], [1000, '1 km'], [999.9, '1 km'], [0, '0 m']];
const wbad = W.filter(([m, w]) => ZOOMK.words(m) !== w).map(([m, w]) => `${m}: ${ZOOMK.words(m)}, not ${w}`);
ok(!wbad.length, 'ZOOMK.words: km to nm, three figures, thousands marked', wbad.join('; '));
const LB = ZOOMK.LABELS, LBmin = () => LB[0];
ok(LB.length === 54 && LB.every((m, i) => !i || m > LB[i - 1]) && near(LB[0], 1e-10, 1e-22) && near(LB[53], 5e7, 1e-3)
  && LB.every(m => [1, 2, 5].some(d => near(m / Math.pow(10, Math.floor(Math.log10(m) + 1e-9)), d, 1e-9))),
'ZOOMK.LABELS: 54 round lengths, 1, 2 and 5 of each power of ten from 0.1 nm to 50,000 km, rising', LB.length);
const BR = {}, barBad = [];
for (let z = -9.5; z <= 7.7; z += 0.037) {
  const w = Math.pow(10, z), r = ZOOMK.bar(w, 0.45, BR);
  if (r !== BR || !(r.m <= 0.45 * w * (1 + 1e-9)) || !(r.m > 0.45 * w / 2.5 - 1e-12) || !near(r.k, r.m / w, 1e-12) || LB[r.slot] !== r.m) barBad.push(z.toFixed(2));
}
ok(!barBad.length, 'ZOOMK.bar: the longest round length within its share of the view (more than 0.4 of it), its share k and its slot, into the given object', barBad.slice(0, 6).join(' '));

// ---- the chain: its refusals, each naming the level
const L3 = () => [
  { key: 'earth', size: 1.2742e7, unit: 6.371e6, globe: true, canvas: '#3c5a3e', out: [1.8, 2.4] },
  { key: 'body', size: 1.8, unit: 1, place: [48.2, 16.4], origin: [0, -0.93, 0], focus: [0, 0, 0], canvas: '#7a3428' },
  { key: 'cell', size: 2e-5, unit: 1e-5, at: [-0.05, 0.2, 0.03], canvas: '#183a44' },
  { key: 'prot', size: 5.5e-8, unit: 5.5e-8 / 1.2, at: [0.55, 0.15, 0.35] },
];
const F0 = ZOOMK.chain(L3());
ok(!F0.err.length && F0.n === 4 && near(F0.zMax, Math.log10(1.2742e7) + 0.6) && near(F0.zMin, Math.log10(5.5e-8) - 0.4) && F0.ref === 1 && J(F0.tilt) === J([[5.5, 90], [2, 0]]),
  'ZOOMK.chain: four levels, the ends 0.6 above and 0.4 below, the first level no globe upright, a globe zoom\'s tilt', F0.err.join('; '));
const rg = ZOOMK.range(L3(), {});
ok(near(rg[0], F0.zMin) && near(rg[1], F0.zMax) && J(ZOOMK.range(L3(), { above: 1, below: 2 }).map(v => +v.toFixed(6))) === J([+(Math.log10(5.5e-8) - 2).toFixed(6), +(Math.log10(1.2742e7) + 1).toFixed(6)]),
  'ZOOMK.range: the chain\'s ends from the sizes alone (above, below)');
const refuse = (f, re, m) => { const L = L3(); f(L); const e = ZOOMK.chain(L.filter(Boolean), L.opt || {}).err.join('; '); ok(re.test(e), m, e || 'no fault'); };
refuse(L => L.splice(1), /two levels at least/, 'refused: one level');
refuse(L => { L[2].key = 'Cell'; }, /level 2: its key Cell/, 'refused: a key that is no name');
refuse(L => { L[3].key = 'cell'; }, /the key cell twice/, 'refused: a key twice');
refuse(L => { L[2].unit = 0; }, /cell: size and unit, in metres, above 0/, 'refused: a unit of 0');
refuse(L => { L[2].size = 0.5; }, /cell: a decade smaller than body at least/, 'refused: a level less than a decade below the one before');
refuse(L => { delete L[1].place; }, /body: on the globe earth, place is \[lat, lon\]/, 'refused: a level on a globe without its place');
refuse(L => { L[1].at = [0, 0, 0]; }, /body: on a globe, place, not at/, 'refused: at on a globe');
refuse(L => { L[2].place = [1, 2]; }, /cell: place is for a level on a globe/, 'refused: place where the level before is no globe');
refuse(L => { L[3].at = [1, 2]; }, /prot: at is three numbers/, 'refused: a point of two numbers');
refuse(L => { L[2].canvas = 'blue'; }, /cell: canvas is a colour/, 'refused: a canvas that is no colour');
refuse(L => { L[2].in = [1, -1]; }, /cell: in is \[from, to\]/, 'refused: a window backwards');
refuse(L => { L[2].size = 2e-2; L[2].unit = 1e-2; L[3].size = 2e-3; L[3].unit = 1e-3; }, /prot: comes in before body has gone \(three levels drawn at once\)/, 'refused: three levels drawn at once');
refuse(L => { delete L[1].canvas; }, /body: nothing is drawn between .* across: give it a canvas/, 'refused: a gap with nothing drawn and no canvas');
refuse(L => { L.opt = { tilt: [[2, 0], [5, 90]] }; }, /tilt is \[\[Z, degrees\]/, 'refused: a tilt not from the largest Z down');
refuse(L => { L.push({ key: 'atom', size: 2e-10, unit: 1e-10, at: [0, 0, 0] }); L[3].size = 5e-9; L[3].unit = 5e-9; }, /atom: the view at the slider's end, 0\.0\d+ nm across, is under what the scale bar names \(0\.222 nm at the least\)/,
  'refused: a last level so small that the slider\'s end is under what the scale bar names (its bar would outgrow its plate)');
const FB = ZOOMK.chain(L3(), { below: 2.5 }), barK = [];
if (FB.err.length) for (let z = F0.zMax; z >= Math.log10(LBmin()) - 0.5; z -= 0.01) { const r = ZOOMK.bar(Math.pow(10, z), ZOOMK.BARF, {}); if (Math.pow(10, z) * ZOOMK.BARF >= LBmin() && r.k > ZOOMK.BARF + 1e-9) barK.push(z.toFixed(2)); }
ok(FB.err.length === 1 && /prot: the view at the slider's end/.test(FB.err[0]) && !barK.length && ZOOMK.BARF === 0.45,
  'every view a chain allows has its bar within BARF of the view (0.45): the chain refuses a lower end under 0.22 nm', FB.err.join('; ') + ' ' + barK.slice(0, 4).join(' '));

// ---- the weights: two levels at most, continuous, the canvas between
const drawnBad = [], jump = [], canvasBad = [];
for (const xr of [false, true]) {
  let prev = null;
  for (let z = F0.zMax; z >= F0.zMin; z -= 0.005) {
    ZOOMK.weights(z, xr, F0);
    const w = Array.from(F0.w), on = w.filter(x => x > 0).length;
    if (on > 2) drawnBad.push(`${xr ? 'xr' : 'page'} ${z.toFixed(2)}: ${on}`);
    if (prev && w.some((x, i) => Math.abs(x - prev[i]) > 0.03)) jump.push(z.toFixed(2));
    for (let i = 0; i < F0.n - 1; i++) if (F0.c[i] > 1e-9 && !(F0.ow[i] < 1 && F0.iw[i + 1] < 1)) canvasBad.push(z.toFixed(2));
    const top = w.reduce((b, x, i) => (x > (b < 0 ? 0 : w[b]) + 1e-9 ? i : b), -1);
    if (F0.top !== top) canvasBad.push('top ' + z.toFixed(2));
    prev = w;
  }
}
ok(!drawnBad.length, 'ZOOMK.weights: at most two levels drawn at every view, page and headset', drawnBad.slice(0, 4).join('; '));
ok(!jump.length, 'ZOOMK.weights: each weight continuous in Z (no step over 0.03 in 0.005)', jump.slice(0, 4).join(' '));
ok(!canvasBad.length, 'ZOOMK.weights: the canvas only where a level is going and the next not yet whole; top the largest on show', canvasBad.slice(0, 4).join(' '));
ZOOMK.weights(F0.zMax, false, F0);
const wTop = Array.from(F0.w);
ZOOMK.weights(F0.zMin, false, F0);
ok(wTop[0] === 1 && wTop.slice(1).every(x => x === 0) && F0.w[3] === 1 && F0.w.slice(0, 3).every(x => x === 0), 'at the ends the first level alone, then the last alone');
ZOOMK.weights(4.2, false, F0);
const pageW = F0.w[0];
ZOOMK.weights(4.2, true, F0);
ok(pageW === F0.w[0] && F0.c[0] > 0.99, 'a level with its own out (the globe) keeps it in the headset too; between the globe and the body only the canvas');
ZOOMK.weights(-5, false, F0);
const pw = F0.w[2];
ZOOMK.weights(-5, true, F0);
ok(F0.w[2] < pw, 'in a headset a level goes sooner (its outXR window, before it reaches a wearer\'s head)', `${F0.w[2]} against ${pw}`);

// ---- the frames: one place for a point in every level, the focus at the middle
const F = ZOOMK.chain(L3()), frBad = [], focusBad = [], moveBad = [], a = [0, 0, 0], b = [0, 0, 0], c = [0, 0, 0];
let last = null;
for (let z = F.zMax; z >= F.zMin; z -= 0.01) {
  ZOOMK.frames(z, F);
  for (let i = 0; i + 1 < F.n; i++) {
    const p = [0.3, -0.2, 0.1];
    ZOOMK.up(F, i, p, 0, b, 0);
    ZOOMK.toRoot(F, i + 1, p, a); ZOOMK.toRoot(F, i, b, c);
    const e = Math.hypot(a[0] - c[0], a[1] - c[1], a[2] - c[2]) / Math.max(1e-12, F.s[i + 1]);
    if (e > 1e-6) frBad.push(`${z.toFixed(2)} ${F.L[i + 1].key}: ${e}`);
    ZOOMK.down(F, i, b, 0, c, 0);
    if (Math.hypot(c[0] - p[0], c[1] - p[1], c[2] - p[2]) > 1e-6) frBad.push(`down ${z.toFixed(2)} ${F.L[i + 1].key}`);
  }
  for (let i = 0; i < F.n; i++) {
    if (F.s[i] > 1e6 || F.s[i] < 1e-6) continue;
    ZOOMK.toRoot(F, i, [F.G[3 * i], F.G[3 * i + 1], F.G[3 * i + 2]], a);
    if (Math.hypot(a[0], a[1], a[2]) > 1e-6) focusBad.push(`${z.toFixed(2)} ${F.L[i].key}`);
  }
  const g = Array.from(F.G);
  if (last) for (let i = 0; i < F.n; i++) {
    const d = Math.hypot(g[3 * i] - last[3 * i], g[3 * i + 1] - last[3 * i + 1], g[3 * i + 2] - last[3 * i + 2]);
    if (d * F.s[i] > 0.02) moveBad.push(`${z.toFixed(2)} ${F.L[i].key}: ${(d * F.s[i]).toFixed(3)}`);
  }
  last = g;
}
ok(!frBad.length, 'ZOOMK.frames: a point of a level at the same place in the root read in the level before (up, toRoot), and back (down)', frBad.slice(0, 4).join('; '));
ok(!focusBad.length, 'ZOOMK.frames: the focus at the root\'s middle at every view, in every level drawn at a sane scale', focusBad.slice(0, 4).join('; '));
ok(!moveBad.length, 'ZOOMK.frames: the focus pans smoothly on the screen (under 0.02 root units, 1 % of the view, for 0.01 of Z: no late swerve)', moveBad.slice(0, 4).join('; '));
ok(F.L.every((o, i) => { const h = ZOOMK.home(F, i); return h >= F.zMin && h <= F.zMax && near(h, Math.min(F.zMax, Math.max(F.zMin, o.L + 0.2))); }), 'ZOOMK.home: a level a little under the view, within the ends');
ok(near(ZOOMK.tilt(9, F.tilt), 90) && near(ZOOMK.tilt(0, F.tilt), 0) && ZOOMK.tilt(3.75, F.tilt) > 0 && ZOOMK.tilt(3.75, F.tilt) < 90, 'ZOOMK.tilt: down on the place above, upright below, eased between');

// ---- the pace and the glide
const ev = [{ t: 1, on: 'z_z', what: 'ramp', dur: 21, from: 7.4, to: 0.6 }, { t: 30, on: 'z_z', what: 'ramp', dur: 2, from: 0.6, to: -4 }, { t: 40, on: 'z_z', what: 'jump', from: 0, to: 9 },
  { t: 50, on: 'other', what: 'ramp', dur: 1, from: 0, to: 100 }, { t: 60, on: 'z_z', what: 'ramp', dur: 3, from: '$a', to: 0 }];
const pc = ZOOMK.pace(ev, 'z_z', undefined, { a: 5 });
ok(pc.length === 2 && pc[0].t === 30 && near(pc[0].peak, 3.45, 1e-3) && pc[1].t === 60, 'ZOOMK.pace: the ramps of the param over half a decade a second at their peak ($ values read), no jump, no other param', J(pc));
const glBad = [];
for (const [z0, want] of [[-8, 0.5], [7, -7], [0, 0.05], [3, 3]]) {
  const g = { z: z0, v: 0 }, dt = 1 / 72;
  let t = 0, prev = z0;
  while (g.z !== want && t < 60) { ZOOMK.glide(g, want, dt); t += dt; if (Math.abs(g.z - prev) > ZOOMK.RATE.glide * dt + 1e-12 || (want - g.z) * (want - z0) < 0) glBad.push(`${z0} to ${want} at ${t.toFixed(2)}`); prev = g.z; }
  const tMin = Math.abs(want - z0) / ZOOMK.RATE.glide;
  if (g.z !== want || t > tMin + 3) glBad.push(`${z0} to ${want}: ${t.toFixed(1)} s (${tMin.toFixed(1)} at the rate)`);
}
ok(!glBad.length && ZOOMK.RATE.glide === 0.6, 'ZOOMK.glide: never past its target, never over RATE.glide (dive\'s 0.6 decades a second), there within 3 s of the rate\'s time', glBad.slice(0, 4).join('; '));

// ---- the set: zoomSet on made-up levels
const made = { n: 0 }, upd = {};
const fake = (key, extra) => k => {
  made.n++;
  const s = k.newSet(key), m = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial());
  s.group.add(m);
  return Object.assign(s, { params: { [key + '_a']: 1, [key + '_x']: 0, [key + '_sel']: -1 }, anchors: { tip: [0, 0.5, 0], mid: () => [0.1, 0.2, 0.3] }, labels: [{ at: 'tip', html: key }],
    update(S) { upd[key] = (upd[key] || 0) + 1; s.lastX = S[key + '_x']; }, explore: () => ({ [key + '_x']: 1, [key + '_sel']: 5 }), kitOf: k,
    // (a pick of its own, in zoomv's form: a thing 2 where the ray says so, its words, its place, its memo key, what it selects)
    pickv: { hit: rc => (rc.hitMe ? { it: 2, c: 0 } : null), text: it => [key + ' ' + it, 'words'], pos: () => [0, 0.5, 0], sig: out => { out.push(key); }, sel: it => it >= 0 } }, extra || {});
};
const ZL = () => ({ levels: [
  { name: 'Earth', size: 1.2742e7, unit: 6.371e6, globe: true, canvas: '#3c5a3e', out: [1.8, 2.4], make: fake('ea') },
  { name: 'Body', size: 1.8, unit: 1, place: [48.2, 16.4], origin: [0, -0.93, 0], focus: 'mid', canvas: '#7a3428', make: fake('bo'), prep: ms => { made.prep = (made.prep || 0) + 1; made.ms = ms; return made.prep >= 2; } },
  { name: 'Cell', size: 2e-5, unit: s => (s.key === 'ce' ? 1e-5 : NaN), at: 'tip', canvas: '#183a44', make: fake('ce') },
  { name: 'Proteins', size: 5.5e-8, unit: 5.5e-8 / 1.2, at: [0.55, 0.15, 0.35], explore: { pr_x: 7 }, make: fake('pr') },
] });
const O = ZL(), stp = [];
for (let i = 0; i < 12 && !(stp.length && stp[stp.length - 1]); i++) stp.push(X.zoomPrep(O, 25));
ok(J(stp) === J([false, false, false, false, false, true]) && made.prep === 2 && made.ms === 25 && O.made.sets.length === 4 && made.n === 4,
  'zoomPrep: a level\'s prep a call at a time until true, then its set in a call of its own; true once every level is made', J(stp));
ok(O.made.sets.every(s => s.kit && s.kit !== K && s.kit.U.uTime === K.U.uTime), 'zoomMake: each level made with a kit of its own (zoomKit), sharing the story\'s clock');
const S = X.zoomSet(K, O, 'zm'), V = S.zoomv;
ok(made.n === 4 && V.F.L[2].unit === 1e-5 && near(V.F.L[2].at[1], 0.5) && J(V.F.L[1].f) === J([0.1, 0.2, 0.3]),
  'zoomSet: the levels its prep made, no second making; a unit given as a function of its made set, at and focus by an anchor\'s name');
ok(J(Object.keys(S.params)) === J(['zm_z', 'zm_ruler', 'zm_canvas', 'zm_glide', 'ea_x', 'ea_sel', 'bo_x', 'bo_sel', 'ce_x', 'ce_sel', 'pr_x', 'pr_sel']) && near(S.params.zm_z, V.F.L[0].L + 0.2),
  'zoomSet\'s params: the view\'s size (home of the first level), the bar, the canvas, the glide, then every level\'s but its fade', J(Object.keys(S.params)));
const holders = () => S.group.children[0].children.map(h => h.position.toArray().concat(h.scale.x, h.quaternion.toArray()).map(v => +v.toPrecision(10)));
const state = () => J({ h: holders(), r: S.group.children[0].rotation.x, a: V.sets.map(s => +s.uA.value.toFixed(9)), v: V.sets.map(s => s.group.visible),
  cv: S.group.children[1].visible ? [S.group.children[1].material.uniforms.uA.value, S.group.children[1].material.uniforms.uU.value] : 0,
  rl: [S.group.children[2].visible, S.group.children[2].material.uniforms.uBar.value], an: ['centre', 'focus', 'bo.tip', 'ce.mid', 'pr.tip'].map(n => { const q = S.anchors[n]; return (typeof q === 'function' ? q() : q).map(v => +v.toPrecision(9)); }) });
const SS = z => Object.assign({}, S.params, { zm_z: z });
const zs = [7.7, 6.3, 4.2, 2.6, 1.1, 0.4, -0.5, -1.9, -3.2, -4.4, -5.6, -6.6, -7.1, -7.6];
const first = zs.map(z => { S.update(SS(z), 0, 0.016); return state(); });
const order = zs.map((z, i) => i).sort((p, q) => ((p * 7) % 5) - ((q * 7) % 5) || p - q);
const again = new Array(zs.length);
for (const i of order) { S.update(SS(zs[i] + 3), 0, 0.016); S.update(SS(zs[i]), 0, 0.016); again[i] = state(); }
ok(zs.every((z, i) => first[i] === again[i]), 'zoomSet.update(S, t) seekable: the same view gives the same holders, alphas, canvas, bar and anchors whatever came before',
  zs.filter((z, i) => first[i] !== again[i]).join(' '));
const visBad = [], hidBad = [];
for (let z = 7.7; z >= -7.7; z -= 0.05) {
  for (const k in upd) upd[k] = 0;
  S.update(SS(z), 0, 0.016);
  if (V.sets.filter(s => s.group.visible).length > 2) visBad.push(z.toFixed(2));
  V.sets.forEach((s, i) => { if (!s.group.visible && upd[s.key]) hidBad.push(`${z.toFixed(2)} ${s.key}`); if (s.group.visible && !upd[s.key]) hidBad.push(`not ${z.toFixed(2)} ${s.key}`); });
}
ok(!visBad.length, 'zoomSet: two levels at most visible at every view', visBad.slice(0, 4).join(' '));
ok(!hidBad.length, 'zoomSet: a hidden level not updated, a shown one updated', hidBad.slice(0, 4).join(' '));
S.update(SS(0.5), 0, 0.016);
const lb = S.labels.find(l => l.at === 'bo.tip'), lc = S.labels.find(l => l.at === 'ce.tip');
ok(S.labels.length === 4 && lb && lc && lb.alpha({}) === 1 && lc.alpha({}) === 0 && typeof S.anchors['bo.tip'] === 'function' && S.anchors['bo.tip']() === S.anchors['bo.tip'](),
  'zoomSet\'s labels: each level\'s, at <level>.<anchor>, faded with it; its anchors each its own array');
S.update(Object.assign(SS(0.5), { zm_ruler: 0, zm_canvas: 0 }), 0, 0.016);
const rOff = !S.group.children[2].visible;
S.update(SS(4.2), 0, 0.016);
const cOn = S.group.children[1].visible && S.group.children[1].material.uniforms.uCol.value.getHexString() === '3c5a3e';
S.update(Object.assign(SS(4.2), { zm_canvas: 0 }), 0, 0.016);
ok(rOff && cOn && !S.group.children[1].visible, 'zoomSet: the bar off at zm_ruler 0; the canvas in the going level\'s colour between the globe and the body, off at zm_canvas 0');
ok(J(S.explore({})) === J({ zm_glide: 1, ea_x: 1, ea_sel: 5, bo_x: 1, bo_sel: 5, ce_x: 1, ce_sel: 5, pr_x: 7, pr_sel: 5 }) && S.explore({}) === S.explore({ t: 1 }),
  'zoomSet.explore: the glide, each level\'s explore, a level\'s own explore last; one answer kept (no object a frame)', J(S.explore({})));
// (explore mode's glide: the first frame at the value, then towards a new one at a scale's pace)
const G0 = Object.assign(SS(-5), { zm_glide: 1 });
S.update(G0, 0, 0.016);
S.update(Object.assign({}, G0, { zm_z: 0 }), 0, 0.5);
const g1 = V.now();
S.update(Object.assign({}, G0, { zm_z: 0 }), 0, 0.5);
const g2 = V.now();
S.update(Object.assign({}, G0, { zm_z: 0, zm_glide: 0 }), 0, 0.016);
ok(g1 > -5 && g1 - -5 <= ZOOMK.RATE.glide * 0.5 + 1e-9 && g2 > g1 && V.now() === 0, 'zoomSet in explore mode glides at a scale\'s pace (zm_glide 1); the story\'s 0 is the param exactly', `${g1} ${g2} ${V.now()}`);
ok(V.n === 4 && J(V.levels.map(o => o.key)) === J(['ea', 'bo', 'ce', 'pr']) && V.sel(1) === 'bo_sel' && V.hit({}) === null && J(V.hit({ hitMe: 1 })) === J({ lv: 1, it: 2, c: 0 })
  && V.canSel(1, 2) && !V.canSel(1, -1) && J(V.text(1, 3)) === J(['bo 3', 'words']) && V.words() === ZOOMK.words(1) && J(Object.keys(V.stats())) === J(['z', 'w', 'top', 'canvas', 'ruler']),
'zoomv: levels, the selection param, the pick of the largest level on show (a level\'s pickv), its words, what it selects, the view\'s words and stats');
const pq = V.pos(1, 2, 0), pr = S.anchors['bo.tip']();
ok(pq && pq.every((v, i) => near(v, pr[i], 1e-9)), 'zoomv.pos: a thing\'s place in the set\'s frame where its level stands now (tilt and all), as its anchor', J([pq, pr]));
const sig = [];
ok(V.sig(sig) !== false && J(sig.slice(1)) === J([1, 'bo']), 'zoomv.sig: the view, the largest level, then that level\'s own memo key', J(sig));
S.update(SS(4.2), 0, 0.016);
const sig2 = [];
ok(V.hit({ hitMe: 1 }) === null && V.sig(sig2) === false, 'zoomv: no pick and no memo key (test the ray) where only the canvas shows');
S.update(SS(0), 0, 0.016);
const throwsZ = (o, re, m) => { try { X.zoomSet(K, o, 'zz'); ok(false, m, 'no throw'); } catch (e) { ok(re.test(e.message), m, e.message); } };
const O2 = ZL(); O2.levels[2].at = 'nowhere';
throwsZ(O2, /zoom: ce: bo has no anchor nowhere/, 'zoomSet refuses an anchor the level before does not have');
const O3 = ZL(); O3.levels[3].size = 1e-5;
throwsZ(O3, /zoom: .*pr: a decade smaller than ce/, 'zoomSet refuses a chain with a fault, naming it');
const X0 = build(undefined), O4 = ZL(), S4 = X0.zoomSet(K, O4, 'zk');
ok(S4.zoomv.sets.every(s => s.kitOf === K) && !!S4.zoomv, 'zoomSet without a prep (a test, the set harness) makes each level at once, with the story\'s kit where there is no makeKit');
let disposed = 0;
S4.zoomv.sets.forEach(s => { s.dispose = () => disposed++; });
S4.dispose();
ok(disposed === 4, 'zoomSet.dispose disposes every level');
// (the bar's labels, on a page: made once on a canvas, freed on the card by the zoom's dispose, made again by a later ruler)
globalThis.document = { createElement: () => ({ width: 0, height: 0, getContext: () => ({ fillText() {} }) }) };
try {
  const XD = build(makeKit), SD = XD.zoomSet(K, ZL(), 'zd'), t1 = SD.group.children[2].material.uniforms.uMap.value;
  let freed = 0;
  if (t1) t1.addEventListener('dispose', () => freed++);
  SD.dispose();
  const t2 = XD.zoomDraw.ruler(SD).material.uniforms.uMap.value;
  ok(!!t1 && t1.isTexture && freed === 1 && !!t2 && t2 !== t1, 'zoomSet.dispose frees the bar\'s labels on the card (zoomDraw.drop); a later ruler makes them again', `${!!t1} ${freed} ${t2 !== t1}`);
} finally { delete globalThis.document; }

// ---- the build turns and the card: one slice a frame between the hidden levels that build in slices (buildMs), none beside
// another set of the story still building, the zoom's idle serving updateSets' turn while it is hidden; every hidden level
// sent to the card once (primeCheck), however far from the view; never a primeStep of the zoom's own (updateSets~3's)
const BT = { calls: [], primed: [], steps: 0 }, other = { idle: () => true, buildPend: true }, work = { ce: 3, pr: 2 };
const envT = { primeCheck: s => { if (!s.primed) { s.primed = true; BT.primed.push(s.key); } }, primeStep: () => { BT.steps++; }, buildMs: () => 1.5, SET_ORDER: ['zt', 'other'], GL: { sets: { other } } };
const XT = build(makeKit, envT), OT = ZL();
const slicer = key => ({ idle(dt, ms) { BT.calls.push([key, ms]); if (ms > 0) work[key]--; return work[key] > 0; } });
OT.levels[2].make = fake('ce', slicer('ce')); OT.levels[3].make = fake('pr', slicer('pr'));
const ST = XT.zoomSet(K, OT, 'zt'), ZT = Object.assign({}, ST.params, { zt_z: 7.2 });
envT.GL.sets.zt = ST;
ST.update(ZT, 0, 0.016);
ok(!BT.calls.length && J(BT.primed) === J(['bo', 'ce', 'pr']), 'the zoom\'s hidden levels: none built beside another set still building; each sent to the card at once, however far from the view', J([BT.calls, BT.primed]));
other.buildPend = false;
const idle1 = ST.idle(0.016, 4), c1 = J(BT.calls);
BT.calls = [];
let most1 = 0, frames = 0;
while ((work.ce > 0 || work.pr > 0) && frames < 20) { BT.calls = []; ST.update(ZT, 0, 0.016); most1 = Math.max(most1, BT.calls.filter(c => c[1] > 0).length); if (BT.calls.some(c => c[1] > 0 && c[1] !== 1.5)) most1 = 99; frames++; }
ok(idle1 === true && c1 === J([['ce', 4], ['pr', 0]]) && most1 === 1 && work.ce === 0 && work.pr === 0 && ST.idle(0, 0) === false && BT.steps === 0 && J(BT.primed) === J(['bo', 'ce', 'pr']),
  'the build turns: the zoom\'s idle gives updateSets\' ms to one level, the others asked only; in its update one slice a frame (buildMs) by turns until none has work; no primeStep of its own',
  J({ idle1, c1, most1, work, frames, steps: BT.steps }));

// ---- the warm (S4's warm, 9 December 2026): every level's materials, their alternates (userData.alt) and its textures on
// the card before its weight rises, the view going in or out, on a page or in a headset (the real PRIME, primeCheck and
// primeStep on a stand-in renderer, primeStep once a frame as updateSets~3 calls it); one level queued a frame, each once; a
// material compiled as its object draws it, its own put back; primeCheck's draw with the scene's lights, the scene left as
// it was; each level's labels made ahead (warm) before it shows; the story's timed labels on the zoom ahead (labelsAhead);
// warm: 0 none of it (the check's own control: then a level's first frame on show compiles and sends)
const warmRun = (dir, headset, opt = {}) => {
  const props = new WeakMap(), PP = { get: o => { let v = props.get(o); if (!v) props.set(o, v = {}); return v; } };
  const sl = new THREE.Scene(), light = new THREE.DirectionalLight(), own = [], bad = [];
  sl.add(light);
  const draws = [];
  const R = { properties: PP, xr: { enabled: false, isPresenting: !!headset }, outputEncoding: THREE.LinearEncoding, autoClear: true,
    compile(sc) { sc.traverse(o => { for (const m of [].concat(o.material || [])) PP.get(m).currentProgram = PP.get(m).currentProgram || {}; }); },
    initTexture(t) { PP.get(t).__version = t.version; }, getRenderTarget: () => null, setRenderTarget() {},
    render(sc) { draws.push(sc.children.filter(c => c.isLight).length); } };
  const XW = new Function('THREE', 'K', 'GL', 'makeKit', 'buildMs', 'SET_ORDER', 'const D2R = Math.PI / 180;\n' + take('e1_head', N1) + '\n'
    + take('e2_scene', ['PRIME', 'primeCheck', 'primeStep', ...ownE2]) + '\nreturn { PRIME, primeStep, zoomSet };')(THREE, K, { renderer: R, scene: sl, camera: new THREE.PerspectiveCamera() }, makeKit, () => 1.5, ['zw']);
  // (each level: the made-up one, a mesh with a small picture (primeCheck sends only large ones) and an alternate; the cell
  // an instanced mesh too, its program had at the load as LOAD's warm gives it: primeCheck's draw)
  const lv = key => k => {
    const s = fake(key)(k), t = new THREE.Texture({ width: 64, height: 64 }), me = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ map: t }));
    t.needsUpdate = true; me.userData.alt = [new THREE.MeshBasicMaterial({ color: 0xff0000 })]; s.group.add(me); own.push([me, me.material]);
    if (key === 'ce') { const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial(), 4); PP.get(im.material).currentProgram = {}; s.group.add(im); own.push([im, im.material]); }
    return s;
  };
  const OW = Object.assign(ZL(), opt), keys = ['ea', 'bo', 'ce', 'pr'];
  OW.levels.forEach((L, i) => { L.make = lv(keys[i]); });
  const ZS = XW.zoomSet(K, OW, 'zw'), F = ZS.zoomv.F, n = F.n, SW = Object.assign({}, ZS.params), sets = ZS.zoomv.sets;
  let frame = 0;
  const calls = [], pw = XW.PRIME.warm;
  XW.PRIME.warm = function (root) { calls.push([frame, sets.findIndex(s => s.group === root)]); return pw.call(this, root); };
  const mats = i => { const out = []; sets[i].group.traverse(o => { if (o.material) out.push(...[].concat(o.material), ...((o.userData && o.userData.alt) || [])); }); return out; };
  const ready = i => mats(i).every(m => PP.get(m).currentProgram && (!m.map || PP.get(m.map).__version === m.map.version));
  const fw = new Array(n).fill(-1), fr = new Array(n).fill(-1), fl = new Array(n).fill(-1);
  const z0 = dir < 0 ? F.zMax : F.zMin, z1 = dir < 0 ? F.zMin : F.zMax;
  for (let z = z0; dir < 0 ? z >= z1 : z <= z1; z += dir * 0.01, frame++) {   // (a decade in 100 frames: about a scale's pace)
    SW.zw_z = z;
    ZS.update(SW, 0, 1 / 90);
    XW.primeStep(1 / 90);
    for (let i = 0; i < n; i++) {
      if (fr[i] < 0 && ready(i)) fr[i] = frame;
      if (fl[i] < 0 && ZS.labels.some(L => L.at.startsWith(keys[i] + '.') && L.warm())) fl[i] = frame;
      if (fw[i] < 0 && F.w[i] > 0.003) fw[i] = frame;
    }
  }
  for (let i = 0; i < n; i++) {
    if (fw[i] === 0) continue;   // (on show at the first frame: LOAD's warm, not the ramp's)
    if (!(fr[i] >= 0 && fr[i] < fw[i])) bad.push(`${keys[i]}: on the card at frame ${fr[i]}, on show at ${fw[i]}`);
    if (!(fl[i] >= 0 && fl[i] < fw[i])) bad.push(`${keys[i]}: labels made ahead from frame ${fl[i]}, on show at ${fw[i]}`);
  }
  const lvc = calls.filter(c => c[1] >= 0), perFrame = {};
  for (const c of lvc) perFrame[c[0]] = (perFrame[c[0]] || 0) + 1;
  if (Object.values(perFrame).some(v => v > 1)) bad.push('two levels queued in one frame');
  if (new Set(lvc.map(c => c[1])).size !== lvc.length) bad.push('a level queued twice');
  if (own.some(([o, m]) => o.material !== m)) bad.push('a material not put back');
  if (draws.length !== 1 || draws[0] !== 1 || XW.PRIME.sc.children.length || light.parent !== sl) bad.push(`primeCheck's draw: ${J(draws)} lights, ${XW.PRIME.sc.children.length} left in its scene`);
  if (ZS.labelsAhead !== true) bad.push('labelsAhead not set');
  return { bad, fw, fr, fl, calls: lvc.length, left: XW.PRIME.q.length };
};
const WR = [warmRun(-1, false), warmRun(-1, true), warmRun(1, false)], W0 = warmRun(-1, false, { warm: 0 });
ok(WR.every(r => !r.bad.length && r.calls === 4 && r.left === 0),
  'the warm: every level\'s materials, alternates and pictures on the card, and its labels made ahead, before its weight rises (going in on a page and in a headset, going out); one level queued a frame, each once (the one on show at the first frame too); materials put back; primeCheck\'s draw with the scene\'s lights',
  J(WR.map(r => [r.bad, r.fw, r.fr, r.fl, r.calls, r.left])));
ok(W0.calls === 0 && W0.bad.filter(b => /on the card/.test(b)).length === 3 && W0.bad.includes('labelsAhead not set'),
  'the warm: warm 0 does none of it (a hidden level\'s first frame on show then compiles and sends: what the check above would see)', J(W0.bad));
// (a queued material's link waits for a frame not already 4 ms into its work, counted from the frame's own time, lastNow:
// put back at the end of the queue, a picture behind it sent meanwhile, at most 30 times, then compiled anyway; with no
// frame time (0, or none at all as above) at once)
const linkWait = since => {
  const props = new WeakMap(), PP = { get: o => { let v = props.get(o); if (!v) props.set(o, v = {}); return v; } }, log = [];
  const R = { properties: PP, xr: { enabled: false, isPresenting: true }, outputEncoding: THREE.LinearEncoding, autoClear: true,
    compile(sc) { sc.traverse(o => { for (const m of [].concat(o.material || [])) { PP.get(m).currentProgram = {}; log.push('link'); } }); },
    initTexture(t) { PP.get(t).__version = t.version; log.push('picture'); }, getRenderTarget: () => null, setRenderTarget() {}, render() {} };
  const lastNow = since === null ? 0 : performance.now() - since;
  const XL = new Function('THREE', 'GL', 'lastNow', take('e2_scene', ['PRIME', 'primeStep']) + '\nreturn { PRIME, primeStep };')(THREE, { renderer: R, scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera() }, lastNow);
  const me = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial()), alt = new THREE.MeshBasicMaterial(), t = new THREE.Texture({ width: 8, height: 8 });
  t.needsUpdate = true; XL.PRIME.q.push({ o: me, m: alt }, t);
  let f = 0;
  for (; f < 40 && !PP.get(alt).currentProgram; f++) XL.primeStep(1 / 120);
  return { f, log: log.slice(0, 2), left: XL.PRIME.q.length, back: me.material !== alt };
};
const LW = [linkWait(null), linkWait(10)];
ok(LW[0].f === 1 && J(LW[0].log) === J(['link']) && LW[1].f === 32 && J(LW[1].log) === J(['picture', 'link']) && LW[1].left === 0 && LW.every(r => r.back),
  'the warm: a material\'s link waits for a frame not already 4 ms into its work (put back at the end of the queue, the picture behind it sent first; at most 30 times, then compiled anyway); with no frame time at once', J(LW));

// ---- the real levels: bodySet, cellSet and two protSets as the template makes them (its options, sets/zoom.js), in a zoom
// with its levels' own parts: a ray on each names its thing, and the words the tab gives the thing selected (text with
// c -1: zoomRows) are the pick's (the adapters of bodyv, cellv and protv; a crowd's molecule by its kind)
const TPLZ = path.join(ROOT, 'tools', 'packages', 'template-zoom');
const zc = vm.createContext({ SETS: {}, globeOptions: o => o });
vm.runInContext(fs.readFileSync(path.join(TPLZ, 'sets', 'data.js'), 'utf8') + '\n' + fs.readFileSync(path.join(TPLZ, 'sets', 'zoom.js'), 'utf8') + '\nthis.Z = ZOOM; this.O = { body: BODY, cell: CELL, prot: PROT, mol: MOL };', zc);
const realE2 = [...new Set(['DRAW', ...names('cell', 'e2_scene'), ...names('prot', 'e2_scene'), ...names('body', 'e2_scene'), ...ownE2])];
const XR3 = new Function('THREE', 'K', 'GL', 'pkgUrl', 'makeKit', 'const D2R = Math.PI / 180;\n' + take('e1_head', ['BODYK', 'ORGANK', 'CELLK', 'PROTK', ...N1]) + '\n' + take('e2_scene', realE2)
  + '\nreturn { PROTK, MOLS, molParse, bodySet, cellSet, protSet, zoomSet };')(THREE, K, { camera: new THREE.PerspectiveCamera(32, 1.6, 0.01, 400) }, f => f, makeKit);
for (const p of XR3.PROTK.parse(zc.Z.levels && vm.runInContext('YOURKEY_DATA.proteins', zc))) {
  const b = fs.readFileSync(path.join(ROOT, 'packages', 'ppicell', 'models', p.key + '.mol'));
  XR3.MOLS.m[p.key] = Object.assign(XR3.molParse(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)), { pend: false });
}
const mk3 = { Body: k => XR3.bodySet(k, zc.O.body, 'body'), Cell: k => XR3.cellSet(k, zc.O.cell, 'cell'), Proteins: k => XR3.protSet(k, zc.O.prot, 'prot'), 'One protein': k => XR3.protSet(k, zc.O.mol, 'mol') };
const LR = zc.Z.levels.slice(1).map(d => Object.assign({}, d, { prep: undefined, place: undefined, make: mk3[d.name] }));
const SR = XR3.zoomSet(K, { levels: LR, above: 0.6, below: 0.6 }, 'zr'), VR = SR.zoomv, EXR = Object.assign({}, SR.explore({ t: 0 }));
const rr = new THREE.Raycaster(), realBad = [], realSeen = [];
for (let lv = 0; lv < VR.n; lv++) {
  SR.setAlpha(1);
  SR.update(Object.assign({}, SR.params, EXR, { zr_z: VR.home(lv), zr_glide: 0, body_org: 7, cell_org: 10, cell_prot: 1 }), 1, 0.016);
  SR.group.updateMatrixWorld(true);
  let h = null;
  for (let a = 0; a < 400 && !h; a++) { rr.set(new THREE.Vector3(((a % 20) - 9.5) * 0.06, (Math.floor(a / 20) - 9.5) * 0.06, 3.5), new THREE.Vector3(0, 0, -1)); h = VR.hit(rr); }
  if (!h) { realBad.push(`${VR.levels[lv].key}: no hit`); continue; }
  const w = VR.text(h.lv, h.it, h.c), ws = VR.text(h.lv, h.it, -1), q = VR.pos(h.lv, h.it, h.c);
  realSeen.push(`${VR.levels[lv].key} ${w[0]}`);
  if (h.lv !== lv || !w[0] || !w[1] || !q || q.length !== 3 || !q.every(Number.isFinite)) realBad.push(`${VR.levels[lv].key}: ${J([h, w, q])}`);
  // (the thing selected: the same words where the level selects it; the one protein shown alone selects nothing)
  if (VR.canSel(h.lv, h.it) ? J(ws) !== J(w) || VR.sel(h.lv) !== VR.levels[lv].key + '_sel' : h.it !== -1) realBad.push(`${VR.levels[lv].key} selected: ${J([h, ws, w])}`);
}
ok(!realBad.length && J(VR.levels.map(o => o.key)) === J(['body', 'cell', 'prot', 'mol']), `the real levels in a zoom: a ray on each names its thing, and the tab's words for the thing selected are the pick's (${realSeen.join('; ')})`, realBad.join('; '));

// ---- the counts: the zoom's own draws (DRAWING.md)
const cvo = X.zoomDraw.canvas(), rlo = X.zoomDraw.ruler(S);
const tris = g => (g.index ? g.index.count : g.attributes.position.count) / 3;
ok(tris(cvo.geometry) === 960 && tris(rlo.geometry) === 2 && cvo.renderOrder < 0 && rlo.renderOrder > 0 && !cvo.material.depthWrite && !rlo.material.depthTest,
  'the zoom\'s own draws: the canvas, 960 triangles drawn first writing no depth; the bar, 2 triangles drawn last over everything', `${tris(cvo.geometry)} ${tris(rlo.geometry)}`);

// ---- the Zoom tab's parts
const P4 = take('e4_explore', N4);
const tab = new Function('THREE', 'env', `let { SET_ORDER, GL, X, APP, NUM } = env; const xOf = k => k in X; const xSet = (k, v) => { env.set = [k, v]; X[k] = v; }; const renderAll = () => { env.renders = (env.renders || 0) + 1; };
${P4}
return { zoomOk, zoomOf, zoomSelP, zoomPress, zoomRows, zoomTick, zoomPanelSig, pickSig, pickWith, pickPos, pickText, choosePick };`);
const env = { SET_ORDER: ['zm'], GL: { sets: { zm: S } }, X: { zoomZ: 0, zoomSel: [-1, -1], scene: 'zm' }, APP: { mode: 'explore' }, NUM: { zoomZ: {} } };
const T4 = tab(THREE, env);
ok(T4.zoomOk.z(-8) && !T4.zoomOk.z(10) && !T4.zoomOk.z('1') && T4.zoomOk.sel([1, 3]) && T4.zoomOk.sel([-1, -1]) && !T4.zoomOk.sel([1.5, 0]) && !T4.zoomOk.sel([1]) && !T4.zoomOk.sel([-2, 0]),
  'zoomOk: a view\'s size within any zoom\'s, a selection [level, thing] of whole numbers');
const o1 = T4.zoomSelP([1, 4]), o2 = T4.zoomSelP([-1, -1]);
ok(o1 === o2 && J(o2) === J({ ea_sel: -1, bo_sel: -1, ce_sel: -1, pr_sel: -1 }) && J(T4.zoomSelP([2, 7])) === J({ ea_sel: -1, bo_sel: -1, ce_sel: 7, pr_sel: -1 }), 'zoomSelP: one object, the level\'s own selection param, every other\'s -1');
T4.zoomPress(1);
ok(J(env.set) === J(['zoomZ', +V.home(1).toFixed(2)]), 'zoomPress: a chip takes the view to its level\'s home', J(env.set));
const rows = T4.zoomRows();
ok(rows.length === 4 && rows[0].chips.length === 4 && rows[0].chips[1].label === 'Body' && rows[1].field === 'zoomZ' && /^Across the view: /.test(rows[2].sub) && /Point at something/.test(rows[3].sub),
  'zoomRows: the levels as chips, the slider, what is across the view, how to select', J(rows.map(r => r.head || r.field || r.sub)));
// (the tab kept up to date while the view glides: at once when the level on show changes or the glide comes to rest, else at
// most four times a second; the headset panel's signature the kept numbers, one array)
const ZW = T4.zoomPanelSig(), rn = () => env.renders || 0;
S.update(SS(-5), 0, 0.016);
T4.zoomTick();
const r0 = rn();
T4.zoomTick();
const same0 = rn() === r0;
const GZ = Object.assign(SS(-5), { zm_glide: 1 });
S.update(GZ, 0, 0.016);
S.update(Object.assign({}, GZ, { zm_z: -4.6 }), 0, 0.05);
const top0 = V.top(), mv = V.moving();
T4.zoomTick();
const soon = rn();
ZW[2] -= 300;
T4.zoomTick();
const later = rn();
for (let i = 0; i < 200 && V.moving(); i++) S.update(Object.assign({}, GZ, { zm_z: -4.6 }), 0, 0.05);
T4.zoomTick();
const rest = rn();
S.update(SS(0.4), 0, 0.016);
T4.zoomTick();
ok(r0 >= 1 && same0 && mv && V.top() !== top0 && soon === r0 && later === r0 + 1 && rest === r0 + 2 && rn() === r0 + 3 && T4.zoomPanelSig() === ZW && ZW[1] === V.top() && ZW[0] === Math.round(V.now() * 200),
  'zoomTick: the tab written again when the view has changed, at most four times a second while it glides, at once when it rests or the level on show changes; zoomPanelSig its kept numbers',
  J({ r0, same0, mv, soon, later, rest, now: rn(), ZW }));
const pk = T4.pickWith({ hitMe: 1 });
ok(T4.pickWith({}) === null && J(pk) === J({ zoom: 'zm', lv: 1, it: 2, c: 0 }) && J(T4.pickText(pk)) === J(['bo 2', 'words']) && T4.pickPos(pk).length === 3,
  'the pick\'s parts: what a ray meets on the largest level on show, its words and its place', J(pk));
T4.choosePick(pk);
const s1 = J(env.X.zoomSel);
T4.choosePick(pk);
ok(s1 === J([1, 2]) && J(env.X.zoomSel) === J([-1, -1]), 'choosePick: a press selects the thing (zoomSel), a second press lets it go', s1);
const sg = [];
T4.pickSig(sg);
ok(sg[0] === 'zm' && sg.length === 4, 'pickSig: the scene, then the zoom\'s memo key', J(sg));
env.APP.mode = 'story';
ok(T4.pickWith({ hitMe: 1 }) === null, 'pickWith: nothing in the story (explore mode only)');

// ---- the template: its data, its levels chained as the story chains them, its timeline
const TPL = path.join(ROOT, 'tools', 'packages', 'template-zoom');
const ctx = vm.createContext({ SETS: {}, globeOptions: o => o });
vm.runInContext(fs.readFileSync(path.join(TPL, 'sets', 'data.js'), 'utf8') + '\n' + fs.readFileSync(path.join(TPL, 'sets', 'zoom.js'), 'utf8') + '\nthis.D = YOURKEY_DATA; this.Z = ZOOM;', ctx);
const { D, Z } = ctx;
const { BODYK } = await import('./bodyk.mjs'), { CELLK } = await import('./cellk.mjs'), { PROTK, protMade } = await import('./protk.mjs');
const Org = BODYK.parse(D.organs), Cel = CELLK.parse(D.cell), Pro = PROTK.parse(D.proteins);
ok(D.facts.organs === Org.length && Org[D.facts.intoIx].key === D.into && D.facts.cellProteins === Cel.length && D.facts.proteins === Pro.length && D.facts.hero === Pro[0].name.toLowerCase(),
  'the template\'s facts are its data\'s (organs, the organ the zoom goes into, the cell\'s proteins, the crowd\'s, the one protein)');
const M = protMade(path.join(ROOT, 'packages', 'ppicell', 'models'), { proteins: D.proteins, crowd: false });
const keyOf = d => (/'([a-z][a-z0-9]*)'\s*\)\s*$/.exec(String(d.make)) || [])[1];
const madeAs = { protv: { info: i => ({ radius: M.models[Pro[i].key].head.radius }) } };
const spec = Z.levels.map((d, i) => Object.assign({}, d, { key: keyOf(d) }, typeof d.unit === 'function' ? { unit: d.unit(madeAs) } : {}, d.globe ? { globe: { r: 1 } } : {},
  i && typeof d.at === 'string' ? { at: Org.find(o => o.key === d.at).at } : {}));
const FT = ZOOMK.chain(spec, Z);
ok(!FT.err.length && J(spec.map(o => o.key)) === J(['earth', 'body', 'cell', 'prot', 'mol']) && near(FT.L[4].unit, 1e-10 * M.models.ubq.head.radius / 0.32, 1e-18),
  `the template's five levels chain (${spec.map(o => o.key + ' ' + ZOOMK.words(o.size)).join(', ')}), the one protein at its true size`, FT.err.join('; '));
let most = 0;
for (let z = FT.zMax; z >= FT.zMin; z -= 0.005) for (const xr of [false, true]) { ZOOMK.weights(z, xr, FT); most = Math.max(most, FT.w.filter(w => w > 0).length); }
ok(most <= 2, 'the template: at most two levels drawn at every view', most);
const TL = JSON.parse(fs.readFileSync(path.join(TPL, 'timeline.json'), 'utf8')), zev = TL.ev.filter(e => e.on === 'zoom_z');
ok(zev.length === 4 && zev.every(e => [e.from, e.to].every(v => v >= FT.zMin && v <= FT.zMax)) && !ZOOMK.pace(TL.ev, 'zoom_z').length && TL.start.zoom_z <= FT.zMax,
  'the template\'s timeline: its zoom within the ends, every ramp within half a decade a second', J(ZOOMK.pace(TL.ev, 'zoom_z')));
const rT = ZOOMK.range(Z.levels, Z), e4 = fs.readFileSync(path.join(TPL, 'engine', 'e4_explore.js'), 'utf8'), first0 = +(/zoomZ: \{ first: (-?[\d.]+)/.exec(e4) || [])[1];
ok(near(rT[0], FT.zMin) && near(rT[1], FT.zMax) && near(first0, +ZOOMK.home(FT, 4).toFixed(2), 1e-9), 'the template\'s slider: the chain\'s ends; explore mode first at the last level\'s home, where the story ends', `${first0} against ${ZOOMK.home(FT, 4)}`);

const TXT = JSON.parse(fs.readFileSync(path.join(TPL, 'text.json'), 'utf8')), TL0 = TXT.langs[0], hz = M.models[Pro[0].key].head.size, longM = 1e-10 * Math.max(...hz);
const lblBad = [['lbl.place', D.place.name], ['lbl.into', D.facts.intoName], ['lbl.hero', D.facts.hero]].filter(([k, w]) => !TXT.strings[k][TL0].toLowerCase().includes(w.toLowerCase()));
const e3 = fs.readFileSync(path.join(TPL, 'engine', 'e3_story.js'), 'utf8');
ok(Math.abs(Z.levels[4].size / longM - 1) < 0.15 && !lblBad.length && /\{2\} cell/.test(TXT.strings['cell.size'][TL0]) && /T\('prot\.one', FACTS\.hero, molLong\(\)\)/.test(e3) && J(Z.levels[3].outXR) === J([-0.1, 0.2]),
  `the template: its one protein's level as large as its file's longest side (${ZOOMK.words(longM)}), which its words quote (molLong); its labels naming its data's place, organ and protein; its cell named by the data's organ; its crowd gone sooner in a headset`,
  J({ size: Z.levels[4].size, longM, lblBad }));

console.log(bad ? `${checks - bad} of ${checks} checks passed, ${bad} FAILED` : `${checks} of ${checks} checks passed`);
process.exit(bad ? 1 : 0);
