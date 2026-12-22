// All the way in 3, body: a stand-in (src/SPEC.md, "The stand-ins"), in the set contract, until the scene builder S4's own
// file takes its place at this path. A person of tubes and an oval trunk (PL.body's joints and stations), opened by a round hole that grows about the focus.
SETS.body = function (K) {
  const U = ZF('size_person') / 2;
  // the trunk's outline at a height y of P: [centre x, half breadth, middle z, half depth, exponent]
  const ring = y => { const T = PL.body.stations, h = y + .877; let i = 0; while (i < T.length - 2 && h < T[i + 1][0]) i++; const f = stSm(T[i][0], T[i + 1][0], h), [w, a, b] = [1, 2, 3].map(k => T[i][k] + (T[i + 1][k] - T[i][k]) * f); return [.030, w, (a + b) / 2, (a - b) / 2, PL.body.exponent ? PL.body.exponent(h) : 2.4]; };
  const edge = (y, a) => { const [x, w, z, d, n] = ring(y), c = Math.cos(a), s = Math.sin(a); return [x + w * Math.sign(c) * Math.pow(Math.abs(c), 2 / n), y, z + d * Math.sign(s) * Math.pow(Math.abs(s), 2 / n)]; };
  return stStand(K, 'body', { files: ['person', 'organs'], far: 'person.far',
    // (the distance to the trunk's outline, from below: enough for test D)
    sdf(q) {
      const p = diveFromBody(q), [x, w, z, d, n] = ring(p[1]), inside = Math.pow(Math.abs(p[0] - x) / w, n) + Math.pow(Math.abs(p[2] - z) / d, n) < 1;
      let m = 9; for (let j = -6; j <= 6; j++) for (let i = 0; i < 90; i++) { const e = edge(p[1] + j * .015, i / 90 * 2 * Math.PI); m = Math.min(m, Math.hypot(e[0] - p[0], e[1] - p[1], e[2] - p[2])); }
      return (inside ? -m : m) / U;
    },
    parts(F, L, set) {
      const m = new StMesh(), p = v => stP(v, U), T = PL.body.stations, top = T[0][0] - .877, low = T[T.length - 1][0] - .877, skin = [.60, .33, .23], shirt = [.62, .60, .55], cloth = [.10, .16, .28];
      m.rings(30, 40, (j, i) => { const y = top + (low - top) * j / 29, k = j === 0 || j === 29 ? .25 : 1, a = 2 * Math.PI * i / 40, e = edge(y, a), c = ring(y), q = [c[0] + (e[0] - c[0]) * k, e[1], c[2] + (e[2] - c[2]) * k], d = edge(y, a + .05), n = stUnit(diveRotP([d[2] - e[2], 0, -(d[0] - e[0])])); return [p(q), stDot(n, diveRotP([e[0] - c[0], 0, e[2] - c[2]])) < 0 ? n.map(v => -v) : n, { col: y > -.02 ? shirt : cloth }]; });
      const limb = (a, b, c, r, col, col2) => { m.tube([a, stLerp(a, b, .5), b].map(p), f => (r[0] + (r[1] - r[0]) * f) / U, 12, { col }); m.tube([b, stLerp(b, c, .5), c].map(p), f => (r[1] + (r[2] - r[1]) * f) / U, 12, { col: col2 || col }); };
      const J = PL.body.joints, A = q => (PL.body.ah ? PL.body.ah(q[0], q[1], q[2]) : [q[0] + .03, q[1] - .877, q[2]]);
      for (const k of ['left', 'right']) { const j = J[k]; limb(A(j.shoulder), A(j.elbow), A(j.wrist), [.05, .042, .028], shirt, skin); limb(A(j.hip), A(j.knee), A(j.ankle), [.085, .055, .035], cloth, cloth); const w = A(j.wrist), e = A(j.elbow), an = A(j.ankle), d = stUnit([w[0] - e[0], w[1] - e[1], w[2] - e[2]]); m.ball(p([w[0] + d[0] * .07, w[1] + d[1] * .07, w[2]]), .045 / U, 6, 10, { col: skin }); m.tube([an, [an[0], an[1] - .03, an[2] + .16]].map(p), .035 / U, 10, { col: [.14, .10, .08] }); }
      const hd = A(PL.body.head.ears); m.ball(p([hd[0], hd[1] + .02, hd[2] - .05]), [.078 / U, .118 / U, .098 / U], 14, 20, { col: d => (d[1] > .35 || d[2] < -.2 ? [.07, .045, .03] : skin) }, v => diveRotP(v)); m.tube([A([0, 1.44, -.07]), hd].map(p), .055 / U, 12, { col: skin });
      // (the hole: from 0 at Z -.25 to 60 mm at -.65, then out to where the haze has closed; only in the front half)
      const open = Z => (.060 * stSm(-.25, -.65, Z) + .115 * stSm(-.65, -1.2, Z)) / U, uOpen = { value: 0 };
      const body = `uniform float uOpen; void d3Body(inout Surf s, vec3 L) { if (L.y > ${(-.10 / U).toFixed(4)} && dot(L.xz, L.xz) < uOpen * uOpen) discard; if (!gl_FrontFacing) { s.alb = vec3(0.30, 0.05, 0.04); } }`;
      return [{ name: 'person', size: 1.7 / U, levels: [{ px: 8, geo: m.geo() }], mat: (l, geo) => D3.mat('wet', { geo, body, side: THREE.DoubleSide, uniforms: { uOpen } }), set(Z) { uOpen.value = open(Z); }, share: Z => Math.min(.5, .1 * Math.pow(10, .3 - Z)), over: 1.2, to: -1.2 },
        D3_BLANKET(set, K, F), D3_INNER(set, K, F)];
    } });
};
