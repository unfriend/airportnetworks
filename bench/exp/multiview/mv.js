// The multiview experiment (not part of the app; nothing in index.html, sw.js's SHELL, packages/ or stories/ loads it).
// One small scene, a stand-in for the near-empty story hello's frame, drawn by three.js r128 (the app's own three.min.js)
// or by r187 (vendored in three-r187/, from npm three@0.187.0), with or without WebXR multiview, and measured by itself in
// 5 s windows while in a session. bench/exp/multiview/README.md says how it is run on the Quest through the bench.
//
// Address options: three=128|new, r=gl|gpu|webgpu (new only: WebGLRenderer, WebGPURenderer on its WebGL 2 backend, or
// WebGPURenderer on real WebGPU through XRGPUBinding, 14 December 2026; mv=1 implies gpu, the only three.js renderer with
// multiview since r176, and is ignored with a note for webgpu: r187's WebGPU XR has none), ts=0|1 (webgpu only: three.js's
// timestamp queries, the GPU's own ms of its passes a frame), id=<the page's bench id, eight letters and digits, default
// mvtest01: a second headset on this page takes another>, mv=0|1, n=<extra cubes, 0 to 5000>, aa=0|1,
// gl=1|0 (count every GL call in the second window and every twelfth, never while a measure step collects; 0: never),
// mode=ar|vr, layer=auto|base (base: no WebXR projection layer, the XRWebGLLayer r128 uses), fov=<fixed foveation 0 to
// 1, default 0.5 as the stories set>, hz=<frame rate asked for, default 120; 0 leaves it>, win=<window ms, default 5000>,
// out=linear|srgb (r187's output colour space; default linear, as r128 draws: with srgb, WebGPURenderer draws the scene
// into a half-float target of its own and copies it to the headset's in an extra full-screen pass, with no antialias on
// the context; WebGLRenderer converts in its shaders).
//
// The adb helper (tools/bench/adb/adb.mjs) finds this page by bench=on in its address, reads HOST.bench.state() and
// presses #benchEnter when the phase is 'enter'. Results go back through the relay's bench as the headset 'mvtest01' (or id):
// the page asks for jobs at /api/bench/next with the relay's password kept on this device (localStorage relayTokens, as
// bench.js does) and answers report, measure and set name=go (another variant) itself.

const Q = new URLSearchParams(location.search);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const NEW = Q.get('three') === 'new';
// (r=webgpu: WebGPURenderer on its WebGPU backend, never forceWebGL; r187 has no multiview there, XRManager.js 787-793)
const WGPU = NEW && Q.get('r') === 'webgpu';
const MV = NEW && !WGPU && Q.get('mv') === '1';
const GPU = NEW && !WGPU && (MV || Q.get('r') === 'gpu');
const NODE = GPU || WGPU;   // (WebGPURenderer, on either backend)
const TS = WGPU && Q.get('ts') === '1';
const NOTES = [].concat(WGPU && Q.get('mv') === '1' ? ['mv=1 ignored: three.js r187 says "WebGPU XR does not support multiview yet" (XRManager.js 787-793)'] : [],
  WGPU && Q.get('layer') === 'base' ? ['layer=base ignored: a WebGPU session draws only into XRGPUBinding\'s projection layer'] : [],
  !WGPU && Q.get('ts') === '1' ? ['ts=1 ignored: timestamps only with r=webgpu'] : [],
  // (a misspelt or misplaced option falls back to a default: said, so a row's name never hides it)
  Q.has('three') && !/^(128|new)$/.test(Q.get('three')) ? ['three=' + Q.get('three').slice(0, 16) + ' unknown: r128 used'] : [],
  NEW && Q.has('r') && !/^(gl|gpu|webgpu)$/.test(Q.get('r')) ? ['r=' + Q.get('r').slice(0, 16) + ' unknown: ' + (MV ? 'r=gpu (mv=1)' : 'r=gl') + ' used'] : [],
  !NEW && (Q.has('r') || Q.get('mv') === '1' || Q.get('ts') === '1' || Q.has('out')) ? ['r, mv, ts and out need three=new: ignored, r128 WebGLRenderer used'] : []);
const N = clamp(Math.floor(+Q.get('n') || 0), 0, 5000);
const AA = Q.get('aa') !== '0';
const MODE = Q.get('mode') === 'vr' ? 'vr' : 'ar';
const LAYER = !WGPU && Q.get('layer') === 'base' ? 'base' : 'auto';
const FOV = Q.has('fov') && isFinite(+Q.get('fov')) ? clamp(+Q.get('fov'), 0, 1) : 0.5;
const OUT = Q.get('out') === 'srgb' ? 'srgb' : 'linear';
const GLC = Q.get('gl') !== '0';   // (gl=0: no GL-call counting window at all)
const HZ = Q.has('hz') ? Math.max(0, +Q.get('hz') || 0) : 120;
const WIN = Q.has('win') ? clamp(+Q.get('win') || 5000, 500, 30000) : 5000, HS = /^[a-z0-9]{8}$/.test(Q.get('id') || '') ? Q.get('id') : 'mvtest01', FEATS = ['local-floor', 'hand-tracking', 'anchors'].concat(NEW && LAYER !== 'base' ? ['layers'] : []);   // (the Quest refuses a baseLayer in a session that asked for layers: r128 and layer=base ask without)
const SHORT = (NEW ? (WGPU ? 'r187webgpu' + (TS ? ' ts1' : '') : GPU ? 'r187gpu' : 'r187gl') : 'r128') + ' mv' + (MV ? 1 : 0) + ' n' + N + ' aa' + (AA ? 1 : 0) + (LAYER === 'base' ? ' base' : '') + (NEW && OUT === 'srgb' ? ' srgb' : '');
const LABEL = (NEW ? 'three.js r187 ' + (WGPU ? 'WebGPURenderer on WebGPU (XRGPUBinding)' + (TS ? ', GPU timestamps' : '') : GPU ? 'WebGPURenderer on WebGL 2' : 'WebGLRenderer') : 'three.js r128 WebGLRenderer') +
  (MV ? ', multiview asked for' : ', no multiview') + ', ' + N + ' extra cubes, antialias ' + (AA ? 'on' : 'off') + (LAYER === 'base' ? ', XRWebGLLayer forced' : '') + (NEW && OUT === 'srgb' ? ', sRGB output' : '');

const $ = id => document.getElementById(id);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const r2 = v => (v == null || !isFinite(v) ? null : Math.round(v * 100) / 100);
const avg = a => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : null);
const pct = (sorted, p) => (sorted.length ? sorted[Math.min(sorted.length - 1, Math.floor(p * sorted.length))] : null);

