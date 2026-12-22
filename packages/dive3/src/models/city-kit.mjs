// The city's makers: a bag that gathers flat faces with what the shader wants to know of them, and the houses. A block of
// closed houses stands on its real outline: houses side by side along each edge, each its own height, colour and roof, a court
// inside. Everything in metres: x east, y up, z south of the spot. How fine a block is made hangs on how near the fall
// ever comes to it (city.mjs): it is one mesh for good, nothing changes level.
//
// What a corner carries: aUv.x metres along the wall / 512, aUv.y metres over the street / 256 (roofs: along the ridge, up the slope);
// kind.x: 0 wall, 1 roof, 2 flat roof or paving, 3 plain (stone, metal), 4 glass front, 5 leaves; kind.y: how bright its
// windows get; kind.z: the corners of its face (a fan: the blocks' files leave the index out, sets/city.js lays it again); ao, sun (the tangent of the horizon's height towards the evening sun), thick (street light at its foot): city-light.mjs.
import { lin, mix3, rng, clamp, mix } from '../../../../tools/forms/math.mjs';
import { mesh } from '../../../../tools/forms/mesh.mjs';
const { hypot, abs, min, max, round, PI, sin, cos, sqrt, floor, tan } = Math;
export const WALL = 0, ROOF = 1, FLAT = 2, STONE = 3, GLASS = 4, LEAF = 5;
export class Bag {
  constructor() { this.p = []; this.n = []; this.c = []; this.uv = []; this.k = []; this.i = []; this.r = []; }
  get tris() { return this.i.length / 3; }
  // a flat face, its corners counter-clockwise from outside, as a fan; cols: one colour, or one a corner
  face(P, col, kind, { uv, lit = 0, rough = 0.8, nrm } = {}) {
    const b = this.p.length / 3; let nx = 0, ny = 0, nz = 0;
    if (nrm) [nx, ny, nz] = nrm; else { for (let i = 0; i < P.length; i++) { const a = P[i], q = P[(i + 1) % P.length]; nx += (a[1] - q[1]) * (a[2] + q[2]); ny += (a[2] - q[2]) * (a[0] + q[0]); nz += (a[0] - q[0]) * (a[1] + q[1]); } const l = hypot(nx, ny, nz); if (l < 1e-6) return this; nx /= l; ny /= l; nz /= l; }
    // (a face with an inward corner is fanned from the corner that keeps most of the fan inside it)
    if (P.length > 3 && !(nrm && Array.isArray(nrm[0]))) { const m = P.length, over = o => { let t = 0; for (let i = 1; i + 1 < m; i++) { const [a, q, c] = [P[o], P[(o + i) % m], P[(o + i + 1) % m]], u = [q[0] - a[0], q[1] - a[1], q[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]]; t += max(0, -((u[1] * v[2] - u[2] * v[1]) * nx + (u[2] * v[0] - u[0] * v[2]) * ny + (u[0] * v[1] - u[1] * v[0]) * nz)); } return t; };
      let best = 0, w = over(0); for (let o = 1; o < m && w > .01; o++) { const x = over(o); if (x < w - .01) { w = x; best = o; } }
      if (best) { const turn = a => a.slice(best).concat(a.slice(0, best)); P = turn(P); if (uv) uv = turn(uv); if (Array.isArray(col[0])) col = turn(col); } }
    P.forEach((p, i) => { this.p.push(...p); if (nrm && Array.isArray(nrm[0])) this.n.push(...nrm[i]); else this.n.push(nx, ny, nz); this.c.push(...(Array.isArray(col[0]) ? col[i] : col)); const t = uv ? uv[i] : [0, p[1]]; this.uv.push(clamp(t[0] / 512), clamp(t[1] / 256)); this.k.push(kind, lit, P.length, 0); this.r.push(rough); });
    for (let i = 1; i + 1 < P.length; i++) this.i.push(b, b + i, b + i + 1);
    return this;
  }
  // smooth faces: a grid of points with their own normals, nu x nv, closed round when round is true
  grid(nu, nv, at, col, kind, { round: rd = false, flip = false } = {}) {
    const b = this.p.length / 3, w = rd ? nu : nu + 1;
    for (let j = 0; j <= nv; j++) for (let i = 0; i < w; i++) { const q = at(i / nu, j / nv); this.p.push(...q.p); this.n.push(...q.n); this.c.push(...(q.c || col)); this.uv.push(0, clamp(q.p[1] / 256)); this.k.push(kind, 0, 0, 0); this.r.push(0.7); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = b + j * w + i, c = b + j * w + (i + 1) % w, d = a + w, e = c + w, q = flip ? [a, d, c, c, d, e] : [a, c, d, c, e, d]; this.i.push(...q); }
    return this;
  }
  add(o) { const b = this.p.length / 3; for (const k of ['p', 'n', 'c', 'uv', 'k', 'r']) for (const v of o[k]) this[k].push(v); for (const i of o.i) this.i.push(b + i); return this; }
  mesh() { return mesh(this.p, this.i, { nrm: this.n, col: this.c, uv: this.uv, kind: this.k, rough: this.r }); }
}

