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
// the context; WebGLRenderer converts in its shaders),
// probe=nolayers|baselayers|quadbase|quad|quadfront|noquad|scale|tworenders|depth|depthnull|nodepth|quaddepth (slice 0 of the
// three.js move, 14 December 2026, README "The probes": r187's WebGLRenderer only, what only a headset answers before slice 1:
// a projection layer in a session without 'layers'; a raw base layer in one with (baselayers), and the base layer put into
// renderState.layers behind Sharp text's quads, as the app does today (quadbase); Sharp text's quad layers beside r187's
// projection layer (noquad: the same meshes without them); a view scale below 1; the loading card's second render in a frame;
// r187's own depth sensing, the app's baseline (depth asked, r187's read answered null, our own binding reading it: depthnull)
// and the twin without depth; quaddepth: quads and depthnull together, as slice 3 would run), vs=<the view scale, probe=scale,
// default 0.7>, fs=<the framebuffer scale factor, probe=scale, default 1>, qhz=<the main quad's canvas changed this many
// times a second, quad rows only, default 0>. Every row also reports the context's extensions (ext, with those three.js asked
// for), its program count, the GL errors drained outside the frames (glErr), the foveation asked and read back (fov) and,
// in a session, one frame's head, eyes and three.js camera (head).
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
// (probe=: r187's WebGLRenderer only (three=new, r=gl); anything else is said in notes and runs as the plain variant)
const PROBES = ['nolayers', 'baselayers', 'quadbase', 'quad', 'quadfront', 'noquad', 'scale', 'tworenders', 'depth', 'depthnull', 'nodepth', 'quaddepth'], PQ = Q.get('probe') || '';
const PROBE = NEW && !WGPU && !GPU && PROBES.includes(PQ) ? PQ : '';
// (noquad: the quad rows' meshes and canvases without the quad layers, their twin for the quads' cost; quadbase: the quads
// behind the XRWebGLLayer r187 makes with the projection layer hidden, put into renderState.layers as the app does today;
// quaddepth: the quads behind r187's projection layer with depthnull's depth, the app as slice 3 would run it)
const QBASE = PROBE === 'quadbase', QLAYERS = PROBE === 'quad' || PROBE === 'quadfront' || PROBE === 'quaddepth' || QBASE, QUAD = QLAYERS || PROBE === 'noquad', QFRONT = PROBE === 'quadfront', SCALE = PROBE === 'scale';
// (depth: r187's own depth sensing; depthnull (and quaddepth): depth asked, r187's read answered null, our own binding reading
// it as occlusion.js does: today's baseline; the posts in every depth row and in nodepth, their twin without depth)
const DEPTH = PROBE === 'depth', DNULL = PROBE === 'depthnull' || PROBE === 'quaddepth', DASK = DEPTH || DNULL, POSTS = DASK || PROBE === 'nodepth';
const HIDEPROJ = PROBE === 'baselayers' || QBASE, TWO = PROBE === 'tworenders';
const VS = SCALE && Q.has('vs') && isFinite(+Q.get('vs')) && +Q.get('vs') > 0 ? clamp(+Q.get('vs'), 0.1, 1) : 0.7;
const FS = SCALE && Q.has('fs') && isFinite(+Q.get('fs')) && +Q.get('fs') > 0 ? clamp(+Q.get('fs'), 0.1, 2) : 1;
// (qhz: the main quad's canvas (a strip of it) changed this many times a second, on the XR frame's clock, so Sharp text's writes
// come as often as a story's changing panel makes ours (at most 10 a second, our 100 ms gap; the menu's 20); noquad changes
// the same canvases without the layers, so the twins differ by the writes alone)
const QHZ = QUAD && Q.has('qhz') && isFinite(+Q.get('qhz')) ? clamp(Math.round(+Q.get('qhz')), 0, 30) : 0;
// (whether the browser offered createProjectionLayer before the page hid it, read before start() deletes it)
const PL_OFFERED = typeof XRWebGLBinding === 'function' && 'createProjectionLayer' in XRWebGLBinding.prototype;
const NOTES = [].concat(WGPU && Q.get('mv') === '1' ? ['mv=1 ignored: three.js r187 says "WebGPU XR does not support multiview yet" (XRManager.js 787-793)'] : [],
  WGPU && Q.get('layer') === 'base' ? ['layer=base ignored: a WebGPU session draws only into XRGPUBinding\'s projection layer'] : [],
  !WGPU && Q.get('ts') === '1' ? ['ts=1 ignored: timestamps only with r=webgpu'] : [],
  // (a misspelt or misplaced option falls back to a default: said, so a row's name never hides it)
  Q.has('three') && !/^(128|new)$/.test(Q.get('three')) ? ['three=' + Q.get('three').slice(0, 16) + ' unknown: r128 used'] : [],
  NEW && Q.has('r') && !/^(gl|gpu|webgpu)$/.test(Q.get('r')) ? ['r=' + Q.get('r').slice(0, 16) + ' unknown: ' + (MV ? 'r=gpu (mv=1)' : 'r=gl') + ' used'] : [],
  !NEW && (Q.has('r') || Q.get('mv') === '1' || Q.get('ts') === '1' || Q.has('out')) ? ['r, mv, ts and out need three=new: ignored, r128 WebGLRenderer used'] : [],
  // (the probes: r187's WebGLRenderer only; an unknown or misplaced one is said, never run under its name)
  Q.has('probe') && !PROBE ? ['probe=' + PQ.slice(0, 16) + (PROBES.includes(PQ) ? ' needs three=new with r=gl (r187 WebGLRenderer): ignored' : ' unknown: no probe run')] : [],
  PROBE && Q.get('layer') === 'base' ? ['layer=base ignored with probe=' + PROBE + (HIDEPROJ ? ' (it hides the projection layer itself)' : '')] : [],
  !SCALE && (Q.has('vs') || Q.has('fs')) ? ['vs and fs need probe=scale: ignored'] : [],
  !QUAD && Q.has('qhz') ? ['qhz needs probe=quad, quadfront, quadbase, quaddepth or noquad: ignored'] : []);
const N = clamp(Math.floor(+Q.get('n') || 0), 0, 5000);
const AA = Q.get('aa') !== '0';
const MODE = Q.get('mode') === 'vr' ? 'vr' : 'ar';
const LAYER = !WGPU && !PROBE && Q.get('layer') === 'base' ? 'base' : 'auto';   // (a probe chooses its layer itself: baselayers hides the projection layer)
const FOV = Q.has('fov') && isFinite(+Q.get('fov')) ? clamp(+Q.get('fov'), 0, 1) : 0.5;
const OUT = Q.get('out') === 'srgb' ? 'srgb' : 'linear';
const GLC = Q.get('gl') !== '0';   // (gl=0: no GL-call counting window at all)
const HZ = Q.has('hz') ? Math.max(0, +Q.get('hz') || 0) : 120;
const WIN = Q.has('win') ? clamp(+Q.get('win') || 5000, 500, 30000) : 5000, HS = /^[a-z0-9]{8}$/.test(Q.get('id') || '') ? Q.get('id') : 'mvtest01', FEATS = ['local-floor', 'hand-tracking', 'anchors'].concat(NEW && LAYER !== 'base' && PROBE !== 'nolayers' ? ['layers'] : [], DASK ? ['depth-sensing'] : []);   // (the Quest refuses a baseLayer in a session that asked for layers: r128 and layer=base ask without; probe=nolayers asks without too, while three.js still makes a projection layer, and probe=baselayers and quadbase with, while three.js makes an XRWebGLLayer)
const SHORT = (NEW ? (WGPU ? 'r187webgpu' + (TS ? ' ts1' : '') : GPU ? 'r187gpu' : 'r187gl') : 'r128') + ' mv' + (MV ? 1 : 0) + ' n' + N + ' aa' + (AA ? 1 : 0) + (LAYER === 'base' ? ' base' : '') + (NEW && OUT === 'srgb' ? ' srgb' : '') + (PROBE ? ' probe ' + PROBE + (SCALE ? ' vs' + VS + (FS !== 1 ? ' fs' + FS : '') : '') + (QHZ ? ' qhz' + QHZ : '') : '') + (FOV !== 0.5 ? ' fov' + FOV : '');   // (fov only when not the default: the plain rows' names as before)
const LABEL = (NEW ? 'three.js r187 ' + (WGPU ? 'WebGPURenderer on WebGPU (XRGPUBinding)' + (TS ? ', GPU timestamps' : '') : GPU ? 'WebGPURenderer on WebGL 2' : 'WebGLRenderer') : 'three.js r128 WebGLRenderer') +
  (MV ? ', multiview asked for' : ', no multiview') + ', ' + N + ' extra cubes, antialias ' + (AA ? 'on' : 'off') + (LAYER === 'base' ? ', XRWebGLLayer forced' : '') + (NEW && OUT === 'srgb' ? ', sRGB output' : '') +
  (PROBE ? ', probe ' + PROBE + (SCALE ? ' (view scale ' + VS + ', framebuffer scale ' + FS + ')' : '') + (QHZ ? ' (main quad changed ' + QHZ + ' times a second)' : '') : '') + (FOV !== 0.5 ? ', foveation ' + FOV : '');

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
// (ext: every extension three.js itself asked for, and whether the browser gave it: the page enables none of its own)
const G = { asked: {}, calls: {}, shaders: 0, mvShaders: 0, ext: {} };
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
  C2.getExtension = function (name) { const x = GE0.call(this, name); G.ext[name] = !!x; if (/multiview/i.test(name)) { G.asked[name] = !!x; wrapExt(x); } return x; };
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

