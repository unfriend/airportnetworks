// A small picture of a mesh without a browser: to look at a model from every side while it is made, as grey clay and in
// the story's light (the arithmetic of 01-look-and-base.md, section 4, d3Light, in plain JavaScript). Written to PNG or
// JPEG through python3 and PIL. Not the acceptance picture: that is packages/dive3/src/shot.mjs --turn.
//   node tools/forms/render.mjs <data file .bin, or a model file .mjs, built afresh> [--only <name>] [--level 0]
//        [--views front,back,left,right,top,below,story,three] [--clay] [--mood park] [--size 360] [--cols 3] [--wide <share
//        of its size>] [--at x,y,z] --out <file.jpg>       (without --only: every mesh, one side each)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { norm, cross, add, sub, mul, dot, mad, clamp, lin, D2R } from './math.mjs';
import { bounds } from './mesh.mjs';
import { build } from './bvh.mjs';

const curveOut = c => { const q = 6.2 * c; return c * (q + 0.5) / (c * (q + 1.7) + 0.06); };
const sm = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const VIEWS = { front: [0, 0.12, 1], back: [0, 0.12, -1], left: [-1, 0.12, 0], right: [1, 0.12, 0], top: [0, 1, 0.001], below: [0, -1, 0.001], story: [-0.35, 0.75, 0.6], three: [0.7, 0.45, 0.75] };
// the moods a model may be looked at in: key, its way (bearing from north, degrees up), sky fill, bounce, back, exposure
export const MOODS = {
  clay: { key: ['#fff4e6', 2.6], way: [300, 46], a: ['#8f9bb0', 0.42], b: ['#6b5f55', 0.3], back: '#20242c', exp: 0.85 },
  park: { key: ['#ffc784', 3.0], way: [270, 32], a: ['#7f9ccc', 0.52], b: ['#6b5f33', 0.3], back: '#6f7d74', exp: 0.8 },
  cell: { key: ['#ffe0b8', 2.7], way: [300, 46], a: ['#7fa6a8', 0.34], b: ['#6a3a20', 0.35], back: '#22302e', exp: 0.85 },
  nucleus: { key: ['#ffe4c8', 2.8], way: [300, 46], a: ['#8a8ad0', 0.38], b: ['#3a2a58', 0.32], back: '#2a2240', exp: 0.85 },
  dna: { key: ['#fff0d4', 3.0], way: [300, 46], a: ['#7fa0ff', 0.38], b: ['#241c44', 0.28], back: '#1d1d3a', exp: 0.85 },
};
// render(meshes, o) -> { w, h, data (RGB) }. o: size or [w, h]; dir: from the middle to the eye; at: what is looked at; wide:
// how much of the model's size fills the picture (1.15: a little room round it); fov 28; mood; clay: one grey; follow: the light
// comes over the eye's left shoulder; shadow:
// the key casts one, by rays (default true); skin: light through thin places; body(s, L, uv, kind, mesh, V, vertex): the set's own surface, s = { alb, rough,
// wet, N }; ss: samples a side of a pixel
export function render(meshes, o = {}) {
  const L = (Array.isArray(meshes) ? meshes : [meshes]).filter(m => m.idx.length), [W, H] = Array.isArray(o.size) ? o.size : [o.size || 420, o.size || 420], ss = o.ss || 2, w = W * ss, h = H * ss, b = o.box || bounds(L), D = norm(o.dir || VIEWS.story), C = o.at || b.mid;
  const M = typeof o.mood === 'object' ? o.mood : MOODS[o.mood || (o.clay ? 'clay' : 'park')], up = Math.abs(D[1]) > 0.98 ? [0, 0, -1] : [0, 1, 0], X = norm(cross(up, D)), Y = cross(D, X), fov = (o.fov || 28) * D2R, half = b.size * (o.wide || 1.15) / 2, dz = half / Math.tan(fov / 2) + (o.wide && o.wide < 0.8 ? 0 : b.size * 0.25), E = mad(C, D, dz), f = (Math.min(w, h) / 2) / Math.tan(fov / 2);
  const zb = new Float32Array(w * h).fill(0), who = new Int32Array(w * h).fill(-1), bu = new Float32Array(w * h), bv = new Float32Array(w * h), base = [0]; L.forEach(m => base.push(base[base.length - 1] + m.idx.length / 3));
  L.forEach((m, q) => {
    const n = m.pos.length / 3, sx = new Float64Array(n), sy = new Float64Array(n), iz = new Float64Array(n);
    for (let i = 0; i < n; i++) { const x = m.pos[3 * i] - E[0], y = m.pos[3 * i + 1] - E[1], z = m.pos[3 * i + 2] - E[2], d = -(x * D[0] + y * D[1] + z * D[2]); iz[i] = d > 1e-9 ? 1 / d : -1; sx[i] = w / 2 + (x * X[0] + y * X[1] + z * X[2]) * f / d; sy[i] = h / 2 - (x * Y[0] + y * Y[1] + z * Y[2]) * f / d; }
    for (let t = 0; t < m.idx.length; t += 3) {
      const a = m.idx[t], c = m.idx[t + 1], e = m.idx[t + 2]; if (iz[a] < 0 || iz[c] < 0 || iz[e] < 0) continue; const A = (sx[c] - sx[a]) * (sy[e] - sy[a]) - (sx[e] - sx[a]) * (sy[c] - sy[a]); if (Math.abs(A) < 1e-9) continue;
      const x0 = Math.max(0, Math.ceil(Math.min(sx[a], sx[c], sx[e]) - 0.5)), x1 = Math.min(w - 1, Math.floor(Math.max(sx[a], sx[c], sx[e]) - 0.5)), y0 = Math.max(0, Math.ceil(Math.min(sy[a], sy[c], sy[e]) - 0.5)), y1 = Math.min(h - 1, Math.floor(Math.max(sy[a], sy[c], sy[e]) - 0.5));
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const px = x + 0.5, py = y + 0.5, u = ((sx[c] - px) * (sy[e] - py) - (sx[e] - px) * (sy[c] - py)) / A, v = ((sx[e] - px) * (sy[a] - py) - (sx[a] - px) * (sy[e] - py)) / A, g = 1 - u - v; if (u < 0 || v < 0 || g < 0) continue;
        const z = u * iz[a] + v * iz[c] + g * iz[e], k = y * w + x; if (z > zb[k]) { zb[k] = z; who[k] = base[q] + t / 3; bu[k] = v * iz[c] / z; bv[k] = g * iz[e] / z; }
      }
    }
  });
  const brg = M.way[0] * D2R, el = M.way[1] * D2R, key = o.follow ? norm(add(add(mul(D, 0.62), mul(Y, 0.62)), mul(X, -0.48))) : o.key ? norm(o.key) : [Math.sin(brg) * Math.cos(el), Math.sin(el), -Math.cos(brg) * Math.cos(el)], x = (c, s) => lin(c).map(v => v * s * M.exp), KC = x(...M.key), FA = x(...M.a), FB = x(...M.b), back = lin(M.back).map(v => v * M.exp), sky = FA.map(v => v * 1.6), rim = FA.map(v => v * 0.35), thru = [KC[0] * 0.9, KC[1] * 0.32, KC[2] * 0.2], strip = [...norm([0.75, 0.35, 0.2]), 0.42];
  const T = o.shadow === false ? null : build(L), eps = b.size * 4e-4, floor = o.floor, out = new Float32Array(3 * w * h), wa = o.skin ? [0.735, 0.862, 0.909] : [0.83, 0.83, 0.83], wb = wa.map(v => 1 - v);
  for (let k = 0; k < w * h; k++) {
    const t = who[k], px = (k % w) + 0.5 - w / 2, py = h / 2 - Math.floor(k / w) - 0.5, ray = norm([0, 1, 2].map(c => X[c] * px + Y[c] * py - D[c] * f)); let c0;
    if (t < 0) {
      const g = 0.75 + 0.35 * (py / h + 0.5); c0 = back.map(v => v * g);
      if (floor !== undefined && ray[1] < 0) { const d = (floor - E[1]) / ray[1], P = mad(E, ray, d), s = T && T.hit([P[0], P[1] + eps, P[2]], key, b.size * 8) ? 0.12 : 1, r = Math.hypot(P[0] - b.mid[0], P[2] - b.mid[2]) / b.size, a = sm(2.4, 0.9, r), G = o.ground || [0.2, 0.2, 0.19]; c0 = c0.map((v, c) => v * (1 - a) + a * G[c] * (KC[c] * (key[1] * 0.85 + 0.15) * s + FA[c] + FB[c])); }
    } else {
      let q = 0; while (t >= base[q + 1]) q++; const m = L[q], e = 3 * (t - base[q]), i0 = m.idx[e], i1 = m.idx[e + 1], i2 = m.idx[e + 2], v1 = bu[k], v2 = bv[k], v0 = 1 - v1 - v2, A = (a, p, c) => a[p * i0 + c] * v0 + a[p * i1 + c] * v1 + a[p * i2 + c] * v2;
      const P = [0, 1, 2].map(c => A(m.pos, 3, c)), V = ray.map(v => -v); let N = norm([0, 1, 2].map(c => A(m.nrm, 3, c))); const geo = cross(sub([m.pos[3 * i1], m.pos[3 * i1 + 1], m.pos[3 * i1 + 2]], [m.pos[3 * i0], m.pos[3 * i0 + 1], m.pos[3 * i0 + 2]]), sub([m.pos[3 * i2], m.pos[3 * i2 + 1], m.pos[3 * i2 + 2]], [m.pos[3 * i0], m.pos[3 * i0 + 1], m.pos[3 * i0 + 2]]));
      const flip = dot(geo, V) < 0; if (flip) N = N.map(v => -v);
      const s = { alb: o.clay ? [0.42, 0.42, 0.42] : [0, 1, 2].map(c => A(m.col, 3, c)), rough: o.clay ? 0.5 : A(m.rough, 1, 0), wet: o.clay ? 0.5 : m.kind[4 * i0 + 1] / 255, N, ao: A(m.ao, 1, 0), thin: o.skin && !o.clay ? 1 - sm(0, 1, A(m.thick, 1, 0) / (o.skin === true ? m.thickMax || 1 : o.skin)) : 0, sun: 1 };
      if (o.flat) { N = s.N = norm(geo).map(v => (flip ? -v : v)); }
      if (o.body && !o.clay) o.body(s, P, m.uv ? [A(m.uv, 2, 0), A(m.uv, 2, 1)] : null, m.kind.subarray(4 * i0, 4 * i0 + 4), m, V, i0);
      N = s.N; if (T && dot(N, key) > -0.4) { const c = dot(N, key), d = c < 0.12 ? norm(mad(key, N, 0.12 - c)) : key; s.sun = T.hit([P[0] + N[0] * eps * 3, P[1] + N[1] * eps * 3, P[2] + N[2] * eps * 3], d, b.size * 4) ? 0 : 1; }
      const nl = dot(N, key), nv = Math.max(dot(N, V), 0), HH = norm([0, 1, 2].map(c => V[c] + key[c])), nh = dot(N, HH), a2 = s.rough ** 4, qq = nh * nh * (a2 - 1) + 1, kl = Math.min(a2 / (qq * qq * (2 * s.rough + 1)), 16) * Math.max(nl, 0) * s.sun, e4 = (1 - nv) ** 4, tt = Math.max(-0.8 * dot(V, key) - 0.28 * nv, 0) ** 3 * s.thin, R = N.map((v, c) => 2 * nv * v - V[c]), xx = Math.abs(dot(R, strip) - strip[3]), sk = (0.04 + 0.5 * e4) * s.ao * (1 + 3.3 * clamp(1 - xx / (0.1 + 0.4 * s.rough)) * clamp(R[1] * 2.2 + 0.1));
      c0 = [0, 1, 2].map(c => s.alb[c] * (KC[c] * clamp(nl * wa[c] + wb[c]) * s.sun + thru[c] * tt + (FA[c] + FB[c] * Math.max(-N[1], -0.6) * (N[1] < 0 ? 1 : 0) + FB[c] * 0.35) * s.ao) + (KC[c] * kl * 0.25 + sky[c] * sk) * s.wet + rim[c] * e4 * s.ao);
    }
    for (let c = 0; c < 3; c++) out[3 * k + c] = curveOut(c0[c]);
  }
  const data = new Uint8Array(3 * W * H); for (let y = 0; y < H; y++) for (let xx = 0; xx < W; xx++) for (let c = 0; c < 3; c++) { let s = 0; for (let j = 0; j < ss; j++) for (let i = 0; i < ss; i++) s += out[3 * ((y * ss + j) * w + xx * ss + i) + c]; data[3 * (y * W + xx) + c] = Math.round(255 * clamp(s / (ss * ss))); }
  return { w: W, h: H, data, px: f / dz / ss };
}
// pictures side by side; and one written out (by its ending: .png, .jpg)
export function sheetOf(list, cols = 4, gap = 4) {
  const w = Math.max(...list.map(p => p.w)), h = Math.max(...list.map(p => p.h)), n = Math.min(cols, list.length), r = Math.ceil(list.length / n), W = n * (w + gap) - gap, H = r * (h + gap) - gap, data = new Uint8Array(3 * W * H).fill(12);
  list.forEach((p, i) => { const x = (i % n) * (w + gap), y = Math.floor(i / n) * (h + gap); for (let j = 0; j < p.h; j++) data.set(p.data.subarray(3 * j * p.w, 3 * (j + 1) * p.w), 3 * ((y + j) * W + x)); });
  return { w: W, h: H, data };
}
export function save(p, file, quality = 88) {
  const n = p.data.length / (p.w * p.h); execFileSync('python3', ['-I', '-c', "import sys\nfrom PIL import Image\nw,h,n,f,q=sys.argv[1:]\nim=Image.frombytes('RGB' if n=='3' else 'RGBA',(int(w),int(h)),sys.stdin.buffer.read())\nim.convert('RGB').save(f,quality=int(q)) if f.endswith('.jpg') else im.save(f)", String(p.w), String(p.h), String(n), file, String(quality)], { input: Buffer.from(p.data), maxBuffer: 1 << 28 }); return file;
}

