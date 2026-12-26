// The cells round the human egg (data/egg.bin): where each of the corona's and the cloud's cells sits, how it stands, how much of the
// light from behind reaches it, and the fine threads between them. Shapes and light are worked out in the app (sets/eggk.js).
// Units: the cell's radius is .5 (about 52 micrometers), the shell's outside .70; a cumulus cell is about 10 micrometers: .09 across.
// How it looks was read off electron and light microscope pictures of human eggs just let go (Nottola and others): a first row of
// long cells standing on the shell, two or three more, loosening outward into clumps and strings with clear jelly between; uneven, with bare places.
// Usage: node packages/<key>/src/models/egg.mjs
import { F, story } from '../../../../tools/forms/models.mjs';
const { write } = story(import.meta.url, { magic: 'OVA1' });
const R = F.rng(41), N = F.noise3(5), N2 = F.noise3(17), norm = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); }, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const LIT = norm([-.42, .50, -.76]), EYE = norm([-.24, .16, .95]);
const unit = () => { const z = 2 * R() - 1, a = 6.2832 * R(), r = Math.sqrt(1 - z * z); return [r * Math.cos(a), z, r * Math.sin(a)]; };
const cells = [], grid = new Map(), G = .16, key = p => p.map(x => Math.floor(x / G) + 50), at = (i, j, k) => i + 101 * (j + 101 * k);
const near = p => { const [i, j, k] = key(p); let b = 9; for (let a = -1; a < 2; a++) for (let c = -1; c < 2; c++) for (let e = -1; e < 2; e++) for (const q of grid.get(at(i + a, j + c, k + e)) || []) { const d = Math.hypot(q.p[0] - p[0], q.p[1] - p[1], q.p[2] - p[2]) - q.a * 1.02; if (d < b) b = d; } return b; };
const put = c => { const k = at(...key(c.p)), l = grid.get(k); if (l) l.push(c); else grid.set(k, [c]); cells.push(c); };
// the way to the egg is left open on your side: how much of the crowd stays there
const open = p => { const z = dot(p, EYE), x = Math.hypot(...p.map((v, i) => v - z * EYE[i])); if (z < 0) return 1; const pl = dot(norm(p), norm([.5, .72, .48])), w = .60 + .16 * F.smooth(.72, .95, pl) + .20 * N(p[0] * 1.7, p[1] * 1.7, p[2] * 1.7) + .10 * N2(p[0] * 5, p[1] * 5, p[2] * 5); return F.smooth(w, w + .13, x) * F.smooth(-.1, 1, 1 - .1); };
// the crown: rows of long cells that stand on the shell like rays, close side by side, each row looser, shorter and less straight than the one before
const row = (n, foot, jit, a0, a1, b0, b1, gap, tilt, share) => { let k = 0; for (let t = 0; t < 90000 && k < n; t++) { const u = unit(), a = a0 + (a1 - a0) * R(), b = a * (b0 + (b1 - b0) * R()), r = foot + b * .92 + jit * R(), p = u.map(x => x * r); if (R() > share(p, r) * open(p)) continue; if (near(p) < a * gap) continue; const w = unit(); put({ p, a, b, ax: norm(u.map((x, i) => x + tilt * w[i])), r, row: 1 }); k++; } return k; };
const patch = p => { const v = N(p[0] * 2.1 + 3, p[1] * 2.1, p[2] * 2.1); return F.smooth(-.62, -.20, v); };
const n1 = row(1750, .704, .010, .0225, .0290, 2.7, 3.9, .74, .09, patch), n2 = row(1150, .845, .035, .0235, .0330, 2.1, 3.2, .78, .20, p => patch(p) * F.smooth(-.60, -.05, N(p[0] * 3.1, p[1] * 3.1 + 7, p[2] * 3.1))), n3 = row(620, .965, .090, .0240, .0390, 1.3, 2.4, .90, .45, p => F.smooth(-.35, .15, N(p[0] * 2.4 + 3, p[1] * 2.4, p[2] * 2.4)));
// outward: the cloud. Threads leave the crown and wander; cells of three kinds hang on them, singly and in twos and threes, further and further apart: small round ones,
// plain oval ones, now and then a large pale one. Between them the clear jelly
let n4 = 0; const strings = [];
const kindOf = () => { const q = R(); return q < .34 ? [.0165 + .0065 * R(), 1, 1.25] : q < .90 ? [.0265 + .0115 * R(), 1.15, 2.1] : [.044 + .012 * R(), 1.02, 1.35]; };
for (let t = 0; t < 9000 && n4 < 1500; t++) {
  const u = unit(); let p = u.map(x => x * (1.0 + .14 * R())); if (R() > open(p) * F.smooth(-.36, .16, N(p[0] * 1.6 + 3, p[1] * 1.6, p[2] * 1.6))) continue;
  let dir = norm(u.map(x => x + (R() - .5) * .9)); const L = 5 + Math.floor(13 * R() * R()), line = [p.slice()];
  for (let i = 0; i < L; i++) { const w = unit(), m = R() < .22 ? 2 + (R() < .3) : 1; if (Math.hypot(...p) > 2.05) break; let step = 0;
    for (let q = 0; q < m; q++) { const [a, b0, b1] = kindOf(), v = unit(), e = p.map((x, k) => x + v[k] * a * (q ? 1.7 : .5)); if (R() < open(e) + .02 && near(e) > a * .82) { put({ p: e, a, b: a * (b0 + (b1 - b0) * R()), ax: norm(dir.map((x, k) => x + (q ? 2.2 : .8) * (R() - .5) + .001 * k)), r: Math.hypot(...e) }); n4++; } step = Math.max(step, a); }
    dir = norm(dir.map((x, k) => x + .50 * w[k] + .12 * u[k])); const s = step * 1.7 + .030 + (.02 + .055 * i / L) * 2 * R() * R(); p = p.map((x, k) => x + dir[k] * s); line.push(p.slice()); }
  if (line.length > 3) strings.push(line);
}
console.log('cells', n1, n2, n3, n4, cells.length);
// the light from behind that reaches each: what stands in its way (the egg, the other cells)
const C = [F.lin('#f3dcc2'), F.lin('#efcfb4'), F.lin('#f7e7d2'), F.lin('#e8bfaa')].map(c => c.map(Math.sqrt)), n = cells.length, pos = new Float32Array(4 * n), ax = new Float32Array(4 * n), s = new Uint8Array(4 * n), col = new Uint8Array(4 * n), b8 = v => Math.max(0, Math.min(255, Math.round(255 * v)));
cells.sort((a, b) => b.r - a.r);
cells.forEach((c, i) => {
  let d = 0, o = 0; for (const q of cells) { if (q === c) continue; const e = q.p.map((x, k) => x - c.p[k]), l = dot(e, LIT), m = Math.hypot(...e); if (l > 0) { const x = Math.sqrt(Math.max(0, m * m - l * l)); if (x < q.a * 1.6) d += .55 * (1 - x / (q.a * 1.6)); } if (m < .2) o += .06; }
  const l = dot(c.p, LIT), x = Math.sqrt(Math.max(0, c.r * c.r - l * l)), egg = l < 0 ? F.smooth(.12, .82, x) : 1;
  c.sun = (.30 + .70 * egg) * (.30 + .70 * Math.exp(-.46 * d)) * (.80 + .4 * F.smooth(.9, 1.5, c.r)); c.open = Math.max(.25, 1 - o);
  pos.set([...c.p, c.a], 4 * i); ax.set([...c.ax, c.b], 4 * i); const k = C[Math.floor(4 * R())], j = C[Math.floor(4 * R())], t = R(), v = (.80 + .24 * R()) * (1 + .22 * N(c.p[0] * 1.6, c.p[1] * 1.6, c.p[2] * 1.6 + 5)); s.set([b8(c.row ? .60 + .36 * R() : R()), b8(c.sun), b8(c.open), b8(R())], 4 * i); col.set([0, 1, 2].map(q => b8((k[q] * t + j[q] * (1 - t)) * v)).concat(b8(R() < .85 ? .5 + .5 * R() : 0)), 4 * i);
});
// the jelly's threads: along the strings, and fine ones from the shell outward, each its own soft bend
const TH = []; const thread = (P, w, l) => TH.push({ P, w, l });
const smoothed = P => { const o = [P[0]]; for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)]; for (const t of [.5, 1]) o.push(b.map((x, k) => .5 * (2 * x + (c[k] - a[k]) * t + (2 * a[k] - 5 * x + 4 * c[k] - d[k]) * t * t + (3 * x - a[k] - 3 * c[k] + d[k]) * t * t * t))); } return o; };
const clear = P => P.every(q => { const z = dot(q, EYE), x = Math.hypot(...q.map((v, i) => v - z * EYE[i])); return Math.hypot(...q) > .705 && (z < -.1 || x > .80); });
for (const L of strings) { const P = smoothed(L); if (clear(P)) thread(P, .0032, .55 + .4 * R()); }
const FL = p => { const k = 1.5; return [N(p[0] * k, p[1] * k, p[2] * k + 2), N(p[1] * k + 9, p[2] * k, p[0] * k), N(p[2] * k + 4, p[0] * k, p[1] * k)]; };
for (let t = 0, n0 = TH.length; t < 9000 && TH.length < n0 + 620; t++) { const u = unit(); let p = u.map(x => x * (.74 + .5 * R())), d = u.slice(); const P = [p.slice()], L = 10 + Math.floor(10 * R()); for (let i = 0; i < L; i++) { const c = FL(p); d = norm(d.map((x, k) => x * .85 + .95 * c[k] + .22 * u[k])); p = p.map((x, k) => x + d[k] * .085); if (Math.hypot(...p) > 1.62) break; P.push(p.slice()); } if (P.length < 6 || !clear(P)) continue; thread(P, .0016 + .0016 * R(), .2 + .5 * R() * R()); }
const q16 = (a, k) => Int16Array.from(a, (x, i) => { const v = Math.round(x / k(i) * 32767); if (Math.abs(v) > 32767) throw new Error('out of its range: ' + x); return v; });
const tn = Uint8Array.from(TH.map(t => t.P.length)), tp = q16(TH.flatMap(t => t.P.flat()), () => 3), tw = new Float32Array(TH.flatMap(t => [t.w, t.l]));
console.log('threads', TH.length, tp.length / 3);
write('egg', { arrays: { pos: q16(pos, i => i % 4 === 3 ? .2 : 3), ax: q16(ax, i => i % 4 === 3 ? .2 : 1), s, col, tn, tp, tw }, meta: { lit: LIT, n, sp: 3 / 32767, sw: .2 / 32767 } });
