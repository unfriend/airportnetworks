// The person's body as fields, millimetres of the body's frame P (x to the person's left, y to the crown, z up; person.mjs):
// the trunk from PL's stations with its landmarks, the arms, the legs, the feet. Measures: 03-body.md, sections 1 and 3.
import { add, sub, mul, mad, dot, cross, norm, dist, clamp, mix, smooth, bell, profile, lin, mix3, noise3, fbm } from '../../../../tools/forms/math.mjs';
import { roundCone, ellipsoid, custom, union, diff, displace, plane } from '../../../../tools/forms/field.mjs';
import { PL } from '../sets/places.js';

export const B = PL.body, FLOOR = -131;   // (the wool is pressed: the body's underside lies 6 mm under its untouched top, -125)
export const A = (a, h, z) => [a + 30, h - 877, z];   // left of the midline, over the soles, up -> P
const J = (s, k) => { const [a, h, z] = B.joints[s][k].map(v => v * 1000); return A(a, h, z); };
export const FO = B.Fo.map(v => v * 1000);
// lying: what would go under the floor spreads along it
export const lying = (n, k = 26) => ({ k: 'x', s: k, ch: [n, plane([0, 0, FLOOR], [0, 0, -1])] });

// ---- the trunk ----
const T = B.stations.map(r => r.map(v => v * 1000)), up = T.slice().reverse();
const soft = t => { t = clamp(t); return t * t * (3 - 2 * t); };
// half breadth, front and back at a height over the soles: PL's own curve about the window (S5 stands its wall there), elsewhere
// one without its steps
export function girth(h, near) {
  let i = 0; while (i < T.length - 2 && h < T[i + 1][0]) i++; const f = soft((T[i][0] - h) / (T[i][0] - T[i + 1][0]));
  return [1, 2, 3].map(k => mix(profile(up, clamp(h, up[0][0], up[up.length - 1][0]), k, 0), mix(T[i][k], T[i + 1][k], f), near));
}
export const awayFrom = (x, y) => Math.hypot(x - FO[0], y - FO[1]);
export const trunkD = (x, y, z, grow = 0) => {
  const h = y + 877, hc = clamp(h, 832, 1455), [w, fr, bk] = girth(hc, 1 - smooth(76, 112, awayFrom(x, y))), W = w + grow, dx = Math.abs(x - 30), c = (fr + bk) / 2, dz = z - c, D = (fr - bk) / 2 + grow, n = B.exponent(hc / 1000), r = Math.hypot(dx, dz), rho = ((dx / W) ** n + (Math.abs(dz) / D) ** n) ** (1 / n), d = r > 1e-6 ? r - r / Math.max(rho, 1e-6) : -Math.min(W, D), o = Math.abs(h - hc);
  return o > 0 ? (d > 0 ? Math.hypot(d, o) : Math.max(d, o)) : d;
};
// the lowest ribs' arch: its height over the soles, `a` mm to a side of the midline
export const archH = a => { const q = Math.sqrt(a * a + 400) - 6; return 1206 - 0.97 * q - 0.0006 * q * q; };
// what shows on it: named bumps, millimetres outwards
export const landmarks = (x, y, z) => {
  const a = x - 30, h = y + 877, q = Math.abs(a); if (z < -20) return 0; let v = 0;
  v -= 8 * bell(a / 17) * bell((h - 1396) / 13) * smooth(20, 40, z);                                    // the notch over the breastbone
  v += 7 * bell(Math.hypot((q - 66) / 52, (h - 1290) / 44)) + 1.5 * bell(Math.hypot((q - 88) / 9, (h - 1246) / 9)) - 3 * bell(a / 9) * smooth(1200, 1250, h) * smooth(1390, 1340, h);   // the breast muscles, the groove between
  const arch = archH(a), away = awayFrom(x, y), far = smooth(74, 96, away);
  // the rib arch, a soft swell on both sides with the next ribs over it (what the flank shows of them under a thin skin), the hollow under it and the pit under the breastbone
  v += 5.2 * bell((h - arch - 4) / 19) * smooth(162, 112, q) * smooth(-6, 40, q) + 1.7 * (bell((h - arch - 44) / 13) + 0.8 * bell((h - arch - 80) / 13)) * smooth(168, 130, q) * smooth(34, 78, q);
  v -= 3.4 * bell((h - arch + 36) / 30) * smooth(150, 84, q) * (0.55 + 0.45 * smooth(6, 40, q)) + 3.0 * bell(Math.hypot(a / 24, (h - 1178) / 30));
  v -= 0.9 * bell(a / 15) * smooth(1034, 1070, h) * smooth(1176, 1150, h);                         // the midline's groove
  v += 0.6 * bell((q - 42) / 26) * bell((h - 1050) / 66) * far;
  v += far * smooth(986, 1004, h) * (4.2 * bell(Math.hypot(a / 78, (h - 1012) / 46)) + 3.6 * bell((h - 1004) / 16) * smooth(8, 60, q) * smooth(168, 128, q));                 // soft and round about the navel, and a little over the shorts' band where that presses it in
  { const e = Math.hypot(a / 8.0, (h - 1027) / 9.5); v -= 10 * bell(e / 0.92) - 1.8 * bell((e - 1.7) / 0.6) * (0.55 + 0.45 * smooth(1022, 1034, h)); }   // the navel, hooded above
  v += 10 * bell(Math.hypot((q - 118) / 20, (h - 978) / 27)) - 4.5 * bell(Math.hypot((q - 86) / 25, (h - 992) / 28));      // the hip points, the hollow inside them
  v += -3.0 * bell((q - 78) / 16) * bell((h - 960) / 34);
  return v;
};
export const torso = () => custom((x, y, z) => trunkD(x, y, z), [30, 270, -5], 380, 'own', 1.9);

