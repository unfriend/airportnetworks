// The stowaway and what it meets at the cell's skin, for sets/virus.js and sets/cell.js: data/virus.bin. What is measured and what is drawn: src/notes/virus.md.
// usage: node packages/infection/src/models/virus.mjs <folder models/virus-atoms.py wrote to> [--only ha,na,... (says sizes, writes nothing)]
// Unit: 1 nanometre. Spikes, antibody and the skin's proteins stand on the skin with their foot at y 0, y out of it; envelope, matrix, rods and layout share the virus's own middle.
import fs from 'node:fs';
import path from 'node:path';
import { F, molecule, story } from '../../../../tools/forms/models.mjs';
const { write } = story(import.meta.url, { was: 'MUSCLE' });
const { lin, clamp, mix, smooth, norm, sub, add, mul, mad, dot, cross, len, rng, noise3, quatFrom, quatMul, quatAxis, quatRot, quatNorm, GOLDEN, TAU } = F;
const SRC = process.argv[2], oi = process.argv.indexOf('--only'), ONLY = oi > 0 ? process.argv[oi + 1].split(',') : null, want = n => !ONLY || ONLY.includes(n);
const META = JSON.parse(fs.readFileSync(path.join(SRC, 'meta.json'), 'utf8')), t0 = Date.now(), say = (...a) => console.log(((Date.now() - t0) / 1000).toFixed(1).padStart(6) + ' s', ...a);
// atoms in Angstrom again, as molecule() wants them
function atoms(name) { const b = fs.readFileSync(path.join(SRC, name + '.f32')), f = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)), n = f.length / 5, a = { n, x: [], y: [], z: [], el: [], tag: [] }; for (let i = 0; i < n; i++) { a.x.push(10 * f[5 * i]); a.y.push(10 * f[5 * i + 1]); a.z.push(10 * f[5 * i + 2]); a.el.push('C'); a.tag.push(f[5 * i + 4]); } return a; }
const lib = (a, o) => F.scaled(molecule(a, o), .1);
const meshes = {}, arrays = {}, images = {}, meta = {}, mixc = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), n0 = noise3(5), n1 = noise3(17);
// a body in its levels: soft surface, shade baked at the full size and carried down, painted by paint(p, n, shade, tag of the nearest atom)
function body(name, { cell = 2.6, blur = 3.6, iso = .42, tris = [1000, 300, 70], paint, reach = 3.5, weight, atoms: a = atoms(name), rough = .62 }) {
  if (!want(name)) return; const m = lib(a, { cell, blur, iso }), near = m.near; F.light(m, { reach, rays: 72, even: 2 });
  for (let i = 0; i < F.count(m); i++) { const p = F.at(m.pos, i), c = paint(p, F.at(m.nrm, i), m.ao[i], a.tag[near[i]]); m.col.set(c, 3 * i); m.rough[i] = rough; m.sun[i] = 1; m.thick[i] = 0; }
  const out = []; let cur = m; for (const t of tris) { cur = F.decimate(cur, t, weight, { paint: .02 }); delete cur.uv; delete cur.tan; delete cur.map; F.normals && soft(cur, m); out.push(cur); }
  meshes[name] = out; say(name, F.tris(m), '->', out.map(F.tris).join(', '));
}
// normals of a coarse level: its own faces', evened, so few triangles still look round
function soft(m) { const n = F.count(m), N = new Float64Array(3 * n); for (let f = 0; f < m.idx.length; f += 3) { const v = [m.idx[f], m.idx[f + 1], m.idx[f + 2]], P = v.map(i => F.at(m.pos, i)), c = cross(sub(P[1], P[0]), sub(P[2], P[0])); v.forEach(i => { for (let k = 0; k < 3; k++) N[3 * i + k] += c[k]; }); }
  for (let i = 0; i < n; i++) { const a = norm([N[3 * i], N[3 * i + 1], N[3 * i + 2]]), b = F.at(m.nrm, i), q = norm(add(mul(a, .55), mul(b, .45))); m.nrm.set(q, 3 * i); }
  const A = Float64Array.from(m.nrm); for (let f = 0; f < m.idx.length; f += 3) for (let k = 0; k < 3; k++) { const i = m.idx[f + k], j = m.idx[f + (k + 1) % 3]; for (let d = 0; d < 3; d++) { A[3 * i + d] += .16 * m.nrm[3 * j + d]; A[3 * j + d] += .16 * m.nrm[3 * i + d]; } } for (let i = 0; i < n; i++) m.nrm.set(norm([A[3 * i], A[3 * i + 1], A[3 * i + 2]]), 3 * i); }

