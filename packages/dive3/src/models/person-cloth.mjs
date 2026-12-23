// What the person wears: the shirt that has ridden up, the bare belly, the shorts, the rolled jumper under the head.
// Millimetres of the body's frame P. A cloth is a field a little off the body, cut along its hems, with folds drawn from where
// it is held to where it gives, then its edges rolled.
import { add, sub, mul, mad, dot, cross, norm, dist, clamp, mix, smooth, bell, lin, mix3, noise3, fbm } from '../../../../tools/forms/math.mjs';
import { count, at, put, mesh, paint } from '../../../../tools/forms/mesh.mjs';
import { roundCone, ellipsoid, custom, union, diff, displace, offset, compile } from '../../../../tools/forms/field.mjs';
import { surface } from '../../../../tools/forms/nets.mjs';
import { sheet } from '../../../../tools/forms/sheet.mjs';
import { loft, sweep } from '../../../../tools/forms/loft.mjs';
import { build } from '../../../../tools/forms/bvh.mjs';
import { weld } from '../../../../tools/forms/join.mjs';
import { A, FO, lying, torso, trunkD, landmarks, shoulders, tone, J, vneck } from './person-body.mjs';
import { legs } from './person-pose.mjs';
import { PART, POSE, FINE, sleeveCut, legCut, headField } from './person-parts.mjs';
import { cut, whole, hem, fold, folded, dropOn, merge, rims, sew, thin, ribbon, tie, likeOf, hemShade } from './person-make.mjs';
import { SIDES, RING, bearing, rim, ring, skin, skinUp, at as about, toP, polar } from './organs-base.mjs';

const wv = noise3(71), wv2 = noise3(73), strip = m => { for (const c of ['tan', 'cut', 'uv', 'face']) delete m[c]; return m; }, worth = (m, w) => { m.pig = new Float32Array(count(m)); for (let i = 0; i < count(m); i++) m.pig[i] = (typeof w === 'function' ? w(at(m.pos, i), at(m.nrm, i)) : w) / 12; return m; };
const seg2 = (x, y, a, b) => { const ux = b[0] - a[0], uy = b[1] - a[1], t = clamp(((x - a[0]) * ux + (y - a[1]) * uy) / (ux * ux + uy * uy)); return [Math.hypot(x - a[0] - t * ux, y - a[1] - t * uy), t, ((x - a[0]) * uy - (y - a[1]) * ux) / Math.hypot(ux, uy)]; };
// a line drawn on the cloth from points in plan [x, y] (dropped from above) or in space [x, y, z] (the nearest place), made smooth
const drawn = drop => pts => { const n = 14, P = pts, out = []; for (let i = 0; i <= n; i++) { const u = i / n * (P.length - 1), k = Math.min(P.length - 2, Math.floor(u)), t = u - k, g = j => P[clamp(j, 0, P.length - 1)], c = [0, 1, 2].map(d => { const [a, b, e, f] = [g(k - 1), g(k), g(k + 1), g(k + 2)].map(q => (q.length === 2 && d === 2 ? 400 : q[d])); return 0.5 * (2 * b + (e - a) * t + (2 * a - 5 * b + 4 * e - f) * t * t + (3 * b - a - 3 * e + f) * t * t * t); }); out.push(P[0].length === 2 ? drop(c, [0, 0, -1]) : drop.near(c)); } return out; };
const pen = m => { const Q = build(m), d = dropOn(Q); Q.up = p => { const f = Q.closest(p), v = Q.face(f.f).v; return norm([0, 1, 2].map(c => v.reduce((a, x, j) => a + m.nrm[3 * x + c] * f.w[j], 0))); }; d.near = c => Q.closest(c).p; return { Q, drop: d, line: drawn(d) }; };
// every open edge of a cloth hemmed
const hems = (m, o) => { const L = rims(m).filter(l => l.length > 12); return merge([m, ...L.map(l => { const h = hem(m, l, o); return h; })].map(strip)); };

