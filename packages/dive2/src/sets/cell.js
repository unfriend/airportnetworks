// Our liver cell (WP6; src/SPEC.md sections 2 to 5, band 9 "Inside one cell"): the one cell of a plate (lobule.js's DLOB)
// that the focus lies in. While the section plane is above it, lobule.js paints it with its neighbours; from the moment the
// plane comes into its top, this set draws it through a hole in lobule.js's face: the cut (the same look as the lobule's
// painting, so nothing changes at that moment), which then clears over 0.3 decades to a tinted glass, and below it the
// cell's inside in depth: the membrane's inner walls and floor, its mitochondria (FACTS n_mito, instanced lozenges placed
// by the same function that paints them in the cut), folded sheets of rough endoplasmic reticulum around the nucleus, and
// grains of glycogen. The nucleus itself is nucleus.js's (the glass leaves its cut alone). Before that, a soft speck marks
// where our cell lies, until it is a dozen pixels wide.
//   Every body here is a prism standing upright (the box, the lozenges): its vertices above the plane are lowered onto it,
// which cuts a prism exactly with no discard, and one whose floor is above the plane is dropped whole; in a headset the
// same lowering, sideways, keeps them inside the core. Lines (the reticulum) are dropped whole by their middle.
//   Frame: one unit is size_hepatocyte / 2, axes the lobule's (x out from the central vein, z across the plate, y up), the
// origin the cell's middle. Child: the nucleus, DLOB.NY units over the middle (the focus must be in the top 0.4 of each
// child's ball: test D), its frame the cell's.
//   Illustrative: the box (liver cells are many-sided), the nucleus off the middle, one nucleus (about a quarter of liver
// cells have two), the mitochondria's shape and size, the reticulum's sheets, the glycogen's places, the colours.

// the look's knobs: the fog under the plane (µm to fade, its colour: the medium, the deep wine stage the cell's inside
// hangs in, a little lighter);
// DX_MITO_ROUND: the mitochondria as rounded capsules (that many sides round, 4 x that triangles: 24 at 6 against the
// lozenge's 20; the cell band's budget, test H, holds 40,000) with cristae on the cut; 0 draws the old lozenge prism (20
// triangles, the new shading): the headset's measure decides
const DCELL_FOGD = 8, DCELL_FOGC = 'uDMed * 1.25', DX_MITO_ROUND = 6, DCELL_MEND = 0.75;
// (DX_MITO_ROUND also read through the bench, dxAb in dive.js: dive2.mito, 0 or 3 to 12 sides; else the built shape)
const dcellNr = d => { const v = +dxAb('mito', d); return v === 0 || (Number.isInteger(v) && v >= 3 && v <= 12) ? v : d; };

// the shared vertex chunk: the content frame (DIVE.u's uCI), lowered onto the plane and into the core
// (around you, uDSur: lowered only inside the clear room, diveCh; outside it the cell stands whole)
const DCELL_FLAT = `
uniform float uPlane, uCoreR, uCoreB, uDSur, uDCeil, uDFar;
uniform mat4 uCI, uRootW;
${DIVE_CH}
bool dcellIn(vec3 c) { return uDSur < 0.5 || diveCh(vec3(c.x, max(c.y, uPlane + 1e-5), c.z)); }
vec3 dcellFlat(vec3 c) {
  if (uDSur > 0.5) { if (dcellIn(c)) c.y = min(c.y, uPlane); return c; }
  c.y = min(c.y, uPlane);
  float r2 = dot(c.xz, c.xz);
  if (r2 > uCoreR * uCoreR) c.xz *= uCoreR / sqrt(r2);
  return c;
}`;

