// The forest that votes: some forty thin branching trees of glass, no two alike, grown once here and kept as their pieces (data/grove.bin). An
// illustration, not the study's forest: the study's own trees are far bigger, and how many there are is not said.
// A tree is a decision tree drawn as a tree: every fork is one question with two ways, every end a leaf with a kind. The forks are uneven, as in
// a real one; a branch is as thick as the number of ends it carries asks. Units: metres; the wearer's floor is at 0, 0, 0, looking to -z.
//   seg    a piece of branch: 16 numbers: A xyz, radius; B xyz, radius; the way it sets off xyz, how far from the foot it begins; the way it ends xyz, how far it ends
//   key    12 numbers: a piece's tree, its first end, the end after its last, a chance number; its parent's first and last end; 0 branch, 1 with a bud, 2 root; its level; its parent's radius
//   leaf   an end: place xyz, its tree; its direction xyz, its kind (0 to 3: OVARY3D_DATA.KEYS)
//   meta   trees: { x, z, y, h, n (ends), r, from (its first end in leaf), forks: per end the places of the forks on its way }, order of the pieces by how near they stand
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { F, write } from './lib.mjs';
const { rng } = F;
const pack = (W, H, px) => { const f = path.join(os.tmpdir(), 'grove-far-' + process.pid + '.webp'); execFileSync('convert', ['-size', `${W}x${H}`, '-depth', '8', 'gray:-', '-define', 'webp:method=6', '-quality', '52', f], { input: Buffer.from(Uint8Array.from(px, v => Math.round(255 * Math.min(1, v)))), maxBuffer: 1 << 28 }); return fs.readFileSync(f); };
const V = { add: (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  norm: a => { const l = Math.hypot(...a) || 1; return a.map(x => x / l); }, mix: (a, b, t) => a.map((x, i) => x + (b[i] - x) * t),
  turn: (v, k, a) => { const c = Math.cos(a), s = Math.sin(a), d = V.dot(k, v), x = V.cross(k, v); return v.map((e, i) => e * c + x[i] * s + k[i] * d * (1 - c)); } };
// the ground's rise and fall (metres), the same lines as in the set
const rise = (x, z) => .045 * Math.sin(1.3 * x + .7) * Math.cos(1.1 * z - .4) + .026 * Math.sin(2.9 * x - 1.2 * z + 2) + .015 * Math.sin(5.1 * z + 1.7 * x);
const EYE = [0, 1.3, .5], D2R = Math.PI / 180;
// ---------------------------------------------------------------- where they stand
// by hand near the wearer (x, z, height, ends), then scattered with room between them, taller further out
const NEAR = [
  [1.30, -1.62, 2.45, 62], [-1.62, -2.05, 2.85, 66], [-1.75, .25, 2.7, 58], [1.62, .30, 2.8, 58], [1.25, 2.15, 2.8, 52], [-1.25, 2.45, 2.7, 52],
  [.62, -3.75, 3.2, 60], [-.95, -4.1, 3.5, 60], [2.75, -3.2, 3.4, 54], [-3.05, -3.1, 3.6, 54], [3.35, -1.2, 3.3, 46], [-3.2, -.95, 3.4, 46], [3.1, 1.9, 3.4, 42], [-2.9, 2.0, 3.5, 42],
];
const spots = NEAR.map(([x, z, h, n]) => ({ x, z, h, n }));
{ const r = rng(41); for (let i = 0; spots.length < 42 && i < 9000; i++) { const a = r() * Math.PI * 2, d = 4.4 + 5.4 * Math.sqrt(r()), x = Math.sin(a) * d, z = -Math.cos(a) * d; if (Math.abs(x) < .45 && z < -4) continue; if (spots.every(s => Math.hypot(s.x - x, s.z - z) > 1.45 + .06 * d)) spots.push({ x, z, h: 3.1 + r() * 1.6 + .1 * d, n: Math.round(32 + r() * 8) }); } }
// ---------------------------------------------------------------- how one grows
const segs = [], keys = [], leaves = [], trees = [];
spots.forEach((sp, ti) => {
  const r = rng(977 + 61 * ti), R = (a, b) => a + (b - a) * r(), { x, z, h, n: N } = sp, dist = Math.hypot(x, z), y0 = rise(x, z), base = [x, y0 - .03, z], face = V.norm([EYE[0] - x, 0, EYE[2] - z]);
  const lean = V.norm([R(-.09, .09), 1, R(-.09, .09)]), thick = (.021 + .0052 * h) * R(.92, 1.1), spread = R(.85, 1.15), T = { x, z, y: +y0.toFixed(4), h, n: N, r: thick, from: leaves.length, forks: [] };
  const rad = n => thick * Math.pow(n / N, 1 / 1.82) + .0012, own = []; let next = 0;
  const kinds = []; for (let i = 0; i < N; i++) kinds.push(0);   // (given below)
  function grow(P, D, Ta, n, s, plane, level, up, path) {
    const L = h * (level ? .34 * Math.pow(n / N, .40) + .035 : .27 * R(.85, 1.2)) * R(.8, 1.22), last = n === 1;
    let D1 = V.norm(V.add(V.add(D, [R(-1, 1), R(-.5, 1), R(-1, 1)], level ? .2 : .1), [0, 1, 0], last ? .34 : level ? .16 : .1));
    const Q = V.add(P, V.norm(V.add(V.add(Ta, D, .9), D1, 1.1)), L), lo = next, mine = own.length, r0 = rad(n), r1 = last ? Math.max(.0030, r0 * .8) : rad(n) * .94;
    own.push(null);
    if (last) { const i = next++; leaves.push([...Q, ti, ...D1, 0]); T.forks[i] = path.map(v => +v.toFixed(3)); }
    else {
      let a = Math.max(1, Math.min(n - 1, Math.round(n * (r() < .22 ? R(.12, .28) : R(.34, .66))))); if (r() < .5) a = n - a;
      let lat = V.norm(V.cross(D1, plane)); if (V.dot(lat, V.cross(face, [0, 1, 0])) < 0) lat = lat.map(v => -v);   // (lat: to the viewer's left)
      const kid = (m, side) => { const q = m / n, ang = (15 + 40 * Math.pow(1 - q, 1.1)) * R(.85, 1.2) * spread * D2R, d = V.norm(V.add(V.add(D1.map(v => v * Math.cos(ang)), lat, side * Math.sin(ang)), [0, 1, 0], .10)), pl = V.norm(V.mix(V.turn(plane, d, (r() < .5 ? -1 : 1) * R(28, 78) * D2R), face, .22)); return [d, D1, pl, m]; };
      const A = kid(a, 1), B = kid(n - a, -1), se = s + L, p2 = [...path, se];
      grow(Q, A[0], A[1], A[3], se, A[2], level + 1, [lo, n, r1], p2); grow(Q, B[0], B[1], B[3], se, B[2], level + 1, [lo, n, r1], p2);
    }
    own[mine] = { seg: [...P, r0, ...Q, r1, ...Ta, s, ...D1, s + L], key: [ti, lo, next, r(), up ? up[0] : 0, up ? up[0] + up[1] : N, last ? 1 : 0, level, up ? up[2] : r0, last ? next - 1 : 0, 0, 0], near: Math.hypot((P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2 - 1.3, (P[2] + Q[2]) / 2), r: r0 };
  }
  grow(base, lean, lean, N, 0, V.norm(V.add(face, [R(-.3, .3), 0, R(-.3, .3)])), 0, null, []);
  // the kinds of its ends: neighbours are often alike, all four are there
  { let k = Math.floor(r() * 4); const c = [0, 0, 0, 0]; for (let i = 0; i < N; i++) { if (r() < .55) k = Math.floor(r() * 4); if (i < 4 * 0) k = i; leaves[T.from + i][7] = k; c[k]++; } for (let k2 = 0; k2 < 4; k2++) if (!c[k2]) leaves[T.from + Math.floor(r() * N)][7] = k2; }
  for (const o of own) { o.key[10] = y0; if (o.key[6] === 1) o.key[9] = leaves[T.from + o.key[9]][7]; segs.push(o); } trees.push(T);
});
// ---------------------------------------------------------------- three bands, by how large a piece looks from the seat (and the page's camera, close by)
const band = o => { const w = o.r / Math.max(.8, o.near); return w > .009 ? 0 : o.near < 5.6 ? 1 : 2; };
// ---------------------------------------------------------------- the forest further off: the same trees, as a strip round the horizon in three distances (one over the other), soft with mist
let FAR;
{ const W = 3072, H = 448, LO = -5, HI = LO + H / W * 360, px = new Float32Array(3 * W * H), r = rng(77), of = trees.map(() => []); for (const o of segs) of[o.key[0]].push(o);
  const line = (ch, x0, y0, r0, x1, y1, r1, k) => { const m = Math.max(r0, r1) + 1.2, X0 = Math.floor(Math.min(x0, x1) - m), X1 = Math.ceil(Math.max(x0, x1) + m), Y0 = Math.max(0, Math.floor(Math.min(y0, y1) - m)), Y1 = Math.min(H - 1, Math.ceil(Math.max(y0, y1) + m)), dx = x1 - x0, dy = y1 - y0, dd = dx * dx + dy * dy || 1e-6;
    for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) { const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / dd)), R = r0 + (r1 - r0) * t, d = Math.hypot(x - x0 - dx * t, y - y0 - dy * t), a = Math.min(1, 2 * R) * Math.max(0, Math.min(1, Math.max(.5, R) + .5 - d)) * k, o = (ch * H + y) * W + ((x % W) + W) % W; if (a > px[o]) px[o] = a; } };
  [[34, 10.5, 13.5], [58, 14.5, 19], [96, 20, 30]].forEach(([n, d0, d1], ch) => { for (let i = 0; i < n; i++) {
    const q = Math.floor(r() * trees.length), T = trees[q], a0 = (i + r()) / n * Math.PI * 2, d = d0 + (d1 - d0) * r(), tw = r() * 6.283, c = Math.cos(tw), sn = Math.sin(tw), big = 1.15 + .5 * r(), bx = d * Math.sin(a0), bz = -d * Math.cos(a0);
    const at = (x, y, z) => { const u = (x - T.x) * big, w = (z - T.z) * big, X = bx + u * c - w * sn, Z = bz + u * sn + w * c, D = Math.hypot(X, Z); let a = Math.atan2(X, -Z) - a0; a -= 2 * Math.PI * Math.round(a / (2 * Math.PI)); return [(a0 + a) / (2 * Math.PI) * W, H - 1 - (Math.atan2((y - T.y) * big - 1.35, D) * 180 / Math.PI - LO) / (HI - LO) * H, W / (2 * Math.PI) / D]; };
    for (const o of of[q]) { const g = o.seg; let P = null; for (let j = 0; j <= 4; j++) { const t = j / 4, t2 = t * t, t3 = t2 * t, L = Math.hypot(g[4] - g[0], g[5] - g[1], g[6] - g[2]) * 1.05, C = [0, 1, 2].map(k => g[k] * (2 * t3 - 3 * t2 + 1) + g[8 + k] * L * (t3 - 2 * t2 + t) + g[4 + k] * (3 * t2 - 2 * t3) + g[12 + k] * L * (t3 - t2)), S = at(...C), R = (g[3] + (g[7] - g[3]) * t) * big * S[2] * 1.15; if (P) line(ch, P[0], P[1], P[3], S[0], S[1], R, 1); P = [...S, R]; } } } });
  FAR = pack(W, 3 * H, px); }
const all = [0, 1, 2].map(b => segs.filter(o => band(o) === b)), list = all.flat();
const seg = new Float32Array(list.length * 16), key = new Float32Array(list.length * 12);
list.forEach((o, i) => { seg.set(o.seg, 16 * i); key.set(o.key, 12 * i); });
const leaf = new Float32Array(leaves.length * 8); leaves.forEach((l, i) => leaf.set(l, 8 * i));
console.log(`${trees.length} trees, ${segs.length} pieces in bands of ${all.map(a => a.length)}, ${leaves.length} ends`);
write('grove', { images: Object.fromEntries([['far', FAR], ...['square', 'square-mask', 'moss'].map(k => [k, fs.readFileSync(new URL(`./grove-${k}.webp`, import.meta.url))])]), arrays: { seg, key, leaf }, meta: { bands: all.map(a => a.length), trees: trees.map(t => ({ ...t, x: +t.x.toFixed(4), z: +t.z.toFixed(4), h: +t.h.toFixed(3), r: +t.r.toFixed(4) })) } });