// ---- colours (linear), as evening photographs from the hills have them, and how often each is met ----
const L = a => a.map(([h, w]) => [lin(h), w]);
export const TILE = L([['#80503f', 5], ['#74493b', 4], ['#915d48', 3], ['#694539', 3], ['#8a6551', 3]]);
export const GREY = L([['#787069', 5], ['#625b55', 4], ['#8a827a', 4], ['#56504d', 2], ['#968e82', 2], ['#6f5d51', 4]]);
const HALL = L([['#6b6966', 3], ['#84807a', 2], ['#565a5e', 2], ['#7d6a5c', 1]]);
export const COPPER = lin('#74897c'), WALLS = L([['#cdb98f', 5], ['#c4b7a0', 5], ['#d8cdb6', 5], ['#b79f7c', 3], ['#cfc6b8', 3], ['#a99a88', 2], ['#c9a98a', 2]]);
const pick = (T, r) => { let s = T.reduce((a, t) => a + t[1], 0) * r(); for (const t of T) if ((s -= t[1]) <= 0) return t[0]; return T[0][0]; };
const vary = (c, r, k = 0.12) => { const f = 1 + k * (2 * r() - 1); return c.map(v => clamp(v * f)); };
// a roof and a wall of a plot: red, light 0..9 are what the aerial picture says of its roofs
export const roofOf = (b, r) => (r() < 0.022 ? vary(COPPER, r) : vary(pick(r() < 0.10 + 0.085 * b.red ? TILE : GREY, r), r, 0.14).map(v => clamp(v * (0.90 + 0.022 * min(b.light, 7)))));
export const wallOf = (b, r) => vary(pick(WALLS, r), r, 0.10);

// ---- outlines ----
export const area = P => { let s = 0; for (let i = 0, j = P.length - 1; i < P.length; j = i++) s += P[j][0] * P[i][1] - P[i][0] * P[j][1]; return s / 2; };
export const middle = P => { let x = 0, y = 0, a = 0; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const c = P[j][0] * P[i][1] - P[i][0] * P[j][1]; a += c; x += (P[j][0] + P[i][0]) * c; y += (P[j][1] + P[i][1]) * c; } return [x / (3 * a), y / (3 * a)]; };
export const inside = (P, q) => { let s = false; for (let a = 0, b = P.length - 1; a < P.length; b = a++) if ((P[a][1] > q[1]) !== (P[b][1] > q[1]) && q[0] < (P[b][0] - P[a][0]) * (q[1] - P[a][1]) / (P[b][1] - P[a][1]) + P[a][0]) s = !s; return s; };
// every edge moved in by d (a number, or one an edge); null where the outline would turn over
export function inset(P, d) {
  const n = P.length, D = typeof d === 'number' ? P.map(() => d) : d, N = P.map((p, i) => { const q = P[(i + 1) % n], l = hypot(q[0] - p[0], q[1] - p[1]) || 1; return [-(q[1] - p[1]) / l, (q[0] - p[0]) / l]; }), out = [];
  for (let i = 0; i < n; i++) { const a = N[(i + n - 1) % n], b = N[i], da = D[(i + n - 1) % n], db = D[i], c = a[0] * b[1] - a[1] * b[0], dt = a[0] * b[0] + a[1] * b[1]; if (abs(c) < 0.05) { if (dt < 0) return null; out.push([P[i][0] + b[0] * db, P[i][1] + b[1] * db]); continue; } const x = (da * b[1] - db * a[1]) / c, y = (db * a[0] - da * b[0]) / c; if (hypot(x, y) > 8 * max(da, db)) return null; out.push([P[i][0] + x, P[i][1] + y]); }
  for (let i = 0; i < n; i++) { const p = P[i], q = P[(i + 1) % n], a = out[i], b = out[(i + 1) % n]; if ((q[0] - p[0]) * (b[0] - a[0]) + (q[1] - p[1]) * (b[1] - a[1]) <= 0) return null; }
  return area(out) > 0 ? out : null;
}
const V = (p, y) => [p[0], y, -p[1]], lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], len = (a, b) => hypot(b[0] - a[0], b[1] - a[1]);

