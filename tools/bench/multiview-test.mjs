// The multiview experiment's page (bench/exp/multiview/mv.html) headless: each variant loads, builds its scene, draws a
// page frame without console errors and reports its draw calls; then a pretend headset (a fake navigator.xr with an
// XRWebGLLayer and, where asked, an XRWebGLBinding whose projection layer is a texture array, as Quest Browser gives one)
// runs XR frames, and the page's own windows, GL counts and multiview evidence are printed. Not a suite: a check for the
// experiment only. SwiftShader offers OVR_multiview2 without the multisampled call three.js r187 always uses for multiview
// (framebufferTextureMultisampleMultiviewOVR, even with no samples): the pretend headset adds a single-sample stand-in, so
// the multiview path runs here, but whether Quest Browser's OVR_multiview2 has the real call only the Quest can say
// (the page reports it as msMethodOnOVR, measured before any stand-in only on a real device). With --relay it also starts a loopback relay with --bench and a password, and runs the
// page's bench channel end to end (report, measure, set name=go) as the headset 'mvtest01'.
// r=webgpu (14 December 2026): Chromium starts with --enable-unsafe-webgpu, so the page has real WebGPU (SwiftShader's
// adapter, in compatibility mode: no MSAA); headless has no XRGPUBinding, so the page must refuse in words. A pretend
// XRGPUBinding (a texture array of 2 made on three.js's own GPUDevice, a view descriptor an eye) then runs the WebGPU XR
// path, and the page's record must show the WebGPU backend and the binding used; with ts=1 the GPU's timestamps. Whether
// Quest Browser's real binding behaves so only the Quest can say.
// The probes (probe=, slice 0 of the three.js move, 14 December 2026): each value on a plain pretend headset (where software GL has
// no quads, view scale or depth: the probe says so) and on pretend ones that offer them (quadfake, vscale, depthfake, a depth
// throw after 300 calls, strict: the Layers spec's refusals, after which the page holds with the finding; stallSpace: a reference
// space that never comes, which the page's time limit turns into the finding); every variant's report (taken while frames come,
// as on a headset) must list the extensions, those three.js asked for, the GL errors drained after its frames, the foveation and,
// in a session, the head; a probe row's report also 20 frames' GL flags, one read a frame.
//   node tools/bench/multiview-test.mjs [--relay] [--only gl|webgpu|probe] [--grep <text>]
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import { serve, freePort } from '../lib/serve.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');

