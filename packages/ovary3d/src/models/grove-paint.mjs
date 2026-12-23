// Two pictures for the forest that votes, painted here once (run by hand, the results beside this file): the moss it stands on, and a stand-in
// for one square of the stained page (a follicle in its tissue, drawn, no donor's slide).
//   node packages/<key>/src/models/grove-paint.mjs [moss] [square] [tissue]
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { F } from './lib.mjs';
const { rng } = F, here = f => new URL('./' + f, import.meta.url).pathname, want = process.argv.slice(2), all = !want.length;
const sat = x => (x < 0 ? 0 : x > 1 ? 1 : x), soft = x => { x = sat(x); return x * x * (3 - 2 * x); }, mix = (a, b, t) => a + (b - a) * t;
export function save(name, w, h, px, q = 84, ch = 3, to = 0) { const raw = Buffer.from(px), f = here(name); execFileSync('convert', ['-size', `${w}x${h}`, '-depth', '8', (ch === 4 ? 'rgba' : 'rgb') + ':-', ...(to ? ['-virtual-pixel', 'tile', '-resize', to + 'x'] : []), '-define', 'webp:method=6', '-quality', String(q), f], { input: raw, maxBuffer: 1 << 28 }); console.log(name, w + 'x' + h, (fs.statSync(f).size / 1024).toFixed(0) + ' kB'); }
export const hash = (x, y, s) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1442695041) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); h = Math.imul(h ^ h >>> 16, 1911520717); return ((h ^ h >>> 15) >>> 0) / 4294967296; };
export const vn = (x, y, p, s) => { const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, f = a * a * (3 - 2 * a), g = b * b * (3 - 2 * b), m = v => ((v % p) + p) % p, q = hash(m(i), m(j), s), r = hash(m(i + 1), m(j), s), t = hash(m(i), m(j + 1), s), w = hash(m(i + 1), m(j + 1), s); return q + (r - q) * f + (t - q) * g + (q - r - t + w) * f * g; };
export const fbm = (x, y, p, s, n = 4) => { let v = 0, a = .5, k = 0; for (let i = 0; i < n; i++) { v += a * vn(x * p, y * p, p, s + 31 * i); k += a; a *= .5; p *= 2; } return v / k; };

