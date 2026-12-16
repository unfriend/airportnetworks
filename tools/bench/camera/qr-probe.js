// QR trial, part 1 (a bench script, 16 December 2026): what the browser offers for reading QR codes from the passthrough
// cameras. Says: BarcodeDetector and its formats; MediaStreamTrackProcessor, VideoFrame, ImageCapture; every field of
// each camera's getSettings(), getCapabilities() and getConstraints() (any lens or pose field?); requestVideoFrameCallback's
// metadata for a few frames and in which clock it is, against the XR session's own frame times. Asks no question: if the
// camera is not already allowed it stops. Only numbers and field names leave the page; every camera is closed at the end.
const out = { at: Date.now(), ua: navigator.userAgent };
const E = e => ({ err: (e && e.name) + ': ' + (e && e.message) });
const timed = (p, ms, what) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('no answer in ' + Math.round(ms / 1000) + ' s (' + what + ')')), ms))]);
const wait = ms => new Promise(r => setTimeout(r, ms));
const r3 = x => (typeof x === 'number' ? Math.round(x * 1000) / 1000 : x);
try { out.permission = (await navigator.permissions.query({ name: 'camera' })).state; } catch (e) { out.permission = 'err ' + e.name; }
out.session = HOST.session ? HOST.session.visibilityState : null;
// what exists
out.has = {
  BarcodeDetector: typeof BarcodeDetector !== 'undefined',
  MediaStreamTrackProcessor: typeof MediaStreamTrackProcessor !== 'undefined',
  VideoFrame: typeof VideoFrame !== 'undefined',
  ImageCapture: typeof ImageCapture !== 'undefined',
  OffscreenCanvas: typeof OffscreenCanvas !== 'undefined',
  rVFC: typeof HTMLVideoElement !== 'undefined' && 'requestVideoFrameCallback' in HTMLVideoElement.prototype,
  DecompressionStream: typeof DecompressionStream !== 'undefined',
  XRFramePredictedDisplayTime: typeof XRFrame !== 'undefined' && 'predictedDisplayTime' in XRFrame.prototype,
  supportedConstraints: navigator.mediaDevices && navigator.mediaDevices.getSupportedConstraints ? Object.keys(navigator.mediaDevices.getSupportedConstraints()).filter(k => navigator.mediaDevices.getSupportedConstraints()[k]) : null,
};
if (out.has.BarcodeDetector) { try { out.bdFormats = await BarcodeDetector.getSupportedFormats(); } catch (e) { out.bdFormats = E(e); } }
if (out.permission !== 'granted') { out.why = 'the camera is not allowed here: stopped, so that no question is raised'; return out; }
let devs = [];
try { devs = (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'videoinput' && d.deviceId); } catch (e) { out.list = E(e); }
out.cameras = devs.map(d => d.label);
const plain = o => { const r = {}; for (const k in o) { const v = o[k]; r[k] = v && typeof v === 'object' ? JSON.parse(JSON.stringify(v)) : r3(v); } return r; };
const open = async (id, w) => {
  const st = await timed(navigator.mediaDevices.getUserMedia({ video: { deviceId: id ? { exact: id } : undefined, width: { ideal: w }, height: { ideal: w }, frameRate: { ideal: 30 } } }), 15000, 'the camera did not open');
  const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.srcObject = st;
  await timed(v.play(), 6000, 'the video did not start');
  for (let i = 0; i < 50 && (v.readyState < 2 || !v.videoWidth); i++) await wait(100);
  return { st, v, t: st.getVideoTracks()[0] };
};
const close = o => { try { o.v.pause(); o.v.srcObject = null; for (const t of o.st.getTracks()) t.stop(); } catch (e) { /* closed */ } };
const opened = [];
try {
  out.tracks = [];
  for (const d of devs) {
    const o = await open(d.deviceId, 1280); opened.push(o);
    const T = { label: o.t.label, kind: o.t.kind, contentHint: o.t.contentHint, video: [o.v.videoWidth, o.v.videoHeight] };
    try { T.settings = plain(o.t.getSettings()); } catch (e) { T.settings = E(e); }
    try { T.capabilities = plain(o.t.getCapabilities ? o.t.getCapabilities() : {}); } catch (e) { T.capabilities = E(e); }
    try { T.constraints = plain(o.t.getConstraints()); } catch (e) { T.constraints = E(e); }
    if (typeof ImageCapture !== 'undefined') {
      try { const ic = new ImageCapture(o.t); T.photoCapabilities = plain(await timed(ic.getPhotoCapabilities(), 4000, 'photo capabilities')); T.photoSettings = plain(await timed(ic.getPhotoSettings(), 4000, 'photo settings')); } catch (e) { T.imageCapture = E(e); }
    }
    if (typeof VideoFrame !== 'undefined') {
      try { const f = new VideoFrame(o.v); T.videoFrame = { timestamp: f.timestamp, duration: f.duration, codedWidth: f.codedWidth, codedHeight: f.codedHeight, displayWidth: f.displayWidth, displayHeight: f.displayHeight, format: f.format, colorSpace: f.colorSpace && f.colorSpace.toJSON ? f.colorSpace.toJSON() : null, metadata: f.metadata ? plain(f.metadata()) : 'no metadata()' }; f.close(); } catch (e) { T.videoFrame = E(e); }
    }
    out.tracks.push(T);
  }
} catch (e) { out.open = E(e); }
// requestVideoFrameCallback's metadata on the first camera, beside the XR session's frames
if (opened[0] && opened[0].v.requestVideoFrameCallback) {
  const v = opened[0].v, S = HOST.session, xr = [], vf = [];
  let on = true;
  if (S) { const f = (t, fr) => { xr.push({ now: performance.now(), t, pdt: fr && fr.predictedDisplayTime }); if (on) S.requestAnimationFrame(f); }; S.requestAnimationFrame(f); }
  await new Promise(res => {
    const to = setTimeout(res, 4000);
    const g = (now, md) => { const m = { cbNow: now, perfNow: performance.now(), dateNow: Date.now() }; for (const k in md) m[k] = md[k]; vf.push(m); if (vf.length < 40) v.requestVideoFrameCallback(g); else { clearTimeout(to); res(); } };
    v.requestVideoFrameCallback(g);
  });
  on = false;
  out.rvfc = { n: vf.length, fields: vf[0] ? Object.keys(vf[0]) : [], first: vf.slice(0, 3).map(plain), last: plain(vf[vf.length - 1] || {}) };
  // the clocks: each field against performance.now() at the callback (ms; a small positive lag is the performance clock)
  const lag = k => { const d = vf.filter(m => typeof m[k] === 'number').map(m => m.perfNow - m[k]).sort((a, b) => a - b); return d.length ? { n: d.length, min: r3(d[0]), med: r3(d[d.length >> 1]), max: r3(d[d.length - 1]) } : null; };
  out.rvfc.lagMs = {}; for (const k of ['captureTime', 'receiveTime', 'presentationTime', 'expectedDisplayTime', 'cbNow']) out.rvfc.lagMs[k] = lag(k);
  const st = vf.filter(m => typeof m.mediaTime === 'number'); if (st.length > 1) out.rvfc.mediaTimeStep = r3((st[st.length - 1].mediaTime - st[0].mediaTime) / (st.length - 1) * 1000);
  const ct = vf.filter(m => typeof m.captureTime === 'number'); if (ct.length > 1) out.rvfc.captureStepMs = r3((ct[ct.length - 1].captureTime - ct[0].captureTime) / (ct.length - 1));
  if (vf.length > 1) out.rvfc.fps = r3((vf.length - 1) / (vf[vf.length - 1].perfNow - vf[0].perfNow) * 1000);
  // the XR frames: their time t and predictedDisplayTime against performance.now()
  if (xr.length) {
    const d = xr.map(x => x.now - x.t).sort((a, b) => a - b), p = xr.filter(x => typeof x.pdt === 'number').map(x => x.pdt - x.now).sort((a, b) => a - b);
    out.xr = { n: xr.length, nowMinusT: { min: r3(d[0]), med: r3(d[d.length >> 1]), max: r3(d[d.length - 1]) }, pdtMinusNow: p.length ? { min: r3(p[0]), med: r3(p[p.length >> 1]), max: r3(p[p.length - 1]) } : 'no predictedDisplayTime', fps: r3((xr.length - 1) / (xr[xr.length - 1].now - xr[0].now) * 1000) };
    // each camera frame's captureTime against the XR frame times nearest it
    if (ct.length) { const ts = xr.map(x => x.t); const near = ct.map(m => { let b = Infinity; for (const t of ts) if (Math.abs(t - m.captureTime) < Math.abs(b)) b = t - m.captureTime; return b; }).sort((a, b) => a - b); out.xr.nearestXrMinusCapture = { min: r3(near[0]), med: r3(near[near.length >> 1]), max: r3(near[near.length - 1]) }; }
  }
}
for (const o of opened) close(o);
out.liveAfter = opened.map(o => o.st.getTracks().map(t => t.readyState).join(','));
out.took = Date.now() - out.at;
return out;
