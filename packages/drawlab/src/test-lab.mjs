// The draw lab's own test (src/README.md): its tables and layouts built by the story's own code (three.js, the kit,
// ppicell's structs.js, balls.js and crowd.js up to its set, then sets/*.js, as build.mjs pastes them; the labels' canvases
// and everything that needs a page left out), and the bench's plan checked against them.
// - the ladders: rising, the middle rung on its ladder, each scene's controls and params of one shape;
// - the layouts: every node, ball, molecule, knot and picture inside the scene's ball of radius 1; a spread's points a cell
//   each; a rung a prefix of the next; the molecules' kinds counted a rung; the links' ends among the first 30,000 nodes,
//   most within a cluster; the ribbons' and the merged knots' indices in range; each picture rung's pages at most 8,192
//   pictures, every node once, in cluster order, made a slice at a time;
// - the picture page: data/page.ktx2 a KTX2 of 4,096 x 2,048 with its 13 levels, under 2.5 MB (src/page.mjs --check proves
//   its bytes, in about 35 s);
// - the plan, bench/plans/drawlab.json (src/plan.mjs writes it; its --check says whether it is current): every ctl step a
//   scene's own key and value as the scene on show at that step has them (the scene control's and the ready check's too),
//   every rung of every ladder measured at least once from the fixed view, a ready check before every picture-point
//   measure, the empty lab first, the heaviest balls last, cut before its opens into jobs of at most 200 steps and 20
//   pictures, its measures named once each,
//   nothing but the bench's own steps;
// - the A/B plan, bench/plans/drawlab-ab.json (step 10): the far scene's control 'lod' (far, mixed) and the labels' 'page'
//   (big, small) among their controls; every ctl step a value of the scene on show (lod and page among them, each set
//   both ways and back to its default by the end), a ready check before every A/B step, each A/B step on the switch
//   drawlab.parts (a the lab's own, b the parts), labels each once and within the relay's 80 characters.
// usage: node packages/drawlab/src/test-lab.mjs   (exits 1 on a failure; a few seconds)
import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';
import { parts } from '../../../tools/engine/parts.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, '..', '..', '..');
const require = createRequire(import.meta.url);
const THREE = require(path.join(root, 'three.min.js'));
const { makeKit } = require(path.join(root, 'tools', 'engine', 'kit.js'));
const strip = t => t.replace(/^if \(typeof module !== 'undefined'\) module\.exports = .*\n/m, '');
const pp = f => strip(fs.readFileSync(path.join(root, 'packages', 'ppicell', 'src', 'sets', f + '.js'), 'utf8'));
const crowd = pp('crowd');
const info = {};
for (const m of JSON.parse(fs.readFileSync(path.join(root, 'packages', 'ppicell', 'models', 'index.json'), 'utf8')).models) info[m.name] = [m.title, m.credit, m.radius];
const SET_FILES = ['lab', 'balls', 'mols', 'labels', 'meshes', 'lines', 'points', 'pics'];
// (the head's shared parts the sets call as they load: MATHS, SLICE, as the build pastes them before the sets)
const HEAD = ['MATHS', 'SLICE'].map(n => parts('e1_head').get(n));
const src = [...HEAD, pp('structs'), pp('balls'), crowd.slice(0, crowd.indexOf('\nSETS.crowd = function')),
  ...SET_FILES.map(f => strip(fs.readFileSync(path.join(here, 'sets', f + '.js'), 'utf8')).replace('/*@@MOL_INFO@@*/{}', () => JSON.stringify(info))),
  ';({ LAB, BALLS_LAB, MOL_LAB, LBL_LAB, MESH_LAB, LINK_LAB, PIC_LAB, SETS })'].join('\n');
const K = makeKit(THREE);
const ctx = { THREE, K, SETS: {}, performance, console, Math, HOST: {}, fmt: n => Math.round(n).toLocaleString('en-US'), clamp: K.clamp,
  Float32Array, Uint8Array, Uint16Array, Uint32Array, Map, Set, Array, Object, JSON, Number, String, Promise, URL };
