// Proof three: the corner of a woollen blanket turned over on a roll, with its hem, its stitches and its twisted fringe.
// Millimetres, one unit a decimetre at the end. The corner is at 0, the cloth goes to +x and +z; the edge z = 0 is
// fringed, the edge x = 0 hemmed and stitched. One function, place(), says where a point of the flat cloth lies: the wool,
// its hem, its underside, the stitches and the fringe all ask it, so nothing can come loose from anything.
import { TAU, D2R, GOLDEN, add, sub, mul, mad, cross, norm, dot, len, mix, mix3, smooth, clamp, bell, lin, noise3, fbm, curve, rng } from '../math.mjs';

export const CLOTH = { x: 430, z: 400, thick: 6, hem: 9, legs: 255, roll: 22, fringe: 60, every: 10.2, seed: 11 };
// the tartan: bands across, in mm from the middle of one repeat, the same both ways
const RED = lin('#8f2b26'), WINE = lin('#701f24'), CREAM = lin('#ead9b8'), NAVY = lin('#22304f'), REPEAT = 250;
const band = x => { const d = Math.abs(((x / REPEAT + 0.17) % 1 + 1) % 1 - 0.5) * REPEAT, e = (a, b) => smooth(a - 0.9, a + 0.9, d) * (1 - smooth(b - 0.9, b + 0.9, d)); let c = RED; c = mix3(c, WINE, e(-9, 13)); c = mix3(c, NAVY, e(34, 62)); c = mix3(c, CREAM, e(46, 49.5)); c = mix3(c, CREAM, e(84, 88)); c = mix3(c, NAVY, e(97, 104)); return c; };
// wool(x, z) -> { col, h }: colour and height (0..1) of the twill at a place of the cloth, in mm; fine: false is what the
// eye sees from further off, for the vertices
export const wool = (x, z, fine = true, n = null) => {
  const a = band(x), b = band(z); if (!fine) return { col: mix3(a, b, 0.5), h: 0.5 };
  const p = 1.35, u = x / p, v = z / p, i = Math.floor(u), j = Math.floor(v), over = (((i + j) % 4) + 4) % 4 < 2, f = over ? u - i : v - j, g = over ? v - j : u - i, round = Math.sqrt(Math.max(0, 1 - (2 * f - 1) ** 2)), k = 0.35 + 0.65 * round, ply = 0.5 + 0.5 * Math.sin((g + f * 0.6) * TAU * 1.5), fuzz = n ? 0.5 + 0.5 * n(x * 1.7, z * 1.7, 3) : 0.5;
  return { col: mul(mix3(over ? a : b, over ? b : a, 0.12), 0.62 + 0.34 * k + 0.10 * ply * round + 0.14 * (fuzz - 0.5)), h: 0.75 * round + 0.25 * ply * round };
};

