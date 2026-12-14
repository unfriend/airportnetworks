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
//   node tools/bench/multiview-test.mjs [--relay] [--only gl|webgpu] [--grep <text>]
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import { serve, freePort } from '../lib/serve.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');

// the pretend headset: page side, installed before the page's scripts (proj: offer XRWebGLBinding.createProjectionLayer)
// (deny: the first n requests for a webgpu session refused with NotAllowedError, as a browser does without a person's press;
// inject: one WebGPU validation error made on three.js's device during the session, as a failed pipeline on a headset would be)
const FAKE = ({ proj, gpubind, nogpu, nowebgpu, deny, inject }) => {
  const F = window.__fx = { time: 0, session: null, made: [], inject: !!inject, denied: 0 };
  // (headless Chromium's WebGPU canvas cannot always make its swap chain's image ("Could not find SharedImageBackingFactory
  // ... WebgpuSwapChainTexture"), and the device is lost with it, 14 December 2026, now and then for the same page: so r=webgpu
  // runs here draw no page preview, through the page's test hook; the XR frames draw into the binding's textures only)
  window.MV_TEST = { noPreview: true };
  const id = () => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
  const tr = (x, y, z) => { const m = id(); m[12] = x; m[13] = y; m[14] = z; return m; };
  const rt = (x, y, z) => ({ position: { x, y, z, w: 1 }, orientation: { x: 0, y: 0, z: 0, w: 1 }, matrix: tr(x, y, z), inverse: { matrix: tr(-x, -y, -z) } });
  const persp = (fov, a, n, f) => { const t = 1 / Math.tan(fov * Math.PI / 360), m = new Float32Array(16); m[0] = t / a; m[5] = t; m[10] = (f + n) / (n - f); m[11] = -1; m[14] = 2 * f * n / (n - f); return m; };
  class Session extends EventTarget {
    constructor(mode, feats) {
      super(); this.mode = mode; this.enabledFeatures = feats; this.renderState = { baseLayer: null, layers: [] }; this.cbs = new Map(); this.n = 0;
      this.inputSources = []; this.frameRate = 120; this.supportedFrameRates = new Float32Array([72, 90, 120]); this.environmentBlendMode = mode === 'immersive-ar' ? 'alpha-blend' : 'opaque';
    }
    updateRenderState(o) { Object.assign(this.renderState, o); }
    updateTargetFrameRate(r) { this.frameRate = r; return Promise.resolve(); }
    async requestReferenceSpace(type) { return { type, getOffsetReferenceSpace() { return this; }, addEventListener() {}, removeEventListener() {} }; }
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
      getViewSubImage(L, view) { const i = view.eye === 'right' ? 1 : 0; return { colorTexture: L.color, depthStencilTexture: L.depth, imageIndex: L.arr ? i : 0,
        viewport: L.arr ? { x: 0, y: 0, width: L.w, height: L.h } : { x: i * L.w, y: 0, width: L.w, height: L.h } }; }
      // (three.js r187 also asks for foveation and the depth information; neither is needed here)
    };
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
  F.frame = () => ({ session: F.session, getViewerPose: () => ({ transform: rt(0, 1.6, 0), views }), getPose: () => null });
  F.step = (n, dt) => { for (let i = 0; i < n; i++) { F.time += dt || 1000 / 120; const cbs = [...F.session.cbs.values()]; F.session.cbs.clear(); const fr = F.frame(); for (const cb of cbs) cb(F.time, fr); } };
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
      const s = new Session(mode, ['viewer', 'local', ...req, ...((init && init.optionalFeatures) || []).filter(f => f !== 'hand-tracking')]); F.session = s; return s;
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
    return { info: window.MV.info(), made: F.made, px: F.gpuPixels ? await F.gpuPixels() : F.layerPixels(), shim: !!F.shim };
  });
  const I = xr.info, w = I.windows[I.windows.length - 1] || {}, mv = I.mv, objs = pre.objects;
  const line = `${q}: r${I.three}, ${objs} objects; page frame ${pre.preview.calls} draws ${pre.preview.tris} tris; XR ${xr.made.join(', ')}; ` +
    `window ${w.n} frames, draws ${w.calls}, tris ${w.tri}, js ${w.js} ms, render ${w.render} ms${w.gpu ? ', GPU ' + JSON.stringify(w.gpu) : ''}; GL a frame ${typeof I.gl === 'string' ? I.gl : I.gl ? I.gl.total + ' (draw ' + I.gl.draw + ', uniform ' + I.gl.uniform + ', viewport ' + I.gl.viewport + ')' : 'none'}; ` +
    (I.webgpu ? `webgpu ${I.webgpu.active ? 'ACTIVE' : 'NOT ACTIVE'} (errors ${I.webgpu.errors}${I.webgpu.firstError ? ' "' + I.webgpu.firstError.slice(0, 80) + '"' : ''}, lost ${JSON.stringify(I.webgpu.lost)}, backend ${I.webgpu.backend}, feature ${I.webgpu.sessionFeature}, binding ${I.webgpu.bindingUsed}, texture ${JSON.stringify(I.webgpu.texture)}, samples ${I.webgpu.samples}, compatibility ${I.webgpu.compatibilityMode}, timestamps ${JSON.stringify(I.webgpu.ts)}); ` : '') +
    (typeof mv === 'string' ? `multiview ${mv}; ` : `multiview ${mv.active ? 'ACTIVE' : 'off'} (renderer ${mv.rendererSays}, attach ${JSON.stringify(mv.attachCalls)}, shaders ${mv.mvShaders}/${mv.shaders}, supported ${mv.supported.join(' ') || 'none'}, MS call on OVR ${mv.msMethodOnOVR}${xr.shim ? ' (the test\'s stand-in)' : ''}); `) +
    `context aa ${I.contextAA}; layer ${I.session && I.session.layer ? I.session.layer.type + ' ' + I.session.layer.w + 'x' + I.session.layer.h + ' x' + (I.session.layer.arrayLength || 1) + ' fov ' + I.session.layer.fov + ' ignoreDepth ' + I.session.layer.ignoreDepth + ' ' + JSON.stringify(I.session.layer.asked || I.session.layer.colorFormat) : '?'}; target ${JSON.stringify(I.session && I.session.target)}; lit pixels ${JSON.stringify(xr.px)}; ` +
    `errors ${errs.length ? errs.join(' | ') : 'none'}`;
  const ok = expect(I, pre, errs, xr);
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
const glRun = ONLY !== 'webgpu', gpuRun = ONLY !== 'gl';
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
  await variant(base, 'three=128&n=0', false, (I, p, e) => all(noErr(e), two(I, 0)));
  await variant(base, 'three=128&n=200', false, (I, p, e) => all(noErr(e), two(I, 200)));
  await variant(base, 'three=new&n=0', true, (I, p, e) => all(noErr(e), two(I, 0), fov(I)));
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
  if (m) say(m.out.n > 0 && m.out.mv && m.out.mv.active && m.out.glCountedFrames === 0, `measure: ${m.out.n} frames, mean ${m.out.mean} ms, draws ${m.out.calls}, multiview ${m.out.mv.active}, frames inside a GL-counting window ${m.out.glCountedFrames}`);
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
