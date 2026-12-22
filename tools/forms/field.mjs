// The kit's fields: a solid as a tree of signed distances (minus inside), for soft masses that flow into each other. A
// primitive holds its own bounding ball, so a tree is cut down to what matters in a small box (prune) before it is
// sampled. All lengths are the model's; nothing here knows metres. Lifted from the picnic's sdf.mjs (our own code) and
// guarded: a primitive with axes that are not unit and square to each other throws (the picnic's third arm).
import { dot, sub, len, norm, mix3, smin, smax, clamp } from './math.mjs';
const { sqrt, abs, max, min, sign } = Math;
const P = (f, c, rad, tag, lip) => ({ k: 'p', f, c, rad, tag, lip });
function square(ax, who) {
  for (let i = 0; i < 3; i++) {
    if (abs(len(ax[i]) - 1) > 1e-3) throw new Error(`${who}: axis ${i} is not a unit vector (length ${len(ax[i]).toFixed(4)})`);
    const c = dot(ax[i], ax[(i + 1) % 3]); if (abs(c) > 1e-3) throw new Error(`${who}: axes ${i} and ${(i + 1) % 3} are not square to each other (cosine ${c.toFixed(3)})`);
  }
  return ax;
}
export const AXES = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
export function sphere(c, r, tag) { const [cx, cy, cz] = c; return P((x, y, z) => sqrt((x - cx) ** 2 + (y - cy) ** 2 + (z - cz) ** 2) - r, c, r, tag); }
export const capsule = (a, b, r, tag) => roundCone(a, b, r, r, tag);
// a cone with round ends, radius ra at a and rb at b: the exact distance
export function roundCone(a, b, ra, rb, tag) {
  const ba = sub(b, a), l2 = dot(ba, ba), rr = ra - rb, a2 = l2 - rr * rr, il2 = 1 / l2, [ax, ay, az] = a, [bx, by, bz] = ba;
  if (a2 <= 0) return sphere(ra > rb ? a : b, max(ra, rb), tag);
  const L = sqrt(l2), lo = min(-ra, L - rb), hi = max(ra, L + rb), c = mix3(a, b, (lo + hi) / 2 / L), rad = max((hi - lo) / 2, ra, rb);
  return P((x, y, z) => {
    const px = x - ax, py = y - ay, pz = z - az, yy = px * bx + py * by + pz * bz, zz = yy - l2;
    const qx = px * l2 - bx * yy, qy = py * l2 - by * yy, qz = pz * l2 - bz * yy, x2 = qx * qx + qy * qy + qz * qz;
    const y2 = yy * yy * l2, z2 = zz * zz * l2, k = sign(rr) * rr * rr * x2;
    if (sign(zz) * a2 * z2 > k) return sqrt(x2 + z2) * il2 - rb;
    if (sign(yy) * a2 * y2 < k) return sqrt(x2 + y2) * il2 - ra;
    return (sqrt(x2 * a2 * il2) + yy * rr) * il2 - ra;
  }, c, max(rad, dist(c, a) + ra, dist(c, b) + rb), tag);
}
const dist = (a, b) => len(sub(a, b));
// an ellipsoid, its axes three unit vectors square to each other (null: x, y, z), radii along them
export function ellipsoid(c, ax, r, tag) {
  const [cx, cy, cz] = c, [e0, e1, e2] = square(ax || AXES, 'ellipsoid'), [r0, r1, r2] = r, rm = min(r0, r1, r2);
  return P((x, y, z) => {
    const px = x - cx, py = y - cy, pz = z - cz;
    const u = (px * e0[0] + py * e0[1] + pz * e0[2]) / r0, v = (px * e1[0] + py * e1[1] + pz * e1[2]) / r1, w = (px * e2[0] + py * e2[1] + pz * e2[2]) / r2;
    const k0 = sqrt(u * u + v * v + w * w), k1 = sqrt(u * u / (r0 * r0) + v * v / (r1 * r1) + w * w / (r2 * r2));
    return k1 > 1e-9 / rm ? (k0 < 1 ? max(k0 * (k0 - 1) / k1, (k0 - 1) * rm) : k0 * (k0 - 1) / k1) : -rm;   // (inside, never deeper than the least radius allows)
  }, c, max(r0, r1, r2), tag, min(2, 1 + 0.4 * (max(r0, r1, r2) / rm - 1)));
}
// a box, half sizes h along its axes, its edges rounded by rr (inside the half sizes)
export function roundBox(c, ax, h, rr = 0, tag) {
  const [cx, cy, cz] = c, [e0, e1, e2] = square(ax || AXES, 'roundBox');
  return P((x, y, z) => {
    const px = x - cx, py = y - cy, pz = z - cz;
    const qx = abs(px * e0[0] + py * e0[1] + pz * e0[2]) - h[0] + rr, qy = abs(px * e1[0] + py * e1[1] + pz * e1[2]) - h[1] + rr, qz = abs(px * e2[0] + py * e2[1] + pz * e2[2]) - h[2] + rr;
    return sqrt(max(qx, 0) ** 2 + max(qy, 0) ** 2 + max(qz, 0) ** 2) + min(max(qx, qy, qz), 0) - rr;
  }, c, sqrt(h[0] ** 2 + h[1] ** 2 + h[2] ** 2), tag);
}
// a half-space: the side of the plane through o against its normal n is inside (no ball: never left out)
export function plane(o, n, tag) { const [ox, oy, oz] = o, [nx, ny, nz] = norm(n); return P((x, y, z) => (x - ox) * nx + (y - oy) * ny + (z - oz) * nz, o, Infinity, tag); }
// any shape written by hand, with the ball that holds it; lip: how much steeper than a distance it may be (1.25 allowed)
export const custom = (f, c, rad, tag, lip) => P(f, c, rad, tag, lip);

