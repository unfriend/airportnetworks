// The ovary (sets/organ.js), a stand-in with everything in its place: the back half, the front half (the lid), the cut face, one opened follicle,
// one small one, one scar, one vessel cut across, the yellow body, the tube with its fringe and the ligaments; and as numbers where each copy sits.
// 1 unit is 17.5 mm: half the ovary's length. The cut stands at z = CUT, facing +z.
//   node packages/ovary3d/src/models/organ.mjs      (about 20 s)
// The follicles are not carved: the cut face leaves out what lies inside one (each of its points knows the nearest follicle, aNear), and a bowl of
// its own stands in the hole. So a follicle can come, grow and go, and its rim is sharp at any distance.
import { F, write, finish } from './lib.mjs';
const L = F.lin, R = F.rng(7), N = F.noise3(3), N2 = F.noise3(11), TAU = F.TAU, mixc = (a, b, t) => F.mix3(a, b, F.clamp(t));
export const AX = [.98, .62, .47], CUT = .06, RIPE = [-.42, .28, 0, .44];   // (sets/data.js, place.ripe, has the same four numbers)
const C = { cortex: L('#dcaf9f'), deep: L('#c4695c'), blood: L('#8e2424'), skin: L('#e6cabb'), gran: L('#ecc091'), theca: L('#b5413c'), alb: L('#f0e6d6'), gold: L('#e3a83c'), egg: L('#f6dfae'), wall: L('#e0a093') };
const skinAt = d => { const k = 1 / Math.hypot(d[0] / AX[0], d[1] / AX[1], d[2] / AX[2]), p = F.mul(d, k); return F.mul(p, 1 + .045 * F.fbm(N, ...F.mul(p, 3.1), 3) + .010 * F.fbm(N2, ...F.mul(p, 11), 2)); };
const rimR = a => { const d = [Math.cos(a), Math.sin(a), 0], p = skinAt(F.norm([d[0] * AX[0], d[1] * AX[1], .05])); return Math.hypot(p[0], p[1]); };
// the outside, coloured: pale, a net of fine vessels
const outer = p => { const f = F.fbm(N, ...F.mul(p, 7), 3), v = Math.abs(F.fbm(N2, p[0] * 3 + .6 * f, p[1] * 3, p[2] * 3, 3)), w = Math.abs(F.fbm(N, p[0] * 6 + 4, p[1] * 6 + f, p[2] * 6, 2)); return { col: mixc(mixc(mixc(C.skin, C.cortex, .35 + .8 * f), C.theca, .55 * (1 - F.smooth(0, .035, v))), C.theca, .3 * (1 - F.smooth(0, .03, w))), rough: .4 }; };
const half = side => { // rows from the pole to the cut
  const m = F.grid(120, 34, (i, j) => { const a = i / 120 * TAU, t = Math.pow(1 - j / 34, 1) * Math.PI / 2, d = [Math.cos(a) * Math.cos(t), Math.sin(a) * Math.cos(t), side * Math.sin(t)], p = skinAt(F.norm([d[0] * AX[0], d[1] * AX[1], d[2] * AX[2]]));
    const zc = side > 0 ? Math.max(p[2], CUT + .002) : Math.min(p[2] * 1.0 + CUT * (j / 34), CUT); return [p[0], p[1], j === 34 ? CUT : zc]; }, { wrap: true, want: (p, n) => F.dot(p, n) });
  F.paint(m, outer); return finish(m, { reach: .3, rays: 24, thick: .1 }); };
console.time('shells'); const back = half(-1), lid = half(1); console.timeEnd('shells');