// ------------------------------------------------------------------ every row: the context's extensions and its GL errors --
// (slice 0 of the three.js move: what the browser offers on the context three.js draws with, listed, never enabled by the page
// (getExtension would turn one on); read once at start, before any session (the session draws with the same context), its
// attributes again at each report and measure. Offered is not usable: threeAsked lists what three.js itself asked for and got,
// and parallel tries KHR_parallel_shader_compile once three.js has enabled it (parallelCheck). The GL-error probe: getError
// drained only in a report and after a measure's frames, and on a probe row's report once a frame for 20 frames, never inside a
// measured frame, since each call waits for the GPU process; WebGPU rows have no GL context)
// (WEBGL_multisampled_render_to_texture: with it r187 draws its antialiased target straight into the layer's texture; without,
// it blits the samples over after every render and invalidates them, which a second render in one frame may lose, tworenders)
const EXT_WANT = ['KHR_parallel_shader_compile', 'WEBGL_multi_draw', 'EXT_disjoint_timer_query_webgl2', 'OVR_multiview2', 'OCULUS_multiview',
  'EXT_color_buffer_float', 'EXT_color_buffer_half_float', 'WEBGL_compressed_texture_astc', 'EXT_texture_filter_anisotropic', 'WEBGL_multisampled_render_to_texture'];
const GL_NA_CTX = 'not applicable (WebGPU: no GL context)';
let EXT = null;
const glParam = k => { try { return k == null ? null : gl.getParameter(k); } catch (e) { return null; } };
function extRead() {
  if (WGPU || !gl) return;
  const all = gl.getSupportedExtensions() || [];
  EXT = { webgl2: typeof WebGL2RenderingContext === 'function' && gl instanceof WebGL2RenderingContext, want: Object.fromEntries(EXT_WANT.map(k => [k, all.includes(k)])), all,
    maxSamples: glParam(gl.MAX_SAMPLES), maxTexture: glParam(gl.MAX_TEXTURE_SIZE), renderer: glParam(gl.RENDERER), version: glParam(gl.VERSION), glsl: glParam(gl.SHADING_LANGUAGE_VERSION), attrs: null };
}
const extOut = () => (WGPU ? GL_NA_CTX : !EXT ? null : Object.assign(EXT, { attrs: gl.getContextAttributes ? gl.getContextAttributes() : null, threeAsked: Object.assign({}, G.ext), parallel: PAR }));
// KHR_parallel_shader_compile in use, not only offered: once three.js has enabled it (r187 asks as it builds its first program;
// r128 never does, and the page enables nothing itself), one small program of our own linked outside any frame, at the first
// report: COMPLETION_STATUS_KHR read at once, then every 2 ms until true (2 s at most). Whether the status answers at all, and how
// long a link runs beside the page; how much a story's open time gains is slice 1's measurement
const PAR = { done: false };
async function parallelCheck() {
  if (PAR.done || WGPU || !gl) return;
  PAR.done = true;
  const got = G.ext.KHR_parallel_shader_compile;
  if (got !== true) { PAR.skipped = got === false ? 'three.js asked for it and the browser gave none' : 'three.js has not asked for it (r128 never does): not enabled by the page'; return; }
  const k = (Date.now() % 9973) + 1, CS = 0x91B1;   // (a source no cache has seen: a number of its own)
  let p = null, vs = null, fs = null;
  try {
    const t0 = performance.now();
    vs = gl.createShader(gl.VERTEX_SHADER); gl.shaderSource(vs, '#version 300 es\nin vec4 p;\nvoid main() { gl_Position = p * ' + k + '.0; }'); gl.compileShader(vs);
    fs = gl.createShader(gl.FRAGMENT_SHADER); gl.shaderSource(fs, '#version 300 es\nprecision mediump float;\nout vec4 c;\nvoid main() { c = vec4(' + (k % 97) + '.0 / 97.0); }'); gl.compileShader(fs);
    p = gl.createProgram(); gl.attachShader(p, vs); gl.attachShader(p, fs); gl.linkProgram(p);
    const first = gl.getProgramParameter(p, CS);
    let ready = first, polls = 0;
    while (ready !== true && performance.now() - t0 < 2000) { await sleep(2); polls++; ready = gl.getProgramParameter(p, CS); }
    Object.assign(PAR, { statusAtOnce: first, ready, polls, ms: r2(performance.now() - t0), linked: gl.getProgramParameter(p, gl.LINK_STATUS), inSession: !!S.session });
  } catch (e) { PAR.err = pmsg(e); } finally { try { if (p) gl.deleteProgram(p); if (vs) gl.deleteShader(vs); if (fs) gl.deleteShader(fs); } catch (e) { /* gone */ } }
}
const GLE = { 0x500: 'INVALID_ENUM', 0x501: 'INVALID_VALUE', 0x502: 'INVALID_OPERATION', 0x505: 'OUT_OF_MEMORY', 0x506: 'INVALID_FRAMEBUFFER_OPERATION', 0x9242: 'CONTEXT_LOST_WEBGL' };
const GE = { reads: 0, total: 0, codes: {}, last: null };
// (one drain: every flag set since the last, at most 16, counted into GE; where: report, measure, or a probe's own read. getError
// keeps one flag a code between two reads, so total and codes count the drains that found a code, not the errors: only a read a
// frame (a probe row's report, GD) can say "each frame". Read through the context's own method, so a GL-counting window never
// counts the probe's reads)
function glDrain(where) {
  const got = [];
  if (WGPU || !gl) return got;
  const ge = Object.getPrototypeOf(gl).getError;
  let x, n = 0;
  while ((x = ge.call(gl)) && n++ < 16) got.push(GLE[x] || '0x' + x.toString(16));
  GE.reads++; GE.total += got.length; for (const c of got) GE.codes[c] = (GE.codes[c] || 0) + 1;
  GE.last = { where, at: Date.now(), inSession: !!S.session, codes: got };
  return got;
}
const glErrOut = (where, frames) => (WGPU ? GL_NA_CTX : !gl ? null : Object.assign({ now: glDrain(where), reads: GE.reads, total: GE.total, codes: Object.assign({}, GE.codes), where }, frames ? { frames } : {}));
// (a probe row's report in a session: the flags drained at the end of each of 20 frames, after the page's own work in it; each
// read waits for the GPU process, so only in this window, which the report keeps apart from a measure and a GL-counting window)
const GD = { left: 0, got: null };
async function glFrames(n) {
  GD.got = []; GD.left = n;
  const t0 = Date.now();
  while (GD.left > 0 && S.session && Date.now() - t0 < 5000) await sleep(20);
  GD.left = 0;
  const got = GD.got, codes = {};
  for (const f of got) for (const c of f) codes[c] = (codes[c] || 0) + 1;
  return { frames: got.length, withError: got.filter(f => f.length).length, codes, each: got.map(f => f.join(',') || '-').join(' ') };
}
const progs = () => (R && R.info && Array.isArray(R.info.programs) ? R.info.programs.length : null);

