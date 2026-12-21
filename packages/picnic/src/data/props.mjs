// The blanket and the picnic things (stage A): meshes made directly from their shapes (lathes, grids, tubes), with
// normals and tangents from the shape and uv in metres. The blanket is a 100 x 80 grid over its rest rectangle, lying on a
// 1.6 cm grass layer, its edges rolled down a little (the hem), pressed under the body, one corner turned over (a roll,
// then the flap's underside up, two layers there); a fringe of 2.5 mm strands on its short sides. The sunglasses sit on
// the face: the bridge on the nose, the temples along the head to over the ears, each placed on the head's own surface
// (in contact: no gap, no crossing). Regions (misc.r) and roughness per part, as the materials read them.
import { norm, sub, add, mul, cross, dot, compile, gradient } from './sdf.mjs';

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

// ---- the blanket's surface height at (x, z) where it lies flat (no fold): the grass layer, the hem's roll, pressed under
// the body (foot(x, z): 1 under the body's contact, from the skin field), a few soft waves
export function blanketHeight(D, foot, wave) {
  const B = D.BLANKET, x0 = B.c[0] - B.w / 2, z0 = B.c[1] - B.d / 2;
  return (x, z) => {
    const ex = Math.min(x - x0, x0 + B.w - x), ez = Math.min(z - z0, z0 + B.d - z), e = Math.min(ex, ez);
    const lift = 0.004 * Math.exp(-Math.max(0, e) / 0.05);           // the edges lifted a little over the grass's spring
    const hem = e < 0.012 ? -0.010 * (1 - Math.max(0, e) / 0.012) ** 2 : 0;   // the hem's roll down to the grass
    const f = foot(x, z), w = wave(x, z);
    return B.y + lift + hem - 0.013 * f + 0.003 * w * (1 - f);
  };
}

