// The multiview experiment's page (bench/exp/multiview/mv.html) headless: each variant loads, builds its scene, draws a
// page frame without console errors and reports its draw calls; then a pretend headset (a fake navigator.xr with an
// XRWebGLLayer and, where asked, an XRWebGLBinding whose projection layer is a texture array, as Quest Browser gives one)
// runs XR frames, and the page's own windows, GL counts and multiview evidence are printed. Not a suite: a check for the
// experiment only. SwiftShader offers OVR_multiview2 without the multisampled call three.js r187 always uses for multiview
// (framebufferTextureMultisampleMultiviewOVR, even with no samples): the pretend headset adds a single-sample stand-in, so
// the multiview path runs here, but whether Quest Browser's OVR_multiview2 has the real call only the Quest can say
// (the page reports it as msMethodOnOVR, measured before any stand-in only on a real device). With --relay it also starts a loopback relay with --bench and a password, and runs the
// page's bench channel end to end (report, measure, set name=go) as the headset 'mvtest01'.
//   node tools/bench/multiview-test.mjs [--relay]
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import { serve, freePort } from '../lib/serve.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');

// the pretend headset: page side, installed before the page's scripts (proj: offer XRWebGLBinding.createProjectionLayer)
const FAKE = ({ proj }) => {
  const F = window.__fx = { time: 0, session: null, made: [] };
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
    requestSession: async (mode, init) => { const s = new Session(mode, ['viewer', 'local', ...((init && init.optionalFeatures) || []).filter(f => f !== 'hand-tracking')]); F.session = s; return s; } } });
};

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let bad = 0;
const say = (ok, line) => { if (!ok) bad++; console.log((ok ? 'ok   ' : 'FAIL ') + line); };

async function variant(base, q, proj, expect) {
  const ctx = await browser.newContext({ viewport: { width: 800, height: 600 } });
  await ctx.addInitScript(FAKE, { proj });
  const page = await ctx.newPage(), errs = [];
  page.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 200)); });
  page.on('pageerror', e => errs.push(String(e.message).slice(0, 200)));
  await page.goto(base + 'bench/exp/multiview/mv.html?' + q + '&win=1000');
  await page.waitForFunction(() => window.MV && window.MV.state().phase !== 'loading', null, { timeout: 120000 });
  await page.waitForFunction(() => window.MV.info().preview, null, { timeout: 60000 });
  const pre = await page.evaluate(() => window.MV.info());
  // into the pretend session with a real click (the button is #benchEnter, as the adb helper presses it)
  await page.click('#benchEnter');
  await page.waitForFunction(() => window.MV.state().xr, null, { timeout: 30000 });
  // (three.js r187's WebGPURenderer starts its XR loop after an await: a few frames first)
  const xr = await page.evaluate(async () => {
    const F = window.__fx; F.step(5); await new Promise(r => setTimeout(r, 50));
    for (let k = 0; k < 4; k++) { F.step(125); await new Promise(r => setTimeout(r, 10)); }
    return { info: window.MV.info(), made: F.made, px: F.layerPixels(), shim: !!F.shim };
  });
  const I = xr.info, w = I.windows[I.windows.length - 1] || {}, mv = I.mv, objs = pre.objects;
  const line = `${q}: r${I.three}, ${objs} objects; page frame ${pre.preview.calls} draws ${pre.preview.tris} tris; XR ${xr.made.join(', ')}; ` +
    `window ${w.n} frames, draws ${w.calls}, tris ${w.tri}, js ${w.js} ms; GL a frame ${I.gl ? I.gl.total + ' (draw ' + I.gl.draw + ', uniform ' + I.gl.uniform + ', viewport ' + I.gl.viewport + ')' : 'none'}; ` +
    `multiview ${mv.active ? 'ACTIVE' : 'off'} (renderer ${mv.rendererSays}, attach ${JSON.stringify(mv.attachCalls)}, shaders ${mv.mvShaders}/${mv.shaders}, supported ${mv.supported.join(' ') || 'none'}, MS call on OVR ${mv.msMethodOnOVR}${xr.shim ? ' (the test\'s stand-in)' : ''}); ` +
    `context aa ${I.contextAA}; layer ${I.session && I.session.layer ? I.session.layer.type + ' ' + I.session.layer.w + 'x' + I.session.layer.h + ' x' + (I.session.layer.arrayLength || 1) : '?'}; target ${JSON.stringify(I.session && I.session.target)}; lit pixels ${JSON.stringify(xr.px)}; ` +
    `errors ${errs.length ? errs.join(' | ') : 'none'}`;
  const ok = expect(I, pre, errs, xr);
  say(ok === true, line + (ok === true ? '' : ' -> ' + ok));
  await ctx.close();
  return I;
}

