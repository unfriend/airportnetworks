// The end of a motor nerve on its muscle fibre, for sets/gap.js: data/gap.bin. Sources, sizes and what is drawn: src/notes/gap.md.
// usage: node packages/muscle/src/models/gap.mjs [--only plan|near|far|face|mols] [--pics <folder>]      ($MUSCLE_SRC: the folder with 10VS.cif.gz and 10VW.cif.gz)
// Unit: 1 micrometre. Near frame: x along the fibre, y up, z towards you; the cut is the plane z = 0 and the bud that is cut has its middle on it; (0, 0, 0) is the
// place of the fibre's skin under that bud, before it was pressed in. Everything on the muscle's side is one outline in the cut (grown: slit by slit),
// carried back into the depth along the same skin (carry), so the edges of the cut are as sharp as one likes to look.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { F, KEY, story, readCIF, pick, molecule, gridSurface } from '../../../../tools/forms/models.mjs';
const { write, src } = story(import.meta.url);
const { lin, clamp, mix, smooth, smin, smax, norm, sub, add, mul, mad, dot, cross, len, rng, noise3, fbm } = F;
const args = process.argv.slice(2), opt = (n, d) => { const i = args.indexOf(n); return i < 0 ? d : args[i + 1]; }, ONLY = opt('--only', ''), PICS = opt('--pics', '');
const t0 = Date.now(), say = (...a) => console.log(((Date.now() - t0) / 1000).toFixed(1).padStart(6) + ' s', ...a), hyp = Math.hypot;

// ================================================================ the plan ==
export const R = 8, LEAN = 20 * Math.PI / 180, YA = -R * Math.cos(LEAN), ZA = -R * Math.sin(LEAN);      // the fibre's radius, where on it the cut bud sits, its axis
export const T = .020, CLEFT = .088, VES = .0315;                                                           // a membrane's thickness, the gap, a bubble's radius
const C = [0, .40, 0], AX = [1.48, 1.12, 1.45], n1 = noise3(3), n2 = noise3(8), n3 = noise3(21);
// how far the bud's skin is from its middle, in a direction (a unit vector): a rounded, uneven body, a little flat below
const budR = (x, y, z) => { const p = 2.35, e = Math.pow(Math.pow(Math.abs(x) / AX[0], p) + Math.pow(Math.abs(y) / AX[1], p) + Math.pow(Math.abs(z) / AX[2], p), -1 / p); return e * (1 + .055 * n1(1.5 * x + 3, 1.5 * y, 1.5 * z) + .022 * n1(3.7 * x, 3.7 * y + 5, 3.7 * z)); };
const bud = (x, y, z) => { const a = x - C[0], b = y - C[1], c = z - C[2], l = hyp(a, b, c) || 1e-6; return l - budR(a / l, b / l, c / l); };
const fibreY = z => Math.sqrt(Math.max(0, R * R - (z - ZA) ** 2)) + YA;
// the muscle's skin without its folds: the fibre, a lip where the bud is pressed in, the hollow (minus inside)
const skinF = (x, y, z) => { const b = bud(x, y, z), lip = .17 * Math.exp(-(((b - .30) / .34) ** 2)); return smax(hyp(y - YA, z - ZA) - R - lip, CLEFT - b, .16); };
const slope = (f, x, y, z, h = .004) => [(f(x + h, y, z) - f(x - h, y, z)) / (2 * h), (f(x, y + h, z) - f(x, y - h, z)) / (2 * h)];

// the slits, grown from the hollow's wall into the muscle, all their tips a step at a time: each keeps clear of the others, bends, forks where there is room
function slits() {
  const r = rng(29), S = [], P = [], mouths = [];                                                           // P: every point laid down [x, y, half width, slit]
  // where they open: along the hollow, uneven
  const wall = a => { let l = 1.2; for (let i = 0; i < 24; i++) { const x = C[0] + l * Math.sin(a), y = C[1] - l * Math.cos(a); l += clamp(skinF(x, y, 0), -.05, .05); } return [C[0] + l * Math.sin(a), C[1] - l * Math.cos(a)]; };
  let a = -1.40, last = null; while (a < 1.44) { const p = wall(a); if (!last || hyp(p[0] - last[0], p[1] - last[1]) >= last[2]) { mouths.push([...p, a]); last = [...p, .185 + .10 * r()]; } a += .004; }
  mouths.forEach(([x, y, a], i) => { const g = norm([...slope(skinF, x, y, 0), 0]), low = Math.cos(a), q = .35 * (r() - .5); S.push({ id: i, x, y, d: norm([-g[0] + q * g[1] + .10 * Math.sin(a), -g[1] - q * g[0] - .12, 0]), L: (.62 + .42 * r()) * (.72 + .50 * Math.max(0, low)), s: 0, pts: [[x + .05 * g[0], y + .05 * g[1]], [x, y]], w: .0215 + .008 * r(), forks: 0, live: true, bend: (r() - .5) * .8 }); });
  const STEP = .02, near = (x, y, me) => { let b = 9, bx = 0, by = 0; for (const p of P) { if (p[3] === me.id || (me.of === p[3] && me.s < .16) || (p[4] === me.id && p[5] < .16)) continue; const d = hyp(p[0] - x, p[1] - y); if (d < b) { b = d; bx = x - p[0]; by = y - p[1]; } } return [b, bx, by]; };
  for (let it = 0; it < 120; it++) for (const s of S.slice()) {
    if (!s.live) continue; s.bend = clamp(s.bend * .97 + (r() - .5) * .34, -1.1, 1.1); let d = s.d; const c = Math.cos(s.bend * STEP * 1.6), q = Math.sin(s.bend * STEP * 1.6); d = [d[0] * c - d[1] * q, d[0] * q + d[1] * c, 0];
    const [b, bx, by] = near(s.x, s.y, s); if (b < .185) { const k = .16 * ((.185 - b) / .185) / Math.max(b, 1e-3); d = [d[0] + bx * k, d[1] + by * k, 0]; } d = norm([d[0], d[1] - .012, 0]);
    const x = s.x + d[0] * STEP, y = s.y + d[1] * STEP, room = near(x, y, s)[0]; if ((room < .092 && s.s > .12) || s.s >= s.L || y < -1.60 || skinF(x, y, 0) > -.02 && s.s > .3) { s.live = false; continue; }
    s.d = d; s.x = x; s.y = y; s.s += STEP; s.pts.push([x, y]); P.push([x, y, 0, s.id, s.of === undefined ? -1 : s.of, s.s]);
    if (s.forks < 2 && s.s > .22 && s.L - s.s > .16 && room > .150 && r() < .05) { s.forks++; const g = (r() < .5 ? -1 : 1) * (.38 + .30 * r()), e = Math.cos(g), h = Math.sin(g), nd = [d[0] * e - d[1] * h, d[0] * h + d[1] * e, 0]; S.push({ id: S.length, of: s.id, x, y, d: nd, L: (s.L - s.s) * (.7 + .5 * r()), s: 0, pts: [[x, y]], w: s.w * .95, forks: 1, live: true, bend: -g * .8 }); s.bend += g * .5; }
  }
  // their widths: narrow at the mouth, wider in the depth, round at the end; a few beads where they swell
  const seg = []; for (const s of S) { const n = s.pts.length; if (s.of !== undefined && n < 5) continue; const ph = r() * 6; for (let i = 0; i < n; i++) { const t = i / Math.max(1, n - 1), base = s.of === undefined; s.pts[i][2] = s.w * ((base ? .86 : 1) + .62 * smooth(.15, .9, t) + .16 * Math.sin(i * .42 + ph) + .10 * Math.sin(i * .93 + 2 * ph)); } for (let i = 1; i < n; i++) seg.push([...s.pts[i - 1], ...s.pts[i]]); }
  // slits that come out of another plane: rings by themselves, beside the ends of the others
  for (const s of S) { if (r() > .5) continue; const e = s.pts[s.pts.length - 1], g = (r() - .5) * 1.4, x = e[0] + s.d[0] * .13 + g * .05, y = e[1] + s.d[1] * .13; if (near(x, y, { id: -5, s: 9 })[0] < .080) continue; const l = .012 + .05 * r(); P.push([x, y, 0, -9, -1, 9]); seg.push([x - l * s.d[0], y - l * s.d[1], .024 + .012 * r(), x + l * s.d[0], y + l * s.d[1], .022 + .012 * r()]); }
  return { seg, mouths, S };
}
const FOLDS = slits();
const slitF = (() => { const G = new Map(), W = .25, key = (i, j) => i * 4096 + j; for (const s of FOLDS.seg) { const x0 = Math.min(s[0], s[3]) - W, x1 = Math.max(s[0], s[3]) + W, y0 = Math.min(s[1], s[4]) - W, y1 = Math.max(s[1], s[4]) + W; for (let i = Math.floor(x0 / W); i <= Math.floor(x1 / W); i++) for (let j = Math.floor(y0 / W); j <= Math.floor(y1 / W); j++) { const k = key(i + 99, j + 99), l = G.get(k); if (l) l.push(s); else G.set(k, [s]); } }
  return (x, y) => { let d = W; for (const s of G.get(key(Math.floor(x / W) + 99, Math.floor(y / W) + 99)) || []) { const ex = s[3] - s[0], ey = s[4] - s[1], t = clamp(((x - s[0]) * ex + (y - s[1]) * ey) / (ex * ex + ey * ey + 1e-12)); d = smin(d, hyp(x - s[0] - t * ex, y - s[1] - t * ey) - (s[2] + (s[5] - s[2]) * t), .012); } return d; }; })();
const muscle2 = (x, y) => smax(skinF(x, y, 0), -slitF(x, y), .062);                                       // minus inside the muscle, in the cut

// where a field crosses nothing, as chains of points (closed ones end where they begin), each point pulled onto the line
function outline(f, x0, y0, x1, y1, h) {
  const nx = Math.ceil((x1 - x0) / h) + 1, ny = Math.ceil((y1 - y0) / h) + 1, g = new Float32Array(nx * ny); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) g[j * nx + i] = f(x0 + i * h, y0 + j * h) || 1e-9;
  const next = new Map(), pt = new Map(), E = (i, j, v) => 2 * (j * nx + i) + v, P = (i, j, v) => { const k = E(i, j, v); if (!pt.has(k)) { const a = g[j * nx + i], b = v ? g[(j + 1) * nx + i] : g[j * nx + i + 1], t = a / (a - b); pt.set(k, v ? [x0 + i * h, y0 + (j + t) * h] : [x0 + (i + t) * h, y0 + j * h]); } return k; };
  for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const a = g[j * nx + i] < 0, b = g[j * nx + i + 1] < 0, c = g[(j + 1) * nx + i + 1] < 0, d = g[(j + 1) * nx + i] < 0, m = a + 2 * b + 4 * c + 8 * d; if (!m || m === 15) continue;
    const lo = () => P(i, j, 0), hi = () => P(i, j + 1, 0), le = () => P(i, j, 1), ri = () => P(i + 1, j, 1), go = (p, q) => next.set(p, q);      // (the inside on the left)
    if (m === 1) go(lo(), le()); else if (m === 2) go(ri(), lo()); else if (m === 3) go(ri(), le()); else if (m === 4) go(hi(), ri()); else if (m === 5) { go(lo(), le()); go(hi(), ri()); } else if (m === 6) go(hi(), lo()); else if (m === 7) go(hi(), le()); else if (m === 8) go(le(), hi()); else if (m === 9) go(lo(), hi()); else if (m === 10) { go(ri(), lo()); go(le(), hi()); } else if (m === 11) go(ri(), hi()); else if (m === 12) go(le(), ri()); else if (m === 13) go(lo(), ri()); else if (m === 14) go(le(), lo());
  }
  const into = new Set(next.values()), out = [], done = new Set(), walk = s => { const l = []; let k = s; while (k !== undefined && !done.has(k)) { done.add(k); l.push(pt.get(k)); k = next.get(k); } return { pts: l, closed: k === s }; };
  for (const k of next.keys()) if (!into.has(k)) out.push(walk(k)); for (const k of next.keys()) if (!done.has(k)) out.push(walk(k));
  for (const l of out) for (const p of l.pts) for (let q = 0; q < 3; q++) { const e = f(p[0], p[1]), d = [(f(p[0] + .002, p[1]) - f(p[0] - .002, p[1])) / .004, (f(p[0], p[1] + .002) - f(p[0], p[1] - .002)) / .004], m = d[0] * d[0] + d[1] * d[1] + 1e-6; p[0] -= .8 * e * d[0] / m; p[1] -= .8 * e * d[1] / m; }
  return out.filter(l => l.pts.length > 6);
}
// fewer points on a chain: close together where it bends. turn: most it may turn in one step, most: the longest step
function thinned(l, turn, most, least = .004) {
  const P = l.pts, n = P.length, out = [P[0]]; let ang = 0, run = 0; const dir = i => { const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)]; return Math.atan2(b[1] - a[1], b[0] - a[0]); }; let was = dir(0);
  for (let i = 1; i < n; i++) { let d = dir(i) - was; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; was = dir(i); ang += Math.abs(d); run += hyp(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); const mo = typeof most === 'function' ? most(P[i]) : most; if ((ang > turn && run > least) || run > mo || (i === n - 1 && !l.closed)) { out.push(P[i]); ang = run = 0; } }
  return { pts: out, closed: l.closed };
}
const XE = 3.6;   // how far to either side the outline is followed
function plan() {
  const raw = outline(muscle2, -XE, -2.6, XE, 1.0, .006), main = raw.find(l => !l.closed && l.pts.length > 400), rings = raw.filter(l => l.closed && l.pts.length > 8); if (main.pts[0][0] < main.pts[main.pts.length - 1][0]) throw new Error('the outline runs the wrong way');
  say(`the cut: ${FOLDS.mouths.length} slits, ${FOLDS.S.length} branches, ${rings.length} rings; outline ${main.pts.length} points, ${raw.length} chains`); return { main, rings, raw };
}
// a quick picture of a function of the plane, to look at
export function pic(name, w, h, fn) { if (!PICS) return; fs.mkdirSync(PICS, { recursive: true }); const b = Buffer.alloc(3 * w * h); for (let j = 0, k = 0; j < h; j++) for (let i = 0; i < w; i++, k += 3) { const c = fn(i, j); for (let q = 0; q < 3; q++) b[k + q] = clamp(Math.round(c[q]), 0, 255); } execFileSync('convert', ['-size', `${w}x${h}`, '-depth', '8', 'rgb:-', path.join(PICS, name)], { input: b, maxBuffer: 1 << 28 }); }

const PLAN = plan();
if (ONLY === 'plan') { const S = 220; pic('plan.png', 5.6 * S, 3.4 * S, (i, j) => { const x = i / S - 2.8, y = 1.6 - j / S, b = bud(x, y, 0), m = y > .9 ? 1 : muscle2(x, y); return Math.abs(b + T / 2) < T / 2 ? [60, 90, 120] : b < 0 ? [170, 190, 205] : Math.abs(m + T / 2) < T / 2 ? [70, 20, 16] : m < 0 ? [190, 110, 96] : [238, 236, 230]; }); }

