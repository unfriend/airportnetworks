// The glass test's organs (stage 2b of the plan for All the way in at the Cloud Forest fidelity; the Cloud Forest test
// scene, plan row CF): what lies under the picnic person's glass skin, as fields and meshes in the scene's frame, built by
// gen_glass.mjs with the picnic's own generator (sdf.mjs, nets.mjs, qem.mjs) and checked here. Illustrative, but placed
// where they lie: the liver under the right ribs (dive's words go "straight through, under the ribs on the right"), its
// right lobe filling the right upper abdomen up under the dome, its thin left lobe across the middle, moulded to the
// wall's inside; the ribs, their cartilages, the breastbone and the thoracic spine; and the window, a block of the wall
// cut out over the liver just below the right ribs, its four cut faces carved: the skin, the fat as lobules between pale
// septa, a fascia, the muscle in fascicles, the peritoneum. No anatomy data, no patient data, no images: every number is
// our own choice, in the person's own frame (a along the body from the chest, towards the head; r to the person's right;
// n up, the floor 0), the frame person.mjs builds the person in.
import { compile, prune, gradient, union, inter, ellipsoid, plane, custom, norm, sub, add, mul, dot, cross } from '../data/sdf.mjs';

// the wall over the liver, from the skin inwards (metres): skin, fat, a fascia, muscle, the peritoneum; the liver under it
export const WALL = { skin: 0.0022, fat: 0.0140, fascia: 0.0152, muscle: 0.0235, deep: 0.0260 };
// the window: its middle and half sizes in the person's frame (a, r), and how wide the carved frame round it is (the
// cut's own slab of wall, M): just below the right costal margin, right of the midline, over the liver's right lobe
export const WINDOW = { a: -0.105, r: 0.040, ha: 0.022, hr: 0.022, M: 0.006 };

export function frameOf(D) {
  const U = D.PERSON.u, Rv = D.PERSON.R, UP = [0, 1, 0], C = D.PERSON.chest;
  const W = (a, r, n) => D.toWorld(a, r, n);
  const dirL = (a, r, n) => norm([a * U[0] + r * Rv[0], n, a * U[2] + r * Rv[2]]);
  const local = p => { const dx = p[0] - C[0], dz = p[2] - C[2]; return [dx * U[0] + dz * U[2], dx * Rv[0] + dz * Rv[2], p[1]]; };
  // how far a point lies outside the window's column (negative inside), the exact distance of a box in the (a, r) plane
  const bw = p => {
    const [a, r] = local(p), qx = Math.abs(a - WINDOW.a) - WINDOW.ha, qy = Math.abs(r - WINDOW.r) - WINDOW.hr;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0);
  };
  return { U, Rv, UP, W, dirL, local, bw };
}

