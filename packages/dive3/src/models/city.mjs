// Vienna at evening (S2): the closed blocks with their courts, the landmarks, the bridges, the trees along the streets, the ground's two
// pictures and the street lamps. Metres about the spot: x east, y up, z south. The plan is the real one, simplified (city-plan.mjs;
// CC BY 4.0, src/notes/S2.md); houses, heights, colours, windows and lights are made by rule.
//   node tools/forms/run.mjs packages/dive3/src/models/city.mjs --src <the folder city-plan.mjs wrote city-c1.rgb and city-c2.rgb to>
import { lin, rng, clamp, mix, smooth, mix3, noise3, fbm, toLin, toSrgb } from '../../../../tools/forms/math.mjs';
import { bounds, mesh } from '../../../../tools/forms/mesh.mjs';
import { BUILT, LAND, ROADS, SPANS } from './city-plan-data.mjs';
import { MAPS } from './city-plan.mjs';
import { PL, inPark, parkEdge, AVEND } from './city-place.mjs';
import { Bag, block, rows, area, middle, inside, less, V, len, lerp, STONE, ROOF, LEAF } from './city-kit.mjs';
import { MARKS, DANUBE, bridge, lay, church } from './city-marks.mjs';
import { Heights, shade, HALF } from './city-light.mjs';
const { hypot, min, max, round, floor, PI, sin, cos, abs, sqrt } = Math;

const dec = q => { let x = 0, y = 0; return q.map(s => { const [a, b] = s.split(',').map(Number); x += a; y += b; return [x, y]; }); };
const lines = t => t.trim().split('\n').map(l => { const q = l.split(' '); return { h: q[0], P: dec(q.slice(1)) }; });
export const plan = () => ({ built: lines(BUILT).map((b, i) => ({ k: b.h[0], red: +b.h[1], light: +b.h[2], green: +b.h[3], P: b.P, seed: 7 * i + 11, at: middle(b.P) })), land: lines(LAND).map(b => ({ k: b.h, P: b.P })), roads: lines(ROADS).map(b => ({ c: +b.h, L: b.P })) });
// how near the seat ever comes to a place while the city is in sight (Z 4.1 to 1.5): the seat hangs 3.33 units south of the spot and 1.94 up
const nearest = (e, n) => { let d = 1e9; for (let Z = 4.1; Z > 1.5; Z -= .05) { const u = 10 ** Z / 2; d = min(d, hypot(e, n + 3.33 * u, 1.94 * u)); } return d; };
const RING = PL.ring.points, OLD = RING, off = (p, L) => { let d = 1e9; for (let i = 1; i < L.length; i++) { const a = L[i - 1], b = L[i], x = b[0] - a[0], y = b[1] - a[1], t = clamp(((p[0] - a[0]) * x + (p[1] - a[1]) * y) / (x * x + y * y || 1)); d = min(d, hypot(p[0] - a[0] - t * x, p[1] - a[1] - t * y)); } return d; };
// how many plots a level of making, and how far out each kind of plot still stands up (metres of the nearest look; further out the picture does)
export const FINE = [1950, 1050, 680, 440], REACH = { D: 5600, C: 4600, S: 5600, M: 3600, H: 3400, V: 2500 };

