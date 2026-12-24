// The picnic's blanket: thick wool in a deep red tartan, a rolled hem, its corner turned over on a roll, a twisted fringe on
// both short sides (picnic-place.mjs says where every point of it lies). The tartan is ours, no clan's.
import { TAU, add, sub, mul, mad, cross, norm, dot, mix, mix3, smooth, clamp, bell, lin, noise3, fbm, rng } from '../../../../tools/forms/math.mjs';
import { CLOTH, TOP, GROUND } from './picnic-place.mjs';

export const MAP = 2048, REPEAT = 256, TURNED = 148 / 256;   // (TURNED: how far the tartan of the reverse is moved on, so that its lines never run on into those beside it: sets/blanket.js) // mm across the picture of the light; one repeat of the tartan (MAP / REPEAT is whole)
const Q = Math.SQRT1_2, PALE = lin('#ecdcc0');
// the tartan, mm from the middle of one repeat, the same both ways: wine in the middle, navy bars with a cream line, thin lines (the pale ones a good
// 7 mm wide and soft at their sides: at 4 mm they were hairs of a pixel from two metres on, and crawled)
const RED = lin('#862c26'), WINE = lin('#551a1f'), CREAM = lin('#d8c6a2'), NAVY = lin('#1f2c4c');
const band = x => { const d = Math.abs(((x / REPEAT + 0.25) % 1 + 1) % 1 - 0.5) * REPEAT, e = (a, b, w = 0.7) => smooth(a - w, a + w, d) * (1 - smooth(b - w, b + w, d)); let c = RED; c = mix3(c, WINE, e(-9, 12)); c = mix3(c, NAVY, e(32, 62)); c = mix3(c, CREAM, 0.94 * e(43.6, 50.4, 1.5)); c = mix3(c, CREAM, 0.74 * e(80.8, 87.2, 1.8)); c = mix3(c, NAVY, e(97, 108)); return c; };
// the wool's picture, one repeat: a twill of 104 yarns each way, two over and two under, every yarn round, twisted and hairy
const YARN = REPEAT / 104;
const wool = (n => (x, z) => {
  const w = 0.10 * n(x / 9, z / 9, 2), u = x / YARN + w, v = z / YARN - w, i = Math.floor(u), j = Math.floor(v), up = (((i + j) % 4) + 4) % 4 < 2, f = up ? u - i : v - j, g = up ? v - j : u - i, round = Math.sqrt(Math.max(0, 1 - (2 * f - 1) ** 2)), end = ((up ? j - i : i - j) % 4 + 8) % 4;
  const ply = 0.5 + 0.5 * Math.sin((g + f * 0.8) * TAU), hair = n(x * 0.55, z * 1.9, 7) + n(x * 1.9, z * 0.55, 9), a = band(x), b = band(z), yarn = n(up ? i * 7.3 : 40, up ? 40 : j * 7.3, 1.5);
  return mul(mix3(up ? a : b, up ? b : a, 0.10), (0.42 + 0.50 * round + 0.12 * ply * round) * (1 + 0.16 * hair + 0.14 * yarn));
})(noise3(5));
const plain = (x, z) => mul(mix3(band(x), band(z), 0.5), 0.86);   // what the eye sees of it from further off

// The picture and its smaller copies (k: 0 to 3, half the size each). Where a yarn is no wider than a pixel or two the steps of the twill crawl as you move: so each place is the
// mean of what lies round it, and from copy to copy the steps go paler, until the smallest show the tartan alone, its lines as sharp as ever and each stripe as bright as its yarns are together
const CALM = [1, 0.35, 0, 0];
export const woolAt = (k, S = 6) => {
  const d = 2 * REPEAT / (512 >> k), w = CALM[k], G = woolAt.G = woolAt.G || (() => { let a = [0, 0, 0], b = [0, 0, 0]; for (let i = 0; i < 416; i++) for (let j = 0; j < 416; j++) { const x = (i + 0.5) / 416 * REPEAT, z = (j + 0.5) / 416 * REPEAT; a = add(a, wool(x, z)); b = add(b, plain(x, z)); } return a.map((v, i) => v / b[i]); })();
  return (u, v) => { let c = [0, 0, 0], n = 0; for (let i = 0; i < S; i++) for (let j = 0; j < S; j++) { const a = (i + 0.5) / S - 0.5, b = (j + 0.5) / S - 0.5, t = (1 - 2 * Math.abs(a)) * (1 - 2 * Math.abs(b)), x = (u * REPEAT + a * d + REPEAT) % REPEAT, z = (v * REPEAT + b * d + REPEAT) % REPEAT; c = add(c, mul(mix3(plain(x, z).map((q, e) => q * G[e]), wool(x, z), w), t)); n += t; } return mul(c, 1 / n); };
};