// ---- by hand ----
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const a = process.argv.slice(2), arg = (k, d) => { const i = a.indexOf('--' + k); return i < 0 ? d : a[i + 1]; }, file = a[0], only = arg('only'), out = arg('out'), lvl = +arg('level', 0);
  if (!file || !out || file.startsWith('--')) { console.log('node tools/forms/render.mjs <.bin or model file> [--only <name>] [--level 0] [--views ..] [--clay] --out <file.jpg>'); process.exit(1); }
  const M = file.endsWith('.bin') ? (await import('./pack.mjs')).read(fs.readFileSync(file)).meshes : {};
  if (!file.endsWith('.bin')) { const def = (await import(pathToFileURL(path.resolve(file)))).default, { buildOne } = await import('./run.mjs'); for (const n in def.models) if (!only || n === only) Object.assign(M, (await buildOne(def, n)).meshes); }
  const names = Object.keys(M).filter(n => !only || n === only); if (!names.length) { console.log(`no mesh '${only}'`); process.exit(1); }
  const views = arg('views', only || names.length === 1 ? 'front,right,back,left,top,below' : 'three').split(','), size = +arg('size', 360), o = { size: [size, Math.round(size * 0.8)], clay: a.includes('--clay'), follow: a.includes('--clay'), mood: arg('mood', a.includes('--clay') ? 'clay' : 'park'), wide: 0.85 };
  if (arg('wide')) o.wide = +arg('wide'); if (arg('at')) o.at = arg('at').split(',').map(Number); const pics = [];
  for (const n of names) for (const v of views) pics.push(render([M[n][Math.min(lvl, M[n].length - 1)]], { ...o, dir: VIEWS[v] || v.split(':').map(Number) }));
  save(sheetOf(pics, +arg('cols', 3)), out); console.log(`${out}: ${names.join(', ')} from ${views.join(', ')}`);
}
