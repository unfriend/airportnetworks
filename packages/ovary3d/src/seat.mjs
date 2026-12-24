// How near the story comes to your face in a headset: an eye at the seat looks all six ways at story seconds and says what is nearest.
// The house rule: nothing nearer than 0.35 m to where your head was as the scene was placed (docs/agents/stories.md, "A free head").
// usage: node packages/ovary3d/src/seat.mjs "3,17,60" [--from 0 --to 468 --every 4] [--near .6]     (names the thing when it is nearer than --near)
// It counts every surface, clear ones and faint ones too; the backdrop is left out, and a floor counts from half a metre over your feet.
import { start, args } from './pages.mjs';
const { opt, rest } = args;

function looker() {   // (in the page, inside the story: GL, FX, THREE, xrPlace, storyCam)
  const N = 160, r = GL.renderer, rt = new THREE.WebGLRenderTarget(N, N, { type: THREE.FloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false }), px = new Float32Array(4 * N * N), made = new Map();
  const cam = new THREE.PerspectiveCamera(90, 1, .02, 100), WAY = { ahead: [0, 0, 0], left: [0, 90, 0], right: [0, -90, 0], behind: [0, 180, 0], up: [90, 0, 0], down: [-90, 0, 0] };
  function twin(m0) {
    let o = made.get(m0); if (o) return o; const m = FX.was(m0);
    const base = { side: THREE.DoubleSide, depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendEquation: THREE.MaxEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendEquationAlpha: THREE.MaxEquation, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor }, far = 'vec4(gl_FragCoord.w, 0.0, 0.0, 1.0)';   // (a maximum takes no factors: these are only kept apart from an additive pair, tools/three/test-compat.mjs)
    if (m.isShaderMaterial) { const i = m.fragmentShader.lastIndexOf('void main('), out = m.glslVersion === THREE.GLSL3 ? (m.fragmentShader.match(/out\s+(?:highp |mediump )?vec4\s+(\w+)/) || [])[1] : 'gl_FragColor'; o = new THREE.ShaderMaterial(Object.assign({ defines: m.defines, uniforms: m.uniforms, vertexShader: m.vertexShader, glslVersion: m.glslVersion, fragmentShader: m.fragmentShader.slice(0, i) + m.fragmentShader.slice(i).replace('void main(', 'void mainWas(') + `\nvoid main() { mainWas(); ${out} = ${far}; }` }, base)); }
    else { o = new THREE.MeshBasicMaterial(base); o.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace(/\}\s*$/, `gl_FragColor = ${far}; }`); }; }
    o.toneMapped = false; made.set(m0, o); return o;
  }
  return function look(place, near) {
    const w = GL.world, keep = [w.position.clone(), w.quaternion.clone(), w.scale.clone()]; place(); GL.scene.updateMatrixWorld(true);
    const all = [], see = (e, on) => { on = on && e.visible; if (on && e.isMesh && e.material && !Array.isArray(e.material) && FX.was(e.material).name !== 'fx-back') all.push([e, e.material, e.layers.mask]); for (const c of e.children) see(c, on); }; see(w, true);
    const hid = []; GL.scene.traverse(e => { if ((e.isSprite || e.isLine || e.isPoints || (e.isMesh && !all.some(a => a[0] === e))) && e.visible && !e.children.length) { hid.push(e); e.visible = false; } });
    for (const [e, m] of all) e.material = twin(m);
    const tt = r.getRenderTarget(), auto = r.autoClear, cc = new THREE.Color(), ca = r.getClearAlpha(); r.getClearColor(cc); r.setClearColor(0, 0); r.autoClear = true;
    const run = (turn = 0) => { let best = { d: 1e3 }; for (const k in WAY) {
      cam.rotation.set((WAY[k][0] + turn) * Math.PI / 180, (WAY[k][1] + .7 * turn) * Math.PI / 180, 0); cam.updateMatrixWorld(true); GL.lensOff = true; r.setRenderTarget(rt); RAW.call(r, GL.scene, cam); r.readRenderTargetPixels(rt, 0, 0, N, N, px);
      for (let i = 0; i < N * N; i++) { const q = px[4 * i]; if (!(q > .02)) continue; const z = 1 / q;   // (the picture holds one over the distance, the largest kept)
        const x = (i % N + .5) / N * 2 - 1, y = (Math.floor(i / N) + .5) / N * 2 - 1, d = z * Math.hypot(1, x, y); if (d < best.d) best = { d, way: k, x: +x.toFixed(2), y: +y.toFixed(2) }; } } return best; };
    // (what is near is looked at twice more, the eye turned by a hair, and the farthest answer counts: in a triangle thin as a thread one pixel's distance can come out
    // wrong, its neighbors a meter off; a thing that is there is there all three times)
    let b = run(); if (b.d < near) for (const t of [.31, -.43]) { const c = run(t); if (c.d > b.d) b = c; }
    if (b.d < near) { let who = '', q = 1e3; for (const a of all) a[0].layers.set(5); for (const a of all) { if (!a[2]) continue; a[0].layers.set(0); const c = run(); a[0].layers.set(5); if (c.d < q) { q = c.d; who = `${(e => { let n = ''; for (let p = e; p && p !== w; p = p.parent) if (p.name) n = p.name + (n ? '/' + n : ''); return n; })(a[0])} ${a[1].name || a[1].type}`; } } for (const a of all) a[0].layers.mask = a[2]; b.who = who; }
    for (const [e, m] of all) e.material = m; for (const e of hid) e.visible = true; r.setRenderTarget(tt); r.autoClear = auto; r.setClearColor(cc, ca); b.R = w.scale.x; w.position.copy(keep[0]); w.quaternion.copy(keep[1]); w.scale.copy(keep[2]); w.updateMatrixWorld(true); return b;
  };
}
const near = +opt('--near', .6), from = +opt('--from', 0), to = +opt('--to', 0), every = +opt('--every', 4), T = (rest[0] || '').split(',').filter(Boolean).map(Number); for (let t = from; t <= to && to; t += every) T.push(+t.toFixed(2));
const app = await start(), pg = await app.page({ w: 480, h: 270, noUi: true, lens: 0 }); if (pg.dead) { console.log(pg.errors.join('\n')); process.exit(1); }
await pg.p.evaluate(() => HOST.cur.peek('GL.seat = true'));   // (a scene that stands otherwise round you in a headset stands so here: src/pages.mjs)
// (and what goes small or clear near your seat, FX.u.uSeat, does so round this eye, not round the page's camera)
await pg.p.evaluate(src => { window.__look = HOST.cur.peek(`(() => { const RAW = GL.renderer.render; return (${src})(); })()`); window.__put = HOST.cur.peek('(s => () => { xrPlace(storyCam(s)); xrApart(true); FX.u.uSeat.value.set(0, 0, 0); })'); }, String(looker));
let low = { d: 9 }; for (const s of T) { await pg.at(s); const b = await pg.p.evaluate(([s, n]) => window.__look(window.__put(s), n), [s, near]); if (b.d < low.d) low = { ...b, s }; console.log(`${String(s).padEnd(7)} ${b.d > 50 ? 'nothing' : b.d.toFixed(2) + ' m ' + b.way.padEnd(7)} a view unit is ${b.R.toFixed(2)} m${b.who ? '   ' + b.who : ''}${b.d < .35 ? '   TOO NEAR' : ''}`); }
console.log(`nearest: ${low.d.toFixed(2)} m at ${low.s} s`); if (pg.errors.length) console.log('PAGE ERRORS', pg.errors.map(e => e.slice(0, 400)).join('\n')); await app.end(); process.exit(0);
