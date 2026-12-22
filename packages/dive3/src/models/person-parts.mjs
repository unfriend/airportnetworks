// The person's parts, each its own painted mesh in millimetres of P; pig: how much a triangle is worth there, over 12
// (person.mjs puts them together, turns them to the story's frame and lights them).
import { hand } from '../../../../tools/forms/proofs/hand.mjs';
import { add, sub, mul, mad, dot, cross, norm, dist, clamp, mix, smooth, bell, lin, mix3, noise3, fbm, rng, TAU, D2R } from '../../../../tools/forms/math.mjs';
import { count, at, put, mesh, paint, moved, picked, normals } from '../../../../tools/forms/mesh.mjs';
import { roundCone, ellipsoid, custom, union, diff, inter, displace, offset, compile } from '../../../../tools/forms/field.mjs';
import { surface } from '../../../../tools/forms/nets.mjs';
import { sweep, loft } from '../../../../tools/forms/loft.mjs';
import { sheet } from '../../../../tools/forms/sheet.mjs';
import { build } from '../../../../tools/forms/bvh.mjs';
import { head, headFrame, browLine } from './person-head.mjs';
import { A, B, FLOOR, lying, torso, landmarks, shoulders, collar, arm, tone, J, N1, vneck } from './person-body.mjs';
import { legs, feet } from './person-pose.mjs';
import { cut, join, whole, merge, thin, ribbon, tie, hemShade } from './person-make.mjs';

export const PART = { skin: 0, nail: 1, hair: 2, frame: 3, lens: 4, shirt: 5, shorts: 6, wool: 7, button: 8 };
const worth = (m, fn) => { m.pig = new Float32Array(count(m)); for (let i = 0; i < count(m); i++) m.pig[i] = clamp(fn(at(m.pos, i), at(m.nrm, i), i) / 12); return m; };
export const FR = headFrame(A(...B.head.ears.map(v => v * 1000)), B.head.turnRight, B.head.chinDown);

