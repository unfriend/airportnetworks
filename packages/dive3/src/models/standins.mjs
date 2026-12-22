// The stand-in data files, data/<name>.bin: the ten files of "All the way in 3" at their target sizes before a real model is
// in them, for the load test (fetch, unzip, decode, upload) and so that every name answers. Meshes of noise with every array
// of the format, grey WebP pictures of every texture at its size, the anchors `ground` (flat with one ridge, after the
// Vienna Woods) and `blanket` (its outline). A scene builder's model file writes its own over these, one by one.
//   node packages/dive3/src/models/standins.mjs [file ..] [--cache <dir>]     write (all ten: about 2 min with their pictures, which need the tools' browser; a cache keeps them)
//        --scale <n>: at n of the target sizes (default 1): fewer triangles, the pictures at their full pixel size but nearly
//        flat, so they pack small while their decoding and their room on the card stay true. The repository holds --scale .12
//        (2.2 MB: every clone carries them); the load test on a headset writes its own at 1 and never commits them
//   node packages/dive3/src/models/standins.mjs --check [file ..]             read each back: format, bounds, sizes within 2 % (of the scale the file says)
// The writer and the reader here follow the format's text by another hand than tools/forms/pack.mjs, so each checks the other.
import fs from 'fs';
import os from 'os';
import path from 'path';
import zlib from 'zlib';
import { fileURLToPath } from 'url';
import { launch } from '../../../../tools/lib/browser.mjs';
import { rng } from './lobules.mjs';
const HERE = path.dirname(fileURLToPath(import.meta.url)), DATA = path.join(HERE, '../../data');
const { min, max, abs, hypot, floor, round, sin, cos, sqrt, PI } = Math, MB = 1e6;