// ============================================================== mesh tools ==
// a heap of points and triangles: v(place, colour, roughness, normal, uv) gives a number
function heap() {
  const P = [], N = [], K = [], G = [], U = [], I = [], h = { I,
    v(p, col = [.5, .5, .5], rough = .5, n = null, uv = null) { P.push(p[0], p[1], p[2]); N.push(...(n || [0, 0, 0])); K.push(...col); G.push(rough); U.push(...(uv || [0, 0])); return G.length - 1; },
    tri(a, b, c) { I.push(a, b, c); }, quad(a, b, c, d) { I.push(a, b, c, a, c, d); }, at: i => [P[3 * i], P[3 * i + 1], P[3 * i + 2]], n: () => G.length,
    done({ own = true, uv = true, join = false } = {}) { const m = F.mesh(P, I, own ? { nrm: N } : {}); if (!own && join) F.normals(m, true); m.col = Float32Array.from(K); m.rough = Float32Array.from(G); if (uv) m.uv = Float32Array.from(U); return m; } };
  return h;
}
const tone = (c, k) => c.map(v => v * k), blend = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const without = (m, bad) => { const T = []; for (let f = 0; f < m.idx.length; f += 3) { const c = [0, 1, 2].map(k => (m.pos[3 * m.idx[f] + k] + m.pos[3 * m.idx[f + 1] + k] + m.pos[3 * m.idx[f + 2] + k]) / 3); if (!bad(c)) T.push(m.idx[f], m.idx[f + 1], m.idx[f + 2]); } return F.picked(m, Uint32Array.from(T)); };
// a polygon with holes as triangles (ears cut off one by one; holes joined on by a bridge). loops: lists of [x, y], the first the outside
function fillPoly(loops) {
  const pts = [], area = l => { let s = 0; for (let i = 0; i < l.length; i++) { const a = l[i], b = l[(i + 1) % l.length]; s += a[0] * b[1] - b[0] * a[1]; } return s / 2; }, ids = loops.map((l, q) => { let o = l.slice(); if ((area(o) > 0) !== (q === 0)) o.reverse(); return o.map(p => { pts.push(p); return pts.length - 1; }); });
  let ring = ids[0]; const cr = (a, b, c) => (pts[b][0] - pts[a][0]) * (pts[c][1] - pts[a][1]) - (pts[b][1] - pts[a][1]) * (pts[c][0] - pts[a][0]);
  const holes = ids.slice(1).map(h => { let k = 0; h.forEach((p, i) => { if (pts[p][0] > pts[h[k]][0]) k = i; }); return h.slice(k).concat(h.slice(0, k)); }).sort((a, b) => pts[b[0]][0] - pts[a[0]][0]);
  const crosses = (a, b) => { for (let i = 0; i < ring.length; i++) { const c = ring[i], d = ring[(i + 1) % ring.length]; if (c === a || c === b || d === a || d === b) continue; if ((cr(a, b, c) > 0) !== (cr(a, b, d) > 0) && (cr(c, d, a) > 0) !== (cr(c, d, b) > 0)) return true; } for (const h of holes) for (let i = 0; i < h.length; i++) { const c = h[i], d = h[(i + 1) % h.length]; if (c === a || c === b || d === a || d === b) continue; if ((cr(a, b, c) > 0) !== (cr(a, b, d) > 0) && (cr(c, d, a) > 0) !== (cr(c, d, b) > 0)) return true; } return false; };
  while (holes.length) { const h = holes[0]; let best = -1, bd = 1e9, bh = 0; for (let q = 0; q < h.length; q += Math.max(1, h.length >> 3)) for (let i = 0; i < ring.length; i++) { const d = hyp(pts[ring[i]][0] - pts[h[q]][0], pts[ring[i]][1] - pts[h[q]][1]); if (d < bd && !crosses(h[q], ring[i])) { const a = ring[(i + ring.length - 1) % ring.length], b = ring[(i + 1) % ring.length], c = ring[i], in1 = cr(a, c, h[q]) > 0, in2 = cr(c, b, h[q]) > 0, cv = cr(a, c, b) > 0; if (!(cv ? in1 && in2 : in1 || in2)) continue; bd = d; best = i; bh = q; } } holes.shift(); if (best < 0) continue; const t = h.slice(bh).concat(h.slice(0, bh)); ring = ring.slice(0, best + 1).concat(t, [t[0], ring[best]], ring.slice(best + 1)); }
  const out = [], inside = (a, b, c, p) => { const P = pts[p]; if (p === a || p === b || p === c) return false; for (const q of [a, b, c]) if (pts[q][0] === P[0] && pts[q][1] === P[1]) return false; return cr(a, b, p) >= 0 && cr(b, c, p) >= 0 && cr(c, a, p) >= 0; };
  let L = ring.slice(), stuck = 0, i = 0; while (L.length > 3 && stuck < 2 * L.length) { const n = L.length, a = L[(i + n - 1) % n], b = L[i % n], c = L[(i + 1) % n], k = cr(a, b, c); let ok = k > 1e-12; if (ok) for (const p of L) if (inside(a, b, c, p)) { ok = false; break; } if (ok || (stuck > n && Math.abs(k) <= 1e-9)) { if (k > 1e-12) out.push(a, b, c); L.splice(i % n, 1); stuck = 0; i = (i + 1) % Math.max(1, L.length); } else { i = (i + 1) % n; stuck++; } }
  if (L.length === 3) out.push(...L); else if (L.length > 3) say('fillPoly: left over', L.length); return { pts, tri: out };
}
// triangles between points of the plane (Delaunay, by Bowyer and Watson), those whose middle is not wanted left out
function net2(pts, keep) {
  const n = pts.length, B = 1e3, P = pts.concat([[-B, -B], [B, -B], [0, B]]); let T = [[n, n + 1, n + 2]]; const circ = t => { const [a, b, c] = t.map(i => P[i]), d = 2 * (a[0] * (b[1] - c[1]) + b[0] * (c[1] - a[1]) + c[0] * (a[1] - b[1])), A = a[0] ** 2 + a[1] ** 2, E = b[0] ** 2 + b[1] ** 2, G = c[0] ** 2 + c[1] ** 2, x = (A * (b[1] - c[1]) + E * (c[1] - a[1]) + G * (a[1] - b[1])) / d, y = (A * (c[0] - b[0]) + E * (a[0] - c[0]) + G * (b[0] - a[0])) / d; t.x = x; t.y = y; t.r = (a[0] - x) ** 2 + (a[1] - y) ** 2; return t; }; circ(T[0]);
  const ord = pts.map((p, i) => i).sort((a, b) => pts[a][0] - pts[b][0]);
  for (const i of ord) { const p = P[i], E = new Map(), K = []; for (const t of T) { if ((p[0] - t.x) ** 2 + (p[1] - t.y) ** 2 < t.r * (1 + 1e-12)) for (let k = 0; k < 3; k++) { const a = t[k], b = t[(k + 1) % 3], q = b * 1e5 + a; if (E.has(q)) E.delete(q); else E.set(a * 1e5 + b, [a, b]); } else K.push(t); } for (const [a, b] of E.values()) K.push(circ([a, b, i])); T = K; }
  return T.filter(t => t.every(i => i < n) && keep((P[t[0]][0] + P[t[1]][0] + P[t[2]][0]) / 3, (P[t[0]][1] + P[t[1]][1] + P[t[2]][1]) / 3)).map(t => { const [a, b, c] = t; return (P[b][0] - P[a][0]) * (P[c][1] - P[a][1]) - (P[b][1] - P[a][1]) * (P[c][0] - P[a][0]) > 0 ? [a, b, c] : [a, c, b]; });
}
const EDGE = 8;
// the cut edge of a membrane: a band inside the line, a little proud of the cut. side: +1 the band lies to the left of the way the line goes; uv.x: across, uv.y: 1
function ribbon(h, line, closed, side, w, high, z, colour, { n: nOf = null } = {}) {
  const n = line.length, ids = []; let run = 0; { let s = 0, at = 0, b = 1e9; for (let i = 0; i < n; i++) { if (i) s += hyp(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]); const d = hyp(line[i][0] - HX, line[i][1] + .7); if (d < b) { b = d; at = s; } } run = EDGE * (1 + Math.ceil(at / EDGE)) + EDGE / 2 - at; }   // (the pattern along an edge repeats after EDGE: where it does, one piece is wrong, and that is never near the place we go close to)
  for (let i = 0; i < n; i++) { if (i) run += hyp(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]);
    const a = line[closed ? (i + n - 1) % n : Math.max(0, i - 1)], b = line[closed ? (i + 1) % n : Math.min(n - 1, i + 1)], p = line[i], t = norm([b[0] - a[0], b[1] - a[1], 0]), q = nOf ? nOf(p) : [-t[1] * side, t[0] * side], c = typeof colour === 'function' ? colour(p, i) : colour, W = typeof w === 'function' ? w(p, i) : w;
    ids.push([0, .32, .68, 1].map((k, j) => h.v([p[0] + q[0] * W * k, p[1] + q[1] * W * k, z + (j === 1 || j === 2 ? high : 0)], c, .5, norm([q[0] * (j < 2 ? -.8 : .8) * (j % 3 ? .55 : 1), q[1] * (j < 2 ? -.8 : .8) * (j % 3 ? .55 : 1), j % 3 ? 1 : .5]), [k, .52 + .48 * (run % EDGE) / EDGE])));
  }
  for (let i = 0; i < (closed ? n : n - 1); i++) { const A = ids[i], B = ids[(i + 1) % n]; for (let j = 0; j < 3; j++) if (side > 0) h.quad(A[j], B[j], B[j + 1], A[j + 1]); else h.quad(A[j], A[j + 1], B[j + 1], B[j]); }
}
// a thin thread through points: a flat band turned to the front, its shade that of a round one
function strand(h, pts, r, col, rough = .6, ends = true) {
  const n = pts.length; let a0, b0; for (let i = 0; i < n; i++) { const t = sub(pts[Math.min(n - 1, i + 1)], pts[Math.max(0, i - 1)]), l = hyp(t[0], t[1]) || 1e-9, s = [-t[1] / l, t[0] / l, 0], w = ends && (i === 0 || i === n - 1) ? r * .35 : r, a = h.v(mad(pts[i], s, w), col, rough, norm([s[0] * .75, s[1] * .75, .66]), [0, 0]), b = h.v(mad(pts[i], s, -w), col, rough, norm([-s[0] * .75, -s[1] * .75, .66]), [0, 0]); if (i) h.quad(a0, b0, b, a); a0 = a; b0 = b; }
}
const ico = (() => { const memo = []; return n => { if (memo[n]) return memo[n]; const t = (1 + Math.sqrt(5)) / 2; let V = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map(norm), T = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]]; for (let q = 0; q < n; q++) { const M = new Map(), mid = (a, b) => { const k = a < b ? a * 1e5 + b : b * 1e5 + a; if (!M.has(k)) { V.push(norm(add(V[a], V[b]))); M.set(k, V.length - 1); } return M.get(k); }; T = T.flatMap(([a, b, c]) => { const x = mid(a, b), y = mid(b, c), z = mid(c, a); return [[a, x, z], [b, y, x], [c, z, y], [x, y, z]]; }); } return memo[n] = { V, T }; }; })();
// a lump: a ball pulled about. shape(d) gives how far the skin is in the direction d
function lump(h, at, shape, col, level = 1, rough = .6, uv = [0, 0]) { const { V, T } = ico(level), o = h.n(); for (const d of V) { const p = mad(at, d, 1); const l = shape(d), q = [at[0] + d[0] * (l[0] ?? l), at[1] + d[1] * (l[1] ?? l), at[2] + d[2] * (l[2] ?? l)]; h.v(q, typeof col === 'function' ? col(q) : col, rough, l.length ? norm([d[0] / l[0], d[1] / l[1], d[2] / l[2]]) : d, uv); } for (const t of T) h.tri(o + t[0], o + t[1], o + t[2]); }

// ======================================================= the muscle's side ==
const COL = { mus: lin('#8e4438'), musDeep: lin('#7a3a31'), crest: lin('#6a2620'), musEdge: lin('#eab79f'), nerve: lin('#7e9cb2'), nerveIn: lin('#5d7f98'), nerveEdge: lin('#d6e6ee'), glia: lin('#93876f'), gliaEdge: lin('#cdc2a6'), ves: lin('#a9c0cf'), bar: lin('#22364a'), mito: lin('#7d6f86'), mitoIn: lin('#4a4460'), fil: lin('#8aa6b6'), felt: lin('#dccbb0') };
const FAR = { nerve: lin('#5f6b74'), film: lin('#5d4a3d'), wrap: lin('#a18b68') };   // from outside: wet, darker
// a point of the cut, carried back to the depth z along the muscle's skin: it keeps its distance to the skin, and drifts sideways as folds do
const DRIFT = noise3(77), ROWS = [0, -.03, -.08, -.16, -.28, -.45, -.68, -.95];
const drift = (x, y, z) => { const d = -z; return smooth(0, .5, d) * (.13 * DRIFT(x * .9, 3, z * 1.5) + .05 * DRIFT(x * 2.6 + 9, y * 1.2, z * 3)) + .20 * d * Math.sin(x * 1.7 + .6); };
function carry(p, rows = ROWS) {
  const e = skinF(p[0], p[1], 0), out = []; let x = p[0], y = p[1], was = 0;
  for (const z of rows) { for (let q = 0; q < (z ? 8 : 0); q++) { const g = slope(skinF, x, y, z), m = g[0] * g[0] + g[1] * g[1] + .02, v = clamp(skinF(x, y, z) - e, -.03, .03); x -= v * g[0] / m; y -= v * g[1] / m; } const s = drift(p[0], p[1], z), g = norm([...slope(skinF, x, y, z), 0]), ds = s - was; was = s; x -= g[1] * ds; y += g[0] * ds; out.push([x, y, z]); }
  return out;
}
const crestness = (x, y) => smooth(-.30, -.03, skinF(x, y, 0));                                          // 1 on the crests, 0 in the depth of the folds
function muscleNear() {
  const lines = [{ ...thinned(PLAN.main, .22, p => (skinF(p[0], p[1], 0) > -.2 ? .045 : .085)), main: true }, ...PLAN.rings.map(l => thinned(l, .4, .08))]; say('the outline:', lines.map(l => l.pts.length).join(' '));
  const h = heap(), e = heap(), loops = [];
  for (const L of lines) {
    const n = L.pts.length, path = L.pts.map(p => carry(p)), deep = L.pts.map(p => -skinF(p[0], p[1], 0)), rowsOf = i => (deep[i] < .16 ? ROWS.length : 5), id = [];
    for (let i = 0; i < n; i++) { const c = crestness(...L.pts[i]), under = Math.abs(L.pts[i][0]) < 1.9 ? 1 : .3; id.push(path[i].slice(0, rowsOf(i)).map((p, k) => h.v(p, blend(deep[i] > .3 ? COL.musDeep : COL.mus, COL.crest, .75 * c * under), .55, null, [clamp(deep[i] / 1.4), .25]))); }
    for (let i = 0; i < (L.closed ? n : n - 1); i++) { const a = id[i], b = id[(i + 1) % n], m = Math.min(a.length, b.length); for (let k = 0; k < m - 1; k++) h.quad(a[k], a[k + 1], b[k + 1], b[k]); }
    ribbon(e, L.pts, L.closed, 1, p => thin(p[0]), .0045, .0015, COL.musEdge); loops.push(L);
  }
  const wall = h.done({ own: false });
  return { wall, edge: e.done(), loops };
}

