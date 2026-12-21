// The hair (stage A, coarse): a short crop, a shell 6 to 12 mm off the skull, lifted into clumps that follow a flow from
// the crown (noise stretched along the flow), its edge a ragged hairline above the forehead, the ears and the nape; the
// ears left out. Its strand direction (the flow) is given per point for the tangents the highlights run along.
import { ellipsoid, union, inter, diff, custom, plane, offset, displace, noise3, norm, sub, dot, add, mul, cross } from './sdf.mjs';

export function hairField(P) {
  const { H, hs, hr, hf } = P, n1 = noise3(31), n2 = noise3(47);
  const crown = H(0.07, 0.0, -0.045);
  // the flow at a point: away from the crown along the skull, forwards over the top
  const flow = p => { const d = sub(p, crown), n = norm(sub(p, H(0.0, 0, -0.01))); const t = sub(d, mul(n, dot(d, n))); return norm(add(t, mul(hf, 0.004))); };
  // the clumps: noise stretched along the flow (40:1 in the shader's highlights; 6:1 here in the shape)
  const clump = (x, y, z) => {
    const p = [x, y, z], f = flow(p), side = norm(cross(f, norm(sub(p, H(0, 0, -0.01))))), q = sub(p, crown);
    // (measured from the crown, where the flow turns fastest: from the scene's origin a turning flow swept the noise
    // through metres, ridges thinner than a cell)
    const a = dot(q, f) * 60, b = dot(q, side) * 200, c = dot(q, hs) * 120;   // (clumps about 5 mm across: finer ones made ridges thinner than a cell)
    return 0.0024 * n1(a, b, c) + 0.0010 * n2(a * 2.3, b * 1.7, c * 2);
  };
  const skull = ellipsoid(H(0.024, 0, -0.018), [hs, hr, hf], [0.100, 0.076, 0.098], 'hair');
  const shell = displace(offset(skull, 0.0085), (x, y, z) => -clump(x, y, z), 0.004);
  // the hairline: a tipped plane (higher over the forehead, down to the nape), the sides above the ears, ragged
  const rag = noise3(53);
  const T = f => f >= 0.04 ? 0.062 : f >= -0.03 ? 0.025 + 0.037 * (f + 0.03) / 0.07 : f >= -0.09 ? -0.07 + 0.095 * (f + 0.09) / 0.06 : -0.07;
  const line = custom((x, y, z) => {
    const p = sub([x, y, z], P.HC), s = dot(p, hs), f = dot(p, hf);
    return T(f) + 0.003 * rag(x * 160, y * 160, z * 160) - s;
  }, P.HC, 1e9, 'hair');
  const ears = [-1, 1].map(sd => ellipsoid(H(0.004, sd * 0.079, -0.012), [hs, hr, hf], [0.040, 0.030, 0.030], 'hair'));
  const hair = diff(0.006, inter(0.004, shell, line), union(0, ears));
  return { hair, flow };
}