// ---- what is in each file: target MB, its pictures' share, meshes [triangles, finest level first], crowds -----------------
const M = (name, tris, o = {}) => ({ name, tris, rough: 2, ...o }), sheet = { sheet: 1 }, cut = { cut: 1 }, C = (name, of, n) => ({ name, of, n }), P = (name, w, h, kinds) => ({ name, w, h, kinds });
export const FILES = {
  earth: { mb: 4.3, maps: 3.2, meshes: [M('earth.globe', [37000], { uv: 1 }), M('earth.air', [2500]), M('earth.land', [90000], { f32: 1, uv: 1, sheet: 1, size: 3e6 }), M('earth.river', [5000], { f32: 1, uv: 1, sheet: 1, size: 6e5 }), M('earth.cloud', [420, 90]), M('earth.glow', [32])],
    crowds: [C('earth.clouds', 'earth.cloud', 70), C('earth.lights', 'earth.glow', 3214)], pics: [P('E0', 2048, 1024, 'ca'), ...[1, 2, 3, 4].map(i => P('E' + i, 1024, 1024, 'ca'))] },
  city: { mb: 2.4, maps: 1.1, meshes: [M('city.b0', [14000], { leave: 1 }), M('city.b1', [22000], { leave: 1 }), M('city.b2', [29000], { leave: 1 }), M('city.b3', [54000], { leave: 1 }), M('city.cathedral', [6000, 900, 120]), M('city.landmarks', [9000]), M('city.bridges', [3000]), M('city.lamp', [32])],
    crowds: [C('city.lamps', 'city.lamp', 1200)], pics: [P('C1', 1024, 1024, 'ca'), P('C2', 1024, 1024, 'ca')] },
  park: { mb: 1.5, maps: 0.7, meshes: [M('park.wheel', [13000, 2600, 320]), M('park.cabin', [480, 64]), M('park.solitary', [14000, 3000]), ...['a', 'b', 'c'].map(k => M('park.tree.' + k, [900, 320, 96])), ...['stand', 'sit', 'lie'].map(k => M('park.person.' + k, [1200, 128, 32])), M('park.ground', [9000], sheet), M('park.tuft', [32]), M('park.daisy', [32])],
    crowds: [C('park.trees.a', 'park.tree.a', 420), C('park.trees.b', 'park.tree.b', 420), C('park.trees.c', 'park.tree.c', 420), C('park.tufts', 'park.tuft', 3000), C('park.daisies', 'park.daisy', 300), C('park.cabins', 'park.cabin', 15)], pics: [P('P1', 1024, 1024, 'ca'), P('P2', 512, 512, 'ca')] },
  person: { mb: 1.6, maps: 0.1, meshes: [M('person.body', [45000, 14000, 3000, 320]), M('person.blanket', [8500, 4000, 800], sheet), M('person.things', [5500]), M('person.lid', [3000], sheet)], crowds: [], pics: [P('person.far', 512, 512, 'c'), P('wool', 512, 512, 'c')] },
  organs: { mb: 1.2, maps: 0, meshes: [M('organs.window', [25000, 6000]), M('organs.liver', [9000, 1200]), M('organs.dome', [5000], sheet), M('organs.cage', [7000, 1800]), M('organs.rest', [20000])], crowds: [], pics: [] },
  tissue: { mb: 2.4, maps: 0.6, meshes: [1, 2, 3, 4, 5, 6].map(i => M('lob.' + i, [45000], { sheet: 1, leave: 1 })), crowds: [], pics: [P('lob.far12', 1024, 1024, 'ca'), P('lob.far3', 1024, 1024, 'ca'), P('lob.far3n', 512, 512, 'n')] },
  cells: { mb: 0.7, maps: 0.2, meshes: [M('cells.block', [38000], { cut: 1, leave: 1 }), M('cells.around', [5000]), M('cells.red', [1200, 320, 96]), M('cells.kupffer', [4000, 900, 128])], crowds: [C('cells.reds', 'cells.red', 420), C('cells.kupffers', 'cells.kupffer', 9)], pics: [P('cells.far', 512, 512, 'cn')] },
  cell: { mb: 1.4, maps: 0.4, meshes: [...['a', 'b', 'c'].map(k => M('cell.loaf.' + k, [3600, 700, 192, 64], cut)), M('cell.er', [25000, 6000], cut), M('cell.wall', [3000], cut), M('cell.golgi', [7000], cut), M('cell.grain', [96])],
    crowds: [C('cell.loaves.a', 'cell.loaf.a', 400), C('cell.loaves.b', 'cell.loaf.b', 600), C('cell.loaves.c', 'cell.loaf.c', 330), C('cell.grains', 'cell.grain', 2400)], pics: [P('cell.lid', 1024, 1024, 'c'), P('cell.lid.n', 512, 512, 'n')] },
  nucleus: { mb: 1.4, maps: 0.1, meshes: [M('nuc.shell', [6000], cut), M('nuc.pore', [6000, 900, 64], cut), M('nuc.terr', [45000, 50000], { cut: 1, leave: 1 })], crowds: [C('nuc.pores', 'nuc.pore', 2000)], pics: [P('nuc.far', 512, 512, 'cn')] },
  dna: { mb: 1.1, maps: 0.1, meshes: [M('dna.spool', [9000, 900, 192, 32]), M('dna.chain', [12000, 3000], { leave: 1 }), M('dna.reader', [8000, 1800, 192]), M('dna.helix', [40000, 27000], { leave: 1 })], crowds: [C('dna.spools', 'dna.spool', 1400)], pics: [P('chrom.far', 512, 512, 'cn')] },
};
const NAMES = Object.keys(FILES);

// ---- meshes of noise ----------------------------------------------------------------------------------------------------------
const lattice = seed => { const r = rng(seed), G = new Float32Array(32768).map(() => r() * 2 - 1); return (x, y, z) => {
  const i = floor(x), j = floor(y), k = floor(z), u = x - i, v = y - j, w = z - k, s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v), q = w * w * (3 - 2 * w), h = (a, b, c) => G[((i + a) & 31) << 10 | ((j + b) & 31) << 5 | ((k + c) & 31)], l = (a, b, f) => a + (b - a) * f;
  return l(l(l(h(0, 0, 0), h(1, 0, 0), s), l(h(0, 1, 0), h(1, 1, 0), s), t), l(l(h(0, 0, 1), h(1, 0, 1), s), l(h(0, 1, 1), h(1, 1, 1), s), t), q); }; };
