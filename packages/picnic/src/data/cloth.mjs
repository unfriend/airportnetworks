// The clothes (stage A, coarse): shells of the body's core inflated by 5 to 15 mm inside region masks, cut by planes
// with hems of real thickness (the cut's ring), slack where the cloth hangs (more at the sides, where it sags onto the
// blanket, less over the chest), a placket of six buttons; a pale linen shirt with short sleeves, sand chino shorts,
// and the mustard knit jumper rolled under the head. Masks are fields too: negative inside the region.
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
  const shirtBase = offset(P.core, slack(0.007, 0.006, 0.0025));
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
  const shorts = inter(0.003, offset(P.core, slack(0.005, 0.004, 0.002)), shortsMask);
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