// ---- hands: the kit's proof hand (tools/forms/proofs/hand.mjs), laid; its two stump cones go on into the arm's field
function layHand(F, pose, place) {
  const inc = (pose.incline === undefined ? 13 : pose.incline) * D2R, ca = Math.cos(inc), sa = Math.sin(inc), ly = p => [p[0], p[1] * ca - p[2] * sa, p[1] * sa + p[2] * ca], ground = ly([50, -21.5, 62])[1], put3 = q => add(place.at, add(mul(place.X, q[0] - 30), add(mul(place.Y, q[1]), mul(place.Z, q[2] - 90 * ca)))), P = p => { const q = ly(p); return put3([q[0], q[1] - ground, q[2]]); };
  const stump = union(13, roundCone(P([22, -0.5, 100]), P([20.5, -0.5, 172]), 16.8, 19), roundCone(P([39, -0.5, 100]), P([40.5, -0.5, 172]), 16.3, 18.5));
  return { P, stump, end: P([30, -0.5, 172]), ring: P([30, -0.5, 131]), axis: norm(sub(P([30, 0, 131]), P([30, 0, 100]))), make: () => moved(hand(F, { ...pose, open: true }), put3) };
}
export const POSE = {
  right: { pose: { incline: 11 }, k: 'right', bend: [-0.55, 0.05, -0.83], from: 0.48, place: { at: [-247, -80, FLOOR + 3], X: norm([-0.998, 0.06, 0]), Y: [0, 0, 1], Z: norm([0.06, 0.998, 0]) } },
  left: (() => { const d = norm([-0.80, -0.60, 0.05]), Y = norm([0.03, 0.10, -1]), Z = mul(d, -1), X = norm(cross(Z, Y)); return { pose: { incline: 4, cell: 1.3, seed: 11, digits: Object.fromEntries([['index', 6], ['middle', 5], ['ring', 6], ['little', 8]].map(([k, b]) => [k, { bends: [b - 14, 12, 8] }])) }, k: 'left', bend: [0.93, 0.33, -0.12], from: 0.50, place: { at: [166, 802, -74], X, Y, Z } }; })(),
};
export function armWith(F, k) {
  const q = POSE[k], h = layHand(F, q.pose, q.place), a = arm(k, h.end, h.stump, { from: q.from, bend: q.bend }); return { ...a, hand: h, k };
}
// what a triangle budget buys, part by part: the finest level is put together from these as they are (person.mjs)
export const FINE = { handR: 4850, armR: 640, handL: 1200, armL: 640, leg: 620, foot: 2560, face: 6750, neck: 600, shell: 850, jumper: 1200 };
const bare = m => { for (const c of ['uv', 'tan', 'cut', 'face']) delete m[c]; return m; };
export const SLEEVE = { right: 0.63, left: 0.62 };   // where a sleeve ends, along the upper arm
export const sleeveCut = (S, E, k) => { const d = norm(sub(E, S)), n = norm(add(d, k === 'right' ? [0.10, 0, 0.10] : [0, -0.05, 0.12])); return (p, u = SLEEVE[k]) => dot(sub(p, mad(S, sub(E, S), u)), n); };
export function makeArm(F, k, cell = 1.9) {
  const a = armWith(F, k), W = [a.up.P(POSE[k].from), a.E, a.wrist], lo = [0, 1, 2].map(c => Math.min(...W.map(p => p[c])) - 64), hi = [0, 1, 2].map(c => Math.max(...W.map(p => p[c])) + 64), fine = cell < 3; lo[2] = FLOOR - 4;
  const m = whole(cut(surface(a.node, { box: [lo, hi], cell, lip: 3 }), p => (dist(p, a.hand.ring) < 90 ? 5 - dot(sub(p, a.hand.ring), a.hand.axis) : -9))[0]), hem = sleeveCut(J(k, 'shoulder'), J(k, 'elbow'), k);   // (kept: beyond the ring, up the arm)
  const crease = mix3(a.up.P(1), a.lo.P(0), 0.5), vein = noise3(61); paint(m, p => { const el = bell(dist(p, a.up.P(1, 34)) / 34), v = 0.5 * bell((vein(p[0] * 0.012, p[1] * 0.012, p[2] * 0.012) - 0.1) / 0.09); return { col: tone(p, { flush: 0.75 * el, vein: v * 0.6, light: 0.45 * bell(dist(p, crease) / 50), sunned: smooth(0.1, 0.5, dist(p, a.up.P(1)) / 100) }), rough: 0.52, wet: 0.12, part: PART.skin, grain: 0, strength: 0.45 }; });
  bare(m); worth(m, p => 1 + 1.6 * bell(dist(p, a.lo.P(1)) / 40)); const H = bare(a.hand.make()), nail = v => H.kind[4 * v] === PART.nail; worth(H, (p, N, i) => (nail(i) ? 2.2 : 1 + 0.8 * bell((dot(sub(p, a.hand.ring), a.hand.axis) + 110) / 60)));
  for (let i = 0; i < count(H); i++) if (nail(i)) { put(H.col, i, mix3(at(H.col, i), lin('#e6b496'), 0.45)); H.rough[i] = 0.34; H.kind[4 * i + 1] = 62; }
  if (k === 'left') for (let i = 0; i < count(H); i++) if (!nail(i)) put(H.col, i, mix3(at(H.col, i), lin('#e6bfa2'), 0.82));   // (a palm in the shade: red on red shade is a dark lump)
  if (!fine) return join(m, H, a.hand.ring);
  // the skin at the sleeve's edge in rows of its own, the rest thinned
  const R = ribbon(m, hem, [-30, -12, -3, 3, 9, 18, 30], 30, a.up.t), rest = thin(cut(m, p => 35 - hem(p))[0], k === 'right' ? FINE.armR : FINE.armL);
  return shaded(join(tie(R, rest), thin(H, k === 'right' ? FINE.handR : FINE.handL), a.hand.ring), hem);
}
// the shade a cloth's edge throws, kept in ao until the light multiplies it in (person.mjs)
const shaded = (m, d) => { for (let i = 0; i < count(m); i++) m.ao[i] = hemShade(d(at(m.pos, i))); return m; };

