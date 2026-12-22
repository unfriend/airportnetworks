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
import { head, headFrame } from './person-head.mjs';
import { A, B, FLOOR, lying, torso, landmarks, shoulders, collar, arm, tone, J, N1, vneck } from './person-body.mjs';
import { legs, feet } from './person-pose.mjs';
import { cut, join, whole, merge } from './person-make.mjs';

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
  left: (() => { const d = norm([-0.80, -0.60, 0.05]), Y = norm([0.03, 0.10, -1]), Z = mul(d, -1), X = norm(cross(Z, Y)); return { pose: { incline: 4, cell: 1.3, seed: 11, digits: Object.fromEntries([['index', 6], ['middle', 5], ['ring', 6], ['little', 8]].map(([k, b]) => [k, { bends: [b - 14, 12, 8] }])) }, k: 'left', bend: [0.93, 0.33, -0.12], from: 0.50, place: { at: [196, 815, -60], X, Y, Z } }; })(),
};
export function armWith(F, k) {
  const q = POSE[k], h = layHand(F, q.pose, q.place), a = arm(k, h.end, h.stump, { from: q.from, bend: q.bend }); return { ...a, hand: h, k };
}
export function makeArm(F, k, cell = 1.9) {
  const a = armWith(F, k), W = [a.up.P(a === null ? 0 : POSE[k].from), a.E, a.wrist], lo = [0, 1, 2].map(c => Math.min(...W.map(p => p[c])) - 64), hi = [0, 1, 2].map(c => Math.max(...W.map(p => p[c])) + 64); lo[2] = FLOOR - 4;
  const m = whole(cut(surface(a.node, { box: [lo, hi], cell, lip: 3 }), p => (dist(p, a.hand.ring) < 90 ? 5 - dot(sub(p, a.hand.ring), a.hand.axis) : -9))[0]);   // (kept: beyond the ring, up the arm)
  const crease = mix3(a.up.P(1), a.lo.P(0), 0.5), vein = noise3(61); paint(m, p => { const el = bell(dist(p, a.up.P(1, 34)) / 34), v = 0.5 * bell((vein(p[0] * 0.012, p[1] * 0.012, p[2] * 0.012) - 0.1) / 0.09); return { col: tone(p, { flush: 0.5 * el, vein: v * 0.6, light: 0.35 * bell(dist(p, crease) / 50) }), rough: 0.52, wet: 0.12, part: PART.skin, grain: 0, strength: 0.45 }; });
  const edgeAt = a.up.P(k === 'right' ? 0.63 : 0.62); worth(m, p => 0.8 + 5 * bell(dot(sub(p, edgeAt), a.up.t) / 13) * (dist(p, edgeAt) < 75 ? 1 : 0)); const H = a.hand.make(), nail = H.kind.filter((v, i) => i % 4 === 0); worth(H, (p, N, i) => (k === 'right' ? (nail[i] ? 2.6 : 2.4) : 0.8)); H.uv = H.tan = H.cut = undefined; for (const c of ['uv', 'tan', 'cut', 'face']) delete H[c]; for (const c of ['tan', 'cut', 'uv']) delete m[c];
  return join(m, H, a.hand.ring);
}

