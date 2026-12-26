// How the yellow body comes and goes, worked out as soft tissue (set mark): the cut plane of the ovary round the place the egg left, as a net of
// triangles that resist being stretched and squeezed (neo-Hookean, at rest after every step). The ovary's tissue is at rest where the organ set draws it, with
// a small scar in it. Into it a follicle grows; it empties, so that its wall, too long for the room, folds; the wall thickens many times over and
// packs the folds; then all of it shrinks to a third and the tissue follows. Nothing is drawn by hand: the folds are where the sum put them.
//   grow() -> { N, rows, kind, frames: { name: Float64Array (x, y of every net point) }, rest }     run by itself it writes the net for a look: node mark-grow.mjs <file.json>
// Units are the set's: 1 = 11.8 mm (1.7 a unit of the organ's); the origin is the organ's middle.
import fs from 'node:fs';
import { F } from '../../../../tools/forms/models.mjs';
import { rimAt } from './organ-plan.mjs';
const { noise3, fbm, clamp, smooth, mix, TAU, rng } = F;
export const UNIT = 1.7, AT = [.610 * UNIT, -.150 * UNIT];   // (where the ripe follicle stands in the organ, a millimeter further in)
export const N = 192, CORE = 11, WALL = 5, BED = 15, ROWS = CORE + WALL + BED + 1;   // points round; layers of the middle, of the wall, of the tissue round it
const n1 = noise3(901), n2 = noise3(902), n3 = noise3(903);
const ring = (a, s = 1, z = 0) => [s * Math.cos(a), s * Math.sin(a), z];
// how far the ovary's edge lies from the place, in a direction
export function out(a) { const c = Math.cos(a), s = Math.sin(a); let lo = 0, hi = 4; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2, x = AT[0] + c * m, y = AT[1] + s * m; if (Math.hypot(x, y) < rimAt(Math.atan2(y, x)) * UNIT) lo = m; else hi = m; } return lo; }
const OUT = Float64Array.from({ length: N }, (_, i) => out(i / N * TAU));
export const R0 = .215;   // the scar's radius: the tissue's own hole
// how long, how thick: the wall is no even band. seeds: a few places where it gives way first, so the folds are uneven
const long = a => 1 + .42 * fbm(n1, ...ring(a, 1.1), 2) + .20 * n2(...ring(a, 2.7, 3)), thick = a => 1 + .60 * fbm(n2, ...ring(a, .9, 7), 2) + .16 * n1(...ring(a, 3.1, 5));

// the lobes: uneven stretches of the wall, thick in their middles, thin where a septum comes in between two
export const LOBE = (() => { const r = rng(23), c = [0]; while (c.length < 15) c.push(c[c.length - 1] + .45 + 1.1 * r()); const w = c[14] ; return c.slice(0, 14).map(x => (x / w * TAU + .2) % TAU).sort((a, b) => a - b); })();
const lobes = () => Array.from({ length: N }, (_, i) => { const a = i / N * TAU; let k = LOBE.findIndex(x => x > a); if (k < 0) k = 0; const hi = LOBE[k], lo = LOBE[(k + LOBE.length - 1) % LOBE.length], w = (hi - lo + TAU) % TAU, t = ((a - lo + TAU) % TAU) / w; return Math.pow(Math.sin(Math.PI * clamp(t, .0, 1)), .55) * (.75 + .5 * Math.min(w, .7)); });

