// What one eye of a Quest 3 has to draw at story seconds, counted in software, and about how long that takes there. It does not
// replace the headset (src/gate.mjs measured the prices; bench.mjs whole measures the story), it says early which second is too dear.
// usage: node packages/ovary3d/src/cost.mjs "3,17,60" [--every 4] [--from 0 --to <the story's end>] [--json out.json] [--top 12]
//        node packages/ovary3d/src/cost.mjs --calibrate       the gate's own test scenes counted, beside what the headset took
// Each kind of drawing is counted in layers, three kinds a pass (red, green, blue; never alpha): how often a pixel is worked on, over the eye's 1680 x 1760. The view is the headset's:
// the engine's xrPlace, the eye at the seat, about 98 degrees across, 1680 x 1760 pixels. Labels and the panel are in the 3.5 ms.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { start, args } from './pages.mjs';
const { opt, flag, rest } = args, here = path.dirname(fileURLToPath(import.meta.url));
const END = JSON.parse(fs.readFileSync(new URL('./timeline.json', import.meta.url), 'utf8')).chapters.at(-1).b;   // the story's end, seconds
// ms a layer (measured 23 December 2026 on q3u: solid 0.9 to 1.15 by what it has; glass 0.5, backdrop 0.35), beads and threads fitted to the
// calibration below (a thread behind a bead costs what it costs in front, and more the more of the eye the threads are spread over:
// 1.15 a layer and 0.9 more by the share they cover); ms for 100,000 triangles; the empty eye with its panel
// (the planet's own: measured on q3u at 1.9 and 1.3 radii off; the middle of the eye costs more than its edges, so this is some 0.6 ms too cheap from two radii off and as much too dear close by)
export const PRICE = { 'fx-solid': 1, 'fx-floor': 1, 'fx-glass': .55, 'fx-back': .35, 'fx-beads': 1.9, 'fx-beads-far': 2.1, 'fx-threads': 1.15, 'fx-glow': .5, 'planet-ground': 5, 'planet-clouds': 1.2, 'planet-air': .8, other: .8, tri: .5, spread: .9, empty: 3.5, frame: 1000 / 90 };