// ================================================================ the hooks and the scissors ==
const C = { stem: lin('#b8324f'), head: lin('#ff5a76'), pale: lin('#ffb4b2'), foot: lin('#8c2a48'), rod: lin('#ff8a94'), tip: lin('#ffe0cf'), naStalk: lin('#c9704f'), na: lin('#ff9f78'), naTop: lin('#ffd0b0') };
const grain = (p, k, s) => 1 + k * n0(p[0] * s, p[1] * s, p[2] * s);
body('ha', { blur: 4.8, tris: [560, 200, 76, 40], weight: p => (p[1] > 8 ? 1.5 : .5), paint: (p, n, ao, tag) => { const h = smooth(3.5, 9.5, p[1]), top = smooth(10.2, 13.4, p[1]) * smooth(.1, .9, n[1]); let c = mixc(mixc(C.foot, C.stem, smooth(0, 4, p[1])), C.head, h); c = mixc(c, C.pale, .62 * top + .16 * h * smooth(.75, 1, ao)); return mul(c, grain(p, .10, .9)); } });
// the same hook for viruses farther off, where its head is some ten pixels wide
body('hafar', { atoms: atoms('ha'), blur: 6.5, tris: [24], weight: p => (p[1] > 8 ? 1.5 : .4), paint: (p, n) => { const h = smooth(3.5, 9.5, p[1]), top = smooth(10.2, 13.4, p[1]) * smooth(.1, .9, n[1]); return mixc(mixc(mixc(C.foot, C.stem, smooth(0, 4, p[1])), C.head, h), C.pale, .62 * top); } });
body('na', { blur: 4.8, tris: [560, 210, 70], weight: p => (p[1] > 7 ? 1.5 : .5), paint: (p, n, ao, tag) => { const h = smooth(7.6, 9.4, p[1]), top = smooth(.35, .95, n[1]) * h; return mul(mixc(mixc(C.naStalk, C.na, h), C.naTop, .7 * top), grain(p, .10, .9)); } });
body('haopen', { tris: [640, 220], blur: 3.0, cell: 2.2, paint: (p, n, ao, tag) => mul(tag === 2 ? C.tip : tag === 1 ? mixc(C.stem, C.rod, smooth(2, 9, p[1])) : mixc(C.head, C.pale, .35 * smooth(.2, 1, n[1])), grain(p, .10, .9)) });
body('haback', { tris: [640, 220], blur: 3.0, cell: 2.2, paint: (p, n, ao, tag) => mul(tag === 1 ? C.rod : mixc(C.head, C.pale, .35 * smooth(.2, 1, n[1])), grain(p, .10, .9)) });
// an antibody: white, for its colour is the story's (INF_DATA.colours.shut), a little darker in the stem
body('igg', { tris: [380, 140], blur: 3.2, cell: 2.4, paint: (p, n, ao, tag) => mul([1, 1, 1], (tag === 1 ? .62 : .92) * grain(p, .08, .8)) });
// what else stands in the cell's skin: muted, each its own
const muted = (a, b) => (p, n, ao) => mul(mixc(lin(a), lin(b), .5 + .5 * n1(p[0] * .25, p[1] * .25, p[2] * .25)), .82 + .18 * smooth(.3, 1, ao));
body('tfr', { tris: [420, 110], blur: 3.2, cell: 2.6, paint: muted('#b98a78', '#d9ad94') }); body('integrin', { tris: [460, 120], blur: 3.2, cell: 2.6, paint: muted('#a97c80', '#c99f98') });
body('egfr', { tris: [460, 120], blur: 3.2, cell: 2.6, paint: muted('#9c7a8e', '#c09aa4') }); body('mhc', { tris: [260, 80], blur: 3.2, cell: 2.6, paint: muted('#c39a76', '#ddb896') }); body('cadherin', { tris: [380, 100], blur: 3.2, cell: 2.6, paint: muted('#b08a76', '#d2ae98') });
// a piece of actin's thread: thirteen beads, 36 nm, along y
if (want('actin')) { const a = atoms('actin'), u = META.actin, b = { n: 0, x: [], y: [], z: [], el: [], tag: [] }; for (let k = 0; k < 13; k++) { const w = u.turn * k, c = Math.cos(w), s = Math.sin(w), y = 10 * u.rise * k; for (let i = 0; i < a.n; i++) { b.x.push(c * a.x[i] + s * a.z[i]); b.y.push(a.y[i] + y); b.z.push(-s * a.x[i] + c * a.z[i]); b.el.push('C'); b.tag.push(0); b.n++; } } const lo = Math.min(...a.y); for (let i = 0; i < b.n; i++) b.y[i] -= lo; body('actin', { atoms: b, blur: 5, cell: 3.6, tris: [420, 150], paint: (p, n, ao) => mul(lin('#4f8f8a'), .55 + .45 * ao) }); meta.actin = 13 * u.rise; }