// where things sit on the cut face: tried by lot, the outer band for follicles and scars, the middle for vessels; nothing on anything else
const placed = [], free = (x, y, r, gap = .012) => placed.every(q => Math.hypot(q[0] - x, q[1] - y) > q[2] + r + gap), rim = (x, y) => Math.hypot(x, y) / rimR(Math.atan2(y, x));
const fol = [], scar = [], ves = [], put = (list, x, y, r, extra) => { placed.push([x, y, r]); list.push([x, y, r, extra]); };
const LUT = [.36, -.27, .125]; placed.push(LUT.slice());
[[.30, .33, .125], [.64, .05, .12], [-.12, -.36, .11], [-.62, -.17, .10], [.05, .16, .07], [.62, -.21, .05], [-.40, -.38, .05]].forEach(b => put(fol, b[0], b[1], b[2], 0));
const lot = (list, n, r0, r1, lo, hi, tries = 30000) => { for (let k = 0; k < tries && list.length < n; k++) { const x = (R() * 2 - 1) * 1.0, y = (R() * 2 - 1) * .66, r = r0 + (r1 - r0) * R() * R(), e = rim(x, y); if (e > hi - r * .9 || e < lo || !free(x, y, r)) continue; put(list, x, y, r, 0); } };
lot(fol, 32, .022, .046, .55, .97); lot(scar, 30, .030, .060, .38, .95); lot(ves, 38, .012, .034, 0, .62);
// (the ripe one is copy 0, bigger than its neighbours: they make way in sets/organ.js)
fol.unshift([RIPE[0], RIPE[1], RIPE[3], 0]);
const rank = list => { const o = list.map((_, i) => i); for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } const r = []; o.forEach((i, k) => { r[i] = (k + .5) / o.length; }); return r; };
const flat = (list, z = CUT) => { const r = rank(list), o = new Float32Array(5 * list.length); list.forEach((q, i) => o.set([q[0], q[1], z, q[2], r[i]], 5 * i)); return o; };
const folA = flat(fol); folA[4] = -1;

// the cut face: rings, so that its edge is the shells' edge
const RN = 76, SN = 200, face = F.grid(SN, RN, (i, j) => { const a = i / SN * TAU, k = Math.sqrt(j / RN) * (j ? 1 : 0), r = rimR(a) * k, x = r * Math.cos(a), y = r * Math.sin(a); return [x, y, CUT + (k < .985 ? .0045 * F.fbm(N2, x * 13, y * 13, 0, 3) : 0)]; }, { wrap: true, want: (p, n) => n[2] });
F.paint(face, p => { const [x, y] = p, e = rim(x, y), f = F.fbm(N, x * 6, y * 6, 1, 4), w = F.fbm(N2, x * 9 + 1.5 * f, y * 9 - 1.5 * f, 2, 3), g = Math.abs(F.fbm(N, x * 16 + 5 * f, y * 16 + 5 * w, 7, 2)), med = 1 - F.smooth(.42, .74, e + .16 * f);
  let c = mixc(mixc(C.cortex, C.skin, .5 + 1.2 * w), C.deep, .22 * (1 - F.smooth(0, .12, g))); c = mixc(c, mixc(C.deep, C.wall, .5 + w), .75 * med); return { col: mixc(c, C.skin, .8 * F.smooth(.955, .99, e)), rough: .46 }; });
finish(face, { reach: .1, rays: 8 });
const nf = F.count(face), near = new Float32Array(4 * nf); for (let v = 0; v < nf; v++) { const p = F.at(face.pos, v); let b = 0, bd = 1e9; fol.forEach((q, i) => { if (!i) return; const d = Math.hypot(p[0] - q[0], p[1] - q[1]) - q[2]; if (d < bd) { bd = d; b = i; } }); near.set([fol[b][0], fol[b][1], fol[b][2], folA[5 * b + 4]], 4 * v); }

// one follicle opened, radius 1, its mouth at z = 0 and a low lip round it; the egg's hill low at the back
const bowl = (nu, nv, hill) => { const m = F.grid(nu, nv, (i, j) => { const a = i / nu * TAU, t = j / nv; if (t > .86) { const q = (t - .86) / .14; return [Math.cos(a) * (.965 + .12 * q), Math.sin(a) * (.965 + .12 * q), .05 * Math.sin(q * Math.PI)]; } const s = t / .86 * Math.PI / 2, r = .965; let p = [Math.cos(a) * Math.sin(s) * r, Math.sin(a) * Math.sin(s) * r, -Math.cos(s) * r * .92];
    if (hill) { const c = [.25, -.45, -.72], d = Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]); p = F.mad(p, F.norm(F.mul(p, -1)), .34 * Math.exp(-((d / .34) ** 2))); } return p; }, { wrap: true, want: (p, n) => n[2] - F.dot(p, n) });
  F.paint(m, p => { const r = Math.hypot(...p), h = hill ? Math.hypot(p[0] - .19, p[1] + .33, p[2] + .5) : 9, g = F.fbm(N, ...F.mul(p, 14), 2); return { col: p[2] > -.02 ? (r > 1.02 ? C.cortex : C.theca) : h < .16 ? C.egg : mixc(C.gran, C.theca, .18 + .5 * g), rough: .32 }; });
  return finish(m, { reach: .9, rays: 48, thick: .2 }); };
