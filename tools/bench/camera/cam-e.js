// Camera check, part E (a bench script, at the owner's word "show what that cam sees"): ONE still picture from one of the
// headset's cameras, as a small JPEG in the step's answer (so it is kept in this job's record on the relay, behind the
// password, and shown in the owner's chat). args: { i (which camera, 0), size (the picture's width in px, 640) }.
// The camera is closed again at once.
const A = args && typeof args === 'object' ? args : {}, out = {};
const timed = (p, ms, what) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('no answer in ' + Math.round(ms / 1000) + ' s (' + what + ')')), ms))]);
const wait = ms => new Promise(r => setTimeout(r, ms));
try { out.permission = (await navigator.permissions.query({ name: 'camera' })).state; } catch (e) { out.permission = 'err ' + e.name; }
if (out.permission !== 'granted') { out.why = 'the camera is not allowed here'; return out; }
out.session = HOST.session ? HOST.session.visibilityState : null;
const devs = (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'videoinput' && d.deviceId);
const d = devs[Math.min(devs.length - 1, Math.max(0, A.i | 0))];
if (!d) { out.why = 'no camera listed'; return out; }
const st = await timed(navigator.mediaDevices.getUserMedia({ video: { deviceId: { exact: d.deviceId }, width: { ideal: 1280 }, height: { ideal: 1280 }, frameRate: { ideal: 30 } } }), 15000, 'the camera did not open');
try {
  const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.srcObject = st;
  await timed(v.play(), 6000, 'the video did not start');
  for (let i = 0; i < 50 && (v.readyState < 2 || !v.videoWidth); i++) await wait(100);
  await wait(900);   // (let the exposure settle)
  const W = Math.min(960, Math.max(160, A.size | 0 || 640)), H = Math.round(W * v.videoHeight / v.videoWidth);
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.getContext('2d').drawImage(v, 0, 0, W, H);
  let q = 0.72, url = '';
  do { url = cv.toDataURL('image/jpeg', q); q -= 0.08; } while (url.length > 56000 && q > 0.15);
  const s = st.getVideoTracks()[0].getSettings();
  out.label = st.getVideoTracks()[0].label; out.camera = [s.width, s.height, s.frameRate]; out.video = [v.videoWidth, v.videoHeight]; out.size = [W, H]; out.quality = Math.round((q + 0.08) * 100) / 100; out.chars = url.length;
  out.jpeg = url.length <= 60000 ? url : null;
  v.pause(); v.srcObject = null;
} finally { for (const t of st.getTracks()) t.stop(); }
return out;