// ------------------------------------------------------------------ the probes (probe=, slice 0 of the three.js move) --
// Each records what it found in probeInfo(), in every report and measure; none tries to mend what it finds.
const PR = { frames: 0, loops: 0, lastAt: 0, errors: [], urs: null, asked: null, granted: null, setSession: null, rsAtFail: null, cpl: null, sub: null };
const pmsg = e => ((e && e.name) || 'Error') + ': ' + String((e && e.message) || e).slice(0, 180);
const typeName = o => (o == null ? String(o) : (o.constructor && o.constructor.name) || (typeof XRWebGLLayer === 'function' && o instanceof XRWebGLLayer ? 'XRWebGLLayer' : typeof o));
// (uncaught errors, such as one thrown in three.js's frame: r187 asks for its next frame first, so its loop goes on, but a throw
// before its own callback skips the page's loop, and that frame draws nothing (loops counts the frames that drew): the first
// six kept, and how many in all)
if (PROBE) window.addEventListener('error', e => { PR.errorsAll = (PR.errorsAll || 0) + 1; if (PR.errors.length < 6) PR.errors.push({ at: Date.now(), afterFrames: PR.frames, msg: (e && e.error ? pmsg(e.error) : String((e && e.message) || 'error')).slice(0, 200) }); });
// probe=nolayers: what createProjectionLayer did in a session that did not ask for 'layers' (a throw kept, then thrown on)
if (PROBE === 'nolayers' && window.XRWebGLBinding && typeof XRWebGLBinding.prototype.createProjectionLayer === 'function') {
  const P = XRWebGLBinding.prototype, f = P.createProjectionLayer;
  P.createProjectionLayer = function () {
    PR.cpl = { called: true };
    try {
      const L = f.apply(this, arguments);
      PR.cpl.returned = typeName(L);
      if (L) Object.assign(PR.cpl, { w: L.textureWidth, h: L.textureHeight, arrayLength: L.textureArrayLength, ignoreDepth: L.ignoreDepthValues });
      return L;
    } catch (e) { PR.cpl.threw = pmsg(e); throw e; }
  };
}
// probe=nolayers and scale: the sub-images three.js gets (the first four and four after 480 calls, about two seconds at
// 120 Hz), then the binding's own method put back; a throw kept and thrown on
if ((PROBE === 'nolayers' || SCALE) && window.XRWebGLBinding && typeof XRWebGLBinding.prototype.getViewSubImage === 'function') {
  const P = XRWebGLBinding.prototype, f = P.getViewSubImage;
  PR.sub = { calls: 0, threw: 0, first: '', seen: [] };
  P.getViewSubImage = function (layer, view) {
    const k = ++PR.sub.calls;
    if (k >= 484) P.getViewSubImage = f;
    try {
      const r = f.apply(this, arguments);
      if (k <= 4 || k > 480) PR.sub.seen.push({ call: k, eye: view ? view.eye : null, viewport: r && r.viewport ? [r.viewport.x, r.viewport.y, r.viewport.width, r.viewport.height] : null, color: !!(r && r.colorTexture), depth: !!(r && r.depthStencilTexture), imageIndex: r ? r.imageIndex : null });
      return r;
    } catch (e) { PR.sub.threw++; if (!PR.sub.first) PR.sub.first = pmsg(e); throw e; }
  };
}
// probe=depth: every getDepthInformation three.js asks (r187 asks it each frame while the session has gpu-optimized depth):
// how many came, null or not valid, the first's fields, and every throw (expected after the headset sleeps: kept, thrown on)
const DP = { calls: 0, nulls: 0, invalid: 0, valid: 0, first: null, throws: 0, firstThrow: null, lastThrow: null };
if (DEPTH && window.XRWebGLBinding && typeof XRWebGLBinding.prototype.getDepthInformation === 'function') {
  const P = XRWebGLBinding.prototype, f = P.getDepthInformation;
  P.getDepthInformation = function () {
    DP.calls++;
    try {
      const d = f.apply(this, arguments);
      if (!d) DP.nulls++; else if (d.isValid === false) DP.invalid++; else DP.valid++;
      if (d && !DP.first) DP.first = { w: d.width, h: d.height, textureType: d.textureType, imageIndex: d.imageIndex, isValid: d.isValid, near: d.depthNear, far: d.depthFar, rawValueToMeters: d.rawValueToMeters, texture: !!d.texture };
      return d;
    } catch (e) { DP.throws++; const r = { at: Date.now(), afterCalls: DP.calls, msg: pmsg(e) }; if (!DP.firstThrow) DP.firstThrow = r; DP.lastThrow = r; throw e; }
  };
}
// probe=depthnull and quaddepth: today's baseline, as slice 3 means to keep it. r187's binding answers no depth (getDepthInformation
// gives null, as the plan's wrapped getBinding will), so its occlusion never starts; our own second binding reads the depth of
// both views each frame before three.js draws, as occlusion.js does (it draws nothing with it here: occlusion.js's own draw is
// not mirrored). r187's asks counted, ours as DP's, a throw of ours kept and never thrown on (occlusion.js catches its own)
const DN = { nulled: 0, f: null, b: null, own: { calls: 0, nulls: 0, invalid: 0, valid: 0, first: null, throws: 0, firstThrow: null, lastThrow: null, bindErr: '' } };
if (DNULL && window.XRWebGLBinding && typeof XRWebGLBinding.prototype.getDepthInformation === 'function') {
  const P = XRWebGLBinding.prototype;
  DN.f = P.getDepthInformation;
  P.getDepthInformation = function () { DN.nulled++; return null; };
}
function ownDepth(frame) {
  const o = DN.own;
  if (!DN.f || !frame || !frame.session) return;
  if (!DN.b) { try { DN.b = new XRWebGLBinding(frame.session, gl); } catch (e) { if (!o.bindErr) o.bindErr = pmsg(e); return; } }
  let vp = null;
  try { const ref = R.xr.getReferenceSpace(); vp = ref && frame.getViewerPose(ref); } catch (e) { /* not this frame */ }
  if (!vp) return;
  for (const v of vp.views) {
    o.calls++;
    try {
      const d = DN.f.call(DN.b, v);
      if (!d) o.nulls++; else if (d.isValid === false) o.invalid++; else o.valid++;
      if (d && !o.first) o.first = { w: d.width, h: d.height, textureType: d.textureType, imageIndex: d.imageIndex, isValid: d.isValid, near: d.depthNear, far: d.depthFar, rawValueToMeters: d.rawValueToMeters, texture: !!d.texture };
    } catch (e) { o.throws++; const r = { at: Date.now(), afterCalls: o.calls, msg: pmsg(e) }; if (!o.firstThrow) o.firstThrow = r; o.lastThrow = r; }
  }
}
// (probe=depth, depthnull, quaddepth: the request as the app's occlusion makes it (index.html's DEPTH, gpu-optimized only: r187
// reads no other))
const DEPTH_INIT = { usagePreference: ['gpu-optimized'], dataFormatPreference: ['unsigned-short', 'luminance-alpha', 'float32'], matchDepthView: true };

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
  if (QUAD) quadBuild(add);
  if (POSTS) postsBuild(add);
  if (TWO) twoBuild();
  scene.traverse(o => { if (o.isMesh || o.isPoints || o.isLine || o.isSprite) objects++; });
}

// ---- probe=depth and nodepth: tall posts at several distances, reaching well below the floor and above the head, so the
// room's surfaces (the floor, a table, a wall) cut some of them wherever the headset lies: occlusion's edges in a device
// screenshot (seven draws more, the same in both rows; depth's own cost is the difference between the two rows)
function postsBuild(add) {
  const g = new T.BoxGeometry(0.08, 4, 0.08), cols = [0xff3b30, 0xff9500, 0xffcc00, 0x34c759, 0x00c7be, 0x007aff, 0xaf52de];
  [[-1.2, 0.3], [-0.8, -0.3], [-0.4, -0.8], [0, -1.5], [0.4, -2.2], [0.8, -3], [1.2, -4]].forEach(([x, z], i) => add(new T.Mesh(g, new T.MeshBasicMaterial({ color: cols[i] })), x, 0, z));
}

// ---- probe=tworenders: the loading card's second render in a frame (index.html's loading card, about 3790-3802: after the story,
// its own scene and camera with the story camera's near and far, autoClear off). A card above the scene, drawn each XR frame
// after it; whether the scene stays under it is the device screenshot's question (plan, "What we lose", headset only): r187
// draws an antialiased target and, without WEBGL_multisampled_render_to_texture, blits it to the layer's texture after every
// render and invalidates the samples (three.module.js 13157-13240), which a tiled GPU may then not keep for a second render.
// Counted: the blits and invalidates of each render, the second's ms and draws (the window's figures stay the scene's)
const TW = { sc: null, cam: null, card: null, phase: 0, frames: 0, ms: 0, calls: 0, c: [null, { blit: 0, inval: 0 }, { blit: 0, inval: 0 }], placed: false };
if (TWO && C2) for (const [k, n] of [['blitFramebuffer', 'blit'], ['invalidateFramebuffer', 'inval']]) {
  const g = C2[k];
  if (typeof g === 'function') C2[k] = function () { const c = TW.c[TW.phase]; if (c) c[n]++; return g.apply(this, arguments); };
}
function twoBuild() {
  TW.sc = new T.Scene(); TW.cam = new T.PerspectiveCamera(60, 16 / 9, camera.near, camera.far);
  const c = sharpCanvas(Object.assign(document.createElement('canvas'), { width: 512, height: 160 }), 'Second render', [[22, 'the loading card\'s: drawn after the scene'], [22, 'the scene must stay under it']]);
  TW.card = new T.Mesh(new T.PlaneGeometry(0.42, 0.13), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, opacity: 0.85 }));
  TW.card.visible = false;
  TW.sc.add(TW.card);
}
// (above the scene, a little nearer, facing as the scene does; placed with it)
function twoPlace() {
  group.updateMatrixWorld(true);
  TW.card.position.set(0, 0.68, 0.25).applyMatrix4(group.matrixWorld);
  TW.card.quaternion.copy(group.quaternion);
  TW.card.visible = true; TW.placed = true;
}
function twoRender() {
  const a = performance.now(), ac = R.autoClear;
  TW.cam.near = camera.near; TW.cam.far = camera.far;   // (as ours: the session's depth range is not changed back and forth)
  TW.phase = 2; R.autoClear = false;
  try { R.render(TW.sc, TW.cam); } finally { R.autoClear = ac; TW.phase = 0; }
  TW.frames++; TW.ms += performance.now() - a; TW.calls = R.info && R.info.render ? R.info.render.calls : null;
}
function twoInfo() {
  const n = Math.max(1, TW.frames), per = c => ({ blits: r2(c.blit / n), invalidates: r2(c.inval / n) });
  return { frames: TW.frames, placed: TW.placed, secondMs: TW.frames ? r2(TW.ms / TW.frames) : null, secondDraws: TW.calls, scene: per(TW.c[1]), second: per(TW.c[2]),
    msrtt: EXT && EXT.want ? EXT.want.WEBGL_multisampled_render_to_texture : null, target: S.rt };
}

