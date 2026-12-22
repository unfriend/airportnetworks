// The laptop's lens, checked on its own page (src/test-lens.html: a stand-in for D3 and a small scene), in software
// graphics: what it cannot say is how fast a laptop draws it. A line a check, then a summary; exits 1 on a failure.
//   steps   each step on and off, 0 byte for byte the page without lens.js, the same picture twice, the film curve alone
//           within 2 % of the finished picture (test N), the curve's text the same as the look's (sets/look.js)
//   size    resizing there and back, 1 and 2 pixels a point, a canvas over the 2.35 million pixels
//   fail    a failure forced at every program, target and draw, a black picture, a lost context: each time the same frame
//           drawn straight, byte for byte, one line in the console, everything freed
//   state   what the renderer had before a frame it has after it; dispose, a headset's session: every target freed; nothing
//           is made while a headset draws
//   look    against a true lens (many openings added up): no halo, no spark, no band, the focus sharp, the glow steady
//   pace    the quality steps, fed with made-up frame times
// usage: node packages/dive3/src/test-lens.mjs [--only steps,fail] [--pics <dir>]     (each part under a minute, about)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { serve } from '../../../tools/lib/serve.mjs';
import { launch } from '../../../tools/lib/browser.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, '..', '..', '..');
const args = process.argv.slice(2), opt = n => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };
const only = opt('--only') ? new Set(opt('--only').split(',')) : null, pics = opt('--pics');
let fails = 0, oks = 0;
const check = (id, cond, m) => { if (cond) oks++; else fails++; console.log(`${cond ? 'ok  ' : 'FAIL'} ${id}: ${m}`); };
const PLAIN = 'glow:0,air:0,shade:0,vignette:0,grade:0,grain:0';

// what the page needs beside its own V: pictures kept by name and compared, the renderer's state as one string
const KIT = () => {
  const K = window.K = { pic: {}, warns: [] }, w0 = console.warn; console.warn = (...a) => { K.warns.push(a.join(' ')); w0.apply(console, a); };
  K.shot = (name, dt) => { const ok = V.frame(dt); K.pic[name] = V.read(); return ok; };
  K.diff = (a, b) => { const A = K.pic[a], B = K.pic[b]; if (A.w !== B.w || A.h !== B.h) return { n: -1, max: 255, over: 1 }; let n = 0, max = 0, s = 0, over = 0; const N = A.w * A.h;
    for (let i = 0; i < 4 * N; i += 4) { const d = Math.max(Math.abs(A.b[i] - B.b[i]), Math.abs(A.b[i + 1] - B.b[i + 1]), Math.abs(A.b[i + 2] - B.b[i + 2])); if (d) n++; if (d > max) max = d; if (d > 5) over++; s += d; } return { n, max, mean: s / N, over: over / N }; };
  // the same over the pixels that lie in something, not on an edge (four samples mixed before the curve are not those mixed after it)
  K.inside = (a, b) => { const A = K.pic[a], B = K.pic[b], w = A.w; let n = 0, over = 0, max = 0; for (let y = 1; y < A.h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = 4 * (y * w + x); let e = 0, d = 0; for (let c = 0; c < 3; c++) { for (const j of [4, -4, 4 * w, -4 * w]) e = Math.max(e, Math.abs(B.b[i + c] - B.b[i + c + j])); d = Math.max(d, Math.abs(A.b[i + c] - B.b[i + c])); } if (e > 8) continue; n++; if (d > 5) over++; if (d > max) max = d; } return { n, over: over / n, max }; };
  K.url = name => { const o = K.pic[name], c = document.createElement('canvas'); c.width = o.w; c.height = o.h; const x = c.getContext('2d'), d = x.createImageData(o.w, o.h);
    for (let y = 0; y < o.h; y++) d.data.set(o.b.subarray((o.h - 1 - y) * o.w * 4, (o.h - y) * o.w * 4), y * o.w * 4); for (let k = 3; k < d.data.length; k += 4) d.data[k] = 255; x.putImageData(d, 0, 0); return c.toDataURL('image/png'); };
  K.mem = () => { const i = renderer.info; return [i.memory.textures, i.memory.geometries, i.programs.length].join(' '); };
  K.state = () => { const g = renderer.getContext(), c = new THREE.Color(), v = new THREE.Vector4(), f = a => Array.from(a).join(); renderer.getClearColor(c);
    return JSON.stringify({ rt: renderer.getRenderTarget() && 1, fb: g.getParameter(g.FRAMEBUFFER_BINDING) && 1, auto: renderer.autoClear, reset: renderer.info.autoReset, view: f(renderer.getViewport(v)), sc: f(renderer.getScissor(v)), st: renderer.getScissorTest(),
      glv: f(g.getParameter(g.VIEWPORT)), gls: f(g.getParameter(g.SCISSOR_BOX)), glt: g.isEnabled(g.SCISSOR_TEST), clear: c.getHexString() + renderer.getClearAlpha(), cam: f(camera.projectionMatrix.elements) + f(camera.matrixWorld.elements), sort: renderer.sortObjects, ruler: GL.sets.scale.group.visible, tone: renderer.toneMapping }); };
};
const srv = await serve(root), base = srv.url.replace(/\/$/, '') + '/packages/dive3/src/test-lens.html?bar=0&', b = await launch('soft');
async function open(q, w = 480, h = 300) {
  const pg = await b.newPage({ viewport: { width: w, height: h } }); pg.bad = [];
  pg.on('pageerror', e => pg.bad.push(e.message)); pg.on('console', m => { if (m.type() === 'error' || (m.type() === 'warning' && !/ReadPixels/.test(m.text()))) pg.bad.push(m.text().slice(0, 300)); });
  await pg.goto(base + q); await pg.waitForFunction(() => window.__ready, null, { timeout: 30000, polling: 100 }); await pg.evaluate(KIT); return pg;
}
async function save(pg, name) { if (!pics) return; const u = await pg.evaluate(n => K.url(n), name); fs.writeFileSync(path.join(pics, name + '.png'), Buffer.from(u.split(',')[1], 'base64')); }