const { LAB, BALLS_LAB, MOL_LAB, LBL_LAB, MESH_LAB, LINK_LAB, PIC_LAB, SETS } = vm.runInNewContext(src, ctx);
let bad = 0, checks = 0;
const ok = (c, m) => { checks++; if (!c) { bad++; console.log('FAIL ' + m); } };
const run = f => { let k = 0; while (!f(25)) if (++k > 1e5) throw new Error('a prep that never ends'); };
const SCENES = ['balls', 'molfar', 'molmid', 'molnear', 'labels', 'meshes', 'lines', 'points', 'pics'];

// ---- the ladders and controls
ok(JSON.stringify(Object.keys(LAB.LADDER)) === JSON.stringify(SCENES), 'the ladders name the nine scenes in order');
for (const k of SCENES) {
  const L = LAB.LADDER[k];
  ok(L.every((v, i) => i === 0 || v > L[i - 1]), `${k}: its ladder rises`);
  ok(L.includes(LAB.MID[k]), `${k}: its middle rung ${LAB.MID[k]} is on its ladder`);
  const c = LAB.ctls(k), p = LAB.params(k);
  ok(c[0].key === 'n' && c[0].options.length === L.length + 1 && c[0].options[0][0] === '0' && c[0].def === String(L[0]), `${k}: its first control is its count (none, then its rungs; the first rung its default)`);
  ok(LAB.rung(k, 0) === -1 && L.every((v, i) => LAB.rung(k, v) === i), `${k}: a count's rung (none: -1)`);
  ok(Object.keys(p).length === c.length && c.every(x => (k + '_' + x.key) in p), `${k}: a param for each control`);
  const all = Object.fromEntries(c.map(x => [x.key, x.options[x.options.length - 1][0]]));
  const ex = LAB.explore(k, all);
  ok(c.every(x => ex[k + '_' + x.key] === (x.key === 'n' ? +x.options[x.options.length - 1][0] : x.options.length - 1)), `${k}: explore maps each control's last option`);
  ok(typeof SETS[k] === 'function', `${k}: a set`);
}
ok(LAB.LADDER.balls[4] >= 400000 && LAB.LADDER.points[3] >= 100000 && LAB.LADDER.pics[3] === 30000, 'the brief\'s tops: balls past 100,000, plain points 100,000, picture points 30,000');
ok(JSON.stringify(LAB.LADDER.labels) === '[10,20,50,100,200]' && JSON.stringify(LAB.LADDER.meshes) === '[10,25,50,100,200]', 'labels and meshes: the brief\'s rungs');
ok(LAB.LADDER.lines[0] === 1000 && LAB.LADDER.lines[4] === 60000, 'lines: 1,000 to 60,000');

