// The liver (organs.liver): one skin of rings about the window's axis. Its front is exactly the ball PL.body.dome within 32 mm of
// the axis (the lobules' ground lies in it), then runs out to the outline of organs-base.mjs: a round back and right side, a thin
// left lobe, one sharp lower edge with two notches. Behind, a hollowed underside. The ligament between the lobes and the
// gallbladder under the edge are pieces of their own. Front and size: a standard adult liver, 20 cm across, about 17 head to foot.
import { FO, D2R, U, C0, RD, EX, edgeAt, eff, slope, liverFront, dip, cleft, polar, rim, COL, toStory, clamp, mix, smooth, bell, noise3, mad, norm, add, mul, sub, cross, wrap } from './organs-base.mjs';
import { mix3, fbm } from '../../../../tools/forms/math.mjs';

const nz = noise3(77), n2 = noise3(78);
const POLE = [-38, 268, -22];   // where the back closes
// the columns: directions packed where the outline runs far out, even about the dome
function columns(N) {
  const K = 1440, E = Array.from({ length: K + 1 }, (_, i) => { const a = i / K * 360, [R] = edgeAt(a); return [R * Math.cos(a * D2R), R * Math.sin(a * D2R)]; }), W = [0];
  const way = i => { const a = E[(i + K - 6) % K], b = E[(i + 6) % K]; return Math.atan2(b[1] - a[1], b[0] - a[0]); };
  for (let i = 1; i <= K; i++) { const turn = Math.abs(((way(i % K) - way(i - 1) + 3 * Math.PI) % (2 * Math.PI)) - Math.PI), l = Math.hypot(E[i][0] - E[i - 1][0], E[i][1] - E[i - 1][1]); W.push(W[i - 1] + 0.45 * l + 0.40 * 60 * 2 * Math.PI / K + 9 * Math.sqrt(turn * l)); }   // (closer where the outline turns: a straight side hides nothing)
  const out = []; let j = 0; for (let i = 0; i < N; i++) { const t = i / N * W[K]; while (W[j + 1] < t) j++; out.push((j + (t - W[j]) / (W[j + 1] - W[j])) / K * 360); } return out;
}
// one place on the front, by the ball's own distance q (0..the edge's) along a direction, with the edge's roundness taken off
function front(dir, x, info) {
  const [R, e, rd, k] = info, r = x, c = Math.cos(dir * D2R), s = Math.sin(dir * D2R), px = FO[0] + c * r, py = FO[1] + s * r, q = Math.min(eff(r, k), RD * 0.9999); let z = C0[2] + Math.sqrt(RD * RD - q * q) - dip(px, py);
  const d = R - r; if (rd > 0.2 && d < rd) z -= rd * 0.8 * (1 - Math.sqrt(Math.max(0, 1 - ((rd - d) / rd) ** 2)));
  const w = smooth(33, 60, r) * smooth(0, 9, d); return [px, py, z + 0.9 * w * fbm(nz, px / 34, py / 34, 1, 2)];
}
const inv = (qw, R, k) => { let a = 0, b = R; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (eff(m, k) < qw) a = m; else b = m; } return (a + b) / 2; };

