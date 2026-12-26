// Shapes the sets share (FORM), worked out at the load: chance numbers, soft noise, lumpy stones, tubes, and putting parts into one geometry. A helpers file, not a set.
//   FORM.rng(seed)                       a source of chance numbers, the same on every device
//   FORM.noise(x, y, z), FORM.fbm(x, y, z, n)      soft noise, -1 to 1
//   FORM.stone(o)                        a lumpy closed body of radius about 1: { detail: 1 to 4 (80 to 5120 triangles), seed, lump, facet (angular, 0 to 1), squash: [x, y, z] }
//   FORM.tube(pts, r, o)                 a tube along points [[x, y, z], ...]; r: a number or r(u, i, a) (u: 0 to 1 along it, a: round it); o: { sides, caps }
//   FORM.join(parts)                     one geometry of many: [{ geo, col: [r, g, b] linear or (x, y, z, i) => [..], mat: [rough, metal, open, sun], at: [x, y, z], s, more: { name: [numbers a corner] } }]
//   FORM.grid(nx, ny, f)                 a sheet: f(u, v) gives [x, y, z] (and more numbers, kept as aMore), its normals worked out; o.flip turns it over
//   FORM.order(list, by)                 a list (or a typed array) put in order, by(a, b) as for sort, equals staying as they were: a new one
//   FORM.normals(geo)                    the corners' normals of a geometry with an index, as three.js's computeVertexNormals has them
//   (join, grid, tube, stone, normals and order are made a turn at a time where a set calls them: /*cut*/, tools/engine/slices.mjs)
//   FORM.copies(geo, list)               copies of a body: list [{ p: [x, y, z], s, q: [x, y, z, w], c: [r, g, b] square-root colour, w: a free number }]
const FORM = (() => {
  const rng = s => { s = (s | 0) * 7919 + 17 & 0x7fffffff || 1; const f = () => { s = Math.imul(s, 48271) % 2147483647; if (s < 0) s += 2147483647; return (s & 0xffffff) / 16777216; }; f(); f(); return f; };
  const h3 = (x, y, z) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1442695041) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 2147483648 - 1; };
  function noise(x, y, z) {
    const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), a = x - i, b = y - j, c = z - k, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b), w = c * c * (3 - 2 * c), m = (p, q, t) => p + (q - p) * t;
    return m(m(m(h3(i, j, k), h3(i + 1, j, k), u), m(h3(i, j + 1, k), h3(i + 1, j + 1, k), u), v), m(m(h3(i, j, k + 1), h3(i + 1, j, k + 1), u), m(h3(i, j + 1, k + 1), h3(i + 1, j + 1, k + 1), u), v), w);
  }
  const fbm = (x, y, z, n = 3) => { let s = 0, a = .5, t = 0; for (let i = 0; i < n; i++) { s += a * noise(x, y, z); t += a; a *= .5; x = x * 2.03 + 7.1; y = y * 2.01 + 3.7; z = z * 2.02 + 1.3; } return s / t; };
  const sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, mix = (a, b, t) => a + (b - a) * t;
  // the corners' normals: three.js's own sum (computeVertexNormals), number for number, over the plain arrays and in pieces
  const add3 = (P, N, I, from, to) => { for (let i = from; i < to; i += 3) { const p = 3 * I[i], q = 3 * I[i + 1], r = 3 * I[i + 2], x = P[q], y = P[q + 1], z = P[q + 2], ax = P[r] - x, ay = P[r + 1] - y, az = P[r + 2] - z, bx = P[p] - x, by = P[p + 1] - y, bz = P[p + 2] - z, cx = ay * bz - az * by, cy = az * bx - ax * bz, cz = ax * by - ay * bx;
    const a0 = N[p] + cx, a1 = N[p + 1] + cy, a2 = N[p + 2] + cz, b0 = N[q] + cx, b1 = N[q + 1] + cy, b2 = N[q + 2] + cz, c0 = N[r] + cx, c1 = N[r + 1] + cy, c2 = N[r + 2] + cz; N[p] = a0; N[p + 1] = a1; N[p + 2] = a2; N[q] = b0; N[q + 1] = b1; N[q + 2] = b2; N[r] = c0; N[r + 1] = c1; N[r + 2] = c2; } };
  const unit3 = (N, from, to) => { for (let i = from; i < to; i += 3) { const x = N[i], y = N[i + 1], z = N[i + 2], k = 1 / (Math.sqrt(x * x + y * y + z * z) || 1); N[i] = x * k; N[i + 1] = y * k; N[i + 2] = z * k; } };
  /*cut*/ function normals(g) {
    const P = g.attributes.position.array, I = g.index.array, N = new Float32Array(P.length);
    for (let i = 0; i < I.length; i += 1536) add3(P, N, I, i, Math.min(I.length, i + 1536));
    for (let i = 0; i < N.length; i += 1536) unit3(N, i, Math.min(N.length, i + 1536));
    g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); return g;
  }
  /*cut*/ function order(list, by) {
    let A = list.slice(), B = list.slice(); const n = A.length, W = 512;
    for (let i = 0; i < n; i += W) { const q = A.slice(i, i + W).sort(by); for (let j = 0; j < q.length; j++) A[i + j] = q[j]; }
    const merge = (i, m, e, k0, k1, at) => { let [a, b] = at; for (let k = k0; k < k1; k++) B[k] = a < m && (b >= e || by(A[a], A[b]) <= 0) ? A[a++] : A[b++]; at[0] = a; at[1] = b; };
    for (let w = W; w < n; w *= 2) { for (let i = 0; i < n; i += 2 * w) { const m = Math.min(n, i + w), e = Math.min(n, i + 2 * w), at = [i, m]; for (let k = i; k < e; k += W) merge(i, m, e, k, Math.min(e, k + W), at); } const t = A; A = B; B = t; }
    return A;
  }
  // (three's icosahedron comes in separate triangles: joined here, so that the light runs over it)
  const balls = {};
  /*cut*/ function ball(d) {
    if (balls[d]) return balls[d]; const n = Math.pow(2, d), s = new THREE.IcosahedronGeometry(1, n - 1).attributes.position.array, P = [], I = [], at = new Map();
    for (let i = 0; i < s.length; i += 3) { const k = Math.round(s[i] * 1e4) + ',' + Math.round(s[i + 1] * 1e4) + ',' + Math.round(s[i + 2] * 1e4); let j = at.get(k); if (j === undefined) { j = P.length / 3; at.set(k, j); P.push(s[i], s[i + 1], s[i + 2]); } I.push(j); }
    return (balls[d] = { P, I });
  }
  /*cut*/ function stone({ detail = 2, seed = 1, lump = .3, facet = 0, squash = [1, 1, 1], fine = .3 } = {}) {
    const b = ball(detail), n = b.P.length, P = new Float32Array(n), o = seed * 13.7, R = rng(seed + 5), cuts = []; for (let i = 0; i < 14; i++) { const y = 2 * R() - 1, a = 6.2832 * R(), s = Math.sqrt(1 - y * y); cuts.push([s * Math.cos(a), y, s * Math.sin(a), .62 + .34 * R()]); }
    for (let i = 0; i < n; i += 3) {
      const x = b.P[i], y = b.P[i + 1], z = b.P[i + 2]; let r = 1 + lump * fbm(x * 1.5 + o, y * 1.5, z * 1.5, 2) + lump * fine * noise(x * 5 + o, y * 5, z * 5);
      if (facet) { let q = r; for (const c of cuts) { const d = x * c[0] + y * c[1] + z * c[2]; if (d > .05) q = Math.min(q, c[3] / d); } r = mix(r, q, facet); }
      P[i] = x * r * squash[0]; P[i + 1] = y * r * squash[1]; P[i + 2] = z * r * squash[2];
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setIndex(b.I); return normals(g);
  }
  const norm = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  /*cut*/ function tube(pts, r, { sides = 6, caps = true } = {}) {
    const n = pts.length, P = [], I = [], rad = typeof r === 'function' ? r : () => r; let U = null;
    for (let i = 0; i < n; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], T = norm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]);
      if (!U) U = norm(cross(T, Math.abs(T[1]) > .8 ? [1, 0, 0] : [0, 1, 0])); { const d = U[0] * T[0] + U[1] * T[1] + U[2] * T[2]; U = norm([U[0] - d * T[0], U[1] - d * T[1], U[2] - d * T[2]]); } const V = cross(T, U);
      for (let j = 0; j < sides; j++) { const f = j / sides * 6.28318, c = Math.cos(f), s = Math.sin(f), q = rad(i / (n - 1), i, f); P.push(pts[i][0] + q * (c * U[0] + s * V[0]), pts[i][1] + q * (c * U[1] + s * V[1]), pts[i][2] + q * (c * U[2] + s * V[2])); }
      if (i) for (let j = 0; j < sides; j++) { const k = (j + 1) % sides, p = (i - 1) * sides, q = i * sides; I.push(p + j, p + k, q + j, p + k, q + k, q + j); }
    }
    if (caps) for (const e of [0, n - 1]) { const c = P.length / 3; P.push(...pts[e]); for (let j = 0; j < sides; j++) { const k = (j + 1) % sides; if (e) I.push(c, e * sides + j, e * sides + k); else I.push(c, k, j); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.setIndex(I); return normals(g);
  }
  /*cut*/ function grid(nx, ny, f, flip) {
    const P = new Float32Array(3 * (nx + 1) * (ny + 1)), M = [], I = []; let w = 0;
    for (let j = 0, k = 0; j <= ny; j++) for (let i = 0; i <= nx; i++, k++) { const v = f(i / nx, j / ny); P[3 * k] = v[0]; P[3 * k + 1] = v[1]; P[3 * k + 2] = v[2]; if (v.length > 3) { w = v.length - 3; for (let c = 3; c < v.length; c++) M.push(v[c]); } if (i && j) { const a = k - nx - 2, b = k - nx - 1, c = k - 1; if (flip) I.push(a, b, c, b, k, c); else I.push(a, c, b, b, c, k); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); if (w) g.setAttribute('aMore', new THREE.BufferAttribute(new Float32Array(M), w)); g.setIndex(I); return normals(g);
  }
  // (join's own work, so many corners a piece)
  const joined = (o, p, i, from, to) => {
    const { P, N, C, A, more, own } = o, a = p.geo.attributes.position.array, b = p.geo.attributes.normal.array, at = p.at || [0, 0, 0], s = p.s === undefined ? 1 : p.s, mt = p.mat || [.8, 0, 1, 1];
    for (let j = from; j < to; j++) {
      const e = 3 * (i + j); for (let d = 0; d < 3; d++) { P[e + d] = a[3 * j + d] * s + at[d]; N[e + d] = b[3 * j + d]; }
      const col = typeof p.col === 'function' ? p.col(P[e], P[e + 1], P[e + 2], j) : p.col || [1, 1, 1]; C[e] = col[0]; C[e + 1] = col[1]; C[e + 2] = col[2]; for (let d = 0; d < 4; d++) A[4 * (i + j) + d] = mt[d];
      for (const h in more) { const w = own[h].length, v = p.more[h]; for (let d = 0; d < w; d++) more[h][w * (i + j) + d] = typeof v === 'function' ? 0 : v[d]; }
    }
  }, shifted = (I, q, c, i, from, to) => { for (let j = from; j < to; j++) I[q + j] = c[j] + i; };
  /*cut*/ function join(parts) {
    let n = 0, m = 0; for (const p of parts) { n += p.geo.attributes.position.count; m += p.geo.index.count; }
    const P = new Float32Array(3 * n), N = new Float32Array(3 * n), C = new Float32Array(3 * n), A = new Float32Array(4 * n), I = n > 65535 ? new Uint32Array(m) : new Uint16Array(m), more = {}, own = parts[0].more || {}; for (const k in own) more[k] = new Float32Array(own[k].length * n);
    const o = { P, N, C, A, more, own }; let i = 0, q = 0;
    for (const p of parts) {
      const c = p.geo.index.array, k = p.geo.attributes.position.count;
      for (let j = 0; j < k; j += 32) joined(o, p, i, j, Math.min(k, j + 32));
      for (let j = 0; j < c.length; j += 1024) shifted(I, q, c, i, j, Math.min(c.length, j + 1024));
      i += k; q += c.length;
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setAttribute('aMat', new THREE.BufferAttribute(A, 4));
    for (const h in more) g.setAttribute(h, new THREE.BufferAttribute(more[h], own[h].length)); g.setIndex(new THREE.BufferAttribute(I, 1)); return g;
  }
  function copies(geo, list) {
    const g = FX.inst(geo, list.length), P = g.attributes.iPos.array, Q = g.attributes.iQuat.array, C = g.attributes.iTint.array;
    list.forEach((o, i) => { P.set([o.p[0], o.p[1], o.p[2], o.s === undefined ? 1 : o.s], 4 * i); if (o.q) Q.set(o.q, 4 * i); const c = o.c || [1, 1, 1]; C.set([255 * c[0], 255 * c[1], 255 * c[2], 255 * (o.w === undefined ? 1 : o.w)], 4 * i); }); return g;
  }
  const turned = r => { const a = 6.2832 * r(), y = 2 * r() - 1, s = Math.sqrt(1 - y * y), b = 6.2832 * r(), h = Math.sin(a / 2); return [h * s * Math.cos(b), h * y, h * s * Math.sin(b), Math.cos(a / 2)]; };
  const mesh = (set, geo, mat, name, order) => { const e = new THREE.Mesh(geo, mat); e.name = name || ''; e.frustumCulled = false; if (order !== undefined) e.renderOrder = order; (set.level ? set.level.g : set.group).add(e); return e; };
  // a number as someone paints it with a brush: a flat geometry standing up, its middle at x 0 and its foot at y 0. o: h (its height), pen (how wide the brush), gap (from figure to figure, in heights)
  function figures(n, { h = 1, pen = .13, gap = .66 } = {}) {
    const arc = (cx, cy, rx, ry, a, b, k) => Array.from({ length: k + 1 }, (_, i) => { const t = (a + (b - a) * i / k) * Math.PI / 180; return [cx + rx * Math.cos(t), cy + ry * Math.sin(t)]; });
    const WAYS = [[arc(.29, .5, .22, .43, 80, 440, 14)], [[[.10, .74], [.31, .94], [.31, .06]]], [[...arc(.28, .70, .22, .24, 165, -30, 7), [.08, .07], [.54, .07]]], [arc(.26, .715, .21, .22, 145, -75, 7).concat(arc(.26, .29, .25, .23, 78, -145, 9))], [[[.43, .05], [.41, .94], [.05, .31], [.57, .30]]], [[[.50, .93], [.13, .93], [.10, .55], ...arc(.27, .32, .25, .26, 118, -145, 9)]], [[[.45, .94], [.20, .66], ...arc(.29, .30, .22, .24, 160, -200, 12)]], [[[.05, .93], [.53, .93], [.35, .52], [.23, .06]]], [arc(.29, .725, .18, .20, 95, 455, 11), arc(.29, .285, .22, .23, 90, 450, 12)], [[...arc(.29, .69, .22, .24, 340, -20, 12), [.48, .40], [.36, .06]]]];
    const P = [], I = [], t = String(n), x0 = -(t.length - 1) * gap / 2 - .29; [...t].forEach((c, k) => { for (const L of WAYS[+c]) { const m = L.length, b = P.length / 3; for (let i = 0; i < m; i++) { const p = L[i], q = L[Math.max(0, i - 1)], r = L[Math.min(m - 1, i + 1)], u = [p[0] - q[0], p[1] - q[1]], v = [r[0] - p[0], r[1] - p[1]], lu = Math.hypot(...u) || 1, lv = Math.hypot(...v) || 1; let nx = -(u[1] / lu + v[1] / lv), ny = u[0] / lu + v[0] / lv; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l; const d = i && i < m - 1 ? Math.max(.62, Math.abs(nx * -u[1] / lu + ny * u[0] / lu)) : 1, w = pen / 2 / d * (1 + .10 * Math.sin(i * 1.7 + k + 2 * c)); for (const s of [1, -1]) P.push((x0 + k * gap + p[0] + s * nx * w) * h, (p[1] + s * ny * w) * h, 0); if (i) { const o = b + 2 * i; I.push(o - 2, o - 1, o, o, o - 1, o + 1); } } } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((v, i) => (i % 3 === 2 ? 1 : 0)), 3)); g.setIndex(I); return g;
  }
  return { rng, noise, fbm, sm, mix, norm, cross, normals, stone, tube, grid, join, order, copies, turned, mesh, figures };
})();