// ======================================================== the nerve's side ==
// the bud's skin straight below or above a place, and the way out of it there
const budY = (x, z, up = -1) => { let y = C[1] + up * AX[1]; for (let i = 0; i < 40; i++) { const e = bud(x, y, z); if (Math.abs(e) < 1e-6) break; y -= up * clamp(e, -.1, .1) * .9; } return y; };
const budN = (x, y, z, h = .004) => norm([bud(x + h, y, z) - bud(x - h, y, z), bud(x, y + h, z) - bud(x, y - h, z), bud(x, y, z + h) - bud(x, y, z - h)]);
const onBud = d => { const r = budR(...d); return [C[0] + d[0] * r, C[1] + d[1] * r, C[2] + d[2] * r]; };
// where the story goes in close: three bubbles in the cut itself, over the mouth of a fold with a crest on either side (HX: that mouth). Membranes are 20 nm thick here so that they show from
// far off; round this place they thin down to 11.5 (really about 8), or the bubbles would be all skin
const HX = FOLDS.mouths.map(m => m[0]).reduce((b, x) => (Math.abs(x + .03) < Math.abs(b + .03) ? x : b), 9), HERO = [[0, .0365], [.136, .0325], [-.134, .0345]];   // [how far from HX, radius]: in the order in which they open
const thin = (x, z = 0) => mix(.0115, T, smooth(.24, .46, hyp(x - HX, z * .8)));
// the dense bars, over the mouths of the folds: { x, z: where its front end is, dir: which way it runs, len }; the bubbles that wait on either side of each
const BARS = (() => {
  const M = FOLDS.mouths.map(m => m[0]).filter(x => Math.abs(x) < 1.25), nearest = x => M.reduce((b, m) => (Math.abs(m - x) < Math.abs(b - x) ? m : b), 9), out = [];
  for (const [x, a, l] of [[-.98, .10, .30], [-.50, -.12, .37], [.42, .16, .30], [.90, -.10, .34]]) out.push({ x: nearest(x), z: 0, dir: [Math.sin(a), -Math.cos(a)], len: l });
  out.push({ x: HX - .215, z: -.066, dir: [1, 0], len: .43, hero: true });   // (the bar behind the three, along the cut)
  for (const [x, z, a, l] of [[-.74, -.52, .7, .24], [-.26, -.60, -.5, .30], [.20, -.56, .3, .26], [.66, -.55, -.9, .24], [-.05, -.92, 1.2, .24], [.95, -.62, .2, .2], [-1.12, -.62, -.3, .2]]) out.push({ x, z, dir: [Math.sin(a), -Math.cos(a)], len: l });
  return out;
})();
const DOCK = (() => {   // [x, z, bar, plane?]
  const out = HERO.map(([d, r0]) => [HX + d, 0, 0, true, r0]), r = rng(41); BARS.forEach((b, q) => { const n = Math.max(2, Math.floor(b.len / .074)), s = [b.dir[1], -b.dir[0]]; for (let i = 0; i < n; i++) for (const w of [-1, 1]) { const u = b.z ? (i + .3) * .074 + .010 * (r() - .5) : i * .074 + (i ? .008 * (r() - .5) : 0), off = w * (VES + .017 + .004 * r()), x = b.x + b.dir[0] * u + s[0] * off, z = b.z ? b.z + b.dir[1] * u + s[1] * off : i ? Math.min(-.066, b.dir[1] * u + s[1] * off) : 0; if (out.some(o => hyp(o[0] - x, o[1] - z) < .064) || (b.hero && z > -.08)) continue; out.push([b.z || i ? x : b.x + off, z, q, b.z === 0 && i === 0]); } });
  return out;
})();
// those that open: seven in the cut itself, the rest behind it, the nearest first
const OPEN = (() => { const cut = DOCK.filter(d => d[3] && !d[4]), rest = DOCK.filter(d => !d[3]).sort((a, b) => b[1] + .1 * Math.abs(b[0]) - a[1] - .1 * Math.abs(a[0])), skip = new Set([1, 4, 6]), r = rng(5), out = [...DOCK.filter(d => d[4]), ...cut.filter((d, i) => !skip.has(i)), ...rest.filter((d, i) => i < 40 && r() < .60).slice(0, 19)]; return out; })();
const PATCH = .092, HPATCH = .0668, patchOf = o => (o[4] ? HPATCH : PATCH), rOf = o => o[4] || VES;   // how far round an opening bubble the skin is its own (sets/gap.js draws it)
// how round the skin is at a site, along the two ways its patch lies (the turn sets/gap.js gives it): the skin at u is k u u further in
const roundOf = s => { const m = mul(s.n, -1), v = [m[2], 0, -m[0]], turn = e => { const a = cross(v, e), b = cross(v, a); return [0, 1, 2].map(i => e[i] + a[i] + b[i] / (1 + m[1])); }, d = PATCH * .85; return [turn([1, 0, 0]), turn([0, 0, 1])].map(u => { let k = 0, n = 0; for (const g of [-1, 1]) { const p = mad(s.p, u, g * d); let h = 0; for (let i = 0; i < 40; i++) { const e = bud(p[0] + m[0] * h, p[1] + m[1] * h, p[2] + m[2] * h); if (Math.abs(e) < 1e-6) break; h += clamp(e, -.05, .05); } k += h / d / d; n++; } return clamp(k / n, 0, 1); }); };
const siteOf = ([x, z]) => { const y = budY(x, z), n = budN(x, y, z); if (z === 0) { n[2] = 0; const l = hyp(n[0], n[1]); n[0] /= l; n[1] /= l; } return { p: [x, y, z], n }; };

// the bud's skin as a flat map: a direction d from its middle, d.z <= 0 (or >= 0: the front), laid out round (0, 0, -1); its rim is the circle of radius 1
const toMap = d => { const l = Math.acos(clamp(Math.abs(d[2]), 0, 1)) / (Math.PI / 2), m = hyp(d[0], d[1]) || 1; return [l * d[0] / m, l * d[1] / m]; };
const fromMap = (q, back) => { const l = Math.min(1, hyp(q[0], q[1])), a = l * Math.PI / 2, m = l || 1; return [Math.sin(a) * q[0] / m, Math.sin(a) * q[1] / m, (back ? -1 : 1) * Math.cos(a)]; };
function budSkin(back) {
  const pts = [], holes = [], r = rng(back ? 12 : 13), rim = [];
  if (back) for (const o of OPEN) { const s = siteOf(o), [u, v] = F.onb(s.n), ring = []; const pr = patchOf(o), nr = o[4] ? 40 : 18; for (let k = 0; k < nr; k++) { const a = k / nr * 6.28318, p = mad(mad(s.p, u, pr * Math.cos(a)), v, pr * Math.sin(a)); if (o[3] && p[2] > -.002) continue; ring.push(toMap(norm(sub(p, C)))); } holes.push({ c: toMap(norm(sub(s.p, C))), ring, p: s.p, plane: o[3], r: pr }); pts.push(...ring); }
  const inHole = (x, y, more = 0) => holes.length && (() => { const p = onBud(fromMap([x, y], back)); return holes.some(h => len(sub(p, h.p)) < h.r + more); })();
  // the rim: close together (its line is seen from close by), with gaps where a bubble opens in the cut
  const N = 460; for (let i = 0; i < N; i++) { const a = i / N * 6.28318, q = [Math.cos(a), Math.sin(a)], low = q[1] < -.25; if (!low && i % 3) continue; if (inHole(q[0], q[1], -.0005)) continue; rim.push(q); pts.push(q); }
  if (back) for (const h of holes) if (h.plane) for (const s of [-1, 1]) { let a0 = Math.atan2(h.c[1], h.c[0]), a = a0; while (inHole(Math.cos(a), Math.sin(a), 0)) a += s * .0005; const q = [Math.cos(a), Math.sin(a)]; rim.push(q); pts.push(q); }
  const fine = p => { const d = fromMap(p, back), low = smooth(-.1, -.7, d[1]); return back ? mix(.085, .030, low * smooth(-1, -.5, d[2])) : mix(.10, .075, low); };
  const G = F.poisson({ box: [-1, -1, 1, 1], inside: (x, y) => hyp(x, y) < .985 && !inHole(x, y, .012) }, (x, y) => fine([x, y]), r); pts.push(...G);
  const tri = net2(pts, (x, y) => hyp(x, y) < .99995 && !inHole(x, y)), h = heap(), lineOf = q => onBud(fromMap(q, back));
  const outC = (p, d) => { const low = smooth(.25, -.55, d[1]); return tone(back ? blend(lin('#8d9ba3'), COL.nerve, low) : FAR.nerve, 1 + (back ? .10 : .16) * n2(p[0] * 5, p[1] * 5, p[2] * 5)); };
  const skin = (off0, col, flip, rough) => { const o = h.n(); for (const q of pts) { const d = fromMap(q, back), p = onBud(d), n = budN(...p); if (hyp(q[0], q[1]) > .9999) { n[2] = 0; const l = hyp(n[0], n[1]); n[0] /= l; n[1] /= l; } const off = off0 ? (p[1] < 0 ? thin(p[0], p[2]) : T) : 0; h.v(mad(p, n, -off), col(p, d), rough, flip ? mul(n, -1) : n, [0, .06]); } for (const [a, b, c] of tri) if ((back ? 1 : 0) !== (flip ? 1 : 0)) h.tri(o + a, o + c, o + b); else h.tri(o + a, o + b, o + c); };
  skin(0, outC, false, back ? .5 : 0); if (back) skin(T, (p, d) => tone(COL.nerveIn, .95 + .16 * n2(p[0] * 9, p[1] * 9, p[2] * 9)), true, .6);
  const m = h.done({ uv: !!back });
  if (!back) return { skin: m };
  // the cut edge: runs of the rim between the gaps
  rim.sort((a, b) => Math.atan2(a[1], a[0]) - Math.atan2(b[1], b[0])); const e = heap(); let run = []; const runs = []; let start = rim.findIndex((q, i) => { const p = rim[(i + rim.length - 1) % rim.length]; return hyp(q[0] - p[0], q[1] - p[1]) > .05; }); if (start < 0) start = 0;
  for (let i = 0; i < rim.length; i++) { const q = rim[(start + i) % rim.length], w = run[run.length - 1]; if (w && hyp(q[0] - w[0], q[1] - w[1]) > .05) { runs.push(run); run = []; } run.push(q); } runs.push(run);
  for (const l of runs) { const P = l.map(lineOf); ribbon(e, P, false, 1, p => (p[1] < 0 ? thin(p[0]) : T), .0045, .0012, (p, i) => COL.nerveEdge, { n: p => { const n = budN(p[0], p[1], 0), k = hyp(n[0], n[1]); return [-n[0] / k, -n[1] / k]; } }); }
  return { skin: m, edge: e.done(), runs: runs.length };
}
// ----------------------------------------------------------- what is in it --
const POWER = [   // the mitochondria the cut goes through: middle, direction, half length, radius
  [[.20, .74], [1, .22], .34, .150], [[-.50, .70], [.35, 1], .20, .140], [[.66, 1.02], [1, -.45], .12, .125], [[-.08, 1.10], [1, .1], .16, .105], [[-.86, .30], [.2, 1], .07, .115], [[.80, .52], [.6, -1], .03, .110]];
const BEHIND = [[[-.15, .55, -.62], [1, .3, -.2], .30, .13], [[.50, .30, -.75], [.3, 1, .1], .22, .13], [[-.75, .85, -.55], [1, .5, -.3], .20, .12], [[.35, 1.05, -.60], [1, -.2, .3], .26, .12]];
const capsule = (x, y, [c, d, l, r]) => { const e = norm([...d, 0]), a = clamp((x - c[0]) * e[0] + (y - c[1]) * e[1], -l, l); return hyp(x - c[0] - a * e[0], y - c[1] - a * e[1]) - r; };
function power() {
  const body = heap(), e = heap(), M = COL.mito;
  POWER.forEach((m, q) => {
    const [c, d0, l, r] = m, nn = noise3(100 + q), d = norm([...d0, 0]), s = [-d[1], d[0]], f = (x, y) => capsule(x, y, m) - .018 * nn(x * 7, y * 7, 1), L = thinned(outline(f, c[0] - l - r - .05, c[1] - l - r - .05, c[0] + l + r + .05, c[1] + l + r + .05, .006)[0], .24, .05), n = L.pts.length, foot = p => clamp((p[0] - c[0]) * d[0] + (p[1] - c[1]) * d[1], -l, l), mid = p => { const a = foot(p); return [c[0] + a * d[0], c[1] + a * d[1]]; };
    // its back: the outline drawn in to its own middle line
    const rows = [0, .25, .5, .72, .88, .97, 1].map(k => { const w = Math.sqrt(1 - k * k), id = []; for (const p of L.pts) { const o = mid(p), n3 = norm([(p[0] - o[0]) * w, (p[1] - o[1]) * w, -r * k]); id.push(body.v([o[0] + (p[0] - o[0]) * w, o[1] + (p[1] - o[1]) * w, -r * k * 1.05], tone(M, 1 + .12 * nn(p[0] * 12, p[1] * 12, k * 3)), .5, n3)); } return id; });
    for (let k = 0; k < rows.length - 1; k++) for (let i = 0; i < n; i++) { const j = (i + 1) % n; body.quad(rows[k][i], rows[k + 1][i], rows[k + 1][j], rows[k][j]); }
    // its cut face, a little sunk; the outer skin, the inner one, and the folds of the inner one that run in from it, each stopping short
    const inset = (P, w) => P.map((p, i) => { const g = norm([(f(p[0] + .003, p[1]) - f(p[0] - .003, p[1])), (f(p[0], p[1] + .003) - f(p[0], p[1] - .003)), 0]); return [p[0] - g[0] * w, p[1] - g[1] * w]; }), I = inset(L.pts, .022), G = fillPoly([I]), o = body.n(); for (const p of G.pts) body.v([p[0], p[1], -.012], tone(COL.mitoIn, 1), .7, [0, 0, 1]); for (let i = 0; i < G.tri.length; i += 3) body.tri(o + G.tri[i], o + G.tri[i + 1], o + G.tri[i + 2]);
    ribbon(e, L.pts, true, 1, .0095, .003, .0005, lin('#bfb2c6')); ribbon(e, I, true, 1, .0085, .003, -.004, lin('#9d87a6'));
    // (between the two a dark groove)
    const o2 = body.n(); L.pts.forEach((p, i) => { body.v([p[0], p[1], -.002], tone(COL.mitoIn, .7), .7, [0, 0, 1]); body.v([I[i][0], I[i][1], -.010], tone(COL.mitoIn, .7), .7, [0, 0, 1]); }); for (let i = 0; i < n; i++) { const j = (i + 1) % n; body.quad(o2 + 2 * i, o2 + 2 * j, o2 + 2 * j + 1, o2 + 2 * i + 1); }
    const g = rng(60 + q), end = l + r - .03; let a = -end + .02, way = 1; while (a < end) { const half = Math.sqrt(Math.max(0, (r - .026) ** 2 - Math.max(0, Math.abs(a) - l) ** 2)); if (half > .03) { const tilt = (g() - .5) * .35, far = (g() < .22 ? .86 : .15 + .62 * g()) * half, P = [], K = 8; for (let k = 0; k <= K; k++) { const u = way * (half + .004 - (half + far) * k / K), w = .010 * Math.sin(u * 34 + q + a * 9), x = a + tilt * u + w; P.push([c[0] + d[0] * x + s[0] * u, c[1] + d[1] * x + s[1] * u]); } const wd = p => .0125; const O = P.map((p, i) => { const b = P[Math.min(K, i + 1)], z = P[Math.max(0, i - 1)], t = norm([b[0] - z[0], b[1] - z[1], 0]), wi = .0045 * (i === K ? .3 : 1 + .35 * Math.sin(i * 1.3 + a * 20)); return [[p[0] - t[1] * wi, p[1] + t[0] * wi], [p[0] + t[1] * wi, p[1] - t[0] * wi]]; }); const id = O.map(([x, y], i) => [e.v([x[0], x[1], -.006], lin('#9d87a6'), .5, norm([-(y[0] - x[0]), -(y[1] - x[1]), .004]), [0, 1]), e.v([P[i][0], P[i][1], .0005], lin('#b3a0b8'), .5, [0, 0, 1], [.5, 1]), e.v([y[0], y[1], -.006], lin('#9d87a6'), .5, norm([y[0] - x[0], y[1] - x[1], .004]), [1, 1])]); for (let i = 0; i < K; i++) { for (const j of [0, 1]) { e.quad(id[i][j], id[i][j + 1], id[i + 1][j + 1], id[i + 1][j]); } } } a += .021 + .013 * g(); way = g() < .8 ? -way : way; }
  });
  BEHIND.forEach(([c, d0, l, r], q) => { const nn = noise3(140 + q), d = norm(d0), m = F.loft({ rows: 12, sides: 14, at: (t, a) => { const u = (t * 2 - 1), k = Math.min(1, Math.max(0, (Math.abs(u) * (l + r) - l) / r)), w = r * Math.sqrt(Math.max(0, 1 - k * k)) * (1 + .1 * nn(u * 3, Math.cos(a), Math.sin(a))), [x, y] = F.onb(d); return add(mad(c, d, u * (l + r)), add(mul(x, w * Math.cos(a)), mul(y, w * Math.sin(a)))); } }); for (let i = 0, o = body.n(); i < m.pos.length / 3; i++) { body.v(F.at(m.pos, i), tone(M, .9), .5, F.at(m.nrm, i)); if (i === m.pos.length / 3 - 1) for (let k = 0; k < m.idx.length; k += 3) body.tri(o + m.idx[k], o + m.idx[k + 1], o + m.idx[k + 2]); } });
  return { body: body.done(), edge: e.done() };
}
const inPower = (x, y, z, w) => POWER.some(m => { const f = capsule(x, y, m) + m[3], r = m[3]; return hyp(Math.max(0, f), z) < r + w; }) || BEHIND.some(([c, d0, l, r]) => { const d = norm(d0), q = sub([x, y, z], c), a = clamp(dot(q, d), -l, l); return len(mad(q, d, -a)) < r + w; });
// the bubbles: those that lie free in the bud and those the cut goes through. [x, y, z, radius]
function bubbles() {
  const r = rng(91), V = [], cut = [], H = new Map(), W = .08, key = (x, y, z) => Math.floor(x / W) + 512 * (Math.floor(y / W) + 512 * Math.floor(z / W)), put = v => { const k = key(...v), l = H.get(k); if (l) l.push(v); else H.set(k, [v]); }, free = (x, y, z, d) => { for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let c = -1; c < 2; c++) for (const v of H.get(key(x + a * W, y + b * W, z + c * W)) || []) if (hyp(v[0] - x, v[1] - y, v[2] - z) < d) return false; return true; };
  const used = new Set(OPEN.map(o => DOCK.indexOf(o))), dock = [];
  DOCK.forEach((d, i) => { const s = siteOf(d), p = mad(s.p, s.n, -(thin(s.p[0], s.p[2]) + rOf(d) + .0015)); put([...p, rOf(d)]); if (used.has(i)) return; if (d[3]) cut.push([p[0], p[1], 0, VES]); else dock.push([...p, VES]); });
  const barAt = BARS.map(b => { const x = b.x + b.dir[0] * b.len / 2, z = b.z + b.dir[1] * b.len / 2; return [x, budY(x, z) + .1, z]; }), rho = (x, y, z) => { let m = 9; for (const b of barAt) m = Math.min(m, hyp(x - b[0], (y - b[1]) * .8, z - b[2])); return Math.exp(-((m / .31) ** 2)) + .085 * smooth(1.35, .5, y) * (1 + n3(x * 2.4, y * 2.4, z * 2.4)) + .012; };
  const inside = (x, y, z, w) => bud(x, y, z) < -(T + w) && !inPower(x, y, z, w + .008);
  for (let i = 0; i < 9000 && cut.length < 68; i++) { const x = (r() * 2 - 1) * 1.4, y = -.7 + 2.2 * r(), z = (r() - .5) * .036, w = VES * (r() < .10 ? 1.36 : .76 + .44 * r()); if (r() > 1.25 * rho(x, y, 0) || !inside(x, y, 0, w + .003) || !free(x, y, 0, .034 + w + .003) || (Math.abs(x - HX) < .24 && y < budY(x, 0) + .15)) continue; put([x, y, 0, w]); cut.push([x, y, z, w]); }
  for (let i = 0; i < 90000 && V.length < 720; i++) { const x = (r() * 2 - 1) * 1.4, y = -.75 + 2.2 * r(), z = -.036 - 1.05 * Math.pow(r(), 1.35), w = VES * (r() < .05 ? 1.4 : .74 + .46 * r() * (.6 + .4 * r())); if (r() > rho(x, y, z) || !inside(x, y, z, w + .003) || !free(x, y, z, .034 + w) || (z > -.075 && Math.abs(x - HX) < .27 && y < budY(x, z) + .17)) continue; put([x, y, z, w]); V.push([x, y, z, w]); }
  const near8 = v => { let n = 0; for (const o of V) { const d = hyp(o[0] - v[0], o[1] - v[1], o[2] - v[2]); if (d > 0 && d < .15) n += (1 - d / .15) * (o[2] > v[2] || o[1] > v[1] ? 1.4 : .6); } return n; };
  for (const v of [...V, ...dock]) v.push(clamp(1.08 - .085 * near8(v), .35, 1));
  say(`bubbles: ${V.length} free, ${dock.length} waiting, ${cut.length} cut, ${OPEN.length} open`); return { free: V, dock, cut };
}
// the dark stuff of the bars: knobs in a row on the skin's inner face, with short pegs towards the bubbles beside it; and fine threads that tether the bubbles
function bars() { const h = heap(), r = rng(17); for (const b of BARS.filter(b => !b.hero)) for (let u = b.z ? 0 : .004; u < b.len; u += .024) { const x = b.x + b.dir[0] * u + .004 * (r() - .5), z = Math.min(-.010, b.z + b.dir[1] * u), y = budY(x, z), n = budN(x, y, z), p = mad([x, y, z], n, -(T + .014 + .006 * r())), w = .018 + .006 * r(), s = r() * 6, tall = .030 + .012 * r(), g = noise3(Math.floor(r() * 999)); lump(h, p, d => { const k = 1 + .28 * g(d[0] * 2 + s, d[1] * 2, d[2] * 2); return [w * k, tall * k, .0155 * k]; }, tone(COL.bar, .85 + .3 * r()), b.z || u > .16 ? 0 : 1, .75); }
  return h.done(); }
