// data/sarco.bin: the inside of a muscle fibre, from its cut end down to its threads (src/notes/sarco.md says what is measured and what is drawn).
// Lengths in micrometres; x along the fibre (its cut end at 0, the fibre goes on to minus x), y up, z towards you.
//   MUSCLE_SRC=<downloads> node packages/muscle/src/models/sarco.mjs [--cache <folder> [--fresh <stage,...>]]        (about two minutes; with a cache, less)
// Its inputs, in $MUSCLE_SRC/sarco/: cells.json and face.webp, which src/models/sarco-face.py makes out of three slices of a real cross-section (--fetch
// gets them): the outline of every myofibril, mitochondrion and of the nucleus in one corner of a real fibre, and the picture itself, tinted.
import fs from 'node:fs';
import path from 'node:path';
import v8 from 'node:v8';
import { F, story, held, there } from '../../../../tools/forms/models.mjs';
const { write, src } = story(import.meta.url);
import { webps } from '../../../../tools/forms/maps.mjs';
const { rng, clamp, mix, noise3 } = F, TAU = 2 * Math.PI, hyp = Math.hypot, s01 = x => { x = clamp(x); return x * x * (3 - 2 * x); }, smooth = (a, b, x) => s01((x - a) / (b - a)), arg = n => { const i = process.argv.indexOf(n); return i < 0 ? null : process.argv[i + 1]; };
const CACHE = arg('--cache'), FRESH = (arg('--fresh') || '').split(','), kept = (name, make) => { if (!CACHE) return make(); const f = path.join(CACHE, 'sarco-' + name + '.v8'); if (fs.existsSync(f) && !FRESH.includes(name)) return v8.deserialize(fs.readFileSync(f)); const t = Date.now(), r = make(); fs.mkdirSync(CACHE, { recursive: true }); fs.writeFileSync(f, v8.serialize(r)); console.log(`made: ${name}, ${((Date.now() - t) / 1000).toFixed(0)} s`); return r; };

