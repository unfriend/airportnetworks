// What the person wears: the shirt that has ridden up, the bare belly, the shorts, the rolled jumper under the head.
// Millimetres of the body's frame P. A cloth is a field a little off the body, cut along its hems, with folds drawn from where
// it is held to where it gives, then its edges rolled.
import { add, sub, mul, mad, dot, cross, norm, dist, clamp, mix, smooth, bell, lin, mix3, noise3, fbm } from '../../../../tools/forms/math.mjs';
import { count, at, mesh, paint } from '../../../../tools/forms/mesh.mjs';
import { roundCone, ellipsoid, roundBox, custom, union, diff, displace, offset, compile } from '../../../../tools/forms/field.mjs';
import { surface } from '../../../../tools/forms/nets.mjs';
import { sheet } from '../../../../tools/forms/sheet.mjs';
import { dome } from '../../../../tools/forms/loft.mjs';
import { build } from '../../../../tools/forms/bvh.mjs';
import { A, B, FO, FLOOR, lying, torso, landmarks, shoulders, trunkD, tone, awayFrom, J, vneck } from './person-body.mjs';
import { legs } from './person-pose.mjs';
import { PART, POSE, FR, headField } from './person-parts.mjs';
import { cut, whole, hem, fold, folded, dropOn, merge, rims } from './person-make.mjs';

const wv = noise3(71), wv2 = noise3(73), strip = m => { for (const c of ['tan', 'cut', 'uv', 'face']) delete m[c]; return m; }, worth = (m, w) => { m.pig = new Float32Array(count(m)).fill(w / 12); return m; };
const seg2 = (x, y, a, b) => { const ux = b[0] - a[0], uy = b[1] - a[1], t = clamp(((x - a[0]) * ux + (y - a[1]) * uy) / (ux * ux + uy * uy)); return [Math.hypot(x - a[0] - t * ux, y - a[1] - t * uy), t, ((x - a[0]) * uy - (y - a[1]) * ux) / Math.hypot(ux, uy)]; };
// a line drawn on the cloth from points in plan [x, y] (dropped from above) or in space [x, y, z] (the nearest place), made smooth
const drawn = drop => pts => { const n = 14, P = pts, out = []; for (let i = 0; i <= n; i++) { const u = i / n * (P.length - 1), k = Math.min(P.length - 2, Math.floor(u)), t = u - k, g = j => P[clamp(j, 0, P.length - 1)], c = [0, 1, 2].map(d => { const [a, b, e, f] = [g(k - 1), g(k), g(k + 1), g(k + 2)].map(q => (q.length === 2 && d === 2 ? 400 : q[d])); return 0.5 * (2 * b + (e - a) * t + (2 * a - 5 * b + 4 * e - f) * t * t + (3 * b - a - 3 * e + f) * t * t * t); }); out.push(P[0].length === 2 ? drop(c, [0, 0, -1]) : drop.near(c)); } return out; };
const pen = m => { const Q = build(m), d = dropOn(Q); Q.up = p => { const f = Q.closest(p), v = Q.face(f.f).v; return norm([0, 1, 2].map(c => v.reduce((a, x, j) => a + m.nrm[3 * x + c] * f.w[j], 0))); }; d.near = c => Q.closest(c).p; return { Q, drop: d, line: drawn(d) }; };
// every open edge of a cloth hemmed
const hems = (m, o) => { const L = rims(m).filter(l => l.length > 12); return merge([m, ...L.map(l => { const h = hem(m, l, o); return h; })].map(strip)); };