const oct16 = (x, y, z) => {   // the octahedral normal in two 16-bit numbers that never add up to exactly 32767
  const l = abs(x) + abs(y) + abs(z) || 1; let a = x / l, b = y / l; if (z < 0) { const p = (1 - abs(b)) * (a < 0 ? -1 : 1), q = (1 - abs(a)) * (b < 0 ? -1 : 1); a = p; b = q; }
  a = round(a * 32767); b = round(b * 32767); if (abs(a) + abs(b) === 32767) { if (z < 0) { if (a) a += a < 0 ? -1 : 1; else b += b < 0 ? -1 : 1; if (abs(a) > 32767) { a = 32767 * Math.sign(a); b += b < 0 ? -1 : 1; } } else if (a) a += a < 0 ? 1 : -1; else b += b < 0 ? 1 : -1; }
  return [a, b];
};
// one level: a ball or a sheet of nu x nv squares, its triangles in patches of 32 (four squares by four)
function grid(m, tris, n3) {
  const pat = max(1, round(tris / 32)), pu = max(1, round(sqrt(pat * (m.sheet ? 1 : 1.6)))), pv = max(1, round(pat / pu)), nu = 4 * pu, nv = 4 * pv, W = nu + 1, N = W * (nv + 1), pos = new Float64Array(3 * N), nrm = new Float64Array(3 * N), size = m.size || 1;
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const u = i / nu, v = j / nv, k = 3 * (j * W + i); let p;
    if (m.sheet) { const x = u * 2 - 1, z = v * 2 - 1; p = [x, 0.12 * n3(x * 3 + 5, 1.5, z * 3) + 0.03 * n3(x * 17, 7.5, z * 17), z]; } else { const a = 2 * PI * (i === nu ? 0 : u), b = PI * v, d = [sin(b) * cos(a), cos(b), sin(b) * sin(a)], r = 1 + 0.2 * n3(d[0] * 2 + 9, d[1] * 2, d[2] * 2) + 0.04 * n3(d[0] * 11, d[1] * 11, d[2] * 11); p = d.map(x => x * r); }
    pos[k] = p[0] * size; pos[k + 1] = p[1] * size; pos[k + 2] = p[2] * size;
  }
  const at = (i, j) => 3 * (min(nv, max(0, j)) * W + (m.sheet ? min(nu, max(0, i)) : (i + nu) % nu));
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const a = at(i - 1, j), b = at(i + 1, j), c = at(i, j - 1), d = at(i, j + 1), k = 3 * (j * W + i), U = [0, 1, 2].map(q => pos[b + q] - pos[a + q]), V = [0, 1, 2].map(q => pos[d + q] - pos[c + q]);
    let n = [V[1] * U[2] - V[2] * U[1], V[2] * U[0] - V[0] * U[2], V[0] * U[1] - V[1] * U[0]]; const l = hypot(...n); if (l < 1e-9 * size * size) n = m.sheet ? [0, 1, 0] : [0, pos[k + 1] < 0 ? -1 : 1, 0]; else n = n.map(x => x / l);
    nrm.set(m.sheet && n[1] < 0 ? n.map(x => -x) : !m.sheet && n[0] * pos[k] + n[1] * pos[k + 1] + n[2] * pos[k + 2] < 0 ? n.map(x => -x) : n, k);
  }
  const idx = []; for (let b = 0; b < pv; b++) for (let a = 0; a < pu; a++) for (let j = 4 * b; j < 4 * b + 4; j++) for (let i = 4 * a; i < 4 * a + 4; i++) { const k = j * W + i; if (m.sheet) idx.push(k, k + W, k + 1, k + 1, k + W, k + W + 1); else idx.push(k, k + 1, k + W, k + 1, k + W + 1, k + W); }
  return { nu, nv, W, N, pos, nrm, idx };
}
function level(m, g, next, seed, n3) {   // its arrays; next: the coarser level, whose surface the fine one starts on
  const r = rng(seed), A = {}, B = [g.pos], S = m.size || 1;
  if (next) {   // (exactly on the coarser level's triangles)
    const F = new Float64Array(3 * g.N), Q = new Float64Array(3 * g.N); B.push(F);
    for (let j = 0; j <= g.nv; j++) for (let i = 0; i <= g.nu; i++) {
      const x = i / g.nu * next.nu, y = j / g.nv * next.nv, a = min(next.nu - 1, floor(x)), b = min(next.nv - 1, floor(y)), u = x - a, v = y - b, k = b * next.W + a, w = u + v <= 1 ? [[k, 1 - u - v], [k + 1, u], [k + next.W, v]] : [[k + next.W + 1, u + v - 1], [k + next.W, 1 - u], [k + 1, 1 - v]], o = 3 * (j * g.W + i);
      for (const [q, f] of w) for (let c = 0; c < 3; c++) { F[o + c] += next.pos[3 * q + c] * f; Q[o + c] += next.nrm[3 * q + c] * f; }
    }
    A.aFrom = F; A.aFromN = Q;
  }
  const lo = [1 / 0, 1 / 0, 1 / 0], hi = [-1 / 0, -1 / 0, -1 / 0]; for (const a of B) for (let i = 0; i < a.length; i++) { const c = i % 3; if (a[i] < lo[c]) lo[c] = a[i]; if (a[i] > hi[c]) hi[c] = a[i]; }
  const size = hi.map((v, c) => v - lo[c]), place = a => (m.f32 ? Float32Array.from(a) : Uint16Array.from(a, (v, i) => (size[i % 3] > 0 ? round((v - lo[i % 3]) / size[i % 3] * 65535) : 0))), dirs = a => { const o = new Int16Array(2 * g.N); for (let i = 0; i < g.N; i++) o.set(oct16(a[3 * i], a[3 * i + 1], a[3 * i + 2]), 2 * i); return o; };
  const out = { position: place(g.pos), aN: dirs(g.nrm), aCol: new Uint8Array(4 * g.N), aBake: new Uint8Array(4 * g.N), aKind: new Uint8Array(4 * g.N) };
  for (let i = 0; i < g.N; i++) {
    const x = g.pos[3 * i] / S, y = g.pos[3 * i + 1] / S, z = g.pos[3 * i + 2] / S, a = n3(x * 5, y * 5 + 3, z * 5), b = n3(x * 13 + 4, y * 13, z * 13), c = 150 + 40 * a + 16 * b, j = () => floor(m.rough * r());
    out.aCol.set([c + j(), c + j(), c + j(), 120 + 50 * b + j()], 4 * i); out.aBake.set([190 + 50 * b + j(), 128 + 100 * a + j(), 90 + 70 * a + j(), (i * 7 + 30 * b + 256) & 255], 4 * i);
    out.aKind.set([floor(4 + 3 * a), 80 + 40 * round(b), 5 + 2 * 32, 0], 4 * i);
  }
  if (m.uv) { out.aUv = new Uint16Array(2 * g.N); for (let i = 0; i < g.N; i++) out.aUv.set([round((i % g.W) / g.nu * 65535), round(floor(i / g.W) / g.nv * 65535)], 2 * i); }
  if (next) { out.aFrom = place(A.aFrom); out.aFromN = dirs(A.aFromN); }
  if (m.cut) { out.aCut = new Int16Array(2 * g.N); for (let i = 0; i < g.N; i++) out.aCut.set([9000 + 40 * j3(r), -8000 + 40 * j3(r)], 2 * i); }
  out.index = g.N <= 65536 ? Uint16Array.from(g.idx) : Uint32Array.from(g.idx);
  if (m.leave) { const n = g.idx.length / 96; out.leave = Float32Array.from({ length: n }, (_, i) => -4.5 + 3 * i / n); }   // (Z out, rising)
  return { box: m.f32 ? [[0, 0, 0], [1, 1, 1]] : [lo, size], thickMax: 0.2, tris: g.idx.length / 3, arrays: out };
}
const j3 = r => floor(3 * r());
function mesh(m, scale, seed) {
  const n3 = lattice(seed), G = m.tris.map((t, i) => grid(m, t <= 32 ? t : max(32, t * scale), n3)); return G.map((g, i) => level(m, g, G[i + 1], seed + i, n3));
}
function crowd(c, seed) {   // stored by Z out rising
  const r = rng(seed), A = { iPos: new Float32Array(4 * c.n), iQuat: new Int16Array(4 * c.n), iTint: new Uint8Array(4 * c.n), iWin: new Float32Array(2 * c.n) }, out = [...Array(c.n)].map(() => 0.5 - 6 * r()).sort((a, b) => a - b);
  for (let i = 0; i < c.n; i++) {
    const a = i * 2.399963, q = sqrt((i + 0.5) / c.n), t = [r() - 0.5, r() - 0.5, r() - 0.5, r() - 0.5], l = hypot(...t) || 1;
    A.iPos.set([q * cos(a), 0.1 * (r() - 0.5), q * sin(a), 0.02 * (0.8 + 0.4 * r())], 4 * i); A.iQuat.set(t.map(v => round(v / l * 32767)), 4 * i); A.iTint.set([0, 1, 2, 3].map(() => 215 + 40 * r()), 4 * i); A.iWin.set([7.3, out[i]], 2 * i);
  }
  return { of: c.of, n: c.n, arrays: A };
}

