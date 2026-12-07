// The protein story's own test, without a browser: the network's counts and the numbers the story computes from it, the
// chapters and the narration's timing, the camera's views (toView: the same picture as the hand-written story's
// camera, and back, fromView) and the model pasted unchanged into main.js.
// usage: node packages/proteins/src/test-proteins.mjs   (exit 1 on a failure)
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url));
const read = f => fs.readFileSync(path.join(here, f), 'utf8');
let bad = 0;
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) bad++; };
const near = (a, b, e = 1e-9) => Math.abs(a - b) <= e;

// ---- the model: its network (the scene needs THREE and is not made here)
// (the airports story's sets/graph.js in place of the line //@@GRAPH@@, as src/build.mjs pastes it)
const model = read('sets/model.js').replace('//@@GRAPH@@\n', () => read('../../airports/src/sets/graph.js')), from = model.search(/^\/\/ Curated, illustrative/m);
const M = new Function('HOST', 'THREE', model.slice(from) + '\nreturn { PPI, NET, A, COMM_NAMES, STATS, bfs, bestPath, connectivity };')({}, {});
const { NET, A, PPI, COMM_NAMES, STATS, bfs, bestPath, connectivity } = M;
ok(NET.N === 254 && NET.E === 375, `254 proteins and 375 interactions (${NET.N}, ${NET.E})`);
ok(COMM_NAMES.length === STATS.nComm && Math.max(...NET.comm) === STATS.nComm - 1, `${STATS.nComm} modules, each named`);
ok(NET.deg.reduce((s, d) => s + d, 0) === 2 * NET.E, 'every interaction counted at both ends');
ok(['TP53', 'MDM2', 'CTNNB1', 'PARP1', 'BACE1', 'BRCA1', 'ESR1', 'ERBB2', 'POLR2A', 'PCNA', 'CDK1', 'PSMA3', 'ORC6', 'TNF'].every(s => A(s) >= 0), 'the proteins the story names are in the map');
ok(PPI.disease.breast.map(A).every(i => i !== undefined), 'every breast cancer gene is in the map');
const all = new Uint8Array(NET.N), base = connectivity(all);
ok(base.lost === 0 && base.pairs > 0 && base.pairs <= 1, `connected pairs with no knockouts: ${(100 * base.pairs).toFixed(1)}%`);
const sp = bestPath(A('ORC6'), A('TNF'));
ok(sp && sp.path.length - 1 === STATS.diameter, `the most remote pair, ORC6 to TNF, ${STATS.diameter} steps apart (${sp && sp.path.length - 1})`);
const { dist } = bfs(A('TP53'));
ok(dist.every(d => d >= 0) || base.pairs < 1, 'breadth-first search reaches every protein of a connected map');

// ---- the chapters and the narration's timing (engine/e3_story.js), to the millisecond
const e3 = read('engine/e3_story.js');
const grab = (re, what) => { const m = e3.match(re); if (!m) throw new Error('engine/e3_story.js: no ' + what); return m[0]; };
const T = new Function(grab(/const NARRATION_SYNC = \[[\s\S]*?\n\];/, 'NARRATION_SYNC') + '\n' + grab(/const NARRATION_ENDS = [^\n]*/, 'NARRATION_ENDS') +
  '\n' + grab(/const CH = \[[\s\S]*?\n\];/, 'CH') + '\nreturn { NARRATION_SYNC, NARRATION_ENDS, CH };')();
const KEYS = 'title nodes edges degree essential communities disease paths robustness outro'.split(' ');
ok(T.CH.map(c => c.key).join(' ') === KEYS.join(' '), 'ten chapters, in order');
ok(T.CH.every((c, i) => i === 0 ? c.a === 0 : c.a === T.CH[i - 1].b) && T.CH[T.CH.length - 1].b === 212, 'the chapters follow on, 0 to 212 s of story time');
ok(T.NARRATION_SYNC.length === 73 && near(T.NARRATION_SYNC[T.NARRATION_SYNC.length - 1][0], 348.17) && near(T.NARRATION_SYNC[1][0], 1.32), 'the narration\'s table (73 points, 348.17 s)');
ok(T.NARRATION_SYNC.every((p, i) => !i || (p[0] > T.NARRATION_SYNC[i - 1][0] && p[1] > T.NARRATION_SYNC[i - 1][1])), 'the table rises on both clocks');
ok(KEYS.every(k => T.NARRATION_ENDS[k] > 0) && T.NARRATION_ENDS.outro === 344.35, 'where each chapter\'s words end');
// the tables pinned to the hand-written story's (git show e50d903:packages/proteins/main.js): a hash of each, as JSON
const pin = x => crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex').slice(0, 16);
ok(pin(T.NARRATION_SYNC) === '260f619fd6a6ddd5' && pin(T.NARRATION_ENDS) === '4bff44ca10d8063a' && pin(T.CH.map(c => [c.key, c.name, c.a, c.b])) === '59fe443649036eca', 'NARRATION_SYNC, NARRATION_ENDS and CH entry for entry as in the hand-written story (e50d903)');

