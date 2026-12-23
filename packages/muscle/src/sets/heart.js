// Heart: among the cells of the heart's wall, then the whole heart, beating; opened along its length, its outline at rest round it, its titin lit, and home beside the arm.
// The shape is one healthy heart from a scan (Rodero et al.); what was added to it, and what is only drawn: notes/heart.md. The model: models/heart.py, models/heart.mjs.
// Everything that belongs to the heart (muscle, fat, vessels, valves, cords, the cut face, the lines) moves by one field, so nothing slides on anything else:
//   p(t) = turn about the long axis by twist * K [ p + squeeze * U ] + atria * A        U, K, A: the field at p (SETS.heart.prep looks it up for every point, once)
// Lengths: the heart in millimetres in a frame of its own (x to the right heart, y out of the cut face, z from the tip to the base), its cells in thousandths of them.
SETS.heart = function (K) {
  const { THREE, clamp, lerp } = K, set = K.newSet('heart'), fx = FX.of(set), M = MUSCLE_DATA, J = M.join, ST = J.stripes, G = SETS.heart.got, D = MODELS.meta('heart'), W = D.view, F0 = D.focus;
  const s01 = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }, V3 = a => new THREE.Vector3(a[0], a[1], a[2]);
  const root = new THREE.Group(), hrt = new THREE.Group(), tis = new THREE.Group(); set.group.add(root, tis); root.add(hrt); hrt.matrixAutoUpdate = tis.matrixAutoUpdate = false;
  const pic = (n, one) => { const t = MODELS.tex('heart', n); if (one) t.format = THREE.RedFormat; t.anisotropy = 8; return t; };
  // ---- how it moves: uB: squeeze, twist, atria, the great vessels' swell; uV: how far the valves between the rooms stand open, and those to the great vessels; uLid: the front half's turn
  const uB = { value: new THREE.Vector4() }, uV = { value: new THREE.Vector2() }, uLid = { value: new THREE.Vector4(1, 0, W.hinge[0], W.hinge[1]) }, uK = { value: new THREE.Vector4(0, 1, 0, 0) }, uGo = { value: new THREE.Vector2() }, uShow = { value: 1 }, uE1 = { value: new THREE.Vector3(1, 0, 0) }, uE2 = { value: new THREE.Vector3(0, 1, 0) }, uE3 = { value: 1 };
  const HEAD = `#ifdef attribute
attribute vec4 aU, aA, aNN, aBk; uniform vec4 uB, uLid; uniform vec2 uV;
#ifdef VALVE
attribute vec4 aD;
#endif
void beat(inout vec3 p, inout vec3 n, float open) {
  vec3 r = position * ${D.q.toFixed(4)} + vec3(${D.p0.map(x => x.toFixed(3)).join(', ')}); n = normalize(mix(fxOct(aNN.xy), fxOct(aNN.zw), open));
  p = r + aU.xyz * (uB.x / 500.0);
#ifdef VALVE
  p += aD.xyz * (open / 500.0);
#endif
  float w = -aU.w * uB.y / 1000.0, c = cos(w), s = sin(w); mat2 T = mat2(c, s, -s, c); p.xy = T * p.xy; n.xy = T * n.xy; p += aA.xyz * (uB.z / 1000.0);
}
void lid(inout vec3 p, inout vec3 n) { float lk = (1.0 - uLid.x) * 0.5359; mat2 T = mat2(uLid.x, uLid.y, -uLid.y, uLid.x); p.xy = uLid.zw + T * (p.xy - uLid.zw) + lk * vec2(-15.0 + 21.0 * lk * lk * lk, -48.5); p.z -= lk * 20.0; n.xy = T * n.xy; }
#endif
varying vec3 vR;
`;
  // the surfaces: colour, and the relief that is finer than the mesh (a picture of heights, its slope taken from pixel to pixel)
  const SKIN = `uniform sampler2D tCol, tHgt, tFib; uniform vec4 uK; uniform vec2 uGo; uniform float uGl;
vec3 relief(vec3 N, vec2 uv, float up, out float h0) { vec2 a = dFdx(uv), b = dFdy(uv); h0 = texture2D(tHgt, uv).r; float hx = texture2D(tHgt, uv + a).r - h0, hy = texture2D(tHgt, uv + b).r - h0; vec3 x = dFdx(vP), y = dFdy(vP), r1 = cross(y, N), r2 = cross(N, x); float d = dot(x, r1); return normalize(abs(d) * N - sign(d) * up * (hx * r1 + hy * r2)); }
`;
  const ME = [[1, 0, 0], [0, 1, 0]].map(V3), al = V3(F0.along).normalize(), ou = V3(F0.out).normalize(); al.addScaledVector(ou, -al.dot(ou)).normalize(); const ac = new THREE.Vector3().crossVectors(ou, al);
  const uGl = { value: 1 }, U = (col, hgt, fib) => ({ uB, uV, uLid, uK, uGo, uGl, tCol: { value: col }, tHgt: { value: hgt }, tFib: { value: fib } }), add = (g, m, to) => { const e = new THREE.Mesh(g, m); e.frustumCulled = false; (to || hrt).add(e); return e; };
  const WET = `
  { float h0; vec3 N = normalize(vN); vec3 t = texture2D(tCol, vUv).rgb; float fp = length(fwidth(vUv)) * 1448.0; m.n = relief(N, vUv, uK.x * smoothstep(0.08, 0.42, fp), h0);
    float pale = smoothstep(0.50, 0.74, t.g / max(t.r, 0.01)), meat = 1.0 - pale, blood = 1.0 - smoothstep(0.10, 0.22, t.r); m.col = t * t; m.open *= 1.0 - 0.8 * blood; m.coat *= (1.0 - blood) * smoothstep(0.10, 0.75, m.open);
    m.rough = mix(0.46, 0.50, pale) + 0.4 * blood + 0.10 * smoothstep(0.8, 3.0, fp); m.wrap = mix(0.10, 0.30, pale); m.coat *= mix(1.0, 0.55, pale);
    GOLD
    { vec3 R = reflect(-V, m.n); float e = 1.0 - clamp(dot(m.n, V), 0.0, 1.0), wet = (0.35 + 0.65 * meat) * m.sun * (1.0 - blood) * smoothstep(3.2, 0.6, fp); float g1 = exp2(-420.0 * (1.0 - dot(R, uKey))), g2 = exp2(-700.0 * (1.0 - dot(R, normalize(vec3(0.30, 0.80, 0.52))))); m.emi += vec3(1.0, 0.97, 0.92) * ((g1 * 2.2 + g2 * 1.3) * wet * (0.5 + 2.0 * e * e)); }
    DEEP
  }`;
  // the gold, outside: single strands, lit one after the other from the tip up (extFib: how near a strand is, 1 on it; extArr: when the light comes there); within, a grain along the fibres
  const GOLD = `if (uGo.x > 0.001) { float d = (1.0 - texture2D(tFib, vUv).r) * 1.5, pw = fp * 0.23, w = 0.125, at = texture2D(tArr, vUv).r, g = uGo.x * 1.12 - 0.02, on = smoothstep(at - 0.01, at + 0.05, g), head = on * (1.0 - smoothstep(0.03, 0.16, g - at)) * (1.0 - smoothstep(0.85, 1.0, uGo.x));
      float line = (1.0 - smoothstep(w - 0.45 * pw, w + 0.75 * pw + 0.04, d)) * min(1.0, 2.2 * w / max(pw, 0.01)), halo = exp2(-6.5 * d * d) * smoothstep(1.45, 0.9, d);
      m.col *= 1.0 - min(1.0, 2.0 * uGo.x) * (0.26 + 0.20 * meat) * (1.0 - 0.5 * line); m.coat *= 1.0 - 0.5 * min(1.0, 2.0 * uGo.x); m.emi += (vec3(1.0, 0.47, 0.075) * (1.55 * line + 0.13 * halo) + vec3(1.0, 0.75, 0.35) * (1.6 * line + 0.25 * halo) * head) * (on * uGl * (0.35 + 0.65 * m.open)); }`;
  const GOLD_IN = `if (uGo.x > 0.001) { float f = texture2D(tFib, vUv).r; m.col *= 1.0 - uGo.x * (0.30 + 0.25 * meat); m.emi += vec3(1.0, 0.47, 0.075) * (uGo.x * uGl * (1.25 * f * f + 0.10 * f) * (0.30 + 0.70 * m.open)); }`;
  // the wall from close by, a thousand times enlarged: one picture round the place F we come out of, the angle across and the logarithm of the distance down, so that it is as fine at every size (models/heart.py,
  // stage s18): the chains of cells go on in it from where the cells themselves end, further out it is the heart's own skin. It is lit beforehand, and even in brightness from the
  // cells to the skin: what the skin is brighter by (Z.gain) comes on as we draw back. px: a pixel's width there, in mm
  const Z = D.zoom, uDeep = { value: pic('deep') }; uDeep.value.wrapS = THREE.RepeatWrapping; const uFar = { value: new THREE.Vector3(1, 1, 1) }, FAR = V3(Z.gain);
  const DEEPS = `uniform sampler2D tDeep;
vec3 deep(vec2 q, float px) { float r = max(length(q), 1e-4); vec3 c = textureLod(tDeep, vec2(atan(q.y, q.x) * 0.1591549, (log(r) - ${Math.log(Z.r0).toFixed(5)}) * ${(1 / Math.log(Z.r1 / Z.r0)).toFixed(6)}), max(log2(px * ${(Z.across / (2 * Math.PI)).toFixed(2)} / r), 0.0)).rgb; return c * c; }
`, POOL = `float pool(vec2 q) { float r = length(q) * uK.y / 3.3; r *= r; return 0.10 + 0.90 / (1.0 + r * r); }   // (light falls where we look, and is lost round it)
`, SHOW = 'gl_FragColor = uAR > 0.5 ? vec4(fxFin(c) * vOn, vOn) : vec4(fxFin(mix(vBk, c, vOn)), 1.0);';
  const DEEP = `if (uK.z > 0.001) { float k = 1.0 - uK.z; m.col *= k; m.open *= k; m.sun *= k; m.coat *= k; m.emi = mix(m.emi, deep(vR.xy, vR.z) * uFar * pool(vR.xy), uK.z); }`;
  const face = (o, more) => Object.assign({ uv: true, rough: 0.4, coat: 0.6, wrap: 0.1 }, o, more);
  const ext = add(G.ext, FX.solid(set, face({ geo: G.ext, uniforms: Object.assign(U(pic('extCol'), pic('extHgt', 1), pic('extFib', 1)), { uShow, uFar, tDeep: uDeep, tArr: { value: pic('extArr', 1) }, uF: { value: V3(F0.at) }, uAl: { value: al }, uAc: { value: ac } }), last: 'vOn *= uShow; vR.z = d / (uPx * projectionMatrix[1][1] * max(uK.y, 1e-3));', head: HEAD, fhead: SKIN + 'uniform sampler2D tArr; uniform vec3 uFar;\n' + DEEPS + POOL, body: WET.replace('DEEP', DEEP).replace('GOLD', GOLD),
    move: 'beat(p, n, uB.x); p += n * (uB.w * aBk.z * 0.55); if (aA.w > 0.0) lid(p, n); { vec3 q = position * ' + D.q.toFixed(4) + ' + vec3(' + D.p0.map(x => x.toFixed(3)).join(', ') + ') - uF; vR = vec3(dot(q, uAl), dot(q, uAc), 0.0); } vBake.xy = vec2(aBk.x, mix(aBk.y, 0.9 * aBk.x, clamp(uLid.y * 2.0 + 1.0 - uLid.x, 0.0, 1.0) * aA.w));' })));
  ext.material.vertexShader = ext.material.vertexShader.replace('varying vec3 vR;', 'varying vec3 vR; uniform vec3 uF, uAl, uAc; uniform vec4 uK; uniform float uShow;');
  ext.material.fragmentShader = ext.material.fragmentShader.replace('vec3 V = normalize(vV); Mat m;', 'if (uK.z > 0.999) { vec3 c = deep(vR.xy, vR.z) * uFar * pool(vR.xy); ' + SHOW + ' return; }   // (close by it is that picture and nothing else)\n  vec3 V = normalize(vV); Mat m;');
  const inn = add(G.int, FX.solid(set, face({ geo: G.int, uniforms: U(pic('intCol'), pic('intHgt', 1), pic('intFib', 1)), head: HEAD, fhead: SKIN, body: WET.replace('DEEP', '').replace('GOLD', GOLD_IN), move: 'beat(p, n, uB.x); if (aA.w > 0.0) lid(p, n); vBake.xy = aBk.xy; vR = vec3(0.0);' })));
  const val = add(G.val, FX.solid(set, { geo: G.val, rough: 0.42, coat: 0.6, wrap: 0.35, thin: 0.25, side: THREE.DoubleSide, defines: { VALVE: 1 }, uniforms: { uB, uV, uLid }, head: HEAD, move: 'float o = aD.w > 0.5 ? uV.y : uV.x; beat(p, n, o); if (aA.w > 0.0) lid(p, n); vBake = vec4(aBk.w, 0.35 + 0.65 * aBk.w, 0.6, 0.0); vCol.rgb = aBk.rgb * aBk.rgb; vR = vec3(0.0);' }));
  // ---- its outline at rest: the edge of a thin shell, and the lines of the cut
  const uGh = { value: 0 }, gho = add(G.gho, FX.glass(set, { geo: G.gho, col: '#d5e6dc', rough: 0.4, cover: 0, edge: 0.55, shine: 0.25, uniforms: { uGh }, head: '#ifdef attribute\nattribute vec4 aNN;\n#endif\nvarying float vFr;', move: `p = position * ${D.q.toFixed(4)} + vec3(${D.p0.map(x => x.toFixed(3)).join(', ')}); n = fxOct(aNN.xy); vFr = p.y;`, fhead: 'uniform float uGh; uniform vec2 uGo;', body: 'float gk = uGh * (1.0 - min(1.0, uGo.y * 3.0) * smoothstep(-3.0, 1.0, vFr));' }));
  gho.material.uniforms.uGo = uGo; gho.material.fragmentShader = gho.material.fragmentShader.replace('gl_FragColor = vec4(o, a) * vOn;', 'float rim = pow(1.0 - nv, 3.5); gl_FragColor = vec4(vec3(0.62, 0.80, 0.73) * rim, rim * 0.6) * (0.75 * vOn * gk);'); gho.renderOrder = 41;
  const cut = FX.threads(set, G.lines.map(([k, pts]) => ({ pts, w: k ? 0.26 : 0.42, col: k ? '#ffd9c8' : '#e2f2ea', light: k ? 0.7 : 1 })), { light: 0.8, minPx: 0.7, order: 42 }); hrt.add(cut);
  // ---- its cells. Up close they fill the whole view, twice in a headset, so their light is worked out cheaply: their skin is one picture (tile, below), the light all round and the shade are the corners', one mirror look a
  // pixel, no noise and no slopes taken from pixel to pixel. Round them lies the wall as one flat sheet with the picture of it (DEEPS): it has a pit where the cells are, their last ends dive under its rim; drawn back they flatten into it
  const NEAR = 0.70, uC = { value: new THREE.Vector4() }, uRun = { value: 0 }, uCl = { value: new THREE.Vector3() }, uCd = { value: new THREE.Vector3() }, CL0 = [0.66, 0.29, 0.205], CL1 = [0.415, 0.122, 0.084], CD0 = [0.27, 0.030, 0.024], CD1 = [0.200, 0.030, 0.024];
  const skin = new THREE.DataTexture(G.skin, 256, 512, THREE.RGBAFormat); skin.wrapS = skin.wrapT = THREE.RepeatWrapping; skin.magFilter = THREE.LinearFilter; skin.minFilter = THREE.LinearMipmapLinearFilter; skin.generateMipmaps = true; skin.anisotropy = 4; skin.needsUpdate = true;
  const near_ = { uC, uRun, uK, uCl, uCd, uE1, uE2, uE3, uShow, tSkin: { value: skin }, tDeep: uDeep }, own = (m, body) => { m.fragmentShader = m.fragmentShader.slice(0, m.fragmentShader.lastIndexOf('void main() {')) + body; };
  // the stripes: ph: how far along (one a stripe), s: 0 in the middle of a dark band, 1 between two bright ones; aa: a pixel, in stripes
  const STRIPE = 's = abs(fract(ph + 0.5) - 0.5) * 2.0, keep = 1.0 - smoothstep(0.35, 0.8, aa), z = smoothstep(0.90 - aa, 0.97, s) * keep, dark = 1.0 - smoothstep(uC.z - 1.6 * aa, uC.z + 1.6 * aa, s);';
  const celM = FX.solid(set, { geo: G.cel, rough: 0.42, uniforms: near_, head: `#ifdef attribute
attribute vec4 aNN, aS, aBk; uniform vec4 uC, uK; uniform vec3 uE1, uE2; uniform float uE3;
#endif
varying vec4 vS, vT, vL; varying vec3 vAmb;`, move: `p = position * ${D.q.toFixed(4)}; n = normalize(aNN.xyz); vS = vec4(aS.xyz * ${D.q.toFixed(4)}, aS.w < 0.0 ? -1.0 : 0.80 + 0.42 * fract(aS.w * 0.073)); vec2 uw = (aBk.xy - 0.5) * 2.5; vT = vec4(p.x / 64.0 + aS.w * 0.37, (uw.x * 9.0 + uw.y * 5.0) / 32.0 + aS.w * 0.31, uw);
  float rim = 1.0 - smoothstep(0.60, 0.94, length(p.xy / vec2(258.0, 210.0))); vec2 b = abs(p.xy) - vec2(262.0, 214.0); vec2 q2 = p.xy * 0.001; p.z = mix(-14.0, p.z, uC.x) - 27.0 * smoothstep(-70.0, -4.0, max(b.x + 38.0 * (0.5 + 0.5 * sin(p.y * 0.19 + sign(p.x)) * sin(p.y * 0.071 + 2.0 * p.x / (abs(p.x) + 1.0))), b.y)); p = uE1 * p.x + uE2 * p.y + vec3(0.0, 0.0, p.z * uE3);`,
    last: `vOn *= mix(1.0, rim, uC.y); { vec4 n1 = vec4(vN, 1.0); float op = 0.06 + 0.94 * aBk.z * aBk.z, r = length(q2) * uK.y / 3.3; r *= r; vAmb = max(vec3(dot(uShR, n1), dot(uShG, n1), dot(uShB, n1)), 0.0) * (op / (1.0 - 0.85 * (1.0 - op) * vec3(0.28, 0.07, 0.05)) * uGain.y); vL = vec4(0.45 * d / (uPx * projectionMatrix[1][1] * length(A[0])) + 0.02, aBk.w, op, (0.10 + 0.90 / (1.0 + r * r)) * uK.w * uGain.w); }`,
    fhead: 'uniform float uRun; uniform vec4 uC; uniform vec3 uCl, uCd; uniform sampler2D tSkin;' });
  own(celM, `void main() {
  vec3 V = normalize(vV), N = normalize(vN); vec4 k = texture2D(tSkin, vT.xy); float aa = vL.x; mediump vec3 c; vec3 n;
  if (vS.w > 0.0) {
    float ph = vS.x * 0.5 + (k.r - 0.5) * 1.5 * uC.w, ${STRIPE}
    vec2 e = vec2(vS.z / 8.5, (vT.z - 0.12) / 0.34), f = vec2(e.x * 0.5, e.y); float up = smoothstep(0.35, 0.70, vT.w), nu = (1.0 - smoothstep(0.52, 1.10, dot(e, e))) * up, po = dot(f, f), pol = max(nu, 0.6 * up * max(0.0, 1.0 - 0.55 * po * po));   // (the nucleus in the middle of its cell, just under the skin, and the plain ends it lies between)
    z *= 1.0 - pol; dark = mix(uC.z * 0.92, dark, keep * (1.0 - 0.8 * pol));
    c = mix(uCl, uCd, dark) * ((1.0 - 0.40 * z) * k.g * 1.4 * vS.w); c = mix(c, vec3(0.30, 0.125, 0.165) * (0.75 + 0.4 * k.g), nu * 0.85);
    float dd = vS.y + (k.b - 0.5) * 10.0, bar = 1.0 - smoothstep(0.70, 0.85 + 2.0 * aa, abs(dd));   // (the discs where one cell ends and the next begins: they run in steps, a stripe or more each)
    c = mix(c, vec3(0.055, 0.008, 0.014), bar * 0.88); n = N + vec3((0.20 * keep * (abs(fract(ph + 0.25) - 0.5) * 4.0 - 1.0) * (nu - 1.0) - 0.9 * clamp(dd, -1.0, 1.0) * bar), vec2(-N.z, N.y) * ((k.a - 0.5) * 0.55));
  } else {
    float q = vS.x / 8.2 - uRun * 1.1, i = floor(q), f = abs(q - i - 0.5) * 2.0, w = 0.62 + 0.30 * fract(i * 0.618), r = 1.0 - smoothstep(w - 0.16, w + 0.10, f);   // (a fine vessel: red cells go by in it, one behind the other)
    c = mix(vec3(0.225, 0.052, 0.040), vec3(0.165, 0.010, 0.010), r); n = N + vec3(0.45 * r * (q - i - 0.5) * smoothstep(0.2, 0.9, f), 0.0, 0.0);
  }
  n = normalize(n); float nv = clamp(dot(n, V), 0.0, 1.0), e1 = 1.0 - nv, e2 = e1 * e1; const vec3 W = 0.22 * vec3(1.0, 0.45, 0.3);
  c *= uKeyC * clamp((vec3(dot(n, uKey)) + W) / (1.0 + W), 0.0, 1.0) * (vL.y * uGain.x) + vAmb;
  c += textureLod(uEnv, 2.0 * nv * n - V, 1.3).rgb * ((0.05 + 0.55 * e2 * e2 * e1) * clamp(vL.z * 1.25 - e1 * (1.0 - vL.z), 0.0, 1.0) * (0.55 + 0.45 * vL.y) * uGain.z);
  c *= vL.w; ${SHOW}
}
`);
  const cel = add(G.cel, celM, tis); cel.renderOrder = -1;   // (before the wall round them)
  // the sheet: a ring round the cells that follows the wall's own curve (Z.bend), with the pit within
  const plate = (() => {
    const P = [0, 0, 1], I = [], m = 64, R = [[150, 132, 1], [236, 188, 0], [330, 300, 0], [520, 500, 0], [860, 860, 0], [1400, 1400, 0], [2200, 2200, 0], [3200, 3200, 0], [4600, 4600, 0]];
    R.forEach(([a, b, k], i) => { const sq = i < 3 ? 1 : i === 3 ? 0.5 : 0; for (let j = 0; j < m; j++) { const t = 2 * Math.PI * (j + 0.5) / m, c = Math.cos(t), s = Math.sin(t), l = Math.max(Math.abs(c), Math.abs(s)), f = lerp(1, 1 / l, sq); P.push(a * c * f, b * s * f, k); } });
    for (let j = 0; j < m; j++) { const n = (j + 1) % m; I.push(0, 1 + j, 1 + n); for (let i = 0; i + 1 < R.length; i++) { const a = 1 + i * m + j, b = 1 + i * m + n; I.push(a, a + m, b, b, a + m, b + m); } }
    const pos = new Float32Array(P.length), pit = new Float32Array(P.length / 3); for (let i = 0; i < pit.length; i++) { const x = P[3 * i], y = P[3 * i + 1], u = x / 1000, v = y / 1000, z = Z.bend; pos[3 * i] = x; pos[3 * i + 1] = y; pos[3 * i + 2] = 1000 * (z[0] * u * u + z[1] * u * v + z[2] * v * v + z[3] * u + z[4] * v); pit[i] = P[3 * i + 2]; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(Float32Array.from(pos, (x, i) => (i % 3 === 2 ? 1 : 0)), 3)); g.setAttribute('aPit', new THREE.BufferAttribute(pit, 1)); g.setIndex(I);
    const e = FX.solid(set, { geo: g, uniforms: near_, head: '#ifdef attribute\nattribute float aPit; uniform vec4 uC, uK; uniform vec3 uE1, uE2; uniform float uShow;\n#endif\nvarying vec4 vQ;', move: 'vQ = vec4(p.xy, 0.0, aPit * uC.x); p = uE1 * p.x + uE2 * p.y + vec3(0.0, 0.0, p.z - 60.0 * vQ.w);', last: 'vOn *= uShow; vQ.z = d / (uPx * projectionMatrix[1][1] * length(A[0]));', fhead: 'uniform vec4 uC, uK; uniform vec3 uCl, uCd; uniform sampler2D tSkin;\n' + DEEPS + POOL });
    own(e, `void main() {
  vec2 q = vQ.xy * 0.001; vec3 c = deep(q, vQ.z * 0.001); float aa = 0.45 * vQ.z + 0.02, st = (1.0 - smoothstep(0.30, 0.44, length(q))) * (1.0 - smoothstep(0.35, 0.8, aa));
  if (st > 0.0) { vec4 k = texture2D(tSkin, vQ.xy * vec2(0.015625, 0.028)); float ph = vQ.x * 0.5 + (k.r - 0.5) * 1.5 * uC.w, ${STRIPE} c *= mix(vec3(1.0), mix(uCl, uCd, dark) * ((1.0 - 0.40 * z) * k.g * 1.58) / (0.62 * uCd + 0.353 * uCl), st); }   // (its stripes, as long as one can see them)
  c *= pool(q) * (1.0 - 0.96 * smoothstep(0.25, 1.0, vQ.w)) * uGain.w; ${SHOW}
}
`); return add(g, e, tis);
  })();
  const DEF = 'A = uE1 * A.x + uE2 * A.y + vec3(0.0, 0.0, A.z * uE3); B = uE1 * B.x + uE2 * B.y + vec3(0.0, 0.0, B.z * uE3);';
  const col = FX.threads(set, G.fib.map((pts, i) => ({ pts, w: 0.13 + 0.12 * ((i * 7) % 5) / 5, col: '#d9b9a4', light: 0.4 + 0.3 * ((i * 3) % 4) / 4 })), { light: 0.5, minPx: 0.4, move: DEF, head: '#ifdef attribute\nuniform vec3 uE1, uE2; uniform float uE3;\n#endif\n', uniforms: { uE1, uE2, uE3 } }); tis.add(col);
  // ---- the poses: as it hangs in the chest; opened, the cut towards you; and, while we are in its wall, the place we look at square before us, its fibres level
  const Q = m => { const a = new THREE.Matrix4(); a.set(m[0][0], m[0][1], m[0][2], 0, m[1][0], m[1][1], m[1][2], 0, m[2][0], m[2][1], m[2][2], 0, 0, 0, 0, 1); return new THREE.Quaternion().setFromRotationMatrix(a); };
  const q0 = Q(W.M0), q1 = Q(W.M1), qf = Q([al.toArray(), ac.toArray(), ou.toArray()]), PV = new THREE.Vector3(8, 6, 52), at0 = PV.clone().applyQuaternion(q0).sub(V3(W.centre)).multiplyScalar(W.k), at1 = new THREE.Vector3(-0.12, -0.11, 0.707), K0 = W.k, K1 = W.k * 0.80, UM = 0.0152, BIG = Math.log(UM * 1000 / K0), IN = Math.log(ST.pitch / (2 * UM));
  const q = new THREE.Quaternion(), p = new THREE.Vector3(), w = new THREE.Vector3(), sc = new THREE.Vector3(), a = new THREE.Vector3(), one = new THREE.Quaternion(), HEART = [0, 0, 0], CELL = [0.1, 0.2, 0.15], WALL = [0, 0, 0], TIP = [0, 0, 0], F = V3(F0.at), CV = SETS.heart.curves, B = { c: 0, w: 0, a: 0, v: 0, s: 0, p: 0 };
  function spot(o, x, y, z) { a.set(x, y, z).applyMatrix4(hrt.matrix); o[0] = a.x * root.scale.x + root.position.x; o[1] = a.y * root.scale.x + root.position.y; o[2] = a.z * root.scale.x + root.position.z; }
  function update(S, t) {
    CV(B, t, S.heart_rate); const cl = clamp(S.heart_cells, 0, 1), h = s01(S.heart_home), op = S.heart_cut, e1 = s01(op / 0.55), e2 = s01((op - 0.10) / 0.90), sh = S.heart_a === undefined ? 1 : S.heart_a;
    uB.value.set(B.c, B.w, B.a, B.p); uV.value.set(B.v, B.s); const la = W.lid * Math.PI / 180 * e2; uLid.value.x = Math.cos(la); uLid.value.y = Math.sin(la); const gold = S.heart_gold * (1 - s01(h * 1.3)); uGo.value.set(gold, e2); uGl.value = 1.15 - 0.4 * B.c;                    // (the spring is long while the heart is filled, and glows a little more)
    // in from the wall: everything grows about the one place F, which the beat may not carry off
    const near = Math.exp(BIG * cl), k = lerp(K0, K1, e1) * near, fr = s01(cl * 2.2);
    q.slerpQuaternions(q0, q1, e1); if (fr > 0) q.slerp(qf, fr);
    p.lerpVectors(at0, at1, e1); { const b = 4 * e2 * (1 - e2); p.y -= 0.6 * e1 * (1 - e1) + 0.3 * b; p.z -= 0.9 * b; }   // (it steps back while the front half swings out, so that both stay in the picture)
    w.copy(PV).applyQuaternion(q).multiplyScalar(k); p.sub(w);                                     // the heart's own origin, as it stands whole
    if (cl > 0) { go(w, F, G.at).applyQuaternion(q); a.copy(F).applyQuaternion(q0).multiplyScalar(K0); const hold = Math.min(1, cl * 6); p.copy(at0).addScaledVector(w0, 1).add(a).multiplyScalar(s01(1 - cl) * (1 - s01(cl * 1.6))); w.multiplyScalar(-k); p.add(w); if (hold < 1) { a.copy(PV).applyQuaternion(q).multiplyScalar(-k).add(at0); p.lerp(a, 1 - s01(hold)); } }
    const zo = s01((cl - 0.55) / 0.45) * lerp(-1.25, 0.55, s01((sh - 0.25) / 0.4)), close = cl >= NEAR; p.z += zo;   // (the cell comes up round the striped band of the scene before and takes it in)
    hrt.matrix.compose(p, q, sc.setScalar(k)); hrt.matrixWorldNeedsUpdate = true;
    root.visible = !close; uFar.value.set(1, 1, 1).lerp(FAR, 1 - s01((cl - 0.40) / 0.30)); root.scale.setScalar(lerp(1, J.home.s, h) * (h > 0.5 ? lerp(0.84, 1, sh) : 1)); root.position.set(J.home.at[0] * h, J.home.at[1] * h, J.home.at[2] * h); root.rotation.y = J.home.yaw * Math.PI / 180 * h;
    const size = k * root.scale.x; uShow.value = s01((sh - 0.6) / 0.4); uK.value.set(1.0 * size, cl > 0.02 ? k : 0, s01((Math.log(near) - 1.5) / 1.9), lerp(1, 0.88, s01((0.90 - cl) / 0.09))); inn.visible = val.visible = op > 0.001;
    uGh.value = S.heart_ghost; gho.visible = S.heart_ghost > 0.004; cut.visible = S.heart_ghost * e2 > 0.004; cut.material.uniforms.uLine.value.y = 0.8 * S.heart_ghost * e2;
    // the cells: as they come they lie inside head's striped band (J.stripes), then we draw back
    tis.visible = close; if (close) {
      const inw = Math.exp(IN * (1 - s01((sh - 0.15) / 0.85))), s = UM * near / Math.exp(BIG) * inw, b = s01((cl - 0.74) / 0.2), c = B.c, look = s01((sh - 0.3) / 0.6); tis.matrix.makeScale(s, s, s); tis.matrix.elements[14] = zo; tis.matrixWorldNeedsUpdate = true;
      // the squeeze: a cell shortens by itself; seen with the wall round it, both go as the wall does at this place
      go(w, F, G.at); go(e1_, FA, G.atA).sub(w).multiplyScalar(0.5).applyQuaternion(qf); go(e2_, FC, G.atC).sub(w).multiplyScalar(0.5).applyQuaternion(qf); uE1.value.copy(e1_).lerp(a.set(1 - 0.13 * c, 0, 0), b); uE2.value.copy(e2_).lerp(a.set(0, 1 + 0.06 * c, 0), b); uE3.value = 1 + 0.06 * c;
      uC.value.set(s01((cl - NEAR - 0.01) / 0.10), 1 - s01((sh - 0.6) / 0.4), 0.62 / (1 - 0.13 * c * b), 0.1 + 0.9 * look); uCl.value.fromArray(CL0).lerp(a.fromArray(CL1), look); uCd.value.fromArray(CD0).lerp(a.fromArray(CD1), look); uRun.value = t; col.visible = cl > 0.8; plate.visible = sh > 0.6;
    }
    fx.gain(1.12 - 0.42 * gold, 1 - 0.25 * gold, 0.72); spot(HEART, 10, 20, 50); spot(WALL, -32, 0, 46); spot(TIP, 0, 0, 0);
  }
  const FA = F.clone().addScaledVector(al, 2), FC = F.clone().addScaledVector(ac, 2), e1_ = new THREE.Vector3(), e2_ = new THREE.Vector3();
  function go(o, P, g) { const x0 = P.x + g[0] * B.c, y0 = P.y + g[1] * B.c, r = -g[3] * Math.PI / 180 * B.w, c = Math.cos(r), s = Math.sin(r); return o.set(x0 * c - y0 * s + g[4] * B.a, x0 * s + y0 * c + g[5] * B.a, P.z + g[2] * B.c + g[6] * B.a); }   // (where the beat has carried a place, g: the field there)
  const w0 = PV.clone().applyQuaternion(q0).multiplyScalar(-K0);
  return Object.assign(set, {
    params: { heart_cells: 0, heart_rate: 62, heart_cut: 0, heart_ghost: 0, heart_gold: 0, heart_home: 0 }, mood: { top: '#030706', low: '#010302', pool: '#234a3e', size: 1.12, up: 0.04 }, update,
    cam: { default: [6, 6, 3.7, 0, -0.09, 0], cells: ST.view, heart: [6, 6, 3.7, 0, -0.09, 0], open: [4, 6, 4.05, 0.12, -0.09, 0], home: J.home.view },
    anchors: { heart: () => HEART, cell: () => CELL, wall: () => WALL, tip: () => TIP },
    labels: [{ text: () => [T('lbl.heartcell'), ''], at: 'cell', alpha: S => s01(4 * S.heart_cells - 3), minor: true }, { text: () => [T('lbl.wall'), ''], at: 'wall', alpha: S => s01(3 * S.heart_cut - 2) * (1 - S.heart_home) }],
    controls: [{ key: 'view', label: T('ctl.view'), options: [['heart', T('ctl.heart.heart')], ['open', T('ctl.heart.open')], ['cells', T('ctl.heart.cells')]] }, { key: 'rate', label: T('ctl.heart.rate'), options: [['rest', T('ctl.heart.rest')], ['run', T('ctl.heart.run')], ['sleep', T('ctl.heart.sleep')]] }, { key: 'gold', label: T('lbl.titin'), options: [['off', T('ctl.off')], ['on', T('ctl.on')]] }],
    explore(c) { return { heart_cells: c.view === 'cells' ? 1 : 0, heart_cut: c.view === 'open' ? 1 : 0, heart_ghost: c.view === 'open' ? 1 : 0, heart_rate: c.rate === 'run' ? 130 : c.rate === 'sleep' ? 48 : 62, heart_gold: c.gold === 'on' ? 1 : 0, heart_home: 0 }; },
  });
};
(() => {
  // ================================================================ the beat, over time ==
  // From the start of the squeeze (milliseconds, at 65 beats a minute): how far it is drawn together, wrung, the upper chambers; the valves; the swell of the great vessels.
  // The squeeze takes much the same time at any rate (it goes with the root of the beat's length), the rest between gives way: as it is measured in people
  const smooth = (X, Y) => { const n = X.length, d = [], m = [], o = new Float32Array(461); for (let i = 0; i < n - 1; i++) d.push((Y[i + 1] - Y[i]) / (X[i + 1] - X[i])); for (let i = 0; i < n; i++) m.push(i === 0 || i === n - 1 || d[i - 1] * d[i] <= 0 ? 0 : 2 / (1 / d[i - 1] + 1 / d[i])); for (let k = 0, i = 0; k <= 460; k++) { const x = 2 * k; while (i < n - 2 && x > X[i + 1]) i++; const h = X[i + 1] - X[i], t = Math.min(1, (x - X[i]) / h), u = t * t, v = u * t; o[k] = (2 * v - 3 * u + 1) * Y[i] + (v - 2 * u + t) * h * m[i] + (3 * u - 2 * v) * Y[i + 1] + (v - u) * h * m[i + 1]; } return o; };
  const C = smooth([0, 50, 90, 160, 240, 320, 360, 440, 500, 580, 660, 790, 890, 920], [0, 0, 0.10, 0.55, 0.85, 0.99, 1, 1, 0.62, 0.28, 0.20, 0.17, 0, 0]), TW = smooth([0, 50, 100, 200, 300, 360, 400, 440, 520, 620, 920], [0, -0.08, 0.12, 0.65, 0.97, 1, 0.80, 0.52, 0.14, 0.02, 0]);
  const AT = smooth([0, 20, 780, 855, 920], [0.12, 0, 0, 1, 0.12]), AV = smooth([0, 30, 440, 500, 560, 660, 770, 840, 905, 920], [0.10, 0, 0, 1, 0.92, 0.42, 0.36, 0.88, 0.22, 0.10]), SL = smooth([0, 70, 110, 320, 400, 920], [0, 0, 1, 0.85, 0, 0]), PU = smooth([0, 90, 250, 420, 920], [0.06, 0, 1, 0.62, 0.06]);
  const at = (c, x) => { const i = Math.min(459, x | 0), f = x - i; return c[i] + (c[i + 1] - c[i]) * f; }, RATES = [48, 62, 130];
  SETS.heart.curves = (o, t, rate) => {
    let r = RATES[0]; for (let i = 1; i < 3; i++) if (Math.abs(RATES[i] - rate) < Math.abs(r - rate)) r = RATES[i]; if (Math.abs(r - rate) < 0.5) r = rate;   // (never through the rates between: the beats counted since the story began would race by)
    const T = 60000 / r, x = t * r / 60, ms = (x - Math.floor(x)) * T, sy = 440 * Math.sqrt(T / 920), q = ms < sy ? 440 * ms / sy : 440 + 480 * (ms - sy) / (T - sy), i = Math.min(460, Math.max(0, q / 2));
    o.c = at(C, i); o.w = at(TW, i); o.a = at(AT, i); o.v = at(AV, i); o.s = at(SL, i); o.p = at(PU, i); return o;
  };
  // ================================================================ the load ==
  // numbers kept as steps, a column at a time, low bytes first (models/heart.py, codeval, codeidx)
  const cols = (u, n, c, sum = true) => { const r = new Int32Array(n * c); for (let k = 0; k < c; k++) { let v = 0; const a = 2 * k * n, b = a + n; for (let i = 0; i < n; i++) { const z = u[a + i] | u[b + i] << 8, d = (z >>> 1) ^ -(z & 1); v = sum ? v + d : d; r[i * c + k] = v; } } return r; };
  const index = (u, m) => { const o = new Uint16Array(m); let h = 0; for (let i = 0; i < m; i++) { const v = h - (u[i] | u[m + i] << 8); o[i] = v; if (v === h) h++; } return o; };
  const oct = (x, y, z, o, i) => { const s = Math.abs(x) + Math.abs(y) + Math.abs(z) || 1; x /= s; y /= s; if (z < 0) { const a = (1 - Math.abs(y)) * (x < 0 ? -1 : 1), b = (1 - Math.abs(x)) * (y < 0 ? -1 : 1); x = a; y = b; } o[i] = Math.round(32767 * x); o[i + 1] = Math.round(32767 * y); };
  // the cells' skin, once and for all of them (256 x 512, repeating: 64 thousandths of a millimetre along, some three cells round): r how the stripes waver, g the tone and the fine lines along, b the steps of the discs, a the slope across
  function* tile(out) {
    const W = 256, H = 512, o = new Uint8Array(4 * W * H), hsh = (i, j, s) => { let h = Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(s, 1274126177); h = Math.imul(h ^ (h >>> 13), 1103515245); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
    const vno = (x, y, px, py, s) => { const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); const i1 = (i + 1) % px, j1 = (j + 1) % py, a = hsh(i % px, j % py, s), b = hsh(i1, j % py, s), c = hsh(i % px, j1, s), d = hsh(i1, j1, s); return (a + (b - a) * f) * (1 - g) + (c + (d - c) * f) * g; };
    const hi = new Float32Array(W * H), sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
    for (let j = 0; j < H; j++) {
      const v = (j + 0.5) / H, step = Math.floor(vno(v * 16, 0.5, 16, 1, 7) * 6);
      for (let i = 0; i < W; i++) {
        const u = (i + 0.5) / W, k = 4 * (j * W + i), my = vno(v * 36, u * 3, 36, 3, 1), my2 = vno(v * 13, u * 2, 13, 2, 2), fine = vno(v * 109, u * 3, 109, 3, 3), l = v * 20 + 0.6 * my2, ln = sm(0.30, 0.46, Math.abs(l - Math.floor(l) - 0.5));
        o[k] = 255 * (0.5 + (0.13 * (my - 0.5) + 1.3 * (my2 - 0.5)) / 1.5); o[k + 1] = 255 * (0.70 + 0.34 * my + 0.30 * fine) * (1 - 0.38 * ln) / 1.4; o[k + 2] = 255 * (0.5 + (step - 2.5) / 5); hi[j * W + i] = 0.6 * my + 0.35 * fine - 0.55 * ln;
      }
      if ((j & 31) === 31) yield;
    }
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) o[4 * (j * W + i) + 3] = 255 * Math.min(1, Math.max(0, 0.5 + 1.1 * (hi[((j + 1) % H) * W + i] - hi[((j + H - 1) % H) * W + i])));
    out.skin = o;
  }
  function* make() {
    const A = n => MODELS.arr('heart', n), D = MODELS.meta('heart'), out = {}, geo = (m, ix, at) => { const g = new THREE.BufferGeometry(); g.setIndex(new THREE.BufferAttribute(ix, 1)); for (const k in at) g.setAttribute(k, new THREE.BufferAttribute(at[k][0], at[k][1], !!at[k][2])); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4); return g; };
    // the field of the beat: a smooth curve through a coarse lattice
    const [nx, ny, nz] = D.beat.dim, L = D.beat.lo, Q = Float32Array.from(cols(A('beat'), nx * ny * nz, 7, false)); yield;
    const sy = nz * 7, sx = ny * sy; for (let i = 7; i < Q.length; i++) if (i % sy >= 7) Q[i] += Q[i - 7]; yield; for (let i = sy; i < Q.length; i++) if (i % sx >= sy) Q[i] += Q[i - sy]; for (let i = sx; i < Q.length; i++) Q[i] += Q[i - sx]; yield;
    const wx = [0, 0, 0, 0], wy = [0, 0, 0, 0], wz = [0, 0, 0, 0], ww = (w, f) => { const g = 1 - f; w[0] = g * g * g / 6; w[1] = 2 / 3 - f * f * (2 - f) / 2; w[2] = 2 / 3 - g * g * (2 - g) / 2; w[3] = f * f * f / 6; }, cl = (v, n) => (v < 0 ? 0 : v >= n ? n - 1 : v);
    const look = (x, y, z, o) => { x = (x - L[0]) / D.beat.cell; y = (y - L[1]) / D.beat.cell; z = (z - L[2]) / D.beat.cell; const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z); ww(wx, x - i); ww(wy, y - j); ww(wz, z - k); for (let c = 0; c < 7; c++) o[c] = 0;
      for (let a = 0; a < 4; a++) { const X = cl(i + a - 1, nx) * sx; for (let b = 0; b < 4; b++) { const Y = X + cl(j + b - 1, ny) * sy, w2 = wx[a] * wy[b]; for (let d = 0; d < 4; d++) { const q = Y + cl(k + d - 1, nz) * 7, w = w2 * wz[d]; for (let c = 0; c < 7; c++) o[c] += w * Q[q + c]; } } } for (let c = 0; c < 7; c++) o[c] *= D.beat.step; return o; };
    const o7 = new Float64Array(7), len = a => { const l = Math.hypot(...a); return a.map(x => x / l); }, at_ = (v, l) => Array.from(look(...D.focus.at.map((x, i) => x + v[i] * l), o7)); { const o = len(D.focus.out), a0 = len(D.focus.along), d = a0[0] * o[0] + a0[1] * o[1] + a0[2] * o[2], a = len(a0.map((x, i) => x - d * o[i])), c = [o[1] * a[2] - o[2] * a[1], o[2] * a[0] - o[0] * a[2], o[0] * a[1] - o[1] * a[0]]; out.at = at_(a, 0); out.atA = at_(a, 2); out.atC = at_(c, 2); } yield;
    // the normals of a mesh, points in one place taken as one (key: what else must be the same)
    const normals = (P, ix, n, key) => { const N = new Float32Array(3 * n), to = new Int32Array(n), m = new Map(); for (let i = 0; i < n; i++) { const k = key(i); if (k === null) { to[i] = i; continue; } const j = m.get(k); if (j === undefined) { m.set(k, i); to[i] = i; } else to[i] = j; }
      return { N, to, run: P => { N.fill(0); for (let t = 0; t < ix.length; t += 3) { const a = ix[t] * 3, b = ix[t + 1] * 3, c = ix[t + 2] * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2], X = uy * vz - uz * vy, Y = uz * vx - ux * vz, Z = ux * vy - uy * vx; for (let q = 0; q < 3; q++) { const e = to[ix[t + q]] * 3; N[e] += X; N[e + 1] += Y; N[e + 2] += Z; } } } }; };
    const body = function* (name, uv, weld, more) {
      const m = D[name], n = m.n, ip = cols(A(name + '_p'), n, 3), ix = index(A(name + '_i'), 3 * m.tris), b = A(name + '_b'), pos = new Int16Array(4 * n), U = new Int16Array(4 * n), Aa = new Int16Array(4 * n), NN = new Int16Array(4 * n), P = new Float32Array(3 * n), P1 = new Float32Array(3 * n); yield;
      for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) { pos[4 * i + k] = ip[3 * i + k]; P[3 * i + k] = ip[3 * i + k] * D.q + D.p0[k]; } if (name === 'gho') continue; look(P[3 * i], P[3 * i + 1], P[3 * i + 2], o7); for (let k = 0; k < 3; k++) { U[4 * i + k] = Math.round(500 * o7[k]); Aa[4 * i + k] = Math.round(1000 * o7[4 + k]); P1[3 * i + k] = P[3 * i + k] + o7[k]; } U[4 * i + 3] = Math.round(1000 * o7[3] * Math.PI / 180 ); Aa[4 * i + 3] = i < m.front ? 1 : 0; if ((i & 4095) === 4095) yield; }
      const at = { position: [pos, 4], aNN: [NN, 4, true] }; if (name !== 'gho') Object.assign(at, { aU: [U, 4], aA: [Aa, 4] }); if (more) more(at, P1, n, P);
      const N = normals(P, ix, n, i => { const w = weld(i, b, n, m); return w === null ? null : ip[3 * i] + 8192 * ip[3 * i + 1] + 67108864 * ip[3 * i + 2] + 549755813888 * w; }); yield; N.run(P); for (let i = 0; i < n; i++) { const e = 3 * N.to[i]; oct(N.N[e], N.N[e + 1], N.N[e + 2], NN, 4 * i); } yield; if (name !== 'gho') { N.run(P1); for (let i = 0; i < n; i++) { const e = 3 * N.to[i]; oct(N.N[e], N.N[e + 1], N.N[e + 2], NN, 4 * i + 2); } } yield;
      if (uv) { const q = cols(A(name + '_uv'), n, 2); at.aUv = [Uint16Array.from(q, v => Math.round(v * 65535 / D.uvq)), 2, true]; }
      const c = m.cols, bk = new Uint8Array(4 * n), v = (i, k) => Math.round(b[k * n + i] * 255 / 63); if (c <= 3) for (let i = 0; i < n; i++) for (let k = 0; k < c; k++) bk[4 * i + k] = v(i, k); else for (let i = 0; i < n; i++) { bk[4 * i] = v(i, 2); bk[4 * i + 1] = v(i, 3); bk[4 * i + 2] = v(i, 4); bk[4 * i + 3] = Math.round(0.5 * (v(i, 0) + v(i, 1))); }
      if (name !== 'gho') at.aBk = [bk, 4, true]; out[name] = geo(name, ix, at); yield;
    };
    yield* body('ext', true, () => 0); yield* body('int', true, (i, b, n, m) => (b[2 * n + i] > 31 ? (i < m.front ? 1 : 2) : 0));
    yield* body('val', false, () => 0, (at, P1, n, P) => { const d = cols(A('val_d'), n, 3), T = A('val_b'), a = new Int16Array(4 * n); for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) { const v = d[3 * i + k] * D.q; a[4 * i + k] = Math.round(500 * v); P1[3 * i + k] = P[3 * i + k] + v; } a[4 * i + 3] = T[5 * n + i] > 31 ? 1 : 0; } at.aD = [a, 4]; });
    yield* body('gho', false, () => 0);
    { const v = A('lines'); let i = 0; out.lines = D.lines.map(([k, n]) => { const pts = []; for (let j = 0; j < n; j++, i += 2) pts.push([v[i] * D.q, 0.35, v[i + 1] * D.q]); pts.push(pts[0]); return [k, pts]; }); }
    // the cells
    { const m = D.cel, n = m.n, p = cols(A('cel_p'), n, 3), q = cols(A('cel_n'), n, 3), s = cols(A('cel_a'), n, 4), b = A('cel_b'), P = new Int16Array(4 * n), N = new Int8Array(4 * n), bk = new Uint8Array(4 * n); yield; for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) { P[4 * i + k] = p[3 * i + k]; N[4 * i + k] = q[3 * i + k]; } for (let k = 0; k < 4; k++) bk[4 * i + k] = Math.round(b[k * n + i] * 255 / 127); }
      out.cel = geo('cel', index(A('cel_i'), 3 * m.tris), { position: [P, 4], aNN: [N, 4, true], aS: [Int16Array.from(s), 4], aBk: [bk, 4, true] }); yield; const v = A('cel_t'), [c, l] = m.threads; out.fib = Array.from({ length: c }, (e, i) => Array.from({ length: l }, (e, j) => [0, 1, 2].map(k => v[3 * (i * l + j) + k] * D.q))).filter(p => p.every(q => Math.abs(q[0]) < 190 && Math.abs(q[1]) < 145)); }
    yield* tile(out);
    return out;
  }
  let job = null; SETS.heart.got = null;
  SETS.heart.prep = ms => {
    if (SETS.heart.got) return true; if (!MODELS.prep('heart', ms)) return false; const t = performance.now(), most = Math.max(4, ms || 8); job = job || MODELS.away('heart/geo', make)();
    while (performance.now() - t < most) { const r = job.next(); if (r.done) { SETS.heart.got = r.value; job = null; return true; } } return false;
  };
  SETS.heart.heavy = true; SETS.heart.fit = { heart: [0, 0, 0.3, 0, 0, 0], open: [0, 0, 0, -0.12, 0, 0], home: MUSCLE_DATA.join.home.fit }; SETS.heart.narrow = { heart: 1.15, open: 1.1, home: 1.2 };
})();