// ------------------------------------------------------------------ the page's state and the helper's view of it --
const S = { ready: false, held: '', refused: '', session: null, asking: false, placed: false, press: { n: 0, trusted: false, err: '' }, rt: null, err: '' };
const state = () => ({
  phase: S.session ? 'idle' : S.held ? 'held' : S.ready ? 'enter' : 'loading',
  why: S.held || '', xr: S.session ? MODE : '', want: MODE,
  press: { n: S.press.n, trusted: S.press.trusted, err: S.press.err, first: S.press.first || '' }, now: Date.now(), page: 'multiview test', variant: SHORT,
});
// (no hs here: the helper would take it as the headset's id and ask for the Quest's adb jobs under it)
window.HOST = { bench: { state } };

// ------------------------------------------------------------------ what the GL context is asked for --
// (patched on the prototype before any context exists: which multiview extension three.js asks for, the calls that attach
// a texture array as two views, and how many shaders carry the multiview declaration; never claimed from the option alone)
const G = { asked: {}, calls: {}, shaders: 0, mvShaders: 0 };
const C2 = window.WebGL2RenderingContext && WebGL2RenderingContext.prototype;
const GE0 = C2 ? C2.getExtension : null;
function wrapExt(x) {
  if (!x || x.__mvWrapped) return;
  x.__mvWrapped = true;
  for (const k of ['framebufferTextureMultiviewOVR', 'framebufferTextureMultisampleMultiviewOVR']) {
    const f = x[k];
    if (typeof f === 'function') x[k] = function () { G.calls[k] = (G.calls[k] || 0) + 1; return f.apply(this, arguments); };
  }
}
if (C2) {
  const ss = C2.shaderSource;
  C2.shaderSource = function (sh, src) { G.shaders++; if (/GL_OVR_multiview|num_views/.test(String(src))) G.mvShaders++; return ss.call(this, sh, src); };
  C2.getExtension = function (name) { const x = GE0.call(this, name); if (/multiview/i.test(name)) { G.asked[name] = !!x; wrapExt(x); } return x; };
}

// (r=webgpu: what three.js really does with XRGPUBinding, read from the binding's own calls, never from the option: the
// projection layer it asked for, the colour format the binding prefers, and the first view's texture as a frame hands it over)
const WB = { have: typeof window.XRGPUBinding === 'function', layers: 0, preferred: null, init: null, sub: 0, tex: null, viewport: null, desc: null, fovSupported: null };
const wrapOn = (P, k, f) => { const g = P[k]; if (typeof g === 'function') P[k] = function () { const r = g.apply(this, arguments); try { f(r, arguments, () => { P[k] = g; }); } catch (e) { /* only a record */ } return r; }; };
if (WB.have) {
  const P = window.XRGPUBinding.prototype;
  wrapOn(P, 'getPreferredColorFormat', r => { WB.preferred = r; });
  wrapOn(P, 'createProjectionLayer', (r, a) => { WB.layers++; WB.init = Object.assign({}, a[0] || {}); });
  // (the first sub-image with a texture is recorded, then the binding's own method is put back, so the WebGPU rows carry no
  // wrapper a frame that the GL rows lack)
  wrapOn(P, 'getViewSubImage', (r, a, undo) => {
    if (!r) return;
    WB.sub++; undo();
    const t = r.colorTexture;
    if (t) WB.tex = { format: t.format, w: t.width, h: t.height, layers: t.depthOrArrayLayers, samples: t.sampleCount, dimension: t.dimension };
    if (r.viewport) WB.viewport = { x: r.viewport.x, y: r.viewport.y, w: r.viewport.width, h: r.viewport.height };
    if (typeof r.getViewDescriptor === 'function') { const d = r.getViewDescriptor(); WB.desc = d ? { dimension: d.dimension, baseArrayLayer: d.baseArrayLayer, arrayLayerCount: d.arrayLayerCount } : null; }
  });
}
// (the GL rows: what three.js asked of XRWebGLBinding's projection layer, the colour and depth formats and scale, to set beside
// the WebGPU layer's colorFormat; GL's depth goes to the compositor, WebGPU's (three.js's own depth array) does not)
const GLB = { init: null };
// (r=webgpu: uncaptured WebGPU errors and a lost device, through three.js's own hooks (its device.onuncapturederror calls
// renderer.onError, its device.lost renderer.onDeviceLost), set in start())
const WE = { errors: 0, first: '', lost: '' };
const GLN = { 0x8058: 'RGBA8', 0x8C43: 'SRGB8_ALPHA8', 0x1908: 'RGBA', 0x88F0: 'DEPTH24_STENCIL8', 0x81A6: 'DEPTH_COMPONENT24', 0x8CAC: 'DEPTH_COMPONENT32F', 0x8CAD: 'DEPTH32F_STENCIL8', 0x81A5: 'DEPTH_COMPONENT16' };
const glName = v => (typeof v === 'number' ? GLN[v] || '0x' + v.toString(16) : v == null ? null : v);
if (window.XRWebGLBinding && typeof XRWebGLBinding.prototype.createProjectionLayer === 'function') {
  wrapOn(XRWebGLBinding.prototype, 'createProjectionLayer', (r, a) => { const i = a[0] || {}; GLB.init = { textureType: i.textureType || null, colorFormat: glName(i.colorFormat), depthFormat: glName(i.depthFormat), scaleFactor: i.scaleFactor == null ? null : i.scaleFactor }; });
}

// the timer's step (performance.now is coarsened: 0.1 ms in a page that is not cross-origin isolated)
function timerStep() {
  let m = Infinity, a = performance.now();
  for (let i = 0; i < 200000 && m > 0.001; i++) { const b = performance.now(); if (b > a) { m = Math.min(m, b - a); a = b; } }
  return r2(m * 1000) / 1000;
}

// ------------------------------------------------------------------ three.js --
async function loadThree() {
  if (!NEW) {
    await new Promise((ok, no) => {
      const s = document.createElement('script');
      s.src = '../../../three.min.js';   // (the app's own r128, from the site's root)
      s.onload = ok; s.onerror = () => no(new Error('three.min.js did not load'));
      document.head.appendChild(s);
    });
    return window.THREE;
  }
  return NODE ? import('./three-r187/three.webgpu.js') : import('./three-r187/three.module.js');
}

let T, R, gl, scene, camera, group, spin = [], panel, objects = 0;

function label(text, w, h, px) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d');
  x.fillStyle = 'rgba(16,24,40,0.82)'; x.fillRect(0, 0, w, h);
  x.fillStyle = '#ffffff'; x.font = px + 'px monospace';
  String(text).split('\n').forEach((l, i) => x.fillText(l, 12, px + 8 + i * (px + 6)));
  return c;
}
function dot(color) {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const x = c.getContext('2d');
  x.fillStyle = color; x.beginPath(); x.arc(32, 32, 28, 0, Math.PI * 2); x.fill();
  return c;
}