// ---- probe=quad, quadfront, quadbase and quaddepth: Sharp text's quad layers beside three.js's layer. index.html's Sharp text
// (about lines 2836-3040) mirrored: before three.js gets the session, a 'local' space and the session's updateRenderState taken;
// at three.js's own call (r187: { layers: [its projection layer] }; quadbase: { baseLayer }, as r128 gives, which ours waits for)
// two quads made from a second XRWebGLBinding of the same context (1024 x 1200 and 1024 x 176, RGBA8, 'mono', out of sight until
// placed) and, behind only, the menu's (720 x 1920, kept out of sight, as ours while the menu is closed), put in with it: behind
// three.js's layer (quad, quadbase, quaddepth: our default 'layer', [main, foot, menu, three.js's]) or in front (quadfront, our
// 'front', [three.js's, main, foot]); quadbase puts r187's XRWebGLLayer into layers in place of baseLayer, as ours does. Each frame
// after three.js's render, each placed from its mesh's world matrix in three.js's reference space (half extents on Quest
// Browser, as ours) and written (texSubImage2D from its canvas, flipped, premultiplied, the GL state put back) when it has
// nothing, the compositor asks (needsRedraw) or its canvas changed (the foot: each window's figures; the main one qhz times a
// second); once written, its mesh erases the eye buffer by its alpha (behind: the hole) or draws nothing (front). The same
// canvases drawn as ordinary meshes on the other side, for a device screenshot to set side by side.
const QD = { menu: null, ticks: 0, tickAt: -1e9, order: !QLAYERS ? 'none' : QFRONT ? 'front' : 'behind', half: /OculusBrowser/.test(navigator.userAgent), L: [], space: null, binding: null, tried: false, made: false, err: QLAYERS ? '' : 'noquad: no quad layers asked (the twin of probe=quad: the same meshes and canvases)', list: null,
  writes: 0, writeErrs: 0, firstWriteErr: '', subFails: 0, firstSubErr: '', redraws: 0, placeErr: '', placed: 0, ms: 0, glBefore: null, glAfter: null };
