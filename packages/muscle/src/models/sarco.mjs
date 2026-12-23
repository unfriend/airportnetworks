// data/sarco.bin: the inside of a muscle fibre, from its cut end down to its threads (src/notes/sarco.md says what is measured and what is drawn).
// Lengths in micrometres; x along the fibre (its cut end at 0, the fibre goes on to minus x), y up, z towards you.
//   MUSCLE_SRC=<downloads> node packages/muscle/src/models/sarco.mjs [--cache <folder> [--fresh <stage,...>]]        (about two minutes; with a cache, less)
// Its inputs, in $MUSCLE_SRC/sarco/: cells.json and face.webp, which src/models/sarco-face.py makes out of three slices of a real cross-section (--fetch
// gets them): the outline of every myofibril, mitochondrion and of the nucleus in one corner of a real fibre, and the picture itself, tinted.
import fs from 'node:fs';
import path from 'node:path';
import v8 from 'node:v8';
import { F, write, src } from './lib.mjs';
import { webps } from '../../../../tools/forms/maps.mjs';
const { rng, clamp, mix, noise3 } = F, TAU = 2 * Math.PI, hyp = Math.hypot, s01 = x => { x = clamp(x); return x * x * (3 - 2 * x); }, smooth = (a, b, x) => s01((x - a) / (b - a)), arg = n => { const i = process.argv.indexOf(n); return i < 0 ? null : process.argv[i + 1]; };
const CACHE = arg('--cache'), FRESH = (arg('--fresh') || '').split(','), kept = (name, make) => { if (!CACHE) return make(); const f = path.join(CACHE, 'sarco-' + name + '.v8'); if (fs.existsSync(f) && !FRESH.includes(name)) return v8.deserialize(fs.readFileSync(f)); const t = Date.now(), r = make(); fs.mkdirSync(CACHE, { recursive: true }); fs.writeFileSync(f, v8.serialize(r)); console.log(`made: ${name}, ${((Date.now() - t) / 1000).toFixed(0)} s`); return r; };

// ============================================================ the picture ==
// --fetch: the three slices of the micrograph src/models/sarco-face.py reads (it names the source), out of the published volume: level 1 (16 nm), a corner of 1120 x 1120 points
if (process.argv.includes('--fetch')) {
  const { default: zlib } = await import('node:zlib'), W = 1120, H = 1120, URL1 = 'https://janelia-cosem-datasets.s3.amazonaws.com/jrc_mus-skel-muscle-1/jrc_mus-skel-muscle-1.zarr/recon-1/em/fibsem-uint8/s1', info = await (await fetch(URL1 + '/zarr.json')).json();
  const [, sy, sx] = info.shape, sh = info.chunk_grid.configuration.chunk_shape, ch = info.codecs[0].configuration.chunk_shape, x0 = Math.round(.781 * sx - W / 2), y0 = Math.round(.352 * sy - H / 2), per = sh.map((v, i) => v / ch[i]), n = per[0] * per[1] * per[2], idx = new Map();
  const get = async (u, r) => { const q = await fetch(u, { headers: { Range: r } }); if (q.status !== 206) throw new Error(u + ' ' + q.status); return Buffer.from(await q.arrayBuffer()); }, index = k => { if (!idx.has(k)) idx.set(k, get(`${URL1}/c/${k}`, `bytes=-${n * 16 + 4}`)); return idx.get(k); };
  const dir = path.join(process.env.MUSCLE_SRC, 'sarco'); fs.mkdirSync(dir, { recursive: true });
  for (const z of [635, 636, 637]) {
    const img = Buffer.alloc(W * H), jobs = []; for (let cy = Math.floor(y0 / ch[1]); cy * ch[1] < y0 + H; cy++) for (let cx = Math.floor(x0 / ch[2]); cx * ch[2] < x0 + W; cx++) jobs.push([cy, cx]);
    const one = async ([cy, cx]) => {
      const cz = Math.floor(z / ch[0]), s = [Math.floor(cz / per[0]), Math.floor(cy / per[1]), Math.floor(cx / per[2])].join('/'), ix = await index(s), k = ((cz % per[0]) * per[1] + (cy % per[1])) * per[2] + (cx % per[2]), off = Number(ix.readBigUInt64LE(16 * k)), len = ix.readBigUInt64LE(16 * k + 8); if (len === 0xffffffffffffffffn) return;
      const c = await get(`${URL1}/c/${s}`, `bytes=${off}-${off + Number(len) - 1}`), raw = zlib.zstdDecompressSync(c.subarray(0, c.length - 4)), zl = z % ch[0]; for (let y = 0; y < ch[1]; y++) { const Y = cy * ch[1] + y - y0; if (Y < 0 || Y >= H) continue; for (let x = 0; x < ch[2]; x++) { const X = cx * ch[2] + x - x0; if (X >= 0 && X < W) img[Y * W + X] = raw[(zl * ch[1] + y) * ch[2] + x]; } }
    };
    for (let i = 0; i < jobs.length; i += 8) await Promise.all(jobs.slice(i, i + 8).map(one)); fs.writeFileSync(path.join(dir, `s1_${z}.raw`), img); console.log(`slice ${z}: ${W} x ${H}, from ${x0}, ${y0}`);
  }
  process.exit(0);
}

// ============================================================ the numbers ==
export const N = {
  S0: 2.6,           // a sarcomere at rest, Z disc to Z disc
  S1: 2.1,           // pulled together
  SA: 2.4,           // the stripes of the gap chapter's fibre, where we come from
  thick: .80,        // half a thick thread
  bare: .08,         // half its bare middle
  crown: .0143,      // from one ring of heads to the next
  thin: 1.03,        // a thin thread, from the middle of its Z disc to its tip
  a: .044,           // from thick thread to thick thread
  tri: .80,          // where the T tubules lie: the border of the dark and the light band, from the M line
  cut: 1.95,         // where our strand is cut off, from the M line of the sarcomere we go into
};
const KEY2 = (v => { const l = hyp(...v); return v.map(x => x / l); })([.42, .70, .58]);   // (this set's own light, for the shade that is baked: it falls on the cut end)
const D = JSON.parse(fs.readFileSync(src('sarco/cells.json'), 'utf8')), OUT = D.outline, rho = a => { let u = a / TAU * OUT.length; u -= Math.floor(u / OUT.length) * OUT.length; const i = Math.floor(u), f = u - i, n = OUT.length, g = k => OUT[(i + k + n) % n]; return mix(g(0), g(1), f); };

