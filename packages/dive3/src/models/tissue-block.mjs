// The liver cells round the focus as solids, for cells.mjs: each cell a many-sided body lofted from its own outline, rows of it set in
// from its edge: a lumpy top, its plate a little higher or lower than the next and leaning its own way, a small round edge, the next cell right beside it, and sides that go down
// FOOT um into the dark, where the channels between the plates are open gaps, with a floor far down that hardly shows. The bile's channels run half way down where two cells meet, out of
// sight from here: only the seam between them is tinged by it. Units: a
// thousandth of a millimetre from the focus, depth downwards ('ride'). Where which cell stands: tissue-plan.mjs (solid); the
// ground round them (lob.field) paints the same cells, from the same sums, and leaves out the ground where these stand.
import { ownNet, measure, solid, rise, FOOT, GROUPS, edgeAt } from './tissue-plan.mjs';
const { hypot, min, max, cos, sin, PI, floor, atan2, abs } = Math;
export const TILE = 34, ATLAS = [4, 2];   // (a lid's picture is 34 um wide)
const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, mixc = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
const hash = (i, k) => { const s = sin(i * 127.1 + k * 311.7) * 43758.5453; return s - floor(s); };
let made = null;
export function plan() { if (!made) { const net = ownNet(), M = measure(net); made = { net, M, S: solid() }; } return made; }
// how deep inside cell w a place lies
const inOf = w => { const { M } = plan(); return (x, z) => M.inside(w, x, z); };