function sharpCanvas(c, title, lines) {
  const x = c.getContext('2d'), w = c.width, h = c.height;
  x.fillStyle = '#f4f4f1'; x.fillRect(0, 0, w, h);
  x.fillStyle = '#1d1d1b'; x.font = 'bold 40px sans-serif'; x.fillText(title, 20, 52);
  let y = 60;
  for (const l of lines) { const px = l[0]; x.font = px + 'px ' + (l[2] || 'sans-serif'); y += px + 10; if (y > h - 8) break; x.fillText(l[1], 20, y); }
  return c;
}
function quadText(which, title) {
  const c = document.createElement('canvas');
  if (which === 'main') {
    c.width = 1024; c.height = 1200;
    const s = 'The quick brown fox jumps over the lazy dog 0123456789';
    sharpCanvas(c, title, [36, 28, 22, 18, 15, 13, 11, 9].map(px => [px, px + ' px: ' + s]).concat([[18, 'monospace: il1| O0 rn m ,.;: 8.33 ms 120 Hz', 'monospace'], [18, 'Sharp text probe (slice 0, three.js r187)']]));
    const x = c.getContext('2d');
    for (let i = 0; i < 60; i++) x.fillRect(20 + i * 4, 820, 1, 160);   // (one-pixel lines, four apart)
    for (let i = 0; i < 40; i++) x.fillRect(300, 820 + i * 4, 300, 1);
    x.strokeStyle = '#1f5fbf'; x.lineWidth = 1; for (let r = 10; r < 160; r += 12) { x.beginPath(); x.arc(800, 900, r, 0, Math.PI * 2); x.stroke(); }
  } else { c.width = 1024; c.height = 176; sharpCanvas(c, title, [[22, 'waiting for the first window']]); }
  return c;
}
function quadBuild(add) {
  // (main, then foot below it, at the scene's right; the same canvases as ordinary meshes at its left)
  const W = 0.3, mk = (which, cv, x, y, h) => { const tex = new T.CanvasTexture(cv), m = add(new T.Mesh(new T.PlaneGeometry(W, h), new T.MeshBasicMaterial({ map: tex, transparent: true })), x, y, 0.05); return { m, tex }; };
  for (const [which, w, h, y] of [['main', 1024, 1200, 0.12], ['foot', 1024, 176, 0.12 - W * 1200 / 1024 / 2 - W * 176 / 1024 / 2 - 0.01]]) {
    const ph = W * h / w, cv = quadText(which, which === 'main' ? (QLAYERS ? 'Quad layer (' + QD.order + ')' : 'Mesh (noquad: no layer)') : 'Quad layer foot'), cc = quadText(which, which === 'main' ? 'Ordinary mesh' : 'Ordinary mesh foot');
    const a = mk(which, cv, 0.78, y, ph), b = mk(which, cc, -0.78, y, ph);
    QD.L.push({ which, w, h, cv, mesh: a.m, tex: a.tex, cmp: b, layer: null, has: false, ver: 0, nv: -1, writes: 0 });
  }
}
// (each window's figures on both feet: the quad's written again on the next frame, the mesh's uploaded by three.js)
function quadFoot(lines) {
  for (const q of QD.L) if (q.which === 'foot') {
    const t = lines.slice(1, 4).join('   ');
    sharpCanvas(q.cv, 'Quad layer foot', [[18, t]]); sharpCanvas(q.cmp.tex.image, 'Ordinary mesh foot', [[18, t]]);
    q.ver++; q.tex.needsUpdate = true; q.cmp.tex.needsUpdate = true;
  }
}
// as the session starts, before three.js has it (our prep): the space the quads are made in and updateRenderState taken
async function quadPrep(s) {
  if (!Array.from(s.enabledFeatures || []).includes('layers')) { QD.err = 'no layers in this session'; return; }
  if (!(typeof XRWebGLBinding === 'function' && typeof XRRigidTransform === 'function' && typeof XRWebGLBinding.prototype.createQuadLayer === 'function')) { QD.err = 'no createQuadLayer or XRRigidTransform in this browser'; return; }
  try { QD.space = await s.requestReferenceSpace('local'); } catch (e) { QD.err = 'no local space: ' + pmsg(e); return; }
  const orig = s.updateRenderState;
  s.updateRenderState = function (st) {
    // (three.js's first call with layers (quadbase: with its base layer): the quads made and put in with its layer, in our order)
    if (!QD.tried && st && (QBASE ? st.baseLayer : st.layers && st.layers.length)) {
      QD.tried = true;
      const ls = quadMake(s);
      if (ls) {
        const its = QBASE ? [st.baseLayer] : Array.from(st.layers), n = Object.assign({}, st, { layers: QFRONT ? its.concat(ls) : ls.concat(its) });
        if (QBASE) delete n.baseLayer;
        try { orig.call(s, n); QD.made = true; QD.list = n.layers.map(typeName); return; } catch (e) { QD.err = 'layers refused: ' + pmsg(e); for (const q of QD.L) q.layer = null; QD.menu = null; QD.binding = null; }
      }
    }
    return orig.apply(s, arguments);
  };
  s.addEventListener('end', () => { QD.made = false; QD.tried = false; QD.binding = QD.space = QD.menu = null; for (const q of QD.L) { q.layer = null; q.has = false; quadBlend(q.mesh.material, null); } });
}
function quadMake(s) {
  try {
    const b = new XRWebGLBinding(s, gl);
    const one = (w, h) => {
      const init = { space: QD.space, viewPixelWidth: w, viewPixelHeight: h, layout: 'mono' };
      if (typeof gl.RGBA8 === 'number') init.colorFormat = gl.RGBA8;
      const ly = b.createQuadLayer(init);
      try { ly.transform = new XRRigidTransform({ x: 0, y: -1000, z: 0 }); ly.width = ly.height = 0.001; } catch (e) { /* placed on the first frame */ }
      return ly;
    };
    for (const q of QD.L) q.layer = one(q.w, q.h);
    // (the menu's, behind only, after the panels' as ours; never placed or written: the app's menu layer while the menu is closed)
    QD.menu = QFRONT ? null : { which: 'menu', w: 720, h: 1920, layer: one(720, 1920) };
    QD.binding = b;
    return QD.L.map(q => q.layer).concat(QD.menu ? [QD.menu.layer] : []);
  } catch (e) { QD.err = 'no quad layers: ' + pmsg(e); for (const q of QD.L) q.layer = null; QD.menu = null; return null; }
}
// qhz: a strip of the main canvas changed, on the XR frame's clock, its quad written on the next step and both meshes' textures
// uploaded by three.js (noquad: the same canvases, no layer)
function quadTick(t) {
  if (t - QD.tickAt < 1000 / QHZ) return;
  QD.tickAt = t; QD.ticks++;
  const q = QD.L.find(x => x.which === 'main');
  if (!q) return;
  for (const c of [q.cv, q.cmp.tex.image]) { const x = c.getContext('2d'); x.fillStyle = '#f4f4f1'; x.fillRect(0, 1128, c.width, 64); x.fillStyle = '#1d1d1b'; x.font = '24px monospace'; x.fillText('qhz ' + QHZ + ': change ' + QD.ticks, 20, 1172); }
  q.ver++; q.tex.needsUpdate = true; q.cmp.tex.needsUpdate = true;
}
// a mesh's material: 'hole' erases the eye buffer by its alpha (dst * (1 - a)), 'none' draws nothing, null as it was (ours)
const QBL = ['blending', 'blendEquation', 'blendSrc', 'blendDst', 'blendEquationAlpha', 'blendSrcAlpha', 'blendDstAlpha'];
function quadBlend(m, kind) {
  const u = m.userData;
  if (!kind) { if (u.sharp) { for (const k of QBL) m[k] = u.sharp[k]; u.sharp = null; m.needsUpdate = true; } return; }
  if (u.sharp) return;
  u.sharp = {}; for (const k of QBL) u.sharp[k] = m[k];
  const dst = kind === 'hole' ? T.OneMinusSrcAlphaFactor : T.OneFactor;
  Object.assign(m, { blending: T.CustomBlending, blendEquation: T.AddEquation, blendEquationAlpha: T.AddEquation, blendSrc: T.ZeroFactor, blendSrcAlpha: T.ZeroFactor, blendDst: dst, blendDstAlpha: dst });
  m.needsUpdate = true;
}
const _qp = [], _qs = [];
// each frame after three.js's render (our step): placed, and written when needed
function quadStep(frame) {
  if (!QD.made || !frame || !S.session) return;
  const space = R.xr.getReferenceSpace(), k = QD.half ? 0.5 : 1;
  if (!_qp.length) { _qp.push(new T.Vector3(), new T.Quaternion()); _qs.push(new T.Vector3()); }
  const p = _qp[0], qt = _qp[1], sc = _qs[0];
  for (const q of QD.L) {
    const ly = q.layer, g = q.mesh.geometry.parameters;
    if (!ly) continue;
    q.mesh.matrixWorld.decompose(p, qt, sc);
    try {
      if (ly.space !== space) ly.space = space;
      ly.transform = new XRRigidTransform({ x: p.x, y: p.y, z: p.z }, { x: qt.x, y: qt.y, z: qt.z, w: qt.w });
      ly.width = Math.max(0.001, Math.abs(g.width * sc.x) * k); ly.height = Math.max(0.001, Math.abs(g.height * sc.y) * k);
      QD.placed++;
    } catch (e) { if (!QD.placeErr) QD.placeErr = pmsg(e); continue; }
    const redraw = !!ly.needsRedraw;
    if (redraw) QD.redraws++;
    if (!q.has || redraw || q.nv !== q.ver) quadWrite(q, frame);
  }
}
function quadWrite(q, frame) {
  const t0 = performance.now();
  let sub;
  try { sub = QD.binding.getSubImage(q.layer, frame); } catch (e) { QD.subFails++; if (!QD.firstSubErr) QD.firstSubErr = pmsg(e); return; }
  const first = !QD.writes && !QD.writeErrs;
  if (first) QD.glBefore = glDrain('quad: before the first write');   // (once: two waits for the GPU process in all)
  const w2 = typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext;
  const was = [gl.getParameter(gl.TEXTURE_BINDING_2D), gl.getParameter(gl.UNPACK_FLIP_Y_WEBGL), gl.getParameter(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL), gl.getParameter(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL), gl.getParameter(gl.UNPACK_ALIGNMENT)];
  const was2 = w2 ? [gl.getParameter(gl.UNPACK_SKIP_PIXELS), gl.getParameter(gl.UNPACK_SKIP_ROWS), gl.getParameter(gl.PIXEL_UNPACK_BUFFER_BINDING)] : null;
  try {
    if (w2) { gl.bindBuffer(gl.PIXEL_UNPACK_BUFFER, null); gl.pixelStorei(gl.UNPACK_ROW_LENGTH, 0); gl.pixelStorei(gl.UNPACK_SKIP_PIXELS, 0); gl.pixelStorei(gl.UNPACK_SKIP_ROWS, 0); }
    gl.bindTexture(gl.TEXTURE_2D, sub.colorTexture);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    const vp = sub.viewport || { x: 0, y: 0 };
    gl.texSubImage2D(gl.TEXTURE_2D, 0, vp.x || 0, vp.y || 0, gl.RGBA, gl.UNSIGNED_BYTE, q.cv);
    q.has = true; q.nv = q.ver; q.writes++; QD.writes++;
  } catch (e) { QD.writeErrs++; if (!QD.firstWriteErr) QD.firstWriteErr = pmsg(e); } finally {
    gl.bindTexture(gl.TEXTURE_2D, was[0]); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, was[1]); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, was[2]);
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, was[3]); gl.pixelStorei(gl.UNPACK_ALIGNMENT, was[4]);
    if (was2) { gl.pixelStorei(gl.UNPACK_ROW_LENGTH, 0); gl.pixelStorei(gl.UNPACK_SKIP_PIXELS, was2[0]); gl.pixelStorei(gl.UNPACK_SKIP_ROWS, was2[1]); gl.bindBuffer(gl.PIXEL_UNPACK_BUFFER, was2[2]); }
  }
  if (first) QD.glAfter = glDrain('quad: after the first write');
  QD.ms += performance.now() - t0;
  // (the hole only once the layer has the panel, as ours)
  if (q.has) quadBlend(q.mesh.material, QFRONT ? 'none' : 'hole');
}
function quadInfo() {
  const s = S.session, rs = s && s.renderState;
  return { order: QD.order, halfExtents: QD.half, made: QD.made, err: QD.err, list: QD.list, renderStateNow: rs && rs.layers ? Array.from(rs.layers).map(typeName) : null,
    secondBinding: (() => { try { return !!(QD.binding && S.session && R.xr.getBinding && QD.binding !== R.xr.getBinding()); } catch (e) { return null; } })(),
    quads: QD.L.map(q => ({ which: q.which, w: q.w, h: q.h, has: q.has, writes: q.writes, quality: q.layer ? q.layer.quality : null }))
      .concat(QD.menu ? [{ which: 'menu', w: QD.menu.w, h: QD.menu.h, has: false, writes: 0, shown: false, quality: QD.menu.layer ? QD.menu.layer.quality : null }] : []),
    qhz: QHZ, ticks: QD.ticks,
    writes: QD.writes, writeErrs: QD.writeErrs, firstWriteErr: QD.firstWriteErr, subFails: QD.subFails, firstSubErr: QD.firstSubErr, redraws: QD.redraws, placed: QD.placed, placeErr: QD.placeErr,
    writeMsMean: QD.writes ? r2(QD.ms / QD.writes) : null, glBefore: QD.glBefore, glAfter: QD.glAfter };
}
// (three.js's layer among a session's layers: the projection layer (textureArrayLength), else an XRWebGLLayer put into the list
// (framebufferWidth, quadbase); a quad layer has neither)
const projOf = ls => Array.from(ls).find(l => l && 'textureArrayLength' in l) || Array.from(ls).find(l => l && 'framebufferWidth' in l) || ls[0];

// ---- every probe: the session as asked and given, each updateRenderState three.js made (the first eight: its keys, the layers'
// kinds, a throw), the frames that came and when the last did, the frames that reached the page's loop (r187 asks for its next
// frame before it runs one, so a throw in its frame does not end its loop: frames go on, drawnFrames stops), uncaught errors
function probeSession(s) {
  PR.asked = FEATS.slice(); PR.granted = Array.from(s.enabledFeatures || []); PR.urs = [];
  const orig = s.updateRenderState;
  s.updateRenderState = function (st) {
    const e = PR.urs.length < 8 ? { afterFrames: PR.frames, keys: Object.keys(st || {}), layers: st && st.layers ? Array.from(st.layers).map(typeName) : undefined, baseLayer: st && st.baseLayer ? typeName(st.baseLayer) : undefined } : null;
    if (e) PR.urs.push(e);
    try { return orig.apply(s, arguments); } catch (err) { const m = pmsg(err); if (e) e.threw = m; else if (!PR.ursLate) PR.ursLate = m; throw err; }
  };
  // (inside wrapRaf's: what is done here counts in the frame's script ms, as our own dressing of the frame does in the app)
  const raf = s.requestAnimationFrame;
  s.requestAnimationFrame = cb => raf.call(s, (t, f) => { PR.frames++; PR.lastAt = performance.now(); if (SCALE) scaleDress(f); return cb(t, f); });
}
// a session three.js could not set up, or a request refused for what it asked: the finding, kept; the page holds (no Enter,
// a measure fails at once with it), so the helper does not press again and again
function probeFail(s, err) {
  PR.setSession = { ok: false, at: Date.now(), err: pmsg(err), where: String((err && err.stack) || '').split('\n').slice(1, 3).join(' | ').slice(0, 300), sessionGiven: !!s };
  if (s) { try { const rs = s.renderState; PR.rsAtFail = { layers: rs && rs.layers ? Array.from(rs.layers).map(typeName) : null, baseLayer: rs && rs.baseLayer ? typeName(rs.baseLayer) : null }; } catch (e) { /* gone */ } }
  S.refused = S.held = 'probe=' + PROBE + ': ' + (s ? 'three.js r187 could not set up the session' : 'the headset gave no session for this request') + ': ' + pmsg(err) + '. Nothing is measured; report has the probe\'s record.';
  $('benchEnter').disabled = true;
  $('what').textContent = LABEL + '. ' + S.held;
}

