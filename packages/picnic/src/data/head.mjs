// The head (stage B of the build spec, docs/history/cloud-forest-picnic-design-2026-12-20.md: the face at 2 mm): an adult
// face in proportion, sculpted in the head's own frame (s up the head, r to its right, f out of the face, metres from its
// centre HC) from our own measures of an average adult: the cranium, the brow ridge over closed lids, the nose (its bridge,
// tip, wings and nostrils), the philtrum and lips of normal size with a soft vermilion edge, the cheekbones, the jaw and
// chin, the ears (helix, antihelix, concha, tragus, lobe) and the neck's tendons and throat. Big forms are primitives joined
// smoothly; the fine forms (the philtrum's columns, the folds, the lid crease, the lash line) are displacements of under a
// millimetre or two. paint(p) gives each point of the skin its region, tint, roughness and wetness (the colour varying as
// skin does: warmer nose, cheeks and ears, the lips' vermilion with a soft edge, the brows painted, the T-zone's sheen).
import { sphere, roundCone, capsule, ellipsoid, union, diff, custom, displace, norm, add, mul, sub, dot, cross } from './sdf.mjs';

const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const gs = (x, w) => Math.exp(-(x / w) * (x / w));
// an ellipsoid's distance about the origin (radii a, b, c): the usual bound, about right near its surface (inside never
// steeper than sdf.mjs's ellipsoid)
const ell = (x, y, z, a, b, c) => { const k0 = Math.hypot(x / a, y / b, z / c), k1 = Math.hypot(x / (a * a), y / (b * b), z / (c * c)), m = Math.min(a, b, c); return k1 > 1e-12 ? (k0 < 1 ? Math.max(k0 * (k0 - 1) / k1, (k0 - 1) * m) : k0 * (k0 - 1) / k1) : -m; };