export const MEAN = (() => { let s = [0, 0, 0]; const n = 128; for (let i = 0; i < n; i++) s = add(s, mul(band((i + 0.5) / n * REPEAT), 0.86 / n)); return s; })();   // (all of it, from far off)

// ---- the light on the wool, a picture over the flat cloth: the way it faces (x, z), the open sky it sees, the sun ----------
// where the corner is turned over the picture holds the underside, the face that is seen there
export function lightMap(F, c, bvh, size = 448) {
  const R = 260, half = size / 2, sky = Array.from({ length: 56 }, (_, i) => { const q = Math.sqrt((i + 0.5) / 56), a = i * F.GOLDEN; return [q * Math.cos(a), q * Math.sin(a), Math.sqrt(1 - q * q)]; }), S = [Math.cos(F.D2R * 32) * -Q, Math.cos(F.D2R * 32) * Q, Math.sin(F.D2R * 32)];   // (the park's sun, due west and 32 degrees up, in P)
  const [s1, s2] = F.onb(S), rays = Array.from({ length: 8 }, (_, i) => { const q = Math.sqrt((i + 0.5) / 8) * Math.tan(2.6 * F.D2R), a = i * F.GOLDEN; return norm(add(S, add(mul(s1, q * Math.cos(a)), mul(s2, q * Math.sin(a))))); });
  // the shade a flap throws close round its free edges, finer than the rays find it
  const lip = []; for (let q = 0; q < c.D0 / Q - 60; q += 9) lip.push(c.place(1, q), c.place(q, 1)); const shade = (x, y) => { if (x + y > 900) return 1; const p = c.place(x, y); let d = 1e9; for (const e of lip) d = Math.min(d, Math.hypot(p[0] - e[0], p[1] - e[1])); return 1 - 0.68 * (1 - smooth(5, 42, d)); };
  const at = (i, j, s) => { const x = clamp((i + 0.5) / s * MAP - 24, 3, c.x - 3), y = clamp((j + 0.5) / s * MAP - 24, 3, c.y - 3), u = (x + y) * Q < c.fold(x, y) - 8 ? -1 : 1, e = Math.min(x, c.x - x), hem = 0.8 * bell((e - 27) / 4.5) - 0.4 * bell((e - 17) / 4), N = norm(add(mul(c.normal(x, y), u), mul(norm(sub(c.place(x + 2, y), c.place(x - 2, y))), hem * (x < c.x / 2 ? 1 : -1)))); const dim = u < 0 ? 1 : shade(x, y); return { dim, seam: (1 - 0.5 * bell((e - 29) / 4) - 0.25 * bell((Math.min(y, c.y - y) - 13) / 4)) * dim, p: mad(c.place(x, y), N, c.thick / 2 + 0.8), N }; };
  const ao = new Float32Array(half * half), out = new Float32Array(4 * size * size), r = rng(3);
  for (let j = 0; j < half; j++) for (let i = 0; i < half; i++) { if ((i - 1) / half * MAP > c.x + 24) { ao[j * half + i] = ao[j * half + i - 1]; continue; } const { p, N } = at(i, j, half), [a, b] = F.onb(N), w = r() * TAU, cw = Math.cos(w), sw = Math.sin(w); let o = 0; for (const h of sky) { const x = h[0] * cw - h[1] * sw, y = h[0] * sw + h[1] * cw, t = bvh.ray(p[0], p[1], p[2], a[0] * x + b[0] * y + N[0] * h[2], a[1] * x + b[1] * y + N[1] * h[2], a[2] * x + b[2] * y + N[2] * h[2], R, false); if (t < R) o += 1 - (t / R) ** 2; } ao[j * half + i] = 1 - o / sky.length; }
  const soft = Float32Array.from(ao); for (let j = 1; j < half - 1; j++) for (let i = 1; i < half - 1; i++) { let s = 0; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) s += ao[(j + b) * half + i + a] * (2 - Math.abs(a)) * (2 - Math.abs(b)); soft[j * half + i] = s / 16; }
  for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) {
    const k = 4 * (j * size + i); if ((i - 2) / size * MAP > c.x + 24) { for (let q = 0; q < 4; q++) out[k + q] = out[k - 4 + q]; continue; }
    const { p, N, seam, dim } = at(i, j, size), u = clamp((i + 0.5) / 2 - 0.5, 0, half - 1.001), v = clamp((j + 0.5) / 2 - 0.5, 0, half - 1.001), a = Math.floor(u), b = Math.floor(v), g = (x, y) => soft[y * half + x]; let sun = 0; if (dot(N, S) > -0.1) for (const d of rays) if (!bvh.hit(p, d, 4000)) sun++;
    // (N in the content's axes: x east, z south)
    out[k] = Q * (N[0] - N[1]); out[k + 2] = -Q * (N[0] + N[1]); out[k + 1] = mix(mix(g(a, b), g(a + 1, b), u - a), mix(g(a, b + 1), g(a + 1, b + 1), u - a), v - b) * seam; out[k + 3] = sun / rays.length * (0.35 + 0.65 * dim);
  }
  // (the sun's edge evened over three places: a shadow on wool has no hard edge)
  const S1 = Float32Array.from({ length: size * size }, (_, k) => out[4 * k + 3]); for (let j = 1; j < size - 1; j++) for (let i = 1; i < size - 1; i++) { let s = 0; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) s += S1[(j + b) * size + i + a] * (2 - Math.abs(a)) * (2 - Math.abs(b)); out[4 * (j * size + i) + 3] = s / 16; }
  return F.image(size, size, (u, v, x, y) => { const k = 4 * (y * size + x); return [out[k] * 0.5 + 0.5, out[k + 1], out[k + 2] * 0.5 + 0.5, out[k + 3]]; });   // (kept as a colour is: the reader gives these numbers back)
}

