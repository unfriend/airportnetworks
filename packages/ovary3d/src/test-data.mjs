// The story's numbers counted again from the study's (packages/ovary/src/sets), its words held against them, and the model files read and measured.
//   node packages/ovary3d/src/test-data.mjs
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { story } from '../../../tools/forms/models.mjs';
const { read } = story(import.meta.url, { magic: 'OVA1' });
import { sources } from './shaders.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), S = f => fs.readFileSync(path.join(here, f), 'utf8'), bad = [], ok = (c, m) => { console.log((c ? 'ok    ' : 'FAIL  ') + m); if (!c) bad.push(m); };
const node = s => s.replace(/^if \(typeof module.*$/gm, ''), look = S('../../ovary/src/sets/look.js'), ctx = vm.createContext({});
vm.runInContext(node(S('../../ovary/src/sets/data.js')) + '\n' + look.slice(0, look.indexOf('const OVARY_LOOK')) + '\n' + node(S('sets/data.js')) + '\nthis.D = OVARY_DATA; this.T = OVARY_TREND; this.O = OVARY3D_DATA;', ctx);
const { D, T, O } = ctx, F = O.facts, X = JSON.parse(S('text.json')).strings, say = k => X[k + '.say'].en;
// the numbers the panel shows
ok(F.donors === 255 && D.hist.counts.reduce((a, b) => a + b, 0) === 255 && O.groups.length === 20 && O.groups.reduce((a, g) => a + g.n, 0) === 255, '255 donors, in 20 age groups that add up to them');
ok(F.age0 === 20 && F.age1 === 70 && F.over40 === 204, `aged ${F.age0} to ${F.age1}, at least ${F.over40} over 40`);
ok(F.marked === 14941 && [8706, 5540, 421, 274].every((n, i) => D.kinds.find(k => k.key === O.KEYS[i]).annotated === n), '14,941 things marked: 8,706 vessels, 5,540 macrophages, 421 corpora albicantia, 274 follicles');
ok(F.none60 === 80, `about ${F.none60}% of donors in their 60s have no follicle in their slice`);
// the voice says the same
ok(/two hundred fifty-five/.test(say('people.a')) && /twenty/.test(say('people.c')) && /seventy/.test(say('people.c')), 'the voice: two hundred fifty-five, twenty, seventy');
ok(/almost fifteen thousand/.test(say('slice.e')) && F.marked > 14500 && F.marked < 15000, 'the voice: almost fifteen thousand');
ok(/eight in ten/.test(say('years.b')), 'the voice: about eight in ten');
ok(Math.abs(O.store.puberty - .23) < .01 && O.store.menopause < .0008 && O.store.menopause > .0006, `the store: ${O.store.puberty.toFixed(3)} left at puberty, ${O.store.menopause.toFixed(5)} at menopause`);
// what the voice says of each kind's trend holds on both readers' lines, and only the macrophages divide them
const up = k => ['rf', 'seg'].map(m => Math.sign(T.line(k, m, 70) - T.line(k, m, 21))), r = k => { const q = D.kinds.find(x => x.key === k).trend; return [q.rf.r, q.seg.r]; };
ok(r('follicle').every(v => v < 0) && up('follicle').every(v => v < 0) && r('vessel').every(v => v < 0) && up('vessel').every(v => v < 0) && r('albicans').every(v => v > 0) && up('albicans').every(v => v > 0), 'follicles and vessels fall, scars rise, for both readers');
ok(D.kinds.find(k => k.key === 'macrophage').trend.rf.p > .05 && r('macrophage')[1] < 0, 'macrophages: no trend for the first reader, fewer for the second');
// every line of the timeline has its words, every spoken line of the words is in the timeline, and the voice's table ends with the story
const tl = JSON.parse(S('timeline.json')), lines = new Set(tl.ev.filter(e => e.what === 'line').map(e => e.line)), spoken = Object.keys(X).filter(k => k.endsWith('.say')).map(k => k.slice(0, -4));
ok(spoken.every(k => lines.has(k)) && spoken.length === 36, `${spoken.length} spoken lines, each in the timeline`);
ok([...lines].every(l => X[l] || /^readers\.e\d$/.test(l)), 'each line of the timeline has its words');
ok([...S('timeline.json').matchAll(/\{(lbl\.[a-z.]+)\}/g)].every(m => X[m[1]]), 'each label has its words');
ok(Math.abs(tl.narration.sync.at(-1)[1] - tl.chapters.at(-1).b) < .01, "the voice's timing ends with the story");
const dash = Object.keys(X).filter(k => /[–—]/.test(X[k].en)); ok(!dash.length, 'no dashes in the words' + (dash.length ? ': ' + dash.join(' ') : ''));
// the model files: read as the story reads them, no broken number, none too large
let mb = 0; for (const f of fs.readdirSync(path.join(here, '..', 'data')).sort()) {
  const n = f.replace(/\.bin$/, ''), b = fs.statSync(path.join(here, '..', 'data', f)).size; mb += b; const m = read(n), L = Object.values(m.meshes).flat(); let good = true;
  for (const l of L) { const top = l.arrays.position.length / 3; for (const i of l.arrays.index) if (i >= top) good = false; } for (const a of Object.values(m.arrays)) if (a instanceof Float32Array) for (const v of a) if (!Number.isFinite(v)) good = false;
  ok(good && b < 2 << 20, `${f}: ${L.length} meshes, ${L.reduce((s, l) => s + l.tris, 0)} triangles, ${(b / 1024).toFixed(0)} kB`);
}
ok(mb < 14 << 20, `${(mb / 1048576).toFixed(1)} MB of models (aim: under 14 for the whole package)`);
// the programs' texts (shaders.mjs): the scenes as they are now, never a trial's salted ones; and the load's list of files is what lies in data/
{ const M = read('shaders').meta, n = M.list.length, want = S('engine/e2_scene.js').match(/^const FILES = \[([^\]]*)\]/m)[1].match(/\w+/g), have = fs.readdirSync(path.join(here, '..', 'data')).map(f => f.replace('.bin', ''));
  ok(!M.salt && !M.list.some(l => l.some(t => t.startsWith('//'))), `the programs' texts are the true ones, not a trial's${M.salt ? ' (SALTED with ' + M.salt + ': node packages/ovary3d/src/shaders.mjs writes them back)' : ''}`);
  ok(M.src === sources(), "the programs' texts are the scenes' as they are now (else: node packages/ovary3d/src/shaders.mjs)");
  ok(n && M.ms.length === n && Object.values(M.of).every(([i]) => i >= 0 && i < n) && M.none.length === n && M.at.vr.length && M.at.ar.length, `${n - M.page.length} programs and ${M.page.length} for the page alone, each with its time`);
  ok(want.slice().sort().join() === have.slice().sort().join(), 'the load fetches every file of data/, and no other'); }
// the places two files share
const place = S('models/organ.mjs').match(/RIPE = \[([^\]]*)\]/)[1].split(',').map(Number); ok(place.every((v, i) => v === O.place.ripe[i]), 'the ripe follicle stands where the room begins');
{ const M = read('room').meta, k = O.place.ripe[3] / M.RO, at = p => p.map((v, i) => O.place.ripe[i] + (v - M.C[i]) * k), off = (a, b) => Math.hypot(...a.map((v, i) => v - b[i])), C = S('models/organ.mjs').match(/CROWN = \[([^\]]*)\]/)[1].split(',').map(Number); ok(off(at(M.egg), O.place.hill.slice(0, 3)) < .001 && off(at(M.crown), C) < .001, 'the ripe one\'s egg and its hill stand where the hall\'s do'); }
console.log(bad.length ? `${bad.length} FAILED` : 'all well'); process.exit(bad.length ? 1 : 0);