// ======================================================================== the virus's own body ==
// its outline: an egg a little out of true, 89 to 99 nm wide; how far its skin's outer face is from the middle, in a direction
const AX = [44.5, 49.5, 47], ne = noise3(41), out = d => { const r = 1 / Math.sqrt((d[0] / AX[0]) ** 2 + (d[1] / AX[1]) ** 2 + (d[2] / AX[2]) ** 2); return r * (1 + .016 * ne(1.4 * d[0] + 2, 1.4 * d[1], 1.4 * d[2]) + .010 * ne(3.1 * d[0], 3.1 * d[1] + 7, 3.1 * d[2])) - .5; };
const ball = (n, r, fn) => { const f = Math.max(1, Math.round(Math.sqrt(n / 20))), P = [], T = [], K = new Map(), g = (1 + Math.sqrt(5)) / 2, V = [[-1, g, 0], [1, g, 0], [-1, -g, 0], [1, -g, 0], [0, -1, g], [0, 1, g], [0, -1, -g], [0, 1, -g], [g, 0, -1], [g, 0, 1], [-g, 0, -1], [-g, 0, 1]].map(norm), I = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
  const put = d => { const k = d.map(v => Math.round(v * 1e5)).join(); if (!K.has(k)) { K.set(k, P.length / 3); P.push(...mul(d, r(d))); } return K.get(k); }, at = (a, b, c, i, j) => norm(add(add(mul(a, f - i - j), mul(b, i)), mul(c, j)));
  for (const [a, b, c] of I) for (let i = 0; i < f; i++) for (let j = 0; j < f - i; j++) { const q = (x, y) => put(at(V[a], V[b], V[c], x, y)); T.push(q(i, j), q(i + 1, j), q(i, j + 1)); if (i + j < f - 1) T.push(q(i + 1, j), q(i + 1, j + 1), q(i, j + 1)); }
  const m = F.mesh(P, T); F.normals(m); m.rough.fill(.7); if (fn) for (let i = 0; i < F.count(m); i++) m.col.set(fn(F.at(m.pos, i), i), 3 * i); return m; };
const plum = lin('#b04a6e'), deep = lin('#7c2f55');
if (want('envelope')) meshes.envelope = [1500, 500, 180].map(n => { const m = ball(n, out, p => mixc(deep, plum, .5 + .5 * ne(p[0] * .09, p[1] * .09, p[2] * .09))); m.ao.fill(.8); m.sun.fill(1); return m; });
// the shell under it: small bricks (the matrix protein) in curved rows, 4 nm apart
if (want('matrix')) { const cell = lin('#c98a6a'), dark = lin('#8f5a4c'); meshes.matrix = [ball(5100, d => { const a = Math.atan2(d[2], d[0]) + 1.1 * d[1], h = Math.asin(clamp(d[1], -1, 1)); return out(d) - 7.4 + .55 * Math.sin(h * 46 / 4 * TAU / 2 + 3 * a) * (.6 + .4 * Math.cos(a * 34)); }, p => mixc(dark, cell, .5 + .5 * n1(p[0] * .4, p[1] * .4, p[2] * .4))), ball(500, d => out(d) - 7.4, () => cell)]; for (const m of meshes.matrix) { m.ao.fill(.8); m.sun.fill(1); } }

