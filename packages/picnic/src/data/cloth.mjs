// The clothes: shells of the body's core inflated by 5 to 15 mm inside region masks, cut by planes with hems of real
// thickness (the cut's ring), slack where the cloth hangs (more at the sides, where it sags onto the blanket, less over
// the chest); a pale linen shirt with short sleeves, sand chino shorts, and the mustard knit jumper rolled under the
// head. Masks are fields too: negative inside the region. Stage B: folds where the body bends and where the cloth lies
// on the blanket (radiating from the armpits and the crotch, bunched at the waist and at the raised thigh's hip, long
// drapes down the sides onto the wool), the shirt's placket (a strip standing proud, its overlap a step) with six
// buttons and a collar band rolled round the neck, the seams (the armholes, the shorts' outer seams) as soft ridges and
// the hems as turned bands with their stitch line: every fold a millimetre or more across several millimetres, so the
// 3 mm cells and the field's normals carry it.
import { roundCone, capsule, sphere, ellipsoid, union, inter, diff, custom, offset, displace, noise3, norm, sub, dot, add, mul, cross } from './sdf.mjs';

export function clothFields(P, D) {
  const { W, U, Rv, axes, knees: K } = P, UP = [0, 1, 0], nS = noise3(61), nF = noise3(67);
  const C = D.PERSON.chest;
  const local = (x, y, z) => { const dx = x - C[0], dz = z - C[2]; return [dx * U[0] + dz * U[2], dx * Rv[0] + dz * Rv[2], y]; };
  // along a part's axis: how far (0 at its start, metres) and how far off it
  const along = (a, b) => { const d = norm(sub(b, a)), L = Math.hypot(...sub(b, a)); return (x, y, z) => { const p = sub([x, y, z], a), t = dot(p, d), q = sub(p, mul(d, t)); return [t, Math.hypot(...q), L]; }; };
  const upL = along(K.shL, K.elL), upR = along(K.shR, K.elR), thL = along(K.hipL, K.knL), thR = along(K.hipR, K.knR);
  // the slack: how far the cloth stands off the core; folds as noise, radial at the armpits, bunched at the waist
  const slack = (base, sag, fold) => (x, y, z) => {
    const [a, r, n] = local(x, y, z);
    const side = Math.min(1, Math.max(0, (0.13 - n) / 0.09));   // (lower on the body: hanging onto the blanket)
    return base + sag * side + fold * (0.6 * nS(a * 28, r * 28, n * 10) + 0.4 * nF(a * 9 + r * 4, r * 60, n * 30));
  };
  const ss = (e0, e1, v) => { const t = Math.min(1, Math.max(0, (v - e0) / (e1 - e0))); return t * t * (3 - 2 * t); }, gs = (v, w) => Math.exp(-((v / w) ** 2));
  const TAU = 2 * Math.PI;
  // folds radiating from a point (a, r) of the body's plan towards (ta, tr): ridges by the angle round it, in a fan
  // about that direction, fading in from the point and out by reach
  const radial = (a0, r0, ta, tr, count, reach, amp, ph) => (a, r) => {
    const da = a - a0, dr = r - r0, d = Math.hypot(da, dr) + 1e-9, ang = Math.atan2(dr, da), fan = Math.max(0, (da * ta + dr * tr) / d);
    return amp * Math.sin(ang * count + ph + 2 * nF(da * 9, dr * 9, ph)) * ss(0.015, 0.045, d) * gs(d, reach) * fan * fan;
  };
  const pitL = radial(0.075, -0.165, -0.6, 0.8, 9, 0.08, 0.0018, 0.4), pitR = radial(0.075, 0.165, -0.6, -0.8, 9, 0.08, 0.0018, 2.1);
  const crotch = radial(-0.455, 0.0, 0.8, 0, 9, 0.08, 0.0016, 1.3);
  const pos = v => (v + Math.sqrt(v * v + 1e-7)) * 0.5;   // (a fold that only stands out: over the shorts, so they never show through)
  // the shirt: the torso from the waist to the collar, the sleeves to half the upper arm
  const shirtMask = custom((x, y, z) => {
    const [a, r] = local(x, y, z);
    const torso = Math.max(a - 0.205, -0.37 - a, Math.abs(r) - 0.215);
    const [tl, dl, Ll] = upL(x, y, z), [tr, dr, Lr] = upR(x, y, z);
    const sl = Math.max(tl - 0.46 * Ll, -tl - 0.08, dl - 0.085), sr = Math.max(tr - 0.46 * Lr, -tr - 0.08, dr - 0.085);
    // the collar's opening: an oval round the neck's base
    const neck = 0.075 - Math.hypot((a - 0.2) * 1.2, r);
    return Math.max(Math.min(torso, sl, sr), neck);
  }, C, 1e9, 'shirt');
  const baseS = slack(0.0075, 0.006, 0);
  const shirtSlack = (x, y, z) => {
    const [a, r, n] = local(x, y, z), side = Math.min(1, Math.max(0, (0.13 - n) / 0.09)), top = 1 - side;
    let d = baseS(x, y, z), fo = 0;
    // folds: soft wrinkles all over, from the armpits, bunched over the waist, long drapes where the sides lie on the blanket
    fo += 0.0021 * (0.6 * nS(a * 28, r * 28, n * 10) + 0.4 * nF(a * 9 + r * 4, r * 60, n * 30));
    fo += (pitL(a, r) + pitR(a, r)) * top;
    fo += 0.0016 * Math.sin(a * TAU / 0.034 + 2.5 * nS(r * 7, a * 3, 1.7)) * ss(-0.24, -0.32, a) * gs(r, 0.16);
    fo += 0.0024 * Math.sin(a * TAU / 0.065 + 3 * nF(a * 5, r * 2, 4.2)) * side * ss(0.06, 0.13, Math.abs(r)) * (1 - ss(0.17, 0.205, a));
    const over = ss(-0.18, -0.22, a); d += fo * (1 - over) + pos(fo) * over;
    // the placket: a strip 3.2 cm wide down the front standing 1.2 mm proud, its overlap's edge (the wearer's left) a step
    const e = r - 0.004, onFront = ss(0.11, 0.15, n) * (1 - ss(0.16, 0.19, a));
    d += onFront * (0.0012 * ss(-0.019, -0.0155, e) * ss(0.0175, 0.0145, e) + 0.0006 * gs(e - 0.0125, 0.0025));
    // the collar band rolled round the neck's opening; the sleeves' hems turned up; the armhole seam; the shirt's hem
    const nk = Math.hypot((a - 0.2) * 1.2, r) - 0.075;
    d += 0.0042 * gs(nk - 0.012, 0.011) * ss(0.0, 0.004, nk) - 0.0007 * gs(nk - 0.027, 0.0022);
    for (const [t, dd, L] of [upL(x, y, z), upR(x, y, z)]) if (dd < 0.11) {
      d += 0.0012 * ss(0.46 * L - 0.024, 0.46 * L - 0.020, t) - 0.0006 * gs(t - (0.46 * L - 0.017), 0.0022);   // (the hem)
      d -= 0.0008 * gs(t - 0.022, 0.0028) * ss(0.11, 0.08, dd);   // (the armhole's seam)
      d += 0.0014 * Math.sin(t * TAU / 0.032 + 2 * nS(t * 9, dd * 9, 2.2)) * ss(0.20, 0.05, t) * 0.6;   // (gathered under the arm)
    }
    d += 0.0010 * ss(-0.345, -0.352, a) - 0.0005 * gs(a + 0.348, 0.0025);
    return d;
  };
  const shirtBase = offset(P.core, shirtSlack);
  const buttons = [];
  for (let k = 0; k < 6; k++) { const a = 0.17 - k * 0.088; buttons.push(ellipsoid(W(a, 0.004, 0.0), [U, Rv, UP], [0.0055, 0.0055, 0.0025], 'button')); }
  // (each button lifted onto the shirt's top: found by marching down to the surface at its place, below)
  const shirt = inter(0.003, shirtBase, shirtMask);
  // the shorts: the pelvis from the waist, the legs to mid-thigh
  const shortsMask = custom((x, y, z) => {
    const [a, r] = local(x, y, z);
    const pelvis = Math.max(a + 0.215, -0.47 - a, Math.abs(r) - 0.20);
    const [tl, dl, Ll] = thL(x, y, z), [tr, dr, Lr] = thR(x, y, z);
    const ll = Math.max(tl - 0.52 * Ll, -tl - 0.05, dl - 0.13), lr = Math.max(tr - 0.52 * Lr, -tr - 0.05, dr - 0.13);
    return Math.min(pelvis, ll, lr);
  }, C, 1e9, 'shorts');
  const baseH = slack(0.005, 0.004, 0.0010), dR = norm(sub(K.knR, K.hipR)), dL = norm(sub(K.knL, K.hipL));
  const shortsSlack = (x, y, z) => {
    const [a, r, n] = local(x, y, z), top = 1 - Math.min(1, Math.max(0, (0.13 - n) / 0.09));
    let d = baseH(x, y, z) + crotch(a, r) * top;
    const [tl, dl, Ll] = thL(x, y, z), [tr, dr, Lr] = thR(x, y, z);
    // the raised thigh: the cloth bunched at the hip's crease, pulled in long folds along the thigh's top
    d += 0.0016 * Math.sin(tr * TAU / (0.040 + 0.012 * nF(tr * 4, dr * 4, 5.5)) + 4 * nS(tr * 5, dr * 12, 3.1)) * ss(0.20, 0.05, tr) * ss(0.15, 0.10, dr);
    // the legs' hems, turned up 3 cm with a step, and the outer seams along the thighs
    for (const [t, dd, L, sd, hip, ax] of [[tl, dl, Ll, -1, K.hipL, dL], [tr, dr, Lr, 1, K.hipR, dR]]) if (dd < 0.15) {
      d += 0.0018 * ss(0.52 * L - 0.034, 0.52 * L - 0.030, t) - 0.0006 * gs(t - (0.52 * L - 0.027), 0.0022);
      const q0 = sub([x, y, z], hip), q = sub(q0, mul(ax, dot(q0, ax))), out = dot(q, mul(Rv, sd)) / Math.max(1e-6, Math.hypot(...q));
      d += 0.0007 * gs(out - 1, 0.035) * ss(0.02, 0.06, t);
    }
    return d;
  };
  const shorts = inter(0.003, offset(P.core, shortsSlack), shortsMask);
  // the jumper: a knit roll across the body under the head, its turns as a shallow spiral, its knit as bumps
  const jc = W(0.36, 0, 0.058), jL = 0.21, jR = 0.056, nK = noise3(71);
  const roll = custom((x, y, z) => {
    const p = sub([x, y, z], jc), t = dot(p, Rv), q = sub(p, mul(Rv, t)), r = Math.hypot(...q);
    const ang = Math.atan2(dot(q, UP), dot(q, U));
    const spiral = 0.004 * Math.sin(ang + r * 140) * Math.min(1, Math.max(0, (jL - Math.abs(t)) / 0.02));
    const knit = 0.0012 * Math.sin(t * 900) * Math.sin(ang * 70) + 0.002 * nK(t * 40, ang * 3, r * 50);
    const cyl = Math.max(r - jR - spiral - knit, Math.abs(t) - jL);
    return cyl;
  }, jc, jL + jR + 0.02, 'jumper');
  const jumper = inter(0.01, roll, custom((x, y, z) => P.back - 0.004 - y, jc, 1e9, 'jumper'));
  return { shirt, shorts, jumper, buttons, shirtMask, shortsMask, local, jc };
}
