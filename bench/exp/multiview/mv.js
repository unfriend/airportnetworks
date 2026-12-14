// The multiview experiment (not part of the app; nothing in index.html, sw.js's SHELL, packages/ or stories/ loads it).
// One small scene, a stand-in for the near-empty story hello's frame, drawn by three.js r128 (the app's own three.min.js)
// or by r187 (vendored in three-r187/, from npm three@0.187.0), with or without WebXR multiview, and measured by itself in
// 5 s windows while in a session. bench/exp/multiview/README.md says how it is run on the Quest through the bench.
//
// Address options: three=128|new, r=gl|gpu (new only: WebGLRenderer, or WebGPURenderer on its WebGL 2 backend; mv=1
// implies gpu, the only three.js renderer with multiview since r176), mv=0|1, n=<extra cubes, 0 to 5000>, aa=0|1,
// mode=ar|vr, layer=auto|base (base: no WebXR projection layer, the XRWebGLLayer r128 uses), fov=<fixed foveation 0 to
// 1, default 0.5 as the stories set>, hz=<frame rate asked for, default 120; 0 leaves it>, win=<window ms, default 5000>,
// out=linear|srgb (r187's output colour space; default linear, as r128 draws: with srgb, WebGPURenderer draws the scene
// into a half-float target of its own and copies it to the headset's in an extra full-screen pass, with no antialias on
// the context; WebGLRenderer converts in its shaders).
//
// The adb helper (tools/bench/adb/adb.mjs) finds this page by bench=on in its address, reads HOST.bench.state() and
// presses #benchEnter when the phase is 'enter'. Results go back through the relay's bench as the headset 'mvtest01':
// the page asks for jobs at /api/bench/next with the relay's password kept on this device (localStorage relayTokens, as
// bench.js does) and answers report, measure and set name=go (another variant) itself.

const Q = new URLSearchParams(location.search);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const NEW = Q.get('three') === 'new';
const MV = NEW && Q.get('mv') === '1';
const GPU = NEW && (MV || Q.get('r') === 'gpu');
const N = clamp(Math.floor(+Q.get('n') || 0), 0, 5000);
const AA = Q.get('aa') !== '0';
const MODE = Q.get('mode') === 'vr' ? 'vr' : 'ar';
const LAYER = Q.get('layer') === 'base' ? 'base' : 'auto';
const FOV = Q.has('fov') && isFinite(+Q.get('fov')) ? clamp(+Q.get('fov'), 0, 1) : 0.5;
const OUT = Q.get('out') === 'srgb' ? 'srgb' : 'linear';
const HZ = Q.has('hz') ? Math.max(0, +Q.get('hz') || 0) : 120;
const WIN = Q.has('win') ? clamp(+Q.get('win') || 5000, 500, 30000) : 5000, HS = 'mvtest01', FEATS = ['local-floor', 'hand-tracking', 'anchors'].concat(NEW && LAYER !== 'base' ? ['layers'] : []);   // (the Quest refuses a baseLayer in a session that asked for layers: r128 and layer=base ask without)
const SHORT = (NEW ? (GPU ? 'r187gpu' : 'r187gl') : 'r128') + ' mv' + (MV ? 1 : 0) + ' n' + N + ' aa' + (AA ? 1 : 0) + (LAYER === 'base' ? ' base' : '') + (NEW && OUT === 'srgb' ? ' srgb' : '');
const LABEL = (NEW ? 'three.js r187 ' + (GPU ? 'WebGPURenderer on WebGL 2' : 'WebGLRenderer') : 'three.js r128 WebGLRenderer') +
  (MV ? ', multiview asked for' : ', no multiview') + ', ' + N + ' extra cubes, antialias ' + (AA ? 'on' : 'off') + (LAYER === 'base' ? ', XRWebGLLayer forced' : '') + (NEW && OUT === 'srgb' ? ', sRGB output' : '');

const $ = id => document.getElementById(id);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const r2 = v => (v == null || !isFinite(v) ? null : Math.round(v * 100) / 100);
const avg = a => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : null);
const pct = (sorted, p) => (sorted.length ? sorted[Math.min(sorted.length - 1, Math.floor(p * sorted.length))] : null);

