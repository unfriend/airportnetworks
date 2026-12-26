// data/body.bin: one whole man, from real organs: his skin (one wall of it, calm and without likeness), skeleton, organs, great and
// small vessels, the pairs of rays the scanner counts, the ways of the threads between organs, and the stomach once more, open.
//   FUTURE_SRC=<downloads> node packages/future/src/models/body.mjs [--cache <folder> [--fresh <stage,...>]]
// From BodyParts3D 4.0 (The Database Center for Life Science, CC BY 4.0; one consistent male body) and, for the lungs alone, the Human
// Reference Atlas (CC BY 4.0). What is real, what is drawn and what is weak: src/notes/body.md.
// Units are the set's: he stands 2 high, soles at y -1, the middle of his depth at z 0; x right as you face him (his left), z towards
// you. MM is a millimetre of his in these units.
import fs from 'node:fs';
import path from 'node:path';
import v8 from 'node:v8';
import { webp } from '../../../../tools/forms/maps.mjs';
import { F, KEY, readGLB, gridSurface, finish, story } from '../../../../tools/forms/models.mjs';
const { write, src } = story(import.meta.url);
const { dot, cross, sub, add, mul, mad, norm, len, dist, clamp, mix, mix3, smooth, rng, lin } = F, { sin, cos, exp, sqrt, abs, max, min, floor, ceil, round, hypot, PI } = Math;
const arg = n => { const i = process.argv.indexOf(n); return i < 0 ? null : process.argv[i + 1]; }, CACHE = arg('--cache'), FRESH = (arg('--fresh') || '').split(',');
const made = new Map(), kept = (name, make) => { if (!made.has(name)) made.set(name, keptOnce(name, make)); return made.get(name); };
const keptOnce = (name, make) => { const t = Date.now(), f = CACHE && path.join(CACHE, 'body-' + name + '.v8'); if (f && fs.existsSync(f) && !FRESH.includes(name)) return v8.deserialize(fs.readFileSync(f)); const r = make(); if (f) { fs.mkdirSync(CACHE, { recursive: true }); fs.writeFileSync(f, v8.serialize(r)); } console.log(`${name}: ${((Date.now() - t) / 1000).toFixed(1)} s`); return r; };

// ============================================================ BodyParts3D ==
const HIGH = 1.71916, MM = 2 / HIGH / 1000, SOLE = -78.31, MID = 100;                 // (his height in m; the soles' and the middle's place in the files, mm)
const U = p => [p[0] * MM, (p[1] - SOLE) * MM - 1, (p[2] - MID) * MM];                 // a place in mm, y up, as a place in the set
const lists = {}; for (const t of ['isa', 'partof']) { const m = lists[t] = new Map(); for (const l of fs.readFileSync(src(`body/${t}_element_parts.txt`), 'latin1').split('\n').slice(1)) { const a = l.split('\t'); if (a.length < 3) continue; const k = a[1].trim(); if (!m.has(k)) m.set(k, []); m.get(k).push(a[2].trim()); } }
const ids = (n, t = 'isa') => { const L = lists[t].get(n) || lists[t === 'isa' ? 'partof' : 'isa'].get(n); if (!L) throw new Error('BodyParts3D has no ' + n); return L; };
const objs = new Map();
// one of its files: { id, name, pos (the set's units), idx }
function part(id) {
  if (objs.has(id)) return objs.get(id);
  let f = null; for (const t of ['isa', 'partof']) { const q = path.join(process.env.FUTURE_SRC, `body/bp3d-${t}/${t}_BP3D_4.0_obj_99/${id}.obj`); if (fs.existsSync(q)) { f = q; break; } } if (!f) throw new Error('no file ' + id);
  const P = [], T = []; let name = '';
  for (const l of fs.readFileSync(f, 'latin1').split('\n')) {
    if (l[0] === 'v' && l[1] === ' ') { const a = l.split(/\s+/); P.push(...U([+a[1], +a[3], -a[2]])); } else if (l[0] === 'f') { const a = l.trim().split(/\s+/).slice(1).map(s => parseInt(s, 10) - 1); for (let i = 2; i < a.length; i++) T.push(a[0], a[i - 1], a[i]); } else if (l.startsWith('# English name')) name = l.split(':')[1].trim();
  }
  const m = { id, name, pos: Float64Array.from(P), idx: Uint32Array.from(T) }; objs.set(id, m); return m;
}
const parts = (n, t) => ids(n, t).map(part);
const whole = L => { let n = 0, k = 0; for (const m of L) { n += m.pos.length; k += m.idx.length; } const p = new Float64Array(n), x = new Uint32Array(k); let a = 0, b = 0; for (const m of L) { p.set(m.pos, a); for (let i = 0; i < m.idx.length; i++) x[b + i] = m.idx[i] + a / 3; a += m.pos.length; b += m.idx.length; } return F.mesh(p, x); };
const boxOf = L => { const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const m of [L].flat()) for (let i = 0; i < m.pos.length; i += 3) for (let k = 0; k < 3; k++) { lo[k] = min(lo[k], m.pos[i + k]); hi[k] = max(hi[k], m.pos[i + k]); } return [lo, hi]; };

// ============================================================ solids as grids ==
// a grid: { n: [nx, ny, nz], o: its first point, c: its cell, g: Float32Array, how much of each cell is filled, 0 to 1 }
const grid = ([lo, hi], c, pad) => { const o = lo.map(v => v - pad), n = hi.map((v, k) => ceil((v + pad - o[k]) / c) + 1); return { n, o, c, g: new Float32Array(n[0] * n[1] * n[2]) }; };
// a closed mesh filled in by how often its skin winds round a place (so pieces may overlap), 2 x 2 rays a cell along z, exact along the ray
// (within: a test of a place in a hollow; hollows it says yes to are filled as well)
function fill(G, m, S = 2, within) {
  const { n: [nx, ny, nz], o, c, g } = G, w = nx * S, h = ny * S, d = c / S, cols = new Map(), P = m.pos, ox = o[0] - c / 2 + d / 2, oy = o[1] - c / 2 + d / 2;
  for (let t = 0; t < m.idx.length; t += 3) {
    const a = 3 * m.idx[t], b = 3 * m.idx[t + 1], e = 3 * m.idx[t + 2], ax = P[a], ay = P[a + 1], bx = P[b], by = P[b + 1], ex = P[e], ey = P[e + 1], A = (bx - ax) * (ey - ay) - (ex - ax) * (by - ay); if (abs(A) < 1e-16) continue;
    const i0 = max(0, ceil((min(ax, bx, ex) - ox) / d)), i1 = min(w - 1, floor((max(ax, bx, ex) - ox) / d)), j0 = max(0, ceil((min(ay, by, ey) - oy) / d)), j1 = min(h - 1, floor((max(ay, by, ey) - oy) / d));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const x = ox + i * d + 1.3e-8, y = oy + j * d + 0.7e-8, u = ((bx - x) * (ey - y) - (ex - x) * (by - y)) / A, v = ((ex - x) * (ay - y) - (ax - x) * (ey - y)) / A, q = 1 - u - v; if (u < 0 || v < 0 || q < 0) continue;
      const k = j * w + i, z = u * P[a + 2] + v * P[b + 2] + q * P[e + 2]; let L = cols.get(k); if (!L) cols.set(k, L = []); L.push(z, A > 0 ? 1 : -1);
    }
  }
  const part1 = 1 / (S * S);
  for (const [k, L] of cols) {
    const i = floor((k % w) / S), j = floor(floor(k / w) / S), at = i + nx * j, X = []; for (let q = 0; q < L.length; q += 2) X.push([L[q], L[q + 1]]); X.sort((a, b) => a[0] - b[0]);
    if (within) { let w = 0; for (let q = 0; q < X.length - 1; q++) { w -= X[q][1]; if (w <= 0 && within(o[0] + i * c, o[1] + j * c, (X[q][0] + X[q + 1][0]) / 2)) { X[q][1] = 0; let r = q + 1; w = 1; X[r][1] = 0; } }
      let q = X.length - 1, z = X[q][0] + 2 * c; if (X[q][1] > 0 && within(o[0] + i * c, o[1] + j * c, z)) { while (within(o[0] + i * c, o[1] + j * c, z)) z += c; X[q][0] = z; } }   // (an open front: up to where the outside begins)
    let wind = 0; for (let q = 0; q < X.length - 1; q++) { wind -= X[q][1]; if (wind <= 0) continue; const z0 = (X[q][0] - o[2]) / c + .5, z1 = (X[q + 1][0] - o[2]) / c + .5, k0 = max(0, floor(z0)), k1 = min(nz - 1, floor(z1)); for (let z = k0; z <= k1; z++) g[at + nx * ny * z] += part1 * (min(z1, z + 1) - max(z0, z)); }
  }
  return G;
}
const cap1 = G => { const g = G.g; for (let i = 0; i < g.length; i++) if (g[i] > 1) g[i] = 1; return G; };
// a soft copy of a grid (Gaussian, s in the set's units; three passes along the axes)
function blur(G, s, into) {
  const { n: [nx, ny, nz], c } = G, R = ceil(3 * s / c), w = new Float32Array(2 * R + 1); let sum = 0; for (let i = -R; i <= R; i++) sum += w[i + R] = exp(-i * i * c * c / (2 * s * s)); for (let i = 0; i <= 2 * R; i++) w[i] /= sum;
  const out = { ...G, g: into || Float32Array.from(G.g) }, line = new Float32Array(max(nx, ny, nz) + 2 * R), run = (g, len1, step, starts) => { for (const s0 of starts) { let any = 0; for (let i = 0; i < len1; i++) { const v = g[s0 + i * step]; line[i + R] = v; any += v; } if (!any) continue; const a = line[R], b = line[len1 + R - 1]; for (let i = 0; i < R; i++) { line[i] = a; line[len1 + R + i] = b; } for (let i = 0; i < len1; i++) { let v = 0; for (let q = 0; q <= 2 * R; q++) v += w[q] * line[i + q]; g[s0 + i * step] = v; } } };
  const g = out.g; if (into) g.set(G.g);
  function* sx() { for (let z = 0; z < nz; z++) for (let y = 0; y < ny; y++) yield nx * (y + ny * z); } function* sy() { for (let z = 0; z < nz; z++) for (let x = 0; x < nx; x++) yield x + nx * ny * z; } function* sz() { for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) yield x + nx * y; }
  run(g, nx, 1, sx()); run(g, ny, nx, sy()); run(g, nz, nx * ny, sz()); return out;
}
const sample = (G, p) => { const { n: [nx, ny, nz], o, c, g } = G, x = clamp((p[0] - o[0]) / c, 0, nx - 1.001), y = clamp((p[1] - o[1]) / c, 0, ny - 1.001), z = clamp((p[2] - o[2]) / c, 0, nz - 1.001), i = floor(x), j = floor(y), k = floor(z), a = x - i, b = y - j, e = z - k, q = i + nx * (j + ny * k), Y = nx, Z = nx * ny; return mix(mix(mix(g[q], g[q + 1], a), mix(g[q + Y], g[q + Y + 1], a), b), mix(mix(g[q + Z], g[q + Z + 1], a), mix(g[q + Y + Z], g[q + Y + Z + 1], a), b), e); };
const surf = (G, iso = .5) => gridSurface(G.g, G.n, G.o, G.c, iso);
// the smooth skin of some parts taken together: cell and softness in mm; steps between neighbours close under the softness
const melt = (L, { cell = 1, soft = 1, iso = .5, pad = 6, S = 2 }) => { const G = grid(boxOf(L), cell * MM, pad * MM); for (const m of L) { fill(G, m, S); } return surf(blur(cap1(G), soft * MM), iso); };

export { F, KEY, MM, U, kept, ids, part, parts, whole, boxOf, grid, fill, cap1, blur, sample, surf, melt };

// ================================================================== the skin ==
// The file's skin is a shell with two walls, open at the eyes and lips. Filled in: what a flood from outside reaches without passing a gap
// under about a centimetre is outside; it then creeps on to the wall itself
function manGrid(cell) {
  const s = part(ids('skin')[0]), G = grid(boxOf(s), cell * MM, 10 * MM); fill(G, s, 4); for (const id of [...ids('left sclera'), ...ids('right sclera')]) fill(G, part(id)); cap1(G);
  const { n: [nx, ny, nz], g } = G, Z = nx * ny, soft = blur(G, 3 * MM).g, out = new Uint8Array(g.length), st = new Int32Array(g.length); let sp = 0; st[sp++] = 0; out[0] = 1;
  const round6 = (q, go) => { const x = q % nx, y = floor(q / nx) % ny, z = floor(q / Z); if (x) go(q - 1); if (x < nx - 1) go(q + 1); if (y) go(q - nx); if (y < ny - 1) go(q + nx); if (z) go(q - Z); if (z < nz - 1) go(q + Z); };
  while (sp) round6(st[--sp], r => { if (!out[r] && soft[r] < .015) { out[r] = 1; st[sp++] = r; } });
  let rim = []; for (let q = 0; q < g.length; q++) if (out[q]) { let e = false; round6(q, r => { if (!out[r]) e = true; }); if (e) rim.push(q); }
  for (let k = 0; k < round(12 / cell); k++) { const next = []; for (const q of rim) round6(q, r => { if (!out[r] && g[r] < .5) { out[r] = 1; next.push(r); } }); rim = next; }
  // then filled again, ray by ray, hollow and all (its front exact along each ray: else the skin is a staircase)
  g.fill(0); fill(G, s, 4, (x, y, z) => !out[round((x - G.o[0]) / G.c) + nx * (round((y - G.o[1]) / G.c) + ny * round((z - G.o[2]) / G.c))]);
  for (const id of [...ids('left sclera'), ...ids('right sclera')]) { const e = part(id), [a, b] = boxOf(e), m = mul(add(a, b), .5), k = 1.13; fill(G, { pos: e.pos.map((v, i) => m[i % 3] + (v - m[i % 3]) * k), idx: e.idx }); } cap1(G);   // (his eyes are shut: the balls stand for the lids)
  let v = 0; for (let q = 0; q < g.length; q++) v += g[q]; console.log(`the man: ${(v * cell ** 3 / 1e6).toFixed(1)} litres`); return G;
}
// the front of the body where it is made plain: over a patch the depth of its front is a soap film held by what stands round it
function plain(G) {
  const { n: [nx, ny], o, c, g } = G, nz = G.n[2], Z = nx * ny, X = i => o[0] + i * c, Y = j => o[1] + j * c, inside = (i, j) => { const x = X(i), y = Y(j); return abs(x) < .052 - .012 * smooth(-.02, .035, y) && y > -.122 && y < .036; };
  const H = new Float32Array(nx * ny).fill(-9), M = new Uint8Array(nx * ny), i0 = floor((-.09 - o[0]) / c), i1 = ceil((.09 - o[0]) / c), j0 = floor((-.17 - o[1]) / c), j1 = ceil((.1 - o[1]) / c);
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const q = i + nx * j; if (inside(i, j)) { M[q] = 1; H[q] = .07; continue; } for (let k = nz - 1; k > 0; k--) if (g[q + Z * k] > .5) { H[q] = max(-.02, o[2] + k * c); break; } }
  for (let r = 0; r < 4000; r++) for (let j = j0 + 1; j < j1; j++) for (let i = i0 + 1; i < i1; i++) { const q = i + nx * j; if (!M[q]) continue; let s = 0, w = 0; for (const e of [q - 1, q + 1, q - nx, q + nx]) if (H[e] > -8) { s += H[e]; w++; } H[q] += 1.7 * (s / w - H[q]); }
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const q = i + nx * j; if (!M[q]) continue; const x = X(i), y = Y(j), h = H[q] + .012 * exp(-((x / .03) ** 2) - ((y + .035) / .045) ** 2); for (let k = 0; k < nz; k++) { const z = o[2] + k * c; if (z > h + c) g[q + Z * k] = 0; else if (z > h) g[q + Z * k] = 1 - (z - h) / c; else if (z > h - .045 && y > -.084 - 9 * x * x) g[q + Z * k] = 1; } }
}
// a sleeping face, modelled on the soft one by moving its front in or out (h, forward): lids over the balls of the eyes, lips and the line between them, the wings of the
// nose. Nobody's: laid out by the usual proportions. The lines themselves are drawn (sets/body.js, FACE)
const FACE = (x, y) => { const X = abs(x), g = (a, b) => exp(-(a * a) - b * b), r = hypot((X - .0345) / .0185, (y - .8580) / .0128), up = smooth(.031, .012, X), lo = smooth(.027, .010, X);
  return .0064 * exp(-(r ** 3)) + .0024 * up * exp(-(((y - .7860 + .05 * X) / .0040) ** 2)) + .0036 * lo * exp(-(((y - .7738) / .0048) ** 2)) - .0010 * smooth(.034, .024, X) * exp(-(((y - .7802) / .0028) ** 2)) - .0020 * lo * exp(-(((y - .7640) / .0050) ** 2)) - .0014 * g((X - .031) / .005, (y - .779) / .005) + .0034 * g((X - .0150) / .0062, (y - .8125) / .0068); };