// N columns; fr: rows on the front, by share of the way; back: rows behind
export function liver(F, { N = 126, dome = [2, 4.5, 7, 9.5, 12, 14.5, 17, 19.5, 22, 24.5, 27, 29.5, 32], out = 17, back = 11 } = {}) {
  const cols = columns(N).map(a => { const e = edgeAt(a), k = slope(e[0], e[1]); return { a, info: [...e, k], R: e[0], e: e[1], k }; }), rows = [];
  rows.push(cols.map(() => [FO[0], FO[1], C0[2] + RD])); for (const r of dome) rows.push(cols.map(c => front(c.a, Math.min(r, c.R - 3), c.info)));
  // from the ball's end to the edge: even steps of the way along the skin, closer at the edge
  for (let j = 1; j <= out; j++) { const t = j / out; rows.push(cols.map(c => {
    const r0 = Math.min(32, c.R - 3), sharp = c.info[2] > 0.2; let r;
    if (sharp) { const u = 1 - (1 - t) ** 1.7; r = mix(r0, c.R, u); } else { const f0 = Math.asin(eff(r0, c.k) / RD), f1 = Math.asin(Math.min(1, c.e / RD)); r = inv(RD * Math.sin(mix(f0, f1, t)), c.R, c.k); if (t === 1) r = c.R; }
    return front(c.a, r, c.info); })); }
  const edge = rows[rows.length - 1], tang = edge.map((p, i) => norm(sub(p, rows[rows.length - 2][i])));
  // behind: from the edge round to the back's middle, a round side running on as it came, the sharp edge folding under into a hollow
  for (let j = 1; j <= back; j++) { const t = j / (back + 1), u = t ** 1.75; rows.push(cols.map((c, i) => {
    const p = edge[i], round = smooth(66, 69.5, c.e), inw = norm([POLE[0] - p[0], POLE[1] - p[1], 0]), h = add(p, mix3(add(mul(inw, 20), [0, 0, -13]), mul(tang[i], 46), round)), g = add(POLE, mix3(add(mul(inw, -62), [0, 0, 26]), add(mul(inw, -56), [0, 0, 1]), round)), a = 1 - u;
    return [0, 1, 2].map(k => a * a * a * p[k] + 3 * a * a * u * h[k] + 3 * a * u * u * g[k] + u * u * u * POLE[k]); })); }
  rows.push(cols.map(() => POLE)); const nf = dome.length + out;
  const m = F.grid(N, rows.length - 1, (i, j) => rows[j][i % N], { wrap: true, want: p => 1 }), ringOf = m.ring;
  { let s = 0; for (let i = 0; i < F.count(m); i++) { const p = F.at(m.pos, i), n = F.at(m.nrm, i); s += (p[0] + 25) * n[0] + (p[1] - 255) * n[1] + (p[2] - 35) * n[2]; } if (s < 0) Object.assign(m, F.flipped(m)); }
  // swells of the skin, in its shine alone on the ball: 0.1 mm over 12 to 20 mm on the ball, more outside; the edge's two faces keep their own light
  for (let i = 0; i < F.count(m); i++) { const j = ringOf[i], p = F.at(m.pos, i), n = F.at(m.nrm, i); if (j >= nf + 2) continue; const e = 0.8, amp = mix(0.14, 0.34, smooth(40, 60, Math.hypot(p[0] - FO[0], p[1] - FO[1]))), g = [0, 1, 2].map(k => { const a = p.slice(), b = p.slice(); a[k] += e; b[k] -= e; const f = q => amp * fbm(n2, q[0] / 17, q[1] / 17, q[2] / 17, 2); return (f(a) - f(b)) / (2 * e); }), dn = g[0] * n[0] + g[1] * n[1] + g[2] * n[2]; F.put(m.nrm, i, norm([0, 1, 2].map(k => n[k] - g[k] + dn * n[k]))); }
  F.paint(m, (p, n, i) => { const [b, r] = polar(p[0], p[1]), j = ringOf[i], t = 0.5 + 0.5 * fbm(nz, p[0] / 26, p[1] / 26, p[2] / 26, 3), q = 0.5 + 0.5 * fbm(n2, p[0] / 9 + 7, p[1] / 9, p[2] / 9, 2), under = smooth(nf, nf + 2, j), g = smooth(9, 1, Math.abs(p[0] - cleft(p[1]))) * smooth(44, 58, r) * (1 - under);
    const R = rim('lining', b); return { col: mix3(mix3(mix3(COL.liver, COL.liverWarm, 0.70 * smooth(0.25, 0.85, t)), COL.liverDark, 0.28 * smooth(0.55, 0.15, t) + 0.3 * under + 0.45 * g), COL.liverWarm, 0.35 * smooth(0.45, 0.95, q)), rough: 0.14 + 0.05 * t + 0.12 * under, wet: mix(0.40, 0.32, smooth(0.45, 0.8, q)), part: under > 0.5 ? 3 : 0, grain: 5, strength: 0.05 * smooth(36, 50, r), move: 0.42 + 0.58 * smooth(0.3, 7, R - r) * (r < R ? 1 : 0) }; });
  m.ringN = nf; return m;
}
// the ligament: a thin pale fold standing in the groove between the lobes, from the notch in the edge up to the top, the colour of
// the liver at its root; its lower rim is a round cord that sinks into the notch
export function ligament(F) {
  const top = u => 11.5 * Math.sin(Math.PI * clamp(0.10 + 0.90 * u)) ** 0.7 * (1 - 0.30 * u), at = (u, v) => { const y = mix(243, 319, u), x = cleft(y), z = liverFront(x, y) - 1.2, lay = 3.2 * Math.sin(u * 5.2 + 0.4) * v * v; return [x + lay + 1.0 * v, y, z + v * top(u), 1 - 0.45 * (1 - v), v]; };
  const m = F.sheet(at, { nu: 24, nv: 5, thick: (u, v) => mix(1.1, 0.4, smooth(0, 0.4, v)), rim: 0.6, edges: { v1: 1 }, rimRows: 3 });
  F.paint(m, (p, n, i, g) => ({ col: mix3(COL.liverWarm, COL.liga, 0.10 + 0.72 * smooth(0.10, 0.95, g)), rough: 0.3, wet: 0.55, part: 1, grain: 6, strength: 0.1, move: 1 })); delete m.uv; delete m.face;
  const q = (y, h) => [cleft(y) + 0.8, y, liverFront(cleft(y), y) + h], c = F.sweep([q(266, 9.4), q(259, 8.4), q(252, 6.6), q(246, 3.6), q(241.5, -0.4), [cleft(238) + 0.8, 238.5, liverFront(cleft(242), 242) - 6], [cleft(238) + 0.8, 238, liverFront(cleft(242), 242) - 14]], { sides: 7, rows: 12, section: u => 1.15 + 0.35 * smooth(0, 0.5, u), taper: [3, 1] });
  F.paint(c, p => ({ col: mix3(COL.liga, COL.liverWarm, 0.25), rough: 0.32, wet: 0.55, part: 1, grain: 6, strength: 0.1, move: 1 })); delete c.uv;
  return F.merge([m, c]);
}
// the gallbladder: a pear lying in its notch, its round end 16 mm past the edge, the neck running up behind the liver
export function gallbladder(F) {
  const path = [[-57, 176, 69.5], [-50.5, 191, 64], [-46, 205, 49], [-41, 222, 33], [-36, 243, 29], [-34, 256, 25]], n = noise3(91), n3 = noise3(92);
  const m = F.limb(path, [[-0.10, 0, 0], [-0.07, 8.4, 8], [0, 12.4, 11.6], [0.10, 14.8, 13.4], [0.28, 14.4, 12.8], [0.5, 11, 10], [0.7, 7.2, 6.8], [0.86, 4.2, 4], [0.97, 3.2, 3], [1.04, 0, 0]], { sides: 22, rows: 26, up: [0, 0, 1] });
  // fine vessels that branch: where a slow noise passes nought, thinner where a second is low
  const hair = (p, s, w, o) => bell(n(p[0] / s + o, p[1] / s, p[2] / s) / w) * smooth(-0.25, 0.35, n3(p[0] / s + o, p[1] / s, p[2] / s));
  F.paint(m, p => { const t = 0.5 + 0.5 * fbm(n, p[0] / 14, p[1] / 14, p[2] / 14, 2), v = Math.max(0.9 * hair(p, 10, 0.05, 4), 0.6 * hair(p, 6, 0.06, 9)), e = smooth(9, 1.5, p[1] - edgeY(p[0])); return { col: mix3(mix3(COL.gall, COL.gallPale, 0.45 * t * t), COL.liverWarm, 0.42 * v), rough: 0.2, wet: 0.6, ao: 1 - 0.0 * e, part: 2, grain: 6, strength: 0, move: 1 }; }); delete m.uv; return m;
}
const edgeY = x => { let lo = 160, hi = 245; for (let i = 0; i < 20; i++) { const y = (lo + hi) / 2, dx = x - FO[0], dy = y - FO[1], [R] = edgeAt(Math.atan2(dy, dx) / D2R); if (Math.hypot(dx, dy) > R) lo = y; else hi = y; } return hi; };
export const place = (F, m) => { const o = F.moved(m, toStory); for (const k of ['cut', 'tan', 'uv', 'face', 'map', 'ring', 'ringN', 'ends']) delete o[k]; return o; };
export const look = F => [liver(F), ligament(F), gallbladder(F)].map(m => { const o = place(F, m); console.log('  liver part', F.tris(o)); return o; });