// ---- flat outlines: a closed polygon's distance (points [x, y])
function poly2(pts) {
  const n = pts.length;
  return (x, y) => {
    let d = Infinity, s = 1;
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const a = pts[i], b = pts[j], ex = b[0] - a[0], ey = b[1] - a[1], wx = x - a[0], wy = y - a[1], t = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey || 1)), dx = wx - ex * t, dy = wy - ey * t;
      d = min(d, dx * dx + dy * dy);
      const c1 = y >= a[1], c2 = y < b[1], c3 = ex * wy > ey * wx; if ((c1 && c2 && c3) || (!c1 && !c2 && !c3)) s = -s;
    }
    return s * sqrt(d);
  };
}
// a solid turned about the upright axis through 0 from its outline [[r, y], ..] (closed along the axis by itself)
export function revolve(prof, tag) {
  const pts = prof.map(p => p.slice(0, 2)), f = poly2(pts.concat(pts.slice().reverse().map(p => [-p[0], p[1]]))), ys = pts.map(p => p[1]), y0 = (min(...ys) + max(...ys)) / 2;
  return P((x, y, z) => f(sqrt(x * x + z * z), y), [0, y0, 0], max(...pts.map(p => Math.hypot(p[0], p[1] - y0))), tag);
}
// an outline in x and z drawn out to y = -h .. h, its edges rounded by rr
export function extrude(poly, h, rr = 0, tag) {
  const f = poly2(poly), c = [0, 1].map(k => (min(...poly.map(p => p[k])) + max(...poly.map(p => p[k]))) / 2);
  return P((x, y, z) => { const a = f(x, z) + rr, b = abs(y) - h + rr; return min(max(a, b), 0) + sqrt(max(a, 0) ** 2 + max(b, 0) ** 2) - rr; }, [c[0], 0, c[1]], Math.hypot(h, max(...poly.map(p => Math.hypot(p[0] - c[0], p[1] - c[1])))), tag);
}
// a crowd of tight neighbours: one many-sided body round each point (nearest-point cells), each `gap` from the next,
// edges rounded by `round`, held inside `within` (a node; without it the outer ones have no end). A hard union with
// .list, one node a body, so each can be made alone
export function cells(points, { gap = 0, round = 0, within = null, near = 26 } = {}) {
  const list = points.map((p, i) => {
    const nb = points.map((q, j) => [dist(p, q), j]).filter(e => e[1] !== i).sort((a, b) => a[0] - b[0]).slice(0, near)
      .map(([d, j]) => { const n = norm(sub(points[j], p)); return [n[0], n[1], n[2], dot(n, p) + d / 2 - gap / 2]; });
    const f = (x, y, z) => { let v = -1e9; for (const q of nb) v = smax(v, x * q[0] + y * q[1] + z * q[2] - q[3], round); return v; };
    const body = P(f, p, within ? Infinity : max(...nb.slice(0, 12).map(q => 4 * (q[3] - (q[0] * p[0] + q[1] * p[1] + q[2] * p[2])))), 'cell' + i);
    body.reach = nb.length ? max(...nb.map(q => q[3] - (q[0] * p[0] + q[1] * p[1] + q[2] * p[2]))) : 0;
    return within ? inter(round, body, within) : body;
  });
  return Object.assign(union(0, list), { list });
}
// many atoms under one closed skin a tag: a sum of soft balls, cut where it equals iso. list: [{ p, r, tag }]; an atom
// alone would show a ball of radius r (default: iso's own). tag: only the atoms of that tag, or all as one skin; without
// it and with tags in the list, a hard union of one skin a tag (.list, .tags), each to be coloured alone
export function atoms(list, { sigma, iso = 0.5, tag } = {}) {
  const tags = [...new Set(list.map(a => a.tag))];
  if (tag === undefined && tags.length > 1) { const L = tags.map(t => atoms(list, { sigma, iso, tag: t })); return Object.assign(union(0, L), { list: L, tags }); }
  const A = tag === undefined ? list : list.filter(a => a.tag === tag), s2 = 1 / (2 * sigma * sigma), li = Math.log(iso), R0 = sigma * (li < -0.5 ? sqrt(-2 * li) : 0.5 - li), far = R0 + 4.5 * sigma, H = new Map(), cell = far;
  const W = A.map(a => (a.r === undefined ? 1 : Math.exp(a.r * a.r * s2) * iso)), key = (i, j, k) => i + 1048576 * (j + 1024 * (k + 512) + 512);
  A.forEach((a, i) => { const k = key(...a.p.map(v => Math.floor(v / cell))), l = H.get(k); if (l) l.push(i); else H.set(k, [i]); });
  const value = (r, x, y, z) => { let q = 0; for (let i = 0; i < r.length; i++) { const p = A[r[i]].p, d = (x - p[0]) ** 2 + (y - p[1]) ** 2 + (z - p[2]) ** 2; q += W[r[i]] * Math.exp(-d * s2); } if (q < 1e-12) return far; const l = Math.log(q); return sigma * (l < -0.5 ? sqrt(-2 * l) : 0.5 - l) - R0; };
  const c = [0, 1, 2].map(k => (min(...A.map(a => a.p[k])) + max(...A.map(a => a.p[k]))) / 2), rad = max(...A.map(a => dist(a.p, c) + (a.r || R0))) + sigma;
  const near = (x, y, z, r) => { const o = [], lo = [x, y, z].map(v => Math.floor((v - r) / cell)), hi = [x, y, z].map(v => Math.floor((v + r) / cell)); for (let i = lo[0]; i <= hi[0]; i++) for (let j = lo[1]; j <= hi[1]; j++) for (let k = lo[2]; k <= hi[2]; k++) { const l = H.get(key(i, j, k)); if (l) o.push(...l); } return o; };
  const n = P((x, y, z) => value(near(x, y, z, far), x, y, z), c, rad, tag, 2);
  n.local = (q, hd) => { const r = near(q[0], q[1], q[2], hd + far); return (x, y, z) => value(r, x, y, z); };   // (inside a small box only the atoms near it)
  return n;
}

