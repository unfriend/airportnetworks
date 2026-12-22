// The Earth, the land from the Alps to Vienna, the Danube and the air round it, for All the way in 3 (sets/globe.js,
// sets/region.js): writes data/earth.bin. Everything is made from real pictures and heights (earth-fetch.mjs gets them,
// src/notes/S1.md says whose they are); no source file is in the repository.
//   node packages/dive3/src/models/earth-fetch.mjs <folder>
//   node tools/forms/run.mjs packages/dive3/src/models/earth.mjs --src <folder> --cache <folder>
import { bake, lights, sources, heightAt, vOf, W, H } from './earth-bake.mjs';
import { ground, plain, spot, drawn } from './earth-mesh.mjs';
import { SHAPES, N, look, body, sky } from './earth-cloud.mjs';
import { DANUBE } from './earth-danube.mjs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url), { PL } = require('../sets/places.js'), folder = () => process.argv[process.argv.indexOf('--src') + 1];
const PICS = ['bm-1024', 'bm-4096', 'bm-world', 's2-64', 's2-256', 's2-1024', 'cloud-world', 'night-640', 'night-world'].map(n => n + '.ppm'), DEMS = ['h-64', 'h-256', 'h-1024', 'h-4096', 'h-world'].map(n => n + '.dem');
const LAND = 6.3e5, BALL = 6371000, TILE = 512;   // metres a unit of the region and of the globe; rows of a tile

