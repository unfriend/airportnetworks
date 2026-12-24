// The Earth, the land from the Alps to Vienna, the Danube and the air round it, for All the way in 3 (sets/globe.js,
// sets/region.js): writes data/earth.bin. Everything is made from real pictures and heights (earth-fetch.mjs gets them,
// src/notes/S1.md says whose they are); no source file is in the repository.
//   node packages/dive3/src/models/earth-fetch.mjs <folder>
//   node tools/forms/run.mjs packages/dive3/src/models/earth.mjs --src <folder> --cache <folder>
import { bake, split, lights, lamps, fields, sources, heightAt, vOf, W, H, W1, H1 } from './earth-bake.mjs';
import { ground, plain, spot, drawn } from './earth-mesh.mjs';
import { CELLS, N, look, mesh as clouds } from './earth-cloud.mjs';
import { DANUBE } from './earth-danube.mjs';
import { middle, strip, HALF, ROWS, FAR } from './earth-river.mjs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url), { PL } = require('../sets/places.js'), folder = () => process.argv[process.argv.indexOf('--src') + 1];
const PICS = ['g-col', 'g-sky', 'g-dat', 'g-near', 'g-wet', 'air-round', 's2-64', 's2-256', 's2-1024', 'night-640', 'night-world'].map(n => n + '.ppm'), DEMS = ['h-64', 'h-256', 'h-1024', 'h-4096', 'h-world'].map(n => n + '.dem');
const LAND = 6.3e5, BALL = 6371000, TILE = 512;   // metres a unit of the region and of the globe; rows of a tile

// the land and its levels, once for all who ask
const LEVELS = [{ u: 1.6e6, tris: 9000 }, { u: 4.5e5, tris: 22000 }, { u: 1.4e5, tris: 40000 }, { u: 4.4e4, tris: 56000 }, { u: 1.3e4, tris: 52000 }, { u: 2.5e3, tris: 24000, from: 8000 }, { u: 3e2, tris: 10000, from: 8000 }];
let made = null; const land = dems => { if (made) return made; const say = [], g = ground(dems, 0, 5 * TILE, LEVELS, LAND, m => say.push({ ok: true, say: m })); g.say = say; return (made = g); };