// ------------------------------------------------------------------ the page's state and the helper's view of it --
const S = { ready: false, held: '', session: null, asking: false, placed: false, press: { n: 0, trusted: false, err: '' }, rt: null, err: '' };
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
  return GPU ? import('./three-r187/three.webgpu.js') : import('./three-r187/three.module.js');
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
const M = { win: null, wins: [], colls: new Set(), prevT: 0, F: { render: 0, calls: 0, tris: 0 }, gl: null, glOn: null, preview: null };
const acc = t => ({ t0: t, last: t, n: 0, dts: [], cb: [], rd: [], calls: [], tris: [] });
function push(a, t, dt, cb) {
  a.n++; a.last = t;
  if (dt > 0) a.dts.push(dt);
  a.cb.push(cb); a.rd.push(M.F.render); a.calls.push(M.F.calls); a.tris.push(M.F.tris);
}
function stats(a) {
  const d = a.dts.slice().sort((x, y) => x - y), cb = a.cb.slice().sort((x, y) => x - y), hz = (S.session && S.session.frameRate) || 120;
  return {
    n: a.n, dur: r2((a.last - a.t0) / 1000), mean: r2(avg(d)), p50: r2(pct(d, 0.5)), p95: r2(pct(d, 0.95)), p99: r2(pct(d, 0.99)), max: r2(d[d.length - 1]),
    miss: d.filter(x => x > 1.5 * 1000 / hz).length, js: r2(avg(a.cb)), jsP95: r2(pct(cb, 0.95)), render: r2(avg(a.rd)),
    calls: r2(avg(a.calls)), tri: Math.round(avg(a.tris) || 0),
  };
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
    // (the second window, and every twelfth after it, counts GL calls; never while a measure step collects)
    if ((M.wins.length === 1 || (M.wins.length > 1 && M.wins.length % 12 === 1)) && !M.colls.size) { M.glOn = glWrap(); M.win.gl = !!M.glOn; }
  } else push(M.win, t, dt, cb);
  for (const a of M.colls) push(a, t, dt, cb);
  if (t - M.win.t0 >= WIN) {
    const w = Object.assign({ at: Date.now(), gl: !!M.win.gl }, stats(M.win));
    if (M.glOn) { M.glOn.undo(); M.gl = Object.assign({ at: w.at }, glSum(M.glOn, M.win.n)); M.glOn = null; }
    M.wins.push(w);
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
function mvInfo() {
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
  const layer = L ? { type: (L.constructor && L.constructor.name) || 'layer', w: L.textureWidth, h: L.textureHeight, arrayLength: L.textureArrayLength, fov: L.fixedFoveation, ignoreDepth: L.ignoreDepthValues }
    : bl ? { type: 'XRWebGLLayer', w: bl.framebufferWidth, h: bl.framebufferHeight, antialias: bl.antialias, fov: bl.fixedFoveation, ignoreDepth: bl.ignoreDepthValues } : null;
  return { mode: MODE, features: Array.from(s.enabledFeatures || []), blend: s.environmentBlendMode, hz: s.frameRate, rates: s.supportedFrameRates ? Array.from(s.supportedFrameRates) : null, layer, target: S.rt };
}
let TSTEP = null;
function info() {
  return { variant: SHORT, label: LABEL, three: T ? T.REVISION : null, objects, n: N, aa: AA, out: NEW ? OUT : 'linear (r128)', contextAA: gl && gl.getContextAttributes ? !!(gl.getContextAttributes() || {}).antialias : null, fovAsked: FOV, hzAsked: HZ, timerStepMs: TSTEP,
    windows: M.wins.slice(-6), gl: M.gl, mv: mvInfo(), session: sessInfo(), preview: M.preview, ua: navigator.userAgent.slice(0, 160) };
}
function showPanel(w) {
  const mv = mvInfo(), se = sessInfo() || {}, L = se.layer || {}, g = M.gl;
  const lines = [
    SHORT + '  r' + T.REVISION,
    'frames ' + w.n + '  mean ' + w.mean + '  p95 ' + w.p95 + ' ms' + (w.gl ? ' (GL counted)' : ''),
    'missed ' + w.miss + '  js ' + w.js + ' (p95 ' + w.jsP95 + ')  render ' + w.render,
    'draws ' + w.calls + '  tris ' + w.tri + '  objects ' + objects,
    'multiview ' + (mv.active ? 'ACTIVE' : 'off') + ' (renderer ' + mv.rendererSays + ', attach ' + Object.values(G.calls).reduce((s, v) => s + v, 0) + ', shaders ' + G.mvShaders + ')',
    (L.type || '?') + ' ' + L.w + 'x' + L.h + (L.arrayLength ? ' x' + L.arrayLength : '') + '  aa ' + (S.rt ? S.rt.samples : L.antialias) + '  ' + se.hz + ' Hz',
    g ? 'GL/frame ' + g.total + '  draw ' + g.draw + '  uniform ' + g.uniform : 'GL/frame: counted in window 2',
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
  R.render(scene, camera);
  M.F.render = performance.now() - a;
  const I = R.info && R.info.render;
  M.F.calls = I ? (GPU ? I.drawCalls : I.calls) : 0;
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

async function enter(e) {
  if (S.session || S.asking || !S.ready) return;
  S.press.n++; S.press.trusted = !!(e && e.isTrusted); S.press.err = ''; S.asking = true;
  let s = null;
  try {
    s = await navigator.xr.requestSession('immersive-' + MODE, { optionalFeatures: FEATS });
    wrapRaf(s);
    s.addEventListener('end', () => { S.session = null; S.placed = false; S.rt = null; M.win = null; M.prevT = 0; if (M.glOn) { M.glOn.undo(); M.glOn = null; } R.setClearColor(0x202020, 1); });
    if (MODE === 'ar') R.setClearColor(0x000000, 0);
    await R.xr.setSession(s);
    // (r128 has no setFoveation: the layer's own)
    const bl = s.renderState && s.renderState.baseLayer;
    if (!R.xr.setFoveation && bl && 'fixedFoveation' in bl) bl.fixedFoveation = FOV;
    if (HZ && typeof s.updateTargetFrameRate === 'function' && s.supportedFrameRates && Array.from(s.supportedFrameRates).includes(HZ)) s.updateTargetFrameRate(HZ).catch(() => {});
    M.wins = []; M.win = null; M.prevT = 0;
    S.session = s;
  } catch (err) {
    S.press.err = String((err && err.message) || err).slice(0, 200);
    // (a session that began but could not be set up is ended, or every later press finds it "already active"; the first
    // such fault is kept, with where it was thrown, since a later press overwrites err)
    if (s) { if (!S.press.first) S.press.first = (S.press.err + ' @ ' + String((err && err.stack) || '').split('\n').slice(1, 3).join(' | ')).slice(0, 400); try { await s.end(); } catch (e2) { /* gone already */ } }
  } finally { S.asking = false; }
}

// ------------------------------------------------------------------ the relay's bench, as the headset 'mvtest01' --
const RL = { why: '' };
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
  let said = 0;
  for (;;) {
    if (Date.now() - said > 50000) { const h = await hello(); said = Date.now(); if (h && h.status === 401) RL.why = 'the relay wants its password: none kept for this site on this device'; }
    let a = null;
    try { a = await call('/api/bench/next?hs=' + HS + '&xr=' + (S.session ? MODE : '') + '&wait=20', undefined, 40000); } catch (e) { a = null; }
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
  let go = null;
  if (job.to && job.to !== 'page') { await send(job.id, 'result', { hs: HS, ok: false, why: 'a job for the adb helper reached the test page: not run', t0, t1: Date.now(), steps: [], report: null }).catch(() => {}); return null; }
  for (let i = 0; i < job.steps.length; i++) {
    const s = job.steps[i], e = { i, cmd: s.cmd, ok: false, t0: Date.now() };
    if (s.label) e.label = s.label;
    await send(job.id, 'progress', { hs: HS, step: i, of: job.steps.length, note: s.cmd }).catch(() => {});
    try { e.out = await runStep(s, u => { go = u; }); e.ok = true; } catch (err) { e.err = String((err && err.message) || err).slice(0, 200); }
    e.t1 = Date.now();
    steps.push(e);
    if (!e.ok && !s.soft) break;
  }
  const ok = steps.length === job.steps.length && steps.every(x => x.ok);
  await send(job.id, 'result', { hs: HS, ok, why: ok ? '' : (steps[steps.length - 1] || {}).err || 'not run', t0, t1: Date.now(), steps,
    report: { release: 'mvtest ' + SHORT, model: 'multiview test page', xr: S.session ? MODE : '', hz: S.session ? S.session.frameRate : null } }).catch(() => {});
  return ok ? go : null;
}
async function runStep(s, goTo) {
  switch (s.cmd) {
    case 'report': return Object.assign({ release: 'mvtest ' + SHORT, xr: S.session ? MODE : '', hz: S.session ? S.session.frameRate : null, story: 'mvtest', mode: SHORT }, info());
    case 'measure': {
      const sec = clamp(+s.sec || 10, 1, 120), end = Date.now() + 30000;
      while (!S.session && Date.now() < end) await sleep(500);   // (the adb helper may still be pressing Enter)
      if (!S.session) throw new Error('not in a session (the adb helper presses Enter when it watches)');
      await sleep(1000);   // (settle)
      const a = acc(M.prevT);
      M.colls.add(a);
      const stop = Date.now() + sec * 1000 + 20000;
      while (a.last - a.t0 < sec * 1000 && Date.now() < stop && S.session) await sleep(100);
      M.colls.delete(a);
      if (a.last - a.t0 < sec * 1000) throw new Error('the session ended or stalled while measuring');
      return Object.assign({ story: 'mvtest', key: SHORT }, stats(a), { glWindow: M.gl, mv: mvInfo(), session: sessInfo(), objects, timerStepMs: TSTEP, label: LABEL });
    }
    case 'set': {
      if (s.name !== 'go') throw new Error('only set name=go value=<address options> on the test page');
      const v = String(s.value);
      if (!/^[a-z0-9=&.]{0,80}$/i.test(v)) throw new Error('value: address options such as three=new&mv=1&n=200');
      goTo(location.pathname + (v ? '?' + v : '') + '#bench=on');
      return { name: 'go', was: location.search || '(none)', now: v ? '?' + v : '(none)' };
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
  if (GPU) { R = new T.WebGPURenderer({ canvas, antialias: AA, alpha: true, forceWebGL: true, multiview: MV }); R.outputColorSpace = OUT === 'srgb' ? T.SRGBColorSpace : T.LinearSRGBColorSpace; await R.init(); }
  else { R = new T.WebGLRenderer({ canvas, antialias: AA, alpha: true }); if (NEW) R.outputColorSpace = OUT === 'srgb' ? T.SRGBColorSpace : T.LinearSRGBColorSpace; }
  gl = glOf();
  R.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  R.setClearColor(0x202020, 1);
  R.xr.enabled = true;
  R.xr.setReferenceSpaceType('local-floor');
  if (R.xr.setFoveation) R.xr.setFoveation(FOV);
  build();
  resize();
  window.addEventListener('resize', resize);
  R.setAnimationLoop(loop);
  const ok = navigator.xr && (await navigator.xr.isSessionSupported('immersive-' + MODE).catch(() => false));
  if (!ok) S.held = 'no immersive-' + MODE + ' here';
  S.ready = true;
  $('benchEnter').disabled = !ok;
  $('benchEnter').textContent = 'Enter ' + MODE.toUpperCase();
  $('what').textContent = LABEL + '. ' + objects + ' objects.' + (ok ? '' : ' (' + S.held + ')');
  $('benchEnter').addEventListener('click', enter);
  setInterval(() => { if (!S.session) $('out').textContent = JSON.stringify(Object.assign({ relay: RL.why || 'ok' }, info()), null, 1); }, 2000);
  if (/(^|[#&])bench=on(&|$)/.test(location.hash) && location.protocol !== 'file:') benchLoop();
}
window.MV = { info, state, stats: () => M };
start().catch(err => { S.err = S.held = String((err && err.message) || err).slice(0, 200); $('what').textContent = 'Could not start: ' + S.err; console.error(err); });