// the shoulders: the slope from the neck, the blade behind, the cap over the joint, the chest's muscle running out to the arm
export const shoulders = () => {
  const n = []; for (const [s, k] of [[-1, 'right'], [1, 'left']]) { const S = J(k, 'shoulder'), l = s > 0 ? 15 : 0;
    n.push(roundCone(A(s * 30, 1476, -66), add(S, [s * -34, 14, -4]), 34, 41), ellipsoid(add(S, [s * -6, -8, 1]), null, [51, 60, 49]), roundCone(A(s * 96, 1360, 14), add(S, [s * -10, 0, 14]), 42, 36), ellipsoid(A(s * 84, 1370 + l, -66), null, [66, 70, 50])); }
  return n;
};
// the collarbones, as ridges on what lies there: millimetres outwards
const BONES = [[-1, 0], [1, 9]].map(([s, l]) => [A(s * 12, 1391, 0), A(s * 62, 1399 + l * 0.4, 0), A(s * 142, 1424 + l, 0)]);
export const collar = (x, y, z) => { if (z < -30) return 0; let v = 0; for (const B of BONES) { let b = 1e9, t0 = 0; for (let i = 0; i < 2; i++) { const [p, q] = [B[i], B[i + 1]], ux = q[0] - p[0], uy = q[1] - p[1], t = clamp(((x - p[0]) * ux + (y - p[1]) * uy) / (ux * ux + uy * uy)), d = Math.hypot(x - p[0] - t * ux, y - p[1] - t * uy); if (d < b) { b = d; t0 = i + t; } } v += (10 - 3 * t0) * bell(b / 8) - 5.0 * bell((b - 20) / 10) * (y > 510 ? smooth(0, 0.5, t0) * smooth(1.7, 1.1, t0) : 0.25); } return v; };

// a frame along a bone: L(p) -> [along 0..1 from a to b, towards `front`, towards the side]
const bone = (a, b, front) => { const t = norm(sub(b, a)), f = norm(mad(front, t, -dot(front, t))), s = cross(t, f), l = dist(a, b); return { a, b, t, f, s, l, P: (u, x = 0, y = 0) => add(add(mad(a, t, u * l), mul(f, x)), mul(s, y)), ax: [t, f, s] }; };
export { bone };