export default {
  file: 'earth', unit: 1, f32: true,
  models: {
    // the round picture, in two (earth-bake.mjs, split): colour and light, and the fine shares of brightness; and the lights of the night side
    'earth.day': { src: [...PICS, ...DEMS], build(F) {
      F.src('g-col.ppm'); const B = bake(folder()), P = split(B.day), C = P.rgb, w = 960, h = 1440, D = lights(B, w, h), one = (n, m, A) => F.image(n, m, (u, v, x, y) => { const q = A[y * n + x]; return [q, q, q]; }, { raw: true });
      return { closed: false, maps: { 'earth.day': { col: F.image(W1, H1, (u, v, x, y) => { const k = y * W1 + x; return [C[0][k], C[1][k], C[2][k], Math.min(.998, Math.sqrt(Math.max(0, P.light[k]) / 4))]; }), q: .88 }, 'earth.fine.r': { col: one(W, H, P.fine), q: .80 }, 'earth.dusk.r': { col: one(w, h, D), q: .84 } } };
    } },
    // the lamps inside 1,900 km as points: colour, how bright (its size, a share of the set's), its own chance
    'earth.lamps': { src: ['night-world.ppm', 'night-640.ppm', ...DEMS], closed: false, build(F) {
      F.src('night-world.ppm'); const S = sources(folder()), L = lamps(S, 7600), n = L.length, m = { pos: new Float32Array(3 * n), nrm: new Float32Array(3 * n), uv: new Float32Array(2 * n), idx: [0, 1, 2], kind: new Uint8Array(4 * n) }, col = new Float32Array(3 * n), rough = new Float32Array(n), q = [];
      L.forEach(([a, r, l, f, c], i) => { const g = PL.latlon(r * Math.sin(a), r * Math.cos(a)); spot(r, a, drawn(heightAt(S.dems, g[0], (g[1] + 540) % 360 - 180, .01 + r * 6e-8), r), q); const u = [q[0], q[1] + BALL, q[2]], k = Math.hypot(...u); for (let c = 0; c < 3; c++) { m.pos[3 * i + c] = q[c] / LAND; m.nrm[3 * i + c] = u[c] / k; col[3 * i + c] = [1, .60 + .22 * f, .24 + .36 * f][c]; } rough[i] = l; m.kind[4 * i + 1] = Math.round(255 * c); m.kind[4 * i + 3] = Math.round(150 * c * c); });
      return { mesh: [Object.assign(plain(m), { col, rough })], checks: [{ ok: n > 5000 && n < 9000, say: `${n} lamps` }] };
    } },
    // fields, woods and lanes finer than the round picture holds under your own feet (earth-bake.mjs, fields)
    'earth.grain.r': { src: ['air-fields.ppm'], closed: false, build(F) {
      F.src('air-fields.ppm'); const n = 2048, G = fields(sources(folder()), n), t = G.tile; return { maps: { 'earth.grain.r': { col: F.image(n, n, (u, w, x, y) => { const v = t[y * n + x]; return [v, v, v]; }, { raw: true }), q: .62 } }, checks: [{ ok: true, say: G.say }] };
    } },
    'earth.land': { src: DEMS, closed: false, build(F) {
      F.src('h-64.dem'); const S = sources(folder()), g = land(S.dems), say = g.say;
      // the heights the shared places stand on: 129 x 129 over 128 km, whole metres over the sea, the spot at 160
      const n = 129, half = 64000, h = []; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const p = PL.latlon((i - 64) * 1000, (j - 64) * 1000); h.push(i === 64 && j === 64 ? 160 : Math.round(heightAt(S.dems, p[0], p[1], .007))); }
      return { mesh: [g.mesh], checks: say, anchors: { ground: { n, half, h }, 'earth.land': g.ranges } };
    } },
    'earth.globe': { closed: false, build() { const say = [], g = ground(null, 5 * TILE, 7 * TILE, [{ u: 1e7, tris: 5600, cap: true }], BALL, m => say.push({ ok: true, say: m })); return { mesh: [g.mesh], checks: say }; } },
    // the river: a ribbon whose two edges lie on its middle line; the set draws them apart. uv: near Vienna its place in the strip that holds its
    // true shape (earth-river.mjs; kind.z: there is one), kind.w how wide it is elsewhere (of 1,200 m). It lies on the ground as the levels near
    // by draw it (Z under 5.5), `thick` how much higher the coarser ones stand
    'earth.river': { src: [...DEMS, 's2-river.ppm'], closed: false, build(F) {
      F.src('h-64.dem'); const S = sources(folder()); let P = []; for (let i = 0; i < DANUBE.length; i += 2) P.push(PL.m(DANUBE[i] / 1e4, DANUBE[i + 1] / 1e4)); P = P.filter(p => Math.hypot(...p) < 1.1e6);
      P = middle(folder(), P);   // (then no step longer than a cell of the ground)
      { const O = [P[0]]; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / Math.max(320, Math.hypot(...b) / 90))); for (let k = 1; k <= n; k++) O.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); } P = O; }
      let told = ''; const T = strip(folder(), P, m => { told = m; });
      const G = land(S.dems), top = (p, k) => Math.max(...[[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].map(d => G.top(k, p[0] + d[0] * Math.hypot(...p) / 330, p[1] + d[1] * Math.hypot(...p) / 330)));
      const near = P.map(p => Math.max(top(p, 3), top(p, 4), top(p, 5))), far = P.map((p, i) => Math.max(near[i], top(p, 1), top(p, 2)) - near[i]), most = Math.max(1, ...far), pos = [], nrm = [], uv = [], kind = [], tan = [], thick = [], idx = [], inner = [], q = [];
      // (metres, by the longitude: Ulm, Regensburg, below the Inn, Linz, Vienna, Budapest, Belgrade, the Iron Gate)
      const wide = lo => { const W = [[10, 90], [12.1, 140], [13.5, 230], [14.3, 260], [16.4, 300], [19, 430], [20.4, 750], [22.6, 900], [28, 800]]; let i = 1; while (i < W.length - 1 && lo > W[i][0]) i++; const [a, b] = [W[i - 1], W[i]], f = Math.min(1, Math.max(0, (lo - a[0]) / (b[0] - a[0]))); return a[1] + (b[1] - a[1]) * f; };
      const put = (i, u, v, on) => { const p = P[i], r = Math.hypot(...p), a = Math.atan2(p[0], p[1]); spot(r, a, near[i], q); const b = P[Math.max(0, i - 1)], c = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(c[0] - b[0], c[1] - b[1]) || 1, up = [q[0], q[1] + BALL, q[2]].map(v => v / BALL), d = [(c[0] - b[0]) / l, 0, -(c[1] - b[1]) / l], k = d[0] * up[0] + d[2] * up[2], w = wide(PL.latlon(p[0], p[1])[1]) / 1200; for (const s of [0, 1]) { pos.push(...q.map(v => v / LAND)); nrm.push(...up); uv.push(u, v); kind.push(1, 255 * s, on ? 1 : 0, Math.round(255 * w)); thick.push(far[i] / LAND); tan.push(d[0] - k * up[0], -k * up[1], d[2] - k * up[2]); } return pos.length / 3 - 2; };
      let was = -1, last = null; for (let i = 1; i < P.length; i++) { const t = T.piece[i], o = was >= 0 && (t ? last && last.fold === t.fold : !last) ? was : put(i - 1, t ? t.u0 : 0, t ? t.v : 0, t), n = put(i, t ? t.u1 : 0, t ? t.v : 0, t); (Math.max(Math.hypot(...P[i]), Math.hypot(...P[i - 1])) < 8050 ? inner : idx).push(o, n, n + 1, o, n + 1, o + 1); was = n; last = t; }
      const outer = idx.length; idx.push(...inner);
      return { anchors: { 'earth.river': { hole: outer, count: idx.length, half: HALF, tall: ROWS / 2 / T.h, tell: FAR } }, checks: [{ ok: true, say: `${P.length} places; the coarser ground stands up to ${most.toFixed(0)} m higher; ${told}` }], mesh: [Object.assign(plain({ pos: Float32Array.from(pos), nrm: Float32Array.from(nrm), uv: Float32Array.from(uv), idx, kind: Uint8Array.from(kind) }), { tan: Float32Array.from(tan), thick: Float32Array.from(thick), thickMax: most / LAND })], maps: { 'earth.strip.r': { col: F.image(T.w, T.h, (u, v, x, y) => { const q = T.data[y * T.w + x]; return [q, q, q]; }, { raw: true }), q: .86 } } };
    } },
    // the evening's small clouds: every puff four corners at its middle, the far ones first (earth-cloud.mjs)
    'earth.clouds': { closed: false, build(F) {
      const C = clouds(spot, LAND), P = Array.from({ length: CELLS }, (_, i) => look(i)), at = (x, y) => { const c = (x / N | 0) + 2 * (y / N | 0), o = 4 * ((y % N) * N + x % N); return [P[c][o], P[c][o + 1], P[c][o + 2], P[c][o + 3]]; };
      return { mesh: [C.mesh], anchors: { 'earth.clouds': { size: C.size } }, checks: [{ ok: C.puffs < 1500, say: `${C.banks} banks of ${C.puffs} puffs` }], maps: { 'earth.puff': { col: F.image(2 * N, 2 * N, (u, v, x, y) => at(x, y)), q: .86 } } };
    } },
    // the evening's cloud: rings about the spot, 7 km over the ball, from the gap over Vienna out past every horizon of the way down; its picture is the shader's (SHEET_BODY, sets/globe.js)
    'earth.sheet': { closed: false, build() {
      const A = 72, B = 34, pos = [], nrm = [], uv = [], idx = [], q = []; for (let j = 0; j <= B; j++) { const r = 2.5e3 * (2.4e6 / 2.5e3) ** (j / B); for (let i = 0; i < A; i++) { const a = 2 * Math.PI * (i + .5 * (j & 1)) / A; spot(r, a, 7000, q); const u = [q[0], q[1] + BALL, q[2]], k = Math.hypot(...u); pos.push(...q.map(v => v / LAND)); nrm.push(...u.map(v => v / k)); uv.push(0, 0); if (j < B) { const o = j * A, n = o + A, i1 = (i + 1) % A; if (j & 1) idx.push(o + i, o + i1, n + i1, o + i, n + i1, n + i); else idx.push(o + i, o + i1, n + i, o + i1, n + i1, n + i); } } }
      return { mesh: [plain({ pos: Float32Array.from(pos), nrm: Float32Array.from(nrm), uv: Float32Array.from(uv), idx })], checks: [{ ok: true, say: `${idx.length / 3} triangles` }] };
    } },
    // the air at the Earth's edge: a ring the set lays round the limb as each eye sees it (uv: round it, and how high); and the
    // stars, in the same mesh: four small triangles each, bright in the middle (nrm: which way; kind.y: how bright; uv: the corner)
    'earth.air': { closed: false, build() {
      const A = 144, HI = [0, .07, .13, .18, .23, .28, .34, .4, .47, .55, .64, .74, .86, 1], pos = [], nrm = [], uv = [], idx = [], kind = []; for (let i = 0; i <= A; i++) for (let j = 0; j < HI.length; j++) { const a = 2 * Math.PI * i / A; pos.push(Math.sin(a) * (1 + .02 * HI[j]), 0, -Math.cos(a) * (1 + .02 * HI[j])); nrm.push(0, 1, 0); uv.push(i / A, HI[j]); kind.push(2, 0, 0, 0); if (i && j) { const k = i * HI.length + j; idx.push(k, k - 1, k - HI.length, k - 1, k - HI.length - 1, k - HI.length); } }
      const ring = idx.length; let s = 9001; const R = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
      for (let i = 0; i < 640; i++) { const y = 2 * R() - 1, a = 2 * Math.PI * R(), q = Math.sqrt(1 - y * y), n = [q * Math.cos(a), y, q * Math.sin(a)], b = 40 + 215 * R() ** 5, o = pos.length / 3; for (const [u, v] of [[.5, .5], [0, .5], [.5, 0], [1, .5], [.5, 1]]) { pos.push(...n); nrm.push(...n); uv.push(u, v); kind.push(3, Math.round(b), 0, Math.round(255 * R())); } for (let k = 0; k < 4; k++) idx.push(o, o + 1 + k, o + 1 + (k + 1) % 4); }
      return { anchors: { 'earth.air': { ring, count: idx.length } }, mesh: [plain({ pos: Float32Array.from(pos), nrm: Float32Array.from(nrm), uv: Float32Array.from(uv), idx, kind: Uint8Array.from(kind) })] };
    } },
  },
};