// 3D cellular noise (our own): the distances to the nearest and second nearest of one jittered point a cell (size s)
function worley(seed, s) {
  const h = (i, j, k, c) => { let n = (i * 374761393 + j * 668265263 + k * 1274126177 + (seed + c * 7919) * 2654435761) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  return (x, y, z) => {
    const X = x / s, Y = y / s, Z = z / s, i0 = Math.floor(X), j0 = Math.floor(Y), k0 = Math.floor(Z);
    let f1 = 9, f2 = 9;
    for (let k = k0 - 1; k <= k0 + 1; k++) for (let j = j0 - 1; j <= j0 + 1; j++) for (let i = i0 - 1; i <= i0 + 1; i++) {
      const dx = i + h(i, j, k, 0) - X, dy = j + h(i, j, k, 1) - Y, dz = k + h(i, j, k, 2) - Z, d = dx * dx + dy * dy + dz * dz;
      if (d < f1) { f2 = f1; f1 = d; } else if (d < f2) f2 = d;
    }
    return [Math.sqrt(f1) * s, Math.sqrt(f2) * s];
  };
}
// a field scaled to read as metres near its surface (its value over its gradient's length): the person's skin is a union
// of ellipsoids' bounds, whose values run about two thirds of the distance under the belly
export const metric = (f, h = 0.0008) => (x, y, z) => {
  const v = f(x, y, z), gx = f(x + h, y, z) - f(x - h, y, z), gy = f(x, y + h, z) - f(x, y - h, z), gz = f(x, y, z + h) - f(x, y, z - h);
  return v * 2 * h / (Math.hypot(gx, gy, gz) || 2 * h);
};
const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const band = (d, a, b, w) => sstep(a - w, a + w, d) * (1 - sstep(b - w, b + w, d));

// the fields: the liver, the carved wall round the window (P: personFields(D))
export function glassFields(D, P) {
  const F = frameOf(D), { U, Rv, UP, W, dirL, local, bw } = F, AX = [U, Rv, UP];
  // the skin near the window and near the liver, pruned to those boxes (the whole person is hundreds of shapes)
  const winC = W(WINDOW.a, WINDOW.r, 0.15), livC = W(-0.05, 0.02, 0.10);
  const skinWin = metric(compile(prune(P.skin, winC, 0.09).n)), skinLiv = metric(compile(prune(P.skin, livC, 0.22).n));
  // the liver: a right lobe up under the dome and down to just below the costal margin, a thin left lobe across the
  // middle, joined; its visceral side a plane facing down, back and to the left (the anterior border's sharp edge); moulded
  // to the wall's inside (never nearer the skin than the wall is deep)
  const lobeR = ellipsoid(W(-0.058, 0.040, 0.112), AX, [0.105, 0.090, 0.072], 'liver');
  const lobeL = ellipsoid(W(-0.050, -0.035, 0.130), AX, [0.075, 0.085, 0.040], 'liver');
  const shape = inter(0.012, union(0.040, lobeR, lobeL), plane(W(-0.150, 0.03, 0.140), dirL(-0.80, -0.05, -0.45)));
  const liverN = inter(0.010, shape, custom((x, y, z) => skinLiv(x, y, z) + WALL.deep, livC, 0.25, 'liver', 1.5));
  const liver = compile(liverN);
  // the carved wall: the wall's material (from just under the skin to just under the peritoneum, where it meets the
  // liver) round the window, M wide; the window's faces carved by the layer they cut: the fat's lobules stand out 1 to
  // 1.3 mm between recessed septa, the muscle's fascicles 0.45 mm, the fascia a little back
  const fatW = worley(31, 0.0045), musW = worley(47, 0.0021);
  const relief = (x, y, z, d) => {
    let r = 0;
    const wf = band(d, WALL.skin, WALL.fat, 0.0003), wm = band(d, WALL.fascia, WALL.muscle, 0.0003), wa = band(d, WALL.fat, WALL.fascia, 0.0002);
    if (wf > 0) { const [f1, f2] = fatW(x, y, z); r += wf * (-0.0003 - 0.0010 * sstep(0, 0.0016, f2 - f1)); }
    if (wm > 0) { const [f1, f2] = musW(x, y, z); r += wm * (-0.00045 * sstep(0, 0.0007, f2 - f1)); }
    return r + wa * 0.0002;
  };
  const smaxK = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.max(a, b) + h * h * k * 0.25; };
  const slabF = (x, y, z) => {
    const s = skinWin(x, y, z), d = -s, p = [x, y, z], b = bw(p);
    let v = smaxK(s + 0.0006, -(s + WALL.deep + 0.004), 0.0006);
    v = smaxK(v, b - WINDOW.M, 0.0006);
    const rl = b < 0.004 && d > -0.002 && d < WALL.deep + 0.006 ? relief(x, y, z, d) : 0;
    return smaxK(v, -(b - rl), 0.0005);
  };
  const slabN = custom(slabF, winC, 0.09, 'slab', 2);
  // the layer at a depth under the skin: region, tint (linear albedo) and roughness; e (0 at a septum or a fascicle's edge,
  // 1 inside) from the same noise as the relief
  const layerAt = (p) => {
    const d = -skinWin(...p);
    if (d < WALL.skin) return { reg: 53, tint: [0.62, 0.40, 0.33], rough: 0.45 };
    if (d < WALL.fat) { const [f1, f2] = fatW(...p), e = sstep(0, 0.0016, f2 - f1); return { reg: 54, tint: mixv([0.66, 0.46, 0.34], [0.78, 0.56, 0.15], e), rough: 0.30 }; }
    if (d < WALL.fascia) return { reg: 56, tint: [0.80, 0.76, 0.68], rough: 0.30 };
    if (d < WALL.muscle) { const [f1, f2] = musW(...p), e = sstep(0, 0.0007, f2 - f1); return { reg: 55, tint: mixv([0.50, 0.17, 0.13], [0.34, 0.055, 0.045], e), rough: 0.36 }; }
    return { reg: 56, tint: [0.76, 0.66, 0.60], rough: 0.20 };
  };
  return Object.assign({}, F, { skinWin, skinLiv, liverN, liver, slabN, slabF, layerAt, winC, livC });
}
const mixv = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

