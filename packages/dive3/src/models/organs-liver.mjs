// The liver as the opening shows it (organs.liver): its front, which up to 29.5 mm from the axis is exactly the ball PL.body.dome (the
// lobules' ground lies in it), its one sharp lower edge with the two notches, the first of its underside, and the round cord of the
// falciform ligament lying in the cleft between its two lobes. It goes on till the lining lies against it.
import { EX, front, reach, free, at, polar, CORD, over, COL, mix, smooth, bell, norm, curve, fbm, mix3, nz, n2 } from './organs-base.mjs';

// the columns: closer where its edge turns
function columns(N) {
  const K = 1440, W = [0], p = i => { const b = i / 4; return at(b, reach(b)); }; for (let i = 1; i <= K; i++) { const a = p(i - 1), c = p(i); W.push(W[i - 1] + 0.5 * Math.min(1.2, Math.hypot(a[0] - c[0], a[2] - c[2])) + 0.2); }
  const out = []; let j = 0; for (let i = 0; i < N; i++) { const t = i / N * W[K]; while (W[j + 1] < t) j++; out.push((j + (t - W[j]) / (W[j + 1] - W[j])) / 4); } return out;
}
export function liver(F, { N = 132, dome = [3, 6, 9, 12, 15, 18, 21, 24, 27, 29.5], out = 17 } = {}) {
  const cols = columns(N).map(b => ({ b, R: reach(b), open: free(b), how: Array.from({ length: 21 }, (_, i) => (free(b + 1.8 * (i - 10)) ? 1 : 0) * Math.cos((i - 10) / 11 * Math.PI / 2) ** 2).reduce((q, v) => q + v, 0) / 11 }))   // (how: the same, going over: its rows lie closer to an edge, and a sudden change would show as a crease);
  const rows = [cols.map(() => at(0, 0, front(0, 0)))], RD = 2.6;   // (RD: how round its edge is)
  const place = (c, r) => { const d = c.R - r; return at(c.b, r, front(c.b, r) - (c.open && d < RD ? RD * 0.85 * (1 - Math.sqrt(Math.max(0, 1 - ((RD - d) / RD) ** 2))) : 0)); };
  for (const r of dome) rows.push(cols.map(c => place(c, r)));
  for (let j = 1; j <= out; j++) rows.push(cols.map(c => { const t = j / out; return place(c, mix(EX, c.R, mix(t ** 1.35, 1 - (1 - t) ** 1.9, c.how))); }));
  // under the edge: back in and down
  const edge = rows[rows.length - 1]; for (const [u, d] of [[0.35, 1.0], [1.6, 2.4], [5, 5.0], [12, 10], [20, 17]]) rows.push(cols.map((c, i) => { const q = at(c.b, c.R - (c.open ? u : -u * 0.2)); return [q[0], edge[i][1] - d, q[2]]; }));
  const m = F.grid(N, rows.length - 1, (i, j) => rows[j][i % N], { wrap: true }), nf = dome.length + out;
  { let s = 0; for (let i = 0; i < F.count(m); i++) s += m.nrm[3 * i + 1]; if (s < 0) { const o = F.flipped(m); m.idx = o.idx; m.nrm = o.nrm; } }
  // broad shallow swells in its shine alone (a tenth of a millimetre over 15 to 20 mm)
  for (let i = 0; i < F.count(m); i++) { const p = F.at(m.pos, i), n = F.at(m.nrm, i), e = 0.8, amp = 0.16, g = [0, 1, 2].map(k => { const a = p.slice(), b = p.slice(); a[k] += e; b[k] -= e; const f = q => amp * fbm(n2, q[0] / 17, q[1] / 17, q[2] / 17, 2); return (f(a) - f(b)) / (2 * e); }), dn = g[0] * n[0] + g[1] * n[1] + g[2] * n[2]; F.put(m.nrm, i, norm([0, 1, 2].map(k => n[k] - g[k] + dn * n[k]))); }
  F.paint(m, (p, n, i) => {
    const [b, r] = polar(p), d = reach(b) - r, t = 0.5 + 0.5 * fbm(nz, p[0] / 24, p[1] / 24, p[2] / 24, 3), q = 0.5 + 0.5 * fbm(n2, p[0] / 8 + 7, p[1] / 8, p[2] / 8, 2), low = smooth(0.2, 1.6, front(b, r) - p[1] - 1.8), edgy = bell((d - 0.9) / 1.3) * (free(b) ? 1 : 0) * (1 - low);
    let c = mix3(mix3(COL.liver, COL.liverWarm, 0.75 * smooth(0.35, 0.85, t)), COL.liverDark, 0.6 * smooth(0.55, 0.15, t) + 0.35 * low); c = mix3(c, COL.liverWarm, 0.25 * smooth(0.5, 0.95, q) + 0.55 * edgy);   // (the edge is thin: a little light comes through it)
    return { col: c, rough: 0.60 + 0.05 * t, wet: 0.15, part: low > 0.5 ? 3 : 0, grain: 5, strength: 0, move: 1 }; });
  m.ringN = nf; return m;
}
// the cord: a low soft fold along the cleft, from the notch in the edge round the head's side of the dome till the wall has it. Its
// two sides run out into the liver's skin, so it has no edge; its ends grow narrow and sink into what they come from
export function cord(F, on0) {
  const B = F.bvh([on0]);
  const P = curve(CORD.map(p => [p[0], 0, -p[1]])), K = 110, half = 6.2, S = 14, up = (x, z) => { const t = B.ray(x, 60, z, 0, -1, 0, 200, false); if (t < 200) return 60 - t; const [b, r] = polar([x, 0, z]); return front(b, r); };   // (it lies on the very faces)
  const m = F.grid(K, S, (i, j) => {
    const u = i / K, c = P(u), t = P.tangent ? P.tangent(u) : norm([0, 1, 2].map(k => P(Math.min(1, u + 0.01))[k] - P(Math.max(0, u - 0.01))[k])), s = (j / S - 0.5) * 2, q = Math.sign(s) * Math.abs(s) ** 1.3 * half * (0.22 + 0.78 * smooth(0, 0.13, u)), l = Math.hypot(t[0], t[2]) || 1, x0 = c[0] - t[2] / l * q, z0 = c[2] + t[0] / l * q, [b0, r0] = polar([x0, 0, z0]), [x, , z] = at(b0, Math.min(r0, reach(b0) - 0.9));   // (never over the edge)
    const w = q - 0.9 * fbm(n2, u * 7, 1, 4, 2), top = (2.3 + 0.5 * fbm(nz, u * 9, 3, 1, 2)) * Math.exp(-((w / 1.8) ** 2)) + 0.5 * Math.exp(-((w / 4) ** 2)); return [x, up(x, z) + top * smooth(-0.02, 0.16, u) - (0.35 + 1.1 * smooth(0.15, 0.02, u)) * smooth(0.45, 1, Math.abs(s)) - 0.12 - 5 * (1 - smooth(-0.02, 0.035, u)), z, 1, Math.exp(-((w / 1.9) ** 2)) * smooth(-0.02, 0.14, u)];
  });
  { let s = 0; for (let i = 0; i < F.count(m); i++) s += m.nrm[3 * i + 1]; if (s < 0) { const o = F.flipped(m); m.idx = o.idx; m.nrm = o.nrm; } }
  const on = m.pig.slice(); F.paint(m, (p, n, i) => { const t = 0.5 + 0.5 * fbm(nz, p[0] / 24, p[1] / 24, p[2] / 24, 3), v = 0.5 + 0.5 * fbm(nz, p[0] / 5, p[1] / 5, p[2] / 5, 2); return { col: mix3(mix3(COL.liver, COL.liverWarm, 0.75 * smooth(0.35, 0.85, t)), mix3(COL.cord, COL.liverWarm, 0.3 * v), 0.92 * on[i]), rough: 0.5, wet: 0.22, part: 1, grain: 6, strength: 0, move: 1 }; }); delete m.uv; return m;
}