// the pretend headset: page side, installed before the page's scripts (proj: offer XRWebGLBinding.createProjectionLayer)
// (deny: the first n requests for a webgpu session refused with NotAllowedError, as a browser does without a person's press;
// inject: one WebGPU validation error made on three.js's device during the session, as a failed pipeline on a headset would be)
// (the probes, slice 0 of the three.js move: strict: updateRenderState refuses layers in a session without the 'layers' feature
// and a baseLayer in one with it, as the WebXR Layers spec has it; quadfake: createQuadLayer and getSubImage, each quad a texture
// of its own; vscale: requestViewportScale on the views, which the pretend getViewSubImage honours; depthfake: gpu-optimized depth,
// getDepthInformation answering a texture array; depthThrow: n, its call after the n-th throws InvalidStateError, as after a sleep)
const FAKE = ({ proj, gpubind, nogpu, nowebgpu, deny, inject, strict, quadfake, vscale, depthfake, depthThrow, stallSpace }) => {
  const F = window.__fx = { time: 0, session: null, made: [], inject: !!inject, denied: 0 };
  // (headless Chromium's WebGPU canvas cannot always make its swap chain's image ("Could not find SharedImageBackingFactory
  // ... WebgpuSwapChainTexture"), and the device is lost with it, 14 December 2026, now and then for the same page: so r=webgpu
  // runs here draw no page preview, through the page's test hook; the XR frames draw into the binding's textures only)
  window.MV_TEST = { noPreview: true };
  // (stallSpace: the quads' 'local' space never answers; the page's time limit cut to 1.5 s for the test)
  if (stallSpace) window.MV_TEST.stallMs = 1500;
  const id = () => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
  const tr = (x, y, z) => { const m = id(); m[12] = x; m[13] = y; m[14] = z; return m; };
  const rt = (x, y, z) => ({ position: { x, y, z, w: 1 }, orientation: { x: 0, y: 0, z: 0, w: 1 }, matrix: tr(x, y, z), inverse: { matrix: tr(-x, -y, -z) } });
  const persp = (fov, a, n, f) => { const t = 1 / Math.tan(fov * Math.PI / 360), m = new Float32Array(16); m[0] = t / a; m[5] = t; m[10] = (f + n) / (n - f); m[11] = -1; m[14] = 2 * f * n / (n - f); return m; };
  class Session extends EventTarget {
    constructor(mode, feats) {
      super(); this.mode = mode; this.enabledFeatures = feats; this.renderState = { baseLayer: null, layers: [] }; this.cbs = new Map(); this.n = 0;
      this.inputSources = []; this.frameRate = 120; this.supportedFrameRates = new Float32Array([72, 90, 120]); this.environmentBlendMode = mode === 'immersive-ar' ? 'alpha-blend' : 'opaque';
    }
    updateRenderState(o) {
      if (strict && o && o.layers && !this.enabledFeatures.includes('layers')) throw new DOMException('layers need the layers feature', 'NotSupportedError');
      if (strict && o && o.baseLayer && this.enabledFeatures.includes('layers')) throw new DOMException('a baseLayer in a session with the layers feature', 'NotSupportedError');
      Object.assign(this.renderState, o);
    }
    updateTargetFrameRate(r) { this.frameRate = r; return Promise.resolve(); }
    async requestReferenceSpace(type) { if (stallSpace && type === 'local') return new Promise(() => {}); return { type, getOffsetReferenceSpace() { return this; }, addEventListener() {}, removeEventListener() {} }; }
    requestAnimationFrame(cb) { const k = ++this.n; this.cbs.set(k, cb); return k; }
    cancelAnimationFrame(k) { this.cbs.delete(k); }
    async end() { this.dispatchEvent(new Event('end')); }
  }
  window.XRSession = Session;
  WebGL2RenderingContext.prototype.makeXRCompatible = function () { return Promise.resolve(); };
  // (test only: three.js r187 attaches the views with framebufferTextureMultisampleMultiviewOVR on OVR_multiview2 even with
  // no samples, a call SwiftShader's OVR_multiview2 lacks; a stand-in passes it on to the single-sample call)
  const ge = WebGL2RenderingContext.prototype.getExtension;
  WebGL2RenderingContext.prototype.getExtension = function (name) {
    const x = ge.call(this, name);
    if (x && name === 'OVR_multiview2' && typeof x.framebufferTextureMultisampleMultiviewOVR !== 'function') {
      x.framebufferTextureMultisampleMultiviewOVR = function (t, a, tex, lv, samples, base, n) { return x.framebufferTextureMultiviewOVR(t, a, tex, lv, base, n); };
      F.shim = true;
    }
    return x;
  };
  window.XRWebGLLayer = class { constructor(s, gl, init) { this.framebufferWidth = gl.drawingBufferWidth; this.framebufferHeight = gl.drawingBufferHeight; this.framebuffer = null; this.antialias = !!(init && init.antialias); this.fixedFoveation = 0; this.ignoreDepthValues = false; F.made.push('XRWebGLLayer'); }
    getViewport(v) { const w = this.framebufferWidth / 2; return { x: v.eye === 'left' ? 0 : w, y: 0, width: w, height: this.framebufferHeight }; } };
  if (proj) {
    window.XRProjectionLayer = class XRProjectionLayer {};
    window.XRWebGLBinding = class {
      constructor(s, gl) { this.gl = gl; }
      createProjectionLayer(init) {
        const gl = this.gl, arr = init.textureType === 'texture-array', w = 640, h = 360, L = new window.XRProjectionLayer();
        Object.assign(L, { textureWidth: arr ? w : 2 * w, textureHeight: h, textureArrayLength: arr ? 2 : 1, ignoreDepthValues: false, fixedFoveation: 0, arr, w, h });
        const make = (fmt, ifmt, type) => { const t = gl.createTexture(); const tgt = arr ? gl.TEXTURE_2D_ARRAY : gl.TEXTURE_2D; gl.bindTexture(tgt, t);
          if (arr) gl.texStorage3D(tgt, 1, ifmt, w, h, 2); else gl.texStorage2D(tgt, 1, ifmt, 2 * w, h); gl.bindTexture(tgt, null); return t; };
        L.color = make(gl.RGBA, gl.RGBA8, gl.UNSIGNED_BYTE);
        L.depth = init.depthFormat ? make(gl.DEPTH_COMPONENT, init.depthFormat, gl.UNSIGNED_INT) : null;
        F.made.push('projection ' + (arr ? 'texture-array' : 'texture'));
        F.layer = L;
        return L;
      }
      getViewSubImage(L, view) { const i = view.eye === 'right' ? 1 : 0, k = view.vs || 1; return { colorTexture: L.color, depthStencilTexture: L.depth, imageIndex: L.arr ? i : 0,
        viewport: L.arr ? { x: 0, y: 0, width: Math.round(L.w * k), height: Math.round(L.h * k) } : { x: i * L.w, y: 0, width: Math.round(L.w * k), height: Math.round(L.h * k) } }; }
      // (three.js r187 also asks for foveation and the depth information; neither is needed here)
    };
    if (!window.XRRigidTransform) window.XRRigidTransform = class XRRigidTransform { constructor(p, o) { this.position = p; this.orientation = o; } };
    if (quadfake) {
      window.XRQuadLayer = class XRQuadLayer {};
      XRWebGLBinding.prototype.createQuadLayer = function (init) {
        const gl = this.gl, was = gl.getParameter(gl.TEXTURE_BINDING_2D), t = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, init.viewPixelWidth, init.viewPixelHeight); gl.bindTexture(gl.TEXTURE_2D, was);
        const L = Object.assign(new window.XRQuadLayer(), { tex: t, w: init.viewPixelWidth, h: init.viewPixelHeight, space: init.space, layout: init.layout, colorFormat: init.colorFormat, transform: null, width: 1, height: 1, needsRedraw: false, gl });
        (F.quads = F.quads || []).push(L); F.made.push('quad ' + L.w + 'x' + L.h);
        return L;
      };
      // (as a browser: a quad's sub-image only once the session's layers hold it)
      XRWebGLBinding.prototype.getSubImage = function (L) {
        if (!F.session || !Array.from(F.session.renderState.layers || []).includes(L)) throw new DOMException('the layer is not in the session\'s layers', 'InvalidStateError');
        return { colorTexture: L.tex, viewport: { x: 0, y: 0, width: L.w, height: L.h } };
      };
      // what each quad's texture holds: pixels written
      F.quadPixels = () => (F.quads || []).map(L => { const gl = L.gl, fb = gl.createFramebuffer(), was = gl.getParameter(gl.FRAMEBUFFER_BINDING); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, L.tex, 0);
        const px = new Uint8Array(L.w * L.h * 4); gl.readPixels(0, 0, L.w, L.h, gl.RGBA, gl.UNSIGNED_BYTE, px); let lit = 0; for (let k = 3; k < px.length; k += 4) if (px[k] > 0) lit++;
        gl.bindFramebuffer(gl.FRAMEBUFFER, was); gl.deleteFramebuffer(fb); return lit; });
    }
    if (depthfake) {
      XRWebGLBinding.prototype.getDepthInformation = function (view) {
        F.depthCalls = (F.depthCalls || 0) + 1;
        if (depthThrow && F.depthCalls > depthThrow) throw new DOMException('depth sensing is not running', 'InvalidStateError');
        if (!F.depthTex) {
          const gl = this.gl, was = gl.getParameter(gl.TEXTURE_BINDING_2D_ARRAY), t = gl.createTexture();
          gl.bindTexture(gl.TEXTURE_2D_ARRAY, t); gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 1, gl.R8, 160, 90, 2);
          gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
          gl.bindTexture(gl.TEXTURE_2D_ARRAY, was); F.depthTex = t;
        }
        return { texture: F.depthTex, textureType: 'texture-array', imageIndex: view.eye === 'right' ? 1 : 0, width: 160, height: 90, isValid: true, depthNear: 0.1, depthFar: 20, rawValueToMeters: 0.001 };
      };
    }
  }
  // (r=webgpu: no WebGPU at all, so three.js falls back to WebGL 2 by itself)
  if (nogpu) Object.defineProperty(Navigator.prototype, 'gpu', { configurable: true, get: () => undefined });
  // the pretend XRGPUBinding: a projection layer that is a texture array of 2 on three.js's own device, one view an eye
  if (gpubind) {
    window.XRGPUBinding = class XRGPUBinding {
      constructor(s, device) { this.device = device; F.gpuDevice = device; }
      getPreferredColorFormat() { return navigator.gpu.getPreferredCanvasFormat(); }
      createProjectionLayer(init) {
        const w = 640, h = 360, L = new window.XRProjectionLayer();
        const t = this.device.createTexture({ size: [w, h, 2], format: init.colorFormat, usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_SRC });
        Object.assign(L, { textureWidth: w, textureHeight: h, textureArrayLength: 2, ignoreDepthValues: true, fixedFoveation: 0, tex: t, w, h, fmt: init.colorFormat });
        F.made.push('XRGPUBinding projection ' + init.colorFormat);
        F.gpuLayer = L;
        return L;
      }
      getViewSubImage(L, view) { const i = view.eye === 'right' ? 1 : 0; return { colorTexture: L.tex, viewport: { x: 0, y: 0, width: L.w, height: L.h }, getViewDescriptor: () => ({ dimension: '2d', baseArrayLayer: i, arrayLayerCount: 1 }) }; }
    };
    if (!window.XRProjectionLayer) window.XRProjectionLayer = class XRProjectionLayer {};
    // what each eye's layer of the texture array holds: pixels drawn
    F.gpuPixels = async () => {
      const L = F.gpuLayer, d = F.gpuDevice; if (!L || !d) return null;
      const out = [];
      for (let i = 0; i < 2; i++) {
        const buf = d.createBuffer({ size: L.w * L.h * 4, usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ }), enc = d.createCommandEncoder();
        enc.copyTextureToBuffer({ texture: L.tex, origin: [0, 0, i] }, { buffer: buf, bytesPerRow: L.w * 4 }, [L.w, L.h, 1]);
        d.queue.submit([enc.finish()]);
        await buf.mapAsync(GPUMapMode.READ);
        const px = new Uint8Array(buf.getMappedRange());
        let lit = 0; for (let k = 0; k < px.length; k += 4) if (px[k] + px[k + 1] + px[k + 2] > 30) lit++;
        out.push(lit); buf.unmap(); buf.destroy();
      }
      return out;
    };
  }
  const views = [-0.032, 0.032].map((x, i) => ({ eye: i ? 'right' : 'left', projectionMatrix: persp(90, 640 / 360, 0.05, 100), transform: rt(x, 1.6, 0) }));
  if (vscale) for (const v of views) v.requestViewportScale = function (k) { this.vs = Math.max(0.1, Math.min(1, k)); };
  F.frame = () => ({ session: F.session, getViewerPose: () => ({ transform: rt(0, 1.6, 0), views }), getPose: () => null });
  // (a throw in a frame callback is reported as a browser does (an uncaught error), not thrown into the test's own call)
  F.step = (n, dt) => { for (let i = 0; i < n; i++) { F.time += dt || 1000 / 120; const cbs = [...F.session.cbs.values()]; F.session.cbs.clear(); const fr = F.frame(); for (const cb of cbs) { try { cb(F.time, fr); } catch (e) { window.reportError(e); } } } };
  // what the projection layer's texture array holds: pixels drawn in each view (multiview draws both at once)
  F.layerPixels = () => {
    const L = F.layer; if (!L) return null;
    const gl = L.glRef || document.querySelector('canvas').getContext('webgl2'), fb = gl.createFramebuffer(), out = [];
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    for (let i = 0; i < (L.arr ? 2 : 1); i++) {
      if (L.arr) gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, L.color, 0, i); else gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, L.color, 0);
      const px = new Uint8Array(L.textureWidth * L.h * 4); gl.readPixels(0, 0, L.textureWidth, L.h, gl.RGBA, gl.UNSIGNED_BYTE, px);
      let lit = 0; for (let k = 0; k < px.length; k += 4) if (px[k] + px[k + 1] + px[k + 2] > 30) lit++;
      out.push(lit);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(fb);
    return out;
  };
  Object.defineProperty(navigator, 'xr', { configurable: true, value: {
    isSessionSupported: async () => true, addEventListener() {}, removeEventListener() {},
    requestSession: async (mode, init) => {
      const req = (init && init.requiredFeatures) || [];
      // (a headset without WebGPU in WebXR, or one told to refuse it: a required webgpu refused as a browser would)
      if (req.includes('webgpu') && (nowebgpu || !window.XRGPUBinding)) throw new DOMException('The webgpu feature is not supported', 'NotSupportedError');
      if (deny && F.denied < deny) { F.denied++; throw new DOMException('The requested session requires user activation', 'NotAllowedError'); }
      const s = new Session(mode, ['viewer', 'local', ...req, ...((init && init.optionalFeatures) || []).filter(f => f !== 'hand-tracking')]); F.session = s;
      if (depthfake && init && init.depthSensing && s.enabledFeatures.includes('depth-sensing')) { s.depthUsage = 'gpu-optimized'; s.depthDataFormat = 'unsigned-short'; }
      return s;
    } } });
};

// (--enable-unsafe-webgpu: real WebGPU on SwiftShader, for r=webgpu; the WebGL variants are untouched by it)
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-webgpu'] });
const arg = k => (i => (i > 0 ? process.argv[i + 1] : ''))(process.argv.indexOf(k));
const ONLY = arg('--only'), PICK = arg('--grep');   // (--grep <text>: only the cases whose address options and pretend headset name it)
const VERBOSE = process.argv.includes('--verbose');   // (every console line of the variants' pages)
const picked = (q, fx) => !PICK || (q + ' ' + JSON.stringify(fx)).includes(PICK);
let bad = 0;
const say = (ok, line) => { if (!ok) bad++; console.log((ok ? 'ok   ' : 'FAIL ') + line); };