// where each spike stands: 300 hooks and 40 scissors, evenly but never in rows, the scissors in a few clusters; its place on the skin, its turn (its own y outwards, a little aslant), what it is, its tint
const r = rng(77), spikes = []; {
  const N = 351; let D = Array.from({ length: N }, (_, i) => { const y = 1 - 2 * (i + .5) / N, q = Math.sqrt(1 - y * y), a = i * GOLDEN; return norm([q * Math.cos(a) + .09 * (r() - .5), y + .09 * (r() - .5), q * Math.sin(a) + .09 * (r() - .5)]); }), P = D.map(d => mul(d, out(d)));
  for (let it = 0; it < 60; it++) { const S = P.map(() => [0, 0, 0]); for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) { const e = sub(P[i], P[j]), l = len(e); if (l < 12.4) { const k = .22 * (12.4 - l) / l; S[i] = mad(S[i], e, k); S[j] = mad(S[j], e, -k); } } P = P.map((p, i) => { const d = norm(add(p, S[i])); return mul(d, out(d)); }); }
  P = P.map(p => { const d = norm(add(p, [2.2 * (r() - .5), 2.2 * (r() - .5), 2.2 * (r() - .5)])); return mul(d, out(d)); });
  const kind = new Array(N).fill(0), CL = [[.35, .30, .89, 7], [-.75, .25, .55, 6], [.80, -.45, .40, 6], [-.30, -.62, .72, 5], [.55, .62, -.55, 6], [-.6, -.2, -.77, 5], [.1, -.7, -.7, 5]];   // (away from its long ends: they are the taller ones)
  for (const [x, y, z, n] of CL) { const c = norm([x, y, z]); P.map((p, i) => [dot(norm(p), c), i]).filter(e => !kind[e[1]]).sort((a, b) => b[0] - a[0]).filter((_, k) => k % 5 !== 3).slice(0, n).forEach(e => { kind[e[1]] = 1; }); }
  const gone = new Set(); while (gone.size < N - 340) { const i = Math.floor(r() * N); if (!kind[i]) gone.add(i); }
  P.forEach((p, i) => { if (gone.has(i)) return; const d = norm(p), nr = norm([d[0] / AX[0] ** 2, d[1] / AX[1] ** 2, d[2] / AX[2] ** 2]), a = r() * TAU, lean = (r() < .07 ? .16 + .16 * r() : .095 * Math.sqrt(-2 * Math.log(1 - .95 * r())) * .8), [u, v] = F.onb(nr), t = norm(mad(mad(nr, u, Math.sin(lean) * Math.cos(a)), v, Math.sin(lean) * Math.sin(a))), q = quatMul(quatFrom([0, 1, 0], t), quatAxis([0, 1, 0], r() * TAU)); spikes.push([...mul(d, len(p) - .5), ...q, kind[i], r(), r()]); });
  spikes.sort((a, b) => a[7] - b[7]); say('spikes:', spikes.filter(s => !s[7]).length, 'hooks', spikes.filter(s => s[7]).length, 'scissors; reach', Math.max(...spikes.map(s => len(add(s.slice(0, 3), quatRot(s.slice(3, 7), [0, s[7] ? 14.7 : 13.6, 0]))))).toFixed(1));
  let near = 1e9, sum = 0; for (let i = 0; i < spikes.length; i++) { let b = 1e9; for (let j = 0; j < spikes.length; j++) if (i !== j) b = Math.min(b, F.dist(spikes[i], spikes[j])); near = Math.min(near, b); sum += b; } say('nearest neighbours: least', near.toFixed(1), 'mean', (sum / spikes.length).toFixed(1));
}
arrays.spikes = Float32Array.from(spikes.flat()); meta.spike = 10; meta.hooks = spikes.filter(s => !s[7]).length; meta.pockets = META.ha.pockets; meta.sites = META.na.sites; meta.axes = AX; meta.ha = 13.6; meta.na = 14.7; meta.igg = { tip: META.igg.tip };

