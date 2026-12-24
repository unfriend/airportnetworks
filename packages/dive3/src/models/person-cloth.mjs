// What the person wears: the shirt that has ridden up, the bare belly, the shorts, the rolled jumper under the head.
// Millimetres of the body's frame P. A cloth is a field a little off the body, cut along its hems, with folds drawn from where
// it is held to where it gives, then its edges rolled.
import { add, sub, mul, mad, dot, cross, norm, clamp, mix, smooth, bell, lin, mix3, noise3, fbm, TAU } from '../../../../tools/forms/math.mjs';
import { count, at, put, mesh, paint } from '../../../../tools/forms/mesh.mjs';
import { roundCone, ellipsoid, custom, union, diff, displace, offset, compile } from '../../../../tools/forms/field.mjs';
import { surface } from '../../../../tools/forms/nets.mjs';
import { build } from '../../../../tools/forms/bvh.mjs';
import { FO, FLOOR, lying, torso, landmarks, tone } from './person-body.mjs';
import { PART, POSE, headField } from './person-parts.mjs';
import { cut, whole, merge, rims, sew, thin, ribbon, tie, likeOf, hemShade, moles } from './person-make.mjs';
import { SIDES, RING, bearing, rim, ring, hskin, hskinUp, hat, hpolar, toP } from './organs-base.mjs';