export function cloth(o = {}) {
  const c = { ...CLOTH, ...o }, n = noise3(c.seed), D0 = c.legs / Math.SQRT2, S2 = Math.SQRT1_2, rest = c.thick * 1.5 + 1.4;
  // the ground's soft waves, under both layers
  const wave = (x, z) => 2.6 * bell(((x + z) * Math.SQRT1_2 - 250 - 26 * n((x - z) / 80, 7, 0)) / 13) * smooth(-60, 80, x - z + 70 * n(x / 90, 0, 3)) + 5.5 * fbm(n, x / 210, 0.3, z / 210, 2) + 4 * bell((x - 330) / 60) * bell((z - 250) / 120) + 2;
  // the way over the roll, seen from the side: length l from the fold's foot -> [how far back, height], the last stretch
  // lying on the wool; the roll is a little wider here and narrower there (m: along the fold)
  const G = 1, LM = 230, KM = 17, table = [], roll = m => c.roll * (1 + 0.16 * n(m / 90, 4.2, 0.7) + 0.10 * (m / D0) ** 2);
  for (let k = 0; k < KM; k++) {
    const m = (k / (KM - 1) * 2 - 1) * (D0 + 90), R = roll(m), way = over => { const P = []; let x = 0, y = c.thick / 2, h = Math.PI; for (let l = 0; l <= LM; l += G) { P.push([x, y, h]); const t = l / (Math.PI * R), turn = t < 1.12 ? (t < 0.12 ? smooth(0, 0.12, t) : 1) / R * (0.94) : 0, back = smooth(1.12, 1.4, t) * Math.max(0, h * -1 + 0) ; if (turn) h -= turn * G; else { const low = clamp((y - rest) / 14); h += ((-over * smooth(0, 1, low)) - h) * 0.09; } x += Math.cos(h) * G; y += Math.sin(h) * G; if (y < rest && h < 0 && l > 40) y = rest; } return P; };
    table.push(way(0.42));
  }
  const over = (l, m) => { const a = clamp((m / (D0 + 90) + 1) / 2 * (KM - 1), 0, KM - 1.001), i = Math.floor(a), b = clamp(l / G, 0, LM - 1.001), j = Math.floor(b), f = a - i, g = b - j, q = (t, s) => { const A = table[t][s], B = table[t][Math.min(s + 1, LM)]; return [mix(A[0], B[0], g), mix(A[1], B[1], g)]; }, A = q(i, j), B = q(i + 1, j); return [mix(A[0], B[0], f), mix(A[1], B[1], f)]; };
  // the middle of the cloth at (x, z) of the flat blanket (it may lie past an edge: the fringe does)
  const place = (x, z) => {
    const d = (x + z) * S2, m = (x - z) * S2, D = D0 + 5 * n(m / 120, 0.4, 2.2); let X, Z, y, up = 0;
    if (d >= D) { X = x; Z = z; y = c.thick / 2; } else { const l = D - d, [b, h] = over(l, m), e = D + b; X = (e + m) * S2; Z = (e - m) * S2; y = h; up = smooth(70, 150, l); }
    // the turned corner does not lie quite flat: its edges lift a little here and there
    const lift = up * (3.2 * Math.max(0, n(m / 46, d / 60, 5.5)) + 5 * smooth(60, 0, d) * 0.6);
    return [X, y + wave(X, Z) + lift, Z];
  };
  const normal = (x, z) => { const e = 0.6, a = sub(place(x + e, z), place(x - e, z)), b = sub(place(x, z + e), place(x, z - e)); return norm(cross(b, a)); };
  return { ...c, place, normal, wave, n, D0 };
}

