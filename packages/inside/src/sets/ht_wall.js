// The beating heart from its whole front wall down to the net of its cells (lw -1.2 to -5.3): packages/muscle's heart as it is, one zoom of its own (heart_cells), hung in the heart branch's frame at its true
// size and place, however wide the view: the branch's width says how far its zoom has gone, and what is left of size, place and turn is taken up outside it (FLESH.fitTo).
// The branch's frame: the origin on the skin of the left ventricle's front wall (the giver's focus F), +z out of the wall, +y the person's up; metres. The wall's fibres run there 17.8 degrees up to the right.
// The net of its cells is ours (sets/ht_net.js), drawn as the giver draws its own; and our own cell's skin stands open (sets/ht_cell.js: what lies within).
SETS.ht_wall = function (K) {
  const { THREE, clamp } = K, set = /*cut*/ SETS.heart(K), was = set.update, [root, tis] = [...set.group.children], [hrt] = root.children, H = SETS.heart, D = MODELS.meta('heart'), F0 = D.focus, PIT = H.pit, G = H.got;
  set.key = 'ht_wall'; set.params = { trip_at: 0 }; set.labels = []; set.controls = []; set.anchors = { origin: [0, 0, 0] }; set.explore = () => ({}); set.cam = { default: [0, 0, 3.6, 0, 0, 0] };
  const L = TRIP.level(set, SETS.ht_wall.world), wrap = new THREE.Group(); L.g.add(wrap); wrap.add(root, tis);
  const V = a => new THREE.Vector3(...a), ou = V(F0.out).normalize(), al = V(F0.along).normalize(); al.addScaledVector(ou, -al.dot(ou)).normalize(); const ac = new THREE.Vector3().crossVectors(ou, al), F = V(F0.at), FP = F.clone().addScaledVector(ou, -PIT.deep);
  // the turn of the giver's heart into the branch, and of its wall's own frame (x along the fibres, z out)
  const roll = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), HT.roll * Math.PI / 180), flat = new THREE.Matrix4().makeBasis(al, ac, ou).transpose(), qh = new THREE.Quaternion().setFromRotationMatrix(flat).premultiply(roll);
  const want = new THREE.Matrix4(), at = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1), w = new THREE.Vector3(), B = { c: 0, w: 0, a: 0, v: 0, s: 0, p: 0 }, S0 = { heart_a: 1, heart_rate: 62, heart_life: .45, heart_cut: 0, heart_ghost: 0, heart_gold: 0, heart_home: 0, heart_tell: 0, heart_slow: 0, heart_wring: 0, heart_window: 0, heart_in: 0, heart_motor: 0, heart_layers: 0, heart_cells: 0 };
  const K0 = D.view.k, BIG = Math.log(.0152 * 1000 / K0), inv = x => { let a = 0, b = 1; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (H.out(m) < x) a = m; else b = m; } return (a + b) / 2; };
  // where the beat has carried a place of the wall (the giver's field there; its own function is closed in)
  const TWK = D.twist === undefined ? 1 : D.twist, go = (o, P, g) => { const x0 = P.x + g[0] * B.c, y0 = P.y + g[1] * B.c, r = -g[3] * Math.PI / 180 * B.w, c = Math.cos(r), s = Math.sin(r); return o.set(x0 * c - y0 * s + g[4] * B.a, x0 * s + y0 * c + g[5] * B.a, P.z + g[2] * B.c + g[6] * B.a); };
  const pit = HT.pit(set, hrt, { al, ac, ou, F, FP, go, G, into: L.g });     // (the way through the wall)
  // the opening in our own cell's skin (HT.open: middle, half axes, um): a torn window, its edge thick; ht_cell lies within
  let U = null; const { ZIG, STEPS, MEAT, BANDS, NUCL, SEEN, DISC9, DARK9, TUBE, FINE } = HT.skin;
  tis.traverse(m => { const s = m.material; if (!s || !s.vertexShader || !/attribute vec4 aNN, aS, aBk; uniform vec4 uC/.test(s.vertexShader)) return;
    U = s.uniforms; s.uniforms.uOpenK = { value: new THREE.Vector4(...HT.open) }; U.tDeep.value = HT.net.tex;
    // (our net reaches further than the giver's; its cells differ more in tone; and a disc is a stepped seam right across a cell, dark, not a row of light dashes)
    { const [X, Y] = HT.net.size, k = HT.net.k.toFixed(5), v2 = (x, y) => `vec2(${x.toFixed(1)}, ${y.toFixed(1)})`, TONE = '0.70 + 0.50 * fract(';
      s.vertexShader = s.vertexShader.replace('p = position * ', `p = ${k} * position * `).replace('(1.0 - uHaze * smoothstep(150.0, 262.0, ', '(1.0 - 0.0 * smoothstep(150.0, 262.0, ').replace('vS = vec4(aS.xyz * ', `vS = vec4(${k} * aS.xyz * `).replace('0.80 + 0.42 * fract(aS.w', TONE + 'aS.w').replace('0.80 + 0.42 * fract(other', TONE + 'other').replace('vec2(326.0, 212.0)', v2(X - 4, Y - 4)).replace('vec2(326.0, 210.0)', v2(X - 4, Y - 6)).replace('vec2(820.0, 1150.0)', v2(262000 / (X - 20), 262000 / (Y - 20)));
      s.fragmentShader = s.fragmentShader.replace(ZIG, STEPS).replace(MEAT, BANDS).replace(NUCL, SEEN).replace(DISC9, DARK9).replace(TUBE, FINE).replace('float aa = vL.x, bar', 'float aa = max(vL.x, 0.06), bar').replace('ph = vS.x * 0.5 + (k.r - 0.5) * 1.5 * uC.w', 'ph = vS.x * 0.5 + (k.r - 0.5) * 0.7 * uC.w'); }
    s.vertexShader = s.vertexShader.replace('varying vec4 vG;', 'varying vec4 vG, vHero;').replace('; n = normalize(aNN.xyz);', '; vHero = vec4(p, 1.0 - step(0.5, abs(aS.w - 66.0))); n = normalize(aNN.xyz);');
    s.fragmentShader = s.fragmentShader.replace('varying vec4 vG;', 'varying vec4 vG, vHero; uniform vec4 uOpenK;\n' + HT.TEAR).replace('vec3 V = normalize(vV), N = normalize(vN); vec4 k', 'float tear = vS.w > 0.0 && vHero.z > (vHero.w > 0.99 ? 0.0 : -4.0) ? htTear(vHero.xy, uOpenK) : 9.0; if (tear < 0.0) discard;\n  vec3 V = normalize(vV), N = normalize(vN); vec4 k');
  });
  // a warm dusk behind it all in place of the giver's green one, in its cells' own haze too; and nothing near the face (FLESH.LOW)
  set.mood = HT.mood; const uPress = { value: new THREE.Vector4(0, 0, 1.8, 3) }, uRim = { value: new THREE.Vector4(0, 0, 1, 2) }; let hairs = null, sheet = null; const cells = tis.children.find(m => m.geometry && m.geometry.name === 'ht_net'), uSheet = { value: new THREE.Vector4(0, 0, 1, 2) }, uClose = { value: 0 }, uPic = { value: 0 }, uTile = { value: FLESH.tile() }, uFur = { value: FLESH.fur() };     // (uRim: the torn sheets of the wall round the net: they go into the dusk sooner, before their ends are as thick as fingers)
  const done = new Set(); set.group.traverse(m => { const s = m.material, end = 'gl_Position = on > 0.5 ? fxClip(vP)'; if (!s || !s.vertexShader) return; if (!s.vertexShader.includes(end)) { if (m.parent === tis) hairs = m; return; } if (done.has(s)) return; done.add(s);
    if (m.geometry.attributes.aPit && m.parent === tis) sheet = m; s.uniforms.uPress = m === sheet ? uSheet : (m.parent === hrt && m.renderOrder !== -1) || m.name === 'ht_pit' ? uRim : uPress; s.vertexShader = s.vertexShader.replace(/void main\(\) *\{/, FLESH.LOW + 'void main() {').replace(end, FLESH.LOWED + '\n' + end);
    s.fragmentShader = s.fragmentShader.replace('smoothstep(0.90, 0.99, max(q.x, q.y))', '0.62 * smoothstep(0.52, 0.86, length(q) + 0.05 * sin(vR.x * 9.0 + 2.0 * sin(vR.y * 7.0)) + 0.04 * sin(vR.y * 17.0 + vR.x * 3.0))').replace('vec3(0.02, 0.12, 0.12)', 'vec3(0.10, 0.034, 0.020)').replace('vec3(0.005, 0.026, 0.029)', 'vec3(0.034, 0.011, 0.008)')
      .replace('return c * c; }', 'c *= c; c.r = max(c.r, 0.42 * (c.g + c.b)); c.g = min(c.g, c.r * mix(0.30, 0.80, smoothstep(0.25, 0.60, c.r))); c.b = min(c.b, 0.80 * c.g); return c; }'); });     // (and in its picture of the wall's cells, whose gaps are green and whose meat is pink: ours is brick, as close by)
  { const s = sheet.material; s.vertexShader = s.vertexShader.replace('on = uHaze > 0.98 ? 0.0 : 1.0;', 'on = 1.0;').replace('vOn *= 1.0 - uHaze;', ''); }     // (past our net's body its picture runs on, on every side: one stands inside a wall)
  // (the sheet round the cells: its pit as wide as our net)
  { const g = sheet.geometry, p = g.attributes.position, a = g.attributes.aPit, [X, Y] = HT.net.size, R = [[.72 * X, .72 * Y, 1], [.97 * X, .97 * Y, 0], [1.08 * X, 1.2 * Y, 0], [1.25 * X, 1.5 * Y, 0], [1250, 1150, 0], [1600, 1400, 0], [2000, 1700, 0], [2500, 2100, 0]], n = (p.count - 1) / R.length;
    R.forEach(([x, y, d], i) => { const sq = i < 3 ? 1 : i === 3 ? .5 : 0; for (let j = 0; j < n; j++) { const t = 2 * Math.PI * (j + .5) / n, c = Math.cos(t), s = Math.sin(t), f = 1 + (1 / Math.max(Math.abs(c), Math.abs(s)) - 1) * sq, k = 1 + i * n + j, u = x * c * f, v = y * s * f; p.setXYZ(k, u, v, 1000 * PIT.bend(F0.bend, u / 1000, v / 1000)); a.setX(k, d); } }); p.needsUpdate = a.needsUpdate = true; }
  // from very near its skin is a smooth one, a little uneven, and the bands lie under it
  const LIT = 'n = normalize(n); float nv = clamp(dot(n, V), 0.0, 1.0), e1'; { const s = tis.children.find(m => m.material && m.material.fragmentShader && m.material.fragmentShader.includes(LIT)).material; Object.assign(s.uniforms, { uClose, uTile, uFur, uPic });
    s.fragmentShader = s.fragmentShader.replace('varying vec4 vG, vHero;', 'varying vec4 vG, vHero; uniform float uClose; uniform sampler2D uTile, uFur;\n' + FLESH.FUR).replace(LIT, `if (uClose > 0.0) {
    vec2 u = vHero.xy; float px = length(fwidth(vHero.xyz)) * 0.6; vec4 a = texture2D(uTile, u * 0.13), f = flFur(uFur, u, px); c *= 1.0 + uClose * (0.34 * (a.a - 0.5) + 0.22 * (f.b - 0.5)); n = mix(n, n + vec3(f.rg - 0.5, 0.0) * 0.45 + vec3(a.rg - 0.5, 0.0) * 0.30, uClose); }
    n = mix(n, N, (1.0 - smoothstep(0.10, 0.45, dot(N, V))) * min(uClose * 4.0, 1.0));
  ` + LIT);
    // (from afar, and far from our own cell at any height, its body wears the picture's own light: so neither the picture's going nor the coarser piece of the net shows)
    const f = sheet.material.fragmentShader, a = f.indexOf('uniform sampler2D tDeep'), b = f.indexOf('return c; }', a); const p = pit.mesh.material; p.uniforms.tDeep = U.tDeep; p.fragmentShader = p.fragmentShader.replace('uniform vec2 uParted;', f.slice(a, b + 11) + '\nuniform vec2 uParted;');
    s.fragmentShader = s.fragmentShader.replace('uniform float uClose;', f.slice(a, b + 11) + '\nuniform float uClose, uPic;').replace('0.42 * e2 * e2 * e1', '0.10 * e2 * e2 * e1').replace('c *= vL.w; ', `{ vec2 u = vHero.xy * 0.001; float far9 = 0.92 * max(uPic, smoothstep(0.24, 0.42, length(u))); if (far9 > 0.0) c = mix(c, deep(u, 2.2 * vL.x * 0.001), far9); }
  c *= vL.w; `); }
  // (the giver's skin with a hole counts its own share of a pixel, `cov`, before the melt's: the two are one number here)
  root.traverse(m => { const s = m.material; if (s && s.fragmentShader && /float cov = 1\.0; vec3 tk/.test(s.fragmentShader)) s.fragmentShader = s.fragmentShader.replace('float cov = uMelt * uPart;', 'cov *= uMelt * uPart;'); });
  // (the hole in the giver's skin: not one torn along its fibres but the outline of our window, cut clean)
  let uTear = null; root.traverse(m => { const s = m.material, was = 'tk = torn(tq, uPit, uTear.w, uMid.z, max(length(fw), 1e-5));'; if (!s || !s.fragmentShader || !s.fragmentShader.includes(was)) return; uTear = s.uniforms.uTear; s.fragmentShader = s.fragmentShader.replace(was, 'tk = flWindow(vR.xy * uTear.z, max(length(fw), 1e-5));').replace('void main()', pit.HOLE + 'void main()'); });
  const chest = HT.chest(set, L.g);     // (what lies round it in the chest)
  set.update = (S, t) => {
    if (!L.put(S)) return; const lw = L.lw, sm = FLESH.smooth, net = sm((-3.5 - lw) / .5); uPress.value.set(sm((-1.5 - lw) / .5), sm((-2.7 - lw) / .4), 3.4, 7); uRim.value.set(uPress.value.x, sm((-2.55 - lw) / .5), 3.6, 7.5); { const f = sm((-4.05 - lw) / .5); uClose.value = sm((-4.2 - lw) / .6); uPic.value = sm((lw + 3.62) / .34); uSheet.value.set(uPress.value.x, uPress.value.y, uPress.value.z * (1 - f) - 2 * f, uPress.value.w * (1 - f) - f); }
    const cl = clamp(Math.log(1e-3 / L.w / K0) / BIG, 0, 1); S0.heart_cells = inv(cl); H.curves(B, t, 62); was(S0, t); chest.put(lw, t); set.mood = FLESH.air(lw < -4.1 ? HT.cave : HT.mood); cells.geometry.setDrawRange(0, HT.net.within(9e6 * L.w)); if (hairs) hairs.visible = hairs.visible && lw > -4.05; if (sheet) sheet.visible = sheet.visible && lw > -4.55;     // (the hairs between the cells, and the wall behind them: gone into the dusk, close by)
    // while we are far off the wall goes with the beat; close to it we go with it (as the giver's own zoom does)
    const f = 1 - FLESH.smooth(cl / .5); go(w, FP, G.at); at.copy(w).sub(FP).multiplyScalar(f).applyQuaternion(qh); at.z -= PIT.deep; pit.put(lw, at, qh, uTear.value.z > 0 ? Math.max(.02, 1 / uTear.value.z) : .02);
    if (tis.visible) {   // (close by, every cell draws together about the place where the fall ends, as what lies within our own does: HT.beat)
      const g = FLESH.smooth((-3.4 - lw) / .4), b = HT.beat(t, lw), T = HT.fall; U.uE1.value.lerp(w.set(b[0], 0, 0), g); U.uE2.value.lerp(w.set(0, b[1], 0), g); U.uE3.value += (b[1] - U.uE3.value) * g; U.uWave.value.w *= 1 - g;
      w.set(HT.mline * (1 - b[0]), T[1] * (1 - b[1]), T[2] * (1 - b[1])).multiplyScalar(1e-3 * g).applyQuaternion(roll); at.add(w); want.compose(at, roll, one.setScalar(1e-3)); FLESH.fitTo(wrap, want, tis.matrix); }
    else { w.applyQuaternion(qh); at.sub(w); want.compose(at, qh, one.setScalar(1)); FLESH.fitTo(wrap, want, hrt.matrix); }
  };
  return set;
};
SETS.ht_wall.world = { unit: 1e-3, lw: [-1.02, -1.2, -5.9, -6.05] };
SETS.ht_wall.prep = ms => FLESH.file('ht_net').prep() && FLESH.file('ht_pit').prep() && SETS.heart.prep(ms) && HT.net(ms || 8) && !!HT.pit.shape(ms || 8) && !!FLESH.tile(ms || 8) && !!FLESH.fur(ms || 8);
SETS.ht_wall.heavy = true;
