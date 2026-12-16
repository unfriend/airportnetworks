// QR trial, the range test (a bench script, 16 December 2026; for the owner's run with the printed page in front of the
// headset at 0.5, 1, 2 and 3 m): reads QR codes from one passthrough camera for args.sec seconds (20), args.rate times a
// second (5), alternating the frame shrunk to each of args.sizes ([640, 1280]) px, with jsQR in a Worker (qr-load.js first).
// Each decode comes back with its text, its four corners (in the camera's own pixels), the code's side in pixels, the
// time from capture to the answer and the capture time (performance.now's clock, the XR session's too). args.dev picks
// the camera (0 or 1; 0 by default). Asks no question: stops if the camera is not allowed. Only numbers and the codes'
// texts leave the page, never a picture; the camera and the worker are closed at the end; args.clear forgets jsQR.
const out = { at: Date.now() };
const SEC = args.sec || 20, RATE = args.rate || 5, SIZES = args.sizes || [640, 1280], CAM = args.cam || 1728, DEV = args.dev || 0, KEEP = args.keep || 60;
const E = e => ({ err: (e && e.name) + ': ' + (e && e.message) });
const timed = (p, ms, what) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('no answer in ' + Math.round(ms / 1000) + ' s (' + what + ')')), ms))]);
const wait = ms => new Promise(r => setTimeout(r, ms));
const r1 = x => Math.round(x * 10) / 10;
const stat = a => { const s = a.slice().sort((x, y) => x - y), q = p => s[Math.min(s.length - 1, Math.floor(p * s.length))]; return s.length ? { n: s.length, med: r1(q(0.5)), p90: r1(q(0.9)), min: r1(s[0]), max: r1(s[s.length - 1]) } : { n: 0 }; };
try { out.permission = (await navigator.permissions.query({ name: 'camera' })).state; } catch (e) { out.permission = 'err ' + e.name; }
if (out.permission !== 'granted') { out.why = 'the camera is not allowed here: stopped, so that no question is raised'; return out; }
const T = window.__qrTrial;
if (!T || !T.src) { out.why = 'jsQR is not loaded (qr-load.js first)'; return out; }
const wsrc = T.src + `;\nself.onmessage = e => { const { bmp, w, id } = e.data; const t0 = performance.now();
  const K = self.__k || (self.__k = {}); if (!K[w]) { const c = new OffscreenCanvas(w, w); K[w] = c.getContext('2d', { willReadFrequently: true }); } const g = K[w];
  g.drawImage(bmp, 0, 0, w, w); bmp.close(); const d = g.getImageData(0, 0, w, w);
  const r = jsQR(d.data, w, w, { inversionAttempts: 'dontInvert' }); const L = r && r.location;
  self.postMessage({ id, ms: performance.now() - t0, text: r ? r.data : null, corners: L ? [L.topLeftCorner, L.topRightCorner, L.bottomRightCorner, L.bottomLeftCorner].map(p => [p.x, p.y]) : null, version: r ? r.version : null }); };`;
const url = URL.createObjectURL(new Blob([wsrc], { type: 'text/javascript' }));
const wk = new Worker(url); let wid = 0; const pend = new Map();
wk.onmessage = e => { const f = pend.get(e.data.id); if (f) { pend.delete(e.data.id); f(e.data); } };
const ask = (bmp, w) => new Promise(res => { const id = ++wid; pend.set(id, res); wk.postMessage({ bmp, w, id }, [bmp]); });
let st = null, v = null;
try {
  const devs = (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'videoinput' && d.deviceId);
  const d = devs[DEV] || devs[0];
  st = await timed(navigator.mediaDevices.getUserMedia({ video: { deviceId: d ? { exact: d.deviceId } : undefined, width: { ideal: CAM }, height: { ideal: CAM }, frameRate: { ideal: 30 } } }), 15000, 'the camera did not open');
  v = document.createElement('video'); v.muted = true; v.playsInline = true; v.srcObject = st;
  await timed(v.play(), 6000, 'the video did not start');
  for (let i = 0; i < 50 && (v.readyState < 2 || !v.videoWidth); i++) await wait(100);
  const W = v.videoWidth, H = v.videoHeight;
  out.camera = { label: st.getVideoTracks()[0].label, video: [W, H] };
  await wait(500);
  const per = {}; for (const s of SIZES) per[s] = { tries: 0, found: 0, texts: {}, ms: [], side: [] };
  out.decodes = [];
  const t0 = performance.now(); let k = 0;
  while (performance.now() - t0 < SEC * 1000) {
    const next = performance.now() + 1000 / RATE; const size = SIZES[k++ % SIZES.length], P = per[size];
    const md = await new Promise(r => v.requestVideoFrameCallback((now, m) => r(m)));
    const bmp = await createImageBitmap(v, { resizeWidth: size, resizeHeight: size, resizeQuality: 'low' });
    const r = await ask(bmp, size); P.tries++; P.ms.push(r.ms);
    if (r.text != null) {
      P.found++; P.texts[r.text] = (P.texts[r.text] || 0) + 1;
      const c = r.corners.map(([x, y]) => [r1(x * W / size), r1(y * H / size)]);
      const e = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]); const side = (e(c[0], c[1]) + e(c[1], c[2]) + e(c[2], c[3]) + e(c[3], c[0])) / 4; P.side.push(side);
      if (out.decodes.length < KEEP) out.decodes.push({ size, text: r.text, corners: c, sidePx: r1(side), version: r.version, ms: r1(r.ms), captureTime: md && md.captureTime != null ? r1(md.captureTime) : null, captureToAnswerMs: md && md.captureTime != null ? r1(performance.now() - md.captureTime) : null });
    }
    const rest = next - performance.now(); if (rest > 0) await wait(rest);
  }
  out.sizes = SIZES.map(s => ({ size: s, tries: per[s].tries, found: per[s].found, texts: per[s].texts, decodeMs: stat(per[s].ms), sidePx: stat(per[s].side) }));
  out.session = HOST.session ? HOST.session.visibilityState : null;
} catch (e) { out.error = E(e); }
try { if (v) { v.pause(); v.srcObject = null; } if (st) for (const t of st.getTracks()) t.stop(); } catch (e) { /* closed */ }
wk.terminate(); URL.revokeObjectURL(url);
out.trackAfter = st ? st.getTracks().map(t => t.readyState).join(',') : null;
if (args.clear) delete window.__qrTrial;
out.took = Date.now() - out.at;
return out;
