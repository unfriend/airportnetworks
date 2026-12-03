// Chromatin (WP7; src/SPEC.md sections 2 to 5, band 11 "Chromatin"; band 10 sees its grain grow). A SKETCH, not data:
// chromosome 4's walk (sets/nucleus.js, dnucTerr) refined near the focus into a disordered chain of nucleosomes (beads
// FACTS nuc_w across, about 13 nm apart), each walk point a loop domain the chain winds about before it moves to the next
// (loops: Rao et al. 2014), not the tidy 30 nm coil of old textbooks (Ou et al. 2017). The chain passes through the -1
// nucleosome, the bare promoter and the +1 nucleosome of the albumin gene (dnucPath: drawn by the helix level once they
// are a few pixels; here only before that, and the bare stretch as a thread), and keeps clear of them and of a chimney
// over the focus, so the reading is seen from above.
//   Tiers by screen size: the speck; then every bead as a shaded point (its alpha its area under a pixel) and the linker
// as hairlines (alpha their true width under a pixel); from f = 1 the nearest DNUC.NM beads as 3D nucleosomes (a core
// with the DNA's left-handed gyres painted on) joined by 3D linkers, the points fading where they come; from Z
// DNUC.faceZ the cut face, the nucleoplasm, as the nucleus's own (DNUC_FACE), which it then replaces.
//   Frame: one unit is size_chromatin_view / 2 (125 nm), axes the content's, the origin DNUC.fy units under the focus.
// Child: the helix level, its centre DNUC.fy of its units under the focus.
// Illustrative: the chain, its loops and spacing, the beads' turns, the colours, the clear chimney.

// The look's switches (one line each): DX_SPOOL the nucleosome's shaped spool (bevel, lobed faces, the DNA as a raised
// cord: normals bent in the fragment from the screen derivatives); DX_STIPPLE the beads' hand-over to 3D nucleosomes as an
// opaque dissolve over DX_MW decades (false: the old see-through cross-fade over DIVE_TIER.blend)
// (DX_SPOOL and DX_MW also read through the bench, dxAb in dive.js: dive.spool, dive.mw)
const DX_SPOOL = true, DX_STIPPLE = true, DX_MW = 0.12;
// the thread's one colour from the grain to the helix (the bead points pass from the territory's tan to it as they grow)
const DX_DNA = DPAL.dna;

