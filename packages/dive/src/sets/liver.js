// The liver (WP5; src/SPEC.md sections 2 to 5, band 6 "The liver"): micro's liver model (ORGAN3D 'liver', with the
// gallbladder's edge under it) where it lies in the person (body.js), its capsule glossy, its surface showing the
// honeycomb of lobules through it; near the focus its top is a dome (radius DBODY.Rd) drawn finely (a polar patch about
// the dome's top, rings 1.15 times apart, drawn only where they are between about 2 px and the view), and the model's
// own vertices near it are laid onto that dome, so the two agree. Once the section plane comes under the dome's top
// its cut face shows the lobules: hexagons of size_lobule (FACTS) with a central vein in each and portal triads (a
// vein, an artery, a bile duct) at the corners, plates of cells running like spokes once they are large on screen, the
// hexagons rougher further from the focus (the neat hexagon is the textbook's drawing).
//   Frame: one unit is size_liver / 2 (the model's own radius), axes the content's (body.js's child.q is the identity),
// the origin the dome's centre (DBODY.C). Child: the lobule, its origin DBODY.Dl (six lobules) under the dome's top,
// straight under it; the honeycomb's lattice has a cell centred there (flat sides to +x and -x, corners to +z and -z of
// the lobule's frame, centres size_lobule apart), so the lobule level's own hexagon (lobule.js) sits on one of these.
// Illustrative: the dome's radius, the depth of the lobule, the triads' layout, the colours (ours: below the limit of light
// nothing has colour, and the cut face is not a stain).