// ---- legs and feet
const plane3 = (o, n) => p => dot(sub(p, o), n);
export const LEGEND = { right: 0.60, left: 0.585 };   // where the shorts' legs end, along the thigh
export const legCut = (th, k) => p => dot(sub(p, th.P(LEGEND[k])), norm(add(th.t, [0, 0, 0.08])));
export function makeLeg(F, k, cell = 3.0, fine = 1.3) {
  const L = legs()[k], ft = feet({ right: L, left: L })[k], node = lying(union(12, L.node, ft.node)), cutAt = L.sh.P(0.70), ax = L.sh.t, W = [L.th.P(0.4), L.K, L.N], good = cell < 5, hem = legCut(L.th, k);
  const lo = [0, 1, 2].map(c => Math.min(...W.map(p => p[c])) - 90), hi = [0, 1, 2].map(c => Math.max(...W.map(p => p[c])) + 90); lo[2] = FLOOR - 4;
  let a = whole(cut(surface(lying(L.node), { box: [lo, hi], cell, lip: 2.5 }), plane3(mad(cutAt, ax, -2), ax))[0]); const tip = ft.P(262, 10, 0), Q = [cutAt, tip, ft.P(0, 0, 0), ft.P(262, 0, 50), ft.P(230, 0, -55)], b0 = [0, 1, 2].map(c => Math.min(...Q.map(p => p[c])) - 42), b1 = [0, 1, 2].map(c => Math.max(...Q.map(p => p[c])) + 42); b0[2] = FLOOR - 4;
  let b = whole(cut(surface(node, { box: [b0, b1], cell: fine, project: 1, lip: 3 }), p => -dot(sub(p, mad(cutAt, ax, 2)), ax))[0]);
  const kn = L.th.P(0.985, 58), tw = ft.nails.map(n => mix3(n.p1, n.p2, 0.35)), sole = lin('#dba78c'); for (const m of [a, b]) {
    paint(m, (p, N) => { const [X, Y, Z] = ft.L(p), low = m === b ? smooth(12, 2, Y) : 0, flush = 0.95 * bell(dist(p, kn) / 34) + (m === b ? 0.8 * bell(Math.hypot(X - 4, Y - 22, Z) / 30) + 0.5 * bell(dist(p, ft.P(196, 6, 28)) / 24) + 0.45 * Math.max(...tw.map(t => bell(dist(p, t) / 9))) + 0.35 * bell(dist(p, ft.P(62, 85, 30)) / 14) + 0.35 * bell(dist(p, ft.P(50, 72, -30)) / 14) : 0); const v = m === b ? bell((Z - 14 - 9 * Math.sin(X / 26)) / 3.2) * smooth(80, 110, X) * smooth(186, 160, X) * smooth(20, 34, Y) : 0; return { col: mix3(tone(p, { flush: Math.min(1, flush), vein: v, sunned: smooth(0, 120, hem(p)) * (1 - low) }), sole, 0.6 * low), rough: mix(0.52, 0.62, low), wet: 0.12, part: PART.skin, grain: 0, strength: 0.45 }; });
    bare(m); worth(m, p => { if (m === a) return 1 + 0.6 * bell(dist(p, kn) / 60); const [X] = ft.L(p); return mix(1.1, 2.6, smooth(170, 205, X)); });
  }
  const nails = good ? ft.nails.map(n => toenail(ft, n, build(b))) : [];
  if (!good) return merge([join(a, b, cutAt)]);
  const R = ribbon(a, hem, [-30, -12, -3, 3, 9, 18, 30], 38, L.th.t); a = thin(cut(a, p => 36 - hem(p))[0], FINE.leg); b = thin(b, FINE.foot);
  return merge([shaded(join(tie(R, a), b, cutAt), hem), ...nails]);
}
// a nail: a plate laid on the toe's own skin (B), 0.5 mm proud, its rim running down into the flesh; its free edge ends at the tip
function toenail(ft, n, B) {
  const t = norm(sub(n.p2, n.p1)), u0 = sub(ft.P(0, 1, 0), ft.P(0, 0, 0)), u = norm(mad(u0, t, -dot(u0, t))), s = cross(t, u), r = n.r[2], w = n.big ? 0.84 : 0.76, nu = n.big ? 8 : 6, nv = n.big ? 6 : 5, z0 = -0.50 * r, z1 = (n.big ? 0.80 : 0.72) * r, pos = [], T = [], uv = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const x = i / nu * 2 - 1, y = j / nv, rimd = i === 0 || i === nu || j === 0 || j === nv, a = x * w * (1 - 0.16 * Math.abs(2 * y - 1) ** 3), z = mix(z0, z1, y) - (0.16 * r * x * x) * (y > 0.5 ? 1 : -1) * Math.abs(2 * y - 1);
    const o = mad(n.p2, t, z), d = add(mul(u, Math.cos(a)), mul(s, Math.sin(a))), q = mad(o, d, r * (n.big ? 2.0 : 1.45)), h = B.ray(q[0], q[1], q[2], -d[0], -d[1], -d[2], r * 3, false), skin = mad(q, d, -h), p = h < r * 3 && Math.hypot(...sub(skin, mad(o, d, r))) < 0.45 * r ? skin : B.closest(mad(o, d, 0.85 * r)).p; pos.push(...mad(p, d, rimd ? -0.9 : 0.55 + 0.35 * (n.big ? 1 : 0.6) * (1 - x * x))); uv.push(i / nu, y);
  }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1; T.push(a, b, c + 1, a, c + 1, c); }
  const m = mesh(pos, T); if (dot(at(m.nrm, Math.floor(nv / 2) * (nu + 1) + (nu >> 1)), u) < 0) { for (let i = 0; i < m.idx.length; i += 3) { const q = m.idx[i]; m.idx[i] = m.idx[i + 1]; m.idx[i + 1] = q; } for (let i = 0; i < m.nrm.length; i++) m.nrm[i] *= -1; }
  paint(m, (p, N, i) => { const x = uv[2 * i] * 2 - 1, y = uv[2 * i + 1]; return { col: mix3(mix3(lin('#d9a288'), lin('#e2b7a0'), 0.6 * smooth(0.36, 0.2, y + 0.1 * x * x)), lin('#dfc0a6'), smooth(0.82, 0.90, y + 0.02 * x * x)), rough: 0.46, wet: 0.12, part: PART.nail, grain: 0, strength: 0 }; }); return worth(bare(m), () => 1.6);
}