// a small one: solid, cut through: egg, ring of cells, lining
const small = (() => { const m = F.grid(28, 12, (i, j) => { const a = i / 28 * TAU, r = j / 12; return [Math.cos(a) * r, Math.sin(a) * r, r < .99 ? .16 * (1 - r * r) : 0]; }, { wrap: true, want: (p, n) => n[2] }); F.paint(m, p => { const r = Math.hypot(p[0], p[1]); return { col: r < .34 ? C.egg : r < .42 ? C.theca : r < .84 ? C.gran : C.theca, rough: .4 }; }); return finish(m, { reach: .3, rays: 16 }); })();
// one scar: a lobed, glassy body, half in the tissue
const lobed = (seed, col, deep, amp) => { const n = F.noise3(seed), m = F.moved(F.lathe(Array.from({ length: 23 }, (_, i) => { const a = Math.PI * (1 - i / 22); return [i % 22 ? Math.sin(a) : 0, Math.cos(a)]; }), 34), p => { const q = Math.abs(F.fbm(n, ...F.mul(p, 2.1), 2)); return F.mul(p, .80 + amp * q); }, .02); F.paint(m, p => { const k = F.clamp((Math.hypot(...p) - .80) / (.45 * amp)); return { col: mixc(deep, col, k), rough: .28 }; }); return finish(m, { reach: .5, rays: 32, thick: .5 }); };
const vessel = (() => { const m = F.grid(18, 8, (i, j) => { const a = i / 18 * TAU, q = j / 8 * Math.PI; return j < 1 ? [Math.cos(a) * .55, Math.sin(a) * .55, -.9] : [Math.cos(a) * (.78 - .24 * Math.cos(q * .999)), Math.sin(a) * (.78 - .24 * Math.cos(q * .999)), .42 * Math.sin(q)]; }, { wrap: true, want: (p, n) => n[2] - .5 * (n[0] * p[0] + n[1] * p[1]) * (Math.hypot(p[0], p[1]) < .7 ? 1 : -1) }); F.paint(m, p => ({ col: Math.hypot(p[0], p[1]) < .57 ? C.blood : C.wall, rough: .3 })); return finish(m, { reach: .6, rays: 16 }); })();