export function makeBlanket(D, P, rng) {
  const B = D.BLANKET, x0 = B.c[0] - B.w / 2, z0 = B.c[1] - B.d / 2, [NX, NZ] = [100, 80];
  const skinF = compile(P.skin), wv = (x, z) => Math.sin(x * 7.1 + 0.4) * Math.sin(z * 5.3 + 1.1) * 0.6 + Math.sin(x * 13 + z * 9) * 0.4;
  const foot = (x, z) => { const d = skinF(x, 0.03, z); return Math.min(1, Math.max(0, (0.05 - d) / 0.05)) ** 2; };
  const hb = blanketHeight(D, foot, wv);
  // radial folds round the body's contact: ridges across the slope of the press
  const fold = (x, z) => { const f = foot(x, z); return 0.0035 * Math.sin(Math.atan2(z - D.CENTRE[2], x - D.CENTRE[0]) * 14) * f * (1 - f) * 4; };
  // the turned-over corner: the near-right one, folded along a line 0.24 m in, rolled over a 1.5 cm radius
  const cx = x0 + B.w, cz = z0 + B.d, cL = 0.24, rho = 0.015, s2 = Math.SQRT1_2;
  const place = (x, z) => {
    // s: how far the rest point is inside the fold line (negative: on the flap)
    const s = ((cx - x) + (cz - z)) * s2 - cL * s2;
    const y = hb(x, z) + fold(x, z);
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
  // the bottle: green glass, a lathe 32 x 24, drawn opaque
  { const b = T.bottle, y0 = top(b.at[0], b.at[1]) - 0.002, R = b.r;
    const prof = v => {
      const h = v * b.h;
      if (v < 0.04) return [R * Math.sin(v / 0.04 * Math.PI / 2) * 0.96 + 0.0001, h * 0.5];
      if (h < 0.17) return [R, h];
      if (h < 0.235) { const t = (h - 0.17) / 0.065; return [R + (0.0125 - R) * (t * t * (3 - 2 * t)), h]; }
      if (h < 0.29) return [0.0125, h];
      return [0.0125 + 0.0025 * Math.sin((h - 0.29) / 0.01 * Math.PI), h];
    };
    const m = lathe([b.at[0], y0, b.at[1]], prof, 32, 24, { reg: REG.glass, lu: 2 * Math.PI * R, lv: b.h });
    // (the top closed by its last ring: a small cap)
    Object.assign(m, { rough: 0.05, tint: [0.10, 0.28, 0.12, 0] }); gloss.push(m); }
  // two apples: dimpled balls 24 x 16, a short stem
  for (const a of T.apples) {
    const y0 = top(a.at[0], a.at[1]) + a.r * 0.86, c = [a.at[0], y0, a.at[1]];
    const m = grid((u, v) => {
      const th = v * Math.PI, ph = u * Math.PI * 2;
      const r = a.r * (1 - 0.22 * Math.exp(-((th / 0.38) ** 2)) - 0.14 * Math.exp(-(((Math.PI - th) / 0.34) ** 2)) + 0.025 * Math.sin(5 * ph) * Math.sin(th) ** 2) * (1 + 0.05 * Math.cos(th));
      return [c[0] + r * Math.sin(th) * Math.sin(ph), c[1] + r * Math.cos(th) * 0.92, c[2] + r * Math.sin(th) * Math.cos(ph)];
    }, 24, 16, { closedU: true, flip: true, reg: REG.apple, lu: 0.25, lv: 0.12 });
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
    const m = lathe([g.at[0], y0, g.at[1]], prof, 32, 24, { reg: REG.enamel, lu: 2 * Math.PI * R, lv: 2 * H });
    m.rough = 0.12; m.tint = [0.88, 0.88, 0.84, 0]; gloss.push(m);
    const hx = g.at[0] + R, hz = g.at[1];
    const hd = tube(s => { const a = (s - 0.5) * Math.PI * 1.25; return [hx + 0.022 * Math.cos(a) - 0.004, y0 + H * 0.55 + 0.028 * Math.sin(a), hz]; }, 0.0045, 12, 10, { reg: REG.enamel });
    hd.rough = 0.12; hd.tint = [0.88, 0.88, 0.84, 0]; gloss.push(hd); }
  // the sunglasses on the face: each lens a rounded oblong, slightly wrapped; the rims, the bridge, the temples
  { const { H: Hh, hs, hr, hf } = P, headF = compile(P.head);
    // a point moved out along the face's normal until it is d off the head's surface
    const onHead = (p, d) => { let q = p; for (let i = 0; i < 12; i++) { const v = headF(...q), g = gradient(headF, ...q); q = add(q, mul(g, d - v)); } return q; };
    const lensPts = [];
    for (const sd of [-1, 1]) {
      const c0 = Hh(0.010, sd * 0.033, 0.112), wrap = sd * 0.16;
      const ax = norm(add(mul(hr, Math.cos(wrap)), mul(hf, -Math.sin(wrap)))), nn = norm(cross(ax, hs)), up = hs;
      const nOut = dot(nn, hf) > 0 ? nn : mul(nn, -1);
      const rim = a => { const ca = Math.cos(a), sa = Math.sin(a), k = 4, e = Math.pow(Math.pow(Math.abs(ca), k) + Math.pow(Math.abs(sa), k), -1 / k); return [0.026 * ca * e * (1 + 0.08 * sa), 0.020 * sa * e * (1 - 0.1 * ca * sd)]; };
      // the lens: a front and a back face, 32 round x 3 rings, bulging 1.5 mm
      for (const face of [1, -1]) {
        const m = grid((u, v) => { const [x, y] = rim(u * Math.PI * 2), r = v; const bulge = 0.0015 * (1 - r * r) * face + face * 0.001; return add(c0, add(mul(ax, x * r), add(mul(up, y * r), mul(nOut, bulge)))); }, 32, 3, { closedU: true, flip: face < 0, reg: REG.lens, lu: 0.05, lv: 0.02 });
        m.rough = 0.05; m.tint = [0.04, 0.05, 0.05, 0]; gloss.push(m);
      }
      // the rim
      const r = tube(t => { const [x, y] = rim(t * Math.PI * 2); return add(c0, add(mul(ax, x), mul(up, y))); }, 0.0016, 6, 32, { reg: REG.frame });
      r.rough = 0.25; r.tint = [0.05, 0.04, 0.035, 0]; gloss.push(r);
      lensPts.push({ c0, ax, up, outer: add(c0, mul(ax, 0.026 * sd > 0 ? 0.026 : -0.026)), inner: add(c0, mul(ax, sd > 0 ? -0.026 : 0.026)) });
      // the temple: from the lens's outer edge back along the head (2 mm off its surface) to over the ear, then down
      const hinge = add(c0, add(mul(ax, sd * 0.027), mul(up, 0.006)));
      const ctrl = [hinge, Hh(0.026, sd * 0.070, 0.070), Hh(0.030, sd * 0.078, 0.030), Hh(0.033, sd * 0.080, -0.005), Hh(0.018, sd * 0.080, -0.028), Hh(-0.002, sd * 0.076, -0.036)];
      const pts = ctrl.map((p, i) => (i === 0 ? p : onHead(p, 0.0021)));
      const path = t => { const f = t * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(f)), w = f - i; return add(mul(pts[i], 1 - w), mul(pts[i + 1], w)); };
      const tm = tube(path, 0.0019, 6, 24, { reg: REG.frame });
      tm.rough = 0.25; tm.tint = [0.05, 0.04, 0.035, 0]; gloss.push(tm);
    }
    // the bridge: across the nose, resting on it (2 mm off the nose's surface at its middle)
    const mid = onHead(Hh(0.017, 0, 0.115), 0.0018), a = lensPts[0].inner, b = lensPts[1].inner;
    const br = tube(t => { const q = t < 0.5 ? add(mul(a, 1 - 2 * t), mul(mid, 2 * t)) : add(mul(mid, 2 - 2 * t), mul(b, 2 * t - 1)); return q; }, 0.0017, 6, 12, { reg: REG.frame });
    br.rough = 0.25; br.tint = [0.05, 0.04, 0.035, 0]; gloss.push(br);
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
