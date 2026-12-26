// The outside of the ovary: the lid (the front half) and the back, each a net of even triangles whose edge is the cut's own edge,
// young and old in one (aAge: where a point goes with age, aNo: its normal then), and the skin's picture: slope, and in blue the
// tone (half: the skin; under it the vessels, some crisp on the skin, some blurred under it; over it pale).
// usage: node organ-skin.mjs   -> data/organskin.bin
import fs from 'node:fs';
import { F, KEY, story } from '../../../../tools/forms/models.mjs';
const { write } = story(import.meta.url, { magic: 'OVA1' });
import { radius, rimAt, delaunay, hyp, FEATS, DOMES, AX, dish, inside } from './organ-plan.mjs';
import { jpg } from './organ-paint.mjs';
const { rng, noise3, fbm, clamp, smooth, mix, mix3, TAU, lin, oct } = F;
export const SKIN = 1024;
// a direction as a place in the round picture (equal areas; the edge of the half is at radius 1 of R1), and back
const R1 = .94, toUV = d => { const k = R1 / Math.sqrt(1 + Math.abs(d[2])); return [.5 + .5 * d[0] * k, .5 - .5 * d[1] * k]; };
const fromUV = (u, v, s) => { const x = (2 * u - 1) / R1, y = -(2 * v - 1) / R1, q = x * x + y * y, z = 1 - q, k = Math.sqrt(Math.max(0, 2 - q)); return [x * k, y * k, s * z]; };
// the skin's own unevenness, on top of the shape everything else knows (organ-plan.mjs, radius): low lumps and the little sunk places where eggs have gone out;
// nothing of it at the cut's edge, where the two halves and the face meet
// what the skin has kept of the eggs that went out through it: the places [x, y, how wide, how pale 0 .. 1, how deep, folds], seen from the front (and the same behind): puckered, pale, no two alike
const onEgg = d => 1 / Math.sqrt((d[0] / AX[0]) ** 2 + (d[1] / AX[1]) ** 2 + (d[2] / AX[2]) ** 2);
export const KEPT = [[-.050, .105, .066, .75, 1, 7], [-.590, -.050, .044, .5, .9, 5], [.520, .030, .080, .55, 1.2, 6], [.205, -.105, .030, .9, .7, 5], [-.350, .325, .060, .3, .9, 6], [.075, .305, .036, .6, .6, 8], [-.080, -.395, .026, .8, .8, 5], [.700, -.060, .034, .4, .9, 6], [-.745, .100, .024, .8, .6, 5], [.350, .320, .042, .3, 1, 7], [-.500, -.270, .058, .65, .9, 6], [.300, -.375, .028, .6, .7, 5]].map(([x, y, r, pale, deep, n], i) => ({ c: [x, y, AX[2] * Math.sqrt(Math.max(.02, 1 - (x / AX[0]) ** 2 - (y / AX[1]) ** 2))], r, pale, deep, n, s: 2.4 * i + 1 }));
// (where a place of the skin lies from the middle of one of them: q 0 in it, 1 at its edge, lobed; a the way)
const from = (k, P) => { const u = (P[0] - k.c[0]) / k.r, v = (P[1] - k.c[1]) / k.r, w = (Math.abs(P[2]) - k.c[2]) / k.r, a = Math.atan2(v, u), l = Math.sqrt(u * u + v * v + w * w); return [l / (1 + .16 * Math.cos(2 * a + k.s) + .12 * Math.cos(3 * a + 2.2 * k.s) + .06 * Math.cos(5 * a - k.s)), a]; };
const u1 = noise3(181), u2 = noise3(182), PITS = (() => { const r = rng(37), L = []; for (let i = 0; i < 26; i++) { const z = 2 * r() - 1, a = r() * TAU, q = Math.sqrt(1 - z * z), d = [q * Math.cos(a), q * Math.sin(a), z]; if (d[1] > .75) continue; L.push([d, .010 + .020 * r() ** 2, .055 + .075 * r(), r() * 9]); } return L; })();
const shape = (d, o) => { const [x, y, z] = d, w = smooth(.04, .26, Math.abs(z)); let k = 1 + w * (.024 * fbm(u1, 3.1 * x, 3.1 * y, 3.1 * z, 2) + .008 * u2(9 * x, 9 * y, 9 * z)); for (const [b, a, q, s] of PITS) { const c = 1 - (b[0] * x + b[1] * y + b[2] * z); if (c > q * q * 3) continue; const e = Math.sqrt(2 * c) / q, U = F.cross(b, d), an = Math.atan2(U[0] + U[2], U[1]); k -= w * a * (o ? 1.25 : 1) * (Math.exp(-e * e * 2.4) * (1 + .35 * Math.cos(5 * an + s) * smooth(.15, .7, e)) - .22 * Math.exp(-((e - 1.15) ** 2) * 6)); } { const g = onEgg(d), P = [x * g, y * g, z * g]; for (const f of KEPT) { if (Math.abs(P[0] - f.c[0]) + Math.abs(P[1] - f.c[1]) > 4 * f.r) continue; const [q, a] = from(f, P); if (q < 2.4) k -= w * f.deep * f.r * (.42 * Math.exp(-1.9 * q * q) * (1 + .30 * Math.cos(f.n * a + f.s) * smooth(.2, .8, q)) - .13 * Math.exp(-((q - 1.35) ** 2) * 5)); } } return radius(d, o) * k; };
export function half(s, inner, seed) {   // s: 1 the lid, -1 the back; inner: how far apart its points stand
  const r = rng(seed), P = [], G = new Map(), key = (x, y) => Math.floor(x / inner) * 4096 + Math.floor(y / inner), put = (x, y) => { const k = key(x, y); (G.get(k) || G.set(k, []).get(k)).push([x, y]); P.push(x, y); }, near = (x, y, d) => { for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const q of G.get(key(x + i * inner, y + j * inner)) || []) if (hyp(q[0] - x, q[1] - y) < d) return true; return false; };
  const OUT = 260; for (let i = 0; i < OUT; i++) { const a = i / OUT * TAU; put(Math.cos(a), Math.sin(a)); } for (let i = 0; i < OUT; i++) { const a = (i + .5) / OUT * TAU; put(.985 * Math.cos(a), .985 * Math.sin(a)); }
  for (let t = 0; t < 400000; t++) { const x = 2 * r() - 1, y = 2 * r() - 1; if (hyp(x, y) > .975 || near(x, y, inner * .86)) continue; put(x, y); }
  const T = delaunay(P), n = P.length / 2, pos = [], at = (x, y, o) => { const q = x * x + y * y, k = Math.sqrt(Math.max(0, 2 - q)), d = [x * k, y * k, s * (1 - q)], l = hyp(...d), e = d.map(v => v / l), R = shape(e, o); return [e, e.map(v => v * R)]; };
  const old = [], uv = []; for (let i = 0; i < n; i++) { const [d, p] = at(P[2 * i], P[2 * i + 1], 0), [, q] = at(P[2 * i], P[2 * i + 1], 1); pos.push(...p); old.push(...q); uv.push(...toUV(d)); }
  const idx = []; for (const [a, b, c] of T) if (s > 0) idx.push(a, b, c); else idx.push(a, c, b);
  // the true normal from the shape itself, so that the two halves meet without a seam
  const nrmOf = o => { const N = new Float32Array(3 * n), e = 2e-3, W = (d, o) => { const l = hyp(...d); d = d.map(v => v / l); const R = shape(d, o); return d.map(v => v * R); }; for (let i = 0; i < n; i++) { const [d] = at(P[2 * i], P[2 * i + 1], o), [a, b] = F.onb(d), q = (u, k) => W(d.map((v, j) => v + k * e * u[j]), o), A = F.sub(q(a, 1), q(a, -1)), B = F.sub(q(b, 1), q(b, -1)); let c = F.norm(F.cross(A, B)); if (F.dot(c, d) < 0) c = F.mul(c, -1); N.set(c, 3 * i); } return N; };
  const m = F.mesh(pos, idx, { uv, nrm: nrmOf(0) }), mo = F.mesh(old, idx, { nrm: nrmOf(1) }); m.patched = true; return { m, mo, n };
}
// ---- the picture
export function paintSkin() {
  const S = SKIN, r = rng(400), n1 = noise3(81), n2 = noise3(82), n3 = noise3(83), H = new Float32Array(S * S), T = new Float32Array(S * S).fill(.5), D = new Float32Array(S * S);   // D: how much vessel lies there
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const [a, b, c] = fromUV((x + .5) / S, (y + .5) / S, 1), k = y * S + x, w = .5 * fbm(n1, 5 * a, 5 * b, 5 * c, 2);
    // low swellings, fine unevenness that breaks the shine, a few pits
    const peel = fbm(n2, 15 * a + w, 15 * b, 15 * c, 3), fine = fbm(n3, 46 * a, 46 * b, 46 * c, 2), pit = smooth(.52, .75, n1(13 * a + 3, 13 * b, 13 * c)) * smooth(-.1, .4, n2(4 * a, 4 * b, 4 * c));
    H[k] = 10 * w + 5.2 * peel + .8 * fine - 9.0 * pit; T[k] = .50 + .11 * fbm(n1, 3 * a + 7, 3 * b, 3 * c, 4) + .03 * peel - .06 * pit;
  }
  // the puckered places: a fine star of folds drawn together towards a middle that lies low, pale where the scar shines through, a breath of red round it
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const d = fromUV((x + .5) / S, (y + .5) / S, 1), g = onEgg(d), P = d.map(v => v * g), k = y * S + x;
    for (const f of KEPT) { if (Math.abs(P[0] - f.c[0]) > 2.6 * f.r || Math.abs(P[1] - f.c[1]) > 2.6 * f.r) continue; const [q0, a] = from(f, P), q = q0 + .10 * fbm(n2, 30 * P[0], 30 * P[1], f.s, 2); if (q > 2.3) continue;
      const ph = f.n * a + f.s + 1.1 * n1(9 * P[0], 9 * P[1], f.s) + .8 * q, ridge = Math.pow(.5 + .5 * Math.cos(ph), 2.2), ray = smooth(.10, .35, q) * smooth(2.0, .9, q), on = smooth(1.30, .45, q), low = Math.exp(-7 * q * q);
      H[k] += f.r * 260 * (-.42 * ray * ridge - .55 * low + .16 * Math.exp(-((q - 1.05) ** 2) * 9)); T[k] = mix(T[k], .56 + .27 * f.pale - .24 * ridge * ray - .34 * low + .04 * fbm(n3, 40 * P[0], 40 * P[1], 3, 2), on * (.35 + .45 * f.pale)); T[k] -= .085 * smooth(.95, 1.25, q) * smooth(2.1, 1.3, q); }
  }
  // vessels: trees that come over the hilum and run out over the skin, dividing, thinner and thinner; some lie deep, some rise and go under
  const dab = (x, y, w, a, soft) => { const R = Math.ceil(w + soft + 1); for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const xi = Math.round(x) + i, yi = Math.round(y) + j; if (xi < 0 || yi < 0 || xi >= S || yi >= S) continue; const d = hyp(xi - x, yi - y), g = a * (1 - smooth(w - .5 * soft - .3, w + .5 * soft + .7, d)), k = yi * S + xi; if (g > D[k]) D[k] = g; } };
  const run = (x, y, a, w, dep, L, gen, aim = a) => {
    const w0 = w, ph = r() * 9; let turn = 0, left = L, rise = r() * 6;
    while (left-- > 0 && w > .35) {
      turn = .90 * turn + (r() - .5) * .13; a += turn * .5 + .040 * Math.sin(ph + left * .07) + .020 * Math.sin(aim - a); x += Math.cos(a) * 1.3; y += Math.sin(a) * 1.3; const u = (x / S - .5) * 2, v = (y / S - .5) * 2; if (hyp(u, v) > 1.02) return;
      rise += .02; const show = dep * (.55 + .45 * Math.sin(rise + ph) * (gen > 0 ? 1 : .4)), e = Math.min(1, left / 30); dab(x, y, w, show * (.35 + .65 * e), 1.6 + 5 * (1 - dep));
      w *= .9985 - .0012 * gen; if (r() < .020 + .010 * gen && gen < 4) { const sg = r() < .5 ? 1 : -1, q = .52 + .3 * r(); run(x, y, a + sg * (.45 + .6 * r()), w * q, dep * (.75 + .3 * r()), left * (.35 + .5 * r()), gen + 1, aim + sg * .7 * r()); w *= .93; }
    }
  };
  for (let i = 0; i < 15; i++) { const a = (.5 + (i - 7) * .055 + .03 * (r() - .5)) * Math.PI, q = R1 * 1.03; run(S * (.5 + .5 * q * Math.cos(a)), S * (.5 - .5 * q * Math.sin(a)), -(a + Math.PI) + (r() - .5) * .7, 1.6 + 2.0 * r(), i % 3 ? .60 + .3 * r() : 1, 330 + 420 * r(), 0); }
  for (let i = 0; i < 26; i++) { const a = r() * TAU, q = R1 * 1.03; if (Math.sin(a) > .5) continue; run(S * (.5 + .5 * q * Math.cos(a)), S * (.5 - .5 * q * Math.sin(a)), -(a + Math.PI) + (r() - .5) * 1.2, .9 + 1.1 * r(), .45 + .4 * r(), 130 + 260 * r(), 1); }
  // the finest net, barely there, in patches
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const [a, b, c] = fromUV((x + .5) / S, (y + .5) / S, 1), k = y * S + x, q = n1(6 * a, 6 * b, 6 * c + 2), web = Math.min(Math.abs(n2(21 * a + 1.2 * q, 21 * b, 21 * c)), 1.25 * Math.abs(n3(30 * a, 30 * b + 1.2 * q, 30 * c))), m = smooth(-.05, .5, fbm(n1, 3.2 * a + 4, 3.2 * b, 3.2 * c, 2));
    T[k] -= .24 * m * smooth(.050, .010, web); T[k] = mix(T[k], .06, .95 * D[k]); H[k] += 2.2 * smooth(.35, 1, D[k]);
  }
  const W = S, px = Buffer.alloc(3 * S * S), at = (x, y) => H[clamp(y, 0, S - 1) * W + clamp(x, 0, S - 1)], b8 = v => Math.max(0, Math.min(255, Math.round(v))), K = .030;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const i = 3 * (y * W + x); px[i] = b8(127.5 + 255 * K * (at(x + 1, y) - at(x - 1, y))); px[i + 1] = b8(127.5 - 255 * K * (at(x, y + 1) - at(x, y - 1))); px[i + 2] = b8(255 * clamp(T[y * W + x])); }
  return { w: S, h: S, px };
}
if (process.argv[1] && process.argv[1].endsWith('organ-skin.mjs')) {
  const n1 = noise3(91), n2 = noise3(92), C = { pearl: lin('#d9b09f'), rose: lin('#c27a6b'), blush: lin('#a4544b'), dome: lin('#9a6f6a'), domeL: lin('#cfa27c'), hil: lin('#a98a9a'), oldA: lin('#dccfbc'), oldB: lin('#c6b29c') };
  const out = {}, arr = {};
  for (const [name, s, d] of [['lid', 1, .0205], ['back', -1, .031]]) {
    const { m, mo, n } = half(s, d, s > 0 ? 6 : 8); F.light(m, { reach: .14, rays: 64, sun: KEY, spread: 14 }); F.light(mo, { reach: .10, rays: 64, sun: KEY, spread: 14 });
    F.paint(m, (p, N) => { const [x, y, z] = p, a = fbm(n1, 2.4 * x, 2.4 * y, 2.4 * z, 3), b = fbm(n2, 7 * x, 7 * y, 7 * z, 3); let c = mix3(C.pearl, C.rose, smooth(-.25, .55, a + .4 * b) * .75); c = mix3(c, C.blush, .55 * smooth(.12, .55, fbm(n2, 1.9 * x + 4, 1.9 * y, 1.9 * z, 3))); c = mix3(c, C.hil, .75 * smooth(.36, .54, y) * smooth(.75, .2, Math.abs(x))); const l = hyp(x, y, z); for (const [q, , w] of DOMES) { const e = Math.sqrt(2 * Math.max(0, 1 - (q[0] * x + q[1] * y + q[2] * z) / l)) / w * (1 + .25 * a); if (e < 1.4) c = mix3(mix3(c, C.dome, .60 * smooth(1.15, .35, e)), C.domeL, .45 * smooth(.45, .0, e)); } return { col: c, rough: .37 + .10 * b }; });
    const age = new Int8Array(4 * n), no = new Int16Array(2 * n), S8 = v => Math.max(-127, Math.min(127, Math.round(v / .16 * 127)));
    for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) age[4 * i + k] = S8(mo.pos[3 * i + k] - m.pos[3 * i + k]); age[4 * i + 3] = Math.round(127 * clamp(mo.ao[i])); no.set(oct([mo.nrm[3 * i], mo.nrm[3 * i + 1], mo.nrm[3 * i + 2]]), 2 * i); }
    m.thick = new Float32Array(n).fill(1); m.thickMax = 1; out[name] = m; arr[name + 'Age'] = age; arr[name + 'No'] = no; console.log(name, n, 'points');
  }
  // ---- the store: the resting follicles, in the outermost cortex only, uneven, in clusters. First those of the cut, in the order they stay (the last one goes last)
  const N = 9000, r = rng(909), cl = noise3(95), cl2 = noise3(96), pos = new Int16Array(3 * N), more = new Uint8Array(4 * N), L = [];
  while (L.length < N) {
    const dep = .0215 + .082 * r() ** 1.5 * (.5 + .9 * r()), a = r() * TAU, R = rimAt(a), x = Math.cos(a) * (R - dep), y = Math.sin(a) * (R - dep); if (Math.sin(a) > .80 || FEATS.some(f => hyp(x - f.x, y - f.y) < f.r * 1.12 + .004)) continue;
    const den = smooth(-.42, .30, fbm(cl, 3.4 * x, 3.4 * y, 1, 2)) * (.22 + .78 * smooth(-.25, .30, cl2(17 * x, 17 * y, 2))); if (r() > den) continue;
    L.push([[x, y, dish(x, y) + .0008], clamp(.5 + (rimAt(a, 1) - R) / .32), .50 + .80 * r() ** 1.6, r(), 1]);
  }
  for (let i = 0; i < N; i++) { const j = i + Math.floor(r() * (N - i)), t = L[i]; L[i] = L[j]; L[j] = t; }
  L.forEach(([p, sh, si, tone, out], i) => { for (let k = 0; k < 3; k++) pos[3 * i + k] = Math.round(p[k] * 32000); more.set([Math.round(255 * sh), Math.round(255 * si / 1.3), Math.round(255 * tone), out * 255], 4 * i); });
  arr.storeP = pos; arr.storeM = more;
  const pic = process.env.SKIN_PIC && fs.existsSync(process.env.SKIN_PIC) ? fs.readFileSync(process.env.SKIN_PIC) : jpg(paintSkin(), 84);
  if (process.env.SKIN_PIC && !fs.existsSync(process.env.SKIN_PIC)) fs.writeFileSync(process.env.SKIN_PIC, pic);
  write('organskin', { meshes: out, arrays: arr, images: { skin: pic } });
}