// ============================================================== outlines ==
const area = p => { let s = 0; for (let i = 0, j = p.length - 1; i < p.length; j = i++) s += p[j][0] * p[i][1] - p[i][0] * p[j][1]; return s / 2; };
const ccw = p => (area(p) < 0 ? p.slice().reverse() : p), mid = p => { let y = 0, z = 0, A = 0; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const c = p[j][0] * p[i][1] - p[i][0] * p[j][1]; A += c; y += c * (p[j][0] + p[i][0]); z += c * (p[j][1] + p[i][1]); } return [y / (3 * A), z / (3 * A)]; };
const round = p => { let s = 0; for (let i = 0; i < p.length; i++) { const q = p[(i + 1) % p.length]; s += hyp(q[0] - p[i][0], q[1] - p[i][1]); } return s; };
const even = (p, n) => { const L = round(p), o = []; let i = 0, at = 0, seg = 0; const len = k => hyp(p[(k + 1) % p.length][0] - p[k][0], p[(k + 1) % p.length][1] - p[k][1]); seg = len(0); for (let k = 0; k < n; k++) { const t = k / n * L; while (at + seg < t) { at += seg; i++; seg = len(i); } const f = (t - at) / seg, a = p[i], b = p[(i + 1) % p.length]; o.push([mix(a[0], b[0], f), mix(a[1], b[1], f)]); } return o; };
const soften = (p, k) => { for (let q = 0; q < k; q++) p = p.map((e, i) => { const a = p[(i + p.length - 1) % p.length], b = p[(i + 1) % p.length]; return [.5 * e[0] + .25 * (a[0] + b[0]), .5 * e[1] + .25 * (a[1] + b[1])]; }); return p; };
// outward normals of a counter-clockwise outline
const outward = p => p.map((e, i) => { const a = p[(i + p.length - 1) % p.length], b = p[(i + 1) % p.length], y = b[1] - a[1], z = -(b[0] - a[0]), l = hyp(y, z) || 1; return [y / l, z / l]; });
const inside = (p, y, z) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > z) !== (p[j][1] > z) && y < (p[j][0] - p[i][0]) * (z - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
const edge = (p, y, z) => { let b = 1e9; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const ey = p[i][0] - p[j][0], ez = p[i][1] - p[j][1], t = clamp(((y - p[j][0]) * ey + (z - p[j][1]) * ez) / (ey * ey + ez * ez)); b = Math.min(b, hyp(y - p[j][0] - t * ey, z - p[j][1] - t * ez)); } return b; };
// a flat piece cut into triangles, ear by ear (counter-clockwise)
const ears = p => { const I = p.map((_, i) => i), T = [], X = (a, b, c) => (p[b][0] - p[a][0]) * (p[c][1] - p[a][1]) - (p[b][1] - p[a][1]) * (p[c][0] - p[a][0]); let guard = 0; while (I.length > 3 && guard++ < 5000) { let best = -1, q = -1e9; for (let k = 0; k < I.length; k++) { const a = I[(k + I.length - 1) % I.length], b = I[k], c = I[(k + 1) % I.length], x = X(a, b, c); if (x <= 0) continue; if (I.some(e => e !== a && e !== b && e !== c && X(a, b, e) >= 0 && X(b, c, e) >= 0 && X(c, a, e) >= 0)) continue; const L = hyp(p[c][0] - p[a][0], p[c][1] - p[a][1]), w = x / (L * L + 1e-6); if (w > q) { q = w; best = k; } } if (best < 0) { best = 0; } T.push([I[(best + I.length - 1) % I.length], I[best], I[(best + 1) % I.length]]); I.splice(best, 1); } T.push(I); return T; };

// ============================================================ a mesh by hand ==
// v(p, n, more): more: [s along the outline, how far its stripes are out of step, kind, chance]
const heap = () => { const P = [], M = [], I = []; return { P, M, I, v(p, m) { P.push(...p); M.push(...m); return P.length / 3 - 1; }, tri(...t) { I.push(...t); }, n: () => P.length / 3 }; };
const done = h => { const m = F.mesh(Float32Array.from(h.P), Uint32Array.from(h.I)); F.normals(m); m.more = h.M; return m; };
const packed = (A, name, m, scale, rough) => {   // int16 places, int8 normals, bytes [rough, 0, open, sun], more as it is
  const n = m.pos.length / 3, p = new Int16Array(4 * n), q = new Int8Array(4 * n), b = new Uint8Array(4 * n), e = new Int16Array(4 * n); let far = 0;
  for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) { far = Math.max(far, Math.abs(m.pos[3 * i + k])); p[4 * i + k] = Math.round(clamp(m.pos[3 * i + k] / scale, -1, 1) * 32767); q[4 * i + k] = Math.round(clamp(m.nrm[3 * i + k], -1, 1) * 127); } b[4 * i] = 255 * (rough ? rough(i) : .5); b[4 * i + 2] = 255 * clamp(m.ao[i]); b[4 * i + 3] = 255 * clamp(m.sun ? m.sun[i] : 1); if (m.more) for (let k = 0; k < 4; k++) e[4 * i + k] = Math.round(1000 * m.more[4 * i + k]); }
  if (far > scale) throw new Error(`${name}: ${far} is more than ${scale}`);
  A[name + '_p'] = p; A[name + '_n'] = q; A[name + '_b'] = b; if (m.more) A[name + '_m'] = e; A[name + '_i'] = n < 65536 ? Uint16Array.from(m.idx) : m.idx; console.log(`${name}: ${m.idx.length / 3} triangles, ${n} points`); return scale;
};

