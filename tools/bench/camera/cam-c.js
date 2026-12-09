// Camera check, part C (a bench script): the ordinary webcam route. Asks for a camera (the wearer answers the browser's
// question), then says which cameras the browser lists, what each gives (size, rate) and whether its picture is live.
// Only numbers and names leave the page: each picture is shrunk to 8 x 8 and reduced to a mean colour, its darkest and
// lightest point and how much it changed in half a second; never a picture. Every camera is closed again at the end.
const out = { at: Date.now() }, A = args && typeof args === 'object' ? args : {};
const E = e => ({ err: (e && e.name) + ': ' + (e && e.message) });
const timed = (p, ms, what) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('no answer in ' + Math.round(ms / 1000) + ' s' + (what ? ' (' + what + ')' : ''))), ms))]);
const wait = ms => new Promise(r => setTimeout(r, ms));
const perm = async () => { try { return (await navigator.permissions.query({ name: 'camera' })).state; } catch (e) { return 'err ' + e.name; } };
const S = HOST.session;
out.session = S ? { visibility: S.visibilityState, blend: S.environmentBlendMode || null } : null;
out.before = await perm();
const look = async stream => {
  const tr = stream.getVideoTracks()[0], s = tr.getSettings(), c = tr.getCapabilities ? tr.getCapabilities() : {};
  const info = { label: tr.label, state: tr.readyState, muted: tr.muted, width: s.width, height: s.height, frameRate: s.frameRate, facing: s.facingMode || null,
    can: { width: c.width ? [c.width.min, c.width.max] : null, height: c.height ? [c.height.min, c.height.max] : null, frameRate: c.frameRate ? [c.frameRate.min, c.frameRate.max] : null, facing: c.facingMode || null } };
  try {
    const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.srcObject = stream;
    await timed(v.play(), 6000, 'the video did not start');
    for (let i = 0; i < 50 && (v.readyState < 2 || !v.videoWidth); i++) await wait(100);
    info.video = { w: v.videoWidth, h: v.videoHeight, ready: v.readyState };
    const cv = document.createElement('canvas'); cv.width = cv.height = 8; const g = cv.getContext('2d', { willReadFrequently: true });
    const shot = () => {
      g.drawImage(v, 0, 0, 8, 8); const d = g.getImageData(0, 0, 8, 8).data; const m = [0, 0, 0]; let lo = 255, hi = 0; const l = [];
      for (let i = 0; i < 64; i++) { for (let k = 0; k < 3; k++) m[k] += d[i * 4 + k]; const y = (d[i * 4] + d[i * 4 + 1] + d[i * 4 + 2]) / 3; l.push(y); lo = Math.min(lo, y); hi = Math.max(hi, y); }
      return { mean: m.map(x => Math.round(x / 64)), darkest: Math.round(lo), lightest: Math.round(hi), l };
    };
    const a = shot(); await wait(500); const b = shot(); await wait(500); const c2 = shot();
    const diff = (p, q) => Math.round(p.l.reduce((t, y, i) => t + Math.abs(y - q.l[i]), 0) / 64 * 10) / 10;
    info.picture = { mean: b.mean, darkest: b.darkest, lightest: b.lightest, changed: [diff(a, b), diff(b, c2)], time: v.currentTime };
    v.pause(); v.srcObject = null;
  } catch (e) { info.picture = E(e); }
  return info;
};
const close = st => { for (const t of st.getTracks()) t.stop(); };
// 1. any camera: the browser's question comes here
let first = null;
try {
  first = await timed(navigator.mediaDevices.getUserMedia({ video: true }), (A.waitSec || 120) * 1000, 'nobody answered the question?');
  out.askedMs = Date.now() - out.at;
  out.first = await look(first);
} catch (e) { out.first = E(e); }
out.after = await perm();
// 2. the list, now with names
let devs = [];
try { devs = (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'videoinput'); out.cameras = devs.map((d, i) => ({ i, label: d.label, hasId: !!d.deviceId })); } catch (e) { out.cameras = E(e); }
const firstId = first ? (first.getVideoTracks()[0].getSettings().deviceId || '') : '';
if (first) close(first);
// 3. each other camera in turn
out.each = [];
for (let i = 0; i < devs.length && i < 6; i++) {
  const d = devs[i];
  if (!d.deviceId || d.deviceId === firstId) { out.each.push({ i, label: d.label, same: d.deviceId === firstId ? 'the first one' : 'no id' }); continue; }
  try {
    const st = await timed(navigator.mediaDevices.getUserMedia({ video: { deviceId: { exact: d.deviceId } } }), 45000, 'a second question?');
    const info = await look(st); info.i = i; out.each.push(info); close(st);
  } catch (e) { const x = E(e); x.i = i; x.label = d.label; out.each.push(x); }
}
out.sessionAfter = HOST.session ? { visibility: HOST.session.visibilityState } : null;
out.took = Date.now() - out.at;
return out;
