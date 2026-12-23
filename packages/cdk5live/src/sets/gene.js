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
  const rna = LK.threads(set, new Float32Array([0, 0, 0, .2, 0, 1, 0, .34, ...LK.rgb('#7fe0c8')]), { nm, seg: 60, wag: 1.05, pin: 0, name: 'rna' }), halo = LK.lamps(set, { pos: new Float32Array(3), size: .5, beat: 0, even: 1, min: 6, gain: .5 }), hp = halo.geometry.attributes.position, hu = halo.userData.u;
  const p = V(), q = QE(0, 0, 0), q0 = QE(.5, 1.1, -.4), q1 = QE(0, Math.PI, 0), pc = V(), qc = QE(.2, 2.2, .4), mid = V(...I.cdk5.mid), c = V(), pp = V(), qp = QE(0, .3, 0), at = v => () => [v.x * nm, v.y * nm, v.z * nm], GREEN = LK.rgb('#2ea348'), OFF = LK.rgb('#6f8574'), lab = V();
  return Object.assign(set, {
    params: { gene_a: 0, gene_bind: 0, gene_read: 0, gene_on: 0 },
    update(S, t) {
      const b = ez(S.gene_bind), bob = .3 * Math.sin(t * .7) * (1 - b); p.set(lerp(9, -4, b), lerp(17, .2, b) + bob, lerp(9, .3, b)); q.copy(q0).slerp(q1, b); put(npas, p, q, S.gene_bind > .001); put(arnt, p, q, S.gene_bind > .001); lab.set(p.x - 1.5, p.y + 4.8, p.z + 2);
      const rd = clamp(S.gene_read, 0, 1); pp.set(lerp(5, 13.5, rd), .4 + (1 - ez(rd * 6)) * 9, -.2 - (1 - ez(rd * 6)) * 7); put(pol, pp, qp, rd > .001);
      const a = rna.userData.ib.array, g = clamp(rd * 1.4 - .25, 0, 1); a[0] = pp.x - 3; a[1] = pp.y + 7.5; a[2] = pp.z + 4.5; a[4] = a[0] - 2 - 9 * g; a[5] = a[1] + 1 + 9.5 * g; a[6] = a[2] + 1 + 5 * g; rna.userData.ib.needsUpdate = true; rna.visible = g > .01;
      const o = ez(S.gene_on), f = clamp(S.gene_on * 2 - 1, 0, 1); pc.set(lerp(-26, -9.2, o), lerp(16, 3.2, o) + .3 * Math.sin(t * .8), lerp(12, 4.5, o)); put(cdk, pc, qc, o > .001); put(p25, pc, qc, o > .001); c.copy(mid).applyQuaternion(qc).add(pc); hp.setXYZ(0, c.x * nm, c.y * nm, c.z * nm); hp.needsUpdate = true; hu.uOn.value = f;
      tint.value.set(lerp(OFF[0], GREEN[0], f), lerp(OFF[1], GREEN[1], f), lerp(OFF[2], GREEN[2], f), .55 + .4 * f); glow.value = f * 3.2; set.uLamp.value.set(c.x * nm, c.y * nm, c.z * nm, 16 * nm); set.uLampC.value.set(.10, 1.15, .18).multiplyScalar(f);
    },
    anchors: { npas4: at(lab), spool: [22 * nm, 8 * nm, 0], pol: at(pp), cdk5: at(c) },
    cam: { default: [10, 14, 2.7, 0, .12, 0], far: [-26, 18, 4.2, 0, .1, -.4], close: [14, 12, 1.5, -.05, .12, .05] },
    controls: [{ key: 'state', label: 'NPAS4', options: [['bound', 'On the DNA'], ['away', 'Away']] }, { key: 'view', label: 'View', options: [['default', 'Whole'], ['close', 'Close'], ['far', 'Further back']] }],
    explore(k) { const y = k.state === 'bound' ? 1 : 0; return { gene_bind: y, gene_read: y, gene_on: y }; },
  });
};
SETS.gene.prep = () => LK.need('gene', LK.mol);
