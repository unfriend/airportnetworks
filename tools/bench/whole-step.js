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
async function wholeStep(api, args) {
  const SL = 5, CAP = Math.max(10, Math.min(2600, +(args && args.cap) || 1500)) * 1000, t0 = Date.now();
  const ch = {}, slices = [], r2 = v => Math.round(v * 100) / 100;
  let still = 0, last = -1, why = 'cap', prevEnd = null;
  const a0 = api.app();
  while (Date.now() - t0 < CAP) {
    const a = api.app();
    if (!a || a.mode !== a0.mode) { why = 'mode ' + (a && a.mode); break; }
    if (!a.playing || a.t === last) { if (++still >= 2) { why = a.playing ? 'time stands' : 'not playing'; break; } } else still = 0;
    last = a.t;
    const w0 = Date.now(), s = await api.measure(SL), w1 = Date.now(), b = api.app();
    const k = String(a.chapter), c = ch[k] || (ch[k] = { ch: a.chapter, from: a.t, to: a.t, sec: 0, gap: 0, n: 0, sum: 0, miss: 0, p95: 0, max: 0, js: 0, cross: 0, w0, w1, worst: null });
    const n = s.n || 0, mean = s.mean || 0, miss = s.miss || 0;
    // (story seconds measured by nobody: between the last slice's end and this one's start, and the measure's own settling)
    if (prevEnd !== null && a.t > prevEnd) c.gap += a.t - prevEnd;
    if (b && b.mode === a0.mode && b.t - a.t > SL) c.gap += b.t - a.t - SL;
    prevEnd = b && b.mode === a0.mode ? b.t : null;
    if (b && b.chapter !== a.chapter) c.cross++;
    c.sec += SL; c.n += n; c.sum += mean * n; c.miss += miss; c.p95 = Math.max(c.p95, s.p95 || 0); c.max = Math.max(c.max, s.max || 0); c.js = Math.max(c.js, s.js || 0);
    c.to = b && b.mode === a0.mode ? b.t : a.t + SL; c.w1 = w1;
    if (!c.worst || miss > c.worst.miss) c.worst = { t: a.t, mean, miss, max: s.max || 0 };
    if (slices.length < 400) slices.push([a.t, a.chapter, mean, miss, s.max || 0, w0]);
  }
  const out = Object.values(ch).map(c => ({ ch: c.ch, from: c.from, to: r2(c.to), sec: c.sec, gap: r2(c.gap), n: c.n, mean: c.n ? r2(c.sum / c.n) : null,
    p95: c.p95, max: c.max, miss: c.miss, js: c.js, cross: c.cross, w0: c.w0, w1: c.w1, worst: c.worst }));
  // (a bad slice: 5 missed frames or more, or a mean past 8.6 ms, just over a 120 Hz frame)
  const bad = slices.filter(s => s[3] >= 5 || s[2] > 8.6).slice(0, 60);
  return { story: api.story(), mode: a0.mode, why, ran: Math.round((Date.now() - t0) / 1000), cap: CAP / 1000, sl: SL, chapters: out, slices, bad };
}
