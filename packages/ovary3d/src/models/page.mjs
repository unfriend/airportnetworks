// The page's data (sets/page.js; its young picture is the bench's slice too): the two painted sections of ovary, a younger and an older one, nobody's
// slide, and the solid things they are cuts through. All of it comes from one layout (models/page/page-layout.py), so picture, bodies, rings,
// squares, paint and threads fit each other. To make it again (Python 3 with numpy, scipy, numba, scikit-image, shapely, mapbox-earcut, Pillow):
//   cd packages/ovary3d/src/models/page; python page-layout.py; python page-paint.py young --s 2 --out <work>; the same with old (2 minutes each);
//   python page-cut.py <work>; OVARY3D_PAGE=<work> node packages/ovary3d/src/models/page.mjs        (<work>: any folder outside the tree)
// Pictures, one channel each: h, e: how much light each of the two dyes lets through; map: R how near an edge (128 on it, more inside), G the kind of the
// nearest thing (25 + 50 k), B when the paint gets there. Units: 3 wide, 2.03 high, x right, y up, z to you; the cut is z = 0.
// Kinds: 0 vessel, 1 macrophage, 2 corpus albicans, 3 follicle, 4 cyst.
import fs from 'node:fs';
import path from 'node:path';
import { F, write, finish } from './lib.mjs';
const WORK = process.env.OVARY3D_PAGE; if (!WORK) { console.error('OVARY3D_PAGE: the folder the painter wrote into (see above)'); process.exit(1); }
const LAY = JSON.parse(fs.readFileSync(path.join(WORK, 'page-layout.json'))), CUT = JSON.parse(fs.readFileSync(path.join(WORK, 'page-cut.json'))), L = F.lin, { sin, cos, sqrt, hypot, exp, log, PI } = Math, TAU = 2 * PI;
// ------------------------------------------------- the things' own shapes, line for line as page-paint.py has them
const KW = LAY.waves, waves = (x, y, z, ph, f) => { let s = 0; for (let i = 0; i < 6; i++) s += sin(f * (1 + .37 * i) * (KW[i][0] * x + KW[i][1] * y + KW[i][2] * z) + ph[i]) / (1 + .45 * i); return s / 2.1; };
const round = t => { const ca = cos(t.turn), sa = sin(t.turn), [cx, cy, cz] = t.c, [a0, b0, e0] = t.r, m = Math.cbrt(a0 * b0 * e0); return (x, y, z) => { const dx = x - cx, dy = y - cy, a = (ca * dx + sa * dy) / a0, b = (-sa * dx + ca * dy) / b0, e = (z - cz) / e0, q = sqrt(a * a + b * b + e * e) + 1e-9; return (q / (1 + t.wob * waves(a / q, b / q, e / q, t.ph, t.freq)) - 1) * m; }; };
const lobed = t => (x, y, z) => { let s = 0; for (const [a, b, c, r] of t.balls) s += exp(-(hypot(x - a, y - b, z - c) - r) / t.k); return -t.k * log(s + 1e-300) + t.wob * waves(x, y, z, t.ph, t.freq); };
const tube = (t, P = t.pts) => (x, y, z) => { let b = 1e9; for (let i = 0; i + 1 < P.length; i++) { const [ax, ay, az, ar] = P[i], ux = P[i + 1][0] - ax, uy = P[i + 1][1] - ay, uz = P[i + 1][2] - az, k = Math.min(1, Math.max(0, ((x - ax) * ux + (y - ay) * uy + (z - az) * uz) / (ux * ux + uy * uy + uz * uz))), d = hypot(x - ax - ux * k, y - ay - uy * k, z - az - uz * k) - ar - (P[i + 1][3] - ar) * k; if (d < b) b = d; } return b + t.wob * waves(x, y, z, t.ph, t.freq); };
const waves0 = (x, y) => .5 * sin(x + 1.3 * y) + .3 * sin(2.1 * x - .7 * y + 1) + .2 * sin(3.3 * y + 2.2 * x + 2);
const N1 = F.noise3(5), N2 = F.noise3(9), mix3 = F.mix3, cl = F.clamp, sm = F.smooth;
const grad = (f, p, h = 1e-4) => { const g = [f(p[0] + h, p[1], p[2]) - f(p[0] - h, p[1], p[2]), f(p[0], p[1] + h, p[2]) - f(p[0], p[1] - h, p[2]), f(p[0], p[1], p[2] + h) - f(p[0], p[1], p[2] - h)], l = hypot(...g) || 1; return g.map(v => v / l); };
// from a point inside, along u: where the surface is
const out = (f, o, u, far) => { let a = 0, b = 0, s = .002; for (;;) { b = a + s; if (f(o[0] + u[0] * b, o[1] + u[1] * b, o[2] + u[2] * b) > 0) break; a = b; s = Math.min(s * 1.25, .012); if (b > far) return far; } for (let i = 0; i < 22; i++) { const m = (a + b) / 2; if (f(o[0] + u[0] * m, o[1] + u[1] * m, o[2] + u[2] * m) > 0) b = m; else a = m; } return (a + b) / 2; };
const tag = (m, id, front) => { const n = m.pos.length / 3; m.uv = new Float64Array(2 * n); for (let i = 0; i < n; i++) { m.uv[2 * i] = id / 255; m.uv[2 * i + 1] = front; } return m; };
// half a body, z over 0 (s 1) or under it (s -1): rings from its edge in the page to its pole. bump(p, n): how much further out, nothing at the edge
function half(f, o, s, rows, sides, far, bump) {
  const P = [], N = [], I = []; for (let j = 0; j < rows; j++) for (let i = 0; i < sides; i++) { const th = (j / rows) * PI / 2, a = s * i / sides * TAU, u = [cos(a) * cos(th), sin(a) * cos(th), s * sin(th)], d = out(f, o, u, far); let p = [0, 1, 2].map(k => o[k] + u[k] * d); if (!j) p[2] = 0; const n = grad(f, p); if (bump && j) p = F.add(p, F.mul(n, bump(p) * sm(0, .3, j / rows))); P.push(...p); N.push(...n); }
  const d = out(f, o, [0, 0, s], far), q = P.length / 3, pole = [o[0], o[1], o[2] + s * d]; P.push(...pole); N.push(...grad(f, pole));
  for (let j = 0; j < rows; j++) for (let i = 0; i < sides; i++) { const a = j * sides + i, b = j * sides + (i + 1) % sides; if (j === rows - 1) I.push(a, b, q); else I.push(a, b, b + sides, a, b + sides, a + sides); }
  const m = bump ? F.mesh(Float64Array.from(P), Uint32Array.from(I)) : F.mesh(Float64Array.from(P), Uint32Array.from(I), { nrm: Float64Array.from(N) }); m.stack = [[rows, sides, 0]]; return m;
}
// a vessel's half: from its cut in the page along its path to an end cut clean, the wall's thickness and the dark inside to be seen there
function pipe(t, P, s, sides, step, open) {
  const f = tube(t, P), C = [], at = []; let l = 0; for (let i = 0; i < P.length; i++) { if (i) l += hypot(...[0, 1, 2].map(k => P[i][k] - P[i - 1][k])); at.push(l); }
  const pt = x => { x = cl(x, 0, l); let i = 1; while (i < P.length - 1 && at[i] < x) i++; const k = (x - at[i - 1]) / (at[i] - at[i - 1] || 1); return P[i].map((v, c) => P[i - 1][c] + (v - P[i - 1][c]) * k); }, tan = x => F.norm(F.sub(pt(x + .01).slice(0, 3), pt(x - .01).slice(0, 3)));
  const r0 = P[0][3], n = Math.max(4, Math.round(l / (r0 * step))), V = [], N = [], I = [], K = []; let ref = [1, 0, 0];
  const ring = (x, k, kd, nz) => { const c = pt(x), w = open ? sm(0, 2.4 * r0, x) : 1, T = F.norm(F.add(F.mul([0, 0, s], 1 - w), F.mul(tan(x), w))); ref = F.norm(F.sub(ref, F.mul(T, F.dot(ref, T)))); const e2 = F.cross(T, ref); for (let i = 0; i < sides; i++) { const a = i / sides * TAU, u = [0, 1, 2].map(q => ref[q] * cos(a) + e2[q] * sin(a)), d = (x > l - .5 * c[3] ? c[3] : out(f, c, u, c[3] * 3)) * k, p = [0, 1, 2].map(q => c[q] + u[q] * d); if (open && x === 0) p[2] = 0; V.push(...p); N.push(...(nz ? nz(u, T) : grad(f, p))); K.push(kd); } };
  const sew = (a, b) => { for (let i = 0; i < sides; i++) { const j = (i + 1) % sides; I.push(a * sides + i, a * sides + j, b * sides + j, a * sides + i, b * sides + j, b * sides + i); } };
  for (let i = 0; i <= n; i++) { ring(l * i / n, i === n ? .97 : 1, 0); if (i) sew(i - 1, i); }
  const w = Math.max(.12, t.wall), q = n + 1; ring(l, .97, 1, (u, T) => T); ring(l, 1 - w, 1, (u, T) => T); sew(q, q + 1); ring(l, 1 - w, 2, u => F.mul(u, -1)); ring(l - 1.6 * pt(l)[3], (1 - w) * .9, 3, u => F.mul(u, -1)); sew(q + 2, q + 3);
  const c = pt(l - 1.6 * pt(l)[3]), z = V.length / 3; V.push(c[0], c[1], c[2]); N.push(...tan(l)); K.push(3); for (let i = 0; i < sides; i++) I.push((q + 3) * sides + i, (q + 3) * sides + (i + 1) % sides, z);
  const m = F.mesh(Float64Array.from(V), Uint32Array.from(I), { nrm: Float64Array.from(N) }); m.part = K; m.stack = [[n + 5, sides, 1]]; return m;
}
// fine blood vessels in the skin of half a body: trunks from its edge towards its pole, each with side branches, half sunk in it
function skinned(f, c, R, s, trunks, seed) {
  const rnd = F.rng(seed), list = [], step = .034 * R + .003, on = p => { const n = grad(f, p); return F.sub(p, F.mul(n, f(...p))); };
  const walk = (p, dir, r0, len, deep) => {
    const P = [], bend = (rnd() - .5) * 1.4; let turn = bend; for (let i = 0; i < len; i++) { const n = grad(f, p); let u = F.norm(F.sub(dir, F.mul(n, F.dot(dir, n)))); turn += (rnd() - .5) * 1.1 - .12 * turn; const w = F.cross(n, u), a = turn * .16; u = F.add(F.mul(u, cos(a)), F.mul(w, sin(a))); P.push([...p, n, r0 * (1 - .72 * i / len)]); dir = u; p = on(F.add(p, F.mul(u, step))); if (s * p[2] < .012) break; if (deep < 3 && i > 2 && i < len - 4 && rnd() < (deep ? .10 : .17)) { const b = (rnd() < .5 ? -1 : 1) * (.55 + .5 * rnd()); walk(p, F.add(F.mul(u, cos(b)), F.mul(F.cross(n, u), sin(b))), r0 * (1 - .72 * i / len) * .72, Math.round((len - i) * (.5 + .4 * rnd())), deep + 1); } }
    if (P.length > 5) list.push(P);
  };
  for (let i = 0; i < trunks; i++) { const a = (i + .7 * rnd()) / trunks * TAU, p = on([c[0] + .97 * R * cos(a), c[1] + .97 * R * sin(a), s * .05 * R]); walk(p, [-.35 * cos(a) + .8 * (rnd() - .5), -.35 * sin(a) + .8 * (rnd() - .5), s], .0145 * R + .0014, 34, 0); }
  return list.map(P => { const sides = 5, rows = Math.max(4, Math.ceil(P.length / 2)), V = [], I = []; for (let j = 0; j < rows; j++) { const q = P[Math.min(P.length - 1, Math.round(j * (P.length - 1) / (rows - 1)))], a = P[Math.max(0, Math.round(j * (P.length - 1) / (rows - 1)) - 1)], b = P[Math.min(P.length - 1, Math.round(j * (P.length - 1) / (rows - 1)) + 1)], T = F.norm(F.sub(b.slice(0, 3), a.slice(0, 3))), n = q[3], w = F.cross(T, n); for (let i = 0; i < sides; i++) { const e = i / sides * TAU + .3; V.push(...[0, 1, 2].map(k => q[k] + (n[k] * cos(e) + w[k] * sin(e) * 1.25) * q[4] * (j ? 1 : .6) + n[k] * q[4] * .15)); } }
    const e = P[P.length - 1]; V.push(e[0], e[1], e[2]); const z = rows * sides; for (let j = 0; j + 1 < rows; j++) for (let i = 0; i < sides; i++) { const a = j * sides + i, b = j * sides + (i + 1) % sides; I.push(a, b, b + sides, a, b + sides, a + sides); } for (let i = 0; i < sides; i++) I.push((rows - 1) * sides + i, (rows - 1) * sides + (i + 1) % sides, z);
    const m = F.mesh(Float64Array.from(V), Uint32Array.from(I)); m.stack = [[rows, sides, 0]]; F.paint(m, () => ({ col: L('#9a3038'), rough: .3 })); return m; });
}
// the part of a mesh on one side of the page's plane
function side(m, s) {
  const P = Array.from(m.pos), N = Array.from(m.nrm), I = [], H = new Map(), z = i => s * P[3 * i + 2];
  const mid = (a, b) => { const k = a < b ? a + ',' + b : b + ',' + a; if (H.has(k)) return H.get(k); const t = z(a) / (z(a) - z(b)), i = P.length / 3; for (let c = 0; c < 3; c++) { P.push(P[3 * a + c] + (P[3 * b + c] - P[3 * a + c]) * t); N.push(N[3 * a + c] + (N[3 * b + c] - N[3 * a + c]) * t); } P[3 * i + 2] = 0; H.set(k, i); return i; };
  for (let f = 0; f < m.idx.length; f += 3) { const v = [m.idx[f], m.idx[f + 1], m.idx[f + 2]], q = []; for (let e = 0; e < 3; e++) { const a = v[e], b = v[(e + 1) % 3]; if (z(a) >= 0) q.push(a); if ((z(a) >= 0) !== (z(b) >= 0)) q.push(mid(a, b)); } for (let e = 1; e + 1 < q.length; e++) I.push(q[0], q[e], q[e + 1]); }
  const u = new Map(), p = [], n = [], idx = I.map(i => { if (!u.has(i)) { u.set(i, p.length / 3); p.push(P[3 * i], P[3 * i + 1], P[3 * i + 2]); n.push(N[3 * i], N[3 * i + 1], N[3 * i + 2]); } return u.get(i); }); return F.mesh(Float64Array.from(p), Uint32Array.from(idx), { nrm: Float64Array.from(n) });
}
const flat = (c, z = 0, back = false) => { const n = c.v.length / 2, P = new Float64Array(3 * n), N = new Float64Array(3 * n), I = Uint32Array.from(c.t); for (let i = 0; i < n; i++) { P[3 * i] = c.v[2 * i]; P[3 * i + 1] = c.v[2 * i + 1]; P[3 * i + 2] = z; N[3 * i + 2] = back ? -1 : 1; } if (back) for (let i = 0; i < I.length; i += 3) { const t = I[i]; I[i] = I[i + 1]; I[i + 1] = t; } return F.mesh(P, I, { nrm: N }); };
// ------------------------------------------------- how each kind looks from outside: wet, fresh tissue
const web = (p, f, s) => { const a = Math.abs(F.fbm(N1, p[0] * f + s, p[1] * f, p[2] * f, 3)); return 1 - sm(.0, .11, a); };   // (fine blood vessels in a skin)
const SKIN = {
  follicle: (p, t) => { const big = t.stage === 'antral' ? 1 : t.stage === 'secondary' ? .6 : 0, m = cl(.5 + 1.3 * F.fbm(N2, p[0] * 4, p[1] * 4, p[2] * 4, 3)), q = cl(.5 + 1.5 * F.fbm(N1, p[0] * 13, p[1] * 13, p[2] * 13, 2)); return { col: mix3(mix3(L('#eec0b4'), L('#dc9a96'), m), L('#c97f80'), .35 * big * q), rough: .30 + .08 * m }; },
  albicans: (p, t, f) => { const g = sm(-.012, .004, f(p[0], p[1], p[2] * .97) + 0), m = cl(.5 + 1.2 * F.fbm(N2, p[0] * 9, p[1] * 9, p[2] * 9, 3)); return { col: mix3(L('#f5f0ec'), L('#dcb6b0'), .40 * m + .50 * g), rough: .20 + .12 * m }; },
  macrophage: p => ({ col: mix3(L('#ead9bd'), L('#c39f78'), cl(.5 + 1.3 * F.fbm(N2, p[0] * 40, p[1] * 40, p[2] * 40, 2))), rough: .42 }),
  cyst: (p, t) => ({ col: mix3(L('#b9cbd9'), L('#8fa9c2'), cl(.5 + F.fbm(N2, p[0] * 12, p[1] * 12, p[2] * 12, 2) + .5 * web(p, 12, t.id))), rough: .22 }),
};
const dist = (a, b) => hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const meshes = {}, arrays = {}, images = {}, meta = { W: CUT.W, H: CUT.H }, RB = 5.2;
for (const w of ['young', 'old']) {
  const C = CUT[w], s = w[0], T = LAY[w].things, body = [], inner = [], caps = [], tab = [];
  for (const k of ['h', 'e', 'map']) images[s + k] = fs.readFileSync(path.join(WORK, 'cut', `${w}-${k}.webp`));
  // the vessels' two halves, the widest first, each cut short where it would run into another or into a thing
  const laid = [], paths = new Map(), solids = T.filter(t => t.shape !== 'tube' && t.kind !== 'macrophage').map(t => [t.shape === 'round' ? round(t) : lobed(t), t]);
  const OPEN = { albicans: 1.12, cyst: 1.5, follicle: 1.2 }, lids = solids.filter(([, t]) => t.r[0] > .1).map(([f, t]) => { const n = C.nodes.find(n => n[0] === t.id), xs = C.caps[t.id].v.filter((_, i) => !(i % 2)), w = n[2] < 0 ? -1 : 1, hx = w < 0 ? Math.min(...xs) : Math.max(...xs), big = n[4] > .15, a = t.kind === 'follicle' && big ? 1.92 : OPEN[t.kind], c = cos(a), s = sin(a), up = (.25 + (big ? .2 : 0)) * n[4]; return (x, y, z) => { const d = x - hx, X = hx + d * c - w * z * s, Z = w * d * s + z * c - up; return Z < 0 ? 9 : f(X, y, Z); }; });
  const clear = (P, id, z, from) => { for (let i = 0; i < P.length; i++) { const p = P[i]; if (i >= from && (laid.some(([o, y, Q]) => y === z && o !== id && Q.some(q => dist(p, q) < p[3] + q[3] + .006)) || solids.some(([f]) => f(p[0], p[1], p[2]) < p[3] + .004) || (z > 0 && lids.some(f => f(p[0], p[1], p[2]) < p[3] + .01)))) return P.slice(0, i); } return P; };
  for (const t of T.filter(t => t.shape === 'tube').sort((a, b) => b.sec[2] - a.sec[2])) {
    const P = t.pts, j = P.findIndex(p => p[2] >= 0), k = -P[j - 1][2] / (P[j][2] - P[j - 1][2]), X = P[j].map((v, c) => P[j - 1][c] + (v - P[j - 1][c]) * k); X[2] = 0;
    paths.set(t.id, [[X, ...P.slice(j)], [X, ...P.slice(0, j).reverse()]].map((Q, i) => { let n = 1; while (n < Q.length - 1 && Math.abs(Q[n][2]) < 1.1 * X[3]) n++; Q = clear(Q, t.id, i ? -1 : 1, n); laid.push([t.id, i ? -1 : 1, Q]); return Q.length > 2 ? Q : null; }));
  }
  for (const t of T) {
    const id = t.id, kd = CUT.kinds.indexOf(t.kind), node = C.nodes.find(n => n[0] === id); if (!node) continue; const R = node[4], big = R > .15;
    const xs = C.caps[id].v.filter((_, i) => !(i % 2)); tab[id] = [t.shape === 'tube' ? node[2] : node[2] < 0 ? Math.min(...xs) : Math.max(...xs), node[3], R, kd];   // (a vessel: its middle in the page; the others: their outer edge, where the front half is hinged, and how far it opens)
    if (t.shape !== 'tube') { let a = [0, .9, 1.12, R > .15 ? 1.92 : 1.2, 1.5][kd]; if (R < .15) for (const o of C.nodes) if (o[4] > .15 && T[o[0]].kind === 'follicle') { const d = hypot(o[2] - node[2], o[3] - node[3]) - o[4]; if (d < .32 && (o[2] < 0 ? node[2] < o[2] + .1 : node[2] > o[2] - .1)) a = Math.min(a, .62); } tab[id][1] = a; }
    if (t.shape === 'tube') {
      const c = t.sort === 'vein' ? [L('#8a5470'), L('#5f3a58')] : [L('#cf7468'), L('#a8453f')], cols = m => { let i = 0; F.paint(m, p => { const k = m.part[i++], v = cl(.5 + 1.2 * F.fbm(N2, p[0] * 14, p[1] * 14, p[2] * 14, 3)); return k === 1 ? { col: mix3(L('#e3a29a'), L('#d07f7c'), v), rough: .35 } : k > 1 ? { col: L(k > 2 ? '#5d0f14' : '#8f2a2a'), rough: .22 } : { col: mix3(c[0], c[1], v), rough: .30 + .12 * v }; }); return m; };
      const sd = R > .06 ? 22 : R > .035 ? 16 : 12;
      for (const [P, z] of [[paths.get(id)[0], 1], [paths.get(id)[1], -1]]) if (P) {
        body.push(tag(cols(pipe(t, P, z, sd, z > 0 ? 1.0 : 1.3, true)), id, z > 0 ? 1 : 0)); const end = P[P.length - 1];
        for (const q of t.twigs) { let g = q.filter(p => p[2] * z > .012); if (g.length < 4 || g.length < .6 * q.length || dist(g[0], end) < 2.4 * end[3] || Math.min(...P.map(p => dist(p, g[0]) - p[3])) > .01) continue; g = clear(g, id, z, 3); if (g.length > 4) { body.push(tag(cols(pipe({ ...t, wob: t.wob * .4 }, g, z, sd > 16 ? 10 : 7, 2.0, false)), id, z > 0 ? 1 : 0)); laid.push([id, z, g]); } }
      }
      continue;
    }
    const f = t.shape === 'round' ? round(t) : lobed(t), o = [node[2], node[3], 0], far = t.r[0] * 1.6, det = t.kind === 'macrophage' ? [5, 14] : t.shape === 'lobed' ? [Math.round(10 + 46 * R), Math.round(40 + 190 * R)] : R > .3 ? [22, 84] : R > .15 ? [16, 60] : R > .08 ? [10, 36] : R > .045 ? [7, 24] : [5, 16];
    if (f(...o) > 0) throw new Error('the middle is outside: ' + id);
    for (const z of [1, -1]) { const m = half(f, o, z, det[0], det[1], far, t.kind === 'macrophage' ? p => .22 * R * Math.abs(N1(p[0] * 90, p[1] * 90, p[2] * 90)) : null); F.paint(m, p => SKIN[t.kind](p, t, f)); body.push(tag(m, id, z > 0 ? 1 : 0)); if (t.kind === 'follicle' && R > .08) for (const v of skinned(f, [node[2], node[3], 0], R, z, R > .3 ? 9 : R > .15 ? 7 : 4, 17 * id + z + 5)) body.push(tag(v, id, z > 0 ? 1 : 0)); }
    if (C.holes[id]) {
      const E = t.egg, hol = t.kind === 'cyst' ? (x, y, z) => f(x, y, z) + .011 : (x, y, z) => { const a = -(f(x, y, z) + t.theca + t.gran * (1 + .16 * waves0(9 * x, 9 * y))), e = hypot(x - E[0], y - E[1], z - E[2]) - E[3] - .043; return .020 * log(exp(-a / .020) + exp(-e / .020)); };
      let m; if (t.kind === 'cyst') m = F.merge([1, -1].map(z => half(hol, o, z, 8, 28, far))); else m = F.surface(F.custom(hol, t.c, t.r[0] * 1.05, 'h', 1.6), { cell: R > .3 ? .0135 : .0105, lip: 1.8 });
      m = F.flipped(m); F.paint(m, p => { const v = cl(.5 + 1.2 * F.fbm(N2, p[0] * 9, p[1] * 9, p[2] * 9, 3)), hill = E && hypot(p[0] - E[0], p[1] - E[1], p[2] - E[2]) < E[3] + .055 ? 1 : 0; return { col: t.kind === 'cyst' ? L('#cfdbe6') : mix3(mix3(L('#f0cdd4'), L('#d9a3c0'), v), L('#f3d6c0'), .5 * hill), rough: .46 }; });
      m = finish(m, { tris: t.kind === 'cyst' ? 0 : R > .3 ? 6400 : 3200, reach: .30, rays: 48, thick: .05 }); for (let i = 0; i < m.ao.length; i++) { m.ao[i] = .5 + .5 * m.ao[i]; m.sun[i] = .35 + .65 * m.sun[i]; }   // (its walls are thin and lit through)
      for (const z of [1, -1]) { const q = sided(m, z); inner.push(tag(q, id, z > 0 ? 1 : 0)); }
    }
  }
  for (const [id, c] of Object.entries(C.caps)) caps.push(tag(flat(c, 0), +id, 0), tag(flat(c, 0, true), +id, 1));
  const B = finish(F.merge(body), { reach: .10, rays: 40, thick: .12 });
  stacks(s, body, B); if (inner.length) meshes[s + 'inner'] = F.merge(inner); meshes[s + 'caps'] = F.merge(caps); meshes[s + 'sheet'] = flat(C.sheet); meshes[s + 'hollow'] = flat(C.hollow);
  arrays[s + 'thing'] = Float32Array.from({ length: 4 * tab.length }, (_, i) => (tab[i >> 2] || [0, 0, 0, 9])[i % 4]);
  // rings: x, y of every point; per ring: first point, points, kind, order
  const P = [], I = []; for (const r of C.rings) { I.push(P.length / 2, r.pts.length / 2, r.kind, r.order); P.push(...r.pts); } arrays[s + 'ringp'] = Float32Array.from(P); arrays[s + 'ring'] = Uint16Array.from(I);
  arrays[s + 'tile'] = Uint8Array.from(C.tiles.flatMap(t => [t[0], t[1], Math.round(t[2] * 255), t[3]]));
  arrays[s + 'node'] = Float32Array.from(C.nodes.flatMap(n => [n[2], n[3], n[4], n[1]])); arrays[s + 'edge'] = Uint16Array.from(C.edges.flat());
}
// (a mesh's one side with its paint and shade)
function sided(m, s) {
  const K = ['col', 'rough', 'ao', 'sun', 'thick'], q = side(m, s), T = new Map(), key = (x, y, z) => Math.round(x * 2e4) + ',' + Math.round(y * 2e4) + ',' + Math.round(z * 2e4), c = .02, G = new Map(); for (let i = 0; i < m.pos.length / 3; i++) { const p = F.at(m.pos, i), k = p.map(v => Math.floor(v / c)).join(); T.set(key(...p), i); (G.get(k) || G.set(k, []).get(k)).push(i); }
  const PER = { col: 3, rough: 1, ao: 1, sun: 1, thick: 1 }, n = q.pos.length / 3; for (const k of K) q[k] = new Float64Array(PER[k] * n);
  for (let i = 0; i < n; i++) { const p = F.at(q.pos, i); let j = T.get(key(...p)); if (j === undefined) { let b = 1e9; const [x, y, z] = p.map(v => Math.floor(v / c)); for (let a = -1; a < 2; a++) for (let d = -1; d < 2; d++) for (let e = -1; e < 2; e++) for (const g of G.get([x + a, y + d, z + e].join()) || []) { const r = hypot(m.pos[3 * g] - p[0], m.pos[3 * g + 1] - p[1], m.pos[3 * g + 2] - p[2]); if (r < b) { b = r; j = g; } } } for (const k of K) for (let e = 0; e < PER[k]; e++) q[k][PER[k] * i + e] = m[k][PER[k] * j + e]; }
  return q;
}
// the bodies, packed as what they are: stacks of rings (each: rings, sides, kind of stack, thing, half). A corner is told as the difference from the
// parallelogram of the three before it, in 32767ths of the box; colour and shade likewise, coarser. sets/page.js (unpack) puts them together again
function stacks(s, list, B) {
  const Q = 32767, n = B.pos.length / 3, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < 3 * n; i++) { lo[i % 3] = Math.min(lo[i % 3], B.pos[i]); hi[i % 3] = Math.max(hi[i % 3], B.pos[i]); } const size = Math.max(...hi.map((v, k) => v - lo[k]));
  const V = [0, 1, 2].map(k => i => Math.round((B.pos[3 * i + k] - lo[k]) / size * Q)); for (let k = 0; k < 3; k++) V.push(i => Math.round(63 * sqrt(cl(B.col[3 * i + k])))); const tm = Math.max(1e-9, B.thick.reduce((a, b) => Math.max(a, b), 0)); V.push(i => Math.round(31 * B.rough[i]), i => Math.round(63 * B.ao[i]), i => Math.round(31 * B.sun[i]), i => Math.round(15 * B.thick[i] / tm));
  const A = V.map(() => []), head = []; let o = 0;
  for (const m of list) { const [rows, sides, kind] = m.stack[0], c = m.pos.length / 3; head.push(rows, sides, kind, Math.round(m.uv[0] * 255), m.uv[1]); if (c !== rows * sides + 1) throw new Error('a stack that is none');
    V.forEach((f, k) => { for (let i = 0; i < c; i++) { const r = Math.floor(i / sides), e = i % sides, last = i === c - 1, a = r && !last ? f(o + i - sides) : last ? f(o + i - 1) : 0, b = e && !last ? f(o + i - 1) : 0, d = r && e && !last ? f(o + i - sides - 1) : 0, p = r && e && !last ? a + b - d : last ? a : r ? a : b; const q = f(o + i) - p; A[k].push(q >= 0 ? 2 * q : -2 * q - 1); } }); o += c; }
  const P = A.slice(0, 3).flat(); if (P.some(v => v > 65535)) throw new Error('a step too long'); arrays[s + 'blo'] = Uint8Array.from(P, v => v & 255); arrays[s + 'bhi'] = Uint8Array.from(P, v => v >> 8); arrays[s + 'bcol'] = Uint8Array.from(A.slice(3).flat()); arrays[s + 'bstack'] = Uint8Array.from(head); meta[s + 'body'] = { n: o, lo, size }; console.log(s, 'bodies', list.length, 'corners', o, 'triangles', B.idx.length / 3);
}
write('page', { meshes, arrays, images, meta });