const srv = await serve(ROOT, { port: 0 });
const base = 'http://127.0.0.1:' + srv.port + '/';
const noErr = errs => !errs.length || 'console errors';
const two = (I, n) => { const w = I.windows[I.windows.length - 1]; return w && w.calls === 2 * (17 + n) ? true : 'expected ' + 2 * (17 + n) + ' draws, got ' + (w && w.calls); };
// (with out=srgb WebGPURenderer draws one more a frame: its own output pass, from a target of its own)
const one = (I, n, extra = 0) => { const w = I.windows[I.windows.length - 1]; return w && w.calls === 17 + n + extra ? true : 'expected ' + (17 + n + extra) + ' draws, got ' + (w && w.calls); };
const twoGpu = (I, n, extra = 0) => { const w = I.windows[I.windows.length - 1]; return w && w.calls === 2 * (17 + n) + extra ? true : 'expected ' + (2 * (17 + n) + extra) + ' draws, got ' + (w && w.calls); };
const aaCtx = (I, want) => (I.contextAA === want ? true : 'the context antialias is ' + I.contextAA);
const all = (...c) => { for (const x of c) if (x !== true) return x; return true; };
try {
  await variant(base, 'three=128&n=0', false, (I, p, e) => all(noErr(e), two(I, 0)));
  await variant(base, 'three=128&n=200', false, (I, p, e) => all(noErr(e), two(I, 200)));
  await variant(base, 'three=new&n=0', true, (I, p, e) => all(noErr(e), two(I, 0)));
  await variant(base, 'three=new&n=200', true, (I, p, e) => all(noErr(e), two(I, 200)));
  await variant(base, 'three=new&n=0&layer=base', true, (I, p, e) => all(noErr(e), two(I, 0)));
  await variant(base, 'three=new&r=gpu&n=0', true, (I, p, e) => all(noErr(e), I.mv.active ? 'multiview active without asking' : true, twoGpu(I, 0), aaCtx(I, true)));
  await variant(base, 'three=new&r=gpu&n=0&out=srgb', true, (I, p, e) => all(noErr(e), twoGpu(I, 0, 1), aaCtx(I, false)));
  await variant(base, 'three=new&mv=1&n=0&aa=0', true, (I, p, e, xr) => all(noErr(e), I.mv.active ? true : 'multiview not active', one(I, 0), xr.px && xr.px[0] > 0 && xr.px[1] > 0 ? true : 'nothing drawn in a view'));
  await variant(base, 'three=new&mv=1&n=200&aa=0', true, (I, p, e) => all(noErr(e), I.mv.active ? true : 'multiview not active', one(I, 200)));
  // (with antialias on: the stand-in ignores the samples, so this shows only that the path runs)
  await variant(base, 'three=new&mv=1&n=0&aa=1', true, (I, p, e) => all(noErr(e), I.mv.active ? true : 'multiview not active', one(I, 0), aaCtx(I, true)));
  await variant(base, 'three=new&mv=1&n=0&aa=1&out=srgb', true, (I, p, e) => all(noErr(e), I.mv.active ? true : 'multiview not active', one(I, 0, 1)));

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
  const job = await api('/api/bench/jobs', { hs: 'mvtest01', need: 'any', steps: [{ cmd: 'report' }, { cmd: 'measure', sec: 2 }, { cmd: 'set', name: 'go', value: 'three=128&n=5&win=1000' }] });
  say(job.status === 201, 'job posted: ' + JSON.stringify(job.j));
  let r = null;
  for (let k = 0; k < 120; k++) { r = await api('/api/bench/jobs/' + job.j.id); if (r.j && /done|failed|expired|cancelled/.test(r.j.state)) break; await new Promise(res => setTimeout(res, 500)); }
  const steps = (r.j && r.j.result && r.j.result.steps) || [];
  say(r.j && r.j.state === 'done' && r.j.result.ok, 'job ' + (r.j && r.j.state) + ': ' + steps.map(s => s.cmd + ' ' + (s.ok ? 'ok' : 'NO ' + s.err)).join('; '));
  const m = steps.find(s => s.cmd === 'measure');
  if (m) say(m.out.n > 0 && m.out.mv && m.out.mv.active, `measure: ${m.out.n} frames, mean ${m.out.mean} ms, draws ${m.out.calls}, multiview ${m.out.mv.active}`);
  await page.waitForURL(/three=128/, { timeout: 30000 }).then(() => say(true, 'set name=go moved the page to ' + page.url().replace(rbase, ''))).catch(() => say(false, 'set name=go did not move the page'));
  await ctx.close();
}
console.log(bad ? bad + ' failed' : 'all ok');
process.exitCode = bad ? 1 : 0;
