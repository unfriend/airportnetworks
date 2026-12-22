// What the person wears: the shirt that has ridden up, the bare belly, the shorts, the rolled jumper under the head.
// Millimetres of the body's frame P. A cloth is a field a little off the body, cut along its hems, with folds drawn from where
// it is held to where it gives, then its edges rolled.
import { add, sub, mul, mad, dot, cross, norm, dist, clamp, mix, smooth, bell, lin, mix3, noise3, fbm } from '../../../../tools/forms/math.mjs';
import { count, at, put, mesh, paint } from '../../../../tools/forms/mesh.mjs';
import { roundCone, ellipsoid, roundBox, custom, union, diff, displace, offset, compile } from '../../../../tools/forms/field.mjs';
import { surface } from '../../../../tools/forms/nets.mjs';
import { sheet } from '../../../../tools/forms/sheet.mjs';
import { loft, sweep } from '../../../../tools/forms/loft.mjs';
import { build } from '../../../../tools/forms/bvh.mjs';
import { weld } from '../../../../tools/forms/join.mjs';
import { A, FO, FLOOR, B, lying, torso, landmarks, shoulders, tone, J, vneck } from './person-body.mjs';
import { legs } from './person-pose.mjs';
import { PART, POSE, FR, FINE, SLEEVE, sleeveCut, legCut, headField } from './person-parts.mjs';
import { cut, whole, hem, fold, folded, dropOn, merge, rims, sew, thin, ribbon, tie, likeOf, hemShade } from './person-make.mjs';

const wv = noise3(71), wv2 = noise3(73), strip = m => { for (const c of ['tan', 'cut', 'uv', 'face']) delete m[c]; return m; }, worth = (m, w) => { m.pig = new Float32Array(count(m)); for (let i = 0; i < count(m); i++) m.pig[i] = (typeof w === 'function' ? w(at(m.pos, i), at(m.nrm, i)) : w) / 12; return m; };
const seg2 = (x, y, a, b) => { const ux = b[0] - a[0], uy = b[1] - a[1], t = clamp(((x - a[0]) * ux + (y - a[1]) * uy) / (ux * ux + uy * uy)); return [Math.hypot(x - a[0] - t * ux, y - a[1] - t * uy), t, ((x - a[0]) * uy - (y - a[1]) * ux) / Math.hypot(ux, uy)]; };
// a line drawn on the cloth from points in plan [x, y] (dropped from above) or in space [x, y, z] (the nearest place), made smooth
const drawn = drop => pts => { const n = 14, P = pts, out = []; for (let i = 0; i <= n; i++) { const u = i / n * (P.length - 1), k = Math.min(P.length - 2, Math.floor(u)), t = u - k, g = j => P[clamp(j, 0, P.length - 1)], c = [0, 1, 2].map(d => { const [a, b, e, f] = [g(k - 1), g(k), g(k + 1), g(k + 2)].map(q => (q.length === 2 && d === 2 ? 400 : q[d])); return 0.5 * (2 * b + (e - a) * t + (2 * a - 5 * b + 4 * e - f) * t * t + (3 * b - a - 3 * e + f) * t * t * t); }); out.push(P[0].length === 2 ? drop(c, [0, 0, -1]) : drop.near(c)); } return out; };
const pen = m => { const Q = build(m), d = dropOn(Q); Q.up = p => { const f = Q.closest(p), v = Q.face(f.f).v; return norm([0, 1, 2].map(c => v.reduce((a, x, j) => a + m.nrm[3 * x + c] * f.w[j], 0))); }; d.near = c => Q.closest(c).p; return { Q, drop: d, line: drawn(d) }; };
// every open edge of a cloth hemmed
const hems = (m, o) => { const L = rims(m).filter(l => l.length > 12); return merge([m, ...L.map(l => { const h = hem(m, l, o); return h; })].map(strip)); };