// ---- the layouts, built as the story builds them
const inBall = (P, n, r = 1, st = 3) => { let w = 0; for (let i = 0; i < n; i++) w = Math.max(w, Math.hypot(P[st * i], P[st * i + 1], P[st * i + 2])); return w <= r; };
run(LAB.NET.step);
ok(LAB.NET.i === 100000 && inBall(LAB.NET.pos, 100000), 'the network: 100,000 nodes inside the ball');
run(BALLS_LAB.prep);
{ const B = BALLS_LAB.ball; let w = 0; for (let i = 0; i < BALLS_LAB.N; i++) w = Math.max(w, Math.hypot(B[4 * i], B[4 * i + 1], B[4 * i + 2]) + B[4 * i + 3]); ok(w <= 1, `balls: ${BALLS_LAB.N} inside the ball (reach ${w.toFixed(3)})`); }
for (const [k, M] of [['molfar', MOL_LAB.FAR], ['molmid', MOL_LAB.MID], ['molnear', MOL_LAB.NEAR]]) {
  run(M.step);
  ok(M.N === LAB.top(k) && inBall(M.p, M.N, 0.95), `${k}: ${M.N} molecules' middles inside the ball`);
  ok(M.first.every((f, r) => f.reduce((a, b) => a + b, 0) === LAB.LADDER[k][r]), `${k}: each rung's kinds add up to the rung`);
  ok(M.first.every((f, r) => r === 0 || f.every((v, i) => v >= M.first[r - 1][i])), `${k}: a rung holds the one below it`);
  const reach = Math.max(...MOL_LAB.KINDS.map(x => x.reach)) * M.per;
  ok(inBall(M.p, M.N, 1 - reach), `${k}: every molecule inside the ball (its reach ${reach.toFixed(3)})`);
}
run(MOL_LAB.FAR.balls);
{ const B = MOL_LAB.FAR.B; ok(B.at[MOL_LAB.FAR.N] === B.n && B.n > 6 * MOL_LAB.FAR.N && B.n < 24 * MOL_LAB.FAR.N, `molfar: ${B.n} balls, 6 to 24 a molecule`); }
ok(LBL_LAB.N === 200 && inBall(LBL_LAB.P, 200), 'labels: 200 places inside the ball');
run(MESH_LAB.prep);
{ const D = MESH_LAB, nv = D.NV * D.N; ok(D.T === 1024 && D.mi.every(i => i < nv) && inBall(D.mp, nv), `meshes: ${D.N} knots of ${D.T} triangles inside the ball, their merged indices in range`); }
run(LINK_LAB.prep);
{
  const D = LINK_LAB, cl = LAB.NET.cl; let own = 0, self = 0, out = 0;
  for (let i = 0; i < D.N; i++) { if (cl[D.a[i]] === cl[D.b[i]]) own++; if (D.a[i] === D.b[i]) self++; if (D.a[i] >= D.NN || D.b[i] >= D.NN) out++; }
  ok(!self && !out, `lines: ${D.N} links between distinct nodes of the first ${D.NN}`);
  ok(own / D.N > 0.75 && own / D.N < 0.9, `lines: ${Math.round(100 * own / D.N)} % within a cluster (four in five meant)`);
  ok(D.ri.every(i => i < 4 * D.N), 'lines: the ribbons\' indices in range');
}
// a cell each: no two of a spread's points nearer than the cell less both jitters (labels, knots, the near and middle molecules)
for (const [n, seed, rad, jit] of [[200, 5101, 0.85, 0.3], [200, 6102, 0.82, 0.3], [300, 7302, 0.9, 0.2], [3000, 7202, 0.9, 0.2]]) {
  const { p, c } = LAB.spread(n, seed, rad, jit);
  let d = Infinity;
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) d = Math.min(d, Math.hypot(p[3 * i] - p[3 * j], p[3 * i + 1] - p[3 * j + 1], p[3 * i + 2] - p[3 * j + 2]));
  ok(d >= c * (1 - 2 * jit) - 1e-6 && inBall(p, n, rad), `spread ${n}: a cell each (nearest two ${(d / c).toFixed(2)} of a cell apart), inside its ball`);
}
{ let k = 0; const t0 = performance.now(); while (!PIC_LAB.prep(25)) k++; ok(PIC_LAB.rungs.length === LAB.LADDER.pics.length, `pics: its pages made in ${k + 1} slices (${Math.round(performance.now() - t0)} ms here)`); }
PIC_LAB.rungs.forEach((pages, r) => {
  const n = LAB.LADDER.pics[r], seen = new Uint8Array(n), cl = LAB.NET.cl, P = LAB.NET.pos;
  for (const pg of pages) for (const i of pg.ids) seen[i]++;
  ok(pages.length === Math.ceil(n / 8192) && pages.every(pg => pg.ids.length <= 8192) && seen.every(v => v === 1), `pics ${n}: ${pages.length} page(s) of at most 8,192, every node once`);
  const all = pages.flatMap(pg => Array.from(pg.ids));
  ok(all.every((v, i) => i === 0 || cl[all[i - 1]] < cl[v] || (cl[all[i - 1]] === cl[v] && all[i - 1] < v)), `pics ${n}: its nodes in cluster order, each cluster's in node order`);
  ok(pages.every(pg => pg.n === pg.ids.length && Array.from(pg.ids).every((i, k) => pg.pos[3 * k] === P[3 * i] && pg.pos[3 * k + 2] === P[3 * i + 2] && pg.pic[k] === k)), `pics ${n}: each page's points its nodes', each its own picture`);
});