// ---- the shirt ----
// (it has ridden up to the lower ribs all the way across, a little lower at the flanks, where it is held under the back)
export const hemY = x => 347 - 36 * smooth(66, 172, x) - 30 * smooth(-24, -146, x) + 4 * Math.sin(x * 0.045) + 2.5 * Math.sin(x * 0.11 + 1);
const lift = ([x, y, ...z]) => [x, y + 34 * smooth(478, 352, y), ...z];   // (the folds were laid for a longer shirt)
function shirtField() {
  const n = [offset(union(34, torso(), ...shoulders()), 6.5, 2)];
  for (const k of ['right', 'left']) { const S = J(k, 'shoulder'), E = J(k, 'elbow'), d = sub(E, S), P = (u, z = 0) => add(mad(S, d, u), [0, 0, z]); n.push(k === 'right' ? union(20, roundCone(P(0.02, 4), P(0.76, 3), 58, 50), roundCone(P(0.25, -8), P(0.8, -13), 51, 50)) : union(20, roundCone(P(0.0, 2), P(0.76, -2), 59, 48), roundCone(P(0.2, -16), P(0.8, -26), 51, 47))); }
  const pit = diff(24, union(24, ...n), ellipsoid([216, 446, 12], [norm([0.75, 0.66, 0]), norm([-0.66, 0.75, 0]), [0, 0, 1]], [40, 17, 46]));   // the raised arm's pit
  // (between the resting arm's sleeve and the flank there is air, or the two cloths would be one)
  const apart = diff(5, pit, ellipsoid([-137, 262, -30], null, [5.5, 92, 120]));
  // (along its hem it lies on the belly all the way round: nothing stands off there like a hoop)
  const f0 = compile(apart), hugs = custom((x, y, z) => { const d = f0(x, y, z), w = smooth(hemY(x) + 60, hemY(x) + 12, y) * smooth(-141, -131, x); if (!(w > 0)) return d; const t = trunkD(x, y, z); return mix(d, Math.min(Math.max(d, t - 7.5), t - landmarks(x, y, z) - 2.2), w); }, [30, 420, 0], 520, 'shirt', 2.2);
  return lying(displace(hugs, (x, y, z) => -(3.5 * smooth(420, 340, y) + 1.3 * wv(x * 0.013, y * 0.013, z * 0.013)), 6), 34);
}
export function makeShirt(F, cell = 2.6) {
  const S = Object.fromEntries(['right', 'left'].map(k => { const a = J(k, 'shoulder'), b = J(k, 'elbow'); return [k, { a, b, d: norm(sub(b, a)), l: dist(a, b), P: u => mad(a, sub(b, a), u) }]; }));
  const ends = Object.fromEntries(['right', 'left'].map(k => [k, sleeveCut(S[k].a, S[k].b, k)])), end = (p, k, u) => ends[k](p, u);
  let m = surface(shirtField(), { box: [[-300, 180, -140], [430, 720, 160]], cell, lip: 4 });
  // roughly cut first, folded, and cut again along the true line, so that a hem follows its folds
  m = whole(cut(m, p => hemY(p[0]) - 26 - p[1])[0]); const pn = pen(m), L = pn.line;
  const f = (pts, h, w, o) => fold(L(pts.map(lift)), h * 1.25, w, o), g = (pts, h, w, o) => fold(L(pts), h * 1.25, w, o);
  const list = [
    // the raised arm pulls: folds fan from its pit across the chest to the ribs on the other side
    f([[190, 474], [128, 446], [62, 414], [-8, 392], [-66, 380]], 11, 13, { lean: 0.5, a: 0.10, b: 0.55 }), f([[182, 452], [128, 416], [70, 382], [14, 362], [-46, 352]], 10.5, 12, { lean: 0.55, a: 0.12, b: 0.5 }), f([[184, 428], [146, 392], [100, 360], [56, 344]], 8, 11, { lean: 0.5, a: 0.12, b: 0.45 }), f([[196, 500], [140, 484], [84, 462], [40, 448]], 8.5, 12, { lean: 0.4, b: 0.6 }), f([[182, 410], [160, 372], [136, 338], [122, 318]], 7, 10, { lean: 0.4, a: 0.15, b: 0.35 }),
    f([[214, 474, 30], [190, 440, 48], [156, 412, 66]], 5, 10, { lean: 0.5, a: 0.1, b: 0.6 }), f([[222, 440, 6], [204, 408, 24], [180, 380, 44]], 4.5, 10, { lean: 0.5, a: 0.1, b: 0.6 }),
    // the resting arm's pit: shorter, sagging
    f([[-128, 470], [-96, 436], [-74, 398], [-66, 366]], 7, 11, { lean: -0.4, b: 0.5 }), f([[-134, 450], [-114, 412], [-104, 372], [-100, 340]], 7, 10, { lean: -0.4, b: 0.4 }), f([[-126, 492], [-84, 474], [-40, 456], [-4, 446]], 5, 12, { lean: 0.3, b: 0.65 }),
    // from the resting shoulder: long soft ones towards the buttons
    f([[-134, 540], [-92, 514], [-46, 486], [-6, 468]], 8, 13, { lean: 0.3, a: 0.2, b: 0.5 }), f([[-152, 516], [-110, 482], [-62, 440], [-22, 420]], 8.5, 12, { lean: -0.3, a: 0.2, b: 0.5 }), f([[-100, 560], [-70, 536], [-40, 510]], 6, 10, { a: 0.3, b: 0.5 }),
    // ridden up: soft rolls lying over each other above the hem, broken, none the whole way across, and short gathers running up from it
    g([[-128, 330], [-84, 350], [-30, 361], [22, 362]], 8.5, 9.5, { a: 0.2, b: 0.4, lean: 0.4 }), g([[-6, 356], [44, 362], [96, 356], [140, 338], [170, 318]], 9, 9.5, { a: 0.3, b: 0.2, lean: 0.5 }), g([[-122, 358], [-78, 377], [-26, 386], [10, 384]], 6.5, 9, { a: 0.25, b: 0.45, lean: 0.3 }), g([[52, 384], [98, 378], [142, 358], [178, 332]], 7, 9, { a: 0.35, b: 0.2, lean: 0.3 }),
    g([[-64, 336], [-58, 352], [-44, 372]], 3.5, 6, { a: 0.1, b: 0.7 }), g([[-8, 344], [-4, 358], [-10, 378]], 3, 5.5, { a: 0.1, b: 0.7 }), g([[72, 342], [78, 356], [74, 374]], 3.5, 6, { a: 0.1, b: 0.7 }), g([[118, 334], [112, 350], [100, 368]], 3, 5.5, { a: 0.1, b: 0.7 }),
    // along the flanks, where the cloth is pinned under the back
    f([[-158, 420, -40], [-160, 390, -70], [-168, 350, -100]], 7, 10, { b: 0.2 }), f([[-150, 380, -20], [-160, 356, -60], [-172, 330, -108]], 6, 9, { b: 0.15 }), f([[214, 420, -30], [222, 390, -70], [226, 350, -110]], 7, 10, { b: 0.2 }), f([[206, 372, -20], [214, 350, -60], [226, 326, -108]], 6, 9, { b: 0.15 }),
  ];
  // round the sleeves: from the shoulder's cap to the pit, slantwise, and one drooping at the edge
  for (const k of ['right', 'left']) { const q = S[k], s = k === 'right' ? -1 : 1, up = norm(sub([0, 0, 1], mul(q.d, q.d[2]))), out = norm(cross(q.d, up)), sd = dot(out, [s, 0, 0]) > 0 ? out : mul(out, -1), pt = (u, a, R = 62) => add(q.P(u), add(mul(up, R * Math.cos(a)), mul(sd, R * Math.sin(a)))); for (const [u0, a0, u1, a1, h, w] of [[0.16, -1.5, 0.42, 1.2, 6.5, 10], [0.30, -1.7, 0.60, 0.9, 6, 9], [0.08, -1.0, 0.18, 1.0, 5, 11], [0.44, -1.8, 0.66, -0.1, 5, 8], [0.60, 1.9, 0.36, 0.5, 5, 10]]) list.push(fold(L([0, 1, 2, 3].map(i => pt(mix(u0, u1, i / 3), mix(a0, a1, i / 3)))), h, w, { a: 0.15, b: 0.45, lean: 0.4 })); }
  // the button strip: a second layer down the middle, its edge a small step; the seams at the sleeves' heads
  const mid = y => 30 + 7 * smooth(420, 330, y) + 3 * Math.sin(y * 0.05), seam = (p, k) => { const d = end(p, k, 0.10); return bell(d / 1.8); };
  m = folded(m, list, (p, N) => { const d = p[0] - mid(p[1]); return (N[2] > 0.3 && p[1] < 440 ? 1.5 * smooth(-15.5, -13.2, d) * smooth(15.5, 13.2, d) : 0) + 0.7 * wv(p[0] * 0.035, p[1] * 0.035, p[2] * 0.035) - 1.1 * (seam(p, 'right') + seam(p, 'left')); }, p => (1 - 0.95 * bell(dist(p, [-124, 420, -14]) / 62)) * (1 - 0.5 * bell(dist(p, [206, 448, -40]) / 44)) * (p[2] > -40 ? 0.15 + 0.85 * smooth(46, 82, vneck(...p)) : 1) * (0.04 + 0.96 * smooth(20, 52, p[1] - hemY(p[0]))));
  const F2 = new Float64Array(m.H);
  m.flow = F2; m = cut(m, p => hemY(p[0]) - p[1])[0]; m = cut(m, p => -vneck(...p))[0]; for (const k of ['right', 'left']) m = cut(m, p => (dot(sub(p, S[k].a), S[k].d) > 60 && (k === 'left' || p[0] < -137) ? end(p, k) : -9))[0]; delete m.flow; m = whole(m, 0.2);
  // no lower than the wool
  const cream = lin('#e6dcc6'), deep = lin('#c4b08c'), dress = o => { paint(o, (p, N) => ({ col: mul(mix3(cream, deep, clamp(0.12 + 0.12 * fbm(wv2, p[0] * 0.02, p[1] * 0.02, p[2] * 0.02, 3) )), 1 + 0.03 * wv(p[0] * 0.3, p[1] * 0.3, p[2] * 0.3)), rough: 0.86, wet: 0.02, part: PART.shirt, grain: 1, strength: 0.8 })); return worth(strip(o), 1.5); };
  const skinned = m, body = dress(hems(m, { r: 1.7, thick: 1.5, deep: 30 })), extra = [], q = pen(skinned);
  // buttons, the lowest undone and hidden in the roll
  for (const y of [421, 383]) { const p = q.drop([mid(y) + 0.5, y, 400], [0, 0, -1]), N = q.Q.up(p); extra.push(button(p, N)); }
  const soft = merge([body, ...collarFlaps(q, dress)].map(strip)); if (cell <= 4) extra.push(dress(roll(build(m))));
  return merge([cell > 4 ? soft : thin(soft, 5000), ...extra.map(strip)]);
}
// where it has ridden up the cloth lies bunched along its hem: a thick soft roll round the belly from under the back to under the
// back, in puffs of every length, a crease between two of them running slantwise over it
export function roll(Q) {
  const n = 168, S = 12, D = dropOn(Q), P = [], T = [], out = [], R = noise3(907); let run = 0, last = null;
  for (let i = 0; i <= n; i++) {
    const a = mix(-0.95, Math.PI + 0.95, i / n), d = [Math.cos(a), 0, Math.sin(a)]; let y = 340, c;
    // (on the shirt, where that lies near the belly; a sleeve or a hanging fold is not followed)
    for (let k = 0; k < 4; k++) { let lo = 20, hi = 320; for (let j = 0; j < 24; j++) { const q = (lo + hi) / 2; if (trunkD(30 + q * d[0], y, -12 + q * d[2]) - landmarks(30 + q * d[0], y, -12 + q * d[2]) < 0) lo = q; else hi = q; } c = [30 + lo * d[0], y, -12 + lo * d[2]]; const e = D([30 + 400 * d[0], y + 6, -12 + 400 * d[2]], [-d[0], 0, -d[2]]); if (e) { const q = Math.hypot(e[0] - 30, e[2] + 12) - lo; if (q > 0 && q < 26) c = mad(c, d, Math.min(q - 2, 4.5 * smooth(0.45, 0.85, Math.abs(d[2])))); } y = hemY(c[0]); }
    out.push([c[0], y, c[2]]); }
  for (let k = 0; k < 16; k++) for (let i = 1; i < n; i++) out[i] = mul(add(add(out[i - 1], out[i + 1]), mul(out[i], 2)), 0.25);
  for (let i = 0; i <= n; i++) {
    const c = out[i], t = norm(sub(out[Math.min(n, i + 1)], out[Math.max(0, i - 1)])), y = [0, 1, 0], b = norm(mad(y, t, -dot(y, t))), N = norm(cross(t, b)), o = dot(N, [c[0] - 30, 0, c[2] + 12]) < 0 ? mul(N, -1) : N; if (last) run += dist(c, last); last = c;
    const thick = 1 + 0.34 * R(run / 80, 3, 1), high = 1 + 0.30 * R(run / 52, 9, 4);
    for (let j = 0; j < S; j++) {
      const a = j / S * 2 * Math.PI, puff = (l, way, s, sharp) => { const x = run / l + 2.4 * R(run / (1.7 * l), 1, s) + way * a / Math.PI * (a > Math.PI ? 0 : 1) + (a > Math.PI ? way * (2 - a / Math.PI) : 0), f = Math.abs(x - Math.floor(x) - 0.5) * 2; return 1 - f ** sharp; };
      const r = 0.80 + 0.20 * puff(46, 0.8, 7, 5) + 0.10 * puff(25, -0.6, 17, 4) + 0.10 * Math.cos(2 * a + 1.2 + 2.6 * R(run / 60, 5, 5)) + 0.05 * R(run / 12, 2 * Math.cos(a), 2 * Math.sin(a)); P.push(...add(add(mad(c, o, -0.8 + 3.6 * thick), mul(b, 12.5 * high * r * Math.cos(a) + 3)), mul(o, 6.6 * thick * r * Math.sin(a)))); }
  }
  for (let i = 0; i < n; i++) for (let j = 0; j < S; j++) { const a = i * S + j, b = i * S + (j + 1) % S; T.push(a, b, b + S, a, b + S, a + S); }
  const m = mesh(P, T); let s = 0; for (let i = 0; i < count(m); i++) { const c = out[Math.floor(i / S)], p = at(m.pos, i), q = at(m.nrm, i); s += dot(q, sub(p, c)); } if (s < 0) { for (let i = 0; i < T.length; i += 3) { const k = m.idx[i]; m.idx[i] = m.idx[i + 1]; m.idx[i + 1] = k; } for (let i = 0; i < m.nrm.length; i++) m.nrm[i] *= -1; } return m;
}
function button(p, N, shell = '#e4dac4', mid = '#a08d6c') {
  const u = norm(cross(N, [0, 1, 0.1])), v = cross(N, u), o = mad(p, N, 0.3), n = 12, P = [], T = [], ring = [[5.3, -0.8], [5.5, 0.9], [4.9, 1.5], [3.4, 1.15], [1.5, 1.2], [0, 1.0]]; ring.forEach(([r, h]) => { for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; P.push(...add(mad(o, N, h), add(mul(u, r * Math.cos(a)), mul(v, r * Math.sin(a))))); } });
  for (let j = 0; j + 1 < ring.length; j++) for (let i = 0; i < n; i++) { const a = j * n + i, b = j * n + (i + 1) % n; T.push(a, b, b + n); if (j < ring.length - 2) T.push(a, b + n, a + n); }
  const m = mesh(P, T); if (dot(at(m.nrm, 3 * n), N) < 0) { for (let i = 0; i < T.length; i += 3) { const t = m.idx[i]; m.idx[i] = m.idx[i + 1]; m.idx[i + 1] = t; } for (let i = 0; i < m.nrm.length; i++) m.nrm[i] *= -1; }
  const pearl = lin(shell), hole = lin(mid); paint(m, x => { const d = sub(x, o), r = Math.hypot(dot(d, u), dot(d, v)); return { col: mix3(pearl, hole, smooth(2.6, 1.2, r) + 0.35 * bell((r - 3.6) / 0.7)), rough: 0.30, wet: 0.35, part: PART.button, grain: 0, strength: 0 }; }); return worth(m, 0.9);
}
// the open collar: a band folded outwards round the neck, its two points lying on the chest
function collarFlaps(q, dress) {
  const out = []; for (const s of [-1, 1]) {
    // along the opening: from behind the neck, round its side and down the V
    const K = [[0, 598, -84], [40, 588, -74], [62, 560, -40], [60, 528, 10], [47, 494, 40], [31, 462, 52], [15, 436, 60]], W = [38, 40, 42, 46, 50, 44, 8], O = [[0, 0.7, -0.7], [0.5, 0.6, -0.4], [1, 0.1, 0.05], [1, -0.05, 0.05], [0.92, -0.10, 0], [0.96, 0.18, 0], [0.9, 0.3, 0]];
    const get = (T, u) => { const x = u * (T.length - 1), k = Math.min(T.length - 2, Math.floor(x)), t = x - k, g = j => T[clamp(j, 0, T.length - 1)], cr = (a, b, c, d) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t); return Array.isArray(T[0]) ? T[0].map((_, i) => cr(g(k - 1)[i], g(k)[i], g(k + 1)[i], g(k + 2)[i])) : cr(g(k - 1), g(k), g(k + 1), g(k + 2)); };
    // (v: its first fifth stands inside the neck's opening, from under the shirt's edge up to the fold; the rest lies down on the shirt and rests on it)
    const S0 = 0.2, m = sheet((u, v) => { const c = get(K, u), o0 = norm(get(O, u)), o = [s * o0[0], o0[1], o0[2]], w = get(W, u), t = Math.max(0, (v - S0) / (1 - S0)), in0 = clamp((S0 - v) / S0), p = [30 + s * c[0] + o[0] * w * t, c[1] + o[1] * w * t, c[2] + o[2] * w * t], f = q.Q.closest(p), up = q.Q.up(p); return add(mad(f.p, up, 0.5 + 4.2 * (1 - smooth(0, 0.55, t)) - 13 * in0 * in0 - 2.4 * smooth(0.86, 1, t)), mul(o, -5.5 * smooth(0, 0.7, in0))); }, { nu: 26, nv: 11, thick: 2.4, rimRows: 3 });
    out.push(worth(dress(strip(m)), 3));
  } return out;
}