// the honeycomb's fill: the plates' picture (lobule.js) averaged over a lobule, as rendered (measured on the page)
const DL_FILL_C = '0.58, 0.32, 0.33';
// the honeycomb in GLSL: q in lattice units (size_lobule) about the child lobule's centre, in the liver frame's x, z
const DLIVER_HEX = `
vec2 dlHexC(vec2 q) {
  float r = q.y / 0.8660254, c = q.x - 0.5 * r, x = c, z = r, y = -x - z;
  float rx = floor(x + 0.5), ry = floor(y + 0.5), rz = floor(z + 0.5);
  float dx = abs(rx - x), dy = abs(ry - y), dz = abs(rz - z);
  if (dx > dy && dx > dz) rx = -ry - rz; else if (dy > dz) ry = -rx - rz; else rz = -rx - ry;
  return vec2(rx + 0.5 * rz, 0.8660254 * rz);
}
// the warp that roughens the lattice away from the focus's lobule (none within a cell or so of it: no noise there, the
// lobules' round of 4 December 2026, -1.1 ms at s 139 and -0.75 ms at s 150 on the Quest, job 20261204-044719-sitk;
// the bench's dive.warp0, dive.js dxAb: false computes the noise at weight 0 again, as before)
vec2 dlWarp(vec2 q) {
  float a = 0.24 * smoothstep(1.2, 3.2, length(q)); if (a <= 0.0) return q;
  return q + a * (vec2(diveNoise(vec3(q * 0.55, 1.7)), diveNoise(vec3(q * 0.55, 8.3))) - 0.5) * 2.0;
}
// x: distance to the cell's edge (0.5 at its centre), y: distance to its centre, z: to its nearest corner; w: the corner's
// angle (radians)
vec4 dlHexW(vec2 w) {
  vec2 c = dlHexC(w), l = w - c;
  float e = 0.5 - max(abs(l.x), max(abs(dot(l, vec2(0.5, 0.8660254))), abs(dot(l, vec2(-0.5, 0.8660254)))));
  float an = atan(l.y, l.x), k = floor((an - 0.5235988) / 1.0471976 + 0.5), ca = 0.5235988 + 1.0471976 * k;
  return vec4(e, length(l), length(l - vec2(cos(ca), sin(ca)) * 0.5773503), ca);
}
vec4 dlHex(vec2 q) { return dlHexW(dlWarp(q)); }   // (dlHexW: for a shader that has the warped point already)
// The honeycomb's look, one function for both cut faces (liver.js's and lobule.js's: they must agree pixel for pixel).
// The fill is the mean of the plates' picture seen from afar (lobule.js: dark cells, pale sinusoids), a little darker
// about the central vein, warmer at the rim (zonation); tx the octave the face has, rel the relief's weight (0 far around
// you), a wet sheen on its bright grains. One light in the tissue's plane (the 3D light's x, z) turns the distance
// fields into relief.
const vec3 DL_FILL = vec3(${DL_FILL_C});
const vec2 DL_L2 = vec2(-0.57, 0.82);
const vec3 DL_CAPS = vec3(0.53, 0.22, 0.17);   // (the capsule as it shows round the cut: mk.lm's look from straight above, body.js's dome colour)
const vec3 DL_FLAT = DL_FILL * 0.93;   // (the honeycomb's mean with its veins and tracts: the flat look past the room's rim)
vec3 dlFill(float tx, vec4 h, float see, float rel) {
  vec3 c = DL_FILL * (0.88 + 0.24 * tx);
  float rr = h.y / 0.55;
  // (a wider spread, 0.72 + 0.42, was tried in the fix round of 3 December 2026: it turned the pop sweep red at Z -1.68,
  // 0.033 against 0.0296, the honeycomb's contrast moving under the zoom; kept as it was)
  c *= mix(1.0, 0.80 + 0.26 * smoothstep(0.1, 0.8, rr), see);
  c = mix(c, c * vec3(1.06, 1.0, 0.94), see * smoothstep(0.5, 1.0, rr));
  return c + vec3(0.10, 0.07, 0.06) * rel * smoothstep(0.62, 0.9, tx);
}
// the plates seen from afar: a soft radial grain of light lines (the sinusoids) on the fill, its mean unchanged, from a
// lobule of 50 px until the plates themselves come in (k: 0 to 1, the faces' own ramp)
vec3 dlStreak(vec3 c, vec2 lc, vec4 h, float k) {
  if (k <= 0.0) return c;
  float v = 0.5 + 0.5 * cos(atan(lc.y, lc.x) * 40.0 + 9.0 * h.y), s4 = v * v * v * v;
  return c * (1.0 + 0.4 * k * smoothstep(0.08, 0.16, h.y) * (s4 - 0.273));
}
// the corner's own hash (the same small hash as lobule.js's dlobHash; corners on integers: no float error splits one)
float dlCornerH(vec2 cc) {
  vec2 k = floor(cc * 3.4641016 + 0.5);
  float a = mod(k.x * 73.0 + k.y * 151.0 + 4099.0, 1021.0), b = mod(a * a + 7.0, 1021.0);
  return mod(b * (a + 1.0) + 11.0, 1021.0) / 1021.0;
}
// a vessel's lumen as a hole: dark, the wall away from the light lit as a crescent; d from its centre, r its radius
vec3 dlHole(vec3 deep, vec3 wall, vec2 d, float r, float rel) {
  float l = length(d), cr = max(0.0, -dot(d / max(l, 1e-6), DL_L2)) * smoothstep(0.35 * r, 0.95 * r, l);
  return mix(deep, wall, (0.25 + 0.75 * rel) * cr);
}
// the features over the fill c: the faint edge between lobules (human lobules have no walls), the central vein as a
// lumen with a pale lining and a lip that rolls down into it, one portal tract a corner (raised: a portal vein, the
// largest, thin-walled and oval; a hepatic artery, small, round, thick-walled; a bile duct, a pale ring), laid out by
// the corner, not the lobule, so the three lobules meeting there paint one tract
vec3 dlFeat(vec3 c, vec2 lc, vec2 cid, vec4 h, float see, float aa, float rel) {
  // (while a lobule is under about 40 px its vein and tract are a few pixels: held at half strength, so the fine dark
  // dots do not swim as the zoom resamples them)
  see *= mix(1.0, 0.35, smoothstep(0.03, 0.10, aa));
  c = mix(c, vec3(0.74, 0.50, 0.50), 0.4 * see * (1.0 - smoothstep(0.01, 0.01 + aa, h.x)));
  vec2 rd = lc / max(h.y, 1e-5);
  float lip = smoothstep(0.060, 0.074, h.y) - smoothstep(0.074, 0.115, h.y);
  c *= 1.0 - rel * 0.28 * dot(rd, DL_L2) * lip;
  float cv = 1.0 - smoothstep(0.065 - aa, 0.065 + aa, h.y), cvr = 1.0 - smoothstep(0.074 - aa, 0.074 + aa, h.y);
  c = mix(c, vec3(0.86, 0.64, 0.62), 0.7 * see * (cvr - cv));
  c = mix(c, dlHole(vec3(0.13, 0.02, 0.04), vec3(0.62, 0.16, 0.16), lc, 0.065, rel), see * cv);
  vec2 cdir = vec2(cos(h.w), sin(h.w)), cn = lc - cdir * 0.5773503;
  float ln = length(cn);
  if (ln > 0.13) return c;
  float tri = 1.0 - smoothstep(0.085 - aa, 0.085 + aa, ln);
  vec2 cd = cn / max(ln, 1e-5);
  c *= 1.0 + rel * 0.22 * dot(cd, DL_L2) * (smoothstep(0.060, 0.085, ln) - smoothstep(0.085, 0.12, ln));
  c = mix(c, vec3(0.80, 0.62, 0.58) * (1.0 + rel * 0.10 * dot(cn / 0.085, DL_L2)), see * tri);
  float ta = 6.2831853 * dlCornerH(cid + cdir * 0.5773503);
  vec2 t1 = vec2(cos(ta), sin(ta)), t2 = vec2(-t1.y, t1.x);
  // the portal vein: an oval, a thin pale wall
  vec2 dv = cn + t1 * 0.032, ev = vec2(dot(dv, t1) * 1.2, dot(dv, t2) * 0.86);
  float lv = length(ev), pv = 1.0 - smoothstep(0.036 - aa, 0.036 + aa, lv), pw = 1.0 - smoothstep(0.031 - aa, 0.031 + aa, lv);
  c = mix(c, vec3(0.88, 0.70, 0.70), see * pv);
  c = mix(c, dlHole(vec3(0.20, 0.03, 0.07), vec3(0.58, 0.16, 0.22), dv, 0.031, rel), see * pw);
  // the artery: a thick bright wall, a small red lumen
  float la = length(cn - t1 * 0.030 - t2 * 0.024);
  c = mix(c, vec3(0.92, 0.52, 0.50), see * (1.0 - smoothstep(0.015 - aa, 0.015 + aa, la)));
  c = mix(c, vec3(0.80, 0.08, 0.10), see * (1.0 - smoothstep(0.006 - aa, 0.006 + aa, la)));
  // the bile duct: a pale ring of cells about a small lumen
  float lb = length(cn - t1 * 0.024 + t2 * 0.030);
  c = mix(c, vec3(0.70, 0.80, 0.50), see * (1.0 - smoothstep(0.004, 0.004 + aa, abs(lb - 0.011))));
  return c;
}
`;
dxTxt('warp0', 'float a = 0.24 * smoothstep(1.2, 3.2, length(q)); if (a <= 0.0) return q;', () => (dxAb('warp0', true) === false ? 'float a = 0.24 * smoothstep(1.2, 3.2, length(q));' : ''));