// ---- an arm: from a round end inside the sleeve to the wrist, where the hand's own stump goes on (stump: its two cones, in P)
export function arm(k, wrist, stump, { from, bend, sleeve }) {
  const S = J(k, 'shoulder'), E = J(k, 'elbow'), up = bone(S, E, bend), lo = bone(E, wrist, bend), side = k === 'right' ? 1 : -1;   // bend: where the elbow's point looks
  const upper = union(16, roundCone(up.P(from), up.P(0.90), 42, 37), ellipsoid(up.P(0.62, -13), up.ax, [92, 35, 36]), ellipsoid(up.P(0.60, 14), up.ax, [90, 32, 36]));
  const fore = union(16, roundCone(lo.P(0.02), lo.P(0.86), 36, 25), ellipsoid(lo.P(0.20, -5, side * 15), lo.ax, [82, 33, 27]), ellipsoid(lo.P(0.24, 4, -side * 13), lo.ax, [88, 34, 28]), roundCone(lo.P(0.55, 0, side * 7), lo.P(0.93, 0, side * 8), 23, 19), roundCone(lo.P(0.55, 0, -side * 7), lo.P(0.93, 0, -side * 9), 23, 18));
  const tip = union(9, roundCone(up.P(0.93, 20), lo.P(0.06, 24), 19, 17), ellipsoid(up.P(0.97, 4, 28), up.ax, [20, 19, 13]), ellipsoid(up.P(0.97, 4, -28), up.ax, [20, 19, 13]));   // the elbow: its point and the two knobs beside it
  return { node: lying(union(20, union(k === 'left' ? 11 : 16, upper, fore), tip, stump), 22), up, lo, E, wrist, sleeve };
}

// ---- a leg: thigh from inside the shorts, knee, shin and calf, ankle; front: where the kneecap looks
export function leg(k, { front, shinFront, ankle, from = 0.40 }) {
  const H = J(k, 'hip'), K = add(J(k, 'knee'), k === 'right' ? [0, 0, -20] : [0, 0, -9]), N = ankle || J(k, 'ankle'), th = bone(H, K, front), sh = bone(K, N, shinFront), m = k === 'right' ? 1 : -1, inn = (b, y) => (dot(b.s, [m, 0, 0.0]) > 0 || (Math.abs(dot(b.s, [m, 0, 0])) < 0.2 && dot(b.s, [0, 0, 1]) > 0) ? y : -y);
  const I = y => inn(sh, y), IT = y => inn(th, y);
  const thigh = union(26, roundCone(th.P(from), th.P(0.93), 77, 51), ellipsoid(th.P(0.60, 20), th.ax, [150, 56, 60]), ellipsoid(th.P(0.84, 20, IT(26)), th.ax, [54, 28, 24]), ellipsoid(th.P(0.78, 18, IT(-26)), th.ax, [62, 28, 24]));
  const knee = union(9, ellipsoid(th.P(0.985, 2), th.ax, [46, 45, 49]), ellipsoid(sh.P(0.045, 2), sh.ax, [36, 43, 47]), ellipsoid(add(th.P(0.985, 48.5), mul(sh.t, -3)), [norm(add(th.t, sh.t)), norm(sub(th.f, mul(norm(add(th.t, sh.t)), dot(th.f, norm(add(th.t, sh.t)))))), null].map((v, i, q) => v || cross(q[0], q[1])), [27, 12.5, 23]), roundCone(sh.P(0.03, 46), sh.P(0.105, 41), 7.5, 7), ellipsoid(sh.P(0.125, 38), sh.ax, [20, 11, 13]), ellipsoid(th.P(0.93, 40, IT(27)), th.ax, [30, 13, 11]), ellipsoid(th.P(0.91, 38, IT(-26)), th.ax, [30, 12, 10]));   // (the cap, its cord down to the shin's knob, the two pads above it)
  const calf = union(18, roundCone(sh.P(0.06), sh.P(0.95), 41, 28),  ellipsoid(sh.P(0.29, -24, I(16)), sh.ax, [92, 36, 31]), ellipsoid(sh.P(0.26, -22, I(-17)), sh.ax, [84, 34, 29]), ellipsoid(sh.P(0.50, -17, I(-2)), sh.ax, [100, 29, 32]));
  const cord = roundCone(sh.P(0.66, -26), sh.P(1.0, -38), 11, 7.5);
  const shin = roundCone(sh.P(0.12, 33, I(3)), sh.P(0.86, 22.5, I(5)), 11.5, 8.5);   // the shin's own edge: bone right under the skin
  return { th, sh, K, N, node: union(10, union(13, union(22, thigh, calf), knee, cord), shin) };
}