// ---- the bare belly: under the shirt it goes on 90 mm (you look in under the hem from low down), under the shorts' band 17, and ends
export function makeBelly(F, cell = 2.2) {
  const under = (x, y) => 6 * smooth(hemY(x) + 17, hemY(x) + 34, y) + 6 * smooth(bandY(x) + 2, bandY(x) - 18, y), node = lying(displace(torso(), (x, y, z) => under(x, y) - landmarks(x, y, z), 16)); let m = surface(node, { box: [[-170, 70, -140], [230, 470, 160]], cell, lip: 3 }); m = cut(m, p => p[1] - hemY(p[0]) - 112)[0]; m = whole(cut(m, p => bandY(p[0]) - 44 - p[1])[0]);
  const nv = [30, 150]; paint(m, p => { const n = Math.hypot(p[0] - nv[0], p[1] - nv[1]), v = bell((wv2(p[0] * 0.014, p[1] * 0.014, 7) - 0.05) / 0.05) * 0.5; let c = tone(p, { light: 0.55 * smooth(200, 330, p[1]), flush: 0.45 * bell(n / 11) + 0.35 * bell((p[1] - bandY(p[0]) - 6) / 5), vein: v }); { const a = fbm(wv, p[0] / 34, p[1] / 34, p[2] / 34, 3), d = fbm(wv2, p[0] / 9, p[1] / 9, p[2] / 9, 2); c = [c[0] * (1 + 0.035 * a + 0.02 * d), c[1] * (1 - 0.055 * a + 0.045 * d), c[2] * (1 - 0.075 * a + 0.05 * d)]; }   // (blood and tan are nowhere quite even)
    return { col: c, rough: 0.52, wet: 0.12, part: PART.skin, grain: 0, strength: 0.45 }; }); m = worth(strip(m), 1.6);
  const top = p => hemY(p[0]) - p[1], low = p => p[1] - bandY(p[0]), shaded = o => { for (let i = 0; i < count(o); i++) { const p = at(o.pos, i); o.ao[i] = hemShade(top(p)) * hemShade(low(p)); } return o; }; if (cell > 4) return { open: shaded(m) };
  // where the opening will be (organs-base.mjs) the skin is a piece of its own: rows of rings from the round line `ring` inwards. `closed`
  // they run on to the point over the focus, plain belly; as made here they are drawn apart to the opening's edge and roll over
  // it. `from` holds the closed place of each point. The skin round it has the very same points on that line
  const Q = build(m), like = likeOf(m), G = RING, c0 = [1, 0.93, 0.86, 0.78, 0.70, 0.62, 0.54, 0.46, 0.38, 0.30, 0.22, 0.14, 0.06], g0 = [1, 0.89, 0.78, 0.68, 0.58, 0.48, 0.39, 0.31, 0.23, 0.16, 0.10, 0.045, 0], lip = [[0.26, 0.24], [0.42, 0.85], [0.30, 1.9], [-0.7, 2.7]], N = SIDES, bs = Array.from({ length: N }, (_, i) => bearing(i / N));
  const net = (rows, at0) => { const P = [], T = []; for (const r of rows) for (let i = 0; i < N; i++) P.push(...toP(at0(r, bs[i]))); for (let j = 0; j + 1 < rows.length; j++) for (let i = 0; i < N; i++) { const a = j * N + i, b = j * N + (i + 1) % N; T.push(a, b, b + N, a, b + N, a + N); } const o = mesh(P, T); o.pig = new Float32Array(count(o)); for (let i = 0; i < count(o); i++) like(o, i, at(o.pos, i)); return o; };
  const up3 = v => norm(sub(toP(v), toP([0, 0, 0]))), dir = o => { const [a, b, e] = [0, 1, 2].map(q => at(o.pos, o.idx[q])); if (dot(cross(sub(b, a), sub(e, a)), up3([0, 1, 0])) < 0) for (let f = 0; f < o.idx.length; f += 3) { const q = o.idx[f]; o.idx[f] = o.idx[f + 1]; o.idx[f + 1] = q; } return o; };
  const collar = dir(net([1.8, 0], (r, b) => about(b, ring(b) + r, skin(b, ring(b) + r)))), closed = dir(net([...c0, 0, 0, 0, 0], (k, b) => about(b, ring(b) * k, skin(b, ring(b) * k)))), rows = [...g0, ...lip];
  const patch = dir(net(rows.map((_, j) => j), (j, b) => { const R = rim(b); if (j < g0.length) { const r = R + G * g0[j]; return about(b, r, skin(b, r)); } const [x, d] = lip[j - g0.length]; return about(b, R - x, skin(b, R) - d); }));
  for (let j = 0; j < rows.length; j++) for (let i = 0; i < N; i++) { const v = j * N + i, k = j < c0.length ? c0[j] : 0, b = bs[i]; put(closed.nrm, v, up3(skinUp(b, ring(b) * k)));
    if (j < g0.length - 1) put(patch.nrm, v, up3(skinUp(b, rim(b) + G * g0[j]))); else { const w = [0.35, 0.9, 1.35, 1.6, 1.7][j - g0.length + 1], u = skinUp(b, rim(b)), q = about(b, -1, 0), s = norm(mad(q, u, -dot(q, u))); put(patch.nrm, v, up3(add(mul(u, Math.cos(w)), mul(s, Math.sin(w))))); }
    // (it wears the colour of its closed place: each spoke with that of its open one was a fan over the plain belly)
    if (j > 0) put(patch.col, v, at(closed.col, v));
    // (its cut edge: the skin's own colour pales to the skin's inside)
    if (j >= g0.length) { const t = [0.25, 0.8, 1, 0.9][j - g0.length], e = mix3(lin('#c98f7c'), lin('#e3bfae'), smooth(0.5, 1, t)); put(patch.col, v, mix3(at(patch.col, v), e, smooth(0, 0.8, t))); patch.rough[v] = 0.5; } }
  patch.from = closed.pos.slice(); patch.fromN = closed.nrm.slice(); shaded(patch); shaded(closed); shaded(collar);
  const away = p => { const [b, r] = polar([(p[0] - FO[0] - (p[1] - FO[1])) * Math.SQRT1_2, 0, -(p[0] - FO[0] + p[1] - FO[1]) * Math.SQRT1_2]); return p[2] > -10 ? r - ring(b) : 99; };
  const up = ribbon(m, top, [-92, -48, -17, -3, 3, 8, 13], 64, [0, 1, 0]), dn = ribbon(m, low, [-17, -3, 4, 13, 26], 60, [0, 1, 0]);
  let mid = cut(cut(m, p => 14.8 - top(p))[0], p => 31 - low(p))[0]; mid = thin(cut(mid, p => 3.6 - away(p))[0], 1800);
  // (the ring's collar is sewn to the skin round it by the two loops nearest the opening)
  let open = merge([collar, mid]); { const nc = count(collar), l = rims(open), far = q => q.reduce((s, v) => s + away(at(open.pos, v)), 0) / q.length, a = l.filter(q => q[0] < nc).sort((x, y) => far(y) - far(x))[0], b = l.filter(q => q[0] >= nc && q.length > 8).sort((x, y) => far(x) - far(y))[0]; open = sew(open, a, b, true); }
  return { open: shaded(tie(dn, tie(up, open))), patch, closed };
}

