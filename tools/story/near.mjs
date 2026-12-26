// What is nearest to an eye at the headset's seat, all six ways round: for seat.mjs, whose head says what counts and what does not.
//   LOOKER             runs in the page (page.mjs, put): look(near) gives { d: metres (1000: nothing), way, x, y: where in that way's
//                      picture, lone: the nearest single pixel, R: metres a view unit, who: what is nearer than near,
//                      gone: { name: how many drawings } left out by `not`, the names a story gave (tools.json, seat.not) }
/* global GL, FX, THREE */
export function LOOKER(k, { not }) {   // (in the page, inside the story)
  const N = 160, r = GL.renderer, rt = new THREE.WebGLRenderTarget(N, N, { type: THREE.FloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false }), px = new Float32Array(4 * N * N);
  const cam = new THREE.PerspectiveCamera(90, 1, .02, 100), WAY = { ahead: [0, 0], left: [0, 90], right: [0, -90], behind: [0, 180], up: [90, 0], down: [-90, 0] };
  // (one over the distance, the largest kept. A maximum takes no factors: these are only kept apart from an additive pair, tools/three/test-compat.mjs)
  const MAX = { side: THREE.DoubleSide, depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendEquation: THREE.MaxEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendEquationAlpha: THREE.MaxEquation, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor };
  // (what a blended material leaves wholly clear, no cover and no light, is not there: a wheel that has faded out before it is put away)
  const seen = m => (m.transparent || m.alphaToCoverage ? 'vec4(max({it}.a, max({it}.r, max({it}.g, {it}.b)) * ' + (m.premultipliedAlpha || m.blending !== THREE.NormalBlending ? '1.0' : '0.0') + ') > 0.004 ? gl_FragCoord.w : 0.0, 0.0, 0.0, 1.0)' : 'vec4(gl_FragCoord.w, 0.0, 0.0, 1.0)');
  const twin = k.twins(m => ({ says: seen(m), props: MAX })), called = m => k.was(m).name || m.name || '';
  return function look(near) {
    const w = GL.world, all = [], hid = []; GL.scene.updateMatrixWorld(true);
    // (by the material's name or the drawing's, never by a bare type: that would leave out every drawing whose material nobody named)
    const gone = {}, left = e => { const n = called([].concat(e.material)[0]), w = not.find(x => x === n || (!!e.name && x === e.name)); if (w) gone[w] = (gone[w] || 0) + 1; return n === 'fx-back' || !!w; };
    const see = (e, on) => { on = on && e.visible; if (on && e.isMesh && e.material && !left(e)) all.push([e, e.material, e.layers.mask]); for (const c of e.children) see(c, on); }; see(w, true);
    // (what is not looked at is taken out of the picture by its layers: what hangs on it stays)
    const mine = new Set(all.map(a => a[0])); GL.scene.traverse(e => { if ((e.isSprite || e.isLine || e.isPoints || e.isMesh) && !mine.has(e)) { hid.push([e, e.layers.mask]); e.layers.mask = 0; } });
    for (const [e, m] of all) e.material = Array.isArray(m) ? m.map(twin) : twin(m);
    const tt = r.getRenderTarget(), auto = r.autoClear, cc = new THREE.Color(), ca = r.getClearAlpha(); r.getClearColor(cc); r.setClearColor(0, 0); r.autoClear = true;
    const fx = (() => { try { return FX.u.uSeat.value; } catch (e) { return null; } })();
    const run = (turn = 0) => {
      let best = { d: 1e3, lone: 1e3 }; if (fx) fx.copy(GL.rig.position); cam.position.copy(GL.rig.position);
      for (const way in WAY) {
        cam.rotation.set((WAY[way][0] + turn) * Math.PI / 180, (WAY[way][1] + .7 * turn) * Math.PI / 180, 0); cam.updateMatrixWorld(true); GL.lensOff = true; r.setRenderTarget(rt); k.raw.call(r, GL.scene, cam); r.readRenderTargetPixels(rt, 0, 0, N, N, px);
        for (let i = 0; i < N * N; i++) {
          let q = px[4 * i]; if (!(q > .02)) continue;
          const c = i % N, l = (i - c) / N, x = (c + .5) / N * 2 - 1, y = (l + .5) / N * 2 - 1, far = Math.hypot(1, x, y); if (far / q < best.lone) best.lone = far / q; let m = 0; if (c) m = px[4 * i - 4]; if (c < N - 1) m = Math.max(m, px[4 * i + 4]); if (l) m = Math.max(m, px[4 * (i - N)]); if (l < N - 1) m = Math.max(m, px[4 * (i + N)]); q = Math.min(q, 1.15 * m); if (!(q > .02)) continue;
          const d = far / q; if (d < best.d) best = { d, lone: best.lone, way, x: +x.toFixed(2), y: +y.toFixed(2) };
        }
      }
      return best;
    };
    const sure = () => { let b = run(), lone = b.lone; if (b.d < near || lone < .35) for (const t of [.31, -.43]) { const c = run(t); lone = Math.max(lone, c.lone); if (c.d > b.d) b = c; } b.lone = lone; return b; };
    try {
      const b = sure();
      if (b.d < near) {   // whose it is: each drawing alone
        let q = 1e3; const name = e => { let n = ''; for (let p = e; p && p !== w; p = p.parent) if (p.name) n = p.name + (n ? '/' + n : ''); return n; }, of = e => { for (const s in GL.sets) for (let p = e; p; p = p.parent) if (p === GL.sets[s].group) return s; return ''; };
        for (const a of all) a[0].layers.set(5);
        for (const a of all) { if (!a[2]) continue; a[0].layers.set(0); const c = sure(); a[0].layers.set(5); if (c.d < q) { q = c.d; b.who = `${of(a[0])}: ${name(a[0]) || 'no name'}, ${k.nameOf([].concat(a[1])[0])}`; } }
        for (const a of all) a[0].layers.mask = a[2];
      }
      b.R = w.scale.x; b.gone = gone; return b;
    } finally {
      for (const [e, m] of all) e.material = m; for (const [e, m] of hid) e.layers.mask = m; r.setRenderTarget(tt); r.autoClear = auto; r.setClearColor(cc, ca);
    }
  };
}