// his skin as one field, at three softnesses: the body's, the face's (soft, so that it is a face and nobody's), and his ears as they are
function skinMesh() {
  const G = manGrid(2); plain(G); const b = blur(G, 2.6 * MM), w = blur(G, 5.2 * MM), v = blur(G, 9 * MM), ear = grid([G.o, G.n.map((n, k) => G.o[k] + (n - 1.5) * G.c)], G.c, 0); for (const id of ids('external ear')) fill(ear, part(id), 4);
  if (ear.n.join() !== G.n.join()) throw new Error('two grids'); const e = blur(cap1(ear), 1.7 * MM).g, { n: [nx, ny, nz], o, c } = G, g = b.g;
  for (let k = 0, q = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++, q++) {
    const x = o[0] + i * c, y = o[1] + j * c, z = o[2] + k * c, face = 1 - smooth(.75, 1.15, hypot(x / .085, (y - .80) / .13, (z - .125) / .09)), groin = 1 - smooth(.7, 1.2, hypot(x / .07, (y + .04) / .1, (z - .08) / .09)), navel = 1 - smooth(.6, 1.2, hypot(x / .02, (y - .213) / .02, (z - .1) / .04));
    const fork = 1 - smooth(.55, 1.1, hypot(x / .075, (y + .098) / .058, (z - .01) / .16)); g[q] = min(1, mix(mix(g[q], w.g[q], max(face, groin, navel)), v.g[q], fork) + e[q]);
  }
  { const Z = nx * ny, a = new Float32Array(nz); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const x = o[0] + i * c, y = o[1] + j * c; if (abs(x) > .07 || y < .73 || y > .91) continue; const h = FACE(x, y) / c; if (abs(h) < .01) continue; for (let k = 0; k < nz; k++) a[k] = g[i + nx * j + Z * k]; for (let k = 1; k < nz - 1; k++) { const w = smooth(.030, .055, o[2] + k * c), t = clamp(k - h * w, 0, nz - 1.01), f = floor(t); g[i + nx * j + Z * k] = mix(a[f], a[f + 1], t - f); } } }
  return surf(b);
}
export { manGrid, skinMesh };

// ================================================================ the vessels ==
// The middle line of a vessel's skin: its points taken in rings by how far along the skin they lie from one end (a Reeb graph); every ring
// is a node, with its place and half width, joined to the rings it touches. L: files; h: a ring's length in mm
function lines(L, h) {
  const N = [], E = [];                                                                // nodes { p, r, c (its piece) }, edges [a, b]
  let piece = 0; for (const m0 of L) {
    // points and edges, long edges cut in pieces
    const P = [], A = [], ix = new Map(), pt = (x, y, z) => { const k = round(x * 4e5) + ',' + round(y * 4e5) + ',' + round(z * 4e5); let i = ix.get(k); if (i === undefined) { ix.set(k, i = P.length); P.push([x, y, z]); A.push([]); } return i; }, H = h * MM, link = (a, b) => { if (a !== b && !A[a].includes(b)) { A[a].push(b); A[b].push(a); } };
    const tri = (a, b, c, d) => { const e = [dist(a, b), dist(b, c), dist(c, a)], w = max(...e); if (w > .55 * H && d < 7) { const k = e.indexOf(w), v = [a, b, c], p = v[k], q = v[(k + 1) % 3], r = v[(k + 2) % 3], s = mul(add(p, q), .5); tri(p, s, r, d + 1); tri(s, q, r, d + 1); return; } const [i, j, k] = [pt(...a), pt(...b), pt(...c)]; link(i, j); link(j, k); link(k, i); };
    for (let t = 0; t < m0.idx.length; t += 3) tri(F.at(m0.pos, m0.idx[t]), F.at(m0.pos, m0.idx[t + 1]), F.at(m0.pos, m0.idx[t + 2]), 0);
    const far = s => { const D = new Float64Array(P.length).fill(Infinity), Q = [[0, s]]; D[s] = 0; let last = s; while (Q.length) { let b = 0; const [d, v] = Q[0], e = Q.pop(); if (Q.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= Q.length) break; if (c + 1 < Q.length && Q[c + 1][0] < Q[c][0]) c++; if (Q[c][0] >= e[0]) break; Q[i] = Q[c]; i = c; } Q[i] = e; } if (d > D[v]) continue; last = v; for (const w of A[v]) { const nd = d + dist(P[v], P[w]); if (nd < D[w] - 1e-12) { D[w] = nd; let i = Q.push([nd, w]) - 1; while (i) { const p = (i - 1) >> 1; if (Q[p][0] <= nd) break; Q[i] = Q[p]; i = p; } Q[i] = [nd, w]; } } } return [D, last]; };
    const seen = new Uint8Array(P.length);
    for (let s = 0; s < P.length; s++) {
      if (seen[s]) continue; const [d0, e0] = far(s), [D] = far(e0), mine = []; for (let i = 0; i < P.length; i++) if (d0[i] < Infinity) { seen[i] = 1; mine.push(i); } if (mine.length < 6) continue;
      const bin = i => floor(D[i] / H + 1e-9), node = new Map(); piece++;
      for (const i of mine) { if (node.has(i)) continue; const id = N.length, S = [i], b = bin(i); let c = [0, 0, 0], n = 0; node.set(i, id); const all = []; while (S.length) { const v = S.pop(); all.push(v); c = add(c, P[v]); n++; for (const w of A[v]) if (!node.has(w) && bin(w) === b) { node.set(w, id); S.push(w); } } c = mul(c, 1 / n); N.push({ p: c, r: 0, c: piece, all: all.map(v => P[v]), to: new Set(), file: m0.id }); }
      for (const i of mine) for (const w of A[i]) { const a = node.get(i), b = node.get(w); if (a < b && !N[a].to.has(b)) { N[a].to.add(b); N[b].to.add(a); E.push([a, b]); } }
    }
  }
  for (const n of N) { const T = [...n.to].map(k => N[k].p); let d = T.length > 1 ? sub(T[0], T[1]) : T.length ? sub(T[0], n.p) : [0, 1, 0]; if (len(d) < 1e-9) d = [0, 1, 0]; d = norm(d); let s = 0; for (const q of n.all) { const e = sub(q, n.p); s += len(sub(e, mul(d, dot(e, d)))); } n.r = s / n.all.length; delete n.all; }
  // a wide vessel's rings come apart in halves: there each node goes to the middle of what lies round it in the same piece
  const by = new Map(); N.forEach((n, i) => { if (!by.has(n.c)) by.set(n.c, []); by.get(n.c).push(i); });
  for (const L of by.values()) { const r = L.map(i => N[i].r).sort((a, b) => a - b)[floor(L.length * .6)]; if (r < 1.7 * MM) continue; const R = 1.9 * r + 1.5 * MM; for (let q = 0; q < 2; q++) { const to = L.map(i => { let c = [0, 0, 0], w = 0; for (const j of L) { const d = dist(N[i].p, N[j].p); if (d < R) { c = add(c, N[j].p); w++; } } return mul(c, 1 / w); }); L.forEach((i, k) => { N[i].p = to[k]; }); } for (const i of L) N[i].r = max(N[i].r, r); }
  return { N, E };
}
export { lines };
// The pieces joined into one tree a kind, each node with how far it lies from where the blood comes in. o: { root (a place), jump: mm a gap may
// be to be passed at all, draw: mm a gap may be to be drawn }. A chain is a run of nodes from a tip towards the root
function tree({ N, E }, { root, jump = 60, draw = 14, tol = .7 }) {
  const n = N.length, near = new Map(), C = 12 * MM, key = p => floor(p[0] / C) + ',' + floor(p[1] / C) + ',' + floor(p[2] / C); N.forEach((v, i) => { const k = key(v.p); if (!near.has(k)) near.set(k, []); near.get(k).push(i); });
  const up = Int32Array.from({ length: n }, (_, i) => i), find = i => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; }, A = N.map(() => []), tie = (a, b, w, drawn) => { A[a].push([b, w, drawn]); A[b].push([a, w, drawn]); up[find(a)] = find(b); };
  for (const [a, b] of E) tie(a, b, dist(N[a].p, N[b].p), true);
  const L = []; N.forEach((v, i) => { const c = v.p.map(x => floor(x / C)); for (let e = -1; e < 2; e++) for (let f = -1; f < 2; f++) for (let g = -1; g < 2; g++) for (const j of near.get((c[0] + e) + ',' + (c[1] + f) + ',' + (c[2] + g)) || []) if (j > i && N[j].c !== v.c) { const d = dist(v.p, N[j].p); if (d < 11 * MM) L.push([d - .7 * (v.r + N[j].r), i, j]); } });
  L.sort((a, b) => a[0] - b[0]); for (const [d, i, j] of L) if (find(i) !== find(j)) tie(i, j, max(d, 1e-5), true);
  // what is still apart: the shortest gap between two pieces, again and again
  for (let q = 0; q < 200; q++) { const R0 = find(N.reduce((b, v, i) => (dist(v.p, root) < dist(N[b].p, root) ? i : b), 0)), In = [], Out = []; for (let i = 0; i < n; i++) (find(i) === R0 ? In : Out).push(i); if (!Out.length) break; let b = [jump * MM, -1, -1]; for (const i of Out) for (const j of In) { const d = dist(N[i].p, N[j].p); if (d < b[0]) b = [d, i, j]; } if (b[1] < 0) break; tie(b[1], b[2], b[0], b[0] < draw * MM || b[0] > 1e9); }
  const s = N.reduce((b, v, i) => (dist(v.p, root) < dist(N[b].p, root) ? i : b), 0), D = new Float64Array(n).fill(Infinity), P = new Int32Array(n).fill(-1), PD = new Uint8Array(n), todo = new Set([s]); D[s] = 0;
  while (todo.size) { let v = -1; for (const i of todo) if (v < 0 || D[i] < D[v]) v = i; todo.delete(v); for (const [w, l, dr] of A[v]) if (D[v] + l < D[w]) { D[w] = D[v] + l; P[w] = v; PD[w] = dr ? 1 : 0; todo.add(w); } }
  const kids = new Int32Array(n); for (let i = 0; i < n; i++) if (P[i] >= 0) kids[P[i]]++;
  const order = [...Array(n).keys()].filter(i => D[i] < Infinity && !kids[i]).sort((a, b) => D[b] - D[a]), used = new Uint8Array(n), chains = [], long = c => { let l = 0, r = 0; for (let i = 1; i < c.length; i++) l += dist(N[c[i]].p, N[c[i - 1]].p); for (const i of c) r += N[i].r; r /= c.length * MM; return l > (r > 2.2 ? 34 : r > 1.2 ? 20 : 7) * MM; };   // (a stump on a wide vessel is a fault of the tracing, not a branch)
  for (const t of order) { let c = [t], v = t; used[t] = 1; while (P[v] >= 0) { const w = P[v]; if (!PD[v]) { if (c.length > 2 && long(c)) chains.push(c); c = [w]; if (used[w]) { c = []; break; } used[w] = 1; v = w; continue; } c.push(w); v = w; if (used[w]) break; used[w] = 1; } if (c.length > 2 && long(c)) chains.push(c); }
  // each chain evened out, then only the points it needs
  const out = chains.map(c => {
    let p = c.map(i => N[i].p), r = c.map(i => N[i].r); const big = r.reduce((s, x) => s + x, 0) / r.length, times = big > 2.2 * MM ? 30 : big > 1.2 * MM ? 12 : 5;
    for (let k = 0; k < times; k++) { p = p.map((q, i) => (i && i < p.length - 1 ? mix3(q, mul(add(p[i - 1], p[i + 1]), .5), .6) : q)); } for (let k = 0; k < (big > 1.2 * MM ? 40 : 8); k++) r = r.map((x, i) => (r[max(0, i - 1)] + 2 * x + r[min(r.length - 1, i + 1)]) / 4);
    const keep = new Set([0, p.length - 1]), cut = (a, b) => { let w = 0, k = -1; const d = sub(p[b], p[a]), l = dot(d, d) || 1; for (let i = a + 1; i < b; i++) { const t = clamp(dot(sub(p[i], p[a]), d) / l), e = dist(p[i], mad(p[a], d, t)); if (e > w) { w = e; k = i; } } if (w > tol * MM) { keep.add(k); cut(a, k); cut(k, b); } }; cut(0, p.length - 1);
    const K = [...keep].sort((a, b) => a - b); return { p: K.map(i => p[i]), r: K.map(i => r[i]), d: K.map(i => D[c[i]]) };
  });
  const path = from => { let v = N.reduce((b, q, i) => (D[i] < Infinity && dist(q.p, from) < dist(N[b].p, from) ? i : b), s); const c = []; for (; v >= 0; v = P[v]) c.push(v); let p = c.map(i => N[i].p); for (let k = 0; k < 8; k++) p = p.map((q, i) => (i && i < p.length - 1 ? mix3(q, mul(add(p[i - 1], p[i + 1]), .5), .6) : q)); return { p, r: c.map(i => N[i].r), d: c.map(i => D[i]) }; };
  return { path, chains: out, nodes: N.map((v, i) => ({ p: v.p, r: v.r, d: D[i] })).filter(v => v.d < Infinity), far: max(...D.filter(d => d < Infinity)) };
}

export { tree };

// ================================================ when the tracer comes by ==
// One clock from the needle to the bladder, 0 to 1, in the order it is seen in a scan: arm vein, right heart, lungs, left heart, arteries (head and
// kidneys first, feet last), organs, veins back, urine. Every point of a vessel has its place on it (T0); an organ, when it begins to fill
const CLOCK = { arm: [0, .17], lungIn: [.20, .28], lungOut: [.30, .37], art: [.40, .74], vein: [.74, .92] };
const filesOf = (test, L) => L.map(part).filter(p => p.idx.length && test(p));
function vessels() {
  const bad = /coronary|cardiac|septal branch|interventricular|penis|testicular|conus|segmental artery|lingular|marginal vein|vein of left ventricle/i, pv = new Set(ids('pulmonary vein')), pa = new Set([...ids('pulmonary artery'), ...ids('pulmonary trunk')]);
  const art = kept('lines-a', () => lines(filesOf(p => !bad.test(p.name) && !pa.has(p.id), [...new Set([...ids('systemic arterial tree', 'partof'), ...ids('artery')])]), 5)), ven = kept('lines-v', () => lines(filesOf(p => !bad.test(p.name) && !pv.has(p.id), [...new Set([...ids('vein'), ...ids('superior vena cava'), ...ids('inferior vena cava')])]), 6));
  // the files have no artery of the upper arm and none between the two carotids: drawn, the first beside its vein, the second straight on
  const run = n => { const f = new Set(ids(n)); return ven.N.filter(v => f.has(v.file)).sort((a, b) => b.p[1] - a.p[1]); }, tips = (n, s) => { const f = new Set(ids(n)); return art.N.filter(v => f.has(v.file)).sort((a, b) => s * (a.p[1] - b.p[1]))[0]; }; let piece = 9000;
  const put = L => { piece++; const a = art.N.length; L.forEach((v, i) => { art.N.push({ p: v.p, r: v.r, c: piece, to: new Set(), file: 'drawn' }); if (i) art.E.push([a + i - 1, a + i]); }); };
  for (const s of ['left', 'right']) {
    const k = s === 'left' ? 1 : -1, v = [...run(`${s} axillary vein`), ...run(`${s} medial brachial vein`)].map(q => ({ p: add(q.p, [-.003 * k, .002, .006]), r: 2.6 * MM })), a = tips(`${s} subclavian artery`, 1), F0 = new Set(ids(`${s} subclavian artery`)), far = art.N.filter(q => F0.has(q.file)).sort((p, q) => k * (q.p[0] - p.p[0]))[0], end = tips(`${s} radial artery`, -1); put([far, ...v.filter(q => k * q.p[0] > k * far.p[0] + .006 && q.p[1] > end.p[1] + .008), end]);
    for (const [lo, hi] of [[`${s} common carotid artery`, `${s} internal carotid artery`]]) { const A = tips(lo, -1), B = tips(hi, 1); put(Array.from({ length: 9 }, (_, i) => { const u = i / 8, h = u * u * (3 - 2 * u); return { p: [mix(A.p[0], B.p[0], h), mix(A.p[1], B.p[1], u), mix(A.p[2], B.p[2], h) - .004 * sin(PI * u)], r: mix(A.r, B.r, u) }; })); }
  }
  const lungs = kept('lines-p', () => lines([...ids('pulmonary artery'), ...ids('pulmonary trunk')].map(part), 5)), back = kept('lines-q', () => lines(ids('pulmonary vein').map(part), 5));
  const A = tree(art, { root: [.0, .53, .03], draw: 20 }), V = tree(ven, { root: [-.012, .56, .02], draw: 18 }), L = tree(lungs, { root: [.03, .553, .05], draw: 14, tol: .9 }), B = tree(back, { root: [.02, .545, -.005], draw: 14, tol: .9 });
  const T = { art: d => mix(...CLOCK.art, (d / A.far) ** .85), lungIn: d => mix(...CLOCK.lungIn, clamp(d / L.far)), lungOut: d => mix(...CLOCK.lungOut, 1 - clamp(d / B.far)), vein: d => mix(...CLOCK.vein, 1 - clamp(d / V.far)) };
  const out = [], take = (tr, kind, name) => { for (const c of tr.chains) out.push({ kind, p: c.p, r: c.r, t: c.d.map(T[name]) }); };
  // the way of the needle, one run by itself: from the bend of his left arm along the veins to the heart
  { const w = V.path([.243, .306, -.02]), top = w.d[0]; out.push({ kind: 0, p: w.p, r: w.r, t: w.d.map(d => mix(...CLOCK.arm, 1 - d / top)) }); }
  take(V, 4, 'vein'); take(L, 1, 'lungIn'); take(B, 2, 'lungOut'); take(A, 3, 'art');
  const nodes = [...A.nodes.map(v => ({ p: v.p, r: v.r, t: T.art(v.d), k: 3 })), ...V.nodes.map(v => ({ p: v.p, r: v.r, t: T.vein(v.d), k: 4 })), ...L.nodes.map(v => ({ p: v.p, r: v.r, t: T.lungIn(v.d), k: 1 })), ...B.nodes.map(v => ({ p: v.p, r: v.r, t: T.lungOut(v.d), k: 2 }))];
  console.log(['the arm vein', 'lung arteries', 'lung veins', 'arteries', 'veins'].map((n, k) => { const c = out.filter(x => x.kind === k); return `${n}: ${c.length} runs, ${c.reduce((s, x) => s + x.p.length - 1, 0)} pieces`; }).join('; ')); return { chains: out, nodes };
}
export { vessels };