// ---- a box, a gabled or hipped bar, a prism over an outline ----
export function prism(B, P, y0, y1, col, { roof = col, kind = STONE, top = FLAT, lit = 0, lid = true } = {}) {
  let s = 0; P.forEach((p, i) => { const q = P[(i + 1) % P.length], l = len(p, q); B.face([V(p, y0), V(q, y0), V(q, y1), V(p, y1)], col, kind, { uv: [[s % 256, y0], [s % 256 + l, y0], [s % 256 + l, y1], [s % 256, y1]], lit }); s += l; }); if (lid) B.face(P.map(p => V(p, y1)), roof, top); return B;
}
export const oblong = (c, a, w, d) => { const u = [cos(a) * w / 2, sin(a) * w / 2], v = [-sin(a) * d / 2, cos(a) * d / 2]; return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [c[0] + i * u[0] + j * v[0], c[1] + i * u[1] + j * v[1]]); };
// Q: four corners, the first edge the long one; hip 0..1: how far the ends lean in
export function bar(B, Q, H, rise, wall, roof, { hip = 1, lit = 1, y0 = 0, over = 0 } = {}) {
  const [a, b, c, d] = Q, W = len(a, d), l = len(a, b), h = min(0.48, hip * W / 2 / l), m0 = lerp(a, d, .5), m1 = lerp(b, c, .5), r0 = V(lerp(m0, m1, h), H + rise), r1 = V(lerp(m0, m1, 1 - h), H + rise);
  prism(B, Q, y0, H, wall, { kind: WALL, lit, lid: false }); const e = Q.map(q => V(q, H - over)), sl = hypot(W / 2, rise);
  B.face([e[0], e[1], r1, r0], roof, ROOF, { uv: [[0, 0], [l, 0], [l, sl], [0, sl]] }).face([e[2], e[3], r0, r1], roof, ROOF, { uv: [[0, 0], [l, 0], [l, sl], [0, sl]] });
  if (hip > 0.05) B.face([e[1], e[2], r1], roof, ROOF, { uv: [[0, 0], [W, 0], [W / 2, sl]] }).face([e[3], e[0], r0], roof, ROOF, { uv: [[0, 0], [W, 0], [W / 2, sl]] });
  else B.face([e[1], e[2], r1], wall, WALL).face([e[3], e[0], r0], wall, WALL); return B;
}
export function box(B, c, a, w, d, y0, y1, col, o = {}) { return prism(B, oblong(c, a, w, d), y0, y1, col, o); }

// an outline with fewer corners: those that matter least go first
export function less(P, n) { P = P.slice(); while (P.length > n) { let k = 0, w = 1e9; for (let i = 0; i < P.length; i++) { const a = P[(i + P.length - 1) % P.length], c = P[(i + 1) % P.length], t = abs((c[0] - a[0]) * (P[i][1] - a[1]) - (P[i][0] - a[0]) * (c[1] - a[1])); if (t < w) { w = t; k = i; } } P.splice(k, 1); } return P; }

