// genome: your chromosomes, one of each (src/SPEC.md, section 4; notes/genome.md). Each is one long thread, wound up: a coil of loops round a slowly winding axis, nipped in at its centromere, to scale in
// length. A gene lies on that thread where it lies on the human genome (GRCh38). At the start the thread runs straight up and down, as the chapter before left it; then it is wound up.
SETS.genome = K => {
  const set = K.newSet('genome'), f = FX.of(set), A = STAND(K, set), C = EXPO.colours, J = EXPO.join, G = EXPO.genes(), V = (...a) => new THREE.Vector3(...a), V4 = (...a) => ({ value: new THREE.Vector4(...a) }), F1 = v => ({ value: v }), PI = Math.PI, NC = 24;
  const st = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, mix = (a, b, x) => a + (b - a) * x, rgb = c => `vec3(${FX.lin(c).map(x => x.toFixed(4)).join(', ')})`;
  let sd = 5; const rnd = () => (sd = (sd * 48271) % 2147483647) / 2147483647;
  // where each stands: an arc round the viewer, all centromeres at one height; the short arm up, the long one hanging down
  const SY = 1.2 / 249e6, ARC = 1.5, STEP = .0855 / ARC, RAD = .0275, YC = .03, HOME = G.ix.get('CYP1A1'), C15 = 14, CASP = G.ix.get('CASP3');
  const ax = c => ARC * Math.sin((c - 11.5) * STEP), az = c => -.34 + ARC * (1 - Math.cos((c - 11.5) * STEP)), yOf = (c, bp) => YC + (G.cen[c] - bp) * SY;
  // the thread of one chromosome: W points a million bases. at(c, bp): its place, and its way out from the axis
  const TURN = 150, SEG = 15, DS = .0098, WIDE = .0031, noise = (x, k) => Math.sin(x * 1.0 + k) * .5 + Math.sin(x * 2.17 + 2.1 * k) * .3 + Math.sin(x * 4.3 + 3.7 * k) * .2;
  const P = V(), out = V();
  function at(c, bp, o = P) {
    const y = (bp - G.cen[c]) * SY, L = G.len[c] * SY, y0 = bp * SY, end = Math.min(y0, L - y0), k = c * 1.7 + 1, a = 2 * PI * TURN * y, pinch = 1 - .56 * Math.exp(-Math.pow(y / .017, 2)), cap = Math.sqrt(Math.max(0, 1 - Math.pow(1 - Math.min(1, end / .026), 2)));
    const env = RAD * pinch * (.30 + .70 * cap) * (1 + .09 * noise(y * 34, k)), lobe = .76 + .24 * Math.cos(2.37 * a + 5 * noise(y * 9, k + 2)), big = Math.max(0, noise(a * .113, k + 5) - .55) * .9, r = env * (lobe + big), t = a + .9 * noise(y * 60, k + 3), w = .0062 * pinch * cap, tw = y * 78 + k;
    const cx = w * Math.cos(tw), cz = w * Math.sin(tw); out.set(Math.cos(t), 0, Math.sin(t)); o.set(ax(c) + cx + r * out.x, YC - y + env * .42 * Math.sin(t + 3 * noise(y * 14, k + 1)) * .8, az(c) + cz + r * out.z); at.r = r / env; at.env = env; return o;
  }
  const rows = [], N = [], M0 = []; let all = 0; for (let c = 0; c < NC; c++) { N.push(Math.round(G.len[c] * SY * TURN * SEG)); M0.push(all); all += N[c] + 1; }
  const mid = c => (c === C15 ? G.pos[HOME] : G.cen[c]), ixOf = (c, bp) => bp / G.len[c] * N[c], pts = new Float32Array(3 * all), KEY = FX.KEY;
  // ---- one ribbon of two corners a point, turned to the eye, lit as a round thread
  const geo = new THREE.BufferGeometry(); {
    const pos = new Float32Array(6 * all), tan = new Int8Array(8 * all), aux = new Uint8Array(8 * all), len = new Float32Array(2 * all), ix = new Uint32Array(6 * (all - NC)); let q = 0; const T = V(), dens = G.g2p;
    const hist = Array.from({ length: NC }, (_, c) => new Float32Array(Math.ceil(G.len[c] / 1e6) + 2)); for (let i = 0; i < G.G; i++) if (G.chr[i] < NC) hist[G.chr[i]][Math.floor(G.pos[i] / 1e6)]++;
    for (let c = 0; c < NC; c++) {
      for (let i = 0; i <= N[c]; i++) { const j = M0[c] + i, bp = i / N[c] * G.len[c]; at(c, bp); pts[3 * j] = P.x; pts[3 * j + 1] = P.y; pts[3 * j + 2] = P.z; const deep = at.r, face = out.x * KEY[0] + out.z * KEY[2], h = hist[c], b = bp / 1e6, b0 = Math.floor(b), g = Math.min(1, (h[b0] * (1 - b + b0) + (h[b0 + 1] || 0) * (b - b0)) / 14);
        const ao = Math.max(.12, Math.min(1, (deep - .42) / .55)), sun = Math.max(0, Math.min(1, .62 + .75 * face)) * (.35 + .65 * ao); for (let s = 0; s < 2; s++) { const v = 2 * j + s; pos.set([P.x, P.y, P.z], 3 * v); aux.set([c, 255 * ao, 255 * sun, 255 * (.3 + .7 * g)], 4 * v); len[v] = i - ixOf(c, mid(c)); } }
      for (let i = 0; i <= N[c]; i++) { const j = M0[c] + i, a = M0[c] + Math.max(0, i - 1), b = M0[c] + Math.min(N[c], i + 1); T.set(pts[3 * b] - pts[3 * a], pts[3 * b + 1] - pts[3 * a + 1], pts[3 * b + 2] - pts[3 * a + 2]).normalize(); for (let s = 0; s < 2; s++) tan.set([127 * T.x, 127 * T.y, 127 * T.z, s ? 127 : -127], 8 * j + 4 * s); if (i < N[c]) { const v = 2 * j; ix.set([v, v + 1, v + 2, v + 2, v + 1, v + 3], q); q += 6; } }
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('aT', new THREE.BufferAttribute(tan, 4, true)); geo.setAttribute('aX', new THREE.BufferAttribute(aux, 4, true)); geo.setAttribute('aS', new THREE.BufferAttribute(len, 1)); geo.setIndex(new THREE.BufferAttribute(ix, 1)); geo.boundingSphere = new THREE.Sphere(V(), 9);
  }
  // how far each is wound: uUp, uDn: the place where the upper and the lower end of the thread leave the coil, and how many points from the middle that is. uMove: the shift of the one we came with
  const uUp = { value: Array.from({ length: NC }, () => new THREE.Vector4(0, 0, 0, 1e9)) }, uDn = { value: Array.from({ length: NC }, () => new THREE.Vector4(0, 0, 0, 1e9)) }, uAx = { value: Array.from({ length: NC }, (_, c) => new THREE.Vector4(ax(c), az(c), 0, 0)) }, uMove = V4(0, 0, 0, 0), uTone = { value: Array.from({ length: NC }, (_, c) => { const a = FX.lin(['#5b6a9e', '#6d659c', '#7c6a98', '#86708f'][c % 4]), b = FX.lin(['#7d74a8', '#64719f'][c % 2]); return new THREE.Vector3(...a.map((v, i) => mix(v, b[i], .4))); }) }, uWay = V4(1, 1, 0, 0), wound = { uUp, uDn, uAx, uMove, uTone, uWay };
  const WIND = `
uniform vec4 uUp[24], uDn[24], uAx[24], uMove, uWay; uniform vec3 uTone[24];
// the point s points from the middle of thread c, wound up at p: where it is now. w: 1 on the straight thread
vec3 gWind(vec3 p, float s, int c, out float w) {
  vec4 e = s < 0.0 ? uUp[c] : uDn[c]; float over = abs(s) - e.w; w = over > 0.0 ? 1.0 : 0.0; if (over <= 0.0) return p + (c == 14 ? uMove.xyz : vec3(0.0));
  float d = over * ${DS}, k = exp(-d / 0.07); vec3 q = vec3(mix(uAx[c].x, e.x, k), e.y + (s < 0.0 ? d : -d), mix(uAx[c].y, e.z, k)); w = 1.0 - exp(-d / 0.02); return q + (c == 14 ? uMove.xyz : vec3(0.0)); }
`;
  const strand = new THREE.Mesh(geo, FX.solid(set, { geo, rough: .62, wrap: .25, uniforms: wound, head: `#ifdef attribute
attribute vec4 aT, aX; attribute float aS;
${WIND}
#endif
varying vec3 vSd, vFc; varying vec2 vX;`, move: `
  { int c = int(aX.x * 255.0 + 0.5); float w; vec3 Q = gWind(position, aS, c, w), T = normalize(mix(aT.xyz, vec3(0.0, aS < 0.0 ? 1.0 : 1.0, 0.0), w)), E = normalize(fxEye() - Q), sd = cross(E, T); sd /= max(length(sd), 1e-4);
    float mine = c == 14 ? uWay.x : 0.0, r = mix(${WIDE}, 0.004, mine), px = fxWide(fxClip(Q)), rr = max(r, 0.6 * px); p = Q + sd * (aT.w * rr); vSd = sd; vFc = normalize(cross(T, sd)); vFc *= dot(vFc, E) < 0.0 ? -1.0 : 1.0; n = vFc; vX = vec2(aT.w, aS);
    vCol.rgb = mix(uTone[c] * (0.72 + 0.5 * aX.w), ${rgb(C.dna)}, mine); vCol.a = 0.62; vBake = vec4(mix(aX.yz, vec2(1.0), w), 0.0, 0.0); vWay = mix(uWay.y, 1.0, c == 14 ? 1.0 : 0.0) * (1.0 - smoothstep(0.80, 1.12, abs(Q.y)) * w); }`, last: 'vOn *= vWay;', body: 'float x = clamp(vX.x, -1.0, 1.0); m.n = normalize(vSd * x + vFc * sqrt(1.0 - x * x)); m.open *= 1.0 - 0.45 * x * x; m.sun *= 1.0 - 0.25 * x * x;' }));
  strand.material.vertexShader = strand.material.vertexShader.replace('void main()', 'float vWay;\nvoid main()'); strand.frustumCulled = false; strand.name = 'threads'; set.group.add(strand);
  // ---- every gene a small bead on its thread
  const placed = []; for (let i = 0; i < G.G; i++) if (G.chr[i] < NC) placed.push(i); const NG = placed.length, where = new Float32Array(3 * G.G), uLit = V4(0, 0, 0, 0), aS = new Float32Array(NG), aLit = new Uint8Array(4 * NG);
  const beads = A.beads(NG, { rough: .5, glow: 1.5, minPx: .5, uniforms: Object.assign({ uLit }, wound), head: `#ifdef attribute
attribute vec4 iLit; attribute float iS;
${WIND}
#endif
uniform vec4 uLit;`, move: `
  { int c = int(iAux.y * 255.0 + 0.5); float w; vec3 q = iPos.xyz; P = gWind(q, iS, c, w); if (abs(P.y) > 1.05 && w > 0.5) on = 0.0; r = 0.0030; col = uTone[c] * 1.7; lit = 0.0; shade = 0.85 * iAux.w;
    float d = iLit.x, fl = iAux.z, run = clamp((uLit.x * 1.12 - d) / 0.05, 0.0, 1.0), sp = run * (1.0 - smoothstep(0.0, 0.10, uLit.x * 1.12 - d - 0.02)) * step(uLit.x, 0.999); float b = run * fl; col = mix(col, ${rgb(C.bap)}, b); lit = max(lit, b * 0.62); shade = mix(shade, 1.0, b); r *= 1.0 + 0.45 * b + 0.8 * sp * fl;
    float few = uLit.y * iLit.y; col = mix(col, ${rgb('#cfe6ff')}, few); lit = max(lit, few); r *= 1.0 + 1.6 * few;
    float gold = uLit.z * iLit.z; col = mix(col, ${rgb(C.thread)}, gold); lit = max(lit, gold); r *= 1.0 + 2.0 * gold;
    float two = uLit.w * iLit.w; if (iLit.w > 0.0) { col = mix(col, iLit.w < 0.4 ? ${rgb(C.des)} : iLit.w < 0.8 ? ${rgb(C.zea)} : ${rgb('#ffe3b0')}, uLit.w); lit = max(lit, 0.7 * uLit.w); r *= 1.0 + (iLit.w > 0.8 ? 1.0 : 0.4) * uLit.w; }
    on *= uWay.y > 0.004 || c == 14 ? 1.0 : 0.0; }`, last: 'vOn *= mix(uWay.y, 1.0, iAux.y * 255.0 > 13.5 && iAux.y * 255.0 < 14.5 ? 1.0 : 0.0);' });
  { const pa = G.of(EXPO.ids.bap), on = new Uint8Array(G.G); for (const g of pa) on[g] = 1; const ch = beads.at.iAux, hx = ax(C15), hy = yOf(C15, G.pos[HOME]);
    placed.forEach((g, i) => { const c = G.chr[g]; at(c, G.pos[g]); const x = P.x + out.x * .002, z = P.z + out.z * .002; where.set([x, P.y, z], 3 * g); beads.put(i, x, P.y, z, .003, '#ffffff', 0); aS[i] = ixOf(c, G.pos[g]) - ixOf(c, mid(c)); const d = c === C15 ? Math.abs(P.y - hy) * .5 : .10 + Math.abs(ax(c) - hx) * .55 + Math.abs(P.y - YC) * .32; aLit[4 * i] = Math.min(255, 255 * d); ch[4 * i + 1] = c; ch[4 * i + 2] = 255 * on[g]; ch[4 * i + 3] = 255 * Math.max(.2, Math.min(1, (at.r - .4) / .55)); }); }
  const iLit = new THREE.InstancedBufferAttribute(aLit, 4, true); beads.geometry.setAttribute('iLit', iLit); beads.geometry.setAttribute('iS', new THREE.InstancedBufferAttribute(aS, 1)); beads.sent();
  const lamp = A.glow(2, { light: 1 }), H = Object.fromEntries(['des', 'zea', 'bap'].map(k => [k, MOL.hero(K, set, k)]));
  // the ends of what is wound so far, looked up on the thread itself
  function ends(c, w) { const m = ixOf(c, mid(c)), up = w * (m + 1), dn = w * (N[c] - m + 1); for (const [u, d, s] of [[uUp.value[c], up, -1], [uDn.value[c], dn, 1]]) { const x = Math.max(0, Math.min(N[c] - .001, m + s * d)), i = Math.floor(x), k = x - i, j = 3 * (M0[c] + i), l = st(0, .06, w); u.set(mix(ax(c), mix(pts[j], pts[j + 3], k), l), mix(pts[j + 1], pts[j + 4], k), mix(az(c), mix(pts[j + 2], pts[j + 5], k), l), d); } }
  const h15 = [ax(C15), yOf(C15, G.pos[HOME]), az(C15)]; { const i = ixOf(C15, G.pos[HOME]), j = 3 * (M0[C15] + Math.floor(i)); h15[1] = pts[j + 1]; } const casp = [...where.subarray(3 * CASP, 3 * CASP + 3)]; let last = -1;
  return Object.assign(set, {
    params: { genome_all: 0, genome_bap: 0, genome_few: 0, genome_casp: 0, genome_two: 0 },
    mood: { top: '#12122a', low: '#090914', pool: '#3a3763', size: .95, up: .08 },
    update(S, t) {
      const e = S.genome_all; f.gain(1.02, 1, .8, 1.05); f.fog(3.4, .7);
      if (e !== last) { for (let c = 0; c < NC; c++) { const dl = c === C15 ? 0 : .10 + .018 * Math.abs(c - C15); ends(c, st(0, 1, Math.min(1, Math.max(0, (e - .06 - dl) / (.94 - .30))))); } last = e; }
      const go = 1 - st(.22, .80, e); uMove.value.set(-h15[0] * go, -h15[1] * go, -h15[2] * go, 0); uWay.value.set(1 - st(.25, .75, e), st(.06, .40, e), 0, 0);
      uLit.value.set(S.genome_bap, S.genome_few, S.genome_casp, S.genome_two);
      lamp.put(0, h15[0] * (1 - go), h15[1] * (1 - go), h15[2] * (1 - go), .085, C.bap, .75 * (1 - st(.3, 1, e))); lamp.put(1, h15[0] * (1 - go), h15[1] * (1 - go), h15[2] * (1 - go) + .004, .020, '#ffe2c0', .9); lamp.visible = S.genome_few < .5 && S.genome_casp < .5; lamp.sent();
      H.bap.put(.42, .62, .25, .13 * st(.1, .5, S.genome_bap)); H.bap.tumble(t); H.des.put(...J.pair.des.at, J.pair.des.r, S.genome_two); H.zea.put(...J.pair.zea.at, J.pair.zea.r, S.genome_two); H.des.tumble(t); H.zea.tumble(t);
    },
    anchors: { core: () => [0, 0, 0], casp: () => casp }, labels: [],
    cam: { default: [0, 6, 2.9, 0, 0, 0], join: J.gene.view, all: [0, 6, 2.9, 0, 0, 0], casp: [14, 4, 1.4, casp[0] + .2, casp[1] + .2, casp[2]], pair: J.pair.view },
    controls: [],
  });
};
SETS.genome.prep = ms => MODELS.prep('heroes genes', ms);
