// The blanket and the picnic things (stage A): meshes made directly from their shapes (lathes, grids, tubes), with
// normals and tangents from the shape and uv in metres. The blanket is a 160 x 128 grid over its rest rectangle, lying on a
// 1.6 cm grass layer, its edges rolled down a little (the hem), pressed under the body down to its underside (every part
// that lies on it touches it: blanketPress), one corner turned over (a roll,
// then the flap's underside up, two layers there); a fringe of 2.5 mm strands on its short sides. The sunglasses sit on
// the face: the bridge on the nose, the temples along the head to over the ears, each placed on the head's own surface
// (in contact: no gap, no crossing). Regions (misc.r) and roughness per part, as the materials read them.
import { norm, sub, add, mul, cross, dot, compile, gradient, prune, union } from './sdf.mjs';
import { clothFields } from './cloth.mjs';

export const REG = { body: 0, face: 1, lip: 2, ear: 3, hand: 4, nail: 5, foot: 6, nose: 7, hair: 8,
  shirt: 10, shorts: 11, jumper: 12, button: 13, wool: 20, flap: 21, fringe: 22,
  glass: 30, apple: 31, enamel: 32, lens: 33, frame: 34, wicker: 40, cover: 41, pages: 42 };

// a mesh from a grid of a shape P(u, v) (u, v from 0 to 1): nu x nv quads; closedU joins u's ends; lu, lv the uv's
// metres; flip reverses the winding (the normal is dP/du x dP/dv, then flipped)
export function grid(P, nu, nv, o = {}) {
  const cu = !!o.closedU, ru = cu ? nu : nu + 1, rv = nv + 1, pos = [], nrm = [], tan = [], uv = [], tri = [];
  const e = 1e-4;
  for (let j = 0; j < rv; j++) for (let i = 0; i < ru; i++) {
    const u = i / nu, v = j / nv, p = P(u, v);
    const du = sub(P(Math.min(1, u + e), v), P(Math.max(0, u - e), v)), dv = sub(P(u, Math.min(1, v + e)), P(u, Math.max(0, v - e)));
    let n = norm(cross(du, dv)); if (o.flip) n = mul(n, -1);
    if (!isFinite(n[0]) || (n[0] === 0 && n[1] === 0 && n[2] === 0)) n = o.up || [0, 1, 0];
    pos.push(...p); nrm.push(...n); tan.push(...norm(du)); uv.push(u * (o.lu || 1), v * (o.lv || 1));
  }
  const id = (i, j) => j * ru + (cu ? i % nu : i);
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    const a = id(i, j), b = id(i + 1, j), c = id(i + 1, j + 1), d = id(i, j + 1);
    if (o.flip) tri.push(a, c, b, a, d, c); else tri.push(a, b, c, a, c, d);
  }
  return { pos, nrm, tan, uv, tri, reg: o.reg || 0 };
}
// meshes joined, each vertex keeping its region (and roughness, tint and weight as given per mesh, or per vertex)
export function join(list) {
  const out = { pos: [], nrm: [], tan: [], uv: [], tri: [], reg: [], rough: [], tint: [], wgt: [] };
  for (const m of list) {
    const base = out.pos.length / 3, n = m.pos.length / 3;
    for (const k of ['pos', 'nrm', 'tan', 'uv']) for (const v of m[k]) out[k].push(v);
    for (const t of m.tri) out.tri.push(t + base);
    for (let i = 0; i < n; i++) {
      out.reg.push(Array.isArray(m.reg) ? m.reg[i] : m.reg);
      out.rough.push(Array.isArray(m.rough) ? m.rough[i] : m.rough === undefined ? 0.5 : m.rough);
      const t = Array.isArray(m.tint) && Array.isArray(m.tint[0]) ? m.tint[i] : m.tint || [0.8, 0.8, 0.8, 0];
      out.tint.push(t);
      out.wgt.push(Array.isArray(m.wgt) ? m.wgt[i] : m.wgt || 0);
    }
  }
  return out;
}
// a lathe about the vertical through c: profile(v) -> [radius, height] (v 0..1), nu round
export function lathe(c, profile, nu, nv, o = {}) {
  return grid((u, v) => { const [r, h] = profile(v), a = u * Math.PI * 2; return [c[0] + r * Math.sin(a), c[1] + h, c[2] + r * Math.cos(a)]; }, nu, nv, Object.assign({ closedU: true }, o));
}
// a tube along a path(t) -> point (t 0..1), radius r(t), nu round, nv along; ends left open (each end against something)
export function tube(path, r, nu, nv, o = {}) {
  const frame = t => {
    const p = path(t), q = path(Math.min(1, t + 1e-3)), q0 = path(Math.max(0, t - 1e-3)), T = norm(sub(q, q0));
    const ref = Math.abs(T[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], N = norm(cross(T, ref)), B = cross(T, N);
    return [p, N, B];
  };
  return grid((u, v) => { const [p, N, B] = frame(v), a = u * Math.PI * 2, rr = typeof r === 'function' ? r(v) : r; return add(p, add(mul(N, rr * Math.cos(a)), mul(B, rr * Math.sin(a)))); }, nu, nv, Object.assign({ closedU: true }, o));
}
// a box (centre, three unit axes, half sizes): 12 triangles
export function box(c, ax, h, o = {}) {
  const out = { pos: [], nrm: [], tan: [], uv: [], tri: [], reg: o.reg || 0 };
  for (let k = 0; k < 3; k++) for (const s of [-1, 1]) {
    const n = mul(ax[k], s), a = ax[(k + 1) % 3], b = ax[(k + 2) % 3], ha = h[(k + 1) % 3], hb = h[(k + 2) % 3], base = out.pos.length / 3;
    const ctr = add(c, mul(n, h[k]));
    for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { out.pos.push(...add(ctr, add(mul(a, x * ha), mul(b, y * hb)))); out.nrm.push(...n); out.tan.push(...a); out.uv.push((x + 1) * ha, (y + 1) * hb); }
    if (s > 0) out.tri.push(base, base + 1, base + 2, base, base + 2, base + 3); else out.tri.push(base, base + 2, base + 1, base, base + 3, base + 2);
  }
  return out;
}

// ---- the blanket's surface height at (x, z) where it lies flat (no fold): the grass layer, the hem's roll, a few soft
// waves, less the press (press(x, z): metres, 0 to 1.3 cm: where the body lies, the wool down to its underside)
const PRESS_MAX = 0.013, PRESS_SINK = 0.002, PRESS_R = 0.045, PRESS_G = 0.01;
export function blanketRest(D, wave) {
  const B = D.BLANKET, x0 = B.c[0] - B.w / 2, z0 = B.c[1] - B.d / 2;
  return (x, z) => {
    const ex = Math.min(x - x0, x0 + B.w - x), ez = Math.min(z - z0, z0 + B.d - z), e = Math.min(ex, ez);
    const lift = 0.004 * Math.exp(-Math.max(0, e) / 0.05);           // the edges lifted a little over the grass's spring
    const hem = e < 0.012 ? -0.010 * (1 - Math.max(0, e) / 0.012) ** 2 : 0;   // the hem's roll down to the grass
    return B.y + lift + hem + 0.003 * wave(x, z);
  };
}
export function blanketHeight(D, press, wave) { const rest = blanketRest(D, wave); return (x, z) => rest(x, z) - press(x, z); }
// the press (stage B fixes: the wool meets the body): on a 1 cm grid over the blanket, the lowest point of the body (the
// skin and the clothes) above each place, the wool taken down to 2 mm over it, so the body sinks 2 mm into the wool (at
// most 1.3 cm: the grass beneath), then
// spread by the largest of its neighbours' presses times a soft fall of 4.5 cm ((1 - r^2)^2), so the wool dips round
// whatever lies on it and every hand, heel and calf touches it (no gap, no crossing). Returns press(x, z) and under(x, z)
// (the body's underside there, 1 where nothing lies above)
const PRESS_MEMO = new Map();
export function blanketPress(D, P, wave) {
  if (PRESS_MEMO.has(P)) return PRESS_MEMO.get(P);
  const B = D.BLANKET, x0 = B.c[0] - B.w / 2, z0 = B.c[1] - B.d / 2, g = PRESS_G, NX = Math.round(B.w / g) + 1, NZ = Math.round(B.d / g) + 1;
  const CL = clothFields(P, D), env = union(0, P.skin, CL.shirt, CL.shorts, CL.jumper), rest = blanketRest(D, wave);
  const U = new Float64Array(NX * NZ).fill(1), T = 8;   // (tiles of 8 cells: the field pruned to each, from 2 cm under the wool to 10 cm over)
  for (let tj = 0; tj < NZ; tj += T) for (let ti = 0; ti < NX; ti += T) {
    const cx = x0 + (ti + T / 2) * g, cz = z0 + (tj + T / 2) * g, cy = 0.04, hd = Math.hypot(T * g / 2 + g, 0.06, T * g / 2 + g);
    const pr = prune(env, [cx, cy, cz], hd);
    if (pr.lo > 0) continue;
    const f = compile(pr.n);
    for (let j = tj; j < Math.min(NZ, tj + T); j++) for (let i = ti; i < Math.min(NX, ti + T); i++) {
      const x = x0 + i * g, z = z0 + j * g;
      let y = -0.012, k = 0;
      for (; k < 400 && y < 0.10; k++) { const d = f(x, y, z); if (d < 0.0002) break; y += Math.max(d / 1.4, 0.0003); }
      if (y < 0.10 && k < 400) U[j * NX + i] = y;
    }
  }
  const Dp = new Float64Array(NX * NZ);
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const u = U[j * NX + i]; if (u < 1) Dp[j * NX + i] = Math.min(PRESS_MAX, Math.max(0, rest(x0 + i * g, z0 + j * g) - (u + PRESS_SINK))); }
  const S = new Float64Array(NX * NZ), K = Math.ceil(PRESS_R / g);
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
    let m = 0;
    for (let b = -K; b <= K; b++) { const jj = j + b; if (jj < 0 || jj >= NZ) continue; for (let a = -K; a <= K; a++) { const ii = i + a; if (ii < 0 || ii >= NX) continue; const v = Dp[jj * NX + ii]; if (v <= m) continue; const r2 = ((a * a + b * b) * g * g) / (PRESS_R * PRESS_R); if (r2 >= 1) continue; const w = (1 - r2) * (1 - r2); if (v * w > m) m = v * w; } }
    S[j * NX + i] = m;
  }
  const bil = (A, x, z) => {
    const fx = Math.min(NX - 1.000001, Math.max(0, (x - x0) / g)), fz = Math.min(NZ - 1.000001, Math.max(0, (z - z0) / g)), i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j;
    return (A[j * NX + i] * (1 - u) + A[j * NX + i + 1] * u) * (1 - v) + (A[(j + 1) * NX + i] * (1 - u) + A[(j + 1) * NX + i + 1] * u) * v;
  };
  const out = { press: (x, z) => bil(S, x, z), under: (x, z) => bil(U, x, z), max: PRESS_MAX, sink: PRESS_SINK };
  PRESS_MEMO.set(P, out);
  return out;
}