// ---- the shirt ----
// (high over the middle, where it was pulled up; its sides hang back down to the hips)
export const hemY = x => 330 - 112 * smooth(62, 176, x) - 58 * smooth(-98, -158, x) + 5 * Math.sin(x * 0.045) + 3 * Math.sin(x * 0.11 + 1);
function shirtField() {
  const n = [offset(union(34, torso(), ...shoulders()), 6.5, 2)];
  for (const k of ['right', 'left']) { const S = J(k, 'shoulder'), E = J(k, 'elbow'), d = sub(E, S), P = (u, z = 0) => add(mad(S, d, u), [0, 0, z]); n.push(k === 'right' ? union(20, roundCone(P(0.02, 4), P(0.76, 3), 58, 50), roundCone(P(0.25, -8), P(0.8, -13), 51, 50)) : union(20, roundCone(P(0.0, 2), P(0.76, -2), 59, 48), roundCone(P(0.2, -16), P(0.8, -26), 51, 47))); }
  const pit = diff(24, union(24, ...n), ellipsoid([216, 446, 12], [norm([0.75, 0.66, 0]), norm([-0.66, 0.75, 0]), [0, 0, 1]], [40, 17, 46]));   // the raised arm's pit
  // (between the resting arm's sleeve and the flank there is air, or the two cloths would be one)
  const apart = diff(5, pit, ellipsoid([-137, 262, -30], null, [5.5, 92, 120]));
  return lying(displace(apart, (x, y, z) => -(3.5 * smooth(420, 340, y) + 1.3 * wv(x * 0.013, y * 0.013, z * 0.013)), 6), 34);
}
export function makeShirt(F, cell = 2.6) {
  const S = Object.fromEntries(['right', 'left'].map(k => { const a = J(k, 'shoulder'), b = J(k, 'elbow'); return [k, { a, b, d: norm(sub(b, a)), l: dist(a, b), P: u => mad(a, sub(b, a), u) }]; }));
  const ends = Object.fromEntries(['right', 'left'].map(k => [k, sleeveCut(S[k].a, S[k].b, k)])), end = (p, k, u) => ends[k](p, u);
  let m = surface(shirtField(), { box: [[-300, 180, -140], [430, 720, 160]], cell, lip: 4 });
  // roughly cut first, folded, and cut again along the true line, so that a hem follows its folds
  m = whole(cut(m, p => hemY(p[0]) - 26 - p[1])[0]); const pn = pen(m), L = pn.line;
  const f = (pts, h, w, o) => fold(L(pts), h * 1.25, w, o);
  const list = [
    // the raised arm pulls: folds fan from its pit across the chest to the ribs on the other side
    f([[190, 474], [128, 446], [62, 414], [-8, 392], [-66, 380]], 11, 13, { lean: 0.5, a: 0.10, b: 0.55 }), f([[182, 452], [128, 416], [70, 382], [14, 362], [-46, 352]], 10.5, 12, { lean: 0.55, a: 0.12, b: 0.5 }), f([[184, 428], [146, 392], [100, 360], [56, 344]], 8, 11, { lean: 0.5, a: 0.12, b: 0.45 }), f([[196, 500], [140, 484], [84, 462], [40, 448]], 8.5, 12, { lean: 0.4, b: 0.6 }), f([[182, 410], [160, 372], [136, 338], [122, 318]], 7, 10, { lean: 0.4, a: 0.15, b: 0.35 }),
    f([[214, 474, 30], [190, 440, 48], [156, 412, 66]], 5, 10, { lean: 0.5, a: 0.1, b: 0.6 }), f([[222, 440, 6], [204, 408, 24], [180, 380, 44]], 4.5, 10, { lean: 0.5, a: 0.1, b: 0.6 }),
    // the resting arm's pit: shorter, sagging
    f([[-128, 470], [-96, 436], [-74, 398], [-66, 366]], 7, 11, { lean: -0.4, b: 0.5 }), f([[-134, 450], [-114, 412], [-104, 372], [-100, 340]], 7, 10, { lean: -0.4, b: 0.4 }), f([[-126, 492], [-84, 474], [-40, 456], [-4, 446]], 5, 12, { lean: 0.3, b: 0.65 }),
    // from the resting shoulder: long soft ones towards the buttons
    f([[-134, 540], [-92, 514], [-46, 486], [-6, 468]], 8, 13, { lean: 0.3, a: 0.2, b: 0.5 }), f([[-152, 516], [-110, 482], [-62, 440], [-22, 420]], 8.5, 12, { lean: -0.3, a: 0.2, b: 0.5 }), f([[-100, 560], [-70, 536], [-40, 510]], 6, 10, { a: 0.3, b: 0.5 }),
    // ridden up: rolls lying over the hem, broken, none the whole way across
    f([[-122, 352], [-70, 362], [-14, 356], [36, 338]], 9, 9.5, { a: 0.2, b: 0.35, lean: 0.4 }), f([[-40, 338], [24, 346], [74, 326], [118, 292], [150, 262]], 9.5, 10, { a: 0.25, b: 0.2, lean: 0.5 }), f([[-112, 384], [-62, 393], [-14, 382]], 5.5, 9, { a: 0.3, b: 0.5 }), f([[58, 366], [104, 340], [150, 300], [180, 270]], 6.5, 9, { a: 0.35, b: 0.2, lean: 0.3 }),
    // along the flanks, where the cloth is pinned under the back
    f([[-158, 420, -40], [-160, 390, -70], [-168, 350, -100]], 7, 10, { b: 0.2 }), f([[-150, 380, -20], [-160, 356, -60], [-172, 330, -108]], 6, 9, { b: 0.15 }), f([[214, 420, -30], [222, 390, -70], [226, 350, -110]], 7, 10, { b: 0.2 }), f([[206, 372, -20], [214, 350, -60], [226, 326, -108]], 6, 9, { b: 0.15 }),
  ];
  // round the sleeves: from the shoulder's cap to the pit, slantwise, and one drooping at the edge
  for (const k of ['right', 'left']) { const q = S[k], s = k === 'right' ? -1 : 1, up = norm(sub([0, 0, 1], mul(q.d, q.d[2]))), out = norm(cross(q.d, up)), sd = dot(out, [s, 0, 0]) > 0 ? out : mul(out, -1), pt = (u, a, R = 62) => add(q.P(u), add(mul(up, R * Math.cos(a)), mul(sd, R * Math.sin(a)))); for (const [u0, a0, u1, a1, h, w] of [[0.16, -1.5, 0.42, 1.2, 6.5, 10], [0.30, -1.7, 0.60, 0.9, 6, 9], [0.08, -1.0, 0.18, 1.0, 5, 11], [0.44, -1.8, 0.66, -0.1, 5, 8], [0.60, 1.9, 0.36, 0.5, 5, 10]]) list.push(fold(L([0, 1, 2, 3].map(i => pt(mix(u0, u1, i / 3), mix(a0, a1, i / 3)))), h, w, { a: 0.15, b: 0.45, lean: 0.4 })); }
  // the button strip: a second layer down the middle, its edge a small step; the seams at the sleeves' heads
  const mid = y => 30 + 7 * smooth(420, 330, y) + 3 * Math.sin(y * 0.05), seam = (p, k) => { const d = end(p, k, 0.10); return bell(d / 1.8); };
  m = folded(m, list, (p, N) => { const d = p[0] - mid(p[1]); return (N[2] > 0.3 && p[1] < 440 ? 1.5 * smooth(-15.5, -13.2, d) * smooth(15.5, 13.2, d) : 0) + 0.7 * wv(p[0] * 0.035, p[1] * 0.035, p[2] * 0.035) - 1.1 * (seam(p, 'right') + seam(p, 'left')); }, p => (1 - 0.95 * bell(dist(p, [-124, 420, -14]) / 62)) * (1 - 0.5 * bell(dist(p, [206, 448, -40]) / 44)) * (p[2] > -40 ? 0.15 + 0.85 * smooth(46, 82, vneck(...p)) : 1));
  const F2 = new Float64Array(m.H);
  m.flow = F2; m = cut(m, p => hemY(p[0]) - p[1])[0]; m = cut(m, p => -vneck(...p))[0]; for (const k of ['right', 'left']) m = cut(m, p => (dot(sub(p, S[k].a), S[k].d) > 60 && (k === 'left' || p[0] < -137) ? end(p, k) : -9))[0]; delete m.flow; m = whole(m, 0.2);
  // no lower than the wool
  const cream = lin('#e6dcc6'), deep = lin('#c4b08c'), dress = o => { const line = p => Math.max(bell((p[1] - hemY(p[0]) - 13) / 0.9), ...['right', 'left'].map(k => (dist(p, S[k].P(SLEEVE[k])) < 100 ? bell((end(p, k) + 14) / 0.9) : 0))); paint(o, (p, N) => ({ col: mul(mix3(cream, deep, clamp(0.12 + 0.12 * fbm(wv2, p[0] * 0.02, p[1] * 0.02, p[2] * 0.02, 3) + 0.12 * line(p))), 1 + 0.03 * wv(p[0] * 0.3, p[1] * 0.3, p[2] * 0.3)), rough: 0.86, wet: 0.02, part: PART.shirt, grain: 1, strength: 0.8 })); return worth(strip(o), 1.5); };
  const skinned = m, body = dress(hems(m, { r: 1.7, thick: 1.5, deep: 30 })), extra = [], q = pen(skinned);
  // buttons, the lowest undone and hidden in the roll
  for (const y of [424, 384, 346]) { const p = q.drop([mid(y) + 0.5, y, 400], [0, 0, -1]), N = q.Q.up(p); extra.push(button(p, N)); }
  const soft = merge([body, ...collarFlaps(q, dress)].map(strip)); return merge([cell > 4 ? soft : thin(soft, 5650), ...extra.map(strip)]);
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
    const S0 = 0.2, m = sheet((u, v) => { const c = get(K, u), o0 = norm(get(O, u)), o = [s * o0[0], o0[1], o0[2]], w = get(W, u), t = Math.max(0, (v - S0) / (1 - S0)), in0 = clamp((S0 - v) / S0), p = [30 + s * c[0] + o[0] * w * t, c[1] + o[1] * w * t, c[2] + o[2] * w * t], f = q.Q.closest(p), up = q.Q.up(p); return add(mad(f.p, up, 1.3 + 4.2 * (1 - smooth(0, 0.55, t)) - 13 * in0 * in0), mul(o, -5.5 * smooth(0, 0.7, in0))); }, { nu: 26, nv: 11, thick: 1.6, rimRows: 3 });
    out.push(worth(dress(strip(m)), 3));
  } return out;
}