// ---- legs and feet
const plane3 = (o, n) => p => dot(sub(p, o), n);
export function makeLeg(F, k, cell = 3.0, fine = 1.3) {
  const L = legs()[k], ft = feet({ right: L, left: L })[k], j = ft.joint, node = lying(union(12, L.node, ft.node)), cutAt = L.sh.P(0.70), ax = L.sh.t, W = [L.th.P(0.4), L.K, L.N];
  const lo = [0, 1, 2].map(c => Math.min(...W.map(p => p[c])) - 90), hi = [0, 1, 2].map(c => Math.max(...W.map(p => p[c])) + 90); lo[2] = FLOOR - 4;
  const a = whole(cut(surface(lying(L.node), { box: [lo, hi], cell, lip: 2.5 }), plane3(mad(cutAt, ax, -2), ax))[0]), tip = ft.P(262, 10, 0), Q = [cutAt, tip, ft.P(0, 0, 0), ft.P(262, 0, 50), ft.P(230, 0, -55)], b0 = [0, 1, 2].map(c => Math.min(...Q.map(p => p[c])) - 42), b1 = [0, 1, 2].map(c => Math.max(...Q.map(p => p[c])) + 42); b0[2] = FLOOR - 4;
  const b = whole(cut(surface(node, { box: [b0, b1], cell: fine, project: 1, lip: 3 }), p => -dot(sub(p, mad(cutAt, ax, 2)), ax))[0]);
  const kn = L.th.P(0.985, 58), tw = ft.nails.map(n => mix3(n.p1, n.p2, 0.35)), sole = lin('#d8a084'); for (const m of [a, b]) {
    paint(m, (p, N) => { const [X, Y, Z] = ft.L(p), low = m === b ? smooth(12, 2, Y) : 0, flush = 0.75 * bell(dist(p, kn) / 34) + (m === b ? 0.7 * bell(Math.hypot(X - 4, Y - 22, Z) / 30) + 0.55 * bell(dist(p, ft.P(196, 6, 28)) / 24) + 0.4 * Math.max(...tw.map(t => bell(dist(p, t) / 9))) + 0.35 * bell(dist(p, ft.P(62, 85, 30)) / 14) + 0.35 * bell(dist(p, ft.P(50, 72, -30)) / 14) : 0); const v = m === b ? bell((Z - 14 - 9 * Math.sin(X / 26)) / 3.2) * smooth(80, 110, X) * smooth(186, 160, X) * smooth(20, 34, Y) : 0; return { col: mix3(tone(p, { flush: Math.min(1, flush), vein: v }), sole, 0.6 * low), rough: mix(0.52, 0.62, low), wet: 0.12, part: PART.skin, grain: 0, strength: 0.45 }; });
    worth(m, p => { if (m === a) { const e = L.th.P(k === 'right' ? 0.60 : 0.585); return 0.7 + 4 * bell(dot(sub(p, e), L.th.t) / 15) * (dist(p, e) < 115 ? 1 : 0); } const [X] = ft.L(p); return mix(1.1, 2.6, smooth(180, 215, X)); });
  }
  const nails = ft.nails.map(n => toenail(ft, n)); nails.forEach(m => worth(m, () => 1.6)); for (const m of [a, b, ...nails]) for (const c of ['tan', 'cut', 'uv', 'face']) delete m[c]; return merge([join(a, b, cutAt), ...nails]);
}
function toenail(ft, n) {
  const t = norm(sub(n.p2, n.p1)), u0 = sub(ft.P(0, 1, 0), ft.P(0, 0, 0)), u = norm(mad(u0, t, -dot(u0, t))), s = cross(t, u), r = n.r[2], L = r * 1.32, w = n.big ? 0.98 : 0.85, c = mad(n.p2, t, r * 0.02);
  const m = sheet((x, y) => { const a = (x * 2 - 1) * w * (1 - 0.10 * Math.abs(y * 2 - 1) ** 3), z = y * L - L * 0.42, R = r * (z > r * 0.42 ? 1.045 - 0.10 * ((z / r) - 0.42) ** 2 : 1.045) - 0.55 * smooth(0.14, 0, y); return add(add(mad(c, t, z), mul(u, R * Math.cos(a) * 0.97)), mul(s, R * Math.sin(a) * 1.06)); }, { nu: n.big ? 10 : 6, nv: n.big ? 8 : 5, thick: 0.8, rimRows: 2 });
  paint(m, (p, N, i) => { const y = m.uv[2 * i + 1]; return { col: mix3(mix3(lin('#dfa793'), lin('#efd3c5'), 0.6 * smooth(0.3, 0.15, y)), lin('#efe2d2'), smooth(0.86, 0.94, y)), rough: 0.26, wet: 0.45, part: PART.nail, grain: 0, strength: 0 }; }); return m;
}

