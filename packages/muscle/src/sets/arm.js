// The arm that lifts an apple: an anatomical figure. The neck's part of the spine, the nerve out of it, the shoulder, bare muscle and tendon down to the finger ends; on a slim stand;
// the small heart where a heart would be; the places where it can break. How it was made, what is measured and what is drawn: notes/arm.md.
//
// Everything solid moves by one table. models/arm.py worked out every point of the figure in ten poses (hand open, closing, 3: closed round the apple; to 6: lifted; to 9: offered) and
// the light on it in each; ARM.make reads them into one texture, a texel a point and pose: x, y, z (16 bits each; above them how open the point lies and how much of the softbox it
// sees) and the normal. The points' shader takes four poses round the moment and goes smoothly through them, so a muscle swells as it was worked out, not as a joint bends.
// The figure stands where MUSCLE_DATA.join says: front (the way the body looks), and the cord between its fifth and sixth vertebra at neck.
// "When something breaks": the set places (sets/places.js) stands in the same frame. Its loupes carry the genes (genes, below), and a second arm, this one's mirror image, stands
// across from it (second, below: the same points and poses, fewer triangles, out of data/places.bin).
const ARM = (() => {
  const W = 2048, KEYS = 10; let out = null, job = null;
  const signed = z => (z & 1 ? -((z + 1) >> 1) : z >> 1), two = (a, i, n) => signed(a[i] | (a[i + n] << 8));
  // a tile of muscle: 32 bundles across, 160 mm along. r: slope across, g: slope along, b: how deep between two bundles, a: tone
  function* tile() {
    const N = 512, B = 32, h = new Float32Array(N * N), val = new Float32Array(N * N), tone = new Float32Array(N * N), fr = x => x - Math.floor(x), hash = (a, b) => fr(Math.sin(a * 127.1 + b * 311.7 + 3.3) * 43758.5453), sm = t => t * t * (3 - 2 * t);
    const noise = (x, y, px, py) => { const i = Math.floor(x), j = Math.floor(y), a = sm(x - i), b = sm(y - j), m = (v, p) => ((v % p) + p) % p, q = (u, v) => hash(m(u, px) + 17 * px, m(v, py) + 29 * py); return (q(i, j) * (1 - a) + q(i + 1, j) * a) * (1 - b) + (q(i, j + 1) * (1 - a) + q(i + 1, j + 1) * a) * b; };
    const pos = new Float32Array(B + 4), str = new Float32Array(B + 4);
    for (let y = 0; y < N; y++) {
      const v = y / N;
      for (let i = -2; i < B + 2; i++) { const k = (i + B) % B; pos[i + 2] = i + 0.62 * (hash(k, 1) - 0.5) + 0.30 * Math.sin(6.2832 * (v + hash(k, 2))) * hash(k, 3) + 0.16 * Math.sin(6.2832 * (3 * v + hash(k, 4))); str[i + 2] = 0.22 + 0.78 * sm(Math.min(1, Math.max(0, 1.7 * noise(k * 1.0, v * 5, B, 5) - 0.25))); }
      for (let i = 1; i < B + 4; i++) if (pos[i] < pos[i - 1] + 0.3) pos[i] = pos[i - 1] + 0.3;
      for (let x = 0; x < N; x++) {
        const u = x / N * B; let c = 0, d = 0, l = 0; for (let i = 0; i < B + 4; i++) { const e = u - pos[i]; if (e > -1.4 && e < 1.4) { c += str[i] * Math.exp(-e * e / 0.012); d += str[i] * Math.exp(-Math.abs(e) / 0.20); } if (e > 0) l = i; }
        const f = noise(x / N * 192 + 1.3 * noise(u * 0.5, v * 4, 16, 4), v * 6, 192, 6), o = y * N + x; h[o] = -0.85 * Math.min(1.2, d) + 0.16 * f + 0.10 * noise(u * 0.5, v * 11, 16, 11); val[o] = Math.min(1, c);
        tone[o] = 0.46 * hash((l + B) % B, 9) + 0.30 * noise(u * 2, v * 7, 64, 7) + 0.24 * f;
      }
      if (y % 32 === 31) yield 0;
    }
    const px = new Uint8Array(4 * N * N), q = x => Math.max(0, Math.min(255, Math.round(x)));
    for (let y = 0, o = 0; y < N; y++) for (let x = 0; x < N; x++, o++) { px[4 * o] = q(127.5 + 150 * (h[y * N + (x + 1) % N] - h[y * N + (x + N - 1) % N])); px[4 * o + 1] = q(127.5 + 900 * (h[((y + 1) % N) * N + x] - h[((y + N - 1) % N) * N + x])); px[4 * o + 2] = q(255 * val[o]); px[4 * o + 3] = q(255 * tone[o]); }
    const t = new THREE.DataTexture(px, N, N, THREE.RGBAFormat, THREE.UnsignedByteType); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; t.name = 'arm fibres'; return t;
  }
  // the slice of the cord (the set cord's own: data/cord.bin), seen from its face: its outline, for the plain disc that brings it out from between the vertebrae
  function slab() {
    const c = MODELS.meta('cord').cut, u = MODELS.arr('cord', 'cut_p'), n = c.n, NA = 96, far = new Float32Array(NA), P = [[], [], []];
    for (let k = 0; k < 3; k += 2) { let v = 0; const a = 2 * k * n, b = a + n; for (let i = 0; i < n; i++) { const z = u[a + i] | u[b + i] << 8; v = (v + ((z >>> 1) ^ -(z & 1))) & 65535; P[k].push((v + c.lo[k]) * c.q); } }
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let i = 0; i < n; i++) { x0 = Math.min(x0, P[0][i]); x1 = Math.max(x1, P[0][i]); z0 = Math.min(z0, P[2][i]); z1 = Math.max(z1, P[2][i]); } const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
    for (let i = 0; i < n; i++) { const x = P[0][i] - mx, z = P[2][i] - mz, r = Math.hypot(x, z), a = Math.round((Math.atan2(z, x) / 6.283185 + 1) * NA) % NA; if (r > far[a]) far[a] = r; } for (let i = 0; i < NA; i++) if (!far[i]) far[i] = far[(i + 1) % NA] || far[(i + NA - 1) % NA];
    const RI = [0.02, 0.2, 0.4, 0.6, 0.78, 0.92, 1, 1.012, 1.008, 0.98], YI = [0, 0, 0, 0, 0, 0, 0, -0.12, -0.6, -1.1], pos = [], at = [], ix = [];
    RI.forEach((r, j) => { for (let i = 0; i < NA; i++) { const a = i / NA * 6.283185, q = r * far[i]; pos.push(mx + q * Math.cos(a), YI[j], mz + q * Math.sin(a)); at.push(Math.cos(a), Math.sin(a), j < 7 ? 0 : 1, 0); if (j) { const p = (j - 1) * NA, i2 = (i + 1) % NA; ix.push(p + i, j * NA + i2, j * NA + i, p + i, p + i2, j * NA + i2); } } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aM', new THREE.Float32BufferAttribute(at, 4)); g.setIndex(ix); g.name = 'arm/slice'; return g;
  }
  function* make() {
    const M = MODELS.meta('arm'), A = k => MODELS.arr('arm', k), P = M.parts, NAMES = Object.keys(P), NV = NAMES.reduce((s, k) => s + P[k].n, 0), MV = M.moving;
    const pr = A('pred'), pa = new Uint32Array(NV), pb = new Uint32Array(NV), pc = new Uint32Array(NV); for (let i = 0; i < NV; i++) { pa[i] = i - two(pr, i, 3 * NV); pb[i] = i - two(pr, NV + i, 3 * NV); pc[i] = i - two(pr, 2 * NV + i, 3 * NV); }
    // the triangles, then each part's own
    const tr = A('tri'), nt = tr.length / 2, ids = new Uint32Array(nt); for (let i = 0, hi = -1; i < nt; i++) { ids[i] = hi + 1 - two(tr, i, nt); if (ids[i] > hi) hi = ids[i]; } yield 0;
    const cuts = {}; { let q = 0; for (const k of NAMES) { cuts[k] = [q, q + 3 * P[k].tris]; q += 3 * P[k].tris; } }
    const weld = A('weld'), nm = P.muscle.n, nw = weld.length / 2, same = new Uint32Array(NV); for (let i = 0; i < NV; i++) same[i] = i < nw ? i - two(weld, i, nw) : i;
    // positions: whole numbers, each foretold from its neighbours, each pose from the one before; what only turns as a whole (bones, apple, stand) is stored once, with its way in every pose
    const p3 = A('pos3'), po = A('pos'), all = po.length / 2, R = {}, X = {}, H = Math.ceil(((KEYS + 1) * NV + KEYS * (M.floor.nr + 1) * M.floor.ns) / W), T = new Float32Array(4 * W * H), NO = new Float32Array(3 * NV);
    const grown = (r, n) => { const x = new Int32Array(3 * NV); for (let c = 0; c < 3; c++) x[c] = r[c]; for (let i = 1; i < n; i++) { const a = 3 * pa[i], b = 3 * pb[i], e = 3 * pc[i], j = 3 * i; x[j] = r[j] + x[a] + x[b] - x[e]; x[j + 1] = r[j + 1] + x[a + 1] + x[b + 1] - x[e + 1]; x[j + 2] = r[j + 2] + x[a + 2] + x[b + 2] - x[e + 2]; } return x; };
    const gi = A('gI');
    for (let q = 0; q < M.seq.length; q++) {
      const [k, b] = M.seq[q], n = q ? MV : NV, r = new Int32Array(3 * n), f = b >= 0 ? R[b] : null, src = q ? po : p3, tot = q ? all : 3 * NV, o0 = q ? 3 * MV * (q - 1) : 0;
      for (let c = 0; c < 3; c++) for (let i = 0, s = o0 + c * n; i < n; i++, s++) r[3 * i + c] = two(src, s, tot) + (f ? f[3 * i + c] : 0);
      R[k] = r; const x = X[k] = grown(r, n); if (q) { const w = M.ways[k], y = X[3], L = M.lo, Q = M.q; for (let i = MV; i < NV; i++) { const g = gi[i - MV], j = 3 * i; if (!g) { x[j] = y[j]; x[j + 1] = y[j + 1]; x[j + 2] = y[j + 2]; continue; } const e = 12 * (g - 1), u = L[0] + Q * y[j], v = L[1] + Q * y[j + 1], z = L[2] + Q * y[j + 2]; for (let c = 0; c < 3; c++) x[j + c] = Math.round((w[e + 3 * c] * u + w[e + 3 * c + 1] * v + w[e + 3 * c + 2] * z + w[e + 9 + c] - L[c]) / Q); } } yield 0;
    }
    const wk = A('weak'), r4 = R[4], rw = new Int32Array(3 * nm); for (let c = 0; c < 3; c++) for (let i = 0; i < nm; i++) rw[3 * i + c] = two(wk, c * nm + i, 3 * nm) + r4[3 * i + c]; const slack = new Int32Array(X[4]); slack.set(grown(rw, nm).subarray(0, 3 * nm)); yield 0;
    // the light: square roots in few steps, foretold the same way
    const order = M.seq.map(s => s[0]), light = (name, bits, n, by) => { const a = A(name), D = {}, V = {}, top = 255 / (2 ** bits - 1); order.forEach((k, q) => { const ref = M.seq[q][1], d = new Int16Array(n), v = new Int16Array(n), f = D[ref], o1 = q * n; for (let i = 0; i < n; i++) { d[i] = signed(a[o1 + i]) + (f ? f[i] : 0); v[i] = d[i] + (i ? v[by ? by[i] : i - 1] : 0); } D[k] = d; V[k] = v.map(x => Math.round(x * top)); }); return V; };
    const op = light('open', 6, NV, pa), su = light('sun', 5, NV, pa); yield 0;
    // (five or six bits show as mottling on smooth skin: evened out over each point's neighbours, twice on the skin)
    const sum = new Float32Array(NV), cnt = new Float32Array(NV), even = (v, k) => { const [s0, s1] = cuts[k]; sum.fill(0); cnt.fill(0); for (let i = s0; i < s1; i += 3) { const a = same[ids[i]], b = same[ids[i + 1]], c = same[ids[i + 2]], s = v[a] + v[b] + v[c]; sum[a] += s; sum[b] += s; sum[c] += s; cnt[a] += 3; cnt[b] += 3; cnt[c] += 3; } for (let i = P[k].from_; i < P[k].from_ + P[k].n; i++) { const e = same[i]; v[i] = cnt[e] ? sum[e] / cnt[e] : v[i]; } };
    const oct = (x, y, z) => { const l = Math.abs(x) + Math.abs(y) + Math.abs(z) || 1; x /= l; y /= l; if (z < 0) { const a = (1 - Math.abs(y)) * (x < 0 ? -1 : 1); y = (1 - Math.abs(x)) * (y < 0 ? -1 : 1); x = a; } return Math.round((x * 0.5 + 0.5) * 4095) + 4096 * Math.round((y * 0.5 + 0.5) * 4095); };
    for (let q = 0; q <= KEYS; q++) {
      const k = q < KEYS ? q : 4, x = q < KEYS ? X[k] : slack, o = op[k], s = su[k]; NO.fill(0); if (q < KEYS) { for (const v of [o, s]) { even(v, 'skin'); even(v, 'skin'); even(v, 'apple'); even(v, 'bone'); } }
      for (let i = 0; i < nt; i += 3) { const a = 3 * ids[i], b = 3 * ids[i + 1], c = 3 * ids[i + 2], ux = x[b] - x[a], uy = x[b + 1] - x[a + 1], uz = x[b + 2] - x[a + 2], vx = x[c] - x[a], vy = x[c + 1] - x[a + 1], vz = x[c + 2] - x[a + 2], nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; for (let e = 0; e < 3; e++) { const p = 3 * same[ids[i + e]]; NO[p] += nx; NO[p + 1] += ny; NO[p + 2] += nz; } }
      for (let i = 0, t = 4 * q * NV; i < NV; i++, t += 4) { const e = 3 * same[i], j = 3 * i; T[t] = x[j] + 65536 * Math.max(0, Math.min(255, Math.round(o[i]))); T[t + 1] = x[j + 1] + 65536 * Math.max(0, Math.min(255, Math.round(s[i]))); T[t + 2] = x[j + 2]; T[t + 3] = oct(NO[e], NO[e + 1], NO[e + 2]); }
      yield 0;
    }
    { const n = (M.floor.nr + 1) * M.floor.ns, fo = light('floorO', 7, n), fs = light('floorS', 6, n); for (let q = 0; q < KEYS; q++) { const o = fo[q], s = fs[q]; for (let i = 0, t = 4 * ((KEYS + 1) * NV + q * n); i < n; i++, t += 4) { T[t] = 65536 * o[i]; T[t + 1] = 65536 * s[i]; } } }
    const vat = new THREE.DataTexture(T, W, H, THREE.RGBAFormat, THREE.FloatType); vat.minFilter = vat.magFilter = THREE.NearestFilter; vat.generateMipmaps = false; vat.needsUpdate = true; vat.name = 'arm poses'; yield 0;
    // what the materials know of a point: muscle: mm along its fibres, bundles round it, how much of it is tendon, which; skin: its place in the picture, what it is (0 the hand, 1 to 3 the band at the wrist, from its edge inwards), round
    // the cut (mm); bone: -, -, over the place where the spine opens, which; apple, stand: where on it, which part; nerve: mm from where the root leaves the cord, which, where on the cord's face
    const at = new Float32Array(4 * NV), run = (a, n) => { const v = new Int32Array(n); let s = 0; for (let i = 0; i < n; i++) v[i] = s += two(a, i, n); return v; };
    { const a = run(A('mS'), nm), b = run(A('mV'), nm), t = A('mT'), k = A('mI'); for (let i = 0; i < nm; i++) at.set([a[i] / 20, b[i] / 256, t[i] / 255, k[i]], 4 * i); }
    const fill = (k, f) => { const q = P[k].from_; for (let i = 0; i < P[k].n; i++) at.set(f(i), 4 * (q + i)); };
    { const n = P.skin.n, u = run(A('sU'), n), v = run(A('sV'), n), f = A('sF'), c = A('sC'); fill('skin', i => [u[i] / 30000, v[i] / 30000, f[i] / 80, c[i] / 2]); const b = A('bI'), up = new Set([5, 6, 7, 11, 12]); fill('bone', i => [0, 0, up.has(b[i]) ? 1 : 0, b[i]]); const p = A('aP'), k = A('aK'), m = P.apple.n; fill('apple', i => [p[i] / 400, p[m + i] / 400, p[2 * m + i] / 400, k[i]]);
      const d = A('nD'), g = A('nB'), l = A('nL'), e = P.nerve.n, s8 = x => (x > 127 ? x - 256 : x) / 120; fill('nerve', i => ((g[i] & 15) > 13 ? [d[i] / 100 - 100, g[i] & 15, s8(l[i]), s8(l[e + i])] : [d[i] / 100 - 100, g[i] & 15, g[i] >> 4, 0])); const x = A('wP'), kk = A('wK'), w = P.stand.n; fill('stand', i => [x[i] / 40, x[w + i] / 40, x[2 * w + i] / 40, kk[i]]); }
    // one geometry a part: the same points, its own triangles (gl_VertexID is a point's number in the table)
    const aM = new THREE.BufferAttribute(at, 4), po0 = new THREE.BufferAttribute(new Uint8Array(3 * NV), 3), geo = {}; for (const k of NAMES) { const g = geo[k] = new THREE.BufferGeometry(); g.setAttribute('position', po0); g.setAttribute('aM', aM); g.setIndex(new THREE.BufferAttribute(NV > 65535 ? ids.slice(...cuts[k]) : Uint16Array.from(ids.subarray(...cuts[k])), 1)); g.name = 'arm/' + k; } yield 0;
    // the small heart, the heart set's own (data/heartlet.bin, notes/heart.md): colours and shade a point, and the way each goes by the end of a beat
    { const g = geo.heart = new THREE.BufferGeometry(), Q = k => MODELS.arr('heartlet', k).slice(); g.setAttribute('position', new THREE.BufferAttribute(Q('position'), 3, true)); for (const [k, w] of [['aN', 2], ['aCol', 4], ['aBake', 4], ['aSys', 4]]) g.setAttribute(k, new THREE.BufferAttribute(Q(k), w, true)); g.setIndex(new THREE.BufferAttribute(Q('index'), 1)); g.userData = { box: MODELS.meta('heartlet').box }; g.name = 'arm/heart'; }
    geo.slice = slab(); yield 0;
    // the same poses, for what is worked out on the processor: seats(list of points) -> their places in every pose, in mm of the body
    const seats = {}, pick = (name, list) => { const v = new Float32Array(3 * KEYS * list.length), nn = new Float32Array(3 * list.length); list.forEach((p, i) => { for (let q = 0; q < KEYS; q++) { const x = X[q]; for (let c = 0; c < 3; c++) v[3 * (q * list.length + i) + c] = M.lo[c] + M.q * x[3 * p + c]; } }); seats[name] = v; };
    // dew: points of the skin of a thing that can be seen, spread evenly over it (a chance number each, the best of a few tries)
    const rnd = (s => () => { s = Math.imul(s, 48271) % 2147483647; return ((s & 0x7fffffff) % 65536) / 65536; })(77), pool = {}, own = new Set([0, 1]); { const o = op[3], n0 = P.nerve.from_, x = X[3]; pool.belly = []; for (let i = 0; i < nm; i++) if (own.has(at[4 * i + 3]) && at[4 * i + 2] < 0.25 && o[i] > 125) pool.belly.push(i); const nerve = (a, b, f) => { const l = []; for (let i = 0; i < P.nerve.n; i++) { const e = 4 * (n0 + i); if (at[e] >= a && at[e] <= b && f(at[e + 1])) l.push(n0 + i); } return l; };
      pool.root = nerve(4, 78, k => k < 2 || k === 8); pool.run = nerve(84, 205, k => k === 2); pool.end = nerve(M.trunk[1][0] + 8, 1e3, k => k > 2 && k < 8);
      const spread = (list, n, tries) => { const got = []; for (let k = 0; k < n; k++) { let best = -1, bd = -1; for (let t = 0; t < tries; t++) { const p = list[Math.floor(rnd() * list.length)], j = 3 * p; let d = 1e9; for (const g of got) { const e = 3 * g, a = x[j] - x[e], b = x[j + 1] - x[e + 1], c = x[j + 2] - x[e + 2], q = a * a + b * b + c * c; if (q < d) d = q; } if (d > bd) { bd = d; best = p; } } got.push(best); } return got; };
      const c = MUSCLE_DATA.sites.map(s => s.genes.length); pick('site0', spread(pool.root, c[0], 5)); yield 0; pick('site1', spread(pool.run, c[1], 6)); pick('site2', spread(pool.end, c[2], 8)); yield 0; pick('site3', spread(pool.belly, c[3], 8)); }
    // the nerve's middle, evenly along the trunk and out to the belly: where the pulse runs, where a sign can stand
    { const n0 = P.nerve.from_, line = []; for (let d = 0; d <= 60; d++) { const w = d / 60 * M.trunk[1][1]; let best = n0, bd = 1e9; for (let i = 0; i < P.nerve.n; i++) { const e = 4 * (n0 + i), k = at[e + 1]; if (k > 3 && !(k === 3)) continue; if (w < M.trunk[0][0] ? k !== 0 : w > M.trunk[1][0] ? k !== 3 : k !== 2) continue; const q = Math.abs(at[e] - w); if (q < bd) { bd = q; best = n0 + i; } } line.push(best); } pick('line', line); }
    // its genes' places: spread over it, few behind; with each the way it goes in a beat
    const heart = MODELS.arr('heartlet', 'position'), sys = MODELS.arr('heartlet', 'aSys'), hp = [], hm = []; { const n = heart.length / 3, { box: b, most } = MODELS.meta('heartlet'), got = []; for (let k = 0; k < MUSCLE_DATA.sites[4].genes.length; k++) { let best = 0, bd = -1, at_ = 0; for (let t = 0; t < 9; t++) { const i = Math.floor(rnd() * n), p = [0, 1, 2].map(c => b[0][c] + heart[3 * i + c] / 65535 * b[1][c]); let d = 1e9; for (const g of got) d = Math.min(d, (p[0] - g[0]) ** 2 + (p[1] - g[1]) ** 2 + (p[2] - g[2]) ** 2); if (p[2] < -0.22) d *= 0.2; if (d > bd) { bd = d; best = p; at_ = i; } } got.push(best); hp.push(...best); for (let c = 0; c < 3; c++) hm.push(sys[4 * at_ + c] / 127 * most); } }
    // the bundle of the biceps' long head that looks most at the viewer: titin's gold thread ends up in it
    let gold = 0; { const J = MUSCLE_DATA.join, x = X[3]; let b = -1e9; for (let i = 0; i < nm; i++) if (at[4 * i + 3] === 0 && Math.abs(at[4 * i] - 205) < 12) { const d = -J.side[2] * x[3 * i] + J.front[2] * x[3 * i + 2]; if (d > b) { b = d; gold = at[4 * i + 1]; } } }
    const fibres = yield* tile();
    return { vat, geo, seats, fibres, gold, NV, W, heartSeats: Float32Array.from(hp), heartGoes: Float32Array.from(hm), keys: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] };
  }
  const made = MODELS.away('arm/shape', make);
  function prep(ms) {
    if (out) return true; if (!MODELS.prep('arm heartlet cord bust loupe places')) return false; job = job || made(); const end = performance.now() + Math.min(12, Math.max(4, ms || 8));
    while (performance.now() < end) { const r = job.next(); if (r.done) { out = r.value; return true; } } return false;
  }
  return { second: null, prep, get() { while (!out) prep(12); return out; }, dispose() { if (!out) return; out.vat.dispose(); out.fibres.dispose(); for (const k in out.geo) out.geo[k].dispose(); out = null; job = null; } };
})();