const PL_RIM = b => B.rim('skin', b);
// ---- the bare belly: under the shirt it goes on 90 mm (you look in under the hem from low down), under the shorts' band 17, and ends
export function makeBelly(F, cell = 2.2) {
  const under = (x, y) => 9 * smooth(hemY(x) - 4, hemY(x) + 20, y) + 6 * smooth(bandY(x) + 2, bandY(x) - 18, y), node = lying(displace(torso(), (x, y, z) => under(x, y) - landmarks(x, y, z), 16)); let m = surface(node, { box: [[-170, 70, -140], [230, 470, 160]], cell, lip: 3 }); m = cut(m, p => p[1] - hemY(p[0]) - 112)[0]; m = whole(cut(m, p => bandY(p[0]) - 44 - p[1])[0]);
  const nv = [30, 150], mole = [[96, 262, 1.5], [-88, 172, 1.2], [118, 188, 1.0], [-64, 316, 1.3]]; paint(m, p => { const n = Math.hypot(p[0] - nv[0], p[1] - nv[1]), v = bell((wv2(p[0] * 0.014, p[1] * 0.014, 7) - 0.05) / 0.05) * 0.5; let c = tone(p, { light: 0.55 * smooth(200, 330, p[1]), flush: 0.45 * bell(n / 11) + 0.35 * bell((p[1] - bandY(p[0]) - 6) / 5), vein: v }); for (const [x, y, r] of mole) c = mix3(c, lin('#5d3524'), 0.8 * bell(Math.hypot(p[0] - x, p[1] - y) / r) * (p[2] > 0 ? 1 : 0)); return { col: c, rough: 0.52, wet: 0.12, part: PART.skin, grain: 0, strength: 0.45 }; }); m = worth(strip(m), 1.6);
  const top = p => hemY(p[0]) - p[1], low = p => p[1] - bandY(p[0]), shaded = o => { for (let i = 0; i < count(o); i++) { const p = at(o.pos, i); o.ao[i] = hemShade(top(p)) * hemShade(low(p)); } return o; }; if (cell > 4) return { open: shaded(m) };
  // the window's edge (PL.body.rim) as 96 points, the lid as rings inside it, the skin round it as one ring: the hole and the lid
  // share their very points
  const Q = build(m), like = likeOf(m), c = Math.SQRT1_2, onSkin = (bearing, k, more = 0) => { const b = bearing * Math.PI / 180, r = PL_RIM(bearing) * k + more, e = Math.sin(b) * r, n = Math.cos(b) * r, p = [FO[0] + c * (e + n), FO[1] + c * (n - e), 300], t = Q.ray(p[0], p[1], p[2], 0, 0, -1, 1e6, false); return [p[0], p[1], 300 - t]; };
  const rings = (list, tip) => { const P = [], T = [], at0 = []; for (const [n, k, more] of list) { at0.push([P.length / 3, n]); for (let i = 0; i < n; i++) P.push(...onSkin(i / n * 360, k, more)); } for (let r = 0; r + 1 < list.length; r++) { const [a, n] = at0[r], [b, m2] = at0[r + 1]; if (n === m2) for (let i = 0; i < n; i++) { const j = (i + 1) % n; T.push(a + i, a + j, b + j, a + i, b + j, b + i); } else for (let i = 0; i < m2; i++) { const o = a + 2 * i, o1 = a + (2 * i + 1) % n, o2 = a + (2 * i + 2) % n, q = b + i, q1 = b + (i + 1) % m2; T.push(o, o1, q, o1, q1, q, o1, o2, q1); } } if (tip) { const [b, n] = at0[at0.length - 1], q = P.length / 3; P.push(...onSkin(0, 0)); for (let i = 0; i < n; i++) T.push(b + i, b + (i + 1) % n, q); } const o = mesh(P, T); o.pig = new Float32Array(count(o)); for (let i = 0; i < count(o); i++) like(o, i, at(o.pos, i)); let s = 0; for (let f = 0; f < T.length; f += 3) { const [x, y, z] = [0, 1, 2].map(q => at(o.pos, T[f + q])); s += dot(cross(sub(y, x), sub(z, x)), at(o.nrm, T[f])); } if (s < 0) for (let f = 0; f < T.length; f += 3) { const q = o.idx[f]; o.idx[f] = o.idx[f + 1]; o.idx[f + 1] = q; } return shaded(o); };
  const band = (() => {   // the wall's cut edge: a band going down from the window's rim, skin, fat, muscle
    const D = [0, 1.9, 1.9, 5, 5, 8], n = 96, P = [], T = [], N = [], C = ['#cf9672', '#c07a5e', '#e9cfa2', '#dfbd8d', '#a8483c', '#7c2c28'].map(lin);   // (three clear layers)
    for (const [j, d] of D.entries()) for (let i = 0; i < n; i++) { const p = onSkin(i / n * 360, 1), o = norm([p[0] - FO[0], p[1] - FO[1], 0]); P.push(...mad([p[0], p[1], p[2] - d], o, 0.16 * d)); N.push(-o[0] * 0.97, -o[1] * 0.97, 0.24); if (j % 2 === 0) { const a = j * n + i, b = j * n + (i + 1) % n; T.push(a, a + n, b + n, a, b + n, b); } }
    const o = mesh(P, T); o.pig = new Float32Array(count(o)).fill(0.1); for (let i = 0; i < count(o); i++) { like(o, i, at(o.pos, i)); put(o.col, i, C[Math.floor(i / n)]); put(o.nrm, i, [N[3 * i], N[3 * i + 1], N[3 * i + 2]]); o.ao[i] = [0.95, 0.9, 0.88, 0.78, 0.72, 0.5][Math.floor(i / n)]; }
    const [a, b, c1] = [0, 1, 2].map(k => at(o.pos, o.idx[k])); if (dot(cross(sub(b, a), sub(c1, a)), at(o.nrm, o.idx[0])) < 0) for (let i = 0; i < o.idx.length; i += 3) { const t = o.idx[i]; o.idx[i] = o.idx[i + 1]; o.idx[i + 1] = t; } return o; })();
  const lid = rings([[96, 1, 0], [96, 0.94, 0], [48, 0.82, 0], [48, 0.64, 0], [24, 0.42, 0], [12, 0.20, 0]], true), collar = rings([[96, 1, 0], [96, 1, 1.8]]);
  const up = ribbon(m, top, [-92, -48, -17, -3, 3, 8, 13], 64, [0, 1, 0]), dn = ribbon(m, low, [-17, -3, 4, 13, 26], 60, [0, 1, 0]), away = p => { const x = p[0] - FO[0], y = p[1] - FO[1]; return p[2] > -10 ? Math.hypot(x, y) - PL_RIM(Math.atan2(x - y, x + y) * 180 / Math.PI) : 99; };
  let mid = cut(cut(m, p => 14.8 - top(p))[0], p => 31 - low(p))[0]; mid = thin(cut(mid, p => 3.3 - away(p))[0], 1100);
  // (the hole's collar is sewn to the skin round it by the two loops nearest the window)
  let open = merge([collar, mid]); { const nc = count(collar), l = rims(open), far = q => q.reduce((s, v) => s + away(at(open.pos, v)), 0) / q.length, a = l.filter(q => q[0] < nc).sort((x, y) => far(y) - far(x))[0], b = l.filter(q => q[0] >= nc && q.length > 8).sort((x, y) => far(x) - far(y))[0]; open = sew(open, a, b, true); }
  return { open: shaded(tie(dn, tie(up, open))), lid, band };
}

// ---- the shorts ----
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
  const made = dress(hems(m, { r: 2.0, thick: 1.8, deep: 32 })), body = cell > 4 ? made : thin(made, 3450), q = pen(m), bp = q.drop([flyX(90) + 12, bandY(40) - 17, 400], [0, 0, -1]), nb = q.Q.up(bp); return merge([body, strip(button(bp, nb, '#3c3f47', '#8d9098'))]);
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
export const MK = F => ({ shirt: () => makeShirt(F), belly: () => makeBelly(F).open, lid: () => makeBelly(F).lid, band: () => makeBelly(F).band, belly0: () => makeBelly(F, 5).open, jumper0: () => makeJumper(F, 5), shorts: () => makeShorts(F), jumper: () => makeJumper(F) });
void roundBox; void compile; void FR; void POSE;