// ---- the head's skin with the neck and the open collar's chest
export const chest = () => displace(union(24, torso(), ...shoulders()), (x, y, z) => -landmarks(x, y, z) - collar(x, y, z), 14);
export function neckParts() {
  const { H } = FR, notch = A(0, 1392, 40), T = [roundCone(H([0, -38, -22]), A(0, 1470, -52), 50, 55), roundCone(A(0, 1470, -52), A(0, 1440, -48), 55, 60)];
  const cords = [1, -1].map(s => roundCone(H([s * 55, -26, -20]), add(notch, [s * 14, 4, -10]), 11.5, 8.5)), throat = [roundCone(H([0, -92, 34]), add(notch, [0, 10, -10]), 21, 15), ellipsoid(mix3(H([0, -100, 30]), notch, 0.35), [FR.l, FR.c, FR.f], [10, 13, 10])];
  // (what fills the hollow between the jaw's corner, the neck's cord and the ear: without it a hole as deep as a thumb opens there)
  const fill = [1, -1].map(s => roundCone(H([s * 38, -50, -7]), H([s * 33, -112, -8]), 20, 23));
  return [union(24, union(30, ...T, ...throat, ...fill), ...cords), chest()];
}
export function headField() { return head(FR, neckParts()); }
export function makeHead(F, cell = 1.08) {
  const hd = headField(), hair = hairline(hd), lid = p => { const [x, y, z] = FR.L(p); return y > -70 && hair.inside(p) ? hair.above(x, y, z) - 14 : -5; }, neck = lying(hd.node);
  // the ring: across the neck, low behind and under the chin in front
  const o = FR.H([0, -117, 10]), ax = norm(add(FR.c, mul(FR.f, 0.12))), g = p => dot(sub(p, o), ax);
  const up = whole(cut(cut(surface(lying(hd.node), { box: [[-90, 525, -140], [170, 860, 190]], cell, project: 1, lip: 2.6, skip: (c, h) => g(c) < -h - 4 || lid(c) > 3 * h + 6 }), lid)[0], p => 1.5 - g(p))[0], 0.5);
  let low = whole(cut(cut(surface(neck, { box: [[-120, 380, -140], [180, 680, 130]], cell: 2.8, project: 1, lip: 3 }), p => 1.5 + g(p))[0], p => 415 - p[1] + 0.12 * Math.abs(p[0] - 30))[0], 0.5); low = whole(cut(low, p => Math.hypot((p[0] - 30) / 1.0, (p[1] - 545)) - 128)[0], 0.5);
  // (under the cloth the skin draws in, or it would show through a fold)
  low = whole(cut(low, p => vneck(...p) - 34)[0], 0.5); for (let i = 0; i < count(low); i++) { const p = at(low.pos, i), k = smooth(3, 16, vneck(...p)) * smooth(565, 545, p[1]); if (k) put(low.pos, i, mad(p, at(low.nrm, i), -7 * k)); }
    const dress = m => { paint(m, p => { const r = hd.paint(p), q = FR.L(p), nk = smooth(-88, -112, q[1]) * smooth(60, 30, q[2]) + smooth(560, 540, p[1]); const c = nk > 0 ? mix3(r.col, tone(p, { flush: 0.25 * bell((p[1] - 500) / 50), light: 0.2 }), clamp(nk)) : r.col; const under = hair.inside(p) ? smooth(-5, 7, hair.above(...q)) : 0; return { col: mix3(c, lin('#3a261b'), 0.85 * under), rough: r.rough, wet: r.wet * (1 - under), part: PART.skin, grain: 0, strength: 0.45 }; });
    worth(m, p => { const r = hd.paint(p); return p[1] < 560 ? 0.6 : r.keep; }); for (let i = 0; i < count(m); i++) { const p = at(m.pos, i), v = vneck(...p); m.ao[i] = 1 - 0.42 * Math.exp(-Math.max(0, -v) / 9) * smooth(604, 574, p[1]) - 0.25 * smooth(0, 14, v) * smooth(604, 574, p[1]); } return bare(m); };
  if (cell > 2) return join(dress(up), dress(low), o); return join(thin(dress(up), FINE.face), thin(dress(low), FINE.neck), o);
}