// ---- the wool itself, fine: a sheet with a rolled hem, without the underside that lies on the grass ------------------------
export function fineCloth(F, c, cell = 15) {
  const m = F.sheet((u, v) => c.place(u * c.x, v * c.y), { nu: Math.round(c.x / cell), nv: Math.round(c.y / cell), thick: c.thick, rim: c.hem, rimRows: 4 }), n = m.uv.length / 2, flat = new Float32Array(2 * n);
  // (sheet's upper face follows cross(u, v): up)
  for (let i = 0; i < n; i++) { flat[2 * i] = m.uv[2 * i] * c.x; flat[2 * i + 1] = m.uv[2 * i + 1] * c.y; }
  const edge = i => Math.min(flat[2 * i], c.x - flat[2 * i], flat[2 * i + 1], c.y - flat[2 * i + 1]), deep = i => { const x = flat[2 * i], y = flat[2 * i + 1]; return (x + y) * Q - c.fold(x, y); };   // (deep: under 0 on the turned corner)
  const idx = []; for (let f = 0; f < m.idx.length; f += 3) { const t = [m.idx[f], m.idx[f + 1], m.idx[f + 2]], e = Math.min(...t.map(edge)), d = t.map(deep); if (t.every(i => m.face[i] === 1) && Math.min(...d) > 24 && e > 42) continue; if (t.every(i => m.face[i] === 0) && Math.max(...d) < -40 && e > 60) continue; idx.push(...t); }
  F.paint(m, (p, N, i) => {
    const x = flat[2 * i], y = flat[2 * i + 1], under = m.face[i] === 1, e = edge(i), d = deep(i), q = plain(x, y), tone = 0.80 + 0.36 * (0.5 + 0.5 * fbm(c.n, x / 60, y / 60, 1.1, 3)) - 0.16 * bell((e - 9) / 3);
    return { col: mul(under ? mix3(q, PALE, 0.10) : q, tone), rough: 0.95, wet: clamp(tone * 0.7), part: under ? 1 : 0, grain: 1, strength: 1, move: under ? smooth(-46, -66, d) * smooth(9, 17, e) : m.face[i] === 0 ? smooth(4, 26, d) * smooth(9, 17, e) : 0 };
  });
  for (let i = 0; i < n; i++) { m.uv[2 * i] = clamp((flat[2 * i] + 24) / MAP); m.uv[2 * i + 1] = clamp((flat[2 * i + 1] + 24) / MAP); }
  m.pig = Float32Array.from({ length: n }, (_, i) => edge(i)); m.thick.fill(c.thick); return F.picked(m, idx);
}
// what costs more to lose: the rim, the roll, the folds; what lies under somebody costs nothing
export const worth = c => (p, N, i, m) => { const e = m.pig[i], hid = c.g.under(p[0], p[1]) < 14 && m.kind[4 * i] === 0; return hid ? 0.02 : (e < 3 ? 12 : e < 9 ? 6 : e < 26 ? 1.8 : 1) * (m.kind[4 * i] === 1 && e > 20 && p[2] < TOP ? 0.15 : 1); };

