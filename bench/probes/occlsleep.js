// A bench probe (tools/bench/SPEC.md 45, plan row OL, 16 December 2026: the owner, "Occlusion still not working sometimes,
// why?"): real-world occlusion across a sleep. It reads occlusion's state and the report's depth before, waits for the
// headset's session to be hidden (the adb helper's sleep step lets the headset sleep as if taken off: bench.mjs run occl-sleep
// --sleep 60) and visible again, then reads them 1, 10 and 60 s after waking (args.at). Read-only: one visibilitychange
// listener on the session while it waits, taken off at the end. args: { wait (s to wait for the hide, 120: the helper fails its step within about 25 s when the headset does not sleep), back (s to wait
// for the wake, 1900), at (seconds after waking, [1, 10, 60]) }. Returns { before, hid, woke, after: [...], verdict }:
// each reading { at, w, vis, xr, st, why, line, mode, own, smooth, quad, depth, ago, active, renews, roomRenews, redecides,
// resumes, bindings, tries, gaveUp, hidLast, report }. verdict: 'back' (granted at the last reading), 'stopped', 'gave up',
// 'no session' or the state the last reading had. Only a real Quest shows any of it (untested until run).
HOST.bench.probe('occlsleep', async (api, args) => {
  const A = args && typeof args === 'object' ? args : {};
  const waitS = Math.min(900, Math.max(5, +A.wait || 120)), backS = Math.min(3600, Math.max(5, +A.back || 1900));
  const at = (Array.isArray(A.at) ? A.at : [1, 10, 60]).map(Number).filter(x => x >= 0 && x <= 600).slice(0, 8).sort((a, b) => a - b);
  const G = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
  const O = HOST.occlusion;
  const read = t0 => {
    const s = G(() => O.state(), null), now = performance.now(), d = (s && s.depth) || null, x = (s && s.status) || {};
    return {
      at: t0 ? Math.round((Date.now() - t0) / 100) / 10 : null, w: Date.now(), vis: G(() => HOST.session.visibilityState, 'no session'), xr: api.session(),
      st: x.st || '', why: x.why || '', line: G(() => O.line(), ''), mode: s ? s.mode : '', own: s ? s.own : '', smooth: s ? s.smooth : null, quad: s ? s.quad : null,
      depth: d ? { enabled: d.enabled, usage: d.usage || '', format: d.format || '', why: d.why || '', shape: d.shape || '', used: d.used || '', decided: d.decided, eyes: d.eyes, frames: d.frames, valid: d.valid, errors: d.errors } : null,
      ago: s && s.lastDepthAt ? Math.round(now - s.lastDepthAt) : -1, active: s ? s.depthActive : null,
      renews: s ? s.renews : 0, roomRenews: s ? s.roomRenews : 0, redecides: s ? s.redecides : 0, resumes: s ? s.resumes : 0, bindings: s ? s.bindings : 0,
      tries: s ? s.tries : null, gaveUp: s ? s.gaveUp : null, hidLast: s ? s.hidLast : 0, report: G(() => HOST.bench.depth(), null),
    };
  };
  if (!O || !O.state) return { why: 'occlusion.js is not loaded (no AR session yet?)' };
  const out = { before: read(0), hid: null, woke: null, after: [], events: [] };
  const S = HOST.session;
  if (!S || !out.before.xr) { out.why = 'no headset session'; return out; }
  if (!O.ar()) out.note = 'the session is not AR: occlusion draws nothing in VR';
  // the session's own visibility changes, as they come (a hidden page's timers may run late: these carry the true times)
  const t00 = Date.now(), ev = e => { if (out.events.length < 40) out.events.push({ w: Date.now(), s: Math.round((Date.now() - t00) / 100) / 10, vis: G(() => S.visibilityState, '?') }); };
  const q = HOST.quiet; HOST.quiet = true;
  try { S.addEventListener('visibilitychange', ev); } finally { HOST.quiet = q; }
  try {
    api.log('waiting up to ' + waitS + ' s for the session to be hidden (the helper\'s sleep step)');
    const hidden = () => HOST.session !== S || G(() => S.visibilityState, 'visible') !== 'visible';
    try { await api.until(hidden, waitS * 1000); } catch (e) { out.why = 'the session was never hidden in ' + waitS + ' s (no sleep step, or the helper could not let it sleep)'; out.after.push(read(0)); return out; }
    out.hid = { w: Date.now(), s: Math.round((Date.now() - t00) / 100) / 10, vis: G(() => S.visibilityState, 'ended'), same: HOST.session === S };
    // (visible again: this session, or a new one when the sleep ended it and the bench entered AR again)
    try { await api.until(() => !!HOST.session && G(() => HOST.session.visibilityState, '') === 'visible', backS * 1000); } catch (e) { out.why = 'the session was not visible again in ' + backS + ' s'; out.after.push(read(0)); return out; }
    const t1 = Date.now();
    out.woke = { w: t1, s: Math.round((t1 - t00) / 100) / 10, slept: Math.round((t1 - out.hid.w) / 100) / 10, same: HOST.session === S };
    for (const s of at) {
      const left = t1 + s * 1000 - Date.now();
      if (left > 0) await api.wait(left);
      out.after.push(read(t1));
    }
  } finally { try { S.removeEventListener('visibilitychange', ev); } catch (e) { /* gone */ } }
  const last = out.after[out.after.length - 1];
  out.verdict = !last ? 'none' : !last.xr ? 'no session' : last.st === 'granted' ? 'back' : last.st || 'unknown';
  return out;
});