export function houses(P) {
  const out = [], count = {}; const marks = MARKS.map(m => [m.at, m.r + 8]);
  for (const b of P.built) {
    const [e, n] = b.at, d = nearest(e, n), A = area(b.P); if (hypot(e, n) > REACH[b.k] || A < 300) continue;
    if (marks.some(([p, r]) => hypot(p[0] - e, p[1] - n) < r * .72 || b.P.some(q => hypot(p[0] - q[0], p[1] - q[1]) < r * .55))) { count.kept = (count.kept || 0) + 1; continue; }
    const B = new Bag(), old = inside(OLD, b.at), fine = d > FINE[0] ? 0 : d > FINE[1] ? 1 : d > FINE[2] ? 2 : d > FINE[3] ? 3 : 4, o = { old }; let k = b.k;
    if (k === 'D' && A > 36000) k = 'M'; if ((k === 'M' || k === 'C') && A < (k === 'C' ? 16000 : 7000)) k = 'D';
    if (k === 'D') { if (fine === 0 && A < (d > 3600 ? 2200 : 1100)) continue; if (fine < 2) b.P = less(b.P, fine ? 6 : 5); block(B, b, fine, b.k === 'C' ? { ...o, deep: 15, base: 17 } : o); }
    else if (k === 'C') { if (fine < 2) b.P = less(b.P, fine ? 7 : 5); block(B, b, min(fine, 2), { ...o, deep: 17, base: 15 }); }
    else if (k === 'M') rows(B, b, { H: [11, 18], gap: 38, most: d > 2600 ? 4 : 9, l: [40, 78] });
    else if (k === 'S') rows(B, b, { H: [20, 46], gap: 58, w: 14, most: 5, flat: true, l: [36, 80] });
    else if (k === 'H') rows(B, b, { H: [8, 13], gap: 58, w: 38, most: 4, flat: true, l: [50, 110] });
    else rows(B, b, { H: [5.5, 8], gap: 34, w: 10, l: [11, 15], most: d > 1800 ? 5 : 12, rise: 4 });
    if (!B.tris) continue; count[k + (k === 'D' ? fine : '')] = (count[k + (k === 'D' ? fine : '')] || 0) + B.tris; out.push({ at: b.at, B });
  }
  return { out, count };
}
// the landmarks and the bridges, one bag each
export function marks(P) {
  const L = [], put = (at, B, name) => L.push({ at, B, name }); for (const m of MARKS) { const o = new Bag(); lay(o, m.make(), m.at, m.brg + (m.turn ? 180 : 0)); put(m.at, o, m.name); }
  for (const d of DANUBE) put(lerp(d.a, d.b, .5), bridge(new Bag(), d.a, d.b, { h: 15, end: 7, piers: 7, thick: 3, ...d }), 'bridge');
  for (const [a, b, c, d, w, k] of SPANS) { const p = [a, b], q = [c, d], m = lerp(p, q, .5); if (hypot(...m) > 5200 || inPark(...m, -10) || len(p, q) > 160 || DANUBE.some(o => off(m, [o.a, o.b]) < 220)) continue; const u = [(c - a) / len(p, q), (d - b) / len(p, q)], g = 13; put(m, bridge(new Bag(), [a - u[0] * g, b - u[1] * g], [c + u[0] * g, d + u[1] * g], { w: k < 6 ? 22 : 13, h: 6.5, end: 2.5, piers: len(p, q) > 50 ? 1 : 0, thick: 1.8 }), 'canal bridge'); }
  // a parish church on some of the plots kept for schools, museums, churches
  const r = rng(5), had = MARKS.map(m => m.at); for (const b of P.built) { const [e, n] = b.at, D = hypot(e, n); if (b.k !== 'C' || D > 4600 || area(b.P) > 9000 || area(b.P) < 900 || had.some(h => hypot(h[0] - e, h[1] - n) < 980)) continue; had.push(b.at); b.gone = true; const c = new Bag(); lay(c, church(b.seed), b.at, 250 + 60 * r()); put(b.at, c, 'church'); }
  return L;
}
// a tree of the streets and parks: a crown of eight faces, taller than wide, its light from above
export function tree(B, e, n, h, w, c, r) { const a = r() * PI, k = 4, y0 = h * .16, y1 = h * .55, P = Array.from({ length: k }, (_, i) => [e + w * cos(a + i * PI / 2) * (.85 + .3 * r()), n + w * sin(a + i * PI / 2) * (.85 + .3 * r())]), b = B.p.length / 3, add = (p, N, s) => { B.p.push(...p); B.n.push(...N); B.c.push(...c.map(v => v * s)); B.uv.push(0, 0); B.k.push(LEAF, 0, 0, 0); B.r.push(.9); }; P.forEach((p, i) => { const q = a + i * PI / 2; add(V(p, y1 * (.9 + .2 * r())), [cos(q) * .8, .6, -sin(q) * .8], 1); }); add([e, h, -n], [0, 1, 0], 1.15); add([e, y0, -n], [0, .1, 0], .35); for (let i = 0; i < k; i++) { const j = (i + 1) % k; B.i.push(b + i, b + j, b + 4, b + j, b + i, b + 5); } }