export default {
  file: 'earth', unit: 1, f32: true,
  models: {
    'earth.day': { src: [...PICS, ...DEMS], build(F) {
      F.src('bm-world.ppm'); const B = bake(folder()), C = B.day.rgb, L = B.day.light, day = F.image(W, H, (u, v, x, y) => { const k = y * W + x; return [C[0][k], C[1][k], C[2][k], Math.min(.998, Math.sqrt(Math.max(0, L[k]) / 4))]; }), w = 1152, h = 1728, D = lights(B, w, h);
      return { closed: false, maps: { 'earth.day': { col: day, q: .84 }, 'earth.dusk': { col: F.image(w, h, (u, v, x, y) => { const k = 4 * (y * w + x); return [D[k], D[k + 1], D[k + 2], Math.min(.998, D[k + 3])]; }), q: .84 } } };
    } },
    // fields, woods and lanes finer than the round picture holds under your own feet: 24 km of the real country north-east of Vienna,
    // light against dark only, its edges laid over one another so that it repeats
    'earth.grain': { src: ['s2-64.ppm'], closed: false, build(F) {
      F.src('s2-64.ppm'); const P = sources(folder()).p('s2-64'), n = 512, e = 96, m = n + e, G = new Float32Array(m * m), v = [], d = 24000 / n; for (let y = 0; y < m; y++) for (let x = 0; x < m; x++) { const g = PL.latlon(4500 + x * d, 33500 - y * d); P.at(g[0], g[1], d / 111195, v); G[y * m + x] = Math.log(.012 + .3 * v[0] + .59 * v[1] + .11 * v[2]); }
      const T = new Float32Array(n * n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const a = x < e ? x / e : 1, b = y < e ? y / e : 1, q = (i, j) => G[j * m + i], r = j => a * q(x, j) + (1 - a) * q(Math.min(m - 1, x + n), j); T[y * n + x] = (b * r(y) + (1 - b) * r(Math.min(m - 1, y + n))); }
      const soft = (A, w) => { const o = new Float32Array(n * n), t = new Float32Array(n * n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let s = 0; for (let i = -w; i <= w; i++) s += A[y * n + ((x + i + n) % n)]; t[y * n + x] = s / (2 * w + 1); } for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let s = 0; for (let i = -w; i <= w; i++) s += t[((y + i + n) % n) * n + x]; o[y * n + x] = s / (2 * w + 1); } return o; };
      const lo = soft(soft(T, 20), 20); let sd = 0; for (let k = 0; k < n * n; k++) sd += (T[k] - lo[k]) ** 2; sd = Math.sqrt(sd / n / n);
      return { maps: { 'earth.grain': { col: F.image(n, n, (u, w, x, y) => { const k = y * n + x, g = .5 + .5 * Math.tanh((T[k] - lo[k]) / sd / 1.8) * .9; return [g, g, g]; }), q: .72 } }, checks: [{ ok: true, say: `the grain's own spread ${sd.toFixed(2)}` }] };
    } },
    'earth.land': { src: DEMS, closed: false, build(F) {
      F.src('h-64.dem'); const S = sources(folder()), say = [], g = ground(S.dems, 0, 5 * TILE, [{ u: 1.6e6, tris: 9000 }, { u: 4.5e5, tris: 22000 }, { u: 1.4e5, tris: 40000 }, { u: 4.4e4, tris: 56000 }, { u: 1.3e4, tris: 56000, from: 8000 }, { u: 2.5e3, tris: 24000, from: 8000 }, { u: 3e2, tris: 10000, from: 8000 }], LAND, m => say.push({ ok: true, say: m }));
      // the heights the shared places stand on: 129 x 129 over 128 km, whole metres over the sea, the spot at 160
      const n = 129, half = 64000, h = []; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const p = PL.latlon((i - 64) * 1000, (j - 64) * 1000); h.push(i === 64 && j === 64 ? 160 : Math.round(heightAt(S.dems, p[0], p[1], .007))); }
      return { mesh: [g.mesh], checks: say, anchors: { ground: { n, half, h }, 'earth.land': g.ranges } };
    } },
    'earth.globe': { closed: false, build() { const say = [], g = ground(null, 5 * TILE, 7 * TILE, [{ u: 1e7, tris: 5600, cap: true }], BALL, m => say.push({ ok: true, say: m })); return { mesh: [g.mesh], checks: say }; } },
    // the river: a ribbon whose two edges lie on its middle line; the set draws them apart (its width, but never under a pixel or so)
    'earth.river': { src: DEMS, closed: false, build(F) {
      F.src('h-64.dem'); const S = sources(folder()); let P = []; for (let i = 0; i < DANUBE.length; i += 2) P.push(PL.m(DANUBE[i] / 1e4, DANUBE[i + 1] / 1e4)); P = P.filter(p => Math.hypot(...p) < 1.1e6);
      // (within 8 km it is the line the city's own river follows, PL.danube, some 1 km from the true one; from there to 20 km it comes over)
      { const C = PL.danube(), near = p => { let b = 1e18, q = p; for (let i = 1; i < C.length; i++) { const [ax, ay] = C[i - 1], dx = C[i][0] - ax, dy = C[i][1] - ay, t = Math.min(1, Math.max(0, ((p[0] - ax) * dx + (p[1] - ay) * dy) / (dx * dx + dy * dy))), x = ax + t * dx, y = ay + t * dy, d = (x - p[0]) ** 2 + (y - p[1]) ** 2; if (d < b) { b = d; q = [x, y]; } } return q; };
        const fine = []; P.forEach((p, i) => { if (i) { const o = P[i - 1], n = Math.min(Math.hypot(...p), Math.hypot(...o)) < 24000 ? Math.ceil(Math.hypot(p[0] - o[0], p[1] - o[1]) / 250) : 1; for (let k = 1; k < n; k++) fine.push([o[0] + (p[0] - o[0]) * k / n, o[1] + (p[1] - o[1]) * k / n]); } fine.push(p); }); P = fine.map(p => { const r = Math.hypot(...p); if (r > 20000) return p; const k = r < 8500 ? 1 : 1 - (r - 8500) / 11500, w = k * k * (3 - 2 * k), q = near(p); return [p[0] + (q[0] - p[0]) * w, p[1] + (q[1] - p[1]) * w]; }); }
      // (rounded: the corners cut off three times over near by, where a bend is seen as one)
      for (let n = 0; n < 3; n++) { const O = [P[0]]; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], r = Math.hypot(...b); if (r > 140000 || Math.hypot(b[0] - a[0], b[1] - a[1]) < 120 + r / 260) O.push(b); else O.push([a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25], [a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75]); } P = O; }
      const hs = P.map(p => { const g = PL.latlon(p[0], p[1]), r = Math.hypot(...p); return Math.min(heightAt(S.dems, g[0], g[1], .003), heightAt(S.dems, g[0], g[1], .003 + r * 2e-8)); }); for (let i = 1; i < hs.length; i++) hs[i] = Math.min(hs[i], hs[i - 1]);   // (it never runs uphill)
      const pos = [], nrm = [], uv = [], kind = [], tan = [], idx = [], inner = [], q = []; P.forEach((p, i) => {
        const r = Math.hypot(...p), a = Math.atan2(p[0], p[1]); spot(r, a, drawn(hs[i], r), q); const b = P[Math.max(0, i - 1)], c = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(c[0] - b[0], c[1] - b[1]) || 1, up = [q[0], q[1] + BALL, q[2]].map(v => v / BALL), d = [(c[0] - b[0]) / l, 0, -(c[1] - b[1]) / l], k = d[0] * up[0] + d[2] * up[2];
        for (const s of [0, 1]) { pos.push(...q.map(v => v / LAND)); nrm.push(...up); uv.push(((a / (2 * Math.PI)) % 1 + 1) % 1, Math.max(0, vOf(r))); kind.push(1, 255 * s, 0, Math.round(127 + 80 * Math.sin(i * .37) * Math.cos(i * .083 + 1))); tan.push(d[0] - k * up[0], -k * up[1], d[2] - k * up[2]); }
        if (i) { const o = 2 * i; (Math.max(r, Math.hypot(...P[i - 1])) < 8050 ? inner : idx).push(o - 2, o, o + 1, o - 2, o + 1, o - 1); }
      });
      const outer = idx.length; idx.push(...inner);
      return { anchors: { 'earth.river': { hole: outer, count: idx.length } }, mesh: [Object.assign(plain({ pos: Float32Array.from(pos), nrm: Float32Array.from(nrm), uv: Float32Array.from(uv), idx, kind: Uint8Array.from(kind) }), { tan: Float32Array.from(tan) })] };
    } },
    // the evening's small clouds: three shapes, and where each copy stands (a unit of a shape is half a cloud's width)
    ...Object.fromEntries(Array.from({ length: SHAPES }, (_, k) => [`earth.cloud${k}`, { closed: false, build(F) {
      const m = body(k, 24, 7), q = [], list = sky().filter(c => c.shape === k).map(c => ({ p: spot(c.r, Math.atan2(c.x, c.y), c.base, q).map(v => v / LAND), s: c.half / LAND, q: [0, Math.sin(c.turn / 2), 0, Math.cos(c.turn / 2)], tint: [1, 1, 1, 1] }));
      return { mesh: [plain(m)], crowds: { [`earth.clouds${k}`]: F.crowd(list, { of: `earth.cloud${k}`, leave: () => [5.35, 3.05] }) }, ...(k ? {} : { maps: { 'earth.puff': { col: (P => F.image(N * SHAPES, N, (u, v, x, y) => { const o = 3 * (y * N + x % N), A = P[x / N | 0]; return [A[o], A[o + 1], A[o + 2]]; }))(Array.from({ length: SHAPES }, (_, i) => look(i))), q: .84 } } }) };
    } }])),
    // the air at the Earth's edge: a ring the set lays round the limb as each eye sees it. uv: round it, and how high
    'earth.air': { closed: false, build() {
      const A = 144, HI = [0, .07, .13, .18, .23, .28, .34, .4, .47, .55, .64, .74, .86, 1], pos = [], nrm = [], uv = [], idx = []; for (let i = 0; i <= A; i++) for (let j = 0; j < HI.length; j++) { const a = 2 * Math.PI * i / A; pos.push(Math.sin(a) * (1 + .02 * HI[j]), 0, -Math.cos(a) * (1 + .02 * HI[j])); nrm.push(0, 1, 0); uv.push(i / A, HI[j]); if (i && j) { const k = i * HI.length + j; idx.push(k, k - 1, k - HI.length, k - 1, k - HI.length - 1, k - HI.length); } }
      return { mesh: [plain({ pos: Float32Array.from(pos), nrm: Float32Array.from(nrm), uv: Float32Array.from(uv), idx, kind: Uint8Array.from({ length: pos.length / 3 * 4 }, (_, i) => (i % 4 ? 0 : 2)) })] };
    } },
  },
};
