// The page's side of src/film.mjs, added to src/harness.html: consecutive frames drawn as one view sees them, each kept with
// its depth and its pose, and what is left once the known motion is taken out. The motion is known, never guessed: a point of
// the content grows about the focus by 10^(Z before - Z after), the root turns (a page), the camera is given (a headset's head
// sways), so each pixel's point, from its depth, is carried into the next frame and compared with what stands there.
//   __fm.view({ kind: 'page'|'sur'|'ar', w, h, ppt, at: [x, y], sway, lens, scale, text })   the view, or a window of it
//   __fm.run({ t0, n, dt, z, full })   the frames and their numbers;  __fm.pic(f)  a finding's picture;  __fm.who(f)  its meshes
//   __fm.still({ t, sec, .. })   one frame to the canvas (strips, films);  __fm.scan(z0, z1)   where what is drawn changes
// Values are display values, 0..1, as the eye gets them (after the film curve), softened by one pixel each way (1 2 1) first:
// so an edge that four samples a pixel draw a quarter of a pixel off is not taken for a flicker.
window.__fm = (() => {
  // the floors: each just over what a still, well smoothed scene under a swaying head gives (film.mjs --test holds them)
  const FLOOR = {
    step: .04,       // a brightness step that shows (10 of 255) where the eye rests on it
    shimmer: 12,     // pixels in a tile of 16 x 16 that go up, down and up again by that step within the run
    pop: .02,        // a tile's mean left-over in one step over its usual one (and `many` times its own scatter)
    many: 8, whole: .006,   // the whole picture's
    jump: .35,       // px a frame: a thing's own speed or direction changes by more from one frame to the next
    still: .15,      // px a frame of growth that a tile fails to follow
    light: .004, tint: .004,   // the whole picture's brightness, colour: off the line through its neighbours
    spark: .25,      // lone pixels a frame, of the whole view, brighter or darker than all their neighbours by .12 and gone the frame before and after
    speed: .0017,    // decades a second: the zoom's own rate from one frame to the next (three times its own limit)
  };
  if (typeof AROUND !== 'undefined') AROUND.ruler = true;   // (what surrounds you writes no depth: here its closed walls do, where they truly are, or their own growth would be taken for shimmer)
  const T = 16, U = D3.u, sc = GL.sets.scale, base = { p: camera.position.clone(), q: camera.quaternion.clone() };
  const V = { kind: 'page', w: 0, h: 0, fw: 0, fh: 0, x0: 0, y0: 0, sway: false, lens: 0, scale: false, text: false, hide: null, plant: null, zf: null };
  let rt = null, rd = null, R = null;
  const qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), qm = new THREE.ShaderMaterial({ uniforms: { tD: { value: null }, uN: { value: .05 }, uF: { value: 50 } }, depthTest: false, depthWrite: false,
    vertexShader: 'varying vec2 vU; void main() { vU = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: 'uniform highp sampler2D tD; uniform highp float uN, uF; varying vec2 vU; void main() { highp float d = texture2D(tD, vU).x; gl_FragColor = vec4(uN * uF / (uF - d * (uF - uN)), d, 0.0, 1.0); }' });
  const qq = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), qm), qs = new THREE.Scene(); qq.frustumCulled = false; qs.add(qq);

  // ---- the view. sur, ar: an eye of the headset's shape (1680 x 1760 at 760 px a unit of tangent), looking at the focus, of
  // which w x h pixels are drawn at their true size round `at` (shares of the eye; .5, .5 the focus)
  function view(o) {
    Object.assign(V, o); const eye = V.kind !== 'page', k = eye ? V.ppt / 760 : 1;
    V.fw = eye ? Math.round(1680 * k) : V.pw || V.w; V.fh = eye ? Math.round(1760 * k) : V.ph || V.h;
    camera.aspect = V.fw / V.fh; camera.fov = eye ? 2 * Math.atan(V.fh / 2 / V.ppt) * 180 / Math.PI : 32;
    const at = V.at || [.5, .5]; win(Math.round(at[0] * V.fw - V.w / 2), Math.round(at[1] * V.fh - V.h / 2), V.w, V.h);
    LENS.set(eye ? 0 : V.lens, false);
    return { w: V.w, h: V.h, fw: V.fw, fh: V.fh, pxdeg: V.fh / 2 / Math.tan(camera.fov * Math.PI / 360) * Math.PI / 180 };
  }
  function win(x0, y0, w, h) {
    V.x0 = Math.max(0, Math.min(V.fw - w, x0)); V.y0 = Math.max(0, Math.min(V.fh - h, y0)); V.w = w; V.h = h;
    off(); renderer.setPixelRatio(1); renderer.setSize(w, h, false);   // (uPx, half the height, then goes with the window's own projection)
    if (rt && (rt.width !== w || rt.height !== h)) { rt.depthTexture.dispose(); rt.dispose(); rd.dispose(); rt = null; }
    if (!rt) {
      rt = new THREE.WebGLRenderTarget(w, h, { samples: 4, depthTexture: new THREE.DepthTexture(w, h, THREE.UnsignedIntType) });
      rd = new THREE.WebGLRenderTarget(w, h, { type: THREE.FloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false });
    }
  }
  // where the ruler and the ladder stand, shares of the eye
  function scaleAt() { camera.position.copy(base.p); camera.quaternion.copy(base.q); camera.updateMatrixWorld(); camera.clearViewOffset(); sc.update({ dz: DIVE.z }, 0, 0); sc.group.updateMatrixWorld(true); _a.setFromMatrixPosition(sc.group.matrixWorld).project(camera); return [(_a.x + 1) / 2, (1 - _a.y) / 2]; }
  const off = () => { if (V.fw === V.w && V.fh === V.h) camera.clearViewOffset(); else camera.setViewOffset(V.fw, V.fh, V.x0, V.y0, V.w, V.h); camera.updateProjectionMatrix(); };
  // a seated head's small movement: a fixed path of slow waves, a few mm and tenths of a degree, the same every time
  const wave = (s, a) => a.reduce((x, [f, m, p]) => x + m * Math.sin(2 * Math.PI * f * s + p), 0);
  function sway(s) {
    const m = DIVE.seat.m, d = Math.PI / 180;
    camera.position.set(wave(s, [[.23, .0032, .4], [.61, .0011, 2.1], [1.7, .0002, 1]]) / m, wave(s, [[.27, .0016, 1.9], [.9, .0006, .3]]) / m, wave(s, [[.19, .0030, 2.7], [.53, .0010, 5]]) / m).add(base.p);
    camera.quaternion.copy(base.q).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(wave(s, [[.31, .22, .8], [.83, .08, 4], [2.3, .015, 1]]) * d, wave(s, [[.21, .30, 3.3], [.71, .10, 1.2], [2.9, .015, 2]]) * d, wave(s, [[.17, .20, 5.1]]) * d)));
  }

  // ---- one frame put: story time t, `s` seconds into the run (the sway's)
  function set(t, s, i = 0) {
    camera.position.copy(base.p); camera.quaternion.copy(base.q); if (V.sway) sway(s);
    const Z = V.zf !== null ? V.zf : diveZ(t);
    put(Z, t, { linear: V.kind === 'page' && LENS.step > 0 });
    root.visible = !V.scale; sc.group.visible = V.scale || V.text; if (sc.group.visible) sc.update(S, t, 0);
    if (V.plant) V.plant(i, Z);
    return Z;
  }
  const hidden = f => { const l = V.hide ? V.hide.filter(o => o.visible) : []; for (const o of l) o.visible = false; try { return f(); } finally { for (const o of l) o.visible = true; } };
  const still = o => { V.text = o.text !== false; const Z = set(o.t, o.s || 0, 0); hidden(() => { if (V.kind !== 'page' || !LENS.draw(renderer, scene, camera, Z, o.t, 0)) renderer.render(scene, camera); }); return Z; };

  // ---- a frame kept: its colours softened, its depth, and the four vectors that carry a pixel to its point
  const soft = (px, w, h) => {
    const C = new Float32Array(w * h * 3), B = new Float32Array(w * h * 3), k = 1 / 255;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const o = y * w + x, a = 4 * (x ? o - 1 : o), b = 4 * o, c = 4 * (x < w - 1 ? o + 1 : o); for (let j = 0; j < 3; j++) B[3 * o + j] = (px[a + j] + 2 * px[b + j] + px[c + j]) * k; }
    for (let y = 0; y < h; y++) { const u = 3 * w * (y ? y - 1 : y), m = 3 * w * y, d = 3 * w * (y < h - 1 ? y + 1 : y); for (let x = 0; x < 3 * w; x++) C[m + x] = (B[u + x] + 2 * B[m + x] + B[d + x]) / 16; }
    return C;
  };
  const ext = (e, w, h) => {   // the nearest of the 3 x 3
    const n = w * h, a = new Float32Array(n), c = new Float32Array(n);
    for (let y = 0, o = 0; y < h; y++) for (let x = 0; x < w; x++, o++) { let p = e[o]; if (x && e[o - 1] < p) p = e[o - 1]; if (x < w - 1 && e[o + 1] < p) p = e[o + 1]; a[o] = p; }
    for (let o = 0; o < n; o++) { let p = a[o]; if (o >= w && a[o - w] < p) p = a[o - w]; if (o < n - w && a[o + w] < p) p = a[o + w]; c[o] = p; }
    return c;
  };
  const INF = 1e9, _m = new THREE.Matrix4(), _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3();
  function grab(t, s, i) {
    const w = V.w, h = V.h, n = w * h, Z = set(t, s, i); let px = new Uint8Array(4 * n);
    const f = { i, t, s, Z, w, h, x0: V.x0, y0: V.y0 };
    hidden(() => {
      const lens = V.kind === 'page' && LENS.step > 0 && LENS.draw(renderer, scene, camera, Z, t, 0);
      if (lens) { const gl = renderer.getContext(); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px); }
      renderer.setRenderTarget(rt); renderer.render(scene, camera);
      if (!lens) renderer.readRenderTargetPixels(rt, 0, 0, w, h, px);
      if (AR) for (let j = 0; j < px.length; j += 4) for (let c = 0; c < 3; c++) px[j + c] = Math.min(255, px[j + c] + (255 - px[j + 3]) * .78);   // (the room behind an AR: a light grey one)
      qm.uniforms.tD.value = rt.depthTexture; qm.uniforms.uN.value = camera.near; qm.uniforms.uF.value = camera.far;
      const d = new Float32Array(4 * n); renderer.setRenderTarget(rd); renderer.render(qs, qc); renderer.readRenderTargetPixels(rd, 0, 0, w, h, d); renderer.setRenderTarget(null);
      const e = f.e = new Float32Array(n); for (let j = 0; j < n; j++) e[j] = d[4 * j + 1] >= .99999 ? INF : d[4 * j];
      // what is cut or rides in the slab's plane grows in the plane alone (look.js, d3Ride: its depth under it): which pixels
      // are a riding mesh's is told by drawing those alone and comparing the depth
      const ride = [], rest = []; if (!V.scale) root.traverseVisible(o => { const k = o.material && o.material.userData && o.material.userData.d3; if (!o.isMesh) return; if (k && k.cut === 'ride') ride.push(o); else rest.push(o); if (k && k.cut && k.cut !== 'none') f.slab = true; });
      if (ride.length) {
        for (const o of rest) o.visible = false; renderer.setRenderTarget(rt); renderer.render(scene, camera); renderer.setRenderTarget(rd); renderer.render(qs, qc); renderer.readRenderTargetPixels(rd, 0, 0, w, h, d); renderer.setRenderTarget(null); for (const o of rest) o.visible = true;
        f.ride = new Uint8Array(n); for (let j = 0; j < n; j++) f.ride[j] = d[4 * j + 1] < .99999 && Math.abs(d[4 * j] - e[j]) < .001 * e[j] ? 1 : 0;
      }
    });
    f.px = px; f.C = soft(px, w, h); f.en = ext(f.e, w, h);
    // p = O + e (A + x X + y Y) in the content's frame; back by VP
    const P = camera.projectionMatrix.elements, cw = camera.matrixWorld, ci = V.scale ? _m.identity() : U.uCI.value, m = new THREE.Matrix4().multiplyMatrices(ci, cw).elements;
    const X = 2 / w / P[0], Y = 2 / h / P[5], ax = (P[8] - 1 + 1 / w) / P[0], ay = (P[9] - 1 + 1 / h) / P[5], col = (c, k) => [m[4 * c] * k, m[4 * c + 1] * k, m[4 * c + 2] * k];
    f.O = [m[12], m[13], m[14]]; f.X = col(0, X); f.Y = col(1, Y); f.A = [0, 1, 2].map(j => m[j] * ax + m[4 + j] * ay - m[8 + j]);
    const vp = new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); if (!V.scale) vp.multiply(U.uRootW.value); f.vp = vp.elements.slice();
    const st = U.uSeat.value; f.seat = [st.x, st.y, st.z]; f.far = U.uHaze.value.z; f.plane = U.uPlane.value; f.cut = U.uCut.value; f.grow = Math.pow(10, -Z);
{ const l = SCALE.lay; sc.group.updateMatrixWorld(true); f.ruler = { m: sc.group.matrixWorld.clone(), b: sc.group.matrixWorld.clone().invert(), x0: l.rx, x1: l.rx + l.len, y0: l.ry - .01, y1: l.ry + 15 * l.u }; }   // (the instrument's plane, and the ruler in it)
    let r = 0, g = 0, b = 0; for (let j = 0; j < px.length; j += 4) { r += px[j]; g += px[j + 1]; b += px[j + 2]; } f.mean = [r, g, b].map(v => v / n / 255);
    if (!V.scale) { f.sig = new Map(); root.traverseVisible(o => { if (o.isMesh || o.isPoints || o.isLine) f.sig.set(o, state(o)); }); f.q = root.quaternion.clone(); }
    return f;
  }
  // how much a mesh draws, and its own numbers that may jump: what names a culprit
  const state = o => { const G = o.geometry, all = G.index ? G.index.count : G.attributes.position.count, n = Math.min(G.drawRange.count, all) * (G.isInstancedBufferGeometry ? Math.min(G.instanceCount, 1e7) : 1), u = (o.material && o.material.uniforms) || {}, v = k => (u[k] && typeof u[k].value === 'number' ? u[k].value : 0); return [n, v('uBorn'), v('uMorph'), v('uGone'), v('uShare')]; };
  const lvl = o => { let l = o, part = ''; while (l.parent && l.parent !== root) { if (/^d3:/.test(l.name)) part = l.name.slice(3); l = l.parent; } return part || DIVE_CHAIN.find(k => GL.sets[k].group === l) || (o === DIVE.bg ? 'back' : l.name || 'page'); };
  const name = o => { const d = (o.material && o.material.userData && o.material.userData.d3) || {}; let p = o; while (p && !p.name) p = p.parent; return lvl(o) + '.' + (o.name || (p && p !== root && p.name) || '') + (o.name ? '' : ' ' + (d.family || o.type) + '#' + o.parent.children.indexOf(o)); };

  // ---- where each pixel of A's point stands in B: X, Y (pixels) and E (its distance there); grow false: the head's motion alone
  // (past .86 of the far sphere the ground is drawn pulled in along the ray, look.js d3Pull: undone, grown, done again)
  function flow(A, B, o, x, y, near, grow = true) {
    let e = near ? A.en[o] : A.e[o], pz; const g = grow ? B.grow / A.grow : 1, M = B.vp;
    const dx = A.A[0] + x * A.X[0] + y * A.Y[0], dy = A.A[1] + x * A.X[1] + y * A.Y[1], dz = A.A[2] + x * A.X[2] + y * A.Y[2];
    if (V.scale) {   // (the ruler and the ladder: in their own plane; the ruler's divisions grow from its left end; its value and the ladder stand)
      const r = A.ruler, o = _a.set(A.O[0], A.O[1], A.O[2]).applyMatrix4(r.b), d = _b.set(A.O[0] + dx, A.O[1] + dy, A.O[2] + dz).applyMatrix4(r.b).sub(o); e = -o.z / d.z; o.addScaledVector(d, e);
      if (o.y > r.y0 && o.y < r.y1 && o.x > r.x0 - .05 && o.x < r.x1 + .1) o.x = r.x0 + (o.x - r.x0) * g;
      o.z = 0; o.applyMatrix4(r.m); return proj(B, M, o.x, o.y, o.z);
    }
    if (e >= INF) { const W = M[3] * dx + M[7] * dy + M[11] * dz; F[0] = ((M[0] * dx + M[4] * dy + M[8] * dz) / W + 1) / 2 * B.w - .5; F[1] = ((M[1] * dx + M[5] * dy + M[9] * dz) / W + 1) / 2 * B.h - .5; F[2] = W > 0 ? INF : -1; return; }
    let px = A.O[0] + e * dx, py = A.O[1] + e * dy; pz = A.O[2] + e * dz;
    const k = .86 * A.far, s = A.seat, q = B.seat; let ex = px - s[0], ey = py - s[1], ez = pz - s[2]; const d = Math.sqrt(ex * ex + ey * ey + ez * ez);
    if (d > k) { const v = Math.min(d - k, .1199 * A.far), u = (k + k * v / (.12 * A.far - v)) / d; px = s[0] + ex * u; py = s[1] + ey * u; pz = s[2] + ez * u; }
    px *= g; pz *= g;
    if (A.ride && A.ride[o]) py = B.plane + (py - A.plane) * g; else if (A.slab && Math.abs(py - A.cut) < .004) py += B.cut - A.cut; else py *= g;
    ex = px - q[0]; ey = py - q[1]; ez = pz - q[2]; const f2 = ex * ex + ey * ey + ez * ez;
    if (f2 > k * k) { const f = Math.sqrt(f2), v = f - k, u = (k + .12 * A.far * v / (v + k)) / f; px = q[0] + ex * u; py = q[1] + ey * u; pz = q[2] + ez * u; }
    proj(B, M, px, py, pz);
  }
  const F = new Float64Array(3);
  const proj = (B, M, x, y, z) => { const W = M[3] * x + M[7] * y + M[11] * z + M[15]; F[0] = ((M[0] * x + M[4] * y + M[8] * z + M[12]) / W + 1) / 2 * B.w - .5; F[1] = ((M[1] * x + M[5] * y + M[9] * z + M[13]) / W + 1) / 2 * B.h - .5; F[2] = W; };
  // is what F says to be seen there: inside the window, and nothing nearer in the pixels round it (a spoke that passes before the
  // meadow is no flicker of the meadow; a thing gone leaves what is farther, which counts)
  const seen = B => { const x = F[0], y = F[1]; if (!(F[2] > 0 && x >= 0 && y >= 0 && x <= B.w - 1.001 && y <= B.h - 1.001)) return false; return V.scale || F[2] <= B.en[Math.round(y) * B.w + Math.round(x)] * 1.02 + .002; };

  // ---- each pixel of A against B: the left-over a pixel (-1: not to be seen in B), a tile its mean, and the tile's own motion
  // (least squares on what is left, px a frame: a thing that moves by itself leaves a step along its edges)
  function left(A, B, keep) {
    const w = A.w, h = A.h, tw = Math.ceil(w / T), th = Math.ceil(h / T), m = tw * th, sum = new Float64Array(m), q = new Float64Array(6 * m), D = keep ? new Float32Array(w * h).fill(-1) : null, a = A.C, b = B.C; let all = 0, cnt = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const o = y * w + x; flow(A, B, o, x, y, true); if (!seen(B)) continue;
      const x0 = F[0] | 0, y0 = F[1] | 0, fx = F[0] - x0, fy = F[1] - y0, i = 3 * (y0 * w + x0), w00 = (1 - fx) * (1 - fy), w10 = fx * (1 - fy), w01 = (1 - fx) * fy, w11 = fx * fy; let r = 0, l = 0;
      for (let c = 0; c < 3; c++) { const v = a[3 * o + c] - (b[i + c] * w00 + b[i + 3 + c] * w10 + b[i + 3 * w + c] * w01 + b[i + 3 * w + 3 + c] * w11); r = Math.max(r, Math.abs(v)); l += LUM[c] * v; }
      const k = (y / T | 0) * tw + (x / T | 0); sum[k] += r; all += r; cnt++; if (D) D[o] = r;
      if (x && y && x < w - 1 && y < h - 1) { const g = lum(a, o + 1) / 2 - lum(a, o - 1) / 2, v = lum(a, o + w) / 2 - lum(a, o - w) / 2, j = 6 * k; q[j] += g * g; q[j + 1] += g * v; q[j + 2] += v * v; q[j + 3] += g * l; q[j + 4] += v * l; q[j + 5] += l * l; }
    }
    for (let k = 0; k < m; k++) sum[k] /= T * T;
    return { tiles: sum, q, D, mean: all / Math.max(1, cnt) };
  }
  const LUM = [.2126, .7152, .0722], lum = (C, o) => LUM[0] * C[3 * o] + LUM[1] * C[3 * o + 1] + LUM[2] * C[3 * o + 2];
  // a tile's own motion from its sums: null where there is nothing to hold on to, or a move does not explain what is left
  // (four tiles' sums together, a square of 32 px from k on: one alone holds too little to tell both directions)
  function own(Q, k, tw) {
    const q = [0, 0, 0, 0, 0, 0]; for (const g of [k, k + 1, k + tw, k + tw + 1]) for (let i = 0; i < 6; i++) q[i] += Q[6 * g + i];
    const [a, b, c, d, e] = q, det = a * c - b * b, tr = a + c, low = (tr - Math.sqrt(Math.max(0, tr * tr - 4 * det))) / 2;
    if (low < .02) return null;
    const x = -(c * d - b * e) / det, y = -(a * e - b * d) / det, got = -(x * d + y * e);
    return { x, y, fit: q[5] > 1e-9 ? got / q[5] : 0 };
  }
  // ---- lone pixels that are there for one frame: beyond all eight neighbours by .12, and nothing within .08 of it in the 3 x 3
  // where its point stood the frame before and stands the frame after (raw pixels: the softening would hide them)
  function sparks(l) {
    const w = l[0].w, h = l[0].h, tw = Math.ceil(w / T), tiles = new Float64Array(tw * Math.ceil(h / T)), by = l.map(() => new Map()), map = new Uint8Array(w * h); let all = 0;
    const Y = l.map(f => { const y = new Float32Array(w * h); for (let o = 0, j = 0; j < y.length; j++, o += 4) y[j] = (LUM[0] * f.px[o] + LUM[1] * f.px[o + 1] + LUM[2] * f.px[o + 2]) / 255; return y; });
    const gone = (i, j, o, x, y, s, v) => { flow(l[i], l[j], o, x, y); const a = Math.round(F[0]), b = Math.round(F[1]); if (!(F[2] > 0 && a > 0 && b > 0 && a < w - 1 && b < h - 1)) return false; for (let d = -1; d < 2; d++) for (let c = -1; c < 2; c++) if (s * Y[j][(b + d) * w + a + c] > s * v - .08) return false; return true; };
    for (let i = 1; i < l.length - 1; i++) { const q = Y[i]; for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const o = y * w + x, v = q[o], s = v > q[o - 1] ? 1 : -1; if (s * (v - q[o - 1]) < .12 || s * (v - q[o + 1]) < .12 || s * (v - q[o - w]) < .12 || s * (v - q[o + w]) < .12 || s * (v - q[o - w - 1]) < .12 || s * (v - q[o - w + 1]) < .12 || s * (v - q[o + w - 1]) < .12 || s * (v - q[o + w + 1]) < .12) continue;
      if (!gone(i, i - 1, o, x, y, s, v) || !gone(i, i + 1, o, x, y, s, v)) continue;
      const k = (y / T | 0) * tw + (x / T | 0); tiles[k]++; by[i].set(k, (by[i].get(k) || 0) + 1); map[o] = 255; all++; } }
    return { all, tiles, by, map };
  }
  // ---- up, down and up again: the middle frame's points followed through all the frames given, every swing over a visible step
  // counted. A run gives it its own frames (a third of a second: what flickers) and every third of a second round them (what
  // crawls: a thin line's dots walk along it slower than that)
  function shimmer(fr) {
    const A = fr[fr.length >> 1], w = A.w, h = A.h, n = w * h, tw = Math.ceil(w / T), th = Math.ceil(h / T), dir = new Int8Array(n), cnt = new Uint8Array(n), val = new Uint8Array(n), hi = new Float32Array(n).fill(-1), lo = new Float32Array(n).fill(9);
    for (const B of fr) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const o = y * w + x; let v;
      if (B === A) v = lum(A.C, o);
      else { flow(A, B, o, x, y, true); if (!seen(B)) continue; const x0 = F[0] | 0, y0 = F[1] | 0, fx = F[0] - x0, fy = F[1] - y0, i = y0 * w + x0; v = (lum(B.C, i) * (1 - fx) + lum(B.C, i + 1) * fx) * (1 - fy) + (lum(B.C, i + w) * (1 - fx) + lum(B.C, i + w + 1) * fx) * fy; }
      val[o]++;
      if (v > hi[o]) hi[o] = v; if (v < lo[o]) lo[o] = v;
      if (dir[o] <= 0 && v - lo[o] > FLOOR.step) { dir[o] = 1; cnt[o]++; hi[o] = v; } else if (dir[o] >= 0 && hi[o] - v > FLOOR.step) { dir[o] = -1; cnt[o]++; lo[o] = v; }
      if (dir[o] > 0) lo[o] = hi[o]; else if (dir[o] < 0) hi[o] = lo[o];   // (from here on only the turn back counts)
    }
    const tiles = new Uint16Array(tw * th), map = new Uint8Array(n); let bad = 0, all = 0;
    for (let o = 0; o < n; o++) { if (val[o] < fr.length / 2) continue; all++; if (cnt[o] >= 3) { bad++; map[o] = Math.min(255, 60 * cnt[o]); tiles[((o / w | 0) / T | 0) * tw + ((o % w) / T | 0)]++; } }
    return { share: bad / Math.max(1, all), px: bad, tiles, tw, map };
  }
  const med = a => { const s = Array.from(a).sort((p, q) => p - q); return s.length ? s[s.length >> 1] : 0; };
  // off the line through its two neighbours, against the run's usual
  const kinks = (a, floor) => { const k = a.map((v, i) => (i && i < a.length - 1 ? v - (a[i - 1] + a[i + 1]) / 2 : 0)), m = med(k.slice(1, -1).map(Math.abs)); return k.map((v, i) => ({ i, v })).filter(o => Math.abs(o.v) > floor && Math.abs(o.v) > 6 * m); };

  // ---- a run: n frames dt apart from t0 (story seconds), every measure; what is over its floor comes back as findings
  function run(o) {
    const n = o.n || 24, dt = o.dt, fr = [], t1 = performance.now(); if (R) R.fr.length = 0;
    V.text = false; const at = i => grab(o.hold ? o.t0 : o.t0 + i * dt, i * dt * 1.1, i); for (let i = 0; i < n; i++) fr.push(at(i));
    const wide = o.full === false ? null : Array.from({ length: n }, (_, j) => 3 * j - n).map(i => fr[i] || at(i));
    const t2 = performance.now(), w = V.w, h = V.h, tw = Math.ceil(w / T), th = Math.ceil(h / T), m = tw * th, out = [], back = [null], fwd = [];
    for (let i = 1; i < n; i++) { back[i] = left(fr[i], fr[i - 1]); fwd[i] = left(fr[i - 1], fr[i]); }
    R = { fr, o, tw, back };
    const find = (kind, i, tiles, value, more) => { const k = tiles[0], c = tiles.reduce((p, q) => [p[0] + q % tw, p[1] + (q / tw | 0)], [0, 0]); out.push(Object.assign({ kind, i, t: fr[i].t, Z: +fr[i].Z.toFixed(4), x: Math.min(w - 1, (k % tw + .5) * T), y: Math.min(h - 1, ((k / tw | 0) + .5) * T), tiles: tiles.length, mid: [Math.round((c[0] / tiles.length + .5) * T), Math.round((c[1] / tiles.length + .5) * T)], value: +value.toFixed(4) }, more)); };
    // shimmer
    let sh = null;
    if (wide) { const a = shimmer(fr), b = shimmer(wide); sh = R.sh = Math.max(...a.tiles) > Math.max(...b.tiles) ? a : b; R.of = (sh === a ? fr : wide).map(f => f.i); }
    if (sh) { const l = []; sh.tiles.forEach((v, k) => { if (v >= FLOOR.shimmer) l.push(k); }); l.sort((a, b) => sh.tiles[b] - sh.tiles[a]); if (l.length) find('shimmer', n >> 1, l, sh.tiles[l[0]] / (T * T), { share: sh.share, px: sh.px }); }
    // lone pixels that blink (told of the tile that has the most, in the frame where it has them)
    let blink = 0;
    if (wide && !V.scale) { const p = R.sp = sparks(fr); blink = p.all; if (p.all > FLOOR.spark * (n - 2)) { const l = []; p.tiles.forEach((v, k) => { if (v) l.push(k); }); l.sort((a, b) => p.tiles[b] - p.tiles[a]); let i = 1; for (let j = 1; j < n - 1; j++) if ((p.by[j].get(l[0]) || 0) > (p.by[i].get(l[0]) || 0)) i = j; find('spark', i, l, p.all / (n - 2), {}); } }
    // pops: a step's left-over (either way round) over the tile's own median by the floor and by many times its scatter
    const st = []; for (let i = 1; i < n; i++) st[i] = back[i].tiles.map((v, k) => Math.max(v, fwd[i].tiles[k]));
    const M = new Float64Array(m), D = new Float64Array(m), popped = new Set(); let calm = 0;
    for (let k = 0; k < m; k++) { const a = []; for (let i = 1; i < n; i++) a.push(st[i][k]); M[k] = med(a); D[k] = 1.4826 * med(a.map(v => Math.abs(v - M[k]))); calm = Math.max(calm, M[k]); }
    const wm = []; for (let i = 1; i < n; i++) wm.push((back[i].mean + fwd[i].mean) / 2); const wM = med(wm), wD = 1.4826 * med(wm.map(v => Math.abs(v - wM)));
    let near = 0;   // (the nearest any tile came to a pop: what the self-test's still scene is held to)
    for (let i = 1; i < n; i++) {
      const l = []; for (let k = 0; k < m; k++) { const v = st[i][k] - M[k]; if (v > FLOOR.many * (D[k] + .0006)) near = Math.max(near, v); if (v > FLOOR.pop && v > FLOOR.many * (D[k] + .0006)) l.push(k); }
      const v = wm[i - 1] - wM, big = v > FLOOR.whole && v > FLOOR.many * (wD + .0003);
      // (a step along an edge that is not smoothed is the shimmer's: a pop has a body, five pixels each way that all change)
      if (l.length && !big && l.length < 40) {
        const D1 = left(fr[i], fr[i - 1], true).D, D2 = left(fr[i - 1], fr[i], true).D, body = k => { for (const D of [D1, D2]) for (let y = Math.max(2, (k / tw | 0) * T); y < Math.min(h - 2, ((k / tw | 0) + 1) * T); y++) for (let x = Math.max(2, k % tw * T); x < Math.min(w - 2, (k % tw + 1) * T); x++) { let v = 1; for (let b = -2; b < 3 && v > .03; b++) for (let a = -2; a < 3; a++) v = Math.min(v, D[(y + b) * w + x + a]); if (v > .03) return true; } return false; };
        const e = l.filter(k => !body(k)); if (e.length === l.length) { const u = e.filter(k => !sh || sh.tiles[k] < 4); if (u.length) { u.sort((a, b) => st[i][b] - st[i][a]); find('edge', i, u, st[i][u[0]] - M[u[0]], {}); } continue; }
      }
      if (l.length || big) { l.sort((a, b) => st[i][b] - M[b] - st[i][a] + M[a]); popped.add(i); find('pop', i, l.length ? l : [((th >> 1) * tw) + (tw >> 1)], l.length ? st[i][l[0]] - M[l[0]] : v, { whole: +v.toFixed(4), many: +((l.length ? (st[i][l[0]] - M[l[0]]) / (D[l[0]] + .0006) : v / (wD + .0003))).toFixed(0), change: V.scale ? [] : changed(fr[i - 1].sig, fr[i].sig) }); }
    }
    // own motion: each square's, frame by frame; a jump in it, or a thing that stands in the room while the rest grows (long
    // runs only, and not where edges crawl: that is told already)
    if (!V.scale && sh) {
      const jl = new Map(), sl = [];
      for (let k = 0; k < m - tw; k++) {
        if (k % tw === tw - 1 || Math.max(sh.tiles[k], sh.tiles[k + 1], sh.tiles[k + tw], sh.tiles[k + tw + 1]) >= FLOOR.shimmer) continue; const v = []; let ok = 0; for (let i = 1; i < n; i++) { const a = own(back[i].q, k, tw); v[i] = a; if (a) ok++; } if (ok < n - 2) continue;
        const d = []; for (let i = 2; i < n; i++) d[i] = v[i] && v[i - 1] ? Math.hypot(v[i].x - v[i - 1].x, v[i].y - v[i - 1].y) : 0; const u = med(d.slice(2));
        for (let i = 2; i < n; i++) if (d[i] > FLOOR.jump && d[i] > 6 * u && Math.max(v[i].fit, v[i - 1].fit) > .5 && ![i - 1, i, i + 1].some(j => popped.has(j))) { if (!jl.has(i)) jl.set(i, []); jl.get(i).push([k, d[i]]); }
        const x = Math.min(w - 1, (k % tw + 1) * T), y = Math.min(h - 1, ((k / tw | 0) + 1) * T), g = [], c = n >> 1; flow(fr[c], fr[c - 1], y * w + x, x, y, true); g[0] = F[0]; g[1] = F[1]; flow(fr[c], fr[c - 1], y * w + x, x, y, true, false); g[0] -= F[0]; g[1] -= F[1];
        const G = Math.hypot(g[0], g[1]); if (G < FLOOR.still) continue;   // (the growth's own part here; a thing that ignores it moves by exactly that much the other way)
        let near = 0; for (let i = 1; i < n; i++) if (v[i] && v[i].fit > .5 && Math.hypot(v[i].x - g[0], v[i].y - g[1]) < .3 * G) near++; if (near > .75 * (n - 1)) sl.push([k, G]);
      }
      for (const [i, l] of jl) if (l.length > 1 || l[0][1] > 2 * FLOOR.jump) { l.sort((a, b) => b[1] - a[1]); find('jump', i, l.map(x => x[0]), l[0][1], {}); }
      if (sl.length > 1) { sl.sort((a, b) => b[1] - a[1]); find('still', n >> 1, sl.map(x => x[0]), sl[0][1], {}); }
    }
    if (!V.scale) {
      const r = fr.slice(1).map((f, i) => (fr[i].Z - f.Z) / (dt * 1.1)); for (let i = 1; i < r.length; i++) if (Math.abs(r[i] - r[i - 1]) > FLOOR.speed) find('speed', i + 1, [(th >> 1) * tw + (tw >> 1)], Math.abs(r[i] - r[i - 1]), {});
    }
    // the light
    const L = fr.map(f => LUM[0] * f.mean[0] + LUM[1] * f.mean[1] + LUM[2] * f.mean[2]), mid = [(th >> 1) * tw + (tw >> 1)];
    for (const k of kinks(L, FLOOR.light)) find('light', k.i, mid, Math.abs(k.v), {});
    for (const c of [0, 2]) for (const k of kinks(fr.map((f, i) => f.mean[c] - L[i]), FLOOR.tint)) find('tint', k.i, mid, Math.abs(k.v), {});
    return { t0: o.t0, t1: fr[n - 1].t, Z: [fr[0].Z, fr[n - 1].Z], n, found: out, share: sh ? sh.share : null, worst: sh ? Math.max(...sh.tiles) : null, calm, near, blink, left: wM, light: [L[0], L[n - 1]], ms: [Math.round(t2 - t1), Math.round(performance.now() - t2)] };
  }
  // a change of what is drawn, alone: the worst tile's difference between just before it and just after
  const swap = (ta, tb) => { V.text = false; const a = grab(ta, 0, 0), b = grab(tb, 0, 1), p = left(a, b).tiles, q = left(b, a).tiles; return Math.max(...p, ...q); };
  // the meshes whose drawing, or whose own numbers, jumped between two frames
  const changed = (a, b) => { const l = []; for (const [o, p] of a) { const q = b.get(o); if (!q) l.push('-' + name(o)); else if (Math.abs(q[0] - p[0]) > .02 * p[0]) l.push((q[0] > p[0] ? '>' : '<') + name(o)); else for (let j = 1; j < 5; j++) if (Math.abs(q[j] - p[j]) > .1 * Math.max(1, Math.abs(p[j]))) { l.push('~' + name(o)); break; } } for (const o of b.keys()) if (!a.has(o)) l.push('+' + name(o)); return l.slice(0, 8); };

  // ---- whose fault: a window of 96 px round the place drawn again without each mesh in turn; the ones without which it goes
  function who(f) {
    const o = R.o, w = V.w, h = V.h, x0 = V.x0, y0 = V.y0, W = Math.min(96, w), H = Math.min(96, h), keep = R, vx = Math.max(0, Math.min(w - W, Math.round(f.x - W / 2))), vy = Math.max(0, Math.min(h - H, Math.round(h - 1 - f.y - H / 2)));
    const n = o.n || 24, fr = R.fr, is = /pop|jump|edge/.test(f.kind) ? [f.i - 1, f.i] : f.kind === 'spark' ? [f.i - 1, f.i, f.i + 1] : (f.kind === 'shimmer' ? R.of : fr.map(q => q.i)), all = new Set([n >> 1, ...is].flatMap(i => (fr[i] ? [...fr[i].sig.keys()] : [])));
    const score = l => { if (/pop|jump|edge/.test(f.kind)) { const a = left(l[1], l[0]).tiles, b = left(l[0], l[1]).tiles; return Math.max(...a.map((v, k) => Math.max(v, b[k]))); } if (f.kind === 'spark') return sparks(l).all; return f.kind === 'still' ? l.slice(1).reduce((s, q, i) => s + left(q, l[i]).mean, 0) : shimmer(l).px; };
    const at = i => grab(o.hold ? o.t0 : o.t0 + i * o.dt, i * o.dt * 1.1, i), res = [];
    try {
      win(x0 + vx, y0 + vy, W, H); const b0 = is.map(at), s0 = score(b0), same = (p, q) => { let c = 0; for (let j = 0; j < p.px.length; j += 4) if (Math.abs(p.px[j] - q.px[j]) + Math.abs(p.px[j + 1] - q.px[j + 1]) + Math.abs(p.px[j + 2] - q.px[j + 2]) > 6) c++; return c < 5; };
      for (const m of all) {
        V.hide = [m]; const a = at(is[0]), z = at(is[is.length - 1]); if (f.kind !== 'spark' && same(a, b0[0]) && same(z, b0[b0.length - 1])) continue;   // (nothing of it here)
        const s = score(is.map((i, j) => (j === 0 ? a : j === is.length - 1 ? z : at(i)))); res.push({ name: name(m), share: s0 > 0 ? 1 - s / s0 : 0 });
      }
    } finally { V.hide = null; win(x0, y0, w, h); R = keep; }
    res.sort((a, b) => b.share - a.share);
    return { here: res.map(r => r.name), at: res.filter(r => r.share > .4).slice(0, 3) };
  }

  // ---- a finding's picture: the whole view with its place, the frames before, at and after enlarged, and what is left over
  function pic(f) {
    const fr = R.fr, w = V.w, h = V.h, n = fr.length, i = Math.max(1, Math.min(n - 2, f.i)), c = document.createElement('canvas'), x = c.getContext('2d'), K = 3, W = Math.min(96, w), H = Math.min(96, h);
    const cx = Math.max(0, Math.min(w - W, Math.round(f.x - W / 2))), cy = Math.max(0, Math.min(h - H, Math.round(f.y - H / 2))), hh = K * H, ww = Math.round(w * hh / h);
    const img = (put1) => { const a = document.createElement('canvas'); a.width = w; a.height = h; const g = a.getContext('2d'), m = g.createImageData(w, h); for (let y = 0; y < h; y++) for (let q = 0; q < w; q++) { const s = (h - 1 - y) * w + q, d = 4 * (y * w + q); put1(s, m.data, d); m.data[d + 3] = 255; } g.putImageData(m, 0, 0); return a; };
    const F1 = q => img((s, d, j) => { d[j] = q.px[4 * s]; d[j + 1] = q.px[4 * s + 1]; d[j + 2] = q.px[4 * s + 2]; });
    const sh = f.kind === 'shimmer' ? R.sh : f.kind === 'spark' ? R.sp : null, D = sh ? null : left(fr[f.i || 1], fr[(f.i || 1) - 1], true).D, D2 = sh ? null : left(fr[(f.i || 1) - 1], fr[f.i || 1], true).D;
    const map = img((s, d, j) => { if (sh) { d[j] = sh.map[s]; d[j + 1] = sh.map[s] >> 1; d[j + 2] = 40; return; } const v = Math.max(D[s], D2[s]); d[j] = v < 0 ? 0 : Math.min(255, 1000 * v); d[j + 1] = v < 0 ? 30 : Math.min(255, 400 * v); d[j + 2] = v < 0 ? 60 : 0; });
    c.width = 2 * ww + 4 * K * W + 20; c.height = hh + 16; x.fillStyle = '#15171b'; x.fillRect(0, 0, c.width, c.height); x.font = '11px sans-serif'; x.textBaseline = 'bottom';
    let X = 0; const box = () => { x.strokeStyle = '#ff3df0'; x.lineWidth = 1.5; x.strokeRect(X + cx * hh / h, (h - cy - H) * hh / h, W * hh / h, H * hh / h); }, say = s => { x.fillStyle = '#e8ecf2'; x.fillText(s, X + 3, hh + 14); };
    x.drawImage(F1(fr[i]), X, 0, ww, hh); box(); say(`Z ${fr[i].Z.toFixed(3)}, ${(fr[i].t * 1.1).toFixed(2)} s of the recording, ${w} x ${h}`); X += ww + 4;
    x.imageSmoothingEnabled = false; const crop = (a, s) => { x.drawImage(a, cx, h - cy - H, W, H, X, 0, K * W, K * H); say(s); X += K * W + 4; };
    crop(F1(fr[i - 1]), 'the frame before, x3'); crop(F1(fr[i]), `this frame (${f.kind})`); crop(F1(fr[i + 1]), 'the frame after'); crop(map, sh ? (f.kind === 'spark' ? 'where pixels blinked' : 'pixels that go up and down') : 'left over x4');
    x.imageSmoothingEnabled = true; x.drawImage(map, X, 0, ww, hh); box(); say('the whole view');
    return c.toDataURL('image/png');
  }
  // ---- the self-test's own scene, hung in the turned root in place of the fall: a ground with a soft pattern and five lit
  // bodies, nothing finer than some pixels; plant(k) adds one fault from the middle of the run on, or for one frame
  let cal = null;
  function plant(kind, Z0) {
    if (!cal) {
      const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'); x.fillStyle = '#8a9a78'; x.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 260; i++) { const a = (i * 137.5) % 512, b = (i * 71.3) % 512, r = 14 + (i * 7) % 26, g = x.createRadialGradient(a, b, 0, a, b, r); g.addColorStop(0, i & 1 ? 'rgba(60,80,50,.5)' : 'rgba(200,200,170,.5)'); g.addColorStop(1, 'rgba(120,130,100,0)'); x.fillStyle = g; x.fillRect(a - r, b - r, 2 * r, 2 * r); }
      const tex = new THREE.CanvasTexture(c); tex.generateMipmaps = true; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.anisotropy = 8;
      const mat = (col, t) => new THREE.ShaderMaterial({ uniforms: { uC: { value: new THREE.Color().setRGB(...col) }, uM: { value: t || null }, uL: { value: 1 } }, vertexShader: 'varying vec3 vN; varying vec2 vU; void main() { vN = normal; vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: `uniform vec3 uC; uniform float uL; varying vec3 vN; varying vec2 vU; uniform sampler2D uM; void main() { vec3 c = ${t ? 'texture2D(uM, vU * 5.0).rgb' : 'uC'}; gl_FragColor = vec4(c * uL * (0.45 + 0.55 * max(dot(normalize(vN), normalize(vec3(-0.5, 0.8, 0.4))), 0.0)), 1.0); }` });
      cal = { g: new THREE.Group(), o: {} }; cal.g.name = 'cal';
      const add = (n, geo, col, at, t) => { const o = cal.o[n] = new THREE.Mesh(geo, mat(col, t)); o.name = n; o.position.set(...at); o.userData.at = at; o.frustumCulled = false; cal.g.add(o); return o; };
      add('ground', new THREE.PlaneGeometry(9, 9), [1, 1, 1], [0, -.2, 0], tex).rotation.x = -Math.PI / 2;
      add('ball', new THREE.SphereGeometry(.2, 48, 32), [.85, .4, .3], [-.35, .05, .1]); add('rough', new THREE.SphereGeometry(.2, 9, 6), [.85, .4, .3], [-.35, .05, .1]);
      add('box', new THREE.BoxGeometry(.25, .3, .2), [.3, .5, .8], [.4, 0, -.2]).rotation.y = .5; add('post', new THREE.CylinderGeometry(.05, .05, .5, 24), [.9, .85, .6], [.05, .05, -.5]); add('ring', new THREE.TorusGeometry(.18, .05, 20, 48), [.5, .8, .5], [.12, .02, .35]);
      add('line', new THREE.CylinderGeometry(.0025, .0025, 1.6, 6), [1, 1, 1], [0, .22, .1]).rotation.set(0, .3, 1.45); add('extra', new THREE.SphereGeometry(.03, 24, 16), [1, .9, .5], [-.05, -.1, .5]);
      root.add(cal.g);
    }
    if (!kind) { V.plant = null; cal.g.visible = false; return; }
    V.plant = (i, Z) => {
      const O = cal.o, g = Math.pow(10, Z0 - Z); root.visible = cal.g.visible = true; for (const k of DIVE_CHAIN) GL.sets[k].group.visible = false; cal.g.scale.setScalar(g);
      for (const k in O) { const o = O[k]; o.visible = !/rough|line|extra/.test(k); o.position.set(...o.userData.at); o.scale.setScalar(1); o.material.uniforms.uL.value = 1; }
      if (kind === 'levels') { const r = (i / 3 | 0) & 1; O.ball.visible = !r; O.rough.visible = !!r; }
      if (kind === 'line') O.line.visible = true;
      if (kind === 'hop' && i === 12) O.box.position.x += .03;
      if (kind === 'flash' && i === 12) for (const k in O) O[k].material.uniforms.uL.value = 1.05;
      if (kind === 'comes') O.extra.visible = i >= 12;
      if (kind === 'blink') { O.extra.visible = i % 3 === 1; O.extra.scale.setScalar(.1); }
      if (kind === 'stuck') { O.box.position.multiplyScalar(1 / g); O.box.scale.setScalar(1 / g); }
      if (kind === 'turns') O.box.position.x += .0025 * (i < 12 ? i : 24 - i);
      if (kind === 'idle') { O.box.position.x += .02 * Math.sin(i * .09); O.ball.material.uniforms.uL.value = 1 + .1 * Math.sin(i * .12); }   // (moves and changes smoothly: no fault)
    };
  }
  // ---- the last run's frames close up: 80 x 80 pixels round a place, x3, eight a row
  function close(x, y) {
    const w = V.w, h = V.h, S = 80, k = 3, c = document.createElement('canvas'), l = R.fr, g0 = document.createElement('canvas'); c.width = 8 * (S * k + 2); c.height = Math.ceil(l.length / 8) * (S * k + 2); g0.width = g0.height = S;
    const X = Math.max(0, Math.min(w - S, Math.round(x - S / 2))), Y = Math.max(0, Math.min(h - S, Math.round(y - S / 2))), g = c.getContext('2d'), q = g0.getContext('2d'); g.imageSmoothingEnabled = false; g.font = '12px sans-serif';
    l.forEach((f, i) => { const m = q.createImageData(S, S); for (let b = 0; b < S; b++) m.data.set(f.px.subarray(4 * ((Y + S - 1 - b) * w + X), 4 * ((Y + S - 1 - b) * w + X + S)), 4 * b * S); for (let j = 3; j < m.data.length; j += 4) m.data[j] = 255; q.putImageData(m, 0, 0); const a = (i % 8) * (S * k + 2), b = (i / 8 | 0) * (S * k + 2); g.drawImage(g0, a, b, S * k, S * k); g.fillStyle = '#fff'; g.fillText(i, a + 4, b + S * k - 5); });
    return c.toDataURL('image/png');
  }
  // ---- pictures of whole frames, as raw rows from below, drawn now (`sub`: so many camera places inside the
  // pixel, their mean; four on a turned grid are a picture drawn at twice the size and brought down)
  function drawn(o) {
    const w = V.w, h = V.h, gl = renderer.getContext(), n = 4 * w * h, sub = o.sub || 1, px = new Uint8Array(n), sum = sub > 1 ? new Uint16Array(n) : null;
    for (let k = 0; k < sub; k++) {
      if (sub > 1) { const j = SUBS[sub] || SUBS[4]; camera.setViewOffset(V.fw, V.fh, V.x0 + j[k][0], V.y0 + j[k][1], w, h); }
      still(o); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px);
      if (AR) for (let j = 0; j < n; j += 4) for (let c = 0; c < 3; c++) px[j + c] = Math.min(255, px[j + c] + (255 - px[j + 3]) * .78);
      if (sum) for (let j = 0; j < n; j++) sum[j] += px[j];
    }
    if (sum) { const r = sub >> 1; for (let j = 0; j < n; j++) px[j] = (sum[j] + r) / sub; off(); }
    return px;
  }
  const SUBS = { 2: [[-.25, -.25], [.25, .25]], 4: [[-.125, -.375], [.375, -.125], [.125, .375], [-.375, .125]] };
  // (raw to the tool's own little server, which answers once ffmpeg has taken them)
  const send = async (url, px) => { await fetch(url, { method: 'POST', mode: 'no-cors', body: px }); };
  const dvSet = z => { set(diveTAt(z), 0); sc.group.visible = false; };
  /*SCAN*/
  return { FLOOR, V, plant, drawn, close, send, view, scaleAt, set, still, run, swap, who, pic, scan: dvScan, left, flow, F, grab, get R() { return R; } };
})();
