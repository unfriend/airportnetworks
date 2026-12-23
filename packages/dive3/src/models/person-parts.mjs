// The person's parts, each its own painted mesh in millimetres of P; pig: how much a triangle is worth there, over 12
// (person.mjs puts them together, turns them to the story's frame and lights them).
import { hand } from '../../../../tools/forms/proofs/hand.mjs';
import { add, sub, mul, mad, dot, cross, norm, dist, clamp, mix, smooth, bell, lin, mix3, noise3, rng, TAU, D2R } from '../../../../tools/forms/math.mjs';
import { count, at, put, mesh, paint, moved } from '../../../../tools/forms/mesh.mjs';
import { roundCone, ellipsoid, union, displace, compile } from '../../../../tools/forms/field.mjs';
import { surface } from '../../../../tools/forms/nets.mjs';
import { sweep, loft } from '../../../../tools/forms/loft.mjs';
import { build } from '../../../../tools/forms/bvh.mjs';
import { head, headFrame, browLine } from './person-head.mjs';
import { A, B, FLOOR, lying, torso, landmarks, shoulders, collar, arm, tone, J, N1, vneck } from './person-body.mjs';
import { legs, feet } from './person-pose.mjs';
import { cut, join, whole, merge, thin, ribbon, tie, hemShade, moles } from './person-make.mjs';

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
export const FINE = { handR: 4500, armR: 900, handL: 1200, armL: 760, leg: 1300, foot: 2100, face: 6200, neck: 600 };
const bare = m => { for (const c of ['uv', 'tan', 'cut', 'face']) delete m[c]; return m; };
export const SLEEVE = { right: 0.63, left: 0.62 };   // where a sleeve ends, along the upper arm
export const sleeveCut = (S, E, k) => { const d = norm(sub(E, S)), n = norm(add(d, k === 'right' ? [0.10, 0, 0.10] : [0, -0.05, 0.12])); return (p, u = SLEEVE[k]) => dot(sub(p, mad(S, sub(E, S), u)), n); };
export function makeArm(F, k, cell = 1.9) {
  const a = armWith(F, k), W = [a.up.P(POSE[k].from), a.E, a.wrist], lo = [0, 1, 2].map(c => Math.min(...W.map(p => p[c])) - 64), hi = [0, 1, 2].map(c => Math.max(...W.map(p => p[c])) + 64), fine = cell < 3; lo[2] = FLOOR - 4;
  const m = whole(cut(surface(a.node, { box: [lo, hi], cell, lip: 3 }), p => (dist(p, a.hand.ring) < 90 ? 5 - dot(sub(p, a.hand.ring), a.hand.axis) : -9))[0]), hem = sleeveCut(J(k, 'shoulder'), J(k, 'elbow'), k);   // (kept: beyond the ring, up the arm)
  const crease = mix3(a.up.P(1), a.lo.P(0), 0.5), vein = noise3(61); paint(m, (p, N) => { const el = bell(dist(p, a.up.P(1, 34)) / 44), v = 0.5 * bell((vein(p[0] * 0.012, p[1] * 0.012, p[2] * 0.012) - 0.1) / 0.09); return { col: tone(p, { flush: 0.58 * el + 0.26 * bell(dist(p, a.lo.P(0.98)) / 26), vein: v * 0.8 * smooth(0.25, 0.9, dot(sub(p, a.lo.P(0)), a.lo.t) / a.lo.l), light: 0.7 * bell(dist(p, crease) / 46), sunned: (0.35 + 0.75 * smooth(-0.35, 0.25, dot(sub(p, a.lo.P(0)), a.lo.t) / a.lo.l)) * smooth(1, 20, hem(p) + 5 * vein(p[0] * 0.03, p[1] * 0.03, 3)) }), rough: 0.58, wet: 0.07, part: PART.skin, grain: 0, strength: 0.6, move: 0.62 * smooth(4, 60, hem(p)) * smooth(-0.5, 0.3, N[2]) }; });   // (white where the sleeve has been, brown and freckled on the side that sees the sun)
  for (let i = 0; i < count(m); i++) if (m.kind[4 * i + 3] > 160) m.kind[4 * i + 3] = 160;
  bare(m); worth(m, p => 1 + 1.6 * bell(dist(p, a.lo.P(1)) / 40)); const H = bare(a.hand.make()), nail = v => H.kind[4 * v] === PART.nail; worth(H, (p, N, i) => (nail(i) ? 2.2 : 1 + 0.8 * bell((dot(sub(p, a.hand.ring), a.hand.axis) + 110) / 60)));
  for (let i = 0; i < count(H); i++) if (nail(i)) { put(H.col, i, mix3(at(H.col, i), lin('#e6b496'), 0.45)); H.rough[i] = 0.34; H.kind[4 * i + 1] = 62; }
  // (its own colours, further apart, on a hand as brown as the arm: red knuckles and finger ends, pale between the tendons)
  { const base = lin('#d9a07c'), here = lin('#c58d68'); for (let i = 0; i < count(H); i++) if (!nail(i) && k === 'right') { const c = at(H.col, i); put(H.col, i, [0, 1, 2].map(j => here[j] * clamp(1 + 1.7 * (c[j] / base[j] - 1) + 0.03, 0.25, 1.5))); } }
  for (let i = 0; i < count(H); i++) if (!nail(i)) { H.rough[i] = Math.max(H.rough[i], 0.56); H.kind[4 * i + 1] = Math.min(H.kind[4 * i + 1], 18); H.kind[4 * i + 2] = 32 * 4; H.kind[4 * i + 3] = k === 'right' ? 110 : 0; }
  if (k === 'left') for (let i = 0; i < count(H); i++) if (!nail(i)) put(H.col, i, mix3(at(H.col, i), lin('#e6bfa2'), 0.82));   // (a palm in the shade: red on red shade is a dark lump)
  if (!fine) return join(m, H, a.hand.ring);
  // the skin at the sleeve's edge in rows of its own, the rest thinned
  const R = ribbon(m, hem, [-30, -12, -3, 3, 9, 18, 30], 30, a.up.t), rest = thin(cut(m, p => 35 - hem(p))[0], k === 'right' ? FINE.armR : FINE.armL);
  const all = shaded(join(tie(R, rest), thin(H, k === 'right' ? FINE.handR : FINE.handL), a.hand.ring), hem); if (k !== 'right') return all;
  return merge([all, moles(all, [{ p: a.lo.P(0.30, 0, 10), r: 1.7 }, { p: a.lo.P(0.62, 0, -9), r: 1.2 }, { p: a.up.P(0.86, 0, 8), r: 1.5 }].map(e => ({ ...e, p: add(e.p, [0, 0, 300]), d: [0, 0, -1] }))), down(all, a, hem)]);
}
// the fine hair on the forearm: single ones, lying towards the wrist and outwards, a little off the skin; they show where the low sun runs along the arm
function down(m, a, hem) {
  const B = build(m), r = rng(411), pos = [], T = [], col = [], nrm = [], c0 = lin('#8a6340'), c1 = lin('#d9b88a');
  for (let i = 0; i < 330; i++) {
    const u = mix(0.10, 0.93, r()), w = (r() * 2 - 1) * 36, s = a.lo.P(u), p = add(s, add(mul(norm(cross(a.lo.t, [0, 0, 1])), w), [0, 0, 200])), t = B.ray(...p, 0, 0, -1, 1e6, false), v = r(), wd = 0.17, l = mix(6, 12, r()) * mix(1, 0.7, u); if (!(t < 260)) continue;
    const o = [p[0], p[1], p[2] - t], q = B.closest(o), f = B.face(q.f).v, N = norm([0, 1, 2].map(c => f.reduce((e, x, j) => e + m.nrm[3 * x + c] * q.w[j], 0))); if (N[2] < 0.12 || hem(o) < 30) continue;
    const d0 = norm(mad(add(a.lo.t, mul(norm(cross(N, a.lo.t)), mix(-0.9, 0.5, v))), N, -dot(a.lo.t, N))), e = cross(N, d0), b = pos.length / 3; pos.push(...mad(o, e, wd), ...mad(o, e, -wd), ...mad(mad(o, d0, l), N, 0.20 * l)); nrm.push(...norm(mad(N, e, 0.3)), ...norm(mad(N, e, -0.3)), ...N); col.push(...c0, ...c0, ...c1); T.push(b, b + 1, b + 2);
  }
  const o = mesh(pos, T, { nrm: Float32Array.from(nrm), col: Float32Array.from(col) }); for (let f = 0; f < T.length; f += 3) { const [A, C, D] = [0, 1, 2].map(k => at(o.pos, o.idx[f + k])); if (dot(cross(sub(C, A), sub(D, A)), at(o.nrm, o.idx[f])) < 0) { const x = o.idx[f]; o.idx[f] = o.idx[f + 1]; o.idx[f + 1] = x; } }
  paint(o, () => ({ rough: 0.5, wet: 0.1, part: PART.hair, grain: 0, strength: 0 })); o.pig.fill(3 / 12); return o;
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
  const bone = p => { const t = dot(sub(p, L.sh.P(0)), ax) / L.sh.l; return bell(dist(p, L.sh.P(clamp(t, 0.16, 0.86), mix(45, 31, clamp(t)))) / 13); }, kn = L.th.P(0.985, 60), tw = ft.nails.map(n => mix3(n.p1, n.p2, 0.35)), sole = lin('#dba78c'); for (const m of [a, b]) {
    paint(m, (p, N) => { const [X, Y, Z] = ft.L(p), low = m === b ? smooth(12, 2, Y) : 0, flush = 0.55 * bell(dist(p, kn) / 48) * (0.8 + 0.7 * N1(p[0] * 0.07, p[1] * 0.07, p[2] * 0.07)) + (m === b ? 0.5 * bell(Math.hypot(X - 4, Y - 22, Z) / 34) + 0.5 * bell(dist(p, ft.P(196, 6, 28)) / 24) + 0.45 * Math.max(...tw.map(t => bell(dist(p, t) / 9))) + 0.35 * bell(dist(p, ft.P(62, 85, 30)) / 14) + 0.35 * bell(dist(p, ft.P(50, 72, -30)) / 14) : 0); const v = m === b ? bell((Z - 14 - 9 * Math.sin(X / 26)) / 3.2) * smooth(80, 110, X) * smooth(186, 160, X) * smooth(20, 34, Y) : 0; return { col: mix3(tone(p, { flush: Math.min(1, flush), vein: v, light: 0.45 * smooth(60, -10, hem(p)) + 0.35 * bone(p), sunned: (0.2 + 0.7 * smooth(0, 160, hem(p))) * (1 - low) * (1 - 0.5 * bone(p)) }), sole, 0.6 * low), rough: mix(0.58, 0.64, low), wet: 0.07, part: PART.skin, grain: 0, strength: 0.6, move: 0.30 * smooth(10, 90, hem(p)) * smooth(-0.3, 0.4, N[2]) * (1 - low) }; });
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
    const dress = m => { paint(m, p => { const r = hd.paint(p), q = FR.L(p), nk = smooth(-88, -112, q[1]) * smooth(60, 30, q[2]) + smooth(560, 540, p[1]); const c = nk > 0 ? mix3(r.col, tone(p, { flush: 0.25 * bell((p[1] - 500) / 50), light: 0.2 }), clamp(nk)) : r.col; const under = hair.inside(p) ? smooth(0, 13, hair.above(...q) - 5 * smooth(40, 70, q[2])) * (1 - 0.8 * bell((q[0] - 25 - 0.05 * (q[2] - 20)) / 5) * smooth(60, 80, q[1])) : 0; return { col: mix3(c, lin('#3a261b'), 0.85 * under), rough: r.rough + 0.04, wet: r.wet * 0.7 * (1 - under), part: PART.skin, grain: 0, strength: 0.6, move: (1 - under) * Math.max(0.75 * bell((q[1] + 14) / 20) * bell(q[0] / 52) * smooth(60, 78, q[2]), 0.45 * bell((q[1] - 52) / 26) * smooth(20, 60, q[2]), 0.6 * smooth(560, 530, p[1])) }; });
    worth(m, p => { const r = hd.paint(p); return p[1] < 560 ? 0.6 : r.keep; }); for (let i = 0; i < count(m); i++) { const p = at(m.pos, i), v = vneck(...p); m.ao[i] = 1 - 0.42 * Math.exp(-Math.max(0, -v) / 9) * smooth(604, 574, p[1]) - 0.25 * smooth(0, 14, v) * smooth(604, 574, p[1]); } return bare(m); };
  if (cell > 2) return join(dress(up), dress(low), o); return join(thin(dress(up), FINE.face), thin(dress(low), FINE.neck), o);
}

// ---- the hair: where it begins (the hair itself: person-hair.mjs)
export function hairline(hd) {
  const K = [[0, 74], [0.30, 73], [0.52, 64], [0.74, 47], [0.95, 28], [1.10, 12], [1.20, 6], [1.31, 24], [1.42, 41], [1.74, 43], [1.95, 28], [2.10, 0], [2.28, -36], [2.6, -62], [Math.PI, -68]], rag = noise3(53), rag2 = noise3(57);
  const at0 = f => { const a = Math.min(Math.PI, Math.abs(f)); let i = 1; while (a > K[i][0]) i++; const t = (a - K[i - 1][0]) / (K[i][0] - K[i - 1][0]); return mix(K[i - 1][1], K[i][1], t * t * (3 - 2 * t)); };
  const above = (x, y, z) => { const f = Math.atan2(x, z); return y - at0(f) - (x > 0 && Math.abs(f) < 0.6 ? 3 : 0) - 2.2 * rag(x * 0.18, y * 0.18, z * 0.18) - 3.2 * rag2(x * 0.055, y * 0.055, z * 0.055); };
  return { above, at0, inside: p => { const q = FR.L(p); return Math.hypot(q[0], q[2] + 8) > 20 || q[1] > 60; } };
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
    // an arm: from the hinge straight back, clear of the temple, over the ear's root, down behind the ear
    const off = (y, z, d) => { let x = s * 70; for (let i = 0; i < 12; i++) x += s * (d - cr(...H([x, y, z]))); return [x, y, z]; }, hx = s * 59.5, e = (s > 0 ? 1 : 0), tp = [[hx - s * 2.5, 16.6, wrap(hx, 17) + 0.2], [s * 62.5, 17, wrap(hx, 17) - 1.4], [s * 66, 17.4, wrap(hx, 17) - 8], [s * 68.2, 18.6, 54], off(21, 32, 5), off(25, 12, 4.2), off(27, -2, 4.0), off(24, -15, 3.6), off(11, -26, 3.2), off(-6, -31, 3.0), off(-20, -32, 3.0)].map(H); void e;
    out.push([sweep(tp, { sides: 5, rows: 18, section: (u, a) => [mix(3.0, 2.3, smooth(0.04, 0.3, u)) * Math.cos(a) * (1 - 0.30 * smooth(0.8, 1, u)), mix(2.3, 1.7, smooth(0.04, 0.3, u)) * Math.sin(a) * (1 - 0.35 * smooth(0.7, 1, u))], up: D([0, 0.7, -0.7]) }), 'frame']);   // (up: never along the arm, which starts to the side, goes back and ends downwards)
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