const PARTS = {
  async steps() {
    const p0 = await open('z=-5.2&nolens'); const plain = await p0.evaluate(() => { V.frame(); K.shot('a'); let h = ''; const a = K.pic.a.b; for (let i = 0; i < a.length; i += 0x8000) h += String.fromCharCode.apply(null, a.subarray(i, i + 0x8000)); return { s: btoa(h), mem: K.mem() }; }); await p0.close();
    const pg = await open('z=-5.2&step=0');
    const r = await pg.evaluate(plain => {
      const o = {}, bin = atob(plain.s), a = K.pic.plain = { w: innerWidth, h: innerHeight, b: Uint8Array.from(bin, c => c.charCodeAt(0)) }; o.px = a.b.length;
      V.frame(); o.r0 = K.shot('s0'); o.d0 = K.diff('plain', 's0'); o.mem = K.mem();
      for (const n of [1, 2, 3]) { LENS.set(n, false); o['r' + n] = K.shot('s' + n); K.shot('t' + n); o['same' + n] = K.diff('s' + n, 't' + n).n; }
      o.d10 = K.diff('s1', 's0'); o.d21 = K.diff('s2', 's1'); o.d32 = K.diff('s3', 's2');
      LENS.set(0, false); o.back = K.shot('b0'); o.dback = K.diff('plain', 'b0').n; LENS.set(3, false); K.shot('b3'); o.again = K.diff('s3', 'b3').n;
      for (const k in LENS.tune) LENS.tune[k] = 0; LENS.set(1, false); K.shot('n'); o.n = K.inside('n', 's0'); LENS.set(3, false); K.shot('n3'); o.n3 = K.inside('n3', 's0'); return o;
    }, plain);
    check('steps', r.r0 === false && r.d0.n === 0, `step 0 is the page without lens.js, byte for byte (${r.d0.n} of ${r.px / 4} pixels differ)`);
    check('steps', r.mem === plain.mem, `step 0 makes nothing (textures, geometries, programs: ${r.mem}; without lens.js ${plain.mem})`);
    check('steps', r.r1 && r.r2 && r.r3, 'steps 1, 2 and 3 draw the frame');
    check('steps', r.d10.over > 0.01 && r.d21.over > 0.05 && r.d32.over > 0.05, `each step shows (pixels changed by more than 2 %: 1 over 0 ${(100 * r.d10.over).toFixed(0)} %, 2 over 1 ${(100 * r.d21.over).toFixed(0)} %, 3 over 2 ${(100 * r.d32.over).toFixed(0)} %)`);
    check('steps', !r.same1 && !r.same2 && !r.same3, 'the same moment drawn twice is the same picture, at every step');
    check('steps', r.back === false && r.dback === 0 && r.again === 0, 'off again: the straight picture; on again: the same as before');
    check('steps', r.n.over < 0.001, `N, the film curve alone (LENS.tune all 0) at step 1 against step 0: ${(100 * r.n.over).toFixed(3)} % of ${r.n.n} pixels (edges left out) are over 2 %, at most ${r.n.max} of 255`);
    check('steps', r.n3.over < 0.001, `the same at step 3: ${(100 * r.n3.over).toFixed(3)} %, at most ${r.n3.max}`);
    check('steps', !pg.bad.length, 'no error in the page ' + pg.bad.slice(0, 2).join(' | ')); await pg.close();
    const f = path.join(here, 'sets', 'look.js'), line = s => { const m = /vec3 d3Curve\(vec3 c\)\s*\{[^}]*\}/.exec(s); return m && m[0].replace(/\s+/g, ''); }, mine = line(fs.readFileSync(path.join(here, 'sets', 'lens.js'), 'utf8'));
    if (fs.existsSync(f)) check('steps', mine && mine === line(fs.readFileSync(f, 'utf8')), 'd3Curve is the look\'s, letter for letter'); else console.log('--   steps: sets/look.js is not here: d3Curve not compared with it');
  },
  async size() {
    const pg = await open('z=-5.2&step=3', 480, 300);
    const at = (n, o) => pg.evaluate(([n, o]) => { V.frame(); const ok = K.shot(n), g = renderer.getContext(); return { ok, mem: K.mem(), w: g.drawingBufferWidth, h: g.drawingBufferHeight }; }, [n, o]);
    const a = await at('a'); await pg.setViewportSize({ width: 700, height: 260 }); await pg.waitForFunction(() => renderer.getContext().drawingBufferWidth === 700, null, { polling: 50 }); const c = await at('c');
    await pg.setViewportSize({ width: 480, height: 300 }); await pg.waitForFunction(() => renderer.getContext().drawingBufferWidth === 480, null, { polling: 50 }); const d = await at('d');
    check('size', a.ok && c.ok && d.ok && c.w === 700, 'drawn before, between and after two changes of size'); check('size', (await pg.evaluate(() => K.diff('a', 'd').n)) === 0, 'back at the first size: the first picture, byte for byte');
    check('size', a.mem === d.mem, `nothing left over (${a.mem}; after ${d.mem})`);
    // two pixels a point: the same picture, finer. Averaged down it is the coarse one but for its edges
    const two = await pg.evaluate(() => { for (const k of ['grain']) LENS.tune[k] = 0; K.shot('one'); renderer.setPixelRatio(2); V.frame(); const ok = K.shot('two'), A = K.pic.one, B = K.pic.two; let s = 0; for (let y = 0; y < A.h; y++) for (let x = 0; x < A.w; x++) for (let c = 0; c < 3; c++) { const i = 4 * (2 * y * B.w + 2 * x) + c, j = i + 4 * B.w; s += Math.abs((B.b[i] + B.b[i + 4] + B.b[j] + B.b[j + 4]) / 4 - A.b[4 * (y * A.w + x) + c]); } return { ok, w: B.w, h: B.h, m: s / (3 * A.w * A.h) }; });
    check('size', two.ok && two.w === 960 && two.h === 600 && two.m < 4, `2 pixels a point: ${two.w} x ${two.h}, the same picture finer (mean difference ${two.m.toFixed(2)} of 255)`);
    check('size', !pg.bad.length, 'no error in the page ' + pg.bad.slice(0, 2).join(' | ')); await pg.close();
    const big = await open('z=-5.2&step=3', 2240, 1300);
    const r = await big.evaluate(() => { let most = 0; const s0 = renderer.setRenderTarget; renderer.setRenderTarget = function (t) { if (t) most = Math.max(most, t.width * t.height); return s0.apply(this, arguments); }; const ok = K.shot('big'); renderer.setRenderTarget = s0; LENS.set(0, false); K.shot('raw'); return { ok, most, w: K.pic.big.w, h: K.pic.big.h, d: K.diff('big', 'raw').mean }; });
    check('size', r.ok && r.most <= 2.36e6 && r.w === 2240, `a canvas of ${(r.w * r.h / 1e6).toFixed(2)} million pixels: the largest target ${(r.most / 1e6).toFixed(2)} million`); check('size', r.d < 40, `and the picture is there (mean difference from the straight one ${r.d.toFixed(1)})`);
    await save(big, 'big'); check('size', !big.bad.length, 'no error in the page ' + big.bad.slice(0, 2).join(' | ')); await big.close();
  },
  async fail() {
    const pg = await open('z=-5.2&step=0', 320, 200);
    await pg.evaluate(() => {
      const g = renderer.getContext(); V.frame(); K.shot('s0'); K.m0 = K.mem(); K.st0 = K.state();
      // one try: set up the fault, draw, take it away; what came of it
      K.try = (name, on) => { LENS.why = ''; LENS.dispose(); LENS.set(3, false); K.warns.length = 0; const undo = on() || (() => {}); let ok, thrown = ''; try { ok = K.shot('f'); } catch (e) { thrown = String(e); } undo();
        while (g.getError());
        const o = { name, ok, thrown, step: LENS.step, fin: D3.u.uFin.value, why: LENS.why, d: thrown ? -1 : K.diff('s0', 'f').n, mem: K.mem() === K.m0 ? '' : K.mem() + ' for ' + K.m0, state: K.state() === K.st0, warns: K.warns.filter(w => /lens is off/.test(w)).length };
        const next = V.frame(); o.next = next === false && LENS.step === 0 && K.warns.filter(w => /lens is off/.test(w)).length === o.warns; return o; };
    });
    const good = o => o.ok === false && !o.thrown && o.step === 0 && o.fin === 1 && o.d === 0 && !o.mem && o.state && o.warns === 1 && o.next && o.why;
    const say = list => { const bad = list.filter(o => !good(o)); return bad.length ? JSON.stringify(bad[0]) : list.map(o => o.name).join(', '); };
    const prog = await pg.evaluate(() => Object.keys(LENS.FS).map(k => { const s = LENS.FS[k]; return K.try(k, () => { LENS.FS[k] = s.replace('void main() {', 'void main() { no_such_thing = 1.0;'); return () => { LENS.FS[k] = s; }; }); }));
    check('fail', prog.length === 8 && prog.every(good), 'a program that does not compile: ' + say(prog));
    const tg = await pg.evaluate(() => { const g = renderer.getContext(), out = [], c0 = g.checkFramebufferStatus; for (let n = 1; n < 40; n++) { let i = 0, hit = false; const o = K.try('target ' + n, () => { g.checkFramebufferStatus = function (t) { if (++i === n) { hit = true; return g.FRAMEBUFFER_UNSUPPORTED; } return c0.call(g, t); }; return () => { delete g.checkFramebufferStatus; }; }); if (!hit) { LENS.set(0, false); break; } out.push(o); } return out; });
    check('fail', tg.length > 10 && tg.every(good), `a target that is not complete, at each of the ${tg.length} times it is asked: ` + (tg.every(good) ? 'drawn straight' : say(tg)));
    const dr = await pg.evaluate(() => { const out = [], r0 = renderer.render; for (let n = 1; n < 60; n++) { let i = 0, hit = false; const o = K.try('draw ' + n, () => { renderer.render = function (s, c) { if (LENS.step && ++i === n) { hit = true; throw Error('made up'); } return r0.call(renderer, s, c); }; return () => { renderer.render = r0; }; }); if (!hit) { LENS.set(0, false); break; } out.push(o); } return out; });
    check('fail', dr.length >= 14 && dr.every(good), `an error thrown in each of the ${dr.length} draws: ` + (dr.every(good) ? 'drawn straight' : say(dr)));
    const rest = await pg.evaluate(() => { const g = renderer.getContext(), s = LENS.FS.finish, r0 = renderer.render, x0 = renderer.extensions.has; return [
      K.try('a black picture', () => { LENS.FS.finish = s.replace('o = vec4(col, 1.0);', 'o = vec4(0.0, 0.0, 0.0, 1.0);'); return () => { LENS.FS.finish = s; }; }),
      K.try('an error of the graphics card', () => { let i = 0; renderer.render = function (a, c) { if (++i === 3) g.enable(1); return r0.call(renderer, a, c); }; return () => { renderer.render = r0; }; }),
      K.try('no half-float targets', () => { renderer.extensions.has = n => !/color_buffer/.test(n) && x0.call(renderer.extensions, n); return () => { renderer.extensions.has = x0; }; }),
      K.try('LENS.fail called by the story', () => { LENS.fail('asked'); })]; });
    check('fail', rest.slice(0, 3).every(good) && rest[3].d === 0 && rest[3].step === 0, say(rest.slice(0, 3)) + '; and LENS.fail called from outside');
    const fine = await pg.evaluate(() => { LENS.set(3, false); const ok = K.shot('ok3'); return ok && LENS.step === 3; }); check('fail', fine, 'with no fault it draws again (LENS.set(3))');
    const lost = await pg.evaluate(async () => { const g = renderer.getContext(), x = g.getExtension('WEBGL_lose_context'); LENS.set(3, false); K.warns.length = 0; x.loseContext(); await new Promise(r => setTimeout(r, 300)); const o = {}; try { o.ok = V.frame(); o.step = LENS.step; o.fin = D3.u.uFin.value; o.why = LENS.why; o.warns = K.warns.filter(w => /lens is off/.test(w)).length; V.frame(); } catch (e) { o.thrown = String(e); }
      x.restoreContext(); await new Promise(r => setTimeout(r, 500)); try { V.frame(); o.back = K.shot('back'); o.d = K.diff('s0', 'back').n; } catch (e) { o.thrown2 = String(e); } return o; });
    check('fail', lost.ok === false && !lost.thrown && lost.step === 0 && lost.fin === 1 && lost.warns === 1, 'a lost context: ' + (lost.thrown || lost.why)); check('fail', !lost.thrown2 && lost.d === 0, `given back, the page draws straight again (${lost.thrown2 || lost.d + ' pixels differ'})`);
    await pg.close();
  },
  async state() {
    const pg = await open('z=-5.2&step=0', 320, 200);
    const r = await pg.evaluate(() => {
      const o = { same: [], info: [] }; V.frame(); V.frame(); const m0 = K.mem(), c0 = [renderer.info.render.calls, renderer.info.render.triangles].join();
      renderer.setClearColor(0x203040, 0.5); renderer.setScissor(7, 5, 200, 100); renderer.setViewport(3, 4, 260, 170);
      for (const n of [0, 1, 2, 3]) { LENS.set(n, false); V.frame(); const a = K.state(); V.frame(); const b = K.state(); o.same.push(a === b && b === (o.first = o.first || a)); o.info.push([renderer.info.render.calls, renderer.info.render.triangles].join()); }
      renderer.autoClear = false; renderer.info.autoReset = false; { const a = K.state(); V.frame(); o.odd = K.state() === a; } renderer.autoClear = true; renderer.info.autoReset = true;
      const m1 = K.mem(); for (let i = 0; i < 12; i++) V.frame(); o.grow = K.mem() === m1; o.on = m1; o.off = m0; o.c0 = c0;
      renderer.xr.isPresenting = true; { const s = D3.u.uFin.value; o.xr = LENS.draw(renderer, scene, camera, V.Z, V.t, 0.016); } renderer.xr.isPresenting = false;
      renderer.xr.dispatchEvent({ type: 'sessionstart' }); o.session = K.mem(); V.frame(); o.after = K.mem() === m1;
      LENS.dispose(); o.gone = K.mem(); LENS.dispose(); V.frame(); o.reborn = K.mem() === m1; LENS.set(0, false); LENS.dispose(); o.gone2 = K.mem();
      // a session from the start: nothing is ever made
      renderer.xr.isPresenting = true; LENS.set(3, false); const m2 = K.mem(); o.warm = LENS.warm(renderer); for (let i = 0; i < 3; i++) V.frame(); o.none = K.mem() === m2; renderer.xr.isPresenting = false;
      let k = 0; while (LENS.warm(renderer)) k++; o.pieces = k; return o; });
    check('state', r.same.every(Boolean) && r.odd, 'target, clearing, clear colour, viewport, scissor, camera, ruler, counts\' own reset: as before the frame, at every step');
    check('state', new Set(r.info).size === 1 && r.info[0] === r.c0, `the counts (draws, triangles) are the story's own at every step (${r.info.join(' / ')})`);
    check('state', r.grow, 'nothing more is made after the first frame (12 frames)');
    const [t, g, p] = r.off.split(' ').map(Number), [t1, g1, p1] = r.session.split(' ').map(Number), [t2] = r.on.split(' ').map(Number);
    check('state', t1 - t === 2 && t2 > t1 && r.after, `a headset's session starts: ${t2 - t1} textures of targets freed, the two noises and the programs stay (${r.session}); the page afterwards has them again`);
    check('state', r.gone === r.off && r.gone2 === r.off && r.reborn, `dispose frees everything (textures, geometries, programs: ${r.on} to ${r.gone}; before the lens ${r.off}), twice does no harm, and the next frame starts it again`);
    check('state', r.xr === false && r.none && r.warm === false, 'while a headset draws: false, and nothing made'); check('state', r.pieces === 9, `LENS.warm makes it in ${r.pieces} pieces, one a call`);
    check('state', !pg.bad.length, 'no error in the page ' + pg.bad.slice(0, 2).join(' | ')); await pg.close();
  },
  async look() {
    const pg = await open(`z=-8&step=3&noscale&tune=${PLAIN}`, 720, 450);
    await pg.evaluate(() => {
      K.lum = n => { const o = K.pic[n], l = new Float32Array(o.w * o.h); for (let i = 0; i < l.length; i++) l[i] = 0.3 * o.b[4 * i] + 0.6 * o.b[4 * i + 1] + 0.1 * o.b[4 * i + 2]; return l; };
      // single pixels lighter or darker than all eight round them by more than k
      // (with m: only new ones: the picture m has no such pixel within one, and not this value here)
      K.dots = (n, k, m) => { const l = K.lum(n), { w, h } = K.pic[n], lm = m && K.lum(m), set = m && K.dots(m, k * 0.6).set, out = new Uint8Array(w * h), old = i => set && (Math.abs(l[i] - lm[i]) < 6 || [0, 1, -1, w, -w, w + 1, w - 1, 1 - w, -1 - w].some(e => set[i + e])); let hi = 0, lo = 0; for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; let a = 0, b = 255; for (let e = -1; e <= 1; e++) for (let f = -1; f <= 1; f++) if (e || f) { const v = l[i + e * w + f]; if (v > a) a = v; if (v < b) b = v; } if (l[i] > a + k) { out[i] = 1; if (!old(i)) hi++; } if (l[i] < b - k) { out[i] = 1; if (!old(i)) lo++; } } return { hi, lo, set: out }; };
      // how far a blur goes past the lightest and the darkest there is within r pixels in the sharp picture (never, if it only mixes)
      K.past = (n, m, r) => { const { w, h } = K.pic[n], run = (src, f) => { const t = new Float32Array(w * h), o = new Float32Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let v = src[y * w + x]; for (let e = Math.max(0, x - r); e <= Math.min(w - 1, x + r); e++) v = f(v, src[y * w + e]); t[y * w + x] = v; } for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let v = t[y * w + x]; for (let e = Math.max(0, y - r); e <= Math.min(h - 1, y + r); e++) v = f(v, t[e * w + x]); o[y * w + x] = v; } return o; };
        const a = K.lum(n), s = K.lum(m), hi = run(s, Math.max), lo = run(s, Math.min); let c = 0, far = 0; for (let i = 0; i < a.length; i++) { const d = Math.max(a[i] - hi[i], lo[i] - a[i]); if (d > far) far = d; if (d > 3) c++; } return { c, far }; };
      K.edge = (n, x0, y0, x1, y1) => { const l = K.lum(n), { w, h } = K.pic[n]; let s = 0; for (let y = Math.round(y0 * h); y < y1 * h; y++) for (let x = Math.round(x0 * w); x < x1 * w; x++) { const i = (h - 1 - y) * w + x; s += (l[i] - l[i - 1]) ** 2 + (l[i] - l[i - w]) ** 2; } return s; };
    });
    const r = await pg.evaluate(() => { const o = {}; K.shot('lens'); LENS.set(1, false); K.shot('sharp'); LENS.set(3, false); V.truth(120); K.pic.truth = V.read(); o.d = K.diff('lens', 'truth'); o.none = K.diff('sharp', 'truth'); { const a = K.dots('lens', 24, 'sharp'); o.dots = [a.hi, a.lo]; } o.past = K.past('lens', 'sharp', Math.ceil(0.032 * innerHeight) + 3);
      const box = [0.42, 0.42, 0.6, 0.68], far = [0.35, 0.0, 0.98, 0.1]; o.focus = K.edge('lens', ...box) / K.edge('sharp', ...box); o.tfocus = K.edge('truth', ...box) / K.edge('sharp', ...box); o.far = K.edge('lens', ...far) / K.edge('sharp', ...far); return o; });
    check('look', r.d.mean < 0.4 * r.none.mean && r.d.mean < 6, `against a true lens of 120 openings: mean difference ${r.d.mean.toFixed(1)} of 255 (${r.none.mean.toFixed(1)} without the blur)`);
    check('look', r.past.far < 6 && r.past.c < 40, `no halo: the blur never goes past the lightest or darkest round about (at most ${r.past.far.toFixed(1)} of 255, ${r.past.c} pixels over 3)`);
    check('look', r.dots[0] + r.dots[1] === 0, `no spark: single pixels standing out that the sharp picture has not: ${r.dots.join(' light, ')} dark`);
    check('look', r.focus > 0.95 * r.tfocus && r.far < 0.25, `about the balls at the focus ${(100 * r.focus).toFixed(0)} % of the edges stay (a true lens ${(100 * r.tfocus).toFixed(0)} %), the far ground ${(100 * r.far).toFixed(0)} %`);
    await save(pg, 'truth'); await save(pg, 'lens'); await save(pg, 'sharp');
    // the whole look, and the glow as a small lamp drifts over the pixels: its light stays the same
    const g = await pg.evaluate(() => { const o = {}; for (const k in LENS.tune) LENS.tune[k] = 1; K.shot('full'); LENS.tune.grain = 0; K.shot('clean'); { const a = K.dots('clean', 24, 'lens'); o.dots = [a.hi, a.lo]; } let gr = 0, gs = 0; { const a = K.pic.full.b, b = K.pic.clean.b; for (let i = 0; i < a.length; i += 4) { const d = a[i] - b[i]; gr += d; gs += d * d; } o.grain = [gr / (a.length / 4), Math.sqrt(gs / (a.length / 4))]; }
      LENS.tune.grain = 1; const t = V.t; V.t = t + 0.05; K.shot('g1'); V.t = t + 0.25; K.shot('g2'); V.t = t; o.g1 = K.diff('full', 'g1').n; o.g2 = K.diff('g1', 'g2').n / (K.pic.g1.w * K.pic.g1.h);
      for (const k in LENS.tune) LENS.tune[k] = 0; LENS.set(1, false); root.visible = false; const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.02, 24, 16), D3.mat('dry', { body: 'void d3Body(inout Surf s, vec3 L) { s.alb = vec3(0.0); s.glow = vec3(9.0); }' })); scene.add(lamp); const sum = [];
      for (let i = 0; i < 9; i++) { lamp.position.set(0.3 + i * 0.00071, 0.2 + i * 0.00043, 0); LENS.tune.glow = 0; K.shot('l0'); LENS.tune.glow = 1; K.shot('l1'); const a = K.lum('l1'), b = K.lum('l0'); let s = 0; for (let j = 0; j < a.length; j++) s += a[j] - b[j]; sum.push(s); } scene.remove(lamp); root.visible = true; o.lamp = sum; return o; });
    const lo = Math.min(...g.lamp), hi = Math.max(...g.lamp), mean = g.lamp.reduce((a, c) => a + c) / 9;
    check('look', g.dots[0] + g.dots[1] === 0, `no spark in the whole look either (${g.dots.join(' light, ')} dark)`); check('look', mean > 50 && (hi - lo) / mean < 0.06, `the glow of a small lamp (9 pixels wide) keeps its light as it drifts over the pixels (within ${(100 * (hi - lo) / mean).toFixed(0)} %)`);
    check('look', Math.abs(g.grain[0]) < 0.5 && g.grain[1] > 0.5 && g.grain[1] < 4, `the grain: mean ${g.grain[0].toFixed(2)}, spread ${g.grain[1].toFixed(2)} of 255`); check('look', g.g2 > 0.3, `it changes with the time, five times a second (${(100 * g.g2).toFixed(0)} % of the pixels)`);
    await save(pg, 'full'); check('look', !pg.bad.length, 'no error in the page ' + pg.bad.slice(0, 2).join(' | ')); await pg.close();
    // bands: the plain backdrop, where 8 bits step slowly. How long the longest stretch of one value in a row is
    const p2 = await open('z=-1.2&step=1&noscale', 720, 450);
    const n = await p2.evaluate(() => { for (const o of root.children) o.visible = o.renderOrder === 90; const run = s => { const o = K.pic[s]; let all = 0, rows = 0; for (let y = 20; y < o.h; y += 20) { let best = 0, c = 0; for (let x = 1; x < o.w; x++) { const i = 4 * (y * o.w + x); c = o.b[i] === o.b[i - 4] ? c + 1 : 0; if (c > best) best = c; } all += best; rows++; } return all / rows; };
      LENS.set(0, false); K.shot('b0'); LENS.set(1, false); K.shot('b1'); LENS.set(3, false); K.shot('b3'); return [run('b0'), run('b1'), run('b3')]; });
    check('look', n[1] < 25 && n[2] < 25, `no band: over a plain backdrop the longest stretch of one value in a row is ${n[1].toFixed(0)} pixels (step 3 ${n[2].toFixed(0)}, straight ${n[0].toFixed(0)})`); await p2.close();
  },
  async pace() {
    const pg = await open('z=-5.2&step=3', 32, 24); await pg.evaluate(() => { scene.children.forEach(o => { o.visible = false; }); });
    const r = await pg.evaluate(() => {
      const o = {}, run = (s, fps, until) => { let t = 0; while (t < s) { const a = LENS.step; V.frame(1 / fps); t += 1 / fps; if (until && LENS.step !== a) return t; } return until ? null : LENS.step; };
      LENS.auto = false; run(8, 20); o.held = LENS.step; LENS.auto = true; LENS.set(3, false);
      o.first = run(3.2, 60); o.d1 = run(9, 30, true); o.s1 = LENS.step; o.d2 = run(9, 30, true); o.s2 = LENS.step; o.d3 = run(9, 30, true); o.s3 = LENS.step; o.stay = run(5, 30);
      o.u1 = run(20, 60, true); o.su = LENS.step; o.back = run(9, 30, true); o.sb = LENS.step; o.wait = run(60, 60, true); o.sw = LENS.step; o.u2 = run(20, 60, true); o.s22 = LENS.step;
      LENS.set(2, false); o.mid = run(12, 50); o.top = run(16, 60); LENS.set(3, false); run(3, 60); V.frame(5); run(2, 60); V.frame(8); o.pause = run(3, 60); LENS.set(1, true); o.kept = localStorage.getItem('dive3.lens'); LENS.set(3, false); o.kept2 = localStorage.getItem('dive3.lens'); return o; });
    const about = (x, a, b) => x !== null && x >= a && x <= b, f = x => x === null ? 'never' : x.toFixed(1) + ' s';
    check('pace', r.held === 3, 'held (LENS.auto false): 20 frames a second change nothing'); check('pace', r.first === 3 && about(r.d1, 2, 3.6) && r.s1 === 2, `30 frames a second: a step down after ${f(r.d1)}`);
    check('pace', about(r.d2, 2, 3.6) && r.s2 === 1 && about(r.d3, 2, 3.6) && r.s3 === 0 && r.stay === 0, `and on to 1 and 0 (${f(r.d2)}, ${f(r.d3)})`); check('pace', about(r.u1, 6, 8) && r.su === 1, `60 again: a step up after ${f(r.u1)}`);
    check('pace', about(r.back, 2, 3.6) && r.sb === 0 && about(r.wait, 41, 50) && r.sw === 1, `a step that fell back within 6 s is tried again only after ${f(r.wait)}`); check('pace', about(r.u2, 6, 8) && r.s22 === 2, `the next one up after ${f(r.u2)}`);
    check('pace', r.mid === 2 && r.top === 2, 'between 42 and 56 it stays, and never goes over the device\'s own choice'); check('pace', r.pause === 3, 'two long pauses are no slow machine'); check('pace', r.kept === '1' && r.kept2 === '1', 'LENS.set keeps the choice in this browser; LENS.set(n, false) does not');
    check('pace', !pg.bad.length, 'no error in the page ' + pg.bad.slice(0, 2).join(' | ')); await pg.close();
  },
};
for (const k of Object.keys(PARTS)) if (!only || only.has(k)) { const t = Date.now(); try { await PARTS[k](); } catch (e) { check(k, false, 'stopped: ' + String(e && e.message || e).slice(0, 400)); } console.log(`     ${k} took ${((Date.now() - t) / 1000).toFixed(0)} s`); }
await b.close(); await srv.close();
console.log(`${oks} ok, ${fails} failed`); process.exitCode = fails ? 1 : 0;