SETS.arm = function (K) {
  const { THREE, clamp, lerp } = K, set = K.newSet('arm'), M = MUSCLE_DATA, J = M.join, C = M.colours, fx = FX.of(set), D = ARM.get(), I = MODELS.meta('arm'), G = D.geo;
  const s01 = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }, step = (a, b, x) => s01((x - a) / (b - a)), sq = c => FX.lin(c).map(x => Math.round(255 * Math.sqrt(Math.min(1, x)))), f3 = a => `vec3(${a.map(x => x.toFixed(5)).join(', ')})`;
  // the body's own axes in the set: to its middle, up, to its front; the shoulder's joint stands at AT
  const F = J.front, MID = [-J.side[0], 0, -J.side[2]], AT = I.place.at, SC = I.sc, place = (b, out, o = 0, i = 0) => { const x = b[i], y = b[i + 1], z = b[i + 2]; out[o] = AT[0] + SC * (MID[0] * x + F[0] * z); out[o + 1] = AT[1] + SC * y; out[o + 2] = AT[2] + SC * (MID[2] * x + F[2] * z); return out; };
  const fig = new THREE.Group(); fig.position.set(...AT); fig.matrix.set(MID[0], 0, F[0], 0, 0, 1, 0, 0, MID[2], 0, F[2], 0, 0, 0, 0, 1); fig.quaternion.setFromRotationMatrix(fig.matrix); set.group.add(fig);

  // ================================================================ the table of poses ==
  // uW: the weight of each of four poses, uK: the first of them, the two the light and the normals are taken from (within the four), and how far from one to the other
  // uWake: the light that runs through the biceps' threads (how far, how bright); uMore: how far the spine stands open (mm), the heart's holder is there, how firmly the fingers press, the apple's rocking
  const U = { uVat: { value: D.vat }, uW: { value: new THREE.Vector4(1, 0, 0, 0) }, uK: { value: new THREE.Vector4(0, 0, 1, 0) }, uSlack: { value: 0 }, uTile: { value: D.fibres }, uNerve: { value: new THREE.Vector4() }, uSite: { value: new THREE.Vector4() }, uRope: { value: new THREE.Vector4() }, uBeat: { value: new THREE.Vector2() }, uHeart: { value: new THREE.Vector4() }, uWake: { value: new THREE.Vector4() }, uPair: { value: new THREE.Vector2() }, uArm: { value: new THREE.Vector4() }, uWho: { value: new THREE.Vector4(1, 0, 0, 0) }, uRock: { value: new THREE.Vector4() } };
  const HEAD = `
uniform highp sampler2D uVat; uniform highp vec4 uW, uK, uArm; uniform float uSlack; uniform highp sampler2D uTile; uniform highp vec4 uNerve, uSite, uRope, uWake, uWho; uniform vec2 uPair; varying vec4 vM;`;
  const VERT = `
attribute vec4 aM;
vec4 armAt(int i) { return texelFetch(uVat, ivec2(i & ${D.W - 1}, i >> ${Math.log2(D.W)}), 0); }
vec3 armN(float a) { float y = floor(a / 4096.0); return fxOct(vec2(a - 4096.0 * y, y) / 2047.5 - 1.0); }`;
  const MOVE = `
  { int i = gl_VertexID + int(uK.x + 0.5) * ${D.NV}; vec4 T[4]; for (int k = 0; k < 4; k++) T[k] = armAt(i + k * ${D.NV});
    int a = int(uK.y + 0.5), b = int(uK.z + 0.5); vec2 la = floor(T[a].xy / 65536.0) / 255.0, lb = floor(T[b].xy / 65536.0) / 255.0; vBake.xy = mix(la * la, lb * lb, uK.w);
    n = normalize(mix(armN(T[a].w), armN(T[b].w), uK.w)); vec3 g = vec3(0.0); for (int k = 0; k < 4; k++) g += uW[k] * vec3(T[k].xy - 65536.0 * floor(T[k].xy / 65536.0), T[k].z);
    vM = aM; SLACK
    p = ${f3(I.lo.map(x => x * SC))} + g * ${(I.q * SC).toFixed(9)}; }`;
  // (at a smoothed edge a pixel's middle lies outside the triangle: what it carries runs a little past its ends, and light below nothing comes out of the last curve as white)
  // (uWho: whose arm it is: how far out of the dark, the skin's brown, the apple's green. two: the second arm's own numbers and triangles)
  const PARTS = [], solid = (geo, o, two) => { const g = two ? two.geo[geo] : G[geo], m = FX.solid(set, Object.assign({ geo: g }, o, { last: 'vOn *= uWho.x;', head: HEAD + (o.head || ''), move: MOVE.replace('SLACK', o.slack || '') + (o.move || ''), uniforms: Object.assign({}, two ? two.U : U, o.uniforms), body: 'm.open = clamp(m.open, 0.0, 1.0); m.sun = clamp(m.sun, 0.0, 1.0); m.col = max(m.col, vec3(0.0));' + (o.body || '') })); m.vertexShader = m.vertexShader.replace('varying vec4 vM;', 'varying vec4 vM;' + VERT);   // (the table is read in the vertex shader alone)
    const e = new THREE.Mesh(g, m); e.frustumCulled = false; e.name = geo; e.renderOrder = o.order || 0; (two ? two.fig : fig).add(e); if (!two && !o.once) PARTS.push([geo, o]); return e; };
  // the way across and along the fibres, on the surface: from how the numbers change from pixel to pixel
  // armWet: the wet film's own mirror, warm as the room, never the cold rim lamp's blue; where it turns faster than the pixels can show it blurs (turn), or it would sparkle; armWarm: light that has been in the thing before it comes out of the shade
  const GRAD = `
vec3 armWet(vec3 n, vec3 V, float rough, float amount, float open, float sun) { float e = 1.0 - clamp(dot(n, V), 0.0, 1.0), turn = length(fwidth(n)); vec3 c = textureLod(uEnv, 2.0 * dot(n, V) * n - V, min(rough + 1.1 * turn, 1.0) * 5.0).rgb; amount *= smoothstep(0.0, 0.30, dot(n, V)) / (1.0 + 2.5 * turn * turn); float l = dot(c, vec3(0.32, 0.50, 0.18)); return mix(vec3(l) * vec3(1.05, 0.98, 0.88), c, 0.2) * (min(0.045 + 0.9 * e * e * e * e * e, 0.15) * amount * clamp(open * 1.2 - 0.1, 0.0, 1.0) * mix(sun, 1.0, 0.45) * uGain.z); }
vec3 armWarm(vec3 n, float sun, vec3 shade) { return mix(shade, vec3(1.0), smoothstep(0.0, 0.55, sun * max(dot(n, uKey), 0.0))); }
vec3 armGrad(float v, vec3 n) { vec3 X = dFdx(vP), Y = dFdy(vP), a = cross(Y, n), b = cross(n, X); vec3 g = (dFdx(v) * a + dFdy(v) * b) * sign(dot(X, a)); return g / max(length(g), 1e-9); }`;

  // ================================================================ the materials ==
  // muscle: red bundles along each muscle's own fibres, darker between them, a pale sheath here and there, combed into silvery tendon; wet, its light broken
  solid('muscle', { rough: 0.44, coat: 0.5, wrap: 0.10, order: 2, slack: `if (uSlack > 0.0 && gl_VertexID < ${I.parts.muscle.n} && aM.w < 1.5) { vec4 s = armAt(gl_VertexID + ${10 * D.NV}), e = armAt(gl_VertexID + ${4 * D.NV}); g += uSlack * (vec3(s.xy - 65536.0 * floor(s.xy / 65536.0), s.z) - vec3(e.xy - 65536.0 * floor(e.xy / 65536.0), e.z)); }`,
    fhead: GRAD, body: `
  { float id = floor(vM.w + 0.5); vec2 q = vec2(vM.y / 32.0 + id * 0.137, vM.x / 160.0 + id * 0.371); vec4 k = texture(uTile, q), f = texture(uTile, q * vec2(3.0, 1.6) + vec2(0.21, 0.13)), w = texture(uTile, vec2(q.x * 0.31 + 0.4, q.y * 0.47));
    float te = vM.z, comb = smoothstep(0.36, 0.60, te + 0.42 * (k.a - 0.5) + 0.22 * (w.a - 0.5) + 0.12 * (k.b - 0.3)), patchy = smoothstep(0.42, 0.72, w.a), film = clamp(smoothstep(0.02, 0.45, te) * 0.36 + patchy * 0.16 * (0.5 + f.a), 0.0, 0.5) * (1.0 - comb);
    vec3 B = armGrad(vM.y, m.n), T = armGrad(vM.x, m.n), n0 = m.n; float fine = mix(0.62, 0.25, comb); m.n = normalize(n0 - B * ((k.r - 0.5) * mix(1.15, 0.30, comb) + (f.r - 0.5) * fine) - T * ((k.g - 0.5) * 0.25 + (w.g - 0.5) * 0.25));
    float tone = 0.45 * k.a + 0.30 * w.a + 0.25 * f.a; vec3 flesh = mix(vec3(0.165, 0.0245, 0.0185), vec3(0.420, 0.0860, 0.0590), smoothstep(0.24, 0.76, tone)); flesh *= (1.0 - 0.62 * k.b) * (1.0 - 0.28 * f.b); flesh = mix(flesh, vec3(0.52, 0.315, 0.235), k.b * k.b * 0.34 * patchy + 0.10 * f.b * patchy);
    vec3 cord = mix(vec3(0.50, 0.425, 0.325), vec3(0.78, 0.72, 0.61), 0.6 * k.a + 0.4 * f.a) * (1.0 - 0.30 * k.b) * (1.0 - 0.18 * f.b);
    m.col = mix(mix(flesh, vec3(0.50, 0.325, 0.265), film), cord, comb) * armWarm(n0, m.sun, vec3(1.08, 0.92, 0.80));
    m.open *= 1.0 - 0.30 * k.b * (1.0 - comb); m.coat = 0.0; m.rough = mix(0.92, 0.55, comb);
    float wet = smoothstep(0.34, 0.66, 0.40 * k.a + 0.30 * w.a + 0.30 * f.a) * (1.0 - 0.7 * k.b); float lid = smoothstep(0.22, 0.62, dot(n0, V)); vec3 nw = normalize(n0 - lid * (B * ((k.r - 0.5) * 1.25 + (f.r - 0.5) * 1.05) + T * ((f.g - 0.5) * 0.55 + (w.g - 0.5) * 0.5)));
    m.emi += armWet(nw, V, mix(0.10, 0.24, comb), mix(0.35 + 1.15 * wet, 0.55, comb) * lid, m.open, m.sun);
    // the places that light up, the ropes' light spreading between the bundles, the signal's light running out both ways through the threads
    float bi = step(id, 1.5), along = abs(vM.x - uRope.z) / 90.0, on = smoothstep(uRope.x * 1.5, uRope.x * 1.5 - 0.5, along) * step(0.001, uRope.x);
    m.emi += bi * (1.0 - comb) * (vec3(uSite.xyz) * uSite.w * (0.05 + 0.24 * k.b + 0.05 * k.a) + ${f3(FX.lin(C.titin))} * on * (0.01 + 0.20 * k.b + 0.05 * f.b) * uRope.x);
    if (uWake.y > 0.001 && bi > 0.5) { float d = abs(vM.x - uRope.z) / 100.0 + 0.35 * (k.a - 0.5) + 0.12 * (f.a - 0.5), z = (d - uWake.x) / (d > uWake.x ? 0.06 : 0.42); m.emi += (1.0 - 0.8 * comb) * uWake.y * exp2(-z * z) * (${f3(FX.lin(C.nerve))} * (0.03 + 0.50 * k.b + 0.30 * f.b) + vec3(0.34, 0.075, 0.03) * (0.3 + k.a)); }
    if (uPair.x > 0.001) m.emi += bi * (1.0 - 0.6 * comb) * uPair.x * ${f3(FX.lin(C.titin))} * (0.05 + 0.55 * k.b + 0.18 * f.b);
    { float d = (vM.y - uRope.y + 0.5 * (w.r - 0.5)) / 0.16; m.emi += ${f3(FX.lin(C.titin))} * (step(id, 0.5) * exp2(-d * d) * on * uRope.x * (1.0 - 0.7 * comb) * 0.9); } }` });
  // the hand without its skin: its picture (models/arm.py, "flay": BodyParts3D's muscles, tendons and arteries laid into MakeHuman's hand), its relief, and which of it is tendon and which nail.
  // Above the wrist the band that holds the tendons down, fraying out over them
  solid('skin', { rough: 0.46, wrap: 0.16, side: THREE.DoubleSide, order: 1, uniforms: { uRelief: { value: MODELS.tex('arm', 'relief') }, uTone: { value: MODELS.tex('arm', 'tone') }, uWet: { value: MODELS.tex('arm', 'wet') } }, fhead: 'uniform sampler2D uRelief, uTone, uWet;' + GRAD, body: `
  { float fl = vM.z; vec3 n0 = m.n;
    if (fl < 0.6) {
      vec3 t = texture(uTone, vM.xy).rgb; vec2 h = vec2(vM.x * 0.5, vM.y), s = vec2(texture(uRelief, h).r, texture(uRelief, h + vec2(0.5, 0.0)).r) * 2.0 - 1.0; s = sign(s) * s * s * ${(0.30 * 1024 * SC).toFixed(5)}; vec2 h2 = vM.xy * 0.5; float ten = texture(uWet, h2).r, nail = texture(uWet, h2 + vec2(0.5, 0.0)).r, by = mix(1.0, texture(uWet, h2 + vec2(0.0, 0.5)).r, uArm.w); m.open *= by; m.sun *= smoothstep(0.25, 0.9, by);
      vec3 X = dFdx(vP), Y = dFdy(vP), a = cross(Y, n0), b = cross(n0, X); float de = dot(X, a); vec2 dx = dFdx(vM.xy), dy = dFdy(vM.xy); vec3 g = ((s.x * dx.x + s.y * dx.y) * a + (s.x * dy.x + s.y * dy.y) * b) / (abs(de) < 1e-12 ? 1e-12 : de); float gl = length(g); m.n = normalize(n0 - g * (1.35 / (1.0 + 0.60 * gl)));
      vec4 k = texture(uTile, vM.xy * 5.3), w = texture(uTile, vM.yx * 2.1); float wet = smoothstep(0.34, 0.66, 0.5 * k.a + 0.5 * w.a);
      m.col = t * t * (0.90 + 0.20 * w.a) * armWarm(n0, m.sun, vec3(1.10, 0.90, 0.78)); m.rough = mix(mix(0.72, 0.50, ten), 0.24, nail); m.coat = 0.0; m.open = mix(m.open, sqrt(m.open), 0.15);
      float lid = smoothstep(0.18, 0.60, dot(n0, V)); m.emi += armWet(normalize(mix(n0, m.n, 0.35 + 0.65 * lid)), V, mix(mix(0.16, 0.24, ten), 0.12, nail), mix(mix(0.30 + 0.95 * wet, 0.55, ten), 1.2, nail) * mix(0.25, 1.0, lid), m.open, m.sun);
    } else {
      vec2 q = vec2(vM.w / 40.0, fl * 0.35); vec4 k = texture(uTile, q * vec2(1.0, 0.6)), f = texture(uTile, vec2(vM.w / 26.0 + 0.3, fl * 0.8));
      float a = clamp((fl - 2.5) / 0.62, 0.0, 1.0); vec4 u = texture(uTile, vec2(a * 0.30 + 0.13 * sin(vM.w * 0.11), vM.w / 150.0)), w = texture(uTile, vec2(a * 0.12 + 0.5, vM.w / 47.0)); if (a > 0.86 + 0.75 * (u.a - 0.5) + 0.35 * (w.a - 0.5) - 0.35 * u.b) discard;
      vec3 t = texture(uTone, vM.xy).rgb; m.col = mix(t * t, mix(vec3(0.40, 0.255, 0.195), vec3(0.72, 0.62, 0.505), smoothstep(0.22, 0.78, 0.55 * u.a + 0.45 * w.a)) * (1.0 - 0.45 * u.b), smoothstep(0.0, 0.7, a)) * (1.0 - 0.35 * a * a) * armWarm(n0, m.sun, vec3(1.12, 0.86, 0.72)); m.rough = 0.5; m.coat = 0.0;
      vec3 B = armGrad(vM.w, n0); m.n = normalize(n0 - B * ((f.r - 0.5) * 0.7)); m.emi += armWet(m.n, V, 0.2, 0.9, m.open, m.sun); if (!gl_FrontFacing) { m.open *= 0.35; m.sun = 0.0; }
    } }` });
  // bone, ivory; between the vertebrae and at the first rib's end gristle, bluish and smoother
  const OPEN = 'p.y += uArm.x * ' + SC.toFixed(6) + ' * ';
  solid('bone', { rough: 0.52, wrap: 0.14, grain: { tile: 0, scale: 9, bump: 0.05, col: 0.05, rough: 0.2 }, order: 2, move: '' + OPEN + '(aM.z - 0.35 * step(4.5, aM.w) * (1.0 - aM.z));', fhead: GRAD, body: '{ float soft = step(10.5, vM.w); m.col = m.col * mix(vec3(0.700, 0.590, 0.430), vec3(0.560, 0.570, 0.540), soft) * armWarm(m.n, m.sun, vec3(1.08, 0.94, 0.78)); m.rough = mix(m.rough, 0.34, soft); m.emi += armWet(m.n, V, 0.30, 0.45 + 0.4 * soft, m.open, m.sun); }' });
  // the apple: yellow under red that lies over it in fine streaks from the stem, more on its sunny side; pale dots; wax
  solid('apple', { rough: 0.30, coat: 0.40, wrap: 0.08, order: 1, uniforms: { uWet: { value: MODELS.tex('arm', 'wet') } }, head: '\nuniform highp vec4 uRock;', move: `
  { vec3 q = p - uRock.xyz; float c = cos(uRock.w), s = sin(uRock.w); const vec3 a = vec3(0.90, 0.0, 0.436); p = uRock.xyz + q * c + cross(a, q) * s + a * (dot(a, q) * (1.0 - c)); n = n * c + cross(a, n) * s + a * (dot(a, n) * (1.0 - c)); }`, fhead: `uniform sampler2D uWet;
float armH(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float armV(vec2 p) { vec2 i = floor(p), f = p - i; f = f * f * (3.0 - 2.0 * f); return mix(mix(armH(i), armH(i + vec2(1.0, 0.0)), f.x), mix(armH(i + vec2(0.0, 1.0)), armH(i + vec2(1.0, 1.0)), f.x), f.y); }`, body: `
  { vec3 q = vM.xyz; float r = length(q.xy), h = q.z / 36.0; vec2 c = q.xy / max(r, 1e-3);
    // (where the fingers lie on it: worked out for the closed hand, models/arm.py, "contact")
    if (uArm.w > 0.0) { float by = textureLod(uWet, vec2(0.5 + 0.5 * clamp(atan(c.y, c.x) / 6.28319 + 0.5, 0.001, 0.999), 0.5 + 0.5 * clamp(atan(r, q.z) / 3.14159, 0.001, 0.999)), 0.0).r; by = mix(1.0, by, uArm.w); m.open *= by; m.sun *= smoothstep(0.2, 0.9, by); m.coat *= smoothstep(0.3, 0.9, by); }
    if (vM.w > 0.5) { m.col = mix(vec3(0.060, 0.034, 0.016), vec3(0.150, 0.085, 0.035), armV(vec2(q.z * 1.4, atan(q.y, q.x) * 3.0))); m.rough = 0.75; m.coat = 0.0; }
    else {
      float a = atan(c.y, c.x), s1 = armV(vec2(a * 15.0, h * 3.0 + 4.0)), s2 = armV(vec2(a * 44.0 + 9.0, h * 6.5)), s3 = armV(vec2(a * 104.0 + 31.0, h * 9.0)), big = armV(c * 1.3 + vec2(h * 0.9 + 7.0, 3.0));
      float red = smoothstep(0.16, 0.64, 0.56 * big + 0.15 * s1 + 0.14 * s2 + 0.10 * s3 + 0.16 * dot(c, vec2(-0.45, -0.88)) + 0.10 * h + 0.17), pit = smoothstep(15.0, 5.0, r) * step(0.0, q.z);
      vec3 yel = mix(vec3(0.62, 0.33, 0.055), vec3(0.70, 0.44, 0.105), s2), deep = mix(vec3(0.44, 0.034, 0.020), vec3(0.23, 0.010, 0.011), smoothstep(0.40, 0.95, big + 0.22 * s1)); m.col = mix(yel, deep, red * (0.88 + 0.12 * s3)); if (uWho.z > 0.0) m.col = mix(m.col, mix(vec3(0.30, 0.36, 0.050), vec3(0.46, 0.44, 0.10), 0.6 * s1 + 0.4 * (1.0 - red)), uWho.z);
      m.col = mix(m.col, vec3(0.30, 0.22, 0.075), pit * 0.75 * (0.6 + 0.4 * s1)); m.rough += 0.25 * pit;
      float row = atan(q.z, r - 14.0) * 6.6, many = floor(max(5.0, (14.0 + 24.0 * cos((floor(row) + 0.5) / 6.6)) * 1.45)); vec2 g = vec2((a / 6.28319 + 0.5) * many, row), i = floor(g), f = g - i - 0.5 - 0.55 * (vec2(armH(i), armH(i + 7.7)) - 0.5); float dot0 = smoothstep(0.075, 0.035, length(f * vec2(1.0, 1.0)) * (0.8 + 0.7 * armH(i + 3.1))); m.col = mix(m.col, vec3(0.72, 0.47, 0.24), dot0 * 0.62 * step(0.35, armH(i + 5.3)) * (1.0 - pit));
    } }` });
  // the stand: blackened bronze, quiet; the heart's own holder is there with the heart
  solid('stand', { rough: 0.62, order: 3, move: 'if (aM.w > 2.5 && uArm.y < 0.01) on = 0.0;', fhead: GRAD, body: `{ vec4 a = texture(uTile, vM.xy / 90.0); m.col = vec3(0.034, 0.030, 0.028) * (0.8 + 0.4 * a.a); float bs = step(0.5, vM.w) * step(vM.w, 1.5); m.metal = 0.6 - 0.5 * bs; m.rough = 0.52 + 0.14 * a.a + 0.30 * bs; }` });
  // the nerve: a pale cord out of the spine; with uNerve.x it gives its own light, and a short pulse (at uNerve.y, mm from where the root leaves the cord) runs down it. In the spine the cord itself, cut across at its top
  const LEN = 418.8, NERVE = f3(FX.lin(C.nerve)), PULSE = `float d = vM.x - uNerve.y, pu = exp2(-d * d / (d > 0.0 ? 40.0 : 420.0)) * uNerve.z;`, CORDUP = OPEN + '(aM.y > 13.5 ? step(aM.x, 3.0) : aM.y < 0.5 ? 1.0 - smoothstep(0.0, 60.0, aM.x) : -0.35 * (1.0 - smoothstep(0.0, 60.0, aM.x)));';
  solid('nerve', { rough: 0.40, wrap: 0.25, order: 1, move: CORDUP, fhead: GRAD, body: `{ ${PULSE} m.col = mix(vec3(0.62, 0.53, 0.36), vec3(0.76, 0.69, 0.53), texture(uTile, vec2(vM.x / 60.0, 0.3)).a);
    if (vM.y > 13.2) { m.col = vec3(0.74, 0.66, 0.56); if (vM.y < 14.6 && m.n.y > 0.5) { vec2 q = vM.zw * vec2(1.0, 0.72); float ax = abs(q.x), wing = length(vec2((ax - 0.33 - 0.16 * q.y * q.y * 4.0) / 0.13, q.y / 0.50)), bar = length(vec2(q.x / 0.34, (q.y + 0.02) / 0.085)); float g = smoothstep(1.15, 0.85, min(wing, bar)); m.col = mix(m.col, vec3(0.46, 0.27, 0.235), g); } }
    m.emi += armWet(m.n, V, 0.22, 0.8, m.open, m.sun) + ${NERVE} * (uNerve.x * (vM.y > 13.2 ? 0.02 : 0.025 + 0.10 * (1.0 - max(dot(m.n, V), 0.0))) + 1.5 * pu); }` });
  // (where flesh or bone lies over it, the signal alone shines through, fainter: the nerve itself is behind them)
  { const e = solid('nerve', { once: true, order: 58, move: CORDUP, body: `{ ${PULSE} float f = max(dot(m.n, V), 0.0); vec3 c = ${NERVE} * ((vM.y > 13.2 ? 0.45 : 0.75 * (1.0 - smoothstep(${(I.trunk[1][1] - 95).toFixed(1)}, ${(I.trunk[1][1] - 60).toFixed(1)}, vM.x))) * pu * f * f * vOn * uGain.w); vec3 o = fxFin(c); gl_FragColor = vec4(o, uAR * max(o.r, max(o.g, o.b))); return; }` }); FX.add(e.material); e.material.depthTest = false; e.name = 'nerve through'; set.through = e; }
  // the floor, dark where the figure keeps the light from it
  { const n = (I.floor.nr + 1) * I.floor.ns, e = FX.floor(set, { r: I.floor.r, rings: I.floor.nr, sectors: I.floor.ns, col: '#1c1a1b', rough: 0.8, gloss: 0.15, head: 'varying float vArm;', uniforms: U, last: `{ int i = gl_VertexID + ${11 * D.NV} + int(uK.x + 0.5) * ${n}; vec2 a = floor(armAt(i + int(uK.y + 0.5) * ${n}).xy / 65536.0) / 255.0, b = floor(armAt(i + int(uK.z + 0.5) * ${n}).xy / 65536.0) / 255.0; vBake.xy = mix(a * a, b * b, uK.w); }` }); e.material.vertexShader = e.material.vertexShader.replace('varying float vArm;', 'uniform highp sampler2D uVat; uniform highp vec4 uK;\n' + VERT.replace('attribute vec4 aM;', '')); e.material.fragmentShader = e.material.fragmentShader.replace('varying float vArm;', ''); e.position.set(...I.floor.at.map(x => x * SC)); fig.add(e); e.name = 'floor'; }

  // ================================================================ the small heart ==
  // the heart set's own, small; at home: the same place, size, turn and beat (MUSCLE_DATA.join.home, .beat, .atria): where this body's heart would be
  const H = new THREE.Group(); H.position.set(...J.home.at); H.scale.setScalar(J.home.s); H.rotation.y = J.home.yaw * Math.PI / 180; set.group.add(H);
  { const m = new THREE.Mesh(G.heart, FX.solid(set, { geo: G.heart, coat: 0.55, wrap: 0.08, grain: { tile: 1, scale: 2.7, bump: 0.35, rough: 0.2 }, uniforms: U, head: '#ifdef attribute\nattribute vec4 aSys;\n#endif\nuniform vec2 uBeat, uPair; uniform vec4 uHeart, uWho; varying vec3 vHp;', last: 'vOn *= 1.0 - uWho.w;', move: `{ vHp = p; p += (aSys.xyz * uBeat.x - n * (aSys.w * uBeat.y)) * ${MODELS.meta('heartlet').most.toFixed(5)}; }`, body: `m.rough = mix(m.rough, 0.38, 0.6); { float r = smoothstep(uHeart.w * 1.3, uHeart.w * 1.3 - 0.45, 0.54 * length(vHp)); m.emi += uHeart.rgb * (0.05 + 0.30 * pow(1.0 - max(dot(m.n, V), 0.0), 2.0)) + ${f3(FX.lin(C.titin))} * (r * uHeart.w * (0.02 + 0.22 * pow(1.0 - max(dot(m.n, V), 0.0), 2.0))) + ${f3(FX.lin(C.titin))} * (uPair.y * (0.05 + 0.50 * pow(1.0 - max(dot(m.n, V), 0.0), 2.0))); }` })); m.name = 'heart'; m.renderOrder = 1; H.add(m); }

  // ================================================================ the slice that comes out of the neck ==
  // (cord takes over at join.neck with a slice of the cord; this is the same slice, the same painting on a plain disc: it comes out from between the fifth and the sixth vertebra, grows, and stands there until cord's own has all its light)
  const SL = new THREE.Mesh(G.slice, null), SLm = new THREE.Matrix4(), SLq = [new THREE.Quaternion(), new THREE.Quaternion(), new THREE.Quaternion()], SLv = new THREE.Vector3(), SLs = new THREE.Vector3(), SL0 = new THREE.Vector3(), N0 = new THREE.Vector3(...J.neck.at); let slK = 1;
  { const c = MODELS.meta('cord'), R = c.ride; slK = R.k[0] * Math.exp(-Math.log(c.KZ * c.K0)); SLq[1].set(...c.RS); SL0.set(...c.OW).sub(SLv.set(...R.at[0])).multiplyScalar(slK).add(SLv.set(...R.K[0])).sub(N0); SL0.applyQuaternion(SLq[0].copy(SLq[1]).conjugate()); SLq[0].setFromAxisAngle(SLv.set(0, 1, 0), 2.0);
    const tex = (k, repeat) => ({ value: MODELS.tex('cord', k, { repeat }) }); SL.material = FX.solid(set, { geo: G.slice, rough: .36, coat: .55, wrap: .22, head: 'attribute vec4 aM; varying vec4 vC; varying float vRim;', fhead: 'uniform sampler2D uCut, uWhite, uFelt;', uniforms: { uGain: { value: new THREE.Vector4(1, 1, 1, 1) }, uCut: tex('cut', false), uWhite: tex('white', true), uFelt: tex('felt', true) },
      move: `{ vec2 sp = p.xz * ${(1 / c.KZ).toFixed(7)} + vec2(${c.mid[0]}, ${c.mid[1]}); vC = vec4((sp.y - ${c.pic[2].toFixed(4)}) / ${c.pic[3].toFixed(4)}, (sp.x - ${c.pic[0].toFixed(4)}) / ${c.pic[1].toFixed(4)}, sp.yx * ${(1 / c.tile).toFixed(4)}); vRim = aM.z; n = aM.z > 0.5 ? normalize(vec3(aM.x, p.y > -0.2 ? 0.7 : 0.0, aM.y)) : vec3(0.0, 1.0, 0.0); vBake.xy = vec2(1.0); vCol.rgb = vec3(1.0); }`,
      body: `vec4 b = texture2D(uCut, vC.xy); float g = smoothstep(0.62, 0.86, b.a), t = mix(texture2D(uWhite, vC.zw).r, texture2D(uFelt, vC.zw).r, g) * 2.0; m.col = b.rgb * b.rgb * mix(1.0, t * (0.55 + 0.45 * t), 0.92); m.rough = 0.34 + 0.10 * g; m.open *= 0.86; m.col *= mix(vec3(0.80, 0.77, 0.72), vec3(0.92, 0.84, 0.86), g); m.col = mix(m.col, vec3(0.62, 0.47, 0.42), clamp(vRim * 1.5, 0.0, 1.0)); m.coat *= 1.0 - 0.7 * vRim;` });
    SL.material.fragmentShader = SL.material.fragmentShader.replace('attribute vec4 aM;', ''); SL.material.vertexShader = SL.material.vertexShader.replace(': vec4(2.0, 2.0, 2.0, 1.0);', ': vec4(2.0, 2.0, 2.0, 1.0); gl_Position.z -= 0.0008 * gl_Position.w;');   // (a little in front: cord's own, still dark, lies in the same place)
    SL.name = 'slice'; SL.frustumCulled = false; SL.renderOrder = 0; SL.visible = false; SL.matrixAutoUpdate = false; set.group.add(SL); }

  // ================================================================ the head the signal comes from ==
  const MIND = BUST.make(set, C, AT);

  // ================================================================ its own loupes ==
  // (sets/loupe.js: the gap and an engine for a moment in the opening; at the end one for the arm and one for the heart. at: where each stands, root: the stand's rod, eye: where they look)
  const LP = LOUPE.make(set, K, C, { root: [-0.2535, -0.365], eye: [0.05, 0.30, 3.4], turn: 0.42, at: [[0.12, 0.52, 0.10], [0.15, 0.115, 0.20], [-0.93, 0.36, 0.25], [0.58, 0.56, 0.10], 0.175, [0.54, 0.14, 0.30, 0.42], 0.27], size: 0.075, from: [-0.52, -0.24, 0.85], via: [-0.66, 0.06, 0.85], wait: [-0.43, -0.10, 0.25] }), HEARTP = [J.home.at[0] + 0.03, J.home.at[1] + 0.02, J.home.at[2] + 0.12];

  // ================================================================ the poses in numbers ==
  const WT = [1, 0, 0, 0]; let K0 = 0, now = NaN;
  // s: 0 to 9 along the poses. Four at a time (0 to 3, 3 to 6, 6 to 9) a curve through them
  function pose(s) {
    s = clamp(s, 0, 9); now = s; K0 = s < 3 ? 0 : s < 6 ? 3 : 6; const x = s - K0, a = x, b = x - 1, c = x - 2, d = x - 3; WT[0] = -b * c * d / 6; WT[1] = a * c * d / 2; WT[2] = -a * b * d / 2; WT[3] = a * b * c / 6;
    U.uW.value.set(WT[0], WT[1], WT[2], WT[3]); const j = Math.min(2, Math.floor(x)); U.uK.value.set(K0, j, j + 1, x - j);
  }
  const _b = [0, 0, 0], mixed = (v, n, i, out, o = 0) => { for (let c = 0; c < 3; c++) { let q = 0; for (let k = 0; k < 4; k++) q += WT[k] * v[3 * ((K0 + k) * n + i) + c]; _b[c] = q; } return place(_b, out, o); };
  const flat = l => Float32Array.from(D.keys.flatMap(k => l[k])), AP = flat(I.apple), BELLY = I.belly.map(b => Float32Array.from(D.keys.flatMap(k => b[k].flat()))), NL = D.seats.line, LN = 61, LINE = I.trunk[1][1], TOP = place([160.7, 133.5, -9.6], [0, 0, 0]);   // (TOP: the top of the cord)

  // ================================================================ the genes ==
  const n = M.sites.reduce((s, x) => s + x.genes.length, 0), B = FX.beads(set, n, { rough: 0.5, glow: 1.5, minPx: 1.0 }), HOME = new Float32Array(3 * n), DISC = new Float32Array(3 * n), C1 = new Float32Array(3 * n), C2 = new Float32Array(3 * n), LATE = new Float32Array(n), OF = new Uint8Array(n), SIZE = new Float32Array(n), TWIN = new Int32Array(n).fill(-1), NOFF = new Float32Array(3 * n), SEAT = [D.seats.site0, D.seats.site1, D.seats.site2, D.seats.site3]; B.name = 'genes'; set.group.add(B);
  { const r = (s => () => { s = Math.imul(s, 48271) % 2147483647; return ((s & 0x7fffffff) % 65536) / 65536; })(4711), first = new Map(); let k = 0;
    M.sites.forEach((S, s) => S.genes.forEach((g, i) => {
      if (first.has(g)) TWIN[k] = first.get(g); else first.set(g, k); OF[k] = s; const a = 6.2832 * r(), y = 2 * r() - 1, q = Math.sqrt(1 - y * y), far = (s === 3 ? 0.006 : s === 4 ? 0.007 : 0.006 + 0.020 * r() * r()); NOFF.set([far * q * Math.cos(a), far * y, far * q * Math.sin(a) + (s === 3 ? 0.004 : 0)], 3 * k);
      DISC.set([J.disc.at[0] + J.disc.r * M.pos[2 * g], J.disc.at[1] + J.disc.r * M.pos[2 * g + 1], J.disc.at[2]], 3 * k); LATE[k] = 0.42 * r() + 0.04 * s; SIZE[k] = 0.0052 + 0.0022 * r();
      C1.set([0.5 * (r() - 0.5), 0.16 + 0.30 * r(), 0.10 + 0.34 * r()], 3 * k); C2.set([0.34 * (r() - 0.5), 0.34 * (r() - 0.5), 0.16 + 0.34 * r()], 3 * k); B.at.iCol.set([...sq(M.groups[S.group[i]].col), 0], 4 * k); k++;
    })); }
  const PER = M.sites.map(s => s.genes.length), OFF = PER.map((x, i) => PER.slice(0, i).reduce((a, b) => a + b, 0)), hs = Math.sin(H.rotation.y), hc = Math.cos(H.rotation.y), hz = H.scale.x, _p = [0, 0, 0]; let gAt = NaN, gS = NaN, gG = NaN, gO = NaN, gB = NaN;
  const goes = (h, k, e, c) => { const a = 1 - e, d = DISC[3 * k + c]; return a * a * a * h + 3 * a * a * e * (h + C1[3 * k + c]) + 3 * a * e * e * (d + C2[3 * k + c]) + e * e * e * d; };
  let back = 0;
  // ---- beside the set places the genes stand elsewhere: the first of a place's genes are the small lamps on its loupe's rim, the others come out of the window as a wreath round it, as wide as
  // they are many. Those of the gap that share one reason (one endotype of the data) draw together to a ring; then all hang mixed in the dark, one like the other, until they lift off
  const PL = typeof PLACES === 'undefined' ? null : PLACES, NL2 = PL ? PL.LAMPS : 0, RANK = new Int32Array(n), SAME = new Int32Array(n).fill(-1), CLOUD = new Float32Array(3 * n), RND = new Float32Array(3 * n), COL0 = B.at.iCol.slice(), PALE = sq('#c9d3de'), PH = [0, 0, 0], BASIS = new Float32Array(45), TINT = new Uint8Array(3 * n), SKY = new Float32Array(3 * n), FAR = new Float32Array(n), HALO = new Int16Array(n).fill(-1), ONES = []; let same = 0, HL = null;
  if (PL) {
    const r = (q => () => { q = q + 0x6D2B79F5 | 0; let x = Math.imul(q ^ q >>> 15, 1 | q); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; })(9176), mates = new Set(PL.reason().genes);
    for (let s = 0; s < 5; s++) { const L = Array.from({ length: PER[s] }, (_, i) => i); if (s === 2) { const a = L.filter(i => mates.has(M.sites[2].genes[i])), b = L.filter(i => !mates.has(M.sites[2].genes[i])), o = []; same = a.length; for (let j = 0; j < NL2; j++) { const from = a.length && (PL.OUT[2].indexOf(j) >= 0 || (j * a.length) % NL2 < a.length) ? a : b; o.push((from.length ? from : a.length ? a : b).shift()); } L.splice(0, L.length, ...o, ...a, ...b); } L.forEach((i, j) => { RANK[OFF[s] + i] = j; }); }
    { let j = 0; const L = []; for (let i = 0; i < PER[2]; i++) if (mates.has(M.sites[2].genes[i])) L.push(OFF[2] + i); L.sort((a, b) => RANK[a] - RANK[b]).forEach(k => { SAME[k] = j++; }); same = j; }
    for (let k = 0; k < n; k++) { const a = 6.2832 * r(), y = 2 * r() - 1, q = Math.sqrt(1 - y * y), d = Math.cbrt(r()); CLOUD.set([1.02 * d * q * Math.cos(a) - 0.02, 0.80 * d * y + 0.12, 0.75 * d * q * Math.sin(a) - 0.12], 3 * k); RND.set([r(), r(), r()], 3 * k); }
    // the dark sky they hang in: spread through the depth in front of us as stars are, most of them far; none has the colour of its place, only a faint one of its own
    const tint = ['#c9d3de', '#e6d8c2', '#d5c7dd', '#c2dad6', '#e2c8be', '#bccbe6'].map(sq); let h = 10;
    for (let k = 0; k < n; k++) { const d = Math.cbrt(lerp(6.2, 290, r())), wide = r() < 0.16 ? 1.7 : 1, ax = 0.42 * wide * (2 * r() - 1), ay = 0.30 * wide * (2 * r() - 1); let y = 0.43 + d * (ay - 0.087); if (y < -0.72) y = -0.72 + 0.5 * (-0.72 - y); SKY.set([-0.05 + d * ax, y, 3.45 - d], 3 * k); FAR[k] = d; TINT.set(tint[Math.floor(6 * r())], 3 * k); if (TWIN[k] < 0 && d < 4.8 && Math.abs(ax) < 0.27 && ay > -0.12 && ay < 0.13) ONES.push(k); }
    // a small glow round the lamps on the rims, round those that share the reason, and round the nearest in the dark; the first ten are the places set's own lights, the last two are for the ones that flare up for a moment
    for (let k = 0; k < n; k++) if (RANK[k] < NL2 || SAME[k] >= 0 || FAR[k] < 3.3) HALO[k] = h++;
    HL = FX.glow(set, h + 2, { light: 1, fall: 11 }); HL.name = 'halos'; HL.visible = false; set.group.add(HL); PL.glow = HL;
  }
  // where a gene is now, into PH; returns how large it is, and leaves its light and how pale it is in GL2
  const GL2 = [0, 0, 0, 0, 0], gem = (s, j) => { const x = Math.sin(12.9898 * (j + 1) + 78.233 * (s + 1)) * 43758.5453; return x - Math.floor(x); };
  function placed(S, W, k, t) {
    const s = OF[k], w = W[s], j = RANK[k], e = 9 * s, m = R1 * w.k, many = S.places_many || 0, two = S.places_two || 0, own = S.places_own || 0, lost = S.places_lost || 0, h0 = RND[3 * k], h1 = RND[3 * k + 1], h2 = RND[3 * k + 2]; let u, v, z, size = 1, light = 215, pale = 0; GL2[3] = GL2[4] = 0;
    if (j < NL2) { const a = TAU * (j + 0.5) / NL2; u = 1.082 * Math.cos(a); v = 1.082 * Math.sin(a); z = 0.048; { const g = gem(s, j), o = PL.out(S, s, j); size = (0.0040 + 0.0030 * g * g) / SIZE[k]; light = lerp(70 + 60 * g, 0, o); GL2[2] = o; GL2[4] = (0.45 + 0.55 * g) * (1 + 0.14 * Math.sin((0.9 + 0.8 * h1) * t + 40 * h2)) * (1 - o); } }   // (glass beads set into the metal, no two alike: a bright core, a small glow, each a little alive)
    else { const f = step(0.55 * h0, 0.55 * h0 + 0.45, many), i = j - NL2 + 0.5, far = Math.sqrt(1.36 * 1.36 + 0.0177 * i) + 0.10 * (h1 - 0.5), rr = lerp(0.55 + 0.35 * h1, far, f), a = i * 2.39996 + 0.5 * (h2 - 0.5) + 1.6 * (1 - f) + t * 0.16 / (far * far); u = rr * Math.cos(a); v = rr * Math.sin(a); z = lerp(-0.10, 0.10 * (h2 - 0.3), f) + 0.35 * f * (1 - f); size = step(0, 0.35, f) * (0.62 + 0.95 * h0 * h0 * h0); light = 215; GL2[2] = 0; }
    if (s === 2) {
      const q = SAME[k]; if (q >= 0) { const f = step(0.30 * h0, 0.55 + 0.30 * h0, own), a = TAU * (q + 0.5) / same + 0.35 * f, l = Math.hypot(u, v), g = Math.atan2(v, u); let d = (a - g) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; const x = g + d * f, y = lerp(l, 1.34, f); u = y * Math.cos(x); v = y * Math.sin(x); z = lerp(z, 0.12, f); size = lerp(size, 1.45, f); light = lerp(light, 150, f); GL2[2] *= 1 - f; GL2[4] = lerp(GL2[4], 0.95, f); }
    }
    for (let c = 0; c < 3; c++) PH[c] = w.c[c] + m * (BASIS[e + c] * u + BASIS[e + 3 + c] * v + BASIS[e + 6 + c] * z);
    // out of their order: those of the other places as their loupe is folded away, those of the gap as its own goes
    const gone = s === 2 && SAME[k] < 0 ? Math.max(step(0.25 * h1, 0.6 + 0.25 * h1, own), step(0.2 * h1, 0.6 + 0.2 * h1, lost)) : s === 2 ? step(0.2 * h1, 0.7 + 0.2 * h1, lost) : step(0.22 * h1, 0.55 + 0.22 * h1, two), near = step(0.05 + 0.35 * h2, 0.55 + 0.35 * h2, lost);
    if (gone > 0) {
      const x = 1.55 * CLOUD[3 * k] + 0.02 * Math.sin(0.5 * t + 40 * h0), y = CLOUD[3 * k + 1] + 0.10 + 0.02 * Math.sin(0.43 * t + 40 * h1), zz = CLOUD[3 * k + 2] - 0.95, d = FAR[k], b = h0 * h0 * h0, close = clamp((3.6 - d) / 1.4, 0, 1);   // (first a dim crowd behind the two arms; then the sky, which drifts by, the near ones past the far)
      PH[0] = lerp(PH[0], lerp(x, SKY[3 * k] + 0.42 * Math.sin(0.06 * t + 2.2) + 0.012 * Math.sin(0.5 * t + 40 * h0), near), gone); PH[1] = lerp(PH[1], lerp(y, SKY[3 * k + 1] + 0.05 * Math.sin(0.11 * t) + 0.012 * Math.sin(0.43 * t + 40 * h1), near), gone); PH[2] = lerp(PH[2], lerp(zz, SKY[3 * k + 2], near), gone);
      const tw = 1 + 0.22 * Math.sin((1.1 + 1.7 * h1) * t + 50 * h2); light = lerp(light, lerp(46, (46 + 165 * b) * tw, near), gone); size = lerp(size, lerp(0.75, lerp(0.42 + 0.75 * b, 0.62 + 0.30 * h2, close), near), gone); pale = gone * lerp(0.35, 1, near); GL2[2] *= 1 - gone; GL2[3] = near * gone; GL2[4] = lerp(GL2[4], near * close * (0.16 + 0.22 * h0) * tw, gone);
    }
    GL2[0] = light; GL2[1] = pale; return size;
  }
  const R1 = PL ? PL.R : 1;
  function genes(S, t) {
    if (HL) HL.visible = false;
    const si = S.arm_sites, ge = S.arm_genes, stay = S.stack_a > 0 ? step(0.25, 0.95, S.arm_a) : 1, pl = !!PL && S.places_a > 0 && S.places_in > 0;   // (the disc's own points stand where ours do: ours shrink away before them, or they would darken them and give them back all at once)
    B.visible = (si > 0.005 || ge > 0.005) && stay > 0.01; if (!B.visible || (!pl && gAt === now && gS === si && gG === ge && gO === stay && (gB === U.uBeat.value.x || si < 4))) return; gO = stay; const P = B.at.iPos, col = B.at.iCol;
    if (pl) {
      const W = PL.at(S), lost = S.places_lost || 0; for (let s = 0; s < 5; s++) { const w = W[s], cy = Math.cos(w.yaw), sy = Math.sin(w.yaw), cp = Math.cos(w.pit), sp = Math.sin(w.pit), e = 9 * s; BASIS[e] = cy; BASIS[e + 1] = 0; BASIS[e + 2] = -sy; BASIS[e + 3] = sy * sp; BASIS[e + 4] = cp; BASIS[e + 5] = cy * sp; BASIS[e + 6] = sy * cp; BASIS[e + 7] = -sp; BASIS[e + 8] = cy * cp; }
      HL.visible = true; const HP = HL.at.iPos, HC = HL.at.iCol, hn = HP.length / 4 - 2;
      for (let k = 0; k < n; k++) {
        const s = OF[k], w = W[s], e = s01(clamp((ge * 1.62 - LATE[k]) / 1.0, 0, 1)), q = TWIN[k], v = Math.max(w.on, lost > 0 || (S.places_two || 0) > 0 ? 1 : 0), z = placed(S, W, k, t), out = GL2[2], pale = GL2[1] * (1 - s01(2 * e)); let g = 1;
        if (q < 0) for (let c = 0; c < 3; c++) P[4 * k + c] = ge > 0 ? goes(PH[c], k, e, c) : PH[c];
        else { const u = s01(e / 0.45), f = ge > 0 ? s01(clamp((ge * 1.62 - LATE[q]) / 1.0, 0, 1)) : 0; for (let c = 0; c < 3; c++) P[4 * k + c] = u > 0 ? lerp(PH[c], goes(PH[c], q, f, c), u) : PH[c]; g = 1 - step(0.75, 1, u); }   // (known at two places: it joins its other self on the way)
        P[4 * k + 2] += 0.022 * e;   // (a hair in front of the disc's own points, which come at the same places and are dark at first)
        P[4 * k + 3] = SIZE[k] * lerp(z, 1, e) * v * g * (1 + 0.35 * e) * stay; for (let c = 0; c < 3; c++) col[4 * k + c] = lerp(lerp(COL0[4 * k + c], lerp(PALE[c], TINT[3 * k + c], GL2[3]), pale), 104, out); col[4 * k + 3] = lerp(GL2[0], 215, e) * v;
        const h = 4 * HALO[k]; if (h >= 0) { const soft = GL2[3] * (1 - s01(3 * e)); HP[h] = P[4 * k]; HP[h + 1] = P[4 * k + 1]; HP[h + 2] = P[4 * k + 2] + 1.3 * P[4 * k + 3]; HP[h + 3] = P[4 * k + 3] * lerp(3.8, 7.5, soft); for (let c = 0; c < 3; c++) HC[h + c] = lerp(col[4 * k + c], 255, 0.30); HC[h + 3] = clamp(255 * GL2[4] * v * g * (1 - s01(3 * e)), 0, 255); }
      }
      // now and then one flares up in the dark as if it were the one, and is as all the others again
      for (let i = 0; i < 2; i++) {
        const u = t / 1.35 + 0.5 * i, m = Math.floor(u), f = u - m, k = ONES[Math.floor(gem(i, m % 997) * ONES.length)], a = 4 * k, h = 4 * (hn + i), e = s01(3 * clamp((ge * 1.62 - LATE[k]) / 1.0, 0, 1)), x = step(0.75, 1, lost) * (1 - e) * step(0, 0.14, f) * (1 - step(0.45, 0.95, f)) * (0.72 + 0.28 * Math.sin(31 * f + 9 * Math.sin(17 * f)));
        HP[h] = P[a]; HP[h + 1] = P[a + 1]; HP[h + 2] = P[a + 2]; HP[h + 3] = 0.016 * FAR[k] / 3.4 * (1 + x) * 1.6; HC[h] = 255; HC[h + 1] = 236; HC[h + 2] = 205; HC[h + 3] = 225 * x; P[a + 3] *= 1 + 0.9 * x; for (let c = 0; c < 3; c++) col[a + c] = lerp(col[a + c], HC[h + c], x); col[a + 3] = lerp(col[a + 3], 255, x);
      }
      HL.sent();
      gAt = gS = gG = gB = NaN; B.sent(); return;
    }
    if (col[0] !== COL0[0] || col[1] !== COL0[1] || gAt !== gAt) for (let k = 0; k < n; k++) for (let c = 0; c < 3; c++) col[4 * k + c] = COL0[4 * k + c];
    if (gAt !== now) { for (let s = 0; s < 4; s++) for (let i = 0; i < PER[s]; i++) { const k = OFF[s] + i; mixed(SEAT[s], PER[s], i, _p); for (let c = 0; c < 3; c++) HOME[3 * k + c] = _p[c] + NOFF[3 * k + c]; } }
    if (gB !== U.uBeat.value.x) { gB = U.uBeat.value.x; const q = D.heartSeats, w = D.heartGoes; for (let i = 0; i < PER[4]; i++) { const k = OFF[4] + i, x = (q[3 * i] * 1.03 + w[3 * i] * gB) * hz, y = (q[3 * i + 1] * 1.03 + w[3 * i + 1] * gB) * hz, z = (q[3 * i + 2] * 1.03 + w[3 * i + 2] * gB) * hz; HOME[3 * k] = J.home.at[0] + x * hc + z * hs; HOME[3 * k + 1] = J.home.at[1] + y; HOME[3 * k + 2] = J.home.at[2] - x * hs + z * hc; } }
    gAt = now; gS = si; gG = ge;
    for (let k = 0; k < n; k++) {
      const s = OF[k], v = s01((si - s) * 1.35 - 0.35 * (LATE[k] - 0.04 * s) / 0.42), e = s01(clamp((ge * 1.62 - LATE[k]) / 1.0, 0, 1)), t = TWIN[k]; let g = 1;
      if (t < 0) for (let c = 0; c < 3; c++) P[4 * k + c] = goes(HOME[3 * k + c] - (c === 2 ? back : c === 1 ? 0.22 * back : 0), k, e, c);
      else { const u = s01(e / 0.45), f = s01(clamp((ge * 1.62 - LATE[t]) / 1.0, 0, 1)); for (let c = 0; c < 3; c++) { const z = c === 2 ? back : c === 1 ? 0.22 * back : 0; P[4 * k + c] = lerp(HOME[3 * k + c] - z, goes(HOME[3 * t + c] - z, t, f, c), u); } g = 1 - step(0.75, 1, u); }   // (known at two places: it joins its other self on the way)
      P[4 * k + 3] = SIZE[k] * v * g * (1 + 0.35 * e) * stay; col[4 * k + 3] = 215 * v;
    }
    B.sent();
  }

  // ================================================================ the ropes that come back ==
  // (twin hands over: MUSCLE_DATA.join.part. Its threads lie where M.ropeOn lays them, titin's on the rope's skin, and they go by growing thin: ours lie in the same
  // places and come as those go.) Of each rope only its golden thread stays, titin's: it sinks into the biceps and into the heart, and goes on glowing in the flesh. How it winds is worked out once
  const silk = e => { const m = e.material; m.fragmentShader = m.fragmentShader.replace(/float m = max\(o\.r[^]*gl_FragColor = vec4\(o, 0\.0\);/, 'gl_FragColor = vec4(o, uAR > 0.5 ? 1.0 : vThick);').replace('c = c * g', 'c = c * (0.40 + 0.60 * g)'); m.transparent = false; m.depthWrite = true; m.blending = THREE.NoBlending; m.alphaToCoverage = true; return e; };   // (no light but thread: each hides what is behind it)
  const SEG = 48, BL = [0, 0, 0], BM = [0, 0, 0], BH = [0, 0, 0], HA = J.home.at, RP = [[M.ropes.muscle, J.part.muscle, { a: BL, b: BH, r: 0.050 }, C.muscle], [M.ropes.heart, J.part.heart, { a: [HA[0] + 0.02, HA[1] + 0.10, HA[2]], b: [HA[0], HA[1] - 0.10, HA[2]], r: 0.055 }, C.heart]].map(([R, a, b, col]) => {
    const n = 1, own = R.genes.indexOf(M.ix.get('TTN')), e = silk(FX.links(set, n * SEG, { light: 1, minPx: 0.65, order: 3, depth: false, head: 'varying float vThick;', last: `vThick = min(w / wide, 1.0); { float h = dot(normalize(T), normalize(uKey + normalize(E))); h = exp2(-h * h * 14.0); vC = vC * (0.80 + 0.55 * h) + vec3(0.008 + 0.085 * h) * light * uGain.w; }` })), wind = new Float32Array(2 * n * (SEG + 1)), gold = 0, y = sq(C.titin); e.name = 'rope'; set.group.add(e);
    for (let g = 0, j = 0, i = 0; g < n; g++) { for (let s = 0; s <= SEG; s++, j += 2) { const u = 2 * s / SEG - 1, th = 1.45 + 2.5 * u + (R === M.ropes.heart ? 0.5 : 0); wind[j] = own < 0 ? 0 : 1.03 * Math.cos(th); wind[j + 1] = own < 0 ? 0 : 1.03 * Math.sin(th); } for (let s = 0; s < SEG; s++, i += 4) { for (let k = 0; k < 3; k++) e.at.iCol[i + k] = y[k]; e.at.iCol[i + 3] = 255; } }
    return { e, n, a, b, wind, gold, A: [0, 0, 0], X: [0, 0, 0] };
  });
  let rAt = NaN, rS = NaN, rT = NaN;
  function ropes(v, twin) {
    const live = v > 0.001 && v < 0.999; for (const q of RP) q.e.visible = live; if (!live || (rAt === v && rS === now && rT === twin)) return; rAt = v; rS = now; rT = twin;
    const k = s01((v - 0.17) / 0.50), come = 1 - twin;
    for (const q of RP) {
      const { A, X, wind, a, b } = q, T = q.e.at, r = lerp(a.r, b.r, k); for (let i = 0; i < 3; i++) { A[i] = lerp(a.a[i], b.a[i], k); X[i] = lerp(a.b[i], b.b[i], k) - A[i]; }
      const l = Math.sqrt(X[0] * X[0] + X[1] * X[1] + X[2] * X[2]) || 1, x = X[0] / l, y = X[1] / l, z = X[2] / l, m = Math.sqrt(Math.max(1e-6, 1 - z * z)), fx1 = -z * x / m, fy = -z * y / m, fz = (1 - z * z) / m, ex = fy * z - fz * y, ey = fz * x - fx1 * z, ez = fx1 * y - fy * x;   // (M.ropeOn's own frame)
      for (let g = 0, i = 0, j = 0; g < q.n; g++, j += 2) {
        const gold = g === q.gold, h = (g * 0.618) % 1, late = gold ? 0.30 : 0.30 * h, w = come * (1 - step(0.34 + late, 0.62 + late, v)) * lerp(0.0080, 0.0050, k), sh = gold ? 1 : 1 - 0.55 * k * ((g * 0.381) % 1), mid = 0.5 + 0.35 * k * (h - 0.5) * (gold ? 0 : 1);   // (each thread draws in by itself: no cut ends)
        for (let s = 0; s <= SEG; s++, j += s <= SEG ? 2 : 0) {
          const u = mid + (s / SEG - 0.5) * sh, c = r * wind[j], d = r * wind[j + 1], px = A[0] + X[0] * u + ex * c + fx1 * d, py = A[1] + X[1] * u + ey * c + fy * d, pz = A[2] + X[2] * u + ez * c + fz * d;
          if (s > 0) { const o = i - 4; T.iB[o] = px; T.iB[o + 1] = py; T.iB[o + 2] = pz; T.iB[o + 3] = w; }
          if (s < SEG) { T.iA[i] = px; T.iA[i + 1] = py; T.iA[i + 2] = pz; T.iA[i + 3] = w; i += 4; }
        }
      }
      q.e.sent();
    }
  }

  // ================================================================ the second arm ==
  // another person's: this one's mirror image across the middle, its light mirrored with it (what is worked out beforehand stays right), a little slimmer, its own apple, its own
  // moment. geo: its triangles by part (sets/places.js hands them over and keeps the group: only that chapter has it)
  let TW = null; const SMALL = 0.70, SHIFT = [-0.605, -0.10, 0.02], ARMS = [[0, 0, 0], [0, 0, 0]], SLIM = new THREE.Matrix4().makeScale(0.93, 1.0, 0.93), W2 = [1, 0, 0, 0];
  ARM.second = geo => {
    const key = FX.KEY, V = (...a) => ({ value: new THREE.Vector4(...a) }); TW = { geo, fig: new THREE.Group(), U: Object.assign({}, U, { uW: V(1, 0, 0, 0), uK: V(0, 0, 1, 0), uSlack: { value: 0 }, uNerve: V(), uSite: V(), uRope: V(), uWake: V(), uArm: V(), uPair: { value: new THREE.Vector2() }, uRock: V(0, 0, 0, 0), uWho: V(0, 1, 1, 0), uKey: { value: new THREE.Vector3(-key[0], key[1], key[2]) } }) };
    TW.fig.matrixAutoUpdate = false; TW.fig.visible = false; for (const [g, o] of PARTS) if (geo[g]) solid(g, o, TW); return TW.fig;
  };
  // two: how far there are two. Ours draws in and to the left; the other comes forward out of the dark on the right
  function both(S, t, two, w, helped) {
    const e = step(0.05, 0.80, two), k = lerp(1, SMALL, e), f = step(0.54, 1, two); fig.scale.setScalar(k);
    if (e > 0) { for (let c = 0; c < 3; c++) _b[c] = k * fig.position.getComponent(c) + e * SHIFT[c]; fig.position.set(_b[0], _b[1] - 0.42 * e * back, _b[2] - 0.85 * e * back); }   // (two stand further back than one behind the disc of genes: their floors would cut its foot off)
    for (let c = 0; c < 3; c++) ARMS[0][c] = fig.position.getComponent(c) + k * (BIC[c] - AT[c]); ARMS[1][0] = -ARMS[0][0]; ARMS[1][1] = ARMS[0][1]; ARMS[1][2] = ARMS[0][2];
    if (!TW) return; TW.fig.visible = f > 0.004; if (!TW.fig.visible) return;
    fig.updateMatrix(); TW.fig.matrix.makeScale(-1, 1, 1).multiply(fig.matrix).multiply(SLIM); TW.fig.matrix.elements[14] -= 0.7 * (1 - f); TW.fig.matrixWorldNeedsUpdate = true;
    // its own moment: it tries a little later, and trembles otherwise
    const v = TW.U, w2 = clamp((w - 0.07) / 0.93, 0, 1), tr = 0.5 * Math.sin(TAU * 7.7 * t + 2) + 0.35 * Math.sin(TAU * 8.9 * t + 0.4) + 0.3 * Math.sin(TAU * 7.4 * t + 2.2 * Math.sin(TAU * 0.8 * t)), up = 0.135 * step(0.08, 0.30, w2) * (1 - step(0.38, 0.56, w2)) + 0.014 * step(0.66, 0.74, w2) * (1 - step(0.80, 0.88, w2)), L = Math.min(1, Math.max(0.92 * S.arm_lift, 0.9 * helped, up)), g = Math.max(S.arm_grip, Math.min(1, 20 * L)), live = (0.010 * Math.sin(TAU * t / 5.1 + 1) + 0.0011 * tr) * step(0.1, 1, L);
    const p = clamp(g < 1 ? 3 * g : 3 + 3 * L + live + (up > 0 ? 0.013 * tr * Math.min(1, up / 0.03) : 0), 0, 9), k0 = p < 3 ? 0 : p < 6 ? 3 : 6, a = p - k0, b = a - 1, c = a - 2, d = a - 3, j = Math.min(2, Math.floor(a)); W2[0] = -b * c * d / 6; W2[1] = a * c * d / 2; W2[2] = -a * b * d / 2; W2[3] = a * b * c / 6;
    v.uW.value.fromArray(W2); v.uK.value.set(k0, j, j + 1, a - j); v.uSlack.value = step(0, 0.12, w2) * (1 - step(0.86, 1, w2)) * 0.8; v.uNerve.value.copy(U.uNerve.value); v.uArm.value.copy(U.uArm.value); v.uWake.value.copy(U.uWake.value); v.uWho.value.set(f, 1, 1, 0);
  }

  // ================================================================ lights at the places ==
  const glow = FX.glow(set, 5, { light: 1 }), GC = C.places.map(c => FX.lin(c)); glow.name = 'places'; set.group.add(glow); for (let i = 0; i < 5; i++) glow.at.iCol.set([...sq(C.places[i]), 0], 4 * i);

  // ================================================================ every moment ==
  const APPLE = [0, 0, 0], BIC = [0, 0, 0], SITE = [[0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0]], MIDN = [0, 0, 0], TAU = 6.2832, SIGN = Array.from({ length: 12 }, () => [0, 0, 0]), BRAIN = [MIND.knob[0] - 0.10, MIND.knob[1] + 0.10, MIND.knob[2] + 0.2];
  // a sign stands beside what it names, over the dark: the five places, the biceps, the nerve
  const AWAY = [[-0.20, 0.02, 0], [-0.36, 0.06, 0], [-0.36, 0.05, 0], [-0.37, -0.14, 0], [0.30, 0.0, 0.05], [0.10, 0.04, 0.04], [-0.13, 0.05, 0]]; let signs = NaN;
  function update(S, t) {
    // weak: it tries. The biceps draws tight, the forearm comes up a few centimetres, shakes, and sinks back; a moment later once more, not half as high. The apple rocks in the hand, and settles.
    // (beside the second arm, where the loupes are what one looks at, it stays the smaller try it was)
    const w = S.arm_weak, pairOf = S.places_two > 0 && S.places_a > 0, rise1 = step(0.09, 0.27, w), rise2 = step(0.62, 0.74, w), up1 = rise1 * (1 - step(0.41, 0.56, w)), up2 = rise2 * (1 - step(0.80, 0.90, w)), up = pairOf ? 0.085 * step(0.08, 0.30, w) * (1 - step(0.38, 0.56, w)) + 0.016 * step(0.66, 0.74, w) * (1 - step(0.80, 0.88, w)) : 0.135 * up1 + 0.055 * up2, slack = step(0, 0.10, w) * (1 - step(0.90, 1, w)), tight = pairOf ? step(0.05, 0.16, w) * (1 - step(0.80, 0.90, w)) : Math.max(step(0.03, 0.10, w) * (1 - step(0.46, 0.58, w)), step(0.58, 0.64, w) * (1 - step(0.82, 0.92, w)));
    const tr = 0.5 * Math.sin(TAU * 7.1 * t) + 0.35 * Math.sin(TAU * 9.3 * t + 1.3) + 0.3 * Math.sin(TAU * 8.2 * t + 2.6 * Math.sin(TAU * 0.9 * t)), shake = pairOf ? 0.013 * tr * Math.min(1, up / 0.03) : (0.012 + 0.020 * Math.max(step(0.18, 0.40, w) * up1, up2)) * (tr + 0.5 * Math.sin(TAU * 4.3 * t + 0.6)) * Math.min(1, up / 0.03);
    // alive: a slow breath, and in a lifted arm the finest tremor
    const two = PL && S.places_a > 0 ? S.places_two || 0 : 0, helped = two > 0 ? 0.30 * step(0.60, 1, S.places_cure || 0) : 0, L0 = Math.max(S.arm_lift, up * (1 + 0.9 * two), helped, Math.min(1, 4 * S.arm_give)), live = 0.010 * Math.sin(TAU * t / 4.6) * step(0.5, 1, L0) * (1 - S.arm_give) + 0.0011 * tr * step(0.5, 1, L0), L = Math.min(1, L0), g = Math.max(S.arm_grip, Math.min(1, 20 * L));
    pose(g < 1 ? 3 * g : 3 + 3 * L + (L > 0.999 ? 3 * S.arm_give : 0) - 0.014 * step(0.5, 1, L0) * (1 - Math.min(1, 9 * S.arm_give)) + live + (up > 0 ? shake : 0)); { const f = Math.max(0, Math.sin(TAU * 1.9 * t) * Math.sin(TAU * 3.1 * t + 0.7) + 0.25); U.uSlack.value = slack * (1 - (pairOf ? 0.85 * Math.min(1, 1.3 * f) : 0.70 + 0.30 * Math.min(1, 1.3 * f)) * tight); }   // (the biceps tenses in flickers, and gives way)
    { mixed(AP, 1, 0, _p); const x = pairOf || w <= 0 || w >= 1 ? 0 : 0.085 * Math.max(up1, 0.6 * up2) * (Math.sin(TAU * 1.9 * t) + 0.5 * Math.sin(TAU * 3.3 * t + 1)) + 0.10 * (w > 0.56 && w < 0.62 ? Math.sin(TAU * 13 * (w - 0.56)) * Math.exp(-34 * (w - 0.56)) * (1 - step(0.60, 0.62, w)) : 0) + 0.07 * (w > 0.90 ? Math.sin(TAU * 13 * (w - 0.90)) * Math.exp(-30 * (w - 0.90)) * (1 - step(0.96, 1, w)) : 0); U.uRock.value.set(_b[0] * SC, _b[1] * SC, _b[2] * SC, x); }   // (the apple, about its own middle)
    // (arm_wake goes from 1 at 17 s back to 0 at 531 s as a line, so the biceps glows in between: it dies down as the loupes come, and the light of the cure has it to itself)
    const curing = two > 0 && S.places_cure > 0, wake = curing ? step(0.55, 1, S.places_cure) : S.arm_wake, calm = !curing && PL && S.places_a > 0 ? 1 - s01(S.places_in) : 1;
    const nv = S.arm_nerve, ge = S.arm_genes, ro = Math.min(1, S.arm_ropes), warm = 1 - step(1, 2, S.arm_ropes), pair = S.arm_pair, cu = S.arm_cut, dim = Math.max(nv * (1 - 0.40 * two), ge, S.places_a > 0 ? step(0, 0.7, S.places_lost || 0) : 0), dark = 1 - 0.75 * step(0.35, 1, cu); fx.gain(lerp(1, 0.36, dim) * dark, lerp(1, 0.55, dim) * dark, lerp(1, 0.5, dim) * dark);
    const run = S.arm_run - Math.floor(S.arm_run); U.uNerve.value.set(nv * (1 - step(0.02, 0.30, cu)) * (1 - step(0.1, 0.5, two)), -64 + run * (LEN + 90), (S.arm_run > 0 ? nv : 0) * (1 - S.arm_stop), 0); set.through.visible = nv > 0.005 && cu < 0.30 && two < 0.5; U.uWake.value.set(1.35 * wake, wake > 0 && wake < 1 ? calm * step(0, 0.08, wake) * (1 - step(0.7, 1, wake)) : 0, 0, 0);
    const si = S.arm_sites, off = (1 - s01(1.6 * ge)) * (1 - s01(2 * two)), l3 = s01(si - 3) * off, l4 = s01(si - 4) * off; U.uSite.value.set(GC[3][0], GC[3][1], GC[3][2], l3); U.uHeart.value.set(GC[4][0] * l4, GC[4][1] * l4, GC[4][2] * l4, step(0.32, 0.85, ro) * warm); U.uRope.value.set(step(0.32, 0.85, ro) * warm, D.gold, 205, 0);
    { const a = pair % 2, hump = (x, c) => step(c - 0.34, c - 0.06, x) * (1 - step(c + 0.10, c + 0.42, x)), back_ = pair > 1; U.uPair.value.set(back_ ? hump(a - 1, 0.60) : hump(a, 0.32), back_ ? hump(a - 1, 0.32) : hump(a, 0.60)); }   // (the same light in the arm, then in the heart; and from the heart to the arm)
    U.uArm.value.set(17 * step(0, 0.40, cu), S.arm_heart, step(0.8, 1, g) * (0.5 + 0.5 * step(0, 0.1, L)), step(0.80, 1, g) * (1 - step(0, 0.5, L > 0.999 ? S.arm_give : 0)));
    // the slice: out from between the vertebrae, then towards us; the figure steps back behind it
    const own = cu > 0.02 && !(S.cord_a > 0.985); SL.visible = own; if (own) { const a = step(0.05, 0.42, cu), b = step(0.30, 0.94, cu), k = lerp(0.075 * a + 0.004, 1, b); SLq[2].slerpQuaternions(SLq[0], SLq[1], step(0.25, 0.9, cu)); SLv.copy(SL0).multiplyScalar(k).applyQuaternion(SLq[2]).add(N0); SLv.x += 0.10 * a * (1 - b); SLv.z += 0.07 * a * (1 - b); SLs.setScalar(slK * k); SL.matrix.compose(SLv, SLq[2], SLs); SL.matrixWorldNeedsUpdate = true; }
    const gone = step(0.40, 0.95, cu); fig.position.set(AT[0], AT[1] - 0.06 * gone, AT[2] - 0.55 * gone); if (S.cord_a > 0 && !cu) fig.position.y -= 0.55 * step(0, 0.8, 1 - S.arm_a);   // (without the slice: the figure sinks away from before cord's, for what fades still hides what is behind it)
    MIND.update(S.arm_head, S.arm_mind);
    { const y = U.uNerve.value.y, a = U.uNerve.value.z * (1 - step(0.02, 0.2, cu)) * (two > 0 || S.places_a > 0 ? 0 : 1) * step(-64, -48, y) * (1 - step(LINE - 40, LINE, y)); if (a > 0.004) { if (y < 0) { mixed(NL, LN, 0, _p); const k = y / -64; MIND.spark(lerp(_p[0], TOP[0], k), lerp(_p[1], TOP[1], k), lerp(_p[2], TOP[2], k), a); } else { const u = Math.min(LN - 1.001, y / LINE * (LN - 1)), i = Math.floor(u); mixed(NL, LN, i, _p); const x = _p[0], z = _p[1], q = _p[2]; mixed(NL, LN, i + 1, _p); MIND.spark(lerp(x, _p[0], u - i), lerp(z, _p[1], u - i), lerp(q, _p[2], u - i), a); } } }
    back = 0.95 * step(0.05, 0.85, ge); fig.position.y -= 0.22 * back; fig.position.z -= back; H.position.y = J.home.at[1] - 0.22 * back; H.position.z = J.home.at[2] - back;   // (as its genes lift off the figure steps back and down, behind the disc they make: it hides none of them)
    U.uWho.value.w = step(0, 0.5, two); H.visible = S.arm_heart > 0.01 && two < 0.5; U.uBeat.value.set(M.beat(t, 62), M.atria(t, 62));
    if (signs !== now) { signs = now; mixed(AP, 1, 0, APPLE); mixed(BELLY[0], 3, 0, BL); mixed(BELLY[0], 3, 1, BM); mixed(BELLY[1], 3, 2, BH); for (let c = 0; c < 3; c++) BIC[c] = BM[c]; mixed(NL, LN, 0, SITE[0]); mixed(NL, LN, 27, SITE[1]); mixed(NL, LN, 57, SITE[2]); mixed(NL, LN, 14, MIDN); for (let c = 0; c < 3; c++) { SITE[3][c] = BM[c]; SITE[4][c] = J.home.at[c]; } }
    for (let i = 0; i < 5; i++) for (let c = 0; c < 3; c++) SIGN[i][c] = SITE[i][c] + AWAY[i][c] - (c === 2 ? back : 0); for (let c = 0; c < 3; c++) { SIGN[5][c] = BIC[c] + AWAY[5][c]; SIGN[6][c] = MIDN[c] + AWAY[6][c]; } for (let i = 0; i < 4; i++) { const o = LP.L[i], q = SIGN[7 + i]; q[0] = o.c[0]; q[1] = o.c[1] - 1.24 * o.r * o.k; q[2] = o.c[2]; } SIGN[11][0] = LP.OUT[0]; SIGN[11][1] = LP.OUT[1] - 0.12; SIGN[11][2] = LP.OUT[2];
    glow.visible = si > 0.005 && ge < 0.99 && two < 0.5; if (glow.visible) { for (let i = 0; i < 5; i++) { const v = s01(si - i) * off, a = 4 * i; glow.at.iPos[a] = SITE[i][0]; glow.at.iPos[a + 1] = SITE[i][1]; glow.at.iPos[a + 2] = SITE[i][2] - back; glow.at.iPos[a + 3] = i === 3 ? 0.17 : i === 4 ? 0.20 : i === 2 ? 0.07 : 0.11; glow.at.iCol[a + 3] = 38 * v + 70 * v * Math.exp(-Math.pow((si - i - 0.8) * 4, 2)); } glow.sent(); }
    LP.update(S, t, BIC, HEARTP);
    both(S, t, two, w, helped); genes(S, t); ropes(ro, S.twin_a > 0 ? step(0, 1, S.twin_a) : 0);
  }
  const lift = t => { const p = (t % 5) / 5; return s01(p / 0.22) * (1 - s01((p - 0.55) / 0.22)); }, places = i => S => s01(S.arm_sites - i) * (1 - s01(4 * S.arm_genes)) * (S.places_a > 0 ? 0 : 1);
  const view = J.home.view, near = J.part.view; if (PL) { PL.spots.site = SITE; PL.spots.arms = ARMS; }
  return Object.assign(set, {
    stop: 0.5,   // (the page's lens a little stopped down: hand, biceps and heart lie half a metre apart)
    // arm_wake: the signal's light runs out through the biceps' threads (0 to 1, and gone); arm_stop: the signal breaks off; arm_cut: the neck's spine opens and the slice of the cord comes out (0 to 1)
    // arm_pair: one golden light in the biceps and then in the heart (0 to 1), or from the heart to the biceps (1 to 2); arm_ropes from 1 to 2: the golden threads' light goes out of muscle and heart
    // arm_head: the head the signal comes from is there; arm_mind: the light gathers in its brain and runs down into the cord (0 to 1; then arm_run)
    // arm_gap, arm_engine: a loupe beside the biceps for a moment (1: open, 2: the light has crossed, the engine has pulled, 3: closed); arm_find: 1 the arm's loupe is open, its golden thread
    // broken, 2 the same in the heart's, 3 both closed; arm_cure: 1 the medicine is in the first and the thread holds, 2 its outline waits before the second (sets/loupe.js)
    params: { arm_grip: 0, arm_lift: 0, arm_nerve: 0, arm_run: 0, arm_weak: 0, arm_sites: 0, arm_genes: 0, arm_ropes: 0, arm_give: 0, arm_heart: 0, arm_wake: 0, arm_stop: 0, arm_cut: 0, arm_pair: 0, arm_head: 0, arm_mind: 0, arm_gap: 0, arm_engine: 0, arm_find: 0, arm_cure: 0 }, mood: { top: '#090b10', low: '#060709', pool: '#262d35', size: 0.66, up: 0.05 }, update,
    cam: { default: view, whole: view, title: [-12, 5, 2.48, -0.045, 0.145, 0.50], calm: [12, 8, 2.45, -0.02, 0.27, 0.15], apple: [20, 14, 1.35, 0.42, 0.06, 0.40], biceps: [36, 4, 1.32, -0.30, 0.22, 0.20], nerve: [36, 14, 1.55, -0.22, 0.52, -0.06], roots: [40, 22, 1.10, -0.26, 0.74, -0.24], shoulder: [70, 20, 1.75, -0.28, 0.50, -0.1], weak: [24, 8, 2.28, 0.12, 0.035, 0.50], both: [0, 6, 2.55, 0.04, 0.10, 0.22], pair: [32, 6, 1.85, -0.13, 0.17, 0.0], last: [-10, 14, 1.76, 0.02, 0.385, 0.85], mind: [16, 17, 2.05, -0.13, 0.98, -0.28], spine: [36, 14, 1.55, -0.29, 0.72, -0.18], cross: [30, 7, 1.85, -0.13, 0.28, 0.10], cure: [-2, 5, 1.80, -0.83, 0.31, 0.20], find: [1, 7, 3.45, -0.13, 0.12, 0], neck: J.neck.view, sites: near, five: [2, 6, 3.72, 0.32, 0.22, 0], genes: J.disc.view, give: [6, 10, 3.6, 0.05, 0.16, 0.45] },
    anchors: { apple: () => APPLE, neck: J.neck.at, biceps: () => SIGN[5], nerve: () => SIGN[6], heart: J.home.at, site0: () => SIGN[0], site1: () => SIGN[1], site2: () => SIGN[2], site3: () => SIGN[3], site4: () => SIGN[4], brain: BRAIN, gap: () => SIGN[7], engine: () => SIGN[8], loupeArm: () => SIGN[9], loupeHeart: () => SIGN[10], waiting: () => SIGN[11] },
    labels: [{ text: () => [T('lbl.biceps'), ''], at: 'biceps', alpha: S => s01(3 * S.arm_lift) * (1 - S.arm_nerve) * (1 - S.arm_heart), minor: true }, { text: () => [T('lbl.nerve'), ''], at: 'nerve', alpha: S => S.arm_nerve * (1 - s01(4 * S.arm_sites)) * (1 - S.arm_heart) * (1 - S.arm_head) * (1 - s01(2 * S.arm_gap))  * (1 - s01(5 * S.arm_cut)) * (S.cord_a > 0 ? 1 - s01(2.5 * S.cord_a) : 1), minor: true }, { text: () => [T('lbl.brain'), ''], at: 'brain', alpha: S => s01(3 * S.arm_head - 2) * (1 - s01(4 * S.arm_run)), minor: true },
      { text: () => [T('lbl.site2'), ''], at: 'gap', alpha: S => s01(2 * S.arm_gap - 1) * (1 - s01(2 * S.arm_gap - 4)), minor: true }, { text: () => [T('lbl.engine'), ''], at: 'engine', alpha: S => s01(2 * S.arm_engine - 1) * (1 - s01(2 * S.arm_engine - 4)), minor: true },
      { text: () => [T('lbl.broken'), ''], at: 'loupeArm', alpha: S => s01(2 * S.arm_find - 1) * (1 - s01(2 * S.arm_find - 4)) * (1 - s01(4 * S.arm_cure - 1.5)), minor: true }, { text: () => [T('lbl.same'), ''], at: 'loupeHeart', alpha: S => s01(2 * S.arm_find - 3) * (1 - s01(2 * S.arm_find - 4)), minor: true }, { text: () => [T('lbl.waiting'), ''], at: 'waiting', alpha: S => s01(3 * S.arm_cure - 5) * (S.arm_find > 0 ? 1 - s01(2 * S.arm_find - 4) : 0), minor: true }].concat([0, 1, 2, 3, 4].map(i => ({ text: () => [T('lbl.site' + i), ''], at: 'site' + i, alpha: places(i) }))),
    controls: [{ key: 'view', label: T('ctl.view'), options: [['whole', T('ctl.arm.whole')], ['nerve', T('ctl.arm.nerve')], ['sites', T('ctl.arm.sites')]] }, { key: 'do', label: T('ctl.arm.do'), options: [['lift', T('ctl.arm.lift')], ['rest', T('ctl.arm.rest')], ['weak', T('ctl.arm.weak')], ['give', T('ctl.arm.give')]] }],
    explore(c) { const v = c.view, d = c.do, l = d === 'lift' ? lift(c.t) : d === 'give' ? 1 : 0, on = d === 'rest' ? 0 : 1; return { arm_grip: on, arm_lift: l, arm_weak: d === 'weak' ? (c.t % 7) / 7 : 0, arm_give: d === 'give' ? 1 : 0, arm_nerve: v === 'whole' ? 0 : 1, arm_run: v === 'whole' ? 0 : c.t * 0.45, arm_sites: v === 'sites' ? 5 : 0, arm_heart: 1, arm_genes: 0, arm_ropes: 0, arm_wake: 0, arm_stop: 0, arm_cut: 0, arm_pair: 0, arm_head: 0, arm_mind: 0, arm_gap: 0, arm_engine: 0, arm_find: 0, arm_cure: 0, places_a: PL && v === 'sites' ? 1 : 0, places_in: 5 }; },   // (the five places: their loupes beside the arm, sets/places.js)
  });
};
SETS.arm.prep = ms => MUSCLE_DATA.prep(ms) && ARM.prep(ms);
SETS.arm.heavy = true;
SETS.arm.fit = { find: [0, 0, 0.46, -0.255, 0, 0], five: [0, 0, 0.5, 0, 0, 0], whole: MUSCLE_DATA.join.home.fit, sites: MUSCLE_DATA.join.part.fit, genes: MUSCLE_DATA.join.disc.fit, give: [0, 0, 0.5, 0.05, 0, 0] };   // (how much further off a view stands beside the page's panel, and .narrow on a phone held upright: engine/e3_story.js)
SETS.arm.narrow = { find: 1.3, cure: 1.2, mind: 1.05, five: 1.5, whole: 1.2, sites: 1.2, genes: 1.25, title: 1.16, calm: 1.06, weak: 1.1, both: 1.06, last: 1.25 };