// ---- a block of closed houses ----
// fine 0: walls and a roof about its middle; 1: one house an edge (long edges two), a court as a dark well; 2: houses of 20 to 34 m
// with inner slopes and walls; 3: houses of 14 to 21 m, chimneys, fire walls, wings; 4: dormers, cornices too
export function block(B, b, fine, o = {}) {
  const r = rng(b.seed), P = b.P, n = P.length, A = area(P), base = o.base || (o.old ? 15.5 : 19), span = o.old ? 5 : 4.6, H0 = base + span * r(), lit = () => 0.35 + 0.65 * r();
  const deep = o.deep || (o.old ? 11 : 13), slope = o.old ? 0.95 : 0.80, hOf = () => clamp(H0 + (r() - 0.5) * (fine < 2 ? 2.5 : 5), base - 2, base + span + 1.5);
  if (fine === 0) {   // walls and a lid that wears the aerial picture of its own roofs (ROOF, its lit 1)
    const H = H0 + 1.5, lid = [.2, .2, .2]; let s = 0;
    P.forEach((p, i) => { const q = P[(i + 1) % n], l = len(p, q); B.face([V(p, 0), V(q, 0), V(q, H), V(p, H)], wallOf(b, r), WALL, { uv: [[s, 0], [s + l, 0], [s + l, H], [s, H]], lit: lit() }); s = (s + l) % 256; }); return B.face(P.map(p => V(p, H)), lid, ROOF, { lit: 1, nrm: [0, 1, 0] });
  }
  let d = deep, In = inset(P, d); while (!In && d > 8.5) { d -= 1.5; In = inset(P, d); } if ((!In || area(In) < 60) && (n > 4 || n > 3 && P.some((p, i) => len(p, P[(i + 1) % n]) < 24 && A > 1500))) return block(B, { ...b, P: less(P, n - 1) }, fine, o); const Rd = In && inset(P, d / 2);
  if (!In || !Rd || area(In) < 60) return solid(B, b, r, H0, slope, fine);
  const rise = d / 2 * slope;
  if (fine === 1) {
    const hs = P.map(() => H0 + (r() - .5) * 1.5), at = i => (hs[(i + n - 1) % n] + hs[i]) / 2; let s = 0;   // (corners share their height: no gaps)
    P.forEach((p, i) => {
      const j = (i + 1) % n, q = P[j], l = len(p, q), k = l > 62 ? 2 : 1, h0 = at(i), h1 = at(j), base = roofOf(b, r);
      for (let m = 0; m < k; m++) { const t0 = m / k, t1 = (m + 1) / k, a = lerp(p, q, t0), e = lerp(p, q, t1), ra = lerp(Rd[i], Rd[j], t0), re = lerp(Rd[i], Rd[j], t1), y0 = mix(h0, h1, t0), y1 = mix(h0, h1, t1), w = wallOf(b, r), c1 = m ? roofOf(b, r) : base;
        B.face([V(a, 0), V(e, 0), V(e, y1), V(a, y0)], w, WALL, { uv: [[s, 0], [s + l / k, 0], [s + l / k, y1], [s, y0]], lit: lit() }).face([V(a, y0), V(e, y1), V(re, y1 + rise), V(ra, y0 + rise)], c1, ROOF); s = (s + l / k) % 256; }
      B.face([V(In[j], 0), V(In[i], 0), V(Rd[i], h0 + rise), V(Rd[j], h1 + rise)], mix3(base, wallOf(b, r), .35), ROOF);
    }); B.face(In.map(p => V(p, 0)), b.green > 3 ? lin('#4e5a35') : lin('#6e675d'), FLAT); return B;
  }
  if (fine === 2) {   // houses side by side, each its own height, wall and roof, up to one ridge an edge; the court's side in one piece
    const c = middle(In), up = P.map(() => H0 + rise + (r() - .5) * 2), at = i => (up[(i + n - 1) % n] + up[i]) / 2; let s = 0;
    P.forEach((p, i) => { const j = (i + 1) % n, q = P[j], l = len(p, q), k = max(1, round(l / mix(21, 34, r()))), y0 = at(i), y1 = at(j); let was = null;
      for (let m = 0; m < k; m++) { const t0 = m / k, t1 = (m + 1) / k, a = lerp(p, q, t0), e = lerp(p, q, t1), ga = V(lerp(Rd[i], Rd[j], t0), mix(y0, y1, t0)), ge = V(lerp(Rd[i], Rd[j], t1), mix(y0, y1, t1)), lh = l / k, H = m && r() < .3 ? was.H : H0 + (r() - .5) * 4.5, w = wallOf(b, r), col = roofOf(b, r);
        B.face([V(a, 0), V(e, 0), V(e, H), V(a, H)], w, WALL, { uv: [[s, 0], [s + lh, 0], [s + lh, H], [s, H]], lit: lit() }).face([V(a, H), V(e, H), ge, ga], col, ROOF, { uv: [[s, 0], [s + lh, 0], [s + lh, 9], [s, 9]] });
        if (was && abs(was.H - H) > .6) B.face(was.H > H ? [V(a, H), V(a, was.H), ga] : [V(a, H), V(a, was.H), ga], (was.H > H ? was.w : w).map(v => v * .8), STONE); was = { H, w }; s = (s + lh) % 256; }
      const col = roofOf(b, r), ih = H0 - 2; B.face([V(In[j], ih), V(In[i], ih), V(Rd[i], y0), V(Rd[j], y1)], col, ROOF).face([V(In[j], 0), V(In[i], 0), V(In[i], ih), V(In[j], ih)], wallOf(b, r).map(v => v * .86), WALL, { uv: [[0, 0], [len(In[i], In[j]), 0], [len(In[i], In[j]), ih], [0, ih]], lit: lit() * .8 }); });
    return wing(B, b, r, In, H0, P);
  }
  // a row of houses along each edge: stations 0..1 along outer, ridge and inner line alike
  const wide = fine === 3 ? [17, 28] : [15, 23], cut = P.map((p, i) => { const l = len(p, P[(i + 1) % n]), T = [0]; let x = 0; const k = max(1, round(l / mix(wide[0], wide[1], r()))); for (let m = 1; m < k; m++) T.push((m + (r() - .5) * .3) / k); T.push(1); return T; });
  const courtCol = b.green > 3 ? lin('#4e5a35') : lin('#6e675d'); let s = 0, last = null, first = null; const joins = [];
  P.forEach((p, i) => {
    const j = (i + 1) % n, q = P[j], T = cut[i], l = len(p, q);
    for (let m = 0; m + 1 < T.length; m++) {
      const f = t => ({ o: lerp(p, q, t), g: lerp(Rd[i], Rd[j], t), n: lerp(In[i], In[j], t) }), a = f(T[m]), e = f(T[m + 1]), lh = l * (T[m + 1] - T[m]), li = len(a.n, e.n);
      const turn = m === 0 && last;   // (a corner house goes round the corner: the same height, wall and roof)
      const h = turn ? last : { H: hOf(), w: wallOf(b, r), c: roofOf(b, r), lit: lit(), up: rise * (0.86 + 0.28 * r()) }; if (i === n - 1 && m === T.length - 2 && first && T.length > 2) Object.assign(h, first);
      if (!first) first = h; const H = h.H, R = H + h.up, sl = hypot(d / 2, h.up);
      B.face([V(a.o, 0), V(e.o, 0), V(e.o, H), V(a.o, H)], h.w, WALL, { uv: [[s, 0], [s + lh, 0], [s + lh, H], [s, H]], lit: h.lit });
      let eave = H; if (fine > 3) { const k = .45, u = lerp(a.o, a.g, -k / (d / 2)), v = lerp(e.o, e.g, -k / (d / 2)); B.face([V(a.o, H - .7), V(e.o, H - .7), V(v, H), V(u, H)], h.w.map(x => x * 1.12), STONE).face([V(u, H), V(v, H), V(e.o, H + .15), V(a.o, H + .15)], h.w, STONE); }
      B.face([V(a.o, eave), V(e.o, eave), V(e.g, R), V(a.g, R)], h.c, ROOF, { uv: [[s, 0], [s + lh, 0], [s + lh, sl], [s, sl]] });
      const ih = H - 1.2; B.face([V(e.n, ih), V(a.n, ih), V(a.g, R), V(e.g, R)], h.c.map(x => x * .94), ROOF, { uv: [[0, 0], [li, 0], [lh, sl], [0, sl]] }).face([V(e.n, 0), V(a.n, 0), V(a.n, ih), V(e.n, ih)], h.w.map(x => x * .86), WALL, { uv: [[s, 0], [s + li, 0], [s + li, ih], [s, ih]], lit: h.lit * .8 });
      joins.push({ a, e, h, H, R, ih, i, m, lh });
      if (fine > 2) trim(B, r, { a, e, h, H, R, lh, d, fine });
      s = (s + lh) % 256; last = h;
    }
  });
  // the bare fire wall where a house stands over its neighbour
  joins.forEach((x, k) => { const y = joins[(k + 1) % joins.length]; if (x.h === y.h || (abs(x.H - y.H) < .25 && abs(x.R - y.R) < .25)) return; const up = x.R + x.H > y.R + y.H, hi = up ? x : y, lo = up ? y : x, q = x.e, low = min(lo.ih, hi.ih) - 1.5, F = [V(q.o, low), V(q.o, hi.H), V(q.g, hi.R), V(q.n, hi.ih), V(q.n, low)]; B.face(up ? F : F.reverse(), hi.h.w.map(v => v * .8), STONE); });
  return wing(B, b, r, In, H0, P);
}
// the court, with a lower wing across the large ones
function wing(B, b, r, In, H0, P) {
  const n = P.length; B.face(In.map(p => V(p, .15)), b.green > 3 ? lin('#4e5a35') : lin('#6e675d'), FLAT); if (area(In) < 1100) return B;
  const c = middle(In); let e = 0; for (let i = 1; i < n; i++) if (len(P[i], P[(i + 1) % n]) > len(P[e], P[(e + 1) % n])) e = i; const m = lerp(In[e], In[(e + 1) % n], .38 + .24 * r()), a = Math.atan2(P[(e + 1) % n][1] - P[e][1], P[(e + 1) % n][0] - P[e][0]), w = min(26, 1.7 * len(m, c)), q = [m[0] - sin(a) * w / 2, m[1] + cos(a) * w / 2]; if (inside(In, [m[0] - sin(a) * w, m[1] + cos(a) * w])) bar(B, oblong(q, a + PI / 2, w, 9), H0 - 4 - 3 * r(), 3.2, wallOf(b, r).map(x => x * .9), roofOf(b, r), { hip: .2 });
  return B;
}
// chimney stacks on the fire walls, dormers in every other roof
function trim(B, r, { a, e, h, H, R, lh, d, fine }) {
  const u = [(e.g[0] - a.g[0]) / (lh || 1), (e.g[1] - a.g[1]) / (lh || 1)], l = hypot(...u) || 1, ux = u[0] / l, uy = u[1] / l, ang = Math.atan2(uy, ux), brick = lin(r() < .5 ? '#b9a795' : '#96624e');
  const stack = (t, k) => { const g = lerp(a.g, e.g, t), s = k * d * .17, c = [g[0] + uy * s, g[1] - ux * s]; box(B, c, ang + PI / 2, 2.4 + 1.6 * r(), 1.1, R - 2.6, R + 1.0 + .8 * r(), brick, { roof: lin('#4a4542'), lid: true }); };
  if (lh > 8 && (fine > 3 || r() < .6)) { stack(.05 + .02 * r(), r() < .5 ? 1 : -1); if (fine > 3 && r() < .6) stack(.55 + .3 * r(), r() < .5 ? .7 : -.7); }
  if (fine > 3 && lh > 11) { const k = max(1, floor(lh / 6.5)), up = h.up, on = r() < .75; if (on) for (let m = 0; m < k; m++) { const t = (m + .5) / k, o = lerp(a.o, e.o, t), g = lerp(a.g, e.g, t), f = .30, c = lerp(o, g, f), y = H + up * f, W = 1.5, back = lerp(o, g, f + .34), q = (p, s) => [p[0] + ux * s * W / 2, p[1] + uy * s * W / 2], y1 = y + 1.75;
    B.face([V(q(c, -1), y), V(q(c, 1), y), V(q(c, 1), y1), V(q(c, -1), y1)], [.09, .10, .12], GLASS, { lit: r() < .3 ? 1 : 0 }).face([V(q(c, -1), y1), V(q(c, 1), y1), V(q(back, 1), H + up * (f + .34)), V(q(back, -1), H + up * (f + .34))], h.c.map(v => v * .8), ROOF).face([V(q(c, 1), y), V(q(back, 1), H + up * (f + .34)), V(q(c, 1), y1)], h.w, STONE).face([V(q(back, -1), H + up * (f + .34)), V(q(c, -1), y), V(q(c, -1), y1)], h.w, STONE); } }
}
// a plot too narrow for a court: one roof, its ridge along the length
function solid(B, b, r, H, slope, fine) {
  const P = b.P, n = P.length, w = wallOf(b, r), c = roofOf(b, r); let d = 34, R = null; while (!(R = inset(P, d)) && d > 5) d *= .86;
  let s = 0; if (!R) R = P.map(p => lerp(p, middle(P), .86)); const y = H + min(d * slope, 9);
  P.forEach((p, i) => { const j = (i + 1) % n, q = P[j], l = len(p, q), wc = fine > 1 ? wallOf(b, r) : w; B.face([V(p, 0), V(q, 0), V(q, H), V(p, H)], wc, WALL, { uv: [[s, 0], [s + l, 0], [s + l, H], [s, H]], lit: .3 + .7 * r() }).face([V(p, H), V(q, H), V(R[j], y), V(R[i], y)], vary(c, r, .06), ROOF); s = (s + l) % 256; });
  return B.face(R.map(p => V(p, y)), mix3(c, lin('#6b6864'), .35), FLAT);
}
// rows of long houses on a plot, laid along its longest side
export function rows(B, b, { H = [10, 15], w = 12, gap = 34, l = [36, 64], most = 6, flat = false, rise = 4.2 } = {}) {
  const r = rng(b.seed), P = b.P, n = P.length; let e = 0; for (let i = 1; i < n; i++) if (len(P[i], P[(i + 1) % n]) > len(P[e], P[(e + 1) % n])) e = i;
  const a = Math.atan2(P[(e + 1) % n][1] - P[e][1], P[(e + 1) % n][0] - P[e][0]), c = P[e], m0 = middle(P), u = [cos(a), sin(a)], v = [-u[1], u[0]], at = []; let k = 0;
  for (let y = 7 + w / 2; y < 420; y += gap * (.9 + .2 * r())) for (let x = -300; x < 700;) { const L1 = mix(l[0], l[1], r()), q = [c[0] + u[0] * (x + L1 / 2) + v[0] * y, c[1] + u[1] * (x + L1 / 2) + v[1] * y], O = oblong(q, a, L1, w); if (O.every(p => inside(P, p))) { at.push([hypot(q[0] - m0[0], q[1] - m0[1]), O]); x += L1 + 9 + 8 * r(); } else x += 9; }
  at.sort((p, q) => p[0] - q[0]); const h = mix(H[0], H[1], r()), wall = wallOf(b, r), roof = roofOf(b, r);
  for (const [, O] of at) { if (k++ >= most) break; const y = h + 1.5 * (r() - .5); if (flat) prism(B, O, 0, y, vary(wall, r), { roof: vary(w > 20 ? pick(HALL, r) : lin('#837f78'), r, .2), kind: WALL, lit: .4 + .6 * r() }); else bar(B, O, y, rise, vary(wall, r), vary(roof, r), { hip: .5, lit: .3 + .7 * r() }); }
  return k;
}
export { V, lerp, len, pick, vary };