const wv = noise3(71), wv2 = noise3(73), strip = m => { for (const c of ['tan', 'cut', 'uv', 'face']) delete m[c]; return m; }, worth = (m, w) => { m.pig = new Float32Array(count(m)); for (let i = 0; i < count(m); i++) m.pig[i] = (typeof w === 'function' ? w(at(m.pos, i), at(m.nrm, i)) : w) / 12; return m; };
// ---- the shirt ----
// (it has ridden up to the lower ribs all the way across, a little lower at the flanks, where it is held under the back)
export const hemY = x => 347 - 36 * smooth(66, 172, x) - 30 * smooth(-24, -146, x) + 4 * Math.sin(x * 0.045) + 2.5 * Math.sin(x * 0.11 + 1);
export function button(p, N, shell = '#e4dac4', mid = '#a08d6c') {
  const u = norm(cross(N, [0, 1, 0.1])), v = cross(N, u), o = mad(p, N, 0.3), n = 12, P = [], T = [], ring = [[5.3, -0.8], [5.5, 0.9], [4.9, 1.5], [3.4, 1.15], [1.5, 1.2], [0, 1.0]]; ring.forEach(([r, h]) => { for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; P.push(...add(mad(o, N, h), add(mul(u, r * Math.cos(a)), mul(v, r * Math.sin(a))))); } });
  for (let j = 0; j + 1 < ring.length; j++) for (let i = 0; i < n; i++) { const a = j * n + i, b = j * n + (i + 1) % n; T.push(a, b, b + n); if (j < ring.length - 2) T.push(a, b + n, a + n); }
  const m = mesh(P, T); if (dot(at(m.nrm, 3 * n), N) < 0) { for (let i = 0; i < T.length; i += 3) { const t = m.idx[i]; m.idx[i] = m.idx[i + 1]; m.idx[i + 1] = t; } for (let i = 0; i < m.nrm.length; i++) m.nrm[i] *= -1; }
  const pearl = lin(shell), hole = lin(mid); paint(m, x => { const d = sub(x, o), r = Math.hypot(dot(d, u), dot(d, v)); return { col: mix3(pearl, hole, smooth(2.6, 1.2, r) + 0.35 * bell((r - 3.6) / 0.7)), rough: 0.30, wet: 0.35, part: PART.button, grain: 0, strength: 0 }; }); return worth(m, 0.9);
}
// ---- the bare belly: under the shirt it goes on 90 mm (you look in under the hem from low down), under the shorts' band 17, and ends. The band bridges what is hollow between the hips and
// presses in what stands out: from three fingers over it the skin goes over to what the shorts hang on (`hips`, person-wear.mjs), a millimetre under the cloth. Else one saw a black slot there from low over the belly
export function makeBelly(F, hips, cell = 2.2) {
  const under = (x, y) => 6 * smooth(hemY(x) + 17, hemY(x) + 34, y), plain = lying(displace(torso(), (x, y, z) => under(x, y) - landmarks(x, y, z), 16)), A = compile(plain), H = compile(hips()), node = custom((x, y, z) => { const b = y - bandY(x), t = smooth(30, 3, b); return t > 0 ? mix(A(x, y, z), H(x, y, z) + 0.9 + 3 * smooth(0, -9, b), t) : A(x, y, z); }, [30, 250, 0], 900); let m = surface(node, { box: [[-170, 70, -140], [230, 470, 160]], cell, lip: 3 }); m = cut(m, p => p[1] - hemY(p[0]) - 112)[0]; m = whole(cut(m, p => bandY(p[0]) - 44 - p[1])[0]);
  const nv = [30, 150]; paint(m, p => { const n = Math.hypot(p[0] - nv[0], p[1] - nv[1]), v = bell((wv2(p[0] * 0.014, p[1] * 0.014, 7) - 0.05) / 0.05) * 0.5; const e = hemY(p[0]) - p[1] + 6 * wv(p[0] * 0.03, p[1] * 0.03, 11), b = p[1] - bandY(p[0]), top = smooth(8, 60, p[2]);
    // (pale where the shirt lay till now, with a soft edge a thumb's breadth under it; pink where the sun has had it since; the ribs and the hips show through redder; the band has left its print)
    let c = tone(p, { light: 0.80 - 0.42 * smooth(6, 34, e) * top + 0.20 * smooth(14, 2, b), flush: 0.50 * bell(n / 10) + 0.42 * bell((b - 11) / 3.2) * (0.6 + 0.4 * wv2(p[0] * 0.05, 3, 1)) + 0.12 * smooth(10, 40, e) * top + 0.16 * bell(Math.hypot((Math.abs(p[0] - 30) - 104) / 26, (p[1] - 285) / 46)) + 0.10 * bell(Math.hypot((Math.abs(p[0] - 30) - 116) / 24, (p[1] - 118) / 22)), sunned: 0.10 * smooth(6, 34, e) * top, vein: v }); { const a = fbm(wv, p[0] / 34, p[1] / 34, p[2] / 34, 3), d = fbm(wv2, p[0] / 9, p[1] / 9, p[2] / 9, 2); c = [c[0] * (1 + 0.035 * a + 0.02 * d), c[1] * (1 - 0.055 * a + 0.045 * d), c[2] * (1 - 0.075 * a + 0.05 * d)]; }   // (blood and tan are nowhere quite even)
    return { col: c, rough: 0.58, wet: 0.07, part: PART.skin, grain: 0, strength: 0.6, move: 0.14 }; }); m = worth(strip(m), 1.6);
  const top = p => hemY(p[0]) - p[1], low = p => p[1] - bandY(p[0]), shaded = o => { for (let i = 0; i < count(o); i++) { const p = at(o.pos, i); o.ao[i] = hemShade(top(p)) * hemShade(low(p)); } return o; }; if (cell > 4) return { open: shaded(m) };
  // where the opening will be (organs-base.mjs) the skin is a piece of its own: rows of rings from the round line `ring` inwards. `closed`
  // they run on to the point over the opening's middle, plain belly; as made here they are drawn apart to the opening's edge and roll over
  // it. `from` holds the closed place of each point. The skin round it has the very same points on that line
  const Q = build(m), like = likeOf(m), G = RING, c0 = [1, 0.93, 0.86, 0.78, 0.70, 0.62, 0.54, 0.46, 0.38, 0.30, 0.22, 0.14, 0.06], g0 = [1, 0.89, 0.78, 0.68, 0.58, 0.48, 0.39, 0.31, 0.23, 0.16, 0.10, 0.045, 0], lip = [[0.52, 0.30], [0.98, 1.05], [0.90, 2.3], [-0.5, 3.3]], N = SIDES, bs = Array.from({ length: N }, (_, i) => bearing(i / N));
  const net = (rows, at0) => { const P = [], T = []; for (const r of rows) for (let i = 0; i < N; i++) P.push(...toP(at0(r, bs[i]))); for (let j = 0; j + 1 < rows.length; j++) for (let i = 0; i < N; i++) { const a = j * N + i, b = j * N + (i + 1) % N; T.push(a, b, b + N, a, b + N, a + N); } const o = mesh(P, T); o.pig = new Float32Array(count(o)); for (let i = 0; i < count(o); i++) like(o, i, at(o.pos, i)); return o; };
  const up3 = v => norm(sub(toP(v), toP([0, 0, 0]))), dir = o => { const [a, b, e] = [0, 1, 2].map(q => at(o.pos, o.idx[q])); if (dot(cross(sub(b, a), sub(e, a)), up3([0, 1, 0])) < 0) for (let f = 0; f < o.idx.length; f += 3) { const q = o.idx[f]; o.idx[f] = o.idx[f + 1]; o.idx[f + 1] = q; } return o; };
  const collar = dir(net([1.8, 0], (r, b) => hat(b, ring(b) + r, hskin(b, ring(b) + r)))), closed = dir(net([...c0, 0, 0, 0, 0], (k, b) => hat(b, ring(b) * k, hskin(b, ring(b) * k)))), rows = [...g0, ...lip];
  const patch = dir(net(rows.map((_, j) => j), (j, b) => { const R = rim(b); if (j < g0.length) { const r = R + G * g0[j]; return hat(b, r, hskin(b, r)); } const [x, d] = lip[j - g0.length]; return hat(b, R - x, hskin(b, R) - d); }));
  for (let j = 0; j < rows.length; j++) for (let i = 0; i < N; i++) { const v = j * N + i, k = j < c0.length ? c0[j] : 0, b = bs[i]; put(closed.nrm, v, up3(hskinUp(b, ring(b) * k)));
    if (j < g0.length - 1) put(patch.nrm, v, up3(hskinUp(b, rim(b) + G * g0[j]))); else { const w = [0.35, 0.9, 1.35, 1.6, 1.7][j - g0.length + 1], u = hskinUp(b, rim(b)), a = b * Math.PI / 180, q = [-Math.sin(a), 0, Math.cos(a)], s = norm(mad(q, u, -dot(q, u))); put(patch.nrm, v, up3(add(mul(u, Math.cos(w)), mul(s, Math.sin(w))))); }
    // (it wears the colour of its closed place: each spoke with that of its open one was a fan over the plain belly)
    if (j > 0) put(patch.col, v, at(closed.col, v));
    // (its cut edge: the skin's own colour pales to the skin's inside)
    if (j >= g0.length) { const t = [0.25, 0.8, 1, 0.9][j - g0.length], e = mix3(lin('#cf8f7c'), lin('#c98474'), smooth(0.5, 1, t)); put(patch.col, v, mix3(at(patch.col, v), e, smooth(0, 0.8, t))); patch.rough[v] = 0.5; } }
  patch.from = closed.pos.slice(); patch.fromN = closed.nrm.slice(); shaded(patch); shaded(closed); shaded(collar);
  const away = p => { const [b, r] = hpolar([(p[0] - FO[0] - (p[1] - FO[1])) * Math.SQRT1_2, 0, -(p[0] - FO[0] + p[1] - FO[1]) * Math.SQRT1_2]); return p[2] > -10 ? r - ring(b) : 99; };
  const up = ribbon(m, top, [-92, -48, -17, -3, 3, 8, 13], 64, [0, 1, 0]), dn = ribbon(m, low, [-17, -3, 4, 13, 26], 60, [0, 1, 0]);
  let mid = cut(cut(m, p => 14.8 - top(p))[0], p => 31 - low(p))[0]; mid = thin(cut(mid, p => 3.6 - away(p))[0], 2300);
  // (the ring's collar is sewn to the skin round it by the two loops nearest the opening)
  let open = merge([collar, mid]); { const nc = count(collar), l = rims(open), far = q => q.reduce((s, v) => s + away(at(open.pos, v)), 0) / q.length, a = l.filter(q => q[0] < nc).sort((x, y) => far(y) - far(x))[0], b = l.filter(q => q[0] >= nc && q.length > 8).sort((x, y) => far(x) - far(y))[0]; open = sew(open, a, b, true); }
  const all = shaded(tie(dn, tie(up, open))); return { open: merge([all, moles(all, [[112, 238, 1.6, 0.9], [82, 121, 1.1, 0.7], [-104, 196, 1.3, 1], [136, 176, 0.9, 0.8]].map(([x, y, r, k]) => ({ p: [x, y, 300], d: [0, 0, -1], r, k })))]), patch, closed };
}