function threads(V) {
  const h = heap(), r = rng(23), all = [...V.free, ...V.dock], ok = p => p[2] < -.004 && bud(...p) < -.034 && !inPower(p[0], p[1], p[2], .002), wav = (a, b, n, w) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, k = Math.sin(Math.PI * t) * w, s = a[0] * 60 + b[1] * 40; return [mix(a[0], b[0], t) + k * Math.sin(s + t * 5), mix(a[1], b[1], t) + k * Math.cos(s * 1.3 + t * 4), Math.min(-.003, mix(a[2], b[2], t) + k * Math.sin(s * .7 + t * 3))]; });
  let n = 0; for (let i = 0; i < 9000 && n < 330; i++) { const a = all[Math.floor(r() * all.length)]; if (a[2] < -.34 && r() < .8) continue; const b = all[Math.floor(r() * all.length)], d = hyp(a[0] - b[0], a[1] - b[1], a[2] - b[2]); if (a === b || d > .20 || d < .068) continue; const P = wav(a, b, 4, .012); if (!P.slice(1, -1).every(ok)) continue; strand(h, P, .0021, tone(COL.fil, .7 + .5 * r()), .7, false); n++; }
  // longer ones of the scaffold, through the clear parts
  for (let i = 0; i < 4000 && n < 420; i++) { const a = [(r() * 2 - 1) * 1.3, -.4 + 1.8 * r(), -.02 - .4 * r()], t = r() * 6.28, l = .16 + .3 * r(), b = [a[0] + l * Math.cos(t), a[1] + l * Math.sin(t), a[2] - .1 * r()]; if (hyp(a[0], a[1] + .3) < .8 && r() < .6) continue; const P = wav(a, b, 6, .03); if (!P.every(ok)) continue; strand(h, P, .0026, tone(COL.fil, .55 + .3 * r()), .7); n++; }
  return h.done();
}

// the bubbles the cut goes through: their back halves as bowls, their skin's cut edge a ring; what is in them shows
function cups(V) {
  const h = heap(), r = rng(37); for (const [x, y, z0, w] of V.cut) { const N = hyp(x - HX, y + .6) < .75 ? 24 : 12   /* (rounder where we pass close by) */, t = .0085, c = tone(COL.ves, .88 + .24 * r()), rot = r() * 6, z = 0, sq = 1 + .10 * (r() - .5), P = (l, a, d) => [x + l * Math.cos(a + rot) * sq, y + l * Math.sin(a + rot) / sq, z - d];
    const ring = (l, d, n, col, uv) => Array.from({ length: N }, (_, k) => { const a = k / N * 6.28318; return h.v(P(l, a, d), col, .5, norm([n[0] * Math.cos(a + rot), n[0] * Math.sin(a + rot), n[1]]), uv); }), join = (A, B) => { for (let k = 0; k < N; k++) h.quad(A[k], A[(k + 1) % N], B[(k + 1) % N], B[k]); };
    const e0 = ring(w, 0, [.8, .6], lin('#b9cbd6'), [0, 1]), e1 = ring(w - t * .5, -.0025, [0, 1], lin('#c9d8e0'), [.5, 1]), e2 = ring(w - t, 0, [-.8, .6], lin('#b9cbd6'), [1, 1]); join(e0, e1); join(e1, e2);
    const li = w - t, m = lin('#5fae90'), a0 = ring(li, .0005, [-1, .1], tone(m, .9), [0, 0]), a1 = ring(li * .72, li * .69, [-.72, .69], tone(m, .62), [0, 0]), c0 = h.v([x, y, z - li], tone(m, .5), .6, [0, 0, 1], [0, 0]); join(a0, a1); for (let k = 0; k < N; k++) h.tri(a1[k], a1[(k + 1) % N], c0);
    const b0 = ring(w, .0005, [1, 0], c, [0, 0]), b1 = ring(w * .75, w * .66, [.75, -.66], c, [0, 0]); join(b1, b0); }
  return h.done();
}
// the glial cell's thin cap over the bud: from a wandering lower edge over the top. back: the half behind the cut, with its cut edge
const gliaT = d => .034 + .022 * (1 + n1(d[0] * 2.2 + 7, d[1] * 2.2, d[2] * 2.2)) + .05 * smooth(.55, 1, d[1]), gliaLow = d => -.06 + .16 * n2(d[0] * 2.1, 4, d[2] * 2.1) + .05 * n3(d[0] * 7, 2, d[2] * 7);
function glia(back) {
  const pts = [], r = rng(back ? 51 : 52), okay = (x, y, m = 0) => { const d = fromMap([x, y], back); return d[1] > gliaLow(d) + m; };
  for (let i = 0; i < 260; i++) { const a = i / 260 * 6.28318, q = [Math.cos(a), Math.sin(a)]; if (okay(...q)) pts.push(q); }
  // its lower edge, walked along
  for (let i = 0; i < 90; i++) { const a = Math.PI * i / 89, dir = [Math.cos(a), 0, (back ? -1 : 1) * Math.sin(a)]; let y = 0; for (let k = 0; k < 20; k++) { const c = Math.sqrt(1 - y * y); y = clamp(gliaLow([dir[0] * c, y, dir[2] * c]), -.6, .6); } const c = Math.sqrt(1 - y * y), q = toMap([dir[0] * c, y, dir[2] * c]); if (hyp(...q) < .999) pts.push(q); }
  const edge = pts.length; pts.push(...F.poisson({ box: [-1, -1, 1, 1], inside: (x, y) => hyp(x, y) < .97 && okay(x, y, .03) }, () => (back ? .13 : .12), r));
  const tri = net2(pts, (x, y) => hyp(x, y) < .9999 && okay(x, y, -.012)), h = heap(), col = p => tone(back ? COL.glia : FAR.film, 1 + .12 * n1(p[0] * 4, p[1] * 4, p[2] * 4));
  for (const side of [1, 0]) { const o = h.n(); for (const q of pts) { const d = fromMap(q, back), p = onBud(d), n = budN(...p), low = smooth(0, .22, d[1] - gliaLow(d)), t = gliaT(d) * (.25 + .75 * low); if (hyp(...q) > .9999) { n[2] = 0; const l = hyp(n[0], n[1]); n[0] /= l; n[1] /= l; } h.v(mad(p, n, .030 + (side ? t : 0)), col(p), back ? .5 : 1, side ? n : mul(n, -1)); } for (const [a, b, c] of tri) if ((back ? 1 : 0) !== (side ? 0 : 1)) h.tri(o + a, o + c, o + b); else h.tri(o + a, o + b, o + c); if (!back) break; }
  if (back) { const P = [], W = []; for (let i = 0; i <= 200; i++) { const a = -.2 + (Math.PI + .4) * i / 200, d = [Math.cos(a), Math.sin(a), 0]; if (d[1] < gliaLow(d)) continue; const low = smooth(0, .22, d[1] - gliaLow(d)), p = onBud(d), n = budN(...p), k = hyp(n[0], n[1]); W.push([gliaT(d) * (.25 + .75 * low), n[0] / k, n[1] / k]); P.push([p[0] + n[0] / k * (.030 + W[W.length - 1][0]), p[1] + n[1] / k * (.030 + W[W.length - 1][0])]); }
    let j = 0; ribbon(h, P, false, 1, (p, i) => W[i][0], .003, .001, COL.gliaEdge, { n: p => { let b = 0, bd = 9; for (let i = Math.max(0, j - 3); i < P.length; i++) { const e = hyp(P[i][0] - p[0], P[i][1] - p[1]); if (e < bd) { bd = e; b = i; } if (e < 1e-9) break; } j = b; return [-W[b][1], -W[b][2]]; } }); }
  return h.done();
}
// the felt in the gap (the basal lamina): a loose mat of fine threads half way between the two skins, dipping into the mouths of the folds
const NEARX = .16;   // (where the closest view goes, along the fibre: src/sets/gap.js, PV)
const soft = (P, n) => { const o = [], at = i => P[clamp(i, 0, P.length - 1)]; for (let i = 0; i < P.length - 1; i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2); for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t; o.push([0, 1, 2].map(q => .5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t2 + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t3))); } } o.push(P[P.length - 1]); return o; };
function felt() {
  const h = heap(), r = rng(71), mid = (x, z) => { const y = budY(x, z), n = budN(x, y, z); return mad([x, y, z], n, CLEFT * .5); }, ok = (x, z) => { const y = budY(x, z); return y < .35; };
  let n = 0; for (let i = 0; i < 9000 && n < 190; i++) { const front = n < 90, x = (r() * 2 - 1) * 1.34, z = front ? -.035 - .10 * r() : -.1 - .5 * r(); if (!ok(x, z) || hyp(x - HX, z) < 1.05) continue; const P = [], off = .030 * (r() - .5); let a = r() * 6.28, px = x, pz = z; for (let k = 0; k < 8; k++) { if (!ok(px, pz)) break; const m = mid(px, pz), q = budN(...m), o = off + .012 * Math.sin(k * .8 + n); P.push([m[0] + q[0] * o, m[1] + q[1] * o, Math.min(-.003, m[2])]); a += (r() - .5) * .9; px += .019 * Math.cos(a); pz = Math.min(-.004, pz + .012 * Math.sin(a)); } if (P.length < 4) continue; strand(h, Math.abs(P[3][0] - NEARX) < .16 && P[0][2] > -.10 ? soft(P, 3) : P, .0015 + .0009 * r(), tone(COL.felt, .30 + .25 * r()), .8); n++; }
  return h.done();
}