// ================================================================= the organs ==
// Each is melted into one smooth skin from its pieces, painted, given how much tracer it takes (in health, in disease; both 0 to 1, of the brain's
// bark), when it begins to fill, and its shade; then thinned. key: [number, files, how melted, triangles, colour, tracer, in disease, begins, fills how]
const ORGAN = {};   // (filled below: key -> its number)
const TRACER = { brain: 1, heart: .38, thyroid: .42, liver: .54, stomach: .38, spleen: .47, pancreas: .36, kidneys: .68, adrenals: .40, gall: .08, bladder: 1, small: .48, large: .40, gullet: .16, windpipe: .04, vessels: .24, ureters: .96 };   // (after the PET story's numbers, blood 1: brain 4.4, heart 1.8, kidneys 1.6, liver 1.35, spleen 1.1, bowel 1; the scale is not straight; the heart's is its muscle's away from the left chamber, whose wall is LV)
const BRAIN = () => [...parts('brain', 'partof').filter(p => !/ventricle|aqueduct|Habenula|colliculus|Pineal|cinereum|Hypothal|capsule/i.test(p.name)), ...parts('subdivision of superior temporal gyrus'), ...parts('orbital gyrus')];
const HEART = () => ['cavity of left ventricle', 'cavity of right ventricle', 'cavity of right atrium', 'cavity of left atrium', 'wall of left atrium', 'wall of right atrium'].flatMap(n => parts(n, 'partof')).concat(parts('heart', 'partof').filter(p => /coronary|cardiac vein|marginal vein|Coronary sinus/i.test(p.name)));
const GREAT = ['aorta', 'brachiocephalic artery', 'left common carotid artery', 'right common carotid artery', 'left subclavian artery', 'right subclavian artery', 'celiac trunk', 'celiac artery', 'common hepatic artery', 'splenic artery', 'trunk of superior mesenteric artery', 'left renal artery', 'right renal artery', 'left common iliac artery', 'right common iliac artery', 'left external iliac artery', 'right external iliac artery', 'left internal iliac artery', 'right internal iliac artery', 'pulmonary trunk', 'left pulmonary artery', 'right pulmonary artery'];
const GREATV = ['superior vena cava', 'inferior vena cava', 'left brachiocephalic vein', 'right brachiocephalic vein', 'left internal jugular vein', 'right internal jugular vein', 'left common iliac vein', 'right common iliac vein', 'left external iliac vein', 'right external iliac vein', 'hepatic portal vein', 'splenic vein', 'superior mesenteric vein', 'left renal vein', 'right renal vein'];
const some = L => L.flatMap(n => { try { return parts(n); } catch (e) { console.log('  (' + e.message + ')'); return []; } });
// the butterfly gland on the windpipe is not in the files: two lobes and a bridge, 45 mm high
function thyroid() {
  const c = U([0, 1392, 0]), w = part(ids('trachea')[0]), P = []; for (let i = 0; i < w.pos.length; i += 3) if (abs(w.pos[i + 1] - .72) < .012) P.push(F.at(w.pos, i / 3)); const m = mul(P.reduce(add, [0, 0, 0]), 1 / P.length), y = .72, R = max(...P.map(p => hypot(p[0] - m[0], p[2] - m[2]))), n = F.noise3(4);
  const at = (k, a, r, dy) => [m[0] + k * r * sin(a), y + dy, m[2] + r * cos(a)], r0 = R + 2.2 * MM;                       // (a: how far round the windpipe from its front)
  const lobe = k => F.union(.008, ...[[25, 1.98, 1.0, 1.3], [16, 1.86, 2.6, 3.4], [5, 1.70, 5.0, 7.2], [-6, 1.52, 5.4, 7.9], [-15, 1.34, 3.6, 5.4]].map(([dy, a, u, v], i, L) => { if (!i) return null; const [dy0, a0, , v0] = L[i - 1]; return F.roundCone(at(k, a0, r0 + .45 * v0 * MM, dy0 * MM), at(k, a, r0 + .45 * v * MM, dy * MM), v0 * MM, v * MM); }).filter(Boolean));
  const bridge = Array.from({ length: 8 }, (_, i) => mix(-1.36, 1.36, i / 7)), across = bridge.slice(1).map((a, i) => { const q = v => at(1, v, r0 + .9 * MM, (-10 + 2 * abs(v / 1.36)) * MM), w = v => (1.5 + 2.0 * abs(v / 1.36) ** 2) * MM; return F.roundCone(q(bridge[i]), q(a), w(bridge[i]), w(a)); });
  const tube = F.capsule([m[0], y - .06, m[2]], [m[0], y + .06, m[2]], R + .4 * MM);
  const node = F.displace(F.diff(.0015, F.union(.006, lobe(1), lobe(-1), ...across), tube), (x, y, z) => .0006 * n(x * 160, y * 160, z * 160), .0007); return F.surface(node, { cell: .0010 });
}
const F_AX = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
export { TRACER, BRAIN, HEART, GREAT, GREATV, some, thyroid };

