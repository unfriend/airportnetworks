// A bench probe (tools/bench/SPEC.md 10; takes, v303): a synthetic take (bench/takes/walk.json, written by
// tools/takes/make.mjs) played in the story on show as a copy's takes would be (HOST.takes.inject: on this device only, never
// written anywhere), and what it costs and where it stands. The story should be playing in story mode (a plan's open, then
// seek with play). args: sec (1 to 10, 5) a segment; takes (1 to 4, 1) copies of the take side by side, 0.8 m apart; rec
// (true) a recording segment too. Segments, in this order: before (no take), during (the takes shown), seek (the first 2 s
// after a seek 2 s back while they play: the warm-up after a jump, its max and misses), after (no take again: before and
// after together are the baseline, so the story's own drift over the probe is not counted as the takes'), and rec (a take
// recorded without a voice, the live mirror drawn: the recording headset's cost; dropped after, nothing kept; only in
// developer mode, else its reason). Reports the segments (mean, p50, p95, max, miss, calls, tri, js), during and rec less
// the baseline, the draw set's stats (rows, draws), the first figure's head in the world, the story's frame (the floor
// under it, its heading), where the take says the head is at that moment carried into the world by that frame (they should
// agree within 2 cm) and the distance between the two. The voice, its panner and a real take's file parse are not in it
HOST.bench.probe('takes', async (api, args) => {
  const sec = Math.min(10, Math.max(1, +(args && args.sec) || 5)), count = Math.min(4, Math.max(1, Math.round(+(args && args.takes) || 1))), rec = !(args && args.rec === false);
  if (!api.session()) return { story: api.story(), why: 'no headset session: takes are drawn only in a headset' };
  if (!HOST.takes && HOST.mods) await HOST.mods.load('takes', true);
  if (!HOST.takes || !HOST.takes.inject) return { story: api.story(), why: 'takes.js did not load' };
  const A0 = api.app();
  if (!A0 || A0.mode !== 'story') return { story: api.story(), why: 'not in story mode (seek with play first)', app: A0 };
  const r = await fetch('bench/takes/walk.json?t=' + Date.now(), { cache: 'no-store' });
  if (!r.ok) return { story: api.story(), why: 'bench/takes/walk.json answered ' + r.status };
  const doc = await r.json();
  const pick = g => (g ? { n: g.n, mean: g.mean, p50: g.p50, p95: g.p95, max: g.max, miss: g.miss, calls: g.calls, tri: g.tri, js: g.js } : null);
  const less = (a, b) => (a && b ? { mean: +(a.mean - b.mean).toFixed(3), p95: +(a.p95 - b.p95).toFixed(3), max: +(a.max - b.max).toFixed(3), calls: a.calls - b.calls, tri: a.tri - b.tri, js: +((a.js || 0) - (b.js || 0)).toFixed(3) } : null);
  const before = pick(await api.measure(sec));
  const A1 = api.app(), got = HOST.takes.inject(doc, A1.t, { count });
  if (!got) return { story: api.story(), why: 'the take was refused', before };
  let shown = true;
  try { await api.until(() => HOST.takes.state().figs.filter(f => got.ns.includes(f.n) && f.shown).length >= count, 8000); } catch (e) { shown = false; }
  const during = shown ? pick(await api.measure(sec)) : null;
  // where it stands, read at one moment: the figure's head, the frame, the take's own head carried by that frame
  const S = HOST.takes.state(), A2 = api.app(), F = S.figs.find(f => f.n === got.n) || null, P = HOST.takes.poseAt(got.n, A2.t);
  let want = null, off = null;
  if (P && S.frame) {
    const c = Math.cos(S.frame.yaw), s = Math.sin(S.frame.yaw), h = P.h, o = S.frame.o;
    want = [o[0] + c * h[0] + s * h[2], o[1] + h[1], o[2] - s * h[0] + c * h[2]].map(v => Math.round(v * 1000) / 1000);
    if (F) off = Math.round(Math.hypot(F.head[0] - want[0], F.head[1] - want[1], F.head[2] - want[2]) * 1000) / 1000;
  }
  // (a seek 2 s back while the takes play: every figure planted and warmed again, one a frame)
  let seek = null;
  if (shown) { api.peek('APP.seek(Math.max(0, APP.t - 2))'); api.peek('(APP.playing = true, 0)'); seek = pick(await api.measure(2)); }
  HOST.takes.inject(null);
  await api.frames(10);
  const after = pick(await api.measure(sec));
  const base = before && after ? { mean: (before.mean + after.mean) / 2, p95: (before.p95 + after.p95) / 2, max: Math.max(before.max, after.max), calls: Math.round((before.calls + after.calls) / 2), tri: Math.round((before.tri + after.tri) / 2), js: ((before.js || 0) + (after.js || 0)) / 2 } : before;
  // (a recording: the head and hands sampled, the mirror drawn; dropped after)
  let recSeg = null, recWhy = '';
  if (rec) {
    if (!HOST.takes.record({ voice: false })) recWhy = 'refused: ' + (HOST.takes.state().why || 'a take is waiting for Keep or Drop');
    else {
      try { await api.until(() => { const st = HOST.takes.state(); return st.rec && st.rec.phase === 'rec' && st.mirror.shown; }, 8000); } catch (e) { recWhy = 'the mirror never showed: ' + JSON.stringify(HOST.takes.state().rec); }
      if (!recWhy) recSeg = pick(await api.measure(sec));
      HOST.takes.stop('menu'); HOST.takes.drop();
    }
  }
  const diff = less(during, base);
  api.log(`takes: ${count} ${shown ? 'shown' : 'never shown'}; mean ${base ? base.mean.toFixed(3) : '?'} -> ${during ? during.mean : '?'} ms; seek max ${seek ? seek.max : '?'} ms; rec ${recSeg ? recSeg.mean : recWhy || 'off'}; head off by ${off} m`);
  return { story: api.story(), xr: api.session(), sec, count, shown, playing: !!A2.playing, t: A2.t, take: got, before, during, seek, after, rec: recSeg, recWhy, diff, recDiff: less(recSeg, base),
    set: S.set, fig: F, frame: S.frame, want, off, show: S.show, act: S.act };
});
