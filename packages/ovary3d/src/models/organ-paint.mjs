// The picture the cut face and all that lies in it share (organ.bin, 'face'): slope in red and green, tone in blue (half: the colour of the
// place; under it towards blood and cleft, over it towards white collagen). Nothing is copied from a photograph.
//   the stroma: short bundles of spindle cells that lie across each other, each with its own way, some seen end on; under the skin they run along it,
//   round every follicle, scar and vessel they run round it; and the ovary's own vessels, which come in at the hilum and branch, some on the
//   cut, some just under it (tones under .30 are theirs alone: the set lets them go with age and lights them with the vessels' kind)
//   under it: the lining of a follicle seen from inside; six scars (organ-scar.mjs), under them the other five and the one that stays at the end, three times as fine; a follicle's wall, a strip from outside to inside; the yellow body; three small follicles, cut through
import { execFileSync } from 'node:child_process';
import { F } from '../../../../tools/forms/models.mjs';
import { rimAt, inside, FEATS, edge } from './organ-plan.mjs';
import { scar, buckle, read, KIN } from './organ-scar.mjs';
const { rng, noise3, fbm, clamp, smooth, mix, TAU } = F, hyp = Math.hypot;
// the picture's size, and where its parts lie (in pixels): the stroma x0..x1, y0..y1 of the undisturbed cut; the others in a row under it
export const PIC = { w: 1920, h: 2286, x0: -1.0, x1: 1.02, ppu: 1920 / 2.02, top: .610, stromaH: 1186, y: 1194, s: 544, cob: [2, 1194], scar: [554, 1194], ss: 180, one: [2, 1740], wall: [554, 1562], wallW: 544, wallH: 178, lut: [1106, 1194], lutW: 660, small: [1772, 1194], sm: 146 };
export const FLAT = [1846 / PIC.w, 1690 / PIC.h];   // (a place where the picture is level and says nothing)
export const SCAR_E = 1.10, SCAR_W = 4;   // (how far past a scar's edge its picture reaches; how far the tissue round it counts from it, of its radius)
export const uvStroma = (x, y) => [(x - PIC.x0) * PIC.ppu / PIC.w, (PIC.top - y) * PIC.ppu / PIC.h];
const box = (A, w, h, r, wrap) => {   // a box blur, both ways
  const B = new Float32Array(w * h), C = new Float32Array(w * h), k = 1 / (2 * r + 1), ix = (i, n) => (wrap ? (i % n + n) % n : i < 0 ? 0 : i >= n ? n - 1 : i);
  for (let y = 0; y < h; y++) { let s = 0; for (let i = -r; i <= r; i++) s += A[y * w + ix(i, w)]; for (let x = 0; x < w; x++) { B[y * w + x] = s * k; s += A[y * w + ix(x + r + 1, w)] - A[y * w + ix(x - r, w)]; } }
  for (let x = 0; x < w; x++) { let s = 0; for (let i = -r; i <= r; i++) s += B[ix(i, h) * w + x]; for (let y = 0; y < h; y++) { C[y * w + x] = s * k; s += B[ix(y + r + 1, h) * w + x] - B[ix(y - r, h) * w + x]; } }
  return C;
};
const blur = (A, w, h, r, wrap) => box(box(A, w, h, r, wrap), w, h, r, wrap);
const unit = A => { let m = 0, v = 0; for (const x of A) m += x; m /= A.length; for (const x of A) v += (x - m) ** 2; v = Math.sqrt(v / A.length) || 1; return A.map(x => (x - m) / v); };