// ---- a foot in its own frame: X from the heel's back to the toes 0..258, Y up from the sole, Z towards the big toe; the
// ankle's joint at (60, 74, 0). toes: how far they are drawn down
export const TOES = [{ z: 30, len: 41, r: [13.4, 11.7, 11.2], tip: 257, y: [17, 15.5, 12.8] }, { z: 6.3, len: 33, r: [8.6, 7.5, 7.2], tip: 254, y: [18, 18.5, 9.6] }, { z: -11.4, len: 29, r: [8.2, 7.0, 6.8], tip: 245, y: [17, 17.5, 9] }, { z: -28, len: 25, r: [8.0, 6.7, 6.5], tip: 233.5, y: [15.5, 15.8, 8.4] }, { z: -44, len: 21, r: [8.0, 7.0, 6.6], tip: 217, y: [13.5, 13.6, 8.2] }];
export function foot(joint, t, u, m) {
  const ax = [t, u, m], P = (x, y, z) => add(joint, add(mul(t, x - 60), add(mul(u, y - 74), mul(m, z)))), L = p => { const d = sub(p, joint); return [dot(d, t) + 60, dot(d, u) + 74, dot(d, m)]; };
  const tilt = (a, b, c) => { const e0 = norm(add(mul(t, a[0]), add(mul(u, a[1]), mul(m, a[2])))); let e1 = add(mul(t, b[0]), add(mul(u, b[1]), mul(m, b[2]))); e1 = norm(mad(e1, e0, -dot(e1, e0))); return [e0, e1, cross(e0, e1)]; };
  const E = (c, r, a) => ellipsoid(P(...c), a ? tilt(...a) : ax, r), R = (a, b, ra, rb) => roundCone(P(...a), P(...b), ra, rb);
  const heel = union(12, E([33, 29, 0], [33, 29, 31]), E([22, 52, 0], [19, 34, 19]), R([14, 66, 0], [17, 104, 0], 9.5, 8));
  const ankle = union(16, E([52, 72, 1], [28, 33, 27]), R([50, 80, 0], [42, 104, 0], 26, 26));
  const top = union(20, R([72, 66, 3], [136, 42, 11], 27, 21), R([136, 42, 11], [198, 20, 20], 21, 15), E([112, 38, -8], [70, 26, 33], [[1, -0.16, 0], [0.16, 1, 0]]), R([120, 34, -15], [186, 18, -27], 22, 12));
  const sole = union(16, R([44, 18, -13], [150, 14.5, -31], 18, 14), E([174, 15, -31], [30, 14.5, 16]), E([194, 17, 26], [29, 17, 20]), E([192, 15, 0], [27, 14.5, 26]), R([40, 24, 10], [180, 22, 24], 20, 15));
  let f = union(15, heel, ankle, top, sole); f = diff(16, f, E([112, -19, 37], [58, 38, 32])); f = union(7, f, R([10, 52, 0], [13, 116, 0], 8.5, 7)); f = diff(9, f, union(0, E([31, 84, 27], [11, 26, 9]), E([29, 78, -26], [10, 24, 8])));   // the arch; the heel's cord, a hollow each side of it
  const bones = [E([62, 85, 25.5], [13, 15, 11.5]), E([49, 70, -26.5], [13, 16, 11.5]), E([142, 20, -36], [14, 10, 8]), E([117, 38, 29], [15, 10, 7])];   // the ankle's two bones, the inner higher and further forward; the little toe's bone, the arch's keystone
  f = union(7, f, ...bones);
  const nails = [], toe = TOES.map((q, i) => {
    const lean = i ? -0.05 * i : -0.10, b = q.tip - q.len, at = (x, y) => [x, y, q.z + lean * (x - b) * (i ? 0.6 : 1) * (i === 4 ? -0.4 : 1)], p0 = at(b - 17, q.y[0] + 1), p1 = at(b + q.len * (i ? 0.42 : 0.48), q.y[1]), p2 = at(q.tip - q.r[2] * 0.98, q.y[2]);
    nails.push({ p1: P(...p1), p2: P(...p2), r: q.r, big: !i });
    return union(3, R(p0, p1, q.r[0], q.r[1]), R(p1, p2, q.r[1] * 0.97, q.r[2]), E([p2[0] - 2.5, p2[1] - 0.6, p2[2]], [q.r[2] * 1.32, q.r[2] * 0.93, q.r[2] * 1.07]));
  });
  // the toes are joined to the foot one by one, and never to each other
  const F0 = f, node = union(0, ...toe.map((q, i) => union(i ? 7 : 9, F0, q)));
  const fine = (x, y, z) => { const [X, Y, Z] = L([x, y, z]); if (X < 88 || X > 226 || Y < 12) return 0; const on = smooth(16 + 0.30 * (190 - X), 26 + 0.32 * (190 - X), Y); let d = 0; for (const [i, q] of TOES.entries()) { const X0 = q.tip - q.len, z0 = mix(6 + 1.5 * i, q.z, smooth(90, 200, X)); d -= on * (i ? 0.8 : 1.7) * bell((Z - z0) / (i ? 3.0 : 3.8)) * smooth(96, 150, X) * smooth(X0 + 4, X0 - 14, X); } d -= on * 0.5 * bell((Z - 14 - 9 * Math.sin(X / 26)) / 2.4) * smooth(96, 120, X) * smooth(186, 160, X); return d; };
  return { node: displace(node, fine, 3.4), P, L, nails, joint };
}

