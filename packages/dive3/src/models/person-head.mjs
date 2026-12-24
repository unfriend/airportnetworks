// The person's head, neck and open collar's chest as one field, in millimetres of the body's frame P (person.mjs): a made-up
// adult, sculpted from measures (docs/history/all-the-way-in-3/03-body.md, 3.4) in the head's own frame, x to the person's
// left, y to the crown, z out of the face, 0 midway between the ears' openings. The ear and the lips' rolls began as
// the picnic's (packages/picnic/src/data/head.mjs, our own). No photograph and no real person stands behind it.
import { add, sub, mul, mad, dot, cross, norm, clamp, mix, smooth, bell, lin, mix3, noise3, fbm, smin, smax } from '../../../../tools/forms/math.mjs';
import { roundCone, ellipsoid, custom, union, diff, displace, compile } from '../../../../tools/forms/field.mjs';

const smile = x => (x > 0 ? 0.6 : 1.7);   // how far a corner of the mouth is drawn up, mm
const ell = (x, y, z, a, b, c) => { const k0 = Math.hypot(x / a, y / b, z / c), k1 = Math.hypot(x / (a * a), y / (b * b), z / (c * c)), m = Math.min(a, b, c); return k1 > 1e-12 ? (k0 < 1 ? Math.max(k0 * (k0 - 1) / k1, (k0 - 1) * m) : k0 * (k0 - 1) / k1) : -m; };
const seg = (px, py, ax, ay, bx, by) => { const ux = bx - ax, uy = by - ay, t = clamp(((px - ax) * ux + (py - ay) * uy) / (ux * ux + uy * uy)); return [Math.hypot(px - ax - t * ux, py - ay - t * uy), t]; };

// the head's frame in P: turned to the person's right, then the chin towards the chest
export function headFrame(ears, turnRight, chinDown) {
  const a = turnRight * Math.PI / 180, b = chinDown * Math.PI / 180, tilt = v => [v[0], v[1] * Math.cos(b) - v[2] * Math.sin(b), v[1] * Math.sin(b) + v[2] * Math.cos(b)];
  const l = tilt([Math.cos(a), 0, Math.sin(a)]), c = tilt([0, 1, 0]), f = tilt([-Math.sin(a), 0, Math.cos(a)]);
  return { O: ears, l, c, f, H: p => add(ears, add(mul(l, p[0]), add(mul(c, p[1]), mul(f, p[2])))), D: v => add(mul(l, v[0]), add(mul(c, v[1]), mul(f, v[2]))), L: p => { const d = sub(p, ears); return [dot(d, l), dot(d, c), dot(d, f)]; } };
}

