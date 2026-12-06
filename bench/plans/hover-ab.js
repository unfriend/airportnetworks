// A bench script step (tools/bench/SPEC.md 14, 23): the hover patches of v291 (slice T3) off and on, the switch engine.hover
// 0 against 1, on the story the job has open, in explore mode. A pretend right hand (api.rays, world: true) points at the
// buttons of the main panel and of the footer in turn, a new one every args.step s (0.15), for args.sec s (20) a stretch,
// each target aimed at from args.back m (0.6) in front of its panel along the panel's facing, so nothing else is nearer.
// The stretches run in the order args.order (ABBA twice: 0 1 1 0 0 1 1 0), each after api.ab and a settle of args.settle s
// (2); each is a measured rays run (its segment: n, mean, p50, p95, max, miss, js, calls) with the headset's Date.now() at
// its ends (w0, w1: the adb helper's GPU rows) and the panels' counters over it: paints (P.nd), whole uploads (P.full),
// band sends (P.faded), hover patches (P.hovPatched), patches (P.patched), patched pixels (P.patchPx).
// The body of an async function (api, args) returning JSON. args: { sec, step, back, order, settle }
const sec = Math.max(2, Math.min(60, +args.sec || 20)), step = Math.max(0.05, Math.min(2, +args.step || 0.15)), back = +args.back || 0.6;
const order = Array.isArray(args.order) ? args.order : [0, 1, 1, 0, 0, 1, 1, 0], settle = Math.max(0, Math.min(10, +args.settle || 2));
if (!api.peek('typeof panelTick === "function" && !!XR.main && !!XR.foot')) return { err: 'no panels in this story' };
if (api.peek('APP.mode') !== 'explore') api.peek('XR.stories = false; XR.kbd.open = false; APP.playing = false; APP.enterExplore(), 0');
await api.frames(30);
// (a panel never painted yet has no buttons: one forced paint, before anything is measured)
api.peek('[XR.main, XR.foot].forEach(P => { if (!P.regions.length) panelTick(P, performance.now(), true); }), 0');
// the targets: each button of both panels (not one that covers half its panel or more), its middle in the room's frame and
// the panel's facing (local +z: the plane's front, the side a ray must come from)
const TG = `JSON.stringify((() => { const out = []; for (const pn of ['main', 'foot']) { const P = XR[pn], m = P.mesh;
  m.updateWorldMatrix(true, false); const g = m.geometry.parameters, n = new THREE.Vector3(0, 0, 1).transformDirection(m.matrixWorld), seen = new Set();
  for (const r of P.regions) { if (!r || r.id == null || seen.has(r.id) || r.w * r.h >= 0.5 * P.w * P.h) continue; seen.add(r.id);
    const cx = r.x + r.w / 2, cy = r.y + r.h / 2, p = new THREE.Vector3((cx / P.w - 0.5) * g.width, (0.5 - cy / P.h) * g.height, 0.002).applyMatrix4(m.matrixWorld);
    out.push({ pn, id: String(r.id), p: p.toArray(), n: n.toArray() }); } } return out; })())`;
const T = JSON.parse(api.peek(TG));
if (T.length < 2) return { err: 'fewer than two buttons to point at', targets: T.length };
// alternate the panels where both have buttons, so most steps change panel or button
const M = T.filter(t => t.pn === 'main'), F = T.filter(t => t.pn === 'foot'), seq = [];
for (let i = 0; i < Math.max(M.length, F.length); i++) { if (i < M.length) seq.push(M[i]); if (i < F.length) seq.push(F[i]); }
const N = Math.floor(sec / step), path = [];
const r4 = x => Math.round(x * 1e4) / 1e4;
for (let k = 0; k < N && path.length < 598; k++) {
  const t = seq[k % seq.length], hp = t.p.map((v, j) => r4(v + t.n[j] * back));
  path.push({ at: r4(k * step), p: hp, look: t.p.map(r4) }, { at: r4(k * step + step - 0.001), p: hp, look: t.p.map(r4) });
}
const CNT = `JSON.stringify(['main', 'foot'].map(pn => { const P = XR[pn]; return [P.nd || 0, P.full || 0, P.faded || 0, P.hovPatched || 0, P.patched || 0, P.patchPx || 0]; }))`;
const KEYS = ['paints', 'whole', 'bands', 'hoverPatches', 'patches', 'patchPx'];
const out = { story: api.story(), order, sec, step, back, targets: T.map(t => t.pn + ':' + t.id), segs: [] };
try {
  for (let k = 0; k < order.length; k++) {
    const a = order[k];
    api.ab('engine.hover', a);
    await api.wait(settle * 1000);
    const c0 = JSON.parse(api.peek(CNT)), w0 = Date.now();
    const r = await api.rays({ hand: 1, sec, path, world: true, measure: true });
    const w1 = Date.now(), c1 = JSON.parse(api.peek(CNT)), s = r.seg || {};
    const cnt = {};
    ['main', 'foot'].forEach((pn, i) => { cnt[pn] = {}; KEYS.forEach((key, j) => { cnt[pn][key] = c1[i][j] - c0[i][j]; }); });
    out.segs.push({ arm: a, k, w0, w1, n: s.n, mean: s.mean, p50: s.p50, p95: s.p95, max: s.max, miss: s.miss, js: s.js, calls: s.calls, hovers: r.hovers, frames: r.frames, cnt });
    api.log(`stretch ${k} engine.hover=${a}: p50 ${s.p50} p95 ${s.p95} miss ${s.miss} hovers ${r.hovers}/${r.frames}`);
  }
} finally { api.ab('engine.hover', 0); }
return out;
