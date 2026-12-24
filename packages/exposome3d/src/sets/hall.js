// The hall: every substance as the molecule it is. First as dust in the light of the morning, then on the chemist's shelves (twelve bays, a family each), then where the threads between them pull them
// (the authors' own layout), and the groups there. Far off a molecule is one small picture, drawn at the load from its atoms (HALL.make, off the page's thread); in the close view of the shelves it is its
// atoms themselves. notes/hall.md says what is data and what is drawing.
const HALL = {
  ROWS: 66, CW: .0178, RH: .0212, R: .98, Y0: .70, CELL: 22, WIDE: 93, ORDER: [9, 5, 4, 0, 2, 1, 3, 6, 7, 8, 10, 11], THREADS: 13000, done: null, job: null,
  *make() {
    const H = HALL, S = EXPO.subs(), { N, NN } = S, M = MOL.table(), out = {}, ids = EXPO.ids, rnd = s => () => { s = Math.imul(s, 48271) % 2147483647; if (s <= 0) s += 2147483647; return s / 2147483647; };
    // ---- the pictures: each molecule from its flattest side, lit as the story's studio lights it, 22 points across, drawn twice as fine first
    const C = H.CELL, W = H.WIDE, D = 2 * C, px = new Uint8Array(2048 * 2048 * 4), buf = new Float32Array(D * D * 4), zb = new Float32Array(D * D), KEY = [-.576, .613, .539], half = [-.33, .35, .88], clumps = W * W - M.M;
    function* draw(cell, n, X, z, R, tint) {
      buf.fill(0); zb.fill(-1e9); const k = (D / 2 - 2.2) / (R + .85); let lo = 1e9, hi = -1e9; for (let j = 0; j < n; j++) { const v = X(j, 2); if (v < lo) lo = v; if (v > hi) hi = v; } const deep = Math.max(1.2, hi - lo);
      for (let j = 0; j < n; j++) {
        const x = D / 2 + X(j, 0) * k, y = D / 2 - X(j, 1) * k, zz = X(j, 2), r = Math.max(1.5, .86 * MOL.size(z(j)) * k), c = tint || MOL.colour(z(j)), ao = .5 + .5 * (zz - lo + .4) / (deep + .4);
        for (let v = Math.max(0, Math.floor(y - r)); v <= Math.min(D - 1, y + r); v++) for (let u = Math.max(0, Math.floor(x - r)); u <= Math.min(D - 1, x + r); u++) {
          const a = (u + .5 - x) / r, b = -(v + .5 - y) / r, q = a * a + b * b; if (q > 1) continue; const h = Math.sqrt(1 - q), d = zz + h * r / k, o = v * D + u; if (d < zb[o]) continue; zb[o] = d;
          const l = Math.max(0, (a * KEY[0] + b * KEY[1] + h * KEY[2] + .12) / 1.12), s = Math.pow(Math.max(0, a * half[0] + b * half[1] + h * half[2]), 26) * .5, e = ao * (.20 + .13 * b) + l * (.45 + .55 * ao) * 1.05; for (let c_ = 0; c_ < 3; c_++) buf[4 * o + c_] = c[c_] * e + s * ao; buf[4 * o + 3] = 1;
        }
      }
      const ox = cell % W * C, oy = Math.floor(cell / W) * C; let mr = 0, mg = 0, mb = 0, m = 0; for (let o = 0; o < D * D; o++) if (buf[4 * o + 3]) { mr += buf[4 * o]; mg += buf[4 * o + 1]; mb += buf[4 * o + 2]; m++; } mr /= m || 1; mg /= m || 1; mb /= m || 1;
      const b8 = x => Math.min(255, Math.round(255 * Math.sqrt(Math.max(0, x))));
      for (let v = 0; v < C; v++) for (let u = 0; u < C; u++) { let r = 0, g = 0, b = 0, a = 0; for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const o = 4 * ((2 * v + j) * D + 2 * u + i); if (buf[o + 3]) { r += buf[o]; g += buf[o + 1]; b += buf[o + 2]; a++; } } const o = 4 * ((oy + v) * 2048 + ox + u); if (a) { px[o] = b8(r / a); px[o + 1] = b8(g / a); px[o + 2] = b8(b / a); px[o + 3] = Math.round(63.75 * a); } else { px[o] = b8(mr); px[o + 1] = b8(mg); px[o + 2] = b8(mb); } }
    }
    for (let k = 0; k < M.M; k++) { const o = M.off[k], all = M.all, R = M.r[k]; yield* draw(k, M.n[k], (j, c) => M.x[c * all + o + j] / 127 * R, j => M.z[o + j], R); if (k % 64 === 0) yield; }
    // (what has no single molecule, a mixture or a protein: one of these clumps)
    const Q = rnd(5), clay = FX.lin('#b3a184'); for (let k = 0; k < clumps; k++) { const n = 16 + Math.floor(12 * Q()), P = []; for (let j = 0; j < n; j++) { const a = Q() * 6.2832, h = 2 * Q() - 1, r = 4.4 * Math.cbrt(Q()), s = Math.sqrt(1 - h * h); P.push([r * s * Math.cos(a), r * s * Math.sin(a) * .8, r * h]); } const t = .7 + .5 * Q(); yield* draw(M.M + k, n, (j, c) => P[j][c], () => 16, 5, clay.map(v => v * t)); }
    out.px = px;
    // ---- where each stands: in the dust, on the shelves
    const cloud = new Float32Array(4 * N), shelf = new Float32Array(4 * N), net = new Float32Array(4 * N), cell = new Uint16Array(2 * N), fam = new Uint8Array(4 * N), aux = new Uint8Array(4 * N), tone = new Uint8Array(4 * N), R = rnd(77), sq = c => FX.lin(c).map(v => Math.round(255 * Math.sqrt(v)));
    const FC = EXPO.fams.map(f => sq(f.col)), GC = EXPO.groups.map(g => sq(g.col)), grey = sq('#7d8088'), sorted = Array.from({ length: N }, (_, i) => i).sort((a, b) => { const na = M.at[a] < 0 ? 999 : M.n[M.at[a]], nb = M.at[b] < 0 ? 999 : M.n[M.at[b]]; return na - nb || a - b; }), by = H.ORDER.map(() => []); for (const i of sorted) by[H.ORDER.indexOf(S.fam[i])].push(i);
    const cols = by.map(L => Math.max(3, Math.ceil(L.length / H.ROWS))), gap = .022, wide = cols.reduce((a, b) => a + b) * H.CW + gap * (cols.length + 1), bays = []; let s = -wide / 2;
    by.forEach((L, k) => { const a = s + gap, w = cols[k] * H.CW; bays.push([a / H.R, (a + w) / H.R, H.ORDER[k], L.length]); L.forEach((i, j) => { const row = Math.floor(j / cols[k]), c = j % cols[k], f = (a + (c + .5) * H.CW) / H.R; shelf[4 * i] = H.R * Math.sin(f); shelf[4 * i + 1] = H.Y0 - (row + .5) * H.RH; shelf[4 * i + 2] = .12 - H.R * Math.cos(f); shelf[4 * i + 3] = Math.min(1, .55 * (.5 + a / wide) + .30 * row / H.ROWS + .15 * R()); }); s = a + w; });
    const clear = Object.values(EXPO.join.three).filter(v => v.r);
    for (let i = 0; i < N; i++) {
      // dust: thicker towards the middle, none before the three we know
      let x, y, z; for (let k = 0; k < 40; k++) { const a = R() * 6.2832, h = 2 * R() - 1, r = Math.pow(R(), .42), q = Math.sqrt(1 - h * h); x = 1.12 * r * q * Math.cos(a); z = .95 * r * q * Math.sin(a); y = .80 * r * h; if (z < .55 && clear.every(c => Math.hypot(x - c.at[0], y - c.at[1]) > 1.25 * c.r || z < c.at[2] - c.r)) break; }
      const k = M.at[i], n = k < 0 ? 24 : M.n[k], r = .0050 + .0036 * Math.min(1.25, Math.pow((k < 0 ? 5 : M.r[k]) / 6, .8)); cloud.set([x, y, z, r], 4 * i); if (i < NN) { const p = S.at(i); net.set([p[0] * .98, p[1] * .98, p[2] * .98, S.comm[i]], 4 * i); } else net.set([0, 0, 0, 254], 4 * i);
      const c = k < 0 ? M.M + i % clumps : k; cell[2 * i] = c % W; cell[2 * i + 1] = Math.floor(c / W); fam.set([...FC[S.fam[i]], 0], 4 * i); aux.set([255, R() * 255, R() * 255, R() * 255], 4 * i); tone.set([...(S.comm[i] < 20 ? GC[S.comm[i]] : grey), 0], 4 * i); if (i % 512 === 0) yield;
    }
    for (const i of EXPO.clot.members) tone[4 * i + 3] = 255;
    Object.assign(out, { cloud, shelf, net, cell, fam, aux, tone, bays });
    // ---- the threads drawn: each substance's strongest first, then more of the strongest, till there are enough
    const L = S.links, m = L.length / 2, use = new Uint8Array(m), have = new Uint8Array(N); let n = 0; for (let k = 0; k < m && n < H.THREADS; k++) { const a = L[2 * k], b = L[2 * k + 1]; if (have[a] < 2 || have[b] < 2) { use[k] = 1; n++; have[a]++; have[b]++; } }
    { const w = rnd(9); for (let k = 0; k < m && n < H.THREADS; k++) if (!use[k] && w() < .5) { use[k] = 1; n++; } } yield;
    const A = new Float32Array(4 * n), B = new Float32Array(4 * n), sa = new Float32Array(4 * n), sb = new Float32Array(4 * n), lc = new Uint8Array(4 * n), la = new Uint8Array(4 * n), lt = new Uint8Array(4 * n), gold = sq('#e9b765'), E = rnd(31); let j = 0;
    const deal = Array.from({ length: m }, (_, k) => k).filter(k => use[k]).map(k => [E(), k]).sort((p, q) => p[0] - q[0]);   // (dealt out by lot, so that the first few thousand are a fair share of all)
    for (const [, k] of deal) { const a = L[2 * k], b = L[2 * k + 1], one = S.comm[a] === S.comm[b]; for (let c = 0; c < 3; c++) { A[4 * j + c] = net[4 * a + c]; B[4 * j + c] = net[4 * b + c]; sa[4 * j + c] = shelf[4 * a + c]; sb[4 * j + c] = shelf[4 * b + c]; } sa[4 * j + 3] = shelf[4 * a + 3]; sb[4 * j + 3] = shelf[4 * b + 3]; A[4 * j + 3] = B[4 * j + 3] = one ? .00075 : .0006; const far = Math.hypot(A[4 * j] - B[4 * j], A[4 * j + 1] - B[4 * j + 1], A[4 * j + 2] - B[4 * j + 2]);
      lc.set([...gold, Math.round(255 * (one ? .85 : .45) * Math.min(1, .16 / Math.max(.05, far) + .12))], 4 * j); la.set([0, 255, E() * 255, one ? S.comm[a] : 255], 4 * j); lt.set([...(one && S.comm[a] < 20 ? GC[S.comm[a]] : grey), S.fam[a] === S.fam[b] ? 255 : 0], 4 * j); j++; }
    Object.assign(out, { A, B, sa, sb, lc, la, lt }); yield;
    // ---- the shelves near the molecule from the toast: their molecules atom by atom
    const bp = [shelf[4 * ids.bap], shelf[4 * ids.bap + 1], shelf[4 * ids.bap + 2]], nearby = []; for (let i = 0; i < N; i++) { const d = Math.hypot(shelf[4 * i] - bp[0], 1.25 * (shelf[4 * i + 1] - bp[1]), shelf[4 * i + 2] - bp[2]); if (d < .30) nearby.push([d, i]); } nearby.sort((p, q) => p[0] - q[0]);
    const at = [], ac = [], close = new Uint8Array(N); let atoms = 0; for (const [, i] of nearby) { const k = M.at[i], n1 = k < 0 ? 0 : M.n[k]; if (!n1 || i === ids.bap) continue; if (atoms + n1 > 11000) break; const o = M.off[k], R1 = M.r[k], sc = .0079 / Math.max(5.2, R1 + .8), f = Math.atan2(shelf[4 * i], .12 - shelf[4 * i + 2]), cf = Math.cos(f), sf = Math.sin(f), base = shelf[4 * i + 1] - .5 * H.RH + .0022; let low = 1e9; for (let q = 0; q < n1; q++) low = Math.min(low, M.x[M.all + o + q] / 127 * R1); close[i] = 1; const fc = FX.lin(EXPO.fams[S.fam[i]].col);
      for (let q = 0; q < n1; q++) { const x = M.x[o + q] / 127 * R1 * sc, y = (M.x[M.all + o + q] / 127 * R1 - low + .8) * sc, z = (M.x[2 * M.all + o + q] / 127 * R1) * sc, zz = M.z[o + q], c = MOL.colour(zz, FX.lin('#cfc6b4')); at.push(shelf[4 * i] + x * cf - z * sf * -1 * -1, base + y, shelf[4 * i + 2] + x * sf + z * cf + .001, .74 * MOL.size(zz) * sc); ac.push(...c.map((v, e) => Math.round(255 * Math.sqrt(.75 * v + .25 * fc[e]))), 0); } atoms += n1; }
    for (let i = 0; i < N; i++) if (close[i]) aux[4 * i] = 0; out.near = Float32Array.from(at); out.nearCol = Uint8Array.from(ac); out.bap = bp;
    return out;
  },
  prep(ms) { const H = HALL; if (!MODELS.prep('subs mols heroes')) return false; if (H.done) return !H.tex || !MODELS.send || true; H.job = H.job || MODELS.away('hall/all', function* () { return yield* HALL.make(); })(); const end = performance.now() + Math.min(12, ms || 12); do { const r = H.job.next(); if (r.done) { H.done = r.value; H.job = null; return true; } if (r.value) return false; } while (performance.now() < end); return false; },
};
SETS.hall = K => {
  const set = K.newSet('hall'), A = STAND(K, set), H = HALL, D = H.done, S = EXPO.subs(), J = EXPO.join, ids = EXPO.ids, N = S.N, C = EXPO.colours, st = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, mix = (a, b, x) => a + (b - a) * x, V4 = (...a) => ({ value: new THREE.Vector4(...a) });
  FX.of(set).gain(1, 1, 1, 1);
  // uHall: how far onto the shelves, how far into the network, how much of the dust is there, how much the groups' colours; uMore: the light of the three groups, how much the rest is dimmed for the twenty-one; uTell: the close view, the threads' light, -, -
  const uHall = V4(0, 0, 0, 0), uMore = V4(0, 0, 0, 0), uTell = V4(0, 0, 0, 0), G3 = [2, 8, 15];
  const WAYS = `
uniform vec4 uHall, uMore, uTell;
float hEase(float x) { x = clamp(x, 0.0, 1.0); return x * x * x * (x * (x * 6.0 - 15.0) + 10.0); }
float hShelf(float d) { return hEase(uHall.x * 1.7 - d * 0.7); }
float hNet(float d) { return hEase(uHall.y * 1.6 - d * 0.6); }
float hLit(float g) { float w = abs(g - ${G3[0]}.0) < 0.5 ? uMore.x : abs(g - ${G3[1]}.0) < 0.5 ? uMore.y : abs(g - ${G3[2]}.0) < 0.5 ? uMore.z : 0.0, any = max(uMore.x, max(uMore.y, uMore.z)); return mix(1.0, 0.22 + 1.25 * w, any); }`;
  // ---- the molecules, each a small picture
  const tex = new THREE.DataTexture(D.px, 2048, 2048, THREE.RGBAFormat, THREE.UnsignedByteType); tex.minFilter = THREE.LinearMipmapLinearFilter; tex.magFilter = THREE.LinearFilter; tex.generateMipmaps = true; tex.needsUpdate = true; tex.name = 'hall molecules';
  const dust = FX.beads(set, N, { minPx: .9, order: 2, uniforms: { uHall, uMore, uTell, uPic: { value: tex } }, head: `#ifdef attribute
attribute vec4 iShelf, iNet, iTone; attribute vec2 iCell;
${WAYS}
#endif
varying vec4 vUv4; flat varying vec3 vTint;`, fhead: 'uniform sampler2D uPic;', move: `
  { float sh = hShelf(iShelf.w), ne = hNet(iShelf.w), h1 = iAux.y, h2 = iAux.z, h3 = iAux.w; vec3 fl = 0.022 * vec3(sin(uT * (0.21 + 0.2 * h1) + 40.0 * h2), sin(uT * (0.17 + 0.2 * h2) + 40.0 * h3) - 0.3, sin(uT * (0.19 + 0.2 * h3) + 40.0 * h1)), Q = iShelf.xyz, D = P + fl, G = iNet.xyz + 0.10 * fl;
    float beam = dot(D.xy, vec2(0.70, 0.71)) + 0.25 * D.z; beam = 0.20 + 1.55 * exp(-beam * beam * 9.0) + 0.30 * exp(-pow(beam - 0.62, 2.0) * 30.0);
    float up = sh * (1.0 - sh); P = mix(D, Q, sh) + vec3(0.0, 0.55, 0.35) * up * (0.5 + h1); P.z += 0.006 * sh; up = ne * (1.0 - ne); P = mix(P, G, ne) + vec3(0.5 * (h1 - 0.5), 0.35 * (h2 - 0.2), 1.0 * h3) * up;
    float born = smoothstep(0.0, 0.25, uHall.z * 1.3 - length(iPos.xyz) * 0.75 - 0.28 * h1); r *= born * mix(1.15, 1.0, sh) * mix(1.0, 1.35, ne); if (iNet.w > 253.5) r *= 1.0 - ne; r *= 1.0 - uTell.x * (1.0 - iAux.x);
    float lit = mix(beam, 1.0, max(sh, ne)); vec3 tone = iTone.rgb * iTone.rgb; float g = iNet.w, w = hLit(g), clot = iTone.a; w *= mix(1.0, mix(0.13, 1.6, clot), uMore.w); r *= 1.0 + 0.7 * clot * uMore.w;
    vec3 own = mix(vec3(1.0), col * 1.9 + 0.10, clamp(sh * 1.2, 0.0, 1.0)); own = mix(own, tone * 1.9 + 0.08, uHall.w); vTint = own * lit * w * 1.15;
    float tw = (h1 - 0.5) * 1.5 * (1.0 - sh * (1.0 - ne)) + 0.25 * sin(uT * (0.2 + 0.3 * h2) + 30.0 * h3) * (1.0 - sh * (1.0 - ne)); vUv4 = vec4(iCell, cos(tw), sin(tw)); shade = 1.0; }`,
    body: `{ vec2 u = vec2(vQ.x * vUv4.z + vQ.y * vUv4.w, vQ.y * vUv4.z - vQ.x * vUv4.w); vec4 tx = texture2D(uPic, (vUv4.xy + 0.5 + vec2(u.x, -u.y) * ${(.5 * (H.CELL - 2) / H.CELL).toFixed(4)}) * ${(H.CELL / 2048).toFixed(6)}); a = clamp((tx.a - 0.42) * max(1.0, vPxr * 0.28) + 0.5, 0.0, 1.0); if (a < 0.03) discard; vec3 c = tx.rgb * tx.rgb * vTint; gl_FragColor = uAR > 0.5 ? vec4(fxFin(c), vOn * a) : vec4(fxFin(mix(vBk, c, vOn)), a); return; }` });
  dust.name = 'molecules'; dust.at.iPos.set(D.cloud); dust.at.iCol.set(D.fam); dust.at.iAux.set(D.aux);
  const more = (e, name, size, arr, norm) => e.geometry.setAttribute(name, new THREE.InstancedBufferAttribute(arr, size, !!norm)); more(dust, 'iShelf', 4, D.shelf); more(dust, 'iNet', 4, D.net); more(dust, 'iTone', 4, D.tone, true); more(dust, 'iCell', 2, D.cell); set.group.add(dust);
  // ---- the threads between them
  const nl = D.A.length / 4, L = FX.links(set, nl, { own: { iA: D.A, iB: D.B, iCol: D.lc, iAux: D.la }, light: 1, minPx: .75, hot: .10, uniforms: { uHall, uMore, uTell }, head: `#ifdef attribute
attribute vec4 iSa, iSb, iTone;
${WAYS}
#endif`, move: `
  { float na = hNet(iSa.w), nb = hNet(iSb.w), n = min(na, nb), ch = iAux.z; A.xyz = mix(iSa.xyz + vec3(0.0, 0.0, 0.01), A.xyz, na); B.xyz = mix(iSb.xyz + vec3(0.0, 0.0, 0.01), B.xyz, nb); Ta = B.xyz - A.xyz; Tb = Ta;
    float on = smoothstep(0.0, 0.12, uTell.y * 1.1 - ch), l = length(Ta), g = iAux.w * 255.0; light = mix(ch < 0.30 ? 0.30 * min(1.0, 0.25 / max(l, 0.02)) : 0.0, light, smoothstep(0.25, 1.0, n)) * on; vec3 tone = iTone.rgb * iTone.rgb; col = mix(col, tone * 1.15 + 0.04, uHall.w * 0.9); light *= mix(1.0, hLit(g) * 0.8, step(0.001, uMore.x + uMore.y + uMore.z)) * (1.0 - 0.85 * uMore.w); }` });
  L.name = 'threads'; more(L, 'iSa', 4, D.sa); more(L, 'iSb', 4, D.sb); more(L, 'iTone', 4, D.lt, true); set.group.add(L);
  // ---- the shelves: boards that follow the bow, a thin brass edge on each, cheeks between the bays, a back wall
  const cab = (() => {
    const P = [], Q = [], CO = [], MA = [], RW = [], I = [], wood = FX.lin('#4b2e1b'), dark = FX.lin('#2a190f'), brass = FX.lin('#b88a45'), zc = .12, pt = (f, r, y) => [r * Math.sin(f), y, zc - r * Math.cos(f)], top = H.Y0, low = H.Y0 - H.ROWS * H.RH, back_ = H.R + .016, lip = H.R - .0125;
    const quad = (a, b, c, d, n, col, ma, row) => { const o = P.length / 3; for (const p of [a, b, c, d]) { P.push(...p); RW.push(row); } for (const m of Array.isArray(n[0]) ? n : [n, n, n, n]) Q.push(...m); for (let k = 0; k < 4; k++) { CO.push(...col); MA.push(...ma[k % ma.length]); } I.push(o, o + 1, o + 2, o, o + 2, o + 3); };
    for (const [a, b] of D.bays) { const seg = Math.max(1, Math.round((b - a) / .10)); for (let s = 0; s < seg; s++) { const f0 = a + (b - a) * s / seg, f1 = a + (b - a) * (s + 1) / seg, inw = f => [-Math.sin(f), 0, Math.cos(f)], n4 = [inw(f0), inw(f1), inw(f1), inw(f0)];
      quad(pt(f0, back_, low), pt(f1, back_, low), pt(f1, back_, top), pt(f0, back_, top), n4, dark, [[.75, 0, .42, .25]], .5);
      for (let r = 0; r <= H.ROWS; r++) { const y = H.Y0 - r * H.RH, th = r % 11 === 0 ? .0030 : .0015, row = r / H.ROWS; quad(pt(f0, lip, y - th), pt(f1, lip, y - th), pt(f1, lip, y), pt(f0, lip, y), n4, brass, [[.34, .85, 1, .95]], row); if (y < .62) quad(pt(f0, lip, y), pt(f1, lip, y), pt(f1, back_, y), pt(f0, back_, y), [0, 1, 0], wood, [[.6, 0, .95, .8], [.6, 0, .95, .8], [.6, 0, .4, .1], [.6, 0, .4, .1]], row); else quad(pt(f0, back_, y - th), pt(f1, back_, y - th), pt(f1, lip, y - th), pt(f0, lip, y - th), [0, -1, 0], wood, [[.6, 0, .4, .1], [.6, 0, .4, .1], [.6, 0, .8, .3], [.6, 0, .8, .3]], row); } } }
    // the cheeks, and a plinth and a cornice round it all
    const ends = [D.bays[0][0] - .022 / H.R, ...D.bays.map(b => b[1])], e2 = .022 / H.R, in_ = f => [-Math.sin(f), 0, Math.cos(f)], sd = f => [Math.cos(f), 0, Math.sin(f)];
    for (const f of ends) { const a = f + .0015, b = f + e2 - .0015, r0 = lip - .006; quad(pt(a, r0, low), pt(b, r0, low), pt(b, r0, top), pt(a, r0, top), in_(f), wood, [[.42, 0, 1, .95]], .5); for (const [g, s] of [[a, -1], [b, 1]]) quad(pt(g, r0, low), pt(g, back_, low), pt(g, back_, top), pt(g, r0, top), sd(g).map(v => v * s), wood, [[.5, 0, .9, .7], [.5, 0, .4, .1], [.5, 0, .4, .1], [.5, 0, .9, .7]], .5); }
    const f0 = ends[0], f1 = ends[ends.length - 1] + e2, n = 40, prof = [[lip - .02, 0], [lip - .034, .012], [lip - .034, .022], [lip - .018, .04], [back_ + .01, .044]]; for (const [y, s] of [[top + .002, 1], [low - .002, -1]]) for (let k = 0; k < n; k++) for (let j = 0; j < prof.length - 1; j++) { const a = f0 + (f1 - f0) * k / n, b = f0 + (f1 - f0) * (k + 1) / n, [r0, h0] = prof[j], [r1, h1] = prof[j + 1], nx = h1 - h0, ny = r1 - r0, l = Math.hypot(nx, ny) || 1, nn = f => [-Math.sin(f) * nx / l, s * ny / l, Math.cos(f) * nx / l]; const q = [pt(a, r0, y + s * h0), pt(b, r0, y + s * h0), pt(b, r1, y + s * h1), pt(a, r1, y + s * h1)], n4 = [nn(a), nn(b), nn(b), nn(a)]; if (s < 0) { q.reverse(); n4.reverse(); } quad(...q, n4, wood, [[.4, 0, 1, 1]], s > 0 ? 0 : 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(Q, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(CO, 3)); g.setAttribute('aMat', new THREE.Float32BufferAttribute(MA, 4)); g.setAttribute('aRow', new THREE.Float32BufferAttribute(RW, 1)); g.setIndex(I);
    const uCab = V4(0, 0, 0, 0), m = new THREE.Mesh(g, FX.solid(set, { geo: g, rough: .5, side: THREE.DoubleSide, grain: { tile: 1, scale: 1.3, bump: .12, col: .30, rough: .25 }, uniforms: { uCab }, head: '#ifdef attribute\nattribute float aRow;\nuniform vec4 uCab;\n#endif', move: '{ float g = clamp(uCab.x * 1.8 - 0.8 * aRow, 0.0, 1.0), e = g * g * (3.0 - 2.0 * g), f = atan(p.x, 0.12 - p.z); float r = length(vec2(p.x, 0.12 - p.z)), r2 = mix(0.998, r, e); p.x = r2 * sin(f); p.z = 0.12 - r2 * cos(f); p.y -= 0.10 * (1.0 - e) * (1.0 - e); on *= e; }' })); m.name = 'shelves'; m.frustumCulled = false; set.group.add(m); m.uCab = uCab; return m;
  })();
  // ---- the close shelves' molecules, atom by atom
  const nn = D.near.length / 4, near = FX.beads(set, nn, { rough: .38, coat: .35, minPx: .4, order: 3 }); near.name = 'atoms'; near.at.iPos.set(D.near); near.at.iCol.set(D.nearCol); set.group.add(near);
  // ---- the ones we follow: the three from the table, the two strangers, the four from the blood's group
  const he = (n, o) => MOL.hero(K, set, n, o), three = ['limonene', 'bap', 'caffeine'].map(n => [he(n), J.three[n], ids[n]]), two = ['des', 'zea'].map(n => [he(n), J.pair[n], ids[n]]), F4 = EXPO.clot, four = [['heparin5', 'heparin', S.label.indexOf('calcium heparin')], ['ee', 'ee', S.label.indexOf('Contraceptives, Oral, Combined')], ['dye', 'dye', ids.dye], ['clobazam', 'clobazam', ids.clobazam]].map(([n, k, i]) => [he(n), J.four[k], i]);
  const tie = A.links(1, { light: 1.2, hot: .35, minPx: 1 }), lamp = A.glow(3, { light: 1, fall: 5 }), sh = i => [D.shelf[4 * i], D.shelf[4 * i + 1], D.shelf[4 * i + 2]], ne = i => [D.net[4 * i], D.net[4 * i + 1], D.net[4 * i + 2]], cl = i => [D.cloud[4 * i], D.cloud[4 * i + 1], D.cloud[4 * i + 2]];
  const cen = g => { const p = [0, 0, 0]; let n = 0; for (let i = 0; i < S.NN; i++) if (S.comm[i] === g) { const q = ne(i); for (let c = 0; c < 3; c++) p[c] += q[c]; n++; } return p.map(v => v / n); }, mid = G3.map(cen), ck = (() => { const p = [0, 0, 0]; for (const i of F4.members) ne(i).forEach((v, c) => { p[c] += v / F4.members.length; }); return p; })(), now = { sh: 0, ne: 0 }, bp = D.bap, bf = Math.atan2(bp[0], .12 - bp[2]) * 57.2958, _a = [0, 0, 0], _b = [0, 0, 0];
  const go = (h, a, b, e, r0, r1, on) => h.put(mix(a[0], b[0], e), mix(a[1], b[1], e) + .12 * e * (1 - e), mix(a[2], b[2], e) + .3 * e * (1 - e), mix(r0, r1, e), on);
  return Object.assign(set, {
    params: { hall_in: 0, hall_shelf: 0, hall_close: 0, hall_bap: 0, hall_pair: 0, hall_links: 0, hall_net: 0, hall_comm: 0, hall_g0: 0, hall_g1: 0, hall_g2: 0, hall_clot: 0, hall_four: 0 },
    mood: { top: '#15130f', low: '#0a0908', pool: '#3d372f', size: .95, up: .1 },
    update(Q, t) {
      uHall.value.set(Q.hall_shelf, Q.hall_net, Q.hall_in, Q.hall_comm); uMore.value.set(Q.hall_g0, Q.hall_g1, Q.hall_g2, st(0, 1, Q.hall_clot)); uTell.value.set(Q.hall_close > .5 ? 1 : 0, Q.hall_links, 0, 0); now.sh = Q.hall_shelf; now.ne = Q.hall_net;
      const c = Q.hall_shelf * (1 - st(.0, .75, Q.hall_net)); cab.visible = c > .02 && Q.hall_net < .75; cab.uCab.value.x = Q.hall_net > 0 ? 1 - st(.05, .75, Q.hall_net) : st(0, .62, Q.hall_shelf); near.visible = Q.hall_close > .5 && Q.hall_net < .01; near.children[0] && (near.children[0].visible = near.visible);
      L.visible = Q.hall_links > .001; L.geometry.instanceCount = Q.hall_net < .02 ? Math.ceil(nl * .45) : nl;
      // the three from the table go in among the rest; the one from the toast comes out again
      const e3 = st(.05, .55, Q.hall_in), gone = 1 - st(.55, .8, Q.hall_in), back = st(0, 1, Q.hall_bap); three.forEach(([h, j, i], k) => { const mine = k === 1 && back > 0; if (mine) { go(h, bp, J.bap.at, back, .012, J.bap.r, Math.min(1, back * 12)); h.tumble(t, 1); } else { go(h, j.at, cl(i), e3, j.r, .012, Q.hall_shelf > .001 ? 0 : gone); h.tumble(t); } });
      const w = st(0, 1, Q.hall_pair), wt = st(.55, 1, Q.hall_pair); two.forEach(([h, j, i]) => { go(h, sh(i), j.at, w, .012, j.r, Math.min(1, 10 * w)); h.tumble(t); }); tie.visible = w > .001; if (tie.visible) { const a = two[0][0].mesh.position, b = two[1][0].mesh.position; _a[0] = a.x; _a[1] = a.y; _a[2] = a.z; _b[0] = b.x; _b[1] = b.y; _b[2] = b.z; tie.put(0, _a, _b, mix(.0008, .004, w), C.thread, .6 + .4 * w); tie.sent(); }
      const f = st(0, 1, Q.hall_four); four.forEach(([h, j, i], k) => { const e = st(.12 * k, .64 + .12 * k, Q.hall_four); go(h, ne(i), j.at, e, .012, j.r, Math.min(1, 10 * e)); h.tumble(t); });
      lamp.visible = back > .001; if (lamp.visible) { const m = three[1][0].mesh.position; lamp.put(0, m.x, m.y, m.z, .5 * back, C.bap, .22 * back); lamp.sent(); }
    },
    anchors: { core: () => [0, 0, 0], bap: () => J.bap.at, g0: () => [mid[0][0], mid[0][1] + .12, mid[0][2]], g1: () => [mid[1][0], mid[1][1] + .12, mid[1][2]], g2: () => [mid[2][0], mid[2][1] + .12, mid[2][2]], clot: () => ck, heparin: () => [J.four.heparin.at[0], J.four.heparin.at[1] + .22, .2], ee: () => [J.four.ee.at[0], J.four.ee.at[1] + .17, .2], dye: () => [J.four.dye.at[0], J.four.dye.at[1] + .18, .2], clobazam: () => [J.four.clobazam.at[0], J.four.clobazam.at[1] + .16, .2] },
    labels: [],
    cam: { default: [0, 8, 2.95, 0, 0, 0], three: J.three.view, cloud: [10, 8, 2.35, 0, 0, 0], wall: [0, 7, 2.75, 0, 0, 0], close: [-bf + 9, 5, .50, bp[0] * .995, bp[1], bp[2]], bap: J.bap.view, pair: J.pair.view, net: [-8, 10, 2.75, 0, 0, 0], groups: [6, 12, 2.6, 0, 0, 0], clot: [20, 10, 1.3, ...ck], four: J.four.view },
    controls: [],
    api: { D, near },
  });
};
SETS.hall.prep = ms => HALL.prep(ms);
SETS.hall.heavy = true;