// ================================================= the fibre, the nerve ==
// where the buds sit: along the fibre (x), round it (angle from its top towards you), how big. The first is the one that is cut
const YAX = YA, at3 = (x, a, h) => [x, YA + (R + h) * Math.cos(a), ZA + (R + h) * Math.sin(a)];
// [along, round, size, which way it is long, how much longer]: flat swellings of the branches, sunk in the fibre to their middle (scanning pictures: ovals in shallow gutters, close together)
const BUDS = [[0, LEAN, 1.42, 0, 1], [-6.6, .47, 1.45, .5, 1.25], [6.6, .45, 1.40, -.5, 1.28], [-3.5, .04, 1.40, .9, 1.22], [3.3, .03, 1.36, -.2, 1.32], [9.3, .15, 1.12, .4, 1.40], [-9.7, .22, 1.15, -.4, 1.35], [.5, -.33, 1.25, .1, 1.35], [-6.6, -.13, 1.15, .2, 1.35], [6.4, -.19, 1.12, 0, 1.35], [-8.2, .82, 1.12, .9, 1.35], [8.4, .78, 1.10, -.9, 1.35]];
const FROM = [-11.8, 18.6, -.8], HEEL = [-5.0, 3.55, -3.7];   // the branch comes from here (MUSCLE_DATA.join.end.from); its wrapping ends here, close over the fibre
const budF = ([x, a, r, phi, el], p) => { const n = [0, Math.cos(a), Math.sin(a)], d = sub(p, at3(x, a, .12 * r)), h = dot(d, n), t = dot(d, [0, -Math.sin(a), Math.cos(a)]), c = Math.cos(phi), s = Math.sin(phi), u = d[0] * c + t * s, v = t * c - d[0] * s, q = hyp(u / (r * el), v / (r * .92), h / (r * (h > 0 ? .56 : .60))); return (q - 1) * r * .66 - .11 * r * n2(p[0] * 1.3 + 4 * x, p[1] * 1.3, p[2] * 1.3) - .04 * r * n3(p[0] * 2.9, p[1] * 2.9 + x, p[2] * 2.9); };
const tubeF = (pts, w) => p => { let b = 9; for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], c = pts[i], e = sub(c, a), t = clamp(dot(sub(p, a), e) / dot(e, e)); b = Math.min(b, len(sub(p, mad(a, e, t))) - mix(w[i - 1], w[i], t)); } return b; };
const curve = (P, n = 12) => { const o = []; for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)]; for (let k = 0; k < n; k++) { const t = k / n; o.push([0, 1, 2].map(q => .5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t))); } } o.push(P[P.length - 1]); return o; };
// the bare branches: they lie on the fibre, half in it, from ending to ending; only the first comes down from the wrapping
const TWIGS = (() => {   // [points, half widths]
  const mk = (P, a, b) => { const c = curve(P); return [c, c.map((e, i) => { const t = i / (c.length - 1); return mix(a, b, t) * (.84 + .16 * Math.sin(t * 9 + P[0][0]) + .10 * Math.sin(t * 21 + P[0][1])); })]; };
  const link = (i, j, w = .27, bow = .12) => { const a = BUDS[i], b = BUDS[j], P = [0, .33, .67, 1].map((t, k) => at3(mix(a[0], b[0], t), mix(a[1], b[1], t) + (k % 3 ? bow * (k === 1 ? 1 : .4) : 0), k % 3 ? .30 : .2)); return mk(P, w * 1.25, w * 1.12); }, fork = at3(-2.1, -.17, .24);
  return [mk([HEEL, [-4.35, 2.35, -4.0], at3(-3.2, -.18, .85), fork], .56, .38), mk([fork, at3(-2.8, -.07, .2), at3(-3.5, .03, .2)], .34, .30), mk([fork, at3(-1.0, -.27, .2), at3(.5, -.33, .2)], .33, .30), mk([fork, at3(-1.2, -.02, .3), [-.42, .62, -1.48]], .32, .30), link(3, 1, .28, .05), link(1, 10, .24, .10), link(3, 8, .26, .06), link(8, 6, .24, -.08), link(7, 4, .27, -.07), link(4, 2, .27, .04), link(4, 9, .24, -.06), link(9, 5, .24, .06), link(2, 11, .23, .08)];
})();
// where the glial cell's thin film lies over them, 0 to 1 (.5: its edge): over the branches nearly everywhere, over the endings in patches with frayed edges
const FILM = (() => { const T1 = [], tube = p => { let b = 9; for (const [P] of TWIGS) for (let i = 1; i < P.length; i += 2) { const d = hyp(P[i][0] - p[0], P[i][1] - p[1], P[i][2] - p[2]); if (d < b) b = d; } return b; }; return p => { const c = .62 * n1(p[0] * .55 + 11, p[1] * .55, p[2] * .55 + 3) + .30 * n2(p[0] * 1.7 + 5, p[1] * 1.7, p[2] * 1.7) + .16 * n3(p[0] * 4.4, p[1] * 4.4, p[2] * 4.4); return clamp(.46 + .85 * c + .42 * smooth(1.0, .35, tube(p)) - .30 * smooth(9.5, 12, Math.abs(p[0]))); }; })();
const SOMA = [-.9, -.24, .30];   // (its body: a low cushion with the nucleus in it, on the fibre behind the endings)
const nuclei = [[-2.4, -.95, 5.2, 1.7, .55], [5.2, -.72, 5.0, 1.6, .5], [-9.2, .55, 5.4, 1.7, .6], [10.6, .92, 5.6, 1.7, .6], [1.6, 1.28, 5.0, 1.5, .5], [-19, .1, 5.6, 1.8, .6], [22, -.3, 5.6, 1.8, .6], [-27, 1.2, 5.6, 1.8, .6], [31, 1.0, 5.6, 1.8, .6], [-14, 2.4, 5.6, 1.8, .6], [16, 2.9, 5.6, 1.8, .6], [-40, -.2, 5.6, 1.8, .6], [44, .4, 5.6, 1.8, .6]];
const nucleus = (x, a) => { let k = 0; for (const [u, b, l, w, h] of nuclei) { let d = a - b; d -= 2 * Math.PI * Math.round(d / (2 * Math.PI)); const q = ((x - u) / l) ** 2 + (d * R / w) ** 2; k = Math.max(k, h * Math.sqrt(Math.max(0, 1 - q * .8)) * smooth(1.25, .3, q)); } return k; };
// the fibre's skin round about: the same skin as in the cut, with a dent under every bud; no part where the near skin is
// (longer to the right: we go along it that way when we leave)
const LIFT = .46;   // (how high the rim round the cut bud stands while it is whole: sets/gap.js lets it down before it opens it)
function fibre() {
  const TF = TWIGS.slice(1).map(([p, w]) => [tubeF(p, w), p[0], p[p.length - 1]]), BARE = p => { let d = 9; for (const [f, a, b] of TF) if (Math.min(hyp(p[0] - a[0], p[2] - a[2]), hyp(p[0] - b[0], p[2] - b[2])) < 4.5) d = Math.min(d, f(p)); return d; };
  const L = 86, L2 = 190, W = Math.PI * R, r = rng(8), dent = (x, a) => Math.min(...BUDS.map(([u, b, s]) => hyp(x - u, (a - b) * R) - s)), dens = (x, w) => { const a = w / R, d = dent(x, a), e = hyp(x, w - LEAN * R); return clamp(Math.min(.24 + .34 * Math.max(0, d - .5), x > 46 && x < 142 ? 1.2 : 1.5 + .035 * Math.max(0, Math.abs(x) - 18)), .22, 3.4) * (e < 2.2 ? .7 : 1); };
  const pts = []; for (let i = 0; i <= 150; i++) { const x = -L + (L + L2) * i / 150; pts.push([x, -W], [x, W]); } for (let i = 1; i < 30; i++) for (const x of [-L, L2]) pts.push([x, -W + 2 * W * i / 30]);
  const G = F.poisson({ box: [-L, -W, L2, W], inside: (x, w) => x > .8 - L && x < L2 - .8 && Math.abs(w) < W - .5 }, (x, w) => dens(x, w), r); pts.push(...G);
  // (a row along the cut's own line, so that the front half ends on it)
  const cutLine = []; for (let i = -40; i <= 40; i++) cutLine.push([i * .09, LEAN * R]);
  const all = pts.filter(p => Math.abs(p[1] - LEAN * R) > .05 || Math.abs(p[0]) > 3.7).concat(cutLine), tri = net2(all, () => true), h = heap(), big = noise3(400), fine = noise3(401);
  for (const [x, w] of all) {
    const a = w / R, n = [0, Math.cos(a), Math.sin(a)]; let q = R; const far = smooth(8.5, 16, Math.abs(x)) + smooth(.9, 1.8, Math.abs(a - .1)) * smooth(7, 3, Math.abs(x)); q *= 1 + .040 * Math.min(1, far) * big(x * .07, Math.cos(a) * 1.1, Math.sin(a) * 1.1);
    // (further along it is the stretch round the ending over again, without the nerve: four turns of the skin's picture on. The next scene has that stretch, src/models/sarco.mjs)
    const on = smooth(34, 50, x), x2 = x - 76.8, far2 = on > 0 ? smooth(8.5, 16, Math.abs(x2)) + smooth(.9, 1.8, Math.abs(a - .1)) * smooth(7, 3, Math.abs(x2)) : 0; if (on > 0) q = mix(q, R * (1 + .040 * Math.min(1, far2) * big(x2 * .07, Math.cos(a) * 1.1, Math.sin(a) * 1.1)), on);
    let y = YA + q * n[1], z = ZA + q * n[2]; const nu = mix(nucleus(x, a), on > 0 ? nucleus(x2, a) : 0, on); y += nu * n[1]; z += nu * n[2];
    let rise = 0, most = 0; const free = 1 - smooth(4.7, 3.6, Math.abs(x)) * smooth(-1.35, -.92, z);   // (no raised rims of the others where the near skin and the cut's edge are)
    for (const b of BUDS) { const p = [x, y, z]; if (hyp(x - b[0], (a - b[1]) * R) > 4.6) continue; if (b === BUDS[0]) { if (hyp(x, (a - LEAN) * R) < 2.9) { for (let k = 0; k < 30; k++) { const e = skinF(x, y, z); if (Math.abs(e) < 1e-4) break; y -= clamp(e, -.08, .08) * n[1]; z -= clamp(e, -.08, .08) * n[2]; } } const e = bud(x, y, z); rise = Math.max(rise, smooth(.02, .30, e) * Math.exp(-((Math.max(0, e - .30) / .62) ** 2))); }
      else { const e = budF(b, p), lip = .34 * free * Math.exp(-(((e - .26) / (e > .26 ? .62 : .30)) ** 2)); const more = Math.max(0, lip - most); most = Math.max(most, lip); y += more * n[1]; z += more * n[2]; for (let k = 0; k < 40; k++) { const e2 = CLEFT - budF(b, [x, y, z]); if (e2 <= 0) break; y -= Math.min(.10, e2) * n[1]; z -= Math.min(.10, e2) * n[2]; } } }
    if (Math.abs(x) < 12 && Math.abs(a) < 1.3) { const e = BARE([x, y, z]); if (e < 1.2) { const up = .15 * free * Math.exp(-(((e - .16) / .30) ** 2)); y += up * n[1]; z += up * n[2]; for (let k = 0; k < 12; k++) { const e2 = .03 - BARE([x, y, z]); if (e2 <= 0 || hyp(y - YA, z - ZA) < R - .14) break; y -= Math.min(.08, e2) * n[1]; z -= Math.min(.08, e2) * n[2]; } } }
    { const k = .014 * smooth(3.62, 3.45, Math.abs(x)) * smooth(-.93, -.84, z) * smooth(.0, -.03, z); y -= k; }   // (a hair under the near skin where both are)
    h.v([x, y, z], blend(lin('#ffffff'), lin('#8d7387'), .75 * smooth(.05, .5, nu)), rise, n, [clamp((w + W) / (2 * W)), 0]);   // (aUv.x: how far round the fibre)
  }
  const inNear = c => Math.abs(c[0]) < 3.5 && c[2] < -.02 && c[2] > -.90 && c[1] > -2.2;
  for (const [a, b, c] of tri) h.tri(a, c, b);
  let m = h.done({ own: false, uv: true }); { const flat = m.pos.slice(); for (let i = 0; i < m.pos.length / 3; i++) { const w = m.rough[i] * LIFT, l = hyp(flat[3 * i + 1] - YA, flat[3 * i + 2] - ZA); m.pos[3 * i + 1] += w * (flat[3 * i + 1] - YA) / l; m.pos[3 * i + 2] += w * (flat[3 * i + 2] - ZA) / l; } F.normals(m, true); m.pos = flat; }   // (its shade: that of the raised rim)
  const hid = (f, k) => { const i = m.idx[f + k]; return inNear([m.pos[3 * i], 0, m.pos[3 * i + 2]]) && m.pos[3 * i + 1] > -2.2; }, two = [[], []]; for (let f = 0; f < m.idx.length; f += 3) two[hid(f, 0) && hid(f, 1) && hid(f, 2) ? 1 : 0].push(m.idx[f], m.idx[f + 1], m.idx[f + 2]); const lid = F.picked(m, Uint32Array.from(two[1])); for (let i = 0; i < lid.uv.length; i += 2) lid.uv[i + 1] = 1; m = F.merge([F.picked(m, Uint32Array.from(two[0])), lid]); say('the fibre:', F.tris(m)); return m;
}
// the other buds and the bare branches, with the glial cell's film and body on them: one field, one mesh (a point's roughness says how much film lies there); the nerve's wrapping
function nerve() {
  const box = (P, w) => { const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const p of P) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], p[k] - w); hi[k] = Math.max(hi[k], p[k] + w); } return [lo, hi]; };
  const T9 = TWIGS.map(([p, w]) => tubeF(p, w)), others = BUDS.slice(1), sn = [0, Math.cos(SOMA[1]), Math.sin(SOMA[1])], st = [0, -sn[2], sn[1]], sc = at3(...SOMA.slice(0, 2), .10);
  const soma = p => { const d = sub(p, sc), h = dot(d, sn), v = dot(d, st), u = d[0]; return Math.min((hyp(u / 2.3, v / .95, h / .52) - 1) * .52, (hyp((u - .2) / .95, v / .62, (h - .16) / .60) - 1) * .5) - .05 * n2(p[0] * 2, p[1] * 2, p[2] * 2); };
  const body = p => { let d = 9; for (const b of others) if (hyp(p[0] - b[0], p[2] - at3(b[0], b[1], 0)[2]) < 3.4) d = smin(d, budF(b, p), .30); for (const t of T9) d = smin(d, t(p), .16); return smin(d, soma(p), .25); };
  const cover = p => Math.max(FILM(p), smooth(.35, -.05, soma(p))), whole = p => { const d = body(p); return d > .6 ? d : d - .075 * smooth(.44, .60, cover(p)); };
  const net = (f, B, cell) => { const n = [0, 1, 2].map(k => Math.ceil((B[1][k] - B[0][k]) / cell) + 1), g = new Float32Array(n[0] * n[1] * n[2]); let i = 0; for (let k = 0; k < n[2]; k++) for (let j = 0; j < n[1]; j++) for (let q = 0; q < n[0]; q++) g[i++] = -f([B[0][0] + q * cell, B[0][1] + j * cell, B[0][2] + k * cell]); return [g, n]; };
  const B0 = box(others.map(b => at3(b[0], b[1], 0)).concat(TWIGS.flatMap(t => t[0])), 1.6), cell = .098, [g, n] = net(whole, B0, cell), raw = gridSurf(g, n, B0[0], cell); say('the field', F.tris(raw));
  // (what lies deep in the fibre is never seen)
  const deep = without(raw, ([, y, z]) => hyp(y - YA, z - ZA) < R - .75), nv = F.decimate(deep, 10400), pale = lin('#8f9aa0');
  for (let i = 0; i < nv.pos.length / 3; i++) { const p = F.at(nv.pos, i), q = cover(p), hi = smooth(.5, 2.4, hyp(p[1] - YA, p[2] - ZA) - R); F.put(nv.col, i, tone(blend(FAR.nerve, FAR.film, hi), 1 + .16 * n2(p[0] * 2.5, p[1] * 2.5, p[2] * 2.5) + .08 * n3(p[0] * 6, p[1] * 6, p[2] * 6))); nv.rough[i] = Math.max(q, hi); } delete nv.uv;
  // the wrapping: a thick ivory sleeve that ends in a rounded, stepped lip; it goes on up out of the picture
  const way = curve([HEEL, [-6.3, 6.6, -3.1], [-9.2, 13.2, -1.7], FROM, [-15.2, 25.5, .2], [-21, 36, 1.5]], 10), my = F.loft({ rows: 46, sides: 22, caps: false, at: (t, a) => { const L = way.length - 1, k = Math.min(1, t ** 1.5 * 1.02) * L, i = Math.min(L - 1, Math.floor(k)), p = add(way[i], mul(sub(way[i + 1], way[i]), k - i)), dir = norm(sub(way[i + 1], way[i])), [u, v] = F.onb(dir), s = k / L * 34, step = Math.floor(s / .42) * .42; const w = s < 6.5 ? .52 + .90 * Math.sin(1.5708 * Math.min(1, (.55 * s + .45 * step) / 6.5)) ** 1.15 : 1.42 + .10 * Math.sin((s - 6.5) * .5) + .05 * n1(s, Math.cos(a) * 2, Math.sin(a) * 2); return add(p, add(mul(u, w * Math.cos(a)), mul(v, w * Math.sin(a)))); } });
  const mm = F.mesh(my.pos, my.idx, { nrm: my.nrm }); for (let i = 0; i < mm.pos.length / 3; i++) { F.put(mm.col, i, tone(FAR.wrap, 1 + .14 * n1(...F.at(mm.pos, i).map(v => v * .7)) + .08 * n2(...F.at(mm.pos, i).map(v => v * 2.2)))); mm.rough[i] = 0; }
  say('nerve', F.tris(nv), 'wrapping', F.tris(mm)); return F.merge([nv, mm]);
}
function gridSurf(g, n, o, cell) { return gridSurface(g, n, o, cell, 0); }