export function makeBlanket(D, P, rng) {
  const B = D.BLANKET, x0 = B.c[0] - B.w / 2, z0 = B.c[1] - B.d / 2, [NX, NZ] = [160, 128];
  const wv = (x, z) => Math.sin(x * 7.1 + 0.4) * Math.sin(z * 5.3 + 1.1) * 0.6 + Math.sin(x * 13 + z * 9) * 0.4;
  const PR = blanketPress(D, P, wv), hb0 = blanketHeight(D, PR.press, wv);
  const foot = (x, z) => Math.min(1, PR.press(x, z) / PR.max);
  // (never more than the sink over the body's underside: the folds below cannot lift the wool into a hand or a heel)
  const hb = (x, z) => Math.min(hb0(x, z), PR.under(x, z) + PRESS_SINK);
  // radial folds round the body's contact: ridges across the slope of the press
  const fold = (x, z) => { const f = foot(x, z); return 0.0035 * Math.sin(Math.atan2(z - D.CENTRE[2], x - D.CENTRE[0]) * 14) * f * (1 - f) * 4; };
  // the turned-over corner: the near-right one, folded along a line 0.24 m in, rolled over a 1.5 cm radius
  const cx = x0 + B.w, cz = z0 + B.d, cL = 0.24, rho = 0.015, s2 = Math.SQRT1_2;
  const place = (x, z) => {
    // s: how far the rest point is inside the fold line (negative: on the flap)
    const s = ((cx - x) + (cz - z)) * s2 - cL * s2;
    const y = Math.min(hb0(x, z) + fold(x, z), PR.under(x, z) + PRESS_SINK);
    if (s >= 0) return { p: [x, y, z], flap: 0 };
    const arc = -s, ang = Math.min(Math.PI, arc / rho), lx = x - arc * s2, lz = z - arc * s2, yl = hb(lx, lz);   // (lx, lz: the point's foot on the fold line)
    if (ang < Math.PI) {
      // on the roll: round a cylinder along the fold line, from the sheet up and back over
      const back = rho * Math.sin(ang), up = rho * (1 - Math.cos(ang));
      return { p: [lx + back * s2, yl + up, lz + back * s2], flap: 1 };
    }
    // beyond the roll: lying back over the blanket, its underside up
    const beyond = arc - Math.PI * rho;
    const bx = lx - beyond * s2, bz = lz - beyond * s2;
    return { p: [bx, hb(bx, bz) + 0.004 + (2 * rho - 0.004) * Math.exp(-beyond / 0.02) + 0.001 * wv(x * 3, z * 3), bz], flap: 2 };
  };
  const pos = [], uv = [], reg = [], flapOf = [], tri = [];
  for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) {
    const x = x0 + B.w * i / NX, z = z0 + B.d * j / NZ, q = place(x, z);
    pos.push(...q.p); uv.push(x - x0, z - z0); flapOf.push(q.flap);
  }
  const id = (i, j) => j * (NX + 1) + i;
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
    // (wound so the top faces up: x across, z towards you)
    const a = id(i, j), b = id(i + 1, j), c = id(i + 1, j + 1), d = id(i, j + 1);
    tri.push(a, c, b, a, d, c);
  }
  return { pos, uv, tri, flapOf, hb, foot, place, x0, z0, NX, NZ };
}
// the fringe: 2.5 mm strands every 8 mm on the short sides, lying out over the grass; misc weight: how far along (the
// gust moves the tips)
export function makeFringe(D, hb, rng) {
  const B = D.BLANKET, x0 = B.c[0] - B.w / 2, z0 = B.c[1] - B.d / 2, out = { pos: [], nrm: [], tan: [], uv: [], tri: [], wgt: [] };
  for (const side of [-1, 1]) {
    const xe = side < 0 ? x0 : x0 + B.w;
    for (let z = z0 + 0.006; z < z0 + B.d - 0.004; z += 0.008) {
      const L = 0.035 + 0.014 * rng(), wdt = 0.0025, ang = (rng() - 0.5) * 0.35, base = out.pos.length / 3, dz = Math.sin(ang), dx = side * Math.cos(ang);
      for (let k = 0; k <= 2; k++) {
        const t = k / 3, x = xe + dx * L * t, zz = z + dz * L * t, y = (k === 0 ? hb(xe - side * 0.002, z) - 0.004 : 0.006 + 0.004 * (1 - t)) ;
        for (const s of [-1, 1]) { out.pos.push(x - dz * s * wdt / 2, y, zz + dx * s * wdt / 2); out.nrm.push(0, 1, 0); out.tan.push(dx, 0, dz); out.uv.push(t * L, (s + 1) * wdt / 2); out.wgt.push(t); }
      }
      out.pos.push(xe + dx * L, 0.005, z + dz * L); out.nrm.push(0, 1, 0); out.tan.push(dx, 0, dz); out.uv.push(L, wdt / 2); out.wgt.push(1);
      const w = side > 0;
      for (let k = 0; k < 2; k++) { const a = base + 2 * k, b = a + 1, c = a + 3, d = a + 2; if (w) out.tri.push(a, c, b, a, d, c); else out.tri.push(a, b, c, a, c, d); }
      if (w) out.tri.push(base + 4, base + 6, base + 5); else out.tri.push(base + 4, base + 5, base + 6);
    }
  }
  return out;
}