// ---- the head's skin with the neck and the open collar's chest
export const chest = () => displace(union(24, torso(), ...shoulders()), (x, y, z) => -landmarks(x, y, z) - collar(x, y, z), 14);
export function neckParts() {
  const { H } = FR, notch = A(0, 1392, 40), T = [roundCone(H([0, -38, -22]), A(0, 1470, -52), 50, 55), roundCone(A(0, 1470, -52), A(0, 1440, -48), 55, 60)];
  const cords = [1, -1].map(s => roundCone(H([s * 58, -26, -20]), add(notch, [s * 14, 4, -9]), 15, 10)), throat = [roundCone(H([0, -92, 34]), add(notch, [0, 10, -10]), 21, 15), ellipsoid(mix3(H([0, -100, 30]), notch, 0.35), [FR.l, FR.c, FR.f], [10, 13, 10])];
  return [union(15, union(24, ...T, ...throat), ...cords), chest()];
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
  const m = join(up, low, o);
  paint(m, p => { const r = hd.paint(p), q = FR.L(p), nk = smooth(-88, -112, q[1]) * smooth(60, 30, q[2]) + smooth(560, 540, p[1]); const c = nk > 0 ? mix3(r.col, tone(p, { flush: 0.25 * bell((p[1] - 500) / 50), light: 0.2 }), clamp(nk)) : r.col; const under = hair.inside(p) ? smooth(-5, 7, hair.above(...q)) : 0; return { col: mix3(c, lin('#3a261b'), 0.85 * under), rough: r.rough, wet: r.wet * (1 - under), part: PART.skin, grain: 0, strength: 0.45 }; });
  worth(m, p => { const r = hd.paint(p); return p[1] < 560 ? 0.6 : r.keep; }); for (const c of ['tan', 'cut', 'uv']) delete m[c]; return m;
}