// ---- probe=scale: the view scale our automatic quality asks below 1 (index.html's aqView: requestViewportScale on the views of
// getViewerPose, the frame's own method dressed, before three.js reads its sub-images), every frame from the session's start;
// fs: the framebuffer scale factor (Resolution auto's 0.9), which r187 gives createProjectionLayer
const SC = { api: null, recommended: null, asked: 0, threw: 0, err: '', dressed: 0 };
const DRESSED = new WeakSet();
function scaleDress(f) {
  if (!f || typeof f !== 'object' || DRESSED.has(f) || typeof f.getViewerPose !== 'function') return;
  DRESSED.add(f); SC.dressed++;
  const gv = f.getViewerPose;
  f.getViewerPose = function (space) { const vp = gv.call(f, space); if (vp) scaleViews(vp); return vp; };
}
function scaleViews(vp) {
  const v = vp.views;
  if (!v || !v.length) return;
  if (SC.api === null) { SC.api = typeof v[0].requestViewportScale === 'function'; SC.recommended = v[0].recommendedViewportScale === undefined ? 'none' : v[0].recommendedViewportScale; }
  if (!SC.api) return;
  for (let i = 0; i < v.length; i++) { try { v[i].requestViewportScale(VS); SC.asked++; } catch (e) { SC.threw++; if (!SC.err) SC.err = pmsg(e); } }
}
function scaleInfo() {
  let cams = null;
  try { const c = R.xr.getCamera(); cams = c && c.cameras ? c.cameras.map(k => [k.viewport.x, k.viewport.y, k.viewport.z, k.viewport.w].map(Math.round)) : null; } catch (e) { /* none */ }
  const rs = S.session && S.session.renderState, L = rs && rs.layers && rs.layers.length ? projOf(rs.layers) : null;
  const full = L && L.textureWidth ? [L.textureArrayLength > 1 ? L.textureWidth : L.textureWidth / 2, L.textureHeight] : null;
  return { asked: VS, fsAsked: FS, layerAsked: GLB.init, api: SC.api, recommended: SC.recommended, requests: SC.asked, threw: SC.threw, err: SC.err, dressedFrames: SC.dressed,
    subImages: PR.sub, cameras: cams, eyeFull: full, ratio: cams && cams[0] && full ? r2(cams[0][2] / full[0]) : null,
    shrunk: cams && full ? cams.every(c => c[2] < full[0] - 1) : null, target: S.rt };
}

// ---- probe=depth: r187's own depth sensing (WebXRManager: gpu-optimized depth read each frame through its binding, a mesh
// that writes the room's depth drawn first); depthnull and quaddepth: depth asked, r187's read answered null, ours reading it
// (today's baseline); nodepth: the same scene and posts without depth, for the cost of each
function depthInfo() {
  const s = S.session, on = !!(s && Array.from(s.enabledFeatures || []).includes('depth-sensing'));
  const rd = k => { try { return s[k]; } catch (e) { return pmsg(e); } };   // (depthUsage and depthDataFormat throw where depth sensing is not on)
  // (depthType and depthActive: newer attributes of the depth sensing module (occlusion.js reads depthActive); 'not offered' where
  // the browser has none, so an absent one never reads as a value)
  const opt = k => (s && k in s ? rd(k) : 'not offered');
  let has = null, tex = null;
  try { has = R.xr.hasDepthSensing ? R.xr.hasDepthSensing() : null; tex = R.xr.getDepthTexture ? R.xr.getDepthTexture() : null; } catch (e) { /* none */ }
  return { asked: DASK ? DEPTH_INIT : 'not asked (nodepth: the same scene without depth sensing)', granted: s ? on : null,
    usage: on ? rd('depthUsage') : null, format: on ? rd('depthDataFormat') : null, depthType: on ? opt('depthType') : null, depthActive: on ? opt('depthActive') : null,
    active: has, texture: tex ? typeName(tex) : null, renderStateNear: s && s.renderState ? s.renderState.depthNear : null, renderStateFar: s && s.renderState ? s.renderState.depthFar : null,
    info: DEPTH ? DP : null, r187Nulled: DNULL ? DN.nulled : null, own: DNULL ? DN.own : null, posts: 7 };
}