// ============================================================ the cut face ==
// the face of the cut through the muscle, painted: the stuff of the folds, power plants and a nucleus under them, then the fibre's own machinery in its stripes.
// Two pictures on one sheet: the folds, finely, and the whole cut, coarser. Lit a little from the key's side, as a cut face with some relief is
const SHEET = [2048, 1412], TILE = [{ x: -2.75, y: .24, w: 5.5, at: [0, 0], px: [2048, 790] }, { x: -7.2, y: .30, w: 14.4, at: [0, 802], px: [2048, 610], h: 6.1 }];   // (the second is squeezed along x: its stripes are far coarser than its fibrils)
const SARC = 2.4, stripe = x => { let u = x / SARC; u -= Math.floor(u); return Math.abs(u - .5) * SARC; };                                // how far from the middle (the M line) of its sarcomere; a Z line at x = 0
const wob = noise3(500), g1 = noise3(501), g2 = noise3(502), g3 = noise3(503), wm = noise3(504);
const hash = (i, j, k = 0) => { let h = Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(k, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
// spots strewn on a grid: how far the nearest is, as a share of its own size (1: its edge)
const spots = (x, y, cell, size, key, share = 1) => { const i = Math.floor(x / cell), j = Math.floor(y / cell); let b = 9; for (let a = -1; a < 2; a++) for (let c = -1; c < 2; c++) { if (hash(i + a, j + c, key + 5) > share) continue; const u = (i + a + hash(i + a, j + c, key)) * cell, v = (j + c + hash(i + a, j + c, key + 1)) * cell; b = Math.min(b, hyp(x - u, y - v) / (size * (.7 + .6 * hash(i + a, j + c, key + 2)))); } return b; };
const PLANTS = (() => { const r = rng(640), o = []; for (const [x, y, a, l, w] of [[-1.62, -1.80, .18, .42, .17], [-.72, -1.99, -.1, .36, .16], [.24, -1.96, .16, .40, .17], [1.12, -1.80, .4, .26, .14], [-2.42, -1.22, .5, .40, .15], [-1.30, -2.28, .05, .44, .15], [-.20, -2.33, -.08, .34, .16], [.78, -2.26, .1, .36, .15], [-3.4, -.62, .08, .55, .15], [-4.6, -.50, -.05, .5, .14], [3.9, -.55, .1, .5, .15]]) o.push([x, y, Math.cos(a), Math.sin(a), l, w, r() * 9]); return o; })();
const NUC = [2.62, -1.78, 1.46, .52, -.12];   // a nucleus under the folds: middle, half lengths, tilt
const top2 = x => (Math.abs(x) < 2.7 ? 0 : 0);
function face(x, y) {
  // e: how deep under the skin; w: how far from the nearest skin or slit
  const flat = y < -2.4 || Math.abs(x) > 2.7, sk = Math.abs(x) < 3.4 && y > -2.4 ? skinF(x, y, 0) : y - 0, e = -sk, w = flat ? e : -muscle2(x, y), fold = smooth(1.75, 1.35, e + .10 * g1(x * 2, y * 2, 1)) * smooth(2.9, 2.4, Math.abs(x) + .1 * g2(y * 3, x, 2));
  // ---- the stuff between: fine grain, clots, threads
  const f = .5 * g1(x * 55, y * 55, 3) + .3 * g2(x * 120, y * 120, 4) + .25 * g3(x * 18, y * 18, 5), th = Math.abs(g2(x * 16 + 2 * g1(x * 5, y * 5, 6), y * 26, 7)); let h = .30 * f, c = blend(lin('#8d4d3f'), lin('#b87a67'), clamp(.5 + .85 * f)); if (th < .06) { c = tone(c, .66 + 5 * th); h += .15; } const nt = Math.abs(g1(x * 9, y * 9, 30)); if (nt < .035) { c = blend(c, lin('#dba68e'), .5); h += .25; }
  const crest = fold * smooth(.19, .03, e) * smooth(1.85, 1.6, Math.abs(x)); c = blend(c, lin('#431613'), .90 * crest * (.80 + .7 * f)); c = blend(c, lin('#7a3a31'), .45 * smooth(.05, .0, w)); h += .25 * crest;
  const ri = spots(x, y, .036, .0085, 1, .95 * smooth(.12, .3, e) * smooth(-.15, .55, g3(x * 4.5, y * 4.5, 21))); if (ri < 1.3) { c = blend(c, lin('#4b1d1b'), .75 * smooth(1.3, .7, ri)); h += .4 * smooth(1.3, .5, ri); }
  const ve = w > .045 ? spots(x, y, .16, .026, 9, .45 * fold * smooth(.35, .6, e)) : 9; if (ve < 1.4) { c = blend(c, ve < .75 ? lin('#dfae98') : lin('#5f2620'), smooth(1.4, 1.1, ve)); h += ve < .75 ? -.5 : .4; }
  // ---- further down: the fibrils in their stripes, wavy strands with a clear seam between them, the tubes at the seams
  const my = 1 - Math.max(fold, smooth(.62, .30, e + .06 * g1(x * 1.3, 9, 1))), yy = y + .10 * wob(x * .35, y * .8, 1) + .03 * wob(x * 1.6, y * 2, 2), row = Math.floor(yy / .62 + .2 * 0), v = yy / .62 - row, seam = Math.min(v, 1 - v) * .62, xs = x + .24 * (hash(row, 3) - .5) + .09 * wob(x * .8, y * 1.4, 5), d = stripe(xs), dz = SARC / 2 - d;
  if (my > .01) {
    const A = smooth(.80, .74, d), H = smooth(.17, .13, d), M = smooth(.030, .016, d), Z = smooth(.050, .026, dz + .012 * g1(yy * 30, xs * 3, 4)), fil = g2(xs * 1.5, yy * 60, 8) * .5 + g3(xs * 4, yy * 26, 9) * .5;
    let k = blend(lin('#b5705c'), lin('#7a3029'), A); k = blend(k, lin('#9a4a3f'), .75 * H); k = blend(k, lin('#5e211d'), .7 * M); k = blend(k, lin('#3a100f'), .92 * Z); k = tone(k, 1 + .28 * fil); let hh = .35 * fil + .35 * A + .5 * Z;
    // between the fibrils: a dark seam with the store's sacs, a tube with its two sacs beside it at every edge of the dark band, a small power plant beside the Z line
    const sw = .050 + .018 * g1(xs * 4, row * 3.1, 2), S = smooth(sw + .012, sw - .012, seam); if (S > 0) { const l = spots(xs, yy, .075, .024, 30 + 3, .85); let q = blend(lin('#8b4a40'), lin('#e0b09a'), smooth(1.15, .8, l)); const tr = hyp(d - .78, seam * 1.1) / .042, sa = hyp((Math.abs(d - .78) - .075) * 1.0, seam) / .042; if (sa < 1.2) q = blend(q, sa < .8 ? lin('#6b2a25') : lin('#2f0f0e'), .9); if (tr < 1.25) q = blend(q, tr < .8 ? lin('#f0d3bf') : lin('#3a1412'), .95); k = blend(k, q, S); hh = hh * (1 - S) - .5 * S; }
    const mp = hash(row, Math.round(xs / SARC), 7) < .72 ? hyp((dz - .20) / .15, (v < .5 ? v : 1 - v) * .62 / .085) : 9; if (mp < 1.12) { const cr = Math.sin(xs * 150 + 4 * g1(xs * 9, yy * 9, 3)); k = blend(k, mp > .86 ? lin('#d9b7b4') : cr > .1 ? lin('#c9a0a6') : lin('#5b3440'), smooth(1.12, 1.02, mp)); hh += .3; }
    c = blend(c, k, my); h = mix(h, hh, my);
  }
  // ---- power plants under the folds, their inner skin in folds
  for (const [px, py, ca, sa, l, r, s] of PLANTS) { const u = (x - px) * ca + (y - py) * sa, q = -(x - px) * sa + (y - py) * ca, m = hyp(u - clamp(u, -l, l), q * (1 + .1 * Math.sin(u * 9 + s))) - r * (1 + .1 * g1(u * 4, q * 4, s)); if (m > .02) continue; const side = Math.floor(u / .034), cr = Math.sin((u + .016 * Math.sin(q * 40 + side)) * 230), reach = r * (.35 + .75 * hash(side, 4, Math.floor(s * 9))); let k = m > -.009 ? lin('#c9aab2') : m > -.020 ? lin('#4a2a3a') : m > -.028 ? lin('#b8929f') : cr > .30 && Math.abs(q) < reach * 1.2 ? lin('#a98492') : lin('#5e3a48'); c = blend(c, k, smooth(.012, .0, m)); h = m > -.012 ? .6 : cr > .15 ? .35 : -.1; }
  // ---- the nucleus: two skins, dark clots along them, a loose middle
  { const u = (x - NUC[0]) * Math.cos(NUC[4]) + (y - NUC[1]) * Math.sin(NUC[4]), q = -(x - NUC[0]) * Math.sin(NUC[4]) + (y - NUC[1]) * Math.cos(NUC[4]), a = Math.atan2(q, u), r = hyp(u / NUC[2], q / NUC[3]), m = (r - 1 - .05 * g1(Math.cos(a) * 2, Math.sin(a) * 2, 4)) * NUC[3] * 1.1; if (m < .03) { const cl = g1(x * 5, y * 5, 11) + .5 * g2(x * 11, y * 11, 12) + 1.3 * smooth(-.13, -.02, m), k = m > .004 ? lin('#e3c2b4') : m > -.012 ? lin('#4a2636') : m > -.022 ? lin('#d3b0b4') : tone(blend(lin('#96707c'), lin('#4b2836'), smooth(.25, .75, cl)), 1 + .25 * f); c = blend(c, k, smooth(.03, .02, m)); h = m > -.022 ? .5 : .5 * smooth(.25, .75, cl) + .2 * f; } }
  // near the skin: a clear band, then the skin itself (drawn as a mesh inside the folds; painted at the sides)
  if (Math.abs(x) > 2.7 && e < .5 && e > -.2) { }
  return [c, h];
}
function sheet() {
  const [W, H] = SHEET, out = Buffer.alloc(3 * W * H); for (const t of TILE) { const [nx, ny] = t.px, sx = t.w / nx, sy = t.h ? t.h / ny : sx, C = new Float32Array(3 * nx * ny), Z = new Float32Array(nx * ny); for (let j = 0, i = 0; j < ny; j++) for (let k = 0; k < nx; k++, i++) { const x = t.x + (k + .5) * sx, y = t.y - (j + .5) * sy, [c, h] = face(x, y); C.set(c, 3 * i); Z[i] = h; }
    const st = t.h ? 1 : 2; for (let j = 0, i = 0; j < ny; j++) for (let k = 0; k < nx; k++, i++) { const a = Z[j * nx + Math.min(nx - 1, k + st)] - Z[j * nx + Math.max(0, k - st)], b = Z[Math.min(ny - 1, j + st) * nx + k] - Z[Math.max(0, j - st) * nx + k], l = clamp(1 + .42 * a - .42 * b * -1 * -1, .45, 1.65); const o = 3 * ((t.at[1] + j) * W + t.at[0] + k); for (let q = 0; q < 3; q++) out[o + q] = clamp(Math.round(255 * Math.sqrt(C[3 * i + q] * l)), 0, 255); } say('painted', nx, ny); }
  return out;
}
const webp = (rgb, q) => execFileSync('convert', ['-size', SHEET.join('x'), '-depth', '8', 'rgb:-', '-quality', String(q), '-define', 'webp:method=6', 'webp:-'], { input: rgb, maxBuffer: 1 << 28 });
const uvOf = (x, y, q) => { const t = TILE[q], u = (x - t.x) / t.w * t.px[0], v = (t.y - y) / (t.h || t.w / t.px[0] * t.px[1]) * t.px[1]; return [clamp((t.at[0] + clamp(u, .5, t.px[0] - .5)) / SHEET[0]), clamp((t.at[1] + clamp(v, .5, t.px[1] - .5)) / SHEET[1])]; };
// how far in front of the plane z = 0 the cut runs, away from the folds: a bowl (the same lines in sets/gap.js: SCOOP)
const scoop = (x, y) => { const u = smax(Math.abs(x) - 4.1, (-3.0 - y) * 1.0, 1.0); return u > 0 ? 1.15 * Math.pow(u, 1.35) : 0; };
// how far the fibre's skin really stands off its cylinder at a place (x, w round about), out of the mesh itself: a nucleus or a bud's rim lifts it, and the cut has to end on it
const skinOff = fb => { const W = Math.PI * R, P = (i, k) => fb.pos[3 * i + k], w = i => (fb.uv[2 * i] * 2 - 1) * W, near = []; for (let f = 0; f < fb.idx.length; f += 3) { const [a, b, c] = [0, 1, 2].map(k => fb.idx[f + k]); if (Math.min(P(a, 0), P(b, 0), P(c, 0)) < 8 && Math.max(P(a, 0), P(b, 0), P(c, 0)) > -8) near.push([a, b, c]); }
  return (x, u) => { for (const [a, b, c] of near) { const x0 = P(a, 0), y0 = w(a), x1 = P(b, 0) - x0, y1 = w(b) - y0, x2 = P(c, 0) - x0, y2 = w(c) - y0, d = x1 * y2 - x2 * y1; if (Math.abs(d) < 1e-9) continue; const p = ((x - x0) * y2 - x2 * (u - y0)) / d, q = (x1 * (u - y0) - (x - x0) * y1) / d; if (p < -1e-6 || q < -1e-6 || p + q > 1 + 1e-6) continue; const m = k => P(a, k) * (1 - p - q) + P(b, k) * p + P(c, k) * q; return hyp(m(1) - YA, m(2) - ZA) - R; } return 0; }; };
function faceMesh(fb) {
  const off = skinOff(fb), limit = (x, y, z) => { const o = hyp(y - YA, z - ZA) - R; return Math.abs(x) > 2.6 && o > -1 ? clamp((off(x, Math.atan2(z - ZA, y - YA) * R) + .05) / .9, 0, 1) : .05 / .9; };   // (kept where a point's roughness would be)
  const X = 2.72, Y = -1.80, L = thinned(PLAN.main, .22, p => (skinF(p[0], p[1], 0) > -.2 ? .045 : .085)).pts.filter(p => Math.abs(p[0]) < X).reverse(), rings = PLAN.rings.map(l => thinned(l, .4, .08).pts), h = heap(), F1 = fillPoly([[...L, [X, L[L.length - 1][1]], [X, Y], [-X, Y], [-X, L[0][1]]], ...rings]);
  for (const p of F1.pts) h.v([p[0], p[1], 0], [1, 1, 1], limit(p[0], p[1], 0), [0, 0, 1], uvOf(p[0], p[1], 0)); for (let i = 0; i < F1.tri.length; i += 3) h.tri(F1.tri[i], F1.tri[i + 1], F1.tri[i + 2]); const n0 = F1.tri.length / 3;
  const pts = [], per = []; for (let i = 0; i <= 24; i++) { per.push([-X + 2 * X * i / 24, Y]); } for (let i = 1; i <= 8; i++) for (const s of [-1, 1]) per.push([s * X, Y + (.24 - Y) * i / 8]);
  for (let y = -7.2; y <= .31; y += .30) for (let x = -7.8; x <= 7.81; x += .30) { if (Math.abs(x) < X + .1 && y > Y - .1) continue; const z = scoop(x, y); if (hyp(y - YA, z - ZA) > R + 1.2) continue; pts.push([x, y]); }
  for (let y = -3.15; y <= .31; y += .15) for (let x = -7.05; x <= 7.06; x += .15) { const o = hyp(y - YA, scoop(x, y) - ZA) - R; if (Math.abs(x) > 3.6 && o > -.25 && o < .85 && !pts.some(p => hyp(p[0] - x, p[1] - y) < .1)) pts.push([x, y]); } pts.push(...per);
  const T2 = net2(pts, (x, y) => !(Math.abs(x) < X - 1e-6 && y > Y + 1e-6) && hyp(y - YA, scoop(x, y) - ZA) < R + .8), o = h.n(); for (const p of pts) { const z = scoop(...p), e = .02, n = norm([-(scoop(p[0] + e, p[1]) - scoop(p[0] - e, p[1])) / (2 * e), -(scoop(p[0], p[1] + e) - scoop(p[0], p[1] - e)) / (2 * e), 1]); h.v([p[0], p[1], z], [1, 1, 1], limit(p[0], p[1], z), n, uvOf(p[0], p[1], 1)); } for (const [a, b, c] of T2) h.tri(o + a, o + b, o + c);
  say('the face:', n0, '+', T2.length); return h.done();
}

// ================================================================ the channel ==
// the muscle's receptor (human, PDB 10VS closed, 10VW open): one surface, and for every point how far it goes as the channel opens
function receptor() {
  const load = n => { const f = path.join(os.tmpdir(), 'gap-' + process.pid + '-' + n); fs.writeFileSync(f, zlib.gunzipSync(fs.readFileSync(src(n + '.cif.gz')))); return readCIF(f); }, A = load('10VS'), B = load('10VW');
  const key = (a, i) => a.chain[i] + a.seq[i] + a.name[i], at = new Map(); for (let i = 0; i < B.n; i++) at.set(key(B, i), i); const pair = []; for (let i = 0; i < A.n; i++) { const j = at.get(key(A, i)); if (j !== undefined && A.res[i] === B.res[j]) pair.push([i, j]); }
  say(`receptor: ${A.n} and ${B.n} atoms, ${pair.length} pairs, chains ${[...new Set(A.chain)].join(' ')}`);
  // both the same way up: the axis is the long one of the five chains; the outside end up
  const prot = pick(A, i => !A.het[i]), c = [0, 1, 2].map(k => ['x', 'y', 'z'].map(q => prot[q].reduce((s, v) => s + v, 0) / prot.n)[k]); const P = (a, i) => [a.x[i] - c[0], a.y[i] - c[1], a.z[i] - c[2]];
  // the axis: the direction in which the chains' own middles do not differ
  const ch = [...new Set(prot.chain)].filter(q => prot.chain.filter(v => v === q).length > 1500), mids = ch.map(q => { const s = [0, 0, 0]; let n = 0; for (let i = 0; i < prot.n; i++) if (prot.chain[i] === q) { const p = P(prot, i); s[0] += p[0]; s[1] += p[1]; s[2] += p[2]; n++; } return s.map(v => v / n); }); let ax = [0, 0, 0]; for (let i = 0; i < mids.length; i++) for (let j = i + 1; j < mids.length; j++) { const q = cross(mids[i], mids[j]); ax = add(ax, dot(q, ax) < 0 ? mul(q, -1) : q); } ax = norm(ax);
  // which end is outside: the sugars are there
  let hs = 0, hn = 0; for (let i = 0; i < A.n; i++) if (/^(NAG|BMA|MAN)$/.test(A.res[i])) { hs += dot(P(A, i), ax); hn++; } if (hs < 0) ax = mul(ax, -1); const [u, v] = F.onb(ax), turn = p => [dot(p, u), dot(p, ax), dot(p, v)]; say('its sugars lie', (hs / Math.max(1, hn)).toFixed(0), 'A up;', ch.length, 'chains');
  // the second laid on the first by the middle of the membrane part and the turn that fits best is not needed: the two maps were made in one frame; the mean shift goes
  const D = pair.map(([i, j]) => sub(P(B, j), P(A, i))), mean = [0, 1, 2].map(k => D.reduce((s, d) => s + d[k], 0) / D.length), rms = Math.sqrt(D.reduce((s, d) => s + dot(sub(d, mean), sub(d, mean)), 0) / D.length); say('opening: mean shift', mean.map(v => v.toFixed(2)).join(' '), 'rms', rms.toFixed(2), 'A');
  const a = { ...A, x: [], y: [], z: [] }; for (let i = 0; i < A.n; i++) { const p = turn(P(A, i)); a.x.push(p[0]); a.y.push(p[1]); a.z.push(p[2]); }
  const move = new Map(); pair.forEach(([i], k) => move.set(i, turn(sub(D[k], mean))));
  const body = lin('#bd7f72'), alpha = lin('#efdcc2'), sugar = lin('#b9ab9a'), first = {}; for (let i = 0; i < A.n; i++) (first[A.chain[i]] ||= []).push(i); const len2 = q => first[q].length, big = Object.keys(first).filter(q => len2(q) > 1500), col = i => (A.het[i] || !big.includes(A.chain[i]) ? sugar : /^[AC]$/.test(A.chain[i]) ? alpha : tone(body, .92 + .05 * big.indexOf(A.chain[i])));
  const softer = [[2.0, 2.3], [2.6, 3.4], [4, 5.5]].map(([cell, blur]) => molecule(a, { cell, blur, iso: .42, col })), G = new Map(), W = 6, gk = (x, y, z) => Math.floor(x / W) + 512 * (Math.floor(y / W) + 512 * Math.floor(z / W)); for (const i of move.keys()) { const k = gk(a.x[i], a.y[i], a.z[i]), l = G.get(k); if (l) l.push(i); else G.set(k, [i]); }
  const shiftAt = p => { const s = [0, 0, 0]; let w = 0; for (let e = -1; e < 2; e++) for (let f = -1; f < 2; f++) for (let g = -1; g < 2; g++) for (const i of G.get(gk(p[0] + e * W, p[1] + f * W, p[2] + g * W)) || []) { const d = (p[0] - a.x[i]) ** 2 + (p[1] - a.y[i]) ** 2 + (p[2] - a.z[i]) ** 2, q = Math.exp(-d / 18), m = move.get(i); w += q; for (let k = 0; k < 3; k++) s[k] += q * m[k]; } return w > 1e-6 ? s.map(v => v / w) : [0, 0, 0]; };
  const lo = [], ys = a.y.slice().sort((p, q) => p - q), y0 = ys[Math.floor(ys.length * .002)], y1 = ys[Math.floor(ys.length * .998)]; say('its height', (y1 - y0).toFixed(0), 'A');
  for (const [q, n] of [1600, 420, 84].entries()) { const m = F.decimate(softer[q], n); delete m.uv;
    // (a soft surface stands well off its atoms: its colour from the ones nearest it, however far)
    for (let i = 0; i < m.pos.length / 3; i++) { const p = F.at(m.pos, i), c = [0, 0, 0]; let w = 0; for (let e = -2; e < 3; e++) for (let f = -2; f < 3; f++) for (let g = -2; g < 3; g++) for (const j of G.get(gk(p[0] + e * W, p[1] + f * W, p[2] + g * W)) || []) { const d = (p[0] - a.x[j]) ** 2 + (p[1] - a.y[j]) ** 2 + (p[2] - a.z[j]) ** 2, k = Math.exp(-d / (10 + 14 * q)), v = col(j); w += k; for (let u = 0; u < 3; u++) c[u] += k * v[u]; } if (w > 0) F.put(m.col, i, c.map(v => v / w)); m.rough[i] = .5; } F.light(m, { reach: 40, rays: 48, sun: KEY, spread: 25 }); const sh = new Int8Array(4 * (m.pos.length / 3)); let most = 0; for (let i = 0; i < m.pos.length / 3; i++) { const d = shiftAt(F.at(m.pos, i)); for (let k = 0; k < 3; k++) { most = Math.max(most, Math.abs(d[k])); sh[4 * i + k] = clamp(Math.round(d[k] * 12), -127, 127); } m.pos[3 * i] *= .1; m.pos[3 * i + 1] *= .1; m.pos[3 * i + 2] *= .1; } say('level', n, 'moves at most', most.toFixed(1), 'A'); lo.push([m, sh]); }
  return { levels: lo.map(l => l[0]), shifts: lo.map(l => l[1]), y: [y0 / 10, y1 / 10] };   // (nanometres; the shifts in twelfths of an Angstrom)
}
// the channel we stop before, finer: the open structure's surface (its way through is really open there), each point with its way to where it is while shut. A wedge towards you is taken
// out of it, from the axis to both pockets the messenger sits in, so its cut faces run through them. Drawn, not measured: at the narrow place the walls draw together until they
// nearly touch, and apart a little further than they do (EXTRA, Angstrom); the pockets, their ligand (carbachol, a stand-in with the messenger's shape) and all else are the entries'
function heroChannel() {
  const load = n => { const f = path.join(os.tmpdir(), 'gap-' + process.pid + '-h' + n); fs.writeFileSync(f, zlib.gunzipSync(fs.readFileSync(src(n + '.cif.gz')))); return readCIF(f); }, A = load('10VW'), B = load('10VS'), CH = 'ABCDE', prot = (a, i) => !a.het[i] && CH.includes(a.chain[i]);
  const mid = [0, 0, 0]; let n = 0; for (let i = 0; i < B.n; i++) if (prot(B, i)) { mid[0] += B.x[i]; mid[1] += B.y[i]; mid[2] += B.z[i]; n++; } for (let k = 0; k < 3; k++) mid[k] /= n; const P = (a, i) => [a.x[i] - mid[0], a.y[i] - mid[1], a.z[i] - mid[2]];
  const mids = [...CH].map(q => { const s = [0, 0, 0]; let c = 0; for (let i = 0; i < B.n; i++) if (prot(B, i) && B.chain[i] === q) { const p = P(B, i); for (let k = 0; k < 3; k++) s[k] += p[k]; c++; } return s.map(v => v / c); }); let ax = [0, 0, 0]; for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) { const q = cross(mids[i], mids[j]); ax = add(ax, dot(q, ax) < 0 ? mul(q, -1) : q); } ax = norm(ax); let hs = 0; for (let i = 0; i < B.n; i++) if (/^(NAG|BMA|MAN)$/.test(B.res[i])) hs += dot(P(B, i), ax); if (hs < 0) ax = mul(ax, -1);
  // which way it faces: away from the middle of the two pockets
  const lig = c => { const o = []; for (let i = 0; i < A.n; i++) if (A.res[i] === 'CCE' && A.chain[i] === c) o.push(i); return o; }, cen = l => mul(l.reduce((s, i) => add(s, P(A, i)), [0, 0, 0]), 1 / l.length), flat = p => norm(mad(p, ax, -dot(p, ax))), a1 = flat(cen(lig('A'))), a2 = flat(cen(lig('C'))), Z = mul(norm(add(a1, a2)), -1), X = cross(ax, Z), turn = p => [dot(p, X), dot(p, ax), dot(p, Z)], half = Math.acos(clamp(dot(a1, mul(Z, -1)), -1, 1)); say('the hero: its pockets lie', (half * 57.3).toFixed(0), 'degrees either side of straight back');
  const key = (a, i) => a.chain[i] + a.seq[i] + a.name[i], at = new Map(); for (let i = 0; i < B.n; i++) at.set(key(B, i), i); const D = [], own = []; for (let i = 0; i < A.n; i++) { const j = at.get(key(A, i)); if (j !== undefined && prot(A, i) && A.res[i] === B.res[j]) { D.push(sub(P(B, j), P(A, i))); own.push(i); } } const mean = [0, 1, 2].map(k => D.reduce((s, d) => s + d[k], 0) / D.length);
  const no = i => A.res[i] === 'CCE' || (A.het[i] && A.chain[i] === 'B'), a = pick(A, i => !no(i)), index = []; for (let i = 0; i < A.n; i++) if (!no(i)) index.push(i); for (let q = 0; q < a.n; q++) { const p = turn(P(A, index[q])); a.x[q] = p[0]; a.y[q] = p[1]; a.z[q] = p[2]; } const move = new Map(); { const back = new Map(index.map((i, q) => [i, q])); own.forEach((i, k) => move.set(back.get(i), turn(sub(D[k], mean)))); }
  const TONE = { A: lin('#f0dcbc'), B: lin('#c06a58'), C: lin('#f0dcbc'), D: lin('#a85a63'), E: lin('#d08a68') }, sugar = lin('#cdbf9f'), col = i => (a.het[i] || !TONE[a.chain[i]] ? sugar : TONE[a.chain[i]]);
  const tan = Math.tan(Math.PI / 2 - half), out = p => p[2] + Math.abs(p[0]) * tan, whole = molecule(a, { cell: 1.1, blur: 1.55, iso: .42, col }); say('the hero:', F.tris(whole), 'triangles'); const m = F.decimate(whole, 8800, p => (out(p) > 5 ? .06 : hyp(p[0], p[2]) < 13 && p[1] > -44 && p[1] < 9 ? 12 : hyp(p[0], p[2]) < 17 ? 1.8 : 1)); delete m.uv;
  const G = new Map(), W = 6, gk = (x, y, z) => Math.floor(x / W) + 512 * (Math.floor(y / W) + 512 * Math.floor(z / W)); for (const i of move.keys()) { const k = gk(a.x[i], a.y[i], a.z[i]), l = G.get(k); if (l) l.push(i); else G.set(k, [i]); }
  const shiftAt = p => { const s = [0, 0, 0]; let w = 1e-9; for (let e = -1; e < 2; e++) for (let f = -1; f < 2; f++) for (let g = -1; g < 2; g++) for (const i of G.get(gk(p[0] + e * W, p[1] + f * W, p[2] + g * W)) || []) { const d = (p[0] - a.x[i]) ** 2 + (p[1] - a.y[i]) ** 2 + (p[2] - a.z[i]) ** 2, q = Math.exp(-d / 18), v = move.get(i); w += q; for (let k = 0; k < 3; k++) s[k] += q * v[k]; } return s.map(v => v / w); };
  // the narrow place: how wide the way is at a height, and the pinch
  const N = m.pos.length / 3, gate = y => smooth(-39, -29, y) * smooth(4, -5, y), EXTRA = 4.6, shift = new Int8Array(4 * N), prof = {}; const shut = [], opened = []; let most = 0;
  for (let i = 0; i < N; i++) { const p = F.at(m.pos, i), g = gate(p[1]), s = shiftAt(p), r = hyp(p[0], p[2]) || 1e-6, w = g * Math.exp(-((r / 13) ** 2)), o = [p[0] * (1 + EXTRA * w / r), p[1], p[2] * (1 + EXTRA * w / r)]; let c = [p[0] + s[0], p[1] + s[1], p[2] + s[2]]; { const rc = hyp(c[0], c[2]) || 1e-6, to = Math.max(Math.min(rc, .55 + .15 * Math.abs(p[1] + 17) / 10), rc - 5.2 * w); c = [c[0] * to / rc, c[1], c[2] * to / rc]; } shut.push(c); opened.push(o); for (let k = 0; k < 3; k++) { const d = o[k] - c[k]; most = Math.max(most, Math.abs(d)); shift[4 * i + k] = clamp(Math.round(d * 12), -127, 127); } if (g > .5) { const b = Math.round(p[1] / 5) * 5; (prof[b] ||= [9, 9]); prof[b][0] = Math.min(prof[b][0], hyp(c[0], c[2])); prof[b][1] = Math.min(prof[b][1], hyp(o[0], o[2])); } }
  say('the way through, shut and open (A):', Object.entries(prof).sort((u, v) => u[0] - v[0]).map(([y, v]) => `${y}: ${v[0].toFixed(1)} ${v[1].toFixed(1)}`).join(', '), 'moves at most', most.toFixed(1));
  // its light: that of the cut one for what stays, of the whole one for the wedge
  const stays = f => [0, 1, 2].some(k => out(F.at(m.pos, m.idx[f + k])) < .5), T = [[], []]; for (let f = 0; f < m.idx.length; f += 3) T[stays(f) ? 0 : 1].push(m.idx[f], m.idx[f + 1], m.idx[f + 2]); const cutM = F.picked(m, Uint32Array.from(T[0])), light = { reach: 34, rays: 64, sun: KEY, spread: 24 }; F.light(m, light); const w0 = [m.ao.slice(), m.sun.slice()]; F.light(m, { ...light, bvh: F.bvh([cutM]) }); for (let i = 0; i < N; i++) if (out(F.at(m.pos, i)) > 1.5) { m.ao[i] = w0[0][i]; m.sun[i] = w0[1][i]; }
  m.idx = Uint32Array.from([...T[0], ...T[1]]); for (let i = 0; i < N; i++) { for (let k = 0; k < 3; k++) m.pos[3 * i + k] = shut[i][k] * .1; m.rough[i] = .5; }
  // the messenger itself: the ligand's own shape, in the first pocket's pose; the second's: turned about the axis
  const L = pick(A, i => A.res[i] === 'CCE' && A.chain[i] === 'A'), p1 = turn(cen(lig('A'))), p2 = turn(cen(lig('C'))); { const ids = lig('A'); for (let i = 0; i < L.n; i++) { const p = turn(P(A, ids[i])); L.x[i] = p[0] - p1[0]; L.y[i] = p[1] - p1[1]; L.z[i] = p[2] - p1[2]; } }
  const am = F.decimate(molecule(L, { cell: .55, blur: .75, iso: .42 }), 170); delete am.uv; for (let i = 0; i < am.pos.length; i++) am.pos[i] *= .1; am.col.fill(1); am.rough.fill(.4); F.light(am, { reach: .4, rays: 32, sun: KEY, spread: 24 });
  return { mesh: m, shift, ach: am, meta: { tan, at: [p1, p2].map(p => p.map(v => v * .1)) } };
}
// the writer puts a mesh's triangles in patches and its points in a new order (forms: clusters), so a list that goes with the points is put in that order first, and the mesh marked as done
function inOrder(m, list) {
  const key = (a, i) => [a.pos[3 * i], a.pos[3 * i + 1], a.pos[3 * i + 2], a.nrm[3 * i], a.nrm[3 * i + 1], a.nrm[3 * i + 2]].map(Math.fround).join(), N = m.pos.length / 3, W = list.length / N, at = new Map(); for (let i = 0; i < N; i++) at.set(key(m, i), i);
  const c = F.clusters(m), n = c.pos.length / 3, out = new list.constructor(W * n); for (let i = 0; i < n; i++) { const j = at.get(key(c, i)); if (j === undefined) throw new Error('inOrder: a point is lost'); for (let k = 0; k < W; k++) out[W * i + k] = list[W * j + k]; } c.patched = true; return [c, out];
}
// where the receptors stand: on the crests, close together, the front row in the cut's own plane: [x, y, z, nx, ny, nz], the front ones first
function stand() {
  const out = [], r = rng(303), H = new Map(), W = .03, key = (x, y, z) => Math.floor(x / W) + 1024 * (Math.floor(y / W) + 1024 * Math.floor(z / W)), free = (x, y, z, d) => { for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let c = -1; c < 2; c++) for (const q of H.get(key(x + a * W, y + b * W, z + c * W)) || []) if (hyp(q[0] - x, q[1] - y, q[2] - z) < d) return false; return true; }, put = q => { const k = key(...q), l = H.get(k); if (l) l.push(q); else H.set(k, [q]); out.push(q); };
  const P = PLAN.main.pts, nm = p => { const g = slope(muscle2, p[0], p[1], 0); return 0; }; let run = 0, row = 0;
  // (the one we stop before, on the crest to the right of the three bubbles, and the room round it; its neighbours in rows, a little uneven)
  const crest = x => { let b = null, bd = 1e9; for (const p of P) { if (-skinF(p[0], p[1], 0) > .05) continue; const d = Math.abs(p[0] - x); if (d < bd) { bd = d; b = p; } } return b; };
  const grad = (x, y) => { const h = .004, g = norm([muscle2(x + h, y) - muscle2(x - h, y), muscle2(x, y + h) - muscle2(x, y - h), 0]); return g; };
  for (const [dx, z] of [[0, 0], [-.0290, -.0230], [.0270, -.0250], [-.0560, -.0190], [.0540, -.0210], [-.0030, -.0430], [-.0300, -.0500], [.0250, -.0530], [-.0580, -.0470], [.0530, -.0500], [-.0150, -.0720], [.0140, -.0750]]) { const b = crest(HX + .118 + dx), n = grad(b[0], b[1]), q = z > -.005 ? [b[0], b[1], z] : carry(b, [0, -.03, z])[2]; put([q[0], q[1], q[2], n[0], n[1], n[2]]); }
  for (let z = .004; z > -.40; z -= .0245) { let acc = r() * .02; row++; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i]; acc += hyp(b[0] - a[0], b[1] - a[1]); if (acc < .0245) continue; const e = -skinF(b[0], b[1], 0); if (Math.abs(b[0]) > 1.42 || e > .075 || bud(b[0], b[1], 0) > CLEFT + .11) { acc = .0245 * r(); continue; } if (r() < .06 + .8 * smooth(.02, .075, e)) { acc = 0; continue; } acc = 0; const n = grad(b[0], b[1]), jz = z + (row > 1 ? .008 * (r() - .5) : 0); const q = z > -.005 ? [b[0], b[1], jz] : carry(b, [0, -.03, jz])[2]; if (!q || !free(q[0], q[1], q[2], .0205) || (hyp(q[0] - out[0][0], q[2]) < .070 && q[2] > -.066)) continue; put([q[0], q[1], q[2], n[0], n[1], n[2]]); } }
  const first = out.slice(0, 12), rest = out.slice(12).sort((a, b) => b[2] - a[2]); say('receptors:', out.length, 'the first at', first[0].map(v => v.toFixed(3)).join(' ')); return [...first, ...rest];
}