// the tube over the ovary, its fringe at the end, the ligament to the womb, the sheet and the stalk below: by sweeps
const pink = L('#e39c97'), deepP = L('#c56a68'), paint = (m, a, b, f = 6) => { F.paint(m, p => ({ col: mixc(a, b, .5 + 1.2 * F.fbm(N, ...F.mul(p, f), 3)), rough: .36 })); return m; };
const tube = F.sweep([[1.75, .36, -.30], [1.35, .72, -.30], [.72, .98, -.22], [0, 1.06, -.12], [-.62, .98, 0], [-1.05, .72, .10], [-1.22, .40, .16]], { sides: 18, rows: 46, section: (u, a) => (.052 + .075 * F.smooth(.45, .98, u)) * (1 + .07 * Math.sin(9 * a) * F.smooth(.5, 1, u)), taper: [0.02, 0] });
const fringe = []; for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, len = .22 + .16 * R(), o = [-1.23, .37, .165], w = .045 + .02 * R(), out = [Math.cos(a) * .9, Math.sin(a) * .35 - .55, Math.sin(a) * .8 + .1], tw = R() * 6; fringe.push(F.sheet((u, v) => { const s = v * len, side = (u - .5) * w * (1 + 1.3 * Math.sin(v * Math.PI * .8)), t = .10 * F.smooth(0, .25, v), wav = .020 * Math.sin(v * 16 + tw) * (u - .5) * 2 * v; return [o[0] + Math.cos(a) * (.10 + .45 * s + wav) + out[0] * s * .3 - Math.sin(a) * side, o[1] - s * (.55 + .4 * v) + .10 * Math.sin(a) * .3, o[2] + Math.sin(a) * (.10 + .45 * s + wav) + Math.cos(a) * side + t * .1]; }, { nu: 4, nv: 10, thick: .010 })); }
const lig = F.sweep([[.94, -.03, -.05], [1.25, .02, -.12], [1.75, .16, -.28]], { sides: 12, rows: 14, section: () => .05, taper: [0.02, 0.02] });
const stalk = F.sweep([[-.86, .02, -.22], [-1.15, -.32, -.32], [-1.35, -.85, -.42]], { sides: 12, rows: 18, section: u => .06 + .03 * u, taper: [0.02, 0.02] });
const art = F.sweep(Array.from({ length: 60 }, (_, i) => { const u = i / 59; return [-.84 - .48 * u + .045 * Math.cos(u * 44), .05 - .9 * u, -.13 - .2 * u + .045 * Math.sin(u * 44)]; }), { sides: 7, rows: 90, section: () => .017, taper: .01 });
const sheet = F.sheet((u, v) => { const x = -1.0 + 2.6 * u, top = 1.0 - .55 * Math.max(0, x - .5) - .6 * Math.max(0, -.5 - x), y = -.30 + (top + .30) * v; return [x, y, -.40 - .10 * Math.sin(u * 7) * (1 - v) + .14 * v, 1, 0]; }, { nu: 40, nv: 18, thick: .010 });
paint(tube, pink, deepP); fringe.forEach(m => paint(m, L('#ec9f9b'), L('#c9565c'), 12)); paint(lig, C.skin, pink); paint(stalk, C.skin, deepP); paint(art, C.blood, C.theca); paint(sheet, mixc(C.skin, pink, .5), deepP, 3);
console.time('light'); const round = finish(F.merge([tube, lig, stalk, art, sheet]), { reach: .4, rays: 20 }), frill = finish(F.merge(fringe), { reach: .25, rays: 20 }); console.timeEnd('light');

// the store: resting follicles in the outer band, seen on the cut and, a few, under the skin; each with a chance number for who goes first
const rest = []; let far = 0; while (rest.length < 5 * 1800 && far++ < 200000) { const a = R() * TAU, e = 1 - .045 - .17 * R() * R(), r = rimR(a) * e, x = r * Math.cos(a), y = r * Math.sin(a), s = .0052 + .0030 * R(); if (!free(x, y, s, .002)) continue; rest.push(x, y, CUT + .003 + .003 * R(), s, 0); }
const nr = rest.length / 5, order = rank(Array.from({ length: nr }, () => 0)); for (let i = 0; i < nr; i++) rest[5 * i + 4] = order[i];
const mac = []; far = 0; while (mac.length < 5 * 300 && far++ < 20000) { const a = R() * TAU, r = rimR(a) * .93 * Math.sqrt(R()), x = r * Math.cos(a), y = r * Math.sin(a); if (!free(x, y, .006, .002)) continue; mac.push(x, y, CUT + .005, .0075, (mac.length / 5 + .5) / 300); }
write('organ', { meshes: { back, lid, face, bowl: bowl(40, 26, true), small, scar: lobed(21, C.alb, L('#cdb9a4'), .55), lutein: lobed(33, C.gold, L('#a3581f'), .75), vessel, tube: round, fringe: frill },
  arrays: { near, fol: folA, scar: flat(scar), ves: flat(ves), rest: new Float32Array(rest), mac: new Float32Array(mac) }, meta: { AX, CUT, RIPE, lutein: [LUT[0], LUT[1], CUT, LUT[2]] } });
console.log(fol.length, 'follicles', scar.length, 'scars', ves.length, 'vessels', nr, 'resting');