// ---- the picture page's header (KTX2: its identifier, then the format, sizes, levels)
{
  const b = fs.readFileSync(path.join(here, '..', 'data', 'page.ktx2')), id = [0xAB, 0x4B, 0x54, 0x58, 0x20, 0x32, 0x30, 0xBB, 0x0D, 0x0A, 0x1A, 0x0A];
  const u = o => b.readUInt32LE(o);
  ok(id.every((v, i) => b[i] === v), 'data/page.ktx2: a KTX2 file');
  ok(u(20) === 4096 && u(24) === 2048 && u(40) === 13, `data/page.ktx2: 4,096 x 2,048, 13 levels (${u(20)} x ${u(24)}, ${u(40)})`);
  ok(b.length < 2.5e6, `data/page.ktx2: ${b.length.toLocaleString('en-GB')} bytes, under 2.5 MB`);
}

// ---- the plan
{
  const plan = JSON.parse(fs.readFileSync(path.join(root, 'bench', 'plans', 'drawlab.json'), 'utf8')), S = plan.steps;
  const CMDS = new Set(['report', 'open', 'explore', 'view', 'ctl', 'measure', 'pic', 'wait']);
  ok(plan.v === 1 && plan.need === 'xr' && plan.limit <= 1800, 'the plan: v 1, a headset session, its limit 30 minutes at most');
  ok(S.every(s => CMDS.has(s.cmd)), 'the plan: only the bench\'s own steps it needs');
  // (three jobs since 7 December 2026: the relay takes at most 200 steps a job, and bench.mjs run cuts a plan only before an
  // open, so each part begins with its own open and holds at most 200 steps and 20 pictures: src/README.md)
  const parts = [[]]; for (const s of S) { const P = parts[parts.length - 1]; if (s.cmd === 'open' && P.some(x => x.cmd === 'open')) parts.push([]); parts[parts.length - 1].push(s); }
  ok(S.findIndex(s => s.cmd === 'open') <= 1 && parts.every(P => P.length <= 200 && P.filter(s => s.cmd === 'pic').length <= 20), `the plan: ${parts.length} parts each from an open, ${parts.map(P => P.length).join(', ')} steps (200 at most a job), ${S.filter(s => s.cmd === 'pic').length} pictures (20 at most a job)`);
  const names = S.filter(s => s.cmd === 'measure').map(s => s.name);
  ok(new Set(names).size === names.length, `the plan: its ${names.length} measures each named once`);
  let scene = 'balls', view = 'fixed', explored = false;
  const cur = {}, fixed = {};
  for (const s of S) {
    if (s.cmd === 'explore') explored = true;
    if (s.cmd === 'view') view = s.mode;
    if (s.cmd === 'ctl') {
      ok(explored, `ctl ${s.key} ${s.value}: after explore`);
      if (s.key === 'scene') { ok(SCENES.includes(s.value), `ctl scene ${s.value}: a scene`); scene = s.value; continue; }
      if (s.key === 'ready') { ok(s.value === 'yes', 'ctl ready: yes'); continue; }
      const c = LAB.ctls(scene).find(x => x.key === s.key);
      ok(c && c.options.some(o => o[0] === s.value), `ctl ${s.key} ${s.value}: a value of ${scene}'s ${s.key}`);
      (cur[scene] = cur[scene] || {})[s.key] = s.value;
    }
    if (s.cmd === 'measure' && view === 'fixed') (fixed[scene] = fixed[scene] || new Set()).add((cur[scene] || {}).n);
  }
  for (const k of SCENES) ok(LAB.LADDER[k].every(v => fixed[k] && fixed[k].has(String(v))), `the plan: every rung of ${k} measured from the fixed view`);
  // every picture-point measure right after a ready check (its pictures all on the card), and the heaviest balls last
  ok(S.every((s, i) => s.cmd !== 'measure' || !/^pics /.test(s.name) || (S[i - 1].cmd === 'ctl' && S[i - 1].key === 'ready')), 'the plan: a ready check before every picture-point measure');
  const ms = S.filter(s => s.cmd === 'measure').map(s => s.name);
  ok(ms[0] === 'empty start' && ms.indexOf('empty end') === ms.length - 3 && /^balls ico80 [24]00k$/.test(ms[ms.length - 1]), 'the plan: the empty lab first and again before the heaviest balls, which come last');
}