// the stand-in for hello's frame: 17 separately drawn objects, about 59k triangles, one directional and one ambient light
function build() {
  scene = new T.Scene();
  camera = new T.PerspectiveCamera(60, 16 / 9, 0.05, 50);
  camera.position.set(0, 1.45, 0);
  camera.lookAt(0, 1.3, -1.2);
  scene.add(new T.AmbientLight(0xffffff, 0.5));
  const sun = new T.DirectionalLight(0xffffff, 1.0);
  sun.position.set(1, 3, 2);
  scene.add(sun);
  group = new T.Group();
  group.position.set(0, 1.3, -1.2);
  scene.add(group);
  const std = (color, roughness, metalness) => new T.MeshStandardMaterial({ color, roughness, metalness });
  const add = (o, x, y, z) => { o.position.set(x, y, z); o.frustumCulled = false; group.add(o); return o; };
  // the meshes (hello's sets draw mostly MeshStandardMaterial, two MeshBasicMaterial)
  spin.push(add(new T.Mesh(new T.SphereGeometry(0.16, 128, 96), std(0x3d7be0, 0.5, 0.1)), 0, 0, 0));                 // 24,320
  spin.push(add(new T.Mesh(new T.TorusKnotGeometry(0.09, 0.025, 256, 32), std(0xe0a03d, 0.4, 0.3)), -0.38, 0.05, 0));  // 16,384
  spin.push(add(new T.Mesh(new T.TorusKnotGeometry(0.06, 0.018, 128, 24), std(0x9a3de0, 0.4, 0.3)), 0.38, 0.05, 0));   // 6,144
  spin.push(add(new T.Mesh(new T.SphereGeometry(0.08, 64, 48), std(0x3de07b, 0.6, 0)), -0.22, 0.24, 0.05));            // 6,016
  spin.push(add(new T.Mesh(new T.TorusGeometry(0.1, 0.02, 32, 64), std(0xe03d5a, 0.5, 0.2)), 0.22, 0.24, 0.05));        // 4,096
  add(new T.Mesh(new T.SphereGeometry(0.05, 32, 24), std(0xdddddd, 0.3, 0.6)), -0.22, -0.2, 0.05);                      // 1,488
  add(new T.Mesh(new T.CylinderGeometry(0.04, 0.04, 0.12, 64), std(0x777777, 0.7, 0)), 0.22, -0.2, 0.05);               // 256
  add(new T.Mesh(new T.IcosahedronGeometry(0.05, 2), std(0x55aacc, 0.5, 0)), 0, -0.24, 0.1);                             // 320
  add(new T.Mesh(new T.BoxGeometry(0.1, 0.1, 0.1), new T.MeshBasicMaterial({ color: 0x2a2a2a })), 0.42, -0.22, 0);       // 12
  add(new T.Mesh(new T.RingGeometry(0.25, 0.3, 64), new T.MeshBasicMaterial({ color: 0x88aaff, side: T.DoubleSide })), 0, -0.32, 0).rotation.x = -Math.PI / 2;   // 128
  // two panels with transparent materials (the first carries the latest window's figures, readable in a device screenshot)
  const pc = label('waiting for the first window', 512, 256, 20);
  panel = { canvas: pc, tex: new T.CanvasTexture(pc) };
  add(new T.Mesh(new T.PlaneGeometry(0.56, 0.28), new T.MeshBasicMaterial({ map: panel.tex, transparent: true })), -0.32, 0.5, 0.12);
  const lc = label(SHORT + '\nthree.js r' + T.REVISION, 512, 128, 28);
  add(new T.Mesh(new T.PlaneGeometry(0.4, 0.1), new T.MeshBasicMaterial({ map: new T.CanvasTexture(lc), transparent: true })), 0.34, 0.47, 0.12);
  // three sprites
  ['#ffcc33', '#33ccff', '#ff66aa'].forEach((c, i) => { const s = add(new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(dot(c)), transparent: true })), -0.15 + i * 0.15, 0.36, 0.1); s.scale.set(0.05, 0.05, 0.05); });
  // one Points, one LineSegments
  const pts = new Float32Array(3000 * 3);
  for (let i = 0; i < 3000; i++) { const a = i * 2.39996, r = 0.5 + 0.1 * Math.sin(i * 0.37); pts.set([Math.cos(a) * r, -0.1 + (i / 3000) * 0.6 - 0.2, Math.sin(a) * r * 0.3 - 0.1], i * 3); }
  const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.BufferAttribute(pts, 3));
  add(new T.Points(pg, new T.PointsMaterial({ color: 0xffffff, size: 0.006 })), 0, 0, 0);
  const ls = new Float32Array(300 * 6);
  for (let i = 0; i < 300; i++) { const a = (i / 300) * Math.PI * 2, b = a + 0.9; ls.set([Math.cos(a) * 0.33, Math.sin(a) * 0.33, -0.05, Math.cos(b) * 0.33, Math.sin(b) * 0.33, -0.05], i * 6); }
  const lg = new T.BufferGeometry(); lg.setAttribute('position', new T.BufferAttribute(ls, 3));
  add(new T.LineSegments(lg, new T.LineBasicMaterial({ color: 0x99ffcc })), 0, 0, 0);
  // n extra small cubes: separate draws with shared geometry and material, each its own transform, behind the rest
  if (N) {
    const geo = new T.BoxGeometry(0.025, 0.025, 0.025), mat = std(0xc0c0c0, 0.6, 0.1), cols = Math.ceil(Math.sqrt(N * 1.6)), rows = Math.ceil(N / cols);
    for (let i = 0; i < N; i++) {
      const c = add(new T.Mesh(geo, mat), -0.6 + 1.2 * ((i % cols) + 0.5) / cols, -0.35 + 0.8 * (Math.floor(i / cols) + 0.5) / rows, -0.3);
      c.rotation.set(i * 0.37, i * 0.61, 0);
    }
  }
  scene.traverse(o => { if (o.isMesh || o.isPoints || o.isLine || o.isSprite) objects++; });
}

// the context three.js draws with
function glOf() {
  const c = R.getContext ? R.getContext() : null;
  if (c && typeof c.drawElements === 'function') return c;
  return R.backend && R.backend.gl ? R.backend.gl : null;
}

