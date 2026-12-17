// The smoke test's pretend devices, plain functions that run in the page (an init script: addInitScript(FN) or
// FN.toString()), so they hold no name from outside themselves. tools/smoke/head.mjs and the blocks import them, and so do
// tools/perf.mjs (FPS_FAKE, OCCL_FAKE) and tools/bench/test.mjs (XR_SEAT, FPS_FAKE): rename none of them without those.
// The blocks that use each say what it pretends (FPS_FAKE: the frame rate's block in 21-headset-settings-engine.mjs;
// OCCL_FAKE: the occlusion's in 25-spaceship-goggles.mjs).
// The pretend headsets' seats (the owner, 27 November 2026, after a headset fault no test saw because every pretend
// headset stood at the origin facing -z: "put the test headsets about 180 cm in each direction around origin so that we
// catch things like this in future runs"): [x, z, yaw in degrees] of the head in the session's 'local' space, the head
// at 1.6 m, turned by a yaw that is no multiple of 90 degrees. A context takes the next one in turn (browser.newContext in
// head.mjs), so two headsets in one block stand apart.
export const XR_SEATS = [[1.8, 1.8, 37], [-1.8, 1.8, -128], [1.8, -1.8, 143], [-1.8, -1.8, -52]];
// In the page (an init script, before any fake): window.__xrSeat, the one place a pretend headset's head comes from.
// Every fake below takes its head, eyes and controllers through it, so the controllers move with the head:
//   m(mat, lift): a column-major 4x4 held by the head (viewer, eye, grip, ray; in the head's frame, lift added to its
//     height first) into the reference space; p({x,y,z}) a head-frame point, q({x,y,z,w}) a head-frame turn likewise;
//   pose(mat): an XRPose's transform (matrix, position, orientation) of a matrix; x, z, yaw (radians), deg; H: the head
//   height a fake whose head stood at y = 0 is lifted by (1.6 m; 0 at the origin); origin: true at the origin.
// At the origin (seat null) every function is the identity and H is 0: what the fakes did before (27 November 2026).
export function XR_SEAT(at) {
  const s = at || [0, 0, 0], yaw = s[2] * Math.PI / 180, c = Math.cos(yaw), n = Math.sin(yaw);
  const M = new Float32Array([c, 0, -n, 0, 0, 1, 0, 0, n, 0, c, 0, s[0], 0, s[1], 1]);
  const mul = (a, b) => { const o = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let v = 0; for (let k = 0; k < 4; k++) v += a[k * 4 + j] * b[i * 4 + k]; o[i * 4 + j] = v; } return o; };
  const quat = m => {
    const t = m[0] + m[5] + m[10];
    if (t > 0) { const k = 0.5 / Math.sqrt(t + 1); return { x: (m[6] - m[9]) * k, y: (m[8] - m[2]) * k, z: (m[1] - m[4]) * k, w: 0.25 / k }; }
    if (m[0] > m[5] && m[0] > m[10]) { const k = 2 * Math.sqrt(1 + m[0] - m[5] - m[10]); return { x: 0.25 * k, y: (m[4] + m[1]) / k, z: (m[8] + m[2]) / k, w: (m[6] - m[9]) / k }; }
    if (m[5] > m[10]) { const k = 2 * Math.sqrt(1 + m[5] - m[0] - m[10]); return { x: (m[4] + m[1]) / k, y: 0.25 * k, z: (m[9] + m[6]) / k, w: (m[8] - m[2]) / k }; }
    const k = 2 * Math.sqrt(1 + m[10] - m[0] - m[5]); return { x: (m[8] + m[2]) / k, y: (m[9] + m[6]) / k, z: 0.25 * k, w: (m[1] - m[4]) / k };
  };
  const hy = Math.sin(yaw / 2), hw = Math.cos(yaw / 2), H = at ? 1.6 : 0;
  window.__xrSeat = { x: s[0], z: s[1], yaw, deg: s[2], H, origin: !at, M, mul, quat,
    m: (m, lift) => { const a = new Float32Array(m); a[13] += lift || 0; return at ? mul(M, a) : a; },
    p: v => ({ x: c * v.x + n * v.z + s[0], y: v.y, z: -n * v.x + c * v.z + s[1] }),
    q: v => ({ x: hw * v.x + hy * v.z, y: hw * v.y + hy * v.w, z: hw * v.z - hy * v.x, w: hw * v.w - hy * v.y }),
    pose: m => ({ matrix: m, position: { x: m[12], y: m[13], z: m[14], w: 1 }, orientation: quat(m) }) };
}
// A pretend Quest: three.js r128's own WebXR path, a layer with a framebuffer of its own, two controllers (the frame
// rate's block says what it records)
export function FPS_FAKE() {
  try { localStorage.setItem('collabAutoAll', 'off'); localStorage.setItem('collabAutoWelcome', 'off'); localStorage.setItem('collabMenus', 'full'); localStorage.setItem('tutorialHold', 'off'); localStorage.setItem('runAuto', 'off'); } catch (e) { /* storage blocked */ }
  const ident = () => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
  const tr = (x, y, z) => { const m = ident(); m[12] = x; m[13] = y; m[14] = z; return m; };
  const rotX = (a, x, y, z) => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, x, y, z, 1]); };
  const persp = (fov, asp, n, f) => { const t = 1 / Math.tan(fov * Math.PI / 360); return new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]); };
  // (o.api: the frame-rate API; o.rates: what the session lists; asks: what updateTargetFrameRate was asked; fov: what
  // fixedFoveation was set to; up: the texture uploads of the frames counted, [frame][name w x h])
  const F = window.__fp = { o: { api: true, rates: [72, 80, 90, 120] }, session: null, time: 0, asks: [], fov: [], inits: [], layerInit: null, count: false, up: [], cur: null };
  const W2 = WebGL2RenderingContext.prototype;
  // (three.js stage 1, plan row TJ: r187 makes a texture's room once, texStorage2D, and sends each whole picture into it with
  // texSubImage2D at 0,0 of that room's size, where r128 called texImage2D: such a send is counted as a whole one,
  // 'texImage2D w x h', as r128's. The room's size by texture; r128 makes none, so nothing changes there)
  const room = new WeakMap(), sts = W2.texStorage2D;
  W2.texStorage2D = function (...a) { if (a[0] === this.TEXTURE_2D) { const t = this.getParameter(this.TEXTURE_BINDING_2D); if (t) room.set(t, a[3] + 'x' + a[4]); } return sts.apply(this, a); };
  for (const name of ['texImage2D', 'texSubImage2D']) {
    const fn = W2[name];
    W2[name] = function (...a) {
      if (F.count && F.cur && a[0] === this.TEXTURE_2D) {
        let w = 0, h = 0, as = name;
        if (name === 'texImage2D') { if (a.length >= 8) { w = a[3]; h = a[4]; } else if (a[5]) { w = a[5].width; h = a[5].height; } }
        else if (a.length >= 8) { w = a[4]; h = a[5]; } else if (a[6]) { w = a[6].width; h = a[6].height; }
        if (name === 'texSubImage2D' && a[1] === 0 && a[2] === 0 && a[3] === 0) { const t = this.getParameter(this.TEXTURE_BINDING_2D); if (t && room.get(t) === w + 'x' + h) as = 'texImage2D'; }
        F.cur.push(as + ' ' + w + 'x' + h);
      }
      return fn.apply(this, a);
    };
  }
  // (the head, its eyes and the controllers through the seat, window.__xrSeat: off the origin, 1.6 m up, turned; perf.mjs
  // reads this function without a seat: the origin, as before)
  const seat = () => window.__xrSeat || { m: m => m, H: 0, pose: null };
  const pose = m => { const S = seat(); return { transform: S.pose ? S.pose(m) : { matrix: m, position: { x: m[12], y: m[13], z: m[14], w: 1 }, orientation: { x: 0, y: 0, z: 0, w: 1 } } }; };
  const head = m => { const S = seat(); return S.m(m, S.H); };
  const space = o => Object.assign({ addEventListener() {}, removeEventListener() {} }, o);
  const pad = () => ({ axes: [0, 0, 0, 0], buttons: [0, 1, 2, 3, 4, 5].map(() => ({ pressed: false, touched: false, value: 0 })), hapticActuators: [] });
  const ctrlM = x => rotX(-0.35, x, -0.35, -0.3);
  class Session extends EventTarget {
    constructor(mode, feats) {
      super(); this.mode = mode; this.renderState = { depthNear: 0.1, depthFar: 1000, baseLayer: null }; this.visibilityState = 'visible';
      this.environmentBlendMode = mode === 'immersive-ar' ? 'alpha-blend' : 'opaque'; this.enabledFeatures = feats; this.cbs = new Map(); this.n = 0;
      const mk = (h, x) => ({ handedness: h, targetRayMode: 'tracked-pointer', profiles: ['oculus-touch-v3'], targetRaySpace: space({ matrix: ctrlM(x) }), gripSpace: space({ matrix: ctrlM(x) }), gamepad: pad(), hand: null });
      this.inputSources = [mk('right', 0.2), mk('left', -0.2)];
      this._fr = 72;
      // (the frame-rate API, as Quest Browser 16.4 and later have it; without it neither the list nor the rate)
      if (F.o.api) {
        this.supportedFrameRates = new Float32Array(F.o.rates);
        this.updateTargetFrameRate = r => { F.asks.push(r); return Promise.resolve().then(() => { this._fr = r; this.dispatchEvent(new Event('frameratechange')); }); };
        Object.defineProperty(this, 'frameRate', { get: () => this._fr });
      }
    }
    updateRenderState(s) { Object.assign(this.renderState, s); }
    async requestReferenceSpace(type) { if (type !== 'local' && type !== 'viewer' && !this.enabledFeatures.includes(type)) throw new DOMException('no ' + type, 'NotSupportedError'); return space({ type, floor: type === 'local-floor' }); }
    requestAnimationFrame(cb) { const id = ++this.n; this.cbs.set(id, cb); return id; }
    cancelAnimationFrame(id) { this.cbs.delete(id); }
    async end() { if (this.ended) return; this.ended = true; this.dispatchEvent(new Event('end')); }
  }
  window.XRSession = Session;
  WebGL2RenderingContext.prototype.makeXRCompatible = function () { return Promise.resolve(); };
  window.XRWebGLLayer = class { constructor(s, gl, init) {
    F.layerInit = init ? JSON.parse(JSON.stringify(init)) : null;
    const W = this.framebufferWidth = gl.drawingBufferWidth, H = this.framebufferHeight = gl.drawingBufferHeight;
    const pf = gl.getParameter(gl.FRAMEBUFFER_BINDING), pr = gl.getParameter(gl.RENDERBUFFER_BINDING), fb = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    for (const [fmt, att] of [[gl.RGBA8, gl.COLOR_ATTACHMENT0], [gl.DEPTH24_STENCIL8, gl.DEPTH_STENCIL_ATTACHMENT]]) {
      const rb = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, rb); gl.renderbufferStorage(gl.RENDERBUFFER, fmt, W, H);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, att, gl.RENDERBUFFER, rb);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, pf); gl.bindRenderbuffer(gl.RENDERBUFFER, pr);
    this.framebuffer = fb; this.antialias = true; this._ff = 0; }
    get fixedFoveation() { return this._ff; } set fixedFoveation(v) { this._ff = v; F.fov.push(v); }
    getViewport(v) { const w = this.framebufferWidth / 2; return { x: v.eye === 'left' ? 0 : w, y: 0, width: w, height: this.framebufferHeight }; } };
  // (the views' objects are kept from frame to frame: a step stubs requestViewportScale on them; their transform follows the seat)
  const views = [-0.032, 0.032].map((x, i) => ({ eye: i ? 'right' : 'left', projectionMatrix: persp(96, 1, 0.05, 100), transform: null, x }));
  // (the floor, local-floor in 'local', stays 1.6 m under the head; controllers held in the head's frame move with it)
  F.frame = () => { for (const v of views) v.transform = pose(head(tr(v.x, 0, 0))).transform; return { session: F.session, getViewerPose: () => Object.assign(pose(head(ident())), { views }), getPose: s => (s && s.floor ? pose(tr(0, seat().H - 1.6, 0)) : s && s.matrix ? pose(head(s.matrix)) : null), detectedPlanes: undefined, detectedMeshes: new Set() }; };
  F.step = (n = 1) => {
    for (let i = 0; i < n; i++) {
      F.time += 1000 / 72;
      const cbs = [...F.session.cbs.values()]; F.session.cbs.clear();
      const fr = F.frame();
      F.cur = []; for (const cb of cbs) cb(F.time, fr);
      if (F.count) F.up.push(F.cur);
      F.cur = null;
      if (F.onFrame) F.onFrame();
    }
  };
  // frames for a while of real time (the shell's clocks are performance.now()), or until fn holds
  F.runUntil = async (fn, ms) => { const t0 = performance.now(); let n = 0; do { F.step(1); n++; await new Promise(r => setTimeout(r, 4)); } while (!(fn && fn()) && performance.now() - t0 < ms); return n; };
  Object.defineProperty(navigator, 'xr', { configurable: true, value: {
    isSessionSupported: async () => true, addEventListener() {}, removeEventListener() {},
    requestSession: async (mode, init) => { F.inits.push(JSON.parse(JSON.stringify({ mode, init }))); const s = new Session(mode, ['viewer', 'local', ...((init && init.optionalFeatures) || [])]); F.session = s; return s; } } });
}
// A pretend AR headset with depth sensing and a room scan (the occlusion's block says what it gives)
export function OCCL_FAKE() {
  const ident = () => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
  const tr = (x, y, z) => { const m = ident(); m[12] = x; m[13] = y; m[14] = z; return m; };
  const rotX = (a, x, y, z) => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, x, y, z, 1]); };
  const persp = (fov, asp, n, f) => { const t = 1 / Math.tan(fov * Math.PI / 360); return new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]); };
  const DW = 64, DH = 64, WN = 0.1;
  // (v131, after a sleep: dead, depth that stops coming, { until: 'resume' | 'binding' | 'never', at }: brought back by
  // resumeDepthSensing, by a binding made after it died, or never; active, the session's depthActive; gen, a binding's
  // generation: one made before it moved on throws; unposed, plane spaces without a pose; tt, the depth's textureType)
  const F = window.__occl = { o: { refuseUS: false, failDepth: false, cpu: false }, session: null, time: 0, texs: [], texArr: true, texFrame: -1, frameNo: 0, made: 0, near: 0.5, far: 4, drop: null, inits: [], pauses: 0, resumes: 0,
    dead: null, active: true, gen: 0, bindings: 0, unposed: false, tt: 'texture-array' };
  const toWin = m => 1 - WN / m;   // (a depth buffer's value with no far plane)
  // (the head, its eyes, the controllers and the planes, all in the head's frame, through the seat: window.__xrSeat, see
  // XR_SEAT; perf.mjs reads this function without a seat: the origin, as before)
  const seat = () => window.__xrSeat || { m: m => m, H: 0, pose: null };
  const pose = m => { const S = seat(); return { transform: S.pose ? S.pose(m) : { matrix: m, position: { x: m[12], y: m[13], z: m[14], w: 1 }, orientation: { x: 0, y: 0, z: 0, w: 1 } } }; };
  const head = m => { const S = seat(); return S.m(m, S.H); };
  // a wall 0.6 m ahead, from 3 m to the left to the middle, from the floor (1.6 m down) to 1 m above the eyes (newPlanes:
  // the same wall as a new set of objects, as a room scan given again)
  const wall = () => new Set([{ planeSpace: { matrix: rotX(Math.PI / 2, 0, -1.6, -0.6) }, polygon: [{ x: -3, y: 0, z: 0 }, { x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: -2.6 }, { x: -3, y: 0, z: -2.6 }], orientation: 'vertical', semanticLabel: 'wall', lastChangedTime: 1 }]);
  F.planes = wall();
  F.newPlanes = () => { F.planes = wall(); };
  const space = o => Object.assign({ addEventListener() {}, removeEventListener() {} }, o);
  class Session extends EventTarget {
    constructor(mode, feats) {
      super(); this.mode = mode; this.renderState = { depthNear: 0.1, depthFar: 1000, baseLayer: null }; this.inputSources = []; this.visibilityState = 'visible';
      this.environmentBlendMode = mode === 'immersive-ar' ? 'alpha-blend' : 'opaque'; this.enabledFeatures = feats; this.cbs = new Map(); this.n = 0;
      if (feats.includes('depth-sensing')) { this.depthUsage = F.o.cpu ? 'cpu-optimized' : 'gpu-optimized'; this.depthDataFormat = 'float32'; }
    }
    get depthActive() { return this.depthUsage ? F.active : undefined; }
    updateRenderState(s) { Object.assign(this.renderState, s); }
    async requestReferenceSpace(type) { return space({ type, floor: type === 'local-floor' }); }
    requestAnimationFrame(cb) { const id = ++this.n; this.cbs.set(id, cb); return id; }
    cancelAnimationFrame(id) { this.cbs.delete(id); }
    pauseDepthSensing() { F.pauses++; F.active = false; }
    resumeDepthSensing() { F.resumes++; F.active = true; if (F.dead && F.dead.until === 'resume') F.dead = null; }
    async end() { if (this.ended) return; this.ended = true; this.dispatchEvent(new Event('end')); }
  }
  // (taken for a headset's session, whose listeners outlive a story, as three.js's own do on a real one)
  window.XRSession = Session;
  WebGL2RenderingContext.prototype.makeXRCompatible = function () { return Promise.resolve(); };
  window.XRWebGLLayer = class { constructor(s, gl) {
    // a framebuffer of its own, as a headset's layer has (colour and depth)
    const W = this.framebufferWidth = gl.drawingBufferWidth, H = this.framebufferHeight = gl.drawingBufferHeight;
    const pf = gl.getParameter(gl.FRAMEBUFFER_BINDING), pr = gl.getParameter(gl.RENDERBUFFER_BINDING), fb = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    for (const [fmt, att] of [[gl.RGBA8, gl.COLOR_ATTACHMENT0], [gl.DEPTH24_STENCIL8, gl.DEPTH_STENCIL_ATTACHMENT]]) {
      const rb = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, rb); gl.renderbufferStorage(gl.RENDERBUFFER, fmt, W, H);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, att, gl.RENDERBUFFER, rb);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, pf); gl.bindRenderbuffer(gl.RENDERBUFFER, pr);
    this.framebuffer = fb; this.antialias = true; }
    getViewport(v) { const w = this.framebufferWidth / 2; return { x: v.eye === 'left' ? 0 : w, y: 0, width: w, height: this.framebufferHeight }; } };
  window.XRWebGLBinding = class {
    constructor(s, gl) { this.s = s; this.gl = gl; this.id = ++F.bindings; this.gen = F.gen; }
    getDepthInformation(view) {
      if (!this.s.depthUsage) throw new DOMException('Depth sensing is not enabled for this session', 'InvalidStateError');
      if (this.gen !== F.gen) throw new DOMException('This binding was made before the depth started again', 'InvalidStateError');
      if (F.dead && (F.dead.until !== 'binding' || this.id <= F.dead.at)) return null;
      if (F.drop === view.eye) return null;
      // a new real texture array each frame (window depth), the last one taken back; or, with textureType 'texture', a
      // texture of its own for each eye
      const arr = F.tt !== 'texture';
      if (F.texFrame !== F.frameNo || F.texArr !== arr) {
        const gl = this.gl, T2 = arr ? gl.TEXTURE_2D_ARRAY : gl.TEXTURE_2D, prev = gl.getParameter(arr ? gl.TEXTURE_BINDING_2D_ARRAY : gl.TEXTURE_BINDING_2D);
        const fy = gl.getParameter(gl.UNPACK_FLIP_Y_WEBGL), pm = gl.getParameter(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL), L = arr ? 2 : 1, d = new Float32Array(DW * DH * L);
        for (let l = 0; l < L; l++) for (let y = 0; y < DH; y++) for (let x = 0; x < DW; x++) d[l * DW * DH + y * DW + x] = toWin(x < DW / 2 ? F.near : F.far);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
        const made = (arr ? [0] : [0, 1]).map(() => {
          const t = gl.createTexture(); gl.bindTexture(T2, t);
          if (arr) gl.texImage3D(T2, 0, gl.R32F, DW, DH, 2, 0, gl.RED, gl.FLOAT, d); else gl.texImage2D(T2, 0, gl.R32F, DW, DH, 0, gl.RED, gl.FLOAT, d);   // (its filter left as made: the shell sets nearest)
          return t;
        });
        gl.bindTexture(T2, prev); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, fy); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, pm);
        for (const t of F.texs) gl.deleteTexture(t);
        F.texs = made; F.texArr = arr; F.texFrame = F.frameNo; F.made++;
      }
      const e = view.eye === 'left' ? 0 : 1;
      return { texture: arr ? F.texs[0] : F.texs[e], textureType: arr ? 'texture-array' : 'texture', imageIndex: arr ? e : 0, width: DW, height: DH, rawValueToMeters: 1,
        normDepthBufferFromNormView: { matrix: ident() }, depthNear: WN, depthFar: Infinity };
    }
  };
  const views = [-0.032, 0.032].map((x, i) => ({ eye: i ? 'right' : 'left', projectionMatrix: persp(90, 1, 0.05, 100), transform: null, x }));
  F.frame = () => (views.forEach(v => { v.transform = pose(head(tr(v.x, 0, 0))).transform; }), {
    session: F.session,
    getViewerPose: () => Object.assign(pose(head(ident())), { views }),
    getPose: s => (s && s.floor ? pose(tr(0, seat().H - 1.6, 0)) : s && s.matrix ? (F.unposed ? null : pose(head(s.matrix))) : null),
    detectedPlanes: F.planes, detectedMeshes: new Set(),
    // CPU depth (a phone's): metres in an array of its own, rows from the top
    getDepthInformation: v => {
      if (F.session.depthUsage !== 'cpu-optimized') throw new DOMException('Depth sensing is not enabled for the CPU', 'InvalidStateError');
      if (F.drop === v.eye) return null;
      const d = new Float32Array(DW * DH); for (let y = 0; y < DH; y++) for (let x = 0; x < DW; x++) d[y * DW + x] = x < DW / 2 ? F.near : F.far;
      return { data: d.buffer, width: DW, height: DH, rawValueToMeters: 1, normDepthBufferFromNormView: { matrix: ident() } };
    },
  });
  F.step = (n = 1) => {
    for (let i = 0; i < n; i++) {
      F.time += 1000 / 72; F.frameNo++;
      const cbs = [...F.session.cbs.values()]; F.session.cbs.clear();
      const fr = F.frame();
      for (const cb of cbs) cb(F.time, fr);
    }
  };
  // frames for a while of real time (the occlusion's clock is performance.now()), or until a test in the page holds
  F.runUntil = async (fn, ms) => { const t0 = performance.now(); let n = 0; do { F.step(1); n++; await new Promise(r => setTimeout(r, 5)); } while (!(fn && fn()) && performance.now() - t0 < ms); return n; };
  F.run = ms => F.runUntil(null, ms);
  // the session hidden for sec seconds, then visible again (a sleep; no frames meanwhile), and what the sleep did by then
  // (o.dead: the depth dead until 'resume', a 'binding' made after, or 'never'; o.active false: depthActive false; o.gen:
  // the bindings made before throw; o.unposed: plane spaces without a pose; o.planes: a new set of planes; o.tt)
  F.vis = v => { F.session.visibilityState = v; F.session.dispatchEvent(new Event('visibilitychange')); };
  F.sleep = async (sec, o = {}) => {
    F.vis('hidden');
    await new Promise(r => setTimeout(r, sec * 1000));
    if (o.dead) F.dead = { until: o.dead, at: F.bindings };
    if (o.active === false) F.active = false;
    if (o.gen) F.gen++;
    if (o.unposed) F.unposed = true;
    if (o.planes) F.newPlanes();
    if (o.tt) F.tt = o.tt;
    F.vis('visible');
  };
  // pixels of the layer's own framebuffer right after a frame: [eye, x, y], fractions of that eye's viewport from its
  // bottom left
  F.look = (pts, frames = 2) => {
    F.step(frames);
    const gl = HOST.renderer.getContext(), L = F.session.renderState.baseLayer, W = L.framebufferWidth, H = L.framebufferHeight, out = new Uint8Array(4), prev = gl.getParameter(gl.FRAMEBUFFER_BINDING);
    gl.bindFramebuffer(gl.FRAMEBUFFER, L.framebuffer);
    const px = pts.map(([eye, x, y]) => { gl.readPixels(Math.floor((eye * 0.5 + x * 0.5) * W), Math.floor(y * H), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, out); return Array.from(out); });
    gl.bindFramebuffer(gl.FRAMEBUFFER, prev);
    return px;
  };
  Object.defineProperty(navigator, 'xr', { configurable: true, value: {
    isSessionSupported: async () => true, addEventListener() {}, removeEventListener() {},
    requestSession: async (mode, init) => {
      const ds = init.depthSensing;
      F.inits.push(JSON.parse(JSON.stringify({ mode, init })));
      if (F.o.refuseUS && ds && ds.dataFormatPreference.includes('unsigned-short')) throw new TypeError(`Failed to read the 'dataFormatPreference' property from 'XRDepthStateInit': The provided value 'unsigned-short' is not a valid enum value of type XRDepthDataFormat.`);
      if (F.o.failDepth && ds) throw new DOMException('The requested session configuration is not supported', 'NotSupportedError');
      let feats = (init.optionalFeatures || []).slice();
      if (!ds) feats = feats.filter(f => f !== 'depth-sensing');
      const s = new Session(mode, ['viewer', 'local', ...feats]);
      if (!F.session || F.session.ended) F.session = s;
      return s;
    } } });
}
