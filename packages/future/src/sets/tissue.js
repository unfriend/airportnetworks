// A section of stomach wall on glass, and the block it came from. Nobody's tissue: grown by rules offline (src/models/tissue.mjs),
// stained as a pathologist sees it, and present as data too: each cell's place and kind, and its neighbours (src/notes/tissue.md).
//   tissue_block 0   a film 4 micrometres thin between slide and cover slip, the microscope's lamp behind it
//         .. 1       the slide draws back out of the block the slice was cut from (the film's picture is the block's own cut face), the
//                    lamp goes down, and the glass swings under the block, which now stands on it: pits on top, glands and muscle standing
//                    out of its sides, and at the left end the tissue taken away from its vessels
//   tissue_graph     every nucleus a bead, joined to its neighbours (a Delaunay net, long links cut), outwards from where you look
//   tissue_mark      the stain goes dark and each kind of cell lights in a colour of its own, a cell at a time
//   tissue_embed     each cell leaves as a point: to .5 a cloud, its kinds apart; to 1 forty-two points at join.embed(i), where the
//                    last chapter's people begin; a cell that has left goes dark, and at the end the dark block falls away
// Each cell and link with all that is its own, worked out in slices while the story loads (8,500 cells, 23,000 links: too long for one step).
const CELLS = (() => {
  let out = null, job = null, body = null;
  // where a point of the block stands in the order in which cells leave (0 to 1, in patches); the shader has the same words
  const order = (x, y) => Math.min(1, Math.max(0, .5 + .30 * Math.sin(23 * x + 2.1 * Math.sin(17 * y)) * Math.sin(29 * y + 1.7 * Math.sin(19 * x)) + .24 * Math.sin(71 * x + 2 * Math.sin(53 * y)) * Math.sin(83 * y + 2 * Math.sin(61 * x))));
  // the block put together again from its packed file (src/models/tissue.mjs, `packed`): steps to places, and each point's spot on the sheet from its face
  function* unpack() {
    const M = MODELS.meta('tissue'), { points: n, tris, box } = M.body, code = MODELS.arr('tissue', 'bIdx'), pl = MODELS.arr('tissue', 'bPos'), way = MODELS.arr('tissue', 'bWay'), li = MODELS.arr('tissue', 'bLight'), q = 3 * tris, idx = n > 65535 ? new Uint32Array(q) : new Uint16Array(q); let next = 0;
    for (let i = 0; i < q; i++) { const c = code[i] | (code[q + i] << 8); idx[i] = c ? next - c : next++; } yield;
    const pos = new Uint16Array(3 * n), nrm = new Int16Array(2 * n), col = new Uint8Array(4 * n), bake = new Uint8Array(4 * n), uv = new Uint16Array(2 * n), was = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0], S = M.sheet, root = c => FX.lin(c).map(v => 255 * Math.sqrt(v)), side = { front: [0, 1], back: [0, 1], left: [2, 1], right: [2, 1], top: [0, 2] };
    const own = M.faces.map(f => ({ hole: root('#c98a96'), artery: root('#96404a'), vein: root('#5d4a6e'), capillary: root('#a04552'), strand: root('#dcbcbc'), rim: root('#d9a3a0') })[f] || null), gloss = M.faces.map(f => (f === 'top' ? 100 : f === 'left' || f === 'right' ? 104 : f === 'strand' ? 150 : f === 'hole' ? 90 : 138));
    for (let i = 0; i < n; i++) {
      const p = [0, 0, 0]; for (let k = 0; k < 3; k++) { const c = pl[k * n + i] | (pl[(3 + k) * n + i] << 8); was[k] += (c >>> 1) ^ -(c & 1); pos[3 * i + k] = was[k] * 65535 / 16383; p[k] = box[0][k] + was[k] / 16383 * box[1][k]; }
      for (let k = 0; k < 2; k++) { was[3 + k] = (was[3 + k] + way[k * n + i]) << 24 >> 24; nrm[2 * i + k] = was[3 + k] / 126 * 32767; } for (let k = 0; k < 5; k++) was[5 + k] = (was[5 + k] + li[k * n + i]) & 255;
      const f = was[5], tone = Math.sqrt(was[6] / 120), c = own[f]; for (let k = 0; k < 3; k++) col[4 * i + k] = c ? Math.min(255, c[k] * tone) : 255; col[4 * i + 3] = gloss[f]; bake[4 * i] = was[7]; bake[4 * i + 1] = was[8]; bake[4 * i + 2] = was[9];
      let a, b, name = M.faces[f]; if (c) { a = M.at.label[0] + 20; b = M.at.label[1] + 20; } else { let u = p[0], v = p[1]; if (name === 'under') { name = 'front'; u *= .98; v = -.49 + (p[2] + M.D / 2) * .09; } else { u = p[side[name][0]]; v = p[side[name][1]]; } const A = M.at[name], B = M.box[name], cl = x => Math.min(.999, Math.max(.001, x)); a = A[0] + cl((u - B[0]) / B[2]) * A[2]; b = A[1] + cl((v - B[1]) / B[3]) * A[3]; }
      uv[2 * i] = a / S * 65535; uv[2 * i + 1] = b / S * 65535; if (i % 6000 === 5999) yield;
    }
    const g = body = new THREE.BufferGeometry(), at = (k, a, w) => g.setAttribute(k, new THREE.BufferAttribute(a, w, true)); at('position', pos, 3); at('aN', nrm, 2); at('aCol', col, 4); at('aBake', bake, 4); at('aUv', uv, 2); g.setIndex(new THREE.BufferAttribute(idx, 1)); g.userData = { box, tris }; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 2);
  }
  function* make() {
    yield* unpack();
    let seed = 410; const R = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }, lerp = (a, b, t) => a + (b - a) * t, J = FUTURE_DATA.join, M = MODELS.meta('tissue'), NT = FUTURE_DATA.facts.team, lin = FX.lin;
    const cx = MODELS.arr('tissue', 'cx'), ck = MODELS.arr('tissue', 'ck'), li = MODELS.arr('tissue', 'li'), N = cx.length / 2, NL = li.length / 2, CX = i => cx[2 * i] / 32767 - 1, CY = i => cx[2 * i + 1] / 32767 - 1;
    const gauss = () => Math.sqrt(-2 * Math.log(1 - R() * .9999)) * Math.cos(6.2832 * R());
    // the cloud: each kind a few uneven clumps along a bent path, some of them strays
    const PATH = [[[-.80, .30, .05], [-.52, .52, .10], [-.24, .44, -.06]], [[.10, .10, .16], [.34, .24, .05], [.40, .02, -.12]], [[.42, -.22, .02], [.72, -.18, .12], [.86, .08, -.08]], [[-.10, .28, .02], [.06, .40, .14], [.22, .46, .02]], [[-.62, -.10, .12], [-.40, -.26, .02], [-.70, -.36, -.10]], [[-.22, -.12, -.16], [-.06, -.02, -.05], [-.18, .08, .10]], [[.62, .42, -.10], [.78, .50, .02], [.70, .34, .10]], [[-.16, -.44, .02], [.08, -.52, .12], [.30, -.46, -.04]]];
    const clump = PATH.map(p => Array.from({ length: 7 }, () => { const t = R() * 2, k = Math.min(1, t | 0), f = t - k; return { c: [0, 1, 2].map(a => lerp(p[k][a], p[k + 1][a], f) + .035 * gauss()), s: .020 + .050 * R() * R(), w: .25 + R() }; }));
    const bend = (p, k) => { const [x, y, z] = p, f = 5.1, a = .055; return [x + a * Math.sin(f * y + 1.7 * k + 1.3 * Math.sin(2.1 * f * x)) + .5 * a * Math.sin(2.7 * f * y + k), y + a * Math.sin(f * x + 2.3 * k + 1.1 * Math.sin(1.9 * f * y)) + .5 * a * Math.sin(2.9 * f * x + 2 * k), z + .4 * a * Math.sin(3 * f * x)]; };
    const goal = i => { const k = ck[4 * i]; if (R() < .035) return [1.7 * (R() - .5), 1.1 * (R() - .5), .5 * (R() - .5)]; const l = clump[k]; let w = R() * l.reduce((a, b) => a + b.w, 0), q = 0; while (q < 6 && (w -= l[q].w) > 0) q++; const e = l[q], far = 1 + .8 * R() * R(); return bend(e.c.map((v, a) => v + e.s * far * gauss() * (a === 2 ? .8 : 1)), k); };
    // (iTo: its place in the cloud, iSo: the sample's point it ends in; iAux: when the net reaches it, and two chances)
    const wave = (x, y) => { const u = (x - .10) / 1.02, v = (y - .05) / .66, a = Math.atan2(v, u); return .88 * Math.hypot(u, v) * (1 + .10 * Math.sin(3 * a + 1) + .06 * Math.sin(7 * a + 2)); }, pos = new Float32Array(4 * N), col = new Uint8Array(4 * N), aux = new Uint8Array(4 * N), to = new Float32Array(4 * N), so = new Float32Array(3 * N), MK = M.marks.map((c, k) => [...c.map(v => Math.round(255 * v)), 255 * [.95, 1, .9, .9, .55, .22, .9, .10][k]]), near = Array.from({ length: NT }, (_, i) => J.embed(i)), share = new Float32Array(8 * NT);
    for (let i = 0; i < N; i++) {
      const x = CX(i), y = CY(i), q = R(), t = goal(i); let b = 0, bd = 1e9; for (let j = 0; j < NT; j++) { const u = near[j][0] - t[0], v = near[j][1] - t[1], r = .4 + 1.3 * R(), d = (u * u + v * v) * r * r; if (d < bd) { bd = d; b = j; } }
      pos.set([x, y, .0024, ck[4 * i + 1] / 255 * .00672], 4 * i); col.set(MK[ck[4 * i]], 4 * i); aux.set([255, 255 * Math.min(1, wave(x, y)), 255 * q, 255 * R()], 4 * i);
      share[8 * b + ck[4 * i]]++; const s = near[b], e = .030 * Math.cbrt(R()), a = 6.2832 * R(), h = 2 * R() - 1, l = Math.sqrt(1 - h * h); to.set([...t, .55 * order(x, y) + .45 * (1 - (ck[4 * i + 2] / 255 * 7.13) % 1)], 4 * i); so.set(q > .9 ? [s[0] + e * l * Math.cos(a), s[1] + e * l * Math.sin(a), s[2] + e * h] : s, 3 * i); if (i % 400 === 399) yield;
    }
    // the links: brighter within a kind than between two, the glands' brightest
    const HUE = ['#ffc06a', '#ff8a34', '#ffa640', '#ffb452', '#ee8430', '#c4662c', '#ff6a44', '#b05a30'].map(c => lin(c).map(v => 255 * Math.sqrt(v))), GLOW = [.85, .80, .90, .85, .50, .42, .95, .48], A = new Float32Array(4 * NL), B = new Float32Array(4 * NL), tint = new Uint8Array(4 * NL), more = new Uint8Array(4 * NL);
    const reach = new Uint32Array(66), first = new Uint32Array(65), slot = (a, b) => Math.min(63, 64 * Math.min(wave(CX(a), CY(a)), wave(CX(b), CY(b))) | 0);   // (in the order in which the net reaches them: only those are drawn)
    for (let i = 0, a = 0; i < NL; i++) { a += li[2 * i]; reach[slot(a, a + li[2 * i + 1]) + 1]++; if (i % 3000 === 2999) yield; } for (let k = 1; k < 66; k++) { reach[k] += reach[k - 1]; if (k < 65) first[k] = reach[k]; } yield;
    for (let i = 0, a = 0; i < NL; i++) {
      a += li[2 * i]; const b = a + li[2 * i + 1], x0 = CX(a), y0 = CY(a), x1 = CX(b), y1 = CY(b), same = ck[4 * a] === ck[4 * b], h = R(), w = (.00055 + .00070 * h * h) * (same ? 1 : .8), c = HUE[ck[4 * a]], w0 = wave(x0, y0), w1 = wave(x1, y1), flip = w1 < w0, o = 4 * first[slot(a, b)]++, P = flip ? B : A, Q = flip ? A : B;
      P[o] = x0; P[o + 1] = y0; Q[o] = x1; Q[o + 1] = y1; A[o + 2] = B[o + 2] = .0022; A[o + 3] = B[o + 3] = w; tint[o] = c[0]; tint[o + 1] = c[1]; tint[o + 2] = c[2]; tint[o + 3] = 255 * Math.min(1, (same ? 1 : .42) * GLOW[ck[4 * a]] * (.6 + .5 * h)); more[o + 1] = 255; more[o + 2] = 255 * R(); more[o + 3] = 255 * Math.min(1, w0, w1); if (i % 1500 === 1499) yield;
    }
    out = { N, NL, pos, col, aux, to, so, A, B, tint, more, reach, body, share };
  }
  const made = MODELS.away('tissue/cells', function* () { yield* make(); return out; }), prep = ms => { if (out) return true; job = job || made(); const end = performance.now() + Math.max(4, ms || 8); while (performance.now() < end) { const r = job.next(); if (r.done) { out = r.value; return true; } } return false; };
  return { prep, get() { while (!out) prep(50); return out; } };
})();
SETS.tissue = function (K) {
  const { THREE, prog, smooth, lerp } = K, set = K.newSet('tissue'), J = FUTURE_DATA.join, M = MODELS.meta('tissue'), R = K.rng(410), NT = FUTURE_DATA.facts.team, v1 = x => ({ value: x }), D = M.D, F = x => x.toFixed(5), C = CELLS.get(), { N, NL } = C;
  FX.of(set).gain(1.15, 1.0, 1.0);
  const grey = MODELS.tex('tissue', 'light'); grey.format = THREE.RedFormat; grey.anisotropy = 8; const tint = MODELS.tex('tissue', 'colour'), marks = MODELS.tex('tissue', 'marks'); marks.type = THREE.UnsignedShort5551Type;
  // uDepth: how much of the block there is behind the cut face; uThick: 0 a film lit from behind, 1 wet tissue lit from in front; uLamp: the
  // microscope's lamp; uQuiet: the stain gone down behind the net; uMark: the kinds lit; uGone: how far the cells have left; uFar: light left on the glass
  const own = { uDepth: v1(.003), uThick: v1(0), uLamp: v1(1), uQuiet: v1(0), uMark: v1(0), uGone: v1(0), uFar: v1(1) }, pics = Object.assign({ tLight: v1(grey), tTint: v1(tint), tMark: v1(marks) }, own), rims = Object.assign({}, own, { uLamp: v1(1) });   // (rims: the glass has the lamp's light only once the lamp is on)
  const HEAD = 'uniform float uDepth, uThick, uLamp, uQuiet, uMark, uGone, uFar;\nvarying vec3 vH;   // the place in the block itself, however it is turned\n', LAMP = `
const vec3 LAMP = vec3(1.0, 0.985, 0.955);
vec3 unshown(vec3 v) { v = min(v, vec3(0.97)); vec3 a = 6.2 * (1.0 - v), b = 0.5 - 1.7 * v; return (sqrt(b * b + 0.24 * a * v) - b) / (2.0 * a); }   // the light that shows as this
float poolAt(vec2 p) { vec2 q = (p - vec2(0.0, -0.01)) / vec2(1.38, 0.90); q *= q; q *= q; return smoothstep(1.0, 0.38, sqrt(sqrt(q.x + q.y))); }   // the microscope's lamp behind the section: a soft round field of light, gone before the slide's ends
float lampAt(vec2 p) { return 0.93 * mix(0.70, 1.0, poolAt(p)); }
vec3 stain(float Y, vec3 t) { return 2.0 * mix(t, vec3(${F(M.nuc[0])}, ${F(M.nuc[1])}, ${F(M.nuc[2])}), smoothstep(0.46, 0.33, Y)) * Y; }
float orderAt(vec2 p) { return clamp(0.5 + 0.30 * sin(23.0 * p.x + 2.1 * sin(17.0 * p.y)) * sin(29.0 * p.y + 1.7 * sin(19.0 * p.x)) + 0.24 * sin(71.0 * p.x + 2.0 * sin(53.0 * p.y)) * sin(83.0 * p.y + 2.0 * sin(61.0 * p.x)), 0.0, 1.0); }\n`;
  const whole = new THREE.Group(), root = new THREE.Group(); set.group.add(whole); whole.add(root);

  // ---- the tissue: one mesh, film and block
  const geo = C.body;
  const flesh = new THREE.Mesh(geo, FX.solid(set, { geo, uv: true, coat: .42, thin: .60, wrap: .42, uniforms: pics, head: HEAD, fhead: 'uniform sampler2D tLight, tTint, tMark;' + LAMP, grain: { tile: 3, scale: 5, bump: .22, col: 0, rough: .4 }, last: ' vH = p;',
    body: `if (vH.z < -uDepth) discard;
  float Y = texture2D(tLight, vUv).r, Q = uQuiet, crown = step(0.387, vUv.x) * step(0.6668, vUv.y);   // (crown: the inner surface, seen from above)
  vec3 C = stain(Y, texture2D(tTint, vUv).rgb), dye = pow(min(C, vec3(0.98)), vec3(2.0 + (0.70 - 0.45 * crown) * uThick)) * mix(vec3(1.0), mix(vec3(1.0), vec3(0.94, 0.72, 0.70), smoothstep(0.45, 0.95, Y)), uThick), own3 = vCol.rgb;
  float pipe = step(own3.g, 0.85), rest = (1.0 - Q * mix(mix(0.86, 0.975, smoothstep(0.30, 0.62, Y)), 1.0, pipe)) * (1.0 - 0.93 * uMark) + 0.13 * smoothstep(0.12, 0.38, uGone), deep = 1.0 - 0.45 * uThick * (1.0 - m.open) ;   // (pipe: a vessel's own wall, which has its colour in the mesh)
  m.col = dye * own3 * (rest * uThick) * deep * mix(vec3(1.0), vec3(0.50, 0.66, 1.10), Q); m.coat *= uThick * m.open * (1.0 - 0.85 * Q) * (1.0 - pipe) * mix(vH.z > -0.0015 || vH.z < ${F(.0015 - D)} ? 0.30 : 1.0, 0.10 + 0.12 * g.x, crown); m.open = mix(1.0, m.open, uThick); m.sun = mix(1.0, m.sun, uThick); m.n = normalize(mix(vec3(0.0, 0.0, 1.0), m.n, uThick)); m.rough = mix(0.9, mix(m.rough - 0.10 * (Y - 0.6) + 0.30 * Q, 0.88, max(pipe, 0.55 * crown)), uThick);
  bool cut = vH.z > -0.0015 || vH.z < ${F(.0015 - D)}; if (cut) m.n = normalize(mix(m.n, normalize(vN), 0.80));   // (the cut is smooth)
  { float d = dot(m.n, V); if (d < 0.18) m.n = normalize(m.n + V * (0.18 - d)); } m.col *= mix(1.0, 0.72 + 0.56 * g.z, pipe * uThick);   // (never past the edge of a round thing: it would shine there)
  float face = smoothstep(0.12, 0.4, dot(m.n, V)) * smoothstep(1.5, 0.6, length(fwidth(vUv)) * 3072.0); if (uThick > 0.0 && face > 0.0) { vec3 a = dFdx(vP), b = dFdy(vP), r1 = cross(b, m.n), r2 = cross(m.n, a); float e = dot(a, r1); m.n = normalize(abs(e) * m.n - sign(e) * 0.0030 * uThick * face * (dFdx(Y) * r1 + dFdy(Y) * r2)); }   // the wet surface follows what lies in it
  if (uThick < 1.0) m.emi += unshown(pow(min(C / 0.976, 1.0), vec3(1.05)) * LAMP * lampAt(vH.xy) * uLamp) * ((1.0 - uThick) * rest);
  if (uMark > 0.0 && vH.z > -0.004 && vUv.y < 0.6667) { vec3 k = texture2D(tMark, vec2(vUv.x, vUv.y * 1.5)).rgb; float b = max(k.r, max(k.g, k.b)), gone = smoothstep(0.0, 0.05, uGone - 0.30 * (0.55 * orderAt(vH.xy) + 0.45 * (1.0 - b * b))); m.emi += k * k * (uMark * 1.25 * smoothstep(0.26, 0.46, Y) * smoothstep(1.0, 0.86, Y) * (1.0 - gone)); }
  m.emi += own3 * (0.05 * pipe * uMark * m.open);` }));
  flesh.frustumCulled = false; root.add(flesh);

  // ---- red cells in the open ends of the vessels: flat in the film, tumbled in the block. The first few lie in the two cut branches
  const rc = MODELS.arr('tissue', 'rc'), NR = rc.length / 8, NC = NR - M.reds, rg = FX.inst(MODELS.geo('tissue', 'red'), NR); for (let i = 0; i < NR; i++) { const s = i < NC ? M.reds + i : i - NC; rg.attributes.iPos.array.set(rc.subarray(8 * s, 8 * s + 4), 4 * i); rg.attributes.iQuat.array.set(rc.subarray(8 * s + 4, 8 * s + 8), 4 * i); const q = R(); rg.attributes.iTint.array.set([255, 230 + 25 * q, 230 + 25 * q, 215 + 40 * R()], 4 * i); }
  const reds = new THREE.Mesh(rg, FX.solid(set, { geo: rg, col: '#b52a3e', rough: .62, wrap: .55, coat: .06, thin: .6, uniforms: own, head: HEAD, fhead: LAMP, last: `if (at.z < -uDepth - 0.002) on = 0.0; vP.z = mix(-0.0012 + 0.03 * vP.z, vP.z, uThick);  vH = p;`,
    body: `m.col *= (1.0 - 0.80 * uQuiet) * (1.0 - 0.80 * uMark) * uThick * mix(0.72, 1.0, vN.z * vN.z); m.coat *= uThick * (1.0 - uQuiet); m.open *= mix(1.0, 0.45 + 0.55 * smoothstep(-0.040, 0.0, vH.z), uThick * step(-0.7, vH.x)); if (uThick < 1.0) m.emi += unshown(vec3(0.80, 0.26, 0.40) * LAMP * uLamp * lampAt(vH.xy)) * ((1.0 - uThick) * (1.0 - 0.8 * uQuiet) * (1.0 - uMark));` }));
  reds.frustumCulled = false; root.add(reds);

  // ---- the slide (26 to 76 as the real ones are, 1 mm thick): glass with ground edges, a cover slip over the section, a frosted end with a
  // number in pencil, the lamp's field. Measured as the section is; `plate` is the place by which it is held while it swings
  const X0 = -1.16, X1 = 2.30, Y0 = -.70, Y1 = .62, TH = .050, LX = 1.55, CV = [-.985, -.632, .985, .545], plate = new THREE.Group(), slide = new THREE.Group(); root.add(plate); plate.add(slide);
  const quad = (x0, y0, x1, y1, z, uv) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([x0, y0, z, x1, y0, z, x0, y1, z, x1, y1, z], 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], 3)); g.setIndex([0, 1, 2, 2, 1, 3]); if (uv) g.setAttribute('aUv', new THREE.Float32BufferAttribute(uv, 2)); return g; };
  // (what stands on the glass takes the light from it: the block's own shadow)
  const SHADE = `uniform float uStand; uniform vec2 uUnder; float standAt(vec2 p) { vec2 q = abs(p - vec2(uUnder.x, uUnder.y)) - vec2(0.80, 0.28); return uStand * exp(-max(0.0, length(max(q, 0.0)) * 5.0 + min(max(q.x, q.y), 0.0))); }`, stand = { uStand: v1(0), uUnder: v1(new THREE.Vector2()) };
  const GLASSY = (cover, more = '') => `{ float nv = abs(dot(m.n, V)), e = 1.0 - nv, e2 = e * e, fr = 0.04 + 0.96 * e2 * e2 * e, s = standAt(vH.xy); vec3 r = 2.0 * dot(m.n, V) * m.n - V, c = textureLod(uEnv, r, 0.6).rgb * fr * (1.0 - 0.9 * s) + vec3(0.62, 0.78, 0.72) * (uKeyC * ${F(cover * .5)} * (1.0 - s)); float a = clamp(${F(cover)} + fr * 0.6 + 0.80 * s, 0.0, 1.0); ${more} gl_FragColor = vec4(fxFin(c * uGain.w), a) * vOn; return; }`;
  const OFF = 'vOn *= uFar * (1.0 - uQuiet); vH = p;', pane = quad(X0 + .004, Y0 + .004, X1 - .004, Y1 - .004, 0), glass = new THREE.Mesh(pane, FX.glass(set, { geo: pane, side: THREE.DoubleSide, uniforms: Object.assign({}, stand, own), head: HEAD, fhead: SHADE, last: OFF, body: GLASSY(.035) })); glass.renderOrder = 20; slide.add(glass);
  // the ground edge: a narrow bevel, the sawn side, a bevel again; greyish green, as window glass is seen along its length
  const rim = (() => { const P = [], n3 = [], I = [], b = .007, ring = [[0, b], [b * .9, 0], [TH - b * .9, 0], [TH, b]], s2 = Math.SQRT1_2, c = [[X0, Y0], [X1, Y0], [X1, Y1], [X0, Y1]]; for (let e = 0; e < 4; e++) { const [x0, y0] = c[e], [x1, y1] = c[(e + 1) % 4], l = Math.hypot(x1 - x0, y1 - y0), tx = (x1 - x0) / l, ty = (y1 - y0) / l, nx = ty, ny = -tx; for (let q = 0; q < 3; q++) { const k = P.length / 3, n = q === 1 ? [nx, ny, 0] : [nx * s2, ny * s2, q ? -s2 : s2]; for (const [z, i] of [ring[q], ring[q + 1]]) for (const [x, y, s] of [[x0, y0, 1], [x1, y1, -1]]) { P.push(x - nx * i + tx * s * i, y - ny * i + ty * s * i, -z); n3.push(...n); } I.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n3, 3)); g.setIndex(I); return g; })();
  const edge = new THREE.Mesh(rim, FX.solid(set, { geo: rim, col: '#56786d', rough: .38, side: THREE.DoubleSide, wrap: .5, uniforms: rims, head: HEAD, last: OFF, grain: { tile: 2, scale: 9, bump: .35, col: .25, rough: .4 }, body: 'm.emi += m.col * (0.05 + 0.75 * uLamp);' })); slide.add(edge);
  const matt = quad(LX, Y0 + .008, X1 - .008, Y1 - .008, .0012), LW = .56, LH = LW / 2, lx = LX + .09, ly = Y1 - .16, lb = M.at.label;
  const frost = new THREE.Mesh(matt, FX.solid(set, { geo: matt, side: THREE.DoubleSide, col: '#7f8884', rough: .95, uniforms: Object.assign({ tLight: pics.tLight }, rims), head: HEAD, last: OFF, fhead: 'uniform sampler2D tLight;', grain: { tile: 7, scale: 9, bump: .16, col: .10, rough: .1 },
    body: `if (!gl_FrontFacing) m.n = -m.n; m.emi += m.col * 0.22 * uLamp; { vec2 q = vec2(vH.x - ${F(lx)}, ${F(ly)} - vH.y) / vec2(${F(LW)}, ${F(LH)}); if (q.x > 0.02 && q.x < 0.98 && q.y > 0.02 && q.y < 0.98) { float w = texture2D(tLight, (vec2(${F(lb[0])}, ${F(lb[1])}) + q * vec2(${F(lb[2])}, ${F(lb[3])})) / ${F(M.sheet)}).r / 0.976; vec3 g3 = mix(vec3(0.045, 0.047, 0.055), vec3(1.0), clamp(w, 0.0, 1.0)); m.col *= g3; m.emi *= g3; } }` })); slide.add(frost);
  // (the lamp behind the glass, with the slice in it while it is a film: its outline is as fine as its picture. Slime and dust from the sheet, two small bubbles.
  // Beyond the lamp's light the glass is clear: the dark, or your room, shows through it)
  const LB = [-1.50, -1.06, 1.50, 1.04], fieldG = quad(LB[0], LB[1], LB[2], LB[3], -.0012), fb = [-1.05, .70, 2.10, -1.40], fa = M.at.field, bf = M.box.front, af = M.at.front, over = m => { m.transparent = true; m.depthWrite = false; m.blending = THREE.CustomBlending; m.blendSrc = THREE.OneFactor; m.blendDst = THREE.OneMinusSrcAlphaFactor; m.blendEquation = THREE.AddEquation; m.blendSrcAlpha = THREE.OneFactor; m.blendDstAlpha = THREE.OneMinusSrcAlphaFactor; return m; };
  const field = new THREE.Mesh(fieldG, over(FX.solid(set, { geo: fieldG, side: THREE.DoubleSide, uniforms: Object.assign({ uPic: v1(0), uOpen: v1(1) }, pics), head: HEAD, last: OFF, grain: { tile: 3, scale: 1, bump: 0 }, fhead: 'uniform sampler2D tLight, tTint; uniform float uPic, uOpen;' + LAMP + `
float bubble(vec2 p, vec2 c, float r) { float d = length(p - c) / r, w = fwidth(d); float ring = smoothstep(1.0 + w, 1.0 - w, d) * smoothstep(0.60, 0.94, d); vec2 e = (p - c) / r; return 1.0 - ring * (0.80 - 0.45 * smoothstep(0.2, 0.9, dot(e, vec2(-0.6, 0.7)))) - 0.10 * smoothstep(1.0, 0.9, d); }`,
    body: `if (uOpen < 1.0) { ${SETS.body.opening('uOpen')} if (edge <= 0.0) discard; }   // (until the scene body has gone the lamp shows only where its cut has opened)
  { vec2 p = vH.xy; float pool = poolAt(p) * min(1.0, uLamp * 1.5); if (pool < 0.004) discard;
  vec2 q = (p - vec2(${F(fb[0])}, ${F(fb[1])})) / vec2(${F(fb[2])}, ${F(fb[3])}); float w = q.x > 0.0 && q.x < 1.0 && q.y > 0.0 && q.y < 1.0 ? texture2D(tLight, (vec2(${F(fa[0])}, ${F(fa[1])}) + clamp(q, 0.003, 0.997) * vec2(${F(fa[2])}, ${F(fa[3])})) / ${F(M.sheet)}).r / 0.976 : 1.0; w = mix(1.0, w, 0.45) * bubble(p, vec2(0.722, 0.487), 0.0165) * bubble(p, vec2(0.755, 0.508), 0.0042);
  vec3 s = LAMP * vec3(1.0, 0.992, 0.996) * (lampAt(p) * w * uLamp);
  if (uPic > 0.0) { vec2 f = (p - vec2(${F(bf[0])}, ${F(bf[1])})) / vec2(${F(bf[2])}, ${F(bf[3])}); if (f.x > 0.002 && f.x < 0.998 && f.y > 0.002 && f.y < 0.998) { vec2 t = (vec2(${F(af[0])}, ${F(af[1])}) + f * vec2(${F(af[2])}, ${F(af[3])})) / ${F(M.sheet)}; float Y = texture2D(tLight, t).r; s *= mix(vec3(1.0), pow(min(stain(Y, texture2D(tTint, t).rgb) / 0.976, 1.0), vec3(1.05)), uPic); pool = mix(pool, min(1.0, uLamp * 1.5), uPic * smoothstep(0.965, 0.90, Y)); } }
  gl_FragColor = vec4((uFin > 0.5 ? s : unshown(s)), 1.0) * (pool * vOn); return; }` }))); field.renderOrder = 18; field.material.depthWrite = glass.material.depthWrite = true; slide.add(field);   // (they leave their depth: the page's lens would take the slice for something far away)
  // the cover slip keeps to its slide: bright ground edges, and one broad soft reflection of a window that goes slowly over it
  const slip = quad(CV[0], CV[1], CV[2], CV[3], 0), cover = new THREE.Mesh(slip, FX.glass(set, { geo: slip, side: THREE.DoubleSide, uniforms: Object.assign({ uSweep: v1(-9) }, stand, rims), head: HEAD, fhead: 'uniform float uSweep; ' + SHADE, last: OFF,
    body: GLASSY(.010, `float d = min(min(vH.x - ${F(CV[0])}, ${F(CV[2])} - vH.x), min(vH.y - ${F(CV[1])}, ${F(CV[3])} - vH.y)), w = max(fwidth(d), 0.0008), z = (vH.x * 0.85 - vH.y * 0.5 - uSweep) * 1.7, wave = exp(-z * z), line = smoothstep(0.0030 + w, 0.0030, d); c += vec3(0.52, 0.66, 0.62) * (line * (0.10 + 0.34 * uLamp + 0.50 * wave) * (1.0 - 0.8 * s)); c += vec3(0.62, 0.80, 1.0) * (0.085 * wave * smoothstep(-1.2, -0.7, -z) * (0.35 + 0.65 * uLamp) * (1.0 - s));`) })); cover.position.z = .006; cover.renderOrder = 30; slide.add(cover);

  // ---- the cells: a bead at each nucleus. Where each goes: iTo in the cloud (and when), iSo the sample's point it ends in
  const MOVES = `#ifdef attribute
attribute vec4 iTo; attribute vec3 iSo;
#endif
uniform float uNet, uKinds, uEmb, uBeat;
float ease1(float x) { x = clamp(x, 0.0, 1.0); return x * x * (3.0 - 2.0 * x); }
float knit(float w) { return smoothstep(w, w + 0.10, uNet * 1.12); }
float beat(float w) { float x = (uBeat * 1.5 - w - 0.15) * 7.0; return exp(-x * x); }   // a wave of light going out through the net\n`;
  const mv = { uNet: v1(0), uKinds: v1(0), uEmb: v1(0), uBeat: v1(0) };
  const cells = FX.beads(set, N, { rough: .4, coat: .2, glow: 1.5, minPx: .75, uniforms: mv, head: MOVES, move: `{ float w = iAux.y, on1 = knit(w), near = 1.0 - smoothstep(0.10, 0.80, w); vec3 amber = mix(vec3(1.0, 0.34, 0.07), vec3(1.0, 0.56, 0.18), iAux.w); float big = iCol.a, wall = step(0.8, big);   // wall: a cell of a lining, whose whole body lights in the picture; the others are small lights themselves
  float a = ease1((uEmb - 0.30 * iTo.w - 0.05 * iAux.z) / 0.24), b = ease1((uEmb - 0.61 - 0.15 * iAux.z) / 0.24), up = sin(3.14159 * a);
  P = mix(P, iTo.xyz, a); P.z += 0.30 * up * (0.5 + iAux.z); P.y += 0.05 * up * (iAux.w - 0.3); { vec3 d = P - iSo; float w = 5.5 * b * b * b + 1.2 * b, c = cos(w), s0 = sin(w); d.xy = mat2(c, s0, -s0, c) * d.xy; P = iSo + d * (1.0 - b); }   // (in on a spiral, faster as it nears)
  r = mix(r * on1 * mix((0.42 + 0.26 * big) * (0.80 + 0.45 * near), 0.62 * (1.0 - wall), uKinds), 0.0052 + 0.0024 * iAux.w, smoothstep(0.0, 0.25, a)) * (1.0 - b * b);
  col = mix(amber * (0.42 + 0.58 * big), col, uKinds); lit = mix(mix((0.22 + 0.32 * big * (1.0 + 1.2 * beat(w))) * (0.62 + 0.80 * near), 0.25 + 0.60 * big, uKinds), 0.62, a); shade = 1.0; if (r <= 0.0) on = 0.0; }` });
  cells.at.iPos.set(C.pos); cells.at.iCol.set(C.col); cells.at.iAux.set(C.aux); cells.geometry.setAttribute('iTo', new THREE.InstancedBufferAttribute(C.to, 4)); cells.geometry.setAttribute('iSo', new THREE.InstancedBufferAttribute(C.so, 3)); cells.sent();
  whole.add(cells);
  const ties = FX.links(set, NL, { minPx: .62, maxPx: 3.2, light: .95, hot: .10, uniforms: mv, head: MOVES.replace('attribute vec4 iTo; attribute vec3 iSo;', ''), move: `{ float e = clamp((uNet * 1.12 - iAux.w) / 0.10, 0.0, 1.0), near = 1.0 - smoothstep(0.08, 0.72, iAux.w); if (uNet < 0.999) B = mix(A, B, e); if (e <= 0.0) light = 0.0; w2 *= mix(0.8, 1.7, near); light *= mix(0.30, 1.30, near * near) * (1.0 + 1.3 * beat(iAux.w) * (1.0 - uKinds)) * (1.0 - 0.92 * uKinds) * (1.0 - smoothstep(0.0, 0.05, uEmb - 0.20 * iAux.w)); s2 = vec2(0.0, 1.0); }` });
  ties.at.iA.set(C.A); ties.at.iB.set(C.B); ties.at.iCol.set(C.tint); ties.at.iAux.set(C.more); ties.sent();
  whole.add(ties);
  // ---- the samples: one point each, as the set `team` has them at its start
  // a bead of glass for each, its colours those of its cells, in their true shares (bands across a sphere's height are as large as their part of
  // it, and turning it the more the farther out keeps them so): stirred while the cells pour in, then at rest. As the set leaves, each warms to
  // the plain light the people come from, and only then lets that one pass before it
  const mb = { uStir: v1(0), uWarm: v1(0), uAhead: v1(0) }, dots = FX.beads(set, NT, { rough: .22, coat: .5, wrap: .3, glow: 1, minPx: 1.2, uniforms: mb, head: `#ifdef attribute
attribute vec4 iMa, iMb, iMc, iMd;
#endif
uniform float uStir, uWarm, uAhead; varying vec4 vMa, vMb, vMc, vMd;\n`, move: 'vMa = iMa; vMb = iMb; vMc = iMc; vMd = iMd;', last: 'r += uAhead;', body: `{ vec3 k = N; float w = 0.02 + 0.6 / vPxr, a = vMd.w * 6.2832; k.xz = mat2(cos(a), sin(a), -sin(a), cos(a)) * k.xz; k.xy = mat2(0.8, 0.6, -0.6, 0.8) * k.xy;
  a = k.z * (1.5 + 3.0 * uStir) + 5.0 * uStir; k.xy = mat2(cos(a), sin(a), -sin(a), cos(a)) * k.xy; a = k.x * (1.9 + 2.0 * uStir); k.yz = mat2(cos(a), sin(a), -sin(a), cos(a)) * k.yz;
  float h = 0.5 + 0.5 * k.y; vec3 c = mix(vMa.rgb, vMb.rgb, smoothstep(vMa.w - w, vMa.w + w, h)); c = mix(c, vMc.rgb, smoothstep(vMb.w - w, vMb.w + w, h)); c = mix(c, vMd.rgb, smoothstep(vMc.w - w, vMc.w + w, h));
  c *= c; float rim = 1.0 - max(dot(N, V), 0.0); m.col = c; m.emi = c * (0.34 + 0.30 * rim); vec3 warm = vCol.rgb; m.col = mix(m.col, warm, uWarm); m.emi = mix(m.emi, warm * (2.6 * (0.35 + 0.65 * z)), uWarm); m.coat *= 1.0 - uWarm; m.rough = mix(m.rough, 0.3, uWarm); }` }), halo = FX.glow(set, NT, { light: .5, fall: 10 }), size = new Float32Array(NT), tone = new Float32Array(3 * NT), home = new Float32Array(3 * NT); set.group.add(dots, halo); 
  { const g = dots.geometry, at = ['iMa', 'iMb', 'iMc', 'iMd'].map(k => { const a = new THREE.InstancedBufferAttribute(new Uint8Array(4 * NT), 4, true); g.setAttribute(k, a); return a.array; });
    for (let i = 0; i < NT; i++) {   // (its three commonest kinds and one colour for the rest, always in the same order, so that like looks like)
      const l = Array.from({ length: 8 }, (_, k) => [k, C.share[8 * i + k]]), all = l.reduce((a, b) => a + b[1], 0) || 1, first = l.sort((a, b) => b[1] - a[1]).slice(0, 3).sort((a, b) => a[0] - b[0]), rest = l.filter(e => !first.includes(e)).reduce((a, b) => a + b[1], 0); let s = 0;
      [...first, [-1, rest]].forEach(([k, n], q) => { s += n / all; const c = k < 0 ? [.62, .60, .66] : M.marks[k]; at[q].set([...c.map(v => Math.round(255 * v)), Math.round(255 * (q > 2 ? R() : Math.min(1, s)))], 4 * i); for (let e = 0; e < 3; e++) tone[3 * i + e] += c[e] * c[e] * n / all; });
      size[i] = .0280 * Math.min(1.22, Math.max(.88, Math.cbrt(all * NT / N))); const p = J.embed(i); home.set(p, 3 * i); dots.at.iPos.set([...p, 0], 4 * i); halo.at.iPos.set([...p, 0], 4 * i); dots.at.iCol.set([...TINT.slice(3 * i, 3 * i + 3), 255], 4 * i); halo.at.iCol.set([255, 218, 168, 255], 4 * i);
    } }
  const lamps = v1(1); for (const e of [dots, ...dots.children, halo]) e.material.uniforms.uA = lamps;
  const on = (x, y, z) => { const p = new THREE.Vector3(), o = [0, 0, 0]; return () => { p.set(x, y, z).applyEuler(whole.rotation); o[0] = p.x; o[1] = p.y; o[2] = p.z; return o; }; };
  // the kinds by name while they are lit: each word beside a place where that colour is plain, in a colour like it. The colours are ours
  const KEYS = [['surface', 'Surface cells', 'cyn', 'cSurface'], ['parietal', 'Parietal cells', 'amb', 'cParietal'], ['chief', 'Chief cells', 'vio', 'cChief'], ['immune', 'Immune cells', '', 'cImmune'], ['vessel', 'Vessel lining', 'mag', 'cVessel']], word = (k, d) => { const w = T(k); return w === k ? d : w; };
  return Object.assign(set, {
    mood: { top: '#0b0f13', low: '#060709', pool: '#1c262b', size: .95, up: .04 },
    params: { tissue_block: 0, tissue_graph: 0, tissue_mark: 0, tissue_embed: 0 },
    update(S, t) {
      const b = S.tissue_block, g = S.tissue_graph, k = S.tissue_mark, e = S.tissue_embed, q = smooth(prog(b, .46, 1)), fall = prog(e, .40, .62), f2 = fall * fall;
      own.uDepth.value = lerp(.003, D + .01, smooth(prog(b, .08, .60))); own.uThick.value = smooth(prog(b, .09, .40)); own.uLamp.value = (1 - smooth(prog(b, .14, .46))) * (1 - k) * (1 - .8 * prog(g, 0, .7)); const open = 1 - (S.body_a || 0); field.material.uniforms.uOpen.value = open; rims.uLamp.value = own.uLamp.value * Math.min(1, 2.5 * open); own.uQuiet.value = smooth(prog(g, 0, .6)); own.uMark.value = smooth(k); own.uGone.value = e; own.uFar.value = 1 - prog(e, 0, .1);
      root.position.set(0, -.25 * f2, -2.4 * f2); root.scale.setScalar(Math.max(.001, 1 - f2)); root.visible = fall < 1; flesh.visible = b > .02 || g > 0; geo.setDrawRange(0, 3 * (g > .6 ? M.body.near : M.body.tris)); plate.visible = own.uQuiet.value < .985 && e === 0;
      // the glass: straight back out of the block, then round the block's lower edge at the back and in under it
      const a = q * Math.PI / 2, s = lerp(.128, 1.02, q); plate.rotation.x = -a; plate.position.set(-.34 * smooth(prog(q, .3, 1)), -.572 + .012 * q - s * Math.cos(a), -own.uDepth.value - .0015 - .03 * q + s * Math.sin(a)); slide.position.y = -Y0;
      stand.uStand.value = smooth(prog(q, .55, 1)); stand.uUnder.value.set(-plate.position.x, Y0 + s - .36);
      field.material.uniforms.uPic.value = 1 - prog(b, .10, .17); field.visible = own.uLamp.value > .004; cover.material.uniforms.uSweep.value = -2.4 + 5.6 * ((t % 9) / 9);
      const turn = 1 - smooth(prog(g, 0, .8)); whole.rotation.set(turn * (.08 * smooth(b) + .05 * Math.sin(Math.PI * smooth(b))), turn * (.36 * smooth(prog(b, .06, .9)) + .10 * Math.sin(Math.PI * smooth(prog(b, .08, 1)))), 0);
      { const far = -own.uDepth.value - .002; let n = M.reds; while (n > 0 && rc[8 * n - 6] < far) n--; reds.geometry.instanceCount = NC + Math.min(n, Math.round(lerp(M.reds, 100, prog(g, .25, .55)))); reds.visible = flesh.visible; }   // (the deepest go first, unseen)
      mv.uNet.value = Math.max(g, prog(e, 0, .15)); mv.uKinds.value = smooth(k); mv.uEmb.value = e; mv.uBeat.value = (t % 4.6) / 4.6; ties.geometry.instanceCount = C.reach[Math.min(64, Math.ceil(64 * 1.12 * mv.uNet.value) + 1)]; cells.visible = g > .002 || e > 0; ties.visible = g > .002 && e < .26;
const stay = S.tissue_a === undefined ? 1 : S.tissue_a, warm = 1 - smooth(prog(stay, .24, .99)); dots.visible = halo.visible = e > .6;
      mb.uStir.value = (1 - smooth(prog(e, .72, 1))) ** 2; mb.uWarm.value = warm; mb.uAhead.value = stay > .22 ? .07 : 0;
      if (dots.visible) { for (let i = 0; i < NT; i++) { const q = smooth(prog(e, .66 + .006 * (i % 7), .93 + .010 * (i % 7))); dots.at.iPos[4 * i + 3] = lerp(size[i], .022, warm) * q; halo.at.iPos[4 * i + 3] = .05 * q; const free = smooth(prog(e, .86, 1)); for (let k = 0; k < 3; k++) { dots.at.iPos[4 * i + k] = halo.at.iPos[4 * i + k] = home[3 * i + k] + free * SAMPLE.off(i, t, k); halo.at.iCol[4 * i + k] = lerp(158 * Math.sqrt(tone[3 * i + k]), TINT[3 * i + k], warm); } } dots.sent(); halo.sent(); }
    },
    anchors: { mucosa: on(.83, .20, .02), submucosa: on(.83, -.165, .02), muscle: on(.83, -.38, .02), zoom: [.1, .05, .03], vessel: on(.090, -.16, .02), embed: [0, 0, 0], gland: on(.32, .10, .02), slide: on(X1 - .4, Y1 - .3, 0), cSurface: on(.50, .40, .02), cParietal: on(.50, .20, .02), cChief: on(.36, .05, .02), cImmune: on(.585, -.025, .02), cVessel: on(.140, -.17, .02) },
    labels: KEYS.map(([k, d, cls, at], i) => ({ text: () => [word('cells.' + k, d), ''], at, cls, alpha: S => prog(S.tissue_mark, .45 + .08 * i, .65 + .08 * i) * (1 - prog(S.tissue_embed, 0, .06)) })),
    cam: { default: [-14, 10, 3.9, .1, 0, 0], section: [-6, 6, 3.4, 0, 0, 0], slide: [-14, 12, 6.0, -.60, -.03, 0], block: [-26, 20, 3.9, 0, -.05, -.2], zoom: [-4, 5, 2.05, -.22, .02, 0], mark: [8, 5, 2.4, 0, 0, 0], embed: [4, 10, 3.4, 0, -.08, 0] },
    controls: [{ key: 'view', label: T('ctl.view'), options: [['section', T('tissue.v.section')], ['block', T('tissue.v.block')], ['zoom', T('tissue.v.zoom')], ['embed', T('tissue.v.embed')]] }, { key: 'cells', label: T('cells.label'), options: [['stain', T('tissue.c.stain')], ['graph', T('tissue.c.graph')], ['mark', T('tissue.c.mark')]] }],
    explore: c => ({ tissue_block: c.view === 'block' || c.view === 'zoom' ? 1 : 0, tissue_graph: c.cells !== 'stain' || c.view === 'embed' ? 1 : 0, tissue_mark: c.cells === 'mark' || c.view === 'embed' ? 1 : 0, tissue_embed: c.view === 'embed' ? 1 : 0 }),
    api: () => ({ cells: N, links: NL }),
  });
};
SETS.tissue.prep = ms => MODELS.prep('tissue', ms) && CELLS.prep(ms);
