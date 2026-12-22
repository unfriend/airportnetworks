// The script step of bench/plans/dive3-gate.json (All the way in 3's gate; packages/dive3/src/notes/G.md): one still test at a
// time by the story's own switch dive3.probe (packages/dive3/src/sets/probe.js), there and back with the empty eye between,
// each settled, then measured for `sec` seconds. The GPU's share comes from the adb helper's rows inside each stretch's w0 to
// w1, so packages/dive3/src/gate-read.mjs reads the record. fill.<n> is the empty eye under the story's plain layer of n
// operations (dive3.fill): the plan's cost line itself, measured beside the materials. Pictures first, both eyes side by side
// where the renderer lets them be had (the bench's own picture is the left eye's), so the cut can be judged in each eye.
// args: { names, sec (6), settle (1.5 s), pics (names) }
// (a declared function, so node --check reads the file; the plan's "call" runs it)
async function dive3Gate(api, args) {
  const a = args || {}, sec = Math.min(20, Math.max(3, +a.sec || 6)), settle = Math.max(0.5, +a.settle || 1.5);
  if (api.peek('typeof diveProbe') !== 'function') return { err: 'this story has no probes: an older dive3 is on show' };
  const know = api.peek('Object.keys(DIVE_PROBES)'), names = (a.names || know.filter(n => n !== 'empty')).filter(n => know.includes(n) || /^fill\.\d+$/.test(n));
  const set = async (n, ms) => { const f = /^fill\.(\d+)$/.exec(n); api.ab('dive3.probe', f ? 'empty' : n); api.ab('dive3.fill', f ? +f[1] : 0); await api.wait(ms); };
  const out = { story: api.story(), hz: null, sec, settle, build: null, says: {}, pics: [], segs: [] };
  out.hz = (HOST.session && HOST.session.frameRate) || null;
  try { out.build = api.peek('LOAD.ms.filter(x => x[1] > 0)'); } catch (e) { /* a story still loading */ }
  // (both eyes: the notebook's picture reads the viewport of the first eye it is handed, so it is handed one as wide as both;
  // three.js asks for the camera with nothing in hand and gets its own)
  const both = async n => {
    const x = HOST.renderer.xr, was = x.getCamera, layer = HOST.session && HOST.session.renderState.baseLayer;
    let two = false;
    if (layer && layer.framebufferWidth) x.getCamera = function (...c) {
      const cam = was.apply(x, c); if (!c.length || !cam || !cam.cameras || !cam.cameras.length) return cam;
      two = true; const v = { x: 0, y: 0, z: layer.framebufferWidth, w: layer.framebufferHeight }, eye = Object.create(cam.cameras[0], { viewport: { value: v } });
      return Object.create(cam, { cameras: { value: [eye].concat(cam.cameras.slice(1)) } });
    };
    try { const o = await api.pic({ w: 1280 }); out.pics.push({ name: n, n: o.n, w: o.w, h: o.h, both: two && o.w > 1.5 * o.h }); } catch (e) { out.pics.push({ name: n, err: String(e && e.message || e).slice(0, 160) }); }
    finally { if (Object.prototype.hasOwnProperty.call(x, 'getCamera')) x.getCamera = was; }
  };
  try {
    for (const n of a.pics || []) if (know.includes(n)) { await set(n, 700); await both(n); }
    const seq = ['empty', ...names, 'empty', ...names.slice().reverse(), 'empty'];
    for (let k = 0; k < seq.length; k++) {
      const n = seq[k]; await set(n, settle * 1000);
      if (!out.says[n]) { out.says[n] = api.peek('JSON.parse(JSON.stringify(diveProbeSay()))'); const f = /^fill\.(\d+)$/.exec(n); if (f) out.says[n] = { name: n, ops: +f[1], over: 1, tris: 0, draws: 1, ms: Math.round(26 + .95 * f[1]) / 100 }; }
      const w0 = Date.now(), s = await api.measure(sec), w1 = Date.now();
      out.segs.push({ k, name: n, w0, w1, n: s.n, mean: s.mean, p95: s.p95, max: s.max, miss: s.miss, calls: s.calls, tri: s.tri, js: s.js, gl: (s.three && s.three.glErr) || 0 });
    }
  } finally { api.ab('dive3.fill', 0); api.ab('dive3.probe', ''); }
  await api.frames(3);
  out.left = api.peek('DPROBE.on === "" && !DPROBE.g');   // (nothing of the probes left once the switch is off)
  return out;
}
