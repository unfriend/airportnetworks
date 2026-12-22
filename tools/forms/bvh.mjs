// A tree of boxes over triangles, for rays, nearest places and crossings: build(meshes) -> { near(o, d, max), hit(o, d,
// max), .. }. Lifted from the picnic's bvh.mjs (split at the middle of the longest axis, at most four triangles a leaf),
// without its ground plane; every length is the model's own.
export function build(meshes) {
  const list = Array.isArray(meshes) ? meshes : [meshes]; let nv = 0, nt = 0; for (const m of list) { nv += m.pos.length / 3; nt += m.idx.length / 3; }
  const V = new Float64Array(3 * nv), T = new Uint32Array(3 * nt), of = new Uint16Array(nt), first = []; let a = 0, b = 0;
  list.forEach((m, q) => { V.set(m.pos, 3 * a); for (let i = 0; i < m.idx.length; i++) T[b + i] = m.idx[i] + a; of.fill(q, b / 3, (b + m.idx.length) / 3); first.push([a, b / 3]); a += m.pos.length / 3; b += m.idx.length; });
  const C = new Float64Array(3 * nt), B = new Float64Array(6 * nt); let size = 0;
  for (let f = 0; f < nt; f++) for (let k = 0; k < 3; k++) { const p = V[3 * T[3 * f] + k], q = V[3 * T[3 * f + 1] + k], r = V[3 * T[3 * f + 2] + k], lo = Math.min(p, q, r), hi = Math.max(p, q, r); B[6 * f + k] = lo; B[6 * f + 3 + k] = hi; C[3 * f + k] = (lo + hi) / 2; size = Math.max(size, Math.abs(lo), Math.abs(hi)); }
  const idx = Int32Array.from({ length: nt }, (_, i) => i), M = Math.max(1, 2 * nt), NB = new Float64Array(6 * M), NL = new Int32Array(M), NR = new Int32Array(M), NS = new Int32Array(M), NC = new Int32Array(M), eps = size * 1e-9; let nn = 0;
  function split(s, e) {
    const n = nn++, lo = [1 / 0, 1 / 0, 1 / 0], hi = [-1 / 0, -1 / 0, -1 / 0], cl = [1 / 0, 1 / 0, 1 / 0], ch = [-1 / 0, -1 / 0, -1 / 0];
    for (let i = s; i < e; i++) for (let k = 0; k < 3; k++) { const f = idx[i], c = C[3 * f + k]; if (B[6 * f + k] < lo[k]) lo[k] = B[6 * f + k]; if (B[6 * f + 3 + k] > hi[k]) hi[k] = B[6 * f + 3 + k]; if (c < cl[k]) cl[k] = c; if (c > ch[k]) ch[k] = c; }
    for (let k = 0; k < 3; k++) { NB[6 * n + k] = lo[k] - eps; NB[6 * n + 3 + k] = hi[k] + eps; }
    if (e - s <= 4) { NL[n] = -1; NS[n] = s; NC[n] = e - s; return n; }
    const d = [0, 1, 2].map(k => ch[k] - cl[k]), ax = d[0] >= d[1] && d[0] >= d[2] ? 0 : d[1] >= d[2] ? 1 : 2, mid = (cl[ax] + ch[ax]) / 2;
    let i = s, j = e - 1; while (i <= j) { if (C[3 * idx[i] + ax] < mid) i++; else { const t = idx[i]; idx[i] = idx[j]; idx[j] = t; j--; } }
    const m = i === s || i === e ? (s + e) >> 1 : i;
    NL[n] = split(s, m); NR[n] = split(m, e); return n;
  }
  if (nt) split(0, nt);
  const st = new Int32Array(256), last = { f: -1, u: 0, v: 0 };
  // two-sided; the nearest crossing closer than max (any: the first found)
  function trace(ox, oy, oz, dx, dy, dz, max, any) {
    last.f = -1; if (!nt) return Infinity;
    const ix = 1 / (dx || 1e-30), iy = 1 / (dy || 1e-30), iz = 1 / (dz || 1e-30); let sp = 0, best = max; st[sp++] = 0;
    while (sp) {
      const n = st[--sp], b = 6 * n;
      let t0 = (NB[b] - ox) * ix, t1 = (NB[b + 3] - ox) * ix; if (t0 > t1) { const t = t0; t0 = t1; t1 = t; }
      let u0 = (NB[b + 1] - oy) * iy, u1 = (NB[b + 4] - oy) * iy; if (u0 > u1) { const t = u0; u0 = u1; u1 = t; } if (u0 > t0) t0 = u0; if (u1 < t1) t1 = u1;
      let w0 = (NB[b + 2] - oz) * iz, w1 = (NB[b + 5] - oz) * iz; if (w0 > w1) { const t = w0; w0 = w1; w1 = t; } if (w0 > t0) t0 = w0; if (w1 < t1) t1 = w1;
      if (t1 < 0 || t0 > t1 || t0 > best) continue;
      if (NL[n] >= 0) { st[sp++] = NL[n]; st[sp++] = NR[n]; continue; }
      for (let i = NS[n], e = NS[n] + NC[n]; i < e; i++) {
        const f = idx[i], A = 3 * T[3 * f], P = 3 * T[3 * f + 1], Q = 3 * T[3 * f + 2], ex = V[P] - V[A], ey = V[P + 1] - V[A + 1], ez = V[P + 2] - V[A + 2], gx = V[Q] - V[A], gy = V[Q + 1] - V[A + 1], gz = V[Q + 2] - V[A + 2];
        const px = dy * gz - dz * gy, py = dz * gx - dx * gz, pz = dx * gy - dy * gx, det = ex * px + ey * py + ez * pz; if (det === 0) continue;
        const id = 1 / det, tx = ox - V[A], ty = oy - V[A + 1], tz = oz - V[A + 2], u = (tx * px + ty * py + tz * pz) * id; if (!(u >= 0 && u <= 1)) continue;
        const qx = ty * ez - tz * ey, qy = tz * ex - tx * ez, qz = tx * ey - ty * ex, v = (dx * qx + dy * qy + dz * qz) * id; if (v < 0 || u + v > 1) continue;
        const t = (gx * qx + gy * qy + gz * qz) * id; if (t > eps && t < best) { best = t; last.f = f; last.u = u; last.v = v; if (any) return t; }
      }
    }
    return best < max ? best : Infinity;
  }
  // the nearest place on any triangle: { d, f, w: [three weights], p }, or null when nothing is within max; ok(f) may refuse
  function closest(p, max = Infinity, ok) {
    if (!nt) return null; let best = max * max, r = null, sp = 0; st[sp++] = 0;
    const box = n => { let d = 0; for (let k = 0; k < 3; k++) { const e = Math.max(NB[6 * n + k] - p[k], 0, p[k] - NB[6 * n + 3 + k]); d += e * e; } return d; };
    while (sp) {
      const n = st[--sp]; if (box(n) > best) continue;
      if (NL[n] >= 0) { const l = NL[n], q = NR[n], dl = box(l), dq = box(q); if (dl < dq) { st[sp++] = q; st[sp++] = l; } else { st[sp++] = l; st[sp++] = q; } continue; }
      for (let i = NS[n], e = NS[n] + NC[n]; i < e; i++) { const f = idx[i]; if (ok && !ok(f)) continue; const w = onTri(p, 3 * T[3 * f], 3 * T[3 * f + 1], 3 * T[3 * f + 2]); if (w[3] < best) { best = w[3]; r = [f, w]; } }
    }
    if (!r) return null; const [f, w] = r, q = [0, 1, 2].map(k => V[3 * T[3 * f] + k] * w[0] + V[3 * T[3 * f + 1] + k] * w[1] + V[3 * T[3 * f + 2] + k] * w[2]);
    return { d: Math.sqrt(w[3]), f, w: w.slice(0, 3), p: q };
  }
  function onTri(p, a, b, c) {   // Ericson's walk round the seven regions
    const X = [V[b] - V[a], V[b + 1] - V[a + 1], V[b + 2] - V[a + 2]], Y = [V[c] - V[a], V[c + 1] - V[a + 1], V[c + 2] - V[a + 2]], A = [p[0] - V[a], p[1] - V[a + 1], p[2] - V[a + 2]], D = (u, v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
    const out = (u, v, w) => { let d = 0; for (let k = 0; k < 3; k++) { const e = p[k] - V[a + k] * u - V[b + k] * v - V[c + k] * w; d += e * e; } return [u, v, w, d]; };
    const d1 = D(X, A), d2 = D(Y, A); if (d1 <= 0 && d2 <= 0) return out(1, 0, 0);
    const Bp = [p[0] - V[b], p[1] - V[b + 1], p[2] - V[b + 2]], d3 = D(X, Bp), d4 = D(Y, Bp); if (d3 >= 0 && d4 <= d3) return out(0, 1, 0);
    const vc = d1 * d4 - d3 * d2; if (vc <= 0 && d1 >= 0 && d3 <= 0) { const v = d1 / ((d1 - d3) || 1); return out(1 - v, v, 0); }
    const Cp = [p[0] - V[c], p[1] - V[c + 1], p[2] - V[c + 2]], d5 = D(X, Cp), d6 = D(Y, Cp); if (d6 >= 0 && d5 <= d6) return out(0, 0, 1);
    const vb = d5 * d2 - d1 * d6; if (vb <= 0 && d2 >= 0 && d6 <= 0) { const w = d2 / ((d2 - d6) || 1); return out(1 - w, 0, w); }
    const va = d3 * d6 - d5 * d4; if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) { const w = (d4 - d3) / ((d4 - d3 + d5 - d6) || 1); return out(0, 1 - w, w); }
    const n = 1 / ((va + vb + vc) || 1), v = vb * n, w = vc * n; return out(1 - v - w, v, w);
  }
  // every triangle whose box touches the box [lo, hi]
  function touching(lo, hi, fn) { if (!nt) return; let sp = 0; st[sp++] = 0; const F = []; while (sp) { const n = st[--sp], b = 6 * n; if (NB[b] > hi[0] || NB[b + 3] < lo[0] || NB[b + 1] > hi[1] || NB[b + 4] < lo[1] || NB[b + 2] > hi[2] || NB[b + 5] < lo[2]) continue; if (NL[n] >= 0) { st[sp++] = NL[n]; st[sp++] = NR[n]; continue; } for (let i = NS[n]; i < NS[n] + NC[n]; i++) { const f = idx[i], q = 6 * f; if (B[q] <= hi[0] && B[q + 3] >= lo[0] && B[q + 1] <= hi[1] && B[q + 4] >= lo[1] && B[q + 2] <= hi[2] && B[q + 5] >= lo[2]) F.push(f); } } F.forEach(fn); }
  return {
    n: nt, size, of, first, meshes: list,
    near: (o, d, max = Infinity) => trace(o[0], o[1], o[2], d[0], d[1], d[2], max, false),
    hit: (o, d, max = Infinity) => trace(o[0], o[1], o[2], d[0], d[1], d[2], max, true) < Infinity,
    ray: trace, last, closest, touching,
    // the mesh and its own triangle and vertices behind a triangle's number
    face: f => { const q = of[f], [v0, f0] = first[q]; return { m: list[q], f: f - f0, v: [T[3 * f] - v0, T[3 * f + 1] - v0, T[3 * f + 2] - v0] }; },
  };
}
