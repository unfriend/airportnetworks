// The beating heart from its whole front wall down to the net of its cells (lw -1.2 to -5.3): packages/muscle's heart as it is, one zoom of its own (heart_cells), hung in the heart branch's frame at its true
// size and place, however wide the view: the branch's width says how far its zoom has gone, and what is left of size, place and turn is taken up outside it (FLESH.fitTo).
// The branch's frame: the origin on the skin of the left ventricle's front wall (the giver's focus F), +z out of the wall, +y the person's up; metres. The wall's fibres run there 17.8 degrees up to the right.
// One thing is added: our own cell's skin stands open (sets/ht_cell.js: what lies within).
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
  // the opening in our own cell's skin (HT.open: middle, half axes, um): a torn window, its edge thick; ht_cell lies within
  let U = null;
  tis.traverse(m => { const s = m.material; if (!s || !s.vertexShader || !/attribute vec4 aNN, aS, aBk; uniform vec4 uC/.test(s.vertexShader)) return;
    U = s.uniforms; s.uniforms.uOpenK = { value: new THREE.Vector4(...HT.open) };
    s.vertexShader = s.vertexShader.replace('varying vec4 vG;', 'varying vec4 vG, vHero;').replace(/(p = position \* [\d.]+;)/, '$1 vHero = vec4(p, 1.0 - step(0.5, abs(aS.w - 66.0)));');
    s.fragmentShader = s.fragmentShader.replace('varying vec4 vG;', 'varying vec4 vG, vHero; uniform vec4 uOpenK;\n' + HT.TEAR).replace('vec3 V = normalize(vV), N = normalize(vN); vec4 k', 'float tear = vHero.w > 0.99 && vHero.z > 0.0 ? htTear(vHero.xy, uOpenK) : 9.0; if (tear < 0.0) discard;\n  vec3 V = normalize(vV), N = normalize(vN); vec4 k');
  });
  // a warm dusk behind it all in place of the giver's green one, in its cells' own haze too; and nothing near the face (FLESH.LOW)
  set.mood = HT.mood; const uPress = { value: new THREE.Vector4(0, 0, 1.8, 3) }; let hairs = null;
  set.group.traverse(m => { const s = m.material, end = 'gl_Position = on > 0.5 ? fxClip(vP)'; if (!s || !s.vertexShader) return; if (!s.vertexShader.includes(end)) { if (m.parent === tis) hairs = m; return; } if (s.uniforms.uPress) return;
    s.uniforms.uPress = uPress; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>').replace(/void main\(\) *\{/, FLESH.LOW + 'void main() {').replace(end, FLESH.LOWED + '\n' + end);
    s.fragmentShader = s.fragmentShader.replace('vec3(0.02, 0.12, 0.12)', 'vec3(0.10, 0.034, 0.020)').replace('vec3(0.005, 0.026, 0.029)', 'vec3(0.034, 0.011, 0.008)'); });
  // (the giver's skin with a hole counts its own share of a pixel, `cov`, before the melt's: the two are one number here)
  root.traverse(m => { const s = m.material; if (s && s.fragmentShader && /float cov = 1\.0; vec3 tk/.test(s.fragmentShader)) s.fragmentShader = s.fragmentShader.replace('float cov = uMelt * uPart;', 'cov *= uMelt * uPart;'); });
  set.update = (S, t) => {
    if (!L.put(S)) return; const lw = L.lw, sm = FLESH.smooth, net = sm((-3.5 - lw) / .5); uPress.value.set(sm((-1.5 - lw) / .5), sm((-2.7 - lw) / .4), 1.7 + .7 * net, 2.8 + 1.0 * net); if (hairs) hairs.visible = lw > -4.05;
    const cl = clamp(Math.log(1e-3 / L.w / K0) / BIG, 0, 1); S0.heart_cells = inv(cl); H.curves(B, t, 62); was(S0, t);
    // while we are far off the wall goes with the beat; close to it we go with it (as the giver's own zoom does)
    const f = 1 - FLESH.smooth(cl / .5); go(w, FP, G.at); at.copy(w).sub(FP).multiplyScalar(f).applyQuaternion(qh); at.z -= PIT.deep;
    if (tis.visible) {   // (close by, every cell draws together about the place where the fall ends, as what lies within our own does: HT.beat)
      const g = FLESH.smooth((-3.4 - lw) / .4), b = HT.beat(t, lw), T = HT.fall; U.uE1.value.lerp(w.set(b[0], 0, 0), g); U.uE2.value.lerp(w.set(0, b[1], 0), g); U.uE3.value += (b[1] - U.uE3.value) * g; U.uWave.value.w *= 1 - g;
      w.set(HT.mline * (1 - b[0]), T[1] * (1 - b[1]), T[2] * (1 - b[1])).multiplyScalar(1e-3 * g).applyQuaternion(roll); at.add(w); want.compose(at, roll, one.setScalar(1e-3)); FLESH.fitTo(wrap, want, tis.matrix); }
    else { w.applyQuaternion(qh); at.sub(w); want.compose(at, qh, one.setScalar(1)); FLESH.fitTo(wrap, want, hrt.matrix); }
  };
  return set;
};
SETS.ht_wall.world = { unit: 1e-3, lw: [-1.02, -1.2, -5.2, -5.35] };
SETS.ht_wall.prep = ms => SETS.heart.prep(ms);
SETS.ht_wall.heavy = true;
