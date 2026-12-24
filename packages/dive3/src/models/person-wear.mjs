// What the person wears, hung and not drawn: a T-shirt that has ridden up in the sleep, and shorts. Each is a cloth a little larger
// than what is under it, let down on the body (person-drape.mjs) until it rests; its folds are its own. Then what a tailor adds: a
// hem turned over and stitched, a ribbed band round the neck, a waistband with loops, a fly, pockets, seams. Millimetres of P.
import { add, sub, mul, mad, dot, cross, norm, dist, clamp, mix, smooth, bell, lin, mix3, noise3, fbm } from '../../../../tools/forms/math.mjs';
import { count, at, put, mesh, paint, normals } from '../../../../tools/forms/mesh.mjs';
import { roundCone, ellipsoid, union, diff, displace, offset, compile } from '../../../../tools/forms/field.mjs';
import { surface } from '../../../../tools/forms/nets.mjs';
import { build } from '../../../../tools/forms/bvh.mjs';
import { weld } from '../../../../tools/forms/join.mjs';
import { A, FLOOR, lying, torso, landmarks, collar, J, vneck, shoulders } from './person-body.mjs';
import { PART, armWith, neckParts, headField, sleeveCut, legCut } from './person-parts.mjs';
import { legs } from './person-pose.mjs';
import { cut, whole, merge, rims, thin } from './person-make.mjs';
import { sampled, drape, finer, evened } from './person-drape.mjs';
import { hemY, bandY, button } from './person-cloth.mjs';
import { section } from './organs-base.mjs';

const wv = noise3(71), wv2 = noise3(73), strip = m => { for (const c of ['tan', 'cut', 'uv', 'face']) delete m[c]; return m; };
// (two pieces of field side by side as one distance)
const body = F => { const a = armWith(F, 'right').node, b = armWith(F, 'left').node; return union(0, displace(lying(union(24, torso(), ...shoulders())), (x, y, z) => -landmarks(x, y, z) - collar(x, y, z), 14), neckParts()[0], a, b); };