// ---- the whole, once: what stands, its light, the ground's pictures ----
const TREES = 700, LAMPS = 9000, RIM = 8000;
// plots gathered into as few pieces as the frustum can still leave out usefully: split at the middle of the longer side until none has over `most` triangles
function pieces(L, most) { const n = L.reduce((s, o) => s + o.B.tris, 0); if (n <= most || L.length < 2) return [L]; const x = L.map(o => o.at[0]), y = L.map(o => o.at[1]), k = max(...x) - min(...x) > max(...y) - min(...y) ? 0 : 1, S = L.slice().sort((a, b) => a.at[k] - b.at[k]); let s = 0, i = 0; while (s < n / 2) s += S[i++].B.tris; return [...pieces(S.slice(0, i), most), ...pieces(S.slice(i), most)]; }
const join = L => { const B = new Bag(); B.ao = []; B.sun = []; for (const { B: o } of L) { const b = B.p.length / 3; for (const k of ['p', 'n', 'c', 'uv', 'k', 'r', 'ao', 'sun']) for (const v of o[k]) B[k].push(v); for (const i of o.i) B.i.push(b + i); } return B; };
// (every number to the step the eye can tell, so the file packs well: places to `at` metres, shade to 20 steps, the sun's tangent to 64;
// patched: the faces stay in the order they were made. fans: the index is left out, a third of the file: every face is a fan of its
// own corners, how many says kind.z, and sets/city.js lays the index again when it is loaded)
const made = (B, at = .25, fans = false) => { const q = (v, s) => round(v / s) * s, m = mesh(B.p.map((v, i) => q(v, i % 3 === 1 ? .25 : at)), B.i, { nrm: B.n.map(v => q(v, 1 / 50)), col: B.c.map(c => q(sqrt(clamp(c)), 1 / 64) ** 2), uv: B.uv.map((v, i) => (B.k[4 * (i >> 1)] === ROOF || B.k[4 * (i >> 1)] > 4 ? 0 : q(v * (i % 2 ? 256 : 512), .5) / (i % 2 ? 256 : 512))), kind: B.k.map((v, i) => (i % 4 === 1 ? 17 * round(15 * v) : v)), rough: B.r, ao: B.ao.map(v => q(v, 1 / 20)), sun: B.sun.map(v => q(v, 1 / 64)) }); m.patched = true; if (fans) { m.idx = Uint32Array.of(0, 1, 2); for (const v of whole(m, at)) add1(m, v); } return m; };
const add1 = (m, v) => { const n = m.pos.length / 3; for (const k in m) if (ArrayBuffer.isView(m[k]) && k !== 'idx') { const w = m[k].length / n, o = new m[k].constructor(w * (n + 1)); o.set(m[k]); for (let i = 0; i < w; i++) o[w * n + i] = k === 'pos' ? v[i] : m[k][i]; m[k] = o; } };
// two corners no face has, that stretch the box to a size on which the steps fall on whole numbers of the file's 16 bits: half the weight of the places
const whole = (m, at) => { const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; m.pos.forEach((v, i) => { lo[i % 3] = min(lo[i % 3], v); hi[i % 3] = max(hi[i % 3], v); }); const q = [at, .25, at], a = lo.map((v, k) => floor(v / q[k]) * q[k]); return [a, a.map((v, k) => v + 65535 * q[k] / 2 ** floor(Math.log2(65535 * q[k] / (hi[k] - v))))]; };
const fanned = m => { let t = 0; for (let i = 0; i < m.pos.length / 3 - 2; i += m.kind[4 * i + 2]) t += m.kind[4 * i + 2] - 2; return t; };
// a photograph out of the plan's folder, linear, read at metres
const photo = (F, name) => { const [half, k] = MAPS[name], d = F.src(`city-${name.toLowerCase()}.rgb`), T = Float32Array.from({ length: 256 }, (_, i) => toLin(i / 255)); return (e, n) => { const x = clamp((e + half) / (2 * half) * k - .5, 0, k - 1.01), y = clamp((half - n) / (2 * half) * k - .5, 0, k - 1.01), i = x | 0, j = y | 0, u = x - i, v = y - j, o = 3 * (j * k + i), q = o + 3 * k; return [0, 1, 2].map(c => (T[d[o + c]] * (1 - u) + T[d[o + 3 + c]] * u) * (1 - v) + (T[d[q + c]] * (1 - u) + T[d[q + 3 + c]] * u) * v); }; };
// which kind of land lies where, on a grid of 2.5 m: the letters of LAND, B under a block, 0 elsewhere
const MASK = 2.5, MN = round(2 * HALF / MASK);
function landmask(P) { const M = new Uint8Array(MN * MN), fill = (Q, c) => { const ys = Q.map(p => (p[1] + HALF) / MASK), y0 = max(0, floor(min(...ys))), y1 = min(MN - 1, floor(max(...ys))); for (let y = y0; y <= y1; y++) { const t = y + .5, X = []; for (let i = 0, j = Q.length - 1; i < Q.length; j = i++) if ((ys[i] > t) !== (ys[j] > t)) X.push((Q[i][0] + (t - ys[i]) / (ys[j] - ys[i]) * (Q[j][0] - Q[i][0]) + HALF) / MASK); X.sort((a, b) => a - b); for (let i = 0; i + 1 < X.length; i += 2) for (let x = max(0, Math.ceil(X[i] - .5)); x <= min(MN - 1, X[i + 1] - .5); x++) M[y * MN + x] = c; } }; for (const l of P.land) fill(l.P, l.k.charCodeAt(0)); for (const b of P.built) if ('DCM'.includes(b.k)) fill(b.P, 66); return (e, n) => { const i = floor((e + HALF) / MASK), j = floor((n + HALF) / MASK); return i < 0 || j < 0 || i >= MN || j >= MN ? '' : String.fromCharCode(M[j * MN + i]); }; }
const walk = (L, step, f, o = 0) => { let s = o; for (let i = 1; i < L.length; i++) { const a = L[i - 1], b = L[i], l = len(a, b), v = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; for (; s < l; s += step) f(lerp(a, b, s / l), v); s -= l; } };

