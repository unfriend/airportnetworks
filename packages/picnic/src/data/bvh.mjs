// A bounding-volume hierarchy over triangles for the bakes (our own code): built by splitting at the middle of the longest
// axis of the triangles' centres, at most 4 triangles a leaf, nodes in flat typed arrays; rays are tested with the
// Moller-Trumbore test. occluded(o, d, tmax) says whether anything is hit before tmax (any hit), hit(o, d, tmax) the
// nearest distance (or Infinity). The ground (y 0) is a plane outside the tree: groundToo adds it.
export function buildBVH(pos, tri) {
  const nt = tri.length / 3, V = Float64Array.from(pos), C = new Float64Array(nt * 3), B = new Float64Array(nt * 6);
  for (let f = 0; f < nt; f++) {
    let x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
    for (let k = 0; k < 3; k++) { const v = tri[3 * f + k], x = V[3 * v], y = V[3 * v + 1], z = V[3 * v + 2]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z; }
    B.set([x0, y0, z0, x1, y1, z1], 6 * f); C.set([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], 3 * f);
  }
  const idx = Int32Array.from({ length: nt }, (_, i) => i);
  const maxN = Math.max(1, 2 * nt);
  const NB = new Float32Array(maxN * 6), NL = new Int32Array(maxN), NR = new Int32Array(maxN), NS = new Int32Array(maxN), NC = new Int32Array(maxN);
  let nn = 0;
  function build(s, e) {
    const n = nn++;
    let x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity, cx0 = Infinity, cy0 = Infinity, cz0 = Infinity, cx1 = -Infinity, cy1 = -Infinity, cz1 = -Infinity;
    for (let i = s; i < e; i++) {
      const f = idx[i];
      if (B[6 * f] < x0) x0 = B[6 * f]; if (B[6 * f + 1] < y0) y0 = B[6 * f + 1]; if (B[6 * f + 2] < z0) z0 = B[6 * f + 2];
      if (B[6 * f + 3] > x1) x1 = B[6 * f + 3]; if (B[6 * f + 4] > y1) y1 = B[6 * f + 4]; if (B[6 * f + 5] > z1) z1 = B[6 * f + 5];
      const cx = C[3 * f], cy = C[3 * f + 1], cz = C[3 * f + 2];
      if (cx < cx0) cx0 = cx; if (cx > cx1) cx1 = cx; if (cy < cy0) cy0 = cy; if (cy > cy1) cy1 = cy; if (cz < cz0) cz0 = cz; if (cz > cz1) cz1 = cz;
    }
    NB.set([x0 - 1e-6, y0 - 1e-6, z0 - 1e-6, x1 + 1e-6, y1 + 1e-6, z1 + 1e-6], 6 * n);
    if (e - s <= 4) { NL[n] = -1; NS[n] = s; NC[n] = e - s; return n; }
    const dx = cx1 - cx0, dy = cy1 - cy0, dz = cz1 - cz0, ax = dx >= dy && dx >= dz ? 0 : dy >= dz ? 1 : 2, mid = ax === 0 ? (cx0 + cx1) / 2 : ax === 1 ? (cy0 + cy1) / 2 : (cz0 + cz1) / 2;
    let i = s, j = e - 1;
    while (i <= j) { if (C[3 * idx[i] + ax] < mid) i++; else { const t = idx[i]; idx[i] = idx[j]; idx[j] = t; j--; } }
    let m = i; if (m === s || m === e) m = (s + e) >> 1;
    NL[n] = build(s, m); NR[n] = build(m, e); NC[n] = 0;
    return n;
  }
  if (nt) build(0, nt);
  const stack = new Int32Array(128);
  // the ray against the tree: any = stop at the first hit before tmax
  function trace(ox, oy, oz, dx, dy, dz, tmax, any) {
    if (!nt) return Infinity;
    const ix = 1 / (dx || 1e-12), iy = 1 / (dy || 1e-12), iz = 1 / (dz || 1e-12);
    let sp = 0, best = tmax;
    stack[sp++] = 0;
    while (sp) {
      const n = stack[--sp], b = 6 * n;
      let t0 = (NB[b] - ox) * ix, t1 = (NB[b + 3] - ox) * ix; if (t0 > t1) { const t = t0; t0 = t1; t1 = t; }
      let u0 = (NB[b + 1] - oy) * iy, u1 = (NB[b + 4] - oy) * iy; if (u0 > u1) { const t = u0; u0 = u1; u1 = t; }
      if (u0 > t0) t0 = u0; if (u1 < t1) t1 = u1;
      let w0 = (NB[b + 2] - oz) * iz, w1 = (NB[b + 5] - oz) * iz; if (w0 > w1) { const t = w0; w0 = w1; w1 = t; }
      if (w0 > t0) t0 = w0; if (w1 < t1) t1 = w1;
      if (t1 < 0 || t0 > t1 || t0 > best) continue;
      if (NL[n] >= 0) { stack[sp++] = NL[n]; stack[sp++] = NR[n]; continue; }
      for (let i = NS[n], e = NS[n] + NC[n]; i < e; i++) {
        const f = idx[i], a = 3 * tri[3 * f], bb = 3 * tri[3 * f + 1], c = 3 * tri[3 * f + 2];
        const e1x = V[bb] - V[a], e1y = V[bb + 1] - V[a + 1], e1z = V[bb + 2] - V[a + 2], e2x = V[c] - V[a], e2y = V[c + 1] - V[a + 1], e2z = V[c + 2] - V[a + 2];
        const px = dy * e2z - dz * e2y, py = dz * e2x - dx * e2z, pz = dx * e2y - dy * e2x, det = e1x * px + e1y * py + e1z * pz;
        if (det > -1e-14 && det < 1e-14) continue;
        const id = 1 / det, tx = ox - V[a], ty = oy - V[a + 1], tz = oz - V[a + 2], uu = (tx * px + ty * py + tz * pz) * id;
        if (uu < 0 || uu > 1) continue;
        const qx = ty * e1z - tz * e1y, qy = tz * e1x - tx * e1z, qz = tx * e1y - ty * e1x, vv = (dx * qx + dy * qy + dz * qz) * id;
        if (vv < 0 || uu + vv > 1) continue;
        const t = (e2x * qx + e2y * qy + e2z * qz) * id;
        if (t > 1e-6 && t < best) { best = t; if (any) return t; }
      }
    }
    return best < tmax ? best : Infinity;
  }
  return {
    n: nt,
    hit: (o, d, tmax = Infinity, ground = false) => { let t = trace(o[0], o[1], o[2], d[0], d[1], d[2], tmax, false); if (ground && d[1] < 0) { const g = -o[1] / d[1]; if (g > 1e-6 && g < t) t = g; } return t; },
    occluded: (ox, oy, oz, dx, dy, dz, tmax, ground = false) => { if (ground && dy < 0 && -oy / dy < tmax && -oy / dy > 1e-6) return true; return trace(ox, oy, oz, dx, dy, dz, tmax, true) < Infinity; },
    nearT: (ox, oy, oz, dx, dy, dz, tmax) => trace(ox, oy, oz, dx, dy, dz, tmax, false),
  };
}
