// data/loupe.bin: what the arm's own two loupes show (sets/loupe.js, notes/arm.md): one engine of the muscle, seen close, with its golden thread (titin), whole and broken; the loupe's
// ring; a capsule of medicine. Shaped here; nothing is measured in it but the order of the parts (discs, thin threads from them, thick threads between, titin from disc to the thick thread's middle).
//   node packages/muscle/src/models/loupe.mjs
// In a window x is right, y up, z out to the eye; its radius is 1, the ring lies at z 0. kind: [part, side (0 left, 255 right, 128 neither), how far it goes as the engine pulls, how far along the gold thread]
// broken: for every point the way it goes when the golden thread is broken: its two ends spring back, and the thick threads slide out of the middle, for nothing holds them there any more
import { F, finish, story } from '../../../../tools/forms/models.mjs';
const { write } = story(import.meta.url);
const { clamp, smooth, mix, norm, cross, rng, noise3, TAU, lin } = F, DEEP = .60, PART = { bowl: 0, ring: 1, line: 2, disc: 3, thin: 4, thick: 5, head: 6, gold: 7, pillA: 8, pillB: 9 };
const tone = (c, k) => c.map(v => v * k), blend = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), n1 = noise3(21), n2 = noise3(22), g = rng(8);
const kinds = (m, part, f = () => [128, 0, 0]) => { for (let i = 0; i < m.pos.length / 3; i++) { const k = f(F.at(m.pos, i), i); m.kind[4 * i] = part; for (let q = 0; q < 3; q++) m.kind[4 * i + 1 + q] = Math.round(clamp(k[q], 0, 255)); } return m; };
const parts = [], away = [], add = (m, move) => { const n = m.pos.length / 3, d = new Float32Array(3 * n); if (move) for (let i = 0; i < n; i++) d.set(move(F.at(m.pos, i), i), 3 * i); m.uv = null; parts.push(m); away.push(d); };
// ---- the engine: three thick threads one above the other in front, two in the shade behind them; thin ones between
const DISC = .80, TIP = .40, Zf = -.20, ROWS = [[.40, Zf - .05, 1], [0, Zf, 1], [-.40, Zf - .05, 1], [.20, -.42, 0], [-.20, -.42, 0]], SLIDE = [.075, .13, .095, .05, .08], TURN = [.05, -.05, .07, 0, 0];
const steel = lin('#7fa9c2'), steelD = lin('#3a5a70'), rust = lin('#d06a48'), rustD = lin('#7c3024'), ivory = lin('#e6d5bb'), gold = lin('#f2b84b');
ROWS.forEach(([y, z, front], r) => {
  const slide = p => [SLIDE[r], TURN[r] * p[0], 0], k = front ? 1 : .45, R = front ? .058 : .06, body = F.sweep([[-TIP, y, z], [TIP, y, z]], { sides: front ? 12 : 7, rows: front ? 10 : 4, taper: .05, section: (u, a) => { const q = R * (1 + .05 * Math.sin(3 * a + u * 60)); return [q * Math.cos(a), q * Math.sin(a)]; } });
  F.paint(body, p => ({ col: tone(blend(rustD, rust, .25 + .25 * n1(p[0] * 9, p[1] * 9, p[2] * 9)), k), rough: .5 })); add(kinds(body, PART.thick), slide);
  // the walkers' heads, in turns round it; none in its middle
  const ball = F.decimate(F.surface(F.ellipsoid([0, 0, 0], null, [1, .62, .62]), { cell: .30 }), front ? 26 : 14), crowns = front ? 8 : 5;
  for (const s of [-1, 1]) for (let c = 0; c < crowns; c++) for (let q = 0; q < 3; q++) {
    const a = c * .70 + q * TAU / 3 + (s > 0 ? .5 : 0); if (Math.sin(a) < -.30 || (front && Math.abs(Math.cos(a)) < .42 && Math.sin(a) > 0)) continue; const x = s * (.095 + (TIP - .12) * c / (crowns - 1)), w = norm([s * .8, Math.cos(a), Math.sin(a)]), u = norm(cross(w, [0, .3, 1])), v = cross(w, u), S = .052, o = [x, y + (R + .022) * Math.cos(a), z + (R + .022) * Math.sin(a)], t = .85 + .3 * g();
    const m = F.moved(ball, p => [0, 1, 2].map(e => o[e] + S * (w[e] * p[0] + u[e] * p[1] + v[e] * p[2]))); F.paint(m, () => ({ col: tone(rust, t * k), rough: .42 })); add(kinds(m, PART.head, () => [s > 0 ? 255 : 0, 128, 255 * ((c * .37 + q * .29) % 1)]), slide);
  }
  // ---- the golden thread: from the disc in open turns to the thick thread's end, then lying along it to its middle
  const Rg = front ? .037 : .024, over = z + (front ? R + .024 : R), turns = 4;
  const path = (s, n, t0, t1) => Array.from({ length: n + 1 }, (_, i) => { const t = mix(t0, t1, i / n), T = .60; if (t < T) { const f = t / T, e = smooth(0, .16, f) * smooth(1, .80, f), a = f * turns * TAU; return [s * mix(DISC - .01, TIP - .02, f), y + .070 * e * Math.sin(a), mix(z, over, f) + .070 * e * Math.cos(a)]; } const f = (t - T) / (1 - T); return [s * mix(TIP - .02, .0, f), y + .012 * Math.sin(f * 9), over + .004]; });
  // (the pieces reach a little past each other where they meet, rounded off; t of a row: each turn of a loose end is moved whole)
  const cord = (s, t0, t1, rows, taper) => { const P = path(s, 90, t0, t1), m = F.sweep(P, { sides: front ? 8 : 5, rows, taper, section: (u, a) => { const q = Rg * (1 + .10 * Math.cos(2 * a + u * rows * .9)); return [q * Math.cos(a), q * Math.sin(a)]; } }), S = [0], uv = m.uv.slice(); for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(...P[i].map((v, k) => v - P[i - 1][k]))); m.at = i => { const l = uv[2 * i + 1] * S[90]; let k = 1; while (k < 90 && S[k] < l) k++; return mix(t0, t1, (k - 1 + clamp((l - S[k - 1]) / (S[k] - S[k - 1] || 1))) / 90); }; return m; };
  const paint = m => { const at = m.at; F.paint(m, () => ({ col: front ? gold : tone(gold, .5), rough: .32 })); m.at = at; return m; };
  // right: whole, only squeezed as the thick thread slides to its side
  { const m = paint(cord(1, 0, 1.03, front ? 66 : 30, [0, .02])); add(kinds(m, PART.gold, p => [255, 0, 255 * (.5 + .5 * Math.min(1, p[0] / DISC))]), p => { const f = smooth(DISC, TIP, p[0]); return [SLIDE[r] * f, TURN[r] * p[0] * f, 0]; }); }
  // left: in two pieces that meet at B; broken, each springs back from there and hangs
  const B = .27, X = -mix(DISC, TIP, B / .60);
  { const m = paint(cord(-1, 0, B + .02, front ? 28 : 14, [0, .10])), t0 = m.at; add(kinds(m, PART.gold, p => [0, 0, 255 * (.5 - .5 * Math.min(1, -p[0] / DISC))]), (p, i) => { const f = clamp(t0(i) / B); return [-.045 * f, -.130 * f * f, .055 * f]; }); }
  { const m = paint(cord(-1, B - .02, 1.03, front ? 44 : 22, [.04, .02])), t0 = m.at; add(kinds(m, PART.gold, p => [0, 0, 255 * (.5 - .5 * Math.min(1, -p[0] / DISC))]), (p, i) => { const f = clamp((.60 - t0(i)) / (.60 - B)), b = slide(p); return [b[0] + .050 * f, b[1] - .190 * f * f, .06 * f]; }); }
});
// the thin threads, from both discs, two strands in turns
for (const [y, z, f] of [[.20, Zf + .01, 1], [-.20, Zf + .01, 1], [.585, Zf - .12, 1], [-.585, Zf - .12, 1], [.40, -.44, 0], [0, -.42, 0], [-.40, -.44, 0]]) for (const s of [-1, 1]) {
  const x0 = .13 + .03 * g(), m = F.sweep([[s * DISC, y, z], [s * .45, y, z], [s * x0, y, z]], { sides: f ? 6 : 4, rows: f ? 26 : 4, taper: [0, .03], section: (u, a) => { const q = (f ? .033 : .030) * (f ? 1 + .24 * Math.cos(2 * (a + u * 9)) : 1); return [q * Math.cos(a), q * Math.sin(a)]; } });
  F.paint(m, (p, N) => ({ col: tone(blend(steelD, steel, .45 + .45 * N[2]), f ? 1 : .45), rough: .4 })); add(kinds(m, PART.thin, () => [s > 0 ? 255 : 0, 255, 0]));
}
// the discs, and a little of the next engines beyond them
for (const s of [-1, 1]) {
  const m = F.surface(F.roundBox([s * (DISC + .035), 0, -.33], null, [.038, .70, .27], .035), { cell: .026 }), d = F.decimate(m, 620); F.paint(d, p => ({ col: blend(ivory, lin('#a98a62'), clamp(.4 + .55 * n1(p[1] * 7, p[2] * 9, 3))), rough: .55 })); add(kinds(d, PART.disc, () => [s > 0 ? 255 : 0, 255, 0]));
}
let all = F.merge(parts); const D0 = new Float32Array(all.pos.length); { let o = 0; for (const d of away) { D0.set(d, o); o += d.length; } }
finish(all, { reach: .28, rays: 72, spread: 16 }); for (let i = 0; i < all.ao.length; i++) { const p = F.at(all.pos, i), r = Math.hypot(p[0], p[1]); all.ao[i] *= mix(.55, 1, smooth(-DEEP, -.10, p[2])) * mix(1, .6, smooth(.82, 1, r)); all.sun[i] *= mix(1, .45, smooth(.88, 1, r)); }
for (let i = 0; i < all.pos.length; i += 3) { const r = Math.hypot(all.pos[i], all.pos[i + 1]); if (r > .985) { all.pos[i] *= .985 / r; all.pos[i + 1] *= .985 / r; } }
// ---- the drum and its ring (the look of the loupes of "When something breaks": blackened bronze, one line of light round the window)
const drum = F.moved(F.lathe([[0, -DEEP], [.30, -DEEP], [.62, -DEEP + .012], [.84, -DEEP + .055], [.95, -DEEP + .15], [.99, -DEEP + .30], [1, -.14], [1, -.03]], 48, { inside: true }), p => [p[0], -p[2], p[1]]);
{ let out = 0; for (let i = 0; i < drum.nrm.length; i += 3) out += drum.nrm[i + 2]; const d = out < 0 ? F.flipped(drum) : drum; F.paint(d, p => { const r = Math.hypot(p[0], p[1]), t = smooth(1.0, .1, Math.hypot(p[0] - .12, p[1] - .05)); return { col: blend(lin('#120708'), lin('#4c2120'), t), rough: .8 }; }); for (let i = 0; i < d.ao.length; i++) { d.ao[i] = mix(.55, 1, smooth(1, .4, Math.hypot(...F.at(d.pos, i).slice(0, 2)))); d.sun[i] = .55; } kinds(d, PART.bowl); parts.length = 0; parts.push(d); }
const prof = [[0.0, -DEEP - .04], [.80, -DEEP - .03], [.99, -DEEP + .10], [1.03, -.16], [1.045, -.10], [1.085, -.075], [1.105, -.050], [1.105, .012], [1.092, .034], [1.070, .042], [1.040, .040], [1.024, .030], [1.014, .012], [.998, -.012], [.997, -.05]], ring = F.moved(F.lathe(prof, 72), p => [p[0], -p[2], p[1]]);
{ let bad = 0; for (let i = 0; i < ring.nrm.length; i += 3) { const p = F.at(ring.pos, i / 3), r = Math.hypot(p[0], p[1]); if (r > 1.09) bad += ring.nrm[i] * p[0] + ring.nrm[i + 1] * p[1] > 0 ? 1 : -1; } const q = bad < 0 ? F.flipped(ring) : ring; F.paint(q, () => ({ col: [.040, .036, .034], rough: .42 })); F.light(q, { reach: .1, rays: 24, spread: 16 }); kinds(q, PART.ring, p => { const r = Math.hypot(p[0], p[1]); return [r < 1.019 && p[2] > -.03 ? 255 : 0, 0, 0]; }); parts.push(q); }
const frame = F.merge(parts), nf = frame.pos.length / 3; let one = F.merge([frame, all]); one.kinds = true; one.patched = true; one.thick.fill(1); one.tan = null; const move = new Float32Array(one.pos.length); move.set(D0, 3 * nf);
// ---- the capsule: two halves, one pushed over the other; along x, half its length 1
const cap = s => { const r = s > 0 ? .345 : .325, L = 1 - r, P = [[1e-4, 1]]; for (let i = 1; i <= 7; i++) { const a = i / 7 * TAU / 4; P.push([r * Math.sin(a), L + r * Math.cos(a)]); } P.push([r, s > 0 ? .02 : -.08]); if (s > 0) P.push([r - .008, 0], [r - .03, .0]); const m = F.moved(F.lathe(P.map(q => q), 26), p => [s * p[1], p[0], s * p[2]]); let o = 0; for (let i = 0; i < m.nrm.length; i += 3) o += m.nrm[i + 1] * m.pos[i + 1]; const q = o < 0 ? F.flipped(m) : m; F.paint(q, () => ({ col: s > 0 ? lin('#5fb7ac') : lin('#eef0ea'), rough: .22 })); return kinds(q, s > 0 ? PART.pillA : PART.pillB); };
const pill = F.merge([cap(-1), cap(1)]); F.light(pill, { reach: .3, rays: 24, spread: 16 }); pill.kinds = true; pill.thick.fill(1); pill.tan = null;
const most = move.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
write('loupe', { meshes: { engine: one, pill }, arrays: { broken: Int8Array.from(move, v => Math.round(127 * v / most)) }, meta: { ring: [3 * F.tris(parts[0]), 3 * F.tris(parts[1])], most, part: PART, deep: DEEP, brk: [-mix(DISC, TIP, .27 / .60), 0, Zf + .03] } });