function counter() {   // (in the page, inside the story: GL, FX, K, THREE, xrPlace, storyCam, storyT)
  const W = 1680, H = 1760, T = 1.15, r = GL.renderer, rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, depthBuffer: true, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  const cam = new THREE.PerspectiveCamera(); cam.projectionMatrix.makePerspective(-T * .05, T * .05, T * H / W * .05, -T * H / W * .05, .05, 200); cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); cam.matrixAutoUpdate = false;
  const made = new Map(), ch = new THREE.Vector4(), ORDER = Object.keys(PRICES).filter(k => /^fx-|^planet-|other/.test(k));
  const kind = m => { const n = FX.was(m).name; return PRICES[n] !== undefined ? n : 'other'; };
  function twin(m, geo) {
    const m0 = m;
    let o = made.get(m); if (o) { o.transparent = m.transparent; o.depthWrite = m.depthWrite; o.colorWrite = m.colorWrite; return o; }   // (as it is now: a wall that came in see-through and stands solid hides what is behind it; a pass for the depth alone fills no color)
    const U = { uCount: { value: new THREE.Vector4() } }, base = { side: m.side, depthTest: m.depthTest && FX.was(m).name !== 'fx-threads', depthWrite: m.depthWrite, colorWrite: m.colorWrite, transparent: m.transparent, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor };
    if (m.isShaderMaterial) { m = FX.was(m); const i = m.fragmentShader.lastIndexOf('void main('); o = new THREE.ShaderMaterial(Object.assign({ defines: m.defines, uniforms: Object.assign({}, m.uniforms, U), vertexShader: m.vertexShader, fragmentShader: 'uniform vec4 uCount;\n' + m.fragmentShader.slice(0, i) + m.fragmentShader.slice(i).replace('void main(', 'void main0(') + '\nvoid main() { main0(); gl_FragColor = uCount; }', glslVersion: m.glslVersion, extensions: m.extensions }, base)); }
    else o = new THREE.MeshBasicMaterial(Object.assign({ color: 0xffffff }, base));
    o.kind = kind(m0); o.toneMapped = false; made.set(m0, o); return o;
  }
  return function count(place) {
    const w = GL.world, keep = [w.position.clone(), w.quaternion.clone(), w.scale.clone()], px = K.U.uPx.value, ar = FX.u.uAR.value, fin = FX.u.uFin.value, vis = [], out = { layers: {}, tris: 0, draws: 0 };
    place(); w.updateMatrixWorld(true); GL.scene.updateMatrixWorld(true); K.U.uPx.value = H / 2; FX.u.uPx.value = H / 2; FX.u.uFin.value = 1; FX.u.uAR.value = 0;
    GL.scene.traverse(e => { if (e.isSprite || e.isLine) { vis.push([e, e.visible]); e.visible = false; } });
    const swap = [], see = (e, on) => { on = on && e.visible; if (on && e.isMesh && e.material && !Array.isArray(e.material)) { const m = e.material, o = twin(m); swap.push([e, m, o]); } for (const c of e.children) see(c, on); }; see(GL.scene, true);
    for (const [e, , o] of swap) e.material = o;
    const tt = r.getRenderTarget(), auto = r.autoClear, cc = new THREE.Color(), ca = r.getClearAlpha(); r.getClearColor(cc); r.setClearColor(0, 0); r.autoClear = true;
    const px1 = new Float32Array(4), L3 = [W >> 3, H >> 3], many = new Float32Array(4 * L3[0] * L3[1]);
    for (let k = 0; k < ORDER.length; k += 3) {
      const g = ORDER.slice(k, k + 3); if (!swap.some(s => g.includes(s[2].kind))) continue;
      for (const o of made.values()) { const i = g.indexOf(o.kind); ch.set(i === 0 ? 1 : 0, i === 1 ? 1 : 0, i === 2 ? 1 : 0, 0); if (o.uniforms) o.uniforms.uCount.value.copy(ch); else o.color.setRGB(ch.x, ch.y, ch.z); }
      r.setRenderTarget(rt); r.info.reset && r.info.autoReset; GL.lensOff = true; RAW.call(r, GL.scene, cam); out.draws = r.info.render.calls; out.tris = r.info.render.triangles;
      const gl = r.getContext(), tx = r.properties.get(rt.texture).__webglTexture; r.setRenderTarget(null);
      const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, f); const lv = Math.floor(Math.log2(Math.max(W, H))); gl.framebufferTexture2D(gl.READ_FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tx, lv); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.FLOAT, px1);
      if (g.includes('fx-threads')) { gl.framebufferTexture2D(gl.READ_FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tx, 3); gl.readPixels(0, 0, L3[0], L3[1], gl.RGBA, gl.FLOAT, many); let n = 0; for (let i = g.indexOf('fx-threads'); i < many.length; i += 4) if (many[i] > .1) n++; out.spread = +(4 * n / many.length).toFixed(3); } gl.bindFramebuffer(gl.READ_FRAMEBUFFER, null); gl.deleteFramebuffer(f); r.resetState && r.state.reset();
      g.forEach((n, i) => { if (px1[i] > 1e-4) out.layers[n] = +px1[i].toFixed(4); });
    }
    for (const [e, m] of swap) e.material = m; for (const [e, v] of vis) e.visible = v;
    r.setRenderTarget(tt); r.autoClear = auto; r.setClearColor(cc, ca); K.U.uPx.value = px; FX.u.uPx.value = px; FX.u.uFin.value = fin; FX.u.uAR.value = ar; w.position.copy(keep[0]); w.quaternion.copy(keep[1]); w.scale.copy(keep[2]); w.updateMatrixWorld(true);
    return out;
  };
}
export const msOf = c => PRICE.empty + c.tris / 1e5 * PRICE.tri + Object.entries(c.layers).reduce((s, [k, v]) => s + v * (PRICE[k] + (k === 'fx-threads' ? PRICE.spread * (c.spread || 0) : 0)), 0);
const line = (label, c) => { const ms = msOf(c); return `${label.padEnd(10)} ${ms.toFixed(1).padStart(5)} ms ${(100 * ms / PRICE.frame).toFixed(0).padStart(4)} %${ms > .85 * PRICE.frame ? ' OVER' : '     '} ${String(c.draws).padStart(3)} draws ${String(Math.round(c.tris / 1000)).padStart(4)}k  ${Object.entries(c.layers).sort((a, b) => b[1] * PRICE[b[0]] - a[1] * PRICE[a[0]]).map(([k, v]) => k.replace('fx-', '') + ' ' + v.toFixed(2)).join('  ')}`; };