// ---- the hair: where it begins, which way it falls, a dark under-shell, and locks laid along it
export function hairline(hd) {
  const K = [[0, 74], [0.30, 73], [0.52, 64], [0.74, 47], [0.95, 26], [1.10, 6], [1.22, -4], [1.33, 14], [1.44, 30], [1.72, 34], [1.95, 18], [2.18, -26], [2.6, -62], [Math.PI, -68]], rag = noise3(53), rag2 = noise3(57);
  const at0 = f => { const a = Math.min(Math.PI, Math.abs(f)); let i = 1; while (a > K[i][0]) i++; const t = (a - K[i - 1][0]) / (K[i][0] - K[i - 1][0]); return mix(K[i - 1][1], K[i][1], t * t * (3 - 2 * t)); };
  const above = (x, y, z) => { const f = Math.atan2(x, z); return y - at0(f) - (x > 0 && Math.abs(f) < 0.6 ? 3 : 0) - 2.2 * rag(x * 0.18, y * 0.18, z * 0.18) - 3.2 * rag2(x * 0.055, y * 0.055, z * 0.055); };
  return { above, at0, inside: p => { const q = FR.L(p); return Math.hypot(q[0], q[2] + 8) > 20 || q[1] > 60; } };
}
export function makeHair(F, { cell = 2.0, locks = 420 } = {}) {
  const hd = headField(), hl = hairline(hd), cr = hd.cranium, { H, L, D } = FR, whorl = [16, 96, -62], C0 = [0, 30, -9], fz = hd.cranF, nz = noise3(31), n2 = noise3(77), r = rng(20261222);
  // away from the whorl; over the forehead swept to the right of a parting; down the sides and the back; wavy; and with the ground's pull
  const g = norm([dot([0, 0, -1], FR.l), dot([0, 0, -1], FR.c), dot([0, 0, -1], FR.f)]);
  const flow = q => { const n = norm(sub(q, C0)), d = sub(q, whorl), tan = v => mad(v, n, -dot(v, n)), top = smooth(28, 78, q[1]) * smooth(-30, 40, q[2]), part = q[0] > 22 ? 1 : -1; let v = mul(norm(tan(d)), 1.0); v = add(v, mul(tan([part * 1.15, 0, 0.25]), top)); v = add(v, mul(tan([0, -1, -0.10]), 1.1 * smooth(62, 18, q[1]))); v = add(v, mul(tan(g), 0.45)); const w = 0.55 * nz(q[0] * 0.035, q[1] * 0.035, q[2] * 0.035); v = norm(v); return norm(add(v, mul(cross(n, v), w))); };
  const thick = (x, y, z) => { const q = L([x, y, z]), h = hl.above(...q); return 1.2 + 6.8 * smooth(-1, 26, h); };
  const line = custom((x, y, z) => { const q = L([x, y, z]), R = Math.hypot(q[0], q[2] + 8); return mix(-40, -hl.above(...q) / 2.2, smooth(18, 34, R)); }, FR.O, 1e9, 'hair', 2.5);
  const ears = hd.ears.map(e => ellipsoid(add(e.o, add(mul(e.eu, 4), add(mul(e.eb, 14), mul(e.en, 6)))), [e.eu, e.eb, e.en], [37, 22, 17]));
  const strand = (x, y, z) => { const q = L([x, y, z]), f = flow(q), n = norm(sub(q, C0)), s = cross(f, n), a = dot(q, s) * 0.30, b = dot(q, f) * 0.03; return -1.5 * (1 - Math.abs(nz(a, b, 3))) * smooth(0, 18, hl.above(...q)); };
  const shellF = diff(5, inter(3, displace(offset(cr, thick, 7), strand, 1.8), line), union(0, ears));
  let shell = surface(shellF, { box: [[-140, 600, -140], [230, 870, 190]], cell, lip: 3.2 }); shell = whole(cut(shell, p => (fz(...p) < 0.9 ? 1 : -1))[0], 0.3);   // (its inner side is never seen)
  const base = lin('#22140d'), warm = lin('#4a2f1e'), sk = compile(shellF), skin = compile(hd.node); paint(shell, p => { const q = L(p), h = hl.above(...q); return { col: mul(mix3(base, warm, 0.14 + 0.16 * nz(q[0] * 0.2, q[1] * 0.05, q[2] * 0.2)), 0.8), rough: 0.55, wet: 0.10, part: PART.hair, grain: 2, strength: 0.3 }; }); worth(shell, () => 0.35);
  // the locks: strips of four rows, edges sunk in the shell, a crest along the middle, the tip a point
  const pos = [], nrm = [], col = [], tan = [], T = [], drop = (q, up) => { let p = H(q); for (let i = 0; i < 6; i++) { const d = Math.min(sk(...p), skin(...p)), e = 0.5, G = norm([0, 1, 2].map(k => { const a = p.slice(), b = p.slice(); a[k] += e; b[k] -= e; return Math.min(sk(...a), skin(...a)) - Math.min(sk(...b), skin(...b)); })); p = mad(p, G, clamp(up - d, -6, 6)); if (i === 5) return [p, G]; } };
  const lock = (q0, len, wide, up, tint, wave) => {
    const rows = 5, path = []; let q = q0; const n = 14; for (let i = 0; i <= n; i++) { path.push(q); const f = flow(q), nn = norm(sub(q, C0)); q = add(q, mul(norm(add(f, mul(cross(nn, f), wave * Math.sin(i * 0.62 + q0[0])))), len / n)); }
    const b0 = pos.length / 3, pts = Array.from({ length: rows }, (_, j) => { const u = j / (rows - 1); return drop(path[Math.round(u * n)], up * Math.sin(Math.PI * clamp(0.15 + 0.85 * u) * 0.92) + 0.4); });
    pts.forEach(([p, G], j) => { const u = j / (rows - 1), a = pts[Math.max(0, j - 1)][0], b = pts[Math.min(rows - 1, j + 1)][0], t = norm(sub(b, a)), s = norm(cross(G, t)), w = wide * 0.5 * [0.5, 1, 0.95, 0.62, 0][j], c = mul(mix3(base, warm, 0.18 + 0.75 * tint * (0.45 + 0.55 * u)), 0.8 + 0.5 * tint); const put1 = (x, e, N) => { pos.push(...mad(mad(p, s, x), G, e)); nrm.push(...norm(N)); tan.push(...t); };
      if (j === rows - 1) { put1(0, 0, G); col.push(...c); return; } put1(-w, -1.9 - up * 0.35, add(G, mul(s, -1.0))); put1(0, 0.6, G); put1(w, -1.9 - up * 0.35, add(G, mul(s, 1.0))); col.push(...mul(c, 0.62), ...mul(c, 1.12), ...mul(c, 0.72)); });
    for (let j = 0; j < rows - 1; j++) { const a = b0 + 3 * j; if (j < rows - 2) for (const k of [0, 1]) T.push(a + k, a + k + 1, a + k + 4, a + k, a + k + 4, a + k + 3); else T.push(a, a + 1, a + 3, a + 1, a + 2, a + 3); }
  };
  // roots spread evenly over the scalp, those near its edge finer, so that the hairline ends in points
  let tries = 0, made = 0; const R0 = []; for (let i = 0; made < locks && tries < 9000; tries++, i++) {
    const u = 1 - 2 * r(), a = TAU * r(), d = [Math.sqrt(1 - u * u) * Math.cos(a), u, Math.sqrt(1 - u * u) * Math.sin(a)]; let lo = 40, hi = 130; for (let k = 0; k < 16; k++) { const md = (lo + hi) / 2; if (fz(...H(add(C0, mul(d, md)))) < 0) lo = md; else hi = md; }
    const q = add(C0, mul(d, lo)), h = hl.above(...q); if (h < 2 || hd.ears.some(e => { const [x, y, z] = e.L(H(q)); return Math.hypot((x - 4) / 34, (y - 14) / 20) < 1; })) continue; if (dot(D(norm(sub(q, C0))), [0, 0, -1]) > 0.72 && r() < 0.75) continue;   // (few under the head)
    const edge = 1 - smooth(4, 24, h), near = R0.some(e => dist(e, q) < mix(7.0, 4.4, edge)); if (near) continue; R0.push(q); made++;
    lock(q, mix(mix(48, 82, r()), mix(14, 28, r()), edge), mix(mix(6.5, 10.5, r()), mix(3.4, 5.6, r()), edge), mix(mix(2.2, 5, r()), 1.0, edge), r(), 0.75 * (r() - 0.4));
  }
  const m = mesh(pos, T, { nrm, col, tan }); let f = 0; { const p = [0, 1, 2].map(k => at(m.pos, T[k])), N = cross(sub(p[1], p[0]), sub(p[2], p[0])); f = dot(N, at(m.nrm, T[0])); } if (f < 0) for (let i = 0; i < m.idx.length; i += 3) { const t = m.idx[i]; m.idx[i] = m.idx[i + 1]; m.idx[i + 1] = t; }
  paint(m, () => ({ rough: 0.50, wet: 0.10, part: PART.hair, grain: 2, strength: 0.25 })); worth(m, (p, N, i) => (Math.floor(i / 13) % 3 ? 3 : 3.8)); m.locks = made; for (const c of ['uv', 'cut']) delete shell[c]; if (!shell.tan) { shell.tan = new Float32Array(3 * count(shell)); for (let i = 0; i < count(shell); i++) shell.tan.set(D(flow(L(at(shell.pos, i)))), 3 * i); }
  return { shell, locks: m };
}

