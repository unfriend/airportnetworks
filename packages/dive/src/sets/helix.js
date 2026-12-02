// The double helix (WP7; src/SPEC.md sections 2 to 5, band 12 "The double helix"; band 11 sees it as the chromatin's
// thread). The start of the albumin gene (ALB_EXONS, the reference genome: no variant or patient sequence): the bare
// promoter through the focus (the base pair at ALB_EXONS.seq.focus, the transcription start), the -1 and +1 nucleosomes
// (dnucPath: FACTS nuc_bp letters in nuc_turns left-handed turns about a protein core), and a stub of linker past each.
//   Tiers by screen size: the speck; then the DNA as one tube FACTS size_helix across with its double helix painted on
// (FACTS dna_bp_turn letters a turn, the two backbones, the major and minor grooves in the ratio of groove_major to
// groove_minor, each base pair's two halves coloured by its letters where ALB_EXONS.seq has them, grey beyond) and the
// two nucleosomes' cores; from f = 10^-0.2 (band 12) the double helix in 3D within DNUC.detail letters of the focus (two
// backbones, rungs in two halves coloured by their letters), the painted tube there fading as it comes. Both take their
// turn from the same parallel-transported frames (dnucPath().FR), so the paint and the 3D agree.
//   Frame: one unit is size_helix_view / 2 (about 6.3 nm), axes the content's (the helix axis horizontal at the focus,
// along +x), the origin DNUC.fy units under the focus. child.at: the focus itself.
// Illustrative: the colours (below the limit of light nothing has colour), the nucleosomes' places, the path's bend.

