// The picture the cut face, its yellow body, scars and follicle linings share (organ.bin, 'face'): slope in red and green, tone in
// blue (half: the colour of the place; under it towards blood and cleft, over it towards white collagen). Nothing is copied from a
// photograph: the streaming stroma is noise drawn out along a field of directions, with some ninety thousand spindle cells laid
// along it; the crimped scar is noise sharpened until it folds; the lining is a net of cells.
import { execFileSync } from 'node:child_process';
import { F } from './lib.mjs';
import { rimAt, inside } from './organ-plan.mjs';
const { rng, noise3, fbm, clamp, smooth, mix, TAU } = F;
// the picture's size, and where its parts lie (in pixels): the stroma x0..x1, y0..y1 of the undisturbed cut; three squares under it
export const PIC = { w: 1920, h: 1744, x0: -1.0, x1: 1.02, ppu: 1920 / 2.02, top: .610, stromaH: 1186, y: 1194, s: 544, cob: [2, 1194], scar: [556, 1194], lut: [1110, 1194], lutW: 660 };
export const FLAT = [1848 / PIC.w, 1500 / PIC.h];   // (a place where the picture is level and says nothing)
export const uvStroma = (x, y) => [(x - PIC.x0) * PIC.ppu / PIC.w, (PIC.top - y) * PIC.ppu / PIC.h];
const box = (A, w, h, r, wrap) => {   // a box blur, both ways
  const B = new Float32Array(w * h), C = new Float32Array(w * h), k = 1 / (2 * r + 1), ix = (i, n) => (wrap ? (i % n + n) % n : i < 0 ? 0 : i >= n ? n - 1 : i);
  for (let y = 0; y < h; y++) { let s = 0; for (let i = -r; i <= r; i++) s += A[y * w + ix(i, w)]; for (let x = 0; x < w; x++) { B[y * w + x] = s * k; s += A[y * w + ix(x + r + 1, w)] - A[y * w + ix(x - r, w)]; } }
  for (let x = 0; x < w; x++) { let s = 0; for (let i = -r; i <= r; i++) s += B[ix(i, h) * w + x]; for (let y = 0; y < h; y++) { C[y * w + x] = s * k; s += B[ix(y + r + 1, h) * w + x] - B[ix(y - r, h) * w + x]; } }
  return C;
};
const blur = (A, w, h, r, wrap) => box(box(A, w, h, r, wrap), w, h, r, wrap);
const unit = A => { let m = 0, v = 0; for (const x of A) m += x; m /= A.length; for (const x of A) v += (x - m) ** 2; v = Math.sqrt(v / A.length) || 1; return A.map(x => (x - m) / v); };

