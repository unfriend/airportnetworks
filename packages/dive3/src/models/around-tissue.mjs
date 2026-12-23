// The liver seen from inside, for the walls round you (around.mjs, sets/around.js): not a picture of it but its plan, on a ball round the focus. `tissue` lays the
// cells in plates that run, one cell after the other, up from the horizon to where the wall opens over you, bend, end and join their neighbours; between the plates
// go the channels of blood, narrow and wide, with cross links and red cells in them. A cell is a place, a size, and to each neighbour either a shared face or a
// channel; its outline is worked out in the shader, so it is as sharp as you look at it, and no two are alike. `portraits` paints what a cell shows inside its
// outline (a nucleus, two, or none, a soft wet sheen), and the red cells, as one small picture: 4 x 4 fields.
// Sizes against each other: a cell about 1.0 x 0.7 of the unit (for 25 micrometres), a red cell 0.3, a channel 0.2 to 0.4 (sinusoids are 7 to 15 micrometres wide); all of it stands
// some three times as large as life on the wall. How it lies is made up.
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], unit = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); }, dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const step = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k, R2D = 180 / Math.PI;
const rng = h => () => { h = (h + 0x6D2B79F5) | 0; let t = Math.imul(h ^ h >>> 15, h | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const hash = (x, y, z, s) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647) ^ Math.imul(s, 1274126177); h = Math.imul(h ^ h >>> 13, 1103515245); h ^= h >>> 16; h = Math.imul(h, 2246822519); return ((h ^ h >>> 13) >>> 0) / 2147483648 - 1; };
// a smooth wander between -1 and 1; round: after how many steps x and y come back to where they were (0: never)
function wander(x, y, z, s, round = 0) { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), f = [x - i, y - j, z - k].map(t => t * t * t * (t * (6 * t - 15) + 10)), w = v => (round ? ((v % round) + round) % round : v); let o = 0; for (let c = 0; c < 8; c++) { const a = c & 1, b = c >> 1 & 1, d = c >> 2; o += hash(w(i + a), w(j + b), k + d, s) * (a ? f[0] : 1 - f[0]) * (b ? f[1] : 1 - f[1]) * (d ? f[2] : 1 - f[2]); } return o; }
const at3 = (p, k, s) => wander(p[0] * k + 11.3, p[1] * k + 7.1, p[2] * k + 3.7, s);