// ---- the shorts ----
// (a dark curtain 11 mm down inside the shorts' band, from the cloth into the body: between the hip bones the band stands off the skin, and
// from the seat, looking back low over the belly, one saw through under it to the far side)
const curtain = m => {
  const g = p => p[1] - (bandY(p[0]) - 11), o = cut(m, g)[1], l = rims(o).filter(q => q.length > 12 && q.reduce((a, v) => a + Math.abs(g(at(o.pos, v))), 0) / q.length < 0.8).sort((a, b) => b.length - a.length)[0]; if (!l) throw new Error('curtain: no line');
  const n = 60, pos = [], idx = [], c = l.reduce((a, v) => add(a, at(o.pos, v)), [0, 0, 0]).map(x => x / l.length);
  for (let i = 0; i < n; i++) { const p = at(o.pos, l[Math.floor(i * l.length / n)]), d = norm(sub(c, p)); pos.push(...mad(p, d, 1.0), ...mad(p, d, 46)); const a = 2 * i, b = 2 * ((i + 1) % n); idx.push(a, b, a + 1, b, b + 1, a + 1); }
  let q = mesh(pos, idx), up = 0; for (let i = 0; i < count(q); i++) up += q.nrm[3 * i + 1]; if (up < 0) { for (let f = 0; f < idx.length; f += 3) [idx[f + 1], idx[f + 2]] = [idx[f + 2], idx[f + 1]]; q = mesh(pos, idx); }   // (it faces the head)
  paint(q, () => ({ col: lin('#141a26'), rough: 0.95, wet: 0, part: PART.shorts, grain: 0, strength: 0 })); return strip(q);
};
export const bandY = x => 108 - 4 * bell((x - 30) / 60);
export function makeShorts(F, cell = 2.7) {
  const L = legs(), H = k => J(k, 'hip'), n = [offset(torso(), 6, 2)];
  for (const k of ['right', 'left']) { const t = L[k].th, s = k === 'right' ? -1 : 1; n.push(roundCone(add(H(k), [s * 4, 6, -6]), t.P(0.70, 2), 96, 84), roundCone(add(t.P(0.2), [s * 6, 0, -26]), add(t.P(0.72), [s * 6, 0, -22]), 80, 74)); }
  n.push(ellipsoid(A(-78, 868, -92), null, [82, 78, 52]), ellipsoid(A(78, 868, -92), null, [82, 78, 52]), ellipsoid(A(0, 848, 26), null, [40, 46, 38]));
  const hips = (x, y, z) => { const q = Math.abs(x - 30), h = y + 877; return z < 0 ? 0 : -8 * bell(Math.hypot((q - 118) / 21, (h - 972) / 30)) + 3 * bell(Math.hypot((q - 84) / 24, (h - 975) / 30)); };   // the hip points lift the cloth
  const node = lying(displace(diff(22, union(26, ...n), roundCone(A(4, 690, -10), A(5, 760, -8), 26, 14)), hips, 8), 34); let m = surface(node, { box: [[-230, -330, -140], [330, 130, 150]], cell, lip: 2.6 }); m = whole(cut(m, p => p[1] - bandY(p[0]) - 14)[0]);
  const pn = pen(m), f = (pts, h, w, o) => fold(pn.line(pts), h, w, o), list = [
    f([[36, -34], [84, -14], [130, 18], [166, 46]], 9, 13, { lean: 0.4, a: 0.12, b: 0.5 }), f([[38, -52], [92, -44], [150, -22], [196, 8]], 9, 13, { lean: 0.4, a: 0.12, b: 0.5 }), f([[44, -76], [104, -84], [164, -78], [214, -52]], 8, 12, { lean: 0.4, a: 0.15, b: 0.5 }), f([[62, -120], [120, -132], [178, -126]], 6, 12, { lean: 0.4, a: 0.2, b: 0.5 }),
    f([[22, -36], [-24, -10], [-72, 22], [-108, 52]], 8.5, 13, { lean: -0.4, a: 0.12, b: 0.5 }), f([[20, -56], [-30, -46], [-84, -26], [-130, 4]], 8, 13, { lean: -0.4, a: 0.12, b: 0.55 }), f([[14, -90], [-34, -98], [-84, -88]], 6.5, 12, { lean: -0.4, a: 0.15, b: 0.55 }), f([[-140, -20], [-128, -70], [-110, -124]], 5, 13, { a: 0.3, b: 0.4 }), f([[10, -130], [-20, -170], [-60, -196]], 5, 11, { a: 0.3, b: 0.4 }), f([[90, -150], [134, -176], [190, -170]], 5.5, 11, { a: 0.3, b: 0.4 }),
    f([[-60, 84], [-52, 56], [-34, 30]], 4, 9, { a: 0.1, b: 0.6 }), f([[104, 84], [100, 56], [84, 26]], 4, 9, { a: 0.1, b: 0.6 }),
  ];
  // the band, the fly's stitched flap, the pockets' slanting mouths
  const pocket = (x, y) => Math.min(...[-1, 1].map(s => { const [d, t, o] = seg2(x, y, [30 + s * 88, 72], [30 + s * 138, -18]); return t > 0 && t < 1 ? o * s : 99; })), flyX = y => 30 + 3 * Math.sin(y * 0.05), fly = (x, y) => { const d = x - flyX(y); return smooth(-34, -14, y) * smooth(-1.6, 0.6, d) * smooth(33, 30.6, d + 0.004 * Math.max(0, 14 - y) ** 2) * smooth(75, 73, y); };
  const band = (p) => p[1] - (bandY(p[0]) - 35);
  for (const e of [-1.4, 1.4]) { const [a, b] = cut(m, p => band(p) - e); m = weld(merge([a, b])); }   // (rows of points along the band, so its step is a line)
  m = folded(m, list, (p, N) => { let d = 2.6 * smooth(-1.3, 1.3, band(p)) - 1.8 * bell((band(p) + 3.4) / 2.6); if (N[2] > 0.15) { d += 2.7 * fly(p[0], p[1]); const q = pocket(p[0], p[1]); if (q < 90) d += 3.0 * smooth(1.5, -1.5, q) * smooth(-24, -8, q) - 3.4 * bell((q - 2.2) / 2.4); } return d + 0.8 * wv2(p[0] * 0.03, p[1] * 0.03, p[2] * 0.03); });
  m = cut(m, p => p[1] - bandY(p[0]))[0]; const lgs = Object.fromEntries(['right', 'left'].map(k => [k, legCut(L[k].th, k)])), lg = (p, k) => lgs[k](p), sideOf = p => (dot(sub(p, L.right.th.a), L.right.th.t) > 60 && dist(p, L.right.th.P(clamp(dot(sub(p, L.right.th.a), L.right.th.t) / L.right.th.l))) < dist(p, L.left.th.P(clamp(dot(sub(p, L.left.th.a), L.left.th.t) / L.left.th.l))) ? 'right' : 'left');
  for (const k of ['right', 'left']) m = cut(m, p => (sideOf(p) === k ? lg(p, k) : -9))[0]; m = whole(m, 0.2);
  const ink = lin('#3a4b69'), worn = lin('#6f84a6'), dk = lin('#26324a'), dress = o => { paint(o, (p, N) => { const st = Math.max(bell((band(p) - 3.2) / 0.8), bell((p[1] - bandY(p[0]) + 3.2) / 0.8), bell((lg(p, sideOf(p)) + 17) / 0.8), N[2] > 0.15 ? bell((p[0] - flyX(p[1]) - 28 + 0.004 * Math.max(0, 14 - p[1]) ** 2) / 0.9) * smooth(-34, -14, p[1]) * smooth(75, 73, p[1]) : 0), edge = Math.max(bell((lg(p, sideOf(p)) - 0.5) / 1.5), bell((p[1] - bandY(p[0]) - 0.5) / 1.5), N[2] > 0.15 ? bell((pocket(p[0], p[1]) + 1.2) / 1.6) : 0); return { col: mix3(mix3(ink, dk, clamp(0.35 + 0.8 * fbm(wv2, p[0] * 0.018, p[1] * 0.018, p[2] * 0.018, 3))), worn, clamp(0.55 * edge + 0.62 * st + 0.10 * smooth(0.6, 1, N[2]))), rough: 0.88, wet: 0.01, part: PART.shorts, grain: 1, strength: 1 }; }); return worth(strip(o), p => 0.9 + 3.5 * bell(band(p) / 4) + 2.0 * bell((p[1] - bandY(p[0])) / 4) + (p[2] > 0 ? 1.6 * bell(pocket(p[0], p[1]) / 6) + 1.6 * bell((p[0] - flyX(p[1]) - 30) / 5) * smooth(-40, -20, p[1]) * smooth(80, 70, p[1]) : 0)); };
  const made = dress(hems(m, { r: 2.0, thick: 1.8, deep: 32 })), body = cell > 4 ? made : thin(made, 3300), q = pen(m), bp = q.drop([flyX(90) + 12, bandY(40) - 17, 400], [0, 0, -1]), nb = q.Q.up(bp); return merge([body, strip(button(bp, nb, '#3c3f47', '#8d9098')), ...(cell > 4 ? [] : [curtain(m)])]);
}