// ---- the T-shirt ----
function teeField() {
  const n = [offset(union(34, torso(), ...shoulders()), 9, 2)];
  for (const k of ['right', 'left']) { const S = J(k, 'shoulder'), E = J(k, 'elbow'), d = sub(E, S), P = (u, z = 0) => add(mad(S, d, u), [0, 0, z]); n.push(k === 'right' ? union(20, roundCone(P(0.02, 4), P(0.76, 0), 58, 52), roundCone(P(0.25, -10), P(0.8, -14), 50, 49)) : union(20, roundCone(P(0.0, 2), P(0.76, -2), 59, 50), roundCone(P(0.2, -16), P(0.8, -24), 50, 47))); }
  const pit = diff(24, union(24, ...n), ellipsoid([216, 446, 12], [norm([0.75, 0.66, 0]), norm([-0.66, 0.75, 0]), [0, 0, 1]], [40, 17, 46]));
  // (between the resting arm's sleeve and the flank there is air)
  return lying(diff(8, pit, ellipsoid([-138, 270, -30], null, [7, 100, 130])), 34);
}
const IRON = [[-159, 389, -24, 46, 1], [12, 477, 78, 34, 0.6], [48, 480, 75, 36, 0.6]];   // where, how wide (mm), how hard
// the seam round each arm's hole, mm from it on the uncut cloth (over 0: the sleeve), and where it is one
const HOLE = { right: p => -(p[0] + 124) + 0.08 * (493 - p[1]), left: p => 0.74 * (p[0] - 195) + 0.66 * (p[1] - 508) - 0.1 * (p[2] + 40) + 24 };
const holed = p => (p[0] < 30 ? [HOLE.right(p), smooth(372, 398, p[1])] : [HOLE.left(p), smooth(150, 120, dist(p, [195, 508, -40]))]), pits = [[-104, 404, 40], [176, 432, 26]];
const BEND = 0.22, SLACK = 0.6;   // how stiff the T-shirt is; how much longer it is than the way it has to go above its hem
// a band sewn along an edge: d(p) is how far it is from it on the uncut cloth. Rows of points run along its inner line, where a soft groove lies
const sewn = (m, d, w) => { for (const e of [-2, 2.5]) { const [a, b] = cut(m, (p, i) => d(at(m.from, i)) - w - e); m = weld(merge([a, b])); } return m; };
const step = (x, w) => 1.3 * smooth(w + 2, w - 2, x) - 1.0 * bell((x - w - 1) / 3.2);
const relief = (m, h) => { const o = { ...m, pos: m.pos.slice(), nrm: m.nrm.slice() }; for (let i = 0; i < count(m); i++) put(o.pos, i, mad(at(m.pos, i), at(m.nrm, i), h(at(m.from, i), i))); return normals(o); };
// (what `turned` marked in thick, a cloth's inner side, goes into the fourth of kind: person.mjs leaves it out where one sees the figure from far off)
const dressed = (m, col, part, worth) => { paint(m, (p, N, i) => ({ col: col(p, N, i), rough: 0.9, wet: 0, part, grain: 1, strength: part === PART.shirt ? 0.3 : 0.55 })); m = strip(m); m.ao = new Float32Array(count(m)).fill(1); m.pig = new Float32Array(count(m)); for (let i = 0; i < count(m); i++) m.pig[i] = worth(m.from ? at(m.from, i) : at(m.pos, i), i) / 12; if (m.thick) for (let i = 0; i < count(m); i++) { m.kind[4 * i + 3] = m.thick[i] > 0.5 ? 255 : 0; m.thick[i] = 0; } delete m.from; delete m.fromN; return m; };
// once a cloth has been thinned, a fold's inner side can lie a hair in front of its outer one, and shows as a dark hole: it is put back behind it
const tucked = m => {
  const isIn = v => m.kind[4 * v + 3] === 255, T = []; for (let f = 0; f < m.idx.length; f += 3) if (!(isIn(m.idx[f]) || isIn(m.idx[f + 1]) || isIn(m.idx[f + 2]))) T.push(m.idx[f], m.idx[f + 1], m.idx[f + 2]);
  const Q = mesh(m.pos.slice(), T), B = build(Q), FN = []; for (let f = 0; f < T.length; f += 3) { const [a, b, c] = [0, 1, 2].map(j => at(m.pos, T[f + j])); FN.push(norm(cross(sub(b, a), sub(c, a)))); }
  const by = (p, n) => { const q = B.closest(p, 9, f => dot(FN[f], n) < -0.25); if (!q) return null; return { N: FN[q.f], s: dot(sub(p, q.p), FN[q.f]) }; };
  for (let r = 0; r < 6; r++) { let k = 0; for (let f = 0; f < m.idx.length; f += 3) {
    const v = [0, 1, 2].map(j => m.idx[f + j]); if (!v.every(isIn)) continue; const [a, b, c] = v.map(i => at(m.pos, i)), n = norm(cross(sub(b, a), sub(c, a)));
    for (const [w, near] of [[[1, 0, 0], 0.8], [[0, 1, 0], 0.8], [[0, 0, 1], 0.8], [[.5, .5, 0], 0.6], [[0, .5, .5], 0.6], [[.5, 0, .5], 0.6], [[1 / 3, 1 / 3, 1 / 3], 0.6]]) { const p = [0, 1, 2].map(j => a[j] * w[0] + b[j] * w[1] + c[j] * w[2]), h = by(p, n); if (h && h.s > -near) { k++; for (let j = 0; j < 3; j++) if (w[j]) put(m.pos, v[j], mad(at(m.pos, v[j]), h.N, -(h.s + near + 0.3))); } }
  } if (!k) break; }
  return m;
};
// the edge of a cloth turned over: d(p) how far a place of the uncut cloth is from it, r half its thickness there, deep: how far its inner side goes in (it is
// the cloth itself, set in by its thickness: it never comes through)
const turned = (m, d, { r = 1.9, thick = 2.4, deep = 44, rows = 4 }) => {
  const near = i => d(at(m.from, i)), L = rims(m).filter(l => l.length > 12 && l.reduce((s, i) => s + Math.abs(near(i)), 0) / l.length < 4), out = [];
  const lin0 = cut(m, (p, i) => near(i) - deep)[0]; for (let i = 0; i < count(lin0); i++) { const e = d(at(lin0.from, i)), N = at(lin0.nrm, i); put(lin0.pos, i, mad(at(lin0.pos, i), N, -mix(2 * r, thick, smooth(0, 14, e)))); put(lin0.nrm, i, mul(N, -1)); } for (let f = 0; f < lin0.idx.length; f += 3) { const t = lin0.idx[f]; lin0.idx[f] = lin0.idx[f + 1]; lin0.idx[f + 1] = t; } lin0.thick = new Float32Array(count(lin0)).fill(1); out.push(lin0);
  for (const l of L) {
    const n = l.length, P = l.map(i => at(m.pos, i)), N = l.map(i => at(m.nrm, i)); let e = P.map((p, i) => norm(cross(sub(P[(i + 1) % n], P[(i + n - 1) % n]), N[i]))); { const c = i => P[i]; let s = 0; const B = new Map(); for (let f = 0; f < m.idx.length; f++) B.set(m.idx[f], f - f % 3); for (let i = 0; i < n; i += 2) { const f = B.get(l[i]), g = [0, 1, 2].reduce((a, k) => add(a, mul(at(m.pos, m.idx[f + k]), 1 / 3)), [0, 0, 0]); s += dot(e[i], sub(c(i), g)); } if (s < 0) e = e.map(v => mul(v, -1)); }
    for (let q = 0; q < 6; q++) e = e.map((v, i) => norm(add(mul(v, 2), add(e[(i + 1) % n], e[(i + n - 1) % n]))));
    const pos = [], nrm = [], from = [], T = []; for (let k = 0; k <= rows; k++) { const w = k / rows * Math.PI; for (let i = 0; i < n; i++) { pos.push(...mad(mad(P[i], e[i], r * Math.sin(w)), N[i], r * (Math.cos(w) - 1))); nrm.push(...norm(add(mul(N[i], Math.cos(w)), mul(e[i], Math.sin(w))))); from.push(...at(m.from, l[i])); } }
    for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) { const a = j * n + i, b = j * n + (i + 1) % n; T.push(a, b, b + n, a, b + n, a + n); } let s = 0; for (let f = 0; f < T.length; f += 3) { const [a, b, c] = [0, 1, 2].map(k => at(pos, T[f + k])); s += dot(cross(sub(b, a), sub(c, a)), at(nrm, T[f])); } if (s < 0) for (let f = 0; f < T.length; f += 3) { const t = T[f]; T[f] = T[f + 1]; T[f + 1] = t; }
    const h = mesh(pos, T, { nrm: Float32Array.from(nrm) }); h.from = Float32Array.from(from); h.thick = Float32Array.from({ length: count(h) }, (_, i) => (i >= n * (rows - 1) ? 1 : 0)); out.push(h);
  }
  return out;
};
export function makeTee(F, cell = 7) {
  let m = teeRaw(F, cell); m.from = m.was; delete m.was; { const [o, w] = finer(strip(m), [m.from]); m = o; m.from = w; } m = evened(m, 1, 0.35);
  const S = ['right', 'left'].map(k => [k, J(k, 'shoulder'), sleeveCut(J(k, 'shoulder'), J(k, 'elbow'), k), norm(sub(J(k, 'elbow'), J(k, 'shoulder')))]);
  const low = p => p[1] - hemY(p[0]) + 9, neck = p => vneck(...p) + 8, arm = p => Math.min(...S.map(([k, a, f, d]) => (dot(sub(p, a), d) > 60 && (k === 'left' || p[0] < -137) ? 9 - f(p) : 999)));
  m = sewn(sewn(sewn(sewn(sewn(m, low, 16), neck, 17), arm, 19), HOLE.right, 0), HOLE.left, 0);
  m = relief(m, p => step(low(p), 16) + step(neck(p), 17) + step(arm(p), 19) + (([e, on]) => on * (0.9 * smooth(-1, -3, e) * smooth(-12, -6, e) - 1.2 * bell(e / 2.4)))(holed(p)) + 0.5 * wv(p[0] * 0.05, p[1] * 0.05, p[2] * 0.05));
  // (nowhere nearer to the neck than its own turned edge is thick)
  { const S2 = sampled(compile(union(0, headField().node, body(F))), [-140, 490, -135], [205, 690, 100], 3), G = [0, 0, 0]; for (let t = 0; t < 5; t++) for (let i = 0; i < count(m); i++) { const p = at(m.pos, i), d = p[1] > 494 && p[0] > -136 && p[0] < 200 && p[2] > -130 && p[2] < 96 ? S2.d(...p) - 4.6 * smooth(494, 520, p[1]) : 0; if (d < 0) { S2.g(...p, G); put(m.pos, i, mad(p, G, -d)); } } m = normals(evened(m, 1, 0.25)); }
  // (the iron: a dent as deep as it is wide is all shade, and looks like a hole)
  { const N = Array.from({ length: count(m) }, () => new Set()); for (let f = 0; f < m.idx.length; f += 3) for (let j = 0; j < 3; j++) { N[m.idx[f + j]].add(m.idx[f + (j + 1) % 3]); N[m.idx[f + (j + 1) % 3]].add(m.idx[f + j]); }
    const w = new Float32Array(count(m)); for (let i = 0; i < count(m); i++) for (const [x, y, z, r, k] of IRON) w[i] = Math.max(w[i], k * smooth(r, 0.45 * r, dist(at(m.pos, i), [x, y, z])));
    for (let t = 0; t < 26; t++) { const o = m.pos.slice(); for (let i = 0; i < count(m); i++) if (w[i] > 0) for (let c = 0; c < 3; c++) { let s = 0; for (const j of N[i]) s += o[3 * j + c]; m.pos[3 * i + c] = mix(o[3 * i + c], s / N[i].size, 0.6 * w[i]); } } m = normals(m); }
  m.thick = new Float32Array(count(m)); m = weld(merge([m, ...turned(m, low, { deep: 40 }), ...turned(m, arm, { deep: 50 }), ...turned(m, neck, { r: 1.7, deep: 24 })].map(strip)));
  const cream = lin('#d2c9b6'), warm = lin('#b3a386');
  m = dressed(m, (p, N, i) => { const w = at(m.from, i), g = Math.max(bell((low(w) - 17) / 3), bell((neck(w) - 18) / 3), bell((arm(w) - 20) / 3), 0.6 * bell((low(w) - 11.5) / 1.6), (([e, on]) => on * bell(e / 2.4))(holed(w))); return mul(mix3(cream, warm, clamp(0.16 + 0.16 * fbm(wv2, p[0] * 0.02, p[1] * 0.02, p[2] * 0.02, 3))), 1 - 0.14 * g); }, PART.shirt, w => 1.3 + 3.6 * bell((low(w) - 6) / 13) + 1.4 * bell((neck(w) - 9) / 14) + 1.2 * bell((arm(w) - 9) / 14) + (([e, on]) => 1.6 * on * bell(e / 7))(holed(w)));
  return cell > 9 ? m : tucked(thin(m, 7370));
}
export function teeRaw(F, cell = 7) {
  const S = Object.fromEntries(['right', 'left'].map(k => { const a = J(k, 'shoulder'), b = J(k, 'elbow'); return [k, { a, b, d: norm(sub(b, a)), l: dist(a, b), end: sleeveCut(a, b, k) }]; }));
  let m = surface(teeField(), { box: [[-300, 180, -140], [430, 720, 160]], cell, lip: 4 }); const sleeve = (p, k) => (dot(sub(p, S[k].a), S[k].d) > 60 && (k === 'left' || p[0] < -137) ? S[k].end(p) : -99);
  m = whole(cut(m, p => hemY(p[0]) - 9 - p[1])[0]); m = cut(m, p => -8 - vneck(...p))[0]; for (const k of ['right', 'left']) m = cut(m, p => sleeve(p, k) - 9)[0]; m = whole(m, 0.2);
  m = evened(m, 2, 0.3); const B = sampled(compile(body(F)), [-300, 200, -140], [430, 720, 160], 5);
  const arm = (p, k) => smooth(40, 110, dot(sub(p, S[k].a), S[k].d));
  return drape(m, { body: B, gap: 3, bend: BEND, thick: 1.1 * cell, floor: FLOOR + 4, more: (p, d) => {
    // round the body a little, along it more towards the hem, where it has been pushed up; the raised arm keeps its side taut
    const low = smooth(450, 372, p[1]) * smooth(-95, -25, p[2]), a = Math.max(arm(p, 'right'), arm(p, 'left')), y = d[1] * d[1], pull = smooth(60, 200, p[0]) * smooth(380, 470, p[1]) * (1 - a);
    const right = smooth(-70, -125, p[0]);   // (on the side that lies on the wool there is no room for so much of it: it would crumple)
    return 1 + mix(0.17, 0.07, right) * (1 - y) + mix(0.06, SLACK, low) * y * (1 - a) + 0.07 * a - 0.03 * pull + mix(0.20, 0.02, right) * Math.max(...pits.map(q => bell(dist(p, q) / 66))) + mix(0.08, 0.05, right) * wv(p[0] * 0.012, p[1] * 0.012, p[2] * 0.012);
  }, hold: p => { const back = p[2] < -108 && Math.abs(p[0] - 30) < 120 ? 1 : 0, h = p[1] < hemY(p[0]) + 4 ? 0.5 : 0, n = vneck(...p) < 6 ? 0.25 : 0; return back ? 1 : [Math.max(0, n), Math.max(h, n), n]; } });
}

