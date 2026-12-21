// The field library of the picnic's generator (gen_scene.mjs): signed distances in metres (negative inside), our own
// code. A field is a tree of nodes: primitives (each with a bounding ball, for pruning), smooth unions, smooth
// intersections and smooth subtractions (a polynomial smooth minimum of width k). prune(node, c, hd) gives the tree that
// matters inside a box (centre c, half diagonal hd), with bounds of its value there; compile(node) a plain function
// (x, y, z) => distance. The sparse surface nets (nets.mjs) prune once per coarse cell and evaluate the small tree there.
const { sqrt, abs, max, min, sign } = Math;
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
export const len = a => sqrt(dot(a, a));
export const norm = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const lerp3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
// the polynomial smooth minimum (width k): min(a, b) less a quadratic bulge where they are within k of each other
export const smin = (a, b, k) => { if (k <= 0) return a < b ? a : b; const h = max(k - abs(a - b), 0) / k; return (a < b ? a : b) - h * h * k * 0.25; };
export const smax = (a, b, k) => -smin(-a, -b, k);

// ---- primitives: each { k: 'p', f(x, y, z), c, rad, tag, lip } (c, rad: a ball holding the shape; tag: what it is, for
// regions; lip: how much steeper than a distance it may be, when more than prune's 1.25: a long ellipsoid's bound, a
// shape written by hand). Lipschitz about 1 (the ellipsoid's bound is the usual approximation)
const P = (f, c, rad, tag, lip) => ({ k: 'p', f, c, rad, tag, lip });
export function sphere(c, r, tag) { const [cx, cy, cz] = c; return P((x, y, z) => sqrt((x - cx) ** 2 + (y - cy) ** 2 + (z - cz) ** 2) - r, c, r, tag); }
export function capsule(a, b, r, tag) { return roundCone(a, b, r, r, tag); }
// a cone with round ends (radius ra at a, rb at b): the exact distance, written out from the cone's tangent geometry
export function roundCone(a, b, ra, rb, tag) {
  const ba = sub(b, a), l2 = dot(ba, ba), rr = ra - rb, a2 = l2 - rr * rr, il2 = 1 / l2, [ax, ay, az] = a, [bx, by, bz] = ba;
  const c = lerp3(a, b, 0.5), rad = sqrt(l2) / 2 + max(ra, rb);
  if (a2 <= 0) return sphere(ra > rb ? a : b, max(ra, rb), tag);
  return P((x, y, z) => {
    const px = x - ax, py = y - ay, pz = z - az, yy = px * bx + py * by + pz * bz, zz = yy - l2;
    const qx = px * l2 - bx * yy, qy = py * l2 - by * yy, qz = pz * l2 - bz * yy, x2 = qx * qx + qy * qy + qz * qz;
    const y2 = yy * yy * l2, z2 = zz * zz * l2, k = sign(rr) * rr * rr * x2;
    if (sign(zz) * a2 * z2 > k) return sqrt(x2 + z2) * il2 - rb;
    if (sign(yy) * a2 * y2 < k) return sqrt(x2 + y2) * il2 - ra;
    return (sqrt(x2 * a2 * il2) + yy * rr) * il2 - ra;
  }, c, rad, tag);
}
// an ellipsoid with its own axes (three unit vectors) and radii
export function ellipsoid(c, ax, r, tag) {
  const [cx, cy, cz] = c, [e0, e1, e2] = ax, [r0, r1, r2] = r, rm = min(r0, r1, r2);
  return P((x, y, z) => {
    const px = x - cx, py = y - cy, pz = z - cz;
    const u = (px * e0[0] + py * e0[1] + pz * e0[2]) / r0, v = (px * e1[0] + py * e1[1] + pz * e1[2]) / r1, w = (px * e2[0] + py * e2[1] + pz * e2[2]) / r2;
    const k0 = sqrt(u * u + v * v + w * w), k1 = sqrt(u * u / (r0 * r0) + v * v / (r1 * r1) + w * w / (r2 * r2));
    // (inside, the usual bound grows very steep towards the centre of a long ellipsoid: never deeper than the scaled
    // ellipsoid's margin, (k0 - 1) times the least radius, which is a true bound and no steeper than 1)
    return k1 > 1e-9 ? (k0 < 1 ? max(k0 * (k0 - 1) / k1, (k0 - 1) * rm) : k0 * (k0 - 1) / k1) : -rm;
  }, c, max(r0, r1, r2), tag, min(2, 1 + 0.4 * (max(r0, r1, r2) / rm - 1)));
}
// a box with rounded edges, its own axes, half sizes h and rounding rr
export function roundBox(c, ax, h, rr, tag) {
  const [cx, cy, cz] = c, [e0, e1, e2] = ax;
  return P((x, y, z) => {
    const px = x - cx, py = y - cy, pz = z - cz;
    const qx = abs(px * e0[0] + py * e0[1] + pz * e0[2]) - h[0] + rr, qy = abs(px * e1[0] + py * e1[1] + pz * e1[2]) - h[1] + rr, qz = abs(px * e2[0] + py * e2[1] + pz * e2[2]) - h[2] + rr;
    return sqrt(max(qx, 0) ** 2 + max(qy, 0) ** 2 + max(qz, 0) ** 2) + min(max(qx, qy, qz), 0) - rr;
  }, c, sqrt(h[0] ** 2 + h[1] ** 2 + h[2] ** 2), tag);
}
// a half-space: the side of the plane through o against its normal n is inside (bounded by a big ball: never pruned)
export function plane(o, n, tag) { const [ox, oy, oz] = o, [nx, ny, nz] = norm(n); return P((x, y, z) => (x - ox) * nx + (y - oy) * ny + (z - oz) * nz, o, 1e9, tag); }
// any shape given as a function with its ball (the hair's clumps, the cloth's slack)
export const custom = (f, c, rad, tag, lip) => P(f, c, rad, tag, lip);