// ---- the hair: where it begins, which way it falls, a dark under-shell, and locks laid along it
export function hairline(hd) {
  const K = [[0, 74], [0.30, 73], [0.52, 64], [0.74, 47], [0.95, 28], [1.10, 12], [1.20, 6], [1.31, 24], [1.42, 41], [1.74, 43], [1.95, 28], [2.10, 0], [2.28, -36], [2.6, -62], [Math.PI, -68]], rag = noise3(53), rag2 = noise3(57);
  const at0 = f => { const a = Math.min(Math.PI, Math.abs(f)); let i = 1; while (a > K[i][0]) i++; const t = (a - K[i - 1][0]) / (K[i][0] - K[i - 1][0]); return mix(K[i - 1][1], K[i][1], t * t * (3 - 2 * t)); };
  const above = (x, y, z) => { const f = Math.atan2(x, z); return y - at0(f) - (x > 0 && Math.abs(f) < 0.6 ? 3 : 0) - 2.2 * rag(x * 0.18, y * 0.18, z * 0.18) - 3.2 * rag2(x * 0.055, y * 0.055, z * 0.055); };
  return { above, at0, inside: p => { const q = FR.L(p); return Math.hypot(q[0], q[2] + 8) > 20 || q[1] > 60; } };
}
export function makeHair(F, { cell = 2.0, locks = 180 } = {}) {
  const hd = headField(), hl = hairline(hd), cr = hd.cranium, { H, L, D } = FR, whorl = [16, 96, -62], C0 = [0, 30, -9], fz = hd.cranF, nz = noise3(31), n2 = noise3(77), r = rng(20261222);
  // away from the whorl; over the forehead swept to the right of a parting; down the sides and the back; with the ground's pull; and
  // in waves, the same for neighbours, so that the hair lies in masses
  const g = norm([dot([0, 0, -1], FR.l), dot([0, 0, -1], FR.c), dot([0, 0, -1], FR.f)]);
  const flow = q => { const n = norm(sub(q, C0)), d = sub(q, whorl), tan = v => mad(v, n, -dot(v, n)), top = smooth(28, 78, q[1]) * smooth(-30, 40, q[2]), part = smooth(18, 27, q[0]) * 2 - 1; let v = mul(norm(tan(d)), 1.0); v = add(v, mul(tan([-part * 1.35, 0, 0.25]), -top)); v = add(add(v, mul(tan([0, -1, -0.10]), 1.1 * smooth(62, 18, q[1]) * (1 - 0.8 * smooth(24, 58, q[2])))), mul(tan([-part, 0.12, 0]), 2.0 * smooth(24, 58, q[2]) * smooth(20, 40, q[1]))); v = add(v, mul(tan(g), 0.45)); v = norm(v); const w = 0.45 * nz(q[0] * 0.028, q[1] * 0.028, q[2] * 0.028) + 0.62 * Math.sin(0.105 * (dot(q, [0.3, -0.9, 0.3]) + 0.5 * q[0]) + 2.6 * n2(q[0] * 0.02, q[1] * 0.02, q[2] * 0.02)); return norm(add(v, mul(cross(n, v), w))); };
  const partAt = q => bell((q[0] - 22.5) / 3.6) * smooth(66, 82, q[1]) * smooth(-34, -10, q[2]);   // the parting: a shallow furrow
  const thick = (x, y, z) => { const q = L([x, y, z]), h = hl.above(...q); return 1.4 + 7.4 * smooth(-1, 24, h) - 4.4 * partAt(q); };
  const line = custom((x, y, z) => { const q = L([x, y, z]), R = Math.hypot(q[0], q[2] + 8); return mix(-40, -hl.above(...q) / 2.2, smooth(18, 34, R)); }, FR.O, 1e9, 'hair', 2.5);
  const ears = hd.ears.map(e => ellipsoid(add(e.o, add(mul(e.eu, 5), add(mul(e.eb, 15), mul(e.en, 8)))), [e.eu, e.eb, e.en], [40, 25, 22])), inEar = p => hd.ears.some(e => { const [u, v, n] = e.L(p); return Math.hypot((u - 5) / 39, (v - 13) / 25) < 1 && n > -14; });
  // the shell carries the masses: broad waved clumps, sharp furrows between them
  const strand = (x, y, z) => { const q = L([x, y, z]), f = flow(q), n = norm(sub(q, C0)), s = cross(f, n), a = dot(q, s) * 0.085, b = dot(q, f) * 0.012, c = Math.abs(nz(a, b, 3)), e = Math.abs(nz(a * 2.7, b * 2, 9)); return (1.5 * (Math.exp(-c * 7) - 0.35) + 0.5 * Math.exp(-e * 8)) * smooth(0, 14, hl.above(...q)); };
  const shellF = diff(5, inter(3, displace(offset(cr, thick, 7), strand, 3.6), line), union(0, ears));
  let shell = surface(shellF, { box: [[-140, 600, -140], [230, 870, 190]], cell, lip: 3.2 }); shell = whole(cut(shell, p => (fz(...p) < 0.9 ? 1 : -1))[0], 0.3); shell = whole(cut(shell, p => { const q = L(p); return Math.hypot(q[0], q[2] + 8) > 34 ? -4 - hl.above(...q) : -9; })[0], 0.3);   // (its inner side is never seen)
  const base = lin('#20120b'), warm = lin('#4a3020'), sk = compile(shellF), skin = compile(hd.node); paint(shell, p => { const q = L(p), k = clamp(strand(...p) / 2.0, -0.6, 1); return { col: mul(mix3(warm, base, clamp(0.62 + 0.45 * k)), 0.72 - 0.15 * partAt(q)), rough: 0.55, wet: 0.08, part: PART.hair, grain: 0, strength: 0 }; }); worth(shell, () => 0.35); shell = thin(shell, FINE.shell);
  // the locks: broad strips lying almost flat, their edges in the shell, a rounded back, a tip that is drawn in
  const pos = [], nrm = [], col = [], tan = [], T = [], near = (...q) => Math.min(sk(...q), skin(...q)), drop = (p0, up) => { let p = p0; for (let i = 0; i < 5; i++) { const d = near(...p), e = 0.8, G = norm([0, 1, 2].map(k => { const a = p.slice(), b = p.slice(); a[k] += e; b[k] -= e; return near(...a) - near(...b); })); p = mad(p, G, clamp(up - d, -6, 6)); if (i === 4) return [p, G]; } };
  const lock = (q0, len, wide, up, tint, fine) => {
    const rows = 6, path = [q0], n = 20; let q = q0; for (let i = 0; i < n; i++) { q = add(q, mul(flow(q), len / n)); const o = sub(q, C0), R = Math.hypot(...o); q = add(C0, mul(o, (Math.hypot(...sub(q0, C0)) * 0.35 + R * 0.65) / R)); if (inEar(H(q)) || (q[2] > 0 && hl.above(...q) < (Math.abs(q[0]) > 46 ? -5 : -11)) || (q[2] <= 0 && hl.above(...q) < -9)) break; path.push(q); } if (path.length < 9) return false;
    const b0 = pos.length / 3, m = path.length - 1, U = [0, 0.18, 0.40, 0.63, 0.84, 1], pts = U.map(u => drop(H(path[Math.round(u * m)]), u === 1 ? 0.15 : up * (0.25 + 0.75 * Math.sin(Math.PI * clamp(0.12 + 0.80 * u)))));
    for (let q = 0; q < 2; q++) for (let j = 1; j < rows - 1; j++) pts[j][1] = norm(add(mul(pts[j][1], 2), add(pts[j - 1][1], pts[j + 1][1])));
    pts.forEach(([p, G], j) => {
      const u = U[j], a = pts[Math.max(0, j - 1)][0], b = pts[Math.min(rows - 1, j + 1)][0], t = norm(sub(b, a)), s = norm(cross(G, t)), w = wide * 0.5 * [0.62, 0.95, 1, 0.80, 0.46, 0.05][j], c = mul(mix3(base, warm, clamp(0.30 + 0.60 * tint * (0.5 + 0.6 * u) + 0.12 * nz(p[0] * 0.05, p[1] * 0.05, p[2] * 0.05))), 0.85 + 0.35 * tint), put1 = (P, N) => { pos.push(...P); nrm.push(...norm(N)); tan.push(...t); };
      const side = k => { const e = drop(mad(p, s, k * w), fine ? 0.1 : 0.0)[0], v = sub(e, p); return norm(add(mul(G, 0.86), add(mul(s, k * 0.50), mul(v, 0)))).concat(e); }, l = side(-1), o = side(1);
      put1(l.slice(3), l.slice(0, 3)); put1(p, G); put1(o.slice(3), o.slice(0, 3)); col.push(...mul(c, 0.74), ...mul(c, 1.06), ...mul(c, 0.80));
    });
    for (let j = 0; j < rows - 1; j++) { const a = b0 + 3 * j; for (const k of [0, 1]) T.push(a + k, a + k + 1, a + k + 4, a + k, a + k + 4, a + k + 3); } return true;
  };
  // roots: a ring about the whorl, then spread evenly over the scalp, those near its edge finer, so that the hairline ends in points
  const onto = d => { let lo = 40, hi = 130; for (let k = 0; k < 16; k++) { const md = (lo + hi) / 2; if (fz(...H(add(C0, mul(d, md)))) < 0) lo = md; else hi = md; } return add(C0, mul(d, lo)); }, R0 = []; let tries = 0, made = 0;
  { const w = norm(sub(whorl, C0)), a = norm(cross(w, [0, 1, 0.2])), b = cross(w, a); for (let i = 0; i < 10; i++) { const t = (i + 0.3 * r()) / 10 * TAU, q = onto(norm(add(w, add(mul(a, 0.09 * Math.cos(t)), mul(b, 0.09 * Math.sin(t)))))); if (lock(q, mix(48, 62, r()), mix(12, 16, r()), 2.0, r(), false)) { R0.push(q); made++; } } }
  for (const [x, o] of [[17.5, 0], [27.5, 5]]) for (let z = 58 - o; z > -44; z -= 11.5) { const q = onto(norm([x, 78, z + 9])); if (hl.above(...q) > 2 && lock(q, mix(50, 70, r()), mix(14, 18, r()), 1.8, r(), false)) { R0.push(q); made++; } }   // both sides of the parting
  for (; made < locks && tries < 6000; tries++) {
    const u = 1 - 2 * r(), a = TAU * r(), q = onto([Math.sqrt(1 - u * u) * Math.cos(a), u, Math.sqrt(1 - u * u) * Math.sin(a)]), h = hl.above(...q); if (h < 2.5 || inEar(H(q))) continue; if (dot(D(norm(sub(q, C0))), [0, 0, -1]) > 0.72 && r() < 0.8) continue;   // (few under the head)
    const edge = 1 - smooth(5, 24, h), front = edge * smooth(20, 50, q[2]); if (R0.some(e => dist(e, q) < mix(18.6, 12.2, edge))) continue;
    if (!lock(q, mix(mix(54, 78, r()), mix(24, 34, r()), Math.max(edge, front)), mix(mix(20, 27, r()), mix(11, 15, r()), edge), mix(mix(1.7, 2.7, r()), 1.2, edge), r(), edge > 0.5)) continue; R0.push(q); made++;
  }
  const m = mesh(pos, T, { nrm, col, tan }); { const p = [0, 1, 2].map(k => at(m.pos, T[k])), N = cross(sub(p[1], p[0]), sub(p[2], p[0])); if (dot(N, at(m.nrm, T[1])) < 0) for (let i = 0; i < m.idx.length; i += 3) { const t = m.idx[i]; m.idx[i] = m.idx[i + 1]; m.idx[i + 1] = t; } }
  paint(m, () => ({ rough: 0.52, wet: 0.09, part: PART.hair, grain: 0, strength: 0 })); worth(m, (p, N, i) => (Math.floor(i / 18) % 3 ? 3 : 3.8)); m.locks = made; return { shell: bare(shell), locks: bare(m) };
}
// the brows: short flat hairs lying outwards along each brow, over its darker ground (person-head.mjs)
export function makeBrows() {
  const hd = headField(), f = compile(hd.node), r = rng(77), { H, D } = FR, pos = [], T = [], col = [], c0 = lin('#4a2f1e');
  const drop = (p, up) => { let q = p; const n = FR.f; for (let i = 0; i < 6; i++) q = mad(q, n, up - f(...q)); return q; };
  for (const s of [1, -1]) for (let i = 0; i < 46; i++) {
    const u = (i + r()) / 46, [x, y] = browLine(u, s), w = 3.2 * (1 - 0.75 * u * u), e = (r() * 2 - 1), a = [x, y + e * w * 0.8, 96], rise = mix(1.0, -0.55, u) - 0.5 * e, l = mix(6.5, 8.5, r()) * (1 - 0.25 * u), d = norm([s * 1, rise, 0]), p0 = drop(H(a), 0.15), p1 = drop(H(add(a, mul(d, l * 0.5))), 0.9), p2 = drop(H(add(a, mul(d, l))), 0.35), t = norm(cross(D(d), FR.f)), q = pos.length / 3;
    for (const [p, k] of [[p0, 0.4], [p1, 0.62]]) pos.push(...mad(p, t, k), ...mad(p, t, -k)); pos.push(...p2); T.push(q, q + 2, q + 1, q + 1, q + 2, q + 3, q + 2, q + 4, q + 3); const k = 0.75 + 0.6 * r(); for (let j = 0; j < 5; j++) col.push(...mul(c0, k));
  }
  const m = mesh(pos, T, { col }); for (let f0 = 0; f0 < T.length; f0 += 3) { const [a, b, c] = [0, 1, 2].map(k => at(m.pos, m.idx[f0 + k])); if (dot(cross(sub(b, a), sub(c, a)), FR.f) < 0) { const t = m.idx[f0]; m.idx[f0] = m.idx[f0 + 1]; m.idx[f0 + 1] = t; } } for (let i = 0; i < count(m); i++) put(m.nrm, i, norm(add(FR.f, mul(D([Math.sign(FR.L(at(m.pos, i))[0]), 0, 0]), 0.35))));
  paint(m, () => ({ rough: 0.7, wet: 0.03, part: PART.hair, grain: 0, strength: 0 })); return worth(bare(m), () => 2.4);
}

