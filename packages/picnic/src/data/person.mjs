// The person's field (stage A's body, stage B's head from head.mjs, hands and feet: the hands with three bones a finger,
// knuckles and nails, a relaxed curl; the feet with heel, arch, instep, ball, ankle bones and five toes with nails; and
// the paint of the skin away from the head, with the decimation's weights): one 1.70 m person on their back on the
// blanket, the head on a rolled jumper and turned 15 degrees to their right, the right knee raised with the foot flat,
// the left hand on the belly, the right arm along the side with the fingertips on the wool. Proportions are our own (as dive's body in spirit). Built in the body's own frame (a along the
// body from the chest, r to the person's right, n up), placed by PICNIC_DATA.toWorld; the head in a head frame (s up the
// head, rr to its right, f out of the face). The back, buttocks, calves, heels and the hand on the wool are flattened by a
// smooth blend with the blanket's plane. Every primitive carries a tag, the region its skin belongs to.
import { sphere, capsule, roundCone, ellipsoid, roundBox, plane, union, inter, diff, custom, offset, displace, prims, noise3, norm, cross, add, mul, sub, dot } from './sdf.mjs';
import { headField } from './head.mjs';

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
  // the head: its own frame and sculpt (head.mjs)
  const HD = headField({ HC, hs, hr, hf, W });
  const headF = HD.head;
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
  const shL = W(0.140, -0.185, 0.100), elL = W(-0.110, -0.300, 0.058), wrL = W(-0.170, -0.090, 0.195);   // (stage B fixes: the hand 3 mm higher, onto the shirt)
  const shR = W(0.140, 0.185, 0.100), elR = W(-0.140, 0.256, 0.050), wrR = W(-0.380, 0.270, 0.036);
  const arms = [
    roundCone(shL, elL, 0.047, 0.036, 'body'), roundCone(elL, wrL, 0.037, 0.025, 'body'), ellipsoid(add(mul(shL, 0.6), mul(elL, 0.4)), [norm(sub(elL, shL)), Rv, UP], [0.08, 0.05, 0.045], 'body'),
    roundCone(shR, elR, 0.047, 0.036, 'body'), roundCone(elR, wrR, 0.037, 0.025, 'body'), ellipsoid(add(mul(shR, 0.6), mul(elR, 0.4)), [norm(sub(elR, shR)), Rv, UP], [0.08, 0.05, 0.045], 'body'),
    ellipsoid(add(mul(elL, 0.6), mul(wrL, 0.4)), [norm(sub(wrL, elL)), Rv, UP], [0.07, 0.034, 0.03], 'body'),
    ellipsoid(add(mul(elR, 0.6), mul(wrR, 0.4)), [norm(sub(wrR, elR)), Rv, UP], [0.07, 0.034, 0.03], 'body'),
  ];
  // a hand (stage B): wrist w, along x (to the fingertips), the back of the hand y, the thumb's side z. The wrist and a
  // palm thicker at its heel, the ball of the thumb and the little finger's edge; four fingers of three bones each (our
  // own lengths for an adult hand), spread a little and bent at each joint by flex (a relaxed curl), knuckles standing on
  // the back, each fingertip's pad and nail (the nails their own region: paler, glossier); the thumb turned towards the
  // palm. side: 1 for the right hand, -1 for the left (only the spread's sense)
  const JOINTS = [];   // (the knuckles and the fingers' middle joints, on the back: warmer skin there)
  const nailAt = (e, c, d, l, y, w) => Object.assign(e, { nc: c, nd: d, nl: l, ny: y, nw: w });   // (a nail's middle, direction, half length, normal and half width: the paint's)
  function hand(w, x, y, z, flex, spread) {
    const out = [], P = (a, b, c) => add(w, add(mul(x, a), add(mul(y, b), mul(z, c))));
    const turn = (d, toward, ang) => norm(add(mul(d, Math.cos(ang)), mul(toward, Math.sin(ang))));
    out.push(ellipsoid(P(0.010, 0.000, 0.001), [x, y, z], [0.022, 0.0155, 0.0255], 'hand'));   // (the wrist)
    out.push(ellipsoid(P(0.052, 0.0015, 0.001), [x, y, z], [0.047, 0.0110, 0.0360], 'hand'));   // (the palm)
    out.push(ellipsoid(P(0.036, -0.0055, 0.022), [turn(x, z, 0.5), y, turn(z, x, -0.5)], [0.027, 0.0115, 0.015], 'hand'));   // (the thumb's ball)
    out.push(ellipsoid(P(0.044, -0.0040, -0.0245), [x, y, z], [0.034, 0.0092, 0.0110], 'hand'));   // (the little finger's edge)
    const XB = [0.0905, 0.0945, 0.0915, 0.0840], ZB = [0.0235, 0.0075, -0.0085, -0.0235], SP = [0.10, 0.02, -0.07, -0.15];
    const LEN = [[0.041, 0.025, 0.0195], [0.045, 0.028, 0.0205], [0.042, 0.027, 0.020], [0.033, 0.019, 0.0180]], R0 = [0.0093, 0.0096, 0.0089, 0.0078];
    const BEND = [[0.22, 0.42, 0.22], [0.26, 0.50, 0.26], [0.30, 0.56, 0.28], [0.34, 0.60, 0.30]];
    for (let k = 0; k < 4; k++) {
      let d = norm(add(x, mul(z, SP[k] * spread))), dy = norm(sub(y, mul(d, dot(y, d)))), p = P(XB[k], 0.0015, ZB[k]);
      const r0 = R0[k], rs = [[1, 0.92], [0.90, 0.84], [0.82, 0.70]];
      out.push(sphere(add(p, mul(dy, 0.0030)), r0 * 0.80, 'hand'));   // (the knuckle)
      JOINTS.push({ c: add(p, mul(dy, r0 * 0.9)), r: 0.010 });
      for (let j = 0; j < 3; j++) {
        const a = BEND[k][j] * flex, nd = turn(d, mul(dy, -1), a);
        dy = norm(sub(add(mul(dy, Math.cos(a)), mul(d, Math.sin(a))), mul(nd, 0))); d = nd;
        const q = add(p, mul(d, LEN[k][j]));
        out.push(roundCone(p, q, r0 * rs[j][0], r0 * rs[j][1], 'hand'));
        if (j === 1) { out.push(sphere(add(p, mul(dy, 0.0010)), r0 * 0.86, 'hand')); JOINTS.push({ c: add(p, mul(dy, r0 * 0.9)), r: 0.007 }); }   // (the middle joint)
        if (j === 2) {   // the nail: a thin plate on the back of the last bone, its free edge at the tip
          const zt = norm(cross(d, dy)), c = add(add(p, mul(d, LEN[k][j] * 0.62)), mul(dy, r0 * 0.746 - 0.0012));
          out.push(nailAt(ellipsoid(c, [d, dy, zt], [LEN[k][j] * 0.36, 0.0016, r0 * 0.60], 'nail'), c, d, LEN[k][j] * 0.36, dy, r0 * 0.60));
        }
        p = q;
      }
    }
    // the thumb: from its root at the wrist, turned towards the palm, its two bones bent towards the fingers
    let td = norm(add(add(mul(x, 0.78), mul(z, 0.52)), mul(y, -0.34))), p = P(0.016, -0.005, 0.019);
    let tdy = norm(sub(add(mul(y, 0.55), mul(z, -0.45)), mul(td, dot(add(mul(y, 0.55), mul(z, -0.45)), td))));
    const TL = [0.040, 0.031, 0.0265], TR = [[0.0135, 0.0118], [0.0112, 0.0102], [0.0100, 0.0086]], TB = [0.0, 0.28, 0.22];
    for (let j = 0; j < 3; j++) {
      const a = TB[j] * flex, nd = turn(td, mul(tdy, -1), a); tdy = norm(add(mul(tdy, Math.cos(a)), mul(td, Math.sin(a)))); td = nd;
      const q = add(p, mul(td, TL[j]));
      out.push(roundCone(p, q, TR[j][0], TR[j][1], 'hand'));
      if (j === 2) { const zt = norm(cross(td, tdy)), c = add(add(p, mul(td, TL[j] * 0.60)), mul(tdy, 0.0093 - 0.0012)); out.push(nailAt(ellipsoid(c, [td, tdy, zt], [TL[j] * 0.36, 0.0016, 0.0068], 'nail'), c, td, TL[j] * 0.36, tdy, 0.0068)); }
      p = q;
    }
    return out;
  }
  const xL = dirL(-0.12, 1, -0.10), yL = norm(add(dirL(0, 0, 1), mul(xL, 0.1))), zL = norm(cross(xL, yL));
  const xR = dirL(-1, 0.03, -0.06), yR = dirL(0, 0, 1), zR = norm(cross(yR, xR));
  const handsL = hand(wrL, xL, yL, zL, 0.40, 1), hands = [...handsL, ...hand(wrR, xR, yR, zR, 0.75, 1)];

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
  // a foot (stage B): the ankle an, along x (to the toes), up y (the top of the foot), z across (to the big toe). The heel
  // and the heel cord, the ankle's two bones, the arch's body and the instep, the ball of the foot, five toes (the big toe
  // of two bones, the others of three, a little curled), each with its pad and nail; our own measures (about 25 cm long)
  function foot(an, x, y, z) {
    const out = [], h = sub(an, add(mul(x, 0.046), mul(y, 0.072))), P = (a, b, c) => add(h, add(mul(x, a), add(mul(y, b), mul(z, c))));
    const E3 = (c, r) => ellipsoid(P(...c), [x, y, z], r, 'foot');
    out.push(E3([0.031, 0.031, 0.000], [0.032, 0.030, 0.025]));   // (the heel)
    out.push(roundCone(P(0.024, 0.044, 0), P(0.034, 0.105, 0), 0.025, 0.021, 'foot'));   // (the heel cord to the shin)
    out.push(E3([0.105, 0.027, 0.004], [0.074, 0.021, 0.034]));   // (the arch's body)
    out.push(roundCone(P(0.052, 0.060, 0.002), P(0.150, 0.033, 0.010), 0.027, 0.018, 'foot'));   // (the instep)
    out.push(E3([0.174, 0.019, 0.006], [0.025, 0.0175, 0.044]));   // (the ball)
    out.push(E3([0.204, 0.0165, -0.003], [0.015, 0.0115, 0.037]));   // (the web: the toes' roots in one pad, so only their ends are free: stage B fixes)
    out.push(sphere(P(0.046, 0.083, 0.022), 0.0105, 'foot'), sphere(P(0.052, 0.072, -0.025), 0.0105, 'foot'));   // (the ankle's bones)
    const TX = [0.190, 0.198, 0.193, 0.185, 0.175], TZ = [0.0295, 0.0070, -0.0095, -0.0240, -0.0370], TLn = [[0.027, 0.022], [0.014, 0.0095, 0.009], [0.012, 0.0088, 0.0085], [0.011, 0.008, 0.008], [0.0095, 0.007, 0.007]];
    const TRr = [0.0128, 0.0082, 0.0078, 0.0073, 0.0068], TA = [-0.10, -0.02, -0.06, -0.12, -0.20];
    for (let k = 0; k < 5; k++) {
      let d = norm(add(x, mul(z, TA[k] * (k === 0 ? 0.6 : 1)))), dy = norm(sub(y, mul(d, dot(y, d)))), p = P(TX[k], 0.021, TZ[k]);
      const L = TLn[k], bend = k === 0 ? [0.05, -0.08] : [0.10, -0.14, -0.12];
      for (let j = 0; j < L.length; j++) {
        const a = bend[j], nd = norm(add(mul(d, Math.cos(a)), mul(dy, Math.sin(a)))); dy = norm(sub(mul(dy, Math.cos(a)), mul(d, Math.sin(a)))); d = nd;
        const r = TRr[k] * (1 - 0.07 * j), q = add(p, mul(d, L[j]));
        out.push(Object.assign(roundCone(p, q, r, r * 0.93, 'foot'), { toe: 1 }));
        if (j === L.length - 1) { const zt = norm(cross(d, dy)), c = add(add(p, mul(d, L[j] * 0.55)), mul(dy, r * 0.965 - 0.0012)); out.push(Object.assign(nailAt(ellipsoid(c, [d, dy, zt], [L[j] * 0.40 + 0.001, 0.0016, r * 0.64], 'nail'), c, d, L[j] * 0.40 + 0.001, dy, r * 0.64), { toe: 1 })); }
        p = q;
      }
    }
    return out;
  }
  // (the left foot on the straight leg: toes up and towards the end, falling outwards; its top faces the head, its big toe
  // the body's middle; the right foot flat on the blanket, toes towards the end)
  const fxL = dirL(-0.55, -0.40, 0.73), toHead = dirL(1, 0, 0), fyL = norm(sub(toHead, mul(fxL, dot(toHead, fxL))));
  let fzL = norm(cross(fxL, fyL)); if (dot(fzL, Rv) < 0) fzL = mul(fzL, -1);
  const fxR = dirL(-1, 0.04, 0), fyR = UP, fzR = dirL(0, -1, 0);
  const feet = [...foot(anL, fxL, fyL, fzL), ...foot(anR, fxR, fyR, fzR)];

  // the knees and the shins (stage B fixes: form, not a smooth tube): the kneecap standing on the knee's front, its
  // tendon down to the bump of the shin bone and the shin's crest along its front; behind the raised knee the hamstrings'
  // two tendons either side of its hollow. Joined with a small blend, so they keep their edges
  const kneeBits = [];
  for (const [hip, kn, an, sd] of [[hipL, knL, anL, -1], [hipR, knR, anR, 1]]) {
    const up = norm(sub(hip, kn)), dn = norm(sub(an, kn)), bis = add(up, dn);
    const fr = Math.hypot(...bis) < 0.3 ? norm(sub(UP, mul(dn, dot(UP, dn)))) : norm(mul(bis, -1));   // (the knee's front: away from both bones; the straight leg's, up)
    const side = norm(cross(dn, fr)), along = norm(sub(mul(up, -1), mul(fr, dot(mul(up, -1), fr)))), Ls = Math.hypot(...sub(an, kn));
    const R = t => 0.050 + (0.031 - 0.050) * t / Ls;   // (the shin's radius t down from the knee)
    const at = (a, f, b = 0) => add(kn, add(mul(dn, a), add(mul(fr, f), mul(side, b))));
    const pc = add(kn, mul(fr, 0.044));
    kneeBits.push(ellipsoid(pc, [along, side, fr], [0.020, 0.021, 0.009], 'body'));   // (the kneecap)
    const pole = add(pc, mul(norm(sub(dn, mul(fr, dot(dn, fr)))), 0.017));
    kneeBits.push(roundCone(pole, at(0.060, R(0.060) - 0.005), 0.0075, 0.0065, 'body'));   // (its tendon)
    kneeBits.push(sphere(at(0.064, R(0.064) - 0.0055), 0.0080, 'body'));   // (the shin bone's bump)
    kneeBits.push(roundCone(at(0.075, R(0.075) - 0.0050), at(0.30, R(0.30) - 0.0050), 0.0063, 0.0055, 'body'));   // (the shin's crest)
    if (sd > 0) for (const b of [-1, 1]) {   // (the raised knee's hamstrings: the left leg's lie on the blanket, unseen)
      const thR = 0.052 + (0.086 - 0.052) * 0.10 / Math.hypot(...sub(hip, kn));
      kneeBits.push(roundCone(add(kn, add(mul(up, 0.10), add(mul(fr, -(thR - 0.006)), mul(side, b * 0.030)))), add(kn, add(mul(dn, 0.035), add(mul(fr, -(R(0.035) - 0.0055)), mul(side, b * 0.026)))), 0.0065, 0.0055, 'body'));
    }
  }
  const bodyParts = [neck, ...torso, ...arms, ...legs];
  // the skin: every part joined, flattened on the blanket's plane (the back, the calves, the heels, the hand on the wool)
  // (the left forearm and hand lie on the belly: joined to the rest without a blend, so they do not melt down into the
  // torso through the shirt (a smooth join swelled them 3 to 7 mm down into it); the upper arm in both, for a smooth elbow
  // and shoulder: stage B fixes)
  const foreL = [arms[1], arms[6]], bodyU = union(0.028, bodyParts.filter(q => !foreL.includes(q)));
  const armL = union(0.014, union(0.028, arms[0], arms[2], ...foreL), union(0.006, handsL));
  // (the toes joined to each other with a small blend, so the grooves between them stay: stage B fixes)
  const all = union(0, union(0.014, union(0.008, bodyU, kneeBits), headF, union(0.006, hands.filter(q => !handsL.includes(q))), union(0.008, feet.filter(q => !q.toe), union(0.0022, feet.filter(q => q.toe)))), armL);
  const skin = inter(0.016, all, plane([0, back, 0], [0, -1, 0], 'body'));
  // the core the clothes are inflated from: the torso, the upper arms and the thighs, smoothly joined
  const core = inter(0.02, union(0.04, [neck, ...torso, arms[0], arms[3], arms[2], arms[5], legs[0], legs[4]]), plane([0, back, 0], [0, -1, 0], 'body'));
  // the parts' axes, for the discs between them (their brood idea) and the regions' cylinders (uv)
  const axes = {
    upperL: [shL, elL, 0.045], lowerL: [elL, wrL, 0.032], upperR: [shR, elR, 0.045], lowerR: [elR, wrR, 0.032],
    thighL: [hipL, knL, 0.075], shinL: [knL, anL, 0.045], thighR: [hipR, knR, 0.075], shinR: [knR, anR, 0.045],
    trunk: [W(-0.40, 0, 0.10), W(0.18, 0, 0.11), 0.13], neck: [W(0.15, 0, 0.115), W(0.30, 0, 0.168), 0.055],
  };
  // ---- the paint of the skin away from the head (the head's is HD.paint): region, tint (linear albedo), roughness,
  // wetness and the decimation's weight. Warmer knuckles, fingertips, knees, heels and toes; paler palms and soles; the
  // nails pink over their bed, paler at the moon and the free edge, glossier than skin
  const NAILS = [...hands, ...feet].filter(q => q.tag === 'nail');
  const SK = [0.595, 0.413, 0.322], WARM = [0.635, 0.375, 0.300], PALE = [0.640, 0.470, 0.380];
  const mix3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const ss = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); }, gs = (v, w) => Math.exp(-((v / w) ** 2));
  const KEEP = { body: 0.12, hand: 9, foot: 0.25 };
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  function paint(p, tag) {
    if (tag === 'face' || tag === 'nose' || tag === 'lip' || tag === 'ear') { const o = HD.paint(p, tag); o.keep *= 10; return o; }   // (the face: where the eye looks most)
    let reg = tag === 'nail' ? 'hand' : tag, tint = SK.slice(), rough = 0.46, wet = 0, keep = KEEP[reg] || 0.35;
    if (reg === 'hand' || reg === 'foot') {
      // the nails: whichever nail plate this point is on (its field near zero)
      // (the surface stands about a millimetre over the plate, the smooth union's swell: the nail is its outline seen
      // from above, on its top side)
      let nb = null, nv = 1;
      for (const q of NAILS) { const o = sub(p, q.nc), h = dot(o, q.ny), al = dot(o, q.nd) / q.nl, aw = Math.hypot(...sub(o, add(mul(q.nd, dot(o, q.nd)), mul(q.ny, h)))) / q.nw, e = al * al + aw * aw; if (h > -0.0008 && h < 0.004 && e < Math.min(nv, 1)) { nv = e; nb = q; } }
      if (nb) {
        const al = dot(sub(p, nb.nc), nb.nd) / nb.nl;
        tint = mix3([0.665, 0.455, 0.415], [0.80, 0.72, 0.64], Math.max(ss(0.55, 0.85, al), 0.6 * ss(-0.55, -0.85, al)));
        return { reg: 'nail', tint, rough: 0.24, wet: 0, keep: reg === 'hand' ? 14 : 1 };
      }
    }
    if (reg === 'hand') {
      const fr = dist(p, frames.handL[0]) < dist(p, frames.handR[0]) ? frames.handL : frames.handR, q = sub(p, fr[0]), a = dot(q, fr[1]), b = dot(q, fr[2]);
      let kn = 0; for (const j of JOINTS) kn = Math.max(kn, gs(Math.max(0, dist(p, j.c) - 0.002), j.r));
      tint = mix3(tint, WARM, 0.55 * kn + 0.35 * ss(0.13, 0.17, a));   // (the knuckles, the fingertips' pads)
      tint = mix3(tint, PALE, 0.7 * ss(-0.004, -0.010, b) * (1 - ss(0.10, 0.13, a)));   // (the palm)
      rough = 0.48 - 0.06 * kn; keep = 7 + 4 * kn + 3 * ss(0.08, 0.10, a);   // (stage B fixes: 9 to 7, its share to the toes and knees)
    } else if (reg === 'foot') {
      const fr = dist(p, frames.footL[0]) < dist(p, frames.footR[0]) ? frames.footL : frames.footR;
      const h = sub(fr[0], add(mul(fr[1], 0.046), mul(fr[2], 0.072))), q = sub(p, h), a = dot(q, fr[1]), b = dot(q, fr[2]);
      tint = mix3(tint, PALE, 0.75 * ss(0.014, 0.004, b));   // (the sole)
      tint = mix3(tint, WARM, 0.45 * gs(a - 0.02, 0.03) * ss(0.03, 0.01, b) + 0.45 * ss(0.19, 0.23, a));   // (the heel, the toes)
      // (the toes kept far more, so the grooves and the nails' beds survive the decimation; the heel and the ankle's bones
      // a little: stage B fixes)
      const bone = Math.max(gs(Math.hypot(a - 0.03, b - 0.02), 0.035), gs(Math.hypot(a - 0.05, b - 0.08), 0.025));
      rough = 0.50; keep = 0.30 + 0.6 * bone + 1.8 * ss(0.165, 0.19, a);
    } else {
      // the knees and the elbows a little warmer; the shins' fronts
      const kn = Math.max(gs(dist(p, knR) - 0.035, 0.03), gs(dist(p, knL) - 0.04, 0.03), 0.6 * gs(dist(p, elL) - 0.03, 0.03), 0.6 * gs(dist(p, elR) - 0.03, 0.03));
      tint = mix3(tint, WARM, 0.45 * kn); rough = 0.46 - 0.04 * kn;
      const kk = Math.max(gs(dist(p, knR) - 0.035, 0.035), gs(dist(p, knL) - 0.04, 0.035));   // (the knees' form kept: stage B fixes)
      keep = 0.12 + 0.18 * kn + 0.9 * kk;
    }
    return { reg, tint, rough, wet, keep };
  }
  const frames = { handL: [wrL, xL, yL, zL], handR: [wrR, xR, yR, zR], footL: [anL, fxL, fyL, fzL], footR: [anR, fxR, fyR, fzR] };
  // (the left forearm and hand alone, for the dent they press in the shirt: cloth.mjs)
  const restL = union(0.014, union(0.028, ...foreL), union(0.006, handsL));
  return { skin, core, head: headF, HD, hands, feet, axes, paint, HC, HAX, hs, hr, hf, H, W, U, Rv, back, restL,
    frames, knees: { knL, knR, anL, anR, hipL, hipR, shL, shR, elL, elR, wrL, wrR } };
}