// ---- the anchors ------------------------------------------------------------------------------------------------------------
// the ground: whole metres over the sea, row by row from the south-west, east fastest; flat (160) with one ridge where the
// Vienna Woods stand: from the north-west (480 m, 8 to 9 km off) away to the south-west
export function ground() {
  const n = 129, half = 64000, h = [], A = [-4200, 8600], B = [-26000, -19000], dx = B[0] - A[0], dy = B[1] - A[1], L = dx * dx + dy * dy;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const e = -half + i * 1000, q = -half + j * 1000, t = min(1, max(0, ((e - A[0]) * dx + (q - A[1]) * dy) / L)), d = hypot(e - A[0] - t * dx, q - A[1] - t * dy); h.push(round(160 + (320 + 60 * sin(t * 19)) * max(0, 1 - (d / 6500) ** 2) ** 2)); }
  return { n, half, h };
}
// the blanket's edge on the grass, metres [east, north] of the spot: 2.0 (along the person, head to 315) by 1.6, corners rounded by .06
export function blanket() {
  const c = Math.SQRT1_2, out = [], [a, b, r] = [1.0, 0.8, 0.06];
  for (const [x, y, t0] of [[a - r, b - r, 0], [-(a - r), b - r, 1], [-(a - r), -(b - r), 2], [a - r, -(b - r), 3]]) for (let k = 0; k <= 6; k++) { const t = (t0 + k / 6) * PI / 2, u = x + r * cos(t), v = y + r * sin(t); out.push([-u * c - v * c, u * c - v * c].map(q => round(q * 1e4) / 1e4)); }
  return { head: 315, size: [2.0, 1.6], outline: out };
}

