'use strict';
// one address for the same page: Quest Browser keeps a shared space per page address, so a headset that opened
// .../index.html and one that opened .../ might not share one (the folder is served as index.html, also offline)
if (/\/index\.html$/.test(location.pathname)) history.replaceState(history.state, '', location.pathname.replace(/index\.html$/, '') + location.search + location.hash);
// The app shell. Each story is a package, packages/<key>/main.js (the studio stories/studio.js), loaded when it is
// first picked. Stories share this page, its renderer and any running headset
// session, so changing story never ends VR or AR.
const HOST = {
  // the stories (stories/list.js, read before this script and again while the app runs: HOST.live). Always this one
  // array, changed in place, as stories keep it (XR_STORIES); listRev counts its changes (a headset Stories screen
  // builds its cards again when it moves on)
  list: (self.STORY_LIST || []).slice(), listRev: 0,
  // this shell's release (written by tools/release.mjs): n, the release whose shell files these are; id, their
  // fingerprint; format, the shared rooms' FORMAT. version.json says the same of the latest release
  shell: { n: 401, id: 'a105ad47e5cee5fd', format: 'networks-80' },
  factories: {}, loaded: {}, cur: null, curKey: null, busy: false, queued: '',
  renderer: null, session: null, mode: null, inputs: [], quiet: false,
  // the one renderer all stories draw with; its internal listeners belong to it, not to a story
  makeRenderer(opts) {
    if (!this.renderer) {
      // (v145: no stencil buffer unless a story asks for one: nothing here uses stencil, and a headset's layer pays for it)
      this.quiet = true; try { this.renderer = new THREE.WebGLRenderer(Object.assign({ stencil: false }, opts)); } finally { this.quiet = false; }
      // a story's start ends by giving the renderer its frame loop: it is built then, and a place kept across a swap
      // or a reload (HOST.built) goes back right after, before any other task (the shared room's pump) sees the story;
      // in a headset the shell's loading scene fades out over its first frames (HOST.loading.wrap)
      const r = this.renderer, loop = r.setAnimationLoop;
      // (v228) and after each of a session's frames the renderer draws into the headset again: a story that draws into a
      // texture of its own (xr.enabled off, a render target) puts both back itself, and one that forgot would leave the
      // headset's picture frozen; put back here (two property reads a frame). It mends the next frame, not the one just
      // drawn; one warning a story (its key), and every frame mended counted (HOST.xrSettled: the Debug tab, the
      // performance run)
      let unsettled = '';
      this.xrSettled = 0;
      // (three.js stage 1, TJ: r187 draws a session's frame into a render target of its own, its XR target, bound at each frame
      // with a pose, WebXRManager's onAnimationFrame; so that target, as null, is the headset. The mend's setRenderTarget(null)
      // only on r128: on r187 null is the canvas, and the next frame binds the headset's target again by itself)
      const r128 = !(THREE.COMPAT && THREE.COMPAT.rev >= 150);
      const settle = () => {
        const t = r.getRenderTarget();
        if (r.xr.enabled && (t === null || t.isXRRenderTarget)) return;
        this.xrSettled++;
        const k = this.curKey || '-';
        if (unsettled !== k) { unsettled = k; console.warn('A frame of ' + k + ' left the renderer drawing elsewhere than the headset (xr.enabled off or a render target set): put back for the next frame'); }
        r.xr.enabled = true;
        if (r128) r.setRenderTarget(null);
      };
      r.setAnimationLoop = fn => {
        const w = this.loading ? this.loading.wrap(fn) : fn;
        // (v232: the headset bench's one seam, bench.js: pre before the story's frame, after three.js's controllers' update
        // (pretend rays), post after it (frames counted, a picture read back); idle unless bench.js has come)
        loop(w && ((t, fr) => { const Bn = this.bench; if (Bn) try { Bn.pre(t, fr); } catch (e) { /* never in the way */ } try { return w(t, fr); } finally { if (Bn) try { Bn.post(t, fr); } catch (e) { /* never in the way */ } if (fr) settle(); } }));
        const f = fn && this.built;
        if (f) queueMicrotask(() => { if (this.built !== f) return; this.built = null; try { f(); } catch (e) { console.warn('The place was not put back:', e); } });
      };
      // (v228) a headset's eyes are three.js's alone. r128's WebXRManager poses its ArrayCamera and an eye camera per view
      // from their matrix each frame (position and quaternion never set, matrixAutoUpdate on), and a draw hook is handed
      // one of them: any call there that recomposes it (getWorldDirection, getWorldPosition/Quaternion/Scale, lookAt,
      // updateMatrix, updateMatrixWorld, updateWorldMatrix) put that eye at the space's origin for all drawn after it (the
      // exposome's cloud, v212 to v225: the scene stuck to the head). So on those cameras the three recomposing methods do
      // nothing, and every such call reads the pose three.js wrote (getCamera writes their matrixWorld itself and never
      // calls them). Locked as getCamera first hands each one out; they live as long as the renderer, so every session,
      // VR or AR, and every story after (xrAdopt) keeps the lock; after that it costs one compare a frame (HOST.xrEyes, for
      // the smoke test's 'eye lock')
      const xr = r.xr, getCam = xr.getCamera, eyes = this.xrEyes = new Set(), still = () => {};
      const lockEye = c => { if (eyes.has(c)) return; eyes.add(c); c.updateMatrix = c.updateMatrixWorld = c.updateWorldMatrix = still; };
      let views = -1;
      xr.getCamera = function (cam) {
        const a = getCam.call(this, cam);
        if (a.cameras.length !== views) { views = a.cameras.length; lockEye(a); a.cameras.forEach(lockEye); }
        return a;
      };
      // the WebGL context lost and restored (a GPU process started again, as a headset might after a long sleep; v131):
      // logged, and real-world occlusion told, which forgets its own GL objects (three.js makes its own again itself)
      const tell = (ev, k) => {
        try { if (this.collab && this.collab.log) this.collab.log(ev, { xr: !!(this.inXR && this.inXR()), story: this.curKey || '' }); } catch (e) { /* no log */ }
        try { if (this.occlusion && this.occlusion[k]) this.occlusion[k](); } catch (e) { console.warn('Occlusion after a context ' + k + ':', e); }
      };
      this.quiet = true;
      try {
        r.domElement.addEventListener('webglcontextlost', () => tell('webgl context lost', 'lost'));
        r.domElement.addEventListener('webglcontextrestored', () => tell('webgl context restored', 'restored'));
      } finally { this.quiet = false; }
    }
    return this.renderer;
  },
  register(key, fn) { this.factories[key] = fn; },
  get picking() { return !document.getElementById('picker').hidden; },
};
// every listener a story adds is noted, so it can be removed when the story is swapped out
const HOST_REC = [];
for (const proto of [EventTarget.prototype, THREE.EventDispatcher.prototype]) {
  const add = proto.addEventListener;
  proto.addEventListener = function (type, fn, opts) {
    // three.js's own listeners on the headset session and the WebGL canvas must outlive any story
    const own = HOST.quiet || type === 'dispose' || (typeof XRSession !== 'undefined' && this instanceof XRSession) || /^webglcontext/.test(type);
    if (HOST.curKey && !own) HOST_REC.push([this, type, fn, opts]);
    return add.call(this, type, fn, opts);
  };
}
