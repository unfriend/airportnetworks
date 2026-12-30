// The net of the heart's cells (models/ht_net.py, notes/ht_net.md): short forked cells end to end, their stepped discs, the fine vessels between them, the clefts between bundles of them.
//   HT.net(ms)      true once its numbers are there; HT.net.tex: the piece from straight above, in its own light; HT.net.high: how high it stands there, softened; HT.net.meta(): its sizes (tile: half the piece that is laid side by side, um)
//   HT.net.deep()   the text that reads that picture (HT.skin.DEEP), for the wall's floors; HT.net.unit(): what a millimetre is in it
//   HT.net.mesh(set) its mesh: { g: its group, in thousandths of a millimetre, x along the cells, z out of the wall; put(o): every frame }. Round the piece the wall's middle floor goes on, which wears its picture (sets/ht_pit.js)
HT.net = (() => {
  const M = FLESH.file('ht_net'); let done = false, got = null, upTo = null; const NEAR = [45, 90, 180, 330, 520, 760], DEEP = 28;
  // the numbers, kept as steps, a column at a time (in the wing's twin where there is one)
  const make = FLESH.beside('heart/net', function* () {
    const { q, corners: n, tris } = M.meta, g = new THREE.BufferGeometry(), cols = function* (a, c, o) { for (let k = 0; k < c; k++) { let v = 0; for (let i = 0, j = k * n; i < n; i++, j++) { v += a[j]; o[4 * i + k] = v; } yield; } return o; };
    const P = yield* cols(M.arr('p'), 3, new Int16Array(4 * n)), S = yield* cols(M.arr('s'), 4, new Int16Array(4 * n)), N = yield* cols(M.arr('n'), 4, new Int8Array(4 * n)), B = yield* cols(M.arr('b'), 4, new Uint8Array(4 * n)), put_ = (() => { for (let i = 0; i < 4 * n; i += 4) { const x = P[i]; S[i] += x; S[i + 1] = x - S[i + 1]; S[i + 2] = x - S[i + 2]; } })(), h = M.arr('i'), I = n > 65535 ? new Uint32Array(3 * tris) : new Uint16Array(3 * tris);
    for (let i = 0, top = 0; i < 3 * tris; i++) { const v = top - h[i]; I[i] = v; if (v === top) top++; if ((i & 65535) === 65535) yield; }
    // (the triangles at the window in our own cell first, ht_wall.js draws them by themselves; then those near our own cell, so that close by only they are drawn: NEAR um, one ring after the other; in each the nearest to the eye first, five um a step, so that what they hide is never worked out)
    const J = new I.constructor(3 * tris), ring = new Uint8Array(tris), many = new Uint32Array((NEAR.length + 2) * DEEP + 1), O = HT.open, win = i => { const v = 4 * I[i], x = P[v] * q - O[0], y = P[v + 1] * q - O[1]; return Math.abs(x) < 1.2 * O[2] + 6 && Math.abs(y) < 1.2 * O[3] + 10; }, up = i => P[4 * I[i] + 2] * q, at = i => { const v = 4 * I[i], x = P[v] * q + 20, y = P[v + 1] * q; return Math.hypot(x, 1.2 * y); }; for (let t = 0; t < tris; t++) { const r = Math.min(at(3 * t), at(3 * t + 1), at(3 * t + 2)); let c = 0; while (c < NEAR.length && r > NEAR[c]) c++; const z = Math.max(up(3 * t), up(3 * t + 1), up(3 * t + 2)), k = z > -5 && (win(3 * t) || win(3 * t + 1) || win(3 * t + 2)) ? 0 : (c + 1) * DEEP + Math.min(DEEP - 1, Math.max(0, Math.floor((14 - z) / 5))); ring[t] = k; many[k + 1]++; if ((t & 32767) === 32767) yield; }
    for (let c = 1; c < many.length; c++) many[c] += many[c - 1]; const first = many.slice(); for (let t = 0; t < tris; t++) { const k = 3 * first[ring[t]]++; J[k] = I[3 * t]; J[k + 1] = I[3 * t + 1]; J[k + 2] = I[3 * t + 2]; } yield;
    g.setIndex(new THREE.BufferAttribute(J, 1)); g.setAttribute('position', new THREE.BufferAttribute(P, 4)); g.setAttribute('aNN', new THREE.BufferAttribute(N, 4, true)); g.setAttribute('aS', new THREE.BufferAttribute(S, 4)); g.setAttribute('aBk', new THREE.BufferAttribute(B, 4, true)); yield;
    const [hx, hy] = M.meta.high, dh = M.arr('high'), high = new Uint8Array(hx * hy); for (let j = 0, k = 0; j < hy; j++) for (let i = 0, v = 0; i < hx; i++, k++) { v += dh[k]; high[k] = v; }
    return { high, cel: g, upTo: Array.from({ length: NEAR.length + 1 }, (_, c) => many[(c + 2) * DEEP]), win: many[1] };
  });
  const net = (ms = 8) => {
    if (done) return true; if (!M.prep()) return false; got = got || make(ms); if (!got) return false; if (MODELS.twin) return true; if (!(net.tex = M.pic('deep'))) return false; net.tex.wrapS = net.tex.wrapT = THREE.MirroredRepeatWrapping;
    upTo = got.upTo; net.cel = got.cel; net.cel.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4); net.cel.name = 'ht_net'; net.win = got.win; net.high = got.high; got = null; return done = true;
  };
  net.meta = () => M.meta; net.up = () => { const [, , a, b] = M.meta.high; return [255 / b, a]; }; net.unit = () => `vec2(${(500 / M.meta.tile[0]).toFixed(7)}, ${(500 / M.meta.tile[1]).toFixed(7)})`; net.deep = () => HT.skin.DEEP.replace('HT_TILE', net.unit());
  net.within = um => { let c = 0; while (c < NEAR.length && um > NEAR[c]) c++; return 3 * upTo[c]; };     // (how much of its index reaches so far from our own cell)
  // the numbers a frame gives: uGo: squeeze along and across, the relief (0 as the floor it takes the place of, 1 its own), how much it wears the picture; uC: the bands' breadth, -, how much far cells differ in colour and lose themselves in
  // the dusk, seen from very near; uOurs: our own cell paler, blood on its way, how dark it is round it
  net.mesh = /*cut*/ (set, { uPress, uMark }) => {
    const v4 = (...a) => ({ value: new THREE.Vector4(...a) }), k = M.meta.q.toFixed(5), [MX, MY] = M.meta.body, UP = net.up(), FL = HT.pit.make().lit.map(v => `vec3(${v.map(x => x.toFixed(4)).join(', ')})`), HUMP = FLESH.file('ht_pit').meta.hump, G9 = SETS.heart.got, uGo = v4(1, 1, 1, 0), uC = v4(.62, 1, 1, 0), uOurs = { value: new THREE.Vector3() }, uOpenK = v4(...HT.open), uLive = { value: new THREE.Vector2(-9, -8) }, BOW = FLESH.file('ht_pit').meta.bend.map(v => (v * 1e-3).toExponential(4));
    const skin = new THREE.DataTexture(G9.skin, 256, 512, THREE.RGBAFormat); skin.wrapS = skin.wrapT = THREE.RepeatWrapping; skin.magFilter = THREE.LinearFilter; skin.minFilter = THREE.LinearMipmapLinearFilter; skin.generateMipmaps = true; skin.anisotropy = 4; skin.needsUpdate = true;
    const TORN = 'if (tear < 0.0) discard;', S = HT.skin, g = new THREE.Group(); g.matrixAutoUpdate = false;
    const m = FX.solid(set, { geo: net.cel, rough: .42, uniforms: { uGo, uC, uOurs, uOpenK, uPress, uMark, uLive, uSoft: HT.pit.soft, tHigh: { value: HT.net.tHigh }, tSkin: { value: skin }, tDeep: { value: net.tex }, uTile: { value: FLESH.tile() }, uFur: { value: FLESH.fur() } }, head: `#ifdef attribute
attribute vec4 aNN, aS, aBk;
#endif
uniform vec4 uGo, uC; uniform vec3 uOurs; uniform vec2 uLive; varying vec4 vS, vT, vL, vHero; varying vec3 vAmb, vX, vTone; varying float vTurn; varying vec2 vOwn; varying float vLv; float vHump, lv9; vec3 b9; uniform sampler2D uTile, tHigh;
${S.TONE}${S.MARK}${FLESH.LOW}`, move: `p = position.xyz * ${k}; n = normalize(aNN.xyz); vHero = vec4(p, 1.0 - step(0.5, abs(aS.w - 66.0))); vec2 uw = (aBk.xy - 0.5) * 2.5; float other = abs(aNN.w) * 127.0 - 1.0; vOwn = vec2(vHero.w, 1.0 - step(0.5, abs(other - 66.0))); vec2 q2 = p.xy * 0.001;
  vT = vec4(p.x / 64.0 + aS.w * 0.37, (uw.x * 9.0 + uw.y * 5.0) / 32.0 + aS.w * 0.31, uw); vX = vec3(0.70 + 0.50 * fract(aS.w * 0.073), 0.70 + 0.50 * fract(other * 0.073), aNN.w); vS = vec4(aS.xyz * ${k}, aS.w); vTurn = (uw.x * 9.0 + uw.y * 5.0) * 0.19635 + (vS.x - vS.y) * 0.37;
  { vec2 e9 = abs(p.xy) * vec2(${(1 / MX).toFixed(6)}, ${(1 / MY).toFixed(6)}); float own9 = (1.0 - smoothstep(0.90, 0.99, max(e9.x, e9.y))) * uGo.z; lv9 = 1.0 - max(uGo.w, smoothstep(uLive.x, uLive.y, max(e9.x, e9.y))); vec2 c9 = q2 * ${net.unit()} + 0.5, h9 = vec2(0.0); if (lv9 < 0.999) h9 = vec2(textureLod(tHigh, c9 + vec2(0.030, 0.0) * ${net.unit()}, 0.0).r - textureLod(tHigh, c9 - vec2(0.030, 0.0) * ${net.unit()}, 0.0).r, textureLod(tHigh, c9 + vec2(0.0, 0.0175) * ${net.unit()}, 0.0).r - textureLod(tHigh, c9 - vec2(0.0, 0.0175) * ${net.unit()}, 0.0).r) * vec2(${(UP[0] / 60).toFixed(4)}, ${(UP[0] / 35).toFixed(4)}); b9 = vec3(-h9, 1.0); if (own9 < 0.999) p.z = mix(textureLod(tHigh, c9, 0.0).r * ${UP[0].toFixed(3)} - ${UP[1].toFixed(1)}, p.z, own9); p.z += dot(vec3(${BOW.join(', ')}), vec3(p.x * p.x, p.x * p.y, p.y * p.y)); float y9 = min(abs(q2.y), 0.985), s9 = 1.0 - pow(y9, ${HUMP[1].toFixed(3)}); p.z -= ${(HUMP[0] * 1e3).toFixed(1)} * (1.0 - pow(s9, ${(1 / HUMP[1]).toFixed(5)})); vHump = sign(q2.y) * ${HUMP[0].toFixed(4)} * pow(s9, ${(1 / HUMP[1] - 1).toFixed(5)}) * pow(y9, ${(HUMP[1] - 1).toFixed(4)}); }     // (it rises out of the floor whose place it takes; its outermost rim stays as high as that floor, which goes on round it, and it is bent as that is)
  p *= vec3(uGo.x, uGo.y, uGo.y); vTone = htTone(vHero.xy * 0.001);
  n = mix(normalize(b9), normalize(n / vec3(1.0, 1.0, max(uGo.z, 0.05))), lv9); n = normalize(vec3(n.x, n.y + vHump * n.z, n.z)); vLv = lv9;     // (and it lies on the round back of its bundle)`,
      last: `{ vec4 n1 = vec4(vN, 1.0); float op = mix(0.08 + 0.92 * dot(vec3(1.0, q2), ${FL[0]}), 0.06 + 0.94 * aBk.z * aBk.z, lv9), r = uOurs.z * length(q2) * 4.606; vAmb = max(vec3(dot(uShR, n1), dot(uShG, n1), dot(uShB, n1)), 0.0) * (op / (1.0 - 0.85 * (1.0 - op) * vec3(0.28, 0.07, 0.05)) * uGain.y); vL = vec4(0.45 * d / (uPx * projectionMatrix[1][1] * length(A[0])) + 0.02, mix(dot(vec3(1.0, q2), ${FL[1]}), aBk.w, lv9), op, (0.10 + 0.90 / (1.0 + r * r)) * uGain.w); } ${FLESH.LOWED}`,
      fhead: 'uniform vec4 uOpenK; uniform vec2 uMark; uniform float uSoft; uniform sampler2D tSkin, tDeep, uFur;\n' + FLESH.FUR + net.deep() + S.WALL + HT.TEAR });
    const f = m.fragmentShader; m.fragmentShader = f.slice(0, f.lastIndexOf('void main() {')) + `void main() {
  vec3 c, V = normalize(vV), N = normalize(vN), own8 = mix(vec3(1.0), mix(vec3(0.74, 0.71, 0.72), vec3(1.62, 1.76, 1.56), vOwn.x), uOurs.x); float mark = htMark(vHero.xy * 0.001, uMark), w9 = max(uGo.w, smoothstep(uLive.x, uLive.y, max(abs(vHero.x) * ${(1 / MX).toFixed(6)}, abs(vHero.y) * ${(1 / MY).toFixed(6)}))); if (w9 > 0.995) c = htWall(htDeep(vHero.xy * 0.001, uSoft) * vTone * own8, N, V, vAmb, vL.y, vL.z * (0.5 + 0.5 * vL.y)) * (vL.w / uGain.w * mark); else {     // (its picture is as sharp as the view there: lit pixel by pixel only where one looks)
  float cell = step(0.0, vS.w), tear = cell > 0.5 && vHero.z > (vHero.w > 0.99 ? 0.0 : -4.0) ? htTear(vHero.xy, uOpenK) : 9.0; ${TORN}
  vec3 n; vec4 k = texture2D(tSkin, vT.xy); float aa = max(vL.x, 0.06), bar = 0.0, far = uC.z, own9 = vOwn.x;
  if (cell > 0.5) {
    float ph = vS.x * 0.5 + (k.r - 0.5) * 0.7, s = abs(fract(ph + 0.5) - 0.5) * 2.0, keep = 1.0 - smoothstep(0.35, 0.8, aa), z = smoothstep(0.90 - aa, 0.97, s) * keep, dark = 1.0 - smoothstep(uC.x - 1.6 * aa, uC.x + 1.6 * aa, s);
    vec2 e = vec2(vS.z / 8.2, (vT.z - 0.10) / 0.36), g = vec2(e.x * 0.5, e.y); float up = smoothstep(0.35, 0.70, vT.w), ee = dot(e, e), nu = (1.0 - smoothstep(0.30, 1.05, ee)) * up, po = dot(g, g), pol = max(nu, 0.6 * up * max(0.0, 1.0 - 0.55 * po * po));     // (the nucleus, under the skin, with no sharp edge; and the plain ends it lies between)
    ${S.STEPS} own9 = mix(vOwn.y, vOwn.x, side9);
    z *= 1.0 - pol; dark = mix(uC.x * 0.92, dark, keep * (1.0 - 0.8 * pol)); ${S.BANDS}
    // (each cell its own colour, between brick and wine, as each differs in its tone: from afar more of it)
    float who = fract(mix(vX.y, vX.x, side9) * 37.0); c *= mix(vec3(1.0), mix(vec3(0.88, 0.80, 0.98), vec3(1.24, 1.04, 0.90), who), 0.35 + 0.65 * far);
    ${S.SEEN} ${S.DARK}
    n = N + vec3(0.20 * keep * (abs(fract(ph + 0.25) - 0.5) * 4.0 - 1.0) * (nu - 1.0) - 0.9 * clamp(dd, -1.0, 1.0) * bar, vec2(-N.z, N.y) * ((k.a - 0.5) * 0.36));
  } else if (vS.w > -1.5) { float q = vS.x / 8.2 - uOurs.y * 1.1, i = floor(q), w = 0.62 + 0.30 * fract(i * 0.618); ${S.FINE} c *= 1.0 + 0.45 * far; }
  else {     // (a larger one, an artery with rings of muscle round it or a vein)
    float ar = step(-2.5, vS.w), ring = sin(vS.x * 0.95 + 1.7 * sin(vS.x * 0.21) + 1.2 * sin(vTurn * 0.7)) * 0.35; c = mix(vec3(0.200, 0.050, 0.105) * (0.86 + 0.28 * k.g), vec3(0.470, 0.165, 0.125) * (0.80 + 0.05 * ring + 0.30 * (k.g - 0.3)), ar); n = N; }
  n = normalize(n); if (uC.w > 0.0) { vec2 u = vHero.xy; float px = length(fwidth(vHero.xyz)) * 0.6; vec4 a = texture2D(uTile, u * 0.13), l = flFur(uFur, u, px); c *= 1.0 + uC.w * (0.34 * (a.a - 0.5) + 0.22 * (l.b - 0.5)); n = mix(n, n + vec3(l.rg - 0.5, 0.0) * 0.45 + vec3(a.rg - 0.5, 0.0) * 0.30, uC.w); }     // (from very near its skin is a smooth one, a little uneven, and the bands lie under it)
  n = mix(n, N, (1.0 - smoothstep(0.10, 0.45, dot(N, V))) * min(uC.w * 4.0, 1.0)); n.xy *= 1.0 + 0.55 * (1.0 - uC.w); n = normalize(n);     // (from further off the light comes more from the side)
  float nv = clamp(dot(n, V), 0.0, 1.0), e1 = 1.0 - nv, e2 = e1 * e1, down = smoothstep(4.0, -80.0, vHero.z) * far; const vec3 W = 0.22 * vec3(1.0, 0.45, 0.3);
  c *= uKeyC * clamp((vec3(dot(n, uKey)) + W) / (1.0 + W), 0.0, 1.0) * ((0.34 + 0.66 * vL.y) * uGain.x * 1.12) + vAmb * mix(vec3(0.80), vec3(0.80, 0.46, 0.42), e2);     // (seen from its side it is flesh with light in it, not a grey edge)
 
  c += textureLod(uEnv, 2.0 * nv * n - V, 2.8).rgb * ((0.0383 + 0.035 * e2 * e2 * e1) * (1.0 - 0.6 * e2) * clamp(vL.z * 1.25 - e1 * (1.0 - vL.z), 0.0, 1.0) * (0.55 + 0.45 * vL.y) * uGain.z * (1.0 - 0.6 * down));
  c += vec3(0.045, 0.0153, 0.0090) * (e2 * e1 * vL.z); c *= mix(vec3(1.0), vec3(0.50, 0.38, 0.42), down) * mix(vec3(1.0), mix(vec3(0.58, 0.45, 0.47), vec3(1.62, 1.52, 1.40), smoothstep(-46.0, 20.0, vHero.z)), far); c = mix(c, vec3(0.034, 0.011, 0.008), 0.27 * smoothstep(-30.0, -85.0, vHero.z) * (1.0 - far));     // (what lies deeper is darker and cooler)
  c *= mix(vec3(1.0), mix(vec3(0.74, 0.71, 0.72), vec3(1.62, 1.76, 1.56), own9), uOurs.x) * vTone * vL.w; if (w9 > 0.0) c = mix(c, htWall(htDeep(vHero.xy * 0.001, uSoft) * vTone * own8, N, V, vAmb, vL.y, vL.z * (0.5 + 0.5 * vL.y)) * (vL.w / uGain.w), w9); c *= mark; }     // (our own cell a little paler than its neighbours, so that the eye has one to hold on to all the way down)
  gl_FragColor = uAR > 0.5 ? vec4(fxFin(c) * vOn, vOn) : vec4(fxFin(mix(vBk, c, vOn)), 1.0);
}
`;
    // (every pixel worked out once: only the triangles at our own cell's window, a thing of their own while it stands open, may drop one)
    const whole = FLESH.whole(set, m, [TORN]), add = (h, mat) => { const e = new THREE.Mesh(h, mat); e.frustumCulled = false; e.renderOrder = -1; e.name = 'ht_net'; g.add(e); return e; }, mid = add(net.cel, whole), torn = add(FLESH.part(net.cel, net.cel.index, 0, net.win), m);
    return { g, uGo, uC, uOurs, uOpenK, uLive, mid, put(from, w) { net.cel.setDrawRange(from, net.within(5.2e6 * w + 150 * FLESH.smooth((w - 5e-6) / 2e-5)) - from); torn.visible = from > 0; } };
  };
  return net;
})();
