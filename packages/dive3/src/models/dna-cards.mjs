// The DNA of "All the way in 3", fifth part: clumps of the chain as pictures, for what stands too far to walk round. Eight of
// some twelve beads (62 nm wide) and eight of some forty-five (140 nm), cut out of the chain itself, seen from one side. In the picture
// stand its colours, not how it is lit, and alpha; in the other one the way it looks (r to the right, g up) and how open it lies.
// The light is put on in the story, as on the beads themselves.
import { add, sub, mul, dot, len, dist, mix3, rng, quatRot, quatRandom } from '../../../../tools/forms/math.mjs';
import { chain, bez } from './dna-cloud.mjs';
import { HUB } from './dna-bead.mjs';
import { CREAM, TAN } from './dna-carve.mjs';

export const SHEET = { w: 1024, h: 640, near: 256, wide: 128, nm: [62, 140] };
// twelve or forty-five beads one after the other that lie close together: the places in the chain where they begin
function windows(n, half, want, seed) {
  const T = chain(), c = T.S.map(s => add(s.at, quatRot(s.q, HUB))), L = []; for (let i = 2; i + n < c.length - 2; i += 3) { const P = c.slice(i, i + n), m = mul(P.reduce(add), 1 / n), far = Math.max(...P.map(p => dist(p, m))); L.push({ i, m, far }); }
  L.sort((a, b) => a.far - b.far); const o = []; for (const w of L) if (o.length < want && o.every(q => Math.abs(q.i - w.i) > n * 0.45)) o.push(w); void seed; void half; return o;
}
export function sheet(F, bead) {
  const r = rng(11), T = chain(), W = SHEET.w, H = SHEET.h, col = new Uint8Array(4 * W * H), nrm = new Uint8Array(4 * W * H); for (let i = 0; i < W * H; i++) { nrm[4 * i] = nrm[4 * i + 1] = 128; nrm[4 * i + 2] = nrm[4 * i + 3] = 255; }
  const put = (t, x0, y0, s) => { for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) { const a = 4 * (y * s + x), b = 4 * ((y + y0) * W + x + x0); for (let k = 0; k < 4; k++) { col[b + k] = t.col.data[a + k]; if (k < 3) nrm[b + k] = t.nrm.data[a + k]; } } };
  const one = (w, n, half, size, rows, sides) => {
    const q = quatRandom(r), M = []; let k = Math.min(1, (half - 7) / w.far); void k;
    const at = p => quatRot(q, sub(p, w.m)), keep = p => len(p) < half - 6.4;
    for (let i = w.i; i < w.i + n; i++) { const s = T.S[i], c = at(add(s.at, quatRot(s.q, HUB))); if (!keep(c)) continue; { const b = F.moved(bead, p => at(add(s.at, quatRot(s.q, mul(p, s.k))))); b.whole = true; M.push(b); } const l = T.L[i], nx = T.S[i + 1]; if (i + 1 < w.i + n && nx && keep(at(add(nx.at, quatRot(nx.q, HUB))))) { const g = T.L[i + 1], c1 = F.sweep(Array.from({ length: 9 }, (_, e) => at(bez(g.P, e / 8))), { sides, rows, section: () => 1.0, taper: 0 }); M.push(F.paint(c1, () => ({ col: mix3(TAN, CREAM, 0.6), rough: 1, wet: 0, part: 0, grain: 7, strength: 0 }))); } void l; }
    const C = M.map((m, i) => (m.whole ? { m, c: [0, 1, 2].map(k => { let v = 0; for (let e = k; e < m.pos.length; e += 3) v += m.pos[e]; return v / (m.pos.length / 3); }) } : { m, i })), H = C.filter(c => c.c);
    // (each bead has its own shade already; what its neighbours take away is worked out from their middles)
    for (const { m, c } of C) for (let i = 0; i < m.pos.length / 3; i++) { const p = [m.pos[3 * i], m.pos[3 * i + 1], m.pos[3 * i + 2]], n = [m.nrm[3 * i], m.nrm[3 * i + 1], m.nrm[3 * i + 2]]; let o = 0; for (const h of H) if (h.c !== c) { const d = sub(h.c, p), l = Math.max(4.5, len(d)); if (l < 24) o += Math.max(0, dot(n, d) / l + 0.25) * (5 / l) ** 2; } m.ao[i] *= Math.max(0.2, 1 - 0.8 * o); }
    return F.tile(M, { size, box: [-half, -half, half, half], ss: 3, ao: 0, shade: 0 });
  };
  windows(13, 31, 8, 1).forEach((w, i) => put(one(w, 13, SHEET.nm[0] / 2, SHEET.near, 14, 8), (i % 4) * SHEET.near, Math.floor(i / 4) * SHEET.near, SHEET.near));
  windows(46, 70, 8, 2).forEach((w, i) => put(one(w, 46, SHEET.nm[1] / 2, SHEET.wide, 8, 6), i * SHEET.wide, 2 * SHEET.near, SHEET.wide));
  // (what stands beside a bead's edge gets that edge's own values, so that no pale or dark line comes in where the picture is read small)
  let had = Uint8Array.from({ length: W * H }, (_, i) => (col[4 * i + 3] > 127 ? 1 : 0)); for (let round = 0; round < 10; round++) { const now = had.slice(); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (had[i]) continue; const s = [0, 0, 0, 0, 0, 0]; let n = 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const u = x + a, v = y + b, j = v * W + u; if (u < 0 || v < 0 || u >= W || v >= H || !had[j]) continue; n++; for (let k = 0; k < 3; k++) { s[k] += col[4 * j + k]; s[3 + k] += nrm[4 * j + k]; } } if (n) { for (let k = 0; k < 3; k++) { col[4 * i + k] = s[k] / n; nrm[4 * i + k] = s[3 + k] / n; } now[i] = 1; } } had = now; }
  { const m = [0, 0, 0, 0, 0, 0]; let n = 0; for (let i = 0; i < W * H; i++) if (had[i]) { n++; for (let k = 0; k < 3; k++) { m[k] += col[4 * i + k]; m[3 + k] += nrm[4 * i + k]; } } for (let i = 0; i < W * H; i++) if (!had[i]) for (let k = 0; k < 3; k++) { col[4 * i + k] = m[k] / n; nrm[4 * i + k] = m[3 + k] / n; } }
  return { col: { w: W, h: H, data: col, alpha: true }, nrm: { w: W, h: H, data: nrm } };
}
