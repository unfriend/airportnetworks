// Sixty-four small slices of stained tissue in one picture (8 by 8), painted by rules: each an ovary's cut face as such a slice shows it by eye, an oval
// or a bean, violet at its rim, paler inside, a few round spaces, a soft scar, a fold or a tear. Nobody's: no donor's slide was looked at for any of
// them. Every one is used at most once each way round (sets/people.js), so no two on show are the same. Run by hand, the result beside this file.
//   node packages/ovary3d/src/models/people-paint.mjs
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { F } from './lib.mjs';
const sat = x => (x < 0 ? 0 : x > 1 ? 1 : x), soft = (a, b, x) => { x = sat((x - a) / (b - a)); return x * x * (3 - 2 * x); }, mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const hash = (x, y, s) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1442695041) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); h = Math.imul(h ^ h >>> 16, 1911520717); return ((h ^ h >>> 15) >>> 0) / 4294967296; };
const vn = (x, y, s) => { const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, f = a * a * (3 - 2 * a), g = b * b * (3 - 2 * b), q = hash(i, j, s), r = hash(i + 1, j, s), t = hash(i, j + 1, s), w = hash(i + 1, j + 1, s); return q + (r - q) * f + (t - q) * g + (q - r - t + w) * f * g; };
const fbm = (x, y, s, n = 4) => { let v = 0, a = .5, k = 0; for (let i = 0; i < n; i++) { v += a * vn(x, y, s + 31 * i); k += a; a *= .5; x *= 2.03; y *= 2.03; } return v / k; };
const W = 144, H = 176, N = 8, px = new Uint8Array(4 * W * N * H * N);
for (let k = 0; k < N * N; k++) {
  const r = F.rng(4000 + 37 * k), R = (a, b) => a + (b - a) * r(), ax = R(.60, .82), ay = R(.66, .86), turn = R(-.5, .5), bean = r() < .5 ? R(.08, .26) : 0, ph = R(0, 6.28), lobes = R(.03, .08), pale = R(0, 1), warm = R(-1, 1), c = Math.cos(turn), s = Math.sin(turn);
  const holes = Array.from({ length: Math.floor(R(1, 7)) }, (_, i) => { const a = R(0, 6.28), d = R(.45, .80); return [d * Math.cos(a) * ax, d * Math.sin(a) * ay, R(.022, i || r() < .5 ? .045 : .13), R(.7, 1.3)]; }), scars = Array.from({ length: Math.floor(R(0, 4)) }, () => { const a = R(0, 6.28), d = R(.2, .7); return [d * Math.cos(a) * ax, d * Math.sin(a) * ay, R(.07, .16), r()]; });
  const vessels = Array.from({ length: 9 }, () => [R(-.32, .32) * ax, R(-.32, .32) * ay, R(.012, .035)]), fold = r() < .35 ? [R(-.4, .4), R(0, 3.14)] : null, tear = r() < .3 ? [R(-.5, .5), R(0, 3.14), R(.012, .03)] : null;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const u0 = (2 * (x + .5) / W - 1) * 1.08, v0 = (2 * (y + .5) / H - 1) * 1.08, u = u0 * c + v0 * s, v = -u0 * s + v0 * c, a = Math.atan2(v / ay, u / ax);
    const wob = 1 + lobes * Math.sin(2 * a + ph) + lobes * .6 * Math.sin(3 * a + 2 * ph) + .10 * (fbm(Math.cos(a) * 2 + 9 * k, Math.sin(a) * 2, 3, 3) - .5) + .035 * (vn(a * 16 + 50, k, 4) - .5) - bean * Math.exp(-(((a - 1.1) / .55) ** 2)), d = Math.hypot(u / ax, v / ay) / wob;
    let A = 1 - soft(.955, 1.0, d); const o = 4 * ((Math.floor(k / N) * H + y) * W * N + (k % N) * W + x); if (A <= 0) { px[o] = 222; px[o + 1] = 170; px[o + 2] = 196; continue; }
    const f1 = fbm(u * 5 + 3 * k, v * 5, 11), f2 = fbm(u * 13 + 1.6 * f1, v * 13 + 3 * k, 12), st = vn((u * Math.cos(6 * f1) + v * Math.sin(6 * f1)) * 34, k, 13), rim = soft(.60, .97, d);
    let q = mix([.93, .66 + .06 * pale, .76], [.80, .47, .68], .55 * f1 + .35 * st); q = mix(q, [.62, .36, .66], rim * (.45 + .35 * f2)); q = mix(q, [.95, .74, .80], (1 - soft(.15, .5, d)) * .5); q = mix(q, [.55, .30, .60], soft(.62, .85, f2) * .35); q[0] += .03 * warm; q[2] -= .03 * warm;
    for (const [hx, hy, hr, e] of scars) { const D = Math.hypot(u - hx, v - hy) / (hr * (1 + .5 * (f1 - .5))); q = mix(q, [.96, .80, .85], .75 * (1 - soft(.8, 1.05, D))); }
    for (const [hx, hy, hr] of vessels) { const D = Math.hypot(u - hx, v - hy) / hr; q = mix(q, [.80, .32, .46], .8 * (soft(.45, .7, D) - soft(.95, 1.3, D))); if (D < .55) A *= .35 + .65 * soft(.35, .55, D); }
    for (const [hx, hy, hr, e] of holes) { const D = Math.hypot((u - hx) * e, v - hy) / hr; q = mix(q, [.50, .27, .62], .8 * (soft(.70, .84, D) - soft(1.02, 1.2, D))); if (D < .84) A *= .12 + .88 * soft(.66, .80, D); }
    if (fold) { const D = Math.abs(u * Math.cos(fold[1]) + v * Math.sin(fold[1]) - fold[0] - .05 * Math.sin(v * 9 + k)); q = mix(q, [.55, .28, .56], .55 * (1 - soft(.006, .022, D))); }
    if (tear) { const D = Math.abs(u * Math.cos(tear[1]) + v * Math.sin(tear[1]) - tear[0] - .06 * Math.sin(u * 7 + k)), w = tear[2] * soft(.5, 1, d + .3 * f1); if (w > 0) A *= soft(w * .6, w, D); }
    for (let i = 0; i < 3; i++) px[o + i] = 255 * sat(q[i]); px[o + 3] = 255 * sat(A * (.80 + .20 * f2));
  }
}
const out = new URL('./people-tissue.webp', import.meta.url).pathname; execFileSync('convert', ['-size', `${W * N}x${H * N}`, '-depth', '8', 'rgba:-', '-define', 'webp:method=6', '-define', 'webp:alpha-quality=80', '-quality', '70', out], { input: Buffer.from(px), maxBuffer: 1 << 28 }); console.log('people-tissue.webp', (fs.statSync(out).size / 1024).toFixed(0) + ' kB');