// ============================================================== the skin ==
// The fibre of the gap chapter (its src/models/gap.mjs: the same noise, the same nuclei under the skin), our x + 82.25 its x; towards the cut end it takes on the
// real fibre's outline. more: [how far along the rolled hem, or -1, angle, how high a nucleus lifts it, 0]
const GX = 82.25, RG = 8, big = noise3(400), NUC = [[31, 1.0, 5.6, 1.8, .6], [44, .4, 5.6, 1.8, .6], [57, 1.7, 5.4, 1.7, .5], [16, 2.9, 5.6, 1.8, .6], [22, -.3, 5.6, 1.8, .6], [10.6, .92, 5.6, 1.7, .6], [-14, 2.4, 5.6, 1.8, .6], [-19, .1, 5.6, 1.8, .6], [-40, -.2, 5.6, 1.8, .6], [39, 2.6, 5.6, 1.8, .6]];
const lift = (x, a) => { let k = 0; for (const [u, b, l, w, h] of NUC) { let d = a - b; d -= TAU * Math.round(d / TAU); const q = ((x - u) / l) ** 2 + (d * RG / w) ** 2; k = Math.max(k, h * Math.sqrt(Math.max(0, 1 - q * .8)) * smooth(1.25, .3, q)); } return k; };
const skinR = (x, a) => { const g = x + GX, far = smooth(8.5, 16, Math.abs(g)) + smooth(.9, 1.8, Math.abs(a - .1)) * smooth(7, 3, Math.abs(g)), nu = lift(g, a), q = RG * (1 + .040 * Math.min(1, far) * big(g * .07, Math.cos(a) * 1.1, Math.sin(a) * 1.1)) + nu, k = smooth(-27, -18, x); return [mix(q, rho(a) + .09, k), nu * (1 - k)]; };
const SK = 60;
function skin() {
  const h = heap(), X = [], HEM = 7; for (let i = 0; i <= HEM; i++) X.push([0, 1 - i / HEM]); for (let x = 0; x > -20; x -= .9) X.push([x, -1]); for (let x = -20; x > -36; x -= 1.4) X.push([x, -1]); for (let x = -36; x >= -152; x -= 2.6) X.push([x, -1]);
  for (const [x, t] of X) for (let j = 0; j <= SK; j++) { let a = j / SK * TAU; if (a > Math.PI) a -= TAU; const [q, nu] = skinR(x, a), b = j / SK * TAU; h.v([x, q * Math.cos(b), q * Math.sin(b)], [t, b, nu, 0]); }
  const w = SK + 1; for (let i = 0; i + 1 < X.length; i++) for (let j = 0; j < SK; j++) { const p = i * w + j, r = p + w; h.tri(p, r, p + 1, p + 1, r, r + 1); }
  const m = done(h); for (let i = 0; i < X.length; i++) for (let k = 0; k < 3; k++) { const p = 3 * (i * w) + k, q = 3 * (i * w + SK) + k, v = .5 * (m.nrm[p] + m.nrm[q]); m.nrm[p] = m.nrm[q] = v; }
  let s = 0; for (let i = 0; i < m.pos.length / 3; i++) s += m.nrm[3 * i + 1] * m.pos[3 * i + 1] + m.nrm[3 * i + 2] * m.pos[3 * i + 2]; if (s < 0) throw new Error('the skin is inside out'); return m;
}