// the eight threads: beads on a string wound back on itself (4BBL's step and turn), a copying machine at one end; seven round one. Their lengths go by their letters (A/California/07/2009)
const NT = [2280, 2274, 2151, 1701, 1497, 1410, 982, 838], RC = 15.4; {
  const a = atoms('npa'), b0 = atoms('npb'), u = META.rnp, pol = atoms('pol'), rise = 10 * u.rise, k0 = Math.round((b0.y.reduce((s, v) => s + v, 0) / b0.n - a.y.reduce((s, v) => s + v, 0) / a.n) / rise), rods = [];
  const thin = (q, st) => { const o = { n: 0, x: [], y: [], z: [], el: [], tag: [] }; for (let i = 0; i < q.n; i += st) { for (const k of 'xyz') o[k].push(q[k][i]); o.el.push('C'); o.tag.push(q.tag[i]); o.n++; } return o; }, A = thin(a, 3), B = thin(b0, 3), PO = thin(pol, 3);
  const L = NT.map(n => Math.min(78, Math.max(34, n / 24 / 2 * u.rise + 8)));   // (a bead holds some 24 letters; two strands side by side; nm. The longest would be 140 nm: they are drawn no longer than the shell holds)
  NT.forEach((nt, i) => {
    const mid = i === 0, w = (i - 1) / 7 * TAU + .3, len_ = L[i], n = Math.round((len_ - 11) / u.rise), o = { n: 0, x: [], y: [], z: [], el: [], tag: [] };
    for (let k = 0; k < n; k++) for (const [q, d, tag] of [[A, 0, 0], [B, -k0, 1]]) { const t = -u.turn * (k + d) * -1, c = Math.cos(t), s = Math.sin(t); for (let j = 0; j < q.n; j++) { o.x.push(c * q.x[j] + s * q.z[j]); o.y.push(q.y[j] + rise * (k + d)); o.z.push(-s * q.x[j] + c * q.z[j]); o.el.push('C'); o.tag.push(tag); o.n++; } }
    const top = o.y.reduce((m, v) => Math.max(m, v), -1e9); for (let j = 0; j < PO.n; j++) { o.x.push(PO.x[j]); o.y.push(PO.y[j] + top + 38); o.z.push(PO.z[j]); o.el.push('C'); o.tag.push(2); o.n++; }
    const lo = o.y.reduce((m, v) => Math.min(m, v), 1e9), hi = o.y.reduce((m, v) => Math.max(m, v), -1e9); for (let j = 0; j < o.n; j++) o.y[j] -= (lo + hi) / 2;
    const R_ = mid ? 0 : RC, at = [R_ * Math.cos(w), 4 + (39 - len_ / 2) * (i % 2 ? .35 : -.2) * (mid ? 0 : 1), R_ * Math.sin(w)], q = quatMul(quatAxis([Math.cos(w * 2), 0, Math.sin(w * 2)], mid ? .02 : .05), quatAxis([0, 1, 0], w * 3)); rods.push(...at, ...q, (hi - lo) / 10);
    const pa = lin('#dd8278'), pb = lin('#f0b0a6'), pp = lin('#b5455e'); body('rnp' + i, { atoms: o, cell: 5, blur: 6.5, iso: .30, tris: [3600, 1800, 1000, 260], reach: 6, paint: (p, nn, ao, tag) => mul(tag === 2 ? pp : tag ? pb : pa, grain(p, .10, .35)) });
  });
  arrays.rods = Float32Array.from(rods); meta.rods = 'x y z (middle), turn (x y z w), length'; say('rods', L.map(v => v.toFixed(0)).join(' '));
}

