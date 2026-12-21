// The picnic's look, shared by its three sets (a helpers file, not a set: first after the data in build.mjs's list). One
// set of uniforms (PLOOK.U, shared by reference by all eleven programs), the GLSL every program pastes in (PLOOK.VS, the
// vertex helpers; PLOOK.FS, the light, the sky, the glints and the tone), the noise and the four tiles made at the load,
// the shade maps and the hero meshes from data/scene.bin, plMat and the switches. No three.js lights, no tone mapping by
// three.js (the shell's renderer writes linear output: plTone writes sRGB itself), no blending at full fade, no
// derivatives, no discard. The techniques follow Cloud Forest by Robin Witzner (MIT), rewritten in our own code: no code
// of theirs is copied. The switches (picnic.glint, tone, ao, detail, sss, grass, far, look, order, glass, size) are read
// every frame through the bench's A/B switch (HOST.bench.ab), their defaults this device's own choice (PLOOK.X): never in
// the shared state. picnic.glass (sets/glass.js) and picnic.size (here, tick) are the glass and size tests of stage 2b of
// the plan for All the way in at the Cloud Forest fidelity (the Cloud Forest test scene, plan row CF): off by default, and
// off they change nothing.
const PLOOK = (() => {
  const D = PICNIC_DATA, SUN = D.SUN;
  // this device's look (explore mode's Look tab may write these; the bench's A/B rounds override them for a job)
  // (order: the person's draw order, 1 the cloth and hair before the skin, 0 the skin first: a bench switch only; glass:
  // 0 none, 1 the skin as glass with the organs inside, 2 the shirt glass too, 3 the skin alone (the shirt left out); size:
  // the whole scene's scale about a point ahead of the seat, 1 life size: bench switches only)
  const X = { glint: 1, tone: 1, ao: 1, detail: 1, sss: 1, grass: 1, far: 1, look: 'full', order: 1, glass: 0, size: 1 };
  const NAME = {};
  for (const k in X) NAME[k] = 'picnic.' + k;
  const plSwitch = k => (HOST.bench && HOST.bench.ab ? HOST.bench.ab(NAME[k], X[k]) : X[k]);
  const L = { X, plSwitch, U: null, geo: {}, maps: {}, tex: {}, mats: [], err: null, buf: null, fetching: false, job: 0, jobMs: [], last: -1, sw: { grass: 1, far: 1, plain: false, order: 1, glass: 0, arm: false, size: 1, eye: 1.6 }, groups: [], Ms: null };

  // ---- the GLSL (our own text)
  // the vertex stage: octahedral normals, the camera in the scene's frame (the sets are never turned: the timeline has no
  // spin), the grass's sway (two sines with a phase from the position, plus a gust front along the wind)
  const VS = `
uniform mat4 uWorldInv;
uniform float uTime, uBreath;
vec3 plOct(vec2 e) {
  vec3 v = vec3(e, 1.0 - abs(e.x) - abs(e.y));
  if (v.z < 0.0) v.xy = (1.0 - abs(v.yx)) * vec2(v.x >= 0.0 ? 1.0 : -1.0, v.y >= 0.0 ? 1.0 : -1.0);
  return normalize(v);
}
vec3 plCam() { return (uWorldInv * vec4(cameraPosition, 1.0)).xyz; }
// breathing: along the normal by the baked weight (1: the belly's 6 mm)
vec3 plBreath(vec3 p, vec3 n, float w) { return p + n * (0.006 * w * uBreath); }
// the sway of a blade or a stalk at p (its root), h its height share (0 root, 1 tip), phase its own
vec3 plSway(vec3 p, float h, float phase) {
  vec2 wd = normalize(vec2(${D.MOTION.wind.dir[0].toFixed(3)}, ${D.MOTION.wind.dir[2].toFixed(3)}));
  float g = dot(p.xz, wd) - ${D.MOTION.wind.speed.toFixed(3)} * uTime;
  float gust = pow(0.5 + 0.5 * sin(g * 1.3), 6.0);
  float s = 0.35 * sin(1.7 * uTime + phase) + 0.2 * sin(2.9 * uTime + 1.3 * phase) + 1.6 * gust;
  return vec3(wd.x, -0.25 * abs(s), wd.y) * (0.018 * s * h * h);
}
`;
  // the fragment stage: tone (exposure, a filmic shoulder, the grade, sRGB written here), the sky (plSky) and the world
  // seen in a reflection (plEnv: the sky band above the tree line, the dark tree line, the ground), a GGX-type lobe
  // (plSpec), the glint (plGlint: the reflected ray in the scene's frame, per eye), the per-channel wrap, transmission,
  // the hemisphere (occlusion on the ambient only), the noise lookups and the tiles' bump. PL_MEDIUMP (the park and the
// grass): everything after the shared uniforms at half precision (the Quest's GPU runs it at twice the rate), the shared
// uniforms before it kept high (a uniform in both stages must have one precision), the noise's coordinates high (plN's
// highp argument; at 12 m a half-precision coordinate is two texels of the noise); never for a program that shows the
// sun's disc, the specular or the sky (their thin lobes and gradients need high)
  const FS = `
#define PL_PI 3.14159265
uniform vec3 uSunDir, uSunCol, uSkyCol, uGndCol, uZenith, uHorWarm, uHorCool, uTreeCol, uGradeMul, uGradeAdd, uLineP, uGap;
uniform vec4 uLine, uSw, uSw2;
uniform float uExpo, uTime, uA;
uniform sampler2D uNoise;
#ifdef PL_MEDIUMP
precision mediump float;
#endif
vec3 plSrgb(vec3 c) {
  c = clamp(c, 0.0, 1.0);
  return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), c));
}
// the tone: x exposure; the shoulder is Krzysztof Narkowicz's published fit of the ACES film curve (2016); then the grade
// (a warm top, a lifted cool black); with the switch off (uSw.y 0) only clamped. sRGB written here: the renderer's output
// is linear and three.js maps no tone
vec3 plTone(vec3 lin) {
  vec3 x = lin * uExpo;
  if (uSw.y > 0.5) {
    x = clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
    x = x * uGradeMul + uGradeAdd;
  }
  return plSrgb(x);
}
// the tree line's top (as the sine of the angle up) by azimuth (atan(x, z), as the data's): a mean and three harmonics
// fitted to the data's line at the load, its crowns, and the gap the sun comes through; the crowns' fine sines only for a
// smooth surface (rough: the band's blur is 0.3 x rough wide, past 0.06 at 0.2, well over their 0.005 to 0.01)
float plLine(float a, float rough) {
  float h = uLine.x + uLine.y * sin(a + uLineP.x) + uLine.z * sin(2.0 * a + uLineP.y) + uLine.w * sin(3.0 * a + uLineP.z);
  if (rough < 0.2) h += 0.010 * sin(11.0 * a + 0.4) + 0.007 * sin(23.0 * a + 2.9) + 0.005 * sin(41.0 * a);
  return h - uGap.x * exp((cos(a - uGap.y) - 1.0) / uGap.z);
}
// the sky in direction R: zenith to a horizon warm on the sun's side and cool across, the sun's glow and its disc (ew:
// the disc's edge, widened for rough surfaces)
vec3 plSky(vec3 R, float ew) {
  float sd = dot(R, uSunDir);
  vec2 h = normalize(R.xz + vec2(1e-5)), hs = normalize(uSunDir.xz);
  float side = 0.5 + 0.5 * dot(h, hs);
  vec3 hor = mix(uHorCool, uHorWarm, side * side);
  vec3 c = mix(hor, uZenith, smoothstep(-0.02, 0.65, R.y));
  float s = max(sd, 0.0), s2 = s * s, s6 = s2 * s2 * s2, s48 = s6 * s6;   // (the powers by multiplying: exact, no pow)
  s48 *= s48; s48 *= s48;
  c += uSunCol * (0.06 * s6 + 0.12 * s48);
  c += uSunCol * 12.0 * smoothstep(0.99985 - ew * ew, 0.99997, sd);
  return c;
}
// the world in a reflection: the ground below, the dark tree line, the sky above; band edges 0.014 + 0.3 x roughness wide
// (rough surfaces see blurred bands, smooth ones crisp; the floor stops sparkle)
vec3 plEnv(vec3 R, float rough) {
  float ew = 0.014 + 0.3 * rough, tl = plLine(atan(R.x, R.z), rough);
  vec3 c = mix(uTreeCol * (0.7 + 0.6 * smoothstep(0.0, tl, R.y)), plSky(R, ew), smoothstep(tl - ew, tl + ew, R.y));
  return mix(uGndCol * 0.6, c, smoothstep(-ew, ew, R.y));
}
// a GGX-type lobe (normalised, with a Smith-Schlick visibility), times N.L
float plSpec(vec3 N, vec3 V, vec3 L, float r) {
  vec3 H = normalize(V + L);
  float nh = max(dot(N, H), 0.0), nl = max(dot(N, L), 0.0), nv = max(dot(N, V), 1e-3);
  float a = r * r, a2 = a * a, d = nh * nh * (a2 - 1.0) + 1.0, k = 0.5 * a;
  return a2 / (PL_PI * d * d) * 0.25 / ((nl * (1.0 - k) + k) * (nv * (1.0 - k) + k)) * nl;
}
float plFres(float f0, float c) { return f0 + (1.0 - f0) * pow(1.0 - clamp(c, 0.0, 1.0), 5.0); }
// the glint: the world reflected (per eye: V from each eye's camera), times Fresnel and occlusion, plus the sun's lobe
// times its visibility; times the switch
vec3 plGlint(vec3 N, vec3 V, float rough, float f0, float ao, float sunVis) {
  float nv = clamp(dot(N, V), 0.0, 1.0);
  vec3 env = plEnv(reflect(-V, N), rough) * plFres(f0, nv) * (1.0 + 0.6 * pow(1.0 - nv, 3.0)) * ao;
  vec3 sun = uSunCol * plSpec(N, V, uSunDir, max(rough, 0.05)) * plFres(f0, dot(V, normalize(V + uSunDir))) * sunVis;
  return (env + sun) * uSw.x;
}
// diffuse wrapped per channel (w: how far each channel's light reaches round the terminator)
vec3 plWrap(float nl, vec3 w) { return clamp((vec3(nl) + w) / (1.0 + w), 0.0, 1.0); }
// light through a thin part (an ear, fingers, a blade) from behind
vec3 plTrans(vec3 N, vec3 L, vec3 V, float thick, vec3 tint) {
  float b = pow(clamp(dot(V, -normalize(L + N * 0.35)), 0.0, 1.0), 3.0);
  return tint * b * exp(-thick / 0.006);
}
// the sky and the ground's bounce: occlusion on the ambient only, never on the sun
vec3 plHemi(vec3 N, float ao) { return mix(uGndCol, uSkyCol, 0.5 + 0.5 * N.y) * ao; }
// the noise: one lookup; plN2 a second, turned about 37 degrees and warped by the first (the coordinates high whatever
// the program's precision)
vec4 plN(highp vec2 p) { return texture2D(uNoise, p); }
vec4 plN2(highp vec2 p) {
  vec4 a = texture2D(uNoise, p);
  return 0.5 * (a + texture2D(uNoise, mat2(0.799, 0.602, -0.602, 0.799) * p * 1.7 + (a.rg - 0.5) * 0.35));
}
// a tile's slope (rg about 0.5) as a bump on N along the tangent T
vec3 plBump(vec3 N, vec3 T, vec2 s, float k) {
  vec3 B = cross(N, T);
  return normalize(N - k * (s.x * T + s.y * B));
}
`;
  // the hero meshes' vertex stage (skin, hair, cloth, blanket, gloss, craft): scene.bin's packed attributes. The region
  // (aMisc.r) goes on flat, the triangle's last vertex's for the whole triangle: interpolated, a triangle from linen (10)
  // to a button (13) passed through twill and knit, one from skin (0) to the lips (2) through the T-zone (1). PL_UVS (the
  // skin): the noise's and the pores' coordinates straight from the vertex stage, so the GPU can fetch them before the
  // fragment stage starts. PL_BTN (the cloth): the rest position too, before the breath, so the buttons' holes stay on
  // the buttons
  const HERO_VS = `
attribute vec2 aNrm, aTan, aUv;
attribute vec4 aBake, aMisc, aTint;
uniform vec4 uUvBox;
varying vec3 vP, vV, vN, vT;
varying vec2 vUv;
varying vec4 vBake, vMisc, vTint;
varying float vFoot;
flat varying float vReg;
#ifdef PL_UVS
varying vec2 vUvN, vUvP;
#endif
#ifdef PL_BTN
varying vec3 vP0;
#endif
void main() {
  vec3 n = plOct(aNrm), p = position;
#ifdef PL_BREATH
  p = plBreath(p, normalize(mix(n, vec3(0.0, 1.0, 0.0), aMisc.a)), aMisc.b);   // (up-flagged: the hand on the belly rises straight up)
#endif
#ifdef PL_FRINGE
  if (aMisc.r > 21.5 / 255.0) p += plSway(p, aMisc.b, dot(p.xz, vec2(9.1, 7.3)));
#endif
  vec3 cam = plCam();
  vP = p; vV = cam - p; vN = n; vT = plOct(aTan);
  vUv = uUvBox.xy + aUv * uUvBox.zw;
  vBake = aBake; vMisc = aMisc; vTint = aTint; vReg = aMisc.r;
#ifdef PL_UVS
  vUvN = vUv * 6.0; vUvP = vUv * 40.0;
#endif
#ifdef PL_BTN
  vP0 = position;
#endif
  vFoot = length(vV) * 0.0016;   // (about a pixel's width there: the tartan's lines are smoothed over it, no derivatives)
  gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(p, 1.0);
}
`;

  // what the hero meshes' fragment stage receives (pasted before each one's own text by hero); plTan the tangent upright
  // to N, zero (no bump) where the baked one is along N, never a NaN
  const HERO_IN = `
varying vec3 vP, vV, vN, vT;
varying vec2 vUv;
varying vec4 vBake, vMisc, vTint;
varying float vFoot;
flat varying float vReg;
#ifdef PL_UVS
varying vec2 vUvN, vUvP;
#endif
#ifdef PL_BTN
varying vec3 vP0;
#endif
float plReg() { return floor(vReg * 255.0 + 0.5); }
vec3 plTan(vec3 N) { vec3 t = vT - N * dot(vT, N); return t * inversesqrt(max(dot(t, t), 1e-8)); }
// a tile's mip level from the footprint (vFoot, about a pixel's width there) and the angle: for a tile read inside a branch
// on the region (no derivatives there)
float plLod(float tile, float nv) { return log2(max(vFoot * 128.0 / tile / max(nv, 0.25), 1e-3)) + 0.5; }
`;

  // ---- the noise and the tiles (made at the load, a slice of rows a step)
  // tiling value noise over a 256 x 256 table of random values: v(P, x, y) with x, y in tile units (0..1), P the lattice
  const TAB = new Float32Array(256 * 256);
  const vn = (P, x, y, o) => {
    const fx = x * P, fy = y * P, ix = Math.floor(fx), iy = Math.floor(fy), tx = fx - ix, ty = fy - iy;
    const sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty), m = q => ((q % P) + P) % P;
    const i0 = m(ix), i1 = m(ix + 1), j0 = m(iy), j1 = m(iy + 1), h = (i, j) => TAB[((i + o) & 255) + 256 * ((j + 3 * o) & 255)];
    const a = h(i0, j0) + (h(i1, j0) - h(i0, j0)) * sx, b = h(i0, j1) + (h(i1, j1) - h(i0, j1)) * sx;
    return a + (b - a) * sy;
  };
  const byte = v => Math.max(0, Math.min(255, Math.round(v * 255)));
  // a texture from RGBA bytes: repeating and mipmapped (the noise, the tiles), or clamped and linear (the shade maps)
  function dataTex(data, w, h, rep) {
    const t = new THREE.DataTexture(data, w, h, THREE.RGBAFormat);
    if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; }
    else { t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; }
    t.magFilter = THREE.LinearFilter; t.needsUpdate = true;
    return t;
  }
  // R low (period 4); G mid (periods 8, 16, 32, warped by R); B fine (64); A on its own (10)
  const NZ = 256, nzData = new Uint8Array(NZ * NZ * 4);
  function noiseRow(j) {
    const y = (j + 0.5) / NZ;
    for (let i = 0; i < NZ; i++) {
      const x = (i + 0.5) / NZ, r = vn(4, x, y, 0), wx = x + 0.06 * (r - 0.5), wy = y + 0.06 * (vn(4, x, y, 17) - 0.5);
      const g = 0.5 * vn(8, wx, wy, 31) + 0.3 * vn(16, wx, wy, 47) + 0.2 * vn(32, wx, wy, 59);
      const k = 4 * (j * NZ + i);
      nzData[k] = byte(r); nzData[k + 1] = byte(g); nzData[k + 2] = byte(vn(64, x, y, 71)); nzData[k + 3] = byte(vn(10, x, y, 89));
    }
  }
  // the tiles: a height field, then its slope by a soft-clamped central difference (rg) and the height (b)
  // (alpha: a mask of its own where one is given: the weaves' warp on top, 255, or the weft, 0)
  function tileOf(N, height, k, alpha) {
    const H = new Float32Array(N * N), out = new Uint8Array(N * N * 4);
    return {
      N, H, out,
      row(j) { for (let i = 0; i < N; i++) H[j * N + i] = height(i, j); },
      slope(j) {
        for (let i = 0; i < N; i++) {
          const at = (a, b) => H[((b + N) % N) * N + ((a + N) % N)], dx = at(i + 1, j) - at(i - 1, j), dy = at(i, j + 1) - at(i, j - 1), q = 4 * (j * N + i);
          out[q] = byte(0.5 + 0.5 * Math.tanh(k * dx)); out[q + 1] = byte(0.5 + 0.5 * Math.tanh(k * dy)); out[q + 2] = byte(H[j * N + i]); out[q + 3] = alpha ? alpha(i, j) : 255;
        }
      },
    };
  }
  // pores: fine bumps with pits on a jittered grid (32 x 32 cells a tile)
  const PR = K.rng(41), PITS = [];
  for (let c = 0; c < 32 * 32; c++) PITS.push([PR(), PR(), 0.9 + 1.1 * PR(), 0.25 + 0.5 * PR()]);
  const pore = tileOf(256, (i, j) => {
    let h = 0.55 + 0.25 * (vn(64, i / 256, j / 256, 101) - 0.5) + 0.12 * (vn(32, i / 256, j / 256, 113) - 0.5);
    const ci = Math.floor(i / 8), cj = Math.floor(j / 8);
    for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) {
      const qi = (ci + a + 32) % 32, qj = (cj + b + 32) % 32, p = PITS[qj * 32 + qi];
      const px = (ci + a + p[0]) * 8, py = (cj + b + p[1]) * 8, d = Math.hypot(i - px, j - py) / p[2];
      if (d < 1.5) h -= p[3] * Math.exp(-d * d * 1.6);
    }
    return Math.max(0, Math.min(1, h));
  }, 4);
  // linen: a plain weave, 16 threads a tile each way, with slubs; twill: 2/2, the diagonal; knit: rows of V-shaped stitches
  const prof = f => Math.sin(Math.PI * f);
  const weave = over => tileOf(128, (i, j) => {
    const ci = Math.floor(i / 8), cj = Math.floor(j / 8), fx = (i % 8 + 0.5) / 8, fy = (j % 8 + 0.5) / 8, o = over(ci, cj);
    const slub = 0.12 * (vn(16, i / 128, j / 128, 131) - 0.5);
    return Math.max(prof(fx) * (o ? 1 : 0.45), prof(fy) * (o ? 0.45 : 1)) * 0.85 + 0.1 + slub;
  }, 3, (i, j) => (over(Math.floor(i / 8), Math.floor(j / 8)) ? 255 : 0));
  const linen = weave((a, b) => (a + b) % 2 === 0), twill = weave((a, b) => ((a + b) % 4) < 2);
  const knit = tileOf(128, (i, j) => {
    const u = (i % 16 + 0.5) / 16, v = (j % 16 + 0.5) / 16;
    const leg = s => { const c = 0.5 + s * 0.3 * (1 - v) + s * 0.04, d = Math.abs(u - c) / 0.17; return d < 1 ? Math.sqrt(1 - d * d) : 0; };
    return 0.08 + 0.85 * Math.max(leg(-1), leg(1)) * (0.75 + 0.25 * Math.sin(Math.PI * v));
  }, 3);

  // ---- the load's jobs: each a step of buildSet's prep, each well under 60 ms (a slice of rows for the long ones)
  const v3 = a => new THREE.Vector3(a[0], a[1], a[2]);
  function makeU() {
    // the tree line's top as seen from the scene's centre (the sine of its angle up), fitted by a mean and three harmonics
    const n = 720, e = new Float64Array(n);
    for (let i = 0; i < n; i++) { const az = (i / n) * 2 * Math.PI - Math.PI, h = D.lineH(az), r = D.lineR(az); e[i] = h / Math.hypot(h, r); }
    let m = 0;
    for (let i = 0; i < n; i++) m += e[i] / n;
    const amp = [], ph = [];
    for (let k = 1; k <= 3; k++) {
      let A = 0, B = 0;
      for (let i = 0; i < n; i++) { const az = (i / n) * 2 * Math.PI - Math.PI; A += 2 * e[i] * Math.sin(k * az) / n; B += 2 * e[i] * Math.cos(k * az) / n; }
      amp.push(Math.hypot(A, B)); ph.push(Math.atan2(B, A));
    }
    const fit = az => m + amp[0] * Math.sin(az + ph[0]) + amp[1] * Math.sin(2 * az + ph[1]) + amp[2] * Math.sin(3 * az + ph[2]);
    const gh = D.lineH(D.GAP), gw = D.LINE.gapW / 2 / D.LINE.gapR, gap = Math.max(0, fit(D.GAP) - gh / Math.hypot(gh, D.lineR(D.GAP)));
    L.U = {
      uSunDir: { value: v3(SUN.dir) }, uSunCol: { value: v3(SUN.col.map(c => c * SUN.I)) },
      uSkyCol: { value: v3(D.SKY.sky) }, uGndCol: { value: v3(D.SKY.gnd) },
      uZenith: { value: v3(D.SKY.zenith) }, uHorWarm: { value: v3(D.SKY.horizon) }, uHorCool: { value: v3(D.SKY.cool) },
      uTreeCol: { value: v3([0.030, 0.042, 0.034]) },
      uLine: { value: new THREE.Vector4(m, amp[0], amp[1], amp[2]) }, uLineP: { value: v3(ph) }, uGap: { value: v3([gap, D.GAP, gw * gw]) },
      uExpo: { value: 0.8 }, uGradeMul: { value: v3([0.99, 0.993, 0.971]) }, uGradeAdd: { value: v3([0.009, 0.013, 0.018]) },
      uTime: { value: 0 }, uBreath: { value: 0 },
      uSw: { value: new THREE.Vector4(1, 1, 1, 1) }, uSw2: { value: new THREE.Vector4(1, 1, 1, 0) },
      uNoise: { value: null }, uShadeG: { value: null }, uShadeGBox: { value: new THREE.Vector4() },
      uShadeB: { value: null }, uShadeBBox: { value: new THREE.Vector4() },
      uWorldInv: { value: new THREE.Matrix4() },
    };
  }
  // scene.bin: 'PICN', the header's length, the header (JSON), the arrays (src/data/pack.mjs)
  function parse(buf) {
    const dv = new DataView(buf), magic = String.fromCharCode(dv.getUint8(0), dv.getUint8(1), dv.getUint8(2), dv.getUint8(3));
    if (magic !== 'PICN') throw new Error('scene.bin: not a picnic scene');
    const hl = dv.getUint32(4, true), header = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 8, hl))), base = 8 + hl;
    return { header, base };
  }
  const TYPES = { pos: Int16Array, nrm: Int16Array, tan: Int16Array, uv: Uint16Array, bake: Uint8Array, misc: Uint8Array, tint: Uint8Array, idx: Uint16Array };
  function geoOf(name) { L.geo[name] = geoFrom(L.buf, L.head, name); }
  // a mesh of a file in scene.bin's layout as a geometry (scene.bin's here; glass.bin's in sets/glass.js)
  function geoFrom(buf, head, name) {
    const m = head.header.meshes[name], base = head.base, A = k => new TYPES[k](buf, base + m.a[k][0], m.a[k][1]);
    const n = m.n, q = A('pos'), P = new Float32Array(3 * n), lo = m.box[0], hi = m.box[1];
    for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) P[3 * i + k] = lo[k] + (q[3 * i + k] + 32768) / 65535 * (hi[k] - lo[k]);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(P, 3));
    g.setAttribute('aNrm', new THREE.BufferAttribute(A('nrm'), 2, true)); g.setAttribute('aTan', new THREE.BufferAttribute(A('tan'), 2, true));
    g.setAttribute('aUv', new THREE.BufferAttribute(A('uv'), 2, true));
    for (const k of ['bake', 'misc', 'tint']) g.setAttribute('a' + k[0].toUpperCase() + k.slice(1), new THREE.BufferAttribute(A(k), 4, true));
    g.setIndex(new THREE.BufferAttribute(A('idx'), 1));
    g.computeBoundingSphere();
    g.userData.uvBox = m.uvBox;
    return g;
  }
  function shadeOf(name) {
    const m = L.head.header.maps[name], data = new Uint8Array(L.buf, L.head.base + m.a[0], m.a[1]);
    L.maps[name] = { w: m.w, h: m.h, box: m.box, data };
    L.tex[name] = dataTex(data, m.w, m.h, false);
  }
  // a slice of rows of a job (rows done so far in o.j), until ms is spent; true when the last row is done
  const rows = (o, n, fn, ms) => { const t0 = performance.now(); o.j = o.j || 0; while (o.j < n && performance.now() - t0 < ms) fn(o.j++); return o.j >= n; };
  const NR = {}, PO = {}, PS = {}, TW = {};
  const JOBS = [
    // the file, fetched while the steps go on (each step only asks whether it has come)
    () => {
      if (!L.fetching) {
        L.fetching = true;
        fetch(pkgUrl('data/scene.bin')).then(r => { if (!r.ok) throw new Error('scene.bin: ' + r.status); return r.arrayBuffer(); })
          .then(b => { L.buf = b; }, e => { L.err = e; console.warn('picnic: no scene', e); });
      }
      return !!(L.buf || L.err);
    },
    () => { makeU(); return true; },
    () => { const r = K.rng(1931); for (let i = 0; i < TAB.length; i++) TAB[i] = r(); return true; },   // (the noise's table)
    () => { if (L.buf) { L.head = parse(L.buf); for (const k of ['skin', 'hair', 'cloth']) geoOf(k); } return true; },
    () => {
      if (L.buf) {
        for (const k of ['blanket', 'gloss', 'craft']) geoOf(k);
        shadeOf('ground'); shadeOf('blanket');
        const G = L.maps.ground, B = L.maps.blanket;
        L.U.uShadeG.value = L.tex.ground; L.U.uShadeGBox.value.set(G.box[0], G.box[1], 1 / G.box[2], 1 / G.box[3]);
        L.U.uShadeB.value = L.tex.blanket; L.U.uShadeBBox.value.set(0, 0, 1 / B.box[2], 1 / B.box[3]);   // (the blanket's map is read by its rest uv)
      }
      return true;
    },
    ms => rows(NR, NZ, noiseRow, ms) && (L.U.uNoise.value = L.tex.noise = dataTex(nzData, NZ, NZ, true), true),
    ms => rows(PO, 256, pore.row, ms),
    ms => rows(PS, 256, pore.slope, ms) && (L.tex.pore = dataTex(pore.out, 256, 256, true), true),
    // (the twill with some anisotropy: the blanket's far edge is seen at a grazing angle; three keeps it to the device's
    // most, and ignores it where there is none)
    ms => rows(TW, 3 * 128 * 2, i => { const t = [linen, twill, knit][Math.floor(i / 256)], j = i % 256; if (j < 128) t.row(j); else t.slope(j - 128); }, ms) &&
      (L.tex.linen = dataTex(linen.out, 128, 128, true), L.tex.twill = dataTex(twill.out, 128, 128, true), L.tex.knit = dataTex(knit.out, 128, 128, true), L.tex.twill.anisotropy = 4, true),
  ];
  // the load's prep: one job (or a slice of one) a call, true when all are done; more jobs (a set's own) after these. Each
  // call at most about 15 ms on a laptop (the load's rule: each step under about 60 ms in a headset, three or four times
  // slower; test-picnic.mjs C holds it): the long jobs in slices of 10 ms, the meadow's in shares (MEADOW_JOBS)
  function prep(ms, more) {
    const all = more ? JOBS.concat(more) : JOBS;
    if (L.job >= all.length) return true;
    const t0 = performance.now(), done = all[L.job](Math.min(ms || 10, 10));
    L.jobMs.push([L.job, Math.round(performance.now() - t0)]);   // (each call's time, for the test and the bench's notes)
    if (done) L.job++;
    return L.job >= all.length;
  }

  // ---- materials
  // a ShaderMaterial with the chunks pasted in, the shared uniforms merged (by reference) and the set's fade: solid at full
  // fade (K.solid: see-through only while the set fades), every program kept for the warm steps and the test
  function plMat(set, name, o) {
    const m = new THREE.ShaderMaterial({
      uniforms: Object.assign({}, L.U, { uA: set.uA }, o.uniforms || {}),
      defines: o.defines || {},
      vertexShader: VS + o.vs,
      fragmentShader: FS + o.fs,
      side: o.side || THREE.FrontSide,
    });
    m.name = 'picnic.' + name;
    K.solid(m);
    set.mats.push(m); L.mats.push(m);
    if (L.groups.indexOf(set.group) < 0) L.groups.push(set.group);   // (the sets the size test scales)
    return m;
  }
  // a hero mesh from scene.bin with its program (an empty one when the file could not be had)
  function hero(set, name, o, order) {
    const g = L.geo[name] || new THREE.BufferGeometry(), ub = g.userData.uvBox || [0, 0, 1, 1];
    const mat = plMat(set, name, Object.assign({}, o, { vs: HERO_VS, fs: HERO_IN + o.fs, uniforms: Object.assign({ uUvBox: { value: new THREE.Vector4(ub[0], ub[1], ub[2], ub[3]) } }, o.uniforms || {}) }));
    const mesh = new THREE.Mesh(g, mat);
    mesh.name = name; mesh.renderOrder = order;
    if (!L.geo[name]) mesh.visible = false;
    set.group.add(mesh);
    return mesh;
  }
  // the ground map read on the CPU (the grass's tufts): [sun, ao, pressure] at (x, z), each 0..1; beyond it the trees' sun
  function groundAt(x, z) {
    const G = L.maps.ground;
    if (!G) return [D.sunVisTrees(x, 0.02, z), 1, 1];
    const i = Math.floor((x - G.box[0]) / G.box[2] * G.w), j = Math.floor((z - G.box[1]) / G.box[3] * G.h);
    if (i < 0 || j < 0 || i >= G.w || j >= G.h) return [D.sunVisTrees(x, 0.02, z), 1, 1];
    const k = 4 * (j * G.w + i);
    return [G.data[k] / 255, G.data[k + 1] / 255, G.data[k + 2] / 255];
  }
  // breathing: in for 40 % of 4.6 s, out for the rest, eased (a function of t alone)
  const B = D.MOTION.breath, ease = x => x * x * (3 - 2 * x);
  const breath = t => { const f = ((t / B.T) % 1 + 1) % 1; return f < B.inn ? ease(f / B.inn) : 1 - ease((f - B.inn) / (1 - B.inn)); };
  // each frame (once, whichever set asks first): the time, the breath, the switches, the camera's frame
  function tick(t) {
    if (!L.U) return L.sw;
    const now = performance.now();
    L.U.uTime.value = t; L.U.uBreath.value = breath(t);
    if (now - L.last < 2) return L.sw;
    L.last = now;
    const lk = plSwitch('look'), plain = lk === 'plain' || lk === 0 || lk === '0';
    const on = k => (plain ? 0 : +plSwitch(k) ? 1 : 0);
    L.U.uSw.value.set(on('glint'), on('tone'), on('ao'), on('sss'));
    const g = Math.max(0, Math.min(2, +plSwitch('grass') || 0)), far = +plSwitch('far') ? 1 : 0;
    L.U.uSw2.value.set(on('detail'), g, far, 0);
    L.sw.grass = g; L.sw.far = far; L.sw.plain = plain; L.sw.order = +plSwitch('order') ? 1 : 0;
    const gl = Math.round(+plSwitch('glass') || 0), sz = +plSwitch('size');
    L.sw.glass = Math.max(0, Math.min(3, gl)); L.sw.size = sz > 0 && sz < 1 ? Math.max(0.05, sz) : 1;
    // (arm: a bench job has set picnic.glass, to any value: the glass made and sent to the card hidden, sets/glass.js)
    L.sw.arm = !!(HOST.bench && HOST.bench.ab && HOST.bench.ab(NAME.glass, -1) !== -1);
    if (typeof GL !== 'undefined' && GL.world) {
      GL.world.updateWorldMatrix(true, false);
      if (L.sw.size !== 1 || L.Ms) sizeTo(L.sw.size);
      if (L.Ms) L.U.uWorldInv.value.copy(GL.world.matrixWorld).multiply(L.Ms).invert();
      else L.U.uWorldInv.value.copy(GL.world.matrixWorld).invert();
    }
    return L.sw;
  }
  // the size test (picnic.size k under 1): every set's group scaled by k about Q, 1.2 m ahead of the seat's eyes and 0.7 m
  // below them (in a headset the eyes' height the placement's, -GL.world.position.y; on the page 1.6 m), so the person lies
  // 0.2 m long at 0.1, 0.6 m at 0.35; GL.world and GL.rig never moved (the placement and the grip stay the shell's and the
  // panel's). The shaders' camera is then the camera in the groups' frame (uWorldInv with the scale). At 1 the groups are
  // put back exactly (scale 1, at the origin) and nothing more is done. The near trees that would come within the free
  // head's 0.35 m of the seat's head at k are left out by the meadow (sets/meadow.js)
  function sizeTo(k) {
    const eye = typeof XR !== 'undefined' && XR.on && GL.world.position.y < -0.5 ? -GL.world.position.y : 1.6;
    if (k === 1) {
      for (const g of L.groups) { g.scale.set(1, 1, 1); g.position.set(0, 0, 0); g.updateMatrixWorld(true); }
      L.Ms = null; L.sw.eye = eye; return;
    }
    const M = L.Ms || (L.Ms = new THREE.Matrix4());
    if (L.sw.eye === eye && M.elements[0] === k) return;
    const qy = (eye - 0.7) * (1 - k), qz = -1.2 * (1 - k);   // (Q = (0, eye - 0.7, -1.2) kept where it is)
    M.makeScale(k, k, k).setPosition(0, qy, qz);
    for (const g of L.groups) { g.scale.set(k, k, k); g.position.set(0, qy, qz); g.updateMatrixWorld(true); }
    L.sw.eye = eye;
  }
  return Object.assign(L, { VS, FS, HERO_VS, HERO_IN, prep, plMat, hero, groundAt, tick, breath, dataTex, parse, geoFrom });
})();
if (typeof module !== 'undefined') module.exports = PLOOK;