// ---- the shirt ----
// (high over the middle, where it was pulled up; its sides hang back down to the hips)
export const hemY = x => 330 - 96 * smooth(62, 176, x) - 62 * smooth(-112, -160, x) + 5 * Math.sin(x * 0.045) + 3 * Math.sin(x * 0.11 + 1);
export const sleeveEnd = { right: 0.63, left: 0.62 };
function shirtField() {
  const n = [offset(union(34, torso(), ...shoulders()), 6.5, 2)];
  for (const k of ['right', 'left']) { const S = J(k, 'shoulder'), E = J(k, 'elbow'), d = sub(E, S), P = (u, z = 0) => add(mad(S, d, u), [0, 0, z]); n.push(k === 'right' ? union(20, roundCone(P(0.02, 4), P(0.76, 3), 60, 55), roundCone(P(0.25, -8), P(0.8, -14), 52, 54)) : union(20, roundCone(P(0.0, 2), P(0.76, -2), 61, 55), roundCone(P(0.2, -16), P(0.8, -22), 52, 52))); }
  return lying(displace(union(30, ...n), (x, y, z) => -(3.5 * smooth(420, 340, y) + 1.3 * wv(x * 0.013, y * 0.013, z * 0.013)), 6), 34);
}
export function makeShirt(F, cell = 2.6) {
  const S = Object.fromEntries(['right', 'left'].map(k => { const a = J(k, 'shoulder'), b = J(k, 'elbow'); return [k, { a, b, d: norm(sub(b, a)), l: dist(a, b), P: u => mad(a, sub(b, a), u) }]; }));
  const end = (p, k, u) => dot(sub(p, S[k].P(u)), norm(add(S[k].d, k === 'right' ? [0.10, 0, 0.10] : [0, -0.05, 0.12])));
  let m = surface(shirtField(), { box: [[-300, 270, -140], [430, 720, 160]], cell, lip: 2.6 });
  // roughly cut first, folded, and cut again along the true line, so that a hem follows its folds
  m = whole(cut(m, p => hemY(p[0]) - 26 - p[1])[0]); const pn = pen(m), L = pn.line;
  const f = (pts, h, w, o) => fold(L(pts), h * 1.25, w, o);
  const list = [
    // the raised arm pulls: folds fan from its pit across the chest to the ribs on the other side
    f([[190, 474], [128, 446], [62, 414], [-8, 392], [-66, 380]], 11, 13, { lean: 0.5, a: 0.10, b: 0.55 }), f([[182, 452], [128, 416], [70, 382], [14, 362], [-46, 352]], 10.5, 12, { lean: 0.55, a: 0.12, b: 0.5 }), f([[184, 428], [146, 392], [100, 360], [56, 344]], 8, 11, { lean: 0.5, a: 0.12, b: 0.45 }), f([[196, 500], [140, 484], [84, 462], [40, 448]], 8.5, 12, { lean: 0.4, b: 0.6 }), f([[182, 410], [160, 372], [136, 338], [122, 318]], 7, 10, { lean: 0.4, a: 0.15, b: 0.35 }),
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
  m = folded(m, list, (p, N) => { const d = p[0] - mid(p[1]); return (N[2] > 0.3 && p[1] < 440 ? 1.5 * smooth(-15.5, -13.2, d) * smooth(15.5, 13.2, d) : 0) + 0.7 * wv(p[0] * 0.035, p[1] * 0.035, p[2] * 0.035) - 1.1 * (seam(p, 'right') + seam(p, 'left')); }, p => (1 - 0.85 * bell(dist(p, [-118, 424, -10]) / 46)) * (1 - 0.35 * bell(dist(p, [196, 452, -30]) / 40)) * (p[2] > -40 ? 0.15 + 0.85 * smooth(46, 82, vneck(...p)) : 1));
  const F2 = new Float64Array(m.H);
  m.flow = F2; m = cut(m, p => hemY(p[0]) - p[1])[0]; m = cut(m, p => -vneck(...p))[0]; for (const k of ['right', 'left']) m = cut(m, p => (dot(sub(p, S[k].a), S[k].d) > 60 ? end(p, k, sleeveEnd[k]) : -9))[0]; delete m.flow; m = whole(m, 0.2);
  // no lower than the wool
  const cream = lin('#e6dcc6'), deep = lin('#c4b08c'), dress = o => { const line = p => Math.max(bell((p[1] - hemY(p[0]) - 13) / 0.9), ...['right', 'left'].map(k => (dist(p, S[k].P(sleeveEnd[k])) < 100 ? bell((end(p, k, sleeveEnd[k]) + 14) / 0.9) : 0))); paint(o, (p, N) => ({ col: mul(mix3(cream, deep, clamp(0.12 + 0.12 * fbm(wv2, p[0] * 0.02, p[1] * 0.02, p[2] * 0.02, 3) + 0.12 * line(p))), 1 + 0.03 * wv(p[0] * 0.3, p[1] * 0.3, p[2] * 0.3)), rough: 0.86, wet: 0.02, part: PART.shirt, grain: 1, strength: 0.8 })); return worth(strip(o), 1.5); };
  const skinned = m, body = dress(hems(m, { r: 1.7, thick: 1.5, deep: 30 })), extra = [], q = pen(skinned);
  // buttons, the lowest undone and hidden in the roll
  for (const y of [424, 384, 346]) { const p = q.drop([mid(y) + 0.5, y, 400], [0, 0, -1]), N = q.Q.up(p); extra.push(button(p, N)); }
  extra.push(...collarFlaps(q, dress));
  return merge([body, ...extra].map(strip));
}
function button(p, N) {
  const u = norm(cross(N, [0, 1, 0.1])), v = cross(N, u), o = mad(p, N, 0.4), n = 14, P = [], T = [], ring = [[5.4, 0], [5.6, 1.1], [5.0, 2.1], [3.9, 1.7], [0, 1.6]]; ring.forEach(([r, h]) => { for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; P.push(...add(mad(o, N, h), add(mul(u, r * Math.cos(a)), mul(v, r * Math.sin(a))))); } });
  for (let j = 0; j + 1 < ring.length; j++) for (let i = 0; i < n; i++) { const a = j * n + i, b = j * n + (i + 1) % n; T.push(a, b, b + n); if (j < ring.length - 2) T.push(a, b + n, a + n); }
  const m = mesh(P, T); if (dot(at(m.nrm, 3 * n), N) < 0) { for (let i = 0; i < T.length; i += 3) { const t = m.idx[i]; m.idx[i] = m.idx[i + 1]; m.idx[i + 1] = t; } for (let i = 0; i < m.nrm.length; i++) m.nrm[i] *= -1; }
  const pearl = lin('#8d6a45'), hole = lin('#5b4a38'); paint(m, x => { const d = sub(x, o), a = dot(d, u), b = dot(d, v), h = Math.min(...[[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([s, t]) => Math.hypot(a - 1.2 * s, b - 1.2 * t))); return { col: mix3(pearl, hole, bell(h / 0.8)), rough: 0.3, wet: 0.5, part: PART.button, grain: 0, strength: 0 }; }); return worth(m, 0.9);
}
// the open collar: a band folded outwards round the neck, its two points lying on the chest
function collarFlaps(q, dress) {
  const out = []; for (const s of [-1, 1]) {
    // along the opening: from behind the neck, round its side and down the V
    const K = [[0, 598, -84], [40, 588, -74], [62, 560, -40], [60, 528, 10], [47, 494, 40], [31, 462, 52], [15, 436, 60]], W = [38, 40, 42, 46, 50, 44, 8], O = [[0, 0.7, -0.7], [0.5, 0.6, -0.4], [1, 0.1, 0.05], [1, -0.05, 0.05], [0.92, -0.10, 0], [0.96, 0.18, 0], [0.9, 0.3, 0]];
    const get = (T, u) => { const x = u * (T.length - 1), k = Math.min(T.length - 2, Math.floor(x)), t = x - k, g = j => T[clamp(j, 0, T.length - 1)], cr = (a, b, c, d) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t); return Array.isArray(T[0]) ? T[0].map((_, i) => cr(g(k - 1)[i], g(k)[i], g(k + 1)[i], g(k + 2)[i])) : cr(g(k - 1), g(k), g(k + 1), g(k + 2)); };
    const m = sheet((u, v) => { const c = get(K, u), o = norm(get(O, u)), w = get(W, u), p = [30 + s * c[0] + s * o[0] * w * v, c[1] + o[1] * w * v, c[2] + o[2] * w * v], f = q.Q.closest(p), up = q.Q.up(p), roll = Math.sin(Math.PI * Math.min(1, v * 1.25)) * 4.5 + 6.2; return mad(f.p, up, roll * smooth(0, 0.05, u) + 1.2); }, { nu: 26, nv: 9, thick: 1.6, rimRows: 3 });
    out.push(dress(strip(m)));
  } return out;
}