// ========================================================================= the basket ==
// three-legged pins (clathrin) on a cage worked out in virus-atoms.py: each leg along one strut, a knee at the next corner, along the next strut, then a round end inwards. One mesh of all of
// them round the bubble's middle; arrays.pinOf: which pin a point belongs to; arrays.pins: each pin's corner. Kept: all behind the cut (z < 6), and in front only a low rim, as an egg cup's
if (want('basket')) {
  const G = META.cage, V = G.v, E = G.e, R0 = G.R, legs = [], pins = [], pinOf = [], cream = lin('#d8d0c0'), grey = lin('#a59c94'), kept = v => { const p = mul(v, R0); return p[1] < .93 * R0 && (p[2] < 6 || p[1] + .55 * p[2] < -34); };
  const octa = R => F.mesh([R, 0, 0, -R, 0, 0, 0, R, 0, 0, -R, 0, 0, 0, R, 0, 0, -R], [0, 2, 4, 4, 2, 1, 1, 2, 5, 5, 2, 0, 4, 3, 0, 1, 3, 4, 5, 3, 1, 0, 3, 5], { nrm: [1, 0, 0, -1, 0, 0, 0, 1, 0, 0, -1, 0, 0, 0, 1, 0, 0, -1] });
  const next = (a, b) => { const o = norm(V[b]), d = sub(V[a], V[b]), [x, y] = E[b].filter(k => k !== a), s = k => dot(cross(d, sub(V[k], V[b])), o); return s(x) > s(y) ? x : y; };   // (always the same way round: the pin has a hand)
  V.forEach((v, i) => { if (!kept(v)) return; const id = pins.length; pins.push(mul(v, R0));
    const parts = E[i].map(b => { const c = next(i, b), O = norm(v), off = (p, q, k) => mul(cross(norm(p), norm(sub(q, p))), k), P = [], up = (p, R) => mul(norm(p), R); const A = v, B = V[b], D = V[c], s1 = off(A, B, .016), s2 = off(B, D, -.016);
      P.push(up(A, R0 + 2.2), up(add(mix3(A, B, .35), s1), R0 + 2.0), up(add(mix3(A, B, .78), s1), R0 + 1.2), up(add(mix3(B, D, .06), mul(add(s1, s2), .5)), R0 - .4), up(add(mix3(B, D, .40), s2), R0 - 1.4), up(add(mix3(B, D, .74), s2), R0 - 3.4), up(add(mix3(B, D, .88), mul(s2, 1.6)), R0 - 7.6)); const end = up(add(mix3(B, D, .90), mul(s2, 1.8)), R0 - 9.6);
      const leg = F.sweep(P, { sides: 3, rows: [0, .2, .42, .52, .72, .9, 1], ends: 1, taper: [0, 0], section: u => 1.6 - .3 * u }), knob = octa(2.7); for (let k = 0; k < F.count(knob); k++) { const p = add(F.at(knob.pos, k), end); knob.pos.set(p, 3 * k); } delete leg.uv; delete leg.tan; delete leg.cut; return F.merge([leg, knob]); });
    const hub = octa(3.0); for (let k = 0; k < F.count(hub); k++) { const q = F.at(hub.pos, k), o = norm(v), d = dot(q, o); hub.pos.set(add(mad(q, o, -.45 * d), mul(o, R0 + 2.4)), 3 * k); }
    const m = F.merge([...parts, hub]); for (let k = 0; k < F.count(m); k++) { const rr = len(F.at(m.pos, k)); m.col.set(mul(mixc(grey, cream, smooth(R0 - 9, R0 + 2, rr)), .9 + .2 * ((id * .618) % 1)), 3 * k); m.ao[k] = mix(.45, 1, smooth(R0 - 11, R0 + 3, rr)); m.sun[k] = 1; m.rough[k] = .7; } legs.push(m); for (let k = 0; k < F.count(m); k++) pinOf.push(id); });
  const all = F.merge(legs); all.patched = true;   // (its points keep their order: pinOf counts them)
  meshes.basket = [all]; arrays.pins = Float32Array.from(pins.flat()); arrays.pinOf = Uint8Array.from(pinOf); meta.pins = pins.length; say('basket:', pins.length, 'pins', F.tris(all));
}
function mix3(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }

