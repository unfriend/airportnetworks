// A bench probe (tools/bench/SPEC.md 10; takes, v303): a synthetic take (bench/takes/walk.json, written by
// tools/takes/make.mjs) played in the story on show as a copy's take would be (HOST.takes.inject: on this device only, never
// written anywhere), and what it costs and where it stands. The story should be playing in story mode (a plan's open, then
// seek with play). Measures args.sec s (1 to 10, 5) without the take, then as many with it once its figure shows, then
// takes it away. Reports both segments (mean, p95, miss, calls, tri, js), their differences, the draw set's stats (rows,
// draws), the figure's head in the world, the story's frame (the floor under it, its heading), where the take says the
// head is at that moment carried into the world by that frame (they should agree within 2 cm), and the viewer's distance.
HOST.bench.probe('takes', async (api, args) => {
  const sec = Math.min(10, Math.max(1, +(args && args.sec) || 5));
  if (!api.session()) return { story: api.story(), why: 'no headset session: takes are drawn only in a headset' };
  if (!HOST.takes && HOST.mods) await HOST.mods.load('takes', true);
  if (!HOST.takes || !HOST.takes.inject) return { story: api.story(), why: 'takes.js did not load' };
  const A0 = api.app();
  if (!A0 || A0.mode !== 'story') return { story: api.story(), why: 'not in story mode (seek with play first)', app: A0 };
  const r = await fetch('bench/takes/walk.json?t=' + Date.now(), { cache: 'no-store' });
  if (!r.ok) return { story: api.story(), why: 'bench/takes/walk.json answered ' + r.status };
  const doc = await r.json();
  const pick = g => (g ? { n: g.n, mean: g.mean, p50: g.p50, p95: g.p95, max: g.max, miss: g.miss, calls: g.calls, tri: g.tri, js: g.js } : null);
  const before = pick(await api.measure(sec));
  const A1 = api.app(), got = HOST.takes.inject(doc, A1.t);
  if (!got) return { story: api.story(), why: 'the take was refused', before };
  let shown = true;
  try { await api.until(() => HOST.takes.state().figs.some(f => f.n === got.n && f.shown), 8000); } catch (e) { shown = false; }
  const during = shown ? pick(await api.measure(sec)) : null;
  // where it stands, read at one moment: the figure's head, the frame, the take's own head carried by that frame
  const S = HOST.takes.state(), A2 = api.app(), F = S.figs.find(f => f.n === got.n) || null, P = HOST.takes.poseAt(got.n, A2.t);
  let want = null, off = null;
  if (P && S.frame) {
    const c = Math.cos(S.frame.yaw), s = Math.sin(S.frame.yaw), h = P.h, o = S.frame.o;
    want = [o[0] + c * h[0] + s * h[2], o[1] + h[1], o[2] - s * h[0] + c * h[2]].map(v => Math.round(v * 1000) / 1000);
    if (F) off = Math.round(Math.hypot(F.head[0] - want[0], F.head[1] - want[1], F.head[2] - want[2]) * 1000) / 1000;
  }
  HOST.takes.inject(null);
  const diff = before && during ? { mean: +(during.mean - before.mean).toFixed(3), p95: +(during.p95 - before.p95).toFixed(3), calls: during.calls - before.calls, tri: during.tri - before.tri, js: +((during.js || 0) - (before.js || 0)).toFixed(3) } : null;
  api.log(`takes: ${shown ? 'shown' : 'never shown'}; mean ${before ? before.mean : '?'} -> ${during ? during.mean : '?'} ms; head off by ${off} m`);
  return { story: api.story(), xr: api.session(), sec, shown, playing: !!A2.playing, t: A2.t, take: got, before, during, diff,
    set: S.set, fig: F, frame: S.frame, want, off, show: S.show, act: S.act };
});