// ---- joins (k: how wide the rounding is, model units), and changes to a whole tree
const ch = l => l.flat().filter(Boolean);
export const union = (k, ...c) => ({ k: 'u', s: k, ch: ch(c) });
export const inter = (k, ...c) => ({ k: 'x', s: k, ch: ch(c) });
export const diff = (k, a, b) => ({ k: 'd', s: k, a, b });
// moved out by d (a number, or a function of the place that never changes by more than `amp` within a small box)
export const offset = (a, d, amp = 0) => ({ k: 'o', a, d, amp });
// a relief added to the distance: fn(x, y, z), never more than amp either way
export const displace = (a, fn, amp) => ({ k: 'w', a, fn, amp });
// the space bent first: fn(x, y, z) -> [x, y, z] in the unbent tree; lip: how much it may stretch
export const warp = (a, fn, lip = 1.5, ball) => ({ k: 'm', a, fn, lip, ball });

export function compile(n) {
  switch (n.k) {
    case 'p': return n.f;
    case 'u': case 'x': {
      const f = n.ch.map(compile), k = n.s;
      if (f.length === 1) return f[0];
      if (f.length === 2) { const [a, b] = f; return n.k === 'u' ? (x, y, z) => smin(a(x, y, z), b(x, y, z), k) : (x, y, z) => smax(a(x, y, z), b(x, y, z), k); }
      return n.k === 'u' ? (x, y, z) => { let v = f[0](x, y, z); for (let i = 1; i < f.length; i++) v = smin(v, f[i](x, y, z), k); return v; }
        : (x, y, z) => { let v = f[0](x, y, z); for (let i = 1; i < f.length; i++) v = smax(v, f[i](x, y, z), k); return v; };
    }
    case 'd': { const a = compile(n.a), b = compile(n.b), k = n.s; return (x, y, z) => smax(a(x, y, z), -b(x, y, z), k); }
    case 'o': { const a = compile(n.a), d = n.d; return typeof d === 'function' ? (x, y, z) => a(x, y, z) - d(x, y, z) : (x, y, z) => a(x, y, z) - d; }
    case 'w': { const a = compile(n.a), fn = n.fn; return (x, y, z) => a(x, y, z) + fn(x, y, z); }
    case 'm': { const a = compile(n.a), fn = n.fn; return (x, y, z) => { const q = fn(x, y, z); return a(q[0], q[1], q[2]); }; }
  }
  throw new Error('field: no such node ' + n.k);
}
// the tree inside a box (centre c, half diagonal hd) without what cannot matter there: { n, lo, hi }, bounds of its value
const LIP = 1.25;
export function prune(n, c, hd) {
  const [x, y, z] = c;
  switch (n.k) {
    case 'p': {
      if (n.rad < Infinity) { const d = dist(c, n.c) - n.rad; if (d > hd * 2) return { n, lo: d - hd, hi: 1e9 }; }
      const f = n.local ? n.local(c, hd) : n.f, v = f(x, y, z), L = max(n.lip || 0, LIP);
      return { n: n.local ? { ...n, f, local: null } : n, lo: v - L * hd, hi: v + L * hd };
    }
    case 'u': case 'x': {
      const r = n.ch.map(q => prune(q, c, hd)), U = n.k === 'u';
      if (U) {
        const top = min(...r.map(q => q.hi)), keep = r.filter(q => q.lo <= top + n.s);
        return keep.length === 1 ? keep[0] : { n: { k: 'u', s: n.s, ch: keep.map(q => q.n) }, lo: min(...keep.map(q => q.lo)) - n.s / 4 * (keep.length - 1), hi: top };
      }
      const bot = max(...r.map(q => q.lo)), keep = r.filter(q => q.hi >= bot - n.s);
      return keep.length === 1 ? keep[0] : { n: { k: 'x', s: n.s, ch: keep.map(q => q.n) }, lo: bot, hi: max(...keep.map(q => q.hi)) + n.s / 4 * (keep.length - 1) };
    }
    case 'd': {
      const a = prune(n.a, c, hd), b = prune(n.b, c, hd);
      if (b.lo > -a.lo + n.s) return a;   // (the cut is far: the shape alone)
      return { n: { k: 'd', s: n.s, a: a.n, b: b.n }, lo: max(a.lo, -b.hi), hi: max(a.hi, -b.lo) + n.s / 4 };
    }
    case 'o': { const a = prune(n.a, c, hd), d = typeof n.d === 'function' ? n.d(x, y, z) : n.d; return { n: { ...n, a: a.n }, lo: a.lo - d - n.amp, hi: a.hi - d + n.amp }; }
    case 'w': { const a = prune(n.a, c, hd); return { n: { ...n, a: a.n }, lo: a.lo - n.amp, hi: a.hi + n.amp }; }
    case 'm': { const a = prune(n.a, n.fn(x, y, z), hd * n.lip); return { n: { ...n, a: a.n }, lo: a.lo, hi: a.hi }; }
  }
}
// every primitive of a tree
export function prims(n, out = []) {
  if (!n) return out;
  if (n.k === 'p') out.push(n); else if (n.ch) n.ch.forEach(q => prims(q, out)); else { prims(n.a, out); if (n.k === 'd') prims(n.b, out); }
  return out;
}
// a box that holds the solid: its primitives' balls (what is cut away does not count), let out by the joins' rounding
export function boxOf(n, grow = 0) {
  if (n.k === 'p') { if (!(n.rad < Infinity)) return null; return [n.c.map(v => v - n.rad - grow), n.c.map(v => v + n.rad + grow)]; }
  if (n.k === 'u') { const b = n.ch.map(q => boxOf(q, grow + n.s / 4)); if (b.some(q => !q)) return null; return [0, 1].map(s => [0, 1, 2].map(k => (s ? max : min)(...b.map(q => q[s][k])))); }
  if (n.k === 'x') { const b = n.ch.map(q => boxOf(q, grow)).filter(Boolean); if (!b.length) return null; return [0, 1].map(s => [0, 1, 2].map(k => (s ? min : max)(...b.map(q => q[s][k])))); }
  if (n.k === 'm') { if (!n.ball) return null; return [n.ball[0].map(v => v - n.ball[1] - grow), n.ball[0].map(v => v + n.ball[1] + grow)]; }
  return boxOf(n.a, grow + (n.k === 'w' ? n.amp : n.k === 'o' ? (typeof n.d === 'number' ? max(0, n.d) : n.amp) : 0));
}
// the direction of steepest rise at p, a unit vector (steps of h either way)
export function gradient(f, p, h) {
  const [x, y, z] = p, gx = f(x + h, y, z) - f(x - h, y, z), gy = f(x, y + h, z) - f(x, y - h, z), gz = f(x, y, z + h) - f(x, y, z - h), l = sqrt(gx * gx + gy * gy + gz * gz) || 1;
  return [gx / l, gy / l, gz / l];
}
// p taken onto the solid's surface, a few steps along the gradient
export function onto(f, p, h, steps = 3) { let q = p; for (let i = 0; i < steps; i++) { const d = f(q[0], q[1], q[2]), g = gradient(f, q, h); q = [q[0] - d * g[0], q[1] - d * g[1], q[2] - d * g[2]]; } return q; }