// ------------------------------------------------------------------ measuring --
// Each XR frame: the ms between frames (XR frame times), the ms of the whole XR frame callback (three.js's own XR work and
// this page's loop, which renders), the ms inside renderer.render, the renderer's draw calls and triangles.
const M = { win: null, wins: [], nw: 0, colls: new Set(), prevT: 0, F: { render: 0, calls: 0, tris: 0 }, gl: null, glOn: null, preview: null, ts: { busy: false, asked: 0, got: 0, err: '', skip: 0 } };
const acc = t => ({ t0: t, last: t, n: 0, dts: [], cb: [], rd: [], calls: [], tris: [], gpu: [], glFrames: 0 });
// (ts=1: one GPU time a resolve, the last frame's passes summed by three.js (WebGPUTimestampQueryPool), into the windows open
// when it comes back; a resolve is asked only when none is pending, so no value is counted twice)
function tsAsk() {
  if (!TS || M.ts.busy || !R.xr.isPresenting) return;
  // (a device without timestamp-query: three.js turns trackTimestamp off and its resolve only warns; said here instead)
  if (R.backend && !R.backend.trackTimestamp) { M.ts.err = 'no timestamp-query on this device: three.js turned trackTimestamp off'; return; }
  M.ts.busy = true; M.ts.asked++;
  R.resolveTimestampsAsync('render').then(v => {
    // (the session's first resolve may hand back a page-preview frame's time, kept from before the session: dropped)
    if (M.ts.skip > 0) { M.ts.skip--; return; }
    if (typeof v === 'number' && isFinite(v) && v > 0) { M.ts.got++; if (M.win) M.win.gpu.push(v); for (const a of M.colls) a.gpu.push(v); }
  }, e => { M.ts.err = String((e && e.message) || e).slice(0, 160); }).finally(() => { M.ts.busy = false; });
}
function push(a, t, dt, cb) {
  a.n++; a.last = t;
  if (M.glOn) a.glFrames++;
  if (dt > 0) a.dts.push(dt);
  a.cb.push(cb); a.rd.push(M.F.render); a.calls.push(M.F.calls); a.tris.push(M.F.tris);
}
function stats(a) {
  const d = a.dts.slice().sort((x, y) => x - y), cb = a.cb.slice().sort((x, y) => x - y), hz = (S.session && S.session.frameRate) || 120;
  return {
    n: a.n, dur: r2((a.last - a.t0) / 1000), mean: r2(avg(d)), p50: r2(pct(d, 0.5)), p95: r2(pct(d, 0.95)), p99: r2(pct(d, 0.99)), max: r2(d[d.length - 1]),
    miss: d.filter(x => x > 1.5 * 1000 / hz).length, js: r2(avg(a.cb)), jsP95: r2(pct(cb, 0.95)), render: r2(avg(a.rd)),
    calls: r2(avg(a.calls)), tri: Math.round(avg(a.tris) || 0),
    ...(TS ? { gpu: gpuStats(a.gpu) } : {}),
  };
}
// (ts=1: the GPU's own ms of three.js's passes a frame, from timestamp queries; samples: how many frames were resolved)
function gpuStats(g) {
  const d = g.slice().sort((x, y) => x - y);
  return d.length ? { samples: d.length, mean: r2(avg(d)), p50: r2(pct(d, 0.5)), p95: r2(pct(d, 0.95)), max: r2(d[d.length - 1]) } : { samples: 0 };
}
// GL calls a frame: every method of the context wrapped for one window only (it slows that window: its times are flagged)
function glWrap() {
  if (!gl) return null;
  const cnt = {}, names = [], proto = Object.getPrototypeOf(gl);
  for (const k of Object.getOwnPropertyNames(proto)) {
    const d = Object.getOwnPropertyDescriptor(proto, k);
    if (!d || typeof d.value !== 'function' || k === 'constructor') continue;
    const f = d.value;
    try { gl[k] = function () { cnt[k] = (cnt[k] || 0) + 1; return f.apply(this, arguments); }; names.push(k); } catch (e) { /* left alone */ }
  }
  return { cnt, undo() { for (const k of names) delete gl[k]; } };
}
// (r=webgpu has no GL context: its GL count is not applicable, never 0)
const GL_NA = 'not applicable (WebGPU: no GL calls)';
const glOut = () => (WGPU ? GL_NA : !GLC ? 'not counted (gl=0)' : M.gl);
function glSum(w, frames) {
  const c = w.cnt, per = v => r2(v / Math.max(1, frames)), sum = re => Object.keys(c).filter(k => re.test(k)).reduce((s, k) => s + c[k], 0);
  const total = Object.values(c).reduce((s, v) => s + v, 0);
  return { frames, total: per(total), draw: per(sum(/^(draw|multiDraw)/)), uniform: per(sum(/^uniform/)), viewport: per(c.viewport || 0), bindFramebuffer: per(c.bindFramebuffer || 0),
    top: Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([k, v]) => k + ' ' + per(v)) };
}
// one XR frame done
function record(t, cb) {
  const dt = M.prevT ? t - M.prevT : 0;
  M.prevT = t;
  if (!M.win) {
    M.win = acc(t);
    // (the second window, or the first after it with no measure step collecting, and every twelfth after that, counts GL
    // calls; never while a measure step collects, and a measure step never begins inside one: runStep waits for its end)
    if (GLC && gl && !M.colls.size && (M.gl ? M.nw % 12 === 1 : M.nw >= 1)) { M.glOn = glWrap(); M.win.gl = !!M.glOn; }
  } else push(M.win, t, dt, cb);
  for (const a of M.colls) push(a, t, dt, cb);
  if (t - M.win.t0 >= WIN) {
    const w = Object.assign({ at: Date.now(), gl: !!M.win.gl }, stats(M.win));
    if (M.glOn) { M.glOn.undo(); M.gl = Object.assign({ at: w.at }, glSum(M.glOn, M.win.n)); M.glOn = null; }
    M.wins.push(w); M.nw++;   // (nw: windows since the session began; wins keeps the last 24)
    if (M.wins.length > 24) M.wins.shift();
    M.win = null;
    showPanel(w);
  }
}
function wrapRaf(s) {
  const raf = s.requestAnimationFrame.bind(s);
  s.requestAnimationFrame = cb => raf((t, f) => {
    const a = performance.now();
    try { cb(t, f); } finally { record(t, performance.now() - a); }
  });
}