// ========================================================== the bundle ==
// every myofibril with its real outline, cut across by a knife that was not quite even; those at the edge go on along the fibre (the others are not seen), wandering a little, their
// stripes a little out of step. kind (more[2]): 0 a side, 1 a cut face, 2 a mitochondrion's side, 3 its cut, 4 the nucleus, 5 its cut, 6 the floor between them
const LONG = 18.5, wob = noise3(77), slow = noise3(91);
const lag = (y, z, r) => .24 * slow(y * .16, z * .16, 3) + .10 * slow(y * .5, z * .5, 9) + .05 * (r - .5);
function bundle() {
  const h = heap(), r = rng(5), all = D.cells.map(c => ccw(c.p)), O = Array.from({ length: 96 }, (_, k) => { const a = k / 96 * TAU; return [rho(a) * Math.cos(a), rho(a) * Math.sin(a)]; }), sides = [];
  const cap = (p, x, x1, inset, kind, ph, seed, dome = 0) => {   // a bevel and a lid
    const c = mid(p), nn = outward(p), a = p.map(([y, z], i) => h.v([x, y, z], [0, ph, kind, seed])), b = p.map(([y, z], i) => h.v([x1, y - nn[i][0] * inset, z - nn[i][1] * inset], [1, ph, kind, seed])), n = p.length;
    for (let i = 0; i < n; i++) { const j = (i + 1) % n; h.tri(a[i], a[j], b[i], a[j], b[j], b[i]); }
    if (dome) { const m = h.v([x1 + dome, c[0], c[1]], [1, ph, kind, seed]); for (let i = 0; i < n; i++) h.tri(b[i], b[(i + 1) % n], m); return; }
    for (const t of ears(p)) h.tri(b[t[0]], b[t[1]], b[t[2]]);
  };
  const wall = (p, xs, kind, ph, seed, wander, open, slim) => {   // xs: from the cut backwards; open(i): whether a side from corner i to the next is seen further back
    const n = p.length, L = [0]; for (let i = 0; i < n; i++) { const q = p[(i + 1) % n]; L.push(L[i] + hyp(q[0] - p[i][0], q[1] - p[i][1])); } const c = mid(p);
    const row = (x, k) => { const w = smooth(0, -4, x) * wander, dy = w * wob(x * .22, seed * 9, 1), dz = w * wob(x * .22, seed * 9, 8), t = slim ? slim(x) : 1; return Array.from({ length: n + 1 }, (_, i) => { const e = p[i % n]; return h.v([x, c[0] + (e[0] - c[0]) * t + dy, c[1] + (e[1] - c[1]) * t + dz], [L[i], ph, kind, seed]); }); };
    let a = row(xs[0], 0); for (let k = 1; k < xs.length; k++) { const b = row(xs[k], k); for (let i = 0; i < n; i++) if (xs[k] > -.9 || open(i)) h.tri(b[i], b[i + 1], a[i], b[i + 1], a[i + 1], a[i]); a = b; }
  };
  const near = p => p.map(([y, z]) => { const a = Math.atan2(z, y); return rho(a) - hyp(y, z); });
  all.forEach((p, i) => {
    if (!i) return;   // (the first is the strand that comes out: it has a mesh of its own)
    const c = mid(p), seed = r(), ph = lag(c[0], c[1], seed), x = -.03 + .035 * (r() - .5) + .035 * wob(c[0] * .3, c[1] * .3, 5); wall(p, Math.min(...near(p)) < .7 ? [x, -.35, -.8] : [x, -.3], 0, ph, seed, 0, () => true); cap(p, x, x + .016, .018, 1, ph, seed);
  });
  D.mito.forEach(e => { let p = ccw(e.p); if (p.length > 14) p = ccw(even(p, 14)); const seed = r(), c = mid(p), x = -.035 + .04 * (r() - .5), dd = Math.min(...near(p)), len = dd < .7 ? .45 + .8 * r() : .5; wall(p, dd < .7 ? [x, -len * .45, -len * .72, -len * .88, -len * .97, -len] : [x, -.6], 2, 0, seed, 0, () => true, dd < .7 ? q => Math.max(.004, 1 - (q / len) ** 3) ** .5 : null); cap(p, x, x + .022, .028, 3, 0, seed, .010); });
  { const p = ccw(soften(even(ccw(D.nucleus), 30), 1)).map(([y, z]) => { const l = hyp(y, z), q = Math.min(l, rho(Math.atan2(z, y)) - .14); return [y / l * q, z / l * q]; }), len = 5.4, xs = [-.04]; for (let k = 1; k <= 9; k++) xs.push(-len * Math.sin(k / 9 * Math.PI / 2)); wall(p, xs, 4, 0, .3, 0, () => true, q => Math.sqrt(Math.max(.004, 1 - (q / len) ** 2))); cap(p, -.04, .0, .05, 5, 0, .3); }
  // the floor: what lies between them, a little deeper
  { const p = O.map(([y, z]) => [y * .992, z * .992]), n = p.length, rows = 12, V = []; for (let k = 0; k <= rows; k++) V.push(p.map(([y, z]) => h.v([-.10, y * k / rows, z * k / rows], [0, 0, 6, .5]))); for (let k = 0; k < rows; k++) for (let i = 0; i < n; i++) { const j = (i + 1) % n; h.tri(V[k][i], V[k + 1][i], V[k + 1][j], V[k][i], V[k + 1][j], V[k][j]); } }
  strands(h);
  console.log(`the bundle: ${all.length} myofibrils`);
  // (every corner its own vertex where a bevel meets a lid: normals by angle)
  const m = F.mesh(Float32Array.from(h.P), Uint32Array.from(h.I)); F.normals(m); m.more = h.M; return m;
}
// the outer myofibrils further back, as one closed sheet: strand beside strand, a groove between two, their borders wandering; it lies a little deeper where a nucleus or a heap of mitochondria sits on it
const RIM = (() => { const n = 180, q = Array.from({ length: n }, (_, k) => { const a = k / n * TAU; let far = 0; D.cells.forEach(c => c.p.forEach(e => { let d = Math.atan2(e[1], e[0]) - a; d -= TAU * Math.round(d / TAU); if (Math.abs(d) < .05) far = Math.max(far, hyp(...e)); })); return rho(a) - far; }); let o = q; for (let k = 0; k < 6; k++) o = o.map((v, i) => .5 * v + .25 * (o[(i + 1) % n] + o[(i + n - 1) % n])); return a => { let u = a / TAU * n; u = ((u % n) + n) % n; const i = Math.floor(u); return mix(o[i], o[(i + 1) % n], u - i); }; })();
const BORDERS = (() => { const r = rng(8), w = []; let sum = 0; while (sum < 52) { const q = .72 + .62 * r(); w.push(q); sum += q; } const o = []; let at = 0; for (const q of w) { o.push(at / sum * TAU); at += q; } return o; })(), border = (i, x) => BORDERS[i % BORDERS.length] + (i >= BORDERS.length ? TAU : 0) + .034 * wob(x * .17, (i % BORDERS.length) * 3.7, 2) + .010 * wob(x * .7, (i % BORDERS.length) * 5.1, 4);
const inset = (x, a) => { const q = RIM(a), nu = smooth(.8, 1.6, q); let d = .10 + (q - .06) * mix(smooth(-2.8, -.4, x), Math.sqrt(Math.max(0, 1 - (x / 6.2) ** 2)), nu); for (const [u, b, l, w, h] of nucleiAt()) { let e = a - b; e -= TAU * Math.round(e / TAU); const k = ((x - u) / (l * 1.05)) ** 2 + (e * 8 / (w * 1.1)) ** 2; d = Math.max(d, .10 + .42 * smooth(1.25, .4, k)); } return d; };
function strands(h) {
  const r = rng(17), n = BORDERS.length, F0 = [0, .06, .2, .5, .8, .94, 1], DEEP = [.30, .13, .03, 0, .03, .13, .30], X = [-.45, -1.1]; while (X[X.length - 1] > -LONG) X.push(X[X.length - 1] - 1.05);
  for (let i = 0; i < n; i++) {
    const seed = r(), m = .5 * (border(i, -4) + border(i + 1, -4)), ph = lag(8 * Math.cos(m), 8 * Math.sin(m), seed), up = .07 * (r() - .5); let last = null;
    for (const x of X) { const a = border(i, x), b = border(i + 1, x), row = F0.map((q, k) => { const t = mix(a, b, q), R = rho(t) - inset(x, t) - DEEP[k] * (k === 0 || k === 6 ? 1 : 1 + .3 * wob(x * .4, seed * 40, k)) + (k > 0 && k < 6 ? up + .05 * wob(x * .3, seed * 60, 1) : 0); return h.v([x, R * Math.cos(t), R * Math.sin(t)], [(t - m) * 8.4 + 20, ph, 0, seed]); }); if (last) for (let k = 0; k < 6; k++) h.tri(row[k], row[k + 1], last[k], row[k + 1], last[k + 1], last[k]); last = row; }
  }
  console.log(`the outer strands: ${n}`);
}
// on the sides: mitochondria in the grooves between the outer strands, mostly two by two, one on either side of a Z disc, lying across; and nuclei, flat under the skin. Each: x (from the Z disc it
// belongs to: which one, how far off), angle, how deep, half its length across, its two half widths, its turn, chance
function side() {
  const r = rng(12), B = [];
  const NU = nucleiAt();
  for (let k = 0; k < 8; k++) for (let i = 0; i < BORDERS.length; i++) {
    const a = border(i, -.65 - S0 * k); if (r() > .62) continue;
    for (const s of [-1, 1]) { if (r() < .22) continue; const w = .085 + .06 * r(), L = .16 + .34 * r() * r(), deep = .17 + .10 * r(), x = [k, s * (.17 + .10 * r())]; if (NU.some(n => hyp((-.65 - 2.6 * k + x[1] - n[0]) / (n[2] + .3), ((a - n[1] + Math.PI * 3) % TAU - Math.PI) * 8 / (n[3] + .3)) < 1)) continue; B.push(x[0], x[1], a + (r() - .5) * .03, deep, L, w, w * (.8 + .5 * r()), (r() - .5) * .5); }
  }
  // (a few long ones that run along the groove, over one or two stripes)
  for (let i = 0; i < 26; i++) { const k = Math.floor(r() * 7), o = (r() - .5) * 1.6, a = border(Math.floor(r() * BORDERS.length), -.65 - S0 * k); if (NU.some(n => { const l = -.65 - S0 * k + o; let e = a - n[1]; e -= TAU * Math.round(e / TAU); return hyp((l - n[0]) / (n[2] + .9), e * 8 / (n[3] + .3)) < 1; })) continue; B.push(k, o, a, .16 + .06 * r(), .5 + .9 * r(), .07 + .04 * r(), .07 + .05 * r(), Math.PI / 2 + (r() - .5) * .2); }
  // (heaps of them round the nuclei)
  for (const n of NU) for (let i = 0; i < 26; i++) { const t = r() * TAU, e = 1.05 + .28 * r(); B.push(Math.round((-.65 - n[0] - n[2] * e * Math.cos(t)) / 2.6), 0, n[1] + n[3] * e * Math.sin(t) / 8, .10 + .14 * r(), .15 + .22 * r(), .11 + .07 * r(), .11 + .07 * r(), r() * 3); const k = B.length - 8; B[k + 1] = n[0] + n[2] * e * Math.cos(t) - (-.65 - 2.6 * B[k]); }
  for (let i = B.length - 8; i >= 0; i -= 8) if (-.65 - 2.6 * B[i] + B[i + 1] > -.35 || -.65 - 2.6 * B[i] + B[i + 1] < -LONG) B.splice(i, 8);
  return Float32Array.from(B);
}
const nucleiAt = () => [[-8.6, 1.02, 4.6, 1.35, .40], [-14.8, .02, 4.4, 1.3, .38], [-11.2, 2.45, 4.6, 1.3, .38], [-9.2, -1.6, 4.6, 1.3, .4]];   // x, angle, half length, half width, half height