async function variant(base, q, fx, expect) {
  if (!picked(q, fx)) return null;
  const ctx = await browser.newContext({ viewport: { width: 800, height: 600 } });
  await ctx.addInitScript(FAKE, typeof fx === 'object' ? fx : { proj: fx });
  const page = await ctx.newPage(), errs = [];
  const t0 = Date.now(), vlog = m => { if (VERBOSE) console.log('  ' + ((Date.now() - t0) / 1000).toFixed(1) + ' ' + m); };
  page.on('console', m => { vlog('[' + m.type() + '] ' + m.text().slice(0, 300)); if (m.type() === 'error') errs.push(m.text().slice(0, 200)); });
  page.on('pageerror', e => errs.push(String(e.message).slice(0, 200)));
  await page.goto(base + 'bench/exp/multiview/mv.html?' + q + '&win=1000');
  await page.waitForFunction(() => window.MV && window.MV.state().phase !== 'loading', null, { timeout: 120000 });
  await page.waitForFunction(() => window.MV.info().preview, null, { timeout: 60000 });
  const pre = await page.evaluate(() => window.MV.info());
  vlog('preview drawn');
  // into the pretend session with a real click (the button is #benchEnter, as the adb helper presses it)
  await page.click('#benchEnter');
  await page.waitForFunction(() => window.MV.state().xr, null, { timeout: 30000 });
  vlog('in the session');
  // (three.js r187's WebGPURenderer starts its XR loop after an await: a few frames first)
  const xr = await page.evaluate(async () => {
    const F = window.__fx; F.step(5); await new Promise(r => setTimeout(r, 50));
    for (let k = 0; k < 4; k++) { F.step(125); await new Promise(r => setTimeout(r, 10)); }
    // (r=webgpu: the timestamps resolve a while after their frames: a little time, then a few more frames for the window)
    // (frames in small batches with real time between them, so a resolve can land inside a window as on a headset)
    if (F.gpuPixels) for (let k = 0; k < 30; k++) { F.step(10); await new Promise(r => setTimeout(r, 40)); }
    // (inject: an invalid buffer on three.js's own device, an uncaptured validation error; then a few more frames)
    if (F.inject && F.gpuDevice) { F.gpuDevice.createBuffer({ size: 4, usage: 0 }); await new Promise(r => setTimeout(r, 300)); for (let k = 0; k < 15; k++) { F.step(10); await new Promise(r => setTimeout(r, 40)); } }
    // (a report as the bench asks it, frames coming meanwhile as on a headset: every row's extensions, programs and the GL errors
    // drained after the frames; a frame's head; on a probe row 20 frames' GL flags)
    const tick = setInterval(() => F.step(1), 8);
    let rep;
    try { rep = await window.MV.step({ cmd: 'report' }); } finally { clearInterval(tick); }
    return { info: window.MV.info(), made: F.made, px: F.gpuPixels ? await F.gpuPixels() : F.layerPixels(), shim: !!F.shim, rep, quads: F.quadPixels ? F.quadPixels() : null };
  });
  const I = xr.info, w = I.windows[I.windows.length - 1] || {}, mv = I.mv, objs = pre.objects;
  const line = `${q}: r${I.three}, ${objs} objects; page frame ${pre.preview.calls} draws ${pre.preview.tris} tris; XR ${xr.made.join(', ')}; ` +
    `window ${w.n} frames, draws ${w.calls}, tris ${w.tri}, js ${w.js} ms, render ${w.render} ms${w.gpu ? ', GPU ' + JSON.stringify(w.gpu) : ''}; GL a frame ${typeof I.gl === 'string' ? I.gl : I.gl ? I.gl.total + ' (draw ' + I.gl.draw + ', uniform ' + I.gl.uniform + ', viewport ' + I.gl.viewport + ')' : 'none'}; ` +
    (I.webgpu ? `webgpu ${I.webgpu.active ? 'ACTIVE' : 'NOT ACTIVE'} (errors ${I.webgpu.errors}${I.webgpu.firstError ? ' "' + I.webgpu.firstError.slice(0, 80) + '"' : ''}, lost ${JSON.stringify(I.webgpu.lost)}, backend ${I.webgpu.backend}, feature ${I.webgpu.sessionFeature}, binding ${I.webgpu.bindingUsed}, texture ${JSON.stringify(I.webgpu.texture)}, samples ${I.webgpu.samples}, compatibility ${I.webgpu.compatibilityMode}, timestamps ${JSON.stringify(I.webgpu.ts)}); ` : '') +
    (typeof mv === 'string' ? `multiview ${mv}; ` : `multiview ${mv.active ? 'ACTIVE' : 'off'} (renderer ${mv.rendererSays}, attach ${JSON.stringify(mv.attachCalls)}, shaders ${mv.mvShaders}/${mv.shaders}, supported ${mv.supported.join(' ') || 'none'}, MS call on OVR ${mv.msMethodOnOVR}${xr.shim ? ' (the test\'s stand-in)' : ''}); `) +
    `context aa ${I.contextAA}; layer ${I.session && I.session.layer ? I.session.layer.type + ' ' + I.session.layer.w + 'x' + I.session.layer.h + ' x' + (I.session.layer.arrayLength || 1) + ' fov ' + I.session.layer.fov + ' ignoreDepth ' + I.session.layer.ignoreDepth + ' ' + JSON.stringify(I.session.layer.asked || I.session.layer.colorFormat) : '?'}; target ${JSON.stringify(I.session && I.session.target)}; lit pixels ${JSON.stringify(xr.px)}; ` +
    `ext ${typeof xr.rep.ext === 'string' ? xr.rep.ext : xr.rep.ext ? Object.keys(xr.rep.ext.want).filter(k => xr.rep.ext.want[k]).join(' ') + ' (' + xr.rep.ext.all.length + ' in all, MAX_SAMPLES ' + xr.rep.ext.maxSamples + ')' : 'none'}; ` +
    `GL errors ${typeof xr.rep.glErr === 'string' ? xr.rep.glErr : JSON.stringify(xr.rep.glErr && xr.rep.glErr.now) + (xr.rep.glErr && xr.rep.glErr.frames ? ' (a read a frame: ' + xr.rep.glErr.frames.withError + ' of ' + xr.rep.glErr.frames.frames + ' frames ' + JSON.stringify(xr.rep.glErr.frames.codes) + ')' : '')}; programs ${xr.rep.programs}; ` +
    `parallel compile ${xr.rep.ext && xr.rep.ext.parallel ? JSON.stringify(xr.rep.ext.parallel) : 'n/a'}; fov ${xr.rep.fov ? xr.rep.fov.layerNow + ' (' + xr.rep.fov.lateSet.via + ', frame ' + xr.rep.fov.lateSet.atFrame + ')' : '?'}; ` +
    `head ${xr.rep.head ? (xr.rep.head.err || 'camera to the left eye ' + xr.rep.head.userToLeftCm + ' cm; group to the left eye ' + xr.rep.head.groupToLeftCm + ' cm, to between the eyes ' + xr.rep.head.groupToMidEyesCm + ' cm; eyes ' + xr.rep.head.eyesCm + ' cm apart') : 'none'}; ` +
    (I.probe ? `probe ${probeLine(I.probe)}; ` : '') +
    `errors ${errs.length ? [...new Set(errs)].map(m => m + (errs.filter(x => x === m).length > 1 ? ' (x' + errs.filter(x => x === m).length + ')' : '')).join(' | ') : 'none'}`;
  const ok = all(shape(xr.rep), expect(I, pre, errs, xr));
  say(ok === true, line + (ok === true ? '' : ' -> ' + ok));
  await ctx.close();
  return I;
}

// r=webgpu where it cannot run: the page must hold with the refusal in words (phase held, Enter off, no window measured)
async function refusal(base, q, fx, want, press) {
  if (!picked(q, fx)) return;
  const ctx = await browser.newContext({ viewport: { width: 800, height: 600 } });
  await ctx.addInitScript(FAKE, fx);
  const page = await ctx.newPage(), errs = [];
  page.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 200)); });
  page.on('pageerror', e => errs.push(String(e.message).slice(0, 200)));
  await page.goto(base + 'bench/exp/multiview/mv.html?' + q + '&win=1000');
  await page.waitForFunction(() => window.MV && window.MV.state().phase !== 'loading', null, { timeout: 120000 });
  if (press) { await page.click('#benchEnter'); await page.waitForFunction(() => window.MV.info().webgpu && window.MV.info().webgpu.refused, null, { timeout: 30000 }).catch(() => {}); }
  const r = await page.evaluate(() => { const F = window.__fx; if (F.session) F.step(50); return { st: window.MV.state(), info: window.MV.info(), dis: document.getElementById('benchEnter').disabled, what: document.getElementById('what').textContent }; });
  const W = r.info.webgpu || {}, why = W.refused || '';
  const ok = errs.length ? 'console errors' : r.st.phase !== 'held' ? 'phase ' + r.st.phase : !r.dis ? 'Enter still offered' : !want.test(why) ? 'the refusal does not say ' + want : r.info.windows.length ? 'a window was measured' : r.st.xr ? 'still in a session' : true;
  say(ok === true, `${q} (${Object.keys(fx).filter(k => fx[k]).join(', ') || 'plain'}): ${r.st.phase}, backend ${W.backend}, navigator.gpu ${W.navigatorGpu}, XRGPUBinding ${W.xrGpuBinding}: "${why}"` + (errs.length ? ' errors ' + errs.join(' | ') : '') + (ok === true ? '' : ' -> ' + ok));
  await ctx.close();
}