// what is known of multiview, from the context and the renderer (never from the option alone)
const MV_NA = 'not applicable (WebGPU: no GL context, and r187 has no multiview there)';
function mvInfo() {
  if (WGPU) return MV_NA;
  const sup = gl && gl.getSupportedExtensions ? gl.getSupportedExtensions().filter(e => /multiview/i.test(e)) : [];
  let ms = 'no extension';
  try { const x = gl && GE0 ? GE0.call(gl, 'OVR_multiview2') : null; if (x) ms = typeof x.framebufferTextureMultisampleMultiviewOVR; } catch (e) { ms = 'error'; }
  const says = R && R.xr && typeof R.xr.useMultiview === 'function' ? R.xr.useMultiview() : null;
  const fb = Object.values(G.calls).reduce((s, v) => s + v, 0);
  const last = M.wins[M.wins.length - 1];
  return {
    asked: MV, supported: sup, threeAsked: G.asked, rendererSays: says, attachCalls: G.calls, shaders: G.shaders, mvShaders: G.mvShaders,
    msMethodOnOVR: ms, drawsPerObject: last && objects ? r2(last.calls / objects) : null,
    active: says === true && fb > 0 && G.mvShaders > 0,
  };
}
function sessInfo() {
  const s = S.session;
  if (!s) return null;
  const rs = s.renderState || {}, bl = rs.baseLayer, L = rs.layers && rs.layers[0];
  // (fov: null where the layer has no fixedFoveation of its own (checked before the page set one: an assignment would make a
  // plain property that reads back as set); WebGPU's layer gets no depth from three.js, which draws into a depth array of its own)
  const layer = L ? { type: (L.constructor && L.constructor.name) || 'layer', w: L.textureWidth, h: L.textureHeight, arrayLength: L.textureArrayLength, fov: WGPU && !WB.fovSupported ? null : L.fixedFoveation, ignoreDepth: L.ignoreDepthValues,
    ...(WGPU ? { binding: WB.layers ? 'XRGPUBinding' : 'none', colorFormat: (WB.tex && WB.tex.format) || (WB.init && WB.init.colorFormat) || null, fovSupported: WB.fovSupported, depth: 'three.js\'s own, not given to the compositor' }
      : { asked: GLB.init }) }
    : bl ? { type: 'XRWebGLLayer', w: bl.framebufferWidth, h: bl.framebufferHeight, antialias: bl.antialias, fov: bl.fixedFoveation, ignoreDepth: bl.ignoreDepthValues } : null;
  return { mode: MODE, features: Array.from(s.enabledFeatures || []), blend: s.environmentBlendMode, hz: s.frameRate, rates: s.supportedFrameRates ? Array.from(s.supportedFrameRates) : null, layer, target: S.rt };
}
// r=webgpu: which backend three.js really draws with, whether the session has the webgpu feature and XRGPUBinding was used,
// the layer's colour format and texture, MSAA samples, timestamps (null for the other variants)
const backendOf = () => (!R || !R.backend ? null : R.backend.isWebGPUBackend ? 'WebGPU' : R.backend.isWebGLBackend ? 'WebGL 2' : 'unknown');
function wgpuInfo() {
  if (!WGPU) return null;
  const B = R && R.backend, dev = B && B.isWebGPUBackend ? B.device : null, ai = dev && dev.adapterInfo;
  const feat = S.session ? Array.from(S.session.enabledFeatures || []).includes('webgpu') : null;
  return {
    refused: S.refused || '', notes: NOTES, navigatorGpu: !!navigator.gpu, xrGpuBinding: WB.have, backend: backendOf(),
    adapter: ai ? { vendor: ai.vendor, architecture: ai.architecture, device: ai.device, description: ai.description } : null,
    compatibilityMode: B && B.isWebGPUBackend ? !!B.compatibilityMode : null, samples: R ? R.samples : null,
    timestampQuery: dev ? dev.features.has('timestamp-query') : null, trackTimestamp: B ? !!B.trackTimestamp : null,
    sessionFeature: feat, bindingUsed: WB.layers > 0, preferredFormat: WB.preferred, layerAsked: WB.init, texture: WB.tex, viewport: WB.viewport, viewDescriptor: WB.desc, subImages: WB.sub,
    // (three.js counts a draw whether or not its pipeline or pass was valid: an uncaptured WebGPU error or a lost device makes
    // the row not active, whatever its draws say)
    errors: WE.errors, firstError: WE.first, lost: WE.lost, drawn: !WE.errors && !WE.lost,
    active: backendOf() === 'WebGPU' && feat === true && WB.layers > 0 && WB.sub > 0 && !WE.errors && !WE.lost,
    ts: TS ? { asked: M.ts.asked, got: M.ts.got, err: M.ts.err, what: 'the GPU\'s own ms of three.js\'s render passes a frame (timestamp queries), not VrApi\'s GPU busy' } : null,
  };
}
let TSTEP = null;
function info() {
  return { variant: SHORT, label: LABEL, three: T ? T.REVISION : null, objects, n: N, aa: AA, out: NEW ? OUT : 'linear (r128)', contextAA: WGPU ? 'not applicable (WebGPU: no GL context; MSAA is webgpu.samples)' : gl && gl.getContextAttributes ? !!(gl.getContextAttributes() || {}).antialias : null, fovAsked: FOV, hzAsked: HZ, timerStepMs: TSTEP,
    notes: NOTES, ...(WGPU ? { webgpu: wgpuInfo() } : {}),
    windows: M.wins.slice(-6), gl: glOut(), mv: mvInfo(), session: sessInfo(), preview: M.preview, ua: navigator.userAgent.slice(0, 160) };
}
function showPanel(w) {
  const mv = mvInfo(), se = sessInfo() || {}, L = se.layer || {}, g = M.gl, wi = wgpuInfo();
  const lines = [
    SHORT + '  r' + T.REVISION,
    'frames ' + w.n + '  mean ' + w.mean + '  p95 ' + w.p95 + ' ms' + (w.gl ? ' (GL counted)' : ''),
    'missed ' + w.miss + '  js ' + w.js + ' (p95 ' + w.jsP95 + ')  render ' + w.render,
    'draws ' + w.calls + '  tris ' + w.tri + '  objects ' + objects,
    wi ? 'WebGPU ' + (wi.active ? 'ACTIVE' : 'NOT ACTIVE') + (wi.lost ? ' LOST' : '') + (wi.errors ? ' errors ' + wi.errors : '') + ' (backend ' + wi.backend + ', binding ' + (wi.bindingUsed ? 'used' : 'unused') + ', ' + ((wi.texture && wi.texture.format) || wi.preferredFormat || '?') + ')'
      : 'multiview ' + (mv.active ? 'ACTIVE' : 'off') + ' (renderer ' + mv.rendererSays + ', attach ' + Object.values(G.calls).reduce((s, v) => s + v, 0) + ', shaders ' + G.mvShaders + ')',
    (L.type || '?') + ' ' + L.w + 'x' + L.h + (L.arrayLength ? ' x' + L.arrayLength : '') + '  aa ' + (S.rt ? S.rt.samples : L.antialias) + '  ' + se.hz + ' Hz',
    wi ? (TS ? 'GPU ' + (w.gpu && w.gpu.samples ? w.gpu.mean + ' ms (p95 ' + w.gpu.p95 + ', ' + w.gpu.samples + ' frames)' : 'no timestamps yet' + (M.ts.err ? ': ' + M.ts.err.slice(0, 30) : '')) : 'GL/frame: n/a (WebGPU); GPU time: ts=1')
      : g ? 'GL/frame ' + g.total + '  draw ' + g.draw + '  uniform ' + g.uniform : GLC ? 'GL/frame: counted in window 2' : 'GL/frame: not counted (gl=0)',
  ];
  const c = label(lines.join('\n'), 512, 256, 20);
  panel.canvas.getContext('2d').drawImage(c, 0, 0);
  panel.tex.needsUpdate = true;
  $('out').textContent = JSON.stringify(info(), null, 1);
}