function probeInfo() {
  const s = S.session, rs = s && s.renderState;
  const o = { name: PROBE, held: S.refused || '', setSession: PR.setSession, asked: PR.asked || FEATS, granted: PR.granted, layersFeature: PR.granted ? PR.granted.includes('layers') : null,
    // (offered: read as the page loaded, before baselayers and quadbase hide it; now: what three.js finds)
    projectionLayerOffered: PL_OFFERED, projectionLayerHidden: HIDEPROJ, projectionLayerNow: typeof XRWebGLBinding === 'function' && 'createProjectionLayer' in XRWebGLBinding.prototype,
    renderState: rs ? { layers: rs.layers ? Array.from(rs.layers).map(typeName) : null, baseLayer: rs.baseLayer ? typeName(rs.baseLayer) : null } : PR.rsAtFail,
    updateRenderState: PR.urs, lateUpdateRenderStateErr: PR.ursLate || '', frames: PR.frames, drawnFrames: PR.loops, uncaughtAll: PR.errorsAll || 0, lastFrameMsAgo: PR.lastAt ? Math.round(performance.now() - PR.lastAt) : null, uncaught: PR.errors };
  if (PROBE === 'nolayers') { o.createProjectionLayer = PR.cpl || 'not called'; o.subImages = PR.sub; }
  if (QUAD) o.quad = quadInfo();
  if (SCALE) o.scale = scaleInfo();
  if (POSTS) o.depth = depthInfo();
  if (TWO) o.two = twoInfo();
  return o;
}
// (one line on the scene's panel, readable in a device screenshot)
function probeLine() {
  const s = S.session, rs = s && s.renderState;
  const own = () => (DNULL ? '  own depth ' + DN.own.valid + '/' + DN.own.calls + (DN.own.throws ? ' THROWS ' + DN.own.throws : '') + ', r187 nulled ' + DN.nulled : '');
  if (QUAD && !QLAYERS) return 'noquad (the quad rows\' meshes, no quad layers)' + (QHZ ? ' qhz ' + QHZ + ' ticks ' + QD.ticks : '');
  if (QUAD) return (QBASE ? 'quadbase ' : PROBE === 'quaddepth' ? 'quaddepth ' : 'quad ') + QD.order + ' ' + (QD.made ? 'made' : 'NOT made' + (QD.err ? ': ' + QD.err.slice(0, 22) : '')) + '  writes ' + QD.writes + (QD.writeErrs ? ' errs ' + QD.writeErrs : '') + (QD.subFails ? ' subfail ' + QD.subFails : '') + (QHZ ? ' qhz ' + QHZ : '') + own();
  if (TWO) return 'tworenders: second ' + (TW.frames ? r2(TW.ms / TW.frames) + ' ms' : 'not yet') + '  blits ' + TW.c[1].blit + '/' + TW.c[2].blit + '  inval ' + TW.c[1].inval + '/' + TW.c[2].inval;
  if (DNULL) return 'depthnull' + own();
  if (SCALE) { const c = scaleInfo(); return 'scale ' + VS + ' api ' + SC.api + '  eye ' + (c.cameras && c.cameras[0] ? c.cameras[0][2] + 'x' + c.cameras[0][3] : '?') + ' of ' + (c.eyeFull ? c.eyeFull.join('x') : '?'); }
  if (DEPTH) { let on = false; try { on = R.xr.hasDepthSensing(); } catch (e) { /* none */ } return 'depth ' + (on ? 'ON' : 'off') + '  calls ' + DP.calls + ' valid ' + DP.valid + (DP.throws ? '  THROWS ' + DP.throws + ' (drawn ' + PR.loops + ' of ' + PR.frames + ')' : ''); }
  if (POSTS) return 'nodepth (the posts, no depth sensing)';
  return PROBE + ': ' + (PR.granted && PR.granted.includes('layers') ? 'layers granted' : 'no layers') + ', ' + (rs ? (rs.layers && rs.layers.length ? Array.from(rs.layers).map(typeName).join(',') : rs.baseLayer ? 'baseLayer ' + typeName(rs.baseLayer) : 'no layer') : '');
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
    if (!FV.done) fovLate(s);   // (the first XR frame: the session's render state as three.js set it, FV)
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
  // (probe=quad: the quads may come first; quadbase: three.js's XRWebGLLayer is in layers, read as a base layer)
  const rs = s.renderState || {}, P = rs.layers && rs.layers.length ? (QUAD ? projOf(rs.layers) : rs.layers[0]) : null, inList = !!(P && 'framebufferWidth' in P);
  const bl = rs.baseLayer || (inList ? P : null), L = inList ? null : P;
  // (fov: null where the layer has no fixedFoveation of its own (checked before the page set one: an assignment would make a
  // plain property that reads back as set); WebGPU's layer gets no depth from three.js, which draws into a depth array of its own)
  const layer = L ? { type: (L.constructor && L.constructor.name) || 'layer', w: L.textureWidth, h: L.textureHeight, arrayLength: L.textureArrayLength, fov: WGPU && !WB.fovSupported ? null : L.fixedFoveation, ignoreDepth: L.ignoreDepthValues,
    ...(WGPU ? { binding: WB.layers ? 'XRGPUBinding' : 'none', colorFormat: (WB.tex && WB.tex.format) || (WB.init && WB.init.colorFormat) || null, fovSupported: WB.fovSupported, depth: 'three.js\'s own, not given to the compositor' }
      : { asked: GLB.init }) }
    : bl ? Object.assign({ type: 'XRWebGLLayer', w: bl.framebufferWidth, h: bl.framebufferHeight, antialias: bl.antialias, fov: bl.fixedFoveation, ignoreDepth: bl.ignoreDepthValues }, inList ? { inLayers: true } : {}) : null;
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
    windows: M.wins.slice(-6), gl: glOut(), mv: mvInfo(), session: sessInfo(), fov: fovInfo(), preview: M.preview, ua: navigator.userAgent.slice(0, 160), ...(PROBE ? { probe: probeInfo() } : {}) };
}
// ---- foveation, every row: asked, three.js's own value, the session's layer now, and the page's set on the first XR frame (FV).
// The set waits for that frame: updateRenderState takes effect only then, so straight after setSession the session's layers are
// still the old ones (the fault of 14 December 2026, headset runs part 75: r128 and WebGPURenderer on WebGL 2 ran at 0, WebGPU
// unset). three.js's setFoveation first (r187's WebGLRenderer set its layer in setSession already; WebGPURenderer on WebGL 2 sets
// its _glProjLayer); where the layer still reads otherwise (r128 has no setFoveation; WebGPU's layer is not three.js's
// _glProjLayer), the layer's own fixedFoveation; only where the layer has the attribute (an assignment would make a plain
// property that reads back as set)
const FV = { done: false, tries: 0, atFrame: null, found: null, had: null, before: null, via: '', readBack: null };
function fovLate(s) {
  FV.tries++;
  const rs = s.renderState || {}, P = rs.layers && rs.layers.length ? projOf(rs.layers) : null, L0 = P || rs.baseLayer || null;
  if (!L0) { if (FV.tries >= 10) { FV.done = true; FV.via = 'no layer in the session\'s render state after 10 frames'; } return; }
  FV.done = true; FV.atFrame = FV.tries; FV.found = typeName(L0); FV.had = 'fixedFoveation' in L0; FV.before = FV.had ? L0.fixedFoveation : null;
  if (WGPU) WB.fovSupported = FV.had;
  if (!FV.had) { FV.via = 'none: the layer has no fixedFoveation'; return; }
  const off = () => !(Math.abs((L0.fixedFoveation == null ? -1 : L0.fixedFoveation) - FOV) < 1e-3);
  try {
    if (R.xr.setFoveation) R.xr.setFoveation(FOV);
    if (off()) { L0.fixedFoveation = FOV; FV.via = R.xr.setFoveation ? 'the layer (three.js\'s set did not reach it)' : 'the layer (r128 has no setFoveation)'; } else FV.via = 'three.js' + (Math.abs((FV.before == null ? -1 : FV.before) - FOV) < 1e-3 ? ' (already so from its setSession)' : '');
  } catch (e) { FV.via = 'refused: ' + pmsg(e); }
  FV.readBack = L0.fixedFoveation;
}
function fovInfo() {
  let get = null;
  try { get = R && R.xr && R.xr.getFoveation ? R.xr.getFoveation() : 'r128 has no getFoveation'; } catch (e) { get = pmsg(e); }
  const se = S.session ? sessInfo() : null;
  return { asked: FOV, threeGet: get === undefined ? 'undefined (no layer yet)' : get, layerNow: se && se.layer ? se.layer.fov : null, lateSet: FV };
}
// ---- every row, in a report: one frame's head (the viewer pose), eyes (the views), the page's camera after the render (user:
// both versions copy their XR camera's pose into it, the left eye) and three.js's cameras' group (getCamera(): r187's is the left
// eye too; r128's is moved between and behind the eyes for its culling union), in three.js's reference space. The plan's "head
// position" (the group moving about 4 cm, unverified): groupToLeftCm and groupToMidEyesCm on an r187 row against an r128 row.
// (r128's getCamera needs the page's camera and repeats what its render did this frame: the same values)
const HP = { want: false, got: null };
function headRead(frame) {
  HP.want = false;
  try {
    const ref = R.xr.getReferenceSpace(), vp = ref && frame.getViewerPose(ref);
    if (!vp) { HP.got = { err: 'no viewer pose' }; return; }
    const v3 = p => [p.x, p.y, p.z].map(x => Math.round(x * 10000) / 10000), cm = (a, b) => r2(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) * 100);
    const e = camera.matrixWorld.elements, user = v3({ x: e[12], y: e[13], z: e[14] }), viewer = v3(vp.transform.position), eyes = Array.from(vp.views).map(v => v3(v.transform.position));
    const mid = eyes.length > 1 ? eyes[0].map((x, i) => (x + eyes[1][i]) / 2) : null;
    let group = null, gerr = '';
    try { const c = NEW ? R.xr.getCamera() : R.xr.getCamera(camera), g = c && c.matrixWorld && c.matrixWorld.elements; if (g) group = v3({ x: g[12], y: g[13], z: g[14] }); } catch (e2) { gerr = pmsg(e2); }
    HP.got = { at: Date.now(), viewer, eyes, user, group, userToViewerCm: cm(user, viewer), userToLeftCm: eyes[0] ? cm(user, eyes[0]) : null, userToMidEyesCm: mid ? cm(user, mid) : null,
      groupToLeftCm: group && eyes[0] ? cm(group, eyes[0]) : null, groupToMidEyesCm: group && mid ? cm(group, mid) : null, groupToViewerCm: group ? cm(group, viewer) : null,
      eyesCm: eyes.length > 1 ? cm(eyes[0], eyes[1]) : null, viewerToMidEyesCm: mid ? cm(viewer, mid) : null, ...(gerr ? { groupErr: gerr } : {}) };
  } catch (e) { HP.got = { err: pmsg(e) }; }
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
  if (PROBE) lines.push(probeLine());
  if (QUAD) quadFoot(lines);
  const c = label(lines.join('\n'), 512, 256, 20);
  panel.canvas.getContext('2d').drawImage(c, 0, 0);
  panel.tex.needsUpdate = true;
  $('out').textContent = JSON.stringify(info(), null, 1);
}