// the bones, made directly as tubes of an elliptic section along paths at a depth under the torso's surface: twelve ribs
// each side (each flat, wider along the body than deep), the costal cartilages (the first seven to the breastbone, the
// eighth to tenth up to the one above: the costal margin), the breastbone, and the thoracic spine as a column of
// vertebral bodies. Paths found by marching out from the torso's axis to the surface of its three ellipsoids (person.mjs's
// torso, without the arms), then in along the surface's normal
export function bones(D, F) {
  const { U, Rv, UP, W } = F, AX = [U, Rv, UP];
  const trunkN = inter(0.016, union(0.028, ellipsoid(W(0.040, 0, 0.112), AX, [0.17, 0.155, 0.100]), ellipsoid(W(-0.160, 0, 0.094), AX, [0.13, 0.135, 0.084]), ellipsoid(W(-0.330, 0, 0.098), AX, [0.11, 0.168, 0.094])), plane([0, D.PERSON.back, 0], [0, -1, 0]));
  const trunk = compile(trunkN);
  // the surface point from the axis at level a, out at angle phi (0 the person's side s, +90 degrees up the front)
  const surf = (a, phi, s) => {
    const A = W(a, 0, 0.100), dir = add(mul(Rv, s * Math.cos(phi)), mul(UP, Math.sin(phi)));
    let t0 = 0, t1 = 0.003;
    while (trunk(...add(A, mul(dir, t1))) < 0 && t1 < 0.4) { t0 = t1; t1 += 0.003; }
    for (let i = 0; i < 24; i++) { const tm = (t0 + t1) / 2; if (trunk(...add(A, mul(dir, tm))) < 0) t0 = tm; else t1 = tm; }
    return add(A, mul(dir, (t0 + t1) / 2));
  };
  const under = (p, depth) => { const g = gradient(trunk, ...p); return { c: sub(p, mul(g, depth)), n: g }; };
  // onto the surface's inset (a cartilage's Bezier): the point moved along the gradient to depth under the surface
  const inset = (p, depth) => { let q = p; for (let i = 0; i < 3; i++) { const g = gradient(trunk, ...q); q = sub(q, mul(g, trunk(...q) + depth)); } return { c: q, n: gradient(trunk, ...q) }; };
  const D2R = Math.PI / 180, PH0 = -82 * D2R;
  const ribDepth = phi => (phi < 0 ? 0.017 + (0.032 - 0.017) * Math.min(1, -phi / (82 * D2R)) : 0.017 + (0.012 - 0.017) * Math.min(1, phi / (90 * D2R)));
  const DROP = [0.035, 0.050, 0.062, 0.072, 0.080, 0.086, 0.090, 0.088, 0.084, 0.078, 0.040, 0.022];
  const END = [50, 50, 50, 48, 45, 42, 36, 26, 16, 6, -5, -28];
  const parts = [], ribEnds = {};
  for (const s of [-1, 1]) for (let k = 1; k <= 12; k++) {
    const ab = 0.150 - 0.0235 * (k - 1), ph1 = END[k - 1] * D2R, n = Math.max(6, Math.round((ph1 - PH0) / (10 * D2R)));
    const pts = [], nrm = [];
    for (let i = 0; i <= n; i++) {
      const phi = PH0 + (ph1 - PH0) * i / n, a = ab - DROP[k - 1] * sstep(PH0, 90 * D2R, phi);
      const u = under(surf(a, phi, s), ribDepth(phi)); pts.push(u.c); nrm.push(u.n);
    }
    const tr = k === 1 ? 0.0034 : k > 10 ? 0.0026 : 0.0032, wr = k === 1 ? 0.0060 : k > 10 ? 0.0045 : 0.0066;
    parts.push(tube(pts, nrm, t => tr * taper(t), t => wr * taper(t), 6, { reg: 51, rough: 0.55, tint: [0.50, 0.44, 0.35] }));
    ribEnds[s + ':' + k] = { p: pts[pts.length - 1], t: norm(sub(pts[pts.length - 1], pts[pts.length - 2])), a: ab - DROP[k - 1] * sstep(PH0, 90 * D2R, ph1) };
  }
  // the breastbone: from the notch to the xiphoid's tip, 1 cm under the front's skin; its sides where the cartilages meet it
  const st = [], stN = [], ST = 16, stA = t => 0.150 - 0.165 * t, stW = t => (t < 0.25 ? 0.024 - 0.032 * t : t < 0.82 ? 0.016 : 0.016 - 0.050 * (t - 0.82));
  for (let i = 0; i <= ST; i++) { const t = i / ST, u = under(surf(stA(t), 90 * D2R, 1), 0.010); st.push(u.c); stN.push(u.n); }
  parts.push(tube(st, stN, t => 0.0042 * taper(t, 0.05), t => stW(t) * taper(t, 0.05), 8, { reg: 51, rough: 0.5, tint: [0.50, 0.44, 0.35] }, true));
  // the cartilages: a Bezier from the rib's end, along its way at first, to the breastbone's side at its level (the first
  // seven) or up to the cartilage above (the eighth to tenth), kept at the rib's depth under the surface
  const cartEnd = {};
  for (const s of [-1, 1]) for (let k = 1; k <= 10; k++) {
    const e = ribEnds[s + ':' + k];
    let to;
    if (k <= 7) { const t = Math.min(0.80, (k - 1) / 7.6 + 0.04); to = add(st[Math.round(t * ST)], mul(Rv, s * (stW(t) - 0.002))); }
    else { const up = cartEnd[s + ':' + (k - 1)]; to = add(up.mid, mul(Rv, s * 0.004)); }
    const L = Math.hypot(...sub(to, e.p)), c1 = add(e.p, mul(e.t, L * 0.40)), c2 = add(to, mul(norm(sub(e.p, to)), L * 0.25));
    const pts = [], nrm = [], m = Math.max(6, Math.round(L / 0.010));
    for (let i = 0; i <= m; i++) {
      const t = i / m, b = [0, 1, 2].map(j => (1 - t) ** 3 * e.p[j] + 3 * (1 - t) ** 2 * t * c1[j] + 3 * (1 - t) * t * t * c2[j] + t ** 3 * to[j]);
      const q = inset(b, 0.0125 + (0.010 - 0.0125) * t); pts.push(q.c); nrm.push(q.n);
    }
    cartEnd[s + ':' + k] = { mid: pts[Math.round(m * 0.55)] };
    const cr = k >= 8 ? 0.0034 : 0.0038;
    parts.push(tube(pts, nrm, t => cr * taper(t, 0.1, 0.55), t => (cr + 0.0016) * taper(t, 0.1, 0.55), 6, { reg: 52, rough: 0.30, tint: [0.47, 0.51, 0.54] }));
  }
  // the thoracic spine: twelve vertebral bodies, each a bulge on one column along the back, under the ribs' heads
  const sp = [], spN = [], SPN = 48;
  for (let i = 0; i <= SPN; i++) { const t = i / SPN, a = 0.160 - 0.290 * t, u = under(surf(a, -90 * D2R, 1), 0.040); sp.push(u.c); spN.push(u.n); }
  const bulge = t => 0.86 + 0.14 * Math.sin(Math.PI * (t * 12 + 0.5)) ** 2;
  parts.push(tube(sp, spN, t => 0.0115 * bulge(t) * taper(t, 0.03), t => 0.0150 * bulge(t) * taper(t, 0.03), 10, { reg: 51, rough: 0.55, tint: [0.48, 0.42, 0.33] }, true));
  return { parts, trunk };
}
// a tube's radius share along it: rounded to lo at the ends over the share w of its length
const taper = (t, w = 0.08, lo = 0.45) => lo + (1 - lo) * sstep(0, w, t) * sstep(0, w, 1 - t);
// a tube of an elliptic section (half depth tr(t) along the surface's normal, half width wr(t) across) along pts, closed at
// both ends by a point; normals the ellipse's own; flat: the section's long side lies along the surface (a rib's)
function tube(pts, nrms, tr, wr, sides, o) {
  const pos = [], nrm = [], tan = [], uv = [], tri = [], m = pts.length;
  let len = 0;
  const T = i => norm(sub(pts[Math.min(m - 1, i + 1)], pts[Math.max(0, i - 1)]));
  for (let i = 0; i < m; i++) {
    if (i) len += Math.hypot(...sub(pts[i], pts[i - 1]));
    const t = i / (m - 1), Ti = T(i), Ni = norm(sub(nrms[i], mul(Ti, dot(nrms[i], Ti)))), Bi = cross(Ti, Ni), a = tr(t), b = wr(t);
    for (let j = 0; j < sides; j++) {
      const th = 2 * Math.PI * j / sides, c = Math.cos(th), s = Math.sin(th);
      pos.push(...add(pts[i], add(mul(Ni, a * c), mul(Bi, b * s)))); nrm.push(...norm(add(mul(Ni, c / a), mul(Bi, s / b)))); tan.push(...Ti); uv.push(j / sides * 0.03, len);
    }
  }
  for (let i = 0; i + 1 < m; i++) for (let j = 0; j < sides; j++) {
    const a = i * sides + j, b = i * sides + (j + 1) % sides, c = (i + 1) * sides + (j + 1) % sides, d = (i + 1) * sides + j;
    tri.push(a, b, c, a, c, d);
  }
  // the ends: a point a little beyond each last ring, its normal along the tube
  for (const [i, sg] of [[0, -1], [m - 1, 1]]) {
    const Ti = T(i), base = pos.length / 3, r = Math.min(tr(i / (m - 1)), wr(i / (m - 1)));
    pos.push(...add(pts[i], mul(Ti, sg * r * 0.8))); nrm.push(...mul(Ti, sg)); tan.push(...Ti); uv.push(0, len * (sg > 0 ? 1 : 0));
    for (let j = 0; j < sides; j++) { const a = i * sides + j, b = i * sides + (j + 1) % sides; if (sg > 0) tri.push(a, b, base); else tri.push(b, a, base); }
  }
  return Object.assign({ pos, nrm, tan, uv, tri }, o);
}