export function everything(F) {
  const P = plan(), M = marks(P), r = rng(77); P.built = P.built.filter(b => !b.gone); const land = landmask(P), { out } = houses(P), pic = photo(F, 'C2'), wide = photo(F, 'C1'), at = (e, n) => (max(abs(e), abs(n)) < MAPS.C2[0] - 8 ? pic(e, n) : wide(e, n)), coarse = [];
  for (const b of P.built) { const d = nearest(...b.at); if (d <= FINE[1] && out.some(o => o.at === b.at && (o.fine = true))) { const B = new Bag(); b.P.length > 9 && (b.P = less(b.P, 7)); if (area(b.P) > 36000 || !'DCM'.includes(b.k)) { out.find(o => o.at === b.at).fine = false; continue; } block(B, b, 1, { old: inside(OLD, b.at) }); coarse.push({ at: b.at, B }); } }
  // the trees: two rows along the ring and along the wide streets that have them; then wood as one uneven cloth of crowns
  const T = new Bag(), leaf = (e, n) => { const c = greens(at(e, n).map((x, i) => x * BAL[i])), g = 1.12 + .5 * noise(e, n); return c.map(x => x * g); }, noise = (e, n) => fbm(NOISE, e / 60, n / 60, 3, 3); let t = 0;
  const row = (L, o, step) => walk(L, step, (p, v) => { for (const s of [-1, 1]) { const q = [p[0] + v[0] * o * s + 2 * (r() - .5), p[1] + v[1] * o * s + 2 * (r() - .5)], k = land(...q); if (t >= TREES || 'wB'.includes(k) || inPark(...q, 0) || M.some(m => m.name !== 'bridge' && hypot(m.at[0] - q[0], m.at[1] - q[1]) < 45)) continue; t++; tree(T, ...q, 11 + 6 * r(), 4.2 + 1.8 * r(), leaf(...q).map(x => x * (.85 + .3 * r())), r); } }, step * r());
  row(RING, 12, 11); row(RING, 24, 13); for (const R of P.roads.filter(R => R.c < 4 && R.L.some(p => hypot(...p) < 2600))) row(R.L.filter(p => hypot(...p) < 3000), 13, 26);
  const wood = canopy(P, land, at, leaf, r);
  // the light: from every face that stands, on one grid
  const H = new Heights(); for (const o of [...out, ...M]) H.add(o.B); H.add(T); H.add(wood); for (const o of [...out, ...coarse, ...M]) shade(o.B, H); shade(T, H, { floorAo: .5 }); shade(wood, H, { floorAo: .45 });
  for (const m of M) if (!/bridge|church/.test(m.name) || m.name === 'domed church') for (let i = 0; i < m.B.k.length; i += 4) if (m.B.k[i] === STONE || m.B.k[i] === 0) m.B.k[i + 1] = max(m.B.k[i + 1], m.name === 'cathedral' ? 1 : .55);
  const meshes = {}, say = {}; pieces(out.filter(o => o.fine), 15000).forEach((L, i) => { meshes['city.near' + i] = made(join(L), .25, true); }); pieces(out.filter(o => !o.fine), 34000).forEach((L, i) => { meshes['city.far' + i] = made(join(L), 1, true); }); meshes['city.coarse'] = made(join(coarse), 1, true); meshes['city.marks'] = made(join(M)); meshes['city.wood'] = made(join([{ B: wood }, { B: T }]), .5);
  if (process.env.CITY_SAY) console.log(Object.entries(meshes).map(([k, m]) => k + ' ' + (m.idx.length > 3 ? m.idx.length / 3 : fanned(m))).join(', ')); const G = grounds(); Object.assign(meshes, G); meshes['city.lamps'] = lamps(P, land, H, M);
  // where the wide roads run (a grid of 4 m): the ring and the great streets shine as bands
  const W = new Uint8Array(16e6), cell = (e, n) => (floor((n + HALF) / 4.2) * 4000 + floor((e + HALF) / 4.2)), mark = (L, o) => walk(L, 3, (p, v) => { for (let k = -o; k <= o; k += 3) W[cell(p[0] + v[0] * k, p[1] + v[1] * k)] = 1; }); mark(RING, 21); for (const R of P.roads) if (R.c < 4) mark(R.L, 9);
  return { P, M, H, land, at, meshes, noise, main: (e, n) => W[cell(e, n)] === 1 };
}
const NOISE = noise3(41), BAL = [1.07, .98, 1.0], greens = c => [.032 + .82 * c[0], .046 + .80 * c[1], .014 + .50 * c[2]];
// woods and parks from above: a cloth over the crowns, its height and colour from where the picture shows trees; 25 m a mesh near the
// park (and there over every green place, so the park's own wood goes over into the city's), 56 m further out. Its rim is drawn in to the last trees
function canopy(P, land, at, leaf, r) {
  const B = new Bag(), AV = PL.avenue.points;
  for (const [S, from, to] of [[25, 0, 1200], [56, 1200, 3800]]) {
    const K = round(to / S), h = new Map(), key = (i, j) => (i + 2048) * 4096 + j + 2048, w = S * .22, fine = S < 30;
    const tall = (i, j) => { const k = key(i, j); if (h.has(k)) return h.get(k); const e = i * S + w * NOISE(i * .7, j * .7, 1), n = j * S + w * NOISE(i * .7, j * .7, 5), D = hypot(e, n), l = land(e, n); let v = 0; if (D < to + 60 && !inPark(e, n, fine ? 6 : 30) && ('fpams'.includes(l) && l || fine && D < 1250 && l !== 'w' && l !== 'B')) { let g = 0; const o = fine ? 5 : 8; for (const [x, y] of [[0, 0], [o, 0], [-o, 0], [0, o], [0, -o]]) { const c = at(e + x, n + y); if (c[1] > c[0] * 1.08 && c[1] < .125) g += .2; } v = l === 'f' ? .4 + .6 * g : g; if (off([e, n], AV) < 20) v = 0; } const q = { e, n, y: v > .35 ? v * (13 + 7 * NOISE(e / 31, n / 31, 8) + (fine ? 5 * NOISE(e / 9, n / 9, 2) : 0)) * smooth(3800, 3200, D) : 0 }; h.set(k, q); return q; };
    const id = new Map(), v = (i, j) => { const k = key(i, j); if (id.has(k)) return id.get(k); let q = tall(i, j); const x = tall(i + 1, j).y - tall(i - 1, j).y, z = tall(i, j + 1).y - tall(i, j - 1).y, l = hypot(x, 2 * S * .45, z), c = mix3(leaf(q.e, q.n), GREEN, .5), s = q.y ? .84 + .36 * r() : .5, m = B.p.length / 3; if (!q.y) { let a = 0, b = 0, t = 0; for (let y = -1; y < 2; y++) for (let x = -1; x < 2; x++) { const o = tall(i + x, j + y); if (o.y) { a += o.e; b += o.n; t++; } } if (t) q = { e: mix(q.e, a / t, .62), n: mix(q.n, b / t, .62), y: 2 }; } B.p.push(q.e, q.y - 1.5, -q.n); B.n.push(-x / l, 2 * S * .45 / l, z / l); B.c.push(...c.map(w => w * s)); B.uv.push(0, 0); B.k.push(LEAF, 0, 0, 0); B.r.push(.9); id.set(k, m); return m; };
    for (let i = -K; i < K; i++) for (let j = -K; j < K; j++) { const D = hypot(i + .5, j + .5) * S; if (D > to || D < from - 30) continue; const n = [tall(i, j), tall(i + 1, j), tall(i + 1, j + 1), tall(i, j + 1)].filter(q => q.y > 0).length; if (n < 2) continue; const a = v(i, j), b = v(i + 1, j), c = v(i + 1, j + 1), d = v(i, j + 1); if ((i + j) % 2) B.i.push(a, b, c, a, c, d); else B.i.push(a, b, d, b, c, d); }
  }
  return B;
}
// the ground: from the park's edge to the near picture's square, and from there to a circle of 8 km; the middle, first in its index, for as long as the park is not there
function grounds() {
  const K = 96, half = MAPS.C2[0] - 6, dir = i => { const a = 2 * PI * i / K; return [sin(a), cos(a)]; }, sq = i => { const [x, y] = dir(i); return half / max(abs(x), abs(y)); }, make = (rows, H, core) => { const p = [], uv = [], id = []; const v = (e, n) => { p.push(e, 0, -n); uv.push(clamp((e + H) / (2 * H)), clamp((H - n) / (2 * H))); }; for (const f of rows) for (let i = 0; i < K; i++) { const d = dir(i), q = f(i); v(d[0] * q, d[1] * q); } let c = 0; if (core) { v(0, 0); const m = p.length / 3 - 1; for (let i = 0; i < K; i++) id.push(m, (i + 1) % K, i); c = id.length; } for (let j = 0; j + 1 < rows.length; j++) for (let i = 0; i < K; i++) { const a = j * K + i, b = j * K + (i + 1) % K, x = a + K, y = b + K; id.push(a, b, y, a, y, x); } const m = p.length / 3, up = Array.from({ length: 3 * m }, (_, i) => (i % 3 === 1 ? 1 : 0)); const o = mesh(p, id, { nrm: up, col: up.map(() => .3), uv, kind: new Array(4 * m).fill(0), ao: new Array(m).fill(1), sun: new Array(m).fill(.27) }); o.patched = true; return o; };
  const e = i => parkEdge(...dir(i).map(v => v * 700)); return { 'city.core': make([e], MAPS.C2[0], true), 'city.ground': make([e, i => mix(e(i), sq(i), .12), i => mix(e(i), sq(i), .3), i => mix(e(i), sq(i), .6), sq], MAPS.C2[0], false), 'city.land': make([sq, ...[.1, .25, .42, .6, .8, 1].map(t => i => mix(sq(i), RIM, t))], MAPS.C1[0], false) };
}
// the street lamps: along the roads, bright and close on the ring, the quays and the bridges, fewer and smaller on the lesser ones; none in the park or the woods
function lamps(P, land, H, M) {
  const p = [], c = [], w = [], r = rng(9), warm = lin('#ffc98f'), old = lin('#ffab5e'), put = (e, n, y, s, k) => { p.push(e, y, -n); c.push(...mix3(warm, old, k)); w.push(s); }, G = [];
  for (const R of P.roads) for (const s of [-1, 1]) walk(R.L, R.c === 4 ? 52 : 38, (q, v) => { const o = R.c === 4 ? 7 : 11, e = q[0] + v[0] * o * s + 2 * r(), n = q[1] + v[1] * o * s, D = hypot(e, n); if (D > 6800 || inPark(e, n, 10) || H.at(e, n) > 3) return; G.push([e, n, 7, (R.c === 4 ? .52 : .85) * (.75 + .5 * r()), r() * (R.c === 4 ? .9 : .4), D]); }, 20 * r());
  walk(RING, 24, (q, v) => { for (const s of [-1, 1]) G.push([q[0] + v[0] * 9 * s, q[1] + v[1] * 9 * s, 7, 1, .15, 0]); }); for (const d of DANUBE) walk([d.a, d.b], 42, (q, v) => { for (const s of [-1, 1]) G.push([q[0] + v[0] * 12 * s, q[1] + v[1] * 12 * s, 20, .9, .2, 0]); });
  // (the floodlights of what stands out: a few warm lights in the walls of the cathedral, the town hall, the churches, the museums, the palace)
  for (const m of M) if (/cathedral|hall|spires|domed|museum|palace/.test(m.name)) { const X = m.B.p, k = m.name === 'cathedral' ? 26 : 9; for (let i = 0; i < k; i++) { const j = 3 * floor(r() * X.length / 3); G.push([X[j], -X[j + 2], X[j + 1] + 2, m.name === 'cathedral' ? 1 : .8, .2, 0]); } }
  // (the lesser streets between the blocks: a lamp here and there, so the dark is never a hole)
  for (const b of P.built) if ('DC'.includes(b.k) && hypot(...b.at) < 4200) b.P.forEach((a, i) => { const q = b.P[(i + 1) % b.P.length], l = len(a, q); if (l > 34 && r() < .75) { const t = .25 + .5 * r(), m = lerp(a, q, t), v = [(q[1] - a[1]) / l, -(q[0] - a[0]) / l], e = m[0] + v[0] * 6, n = m[1] + v[1] * 6; if (!inPark(e, n, 10)) G.push([e, n, 6.5, .42 + .2 * r(), .3 + .7 * r(), 900 + hypot(e, n)]); } });
  G.sort((a, b) => a[5] - b[5]); for (const g of G.slice(0, LAMPS)) put(...g); const n = w.length, m = mesh(p, Array.from({ length: 3 * n }, (_, i) => floor(i / 3)), { nrm: Array.from({ length: 3 * n }, (_, i) => (i % 3 === 1 ? 1 : 0)), col: c, rough: w, kind: Array.from({ length: 4 * n }, (_, i) => (i % 4 === 3 ? 90 : 0)), ao: new Array(n).fill(1), sun: new Array(n).fill(1) }); m.idx = Uint32Array.of(0, 1, 2); m.patched = true; return m;
}
// the ground's picture: the aerial photograph taken back to what the ground is itself, the streets under the houses' own shade, and
// in its alpha: 0 water, else .12 + .88 x the tangent of the horizon towards the sun (which is, at once, where the street lamps shine)
const GREEN = [.052, .098, .020];
const BANK = Array.from({ length: 16 }, (_, i) => [(i % 4 - 1.5) * .6, (floor(i / 4) - 1.5) * .6]);
function picture(F, name, S) {
  const [half, k] = MAPS[name], raw = photo(F, name), near = name === 'C2'; return F.image(k, k, (u, v) => {
    const e = (u - .5) * 2 * half, n = (.5 - v) * 2 * half, l = S.land(e, n), c = raw(e, n).map((x, i) => x * BAL[i]), D = hypot(e, n), lum = .3 * c[0] + .5 * c[1] + .2 * c[2], green = c[1] > c[0] * (l === 'B' ? 1.14 : 1.05) && c[1] > c[2] * 1.03; let o;
    let cov = 0; for (const [x, y] of BANK) if (S.land(e + x * half / k, n + y * half / k) === 'w') cov += 1 / BANK.length; if (cov > .5) return [.10, .20, .22, .18 * (1 - cov)];
    if (l === 'f') o = mix3(greens(c), GREEN, .6); else if (green) o = greens(c); else { const g = min(.42, .035 + .95 * lum); o = [c[0], c[1], c[2]].map((x, i) => mix(x, lum, .25) * g / (lum + .01) * [1.06, 1, .93][i]); if (l === 'B' && c[0] > c[1] * 1.12 && !green) o = [o[0] * 1.25, o[1] * .95, o[2] * .78]; }
    let ao = 1, t = -.05; if (D < 6400 && !inPark(e, n, -60)) { ao = max(.32, S.H.sky(e, n, 1, [0, 1, 0], 60)); t = S.H.horizon(e, n, 1, 285, 120); } const top = S.H.at(e, n); if (l === 'B') { ao = .8; t = top > 6 ? S.H.horizon(e, n, top + 1.2, 285, 60) : -.05; } else if (S.main(e, n)) t = max(t, 1.5); else if ('fpams'.includes(l) && l) { t = min(t, 0); if (l === 'f') ao = .95; }
    return [...o.map(x => clamp(x * mix(1, ao, .8))), .09 + (.03 + .88 * clamp((t + .75) / 2.75)) * (1 - 2 * cov)];
  });
}
export default {
  file: 'city', unit: 'metre', sun: [0, 1, 0],
  models: {
    'city.town': { mat: 'dry', src: ['city-c1.rgb', 'city-c2.rgb'], seen: ['closed blocks round courts, lit unevenly', 'the cathedral above everything', 'the river with its island and bridges'],
      build(F) { const S = everything(F); return { meshes: S.meshes, maps: { C1: { col: picture(F, 'C1', S), q: .5 }, C2: { col: picture(F, 'C2', S), q: .55 } }, anchors: { 'city.marks': Object.fromEntries(MARKS.map(m => [m.name, m.at.map(round)])) } }; } },
  },
};