// ---- the skin's paint away from the face: redder where it lies over bone, pressed or folded; bluish over a vein
const N1 = noise3(41), N2 = noise3(43), skin = lin('#c9936f'), red = lin('#ad4f3a'), pale = lin('#dfb196'), blue = lin('#8f8a86'), tan = lin('#a56c43');
// (blood lies unevenly under it: patches a hand's breadth wide, redder and yellower ones, and a finer marbling in them)
export function tone(p, { flush = 0, vein = 0, light = 0, sunned = 0 } = {}) {
  const slow = fbm(N1, p[0] * 0.016, p[1] * 0.016, p[2] * 0.016, 3), warm = fbm(N2, p[0] * 0.022 + 7, p[1] * 0.022, p[2] * 0.022, 2), fine = fbm(N2, p[0] * 0.07, p[1] * 0.07, p[2] * 0.07, 2);
  let c = mix3(skin, pale, clamp(light)); c = mix3(c, tan, clamp(0.58 * sunned * (1 + 0.6 * warm))); c = mix3(c, red, clamp(0.08 + 0.32 * slow + 0.14 * fine + 0.80 * flush)); c = mix3(c, blue, 0.5 * clamp(vein)); const k = 1 + 0.07 * fine + 0.09 * warm; return [c[0] * k, c[1] * k * (1 + 0.05 * warm), c[2] * k * (1 - 0.06 * warm)];
}
// the T-shirt's neck in P, under 0 where it is open (person-wear.mjs cuts along it, person-parts.mjs draws the skin in beside it)
export const vneck = (x, y, z) => {   // under 0: open. A round neck: in front an oval that reaches a hand's breadth under the throat's notch, over the shoulders beside the neck, behind just under its root
  const a = Math.abs(x - 30) / 1.13, front = y < 562 ? Math.hypot(a, (y - 562) * 1.02) - 66 : a - 66, back = Math.max(566 - 0.0016 * a * a - y, a - 66);
  return mix(back, front, smooth(-75, -20, z));
};
export { J, N1, N2 };