// ---- the A/B plan and the controls only the parts have (step 10)
{
  const opt = (k, key) => (LAB.ctls(k).find(x => x.key === key) || { options: [] }).options.map(o => o[0]);
  ok(JSON.stringify(opt('molfar', 'lod')) === '["far","mixed"]' && LAB.params('molfar').molfar_lod === 0, 'molfar: its control lod, far (the first: the default) or mixed');
  ok(JSON.stringify(opt('labels', 'page')) === '["big","small"]' && LAB.params('labels').labels_page === 0, 'labels: its control page, big (the first: the default) or small');
  const p = LAB.params('molfar'), q = LAB.params('labels'), e1 = LAB.explore('molfar', { n: '300', lod: 'mixed' }), e2 = LAB.explore('labels', { n: '10', way: 'batch', page: 'small' });
  ok('molfar_lod' in p && 'labels_page' in q && e1.molfar_lod === 1 && e2.labels_page === 1, 'lod and page: a param each, and explore maps mixed and small to 1');
  const plan = JSON.parse(fs.readFileSync(path.join(root, 'bench', 'plans', 'drawlab-ab.json'), 'utf8')), S = plan.steps;
  const CMDS = new Set(['report', 'open', 'explore', 'view', 'ctl', 'measure', 'pic', 'wait', 'ab']);
  ok(plan.v === 1 && plan.need === 'xr' && S.length <= 200 && S.filter(s => s.cmd === 'pic').length <= 20 && S.every(s => CMDS.has(s.cmd)), `the A/B plan: one job of ${S.length} steps (200 at most), only the bench's own steps`);
  let scene = 'balls', bad0 = 0, readyBefore = true;
  const cur = {}, seen = {};
  S.forEach((s, i) => {
    if (s.cmd === 'ctl') {
      if (s.key === 'scene') { if (!SCENES.includes(s.value)) bad0++; scene = s.value; return; }
      if (s.key === 'ready') return;
      if (!LAB.ctls(scene).find(x => x.key === s.key && x.options.some(o => o[0] === s.value))) bad0++;
      (cur[scene] = cur[scene] || {})[s.key] = s.value;
      (seen[scene + '.' + s.key] = seen[scene + '.' + s.key] || new Set()).add(s.value);
    }
    if (s.cmd === 'ab' && !(S[i - 1].cmd === 'ctl' && S[i - 1].key === 'ready')) readyBefore = false;
  });
  ok(!bad0, 'the A/B plan: every ctl step a scene and a value of the scene on show');
  ok(seen['molfar.lod'] && seen['molfar.lod'].size === 2 && cur.molfar.lod === 'far' && seen['labels.page'] && seen['labels.page'].size === 2 && cur.labels.page === 'big', 'the A/B plan: lod and page each set both ways, and back to their defaults by the end');
  const abs = S.filter(s => s.cmd === 'ab');
  ok(readyBefore && abs.length >= 10 && abs.every(s => s.name === 'drawlab.parts' && s.a === 0 && s.b === 1 && s.label.length <= 80) && new Set(abs.map(s => s.label)).size === abs.length, `the A/B plan: ${abs.length} A/B steps on drawlab.parts (a the lab's own, b the parts), each after a ready check, labels each once and within 80 characters`);
}
console.log(`${checks - bad} of ${checks} checks passed`);
process.exit(bad ? 1 : 0);