SETS.chromatin = function (K) {
  const { THREE } = K, set = K.newSet('chromatin'), Lkey = DIVE_LKEY.chromatin, L = ZL(Lkey), U = dnucU('chromatin');
  const kh = Math.pow(10, ZL(DIVE_LKEY.helix) - L), fy = DNUC.fy;
  const child = { at: [0, fy - fy * kh, 0], q: [0, 0, 0, 1] };
  const mk = {};
  const st = Z => {
    const f = Math.pow(10, L - Z), lf = L - Z;
    const wS = diveTier(f, DIVE_TIER.speck[0], DIVE_TIER.speck[1]), wB = diveTier(f, -1.7, null);
    // (the 3D nucleosomes: their own short ramp, centred where the tier's blend was, unless DX_STIPPLE is off)
    const mw = dxAb('mw', DX_MW);   // (dxAb: the bench's dive.mw, the dissolve's width in decades)
    const wM = DX_STIPPLE ? (x => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x)))((Math.log10(f) - 0.15 + mw / 2) / mw) : diveTier(f, 0, null);
    // the helix level's own nucleosomes (the -1 and +1) take over these two beads once they are a few pixels
    const hx = diveTier(Math.pow(10, ZL(DIVE_LKEY.helix) - Z), -2.0, null) >= 0.5;
    const face = Z <= DNUC.faceZ;
    return { f, lf, wS, wB, wM, hx, face };
  };
  // what draws at a state: beads within the view's reach (rank order), the 3D ones, their links, the points' range
  const parts = w => {
    if (!mk.D) return null;
    const reach = 0.9 * DIVE.lim / w.f, n = dnucUnder(mk.D, reach);
    const m = w.wM > 0.003 ? Math.max(0, Math.min(DNUC.NM, n - 2)) : 0;
    const l = m ? dnucUnder(mk.LR, 2 + m) : 0;
    const a = Math.max(w.hx ? 2 : 0, w.wM >= 0.999 ? 2 + m : 0);
    // hairlines: the bare stretch's, then the links whose both beads are within reach (at most DNUC.NL)
    const lb = mk.nBare + dnucUnder(mk.LLR, Math.min(n, DNUC.NL)), la = w.hx ? mk.nBare : 0;
    const q = _pq; q.n = n; q.m = m; q.l = l; q.a = a; q.pn = Math.max(0, n - a); q.la = 2 * la; q.lc = 2 * (lb - la);
    return q;   // (one kept object: nothing allocated a frame)
  }, _pq = { n: 0, m: 0, l: 0, a: 0, pn: 0, la: 0, lc: 0 };
  Object.assign(set, {
    L, Lkey, child, childKey: 'helix', params: {}, labels: [], anchors: { focus: [0, 0, 0] }, atlas: [],
    tiers: { speck: DIVE_TIER.speck, shape: [-1.7, 0.3], detail: [0, 2.5], context: [1.5, 2.5] }, prime: [],
    build(K2, F) {
      set.F = F;
      if (!mk.B) { mk.B = dnucChain(K); if (!mk.B) return true; }
      makeAll(F);
      return false;
    },
    update(P) {
      if (!mk.pg) return;
      const w = st(P.dz), s = w.f, q = parts(w);
      mk.speck.obj.visible = w.wS > 0.003; mk.speck.mat.uniforms.uW.value = w.wS;
      mk.pts.visible = w.wB > 0.003 && q.pn > 0; mk.pg.setDrawRange(q.a, q.pn);
      const u = mk.pm.uniforms; u.uW.value = w.wB; u.uMR.value = 2 + q.m; u.uMW.value = 1 - w.wM;
      mk.lines.visible = w.wB > 0.003 && q.lc > 0; mk.lg.setDrawRange(q.la, q.lc); mk.lm.uniforms.uW.value = w.wB;
      mk.beads.visible = q.m > 0; mk.beads.count = q.m;
      mk.links.visible = q.l > 0; mk.links.count = q.l;
      // (opaque throughout: a dissolve in the model's own grain, the ball showing through its holes; no see-through stage)
      if (DX_STIPPLE) { mk.st.value = w.wM >= 0.999 ? 2 : w.wM; } else { dnucFade(mk.bm, w.wM); dnucFade(mk.km, w.wM); }
      mk.face.visible = w.face;
      if (w.face) { const c = mk.fm.uniforms; c.uK.value = 1 / s; c.uPxu.value = divePxu(s); }
    },
    // the fraction of the view it covers: the cut face (all of it), or the grain's ball, about two thirds filled
    cover(Z, view = 1) {
      const w = st(Z);
      if (w.face) return 1;
      return w.wB * 0.65 * diveDiscCover(0, DNUC.Rb / U * w.f, view);
    },
    sdf: p => Math.hypot(p[0], p[1], p[2]) - 1,
    contains(p, r = 0) { return set.sdf(p) + r <= 1e-12; },
    counts(Z) {
      const w = st(Z), lf = L - Z;
      if (lf < DIVE_TIER.min || lf > diveTMax(DIVE_CHAIN.indexOf('chromatin')) || !mk.pg) return { draws: 0, tris: 0, points: 0, segs: 0 };
      const q = parts(w);
      let draws = 0, tris = 0, points = 0, segs = 0;
      if (w.wS > 0.003) { draws++; points++; }
      if (w.wB > 0.003 && q.pn > 0) { draws++; points += q.pn; }
      if (w.wB > 0.003 && q.lc > 0) { draws++; segs += q.lc / 2; }
      if (q.m > 0) { draws++; tris += q.m * mk.bg.index.count / 3; }
      if (q.l > 0) { draws++; tris += q.l * mk.kg.index.count / 3; }
      if (w.face) { draws++; tris += 2; }
      return { draws, tris, points, segs };
    },
  });

  function makeAll(F) {
    const B = mk.B, i10 = DIVE_CHAIN.indexOf('chromatin'), nb = B.P.length / 3;
    // (positions: metres from the focus over U are already x - F: the focus is the origin as drawn)
    const lit = K.rgb(DNUC.lit), core = K.rgb(DNUC.core), dna = K.rgb(DX_DNA), warm = K.rgb(DPAL.dnaWarm), R = K.rng(6602);
    mk.st = { value: 2 };   // (the dissolve's threshold, shared by the 3D beads and links: 2 = whole)
    // a bead's two looks: far, the territory's tan (what cream DNA on a lilac core averages to); near, as it grows to a
    // nucleosome, the thread's cream warmed well by DPAL.dnaWarm with a little of its core (DNUC_GRAIN: the same mix; a
    // peach that the cool rim and the haze leave warm, not pewter)
    const tan = [0, 1, 2].map(c => 0.62 * lit[c] + 0.38 * core[c]), near = [0, 1, 2].map(c => 0.35 * dna[c] + 0.50 * warm[c] + 0.15 * core[c]);
    // ------------------------------------------------------------------------------- the beads as points --
    mk.pg = K.pointsGeo(nb);
    const PP = mk.pg.attributes.position.array, PC = mk.pg.attributes.aCol.array, PS = mk.pg.attributes.aSize.array, PR = new Float32Array(nb);
    const bs = ZF('nuc_w') / U;
    for (let i = 0; i < nb; i++) {
      PP[3 * i] = B.P[3 * i] / U; PP[3 * i + 1] = B.P[3 * i + 1] / U; PP[3 * i + 2] = B.P[3 * i + 2] / U;
      const b = 0.88 + 0.22 * R();
      for (let c = 0; c < 3; c++) PC[3 * i + c] = Math.min(1, tan[c] * b);
      PS[i] = bs; PR[i] = i;
    }
    mk.pg.setAttribute('aR', new THREE.BufferAttribute(PR, 1));
    // the beads' distances from the focus in rank order (units), kept rising (the two specials first), for the reach
    mk.D = new Float64Array(nb);
    for (let i = 0; i < nb; i++) mk.D[i] = Math.max(i ? mk.D[i - 1] : 0, Math.hypot(PP[3 * i], PP[3 * i + 1], PP[3 * i + 2]));
    mk.pg.computeBoundingSphere();
    mk.pm = new THREE.ShaderMaterial({
      uniforms: { uPx: K.U.uPx, uW: { value: 1 }, uMR: { value: 0 }, uMW: { value: 1 }, uRb: { value: DNUC.Rb / U },
        uNear: { value: new THREE.Color(...near) }, uTanG: { value: tan[1] } },
      vertexShader: `uniform float uPx, uW, uMR, uMW, uRb, uTanG; uniform vec3 uNear; attribute vec3 aCol; attribute float aSize, aR; varying vec3 vC; varying float vA, vPx;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv;
  float px = aSize * uPx * projectionMatrix[1][1] / max(-mv.z, 1e-6), a = uW * min(1.0, px * px);
  if (aR >= 2.0 && aR < uMR) a *= uMW;   // (where the 3D nucleosomes come)
  a *= 1.0 - smoothstep(0.6 * uRb, uRb, length(position));   // (the grain's ball has no edge: it thins out)
  // (on a page and in a ball a crowd tapers over the last 0.06 view units under the section plane: no ruled edge)
  if (uDSur < 0.5) { float tp = smoothstep(0.0, 0.06, uPlane - diveCP(position).y); a *= tp; px *= 0.55 + 0.45 * tp; }
  // (tan far, the thread's cream on its core as the bead grows from 6 to 20 pixels)
  vC = mix(aCol, uNear * (aCol.g / uTanG), smoothstep(6.0, 20.0, px)); vA = a; vPx = px; gl_PointSize = clamp(px, 1.0, 400.0);
  if (a < 0.004) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}`,
      // (a lit ball with a cool rim, hazed towards the nucleoplasm with depth, its limb softened by colour)
      fragmentShader: `varying vec3 vC; varying float vA, vPx;
${DIVE_HAZE}
${DIVE_BALL}
void main() {
  vec2 c = (gl_PointCoord - 0.5) * 2.0; float r2 = dot(c, c);
  if (r2 > 1.0) discard;
  float band = smoothstep(0.55, 0.75, sqrt(r2));
  gl_FragColor = vec4(diveBall(c, r2, vC * (1.0 - 0.16 * band), vPx, ${dpalV3(DPAL.nucleoplasm)}, 0.25, vDiveP), vA);
}`,
      transparent: true,
    });
    diveClip(mk.pm);
    mk.pts = new THREE.Points(mk.pg, mk.pm);
    // ----------------------------------------------------------------------- the linker as hairlines --
    const S = B.S, nSeg = mk.nSeg = S.length / 6;
    mk.nBare = B.nBare; mk.LLR = Float64Array.from(B.LLR);
    mk.lg = K.linesGeo(nSeg);
    const LP = mk.lg.attributes.position.array, LC = mk.lg.attributes.aCol.array;
    for (let i = 0; i < S.length; i++) LP[i] = S[i] / U;
    for (let i = 0; i < nSeg * 2; i++) { LC[3 * i] = dna[0] * 0.9; LC[3 * i + 1] = dna[1] * 0.88; LC[3 * i + 2] = dna[2] * 0.86; }
    mk.lg.computeBoundingSphere();
    mk.lm = new THREE.ShaderMaterial({
      uniforms: { uPx: K.U.uPx, uW: { value: 1 }, uD: { value: ZF('size_helix') / U } },
      vertexShader: `uniform float uPx, uW, uD; attribute vec3 aCol; varying vec3 vC; varying float vA;
void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv;
  float px = uD * uPx * projectionMatrix[1][1] / max(-mv.z, 1e-6); vA = uW * clamp(px, 0.0, 1.0); vC = aCol; }`,
      fragmentShader: `varying vec3 vC; varying float vA;
void main() { if (vA < 0.004) discard; gl_FragColor = vec4(vC, vA); }`,
      transparent: true, depthWrite: false,
    });
    diveClip(mk.lm);
    mk.lines = new THREE.LineSegments(mk.lg, mk.lm);
    // --------------------------------------------------------------- the nearest beads in 3D, and their links --
    const NM = Math.min(DNUC.NM, Math.max(0, nb - 2));
    mk.bg = new THREE.CylinderGeometry(bs / 2, bs / 2, ZF('nuc_h') / U, 14, 1);
    mk.bm = dnucNucMat(K, set, bs / 2, ZF('nuc_h') / U, true, mk.st);
    mk.beads = new THREE.InstancedMesh(mk.bg, mk.bm, Math.max(1, NM));
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), One = new THREE.Vector3(1, 1, 1), C = new THREE.Color();
    // each bead's axis from the chain (build time): across the plane of its two links, a little tilted, so the DNA enters
    // and leaves at the rim in the plane of the disc, as it does round a histone octamer
    const v3 = K.v3, at = j => [PP[3 * j], PP[3 * j + 1], PP[3 * j + 2]], nbr = new Map(), AX = [];
    for (const [a, b] of B.links) { (nbr.get(a) || nbr.set(a, []).get(a)).push(b); (nbr.get(b) || nbr.set(b, []).get(b)).push(a); }
    for (let i = 0; i < NM; i++) {
      const j = i + 2, p = at(j), nb2 = nbr.get(j) || [];
      let ax = null;
      if (nb2.length >= 2) { const c = v3.cross(v3.sub(p, at(nb2[0])), v3.sub(at(nb2[1]), p)); if (v3.len(c) > 1e-9 * v3.len(p) + 1e-30) ax = v3.norm(c); }
      if (!ax && nb2.length) { const d = v3.norm(v3.sub(at(nb2[0]), p)); ax = v3.norm(v3.cross(d, K.unit(R))); }
      ax = v3.norm(v3.add(ax || K.unit(R), v3.mul(K.unit(R), 0.25)));
      AX[j] = ax;
      Q.setFromUnitVectors(Y, V.set(...ax));
      M.compose(new THREE.Vector3(...p), Q, One);
      mk.beads.setMatrixAt(i, M);
      const b = 0.9 + 0.2 * R(); mk.beads.setColorAt(i, C.setRGB(b, b, b));
    }
    mk.beads.instanceMatrix.needsUpdate = true; if (mk.beads.instanceColor) mk.beads.instanceColor.needsUpdate = true;
    // links between consecutive 3D beads, sorted by the larger rank of their two ends (mk.LR: so `count` draws exactly
    // the links whose both beads draw)
    const LK = B.links.filter(([a, b]) => a >= 2 && b >= 2 && a < 2 + NM && b < 2 + NM).map(([a, b]) => [a, b, Math.max(a, b)]).sort((x, y) => x[2] - y[2]);
    mk.LR = Float64Array.from(LK.map(x => x[2] + 0.5));
    mk.kg = new THREE.CylinderGeometry(ZF('size_helix') / U / 2, ZF('size_helix') / U / 2, 1, 6, 1, true);
    mk.km = dnucLit(K, set, Object.assign({ color: DX_DNA, inst: true, rimK: 0.30, haze: 0.4 }, DX_STIPPLE ? dnucStipple(mk.st, 'vec3(940.0, 22.0, 940.0)', 'vL.y + 0.5') : {}));
    mk.links = new THREE.InstancedMesh(mk.kg, mk.km, Math.max(1, LK.length));
    // (a link leaves its first bead at the rim, high on the wrap, and enters the next low on it: from the DNA's centre
    // line, bs / 2 - the helix's radius from the axis, toward the other bead across its axis; links run in chain order)
    const rw = bs / 2 - ZF('size_helix') / U / 2, hw = 0.3 * ZF('nuc_h') / U;
    const rim = (j, o, sg) => { const p = at(j), ax = AX[j]; if (!ax) return p; let d = v3.sub(at(o), p); d = v3.sub(d, v3.mul(ax, v3.dot(d, ax))); return v3.add(v3.add(p, v3.mul(v3.norm(d), rw)), v3.mul(ax, sg * hw)); };
    LK.forEach(([a, b], i) => {
      const ea = rim(a, b, 1), eb = rim(b, a, -1);
      const pa = new THREE.Vector3(...ea), pb = new THREE.Vector3(...eb), d = pb.clone().sub(pa), l = Math.max(d.length(), 1e-9);
      Q.setFromUnitVectors(Y, l > 1e-9 ? d.normalize() : V.set(...AX[a]));
      M.compose(pa.add(pb).multiplyScalar(0.5), Q, new THREE.Vector3(1, l, 1));
      mk.links.setMatrixAt(i, M);
    });
    mk.links.instanceMatrix.needsUpdate = true;
    // ---------------------------------------------------------------------------------------- the cut face --
    const qi = new THREE.Matrix3().setFromMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion(...DIVE.Q.chromatin).invert()));
    const fg = new THREE.PlaneGeometry(12, 12, 1, 1).rotateX(-Math.PI / 2);
    mk.fm = new THREE.ShaderMaterial({
      uniforms: Object.assign(dnucFaceU(THREE, dnucTerr(K)), { uQi: { value: qi }, uK: { value: 1 }, uPxu: { value: 1 }, uKn: { value: U / dnucU('nucleus') } }),
      vertexShader: `uniform mat4 uRootW; uniform float uPlane; varying vec3 vP;
${DIVE_FACE_V}
void main() { vP = diveFaceP(position); gl_Position = projectionMatrix * viewMatrix * uRootW * vec4(vP, 1.0); }`,
      fragmentShader: `uniform mat3 uQi; uniform float uK, uPxu, uKn; varying vec3 vP;
${DIVE_OCTAVE}
${DNUC_FACE}
${DIVE_FACE_F}
void main() { if ((uDSur < 0.5 && dot(vP.xz, vP.xz) > uCoreR * uCoreR) || diveFaceCut(vP)) discard; diveOctK = diveFarK(vP); vec4 c = dnucFace(uQi * vP * uK * uKn, uPxu / uKn); gl_FragColor = vec4(diveFaceFog(c.rgb, vP), 1.0); }`,
      side: THREE.DoubleSide, depthWrite: false,
    });
    Object.assign(mk.fm.uniforms, DIVE.u);
    mk.face = new THREE.Mesh(fg, mk.fm);
    mk.speck = dnucSpeck(K, set, 'chromatin', [0, -DNUC.fy, 0], 2);
    set.mats.push(mk.pm, mk.lm, mk.fm);
    mk.face.renderOrder = 11 + 3 * i10;
    mk.lines.renderOrder = mk.pts.renderOrder = mk.beads.renderOrder = mk.links.renderOrder = mk.speck.obj.renderOrder = 12 + 3 * i10;
    for (const ob of [mk.pts, mk.lines, mk.beads, mk.links, mk.face]) { ob.frustumCulled = false; ob.visible = false; }
    set.group.add(mk.face, mk.lines, mk.pts, mk.beads, mk.links, mk.speck.obj);
    set.prime = [mk.speck.geo, mk.pg, mk.lg, mk.bg, mk.kg, fg];
  }
  return set;
};
// a nucleosome's look (the chromatin's 3D beads; the helix's cores with paint false): a spool. The faces are the histone
// octamer, four soft lobes a face round a shallow dimple; the rims are bevelled; with paint, the DNA's nuc_turns
// left-handed gyres (the helix's width) wound on the side as a raised cream cord with a lilac groove between turns, the
// instance's colour its brightness. The normal is bent in the bead's own frame and carried into view space by the screen
// derivatives of the model and view positions (exact within a triangle: the model view is a rotation and a scale), so
// nothing is added to the vertex stage (DX_SPOOL off: the old painted cylinder). st: the dissolve's shared uniform.
function dnucNucMat(K, set, r, h, paint, st, xo) {
  const t = ZF('nuc_turns'), f6 = x => x.toFixed(6), dna = K.rgb(DX_DNA);
  const spool = `vec3 dxM = vL; float dxRad = length(dxM.xz) / ${f6(r)}, dxY = dxM.y / ${f6(h / 2)}, dxTh = atan(dxM.z, dxM.x);
  vec3 dxEr = vec3(dxM.x, 0.0, dxM.z) / max(length(dxM.xz), 1e-12), dxEt = vec3(-dxEr.z, 0.0, dxEr.x), dxEy = vec3(0.0, dxY < 0.0 ? -1.0 : 1.0, 0.0), dxN;
  if (abs(dxY) > 0.995) {
    float lb = smoothstep(0.15, 0.6, dxRad);
    dxN = dxEy + dxEr * (0.22 * dxRad + 1.5 * smoothstep(0.8, 1.0, dxRad)) + dxEt * (0.22 * sin(4.0 * dxTh) * lb);
    base = uCore * (0.82 + 0.12 * cos(4.0 * dxTh) * lb - 0.12 * (1.0 - smoothstep(0.0, 0.32, dxRad)));
  } else {
    ${paint ? `float ph = (dxY * 0.5 + 0.5) * ${t.toFixed(3)} + dxTh / 6.2831853, k = fract(ph);
    float g = smoothstep(0.03, 0.15, k) * (1.0 - smoothstep(0.85, 0.97, k));
    dxN = dxEr + vec3(0.0, (k - 0.5) * 2.2 * g, 0.0) + dxEy * (0.9 * smoothstep(0.82, 1.0, abs(dxY)));
    base = mix(uCore * 0.46, uDna * (0.80 + 0.20 * (1.0 - abs(2.0 * k - 1.0))), g) * vC;`
    : `dxN = dxEr + dxEy * (0.9 * smoothstep(0.82, 1.0, abs(dxY)));
    base = uCore * 0.86;`}
  }
  // (the model normal into view space: J maps the screen steps of vL onto those of the view position, -vV)
  vec3 da = dFdx(vL), db = dFdy(vL), dA = -dFdx(vV), dB = -dFdy(vV);
  float dk = 1.0 / max(length(da), 1e-30); da *= dk; db *= dk; dA *= dk; dB *= dk;
  vec3 dc = cross(da, db);
  if (dot(dc, dc) > 1e-4) {
    vec3 dC = cross(dA, dB) / max(length(dA), 1e-30), nm = normalize(dxN);
    n = normalize(dot(nm, cross(db, dc)) * dA + dot(nm, cross(dc, da)) * dB + dot(nm, dc) * dC);
    if (dot(n, v) < 0.0) n = -n;
  }`;
  const old = paint ? `float side = step(${f6(0.97 * r)}, length(vL.xz));
  float ph = (vL.y / ${f6(h)} + 0.5) * ${t.toFixed(3)} + atan(vL.z, vL.x) / 6.2831853, k = fract(ph);
  float g = smoothstep(0.0, 0.14, k) * (1.0 - smoothstep(0.86, 1.0, k));
  base = side > 0.5 ? mix(uCore * 0.5, uDna, g) * vC : uCore * 0.9;` : 'base = uCore;';
  const sp = st && DX_STIPPLE ? dnucStipple(st, `vec3(${f6(10 / r)})`, `0.5 + dot(vL, vec3(0.55, 0.6, 0.58)) / ${f6(2 * (0.8 * r + 0.3 * h))}`) : null;   // (a spool builds up across an oblique plane, so no face (a cap) comes in all at once; its edge ragged by cells a tenth of the radius)
  const m = dnucLit(K, set, Object.assign({
    color: '#ffffff', inst: true, rimK: 0.38, haze: 0.4, self: 0.06,
    fhead: `uniform vec3 uCore, uDna;${sp ? sp.fhead : ''}`,
    uniforms: Object.assign({ uCore: { value: new K.THREE.Color(...K.rgb(DNUC.core)) }, uDna: { value: new K.THREE.Color(...dna) } }, sp ? sp.uniforms : {}),
    frag: (sp ? sp.frag + '\n  ' : '') + (DX_SPOOL ? spool : old),
  }, xo || {}));
  if (DX_SPOOL) m.extensions = Object.assign(m.extensions || {}, { derivatives: true });
  // (the bench's switch dive.spool, dive.js dxAb, 3 December 2026: false swaps the spool's shading for the old painted
  // cylinder; the derivatives extension stays on, which changes nothing it draws)
  if (DX_SPOOL) { const sw = [[false, spool, old, 'spool']]; dxReg(m, () => { sw[0][0] = !dxAb('spool', true); return sw; }); }
  return m;
}
// the 3D beads' and links' dissolve (opaque: a fragment goes when the hash of its cell in the model's own frame, k cells
// a unit, is over the shared threshold st; 2 keeps all). With wipe (a 0 to 1 expression along the model) it builds up
// along it instead, the hash only raggeding its edge: a pixel-fine hash read as static on the spools in a still (the fix
// round of 3 December 2026), a wipe as a spool and a link growing
function dnucStipple(st, k, wipe) {
  return {
    fhead: ' uniform float uSt; float dxHash(vec3 p) { p = fract(p * 0.3183099 + vec3(0.71, 0.113, 0.419)); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }',
    uniforms: { uSt: st },
    frag: wipe ? `if (uSt < 1.5 && 0.9 * clamp(${wipe}, 0.0, 1.0) + 0.1 * dxHash(floor(vL * ${k})) > uSt) discard;`
      : `if (uSt < 1.5 && dxHash(floor(vL * ${k})) > uSt) discard;`,
  };
}

