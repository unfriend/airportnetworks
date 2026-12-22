// The shapes of the planes (a file of helpers, not a set): four airliners made in code, of no real maker's or airline's: a
// narrow-body, a long-haul wide-body, a four-engined jumbo with its upper deck, and a turboprop for the short hops. All
// four are the same mesh, vertex for vertex, bent into different shapes (a twin's outer engines are folded to a point), so
// one instanced draw shows any mix of them: the vertices' places live in one texture, a kind two rows (place and part;
// normal and a coordinate of the part), and a plane's vertex shader reads the row of its kind. Units: the fuselage's
// length is 1, the nose at x = 0, the tail at x = -1, y up, z to the right wing.
//   JETS.make(page) -> { data, w, h, near, nNear, far, farAt, spots, tris: [near, far], K }
//   data     Float32Array w x h x 4 for the texture (w: the near model's vertices, 8 spots, the far model's)
//   near     the near model's triangles (Uint16Array); far: the far model's (its vertices start at farAt)
//   spots    where in a row the lamps and propellers are: left tip, right tip, tail, top, belly, left and right propeller
// Parts (the vertex's w): 0 fuselage, 1 wing, 2 tailplane, 3 fin, 4 engine cowl, 5 fan, 6 pylon, 7 exhaust.
const JETS = (() => {
  // a fuselage's sections, front to back: [x, middle's height, half its height, half its width], the last three in radii
  const NOSE = [[0, -0.30, 0.02, 0.02], [0.008, -0.285, 0.24, 0.25], [0.028, -0.22, 0.48, 0.50], [0.060, -0.12, 0.72, 0.74], [0.104, -0.03, 0.925, 0.93], [0.165, 0, 1, 1]];
  const TAIL = [[0.62, 0, 1, 1], [0.71, 0.05, 0.94, 0.955], [0.80, 0.20, 0.76, 0.80], [0.885, 0.40, 0.52, 0.57], [0.955, 0.56, 0.29, 0.33], [0.992, 0.63, 0.15, 0.17], [1, 0.64, 0.05, 0.06]];
  // wings, tailplanes and fins by stations from the root out: [out, leading edge, chord, height, thickness / chord]; a fin's
  // 'out' is its height. engines: [z, front, middle's height, radius, length]; prop: its disc's radius
  const KINDS = [
    { name: 'narrow', R: 0.0530, nose: 1, wing: [[0.030, 0.322, 0.205, -0.031, 0.13], [0.172, 0.398, 0.131, -0.017, 0.115], [0.452, 0.547, 0.047, 0.020, 0.10], [0.473, 0.592, 0.021, 0.080, 0]],
      tail: [[0.014, 0.842, 0.108, 0.020, 0.10], [0.166, 0.926, 0.043, 0.034, 0]], fin: [[0.034, 0.765, 0.205, 0, 0.10], [0.208, 0.917, 0.068, 0, 0.05]],
      eng: [[0.152, 0.312, -0.0585, 0.0315, 0.118], null] },
    { name: 'wide', R: 0.0455, nose: 0.9, wing: [[0.026, 0.298, 0.222, -0.027, 0.125], [0.165, 0.402, 0.136, -0.013, 0.11], [0.446, 0.607, 0.044, 0.034, 0.09], [0.490, 0.668, 0.013, 0.058, 0]],
      tail: [[0.012, 0.838, 0.112, 0.018, 0.10], [0.150, 0.922, 0.042, 0.030, 0]], fin: [[0.030, 0.772, 0.198, 0, 0.10], [0.186, 0.922, 0.066, 0, 0.05]],
      eng: [[0.156, 0.306, -0.0535, 0.0290, 0.112], null] },
    { name: 'jumbo', R: 0.0465, nose: 0.95, hump: [0, 0.02, 0.16, 0.42, 0.56, 0.58, 0.50, 0.0, 0, 0, 0, 0, 0], body: [0.29, 0.43], wing: [[0.026, 0.282, 0.240, -0.030, 0.125], [0.188, 0.414, 0.148, -0.012, 0.11], [0.436, 0.608, 0.053, 0.020, 0.09], [0.453, 0.650, 0.024, 0.052, 0]],
      tail: [[0.012, 0.836, 0.114, 0.018, 0.10], [0.157, 0.925, 0.044, 0.032, 0]], fin: [[0.030, 0.764, 0.210, 0, 0.10], [0.189, 0.925, 0.070, 0, 0.05]],
      eng: [[0.170, 0.342, -0.0460, 0.0222, 0.094], [0.298, 0.440, -0.0310, 0.0222, 0.094]] },
    { name: 'prop', R: 0.0520, nose: 1.1, wing: [[0.010, 0.384, 0.098, 0.050, 0.15], [0.172, 0.386, 0.097, 0.050, 0.14], [0.466, 0.405, 0.060, 0.055, 0.12], [0.497, 0.420, 0.030, 0.057, 0]],
      tail: [[0.004, 0.892, 0.080, 0.205, 0.11], [0.140, 0.912, 0.050, 0.205, 0]], fin: [[0.034, 0.770, 0.190, 0, 0.10], [0.206, 0.884, 0.088, 0, 0.07]],
      eng: [[0.152, 0.322, 0.0330, 0.0215, 0.205], null], prop: 0.074 },
  ];
  const mix = (a, b, t) => a + (b - a) * t, D = 6.283185307179586;
  // (skip: the sections a headset does without)
  function bodyRings(k, skip) {
    const h = k.hump || [], b = k.body || [0.32], r = [...NOSE.map(s => [s[0] * k.nose, s[1], s[2], s[3]]), ...b.map(x => [x, 0, 1, 1]), ...TAIL.slice(b.length - 1)];
    return r.map((s, i) => [...s, h[i] || 0]).filter((s, i) => !skip.includes(i));
  }
  // one kind's mesh: V: x y z part nx ny nz extra a vertex, T: triangles (the same for every kind)
  function mesh(k, q) {
    const V = [], T = [], R = k.R;
    // a grid of points, i along and j across, its normals smooth over it; wrap: the last column is the first's neighbour
    const grid = (P, ni, nj, part, ex, wrap, flip) => {
      const o = V.length / 8, at = (i, j) => P[Math.max(0, Math.min(ni - 1, i))][wrap ? (j + nj) % nj : Math.max(0, Math.min(nj - 1, j))];
      for (let i = 0; i < ni; i++) for (let j = 0; j < nj; j++) {
        const a = at(i - 1, j), b = at(i + 1, j), c = at(i, j - 1), d = at(i, j + 1), u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [d[0] - c[0], d[1] - c[1], d[2] - c[2]];
        let x = u[1] * v[2] - u[2] * v[1], y = u[2] * v[0] - u[0] * v[2], z = u[0] * v[1] - u[1] * v[0]; const l = (flip ? -1 : 1) / (Math.hypot(x, y, z) || 1), p = P[i][j];
        x *= l; y *= l; z *= l; V.push(p[0], p[1], p[2], part, x, y, z, ex(i, j, p));
      }
      for (let i = 0; i < ni - 1; i++) for (let j = 0; j < (wrap ? nj : nj - 1); j++) {
        const a = o + i * nj + j, b = o + i * nj + (j + 1) % nj, c = a + nj, d = b + nj;
        if (flip) T.push(a, b, c, b, d, c); else T.push(a, c, b, b, c, d);
      }
      return o;
    };
    // ---- the fuselage
    const rings = bodyRings(k, q.skip), S = q.body;
    grid(rings.map(r => Array.from({ length: S }, (_, j) => {
      const a = D * j / S, c = Math.cos(a), s = Math.sin(a);
      return [-r[0], R * (r[1] + r[2] * c + r[4] * Math.pow(Math.max(c, 0), 1.4)), R * r[3] * s * (1 - 0.16 * r[4] * Math.max(c, 0))];
    })), rings.length, S, 0, (i, j) => j / S, true, false);
    // ---- wings, tailplanes and fin: an aerofoil's section round from the trailing edge over the top to it again, so that its
    // nose is round and its tail sharp. side: 1 right, -1 left, 0 the fin
    const foil = q.foil, foilY = c => 1.45 * Math.sqrt(c) * (1 - c) * (1 + 0.35 * c);
    const wing = (st, side, part) => grid(st.map(([out, le, ch, y, th]) => foil.map(([c, up]) => {
      const h = up * foilY(c) * th * ch * (up > 0 || !side ? 1 : 0.72);
      return side ? [-(le + ch * c), y + h, side * out] : [-(le + ch * c), out, h];
    })), st.length, foil.length, part, (i, j) => foil[j][0], false, side <= 0);
    wing(k.wing, 1, 1); wing(k.wing, -1, 1); wing(k.tail, 1, 2); wing(k.tail, -1, 2); wing(k.fin, 0, 3);
    // ---- the engines: the cowl from inside its lip to its end, the fan in it, the exhaust's cone, a pylon to the wing
    const E = q.eng, prop = !!k.prop;
    for (let e = 0; e < 4; e++) {
      const g = k.eng[e >> 1] || [0, 0.4, 0, 0, 0], side = e & 1 ? -1 : 1, [gz, gx, gy, gr, gl] = g, off = !gr;
      const ring = (x, r, dy = 0) => Array.from({ length: E }, (_, j) => { const a = D * j / E; return [-(gx + gl * x), gy + gr * (dy + r * Math.cos(a)), side * gz + gr * r * Math.sin(a) * 1]; });
      const cowl = prop ? [ring(0.0, 0.30), ring(0.10, 0.86, 0.05), ring(0.45, 1.0, 0.04), ring(1.0, 0.16, 0.55)] : [ring(0.13, 0.80), ring(0, 0.90), ring(0.30, 1.0), ring(0.74, 0.80)];
      grid(cowl, 4, E, 4, i => (prop ? [0.15, 0.3, 0.5, 1][i] : [-0.13, 0, 0.30, 0.74][i]), true, false);
      // (the fan: a disc facing forward; its extra runs from 0 in the middle to 1 at the rim)
      const o = V.length / 8, fr = prop ? ring(0.0, 0.30) : ring(0.13, 0.82), cx = -(gx + gl * (prop ? -0.05 : 0.10));
      V.push(off ? -0.4 : cx, gy, side * gz, 5, 1, 0, 0, 0); for (const p of fr) V.push(p[0], p[1], p[2], 5, 1, 0, 0, 1);
      for (let j = 0; j < E; j++) T.push(o, o + 1 + j, o + 1 + (j + 1) % E);
      if (q.cone) grid(prop ? [ring(0.98, 0.1, 0.5), ring(1.0, 0.02, 0.5)] : [ring(0.70, 0.52), ring(1.0, 0.16)], 2, E, 7, i => i, true, false);
      if (q.pylon) {
        const w = k.wing, zz = gz, i = zz < w[1][0] ? 0 : 1, f = off ? 0 : (zz - w[i][0]) / (w[i + 1][0] - w[i][0]), le = mix(w[i][1], w[i + 1][1], f), ch = mix(w[i][2], w[i + 1][2], f), wy = mix(w[i][3], w[i + 1][3], f);
        const a = off || prop ? null : [[-(gx + gl * 0.22), gy + gr * 0.90], [-(le + ch * 0.04), wy + 0.001], [-(gx + gl * 0.95), gy + gr * 0.45], [-(le + ch * 0.55), wy - 0.002]];
        for (const s of [1, -1]) {
          const m = V.length / 8; for (let j = 0; j < 4; j++) V.push(a ? a[j][0] : -0.4, a ? a[j][1] : 0, side * gz + (a ? s * gr * 0.10 : 0), 6, 0, 0.25, s * 0.97, 0);
          if (s > 0) T.push(m, m + 1, m + 2, m + 1, m + 3, m + 2); else T.push(m, m + 2, m + 1, m + 1, m + 2, m + 3);
        }
      }
    }
    return { V, T };
  }
  // the far model: the same silhouette in a few triangles; its flat parts (wings, fins, engines) are turned to the eye by the
  // shader (extra 1); its square body is a little stouter than the round one, so that both look as wide
  function farMesh(k) {
    const V = [], T = [], R = k.R * 1.12, v = (x, y, z, part, n, e) => (V.push(x, y, z, part, n[0], n[1], n[2], e), V.length / 8 - 1), h = k.hump ? 0.45 * R : 0;
    const n0 = v(0, -0.28 * R, 0, 0, [1, 0, 0], 0), r1 = [[1, 0], [0, 1], [-1, 0], [0, -1]].map(([c, s]) => v(-0.085, R * 0.98 * c + (c > 0 ? h : 0), R * s, 0, [0.15, c, s], 0));
    const r2 = [[1, 0], [0, 1], [-1, 0], [0, -1]].map(([c, s]) => v(-0.70, R * c, R * s, 0, [-0.05, c, s], 0)), n1 = v(-1, 0.62 * R, 0, 0, [-0.4, 0.6, 0], 0);
    for (let j = 0; j < 4; j++) { const a = j, b = (j + 1) % 4; T.push(n0, r1[b], r1[a], r1[a], r1[b], r2[a], r1[b], r2[b], r2[a], r2[a], r2[b], n1); }
    for (const s of [1, -1]) {
      const w = k.wing, U = [0, 1, 0], p = (i, t) => v(-(w[i][1] + w[i][2] * t), w[i][3], s * w[i][0] * (i ? 1 : 0), 1, U, 1);
      const a = p(0, 0), b = p(0, 1), c = p(1, 1), d = p(2, 0), e = p(2, 1); T.push(a, b, c, a, c, d, d, c, e);
      T.push(d, e, v(-(w[3][1] + w[3][2]), w[3][3], s * w[3][0], 1, U, 1));
      const t = k.tail, q = (i, f) => v(-(t[i][1] + t[i][2] * f), t[i][3], s * t[i][0], 2, U, 1), A = q(0, 0), B = q(0, 1), C = q(1, 0), E = q(1, 1); T.push(A, B, C, C, B, E);
      for (let e2 = 0; e2 < 2; e2++) {
        const g = k.eng[e2] || [0.1, 0.4, 0, 0, 0], [gz, gx, gy, gr, gl] = g, Z = s * gz;
        const f = v(-gx, gy, Z - gr, 4, U, 1), o = v(-gx, gy, Z + gr, 4, U, 1), m = v(-(gx + gl * 0.95), gy, Z, 4, U, 1); T.push(f, m, o);
        const S = [0, 0, 1], x = v(-gx, gy - gr, Z, 4, S, 1), y = v(-gx, gy + gr, Z, 4, S, 1), z = v(-(gx + gl * 0.95), gy, Z, 4, S, 1); T.push(x, z, y);
      }
    }
    const f = k.fin, S = [0, 0, 1], a = v(-f[0][1], f[0][0], 0, 3, S, 1), b = v(-(f[0][1] + f[0][2]), f[0][0], 0, 3, S, 1), c = v(-f[1][1], f[1][0], 0, 3, S, 1), d = v(-(f[1][1] + f[1][2]), f[1][0], 0, 3, S, 1);
    T.push(a, b, c, c, b, d);
    return { V, T };
  }
  function make(page) {
    const foil = page ? [[1, 1], [0.55, 1], [0.18, 1], [0, 0], [0.18, -1], [0.55, -1], [1, -1]] : [[1, 1], [0.28, 1], [0, 0], [0.35, -1], [1, -1]];
    const q = page ? { body: 14, foil, eng: 10, cone: true, pylon: true, skip: [] } : { body: 8, foil, eng: 6, cone: false, pylon: false, skip: [2, 8, 10, 12] };
    const N = KINDS.map(k => mesh(k, q)), F = KINDS.map(farMesh), n = N[0].V.length / 8, f = F[0].V.length / 8, w = n + 8 + f, h = 2 * KINDS.length, data = new Float32Array(w * h * 4);
    KINDS.forEach((k, i) => {
      const put = (V, at) => { for (let j = 0; j < V.length / 8; j++) { const a = 4 * (w * 2 * i + at + j), b = a + 4 * w; for (let c = 0; c < 4; c++) { data[a + c] = V[8 * j + c]; data[b + c] = V[8 * j + 4 + c]; } } };
      put(N[i].V, 0); put(F[i].V, n + 8);
      const t = k.wing[3], g = k.eng[0], tail = 0.64 * k.R, spot = [[-t[1] - t[2] * 0.4, t[3], -t[0]], [-t[1] - t[2] * 0.4, t[3], t[0]], [-1.004, tail, 0], [-0.42, k.R * 1.04 + (k.hump ? 0.004 : 0), 0], [-0.50, -k.R * 1.05, 0], [-g[1] + 0.004, g[2] + 0.001, -g[0]], [-g[1] + 0.004, g[2] + 0.001, g[0]]];
      spot.forEach((p, j) => { const a = 4 * (w * 2 * i + n + j); data[a] = p[0]; data[a + 1] = p[1]; data[a + 2] = p[2]; data[a + 3] = j > 4 ? k.prop || 0 : 0; });
    });
    return { data, w, h, near: new Uint16Array(N[0].T), nNear: n, far: new Uint16Array(F[0].T), farAt: n + 8, spots: n, tris: [N[0].T.length / 3, F[0].T.length / 3], K: KINDS };
  }
  return { make, KINDS };
})();
if (typeof module !== 'undefined') module.exports = JETS;