// one cell: rows from its middle out to its edge, then down its wall. lod: 0 beside the focus, 1, 2, 3
const ROWS = [[[0.62, 0.3, 0], [6.0, 3.6, 1.3, 0.5, 0.12]], [[0.5, 0], [5.4, 2.6, 0.9, 0.2]], [[0], [4.6, 0.8]], [[0], [1.6]]], WALL = [[4.5, 9, FOOT], [8, FOOT], [8, FOOT], [FOOT]], SIDES = [44, 26, 14, 10];
function cellOf(w, lod, out, from) {
  const q = inOf(w), n = SIDES[lod]; let c = from.slice(), best = -1;
  // (its middle: where it is deepest)
  for (let s = 6; s > 0.4; s *= 0.6) for (let g = 0; g < 8; g++) { let m = null; for (let k = 0; k < 8; k++) { const p = [c[0] + s * cos(k * PI / 4), c[1] + s * sin(k * PI / 4)], v = q(...p); if (v > best + 1e-6) { best = v; m = p; } } if (!m) break; c = m; } if (best < 1.2) return;
  // rays from it: where the edge is, on many, then the places that share it out evenly, closer at the corners
  const ray = (a, s) => { const u = [cos(a), sin(a)]; let r = 0, d = q(...c) - s; if (d <= 0) return 0; for (let g = 0; g < 80; g++) { const st = max(0.12, 0.7 * d); r += st; d = q(c[0] + u[0] * r, c[1] + u[1] * r) - s; if (d <= 0) { let lo = r - st, hi = r; for (let k = 0; k < 14; k++) { const m = (lo + hi) / 2; if (q(c[0] + u[0] * m, c[1] + u[1] * m) > s) lo = m; else hi = m; } return (lo + hi) / 2; } if (r > 40) break; } return r; };
  const N = 240, E = Array.from({ length: N }, (_, i) => { const a = 2 * PI * i / N, r = ray(a, 0); return [c[0] + r * cos(a), c[1] + r * sin(a), a, r]; }), W = [0];
  for (let i = 0; i < N; i++) { const p = E[i], a = E[(i + N - 1) % N], b = E[(i + 1) % N], l = hypot(b[0] - p[0], b[1] - p[1]); let t = atan2(b[1] - p[1], b[0] - p[0]) - atan2(p[1] - a[1], p[0] - a[0]); t = abs(atan2(sin(t), cos(t))); W.push(W[i] + l + (lod > 1 ? 3 : 5) * min(t, 0.4)); }
  const wide = TILE * max(1, max(...E.map(e => e[3])) / 18.5);   // (a cell larger than a lid's picture wears it larger)
  const A = []; for (let k = 0; k < n; k++) { const s = W[N] * (k + 0.5 * hash(w, 3)) / n; let i = 0; while (i < N - 1 && W[i + 1] < s) i++; A.push(2 * PI * (i + (s - W[i]) / (W[i + 1] - W[i] || 1)) / N); }
  const { pos, nrm, idx, own, kind } = out, { M } = plan(), over = (x, z, s) => (w ? max(0, M.lift(w, x, z)) + M.lump(x, z) * smooth(0.3, 3, s) * (lod > 1 ? 0.5 : 1) : 0), push = (x, z, y, N3, k, s) => { pos.push(...[x, max(0.3, y), z].map(v => Math.round(v * 256) / 256));   // (in whole 256ths: they pack to a third less)
    const l = hypot(...N3) || 1; nrm.push(N3[0] / l, N3[1] / l, N3[2] / l); own.push(w); kind.push([k, s, w, c, wide]); };
  const grad = (x, z) => { const h = 0.12, gx = (q(x + h, z) - q(x - h, z)) / (2 * h), gz = (q(x, z + h) - q(x, z - h)) / (2 * h), l = hypot(gx, gz) || 1; return [gx / l, gz / l, min(1, l)]; }, slope = s => (rise(max(0, s - 0.04)) - rise(s + 0.04)) / (s < 0.04 ? 0.04 + s : 0.08);
  const [inner, near] = ROWS[lod], rows = [];
  for (const f of inner) rows.push(f ? { f } : { mid: true }); for (const s of near) rows.push({ s }); rows.push({ s: 0 });
  // (the inner rows as shares of the way to the first true row)
  const first = A.map(a => ray(a, min(near[0], best * 0.6))), R = rows.map(r => (r.mid ? null : r.f ? A.map((a, i) => first[i] * (1 - r.f)) : A.map((a, i) => (r.s === near[0] ? first[i] : max(ray(a, min(r.s, best * 0.72)), first[i] * 1.001))))); rows.sort(() => 0);
  const order = [inner.length - 1, ...inner.slice(0, -1).map((_, i) => i), ...near.map((_, i) => inner.length + i), rows.length - 1];
  const ring = []; order.forEach(o => { const r = rows[o]; ring.push(pos.length / 3); if (r.mid) { const h = 1.2, t = (x, z) => over(x, z, best); push(c[0], c[1], rise(best) + t(...c), [(t(c[0] + h, c[1]) - t(c[0] - h, c[1])) / (2 * h), 1, (t(c[0], c[1] + h) - t(c[0], c[1] - h)) / (2 * h)], 0, best); return; } A.forEach((a, i) => { const x = c[0] + R[o][i] * cos(a), z = c[1] + R[o][i] * sin(a), s = max(0, q(x, z)), g = grad(x, z), k = r.s === 0 ? 2.4 : min(2.4, slope(s)) * (s > 3 ? g[2] * 0.9 : 1); const h = lod ? 1.2 : 0.8, ox = (over(x + h, z, s) - over(x - h, z, s)) / (2 * h), oz = (over(x, z + h, s) - over(x, z - h, s)) / (2 * h); push(x, z, (r.s === 0 ? rise(0) : rise(s)) + over(x, z, r.s === 0 ? 0 : s), [ox - g[0] * k, 1, oz - g[1] * k], r.s === 0 ? 1 : 0, r.s === 0 ? 0 : s); }); });
  // the wall: down to under the gutters' banks
  for (const y of WALL[lod]) { const k = y === FOOT ? 3 : 2; ring.push(pos.length / 3); A.forEach((a, i) => { const x = c[0] + R[rows.length - 1][i] * cos(a), z = c[1] + R[rows.length - 1][i] * sin(a), g = grad(x, z); push(x, z, y + (y < FOOT ? over(x, z, 0) : 0), [-g[0], 0.12, -g[1]], k, y); }); }
  for (let j = 0; j + 1 < ring.length; j++) for (let i = 0; i < n; i++) { const b = ring[j + 1] + i, d = ring[j + 1] + (i + 1) % n; if (!j) idx.push(ring[0], d, b); else { const a = ring[j] + i, e = ring[j] + (i + 1) % n; idx.push(a, e, b, e, d, b); } } 
}
const cols = F => Object.fromEntries(Object.entries({ top: '#a35a50', cool: '#8a4a58', warm: '#b0744f', lip: '#c98b7c', wall: '#8a3a38', foot: '#1c0509', deep: '#5a1519', bank: '#2c080e', base: '#4a0d14', seam: '#b79a45' }).map(([k, v]) => [k, F.lin(v)]));
// far from the focus things are a little darker and duller, so that the eye goes to the middle
const lead = (x, z) => 1 - 0.3 * smooth(26, 170, hypot(x, z));
function finish(F, o) {
  const { M } = plan(), C = cols(F), m = F.mesh(new Float32Array(o.pos), Uint32Array.from(o.idx), {}), n = o.own.length; m.nrm = new Float32Array(o.nrm); m.uv = new Float32Array(2 * n); const ao = new Float32Array(n), sun = new Float32Array(n), thick = new Float32Array(n);
  F.paint(m, (p, q, i) => {
    const w = o.own[i], [k, s, id, c, wide] = o.kind[i], x = p[0], z = p[2], plate = plan().net.cells[w][2], tone = (1 + 0.24 * (hash(plate, 21) - 0.5) + 0.36 * (hash(id, 21) - 0.5)) * lead(x, z) * (1 - 0.035 * (w ? M.lift(w, x, z) : 0)), blood = M.chan(x, z).d < 2.6;
    let col = mixc(mixc(C.top, C.cool, w ? 0.7 * hash(id, 22) : 0.3), C.warm, w ? 0.42 * smooth(0.55, 1, hash(id, 23)) : 0).map(v => v * tone), a = 1, lid = 0;
    if (k === 0) { col = mixc(col, C.lip.map(v => v * lead(x, z)), (0.08 + 0.16 * smooth(130, 25, hypot(x, z))) * smooth(3.0, 1.0, s) * smooth(0.1, 0.9, s)); a = s < 0.9 ? 0.86 : 1; lid = smooth(1.1, 3.4, s); }
    else if (k === 1) { col = mixc(col, blood ? C.wall : C.seam, blood ? 0.35 : 0.8 - 0.5 * smooth(150, 230, hypot(x, z))); a = blood ? 0.86 : 0.8;   // (the bile's channel runs in the seam, green gold)
    } else if (k === 2) { const t = smooth(2, 13, s); col = mixc(blood ? C.wall : C.seam, C.deep, blood ? t : 0.6).map(v => v * lead(x, z)); a = (blood ? 0.8 : 0.4) * (1 - 0.55 * t); } else { col = C.foot; a = 0.2; }
    ao[i] = a; sun[i] = k > 2 ? 0.05 : k > 1 ? 0.75 - 0.5 * smooth(3, 12, s) : 1; thick[i] = k === 0 ? 1 - 0.55 * smooth(3, 0.6, s) : k === 1 ? 0.5 : 0.8;
    { const an = 2 * PI * hash(id, 11), dx = (x - c[0]) / wide, dz = (z - c[1]) / wide, u = clamp(dx * cos(an) - dz * sin(an), -0.49, 0.49), v = clamp(dx * sin(an) + dz * cos(an), -0.49, 0.49), t = w ? floor(hash(id, 12) * 8) : 0; m.uv[2 * i] = ((t % 4) + 0.5 + u) / 4; m.uv[2 * i + 1] = (floor(t / 4) + 0.5 + v) / 2; }
    return { col, rough: 0.62 + 0.1 * hash(id, 24), wet: k > 1 ? 0.01 : 0.02 + 0.03 * hash(id, 25), part: 0, move: lid * (0.35 + 0.65 * smooth(150, 30, hypot(x, z))), grain: 5, strength: 0 };
  });
  // (each corner's cell, by its middle: sets/cells.js, uWhole)
  for (let i = 0; i < n; i++) { const c = o.kind[i][3]; m.kind[4 * i] = clamp(Math.round(c[0] / 4) + 128, 0, 255); m.kind[4 * i + 2] = clamp(Math.round(c[1] / 4) + 128, 0, 255); }
  m.ao = ao; m.sun = sun; m.thick = thick; return m;
}
const empty = () => ({ pos: [], nrm: [], idx: [], own: [], kind: [] });
export function cells(F) { const o = empty(); for (const [w, lod] of plan().S) if (w) cellOf(w, lod, o, plan().net.cells[w]); return finish(F, o); }


