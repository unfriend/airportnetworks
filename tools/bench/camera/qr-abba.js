// QR trial, part 3 (a bench script, 16 December 2026): the AR session's frame time while QR codes are read, as one A B B A
// round: A the camera off, B one camera on (args.cam px, 1,728 by default) with a frame shrunk to args.size px (640) and
// decoded args.rate times a second (5) by jsQR in a Worker (qr-load.js first); C the camera on, nothing decoded
// (args.order, 'ABBA' by default). Each phase args.sec seconds (20); the frames
// are the session's own (an XR requestAnimationFrame beside three.js's). Each phase's start and end (Date.now()) come back
// for the adb helper's VrApi rows (`send vrapi from= to= --to adb`). Asks no question: stops if the camera is not allowed.
// Only numbers leave the page; the camera and the worker are closed at the end; args.clear forgets jsQR.
const out = { at: Date.now() };
const SEC = args.sec || 20, RATE = args.rate || 5, SIZE = args.size || 640, CAM = args.cam || 1728, ORDER = args.order || 'ABBA';
const E = e => ({ err: (e && e.name) + ': ' + (e && e.message) });
const timed = (p, ms, what) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('no answer in ' + Math.round(ms / 1000) + ' s (' + what + ')')), ms))]);
const wait = ms => new Promise(r => setTimeout(r, ms));
const r2 = x => Math.round(x * 100) / 100;
const stat = a => { const s = a.slice().sort((x, y) => x - y), q = p => s[Math.min(s.length - 1, Math.floor(p * s.length))]; return s.length ? { n: s.length, med: r2(q(0.5)), p90: r2(q(0.9)), mean: r2(s.reduce((t, x) => t + x, 0) / s.length), max: r2(s[s.length - 1]) } : { n: 0 }; };
try { out.permission = (await navigator.permissions.query({ name: 'camera' })).state; } catch (e) { out.permission = 'err ' + e.name; }
if (out.permission !== 'granted') { out.why = 'the camera is not allowed here: stopped, so that no question is raised'; return out; }
const T = window.__qrTrial;
if (!T || !T.src) { out.why = 'jsQR is not loaded (qr-load.js first)'; return out; }
const S = HOST.session; if (!S) { out.why = 'no XR session'; return out; }
const wsrc = T.src + `;\nself.onmessage = e => { const { bmp, w, id } = e.data; const t0 = performance.now();
  const K = self.__k || (self.__k = {}); if (!K[w]) { const c = new OffscreenCanvas(w, w); K[w] = c.getContext('2d', { willReadFrequently: true }); } const g = K[w];
  g.drawImage(bmp, 0, 0, w, w); bmp.close(); const d = g.getImageData(0, 0, w, w);
  const r = jsQR(d.data, w, w, { inversionAttempts: 'dontInvert' });
  self.postMessage({ id, ms: performance.now() - t0, found: r ? r.data : null }); };`;
const url = URL.createObjectURL(new Blob([wsrc], { type: 'text/javascript' }));
const wk = new Worker(url); let wid = 0; const pend = new Map();
wk.onmessage = e => { const f = pend.get(e.data.id); if (f) { pend.delete(e.data.id); f(e.data); } };
const ask = (bmp, w) => new Promise(res => { const id = ++wid; pend.set(id, res); wk.postMessage({ bmp, w, id }, [bmp]); });
const devs = (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'videoinput' && d.deviceId);
const open = async () => {
  const st = await timed(navigator.mediaDevices.getUserMedia({ video: { deviceId: devs[0] ? { exact: devs[0].deviceId } : undefined, width: { ideal: CAM }, height: { ideal: CAM }, frameRate: { ideal: 30 } } }), 15000, 'the camera did not open');
  const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.srcObject = st;
  await timed(v.play(), 6000, 'the video did not start');
  for (let i = 0; i < 50 && (v.readyState < 2 || !v.videoWidth); i++) await wait(100);
  return { st, v };
};
const close = o => { try { o.v.pause(); o.v.srcObject = null; for (const t of o.st.getTracks()) t.stop(); } catch (e) { /* closed */ } };
const phase = async kind => {
  const P = { kind }; let cam = null, iv = null, busy = false; const dec = [], main = []; let skipped = 0, found = 0;
  if (kind !== 'A') { const t = performance.now(); cam = await open(); P.openMs = Math.round(performance.now() - t); P.video = [cam.v.videoWidth, cam.v.videoHeight]; await wait(1000); }
  const dts = []; let last = 0, on = true;
  const f = () => { const now = performance.now(); if (last) dts.push(now - last); last = now; if (on) S.requestAnimationFrame(f); };
  if (kind === 'B') iv = setInterval(() => {
    if (busy) { skipped++; return; } busy = true; const t0 = performance.now();
    const p = createImageBitmap(cam.v, { resizeWidth: SIZE, resizeHeight: SIZE, resizeQuality: 'low' }); main.push(performance.now() - t0);
    p.then(bmp => ask(bmp, SIZE)).then(r => { dec.push(r.ms); if (r.found) found++; busy = false; }, () => { busy = false; });
  }, 1000 / RATE);
  P.from = Date.now(); S.requestAnimationFrame(f);
  await wait(SEC * 1000);
  on = false; P.to = Date.now(); if (iv) clearInterval(iv);
  for (let i = 0; i < 20 && busy; i++) await wait(50);
  if (cam) close(cam);
  const mean = dts.reduce((t, x) => t + x, 0) / (dts.length || 1);
  P.frames = dts.length; P.fps = r2(dts.length / SEC); P.meanMs = r2(mean); P.dt = stat(dts);
  P.missed = dts.reduce((t, x) => t + Math.max(0, Math.round(x / (1000 / 120)) - 1), 0); P.missedPerSec = r2(P.missed / SEC); P.over12 = dts.filter(x => x > 12).length;
  if (kind === 'B') { P.decodes = dec.length; P.decodesPerSec = r2(dec.length / SEC); P.workerMs = stat(dec); P.mainMs = stat(main); P.skipped = skipped; P.found = found; }
  P.session = S.visibilityState;
  return P;
};
out.phases = [];
try { for (const k of ORDER) { out.phases.push(await phase(k)); await wait(1000); } } catch (e) { out.error = E(e); }
wk.terminate(); URL.revokeObjectURL(url);
if (args.clear) delete window.__qrTrial;
out.settings = { SEC, RATE, SIZE, CAM, ORDER };
out.took = Date.now() - out.at;
return out;