export function headField(P0) {
  const { HC, hs, hr, hf } = P0;
  const H = (s, r, f) => [HC[0] + hs[0] * s + hr[0] * r + hf[0] * f, HC[1] + hs[1] * s + hr[1] * r + hf[1] * f, HC[2] + hs[2] * s + hr[2] * r + hf[2] * f];
  const dH = (a, b, c) => norm([hs[0] * a + hr[0] * b + hf[0] * c, hs[1] * a + hr[1] * b + hf[1] * c, hs[2] * a + hr[2] * b + hf[2] * c]);
  const toL = (x, y, z) => { const dx = x - HC[0], dy = y - HC[1], dz = z - HC[2]; return [dx * hs[0] + dy * hs[1] + dz * hs[2], dx * hr[0] + dy * hr[1] + dz * hr[2], dx * hf[0] + dy * hf[1] + dz * hf[2]]; };
  // an orthonormal frame from a main direction and a second one (both in the head's frame)
  const frame = (a, b) => { const e0 = dH(...a); let e1 = dH(...b); e1 = norm(sub(e1, mul(e0, dot(e1, e0)))); return [e0, e1, cross(e0, e1)]; };
  const AX = [hs, hr, hf];
  const E = (c, r, tag, ax = AX) => ellipsoid(H(...c), ax, r, tag);
  const RC = (a, b, ra, rb, tag) => roundCone(H(...a), H(...b), ra, rb, tag);
  // a shape written in the head's frame (fn(s, r, f) a distance), its ball given there too
  const local = (fn, c, rad, tag, lip = 1.8) => custom((x, y, z) => { const q = toL(x, y, z); return fn(q[0], q[1], q[2]); }, H(...c), rad, tag, lip);

  // ---- the cranium and the forehead
  const skull = [E([0.026, 0, -0.012], [0.097, 0.073, 0.097], 'face')];
  skull.push(E([0.050, 0, 0.030], [0.052, 0.058, 0.052], 'face'));   // (the forehead's fullness)
  const cranium = union(0.022, skull);   // (the hair's base: hair.mjs)
  // ---- the face's masses: the mid-face over the upper jaw, the muzzle round the teeth, the cheekbones and their arches
  const face = [];
  face.push(E([-0.020, 0, 0.034], [0.042, 0.050, 0.057], 'face'));
  face.push(E([-0.058, 0, 0.059], [0.030, 0.042, 0.043], 'face'));
  for (const sd of [-1, 1]) {
    face.push(E([-0.005, sd * 0.044, 0.062], [0.014, 0.022, 0.013], 'face', frame([0.15, sd * 0.85, -0.5], [1, 0, 0])));   // (the cheekbone)
    face.push(RC([-0.004, sd * 0.056, 0.044], [0.000, sd * 0.066, 0.002], 0.0085, 0.008, 'face'));   // (the arch to the ear)
    face.push(E([-0.034, sd * 0.037, 0.052], [0.040, 0.028, 0.027], 'face'));   // (the cheek's soft fullness, down to the jaw)
  }
  // ---- the jaw: the ramus up to the ear, the body to the chin, the chin
  const jaw = [];
  for (const sd of [-1, 1]) {
    const G = [-0.060, sd * 0.046, -0.002];
    jaw.push(RC([-0.008, sd * 0.051, -0.014], G, 0.012, 0.013, 'face'));
    jaw.push(RC(G, [-0.093, sd * 0.017, 0.072], 0.013, 0.012, 'face'));
  }
  jaw.push(E([-0.089, 0, 0.0805], [0.017, 0.021, 0.020], 'face'));
  // ---- the brow ridge and the root of the nose
  const brow = [E([0.031, 0, 0.0825], [0.011, 0.016, 0.0090], 'face')];
  for (const sd of [-1, 1]) brow.push(E([0.0285, sd * 0.029, 0.0785], [0.029, 0.0090, 0.0078], 'face', frame([-0.14, sd * 1, -0.50], [1, 0, 0])));
  let head = union(0.022, skull, union(0.026, face), union(0.020, jaw));
  head = union(0.016, head, brow);
  // ---- the eyes: the sockets under the brow, the closed lids over the eyeballs (under the sunglasses)
  const sockets = [], lids = [];
  for (const sd of [-1, 1]) {
    sockets.push(E([0.010, sd * 0.031, 0.091], [0.014, 0.019, 0.013], 'face'));
    lids.push(sphere(H(0.0085, sd * 0.031, 0.0712), 0.0125, 'face'));
  }
  head = union(0.006, diff(0.016, head, union(0, sockets)), lids);
  // ---- the nose: the bony bridge, its side walls, the tip's two domes, the wings, the columella; the nostrils carved
  const nose = [];
  // (the bridge: a long ellipsoid along the line from the root to above the tip, its top the ridge, blended into the
  // face so its sides slope; the lower nose one rounded mass, its wings the sides, the tip on its front)
  nose.push(E([-0.002, 0, 0.0898], [0.029, 0.0108, 0.0090], 'nose', frame([-0.86, 0, 0.5], [0, 1, 0])));
  nose.push(E([-0.0255, 0, 0.1086], [0.0086, 0.0098, 0.0088], 'nose'));
  for (const sd of [-1, 1]) nose.push(E([-0.0308, sd * 0.0112, 0.0968], [0.0105, 0.0054, 0.0066], 'nose', frame([0.28, sd * 0.30, 1], [1, 0, 0])));
  nose.push(RC([-0.030, 0, 0.1075], [-0.0368, 0, 0.0990], 0.0034, 0.0037, 'nose'));
  head = union(0.009, head, union(0.0055, nose));
  const nostrils = [];
  // (stage B fixes: smaller and with a rounder rim, so from the feet they read as two shaded openings, not two deep wells)
  for (const sd of [-1, 1]) nostrils.push(E([-0.0378, sd * 0.0064, 0.0992], [0.0038, 0.0019, 0.0016], 'nose', frame([0.10, sd * 0.22, 1], [1, 0, 0])));
  head = diff(0.0030, head, union(0, nostrils));
  // ---- the lips: the vermilion as two rolls along the teeth's arch (the upper with its bow, the lower fuller), meeting
  // in the mouth's line; the corners tucked in
  const lipRoll = (s0, f0, sBend, fBend, r0, r1, half, bow) => (s, r, f) => {
    const t = Math.max(-1, Math.min(1, r / half)), cs = s0 + sBend * t * t + bow * 0.0012 * gs(Math.abs(t) - 0.24, 0.14);
    const cf = f0 - fBend * t * t - 0.0045 * Math.max(0, Math.abs(t) - 0.72) ** 2 / 0.0784 + bow * 0.0007 * gs(t, 0.22), rad = (r0 + (r1 - r0) * Math.abs(t) ** 2.0) * (1 + bow * 0.06 * gs(Math.abs(t) - 0.24, 0.16));
    const dfdr = 2 * fBend * t / half, k = 1 / Math.sqrt(1 + dfdr * dfdr);   // (across the arch: the f offset seen square to its tangent)
    const ex = Math.abs(r) > half ? Math.abs(r) - half : 0;
    return Math.hypot(s - cs, (f - cf) * k, ex) - rad;
  };
  // (stage B fixes: a little further back, slimmer in the middle and fuller towards the corners, so the mouth rests closed
  // along its width instead of puckering into a round pout)
  const upper = local(lipRoll(-0.0527, 0.0973, -0.0044, 0.0084, 0.0055, 0.0034, 0.0250, 0.6), [-0.053, 0, 0.096], 0.03, 'lip');
  const lower = local(lipRoll(-0.0638, 0.0961, 0.0056, 0.0081, 0.0061, 0.0033, 0.0240, 0), [-0.063, 0, 0.094], 0.03, 'lip');
  head = union(0.0045, head, union(0.0022, upper, lower));
  // ---- the neck: the throat and the larynx; the tendons from behind the ears to the breastbone
  const neck = [E([-0.140, 0, 0.012], [0.012, 0.010, 0.008], 'face', frame([-0.4, 0, -0.9], [0, 1, 0]))];   // (the larynx)
  const tendons = [];
  for (const sd of [-1, 1]) tendons.push(roundCone(H(-0.030, sd * 0.054, -0.034), P0.W(0.172, sd * 0.024, 0.150), 0.012, 0.0085, 'body'));
  head = union(0.014, head, neck);

  // ---- the ears: a plate on the ear's outline, the helix rolled round its rim, the antihelix inside it with its two
  // limbs, the concha's bowl, the tragus, the antitragus and the lobe; in the ear's own frame (u up along the ear, b back
  // from its front edge, n out of the head), standing out from the head at the back
  const ears = [];
  const earFrames = [];
  for (const sd of [-1, 1]) {
    const tilt = 0.24, flare = 0.36;
    const eu = dH(Math.cos(tilt), 0, -Math.sin(tilt)), eb0 = dH(-Math.sin(tilt), 0, -Math.cos(tilt)), side = dH(0, sd, 0);
    const eb = norm(add(mul(eb0, Math.cos(flare)), mul(side, Math.sin(flare)))), en = norm(sub(side, mul(eb, dot(side, eb))));
    const o = H(0.004, sd * 0.0705, -0.006);
    earFrames.push({ o, eu, eb, en, sd });
    const eL = (x, y, z) => { const dx = x - o[0], dy = y - o[1], dz = z - o[2]; return [dx * eu[0] + dy * eu[1] + dz * eu[2], dx * eb[0] + dy * eb[1] + dz * eb[2], dx * en[0] + dy * en[1] + dz * en[2]]; };
    // the outline: an egg in (u, b), wider above, the lobe's narrower round below
    const OU = 0.004, OB = 0.0155;
    const outline = (u, b) => {
      const A = u > OU ? 0.0335 : 0.0300, B = (u > OU ? 0.0172 : 0.0172 - 0.0045 * ss(0, -0.028, u - OU));
      const x = (u - OU) / A, y = (b - OB) / B, k = Math.hypot(x, y);
      return (k - 1) * Math.min(A, B) * 0.92;
    };
    // the helix's ring: a ring 3 mm in from the outline (its distance from the outline's line), from its root over the
    // concha round the top and down the back to the lobe; open at the front below the root
    const ear = custom((x, y, z) => {
      const [u, b, n] = eL(x, y, z), d2 = outline(u, b);
      // the plate: 2 mm thick about n = 0.003 (its back towards the head)
      const plate = Math.max(d2, Math.abs(n - 0.0025) - 0.0018);
      const ang = Math.atan2(b - OB, u - OU);   // (0 at the top, pi/2 at the back)
      const onRim = ss(-0.35, 0.05, ang) * (1 - ss(2.55, 2.95, ang));   // (the rim from over the root, round the back, to the lobe)
      const rim = Math.hypot(d2 + 0.0030, n - 0.0040) - 0.0032 * (0.55 + 0.45 * onRim);
      // the antihelix: a ridge along the back, 1 cm in, from the antitragus up, forking at the top (the upper limb to the
      // top, the lower forwards over the concha)
      const segs = [[[-0.012, 0.016], [0.004, 0.022], 0.0026, 0.0028], [[0.004, 0.022], [0.019, 0.016], 0.0028, 0.0024], [[0.019, 0.016], [0.030, 0.006], 0.0022, 0.0016], [[0.017, 0.016], [0.013, 0.001], 0.0022, 0.0015]];
      let ah = 1;
      for (const [[u0, b0], [u1, b1], r0, r1] of segs) {
        const du = u1 - u0, db = b1 - b0, L2 = du * du + db * db, t = Math.max(0, Math.min(1, ((u - u0) * du + (b - b0) * db) / L2));
        ah = Math.min(ah, Math.hypot(u - u0 - du * t, b - b0 - db * t, n - 0.0040) - (r0 + (r1 - r0) * t));
      }
      // the tragus (in front of the concha), the antitragus (below the antihelix's foot), the lobe
      const tr = ell(u + 0.002, b + 0.0005, n - 0.0045, 0.0059, 0.0042, 0.0038);
      const at = ell(u + 0.0145, b - 0.0105, n - 0.0038, 0.0033, 0.0043, 0.0033);
      const lb = ell(u + 0.0215, b - 0.0115, n - 0.0010, 0.0095, 0.0090, 0.0043);
      const sm = (a2, b2, k) => { const h = Math.max(k - Math.abs(a2 - b2), 0) / k; return Math.min(a2, b2) - h * h * k * 0.25; };
      let v = sm(sm(sm(plate, rim, 0.0035), ah, 0.003), lb, 0.004);
      v = sm(sm(v, tr, 0.002), at, 0.002);
      // the concha: a bowl carved into the plate's face, down to the head, in front of the antihelix
      const co = ell(u + 0.0025, b - 0.0065, n - 0.0062, 0.0110, 0.0084, 0.0075);
      const h = Math.max(0.0025 - Math.abs(v + co), 0) / 0.0025;
      v = Math.max(v, -co) + h * h * 0.0025 * 0.25;
      return v;
    }, o, 0.05, 'ear', 1.6);
    ears.push(ear);
  }
  head = union(0.0045, head, ears);

  // ---- the fine forms, displaced (negative: out): the philtrum's two columns and the groove between, the folds from the
  // nose's wings, the groove under the lower lip, the lids' crease and the lash line, the nose's wing groove
  const fine = (x, y, z) => {
    const [s, r, f] = toL(x, y, z);
    if (f < 0.05) return 0;
    let d = 0;
    // the philtrum: columns about 1 mm proud, 5 mm either side of the middle, from under the nose to the lip's bow
    const ph = ss(-0.0385, -0.0405, s) * (1 - ss(-0.0465, -0.0485, s));
    d += ph * (-0.0007 * gs(Math.abs(r) - 0.0050 + 0.0008 * (s + 0.040) / 0.008, 0.0022) + 0.0003 * gs(r, 0.0026));
    // the folds from the wings of the nose past the mouth's corners (soft: a relaxed young face)
    for (const sd of [-1, 1]) {
      const a = [-0.031, sd * 0.0205], b = [-0.068, sd * 0.0330], du = b[0] - a[0], db = b[1] - a[1], t = Math.max(0, Math.min(1, ((s - a[0]) * du + (r - a[1]) * db) / (du * du + db * db)));
      const dist = Math.hypot(s - a[0] - du * t, r - a[1] - db * t);
      d += 0.0004 * gs(dist, 0.0030) * Math.sin(Math.PI * Math.min(1, t * 1.15)) - 0.0003 * gs(dist + 0.0040, 0.004) * (1 - t);
      // the wing's groove where it meets the cheek
      const wa = Math.hypot((s + 0.0300) / 1.3, r - sd * 0.0170);
      d += 0.0004 * gs(wa - 0.0085, 0.0016) * ss(0.090, 0.095, f) * (1 - ss(0.100, 0.104, f));
      // the lid's crease (over the eyeball, under the brow) and the lash line where the lids meet
      const er = r - sd * 0.031;
      d += 0.0005 * gs(s - 0.0178 + 0.010 * (er / 0.016) ** 2, 0.0018) * (1 - ss(0.012, 0.018, Math.abs(er)));
      d += 0.0004 * gs(s - 0.0062 - 0.0035 * (er / 0.014) ** 2, 0.0012) * (1 - ss(0.011, 0.015, Math.abs(er))) * ss(0.078, 0.082, f);
    }
    // the groove under the lower lip, and the chin's soft pad below it
    d += 0.0010 * gs(s + 0.0765 - 0.004 * (r / 0.02) ** 2, 0.0035) * (1 - ss(0.010, 0.022, Math.abs(r)));
    return d;
  };
  head = displace(head, fine, 0.0014);
  // the tendons join last (they reach below the jaw, out of the face's frame)
  head = union(0.016, head, tendons);

  // ---- the paint: region, tint (linear albedo), roughness and wetness at a point of the face's skin (p on the surface),
  // and how much the decimation should keep there
  const SKIN = [0.58, 0.405, 0.315];
  const mix3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const earLocal = p => {
    let best = null;
    for (const F of earFrames) { const q = sub(p, F.o), u = dot(q, F.eu), b = dot(q, F.eb), n = dot(q, F.en); const d = Math.hypot(u - 0.004, b - 0.0155); if (!best || d < best.d) best = { u, b, n, d }; }
    return best;
  };
  function paint(p, tag) {
    const [s, r, f] = toL(...p), ar = Math.abs(r);
    let tint = SKIN.slice(), rough = 0.42, wet = 0, reg = tag;
    // the vermilion: between its upper border (the bow) and its lower one, a soft edge about a millimetre wide
    const ub = -0.0468 - 0.0012 * gs(ar - 0.0055, 0.003) + 0.0010 * gs(r, 0.0022) - 0.0072 * (r / 0.025) ** 2;
    const lb = -0.0698 + 0.0102 * (r / 0.024) ** 2;
    const vm = ss(0.0012, -0.0006, s - ub) * ss(-0.0012, 0.0006, s - lb) * (1 - ss(0.022, 0.026, ar)) * ss(0.084, 0.089, f);
    if (tag === 'lip' || vm > 0.5) reg = 'lip';
    else if (reg === 'lip') reg = 'face';
    tint = mix3(tint, [0.50, 0.235, 0.215], vm);
    rough = rough + (0.30 - rough) * vm; wet = 0.45 * vm * ss(-0.064, -0.058, s) * (1 - ss(-0.058, -0.053, s)) + 0.15 * vm;
    // the flush: cheeks, the nose (most at its tip and wings), the ears; cooler under the eyes; the chin a little warm
    const cheek = gs(s + 0.018, 0.020) * gs(ar - 0.040, 0.016) * ss(0.050, 0.070, f);
    const nose = reg === 'nose' ? 0.6 + 0.4 * ss(-0.010, -0.028, s) : 0;
    const under = gs(s + 0.004, 0.006) * gs(ar - 0.030, 0.012) * ss(0.070, 0.080, f);
    const chin = gs(s + 0.088, 0.010) * gs(r, 0.016) * ss(0.080, 0.090, f);
    const warm = Math.min(1, 0.55 * cheek + 0.55 * nose + 0.25 * chin) * (1 - vm);
    tint = mix3(tint, [0.62, 0.345, 0.285], warm);
    tint = mix3(tint, [0.52, 0.375, 0.33], 0.45 * under);
    // the T-zone's sheen: forehead, the nose, the chin a little; the cheeks matter
    const tz = Math.max(ss(0.030, 0.045, s) * (1 - ss(0.080, 0.095, s)) * gs(r, 0.032), reg === 'nose' ? 1 : 0, 0.6 * chin);
    rough = Math.min(rough, 0.42 - 0.10 * tz);
    if (reg === 'face' && cheek > 0.3) rough = Math.max(rough, 0.44);
    // the brows (painted: dark hair over the brow ridge, thicker at the inner end) and the lash line, under the lenses
    for (const sd of [-1, 1]) {
      const er = r - sd * 0.030, along = er * sd;   // (+ outwards)
      const bc = 0.0275 + 0.0030 * gs(along - 0.004, 0.012) - 0.010 * Math.max(0, along - 0.010) ** 2 / 0.0004 * 0.25, bw = 0.0034 - 0.0011 * ss(-0.010, 0.022, along);
      const brow = ss(bw, bw * 0.55, Math.abs(s - bc)) * ss(-0.0205, -0.0165, along) * (1 - ss(0.020, 0.026, along)) * ss(0.074, 0.080, f);
      tint = mix3(tint, [0.075, 0.050, 0.035], 0.85 * brow);
      if (brow > 0.4) rough = Math.max(rough, 0.55);
      const lash = gs(s - 0.0062 - 0.0035 * (er / 0.014) ** 2, 0.0009) * (1 - ss(0.011, 0.015, Math.abs(er))) * ss(0.078, 0.082, f);
      tint = mix3(tint, [0.06, 0.04, 0.03], 0.9 * lash);
    }
    // the ears: warm, redder at the rim and the lobe (thin, blood near the surface)
    if (reg === 'ear' || (ar > 0.066 && f < 0.02 && f > -0.04 && s < 0.04 && s > -0.04)) {
      const e = earLocal(p), rim = e ? ss(0.010, 0.017, e.d) : 0;
      tint = mix3(tint, [0.62, 0.335, 0.28], 0.45 + 0.35 * rim);
      rough = 0.40;
    }
    // the neck under the jaw: a touch paler, cooler; the stubble's shadow, very faint, on the upper lip and the jaw
    const stub = (gs(s + 0.043, 0.006) * gs(r, 0.020) * (1 - vm) + gs(s + 0.085, 0.022) * ss(0.020, 0.045, ar) * ss(0.02, 0.06, f) * 0.6) * 0.18;
    tint = mix3(tint, [0.42, 0.33, 0.28], stub);
    // how much to keep: most round the mouth, the nose and the lids' edge; the ears; the cranium (under the hair) least
    const front = ss(0.03, 0.07, f);
    let keep = 1.5 + 6 * front * gs(s + 0.035, 0.050) * gs(r, 0.045);
    keep += 10 * vm + (reg === 'nose' ? 6 : 0) + 4 * gs(Math.hypot(s + 0.058, Math.max(0, ar - 0.020)), 0.006);
    if (reg === 'ear') keep = 2.5;   // (stage B fixes: 4.5 to 2.5; the ears are mostly behind the head and the jumper)
    if (s > 0.06 || f < -0.03) keep = 0.6;
    return { reg, tint, rough, wet, keep };
  }
  return { head, cranium, H, toL, earFrames, paint };
}