// ------------------------------------------------------------------ the loop --
function loop(t, frame) {
  const a = performance.now();
  if (PROBE && frame) PR.loops++;   // (a probe: the XR frames three.js got as far as drawing)
  if (!R.xr.isPresenting) group.rotation.y = 0;
  spin.forEach((m, i) => { m.rotation.y = t * 0.0004 * (i + 1); m.rotation.x = t * 0.00025; });
  if (R.xr.isPresenting && !S.placed && frame) place(frame);
  if (QHZ && R.xr.isPresenting) quadTick(t);
  if (DNULL && R.xr.isPresenting && frame) ownDepth(frame);   // (before three.js draws, as occlusion.js reads it)
  // (the headless test's hook only, tools/bench/multiview-test.mjs: headless Chromium's WebGPU canvas cannot always make its
  // swap chain's image (SwiftShader), and the device is lost with it, so its r=webgpu runs draw no page preview; no page on
  // a headset has MV_TEST, and the XR frames never draw to the canvas)
  if (WGPU && !R.xr.isPresenting && window.MV_TEST && window.MV_TEST.noPreview) { M.preview = { calls: 0, tris: 0, renderMs: 0, objects, skipped: 'test hook' }; return; }
  if (TWO) TW.phase = 1;
  R.render(scene, camera);
  if (TWO) TW.phase = 0;
  M.F.render = performance.now() - a;
  const I = R.info && R.info.render;
  M.F.calls = I ? (NODE ? I.drawCalls : I.calls) : 0;
  tsAsk();
  M.F.tris = I ? I.triangles : 0;
  // (the loading card's second render: after the scene's figures are read, so the windows keep the scene's own)
  if (TWO && R.xr.isPresenting && frame && TW.placed) twoRender();
  if (R.xr.isPresenting && !S.rt) {
    const rt = (R.xr._xrRenderTarget) || (R.getRenderTarget && R.getRenderTarget());
    if (rt) S.rt = { w: rt.width, h: rt.height, samples: rt.samples, multiview: !!rt.multiview, depth: rt.depth };
  }
  if (!R.xr.isPresenting) M.preview = { calls: M.F.calls, tris: M.F.tris, renderMs: r2(M.F.render), objects };
  if (QUAD) quadStep(frame);   // (after three.js's frame, as our Sharp text's step after the story's)
  // (a report: one frame's head and eyes; a probe row's report: the GL flags at the end of each of its 20 frames)
  if (HP.want && frame && R.xr.isPresenting) headRead(frame);
  if (GD.left > 0 && frame && R.xr.isPresenting) { GD.got.push(glDrain('report: a frame of its 20')); GD.left--; }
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
  if (TWO) twoPlace();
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
// (what follows a granted session has a time limit: our quads' reference space, three.js's setSession, and the end of a session
// that could not be set up; one that never answers is the finding (a probe holds with it), and the page never stays 'asking'.
// requestSession itself has none: the headset may be showing a permission prompt. MV_TEST.stallMs: the headless test's only)
const STALL_MS = (window.MV_TEST && window.MV_TEST.stallMs) || 15000;
const within = (p, what) => new Promise((ok, no) => {
  const to = setTimeout(() => { const e = new Error(what + ' gave no answer in ' + STALL_MS / 1000 + ' s'); e.name = 'TimeoutError'; no(e); }, STALL_MS);
  Promise.resolve(p).then(v => { clearTimeout(to); ok(v); }, err => { clearTimeout(to); no(err); });
});
async function enter(e) {
  if (S.session || S.asking || !S.ready || S.refused) return;
  S.press.n++; S.press.trusted = !!(e && e.isTrusted); S.press.err = ''; S.asking = true;
  let s = null;
  try {
    // (r=webgpu: the webgpu feature required, as r187's XRManager.js 739-746 wants it (it throws without), layers among the
    // optional ones as three.js's VRButton asks; local-floor, hand-tracking and anchors as the other variants)
    s = await navigator.xr.requestSession('immersive-' + MODE, WGPU ? { requiredFeatures: ['webgpu'], optionalFeatures: FEATS } : DASK ? { optionalFeatures: FEATS, depthSensing: DEPTH_INIT } : { optionalFeatures: FEATS });
    wrapRaf(s);
    if (PROBE) probeSession(s);
    if (QLAYERS) await within(quadPrep(s), 'the quads\' reference space (requestReferenceSpace local)');
    s.addEventListener('end', () => { S.session = null; S.placed = false; S.rt = null; M.win = null; M.prevT = 0; if (M.glOn) { M.glOn.undo(); M.glOn = null; } R.setClearColor(0x202020, 1);
      Object.assign(FV, { done: false, tries: 0 }); DN.b = null; HP.want = false; GD.left = 0; if (TW.card) { TW.card.visible = false; TW.placed = false; } });
    if (MODE === 'ar') R.setClearColor(0x000000, 0);
    await within(R.xr.setSession(s), 'three.js\'s setSession');
    if (PROBE) PR.setSession = { ok: true, at: Date.now() };
    if (WGPU) {
      const why = wgpuCheck(s);
      if (why) { const s2 = s; s = null; refuse(why); try { await within(s2.end(), 'session.end()'); } catch (e2) { /* gone already, or no answer */ } return; }
      // (the first resolve may still hold a page-preview frame's passes: dropped, only where a preview was drawn)
      M.ts.skip = M.preview && !M.preview.skipped && M.preview.calls > 0 ? 1 : 0;
    }
    // (foveation: set on the first XR frame, when the session's render state holds three.js's layer (fovLate, FV); r187's WebGPU
    // path sets none on its layer, XRManager.js 759-795, and WebGPURenderer on WebGL 2 sets it before its layer exists)
    if (HZ && typeof s.updateTargetFrameRate === 'function' && s.supportedFrameRates && Array.from(s.supportedFrameRates).includes(HZ)) s.updateTargetFrameRate(HZ).catch(() => {});
    M.wins = []; M.nw = 0; M.win = null; M.prevT = 0;
    S.session = s;
  } catch (err) {
    S.press.err = String((err && err.message) || err).slice(0, 200);
    // (r=webgpu: a session the headset would not give with the webgpu feature (NotSupportedError), or one three.js could not
    // set up, is the finding itself; any other refusal of the request (NotAllowedError: no person's press, a prompt dismissed;
    // SecurityError; InvalidStateError) may be tried again by the next press, its words kept in press.err)
    if (WGPU && (s || (err && err.name === 'NotSupportedError'))) refuse((s ? 'three.js could not set up the WebGPU session: ' : 'the headset gave no session with the webgpu feature: ') + ((err && err.name) || 'Error') + ': ' + S.press.err);
    // (a probe: a session three.js could not set up (the finding: kept, the page held), or a request the headset refused for
    // what it asked (NotSupportedError, TypeError); a refusal for want of a press may be tried again, as above)
    if (PROBE && (s || (err && /^(NotSupportedError|TypeError)$/.test(err.name)))) probeFail(s, err);
    // (a session that began but could not be set up is ended, or every later press finds it "already active"; the first
    // such fault is kept, with where it was thrown, since a later press overwrites err)
    if (s) { if (!S.press.first) S.press.first = (S.press.err + ' @ ' + String((err && err.stack) || '').split('\n').slice(1, 3).join(' | ')).slice(0, 400); try { await within(s.end(), 'session.end()'); } catch (e2) { /* gone already, or no answer */ } }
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
    case 'report': {
      // (as a measure, never inside a GL-counting window, whose wrapped calls would count the report's own; and none begins while
      // the report reads: a frame's head, on a probe row 20 frames' GL flags, the parallel-compile check. A window that does not
      // end in time is said and the report goes on)
      const g0 = Date.now();
      while (M.glOn && S.session && Date.now() - g0 < WIN + 5000) await sleep(100);
      const glOpen = !!M.glOn, guard = acc(M.prevT);
      M.colls.add(guard);
      try {
        if (S.session) { HP.want = true; const h0 = Date.now(); while (HP.want && S.session && Date.now() - h0 < 2000) await sleep(20); HP.want = false; }
        const frames = PROBE && S.session ? await glFrames(20) : null;
        await parallelCheck();
        return Object.assign({ release: 'mvtest ' + SHORT, xr: S.session ? MODE : '', hz: S.session ? S.session.frameRate : null, story: 'mvtest', mode: SHORT }, info(),
          { programs: progs(), ext: extOut(), glErr: glErrOut('report', frames), head: S.session ? HP.got : null }, glOpen ? { glWindowOpen: 'a GL-counting window did not end: this report\'s reads were counted in it' } : {});
      } finally { M.colls.delete(guard); }
    }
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
      const a = acc(M.prevT), from = Date.now();
      M.colls.add(a);
      const stop = Date.now() + sec * 1000 + 20000;
      while (a.last - a.t0 < sec * 1000 && Date.now() < stop && S.session && !RL.stop) await sleep(100);
      M.colls.delete(a);
      const to = Date.now();
      if (a.last - a.t0 < sec * 1000) throw new Error('the session ended or stalled while measuring');
      // (span: the collected frames on the headset's clock (Date.now, logcat's -v epoch), for the helper's vrapi from= to= job=)
      return Object.assign({ story: 'mvtest', key: SHORT }, stats(a), { span: { from, to }, glCountedFrames: a.glFrames, glWindow: glOut(), mv: mvInfo(), ...(WGPU ? { webgpu: wgpuInfo() } : {}), notes: NOTES, session: sessInfo(), fov: fovInfo(), objects, timerStepMs: TSTEP, label: LABEL,
        programs: progs(), ext: extOut(), glErr: glErrOut('measure'), ...(PROBE ? { probe: probeInfo() } : {}) });   // (the GL errors: drained once its frames are collected)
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
  if ((LAYER === 'base' || HIDEPROJ) && window.XRWebGLBinding && 'createProjectionLayer' in XRWebGLBinding.prototype) {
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
  extRead();   // (every row: the context's extensions, once, before any session)
  R.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  R.setClearColor(0x202020, 1);
  R.xr.enabled = true;
  R.xr.setReferenceSpaceType('local-floor');
  if (R.xr.setFoveation) R.xr.setFoveation(FOV);
  if (SCALE && FS !== 1 && R.xr.setFramebufferScaleFactor) R.xr.setFramebufferScaleFactor(FS);   // (probe=scale with fs: r187 gives it to createProjectionLayer as scaleFactor)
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
