// QR trial, part 2 (a bench script, 16 December 2026): what reading a QR code from one passthrough camera costs. The camera
// opens at args.cam px (1,728 by default); each frame is shrunk to 640 and to 1,280 px (createImageBitmap) and decoded
// with jsQR in a Worker (carried in by qr-load.js, never part of the app) and with BarcodeDetector where it reads qr_code.
// Times each step over args.n frames (60). Nothing need be in view. Asks no question: stops if the camera is not allowed.
// Only numbers leave the page; the camera and the worker are closed at the end; args.clear forgets jsQR.
const out = { at: Date.now() };
const N = args.n || 60, CAM = args.cam || 1728;
const E = e => ({ err: (e && e.name) + ': ' + (e && e.message) });
const timed = (p, ms, what) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('no answer in ' + Math.round(ms / 1000) + ' s (' + what + ')')), ms))]);
const wait = ms => new Promise(r => setTimeout(r, ms));
const stat = a => { const s = a.slice().sort((x, y) => x - y), q = p => s[Math.min(s.length - 1, Math.floor(p * s.length))], r = x => Math.round(x * 10) / 10; return s.length ? { n: s.length, med: r(q(0.5)), p90: r(q(0.9)), mean: r(s.reduce((t, x) => t + x, 0) / s.length), min: r(s[0]), max: r(s[s.length - 1]) } : { n: 0 }; };
try { out.permission = (await navigator.permissions.query({ name: 'camera' })).state; } catch (e) { out.permission = 'err ' + e.name; }
if (out.permission !== 'granted') { out.why = 'the camera is not allowed here: stopped, so that no question is raised'; return out; }
const T = window.__qrTrial;
if (!T || !T.src) { out.why = 'jsQR is not loaded (qr-load.js first)'; return out; }
// the worker: jsQR plus a handler; times the pixel read and the decode apart
const wsrc = T.src + `;\nself.onmessage = e => { const { bmp, w, inv, id } = e.data; const t0 = performance.now();
  const K = self.__k || (self.__k = {}); if (!K[w]) { const c = new OffscreenCanvas(w, w); K[w] = c.getContext('2d', { willReadFrequently: true }); } const g = K[w];
  g.drawImage(bmp, 0, 0, w, w); bmp.close(); const d = g.getImageData(0, 0, w, w); const t1 = performance.now();
  const r = jsQR(d.data, w, w, { inversionAttempts: inv || 'dontInvert' }); const t2 = performance.now();
  self.postMessage({ id, readMs: t1 - t0, decodeMs: t2 - t1, found: r ? r.data : null }); };`;
const url = URL.createObjectURL(new Blob([wsrc], { type: 'text/javascript' }));
const wk = new Worker(url); let wid = 0; const pend = new Map();
wk.onmessage = e => { const f = pend.get(e.data.id); if (f) { pend.delete(e.data.id); f(e.data); } };
wk.onerror = e => { out.workerError = String(e.message || e); };
const ask = (bmp, w, inv) => new Promise(res => { const id = ++wid; pend.set(id, res); wk.postMessage({ bmp, w, inv, id }, [bmp]); });
let st = null, v = null;
try {
  const devs = (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'videoinput' && d.deviceId);
  st = await timed(navigator.mediaDevices.getUserMedia({ video: { deviceId: devs[0] ? { exact: devs[0].deviceId } : undefined, width: { ideal: CAM }, height: { ideal: CAM }, frameRate: { ideal: 30 } } }), 15000, 'the camera did not open');
  v = document.createElement('video'); v.muted = true; v.playsInline = true; v.srcObject = st;
  await timed(v.play(), 6000, 'the video did not start');
  for (let i = 0; i < 50 && (v.readyState < 2 || !v.videoWidth); i++) await wait(100);
  out.camera = { label: st.getVideoTracks()[0].label, video: [v.videoWidth, v.videoHeight] };
  const nextFrame = () => new Promise(r => v.requestVideoFrameCallback((now, md) => r(md)));
  // BarcodeDetector: does it take qr_code at all?
  let bd = null;
  if (typeof BarcodeDetector !== 'undefined') { try { out.bdFormats = await BarcodeDetector.getSupportedFormats(); bd = new BarcodeDetector({ formats: ['qr_code'] }); out.bd = 'made'; } catch (e) { out.bd = E(e); bd = null; } } else out.bd = 'none';
  const run = async (w, how, n) => {
    const scale = [], read = [], dec = [], all = [], lag = []; let found = 0, fails = 0;
    for (let i = 0; i < n; i++) {
      const md = await nextFrame(); const t0 = performance.now();
      if (md && md.captureTime) lag.push(t0 - md.captureTime);
      const bmp = await createImageBitmap(v, { resizeWidth: w, resizeHeight: w, resizeQuality: 'low' }); const t1 = performance.now(); scale.push(t1 - t0);
      if (how === 'bd') { try { const r = await bd.detect(bmp); dec.push(performance.now() - t1); if (r.length) found++; } catch (e) { fails++; if (!out.bdErr) out.bdErr = E(e); } bmp.close(); }
      else { const r = await ask(bmp, w, how === 'jsqr-both' ? 'attemptBoth' : 'dontInvert'); read.push(r.readMs); dec.push(r.decodeMs); if (r.found) found++; }
      all.push(performance.now() - t0);
    }
    return { size: w, how, scaleMs: stat(scale), readMs: stat(read), decodeMs: stat(dec), totalMs: stat(all), captureToStartMs: stat(lag), found, fails };
  };
  out.runs = [];
  await run(640, 'jsqr', 5); // warm the worker
  out.runs.push(await run(640, 'jsqr', N));
  out.runs.push(await run(1280, 'jsqr', N));
  out.runs.push(await run(640, 'jsqr-both', Math.min(N, 30)));
  if (bd) { out.runs.push(await run(640, 'bd', Math.min(N, 20))); out.runs.push(await run(1280, 'bd', Math.min(N, 20))); }
  out.session = HOST.session ? HOST.session.visibilityState : null;
} catch (e) { out.error = E(e); }
try { if (v) { v.pause(); v.srcObject = null; } if (st) for (const t of st.getTracks()) t.stop(); } catch (e) { /* closed */ }
wk.terminate(); URL.revokeObjectURL(url);
out.trackAfter = st ? st.getTracks().map(t => t.readyState).join(',') : null;
if (args.clear) delete window.__qrTrial;
out.took = Date.now() - out.at;
return out;
