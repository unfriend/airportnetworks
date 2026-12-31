// The brain cut open across one whole fold and the grooves at its sides (the way down the brain: src/notes/br_fold.md): the grey rim that runs down one groove, up over the fold and down the next, its six
// layers told apart by their cells, and the ivory core. One picture of the cortex by depth (models/br_rind.py: along it one goes with the skin, down it with the depth) is laid along the rim by a net that knows both
// (models/br_open.py), so its cells stand upright to the skin wherever it bends. The skin's edge, the dark of the grooves and the vessels that come in from the skin are bodies on the cut.
// The cut stands 150 micrometres behind the one measured cell (br_cell.js) and its neighbours (br_grove.js); as one comes among them it is their far background, and br_block.js goes on with the same picture.
SETS.br_rim = function (K) {
  const { THREE } = K, smooth = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, set = K.newSet('br_rim'), L = TRIP.level(set, SETS.br_rim.world), M = MODELS.meta('br_rim'), A = n => MODELS.arr('br_rim', n);
  FX.of(set).gain(1, 1, .9);
  const S_ = /*cut*/ BR.rind(THREE), U = Object.assign({ uBr: { value: new THREE.Matrix3() }, uNr: { value: S_.nr } }, S_.u), un = /*cut*/ (a, lo, hi, n) => { const o = new Float32Array(a.length / n * 3); for (let i = 0, j = 0; i < a.length; i += n, j += 3) for (let c = 0; c < 3; c++) o[j + c] = c < n ? (lo[c] + (hi[c] - lo[c]) * a[i + c] / 65535) * 1000 : M.z * 1000; return o; };
  const near = /*cut*/ (ix, P, w, h) => { const o = new ix.constructor(ix.length); let n = 0; for (let j = 0; j < ix.length; j += 3000) for (let i = j; i < ix.length && i < j + 3000; i += 3) { const a = ix[i] * 3, b = ix[i + 1] * 3, c = ix[i + 2] * 3; if (Math.abs(P[a]) < w && P[a + 1] > -h || Math.abs(P[b]) < w && P[b + 1] > -h || Math.abs(P[c]) < w && P[c + 1] > -h) { o[n++] = ix[i]; o[n++] = ix[i + 1]; o[n++] = ix[i + 2]; } } return o.slice(0, n); };
  // (below 13.5 mm the bowl before the cut hides it: br_fold.js, the opening)
  const duo = /*cut*/ (g, ix, P, mat, name, far) => { const a = near(ix, P, 25500, 13500), b = near(ix, P, 13000, 13500), L_ = [a, b, near(b, P, 4600, 6500)]; if (far) { const c = near(far, P, 25500, 13500); L_.push(c); } return L_.map((x, i) => { const q = i ? new THREE.BufferGeometry() : g; if (i) for (const k in g.attributes) q.setAttribute(k, g.attributes[k]); q.setIndex(new THREE.BufferAttribute(x, 1)); const m = new THREE.Mesh(q, mat); m.frustumCulled = false; m.name = name + ['', ' near', ' next', ' far'][i]; L.g.add(m); return m; }); };
  let wall, on, few = 0;
  {
    const P = un(A('wp'), M.lo, M.hi, 2), n = P.length / 3, w = new Float32Array(n * 2), u = A('wu'), d = A('wd'), g = new THREE.BufferGeometry(), nor = new Int8Array(n * 3); for (let i = 0; i < n; i++) { w[2 * i] = u[i]; w[2 * i + 1] = d[i]; nor[3 * i + 2] = 127; }
    g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3, true)); g.setAttribute('aW', new THREE.BufferAttribute(w, 2)); g.setAttribute('aC', new THREE.BufferAttribute(A('wc'), 4, true));
    wall = duo(g, A('wi'), P, FX.solid(set, { col: '#000000', rough: .5, near: 1, uniforms: U, head: '#ifdef attribute\nattribute highp vec2 aW; attribute vec4 aC;\n#endif\nvarying highp vec2 vW, vX; varying vec4 vC;', fhead: BR.RIND + 'uniform sampler2D uNr; uniform highp mat3 uBr;', move: 'vW = aW; vX = p.xy; vC = vec4(aC.rgb * aC.rgb, aC.a * 2.0);', body: `{ vec3 c = rindAt(vW, vX, vC.rgb) * vC.a, N = uBr * vec3(0.0, 0.0, 1.0), n_ = N; float w_ = smoothstep(2920.0, 3230.0, vW.y); vec4 k_ = vec4(1.0, 1.0, 1.0, 0.0); if (w_ > 0.0) k_ = cable_(vX * 0.001, N, V, uBr, n_); c *= mix(vec3(1.0), k_.rgb, w_);
      vec2 t = (texture2D(uNr, vec2(vW.x / 4096.0, min(vW.y, 3270.0) / 3280.0), 0.5).rg * 2.0 - 1.0) * (1.0 - w_); vec3 n = normalize(uBr * vec3(t.x * 0.8, -t.y * 0.8, 1.0)); n = normalize(mix(n, n_, w_));
      // (the cut's upper edge is round: the skin comes over it)
      float e_ = 1.0 - clamp(vW.y / 210.0, 0.0, 1.0); if (e_ > 0.0) { highp vec2 p_ = dFdx(vX), q_ = dFdy(vX), g_ = vec2(dFdx(vW.y) * q_.y - dFdy(vW.y) * p_.y, dFdy(vW.y) * p_.x - dFdx(vW.y) * q_.x) * sign(p_.x * q_.y - p_.y * q_.x); g_ /= max(length(g_), 1e-9); n = normalize(n - uBr * vec3(g_, 0.0) * e_ * e_ * 1.5 * (1.0 - uTk.x)); c = mix(c, vec3(0.62, 0.40, 0.34), 0.5 * e_ * e_ * (1.0 - uTk.x)); }
      c *= mix(lit_(n, uBr), 1.0, uTk.x); m.col = vec3(0.0); m.emi = c * pool_(vP); float l = dot(c, vec3(0.35, 0.45, 0.2)); m.open = m.sun = sqrt(l); m.n = n; m.emi += wet_(n, V, uBr) * (0.4 + l) + vec3(1.0, 0.94, 0.86) * k_.a * w_; }` }), 'the cut', A('wf'));
  }
  {
    const P = un(A('bp'), M.lo3, M.hi3, 3), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(A('bn'), 3, true)); g.setAttribute('aC', new THREE.BufferAttribute(A('bc'), 4, true));
    { const q = A('bi').subarray(0, M.first); few = near(q, P, 25500, 13500); few = few.length; } on = duo(g, A('bi'), P, FX.solid(set, { col: '#ffffff', rough: .6, wrap: .4, thin: .5, near: 1, uniforms: U, head: '#ifdef attribute\nattribute vec4 aC;\n#endif\nvarying vec4 vC;', fhead: BR.RIND + 'uniform highp mat3 uBr;', move: 'vC = aC;', body: 'm.col = mix(vC.rgb * vC.rgb, vec3(0.34, 0.19, 0.165), uRk.z * 0.95); m.open = m.sun = 0.85; m.emi += m.col * 0.06 + wet_(m.n, V, uBr) * 0.3; m.col *= pool_(vP);' }), 'on the cut');
  }
  // a measure laid on the cut while the rim and its cells are seen together: half a millimetre
  const rule = (() => {
    const cv = document.createElement('canvas'), W = 1024, H = 192; cv.width = W; cv.height = H; const t = new THREE.CanvasTexture(cv); t.premultiplyAlpha = true; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4;
    const say = () => { const c = cv.getContext('2d'); c.clearRect(0, 0, W, H); c.fillStyle = 'rgba(12,8,8,.62)'; c.beginPath(); c.roundRect(4, 4, W - 8, H - 8, 40); c.fill(); c.fillStyle = '#fff'; for (const q of [[62, 128, 900, 14], [62, 108, 12, 54], [950, 108, 12, 54]]) c.fillRect(...q); c.font = '600 84px B612, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('0.5 mm', W / 2, 64); t.needsUpdate = true; }; say(); if (document.fonts && document.fonts.load) document.fonts.load('600 84px B612').then(say, () => {});
    const m = new THREE.Mesh(new THREE.PlaneGeometry(500 * W / 900, 500 * H / 900), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false, opacity: 0 })); m.name = 'half a millimetre'; m.position.set(-600, -1850, M.z * 1000 + 6); m.renderOrder = 3; m.visible = false; L.g.add(m); if (set.own) set.own(t); return m;
  })();
  const e = [0, 0, 0], f = [0, 0, 0], m4 = new THREE.Matrix4();
  return Object.assign(set, {
    spot: (v, x, y, h) => { L.g.updateWorldMatrix(true, false); return v.set(x, y, M.z * 1000 + h).applyMatrix4(L.g.matrixWorld); },   // (a place of the cut, for the names: ways/brain.js)
    mood: { top: '#2a1b19', low: '#0e0908', pool: '#65443a', size: 1.0 }, params: { brain_who: 0 },
    update(S) {
      if (!L.put(S)) return; SETS.br_rim.at = TRIP.own.n; BR.lean(L, S.brain_who > .5 ? 'm' : 'w'); L.focus(e); wayPath.back(BR.q, e, f); const lw = L.lw, c = lw < -3.04; S_.tune(lw); U.uBr.value.setFromMatrix4(m4.makeRotationFromQuaternion(L.g.quaternion));
      { const a = smooth(-2.78, -2.90, lw) * smooth(-3.34, -3.24, lw); rule.visible = a > .004; rule.material.opacity = a * .92; }
      const d = lw < -3.42; on[0].visible = !c; wall[1].visible = on[1].visible = c && !d; wall[2].visible = on[2].visible = d; wall[0].visible = !c && lw <= -1.7; wall[3].visible = lw > -1.7; on[0].geometry.setDrawRange(0, lw > -1.8 ? few : 1e9);   // (from afar the finest vessels are not drawn)
      if (VIEW.brim < .5 && lw > -1.46) L.g.visible = false;   // (as the folds over it: br_fold.js)
    },
  });
};
SETS.br_rim.world = { unit: 1e-6, at: [0, 0, 0], q: BR.q, lw: [-.95, -1.08, -3.93, -3.94] };
SETS.br_rim.prep = ms => MODELS.prep('br_rim', ms);