// ---- the sunglasses, in the head's frame, then in P
export function makeGlasses(F) {
  const { H, D } = FR, out = [], wrap = (x, y) => 98.5 - x * x / 176 - 0.10 * (y - 6), mid = s => [s * 32, 5.5], black = lin('#17120f'), amber = lin('#5a3115'), cr = headField().cranF;
  const outline = (s, a, k = 1) => { const c = Math.cos(a), si = Math.sin(a), e = 2 / 2.55, x = 25.0 * Math.sign(c) * Math.abs(c) ** e, y = 20.5 * Math.sign(si) * Math.abs(si) ** e * (1 - 0.10 * c), m = mid(s); return [m[0] + s * x * k, m[1] + (y + 1.6 * Math.max(0, c) * (si > 0 ? 1 : 0)) * k]; };
  const at3 = (x, y, up = 0) => H([x, y, wrap(x, y) + up]), nAt = (x, y) => D(norm([x / 88, 0.10, 1])), turned = m => { for (let i = 0; i < m.idx.length; i += 3) { const t = m.idx[i]; m.idx[i] = m.idx[i + 1]; m.idx[i + 1] = t; } for (let i = 0; i < m.nrm.length; i++) m.nrm[i] *= -1; return m; };
  for (const s of [1, -1]) {
    const n = 44, ring = Array.from({ length: n }, (_, i) => outline(s, i / n * TAU)), pts = ring.map(q => at3(...q));
    out.push([rim(pts, ring.map(q => nAt(...q)), 2.0, 2.2, 5), 'frame']);
    const plate = (rows, up) => { const m = loft({ rows, sides: n, at: (t, a) => { const [x, y] = outline(s, a, t * 0.985), q = mid(s), d = (x - q[0]) ** 2 + (y - q[1]) ** 2; return at3(x, y, up - d / 420); } }); for (let i = 0; i < count(m); i++) { const [x, y] = FR.L(at(m.pos, i)), q = mid(s); put(m.nrm, i, D(norm([x / 88 + (x - q[0]) / 210, 0.10 + (y - q[1]) / 210, 1]))); } const v = [0, 1, 2].map(k => at(m.pos, m.idx[k + 3 * n])); if (dot(cross(sub(v[1], v[0]), sub(v[2], v[0])), FR.f) < 0) for (let i = 0; i < m.idx.length; i += 3) { const t = m.idx[i]; m.idx[i] = m.idx[i + 1]; m.idx[i + 1] = t; } return m; };
    out.push([plate([0, 0.55, 1], 1.1), 'lens'], [turned(plate([0, 1], -0.7)), 'lens']);
    // an arm: from the hinge along the temple, over the ear's root, down behind the ear
    const off = (y, z, d) => { let x = s * 70; for (let i = 0; i < 12; i++) x += s * (d - cr(...H([x, y, z]))); return [x, y, z]; }, hx = s * 59.5, e = (s > 0 ? 1 : 0), tp = [[hx - s * 1, 17, wrap(hx, 17) - 0.5], [s * 68, 17.5, wrap(hx, 17) - 7], off(18.5, 55, 5.4), off(21, 32, 4.4), off(25, 12, 4.2), off(27, -2, 4.0), off(24, -15, 3.6), off(11, -26, 3.2), off(-6, -31, 3.0), off(-20, -32, 3.0)].map(H); void e;
    out.push([sweep(tp, { sides: 5, rows: 15, section: (u, a) => [mix(2.5, 1.7, smooth(0.04, 0.22, u)) * Math.cos(a) * (1 - 0.35 * smooth(0.7, 1, u)), mix(3.4, 2.4, smooth(0.04, 0.22, u)) * Math.sin(a) * (1 - 0.30 * smooth(0.8, 1, u))], up: D([1, 0, 0]) }), 'frame']);
    out.push([sweep([[s * 9.4, 1, wrap(9, 1) - 0.5], [s * 8.8, -3, 93.0], [s * 8.8, -8, 92.2]].map(H), { sides: 6, rows: 3, section: (u, a) => [1.0 * Math.cos(a) + 0, 2.7 * Math.sin(a) * smooth(-0.3, 0.5, u)], up: D([1, 0, 0]) }), 'frame']);   // the pad on the nose's side
  }
  out.push([sweep([[-9.6, 13, wrap(9.6, 13)], [0, 16.2, wrap(0, 16) + 1.2], [9.6, 13, wrap(9.6, 13)]].map(H), { sides: 7, rows: 6, section: (u, a) => [2.0 * Math.cos(a), 2.4 * Math.sin(a)], up: D([0, 0, 1]) }), 'frame']);
  return merge(out.map(([m, w]) => { bare(m); paint(m, p => (w === 'lens' ? { col: lin('#1a1c20'), rough: 0.10, wet: 1, part: PART.lens, grain: 0, strength: 0 } : { col: mix3(black, amber, 0.35 * smooth(-0.1, 0.5, N1(p[0] * 0.09, p[1] * 0.09, p[2] * 0.09))), rough: 0.24, wet: 0.7, part: PART.frame, grain: 0, strength: 0 })); return worth(m, () => (w === 'lens' ? 1.5 : 1.4)); }));
}
// a closed wire about a ring of points: wide along the ring's plane, deep along its normal
function rim(P, N, wide, deep, sides) {
  const n = P.length, m = loft({ rows: Array.from({ length: n + 1 }, (_, i) => i / n), sides, closed: true, at: (t, a, j) => { const i = j % n, T = norm(sub(P[(i + 1) % n], P[(i + n - 1) % n])), b = norm(cross(T, N[i])); return mad(mad(P[i], b, wide * Math.cos(a)), N[i], deep * Math.sin(a)); } }); return m;
}
export { legs, feet };
