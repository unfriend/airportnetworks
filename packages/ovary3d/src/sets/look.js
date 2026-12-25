// The light and the materials of The living ovary (FX; src/README.md, "The look"). One studio for the whole story: a warm softbox
// from the upper left behind you, a long cool strip from the right rear, a dim box overhead, a low fill, and a soft coloured
// dark behind. A helpers file, not a set. Everything is worked out in linear light and finished by one line (fxFin).
//   FX.of(set)                    the set's own light: { uS, uSI, uGain, uFogK, fx.gain(key, fill, shine, exposure), fx.fog(near, per) }
//   FX.solid(set, o)  FX.glass(set, o)  FX.floor(set, o)                      materials for meshes
//   FX.beads(set, n, o)  FX.links(set, n, o)  FX.threads(set, curves, o)  FX.glow(set, n, o)     meshes, made ready to fill
//   FX.geo(geometry)              a plain geometry's normals and colours, checked; FX.inst(geometry, n) copies placed by hand
//   FX.lin('#hex')  FX.back('#hex')   a colour as linear light; the linear light that shows as this colour
//   FX.stage(scene)               the backdrop, added once; FX.frame(o) every frame; FX.mix(sets) the moods of the sets on show
//   FX.prep()                     the grain and the studio's reflections, drawn at the load (true when done)
// Solid things are never see-through: a set's fade takes the light off them down into the backdrop (in AR it lets the room
// through). Threads, glows and glass are laid over by blending. The curve is after Hejl and Burgess-Dawson; the split of the
// reflection after Karis 2014.
const FX = (() => {
  const v1 = x => ({ value: x }), v3 = (x, y, z) => ({ value: new THREE.Vector3(x, y, z) }), v4 = (x, y, z, w) => ({ value: new THREE.Vector4(x, y, z, w) });
  const hex = h => (Array.isArray(h) ? h : [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255));
  const toLin = v => (v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4));
  const lin = h => hex(h).map(toLin);
  const curve = c => { const q = 6.2 * c; return c * (q + .5) / (c * (q + 1.7) + .06); };
  const uncurve = v => { v = Math.min(v, .985); const a = 6.2 * (1 - v), b = .5 - 1.7 * v; return (-b + Math.sqrt(b * b + .24 * a * v)) / (2 * a); };
  const back = h => hex(h).map(uncurve);

  // ================================================================ the studio ==
  // in a set's own frame: x right, y up, z towards your seat. at: where a box of light stands; w, h: half its size, as seen
  // from the middle (tangents); up: its long side's direction; c: its light; soft: its edge; hot: how much brighter its middle
  // (a function that names nothing outside itself: the Worker that makes its picture runs its text, sets/away.js)
  const room = () => {
    const norm = a => { const l = Math.hypot(...a) || 1; return a.map(x => x / l); };
    const KEY = norm([-.62, .66, .58]);
    const BOXES = [
      { at: KEY, up: [.3, 1, 0], w: .46, h: .62, c: [3.1, 2.72, 2.28], soft: .05, hot: .55 },
      { at: norm([.86, .22, -.52]), up: [0, 1, 0], w: .085, h: 1.25, c: [4.6, 6.0, 8.2], soft: .025, hot: .15 },
      { at: norm([-.93, .12, -.36]), up: [0, 1, .1], w: .05, h: .95, c: [2.1, 2.3, 2.7], soft: .03, hot: .1 },
      { at: norm([.12, 1, -.16]), up: [1, 0, 0], w: .42, h: .95, c: [.62, .70, .84], soft: .12, hot: .3 },
      { at: norm([.62, .1, .78]), up: [0, 1, 0], w: .30, h: .62, c: [.26, .25, .27], soft: .22, hot: 0 },
    ];
    for (const b of BOXES) { const d = b.up[0] * b.at[0] + b.up[1] * b.at[1] + b.up[2] * b.at[2]; b.V = norm(b.up.map((x, i) => x - d * b.at[i])); const a = b.at, v = b.V; b.U = [v[1] * a[2] - v[2] * a[1], v[2] * a[0] - v[0] * a[2], v[0] * a[1] - v[1] * a[0]]; }
    const erf = x => { const s = x < 0 ? -1 : 1; x = Math.abs(x); const t = 1 / (1 + .47047 * x); return s * (1 - ((.7478556 * t - .0958798) * t + .3480242) * t * Math.exp(-x * x)); };
    const box1 = (x, h, s) => .5 * (erf((x + h) / s) - erf((x - h) / s));
    // the light from a direction (a unit vector), blurred as a surface this rough sees it; noKey: without the key (its share of
    // plain, unmirrored light is worked out apart, with its shade)
    const O = [0, 0, 0];
    function studio(x, y, z, rough, noKey) {
      const a = rough * rough, wide = .04 + .9 * a;
      // the walls: a dark room, a little lighter low down where the floor sends light back up
      const e = .5 + .5 * Math.max(-1, Math.min(1, y / (.12 + a))), hz = Math.exp(-y * y / (.05 + a * .5));
      O[0] = .050 + (.030 - .050) * e + .030 * hz; O[1] = .046 + (.040 - .046) * e + .032 * hz; O[2] = .052 + (.062 - .052) * e + .040 * hz;
      for (let i = noKey ? 1 : 0; i < BOXES.length; i++) {
        const b = BOXES[i], n = x * b.at[0] + y * b.at[1] + z * b.at[2];
        if (n < .02 - .3 * a) continue;
        const m = Math.max(n, .12), p = (x * b.U[0] + y * b.U[1] + z * b.U[2]) / m, q = (x * b.V[0] + y * b.V[1] + z * b.V[2]) / m, s = b.soft + wide;
        let k = box1(p, b.w, s) * box1(q, b.h, s) * Math.min(1, Math.max(0, (n - (.02 - .3 * a)) / .2));
        if (k < 1e-4) continue;
        k *= 1 - b.hot + 2 * b.hot * Math.exp(-(p * p / (b.w * b.w) + q * q / (b.h * b.h)) * .9 / (1 + 3 * a));
        O[0] += b.c[0] * k; O[1] += b.c[1] * k; O[2] += b.c[2] * k;
      }
      return O;
    }
    return { KEY, BOXES, studio, norm };
  };
  const { KEY, BOXES, studio, norm } = room();
  // its picture, a cube's six sides, each level softer (roughness 1 reads level TOP, 4 x 4), in half floats (cut as three.js cuts them)
  const TOP = 5;
  AWAY.add('studio', function* (room, TOP) {
    const { studio, norm } = room(), SIZE = 128, levels = [], F1 = new Float32Array(1), B1 = new Uint32Array(F1.buffer);
    const FACE = [(s, t) => [1, -t, -s], (s, t) => [-1, -t, s], (s, t) => [s, 1, t], (s, t) => [s, -1, -t], (s, t) => [s, -t, 1], (s, t) => [-s, -t, -1]];
    const half = v => { F1[0] = Math.min(v, 65504); const b = B1[0], e = (b >> 23) - 127, m = b & 0x7fffff; return e < -27 ? 0 : e < -14 ? (0x400 >> -e - 14) + (m >> -e - 1) : (e + 15 << 10) + (m >> 13); };
    for (let l = 0, n = SIZE; n >= 1; l++, n >>= 1) {
      const faces = [];
      for (let f = 0; f < 6; f++) {
        const d = new Uint16Array(n * n * 4);
        for (let j = 0, k = 0; j < n; j++) {
          for (let i = 0; i < n; i++, k += 4) { const v = norm(FACE[f]((2 * i + 1) / n - 1, (2 * j + 1) / n - 1)), c = studio(v[0], v[1], v[2], Math.min(1, l / TOP)); d[k] = half(c[0]); d[k + 1] = half(c[1]); d[k + 2] = half(c[2]); d[k + 3] = 15360; }
          if (n > 32 && j % 16 === 15) yield 0;
        }
        faces.push(d);
      }
      levels.push(faces); yield 0;
    }
    // and light from all round but the key, as a plain surface takes it: a constant and a slope (the first two bands), for each colour
    const sh = [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]], N = 1500;
    for (let i = 0; i < N; i++) { const y = 1 - (2 * i + 1) / N, r = Math.sqrt(1 - y * y), a = i * 2.399963, d = [r * Math.cos(a), y, r * Math.sin(a)], c = studio(d[0], d[1], d[2], .25, true); for (let k = 0; k < 3; k++) { sh[k][3] += .72 * c[k] / N; for (let j = 0; j < 3; j++) sh[k][j] += 1.44 * c[k] * d[j] / N; } }
    return { levels, sh };
  }, room, TOP);
  function studioMap(L) {
    const levels = L.map((faces, l) => faces.map(d => { const t = new THREE.DataTexture(d, 128 >> l, 128 >> l, THREE.RGBAFormat, THREE.HalfFloatType); t.needsUpdate = true; return t; }));
    const c = new THREE.CubeTexture(levels[0]); c.format = THREE.RGBAFormat; c.type = THREE.HalfFloatType; c.generateMipmaps = false; c.flipY = false;
    c.mipmaps = levels.slice(1).map(image => ({ image })); c.minFilter = THREE.LinearMipmapLinearFilter; c.magFilter = THREE.LinearFilter; c.needsUpdate = true; c.name = 'fx studio';
    return c;
  }

  // ==================================================================== shared ==
  const u = {
    uEnv: v1(null), uGrain: v1(null), uFin: v1(1), uAR: v1(0), uT: v1(0), uKey: v3(...KEY), uKeyC: v3(1.02, .93, .80),
    uShR: v4(0, 0, 0, 0), uShG: v4(0, 0, 0, 0), uShB: v4(0, 0, 0, 0),   // (prep)
    uTop: v3(.004, .006, .011), uLow: v3(.003, .003, .005), uPool: v3(.018, .022, .034), uPoolD: v4(0, 0, -1, 7), uPx: v1(400), uNear: v1(1), uSeat: v3(0, 0, 4), uJoin: v1(0), uThree: v1(3), uFour: v1(4),
    uPlace: { value: Array.from({ length: 9 }, () => new THREE.Vector3()) }, uPlaceK: v4(1, 0, 0, 0),   // (sets/place.js: the light of the place round you in nine numbers a colour, which way it stands, how far it is what lies behind)
  };
  const SHARED = `
uniform highp mat4 uS, uSI; uniform highp vec4 uGain, uFogK, uPoolD, uShR, uShG, uShB; uniform highp vec3 uKey, uKeyC, uTop, uLow, uPool, uPlace[9]; uniform highp vec4 uPlaceK; uniform highp float uA, uFin, uAR, uT, uPx, uNear, uAlone, uOther, uLeave;
uniform highp int uThree, uFour;   // (always 3 and 4: a slope is one long function at three places, and a loop whose end the driver cannot know holds it once: a shorter program to make, the same picture: on a Quest 3 the egg's ball took 100 ms so, where its rounds one after the other would have been 250)
vec3 fxCurve(vec3 c) { c = max(c, vec3(0.0)); vec3 q = 6.2 * c; return c * (q + 0.5) / (c * (q + 1.7) + 0.06); }
vec3 fxFin(vec3 c) { return uFin > 0.5 ? fxCurve(c) : c; }
// what lies behind, that way: the place round you (sets/place.js), softly; in a scene with walls of its own two colours and a pool of light
vec3 fxPlace(vec3 d) { d = vec3(uPlaceK.x * d.x + uPlaceK.y * d.z, d.y, uPlaceK.x * d.z - uPlaceK.y * d.x); return max(uPlace[0] + uPlace[1] * d.y + uPlace[2] * d.z + uPlace[3] * d.x + uPlace[4] * (d.x * d.y) + uPlace[5] * (d.y * d.z) + uPlace[6] * (3.0 * d.z * d.z - 1.0) + uPlace[7] * (d.x * d.z) + uPlace[8] * (d.x * d.x - d.y * d.y), 0.0); }
vec3 fxBack(vec3 d) { vec3 c = mix(uLow, uTop, smoothstep(-0.55, 0.65, d.y)) + uPool * exp2((dot(d, uPoolD.xyz) - 1.0) * uPoolD.w); return mix(c, fxPlace(d), uPlaceK.z); }
`;
  const VSHARED = `
uniform highp vec3 uSeat;
#ifdef FX_PLAIN   // (in the story: what is the same for all corners of a draw comes worked out, once a draw and eye: onDraw)
uniform highp mat4 uDrawS, uShowS; uniform highp vec3 uEyeS, uSeatS; vec3 fxSeat() { return uSeatS; }
vec3 fxEye() { return uEyeS; }
#else
vec3 fxSeat() { return (uSI * vec4(uSeat, 1.0)).xyz; }   // (the page's camera; in a headset where you sat as the scene was placed: a fade near the eye goes by this, never by your head)
vec3 fxEye() { return (uSI * vec4(cameraPosition, 1.0)).xyz; }
#endif
float fxFog(float d) { float x = max(d * uNear - uFogK.x, 0.0) * uFogK.y; return exp2(-x * sqrt(x)); }
vec3 fxTurn(vec4 q, vec3 v) { vec3 t = 2.0 * cross(q.xyz, v); return v + q.w * t + cross(q.xyz, t); }
vec3 fxOct(vec2 e) { vec3 n = vec3(e, 1.0 - abs(e.x) - abs(e.y)); float t = max(-n.z, 0.0); n.xy += vec2(n.x < 0.0 ? t : -t, n.y < 0.0 ? t : -t); return normalize(n); }
#ifdef FX_PLAIN
vec4 fxClip(vec3 P) { return uShowS * vec4(P, 1.0); }
#else
vec4 fxClip(vec3 P) { return projectionMatrix * (viewMatrix * (uS * vec4(P, 1.0))); }
#endif
float fxWide(vec4 c) { return max(c.w, 0.01) / (uPx * projectionMatrix[1][1]); }   // one pixel's width there
`;
  // the light on a surface. M: colour, roughness, metal, coat (a clear skin's share), open (what baked shade leaves of the light
  // all round), sun (of the key), thin (light through it), emi (its own light), n
  const LIGHT = `
struct Mat { vec3 col; float rough, metal, coat, open, sun, thin, wrap; vec3 emi; vec3 n; };
uniform highp samplerCube uEnv;
vec3 fxLight(Mat m, vec3 V) {
  float nV = dot(m.n, V), nv = clamp(nV, 0.0, 1.0), nk = dot(m.n, uKey), a = m.rough;
  vec3 wr = m.wrap * vec3(1.0, 0.45, 0.3), k3 = clamp((nk + wr) / (1.0 + wr), 0.0, 1.0);
  vec4 n1 = vec4(m.n, 1.0);
  vec3 all = max(vec3(dot(uShR, n1), dot(uShG, n1), dot(uShB, n1)), 0.0), dc = m.col * (1.0 - m.metal);
  vec3 open = m.open / (1.0 - 0.85 * (1.0 - m.open) * min(m.col, vec3(0.9)));   // (in a hollow light goes from wall to wall and takes their colour)
  vec3 c = dc * (uKeyC * k3 * (m.sun * uGain.x) + all * open * uGain.y);
  vec3 R = 2.0 * nV * m.n - V;
  float seen = clamp(m.open * 1.25 + (nv - 1.0) * (1.0 - m.open), 0.0, 1.0) * mix(m.sun, 1.0, 0.55);
  vec4 r = a * vec4(-1.0, -0.0275, -0.572, 0.022) + vec4(1.0, 0.0425, 1.04, -0.04);
  float f = min(r.x * r.x, exp2(-9.28 * nv)) * r.x + r.y; vec2 ab = vec2(-1.04, 1.04) * f + r.zw;
  c += textureLod(uEnv, R, a * ${TOP}.0).rgb * (mix(vec3(0.04), m.col, m.metal) * ab.x + ab.y) * (seen * uGain.z);
#ifdef FX_COAT
  { float e = 1.0 - nv, fr = 0.04 + 0.96 * e * e * e * e * e; c = c * (1.0 - fr * m.coat) + textureLod(uEnv, R, 0.35).rgb * (fr * m.coat * seen * uGain.z); }
#endif
#ifdef FX_THIN
  { float t = clamp(dot(V, -uKey) * 0.5 + 0.5, 0.0, 1.0); c += sqrt(max(m.col, 0.0)) * m.col * uKeyC * (m.thin * (0.15 + 0.85 * t * t) * uGain.x); }
#endif
  return (c + m.emi) * uGain.w;
}
`;

  // ================================================================ a mesh ==
  // geometries: a model's file (MODELS: packed, aN aCol aBake), or a plain one (position, normal, and where it has them color,
  // linear; aMat: rough, metal, open, sun). Copies: iPos (place, size), iQuat, iTint (square-root colour, a free number), or
  // THREE.InstancedMesh's own
  const VMESH = `
#ifdef FX_PACK
attribute vec2 aN; attribute vec4 aCol, aBake; uniform vec3 uBox0, uBox1;
#else
#ifdef FX_VCOL
attribute vec3 color;
#endif
#ifdef FX_VMAT
attribute vec4 aMat;
#endif
#endif
#ifdef FX_COPY
attribute vec4 iPos, iQuat, iTint;
#endif
#ifdef FX_UV
attribute vec2 aUv;
varying vec2 vUv;
#endif
#ifdef FX_GRAIN
varying vec3 vL; flat varying vec3 vGA, vGB; flat varying vec2 vGx; uniform vec4 uGrainK;
#endif
centroid varying vec3 vP, vV, vN; centroid varying vec4 vCol, vBake; varying float vOn;
uniform vec3 uCol; uniform vec2 uRM;
FX_HEAD
void main() {
#ifdef FX_PACK
  vec3 p = uBox0 + position * uBox1, n = fxOct(aN); vCol = vec4(aCol.rgb * aCol.rgb * uCol, aCol.a); vBake = vec4(aBake.xy, 1.0 - aBake.z, uRM.y);
#else
  vec3 p = position, n = normal; vCol = vec4(uCol, uRM.x); vBake = vec4(1.0, 1.0, 0.0, uRM.y);
#ifdef FX_VCOL
  vCol.rgb *= color;
#endif
#ifdef FX_VMAT
  vCol.a = aMat.x; vBake = vec4(aMat.z, aMat.w, 0.0, aMat.y);
#endif
#endif
  float on = 1.0; vec4 tint = vec4(1.0), at = vec4(0.0, 0.0, 0.0, 1.0), q = vec4(0.0, 0.0, 0.0, 1.0);
#ifdef FX_COPY
  at = iPos; q = iQuat; tint = vec4(iTint.rgb * iTint.rgb, iTint.a);
#endif
#ifdef FX_UV
  vUv = aUv;
#endif
  FX_MOVE
  vCol.rgb *= tint.rgb;
#ifdef FX_GRAIN
  vL = p * (FX_GSIZE); vec3 an = abs(n); float ax = an.x > an.y ? (an.x > an.z ? 0.0 : 2.0) : (an.y > an.z ? 1.0 : 2.0); vGx = vec2(ax, uGrainK.w);
  vec3 g1 = ax < 0.5 ? vec3(0.0, 1.0, 0.0) : ax < 1.5 ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0), g2 = ax < 0.5 ? vec3(0.0, 0.0, 1.0) : ax < 1.5 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0);
#endif
#ifdef FX_COPY
  p = at.xyz + fxTurn(q, p * at.w); n = fxTurn(q, n);
#ifdef FX_GRAIN
  g1 = fxTurn(q, g1); g2 = fxTurn(q, g2);
#endif
#endif
  mat4 W = uSI * modelMatrix;
#ifdef USE_INSTANCING
  W = W * instanceMatrix;
#endif
  mat3 A = mat3(W); vec3 s2 = vec3(dot(A[0], A[0]), dot(A[1], A[1]), dot(A[2], A[2]));
  vP = (W * vec4(p, 1.0)).xyz; vN = normalize(A * (n / max(s2, vec3(1e-12))));
#ifdef FX_GRAIN
  vGA = normalize(A * g1) * -uGrainK.y; vGB = normalize(A * g2) * -uGrainK.y;
#endif
  vec3 eye = fxEye(); vV = eye - vP; float d = length(vV);
  vOn = uA * mix(1.0, fxFog(d), uFogK.z);
  FX_LAST
  gl_Position = on > 0.5 ? fxClip(vP) : vec4(2.0, 2.0, 2.0, 1.0);
}
`;
  const FMESH = `
centroid varying vec3 vP, vV, vN; centroid varying vec4 vCol, vBake; varying float vOn;
uniform vec3 uEmi; uniform vec4 uMore;
#ifdef FX_UV
varying vec2 vUv;
#endif
#ifdef FX_MAP
uniform sampler2D uMap;
#endif
#ifdef FX_GRAIN
varying vec3 vL; flat varying vec3 vGA, vGB; flat varying vec2 vGx; uniform vec4 uGrainK, uGrainC; uniform highp sampler2DArray uGrain;
#endif
vec3 vBk;   // (the backdrop behind this point: worked out here, not at the corners, since a page's or a cut's corners lie far apart)
FX_HEAD
void main() { vBk = fxBack(normalize(mat3(uS) * -vV));
  vec3 V = normalize(vV); Mat m;
  m.col = vCol.rgb; m.rough = vCol.a; m.open = vBake.x; m.sun = vBake.y; m.thin = vBake.z * uMore.y; m.metal = vBake.w; m.coat = uMore.x; m.wrap = uMore.z; m.emi = uEmi;
#ifdef FX_GRAIN
  vec4 g = texture(uGrain, vec3((vGx.x < 0.5 ? vL.yz : vGx.x < 1.5 ? vL.zx : vL.xy) * uGrainK.x, vGx.y));
  m.n = normalize(vN + vGA * (g.x - 0.5) + vGB * (g.y - 0.5)); m.col *= 1.0 + uGrainC.x * (g.z - 0.5); m.rough += uGrainC.y * (g.w - 0.5);
#else
  m.n = normalize(vN);
#endif
#ifdef FX_BOTH
  if (!gl_FrontFacing) m.n = -m.n;
#endif
#ifdef FX_MAP
  { vec3 t = texture2D(uMap, vUv).rgb; m.col *= t * t; }
#endif
  FX_BODY
  m.rough = clamp(m.rough, 0.04, 1.0);
  vec3 c = fxLight(m, V);
  { bool ar = uAR > 0.5; gl_FragColor = vec4(fxFin(ar ? c : mix(vBk, c, vOn)), 1.0) * (ar ? vOn : 1.0); }
}
`;
  // clear shells: a mirror at the edge, a tint, and nothing in the middle. uMore: x the tint's cover face on, y at the edge, z the mirror's share
  const FGLASS = FMESH.replace(/m\.rough = clamp[\s\S]*$/, `
  float nv = abs(dot(m.n, V)), e = 1.0 - nv, e2 = e * e, fr = 0.04 + 0.96 * e2 * e2 * e; vec3 R = 2.0 * dot(m.n, V) * m.n - V;
  float a = clamp(mix(uMore.x, uMore.y, e2 * e) , 0.0, 1.0); vec4 n1 = vec4(m.n, 1.0);
  vec3 all = max(vec3(dot(uShR, n1), dot(uShG, n1), dot(uShB, n1)), 0.0) + uKeyC * 0.25;
  vec3 c = m.col * all * a + textureLod(uEnv, R, m.rough * ${TOP}.0).rgb * (fr * uMore.z) + m.emi * (e2 + 0.1);
  c *= uGain.w; vec3 o = fxFin(c); a = clamp(a + fr * 0.6 * uMore.z, 0.0, 1.0);
  gl_FragColor = vec4(o, a) * vOn;
}
`);
  // the floor: lit in a pool, dark where something stands on it, and lost in the backdrop further out. aSh: open, sun, the pool's share
  const FFLOOR = `
centroid varying vec3 vP, vV, vN; vec3 vBk; centroid varying vec4 vCol, vBake; varying float vOn; uniform vec3 uEmi; uniform vec4 uMore;
FX_HEAD
void main() { vBk = fxBack(normalize(mat3(uS) * -vV));
  vec3 V = normalize(vV); float e = 1.0 - clamp(V.y, 0.0, 1.0), k = vBake.z; vec3 R = vec3(-V.x, V.y, -V.z);
  vec3 c = vCol.rgb * (uKeyC * (max(uKey.y, 0.0) * vBake.y * uGain.x) + vec3(dot(uShR, vec4(0.0, 1.0, 0.0, 1.0)), dot(uShG, vec4(0.0, 1.0, 0.0, 1.0)), dot(uShB, vec4(0.0, 1.0, 0.0, 1.0))) * (vBake.x * uGain.y));
  c += textureLod(uEnv, R, vCol.a * ${TOP}.0).rgb * ((0.04 + 0.5 * e * e * e * e * e) * vBake.x * uMore.x);
  FX_BODY
  c *= uGain.w;
  gl_FragColor = uAR > 0.5 ? vec4(0.0, 0.0, 0.0, 0.55 * (1.0 - vBake.x) * k * vOn) : vec4(fxFin(mix(vBk, c + vBk * (1.0 - k), k * vOn)), 1.0);
}
`;

  // each set's own light. The set's matrices are taken as the scene brings them up to date, so never a frame late
  function of(set) {
    if (set.fx) return set.fx;
    // uA: how much of it is on show. A set that `goes` (the ovary's, the page's) does so in two ways at once, and comes the same way backwards: all that is on it melts into the tone of what lies
    // behind (uA, down to .25 of it), and from .62 its shape itself thins out to nothing (uLeave), the place's own picture coming through. In your own room it melts into the room, and that is all
    const f = set.fx = { uS: v1(new THREE.Matrix4()), uSI: v1(new THREE.Matrix4()), uGain: v4(1, 1, 1, 1), uFogK: v4(3, 0, 1, 0), goes: false, uAlone: v1(1), uOther: v1(0),
      uA: { get value() { const a = set.uA.value; return f.goes && u.uAR.value < .5 ? Math.max(0, (a - .25) / .75) : a; } }, uLeave: { of: null, get value() { return f.goes && u.uAR.value < .5 ? Math.min(1, set.uA.value / .62) : 1; } },
      gain(key, fill = 1, shine = 1, exposure = 1) { f.uGain.value.set(key, fill, shine, exposure); return f; }, fog(near, per) { f.uFogK.value.x = near; f.uFogK.value.y = per; return f; } };
    f.uLeave.of = f; const up = set.group.updateMatrixWorld;
    set.group.updateMatrixWorld = function (force) { up.call(this, force); f.uS.value.copy(this.matrixWorld); f.uSI.value.copy(this.matrixWorld).invert(); };
    return f;
  }
  const mark = (t, name, by) => t.split(name).join(by || '');
  function shader(set, kind, vs, fs, o, own, def) {
    if (!u.uEnv.value) prep(Infinity);   // (the load asks FX.prep first; a page that does not gets it here, at once)
    const f = of(set), U = Object.assign({}, u, { uS: f.uS, uSI: f.uSI, uGain: f.uGain, uFogK: f.uFogK, uAlone: f.uAlone, uOther: f.uOther, uA: f.uA, uLeave: f.uLeave }, own, o.uniforms);
    if (typeof K !== 'undefined' && K.U) U.uPx = K.U.uPx;
    if (/\bvBk = /.test(o.last || '')) vs = vs.replace(/  vBk = fxBack\([^;]*\);/, ' ');   // (its own backdrop: the look's would be worked out for nothing)
    vs = SHARED + VSHARED + mark(mark(mark(mark(vs, 'FX_HEAD', o.head), 'FX_MOVE', o.move), 'FX_LAST', o.last), 'FX_GSIZE', o.grainOf || '1.0');
    fs = SHARED + LIGHT + mark(mark(fs, 'FX_HEAD', (o.head || '') + '\n' + (o.fhead || '')), 'FX_BODY', o.body ? `{ ${o.body} }` : '');
    const m = new THREE.ShaderMaterial({ name: 'fx-' + kind, defines: Object.assign({}, def, o.defines), uniforms: U, vertexShader: vs, fragmentShader: fs });
    m.toneMapped = false; set.mats.push(m);
    return m;
  }
  function meshDefs(o) {
    const g = o.geo, A = g ? g.attributes : {}, d = {};
    if (A.aN) d.FX_PACK = 1; else { if (A.color) d.FX_VCOL = 1; if (A.aMat) d.FX_VMAT = 1; }
    if (A.iPos) d.FX_COPY = 1;
    if (A.aUv && (o.map || o.uv)) d.FX_UV = 1;
    if (o.map) d.FX_MAP = 1;
    if (o.side === THREE.DoubleSide) d.FX_BOTH = 1;
    if (o.coat) d.FX_COAT = 1;
    if (o.thin) d.FX_THIN = 1;
    if (o.grain) d.FX_GRAIN = 1;
    return d;
  }
  // o: geo; col (colour over the model's own), rough, metal (plain geometries without aMat), coat 0 to 1, thin (light through),
  // wrap (how far light reaches round, soft things), emi (own light, linear), map (a texture on aUv, square-root colours),
  // grain: { tile, scale (tiles a unit), bump, col, rough }, side, head, move, last, body, fhead, uniforms, defines
  function meshOwn(o) {
    const g = o.geo, b = (g && g.userData.box) || [[0, 0, 0], [1, 1, 1]], gr = o.grain || {}, c = o.col === undefined ? [1, 1, 1] : lin(o.col), e = o.emi || [0, 0, 0];
    const U = { uCol: v3(...c), uRM: v1(new THREE.Vector2(o.rough === undefined ? .5 : o.rough, o.metal || 0)), uEmi: v3(...e), uMore: v4(o.coat || 0, o.thin || 0, o.wrap || 0, 0), uBox0: v3(...b[0]), uBox1: v3(...b[1]) };
    if (o.map) U.uMap = v1(o.map);
    if (o.grain) { U.uGrainK = v4(gr.scale || 3, gr.bump === undefined ? .5 : gr.bump, 0, gr.tile || 0); U.uGrainC = v4(gr.col || 0, gr.rough || 0, 0, 0); }
    return U;
  }
  function solid(set, o = {}) {
    const m = shader(set, 'solid', VMESH, FMESH, o, meshOwn(o), meshDefs(o));
    m.side = o.side === undefined ? THREE.FrontSide : o.side; m.blending = THREE.NoBlending;
    return m;
  }
  function glass(set, o = {}) {
    const U = meshOwn(o); U.uMore.value.set(o.cover === undefined ? .04 : o.cover, o.edge === undefined ? .35 : o.edge, o.shine === undefined ? 1 : o.shine, 0);
    const m = shader(set, 'glass', VMESH, FGLASS, o, U, Object.assign(meshDefs(o), { FX_BOTH: 1 }));
    m.side = o.side === undefined ? THREE.FrontSide : o.side;
    return over(m);
  }
  // laid over what is there: its own light, less what it covers (premultiplied)
  function over(m) { m.transparent = true; m.depthWrite = false; m.blending = THREE.CustomBlending; m.blendSrc = THREE.OneFactor; m.blendDst = THREE.OneMinusSrcAlphaFactor; m.blendEquation = THREE.AddEquation; m.blendSrcAlpha = THREE.OneFactor; m.blendDstAlpha = THREE.OneMinusSrcAlphaFactor; return m; }
  // light added on. Straight to the screen it is laid on so that it never burns out (1 - (1 - a)(1 - b)); under the lens it adds up in linear light
  function add(m) {
    m.transparent = true; m.depthWrite = false; m.blending = THREE.CustomBlending; m.blendEquation = THREE.AddEquation; m.blendSrc = THREE.OneFactor; m.blendSrcAlpha = THREE.OneFactor; m.blendDstAlpha = THREE.OneMinusSrcAlphaFactor;
    Object.defineProperty(m, 'blendDst', { configurable: true, enumerable: true, get: () => (u.uFin.value > .5 ? THREE.OneMinusSrcColorFactor : THREE.OneFactor), set() {} });
    return m;
  }
  // o: r (its radius), y, col, rough, gloss, shade(x, z) -> [open, sun], pool(x, z) -> its share of light, 0 to 1 (else a soft disc)
  function floor(set, o = {}) {
    const R = o.r || 2.2, nr = o.rings || 40, ns = o.sectors || 72, P = [], S = [], I = [], sh = o.shade || (() => [1, 1]), po = o.pool || ((x, z) => { const q = Math.min(1, Math.hypot(x, z) / R), k = 1 - q * q; return k * k * k; });
    for (let i = 0; i <= nr; i++) for (let j = 0; j < ns; j++) { const r = R * Math.pow(i / nr, 1.35), a = j / ns * Math.PI * 2, x = r * Math.cos(a), z = r * Math.sin(a), s = sh(x, z); P.push(x, 0, z); S.push(Math.max(0, s[0]) * 255, Math.max(0, s[1]) * 255, Math.max(0, po(x, z)) * 255, 0); if (i < nr) { const b = i * ns + j, c = i * ns + (j + 1) % ns; I.push(b, c, b + ns, c, c + ns, b + ns); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((e, i) => (i % 3 === 1 ? 1 : 0)), 3)); g.setAttribute('aSh', new THREE.BufferAttribute(new Uint8Array(S), 4, true)); g.setIndex(I);
    const U = meshOwn(Object.assign({ rough: .45 }, o)); U.uMore.value.set(o.gloss === undefined ? 1 : o.gloss, 0, 0, 0);
    const m = shader(set, 'floor', VMESH.replace('FX_LAST', 'vBake = aSh; FX_LAST'), FFLOOR, Object.assign({}, o, { head: 'FX_VONLY\n' + (o.head || '') }), U, {});
    m.vertexShader = m.vertexShader.replace('FX_VONLY', 'attribute vec4 aSh;'); m.fragmentShader = m.fragmentShader.replace('FX_VONLY', '');
    over(m); Object.defineProperty(m, 'transparent', { configurable: true, get: () => u.uAR.value > .5, set() {} }); Object.defineProperty(m, 'depthWrite', { configurable: true, get: () => u.uAR.value < .5, set() {} });
    const e = new THREE.Mesh(g, m); e.position.y = o.y || 0; e.frustumCulled = false; e.renderOrder = 40;
    return e;
  }

  // =============================================================== many small things ==
  const quad = (() => { const a = [], ix = [0, 1, 2, 2, 1, 3]; for (const y of [-1, 1]) for (const x of [-1, 1]) a.push(x, y, 0); return { a, ix }; })();
  function instanced(n, corners, index, attrs) {
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(corners, 3)); g.setIndex(index); g.instanceCount = n;
    for (const [k, w, byte] of attrs) { const a = new THREE.InstancedBufferAttribute(byte ? new Uint8Array(n * w) : new Float32Array(n * w), w, !!byte); g.setAttribute(k, a); }
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4);
    return g;
  }
  const holder = (g, m, order) => { const e = new THREE.Mesh(g, m); e.frustumCulled = false; if (order) e.renderOrder = order; const A = g.attributes; e.at = {}; for (const k in A) if (k !== 'position') e.at[k] = A[k].array; e.sent = () => { for (const k in A) if (k !== 'position') A[k].needsUpdate = true; return e; }; return e; };
  // round beads, two triangles each, lit as solids are. at.iPos: place and radius; at.iCol (bytes): square-root colour, and how much of
  // it is the bead's own light; at.iAux (bytes): shade, then three free numbers. o: rough, metal, coat, minPx, move (may change P, r,
  // col, lit, shade, on), body, deep (its true depth: for balls that meet, dear), adds (as its set comes and goes before another, a bead is light laid
  // over what is there, not a solid turned down into the backdrop's colour: that stands as a dark spot before people or machines). A bead under about four pixels is lit at its corners
  // (FX_FAR, a second draw of the same beads), the others in every pixel: on a Quest 3 13,460 small ones cost 0.8 ms so, 2.3 ms else
  const VBEAD = `
attribute vec4 iPos, iCol, iAux; varying vec3 vP, vV, vN, vF, vBk; varying vec4 vCol; varying vec2 vQ; varying float vOn, vPxr, vSh; uniform vec4 uBead, uBead2;
#ifdef FX_SPLIT
varying vec3 vLit;
#endif
FX_HEAD
void main() {
  vec3 P = iPos.xyz, col = iCol.rgb * iCol.rgb; float r = iPos.w, lit = iCol.a, shade = iAux.x, on = 1.0;
  FX_MOVE
  mat4 W = uSI * modelMatrix; r *= length(W[0].xyz); P = (W * vec4(P, 1.0)).xyz;
  vec3 eye = fxEye(), E = eye - P; float d = length(E); vec3 F = E / max(d, 1e-4), X = normalize(cross(vec3(0.0, 1.0, 0.0), F) + vec3(1e-5, 0.0, 0.0)), Y = cross(F, X);
  vec4 c0 = fxClip(P); float px = fxWide(c0), least = uBead.x * px, big = max(r, least); vPxr = big / px;
  float grow = min(1.0 / sqrt(max(1.0 - big * big / (d * d), 0.05)), 2.0) * (1.0 + 0.6 / vPxr);
  vQ = position.xy * grow; vN = X * vQ.x + Y * vQ.y; vF = F; vP = P + vN * big; vV = eye - vP; vCol = vec4(col, lit); vSh = shade;
  float thinned = (r * r) / (big * big);
  vBk = fxBack(normalize(mat3(uS) * -E)); vOn = uA * mix(1.0, fxFog(d), uFogK.z) * mix(thinned, 1.0, 0.35 * lit);
  FX_LAST
  vec4 c1 = fxClip(vP), c2 = fxClip(P + F * min(r, 0.5 * d)); c1.z = c2.z / c2.w * c1.w;   // (its depth is its front's: a thread's end goes in)
#ifdef FX_SPLIT
  { bool far = vPxr < 4.0;
#ifdef FX_FAR
    if (!far) on = 0.0;
#else
    if (far) on = 0.0;
#endif
    vLit = vec3(0.0);
    if (on > 0.5 && vPxr < 9.0) { Mat m; vec2 h = position.xy * 0.78; m.n = normalize(X * h.x + Y * h.y + F * 0.72); m.col = col; m.rough = uBead.y; m.metal = uBead.z; m.coat = uBead.w; m.open = shade; m.sun = shade; m.thin = uBead2.x; m.wrap = uBead2.y; m.emi = col * (lit * 0.82 * uBead2.z); vLit = fxLight(m, F); } }
#endif
  gl_Position = on > 0.5 && r > 0.0 ? c1 : vec4(2.0, 2.0, 2.0, 1.0);
}
`;
  const FFAR = `
varying vec3 vP, vV, vN, vF, vBk, vLit; varying vec4 vCol; varying vec2 vQ; varying float vOn, vPxr, vSh; uniform vec4 uBead, uBead2;
void main() {
  float a = clamp((1.0 - length(vQ)) * vPxr + 0.5, 0.0, 1.0); if (a < 0.02) discard;
  #ifdef FX_ADDS
  if (uAR < 0.5) { if (dot(vLit, vec3(vOn)) < 0.5 * (1.0 - uAlone)) discard; gl_FragColor = vec4(fxFin(vLit * vOn + vBk * ((1.0 - vOn) * uAlone)), a); return; }
#endif
  { bool ar = uAR > 0.5; gl_FragColor = vec4(fxFin(ar ? vLit : mix(vBk, vLit, vOn)), a * (ar ? vOn : 1.0)); }
}
`;
  const FBEAD = `
varying vec3 vP, vV, vN, vF, vBk; varying vec4 vCol; varying vec2 vQ; varying float vOn, vPxr, vSh; uniform vec4 uBead, uBead2;
#ifdef FX_SPLIT
varying vec3 vLit;
#endif
FX_HEAD
void main() {
  float q = dot(vQ, vQ), a = clamp((1.0 - sqrt(q)) * vPxr + 0.5, 0.0, 1.0); if (a < 0.02) discard;
  float z = sqrt(max(1.0 - q, 0.0)); vec3 N = normalize(vN + vF * (z + 0.02)), V = normalize(vV); Mat m;
  m.col = vCol.rgb; m.rough = uBead.y; m.metal = uBead.z; m.coat = uBead.w; m.open = vSh; m.sun = vSh; m.thin = uBead2.x; m.wrap = uBead2.y; m.n = N;
  m.emi = vCol.rgb * (vCol.a * (0.35 + 0.65 * z) * uBead2.z);
  FX_BODY
  vec3 c = fxLight(m, V);
#ifdef FX_SPLIT
  c = mix(vLit, c, smoothstep(4.0, 9.0, vPxr));   // (never a step from the one light to the other)
#endif
#ifdef FX_ADDS
  if (uAR < 0.5) { if (dot(c, vec3(vOn)) < 0.5 * (1.0 - uAlone)) discard; gl_FragColor = vec4(fxFin(c * vOn + vBk * ((1.0 - vOn) * uAlone)), a); return; }
#endif
  { bool ar = uAR > 0.5; gl_FragColor = vec4(fxFin(ar ? c : mix(vBk, c, vOn)), a * (ar ? vOn : 1.0)); }   // (the edge is the samples' share: taken off the colour as well it would leave a dark ring)
#ifdef FX_DEEP
  gl_FragDepth = gl_FragCoord.z;
#endif
}
`;
  // (a bead too dim to be seen before another set is left out: its depth alone would cut a sharp hole into the lens's blur)
  // over what is there: all of it covered while the set is alone (no blending at all then), none of it while another set is on show
  function lay(m, f) {
    m.userData.laid = true;
    m.blendEquation = THREE.AddEquation; m.blendSrc = m.blendSrcAlpha = THREE.OneFactor; m.blendDst = m.blendDstAlpha = THREE.OneMinusConstantAlphaFactor; m.blendColor = new THREE.Color(0, 0, 0);
    Object.defineProperty(m, 'blending', { configurable: true, enumerable: true, get: () => (u.uAR.value > .5 || f.uAlone.value > .999 ? THREE.NoBlending : THREE.CustomBlending), set() {} });
    Object.defineProperty(m, 'transparent', { configurable: true, enumerable: true, get: () => u.uAR.value < .5 && f.uAlone.value <= .999, set() {} });   // (drawn then after the other set's sky too: before it they would keep it off, dark specks)
    Object.defineProperty(m, 'blendAlpha', { configurable: true, enumerable: true, get: () => f.uAlone.value, set() {} });
  }
  function beads(set, n, o = {}) {
    const g = instanced(n, quad.a, quad.ix, [['iPos', 4], ['iCol', 4, 1], ['iAux', 4, 1]]); g.attributes.iAux.array.fill(255);
    const d = {}; if (o.coat) d.FX_COAT = 1; if (o.thin) d.FX_THIN = 1;
    const split = !o.body && !o.deep && o.split !== false; if (split) d.FX_SPLIT = 1; if (o.adds) d.FX_ADDS = 1;
    const own = { uBead: v4(o.minPx === undefined ? .8 : o.minPx, o.rough === undefined ? .35 : o.rough, o.metal || 0, o.coat || 0), uBead2: v4(o.thin || 0, o.wrap || .15, o.glow === undefined ? 1.6 : o.glow, 0) };
    const m = shader(set, 'beads', split ? LIGHT + VBEAD : VBEAD, FBEAD, o, own, d); m.blending = THREE.NoBlending; m.alphaToCoverage = true;
    const e = holder(g, m, o.adds ? Math.max(45, o.order || 0) : o.order); if (o.adds) lay(m, of(set)); if (!split) return e;   // (45: after the backdrop, which it is laid over, and every sky; before the threads)
    const f = shader(set, 'beads-far', LIGHT + VBEAD, FFAR, o, own, Object.assign({ FX_FAR: 1 }, d)); f.uniforms = m.uniforms; f.blending = THREE.NoBlending; f.alphaToCoverage = true; if (o.adds) lay(f, of(set));
    const w = new THREE.Mesh(g, f); w.frustumCulled = false; w.renderOrder = e.renderOrder; w.name = 'far'; e.add(w); return e;
  }
  // threads of light. A link is one straight piece: at.iA, at.iB: its ends, each with its half width; at.iCol (bytes): square-root
  // colour and light; at.iAux (bytes): where along the whole thread this piece begins and ends (of 255), a chance number, a free one.
  // o: minPx (half width, never under), maxPx (never over: 5; near the eye wide threads cost most), light, pulse: [turns a second, pulses a thread, how short, how bright], reveal (uniform uGrow: 0
  // to 1 along each thread), move (may change A, B, w, col, light, s), hot (a white core, 0 to 1), order
  const VLINK = `
attribute vec4 iA, iB, iCol, iAux; varying vec3 vC; varying vec3 vX; uniform vec4 uLine, uPulse; uniform float uGrow;
#ifdef FX_BENT
attribute vec3 iTa, iTb;
#endif
FX_HEAD
void main() {
  vec3 A = iA.xyz, B = iB.xyz, col = iCol.rgb * iCol.rgb; float k = position.x * 0.5 + 0.5, light = iCol.a * uLine.y; vec2 w2 = vec2(iA.w, iB.w), s2 = iAux.xy;
#ifdef FX_BENT
  vec3 Ta = iTa, Tb = iTb;
#else
  vec3 Ta = B - A, Tb = Ta;
#endif
  FX_MOVE
  { float sA = s2.x, sB = max(s2.y, s2.x + 1e-4), e = clamp((uGrow * 1.0001 - sA) / (sB - sA), 0.0, 1.0); if (uGrow < 1.0) { B = mix(A, B, e); s2.y = mix(sA, sB, e); if (e <= 0.0) light = 0.0; } }
  mat4 W = uSI * modelMatrix; float s = mix(s2.x, s2.y, k), w = mix(w2.x, w2.y, k) * length(W[0].xyz);
  vec3 P = (W * vec4(mix(A, B, k), 1.0)).xyz, T = mat3(W) * mix(Ta, Tb, k), eye = fxEye(), E = eye - P; float d = length(E);
  float px = fxWide(fxClip(P)), wide = max(min(w, uLine.w * px), uLine.x * px); vec3 side = cross(E, T); side /= max(length(side), 1e-6);
  light *= min(w / wide, 1.0) * uA * mix(1.0, fxFog(d), uFogK.z);
  P += side * (wide * position.y);
  vX = vec3(position.y, s, iAux.z); vC = col * light * uGain.w;
  FX_LAST
  gl_Position = light > 1e-4 ? fxClip(P) : vec4(2.0, 2.0, 2.0, 1.0);
}
`;
  const FLINK = `
varying vec3 vC; varying vec3 vX; uniform vec4 uLine, uPulse;
FX_HEAD
void main() {
  float x = max(1.0 - vX.x * vX.x, 0.0), g = x * x; vec3 c = vC;
#ifdef FX_CORE
  if (x < 0.55 || dot(c, vec3(1.0)) < 0.02 + 0.8 * (1.0 - uAlone)) discard;   // (before another set only what burns brightly keeps the lens's focus: a dim thread's depth would cut a sharp dark line into the blur behind it)
#endif
#ifdef FX_PULSE
  { float p = fract(vX.y * uPulse.y - uT * uPulse.x + vX.z) - 0.5; c *= 1.0 + uPulse.w * exp2(-p * p * uPulse.z); }
#endif
  FX_BODY
  c = c * g + vec3(dot(c, vec3(0.3, 0.5, 0.2))) * (uLine.z * g * g * g * x);
  vec3 o = fxFin(c); float m = max(o.r, max(o.g, o.b));
  if (uAR > 0.5) { float k = min(1.9 * m, 0.92); gl_FragColor = vec4(o / max(m, 1e-4) * mix(0.40, 0.88, m * m) * k, k); return; }   // (light cannot be seen before a bright wall: in a room a thread is a dyed one, deep in colour, bright only where it burns)
  gl_FragColor = vec4(o, 0.0);
}
`;
  function line(set, g, o, d) {
    const p = o.pulse || [0, 1, 200, 0]; if (o.pulse) d.FX_PULSE = 1;
    const m = add(shader(set, 'threads', VLINK, FLINK, o, { uLine: v4(o.minPx === undefined ? .8 : o.minPx, o.light === undefined ? 1 : o.light, o.hot || 0, o.maxPx || 5), uPulse: v4(...p), uGrow: v1(1) }, d));
    const e = holder(g, m, o.order === undefined ? 46 : o.order);
    if (o.depth === false) return e;
    // (light leaves no depth, so the page's lens would blur a thread as the wall behind it: under the lens its middle is drawn once more, depth alone)
    const q = new THREE.ShaderMaterial({ name: 'fx-threads-depth', defines: Object.assign({ FX_CORE: 1 }, m.defines), uniforms: m.uniforms, vertexShader: m.vertexShader, fragmentShader: m.fragmentShader, transparent: true, depthWrite: true, colorWrite: false, toneMapped: false }); set.mats.push(q);
    const w = new THREE.Mesh(g, q); w.frustumCulled = false; w.renderOrder = 900; w.userData.page = 1; Object.defineProperty(w, 'visible', { configurable: true, get: () => u.uFin.value < .5, set() {} }); e.add(w);
    return e;
  }
  const links = (set, n, o = {}) => { const e = line(set, instanced(n, quad.a, quad.ix, [['iA', 4], ['iB', 4], ['iCol', 4, 1], ['iAux', 4, 1]]), o, {}); const x = e.at.iAux; for (let i = 0; i < n; i++) x[4 * i + 1] = 255; return e; };
  // curves: [{ pts: [[x, y, z], ...], w (half width) or [w0, w1], col: '#hex' or [r, g, b] linear, light: 0 to 1, seed }]: bent threads
  function threads(set, curves, o = {}) {
    let n = 0; for (const c of curves) n += c.pts.length - 1;
    const g = instanced(n, quad.a, quad.ix, [['iA', 4], ['iB', 4], ['iCol', 4, 1], ['iAux', 4, 1], ['iTa', 3], ['iTb', 3]]), A = g.attributes, q = v => Math.max(0, Math.min(255, Math.round(255 * v)));
    let i = 0; const r = (() => { let s = 7; return () => { s = Math.imul(s, 48271) % 2147483647; return (s & 0xffff) / 65536; }; })();
    for (const c of curves) {
      const P = c.pts, m = P.length, L = [0], wa = Array.isArray(c.w) ? c.w[0] : c.w, wb = Array.isArray(c.w) ? c.w[1] : c.w, col = (Array.isArray(c.col) ? c.col : lin(c.col)).map(Math.sqrt), seed = c.seed === undefined ? r() : c.seed;
      for (let k = 1; k < m; k++) L.push(L[k - 1] + Math.hypot(P[k][0] - P[k - 1][0], P[k][1] - P[k - 1][1], P[k][2] - P[k - 1][2]));
      const T = k => { const a = P[Math.max(0, k - 1)], b = P[Math.min(m - 1, k + 1)]; return norm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]); }, all = L[m - 1] || 1;
      let t0 = T(0);
      for (let k = 0; k < m - 1; k++, i++) {
        const t1 = T(k + 1), s0 = L[k] / all, s1 = L[k + 1] / all;
        A.iA.array.set([...P[k], wa + (wb - wa) * s0], 4 * i); A.iB.array.set([...P[k + 1], wa + (wb - wa) * s1], 4 * i); A.iTa.array.set(t0, 3 * i); A.iTb.array.set(t1, 3 * i);
        A.iCol.array.set([q(col[0]), q(col[1]), q(col[2]), q(c.light === undefined ? 1 : c.light)], 4 * i); A.iAux.array.set([q(s0), q(s1), q(seed), q(c.free || 0)], 4 * i); t0 = t1;
      }
    }
    return line(set, g, o, { FX_BENT: 1 });
  }
  // soft lights: at.iPos: place and radius; at.iCol (bytes): square-root colour and light. o: light, fall (how fast it falls off), move
  const VGLOW = `
attribute vec4 iPos, iCol; varying vec3 vC; varying vec2 vQ; uniform vec4 uLine;
FX_HEAD
void main() {
  vec3 P = iPos.xyz, col = iCol.rgb * iCol.rgb; float r = iPos.w, light = iCol.a * uLine.x;
  FX_MOVE
  mat4 W = uSI * modelMatrix; r *= length(W[0].xyz); P = (W * vec4(P, 1.0)).xyz;
  vec3 eye = fxEye(), E = eye - P; float d = length(E); vec3 F = E / max(d, 1e-4), X = normalize(cross(vec3(0.0, 1.0, 0.0), F) + vec3(1e-5, 0.0, 0.0)), Y = cross(F, X);
  float big = max(r, 1.2 * fxWide(fxClip(P))); vQ = position.xy; vC = col * (light * (r * r) / (big * big) * uA * mix(1.0, fxFog(d), uFogK.z) * uGain.w);
  P += (X * vQ.x + Y * vQ.y) * big;
  gl_Position = light > 1e-4 && r > 0.0 ? fxClip(P) : vec4(2.0, 2.0, 2.0, 1.0);
}
`;
  const FGLOW = `
varying vec3 vC; varying vec2 vQ; uniform vec4 uLine;
FX_HEAD
void main() { float q = dot(vQ, vQ), e = max(1.0 - q, 0.0); vec3 c = vC * (e * e * (0.12 + exp2(-q * uLine.y)));
  FX_BODY
  vec3 o = fxFin(c); gl_FragColor = vec4(o, uAR * 0.5 * max(o.r, max(o.g, o.b))); }
`;
  function glow(set, n, o = {}) {
    const g = instanced(n, quad.a, quad.ix, [['iPos', 4], ['iCol', 4, 1]]);
    return holder(g, add(shader(set, 'glow', VGLOW, FGLOW, o, { uLine: v4(o.light === undefined ? 1 : o.light, o.fall === undefined ? 14 : o.fall, 0, 0) }, {})), o.order === undefined ? 48 : o.order);
  }
  // copies of a model placed by hand: at.iPos, at.iQuat, at.iTint on the returned geometry's arrays
  function inst(geometry, n) {
    const g = new THREE.InstancedBufferGeometry(); g.index = geometry.index; for (const k in geometry.attributes) g.setAttribute(k, geometry.attributes[k]); g.userData = geometry.userData; g.instanceCount = n;
    g.setAttribute('iPos', new THREE.InstancedBufferAttribute(new Float32Array(4 * n), 4)); const q = new Float32Array(4 * n); for (let i = 3; i < 4 * n; i += 4) q[i] = 1;
    g.setAttribute('iQuat', new THREE.InstancedBufferAttribute(q, 4)); g.setAttribute('iTint', new THREE.InstancedBufferAttribute(new Uint8Array(4 * n).fill(255), 4, true));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4);
    return g;
  }

  // =========================================================== the backdrop, the frame ==
  // a mood: { top, low, pool: '#rrggbb' as they show on a screen (pool: the brightest, behind the subject), size (how wide the pool, 1),
  // up (how far over the subject's middle it lies, 0.1) }
  const MOOD0 = { top: '#0e121b', low: '#090a0f', pool: '#2b3448', size: .8, up: .1 };
  const moods = new Map();
  function moodOf(m) {
    if (moods.has(m)) return moods.get(m);
    const o = Object.assign({}, MOOD0, m), top = back(o.top), low = back(o.low), pk = back(o.pool), r = [...top, ...low, ...pk.map((v, i) => Math.max(0, v - .5 * (top[i] + low[i]))), 7 / (o.size * o.size), o.up];
    moods.set(m, r); return r;
  }
  const BASE = moodOf(MOOD0), W = new Float64Array(11), GLOW = [[...back('#1a1114'), ...back('#0d0809'), ...back('#a07860'), 22], [...back('#6b4a3c'), ...back('#3a2522'), ...back('#d9ab84'), 4.2]];   // (GLOW: the warm light a scene goes out in and the next comes out of: a lamp's in the dark, or for a set with light: 1 all round you)
  const _d = new THREE.Vector3(), _e = new THREE.Vector3();
  // sets: the sets on show, each with its mood and uA. Weighted by how far each is faded in; a little of the plain dark where nothing is
  // (uOther: how much of another set is on show with this one; uAlone: 1 while a set has the picture to itself, 0 as it comes or goes before another)
  // (between: 1 where one scene may follow another: the backdrop then wells up warm as the picture empties, so what fades goes into light, never into black; 0 at the story's first moment)
  function mix(sets, between = 1) {
    let sum = 0, a1 = 0, a2 = 0, first = null; W.fill(0);
    for (const k in sets) { const s = sets[k], a = s.group.visible ? s.uA.value : 0; if (a > a1) { a2 = a1; a1 = a; first = s; } else if (a > a2) a2 = a; }
    u.uJoin.value = Math.min(1, Math.max(a2 / .3, (1 - a1) / .3, first && first.join || 0));   // (1 while two sets hand over or one comes out of the light: the lens then draws no shade round things that are hardly there)
    for (const k in sets) { const s = sets[k], f = s.fx; if (!f || !s.group.visible) continue; const o = s === first ? a2 : a1, x = Math.max(0, 1 - o / .5) * Math.min(1, Math.max(0, (s.uA.value - .35) / .6)); f.uOther.value = o; f.uAlone.value = x * x * (3 - 2 * x); }
    for (const k in sets) { const s = sets[k], a = s.group.visible ? s.uA.value : 0; if (a <= .003) continue; const r = s.mood ? moodOf(s.mood) : BASE; sum += a; for (let i = 0; i < 11; i++) W[i] += a * r[i]; }
    if (sum < .05) { const k = .05 - sum; sum = .05; for (let i = 0; i < 11; i++) W[i] += k * BASE[i]; }
    for (let i = 0; i < 11; i++) W[i] /= sum;
    { let g = Math.min(1, Math.max(0, 1 - a1 / .75)); g = g * g * (3 - 2 * g) * between; let l = 0; for (const k in sets) if (sets[k].group.visible && sets[k].light) l += sets[k].uA.value * sets[k].light; l /= sum; if (g > 0) for (let i = 0; i < 10; i++) W[i] += (GLOW[0][i] + (GLOW[1][i] - GLOW[0][i]) * l - W[i]) * g; }
    u.uTop.value.set(W[0], W[1], W[2]); u.uLow.value.set(W[3], W[4], W[5]); u.uPool.value.set(W[6], W[7], W[8]); u.uPoolD.value.w = W[9];
  }
  // o: { t, ar, linear, eye, at }: the time, whether the room is behind, whether the lens finishes the picture, where you (or your seat)
  // and the subject are, world
  function frame(o) {
    u.uT.value = o.t || 0; u.uAR.value = o.ar ? 1 : 0; u.uFin.value = o.linear ? 0 : 1; u.uNear.value = 1 / (o.back || 1);   // (back: how much further off than the view was made for we stand, on a phone held upright: the haze steps back with us)
    if (o.eye) u.uSeat.value.copy(o.eye);
    if (o.eye && o.at) { _d.subVectors(o.at, o.eye); const l = _d.length() || 1; _d.y += W[10] * l; _d.normalize(); const p = u.uPoolD.value; p.set(_d.x, _d.y, _d.z, p.w); }
  }
  let stageMesh = null; const hide = x => { if (stageMesh) stageMesh.visible = !x; };   // (a place stands before it: sets/place.js)
  function stage(scene) {
    const U = Object.assign({}, u, { uA: v1(1), uS: v1(new THREE.Matrix4()), uSI: v1(new THREE.Matrix4()), uGain: v4(1, 1, 1, 1), uFogK: v4(0, 0, 0, 0), uAlone: v1(1), uOther: v1(0) });
    const m = new THREE.ShaderMaterial({ name: 'fx-back', uniforms: U, side: THREE.BackSide, depthWrite: false, toneMapped: false, blending: THREE.NoBlending,
      vertexShader: SHARED + 'varying vec3 vD; void main() { vD = position; vec4 c = projectionMatrix * vec4(mat3(viewMatrix) * position * 100.0, 1.0); c.z = c.w * 0.999999; gl_Position = uAR > 0.5 ? vec4(2.0, 2.0, 2.0, 1.0) : c; }',
      fragmentShader: SHARED + 'varying vec3 vD; void main() { vec3 c = fxFin(fxBack(normalize(vD))); float n = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))); gl_FragColor = vec4(c + (n - 0.5) / 255.0 * uFin, 1.0); }' });
    const g = new THREE.IcosahedronGeometry(1, 3);
    stageMesh = new THREE.Mesh(g, m); stageMesh.frustumCulled = false; stageMesh.renderOrder = 50; stageMesh.name = 'fx-back'; scene.add(stageMesh);
    return stageMesh;
  }

  // ============================================================ the grain ==
  // small tiles that repeat, drawn at the load: slope (RG), height (B), gloss (A), about 0.5. 0 moulded plastic, 1 brushed metal, 2 pores
  // and stone, 3 wet tissue, 4 membrane, 5 protein, 6 weave, 7 paper
  AWAY.add('grain', function* () {
    const N = 256, sat = x => (x < 0 ? 0 : x > 1 ? 1 : x), soft = x => { x = sat(x); return x * x * (3 - 2 * x); };
    const hash = (x, y, s) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1442695041) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); h = Math.imul(h ^ h >>> 16, 1911520717); return ((h ^ h >>> 15) >>> 0) / 4294967296; };
    function vn(x, y, px, py, s) {
      const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, f = a * a * (3 - 2 * a), g = b * b * (3 - 2 * b), i0 = (i % px + px) % px, j0 = (j % py + py) % py, i1 = (i0 + 1) % px, j1 = (j0 + 1) % py;
      const q = hash(i0, j0, s), r = hash(i1, j0, s), t = hash(i0, j1, s), w = hash(i1, j1, s);
      return q + (r - q) * f + (t - q) * g + (q - r - t + w) * f * g;
    }
    const NR = [0, 0, 0];
    function near(x, y, p, s, jit) {
      const i = Math.floor(x), j = Math.floor(y); let a = 9, b = 9, id = 0;
      for (let dj = -1; dj < 2; dj++) for (let di = -1; di < 2; di++) { const ci = ((i + di) % p + p) % p, cj = ((j + dj) % p + p) % p, px = i + di + .5 + jit * (hash(ci, cj, s) - .5) - x, py = j + dj + .5 + jit * (hash(ci, cj, s + 7) - .5) - y, q = px * px + py * py; if (q < a) { b = a; a = q; id = hash(ci, cj, s + 13); } else if (q < b) b = q; }
      NR[0] = Math.sqrt(a); NR[1] = Math.sqrt(b); NR[2] = id;
    }
    const fbm = (x, y, p, s, n) => { let v = 0, a = .5, k = 0; for (let i = 0; i < n; i++) { v += a * vn(x * p, y * p, p, p, s + i * 31); k += a; a *= .5; p *= 2; } return v / k; };
    let gloss = 0;
    const TILES = [
      (x, y) => { near(x * 44, y * 44, 44, 3, .9); const c = soft((NR[1] - NR[0]) / .5); gloss = .1 * (.5 - c); return .75 * c + .35 * fbm(x, y, 24, 41, 2); },
      (x, y) => { const v = .6 * vn(x * 5, y * 128, 5, 128, 5) + .3 * vn(x * 9, y * 64, 9, 64, 6) + .25 * vn(x * 3, y * 32, 3, 32, 7); gloss = .5 * (v - .55); return v; },
      (x, y) => { near(x * 11, y * 11, 11, 23, .95); const pit = NR[2] > .55 ? 1 - soft(NR[0] / (.12 + .16 * NR[2])) : 0; gloss = .3 * pit; return .8 * fbm(x, y, 7, 41, 5) - .5 * pit; },
      (x, y) => { near((x + .05 * fbm(x, y, 8, 71, 1)) * 8, y * 8, 8, 73, .9); const g = 1 - NR[0] * NR[0] * 1.3; gloss = .22 * (fbm(x, y, 5, 79, 2) - .5) - .1 * g; return .6 * soft(g) + .5 * fbm(x, y, 6, 83, 3); },
      (x, y) => { const m = fbm(x, y, 5, 91, 2); near(x * 30, y * 30, 30, 97, .8); const b = NR[2] > .3 ? soft(1 - NR[0] / .52) : 0; gloss = -.12 * b; return .9 * m + .28 * b * (.6 + .6 * NR[2]); },
      (x, y) => { near(x * 13, y * 13, 13, 101, .85); const r = .5 + .2 * NR[2], k = NR[0] / r, a = k < 1 ? Math.sqrt(1 - k * k) * r : 0; near(x * 24, y * 24, 24, 107, .9); const l = NR[0] / .5, c = l < 1 ? Math.sqrt(1 - l * l) * .27 : 0; gloss = a > c + .12 ? -.1 : .15; return Math.max(a, c + .12); },
      (x, y) => { const X = x * 32, Y = y * 32, i = Math.floor(X), j = Math.floor(Y), a = X - i - .5, b = Y - j - .5, P = Math.PI, w = .5 * Math.cos(P * a) + .3 * Math.cos(P * (b + i + j)), f = .5 * Math.cos(P * b) - .3 * Math.cos(P * (a + i + j)); gloss = .1; return Math.max(w, f) + .15 * vn(x * 128, y * 128, 128, 128, 9); },
      (x, y) => { let v = 0; for (let i = 0; i < 3; i++) { const p = [14, 23, 41][i]; v += Math.abs(2 * vn((x + .3 * vn(x * 4, y * 4, 4, 4, i)) * p, y * p, p, p, 60 + i) - 1) * [.5, .35, .25][i]; } gloss = .1 * v; return .7 * v + .4 * fbm(x, y, 16, 77, 3); },
    ];
    const out = new Uint8Array(N * N * 4 * TILES.length), h = new Float32Array(N * N), gl = new Float32Array(N * N);
    for (let k = 0; k < TILES.length; k++) {
      for (let y = 0; y < N; y++) { for (let x = 0; x < N; x++) { h[y * N + x] = TILES[k](x / N, y / N); gl[y * N + x] = gloss; } if (y % 8 === 7) yield 0; }
      const at = (x, y) => h[(y & 255) * N + (x & 255)]; let sum = 0, lo = 1e9, hi = -1e9, av = 0;
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const a = at(x + 1, y) - at(x - 1, y), b = at(x, y + 1) - at(x, y - 1), v = h[y * N + x]; sum += a * a + b * b; av += v; if (v < lo) lo = v; if (v > hi) hi = v; }
      yield 0;
      const s = .30 / Math.sqrt(sum / (2 * N * N)), mean = av / (N * N), r = .5 / Math.max(hi - mean, mean - lo), b8 = v => Math.max(0, Math.min(255, Math.round(255 * v)));
      for (let y = 0, i = k * N * N * 4; y < N; y++) { for (let x = 0; x < N; x++, i += 4) { out[i] = b8(.5 + .5 * s * (at(x + 1, y) - at(x - 1, y))); out[i + 1] = b8(.5 + .5 * s * (at(x, y + 1) - at(x, y - 1))); out[i + 2] = b8(.5 + r * (h[y * N + x] - mean)); out[i + 3] = b8(.5 + gl[y * N + x]); } if (y % 64 === 63) yield 0; }
    }
    return { d: out, n: N, k: TILES.length };
  });
  function grains({ d, n, k }) {
    const t = new THREE.DataArrayTexture(d, n, n, k); t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 2; t.needsUpdate = true; t.name = 'fx grain';
    return t;
  }
  // (ms: how long it may work here where there is no Worker, about 8; true when both pictures are made)
  function prep(ms = 8) {
    if (!u.uEnv.value) { const L = AWAY.take('studio', ms); if (!L) return false; u.uEnv.value = studioMap(L.levels); [u.uShR, u.uShG, u.uShB].forEach((v, k) => v.value.set(...L.sh[k])); }
    if (!u.uGrain.value) { const g = AWAY.take('grain', ms); if (!g) return false; u.uGrain.value = grains(g); }
    return true;
  }
  // for pictures of a set by itself (src/look.mjs, the harness): the backdrop, the moods and the lens round every frame it draws
  function demo(GL, o = {}) {
    const r = GL.renderer, real = r.render.bind(r), eye = new THREE.Vector3(), at = new THREE.Vector3(...(o.at || [0, 0, 0])); let busy = false; stage(GL.scene);
    r.render = (s, c) => {
      if (s === GL.scene) s.traverse(o => { for (const m of [].concat(o.material || [], Array.isArray(o.userData.alt) ? o.userData.alt : [])) plain(m, o); });   // (as in the story)
      if (busy || s !== GL.scene) return real(s, c);
      busy = true; const lens = o.lens && typeof LENS !== 'undefined' && LENS.can && !o.ar; if (lens) { LENS.auto = false; LENS.step = LENS.top = 3; LENS.at.copy(at); LENS.aperture = o.aperture || 0; }
      for (const k in GL.sets) if (GL.sets[k].look) GL.sets[k].look(GL.lastS || {});
      mix(GL.sets); eye.setFromMatrixPosition(c.matrixWorld); frame({ t: K.U.uTime.value, eye, at, linear: lens, ar: o.ar });
      if (!lens || !LENS.draw(r, s, c, K.U.uTime.value, .016)) { u.uFin.value = 1; if (o.ar) r.setClearColor(o.room || 0x9a958c, 1); real(s, c); }
      busy = false;
    };
  }
  // ================================================ the text a card is given ==
  // Once a set is built (sets/calm.js, loadSet) its materials' texts are made whole here: three.js puts nothing before them (RawShaderMaterial), so its own names, its precision and GLSL 3's
  // words for the old ones stand in PLAIN_V, PLAIN_F, and a program is its text alone: two materials that differ by a side or by how they blend share one. src/shaders.mjs has worked out what
  // each text comes to without what its main never uses (data/shaders.bin: list, the texts; of, a whole text's number -> its place in the list): materials whose texts come to the same share one
  // program too, and the load can ask for them all before a set is built. Several texts of one kind stand together in one (src/merge.mjs): uPick says which of them a material is, uN has the
  // numbers in which they differ, `as` its uniforms' names in there, `none` the pictures some of them have (an empty one stands in: two kinds of sampler on one unit would refuse to draw). A text the file does not know stays whole and is asked for on the spot: no fault, only slower.
  const PRECISE = ['float', 'int', 'sampler2D', 'sampler2DArray', 'samplerCube', 'sampler3D'].map(t => `precision highp ${t};\n`).join('');
  const PLAIN_V = PRECISE + '#define FX_PLAIN 1\n#define attribute in\n#define varying out\n#define texture2D texture\n#define textureCube texture\nuniform mat4 modelMatrix, viewMatrix, projectionMatrix;\nuniform vec3 cameraPosition;\nattribute vec3 position;\nattribute vec3 normal;\n';
  const PLAIN_F = PRECISE + '#define varying in\n#define texture2D texture\n#define textureCube texture\n#define gl_FragColor fxOut\nuniform mat4 viewMatrix;\nuniform vec3 cameraPosition;\nout highp vec4 fxOut;\n';
  const LEAN = new Map(), given = M => { for (const k in M.of) { const [p, pick, as, n] = M.of[k]; LEAN.set(k, { t: M.list[p], none: M.none[p], pick, as, n }); } };
  const sum = s => { let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909); return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36); };
  // uDrawS: from the mesh's own frame into its set's (uSI * modelMatrix), uShowS: from there onto the picture, uEyeS and uSeatS: this eye and your seat in the set's frame
  const DU = { uDrawS: v1(new THREE.Matrix4()), uShowS: v1(new THREE.Matrix4()), uEyeS: v3(0, 0, 0), uSeatS: v3(0, 0, 0) }, drawn = { cam: null, m: null };
  function onDraw(m, cam, o) {
    const U = m.uniforms, I = U.uSI.value; DU.uDrawS.value.multiplyMatrices(I, o.matrixWorld);
    DU.uShowS.value.multiplyMatrices(cam.matrixWorldInverse, U.uS.value).premultiply(cam.projectionMatrix); DU.uEyeS.value.setFromMatrixPosition(cam.matrixWorld).applyMatrix4(I); DU.uSeatS.value.copy(u.uSeat.value).applyMatrix4(I);
    // (three.js sends a material's numbers once for all the meshes that follow each other with it: these are each mesh's own)
    if (drawn.cam === cam && drawn.m === m) m.uniformsNeedUpdate = true; drawn.cam = cam; drawn.m = m;
  }
  const hook = function (r, scene, cam, geo, o) { onDraw(this, cam, o); }, old = typeof THREE !== 'undefined' && THREE.COMPAT && THREE.COMPAT.rev < 150;
  const drawnV = t => t.split('uSI * modelMatrix').join('uDrawS');
  // (what it was stays to be read in userData.was, for the tools: { name, v, f, defines, key }, and `was` gives it as a material again; its name would stand in the program's text)
  const was = m => (m.userData.was ? { isShaderMaterial: true, name: m.userData.was.name, defines: m.userData.was.defines, vertexShader: m.userData.was.v, fragmentShader: m.userData.was.f, uniforms: m.uniforms, extensions: m.extensions, glslVersion: null } : m);
  // a solid thing of a set that goes: under .62 it is laid over what is there by that share (a number of the blending: its program stays), after the place behind it. It hides what is behind it
  // in its own set until half of it is gone: all of the set is nearly one tone by then
  // (goes 2: laid over what is there in your own room too, by its own share, where another set may stand behind it; else it takes the place of what is there)
  function thins(m, f) {
    const ar = () => u.uAR.value > .5, out = () => (ar() ? f.goes > 1 && f.uA.value < .999 : f.uLeave.value < 1), d = m.depthWrite, get = (k, g) => Object.defineProperty(m, k, { configurable: true, enumerable: true, get: g, set() {} });
    m.blendEquation = THREE.AddEquation; m.blendColor = new THREE.Color(0, 0, 0);
    for (const k of ['blendSrc', 'blendSrcAlpha']) get(k, () => (ar() ? THREE.OneFactor : THREE.ConstantAlphaFactor)); for (const k of ['blendDst', 'blendDstAlpha']) get(k, () => (ar() ? THREE.OneMinusSrcAlphaFactor : THREE.OneMinusConstantAlphaFactor));
    get('blending', () => (out() ? THREE.CustomBlending : THREE.NoBlending)); get('transparent', out); get('depthWrite', () => d && f.uLeave.value > .5); get('blendAlpha', () => f.uLeave.value);
  }
  function plain(m, o) {
    if (old && o && m.isShaderMaterial && m.uniforms.uSI && !(o.userData.drawn)) { const was = o.onBeforeRender; o.userData.drawn = 1; o.onBeforeRender = function (r, scene, cam, geo, x) { was.apply(this, arguments); if (x.uniforms && x.uniforms.uDrawS) onDraw(x, cam, o); }; }   // (three.js r128 asks the mesh alone, not its material)
    if (!m.isShaderMaterial || m.userData.was || m.isRawShaderMaterial) return; if (m.uniforms.uSI) { Object.assign(m.uniforms, DU); if (!old) m.onBeforeRender = hook; }
    { const q = m.uniforms.uLeave && m.uniforms.uLeave.of; if (q && q.goes && m.blending === THREE.NoBlending && !m.transparent && !m.userData.laid && THREE.ConstantAlphaFactor) thins(m, q); }
    const d = Object.keys(m.defines || {}).map(k => `#define ${k} ${m.defines[k]}\n`).join('');
    const v = PLAIN_V + d + drawnV(m.vertexShader), f = PLAIN_F + d + m.fragmentShader, key = sum(v + f), L = LEAN.get(key);
    m.userData.was = { name: m.name, v: m.vertexShader, f: m.fragmentShader, defines: m.defines, key };
    m.isRawShaderMaterial = true; m.type = 'RawShaderMaterial'; m.glslVersion = THREE.GLSL3; m.defines = {}; m.name = ''; m.vertexShader = L ? L.t[0] : v; m.fragmentShader = L ? L.t[1] : f;
    // (a list of its own, the values in it still everyone's: two materials may stand on one list, the room's wall and its first pass)
    if (L && L.as) { const U = m.uniforms = Object.assign({}, m.uniforms); U.uPick = v1(L.pick); if (L.n.length) U.uN = v1(L.n); for (const k in L.as) U[k] = U[L.as[k]]; for (const k of L.none) if (!U[k]) U[k] = v1(null); }
  }
  // for a set's own shader: the pieces every one of these stands on (code.shared for both halves, code.vshared for the vertex half), and the set's uniforms with the studio's
  const code = { shared: SHARED, vshared: VSHARED, light: LIGHT }, own = (set, more) => { const f = of(set); return Object.assign({}, u, { uS: f.uS, uSI: f.uSI, uGain: f.uGain, uFogK: f.uFogK, uAlone: f.uAlone, uOther: f.uOther, uA: f.uA, uLeave: f.uLeave }, typeof K !== 'undefined' && K.U ? { uPx: K.U.uPx } : {}, more); };
  return { u, code, own, demo, KEY, BOXES, studio, lin, back, curve, uncurve, hex, of, solid, glass, floor, over, add, beads, links, threads, glow, inst, mix, frame, stage, hide, prep, moodOf, plain, given, whole: m => [PLAIN_V, PLAIN_F].map((h, i) => h + Object.keys(m.userData.was.defines || {}).map(k => `#define ${k} ${m.userData.was.defines[k]}\n`).join('') + (i ? m.userData.was.f : drawnV(m.userData.was.v))), was };
})();
if (typeof module !== 'undefined') module.exports = { FX };