// ---- the pictures: grey noise, encoded by the tools' headless browser at quality .86, as strong as gives each its share of the bytes ----
const SHARE = { c: 0.29, a: 0.27, n: 0.28 };   // MB a million pixels, from one measured map of the plan
async function pictures(names, cache, scale) {
  const jobs = []; for (const f of names) { const F = FILES[f], all = F.pics.flatMap(p => [...p.kinds].map(k => ({ f, p, k, w: p.w * p.h / 2 ** 20 * SHARE[k] }))), sum = all.reduce((s, q) => s + q.w, 0); all.forEach((q, i) => jobs.push({ ...q, bytes: round(F.maps * scale * MB * q.w / sum), seed: NAMES.indexOf(f) * 100 + i })); }
  fs.mkdirSync(cache, { recursive: true }); const file = j => path.join(cache, `${j.f}-${j.p.name}-${j.k}-${j.p.w}x${j.p.h}-${j.bytes}.webp`), miss = jobs.filter(j => !fs.existsSync(file(j)));
  if (miss.length) {
    const b = await launch('soft'); try {
      const page = await b.newPage(); for (const j of miss) {
        const s = await page.evaluate(async ({ w, h, bytes, seed, top }) => {
          let a = seed * 7919 + 1; const r = () => { a = Math.imul(a ^ a >>> 15, 0x2c1b3c6d) + 0x9e3779b9 | 0; let t = a ^ a >>> 12; t = Math.imul(t, 0x297a2d39); return ((t ^ t >>> 15) >>> 0) / 4294967296; };
          const N = new Float32Array(w * h); let amp = 1;   // (value noise, octaves from a sixth of the picture down to one and a third pixels)
          for (let c = w / 6; c >= 1; c /= 2) { const gw = Math.ceil(w / c) + 2, G = new Float32Array(gw * (Math.ceil(h / c) + 2)).map(() => r() * 2 - 1); for (let y = 0; y < h; y++) { const v = y / c, m = Math.floor(v), t = v - m; for (let x = 0; x < w; x++) { const u = x / c, i = Math.floor(u), q = u - i, o = m * gw + i, e = G[o] + (G[o + 1] - G[o]) * q, f = G[o + gw] + (G[o + gw + 1] - G[o + gw]) * q; N[y * w + x] += amp * (e + (f - e) * t); } } amp *= 0.86; }
          const d = new Uint8ClampedArray(4 * w * h).fill(255), cv = document.createElement('canvas'), g = cv.getContext('2d'); cv.width = w; cv.height = h;
          let lo = 0, hi = top, best = null; for (let i = 0; i < 8; i++) { const q = i ? (lo + hi) / 2 : top / 4.5; for (let p = 0; p < w * h; p++) d[4 * p] = d[4 * p + 1] = d[4 * p + 2] = 128 + q * N[p]; g.putImageData(new ImageData(d, w, h), 0, 0); const bl = await new Promise(s2 => cv.toBlob(s2, 'image/webp', 0.86)); if (bl.type !== 'image/webp') throw new Error('no WebP here'); if (!best || Math.abs(bl.size - bytes) < Math.abs(best.size - bytes)) best = bl; if (bl.size > bytes) hi = q; else lo = q; }
          const u = new Uint8Array(await best.arrayBuffer()); let t = ''; for (let i = 0; i < u.length; i += 8192) t += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(t);
        }, { w: j.p.w, h: j.p.h, bytes: j.bytes, seed: j.seed, top: 90 * min(1, 2 * scale) });
        fs.writeFileSync(file(j), Buffer.from(s, 'base64'));
      }
    } finally { await b.close(); }
  }
  const out = {}; for (const j of jobs) { const o = (out[j.f] = out[j.f] || {}), p = o[j.p.name] || (o[j.p.name] = { w: j.p.w, h: j.p.h }); p[{ c: 'col', a: 'alpha', n: 'nrm' }[j.k]] = fs.readFileSync(file(j)); } return out;
}