// FACE, CHANNEL: from how near a cell begins to come down to a neighbour it shares a face with, and to a channel (the shader's own measure, sets/around.js; BUMP / 2 (1 - HOLD) is the most that does not show the net)
export const NET = { FACE: .085, CHANNEL: .60, BUMP: 3, HOLD: .33, SLOPE: 4.4, WIDE: 55 / 320 };   // (BUMP: how much higher a cell is in its middle than at a neighbour's; HOLD: how far two with a shared face reach over for each other; SLOPE: how steep a side is; WIDE: a unit in the picture, its share)
export function tissue({ axis, seed = 5, size = 1.09, most = 640 }) {
  const R = rng(seed), A = unit(axis);
  // how large a cell is, by how high up it stands: as small as the ground's own where the two meet, larger as the wall comes over you, coarse where the ground hides it
  const unitAt = p => { const e = Math.asin(p[1]) * R2D; return size * (e < -11 ? mix(24, 7.4, step(-24, -9, e)) : mix(7.4, 11.6, step(-4, 55, e))) / R2D * (1 + .10 * at3(p, 2.2, 1)); };
  const way = p => { const n = [2, 3, 4].map(s => at3(p, 1.25, s) + .35 * at3(p, 3.1, s + 4)), v = add(A, n, .95); return unit(add(v, p, -dot(v, p))); }, apart = p => 1.3 * unitAt(p) * (1 + .10 * at3(p, 5, 9));
  const ball = () => { const y = 2 * R() - 1, a = 6.28318 * R(), w = Math.sqrt(1 - y * y); return [w * Math.cos(a), y, w * Math.sin(a)]; };
  // ---- the plates: lines that keep their distance, each until it comes too near another
  const lines = [], P = [], near = (p, own) => { let m = 9; for (const q of P) if (q.l !== own) m = Math.min(m, dist(p, q.p)); return m; };
  const grow = s => {
    const L = [s]; let ends = 0; for (const dir of [1, -1]) { let p = s, last = null, len = 0; const most = 5 + 12 * R(); for (let i = 0; i < 4000; i++) { const u = unitAt(p); let w = way(p); if (last && dot(w, last) < 0) w = w.map(x => -x); if (!last) w = w.map(x => x * dir); p = unit(add(p, w, .08 * u)); last = w; len += .08; if (near(p, -1) < .66 * apart(p) || len > most) break; let self = false; for (let j = 0; j < L.length; j++) { const q = dir > 0 ? L[j] : L[L.length - 1 - j]; if (j < L.length - 20 && dist(p, q) < .7 * apart(p)) { self = true; break; } } if (self) break; if (dir > 0) L.push(p); else L.unshift(p); } ends++; } return L;
  };
  const take = s => { const L = grow(s), l = lines.length; lines.push(L); for (const p of L) P.push({ p, l }); return L; };
  const queue = [take(unit([.2, .1, -1]))]; while (queue.length) { const L = queue.shift(); for (let i = 3; i < L.length; i += 4) for (const s of [1, -1]) { const p = L[i], q = unit(add(p, cross(p, way(p)), s * apart(p))); if (near(q, -1) >= .95 * apart(q)) queue.push(take(q)); } }
  for (let i = 0; i < 9000; i++) { const q = ball(); if (near(q, -1) >= .92 * apart(q)) take(q); }
  // ---- the cells along them; now and then a channel crosses the plate
  const C = []; let plate = 0; for (const L of lines) {
    const S = [0]; for (let i = 1; i < L.length; i++) S.push(S[i - 1] + dist(L[i], L[i - 1]) / unitAt(L[i])); const all = S[S.length - 1] + .5, n = Math.max(1, Math.round(all / .72)), W = []; let run = 5 + Math.floor(7 * R()); for (let k = 0; k < n; k++) { W.push(.78 + .5 * R()); if (--run === 0 && k < n - 2) { W.push(-.34); run = 5 + Math.floor(7 * R()); } } const sum = W.reduce((a, b) => a + Math.abs(b), 0); let s = -.25; plate++;
    for (const w of W) { const a = Math.abs(w) / sum * all; if (w < 0) { plate++; s += a; continue; } const m = s + a / 2; s += a; let i = 1; while (i < L.length - 1 && S[i] < m) i++; const f = L.length > 1 ? (m - S[i - 1]) / (S[i] - S[i - 1] || 1) : 0, p = L.length > 1 ? unit(add(L[i - 1], add(L[i], L[i - 1], -1), f)) : L[0], side = cross(p, way(p)); C.push({ p: unit(add(p, side, .07 * unitAt(p) * (2 * R() - 1))), plate }); }
  }
  // (what stands too close makes room)
  for (let t = 0; t < 30; t++) for (let i = 0; i < C.length; i++) for (let j = 0; j < i; j++) { const a = C[i], b = C[j], u = unitAt(a.p), want = (a.plate === b.plate ? .60 : 1.0) * u, d = dist(a.p, b.p); if (d >= want || d < 1e-6) continue; const v = add(a.p, b.p, -1), k = .25 * (want - d) / d; a.p = unit(add(a.p, v, k)); b.p = unit(add(b.p, v, -k)); }
  // between two cells: a shared face, or a channel, here narrow, there wide; in places two plates lie face to face, two cells thick
  const blood = (i, j) => { if (C[i].plate === C[j].plate) return false; const m = unit(add(C[i].p, C[j].p)); return at3(m, 2.6, 21) + .3 * at3(m, 7, 22) < .36; };
  // (and so that no cell has a spike: where two meet, the middle between them lies on the line between the two others there)
  let T = hull(C.map(c => c.p)); const across = () => { const E = new Map(); for (const t of T) for (let k = 0; k < 3; k++) { const i = t[k], j = t[(k + 1) % 3], id = i < j ? i + ' ' + j : j + ' ' + i; if (!E.has(id)) E.set(id, [i, j, t[(k + 2) % 3]]); else E.get(id).push(t[(k + 2) % 3]); } return [...E.values()]; };
  for (let t = 0; t < 120; t++) {
    const M = C.map(() => [0, 0, 0]), n = C.map(() => 0), push = (i, v, k) => { M[i] = add(M[i], v, k); n[i]++; };
    for (const [i, j, a, b] of across()) {
      const P = C[i].p, Q = C[j].p, m = add(P, Q).map(x => x / 2), l = add(C[b].p, C[a].p, -1), f = dot(add(m, C[a].p, -1), l) / dot(l, l), e = add(m, add(C[a].p, l, f), -1), u = unitAt(unit(m)), d = add(P, Q, -1), L = Math.hypot(...d), want = (blood(i, j) ? 1.32 : C[i].plate === C[j].plate ? .70 : .86) * u;
      const h = Math.min(1.2, .6 + t / 60); push(i, e, -.5 * h); push(j, e, -.5 * h); push(a, e, h * .5 * (1 - f)); push(b, e, h * .5 * f); push(i, d, .34 * (want - L) / L); push(j, d, -.34 * (want - L) / L);
    }
    C.forEach((c, i) => { if (c.p[1] > -.2) c.p = unit(add(c.p, M[i], 1.4 / n[i])); }); T = hull(C.map(c => c.p));
  }
  const Q = C.map(c => c.p), links = new Map(), key = (i, j) => (i < j ? i + ' ' + j : j + ' ' + i);
  for (const t of T) for (let k = 0; k < 3; k++) { const i = t[k], j = t[(k + 1) % 3], id = key(i, j); if (links.has(id)) continue; const m = unit(add(Q[i], Q[j])), b = blood(i, j); links.set(id, { i, j, blood: b, d: b ? NET.CHANNEL * (1 + .10 * at3(m, 4.5, 23)) : NET.FACE * (1 + .2 * at3(m, 6, 24)) }); }
  // the wall at a place in a triangle, w its shares of the three corners, as the shader has it: which cell it is of the three, and how high it stands (0 the floor of a channel, 1 the top of a cell)
  const wall = (t, w) => {
    const l = [0, 1, 2].map(k => links.get(key(t[(k + 1) % 3], t[(k + 2) % 3]))), s = [0, 1, 2].map(k => { const x = (k + 1) % 3, y = (k + 2) % 3; return NET.BUMP * (w[k] + NET.HOLD * ((l[y].blood ? 0 : w[x]) + (l[x].blood ? 0 : w[y]))); }), k = s.indexOf(Math.max(...s)), x = (k + 1) % 3, y = (k + 2) % 3;
    return [k, Math.max(0, 1 - NET.SLOPE * (Math.max(0, l[y].d - s[k] + s[x]) + Math.max(0, l[x].d - s[k] + s[y])))];
  };
  const F = Q.map(p => 1 + Math.max(-.16, Math.min(.16, .15 * (1.0 * at3(p, 2.2, 41) + .7 * at3(p, 5.5, 42))))), high = p => { for (const t of T) { const [a, b, c] = t.map(i => Q[i]), v = dot(cross(a, b), c), w = [dot(cross(b, c), p) / v, dot(cross(c, a), p) / v, dot(cross(a, b), p) / v]; if (Math.min(...w) < 0) continue; const q = w.map((x, k) => x / F[t[k]]), all = q[0] + q[1] + q[2]; return [wall(t, q.map(x => x / all))[1], 1 / all]; } return [1, 1]; };   // (on the triangle as it stands, and how far off that is)
  // ---- the red cells: in the channels' middles, in bunches
  const reds = []; for (let n = 0; n < 60000 && reds.length < most - T.length; n++) {
    const p = ball(), u = unitAt(p); if (p[1] < -.05 || at3(p, 2.4, 31) < .12 - .5 * n / 60000 || reds.some(r => dist(r.p, p) < .27 * u) || high(p)[0] > 0) continue;
    const x = unit(cross(p, [.3, .1, .9])), z = cross(p, x); let clear = true, along = x, best = 9; for (let k = 0; k < 8 && clear; k++) { const a = k * Math.PI / 4, v = add(x.map(q => q * Math.cos(a)), z, Math.sin(a)), h = high(unit(add(p, v, .11 * u)))[0]; if (h > .35) clear = false; if (h < best) { best = h; along = v; } } if (clear) reds.push({ p, u, along });
  }
  // (no cell shows more of the picture than its own field)
  const reach = C.map(c => unitAt(c.p)); for (const t of T) for (let i = 0; i <= 12; i++) for (let j = 0; j <= 12 - i; j++) { const w = [i / 12, j / 12, 1 - (i + j) / 12], [k, y] = wall(t, w); if (y > 0) reach[t[k]] = Math.max(reach[t[k]], dist(unit(add(add(Q[t[0]].map(x => x * w[0]), Q[t[1]], w[1]), Q[t[2]], w[2])), Q[t[k]]) / .69); }
  return { cells: C.map((c, i) => ({ p: c.p, u: reach[i], far: F[i], turn: .55 * (2 * R() - 1), tone: R() })), tris: T.map(t => [...t, ...[0, 1, 2].map(k => links.get(key(t[(k + 1) % 3], t[(k + 2) % 3])).d)]), reds: reds.map(r => ({ ...r, far: high(r.p)[1], turn: .55 * (2 * R() - 1), tone: R() })), plates: plate, blood: [...links.values()].filter(l => l.blood).length, links: links.size };
}
// the ball's points joined up, each with those next to it (its hull), seen from inside the wall's outer side as before: counter-clockwise from without
function hull(P) {
  const n = P.length, vol = (a, b, c, d) => dot(cross(add(b, a, -1), add(c, a, -1)), add(d, a, -1)); let F = []; const [a, b, c] = [0, 1, 2]; let d = 3; while (Math.abs(vol(P[a], P[b], P[c], P[d])) < 1e-6) d++;
  for (const f of [[a, b, c, d], [a, c, d, b], [a, d, b, c], [b, d, c, a]]) F.push(vol(P[f[0]], P[f[1]], P[f[2]], P[f[3]]) < 0 ? [f[0], f[1], f[2]] : [f[0], f[2], f[1]]);
  for (let i = 0; i < n; i++) { if ([a, b, c, d].includes(i)) continue; const E = new Set(), keep = []; for (const f of F) { if (vol(P[f[0]], P[f[1]], P[f[2]], P[i]) > 1e-12) { for (let k = 0; k < 3; k++) { const e = f[k] + ' ' + f[(k + 1) % 3], r = f[(k + 1) % 3] + ' ' + f[k]; if (E.has(r)) E.delete(r); else E.add(e); } } else keep.push(f); } for (const e of E) { const [x, y] = e.split(' ').map(Number); keep.push([x, y, i]); } F = keep; }
  return F;
}