// ========================================================================= the sugars ==
// a tree stands straight along y from its foot: the shader bends it. m.thick 1: a tip (the sugar the hook takes, sialic acid), 0: the rest. tree: a stalk with side twigs; fork: a stem that opens into a few arms
{
  const stalk = lin('#d99f90'), twig = lin('#f0cdb6'), honey = lin('#ffd3a0'), tipR = 1.25, oct = (p, R) => { const m = F.mesh([...add(p, [R, 0, 0]), ...add(p, [-R, 0, 0]), ...add(p, [0, R, 0]), ...add(p, [0, -R, 0]), ...add(p, [0, 0, R]), ...add(p, [0, 0, -R])], [0, 2, 4, 4, 2, 1, 1, 2, 5, 5, 2, 0, 4, 3, 0, 1, 3, 4, 5, 3, 1, 0, 3, 5], { nrm: [1, 0, 0, -1, 0, 0, 0, 1, 0, 0, -1, 0, 0, 0, 1, 0, 0, -1] }); m.col.fill(1); for (let i = 0; i < 6; i++) { m.col.set(honey, 3 * i); m.thick[i] = 1; m.rough[i] = .42; } return m; };
  const tube = (P, w0, w1, sides, rows, col) => { const m = F.sweep(P, { sides, rows, ends: 1, taper: [0, w1 * .8], section: u => (mix(w0, w1, u)) * (1 + .16 * Math.sin(u * rows * 3.1)) }); delete m.uv; delete m.tan; delete m.cut; for (let i = 0; i < F.count(m); i++) { m.col.set(col, 3 * i); m.thick[i] = 0; m.rough[i] = .62; } return m; };
  const tree = (seed, H, n, fine) => { const q = rng(seed), L = [tube([[0, 0, 0], [.4, H * .3, .3], [-.3, H * .65, -.4], [.1, H, .1]], .80, .50, 3, fine ? 7 : 4, stalk), oct([.1, H, .1], tipR * 1.1)]; for (let i = 0; i < n; i++) { const y = H * (.16 + .84 * (i + .6 * q()) / n), a = i * 2.4 + q(), l = 2.3 + 2.4 * q(), d = [Math.cos(a), .35 + .5 * q(), Math.sin(a)], e = [d[0] * l, y + d[1] * l, d[2] * l]; L.push(tube([[0, y, 0], [e[0] * .55, y + d[1] * l * .35, e[2] * .55], e], .50, .40, 3, 1, twig)); if (q() < .85) L.push(oct(e, tipR)); } return F.merge(L); };
  const fork = (seed, H, n, fine) => { const q = rng(seed), y0 = H * .45, L = [tube([[0, 0, 0], [.3, y0 * .5, 0], [0, y0, 0]], .72, .55, 3, fine ? 3 : 2, stalk)]; if (n > 2) L.push(tube([[0, y0, 0], [.2, y0 + (H - y0) * .5, .2], [0, H, 0]], .5, .42, 3, 1, twig), oct([0, H, 0], tipR)); for (let i = 0; i < n; i++) { const a = i / n * TAU + q(), s = 2.2 + 1.8 * q(), e = [Math.cos(a) * s, y0 + (H - y0) * (.75 + .3 * q()), Math.sin(a) * s]; L.push(tube([[0, y0, 0], [e[0] * .75, y0 + (e[1] - y0) * .4, e[2] * .75], e], .52, .42, 3, fine ? 2 : 1, twig)); L.push(oct(e, tipR)); } return F.merge(L); };
  const put = (n, f) => { meshes[n] = [f(true), f(false)]; for (const m of meshes[n]) { m.ao.fill(1); m.sun.fill(1); for (let i = 0; i < F.count(m); i++) m.ao[i] = mix(.55, 1, smooth(0, 9, m.pos[3 * i + 1])); } say(n, meshes[n].map(F.tris).join(', ')); };
  put('tree0', f => tree(3, 27, f ? 12 : 5, f)); put('tree1', f => tree(8, 21, f ? 10 : 4, f)); put('fork0', f => fork(4, 11, f ? 4 : 3, f)); put('fork1', f => fork(9, 8, f ? 3 : 2, f)); put('stub', f => fork(12, 4.4, 2, false));
}
images.tiles = fs.readFileSync(path.join(SRC, 'tiles.png')); meta.tiles = META.tiles.size;
if (!ONLY) write('virus', { meshes, arrays, images, meta }); else say('nothing written');
