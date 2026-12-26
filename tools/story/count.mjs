// What an eye of a Quest 3 has to draw, counted in software, and about how long that takes there: for cost.mjs (a story's
// moments) and gate.mjs (its test scenes, whose times a headset has measured).
//   PRICE              ms a layer by material, and the rest (below)
//   COUNTER            runs in the page (page.mjs, put): count() counts what stands in the scene as it is now
//   msOf(c, P), line(label, c, P, most)   its milliseconds, and a line of words
// A layer: every pixel of the eye worked on once. Each kind of drawing is counted in layers, three kinds a pass (red, green,
// blue; never alpha), over the eye's 1680 x 1760, about 98 degrees across. Labels and the panel are in the empty eye's 3.5 ms.
// The prices: measured 23 December 2026 on q3u (solid 0.9 to 1.15 by what it has; glass 0.5, backdrop 0.35), beads and threads
// fitted to the test scenes of gate.mjs (a thread behind a bead costs what it costs in front, and more the more of the eye the
// threads are spread over: 1.15 a layer and 0.9 more by the share they cover). A material that is a story's own is priced in its
// tools.json; one that nobody priced counts as `other`, and the tool says so.
// Two things it takes as the prices were fitted, and as every note of the six film stories quotes it. A thread's or a bead's
// least width is counted as for a scene at 1 m a unit; a headset multiplies its pixel size by the scene's scale
// (updateLight), so at 0.45 m a unit the finest threads cover up to twice as much there, in the test scenes too. And the eye's
// mean is read from the picture's smallest level, which weighs the middle more than the edges. Both go right together or not at
// all: the prices of beads and threads have to be fitted again to a run of gate.mjs on a headset.
export const PRICE = { 'fx-solid': 1, 'fx-floor': 1, 'fx-glass': .55, 'fx-back': .35, 'fx-beads': 1.9, 'fx-beads-far': 2.1, 'fx-threads': 1.15, 'fx-glow': .5, other: .8 };
export const REST = { tri: .5, spread: .9, empty: 3.5, frame: 1000 / 90 };   // ms: 100,000 triangles; a thread layer spread over the whole eye, more; the empty eye with its panel; a frame at 90 Hz

