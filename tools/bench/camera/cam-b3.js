// Camera check, part B3 (a bench script): the sharper ask. The next AR session is first asked for with the camera as a
// REQUIRED feature (a browser that does not have it refuses at once; one that has it asks the wearer or starts). If that
// is refused, the shell's own ask goes out unchanged in the same press, so the shell sees its usual session. Once, in
// this page's memory only (a reload forgets it); then the session is ended so the adb helper presses Enter AR again.
const X = navigator.xr, P = (window.__camProbe = { asked: [], required: null, got: null, err: null, done: false, at: Date.now() });
const real = (mode, init) => XRSystem.prototype.requestSession.call(X, mode, init);
X.requestSession = function (mode, init) {
  if (mode !== 'immersive-ar' || P.done) return real(mode, init);
  P.done = true; delete X.requestSession;
  const t0 = Date.now(), need = Object.assign({}, init || {}, { requiredFeatures: ((init && init.requiredFeatures) || []).concat('camera-access') });
  P.asked.push({ mode, at: t0, required: need.requiredFeatures.slice(), optional: ((init && init.optionalFeatures) || []).slice() });
  return real(mode, need).then(s => {
    P.required = { ok: true, ms: Date.now() - t0, features: Array.from(s.enabledFeatures || []) };
    P.got = { at: Date.now(), features: Array.from(s.enabledFeatures || []) };
    return s;
  }, e => {
    P.required = { ok: false, ms: Date.now() - t0, name: e && e.name, message: e && e.message };
    const t1 = Date.now();
    const p = real(mode, init);
    p.then(s => { P.got = { at: Date.now(), ms: Date.now() - t1, features: Array.from(s.enabledFeatures || []) }; }, e2 => { P.err = { at: Date.now(), name: e2 && e2.name, message: e2 && e2.message }; });
    return p;
  });
};
const S = HOST.session, out = { wrapped: true };
if (S) { try { await S.end(); out.ended = true; } catch (e) { out.ended = (e && e.name) + ': ' + (e && e.message); } }
return out;
