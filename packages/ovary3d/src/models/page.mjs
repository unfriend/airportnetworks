// The page (sets/page.js; its young picture is the bench's slice too), a stand-in: two sections of ovary painted by rules, a younger and an older one, nobody's
// slide: stroma with its streaming nuclei, follicles, scars, vessels, macrophages, a cyst. And the same things as numbers and as solid bodies.
//   node packages/ovary3d/src/models/page.mjs [--w 1536]      (about 20 s; it makes its WebP in a headless browser: go through a lock)
// Pictures (sRGB; black: no tissue): young, old; paintY, paintO: each thing filled with its kind's color, black elsewhere.
// Arrays: things: [x, y, r, kind, page, chance] each; kind 0 vessel, 1 macrophage, 2 corpus albicans, 3 follicle, 4 cyst; page 0 young, 1 old.
//   votes: for each of the NX x NY squares of each page the kind it is given, 255 none, 254 no tissue there. Units: 2.2 x 1.4, x right, y up.
import path from 'node:path';
import { F, write, finish } from './lib.mjs';
import { webps } from '../../../../tools/forms/maps.mjs';
const L = F.lin, TAU = F.TAU, W = +(process.argv[process.argv.indexOf('--w') + 1] || 0) || 1536, H = Math.round(W * 1.4 / 2.2), SX = 2.2, SY = 1.4, NX = 22, NY = 14, px = W / SX;
const COL = ['#d9574a', '#5fb7a6', '#efe6d2', '#f0b44c', '#8fb4dc'].map(L);   // (sets/data.js: the kinds' colors)
const sm = F.smooth, mix = F.mix, cl = F.clamp;
function page(no, seed, want) {
  const R = F.rng(seed), N = F.noise3(seed + 1), N2 = F.noise3(seed + 2), things = [], buf = new Float32Array(W * H * 3), paint = new Float32Array(W * H * 3), kindAt = new Uint8Array(W * H).fill(255), depth = new Float32Array(W * H);
  // the outline: a long oval with a flat foot; e < 1 inside
  const edge = (x, y) => Math.pow(Math.pow(Math.abs(x) / 1.06, 2.6) + Math.pow(Math.abs(y + .01) / .665, 2.6), 1 / 2.6) + .035 * F.fbm(N, x * 2.2, y * 2.2, 3, 3);
  const free = (x, y, r, g) => things.every(t => Math.hypot(t[0] - x, t[1] - y) > t[2] + r + g);
  for (const [kind, n, r0, r1, lo, hi, gap] of want) for (let k = 0, m = 0; k < 40000 && m < n; k++) { const x = (R() - .5) * SX, y = (R() - .5) * SY, r = r0 + (r1 - r0) * R() * R(), e = edge(x, y); if (e + r * 1.1 > hi || e < lo || !free(x, y, r, gap)) continue; things.push([x, y, r, kind, no, R()]); m++; }
  const out = (t, x, y) => { const a = Math.atan2(y - t[1], x - t[0]); return Math.hypot(x - t[0], y - t[1]) / (t[2] * (1 + .10 * F.fbm(N, Math.cos(a) * 1.2 + 9 * t[5], Math.sin(a) * 1.2, t[5] * 30, 2) * (t[3] === 2 ? 2.4 : 1))); };
  const flow = (x, y) => { const a = 2.6 * F.fbm(N, x * 1.5, y * 1.5, 8, 2) + 3; return a * 1.7; };
  // the ground: pink fibers along the flow
  const PINK = L('#e9a9bd'), PALE = L('#f6d8df'), DEEP = L('#c97799'), WHITE = L('#f9eef0'), SCAR = L('#f3cfd6'), WALL = L('#dd8fa3'), BLOOD = L('#d8505a'), GRAN = L('#d9a3c4'), EGG = L('#f0b9bf'), ZONA = L('#ee7f9d');
  const own = new Int16Array(W * H).fill(-1), dd = new Float32Array(W * H).fill(9);
  things.forEach((t, i) => { const q = t[2] * 1.5 + .02, x0 = Math.max(0, Math.floor((t[0] - q + SX / 2) * px)), x1 = Math.min(W - 1, Math.ceil((t[0] + q + SX / 2) * px)), y0 = Math.max(0, Math.floor((SY / 2 - t[1] - q) * px)), y1 = Math.min(H - 1, Math.ceil((SY / 2 - t[1] + q) * px)); for (let j = y0; j <= y1; j++) for (let k = x0; k <= x1; k++) { const d = out(t, (k + .5) / px - SX / 2, SY / 2 - (j + .5) / px), o = j * W + k; if (d < dd[o]) { dd[o] = d; own[o] = i; } } });
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const x = (i + .5) / px - SX / 2, y = SY / 2 - (j + .5) / px, o = j * W + i, e = edge(x, y); if (e > 1) { own[o] = -2; continue; }
    const a = flow(x, y), c = Math.cos(a), s = Math.sin(a), u = x * c + y * s, v = -x * s + y * c, f = F.fbm(N2, u * 9, v * 46, 1, 3), g = F.fbm(N, x * 5, y * 5, 4, 3); let q = F.mix3(F.mix3(PINK, PALE, cl(.45 + 1.1 * f)), DEEP, cl(.12 + .6 * g));
    if (e > .965) q = F.mix3(q, DEEP, .5);
    const t = own[o] >= 0 ? things[own[o]] : null, d = dd[o];
    if (t && t[3] === 3 && d < 1.16) { const big = t[2] > .16; if (d > 1) q = F.mix3(DEEP, q, sm(1, 1.16, d)); else if (big) { const ex = t[0] + .60 * t[2] * Math.cos(4 + t[5]), ey = t[1] + .60 * t[2] * Math.sin(4 + t[5]), de = Math.hypot(x - ex, y - ey) / t[2]; q = d > .86 || de < .30 ? GRAN : F.mix3(WHITE, PALE, .4 + .4 * g); if (de < .14) q = de < .035 ? DEEP : de < .115 ? EGG : ZONA; } else { const k = t[2] > .06 ? .36 : .50; q = d < .14 ? DEEP : d < k ? EGG : d < k + .07 ? ZONA : GRAN; } }
    if (t && t[3] === 2 && d < 1.05) q = F.mix3(F.mix3(SCAR, WHITE, cl(.4 + 1.3 * F.fbm(N2, x * 26 + 3 * g, y * 26, 5, 2))), q, sm(.95, 1.05, d));
    if (t && t[3] === 0 && d < 1) q = d > .62 ? WALL : d > .56 ? DEEP : F.mix3(BLOOD, WHITE, cl(.35 + 1.6 * F.fbm(N2, x * 40, y * 40, 9, 2)));
    if (t && t[3] === 4 && d < 1.05) q = d > .93 ? DEEP : F.mix3(WHITE, SCAR, .3 + .3 * f);
    buf.set(q, 3 * o); if (t && d < 1) { kindAt[o] = t[3]; const n = .78 + .3 * F.fbm(N, x * 9, y * 9, 12, 3); paint.set(COL[t[3]].map(z => z * n * (d > .9 ? 1.25 : 1)), 3 * o); }
  }
  // the nuclei: small dark ovals laid along the flow, round the rings, none in fluid, few in a scar
  const NUC = L('#4b3a7a'), NU2 = L('#6b4d94'), stamp = (x, y, a, l, w, k) => { const c = Math.cos(a), s = Math.sin(a), q = l * 1.4, x0 = Math.max(0, Math.floor((x - q + SX / 2) * px)), x1 = Math.min(W - 1, Math.ceil((x + q + SX / 2) * px)), y0 = Math.max(0, Math.floor((SY / 2 - y - q) * px)), y1 = Math.min(H - 1, Math.ceil((SY / 2 - y + q) * px)); for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) { const o = j * W + i; if (own[o] === -2) continue; const dx = (i + .5) / px - SX / 2 - x, dy = SY / 2 - (j + .5) / px - y, d = Math.hypot((dx * c + dy * s) / l, (-dx * s + dy * c) / w), m = k * (1 - sm(.8, 1.15, d)); if (m > 0) for (let z = 0; z < 3; z++) buf[3 * o + z] = mix(buf[3 * o + z], NUC[z] * (1 - (dx + dy) * 0) * .9 + NU2[z] * .1, m); } };
  const NN = 30000; for (let n = 0; n < NN; n++) { const x = (R() - .5) * SX, y = (R() - .5) * SY, i = Math.floor((x + SX / 2) * px), j = Math.floor((SY / 2 - y) * px), o = Math.min(H - 1, j) * W + Math.min(W - 1, i); if (own[o] === -2) continue; const t = own[o] >= 0 ? things[own[o]] : null, d = dd[o]; let a = flow(x, y) + .5 * (R() - .5), l = .0062 + .003 * R(), w = l * .42, k = .85;
    if (t && d < 1.12) { const ta = Math.atan2(y - t[1], x - t[0]); if (t[3] === 2) { if (R() > .10) continue; } else if (t[3] === 0) { if (d < .6) continue; a = ta + Math.PI / 2; } else if (t[3] === 4) { if (d < .92) continue; a = ta + Math.PI / 2; } else if (t[3] === 3) { if (d > 1) a = ta + Math.PI / 2; else { const L0 = [own[o]]; const g = buf[3 * o + 1]; if (Math.abs(g - GRAN[1]) > .06) continue; w = l * .8; } } }
    stamp(x, y, a, l, w, k); }
  // (more of them in the follicles' rings of cells)
  for (const t of things) if (t[3] === 3) { const n = Math.round(2600 * t[2]); for (let k = 0; k < n * (t[2] > .16 ? 3 : 1.4); k++) { const a = R() * TAU, r = t[2] * (t[2] > .16 ? .86 + .13 * R() : .6 + .38 * R()), x = t[0] + r * Math.cos(a), y = t[1] + r * Math.sin(a), l = .0055 + .001 * R(); stamp(x, y, R() * 6, l, l * .85, .8); } }
  for (const t of things) if (t[3] === 1) stamp(t[0], t[1], R() * 6, t[2], t[2] * .8, 1);
  // each square's vote: the kind that fills most of it, if any fills a fifth
  const votes = new Uint8Array(NX * NY); for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const c = [0, 0, 0, 0, 0]; let n = 0, tis = 0; for (let y = Math.floor(j * H / NY); y < (j + 1) * H / NY; y += 3) for (let x = Math.floor(i * W / NX); x < (i + 1) * W / NX; x += 3) { const o = Math.min(H - 1, y) * W + Math.min(W - 1, x); n++; if (own[o] !== -2) tis++; if (kindAt[o] < 5) c[kindAt[o]] += kindAt[o] === 1 ? 12 : 1; } const b = c.indexOf(Math.max(...c)); votes[j * NX + i] = tis < .12 * n ? 254 : c[b] > .2 * n ? b : 255; }
  const pic = (f, w, h) => F.image(w, h, (u, v, x, y) => { const X = Math.min(W - 1, Math.floor((x + .5) * W / w)), Y = Math.min(H - 1, Math.floor((y + .5) * H / h)), o = 3 * (Y * W + X); return [f[o], f[o + 1], f[o + 2], 1]; });
  return { things, votes, he: pic(buf, W, H), paint: pic(paint, W >> 1, H >> 1) };
}
console.time('two pages');
const Y = page(0, 41, [[3, 1, .25, .25, 0, 1, .03], [3, 3, .09, .13, .3, .98, .03], [2, 3, .07, .11, .2, .95, .03], [4, 1, .11, .11, .2, .9, .03], [3, 17, .024, .046, .62, .97, .012], [0, 15, .018, .055, 0, .8, .012], [1, 60, .0085, .010, 0, .95, .008]]);
const O = page(1, 77, [[2, 9, .06, .13, .1, .96, .025], [4, 1, .13, .13, .2, .9, .03], [3, 1, .032, .032, .7, .97, .012], [0, 9, .018, .045, 0, .85, .012], [1, 38, .0085, .010, 0, .95, .008]]); console.timeEnd('two pages');
// the solid bodies: a follicle, a scar (radius 1), and each page's vessels as tubes through it (x, y in place; z -1 to 1, scaled by the set)
const ball = (r, rows, sides) => F.lathe(Array.from({ length: rows + 1 }, (_, i) => { const a = Math.PI * (1 - i / rows); return [i % rows ? r * Math.sin(a) : 0, r * Math.cos(a)]; }), sides), N = F.noise3(6);
const globe = F.moved(ball(1, 26, 40), p => F.mul(p, 1 + .04 * F.fbm(N, ...F.mul(p, 2), 2)), .02); F.paint(globe, p => ({ col: F.mix3(L('#e8b48c'), L('#c4605a'), F.clamp(.35 + 1.2 * F.fbm(N, ...F.mul(p, 5), 3))), rough: .36 })); finish(globe, { reach: .4, rays: 20, thick: .3 });
const lobe = F.moved(ball(1, 26, 40), p => F.mul(p, .82 + .5 * Math.abs(F.fbm(N, ...F.mul(p, 2), 2))), .02); F.paint(lobe, p => ({ col: F.mix3(L('#cdb9a4'), L('#f3ebdd'), F.clamp((Math.hypot(...p) - .82) / .2)), rough: .28 })); finish(lobe, { reach: .5, rays: 24, thick: .5 });
const tubes = (P, seed) => { const R = F.rng(seed); const m = F.merge(P.things.filter(t => t[3] === 0).flatMap(t => { const w = i => .10 * (R() - .5), a = [[t[0] + 2 * w(), t[1] + 2 * w(), -1], [t[0] + w() * .6, t[1] + w() * .6, -.5], [t[0], t[1], 0], [t[0] + w() * .6, t[1] + w() * .6, .4], [t[0] + 2 * w(), t[1] + 2 * w(), 1]], b = [a[3], [a[3][0] + 1.5 * w(), a[3][1] + 1.5 * w(), .7], [a[3][0] + 3 * w(), a[3][1] + 3 * w(), .95]]; return [F.sweep(a, { sides: 10, rows: 12, section: () => t[2], taper: .02 }), F.sweep(b, { sides: 8, rows: 6, section: () => t[2] * .6, taper: .02 })]; })); F.paint(m, p => ({ col: F.mix3(L('#c4474a'), L('#e48f86'), F.clamp(.5 + F.fbm(N, p[0] * 9, p[1] * 9, p[2] * 5, 2))), rough: .34 })); return finish(m, { reach: .2, rays: 16 }); };
const [y, o, py, po] = await webps([[Y.he, .80], [O.he, .80], [Y.paint, .80], [O.paint, .80]], path.join(process.env.OVARY3D_WORK || '/tmp/claude-0/s/092518113777/scratchpad/ovary', 'webp'));
write('page', { meshes: { globe, lobe, tubesY: tubes(Y, 3), tubesO: tubes(O, 4) }, arrays: { things: new Float32Array([...Y.things, ...O.things].flat()), votes: new Uint8Array([...Y.votes, ...O.votes]) }, images: { young: y, old: o, paintY: py, paintO: po }, meta: { NX, NY, SX, SY } });
console.log(Y.things.length, O.things.length, 'things');