// ---- the camera: toView (the engine's view) gives the hand-written story's picture; fromView reads it back
const tail = grab(/function toView\(c, o\) \{[\s\S]*?\n\}\n[\s\S]*?function fromView\(v\) \{[\s\S]*?\n\}/, 'toView, fromView');
const D2R = Math.PI / 180, clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const viewDir = (v, o) => { const A = v[0] * D2R, E = clamp(v[1], -85, 85) * D2R; o.x = Math.cos(E) * Math.sin(A); o.y = Math.sin(E); o.z = Math.cos(E) * Math.cos(A); return o; };
const V = new Function('D2R', 'clamp', 'viewDir', 'THREE', tail + '\nreturn { toView, fromView };')(D2R, clamp, viewDir, { Vector3: function () { return { x: 0, y: 0, z: 0 }; } });
// the hand-written story's camera (its cameraPose and applyCamera, fit 1): where it stood and where it looked
function oldPose(lat, lon, dist, tilt, heading) {
  const la = lat * D2R, lo = lon * D2R, ti = tilt * D2R, he = heading * D2R;
  const U = [Math.cos(la) * Math.cos(lo), Math.sin(la), -Math.cos(la) * Math.sin(lo)];
  const Nn = [-Math.sin(la) * Math.cos(lo), Math.cos(la), Math.sin(la) * Math.sin(lo)], E = [-Math.sin(lo), 0, -Math.cos(lo)];
  const hint = Nn.map((n, k) => n * Math.cos(he) + E[k] * Math.sin(he));
  return { C: U.map((u, k) => u + u * Math.cos(ti) * dist - hint[k] * Math.sin(ti) * dist), T: U };
}
let worst = 0, back = 0;
for (const c of [[18, 20, 3.4, 0, 0], [26, -55, 3.5, 0, 0], [40, 130, 2.4, 25, 0], [-30, 300, 2.6, 25, 0], [10, 77, 1.2, 12, 30], [60, -170, 5, 0, 0]]) {
  const v = V.toView(c), d = viewDir(v, {}), C = [v[3] + d.x * v[2], v[4] + d.y * v[2], v[5] + d.z * v[2]], o = oldPose(...c);
  // the same place, looking the same way (at the old target, which lies on the new line of sight)
  const f = o.T.map((t, k) => t - o.C[k]), n = Math.hypot(...f);
  worst = Math.max(worst, Math.hypot(C[0] - o.C[0], C[1] - o.C[1], C[2] - o.C[2]), Math.hypot(f[0] / n + d.x, f[1] / n + d.y, f[2] / n + d.z));
  const r = V.fromView(v);
  if (!c[4]) back = Math.max(back, Math.abs(r[0] - c[0]), Math.abs(((r[1] - c[1]) % 360 + 540) % 360 - 180), Math.abs(r[2] - c[2]), Math.abs(r[3] - c[3]));
}
ok(worst < 1e-9, `toView: the hand-written story's camera place and direction (largest difference ${worst.toExponential(1)})`);
ok(back < 1e-9, `fromView: back to [lat, lon, dist, tilt, 0] (largest difference ${back.toExponential(1)})`);

// ---- the model pasted unchanged into main.js
const main = fs.readFileSync(path.join(here, '..', 'main.js'), 'utf8');
ok(main.includes(model.slice(from).trimEnd()), 'main.js holds sets/model.js unchanged (else: node packages/proteins/src/build.mjs)');
console.log(bad ? `${bad} failed` : 'all ok');
process.exit(bad ? 1 : 0);