const app = await start(), pg = await app.page({ w: 960, h: 540, noUi: true, lens: 0 }); if (pg.dead) { console.log(pg.errors.join('\n')); process.exit(1); }
await pg.p.evaluate(() => HOST.cur.peek('GL.seat = true'));   // (a scene that stands otherwise round you in a headset stands so here: src/pages.mjs)
await pg.p.evaluate(([src, P]) => { window.__cnt = HOST.cur.peek(`(() => { const PRICES = ${JSON.stringify(P)}, RAW = GL.renderer.render; return (${src})(); })()`); window.__place = HOST.cur.peek('(s => () => { const t = APP.t; xrPlace(storyCam(s), 0); xrApart(true); })'); }, [counter.toString(), PRICE]);
if (flag('--calibrate')) {
  const src = fs.readFileSync(path.join(here, 'gate.mjs'), 'utf8'), a = src.indexOf('async function gate('), b = src.indexOf('\n}\n', a) + 2;
  const names = ['solid', 'beads', 'links', 'linkhalf', 'beadnear', 'linknear', 'net', 'netnear', 'trisA'], took = { solid: .9, beads: 1.04, links: 2.83, linkhalf: 1.34, beadnear: 1.63, linknear: 5.56, net: 4.37, netnear: 6.02, trisA: 1.33 };
  await pg.at(30);
  const got = await pg.p.evaluate(async ([src, names]) => HOST.cur.peek(`(async (names, count) => { ${src}
    const seen = []; const cam = HOST.renderer.xr.getCamera(); cam.matrixWorld.identity();
    const api = { peek: e => (e === 'GL' ? GL : K.U.uPx), frames: () => new Promise(r => setTimeout(r, 5)), wait: () => { GL.scene.traverse(e => { if (e.updateMatrixWorld && e.constructor === THREE.Object3D && Object.prototype.hasOwnProperty.call(e, 'updateMatrixWorld')) e.updateMatrixWorld(); }); return new Promise(r => setTimeout(r, 5)); }, measure: async () => { seen.push(count(() => {})); return {}; }, pic: async () => ({}) };
    const o = await gate(api, { sec: 1, names, pics: [] }); return o.segs.slice(0, names.length + 1).map((s, i) => [s.name, seen[i]]).concat([[o.err || '', null]]); })`)(names, window.__cnt), [src.slice(a, b), names]);
  for (const [n, c] of got) if (c) console.log(line(n, c), took[n] !== undefined ? `   headset ${(took[n] + PRICE.empty).toFixed(1)}` : ''); else if (n) console.log('error', n);
} else {
  const every = +opt('--every', 0), from = +opt('--from', 0), to = +opt('--to', END), json = opt('--json'), top = +opt('--top', 0), T = every ? Array.from({ length: Math.floor((to - from) / every) + 1 }, (_, i) => from + i * every) : (rest[0] || '').split(',').map(Number), res = [];
  for (const s of T) { await pg.at(s); const c = await pg.p.evaluate(s => window.__cnt(window.__place(s)), s); res.push({ s, ms: +msOf(c).toFixed(2), ...c }); if (!top) console.log(line(s + ' s', c)); }
  if (top) for (const c of [...res].sort((a, b) => b.ms - a.ms).slice(0, top)) console.log(line(c.s + ' s', c));
  if (json) fs.writeFileSync(json, JSON.stringify(res)); const over = res.filter(c => c.ms > .85 * PRICE.frame); console.log(`${res.length} seconds, ${over.length} over 85 % of 11.1 ms${over.length ? ': ' + over.map(c => c.s).join(', ') : ''}; the dearest ${Math.max(...res.map(c => c.ms)).toFixed(1)} ms`);
}
if (pg.errors.length) console.log('PAGE SAYS\n' + pg.errors.join('\n').slice(0, 1500));
await app.end(); process.exit(0);