SETS.helix = function (K) {
  const { THREE } = K, set = K.newSet('helix'), Lkey = DIVE_LKEY.helix, L = ZL(Lkey), U = dnucU('helix'), fy = DNUC.fy;
  const child = { at: [0, fy, 0], q: [0, 0, 0, 1] };
  const DET = 60, mk = {};
  const st = Z => {
    const f = Math.pow(10, L - Z), lf = L - Z;
    return { f, lf, wS: diveTier(f, DIVE_TIER.speck[0], DIVE_TIER.speck[1]), wB: diveTier(f, -2.0, null), wD: diveTier(f, -0.2, null) };
  };
  Object.assign(set, {
    L, Lkey, child, childKey: null, params: {}, labels: [], anchors: { focus: [0, 0, 0] }, atlas: [],
    tiers: { speck: DIVE_TIER.speck, shape: [-2.0, -0.2], detail: [-0.2, 2.5], context: [2.5, 2.5] }, prime: [],
    build(K2, F) {
      set.F = F;
      makeAll(F);
      return false;
    },
    update(P) {
      if (!mk.tube) return;
      const w = st(P.dz);
      mk.speck.obj.visible = w.wS > 0.003; mk.speck.mat.uniforms.uW.value = w.wS;
      mk.tube.visible = mk.cores.visible = w.wB > 0.003;
      const u = mk.tm.uniforms; u.uW.value = w.wB; u.uHide.value = w.wD;
      mk.tm.transparent = w.wB < 0.999 || (w.wD > 0.003 && w.wD < 0.999); mk.tm.depthWrite = !mk.tm.transparent;
      dnucFade(mk.cm, w.wB);
      mk.det.visible = w.wD > 0.003; dnucFade(mk.dm, w.wD);
      mk.dm.depthWrite = true;   // (the 3D helix hides its own far side while it fades in too: no change of look when it turns opaque, WP9)
    },
    // the fraction of the view the DNA covers: about its width over the view's along two view units of it, at most 0.6
    cover(Z, view = 1) {
      const w = st(Z);
      if (w.wB <= 0.003) return 0;
      const wv = ZF('size_helix') / U * w.f;
      return w.wB * Math.min(0.6, 1.3 * wv / view);
    },
    sdf: p => Math.hypot(p[0], p[1], p[2]) - 1,
    contains(p, r = 0) { return set.sdf(p) + r <= 1e-12; },
    counts(Z) {
      const w = st(Z), lf = L - Z;
      if (lf < DIVE_TIER.min || lf > diveTMax(DIVE_CHAIN.indexOf('helix')) || !mk.tube) return { draws: 0, tris: 0, points: 0, segs: 0 };
      let draws = 0, tris = 0, points = 0;
      if (w.wS > 0.003) { draws++; points++; }
      if (w.wB > 0.003) { draws += 2; tris += mk.tg.index.count / 3 + 2 * mk.cg.index.count / 3; }
      if (w.wD > 0.003) { draws++; tris += mk.dg.attributes.position.count / 3; }
      return { draws, tris, points, segs: 0 };
    },
  });

  function makeAll(F) {
    const Pth = dnucPath(), FR = Pth.FR, i11 = DIVE_CHAIN.indexOf('helix'), sq = ALB_EXONS.seq, s0 = sq.focus;
    const turn = ZF('dna_bp_turn'), del = 2 * Math.PI * ZF('groove_minor') / (ZF('groove_major') + ZF('groove_minor')), hr = Pth.hr;
    const letter = s => { const i = Math.round(s) + s0; return i >= 0 && i < sq.s.length ? sq.s[i] : 'N'; };
    const bbCol = K.rgb('#f2dca8');
    // ------------------------------------------------------------------------- the letters, as a texture --
    const LT = new Uint8Array(256 * 2 * 4);
    for (let i = 0; i < 256; i++) {
      const a = i < sq.s.length ? sq.s[i] : 'N', b = DNUC.COMP[a] || 'N';
      [DNUC.LET[a] || DNUC.LET.N, DNUC.LET[b] || DNUC.LET.N].forEach((c, row) => { for (let k = 0; k < 3; k++) LT[(row * 256 + i) * 4 + k] = Math.round(c[k] * 255); LT[(row * 256 + i) * 4 + 3] = 255; });
    }
    mk.lt = new THREE.DataTexture(LT, 256, 2, THREE.RGBAFormat);
    mk.lt.magFilter = mk.lt.minFilter = THREE.NearestFilter; mk.lt.needsUpdate = true;
    // ------------------------------------------------------------------------- the painted tube, every 2 letters --
    const RAD = 8, rings = FR.filter((_, i) => i % 6 === 0), nr = rings.length, nv = nr * (RAD + 1);
    const pos = new Float32Array(nv * 3), nrm = new Float32Array(nv * 3), bp = new Float32Array(nv), ang = new Float32Array(nv), idx = [];
    const rt = hr * 0.97;
    rings.forEach((fr, i) => {
      for (let j = 0; j <= RAD; j++) {
        const a = j / RAD * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), v = i * (RAD + 1) + j;
        for (let k = 0; k < 3; k++) { const n = fr.n[k] * c + fr.b[k] * s; nrm[3 * v + k] = n; pos[3 * v + k] = (fr.p[k] + rt * n) / U; }
        bp[v] = fr.s; ang[v] = a;
      }
    });
    for (let i = 0; i + 1 < nr; i++) for (let j = 0; j < RAD; j++) {
      const a = i * (RAD + 1) + j, b = a + 1, c = a + RAD + 1, d = c + 1;
      idx.push(a, c, b, b, c, d);
    }
    mk.tg = new THREE.BufferGeometry();
    mk.tg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); mk.tg.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
    mk.tg.setAttribute('aBp', new THREE.BufferAttribute(bp, 1)); mk.tg.setAttribute('aAng', new THREE.BufferAttribute(ang, 1));
    mk.tg.setIndex(new THREE.Uint16BufferAttribute(idx, 1)); mk.tg.computeBoundingSphere();
    mk.tm = new THREE.ShaderMaterial({
      uniforms: { uW: { value: 1 }, uHide: { value: 0 }, uHideS: { value: DET }, uLet: { value: mk.lt }, uTurn: { value: turn }, uDel: { value: del },
        uS0: { value: s0 }, uN: { value: sq.s.length }, uBB: { value: new THREE.Color(...bbCol) } },
      vertexShader: `attribute float aBp, aAng; varying float vBp, vAng; varying vec3 vN, vV;
void main() { vBp = aBp; vAng = aAng; vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = -mv.xyz; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform sampler2D uLet; uniform float uW, uHide, uHideS, uTurn, uDel, uS0, uN; uniform vec3 uBB; varying float vBp, vAng; varying vec3 vN, vV;
float ad(float a, float b) { return abs(mod(a - b + 3.14159265, 6.2831853) - 3.14159265); }
void main() {
  float a = uW * (abs(vBp) < uHideS ? 1.0 - uHide : 1.0);
  if (a < 0.004) discard;
  float ph = 6.2831853 * vBp / uTurn, dA = ad(vAng, ph), dB = ad(vAng, ph + uDel), rel = mod(vAng - ph, 6.2831853);
  float bb = 1.0 - smoothstep(0.36, 0.52, min(dA, dB));
  float i = floor(vBp + uS0 + 0.5), u = (i + 0.5) / 256.0;
  bool known = i >= 0.0 && i < uN;
  vec3 la = known ? texture2D(uLet, vec2(u, 0.25)).rgb : vec3(0.55, 0.55, 0.62), lb = known ? texture2D(uLet, vec2(u, 0.75)).rgb : vec3(0.55, 0.55, 0.62);
  vec3 base = (dA < dB ? la : lb) * (rel < uDel ? 0.55 : 0.78);
  base = mix(base, uBB, bb);
  vec3 n = normalize(vN), v = normalize(vV), l = normalize(vec3(-0.45, 0.6, 0.65));
  if (dot(n, v) < 0.0) n = -n;
  float df = max(dot(n, l), 0.0), fr = pow(1.0 - max(dot(n, v), 0.0), 2.2);
  gl_FragColor = vec4(base * (0.36 + 0.7 * df) + base * fr * 0.25, a);
}`,
    });
    diveClip(mk.tm);
    mk.tube = new THREE.Mesh(mk.tg, mk.tm);
    // ----------------------------------------------------------------------------- the two nucleosomes' cores --
    const cr = Pth.Rs - hr * 0.75, ch = ZF('nuc_h') * 0.82;
    mk.cg = new THREE.CylinderGeometry(cr / U, cr / U, ch / U, 16, 1);
    mk.cm = dnucNucMat(K, set, cr / U, ch / U, false);
    mk.cores = new THREE.InstancedMesh(mk.cg, mk.cm, 2);
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), One = new THREE.Vector3(1, 1, 1);
    [Pth.N0, Pth.N1].forEach((N, i) => {
      Q.setFromUnitVectors(Y, new THREE.Vector3(...N.A));
      M.compose(new THREE.Vector3(N.C[0] / U, N.C[1] / U, N.C[2] / U), Q, One);
      mk.cores.setMatrixAt(i, M);
    });
    mk.cores.instanceMatrix.needsUpdate = true;
    // --------------------------------------------------------------------- the double helix in 3D near the focus --
    const P = [], NN = [], C = [];
    const tri = (a, b, c, n, col) => { P.push(...a, ...b, ...c); for (let k = 0; k < 3; k++) { NN.push(...n); C.push(...col); } };
    const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], addv = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
    const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], nz = a => { const l = Math.hypot(...a) || 1; return a.map(x => x / l); };
    const rtb = 0.28 * hr, rb = hr - rtb;
    const strand = (fr, off) => { const a = 2 * Math.PI * fr.s / turn + off, c = Math.cos(a), s = Math.sin(a); return [0, 1, 2].map(k => fr.p[k] + rb * (fr.n[k] * c + fr.b[k] * s)); };
    const fr0 = FR.filter(fr => Math.abs(fr.s) <= DET + 1e-9);
    for (const off of [0, del]) {
      const Q3 = fr0.map(fr => strand(fr, off)), RS = 6, ringsB = [];
      Q3.forEach((q, i) => {
        const tq = nz(sub(Q3[Math.min(i + 1, Q3.length - 1)], Q3[Math.max(i - 1, 0)])), e1 = nz(cross(tq, fr0[i].t)), e2 = cross(tq, e1);
        ringsB.push(Array.from({ length: RS }, (_, j) => { const a = j / RS * Math.PI * 2, n = addv(e1.map(x => x * Math.cos(a)), e2, Math.sin(a)); return { p: addv(q, n, rtb), n }; }));
      });
      for (let i = 0; i + 1 < ringsB.length; i++) for (let j = 0; j < RS; j++) {
        const a = ringsB[i][j], b = ringsB[i][(j + 1) % RS], c = ringsB[i + 1][j], d = ringsB[i + 1][(j + 1) % RS];
        P.push(...a.p, ...c.p, ...b.p, ...b.p, ...c.p, ...d.p); NN.push(...a.n, ...c.n, ...b.n, ...b.n, ...c.n, ...d.n);
        for (let k = 0; k < 6; k++) C.push(...bbCol);
      }
    }
    // the rungs: each letter's half from its backbone to the middle, a flat bar (0.55 nm wide, a third of the rise thick)
    for (let s = -DET; s <= DET; s++) {
      const fr = Pth.frame(s), qa = strand(fr, 0), qb = strand(fr, del), m = [0, 1, 2].map(k => (qa[k] + qb[k]) / 2), A = letter(s);
      [[qa, DNUC.LET[A] || DNUC.LET.N], [qb, DNUC.LET[DNUC.COMP[A] || 'N'] || DNUC.LET.N]].forEach(([q, col]) => {
        const d = nz(sub(m, q)), q0 = addv(q, d, rtb * 0.6), ew = nz(cross(d, fr.t)), et = cross(ew, d), hw = 0.275e-9, ht = ZF('dna_rise') * 0.33;
        const cn = (u, v, e) => addv(addv(e, ew, u * hw), et, v * ht), V = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
        for (let k = 0; k < 4; k++) {
          const [u0, v0] = V[k], [u1, v1] = V[(k + 1) % 4], n = nz(addv(ew.map(x => x * (u0 + u1)), et, v0 + v1));
          const a = cn(u0, v0, q0), b = cn(u1, v1, q0), c = cn(u1, v1, m), dd = cn(u0, v0, m);
          tri(a, b, c, n, col); tri(a, c, dd, n, col);
        }
      });
    }
    mk.dg = new THREE.BufferGeometry();
    mk.dg.setAttribute('position', new THREE.BufferAttribute(Float32Array.from(P, x => x / U), 3));
    mk.dg.setAttribute('normal', new THREE.BufferAttribute(Float32Array.from(NN), 3));
    mk.dg.setAttribute('color', new THREE.BufferAttribute(Float32Array.from(C), 3));
    mk.dg.computeBoundingSphere();
    mk.dm = dnucLit(K, set, { vcol: true, shell: true, side: THREE.DoubleSide });
    mk.det = new THREE.Mesh(mk.dg, mk.dm);
    mk.speck = dnucSpeck(K, set, 'helix', [0, 0, 0], 2);
    set.mats.push(mk.tm);
    mk.tube.renderOrder = mk.cores.renderOrder = mk.det.renderOrder = 10 + 3 * i11; mk.speck.obj.renderOrder = 12 + 3 * i11;
    for (const ob of [mk.tube, mk.cores, mk.det]) { ob.frustumCulled = false; ob.visible = false; }
    set.group.add(mk.tube, mk.cores, mk.det, mk.speck.obj);
    set.prime = [mk.speck.geo, mk.lt, mk.tg, mk.cg, mk.dg];
  }
  return set;
};