// ---- what a cell shows, and what a red cell is: r how bright of itself, g how it stands to the light (from up the picture; .5 straight to you), b its colour's place (0 blood, .5 a cell,
// 1 a nucleus), a how far it pushes its outline out (a cell), or whether there is anything (a red cell: over .51; hardly more than a cell's, or it would show in the outline of one whose field ends beside it)
export const FIELDS = { n: 320, cells: 12, reds: 16 };
export function portraits(n = FIELDS.n) {
  const SS = 3, N = n * SS, T = N / 4, U = NET.WIDE * N, R = rng(91), out = new Uint8Array(4 * n * n), noise = (x, y, k, s) => wander(x / N * k, y / N * k, .5, s, k), clamp = v => Math.min(1, Math.max(0, v));
  const nuclei = Array.from({ length: 12 }, (_, i) => { const two = i % 4 === 1, none = i % 5 === 2, a = 6.28318 * R(), o = []; if (none) return o; for (const s of two ? [1, -1] : [1]) o.push({ x: two ? s * .17 * Math.cos(a) + .03 : .16 * (2 * R() - 1), y: two ? s * .14 * Math.sin(a) : .12 * (2 * R() - 1), r: (two ? .13 : .165) * (.92 + .2 * R()), q: .88 + .2 * R(), t: 3.14 * R(), spots: Array.from({ length: 1 + Math.floor(2 * R()) }, () => [.5 * (2 * R() - 1), .5 * (2 * R() - 1), .2 + .1 * R()]) }); return o; });
  const discs = Array.from({ length: 16 }, (_, i) => ({ flat: [.96, .82, .62, .46][i % 4] * (.95 + .1 * R()), t: 3.14 * R(), cup: .7 + .5 * R() }));
  const F = new Float64Array(4); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    F.fill(0); for (let b = 0; b < SS; b++) for (let a = 0; a < SS; a++) {
      const x = i * SS + a + .5, y = j * SS + b + .5, fi = Math.floor(x / T), fj = Math.floor(y / T); let r, g, h, w;
      if (fj < 3) {
        const X = (x - (fi + .5) * T) / U, Y = -(y - (fj + .5) * T) / U, d = Math.hypot(X / .56, Y / .46), n1 = noise(x, y, 24, 51), n2 = noise(x, y, 56, 52), n3 = noise(x, y, 14, 53);
        r = (.84 + .06 * n1 + .06 * n2) * (1 - .12 * step(.35, 1.15, d)); g = .5 + .34 * Y / .46 * (1 - step(.8, 1.5, d)); h = .5 + .035 * n3 - .06 * step(.15, .7, n2 * .6 + n1 * .6); w = .5 + .14 * noise(x, y, 12, 54);
        { // (its mitochondria: short bright rods, as on the slabs below)
          const G = T / 11, gi = Math.floor(x / G), gj = Math.floor(y / G); for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) { const q = hash(gi + u, gj + v, 7, 61); if (q < -.1) continue; const a = 3.14 * hash(gi + u, gj + v, 9, 62), px = (gi + u + .5 + .4 * hash(gi + u, gj + v, 3, 63)) * G - x, py = (gj + v + .5 + .4 * hash(gi + u, gj + v, 5, 64)) * G - y, al = (px * Math.cos(a) + py * Math.sin(a)) / G, ac = (py * Math.cos(a) - px * Math.sin(a)) / G, k = 1 - step(.10, .19, Math.hypot(ac, Math.max(0, Math.abs(al) - .24 - .1 * q))); h = mix(h, .33, .8 * k); r += .07 * k; } }
        r += .10 * Math.exp(-(((X + .04 + .05 * n3) / .22) ** 2) - ((Y - .25 + .5 * X * X - .03 * n3) / .06) ** 2) * (.75 + .35 * n1);
        for (const e of nuclei[fj * 4 + fi]) { const c = Math.cos(e.t), s = Math.sin(e.t), dx = X - e.x, dy = Y - e.y, q = Math.hypot((dx * c + dy * s) / e.r, (dy * c - dx * s) / e.r / e.q), k = 1 - step(.86, 1.08, q); h = mix(h, .80 + .06 * n1, k); r = mix(r, .88 - .06 * step(.45, 1, q) + .05 * n2, k); g += k * .09 * dy / e.r; for (const [sx, sy, sr] of e.spots) r -= k * .10 * (1 - step(sr * .5, sr * 1.3, Math.hypot(dx / e.r - sx, dy / e.r - sy))); }
      } else {
        const H = T / 2, ri = Math.floor(x / H), rj = Math.floor((y - 3 * T) / H), e = discs[rj * 8 + ri], X = (x - (ri + .5) * H) / (.25 * H), Y = -(y - 3 * T - (rj + .5) * H) / (.25 * H), c = Math.cos(e.t), s = Math.sin(e.t), dx = X * c + Y * s, dy = (Y * c - X * s) / e.flat, q = Math.hypot(dx, dy), open = step(.4, .9, e.flat);
        // (a disc thick at its rim and thin in the middle; the flatter it is seen, the less of the middle)
        const lean = q < .68 ? -open * e.cup * Math.sin(q / .68 * Math.PI) * .7 : Math.sin(Math.min(1, (q - .68) / .32) * 1.5), ny = q > 1e-3 ? (dy * c / e.flat + dx * s) / Math.hypot(dx, dy / e.flat) : 0;
        r = .92 - .22 * open * (1 - step(.1, .7, q)) - .25 * step(.82, 1.05, q); g = .5 + .34 * lean * ny; h = .03 + .10 * step(.5, 1, lean * ny); w = .69 - .18 * step(.88, 1.10, q); if (q > 1) { const o = Math.hypot(dx, dy + .12); r = mix(.30, .68, step(1.4, 1.7, o)); h = 0; g = .5; w = Math.max(w, .51 + .05 * (1 - step(1, 1.5, o))); }   // (its soft shade; beyond it as a cell's rim, which looks in here)
      }
      F[0] += r; F[1] += g; F[2] += h; F[3] += w;
    } const o = 4 * (j * n + i); for (let k = 0; k < 4; k++) out[o + k] = Math.round(255 * clamp(F[k] / SS / SS));
  }
  return { w: n, h: n, data: out, alpha: true };
}
// the plan as whole numbers, for the data file: places in 1/30000, sizes and far in 1/10000, turns and tones in 1/100, distances in 1/100
export function packed(t) {
  const p = v => v.map(x => Math.round(3e4 * x)), row = (c, field) => [...p(c.p), Math.round(1e4 * c.u), Math.round(1e4 * c.far), Math.round(100 * c.turn), Math.round(100 * c.tone), field]; const bag = (n, from) => { let last = -1; return i => { let f = (i * 7 + Math.floor(i / n) * 3) % n; if (f === last) f = (f + 1) % n; last = f; return from + f; }; }, a = bag(FIELDS.cells, 0), b = bag(FIELDS.reds, 0);
  return { cells: t.cells.flatMap((c, i) => row(c, a(i))), tris: t.tris.flatMap(e => [e[0], e[1], e[2], Math.round(100 * e[3]), Math.round(100 * e[4]), Math.round(100 * e[5])]), reds: t.reds.flatMap((c, i) => row(c, b(i))) };
}