// ---- the bare belly: under the shirt's hem and the shorts' band it goes on 34 mm and ends
export function makeBelly(F, cell = 2.2) {
  const under = (x, y) => 10 * smooth(hemY(x) - 3, hemY(x) + 9, y) + 6 * smooth(bandY(x) - 2, bandY(x) - 14, y), node = lying(displace(torso(), (x, y, z) => under(x, y) - landmarks(x, y, z), 16)); let m = surface(node, { box: [[-170, 70, -140], [230, 385, 160]], cell, lip: 3 }); m = cut(m, p => p[1] - hemY(p[0]) - 40)[0]; m = whole(cut(m, p => bandY(p[0]) - 44 - p[1])[0]);
  const nv = [30, 150], mole = [[96, 262, 1.5], [-88, 172, 1.2], [118, 188, 1.0], [-64, 316, 1.3]]; paint(m, p => { const n = Math.hypot(p[0] - nv[0], p[1] - nv[1]), v = bell((wv2(p[0] * 0.014, p[1] * 0.014, 7) - 0.05) / 0.05) * 0.5; let c = tone(p, { light: 0.55 * smooth(200, 330, p[1]), flush: 0.45 * bell(n / 11) + 0.35 * bell((p[1] - bandY(p[0]) - 6) / 5), vein: v }); for (const [x, y, r] of mole) c = mix3(c, lin('#5d3524'), 0.8 * bell(Math.hypot(p[0] - x, p[1] - y) / r) * (p[2] > 0 ? 1 : 0)); return { col: c, rough: 0.52, wet: 0.12, part: PART.skin, grain: 0, strength: 0.45 }; }); m = strip(m); m.pig = new Float32Array(count(m)); for (let i = 0; i < count(m); i++) { const p = at(m.pos, i), e = Math.max(bell((p[1] - hemY(p[0])) / 16), bell((p[1] - bandY(p[0])) / 16)); m.pig[i] = (1.7 + 2.6 * e) / 12; } return m;
}