// ----------------------------------------------------------------------------------------------- the chain --
// Chromosome 4's walk near the focus refined into beads (metres from the focus, content axes): from the +1 nucleosome's
// stub forward, and from the -1's back, a walk of steps about 13 nm, winding about each walk point in turn (a domain of
// about 90 nm) before moving to the next; steps that would enter the cleared zone or leave the nucleus are tried again.
// The domains' bead count is DNUC.dom (about DNUC.NB then fall within DNUC.Rb). Kept: the beads within DNUC.Rb, at most DNUC.NB, sorted by distance (ranks 0 and 1: the -1 and +1 nucleosomes).
// Returns { P (Float64, 3 a bead), S (line segments, the bare stretch's first: nBare), links ([rank, rank]) }.
function dnucChain(K) {
  if (DNUC.chain) return DNUC.chain;
  const T = dnucTerr(K), Pth = dnucPath(), v3 = K.v3, Un = dnucU('nucleus'), Fn = DNUC.Fn, Rb = DNUC.Rb;
  const toM = p => [(p[0] - Fn[0]) * Un, (p[1] - Fn[1]) * Un, (p[2] - Fn[2]) * Un];
  const W = T.w4.map(toM), j0 = T.j4;
  const inside = p => Math.hypot(p[0] / Un + Fn[0], p[1] / Un + Fn[1], p[2] / Un + Fn[2]) < 0.975;
  // one half of the chain, resumable: run(h, n) takes at most n more steps (a load step stays short)
  const M = DNUC.dom;
  const half = (dir, seed) => { const t0 = dir > 0 ? Pth.t1 : Pth.t0.map(x => -x), p = v3.add(dir > 0 ? Pth.x1 : Pth.x0, v3.mul(t0, 7e-9)); return { dir, R: K.rng(seed), out: [p], p, d: t0.slice(), j: j0 + dir, k: 0, m: 0, done: false }; };
  const run = (h, n) => {
    while (!h.done && n > 0) {
      const v = W[h.j];
      if (h.j < 0 || h.j >= W.length || h.k >= 12 || v3.len(v) > 6e-7) { h.done = true; break; }
      const Mk = v3.len(v) > Rb + 9e-8 ? Math.ceil(M / 8) : M;   // (a far domain's beads are dropped: only travel there)
      if (h.m >= Mk) { h.j += h.dir; h.k++; h.m = 0; continue; }
      h.m++; n--;
      const R = h.R;
      let ok = false, q = null, nd = null;
      for (let tr = 0; tr < 10 && !ok; tr++) {
        const dv = v3.sub(v, h.p), l = v3.len(dv), pull = 0.9 * Math.min(1.5, Math.max(0, (l - 6e-8) / 6e-8));
        nd = v3.norm(v3.add(v3.add(v3.mul(h.d, tr ? 0.3 : 0.6), v3.mul(K.unit(R), 0.75)), v3.mul(dv, pull / (l || 1))));
        q = v3.add(h.p, v3.mul(nd, 1.3e-8 * (0.85 + 0.3 * R())));
        if (Pth.clear(q, 9.5e-9) && inside(q)) ok = true;
      }
      if (!ok) { h.d = K.unit(R); continue; }
      h.p = q; h.d = nd; h.out.push(q);
    }
    return h.done;
  };
  const C0 = DNUC.cs || (DNUC.cs = { f: half(1, 6600), b: half(-1, 6601) });
  if (!run(C0.f, 6000) || !run(C0.b, 6000 - 0)) return null;
  const c = { f: C0.f.out, b: C0.b.out };
  // the specials first: the -1 and +1 nucleosomes' centres
  const chain = c.b.slice().reverse().map(p => ({ p })).concat([{ p: Pth.N0.C, sp: 0 }, { p: Pth.N1.C, sp: 1 }], c.f.map(p => ({ p })));
  const kept = chain.filter(e => e.sp !== undefined || v3.len(e.p) < Rb);
  const others = kept.filter(e => e.sp === undefined).sort((a, b) => v3.len(a.p) - v3.len(b.p)).slice(0, DNUC.NB - 2);
  const order = [kept.find(e => e.sp === 0), kept.find(e => e.sp === 1)].concat(others);
  order.forEach((e, i) => { e.rank = i; });
  const P = new Float64Array(order.length * 3);
  order.forEach((e, i) => { P[3 * i] = e.p[0]; P[3 * i + 1] = e.p[1]; P[3 * i + 2] = e.p[2]; });
  // segments: the bare stretch first (-1's centre, the promoter every 10 letters, +1's centre), then the chain's links
  // between consecutive kept beads (not across the two specials: the bare stretch is that link)
  const S = [], seg = (a, b) => S.push(a[0], a[1], a[2], b[0], b[1], b[2]);
  const [S0, S1] = DNUC.bare;
  let prev = Pth.N0.C;
  for (let s = S0; s <= S1; s += 10) { const q = Pth.at(s).p; seg(prev, q); prev = q; }
  seg(prev, Pth.N1.C);
  const nBare = S.length / 6, links = [];
  for (let i = 1; i < chain.length; i++) {
    const a = chain[i - 1], b = chain[i];
    if (a.rank === undefined || b.rank === undefined || (a.sp === 0 && b.sp === 1)) continue;
    links.push([a.rank, b.rank, a.p, b.p]);
  }
  // the links in the order of their farther bead's rank (so a draw count takes exactly those within reach)
  links.sort((x, y) => Math.max(x[0], x[1]) - Math.max(y[0], y[1]));
  for (const k of links) seg(k[2], k[3]);
  const LLR = links.map(k => Math.max(k[0], k[1]) + 0.5);
  DNUC.chain = { P, S, nBare, links: links.map(k => [k[0], k[1]]), LLR, M, n: c.f.length + c.b.length };
  return DNUC.chain;
}