// ---- the ovary's vessels as they lie in the cut: they come in at the hilum in pairs, fan out through the marrow, branch towards the cortex, and
// go round what is in their way. Arteries are thin and coiled, veins wide and slack.
function tree(put) {
  const r = rng(616), n1 = noise3(51), n2 = noise3(52), big = FEATS.filter(f => f.group < 3 || f.kind === 'cyst');
  const run = (x, y, a, w, art, gen, left) => {
    const ph = 40 * r(), aim0 = a, w0 = w; let l = 0, turn = 0, next = .03 + .05 * r(), dive = 9 * r(), px = 0, py = 0;
    while (left > 0 && w > .0011) {
      const h = Math.min(.0035, .6 * w + .0012); l += h; left -= h; turn = .93 * turn + .16 * n1(l * 9, ph, 1); a += (turn * 4.0 + 1.6 * n2(l * 7, ph, 3)) * h * 5 + 2.6 * Math.sin(aim0 - a) * h * 4;
      for (const f of big) { const dx = f.x - x, dy = f.y - y, d = hyp(dx, dy), R = f.r * (f.kind === 'scar' ? .5 : .30) + 2.4 * w + .012; if (d > R + .06) continue; const k = smooth(R + .06, R, d), side = Math.cos(a) * dy - Math.sin(a) * dx; a -= (side > 0 ? 1 : -1) * k * h * 15 * Math.max(0, (dx * Math.cos(a) + dy * Math.sin(a)) / d + .25); }
      x += Math.cos(a) * h; y += Math.sin(a) * h; const e = inside(x, y); if (e > .955) return;
      const co = art ? Math.sin(l / (w * 2.5 + .004) + 2 * n1(l * 20, ph, 6)) * (1.3 * w + .0016) * smooth(0, .03, l) : 0, X = x - Math.sin(a) * co, Y = y + Math.cos(a) * co, up = clamp(.62 + .75 * n1(l * 5.5 + dive, ph, 9) + (gen ? 0 : .1)) * Math.min(1, left / .03);
      put(X, Y, l > h ? px : X, l > h ? py : Y, w * (art ? 1 : 1 + .22 * n2(l * 24, ph, 7)), up, art); px = X; py = Y;
      w -= w0 * h * (gen > 1 ? 2.6 : 1.5);
      if (l > next && gen < 4 && w > .0016) { next = l + (.028 + .045 * r()) * (gen ? .8 : 1); const sg = r() < .5 ? 1 : -1, q = .52 + .28 * r(); run(X, Y, a + sg * (.5 + .55 * r()), w * q, art, gen + 1, left * (.45 + .5 * r())); w *= .90; }
    }
  };
  const S = [[-.34, -2.60, .0085], [-.25, -2.25, .0115], [-.15, -1.95, .0090], [-.065, -1.75, .0125], [.03, -1.50, .0140], [.125, -1.35, .0085], [.21, -1.02, .0110], [.30, -.70, .0095], [.38, -.40, .0070]];
  for (const [x, a, w] of S) { const y = Math.sin(Math.PI / 2 - .9 * x) * rimAt(Math.PI / 2 - .9 * x) * .97; run(x, y, a, w, false, 0, .52 + .3 * r()); run(x + .022 + .008 * r(), y, a + .12 * (r() - .3), w * .50, true, 0, .55 + .3 * r()); }
}
function stroma() {
  const W = PIC.w, H = PIC.stromaH, r = rng(9), X = i => PIC.x0 + (i + .5) / PIC.ppu, Y = j => PIC.top - (j + .5) / PIC.ppu, n1 = noise3(41), n2 = noise3(42), n3 = noise3(43), n4 = noise3(44);
  // the bundles: cells of a loose net, each with a way of its own, longer than wide; [x, y, angle, end on, tone]
  const q = 6, gw = Math.ceil(W / q) + 2, gh = Math.ceil(H / q) + 2, D2 = new Float32Array(2 * gw * gh), dep = new Float32Array(gw * gh), end = new Float32Array(gw * gh), tone = new Float32Array(gw * gh), bor = new Float32Array(gw * gh), run = new Float32Array(gw * gh);
  const c = .050, cw = 46, ch = 28, B = []; for (let j = 0; j < ch; j++) for (let i = 0; i < cw; i++) { const x = -1.12 + (i + .5 + .9 * (r() - .5)) * c, y = -.68 + (j + .5 + .9 * (r() - .5)) * c; B.push([x, y, 2.6 * n1(1.9 * x, 1.9 * y, 3) + 1.5 * (r() - .5), r() < .20 ? .7 + .3 * r() : .22 * r(), r() - .5]); }
  const big = FEATS.filter(f => f.r > .012);
  for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
    const x = X(i * q), y = Y(j * q), e = .004, d = (a, b) => (1 - inside(a, b)) * .6, k = j * gw + i; dep[k] = d(x, y); if (dep[k] < -.06) continue;
    const g = [d(x + e, y) - d(x - e, y), d(x, y + e) - d(x, y - e)], a1 = Math.atan2(g[1], g[0]) + Math.PI / 2, med = smooth(.13, .27, dep[k] + .04 * n1(5 * x, 5 * y, 9)), wx = x + .016 * fbm(n2, 9 * x, 9 * y, 1, 2), wy = y + .016 * fbm(n2, 9 * x, 9 * y, 5, 2);
    let sc = 0, ss = 0, sw = 0, se = 0, st = 0, d1 = 9, d2 = 9; const ci = Math.floor((wx + 1.12) / c), cj = Math.floor((wy + .68) / c);
    for (let v = -2; v < 3; v++) for (let u = -2; u < 3; u++) { const b = B[(cj + v) * cw + ci + u]; if (!b || ci + u < 0 || ci + u >= cw) continue; const dx = wx - b[0], dy = wy - b[1], A = Math.cos(b[2]), S = Math.sin(b[2]), D = hyp((dx * A + dy * S) * .72, (-dx * S + dy * A) * 1.25) / c, w = Math.exp(-9 * D * D); if (D < d1) { d2 = d1; d1 = D; } else if (D < d2) d2 = D; sc += w * Math.cos(2 * b[2]); ss += w * Math.sin(2 * b[2]); se += w * b[3]; st += w * b[4]; sw += w; }
    sw += 1e-9; const l0 = hyp(sc, ss) || 1; let C = sc / l0, S = ss / l0; const flow = Math.atan2(.60 - y, .02 - x), w3 = .8 * med * smooth(-.35, .25, y); C += w3 * Math.cos(2 * flow); S += w3 * Math.sin(2 * flow);
    const w1 = 2.6 * smooth(.030, .008, dep[k]) + .55 * smooth(.09, .02, dep[k]); C += w1 * Math.cos(2 * a1); S += w1 * Math.sin(2 * a1); let rd = clamp(w1 / 2);
    for (const f of big) { const dx = x - f.x, dy = y - f.y, D = hyp(dx, dy), R = f.group === 3 ? 1.1 * f.r : f.kind === 'luteum' ? .7 * f.r : .80 * f.r; let w, a = Math.atan2(dy, dx) + Math.PI / 2;
      // (round a scar they run along its own outline, lobe by lobe, close to it; those that are not there yet at twenty only bend them)
      if (f.kind === 'scar') { if (D > 1.8 * f.r) continue; const t = a - Math.PI / 2, e0 = edge(f, t), dE = (edge(f, t + .06) - edge(f, t - .06)) / .12, q = D / f.r / e0; w = (f.rank > 4 ? .7 : 2.4) * Math.exp(-(((q - 1.04) / (q > 1.04 ? .24 : .5)) ** 2)); a -= Math.atan2(dE, e0); }
      else { if (D > 2.4 * R) continue; w = (f.group === 3 ? 1.1 : 1.7) * Math.exp(-((D / R) ** 2)); } C += w * Math.cos(2 * a); S += w * Math.sin(2 * a); rd = Math.max(rd, clamp(w / 1.6)); }
    const l = hyp(C, S) || 1; D2[2 * k] = C / l; D2[2 * k + 1] = -S / l; end[k] = se / sw * (1 - rd); tone[k] = st / sw * (1 - .6 * rd); bor[k] = smooth(.02, .30, d2 - d1) * (1 - rd) + rd; run[k] = rd;   // (the picture's rows run down)
  }
  const O = [0, 0], bil = (A, x, y) => { const u = clamp(x / q, 0, gw - 1.01), v = clamp(y / q, 0, gh - 1.01), i = u | 0, j = v | 0, f = u - i, g = v - j, k = j * gw + i; return (A[k] * (1 - f) + A[k + 1] * f) * (1 - g) + (A[k + gw] * (1 - f) + A[k + gw + 1] * f) * g; };
  const dirAt = (x, y) => { const u = clamp(x / q, 0, gw - 1.01), v = clamp(y / q, 0, gh - 1.01), i = u | 0, j = v | 0, f = u - i, g = v - j, k = j * gw + i; const c = (D2[2 * k] * (1 - f) + D2[2 * k + 2] * f) * (1 - g) + (D2[2 * k + 2 * gw] * (1 - f) + D2[2 * k + 2 * gw + 2] * f) * g, s = (D2[2 * k + 1] * (1 - f) + D2[2 * k + 3] * f) * (1 - g) + (D2[2 * k + 2 * gw + 1] * (1 - f) + D2[2 * k + 2 * gw + 3] * f) * g; const a = .5 * Math.atan2(s, c); O[0] = Math.cos(a); O[1] = Math.sin(a); return O; };
  const inOrg = new Uint8Array(W * H); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) inOrg[j * W + i] = bil(dep, i, j) > -.03 ? 1 : 0;
  // noise drawn out along them
  const draw = (S, len) => { const out = new Float32Array(W * H); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { if (!inOrg[j * W + i]) continue; let s = S[j * W + i], n = 1; for (const sg of [1, -1]) { let x = i, y = j, px = 0, py = 0; for (let t = 0; t < len; t++) { const d = dirAt(x, y); let dx = d[0], dy = d[1]; if (t === 0) { dx *= sg; dy *= sg; } else if (dx * px + dy * py < 0) { dx = -dx; dy = -dy; } x += dx * 1.2; y += dy * 1.2; px = dx; py = dy; const xi = x | 0, yi = y | 0; if (xi < 0 || yi < 0 || xi >= W || yi >= H) break; const w = 1 - t / len; s += S[yi * W + xi] * w; n += w; } } out[j * W + i] = s / n; } return out; };
  const wn = () => Float32Array.from({ length: W * H }, () => r() - .5), white = wn(), dots = unit(blur(wn(), W, H, 1)), fine = unit(draw(box(white, W, H, 1), 9)), mid = unit(draw(unit(blur(white, W, H, 2)), 17)), wide = unit(draw(unit(blur(wn(), W, H, 6)), 26));
  const Hh = new Float32Array(W * H), T = new Float32Array(W * H).fill(.5);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const k = j * W + i; if (!inOrg[k]) continue; const x = X(i), y = Y(j), d = bil(dep, i, j), med = smooth(.12, .27, d + .05 * n1(5 * x, 5 * y, 9)), eo = bil(end, i, j), bd = bil(bor, i, j), tn = bil(tone, i, j), rd = bil(run, i, j);
    const st = 1 - eo, f = fine[k] * st + 1.1 * dots[k] * eo, m = mid[k] * st, cl = smooth(1.5 - .35 * med, 2.9, -mid[k] - .3 * wide[k]) * st, lam = smooth(.017, .006, d);
    Hh[k] = .62 * f + .95 * m + 1.5 * wide[k] * (.6 + .4 * rd) + 3.6 * bd + 2.2 * tn - 1.5 * cl + 9 * fbm(n4, 6 * x, 6 * y, 2, 2) - 9 * med * smooth(.1, .5, fbm(n3, 9 * x, 9 * y, 7, 2));
    T[k] = .5 + .030 * f + .030 * m + .018 * wide[k] + .055 * tn - .050 * eo - .045 * (1 - bd) - .055 * cl * (.5 + .5 * med) + .09 * smooth(1.35, 2.5, mid[k] + .4 * wide[k]) * st + .11 * fbm(n3, 3.4 * x, 3.4 * y, 3, 3) + .07 * smooth(.1, .6, fbm(n4, 8 * x, 8 * y, 5, 2)) + .24 * lam;
  }
  // spindle cells laid along the streams: many in the cortex, fewer in the marrow; end on they are dots
  const dab = (x, y, a, L, w, t, h) => { const c = Math.cos(a), s = Math.sin(a), R = Math.ceil(L + 1); for (let v = -R; v <= R; v++) for (let u = -R; u <= R; u++) { const p = (u * c + v * s) / L, o = (-u * s + v * c) / w, e = p * p + o * o * (1 + 1.4 * p * p); if (e > 1) continue; const xi = Math.round(x) + u, yi = Math.round(y) + v; if (xi < 0 || yi < 0 || xi >= W || yi >= H) continue; const k = yi * W + xi, g = (1 - e) * (1 - e * .3); T[k] += t * g; Hh[k] += h * g; } };
  for (let n = 0; n < 130000; n++) { const x = r() * W, y = r() * H, d = bil(dep, x, y); if (d < .012) continue; const med = smooth(.12, .28, d); if (r() < .6 * med) continue; const v = dirAt(x, y), a = Math.atan2(v[1], v[0]) + (r() - .5) * .45, b = r(), eo = bil(end, x, y); dab(x, y, a, (3.4 + 3.2 * r()) * (1 - .62 * eo), 1.05 + .6 * r(), b < .70 ? -.05 - .075 * r() : .05 + .06 * r(), .9); }
  for (let k = 0; k < W * H; k++) T[k] = clamp(T[k], .325, .97);
  // the vessels: where they lie on the cut they are round and dark, where they go under they are a soft shade
  const D = new Float32Array(W * H), HV = new Float32Array(W * H), AR = new Uint8Array(W * H);
  tree((x, y, x1, y1, w, up, art) => { const ax = (x - PIC.x0) * PIC.ppu, ay = (PIC.top - y) * PIC.ppu, bx = (x1 - PIC.x0) * PIC.ppu, by = (PIC.top - y1) * PIC.ppu, R = w * PIC.ppu, soft = .7 + 3.2 * (1 - up) + .25 * R * (1 - up), S = Math.ceil(R + soft + 1), dx = bx - ax, dy = by - ay, ll = dx * dx + dy * dy || 1;
    for (let j = Math.floor(Math.min(ay, by) - S); j <= Math.max(ay, by) + S; j++) for (let i = Math.floor(Math.min(ax, bx) - S); i <= Math.max(ax, bx) + S; i++) { if (i < 0 || j < 0 || i >= W || j >= H) continue; const t = clamp(((i - ax) * dx + (j - ay) * dy) / ll), d = hyp(i - ax - t * dx, j - ay - t * dy), g = smooth(R + soft, R - soft * .6, d) * (.34 + .66 * up), k = j * W + i; if (g > D[k]) { D[k] = g; AR[k] = art; } const h = Math.sqrt(Math.max(0, 1 - (d / (R + .5)) ** 2)) * R * up; if (h > HV[k]) HV[k] = h; } });
  for (let k = 0; k < W * H; k++) if (D[k] > .004) { T[k] = mix(T[k], AR[k] ? .15 : .06, .93 * D[k]); Hh[k] = Hh[k] * (1 - .8 * D[k]) + 2.0 * HV[k]; }
  return { H: Hh, T, k: .030 };
}
// the lining of a follicle seen from inside: packed small cells, low swells, and the vessels of the wall behind it shining through
function lining() {
  const s = PIC.s, P = [], r = rng(31), H = new Float32Array(s * s), T = new Float32Array(s * s), n = noise3(6), n2 = noise3(66), c = 5.6, g = Math.ceil(s / c), G = Array.from({ length: g * g }, () => []), V = new Float32Array(s * s);
  for (let j = 0; j < g; j++) for (let i = 0; i < g; i++) { const p = [(i + .5 * (j & 1) + .5 + .75 * (r() - .5)) * c, (j + .5 + .75 * (r() - .5)) * c, r(), r()]; G[j * g + i].push(p); P.push(p); }
  const run = (x, y, a, w, L, gen) => { const ph = 20 * r(); let nx = 14 + 26 * r(); for (let l = 0; l < L && w > .35; l++) { a += .045 * n2(l * .05, ph, 1) + .05 * n2(l * .16, ph, 4); x += Math.cos(a); y += Math.sin(a); if (x < -9 || y < -9 || x > s + 9 || y > s + 9) return; const R = Math.ceil(w + 2.5), f = Math.min(1, (L - l) / 14); for (let v = -R; v <= R; v++) for (let u = -R; u <= R; u++) { const X = Math.round(x) + u, Y = Math.round(y) + v; if (X < 0 || Y < 0 || X >= s || Y >= s) continue; const e = f * smooth(w + 1.7, w - 1.0, hyp(X - x, Y - y)) * (.55 + .12 * Math.min(4, w)), k = Y * s + X; if (e > V[k]) V[k] = e; } w *= .9975; if (l > nx && gen < 3) { nx = l + 22 + 40 * r(); run(x, y, a + (r() < .5 ? -1 : 1) * (.4 + .5 * r()), w * (.5 + .3 * r()), (L - l) * (.35 + .45 * r()), gen + 1); w *= .92; } } };
  for (let i = 0; i < 26; i++) { const a = i / 26 * TAU + .3 * r(), q = i % 2 ? 1.2 * r() : 1.05 + .3 * r(); run(.5 * s * (1 + q * Math.cos(a)), .5 * s * (1 + q * Math.sin(a)), a + Math.PI + 1.3 * (r() - .5), 1.0 + 1.9 * r() * r(), 170 + 220 * r(), 0); }
  for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) {
    let a = 1e9, b = 1e9, q = null; const ci = Math.floor(x / c), cj = Math.floor(y / c); for (let j = cj - 2; j <= cj + 2; j++) for (let i = ci - 2; i <= ci + 2; i++) { if (i < 0 || j < 0 || i >= g || j >= g) continue; for (const p of G[j * g + i]) { const d = hyp(p[0] - x, p[1] - y) - 1.1 * p[2]; if (d < a) { b = a; a = d; q = p; } else if (d < b) b = d; } }
    const e = clamp((b - a) / 3.4), k = y * s + x, low = fbm(n, x / 60, y / 60, 1, 3); H[k] = 1.6 * Math.sqrt(e) * (.7 + .5 * (q ? q[2] : 0)) + 9 * low + 1.2 * V[k]; T[k] = clamp(.52 + .07 * (e - .62) + .05 * ((q ? q[3] : .5) - .5) + .13 * low - .26 * V[k], .04, 1);
  }
  return { H, T, k: .050 };
}
// a follicle's wall, cut through, from the outside (top) to the fluid: its coat of fibers and flat cells, full of fine vessels; a pale line; the thin lining
// of small packed cells, a few deep, ragged where the fluid begins
function wall() {
  const w = PIC.wallW, h = PIC.wallH, r = rng(83), n = noise3(85), n2 = noise3(86), H = new Float32Array(w * h), T = new Float32Array(w * h).fill(.5), G = .675;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = y / h, k = y * w + x, u = x / 34; if (v < G) { const a = n(u * .8, v * 24 + .8 * n2(u, v * 4, 2), 1), b = n2(u * 2.2, v * 56, 3); H[k] = 1.6 * a + .8 * b; T[k] = .47 + .10 * a + .06 * b + .12 * smooth(.30, .0, v); } else { H[k] = 0; T[k] = .42; } }
  const ell = (x, y, a, b, t, turn, hh, rim = 0) => { const c = Math.cos(turn), s = Math.sin(turn), R = Math.ceil(Math.max(a, b) + 1); for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const Y = Math.round(y) + j, X = ((Math.round(x) + i) % w + w) % w; if (Y < 0 || Y >= h) continue; const q = hyp((i * c + j * s) / a, (-i * s + j * c) / b), k = Y * w + X; if (q > 1.05) continue; const g = clamp((1.05 - q) * a * .9); T[k] = mix(T[k], t + rim * smooth(.55, .95, q), g); H[k] = mix(H[k], hh * Math.sqrt(Math.max(0, 1 - q * q)), g); } };
  for (let i = 0; i < 420; i++) ell(r() * w, h * (.04 + .60 * r()), 5 + 5 * r(), 1.1 + .7 * r(), .32 + .1 * r(), .25 * (r() - .5), .8);
  // its vessels: a loose net of fine ones in the inner half, many cut across, some running a little way along
  for (let i = 0; i < 62; i++) { const x = r() * w, y = h * (G - .05 - .38 * r() * r() - .02), a = 3 + 6 * r() * r(), b = Math.min(a, 2.2 + 2.4 * r()); ell(x, y, a + 1.6, b + 1.6, .62, .2 * (r() - .5), .9); ell(x, y, a, b, .10, .2 * (r() - .5), .2); }
  for (let i = 0; i < 15; i++) { let x = r() * w, y = h * (.16 + .44 * r()), a = .3 * (r() - .5); const L = 26 + 60 * r(), ph = 9 * r(); for (let l = 0; l < L; l += 1.5) { a = .5 * n(l * .06, ph, 4); x += 1.5 * Math.cos(a); y += 1.5 * Math.sin(a); if (y > h * (G - .05) || y < 6) break; ell(x, y, 1.9, 1.5, .13, 0, .2); } }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = (y / h - G - .010 * n(x / 40, 1, 8)) / .013, g = .8 * Math.exp(-v * v), k = y * w + x; T[k] = mix(T[k], .80, g); }
  const c = 9.0; for (let j = 0; j < 6; j++) for (let i = 0; i < w / c; i++) { const y = h * (G + .035) + (j + .5) * 8.2, x = (i + .5 * (j & 1) + .34 * (r() - .5)) * c, ed = .965 * h - 12 * (.5 + n2(x / 30, 3, 1)) - 9 * r(); if (y > ed + 5) continue; const t = .55 + .14 * (r() - .5); ell(x, y + 2 * (r() - .5), 4.7, 4.5, t, 0, 1.6, -.12); ell(x + r() - .5, y + r() - .5, 2.0, 2.2, .30 + .08 * r(), 0, 1.4); }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const k = y * w + x; if (y > .72 * h && T[k] === .42) T[k] = mix(.42, .50, smooth(.86, .97, y / h)); }
  return { H, T, k: .050 };
}
// small follicles cut through their middle: one ring of cells; many layers; many layers with the first small lakes of fluid. The egg with its clear shell and its nucleus
function smalls() {
  const s = PIC.sm, w = s, h = 3 * (s + 2), H = new Float32Array(w * h), T = new Float32Array(w * h).fill(.5), r = rng(97), n = noise3(98);
  for (let q = 0; q < 3; q++) { const y0 = q * (s + 2), C = s / 2, E = [.40, .30, .24][q], ro = [.62, .80, .82][q], ex = [0, .02, .20][q], ey = [0, .03, -.10][q], P = [], c = [.125, .082, .070][q];
    for (let t = 0; t < 5000; t++) { const a = r() * TAU, R = Math.sqrt(r()) * ro, x = R * Math.cos(a), y = R * Math.sin(a); if (hyp(x - ex, y - ey) < E + .5 * c || P.some(p => hyp(p[0] - x, p[1] - y) < c * .92)) continue; if (q === 2 && hyp(x + .30, (y - .16) * 1.15) < .30 + .05 * n(4 * x, 4 * y, 1)) continue; P.push([x, y, r()]); }
    for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) { const x = (i + .5 - C) / C * 1.02, y = -(j + .5 - C) / C * 1.02, k = (j + y0) * w + i, R = hyp(x, y), a = Math.atan2(y, x), e = hyp(x - ex, y - ey) + .012 * n(5 * x, 5 * y, 4); let t, hh;
      const sh = n(1.1 * R * 26, 3.2 * a, q) ; t = .47 + .10 * sh; hh = 1.6 * sh; if (R > ro && R < 1) t -= .20 * smooth(.35, .6, n(4.5 * a, 7 * R, 6 + q)) * smooth(ro, ro + .08, R);   // the sheath, a few vessels in it
      if (R < ro + .05) { t = .40; hh = 0; let b = 9, bb = null; for (const p of P) { const d = hyp(p[0] - x, p[1] - y); if (d < b) { b = d; bb = p; } } const u = b / (c * .62); if (u < 1) { t = .58 + .12 * (bb[2] - .5) - .16 * smooth(.5, 1, u); hh = 3 * Math.sqrt(1 - u * u); if (u < .50) t = .22; } else if (q === 2 && hyp(x + .30, (y - .16) * 1.15) < .34) { t = .60 + .05 * n(9 * x, 9 * y, 8); hh = -3; } const m = Math.exp(-(((R - ro - .02) / .022) ** 2)); t = mix(t, .85, m); }
      if (e < E) { const z = E * .80; if (e > z) { t = .97; hh = 2.6; } else { t = .66 + .07 * n(11 * x, 11 * y, 5) + .03 * n(24 * x, 24 * y, 2); hh = 3 + 4 * Math.sqrt(1 - (e / z) ** 2); const nu = hyp(x - ex - .06, y - ey - .04) / (E * .32); if (nu < 1) { t = mix(.36, .50, smooth(.75, 1, nu)); if (hyp(x - ex - .08, y - ey - .05) < E * .11) t = .16; } } t -= .10 * Math.exp(-(((e - z) / .016) ** 2)); }
      H[k] = hh; T[k] = clamp(t, .04, 1); } }
  return { H, T, k: .040, w, h };
}
// six scars, each whole in its own round frame. The tone says two things: up to .30 how thick it lies over the tissue, over that its own color
// (rose in the clefts and the star, ivory on the lobes); mark-paint.mjs says it the same way
export const scarTone = o => { const t = clamp(.70 + .95 * o[4] - .40 * o[1] - .26 * o[2]); return clamp(o[3]) * (.30 + .70 * t); };
function scars(k0, n) {
  const s = PIC.ss, w = PIC.wallW, h = 2 * (s + 2), H = new Float32Array(w * h), T = new Float32Array(w * h);
  for (let e = 0; e < n; e++) for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) { const o = scar(k0 + e, ((i + .5) / s * 2 - 1) * SCAR_E, (1 - (j + .5) / s * 2) * SCAR_E), q = (j + (s + 2) * (e / 3 | 0)) * w + i + (s + 2) * (e % 3); H[q] = 13 * o[0] + 1.2 * o[4] * o[3]; T[q] = scarTone(o); }
  return { H, T, k: .050, w, h };
}
// the one that is seen close at the end: the same sum, three times as fine, with what shows only from there: deeper clefts between fuller lobes, a breath of strands that run out from the star
function theOne() {
  const s = PIC.s, H = new Float32Array(s * s), T = new Float32Array(s * s), a1 = noise3(811), a2 = noise3(812), a3 = noise3(813);
  for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) { const x = ((i + .5) / s * 2 - 1) * SCAR_E, y = (1 - (j + .5) / s * 2) * SCAR_E, o = scar(11, x, y), q = j * s + i, th = clamp(o[3]), wx = x + .10 * fbm(a1, 3 * x, 3 * y, 1, 2), wy = y + .10 * fbm(a1, 3 * x + 7, 3 * y, 1, 2), l = hyp(wx, wy), a = Math.atan2(wy, wx);
    // (strands: a noise drawn out along the way they run, outwards from the star; hyaline is smooth: hardly more than a breath of them)
    const c = Math.cos(a), n = Math.sin(a), st = a2(7 * c + 2 * wx, 7 * n + 2 * wy, 1.6 * l) + .6 * a3(15 * c, 15 * n, 2.4 * l), gr = a1(42 * x, 42 * y, 3), so = fbm(a3, 4.5 * x, 4.5 * y, 4, 3);
    H[q] = 46 * o[0] + 3 * o[4] * th + th * (1.1 * st * smooth(.1, .3, l) + .22 * gr + 2.6 * so); const t = clamp((scarTone(o) / Math.max(.001, th) - .30) / .70 + .05 * st + .10 * so + .015 * gr + .34 * o[0] + .06); T[q] = th * (.30 + .70 * t); }
  return { H, T, k: .050, w: s, h: s };
}
// the yellow body: its thick wall buckled into broad folds (the scars' own sum, at a wider width), rays of cells across it, thin septa with vessels, a soft pale middle
export const LUT = { I: a => .36 + .050 * Math.sin(3 * a + 1.1) + .040 * Math.sin(5 * a + 4) + .03 * Math.sin(8 * a + 2) };
let LU = null; const lu = () => { if (LU) return LU; const N = 96, u = new Float32Array(N * N), ins = new Float32Array(N * N), clf = new Float32Array(N * N), n = noise3(18); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = ((i + .5) / N * 2 - 1) * 1.06, y = (1 - (j + .5) / N * 2) * 1.06, q = hyp(x, y), a = (Math.atan2(y, x) + TAU) % TAU, o = j * N + i; ins[o] = .985 - q; clf[o] = smooth(LUT.I(a) + .05, LUT.I(a) - .05, q); u[o] = .7 * n(5 * x, 5 * y, 4) + .2 * Math.sin(ins[o] * 23); } buckle(u, ins, clf, N, 96 / 1.06 / 2 * .27, 30); return (LU = { u, ins, N }); };
// how high the yellow wall stands at a place of its round frame (0 in a cleft .. 1)
export const lutH = (x, y) => { const S = lu(), v = read(S.u, (x / 1.06 * .5 + .5) * S.N - .5, (.5 - y / 1.06 * .5) * S.N - .5, S.N); return [smooth(-1.0, .5, v), v]; };
function luteum() {
  const s = PIC.s, w = PIC.lutW, r = rng(55), n = noise3(15), n2 = noise3(16), n3 = noise3(17), H = new Float32Array(s * w), T = new Float32Array(s * w), fine = unit(blur(Float32Array.from({ length: s * w }, () => r() - .5), w, s, 1));
  for (let y = 0; y < s; y++) for (let x = 0; x < w; x++) {
    const u = (x + .5) / w * 2 - 1, v = 1 - (y + .5) / s * 2, q = hyp(u, v), a = (Math.atan2(v, u) + TAU) % TAU, k = y * w + x, I = LUT.I(a) + .05 * fbm(n, 5 * u, 5 * v, 2, 3), t = (q - I) / (1 - I), [dome, uu] = lutH(u, v); let h, c;
    const wallK = smooth(-.03, .03, t), rad = n3(a * 30 + 3 * n(3 * u, 3 * v, 3), q * 3.2, 0) + .6 * n3(a * 64, q * 5, 4), clump = fbm(n2, 9 * u, 9 * v, 4, 3), sep = smooth(-.45, -1.0, uu) * smooth(1.0, .93, q);
    const pulp = fbm(n3, 26 * u, 26 * v, 7, 3), mot = fbm(n2, 4.2 * u, 4.2 * v, 12, 3), va = Math.abs(n3(a * 9 + 1.4 * n(5 * u, 5 * v, 8), q * 1.1, 21)), vb = Math.abs(n(7 * u + 1.2 * n2(6 * u, 6 * v, 3), 7 * v, 31)), vein = Math.max(smooth(.075, .02, va) * smooth(.15, .5, t), .7 * smooth(.05, .012, vb)) * smooth(-.2, .25, n2(3 * u, 3 * v, 14) + .1); const h1 = 24 * dome + .9 * rad + 1.6 * clump + 2.2 * pulp - 1.2 * vein + 6 * fbm(n, 2.5 * u, 2.5 * v, 5, 3) + .3 * fine[k], c1 = .55 + .045 * rad + .07 * clump + .09 * pulp + .26 * mot - .34 * vein + .10 * fbm(n2, 3 * u, 3 * v, 6, 3) - .42 * sep * (.5 + .5 * smooth(-.2, .3, n(4 * u, 4 * v, 7))) - .10 * smooth(.2, -.6, uu) + .02 * fine[k] - .10 * smooth(.10, 0, t) + .16 * smooth(.955, .985, q);
    const m = fbm(n, 6 * u, 6 * v, 9, 4), web = Math.abs(fbm(n2, 8 * u, 8 * v, 3, 3)), h2 = 3 * m - 4 * smooth(.1, .5, -m) + 1.6 * smooth(.12, 0, web) + .4 * fine[k], c2 = .52 + .18 * m + .14 * smooth(.08, 0, web);
    h = mix(h2, h1, wallK); c = mix(c2, c1, wallK); H[k] = h; T[k] = clamp(c, .1, 1);
  }
  return { H, T, k: .040 };
}
export function paintFace() {
  const W = PIC.w, H = PIC.h, px = Buffer.alloc(3 * W * H, 128), put = (P, w, h, x0, y0) => {
    const at = (x, y) => P.H[Math.max(0, Math.min(h - 1, y)) * w + Math.max(0, Math.min(w - 1, x))], b8 = v => Math.max(0, Math.min(255, Math.round(v)));
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = 3 * ((y + y0) * W + x + x0); px[i] = b8(127.5 + 127.5 * P.k * 4 * .5 * (at(x + 1, y) - at(x - 1, y))); px[i + 1] = b8(127.5 - 127.5 * P.k * 4 * .5 * (at(x, y + 1) - at(x, y - 1))); px[i + 2] = b8(255 * clamp(P.T[y * w + x])); }
  };
  const t0 = Date.now(), say = n => console.log('  painted', n, ((Date.now() - t0) / 1000).toFixed(0) + ' s');
  if (!process.env.NO_STROMA) put(stroma(), W, PIC.stromaH, 0, 0); say('stroma'); put(lining(), PIC.s, PIC.s, ...PIC.cob); put(wall(), PIC.wallW, PIC.wallH, ...PIC.wall); say('wall'); { const a = scars(0, 6), b = scars(6, 5); put(a, a.w, a.h, ...PIC.scar); put(b, b.w, b.h, PIC.scar[0], PIC.one[1]); } put(theOne(), PIC.s, PIC.s, ...PIC.one); { const a = smalls(); put(a, a.w, a.h, ...PIC.small); } say('scars'); put(luteum(), PIC.lutW, PIC.s, ...PIC.lut); say('yellow body');
  return { w: W, h: H, px };
}
export const jpg = ({ w, h, px }, q) => execFileSync('convert', ['-size', `${w}x${h}`, '-depth', '8', 'rgb:-', '-sampling-factor', '4:4:4', '-quality', String(q), '-strip', 'jpg:-'], { input: px, maxBuffer: 1 << 27 });