// ---- the shorts ----
export const bandY = x => 108 - 4 * bell((x - 30) / 60);
export function makeShorts(F, cell = 2.7) {
  const L = legs(), H = k => J(k, 'hip'), end = { right: 0.60, left: 0.585 }, n = [offset(torso(), 6, 2)];
  for (const k of ['right', 'left']) { const t = L[k].th, s = k === 'right' ? -1 : 1; n.push(roundCone(add(H(k), [s * 4, 6, -6]), t.P(0.70, 2), 96, 84), roundCone(add(t.P(0.2), [s * 6, 0, -26]), add(t.P(0.72), [s * 6, 0, -22]), 80, 74)); }
  n.push(ellipsoid(A(-78, 868, -92), null, [82, 78, 52]), ellipsoid(A(78, 868, -92), null, [82, 78, 52]), ellipsoid(A(0, 848, 26), null, [40, 46, 38]));
  const node = lying(diff(22, union(26, ...n), roundCone(A(4, 690, -10), A(5, 760, -8), 26, 14)), 34); let m = surface(node, { box: [[-230, -330, -140], [330, 130, 150]], cell, lip: 2.6 }); m = whole(cut(m, p => p[1] - bandY(p[0]) - 14)[0]);
  const pn = pen(m), f = (pts, h, w, o) => fold(pn.line(pts), h, w, o), list = [
    f([[36, -34], [84, -14], [130, 18], [166, 46]], 9, 13, { lean: 0.4, a: 0.12, b: 0.5 }), f([[38, -52], [92, -44], [150, -22], [196, 8]], 9, 13, { lean: 0.4, a: 0.12, b: 0.5 }), f([[44, -76], [104, -84], [164, -78], [214, -52]], 8, 12, { lean: 0.4, a: 0.15, b: 0.5 }), f([[62, -120], [120, -132], [178, -126]], 6, 12, { lean: 0.4, a: 0.2, b: 0.5 }),
    f([[22, -36], [-24, -10], [-72, 22], [-108, 52]], 8.5, 13, { lean: -0.4, a: 0.12, b: 0.5 }), f([[20, -56], [-30, -46], [-84, -26], [-130, 4]], 8, 13, { lean: -0.4, a: 0.12, b: 0.55 }), f([[14, -90], [-34, -98], [-84, -88]], 6.5, 12, { lean: -0.4, a: 0.15, b: 0.55 }), f([[-140, -20], [-128, -70], [-110, -124]], 5, 13, { a: 0.3, b: 0.4 }), f([[10, -130], [-20, -170], [-60, -196]], 5, 11, { a: 0.3, b: 0.4 }), f([[90, -150], [134, -176], [190, -170]], 5.5, 11, { a: 0.3, b: 0.4 }),
    f([[-60, 84], [-52, 56], [-34, 30]], 4, 9, { a: 0.1, b: 0.6 }), f([[104, 84], [100, 56], [84, 26]], 4, 9, { a: 0.1, b: 0.6 }),
  ];
  // the band, the fly's stitched flap, the pockets' slanting mouths
  const pocket = (x, y) => Math.min(...[-1, 1].map(s => { const [d, t, o] = seg2(x, y, [30 + s * 88, 72], [30 + s * 138, -18]); return t > 0 && t < 1 ? o * s : 99; })), flyX = y => 30 + 3 * Math.sin(y * 0.05), fly = (x, y) => { const d = x - flyX(y); return smooth(-34, -14, y) * smooth(-1.6, 0.6, d) * smooth(33, 30.6, d + 0.004 * Math.max(0, 14 - y) ** 2) * smooth(75, 73, y); };
  const band = (p) => p[1] - (bandY(p[0]) - 35);
  m = folded(m, list, (p, N) => { let d = 2.0 * smooth(-1.2, 1.2, band(p)) - 1.4 * bell((band(p) + 3) / 2.6); if (N[2] > 0.15) { d += 1.6 * fly(p[0], p[1]); const q = pocket(p[0], p[1]); if (q < 90) d += 1.8 * smooth(1.5, -1.5, q) * smooth(-24, -8, q) - 2.2 * bell((q - 2) / 2.2); } return d + 0.8 * wv2(p[0] * 0.03, p[1] * 0.03, p[2] * 0.03); });
  m = cut(m, p => p[1] - bandY(p[0]))[0]; const lg = (p, k) => dot(sub(p, L[k].th.P(end[k])), norm(add(L[k].th.t, [0, 0, 0.08]))), sideOf = p => (dot(sub(p, L.right.th.a), L.right.th.t) > 60 && dist(p, L.right.th.P(clamp(dot(sub(p, L.right.th.a), L.right.th.t) / L.right.th.l))) < dist(p, L.left.th.P(clamp(dot(sub(p, L.left.th.a), L.left.th.t) / L.left.th.l))) ? 'right' : 'left');
  for (const k of ['right', 'left']) m = cut(m, p => (sideOf(p) === k ? lg(p, k) : -9))[0]; m = whole(m, 0.2);
  const ink = lin('#3a4b69'), worn = lin('#6f84a6'), dk = lin('#26324a'), dress = o => { paint(o, (p, N) => { const st = Math.max(bell((band(p) - 3.2) / 0.8), bell((p[1] - bandY(p[0]) + 3.2) / 0.8), bell((lg(p, sideOf(p)) + 17) / 0.8), N[2] > 0.15 ? bell((p[0] - flyX(p[1]) - 28 + 0.004 * Math.max(0, 14 - p[1]) ** 2) / 0.9) * smooth(-34, -14, p[1]) * smooth(75, 73, p[1]) : 0), edge = Math.max(bell((lg(p, sideOf(p)) - 0.5) / 1.5), bell((p[1] - bandY(p[0]) - 0.5) / 1.5), N[2] > 0.15 ? bell((pocket(p[0], p[1]) + 1.2) / 1.6) : 0); return { col: mix3(mix3(ink, dk, clamp(0.35 + 0.8 * fbm(wv2, p[0] * 0.018, p[1] * 0.018, p[2] * 0.018, 3))), worn, clamp(0.55 * edge + 0.42 * st + 0.10 * smooth(0.6, 1, N[2]))), rough: 0.88, wet: 0.01, part: PART.shorts, grain: 1, strength: 1 }; }); return worth(strip(o), 0.9); };
  const body = dress(hems(m, { r: 2.0, thick: 1.8, deep: 32 })), q = pen(m), bp = q.drop([flyX(90) + 12, bandY(40) - 17, 400], [0, 0, -1]), nb = q.Q.up(bp); return merge([body, strip(button(bp, nb))]);
}

