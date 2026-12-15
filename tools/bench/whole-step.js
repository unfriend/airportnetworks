// The whole-story run's script step (tools/bench/SPEC.md, section 20): `node tools/bench/bench.mjs whole <key>` sends this
// file's function with a call to it as a `script` step (section 14: a relay with --bench-scripts only), after an `open`
// and a `seek` to t 0 with play. It plays the story as a person gets it, from its first second, and measures it in
// slices of api.measure(SL) until the mode changes (the story's end opens explore mode), story time stands or the cap.
// Returns { story, mode, why, ran, cap, sl, chapters: [...], slices: [...], bad: [...] } (section 20 has each field).
// Known gaps, said in the result and by `whole --read`: each measure settles and keeps the view first, so about one
// second in six falls between two slices (`gap`, story seconds per chapter that no slice measured); a slice is the
// chapter's it began in (`cross` counts slices that ran into the next chapter); a story with no narration (crowds) opens
// explore mode by itself after about 12 s, so only that is measured; the cap (args.cap seconds, 1500 by default) ends a
// story longer than it.
// Pictures (args.pics, SPEC 44.5, v364, plan row TJ): one in the middle of each of n chapters spread over the story, at most
// 19 (the job's last pic step makes 20), each taken between two slices once story time has passed its chapter's middle; the
// slice after a picture is shorter by the story seconds the picture took, so the slices after it start where they would without
// pictures (tools/bench/test.mjs --only whole compares the two). A picture that fails is said in pics and the run goes on.
// hitches: frames over 25 ms (h25) and GL errors (gl, from the measure's three record) counted per chapter.
async function wholeStep(api, args) {
  const SL = 5, CAP = Math.max(10, Math.min(2600, +(args && args.cap) || 1500)) * 1000, t0 = Date.now();
  const ch = {}, slices = [], r2 = v => Math.round(v * 100) / 100, pics = [];
  let still = 0, last = -1, why = 'cap', prevEnd = null;
  const a0 = api.app();
  // (the chapters' starts as the bench reads them, and the n chapters spread over them whose middles get a picture)
  const want = Math.max(0, Math.min(19, Math.floor(+(args && args.pics) || 0)));
  let todo = [];
  if (want && api.pic) {
    let st = null;
    try { st = api.peek('Array.isArray(CH) ? CH.map(c => +(c.na !== undefined ? c.na : c.a) || 0) : null'); } catch (e) { st = null; }
    if (Array.isArray(st) && st.length) {
      const C = st.length, lens = st.slice(1).map((v, i) => v - st[i]).filter(v => v > 0), typ = lens.length ? lens.sort((x, y) => x - y)[lens.length >> 1] : 30;
      const idx = want >= C ? st.map((v, i) => i) : want === 1 ? [(C - 1) >> 1] : [...new Set(Array.from({ length: want }, (v, i) => Math.round(i * (C - 1) / (want - 1))))];
      todo = idx.map(i => ({ ch: i, at: r2(st[i] + ((i + 1 < C ? st[i + 1] : st[i] + typ) - st[i]) / 2) }));
    } else pics.push({ err: 'no chapters to spread pictures over' });
  }
  let short = 0;
  while (Date.now() - t0 < CAP) {
    let a = api.app();
    if (!a || a.mode !== a0.mode) { why = 'mode ' + (a && a.mode); break; }
    if (!a.playing || a.t === last) { if (++still >= 2) { why = a.playing ? 'time stands' : 'not playing'; break; } } else still = 0;
    last = a.t;
    // (a chapter's picture once its middle has passed, while the story is still in it; one passed by is said and dropped)
    while (todo.length && (a.chapter > todo[0].ch || (a.chapter === todo[0].ch && a.t >= todo[0].at))) {
      const p = todo.shift();
      if (a.chapter !== p.ch) { pics.push({ ch: p.ch, at: p.at, err: 'passed by' }); continue; }
      const p0 = a.t;
      try { const o = await api.pic({ w: 640 }); pics.push({ ch: p.ch, at: p.at, t: a.t, n: o && o.n }); } catch (e) { pics.push({ ch: p.ch, at: p.at, t: a.t, err: String(e && e.message || e).slice(0, 120) }); }
      a = api.app();
      if (!a || a.mode !== a0.mode) break;
      short += Math.max(0, a.t - p0);   // (the story seconds the picture took: the next slice is that much shorter)
    }
    if (!a || a.mode !== a0.mode) { why = 'mode ' + (a && a.mode); break; }
    const sl = short ? Math.max(1, r2(SL - short)) : SL;
    short = 0;
    const w0 = Date.now(), s = await api.measure(sl), w1 = Date.now(), b = api.app();
    const k = String(a.chapter), c = ch[k] || (ch[k] = { ch: a.chapter, from: a.t, to: a.t, sec: 0, gap: 0, n: 0, sum: 0, miss: 0, p95: 0, max: 0, js: 0, cross: 0, h25: 0, gl: 0, w0, w1, worst: null });
    const n = s.n || 0, mean = s.mean || 0, miss = s.miss || 0;
    // (story seconds measured by nobody: between the last slice's end and this one's start, and the measure's own settling)
    if (prevEnd !== null && a.t > prevEnd) c.gap += a.t - prevEnd;
    if (b && b.mode === a0.mode && b.t - a.t > sl) c.gap += b.t - a.t - sl;
    prevEnd = b && b.mode === a0.mode ? b.t : null;
    if (b && b.chapter !== a.chapter) c.cross++;
    c.sec = r2(c.sec + sl); c.n += n; c.sum += mean * n; c.miss += miss; c.p95 = Math.max(c.p95, s.p95 || 0); c.max = Math.max(c.max, s.max || 0); c.js = Math.max(c.js, s.js || 0);
    c.h25 += s.h25 || 0; c.gl += (s.three && s.three.glErr) || 0;
    c.to = b && b.mode === a0.mode ? b.t : a.t + sl; c.w1 = w1;
    if (!c.worst || miss > c.worst.miss) c.worst = { t: a.t, mean, miss, max: s.max || 0 };
    if (slices.length < 400) slices.push([a.t, a.chapter, mean, miss, s.max || 0, w0, s.h25 || 0, sl]);
  }
  const out = Object.values(ch).map(c => ({ ch: c.ch, from: c.from, to: r2(c.to), sec: c.sec, gap: r2(c.gap), n: c.n, mean: c.n ? r2(c.sum / c.n) : null,
    p95: c.p95, max: c.max, miss: c.miss, js: c.js, cross: c.cross, h25: c.h25, gl: c.gl, w0: c.w0, w1: c.w1, worst: c.worst }));
  // (a bad slice: 5 missed frames or more, or a mean past 8.6 ms, just over a 120 Hz frame)
  const bad = slices.filter(s => s[3] >= 5 || s[2] > 8.6).slice(0, 60);
  for (const p of todo) pics.push({ ch: p.ch, at: p.at, err: 'not reached' });
  return { story: api.story(), mode: a0.mode, why, ran: Math.round((Date.now() - t0) / 1000), cap: CAP / 1000, sl: SL, chapters: out, slices, bad, ...(want ? { pics } : {}) };
}