// ---- the writer and the reader ---------------------------------------------------------------------------------------------------
const TYPE = { u8: Uint8Array, u16: Uint16Array, s16: Int16Array, u32: Uint32Array, f32: Float32Array };
export function write(D) {
  const head = { hash: D.hash, stats: D.stats, meshes: {}, crowds: {}, maps: {}, anchors: D.anchors }, parts = []; let off = 0;
  const put = b => { const o = off; parts.push(b, Buffer.alloc((4 - b.length % 4) % 4)); off += b.length + (4 - b.length % 4) % 4; return o; }, arrays = A => Object.fromEntries(Object.entries(A).map(([k, a]) => [k, [put(Buffer.from(a.buffer, a.byteOffset, a.byteLength)), a.length, Object.keys(TYPE).find(t => a instanceof TYPE[t])]]));
  for (const k in D.meshes) head.meshes[k] = D.meshes[k].map(l => ({ box: l.box, thickMax: l.thickMax, tris: l.tris, arrays: arrays(l.arrays) }));
  for (const k in D.crowds) head.crowds[k] = { of: D.crowds[k].of, n: D.crowds[k].n, arrays: arrays(D.crowds[k].arrays) };
  for (const k in D.maps) { const p = D.maps[k]; head.maps[k] = { w: p.w, h: p.h, ...Object.fromEntries(['col', 'alpha', 'nrm'].map(q => [q, p[q] ? [put(p[q]), p[q].length] : null])) }; }
  const j = Buffer.from(JSON.stringify(head)), h = Buffer.alloc(8); h.write('D3F1', 0, 'latin1'); h.writeUInt32LE(j.length, 4);
  const z = zlib.gzipSync(Buffer.concat([h, j, Buffer.alloc((4 - (8 + j.length) % 4) % 4), ...parts]), { level: 9 }); z[9] = 255; return z;   // (the byte that names the machine)
}
export function read(z) {
  const b = zlib.gunzipSync(z), n = b.readUInt32LE(4); if (b.toString('latin1', 0, 4) !== 'D3F1') throw new Error('not a D3F1 file');
  const head = JSON.parse(b.toString('utf8', 8, 8 + n)), base = 8 + n + (4 - (8 + n) % 4) % 4, buf = b.buffer.slice(b.byteOffset, b.byteOffset + b.length);
  return { head, raw: b.length, get: ([o, len, t]) => { if (o % 4 || base + o + len * TYPE[t].BYTES_PER_ELEMENT > b.length) throw new Error('an array out of place'); return new TYPE[t](buf, base + o, len); }, bytes: ([o, len]) => { if (o % 4 || base + o + len > b.length) throw new Error('a picture out of place'); return b.subarray(base + o, base + o + len); } };
}