// several grids of one box as one: the greater of each place's shares
const over = (A, B) => { for (let i = 0; i < A.g.length; i++) if (B.g[i] > A.g[i]) A.g[i] = B.g[i]; return A; };
const BLADDER = { mid: [0, .043, -.004], r: [.040, .0335, .036] };
// (the bowel makes room for it: what lay in its place is pushed out, the loops next to it are pressed together)
const roomy = m => { for (let i = 0; i < m.pos.length; i += 3) { const d = [0, 1, 2].map(k => (m.pos[i + k] - BLADDER.mid[k]) / (BLADDER.r[k] + .004)), l = len(d); if (l < 1.8 && l > 1e-6) { const w = (1 + (l / 1.8) ** 1.6 * .8) / l; for (let k = 0; k < 3; k++) m.pos[i + k] = BLADDER.mid[k] + d[k] * w * (BLADDER.r[k] + .004); } } return F.normals(m) || m; };
// what a flood from outside cannot reach is filled (the hollows and the pieces inside a brain)
function sealed(G) {
  const { n: [nx, ny, nz], g } = G, Z = nx * ny, out = new Uint8Array(g.length), st = new Int32Array(g.length); let sp = 1; out[0] = 1;
  while (sp) { const q = st[--sp], x = q % nx, y = floor(q / nx) % ny, z = floor(q / Z), go = r => { if (!out[r] && g[r] < .45) { out[r] = 1; st[sp++] = r; } }; if (x) go(q - 1); if (x < nx - 1) go(q + 1); if (y) go(q - nx); if (y < ny - 1) go(q + nx); if (z) go(q - Z); if (z < nz - 1) go(q + Z); }
  for (let q = 0; q < g.length; q++) if (!out[q]) { const x = q % nx, y = floor(q / nx) % ny; if (!(x && out[q - 1]) && !(x < nx - 1 && out[q + 1]) && !(y && out[q - nx]) && !(y < ny - 1 && out[q + nx]) && !out[q - Z] && !out[q + Z]) g[q] = 1; }
  return G;
}
// the same with gaps up to twice `wall` mm shut: a flood that keeps that far off, then creeps on to the wall
function closed(G, wall, creep) {
  const { n: [nx, ny, nz], g } = G, Z = nx * ny, soft = blur(G, wall * MM).g, out = new Uint8Array(g.length), st = new Int32Array(g.length); let sp = 1; out[0] = 1;
  const near = (q, go) => { const x = q % nx, y = floor(q / nx) % ny; if (x) go(q - 1); if (x < nx - 1) go(q + 1); if (y) go(q - nx); if (y < ny - 1) go(q + nx); if (q >= Z) go(q - Z); if (q < g.length - Z) go(q + Z); };
  while (sp) near(st[--sp], r => { if (!out[r] && soft[r] < .06) { out[r] = 1; st[sp++] = r; } });
  let rim = []; for (let q = 0; q < g.length; q++) if (out[q]) { let e = false; near(q, r => { if (!out[r]) e = true; }); if (e) rim.push(q); }
  for (let k = 0; k < round(creep * MM / G.c); k++) { const next = []; for (const q of rim) near(q, r => { if (!out[r] && g[r] < .5) { out[r] = 1; next.push(r); } }); rim = next; }
  for (let q = 0; q < g.length; q++) if (!out[q]) { let e = false; near(q, r => { if (out[r]) e = true; }); if (!e) g[q] = 1; } return G;
}
// the brain as a field, its furrows open; and its bark as a picture of all directions seen from its middle (an octahedron unfolded): each dot
// the bark's normal there, as long as the place is open (short in a furrow)
const BC = [0, .900, -.022], BR = [.082, .086, .104], toOct = v => { const s = abs(v[0]) + abs(v[1]) + abs(v[2]); let x = v[0] / s, y = v[1] / s; if (v[2] < 0) [x, y] = [(1 - abs(y)) * (x >= 0 ? 1 : -1), (1 - abs(x)) * (y >= 0 ? 1 : -1)]; return [x, y]; }, ofOct = (x, y) => { let z = 1 - abs(x) - abs(y); if (z < 0) [x, y] = [(1 - abs(y)) * (x >= 0 ? 1 : -1), (1 - abs(x)) * (y >= 0 ? 1 : -1)]; return norm([x, y, z]); };
const brainGrid = () => { const L = BRAIN(), G = grid(boxOf(L), .8 * MM, 6 * MM); for (const m of L) fill(G, m, 3); return sealed(cap1(G)); };
function bark(size = 640) {
  const G = blur(brainGrid(), .75 * MM), W = blur(G, 3.4 * MM), R = new Float32Array(size * size), data = new Uint8Array(4 * size * size), e = .7 * MM, f = q => sample(G, q);
  for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) {
    const o = ofOct((i + .5) / size * 2 - 1, (j + .5) / size * 2 - 1), d = o.map((v, k) => v * BR[k]), at = t => BC.map((v, k) => v + d[k] * t); let t = 1.35; while (t > .15 && f(at(t)) < .54) t -= .006; let a = t, b = t + .006; for (let k = 0; k < 6; k++) { const m = (a + b) / 2; if (f(at(m)) < .54) b = m; else a = m; }
    const q = at(a), n = norm([0, 1, 2].map(k => { const u = q.slice(), v = q.slice(); u[k] += e; v[k] -= e; return f(v) - f(u); })), open = 1 - smooth(.10, .50, .5 * sample(W, mad(q, n, 1.5 * MM)) + .5 * sample(W, mad(q, n, 4 * MM)) - .06), l = .22 + .78 * open; R[i + size * j] = a; for (let k = 0; k < 3; k++) data[4 * (i + size * j) + k] = round(127.5 + 127.5 * n[k] * l); data[4 * (i + size * j) + 3] = 255;
  }
  return { w: size, h: size, data, R, far: p => { const v = sub(p, BC).map((x, k) => x / BR[k]), l = len(v), [x, y] = toOct(norm(v)), i = clamp(floor((x + 1) / 2 * size), 0, size - 1), j = clamp(floor((y + 1) / 2 * size), 0, size - 1); return l - R[i + size * j]; } };
}
// a grid's skin with its hollows deeper: how a fine blur differs from a wide one, added once more
const sharp = (G, fine, wide, k) => { const a = blur(G, fine * MM), b = blur(G, wide * MM); for (let i = 0; i < a.g.length; i++) a.g[i] += k * (a.g[i] - b.g[i]) * smooth(.02, .25, a.g[i]); return a; };
const probit = p => { const q = min(p, 1 - p), t = sqrt(-2 * Math.log(q)), x = t - (2.515517 + t * (.802853 + t * .010328)) / (1 + t * (1.432788 + t * (.189269 + t * .001308))); return p < .5 ? -x : x; };   // (how far a blurred wall is away, from how much of it is seen there)
const melted = {                                                                        // key -> its smooth skin, fine
brain: () => { const G = brainGrid(), H = blur(G, 7 * MM).g; for (let i = 0; i < H.length; i++) G.g[i] = max(G.g[i], smooth(.72, .84, H[i])); return surf(blur(G, 1 * MM), .56); },   // (its furrows shallower than they are: how deep they look is in the picture of its bark)
  // the file has the heart's hollows and no muscle: each hollow is given its wall (left 10 mm, right 4.5), and the vessels lie on that
  heart: () => { const all = HEART(), box = boxOf(all), c = .8 * MM, S = 5 * MM, G = grid(box, c, 14 * MM), D = new Float32Array(G.g.length).fill(-9), B = grid(box, c, 14 * MM), K = 3.5 * MM; for (const [re, wide] of [[/cavity of left ventricle/i, 10], [/cavity of right ventricle/i, 4.5], [/right atrium/i, 1.2], [/left atrium/i, 1.2]]) { const g = { ...G, g: new Float32Array(G.g.length) }; for (const m of all.filter(p => re.test(p.name))) fill(g, m); const f = blur(cap1(g), S).g; for (let i = 0; i < D.length; i++) { const t = clamp(f[i], 1e-5, .99999), d = S * probit(t) + wide * MM, h = max(K - abs(D[i] - d), 0) / K; D[i] = max(D[i], d) + h * h * K * .25; } }
    for (const m of all.filter(p => /coronary|vein|sinus/i.test(p.name))) fill(B, m); const V = blur(cap1(B), .8 * MM); for (let i = 0; i < D.length; i++) G.g[i] = clamp(.5 + D[i] / (3 * MM)); return surf(over(blur(G, 1 * MM), V)); },
  thyroid, liver: () => melt(parts('liver', 'partof').filter(p => !/vein|artery|duct/i.test(p.name)), { cell: 1.3, soft: 2, iso: .42 }), stomach: () => melt(parts('stomach'), { cell: 1.2, soft: 2.4 }), spleen: () => melt(parts('spleen'), { cell: 1, soft: 1.4 }),
  pancreas: () => melt(ids('pancreas').map(part), { cell: .8, soft: .9 }), kidneys: () => melt(parts('kidney'), { cell: 1, soft: 1.2 }), adrenals: () => melt(parts('adrenal gland'), { cell: .7, soft: .8 }), gall: () => melt(parts('gallbladder'), { cell: .8, soft: 1.2 }), bladder: () => F.surface(F.union(.012, F.ellipsoid(BLADDER.mid, F_AX, BLADDER.r), F.roundCone([0, .030, -.006], [0, .006, -.006], .016, .006)), { cell: .0016 }),   // (the file's is empty, 39 mm high: here it is as full as in most scans, some 130 ml)
  small: () => { const L = parts('small intestine', 'partof'), G = grid(boxOf(L), 1.1 * MM, 8 * MM); for (const m of L) fill(G, m); return roomy(surf(sharp(cap1(G), 1, 4, .5))); }, large: () => { const L = parts('large intestine', 'partof'), G = grid(boxOf(L), 1 * MM, 8 * MM); for (const m of L) fill(G, m); cap1(G); const { n: [nx, ny], o, c } = G; for (let i = 0; i < G.g.length; i++) { const y = o[1] + (floor(i / nx) % ny) * c, z = o[2] + floor(i / (nx * ny)) * c; if (z < -.01) G.g[i] *= smooth(.006, .016, y); } return roomy(surf(sharp(G, .9, 5.5, 1.5))); }, gullet: () => melt(parts('esophagus'), { cell: .9, soft: 1.1 }), windpipe: () => melt([...parts('trachea'), ...parts('bronchus'), ...parts('thyroid cartilage')], { cell: .8, soft: .75 }),
  arteries: () => melt(some(GREAT), { cell: .9, soft: .8 }), veins: () => melt(some(GREATV), { cell: .9, soft: .8 }), ureters: () => melt(parts('ureter'), { cell: .7, soft: .9, iso: .4 }),
};
// [number, triangles, colour in life, tracer, in disease, begins to fill, takes how long]
const T = TRACER, SPEC = {
  brain: [1, 9600, '#b7968a', T.brain, .94, .56, .20], heart: [2, 4600, '#8c3a30', T.heart, .42, .40, .10], thyroid: [3, 420, '#93453a', T.thyroid, .30, .56, .12], liver: [4, 2400, '#743528', T.liver, .40, .58, .18], stomach: [5, 4200, '#b87a69', T.stomach, .88, .62, .16], spleen: [6, 600, '#64303a', T.spleen, .62, .56, .14],
  pancreas: [7, 900, '#b98f68', T.pancreas, .52, .60, .14], kidneys: [8, 1400, '#7f3f2c', T.kidneys, .70, .50, .14], adrenals: [9, 260, '#b8955a', T.adrenals, .5, .58, .12], gall: [10, 260, '#6d7446', T.gall, .1, .7, .2], bladder: [11, 460, '#b79d86', T.bladder, .95, .88, .12], small: [12, 6600, '#b58d80', T.small, .40, .66, .22],
  large: [13, 6000, '#a27c6c', T.large, .36, .70, .22], gullet: [14, 1000, '#a5695a', T.gullet, .2, .62, .2], windpipe: [15, 900, '#c4bcae', T.windpipe, .05, .6, .2], arteries: [16, 2900, '#a54437', T.vessels, .2, 0, .02], veins: [17, 1500, '#5a4a5c', .16, .14, 0, .02], ureters: [18, 300, '#b59a7e', T.ureters, .7, .80, .06],
};
// what a place of an organ takes, times its organ's share, and when it begins to fill: say(k, box)(p) -> [u, t, a (its uneven tone)]
function takes() {
  const V = kept('vessels', vessels), n1 = F.noise3(11), n2 = F.noise3(12), mid = n => { const b = boxOf(parts(n, 'partof')); return mul(add(b[0], b[1]), .5); }, LV = mid('cavity of left ventricle'), RV = mid('cavity of right ventricle'), over1 = sub(LV, RV), tall = boxOf(kept('raw-ureters', melted.ureters));
  const ends = V.nodes.filter(v => v.k === 3), nearest = (p, L) => { let b = 9, w = null; for (const v of L) { const d = abs(v.p[0] - p[0]) > b ? 9 : dist(v.p, p); if (d < b) { b = d; w = v; } } return [b, w]; };
  return (k, box) => {
    const [, , , , , t0, dt] = SPEC[k], time = k === 'arteries' ? V.nodes.filter(v => (v.k === 3 || v.k === 1) && v.r > 1.6 * MM) : k === 'veins' ? V.nodes.filter(v => v.k === 4 && v.r > 1.6 * MM) : null, nearV = time ? null : ends.filter(v => v.p.every((x, i) => x > box[0][i] - .03 && x < box[1][i] + .03));
    return p => {
      const a = .5 * n1(p[0] * 26, p[1] * 26, p[2] * 26) + .5 * n2(p[0] * 70, p[1] * 70, p[2] * 70); let u = 1 + .10 * a, t = t0;
      if (k === 'brain') { const low = smooth(.80, .77, p[1]), back = smooth(-.03, -.07, p[2]) * smooth(.82, .79, p[1]); u = (1 + .05 * a) * mix(1, .80, back) * mix(1, .60, low * (1 - back)); }
      if (k === 'heart') { const w = smooth(.10, .95, dot(sub(p, RV), over1) / dot(over1, over1)) * smooth(LV[1] + .062, LV[1] + .030, p[1]); u = mix(.42, 1.02, w) * (1 + .05 * a); }
      if (k === 'kidneys') { const s = Math.sign(p[0]), hil = [s * .047, s > 0 ? .285 : .262, -.05]; u = .90 + .16 * exp(-((dist(p, hil) / .035) ** 2)) + .06 * a; }
      if (k === 'small') u = .30 + .80 * smooth(-.15, .75, n1(p[0] * 9 + 3, p[1] * 11, p[2] * 9)) + .12 * a; if (k === 'large') u = .28 + .92 * smooth(-.1, .75, n1(p[0] * 7 - 5, p[1] * 7, p[2] * 7)) + .12 * a;
      if (k === 'ureters') { u = mix(.42 + .55 * smooth(-.2, .35, n1(p[0] * 9, p[1] * 17, 3)), 1, smooth(.235, .262, p[1])); t = mix(.74, .88, (tall[1][1] - p[1]) / (tall[1][1] - tall[0][1])); }   // (urine goes down in waves: bright in the pelvis, in stretches below it)
      if (time) t = nearest(p, time)[1].t; else if (nearV.length && k !== 'ureters' && k !== 'bladder') t = t0 + .35 * dt * smooth(0, .05, nearest(p, nearV)[0]);
      return [u, t, a];
    };
  };
}
function organs() {
  const B = bark(), raw = Object.fromEntries(Object.keys(SPEC).map(k => [k, kept('raw-' + k, melted[k])])), n2 = F.noise3(12), say = takes(), cut = {}, done = [];
  for (const [k, [num, tris, col, q, ill]] of Object.entries(SPEC)) {
    const m = F.decimate(raw[k], tris), L = lin(col), n = F.count(m), box = boxOf(m), size = max(...box[1].map((v, i) => v - box[0][i])), reach = { brain: .016, small: .03, large: .03, liver: .05 }[k] || min(.04, size * .3), at = say(k, box);
    F.light(m, { reach, rays: 72, sun: KEY, spread: 16, thick: { brain: .03 }[k] || size * .25, bvh: F.bvh([raw[k]].map(r => (F.tris(r) > 90000 ? F.decimate(r, 60000) : r))) });
    for (let i = 0; i < n; i++) {
      const p = F.at(m.pos, i), [u, t, a] = at(p);
      F.put(m.col, i, L.map((c, j) => c * (1 + (.10 + .05 * j) * a))); m.rough[i] = k === 'brain' ? 1 - smooth(.035, .09, abs(B.far(p))) : .42 + .10 * n2(p[0] * 40, p[1] * 40, p[2] * 40);
      m.kind[4 * i] = num; m.kind[4 * i + 1] = round(255 * clamp(q * u)); m.kind[4 * i + 2] = round(255 * clamp(ill * u)); m.kind[4 * i + 3] = round(250 * clamp(t));
    }
    done.push(m); cut[k] = F.tris(m);
  }
  const brain = done.shift(); brain.kinds = true; const all = F.merge(done); all.kinds = true; console.log('organs:', JSON.stringify(cut), F.tris(all)); return { all, brain };
}
// ============================================================== the uptake ==
// What the scanner sees: every organ that takes the tracer once more, fewer triangles but the fine skin's own normals, drawn see-through (sets/body.js, `seen`).
// aKind: number (as SPEC; 19 the left chamber's wall, 20 marrow), how much it takes in health and in disease, when it fills
const SCAN = { liver: 1900, stomach: 1300, spleen: 600, pancreas: 700, kidneys: 1500, adrenals: 200, bladder: 700, small: 4400, large: 3200, thyroid: 400, gullet: 160, ureters: 1300, arteries: 1200, heart: 1900 };
const MARROW = /vertebra|sacrum|hip bone|sternum|manubrium|femur|humerus|axis|atlas/i;
// the left chamber: its middle, the way it points, where its two ellipsoids sit along that, their half axes (across, along), where the valves cut it off
// the stomach's uptake in its disease: more all over, most in one place of its greater curve
const SICK = [.036, .318, .086], sick = p => .50 + .60 * exp(-((dist(p, SICK) / .026) ** 2));
const LV = { mid: [.0509, .5032, .0238], axis: [.620, -.347, .704], off: -.012, inn: [.0285, .058], out: [.0445, .0745], base: -.036 };
function uptake() {
  const say = takes(), out = [];
  const lay = (m, num, f) => { for (let i = 0; i < F.count(m); i++) { const p = F.at(m.pos, i), [q, ill, t] = f(p, i); F.put(m.col, i, [1, 1, 1]); m.kind[4 * i] = num; m.kind[4 * i + 1] = round(255 * clamp(q)); m.kind[4 * i + 2] = round(255 * clamp(ill)); m.kind[4 * i + 3] = round(250 * clamp(t)); } out.push(m); return m; };
  for (const [k, tris] of Object.entries(SCAN)) { const raw = kept('raw-' + k, melted[k]), m = F.decimate(raw, tris, null, { paint: 0 }), at = say(k, boxOf(m)), [, , , q, ill] = SPEC[k]; F.light(m, { reach: .02, rays: 24, even: 2, bvh: F.bvh([m]) }); lay(m, SPEC[k][0], p => { const [u, t] = at(p); return [q * u, k === 'stomach' ? sick(p) : ill * u, t]; }); }
  // the left chamber's wall: only a hull here; how deep a ray runs in the muscle is worked out in the picture (sets/body.js) from two ellipsoids
  { const X = LV.axis, Y = norm(cross(X, [0, 1, 0])), Z = cross(X, Y), m = F.moved(F.surface(F.ellipsoid([0, 0, 0], F_AX, [1, 1, 1]), { cell: .30 }), p => add(LV.mid, add(mul(X, LV.off + p[0] * LV.out[1] * 1.06), add(mul(Y, p[1] * LV.out[0] * 1.06), mul(Z, p[2] * LV.out[0] * 1.06))))); F.normals(m); if (dot(F.at(m.nrm, 0), sub(F.at(m.pos, 0), LV.mid)) < 0) { for (let t = 0; t < m.idx.length; t += 3) { const q = m.idx[t]; m.idx[t] = m.idx[t + 1]; m.idx[t + 1] = q; } F.normals(m); } lay(m, 19, p => [.92, .60, mix(.40, .50, clamp(dot(sub(p, LV.mid), X) / .1 + .4))]); }
  // marrow: only the thick of the bones, and of the long ones only the upper end
  { const L = ids('bone organ').map(part).filter(p => MARROW.test(p.name)), S = p => /sacrum|hip|femur|humerus/i.test(p.name), a = surf(blur(cap1((() => { const G = grid(boxOf(L.filter(p => !S(p))), 1.3 * MM, 14 * MM); for (const m of L.filter(p => !S(p))) fill(G, m); return G; })()), 1.9 * MM), .60), b = surf(blur(cap1((() => { const G = grid(boxOf(L.filter(S)), 2.2 * MM, 14 * MM); for (const m of L.filter(S)) fill(G, m); return G; })()), 5 * MM), .60), keep = m => F.mesh(m.pos, m.idx.filter((v, i) => { const t = i - i % 3, y = m.pos[3 * m.idx[t] + 1], x = abs(m.pos[3 * m.idx[t]]); return x < .16 ? y > -.075 : y > .50; }));
    for (const [m0, n] of [[a, 3000], [keep(b), 1600]]) { const m = F.decimate(m0, n); lay(m, 20, p => { const x = abs(p[0]), far = x > .16 ? .55 * smooth(.50, .58, p[1]) : x > .085 ? smooth(-.075, -.015, p[1]) : 1; return [.20 * far, .28 * far, .62 + .05 * p[1]]; }); } }
  const all = F.merge(out); all.kinds = true; console.log('uptake:', out.map(m => F.tris(m)).join(' '), F.tris(all)); return all;
}
// What a scanner counts: somewhere in him a tracer atom has gone off, and two gamma rays leave it in opposite directions; each hits a block of the ring, and
// the scanner knows the line. A few hundred such pairs, from where the tracer is, all of them such that both ends meet the ring (sets/body.js). A pair: its two
// ends on the ring (x, y, z times 30000, y as he stands), and where between them it began (of 255), when there is tracer there (of 250)
function counts() {
  const r = rng(77), P = [], T = [], R = RING.in, far = a => abs(Math.atan2(a[0], a[2])) > RING.open + .06 && a[1] > -.97 && a[1] < 1.0;
  const from = { brain: 74, kidneys: 40, bladder: 44, liver: 40, small: 26, large: 22, spleen: 10, stomach: 12, thyroid: 6, arteries: 26 }, say = takes();
  const pairs = (p, t) => { for (let q = 0; q < 60; q++) { const a = (r() - .5) * 1.0, e = (r() - .5) * .5, d = [cos(a) * cos(e), sin(e), sin(a) * cos(e)], A = d[0] * d[0] + d[2] * d[2], B = p[0] * d[0] + p[2] * d[2], D = sqrt(B * B - A * (p[0] * p[0] + p[2] * p[2] - R * R)), t0 = (-B - D) / A, t1 = (-B + D) / A, a0 = mad(p, d, t0), a1 = mad(p, d, t1); if (!far(a0) || !far(a1)) continue; P.push(...[...a0, ...a1].map(v => round(v * 30000))); T.push(round(255 * -t0 / (t1 - t0)), round(250 * clamp(t))); return true; } return false; };
  for (const [k, n] of Object.entries(from)) { const m = kept('raw-' + k, melted[k]), at = say(k, boxOf(m)), N = F.count(m); for (let i = 0; i < n; i++) { const a = F.at(m.pos, floor(r() * N)), b = F.at(m.pos, floor(r() * N)), p = dist(a, b) < .09 ? mix3(a, b, .5) : a, [, t] = at(a); pairs(p, t + .10); } }
  for (let k = 0; k < 26;) { const p = [0, 1, 2].map(i => LV.mid[i] + (r() * 2 - 1) * .08), d = sub(p, LV.mid), a = dot(d, LV.axis), q = len(sub(d, mul(LV.axis, a))), e = ([w, l]) => hypot(q / w, (a - LV.off) / l); if (a > LV.base && e(LV.out) < 1 && e(LV.inn) > 1) { pairs(p, .52); k++; } }
  const n = T.length / 2, by = Array.from({ length: n }, (_, i) => i).sort((a, b) => T[2 * a + 1] - T[2 * b + 1]); console.log('pairs:', n); return { P: Int16Array.from(by.flatMap(i => P.slice(6 * i, 6 * i + 6))), T: Uint8Array.from(by.flatMap(i => [T[2 * i], T[2 * i + 1]])) };
}
export { uptake, counts, LV };
// ============================================= what the X-ray shows: bones and lungs ==
const bonesOf = () => [...ids('bone organ').filter(i => !/ethmoid|vomer|concha|palatine|lacrimal|hyoid/i.test(part(i).name)), ...ids('costal cartilage')].map(part);
// aKind: 1 bone, 2 lung, 3 a rib or the breastbone (which open before the stomach); how much marrow (it takes the tracer: spine, pelvis, breastbone, ribs,
// the heads of thigh and arm); when it fills; how much light the organs throw on it
// the lungs, from the Human Reference Atlas, laid into this chest. The atlas has them as open patches: each lobe is what a flood from outside
// cannot reach through its patches, a little smaller than it is, so that the clefts between the lobes stay. What the heart and the great vessels take, they leave free
function lungs() {
  const L = readGLB(src('body/hra-lung-male-v1.4.glb'), o => /segment|hilum_/i.test(o.node)).map(g => { const pos = new Float64Array(g.pos.length); for (let i = 0; i < pos.length; i += 3) { const p = U([1000 * g.pos[i], 1000 * (g.pos[i + 1] + .790), 1000 * (g.pos[i + 2] + .096)]); pos.set(p, i); } return { pos, idx: g.idx, name: g.node }; });
  const lobe = n => (/hilum/.test(n) ? { upper_L: 1, lower_L: 0, upper_R: 4, middle_R: 2, lower_R: 3 }[n.split('hilum_')[1]] : /left/i.test(n) ? (/basal|left_superior/i.test(n) ? 0 : 1) : /right_(lateral|medial)_broncho/i.test(n) ? 2 : /basal|right_superior/i.test(n) ? 3 : 4), c = 1.6 * MM, G = grid(boxOf(L), c, 12 * MM), { n: [nx, ny, nz], o } = G, Z = nx * ny, all = new Float32Array(G.g.length);
  for (let q = 0; q < 5; q++) {
    const wall = new Uint8Array(all.length); for (const m of L.filter(x => lobe(x.name) === q)) for (let t = 0; t < m.idx.length; t += 3) { const [A, B, C] = [0, 1, 2].map(k => F.at(m.pos, m.idx[t + k])), n = ceil(max(dist(A, B), dist(B, C), dist(C, A)) / (c * .45)) + 1; for (let i = 0; i <= n; i++) for (let j = 0; j <= n - i; j++) { const p = [0, 1, 2].map(k => A[k] + (B[k] - A[k]) * i / n + (C[k] - A[k]) * j / n); wall[round((p[0] - o[0]) / c) + nx * (round((p[1] - o[1]) / c) + ny * round((p[2] - o[2]) / c))] = 1; } }
    const near = (v, go) => { const x = v % nx, y = floor(v / nx) % ny, z = floor(v / Z); if (x) go(v - 1); if (x < nx - 1) go(v + 1); if (y) go(v - nx); if (y < ny - 1) go(v + nx); if (z) go(v - Z); if (z < nz - 1) go(v + Z); }, thick = wall.slice(); let edge = []; for (let v = 0; v < wall.length; v++) if (wall[v]) edge.push(v); for (let k = 0; k < 3; k++) { const next = []; for (const v of edge) near(v, r => { if (!thick[r]) { thick[r] = 1; next.push(r); } }); edge = next; }
    const out = new Uint8Array(all.length), st = [0]; out[0] = 1; const go = r => { if (!out[r] && !thick[r]) { out[r] = 1; st.push(r); } }; while (st.length) near(st.pop(), go);
    let rim = []; for (let v = 0; v < out.length; v++) if (out[v]) { let e = false; near(v, r => { if (!out[r]) e = true; }); if (e) rim.push(v); } for (let k = 0; k < 3; k++) { const next = []; for (const v of rim) near(v, r => { if (!out[r] && !wall[r]) { out[r] = 1; next.push(r); } }); rim = next; }
    const g = blur({ ...G, g: Float32Array.from(out, v => 1 - v) }, 1.7 * MM).g; for (let i = 0; i < all.length; i++) all[i] = max(all[i], clamp((g[i] - .34) * 1.55));
  }
  const H = { ...G, g: new Float32Array(all.length) }; for (const k of ['heart', 'liver', 'stomach', 'spleen', 'arteries']) fill(H, kept('raw-' + k, melted[k]), 1); const h = blur(cap1(H), 2.2 * MM).g; for (let i = 0; i < all.length; i++) all[i] = clamp(all[i] - 1.7 * max(0, h[i] - .10)); return surf(blur({ ...G, g: all }, 2 * MM), .46);
}
function shade(total = 29500) {
  const all0 = bonesOf(), skull = p => /frontal bone|parietal bone|occipital bone|temporal bone|sphenoid|maxilla|zygomatic|nasal bone|mandible|tooth|incisor|canine|molar/i.test(p.name), front = p => /sternum|manubrium|xiphoid|costal cartilage/i.test(p.name), spine = p => /vertebra|sacrum|coccy|atlas|axis/i.test(p.name), B = [{ name: 'skull', ...(() => { const L = [...all0.filter(skull), ...ids('tooth').map(part)], G = grid(boxOf(L), 1.3 * MM, 14 * MM); for (const m of L) fill(G, m); fill(G, F.decimate(kept('raw-brain', melted.brain), 30000)); return surf(blur(closed(cap1(G), 5, 9), 2.3 * MM), .44); })() }, { name: 'vertebra (all, with the discs between them)', ...melt([...all0.filter(spine), ...ids('intervertebral disk').map(part)], { cell: 1.2, soft: 2.7, iso: .38 }) }, { name: 'breastbone, sternum and rib cartilage', ...melt(all0.filter(front), { cell: 1, soft: 1.7, iso: .42 }) }, ...all0.filter(p => !skull(p) && !spine(p) && !front(p)).map(p => { const b = boxOf([p]), s = max(...b[1].map((v, i) => v - b[0][i])) / MM; return { name: p.name, ...melt([p], { cell: s > 150 ? 1.6 : s > 60 ? 1.1 : .8, soft: s > 150 ? 2 : s > 60 ? 1.4 : 1 }) }; })];
  const area = m => { let s = 0; for (let t = 0; t < m.idx.length; t += 3) s += len(cross(sub(F.at(m.pos, m.idx[t + 1]), F.at(m.pos, m.idx[t])), sub(F.at(m.pos, m.idx[t + 2]), F.at(m.pos, m.idx[t])))) / 2; return s; }, A = B.map(m => area(m) ** .6 * (m.name === 'skull' ? 5 : /vertebra/.test(m.name) ? 4 : /scapula|clavicle|breastbone/i.test(m.name) ? 2.3 : /\brib\b/i.test(m.name) ? 1.25 : 1)), sum = A.reduce((s, x) => s + x, 0), out = [];
  B.forEach((p, q) => {
    const m = p, d = F.decimate(m, max(52, round(total * A[q] / sum))), n = F.count(d), name = p.name, mar = /vertebra|sacrum|atlas|axis/i.test(name) ? 1 : /hip bone|ilium|sternum|manubrium|xiphoid/i.test(name) ? .8 : /\brib\b/i.test(name) ? .42 : /femur|humerus/i.test(name) ? .5 : /scapula|clavicle/i.test(name) ? .35 : 0, b = boxOf(d);
    for (let i = 0; i < n; i++) { const y = d.pos[3 * i + 1], long = /femur|humerus/i.test(name) ? smooth(b[1][1] - .075, b[1][1] - .02, y) : 1; F.put(d.col, i, lin('#cfd6dc')); d.rough[i] = .5; d.kind[4 * i] = /\brib\b|sternum|manubrium|xiphoid|cartilage/i.test(name) ? 3 : 1; d.kind[4 * i + 1] = round(255 * mar * long); d.kind[4 * i + 2] = round(250 * .62); }
    out.push(d);
  });
  console.log('skull and spine', F.tris(out[0]), F.tris(out[1])); console.log(`${B.length} bones, ${out.reduce((s, m) => s + F.tris(m), 0)} triangles`);
  const m = F.decimate(kept('raw-lungs', lungs), 2800); F.normals(m);
  for (let i = 0; i < F.count(m); i++) { F.put(m.col, i, lin('#a9b7c9')); m.kind[4 * i] = 2; m.kind[4 * i + 1] = 12; m.kind[4 * i + 2] = 95; } out.push(m);
  // the diaphragm's dome, a thin sheet on which the lungs and the heart rest
  { const d = F.decimate(surf(blur(cap1(fill(grid(boxOf(parts('diaphragm')), 1.6 * MM, 8 * MM), whole(parts('diaphragm')))), 1.8 * MM), .30), 1000); F.normals(d); for (let i = 0; i < F.count(d); i++) { F.put(d.col, i, lin('#a9b7c9')); d.kind[4 * i] = 4; d.kind[4 * i + 1] = 0; d.kind[4 * i + 2] = 200; } out.push(d); }
  const core = F.merge(out.splice(0, 2)), all = F.merge(out.splice(-2)), ribs = F.merge(out); all.kinds = core.kinds = ribs.kinds = true;
  // skull and spine, and the other bones, each with their triangles from the front backwards: drawn with depth, only the nearest wall of them is seen
  for (const m of [core, ribs]) { const T = []; for (let t = 0; t < m.idx.length; t += 3) T.push([m.idx[t], m.idx[t + 1], m.idx[t + 2]]); const z = t => m.pos[3 * t[0] + 2] + m.pos[3 * t[1] + 2] + m.pos[3 * t[2] + 2]; T.sort((a, b) => z(b) - z(a)); m.idx = Uint32Array.from(T.flat()); } return { all, core, ribs, lung: { pos: m.pos, nrm: m.nrm, idx: m.idx } };
}
// ============================================================ the stomach, open ==
// Its front half a lid, slit along its length, whose two sides draw back to the rim; its back half a bowl with folds, the gullet's mouth and the
// ring of the pylorus; between them the cut wall, which the camera goes into: at NEAR times his size one millimetre and a half of wall is the
// piece of wall with which the set tissue begins, and shows the very same picture (models/tissue.mjs, front)
const OPEN = { z: .072, near: 250, foot: -.58, sub: -.262, thin: -.075, top: .62, wide: .80, lining: .30, box: [-.045, .285, .185, .170] };
const MOUTHS = [{ a: [.036, .388, .032], b: [.012, .409, .010], r: .0050, big: .0088, thick: .0036 }, { a: [-.016, .3352, .0560], b: [-.044, .3300, .0380], r: .0040, big: .0088, thick: .0048 }];   // the gullet's and the pylorus's: from within outwards, half width, their rings
// folds as they grow: noise drawn out along the way they run and set against its neighbours across it, again and again (as finger prints are
// made: ridges that branch and join and never cross). P: places, dir: the way at each, L: from ridge to ridge
function ridges(P, dir, nrm, L, times = 11, seed = 3) {
  const n = P.length / 3, few = max(1, round(n / 26000)), R = 1.55 * L, C = R / 2, key = (x, y, z) => (x + 512) + 1024 * ((y + 512) + 1024 * (z + 512)), cell = new Map(), at = i => [0, 1, 2].map(k => floor(P[3 * i + k] / C)); for (let i = 0; i < n; i += few) { const k = key(...at(i)); if (!cell.has(k)) cell.set(k, []); cell.get(k).push(i); }
  const near = (i, on) => { const [a, b, c] = at(i), d = F.at(dir, i), N = F.at(nrm, i), s = cross(N, d); for (let x = -2; x <= 2; x++) for (let y = -2; y <= 2; y++) for (let z = -2; z <= 2; z++) for (const j of cell.get(key(a + x, b + y, c + z)) || []) { const ex = P[3 * j] - P[3 * i], ey = P[3 * j + 1] - P[3 * i + 1], ez = P[3 * j + 2] - P[3 * i + 2], q = ex * ex + ey * ey + ez * ez; if (q > R * R || nrm[3 * j] * N[0] + nrm[3 * j + 1] * N[1] + nrm[3 * j + 2] * N[2] < .1) continue; const u = ex * d[0] + ey * d[1] + ez * d[2], v = ex * s[0] + ey * s[1] + ez * s[2], w = exp(-(u * u) / (2 * (.80 * L) ** 2) - (v * v) / (2 * (.40 * L) ** 2)) * cos(2 * PI * v / L); if (abs(w) > .015) on(j, w); } };
  const r = rng(seed), all = []; for (let i = 0; i < n; i += few) { const J = [], W = []; near(i, (j, w) => { J.push(j / few); W.push(w); }); all.push([Uint32Array.from(J), Float32Array.from(W)]); }
  let f = Float32Array.from(all, () => r() * 2 - 1); for (let q = 0; q < times; q++) f = Float32Array.from(all, ([J, W]) => { let s = 0, w = 0; for (let k = 0; k < J.length; k++) { s += W[k] * f[J[k]]; w += abs(W[k]); } return Math.tanh(4.5 * s / (w || 1)); });
  const out = new Float32Array(n); for (let i = 0; i < n; i++) { let s = 0, w = 0; near(i, (j, k) => { s += k * f[j / few]; w += abs(k); }); out[i] = Math.tanh(4.5 * s / (w || 1)); } return out;
}
function stomach() {
  const G = grid(boxOf(parts('stomach')), .8 * MM, 9 * MM); for (const m of parts('stomach')) fill(G, m); const O = blur(cap1(G), 2.4 * MM), { n: [nx, ny, nz], o, c } = O, Z = nx * ny, k = 1 / OPEN.near, INF = 1e9, oz = OPEN.z, wall = (OPEN.lining - OPEN.foot) * k;
  // how far inside a place is (exact between cells, then smoothed)
  const D = new Float32Array(O.g.length); for (let i = 0; i < D.length; i++) D[i] = O.g[i] < .5 ? 0 : INF; const line = (len, step, s0) => { const f = new Float64Array(len), v = new Int32Array(len), z = new Float64Array(len + 1); for (let q = 0; q < len; q++) f[q] = D[s0 + q * step]; let e = 0; v[0] = 0; z[0] = -INF; z[1] = INF; for (let q = 1; q < len; q++) { let s; for (;;) { s = ((f[q] + q * q) - (f[v[e]] + v[e] * v[e])) / (2 * q - 2 * v[e]); if (s <= z[e] && e > 0) e--; else break; } if (s > z[e]) e++; else e = 0; v[e] = q; z[e] = s; z[e + 1] = INF; } e = 0; for (let q = 0; q < len; q++) { while (z[e + 1] < q) e++; D[s0 + q * step] = (q - v[e]) ** 2 + f[v[e]]; } };
  for (let z = 0; z < nz; z++) for (let y = 0; y < ny; y++) line(nx, 1, nx * (y + ny * z)); for (let z = 0; z < nz; z++) for (let x = 0; x < nx; x++) line(ny, nx, x + Z * z); for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) line(nz, Z, x + nx * y);
  const far = { ...O, g: D.map((v, i) => (O.g[i] < .5 ? 0 : (sqrt(v) - .5) * c)) }, S = blur(far, .9 * MM);
  // the cut: the outline at the plane, from its lowest place (where we go in) round
  const outline = (at, x, y, h = 6e-4) => { const C = []; while (at(x, y) < .5 && y < .45) y += 1e-5; let dx = 1, dy = 0; for (let i = 0; i < 4000; i++) { C.push([x, y]); let gx = at(x + 5e-4, y) - at(x - 5e-4, y), gy = at(x, y + 5e-4) - at(x, y - 5e-4); const l = hypot(gx, gy); gx /= l; gy /= l; dx = gy; dy = -gx; x += dx * h; y += dy * h; for (let q = 0; q < 4; q++) { const e = (at(x, y) - .5) / l * 1e-3; x -= gx * e; y -= gy * e; } if (i > 20 && hypot(x - C[0][0], y - C[0][1]) < h * .8) break; } return C; };
  const at = (x, y) => sample(O, [x, y, oz]), C = outline(at, .034, .30);
  let low = C.reduce((b, q, i) => (q[1] < C[b][1] ? i : b), 0); for (let i = 0; i < C.length; i++) if (abs(C[i][1] - C[low][1]) < 4e-5 && abs(C[i][0] - .033) < abs(C[low][0] - .033)) low = i; const ring = [...C.slice(low), ...C.slice(0, low)], P = [ring[0][0], ring[0][1] - OPEN.foot * k, oz];
  // the hollow within the wall, with the two ways out of it, each in a thick puckered ring
  const seg = (p, a, b) => { const d = sub(b, a), t = clamp(dot(sub(p, a), d) / dot(d, d)); return [dist(p, mad(a, d, t)), t]; }, smax = (a, b, r) => { const h = max(r - abs(a - b), 0) / r; return max(a, b) + h * h * r * .25; }, bare = new Float32Array(S.g.length), hole = { ...S, g: S.g.map((v, q) => {
    const i = q % nx, j = floor(q / nx) % ny, p = [o[0] + i * c, o[1] + j * c, o[2] + floor(q / Z) * c]; let l = v - wall;
    for (const m of MOUTHS) { const ax = norm(sub(m.b, m.a)), e = sub(p, m.a), l0 = len(sub(m.b, m.a)), t = dot(e, ax) - .42 * l0, w = sub(e, mul(ax, dot(e, ax))), rad = len(w); if (rad > .03 || abs(t) > .03) continue; const X = norm(cross(ax, [0, 1, .3])), Y = cross(ax, X), a = Math.atan2(dot(w, Y), dot(w, X)), pucker = .5 + .5 * cos(6 * a + .8 * sin(2 * a)); l = -smax(-l, -(hypot(rad - m.big, t * 1.15) - m.thick * (1 + .16 * pucker)), .004); const [d] = seg(p, m.a, m.b); l = smax(l, (m.r * (1 - .28 * pucker) - d), .0025); }
    bare[q] = l; return clamp(.5 + l / (4 * MM)); }) };
  const inner = surf(blur(hole, .55 * MM)), nI = F.count(inner), outer = surf(O);
  // the folds: they run from the dome to the outlet, highest along the greater curve, lower towards the outlet; none just where we go in
  const ax = [[.066, .428, .008], [.072, .385, .040], [.062, .340, .062], [.018, .327, .072], [-.030, .334, .050]], cum = [0]; for (let i = 1; i < ax.length; i++) cum.push(cum[i - 1] + dist(ax[i], ax[i - 1])); const axis = p => { let T0 = [0, 0, 0], w = 0, t = 0; for (let i = 1; i < ax.length; i++) { const [d, u] = seg(p, ax[i - 1], ax[i]), q = exp(-((d / .022) ** 2)) + 1e-9; T0 = add(T0, mul(norm(sub(ax[i], ax[i - 1])), q)); t += q * (cum[i - 1] + u * (cum[i] - cum[i - 1])); w += q; } return [norm(T0), t / w / cum[4]]; };
  const dirs = new Float32Array(3 * nI), n3 = F.noise3(33), n2 = F.noise3(32), n4 = F.noise3(41), n5 = F.noise3(42); for (let i = 0; i < nI; i++) { const p = F.at(inner.pos, i), N = F.at(inner.nrm, i); let [d] = axis(p); d = add(d, mul(cross(N, d), 1.0 * n3(p[0] * 34, p[1] * 34, p[2] * 34))); for (const m of MOUTHS) { const e = sub(m.a, p), q = exp(-((len(e) / .020) ** 2)); d = add(mul(d, 1 - q), mul(norm(e), q)); } d = sub(d, mul(N, dot(d, N))); F.put(dirs, i, norm(d)); }
  // two sets of them, a narrow and a wide one, each where a slow noise says so: where one gives way to the other they fork and run together. A fold is a height over
  // the wall, thick and round on top, and the clefts between are narrow
  const fa = ridges(inner.pos, dirs, inner.nrm, .0104, 7, 3), fb = ridges(inner.pos, dirs, inner.nrm, .0150, 7, 5), H = new Float32Array(nI);
  for (let i = 0; i < nI; i++) { const p = F.at(inner.pos, i), [, t] = axis(p), k = smooth(-.18, .18, n4(p[0] * 26 + 7, p[1] * 26, p[2] * 26)), f = Math.tanh(1.5 * mix(fa[i], fb[i], k)); let m = 1; for (const q of MOUTHS) m *= smooth(.010, .022, dist(p, q.a)); const dent = 1 - .16 * smooth(.1, .6, n5(p[0] * 190, p[1] * 190, p[2] * 190)); H[i] = (.0050 + .0012 * k) * smooth(-.86, .55, f) ** .85 * (.78 + .46 * n2(p[0] * 24, p[1] * 24, p[2] * 24)) * dent * mix(1, .55, smooth(.62, .95, t)) * m * (1 - exp(-((dist(p, P) / .0105) ** 4))); }
  F.smoothed(inner, [H], 4);
  // the height as a field: a place in the hollow asks the wall under it. So folds meet in a cleft and never pass through one another
  const rugae = (() => { const C2 = .0014, cell = new Map(), key = (x, y, z) => floor(x / C2) + 4096 * (floor(y / C2) + 4096 * floor(z / C2)); for (let i = 0; i < nI; i++) { const k = key(inner.pos[3 * i], inner.pos[3 * i + 1], inner.pos[3 * i + 2]); if (!cell.has(k)) cell.set(k, []); cell.get(k).push(i); }
    const g = new Float32Array(hole.g.length); for (let q = 0; q < g.length; q++) { const l = bare[q]; if (l <= -.003 || l > .012) { g[q] = hole.g[q]; continue; } const i = q % nx, j = floor(q / nx) % ny, z = floor(q / Z); if (!i || !j || !z || i === nx - 1 || j === ny - 1 || z === nz - 1) { g[q] = hole.g[q]; continue; }
      const G3 = norm([1, nx, Z].map(st => S.g[q + st] - S.g[q - st])), p = [o[0] + i * c, o[1] + j * c, o[2] + z * c], w = mad(p, G3, -l); let h = 0, a = 0; for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let u = -1; u <= 1; u++) for (const v of cell.get(key(w[0] + x * C2, w[1] + y * C2, w[2] + u * C2)) || []) { const e = exp(-((dist(w, F.at(inner.pos, v)) / .0010) ** 2)); h += e * H[v]; a += e; } h = a > 1e-6 ? h / a : 0; h += .00035 * n5(p[0] * 330, p[1] * 330, p[2] * 330) * smooth(0, .002, h);
      g[q] = clamp(.5 + (l - h) / (4 * MM)); } return surf(blur({ ...hole, g }, .75 * MM)); })(), nR = F.count(rugae); console.log('the folded lining:', nR);
  // one side of a surface, cut clean at the plane; and where the cut runs
  const half = (m, side, flip) => { const p = Array.from(m.pos), I = [], ix = new Map(), n = m.pos.length / 3, d = i => side * (p[3 * i + 2] - oz), x = (a, b) => { const k = min(a, b) * n + max(a, b); if (!ix.has(k)) { const u = d(a) / (d(a) - d(b)); ix.set(k, p.length / 3); p.push(mix(p[3 * a], p[3 * b], u), mix(p[3 * a + 1], p[3 * b + 1], u), oz); } return ix.get(k); }, tri = (...v) => I.push(...(flip ? [v[0], v[2], v[1]] : v)); for (let t = 0; t < m.idx.length; t += 3) { const v = [m.idx[t], m.idx[t + 1], m.idx[t + 2]], on = v.map(i => d(i) > 0), k = on.filter(Boolean).length; if (k === 3) tri(...v); else if (k) { const j = k === 1 ? on.indexOf(true) : on.indexOf(false), a = v[j], b = v[(j + 1) % 3], e = v[(j + 2) % 3]; if (k === 1) tri(a, x(a, b), x(a, e)); else { tri(x(a, b), b, e); tri(x(a, b), e, x(a, e)); } } } return F.weld(F.mesh(Float64Array.from(p), I), { angle: 180 }); };
  const section = m => { const S2 = [], d = i => m.pos[3 * i + 2] - oz; for (let t = 0; t < m.idx.length; t += 3) { const v = [m.idx[t], m.idx[t + 1], m.idx[t + 2]], q = []; for (let k = 0; k < 3; k++) { const a = v[k], b = v[(k + 1) % 3]; if (d(a) > 0 !== d(b) > 0) { const u = d(a) / (d(a) - d(b)); q.push([mix(m.pos[3 * a], m.pos[3 * b], u), mix(m.pos[3 * a + 1], m.pos[3 * b + 1], u)]); } } if (q.length === 2) S2.push(q); } return S2; };
  const foldAt = (() => { const S2 = section(rugae); return (p, n) => { let best = .012; for (const [a, b] of S2) { if (abs(a[0] - p[0]) > .02 || abs(a[1] - p[1]) > .02) continue; const ex = b[0] - a[0], ey = b[1] - a[1], q = n[0] * ey - n[1] * ex; if (abs(q) < 1e-12) continue; const wx = a[0] - p[0], wy = a[1] - p[1], t = (wx * ey - wy * ex) / q, u = (wx * n[1] - wy * n[0]) / q; if (u >= -1e-3 && u <= 1.001 && t > -.004 && t < best) best = t; } return best < .012 ? best : 0; }; })();
  const rimW = p => 1 + 3 * exp(-(((p[2] - oz) / .004) ** 2)) + 14 * exp(-(((p[2] - oz) / .0008) ** 2)), nearP = p => rimW(p) * (1 + 4 * exp(-((dist(p, P) / .02) ** 2))), bowl = F.decimate(half(rugae, -1, true), 20000, nearP, { paint: 0 });
  // its normals are those of the fine surface, evened out: so the folds stay smooth where the triangles are few
  { const G0 = .0011, cell = new Map(), key = (x, y, z) => floor(x / G0) + 4096 * (floor(y / G0) + 4096 * floor(z / G0)); for (let i = 0; i < nR; i++) { const k = key(...F.at(rugae.pos, i)); if (!cell.has(k)) cell.set(k, []); cell.get(k).push(i); } F.normals(bowl); for (let i = 0; i < F.count(bowl); i++) { const p = F.at(bowl.pos, i); let N = [0, 0, 0]; for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) for (const j of cell.get(key(p[0] + x * G0, p[1] + y * G0, p[2] + z * G0)) || []) { const w = exp(-((dist(p, F.at(rugae.pos, j)) / .0009) ** 2)); N = mad(N, F.at(rugae.nrm, j), -w); } if (len(N) > 1e-6) F.put(bowl.nrm, i, norm(N)); } }
  F.light(bowl, { reach: .030, rays: 128, sun: KEY, spread: 18, thick: .004, bvh: F.bvh([bowl]) });
  for (let i = 0; i < F.count(bowl); i++) { const p = F.at(bowl.pos, i), a = n4(p[0] * 60, p[1] * 60, p[2] * 60), h = clamp((sample(S, p) - wall) / .0055), e = .5 + .5 * n5(p[0] * 420, p[1] * 420, p[2] * 420), deep = max(...MOUTHS.map(m => { const [d, t] = seg(p, m.a, m.b); return (1 - smooth(.004, .010, d)) * smooth(.1, .8, t); })); F.put(bowl.col, i, mul(lin('#431d16').map((v, j) => mix(v, lin('#d08674')[j], smooth(.02, .85, h))), (.90 + .16 * a + .10 * e) * (1 - .75 * deep))); bowl.rough[i] = .44 + .10 * a; bowl.kind[4 * i] = 1; }
  // what lies along the two curves outside, where he is widest as we see him: fat in lobes, an artery and a vein within it
  const flat = { g: new Float32Array(Z), z: new Float32Array(Z) }; for (let q = 0; q < Z; q++) { let m = 0, w = 0, e = 0; for (let z = 0; z < nz; z++) { const v = O.g[q + Z * z]; m = max(m, v); if (v > .5) { w++; e += o[2] + z * c; } } flat.g[q] = m; flat.z[q] = w ? e / w : 0; }
  const flatAt = (x, y) => { const a = clamp((x - o[0]) / c, 0, nx - 1.01), b = clamp((y - o[1]) / c, 0, ny - 1.01), i = floor(a), j = floor(b), u = a - i, v = b - j, q = i + nx * j; return mix(mix(flat.g[q], flat.g[q + 1], u), mix(flat.g[q + nx], flat.g[q + nx + 1], u), v); }, edge0 = outline(flatAt, .030, .29), L0 = edge0.length, near0 = p => edge0.reduce((b, q, i) => (hypot(q[0] - p[0], q[1] - p[1]) < hypot(edge0[b][0] - p[0], edge0[b][1] - p[1]) ? i : b), 0), iOut = near0([-.031, .329]), iIn = near0([.011, .400]), iTop = near0([.052, .434]);
  const inwards = i => { const a = edge0[(i - 4 + L0) % L0], b = edge0[(i + 4) % L0], t = norm([b[0] - a[0], b[1] - a[1], 0]), q = [-t[1], t[0]]; return flatAt(edge0[i][0] + q[0] * .002, edge0[i][1] + q[1] * .002) > .5 ? q : [-q[0], -q[1]]; }, zOf = edge0.map((p, i) => { const q = inwards(i), x = p[0] + .004 * q[0], y = p[1] + .004 * q[1]; return flat.z[round((x - o[0]) / c) + nx * round((y - o[1]) / c)]; }); for (let k = 0; k < 60; k++) for (let i = 0; i < L0; i++) zOf[i] = (zOf[(i + L0 - 1) % L0] + zOf[i] + zOf[(i + 1) % L0]) / 3;
  const run = (a, b) => { const l = []; const d = ((b - a) % L0 + L0) % L0 < L0 / 2 ? 1 : -1; for (let i = a; i !== b; i = (i + d + L0) % L0) l.push(i); return l; }, lower = near0([.030, .302]), great = [...run(iOut, lower), ...run(lower, near0([.122, .375])), ...run(near0([.122, .375]), iTop)], less = run(iIn, iOut), spot = (i, d, z) => { const q = inwards(i), h = min(min(zOf[i], oz - .009) + z, oz - .0042); let e = 0; while (e < .03 && sample(O, [edge0[i][0] + q[0] * e, edge0[i][1] + q[1] * e, h]) < .5) e += .0004; return [edge0[i][0] + q[0] * (e - d), edge0[i][1] + q[1] * (e - d), h]; }, r = rng(61), trim = [];
  // the fat is one lobed fringe, thick and thin, that sits in the wall; the artery and the vein lie half in it, winding, and give branches to the wall (the
  // coat's painted ones go on from there: outside())
  const starts = [], lump = (x, y, z) => 1 - 2 * abs(n4(x * 165, y * 165, z * 165)), thick = (l, j) => { const R = l === great ? .0052 : .0042, e = min(j, l.length - 1 - j); return R * (.30 + .70 * smooth(-.38, .40, n4(j * .021, 5, R * 900))) * smooth(0, 26, e) * (1 - .75 * exp(-((dist([edge0[l[j]][0], edge0[l[j]][1], oz], P) / .020) ** 4))); }, middle = (l, j) => { const s = thick(l, j), p = spot(l[j], .62 * s, .003 * n4(j * .04, 8, 2)); p[2] = min(p[2], oz - 1.12 * s - .0016); return p; };
  { const fat = []; for (const l of [great, less]) for (let j = 0; j < l.length; j += 3) { const s = thick(l, j); if (s < .0011) continue; const p = middle(l, j), a = r() * 6.3, e = .22 * s; fat.push(F.ellipsoid([p[0] + e * (r() * 2 - 1), p[1] + e * (r() * 2 - 1), p[2] + e * (r() * 2 - 1.4)], [[cos(a), sin(a), 0], [-sin(a), cos(a), 0], [0, 0, 1]], [s * (.9 + .3 * r()), s * (.72 + .2 * r()), s * (.85 + .2 * r())])); }
    const m = F.decimate(F.surface(F.displace(F.union(.0022, ...fat), (x, y, z) => -.00062 * lump(x, y, z) - .00016 * n5(x * 430, y * 430, z * 430), .0010), { cell: .0008, lip: 2 }), 5200); F.normals(m); const hi = lin('#dfc596'), lo = lin('#b27a4e'); for (let i = 0; i < F.count(m); i++) { const p = F.at(m.pos, i), a = n4(p[0] * 60, p[1] * 60, p[2] * 60), k = smooth(.05, .85, lump(...p)); F.put(m.col, i, mul(lo.map((v, j) => mix(v, hi[j], k)), .92 + .16 * a)); m.rough[i] = .50; m.kind[4 * i] = 2; } trim.push(m);
    const ven = lin('#7a5b6c'), art = lin('#a83e30'), tubeOf = (Q, w0, w1, col, rows, sides, kn) => { const m = F.sweep(Q, { sides, section: t => mix(w0, w1, t) * (.90 + .25 * n4(t * rows * .21, kn, 2)), rows }); for (let i = 0; i < F.count(m); i++) { const p = F.at(m.pos, i); F.put(m.col, i, mul(col, .9 + .3 * n5(p[0] * 260, p[1] * 260, p[2] * 260))); m.rough[i] = .42; m.kind[4 * i] = 2; } trim.push(m); };
    const on = (l, j, lean, w) => { const s = max(thick(l, j), .0014), q = inwards(l[j]), c4 = middle(l, j), a = lean + .38 * n4(j * .055, 3 + lean, 6), R = s * .86 + .1 * w, p = [c4[0] - q[0] * R * cos(a), c4[1] - q[1] * R * cos(a), c4[2] + R * sin(a)]; p[2] = min(p[2], oz - w - .0005); return p; };
    for (const [lean, w, col, kn] of [[1.02, .00098, art, 1], [1.95, .00125, ven, 2]]) for (const l of [great, less]) { const Q = []; for (let j = 5; j < l.length - 5; j += 4) Q.push(on(l, j, lean, w)); for (let q = 0; q < 2; q++) for (let i = 1; i < Q.length - 1; i++) Q[i] = mix3(Q[i], mul(add(Q[i - 1], Q[i + 1]), .5), .5); tubeOf(Q, w * (l === great ? 1 : .85), w * .5, col, l === great ? 120 : 46, 6, kn); }
    // the branches: from the trunk over the fat's flank onto the wall, as far as the wall is seen before the cut
    const top = (x, y) => { let z = oz + .0015; while (z > oz - .09 && sample(O, [x, y, z]) < .5) z -= .0004; return z; };
    const branch = (from, x, y, g, w, col, n, kn, deep) => { const Q = from ? [from] : []; let p = [x, y]; for (let e = 0; e < n; e++) { p = [p[0] + cos(g) * .0010, p[1] + sin(g) * .0010]; g += .30 * n4(p[0] * 170, p[1] * 170, 4 + kn); const z = top(p[0], p[1]); if (z < oz - .06 || z > oz - .0006) { if (Q.length > 2) break; else continue; } Q.push([p[0], p[1], z - .15 * w]); if (!deep && e > 3 && r() < .22) branch(null, p[0], p[1], g + (r() < .5 ? -1 : 1) * (.5 + .5 * r()), w * .6, col, 4 + floor(5 * r()), kn + 9, 1); } if (Q.length > 3) tubeOf(Q, w, w * .30, col, min(14, Q.length), 5, kn); };
    for (const l of [great, less]) for (let j = 12, k = 0; j < l.length - 8; j += round((l === great ? 12 : 10) + 24 * r() ** 1.6), k++) { const i = l[j], q = inwards(i), a = Math.atan2(q[1], q[0]) + 1.3 * (r() - .5); starts.push([i, a]); for (const [lean, w, col, sh] of [[1.02, .00056 + .0002 * r(), art, 0], [1.95, .00074, ven, (r() < .5 ? -1 : 1) * (.0016 + .0014 * r())]]) { if (sh && r() < .45) continue; branch(on(l, j, lean, w), edge0[i][0] + .4 * w * q[0] - sh * sin(a), edge0[i][1] + .4 * w * q[1] + sh * cos(a), a, w, col, 6 + floor(12 * r()), k + (sh ? 40 : 0), 0); } } }
  const edge = F.merge(trim); F.light(edge, { reach: .012, rays: 64, sun: KEY, spread: 16, bvh: F.bvh([edge, F.decimate(outer, 4000)]) }); // its outside behind the cut, and the first of the gut beyond the pylorus
  const D0 = lines(parts('small intestine', 'partof').filter(p => /duoden/i.test(p.name)), 8).N.map(n => n.p).filter(p => p[1] > .300).sort((p, q) => q[1] - p[1]), tube = F.sweep([[-.0290, .3342, .0498], [-.0335, .3338, .0462], ...D0.filter((p, i) => i % 3 === 0).slice(0, 5)], { sides: 20, section: t => .0118 + .0030 * smooth(0, .08, t) - .0028 * smooth(.08, .34, t) + .0006 * sin(t * 40), taper: .001, rows: 24 }), back = F.merge([F.decimate(half(outer, -1), 3400, rimW), tube]); F.normals(back); F.light(back, { reach: .03, rays: 64, sun: KEY, spread: 16, bvh: F.bvh([back, edge]) }); for (let i = 0; i < F.count(back); i++) { back.kind[4 * i] = 3; { const p = F.at(back.pos, i); back.kind[4 * i + 1] = round(255 * smooth(.010, .030, dist(p, [-.029, .3342, .0498]) * (i >= F.count(back) - F.count(tube) ? 1 : 0))); } back.rough[i] = .42; F.put(back.col, i, lin('#b9876d')); }
  const inside = F.merge([bowl, edge, back]); inside.kinds = true;
  // the lid: slit along the stomach's middle; every point knows the place on the rim it goes to, how far from it it is (0 to 1), and when its turn comes
  const mid2 = []; { const A = ax.map(p => [p[0], p[1], 0]), end = (p, d) => { let q = p; while (at(q[0], q[1]) > .5) q = mad(q, d, .0004); return q; }, first = end(A[0], norm(sub(A[0], A[1]))), last = end(A[4], norm(sub(A[4], A[3]))); let Q = [first, ...A, last]; const cr = (a, b, c, d, t) => [0, 1, 2].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3)); for (let i = 0; i + 1 < Q.length; i++) for (let j = 0; j < 14; j++) mid2.push(cr(Q[max(0, i - 1)], Q[i], Q[i + 1], Q[min(Q.length - 1, i + 2)], j / 14)); mid2.push(last); for (let q = 0; q < 6; q++) for (let i = 1; i < mid2.length - 1; i++) mid2[i] = mix3(mid2[i], mul(add(mid2[i - 1], mid2[i + 1]), .5), .5); }
  const ms = [0]; for (let i = 1; i < mid2.length; i++) ms.push(ms[i - 1] + dist(mid2[i], mid2[i - 1])); const off = p => { let b = [9, 0, 0, 0]; for (let i = 1; i < mid2.length; i++) { const [d, t] = seg([p[0], p[1], 0], mid2[i - 1], mid2[i]); if (d < b[0]) b = [d, i, t]; } const [d, i, t] = b, q = mix3(mid2[i - 1], mid2[i], t), way = j => sub(mid2[min(mid2.length - 1, j + 2)], mid2[max(0, j - 2)]), T0 = norm(mix3(way(i - 1), way(i), t)), N = [-T0[1], T0[0], 0]; return { d: d * (dot(sub([p[0], p[1], 0], q), N) < 0 ? -1 : 1), q, N, s: (ms[i - 1] + t * (ms[i] - ms[i - 1])) / ms[ms.length - 1] }; };
  const L1 = F.decimate(half(outer, 1), 3000, rimW), V = [], VN = [], T3 = [], ix = new Map(), vert = (key, p, n) => { let i = ix.get(key); if (i === undefined) { ix.set(key, i = V.length); V.push(p); VN.push(n); } return i; }, side = new Int8Array(F.count(L1)), fo = []; F.normals(L1); for (let i = 0; i < F.count(L1); i++) { fo.push(off(F.at(L1.pos, i)).d); side[i] = fo[i] < 0 ? -1 : 1; } const sideOf = [], cutEdges = [];
  for (let t = 0; t < L1.idx.length; t += 3) { const v = [0, 1, 2].map(j => L1.idx[t + j]), g = v.map(i => side[i]); if (g[0] === g[1] && g[1] === g[2]) { T3.push(v.map(i => vert(i + ':' + g[0], F.at(L1.pos, i), F.at(L1.nrm, i)))); sideOf.push(g[0]); continue; }
    const j = g[0] !== g[1] && g[0] !== g[2] ? 0 : g[1] !== g[0] && g[1] !== g[2] ? 1 : 2, a = v[j], b = v[(j + 1) % 3], e = v[(j + 2) % 3], x = (p, q, s) => { const [lo2, hi2] = p < q ? [p, q] : [q, p], u = clamp(fo[lo2] / (fo[lo2] - fo[hi2]), .02, .98); return vert(lo2 + '-' + hi2 + ':' + s, mix3(F.at(L1.pos, lo2), F.at(L1.pos, hi2), u), norm(mix3(F.at(L1.nrm, lo2), F.at(L1.nrm, hi2), u))); }, w = (i, s) => vert(i + ':' + s, F.at(L1.pos, i), F.at(L1.nrm, i)), sa = side[a], sb = -sa;
    T3.push([w(a, sa), x(a, b, sa), x(a, e, sa)]); sideOf.push(sa); T3.push([x(a, b, sb), w(b, sb), w(e, sb)], [x(a, b, sb), w(e, sb), x(a, e, sb)]); sideOf.push(sb, sb); cutEdges.push([x(a, b, sa), x(a, e, sa), sa], [x(a, e, sb), x(a, b, sb), sb]); }
  const vs = new Int8Array(V.length); T3.forEach((t, i) => t.forEach(v => { vs[v] = sideOf[i]; })); const onCut = new Uint8Array(V.length); for (const [a, b] of cutEdges) onCut[a] = onCut[b] = 1;
  const rimOf = V.map((p, i) => { const { d, q, N, s } = off(p), n = mul(N, vs[i]); let a = onCut[i] ? 0 : max(0, d * vs[i]), hi2 = max(a, .001); while (at(q[0] + n[0] * hi2, q[1] + n[1] * hi2) > .5 && hi2 < .12) hi2 += .0008; let lo2 = max(0, hi2 - .0008); for (let j = 0; j < 12; j++) { const m = (lo2 + hi2) / 2; if (at(q[0] + n[0] * m, q[1] + n[1] * m) > .5) lo2 = m; else hi2 = m; } const R = max(hi2, a, 1e-4); return [q[0] + n[0] * R, q[1] + n[1] * R, onCut[i] ? 1 : clamp(1 - a / R), abs(2 * s - 1) ** 1.6]; });
  // neighbours go to neighbouring places: along the rim the places are evened out among them (not across the slit), or the flap would tear where the stomach bends
  { const n = ring.length, RL = [0]; for (let i = 1; i <= n; i++) RL.push(RL[i - 1] + hypot(ring[i % n][0] - ring[i - 1][0], ring[i % n][1] - ring[i - 1][1])); const all = RL[n], wrap = d => d - all * round(d / all);
    const along = p => { let b = [9, 0]; for (let i = 0; i < n; i++) { const [d, t] = seg([p[0], p[1], 0], [ring[i][0], ring[i][1], 0], [ring[(i + 1) % n][0], ring[(i + 1) % n][1], 0]); if (d < b[0]) b = [d, RL[i] + t * (RL[i + 1] - RL[i])]; } return b[1]; }, place = u => { u = ((u % all) + all) % all; let a = 0, b = n; while (b - a > 1) { const m = (a + b) >> 1; if (RL[m] <= u) a = m; else b = m; } return mix3([...ring[a].slice(0, 2), 0], [...ring[b % n].slice(0, 2), 0], (u - RL[a]) / max(1e-9, RL[b] - RL[a])); };
    const near = V.map(() => new Set()); for (const t of T3) for (let e = 0; e < 3; e++) { near[t[e]].add(t[(e + 1) % 3]); near[t[(e + 1) % 3]].add(t[e]); }
    const held = rimOf.map(r => r[2] < .03); let U = V.map((p, i) => along(held[i] ? p : rimOf[i])), W = rimOf.map(r => r[3]); for (let q = 0; q < 30; q++) { const U2 = U.slice(), W2 = W.slice(); near.forEach((s, i) => { let a = 0, b = 0; for (const j of s) { a += wrap(U[j] - U[i]); b += W[j]; } if (!held[i]) U2[i] = U[i] + .6 * a / s.size; W2[i] = .4 * W[i] + .6 * b / s.size; }); U = U2; W = W2; }
    rimOf.forEach((r, i) => { const p = place(U[i]); r[0] = p[0]; r[1] = p[1]; r[3] = W[i]; }); }
  // its colours are a picture (outside()); here only its shade. The slit's own wall: four layers deep
  const LM = F.mesh(V.flat(), T3.flat()); for (let i = 0; i < V.length; i++) F.put(LM.nrm, i, VN[i]); F.light(LM, { reach: .04, rays: 64, sun: KEY, spread: 14, bvh: F.bvh([outer.idx.length > 3e5 ? F.decimate(outer, 30000) : outer]) });
  const lp = [], ln = [], lc = [], lr = [], li = T3.flat(), pushV = (p, n, col, open, sun, rim) => { lp.push(...p); ln.push(...n); lc.push(...col, open, sun); lr.push(...rim); return lp.length / 3 - 1; }; for (let i = 0; i < V.length; i++) pushV(V[i], VN[i], [1, 1, 1], LM.ao[i], LM.sun[i], rimOf[i]); const lay4 = ['#b07a66', '#7c2c28', '#d8a79a', '#c0584e'].map(lin), lips = new Map(), lip = i => { if (!lips.has(i)) { const N = mul(off(V[i]).N, -vs[i]); lips.set(i, lay4.map((c4, j) => pushV(mad(V[i], VN[i], -wall * [0, .34, .62, 1][j]), norm(add(N, mul(VN[i], .2 - .4 * j / 3))), c4, .9 - .12 * j, .8, rimOf[i]))); } return lips.get(i); };
  for (const [a, b] of cutEdges) { const A = lip(a), B = lip(b); for (let j = 0; j < 3; j++) li.push(A[j], A[j + 1], B[j], B[j], A[j + 1], B[j + 1]); }
  // the cut wall as rows of points round the outline, each with its place in the picture: outside, muscle, loose layer, the thin muscle, the lining's top and above
  const L = [0]; for (let i = 1; i < ring.length; i++) L.push(L[i - 1] + hypot(ring[i][0] - ring[i - 1][0], ring[i][1] - ring[i - 1][1])); const total = L[L.length - 1] + hypot(ring[0][0] - ring[ring.length - 1][0], ring[0][1] - ring[ring.length - 1][1]); const pos = [], uv = [], I = [], keep = [], small = .0009;
  for (let i = 0, last = -1; i < ring.length; i++) if (last < 0 || L[i] - L[last] > (min(L[i], total - L[i]) < .02 ? small * .6 : small * 1.6)) { keep.push(i); last = i; } const rows = [[OPEN.foot, 0], [OPEN.sub, 0], [OPEN.thin, 1], [.20, 1], [OPEN.top, 1]], m = keep.length, nor = i => { const a = ring[(i + ring.length - 3) % ring.length], b = ring[(i + 3) % ring.length], d = norm([b[0] - a[0], b[1] - a[1], 0]), q = [-d[1], d[0]], w = at(ring[i][0] + q[0] * .002, ring[i][1] + q[1] * .002) > .5 ? 1 : -1; return [q[0] * w, q[1] * w]; };
  let folds = keep.map(i => { const n = nor(i); return foldAt([ring[i][0] + n[0] * wall, ring[i][1] + n[1] * wall], n); }); const high = folds; for (let q = 0; q < 2; q++) folds = folds.map((v, j) => max(0, (folds[(j + m - 1) % m] + 2 * v + folds[(j + 1) % m]) / 4)); folds = folds.map((v, j) => max(v, high[j], .5 * (high[(j + m - 1) % m] + high[(j + 1) % m])) + (high[j] > .0004 ? .00022 : 0));   // (never lower than the fold it closes)
  // (the picture runs to both sides from where we go in; where the two ends meet, at the far side, one row of points stands twice)
  const cols = []; for (let j = 0; j <= m; j++) { const s = j === m ? total : L[keep[j]]; if (s > total / 2 && cols[cols.length - 1][1] >= 0) cols.push([j, s], [j, s - total]); else cols.push([j, s > total / 2 ? s - total : s]); }
  const R = rows.length; cols.forEach(([j, u], n) => { const i = keep[j % m], [ax1, ay1] = nor(i), h = folds[j % m]; for (const [y, up] of rows) { const d = (y - OPEN.foot) * k + up * h; pos.push(ring[i][0] + ax1 * d, ring[i][1] + ay1 * d, oz); uv.push(u, y); } const link = n > 0 && cols[n - 1][0] !== j; if (link) for (let r = 0; r + 1 < R; r++) { const a = (n - 1) * R + r, b = a + 1, d = a + R, e = d + 1; I.push(a, d, b, b, d, e); } });
  const cut = F.mesh(pos, I); { const a = F.at(cut.nrm, 0); if (a[2] < 0) for (let t = 0; t < cut.idx.length; t += 3) { const q = cut.idx[t + 1]; cut.idx[t + 1] = cut.idx[t + 2]; cut.idx[t + 2] = q; } }
  console.log(`the stomach: in at ${P.map(v => v.toFixed(4))}, bowl ${F.tris(bowl)} and trim ${F.tris(edge)}, lid ${li.length / 3}, cut ${F.tris(cut)}, round ${(total / MM).toFixed(0)} mm`);
  return { edge0, great, less, starts, bowl: inside, lid: { P: Int16Array.from(lp, v => round(v * 30000)), N: Int8Array.from(ln, v => round(127 * clamp(v, -1, 1))), C: Uint8Array.from(lc, v => round(255 * sqrt(clamp(v)))), R: Int16Array.from(lr, v => round(v * 30000)), I: Uint16Array.from(li) }, ring, mid: mid2, cut: { pos: cut.pos, idx: cut.idx, uv }, P, turn: (() => { const at = s => { let i = 0; while (L[i] < s) i++; return ring[i]; }, a = at(.0034), b = ring.find((q, i) => total - L[i] < .0034); return Math.atan2(a[1] - b[1], a[0] - b[0]); })() };
}
// the stomach's outside, seen from in front, as a picture over OPEN.box: a moist pinkish tan, and the vessels that come over it from the two curves
function outside({ edge0, starts, mid }, W = 640, H0 = 600) {
  const [x0, y0, w, h] = OPEN.box, r = rng(19), n1 = F.noise3(71), n2 = F.noise3(72), n3 = F.noise3(73), red = new Float32Array(W * H0), blue = new Float32Array(W * H0), px = p => [(p[0] - x0) / w * W, (1 - (p[1] - y0) / h) * H0], soft = (n, x, y, f) => { let s = 0; for (let k = 0; k < 4; k++) { const a = .7 + 1.9 * k; s += n((x * cos(a) - y * sin(a)) * f + 9 * k, (x * sin(a) + y * cos(a)) * f, 3 * k + .37); } return s / 4; };
  const dab = (B, x, y, r1, v) => { const R = r1 + 1.5; for (let j = max(0, floor(y - R)); j <= min(H0 - 1, y + R); j++) for (let i = max(0, floor(x - R)); i <= min(W - 1, x + R); i++) { const q = clamp(r1 + .6 - hypot(i + .5 - x, j + .5 - y)) * v; if (q > B[i + W * j]) B[i + W * j] = q; } };
  const grow = (B, p, a, wide, left, deep, v) => { let q = p, g = a; const pace = .0007, all = left; let since = 0; for (let i = 0; left > 0 && i < 400; i++) { const [x, y] = px(q); dab(B, x, y, wide * (.45 + .55 * left / all), v); g += .16 * (r() - .5) + .07 * n3(q[0] * 130, q[1] * 130, deep * 7); q = [q[0] + cos(g) * pace, q[1] + sin(g) * pace]; left -= pace; since += pace; if (since > .0055 && r() < .13 && deep < 2 && left > .007) { since = 0; const s = r() < .5 ? -1 : 1; grow(B, q, g + s * (.45 + .4 * r()), wide * .62, left * (.55 + .4 * r()), deep + 1, v * .86); g -= s * .14; } } };
  for (const [i0, a0] of starts) { const p = edge0[i0], m = mid.reduce((b, q) => (hypot(q[0] - p[0], q[1] - p[1]) < hypot(b[0] - p[0], b[1] - p[1]) ? q : b), mid[0]), d = hypot(m[0] - p[0], m[1] - p[1]), a = a0; grow(red, p, a, 1.5 + .6 * r(), min(.055, d * (.8 + .4 * r())), 0, 1); grow(blue, [p[0] + .0020 * sin(a), p[1] - .0020 * cos(a)], a + .05, 1.9 + .6 * r(), min(.05, d * (.7 + .4 * r())), 0, .8); }
  const c0 = lin('#bd8872'), c1 = lin('#a5634f'), c2 = lin('#d0a68c'), cr = lin('#7e1f1a'), cb = lin('#5d4354'), data = new Uint8Array(4 * W * H0); for (let j = 0; j < H0; j++) for (let i = 0; i < W; i++) { const x = x0 + (i + .5) / W * w, y = y0 + (1 - (j + .5) / H0) * h, a = soft(n1, x, y, 38), b = soft(n2, x, y, 150), e = soft(n3, x, y, 620), k = i + W * j; for (let q = 0; q < 3; q++) { let v = mix(mix(c0[q], c1[q], smooth(-.05, .45, a)), c2[q], .5 * smooth(.05, .45, b)) * (1 + .10 * e); v = mix(v, cb[q], .55 * blue[k]); v = mix(v, cr[q], .72 * red[k]); data[4 * k + q] = round(255 * sqrt(clamp(v))); } data[4 * k + 3] = 255; }
  return { w: W, h: H0, data };
}
export { ridges, outside };
// the picture of the cut: the front face of the next scene's block, as it is painted there; what is no tissue is black
async function cutPicture() {
  // (kept by what tissue.mjs says now: when it changes, the picture is painted again)
  const say = path.join(import.meta.dirname, 'tissue.mjs'), dir = path.join(CACHE || path.join((await import('node:os')).tmpdir(), 'future-body'), 'tissue-front-' + (await import('node:crypto')).createHash('sha1').update(fs.readFileSync(say)).digest('hex').slice(0, 10)), f = path.join(dir, 'front.png.raw');
  if (!fs.existsSync(f)) (await import('node:child_process')).execFileSync(process.execPath, [say, '--only', 'paint', '--faces', 'front', '--scale', '.5', '--pics', dir], { env: { ...process.env, TISSUE_WORK: dir }, stdio: 'inherit' });
  const A = fs.readFileSync(f), W = 1536, H = 1024, w = 1024, h = 716, out = new Uint8Array(4 * w * h), bare = new Uint8Array(W * H), st = []; for (let x = 0; x < W; x++) for (const y of [0, H - 1]) st.push(x + W * y);
  while (st.length) { const q = st.pop(); { const y = .62 - floor(q / W) / H * 1.2; if (y < .16 && y > -.50) continue; } if (q < 0 || q >= W * H || bare[q] || A[3 * q + 1] < 226) continue; bare[q] = 1; const x = q % W; if (x) st.push(q - 1); if (x < W - 1) st.push(q + 1); st.push(q - W, q + W); }
  const S = 2 * OPEN.wide / w, T = (OPEN.top - OPEN.foot) / h; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const X = (-OPEN.wide + (i + .5) * S + .90) / 1.8 * W - .5, Y = (.62 - (OPEN.top - (j + .5) * T)) / 1.2 * H - .5, x = clamp(floor(X), 0, W - 2), y = clamp(floor(Y), 0, H - 2), a = clamp(X - x), b = clamp(Y - y); for (let c = 0; c < 3; c++) { let v = 0; for (const [q, g] of [[x + W * y, (1 - a) * (1 - b)], [x + 1 + W * y, a * (1 - b)], [x + W * y + W, (1 - a) * b], [x + 1 + W * y + W, a * b]]) v += g * (bare[q] ? 0 : A[3 * q + c]); out[4 * (i + w * j) + c] = v; } out[4 * (i + w * j) + 3] = 255; }
  return { w, h, data: out };
}
// ============================================= the threads from organ to organ ==
// [organ, organ, in health, in disease], as in the whole-body PET story: illustrative
const TIES = [['thyroid', 'heart', .85, 0], ['heart', 'lungs', .6, .25], ['thyroid', 'brain', .4, 0], ['brain', 'heart', .45, 0], ['liver', 'pancreas', .95, 0], ['stomach', 'pancreas', .55, 0], ['kidneys', 'small', .8, 0], ['kidneys', 'liver', .55, 0], ['thyroid', 'pancreas', .5, 0], ['heart', 'liver', .5, 0], ['marrow', 'spleen', .4, .75], ['kidneys', 'bladder', .7, .35], ['stomach', 'small', .5, 0], ['pancreas', 'marrow', .3, 0],
  ['pancreas', 'small', 0, 1], ['brain', 'marrow', 0, .5], ['spleen', 'kidneys', 0, .3], ['kidneys', 'marrow', 0, .65], ['liver', 'lungs', 0, .4], ['stomach', 'liver', 0, .7], ['stomach', 'brain', 0, .85]];