// a press refused with NotAllowedError: the page not refused, still offering Enter; the next press enters on WebGPU
async function retry(base, q, fx) {
  if (!picked(q, fx)) return;
  const ctx = await browser.newContext({ viewport: { width: 800, height: 600 } });
  await ctx.addInitScript(FAKE, fx);
  const page = await ctx.newPage(), errs = [];
  page.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 200)); });
  page.on('pageerror', e => errs.push(String(e.message).slice(0, 200)));
  await page.goto(base + 'bench/exp/multiview/mv.html?' + q + '&win=1000');
  await page.waitForFunction(() => window.MV && window.MV.state().phase !== 'loading', null, { timeout: 120000 });
  await page.click('#benchEnter');
  await page.waitForFunction(() => window.MV.state().press.err, null, { timeout: 30000 }).catch(() => {});
  const a = await page.evaluate(() => ({ st: window.MV.state(), refused: window.MV.info().webgpu.refused, dis: document.getElementById('benchEnter').disabled }));
  await page.click('#benchEnter').catch(() => {});
  await page.waitForFunction(() => window.MV.state().xr, null, { timeout: 30000 }).catch(() => {});
  const b = await page.evaluate(() => ({ st: window.MV.state(), refused: window.MV.info().webgpu.refused }));
  const ok = errs.length ? 'console errors' : a.refused ? 'refused after NotAllowedError: ' + a.refused : a.st.phase !== 'enter' || a.dis ? 'not pressable after NotAllowedError (phase ' + a.st.phase + ')' : !/user activation/.test(a.st.press.err) ? 'press.err ' + a.st.press.err : b.st.xr !== 'ar' ? 'the second press did not enter (' + JSON.stringify(b.st) + ')' : true;
  say(ok === true, `${q} (NotAllowedError once): after the first press phase ${a.st.phase}, err "${a.st.press.err}"; after the second ${b.st.phase} ${b.st.xr}` + (ok === true ? '' : ' -> ' + ok));
  await ctx.close();
}
// a measure step asked while a GL-counting window runs: it waits for the window's end, and none of its frames were counted
async function overlap(base) {
  const q = 'three=new&n=0&win=1000';
  if (!picked(q + ' overlap', {})) return;
  const ctx = await browser.newContext({ viewport: { width: 800, height: 600 } });
  await ctx.addInitScript(FAKE, { proj: true });
  const page = await ctx.newPage(), errs = [];
  page.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 200)); });
  page.on('pageerror', e => errs.push(String(e.message).slice(0, 200)));
  await page.goto(base + 'bench/exp/multiview/mv.html?' + q);
  await page.waitForFunction(() => window.MV && window.MV.state().phase === 'enter', null, { timeout: 120000 });
  await page.click('#benchEnter');
  await page.waitForFunction(() => window.MV.state().xr, null, { timeout: 30000 });
  await page.evaluate(() => { window.__fx.tick = setInterval(() => window.__fx.step(1), 8); });
  await page.waitForFunction(() => window.MV.stats().glOn, null, { timeout: 60000, polling: 20 });
  const r = await page.evaluate(async () => {
    const was = !!window.MV.stats().glOn, out = await window.MV.step({ cmd: 'measure', sec: 1 });
    clearInterval(window.__fx.tick);
    return { was, n: out.n, glCountedFrames: out.glCountedFrames, gl: out.glWindow && out.glWindow.total };
  });
  const ok = errs.length ? 'console errors' : !r.was ? 'the GL window had ended before the measure was asked' : r.glCountedFrames !== 0 ? r.glCountedFrames + ' frames measured inside a GL-counting window' : !(r.n > 0) ? 'nothing measured' : !(r.gl > 0) ? 'no GL count' : true;
  say(ok === true, `${q}: a measure asked inside the GL-counting window: ${r.n} frames, ${r.glCountedFrames} of them counted, GL a frame ${r.gl}` + (ok === true ? '' : ' -> ' + ok));
  await ctx.close();
}

// a probe whose session three.js could not set up (the pretend headset strict, as the WebXR Layers spec): the page holds with
// the finding in words, Enter off, a measure fails at once with it, and report still has the probe's record
async function held(base, q, fx, want, check) {
  if (!picked(q, fx)) return;
  const ctx = await browser.newContext({ viewport: { width: 800, height: 600 } });
  await ctx.addInitScript(FAKE, fx);
  const page = await ctx.newPage(), errs = [];
  page.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 200)); });
  page.on('pageerror', e => errs.push(String(e.message).slice(0, 200)));
  await page.goto(base + 'bench/exp/multiview/mv.html?' + q + '&win=1000');
  await page.waitForFunction(() => window.MV && window.MV.state().phase !== 'loading', null, { timeout: 120000 });
  await page.click('#benchEnter');
  await page.waitForFunction(() => window.MV.state().phase === 'held', null, { timeout: 30000 }).catch(() => {});
  const r = await page.evaluate(async () => ({ st: window.MV.state(), rep: await window.MV.step({ cmd: 'report' }), dis: document.getElementById('benchEnter').disabled,
    m: await window.MV.step({ cmd: 'measure', sec: 1 }).then(() => 'a measure ran', e => String(e.message)) }));
  const I = r.rep, ok = errs.length ? 'console errors' : r.st.phase !== 'held' ? 'phase ' + r.st.phase : !r.dis ? 'Enter still offered' : !want.test(r.st.why) ? 'why does not say ' + want : r.m !== r.st.why ? 'the measure said ' + r.m
    : !I.probe || !I.probe.setSession || I.probe.setSession.ok !== false ? 'no probe record of the failure' : check(I);
  say(ok === true, `${q} (${Object.keys(fx).filter(k => fx[k]).join(', ')}): ${r.st.phase}, "${r.st.why}"; probe ${I.probe ? probeLine(I.probe) : 'none'}` + (errs.length ? ' errors ' + errs.join(' | ') : '') + (ok === true ? '' : ' -> ' + ok));
  await ctx.close();
}
// a measure on a probe row (probe=quad on the pretend quads): its result carries the probe's record, the extensions, programs and
// the GL errors drained once its frames were collected
async function probeMeasure(base) {
  const q = 'three=new&n=0&probe=quad&win=1000';
  if (!picked(q + ' measure', {})) return;
  const ctx = await browser.newContext({ viewport: { width: 800, height: 600 } });
  await ctx.addInitScript(FAKE, { proj: true, quadfake: true });
  const page = await ctx.newPage(), errs = [];
  page.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 200)); });
  page.on('pageerror', e => errs.push(String(e.message).slice(0, 200)));
  await page.goto(base + 'bench/exp/multiview/mv.html?' + q);
  await page.waitForFunction(() => window.MV && window.MV.state().phase === 'enter', null, { timeout: 120000 });
  await page.click('#benchEnter');
  await page.waitForFunction(() => window.MV.state().xr, null, { timeout: 30000 });
  await page.evaluate(() => { window.__fx.tick = setInterval(() => window.__fx.step(1), 8); });
  const o = await page.evaluate(async () => { const out = await window.MV.step({ cmd: 'measure', sec: 1 }); clearInterval(window.__fx.tick); return out; });
  const P = o.probe || {}, ok = errs.length ? 'console errors' : !(o.n > 0) ? 'nothing measured' : !P.quad || !P.quad.made || !(P.quad.writes > 0) ? 'probe ' + JSON.stringify(P).slice(0, 200)
    : shape(Object.assign({ variant: o.key }, o)) !== true ? shape(Object.assign({ variant: o.key }, o)) : !(o.programs > 0) ? 'programs ' + o.programs : o.glCountedFrames !== 0 ? 'GL-counted frames ' + o.glCountedFrames
    : !(o.span && o.span.to - o.span.from >= 900) ? 'span ' + JSON.stringify(o.span) : true;   // (span is on Date.now; the pretend headset's frame clock runs a little ahead of it, so 90 % of the measure)
  say(ok === true, `${q}: a measure: ${o.n} frames, draws ${o.calls}, probe quad made ${P.quad && P.quad.made} writes ${P.quad && P.quad.writes}, programs ${o.programs}, GL errors ${JSON.stringify(o.glErr && o.glErr.now)}, extensions ${o.ext && o.ext.all ? o.ext.all.length : o.ext}` + (ok === true ? '' : ' -> ' + ok));
  await ctx.close();
}

