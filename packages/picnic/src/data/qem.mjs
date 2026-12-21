// Quadric edge-collapse decimation (our own code, after Garland and Heckbert's error quadrics): every vertex carries the
// sum of its faces' plane quadrics, times its region's weight (the face 8, ears and hands 4, the body 1: errors there cost
// more, so their triangles stay); open edges carry a plane across them, so holes and hems keep their outline. The edge of
// least error goes first, to the better of its ends or its middle; a collapse that would fold a face over, pinch the mesh
// (more than two shared neighbours) or leave a sliver is refused. Stops at the target face count.
// decimate({ pos, tri }, target, weight(i) -> w, { endpoints, minDot }): { pos, tri, map } (map: for each kept vertex,
// the input vertex whose place it has: with endpoints only, its other values are that vertex's exactly)
export function decimate(mesh, target, weightOf = () => 1, opts = {}) {
  const P = Float64Array.from(mesh.pos), nv = P.length / 3, T = Uint32Array.from(mesh.tri), nt = T.length / 3;
  if (nt <= target) return { pos: P, tri: T, map: Int32Array.from({ length: nv }, (_, i) => i) };
  const Q = new Float64Array(nv * 10), W = new Float64Array(nv);
  for (let v = 0; v < nv; v++) W[v] = weightOf(v);
  const dead = new Uint8Array(nt), gone = new Uint8Array(nv), ver = new Uint32Array(nv), src = Int32Array.from({ length: nv }, (_, i) => i);
  // vertex -> faces
  const vf = Array.from({ length: nv }, () => []);
  for (let f = 0; f < nt; f++) for (let c = 0; c < 3; c++) vf[T[3 * f + c]].push(f);
  const addQ = (v, a, b, c, d, w) => {
    const q = Q.subarray(10 * v, 10 * v + 10);
    q[0] += w * a * a; q[1] += w * a * b; q[2] += w * a * c; q[3] += w * a * d; q[4] += w * b * b; q[5] += w * b * c; q[6] += w * b * d; q[7] += w * c * c; q[8] += w * c * d; q[9] += w * d * d;
  };
  const fn = new Float64Array(3);
  const faceN = f => {
    const a = T[3 * f], b = T[3 * f + 1], c = T[3 * f + 2];
    const ux = P[3 * b] - P[3 * a], uy = P[3 * b + 1] - P[3 * a + 1], uz = P[3 * b + 2] - P[3 * a + 2];
    const vx = P[3 * c] - P[3 * a], vy = P[3 * c + 1] - P[3 * a + 1], vz = P[3 * c + 2] - P[3 * a + 2];
    fn[0] = uy * vz - uz * vy; fn[1] = uz * vx - ux * vz; fn[2] = ux * vy - uy * vx;
    return Math.hypot(fn[0], fn[1], fn[2]);
  };
  for (let f = 0; f < nt; f++) {
    const l = faceN(f); if (l < 1e-20) continue;
    const a = fn[0] / l, b = fn[1] / l, c = fn[2] / l, v0 = T[3 * f], d = -(a * P[3 * v0] + b * P[3 * v0 + 1] + c * P[3 * v0 + 2]), area = l / 2;
    for (let k = 0; k < 3; k++) { const v = T[3 * f + k]; addQ(v, a, b, c, d, area * W[v]); }
  }
  // open edges: a plane through the edge, upright to its face, heavily weighted
  const ekey = (a, b) => (a < b ? a * nv + b : b * nv + a);
  const ecount = new Map();
  for (let f = 0; f < nt; f++) for (let k = 0; k < 3; k++) { const e = ekey(T[3 * f + k], T[3 * f + (k + 1) % 3]); ecount.set(e, (ecount.get(e) || 0) + 1); }
  for (let f = 0; f < nt; f++) {
    const l = faceN(f); if (l < 1e-20) continue;
    const nx = fn[0] / l, ny = fn[1] / l, nz = fn[2] / l;
    for (let k = 0; k < 3; k++) {
      const a = T[3 * f + k], b = T[3 * f + (k + 1) % 3];
      if (ecount.get(ekey(a, b)) !== 1) continue;
      const ex = P[3 * b] - P[3 * a], ey = P[3 * b + 1] - P[3 * a + 1], ez = P[3 * b + 2] - P[3 * a + 2], el = Math.hypot(ex, ey, ez) || 1;
      let px = ey * nz - ez * ny, py = ez * nx - ex * nz, pz = ex * ny - ey * nx; const pl = Math.hypot(px, py, pz) || 1; px /= pl; py /= pl; pz /= pl;
      const d = -(px * P[3 * a] + py * P[3 * a + 1] + pz * P[3 * a + 2]), w = 20 * el * el * Math.max(W[a], W[b]);
      addQ(a, px, py, pz, d, w); addQ(b, px, py, pz, d, w);
    }
  }
  const qerr = (q, x, y, z) => q[0] * x * x + 2 * q[1] * x * y + 2 * q[2] * x * z + 2 * q[3] * x + q[4] * y * y + 2 * q[5] * y * z + 2 * q[6] * y + q[7] * z * z + 2 * q[8] * z + q[9];
  const qs = new Float64Array(10);
  // the cost of an edge and where it would go (0: to a, 1: to b, 2: the middle)
  const best = new Float64Array(4);
  function cost(a, b) {
    for (let i = 0; i < 10; i++) qs[i] = Q[10 * a + i] + Q[10 * b + i];
    const ax = P[3 * a], ay = P[3 * a + 1], az = P[3 * a + 2], bx = P[3 * b], by = P[3 * b + 1], bz = P[3 * b + 2];
    const mx = (ax + bx) / 2, my = (ay + by) / 2, mz = (az + bz) / 2;
    const ea = qerr(qs, ax, ay, az), eb = qerr(qs, bx, by, bz), em = qerr(qs, mx, my, mz);
    const len2 = (ax - bx) ** 2 + (ay - by) ** 2 + (az - bz) ** 2, tiny = 1e-3 * len2 * Math.max(W[a], W[b]) * len2;   // (a little for length: short edges first among equals)
    if (opts.endpoints) { if (ea <= eb) { best[0] = ea + tiny; best[1] = ax; best[2] = ay; best[3] = az; return 0; } best[0] = eb + tiny; best[1] = bx; best[2] = by; best[3] = bz; return 1; }
    if (ea <= eb && ea <= em) { best[0] = ea + tiny; best[1] = ax; best[2] = ay; best[3] = az; return 0; }
    if (eb <= em) { best[0] = eb + tiny; best[1] = bx; best[2] = by; best[3] = bz; return 1; }
    best[0] = em + tiny; best[1] = mx; best[2] = my; best[3] = mz; return 2;
  }
  // a binary heap of [cost, a, b, verA, verB]
  let hc = new Float64Array(1 << 16), ha = new Int32Array(1 << 16), hb = new Int32Array(1 << 16), hva = new Uint32Array(1 << 16), hvb = new Uint32Array(1 << 16), hn = 0;
  const grow = () => { const n = hc.length * 2; const g = (A, C) => { const x = new C(n); x.set(A); return x; }; hc = g(hc, Float64Array); ha = g(ha, Int32Array); hb = g(hb, Int32Array); hva = g(hva, Uint32Array); hvb = g(hvb, Uint32Array); };
  const swap = (i, j) => { let t = hc[i]; hc[i] = hc[j]; hc[j] = t; t = ha[i]; ha[i] = ha[j]; ha[j] = t; t = hb[i]; hb[i] = hb[j]; hb[j] = t; t = hva[i]; hva[i] = hva[j]; hva[j] = t; t = hvb[i]; hvb[i] = hvb[j]; hvb[j] = t; };
  const push = (c, a, b) => {
    if (hn >= hc.length) grow();
    let i = hn++; hc[i] = c; ha[i] = a; hb[i] = b; hva[i] = ver[a]; hvb[i] = ver[b];
    while (i > 0) { const p = (i - 1) >> 1; if (hc[p] <= hc[i]) break; swap(i, p); i = p; }
  };
  const pop = () => {
    hn--; swap(0, hn);
    let i = 0;
    for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < hn && hc[l] < hc[m]) m = l; if (r < hn && hc[r] < hc[m]) m = r; if (m === i) break; swap(i, m); i = m; }
    return hn;
  };
  for (const e of ecount.keys()) { const a = Math.floor(e / nv), b = e % nv; cost(a, b); push(best[0], a, b); }
  const nbrs = (v, out) => { out.clear(); for (const f of vf[v]) if (!dead[f]) for (let k = 0; k < 3; k++) { const w = T[3 * f + k]; if (w !== v) out.add(w); } return out; };
  const NA = new Set(), NB = new Set();
  let live = nt;
  const minDot = opts.minDot === undefined ? 0.2 : opts.minDot;
  while (live > target && hn > 0) {
    const i = pop(), a = ha[i], b = hb[i];
    if (gone[a] || gone[b] || hva[i] !== ver[a] || hvb[i] !== ver[b]) continue;
    const which = cost(a, b), nx = best[1], ny = best[2], nz = best[3];
    // pinching: more than two shared neighbours
    nbrs(a, NA); nbrs(b, NB);
    let shared = 0; for (const w of NA) if (NB.has(w)) shared++;
    if (shared > 2) continue;
    // folding: a face that keeps a or b must not turn over, nor become a sliver
    let ok = true;
    for (const v of [a, b]) {
      for (const f of vf[v]) {
        if (dead[f]) continue;
        const i0 = T[3 * f], i1 = T[3 * f + 1], i2 = T[3 * f + 2];
        if ((i0 === a || i1 === a || i2 === a) && (i0 === b || i1 === b || i2 === b)) continue;   // (it goes)
        const l0 = faceN(f); if (l0 < 1e-20) continue;
        const ox = fn[0] / l0, oy = fn[1] / l0, oz = fn[2] / l0;
        const sx = P[3 * v], sy = P[3 * v + 1], sz = P[3 * v + 2];
        P[3 * v] = nx; P[3 * v + 1] = ny; P[3 * v + 2] = nz;
        const l1 = faceN(f);
        P[3 * v] = sx; P[3 * v + 1] = sy; P[3 * v + 2] = sz;
        if (l1 < 1e-20 || (fn[0] * ox + fn[1] * oy + fn[2] * oz) / l1 < minDot) { ok = false; break; }
      }
      if (!ok) break;
    }
    if (!ok) continue;
    // collapse b into a
    P[3 * a] = nx; P[3 * a + 1] = ny; P[3 * a + 2] = nz;
    if (which === 1) src[a] = src[b];   // (where its place came from: the vertex whose other values it keeps)
    for (let k = 0; k < 10; k++) Q[10 * a + k] += Q[10 * b + k];
    W[a] = Math.max(W[a], W[b]);
    for (const f of vf[b]) {
      if (dead[f]) continue;
      let hasA = false;
      for (let k = 0; k < 3; k++) if (T[3 * f + k] === a) hasA = true;
      if (hasA) { dead[f] = 1; live--; continue; }
      for (let k = 0; k < 3; k++) if (T[3 * f + k] === b) T[3 * f + k] = a;
      vf[a].push(f);
    }
    vf[a] = vf[a].filter(f => !dead[f]);
    gone[b] = 1; ver[a]++;
    nbrs(a, NA);
    for (const w of NA) { cost(a, w); push(best[0], a, w); }   // (only a's edges changed: the others' entries stand)
  }
  // compact
  const map = new Int32Array(nv).fill(-1), keep = [];
  const tri = [];
  for (let f = 0; f < nt; f++) {
    if (dead[f]) continue;
    for (let k = 0; k < 3; k++) { const v = T[3 * f + k]; if (map[v] < 0) { map[v] = keep.length; keep.push(v); } tri.push(map[v]); }
  }
  const pos = new Float64Array(keep.length * 3);
  keep.forEach((v, i) => { pos[3 * i] = P[3 * v]; pos[3 * i + 1] = P[3 * v + 1]; pos[3 * i + 2] = P[3 * v + 2]; });
  return { pos, tri: Uint32Array.from(tri), map: Int32Array.from(keep.map(v => src[v])) };
}