// the checks the generator and the test share (positions in the scene's frame; skin: the compiled skin field; liver: the
// liver's field): every liver vertex under the wall (at least the wall's depth less 5 mm under the skin, as the fields measure it), every bone at
// least 3 mm under the skin and none within 3 mm of the carved frame round the window; the window's floor the liver (at 6 mm under the wall, inside
// it) and nothing of the person over the window (no hand or arm in the column over the skin)
export function glassChecks(D, skin0, liver, M) {
  const F = frameOf(D), skin = metric(skin0), out = { liverDepth: Infinity, boneDepth: Infinity, boneWin: Infinity, floor: 0, floorN: 0, clear: 0, clearN: 0 };
  const at = (k, i) => [M[k].pos[3 * i], M[k].pos[3 * i + 1], M[k].pos[3 * i + 2]];
  for (let i = 0; i < M.liver.pos.length / 3; i++) { const p = at('liver', i), d = -skin(...p); if (d < out.liverDepth) { out.liverDepth = d; out.liverAt = F.local(p).map(v => Math.round(v * 1000) / 1000); } }
  for (let i = 0; i < M.bones.pos.length / 3; i++) {
    const p = at('bones', i), d = -skin(...p);
    out.boneDepth = Math.min(out.boneDepth, d);
    if (d < WALL.deep + 0.010 && F.local(p)[2] > 0.10) out.boneWin = Math.min(out.boneWin, F.bw(p));   // (the front's: not the back's ribs)
  }
  for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) {
    // down the column from 40 cm: the torso's top is the first entry into the skin that stays inside for 4 cm; anything
    // inside above it (a hand, an arm) is something of the person over the window
    const a = WINDOW.a + WINDOW.ha * 0.9 * i / 4, r = WINDOW.r + WINDOW.hr * 0.9 * j / 4, top = F.W(a, r, 0.40);
    let y = 0.40, above = false, run = 0, entry = -1;
    for (; y > 0; y -= 0.0005) {
      if (skin(top[0], y, top[2]) < 0) { if (run === 0) entry = y; run += 0.0005; if (run >= 0.04) break; }
      else { if (run > 0) above = true; run = 0; }
    }
    if (entry < 0) { out.floorN++; out.clearN++; continue; }
    const g = gradient(skin, top[0], entry, top[2]), q = sub([top[0], entry, top[2]], mul(g, WALL.deep + 0.006));
    out.floorN++; if (liver(...q) < 0) out.floor++;
    out.clearN++; if (!above) out.clear++;
  }
  out.ok = out.liverDepth >= WALL.deep - 0.005 && out.boneDepth >= 0.003 && out.boneWin >= WINDOW.M + 0.003 && out.floor === out.floorN && out.clear === out.clearN;
  for (const k of ['liverDepth', 'boneDepth', 'boneWin']) out[k] = Math.round(out[k] * 1e5) / 1e5;
  return out;
}