const srv = await serve(ROOT, { port: 0 });
const base = 'http://127.0.0.1:' + srv.port + '/';
const noErr = errs => !errs.length || 'console errors';
const two = (I, n) => { const w = I.windows[I.windows.length - 1]; return w && w.calls === 2 * (17 + n) ? true : 'expected ' + 2 * (17 + n) + ' draws, got ' + (w && w.calls); };
// (with out=srgb WebGPURenderer draws one more a frame: its own output pass, from a target of its own)
const one = (I, n, extra = 0) => { const w = I.windows[I.windows.length - 1]; return w && w.calls === 17 + n + extra ? true : 'expected ' + (17 + n + extra) + ' draws, got ' + (w && w.calls); };
// (with out=srgb on WebGPU, XR: WebGPURenderer's own output pass, one an eye, what the pretend binding showed on 14 December 2026)
const SRGB_EXTRA = 2;
// (the page's foveation on the session's layer, 0.5 by default, whatever renderer made the layer)
const fov = I => (I.session && I.session.layer && I.session.layer.fov === 0.5 ? true : 'fov ' + JSON.stringify(I.session && I.session.layer && I.session.layer.fov));
const fovNA = I => (I.session && I.session.layer && I.session.layer.fovSupported === true && I.session.layer.fov === 0.5 ? true : 'fov ' + JSON.stringify(I.session && I.session.layer));
const twoGpu = (I, n, extra = 0) => { const w = I.windows[I.windows.length - 1]; return w && w.calls === 2 * (17 + n) + extra ? true : 'expected ' + (2 * (17 + n) + extra) + ' draws, got ' + (w && w.calls); };
const aaCtx = (I, want) => (I.contextAA === want ? true : 'the context antialias is ' + I.contextAA);
const all = (...c) => { for (const x of c) if (x !== true) return x; return true; };
// r=webgpu on the pretend binding: the WebGPU backend, the session's webgpu feature, the binding's layer, both eyes drawn
const wgpu = (I, xr) => { const W = I.webgpu || {}; return W.active !== true ? 'WebGPU not active (' + JSON.stringify(W).slice(0, 300) + ')' : W.backend !== 'WebGPU' ? 'backend ' + W.backend : typeof I.gl !== 'string' ? 'a GL count for WebGPU' : !(xr.px && xr.px[0] > 0 && xr.px[1] > 0) ? 'nothing drawn in a view' : true; };
// (MSAA as three.js set it: 4 with antialias, 0 in WebGPU's compatibility mode or with aa=0; the session's target the same)
const samples = (I, want) => { const W = I.webgpu || {}, t = I.session && I.session.target, w = W.compatibilityMode ? 0 : want; return W.samples === w && t && t.samples === w ? true : 'samples ' + W.samples + ', target ' + JSON.stringify(t) + ', expected ' + w; };
const gpuTime = I => { const w = I.windows.filter(x => x.gpu && x.gpu.samples > 0 && x.gpu.mean > 0).pop(); return w ? true : 'no GPU time in any window: ' + JSON.stringify(I.windows.map(x => x.gpu)) + ' ' + JSON.stringify(I.webgpu && I.webgpu.ts); };
// (every row's report: the extensions listed and the GL errors drained (an object on the GL rows, words on WebGPU), programs)
const shape = r => {
  if (!r) return 'no report';
  if (r.variant && /webgpu/.test(r.variant)) return /not applicable/.test(r.ext) && /not applicable/.test(r.glErr) ? true : 'WebGPU row: ext ' + JSON.stringify(r.ext).slice(0, 60) + ', glErr ' + JSON.stringify(r.glErr).slice(0, 60);
  const want = ['KHR_parallel_shader_compile', 'WEBGL_multi_draw', 'EXT_disjoint_timer_query_webgl2', 'OVR_multiview2', 'OCULUS_multiview', 'EXT_color_buffer_float', 'EXT_color_buffer_half_float', 'WEBGL_compressed_texture_astc', 'EXT_texture_filter_anisotropic', 'WEBGL_multisampled_render_to_texture'];
  return !r.ext || !Array.isArray(r.ext.all) || !r.ext.all.length || !want.every(k => typeof r.ext.want[k] === 'boolean') || r.ext.webgl2 !== true || !r.ext.attrs ? 'ext ' + JSON.stringify(r.ext).slice(0, 120)
    : !r.ext.threeAsked || typeof r.ext.threeAsked !== 'object' || !Object.keys(r.ext.threeAsked).length ? 'ext.threeAsked ' + JSON.stringify(r.ext.threeAsked)
    : !r.ext.parallel || typeof r.ext.parallel !== 'object' ? 'ext.parallel ' + JSON.stringify(r.ext.parallel)
    : !r.glErr || !Array.isArray(r.glErr.now) ? 'glErr ' + JSON.stringify(r.glErr) : !r.fov || r.fov.asked !== 0.5 && !/fov/.test(r.variant || r.key || '') ? 'fov ' + JSON.stringify(r.fov) : true;
};
// (a report in a session: one frame's head read (the eyes 6.4 cm apart on the pretend headset); a probe row's: 20 frames' GL flags)
const head = r => (r.head && !r.head.err && !r.head.groupErr && r.head.eyesCm === 6.4 && typeof r.head.userToLeftCm === 'number' && typeof r.head.groupToLeftCm === 'number' ? true : 'head ' + JSON.stringify(r.head));
const frames20 = r => (r.glErr && r.glErr.frames && r.glErr.frames.frames === 20 ? true : 'GL flags a frame: ' + JSON.stringify(r.glErr && r.glErr.frames));
// (the foveation set on the first XR frame and read back from the session's layer)
const fovSet = (r, want) => (r.fov && r.fov.layerNow === want && r.fov.lateSet && r.fov.lateSet.done && r.fov.lateSet.readBack === want ? true : 'fov ' + JSON.stringify(r.fov));
// (a probe's record in one line)
const probeLine = P => P.name + ': held ' + JSON.stringify(P.held.slice(0, 90)) + ', layers feature ' + P.layersFeature + ', renderState ' + JSON.stringify(P.renderState) + ', updateRenderState ' + JSON.stringify(P.updateRenderState).slice(0, 200) +
  ', frames ' + P.frames + ' (drawn ' + P.drawnFrames + ')' + (P.createProjectionLayer ? ', createProjectionLayer ' + JSON.stringify(P.createProjectionLayer) : '') +
  (P.quad ? ', quad ' + JSON.stringify({ made: P.quad.made, err: P.quad.err, list: P.quad.list, writes: P.quad.writes, writeErrs: P.quad.writeErrs, subFails: P.quad.subFails, second: P.quad.secondBinding, glAfter: P.quad.glAfter }) : '') +
  (P.scale ? ', scale ' + JSON.stringify({ api: P.scale.api, cameras: P.scale.cameras, eyeFull: P.scale.eyeFull, ratio: P.scale.ratio, shrunk: P.scale.shrunk, seen: P.scale.subImages && P.scale.subImages.seen.slice(0, 2) }) : '') +
  (P.depth ? ', depth ' + JSON.stringify({ granted: P.depth.granted, usage: P.depth.usage, active: P.depth.active, texture: P.depth.texture, info: P.depth.info && { calls: P.depth.info.calls, valid: P.depth.info.valid, throws: P.depth.info.throws, firstThrow: P.depth.info.firstThrow } }) : '') +
  (P.uncaught.length ? ', uncaught ' + P.uncaughtAll + ', the first ' + JSON.stringify(P.uncaught[0]).slice(0, 160) : '');