function stroma() {
  const W = PIC.w, H = PIC.stromaH, r = rng(9), X = i => PIC.x0 + (i + .5) / PIC.ppu, Y = j => PIC.top - (j + .5) / PIC.ppu, n1 = noise3(41), n2 = noise3(42), n3 = noise3(43), n4 = noise3(44);
  // the directions, on a coarse net, as double angles: along the skin under it, in whorls and streams further in, up to the hilum in the marrow
  const q = 6, gw = Math.ceil(W / q) + 2, gh = Math.ceil(H / q) + 2, D2 = new Float32Array(2 * gw * gh), dep = new Float32Array(gw * gh);
  const psi = (x0, y0) => { const x = .83 * x0 + .56 * y0, y = -.56 * x0 + .83 * y0; return fbm(n1, 2.6 * x, 2.6 * y, 1 + .7 * x, 2) + .21 * fbm(n2, 6.1 * x + .9 * n1(4 * x, 4 * y, 5), 6.1 * y + .9 * n1(4 * x, 4 * y, 8), 2 + y, 2) + .035 * n2(19 * x, 19 * y, 3 + 2 * x); };
  for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
    const x = X(i * q), y = Y(j * q), e = .004, d = (a, b) => (1 - inside(a, b)) * .6, k = j * gw + i; dep[k] = d(x, y);
    const g = [d(x + e, y) - d(x - e, y), d(x, y + e) - d(x, y - e)], a1 = Math.atan2(g[1], g[0]) + Math.PI / 2, p = [psi(x + e, y) - psi(x - e, y), psi(x, y + e) - psi(x, y - e)], a2 = Math.atan2(p[1], p[0]) + Math.PI / 2, a3 = Math.atan2(.62 - y, .02 - x);
    const w1 = smooth(.15, .015, dep[k]) * 1.1, w3 = .55 * smooth(.10, .3, dep[k]) * smooth(-.25, .3, y), c = Math.cos(2 * a1) * w1 + Math.cos(2 * a2) * (1 - .9 * w1) + Math.cos(2 * a3) * w3, s = Math.sin(2 * a1) * w1 + Math.sin(2 * a2) * (1 - .9 * w1) + Math.sin(2 * a3) * w3, l = Math.hypot(c, s) || 1;
    D2[2 * k] = c / l; D2[2 * k + 1] = -s / l;   // (the picture's rows run down)
  }
  const O = [0, 0], dirAt = (x, y) => { const u = clamp(x / q, 0, gw - 1.01), v = clamp(y / q, 0, gh - 1.01), i = u | 0, j = v | 0, f = u - i, g = v - j, k = j * gw + i; const c = (D2[2 * k] * (1 - f) + D2[2 * k + 2] * f) * (1 - g) + (D2[2 * k + 2 * gw] * (1 - f) + D2[2 * k + 2 * gw + 2] * f) * g, s = (D2[2 * k + 1] * (1 - f) + D2[2 * k + 3] * f) * (1 - g) + (D2[2 * k + 2 * gw + 1] * (1 - f) + D2[2 * k + 2 * gw + 3] * f) * g; const a = .5 * Math.atan2(s, c); O[0] = Math.cos(a); O[1] = Math.sin(a); return O; };
  const depAt = (x, y) => { const i = Math.min(gw - 1, Math.round(x / q)), j = Math.min(gh - 1, Math.round(y / q)); return dep[j * gw + i]; };
  const inOrg = new Uint8Array(W * H); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) inOrg[j * W + i] = depAt(i, j) > -.03 ? 1 : 0;
  // noise drawn out along them
  const draw = (S, len) => { const out = new Float32Array(W * H); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { if (!inOrg[j * W + i]) continue; let s = S[j * W + i], n = 1; for (const sg of [1, -1]) { let x = i, y = j, px = 0, py = 0; for (let t = 0; t < len; t++) { const d = dirAt(x, y); let dx = d[0], dy = d[1]; if (t === 0) { dx *= sg; dy *= sg; } else if (dx * px + dy * py < 0) { dx = -dx; dy = -dy; } x += dx * 1.2; y += dy * 1.2; px = dx; py = dy; const xi = x | 0, yi = y | 0; if (xi < 0 || yi < 0 || xi >= W || yi >= H) break; const w = 1 - t / len; s += S[yi * W + xi] * w; n += w; } } out[j * W + i] = s / n; } return out; };
  const white = Float32Array.from({ length: W * H }, () => r() - .5), fine = unit(draw(box(white, W, H, 1), 11)), mid = unit(draw(unit(blur(white, W, H, 3)), 26)), wide = unit(draw(unit(blur(Float32Array.from({ length: W * H }, () => r() - .5), W, H, 9)), 46));
  const Hh = new Float32Array(W * H), T = new Float32Array(W * H).fill(.5);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const k = j * W + i; if (!inOrg[k]) continue; const x = X(i), y = Y(j), d = depAt(i, j), med = smooth(.12, .26, d + .05 * n1(5 * x, 5 * y, 9));
    // clefts between the bundles, more in the loose marrow
    const cl = smooth(1.5 - .4 * med, 2.9, -mid[k] - .25 * wide[k]), lam = smooth(.024, .006, d);
    Hh[k] = .60 * fine[k] * (1 - .3 * med) + 1.0 * mid[k] + 2.6 * wide[k] - 1.6 * cl + lam * .8 * fine[k];
    T[k] = .5 + .034 * fine[k] + .026 * mid[k] + .026 * wide[k] - .07 * cl * (.4 + .6 * med) + .10 * smooth(1.3, 2.6, mid[k] + .4 * wide[k]) + .10 * fbm(n3, 3.4 * x, 3.4 * y, 3, 3) + .09 * smooth(.1, .6, fbm(n4, 8 * x, 8 * y, 5, 2)) + .16 * lam;
  }
  // spindle cells laid along the streams: many in the cortex, fewer in the marrow
  const dab = (x, y, a, L, w, t, h) => { const c = Math.cos(a), s = Math.sin(a), R = Math.ceil(L + 1); for (let v = -R; v <= R; v++) for (let u = -R; u <= R; u++) { const p = (u * c + v * s) / L, o = (-u * s + v * c) / w, e = p * p + o * o * (1 + 1.4 * p * p); if (e > 1) continue; const xi = Math.round(x) + u, yi = Math.round(y) + v; if (xi < 0 || yi < 0 || xi >= W || yi >= H) continue; const k = yi * W + xi, g = (1 - e) * (1 - e * .3); T[k] += t * g; Hh[k] += h * g; } };
  for (let n = 0; n < 120000; n++) { const x = r() * W, y = r() * H, d = depAt(x, y); if (d < .012) continue; const med = smooth(.12, .28, d); if (r() < .55 * med) continue; const v = dirAt(x, y), a = Math.atan2(v[1], v[0]) + (r() - .5) * .45, b = r(); dab(x, y, a, 3.6 + 3.4 * r(), 1.05 + .6 * r(), b < .70 ? -.05 - .085 * r() : .05 + .06 * r(), 1.0); }
  // capillaries: short, winding with the streams, coming up and going under again
  for (let n = 0; n < 900; n++) { let x = r() * W, y = r() * H; const d = depAt(x, y), med = smooth(.05, .22, d); if (d < .03 || r() > .35 + .65 * med) continue; const L = 24 + 110 * r() * r(), w0 = .7 + 1.3 * r() * (.4 + .6 * med), deep = .10 + .26 * r(); let px = 0, py = 0, wob = r() * 6; for (let t = 0; t < L; t += 1) { const v = dirAt(x, y); let dx = v[0], dy = v[1]; if (t && dx * px + dy * py < 0) { dx = -dx; dy = -dy; } px = dx; py = dy; const o = .55 * Math.sin(t * .13 + wob) + .3 * Math.sin(t * .31 + 2 * wob); x += dx - dy * o; y += dy + dx * o; const e = Math.sin(Math.PI * (t + .5) / L), R = Math.ceil(w0 + 1); for (let b = -R; b <= R; b++) for (let a = -R; a <= R; a++) { const xi = Math.round(x) + a, yi = Math.round(y) + b; if (xi < 0 || yi < 0 || xi >= W || yi >= H) continue; const g = clamp(w0 + .5 - Math.hypot(xi - x, yi - y)); T[yi * W + xi] = Math.min(T[yi * W + xi], mix(T[yi * W + xi], .5 - deep * e, .55 * g)); Hh[yi * W + xi] += .12 * g * e; } } }
  return { H: Hh, T, k: .030 };
}
// the net of cells of a follicle's lining: packed small domes, uneven in size, a few fallen out
function cobble() {
  const s = PIC.s, P = [], r = rng(31), H = new Float32Array(s * s), T = new Float32Array(s * s), n = noise3(6), c = 6.6, g = Math.ceil(s / c), G = Array.from({ length: g * g }, () => []);
  for (let j = 0; j < g; j++) for (let i = 0; i < g; i++) { const p = [(i + .5 * (j & 1) + .5 + .75 * (r() - .5)) * c, (j + .5 + .75 * (r() - .5)) * c, r(), r()]; G[j * g + i].push(p); P.push(p); }
  for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) {
    let a = 1e9, b = 1e9, q = null; const ci = Math.floor(x / c), cj = Math.floor(y / c); for (let j = cj - 2; j <= cj + 2; j++) for (let i = ci - 2; i <= ci + 2; i++) { if (i < 0 || j < 0 || i >= g || j >= g) continue; for (const p of G[j * g + i]) { const d = Math.hypot(p[0] - x, p[1] - y) - 1.1 * p[2]; if (d < a) { b = a; a = d; q = p; } else if (d < b) b = d; } }
    const e = clamp((b - a) / 3.4), k = y * s + x, low = fbm(n, x / 60, y / 60, 1, 3); H[k] = 2.3 * Math.sqrt(e) * (.7 + .5 * (q ? q[2] : 0)) + 5 * low; T[k] = .5 + .10 * (e - .62) + .07 * ((q ? q[3] : .5) - .5) + .10 * low - .05 * clamp(1 - a / 1.6) * (q && q[2] > .3 ? 1 : 0);
  }
  return { H, T, k: .055 };
}
// a scar's crimped folds: noise sharpened between two blurs until it lies in winding lobes
function crimp() {
  const s = PIC.s, r = rng(77), n = noise3(8), n2 = noise3(9), c = 31, g = Math.ceil(s / c) + 2, G = Array.from({ length: g * g }, () => []), H = new Float32Array(s * s), T = new Float32Array(s * s), fine = unit(blur(Float32Array.from({ length: s * s }, () => r() - .5), s, s, 1));
  for (let j = 0; j < g; j++) for (let i = 0; i < g; i++) { const x = (i - .5 + .95 * (r() - .5)) * c, y = (j - .5 + .95 * (r() - .5)) * c; G[j * g + i].push([x, y, 6 * r() * r(), Math.floor(7 * n(x / 24, y / 24, 1)), r()]); if (r() < .3) G[j * g + i].push([x + c * (r() - .5), y + c * (r() - .5), -2, Math.floor(7 * n(x / 24, y / 24, 1)), r()]); }
  for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) {
    const wx = x + 5 * fbm(n2, x / 26, y / 26, 1, 3), wy = y + 5 * fbm(n2, x / 26 + 7, y / 26, 1, 3), ci = Math.floor(wx / c + 1), cj = Math.floor(wy / c + 1); let a = 1e9, b = 1e9, q = null;
    for (let j = cj - 2; j <= cj + 2; j++) for (let i = ci - 2; i <= ci + 2; i++) { if (i < 0 || j < 0 || i >= g || j >= g) continue; for (const p of G[j * g + i]) { const d = Math.hypot(p[0] - wx, p[1] - wy) - p[2]; if (d < a) { if (q && q[3] !== p[3]) b = a; a = d; q = p; } else if (d < b && q[3] !== p[3]) b = d; } }
    const e = clamp((b - a) / 20), k = y * s + x, low = fbm(n, x / 80, y / 80, 1, 3), deep = smooth(-.3, .3, n(x / 48, y / 48, 6)), dome = 1 - (1 - e) * (1 - e);
    const lam = Math.sin((b - a) * 1.15 + 2.2 * fbm(n2, x / 30, y / 30, 8, 2)) * smooth(.04, .25, e) * (1 - .6 * smooth(.6, 1, e));   // (layers that follow the folds)
    H[k] = (3.6 + 2.2 * deep) * dome + 6 * low + .30 * lam + .5 * fbm(n2, x / 14, y / 14, 5, 2) + .06 * fine[k]; T[k] = .62 + .05 * (e - .5) + .030 * lam - (.05 + .13 * deep) * (1 - smooth(0, .20, e)) + .06 * low + .006 * fine[k];
  }
  return { H, T, k: .048 };
}
const unitless = x => x * 6;
// the yellow body, in its own round frame: rays of cells across the thick wall, folds of it with thin septa and vessels, a pale soft middle
export const LUT = { I: a => .47 + .055 * Math.sin(3 * a + 1.1) + .040 * Math.sin(5 * a + 4) + .03 * Math.sin(8 * a + 2), folds: [.35, 1.02, 1.75, 2.28, 3.05, 3.66, 4.28, 4.80, 5.55, 5.98] };
function luteum() {
  const s = PIC.s, w = PIC.lutW, r = rng(55), n = noise3(15), n2 = noise3(16), n3 = noise3(17), H = new Float32Array(s * w), T = new Float32Array(s * w), fine = unit(blur(Float32Array.from({ length: s * w }, () => r() - .5), w, s, 1));
  const F0 = LUT.folds.map((a, i) => [a, .30 + .55 * r(), 1 + 2 * r(), .4 + .6 * r(), i]);
  for (let y = 0; y < s; y++) for (let x = 0; x < w; x++) {
    const u = (x + .5) / w * 2 - 1, v = (y + .5) / s * 2 - 1, q = Math.hypot(u, v), a = (Math.atan2(v, u) + TAU) % TAU, k = y * w + x, I = LUT.I(a) + .035 * fbm(n, 5 * u, 5 * v, 2, 3), t = (q - I) / (1 - I); let h, c;
    if (t > 0) {
      const rad = n3(a * 34 + 3 * n(3 * u, 3 * v, 3), q * 3.2, 0) + .6 * n3(a * 71, q * 5, 4); let sep = 0, side = 0;
      for (const [f, len, wob, dk] of F0) { let da = Math.abs(((a - f - .10 * Math.sin(6 * t + wob * 3) - .05 * n2(9 * t, f, 1)) + 3 * Math.PI) % TAU - Math.PI) * q; const g = (1 - smooth(len - .15, len + .1, t)) * dk; sep = Math.max(sep, g * Math.exp(-((da / .013) ** 2))); side = Math.max(side, g * Math.exp(-((da / .10) ** 2))); }
      h = 5.5 * Math.pow(clamp(t * 1.9), .5) * (1 - .55 * side) - 5 * sep + 1.0 * rad + 6 * fbm(n, 2.5 * u, 2.5 * v, 5, 3) + .3 * fine[k]; c = .52 + .055 * rad + .10 * fbm(n2, 3 * u, 3 * v, 6, 3) - .30 * sep - .06 * side + .02 * fine[k] - .10 * smooth(.12, 0, t);
      const cap = Math.abs(n(a * 13, q * 4, 8)); c -= .14 * smooth(.05, 0, cap) * smooth(.2, .5, n2(4 * u, 4 * v, 2) + .4);
    } else { const m = fbm(n, 7 * u, 7 * v, 9, 4), web = Math.abs(fbm(n2, 9 * u, 9 * v, 3, 3)); h = 3 * m - 4 * smooth(.1, .5, -m) + 1.2 * smooth(.12, 0, web) + .4 * fine[k]; c = .5 + .16 * m + .10 * smooth(.08, 0, web); }
    H[k] = h; T[k] = c;
  }
  return { H, T, k: .045 };
}
export function paintFace() {
  const W = PIC.w, H = PIC.h, px = Buffer.alloc(3 * W * H, 128), put = (P, w, h, x0, y0) => {
    const at = (x, y) => P.H[Math.max(0, Math.min(h - 1, y)) * w + Math.max(0, Math.min(w - 1, x))], b8 = v => Math.max(0, Math.min(255, Math.round(v)));
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = 3 * ((y + y0) * W + x + x0); px[i] = b8(127.5 + 127.5 * P.k * 4 * .5 * (at(x + 1, y) - at(x - 1, y))); px[i + 1] = b8(127.5 - 127.5 * P.k * 4 * .5 * (at(x, y + 1) - at(x, y - 1))); px[i + 2] = b8(255 * clamp(P.T[y * w + x])); }
  };
  put(stroma(), W, PIC.stromaH, 0, 0); put(cobble(), PIC.s, PIC.s, ...PIC.cob); put(crimp(), PIC.s, PIC.s, ...PIC.scar); put(luteum(), PIC.lutW, PIC.s, ...PIC.lut);
  return { w: W, h: H, px };
}
export const jpg = ({ w, h, px }, q) => execFileSync('convert', ['-size', `${w}x${h}`, '-depth', '8', 'rgb:-', '-sampling-factor', '4:4:4', '-quality', String(q), '-strip', 'jpg:-'], { input: px, maxBuffer: 1 << 27 });