// ------------------------------------------------------------------ the loop --
function loop(t, frame) {
  const a = performance.now();
  if (!R.xr.isPresenting) group.rotation.y = 0;
  spin.forEach((m, i) => { m.rotation.y = t * 0.0004 * (i + 1); m.rotation.x = t * 0.00025; });
  if (R.xr.isPresenting && !S.placed && frame) place(frame);
  // (the headless test's hook only, tools/bench/multiview-test.mjs: headless Chromium's WebGPU canvas cannot always make its
  // swap chain's image (SwiftShader), and the device is lost with it, so its r=webgpu runs draw no page preview; no page on
  // a headset has MV_TEST, and the XR frames never draw to the canvas)
  if (WGPU && !R.xr.isPresenting && window.MV_TEST && window.MV_TEST.noPreview) { M.preview = { calls: 0, tris: 0, renderMs: 0, objects, skipped: 'test hook' }; return; }
  R.render(scene, camera);
  M.F.render = performance.now() - a;
  const I = R.info && R.info.render;
  M.F.calls = I ? (NODE ? I.drawCalls : I.calls) : 0;
  tsAsk();
  M.F.tris = I ? I.triangles : 0;
  if (R.xr.isPresenting && !S.rt) {
    const rt = (R.xr._xrRenderTarget) || (R.getRenderTarget && R.getRenderTarget());
    if (rt) S.rt = { w: rt.width, h: rt.height, samples: rt.samples, multiview: !!rt.multiview, depth: rt.depth };
  }
  if (!R.xr.isPresenting) M.preview = { calls: M.F.calls, tris: M.F.tris, renderMs: r2(M.F.render), objects };
}
// 1.2 m in front of the head as the session's first frame finds it, facing it
function place(frame) {
  const ref = R.xr.getReferenceSpace ? R.xr.getReferenceSpace() : null, pose = ref && frame.getViewerPose(ref);
  if (!pose) return;
  const p = pose.transform.position, o = pose.transform.orientation;
  const f = new T.Vector3(0, 0, -1).applyQuaternion(new T.Quaternion(o.x, o.y, o.z, o.w));
  f.y = 0;
  if (f.lengthSq() < 1e-4) f.set(0, 0, -1);
  f.normalize();
  group.position.set(p.x + f.x * 1.2, p.y - 0.15, p.z + f.z * 1.2);
  group.rotation.set(0, Math.atan2(-f.x, -f.z), 0);
  S.placed = true;
}

// r=webgpu refused, in words: the page then holds (no Enter, no measure), so the WebGL backend is never measured under its name
function refuse(why) {
  S.refused = S.held = 'r=webgpu refused: ' + why + '. Nothing is measured (the WebGL backend is never measured under this name).';
  $('benchEnter').disabled = true;
  $('what').textContent = LABEL + '. ' + S.refused;
}
// (after setSession: what three.js really drew with; '' when all is as asked)
function wgpuCheck(s) {
  if (!Array.from(s.enabledFeatures || []).includes('webgpu')) return 'the session came without the webgpu feature';
  if (backendOf() !== 'WebGPU') return 'three.js draws with its ' + backendOf() + ' backend, not WebGPU';
  if (!WB.layers) return 'three.js made no projection layer through XRGPUBinding';
  return '';
}
async function enter(e) {
  if (S.session || S.asking || !S.ready || S.refused) return;
  S.press.n++; S.press.trusted = !!(e && e.isTrusted); S.press.err = ''; S.asking = true;
  let s = null;
  try {
    // (r=webgpu: the webgpu feature required, as r187's XRManager.js 739-746 wants it (it throws without), layers among the
    // optional ones as three.js's VRButton asks; local-floor, hand-tracking and anchors as the other variants)
    s = await navigator.xr.requestSession('immersive-' + MODE, WGPU ? { requiredFeatures: ['webgpu'], optionalFeatures: FEATS } : { optionalFeatures: FEATS });
    wrapRaf(s);
    s.addEventListener('end', () => { S.session = null; S.placed = false; S.rt = null; M.win = null; M.prevT = 0; if (M.glOn) { M.glOn.undo(); M.glOn = null; } R.setClearColor(0x202020, 1); });
    if (MODE === 'ar') R.setClearColor(0x000000, 0);
    await R.xr.setSession(s);
    if (WGPU) {
      const why = wgpuCheck(s);
      if (why) { const s2 = s; s = null; refuse(why); try { await s2.end(); } catch (e2) { /* gone already */ } return; }
      // (the first resolve may still hold a page-preview frame's passes: dropped, only where a preview was drawn)
      M.ts.skip = M.preview && !M.preview.skipped && M.preview.calls > 0 ? 1 : 0;
    }
    // (foveation on the session's projection layer, after setSession, for every r187 variant: r187's WebGPU path sets none on
    // its layer, XRManager.js 759-795, and WebGPURenderer on WebGL 2 sets it before its layer exists, so that layer kept its own
    // default (0 in the headless test, 14 December 2026); only where the layer has the attribute: XRManager.setFoveation just
    // assigns it, which on a layer without one would read back as applied)
    const L0 = s.renderState && s.renderState.layers && s.renderState.layers[0];
    if (WGPU) WB.fovSupported = !!(L0 && 'fixedFoveation' in L0);
    if (L0 && 'fixedFoveation' in L0 && R.xr.setFoveation) R.xr.setFoveation(FOV);
    // (r128 has no setFoveation: the layer's own)
    const bl = s.renderState && s.renderState.baseLayer;
    if (!R.xr.setFoveation && bl && 'fixedFoveation' in bl) bl.fixedFoveation = FOV;
    if (HZ && typeof s.updateTargetFrameRate === 'function' && s.supportedFrameRates && Array.from(s.supportedFrameRates).includes(HZ)) s.updateTargetFrameRate(HZ).catch(() => {});
    M.wins = []; M.nw = 0; M.win = null; M.prevT = 0;
    S.session = s;
  } catch (err) {
    S.press.err = String((err && err.message) || err).slice(0, 200);
    // (r=webgpu: a session the headset would not give with the webgpu feature (NotSupportedError), or one three.js could not
    // set up, is the finding itself; any other refusal of the request (NotAllowedError: no person's press, a prompt dismissed;
    // SecurityError; InvalidStateError) may be tried again by the next press, its words kept in press.err)
    if (WGPU && (s || (err && err.name === 'NotSupportedError'))) refuse((s ? 'three.js could not set up the WebGPU session: ' : 'the headset gave no session with the webgpu feature: ') + ((err && err.name) || 'Error') + ': ' + S.press.err);
    // (a session that began but could not be set up is ended, or every later press finds it "already active"; the first
    // such fault is kept, with where it was thrown, since a later press overwrites err)
    if (s) { if (!S.press.first) S.press.first = (S.press.err + ' @ ' + String((err && err.stack) || '').split('\n').slice(1, 3).join(' | ')).slice(0, 400); try { await s.end(); } catch (e2) { /* gone already */ } }
  } finally { S.asking = false; }
}