// the sodium channels: on the walls deep in the folds
function deepOnes() { const out = [], r = rng(909); for (const l of PLAN.raw.filter(l => l.pts.length > 12)) for (const z of [-.004, -.036, -.07, -.11]) { let acc = r() * .03; for (let i = 1; i < l.pts.length; i++) { const a = l.pts[i - 1], b = l.pts[i]; acc += hyp(b[0] - a[0], b[1] - a[1]); if (acc < .034) continue; acc = 0; const e = -skinF(b[0], b[1], 0); if (e < .34 || r() > smooth(.30, .60, e) || Math.abs(b[0]) > 2) continue; const g = norm([...slope(muscle2, b[0], b[1], 0), 0]), q = z > -.02 ? [b[0], b[1], z] : carry(b, [0, -.03, z])[2]; out.push(q[0] + g[0] * .004, q[1] + g[1] * .004, q[2], .0088 + .002 * r()); } } say('sodium channels:', out.length / 4); return out; }

// the heads of the fats round the one channel, on the muscle's skin as the mesh has it: [x, y, z, 1: the outer leaf, 0: the inner one, which shows at the cut only]
function heads(wall, st) {
  const out = [], r = rng(77), S = .0033, c = st[0], T3 = [], I = wall.idx; for (let f = 0; f < I.length; f += 3) { const t = [F.at(wall.pos, I[f]), F.at(wall.pos, I[f + 1]), F.at(wall.pos, I[f + 2])]; if (t.every(p => Math.abs(p[0] - c[0]) < .16 && p[2] > -.16 && p[1] > -.95)) T3.push(t); }
  const top = (x, z) => { let y = -9, n = null; for (const [a, b, d] of T3) { const u = [b[0] - a[0], b[2] - a[2]], v = [d[0] - a[0], d[2] - a[2]], D = u[0] * v[1] - u[1] * v[0]; if (Math.abs(D) < 1e-12) continue; const w = [x - a[0], z - a[2]], s = (w[0] * v[1] - w[1] * v[0]) / D, t = (u[0] * w[1] - u[1] * w[0]) / D; if (s < -1e-4 || t < -1e-4 || s + t > 1.0001) continue; const h = a[1] + s * (b[1] - a[1]) + t * (d[1] - a[1]); if (h > y) { y = h; n = norm(cross(sub(b, a), sub(d, a))); if (n[1] < 0) n = mul(n, -1); } } return n ? { y, n } : null; };
  const free = (x, z) => st.slice(0, 40).every(q => hyp(q[0] - x, q[2] - z) > .0090);
  for (let j = 0; j < 36; j++) for (let i = -34; i < 35; i++) { const x = c[0] + (i + (j % 2) * .5) * S + (j ? .0007 * (r() - .5) : .0002 * (r() - .5)), z = -j * S * .87 - .0006 + (j ? .0007 * (r() - .5) : 0); if (hyp(x - c[0], z * .92) > .108 + .006 * r() || !free(x, z)) continue; const q = top(x, z - .0008); if (!q || q.n[1] < .35) continue; out.push([x - q.n[0] * .0008, q.y - q.n[1] * .0008, z, 1]); if (j < 2) out.push([x - q.n[0] * (thin(x) - .0009), q.y - q.n[1] * (thin(x) - .0009), z, 0]); }
  say('heads:', out.length); return out;
}