// ---------------------------------------------------------------- moss, 1.4 m a side, repeating: cushions, and on them many thousand small shoots, each a star of leaflets seen from above
if (all || want.includes('moss')) {
  const N = 768, H = new Float32Array(N * N), C = new Float32Array(N * N * 3), base = new Float32Array(N * N), r = rng(3), pts = []; for (let i = 0; i < 46; i++) pts.push([r(), r(), .07 + .09 * r()]);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = x / N + .03 * (fbm(x / N, y / N, 5, 7) - .5), v = y / N + .03 * (fbm(x / N, y / N, 5, 9) - .5); let h = 0; for (const [a, b, q] of pts) { let dx = Math.abs(u - a), dy = Math.abs(v - b); dx = Math.min(dx, 1 - dx); dy = Math.min(dy, 1 - dy); const d = 1 - (dx * dx + dy * dy) / (q * q); if (d > 0) h = Math.max(h, Math.sqrt(d) * q * 7); } base[y * N + x] = .75 * h + .45 * fbm(u, v, 6, 21); H[y * N + x] = -1; }
  const S = []; for (let i = 0; i < 34000; i++) { const x = r() * N, y = r() * N, b = base[(y | 0) * N + (x | 0)]; S.push([x, y, b + .30 * r(), r(), r()]); } S.sort((a, b) => a[2] - b[2]);
  for (const [x, y, h, a, b] of S) {
    const n = 6 + Math.floor(b * 3), L = 4.6 + 4.6 * a, tx = (hash(x | 0, y | 0, 5) - .5) * .7, ty = (hash(x | 0, y | 0, 6) - .5) * .7, hue = fbm(x / N, y / N, 4, 77, 2) + .3 * (a - .5), R = Math.ceil(L) + 1, fx = x - (x | 0), fy = y - (y | 0);
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
      const jx = i - fx, jy = j - fy, d = Math.hypot(jx, jy); if (d > L) continue; const an = Math.atan2(jy, jx) * n / (2 * Math.PI) + a * 7, f = Math.abs(an - Math.round(an)) * 2, w = .85 * (1 - d / L) + .12; if (f > w && d > 1.3) continue;
      const o = (((y + j | 0) % N + N) % N) * N + (((x + i | 0) % N + N) % N), z = h + .10 * (1 - d / L) + .05 * (1 - f / w); if (z < H[o]) continue; H[o] = z;
      const lit = .45 + .55 * (1 - d / L) + .35 * (i * tx + j * ty) / L + .25 * (f / w - .5) * (i > 0 ? 1 : -1), k = soft(h * .55 + .34) * lit * (.72 + .5 * b), g = sat(hue); C[3 * o] = k * mix(.34, .70, g); C[3 * o + 1] = k * mix(.56, .84, g); C[3 * o + 2] = k * mix(.30, .24, g);
    } }
  for (let i = 0; i < N * N; i++) if (H[i] < 0) { C[3 * i] = .10; C[3 * i + 1] = .15; C[3 * i + 2] = .08; }
  const px = new Uint8Array(N * N * 3); for (let i = 0; i < N * N * 3; i++) px[i] = 255 * Math.sqrt(sat(C[i] * .9 + .012)); save('grove-moss.webp', N, N, px, 66);
}
// ---------------------------------------------------------------- one square of the page: a growing follicle in streaming tissue, stained
if (all || want.includes('square')) {
  const N = 512, px = new Uint8Array(N * N * 3), r = rng(8), c0 = [.54, .47], R = .235, nuc = [];
  const wob = a => 1 + .05 * Math.sin(2 * a + .7) + .03 * Math.sin(3 * a + 2) + .015 * Math.sin(5 * a), dist = (x, y) => { const dx = x - c0[0], dy = (y - c0[1]) * 1.07, a = Math.atan2(dy, dx); return [Math.hypot(dx, dy) / (R * wob(a)), a]; };
  const flow = (x, y) => { const [d, a] = dist(x, y), far = 2.2 * fbm(x, y, 3, 5, 3) + .6, k = soft((d - 1) / 1.1), t = a + Math.PI / 2; let q = far - t; q -= Math.PI * Math.round(q / Math.PI); return t + q * k; };
  // nuclei: long ones that stream in the tissue and lie round the follicle, round ones packed in its wall
  const put = (x, y, a, l, w, k, h) => nuc.push([x, y, Math.cos(a), Math.sin(a), l, w, k, h]);
  const far = (x, y, m) => nuc.every(n => Math.hypot(n[0] - x, n[1] - y) > m);
  for (let i = 0; i < 30000 && nuc.length < 760; i++) { const x = r() * 1.04 - .02, y = r() * 1.04 - .02, [d] = dist(x, y); if (d < 1.03) continue; const m = d < 1.45 ? .017 : .0215; if (far(x, y, m * (.8 + .5 * r()))) put(x, y, flow(x, y) + (r() - .5) * .5, .0125 + .008 * r(), .0032 + .0022 * r(), .62 + .38 * r(), r()); }
  const g0 = nuc.length; for (let i = 0; i < 60000 && nuc.length < g0 + 330; i++) { const a = r() * 6.283, d = Math.sqrt(mix(.52 * .52, .985, r())), q = R * wob(a) * d, x = c0[0] + q * Math.cos(a), y = c0[1] + q * Math.sin(a) / 1.07; if (nuc.slice(g0).every(n => Math.hypot(n[0] - x, n[1] - y) > .0132)) put(x, y, a + (r() - .5) * .8, .0068 + .002 * r(), .0052 + .0012 * r(), .75 + .25 * r(), r()); }
  const egg = [c0[0] - .012, c0[1] + .008], cell = Array.from({ length: 32 }, () => Array.from({ length: 32 }, () => [])); nuc.forEach((n, i) => { for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) { const X = Math.floor(n[0] * 32) + k, Y = Math.floor(n[1] * 32) + j; if (X >= 0 && Y >= 0 && X < 32 && Y < 32) cell[Y][X].push(i); } });
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const u = (x + .5) / N, v = (y + .5) / N, [d, a] = dist(u, v), fl = flow(u, v), cf = Math.cos(fl), sf = Math.sin(fl), al = u * cf + v * sf, ac = -u * sf + v * cf;
    const fib = .6 * vn(al * 7, ac * 90, 4096, 3) + .4 * vn(al * 15, ac * 190, 4096, 4), blot = fbm(u, v, 5, 11, 3), fine = fbm(u, v, 40, 12, 2);
    let c = [mix(.93, .84, fib), mix(.70, .52, fib), mix(.80, .70, fib)]; { const w = soft((fib - .66) / .12) * .5; c = c.map((e, i) => mix(e, [.985, .95, .965][i], w)); } c = c.map((e, i) => e * mix(.96, 1.05, blot) + [0, .02, .02][i] * (fine - .5));
    if (d < 1.03) { const w = soft((1.03 - d) / .025), g = [.80 + .06 * fine, .60 + .10 * fine, .76 + .05 * fine]; c = c.map((e, i) => mix(e, g[i], w)); const q = Math.abs(d - 1.03) / .012; if (q < 1) c = c.map((e, i) => mix(e, [.86, .42, .62][i], .6 * (1 - q))); }
    { const e = Math.hypot(u - egg[0], v - egg[1]) / .098, sh = 1 + .03 * Math.sin(4 * a + 1), q = e / sh; if (q < 1.17) { const z = soft((1.17 - q) / .03), zona = [.95, .55, .74]; c = c.map((o, i) => mix(o, zona[i], z)); } if (q < 1.0) { const z = soft((1 - q) / .03), oo = [.93 - .04 * fine, .74 + .06 * fine - .05 * fbm(u, v, 24, 5, 2), .80]; c = c.map((o, i) => mix(o, oo[i], z)); } const n = Math.hypot(u - egg[0] + .018, v - egg[1] - .010) / .036; if (n < 1) { const z = soft((1 - n) / .12), ch = fbm(u, v, 60, 8, 2); c = c.map((o, i) => mix(o, [.80, .70, .86][i] * mix(.9, 1.06, ch), .85 * z)); const nl = Math.hypot(u - egg[0] + .026, v - egg[1] - .004) / .0085; if (nl < 1) c = c.map((o, i) => mix(o, [.42, .20, .52][i], soft((1 - nl) / .3))); } }
    for (const i of cell[Math.min(31, Math.floor(v * 32))][Math.min(31, Math.floor(u * 32))]) { const n = nuc[i], dx = u - n[0], dy = v - n[1], p = (dx * n[2] + dy * n[3]) / n[4], q = (-dx * n[3] + dy * n[2]) / n[5], e = Math.sqrt(p * p + q * q * (1 + .3 * Math.max(-1.2, p))); if (e < 1.15 && Math.hypot(n[0] - egg[0], n[1] - egg[1]) > .118) { const w = soft((1.08 - e) / .22) * n[6], ch = fbm(u, v, 110, 40 + (i & 7), 2), t = [mix(.30, .46, ch), mix(.20, .33, ch), mix(.52, .66, ch)], rim = soft((e - .62) / .3) * .18; c = c.map((o, k) => mix(o, t[k] - rim * .6, w * .93)); } }
    for (let k = 0; k < 3; k++) px[3 * (y * N + x) + k] = 255 * sat(c[k]);
  }
  save('grove-square.webp', N, N, px, 88);
}
