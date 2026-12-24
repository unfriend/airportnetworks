// The hall: every substance as the molecule it is. First as dust in the light of the morning, then on the chemist's shelves (twelve bays, a family each), then where the threads between them pull them
// (the authors' own layout), and the groups there. Far off a molecule is one small picture, drawn at the load from its atoms (HALL.make, off the page's thread); in the close view of the shelves it is its
// atoms themselves. notes/hall.md says what is data and what is drawing.
const HALL = {
  ROWS: 60, CW: .0170, RH: .0212, R: .98, Y0: .745, CELL: 22, WIDE: 93, ORDER: [9, 5, 4, 0, 2, 1, 3, 6, 7, 8, 10, 11], THREADS: 13000, done: null, job: null,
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
    // (the authors' colours, but for the three groups the story lights: two of theirs are greys)
    const SPOKEN = { 2: '#ffa63d', 8: '#ff6488', 15: '#52e0cf' };
    const FC = EXPO.fams.map(f => sq(f.col)), GC = EXPO.groups.map((g, i) => sq(SPOKEN[i] || g.col)), grey = sq('#7d8088'), sorted = Array.from({ length: N }, (_, i) => i).sort((a, b) => { const na = M.at[a] < 0 ? 999 : M.n[M.at[a]], nb = M.at[b] < 0 ? 999 : M.n[M.at[b]]; return na - nb || a - b; }), by = H.ORDER.map(() => []); for (const i of sorted) by[H.ORDER.indexOf(S.fam[i])].push(i);
    const cols = by.map(L => Math.max(3, Math.ceil(L.length / H.ROWS))), gap = .022, wide = cols.reduce((a, b) => a + b) * H.CW + gap * (cols.length + 1), bays = []; let s = -wide / 2;
    by.forEach((L, k) => { const a = s + gap, w = cols[k] * H.CW; bays.push([a / H.R, (a + w) / H.R, H.ORDER[k], L.length]); L.forEach((i, j) => { const row = Math.floor(j / cols[k]), c = j % cols[k], f = (a + (c + .5) * H.CW) / H.R; shelf[4 * i] = H.R * Math.sin(f); shelf[4 * i + 1] = H.Y0 - (row + .5) * H.RH; shelf[4 * i + 2] = .12 - H.R * Math.cos(f); shelf[4 * i + 3] = Math.min(1, .55 * (.5 + a / wide) + .30 * row / H.ROWS + .15 * R()); }); s = a + w; });
    const clear = Object.values(EXPO.join.three).filter(v => v.r);
    for (let i = 0; i < N; i++) {
      // dust: thicker towards the middle, none before the three we know
      let x, y, z; for (let k = 0; k < 40; k++) { const a = R() * 6.2832, h = 2 * R() - 1, r = Math.pow(R(), .42) * (.80 + .28 * R()), q = Math.sqrt(1 - h * h); x = 1.12 * r * q * Math.cos(a); z = .95 * r * q * Math.sin(a); y = .80 * r * h; if (z < .55 && clear.every(c => Math.hypot(x - c.at[0], y - c.at[1]) > 1.25 * c.r || z < c.at[2] - c.r)) break; }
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
    const at = [], ac = [], am = [], hot = FX.lin(EXPO.colours.bap), clayC = FX.lin('#cfc6b4'), close = new Uint8Array(N); let atoms = 0; for (const [, i] of nearby) { const k = M.at[i], n1 = k < 0 ? 0 : M.n[k]; if (!n1) continue; if (atoms + n1 > 11000) break; const o = M.off[k], R1 = M.r[k], sc = .0079 / Math.max(5.2, R1 + .8), f = Math.atan2(shelf[4 * i], .12 - shelf[4 * i + 2]), cf = Math.cos(f), sf = Math.sin(f), base = shelf[4 * i + 1] - .5 * H.RH + .0022; let low = 1e9; for (let q = 0; q < n1; q++) low = Math.min(low, M.x[M.all + o + q] / 127 * R1); close[i] = 1; const fc = FX.lin(EXPO.fams[S.fam[i]].col);
      for (let q = 0; q < n1; q++) { const x = M.x[o + q] / 127 * R1 * sc, y = (M.x[M.all + o + q] / 127 * R1 - low + .8) * sc, z = (M.x[2 * M.all + o + q] / 127 * R1) * sc, zz = M.z[o + q], c = MOL.colour(zz, i === ids.bap ? hot : clayC); at.push(shelf[4 * i] + x * cf - z * sf * -1 * -1, base + y, shelf[4 * i + 2] + x * sf + z * cf + .001, .74 * MOL.size(zz) * sc); ac.push(...c.map(v => Math.round(255 * Math.sqrt(v))), 0); am.push(255, ...fc.map(v => Math.round(255 * Math.sqrt(v)))); } atoms += n1; }
    for (let i = 0; i < N; i++) if (close[i]) aux[4 * i] = 0; out.near = Float32Array.from(at); out.nearCol = Uint8Array.from(ac); out.nearFam = Uint8Array.from(am); out.bap = bp;
    return out;
  },
  prep(ms) { const H = HALL; if (!MODELS.prep('subs mols heroes')) return false; if (H.done) return !H.tex || !MODELS.send || true; H.job = H.job || MODELS.away('hall/all', function* () { return yield* HALL.make(); })(); const end = performance.now() + Math.min(12, ms || 12); do { const r = H.job.next(); if (r.done) { H.done = r.value; H.job = null; return true; } if (r.value) return false; } while (performance.now() < end); return false; },
};
SETS.hall = K => {
  const set = K.newSet('hall'), A = STAND(K, set), H = HALL, D = H.done, S = EXPO.subs(), J = EXPO.join, ids = EXPO.ids, N = S.N, NN = S.NN, C = EXPO.colours, st = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, mix = (a, b, x) => a + (b - a) * x, V4 = (...a) => ({ value: new THREE.Vector4(...a) });
  FX.of(set).gain(1, 1, 1, 1);
  // uHall: how far onto the shelves, how far into the network, how much of the dust is there, how much the groups' colours; uMore: the light of the three groups, how much the rest is dimmed for the twenty-one; uTell: the close view, the threads' light, -, -
  const uHall = V4(0, 0, 0, 0), uMore = V4(0, 0, 0, 0), uTell = V4(0, 0, 0, 0), uPick = V4(-1, 0, 0, 0), G3 = [2, 8, 15];
  const WAYS = `
uniform vec4 uHall, uMore, uTell;
float hEase(float x) { x = clamp(x, 0.0, 1.0); return x * x * x * (x * (x * 6.0 - 15.0) + 10.0); }
float hShelf(float d) { return hEase(uHall.x * 1.7 - d * 0.7); }
float hNet(float d) { return hEase(uHall.y * 1.6 - d * 0.6); }
uniform vec4 uPick;
float hLit(float g) { float w = abs(g - ${G3[0]}.0) < 0.5 ? uMore.x : abs(g - ${G3[1]}.0) < 0.5 ? uMore.y : abs(g - ${G3[2]}.0) < 0.5 ? uMore.z : 0.0, any = max(uMore.x, max(uMore.y, uMore.z)); return mix(1.0, 0.13 + 1.05 * w, any) * mix(1.0, abs(g - uPick.x) < 0.5 ? 1.55 : 0.12, uPick.y) * (1.0 - 0.72 * uPick.z); }`;
  // ---- the molecules, each a small picture
  const tex = new THREE.DataTexture(D.px, 2048, 2048, THREE.RGBAFormat, THREE.UnsignedByteType); tex.minFilter = THREE.LinearMipmapLinearFilter; tex.magFilter = THREE.LinearFilter; tex.generateMipmaps = true; tex.needsUpdate = true; tex.name = 'hall molecules';
  const dust = FX.beads(set, N, { minPx: .9, order: 2, uniforms: { uHall, uMore, uTell, uPick, uPic: { value: tex } }, head: `#ifdef attribute
attribute vec4 iShelf, iNet, iTone; attribute vec2 iCell;
${WAYS}
#endif
varying vec4 vUv4; flat varying vec3 vTint;`, fhead: 'uniform sampler2D uPic;', move: `
  { float sh = hShelf(iShelf.w), ne = hNet(iShelf.w), h1 = iAux.y, h2 = iAux.z, h3 = iAux.w; vec3 fl = 0.022 * vec3(sin(uT * (0.21 + 0.2 * h1) + 40.0 * h2), sin(uT * (0.17 + 0.2 * h2) + 40.0 * h3) - 0.3, sin(uT * (0.19 + 0.2 * h3) + 40.0 * h1)), Q = iShelf.xyz, D = P + fl, G = iNet.xyz + 0.10 * fl;
    float beam = dot(D.xy, vec2(0.70, 0.71)) + 0.25 * D.z; beam = 0.20 + 1.55 * exp(-beam * beam * 9.0) + 0.30 * exp(-pow(beam - 0.62, 2.0) * 30.0);
    float up = sh * (1.0 - sh); P = mix(D, Q, sh) + vec3(0.0, 0.55, 0.35) * up * (0.5 + h1); P.z += 0.006 * sh; up = ne * (1.0 - ne); P = mix(P, G, ne) + vec3(0.5 * (h1 - 0.5), 0.35 * (h2 - 0.2), 1.0 * h3) * up;
    float born = smoothstep(0.0, 0.25, uHall.z * 1.3 - length(iPos.xyz) * 0.75 - 0.28 * h1); r *= born * mix(1.15, 1.0, sh) * mix(1.0, 1.35, ne); if (iNet.w > 253.5) r *= 1.0 - ne; r *= 1.0 - step(0.001, uTell.x) * (1.0 - iAux.x); r *= 1.0 + 1.15 * step(0.90, h2) * (1.0 - sh) * (1.0 - ne);
    float on = max(sh, ne), lit = mix(beam, 1.0, on); vec3 sunny = mix(mix(vec3(0.62, 0.80, 1.05), vec3(1.12, 0.95, 0.72), clamp(beam * 0.75 - 0.15, 0.0, 1.0)), vec3(1.0), on); vec3 tone = iTone.rgb * iTone.rgb; float g = iNet.w, w = hLit(g), clot = iTone.a; w *= mix(1.0, mix(0.16, 1.9, clot), uMore.w); r *= 1.0 + 1.1 * clot * uMore.w; tone = mix(tone, vec3(0.75, 0.12, 0.08), clot * uMore.w);
    vec3 own = mix(vec3(1.0), col * 1.9 + 0.10, clamp(sh * 1.2, 0.0, 1.0)); own = mix(own, mix(vec3(1.0), col * 1.9 + 0.10, 0.30), uTell.x); own = mix(own, tone * 1.9 + 0.08, uHall.w); { float off = smoothstep(0.05, 0.75, 1.0 - clamp(w, 0.0, 1.0)) * ne; own = mix(own, vec3(0.26, 0.42, 0.72), 0.97 * off); r *= 1.0 - 0.32 * off; w += 0.15 * off; }   // (what is not spoken of turns to slate in the night, not to a dirty version of its colour)
    vTint = own * sunny * (lit * w * 1.15);
    float tw = (h1 - 0.5) * 1.5 * (1.0 - sh * (1.0 - ne)) + 0.25 * sin(uT * (0.2 + 0.3 * h2) + 30.0 * h3) * (1.0 - sh * (1.0 - ne)); vUv4 = vec4(iCell, cos(tw), sin(tw)); shade = 1.0; }`,
    body: `{ vec2 u = vec2(vQ.x * vUv4.z + vQ.y * vUv4.w, vQ.y * vUv4.z - vQ.x * vUv4.w); vec4 tx = texture2D(uPic, (vUv4.xy + 0.5 + vec2(u.x, -u.y) * ${(.5 * (H.CELL - 2) / H.CELL).toFixed(4)}) * ${(H.CELL / 2048).toFixed(6)}); a = clamp((tx.a - 0.42) * max(1.0, vPxr * 0.28) + 0.5, 0.0, 1.0); if (a < 0.03) discard; vec3 c = tx.rgb * tx.rgb * vTint; gl_FragColor = uAR > 0.5 ? vec4(fxFin(c), vOn * a) : vec4(fxFin(mix(vBk, c, vOn)), a); return; }` });
  dust.name = 'molecules'; dust.at.iPos.set(D.cloud); dust.at.iCol.set(D.fam); dust.at.iAux.set(D.aux);
  const more = (e, name, size, arr, norm) => e.geometry.setAttribute(name, new THREE.InstancedBufferAttribute(arr, size, !!norm)); more(dust, 'iShelf', 4, D.shelf); more(dust, 'iNet', 4, D.net); more(dust, 'iTone', 4, D.tone, true); more(dust, 'iCell', 2, D.cell); set.group.add(dust);
  // ---- the threads between them
  const nl = D.A.length / 4, L = FX.links(set, nl, { own: { iA: D.A, iB: D.B, iCol: D.lc, iAux: D.la }, light: 1, minPx: .75, hot: .10, uniforms: { uHall, uMore, uTell, uPick }, head: `#ifdef attribute
attribute vec4 iSa, iSb, iTone;
${WAYS}
#endif`, move: `
  { float na = hNet(iSa.w), nb = hNet(iSb.w), n = min(na, nb), ch = iAux.z; A.xyz = mix(iSa.xyz + vec3(0.0, 0.0, 0.01), A.xyz, na); B.xyz = mix(iSb.xyz + vec3(0.0, 0.0, 0.01), B.xyz, nb); Ta = B.xyz - A.xyz; Tb = Ta;
    float on = smoothstep(0.0, 0.12, uTell.y * 1.1 - ch), l = length(Ta), g = iAux.w * 255.0; light = mix(ch < 0.30 ? 0.30 * min(1.0, 0.25 / max(l, 0.02)) : 0.0, light, smoothstep(0.25, 1.0, n)) * on; vec3 tone = iTone.rgb * iTone.rgb; col = mix(col, tone * 1.15 + 0.04, uHall.w * 0.9); light *= smoothstep(0.0, 0.085, l);   // (a knot of threads a hair long would burn white)
    { float q = g > 250.0 ? mix(1.0, 0.18, max(uMore.x, max(uMore.y, uMore.z))) * (1.0 - 0.88 * max(uPick.y, uPick.z)) : hLit(g); col = mix(vec3(0.20, 0.34, 0.62), col, smoothstep(0.15, 0.8, q * (1.0 - 0.85 * uMore.w))); light *= q * (1.0 - 0.80 * uMore.w); } }` });
  L.name = 'threads'; more(L, 'iSa', 4, D.sa); more(L, 'iSb', 4, D.sb); more(L, 'iTone', 4, D.lt, true); set.group.add(L);
  // ---- the cabinet: boards that follow the bow, a thin brass edge on each, cheeks between the bays, a cornice, a base of drawers with brass knobs, a ladder that rolls on a rail
  const cab = (() => {
    const P = [], Q = [], CO = [], MA = [], RW = [], I = [], wood = FX.lin('#6a4022'), dark = FX.lin('#3d2414'), pale = FX.lin('#7a4c29'), brass = FX.lin('#c0904a'), zc = .12, pt = (f, r, y) => [r * Math.sin(f), y, zc - r * Math.cos(f)], top = H.Y0, low = H.Y0 - H.ROWS * H.RH, back_ = H.R + .018, lip = H.R - .0125, W_ = [.55, 0], base = -.735;
    const quad = (a, b, c, d, n, col, ma, row) => { const o = P.length / 3; for (const p of [a, b, c, d]) { P.push(...p); RW.push(row); } for (const m of Array.isArray(n[0]) ? n : [n, n, n, n]) Q.push(...m); for (let k = 0; k < 4; k++) { CO.push(...col); MA.push(...ma[k % ma.length]); } I.push(o, o + 1, o + 2, o, o + 2, o + 3); };
    const inw = f => [-Math.sin(f), 0, Math.cos(f)], sd = f => [Math.cos(f), 0, Math.sin(f)], mixn = (a, b, x) => { const v = a.map((q, i) => q + (b[i] - q) * x), l = Math.hypot(...v); return v.map(q => q / l); };
    // how much of the window's light falls along the bow: more on the right wing, which faces it, less on the left; the cornice's shadow over the first shelves
    const sun = f => .62 + .38 * Math.max(-1, Math.min(1, f / 1.1)), capped = y => { const x = Math.max(0, Math.min(1, (top - y) / .075)); return .25 + .75 * x * x * (3 - 2 * x); };
    for (const [a, b] of D.bays) { const seg = Math.max(1, Math.round((b - a) / .10)); for (let s = 0; s < seg; s++) { const f0 = a + (b - a) * s / seg, f1 = a + (b - a) * (s + 1) / seg, n4 = [inw(f0), inw(f1), inw(f1), inw(f0)], l0 = sun(f0), l1 = sun(f1), e0 = s === 0 ? .72 : 1, e1 = s === seg - 1 ? .72 : 1;
      for (let r = 0; r <= H.ROWS; r++) { const y = H.Y0 - r * H.RH, big = r % 10 === 0, th = big ? .0030 : .0016, row = r / H.ROWS, c = capped(y);
        // the back of the compartment under this board: dark under it, light above the next board
        if (r < H.ROWS) quad(pt(f0, back_, y - H.RH), pt(f1, back_, y - H.RH), pt(f1, back_, y - th), pt(f0, back_, y - th), n4, dark, [[.6, 0, .78 * e0, .30 * c * l0], [.6, 0, .78 * e1, .30 * c * l1], [.6, 0, .22 * e1, 0], [.6, 0, .22 * e0, 0]], row);
        quad(pt(f0, lip, y - th), pt(f1, lip, y - th), pt(f1, lip, y), pt(f0, lip, y), n4, big ? brass : pale, big ? [[.36, .85, 1, c * l0], [.36, .85, 1, c * l1]] : [[.42, 0, .9, .8 * c * l0], [.42, 0, .9, .8 * c * l1], [.42, 0, 1, c * l1], [.42, 0, 1, c * l0]], row);
        if (y < .60) quad(pt(f0, lip, y), pt(f1, lip, y), pt(f1, back_, y), pt(f0, back_, y), [0, 1, 0], wood, [[...W_, .9, .95 * c * l0], [...W_, .9, .95 * c * l1], [...W_, .45, .05], [...W_, .45, .05]], row); else quad(pt(f0, back_, y - th), pt(f1, back_, y - th), pt(f1, lip, y - th), pt(f0, lip, y - th), [0, -1, 0], wood, [[...W_, .25, 0], [...W_, .25, 0], [...W_, .7, 0], [...W_, .7, 0]], row); } } }
    const e2 = .022 / H.R, ends = [D.bays[0][0] - e2, ...D.bays.map(b => b[1])], fa = ends[0], fz = ends[ends.length - 1] + e2;
    // the cheeks: rounded in front, a groove down the middle
    for (const f of ends) { const a = f + .0012, b = f + e2 - .0012, m = (a + b) / 2, r0 = lip - .009, r1 = lip - .004; for (let k = 0; k < 6; k++) { const y1 = top - (top - low) * k / 6, y0 = top - (top - low) * (k + 1) / 6, c1 = capped(y1), c0 = capped(y0), l = sun(f), row = (k + .5) / 6;
      const strip = (p, q, rp, rq, np, nq, op = 1) => quad(pt(p, rp, y0), pt(q, rq, y0), pt(q, rq, y1), pt(p, rp, y1), [np, nq, nq, np], wood, [[.40, 0, op, c0 * l], [.40, 0, op, c0 * l], [.40, 0, op, c1 * l], [.40, 0, op, c1 * l]], row), L = sd(f).map(v => -v), R = sd(f), F = inw(f), w = (b - a);
      strip(a, a + .22 * w, r1, r0, mixn(L, F, .25), F); strip(a + .22 * w, m - .06 * w, r0, r0, F, F); strip(m - .06 * w, m, r0, r0 + .003, mixn(F, R, .5), mixn(F, R, .5), .5); strip(m, m + .06 * w, r0 + .003, r0, mixn(F, L, .5), mixn(F, L, .5), .5); strip(m + .06 * w, b - .22 * w, r0, r0, F, F); strip(b - .22 * w, b, r0, r1, F, mixn(R, F, .25));
      quad(pt(a, r1, y0), pt(a, back_, y0), pt(a, back_, y1), pt(a, r1, y1), L, wood, [[.5, 0, .8, .1], [.5, 0, .3, 0], [.5, 0, .3, 0], [.5, 0, .8, .1]], row); quad(pt(b, r1, y0), pt(b, back_, y0), pt(b, back_, y1), pt(b, r1, y1), R, wood, [[.5, 0, .8, .9 * c0 * l], [.5, 0, .3, .1], [.5, 0, .3, .1], [.5, 0, .8, .9 * c1 * l]], row); } }
    // the cornice and the base: profiles drawn along the bow [how far out, how high, light]
    const n = 64, run = (prof, row, col) => { for (let k = 0; k < n; k++) for (let j = 0; j + 1 < prof.length; j++) { const a = fa - .004 + (fz - fa + .008) * k / n, b = fa - .004 + (fz - fa + .008) * (k + 1) / n, [x0, y0, o0] = prof[j], [x1, y1, o1] = prof[j + 1], nx = y1 - y0, ny = x1 - x0, l = Math.hypot(nx, ny) || 1, nn = f => [-Math.sin(f) * nx / l, -ny / l, Math.cos(f) * nx / l];
      quad(pt(a, lip - x0, y0), pt(b, lip - x0, y0), pt(b, lip - x1, y1), pt(a, lip - x1, y1), [nn(a), nn(b), nn(b), nn(a)], col || wood, [[.38, 0, o0, o0 * sun(a)], [.38, 0, o0, o0 * sun(b)], [.38, 0, o1, o1 * sun(b)], [.38, 0, o1, o1 * sun(a)]], row); } };
    run([[.004, top - .002, .5], [.016, top + .001, .4], [.016, top + .012, .9], [.020, top + .014, .5], [.024, top + .022, .7], [.032, top + .032, .85], [.042, top + .038, .9], [.044, top + .040, .5], [.050, top + .042, .8], [.050, top + .056, 1], [.046, top + .060, 1], [-.03, top + .066, 1]], 0);
    run([[-.03, base, .2], [.034, base, .4], [.034, base + .030, .9], [.028, base + .036, 1], [.024, base + .038, .7], [.020, base + .040, .8]], 1);
    run([[.020, low - .030, .5], [.030, low - .027, .7], [.034, low - .022, .95], [.034, low - .012, 1], [.028, low - .008, 1], [-.03, low - .006, .9]], .97);
    // drawers: two rows, a raised panel with a bevel and a round knob
    const y1 = low - .030, y0 = base + .040, rows = 2, dh = (y1 - y0) / rows; for (let k = 0; k < 32; k++) { const p = fa + (fz - fa) * k / 32, q = fa + (fz - fa) * (k + 1) / 32; quad(pt(p, lip - .002, y0), pt(q, lip - .002, y0), pt(q, lip - .002, y1), pt(p, lip - .002, y1), [inw(p), inw(q), inw(q), inw(p)], dark, [[.7, 0, .12, 0]], 1); }
    for (const [a, b] of D.bays) { const m = Math.max(1, Math.round((b - a) / .125)); for (let j = 0; j < m; j++) for (let r = 0; r < rows; r++) {
      const g = .004, u0 = a + (b - a) * j / m + g * .7, u1 = a + (b - a) * (j + 1) / m - g * .7, v0 = y0 + dh * r + g, v1 = y0 + dh * (r + 1) - g, ro = lip - .012, ri = lip - .019, bv = .009, L = .92 * sun((u0 + u1) / 2), seg = 3;
      for (let k = 0; k < seg; k++) { const p = u0 + (u1 - u0) * k / seg, q = u0 + (u1 - u0) * (k + 1) / seg, P0 = u0 + bv + (u1 - u0 - 2 * bv) * k / seg, P1 = u0 + bv + (u1 - u0 - 2 * bv) * (k + 1) / seg, F = f => inw(f), up = f => mixn(inw(f), [0, 1, 0], .42), dn = f => mixn(inw(f), [0, -1, 0], .42);
        quad(pt(p, ro, v0), pt(q, ro, v0), pt(P1, ri, v0 + bv), pt(P0, ri, v0 + bv), [dn(p), dn(q), dn(q), dn(p)], wood, [[.4, 0, .6, .35 * L]], 1); quad(pt(P0, ri, v1 - bv), pt(P1, ri, v1 - bv), pt(q, ro, v1), pt(p, ro, v1), [up(p), up(q), up(q), up(p)], wood, [[.36, 0, .95, L]], 1);
        quad(pt(P0, ri, v0 + bv), pt(P1, ri, v0 + bv), pt(P1, ri, v1 - bv), pt(P0, ri, v1 - bv), [F(P0), F(P1), F(P1), F(P0)], pale, [[.38, 0, .95, L]], 1); }
      const Lf = mixn(inw(u0), sd(u0).map(v => -v), .42), Rt = mixn(inw(u1), sd(u1), .42); quad(pt(u0, ro, v0), pt(u0 + bv, ri, v0 + bv), pt(u0 + bv, ri, v1 - bv), pt(u0, ro, v1), Lf, wood, [[.38, 0, .9, L]], 1); quad(pt(u1 - bv, ri, v0 + bv), pt(u1, ro, v0), pt(u1, ro, v1), pt(u1 - bv, ri, v1 - bv), Rt, wood, [[.4, 0, .7, .5 * L]], 1);
      ball(pt((u0 + u1) / 2, ri - .008, (v0 + v1) / 2), .0085, brass, [.28, .95, 1, L], 1); } }
    for (const f of ends) { const a = f + .0010, b = f + e2 - .0010, l = .9 * sun(f), r0 = lip - .026; quad(pt(a, r0, y0), pt(b, r0, y0), pt(b, r0, y1), pt(a, r0, y1), inw(f + e2 / 2), wood, [[.38, 0, .95, l]], 1); quad(pt(a, r0, y0), pt(a, lip, y0), pt(a, lip, y1), pt(a, r0, y1), sd(a).map(v => -v), wood, [[.45, 0, .8, .1]], 1); quad(pt(b, r0, y0), pt(b, lip, y0), pt(b, lip, y1), pt(b, r0, y1), sd(b), wood, [[.45, 0, .8, .8 * l]], 1); }
    function ball(c, r, col, ma, row) { const m = 7, w = 10; for (let i = 0; i < m; i++) for (let j = 0; j < w; j++) { const v = (i_, j_) => { const t = Math.PI * i_ / m, p = 2 * Math.PI * j_ / w; return [Math.sin(t) * Math.cos(p), Math.cos(t), Math.sin(t) * Math.sin(p)]; }, q = [v(i, j), v(i, j + 1), v(i + 1, j + 1), v(i + 1, j)]; quad(...q.map(d => c.map((x, e) => x + r * d[e])), q, col, [ma], row); } }
    function rod(a, b, r, col, ma, row, w = 10) { const d = b.map((v, i) => v - a[i]), l = Math.hypot(...d), z = d.map(v => v / l), x = mixn(Math.abs(z[1]) > .9 ? [1, 0, 0] : [0, 1, 0], z, 0), k = x.reduce((q, v, i) => q + v * z[i], 0), X = (v => { const m = Math.hypot(...v); return v.map(q => q / m); })(x.map((v, i) => v - k * z[i])), Y = [z[1] * X[2] - z[2] * X[1], z[2] * X[0] - z[0] * X[2], z[0] * X[1] - z[1] * X[0]]; for (let j = 0; j < w; j++) { const n_ = u => X.map((v, i) => v * Math.cos(u) + Y[i] * Math.sin(u)), u0 = 2 * Math.PI * j / w, u1 = 2 * Math.PI * (j + 1) / w, n0 = n_(u0), n1 = n_(u1); quad(a.map((v, i) => v + r * n0[i]), a.map((v, i) => v + r * n1[i]), b.map((v, i) => v + r * n1[i]), b.map((v, i) => v + r * n0[i]), [n0, n1, n1, n0], col, [ma], row); } }
    // the ladder leans on the left wing, on a brass rail
    { const yr = .690, rr = lip - .030, f = -.92, w = .072, up = [f - w, f + w].map(q => pt(q, rr - .006, yr + .05)), dn = [f - w * 1.32, f + w * 1.32].map(q => pt(q, rr - .30, base + .014)); for (let k = 0; k < 40; k++) { const p = fa + .02 + (fz - fa - .04) * k / 40, q = fa + .02 + (fz - fa - .04) * (k + 1) / 40; rod(pt(p, rr, yr), pt(q, rr, yr), .0042, brass, [.28, .95, 1, sun(p)], .3, 8); } for (const g of ends) rod(pt(g + e2 / 2, rr, yr), pt(g + e2 / 2, lip - .005, yr), .003, brass, [.3, .95, .9, .8], .3, 6);
      for (let j = 0; j < 2; j++) { rod(dn[j], up[j], .0085, pale, [.36, 0, 1, .85], .5, 10); ball(dn[j], .013, brass, [.3, .9, .9, .8], 1); ball(up[j], .010, brass, [.28, .95, 1, .8], .3); } const nr = 11; for (let k = 0; k < nr; k++) { const x = (k + .6) / nr, a = dn[0].map((v, i) => v + (up[0][i] - v) * x), b = dn[1].map((v, i) => v + (up[1][i] - v) * x); rod(a, b, .0055, pale, [.4, 0, 1, .85], .5, 8); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(Q, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(CO, 3)); g.setAttribute('aMat', new THREE.Float32BufferAttribute(MA, 4)); g.setAttribute('aRow', new THREE.Float32BufferAttribute(RW, 1)); g.setIndex(I);
    const uCab = V4(0, 0, 0, 0), m = new THREE.Mesh(g, FX.solid(set, { geo: g, rough: .5, side: THREE.DoubleSide, coat: .08, grain: { tile: 1, scale: 1.3, bump: .10, col: .42, rough: .25 }, uniforms: { uCab }, head: '#ifdef attribute\nattribute float aRow;\nuniform vec4 uCab; float cabG;\n#endif', move: '{ float g = clamp(uCab.x * 1.8 - 0.8 * (1.0 - aRow), 0.0, 1.0), e = g * g * (3.0 - 2.0 * g), f = atan(p.x, 0.12 - p.z); float r = length(vec2(p.x, 0.12 - p.z)), r2 = mix(1.04, r, e); p.x = r2 * sin(f); p.z = 0.12 - r2 * cos(f); p.y -= 0.16 * (1.0 - e) * (1.0 - e); cabG = smoothstep(0.0, 0.9, g) * (1.0 - smoothstep(0.0, 1.0, uCab.y)); on *= step(0.001, g); }', last: 'vOn *= cabG;' })); m.name = 'cabinet'; m.frustumCulled = false; set.group.add(m); m.uCab = uCab; return m;
  })();
  // the floor it stands on: old polished boards that hold a little of the light
  const ground = FX.floor(set, { r: 1.6, y: -.735, col: '#8a6242', rough: .34, gloss: 1.2, grain: { tile: 1, scale: .9, bump: .2, col: .5, rough: .3 }, shade: (x, z) => { const r = Math.hypot(x, z - .12), f = Math.abs(Math.atan2(x, .12 - z)), k = Math.max(0, Math.min(1, (H.R - .05 - r) / .25)), s_ = k * k * (3 - 2 * k), side = st(1.35, 2.0, f), in_ = s_ + (1 - s_) * side, left = Math.max(0, Math.min(1, (x + .85 - .35 * z) / .7)); return [.12 + .88 * in_, .85 * in_ * left]; } }); ground.name = 'floor'; set.group.add(ground);
  // ---- the close shelves' molecules, atom by atom
  const nn = D.near.length / 4, near = FX.beads(set, nn, { rough: .38, coat: .35, minPx: .4, order: 3, uniforms: { uTell }, head: '#ifdef attribute\nuniform vec4 uTell;\n#endif', move: '{ vec3 fm = iAux.yzw * iAux.yzw; vec3 far = col * (fm * 1.9 + 0.10); col = mix(far, mix(col, far, 0.30), uTell.x); shade = 1.0; }' }); near.name = 'atoms'; near.at.iPos.set(D.near); near.at.iCol.set(D.nearCol); near.at.iAux.set(D.nearFam); set.group.add(near);
  // ---- the ones we follow: the three from the table, the two strangers, the four from the blood's group
  const he = (n, o) => MOL.hero(K, set, n, o), three = ['limonene', 'bap', 'caffeine'].map(n => [he(n), J.three[n], ids[n]]), two = ['des', 'zea'].map(n => [he(n), J.pair[n], ids[n]]), F4 = EXPO.clot, four = [['heparin5', 'heparin', S.label.indexOf('calcium heparin')], ['ee', 'ee', S.label.indexOf('Contraceptives, Oral, Combined')], ['dye', 'dye', ids.dye], ['clobazam', 'clobazam', ids.clobazam]].map(([n, k, i]) => [he(n), J.four[k], i]);
  // the light itself, where it falls through the dust: a faint haze along the beam
  const haze = A.glow(5, { light: 1, fall: 2.2 }); haze.name = 'haze'; for (let i = 0; i < 5; i++) { const k = i / 4 * 2 - 1; haze.put(i, -.62 * k, .60 * k, -.35, .62, '#ffe2b8', .055); } haze.sent();
  const teth = A.links(4, { light: 1, hot: .25, minPx: .9 }); teth.name = 'tethers';
  const tie = A.links(1, { light: 1.2, hot: .35, minPx: 1 }), lamp = A.glow(3, { light: 1, fall: 5 }), sh = i => [D.shelf[4 * i], D.shelf[4 * i + 1], D.shelf[4 * i + 2]], ne = i => [D.net[4 * i], D.net[4 * i + 1], D.net[4 * i + 2]], cl = i => [D.cloud[4 * i], D.cloud[4 * i + 1], D.cloud[4 * i + 2]];
  const cen = g => { const p = [0, 0, 0]; let n = 0; for (let i = 0; i < S.NN; i++) if (S.comm[i] === g) { const q = ne(i); for (let c = 0; c < 3; c++) p[c] += q[c]; n++; } return p.map(v => v / n); }, mid = G3.map(cen), ck = (() => { const p = [0, 0, 0]; for (const i of F4.members) ne(i).forEach((v, c) => { p[c] += v / F4.members.length; }); return p; })(), ck4 = four.map(f => ne(f[2])), FC4 = ['#5fd6c2', '#ff9ec4', '#ffc45c', '#9aa8ff'], now = { sh: 0, ne: 0 }, bp = D.bap, bf = Math.atan2(bp[0], .12 - bp[2]) * 57.2958, _a = [0, 0, 0], _b = [0, 0, 0];
  // the light behind: a warm room with the shelves, a clear night once the threads have pulled them out into the open
  const mood = { top: '#15130f', low: '#0a0908', pool: '#3d372f', size: .95, up: .1 }, mLive = FX.moodOf(mood), mWarm = mLive.slice(), mNight = FX.moodOf({ top: '#090d17', low: '#04060a', pool: '#18263c', size: .85, up: .0 }).slice();
  // explore mode's: one substance taken out by hand (api.show): its molecule large before its place, a thread to it, and gold threads to those nearest to it in the net
  const NEAR = 48, own = MOL.model(K, set, { max: 160 }), ownT = A.links(NEAR + 1, { light: 1.1, hot: .3, minPx: .9 }), ownD = A.glow(NEAR + 2, { light: 1, fall: 4 }), pk = { sub: -1, L: [], at: [0, 0, 0] }; ownT.name = 'its threads'; ownD.name = 'its places'; ownT.visible = ownD.visible = false;
  function drawOwn(k, t) {
    const i = pk.sub, inNet = now.ne > .5, on = i >= 0 && k > .001 && (inNet ? i < NN : now.sh > .5); own.group.visible = ownT.visible = ownD.visible = on; if (!on) return; const p = inNet ? ne(i) : sh(i), at = pk.at, L = inNet ? pk.L : [];
    if (inNet) { at[0] = .72 * p[0]; at[1] = Math.min(.62, p[1] + .24); at[2] = Math.max(.55, p[2] + .25); } else { at[0] = .55 * p[0]; at[1] = .7 * p[1] + .05; at[2] = .30; }
    own.tumble(t); own.put(at[0], at[1], at[2], .15 * Math.min(1.6, Math.max(1, Math.sqrt(own.r / 4.5))), k); ownT.put(0, p, at, .0012, C.thread, .8 * k); ownD.put(0, p[0], p[1], p[2], .035, C.thread, .8 * k); ownD.put(1, at[0], at[1], at[2], .30, C.thread, (own.has ? .10 : .5) * k);
    for (let j = 0; j < NEAR; j++) { const q = j < L.length ? ne(L[j]) : p; ownT.put(j + 1, p, q, .0010, C.thread, j < L.length ? .75 * k : 0); ownD.put(j + 2, q[0], q[1], q[2], .018, C.thread, j < L.length ? .7 * k : 0); } ownT.sent(); ownD.sent();
  }
  const bayAt = Object.fromEntries(D.bays.map(([a, b, k]) => ['bay' + k, () => [H.R * Math.sin((a + b) / 2) * .97, H.Y0 + .10, .12 - H.R * Math.cos((a + b) / 2) * .97]]));
  const go = (h, a, b, e, r0, r1, on) => h.put(mix(a[0], b[0], e), mix(a[1], b[1], e) + .12 * e * (1 - e), mix(a[2], b[2], e) + .3 * e * (1 - e), mix(r0, r1, e), on);
  const own_ = { D, near, now,
    // what explore mode has picked: { sub } or { grp } or null
    show(V) { pk.sub = V && V.sub >= 0 ? V.sub : -1; pk.L = pk.sub >= 0 && pk.sub < NN ? S.partners(pk.sub, NEAR).map(q => q[0]) : []; if (pk.sub >= 0) own.show(pk.sub); if (V && V.grp >= 0) uPick.value.x = V.grp; },
    pick: rc => (now.ne > .98 ? A.nearest(rc, NN, D.net, 4, .008) : now.ne < .02 && now.sh > .98 ? A.nearest(rc, N, D.shelf, 4, .009) : -1), pos: i => (now.ne > .5 ? ne(i) : sh(i)), get ownAt() { return pk.at; }, mid: g => cen(g) };
  return Object.assign(set, {
    params: { hall_in: 0, hall_shelf: 0, hall_close: 0, hall_bap: 0, hall_pair: 0, hall_links: 0, hall_net: 0, hall_comm: 0, hall_g0: 0, hall_g1: 0, hall_g2: 0, hall_clot: 0, hall_four: 0, hall_mine: 0, hall_grp: 0 },
    mood,
    update(Q, t) {
      uHall.value.set(Q.hall_shelf, Q.hall_net, Q.hall_in, Q.hall_comm); uMore.value.set(Q.hall_g0, Q.hall_g1, Q.hall_g2, st(0, 1, Q.hall_clot)); uTell.value.set(Q.hall_close, Q.hall_links, 0, 0); now.sh = Q.hall_shelf; now.ne = Q.hall_net; { const m = st(.05, .8, Q.hall_net); for (let i = 0; i < 11; i++) mLive[i] = mWarm[i] + (mNight[i] - mWarm[i]) * m; } uPick.value.y = Q.hall_grp; uPick.value.z = Q.hall_mine; drawOwn(Q.hall_mine, t);
      cab.visible = Q.hall_shelf > .02 && Q.hall_net < .62; cab.uCab.value.x = Q.hall_net > 0 ? 1 : st(0, .62, Q.hall_shelf); cab.uCab.value.y = clamp(Q.hall_net / .62);   // (it builds up out of the dark; as the threads pull, its light goes out)
      { const gone = Math.max(st(.10, .55, Q.hall_net), 1 - st(.0, .45, Q.hall_shelf)); ground.visible = gone < .995; ground.material.uniforms.uMore.value.w = gone; } near.visible = Q.hall_close > .001 && Q.hall_net < .01; near.children[0] && (near.children[0].visible = near.visible);
      L.visible = Q.hall_links > .001; L.geometry.instanceCount = Q.hall_net < .02 ? Math.ceil(nl * .45) : nl;
      { const h = st(.1, .7, Q.hall_in) * (1 - st(0, .5, Q.hall_shelf)); haze.visible = h > .01; haze.material.uniforms.uLine.value.x = h; }
      // the three from the table go in among the rest; the one from the toast comes out again
      const e3 = st(.05, .55, Q.hall_in), gone = 1 - st(.55, .8, Q.hall_in), back = st(0, 1, Q.hall_bap); three.forEach(([h, j, i], k) => { const mine = k === 1 && back > 0; if (mine) { go(h, bp, J.bap.at, back, .012, J.bap.r, Math.min(1, back * 12)); h.tumble(t, 1); } else { go(h, j.at, cl(i), e3, j.r, .012, Q.hall_shelf > .001 ? 0 : gone); h.tumble(t); } });
      const w = st(0, 1, Q.hall_pair), wt = st(.55, 1, Q.hall_pair); two.forEach(([h, j, i]) => { go(h, sh(i), j.at, w, .012, j.r, Math.min(1, 10 * w)); h.tumble(t); }); tie.visible = w > .001; if (tie.visible) { const a = two[0][0].mesh.position, b = two[1][0].mesh.position; _a[0] = a.x; _a[1] = a.y; _a[2] = a.z; _b[0] = b.x; _b[1] = b.y; _b[2] = b.z; tie.put(0, _a, _b, mix(.0008, .004, w), C.thread, .6 + .4 * w); tie.sent(); }
      const f = st(0, 1, Q.hall_four); four.forEach(([h, j, i], k) => { const e = st(.12 * k, .64 + .12 * k, Q.hall_four); go(h, ne(i), j.at, e, .012, j.r, Math.min(1, 10 * e)); h.tumble(t); const m = h.mesh.position, q = ck4[k]; _a[0] = m.x; _a[1] = m.y; _a[2] = m.z; teth.put(k, q, _a, .0011, FC4[k], e > .02 ? .75 * e : 0); }); teth.visible = Q.hall_four > .001; if (teth.visible) teth.sent();
      lamp.visible = back > .001; if (lamp.visible) { const m = three[1][0].mesh.position; lamp.put(0, m.x, m.y, m.z, .5 * back, C.bap, .22 * back); lamp.sent(); }
    },
    anchors: { ...bayAt, core: () => [0, 0, 0], bap: () => J.bap.at, g0: () => [mid[0][0], mid[0][1] + .12, mid[0][2]], g1: () => [mid[1][0], mid[1][1] + .12, mid[1][2]], g2: () => [mid[2][0], mid[2][1] + .12, mid[2][2]], clot: () => ck, heparin: () => [J.four.heparin.at[0], J.four.heparin.at[1] + .22, .2], ee: () => [J.four.ee.at[0], J.four.ee.at[1] + .17, .2], dye: () => [J.four.dye.at[0], J.four.dye.at[1] + .18, .2], clobazam: () => [J.four.clobazam.at[0], J.four.clobazam.at[1] + .16, .2] },
    labels: [],
    cam: { default: [0, 8, 2.95, 0, 0, 0], three: J.three.view, cloud: [10, 8, 2.35, 0, 0, 0], wall: [0, 7, 2.75, 0, 0, 0], close: [-bf + 10, 4, .36, bp[0] * .995, bp[1], bp[2]], bap: J.bap.view, pair: J.pair.view, net: [-8, 8, 3.45, 0, -.24, 0], groups: [6, 12, 2.9, 0, -.12, 0], g0: [-42, 22, 1.9, -.40, -.17, -.28], g1: [38, 3, 1.9, .16, -.20, -.22], g2: [58, 4, 1.95, .20, .05, .08], clot: [14, 8, 1.35, ...ck], four: J.four.view },
    controls: [{ key: 'view', label: T('ctl.view'), options: [['wall', T('ctl.hall.wall')], ['net', T('ctl.hall.net')], ['cloud', T('ctl.hall.cloud')]] }, { key: 'tone', label: T('ctl.hall.tone'), when: c => c.view === 'net', options: [['groups', T('ctl.hall.groups')], ['make', T('ctl.hall.make')]] }],
    explore(c) { const v = c.view, net = v === 'net' ? 1 : 0; return { hall_in: 1, hall_shelf: v === 'cloud' ? 0 : 1, hall_close: 0, hall_bap: 0, hall_pair: 0, hall_links: net, hall_net: net, hall_comm: net && c.tone === 'groups' ? 1 : 0, hall_g0: 0, hall_g1: 0, hall_g2: 0, hall_clot: 0, hall_four: 0, hall_mine: 0, hall_grp: 0 }; },
    api: () => own_,
  });
};
SETS.hall.prep = ms => HALL.prep(ms);
SETS.hall.heavy = true;
SETS.hall.fit = { wall: [0, 0, .75, -.30, 0, 0], net: [0, 0, .25, -.15, 0, 0], g0: [0, 0, .35, -.32, 0, 0], g1: [0, 0, .25, -.16, 0, 0], g2: [0, 0, .25, -.12, 0, 0], four: [0, 0, .40, -.20, 0, 0] };
SETS.hall.narrow = { wall: 1.25, net: 1.15, four: 1.25 };