// =========================================================== our strand ==
const SEC = 64, strand = (() => { const p = ccw(D.cells[0].p), c = mid(p); let q = even(soften(even(p, 160).map(([y, z]) => [y - c[0], z - c[1]]), 40), SEC); const n = outward(q); const start = q.reduce((b, e, i) => (Math.atan2(e[1], e[0]) ** 2 < Math.atan2(q[b][1], q[b][0]) ** 2 ? i : b), 0); const roll = a => a.slice(start).concat(a.slice(0, start)); return { at: c, p: roll(q), n: roll(n), round: round(q), area: area(q) }; })();
console.log(`our strand: ${strand.area.toFixed(2)} um2, ${strand.round.toFixed(2)} um round, from ${strand.at.map(v => v.toFixed(2))}`);

// ================================================================ the lace ==
// the sarcoplasmic reticulum of one sarcomere, laid out flat: x along the strand (S0 long, the M line at 0), s round it, h off its surface. Tubes along the borders of cells: long ones over the dark band,
// a close mesh over the M line, short ones over the Z disc; wide sacs on both sides of each T tubule (two of these a sarcomere, at the borders of dark and light)
const P = strand.round, S0 = N.S0, TX = N.tri;
function lace() {
  const r = rng(31), SITES = [], per = (v, L) => v - L * Math.round(v / L), dens = x => { const a = Math.abs(x); return a < .13 ? [.100, .100] : a < TX - .1 ? [.300, .112] : a < TX + .1 ? [.13, .13] : [.165, .130]; };
  for (let k = 0, miss = 0; k < 60000 && miss < 9000; k++) { const x = (r() - .5) * S0, s = r() * P, d = dens(x); let ok = true; for (const q of SITES) { const e = [.5 * (d[0] + q[2]), .5 * (d[1] + q[3])]; if (hyp(per(x - q[0], S0) / e[0], per(s - q[1], P) / e[1]) < 1.02) { ok = false; break; } } if (ok) { SITES.push([x, s, ...d]); miss = 0; } else miss++; }
  const w1 = noise3(5), w2 = noise3(6), cs = s => [Math.cos(s / P * TAU) * P / TAU, Math.sin(s / P * TAU) * P / TAU], smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k / 4; };
  const field = (x, s, h, near) => {   // under 0 inside
    const [cy, cz] = cs(s), a = Math.abs(x), sx = x < 0 ? -1 : 1;
    let d = 9; { let b0 = 1e9, b1 = null; for (const q of near) { const m = .5 * (q[2] + q[3]), ex = per(x - q[0], S0) * m / q[2], es = per(s - q[1], P) * m / q[3], e = ex * ex + es * es; if (e < b0) { b0 = e; b1 = q; } } const m = .5 * (b1[2] + b1[3]), kx = m / b1[2], ks = m / b1[3], ax = per(x - b1[0], S0) * kx, as = per(s - b1[1], P) * ks; let g = 9; for (const q of near) { if (q === b1) continue; const ux = per(q[0] - b1[0], S0) * kx, us = per(q[1] - b1[1], P) * ks, l = hyp(ux, us); if (l > .8) continue; g = smin(g, (ux * (ux / 2 - ax) + us * (us / 2 - as)) / l, .012); } d = g; }
    const hh = .034 + .010 * w1(x * 3, cy * 3, cz * 3), rr = (a < .13 ? .0225 : a < TX - .1 ? .0195 : .0205) * (1 + .22 * w2(x * 5, cy * 5, cz * 5)); let f = hyp(d, (h - hh) * .95) - rr;
    // the sacs and the tubule between them
    const cx = TX + .018 * w1(cy * 2.2, cz * 2.2, sx * 5), gap = .062, rs = .040 * (1 + .20 * w2(cy * 4, cz * 4, sx * 7)); for (const e of [-1, 1]) f = smin(f, hyp((a - cx - e * gap) * .92, (h - .042) * .95) - rs, .022);
    f = Math.max(f, .024 - Math.abs(a - cx)); f = Math.min(f, hyp((a - cx) * 1.05, (h - .040) * .8) - .0165 * (1 + .12 * w1(cy * 6, cz * 6, 2 * sx))); return f;
  };
  const cell = .0092, nx = Math.round(S0 / cell), ns = Math.round(P / cell), dx = S0 / nx, ds = P / ns, nh = 13, h0 = -.012, g = new Float32Array((nx + 1) * (ns + 1) * nh);
  for (let j = 0; j <= ns; j++) for (let i = 0; i <= nx; i++) { const x = -S0 / 2 + i * dx, s = j * ds, near = SITES.filter(q => Math.abs(per(x - q[0], S0)) < .5 && Math.abs(per(s - q[1], P)) < .34); for (let k = 0; k < nh; k++) g[(k * (ns + 1) + j) * (nx + 1) + i] = -field(x, s, h0 + k * .0092, near); }
  console.log(`the lace: ${SITES.length} meshes, a field of ${nx + 1} x ${ns + 1} x ${nh}`); return { g, nx, ns, nh, dx, ds, h0, dh: .0092, sites: SITES };
}
// the same as two pictures, for the strands that are far off (what a pixel would else have to work out, worked out once): the band: one sarcomere of a strand's surface, its stripes with the lace on
// them, square-root colour; the slope: how both lean (red along, green round), and the lace's shadow alone (blue) for our own strand, whose lace is a real one. u along (the M line at 0.5), v round
const sq = c => c.map(v => Math.sqrt(clamp(v))), bl = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
export const STRIPE = { I: '#74443e', A: '#5c1f1b', H: '#78372d', M: '#63302a', Z: '#2b0f0d' };
function pictures(L, W, H) {
  const at = (i, j, k) => L.g[(k * (L.ns + 1) + j) * (L.nx + 1) + i], h = new Float32Array(W * H), C = Object.fromEntries(Object.entries(STRIPE).map(([k, v]) => [k, F.lin(v)])), n1 = noise3(61), n2 = noise3(62), lace = F.lin('#866a6b'), tube = F.lin('#637b83');
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = (x + .5) / W * L.nx, v = (y + .5) / H * L.ns, i = Math.min(L.nx - 1, Math.floor(u)), j = Math.min(L.ns - 1, Math.floor(v)), a = u - i, b = v - j, G = k => mix(mix(at(i, j, k), at(i + 1, j, k), a), mix(at(i, j + 1, k), at(i + 1, j + 1, k), a), b); for (let k = L.nh - 1; k > 0; k--) { const p = G(k - 1), q = G(k); if (p > 0 && q <= 0) { h[y * W + x] = L.h0 + (k - 1 + p / (p - q)) * L.dh; break; } } }
  const hh = (x, y) => h[((y % H) + H) % H * W + ((x % W) + W) % W], fine = (x, y) => { const s = y / H * TAU, l = x / W * TAU; return .6 * n1(Math.cos(s) * 13, Math.sin(s) * 13, Math.cos(l) * .8 + 3) + .4 * n2(Math.cos(s) * 29, Math.sin(s) * 29, Math.sin(l) * 1.2); };
  const band = F.image(W, H, (u, v, x, y) => {
    const e = Math.abs(u - .5) * S0 + .012 * n1(Math.cos(v * TAU) * 3, Math.sin(v * TAU) * 3, 7), Hz = S0 / 2 - N.thin, a = 1 - smooth(N.thick - .03, N.thick + .03, e), m = 1 - smooth(Hz - .03, Hz + .03, e), z = smooth(S0 / 2 - .062, S0 / 2 - .028, e); let c = bl(C.I, bl(C.A, C.H, m), a); c = bl(c, C.M, .7 * Math.exp(-e * e * 900)); c = bl(c, C.Z, .85 * z).map(q => q * (1 + .32 * fine(x, y)));
    const t = hh(x, y), g = clamp(.36 * hh(x - 4, y + 4) / .05 + .30 * hh(x - 8, y + 9) / .05 + .2 * hh(x + 3, y + 2) / .05); c = c.map(q => q * (1 - .62 * g)); if (t > .003) c = bl(c, bl(lace, tube, smooth(.034, .020, Math.abs(Math.abs(u - .5) * S0 - TX))).map(q => q * (.42 + 6.5 * t)), .92); return sq(c);
  }, { raw: true });
  const slope = F.image(W, H, (u, v, x, y) => { const d = (a, b) => clamp(.5 + a * b, 0, 1), sh = clamp(.5 * hh(x - 3, y + 3) / .05 + .3 * hh(x - 7, y + 8) / .05 + .4 * hh(x, y) / .05); return [d(hh(x - 1, y) - hh(x + 1, y), 6), d(hh(x, y - 1) - hh(x, y + 1) + .0035 * (fine(x, y - 1) - fine(x, y + 1)), 6), sh]; }, { raw: true });
  return { band, slope };
}
// the thin thread as a picture (77 nm of it, two half turns; 12.4 nm across): two strands of beads, a cord in each groove, a knot on it every 38.5 nm. Red, green: its slope across and along;
// blue: how pale (the cords dark, hollows darker); alpha: how much is covered. In bytes, not as a picture file: the slopes must be exact, and it is small
function rope(W, H) {
  const o = new Uint8Array(4 * W * H), SS = 4; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let sx = 0, sy = 0, pale = 0, cov = 0; for (let k = 0; k < SS * SS; k++) {
      const a = (x + (k % SS + .5) / SS) / W * 77, d0 = ((y + (Math.floor(k / SS) + .5) / SS) / H - .5) * 12.4, ph = Math.PI * a / 38.5; let best = -9, n = null, c = 0;
      for (let s = 0; s < 2; s++) { const g = ph + Math.PI * s, cy = 2.15 * Math.cos(g), cz = 2.15 * Math.sin(g), b = a / 5.5 + .5 * s, u = (b - Math.floor(b) - .5) * 5.5, r2 = 7.6 - .42 * u * u, d = d0 - cy; if (d * d < r2) { const z = Math.sqrt(r2 - d * d); if (cz + z > best) { best = cz + z; n = [d, .42 * u, z]; c = .80 + .20 * Math.min(1, z / 2) - .30 * Math.max(0, 1 - best / 2.2); } } }
      for (let s = 0; s < 2; s++) { const g = ph + Math.PI / 2 + Math.PI * s, q = a / 38.5 + .25 * s, k2 = (q - Math.floor(q) - .5) * 38.5, r = .95 + 1.45 * Math.exp(-k2 * k2 / 9), cy = 3.7 * Math.cos(g), cz = 3.7 * Math.sin(g), d = d0 - cy; if (Math.abs(d) < r) { const z = Math.sqrt(r * r - d * d); if (cz + z > best) { best = cz + z; n = [d, 0, z]; c = .16 + .34 * Math.exp(-k2 * k2 / 9); } } }
      if (n) { const l = hyp(...n); sx += n[0] / l; sy += n[1] / l; pale += c; cov++; }
    }
    const q = 4 * (y * W + x), c = Math.max(1, cov); o[q] = Math.round(127.5 + 127.5 * sx / c); o[q + 1] = Math.round(127.5 + 127.5 * sy / c); o[q + 2] = Math.round(255 * clamp(pale / c)); o[q + 3] = Math.round(255 * cov / (SS * SS));
  }
  // (what is not covered takes its neighbours' colour, or a far-off thread would have a dark rim)
  for (let k = 0; k < 12; k++) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const q = 4 * (y * W + x); if (o[q + 3] || o[q + 2]) continue; for (const e of [y > 0 ? -W : 0, y < H - 1 ? W : 0]) { const p = q + 4 * e; if (e && o[p + 2]) { o[q] = o[p]; o[q + 1] = o[p + 1]; o[q + 2] = o[p + 2]; break; } } }
  return o;
}
// the same as round tubes, for our own strand, where one sees it from close by: each border between two cells a tube with its two ends and its middle, the sacs and the tubules in lengths. Twelve numbers
// each: [x, s of its start, of its middle, of its end, how thick there (three), kind (0 lace, 1 sac, 2 tubule), chance, 0]
function tubes(SITES) {
  const per = (v, L) => v - L * Math.round(v / L), W = 520, H = Math.round(P / .005), w1 = noise3(5), w2 = noise3(6), cs = s => [Math.cos(s / P * TAU) * P / TAU, Math.sin(s / P * TAU) * P / TAU], r = rng(77), out = [], at = (i, j) => [-S0 / 2 + i / W * S0, j / H * P];
  const lab = new Int16Array(W * H), wrap = (i, n) => ((i % n) + n) % n; for (let i = 0; i < W; i++) { const x = -S0 / 2 + (i + .5) / W * S0, near = SITES.map((q, k) => [q, k]).filter(([q]) => Math.abs(per(x - q[0], S0)) < .5); for (let j = 0; j < H; j++) { const s = (j + .5) / H * P; let b0 = 1e9, b = 0; for (const [q, k] of near) { const m = .5 * (q[2] + q[3]), ex = per(x - q[0], S0) * m / q[2], es = per(s - q[1], P) * m / q[3], e = ex * ex + es * es; if (e < b0) { b0 = e; b = k; } } lab[j * W + i] = b; } }
  // (where three cells meet a knot, where two do a border)
  const knots = [], border = new Map(); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const S = new Set([lab[j * W + i], lab[j * W + wrap(i - 1, W)], lab[wrap(j - 1, H) * W + i], lab[wrap(j - 1, H) * W + wrap(i - 1, W)]]); if (S.size < 2) continue; const c = at(i, j); if (S.size > 2) { const k = knots.find(k => hyp(per(k.x - c[0], S0), per(k.s - c[1], P)) < .022); if (k) S.forEach(e => k.of.add(e)); else knots.push({ x: c[0], s: c[1], of: S }); } else { const k = [...S].sort((a, b) => a - b).join(); if (!border.has(k)) border.set(k, []); border.get(k).push(c); } }
  const cx = (s, sx) => { const [cy, cz] = cs(s); return TX + .018 * w1(cy * 2.2, cz * 2.2, sx * 5); };
  const add = (f, r0, rm, r1, kind) => {   // f(0 to 1): its way; cut where the lace opens (s = 0), so that each half goes to its own side
    const a = f(0), b = f(.5), c = f(1), k = Math.floor(a[1] / P), q = Math.floor(c[1] / P); if (k !== q) { let lo = 0, hi = 1; for (let n = 0; n < 20; n++) { const m = (lo + hi) / 2; if (Math.floor(f(m)[1] / P) === k) lo = m; else hi = m; } if (lo > .04) add(t => { const e = f(t * lo * .999); return e; }, r0, rm, rm, kind); if (lo < .96) add(t => f(lo + 1e-3 + t * (1 - lo - 1e-3)), rm, rm, r1, kind); return; }
    out.push([a[0], a[1] - k * P, b[0], b[1] - k * P, c[0], c[1] - k * P, r0, rm, r1, kind, r(), 0]);
  };
  for (const [key, pts] of border) {
    const [a, b] = key.split(',').map(Number), K = knots.filter(k => k.of.has(a) && k.of.has(b)); if (K.length < 2) continue; let u = K[0], v = K[1], far = 0; for (const e of K) for (const g of K) { const d = hyp(per(e.x - g.x, S0), per(e.s - g.s, P)); if (d > far) { far = d; u = e; v = g; } } if (far < .02) continue;
    const dx = per(v.x - u.x, S0), ds = per(v.s - u.s, P); let m = null, best = 9; for (const c of pts) { const x = per(c[0] - u.x, S0), y = per(c[1] - u.s, P), e = Math.abs(hyp(x, y) - hyp(x - dx, y - ds)); if (e < best) { best = e; m = [x, y]; } } const bow = .004 * (r() - .5), nx = -ds / far, ns = dx / far; m = [m[0] + nx * bow * 4, m[1] + ns * bow * 4];
    const thick = (x, s0) => (Math.abs(per(x, S0)) < .13 ? .0255 : .0220) * (1 + .20 * w2(per(x, S0) * 5, ...cs(s0).map(q => q * 5))), ra = thick(u.x, u.s), rb = thick(u.x + dx, u.s + ds);   // (as thick at a knot as its neighbours are there)
    const f = t => { const p = (1 - t) * (1 - 2 * t), q = 4 * t * (1 - t), o = t * (2 * t - 1); return [u.x + m[0] * q + dx * o, u.s + m[1] * q + ds * o]; }, gone = t => { const e = f(t), x = per(e[0], S0); return Math.abs(Math.abs(x) - cx(e[1], x < 0 ? -1 : 1)) < .066; };
    const rm = .5 * (ra + rb) * (.62 + .20 * r()), n = 40; let from = -1; for (let k = 0; k <= n + 1; k++) { const free = k <= n && !gone(k / n); if (free && from < 0) from = k; if (!free && from >= 0) { const t0 = from / n, t1 = (k - 1) / n; if ((t1 - t0) * far > .012) add(t => { const e = f(t0 + t * (t1 - t0)), o = u.x + m[0] > S0 / 2 ? -S0 : u.x + m[0] < -S0 / 2 ? S0 : 0; return [e[0] + o, e[1]]; }, t0 < .02 ? ra : rm, rm, t1 > .98 ? rb : rm, 0); from = -1; } }
  }
  const lace = out.length; for (const sx of [-1, 1]) { const N1 = 36, rs = (s, e) => { const [y, z] = cs(s); return .041 * (1 + .30 * w2(y * 6, z * 6, sx * 7 + e * 3)); }; for (const e of [-1, 1]) for (let k = 0; k < N1; k++) { const f = t => { const s = Math.min((k + t) / N1, .9999) * P; return [sx * (cx(s, sx) + e * .062), s]; }; add(f, rs(k / N1 * P, e), rs((k + .5) / N1 * P, e), rs((k + 1) / N1 * P, e), 1); } for (let k = 0; k < 24; k++) add(t => { const s = Math.min((k + t) / 24, .9999) * P; return [sx * cx(s, sx), s]; }, .0165, .0165, .0165, 2); }
  console.log(`the lace in tubes: ${lace} of the net, ${out.length - lace} lengths of sacs and tubules`); return Float32Array.from(out.flat());
}

