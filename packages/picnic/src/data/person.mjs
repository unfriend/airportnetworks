// The person's field (stage A: a coarse sculpt of every region, sized so the mesh comes out at its full triangle
// budget): one 1.70 m person on their back on the blanket, the head on a rolled jumper and turned 15 degrees to their
// right, the right knee raised with the foot flat, the left hand on the belly, the right arm along the side with the
// fingertips on the wool. Proportions are our own (as dive's body in spirit). Built in the body's own frame (a along the
// body from the chest, r to the person's right, n up), placed by PICNIC_DATA.toWorld; the head in a head frame (s up the
// head, rr to its right, f out of the face). The back, buttocks, calves, heels and the hand on the wool are flattened by a
// smooth blend with the blanket's plane. Every primitive carries a tag, the region its skin belongs to.
import { sphere, capsule, roundCone, ellipsoid, roundBox, plane, union, inter, diff, custom, offset, displace, prims, noise3, norm, cross, add, mul, sub, dot } from './sdf.mjs';

export function personFields(D) {
  const W = (a, r, n) => D.toWorld(a, r, n);
  const U = D.PERSON.u, Rv = D.PERSON.R, UP = [0, 1, 0];
  const dirL = (a, r, n) => norm([a * U[0] + r * Rv[0], n, a * U[2] + r * Rv[2]]);   // a body-frame direction in the scene's frame
  const back = D.PERSON.back;

  // ---- the head frame: tipped forward 12 degrees (the jumper under it), turned 15 degrees to the right
  const th = 12 * Math.PI / 180, tu = D.PERSON.turn * Math.PI / 180;
  let hs = norm(add(mul(U, Math.cos(th)), mul(UP, Math.sin(th)))), hf = norm(sub(mul(UP, Math.cos(th)), mul(U, Math.sin(th)))), hr = Rv;
  const hf2 = norm(add(mul(hf, Math.cos(tu)), mul(hr, Math.sin(tu)))), hr2 = norm(sub(mul(hr, Math.cos(tu)), mul(hf, Math.sin(tu))));
  hf = hf2; hr = hr2;
  const HC = W(0.355, 0.0, 0.208);   // the head's centre
  const H = (s, r, f) => add(HC, add(mul(hs, s), add(mul(hr, r), mul(hf, f))));
  const HAX = [hs, hr, hf];
  const head = [];
  // the skull and the face's masses
  head.push(ellipsoid(H(0.022, 0, -0.016), HAX, [0.100, 0.076, 0.098], 'face'));
  head.push(ellipsoid(H(-0.052, 0, 0.026), HAX, [0.072, 0.060, 0.072], 'face'));
  for (const sd of [-1, 1]) {
    head.push(roundCone(H(-0.025, sd * 0.060, -0.008), H(-0.100, sd * 0.012, 0.058), 0.022, 0.016, 'face'));   // the jaw
    head.push(ellipsoid(H(-0.008, sd * 0.050, 0.064), HAX, [0.018, 0.026, 0.020], 'face'));   // the cheekbones
  }
  head.push(sphere(H(-0.103, 0, 0.068), 0.021, 'face'));   // the chin
  head.push(capsule(H(0.036, -0.040, 0.086), H(0.036, 0.040, 0.086), 0.015, 'face'));   // the brow
  // the nose: bridge, tip, wings
  head.push(roundCone(H(0.014, 0, 0.100), H(-0.034, 0, 0.126), 0.0085, 0.0105, 'nose'));
  for (const sd of [-1, 1]) head.push(sphere(H(-0.036, sd * 0.0145, 0.110), 0.0085, 'nose'));
  // the lips: the upper as two arcs meeting at the bow, the lower fuller
  for (const sd of [-1, 1]) head.push(capsule(H(-0.057, sd * 0.003, 0.111), H(-0.061, sd * 0.023, 0.101), 0.0068, 'lip'));
  head.push(capsule(H(-0.071, -0.017, 0.103), H(-0.071, 0.017, 0.103), 0.0085, 'lip'));
  // the ears: a flat shell, the lobe, the rim
  for (const sd of [-1, 1]) {
    head.push(ellipsoid(H(0.002, sd * 0.077, -0.012), [hs, hr, hf], [0.031, 0.009, 0.019], 'ear'));
    head.push(sphere(H(-0.026, sd * 0.079, -0.006), 0.0075, 'ear'));
    head.push(capsule(H(0.028, sd * 0.082, -0.022), H(0.010, sd * 0.084, 0.002), 0.004, 'ear'));
  }
  let headF = union(0.012, head);
  // the eye sockets, then the closed lids in them (the sunglasses hide them; they stay sculpted for a look from the side)
  const sockets = [], lids = [];
  for (const sd of [-1, 1]) {
    sockets.push(sphere(H(0.012, sd * 0.032, 0.103), 0.019, 'face'));
    lids.push(ellipsoid(H(0.011, sd * 0.032, 0.088), HAX, [0.0135, 0.0175, 0.0125], 'face'));
  }
  headF = union(0.004, diff(0.012, headF, union(0, sockets)), lids);
  // the nostrils, the ears' hollows and the line of the mouth, carved
  const carve = [];
  for (const sd of [-1, 1]) {
    carve.push(ellipsoid(H(-0.044, sd * 0.009, 0.116), HAX, [0.0035, 0.0045, 0.004], 'nose'));
    carve.push(ellipsoid(H(-0.002, sd * 0.086, -0.010), [hs, hr, hf], [0.012, 0.005, 0.008], 'ear'));
  }
  carve.push(capsule(H(-0.065, -0.020, 0.112), H(-0.065, 0.020, 0.112), 0.0016, 'lip'));
  headF = diff(0.002, headF, union(0, carve));
  // the neck, from the upper back up behind the jaw
  const neck = roundCone(W(0.15, 0, 0.115), W(0.30, 0, 0.168), 0.060, 0.050, 'body');

  // ---- the torso
  const torso = [
    ellipsoid(W(0.040, 0, 0.112), [U, Rv, UP], [0.17, 0.155, 0.100], 'body'),
    ellipsoid(W(-0.160, 0, 0.094), [U, Rv, UP], [0.13, 0.135, 0.084], 'body'),
    ellipsoid(W(-0.330, 0, 0.098), [U, Rv, UP], [0.11, 0.168, 0.094], 'body'),
  ];
  for (const sd of [-1, 1]) {
    torso.push(sphere(W(0.140, sd * 0.180, 0.100), 0.054, 'body'));   // the deltoids
    torso.push(capsule(W(0.168, sd * 0.030, 0.150), W(0.150, sd * 0.165, 0.130), 0.014, 'body'));   // the collarbones
  }

  // ---- the arms: the left hand on the belly, the right arm along the side
  const shL = W(0.140, -0.185, 0.100), elL = W(-0.110, -0.300, 0.056), wrL = W(-0.170, -0.090, 0.192);
  const shR = W(0.140, 0.185, 0.100), elR = W(-0.140, 0.256, 0.050), wrR = W(-0.380, 0.270, 0.036);
  const arms = [
    roundCone(shL, elL, 0.047, 0.036, 'body'), roundCone(elL, wrL, 0.037, 0.025, 'body'), ellipsoid(add(mul(shL, 0.6), mul(elL, 0.4)), [norm(sub(elL, shL)), Rv, UP], [0.08, 0.05, 0.045], 'body'),
    roundCone(shR, elR, 0.047, 0.036, 'body'), roundCone(elR, wrR, 0.037, 0.025, 'body'), ellipsoid(add(mul(shR, 0.6), mul(elR, 0.4)), [norm(sub(elR, shR)), Rv, UP], [0.08, 0.05, 0.045], 'body'),
    ellipsoid(add(mul(elL, 0.6), mul(wrL, 0.4)), [norm(sub(wrL, elL)), Rv, UP], [0.07, 0.034, 0.03], 'body'),
    ellipsoid(add(mul(elR, 0.6), mul(wrR, 0.4)), [norm(sub(wrR, elR)), Rv, UP], [0.07, 0.034, 0.03], 'body'),
  ];
  // a hand: wrist w, along x (to the fingertips), the back of the hand y, the thumb's side z; curl bends the fingers
  function hand(w, x, y, z, curl) {
    const out = [], P = (a, b, c) => add(w, add(mul(x, a), add(mul(y, b), mul(z, c))));
    out.push(roundBox(P(0.050, 0, 0.002), [x, y, z], [0.046, 0.0125, 0.040], 0.011, 'hand'));
    for (let k = 0; k < 4; k++) {
      const off = -0.030 + k * 0.020, L = [0.046, 0.029, 0.023].map(v => v * [0.95, 1.05, 1, 0.82][k]), rr = [0.0098, 0.0085, 0.0075].map(v => v * [1, 1, 0.96, 0.88][k]);
      let p = P(0.094 - (k === 3 ? 0.006 : 0) + (k === 1 ? 0.004 : 0), 0.002, off * 0.95), dir = x;
      for (let j = 0; j < 3; j++) {
        const a = curl * (j + 1) * 0.28; dir = norm(add(mul(x, Math.cos(a)), mul(y, -Math.sin(a))));
        const q = add(p, mul(dir, L[j]));
        out.push(roundCone(p, q, rr[j], j === 2 ? rr[j] * 0.92 : rr[j + 1], 'hand'));
        p = q;
      }
    }
    // the thumb, from the heel of the hand outwards
    let p = P(0.020, -0.004, 0.034), dir = norm(add(mul(x, 0.7), mul(z, 0.62)));
    for (let j = 0; j < 3; j++) { const q = add(p, mul(dir, [0.036, 0.030, 0.024][j])); out.push(roundCone(p, q, [0.0135, 0.0105, 0.009][j], [0.0105, 0.009, 0.0085][j], 'hand')); p = q; dir = norm(add(dir, mul(y, -0.12 * curl))); }
    return out;
  }
  const xL = dirL(-0.12, 1, -0.10), yL = norm(add(dirL(0, 0, 1), mul(xL, 0.1))), zL = norm(cross(xL, yL));
  const xR = dirL(-1, 0.03, -0.06), yR = dirL(0, 0, 1), zR = norm(cross(yR, xR));
  const hands = [...hand(wrL, xL, yL, zL, 0.55), ...hand(wrR, xR, yR, zR, 0.35)];

  // ---- the legs: the left straight, the right knee raised with the foot flat
  const hipL = W(-0.370, -0.095, 0.100), knL = W(-0.790, -0.110, 0.076), anL = W(-1.180, -0.115, 0.070);
  const hipR = W(-0.370, 0.095, 0.100), knR = W(-0.600, 0.140, 0.440), anR = W(-0.800, 0.122, 0.086);
  const legs = [
    roundCone(hipL, knL, 0.086, 0.052, 'body'), roundCone(knL, anL, 0.050, 0.031, 'body'), sphere(add(knL, [0, 0.03, 0]), 0.03, 'body'),
    ellipsoid(add(mul(knL, 0.65), mul(anL, 0.35)), [norm(sub(anL, knL)), Rv, UP], [0.10, 0.052, 0.046], 'body'),
    roundCone(hipR, knR, 0.086, 0.052, 'body'), roundCone(knR, anR, 0.050, 0.031, 'body'),
    sphere(add(knR, mul(norm(cross(sub(anR, knR), Rv)), -0.028)), 0.03, 'body'),
    ellipsoid(add(mul(knR, 0.65), mul(anR, 0.35)), [norm(sub(anR, knR)), Rv, norm(cross(norm(sub(anR, knR)), Rv))], [0.10, 0.05, 0.048], 'body'),
  ];
  // a foot: heel h, along x (to the toes), up y (from the sole), z across (to the big toe)
  function foot(h, x, y, z) {
    const out = [], P = (a, b, c) => add(h, add(mul(x, a), add(mul(y, b), mul(z, c))));
    out.push(sphere(P(0, 0.030, 0), 0.032, 'foot'));
    out.push(roundBox(P(0.090, 0.030, 0.004), [x, y, z], [0.075, 0.024, 0.038], 0.020, 'foot'));
    out.push(roundCone(P(0.02, 0.06, 0), P(0.12, 0.04, 0.008), 0.030, 0.024, 'foot'));   // the instep
    for (let k = 0; k < 5; k++) {
      const c = 0.030 - k * 0.0145, a0 = 0.170 - k * k * 0.0028, L = [0.042, 0.030, 0.027, 0.024, 0.021][k], r = [0.0125, 0.0085, 0.008, 0.0075, 0.007][k];
      out.push(roundCone(P(a0, 0.020, c), P(a0 + L, 0.016, c * 1.05), r, r * 0.9, 'foot'));
    }
    return out;
  }
  // (the left foot points up and falls outwards: its top faces the head, its big toe the body's middle)
  const fxL = dirL(-0.12, -0.42, 0.90), toHead = dirL(1, 0, 0), fyL = norm(sub(toHead, mul(fxL, dot(toHead, fxL))));
  let fzL = norm(cross(fxL, fyL)); if (dot(fzL, Rv) < 0) fzL = mul(fzL, -1);
  const feet = [...foot(W(-1.215, -0.115, 0.036), fxL, fyL, fzL), ...foot(W(-0.825, 0.122, 0.002), dirL(-1, 0.04, 0), UP, dirL(0, -1, 0))];

  const bodyParts = [neck, ...torso, ...arms, ...legs];
  // the skin: every part joined, flattened on the blanket's plane (the back, the calves, the heels, the hand on the wool)
  const bodyU = union(0.028, bodyParts);
  const all = union(0.010, bodyU, headF, union(0.006, hands), union(0.008, feet));
  const skin = inter(0.016, all, plane([0, back, 0], [0, -1, 0], 'body'));
  // the core the clothes are inflated from: the torso, the upper arms and the thighs, smoothly joined
  const core = inter(0.02, union(0.04, [neck, ...torso, arms[0], arms[3], arms[2], arms[5], legs[0], legs[4]]), plane([0, back, 0], [0, -1, 0], 'body'));
  // the parts' axes, for the discs between them (their brood idea) and the regions' cylinders (uv)
  const axes = {
    upperL: [shL, elL, 0.045], lowerL: [elL, wrL, 0.032], upperR: [shR, elR, 0.045], lowerR: [elR, wrR, 0.032],
    thighL: [hipL, knL, 0.075], shinL: [knL, anL, 0.045], thighR: [hipR, knR, 0.075], shinR: [knR, anR, 0.045],
    trunk: [W(-0.40, 0, 0.10), W(0.18, 0, 0.11), 0.13], neck: [W(0.15, 0, 0.115), W(0.30, 0, 0.168), 0.055],
  };
  return { skin, core, head: headF, hands, feet, axes, HC, HAX, hs, hr, hf, H, W, U, Rv, back,
    frames: { handL: [wrL, xL, yL, zL], handR: [wrR, xR, yR, zR] }, knees: { knL, knR, anL, anR, hipL, hipR, shL, shR, elL, elR, wrL, wrR } };
}