// ---- the tree's joins
export const union = (k, ...ch) => ({ k: 'u', s: k, ch: ch.flat().filter(Boolean) });
export const inter = (k, ...ch) => ({ k: 'x', s: k, ch: ch.flat().filter(Boolean) });
export const diff = (k, a, b) => ({ k: 'd', s: k, a, b });
// a shape moved out by d (an inflated shell's base) or a field displaced by a function of the point
export const offset = (a, d) => ({ k: 'o', a, d });
export const displace = (a, fn, amp) => ({ k: 'w', a, fn, amp });

// the value at a point (the whole tree)
export function evalNode(n, x, y, z) {
  switch (n.k) {
    case 'p': return n.f(x, y, z);
    case 'u': { let v = evalNode(n.ch[0], x, y, z); for (let i = 1; i < n.ch.length; i++) v = smin(v, evalNode(n.ch[i], x, y, z), n.s); return v; }
    case 'x': { let v = evalNode(n.ch[0], x, y, z); for (let i = 1; i < n.ch.length; i++) v = smax(v, evalNode(n.ch[i], x, y, z), n.s); return v; }
    case 'd': return smax(evalNode(n.a, x, y, z), -evalNode(n.b, x, y, z), n.s);
    case 'o': return evalNode(n.a, x, y, z) - (typeof n.d === 'function' ? n.d(x, y, z) : n.d);
    case 'w': return evalNode(n.a, x, y, z) + n.fn(x, y, z);
  }
  return 1e9;
}
// a plain function of the tree (closures all the way down)
export function compile(n) {
  switch (n.k) {
    case 'p': return n.f;
    case 'u': case 'x': {
      const fs = n.ch.map(compile), k = n.s, s = n.k === 'u' ? 1 : -1;
      if (fs.length === 1) return fs[0];
      if (fs.length === 2) { const [f0, f1] = fs; return s > 0 ? (x, y, z) => smin(f0(x, y, z), f1(x, y, z), k) : (x, y, z) => smax(f0(x, y, z), f1(x, y, z), k); }
      return s > 0 ? (x, y, z) => { let v = fs[0](x, y, z); for (let i = 1; i < fs.length; i++) v = smin(v, fs[i](x, y, z), k); return v; }
        : (x, y, z) => { let v = fs[0](x, y, z); for (let i = 1; i < fs.length; i++) v = smax(v, fs[i](x, y, z), k); return v; };
    }
    case 'd': { const fa = compile(n.a), fb = compile(n.b), k = n.s; return (x, y, z) => smax(fa(x, y, z), -fb(x, y, z), k); }
    case 'o': { const fa = compile(n.a), d = n.d; return typeof d === 'function' ? (x, y, z) => fa(x, y, z) - d(x, y, z) : (x, y, z) => fa(x, y, z) - d; }
    case 'w': { const fa = compile(n.a), fn = n.fn; return (x, y, z) => fa(x, y, z) + fn(x, y, z); }
  }
  return () => 1e9;
}
// the tree inside a box (centre c, half diagonal hd), with what can be left out dropped: { n, lo, hi } (bounds of its
// value in the box, with a margin for fields a little steeper than 1), or null for a union child that cannot matter
const LIP = 1.25;
export function prune(n, c, hd) {
  const [x, y, z] = c;
  switch (n.k) {
    case 'p': {
      if (n.rad < 1e8) { const dc = sqrt((x - n.c[0]) ** 2 + (y - n.c[1]) ** 2 + (z - n.c[2]) ** 2) - n.rad; if (dc > hd * 2 + 0.05) return { n, lo: dc - hd, hi: 1e9 }; }
      const v = n.f(x, y, z), L = n.lip > LIP ? n.lip : LIP; return { n, lo: v - L * hd, hi: v + L * hd };
    }
    case 'u': case 'x': {
      const r = n.ch.map(ch => prune(ch, c, hd)), U = n.k === 'u';
      if (U) {
        const top = min(...r.map(q => q.hi)), keep = r.filter(q => q.lo <= top + n.s);
        if (keep.length === 1) return keep[0];
        return { n: { k: 'u', s: n.s, ch: keep.map(q => q.n) }, lo: min(...keep.map(q => q.lo)) - n.s / 4, hi: top };
      }
      const bot = max(...r.map(q => q.lo)), keep = r.filter(q => q.hi >= bot - n.s);
      if (keep.length === 1) return keep[0];
      return { n: { k: 'x', s: n.s, ch: keep.map(q => q.n) }, lo: bot, hi: max(...keep.map(q => q.hi)) + n.s / 4 };
    }
    case 'd': {
      const a = prune(n.a, c, hd), b = prune(n.b, c, hd);
      if (b.lo > -a.lo + n.s || b.lo > hd * 3 + n.s) return a;   // (the cut is far: the shape alone)
      return { n: { k: 'd', s: n.s, a: a.n, b: b.n }, lo: max(a.lo, -b.hi) - n.s / 4, hi: max(a.hi, -b.lo) + n.s / 4 };
    }
    case 'o': { const a = prune(n.a, c, hd), d = typeof n.d === 'function' ? n.d(x, y, z) : n.d, m = typeof n.d === 'function' ? 0.02 : 0; return { n: { k: 'o', a: a.n, d: n.d }, lo: a.lo - d - m, hi: a.hi - d + m }; }
    case 'w': { const a = prune(n.a, c, hd); return { n: { k: 'w', a: a.n, fn: n.fn, amp: n.amp }, lo: a.lo - n.amp, hi: a.hi + n.amp }; }
  }
  return { n, lo: -1e9, hi: 1e9 };
}
// every primitive of a tree (for regions: the nearest tagged primitive names a point's region)
export function prims(n, out = []) {
  if (!n) return out;
  if (n.k === 'p') out.push(n);
  else if (n.ch) n.ch.forEach(ch => prims(ch, out));
  else if (n.k === 'd') prims(n.a, out);
  else if (n.a) prims(n.a, out);
  return out;
}
// the field's gradient (central differences, step h), normalised: the vertex normals of the fine field
export function gradient(f, x, y, z, h = 0.0004) {
  const gx = f(x + h, y, z) - f(x - h, y, z), gy = f(x, y + h, z) - f(x, y - h, z), gz = f(x, y, z + h) - f(x, y, z - h);
  const l = sqrt(gx * gx + gy * gy + gz * gz) || 1;
  return [gx / l, gy / l, gz / l];
}
// a smooth value noise in 3D from a seed (the hair's clumps, the cloth's slack, the knit): our own hash, trilinear with
// smoothstep weights
export function noise3(seed) {
  const h = (i, j, k) => { let n = (i * 374761393 + j * 668265263 + k * 1274126177 + seed * 2654435761) | 0; n = (n ^ (n >>> 13)) * 1274126177 | 0; return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  return (x, y, z) => {
    const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), fx = x - i, fy = y - j, fz = z - k;
    const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy), sz = fz * fz * (3 - 2 * fz), L = (a, b, t) => a + (b - a) * t;
    return L(L(L(h(i, j, k), h(i + 1, j, k), sx), L(h(i, j + 1, k), h(i + 1, j + 1, k), sx), sy),
      L(L(h(i, j, k + 1), h(i + 1, j, k + 1), sx), L(h(i, j + 1, k + 1), h(i + 1, j + 1, k + 1), sx), sy), sz) * 2 - 1;
  };
}
// a seeded random function (mulberry-style), the same on every run
export function rng(seed) { let s = seed >>> 0 || 1; return () => { s = (s + 0x6D2B79F5) | 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