export function blanket(F, o = {}) {
  const c = cloth(o), { place, normal, n } = c, r = rng(c.seed), { cell = 5.6 } = o, PALE = lin('#efe2c8');
  const tone = (x, z, under, k = 1) => { const q = wool(x, z, false).col, w = under ? mix3(q, PALE, 0.055) : q; return mul(w, k * (0.93 + 0.12 * (0.5 + 0.5 * fbm(n, x / 26, z / 26, 1.1, 2)))); };
  // ---- the wool: a sheet with a rolled hem on its two own edges ----
  const wo = F.sheet((u, v) => place(u * c.x, v * c.z), { nu: Math.round(c.x / cell), nv: Math.round(c.z / cell), thick: c.thick, rim: c.hem, edges: { u0: 1, v0: 1, u1: 0, v1: 0 }, rimRows: 7 });
  F.paint(wo, (p, N, i) => { const x = wo.uv[2 * i] * c.x, z = wo.uv[2 * i + 1] * c.z, under = wo.face[i] === 0, e = Math.min(x, z), d = (x + z) * Math.SQRT1_2; wo.pig[i] = e > 14 && (under ? d > c.D0 + 16 : d < c.D0 - 60) ? 1 : 0; return { col: tone(x, z, under, 1 - 0.12 * bell((e - 7.5) / 2.2)), rough: 0.93, wet: 0, part: under ? 1 : 0, grain: 1, strength: 1 }; });
  // the hem is sewn down: a shallow furrow where the thread runs
  const parts = [wo], tube = (path, R, sides, rows, paint, more = {}) => { const m = F.sweep(path, { sides, section: typeof R === 'function' ? R : () => R, rows, ends: 2, ...more }); F.paint(m, paint); return m; };
  // ---- the stitches along x = 0: a bar in from the edge on both faces, over the hem; and the thread that joins them ----
  const thread = lin('#e2cfa4'), sew = (p, N, i, pig) => ({ col: mul(thread, 0.82 + 0.2 * (0.5 + 0.5 * n(p[0] * 0.8, p[1] * 0.8, p[2] * 0.8))), rough: 0.8, wet: 0, part: 2, grain: 1, strength: 0.4 });
  const off = (x, z, h) => { const q = Math.max(x, 0), p = place(q, z), N = normal(q, z), T = norm(sub(place(q + 1, z), place(q, z))); return add(p, add(mul(N, h), mul(T, Math.min(x, 0)))); }, H = c.hem / 2 + 0.55;
  const runs = []; for (let z = 7 + 3 * r(), k = 0; z < c.z - 4; z += 12.5 + 2.4 * (r() - 0.5), k++) {
    const len2 = 11.5 + 2.4 * (r() - 0.5), sl = 1.6 * (r() - 0.5), P = [[len2, c.thick / 2 - 0.9], [len2 - 1.4, c.thick / 2 + 0.9], [6.5, c.hem / 2 + 0.25], [3.6, H], [-0.2, H * 0.9]]; runs.push(z);
    const up = P.map(([x, h]) => off(x, z + sl * x / len2, h)), round = [[-H * 0.72, H * 0.6], [-H * 0.98, 0], [-H * 0.72, -H * 0.6]].map(([x, h]) => off(x, z, h)), dn = P.map(([x, h]) => off(x, z - sl * x / len2 + 0.8, -h)).reverse();
    parts.push(tube(curve([...up, ...round, ...dn]), 0.95, 5, 17, sew));
  }
  { const P = []; runs.forEach((z, i) => { P.push(off(-H * 1.02, z + 0.4, 0.9)); if (i + 1 < runs.length) { const w = runs[i + 1] - z; P.push(off(-H * 1.06, z + w * 0.5, 0.1 + 0.8 * (r() - 0.5))); } }); parts.push(tube(curve(P), 0.95, 5, P.length * 3, sew)); }
  // ---- the fringe along z = 0: each tassel two plies twisted round a line that goes on past the edge as the cloth does,
  // then falls until it lies on what is under it; a knot at the root, the ends come apart ----
  const layer = (x, z) => (x > -4 && z > -4 && (x + z) * Math.SQRT1_2 > c.D0 - c.roll * 0.9 ? c.thick + c.wave(x, z) : -0.4 + c.wave(x, z) * 0.55);
  for (let x = 5 + 2 * r(); x < c.x - 3; x += c.every + 1.8 * (r() - 0.5)) {
    const L = c.fringe * (0.88 + 0.24 * r()), lean = (r() - 0.5) * 0.44, bend = (r() - 0.5) * 0.8, Q = [], phase = r() * TAU, hand2 = 2.15 + 0.25 * (r() - 0.5); let p0 = null, y0 = 0;
    for (let i = 0; i <= 14; i++) { const s = i / 14 * L, a = lean + bend * s / L, cx = x + s * Math.sin(a), p = place(cx, -s * Math.cos(a) + 1.5); if (i > 1) { const fall = 0.010 * Math.max(0, s - 4) ** 1.75, floor = layer(p[0], p[2]) + hand2 + 0.4; if (p[1] > floor) p[1] = Math.max(floor, p[1] - fall); else p[1] = floor; } Q.push(p); }
    const C = curve(Q), len1 = C.length, turns = len1 / 15.5, col0 = band(x), fr = F.frames(C), pale = mix3(col0, CREAM, 0.05);
    for (const ply of [0, 1]) {
      const P = []; for (let i = 0; i <= 34; i++) { const t = i / 34, q = fr(t * len1), a = phase + ply * Math.PI + t * turns * TAU, open = smooth(0.80, 1, t), R = 1.45 * (0.25 + 0.75 * smooth(0, 0.08, t)) + 2.2 * open * open; P.push(add(q.p, add(mul(q.a, R * Math.cos(a)), mul(q.b, R * Math.sin(a) * (1 - 0.5 * open))))); }
      parts.push(tube(curve(P), u => 1.62 * (1 - 0.35 * smooth(0.86, 1, u)) * (1 + 0.07 * Math.sin(u * 60 + ply)), 6, 34, (p, N) => ({ col: mul(pale, 0.80 + 0.3 * (0.5 + 0.5 * n(p[0] * 0.7, p[1] * 0.7, p[2] * 0.7))), rough: 0.92, wet: 0, part: 3, grain: 1, strength: 0.6 })));
    }
    const k = fr(4.4), knot = F.loft({ rows: 9, sides: 12, at: (t, a) => { const w = Math.sin(Math.PI * t), g = 3.5 * (1 + 0.13 * Math.sin(2 * a + 6 * t + phase)) * w ** 0.8; return add(k.p, add(mul(k.t, -3.1 * Math.cos(Math.PI * t)), add(mul(k.a, g * Math.cos(a)), mul(k.b, g * Math.sin(a))))); } }); parts.push(F.paint(knot, () => ({ col: mul(pale, 0.92), rough: 0.92, wet: 0, part: 3, grain: 1, strength: 0.6 })));
  }
  return { mesh: F.merge(parts), wool: wo, parts, cloth: c };
}