const glRun = ONLY !== 'webgpu' && ONLY !== 'probe', gpuRun = ONLY !== 'gl' && ONLY !== 'probe', probeRun = !ONLY || ONLY === 'probe';
try {
  if (gpuRun) {
    await refusal(base, 'three=new&r=webgpu&n=0', { proj: true }, /no XRGPUBinding/);
    await refusal(base, 'three=new&r=webgpu&n=0', { proj: true, nogpu: true }, /navigator\.gpu is missing.*WebGL 2/);
    await refusal(base, 'three=new&r=webgpu&n=0', { proj: true, gpubind: true, nowebgpu: true }, /gave no session with the webgpu feature: NotSupportedError/, true);
    // (a press refused with NotAllowedError is no refusal of WebGPU: the page stays pressable and the next press enters)
    await retry(base, 'three=new&r=webgpu&n=0', { proj: true, gpubind: true, deny: 1 });
    await variant(base, 'three=new&r=webgpu&n=0', { proj: true, gpubind: true }, (I, p, e, xr) => all(noErr(e), wgpu(I, xr), twoGpu(I, 0), samples(I, 4), fovNA(I)));
    await variant(base, 'three=new&r=webgpu&n=200&mv=1', { proj: true, gpubind: true }, (I, p, e, xr) => all(noErr(e), wgpu(I, xr), twoGpu(I, 200), I.notes.some(n => /multiview/.test(n)) ? true : 'no note for mv=1'));
    await variant(base, 'three=new&r=webgpu&n=0&ts=1', { proj: true, gpubind: true }, (I, p, e, xr) => all(noErr(e), wgpu(I, xr), twoGpu(I, 0), gpuTime(I)));
    await variant(base, 'three=new&r=webgpu&n=0&aa=0', { proj: true, gpubind: true }, (I, p, e, xr) => all(noErr(e), wgpu(I, xr), twoGpu(I, 0), samples(I, 0)));
    await variant(base, 'three=new&r=webgpu&n=0&out=srgb', { proj: true, gpubind: true }, (I, p, e, xr) => all(noErr(e), wgpu(I, xr), twoGpu(I, 0, SRGB_EXTRA)));
    // (an uncaptured WebGPU error makes the row not active, whatever its draws say)
    await variant(base, 'three=new&r=webgpu&n=0&gl=1', { proj: true, gpubind: true, inject: true }, (I, p, e) => {
      const W = I.webgpu || {};
      return e.some(x => !/Uncaptured/.test(x)) ? 'console errors besides the injected one' : !(W.errors >= 1) ? 'the error was not counted' : W.active !== false ? 'still active after an error' : W.drawn !== false ? 'drawn after an error' : true;
    });
  }
  if (glRun) {
  // (r128 has no setFoveation: the page sets its XRWebGLLayer's own on the first XR frame; the head read in a session)
  await variant(base, 'three=128&n=0', false, (I, p, e, xr) => all(noErr(e), two(I, 0), fovSet(xr.rep, 0.5), /r128/.test(xr.rep.fov.lateSet.via) ? true : 'fov set ' + xr.rep.fov.lateSet.via, head(xr.rep),
    xr.rep.ext.parallel && /has not asked/.test(xr.rep.ext.parallel.skipped || '') ? true : 'parallel ' + JSON.stringify(xr.rep.ext.parallel)));
  await variant(base, 'three=128&n=200', false, (I, p, e) => all(noErr(e), two(I, 200)));
  await variant(base, 'three=new&n=0', true, (I, p, e, xr) => all(noErr(e), two(I, 0), fov(I), fovSet(xr.rep, 0.5), head(xr.rep),
    xr.rep.ext.threeAsked.KHR_parallel_shader_compile !== undefined ? true : 'three.js did not ask for KHR_parallel_shader_compile: ' + JSON.stringify(xr.rep.ext.threeAsked)));
  // (a foveation asked other than the default: the session's layer reads it back)
  await variant(base, 'three=new&n=0&fov=0', true, (I, p, e, xr) => all(noErr(e), two(I, 0), fovSet(xr.rep, 0), / fov0$/.test(I.variant) ? true : 'variant ' + I.variant));
  await variant(base, 'three=new&n=200', true, (I, p, e) => all(noErr(e), two(I, 200)));
  await variant(base, 'three=new&n=0&layer=base', true, (I, p, e) => all(noErr(e), two(I, 0)));
  await variant(base, 'three=new&r=gpu&n=0', true, (I, p, e) => all(noErr(e), I.mv.active ? 'multiview active without asking' : true, twoGpu(I, 0), aaCtx(I, true), fov(I)));
  await variant(base, 'three=new&r=gpu&n=0&out=srgb', true, (I, p, e) => all(noErr(e), twoGpu(I, 0, 1), aaCtx(I, false)));
  await variant(base, 'three=new&mv=1&n=0&aa=0', true, (I, p, e, xr) => all(noErr(e), I.mv.active ? true : 'multiview not active', one(I, 0), fov(I), xr.px && xr.px[0] > 0 && xr.px[1] > 0 ? true : 'nothing drawn in a view'));
  await variant(base, 'three=new&mv=1&n=200&aa=0', true, (I, p, e) => all(noErr(e), I.mv.active ? true : 'multiview not active', one(I, 200)));
  // (with antialias on: the stand-in ignores the samples, so this shows only that the path runs)
  await variant(base, 'three=new&mv=1&n=0&aa=1', true, (I, p, e) => all(noErr(e), I.mv.active ? true : 'multiview not active', one(I, 0), aaCtx(I, true)));
  await variant(base, 'three=new&mv=1&n=0&aa=1&out=srgb', true, (I, p, e) => all(noErr(e), I.mv.active ? true : 'multiview not active', one(I, 0, 1)));
  // a misspelt r= falls back with a note
  await variant(base, 'three=new&r=wbgpu&n=0', true, (I, p, e) => all(noErr(e), two(I, 0), I.notes.some(n => /r=wbgpu unknown/.test(n)) ? true : 'no note for r=wbgpu'));
  await overlap(base);
  }
  if (probeRun) {
    // (slice 0 of the three.js move: each probe= value starts, runs its pretend session and reports its record; in software GL
    // there are no real layers, quads, view scale or depth: the plain pretend headset shows each probe saying so, the pretend
    // quads, scale and depth (quadfake, vscale, depthfake) run its path, strict its refusal)
    const P = I => I.probe || {};
    const urs = (I, i) => (P(I).updateRenderState || [])[i] || {};
    await variant(base, 'three=new&n=0&probe=nolayers', { proj: true }, (I, p, e, xr) => all(noErr(e), two(I, 0), frames20(xr.rep), P(I).layersFeature === false ? true : 'layers granted', !P(I).asked.includes('layers') ? true : 'layers asked',
      P(I).createProjectionLayer && P(I).createProjectionLayer.returned === 'XRProjectionLayer' ? true : 'createProjectionLayer ' + JSON.stringify(P(I).createProjectionLayer),
      JSON.stringify(urs(I, 0).layers) === '["XRProjectionLayer"]' ? true : 'updateRenderState ' + JSON.stringify(P(I).updateRenderState),
      P(I).subImages && P(I).subImages.seen.length >= 4 && !P(I).subImages.threw ? true : 'sub-images ' + JSON.stringify(P(I).subImages)));
    await held(base, 'three=new&n=0&probe=nolayers', { proj: true, strict: true }, /^probe=nolayers: three\.js r187 could not set up the session: NotSupportedError: layers need the layers feature/,
      I => (JSON.stringify(urs(I, 0).layers) === '["XRProjectionLayer"]' && /NotSupportedError/.test(urs(I, 0).threw) ? true : 'updateRenderState ' + JSON.stringify(P(I).updateRenderState)));
    // (offered: as the page loaded; hidden by the page, so three.js no longer finds it)
    await variant(base, 'three=new&n=0&probe=baselayers', { proj: true }, (I, p, e) => all(noErr(e), two(I, 0), P(I).layersFeature === true ? true : 'no layers granted',
      P(I).projectionLayerOffered === true && P(I).projectionLayerHidden === true && P(I).projectionLayerNow === false ? true : 'createProjectionLayer offered ' + P(I).projectionLayerOffered + ', hidden ' + P(I).projectionLayerHidden + ', now ' + P(I).projectionLayerNow,
      P(I).renderState && P(I).renderState.baseLayer === 'XRWebGLLayer' ? true : 'renderState ' + JSON.stringify(P(I).renderState), JSON.stringify(urs(I, 0).keys) === '["baseLayer"]' ? true : 'updateRenderState ' + JSON.stringify(P(I).updateRenderState)));
    await held(base, 'three=new&n=0&probe=baselayers', { proj: true, strict: true }, /^probe=baselayers: three\.js r187 could not set up the session: NotSupportedError: a baseLayer/,
      I => (urs(I, 0).baseLayer === 'XRWebGLLayer' && /NotSupportedError/.test(urs(I, 0).threw) ? true : 'updateRenderState ' + JSON.stringify(P(I).updateRenderState)));
    // (no createQuadLayer here: said, the session as plain; then the pretend quads: made, put in in our order, written, no GL error)
    await variant(base, 'three=new&n=0&probe=quad', { proj: true }, (I, p, e) => all(noErr(e), two(I, 4), P(I).quad && !P(I).quad.made && /no createQuadLayer/.test(P(I).quad.err) ? true : 'quad ' + JSON.stringify(P(I).quad)));
    // (behind: main, foot and the menu's quad (made, never placed or written, as ours with the menu closed), then three.js's layer;
    // in front: three.js's layer, then main and foot; the main and foot quads written, the menu's not)
    const quadOk = (I, xr, list, layerType = 'XRProjectionLayer') => { const q = P(I).quad || {}, nq = list.filter(x => x === 'XRQuadLayer').length;
      return q.made !== true ? 'quad not made: ' + q.err : JSON.stringify(q.list) !== JSON.stringify(list) ? 'layers ' + JSON.stringify(q.list) : JSON.stringify(q.renderStateNow) !== JSON.stringify(list) ? 'renderState now ' + JSON.stringify(q.renderStateNow)
      : !(q.writes >= 3) || q.writeErrs || q.subFails ? 'writes ' + q.writes + ', errors ' + q.writeErrs + ', sub-image failures ' + q.subFails + ' ' + q.firstWriteErr + q.firstSubErr : q.secondBinding !== true ? 'not a second binding' : (q.glAfter || []).length || (q.glBefore || []).length ? 'GL errors at the first write ' + JSON.stringify([q.glBefore, q.glAfter])
        : q.quads.length !== nq || (nq === 3) !== q.quads.some(x => x.which === 'menu' && x.shown === false) ? 'quads ' + JSON.stringify(q.quads)
        : !(xr.quads && xr.quads.length === nq && xr.quads[0] > 0 && xr.quads[1] > 0 && (nq < 3 || xr.quads[2] === 0)) ? 'written into the quads (main, foot, menu): ' + JSON.stringify(xr.quads) : I.session.layer.type !== layerType ? 'session.layer ' + I.session.layer.type : true; };
    await variant(base, 'three=new&n=0&probe=quad', { proj: true, quadfake: true }, (I, p, e, xr) => all(noErr(e), two(I, 4), fov(I), frames20(xr.rep), quadOk(I, xr, ['XRQuadLayer', 'XRQuadLayer', 'XRQuadLayer', 'XRProjectionLayer'])));
    await variant(base, 'three=new&n=0&probe=quadfront', { proj: true, quadfake: true }, (I, p, e, xr) => all(noErr(e), two(I, 4), quadOk(I, xr, ['XRProjectionLayer', 'XRQuadLayer', 'XRQuadLayer'])));
    await variant(base, 'three=new&n=0&probe=noquad', { proj: true, quadfake: true }, (I, p, e) => { const q = P(I).quad || {}; return all(noErr(e), two(I, 4), q.made === false && /noquad/.test(q.err) && !q.writes && JSON.stringify(P(I).renderState.layers) === '["XRProjectionLayer"]' ? true : 'quad ' + JSON.stringify(q) + ' renderState ' + JSON.stringify(P(I).renderState)); });
    // (quadbase: r187 with the projection layer hidden, its XRWebGLLayer put into layers behind the quads, as ours today; taken by
    // the strict pretend headset too, which refuses the raw base layer (baselayers above))
    for (const strict of [false, true]) await variant(base, 'three=new&n=0&probe=quadbase', { proj: true, quadfake: true, strict }, (I, p, e, xr) => all(noErr(e), two(I, 4), fovSet(xr.rep, 0.5),
      JSON.stringify(urs(I, 0).keys) === '["layers"]' && !urs(I, 0).threw ? true : 'updateRenderState ' + JSON.stringify(P(I).updateRenderState), I.session.layer.inLayers === true ? true : 'session.layer ' + JSON.stringify(I.session.layer),
      quadOk(I, xr, ['XRQuadLayer', 'XRQuadLayer', 'XRQuadLayer', 'XRWebGLLayer'], 'XRWebGLLayer')));
    // (qhz: the main quad's canvas changed 20 times a second on the frames' clock (about 4 s of pretend frames): written each time;
    // noquad the same canvases, nothing written)
    await variant(base, 'three=new&n=0&probe=quad&qhz=20', { proj: true, quadfake: true }, (I, p, e) => { const q = P(I).quad || {}; return all(noErr(e), two(I, 4), q.ticks >= 60 && q.writes > q.ticks && q.quads[0].writes >= q.ticks ? true : 'qhz: ticks ' + q.ticks + ', writes ' + q.writes + ', main ' + (q.quads[0] || {}).writes); });
    await variant(base, 'three=new&n=0&probe=noquad&qhz=20', { proj: true, quadfake: true }, (I, p, e) => { const q = P(I).quad || {}; return all(noErr(e), two(I, 4), q.ticks >= 60 && !q.writes ? true : 'qhz: ticks ' + q.ticks + ', writes ' + q.writes); });
    // (a stalled step after the session was granted (the quads' reference space): the page holds with the time-out as the finding)
    await held(base, 'three=new&n=0&probe=quad', { proj: true, quadfake: true, stallSpace: true }, /^probe=quad: three\.js r187 could not set up the session: TimeoutError: the quads' reference space/, () => true);
    // (the view scale: none offered here, said; then a pretend one: three.js's eyes half the layer's; fs: the scale factor asked)
    await variant(base, 'three=new&n=0&probe=scale', { proj: true }, (I, p, e) => all(noErr(e), two(I, 0), P(I).scale && P(I).scale.api === false && P(I).scale.ratio === 1 ? true : 'scale ' + JSON.stringify(P(I).scale)));
    await variant(base, 'three=new&n=0&probe=scale&vs=0.5', { proj: true, vscale: true }, (I, p, e) => { const c = P(I).scale || {}; return all(noErr(e), two(I, 0), c.api === true && c.ratio === 0.5 && c.shrunk === true && c.requests > 0 ? true : 'scale ' + JSON.stringify(c)); });
    await variant(base, 'three=new&n=0&probe=scale&fs=0.5', { proj: true }, (I, p, e) => all(noErr(e), two(I, 0), P(I).scale && P(I).scale.layerAsked && P(I).scale.layerAsked.scaleFactor === 0.5 ? true : 'scaleFactor ' + JSON.stringify(P(I).scale && P(I).scale.layerAsked)));
    // (depth: asked and granted, but no depth here: three.js goes on without; the pretend depth: on, read each frame, three.js's
    // depth mesh drawn once an eye; then a throw from the 301st frame on, as after a sleep: kept; r187 asks for its next frame
    // before it draws, so its loop goes on, but from then on no frame reaches the page's loop: nothing is drawn)
    await variant(base, 'three=new&n=0&probe=depth', { proj: true }, (I, p, e) => { const d = P(I).depth || {}; return all(noErr(e), two(I, 7), P(I).asked.includes('depth-sensing') && d.granted === true && d.active === false ? true : 'depth ' + JSON.stringify(d)); });
    await variant(base, 'three=new&n=0&probe=depth', { proj: true, depthfake: true }, (I, p, e, xr) => { const d = P(I).depth || {}; return all(noErr(e), twoGpu(I, 7, 2), frames20(xr.rep), d.active === true && d.usage === 'gpu-optimized' && d.info.valid > 0 && !d.info.throws ? true : 'depth ' + JSON.stringify(d),
      d.depthType === 'not offered' && d.depthActive === 'not offered' ? true : 'depthType, depthActive ' + JSON.stringify([d.depthType, d.depthActive])); });
    await variant(base, 'three=new&n=0&probe=depth', { proj: true, depthfake: true, depthThrow: 300 }, (I, p, e) => { const d = P(I).depth || {}, u = P(I).uncaught || [];
      return e.some(x => !/depth sensing is not running/.test(x)) ? 'errors besides the expected one: ' + e.join(' | ') : !(d.info.throws >= 1) || !/InvalidStateError/.test((d.info.firstThrow || {}).msg) ? 'throw not kept: ' + JSON.stringify(d.info)
        : (d.info.firstThrow || {}).afterCalls !== 301 ? 'first throw at call ' + (d.info.firstThrow || {}).afterCalls : !u.some(x => /InvalidStateError: depth sensing is not running/.test(x.msg)) ? 'uncaught not kept: ' + JSON.stringify(u)
        : !(P(I).frames > 400) || P(I).drawnFrames !== 300 ? 'frames ' + P(I).frames + ', drawn ' + P(I).drawnFrames + ' (expected the frames to go on, 300 drawn)' : true; });
    await variant(base, 'three=new&n=0&probe=nodepth', { proj: true }, (I, p, e) => { const d = P(I).depth || {}; return all(noErr(e), two(I, 7), !P(I).asked.includes('depth-sensing') && d.granted === false ? true : 'depth ' + JSON.stringify(d)); });
    // (depthnull: depth asked and given, r187's read answered null (its occlusion never starts: no depth mesh, the same draws as
    // nodepth), our own binding reading both views each frame; with depthThrow, our reads throw from the 301st call on, caught
    // as occlusion.js does: every frame still drawn)
    await variant(base, 'three=new&n=0&probe=depthnull', { proj: true, depthfake: true }, (I, p, e, xr) => { const d = P(I).depth || {}; return all(noErr(e), two(I, 7), frames20(xr.rep),
      d.granted === true && d.active === false && d.r187Nulled > 400 && d.own && d.own.valid > 800 && !d.own.throws && d.own.first && d.own.first.w === 160 ? true : 'depth ' + JSON.stringify(d)); });
    await variant(base, 'three=new&n=0&probe=depthnull', { proj: true, depthfake: true, depthThrow: 300 }, (I, p, e) => { const d = P(I).depth || {}, o = d.own || {};
      return all(noErr(e), o.throws > 0 && o.firstThrow && o.firstThrow.afterCalls === 301 && /InvalidStateError/.test(o.firstThrow.msg) ? true : 'own depth ' + JSON.stringify(o),
        P(I).drawnFrames === P(I).frames && !P(I).uncaughtAll ? true : 'frames ' + P(I).frames + ', drawn ' + P(I).drawnFrames + ', uncaught ' + P(I).uncaughtAll); });
    // (quaddepth: the quads behind r187's layer with depthnull's depth, as slice 3 would run the app)
    await variant(base, 'three=new&n=0&probe=quaddepth', { proj: true, quadfake: true, depthfake: true }, (I, p, e, xr) => { const d = P(I).depth || {}; return all(noErr(e), two(I, 11),
      quadOk(I, xr, ['XRQuadLayer', 'XRQuadLayer', 'XRQuadLayer', 'XRProjectionLayer']), d.active === false && d.own && d.own.valid > 800 ? true : 'depth ' + JSON.stringify(d)); });
    // (tworenders: the card drawn after the scene in every XR frame, the scene's window figures its own; the blits and invalidates of
    // each render counted (SwiftShader has no multisampled render to texture: a blit after each); whether a headset keeps the scene
    // under the card, only its screenshot says)
    await variant(base, 'three=new&n=0&probe=tworenders', { proj: true }, (I, p, e, xr) => { const t = P(I).two || {}; return all(noErr(e), two(I, 0), xr.px && xr.px[0] > 0 ? true : 'nothing drawn',
      t.placed && t.frames > 400 && t.secondDraws === 2 && t.secondMs > 0 && typeof t.scene.blits === 'number' && typeof t.second.blits === 'number' && typeof t.msrtt === 'boolean' ? true : 'two ' + JSON.stringify(t)); });
    // (a probe where it cannot run, or an unknown one: said in notes, the plain variant runs, no probe record)
    await variant(base, 'three=128&n=0&probe=quad', false, (I, p, e) => all(noErr(e), two(I, 0), !I.probe && I.notes.some(n => /probe=quad needs three=new/.test(n)) ? true : 'notes ' + JSON.stringify(I.notes)));
    await variant(base, 'three=new&n=0&probe=bogus', true, (I, p, e) => all(noErr(e), two(I, 0), !I.probe && I.notes.some(n => /probe=bogus unknown/.test(n)) ? true : 'notes ' + JSON.stringify(I.notes)));
    await probeMeasure(base);
  }

  if (process.argv.includes('--relay')) await relayRound();
} finally {
  await browser.close();
  await srv.close();
}

// the bench channel end to end on a loopback relay with --bench and a password: report, measure, then set name=go
async function relayRound() {
  const port = await freePort(), TOKEN = 'mvtest-password-0123456789';
  const p = spawn('timeout', ['240', process.execPath, path.join(ROOT, 'relay', 'server.mjs'), '--port', String(port), '--host', '127.0.0.1', '--static', '.', '--bench', '--token', TOKEN],
    { cwd: ROOT, stdio: ['ignore', 'pipe', 'inherit'], env: { ...process.env, RELAY_ARGS: '', COLLAB_TOKEN: '', COLLAB_SCENES: '', RELAY_LOG_TOKEN: '' } });
  const rbase = 'http://127.0.0.1:' + port;
  const api = async (pth, body) => { const r = await fetch(rbase + pth, { method: body ? 'POST' : 'GET', headers: { Authorization: 'Bearer ' + TOKEN, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined }); return { status: r.status, j: r.status === 204 ? null : await r.json().catch(() => null) }; };
  for (let k = 0; k < 50; k++) { try { if ((await fetch(rbase + '/api/health')).ok) break; } catch (e) { /* not yet */ } await new Promise(r => setTimeout(r, 200)); }
  const ctx = await browser.newContext({ viewport: { width: 800, height: 600 } });
  await ctx.addInitScript(FAKE, { proj: true });
  await ctx.addInitScript(([o, t]) => { try { localStorage.setItem('relayTokens', JSON.stringify({ [o]: t })); } catch (e) { /* none */ } }, [rbase, TOKEN]);
  const page = await ctx.newPage();
  await page.goto(rbase + '/bench/exp/multiview/mv.html?three=new&mv=1&aa=0&n=0&win=1000#bench=on');
  await page.waitForFunction(() => window.MV && window.MV.state().phase === 'enter', null, { timeout: 120000 });
  // the pretend headset's frames keep coming in the page's own time, as a session's would
  await page.click('#benchEnter');
  await page.waitForFunction(() => window.MV.state().xr, null, { timeout: 30000 });
  await page.evaluate(() => { window.__fx.tick = setInterval(() => window.__fx.step(1), 8); });
  const st = await api('/api/bench');
  say(st.status === 200 && st.j.headsets.some(h => h.hs === 'mvtest01'), 'the page is listed as mvtest01: ' + JSON.stringify(st.j && st.j.headsets.map(h => [h.hs, h.phase, h.xr])));
  const job = await api('/api/bench/jobs', { hs: 'mvtest01', need: 'any', steps: [{ cmd: 'report' }, { cmd: 'measure', sec: 2 }, { cmd: 'wait', sec: 11 }, { cmd: 'set', name: 'go', value: 'three=128&n=5&win=1000' }] });
  say(job.status === 201, 'job posted: ' + JSON.stringify(job.j));
  // (a wait of 11 s in the job, so the page's 10 s heartbeat (progress 'running') reaches the relay at least once)
  let r = null, beat = false;
  for (let k = 0; k < 240; k++) { r = await api('/api/bench/jobs/' + job.j.id); if (r.j && r.j.progress && r.j.progress.note === 'running') beat = true; if (r.j && /done|failed|expired|cancelled/.test(r.j.state)) break; await new Promise(res => setTimeout(res, 500)); }
  say(beat, 'the heartbeat reached the relay while the measure ran' + (beat ? '' : ' (no progress "running" seen)'));
  const steps = (r.j && r.j.result && r.j.result.steps) || [];
  say(r.j && r.j.state === 'done' && r.j.result.ok, 'job ' + (r.j && r.j.state) + ': ' + steps.map(s => s.cmd + ' ' + (s.ok ? 'ok' : 'NO ' + s.err)).join('; '));
  const m = steps.find(s => s.cmd === 'measure');
  if (m) say(m.out.n > 0 && m.out.mv && m.out.mv.active && m.out.glCountedFrames === 0 && m.out.span && m.out.span.to - m.out.span.from >= 1800, `measure: ${m.out.n} frames, mean ${m.out.mean} ms, draws ${m.out.calls}, multiview ${m.out.mv.active}, frames inside a GL-counting window ${m.out.glCountedFrames}, span ${m.out.span ? m.out.span.to - m.out.span.from : '?'} ms`);
  await page.waitForURL(/three=128/, { timeout: 30000 }).then(() => say(true, 'set name=go moved the page to ' + page.url().replace(rbase, ''))).catch(() => say(false, 'set name=go did not move the page'));
  await ctx.close();
  // r=webgpu with no XRGPUBinding, as a second page with an id of its own: a measure fails at once with the refusal in words,
  // and set name=go keeps the page's id
  const ctx2 = await browser.newContext({ viewport: { width: 800, height: 600 } });
  await ctx2.addInitScript(FAKE, { proj: true });
  await ctx2.addInitScript(([o, t]) => { try { localStorage.setItem('relayTokens', JSON.stringify({ [o]: t })); } catch (e) { /* none */ } }, [rbase, TOKEN]);
  const page2 = await ctx2.newPage();
  await page2.goto(rbase + '/bench/exp/multiview/mv.html?three=new&r=webgpu&n=0&id=mvtest02#bench=on');
  await page2.waitForFunction(() => window.MV && window.MV.state().phase === 'held', null, { timeout: 120000 });
  const wait = async id => { let x = null; for (let k = 0; k < 120; k++) { x = await api('/api/bench/jobs/' + id); if (x.j && /done|failed|expired|cancelled/.test(x.j.state)) break; await new Promise(res => setTimeout(res, 500)); } return x; };
  for (let k = 0; k < 40 && !(await api('/api/bench')).j.headsets.some(h => h.hs === 'mvtest02'); k++) await new Promise(res => setTimeout(res, 500));
  const j2 = await api('/api/bench/jobs', { hs: 'mvtest02', need: 'any', steps: [{ cmd: 'measure', sec: 2 }] });
  const r2 = j2.status === 201 ? await wait(j2.j.id) : null, m2 = r2 && r2.j && r2.j.result && (r2.j.result.steps || [])[0];
  say(!!(r2 && r2.j.state === 'failed' && m2 && /r=webgpu refused: this browser has no XRGPUBinding/.test(m2.err || '') && m2.t1 - m2.t0 < 5000), 'r=webgpu measure on mvtest02: ' + (r2 && r2.j.state) + ', "' + (m2 && m2.err) + '"' + (m2 ? ' in ' + (m2.t1 - m2.t0) + ' ms' : ''));
  const j3 = await api('/api/bench/jobs', { hs: 'mvtest02', need: 'any', steps: [{ cmd: 'report' }, { cmd: 'set', name: 'go', value: 'three=128&n=0&win=1000' }] });
  const r3 = j3.status === 201 ? await wait(j3.j.id) : null, rep3 = r3 && r3.j && r3.j.result && (r3.j.result.steps || [])[0];
  say(!!(r3 && r3.j.state === 'done' && rep3 && rep3.out.webgpu && /no XRGPUBinding/.test(rep3.out.webgpu.refused)), 'r=webgpu report on mvtest02: ' + (r3 && r3.j.state) + ', webgpu.refused ' + JSON.stringify(rep3 && rep3.out.webgpu && rep3.out.webgpu.refused).slice(0, 80));
  await page2.waitForURL(/three=128.*id=mvtest02/, { timeout: 30000 }).then(() => say(true, 'set name=go kept the page id: ' + page2.url().replace(rbase, ''))).catch(() => say(false, 'set name=go lost the page id: ' + page2.url().replace(rbase, '')));
  await ctx2.close();
}
console.log(bad ? bad + ' failed' : 'all ok');
process.exitCode = bad ? 1 : 0;
