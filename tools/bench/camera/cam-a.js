// Camera check, part A (a bench script, read-only): what this browser says about the headset's camera before anything is
// asked for. No prompt is raised: getUserMedia is called only when the camera permission already reads 'granted'
// (args.force tries it anyway). Nothing of a picture leaves the page: only sizes and names.
const out = {}, A = args && typeof args === 'object' ? args : {};
const G = async f => { try { const v = await f(); return v === undefined ? null : v; } catch (e) { return { err: (e && e.name) + ': ' + (e && e.message) }; } };
const timed = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('no answer in ' + ms + ' ms')), ms))]);
out.ua = navigator.userAgent;
out.secure = window.isSecureContext; out.origin = location.origin;
const S = HOST.session;
out.session = S ? { features: Array.from(S.enabledFeatures || []), blend: S.environmentBlendMode || null, visibility: S.visibilityState } : null;
out.api = {
  XRWebGLBinding: typeof XRWebGLBinding === 'function',
  getCameraImage: typeof XRWebGLBinding === 'function' && 'getCameraImage' in XRWebGLBinding.prototype,
  XRCamera: typeof XRCamera !== 'undefined',
  viewCamera: typeof XRView !== 'undefined' && 'camera' in XRView.prototype,
  mediaDevices: !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia)
};
out.policy = await G(() => {
  const fp = document.featurePolicy || document.permissionsPolicy;
  return fp && fp.allowsFeature ? { camera: fp.allowsFeature('camera'), xr: fp.allowsFeature('xr-spatial-tracking') } : 'no policy object';
});
out.arSupported = await G(() => navigator.xr.isSessionSupported('immersive-ar'));
out.permission = await G(async () => (await navigator.permissions.query({ name: 'camera' })).state);
out.devices = await G(async () => (await navigator.mediaDevices.enumerateDevices()).map(d => ({ kind: d.kind, label: d.kind === 'videoinput' ? d.label : (d.label ? 'named' : ''), id: !!d.deviceId })));
if (out.permission === 'granted' || A.force) {
  out.userMedia = await G(async () => {
    const st = await timed(navigator.mediaDevices.getUserMedia({ video: true }), 8000);
    const tr = st.getVideoTracks();
    const info = tr.map(t => ({ label: t.label, settings: t.getSettings(), state: t.readyState }));
    for (const t of st.getTracks()) t.stop();
    return info;
  });
} else out.userMedia = 'not tried: the camera permission reads ' + JSON.stringify(out.permission) + ' (a prompt would wait in the headset)';
return out;
