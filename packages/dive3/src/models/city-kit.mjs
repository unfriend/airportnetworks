// The city's makers: a bag that gathers flat faces with what the shader wants to know of them, and the houses. A block of
// closed houses stands on its real outline: houses side by side along each edge, each its own height, colour and roof, a court
// inside. Everything in metres: x east, y up, z south of the spot. How fine a block is made hangs on how near the fall
// ever comes to it (city.mjs): it is one mesh for good, nothing changes level.
//
// What a corner carries: aUv.x metres along the wall / 512, aUv.y metres over the street / 256 (roofs: 0, and how far up the slope, the ridge .5);
// kind.x: 0 wall, 1 roof, 2 flat roof or paving, 3 plain (stone, metal), 4 glass front, 5 leaves; kind.y: how bright its
// windows get; kind.z: the corners of its face (a fan: the blocks' files leave the index out, sets/city.js lays it again); ao, sun (the tangent of the horizon's height towards the evening sun), thick (street light at its foot): city-light.mjs.
import { lin, mix3, rng, clamp, mix, noise3 } from '../../../../tools/forms/math.mjs';
import { mesh } from '../../../../tools/forms/mesh.mjs';
const { hypot, abs, min, max, round, PI, sin, cos, sqrt, floor, tan } = Math;
export const WALL = 0, ROOF = 1, FLAT = 2, STONE = 3, GLASS = 4, LEAF = 5;
export class Bag {
  constructor() { this.p = []; this.n = []; this.c = []; this.uv = []; this.k = []; this.i = []; this.r = []; }
  get tris() { return this.i.length / 3; }
  // a flat face, its corners counter-clockwise from outside, as a fan; cols: one colour, or one a corner
  face(P, col, kind, { uv, lit = 0, rough = 0.8, nrm } = {}) {
    const b = this.p.length / 3; let nx = 0, ny = 0, nz = 0; if (kind === ROOF) { const y = P.map(p => p[1]), lo = min(...y), up = max(...y) - lo; uv = y.map(v => [0, up > .5 ? 128 * (v - lo) / up : 92]); }   // (a roof: how far up its slope, eave 0, ridge 128)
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
    for (let j = 0; j <= nv; j++) for (let i = 0; i < w; i++) { const q = at(i / nu, j / nv); this.p.push(...q.p); this.n.push(...q.n); this.c.push(...(q.c || col)); this.uv.push(0, kind === ROOF ? .36 : clamp(q.p[1] / 256)); this.k.push(kind, 0, 0, 0); this.r.push(0.7); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = b + j * w + i, c = b + j * w + (i + 1) % w, d = a + w, e = c + w, q = flip ? [a, d, c, c, d, e] : [a, c, d, c, e, d]; this.i.push(...q); }
    return this;
  }
  add(o) { const b = this.p.length / 3; for (const k of ['p', 'n', 'c', 'uv', 'k', 'r']) for (const v of o[k]) this[k].push(v); for (const i of o.i) this.i.push(b + i); return this; }
  mesh() { return mesh(this.p, this.i, { nrm: this.n, col: this.c, uv: this.uv, kind: this.k, rough: this.r }); }
}