// (pig 1: wool no eye sees, the flat part's underside and the inside of the fold: left out of the coarse levels)
// the wool's own surface for a picture (tools/forms/render.mjs, `body`), as the story's material does it from the map
export const woven = (o, size = 1) => { const c = { ...CLOTH, ...o }, n = noise3(5); return (s, P, uv, kind, m, V, i) => {
  if (kind[0] > 1) { const q = P.map(v => v * 100 * size), g = [n(q[0] * 1.6, q[1] * 1.6, q[2] * 1.6), n(q[1] * 1.6, q[2] * 1.6 + 9, q[0] * 1.6), n(q[2] * 1.6, q[0] * 1.6, q[1] * 1.6 + 5)]; s.N = norm(mad(s.N, g, 0.32)); s.alb = mul(s.alb, 1 + 0.3 * n(q[0] * 2.6, q[1] * 2.6, q[2] * 2.6)); return; }
  if (!uv) return; const x = uv[0] * c.x, z = uv[1] * c.z, e = 0.3, a = wool(x, z, true, n), dx = wool(x + e, z, true, n).h - a.h, dz = wool(x, z + e, true, n).h - a.h, w = kind[0] === 1, v = s.alb[0] * 0.3 + s.alb[1] * 0.6 + s.alb[2] * 0.1, q = wool(x, z, false).col, f = v / ((w ? 0.945 : 1) * (q[0] * 0.3 + q[1] * 0.6 + q[2] * 0.1) + (w ? 0.055 * 0.75 : 0));
  s.alb = mul(w ? mix3(a.col, lin('#efe2c8'), 0.055) : a.col, clamp(f, 0.3, 1.4)); const T = [m.tan[3 * i], m.tan[3 * i + 1], m.tan[3 * i + 2]], B = cross(s.N, T); s.N = norm(sub(s.N, add(mul(T, 0.5 * dx * size), mul(B, 0.5 * dz * size)))); s.rough = 0.95;
}; };

export default {
  file: 'blanket', unit: 0.1, uses: [], sun: null,
  models: {
    corner: {
      mat: { family: 'dry', grain: 1 }, close: { px: 600, seat: 1.1, Z: 0.3 },
      levels: [{ tris: 46000, px: 420 }, { tris: 12000, px: 180 }, { tris: 2600, px: 60, keep: (part, hidden) => !hidden }, { tris: 300, px: 12, keep: part => part < 2 }], outline: [0, 1],
      seen: ['the corner lies over on a round roll, not on a crease', 'wool with a thickness, a rolled hem and stitches over it', 'twisted tassels that lean as they like and lie on what is under them', 'the lighter reverse on the turned side'],
      build(F) {
        const o = blanket(F), m = F.scaled(o.mesh, 0.01), n = o.cloth.n; F.light(m, { reach: 0.35, rays: 72, ground: 0, thick: 0.1 });
        return { mesh: m, weight: (p, N, i) => (m.kind[4 * i] < 2 ? 5 : 1), maps: { wool: F.image(512, 512, (u, v) => wool(u * 250, v * 250, true, n).col) } };
      },
    },
  },
};