export function grow(say = () => {}) {
  const NP = N * (ROWS - 1) + 1, id = (i, j) => ((i % N) + N) % N + N * (j - 1), rest = new Float64Array(2 * NP), x = new Float64Array(2 * NP), kind = [];   // row 0: the middle point (last index)
  const MID = NP - 1, pid = (i, j) => (j === 0 ? MID : id(i, j));
  // the tissue at rest: rows from the hole's edge to the ovary's edge, close together near the hole
  const bedF = j => { const t = j / BED; return .35 * t + .65 * t * t; };
  for (let j = 1; j < ROWS; j++) for (let i = 0; i < N; i++) { const a = i / N * TAU, r = j <= CORE ? R0 * .55 * j / CORE : j <= CORE + WALL ? R0 * (.55 + .45 * (j - CORE) / WALL) : R0 + (OUT[i] - R0) * bedF(j - CORE - WALL); rest[2 * id(i, j)] = AT[0] + r * Math.cos(a); rest[2 * id(i, j) + 1] = AT[1] + r * Math.sin(a); }
  rest[2 * MID] = AT[0]; rest[2 * MID + 1] = AT[1]; x.set(rest);
  // triangles, turned so that neither diagonal is favoured
  const T = [], K = [], C = [];   // K: 0 middle 1 wall 2 tissue; C: [i, j] its cell
  for (let j = 0; j < ROWS - 1; j++) for (let i = 0; i < N; i++) { const k = j < CORE ? 0 : j < CORE + WALL ? 1 : 2, a = pid(i, j), b = pid(i + 1, j), c = pid(i + 1, j + 1), d = pid(i, j + 1); if (j === 0) { T.push(a, d, c); K.push(k); C.push([i, j, 0]); } else if ((i + j) & 1) { T.push(a, d, c, a, c, b); K.push(k, k); C.push([i, j, 1], [i, j, 2]); } else { T.push(a, d, b, b, d, c); K.push(k, k); C.push([i, j, 3], [i, j, 4]); } }
  const nt = K.length, B = new Float64Array(4 * nt), A = new Float64Array(nt), MU = new Float64Array(nt), LA = new Float64Array(nt);
  const setRest = (t, p, q, r) => { const a = q[0] - p[0], b = r[0] - p[0], c = q[1] - p[1], d = r[1] - p[1], D = a * d - b * c; A[t] = Math.abs(D) / 2; B[4 * t] = d / D; B[4 * t + 1] = -b / D; B[4 * t + 2] = -c / D; B[4 * t + 3] = a / D; };
  // the bed's own rest never changes; the middle and the wall are given theirs by what they should be now
  const P2 = i => [rest[2 * i], rest[2 * i + 1]]; for (let t = 0; t < nt; t++) if (K[t] === 2) { setRest(t, P2(T[3 * t]), P2(T[3 * t + 1]), P2(T[3 * t + 2])); MU[t] = .45; LA[t] = .70; }
  const AN = Array.from({ length: N }, (_, i) => i / N * TAU), LG = AN.map(long), TH = AN.map(thick), LO = lobes(), avg = L => L.reduce((s, v) => s + v, 0) / N, l0 = avg(LG), t0 = avg(TH); for (let i = 0; i < N; i++) { LG[i] /= l0; TH[i] /= t0; }
  // s: { len: the wall's length round, thick, rc: the radius of a round middle as large as this one wants to be, uneven: how much thick and long vary, muW, muC }
  function shape(s) {
    for (let t = 0; t < nt; t++) { const k = K[t]; if (k === 2) continue; const [i, j, q] = C[t];
      if (k === 1) { const w = s.len / N * mix(1, LG[i], s.uneven), h = s.thick / WALL * mix(1, .5 * (TH[i] + TH[(i + 1) % N]), s.uneven) * mix(1, .42 + .78 * .5 * (LO[i] + LO[(i + 1) % N]), s.lobes || 0), a = [w, 0], b = [0, 0], c = [0, h], d = [w, h]; const [p, u, v] = q === 1 ? [a, d, c] : q === 2 ? [a, c, b] : q === 3 ? [a, d, b] : [b, d, c]; setRest(t, p, u, v); MU[t] = s.muW; LA[t] = 6 * s.muW; }
      else { const r = m => s.rc * m / CORE, P = (m, e) => { const a = (i + e) / N * TAU; return [r(m) * Math.cos(a), r(m) * Math.sin(a)]; }, a = P(j, 0), b = P(j, 1), c = P(j + 1, 1), d = P(j + 1, 0), [p, u, v] = q === 0 ? [a, d, c] : q === 1 ? [a, d, c] : q === 2 ? [a, c, b] : q === 3 ? [a, d, b] : [b, d, c]; setRest(t, p, u, v); MU[t] = s.muC; LA[t] = s.laC; } }
  }
  // springs that hold the ovary where it is: hardly any near the place, firm far off
  const KF = new Float64Array(NP); for (let j = CORE + WALL + 1; j < ROWS; j++) for (let i = 0; i < N; i++) { const e = id(i, j), d = Math.hypot(rest[2 * e] - AT[0], rest[2 * e + 1] - AT[1]); KF[e] = (.0004 + .05 * smooth(.7, 2.2, d)) * (OUT[i] / BED) * (d * TAU / N) * 18; }
  const push = new Float64Array(2 * NP); let pushK = 0;
  function energy(X, G) {
    G.fill(0); let E = 0;
    for (let t = 0; t < nt; t++) { const a = 2 * T[3 * t], b = 2 * T[3 * t + 1], c = 2 * T[3 * t + 2], x0 = X[a], y0 = X[a + 1], p = X[b] - x0, q = X[c] - x0, r = X[b + 1] - y0, s = X[c + 1] - y0, b0 = B[4 * t], b1 = B[4 * t + 1], b2 = B[4 * t + 2], b3 = B[4 * t + 3];
      const f0 = p * b0 + q * b2, f1 = p * b1 + q * b3, f2 = r * b0 + s * b2, f3 = r * b1 + s * b3, J = f0 * f3 - f1 * f2; if (!(J > 1e-6)) return Infinity; const l = Math.log(J), m = MU[t], L = LA[t], w = A[t]; E += w * (.5 * m * (f0 * f0 + f1 * f1 + f2 * f2 + f3 * f3 - 2 - 2 * l) + .5 * L * l * l);
      const g = (L * l - m) / J, P0 = w * (m * f0 + g * f3), P1 = w * (m * f1 - g * f2), P2_ = w * (m * f2 - g * f1), P3 = w * (m * f3 + g * f0), bx = P0 * b0 + P1 * b1, cx = P0 * b2 + P1 * b3, by = P2_ * b0 + P3 * b1, cy = P2_ * b2 + P3 * b3; G[b] += bx; G[b + 1] += by; G[c] += cx; G[c + 1] += cy; G[a] -= bx + cx; G[a + 1] -= by + cy; }
    for (let i = 0; i < NP; i++) { const k = KF[i]; if (!k) continue; const dx = X[2 * i] - rest[2 * i], dy = X[2 * i + 1] - rest[2 * i + 1]; E += .5 * k * (dx * dx + dy * dy); G[2 * i] += k * dx; G[2 * i + 1] += k * dy; }
    if (pushK) for (let i = 0; i < 2 * NP; i++) { E -= pushK * push[i] * X[i]; G[i] -= pushK * push[i]; }
    return E;
  }
  // down to where it lies at rest (L-BFGS)
  const n = 2 * NP, G = new Float64Array(n), G1 = new Float64Array(n), X1 = new Float64Array(n), d = new Float64Array(n), dotp = (a, b) => { let s = 0; for (let i = 0; i < n; i++) s += a[i] * b[i]; return s; };
  const DI = new Float64Array(n), weigh = () => { DI.fill(0); for (let t = 0; t < nt; t++) { const b0 = B[4 * t], b1 = B[4 * t + 1], b2 = B[4 * t + 2], b3 = B[4 * t + 3], w = A[t] * (2 * MU[t] + LA[t]), h = [(b0 + b2) ** 2 + (b1 + b3) ** 2, b0 * b0 + b1 * b1, b2 * b2 + b3 * b3]; for (let q = 0; q < 3; q++) { const e = 2 * T[3 * t + q]; DI[e] += w * h[q]; DI[e + 1] += w * h[q]; } } for (let i = 0; i < NP; i++) { DI[2 * i] = 1 / (DI[2 * i] + KF[i]); DI[2 * i + 1] = 1 / (DI[2 * i + 1] + KF[i]); } };   // (how stiff each point stands: the search's own measure)
  function settle(steps) {
    weigh(); const S = [], Y = [], Rh = []; let E = energy(x, G); if (E === Infinity) throw new Error('a triangle turned over'); let it = 0;
    for (; it < steps; it++) {
      for (let i = 0; i < n; i++) d[i] = -G[i]; const al = []; for (let k = S.length - 1; k >= 0; k--) { al[k] = Rh[k] * dotp(S[k], d); for (let i = 0; i < n; i++) d[i] -= al[k] * Y[k][i]; }
      const m = S.length; let ga = .5; if (m) { let v = 0; const Q = Y[m - 1]; for (let i = 0; i < n; i++) v += Q[i] * Q[i] * DI[i]; ga = 1 / (Rh[m - 1] * v); } for (let i = 0; i < n; i++) d[i] *= ga * DI[i]; for (let k = 0; k < m; k++) { const be = Rh[k] * dotp(Y[k], d); for (let i = 0; i < n; i++) d[i] += S[k][i] * (al[k] - be); }
      let gd = dotp(G, d); if (gd > 0) { for (let i = 0; i < n; i++) d[i] = -.3 * G[i] * DI[i]; gd = dotp(G, d); S.length = Y.length = Rh.length = 0; }
      let top = 0; for (let i = 0; i < n; i++) top = Math.max(top, Math.abs(d[i])); let st = Math.min(1, .05 / top), E1 = Infinity, tries = 0; for (; tries < 40; tries++) { for (let i = 0; i < n; i++) X1[i] = x[i] + st * d[i]; E1 = energy(X1, G1); if (E1 <= E + 1e-4 * st * gd) break; st *= .5; } if (tries === 40) break;
      const s = new Float64Array(n), y = new Float64Array(n); for (let i = 0; i < n; i++) { s[i] = X1[i] - x[i]; y[i] = G1[i] - G[i]; } const sy = dotp(s, y); if (sy > 1e-18) { S.push(s); Y.push(y); Rh.push(1 / sy); if (S.length > 9) { S.shift(); Y.shift(); Rh.shift(); } }
      x.set(X1); G.set(G1); const dE = E - E1; E = E1; if (dE < 1e-10) break;
    }
    return [it, E];
  }
  const frames = {}, keep = name => { frames[name] = x.slice(); }, L0 = TAU * R0;
  const go = (from, to, steps, its, tag) => { for (let k = 1; k <= steps; k++) { const t = k / steps, s = {}; for (const q in to) s[q] = mix(from[q] || 0, to[q], t); shape(s); const [i, E] = settle(its); if (k % 20 === 0 || k === steps) say(`${tag} ${k}/${steps}: ${i} rounds, energy ${E.toFixed(4)}`); } };
  // 1. a follicle grows to its full size in the tissue
  const seedS = { len: L0 * .8, thick: R0 * .45, rc: R0 * .55, uneven: 0, muW: .5, muC: .02, laC: 1.0 }, ripe = { len: TAU * .80, thick: .038, rc: .78, uneven: .2, muW: 1.4, muC: .02, laC: 1.2 };
  go(seedS, ripe, 40, 120, 'grows'); keep('ripe');
  // 2. it opens and empties: the wall is as long as it was, the room it goes round is not. First it gives way in a few places
  { const r = rng(17), P = [[.35, 1, .30], [1.30, .8, .22], [2.15, 1.2, .34], [2.95, .6, .20], [3.75, 1.1, .30], [4.62, .7, .22], [5.45, 1, .28]]; for (let j = CORE; j <= CORE + WALL; j++) for (let i = 0; i < N; i++) { const a = i / N * TAU; let v = 0; for (const [b, k, w] of P) { const q = Math.atan2(Math.sin(a - b), Math.cos(a - b)) / w; v += k * Math.exp(-q * q); } v = -(v - .55) + .8 * n3(...ring(a, 2.6)) + .7 * n1(...ring(a, 5.2, 4)); const e = id(i, j); push[2 * e] = v * Math.cos(a + .5 * n1(...ring(a, 1.4, 2))); push[2 * e + 1] = v * Math.sin(a + .5 * n1(...ring(a, 1.4, 2))); } }
  pushK = .0014; const empty = { ...ripe, rc: .47, len: ripe.len * 1.10, uneven: .8, muW: 1.3, laC: 1.6, muC: .008 }; go(ripe, empty, 50, 120, 'empties'); keep('red');
  // 3. the wall grows thick; the middle gives way
  pushK = .0004; const half = { ...empty, thick: .118, rc: .36, lobes: .15, len: ripe.len * 1.36, uneven: 1, muW: .60 }, gold = { ...half, thick: .182, rc: .22, lobes: .35, len: ripe.len * 1.52, uneven: 1, muW: .40, laC: 4 };
  go(empty, half, 40, 120, 'thickens'); keep('half'); go(half, gold, 40, 120, 'thickens'); keep('gold');
  // 4. it shrinks, folds and all
  pushK = 0; const buff = { ...gold, thick: .160, rc: .110, lobes: .7, muC: .10, laC: 20, len: ripe.len * .80, muW: .25 }, scar = { ...buff, thick: .106, rc: .078, lobes: 1.15, len: ripe.len * .27, muW: .12, muC: .08, laC: 60 };
  go(gold, buff, 40, 260, 'shrinks'); keep('buff'); go(buff, scar, 40, 260, 'shrinks'); keep('scar');
  return { N, rows: ROWS, T: Uint32Array.from(T), K: Uint8Array.from(K), rest, frames, pid, MID };
}
if (process.argv[1] && process.argv[1].endsWith('mark-grow.mjs')) { const t = Date.now(), g = grow(console.log); console.log(((Date.now() - t) / 1000).toFixed(1) + ' s'); if (process.argv[2]) fs.writeFileSync(process.argv[2], JSON.stringify({ T: [...g.T], K: [...g.K], frames: Object.fromEntries(Object.entries(g.frames).map(([k, v]) => [k, [...v].map(e => +e.toFixed(5))])) })); }