// the brows: 0..1 at a place of the face (one sits a little higher)
export const browLine = (u, s) => [s * (12.5 + 35 * u), 25.5 + 10.5 * u - 13 * u * u + (s > 0 ? 1.3 : 0)];
const brow = (x, y) => { const s = x < 0 ? -1 : 1, u = (Math.abs(x) - 12.5) / 35; if (u < -0.1 || u > 1.1) return 0; const e = y - browLine(clamp(u), s)[1], w = 4.4 * (1 - 0.72 * u * u); return bell(e / w * 1.5) * smooth(-0.08, 0.10, u) * smooth(1.06, 0.72, u); };
export function head(fr, more = []) {
  const { H, D, O, l, c, f } = fr, AX = [l, c, f], X = (x, y, z) => { const a = x - O[0], b = y - O[1], d = z - O[2]; return [a * l[0] + b * l[1] + d * l[2], a * c[0] + b * c[1] + d * c[2], a * f[0] + b * f[1] + d * f[2]]; };
  const frame = (a, b) => { const e0 = norm(D(a)); let e1 = D(b); e1 = norm(mad(e1, e0, -dot(e1, e0))); return [e0, e1, cross(e0, e1)]; };
  const E = (p, r, ax) => ellipsoid(H(p), ax ? frame(...ax) : AX, r), R = (a, b, ra, rb) => roundCone(H(a), H(b), ra, rb), both = fn => [fn(1), fn(-1)];
  const local = (fn, p, rad, lip = 1.6) => custom((x, y, z) => { const q = X(x, y, z); return fn(q[0], q[1], q[2]); }, H(p), rad, 'own', lip);

  // ---- the skull: the brain's case, the forehead's front plane, flatter temples
  const cranium = union(22, E([0, 33, -9], [74, 95, 92]), E([0, 56, 30], [54, 49, 52]), E([0, 58, -14], [68, 65, 80]));
  // ---- the middle of the face, the teeth's arch, the cheekbones and the arch back to the ear, the soft cheek under it
  const mid = [E([0, -20, 36], [44, 42, 52]), E([0, -58, 50], [29, 31, 40])];
  mid.push(...both(s => E([s * 43, -9, 58], [22, 13, 12.5], [[s * 0.78, 0.10, -0.62], [0, 1, 0]])), ...both(s => R([s * 55, -5, 46], [s * 65, 0, 9], 9, 7.5)));
  const cheek = both(s => E([s * 34, -36, 48], [25, 34, 26], [[1, 0, 0], [s * 0.20, 1, 0]]));
  // ---- the jaw: up to the ear, along to the chin; the chin's two bosses; the floor of the mouth behind it
  const jaw = [...both(s => R([s * 59, -14, -2], [s * 50, -57, 8], 9.5, 9)), ...both(s => R([s * 50, -57, 8], [s * 14, -87.5, 69], 9, 11)), E([0, -84, 74.5], [16, 14, 14]), ...both(s => E([s * 6.5, -88, 74.5], [10.5, 10.5, 11.5])), E([0, -77, 36], [35, 14, 40]), ...both(s => E([s * 47, -42, 22], [13, 34, 30], [[1, 0, 0], [0, 1, 0.32]]))];
  let h = union(22, cranium, union(22, mid), union(20, jaw)); h = union(20, h, union(0, cheek));
  // ---- the brow: a bar over each eye, dropping outwards, and the flat between them
  h = union(13, h, E([0, 27, 82], [15, 10, 10.5]), ...both(s => R([s * 13, 26, 82.5], [s * 45, 25, 64], 8, 6.5)));
  // ---- the eyes: the hollow under the brow, deepest at the nose; the ball; the lower lid, and the upper lid's edge over it
  h = diff(18, h, union(0, both(s => E([s * 30, 11, 99.5], [19, 12, 15], [[1, 0, -s * 0.42], [0, 1, 0]]))));
  const lash = (x, s) => { const t = (s * x - 30.5) / 14.5; return 3.4 + 4.6 * t * t + 1.0 * t + (s > 0 ? 0 : 0.3); }, eyeC = s => [s * 30.5, 8, 68.5];
  const lid = (s, up) => local((x, y, z) => { const p = eyeC(s), d = Math.hypot(x - p[0], y - p[1], z - p[2]), e = lash(x, s) - y; return up ? smax(d - 14.1, e, 0.7) : smax(d - 12.7, -e - 3, 1); }, eyeC(s), 15, 1.5);
  h = union(3.6, h, ...both(s => lid(s, false)), ...both(s => lid(s, true)));
  // (the lids' corners: the skin draws in to the nose)
  // ---- the nose: a straight ridge from the root to the tip, its side walls, a tip of two soft domes, the wings, the bridge between
  const tip = 1.1;   // (nothing in a face is quite in the middle)
  const nose = union(6, R([0, 17, 84.5], [0.3, -8, 95.5], 5.6, 5.4), R([0.3, -8, 95.5], [tip, -24, 103.4], 5.4, 6.4), E([tip, -26.5, 102.4], [9.0, 8.2, 8.6]), ...both(s => E([tip + s * 3.4, -26.5, 104.2], [6.2, 6.4, 6.6])));
  const side = both(s => E([s * 7, -12, 88], [9, 24, 9], [[1, 0, s * 0.7], [0, 0.9, 0.42]]));
  const wing = both(s => E([tip * 0.6 + s * 12.0, -30.0, 93.2], [5.6, 7.4, 9.6], [[s * 1, 0, 0.42], [0, 1, 0]]));
  h = union(9, h, union(0, side)); h = union(6, h, nose); h = union(5, h, union(0, wing), R([tip, -31.5, 103], [0.3, -40.5, 91.5], 4.2, 5.6));
  h = diff(2.6, h, union(0, both(s => E([tip * 0.8 + s * 8.0, -36.8, 97.2], [2.7, 5.0, 5.2], [[1, s * 0.10, s * 0.28], [-s * 0.18, 1, 0.24]]))));
  // ---- the lips: two rolls on the teeth's arch, the upper with its bow, the lower fuller; they lie on each other, the corners a little up, one more
  const roll = (y0, z0, yb, zb, r0, r1, half, bow) => (x, y, z) => {
    const t = clamp(x / half, -1, 1), a = Math.abs(t), cy = y0 + yb * t * t + bow * (1.5 * bell((a - 0.24) / 0.14) - 0.4 * bell(t / 0.12)) + smile(x) * a * a, cz = z0 - zb * t * t - 4.5 * Math.max(0, a - 0.72) ** 2 / 0.0784 + bow * 0.9 * bell(t / 0.2), r = mix(r0, r1, a * a), k = 1 / Math.sqrt(1 + (2 * zb * t / half) ** 2), e = Math.max(0, Math.abs(x) - half);
    return Math.hypot((y - cy) * (y > cy ? 0.94 : 1), (z - cz) * k, e) - r;
  };
  const lips = union(1.8, local(roll(-52.6, 92.6, -4.0, 9.2, 5.3, 2.7, 25.5, 0.8), [0, -53, 90], 34, 1.7), local(roll(-63.6, 90.3, 6.2, 8.2, 6.4, 2.7, 24, 0), [0, -62, 88], 33, 1.7));
  h = union(4.5, h, lips);
  // ---- the ears
  const ears = both(s => ear(fr, s)); h = union(4.5, h, ...ears.map(e => e.node));
  // ---- the neck and what the collar shows of the chest come from the body
  h = union(17, h, ...more);

  // ---- the fine forms, moved in or out by up to two millimetres (plus: in)
  const nz = noise3(23), fine = (x0, y0, z0) => {
    const [x, y, z] = X(x0, y0, z0); if (z < 26 || y > 100 || y < -125) return 0; let d = 0; const a = Math.abs(x), s = x < 0 ? -1 : 1;
    // the groove under the nose and its two columns
    const ph = smooth(-39, -41.5, y) * (1 - smooth(-46.5, -49.5, y)) * smooth(80, 86, z); d += ph * (1.0 * bell(x / 2.6) - 0.75 * bell((a - 5.0 - 0.10 * (-41 - y)) / 2.0));
    // the fold from the nose's wing past the mouth's corner: soft, one side deeper
    { const [q, t] = seg(a, y, 19.5, -30, 33.5, -61); const w = Math.sin(Math.PI * clamp(0.12 + 0.88 * t)) * smooth(60, 72, z); d += (s > 0 ? 0.95 : 0.8) * w * bell(q / 3.0); }
    // the wing's own edge against the cheek
    { const q = Math.hypot((a - 12.2) / 1.0, (y + 29.5) / 1.18); d += 0.8 * bell((q - 7.6) / 1.5) * smooth(-36, -31, y) * smooth(8, 13, a) * smooth(100, 94, z) * smooth(74, 82, z); }
    // the lids: the crease over the ball, the line of the lashes, a soft pouch below
    { const e = (a - 30.5) / 16, on = 1 - smooth(0.75, 1.1, Math.abs(e)); d += on * (1.1 * bell((y - 17.2 + 5.6 * e * e) / 1.7) + 0.7 * bell((y - lash(x, s) + 0.6) / 0.8) * smooth(70, 74, z) + 0.45 * bell((y + 5.5 - 5 * e * e) / 2.6)); }
    // the mouth: the line itself, drawn into the corners; the dip under the lower lip; the chin's faint middle
    { const t = a / 25.5, ly = -57.6 + 0.3 * bell(x / 3) - 0.5 * bell((a - 8) / 5) + smile(x) * t * t; if (t < 1.35) d += (1 - smooth(0.82, 1.12, t)) * (0.8 * bell((y - ly) / 1.5)) * smooth(66, 74, z) + 0.35 * bell((t - 1.04) / 0.2) * bell((y - ly) / 3.2) * smooth(62, 70, z); }
    d += 1.7 * bell((y + 76.5 - 0.0075 * x * x) / 4.2) * (1 - smooth(12, 24, a)) * smooth(70, 80, z) + 0.5 * bell(x / 2.4) * bell((y + 92) / 6) * smooth(80, 88, z);
    // hollows a face has: under the cheekbone, at the temple, beside the chin
    d += 1.2 * bell((a - 47) / 11) * bell((y + 34) / 13) * smooth(20, 40, z) + 1.3 * bell((a - 58) / 9) * bell((y - 32) / 15) * smooth(20, 36, z) + 1.0 * bell((a - 25) / 7) * bell((y + 84) / 8) * smooth(50, 64, z);
    return d + 0.12 * fbm(nz, x * 0.09, y * 0.09, z * 0.09, 2);
  };
  h = displace(h, fine, 2.6);

  // ---- the paint at a point of the skin: colour, gloss, wetness; keep: how much a triangle is worth there
  const skin = lin('#d09a78'), red = lin('#b4583f'), pale = lin('#e0b092'), cool = lin('#b08a77'), lip = lin('#b46656'), dark = lin('#5a2c25'), jawc = lin('#b58668'), tan = lin('#b87f55');
  const n1 = noise3(5), paint = p => {
    const [x, y, z] = fr.L(p), a = Math.abs(x), s = x < 0 ? -1 : 1, front = smooth(20, 55, z); let col = mix3(mix3(skin, pale, 0.30 * bell((y - 72) / 20) * front), tan, 0.30 * bell((y - 44) / 22) * front + 0.22 * bell(x / 9) * bell((y + 4) / 20) * front), rough = 0.52, wet = 0.12;
    const t = x / 25.5, yt = -46.9 + (smile(x) - 6.8) * t * t + 1.3 * bell((a - 5.6) / 3) - 0.9 * bell(x / 2.2), yb = -70.0 + (10.6 + smile(x)) * t * t, v = smooth(0.8, -0.5, y - yt) * smooth(-0.8, 0.5, y - yb) * (1 - smooth(23.5, 27, a)) * smooth(74, 80, z);
    const flush = clamp(0.85 * bell((a - 41) / 15) * bell((y + 20) / 17) * front + 0.75 * bell(Math.hypot(x, y + 27) / 13) * smooth(92, 100, z) + 0.5 * bell(Math.hypot(a - 14, y + 30) / 7) * smooth(80, 90, z) + 0.35 * bell(Math.hypot(x, y + 91) / 12) * front);
    col = mix3(col, red, 0.62 * flush + 0.06 + 0.15 * fbm(n1, x * 0.04, y * 0.04, z * 0.04, 3)); col = mix3(col, cool, 0.55 * bell((a - 29) / 13) * bell((y - 4) / 12) * smooth(58, 68, z));
    col = mix3(col, jawc, 0.30 * smooth(-38, -62, y) * smooth(-108, -90, y) * front * (1 - 0.7 * bell(Math.hypot(a / 1.4, y + 57) / 14)) + 0.22 * bell((y + 43) / 5) * bell(x / 20) * smooth(80, 88, z));
    // folds and the nostrils' insides
    col = mix3(col, red, 0.4 * bell((y + 57.6) / 2.2) * (1 - smooth(22, 28, a)) * smooth(70, 78, z)); { const q = Math.hypot((a - 7.9) / 3.3, (z - 97.5) / 5.6); if (y < -29.5 && y > -45) col = mix3(col, dark, 0.92 * (1 - smooth(0.75, 1.1, q)) * smooth(-37.5, -34.5, y)); }
    col = mix3(col, lip, 0.92 * v); rough = mix(rough, 0.46, v); wet = mix(wet, 0.15, v); col = mix3(col, dark, 0.5 * v * (1 - smooth(0.62, 0.95, Math.abs(t))) * bell((y + 57.6 - smile(x) * t * t) / 1.15)); col = mix3(col, pale, 0.34 * (1 - v) * bell((y - yt - 1.4) / 1.3) * (1 - smooth(16, 24, a)) * smooth(78, 84, z)); col = mix3(col, red, 0.30 * bell(Math.hypot(a - 26, (y + 57) * 1.2) / 4.5) * smooth(66, 74, z)); { const m = v * bell((y + 57.6) / 1.5); rough = mix(rough, 0.7, m); wet *= 1 - 0.9 * m; }
    const shine = Math.max(bell(Math.hypot(x, y + 24) / 9) * smooth(98, 104, z), 0.7 * bell(x / 5) * smooth(12, 0, y) * smooth(-30, -20, y) * smooth(90, 96, z), 0.5 * bell((y - 52) / 16) * bell(x / 24)); rough = mix(rough, 0.40, shine); wet = mix(wet, 0.24, shine);
    // a dark strip of lashes, over the lower lid's edge
    { const e = (a - 30.5) / 14.5; if (Math.abs(e) < 1.05 && z > 60) col = mix3(col, lin('#2a1a14'), 0.9 * bell((y - lash(x, s) + 0.9) / 0.85) * (1 - smooth(0.85, 1.05, Math.abs(e)))); }
    { const b = brow(x, y); if (b > 0 && z > 40) col = mix3(col, lin('#4b3020'), 0.62 * b); }   // the brows' ground; the hairs lie on it
    let w = 1 + 3.2 * smooth(48, 70, z) * smooth(48, 30, y) * smooth(-110, -95, y) + 4 * bell(Math.hypot(a / 1.5, y + 57) / 13) * smooth(70, 80, z) + 7 * bell(Math.hypot(a, y + 33) / 14) * smooth(80, 90, z) + 2.5 * bell(Math.hypot(a - 30.5, y - 6) / 12) * smooth(60, 70, z);
    for (const e of ears) { const q = e.at(p); if (q.in > 0) { col = mix3(col, red, q.in * (0.42 + 0.3 * q.rim)); rough = mix(rough, 0.46, q.in); w = mix(w, 2.6, q.in); } }
    return { col, rough, wet, keep: w };
  };
  return { node: h, cranium, cranF: compile(cranium), paint, ears, X: p => fr.L(p) };
}