// ---- the sunglasses, in the head's frame, then in P
export function makeGlasses(F) {
  const { H, D } = FR, out = [], wrap = (x, y) => 98.5 - x * x / 176 - 0.10 * (y - 6), mid = s => [s * 32, 5.5], black = lin('#17120f'), amber = lin('#5a3115');
  const outline = (s, a, k = 1) => { const c = Math.cos(a), si = Math.sin(a), e = 2 / 2.9, x = 25.0 * Math.sign(c) * Math.abs(c) ** e, y = 20.5 * Math.sign(si) * Math.abs(si) ** e * (1 - 0.10 * c), m = mid(s); return [m[0] + s * x * k, m[1] + (y + 1.6 * Math.max(0, c) * (si > 0 ? 1 : 0)) * k]; };
  const at3 = (x, y, up = 0) => H([x, y, wrap(x, y) + up]), nAt = (x, y) => D(norm([x / 88, 0.10, 1]));
  for (const s of [1, -1]) {
    const n = 40, ring = Array.from({ length: n }, (_, i) => { const [x, y] = outline(s, i / n * TAU); return [x, y]; }), pts = ring.map(q => at3(...q));
    out.push([rim(pts, ring.map(q => nAt(...q)), 2.1, 2.3, 6), 'frame']);
    const lens = loft({ rows: [0, 0.35, 0.7, 0.93, 1], sides: 28, at: (t, a) => { const [x, y] = outline(s, a, t * 0.985), m = mid(s), d = (x - m[0]) ** 2 + (y - m[1]) ** 2; return at3(x, y, 1.1 - d / 420); } }); const c = nAt(...mid(s)); if (dot(at(lens.nrm, 0), c) < 0) { for (let i = 0; i < lens.idx.length; i += 3) { const t = lens.idx[i]; lens.idx[i] = lens.idx[i + 1]; lens.idx[i + 1] = t; } for (let i = 0; i < lens.nrm.length; i++) lens.nrm[i] *= -1; } out.push([lens, 'lens']);
    const back = moved(lens, p => mad(p, c, -1.8)); for (let i = 0; i < back.idx.length; i += 3) { const t = back.idx[i]; back.idx[i] = back.idx[i + 1]; back.idx[i + 1] = t; } for (let i = 0; i < back.nrm.length; i++) back.nrm[i] *= -1; out.push([back, 'lens']);
    const hx = s * 59.5, tp = [[hx - s * 1, 17, wrap(hx, 17) - 0.5], [s * 69.5, 17.5, wrap(hx, 17) - 6], [s * 75.5, 17.5, 60], [s * 78.0, 18.5, 30], [s * 77, 21, 4], [s * 73.5, 17, -9], [s * 70, 2, -19], [s * 68.0, -10, -22]].map(H);
    out.push([sweep(tp, { sides: 6, rows: 14, section: (u, a) => [(u < 0.16 ? 2.7 : 2.0) * Math.cos(a) * (1 - 0.25 * smooth(0.7, 1, u)), (u < 0.16 ? 3.6 : 2.3) * Math.sin(a)], up: D([1, 0, 0]) }), 'frame']);
    out.push([sweep([[s * 9.4, 1, wrap(9, 1) - 0.5], [s * 8.8, -3, 93.0], [s * 8.8, -8, 92.2]].map(H), { sides: 6, rows: 3, section: (u, a) => [1.0 * Math.cos(a) + 0, 2.7 * Math.sin(a) * smooth(-0.3, 0.5, u)], up: D([1, 0, 0]) }), 'frame']);   // the pad on the nose's side
  }
  out.push([sweep([[-9.6, 13, wrap(9.6, 13)], [0, 16.2, wrap(0, 16) + 1.2], [9.6, 13, wrap(9.6, 13)]].map(H), { sides: 7, rows: 6, section: (u, a) => [2.2 * Math.cos(a), 2.6 * Math.sin(a)], up: D([0, 0, 1]) }), 'frame']);
  return merge(out.map(([m, w]) => { for (const c of ['uv', 'cut', 'face']) delete m[c]; paint(m, p => (w === 'lens' ? { col: lin('#1a1c20'), rough: 0.10, wet: 1, part: PART.lens, grain: 0, strength: 0 } : { col: mix3(black, amber, 0.35 * smooth(-0.1, 0.5, N1(p[0] * 0.09, p[1] * 0.09, p[2] * 0.09))), rough: 0.24, wet: 0.7, part: PART.frame, grain: 0, strength: 0 })); return worth(m, () => (w === 'lens' ? 1.5 : 1.4)); }));
}
// a closed wire about a ring of points: wide along the ring's plane, deep along its normal
function rim(P, N, wide, deep, sides) {
  const n = P.length, m = loft({ rows: Array.from({ length: n + 1 }, (_, i) => i / n), sides, closed: true, at: (t, a, j) => { const i = j % n, T = norm(sub(P[(i + 1) % n], P[(i + n - 1) % n])), b = norm(cross(T, N[i])); return mad(mad(P[i], b, wide * Math.cos(a)), N[i], deep * Math.sin(a)); } }); return m;
}
export { legs, feet };