// ---- the fringe: a tassel starts in the hem, goes on past the edge as the cloth does and falls until it lies on what is
// under it; it leans as it likes, in pairs that find each other. detail 0: a knot, a twisted strand, a tip frayed in three. From where one is under three pixels
// wide (1, 2) it is one band of wool with a ragged end: strands of a pixel crawl -----
export function fringe(F, c, detail = 0) {
  let x0 = 0; const r = rng(c.seed + 5), n = c.n, parts = [], pos = [], nrm = [], col = [], tan = [], uv = [], own = [], tones = [], tone = [], idx = [], put = (p, N, k, t, u = 0, v = 0) => { own.push(x0); tone.push(tones[tones.length - 1]); pos.push(...p); nrm.push(...N); col.push(...k); tan.push(...t); uv.push(u, v); return pos.length / 3 - 1; };
  // what is under a place of P: the wool, on the turned corner or beside the edge, else the grass
  const floor = (p, x, y) => { const X = p[0] + c.x / 2, Y = p[1] + c.y / 2; return X > 6 && Y > 6 && X < c.x - 6 && Y < c.y - 6 ? c.top(p[0], p[1]) : GROUND + 7 + 0.35 * (c.g.high(p[0], p[1]) + 2); };
  if (detail) for (const far of [0, 1]) {
    const N = detail === 1 ? 44 : 8, row = []; tones.push(0.74); for (let k = 0; k <= N; k++) {
      x0 = 3 + k / N * (c.x - 6); const L = c.fringe * (0.80 + 0.22 * (k % 2 ? 1 : -1) * (0.5 + 0.5 * n(k / 3, far * 9, 4)) + 0.14 * n(k / 2, 5 + far * 7, 2)), co = mix3(mix3(band(x0), RED, 0.25), CREAM, 0.05), lean = 0.35 * n(k / 5, far * 9, 2);
      row.push([0, 0.5, 1].map(u => { const s = u * L, p = c.place(clamp(x0 + s * lean, 1, c.x - 1), far ? c.y - 3 + s : 3 - s), low = floor(p) + 3.4; if (u) p[2] = Math.max(low, p[2] - 0.012 * Math.max(0, s - 4) ** 1.8); return put(p, norm([0, (far ? 1 : -1) * 0.35 * u, 1]), mul(co, tones[tones.length - 1]), [0, far ? 1 : -1, 0], u, 0.5); }));
    }
    for (let k = 0; k < N; k++) for (let j = 0; j < 2; j++) { const [a, b, d, e] = [row[k][j], row[k + 1][j], row[k][j + 1], row[k + 1][j + 1]]; idx.push(a, b, e, a, e, d); }
  }
  // (they do not stand apart like pegs: three to six of them, damp from the grass, lie together, their ends nearly one, some crossed; and they sink in between the blades)
  const knot = [0, 1].map(() => { const K = []; for (let k = 0; k < c.tassels;) { const m = Math.min(c.tassels - k, 3 + Math.floor(3.6 * r())), at = k + m / 2 - 0.5 + 0.9 * (r() - 0.5), way = 26 * (r() - 0.5); for (let i = 0; i < m; i++) K.push([at, way]); k += m; } return K; });
  for (const far of detail ? [] : [0, 1]) for (let k = 0; k < c.tassels; k++) {
    x0 = 6 + (k + 0.5 + 0.34 * (r() - 0.5)) * (c.x - 12) / c.tassels; const L = c.fringe * (0.86 + 0.30 * r()), tip = clamp((knot[far][k][0] - k) * (c.x - 12) / c.tassels * (0.72 + 0.5 * r()) + knot[far][k][1] + 9 * (r() - 0.5), -34, 34), curl = 7 * (r() - 0.5), W = [], phase = r() * TAU, shade = 0.62 + 0.30 * r(); tones.push(shade);
    for (let i = 0; i <= 10; i++) { const s = i / 10 * L, q = s / L, x = clamp(x0 + tip * q * q * (3 - 2 * q) + curl * Math.sin(q * 5.2), 1, c.x - 1), out = -3 + s * (1 - 0.12 * q * Math.abs(tip) / 34), p = c.place(x, far ? c.y + out : -out); if (i > 0) { const low = floor(p) + 2.6 - 9 * smooth(8, L, s), fall = 0.026 * Math.max(0, s - 4) ** 1.8; p[2] = Math.max(low, p[2] - fall); } W.push(p); }
    const co = mix3(mix3(band(x0), RED, 0.25), CREAM, 0.05), way = u => { const q = clamp(u) * 10, i = Math.min(9, Math.floor(q)); return mix3(W[i], W[i + 1], q - i); }, T = u => norm(sub(way(u + 0.06), way(u - 0.06)));
    const U = [0.05, 0.22, 0.86], R = [6.0, 3.9, 4.8], ids = U.map((u, j) => { const p = way(u), t = T(u), a = norm(cross(t, [0, 0, 1])), b = cross(a, t); return [0, 1, 2, 3].map(s => { const w = phase + s / 3 * TAU, N = add(mul(a, Math.cos(w)), mul(b, Math.sin(w))); return put(mad(p, N, R[j]), N, mul(co, shade * (1 - 0.34 * u)), t, u, s / 3); }); });
    for (let j = 0; j < 2; j++) for (let s = 0; s < 3; s++) { const a = ids[j][s], b = ids[j][s + 1], d = ids[j + 1][s], e = ids[j + 1][s + 1]; idx.push(a, b, e, a, e, d); }
    const t = T(0.9), a = norm(cross(t, [0, 0, 1])), b = cross(a, t); for (let s = 0; s < 3; s++) { const w = phase + (s + 0.5) / 3 * TAU, N = add(mul(a, Math.cos(w)), mul(b, Math.sin(w))), e = put(add(mad(way(1 - 0.05 * r()), a, 6.4 * Math.cos(w)), [0, 0, Math.max(0, 2.6 * Math.sin(w))]), norm(add(N, [0, 0, 0.6])), mul(co, 0.62 * shade), t, 1, (s + 0.5) / 3); idx.push(ids[2][s], ids[2][s + 1], e); }
  }
  const BACK = 1 - (3 * TURNED) % 1;   // (the picture is moved on by TURNED a kind, and a tassel is kind 3)
  const m = F.mesh(pos, idx, { nrm, tan }); m.uv = Float32Array.from(uv, (v, i) => (i % 2 ? (REPEAT * (3 + BACK) + 66 + 24 * uv[i - 1]) / MAP : 0)); for (let i = 0; i < uv.length; i += 2) m.uv[i] = clamp((own[i / 2] + (uv[i + 1] - 0.5) * 4 * YARN + 24 + REPEAT * BACK) / MAP);   // (the yarns of the cloth go on: one twill's width goes round a tassel, so its own colour and the weft's wind about each other, wine at the knot and red further out)
  m.cut = new Float32Array(2 * pos.length / 3); m.col = Float32Array.from(col); m.pig = new Float32Array(pos.length / 3); m.thick.fill(5);
  // every triangle faces the way its corners do
  for (let f = 0; f < m.idx.length; f += 3) { const [a, b, d] = [0, 1, 2].map(k => m.idx[f + k]), P = i => [0, 1, 2].map(k => m.pos[3 * i + k]), N = cross(sub(P(b), P(a)), sub(P(d), P(a))), w = [0, 1, 2].reduce((s, k) => s + N[k] * (m.nrm[3 * a + k] + m.nrm[3 * b + k] + m.nrm[3 * d + k]), 0); if (w < 0) { m.idx[f + 1] = d; m.idx[f + 2] = b; } }
  return F.paint(m, (p, N, i) => ({ rough: 0.95, part: 3, wet: clamp(0.86 * tone[i]), grain: 1, strength: 0.6, move: 0 }));
}

// ---- its edge on the grass, for whoever sets blades against it --------------------------------------------------------------
export function outline(c, step = 60) {
  const P = [], q = (x, y) => { P.push(c.place(x, y)); }, k = c.D0 / Q;   // (k: how far along each side the fold's foot lies)
  for (let x = c.x; x > k; x -= step) q(x, 0); for (let i = 0; i <= 8; i++) { const t = i / 8, x = k * (1 - t), y = k * t; P.push(c.place(x + 3, y + 3)); }
  for (let y = k + step; y < c.y; y += step) q(0, y); for (let x = 0; x < c.x; x += step) q(x, c.y); for (let y = c.y; y > 0; y -= step) q(c.x, y);
  return P;
}