// ---- the shorts: a band that lies on the hips all the way round, two wide legs that hang off the thighs to the wool ----
const seg2 = (x, y, a, b) => { const ux = b[0] - a[0], uy = b[1] - a[1], t = clamp(((x - a[0]) * ux + (y - a[1]) * uy) / (ux * ux + uy * uy)); return [Math.hypot(x - a[0] - t * ux, y - a[1] - t * uy), t, ((x - a[0]) * uy - (y - a[1]) * ux) / Math.hypot(ux, uy)]; };
const thighs = (L, a, b) => ['right', 'left'].flatMap(k => { const t = L[k].th, s = k === 'right' ? -1 : 1; return [roundCone(add(J(k, 'hip'), [s * 4, 6, -6]), t.P(0.72, 2), a, b), roundCone(add(t.P(0.2), [s * 6, 0, -26]), add(t.P(0.74), [s * 6, 0, -22]), a - 16, b - 10)]; });
const seat = r => [ellipsoid(A(-78, 868, -92), null, [82 + r, 78 + r, 52]), ellipsoid(A(78, 868, -92), null, [82 + r, 78 + r, 52]), ellipsoid(A(0, 846, 22), null, [40 + r, 46 + r, 36 + r])];
const lap = roundCone(A(4, 690, -10), A(5, 760, -8), 26, 14);
export const hips = (L = legs()) => lying(diff(22, union(26, offset(torso(), 1.5, 2), ...thighs(L, 86, 74), ...seat(-6)), lap));   // (what they hang on)
export function shortsRaw(F, cell = 8) {
  const L = legs(), hull = hips(L), B = sampled(compile(union(0, hull, L.right.node, L.left.node)), [-230, -330, -140], [340, 150, 150], 5);
  const cutAt = Object.fromEntries(['right', 'left'].map(k => [k, legCut(L[k].th, k)])), on = (k, p) => dist(p, L[k].th.P(clamp(dot(sub(p, L[k].th.a), L[k].th.t) / L[k].th.l))), side = p => (dot(sub(p, L.right.th.a), L.right.th.t) > 60 && on('right', p) < on('left', p) ? 'right' : 'left'), end = p => cutAt[side(p)](p);
  let m = surface(lying(diff(22, union(26, offset(torso(), 5, 2), ...thighs(L, 97, 87), ...seat(3)), lap), 34), { box: [[-230, -330, -140], [340, 130, 150]], cell, lip: 2.6 });
  m = cut(m, p => p[1] - bandY(p[0]))[0]; for (const k of ['right', 'left']) m = cut(m, p => (side(p) === k ? cutAt[k](p) - 8 : -9))[0]; m = evened(whole(m, 0.2), 2, 0.3);
  const o = drape(m, { body: B, gap: 3.2, floor: FLOOR + 4, bend: 0.45, thick: 1.1 * cell, more: (p, d) => {
    const y = d[1] * d[1], belt = smooth(60, 74, p[1]), down = smooth(40, -120, p[1]); return mix(1 + mix(0.05, 0.09, down) * (1 - y) + 0.08 * y + 0.05 * wv2(p[0] * 0.011, p[1] * 0.011, p[2] * 0.011), 0.985, belt);
  }, hold: p => (p[1] > bandY(p[0]) - 34 ? [0.05, 0.6, 0.05] : p[2] < -112 ? 0.6 : 0) });
  o.side = side; o.end = end; return o;
}
export function makeShorts(F, cell = 8) {
  const raw = shortsRaw(F, cell), { side, end } = raw; let m = raw; void side; m.from = m.was; delete m.was; delete m.side; delete m.end; { const [o, w] = finer(strip(m), [m.from]); m = o; m.from = w; } m = evened(m, 1, 0.35);
  const top = p => bandY(p[0]) - p[1], leg = p => (p[1] < -40 ? 8 - end(p) : 999), flyX = y => 30 + 3 * Math.sin(y * 0.05), J1 = y => 0.004 * Math.max(0, 14 - y) ** 2;
  // (from the pocket's mouth, over 0 on the hip's side; the edge of the fly's flap; the seam down the side)
  const pocket = p => (p[2] < -40 ? 99 : Math.min(...[-1, 1].map(s => { const [, t, o] = seg2(p[0], p[1], [30 + s * 84, 70], [30 + s * 132, -22]); return t > 0 && t < 1 ? o * s : 99; }))), fly = p => (p[2] > -20 && p[1] < 74 && p[1] > -34 ? p[0] - flyX(p[1]) - 30 + J1(p[1]) : 99), flap = p => (p[2] > -20 ? p[0] - flyX(p[1]) : 99);
  m = sewn(sewn(m, top, 36), leg, 26);
  m = relief(m, (p, i) => { const N = at(m.nrm, i), q = pocket(p), f = fly(p), x = flap(p); void N; let d = 1.8 * smooth(38, 34, top(p)) - 1.6 * bell((top(p) - 38.5) / 3) + step(leg(p), 26); if (Math.abs(q) < 40) d += 2.6 * smooth(2, -2, q) * smooth(-26, -8, q) - 3.0 * bell((q - 2.6) / 3); if (x < 90) d += (2.2 * smooth(-2, 1.5, x) * smooth(34, 28, x + J1(p[1])) - 1.4 * bell((x + 3) / 3)) * smooth(-40, -20, p[1]) * smooth(38, 42, top(p)); return d + 0.6 * wv2(p[0] * 0.05, p[1] * 0.05, p[2] * 0.05); });
  m.thick = new Float32Array(count(m)); m = weld(merge([m, ...turned(m, top, { r: 2.1, thick: 3, deep: 34 }), ...turned(m, leg, { r: 2.0, thick: 2.6, deep: 60 })].map(strip)));
  const ink = lin('#3c4d6a'), dk = lin('#2a3850'), worn = lin('#7488a8'), bow = new Float32Array(count(m)); { // how the cloth bends: rubbed pale on its ridges, dark in its folds
    const c = new Float64Array(count(m)), k = new Float64Array(count(m)); for (let f = 0; f < m.idx.length; f += 3) for (let j = 0; j < 3; j++) { const a = m.idx[f + j], b = m.idx[f + (j + 1) % 3], e = sub(at(m.pos, b), at(m.pos, a)), l = Math.hypot(...e) || 1; c[a] += dot(sub(at(m.nrm, b), at(m.nrm, a)), e) / (l * l); k[a]++; } for (let i = 0; i < bow.length; i++) bow[i] = c[i] / (k[i] || 1);
    for (let t = 0; t < 4; t++) { c.fill(0); k.fill(0); for (let f = 0; f < m.idx.length; f += 3) for (let j = 0; j < 3; j++) { const a = m.idx[f + j], b = m.idx[f + (j + 1) % 3]; c[a] += bow[b]; k[a]++; } for (let i = 0; i < bow.length; i++) bow[i] = 0.4 * bow[i] + 0.6 * c[i] / (k[i] || 1); } }   // (evened over its neighbours: a rubbed ridge is a line, not a row of dots)
  m = dressed(m, (p, N, i) => { const w = at(m.from, i), st = Math.max(bell((top(w) - 33) / 1.4), bell((leg(w) - 23) / 1.4), bell(fly(w) / 1.5) * smooth(38, 42, top(w)), bell((pocket(w) + 7) / 1.4)), g = Math.max(bell((top(w) - 38.5) / 3), bell((leg(w) - 28) / 3), bell((pocket(w) - 2.6) / 3)); return mul(mix3(mix3(ink, dk, clamp(0.35 + 0.7 * fbm(wv, p[0] * 0.018, p[1] * 0.018, p[2] * 0.018, 3))), worn, clamp(0.30 * st + 0.62 * smooth(34, 46, top(w)) * smooth(0.008, 0.075, bow[i]) * (0.7 + 0.6 * fbm(wv, p[0] * 0.05, p[1] * 0.05, p[2] * 0.05, 2)))), (1 - 0.35 * g) * (1 - 0.30 * smooth(-0.004, -0.035, bow[i]))); }, PART.shorts, w => 1 + 2.5 * bell((top(w) - 36) / 6) + 1.5 * bell(top(w) / 6) + 1.5 * bell((leg(w) - 14) / 14) + 2 * bell(pocket(w) / 6) + 2 * bell(fly(w) / 6) + bell(flap(w) / 6));
  if (cell > 9) return m; const Q = build(m), up = p => { const f = Q.closest(p), v = Q.face(f.f).v; return norm([0, 1, 2].map(c => v.reduce((a, x, j) => a + m.nrm[3 * x + c] * f.w[j], 0))); }, land = (p, d) => { const t = Q.ray(p[0], p[1], p[2], d[0], d[1], d[2], 1e6, false); return t < 1e6 ? mad(p, d, t) : Q.closest(p).p; };
  // the loops on the band, sewn down above and below it; the button
  const loops = [-150, -62, 64, 152].map(x => { const a = Math.abs(x) > 100 ? 0.62 : 0.16, dir = norm([-Math.sign(x) * Math.sin(a), 0, -Math.cos(a)]), P = [], T = [], U = [-1, -0.8, 0.8, 1], V = [0, 0.05, 0.2, 0.5, 0.8, 0.95, 1]; for (const v of V) for (const u of U) { const y = mix(bandY(30) - 45, bandY(30) - 1, v), q = land([30 + x + u * 5.2 * Math.cos(a) - dir[0] * 300, y, 10 - dir[2] * 300], dir), h = (Math.abs(u) > 0.9 ? 0.2 : 2.6) * smooth(0, 0.12, v) * smooth(1, 0.9, v) + 1.2 * Math.sin(v * Math.PI) - 0.3; P.push(...mad(q, up(q), h)); } for (let j = 0; j + 1 < V.length; j++) for (let i = 0; i < 3; i++) { const k = 4 * j + i; T.push(k, k + 1, k + 5, k, k + 5, k + 4); } const l = mesh(P, T); if (dot(at(l.nrm, 13), up(at(l.pos, 13))) < 0) { for (let f = 0; f < T.length; f += 3) { const t = l.idx[f]; l.idx[f] = l.idx[f + 1]; l.idx[f + 1] = t; } for (let i = 0; i < l.nrm.length; i++) l.nrm[i] *= -1; } return dressed(l, (p, N, i) => { const v = V[Math.floor(i / 4)], u = Math.abs(U[i % 4]); return mul(mix3(mix3(ink, dk, 0.35), worn, v < 0.1 || v > 0.9 ? 0.25 : 0), u > 0.9 ? 0.6 : 0.82); }, PART.shorts, () => 3); });
  const bp = land([flyX(90) + 10, bandY(40) - 18, 400], [0, 0, -1]); return merge([tucked(thin(m, 4480)), ...loops, button(bp, up(bp), '#4a4e58', '#9a9ca4'), shade(m)].map(strip));
}
// what one would see down inside the band, between it and the skin: more of the same cloth, in its own shade, from the cloth in under the skin, and
// no further than the belly's lining (organs-tent.mjs), or it is a black hoop to whoever is inside
const within = q => { const c = section(q[1] + 877); return (Math.abs(q[0] - 30) / c.W) ** c.n + (Math.abs(q[2] - c.z) / c.D) ** c.n < 1; };
const shade = m => {
  const n = 60, pos = [], idx = [], B = build(m), c = [30, 0, -20]; for (let i = 0; i < n; i++) { const a = i / n * 2 * Math.PI, d = [Math.cos(a), 0, Math.sin(a) * 0.8], o = [c[0], bandY(30) - 20, c[2]], t = B.ray(o[0], o[1], o[2], d[0], d[1], d[2], 1e6, false), p = mad(o, d, t < 1e6 ? t : 0), w = norm(d); let l = 34; while (l > 4 && within(mad(p, w, -l - 3))) l--; pos.push(...p, ...mad(p, w, -l)); const k = 2 * i, b = 2 * ((i + 1) % n); idx.push(k, b, k + 1, b, b + 1, k + 1); }
  let q = mesh(pos, idx), up = 0; for (let i = 0; i < count(q); i++) up += q.nrm[3 * i + 1]; if (up < 0) { for (let f = 0; f < idx.length; f += 3) [idx[f + 1], idx[f + 2]] = [idx[f + 2], idx[f + 1]]; q = mesh(pos, idx); }   // (it faces the head)
  return dressed(q, () => lin('#8ea6d2'), PART.shorts, () => 0.5);   // (paler than the cloth: hardly any light comes in there, and in its own blue it was a black wedge by the hip)
};