/* global GL, FX, K, THREE */
export function COUNTER(k, { prices }) {   // (in the page, inside the story)
  const W = 1680, H = 1760, T = 1.15, r = GL.renderer, rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, depthBuffer: true, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  const cam = new THREE.PerspectiveCamera(); cam.projectionMatrix.makePerspective(-T * .05, T * .05, T * H / W * .05, -T * H / W * .05, .05, 200); cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); cam.matrixAutoUpdate = false;
  const made = new Map(), ch = new THREE.Vector4(), other = {};
  const twin = m => {
    let o = made.get(m); if (o) { o.transparent = m.transparent; o.depthWrite = m.depthWrite; o.colorWrite = m.colorWrite; return o; }   // (as it is now: a wall that came in see-through and stands solid hides what is behind it; a pass for the depth alone fills no colour)
    const n = k.nameOf(m), kind = prices.includes(n) ? n : 'other', U = { uToolCount: { value: new THREE.Vector4() } };
    o = k.twin(m, 'uToolCount', { side: m.side, depthTest: m.depthTest && kind !== 'fx-threads', depthWrite: m.depthWrite, colorWrite: m.colorWrite, transparent: m.transparent, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor }, U);
    o.kind = kind; o.count = U.uToolCount.value; o.first = m.id; if (kind === 'other') other[n] = 1; made.set(m, o); return o;
  };
  // (solid things are drawn in the order of their materials, and what comes first hides what comes after: the twins keep the story's own order)
  const order = (a, b) => a.groupOrder - b.groupOrder || a.renderOrder - b.renderOrder || (a.material.first || a.material.id) - (b.material.first || b.material.id) || a.z - b.z || a.id - b.id;
  return function count() {
    const vis = [], out = { layers: {}, tris: 0, draws: 0 }, swap = [], own = (() => { try { return FX.u; } catch (e) { return null; } })(), px = [K.U.uPx, own && own.uPx].filter(Boolean).map(u => [u, u.value]);
    for (const [u] of px) u.value = H / 2; if (own) own.uFin.value = 1; GL.scene.updateMatrixWorld(true);
    GL.scene.traverse(e => { if (e.isSprite || e.isLine) { vis.push([e, e.visible]); e.visible = false; } });
    const see = (e, on) => { on = on && e.visible; if (on && (e.isMesh || e.isPoints) && e.material) { const m = e.material; swap.push([e, m, Array.isArray(m) ? m.map(twin) : twin(m)]); } for (const c of e.children) see(c, on); }; see(GL.scene, true);
    for (const [e, , o] of swap) e.material = o;
    const tt = r.getRenderTarget(), auto = r.autoClear, cc = new THREE.Color(), ca = r.getClearAlpha(); r.getClearColor(cc); r.setClearColor(0, 0); r.autoClear = true;
    const px1 = new Float32Array(4), L3 = [W >> 3, H >> 3], many = new Float32Array(4 * L3[0] * L3[1]), on = new Set(swap.flatMap(s => s[2]).map(o => o.kind));
    cam.matrix.copy(GL.rig.matrixWorld); cam.updateMatrixWorld(true);   // (your eye is where your head was as the scene was placed; no rig is moved in gate.mjs)
    r.setOpaqueSort(order);
    try {
      for (let j = 0; j < prices.length; j += 3) {
        const g = prices.slice(j, j + 3); if (!g.some(n => on.has(n))) continue;
        for (const o of made.values()) { const i = g.indexOf(o.kind); o.count.copy(ch.set(i === 0 ? 1 : 0, i === 1 ? 1 : 0, i === 2 ? 1 : 0, 0)); }
        r.setRenderTarget(rt); GL.lensOff = true; k.raw.call(r, GL.scene, cam); out.draws = r.info.render.calls; out.tris = r.info.render.triangles;
        const gl = r.getContext(), tx = r.properties.get(rt.texture).__webglTexture; r.setRenderTarget(null);
        const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, f); const lv = Math.floor(Math.log2(Math.max(W, H))); gl.framebufferTexture2D(gl.READ_FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tx, lv); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.FLOAT, px1);
        if (g.includes('fx-threads')) { gl.framebufferTexture2D(gl.READ_FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tx, 3); gl.readPixels(0, 0, L3[0], L3[1], gl.RGBA, gl.FLOAT, many); let n = 0; for (let i = g.indexOf('fx-threads'); i < many.length; i += 4) if (many[i] > .1) n++; out.spread = +(4 * n / many.length).toFixed(3); }
        gl.bindFramebuffer(gl.READ_FRAMEBUFFER, null); gl.deleteFramebuffer(f); r.state.reset();
        g.forEach((n, i) => { if (px1[i] > 1e-4) out.layers[n] = +px1[i].toFixed(4); });
      }
    } finally {
      r.setOpaqueSort(null); for (const [e, m] of swap) e.material = m; for (const [e, v] of vis) e.visible = v;
      for (const [u, v] of px) u.value = v; r.setRenderTarget(tt); r.autoClear = auto; r.setClearColor(cc, ca);
    }
    if (out.layers.other) out.other = Object.keys(other);
    return out;
  };
}
export const pricesOf = decl => { const { other, ...known } = PRICE; return { ...known, ...((decl.cost || {}).prices || {}), other }; };
export const msOf = (c, P) => REST.empty + c.tris / 1e5 * REST.tri + Object.entries(c.layers).reduce((s, [k, v]) => s + v * (P[k] + (k === 'fx-threads' ? REST.spread * (c.spread || 0) : 0)), 0);
export const line = (label, c, P, most = .85 * REST.frame) => { const ms = msOf(c, P); return `${label.padEnd(18)} ${ms.toFixed(1).padStart(5)} ms ${(100 * ms / REST.frame).toFixed(0).padStart(4)} %${ms > most ? ' OVER' : '     '} ${String(c.draws).padStart(3)} draws ${String(Math.round(c.tris / 1000)).padStart(4)}k  ${Object.entries(c.layers).sort((a, b) => b[1] * P[b[0]] - a[1] * P[a[0]]).map(([k, v]) => k.replace('fx-', '') + ' ' + v.toFixed(2)).join('  ')}`; };