// ------------------------------------------------------------------ the relay's bench, as the headset 'mvtest01' --
const RL = { why: '' }, BOOT = Math.round(performance.timeOrigin);   // (boot: when this page was loaded, as bench.js names it, SPEC 34.3)
function token() { try { const o = JSON.parse(localStorage.getItem('relayTokens') || '{}'), t = o && o[location.origin]; return typeof t === 'string' ? t : ''; } catch (e) { return ''; } }
async function call(path, body, ms) {
  const ac = new AbortController(), to = setTimeout(() => ac.abort(), ms || 15000), t = token();
  try {
    const r = await fetch(location.origin + path, { method: body === undefined ? 'GET' : 'POST', cache: 'no-store', signal: ac.signal,
      headers: Object.assign(t ? { Authorization: 'Bearer ' + t } : {}, body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      body: body === undefined ? undefined : JSON.stringify(body) });
    let j = null;
    if (r.status !== 204) try { j = await r.json(); } catch (e) { /* not JSON */ }
    return { status: r.status, j };
  } finally { clearTimeout(to); }
}
const hello = () => call('/api/bench/hello', { hs: HS, report: { phase: state().phase, why: S.held || S.press.first || S.press.err || '', xr: S.session ? MODE : '', story: 'mvtest', mode: SHORT, release: 'mvtest' } }, 10000).catch(() => null);
const send = (id, what, body) => call('/api/bench/jobs/' + id + '/' + what, body, 20000);
async function benchLoop() {
  RL.on = true;
  let said = 0;
  for (;;) {
    if (Date.now() - said > 50000) { const h = await hello(); said = Date.now(); if (h && h.status === 401) RL.why = 'the relay wants its password: none kept for this site on this device'; }
    let a = null;
    try { a = await call('/api/bench/next?hs=' + HS + '&xr=' + (S.session ? MODE : '') + '&wait=20&boot=' + BOOT, undefined, 40000); } catch (e) { a = null; }
    if (!a) { await sleep(5000); continue; }
    if (a.status === 401) { RL.why = 'the relay wants its password: none kept for this site on this device'; await sleep(30000); continue; }
    if (a.status === 404 || a.status === 403) { RL.why = 'no bench on this site\'s relay (' + a.status + ')'; await sleep(60000); continue; }
    RL.why = '';
    if (a.status === 200 && a.j && a.j.job) {
      const go = await runJob(a.j.job);
      if (go) { await sleep(300); location.replace(go); return; }
      said = 0;
      continue;
    }
    if (a.status !== 204 && a.status !== 200) await sleep(2000);
  }
}
async function runJob(job) {
  const t0 = Date.now(), steps = [];
  let go = null, at = 0;
  // (the job's heartbeat, as bench.js's: progress every 10 s; a cancel is learnt from its answer)
  const beat = setInterval(() => { send(job.id, 'progress', { hs: HS, step: at, of: job.steps.length, note: 'running' }).then(a => { if (a && a.j && a.j.cancel) RL.stop = 'cancelled'; }, () => {}); }, 10000);
  RL.stop = '';
  try {
  if (job.to && job.to !== 'page') { await send(job.id, 'result', { hs: HS, ok: false, why: 'a job for the adb helper reached the test page: not run', t0, t1: Date.now(), steps: [], report: null }).catch(() => {}); return null; }
  for (let i = 0; i < job.steps.length; i++) {
    if (RL.stop) break;
    const s = job.steps[i], e = { i, cmd: s.cmd, ok: false, t0: Date.now() };
    at = i;
    if (s.label) e.label = s.label;
    await send(job.id, 'progress', { hs: HS, step: i, of: job.steps.length, note: s.cmd }).catch(() => {});
    try { e.out = await runStep(s, u => { go = u; }); e.ok = true; } catch (err) { e.err = String((err && err.message) || err).slice(0, 200); }
    e.t1 = Date.now();
    steps.push(e);
    if (!e.ok && !s.soft) break;
  }
  } finally { clearInterval(beat); }
  const ok = !RL.stop && steps.length === job.steps.length && steps.every(x => x.ok);
  await send(job.id, 'result', { hs: HS, ok, why: ok ? '' : RL.stop || (steps[steps.length - 1] || {}).err || 'not run', t0, t1: Date.now(), steps,
    report: { release: 'mvtest ' + SHORT, model: 'multiview test page', xr: S.session ? MODE : '', hz: S.session ? S.session.frameRate : null } }).catch(() => {});
  return ok ? go : null;
}
async function runStep(s, goTo) {
  switch (s.cmd) {
    case 'report': return Object.assign({ release: 'mvtest ' + SHORT, xr: S.session ? MODE : '', hz: S.session ? S.session.frameRate : null, story: 'mvtest', mode: SHORT }, info());
    case 'measure': {
      if (S.refused) throw new Error(S.refused);
      const sec = clamp(+s.sec || 10, 1, 120), end = Date.now() + 30000;
      while (!S.session && !S.refused && Date.now() < end) await sleep(500);   // (the adb helper may still be pressing Enter)
      if (S.refused) throw new Error(S.refused);
      if (!S.session) throw new Error('not in a session (the adb helper presses Enter when it watches)' + (S.press.err ? '; the last press: ' + S.press.err : ''));
      // (settle; r=webgpu longer: its pipelines are made on the first frames that need them, synchronously)
      await sleep(WGPU ? 3000 : 1000);
      // (never inside a GL-counting window: its wrapped calls slow only the GL rows; nothing runs between the end of this wait
      // and the collector's start, so no window can begin counting in between, and none begins while it collects)
      const g0 = Date.now();
      while (M.glOn && S.session && Date.now() - g0 < WIN + 5000) await sleep(100);
      if (M.glOn) throw new Error('a GL-counting window did not end');
      const a = acc(M.prevT);
      M.colls.add(a);
      const stop = Date.now() + sec * 1000 + 20000;
      while (a.last - a.t0 < sec * 1000 && Date.now() < stop && S.session && !RL.stop) await sleep(100);
      M.colls.delete(a);
      if (a.last - a.t0 < sec * 1000) throw new Error('the session ended or stalled while measuring');
      return Object.assign({ story: 'mvtest', key: SHORT }, stats(a), { glCountedFrames: a.glFrames, glWindow: glOut(), mv: mvInfo(), ...(WGPU ? { webgpu: wgpuInfo() } : {}), notes: NOTES, session: sessInfo(), objects, timerStepMs: TSTEP, label: LABEL });
    }
    case 'set': {
      if (s.name !== 'go') throw new Error('only set name=go value=<address options> on the test page');
      const v = String(s.value);
      if (!/^[a-z0-9=&.]{0,80}$/i.test(v)) throw new Error('value: address options such as three=new&mv=1&n=200');
      // (a page id other than the default goes with the page to its next variant, unless the value names one)
      const w = HS !== 'mvtest01' && !/(^|&)id=/.test(v) ? (v ? v + '&' : '') + 'id=' + HS : v;
      goTo(location.pathname + (w ? '?' + w : '') + '#bench=on');
      return { name: 'go', was: location.search || '(none)', now: w ? '?' + w : '(none)' };
    }
    case 'wait': await sleep(clamp(+s.sec || 0, 0, 120) * 1000); return { waited: +s.sec || 0 };
    default: throw new Error(s.cmd + ' is not run on the multiview test page (report, measure, set name=go, wait)');
  }
}

// ------------------------------------------------------------------ start --
function resize() {
  if (!R || R.xr.isPresenting) return;
  const el = $('view'), w = Math.max(160, el.clientWidth || 640), h = 300;
  R.setSize(w, h, false);
  camera.aspect = w / h; camera.updateProjectionMatrix();
}
async function start() {
  $('what').textContent = LABEL + '. Loading three.js...';
  if (LAYER === 'base' && window.XRWebGLBinding && 'createProjectionLayer' in XRWebGLBinding.prototype) {
    try { delete XRWebGLBinding.prototype.createProjectionLayer; } catch (e) { /* kept */ }
  }
  T = await loadThree();
  TSTEP = timerStep();
  const canvas = document.createElement('canvas');
  $('view').appendChild(canvas);
  // (r187's output colour space is set before WebGPURenderer's init: it decides there whether the context antialiases)
  if (WGPU) {
    // (r=webgpu: the WebGPU backend, never forceWebGL; three.js falls back to WebGL 2 by itself when WebGPU will not start,
    // Renderer.js 905-930, which is read below and refused. XR is on before init: the backend asks for an xrCompatible adapter
    // only then, WebGPUBackend.js 215-219; init is awaited before any session, as XRManager.setSession would do)
    R = new T.WebGPURenderer({ canvas, antialias: AA, alpha: true, trackTimestamp: TS });
    R.outputColorSpace = OUT === 'srgb' ? T.SRGBColorSpace : T.LinearSRGBColorSpace;
    R.xr.enabled = true;
    const oe = R.onError, ol = R.onDeviceLost;
    R.onError = function (i) { WE.errors++; if (!WE.first) WE.first = String((i && ((i.type || '') + ': ' + (i.message || ''))) || i).slice(0, 200); return oe.call(this, i); };
    R.onDeviceLost = function (i) { WE.lost = String((i && ((i.message || 'lost') + (i.reason ? ' (' + i.reason + ')' : ''))) || 'lost').slice(0, 200); return ol.call(this, i); };
    await R.init();
  } else if (GPU) { R = new T.WebGPURenderer({ canvas, antialias: AA, alpha: true, forceWebGL: true, multiview: MV }); R.outputColorSpace = OUT === 'srgb' ? T.SRGBColorSpace : T.LinearSRGBColorSpace; await R.init(); }
  else { R = new T.WebGLRenderer({ canvas, antialias: AA, alpha: true }); if (NEW) R.outputColorSpace = OUT === 'srgb' ? T.SRGBColorSpace : T.LinearSRGBColorSpace; }
  gl = WGPU ? null : glOf();
  R.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  R.setClearColor(0x202020, 1);
  R.xr.enabled = true;
  R.xr.setReferenceSpaceType('local-floor');
  if (R.xr.setFoveation) R.xr.setFoveation(FOV);
  build();
  // (r=webgpu: what would make it measure something else, said in words before anything is drawn or pressed)
  const no = !WGPU ? '' : !navigator.gpu ? 'this browser offers no WebGPU on this page (navigator.gpu is missing), so three.js fell back to its ' + backendOf() + ' backend'
    : backendOf() !== 'WebGPU' ? 'three.js fell back to its ' + backendOf() + ' backend (WebGPU did not start)'
    : !WB.have ? 'this browser has no XRGPUBinding, so WebXR cannot draw with WebGPU here' : '';
  resize();
  window.addEventListener('resize', resize);
  if (!no) R.setAnimationLoop(loop);
  const ok = navigator.xr && (await navigator.xr.isSessionSupported('immersive-' + MODE).catch(() => false));
  if (!ok) S.held = 'no immersive-' + MODE + ' here';
  S.ready = true;
  $('benchEnter').disabled = !ok;
  $('benchEnter').textContent = 'Enter ' + MODE.toUpperCase();
  $('what').textContent = LABEL + '. ' + objects + ' objects.' + (ok ? '' : ' (' + S.held + ')') + (NOTES.length ? ' ' + NOTES.join('; ') + '.' : '');
  if (no) refuse(no);
  $('benchEnter').addEventListener('click', enter);
  setInterval(() => { if (!S.session) $('out').textContent = JSON.stringify(Object.assign({ relay: RL.why || 'ok' }, info()), null, 1); }, 2000);
  if (/(^|[#&])bench=on(&|$)/.test(location.hash) && location.protocol !== 'file:') benchLoop();
}
window.MV = { info, state, stats: () => M, step: s => runStep(s, () => {}) };   // (step: the headless test's way to run a bench step)
start().catch(err => {
  S.err = S.held = String((err && err.message) || err).slice(0, 200);
  if (WGPU) S.refused = S.held = 'r=webgpu refused: three.js could not start (' + S.err + '). Nothing is measured.';
  $('what').textContent = 'Could not start: ' + S.err; console.error(err);
  // (the bench channel runs even so, so a report or measure says why instead of finding no page)
  if (/(^|[#&])bench=on(&|$)/.test(location.hash) && location.protocol !== 'file:' && !RL.on) benchLoop();
});