SETS.liver = function (K) {
  DIVE.medKey = true;   // (the re-keyed inside, lobule.js's: the medium matches, dive.js DIVE_MED_KEY)
  const { THREE } = K, set = K.newSet('liver'), B = DBODY, Lkey = DIVE_LKEY.liver, L = ZL(Lkey), Ul = ZF('size_liver') / 2;
  const toL = p => B.rotP([p[0] - B.C[0], p[1] - B.C[1], p[2] - B.C[2]]).map(v => v / Ul);   // (P metres -> liver units)
  const child = { at: toL(B.lobule0), q: [0, 0, 0, 1] };
  const Rd = B.Rd / Ul, D = ZF('size_lobule') / Ul, topY = Rd;   // (the dome's radius and top over the origin, liver units)
  const col = K.rgb(DCOL.liver), mk = {}, DV = [0, 0, 0, 0];
  // the patch's rings: radii about the dome's top (liver units), 1.15 apart, from about 20 µm to 5 cm
  const RR = [0];
  for (let r = 2e-5 / Ul; r < 0.05 / Ul; r *= 1.15) RR.push(r);
  const NA = 64;
  const st = Z => {
    const f = Math.pow(10, L - Z), lf = L - Z, plane = 0.4 / f;   // (the plane over the focus, liver units)
    const F = set.F || [0, topY - B.Dl / Ul, 0], above = topY - F[1];   // (the dome's top over the focus)
    const wS = diveTier(f, DIVE_TIER.speck[0], DIVE_TIER.speck[1]), wB = diveTier(f, -1.7, null);
    const h = above - plane;   // (how far the plane is under the dome's top)
    const cutR = h > 0 ? Math.sqrt(Math.max(0, h * (2 * Rd - h))) * f : 0;   // (the cut disc's radius, view units)
    // the capsule is all under the cut face once the cut disc covers the view (or the core) with room to spare
    const capsule = wB > 0.003 && cutR < 1.6 * DIVE.lim;
    return { f, lf, plane, wS, wB, h, cutR, cut: h > 0, capsule, patch: capsule && f > 3 };   // (the patch: once the wall above opens, Z under -1.2)
  };
  // the patch's rings drawn at scale s: between about 2 px wide and the view (or the core)
  const rings = s => {
    const pxu = divePxu(s);
    let i0 = 0, i1 = RR.length - 1;
    while (i0 < RR.length - 2 && RR[i0 + 1] * pxu < 2) i0++;
    while (i1 > i0 + 1 && RR[i1 - 1] * s > DIVE.lim * 1.2) i1--;
    _ri[0] = i0; _ri[1] = i1; return _ri;   // (one kept array: nothing allocated a frame)
  }, _ri = [0, 0];
  Object.assign(set, {
    L, Lkey, child, childKey: 'lobule', params: {}, labels: [], anchors: { focus: [0, 0, 0] }, atlas: [],
    tiers: { speck: DIVE_TIER.speck, shape: [-1.7, -0.8], detail: [-0.8, 2.5], context: [0.3, 2.5] }, prime: [],
    build(K2, F) {
      set.F = F;
      const O = DUSE_MICRO_ORGANS();
      if (!O.build(['liver'], 60)) return true;
      makeAll(F, O);
      return false;
    },
    update(P) {
      const w = st(P.dz), s = w.f;
      if (!mk.coarse) return;
      mk.speck.visible = w.wS > 0.003; mk.pm.uniforms.uW.value = w.wS;
      mk.coarse.visible = w.capsule; mk.patch.visible = w.patch;
      const pxu = divePxu(s), u = mk.lm.uniforms;
      u.uW.value = w.wB; u.uPxl.value = pxu * D;
      mk.lm.transparent = mk.lm2.transparent = w.wB < 0.999; mk.lm.depthWrite = mk.lm2.depthWrite = w.wB >= 0.999;
      if (w.patch) { const r = rings(s), i0 = r[0], i1 = r[1]; mk.pg.setDrawRange(i0 * NA * 6, (i1 - i0) * NA * 6); }
      // (under lobule.js's face, the same picture, once that covers the view or the core: not drawn twice, WP9)
      // (around you: once the lobule's ball has the clear room's radius, its floor and room cover everything this face and
      // its room would show inside the dome, and the floor past the rim is behind the dome: neither is drawn, A/B on the
      // headset: the liver's level cost 3 ms in the lobules band)
      const lob = DIVE.sets && DIVE.sets.lobule, fr = lob && lob.faceR ? lob.faceR(P.dz) : 0, under = DIVE.sur.on ? fr >= DIVE.cut : fr >= 1.1 * DIVE.lim;
      // (around you the lobule's face reaches less far than the floor: this one is left out inside it, and its room inside
      // the same growing ball about the focus, where the lobule's room is: never two octave shaders on one pixel, never a
      // swap of the whole room)
      mk.fm.uniforms.uUnder.value = DIVE.sur.on ? fr : 0;
      mk.face.visible = w.cut && w.wB > 0.003 && !under;
      // (around you, the capsule over the clear room's top and the lobule's ball past its rim: what is left of the liver
      // stands outside the dome, behind its rooms)
      if (under && DIVE.sur.on && 2 * B.Dl * Math.pow(10, -P.dz) > 1.05 * DIVE.u.uDCeil.value) mk.coarse.visible = mk.patch.visible = false;
      if (mk.face.visible) { const c = mk.fm.uniforms; c.uK.value = 1 / s; c.uPxl.value = pxu * D; }
      u.uCutR.value = w.cut && w.wB > 0.003 ? 0.999 * w.cutR / s : 0;
    },
    // the dome's ball in view units from the focus at Z, [x, y, z, r] (content frame; one array, kept): the lobule's room
    // stays inside it around you (diveRoom), so over the capsule the body's wall is the room, never lobules
    domeV(Z) {
      if (!set.domeC && set.F) set.domeC = dqRot(DIVE.Q.liver, set.F.map(x => -x));   // (once: no allocation a frame)
      const s = Math.pow(10, L - Z), c = set.domeC || DV;
      DV[0] = c[0] * s; DV[1] = c[1] * s; DV[2] = c[2] * s; DV[3] = Rd * s;
      return DV;
    },
    // the fraction of the view the liver covers: its cut disc, or (under the opened wall) the dome about the focus
    cover(Z, view = 1) {
      const w = st(Z);
      if (w.wB <= 0.003) return 0;
      if (w.cut) return Math.max(diveDiscCover(0, w.cutR, view), w.f > 10 ? 1 : 0);
      return w.f > 10 ? 1 : diveDiscCover(0, Math.min(1, w.f) * 0.8, view);
    },
    sdf: p => Math.hypot(p[0], p[1], p[2]) - Rd,   // (the dome: the liver about the focus)
    contains(p, r = 0) { return set.sdf(p) + r <= 1e-12; },
    counts(Z) {
      const w = st(Z), lf = L - Z;
      if (lf < DIVE_TIER.min || lf > diveTMax(DIVE_CHAIN.indexOf('liver')) || !mk.coarse) return { draws: 0, tris: 0, points: 0, segs: 0 };
      let draws = 0, tris = 0, points = 0;
      if (w.wS > 0.003) { draws++; points++; }
      if (w.capsule) { draws++; tris += mk.coarse.geometry.index.count / 3; }
      if (w.patch) { const [i0, i1] = rings(w.f); draws++; tris += 2 * NA * (i1 - i0); }
      if (w.cut && w.wB > 0.003) { draws++; tris += 2; }
      return { draws, tris: Math.round(tris), points, segs: 0 };
    },
  });

  function makeAll(F, O) {
    const g0 = O.lite('liver'), nv = g0.pos.length / 3;   // (the lighter copy: the patch draws the dome near the focus)
    // the model where it lies (P metres): centre cx, cy and the radius size_liver / 2; its front surface over the dome's
    // top is found, and the model raised or lowered so that surface is at the dome's top
    const r = Ul, cx = -0.035 * B.k, cy = 0.235 * B.k, A = B.A;
    let best = -Infinity;
    for (let v = 0; v < nv; v++) {
      const x = cx + g0.pos[3 * v] * r, y = cy + g0.pos[3 * v + 1] * r;
      if (Math.hypot(x - A[0], y - A[1]) < 0.012 * B.k && g0.nrm[3 * v + 2] > 0) best = Math.max(best, g0.pos[3 * v + 2] * r);
    }
    const cz = A[2] - (isFinite(best) ? best : 0.5 * r);
    // laid onto the dome near its top (fully within 5 cm, where the patch is, blending out by 6.5 cm): z and the normal,
    // front faces only
    const C = B.C, rho0 = 0.05 * B.k, rho1 = 0.065 * B.k, sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    const pos = new Float32Array(nv * 3), nrm = new Float32Array(nv * 3);
    for (let v = 0; v < nv; v++) {
      const p = [cx + g0.pos[3 * v] * r, cy + g0.pos[3 * v + 1] * r, cz + g0.pos[3 * v + 2] * r];
      let n = [g0.nrm[3 * v], g0.nrm[3 * v + 1], g0.nrm[3 * v + 2]];
      const rh = Math.hypot(p[0] - C[0], p[1] - C[1]), wv = n[2] > 0.1 && rh < B.Rd ? 1 - sm(rho0, rho1, rh) : 0;
      if (wv > 0) {
        const zd = C[2] + Math.sqrt(B.Rd * B.Rd - rh * rh), nd = [(p[0] - C[0]) / B.Rd, (p[1] - C[1]) / B.Rd, (zd - C[2]) / B.Rd];
        p[2] += (zd - p[2]) * wv;
        n = n.map((x, i) => x + (nd[i] - x) * wv);
        const l = Math.hypot(...n) || 1; n = n.map(x => x / l);
      }
      const q = toL(p), nr = B.rotP(n);
      for (let c = 0; c < 3; c++) { pos[3 * v + c] = q[c] - F[c]; nrm[3 * v + c] = nr[c]; }
    }
    const cg = new THREE.BufferGeometry();
    cg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); cg.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
    cg.setAttribute('color', new THREE.BufferAttribute(g0.col, 3));
    cg.setIndex(new THREE.BufferAttribute(g0.idx, 1)); cg.computeBoundingSphere();
    // the patch: a polar grid on the dome about its top (liver frame: the top is straight over the origin), one colour
    const np = RR.length * NA, pp = new Float32Array(np * 3), pn = new Float32Array(np * 3), pc = new Float32Array(np * 3), idx = [];
    const lc = [0.56, 0.22, 0.16];
    for (let i = 0; i < RR.length; i++) for (let j = 0; j < NA; j++) {
      const a = (j + 0.5 * (i & 1)) / NA * Math.PI * 2, x = RR[i] * Math.cos(a), z = RR[i] * Math.sin(a), y = Math.sqrt(Math.max(0, Rd * Rd - x * x - z * z)), v = i * NA + j;
      pp[3 * v] = x - F[0]; pp[3 * v + 1] = y - F[1]; pp[3 * v + 2] = z - F[2];
      pn[3 * v] = x / Rd; pn[3 * v + 1] = y / Rd; pn[3 * v + 2] = z / Rd;
      pc[3 * v] = lc[0]; pc[3 * v + 1] = lc[1]; pc[3 * v + 2] = lc[2];
    }
    for (let i = 0; i + 1 < RR.length; i++) for (let j = 0; j < NA; j++) {
      const a = i * NA + j, b = i * NA + (j + 1) % NA, c = (i + 1) * NA + j, d = (i + 1) * NA + (j + 1) % NA;
      idx.push(a, c, b, b, c, d);
    }
    mk.pg = new THREE.BufferGeometry();
    mk.pg.setAttribute('position', new THREE.BufferAttribute(pp, 3)); mk.pg.setAttribute('normal', new THREE.BufferAttribute(pn, 3));
    mk.pg.setAttribute('color', new THREE.BufferAttribute(pc, 3));
    mk.pg.setIndex(np > 65535 ? new THREE.Uint32BufferAttribute(idx, 1) : new THREE.Uint16BufferAttribute(idx, 1)); mk.pg.computeBoundingSphere();
    // the capsule's look (the model and the patch alike): lit, glossy, the lobules faint under it once each is over a few
    // pixels (lighter edges, a darker dot at each centre); q: the honeycomb's lattice about the child lobule
    const hexO = [child.at[0] - F[0], child.at[2] - F[2]];
    const lv = `attribute vec3 color; varying vec3 vN, vV, vX, vC;
void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = -mv.xyz; vX = position; vC = color; gl_Position = projectionMatrix * mv; }`;
    const lf = `uniform float uW, uPxl, uD, uCutR; uniform vec2 uHex; uniform vec3 uDc; varying vec3 vN, vV, vX, vC;
${DIVE_OCTAVE}
${DLIVER_HEX}
void main() {
  // (straight under the cut disc everything of the capsule is behind the cut face; its chords, a hair under the dome,
  // showed through the face's push back as pale lines across the disc)
  vec2 xd = vX.xz - uDc.xz; if (dot(xd, xd) < uCutR * uCutR) discard;
  vec3 n = normalize(vN), v = normalize(vV), l = normalize(vec3(-0.45, 0.6, 0.65));
  if (dot(n, v) < 0.0) n = -n;
  float df = max(dot(n, l), 0.0), hemi = 0.5 + 0.5 * n.y, fr = pow(1.0 - max(dot(n, v), 0.0), 2.4), sp = pow(max(dot(reflect(-l, n), v), 0.0), 40.0);
  vec2 q = (vX.xz - uHex) / uD;
  float see = smoothstep(4.0, 12.0, uPxl);
  vec4 h = see > 0.0 ? dlHex(q) : vec4(0.5, 0.5, 1.0, 0.0);
  float edge = (1.0 - smoothstep(0.0, max(0.02, 1.5 / uPxl), h.x)) * see, dot0 = (1.0 - smoothstep(0.05, 0.05 + max(0.01, 1.5 / uPxl), h.y)) * see;
  vec3 c = vC * (0.9 + 0.2 * diveOctave(vX / uD, 4.0, uPxl)) * (1.0 + 0.22 * edge - 0.35 * dot0);
  // (a little light of its own, so the destination is the glowing organ; a pale rose rim; the gloss and a broad sheen)
  float sb = pow(max(dot(reflect(-l, n), v), 0.0), 8.0);
  vec3 col = c * (0.31 + 0.24 * hemi + 0.7 * df) + vec3(1.0, 0.78, 0.76) * fr * 0.32 + vec3(0.9, 0.85, 0.8) * (sp * 0.55 + sb * 0.10);
  gl_FragColor = vec4(col, uW);
}`;
    const U = { uW: { value: 1 }, uPxl: { value: 1 }, uD: { value: D }, uHex: { value: new THREE.Vector2(hexO[0], hexO[1]) }, uCutR: { value: 0 }, uDc: { value: new THREE.Vector3(-F[0], -F[1], -F[2]) } };
    mk.lm = new THREE.ShaderMaterial({ uniforms: U, vertexShader: lv, fragmentShader: lf });
    mk.lm2 = new THREE.ShaderMaterial({ uniforms: U, vertexShader: lv, fragmentShader: lf, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
    diveClip(mk.lm, { shell: true }); diveClip(mk.lm2, { shell: true });
    mk.coarse = new THREE.Mesh(cg, mk.lm); mk.patch = new THREE.Mesh(mk.pg, mk.lm2);
    mk.coarse.frustumCulled = mk.patch.frustumCulled = false;
    // ------------------------------------------------------------------------------------------- the cut face --
    // inside the dome under the plane: the lobules. The same quad as every level's cut face, writing depth, pushed back
    // a little, so the lobule level's cut face still draws over it
    const qi = new THREE.Matrix3().setFromMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion(...DIVE.Q.liver).invert()));
    const fg = new THREE.PlaneGeometry(12, 12, 1, 1).rotateX(-Math.PI / 2);
    mk.fm = new THREE.ShaderMaterial({
      uniforms: { uQi: { value: qi }, uK: { value: 1 }, uPxl: { value: 1 }, uD: { value: D }, uHex: { value: new THREE.Vector2(hexO[0], hexO[1]) },
        uCd: { value: new THREE.Vector3(-F[0], -F[1], -F[2]) }, uRd: { value: Rd } },
      vertexShader: `uniform mat4 uRootW; uniform float uPlane; varying vec3 vP;
${DIVE_FACE_V}
void main() { vP = diveFaceP(position); gl_Position = projectionMatrix * viewMatrix * uRootW * vec4(vP, 1.0); }`,
      fragmentShader: `uniform mat3 uQi; uniform float uK, uPxl, uD, uRd; uniform vec2 uHex; uniform vec3 uCd; varying vec3 vP;
${DIVE_OCTAVE}
${DLIVER_HEX}
${DIVE_FACE_F}
uniform float uUnder, uPlane;
void main() {
  if (diveFaceCut(vP) || (vP.y < uPlane + 1e-4 && dot(vP.xz, vP.xz) < uUnder * uUnder)) discard;
  diveOctK = diveFarK(vP); diveLodW = diveLodAt(vP);
  vec3 p = uQi * vP * uK, pc = p - uCd;
  if (dot(pc, pc) > uRd * uRd) discard;
  // (around you, past the clear room's rim: the flat mean of this look, diveFlatAt)
  float fw = diveFlatAt(vP); vec3 cf = DL_FLAT;
  if (fw >= 1.0) { gl_FragColor = vec4(diveFaceFog(cf, vP), 1.0); return; }
  vec2 q = (p.xz - uHex) / uD;
  float px = 1.0 / max(uPxl, 1e-6), aa = 1.2 * px;
  float tx = diveOctave(p / uD, 0.6, uPxl);
  float see = smoothstep(3.0, 8.0, uPxl), rel = see * (1.0 - diveLodW) * (1.0 - fw);
  vec3 c;
  if (see > 0.0) {
    vec2 w = dlWarp(q), cid = dlHexC(w), lc = w - cid;
    vec4 h = dlHexW(w);
    c = dlStreak(dlFill(tx, h, see, rel), lc, h, smoothstep(50.0, 150.0, uPxl) * (1.0 - smoothstep(120.0, 220.0, uPxl)));
    // the plates of cells as spokes once a lobule spans 150 px (under lobule.js's face on the page; around you past it)
    float spk = smoothstep(150.0, 400.0, uPxl) * smoothstep(0.08, 0.16, h.y);
    if (spk > 0.0) {
      float ang = atan(lc.y, lc.x), cords = abs(sin(ang * 22.0 + 2.5 * diveNoise(vec3(w * 4.0, 3.1)) + 6.0 * h.y));
      c = mix(c, c * mix(1.0, 1.5, smoothstep(0.8, 0.96, cords)), spk);
    }
    c = dlFeat(c, lc, cid, h, see, aa, rel);
  } else c = dlFill(tx, vec4(0.5), 0.0, 0.0);
  // the opening: the capsule at the rim (a pale line, its section, then a dark lip), the honeycomb from the middle, in
  // shade towards the rim; dep: the plane's depth under the dome's surface here (view units), dpx the same in pixels
  float dr = uRd - sqrt(dot(pc, pc)), dep = dr / uK, dpx = dr * uPxl / uD;
  c = mix(DL_CAPS, c * mix(0.78, 1.0, smoothstep(0.0, 0.12, dep)), smoothstep(0.0, 0.06, dep));
  c = mix(c, DL_CAPS * 0.84, 1.0 - smoothstep(1.5, 4.0, dpx));
  c = mix(c, vec3(0.90, 0.80, 0.76), 0.22 * (1.0 - smoothstep(0.4, 1.4, dpx)));
  gl_FragColor = vec4(diveFaceFog(mix(c, cf, fw), vP), 1.0);
}`,
      side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 2,
    });
    Object.assign(mk.fm.uniforms, DIVE.u, { uUnder: { value: 0 } });
    mk.face = new THREE.Mesh(fg, mk.fm); mk.face.frustumCulled = false;
    diveRoom(K, set, mk.face, DIVE_ROOM_UNDER);   // (around you: the liver round and over you)
    // the speck: one point at the liver's middle
    const sg = new THREE.BufferGeometry();
    sg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(toL([cx, cy, cz]).map((x, i) => x - F[i])), 3));
    mk.pm = new THREE.ShaderMaterial({
      uniforms: { uCol: { value: new THREE.Color(col[0], col[1], col[2]) }, uW: { value: 1 }, uD: { value: 1.6 }, uPx: K.U.uPx },
      vertexShader: `uniform float uD, uPx; varying float vA;
void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv;
  float px = uD * uPx * projectionMatrix[1][1] / max(-mv.z, 1e-6); vA = clamp(px * px, 0.0, 1.0); gl_PointSize = clamp(px, 1.0, 64.0); }`,
      fragmentShader: `uniform vec3 uCol; uniform float uW; varying float vA;
void main() { vec2 c = gl_PointCoord - 0.5; if (dot(c, c) > 0.25) discard; gl_FragColor = vec4(uCol, uW * vA); }`,
      transparent: true, depthWrite: false,
    });
    diveClip(mk.pm);
    mk.speck = new THREE.Points(sg, mk.pm);
    const i = DIVE_CHAIN.indexOf('liver');
    mk.coarse.renderOrder = 10 + 3 * i; mk.patch.renderOrder = 10.5 + 3 * i; mk.face.renderOrder = 11 + 3 * i; mk.speck.renderOrder = 12 + 3 * i;
    set.mats.push(mk.lm, mk.lm2, mk.fm, mk.pm);
    mk.coarse.visible = mk.patch.visible = mk.face.visible = mk.speck.visible = false;
    set.group.add(mk.coarse, mk.patch, mk.face, mk.speck);
    set.prime = [sg, cg, mk.pg, fg, DIVE.roomG];
  }
  return set;
};