// far down between the plates, a dark red floor: no more than where the gaps end. Its edge comes up to the painted ground beyond the last cells, so that nobody looks out under it; not at our column's own side, nor
// where an island's vessels go down
export function gutters(F) {
  const own = plan().net.L, C = cols(F), pos = [], nrm = [], idx = [], col = [], ao = [], part = [], uv = [], put = (x, y, z, n, c, a, k) => { pos.push(x, y, z); const l = hypot(...n) || 1; nrm.push(n[0] / l, n[1] / l, n[2] / l); col.push(c); ao.push(a); part.push(k); uv.push(0, 0); };
  // (and it ends inside our own column)
  const room = (t, r) => { let k = r; const u = [cos(t), sin(t)]; while (k > 1) { const x = k * u[0] - own.m[0], z = k * u[1] - own.m[1], l = hypot(x, z); if (l < edgeAt(own, x / l, z / l) - 16) break; k -= 4; } return k; };
  const LOW = FOOT - 1, n = 72, isles = GROUPS().filter(g => hypot(...g.at) < 700), R = [9, 22, 40, 64, 92, 130, 185, 235, 270, 300, 325, 350, 375, 400, 430, 460, 492], END = R[R.length - 1], well = [0, 1].map(i => own.m[i]); put(0, LOW, 0, [0, 1, 0], C.base, 0.5, 0.3);
  R.forEach((r, j) => { const o = 1 + j * n; for (let i = 0; i < n; i++) { const t = 2 * PI * i / n, e1 = min(r, room(t, END) + (r - END) * 0.02); put(e1 * cos(t), LOW, e1 * sin(t), [0, 1, 0], C.base.map(v => v * lead(r, 0)), 0.5, 0.3 * lead(r, 0)); const e = (i + 1) % n; if (!j) idx.push(0, o + e, o + i); else idx.push(o - n + i, o - n + e, o + i, o + i, o - n + e, o + e); } });
  { const o = pos.length / 3; for (let i = 0; i < n; i++) { const t = 2 * PI * i / n, e1 = min(END + 15, room(t, END + 15)), x = e1 * cos(t), z = e1 * sin(t), low = room(t, END + 15) < END || isles.some(g => hypot(g.at[0] - x, g.at[1] - z) < 52), e = (i + 1) % n; put(x, low ? LOW : 0.5, z, [-cos(t) * 0.5, 1, -sin(t) * 0.5], C.bank, 0.7, 0); idx.push(o - n + i, o - n + e, o + i, o + i, o - n + e, o + e); } }
  // (none under the vein's mouth: one looks down into that)
  const clear = (a, b) => { const x = pos[3 * a] - well[0], z = pos[3 * a + 2] - well[1], u = pos[3 * b] - pos[3 * a], v = pos[3 * b + 2] - pos[3 * a + 2], t = clamp(-(x * u + z * v) / (u * u + v * v || 1)); return hypot(x + t * u, z + t * v) > 70; }, IDX = []; for (let t = 0; t < idx.length; t += 3) { const [a, b, c] = idx.slice(t, t + 3); if (clear(a, b) && clear(b, c) && clear(c, a)) IDX.push(a, b, c); }
  const m = F.mesh(new Float32Array(pos), Uint32Array.from(IDX), {}); m.nrm = new Float32Array(nrm); m.uv = new Float32Array(uv);
  F.paint(m, (p, q, i) => ({ col: col[i], rough: 0.95, wet: 0, part: Math.round(255 * min(1, part[i])), move: 0, grain: 5, strength: 0 })); m.ao = Float32Array.from(ao); m.sun = Float32Array.from(ao, a => 0.4 * a); m.thick = new Float32Array(ao.length).fill(1);
  // (every triangle seen from above)
  for (let t = 0; t < m.idx.length; t += 3) { const [a, b, c] = [0, 1, 2].map(k => 3 * m.idx[t + k]), s = (m.pos[b] - m.pos[a]) * (m.pos[c + 2] - m.pos[a + 2]) - (m.pos[b + 2] - m.pos[a + 2]) * (m.pos[c] - m.pos[a]); if (s > 0) { const q = m.idx[t + 1]; m.idx[t + 1] = m.idx[t + 2]; m.idx[t + 2] = q; } }
  return m;
}