// ---- the jumper: rolled up, laid under the head, pressed by it
export function makeJumper(F, cell = 2.6) {
  const hd = headField(), clear = hd.ears.map(e => ellipsoid(add(e.o, add(mul(e.eb, 15), mul(e.en, 8))), [e.eu, e.eb, e.en], [47, 35, 30])), ax = norm([0.97, 0.24, 0]), up = [0, 0, 1], sd = cross(up, ax), o = [66, 742, -92], L = p => { const d = sub(p, o); return [dot(d, ax), dot(d, sd), dot(d, up)]; };
  const roll = custom((x, y, z) => { const [a, b, c] = L([x, y, z]), t = a / 168, w = 88 + 7 * Math.sin(a * 0.022) + 4 * wv(a * 0.02, 3, 1), h = 46 + 4 * Math.sin(a * 0.03 + 1), r = Math.hypot(b / w, c / h), ang = Math.atan2(c / h, b / w), side = (r - 1) * h * 0.86, over = Math.max(a - 84, -a - 164) - 6 * Math.sin(b * 0.06);
    // the ends show the roll's spiral as a groove; along it runs the last turn's free edge
    const turn = r * 2.7 - ang / 6.2832 + 0.22 * Math.sin(ang * 2 + 1) + 0.10 * Math.sin(ang * 5), sp = Math.abs(((turn % 1) + 1) % 1 - 0.5) * 2, end = over + 6 * smooth(0.5, 1, sp) * smooth(1.02, 0.8, r) + 4 * Math.sin(ang + 2) * smooth(0.95, 0.7, r) + 9 * Math.max(0, r - 0.62) ** 2 * 6, lap = 5 * smooth(1.18, 1.12, ang) * smooth(-0.6, 0.6, ang); void t; const s = side - lap, e = end; return Math.max(s, e) > 0 ? Math.hypot(Math.max(s, 0), Math.max(e, 0)) : Math.max(s, e); }, o, 210, 'own', 2.6);
  const press = offset(hd.cranium, 9.5, 2), hand = POSE.left.place.at, wide = displace(diff(16, roll, union(20, ...clear, press, ellipsoid(add(hand, [-48, -36, 20]), [norm([-0.8, -0.6, 0]), norm([0.6, -0.8, 0]), [0, 0, 1]], [138, 70, 60]), roundCone(add(hand, [-64, -48, 4]), add(hand, [104, 78, -4]), 54, 48), ellipsoid(add(hand, [-45, 60, 0]), null, [110, 98, 90]))), (x, y, z) => { const [a, b, c] = L([x, y, z]); return 2.6 * wv2(a * 0.018, b * 0.05, c * 0.05) + 1.6 * bell(((b * 0.8 + a * 0.25 + 400) % 61 - 30) / 7); }, 5);
  let m = surface(lying(wide, 22), { box: [[-150, 600, -140], [290, 880, -10]], cell, lip: 4.5 }); m = whole(m, 0.3); const must = lin('#a87a30'), dk = lin('#6b4718'), lt = lin('#c9a05a'), rib = [];
  { // one sleeve has come out of the roll: it lies over it and ends in a ribbed cuff on the wool
    const path = [[-46, 812, -80], [-54, 784, -50], [-64, 748, -36], [-78, 706, -39], [-92, 672, -60], [-104, 645, -96], [-112, 618, -115]], end = path[6], tail = add(end, [-12, -46, -2]);
    rib.push(sweep(path, { sides: 14, rows: 11, section: (u, a) => [mix(40, 33, u) * Math.cos(a) * (1 + 0.05 * Math.sin(9 * u)), mix(13, 12, u) * Math.sin(a) * (1 + 0.18 * Math.sin(13 * u + a))], up: norm([1, 0.18, 0]) }));
    const e = norm(sub(tail, end)), s = norm(cross([0, 0, 1], e)), h = cross(e, s), rows = [[0, 1.02], [0.10, 0.86], [0.55, 0.88], [0.95, 0.93], [1, 0.88], [0.93, 0.74], [0.6, 0.72]]; rib.push(loft({ rows: rows.map((_, i) => i), sides: 40, at: (t, a, j) => { const [u, k] = rows[j], g = j ? 1.5 * (Math.cos(a * 20) > 0 ? 1 : -1) : 0; return add(mad(end, e, u * 50), add(mul(s, (33 * k + g) * Math.cos(a)), mul(h, (12 * k + g * 0.8) * Math.sin(a)))); } })); rib[1].ribs = true;
  }
  rib.forEach((q, j) => { paint(q, (p, N) => ({ col: mix3(must, dk, clamp(0.22 + 0.5 * fbm(wv, p[0] * 0.03, p[1] * 0.03, p[2] * 0.03, 3))), rough: 0.95, wet: 0, part: PART.wool, grain: 1, strength: 0.3 })); if (j) for (let i = 0; i < count(q); i++) { const v = i % 41; put(q.col, i, mul(at(q.col, i), v % 2 === 0 ? 1.12 : 0.55)); } });
  paint(m, (p, N) => { const [a, b, c] = L(p), g = Math.hypot(b / 90, c / 46), ang = Math.atan2(c / 46, b / 90), tn = g * 2.7 - ang / 6.2832 + 0.22 * Math.sin(ang * 2 + 1) + 0.10 * Math.sin(ang * 5), sp = Math.abs(((tn % 1) + 1) % 1 - 0.5) * 2, end = Math.abs(dot(N, ax)) > 0.6 ? smooth(0.6, 1, sp) : 0; return { col: mix3(mix3(must, dk, clamp(0.25 + 0.5 * fbm(wv, p[0] * 0.03, p[1] * 0.03, p[2] * 0.03, 3) + 0.55 * end)), lt, 0.12 * smooth(0.5, 1, N[2])), rough: 0.95, wet: 0, part: PART.wool, grain: 1, strength: 0.3 }; }); m = worth(strip(m), 0.5); return cell > 4 ? m : merge([thin(m, FINE.jumper), ...rib.map(q => worth(strip(q), 0.8))]);
}
export const MK = F => ({ shirt: () => makeShirt(F), belly: () => makeBelly(F).open, patch: () => makeBelly(F).patch, closed: () => makeBelly(F).closed, belly0: () => makeBelly(F, 5).open, jumper0: () => makeJumper(F, 5), shorts: () => makeShorts(F), jumper: () => makeJumper(F) });