// ============================================================= the threads ==
// Thick threads stand in triangles a apart, a thin one in the middle of every three (as MUSCLE_DATA's next scene has them: rows along z, a thin thread right above a thick one). At the Z disc the thin ones from either side
// stand in squares, those from the other side in the squares' middles: which goes where is the pairing with the shortest ways
function threads() {
  const a = N.a, p = strand.p, thick = [], thin = [], dy = a * Math.sqrt(3) / 2, off = [.006, .011], R = 16; for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const y = j * dy + off[0], z = (i + (j & 1 ? .5 : 0)) * a + off[1]; if (inside(p, y, z) && edge(p, y, z) > .016) thick.push([y, z]); }
  const near = (y, z) => thick.reduce((n, t) => n + (hyp(t[0] - y, t[1] - z) < a * .62 ? 1 : 0), 0); for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) for (const s of [-1, 1]) { const y = j * dy + off[0] + s * a / Math.sqrt(3), z = (i + (j & 1 ? .5 : 0)) * a + off[1]; if (thin.some(t => hyp(t[0] - y, t[1] - z) < .002)) continue; if (near(y, z) >= 2) thin.push([y, z]); }
  const n = thin.length, b = Math.sqrt(strand.area * 1.02 / n), th = .22, sq = (oy, oz) => { const L = []; for (let j = -30; j <= 30; j++) for (let i = -30; i <= 30; i++) { const u = (i + oy) * b, v = (j + oz) * b, y = u * Math.cos(th) - v * Math.sin(th), z = u * Math.sin(th) + v * Math.cos(th), d = edge(p, y, z) * (inside(p, y, z) ? 1 : -1); L.push([d, y, z]); } return L.sort((x, y) => y[0] - x[0]).slice(0, n).map(e => [e[1], e[2]]); };
  // (the cheapest pairing: the Hungarian method)
  const pair = (A, B) => { const u = new Float64Array(n + 1), v = new Float64Array(n + 1), q = new Int32Array(n + 1), way = new Int32Array(n + 1); for (let i = 1; i <= n; i++) { q[0] = i; let j0 = 0; const minv = new Float64Array(n + 1).fill(1e9), used = new Uint8Array(n + 1); do { used[j0] = 1; const i0 = q[j0]; let d = 1e9, j1 = 0; for (let j = 1; j <= n; j++) if (!used[j]) { const c = (A[i0 - 1][0] - B[j - 1][0]) ** 2 + (A[i0 - 1][1] - B[j - 1][1]) ** 2 - u[i0] - v[j]; if (c < minv[j]) { minv[j] = c; way[j] = j0; } if (minv[j] < d) { d = minv[j]; j1 = j; } } for (let j = 0; j <= n; j++) if (used[j]) { u[q[j]] += d; v[j] -= d; } else minv[j] -= d; j0 = j1; } while (q[j0]); do { const j1 = way[j0]; q[j0] = q[j1]; j0 = j1; } while (j0); } const o = new Array(n); for (let j = 1; j <= n; j++) o[q[j] - 1] = j - 1; return o; };
  const L = sq(0, 0), Rr = sq(.5, .5), pl = pair(thin, L), pr = pair(thin, Rr), deep = (y, z) => edge(p, y, z), way = (y, z) => { const e = .02, g = [deep(y - e, z) - deep(y + e, z), deep(y, z - e) - deep(y, z + e)], l = hyp(...g); return l > 1e-4 ? Math.atan2(g[1], g[0]) : Math.atan2(z, y); };
  // the net that ties the two sides' ends in the Z disc: every end to its four neighbours from the other side, turn and turn about
  const inL = pl.map(k => L[k]), inR = pr.map(k => Rr[k]), ties = []; inL.forEach((e, i) => { inR.forEach((f, j) => { if (hyp(e[0] - f[0], e[1] - f[1]) < b * .85) { const d = Math.min(deep(...e), deep(...f)); ties.push([i, j, Math.min(1, d / .25), Math.floor((Math.atan2(f[1] - e[1], f[0] - e[0]) - th + 7) / (Math.PI / 2)) % 2]); } }); });
  const mb = []; thick.forEach((e, i) => thick.forEach((f, j) => { if (j > i && hyp(e[0] - f[0], e[1] - f[1]) < a * 1.1) mb.push([i, j]); }));
  let far = 0, sum = 0; thin.forEach((e, i) => { const d = hyp(e[0] - inL[i][0], e[1] - inL[i][1]); far = Math.max(far, d); sum += d / n; });
  console.log(`threads: ${thick.length} thick, ${n} thin on each side (${(n / thick.length).toFixed(2)} to one); squares of ${(1000 * b).toFixed(1)} nm in the Z disc, moved ${(1000 * sum).toFixed(0)} nm on average, ${(1000 * far).toFixed(0)} at most; ${ties.length} ties, ${mb.length} bridges`);
  return { thick: Float32Array.from(thick.flatMap(e => [...e, deep(...e), way(...e)])), thin: Float32Array.from(thin.flatMap((e, i) => [...e, ...inL[i], ...inR[i], deep(...e), way(...e)])), ties: Float32Array.from(ties.flat()), mb: Uint16Array.from(mb.flat()), b };
}