// ---- write, check -------------------------------------------------------------------------------------------------------------------
function make(f, maps, scale, of) {   // of: the --scale it is written at, kept in its header
  const F = FILES[f], s = NAMES.indexOf(f) * 1000 + 11, meshes = Object.fromEntries(F.meshes.map((m, i) => [m.name, mesh(m, scale, s + 10 * i)])), crowds = Object.fromEntries((F.crowds || []).map((c, i) => [c.name, crowd(c, s + 500 + i)]));
  return write({ hash: 'stand-in', stats: { standIn: of, tris: Object.fromEntries(Object.entries(meshes).map(([k, L]) => [k, L.map(l => l.tris)])) }, meshes, crowds, maps: maps || {}, anchors: f === 'earth' ? { ground: ground() } : f === 'person' ? { blanket: blanket() } : {} });
}
function check(f) {
  const F = FILES[f], z = fs.readFileSync(path.join(DATA, f + '.bin')), { head, get, bytes, raw } = read(z), bad = []; const must = (ok, say) => { if (!ok) bad.push(say); }; let tris = 0, px = 0, pic = 0;
  if (!head.stats || !head.stats.standIn) return { f, own: true, line: `${f}.bin: ${(z.length / MB).toFixed(2)} MB, no stand-in any more: its own model file checks it` };
  const of = +head.stats.standIn, goal = F.mb * of;   // (true: 1)
  // (under scale 1 a file may be up to 60 kB over: the copies of a crowd are never thinned, so the park's 4,575 set its floor)
  must(abs(z.length / MB / goal - 1) <= 0.02 || (of < 1 && z.length / MB > goal && z.length / MB < goal + 0.06), `${(z.length / MB).toFixed(3)} MB, the target ${goal.toFixed(3)}`);
  must(F.meshes.every(m => head.meshes[m.name] && head.meshes[m.name].length === m.tris.length) && (F.crowds || []).every(c => head.crowds[c.name] && head.crowds[c.name].n === c.n), 'a mesh or a crowd is missing');
  for (const [k, L] of Object.entries(head.meshes)) L.forEach((l, i) => {
    const A = Object.fromEntries(Object.entries(l.arrays).map(([q, a]) => [q, get(a)])), n = A.position.length / 3; tris += l.tris;
    must(A.index.length === 3 * l.tris && l.tris % 32 === 0 && A.index.every(v => v < n), `${k} ${i}: the index`); must(A.aN.length === 2 * n && A.aCol.length === 4 * n && A.aBake.length === 4 * n && A.aKind.length === 4 * n && (!A.aUv || A.aUv.length === 2 * n) && (!A.aCut || A.aCut.length === 2 * n), `${k} ${i}: lengths`);
    must(!!A.aFrom === i < L.length - 1 && (!A.aFrom || (A.aFrom.length === 3 * n && A.aFromN.length === 2 * n)), `${k} ${i}: the place on the next level`); must(!A.leave || (A.leave.length === l.tris / 32 && A.leave.every((v, q) => !q || v >= A.leave[q - 1])), `${k} ${i}: the leaving order`);
    for (const N of [A.aN, A.aFromN]) if (N) for (let q = 0; q < N.length; q += 2) if (abs(N[q]) + abs(N[q + 1]) === 32767) { must(false, `${k} ${i}: a normal on the fold`); break; }
    // triangles face the way their normals say: the first corner's, decoded
    let same = 0, all = 0; const [lo, sz] = l.box, at = q => [0, 1, 2].map(c => (A.position instanceof Float32Array ? A.position[3 * q + c] : lo[c] + A.position[3 * q + c] / 65535 * sz[c]));
    for (let t = 0; t < l.tris; t += 7) { const [a, b, c] = [0, 1, 2].map(q => at(A.index[3 * t + q])), u = b.map((v, q) => v - a[q]), w = c.map((v, q) => v - a[q]), g = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; if (hypot(...g) < 1e-12 * hypot(...sz) ** 2) continue; let x = A.aN[2 * A.index[3 * t]] / 32767, y = A.aN[2 * A.index[3 * t] + 1] / 32767, zz = 1 - abs(x) - abs(y); if (zz < 0) { const e = -zz; x += x < 0 ? e : -e; y += y < 0 ? e : -e; } all++; if (g[0] * x + g[1] * y + g[2] * zz > 0) same++; }
    must(same > 0.97 * all, `${k} ${i}: ${all - same} of ${all} triangles turned away from their normals`);
  });
  for (const [k, c] of Object.entries(head.crowds)) { const A = Object.fromEntries(Object.entries(c.arrays).map(([q, a]) => [q, get(a)])); must(head.meshes[c.of] && A.iPos.length === 4 * c.n && A.iQuat.length === 4 * c.n && A.iTint.length === 4 * c.n && A.iWin.length === 2 * c.n && A.iWin.every((v, q) => q < 2 || q % 2 === 0 || v >= A.iWin[q - 2]), `${k}: the crowd`); }
  for (const p of F.pics) { const q = head.maps[p.name]; must(q && q.w === p.w && q.h === p.h, `${p.name}: missing or of another size`); if (!q) continue; for (const [k, c] of [['col', 'c'], ['alpha', 'a'], ['nrm', 'n']]) { must(!!q[k] === p.kinds.includes(c), `${p.name}: ${k}`); if (q[k]) { const w = bytes(q[k]); pic += w.length; px += p.w * p.h; must(w.toString('latin1', 0, 4) === 'RIFF' && w.toString('latin1', 8, 12) === 'WEBP', `${p.name}: no WebP`); } } }
  if (f === 'earth') { const g = head.anchors.ground; must(g && g.n === 129 && g.half === 64000 && g.h.length === 16641 && g.h.every(Number.isInteger) && g.h[64 * 129 + 64] === 160 && max(...g.h) > 440, 'the anchor ground'); }
  if (f === 'person') { const b = head.anchors.blanket; must(b && b.outline.length === 28 && b.outline.every(p => hypot(...p) < 1.29 && hypot(...p) > 0.79), 'the anchor blanket'); }
  return { f, bad, bytes: z.length, line: `${f}.bin: ${(z.length / MB).toFixed(3)} MB (target ${goal.toFixed(3)}${of === 1 ? '' : `, scale ${of}`}), ${(raw / MB).toFixed(1)} unzipped, ${(tris / 1000).toFixed(0)}k triangles, pictures ${(pic / MB).toFixed(2)} MB` };
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const a = process.argv.slice(2), ci = a.indexOf('--cache'), cache = ci < 0 ? path.join(os.tmpdir(), 'dive3-standins') : a[ci + 1], si = a.indexOf('--scale'), scale = si < 0 ? 1 : +a[si + 1], want = a.filter((x, i) => NAMES.includes(x) && (ci < 0 || i !== ci + 1)), names = want.length ? want : NAMES;
  if (!(scale > 0 && scale <= 1)) { console.log('--scale takes a number over 0, 1 at most'); process.exit(2); }
  if (!a.includes('--check')) {
    const maps = await pictures(names.filter(f => FILES[f].pics.length), cache, scale); fs.mkdirSync(DATA, { recursive: true });
    for (const f of names) {
      const file = path.join(DATA, f + '.bin'); if (fs.existsSync(file) && !read(fs.readFileSync(file)).head.stats.standIn) { console.log(`${f}.bin is a real one: left alone`); continue; }
      const goal = FILES[f].mb * scale * MB; let x0 = 0, y0 = make(f, maps[f], 1e-6, scale).length, x = scale, best = null;   // (the size grows with the number of triangles: a line through the last two tries)
      for (let i = 0; i < 6; i++) { const z = make(f, maps[f], x, scale), y = z.length; if (!best || abs(y - goal) < abs(best.z.length - goal)) best = { z, x }; if (abs(y / goal - 1) < 0.003) break; const nx = max(0.002, x + (goal - y) * (x - x0) / (y - y0 || 1)); x0 = x; y0 = y; x = nx; }
      fs.writeFileSync(file, best.z); console.log(`wrote ${f}.bin, triangles x ${best.x.toFixed(2)}`);
    }
  }
  let bad = 0, sum = 0, own = 0; for (const f of names) { const r = check(f); console.log((r.own ? '    ' : r.bad.length ? 'BAD ' : 'ok  ') + r.line + (r.bad && r.bad.length ? ': ' + r.bad.slice(0, 6).join('; ') : '')); if (r.own) own++; else { bad += r.bad.length; sum += r.bytes; } }
  console.log(bad ? bad + ' BAD' : `all right: ${(sum / MB).toFixed(2)} MB in ${names.length - own} stand-ins`); process.exitCode = bad ? 1 : 0;
}
