// The nucleus: beads on a string (nucleosomes, PDB 1KX5; src/models/close.py, data/gene.bin) with a stretch of open DNA in front. gene_bind: NPAS4 with
// its partner ARNT (7XI4) comes and takes hold; gene_read: RNA polymerase II (5FLM) goes along the DNA and a copy of the gene, RNA, grows out
// of it; gene_on: CDK5 comes to NPAS4 and its light goes on.
const GN_NM = 1 / 30;
SETS.gene = function (K) {
  const { clamp, lerp } = K, nm = GN_NM, set = K.newSet('gene'), H = LK.file('gene'), I = LK.file(LK.mol).info, r = K.rng(5); set.lens = .8; set.uTum = { value: .1 }; set.uMood = { value: new THREE.Vector2(.95, .7) }; set.uHz = { value: new THREE.Vector4(3.2, .42, .85, 0) };
  const ez = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }, V = (a = 0, b = 0, c = 0) => new THREE.Vector3(a, b, c), QE = (a, b, c) => new THREE.Quaternion().setFromEuler(new THREE.Euler(a, b, c)), off = { value: V(0, 0, 0) };
  const m = LK.show(set, new THREE.Mesh(LK.geo('gene', 'chrom')), LK.solid(set, { s: H.frame * nm, df: 60, sway: 0, off })); m.name = 'chromatin';
  // the rest of the nucleus: the same string again behind it, turned and further off, in the haze (a computer four times, a headset once)
  for (const [p, a] of [[[.25, .95, -1.75], [.3, .5, .55]], [[-1.0, -.75, -1.9], [-.5, 2.4, -.3]], [[1.5, -.45, -2.3], [.9, 3.6, .8]], [[-.6, 1.35, -3.0], [1.9, 1.2, 0]]].slice(0, LK.hi() ? 4 : 1)) { const b = LK.show(set, new THREE.Mesh(LK.geo('gene', 'chrom')), LK.solid(set, { s: H.frame * nm, df: 60, sway: 0 })); b.position.set(...p); b.rotation.set(...a); b.name = 'more chromatin'; }
  const one = (k, o = {}) => LK.mols(set, LK.mol, k, new Float32Array(LK.row([0, 0, 0], QE(0, 0, 0), 1, .7, .4)), Object.assign({ nm, live: true, tum: 0 }, o)), tint = { value: new THREE.Vector4(0, 0, 0, 0) }, glow = { value: 0 }, npas = one('npas4'), arnt = one('arnt'), pol = one('pol'), cdk = one('cdk5', { tint, glow }), p25 = one('p25', { tint: { value: new THREE.Vector4(...LK.rgb('#b3a684'), .8) } });
  const put = (q, p, u, on = true) => { const b = q.userData.ib, a = b.array; a[0] = p.x; a[1] = p.y; a[2] = p.z; a[4] = u.x; a[5] = u.y; a[6] = u.z; a[7] = u.w; b.needsUpdate = true; q.visible = on; };
  // the RNA: one strand, its backbone in a loose turn (eleven links a turn, 0.48 nm each) with a base on every link; link 0 was made first, and all of
  // it moves along one path as the polymerase feeds it out: uGo (0 to 1). position.x: how far into the link, normal.x and the rest: the corner's place
  const NL = 64, ru = { uGo: { value: 0 }, uAt: { value: V() }, uNm: { value: nm } }, rg = new THREE.BufferGeometry(), rna = (() => {
    const RS = LK.hi() ? 9 : 6, CUT = LK.hi() ? 4 : 3, P = [], N = [], D = [], C = [], I = [], hue = ['#e0b95e', '#7d92dc', '#cf8a90', '#86c8ae'].map(LK.rgb), bb = LK.rgb('#5fcdb6');
    for (let i = 0; i <= NL * CUT; i++) for (let j = 0; j < RS; j++) { const f = j / RS * 6.2832; P.push(0, Math.cos(f), Math.sin(f)); N.push(0, Math.cos(f), Math.sin(f)); D.push(i / CUT, 0); C.push(...bb); if (i < NL * CUT) { const a = i * RS + j, b = i * RS + (j + 1) % RS; I.push(a, b, a + RS, b, b + RS, a + RS); } }
    for (let i = 0; i < NL; i++) { const h = hue[Math.floor(r() * 4)]; for (let ax = 0; ax < 3; ax++) for (const sg of [-1, 1]) { const o = P.length / 3; for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const q = [0, 0, 0], n = [0, 0, 0]; q[ax] = sg; q[(ax + 1) % 3] = u; q[(ax + 2) % 3] = v; n[ax] = sg; P.push(q[0] * .5 + .5, q[1], q[2]); N.push(...n); D.push(i + .5, 1); C.push(...h); } if (sg > 0) I.push(o, o + 1, o + 2, o, o + 2, o + 3); else I.push(o, o + 2, o + 1, o, o + 3, o + 2); } }
    rg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); rg.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(N), 3)); rg.setAttribute('aD', new THREE.BufferAttribute(new Float32Array(D), 2)); rg.setAttribute('aCol', new THREE.BufferAttribute(new Float32Array(C), 3)); rg.setIndex(I);
    return LK.show(set, new THREE.Mesh(rg), soft => LK.mat(set, `attribute vec2 aD; attribute vec3 aCol; uniform float uT, uGo, uNm; uniform vec3 uKey, uAt; varying vec3 vC, vN, vK, vY, vP; varying float vO1; ${LK.GLSL.HAZE}
vec3 way(float s) { float k = smoothstep(0., 7., s); return uAt + vec3(-.44, .235, .20) * s + k * vec3(1.7 * sin(s * .31 + uT * .23) + .5 * sin(s * .83 - uT * .31), 1.5 * sin(s * .37 + 1.7 - uT * .19) + .5 * sin(s * .71 + uT * .27), 1.6 * sin(s * .28 + 3.1 + uT * .21)); }
void turn(float i, out vec3 q, out vec3 er, out vec3 T) { float s = uGo * ${(NL * .48).toFixed(2)} - i * .48; vec3 c = way(s); T = normalize(way(s + .3) - way(s - .3)); vec3 n = normalize(cross(T, vec3(.3, .2, 1.))), b = cross(T, n); float h = i * .571 + .45 * sin(i * .9); er = cos(h) * n + sin(h) * b; q = c + er * .62; }
void main() { float i = aD.x, s = uGo * ${(NL * .48).toFixed(2)} - i * .48; vec3 q, er, T, q1, e1, t1, p, N; turn(i, q, er, T); turn(i + .12, q1, e1, t1);
  if (aD.y < .5) { vec3 tb = normalize(q1 - q), a = normalize(er - tb * dot(er, tb)), b = cross(tb, a); float f = fract(i) - .5, w = (.21 + .11 * exp(-f * f * 22.)) * smoothstep(-.2, .5, i); N = a * normal.y + b * normal.z; p = q + N * w; vO1 = .95 - .25 * step(.0, -normal.y) * -normal.y; }
  else { vec3 y = cross(T, er); vec3 z = normalize(T + .25 * er); p = q - er * position.x * 1.15 + y * position.y * .30 + z * position.z * .10; N = -er * normal.x + y * normal.y + z * normal.z; vO1 = .78; }
  vec4 mv = modelViewMatrix * vec4(p * uNm, 1.); gl_Position = s < -.2 ? vec4(2., 2., 2., 1.) : projectionMatrix * mv; vP = mv.xyz; haze(mv); vN = normalMatrix * N; vC = aCol; vK = normalize(normalMatrix * uKey); vY = normalize(normalMatrix * vec3(0., 1., 0.)); }`,
    `uniform float uA; varying vec3 vC, vN, vK, vY, vP; varying float vO1; ${LK.GLSL.FIN}${LK.GLSL.LIGHT}
void main() {
#ifdef DISSOLVE
  if (uAr > .5 && grid(gl_FragCoord.xy) >= uA * 1.05) discard;
#endif
  vec3 V = normalize(-vP), N = normalize(vN); if (dot(N, V) < 0.) N = -N; gl_FragColor = fin(dusk(veil(lit(vC, N, V, vK, vY, vO1, .85, .9, .45, .4)), uA), 1.); }`, ru, { side: THREE.DoubleSide, defines: soft ? { DISSOLVE: 1 } : {} }));
  })(); rna.name = 'rna'; rna.frustumCulled = false;
  const halo = LK.lamps(set, { pos: new Float32Array(3), size: .5, beat: 0, even: 1, min: 6, gain: .5 }), hp = halo.geometry.attributes.position, hu = halo.userData.u;
  const p = V(), q = QE(0, 0, 0), q0 = QE(.5, 1.1, -.4), q1 = QE(0, Math.PI, 0), pc = V(), qc = QE(.2, 2.2, .4), mid = V(...I.cdk5.mid), c = V(), pp = V(), qp = QE(0, .3, 0), at = (v, x = 0, y = 0) => () => [(v.x + x) * nm, (v.y + y) * nm, v.z * nm], GREEN = LK.rgb('#2ea348'), OFF = LK.rgb('#6f8574'), lab = V();
  return Object.assign(set, {
    params: { gene_a: 0, gene_bind: 0, gene_read: 0, gene_on: 0 },
    update(S, t) {
      const b = ez(S.gene_bind), bob = .3 * Math.sin(t * .7) * (1 - b); p.set(lerp(9, -4, b), lerp(17, .2, b) + bob, lerp(9, .3, b)); q.copy(q0).slerp(q1, b); put(npas, p, q, S.gene_bind > .001); put(arnt, p, q, S.gene_bind > .001); lab.set(p.x - 1.5, p.y + 4.8, p.z + 2);
      const rd = clamp(S.gene_read, 0, 1); pp.set(lerp(5, 13.5, rd), .4 + (1 - ez(rd * 6)) * 9, -.2 - (1 - ez(rd * 6)) * 7); put(pol, pp, qp, rd > .001);
      const g = clamp(rd * 1.4 - .25, 0, 1); ru.uGo.value = g; ru.uAt.value.set(pp.x - 3, pp.y + 5.6, pp.z + 4.4); rna.visible = g > .01;
      const o = ez(S.gene_on), f = clamp(S.gene_on * 2 - 1, 0, 1); pc.set(lerp(-26, -9.2, o), lerp(16, 3.2, o) + .3 * Math.sin(t * .8), lerp(12, 4.5, o)); put(cdk, pc, qc, o > .001); put(p25, pc, qc, o > .001); c.copy(mid).applyQuaternion(qc).add(pc); hp.setXYZ(0, c.x * nm, c.y * nm, c.z * nm); hp.needsUpdate = true; hu.uOn.value = f;
      tint.value.set(lerp(OFF[0], GREEN[0], f), lerp(OFF[1], GREEN[1], f), lerp(OFF[2], GREEN[2], f), .55 + .4 * f); glow.value = f * 3.2; set.uLamp.value.set(c.x * nm, c.y * nm, c.z * nm, 16 * nm); set.uLampC.value.set(.10, 1.15, .18).multiplyScalar(f);
    },
    anchors: { npas4: at(lab, 3.6, 1.2), spool: [-15 * nm, 5 * nm, 2 * nm], pol: at(pp), cdk5: at(c) },
    cam: { default: [10, 14, 2.7, 0, .24, 0], far: [-26, 18, 4.2, 0, .1, -.4], close: [14, 12, 1.5, -.03, .21, .05] },
    controls: [{ key: 'state', label: 'NPAS4', options: [['bound', 'On the DNA'], ['away', 'Away']] }, { key: 'view', label: 'View', options: [['default', 'Whole'], ['close', 'Close'], ['far', 'Further back']] }],
    explore(k) { const y = k.state === 'bound' ? 1 : 0; return { gene_bind: y, gene_read: y, gene_on: y }; },
  });
};
SETS.gene.prep = () => LK.need('gene', LK.mol);