if (process.argv[1] && process.argv[1].endsWith('sarco.mjs')) {
  const A = {}, meta = { ...N, gx: GX, long: LONG, key: KEY2, at: strand.at, round: P, area: strand.area, pic: [D.px, D.cx, D.cy, 1120], nuclei: nucleiAt(), outline: OUT, box: {} };
  const sk = kept('skin', () => { const m = skin(); m.ao.fill(1); m.sun.fill(1); return m; }); meta.box.skin = packed(A, 'skin', sk, 160, () => .6);
  const bu = kept('bundle', () => { const m = bundle(), t = Date.now(); F.light(m, { reach: .55, rays: 40, sun: KEY2, spread: 14, skin: .004 }); console.log(`  lit in ${((Date.now() - t) / 1000).toFixed(0)} s`); return m; }); meta.box.bundle = packed(A, 'bundle', bu, 24, i => [.62, .5, .5, .42, .5, .45, .6][Math.round(bu.more[4 * i + 2])]);
  A.side = side();
  A.sec = Float32Array.from(strand.p.flatMap((e, i) => [...e, ...strand.n[i]]));
  const L = kept('lace', lace); A.tubes = kept('tubes', () => tubes(L.sites)); meta.rope = [256, 64]; A.rope = rope(256, 64);
  { const I = A.bundle_i, a = [], b = []; for (let i = 0; i < I.length; i += 3) (Math.round(bu.more[4 * I[i] + 2]) ? a : b).push(I[i], I[i + 1], I[i + 2]); A.bundle_i = I.constructor.from(a); A.strands_i = I.constructor.from(b); console.log(`  of the bundle: faces ${a.length / 3}, strands ${b.length / 3}`); }
  const T = kept('threads', threads); A.thick = T.thick; A.thin = T.thin; A.ties = T.ties; A.mb = T.mb; meta.b = T.b;
  const P2 = kept('pictures', () => pictures(L, 512, 384)), [band, slope] = await webps([[P2.band, .84], [P2.slope, .9]], CACHE);
  write('sarco', { arrays: A, images: { face: fs.readFileSync(src('sarco/face.webp')), band, slope }, meta });
}