// every organ has one knot, on it, and there its name points too (sets/body.js); a tie is one thread from knot to knot: one cubic curve, so never a kink, the one
// of some thousand that stands before the organs, within the skin and clear of its neighbours
const KNOTS = { brain: [0, .888, .080], thyroid: [0, .716, .022], heart: [.052, .498, .085], lungs: [-.090, .560, .060], liver: [-.078, .398, .100], stomach: [.088, .378, .100], spleen: [.112, .352, -.004], pancreas: [.014, .312, .050], kidneyR: [-.070, .268, .006], kidneyL: [.076, .284, -.006], small: [.024, .172, .100], marrow: [-.002, .100, -.018], bladder: [0, .044, .034] };
function ways() {
  const C = 4 * MM, G = grid([[-.27, -.06, -.15], [.27, 1, .17]], C, 0), { n: [nx, ny, nz], o } = G, Z = nx * ny, N = nx * ny * nz, solid = { ...G, g: new Float32Array(N) }, man = { ...G, g: new Float32Array(N) };
  for (const k of ['heart', 'thyroid', 'liver', 'stomach', 'spleen', 'pancreas', 'kidneys', 'bladder', 'small', 'large', 'windpipe', 'gullet', 'gall', 'arteries', 'veins']) { const g = { ...G, g: new Float32Array(N) }; fill(g, kept('raw-' + k, melted[k]), 1); for (let i = 0; i < N; i++) solid.g[i] = max(solid.g[i], min(1, g.g[i])); }
  fill(man, F.decimate(kept('skin1', () => F.decimate(kept('skin0', skinMesh), 60000)), 12000), 1);
  // how far forward the organs and the skin stand, at each x, y; the organs' a little widened and evened out
  const map = (g, none) => { const m = new Float32Array(Z).fill(none); for (let q = 0; q < Z; q++) for (let z = nz - 1; z >= 0; z--) if (g[q + Z * z] > .5) { m[q] = o[2] + z * C; break; } return m; }, wide = (m, R, how) => { const out = m.slice(); for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { let v = m[x + nx * y]; for (let b = -R; b <= R; b++) for (let a = -R; a <= R; a++) { if (a * a + b * b > R * R + 1) continue; const X = x + a, Y = y + b; if (X >= 0 && Y >= 0 && X < nx && Y < ny) v = how(v, m[X + nx * Y]); } out[x + nx * y] = v; } return out; }, look = (m, x, y) => { const a = clamp((x - o[0]) / C, 0, nx - 1.01), b = clamp((y - o[1]) / C, 0, ny - 1.01), i = floor(a), j = floor(b), u = a - i, v = b - j, q = i + nx * j; return mix(mix(m[q], m[q + 1], u), mix(m[q + nx], m[q + nx + 1], u), v); };
  const front = wide(map(solid.g, -.05), 2, max), skin = wide(map(man.g, .02), 1, min), r = rng(12), out = [], laid = [], M = 40;
  const curve = (A, B, side, d, b1, b2, z1, z2, n = M) => { const P = add(mix3(A, B, .30), mul(side, b1)), Q = add(mix3(A, B, .70), mul(side, b2)); P[2] += z1; Q[2] += z2; return Array.from({ length: n + 1 }, (_, i) => { const s = i / n, t = 1 - s, a = t * t * t, b = 3 * t * t * s, c = 3 * t * s * s, e = s * s * s; return [0, 1, 2].map(k => a * A[k] + b * P[k] + c * Q[k] + e * B[k]); }); };
  const knot = k => KNOTS[k] || KNOTS.kidneyR, order = TIES.map((t, i) => [t, i]).sort((a, b) => dist(knot(a[0][0]), knot(a[0][1])) - dist(knot(b[0][0]), knot(b[0][1]))), LEFT = { 'spleen kidneys': 1, 'kidneys marrow': 1, 'kidneys bladder': 1 };
  for (const [[ka, kb, h, d], t] of order) {
    const pick = k => KNOTS[k] || (LEFT[ka + ' ' + kb] ? KNOTS.kidneyL : KNOTS.kidneyR), A = pick(ka), B = pick(kb), D = sub(B, A), l = len(D), side = norm([-D[1], D[0], 0]); let best = null;
    for (const b1 of [-.42, -.30, -.20, -.10, .10, .20, .30, .42]) for (const b2 of [-.42, -.30, -.20, -.10, .10, .20, .30, .42]) {
      const S = min(l, .40), flat = curve(A, B, side, D, b1 * S, b2 * S, 0, 0); let c = 1.1 * (abs(b1) + abs(b2)) + 2.2 * abs(b1 - b2);
      for (let i = 4; i < M - 3; i++) { const q = flat[i]; for (const [L, u] of laid) for (let j = 4; j < M - 3; j += 2) { const e = hypot(q[0] - L[j][0], q[1] - L[j][1]); if (e < .020) c += .10 * (1 - e / .020) * u; } for (const k of Object.values(KNOTS)) if (dist(k, A) > .001 && dist(k, B) > .001) { const e = hypot(q[0] - k[0], q[1] - k[1]); if (e < .026) c += .35 * (1 - e / .026); } if (look(skin, q[0], q[1]) < .030) c += .30; }
      if (best && c > best[0]) continue; let bz = null;
      for (let z1 = -.02; z1 < .13; z1 += .02) for (let z2 = -.02; z2 < .13; z2 += .02) { const Q = curve(A, B, side, D, b1 * S, b2 * S, z1, z2); let e = .6 * (z1 * z1 + z2 * z2 + (z1 - z2) ** 2); for (let i = 3; i < M - 2; i++) { const q = Q[i]; e += 6 * max(0, look(front, q[0], q[1]) + .008 - q[2]) ** 2 + 14 * max(0, q[2] - look(skin, q[0], q[1]) + .008) ** 2; } if (!bz || e < bz[0]) bz = [e, Q]; }
      c += 25 * bz[0]; if (!best || c < best[0]) best = [c, bz[1]];
    }
    laid.push([best[1], max(h, d)]); const Q = best[1], few = clamp(round(l / .013), 16, 32), keep = []; for (let k = 0; k <= few; k++) { const u = k / few * M, i = min(M - 1, floor(u)); keep.push(mix3(Q[i], Q[i + 1], u - i)); } if (r() < .5) keep.reverse(); out.push({ t, h, d, seed: r(), w: 1, p: keep });
  }
  console.log(`${TIES.length} ties, ${out.length} threads, ${out.reduce((s, x) => s + x.p.length - 1, 0)} pieces`); return out;
}
// ============================================================= the scanner ==
// Bare of any maker's look, and cut open as a drawing cuts it: a tube as long as he is tall, eight units one on the other, its bore lined with crystal blocks;
// the front of it is left out, so that he is seen, and its top unit goes all the way round. y 0 is the middle of that ring; the tube hangs from it. aKind: 1
// enamel, 2 crystal (its blocks are worked out in the picture), 3 the cut through the wall
const RING = { in: .455, out: .548, half: .052, open: 1.24, long: 2.06, unit: .2505 };
function ring() {
  const { in: R0, out: R1, half: H, open, long } = RING, L = [], arc = (Q, x, y, r, a0, a1, n) => { for (let i = 0; i <= n; i++) { const a = mix(a0, a1, i / n) * PI / 180; Q.push([x + r * cos(a), y + r * sin(a)]); } };
  // a strip: rows of points along the angle from a0 to a1 (from the front, z), n steps; out: which way it faces from its middle radius
  const strip = (prof, a0, a1, n, kind, col, rough, angle = 40) => { const P = [], I = [], m = prof.length; for (let j = 0; j <= n; j++) { const a = mix(a0, a1, j / n); for (const [x, y] of prof) P.push(x * sin(a), y, x * cos(a)); } for (let j = 0; j < n; j++) for (let i = 0; i + 1 < m; i++) { const a = j * m + i, b = a + 1, c = a + m, d = c + 1; I.push(a, c, b, b, c, d); } const g = F.weld(F.mesh(P, I), { angle }); for (let i = 0; i < F.count(g); i++) { F.put(g.col, i, lin(col)); g.rough[i] = rough; g.kind[4 * i] = kind; } L.push(g); return g; };
  const white = '#cfcdc6', dark = '#2b3038', up = []; arc(up, R1 - .026, -H + .026, .026, -90, 0, 4); arc(up, R1 - .026, H - .026, .026, 0, 90, 5); arc(up, R0 + .010, H - .010, .010, 90, 180, 3); up.push([R0, H * .66]); strip(up, 0, 2 * PI, 108, 1, white, .30); strip([[R0, H * .66], [R0 + .006, H * .62], [R0 + .006, -H * .62], [R0, -H * .66]], 0, 2 * PI, 108, 2, dark, .24, 20); { const low = []; low.push([R0, -H * .66]); arc(low, R0 + .010, -H + .010, .010, 180, 270, 3); low.push([R1 - .026, -H]); strip(low, 0, 2 * PI, 108, 1, white, .30); }
  const col = (r, n) => Array.from({ length: n + 1 }, (_, i) => [r, mix(-H, -long, i / n)]), a0 = open, a1 = 2 * PI - open; strip(col(R1 - .003, 10).reverse(), a0, a1, 66, 1, white, .34); strip(col(R0 + .006, 14), a0, a1, 66, 2, dark, .24);
  for (const a of [a0, a1]) { const n = 12, R = [R0 + .006, .474, .4785, .4815, .500, .5375, R1 - .003], P = [], I = []; for (let i = 0; i <= n; i++) for (const r of R) P.push(r * sin(a), mix(-H, -long, i / n), r * cos(a)); for (let i = 0; i < n; i++) for (let j = 0; j + 1 < R.length; j++) { const p = i * R.length + j, q = p + 1, s = p + R.length, t = s + 1; if (a === a0) I.push(p, s, q, q, s, t); else I.push(p, q, s, q, t, s); } const g = F.mesh(P, I); F.normals(g); for (let i = 0; i < F.count(g); i++) { F.put(g.col, i, lin('#9a9a96')); g.rough[i] = .5; g.kind[4 * i] = 3; } L.push(g); }
  const all = F.merge(L); console.log('faces:', L.map(g => { let s = 0; for (let i = 0; i < F.count(g); i++) { const p = F.at(g.pos, i), n = F.at(g.nrm, i); s += dot(n, norm([p[0], 0, p[2]])); } return (s / F.count(g)).toFixed(2) + '/' + F.at(g.nrm, 3).map(v => v.toFixed(1)); }).join(' ')); F.light(all, { reach: .45, rays: 96, sun: KEY, spread: 18 }); all.kinds = true; console.log(`the scanner: ${F.tris(all)}`); return all;
}
// what the lit organs throw on a surface near them: some hundred small lamps, spread over the organs by how much they take
function lampsOf(o, many = 420) {
  const A = [], n = F.tris(o); let sum = 0; for (let t = 0; t < n; t++) { const [a, b, c] = [0, 1, 2].map(k => F.at(o.pos, o.idx[3 * t + k])), q = (o.kind[4 * o.idx[3 * t] + 1] / 255) ** 2.6 * len(cross(sub(b, a), sub(c, a))); sum += q; A.push([sum, t]); }
  const r = rng(5), L = []; for (let k = 0; k < many; k++) { const w = (k + r()) / many * sum; let lo = 0, hi = n - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (A[m][0] < w) lo = m + 1; else hi = m; } const [a, b, c] = [0, 1, 2].map(j => F.at(o.pos, o.idx[3 * lo + j])); L.push(mul(add(add(a, b), c), 1 / 3)); }
  return L;
}
function lit(m, lamps, soft = .02, wrap = .35) { return Float32Array.from({ length: F.count(m) }, (_, i) => { const p = F.at(m.pos, i), n = F.at(m.nrm, i); let s = 0; for (const l of lamps) { const d = sub(p, l), q = dot(d, d), c = (dot(d, n) / Math.sqrt(q + 1e-9) + wrap) / (1 + wrap); if (c > 0) s += c * c / (q + soft * soft); } return s / lamps.length; }); }
// ============================================================ all of it, written ==
// of a merged mesh the triangles of these kinds, in this order
const only = (m, kinds) => { const I = kinds.flatMap(k => { const o = []; for (let t = 0; t < m.idx.length; t += 3) if (m.kind[4 * m.idx[t]] === k) o.push(m.idx[t], m.idx[t + 1], m.idx[t + 2]); return o; }), ix = new Map(), J = I.map(i => { if (!ix.has(i)) ix.set(i, ix.size); return ix.get(i); }), out = F.mesh(new Float32Array(3 * ix.size), Uint32Array.from(J)); for (const [i, j] of ix) for (const [k, w] of [['pos', 3], ['nrm', 3], ['col', 3], ['kind', 4], ['rough', 1], ['ao', 1], ['sun', 1], ['thick', 1]]) if (m[k]) for (let e = 0; e < w; e++) out[k][w * j + e] = m[k][w * i + e]; out.kinds = true; return out; };
async function build() {
  const fine = kept('skin0', skinMesh), hands = p => (abs(p[0]) > .25 && p[1] < .05 ? 3 : p[1] > .74 && p[1] < .90 && p[2] > .03 && abs(p[0]) < .06 ? 34 : p[1] > .70 ? 14 : p[1] < -.86 ? 2 : 1), skin = kept('skin1', () => F.decimate(fine, 60000)), { all: o, brain } = kept('organs', organs), { all: s, core, ribs } = kept('shade', shade), V = kept('vessels', vessels), meta = {};
  const skins = kept('skins', () => { const a = F.decimate(skin, 18700, hands), L = [a]; for (const t of [5000, 1600, 420]) L.push(F.decimate(L[L.length - 1], t, hands)); const B = F.bvh([F.decimate(skin, 30000)]); { const m = L[0], y = t => m.pos[3 * m.idx[t] + 1] + m.pos[3 * m.idx[t + 1] + 1] + m.pos[3 * m.idx[t + 2] + 1], T = Array.from({ length: F.tris(m) }, (_, i) => 3 * i).sort((p, q) => y(p) - y(q)); m.idx = Uint32Array.from(T.flatMap(t => [m.idx[t], m.idx[t + 1], m.idx[t + 2]])); }   // (from the soles upwards: what the scanner's ring has passed is a run of them)
    L.forEach(m => { F.light(m, { bvh: B, reach: .30, rays: 96, sun: KEY, spread: 16, ground: -1 }); for (let i = 0; i < F.count(m); i++) { F.put(m.col, i, lin('#c9b9a4')); m.rough[i] = .56; } }); return L; }), lit0 = () => skins[0];
  { const la = lampsOf(F.merge([brain, o])), put = (m, g, k, j) => { m.kinds = true; g.forEach((v, i) => { m.kind[4 * i + j] = round(255 * clamp((v / k) ** .5)); }); }; put(s, lit(s, la, .02, .6), 42, 3); put(core, lit(core, la, .02, .6), 42, 3); put(ribs, lit(ribs, la, .02, .6), 42, 3); put(lit0(), lit(lit0(), la, .03, .5), 42, 0); }
  // the vessels: runs of points
  // (a short piece that hangs on nothing at either end is a scrap of the file's: left out)
  const c0 = V.chains.filter(x => !(x.kind === 4 && max(...x.r) < 1.0 * MM) && x.p.length > 1), touches = (x, p) => c0.some(y => y !== x && y.p.some(q => dist(p, q) < .005)), c = c0.filter(x => { let l = 0; for (let i = 1; i < x.p.length; i++) l += dist(x.p[i], x.p[i - 1]); return l > .035 || touches(x, x.p[0]) || touches(x, x.p[x.p.length - 1]); }), n = c.reduce((q, x) => q + x.p.length, 0), P = new Int16Array(3 * n), RT = new Uint8Array(2 * n), N = new Uint16Array(2 * c.length); let k = 0;
  c.forEach((x, i) => { N[2 * i] = x.p.length; N[2 * i + 1] = x.kind; x.p.forEach((p, j) => { for (let e = 0; e < 3; e++) P[3 * k + e] = round(p[e] * 30000); RT[2 * k] = clamp(round(x.r[j] / MM * 20), 4, 255); RT[2 * k + 1] = round(250 * x.t[j]); k++; }); }); console.log(`vessels: ${c.length} runs, ${n - c.length} pieces`);
  Object.assign(meta, { mm: MM, lv: LV, ring: RING, organ: Object.fromEntries(Object.entries(SPEC).map(([a, b]) => [a, b[0]])) });
  const st = kept('ways', ways), nS = st.reduce((q, x) => q + x.p.length, 0), nP = new Int16Array(3 * nS), nM = new Uint8Array(6 * st.length); { let k = 0; st.forEach((x, i) => { nM.set([x.p.length, x.t, round(255 * x.h), round(255 * x.d), round(255 * x.seed), round(120 * x.w)], 6 * i); for (const p of x.p) { for (let e = 0; e < 3; e++) nP[3 * k + e] = round(p[e] * 30000); k++; } }); } Object.assign(meta, { ties: TIES, knots: KNOTS });
  const open = kept('stomach', stomach), cut = await webp(await cutPicture(), .62, CACHE); Object.assign(meta, { open: { ...OPEN, at: open.P, turn: open.turn } });
  write('body', { meshes: { ring: kept('ring', ring), uptake: kept('uptake', uptake), bowl: open.bowl, skin: skins[0], person: skins.slice(1), shade: s, ribs, core, within: F.decimate(F.mesh(core.pos, core.idx), 3600), organs: only(o, [14, 5]), brain }, arrays: { lidP: open.lid.P, lidN: open.lid.N, lidC: open.lid.C, lidR: open.lid.R, lidI: open.lid.I, pairP: kept('counts', counts).P, pairT: kept('counts', counts).T, netP: nP, netM: nM, vesP: P, vesRT: RT, vesN: N, cutP: Float32Array.from(open.cut.pos), cutU: Float32Array.from(open.cut.uv), cutI: Uint16Array.from(open.cut.idx) }, images: { cut, coat: await webp(outside(open), .74, CACHE), bark: await webp(bark(), .82, CACHE) }, meta });
}
if (process.argv[1] === import.meta.filename) await build();
export { lungs, organs, shade, melted, SPEC, stomach, OPEN, ways, ring };
