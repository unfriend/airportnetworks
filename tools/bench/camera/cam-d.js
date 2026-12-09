// Camera check, part D (a bench script): the camera while the AR view is on. The permission is already granted, so no
// question comes. Says: does the AR session stay, does the camera deliver frames in it (how many a second, at what
// size), do both cameras run at once, and the session's own frame rate before, during and after. Only numbers leave the
// page (an 8 x 8 mean of each picture); every camera is closed again at the end.
const out = { at: Date.now() };
const E = e => ({ err: (e && e.name) + ': ' + (e && e.message) });
const timed = (p, ms, what) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('no answer in ' + Math.round(ms / 1000) + ' s' + (what ? ' (' + what + ')' : ''))), ms))]);
const wait = ms => new Promise(r => setTimeout(r, ms));
const vis = () => (HOST.session ? HOST.session.visibilityState : null);
try { out.permission = (await navigator.permissions.query({ name: 'camera' })).state; } catch (e) { out.permission = 'err ' + e.name; }
out.session0 = vis();
if (out.permission !== 'granted') { out.why = 'the camera is not allowed here (no question is raised by this part)'; return out; }
// the session's own frames a second over ms (one callback a frame beside three.js's own)
const xrFps = ms => new Promise(res => {
  const S = HOST.session; if (!S) return res(null);
  let n = 0, worst = 0, last = 0; const t0 = performance.now();
  const to = setTimeout(() => res({ fps: 0, note: 'no frame' }), ms + 2000);
  const f = t => { const now = performance.now(); if (last) worst = Math.max(worst, now - last); last = now; n++;
    if (now - t0 < ms) S.requestAnimationFrame(f); else { clearTimeout(to); res({ fps: Math.round(n / (now - t0) * 10000) / 10, worstMs: Math.round(worst * 10) / 10 }); } };
  S.requestAnimationFrame(f);
});
const open = async want => {
  const st = await timed(navigator.mediaDevices.getUserMedia({ video: want }), 15000, 'the camera did not open');
  const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.srcObject = st;
  await timed(v.play(), 6000, 'the video did not start');
  for (let i = 0; i < 50 && (v.readyState < 2 || !v.videoWidth); i++) await wait(100);
  return { st, v };
};
const cv = document.createElement('canvas'); cv.width = cv.height = 8; const g = cv.getContext('2d', { willReadFrequently: true });
const shot = v => { g.drawImage(v, 0, 0, 8, 8); const d = g.getImageData(0, 0, 8, 8).data, l = []; let m = 0; for (let i = 0; i < 64; i++) { const y = (d[i * 4] + d[i * 4 + 1] + d[i * 4 + 2]) / 3; l.push(y); m += y; } return { mean: Math.round(m / 64), l }; };
const diff = (p, q) => Math.round(p.l.reduce((t, y, i) => t + Math.abs(y - q.l[i]), 0) / 64 * 10) / 10;
// video frames delivered over ms
const vFps = (v, ms) => new Promise(res => {
  if (!v.requestVideoFrameCallback) return res({ note: 'no frame counter in this browser' });
  let n = 0; const t0 = performance.now(); const to = setTimeout(() => res({ fps: Math.round(n / ms * 10000) / 10, note: n ? 'stopped' : 'no frame' }), ms + 1500);
  const f = () => { n++; if (performance.now() - t0 < ms) v.requestVideoFrameCallback(f); else { clearTimeout(to); res({ fps: Math.round(n / (performance.now() - t0) * 10000) / 10 }); } };
  v.requestVideoFrameCallback(f);
});
const close = o => { try { o.v.pause(); o.v.srcObject = null; for (const t of o.st.getTracks()) t.stop(); } catch (e) { /* closed */ } };
const say = o => { const s = o.st.getVideoTracks()[0].getSettings(); return { label: o.st.getVideoTracks()[0].label, width: s.width, height: s.height, frameRate: s.frameRate, video: [o.v.videoWidth, o.v.videoHeight] }; };
out.before = await xrFps(3000);
let devs = [];
try { devs = (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'videoinput' && d.deviceId); } catch (e) { out.list = E(e); }
out.cameras = devs.map(d => d.label);
// 1. one camera, as large as it gives
try {
  const o = await open({ deviceId: devs[0] ? { exact: devs[0].deviceId } : undefined, width: { ideal: 1728 }, height: { ideal: 1728 }, frameRate: { ideal: 30 } });
  const a = shot(o.v); const [vf, xf] = await Promise.all([vFps(o.v, 3000), xrFps(3000)]); const b = shot(o.v);
  out.one = Object.assign(say(o), { videoFrames: vf, session: vis(), xr: xf, mean: b.mean, changed: diff(a, b) });
  close(o);
} catch (e) { out.one = E(e); }
await wait(500);
// 2. both cameras at once, at 1280
if (devs.length > 1) {
  let p = null, q = null;
  try {
    p = await open({ deviceId: { exact: devs[0].deviceId }, width: { ideal: 1280 }, height: { ideal: 1280 }, frameRate: { ideal: 30 } });
    q = await open({ deviceId: { exact: devs[1].deviceId }, width: { ideal: 1280 }, height: { ideal: 1280 }, frameRate: { ideal: 30 } });
    const a1 = shot(p.v), a2 = shot(q.v); const [f1, f2, xf] = await Promise.all([vFps(p.v, 3000), vFps(q.v, 3000), xrFps(3000)]); const b1 = shot(p.v), b2 = shot(q.v);
    out.both = { a: Object.assign(say(p), { videoFrames: f1, mean: b1.mean, changed: diff(a1, b1) }), b: Object.assign(say(q), { videoFrames: f2, mean: b2.mean, changed: diff(a2, b2) }), apart: diff(b1, b2), session: vis(), xr: xf };
  } catch (e) { out.both = E(e); }
  if (p) close(p); if (q) close(q);
}
await wait(500);
out.after = await xrFps(3000);
out.session1 = vis();
out.took = Date.now() - out.at;
return out;
