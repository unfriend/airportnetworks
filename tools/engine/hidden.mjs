// Hidden balls (plan row HB, 9 December 2026): how many of a crowd's balls are hidden behind others, counted headless, and
// what three cuts would save. tools/engine/hidden.html builds each crowd with the stories' own code and draws it in WebGL 2
// with the stories' own impostor maths into an id picture (each ball's number as its colour, no blending, no anti-aliasing,
// the depth each ball writes as the story's shader writes it: its true depth per pixel, or flat at its front); a ball whose
// number shows is seen. Float counters say how many fragments each draw makes, how many pass the depth test when drawn in
// the story's order (what perfect early depth rejection would still shade) and, by a model, how many the GPU shades.
// The crowds: crowds (the protein crowds bed: CROWDS.build, its cells, front-to-back order, Automatic detail at a page's
// budget, flat far balls, thinned sub-pixel ones, near meshes), ppicell (Back into the cell's crowd: CROWD.pack, BALLS.mat)
// and protein (the protein starter's crowd: protk.mjs's packing, MOLC's levels; middle and near molecules, surfaces in the
// story, stood for by their coarse balls). Views: the stories' own where they have them (outside, close, inside), the eye
// on the cube's face (edge), and the inside eye moved to the most open spot near where the story puts it.
// The cuts (switches of this tool only; nothing in a shared part changes):
//   a  the balls no outside view reaches left out (the set is every ball first hit by parallel rays from --dirs directions:
//      what any eye outside the crowd's box sees, some parallel view sees), and what that does with the eye inside
//   b1 near balls flat at their front, no gl_FragDepth (crowds' far way), so early depth rejection works
//   b2 near balls as 80-triangle meshes (BALLD's ico80): early rejection and real spheres, more vertices
//   c  cellVIEW's two passes in a WebGL form: what the last pose saw drawn first, its depth made into a pyramid (deepest of
//      four), every other ball tested against it (the vertex shader's test, worked out here in JavaScript); also on a small
//      pyramid (1/2 and 1/8 a side, its occluders shrunk by a texel), with a still eye and one that moved 1 degree, per
//      cell (Mol*'s CPU test of a cell's bounding sphere), and with no last frame (cp: a pre-pass of every ball as a flat
//      disc at its middle's depth, which never lies in front of what the picture shows, makes the pyramid)
// usage: node tools/engine/hidden.mjs [--crowds crowds,ppicell,protein] [--n 100000[,1000000]] [--size 1280x800]
//          [--dirs 96] [--res 1024] [--trials a,b,c] [--views outside,close,edge,inside,far] [--pics <dir>] [--json <file>]
//          [--port <n>]
//   prints Markdown tables; --pics writes before and after pictures (640 x 400) and a contact sheet a crowd (1,200 wide)
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, '..', '..');
const require = createRequire(import.meta.url);
const { serve, portArg } = await import('../lib/serve.mjs');
const ARGS = process.argv.slice(2), opt = (n, d) => { const i = ARGS.indexOf(n); return i >= 0 ? ARGS[i + 1] : d; };
const CROWDS = opt('--crowds', 'crowds,ppicell,protein').split(','), NS = opt('--n', '100000').split(',').map(Number);
const [W, H] = opt('--size', '1280x800').split('x').map(Number), DIRS = +opt('--dirs', 96), RES = +opt('--res', 1024);
const TRIALS = opt('--trials', 'a,b,c').split(','), PICS = opt('--pics', null), JSONF = opt('--json', null), ONLYV = opt('--views', null);
let chromium;
try { ({ chromium } = require('playwright')); } catch (e) { ({ chromium } = await import('playwright')); }
// each crowd's views: the story's own ([az, el, dist, target]); edge: the eye on the cube's face along the outside view;
// inside: the story's (or one in the middle), the eye moved to the most open spot within 4 mean radii; pics: pictured
const VIEWS = {
  crowds: [['outside', [32, 22, 3.4, 0, 0, 0]], ['close', [40, 14, 1.25, 0.12, 0.05, 0.12]], ['edge', 'face'], ['inside', [30, 6, 0.32, 0, 0, 0]], ['far', [32, 22, 14, 0, 0, 0]]],
  ppicell: [['outside', [30, 16, 0.75, 0.5, 0.22, 0.42]], ['close', [55, 12, 0.5, 0.5, 0.22, 0.42]], ['edge', 'face'], ['inside', [30, 16, 0.03, 0.5, 0.22, 0.42]]],
  protein: [['outside', [25, 15, 3.4, 0, 0, 0]], ['edge', 'face'], ['inside', [35, 6, 0.55, 0, 0, 0]]],
};
const PICV = ['outside', 'edge', 'inside'];
const fmt = v => Math.round(v).toLocaleString('en-GB'), big = v => (v >= 1e6 ? (v / 1e6).toFixed(2) + 'M' : v >= 1e4 ? (v / 1000).toFixed(1) + 'k' : fmt(v));
const pc = v => (100 * v).toFixed(1) + ' %', pc3 = v => (100 * v).toFixed(3) + ' %';
const say = s => console.log(s), t0 = Date.now(), when = () => `${((Date.now() - t0) / 1000).toFixed(0)} s`;
const srv = await serve(root, { port: portArg(ARGS) || 0 });
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage();
page.on('pageerror', e => console.error('page error:', e.message));
await page.goto(srv.url + 'tools/engine/hidden.html');
const INFO = await page.evaluate(() => HB.init());
console.error(`hidden balls: ${W} x ${H}, the chip's largest point ${INFO.maxPt}, counters ${INFO.counters}`);
// the protein starter's crowd, made in Node as its own test makes it (tools/engine/protk.mjs)
async function proteinData() {
  const { protMade } = await import('./protk.mjs');
  const txt = fs.readFileSync(path.join(root, 'tools/packages/template-protein/sets/data.js'), 'utf8').replace(/^if \(typeof module.*$/m, '');
  const DATA = new Function(txt + '\nreturn YOURKEY_DATA;')();
  const M = protMade(path.join(root, 'packages/ppicell/models'), { proteins: DATA.proteins, crowd: DATA.crowd });
  const PAL = [[0.55, 0.62, 0.8], [0.78, 0.62, 0.72], [0.55, 0.72, 0.6], [0.76, 0.7, 0.55], [0.66, 0.7, 0.76], [0.8, 0.55, 0.5]];
  return { n: M.A.n, kind: Array.from(M.A.kind), pos: Array.from(M.A.pos), quat: Array.from(M.A.quat), coarse: M.coarse, per: 1.2 / M.side, side: M.side, cols: M.coarse.map((c, i) => PAL[i % PAL.length]) };
}
const results = [], PNGS = [];
const save = (name, url) => { if (!PICS) return null; fs.mkdirSync(PICS, { recursive: true }); const f = path.resolve(PICS, name); fs.writeFileSync(f, Buffer.from(url.split(',')[1], 'base64')); PNGS.push(f); return f; };
for (const crowd of CROWDS) for (const n of crowd === 'crowds' ? NS : [0]) {
  const tag = crowd + (n ? '-' + big(n) : '');
  const loaded = crowd === 'crowds' ? await page.evaluate(n2 => HB.loadCrowds(n2, 1), n) : crowd === 'ppicell' ? await page.evaluate(() => HB.loadPpicell()) : await page.evaluate(D => HB.loadProtein(D), await proteinData());
  say(''); say(`## ${tag}: ${fmt(loaded.balls)} balls${loaded.molecules ? `, ${fmt(loaded.molecules)} molecules` : ''}${loaded.cells ? `, ${loaded.cells} cells` : ''} (${when()})`);
  let train = null;
  if (TRIALS.includes('a')) {
    train = await page.evaluate(([d, r]) => HB.trainOutside(d, r), [DIRS, RES]);
    say(''); say(`Cut a, the outside set: ${fmt(train.outside)} of ${fmt(train.ids)} ${crowd === 'protein' ? 'molecules' : 'balls'} (${pc(train.share)}) are first hit from some outside direction, ${train.dirs} parallel views of ${train.res} x ${train.res} (${(train.ms / 1000).toFixed(0)} s); found after 8, 16 ... directions: ${train.grow.map(g => fmt(g[1])).join(', ')}`);
  }
  const R = { crowd: tag, loaded, train, views: [] }, tiles = {};
  const views = VIEWS[crowd].filter(v => !ONLYV || ONLYV.split(',').includes(v[0]));
  for (const [vname, vdef] of views) {
    const out = await page.evaluate(([vname2, vdef2, VW, VH, trials, pics, outside]) => {
      const S = HB.cur(), d0 = S.name === 'crowds' ? [32, 22] : S.name === 'ppicell' ? [30, 16] : [25, 15];
      let v;
      if (vdef2 === 'face') { const d = HB.dirOf(d0[0], d0[1]), t = Math.max(Math.abs(d[0]), Math.abs(d[1]), Math.abs(d[2])); v = { az: d0[0], el: d0[1], dist: S.half / t, t: S.centre.slice() }; }
      else v = { az: vdef2[0], el: vdef2[1], dist: vdef2[2], t: vdef2.slice(3) };
      let gap = null;
      if (vname2 === 'inside') {
        const d = HB.dirOf(v.az, v.el), eye = [v.t[0] + d[0] * v.dist, v.t[1] + d[1] * v.dist, v.t[2] + d[2] * v.dist];
        let mr = 0; for (let i = 0; i < S.N; i++) mr += S.P[4 * i + 3]; mr /= S.N;
        gap = HB.gapEye(eye, 4 * mr, 2000); v.eye = gap.eye;
      }
      // (the pose a frame before, for the moving eye: 1 degree round the target, half a degree lower, 1 % farther)
      const prevOf = u => {
        const e = u.eye || (() => { const d = HB.dirOf(u.az, u.el); return [u.t[0] + d[0] * u.dist, u.t[1] + d[1] * u.dist, u.t[2] + d[2] * u.dist]; })();
        const x = e[0] - u.t[0], y = e[1] - u.t[1], z = e[2] - u.t[2], dist = Math.hypot(x, y, z), az = Math.atan2(x, z) / Math.PI * 180, el = Math.asin(y / dist) / Math.PI * 180;
        const d = HB.dirOf(az + 1, el - 0.5), D = dist * 1.01;
        return { az, el, dist: D, t: u.t, eye: [u.t[0] + d[0] * D, u.t[1] + d[1] * D, u.t[2] + d[2] * D] };
      };
      const cam = HB.camOf(v, VW, VH), pl = HB.plan(cam), base = HB.countPlan(cam, pl), seen = base.seenIds;
      const strip = o => { const c = Object.assign({}, o); delete c.seenIds; return c; };
      const r = { view: vname2, eye: cam.eye.map(x => +x.toFixed(4)), gap: gap ? +gap.clear.toFixed(5) : null, base: strip(base), trials: {} };
      const pic = pics && pics.includes(vname2), P0 = HB.shadePx(cam, pl), url = {};
      if (pic) url.before = HB.png(P0, VW, VH, 640, 400);
      const trial = (key, pl2, extra) => {
        const c = HB.countPlan(cam, pl2), P1 = HB.shadePx(cam, pl2), df = HB.diff(P0, P1);
        r.trials[key] = Object.assign({ drawn: c.drawn, entries: pl2.n, shaded: c.shaded, fragSquare: c.fragSquare, fragPass: c.fragPass, diff: df }, extra || {});
        if (pic) url[key] = HB.png(P1, VW, VH, 640, 400);
      };
      if (trials.includes('a') && outside) { const O = HB.out(); trial('a', HB.mapPlan(pl, k => !!O[pl.id[k]])); }
      if (trials.includes('b')) {
        // (only the points that write their own depth: class 0)
        let nd = 0; for (let k = 0; k < pl.n; k++) if (pl.cls[k] === 0) nd++;
        if (nd) {
          trial('b1', HB.mapPlan(pl, null, (k, o) => { if (pl.cls[k] === 0) o.flat = 1; }), { changed: nd });
          trial('b2', HB.mapPlan(pl, null, (k, o) => { if (pl.cls[k] === 0) o.mesh = 1; }), { changed: nd });
        }
      }
      if (trials.includes('c')) {
        const cells = [];
        if (S.name === 'crowds') cells.push({ name: `its cells (${S.R.G} a side)`, n: S.R.NC, of: S.cellOf }, { name: 'a fine grid (16 a side)', n: 4096, of: HB.gridCells(S.P, S.N, S.centre, S.half, 16) });
        else cells.push({ name: 'a grid (4 a side)', n: 64, of: S.cellOf }, { name: 'a fine grid (12 a side)', n: 1728, of: HB.gridCells(S.P, S.N, S.centre, S.half, 12) });
        const pv = prevOf(v), pcam = HB.camOf(pv, VW, VH), pseen = HB.countPlan(pcam, HB.plan(pcam)).seenIds;
        for (const [key, ps, sub] of [['c', seen, 1], ['c2', seen, 2], ['c8', seen, 8], ['cm', pseen, 1], ['cm2', pseen, 2], ['cm8', pseen, 8], ['cp', null, 1]]) {
          const tp = HB.twoPass(cam, pl, ps, sub, key === 'c' ? cells : null);
          const c = HB.countPlan(cam, tp.after), P1 = HB.shadePx(cam, tp.after), df = HB.diff(P0, P1);
          // (the full pyramid needs the first pass's depth at full size: in a headset its balls drawn a second time into a
          // depth target of their own (counted here, by the same model, as a draw of its own), or drawn into a target of the
          // story's own and copied to the eye's)
          const extra = sub === 1 ? (ps ? HB.countPlan(cam, tp.firstPlan) : HB.countPlan(cam, tp.firstPlan)).shaded : 0;
          r.trials[key] = { first: tp.first, culled: tp.culled, entries: tp.after.n, drawn: c.drawn, shaded: c.shaded, extra, fragSquare: c.fragSquare, diff: df, cells: tp.cells };
          if (pic && key === 'c') url.c = HB.png(P1, VW, VH, 640, 400);
        }
      }
      r.url = url;
      return r;
    }, [vname, vdef, W, H, TRIALS, PICS ? PICV : null, !!train]);
    for (const [k, u] of Object.entries(out.url)) { const f = save(`${tag}-${vname}-${k}.png`, u); tiles[vname + ':' + k] = { url: u, file: f }; }
    delete out.url;
    R.views.push(out);
    console.error(`${tag} ${vname} (${when()})`);
  }
  // cut a from outside views it was not taught on: random directions, 1.1 to 3 times the cube's reach, the middle nudged
  if (train) {
    R.heldOut = await page.evaluate(([VW, VH]) => {
      const S = HB.cur(), O = HB.out(), r = (s => () => { s = (s * 16807) % 2147483647; return s / 2147483647; })(42), res = [];
      for (let k = 0; k < 6; k++) {
        const az = 360 * r(), el = -60 + 120 * r(), dist = S.half * Math.sqrt(3) * (1.1 + 1.9 * r()), t = S.centre.map(c => c + (r() - 0.5) * 0.6 * S.half);
        const cam = HB.camOf({ az, el, dist, t }, VW, VH), pl = HB.plan(cam), a = HB.shadePx(cam, pl), b = HB.shadePx(cam, HB.mapPlan(pl, k2 => !!O[pl.id[k2]])), d = HB.diff(a, b);
        res.push({ az: +az.toFixed(1), el: +el.toFixed(1), dist: +dist.toFixed(3), over24: d.over24, any: d.any });
      }
      return res;
    }, [W, H]);
  }
  results.push(R);
  // the tables
  const L = loaded, isP = crowd === 'protein';
  say(''); say(`| View | Eye | Drawn | Seen | Hidden | ${isP ? 'Molecules drawn, seen | ' : ''}By level: drawn, seen (hidden) | Fragments: squares, discs, pass in order, shaded (model), pixels covered |`);
  say(`| --- | --- | ---: | ---: | ---: | ${isP ? '---: | ' : ''}--- | --- |`);
  const levNames = crowd === 'crowds' ? ['near (true depth)', 'middle (flat)', 'far (thinned)'] : crowd === 'ppicell' ? ['one level (true depth)'] : ['near (surface)', 'middle (surface)', 'far (balls)'];
  for (const v of R.views) {
    const b = v.base;
    say(`| ${v.view} | ${v.eye.join(', ')}${v.gap !== null ? ` (clear ${v.gap})` : ''} | ${big(b.drawn)} | ${big(b.seen)} | ${pc(b.hidden)} | ${isP ? `${fmt(b.mols)}, ${fmt(b.molsSeen)} (${pc(1 - b.molsSeen / Math.max(1, b.mols))}) | ` : ''}${b.levels.map((l, i) => l.drawn ? `${levNames[i]}: ${big(l.drawn)}, ${big(l.seen)} (${pc(1 - l.seen / l.drawn)})` : '').filter(Boolean).join('; ')} | ${big(b.fragSquare)}, ${big(b.fragDisc)}, ${big(b.fragPass)}, ${big(b.shaded)}, ${big(b.covered)} of ${big(b.px)} |`);
  }
  if (TRIALS.some(t => t !== 'a') || train) {
    say(''); say('| View | Cut | Balls drawn (of before) | Fragments shaded, model (of before) | Pixels that differ (by more than 24 / any) | Notes |'); say('| --- | --- | ---: | ---: | ---: | --- |');
    const NAMES = { a: 'a: outside set only', b1: 'b1: near balls flat at their front', b2: 'b2: near balls as 80-triangle meshes', c: 'c: two passes, full pyramid, still eye', c2: 'c: two passes, 1/2 pyramid, still eye', c8: 'c: two passes, 1/8 pyramid, still eye', cm: 'c: two passes, full pyramid, eye moved 1 degree', cm2: 'c: two passes, 1/2 pyramid, eye moved', cm8: 'c: two passes, 1/8 pyramid, eye moved', cp: 'c: a pre-pass of every ball flat at its middle, then the test (no last frame)' };
    for (const v of R.views) for (const [k, t] of Object.entries(v.trials)) {
      const b = v.base, note = k === 'a' ? (v.view === 'inside' ? 'the eye inside: the cut would be off here (shown to see why)' : v.view === 'edge' ? 'the eye on the face' : '') : k === 'b1' ? `${big(t.changed)} of the frame's balls made flat` : k === 'b2' ? `${big(t.changed)} of the frame's balls made meshes` : k[0] === 'c' ? `${big(t.first)} drawn first, ${big(t.culled)} left out${t.extra ? `; ${k === 'cp' ? 'the pre-pass' : 'their second draw for the pyramid'} ${big(t.extra)} fragments (${pc(t.extra / Math.max(1, b.shaded))} of before)` : ''}${t.cells && t.cells.length ? '; per cell: ' + t.cells.map(c => `${c.name} ${c.culledCells} of ${c.cells} cells, ${big(c.culledBalls)} balls`).join('; ') : ''}` : '';
      say(`| ${v.view} | ${NAMES[k] || k} | ${big(t.drawn)} (${pc(t.drawn / Math.max(1, b.drawn))}) | ${big(t.shaded)} (${pc(t.shaded / Math.max(1, b.shaded))}) | ${pc3(t.diff.over24)} / ${pc3(t.diff.any)} | ${note} |`);
    }
    if (R.heldOut) say(`\nCut a from six outside views it was not taught on: pixels that differ by more than 24: ${R.heldOut.map(h => pc3(h.over24)).join(', ')} (any: ${R.heldOut.map(h => pc3(h.any)).join(', ')})`);
  }
  // the contact sheet: columns the views, rows before and each cut
  if (PICS) {
    const rows = [['before', 'before'], ['a', 'a: outside set only'], ['b1', 'b1: near flat'], ['b2', 'b2: near as meshes'], ['c', 'c: two passes']];
    const list = [];
    for (const [k, label] of rows) for (const vn of PICV) {
      const tl = tiles[vn + ':' + k], v = R.views.find(x => x.view === vn);
      if (!tl || !v) continue;
      const b = v.base, t = v.trials[k];
      const l2 = k === 'before' ? `${big(b.drawn)} drawn, ${big(b.seen)} seen (${pc(b.hidden)} hidden)` : `${big(t.drawn)} drawn (${pc(t.drawn / Math.max(1, b.drawn))}), ${pc3(t.diff.over24)} px differ`;
      list.push({ url: tl.url, label: `${vn}, ${label}\n${l2}` });
    }
    const url = await page.evaluate(([title, l]) => HB.sheet(title, l, 3, 400, 250), [`${tag}: before and after each cut (outside, edge, inside)`, list]);
    R.sheet = save(`${tag}-sheet.png`, url);
  }
}
if (JSONF) fs.writeFileSync(JSONF, JSON.stringify({ size: [W, H], info: INFO, results }, null, 1));
if (PNGS.length) console.error(`pictures: ${PNGS.length} in ${path.resolve(PICS)}`);
await browser.close(); await srv.close();