// an ear in its own frame (u up along it, b back from its front edge, n out of the head): a plate on an egg-shaped outline, the rim
// rolled round it, the inner fold with its two limbs, the bowl, the two small lobes at its mouth and the lobe
export function ear(fr, s) {
  const { D, H } = fr, tilt = 0.20, flare = s < 0 ? 0.50 : 0.42, eu = D([0, Math.cos(tilt), -Math.sin(tilt)]), b0 = D([0, -Math.sin(tilt), -Math.cos(tilt)]), sd = D([s, 0, 0]), eb = norm(add(mul(b0, Math.cos(flare)), mul(sd, Math.sin(flare)))), en = norm(mad(sd, eb, -dot(sd, eb))), o = H([s * 68.5, 1, 1]), OU = 4, OB = 15.5;
  const L = (x, y, z) => { const a = x - o[0], b = y - o[1], c = z - o[2]; return [a * eu[0] + b * eu[1] + c * eu[2], a * eb[0] + b * eb[1] + c * eb[2], a * en[0] + b * en[1] + c * en[2]]; };
  const outline = (u, b) => { const A = u > OU ? 32 : 30.5, B = u > OU ? 17.6 : 17.6 - 5.2 * smooth(0, -28, u - OU); return (Math.hypot((u - OU) / A, (b - OB) / B) - 1) * Math.min(A, B) * 0.92; };
  const folds = [[[-12, 17], [4, 22.5], 2.5, 2.8], [[4, 22.5], [18, 17], 2.8, 2.3], [[18, 17], [28, 8], 2.1, 1.4], [[16, 17], [12.5, 3], 2.1, 1.5]];
  const node = custom((x, y, z) => {
    const [u, b, n] = L(x, y, z), d2 = outline(u, b), dish = 2.2 + 1.6 * smooth(8, 26, b) * smooth(-14, 10, u), plate = Math.max(d2, Math.abs(n - dish) - 1.7), ang = Math.atan2(b - OB, u - OU), on = smooth(-0.95, -0.4, ang) * (1 - smooth(2.3, 2.9, ang)), rim = Math.hypot(d2 + 2.7, n - dish - 1.9) - 3.0 * (0.42 + 0.58 * on); let ah = 99;
    for (const [[u0, b0], [u1, b1], r0, r1] of folds) { const [q, t] = seg(u, b, u0, b0, u1, b1); ah = Math.min(ah, Math.hypot(q, n - dish - 1.2) - mix(r0, r1, t)); }
    let v = smin(smin(smin(plate, rim, 2.6), ah, 2.4), ell(u + 22, b - 11.5, n - 1.2, 9.2, 8.6, 4.2), 4); v = smin(smin(v, ell(u + 2, b + 0.2, n - 5, 6, 4.2, 3.6), 2), ell(u + 14, b - 11, n - 4, 3.4, 4.4, 3.2), 2);
    return smax(v, -ell(u + 2.5, b - 7.4, n - 6.4, 11.5, 8.0, 8.6), 2.2);
  }, o, 50, 'own', 1.7);
  // the crus: the rim's foot, running back into the bowl
  const at = p => { const [u, b, n] = L(...p), d = outline(u, b); return { in: (1 - smooth(0, 3, d)) * smooth(-9, -4, n) * (1 - smooth(16, 22, n)), rim: smooth(-7, -2, d), u, b, n }; };
  return { node, at, o, eu, eb, en, L: p => L(...p) };
}