SETS.cell = function (K) {
  const { THREE } = K, set = K.newSet('cell'), D = DLOB, Lkey = DIVE_LKEY.cell, L = ZL(Lkey), Uc = D.Uc;
  const child = { at: [0, D.NY, 0], q: [0, 0, 0, 1] };
  const HX = D.BX / Uc, HY = D.BY / Uc, HZ = D.BZ / Uc, RNc = D.RN / Uc;   // (the box's half sizes and the nucleus, cell units)
  const col = K.rgb(DCOL.cell), mk = {};
  DIVE.medKey = true;   // (the body's inside re-keyed: the medium a deep wine, as lobule.js and liver.js set it too)
  const st = Z => {
    const s = Math.pow(10, L - Z), lf = L - Z, F = set.F || [0, 0.68, 0], plane = F[1] + DIVE.u.uPlane.value / s;
    const wS = diveTier(s, DIVE_TIER.speck[0], DIVE_TIER.speck[1]);
    const open = plane < HY;
    // the cut clears to glass from the moment it opens: at once (an ease-out over 0.12 decades, to 0.28), then thinner
    // over the next half decade (to 0.14), so we look into the cell, not at a lid
    const zOpen = L - Math.log10(DIVE.u.uPlane.value / Math.max(1e-6, HY - F[1])), x = Math.min(1, Math.max(0, (zOpen - Z) / 0.12));
    const x2 = Math.min(1, Math.max(0, (zOpen - 0.2 - Z) / 0.5));
    const glass = 1 - 0.72 * x * (2 - x) - 0.14 * x2 * x2 * (3 - 2 * x2);
    // our nucleus's cut (nucleus.js draws it): once it covers the view (or the core), the cell's inside is out of sight
    const dn = plane - D.NY, rs = dn < RNc ? Math.sqrt(RNc * RNc - dn * dn) : 0, dF = Math.hypot(F[0], F[2]);
    const hid = (rs - dF) * s > DIVE.lim * 1.1;
    return { s, lf, F, plane, wS, open, glass, inside: open && !hid };
  };
  Object.assign(set, {
    L, Lkey, child, childKey: 'nucleus', params: {}, labels: [], anchors: { focus: [0, 0, 0] }, atlas: [],
    // (shape: painted by lobule.js's face, among its neighbours; detail: from the moment the plane is in it)
    tiers: { speck: DIVE_TIER.speck, shape: [-1.7, 0.1], detail: [0.1, 2.5], context: [0.6, 2.5] }, prime: [],
    // (until the plane enters it, our cell is one cell of the plate painted by lobule.js's cut face: test C)
    paintedBy: { set: 'lobule', f: [-1.6, 0] },
    build(K2, F) { set.F = F; makeAll(F); return false; },
    update(P) {
      if (!mk.box) return;
      const w = st(P.dz), s = w.s;
      mk.speck.visible = w.wS > 0.003; mk.pm.uniforms.uW.value = w.wS;
      const on = w.inside;
      mk.box.visible = mk.cap.visible = on;
      const lim = DIVE.lim * 1.2;
      if (mk.uMLim) mk.uMLim.value = lim;
      const nm = on ? diveRingCount(mk.RM, s, lim) : 0, ne = on ? diveRingCount(mk.RE, s, lim) : 0, ng = on ? diveRingCount(mk.RG, s, lim) : 0;
      mk.mito.visible = nm > 0; mk.mito.count = nm;
      // (the bench's dive2.mito, dive.js dxAb: another shape's geometry, built once when first asked; outside a job the
      // number is always DX_MITO_ROUND and nothing changes)
      const nr = dcellNr(mk.nr0);
      if (nr !== mk.nr && mk.mitoGeo) { const g = mk.mgs[nr] || (mk.mgs[nr] = mk.mitoGeo(nr)); mk.mito.geometry = g.mg; mk.mtri = g.mtri; mk.nr = nr; }
      mk.er.visible = ne > 0; mk.eg.setDrawRange(0, ne * 2);
      mk.gly.visible = ng > 0; mk.gg.setDrawRange(0, ng);
      if (on) {
        const u = mk.u;
        u.uK.value = 1 / s; u.uPxum.value = divePxu(s) / Uc; u.uGlass.value = w.glass;
        u.uFog.value = 1 / (DCELL_FOGD / Uc * s);   // (fog over about DCELL_FOGD µm under the plane)
      }
    },
    // around you, drawn while the nuclear envelope straight over the focus is under one and a half times the clear
    // room's top: the cytoplasm shows through its opening until the envelope closes over you (diveTMax)
    surKeep: Z => { const n = DIVE.sets.nucleus, f = DNUC.Fn; return Math.pow(10, n.L - Z) * (Math.sqrt(Math.max(0, 1 - f[0] * f[0] - f[2] * f[2])) - f[1]) < 1.5 * DIVE.u.uDCeil.value; },
    // the cut covers the view from the moment it opens: the box about the focus
    cover(Z, view = 1) {
      const w = st(Z);
      if (!w.open) return 0;
      const d = Math.min(HX - Math.abs(w.F[0]), HZ - Math.abs(w.F[2])) * w.s;
      return d >= view ? 1 : diveDiscCover(0, d, view);
    },
    sdf: p => Math.max(Math.abs(p[0]) - HX, Math.abs(p[1]) - HY, Math.abs(p[2]) - HZ),
    contains(p, r = 0) { return set.sdf(p) + r <= 1e-12; },
    counts(Z) {
      const w = st(Z), lf = L - Z;
      if (lf < DIVE_TIER.min || lf > diveTMax(DIVE_CHAIN.indexOf('cell')) || !mk.box) return { draws: 0, tris: 0, points: 0, segs: 0 };
      const r = { draws: 0, tris: 0, points: 0, segs: 0 };
      if (w.wS > 0.003) { r.draws++; r.points++; }
      if (w.inside) {
        const lim = DIVE.lim * 1.2, nm = diveRingCount(mk.RM, w.s, lim), ne = diveRingCount(mk.RE, w.s, lim), ng = diveRingCount(mk.RG, w.s, lim);
        r.draws += 2 + (nm > 0) + (ne > 0) + (ng > 0);
        r.tris += 10 + 2 + nm * mk.mtri; r.segs += ne; r.points += ng;
      }
      return r;
    },
  });

  function makeAll(F) {
    const i = DIVE_CHAIN.indexOf('cell'), rnd = K.rng(4601);
    const qi = new THREE.Matrix3().setFromMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion(...DIVE.Q.cell).invert()));
    // the shared uniforms: uK (cell units a view unit), uPxum (pixels a µm), uGlass (the cut's alpha), uFog, uO (the focus
    // in lobule µm, where lobule.js's painting takes its coordinates)
    const O = [D.RC + F[0] * Uc, D.YC + F[1] * Uc, F[2] * Uc];
    mk.u = { uQi: { value: qi }, uK: { value: 1 }, uPxum: { value: 1 }, uGlass: { value: 1 }, uFog: { value: 1 }, uO: { value: new THREE.Vector3(...O) } };
    Object.assign(mk.u, DIVE.u);
    const fogF = `uniform float uFog, uPlane; uniform vec3 uDMed; varying vec3 vC;
vec3 dcellFog(vec3 c) { float d = max(0.0, uPlane - vC.y) * uFog; return mix(c, ${DCELL_FOGC}, 1.0 - exp(-d)); }`;
    // ------------------------------------------------------------------------- the membrane's walls and floor --
    // a box (cell units, focus-relative), seen from inside: back faces only
    const bg = new THREE.BoxGeometry(2 * HX, 2 * HY, 2 * HZ).translate(-F[0], -F[1], -F[2]);
    const bm = new THREE.ShaderMaterial({
      uniforms: mk.u,
      vertexShader: `${DCELL_FLAT}
varying vec3 vC, vN;
void main() { vec3 c = (uCI * modelMatrix * vec4(position, 1.0)).xyz; if (uDSur < 0.5) c = dcellFlat(c); vC = c; vN = normalize((uCI * modelMatrix * vec4(normal, 0.0)).xyz);
  gl_Position = projectionMatrix * viewMatrix * uRootW * vec4(c, 1.0); }`,
      // (around you the walls stand whole, cut away in the clear room like every shell; seen from inside, close round you,
      // the membrane has a soft grain (the octaves by distance, as the cut faces'), not a flat colour; far off it fades to
      // the medium, the cytoplasm's colour, and is gone at the far sphere: a box hundreds of view units wide is not
      // pulled in onto the dome by its eight corners, whose faces would cut in front of the nucleus's envelope)
      fragmentShader: `${fogF}
uniform float uDSur, uDCeil, uCoreR, uK, uPxum, uDFar; uniform mat3 uQi; uniform vec3 uDEye, uDFog; uniform vec2 uDFade;
${DIVE_FOGA}
${DIVE_CH}
${DIVE_OCTAVE}
varying vec3 vN;
void main() { if (uDSur > 0.5 && (diveCh(vC) || dot(vC, vC) > uDFar * uDFar)) discard; vec3 n = -normalize(vN); float l = 0.55 + 0.45 * max(0.0, dot(n, normalize(vec3(-0.3, 0.8, 0.5))));
  if (uDSur > 0.5) { diveOctK = clamp(length(uDEye) / max(length(uDEye - vC), 1e-3), 0.05, 4.0); l *= 0.7 + 0.6 * diveOctave(uQi * vC * uK, 0.25, uPxum * ${Uc.toFixed(6)}); }
  vec3 col = dcellFog(vec3(0.68, 0.46, 0.47) * l);
  gl_FragColor = diveFogA(col, 1.0, uDFade.y > 0.0 ? smoothstep(uDFade.x, uDFade.y, length(vC)) : 0.0); }`,
      side: THREE.BackSide,
    });
    mk.box = new THREE.Mesh(bg, bm);
    // ----------------------------------------------------------------------------------------------- the cut --
    // the box's top, lowered onto the plane: the cut through our cell, lobule.js's look (DLOB_GLSL), clearing to glass;
    // pushed back a little, so the mitochondria cut by the plane show bare
    const cg = new THREE.PlaneGeometry(2 * HX, 2 * HZ).rotateX(-Math.PI / 2).translate(-F[0], HY - F[1], -F[2]);
    const cm = new THREE.ShaderMaterial({
      uniforms: mk.u,
      vertexShader: `${DCELL_FLAT}
varying vec3 vC;
void main() { vec3 c = (uCI * modelMatrix * vec4(position, 1.0)).xyz; if (uDSur > 0.5) c.y = min(c.y, uPlane); else c = dcellFlat(c);
  vC = c; gl_Position = projectionMatrix * viewMatrix * uRootW * vec4(c, 1.0); }`,
      fragmentShader: `uniform mat3 uQi; uniform float uK, uPxum, uGlass; uniform vec3 uO; varying vec3 vC;
${DIVE_OCTAVE}
${DLOB_GLSL}
void main() {
  vec3 P = uO + uQi * vC * uK * ${Uc.toFixed(6)}, cr = P - vec3(DL_RC, DL_YC, 0.0);
  float e = min(DL_BX - abs(cr.x), DL_BZ - abs(cr.z)), aa = 1.0 / max(uPxum, 1e-4), op = 1.0 - uGlass;
  vec4 c = dlobCell(P, cr, e, vec3(0.0, DL_NYU, 0.0), DL_RN, uPxum, 1.0);
  // (as the film thins, the membrane's cut keeps its body and gains a pale lit line just inside it, the cut edge; the
  // inside clears: at the moment of opening, uGlass 1, this is lobule.js's painting exactly)
  float rim = 1.0 - smoothstep(0.3, 1.2, e), ln = smoothstep(0.3, 0.3 + aa, e) * (1.0 - smoothstep(0.42, 0.42 + 2.0 * aa, e));
  c.rgb = mix(c.rgb, vec3(1.0, 0.80, 0.78), 0.7 * ln * op);
  gl_FragColor = vec4(c.rgb, c.a * mix(uGlass, max(uGlass, 0.62), max(rim, ln)));
}`,
      transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 2,
    });
    mk.cap = new THREE.Mesh(cg, cm);
    // ------------------------------------------------------------------------------------------ mitochondria --
    // one to a grid cube (lobule µm, DLOB.MG), kept by dlobKeep (in the box clear of the walls, the top, the floor and the
    // nucleus, as lobule.js paints its neighbours'): a capsule along its length (DX_MITO_ROUND sides round, smooth
    // normals; or the old lozenge prism), closed (around you the cell hangs over your head, and a mitochondrion is seen
    // from below)
    const ms = [], toCell = m => [(m[0] - D.RC) / Uc, (m[1] - D.YC) / Uc, m[2] / Uc];
    mk.uMLim = { value: 3 };
    const lo = [D.RC - D.BX, D.YC - D.BY, -D.BZ].map(x => Math.floor(x / D.MG) - 1), hi = [D.RC + D.BX, D.YC + D.BY, D.BZ].map(x => Math.floor(x / D.MG) + 1);
    for (let a = lo[0]; a <= hi[0]; a++) for (let b = lo[1]; b <= hi[1]; b++) for (let c = lo[2]; c <= hi[2]; c++) {
      const id = [a, b, c], m = dlobMitoC(id);
      if (dlobKeep(m)) ms.push({ p: toCell(m), a: dlobMitoA(id) });
    }
    const A = D.MA, C = D.MC, H = D.MH, NR = DX_MITO_ROUND;
    // (the geometry for NR sides round, or the lozenge at 0: a function, so the bench's dive2.mito, dive.js dxAb, can build
    // another once when first asked; 3 December 2026)
    const mitoGeo = NR => {
      const mp = [], mn = [], mi = [];
      if (NR) {
        // rings along x: the pole, the body's two ends (DCELL_MEND C in from the poles: blunt ends), the pole: 4 NR
        // triangles (24 at 6, inside the band's budget); a vertex at the top (y H), the ring widened so its width is C;
        // the smooth normals turn from the axis at the poles to round at the body, so the shading models a capsule
        const xs = [[-A, 0, -(A - C)], [-(A - DCELL_MEND * C), 1, null], [A - DCELL_MEND * C, 1, null], [A, 0, A - C]];
        const zs = 1 / Math.max(...Array.from({ length: NR }, (_, k) => Math.abs(Math.cos(Math.PI / 2 + 2 * Math.PI * k / NR))));
        const idx = [];
        xs.forEach(([x, r, xc], j) => {
          idx.push([]);
          const n = r ? NR : 1;
          for (let k = 0; k < n; k++) {
            const th = Math.PI / 2 + 2 * Math.PI * k / NR, y = r * H * Math.sin(th), z = r * C * zs * Math.cos(th);
            idx[j].push(mp.length / 3); mp.push(x, y, z);
            const nn = xc === null ? [0, y / H, z / C] : [Math.sign(x), 0, 0], nl = Math.hypot(...nn) || 1;
            mn.push(nn[0] / nl, nn[1] / nl, nn[2] / nl);
          }
        });
        for (let j = 0; j + 1 < xs.length; j++) {
          const P = idx[j], Q = idx[j + 1];
          for (let k = 0; k < NR; k++) {
            const k1 = (k + 1) % NR;
            if (P.length === 1) mi.push(P[0], Q[k], Q[k1]);
            else if (Q.length === 1) mi.push(P[k], Q[0], P[k1]);
            else mi.push(P[k], Q[k], Q[k1], P[k], Q[k1], P[k1]);
          }
        }
      } else {
        const ring = [[A, 0], [A - C, C], [-(A - C), C], [-A, 0], [-(A - C), -C], [A - C, -C]];
        ring.forEach((v, k) => {   // the sides: a quad each
          const w = ring[(k + 1) % 6], nx = w[1] - v[1], nz = -(w[0] - v[0]), nl = Math.hypot(nx, nz), b0 = mp.length / 3;
          for (const [x, z, y] of [[v[0], v[1], -H], [w[0], w[1], -H], [w[0], w[1], H], [v[0], v[1], H]]) { mp.push(x, y, z); mn.push(nx / nl, 0, nz / nl); }
          mi.push(b0, b0 + 2, b0 + 1, b0, b0 + 3, b0 + 2);
        });
        const t0 = mp.length / 3;
        for (const v of ring) { mp.push(v[0], H, v[1]); mn.push(0, 1, 0); }
        mi.push(t0, t0 + 2, t0 + 1, t0, t0 + 3, t0 + 2, t0, t0 + 5, t0 + 3, t0 + 3, t0 + 5, t0 + 4);
        const f0 = mp.length / 3;   // (the floor: in a ball and on a page it faces away, never drawn)
        for (const v of ring) { mp.push(v[0], -H, v[1]); mn.push(0, -1, 0); }
        mi.push(f0, f0 + 2, f0 + 1, f0, f0 + 3, f0 + 2, f0, f0 + 5, f0 + 3, f0 + 3, f0 + 5, f0 + 4);
      }
      // (the winding is fixed below: each triangle faces its normal)
      for (let k = 0; k < mi.length; k += 3) {
        const p = j => [mp[3 * mi[j]], mp[3 * mi[j] + 1], mp[3 * mi[j] + 2]], a = p(k), b = p(k + 1), c = p(k + 2);
        const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
        const N = [0, 1, 2].map(q => mn[3 * mi[k] + q] + mn[3 * mi[k + 1] + q] + mn[3 * mi[k + 2] + q]);
        if (n[0] * N[0] + n[1] * N[1] + n[2] * N[2] < 0) { const x = mi[k + 1]; mi[k + 1] = mi[k + 2]; mi[k + 2] = x; }
      }
      const mg = new THREE.BufferGeometry();
      mg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(mp), 3)); mg.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(mn), 3));
      mg.setIndex(mi); mg.computeBoundingSphere();
      return { mg, mtri: mi.length / 3 };
    };
    const mgo = mitoGeo(NR), mg = mgo.mg;
    mk.mtri = mgo.mtri; mk.nr = mk.nr0 = NR; mk.mitoGeo = mitoGeo; mk.mgs = { [NR]: mgo };
    const f6 = x => (+x).toFixed(6);
    // (the two lines of the shader that differ by the shape: the cut's test and the membranes' depth; nr: rounded or not)
    const mCut = nr => `if (back || ${nr ? 'vCut > 0.999' : 'n.y > 0.5'}) {`;
    const mDe = nr => `float de = back ? 1.0 : ${nr ? `min(${f6(C)} - abs(vL.z), ((${f6(A)} - abs(vL.x)) / ${f6(DCELL_MEND)} - abs(vL.z)) * ${f6(DCELL_MEND / Math.hypot(1, DCELL_MEND))})` : `min(${f6(C)} - abs(vL.z), (${f6(A)} - abs(vL.x) - abs(vL.z)) * 0.7071)`};`;
    const mm = new THREE.ShaderMaterial({
      uniforms: Object.assign({ uH: { value: H }, uMLim: mk.uMLim }, mk.u),
      vertexShader: `${DCELL_FLAT}
uniform float uH; varying vec3 vC, vN, vL, vNV, vVV; varying float vDCap, vCut;
void main() {
  mat4 m = modelMatrix * instanceMatrix;
  vec3 c = (uCI * m * vec4(position, 1.0)).xyz;
  vec3 c0 = (uCI * m * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
  float bot = (uCI * m * vec4(0.0, -uH, 0.0, 1.0)).y, top = (uCI * m * vec4(0.0, uH, 0.0, 1.0)).y;
  // (cut below its middle it narrows to nothing at its floor, as lobule.js paints it: nothing vanishes at once; around
  // you it stands whole and the clear room cuts it by the fragment: lowered vertex by vertex into the room, a prism
  // across the room's wall was stretched into a slab, the glitch hunt of e24186a)
  bool sur = uDSur > 0.5;
  if (!sur && uPlane < c0.y) { float x = (c0.y - uPlane) / max(top - c0.y, 1e-9); c.xz = c0.xz + (c.xz - c0.xz) * sqrt(max(0.0, 1.0 - x * x)); }
  vL = position; vN = normalize((uCI * m * vec4(normal, 0.0)).xyz);
  // (1 on the part lowered onto the plane: the cut)
  vCut = !sur && c.y > uPlane ? 1.0 : 0.0;
  if (!sur) c = dcellFlat(c);
  vC = c;
  // (the view's normal and position, for the rim)
  mat4 vw = viewMatrix * uRootW; vNV = mat3(vw) * vN; vVV = -(vw * vec4(c, 1.0)).xyz;
  // (vDCap > 0: the room is farther from its centre than its corners, so it is whole and its inside never shows)
  vDCap = sur ? diveChD(c0) - 1.2 * length(c - c0) : 1.0;
  gl_Position = projectionMatrix * vw * vec4(c, 1.0);
  if ((!sur && bot > uPlane) || top < uCoreB || (sur && dot(c0, c0) > uDFar * uDFar)) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}`,
      fragmentShader: `${fogF}
uniform float uPxum, uDSur, uDCeil, uCoreR, uMLim; varying vec3 vN, vL, vNV, vVV; varying float vDCap, vCut;
uniform vec3 uDFog; uniform vec2 uDFade;
${DIVE_FOGA}
${DIVE_CH}
void main() {
  // (around you a mitochondrion can be larger than the clear room's margin: cut where it reaches in, as a shell)
  if (uDSur > 0.5 && diveCh(vC + vec3(0.0, -1e-4, 0.0))) discard;
  // (its inside, seen only where the room opens it, around you: painted as the cut, so the opened body reads solid, as
  // the plane's cut does in a ball; there the closed body hides it)
  vec3 n = normalize(vN);
  bool back = !gl_FrontFacing;
  if (back) { if (uDSur < 0.5 || vDCap > 0.0) discard; n = vec3(0.0, 1.0, 0.0); }
  // the outside: a grown, rounded body (smooth normals): lit orange turning to a violet shade (it sits with the
  // nucleus), a little light of its own, a pale apricot rim
  float df = max(0.0, dot(n, normalize(vec3(-0.3, 0.8, 0.5)))), ndv = abs(dot(normalize(vNV), normalize(vVV)));
  vec3 base = ${dpalV3(DPAL.mito)};
  vec3 c = mix(vec3(0.40, 0.19, 0.33), base, 0.15 + 0.85 * df) * 0.86 + base * 0.14 + vec3(1.0, 0.80, 0.60) * 0.35 * pow(1.0 - ndv, 2.5);
  ${mCut(NR)}
    // the cut: a dark matrix, the outer membrane, a gap, the inner membrane, and cristae as curved lamellae reaching in
    // from alternate sides, each its own length (µm: vL, the body's own frame; the detail comes in by size)
    float aa = 1.0 / max(uPxum, 1e-4);
    ${mDe(NR)}
    float om = 1.0 - smoothstep(0.035, 0.035 + aa, de), im = smoothstep(0.075, 0.075 + aa, de) * (1.0 - smoothstep(0.105, 0.105 + aa, de));
    float zc = vL.z / ${f6(C)}, u = vL.x * 3.0 + 0.3 * zc * zc, k = floor(u), st = abs(fract(u) - 0.5), sd = mod(k, 2.0) * 2.0 - 1.0;
    float reach = 0.55 + 0.3 * fract(sin(k * 12.9898 + 4.1) * 43758.5453);
    float bar = (1.0 - smoothstep(0.07, 0.07 + max(0.06, 3.0 * aa), st)) * smoothstep(-0.08, 0.04, sd * zc - (1.0 - 2.0 * reach)) * smoothstep(0.09, 0.12, de);
    float vis = smoothstep(4.0, 9.0, 0.33 * uPxum);
    vec3 cut = mix(base * vec3(0.72, 0.60, 0.70), ${dpalV3(DPAL.mitoIn)}, max(bar, max(om, im)));
    c = mix(base, cut, vis);
  }
  c = dcellFog(c);
  // (in a ball the far ones sink into the deep fog before their ring stops drawing, uMLim view units out: no step)
  if (uDSur < 0.5) c = mix(c, ${DCELL_FOGC}, smoothstep(0.40, 0.80, length(vC) / uMLim));   // (from 0.4: the outer ones sink sooner, the near ones stand out)
  // (around you: gone by the far sphere, to the backdrop's colour, in AR to the room: diveFogA)
  gl_FragColor = diveFogA(c, 1.0, uDFade.y > 0.0 ? smoothstep(uDFade.x, uDFade.y, length(vC)) : 0.0);
}`,
      side: THREE.DoubleSide,
    });
    mk.mito = new THREE.InstancedMesh(mg, mm, ms.length);
    // (the bench's dive2.mito, dive.js dxAb: the shader's two lines for the other shape; the geometry swaps in update)
    const msw = [[false, mCut(NR), mCut(!NR), 'mito'], [false, mDe(NR), mDe(!NR), 'mito']];
    dxReg(mm, () => { msw[0][0] = msw[1][0] = !dcellNr(NR) !== !NR; return msw; });
    // nearest the focus first (the rings), each placed less the focus, turned about up (three's turn is the other way)
    const mc = new Float64Array(ms.length * 3);
    ms.forEach((o, k) => { mc[3 * k] = o.p[0]; mc[3 * k + 1] = o.p[1]; mc[3 * k + 2] = o.p[2]; });
    mk.RM = diveRings(mc, F, 0.05);
    const M4 = new THREE.Matrix4(), Q4 = new THREE.Quaternion(), V3 = new THREE.Vector3(), S3 = new THREE.Vector3(1 / Uc, 1 / Uc, 1 / Uc), Y = new THREE.Vector3(0, 1, 0);
    mk.RM.order.forEach((k, j) => {
      const o = ms[k];
      M4.compose(V3.set(o.p[0] - F[0], o.p[1] - F[1], o.p[2] - F[2]), Q4.setFromAxisAngle(Y, -o.a), S3);
      mk.mito.setMatrixAt(j, M4);
    });
    mk.mito.instanceMatrix.needsUpdate = true;
    // --------------------------------------------------------------------------- the endoplasmic reticulum --
    // rough sheets in stacks beside the nucleus: each sheet part of a sphere about the nucleus's middle, drawn as its
    // level lines (horizontal, so the plane drops a segment whole; each carries its middle for the core)
    const nC = [0, D.NY, 0], segs = [];
    for (let st2 = 0; st2 < 7; st2++) {
      const az = rnd() * Math.PI * 2, el = (rnd() - 0.6) * 1.2, span = 0.5 + 0.3 * rnd(), spanE = 0.35 + 0.25 * rnd();
      for (let sh = 0; sh < 3; sh++) {
        const R = RNc + (1.1 + 0.6 * sh + 0.15 * (st2 % 3)) / Uc;
        for (let e = el - spanE; e <= el + spanE; e += 0.42 / Uc / R) {
          const y = nC[1] + R * Math.sin(e), rr = R * Math.cos(e), n = Math.max(3, Math.round(span * rr * Uc / 0.3));
          for (let k = 0; k < n; k++) {
            const a0 = az - span / 2 + span * k / n, a1 = a0 + span / n, wob = 0.15 / Uc * Math.sin(5 * a0 + sh);
            const p0 = [rr * Math.cos(a0) + wob, y, rr * Math.sin(a0)], p1 = [rr * Math.cos(a1) + wob, y, rr * Math.sin(a1)];
            if (set.sdf(p0) < -0.06 && set.sdf(p1) < -0.06) segs.push(p0, p1);
          }
        }
      }
    }
    const mids = new Float64Array(segs.length / 2 * 3);
    for (let k = 0; k < segs.length / 2; k++) for (let c = 0; c < 3; c++) mids[3 * k + c] = (segs[2 * k][c] + segs[2 * k + 1][c]) / 2;
    mk.RE = diveRings(mids, F, 0.05);
    const ep = new Float32Array(segs.length * 3), em = new Float32Array(segs.length * 3);
    mk.RE.order.forEach((k, j) => {
      for (let v = 0; v < 2; v++) for (let c = 0; c < 3; c++) { ep[3 * (2 * j + v) + c] = segs[2 * k + v][c] - F[c]; em[3 * (2 * j + v) + c] = mids[3 * k + c] - F[c]; }
    });
    mk.eg = new THREE.BufferGeometry();
    mk.eg.setAttribute('position', new THREE.BufferAttribute(ep, 3)); mk.eg.setAttribute('aM', new THREE.BufferAttribute(em, 3));
    mk.eg.computeBoundingSphere();
    const lm = new THREE.ShaderMaterial({
      uniforms: mk.u,
      vertexShader: `${DCELL_FLAT}
attribute vec3 aM; varying vec3 vC;
bool dcOut(vec3 c) { if (uDSur > 0.5) return diveCh(c) || dot(c, c) > uDFar * uDFar; return c.y > uPlane || c.y < uCoreB || dot(c.xz, c.xz) > uCoreR * uCoreR; }
void main() { vC = (uCI * modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  if (dcOut((uCI * modelMatrix * vec4(aM, 1.0)).xyz)) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); }`,
      fragmentShader: `${fogF}
uniform vec3 uDFog; uniform vec2 uDFade;
${DIVE_FOGA}
void main() { vec3 c = dcellFog(vec3(0.62, 0.74, 0.92)); gl_FragColor = diveFogA(c, 1.0, uDFade.y > 0.0 ? smoothstep(uDFade.x, uDFade.y, length(vC)) : 0.0); }`,
    });
    mk.er = new THREE.LineSegments(mk.eg, lm);
    // ------------------------------------------------------------------------------------------------ glycogen --
    // rosettes in patches away from the nucleus: points of their true size (about 0.15 µm), under a pixel faint
    const gp = [];
    for (let n = 0; n < 70 && gp.length < 5600 * 3; n++) {
      const c = [(rnd() * 2 - 1) * (HX - 0.15), (rnd() * 2 - 1) * (HY - 0.15), (rnd() * 2 - 1) * (HZ - 0.15)];
      if (Math.hypot(c[0] - nC[0], c[1] - nC[1], c[2] - nC[2]) < RNc + 0.25) continue;
      for (let k = 0; k < 80; k++) {
        const p = [c[0] + K.gauss(rnd) * 0.07, c[1] + K.gauss(rnd) * 0.07, c[2] + K.gauss(rnd) * 0.07];
        if (set.sdf(p) < -0.02 && Math.hypot(p[0] - nC[0], p[1] - nC[1], p[2] - nC[2]) > RNc + 0.05) gp.push(p);
      }
    }
    const gc = new Float64Array(gp.length * 3);
    gp.forEach((p, k) => { gc[3 * k] = p[0]; gc[3 * k + 1] = p[1]; gc[3 * k + 2] = p[2]; });
    mk.RG = diveRings(gc, F, 0.05);
    const ga = new Float32Array(gp.length * 3);
    mk.RG.order.forEach((k, j) => { for (let c = 0; c < 3; c++) ga[3 * j + c] = gp[k][c] - F[c]; });
    mk.gg = new THREE.BufferGeometry();
    mk.gg.setAttribute('position', new THREE.BufferAttribute(ga, 3)); mk.gg.computeBoundingSphere();
    const gm = new THREE.ShaderMaterial({
      uniforms: Object.assign({ uD: { value: 0.15 / Uc }, uPx: K.U.uPx }, mk.u),
      vertexShader: `uniform float uD, uPx; varying float vA; varying vec3 vC;
void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; vC = (uCI * modelMatrix * vec4(position, 1.0)).xyz;
  float px = uD * uPx * projectionMatrix[1][1] / max(-mv.z, 1e-6); vA = clamp(px * px, 0.0, 1.0); gl_PointSize = clamp(px, 1.0, 48.0); }`,
      fragmentShader: `${fogF}
varying float vA;
void main() { vec2 c = gl_PointCoord - 0.5; if (dot(c, c) > 0.25) discard; gl_FragColor = vec4(dcellFog(vec3(0.95, 0.78, 0.88)), vA); }`,
      transparent: true, depthWrite: false,
    });
    diveClip(gm);
    mk.gly = new THREE.Points(mk.gg, gm);
    // ------------------------------------------------------------------------------------------------ the speck --
    // where our cell lies, under the cut, until it is a dozen pixels wide: soft, over the tissue (no depth test)
    const sg = new THREE.BufferGeometry();
    sg.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-F[0], -F[1], -F[2]]), 3));
    mk.pm = new THREE.ShaderMaterial({
      uniforms: { uCol: { value: new THREE.Color(Math.min(1, col[0] * 1.15), Math.min(1, col[1] * 1.2), Math.min(1, col[2] * 1.2)) }, uW: { value: 1 }, uD: { value: 2 }, uPx: K.U.uPx },
      vertexShader: `uniform float uD, uPx; varying float vA;
void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv;
  float px = uD * uPx * projectionMatrix[1][1] / max(-mv.z, 1e-6); vA = clamp(px * px, 0.0, 1.0); gl_PointSize = clamp(px, 1.0, 64.0); }`,
      fragmentShader: `uniform vec3 uCol; uniform float uW; varying float vA;
void main() { vec2 c = gl_PointCoord - 0.5; float d = dot(c, c); if (d > 0.25) discard; gl_FragColor = vec4(uCol, uW * vA * 0.7 * (1.0 - smoothstep(0.12, 0.25, d))); }`,
      transparent: true, depthWrite: false, depthTest: false,
    });
    diveClip(mk.pm);
    mk.speck = new THREE.Points(sg, mk.pm);
    // (inside first, then the nucleus (nucleus.js, 10 to 12 + 3 (i + 1)), then the glass over both, so the dome under the
    // plane is veiled as the mitochondria are and no pore shows through a mitochondrion still unseen; the glass is clear
    // over our nucleus's own cut (dlobCell's alpha); the speck, drawn only before the cut opens, where it was)
    mk.box.renderOrder = 10 + 3 * i; mk.mito.renderOrder = 10.3 + 3 * i; mk.er.renderOrder = 10.5 + 3 * i; mk.gly.renderOrder = 10.7 + 3 * i;
    mk.cap.renderOrder = 12.5 + 3 * (i + 1); mk.speck.renderOrder = 12 + 3 * i;
    for (const o of [mk.box, mk.cap, mk.mito, mk.er, mk.gly, mk.speck]) { o.frustumCulled = false; o.visible = false; }
    set.mats.push(bm, cm, mm, lm, gm, mk.pm);
    set.group.add(mk.box, mk.mito, mk.er, mk.gly, mk.cap, mk.speck);
    set.prime = [sg, bg, cg, mg, mk.eg, mk.gg];
  }
  return set;
};
