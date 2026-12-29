// The net of the heart's cells (models/ht_net.py, notes/ht_net.md): forked cells end to end, their stepped discs, the fine vessels between them, the clefts between sheets of them.
//   HT.net(ms)      true once its numbers are there; HT.net.tex: the piece from straight above, in its own light; HT.net.size: half its body's length and breadth (um); HT.net.tile: half the piece that is laid side by side
//   HT.net.deep()   the text that reads that picture (HT.skin.DEEP), for the wall's middle floor
//   HT.net.put(set) its meshes: { g: their group, in thousandths of a millimetre, x along the cells, z out of the wall; put(o): every frame }
HT.net = (() => {
  const M = FLESH.file('ht_net'), W = FLESH.file('ht_far'); let done = false, got = null, upTo = null; const NEAR = [45, 90, 180, 330, 520], DEEP = 28, SIGHT = 5.9;
  // the numbers, kept as steps, a column at a time (in the wing's twin where there is one)
  const make = FLESH.beside('heart/net', function* () {
    const { q, corners: n, tris } = M.meta, g = new THREE.BufferGeometry(), cols = function* (a, c, o) { for (let k = 0; k < c; k++) { let v = 0; for (let i = 0, j = k * n; i < n; i++, j++) { v += a[j]; o[4 * i + k] = v; } yield; } return o; };
    const P = yield* cols(M.arr('p'), 3, new Int16Array(4 * n)), S = yield* cols(M.arr('s'), 4, new Int16Array(4 * n)), N = yield* cols(M.arr('n'), 4, new Int8Array(4 * n)), B = yield* cols(M.arr('b'), 4, new Uint8Array(4 * n)), put_ = (() => { for (let i = 0; i < 4 * n; i += 4) { const x = P[i]; S[i] += x; S[i + 1] = x - S[i + 1]; S[i + 2] = x - S[i + 2]; } })(), h = M.arr('i'), I = n > 65535 ? new Uint32Array(3 * tris) : new Uint16Array(3 * tris);
    for (let i = 0, top = 0; i < 3 * tris; i++) { const v = top - h[i]; I[i] = v; if (v === top) top++; if ((i & 65535) === 65535) yield; }
    // (the triangles at the window in our own cell first, ht_wall.js draws them by themselves; then those near our own cell, so that close by only they are drawn: NEAR um, one ring after the other; in each the nearest to the eye first, five um a step, so that what they hide is never worked out)
    const J = new I.constructor(3 * tris), ring = new Uint8Array(tris), many = new Uint32Array((NEAR.length + 2) * DEEP + 1), O = HT.open, win = i => { const v = 4 * I[i], x = P[v] * q - O[0], y = P[v + 1] * q - O[1]; return Math.abs(x) < 1.2 * O[2] + 6 && Math.abs(y) < 1.2 * O[3] + 10; }, up = i => P[4 * I[i] + 2] * q, at = i => { const v = 4 * I[i], x = P[v] * q + 20, y = P[v + 1] * q; return Math.hypot(x, 1.2 * y); }; for (let t = 0; t < tris; t++) { const r = Math.min(at(3 * t), at(3 * t + 1), at(3 * t + 2)); let c = 0; while (c < NEAR.length && r > NEAR[c]) c++; const z = Math.max(up(3 * t), up(3 * t + 1), up(3 * t + 2)), k = z > -5 && (win(3 * t) || win(3 * t + 1) || win(3 * t + 2)) ? 0 : (c + 1) * DEEP + Math.min(DEEP - 1, Math.max(0, Math.floor((14 - z) / 5))); ring[t] = k; many[k + 1]++; if ((t & 32767) === 32767) yield; }
    for (let c = 1; c < many.length; c++) many[c] += many[c - 1]; const first = many.slice(); for (let t = 0; t < tris; t++) { const k = 3 * first[ring[t]]++; J[k] = I[3 * t]; J[k + 1] = I[3 * t + 1]; J[k + 2] = I[3 * t + 2]; } yield;
    g.setIndex(new THREE.BufferAttribute(J, 1)); g.setAttribute('position', new THREE.BufferAttribute(P, 4)); g.setAttribute('aNN', new THREE.BufferAttribute(N, 4, true)); g.setAttribute('aS', new THREE.BufferAttribute(S, 4)); g.setAttribute('aBk', new THREE.BufferAttribute(B, 4, true)); yield;
    // (its few triangles as one sees them from far above, and fewer still for the pieces round it: models/ht_far.py)
    const few = ['near', 'far'].map(k => { const a = W.arr(k), n = a.length / 3, o = new Uint32Array(3 * n), z = v => (v >>> 1) ^ -(v & 1); for (let i = 0, v = 0; i < n; i++) { v += a[i]; o[3 * i] = v; o[3 * i + 1] = v + z(a[n + i]); o[3 * i + 2] = v + z(a[2 * n + i]); } return o; }); yield;
    return { few, cel: g, upTo: Array.from({ length: NEAR.length + 1 }, (_, c) => many[(c + 2) * DEEP]), win: many[1] };
  });
  const net = (ms = 8) => {
    if (done) return true; if (!M.prep() || !W.prep()) return false; got = got || make(ms); if (!got) return false; if (MODELS.twin) return true; if (!(net.tex = M.pic('deep'))) return false; net.tex.wrapS = net.tex.wrapT = THREE.MirroredRepeatWrapping;
    upTo = got.upTo; net.cel = got.cel; net.cel.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4); net.cel.name = 'ht_net'; net.win = got.win; net.few = got.few; net.size = M.meta.size; net.tile = M.meta.tile; got = null; return done = true;
  };
  net.deep = () => HT.skin.DEEP.replace('HT_TILE', `vec2(${(500 / M.meta.tile[0]).toFixed(7)}, ${(500 / M.meta.tile[1]).toFixed(7)})`).replace('HT_MEAN', (.82 * (.6 * M.meta.mean[0] + .25 * M.meta.mean[1] + .15 * M.meta.mean[2])).toFixed(4));
  net.within = um => { let c = 0; while (c < NEAR.length && um > NEAR[c]) c++; return 3 * upTo[c]; };     // (how much of its index reaches so far from our own cell)
  // the numbers a frame gives: uGo: squeeze along and across, the relief (0 flat, 1 in the round), how much it wears the picture; uC: the bands' breadth, the net goes on in pieces of its own kind (1) or its rim sinks (0),
  // how much far cells differ in colour and lose themselves in the dusk, seen from very near; uOurs: our own cell a little paler, blood on its way
  net.put = (set, { uPress, uDim }) => {
    const v4 = (...a) => ({ value: new THREE.Vector4(...a) }), k = M.meta.q.toFixed(5), [X, Y] = M.meta.size, [MX, MY] = M.meta.tile, G9 = SETS.heart.got, uGo = v4(1, 1, 1, 0), uC = v4(.62, 1, 1, 0), uOurs = { value: new THREE.Vector3() }, uOpenK = v4(...HT.open), uLive = { value: new THREE.Vector2(-9, -8) }, c9 = Math.cos(HT.roll * FLESH.D), s9 = Math.sin(HT.roll * FLESH.D), uRim = v4(c9, s9, 1, 1), uBow = { value: new THREE.Vector3() }, BOW = FLESH.file('ht_pit').meta.bend;
    const skin = new THREE.DataTexture(G9.skin, 256, 512, THREE.RGBAFormat); skin.wrapS = skin.wrapT = THREE.RepeatWrapping; skin.magFilter = THREE.LinearFilter; skin.minFilter = THREE.LinearMipmapLinearFilter; skin.generateMipmaps = true; skin.anisotropy = 4; skin.needsUpdate = true;
    const TORN = 'if (tear < 0.0) discard;', S = HT.skin, g = new THREE.Group(); g.matrixAutoUpdate = false;
    const m = FX.solid(set, { geo: net.cel, rough: .42, uniforms: { uGo, uC, uOurs, uOpenK, uPress, uDim, uLive, uRim, uBow, tSkin: { value: skin }, tDeep: { value: net.tex }, uTile: { value: FLESH.tile() }, uFur: { value: FLESH.fur() } }, head: `#ifdef attribute
attribute vec4 aNN, aS, aBk;
#endif
uniform vec4 uGo, uC, uRim; uniform vec3 uOurs, uBow; uniform vec2 uLive; varying vec4 vS, vT, vL, vHero; varying vec3 vAmb, vX, vTone; varying float vTurn; uniform sampler2D uTile;
${S.TONE}${FLESH.LOW}`, move: `p = position.xyz * ${k}; n = normalize(aNN.xyz); vHero = vec4(p, 1.0 - step(0.5, abs(aS.w - 66.0))); vec2 uw = (aBk.xy - 0.5) * 2.5; float other = abs(aNN.w) * 127.0 - 1.0; vec2 q2 = p.xy * 0.001, b = abs(p.xy) - vec2(${(X - 4).toFixed(1)}, ${(Y - 6).toFixed(1)});
  vT = vec4(p.x / 64.0 + aS.w * 0.37, (uw.x * 9.0 + uw.y * 5.0) / 32.0 + aS.w * 0.31, uw); vX = vec3(0.70 + 0.50 * fract(aS.w * 0.073), 0.70 + 0.50 * fract(other * 0.073), aNN.w); vS = vec4(aS.xyz * ${k}, aS.w); vTurn = (uw.x * 9.0 + uw.y * 5.0) * 0.19635 + (vS.x - vS.y) * 0.37;
  p.z -= (1.0 - uC.y) * 27.0 * smoothstep(-70.0, -4.0, max(b.x + 38.0 * (0.5 + 0.5 * sin(p.y * 0.19 + sign(p.x)) * sin(p.y * 0.071 + 2.0 * p.x / (abs(p.x) + 1.0))), b.y)); p *= vec3(uGo.x, uGo.y, uGo.y * uGo.z); { vec2 a9 = (uSI * modelMatrix * vec4(p, 1.0)).xy, c9 = vec2(uRim.x * a9.x + uRim.y * a9.y, uRim.x * a9.y - uRim.y * a9.x) * uRim.zw, b9 = abs(c9); vTone = htTone(c9 * vec2(${(.003 * MX).toFixed(5)}, ${(.003 * MY).toFixed(5)}) / uGo.xy); float e9 = max(b9.x, b9.y); p.z = p.z * (1.0 - smoothstep(0.50, 0.88, e9)) + (dot(uBow, vec3(a9.x * a9.x, a9.x * a9.y, a9.y * a9.y)) - 157.0) * smoothstep(0.50, 0.93, e9) - 14.0 * smoothstep(0.93, 1.0, e9); }     // (the outermost rim of all the pieces lies down on the floor of the wall that goes on under them, bent as that is: uBow)
  n = normalize(n / vec3(1.0, 1.0, max(uGo.z, 0.05)));`,
      last: `{ vec4 n1 = vec4(vN, 1.0); float op = 0.06 + 0.94 * aBk.z * aBk.z, r = uOurs.z * length(q2) * 4.606; vAmb = max(vec3(dot(uShR, n1), dot(uShG, n1), dot(uShB, n1)), 0.0) * (op / (1.0 - 0.85 * (1.0 - op) * vec3(0.28, 0.07, 0.05)) * uGain.y); vL = vec4(0.45 * d / (uPx * projectionMatrix[1][1] * length(A[0])) + 0.02, aBk.w, op, (0.10 + 0.90 / (1.0 + r * r)) * uGain.w); } ${FLESH.LOWED}`,
      fhead: 'uniform vec4 uOpenK; uniform sampler2D tSkin, tDeep, uFur;\n' + FLESH.FUR + net.deep() + HT.TEAR });
    const f = m.fragmentShader; m.fragmentShader = f.slice(0, f.lastIndexOf('void main() {')) + `void main() {
  vec3 c; float w9 = max(uGo.w, smoothstep(uLive.x, uLive.y, max(abs(vHero.x) * ${(1 / MX).toFixed(6)}, abs(vHero.y) * ${(1 / MY).toFixed(6)}))); if (w9 > 0.995) c = htDeep(vHero.xy * 0.001, uGain.w) * vTone; else {     // (its picture is as sharp as the view there: lit pixel by pixel only where one looks)
  float cell = step(0.0, vS.w), tear = cell > 0.5 && vHero.z > (vHero.w > 0.99 ? 0.0 : -4.0) ? htTear(vHero.xy, uOpenK) : 9.0; ${TORN}
  vec3 V = normalize(vV), N = normalize(vN), n; vec4 k = texture2D(tSkin, vT.xy); float aa = max(vL.x, 0.06), bar = 0.0, far = uC.z;
  if (cell > 0.5) {
    float ph = vS.x * 0.5 + (k.r - 0.5) * 0.7, s = abs(fract(ph + 0.5) - 0.5) * 2.0, keep = 1.0 - smoothstep(0.35, 0.8, aa), z = smoothstep(0.90 - aa, 0.97, s) * keep, dark = 1.0 - smoothstep(uC.x - 1.6 * aa, uC.x + 1.6 * aa, s);
    vec2 e = vec2(vS.z / 8.2, (vT.z - 0.10) / 0.36), g = vec2(e.x * 0.5, e.y); float up = smoothstep(0.35, 0.70, vT.w), ee = dot(e, e), nu = (1.0 - smoothstep(0.30, 1.05, ee)) * up, po = dot(g, g), pol = max(nu, 0.6 * up * max(0.0, 1.0 - 0.55 * po * po));     // (the nucleus, under the skin: it bulges there, with no sharp edge; and the plain ends it lies between)
    ${S.STEPS}
    z *= 1.0 - pol; dark = mix(uC.x * 0.92, dark, keep * (1.0 - 0.8 * pol)); ${S.BANDS}
    // (each cell its own colour, between brick and wine, as each differs in its tone: from afar more of it)
    float who = fract(mix(vX.y, vX.x, side9) * 37.0); c *= mix(vec3(1.0), mix(vec3(0.86, 0.80, 1.30), vec3(1.30, 1.02, 0.86), who), 0.35 + 0.65 * far);
    ${S.SEEN} ${S.DARK}
    float rim = (1.0 - smoothstep(0.9, 1.6, ee)) * up * 0.45; n = N + vec3((0.20 * keep * (abs(fract(ph + 0.25) - 0.5) * 4.0 - 1.0) * (nu - 1.0) - 0.9 * clamp(dd, -1.0, 1.0) * bar) + 0.42 * e.x * rim, vec2(-N.z, N.y) * ((k.a - 0.5) * 0.73) + vec2(0.36 * e.y * rim, 0.0));
  } else if (vS.w > -1.5) { float q = vS.x / 8.2 - uOurs.y * 1.1, i = floor(q), w = 0.62 + 0.30 * fract(i * 0.618); ${S.FINE} c *= 1.0 + 0.45 * far; }
  else if (vS.w > -3.5) {     // (a larger one, an artery with rings of muscle round it or a vein)
    float ar = step(-2.5, vS.w), ring = sin(vS.x * 0.95 + 1.7 * sin(vS.x * 0.21) + 1.2 * sin(vTurn * 0.7)); c = mix(vec3(0.200, 0.050, 0.105) * (0.86 + 0.28 * k.g), vec3(0.470, 0.165, 0.125) * (0.80 + 0.12 * ring + 0.30 * (k.g - 0.3)), ar); n = N + vec3(0.10 * ar * cos(vS.x * 0.95), 0.0, 0.0); }
  else { c = vec3(0.560, 0.430, 0.300) * (0.70 + 0.60 * k.g); n = N + vec3(0.0, vec2(-N.z, N.y) * (k.a - 0.5) * 0.8); }     // (threads of collagen across a cleft)
  n = normalize(n); if (uC.w > 0.0) { vec2 u = vHero.xy; float px = length(fwidth(vHero.xyz)) * 0.6; vec4 a = texture2D(uTile, u * 0.13), l = flFur(uFur, u, px); c *= 1.0 + uC.w * (0.34 * (a.a - 0.5) + 0.22 * (l.b - 0.5)); n = mix(n, n + vec3(l.rg - 0.5, 0.0) * 0.45 + vec3(a.rg - 0.5, 0.0) * 0.30, uC.w); }     // (from very near its skin is a smooth one, a little uneven, and the bands lie under it)
  n = mix(n, N, (1.0 - smoothstep(0.10, 0.45, dot(N, V))) * min(uC.w * 4.0, 1.0)); n.xy *= 1.0 + 0.55 * (1.0 - uC.w); n = normalize(n);     // (from further off the light comes more from the side)
  float nv = clamp(dot(n, V), 0.0, 1.0), e1 = 1.0 - nv, e2 = e1 * e1, down = smoothstep(4.0, -80.0, vHero.z) * far; const vec3 W = 0.22 * vec3(1.0, 0.45, 0.3);
  c *= uKeyC * clamp((vec3(dot(n, uKey)) + W) / (1.0 + W), 0.0, 1.0) * ((0.34 + 0.66 * vL.y) * uGain.x * 1.12) + vAmb * mix(vec3(0.80), vec3(0.80, 0.46, 0.42), e2);     // (seen from its side it is flesh with light in it, not a grey edge)
 
  c += textureLod(uEnv, 2.0 * nv * n - V, 2.8).rgb * ((0.0383 + 0.035 * e2 * e2 * e1) * (1.0 - 0.6 * e2) * clamp(vL.z * 1.25 - e1 * (1.0 - vL.z), 0.0, 1.0) * (0.55 + 0.45 * vL.y) * uGain.z * (1.0 - 0.6 * down));
  c += vec3(0.045, 0.0153, 0.0090) * (e2 * e1 * vL.z); c *= mix(vec3(1.0), vec3(0.34, 0.30, 0.52), down) * mix(vec3(1.0), mix(vec3(0.44, 0.36, 0.52), vec3(1.14, 1.16, 1.12), smoothstep(-52.0, 30.0, vHero.z)), far); c = mix(c, vec3(0.034, 0.011, 0.008), 0.27 * smoothstep(-30.0, -85.0, vHero.z) * (1.0 - far));     // (what lies deeper is darker and cooler)
  c *= mix(1.0, 1.40, uOurs.x * vHero.w); c *= vTone * vL.w; if (w9 > 0.0) c = mix(c, htDeep(vHero.xy * 0.001, uGain.w) * vTone, w9); }     // (our own cell a little paler than its neighbours, so that the eye has one to hold on to all the way down)
  gl_FragColor = uAR > 0.5 ? vec4(fxFin(c) * vOn, vOn) : vec4(fxFin(mix(vBk, c, vOn)), 1.0);
}
`;
    // (every pixel worked out once: only the triangles at our own cell's window, a thing of their own while it stands open, may drop one)
    const whole = FLESH.whole(set, m, [TORN]), few = net.few.map(a => { const h = FLESH.part(net.cel, new THREE.BufferAttribute(a, 1), 0, a.length / 3); h.name = 'ht_net'; h.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1040); return h; }), add = (h, mat) => { const e = new THREE.Mesh(h, mat); e.frustumCulled = false; e.renderOrder = -1; e.name = 'ht_net'; g.add(e); return e; };
    const plain = whole.clone(); plain.uniforms = Object.assign({}, whole.uniforms, { uLive: { value: new THREE.Vector2(-9, -8) } });     // (the pieces round it wear their picture always)
    const mid = add(net.cel, whole), torn = add(FLESH.part(net.cel, net.cel.index, 0, net.win), m), about = [];
    // its own neighbours: the same piece eight times round it, turned over at its rims, where every row of cells goes on into its own likeness. So real cells fill the view
    for (const sy of [0, -1, 1]) for (const sx of [0, -1, 1]) if (sx || sy) { const e = add(few[1], plain); e.matrixAutoUpdate = false; e.matrix.makeScale(sx ? -1 : 1, sy ? -1 : 1, 1); e.userData.side = [sx, sy]; about.push(e); }
    return { g, uGo, uC, uOurs, uOpenK, uLive, prime: few, put(wide, many, from, w) {
      mid.geometry = wide ? few[wide - 1] : net.cel; if (!wide) net.cel.setDrawRange(from, net.within(9e6 * w) - from); torn.visible = from > 0; const x = 2 * MX * uGo.value.x, y = 2 * MY * uGo.value.y;
      const um = w * 1e6; uRim.value.z = um / (3 * MX); uRim.value.w = um / (3 * MY); uBow.value.set(BOW[0], BOW[1], BOW[2]).multiplyScalar(um * um * 1e-3); for (const e of about) { const [sx, sy] = e.userData.side; e.visible = many && !(sx && MX > SIGHT * um) && !(sy && MY > SIGHT * um);     // (beside the view, 64 degrees off, a piece may go)
        e.matrix.elements[12] = sx * x; e.matrix.elements[13] = sy * y; e.matrixWorldNeedsUpdate = true; } } };
  };
  return net;
})();
