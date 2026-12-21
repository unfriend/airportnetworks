// The hair (stage B): a short crop, a shell 7 to 11 mm off the cranium (head.mjs), its edge a ragged hairline (the
// forehead, the temples, the sideburns, round the ears, down to the nape), its surface lifted into clumps that run with
// the flow from the crown (forwards over the top, down the sides and the back), with grooves between them: the strand
// direction (the flow) is given per point for the tangents the shader's two highlights run along, and the grooves give
// those highlights their breaks.
import { ellipsoid, roundCone, union, inter, diff, custom, offset, displace, noise3, compile, norm, sub, dot, add, mul, cross } from './sdf.mjs';

const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export function hairField(P) {
  const { H, hs, hr, hf, HC } = P, n1 = noise3(31), n2 = noise3(47), n3 = noise3(59);
  const toL = (x, y, z) => { const dx = x - HC[0], dy = y - HC[1], dz = z - HC[2]; return [dx * hs[0] + dy * hs[1] + dz * hs[2], dx * hr[0] + dy * hr[1] + dz * hr[2], dx * hf[0] + dy * hf[1] + dz * hf[2]]; };
  // the crown (the whorl), a little behind the top
  const crown = H(0.092, 0.010, -0.052), axis = norm(sub(crown, H(0.010, 0, -0.010)));
  // the flow at a point: away from the crown along the skull, swept forwards over the top and down at the sides
  const flow = p => {
    const n = norm(sub(p, H(0.010, 0, -0.012))), d = sub(p, crown), t = sub(d, mul(n, dot(d, n)));
    const [s] = toL(...p), down = mul(hs, -1), dn = sub(down, mul(n, dot(down, n)));
    // (below the crown's height the hair falls more along the head: towards the ears and the nape)
    const w = ss(0.06, 0.00, s);
    return norm(add(add(norm(t), mul(norm(dn), 0.9 * w)), mul(hf, 0.15 * (1 - w))));
  };
  // the clumps: across the flow a row of soft clumps about 6 mm wide with sharp grooves between them (a ridged noise);
  // along it long (about 3 cm), their ends broken by a slower noise
  const clump = (x, y, z) => {
    const p = [x, y, z], f = flow(p), nn = norm(sub(p, H(0.010, 0, -0.012))), side = norm(cross(f, nn)), q = sub(p, crown);
    const a = dot(q, f) * 34, b = dot(q, side) * 170, c = dot(q, nn) * 60;
    const ridge = 1 - Math.abs(n1(a, b, c));                     // (1 on a clump's middle, 0 in a groove)
    const breakUp = 0.5 + 0.5 * n2(a * 0.45, b * 0.35, c);
    const fine = n3(a * 2.2, b * 2.6, c * 2);
    return 0.0030 * ridge * (0.65 + 0.35 * breakUp) + 0.0006 * fine;
  };
  // the hairline by the angle round the head (phi: 0 at the face, +-pi/2 at the sides, pi at the back): over the
  // forehead, the temples' corners, the sideburns down in front of the ears, the arc over each ear, the nape; ragged
  const rag = noise3(53), rag2 = noise3(57);
  const lineAt = phi => {
    const a = Math.abs(phi);
    const k = [[0, 0.077], [0.42, 0.074], [0.62, 0.060], [0.86, 0.040], [1.06, 0.010], [1.20, -0.004], [1.30, 0.020], [1.42, 0.034], [1.70, 0.036], [1.92, 0.018], [2.15, -0.030], [2.60, -0.068], [Math.PI, -0.074]];
    for (let i = 1; i < k.length; i++) if (a <= k[i][0]) { const t = (a - k[i - 1][0]) / (k[i][0] - k[i - 1][0]), u = t * t * (3 - 2 * t); return k[i - 1][1] + (k[i][1] - k[i - 1][1]) * u; }
    return k[k.length - 1][1];
  };
  const line = custom((x, y, z) => {
    const [s, r, f] = toL(x, y, z), phi = Math.atan2(r, f), rho = Math.max(0.03, Math.hypot(r, f));
    // (divided by its slope: where the line falls fast round the temples the field would be far steeper than a distance)
    const g = (lineAt(phi + 0.01) - lineAt(phi - 0.01)) / 0.02 / rho, v = (lineAt(phi) + 0.0025 * rag(x * 180, y * 180, z * 180) + 0.0035 * rag2(x * 55, y * 55, z * 55) - s) / Math.sqrt(1.4 + g * g);
    // (near the head's long axis, deep inside it, the angle is undefined: there it is simply inside)
    const w = ss(0.02, 0.04, Math.hypot(r, f));   // (rho is at least 3 cm)
    return -0.05 + (v + 0.05) * w;
  }, HC, 1e9, 'hair', 3.5);
  // how far above the hairline (metres, along the head), for the hair's taper to it
  const above = (x, y, z) => { const [s, r, f] = toL(x, y, z); return s - lineAt(Math.atan2(r, f)); };
  // the shell over the cranium, thin at the hairline (the short hair lies down to the skin there) and about 7 mm over the
  // rest; a clump stands up to 3.6 mm proud of the shell's base
  const thick = (x, y, z) => 0.0012 + 0.0060 * ss(-0.002, 0.016, above(x, y, z));
  const shell = displace(offset(P.HD.cranium, thick), (x, y, z) => -clump(x, y, z) * (0.35 + 0.65 * ss(0.0, 0.014, above(x, y, z))), 0.0040);
  // (the ears stay out of it)
  const ears = P.HD.earFrames.map(F => ellipsoid(add(F.o, add(mul(F.eu, 0.004), mul(F.eb, 0.014))), [F.eu, F.eb, F.en], [0.040, 0.026, 0.030], 'hair'));
  // loose locks over the hairline (stage B fixes: the edge was one clean crease): 17 short clumps, 3.4 mm thick at the root
  // and 13 to 19 mm long, lying with the flow from 7 mm above the line at the temples, over the ears, at the sideburns and
  // the nape, so each reaches 6 to 12 mm past it
  const cr = compile(P.HD.cranium), locks = [], PH = [0.50, 0.72, 0.95, 1.18, 1.62, 1.88, 2.15, 2.55];
  const lockAt = (phi, k) => {
    const s0 = lineAt(phi) + 0.007, sp = Math.sin(phi), cp = Math.cos(phi);
    let lo = 0.02, hi = 0.14; for (let it = 0; it < 30; it++) { const m = (lo + hi) / 2; if (cr(...H(s0, m * sp, m * cp)) < 0) lo = m; else hi = m; }
    const b = H(s0, (lo + 0.0025) * sp, (lo + 0.0025) * cp), len = 0.013 + 0.0015 * (k % 5);
    locks.push(roundCone(b, add(b, mul(flow(b), len)), 0.0034, 0.0022, 'hair'));
  };
  PH.forEach((ph, k) => { lockAt(-ph, k); lockAt(ph, k + 2); });
  lockAt(Math.PI, 3);
  const hair = diff(0.006, union(0.003, inter(0.004, shell, line), locks), union(0, ears));
  return { hair, flow };
}