// ============================================================ put together ==
const CACHE = opt('--cache', ''), v8 = await import('node:v8'), kept = (n, f) => { const p = CACHE && path.join(CACHE, 'gap-' + n + '.v8'); if (p && fs.existsSync(p) && !args.includes('--fresh=' + n)) return v8.deserialize(fs.readFileSync(p)); const v = f(); if (p) fs.writeFileSync(p, v8.serialize(v)); return v; };
if (!ONLY) {
  const M = muscleNear(), B = budSkin(true), W = power(), V = bubbles(), inner = [felt(), cups(V), bars(), W.body, M.wall, threads(V), B.skin, glia(true)].map(m => { if (!m.uv) m.uv = new Float32Array(m.pos.length / 3 * 2); return m; }), edges = [M.edge, B.edge, W.edge];
  const fb = kept('fibre', fibre), fm = faceMesh(fb), near = F.merge([...edges, ...inner])   /* (from the front backwards: fewer pixels worked on twice) */, front = F.merge([budSkin(false).skin, glia(false)]);
  say(...inner.concat(edges).map(m => F.tris(m))); say('near', F.tris(near), 'front', F.tris(front)); near.idx = near.idx.slice(); F.light(near, { reach: .45, rays: 40, sun: KEY, spread: 16, bvh: F.bvh([near, fm]) }); say('lit');
  const nv = kept('nerve', nerve), far = F.merge([nv, front]); F.light(far, { reach: 2.2, rays: 40, sun: KEY, spread: 16, bvh: F.bvh([far, fb]) }); F.light(fb, { reach: 2.2, rays: 40, sun: KEY, spread: 16, bvh: F.bvh([far, fb]) }); say('lit too');
  const rec = kept('receptor', receptor), hero = kept('hero', heroChannel), recs = rec.levels.map((l, i) => inOrder(l, rec.shifts[i])), heros = inOrder(hero.mesh, hero.shift), st = stand(), pic1 = kept('sheet', () => webp(sheet(), 47));
  if (PICS) fs.writeFileSync(path.join(PICS, 'sheet.webp'), pic1);
  const f32 = a => Float32Array.from(a), s16 = a => Int16Array.from(a, v => { const q = Math.round(v * 16000); if (Math.abs(q) > 32767) throw new Error('too far for s16: ' + v); return q; }), all = [...V.free, ...V.dock], ends = [];
  // the messenger's dots: whose they are, and where each ends: [x, z, how deep in a fold, size, the nerve's skin over that place, and half way there]. The three bubbles we stand before have most of them
  const from = [], N3 = 440; { const r = rng(808), M0 = FOLDS.mouths.map(m => m[0]); for (let i = 0; i < 2400; i++) { const hero = i < 3 * N3, k = hero ? i % 3 : 3 + (i - 3 * N3) % (OPEN.length - 3), o = OPEN[k], g = () => (r() + r() + r() - 1.5) * .9, x = clamp(hero ? HX + (o[0] - HX) * .8 + .17 * g() : o[0] + .42 * g(), -1.36, 1.36), z = clamp(o[1] + (hero ? .11 : .30) * (hero ? -Math.abs(g()) : g()), -1.05, -.004), dip = r() < (hero ? .26 : .22); let X = x, deep = 0; if (dip) { X = M0.reduce((b, m) => (Math.abs(m - x) < Math.abs(b - x) ? m : b), 9) + .016 * g(); deep = .04 + .30 * r() * r(); } const a = siteOf(o).p, m = [mix(a[0], X, .5), mix(a[2], z, .5)]; from.push(k); ends.push(X, z, deep, hero ? .0030 + .0012 * r() : .0046 + .0026 * r(), budY(X, z), budY(...m)); } }
  // (rounder numbers zip smaller: light in 51 steps, normals to about a degree, places to 1 in 16,384 of the box: half a nanometre near by, a few further off)
  const round = (m, by = 4) => { const n = m.pos.length / 3, b = F.bounds(m), N = m.nrm; for (const l of [m.ao, m.sun]) if (l) for (let i = 0; i < n; i++) l[i] = Math.round(l[i] * 51) / 51; for (let i = 0; i < n; i++) { const e = F.oct(F.at(N, i)).map(v => clamp(Math.round(v / 256) * 256, -32512, 32512)); F.put(N, i, F.unoct(e[0], e[1])); const wide = by * (m === near && Math.abs(m.pos[3 * i] - NEARX) > .3 ? 2 : 1); for (let k = 0; k < 3; k++) { const u = (b.hi[k] - b.lo[k]) / 65535 * wide; if (u > 0) m.pos[3 * i + k] = b.lo[k] + Math.round((m.pos[3 * i + k] - b.lo[k]) / u) * u; } } return m; };
  round(near); round(far, 12); round(fb, 8);
  write('gap', { meshes: { near, far, fibre: fb, face: fm, channel: recs.map(r => r[0]), hero: heros[0], ach: hero.ach }, images: { face: pic1 },
    arrays: { shift0: recs[0][1], shift1: recs[1][1], shift2: recs[2][1], bubbles: s16(all.flat()), deep: s16(deepOnes()), stand: s16(st.flat()), heads: s16(heads(M.wall, st).flat()), sites: f32(OPEN.flatMap(o => { const s = siteOf(o); return [...s.p, ...s.n, o[3] ? 1 : 0, ...roundOf(s), rOf(o), patchOf(o), thin(s.p[0], s.p[2])]; })), ends: s16(ends), from: Uint8Array.from(from), shiftHero: heros[1] },
    meta: { R, lift: LIFT, axis: [YA, ZA], lean: LEAN, t: T, cleft: CLEFT, ves: VES, patch: PATCH, free: V.free.length, channel: rec.y, buds: BUDS.map(b => at3(b[0], b[1], 0)), ax: AX, c: C, mouths: FOLDS.mouths.map(m => m.slice(0, 2)), sarc: SARC, edge: EDGE, hx: HX, heroes: HERO.length, hero: hero.meta } });
}