// ============================================================ the picture ==
// --fetch: the three slices of the micrograph src/models/sarco-face.py reads (it names the source), out of the published volume: level 1 (16 nm), a corner of 1120 x 1120 points
// (cut out of a volume of 30 GB, by pieces; each slice as it is written is held to its sha256 in tools/forms/raw.json, as a file fetched whole is)
if (process.argv.includes('--fetch')) {
  const { default: zlib } = await import('node:zlib'), W = 1120, H = 1120, URL1 = 'https://janelia-cosem-datasets.s3.amazonaws.com/jrc_mus-skel-muscle-1/jrc_mus-skel-muscle-1.zarr/recon-1/em/fibsem-uint8/s1', info = await (await fetch(URL1 + '/zarr.json')).json();
  const [, sy, sx] = info.shape, sh = info.chunk_grid.configuration.chunk_shape, ch = info.codecs[0].configuration.chunk_shape, x0 = Math.round(.781 * sx - W / 2), y0 = Math.round(.352 * sy - H / 2), per = sh.map((v, i) => v / ch[i]), n = per[0] * per[1] * per[2], idx = new Map(), got = new Map();   // (got: the three slices lie in the same pieces, each fetched once)
  const get = async (u, r) => { const q = await fetch(u, { headers: { Range: r } }); if (q.status !== 206) throw new Error(u + ' ' + q.status); return Buffer.from(await q.arrayBuffer()); }, index = k => { if (!idx.has(k)) idx.set(k, get(`${URL1}/c/${k}`, `bytes=-${n * 16 + 4}`)); return idx.get(k); };
  const dir = path.join(process.env.MUSCLE_SRC, 'sarco'); fs.mkdirSync(dir, { recursive: true });
  for (const z of [635, 636, 637]) {
    const to = path.join(dir, `s1_${z}.raw`), url = `${URL1}#slice-${z}-${W}x${H}-${x0}-${y0}`; if (there(url, to)) { console.log(`slice ${z}: there already`); continue; }
    const img = Buffer.alloc(W * H), jobs = []; for (let cy = Math.floor(y0 / ch[1]); cy * ch[1] < y0 + H; cy++) for (let cx = Math.floor(x0 / ch[2]); cx * ch[2] < x0 + W; cx++) jobs.push([cy, cx]);
    const one = async ([cy, cx]) => {
      const cz = Math.floor(z / ch[0]), s = [Math.floor(cz / per[0]), Math.floor(cy / per[1]), Math.floor(cx / per[2])].join('/'), ix = await index(s), k = ((cz % per[0]) * per[1] + (cy % per[1])) * per[2] + (cx % per[2]), off = Number(ix.readBigUInt64LE(16 * k)), len = ix.readBigUInt64LE(16 * k + 8); if (len === 0xffffffffffffffffn) return;
      const id = `${s} ${off}`; if (!got.has(id)) got.set(id, await get(`${URL1}/c/${s}`, `bytes=${off}-${off + Number(len) - 1}`)); const c = got.get(id), raw = zlib.zstdDecompressSync(c.subarray(0, c.length - 4)), zl = z % ch[0]; for (let y = 0; y < ch[1]; y++) { const Y = cy * ch[1] + y - y0; if (Y < 0 || Y >= H) continue; for (let x = 0; x < ch[2]; x++) { const X = cx * ch[2] + x - x0; if (X >= 0 && X < W) img[Y * W + X] = raw[(zl * ch[1] + y) * ch[2] + x]; } }
    };
    for (let i = 0; i < jobs.length; i += 8) await Promise.all(jobs.slice(i, i + 8).map(one)); held(url, img); fs.writeFileSync(to, img); console.log(`slice ${z}: ${W} x ${H}, from ${x0}, ${y0}`);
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
const LONG = 9.5, wob = noise3(77), slow = noise3(91);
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
  for (let k = 0; k < 4; k++) for (let i = 0; i < BORDERS.length; i++) {
    const a = border(i, -.65 - S0 * k); if (r() > .62) continue;
    for (const s of [-1, 1]) { if (r() < .22) continue; const w = .085 + .06 * r(), L = .16 + .34 * r() * r(), deep = .17 + .10 * r(), x = [k, s * (.17 + .10 * r())]; if (NU.some(n => hyp((-.65 - 2.6 * k + x[1] - n[0]) / (n[2] + .3), ((a - n[1] + Math.PI * 3) % TAU - Math.PI) * 8 / (n[3] + .3)) < 1)) continue; B.push(x[0], x[1], a + (r() - .5) * .03, deep, L, w, w * (.8 + .5 * r()), (r() - .5) * .5); }
  }
  // (a few long ones that run along the groove, over one or two stripes)
  for (let i = 0; i < 14; i++) { const k = Math.floor(r() * 3.5), o = (r() - .5) * 1.6, a = border(Math.floor(r() * BORDERS.length), -.65 - S0 * k); if (NU.some(n => { const l = -.65 - S0 * k + o; let e = a - n[1]; e -= TAU * Math.round(e / TAU); return hyp((l - n[0]) / (n[2] + .9), e * 8 / (n[3] + .3)) < 1; })) continue; B.push(k, o, a, .16 + .06 * r(), .5 + .9 * r(), .07 + .04 * r(), .07 + .05 * r(), Math.PI / 2 + (r() - .5) * .2); }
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
// what a strand looks like from close by, as pictures of one sarcomere (u along, the M line at 0.5; v once round), for what a pixel would else have to work out: bare: its stripes in colour (square root); lean: how its
// surface leans (red along, green round: the fine lines of its threads, the ridge at the Z line, the step at the ends of the dark band), blue how open its furrows are; net: the lace on it, how that leans, blue how high it stands
const sq = c => c.map(v => Math.sqrt(clamp(v))), bl = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
export const STRIPE = { I: '#7c5250', A: '#471413', H: '#5a211f', M: '#3a100f', Z: '#280d0d' };
function pictures(L, W, H) {
  const C = Object.fromEntries(Object.entries(STRIPE).map(([k, v]) => [k, F.lin(v)])), n1 = noise3(61), n2 = noise3(62), n3 = noise3(63), n4 = noise3(64), pale = F.lin('#a07876');
  const h = new Float32Array(W * H), stripe = new Float32Array(W * H), line = new Float32Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const v = (y + .5) / H * TAU, l = (x + .5) / W * TAU, c = Math.cos(v), s = Math.sin(v), u = (x + .5) / W, q = 1.1 * Math.cos(l), q2 = 1.1 * Math.sin(l);
    const wav = .016 * n1(c * 4, s * 4, 3) + .012 * n2(c * 11, s * 11, 5), e = Math.abs(u - .5) * S0 + wav * (u < .5 ? 1 : -1);
    const cord = 1 - Math.abs(n1(c * 6 + q * .25, s * 6 + q2 * .25, q + 4)) * 1.6, thread = 1 - Math.abs(n2(c * 19 + q * .3, s * 19 + q2 * .3, q + 9)) * 1.8, fine = n3(c * 37, s * 37, q2 * 1.6 + 2);   // (threads in cords, cords in the strand: they run on along it, turning over slowly)
    const a = 1 - smooth(N.thick - .035, N.thick + .035, e), z = Math.exp(-(((S0 / 2 - e) / .040) ** 2)), k = y * W + x;
    stripe[k] = e; line[k] = clamp(.5 * cord + .35 * thread + .25 * fine + .15); h[k] = .024 * cord + .016 * thread + .007 * fine + .020 * a + .030 * z + .006 * n4(c * 3, s * 3, 1.5 * q);
  }
  const at = (g, x, y) => g[((y % H) + H) % H * W + ((x % W) + W) % W], dx = S0 / W, dy = P / H, lean = (g, x, y, k) => [clamp(.5 + k * (at(g, x - 1, y) - at(g, x + 1, y)) / (2 * dx)), clamp(.5 + k * (at(g, x, y - 1) - at(g, x, y + 1)) / (2 * dy))];
  const bare = F.image(W, H, (u, v, x, y) => {
    const e = at(stripe, x, y), Hz = S0 / 2 - N.thin, a = 1 - smooth(N.thick - .022, N.thick + .022, e), m = 1 - smooth(Hz - .05, Hz + .05, e), z = smooth(S0 / 2 - .055, S0 / 2 - .030, e), g = at(line, x, y); let c = bl(C.I, bl(C.A, C.H, m), a);
    c = bl(c, C.M, .30 * Math.exp(-e * e * 1400)); c = bl(c, pale, .30 * (1 - a) * smooth(.5, .95, g)); c = bl(c, C.Z, .92 * z); return sq(c.map(q => q * (.50 + .72 * g)));
  }, { raw: true });
  const slope = F.image(W, H, (u, v, x, y) => { const s = lean(h, x, y, .32); return [...s, clamp(.25 + .75 * at(line, x, y))]; }, { raw: true });
  // the lace: how high it stands over the strand, its tubes a little thinner than they are close by, so that the stripes stay to be seen between them
  const W2 = W / 2, H2 = H, f = (i, j, k) => L.g[(k * (L.ns + 1) + j) * (L.nx + 1) + i], b = new Float32Array(W2 * H2), THIN = .0065;
  for (let y = 0; y < H2; y++) for (let x = 0; x < W2; x++) { const u = (x + .5) / W2 * L.nx, v = (y + .5) / H2 * L.ns, i = Math.min(L.nx - 1, Math.floor(u)), j = Math.min(L.ns - 1, Math.floor(v)), a = u - i, d = v - j, G = k => mix(mix(f(i, j, k), f(i + 1, j, k), a), mix(f(i, j + 1, k), f(i + 1, j + 1, k), a), d) - THIN; for (let k = L.nh - 1; k > 0; k--) { const p = G(k - 1), q = G(k); if (p > 0 && q <= 0) { b[y * W2 + x] = L.h0 + (k - 1 + p / (p - q)) * L.dh; break; } } }
  const bt = (x, y) => b[((y % H2) + H2) % H2 * W2 + ((x % W2) + W2) % W2], soft = (x, y) => .36 * bt(x, y) + .16 * (bt(x - 1, y) + bt(x + 1, y) + bt(x, y - 1) + bt(x, y + 1));
  const net = F.image(W2, H2, (u, v, x, y) => [clamp(.5 + .20 * (soft(x - 1, y) - soft(x + 1, y)) / (2 * S0 / W2)), clamp(.5 + .20 * (soft(x, y - 1) - soft(x, y + 1)) / (2 * P / H2)), clamp(soft(x, y) / .075)], { raw: true });
  return { bare, slope, net };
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
// ============================================================== the ropes ==
// every myofibril of the cut as a rope that goes on out of it: eight numbers for its middle and size, twelve for its outline (its radius as six waves round it, for a shader to draw). Each: y, z, mean radius, its stripes' lag,
// how deep it lies under the fibre's skin, 0, 0, 0, then cos and sin of the first six waves (shares of the mean)
function ropes() {
  const r = rng(5), o = []; D.cells.map(c => ccw(c.p)).forEach((p, i) => {
    const c = i ? mid(p) : strand.at, seed = i ? r() : .5, n = 48, R = []; for (let k = 0; k < n; k++) { const a = k / n * TAU, dy = Math.cos(a), dz = Math.sin(a); let far = .02; for (let q = 0, j = p.length - 1; q < p.length; j = q++) { const ay = p[j][0] - c[0], az = p[j][1] - c[1], ey = p[q][0] - p[j][0], ez = p[q][1] - p[j][1], den = dy * ez - dz * ey; if (Math.abs(den) < 1e-9) continue; const t = (ay * ez - az * ey) / den, u = (ay * dz - az * dy) / den; if (t > 0 && u >= 0 && u <= 1) far = Math.max(far, t); } R.push(far); }
    const m = R.reduce((s, v) => s + v, 0) / n, w = []; for (let k = 1; k <= 6; k++) { let cs = 0, sn = 0; R.forEach((v, j) => { cs += v * Math.cos(k * j / n * TAU) * 2 / n; sn += v * Math.sin(k * j / n * TAU) * 2 / n; }); w.push(cs / m, sn / m); }
    o.push(c[0], c[1], m, i ? lag(c[0], c[1], seed) : 0, rho(Math.atan2(c[1], c[0])) - hyp(...c), 0, 0, 0, ...w);
  }); return Float32Array.from(o);
}

if (process.argv[1] && process.argv[1].endsWith('sarco.mjs')) {
  const A = {}, meta = { ...N, gx: GX, long: LONG, key: KEY2, at: strand.at, round: P, area: strand.area, pic: [D.px, D.cx, D.cy, 1120], nuclei: nucleiAt(), outline: OUT, box: {} };
  const sk = kept('skin', () => { const m = skin(); m.ao.fill(1); m.sun.fill(1); return m; }); meta.box.skin = packed(A, 'skin', sk, 160, () => .6);
  const bu = kept('bundle', () => { const m = bundle(), t = Date.now(); F.light(m, { reach: .55, rays: 40, sun: KEY2, spread: 14, skin: .004 }); console.log(`  lit in ${((Date.now() - t) / 1000).toFixed(0)} s`); return m; }); meta.box.bundle = packed(A, 'bundle', bu, 24, i => [.62, .5, .5, .42, .5, .45, .6][Math.round(bu.more[4 * i + 2])]);
  A.side = side();
  A.sec = Float32Array.from(strand.p.flatMap((e, i) => [...e, ...strand.n[i]]));
  A.ropes = ropes(); const L = kept('lace', lace); meta.rope = [256, 64]; A.rope = rope(256, 64);
  { const I = A.bundle_i, a = [], b = []; for (let i = 0; i < I.length; i += 3) (Math.round(bu.more[4 * I[i] + 2]) ? a : b).push(I[i], I[i + 1], I[i + 2]); A.bundle_i = I.constructor.from(a); A.strands_i = I.constructor.from(b); console.log(`  of the bundle: faces ${a.length / 3}, strands ${b.length / 3}`); }
  const P2 = kept('pictures', () => pictures(L, 1024, 512)), [bare, lean, net] = await webps([[P2.bare, .82], [P2.slope, .86], [P2.net, .86]], CACHE);
  write('sarco', { arrays: A, images: { face: fs.readFileSync(src('sarco/face.webp')), bare, lean, net }, meta });
}
