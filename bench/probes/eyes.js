// A bench probe (tools/bench/SPEC.md 44.10; three.js stage 1, plan row TJ): r187's order of the eyes against r128's, in the
// story on show and one headset session. THREE.COMPAT.eyeOrder 'eye' (arm a: r187's own, each eye's whole list in turn) or
// 'object' (arm b: r128's, each object drawn for both eyes, three-compat.js), set for a stretch each in the order asked
// (abba by default), settled, then measured; the page's own value put back after. Each stretch also says how many renders
// three-compat.js drew in r128's order and how many it gave back to r187's (misses, and why: COMPAT.eyeWhy's reasons), so
// an arm b that never took is seen; they count top-level renders, two a frame where a page renders two lit scenes, so
// frames is read against n. Refused on r128 (no eye order there) and outside a headset session.
// args: { sec (2 to 60, 10), settle (0 to 30 s, 2), order ('abba', 'baab' or 'abab'), rounds (1 to 4, 1) }
HOST.bench.probe('eyes', async (api, args) => {
  const C = window.THREE && THREE.COMPAT;
  if (!C || !('eyeOrder' in C)) return { why: 'no eye order on this page (three.js r' + (window.THREE ? THREE.REVISION : '?') + ')' };
  if (!HOST.session) return { why: 'no headset session' };
  const a = args && typeof args === 'object' ? args : {}, cl = (v, lo, hi, d) => (Number.isFinite(+v) && v !== null && v !== '' ? Math.min(hi, Math.max(lo, +v)) : d);
  const sec = cl(a.sec, 2, 60, 10), settle = cl(a.settle, 0, 30, 2), rounds = Math.round(cl(a.rounds, 1, 4, 1));
  const seq = (['abba', 'baab', 'abab'].includes(a.order) ? a.order : 'abba').repeat(rounds), was = C.eyeOrder, segs = [];
  const r2 = x => Math.round(x * 100) / 100;
  const whyOf = w0 => { const w = {}; for (const k in C.eyeWhy || {}) if (C.eyeWhy[k] - (w0[k] || 0) > 0) w[k] = C.eyeWhy[k] - (w0[k] || 0); return w; };
  const sum = L => L.reduce((w, s) => { for (const k in s.why) w[k] = (w[k] || 0) + s.why[k]; return w; }, {});
  try {
    for (let k = 0; k < seq.length; k++) {
      const arm = seq[k];
      C.eyeOrder = arm === 'a' ? 'eye' : 'object';
      await api.wait(settle * 1000);
      const f0 = C.eyeFrames || 0, m0 = C.eyeMisses || 0, w0 = Object.assign({}, C.eyeWhy), g = await api.measure(sec);
      const o = { arm, eyes: C.eyeOrder, frames: (C.eyeFrames || 0) - f0, misses: (C.eyeMisses || 0) - m0, why: whyOf(w0) };
      if (g) for (const f of ['n', 'mean', 'p50', 'p95', 'max', 'miss', 'js', 'calls', 'tri', 'views', 'dur', 'three']) if (g[f] !== undefined) o[f] = g[f];
      segs.push(o);
    }
  } finally { C.eyeOrder = was; }
  const armOf = x => {
    const L = segs.filter(s => s.arm === x && s.n), n = L.reduce((t, s) => t + s.n, 0);
    const avg = f => { const v = L.map(s => s[f]).filter(v => Number.isFinite(+v) && v !== null); return v.length ? r2(v.reduce((t, v) => t + +v, 0) / v.length) : null; };
    return { eyes: x === 'a' ? 'eye' : 'object', n, mean: n ? r2(L.reduce((t, s) => t + s.mean * s.n, 0) / n) : null, p95: avg('p95'), miss: L.reduce((t, s) => t + (+s.miss || 0), 0),
      frames: L.reduce((t, s) => t + s.frames, 0), misses: L.reduce((t, s) => t + s.misses, 0), why: sum(L) };
  };
  const A = armOf('a'), B = armOf('b');
  return { story: api.story(), app: api.app(), rev: String(THREE.REVISION), sec, settle, order: seq.toUpperCase(), segs, arms: { a: A, b: B }, bMinusA: A.mean !== null && B.mean !== null ? r2(B.mean - A.mean) : null, kept: was };
});