export const bandY = x => 108 - 4 * bell((x - 30) / 60);
// ---- the jumper: folded twice and laid under the head, pressed by it and by the hand ----
// Five soft thicknesses lie over each other, their folds towards the shoulder's side, the ribbed hem coming out on top
const PIL = (() => { const ax = norm([0.97, 0.24, 0]), up = [0, 0, 1], sd = cross(up, ax), o = [62, 742, FLOOR]; return { ax, sd, o, L: p => { const d = sub(p, o); return [dot(d, ax), dot(d, sd), dot(d, up)]; }, P: (a, b, c) => add(add(o, mul(ax, a)), add(mul(sd, b), mul(up, c))) }; })();
const LAYERS = [[0, 0, 152, 106], [-4, 2, 149, 104], [2, -2, 151, 103], [-3, 1, 146, 102], [0, 0, 148, 101]].map((l, i) => [...l, 11 + 18.5 * i, i === 4 ? 8.5 : 9.4]);   // (middle a, b; half a, b; height of its middle; half its thickness)
const slabR = (i, a, b) => { const [a0, b0, ha, hb] = LAYERS[i], wa = 3.5 * wv(b * 0.02, i * 7 + 1, 2), wb = 3.5 * wv(a * 0.018, i * 7 + 3, 5), q = [(a - a0 - wa) / ha, (b - b0 - wb) / hb]; return ((Math.abs(q[0]) ** 6 + Math.abs(q[1]) ** 6) ** (1 / 6) - 1) * Math.min(ha, hb); };   // (mm past a thickness's edge)
const sagAt = (i, a, b) => (i + 0.5) / 4.5 * (8 * smooth(70, 150, Math.abs(a)) + 6 * smooth(50, 104, Math.abs(b))) + 2.4 * wv2(a * 0.012, b * 0.012, 5) + 1.2 * wv2(a * 0.02, b * 0.02, i * 5);
export function pillow() {
  const hd = headField(), { L } = PIL, hand = POSE.left.place.at, clear = hd.ears.map(e => ellipsoid(add(e.o, add(mul(e.eb, 15), mul(e.en, 8))), [e.eu, e.eb, e.en], [47, 35, 30]));
  const slab = (l, i) => custom((x, y, z) => { const [a, b, c] = L([x, y, z]), hc = l[5], e = slabR(i, a, b) + hc, band = i === 4 ? smooth(-108, -113, a) : 0, h = Math.abs(c - l[4] + sagAt(i, a, b)) + band * (1.4 + 0.5 * Math.cos(b * TAU / 13)); return e > 0 ? Math.hypot(e, h) - hc : h - hc; }, PIL.P(l[0], l[1], l[4]), Math.hypot(l[2], l[3]) + 30, 'own', 1.8);
  const press = offset(hd.cranium, 9.5, 2), node = displace(diff(16, union(1.2, ...LAYERS.map(slab)), union(20, ...clear, press, ellipsoid(add(hand, [-48, -36, 20]), [norm([-0.8, -0.6, 0]), norm([0.6, -0.8, 0]), [0, 0, 1]], [138, 70, 60]), roundCone(add(hand, [-64, -48, 4]), add(hand, [104, 78, -4]), 54, 48), ellipsoid(add(hand, [-45, 60, 0]), null, [110, 98, 90]))), (x, y, z) => { const [a, b, c] = L([x, y, z]); void b; void c; return 0.8 * wv2(a * 0.05, b * 0.05, c * 0.05); }, 4);
  return lying(node, 22);
}
export function makeJumper(F, cell = 2.6) {
  const { L } = PIL, must = lin('#a27430'), dk = lin('#5f3f17'), lt = lin('#c79a58');
  const m = whole(cut(surface(pillow(), { box: [[-150, 590, -140], [290, 900, 0]], cell, lip: 4.5 }), p => 3 - L(p)[2])[0], 0.3), at0 = p => { const [a, b, c] = L(p); let i = 0, best = 1e9; for (let k = 0; k < 5; k++) { const d = Math.abs(c - LAYERS[k][4] + sagAt(k, a, b)); if (d < best) { best = d; i = k; } } return [i, best, slabR(i, a, b)]; };
  // (dark in the slits between its thicknesses; the hem's band is ribbed)
  paint(m, (p, N) => { const [a, b] = L(p), [i, d, e] = at0(p), n = fbm(wv, p[0] * 0.03, p[1] * 0.03, p[2] * 0.03, 3), band = i === 4 ? smooth(-106, -110, a) : 0, rib = 0.5 + 0.5 * Math.cos(b * TAU / 13); return { col: mix3(mix3(must, dk, clamp(0.20 + 0.35 * n + 0.75 * smooth(5.5, 9.5, d) * smooth(-14, -4, e) + 0.35 * band * rib)), lt, 0.16 * smooth(0.4, 1, N[2])), rough: 0.96, wet: 0, part: PART.wool, grain: 1, strength: 0.9 }; });
  worth(strip(m), p => { const [a] = L(p), [i, , e] = at0(p); return 0.4 + 1.1 * smooth(-22, -6, e) + (i === 4 ? 1.2 * smooth(-98, -108, a) : 0); }); return cell > 4 ? m : thin(m, 2300);
}
export const MK = (F, hips) => ({ belly: () => makeBelly(F, hips).open, patch: () => makeBelly(F, hips).patch, closed: () => makeBelly(F, hips).closed, belly0: () => makeBelly(F, hips, 5).open, jumper0: () => makeJumper(F, 5), jumper: () => makeJumper(F) });