// ---- the picnic things: gloss (bottle, apples, mug, sunglasses) and craft (basket, book)
export function makeThings(D, P, hb) {
  const T = D.THINGS, gloss = [], craft = [];
  const top = (x, z) => hb(x, z);
  // the bottle: green glass, a lathe 28 x 20, drawn opaque (stage B fixes: 32 x 24 to 28 x 20, its triangles to the person)
  { const b = T.bottle, y0 = top(b.at[0], b.at[1]) - 0.002, R = b.r;
    const prof = v => {
      const h = v * b.h;
      if (v < 0.04) return [R * Math.sin(v / 0.04 * Math.PI / 2) * 0.96 + 0.0001, h * 0.5];
      if (h < 0.17) return [R, h];
      if (h < 0.235) { const t = (h - 0.17) / 0.065; return [R + (0.0125 - R) * (t * t * (3 - 2 * t)), h]; }
      if (h < 0.29) return [0.0125, h];
      return [0.0125 + 0.0025 * Math.sin((h - 0.29) / 0.01 * Math.PI), h];
    };
    const m = lathe([b.at[0], y0, b.at[1]], prof, 28, 20, { reg: REG.glass, lu: 2 * Math.PI * R, lv: b.h });
    // (the top closed by its last ring: a small cap)
    Object.assign(m, { rough: 0.05, tint: [0.10, 0.28, 0.12, 0] }); gloss.push(m); }
  // two apples: dimpled balls 22 x 14, a short stem
  for (const a of T.apples) {
    const y0 = top(a.at[0], a.at[1]) + a.r * 0.86, c = [a.at[0], y0, a.at[1]];
    const m = grid((u, v) => {
      const th = v * Math.PI, ph = u * Math.PI * 2;
      const r = a.r * (1 - 0.22 * Math.exp(-((th / 0.38) ** 2)) - 0.14 * Math.exp(-(((Math.PI - th) / 0.34) ** 2)) + 0.025 * Math.sin(5 * ph) * Math.sin(th) ** 2) * (1 + 0.05 * Math.cos(th));
      return [c[0] + r * Math.sin(th) * Math.sin(ph), c[1] + r * Math.cos(th) * 0.92, c[2] + r * Math.sin(th) * Math.cos(ph)];
    }, 22, 14, { closedU: true, flip: true, reg: REG.apple, lu: 0.25, lv: 0.12 });
    m.rough = 0.32; m.tint = [0.62, 0.08, 0.05, 0]; gloss.push(m);
    const st = tube(t => [c[0] + 0.004 * t, c[1] + a.r * 0.7 + 0.016 * t, c[2]], 0.0018, 6, 3, { reg: REG.apple });
    st.rough = 0.6; st.tint = [0.25, 0.16, 0.08, 0]; gloss.push(st);
  }
  // the mug: white enamel with a dark rim, its handle a bent tube
  { const g = T.mug, y0 = top(g.at[0], g.at[1]) - 0.001, R = g.r, H = g.h, t = 0.003;
    const prof = v => {
      // (base centre, out along the base, up the outside, over the rim, down the inside, to the inside's centre)
      if (v < 0.15) return [R * v / 0.15, 0];
      if (v < 0.5) return [R, H * (v - 0.15) / 0.35];
      if (v < 0.6) { const a = (v - 0.5) / 0.1 * Math.PI; return [R - t / 2 + t / 2 * Math.cos(a), H + t / 2 * Math.sin(a)]; }
      if (v < 0.9) return [R - t, H - (H - t) * (v - 0.6) / 0.3];
      return [(R - t) * (1 - (v - 0.9) / 0.1), t];
    };
    const m = lathe([g.at[0], y0, g.at[1]], prof, 28, 24, { reg: REG.enamel, lu: 2 * Math.PI * R, lv: 2 * H });
    m.rough = 0.12; m.tint = [0.88, 0.88, 0.84, 0]; gloss.push(m);
    const hx = g.at[0] + R, hz = g.at[1];
    const hd = tube(s => { const a = (s - 0.5) * Math.PI * 1.25; return [hx + 0.022 * Math.cos(a) - 0.004, y0 + H * 0.55 + 0.028 * Math.sin(a), hz]; }, 0.0045, 12, 10, { reg: REG.enamel });
    hd.rough = 0.12; hd.tint = [0.88, 0.88, 0.84, 0]; gloss.push(hd); }
  // the sunglasses on the face (stage B): acetate frames of an even, rounded section (4.4 x 3.6 mm round each lens, 5 x
  // 2.4 mm in the temples: thick enough that no edge is thinner than about 2 pixels at 1.5 m), the bridge resting on the
  // nose, the temples along the head (2.5 mm off it) and over the roots of the ears, then down behind them; each part a
  // smooth sweep (normals from the shape), the lenses in the rims 13 mm in front of the closed lids
  { const { H: Hh, hs, hr, hf } = P, headF = compile(P.head);
    // a point moved along the head's normal until it is d off its surface
    const onHead = (p, d) => { let q = p; for (let i = 0; i < 16; i++) { const v = headF(...q), g = gradient(headF, ...q); q = add(q, mul(g, d - v)); } return q; };
    // a sweep of an elliptic section along a path: at(t) -> [point, first section axis, second section axis] (units),
    // a and b the section's half sizes; nv steps along, nu round; closed paths repeat their first ring
    const sweep = (at, a, b, nu, nv, o) => {
      const m = grid((u, v) => { const [p, e1, e2] = at(v), th = u * Math.PI * 2, aa = typeof a === 'function' ? a(v) : a, bb = typeof b === 'function' ? b(v) : b; return add(p, add(mul(e1, aa * Math.cos(th)), mul(e2, bb * Math.sin(th)))); }, nu, nv, Object.assign({ closedU: true }, o));
      // (wound so the normals face out: test one vertex against its section's middle)
      const [p0] = at(0), q0 = m.pos.slice(0, 3), n0 = m.nrm.slice(0, 3);
      if (dot(sub(q0, p0), n0) < 0) { for (let i = 0; i < m.nrm.length; i++) m.nrm[i] = -m.nrm[i]; for (let q = 0; q < m.tri.length; q += 3) { const t = m.tri[q + 1]; m.tri[q + 1] = m.tri[q + 2]; m.tri[q + 2] = t; } }
      return m;
    };
    // a smooth path through points (Catmull-Rom), t from 0 to 1
    const spline = pts => t => {
      const n = pts.length - 1, f = Math.min(n - 1e-9, Math.max(0, t * n)), i = Math.floor(f), u = f - i;
      const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n, i + 2)];
      return [0, 1, 2].map(k => 0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * u + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * u * u + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * u * u * u));
    };
    const FR = { rough: 0.22, tint: [0.035, 0.030, 0.028, 0] };
    const lensPts = [];
    for (const sd of [-1, 1]) {
      const c0 = Hh(0.0095, sd * 0.0325, 0.0985), wrap = sd * 0.14;
      const ax = norm(add(mul(hr, Math.cos(wrap)), mul(hf, -Math.sin(wrap)))), up = norm(sub(hs, mul(ax, dot(hs, ax)))), nn = norm(cross(ax, up));
      const nOut = dot(nn, hf) > 0 ? nn : mul(nn, -1);
      // the lens's outline: a rounded oblong (a superellipse), a little narrower towards the nose below
      const rim = a => { const ca = Math.cos(a), sa = Math.sin(a), k = 3.6, e = Math.pow(Math.pow(Math.abs(ca), k) + Math.pow(Math.abs(sa), k), -1 / k); return [0.0255 * ca * e * (1 + 0.06 * sa), 0.0190 * sa * e * (1 - 0.08 * ca * sd * (sa < 0 ? 1 : 0.3))]; };
      const rimP = (a, grow) => { const [x, y] = rim(a), l = Math.hypot(x, y), g = 1 + grow / l; return add(c0, add(mul(ax, x * g), mul(up, y * g))); };
      // the lens: a front and a back face, 40 round x 3 rings, bulging 1.2 mm, its edge in the rim
      for (const face of [1, -1]) {
        const m = grid((u, v) => { const [x, y] = rim(u * Math.PI * 2), r = v; const bulge = 0.0012 * (1 - r * r) * face + face * 0.0007; return add(c0, add(mul(ax, x * r), add(mul(up, y * r), mul(nOut, bulge)))); }, 40, 3, { closedU: true, flip: face < 0, reg: REG.lens, lu: 0.05, lv: 0.02 });
        m.rough = 0.05; m.tint = [0.04, 0.05, 0.05, 0]; gloss.push(m);
      }
      // the rim: an elliptic section 4.4 mm across the outline, 3.6 mm deep, its middle 1 mm out from the lens's edge
      const rimAt = t => {
        const a = t * Math.PI * 2, p = rimP(a, 0.0010), q = rimP(a + 0.002, 0.0010), tg = norm(sub(q, p)), rad = norm(cross(tg, nOut));
        const radOut = dot(rad, sub(p, c0)) > 0 ? rad : mul(rad, -1);
        return [p, radOut, nOut];
      };
      const rm = sweep(rimAt, 0.0022, 0.0018, 8, 56, { reg: REG.frame, lu: 0.012, lv: 0.18 });
      Object.assign(rm, FR); gloss.push(rm);
      const outerA = sd > 0 ? 0.12 : Math.PI - 0.12, innerA = sd > 0 ? Math.PI - 0.30 : 0.30;
      lensPts.push({ c0, ax, up, nOut, outer: rimP(outerA, 0.0026), inner: rimP(innerA, 0.0020), sd });
      // the temple: from the hinge at the rim's outer top corner back along the head, over the ear's root, down behind it
      const L = lensPts[lensPts.length - 1], E = P.HD.earFrames.find(F => F.sd === sd);
      const hinge = add(L.outer, mul(nOut, -0.0020)), root = add(E.o, add(mul(E.eu, 0.0285), mul(E.eb, 0.0040)));
      const ctrl = [hinge, onHead(Hh(0.022, sd * 0.066, 0.060), 0.0042), onHead(Hh(0.026, sd * 0.072, 0.030), 0.0034), onHead(add(root, mul(E.eb, -0.006)), 0.0026),
        onHead(add(root, mul(E.eb, 0.004)), 0.0024), onHead(add(add(root, mul(E.eb, 0.013)), mul(E.eu, -0.008)), 0.0022), onHead(add(add(root, mul(E.eb, 0.017)), mul(E.eu, -0.020)), 0.0022)];
      const path = spline(ctrl);
      const tAt = t => {
        const p = path(t), q = path(Math.min(1, t + 0.01)), q0 = path(Math.max(0, t - 0.01)), tg = norm(sub(q, q0));
        const out = norm(sub(p, onHead(p, 0))), e2 = norm(sub(out, mul(tg, dot(out, tg)))), e1 = norm(cross(tg, e2));
        return [p, e1, e2];
      };
      const tm = sweep(tAt, t => 0.0025 * (1 - 0.25 * t), 0.0012, 8, 36, { reg: REG.frame, lu: 0.012, lv: 0.12 });
      Object.assign(tm, FR); gloss.push(tm);
    }
    // the bridge: across the nose from rim to rim, resting on it (1.5 mm off its surface at its middle), arched
    const a = lensPts[0].inner, b = lensPts[1].inner, mid = onHead(Hh(0.0145, 0, 0.100), 0.0030);
    const bpath = spline([a, add(add(mul(a, 0.55), mul(mid, 0.45)), mul(hs, 0.0018)), mid, add(add(mul(b, 0.55), mul(mid, 0.45)), mul(hs, 0.0018)), b]);
    const bAt = t => { const p = bpath(t), tg = norm(sub(bpath(Math.min(1, t + 0.01)), bpath(Math.max(0, t - 0.01)))), e2 = norm(sub(hf, mul(tg, dot(hf, tg)))); return [p, norm(cross(tg, e2)), e2]; };
    const br = sweep(bAt, 0.0021, 0.0017, 8, 14, { reg: REG.frame, lu: 0.012, lv: 0.04 });
    Object.assign(br, FR); gloss.push(br);
  }
  // the basket: a rounded oblong of wicker, open, its walls with thickness, a handle arched across
  { const k = T.basket, yaw = k.yaw * Math.PI / 180, [w, h, d] = k.size, y0 = top(k.at[0], k.at[1]) - 0.003, t = 0.006;
    const ca = Math.cos(yaw), sa = Math.sin(yaw), at = (x, y, z) => [k.at[0] + x * ca - z * sa, y0 + y, k.at[1] + x * sa + z * ca];
    const se = (a, s) => { const c = Math.cos(a), s2 = Math.sin(a), e = Math.pow(Math.pow(Math.abs(c), 5) + Math.pow(Math.abs(s2), 5), -1 / 5); return [w / 2 * s * c * e, d / 2 * s * s2 * e]; };
    const m = grid((u, v) => {
      const a = u * Math.PI * 2;
      let s, y;
      if (v < 0.12) { s = v / 0.12; y = 0; } else if (v < 0.5) { s = 1; y = h * (v - 0.12) / 0.38; } else if (v < 0.58) { const q = (v - 0.5) / 0.08 * Math.PI; s = 1 - t / w + t / w * Math.cos(q); y = h + t / 2 * Math.sin(q); } else if (v < 0.9) { s = 1 - 2 * t / w; y = h - (h - t) * (v - 0.58) / 0.32; } else { s = (1 - 2 * t / w) * (1 - (v - 0.9) / 0.1); y = t; }
      const [x, z] = se(a, s); return at(x, y, z);
    }, 48, 22, { closedU: true, reg: REG.wicker, lu: 1.2, lv: 0.6, flip: true });
    m.rough = 0.7; m.tint = [0.62, 0.45, 0.24, 0]; craft.push(m);
    const hd = tube(s => { const q = (s - 0.5) * Math.PI; return at(0, h + 0.16 * Math.cos(q), (d / 2 - 0.01) * Math.sin(q) * 1.02); }, 0.009, 8, 24, { reg: REG.wicker, lu: 0.05, lv: 0.6 });
    hd.rough = 0.7; hd.tint = [0.55, 0.40, 0.22, 0]; craft.push(hd); }
  // the paperback, open face down: two covers as a low tent over the page block, the pages' edges striped
  { const k = T.book, yaw = k.yaw * Math.PI / 180, [w, l, th] = k.size, y0 = top(k.at[0], k.at[1]);
    const X = [Math.cos(yaw), 0, Math.sin(yaw)], Z = [-Math.sin(yaw), 0, Math.cos(yaw)], Y = [0, 1, 0];
    for (const s of [-1, 1]) {
      const tilt = 0.13, ax = norm(add(mul(X, Math.cos(tilt)), mul(Y, -s * Math.sin(tilt)))), ay = norm(cross(Z, ax)), ayU = dot(ay, Y) > 0 ? ay : mul(ay, -1);
      const c = add([k.at[0], y0 + 0.012, k.at[1]], add(mul(X, s * w / 2), mul(Y, 0)));
      const cv = box(add(c, mul(ayU, 0.004)), [ax, ayU, Z], [w / 2, 0.0012, l / 2], { reg: REG.cover }); cv.rough = 0.55; cv.tint = s < 0 ? [0.20, 0.36, 0.52, 0] : [0.85, 0.80, 0.62, 0]; craft.push(cv);
      const pg = box(add(c, mul(ayU, -0.004)), [ax, ayU, Z], [w / 2 - 0.004, 0.0045, l / 2 - 0.004], { reg: REG.pages }); pg.rough = 0.8; pg.tint = [0.92, 0.89, 0.80, 0]; craft.push(pg);
    }
  }
  return { gloss: join(gloss), craft: join(craft) };
}