// ---- the jumper: rolled up, laid under the head, pressed by it
export function makeJumper(F, cell = 2.6) {
  const hd = headField(), ax = norm([0.97, 0.24, 0]), up = [0, 0, 1], sd = cross(up, ax), o = [66, 742, -92], L = p => { const d = sub(p, o); return [dot(d, ax), dot(d, sd), dot(d, up)]; };
  const roll = custom((x, y, z) => { const [a, b, c] = L([x, y, z]), t = a / 168, w = 88 + 7 * Math.sin(a * 0.022) + 4 * wv(a * 0.02, 3, 1), h = 46 + 4 * Math.sin(a * 0.03 + 1), r = Math.hypot(b / w, c / h), ang = Math.atan2(c / h, b / w), side = (r - 1) * h * 0.86, over = Math.abs(a) - 164 - 6 * Math.sin(b * 0.06);
    // the ends show the roll's spiral as a groove; along it runs the last turn's free edge
    const sp = Math.abs(((r * 3.2 - ang / 6.2832) % 1 + 1) % 1 - 0.5) * 2, end = over + 6 * smooth(0.55, 1, sp) * smooth(1.02, 0.8, r) + 9 * Math.max(0, r - 0.62) ** 2 * 6, lap = 5 * smooth(1.18, 1.12, ang) * smooth(-0.6, 0.6, ang); void t; const s = side - lap, e = end; return Math.max(s, e) > 0 ? Math.hypot(Math.max(s, 0), Math.max(e, 0)) : Math.max(s, e); }, o, 210, 'own', 2.6);
  const press = offset(hd.cranium, 9.5, 2), hand = POSE.left.place.at, wide = displace(diff(16, roll, union(20, press, ellipsoid(add(hand, [-48, -36, 20]), [norm([-0.8, -0.6, 0]), norm([0.6, -0.8, 0]), [0, 0, 1]], [130, 60, 56]))), (x, y, z) => { const [a, b, c] = L([x, y, z]); return 2.6 * wv2(a * 0.018, b * 0.05, c * 0.05) + 1.6 * bell(((b * 0.8 + a * 0.25 + 400) % 61 - 30) / 7); }, 5);
  let m = surface(lying(wide, 22), { box: [[-150, 600, -140], [290, 880, -10]], cell, lip: 3.2 }); m = whole(m, 0.3); const must = lin('#b27d2c'), dk = lin('#7c4f17'), lt = lin('#d2a352');
  paint(m, (p, N) => { const [a, b, c] = L(p), g = Math.hypot(b / 90, c / 46), ang = Math.atan2(c / 46, b / 90), sp = Math.abs(((g * 3.2 - ang / 6.2832) % 1 + 1) % 1 - 0.5) * 2, end = Math.abs(dot(N, ax)) > 0.6 ? smooth(0.6, 1, sp) : 0; return { col: mix3(mix3(must, dk, clamp(0.25 + 0.5 * fbm(wv, p[0] * 0.03, p[1] * 0.03, p[2] * 0.03, 3) + 0.55 * end)), lt, 0.25 * smooth(0.5, 1, N[2])), rough: 0.95, wet: 0, part: PART.wool, grain: 1, strength: 0.55 }; }); return worth(strip(m), 0.5);
}
export const MK = F => ({ shirt: () => makeShirt(F), belly: () => makeBelly(F), shorts: () => makeShorts(F), jumper: () => makeJumper(F) });
void FO; void B; void trunkD; void awayFrom; void roundBox; void dome; void compile; void FR;
