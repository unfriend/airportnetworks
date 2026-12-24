// genome: your chromosomes, one of each (src/SPEC.md, section 4; notes/genome.md). Each is one long thread, wound up in loops round a slowly winding axis, nipped in at its centromere, to scale in length;
// a gene lies on that thread where it lies on the human genome (GRCh38). At the start the thread runs straight up and down, as the chapter before left it; then it is reeled in.
//   genome_all   the thread we came on is wound up into chromosome 15, and the other 23 beside it    genome_bap   the genes the followed substance touches light up, from CYP1A1 outwards
//   genome_few   the three genes of raspberry ketone    genome_gene   CASP3 and its enzyme    genome_casp   everything that touches it    genome_two   des and zea, and the genes of each
//   genome_who   whose genes `genome_bap` lights: a number in WHO (explore mode)
SETS.genome = K => {
  const set = K.newSet('genome'), f = FX.of(set), A = STAND(K, set), C = EXPO.colours, J = EXPO.join, G = EXPO.genes(), SU = EXPO.subs(), V = (...a) => new THREE.Vector3(...a), V4 = (...a) => ({ value: new THREE.Vector4(...a) }), F1 = v => ({ value: v }), PI = Math.PI, NC = 24;
  const st = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, mix = (a, b, x) => a + (b - a) * x, rgb = c => `vec3(${FX.lin(c).map(x => x.toFixed(4)).join(', ')})`, clamp = x => Math.max(0, Math.min(1, x));
  let sd = 5; const rnd = () => (sd = (sd * 48271) % 2147483647) / 2147483647;
  // where each stands: an arc round the viewer, all centromeres at one height; the short arm up, the long one hanging down
  const SY = 1.2 / 249e6, ARC = 1.5, STEP = .0855 / ARC, RAD = .029, YC = .03, HOME = G.ix.get('CYP1A1'), C15 = 14, CASP = G.ix.get('CASP3'), WHO = ['bap', 'caffeine', 'limonene', 'pill', 'des', 'zea', 'ozone', 'endrin'], RASP = SU.label.findIndex(s => s === 'raspberry ketone');
  const ax = c => ARC * Math.sin((c - 11.5) * STEP), az = c => -.34 + ARC * (1 - Math.cos((c - 11.5) * STEP));
  // the way of the thread: round and round the axis, and on that way in small loops of its own, one side of each deep in the rope and the other out on its skin (as chromatin hangs in loops on its scaffold)
  const TURN = 84, SEG = 27, WIDE = .0046, noise = (x, k) => Math.sin(x * 1.0 + k) * .5 + Math.sin(x * 2.17 + 2.1 * k) * .3 + Math.sin(x * 4.3 + 3.7 * k) * .2;
  const P = V(), out = V(); let deepAt = 1;
  function at(c, bp) {
    const y = (bp - G.cen[c]) * SY, L = G.len[c] * SY, y0 = bp * SY, end = Math.min(y0, L - y0), k = c * 1.7 + 1, a = 2 * PI * TURN * y, pinch = 1 - .60 * Math.exp(-Math.pow(y / .021, 2)), cap = Math.sqrt(Math.max(0, 1 - Math.pow(1 - Math.min(1, end / .026), 2)));
    const env = RAD * pinch * (.34 + .66 * cap) * (1 + .10 * noise(y * 34, k)), ph = 3.31 * a + 2.0 * noise(a * .21, k + 2), rho = .0122 * (1 + .40 * noise(a * .47, k + 4)) * (.4 + .6 * cap) * pinch, big = Math.max(0, noise(a * .113, k + 5) - .5) * 1.0, deep = .80 + .22 * Math.cos(ph + 1.3 * noise(a * .33, k)) + big * (.5 + .5 * Math.cos(ph));
    const r = env * deep, t = a + 1.4 * noise(a * .17, k + 3) + rho / RAD * Math.sin(ph) / Math.max(.6, deep), w = .0062 * pinch * cap, tw = y * 78 + k;
    out.set(Math.cos(t), 0, Math.sin(t)); P.set(ax(c) + w * Math.cos(tw) + r * out.x, YC - y + rho * Math.cos(ph) + .004 * noise(a * .6, k + 1), az(c) + w * Math.sin(tw) + r * out.z); deepAt = deep; return P;
  }
  const N = [], M0 = []; let all = 0; for (let c = 0; c < NC; c++) { N.push(Math.round(G.len[c] * SY * TURN * SEG)); M0.push(all); all += N[c] + 1; }
  const mid = c => (c === C15 ? G.pos[HOME] : G.cen[c]), ixOf = (c, bp) => bp / G.len[c] * N[c], pts = new Float32Array(3 * all), arc = new Float32Array(all), KEY = FX.KEY;   // (arc: how far along its own thread each point lies, from the place it is reeled in at)
  for (let c = 0; c < NC; c++) { let l = 0; const m = ixOf(c, mid(c)), i0 = Math.floor(m), u = m - i0, o = M0[c]; for (let i = 0; i <= N[c]; i++) { const j = 3 * (o + i); at(c, i / N[c] * G.len[c]); pts[j] = P.x; pts[j + 1] = P.y; pts[j + 2] = P.z; if (i) l += Math.hypot(pts[j] - pts[j - 3], pts[j + 1] - pts[j - 2], pts[j + 2] - pts[j - 1]); arc[o + i] = l; } const l0 = mix(arc[o + i0], arc[o + i0 + 1], u); for (let i = 0; i <= N[c]; i++) arc[o + i] -= l0; }
  // ---- the threads: a ribbon of two corners a point, turned to the eye and lit as a round cord of small beads
  const geo = new THREE.BufferGeometry(), warm = new Uint8Array(4 * 2 * all); {
    const pos = new Float32Array(6 * all), tan = new Int8Array(8 * all), aux = new Uint8Array(8 * all), len = new Float32Array(2 * all), ix = new Uint32Array(6 * (all - NC)); let q = 0; const T = V();
    for (let c = 0; c < NC; c++) for (let i = 0; i <= N[c]; i++) {
      const j = M0[c] + i, a = 3 * (M0[c] + Math.max(0, i - 1)), b = 3 * (M0[c] + Math.min(N[c], i + 1)); at(c, i / N[c] * G.len[c]); const ao = Math.max(.08, clamp((deepAt - .56) / .44)), sun = clamp(.50 + .85 * (out.x * KEY[0] + out.z * KEY[2])) * (.30 + .70 * ao);
      T.set(pts[b] - pts[a], pts[b + 1] - pts[a + 1], pts[b + 2] - pts[a + 2]).normalize(); for (let s = 0; s < 2; s++) { const v = 2 * j + s; pos[3 * v] = P.x; pos[3 * v + 1] = P.y; pos[3 * v + 2] = P.z; aux[4 * v] = c; aux[4 * v + 1] = 255 * ao; aux[4 * v + 2] = 255 * sun; len[v] = arc[j]; tan[4 * v] = 127 * T.x; tan[4 * v + 1] = 127 * T.y; tan[4 * v + 2] = 127 * T.z; tan[4 * v + 3] = s ? 127 : -127; }
      if (i < N[c]) { const v = 2 * j; ix[q++] = v; ix[q++] = v + 2; ix[q++] = v + 1; ix[q++] = v + 1; ix[q++] = v + 2; ix[q++] = v + 3; }
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('aT', new THREE.BufferAttribute(tan, 4, true)); geo.setAttribute('aX', new THREE.BufferAttribute(aux, 4, true)); geo.setAttribute('aS', new THREE.BufferAttribute(len, 1)); geo.setAttribute('aW', new THREE.BufferAttribute(warm, 4, true)); geo.setIndex(new THREE.BufferAttribute(ix, 1)); geo.boundingSphere = new THREE.Sphere(V(), 9);
  }
  // how far each is reeled in: uUp, uDn: the place where the upper and the lower end of the thread leave the coil, and how much thread that is from the middle. uMove: the shift of the one we came with, the time
  const ends4 = () => ({ value: Array.from({ length: NC }, () => new THREE.Vector4(0, 0, 0, 1e9)) }), uUp = ends4(), uDn = ends4(), uAx = { value: Array.from({ length: NC }, (_, c) => new THREE.Vector4(ax(c), az(c), 0, 0)) }, uMove = V4(0, 0, 0, 0), uWay = V4(1, 1, 0, 1), uLit = V4(0, 0, 0, 0), uLit2 = V4(0, 0, 0, 0);
  const uTone = { value: Array.from({ length: NC }, (_, c) => V(...FX.lin(['#6f7fae', '#8a7bb0', '#a08aa6', '#7a86a6'][(c * 3 + (c >> 2)) % 4]))) }, wound = { uUp, uDn, uAx, uMove, uTone, uWay, uLit, uLit2 };
  const WIND = `
uniform vec4 uUp[24], uDn[24], uAx[24], uMove, uWay, uLit, uLit2; uniform vec3 uTone[24];
vec3 gSway(vec3 p, float c) { float a = 0.42 * uMove.w + 1.9 * c; p.x += 0.0030 * sin(a + 1.6 * p.y) * (0.3 + abs(p.y)); p.z += 0.0040 * cos(0.8 * a + 1.3 * p.y) * (0.3 + abs(p.y)); return p; }
// the point that lies s along thread c from the place it is reeled in at, and wound up lies at p: where it is now. w: 1 on the straight thread
vec3 gWind(vec3 p, float s, int c, out float w) {
  vec4 e = s < 0.0 ? uUp[c] : uDn[c]; float over = abs(s) - e.w; w = 0.0;
  if (over > 0.0) { float k = exp(-over / 0.07); p = vec3(mix(uAx[c].x, e.x, k), e.y + (s < 0.0 ? over : -over), mix(uAx[c].y, e.z, k)); w = 1.0 - exp(-over / 0.012); }
  if (c == 14) p += uMove.xyz; return gSway(p, float(c)) * vec3(1.0) + (c == 14 ? (p - gSway(p, 14.0)) * uWay.w : vec3(0.0)); }
`;
  const strand = new THREE.Mesh(geo, FX.solid(set, { geo, rough: .66, wrap: .18, uniforms: wound, head: `#ifdef attribute
attribute vec4 aT, aX, aW; attribute float aS; float vWay;
${WIND}
#endif
varying vec3 vSd, vFc, vWm; varying vec2 vX;`, move: `
  { int c = int(aX.x * 255.0 + 0.5); float w; vec3 Q = gWind(position, aS, c, w), T = normalize(mix(aT.xyz, vec3(0.0, -1.0, 0.0), w)), E = normalize(fxEye() - Q), sd = cross(E, T); float sl = length(sd); sd /= max(sl, 1e-4);
    float mine = c == 14 ? uWay.x : 0.0, r = mix(${WIDE} * mix(0.55, 1.0, smoothstep(0.10, 0.55, sl)) * mix(1.0, 0.55, w), 0.004, mine * w), px = fxWide(fxClip(Q)), rr = max(r, 0.6 * px); p = Q + sd * (sign(aT.w) * rr); vSd = sd; vFc = cross(T, sd); vFc *= dot(vFc, E) < 0.0 ? -1.0 : 1.0; n = vFc; vX = vec2(sign(aT.w), aS / 0.0072);
    vWay = (c == 14 ? 1.0 : uWay.y) * (1.0 - smoothstep(0.75, 1.10, abs(Q.y)) * w); on = vWay > 0.004 ? 1.0 : 0.0; float run = smoothstep(0.0, 0.10, uLit.x * 1.15 - aW.y - 0.02);
    vCol.rgb = mix(uTone[c] * uWay.z, ${rgb(C.dna)}, mine * w); vBake = vec4(mix(aX.yz, vec2(1.0), w), 0.0, 0.0); vWm = ${rgb(C.bap)} * (aW.x * run * uLit2.x) + ${rgb(C.thread)} * (aW.z * uLit.z * 0.8); }`, last: 'vOn *= vWay;',
    body: 'float x = clamp(vX.x, -1.0, 1.0), z = sqrt(1.0 - x * x), u = vX.y * 6.2832 + 1.5 * x; m.n = normalize(vSd * x + vFc * z + normalize(cross(vSd, vFc)) * (0.62 * sin(u))); m.open *= (1.0 - 0.60 * x * x) * (0.78 + 0.22 * cos(u)); m.sun *= 1.0 - 0.35 * x * x; m.emi += vWm;' }));
  strand.frustumCulled = false; strand.name = 'threads'; set.group.add(strand);
  // ---- every gene a small bead on its thread; those whose light matters less in the later pictures come last, so that they can be left out there
  const placed = []; for (let i = 0; i < G.G; i++) if (G.chr[i] < NC) placed.push(i); { const h = i => (i * 7919) % 10007; placed.sort((a, b) => h(a) - h(b) || a - b); }
  const NG = placed.length, FEWER = 9000, where = new Float32Array(3 * G.G), iS = new Float32Array(NG), iLit = new Uint8Array(4 * NG), slot = new Int32Array(G.G).fill(-1);
  const beads = A.beads(NG, { rough: .45, glow: 1.5, minPx: .5, uniforms: wound, head: '#ifdef attribute\nattribute vec4 iLit; attribute float iS;\n' + WIND + '#endif\n', move: `
  { int c = int(iAux.y * 255.0 + 0.5); float w; P = gWind(iPos.xyz, iS, c, w); col = uTone[c] * (1.5 * uWay.z); lit = 0.0; shade = 0.9 * iAux.w; r = 0.0029 * (gl_InstanceID < ${FEWER} ? 1.0 : 1.0 - uLit2.y);
    float d = uLit.x * 1.15 - iLit.x, b = clamp(d / 0.05, 0.0, 1.0) * iAux.z, sp = b * (1.0 - smoothstep(0.02, 0.13, d)) * step(uLit.x, 0.999); col = mix(col, mix(${rgb('#ff7422')}, ${rgb('#ffc890')}, sp), b); lit = b * (0.34 + 0.6 * sp); shade = mix(shade, 1.0, 0.7 * b); r *= 1.0 + 0.30 * b + 0.7 * sp;
    float few = uLit.y * step(0.9, iLit.y), gold = uLit.z * step(0.9, iLit.z); col = mix(mix(col, ${rgb('#eaf3ff')}, few), ${rgb('#ffdf9a')}, gold); lit = max(lit, max(few, gold)); r = mix(r, 0.0072, max(few, gold));
    if (iLit.w > 0.0 && uLit.w > 0.0) { col = mix(col, iLit.w < 0.4 ? ${rgb(C.des)} : iLit.w < 0.8 ? ${rgb(C.zea)} : ${rgb('#ffe3b0')}, uLit.w); lit = max(lit, 0.75 * uLit.w); r = mix(r, iLit.w > 0.8 ? 0.0062 : 0.0042, uLit.w); }
    r *= 1.0 - w; on *= c == 14 || uWay.y > 0.5 ? 1.0 : 0.0; }`, last: 'vOn *= iAux.y * 255.0 > 13.5 && iAux.y * 255.0 < 14.5 ? 1.0 : uWay.y;' });
  { const g = beads.geometry; g.setAttribute('position', new THREE.Float32BufferAttribute([-1.7321, -1, 0, 1.7321, -1, 0, 0, 2, 0], 3)); g.setIndex([0, 1, 2]);   // (one triangle round the disc: 22,700 beads cost half as many corners so)
    const ch = beads.at.iAux, hx = ax(C15); at(C15, G.pos[HOME]); const hy = P.y;
    placed.forEach((g, i) => { const c = G.chr[g]; slot[g] = i; at(c, G.pos[g]); const o = .8 * WIDE, x = P.x + out.x * o, z = P.z + out.z * o; where[3 * g] = x; where[3 * g + 1] = P.y; where[3 * g + 2] = z; beads.put(i, x, P.y, z, .003, '#ffffff', 0); const q = ixOf(c, G.pos[g]), i0 = Math.min(N[c] - 1, Math.floor(q)); iS[i] = mix(arc[M0[c] + i0], arc[M0[c] + i0 + 1], q - i0);
      const d = c === C15 ? Math.abs(P.y - hy) * .5 : .10 + Math.abs(ax(c) - hx) * .55 + Math.abs(P.y - YC) * .32; iLit[4 * i] = Math.min(255, 255 * d); ch[4 * i + 1] = c; ch[4 * i + 3] = 255 * Math.max(.15, clamp((deepAt - .56) / .44)); });
    for (let c = 0; c < NC; c++) for (let i = 0; i <= N[c]; i++) { const j = M0[c] + i, y = pts[3 * j + 1], d = c === C15 ? Math.abs(y - hy) * .5 : .10 + Math.abs(ax(c) - hx) * .55 + Math.abs(y - YC) * .32; warm[8 * j + 1] = warm[8 * j + 5] = Math.min(255, 255 * d); } }
  { const L = new THREE.InstancedBufferAttribute(iLit, 4, true); beads.geometry.setAttribute('iLit', L); beads.geometry.setAttribute('iS', new THREE.InstancedBufferAttribute(iS, 1)); }
  const spot = g => [where[3 * g], where[3 * g + 1], where[3 * g + 2]], mark = (list, k, v) => { for (const g of list) if (slot[g] >= 0) iLit[4 * slot[g] + k] = v; };
  const few = Array.from(G.of(RASP)), dg = G.of(EXPO.ids.des), zg = G.of(EXPO.ids.zea), both = new Set(zg); mark(few, 1, 255); mark([CASP], 2, 255); mark(dg, 3, 70); mark(zg, 3, 160); mark(Array.from(dg).filter(g => both.has(g)), 3, 255);
  // near a lit gene the thread takes up its light
  const halo = (g, k, v) => { if (slot[g] < 0) return; const c = G.chr[g], m = Math.round(ixOf(c, G.pos[g])); for (let d = -4; d <= 4; d++) { const i = m + d; if (i < 0 || i > N[c]) continue; const j = 8 * (M0[c] + i) + k, w = Math.min(255, warm[j] + v * Math.exp(-d * d / 5)); warm[j] = warm[j + 4] = w; } };
  halo(CASP, 2, 255); let whose = -1; const ch = beads.at.iAux;
  function follow(k) { whose = k; for (let i = 0; i < NG; i++) ch[4 * i + 2] = 0; for (let j = 0; j < warm.length; j += 4) warm[j] = 0; const list = G.of(EXPO.ids[WHO[k]]); for (let q = 0; q < list.length; q++) { const g = list[q]; if (slot[g] >= 0) ch[4 * slot[g] + 2] = 255; halo(g, 0, 70); } beads.geometry.attributes.iAux.needsUpdate = true; geo.attributes.aW.needsUpdate = true; }
  follow(0); beads.sent();

  // ---- threads of light: from a molecule to a gene
  const sqrtB = (o, i, c, l) => { for (let k = 0; k < 3; k++) o[4 * i + k] = 255 * Math.sqrt(Math.min(1, c[k])); o[4 * i + 3] = 255 * l; };
  // way(s, o): the thread's place at s, 0 the molecule, 1 the gene
  function bend(e, i0, n, way, w, col, light, seed, chr) { const T = e.at, a = V(), b = V(), c = V(), d = V(), e0 = V(); for (let k = 0; k < n; k++) { const s0 = k / n, s1 = (k + 1) / n, i = i0 + k; way(s0, a); way(s1, b); way(Math.max(0, s0 - .5 / n), c); way(Math.min(1, s0 + .5 / n), d); e0.subVectors(d, c).normalize(); T.iTa[3 * i] = e0.x; T.iTa[3 * i + 1] = e0.y; T.iTa[3 * i + 2] = e0.z; way(Math.max(0, s1 - .5 / n), c); way(Math.min(1, s1 + .5 / n), d); e0.subVectors(d, c).normalize(); T.iTb[3 * i] = e0.x; T.iTb[3 * i + 1] = e0.y; T.iTb[3 * i + 2] = e0.z;
    T.iA[4 * i] = a.x; T.iA[4 * i + 1] = a.y; T.iA[4 * i + 2] = a.z; T.iA[4 * i + 3] = w; T.iB[4 * i] = b.x; T.iB[4 * i + 1] = b.y; T.iB[4 * i + 2] = b.z; T.iB[4 * i + 3] = w; sqrtB(T.iCol, i, col, light); T.iAux[4 * i] = Math.round(255 * s0); T.iAux[4 * i + 1] = Math.round(255 * s1); T.iAux[4 * i + 2] = 255 * seed; T.iAux[4 * i + 3] = chr; } }
  const TIE = { head: '#ifdef attribute\n' + WIND + '#endif\n', uniforms: wound }, SWAYS = 'float kk = mix(s2.x, s2.y, k); { float cc = iAux.w * 255.0; A = mix(A, gSway(A, cc), s2.x); B = mix(B, gSway(B, cc), s2.y); }';
  const bezier = (a, b, up, side) => { const m1 = V(mix(a[0], b[0], .25) + side, mix(a[1], b[1], .10) - up, mix(a[2], b[2], .3) + .10), m2 = V(mix(a[0], b[0], .9) + .2 * side, mix(a[1], b[1], .8) - .3 * up, b[2] + .22); return (s, o) => { const u = 1 - s, k0 = u * u * u, k1 = 3 * u * u * s, k2 = 3 * u * s * s, k3 = s * s * s; o.set(k0 * a[0] + k1 * m1.x + k2 * m2.x + k3 * b[0], k0 * a[1] + k1 * m1.y + k2 * m2.y + k3 * b[1], k0 * a[2] + k1 * m1.z + k2 * m2.z + k3 * b[2]); }; };
  const HANG = [.40, .47, .12], NF = 26, threads3 = A.threads(NF * 4, Object.assign({}, TIE, { light: .9, minPx: .7, pulse: [.10, 1, 60, 1.6], move: SWAYS + 'light *= iAux.z > 0.9 ? uLit2.w : uLit2.z;' }));
  few.forEach((g, i) => bend(threads3, i * NF, NF, bezier(HANG, spot(g), .02 + .05 * i, 0), .0013, FX.lin('#cfe0ff'), .75, .2 + .23 * i, G.chr[g])); at(C15, G.pos[HOME]); bend(threads3, 3 * NF, NF, bezier(HANG, spot(HOME), .04, .05), .0016, FX.lin(C.bap), .8, 1, C15); threads3.sent();
  // CASP3 and the 1,701 substances that touch it: a comet's tail that turns as it falls in
  const at0 = spot(CASP), touch = G.touching(CASP), NT = touch.length, KS = 9, AXD = V(.66, .47, .58).normalize(), B1 = V().crossVectors(V(0, 1, 0), AXD).normalize(), B2 = V().crossVectors(AXD, B1), comet = A.threads(NT * KS, Object.assign({}, TIE, { light: 1, minPx: .55, pulse: [.16, 1, 90, 2.2], move: SWAYS + 'light *= mix(1.0, 0.10, smoothstep(0.35, 1.0, kk));' })), cloud = [], dir = V();
  { let z0, th, ph, ro; const way = (s, o) => { const u = 1 - s, a = th * (1 - .80 * s * (2 - s)), p = ph + 1.5 * s * s, r = ro * Math.pow(u, 1.15); dir.copy(AXD).multiplyScalar(Math.cos(a)).addScaledVector(B1, Math.sin(a) * Math.cos(p)).addScaledVector(B2, Math.sin(a) * Math.sin(p)); o.set(at0[0] + dir.x * r, at0[1] + dir.y * r, at0[2] + dir.z * r); };
    for (let j = 0; j < NT; j++) { const u = (j + .5) / NT; ph = j * 2.39996; let tries = 0; do { th = Math.acos(1 - Math.min(1, u + .3 * (rnd() - .5) * (tries > 0)) * (1 - Math.cos(1.45))); ro = .26 + .98 * Math.pow(rnd(), .75) * (1 - .25 * th); way(0, P); if (tries++) ph += .4; z0 = -.34 + ARC * (1 - Math.sqrt(Math.max(0, 1 - P.x * P.x / ARC / ARC))) + .09; } while (tries < 40 && (P.length() > 1.05 || P.z < z0 || Math.hypot(P.x, P.y - .25, P.z - 2.4) < 1.2)); const s = touch[j], c = FX.lin(EXPO.fams[SU.fam[s]] ? EXPO.fams[SU.fam[s]].col : '#b9bcc4'); cloud.push({ s, p: [P.x, P.y, P.z], c, d: ro }); bend(comet, j * KS, KS, way, .0009, c, .34, rnd(), 3); } comet.sent(); }
  // their molecules: those nearest to us atom by atom, the rest a point each
  const near = cloud.map((c, i) => i).filter(i => MOL.of(cloud[i].s)).sort((a, b) => cloud[b].p[2] - cloud[a].p[2]), show = []; for (const i of near) { if (show.length >= 90) break; const p = cloud[i].p, m = MOL.of(cloud[i].s); if (m.n < 5 || m.n > 26) continue; if (!show.some(q => Math.hypot(p[0] - cloud[q].p[0], p[1] - cloud[q].p[1], p[2] - cloud[q].p[2]) < .085)) show.push(i); }
  let na = NT - show.length; for (const i of show) { const m = MOL.of(cloud[i].s); na += m.n + m.b.length / 2; }
  const PER = .0072, dust = A.beads(na, { rough: .45, wrap: .25, coat: .2, uniforms: wound, head: '#ifdef attribute\nattribute vec4 iMid;\n' + WIND + '#endif\n', move: `{ float gr = smoothstep(0.0, 0.30, uLit.z * 1.25 - iAux.y * 0.9); r *= gr; float a = 0.35 * uMove.w * (0.6 + 0.8 * iAux.z) + 40.0 * iAux.z, cs = cos(a), sn = sin(a); vec3 q = (P - iMid.xyz) * gr; q = vec3(cs * q.x + sn * q.z, q.y, cs * q.z - sn * q.x); P = iMid.xyz + q; }` });
  { const iMid = new Float32Array(4 * na), isShown = new Set(show); let i = 0; const put = (c, x, y, z, r, col, lit, h) => { dust.put(i, x, y, z, r, col, lit); iMid[4 * i] = c.p[0]; iMid[4 * i + 1] = c.p[1]; iMid[4 * i + 2] = c.p[2]; dust.at.iAux[4 * i + 1] = 255 * clamp((c.d - .2) / 1.05); dust.at.iAux[4 * i + 2] = 255 * h; i++; };
    cloud.forEach((c, k) => { const h = (k * 37 % 256) / 256; if (!isShown.has(k)) return put(c, ...c.p, .0042, c.c, .35, h); const m = MOL.of(c.s), s = m.r * PER, tint = c.c; for (let q = 0; q < m.n; q++) put(c, c.p[0] + s * m.x[3 * q], c.p[1] + s * m.x[3 * q + 1], c.p[2] + s * m.x[3 * q + 2], .0056 * MOL.size(m.z[q]), MOL.colour(m.z[q], tint), .06, h); for (let q = 0; q < m.b.length; q += 2) { const a = 3 * m.b[q], b = 3 * m.b[q + 1]; put(c, c.p[0] + s * .5 * (m.x[a] + m.x[b]), c.p[1] + s * .5 * (m.x[a + 1] + m.x[b + 1]), c.p[2] + s * .5 * (m.x[a + 2] + m.x[b + 2]), .0030, tint, .06, h); } });
    A.attr(dust, 'iMid', 4, iMid); dust.sent(); }
  // des and zea, and the genes of each: thread by thread
  const KT = 10, ties = A.threads((dg.length + zg.length) * KT, Object.assign({}, TIE, { light: 1, minPx: .6, pulse: [.12, 1, 90, 1.4], move: SWAYS + 'light *= mix(1.0, 0.45, smoothstep(0.6, 1.0, kk));' }));
  { let i = 0; for (const [L, k, c, m] of [[dg, 'des', C.des, both], [zg, 'zea', C.zea, new Set(dg)]]) for (const g of L) { if (slot[g] < 0) continue; const a = J.pair[k].at, h = rnd(), t = rnd() * 6.283; bend(ties, i, KT, bezier([a[0] + .10 * Math.cos(t), a[1] - .06 + .05 * Math.sin(t), a[2] + .03 * Math.sin(2 * t)], spot(g), .10 * h, .12 * (rnd() - .5)), .0010, FX.lin(c), m.has(g) ? .62 : .16, h, G.chr[g]); i += KT; } ties.geometry.instanceCount = i; ties.sent(); }

  // ---- the molecules, the enzyme, the light at the gene we came to
  const lamp = A.glow(4, { light: 1 }), H = {}; for (const k of WHO) H[k] = MOL.hero(K, set, k);
  const enz = new THREE.Mesh(MODELS.geo('genome', 'casp'), FX.solid(set, { geo: MODELS.geo('genome', 'casp'), wrap: .22, grain: { tile: 5, scale: .55, bump: .22, col: .1, rough: .12 } })); enz.frustumCulled = false; set.group.add(enz); const ER = .072 / MODELS.meta('genome').casp.r, EAT = [at0[0] - .15, at0[1] + .02, at0[2] + .26];
  const pic = new THREE.Group(), rm = MOL.of(RASP), RR = .105; set.group.add(pic); { const n = rm.n, m = rm.b.length / 2, col = FX.lin('#c4446c'), b = A.beads(n, { rough: .38, wrap: .15, coat: .45, split: false }, pic), cyl = new THREE.CylinderGeometry(.5, .5, 1, 12, 1, true), sticks = A.copies(cyl, m, { rough: .4, wrap: .15, col: '#ffffff' }, pic), a = V(), q = V(), d = V(), u = new THREE.Quaternion();
    for (let i = 0; i < n; i++) b.put(i, rm.x[3 * i], rm.x[3 * i + 1], rm.x[3 * i + 2], .098 * MOL.size(rm.z[i]), MOL.colour(rm.z[i], col), 0); for (let i = 0; i < m; i++) { a.fromArray(rm.x, 3 * rm.b[2 * i]); q.fromArray(rm.x, 3 * rm.b[2 * i + 1]); d.subVectors(q, a); const l = d.length(); u.setFromUnitVectors(V(0, 1, 0), d.normalize()); a.add(q).multiplyScalar(.5); sticks.put(i, a.x, a.y, a.z, l, '#d9a3b4'); sticks.geometry.attributes.iQuat.array.set([u.x, u.y, u.z, u.w], 4 * i); } cyl.scale(.36, 1, .36); sticks.geometry.setAttribute('position', cyl.attributes.position); b.sent(); sticks.sent(); }
  // the ends of what is reeled in so far, looked up on the thread itself
  function ends(c, w) { const m = ixOf(c, mid(c)), l = st(0, .05, w); for (let k = 0; k < 2; k++) { const x = Math.max(0, Math.min(N[c] - .001, k ? m + w * (N[c] - m + 1) : m - w * (m + 1))), i = Math.floor(x), q = x - i, j = 3 * (M0[c] + i), o = M0[c] + i, u = (k ? uDn : uUp).value[c]; u.set(mix(ax(c), mix(pts[j], pts[j + 3], q), l), mix(pts[j + 1], pts[j + 4], q), mix(az(c), mix(pts[j + 2], pts[j + 5], q), l), w >= 1 ? 1e9 : Math.abs(mix(arc[o], arc[o + 1], q))); } }
  const h15 = (() => { const x = ixOf(C15, G.pos[HOME]), i = Math.floor(x), j = 3 * (M0[C15] + i), q = x - i; return [mix(pts[j], pts[j + 3], q), mix(pts[j + 1], pts[j + 4], q), mix(pts[j + 2], pts[j + 5], q)]; })(); let last = -1;
  return Object.assign(set, {
    params: { genome_all: 0, genome_bap: 0, genome_few: 0, genome_gene: 0, genome_casp: 0, genome_two: 0, genome_who: 0 },
    mood: { top: '#12122a', low: '#090914', pool: '#3a3763', size: .95, up: .08 },
    update(S, t) {
      const e = S.genome_all, b = S.genome_bap, fw = S.genome_few, cs = S.genome_casp, gn = Math.max(S.genome_gene, st(0, .1, cs)), two = S.genome_two, who = Math.round(S.genome_who); f.gain(1.25, .85, .8, 1.05); f.fog(3.2, .7); if (who !== whose && WHO[who]) follow(who);
      if (e !== last) { for (let c = 0; c < NC; c++) ends(c, st(0, 1, clamp((e - .04 - (c === C15 ? 0 : .10 + .018 * Math.abs(c - C15))) / .60))); last = e; }
      const go = 1 - st(.22, .80, e), li = st(0, .05, e), hx = mix(mix(ax(C15), h15[0], li) - h15[0] * 0, 0, 0); uMove.value.set(-mix(ax(C15), h15[0], li) * go, -h15[1] * go, -mix(az(C15), h15[2], li) * go, t); uWay.value.set(1 - st(.35, .9, e), st(.06, .40, e), 1 - .55 * Math.max(st(0, .5, two), .55 * st(0, 1, fw), .45 * cs), 0);
      uLit.value.set(b, fw, Math.max(cs, gn), two); uLit2.value.set(.075 * (1 - fw), Math.max(st(0, .5, fw), st(0, .3, cs), st(0, .3, two)), st(.12, .5, fw), st(0, .06, b) * (who === 0 ? 1 : 0)); beads.geometry.instanceCount = uLit2.value.y >= 1 ? FEWER : NG;
      const lx = hx * (1 - go) + mix(ax(C15), h15[0], li) * (1 - go), ly = h15[1] * (1 - go), lz = mix(az(C15), h15[2], li) * (1 - go), quiet = 1 - Math.max(st(0, .4, fw), st(0, .3, gn), st(0, .3, two)); lamp.put(0, lx, ly, lz, .085, C.bap, .75 * (1 - .8 * st(.4, 1, e)) * quiet); lamp.put(1, lx, ly, lz + .004, .020, '#ffe2c0', .9 * quiet); lamp.put(2, at0[0], at0[1], at0[2] + .01, .05 + .05 * cs, C.thread, .55 * gn * (1 - two)); lamp.put(3, ...at0, .02, '#fff0d0', .8 * gn * (1 - two)); lamp.sent();
      for (const k of WHO) if (k !== 'des' && k !== 'zea') { H[k].put(HANG[0], HANG[1], HANG[2], .125, WHO[who] === k ? st(0, .10, b) : 0); H[k].tumble(t); }
      for (const k of ['des', 'zea']) { const p = J.pair[k], m = WHO[who] === k ? st(0, .10, b) * (1 - two) : 0; if (m > two) H[k].put(HANG[0], HANG[1], HANG[2], .125, m); else H[k].put(p.at[0], p.at[1], p.at[2], p.r, st(0, .45, two)); H[k].tumble(t); }
      const r = RR * st(0, .35, fw); pic.visible = r > 1e-4; if (pic.visible) { pic.position.set(HANG[0], HANG[1], HANG[2]); pic.scale.setScalar(r); pic.rotation.set(.3 * Math.sin(.3 * t + 1), .5 * Math.sin(.22 * t + 2) + .2, .15 * Math.sin(.2 * t), 'YXZ'); }
      threads3.visible = fw > 0 || b > 0; comet.visible = dust.visible = cs > 0; comet.material.uniforms.uGrow.value = st(.22, 1, cs); ties.visible = two > 0; ties.material.uniforms.uGrow.value = st(.25, 1, two);
      const en = ER * st(.1, .8, gn) * (1 - st(0, .4, two)); enz.visible = en > 1e-5; if (enz.visible) { enz.position.set(EAT[0], EAT[1], EAT[2]); enz.scale.setScalar(en); enz.rotation.set(.12 * Math.sin(.4 * t), .35 * Math.sin(.21 * t), .3 + .08 * Math.sin(.3 * t)); }
    },
    anchors: { core: () => [0, 0, 0], casp: () => at0, enzyme: () => EAT, home: () => [lamp.at.iPos[0], lamp.at.iPos[1], lamp.at.iPos[2]], hang: () => HANG }, labels: [],
    cam: { default: [0, 6, 2.9, 0, 0, 0], join: J.gene.view, all: [0, 6, 2.6, .02, .02, -.1], casp: [16, 6, 1.45, at0[0] + .28, at0[1] + .26, at0[2] + .15], pair: J.pair.view },
    controls: [],
  });
};
SETS.genome.prep = ms => MODELS.prep('heroes genes genome mols subs', ms);
