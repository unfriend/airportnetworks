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

// The look's switches (one line each): DX_GROW the tube's hand-over to the 3D helix as a growth (the painted tube, opaque,
// sinks to 0.3 of its radius over DX_GROW_W decades and uncovers the 3D helix already in place; false: the old cross-fade
// of two see-through objects over DIVE_TIER.blend); DX_SHEATH a soft sheath of light round the helix (one more blended
// draw over part of the view: measure on the headset before turning it on); DX_HBOND the base pairs' hydrogen bonds as
// small bright dots between the two halves of each rung (two for A-T, three for G-C).
const DX_GROW = true, DX_GROW_W = 0.12, DX_SHEATH = false, DX_HBOND = true;

SETS.helix = function (K) {
  const { THREE } = K, set = K.newSet('helix'), Lkey = DIVE_LKEY.helix, L = ZL(Lkey), U = dnucU('helix'), fy = DNUC.fy;
  const child = { at: [0, fy, 0], q: [0, 0, 0, 1] };
  const DET = 60, mk = {};
  const st = Z => {
    const f = Math.pow(10, L - Z), lf = L - Z;
    // (the 3D helix's own short ramp, centred where the tier's blend was, -0.05)
    const wD = DX_GROW ? (x => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x)))((lf + 0.05 + DX_GROW_W / 2) / DX_GROW_W) : diveTier(f, -0.2, null);
    return { f, lf, wS: diveTier(f, DIVE_TIER.speck[0], DIVE_TIER.speck[1]), wB: diveTier(f, -2.0, null), wD };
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
      const u = mk.tm.uniforms; u.uW.value = w.wB; u.uPxBp.value = divePxu(w.f) * ZF('dna_rise') / U;
      dnucFade(mk.cm, w.wB);
      mk.det.visible = w.wD > 0.003;
      if (DX_GROW) {
        // (both opaque: the tube sinks round the 3D helix, which stands whole from its first frame)
        u.uHide.value = 0; u.uSink.value = w.wD;
        mk.tm.transparent = w.wB < 0.999; mk.tm.depthWrite = !mk.tm.transparent;
      } else {
        u.uHide.value = w.wD; u.uSink.value = 0;
        mk.tm.transparent = w.wB < 0.999 || (w.wD > 0.003 && w.wD < 0.999); mk.tm.depthWrite = !mk.tm.transparent;
        dnucFade(mk.dm, w.wD);
        mk.dm.depthWrite = true;   // (the 3D helix hides its own far side while it fades in too: no change of look when it turns opaque, WP9)
      }
      if (mk.sh) { const k = Math.max(w.wB * (1 - w.wD), w.wD); mk.sh.visible = mk.tube.visible && k > 0.003; mk.sm.uniforms.uW.value = k; }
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
      if (mk.sh && w.wB > 0.003) { draws++; tris += mk.tg.index.count / 3; }
      return { draws, tris, points, segs: 0 };
    },
  });

  function makeAll(F) {
    const Pth = dnucPath(), FR = Pth.FR, i11 = DIVE_CHAIN.indexOf('helix'), sq = ALB_EXONS.seq, s0 = sq.focus;
    const turn = ZF('dna_bp_turn'), del = 2 * Math.PI * ZF('groove_minor') / (ZF('groove_major') + ZF('groove_minor')), hr = Pth.hr;
    const letter = s => { const i = Math.round(s) + s0; return i >= 0 && i < sq.s.length ? sq.s[i] : 'N'; };
    const bbCol = dpalRGB(DPAL.dna), LET = DPAL.let;
    // ------------------------------------------------------------------------- the letters, as a texture --
    const LT = new Uint8Array(256 * 2 * 4);
    for (let i = 0; i < 256; i++) {
      const a = i < sq.s.length ? sq.s[i] : 'N', b = DNUC.COMP[a] || 'N';
      [LET[a] || LET.N, LET[b] || LET.N].forEach((c, row) => { for (let k = 0; k < 3; k++) LT[(row * 256 + i) * 4 + k] = Math.round(c[k] * 255); LT[(row * 256 + i) * 4 + 3] = 255; });
    }
    mk.lt = new THREE.DataTexture(LT, 256, 2, THREE.RGBAFormat);
    mk.lt.magFilter = mk.lt.minFilter = THREE.NearestFilter; mk.lt.needsUpdate = true;
    // ------------------------------------------------------------------------- the painted tube, every 2 letters --
    const RAD = 8, rings = FR.filter((_, i) => i % 6 === 0), nr = rings.length, nv = nr * (RAD + 1);
    const pos = new Float32Array(nv * 3), nrm = new Float32Array(nv * 3), tan = new Float32Array(nv * 3), bp = new Float32Array(nv), ang = new Float32Array(nv), idx = [];
    const rt = hr * 0.97;
    rings.forEach((fr, i) => {
      for (let j = 0; j <= RAD; j++) {
        const a = j / RAD * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), v = i * (RAD + 1) + j;
        for (let k = 0; k < 3; k++) { const n = fr.n[k] * c + fr.b[k] * s; nrm[3 * v + k] = n; pos[3 * v + k] = (fr.p[k] + rt * n) / U; tan[3 * v + k] = fr.t[k]; }
        bp[v] = fr.s; ang[v] = a;
      }
    });
    for (let i = 0; i + 1 < nr; i++) for (let j = 0; j < RAD; j++) {
      const a = i * (RAD + 1) + j, b = a + 1, c = a + RAD + 1, d = c + 1;
      idx.push(a, b, c, b, d, c);   // (wound outwards: the near wall faces you; it was the far wall's inside)
    }
    mk.tg = new THREE.BufferGeometry();
    mk.tg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); mk.tg.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
    mk.tg.setAttribute('aTan', new THREE.BufferAttribute(tan, 3));
    mk.tg.setAttribute('aBp', new THREE.BufferAttribute(bp, 1)); mk.tg.setAttribute('aAng', new THREE.BufferAttribute(ang, 1));
    mk.tg.setIndex(new THREE.Uint16BufferAttribute(idx, 1)); mk.tg.computeBoundingSphere();
    // the painted tube: the letters a little muted with a dark gap between base pairs (averaged out under 4 pixels a
    // letter), the grooves' floor shaded, the two backbones raised as cords (the normal bent across them), lit as the 3D
    // helix is (warm rim, a little self light), hazed with depth. With DX_GROW it sinks within DNUC.detail letters as the
    // 3D helix comes (uSink), and is gone there once it has.
    mk.tm = new THREE.ShaderMaterial({
      uniforms: { uW: { value: 1 }, uHide: { value: 0 }, uSink: { value: 0 }, uRt: { value: rt / U }, uHideS: { value: DET }, uLet: { value: mk.lt }, uTurn: { value: turn }, uDel: { value: del },
        uS0: { value: s0 }, uN: { value: sq.s.length }, uBB: { value: new THREE.Color(...bbCol) }, uPxBp: { value: 1 } },
      vertexShader: `uniform float uSink, uRt, uHideS; attribute vec3 aTan; attribute float aBp, aAng; varying float vBp, vAng; varying vec3 vN, vV, vT;
void main() {
  vBp = aBp; vAng = aAng;
  vec3 dxP = position - normal * (uRt * 0.7 * uSink * (1.0 - smoothstep(uHideS - 6.0, uHideS, abs(aBp))));
  vec4 mv = modelViewMatrix * vec4(dxP, 1.0); vN = normalize(normalMatrix * normal); vT = normalize(normalMatrix * cross(aTan, normal)); vV = -mv.xyz; gl_Position = projectionMatrix * mv;
}`,
      fragmentShader: `uniform sampler2D uLet; uniform float uW, uHide, uSink, uHideS, uTurn, uDel, uS0, uN, uPxBp; uniform vec3 uBB; varying float vBp, vAng; varying vec3 vN, vV, vT;
${DIVE_LIT}
${DIVE_HAZE}
float sd(float a, float b) { return mod(a - b + 3.14159265, 6.2831853) - 3.14159265; }
void main() {
  float a = uW * (abs(vBp) < uHideS ? 1.0 - uHide : 1.0);
  if (a < 0.004 || (uSink > 0.999 && abs(vBp) < uHideS - 6.0)) discard;
  float ph = 6.2831853 * vBp / uTurn, oA = sd(vAng, ph), oB = sd(vAng, ph + uDel), dA = abs(oA), dB = abs(oB), rel = mod(vAng - ph, 6.2831853);
  float dm = min(dA, dB), o = dA < dB ? oA : oB;
  float bb = 1.0 - smoothstep(0.36, 0.52, dm);
  float i = floor(vBp + uS0 + 0.5), u = (i + 0.5) / 256.0;
  bool known = i >= 0.0 && i < uN;
  vec3 la = known ? texture2D(uLet, vec2(u, 0.25)).rgb : vec3(0.55, 0.55, 0.62), lb = known ? texture2D(uLet, vec2(u, 0.75)).rgb : vec3(0.55, 0.55, 0.62);
  vec3 base = (dA < dB ? la : lb) * (rel < uDel ? 0.58 : 0.74);
  float rung = 1.0 - smoothstep(0.30, 0.42, abs(fract(vBp + 0.5) - 0.5));
  base *= mix(0.74, mix(0.45, 1.0, rung), smoothstep(1.5, 4.0, uPxBp));   // (the gaps between rungs dim, not black: no zebra)
  base *= 1.0 - 0.28 * smoothstep(0.52, 1.2, dm);
  base = mix(base, uBB, bb);
  vec3 n = normalize(vN), v = normalize(vV), t = normalize(vT);
  if (dot(n, v) < 0.0) { n = -n; t = -t; }
  n = normalize(n + t * (clamp(o / 0.52, -1.0, 1.0) * 0.9 * bb));
  vec3 c = diveLit(base, n, v, vec3(1.0, 0.86, 0.62), 0.32, 0.14);
  gl_FragColor = vec4(mix(c, uDMed, 0.45 * diveHaze(vDiveP)), a);
}`,
    });
    diveClip(mk.tm, { pos: 'dxP', plane: false });
    mk.tube = new THREE.Mesh(mk.tg, mk.tm);
    // ----------------------------------------------------------------------------- the two nucleosomes' cores --
    const cr = Pth.Rs - hr * 0.75, ch = ZF('nuc_h') * 0.82;
    mk.cg = new THREE.CylinderGeometry(cr / U, cr / U, ch / U, 16, 1);
    mk.cm = dnucNucMat(K, set, cr / U, ch / U, false, null, { clip: { plane: false } });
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
    // (rings every two thirds of a letter, ten sides: a round backbone for fewer triangles than six sides every third)
    const fr0 = FR.filter(fr => Math.abs(fr.s) <= DET + 1e-9).filter((_, i) => i % 2 === 0), bbD = bbCol.map(x => x * 0.8);
    for (const off of [0, del]) {
      const Q3 = fr0.map(fr => strand(fr, off)), RS = 10, ringsB = [];
      Q3.forEach((q, i) => {
        const tq = nz(sub(Q3[Math.min(i + 1, Q3.length - 1)], Q3[Math.max(i - 1, 0)])), e1 = nz(cross(tq, fr0[i].t)), e2 = cross(tq, e1);
        ringsB.push(Array.from({ length: RS }, (_, j) => { const a = j / RS * Math.PI * 2, n = addv(e1.map(x => x * Math.cos(a)), e2, Math.sin(a)); return { p: addv(q, n, rtb), n }; }));
      });
      for (let i = 0; i + 1 < ringsB.length; i++) for (let j = 0; j < RS; j++) {
        const a = ringsB[i][j], b = ringsB[i][(j + 1) % RS], c = ringsB[i + 1][j], d = ringsB[i + 1][(j + 1) % RS];
        P.push(...a.p, ...c.p, ...b.p, ...b.p, ...c.p, ...d.p); NN.push(...a.n, ...c.n, ...b.n, ...b.n, ...c.n, ...d.n);
        for (let k = 0; k < 6; k++) C.push(...bbD);
      }
    }
    // the rungs: each letter's half from its backbone towards the middle, a flat bar (0.55 nm wide, a third of the rise
    // thick), the two halves parted by a small gap that the base pair's hydrogen bonds bridge as bright dots (DX_HBOND:
    // two for A-T, three for G-C)
    const gap = DX_HBOND ? 0.12e-9 : 0, hb = [0.72, 0.68, 0.78];   // (a dim lilac-cream: a bond, not a speck)
    for (let s = -DET; s <= DET; s++) {
      const fr = Pth.frame(s), qa = strand(fr, 0), qb = strand(fr, del), m = [0, 1, 2].map(k => (qa[k] + qb[k]) / 2), A = letter(s);
      let ewm = null;
      [[qa, LET[A] || LET.N], [qb, LET[DNUC.COMP[A] || 'N'] || LET.N]].forEach(([q, col]) => {
        const d = nz(sub(m, q)), q0 = addv(q, d, rtb * 0.6), m1 = addv(m, d, -gap), ew = nz(cross(d, fr.t)), et = cross(ew, d), hw = 0.275e-9, ht = ZF('dna_rise') * 0.33;
        ewm = ewm || ew;
        const cn = (u, v, e) => addv(addv(e, ew, u * hw), et, v * ht), V = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
        for (let k = 0; k < 4; k++) {
          const [u0, v0] = V[k], [u1, v1] = V[(k + 1) % 4], n = nz(addv(ew.map(x => x * (u0 + u1)), et, v0 + v1));
          const a = cn(u0, v0, q0), b = cn(u1, v1, q0), c = cn(u1, v1, m1), dd = cn(u0, v0, m1);
          tri(a, b, c, n, col); tri(a, c, dd, n, col);
        }
        tri(cn(-1, -1, m1), cn(1, -1, m1), cn(1, 1, m1), d, col); tri(cn(-1, -1, m1), cn(1, 1, m1), cn(-1, 1, m1), d, col);
      });
      if (DX_HBOND && A !== 'N') {
        const nb = (A === 'G' || A === 'C') ? 3 : 2, dr = 0.055e-9, ax = nz(sub(qb, qa)), et = nz(cross(ewm, ax));
        for (let b = 0; b < nb; b++) {
          const c = addv(m, ewm, (nb === 3 ? (b - 1) * 0.62 : (b - 0.5) * 0.8) * 0.275e-9), E = [ax, ax.map(x => -x), ewm, ewm.map(x => -x), et, et.map(x => -x)];
          // (an octahedron: eight faces)
          for (const [i0, i1] of [[0, 2], [2, 1], [1, 3], [3, 0]]) for (const z of [4, 5]) {
            const pa = addv(c, E[i0], dr), pb = addv(c, E[i1], dr), pc = addv(c, E[z], dr), n = nz(addv(addv(E[i0], E[i1]), E[z]));
            if (z === 4) tri(pa, pb, pc, n, hb); else tri(pb, pa, pc, n, hb);
          }
        }
      }
    }
    mk.dg = new THREE.BufferGeometry();
    mk.dg.setAttribute('position', new THREE.BufferAttribute(Float32Array.from(P, x => x / U), 3));
    mk.dg.setAttribute('normal', new THREE.BufferAttribute(Float32Array.from(NN), 3));
    mk.dg.setAttribute('color', new THREE.BufferAttribute(Float32Array.from(C), 3));
    mk.dg.computeBoundingSphere();
    // lit as the synapse's hero: a little self light, a warm rim on the violet stage, a tighter gloss; hazed with depth; a
    // cut (only your head's ball or the far sphere: no section plane for the leaf) shows as a glowing solid, not a hollow
    // (the inside told by the normal facing away from the eye, not by gl_FrontFacing: this frame turns the winding over,
    // so every face we saw took the cut's bleached colour)
    mk.dm = dnucLit(K, set, { vcol: true, shell: true, side: THREE.DoubleSide, self: 0.08, rimC: DPAL.rimWarm, rimK: 0.30, gloss: 0.26, shine: 40, haze: 0.45,
      clip: { plane: false }, frag: 'if (dot(normalize(vN), normalize(vV)) < -0.31) base = min(vec3(1.0), vC * 1.35 + 0.12);' });   // (-0.31: cos 108 degrees, the lowest an interpolated normal of a front facet of the 10-gon reaches: no front pixel is taken for a cut)
    mk.det = new THREE.Mesh(mk.dg, mk.dm);
    // (DX_SHEATH: a soft sheath of warm light round the DNA, brightest along its middle, nothing at its silhouette)
    if (DX_SHEATH) {
      mk.sm = new THREE.ShaderMaterial({
        uniforms: { uW: { value: 0 }, uGrow: { value: 0.9 * hr / U } },
        vertexShader: `uniform float uGrow; varying vec3 vN, vV;
void main() { vec4 mv = modelViewMatrix * vec4(position + normal * uGrow, 1.0); vN = normalize(normalMatrix * normal); vV = -mv.xyz; gl_Position = projectionMatrix * mv; }`,
        fragmentShader: `uniform float uW; varying vec3 vN, vV;
void main() { float k = max(dot(normalize(vN), normalize(vV)), 0.0); vec3 c = vec3(1.0, 0.86, 0.62) * 0.11 * k * k * uW; gl_FragColor = vec4(c, min(0.85, 1.4 * max(c.r, max(c.g, c.b)))); }`,
        transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation,
        blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
      });
      mk.sm.userData.diveAdd = true;
      diveClip(mk.sm, { plane: false });
      set.mats.push(mk.sm);
      mk.sh = new THREE.Mesh(mk.tg, mk.sm); mk.sh.renderOrder = 10.6 + 3 * i11; mk.sh.frustumCulled = false; mk.sh.visible = false;
      set.group.add(mk.sh);
    }
    mk.speck = dnucSpeck(K, set, 'helix', [0, 0, 0], 2);
    set.mats.push(mk.tm);
    mk.tube.renderOrder = mk.cores.renderOrder = mk.det.renderOrder = 10 + 3 * i11; mk.speck.obj.renderOrder = 12 + 3 * i11;
    for (const ob of [mk.tube, mk.cores, mk.det]) { ob.frustumCulled = false; ob.visible = false; }
    set.group.add(mk.tube, mk.cores, mk.det, mk.speck.obj);
    set.prime = [mk.speck.geo, mk.lt, mk.tg, mk.cg, mk.dg];
  }
  return set;
};
