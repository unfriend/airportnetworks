// The switch: a piece of the nerve cell's skin seen from inside (the inside is up), life-like in nanometres. p35 stands on it, moored by a tail of
// fat, and holds CDK5 (PDB 1UNL: CDK5 with p25, p35's working part; the loose stretch below it, p10, is drawn by hand). switch_dock: CDK5 comes
// and docks; switch_on: its light; switch_red: stuck; switch_gone: p35 cleared away; switch_ca: calcium comes through the NMDA receptor (7EU8);
// switch_cal: calpain (3BOW) arrives at the loose stretch; switch_cut: it is cut; switch_drift: the pair floats off; switch_pep: the twelve-link
// peptide (CDK5's own T loop) comes to the seam; switch_free: p25 lets go.
const SW_NM = 1 / 21;
SETS.switch = function (K) {
  const { clamp, lerp } = K, nm = SW_NM, set = K.newSet('switch'), H = LK.file('mols').info, r = K.rng(9); set.lens = .8; set.uTum = { value: .16 }; set.uHz = { value: new THREE.Vector4(3.6, .5, .85, 0) };
  const ez = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }, V = (a = 0, b = 0, c = 0) => new THREE.Vector3(a, b, c), QE = (a, b, c) => new THREE.Quaternion().setFromEuler(new THREE.Euler(a, b, c));
  // ---- the membrane: heads as balls, tails where the edge is cut
  const R = 27, stand = [[-11.5, -6, 6.4], [13, -9, 5.4], [-2, -16, 5.6], [15.5, 6, 5.0], [-18.5, 7, 4.4]], edge = a => R * (1 + .06 * Math.sin(a * 3 + 1) + .04 * Math.sin(a * 5 + 2)), B = [], C = [], L = [], T = [];
  const top = ['#e8a88a', '#eab894', '#dc9a90', '#efcda2'], low = ['#8fa2d8', '#9cb2e2', '#8a92cc', '#aebcea'], gold = '#f0dcae';
  for (const side of [1, -1]) for (let i = -40; i <= 40; i++) for (let j = -46; j <= 46; j++) {
    const x = (i + (j & 1) * .5) * .92 + (r() - .5) * .34, z = j * .80 + (r() - .5) * .34, a = Math.atan2(z, x), d = Math.hypot(x, z), e = edge(a); if (d > e) { continue; }
    let near = 9; for (const s of stand) near = Math.min(near, Math.hypot(x - s[0], z - s[1]) - s[2] * .72); if (near < 0) continue;
    const y = side * (2.05 + .16 * r()) + .5 * Math.sin(x * .17 + 1) * Math.sin(z * .15), out = d > e - 1.0, k = Math.floor(r() * 4); B.push(x * nm, y * nm, z * nm, .50 * nm); const c = LK.rgb(side > 0 ? top[k] : low[k]); C.push(...c.map(v => Math.min(255, Math.sqrt(v * (.86 + .28 * r())) * 255)), 0); const ao = side > 0 ? clamp(.35 + .65 * near / 2.2, .3, 1) : .55; L.push(ao * 235, side > 0 ? 255 * clamp(.5 + near / 4, .5, 1) : 40);
    if (out) for (const q of [-.2, .2]) T.push(x + q, y - .28 * side, z, r(), x + q * 1.7 + (r() - .5) * .4, y - 1.9 * side, z + (r() - .5) * .4, .12, ...LK.rgb(gold));
  }
  const heads = LK.balls(set, { ball: new Float32Array(B), tint: new Uint8Array(C), light: new Uint8Array(L) }); heads.name = 'heads'; LK.threads(set, new Float32Array(T), { nm, seg: 5, wag: .7, name: 'tails' });
  // ---- what stands in it, and the crowd above
  const rows = (k, a, o = {}) => LK.mols(set, 'mols', k, new Float32Array(a.flat()), Object.assign({ nm }, o));
  const nmda = rows('nmda', [LK.row([stand[0][0], 0, stand[0][1]], QE(0, .4, 0), 0, .7)], { tum: 0 }); rows('pump', [LK.row([stand[1][0], 0, stand[1][1]], QE(0, 2.2, 0), 0, 0)], { tum: 0 }); rows('ampa', [LK.row([stand[2][0], 0, stand[2][1]], QE(0, .9, 0), 0, 0)], { tum: 0 }); rows('kv', [LK.row([stand[3][0], 0, stand[3][1]], QE(0, .2, 0), 0, 0), LK.row([stand[4][0], 0, stand[4][1]], QE(0, 1.1, 0), 0, 0)], { tum: 0 });
  const free = (n, seed, y0, y1) => { const q = K.rng(seed), o = []; let g = 0; while (o.length < n && g++ < 900) { const a = q() * 6.283, d = 9 + 19 * Math.sqrt(q()), x = Math.cos(a) * d, z = Math.sin(a) * d - 5, y = y0 + (y1 - y0) * q(); if (z > 2 && Math.abs(x) < 15) continue; if (Math.hypot(x - 1, (y - 9) * 1.1, z - 2) < 11 || o.some(b => Math.hypot(b[0] - x, b[1] - y, b[2] - z) < 6.5)) continue; o.push(LK.row([x, y, z], new THREE.Quaternion(q() - .5, q() - .5, q() - .5, q() - .5).normalize(), 1, 0, q())); } return o; };
  rows('p1433', free(9, 3, 6, 24)); rows('hsp90', free(5, 8, 9, 26)); rows('pkm', free(7, 21, 6, 25)); rows('ubiquitin', free(12, 33, 5, 22));
  // ---- the switch itself: moved by hand each frame
  const tint = { value: new THREE.Vector4(0, 0, 0, 0) }, glow = { value: 0 }, one = (k, o) => rows(k, [LK.row([0, 0, 0], QE(0, 0, 0), 1, .7, .4)], Object.assign({ live: true, tum: 0 }, o)), cdk = one('cdk5', { tint, glow, fine: 2.6 }), p25 = one('p25', { fine: 2.6 }), cal = one('calpain', {});
  const put = (m, p, q, on = true) => { const b = m.userData.ib, a = b.array; a[0] = p.x; a[1] = p.y; a[2] = p.z; a[4] = q.x; a[5] = q.y; a[6] = q.z; a[7] = q.w; b.needsUpdate = true; m.visible = on; };
  const cord = (c, w, seg = 26) => { const m = LK.threads(set, new Float32Array([0, 0, 0, .37, 0, 1, 0, w, ...LK.rgb(c)]), { nm, seg, wag: .62, pin: 1, name: 'cord' }); return m; }, tie = (m, a, b, on = true) => { const q = m.userData.ib.array; q[0] = a.x; q[1] = a.y; q[2] = a.z; q[4] = b.x; q[5] = b.y; q[6] = b.z; m.userData.ib.needsUpdate = true; m.visible = on; };
  const lowC = cord('#e6dcc2', .34), upC = cord('#e6dcc2', .34), fat = cord('#ffe2a0', .24, 10), pep = LK.threads(set, new Float32Array([0, 0, 0, .8, 0, 1, 0, .36, ...LK.rgb('#ffffff')]), { nm, seg: 18, wag: .7, pin: 1, name: 'peptide' });
  // calcium: ions that come up through the channel and spread; each a point with its own way, a loop of time
  const NI = 260, ip = new Float32Array(3 * NI), iw = new Float32Array(4 * NI); for (let i = 0; i < NI; i++) iw.set([r(), r(), r(), r()], 4 * i); const ig = new THREE.BufferGeometry(); ig.setAttribute('position', new THREE.BufferAttribute(ip, 3)); ig.setAttribute('aW', new THREE.BufferAttribute(iw, 4));
  const CH = [stand[0][0], stand[0][1]], iu = { uCa: { value: 0 }, uCh: { value: V(CH[0], 0, CH[1]) }, uNm: { value: nm } }, ions = new THREE.Points(ig, new THREE.ShaderMaterial({ uniforms: LK.uni(set, iu), transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendEquation: THREE.AddEquation,
    vertexShader: `attribute vec4 aW; uniform float uT, uHalf, uCa, uNm; uniform vec3 uCh; varying float vB; void main() { float k = fract(uT * (.10 + .06 * aW.x) + aW.y * 7.), up = smoothstep(0., .35, k), sp = smoothstep(.22, 1., k), a = aW.z * 6.2832 + sp * 1.5, d = sp * (6. + 22. * aW.w); vec3 p = uCh + vec3(cos(a) * d + .5 * (1. - sp) * sin(uT * 3. + aW.x * 20.), mix(-19., 5., up) + sp * (3. + 15. * aW.x) * .8 + sin(uT * 1.7 + aW.y * 30.) * .6, sin(a) * d + .5 * (1. - sp) * cos(uT * 3.3 + aW.x * 20.));
      vB = smoothstep(0., .06, k) * (1. - smoothstep(.75, 1., k)) * step(aW.y * .999, uCa) ; vec4 mv = modelViewMatrix * vec4(p * uNm, 1.); gl_Position = vB < .004 ? vec4(2., 2., 2., 1.) : projectionMatrix * mv; gl_PointSize = clamp(1.7 * uNm * length(modelViewMatrix[0].xyz) * projectionMatrix[1][1] * uHalf / max(-mv.z, 1e-3), 3., 200.); }`,
    fragmentShader: `uniform float uA; varying float vB; ${LK.GLSL.FIN} void main() { vec2 c = gl_PointCoord * 2. - 1.; float d = dot(c, c); if (d > 1.) discard; float k = 1. - d; vec3 q = (vec3(1., .80, .42) * (k * k * .25 + exp(-d * 22.) * 1.5) + vec3(exp(-d * 60.))) * vB * uA; gl_FragColor = vec4(q, 0.); }` })); ions.frustumCulled = false; ions.renderOrder = 5; ions.name = 'calcium'; set.group.add(ions);
  const halo = LK.lamps(set, { pos: new Float32Array(3), size: .62, beat: 0, even: 1, min: 6, gain: .55 }), hu = halo.userData.u, hp = halo.geometry.attributes.position;
  // ---- places (nm)
  const FOOT = V(1, 9.6, 5), MOOR = V(.4, 2.5, 4.2), I = QE(0, 0, 0), F5 = V(), F25 = V(), q5 = QE(0, 0, 0), q25 = QE(0, 0, 0), a = V(), b = V(), JAW = V(...H.calpain.jaw), SEAM = V(...H.p25.grip), q1 = QE(.25, -.5, .35), Q5 = QE(1.2, .8, -.6), QC = QE(0, .35, .12), qc = QE(0, 0, 0), QCF = QE(.8, -.9, .6), MID = V(...H.cdk5.mid), tmp = V(), GREEN = LK.rgb('#38ff4a'), RED = LK.rgb('#ff3a26'), OFF = LK.rgb('#8b9c8e');
  const live = v => () => [v.x * nm, v.y * nm, v.z * nm], mid5 = V(), midP = V(), pc = V();
  return Object.assign(set, {
    params: { switch_a: 0, switch_dock: 0, switch_on: 0, switch_red: 0, switch_gone: 0, switch_ca: 0, switch_cal: 0, switch_cut: 0, switch_drift: 0, switch_pep: 0, switch_free: 0, switch_zoom: 0 },
    update(S, t) {
      LK.zoom(set, S.switch_zoom, [FOOT.x * nm, FOOT.y * nm, FOOT.z * nm]); const dk = ez(S.switch_dock), dr = ez(S.switch_drift), gone = ez(S.switch_gone), cut = clamp(S.switch_cut, 0, 1), fr = ez(S.switch_free), bob = .35 * Math.sin(t * .8), sw = .25 * Math.sin(t * .53 + 1);
      // p25 (p35's body) on its cord; the pair together drifts up and away once cut; p35 cleared away sinks back and out
      F25.set(FOOT.x + sw + dr * 1.5 - gone * 13 - fr * 6.5, FOOT.y + bob * .6 + dr * 6.5 + gone * 5 + ez(cut) * .9 - fr * 1.5, FOOT.z + dr * 2.5 - gone * 22 + fr * 2.0); q25.copy(I).slerp(q1, clamp(dr * .8 + gone + fr * .9, 0, 1));
      F5.set(FOOT.x + sw + dr * 1.5 + (1 - dk) * 13 + fr * 2.6, FOOT.y + bob * .6 + dr * 6.5 + ez(cut) * .9 + (1 - dk) * 7.5 + fr * 1.2, FOOT.z + dr * 2.5 - (1 - dk) * 2.5); q5.copy(q25).slerp(Q5, 1 - dk); if (gone > 0) q5.copy(I); if (fr > 0) q5.copy(I).slerp(q1, clamp(dr * .8 - fr * .3, 0, 1));
      put(cdk, F5, q5); put(p25, F25, q25, gone < .995);
      const c = ez(S.switch_cal); a.copy(MOOR).lerp(FOOT, .52); qc.copy(QCF).slerp(QC, c); b.copy(JAW).applyQuaternion(qc); pc.set(a.x + .3 - b.x + (1 - c) * 24, a.y - b.y + (1 - c) * 9 + bob * .3, a.z - b.z - (1 - c) * 4); const back = ez(S.switch_drift * 1.3); pc.x += back * 9; pc.y += back * 2; pc.z -= back * 5; put(cal, pc, qc, c > .003);
      // the loose stretch: one thread moored in the fat, then two
      const m = tmp.copy(MOOR); m.x -= gone * 13; m.z -= gone * 20; tie(fat, a.set(m.x, m.y - .3, m.z), b.set(m.x + .4, m.y - 2.6, m.z + .2), gone < .995); const mid = a.copy(m).lerp(F25, .52); if (cut <= 0) { tie(lowC, m, mid, gone < .995); tie(upC, mid, F25, gone < .995); } else { b.copy(m); b.y += lerp((F25.y - m.y) * .52, 2.6, ez(cut)); b.x -= ez(cut) * 1.6; tie(lowC, m, b); b.copy(F25); b.y -= lerp((F25.y - m.y) * .48, 3.0, ez(cut)); b.x += ez(cut) * 1.2; tie(upC, b, F25); }
      // the light
      const on = clamp(S.switch_on, 0, 1), red = clamp(S.switch_red, 0, 1), fl = 1 + .05 * Math.sin(t * 5.1) * Math.sin(t * 3.3), w = tint.value; w.set(lerp(OFF[0], lerp(GREEN[0], RED[0], red), on), lerp(OFF[1], lerp(GREEN[1], RED[1], red), on), lerp(OFF[2], lerp(GREEN[2], RED[2], red), on), .55 + .4 * on); glow.value = on * 1.05 * fl;
      mid5.copy(MID).applyQuaternion(q5).add(F5); midP.set(F25.x, F25.y + 1.4, F25.z); hu.uOn.value = on; hu.uRed.value = red; hp.setXYZ(0, mid5.x * nm, mid5.y * nm, mid5.z * nm); hp.needsUpdate = true; set.uLamp.value.set(mid5.x * nm, mid5.y * nm, mid5.z * nm, 17 * nm); set.uLampC.value.set(lerp(.10, 1.5, red), lerp(1.15, .13, red), lerp(.18, .09, red)).multiplyScalar(on * fl);
      iu.uCa.value = clamp(S.switch_ca, 0, 1); ions.visible = S.switch_ca > .003;
      const pe = ez(S.switch_pep); b.copy(SEAM).applyQuaternion(q25).add(F25).lerp(mid5, .35 + .3 * fr); a.set(b.x - (1 - pe) * 12 - .9, b.y + (1 - pe) * 6 + 1.6, b.z + (1 - pe) * 7 + 1.4); tie(pep, a, tmp.set(a.x + 1.9, a.y - 3.0, a.z - .3), pe > .003);
    },
    anchors: { cdk5: live(mid5), p35: live(midP), calpain: live(pc), channel: [CH[0] * nm, 5 * nm, CH[1] * nm], skin: [7 * nm, 2.4 * nm, 15 * nm], cord: [MOOR.x * nm, 6 * nm, MOOR.z * nm] },
    cam: { default: [10, 13, 2.7, 0, .30, 0], wide: [-16, 15, 3.6, 0, .25, 0], pair: [14, 8, 1.45, .06, .60, .2], cord: [4, 4, 1.35, .10, .34, .2], channel: [-20, 14, 2.4, -.15, .30, 0], drift: [8, 6, 2.0, .08, .78, .25], seam: [22, 6, 1.15, .06, .85, .3], low: [18, -2, 1.9, 0, .30, .1] },
    controls: [{ key: 'state', label: 'The switch', options: [['off', 'Off'], ['on', 'On'], ['cut', 'Cut'], ['stuck', 'Stuck on'], ['free', 'Unstuck']] }, { key: 'view', label: 'View', options: [['default', 'Whole'], ['pair', 'The pair'], ['wide', 'Further back']] }],
    explore(c) { const s = c.state, o = { switch_dock: s === 'off' ? 0 : 1, switch_on: s === 'off' || s === 'free' ? 0 : 1, switch_red: s === 'stuck' || s === 'free' ? 1 : 0, switch_ca: s === 'cut' || s === 'stuck' ? 1 : 0, switch_cal: s === 'cut' || s === 'stuck' ? 1 : 0, switch_cut: s === 'on' || s === 'off' ? 0 : 1, switch_drift: s === 'stuck' || s === 'free' ? 1 : 0, switch_pep: s === 'free' ? 1 : 0, switch_free: s === 'free' ? 1 : 0 }; return o; },
  });
};
SETS.switch.prep = () => LK.need('mols');
