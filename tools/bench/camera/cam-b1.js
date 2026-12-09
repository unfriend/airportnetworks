// Camera check, part B1 (a bench script): ask for the camera in the next AR session, once, in this page's memory only
// (a reload forgets it), then end the session so the adb helper presses Enter AR again. Nothing in the app changes.
const X = navigator.xr, P = (window.__camProbe = { asked: [], got: null, err: null, done: false, at: Date.now() });
X.requestSession = function (mode, init) {
  let i2 = init;
  if (mode === 'immersive-ar' && !P.done) {
    P.done = true;
    i2 = Object.assign({}, init || {}, { optionalFeatures: ((init && init.optionalFeatures) || []).concat('camera-access') });
    delete X.requestSession;   // (the prototype's own again: only this one ask carries the camera)
  }
  P.asked.push({ mode, at: Date.now(), features: ((i2 && i2.optionalFeatures) || []).slice() });
  const p = XRSystem.prototype.requestSession.call(X, mode, i2);
  p.then(s => { P.got = { at: Date.now(), features: Array.from(s.enabledFeatures || []) }; }, e => { P.err = { at: Date.now(), name: e && e.name, message: e && e.message }; });
  return p;
};
const S = HOST.session, out = { wrapped: true, had: S ? Array.from(S.enabledFeatures || []) : null };
if (S) { try { await S.end(); out.ended = true; } catch (e) { out.ended = (e && e.name) + ': ' + (e && e.message); } }
return out;
