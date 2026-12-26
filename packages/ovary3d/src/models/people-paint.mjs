// Sixty-four stained slices in one picture (8 by 8, each as tall as the cover glass it lies under), painted by rules: an ovary's cut face as such a slice
// shows it by eye. They differ as faces do: an almond, a crescent, a round one, one cut in half, two or three pieces, a torn edge; pale rose to violet; a
// darker rim where the follicles sit, clear hollows, white scars, a knot of vessels, cracks, a fold. They lie in order, as the ring's people do: the first
// is the youngest, the last the oldest, and each is drawn after the study's trends with age: follicles fewer (of the smallest, a fine line of dots under the
// edge, soon none), pale scars more, vessels fewer, the whole a little smaller and paler. Nobody's: no donor's slide was looked at for any of them. Which slide
// gets which, among those of about its age, is drawn by lot (sets/people.js). Run by hand, the result beside this file.
//   node packages/ovary3d/src/models/people-paint.mjs      (about a minute)
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import vm from 'node:vm';
import { F } from '../../../../tools/forms/models.mjs';
// how old the people of each sixty-fourth of the ring are (the study's 20 age groups, sets/data.js)
const AGE = (() => { const src = f => fs.readFileSync(new URL(f, import.meta.url), 'utf8').split('\nif (typeof module')[0], look = src('../../../ovary/src/sets/look.js'), ctx = vm.createContext({}); vm.runInContext(src('../../../ovary/src/sets/data.js') + '\n' + look.slice(0, look.indexOf('const OVARY_LOOK')) + '\n' + src('../sets/data.js') + '\nthis.G = OVARY3D_DATA.groups;', ctx); const A = []; for (const g of ctx.G) for (let i = 0; i < g.n; i++) A.push(g.from + (g.to - g.from) * (i + .5) / g.n); return Array.from({ length: 64 }, (_, k) => A[Math.min(A.length - 1, Math.floor((k + .5) / 64 * A.length))]); })();
const sat = x => (x < 0 ? 0 : x > 1 ? 1 : x), soft = (a, b, x) => { x = sat((x - a) / (b - a)); return x * x * (3 - 2 * x); }, mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), one = (a, b, t) => a + (b - a) * t;
const hash = (x, y, s) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1442695041) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); h = Math.imul(h ^ h >>> 16, 1911520717); return ((h ^ h >>> 15) >>> 0) / 4294967296; };
const vn = (x, y, s) => { const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, f = a * a * (3 - 2 * a), g = b * b * (3 - 2 * b), q = hash(i, j, s), r = hash(i + 1, j, s), t = hash(i, j + 1, s), w = hash(i + 1, j + 1, s); return q + (r - q) * f + (t - q) * g + (q - r - t + w) * f * g; };
const fbm = (x, y, s, n = 4) => { let v = 0, a = .5, k = 0; for (let i = 0; i < n; i++) { v += a * vn(x, y, s + 31 * i); k += a; a *= .5; x *= 2.03; y *= 2.03; } return v / k; };
const CW = 152, CH = 264, UP = 2, W = CW * UP, H = CH * UP, N = 8, ASP = CH / CW, px = new Uint8Array(4 * W * N * H * N);
// the stains: how one hand and one bath differ from the next. [the body, the rim, the soft middle]
const STAIN = [[[.95, .74, .80], [.80, .52, .70], [.98, .86, .88]], [[.92, .60, .74], [.70, .38, .64], [.97, .76, .83]], [[.86, .48, .66], [.60, .28, .58], [.94, .66, .77]], [[.76, .50, .74], [.50, .30, .64], [.88, .70, .84]], [[.66, .46, .76], [.42, .28, .62], [.82, .68, .86]], [[.95, .72, .72], [.82, .48, .58], [.98, .84, .81]], [[.82, .40, .62], [.52, .22, .54], [.90, .56, .72]]];
const KIND = 'almond almond crescent half two round almond torn crescent half three long round torn almond two'.split(' ');
for (let k = 0; k < N * N; k++) {
  const r = F.rng(9100 + 53 * k), R = (a, b) => a + (b - a) * r(), old = sat((AGE[k] - 20) / 50), few = (1 - old) ** 1.5, SZ = 1 - .16 * old, kind = KIND[(k * 7 + 3) % 16], P = [];   // P: its pieces. x, y (in half widths of the cover glass), ax, ay, turn, how pointed, bend, the cut [nx, ny, c], where it is torn
  const piece = (x, y, ax, ay, turn, o = {}) => P.push(Object.assign({ x, y, ax, ay, c: Math.cos(turn), s: Math.sin(turn), pt: 2, bend: 0, cut: null, tear: null, ph: R(0, 6.28), lob: R(.02, .07), notch: r() < .45 ? [R(-.5, .5) + (r() < .5 ? 0 : Math.PI), R(.08, .24), R(.25, .5)] : null }, o));
  if (kind === 'almond') piece(R(-.05, .05), R(-.1, .1), R(.70, .90), R(1.32, 1.58), R(-.18, .18), { pt: R(1.35, 1.75) });
  else if (kind === 'crescent') { const b = R(.35, .62) * (r() < .5 ? -1 : 1); piece(-.10 * Math.sign(b), 0, R(.52, .68), R(1.35, 1.55), R(-.10, .10), { pt: R(1.5, 2.1), bend: b }); }
  else if (kind === 'half') { const a = R(-.5, .5) + (r() < .5 ? 0 : Math.PI); const c = R(.1, .4); piece(.5 * (1 - c) * 1.05 * Math.cos(a), 0, R(1.0, 1.12), R(1.20, 1.50), R(-.12, .12), { cut: [Math.cos(a), Math.sin(a), c], notch: null }); }
  else if (kind === 'two') { const y = R(.62, .74), t = R(-.7, .7); piece(R(-.16, .16), -y, R(.60, .84), R(.56, .72), t, { pt: R(1.3, 2.2) }); piece(R(-.2, .2), y + R(-.04, .1), R(.44, .80), R(.46, .66), t + R(-.8, .8), { pt: R(1.4, 2.2), cut: r() < .5 ? [0, r() < .5 ? 1 : -1, R(.2, .5)] : null }); }
  else if (kind === 'three') { piece(R(-.2, .1), -.98, R(.55, .74), R(.42, .54), R(-.6, .6)); piece(R(-.1, .25), R(-.08, .08), R(.50, .72), R(.34, .44), R(-.5, .5), { pt: 1.5 }); piece(R(-.2, .2), R(.92, 1.02), R(.42, .70), R(.34, .50), R(-.6, .6)); }
  else if (kind === 'round') piece(R(-.06, .06), R(-.3, .3), R(.78, .92), R(.86, 1.08), R(-.5, .5), { pt: R(1.9, 2.4) });
  else if (kind === 'long') piece(R(-.05, .05), 0, R(.44, .58), R(1.42, 1.58), R(-.12, .12), { pt: R(2, 2.6), bend: R(-.2, .2) });
  else piece(R(-.05, .05), R(-.1, .1), R(.80, .94), R(1.25, 1.52), R(-.2, .2), { pt: R(1.6, 2.2), tear: [R(0, 6.28), R(.5, 1.1), R(.22, .42)] });
  const st = STAIN[(k * 5 + 1) % 7], st2 = STAIN[Math.floor(r() * 7)], blend = R(0, .45), pal = [0, 1, 2].map(i => mix(mix(st[i], st2[i], blend), [[.90, .76, .79], [.74, .55, .66], [.95, .86, .87]][i], .42 * old)), dark = R(.86, 1.06), rimW = R(.10, .34), rimK = R(.55, 1) * (1 - .55 * old), big = P[0], within = (p, a, d) => { const u = d * Math.cos(a) * p.ax * .92, v = d * Math.sin(a) * p.ay * .92; const w = u - p.bend * ((v / p.ay) ** 2 - .35); return [p.x + w * p.c - v * p.s, p.y + w * p.s + v * p.c]; };
  const hollows = [], scars = [], bodies = [], ves = [], cracks = [];
  { const n = Math.floor(8.5 * few + R(0, 1.5) * (1 - old) + (r() < .25 * (1 - old) ? 1 : 0)), a0 = R(0, 6.28), big3 = few > .3 ? 1 + (r() < .5) : r() < .5 * (1 - old) ? 1 : 0; for (let i = 0; i < n; i++) { const p = P[Math.floor(r() * P.length)], q = within(p, a0 + i * R(.6, 1.3), R(.55, .84)); hollows.push([...q, i < big3 ? R(.17, .27) : R(.045, .11), R(.75, 1.3), R(0, 3.1)]); } }
  { const n = Math.floor(.3 + 7.2 * old ** 1.15 + R(-.3, 1.4)); for (let i = 0; i < n; i++) scars.push([...within(P[Math.floor(r() * P.length)], i * 2.4 + R(-.5, .5), i % 3 ? R(.35, .74) : R(.0, .35)), R(.11, .17) + (r() < .35 ? .07 : 0), R(0, 6.28), R(.82, 1)]); }
  if (r() < .42 * few + .10 * (AGE[k] < 50)) bodies.push([...within(big, R(0, 6.28), R(.3, .55)), R(.24, .34), R(0, 6.28)]);
  { const q = within(big, big.notch ? big.notch[0] : R(0, 6.28), R(.15, .5)); for (let i = 0; i < 16 - 8 * old; i++) ves.push([q[0] + R(-.24, .24), q[1] + R(-.34, .34), R(.014, .040)]); }
  for (let i = Math.floor(R(0, 4)); i--;) cracks.push([...within(P[Math.floor(r() * P.length)], R(0, 6.28), R(0, .6)), R(0, 3.14), R(.12, .42), R(.010, .026)]);
  const fold = r() < .3 ? [R(-.4, .4), R(0, 3.14)] : null;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const X = (2 * (x + .5) / W - 1) * 1.03 / SZ, Y = (2 * (y + .5) / H - 1) * ASP * 1.03 / SZ, o = 4 * ((Math.floor(k / N) * H + y) * W * N + (k % N) * W + x); let d = 9, dc = 0, best = P[0], ang = 0;
    for (const p of P) {
      const u0 = X - p.x, v0 = Y - p.y, v = -u0 * p.s + v0 * p.c, u = u0 * p.c + v0 * p.s + p.bend * ((v / p.ay) ** 2 - .35), a = Math.atan2(v / p.ay, u / p.ax); let e = Math.pow(Math.pow(Math.abs(u / p.ax), p.pt) + Math.pow(Math.abs(v / p.ay), 2), 1 / ((p.pt + 2) / 2));
      let w = 1 + p.lob * Math.sin(2 * a + p.ph) + p.lob * .6 * Math.sin(3 * a + 2 * p.ph) + .09 * (fbm(X * 2.4 + 9 * k, Y * 2.4, 3, 3) - .5) + .045 * (vn(X * 11 + 50 * k, Y * 11, 4) - .5) + .012 * (vn(X * 30 + 50 * k, Y * 30, 5) - .5);
      if (p.notch) { const q = Math.atan2(Math.sin(a - p.notch[0]), Math.cos(a - p.notch[0])) / p.notch[2]; w -= p.notch[1] * Math.exp(-q * q); }
      if (p.tear) { const q = Math.atan2(Math.sin(a - p.tear[0]), Math.cos(a - p.tear[0])) / p.tear[1], g = Math.exp(-q * q * q * q); w -= p.tear[2] * g * (.25 + 1.3 * Math.abs(fbm(X * 5 + 7 * k, Y * 5, 6, 4) - .5) * 2 + .4 * vn(X * 11, Y * 11 + k, 7)); }
      e /= w; let c = 0; if (p.cut) { const q = (u / p.ax) * p.cut[0] + (v / p.ay) * p.cut[1] - p.cut[2] + .035 * (vn(X * 8 + k, Y * 8, 8) - .5) + .02 * (vn(X * 30, Y * 30 + k, 9) - .5); c = 1 + q * 1.4; }
      if (Math.max(e, c) < Math.max(d, dc)) { d = e; dc = c; best = p; ang = a; }
    }
    const edge = Math.max(d, dc), near = Math.min(1, 1.5 * Math.min(best.ax, best.ay)); let A = 1 - soft(1 - .020 / near, 1, edge); if (A <= 0) { px[o] = 255 * pal[0][0]; px[o + 1] = 255 * pal[0][1]; px[o + 2] = 255 * pal[0][2]; continue; }
    const f1 = fbm(X * 3.2 + 3 * k, Y * 3.2, 11), f2 = fbm(X * 9 + 2 * f1, Y * 9 + 3 * k, 12), th = 7 * f1 + k, fib = vn((X * Math.cos(th) + Y * Math.sin(th)) * 46, (Y * Math.cos(th) - X * Math.sin(th)) * 7, 13), rim = soft(1 - rimW * (1 + .8 * (f2 - .5)), 1 - rimW * .25, d) * (.75 + .5 * vn(ang * 6 + 9 * k, 1, 14)) * rimK;
    let q = mix(pal[0], pal[1], .30 * soft(.42, .72, f2) + .22 * fib); q = mix(q, pal[2], .75 * (1 - soft(.10, .62, d)) * (.5 + f1 * .7)); q = mix(q, pal[1], sat(rim)); q = q.map(e => e * dark);
    { const cell = 13, gx = Math.floor(X * cell), gy = Math.floor(Y * cell); if (d > .74 && d < .97) for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const h = hash(gx + a, gy + b, 900 + k); if (h > .85 * few) continue; const D = Math.hypot(X * cell - gx - a - .2 - .6 * hash(gx + a, gy + b, 901 + k), Y * cell - gy - b - .2 - .6 * hash(gx + a, gy + b, 902 + k)); q = mix(q, [.98, .90, .93], .9 * (1 - soft(.16, .24, D))); q = mix(q, mix(pal[1], [.36, .16, .46], .75), .95 * (soft(.17, .23, D) - soft(.28, .36, D))); } }
    for (const [hx, hy, hr, ph, e] of bodies) { const a = Math.atan2(Y - hy, X - hx), n5 = fbm(X * 6 + ph, Y * 6 + k, 16, 3), D = Math.hypot((X - hx) * 1.25, Y - hy) / (hr * (.72 + .56 * n5)), fo = soft(.08, .0, Math.abs(fbm(X * 9 + ph, Y * 9 + k, 17, 2) - .5)); q = mix(q, mix(mix(pal[0], [.92, .74, .66], .7), mix(pal[1], [.80, .52, .54], .5), fo * .8), .8 * (1 - soft(.90, 1.05, D)) * soft(.16, .36, D)); q = mix(q, pal[2], .8 * (1 - soft(.16, .36, D))); }
    for (const [hx, hy, hr, ph, e] of scars) { const a = Math.atan2(Y - hy, X - hx), D = Math.hypot(X - hx, Y - hy) / (hr * (1 + .16 * Math.sin(3 * a + ph) + .11 * Math.sin(5 * a + 2 * ph) + .06 * Math.sin(9 * a))); q = mix(q, mix([1, .965, .93], pal[2], .16 * f2), e * (1 - soft(.84, 1.02, D))); q = mix(q, pal[1], .30 * (soft(.94, 1.04, D) - soft(1.06, 1.25, D))); }
    for (const [hx, hy, hr] of ves) { const D = Math.hypot(X - hx, Y - hy) / hr; if (D > 1.5) continue; q = mix(q, [.80, .28, .40], .75 * (soft(.45, .7, D) - soft(1.0, 1.4, D))); if (D < .55) A *= .4 + .6 * soft(.35, .55, D); }
    for (const [hx, hy, hr, e, t] of hollows) { const c = Math.cos(t), s = Math.sin(t), U = ((X - hx) * c + (Y - hy) * s) * e, V = (Y - hy) * c - (X - hx) * s, D = Math.hypot(U, V) / (hr * (1 + .14 * (fbm(X * 7, Y * 7 + k, 15, 2) - .5))), w = .045 / Math.max(hr, .045); if (D > 1.6) continue; q = mix(q, mix(pal[1], [.40, .22, .56], .6), .9 * (soft(1 - .9 * w, 1 - .5 * w, D) - soft(1.0, 1 + .5 * w + .06, D))); if (D < 1 - .4 * w) A *= .06 + .94 * soft(1 - 1.0 * w, 1 - .6 * w, D); }
    for (const [hx, hy, t, L, w] of cracks) { const U = (X - hx) * Math.cos(t) + (Y - hy) * Math.sin(t), V = (Y - hy) * Math.cos(t) - (X - hx) * Math.sin(t) + .06 * Math.sin(U * 9 + k), g = w * (1 - (U / L) ** 2); if (g > 0) A *= soft(g * .6, g, Math.abs(V)) * .92 + .08; }
    if (fold) { const D = Math.abs(X * Math.cos(fold[1]) + Y * Math.sin(fold[1]) - fold[0] - .05 * Math.sin(Y * 7 + k)); q = mix(q, pal[1].map(e => e * .72), .6 * (1 - soft(.008, .030, D))); }
    for (let i = 0; i < 3; i++) px[o + i] = 255 * sat(q[i]); px[o + 3] = 255 * sat(A * (.86 + .14 * f2));
  }
}
const out = new URL('./people-tissue.webp', import.meta.url).pathname; execFileSync('convert', ['-size', `${W * N}x${H * N}`, '-depth', '8', 'rgba:-', '-resize', `${CW * N}x${CH * N}!`, '-define', 'webp:method=6', '-define', 'webp:alpha-quality=75', '-quality', '66', out], { input: Buffer.from(px), maxBuffer: 1 << 29 }); console.log('people-tissue.webp', (fs.statSync(out).size / 1024).toFixed(0) + ' kB');