// ---- colours (linear), as photographs from the air have them, and how often each is met ----
const L = a => a.map(([h, w]) => [lin(h), w]);
export const TILE = L([['#835a4b', 5], ['#785243', 5], ['#8d6655', 4], ['#6b4c40', 3], ['#8b7263', 2], ['#905c49', 1]]);
export const GREY = L([['#6b6d6b', 5], ['#5b5e5c', 5], ['#7d7b76', 4], ['#515557', 3], ['#867f73', 3]]);
const HALL = L([['#6b6966', 3], ['#84807a', 2], ['#565a5e', 2], ['#7d6a5c', 1]]);
export const COPPER = lin('#66806f'), WALLS = L([['#dcc595', 5], ['#dccfb4', 5], ['#e8dfcc', 5], ['#c9a878', 3], ['#ddd6c8', 3], ['#b7a68f', 2], ['#d6ae92', 2]]), COURT = lin('#5a564e'), LAWN = lin('#4a5238');
const pick = (T, r) => { let s = T.reduce((a, t) => a + t[1], 0) * r(); for (const t of T) if ((s -= t[1]) <= 0) return t[0]; return T[0][0]; };
const vary = (c, r, k = 0.12) => { const f = 1 + k * (2 * r() - 1); return c.map(v => clamp(v * f)); };
// a roof and a wall of a plot. red: 0..9, what the aerial picture says of its roofs. Roofs keep together: every quarter leans to tile or to slate, a block has one
// tone and most of its houses wear it; the old town is dark old tile, a great public house may have its copper
const OLDTILE = L([['#7d4d3e', 5], ['#70463a', 5], ['#86574a', 3], ['#644539', 3], ['#5f5854', 1]]), QUARTER = noise3(57);
const tone = b => { const q = rng(b.seed + 5), [e, n] = b.at || [0, 0], red = (b.old ? .92 : .22) + .055 * b.red + .55 * QUARTER(e / 620, n / 620, 3); return b.k === 'C' && area(b.P) > 5200 && q() < .16 ? COPPER : pick(q() < red ? (b.old ? OLDTILE : TILE) : GREY, q); };
export const roofOf = (b, r) => { const c = tone(b), x = r(); return x < .90 ? vary(c, r, .09) : vary(pick(x < .97 === (c[0] > 1.6 * c[2]) ? TILE : GREY, r), r, .10); };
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
// fine 0: walls, a hipped roof about its middle; 1: the ring of roofs, its slopes out and in, round a dark court; 2: houses of
// 20 to 34 m, court walls, low wings across the court; 3: houses of 15 to 23 m, each its own height, fire walls; 4: chimneys, dormers
export function block(B, b, fine, o = {}) {
  const r = rng(b.seed), P = b.P, n = P.length, A = area(P), base = o.base || (b.old ? 16.5 : 19), span = b.old ? 6 : 4.6, H0 = base + span * r(), lit = () => 0.35 + 0.65 * r();
  const slope = b.old ? 1.02 : 0.80, hOf = () => H0 + 2.4 * (floor(3 * r()) - 1) + .4 * r();   // (neighbours stand level or a good step apart: no slits between roofs)
  let d = (o.deep || (b.old ? 14 : 18.5)) + (fine < 2 && !o.near ? 7 : 3) * clamp((A - 3500) / 4500), In = inset(P, d); while ((!In || area(In) < 90) && d > 9) { d -= 1.5; In = inset(P, d); }
  if ((!In || area(In) < 60) && n > 4 && A > 1500) return block(B, { ...b, P: less(P, n - 1) }, fine, o);
  const Rd = In && inset(P, d / 2); if (!In || !Rd || area(In) < 60 || fine === 0 && (A < 4200 || o.whole)) return solid(B, b, r, H0, slope, fine);
  const rise = d / 2 * slope, green = b.green > 5 || r() < .12, court = (green ? LAWN : COURT).map(v => v * (.7 + .6 * r())); let s = 0;
  if (fine < 2) {   // (corners share their height: no gaps. The court is a dark floor at the eaves, a pit when you are not near)
    const hs = P.map(() => H0 + (r() - .5) * 2), at = i => (hs[(i + n - 1) % n] + hs[i]) / 2, one = roofOf(b, r), two = roofOf(b, r), wide = fine ? In : inset(P, d * .8) || In, low = fine ? -1.5 : rise * .45;
    P.forEach((p, i) => { const j = (i + 1) % n, q = P[j], l = len(p, q), h0 = at(i), h1 = at(j), c = vary(r() < .62 ? one : r() < .6 ? two : roofOf(b, r), r, .16);
      B.face([V(p, 0), V(q, 0), V(q, h1), V(p, h0)], wallOf(b, r), WALL, { uv: [[s, 0], [s + l, 0], [s + l, h1], [s, h0]], lit: lit() }).face([V(p, h0), V(q, h1), V(Rd[j], h1 + rise), V(Rd[i], h0 + rise)], c, ROOF);
      B.face([V(wide[j], h1 + low), V(wide[i], h0 + low), V(Rd[i], h0 + rise), V(Rd[j], h1 + rise)], c.map(v => v * .9), ROOF); s = (s + l) % 256; });
    if (area(wide) > 4200 && !o.near) { const w = wallOf(b, r).map(v => v * .8); wide.forEach((p, i) => { const j = (i + 1) % n, q = wide[j]; B.face([V(q, 1.5), V(p, 1.5), V(p, at(i) + low), V(q, at(j) + low)], w, WALL, { uv: [[0, 0], [len(p, q), 0], [len(p, q), H0], [0, H0]], lit: .5 }); }); return B.face(wide.map(p => V(p, 1.5)), LAWN.map(v => v * 1.6), FLAT); }   // (a great court lies open: a lawn)
    B.face(wide.map((p, i) => V(p, at(i) + low)), court.map(v => v * .6), FLAT, { nrm: [0, 1, 0] });
    for (const { at, a, z, w } of wings(P, wide, b, o.near ? 34 : 42, o.near ? 700 : 1500)) { const y = H0 + low + .2, k = w / 2, col = roofOf(b, r); B.face([at(a, k, y), at(z, k, y), at(z, 0, y + 4.5), at(a, 0, y + 4.5)], col, ROOF).face([at(z, -k, y), at(a, -k, y), at(a, 0, y + 4.5), at(z, 0, y + 4.5)], col, ROOF); }
    return B;
  }
  if (fine === 2) {   // houses side by side, each its own height, wall and roof, up to one ridge an edge; the court's side in one piece
    const up = P.map(() => H0 + rise + (r() - .5) * 2), at = i => (up[(i + n - 1) % n] + up[i]) / 2;
    P.forEach((p, i) => { const j = (i + 1) % n, q = P[j], l = len(p, q), k = max(1, round(l / mix(21, 34, r()))), y0 = at(i), y1 = at(j); let was = null;
      for (let m = 0; m < k; m++) { const t0 = m / k, t1 = (m + 1) / k, a = lerp(p, q, t0), e = lerp(p, q, t1), ga = V(lerp(Rd[i], Rd[j], t0), mix(y0, y1, t0)), ge = V(lerp(Rd[i], Rd[j], t1), mix(y0, y1, t1)), lh = l / k, H = m && r() < .3 ? was.H : H0 + 1.6 * (floor(3 * r()) - 1), w = wallOf(b, r), col = roofOf(b, r);
        B.face([V(a, 0), V(e, 0), V(e, H), V(a, H)], w, WALL, { uv: [[s, 0], [s + lh, 0], [s + lh, H], [s, H]], lit: lit() }).face([V(a, H), V(e, H), ge, ga], col, ROOF, { uv: [[s, 0], [s + lh, 0], [s + lh, d * .64], [s, d * .64]] });
        if (was && abs(was.H - H) > 1) B.face(was.H > H ? [V(a, H), ga, V(a, was.H)] : [V(a, was.H), V(a, H), ga], (was.H > H ? was.w : w).map(v => v * .9), STONE); was = { H, w }; s = (s + lh) % 256; }
      const col = roofOf(b, r), ih = H0 - 2, li = len(In[i], In[j]); B.face([V(In[j], ih), V(In[i], ih), V(Rd[i], y0), V(Rd[j], y1)], col, ROOF, { uv: [[0, 0], [li, 0], [l, d * .64], [0, d * .64]] }).face([V(In[j], 0), V(In[i], 0), V(In[i], ih), V(In[j], ih)], wallOf(b, r).map(v => v * .86), WALL, { uv: [[0, 0], [li, 0], [li, ih], [0, ih]], lit: lit() * .8 }); });
    return yard(B, b, r, In, H0, P, court, fine);
  }
  // a row of houses along each edge: stations 0..1 along outer, ridge and inner line alike
  const cut = P.map((p, i) => { const l = len(p, P[(i + 1) % n]), T = [0]; const k = max(1, round(l / mix(15, 24, r()))); for (let m = 1; m < k; m++) T.push((m + (r() - .5) * .3) / k); T.push(1); return T; });
  let last = null, first = null; const joins = [], tower = r() < .3 ? floor(n * r()) : -1;
  P.forEach((p, i) => {
    const j = (i + 1) % n, q = P[j], T = cut[i], l = len(p, q);
    for (let m = 0; m + 1 < T.length; m++) {
      const f = t => ({ o: lerp(p, q, t), g: lerp(Rd[i], Rd[j], t), n: lerp(In[i], In[j], t) }), a = f(T[m]), e = f(T[m + 1]), lh = l * (T[m + 1] - T[m]), li = len(a.n, e.n);
      const turn = m === 0 && last;   // (a corner house goes round the corner: the same height, wall and roof)
      const h = turn ? last : { H: hOf(), w: wallOf(b, r), c: roofOf(b, r), lit: lit(), up: rise * (0.92 + 0.16 * r()) }; if (i === n - 1 && m === T.length - 2 && first && T.length > 2) Object.assign(h, first);
      if (!first) first = h; const H = h.H, R = H + h.up, sl = hypot(d / 2, h.up);
      B.face([V(a.o, 0), V(e.o, 0), V(e.o, H), V(a.o, H)], h.w, WALL, { uv: [[s, 0], [s + lh, 0], [s + lh, H], [s, H]], lit: h.lit });
      B.face([V(a.o, H), V(e.o, H), V(e.g, R), V(a.g, R)], h.c, ROOF, { uv: [[s, 0], [s + lh, 0], [s + lh, sl], [s, sl]] });
      const ih = H - 1.2; B.face([V(e.n, ih), V(a.n, ih), V(a.g, R), V(e.g, R)], h.c.map(x => x * .94), ROOF, { uv: [[s, 0], [s + li, 0], [s + lh, sl], [s, sl]] }).face([V(e.n, 0), V(a.n, 0), V(a.n, ih), V(e.n, ih)], h.w.map(x => x * .86), WALL, { uv: [[s, 0], [s + li, 0], [s + li, ih], [s, ih]], lit: h.lit * .8 });
      joins.push({ a, e, h, H, R, ih, i, m, lh }); if (fine > 3) trim(B, r, { a, e, h, H, R, lh, d });
      if (m === 0 && i === tower) spire(B, lerp(p, Rd[i], .28), H, h, b);
      s = (s + lh) % 256; last = h;
    }
  });
  // the bare fire wall where a house stands over its neighbour
  joins.forEach((x, k) => { const y = joins[(k + 1) % joins.length]; if (x.h === y.h || (abs(x.H - y.H) < .7 && abs(x.R - y.R) < .7)) return; const up = x.R + x.H > y.R + y.H, hi = up ? x : y, lo = up ? y : x, q = x.e, low = min(lo.ih, hi.ih) - 1.5, F = [V(q.o, min(lo.H, hi.H) - 1), V(q.o, hi.H), V(q.g, hi.R), V(q.n, hi.ih), V(q.n, low)]; B.face(up ? F : F.reverse(), hi.h.w.map(v => v * .92), STONE); });
  return yard(B, b, r, In, H0, P, court, fine);
}
// a round of eight sides on a corner, with its own pointed roof
function spire(B, c, H, h, b) { const K = 6, rd = 3.4, at = (i, q) => [c[0] + q * cos(i * 2 * PI / K), c[1] + q * sin(i * 2 * PI / K)], col = b.seed % 3 ? COPPER : h.c; for (let i = 0; i < K; i++) { const p = at(i, rd), q = at(i + 1, rd); B.face([V(p, H - 3), V(q, H - 3), V(q, H + 4), V(p, H + 4)], h.w, STONE).face([V(p, H + 4), V(q, H + 4), V(c, H + 14)], col, ROOF); } }
// where a line crosses an outline: its longest piece inside
export function across(P, c, v) { const T = []; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length], x = q[0] - p[0], y = q[1] - p[1], k = v[0] * y - v[1] * x; if (abs(k) < 1e-6) continue; const s = ((p[0] - c[0]) * v[1] - (p[1] - c[1]) * v[0]) / k; if (s >= 0 && s < 1) T.push(((p[0] - c[0]) * y - (p[1] - c[1]) * x) / k); } T.sort((a, b) => a - b); let w = 0, o = null; for (let i = 0; i + 1 < T.length; i += 2) if (T[i + 1] - T[i] > w) { w = T[i + 1] - T[i]; o = [T[i], T[i + 1]]; } return o; }
// the low wings that cross a court from wall to wall, square to the plot's longest side: one to three, by the court's length
function wings(P, In, b, every, least) {
  const n = P.length, r = rng(b.seed + 77), out = [], c = middle(In); let e = 0; for (let i = 1; i < n; i++) if (len(P[i], P[(i + 1) % n]) > len(P[e], P[(e + 1) % n])) e = i;
  const l = len(P[e], P[(e + 1) % n]), u = [(P[(e + 1) % n][0] - P[e][0]) / l, (P[(e + 1) % n][1] - P[e][1]) / l], v = [-u[1], u[0]], T = across(In, c, u); if (!T || area(In) < least) return out;
  const L = T[1] - T[0], k = min(3, floor(L / every)); for (let m = 1; m <= k; m++) { const t = T[0] + L * (m / (k + 1) + .1 * (r() - .5)), q = [c[0] + u[0] * t, c[1] + u[1] * t], S = across(In, q, v), w = 9.5 + 2.5 * r(), h = r(); if (S && S[1] - S[0] > 9) out.push({ at: (x, y, z) => V([q[0] + v[0] * x + u[0] * y, q[1] + v[1] * x + u[1] * y], z), a: S[0] - 4, z: S[1] + 4, w, h }); } return out;
}
// the court's floor, one to three wings from wall to wall across it, a tree
function yard(B, b, r, In, H0, P, col, fine) {
  const n = P.length, A = area(In), c = middle(In); B.face(In.map(p => V(p, 1.5)), col, FLAT);
  for (const { at, a, z, w, h } of wings(P, In, b, 34, 700)) { const H = H0 - 2.5 - 4 * h, R = H + w * .36, col = roofOf(b, r), wall = wallOf(b, r).map(x => x * .9), k = w / 2;
    for (const s of [-1, 1]) { const [p, o] = s > 0 ? [a, z] : [z, a], F = z - a; B.face([at(o, -s * k, 0), at(p, -s * k, 0), at(p, -s * k, H), at(o, -s * k, H)], wall, WALL, { uv: [[0, 0], [F, 0], [F, H], [0, H]], lit: .6 * r() }).face([at(o, -s * k, H), at(p, -s * k, H), at(p, 0, R), at(o, 0, R)], col, ROOF, { uv: [[0, 0], [F, 0], [F, w * .53], [0, w * .53]] }); } }
  if (fine > 2 && A > 160) { const q = lerp(c, In[floor(n * r())], .3), h = 9 + 5 * r(), w = 3.4 + 1.6 * r(), a = r(); for (let i = 0; i < 4; i++) { const f = k => [q[0] + w * cos((k + a) * PI / 2), q[1] + w * sin((k + a) * PI / 2)], N = [cos((i + .5 + a) * PI / 2) * .7, .7, -sin((i + .5 + a) * PI / 2) * .7]; B.face([V(f(i), h * .45), V(f(i + 1), h * .45), V(q, h)], [.055, .09, .024], LEAF, { nrm: N }); } }
  return B;
}
// chimney stacks on the fire walls, dormers with a lit front and a roof of their own in every other roof
function trim(B, r, { a, e, h, H, R, lh, d }) {
  const u = [(e.g[0] - a.g[0]) / (lh || 1), (e.g[1] - a.g[1]) / (lh || 1)], l = hypot(...u) || 1, ux = u[0] / l, uy = u[1] / l, ang = Math.atan2(uy, ux);
  if (lh > 8 && r() < .8) { const g = lerp(a.g, e.g, .06), s = (r() < .5 ? 1 : -1) * d * .15; box(B, [g[0] + uy * s, g[1] - ux * s], ang + PI / 2, 2.8 + 1.6 * r(), 1.3, R - 2.6, R + 1.4 + .8 * r(), lin(r() < .5 ? '#c9bba8' : '#9c6b57'), { roof: lin('#5a5450') }); }
  if (lh > 11 && r() < .5) { const k = max(1, floor(lh / 7)), up = h.up; for (let m = 0; m < k; m++) { const t = (m + .5) / k, o = lerp(a.o, e.o, t), g = lerp(a.g, e.g, t), f = .26, c = lerp(o, g, f), y = H + up * f, W = 1.9, back = lerp(o, g, f + .36), q = (p, s) => [p[0] + ux * s * W / 2, p[1] + uy * s * W / 2], y1 = y + 1.9, z = H + up * (f + .36);
    B.face([V(q(c, -1), y), V(q(c, 1), y), V(q(c, 1), y1), V(q(c, -1), y1)], h.w, STONE, { lit: r() < .25 ? .5 : 0 }).face([V(q(c, -1), y1), V(q(c, 1), y1), V(q(back, 1), z), V(q(back, -1), z)], h.c, ROOF).face([V(q(c, 1), y), V(q(back, 1), z), V(q(c, 1), y1)], h.c, ROOF).face([V(q(back, -1), z), V(q(c, -1), y), V(q(c, -1), y1)], h.c, ROOF); } }
}
// a plot too narrow for a court, or far off: walls and one hipped roof, its ridge along the length
function solid(B, b, r, H, slope, fine) {
  const P = b.P, n = P.length, w = wallOf(b, r), c = roofOf(b, r); let s = 0, e = 0; for (let i = 1; i < n; i++) if (len(P[i], P[(i + 1) % n]) > len(P[e], P[(e + 1) % n])) e = i;
  // (one with room for a court: the ring of its roofs up to a dark floor, which from above is the court)
  const R0 = area(P) > (b.far ? 4200 : 3400) && inset(P, 17 + 9 * clamp((area(P) - 3500) / 5000)); if (R0 && area(R0) > 500) { const y = H + 7, two = roofOf(b, r); P.forEach((p, i) => { const j = (i + 1) % n, q = P[j], l = len(p, q); B.face([V(p, 0), V(q, 0), V(q, H), V(p, H)], w, WALL, { uv: [[s, 0], [s + l, 0], [s + l, H], [s, H]], lit: .3 + .7 * r() }).face([V(p, H), V(q, H), V(R0[j], y), V(R0[i], y)], vary(r() < .7 ? c : two, r, .12), ROOF); s = (s + l) % 256; }); return B.face(R0.map(p => V(p, y)), COURT.map(v => v * (.42 + .3 * r())), FLAT); }
  const l = len(P[e], P[(e + 1) % n]), u = [(P[(e + 1) % n][0] - P[e][0]) / l, (P[(e + 1) % n][1] - P[e][1]) / l], m = middle(P), T = across(P, m, u), W = across(P, m, [-u[1], u[0]]);
  if (T && W && inside(P, m)) { const wide = W[1] - W[0], long = T[1] - T[0], k = min(.46 * long, .42 * wide), t0 = T[0] + k, t1 = T[1] - k, y = H + min(wide * .5 * slope, 9), R = [t0, t1].map(t => [m[0] + u[0] * t, m[1] + u[1] * t]), side = p => ((p[0] - m[0]) * u[0] + (p[1] - m[1]) * u[1] > (t0 + t1) / 2 ? 1 : 0);
    P.forEach((p, i) => { const j = (i + 1) % n, q = P[j], l = len(p, q), a = side(p), z = side(q), cc = vary(c, r, .08); B.face([V(p, 0), V(q, 0), V(q, H), V(p, H)], fine > 1 ? wallOf(b, r) : w, WALL, { uv: [[s, 0], [s + l, 0], [s + l, H], [s, H]], lit: .3 + .7 * r() }); if (a === z) B.face([V(p, H), V(q, H), V(R[a], y)], cc, ROOF); else B.face([V(p, H), V(q, H), V(R[z], y), V(R[a], y)], cc, ROOF); s = (s + l) % 256; }); return B; }
  let d = 34, R = null; while (!(R = inset(P, d)) && d > 5) d *= .86; if (!R) R = P.map(p => lerp(p, m, .86)); const y = H + min(d * slope, 9);
  P.forEach((p, i) => { const j = (i + 1) % n, q = P[j], l = len(p, q); B.face([V(p, 0), V(q, 0), V(q, H), V(p, H)], w, WALL, { uv: [[s, 0], [s + l, 0], [s + l, H], [s, H]], lit: .3 + .7 * r() }).face([V(p, H), V(q, H), V(R[j], y), V(R[i], y)], vary(c, r, .06), ROOF); s = (s + l) % 256; });
  return B.face(R.map(p => V(p, y)), mix3(c, lin('#6b6864'), .35), FLAT);
}
// a great plot cut into blocks of a common size, a lane between them
export function parcels(P, most, lane = 9) {
  const A = area(P); if (A < most) return [P]; const n = P.length, c = middle(P); let e = 0; for (let i = 1; i < n; i++) if (len(P[i], P[(i + 1) % n]) > len(P[e], P[(e + 1) % n])) e = i;
  const l = len(P[e], P[(e + 1) % n]); let u = [(P[(e + 1) % n][0] - P[e][0]) / l, (P[(e + 1) % n][1] - P[e][1]) / l]; const a = across(P, c, u), b = across(P, c, [-u[1], u[0]]); if (!a || !b) return [P]; if (b[1] - b[0] > a[1] - a[0]) u = [-u[1], u[0]]; for (let t = 0; t < 2; t++, u = [-u[1], u[0]]) {
  const cutTo = s => { const out = [], d = P.map(p => s * ((p[0] - c[0]) * u[0] + (p[1] - c[1]) * u[1]) - lane / 2); for (let i = 0; i < n; i++) { const j = (i + 1) % n; if (d[i] >= 0) out.push(P[i]); if (d[i] * d[j] < 0) out.push(lerp(P[i], P[j], d[i] / (d[i] - d[j]))); } return out.filter((p, i) => len(p, out[(i + 1) % out.length]) > 1); };
  const S = [cutTo(1), cutTo(-1)]; if (S.every(q => q.length > 2 && area(q) > 700 && inset(q, 3))) return S.flatMap(q => parcels(q, most, lane)); }
  return [P];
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
