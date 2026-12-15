// Hidden balls (plan row HB, 9 December 2026; src/README.md, "Hidden balls"): the cuts tools/engine/hidden.mjs counted
// headless, drawn live for the owner to judge in a headset. Three crowds, built as tools/engine/hidden.html builds them
// (the same balls, sizes and colours): the protein crowds bed at 100,000 and at a million balls (CROWDS.build, seed
// 11 + n + 7, its tile packed first) and Back into the cell's cube (CROWD.pack, every ball with its true depth, at most
// 256 pixels), each scaled into the lab's cube of side 1.2. Drawn as the crowds bed draws them before any cut: its balls
// sorted into cells, the cells nearest the eye first, a cell's balls with their true depth where its mean ball is at least
// 4 pixels across (hidden.html's planCrowds, with no thinning and no near meshes: README), flat at their front further
// away; Back into the cell's every ball with its true depth. The cuts, each switched live:
//   a   the outside set: the balls some parallel view from outside sees (96 directions, an id picture of 1,024 x 1,024
//       each, found on the graphics card, one direction a frame), every other ball left out by the vertex shader
//   b1  near balls flat at their front too (no depth of their own: early depth rejection works)
//   b2  near balls as spheres of 80 triangles (copied by the graphics card; at most 65,536, the nearest)
//   c   culling on the graphics card alone, each frame and each eye: every ball's disc drawn first, shrunk by half a texel,
//       into a depth target of its own (its middle's depth: never in front of what the picture shows), a pyramid of the
//       deepest of four made of it by shader passes, and the vertex shader leaving out each ball whose nearest depth lies
//       behind the deepest value under its square; nothing is read back
//   a+b1  a and b1 at once (9 December 2026): only the outside set drawn, every ball of it flat at its front (LAB.HB's
//       BITS say which parts a cut takes; show() reads them)
// Blink shows before and the cut by turns, twice a second; the live line gives the last second's frames (median, worst,
// missed at the refresh rate), the graphics card's time where it has a timer, and how many balls were drawn (counted on
// the card into a small target and read back without waiting, at most once a second and only after a change); "Measure
// every cut here" takes each cut for 4 s where you stand, a row each, each row a log line; the verdicts and the choice go
// into this scene's part of the shared state, the table and the choice into the log a note carries.
// Everything is built a slice at a time on show (the crowds' own build, the cell order, the sending to the card a piece a
// frame, the outside set a direction a frame), nothing while hidden; nothing is made a frame (kept arrays, indexed loops).
const HB_LAB = (() => {
  const CH = 131072, CAP = 65536, NEAR_PX = 4, LMAX = 12, FAR = 1e6, ID = 1024, SW = 2048, DIRS = 96;
  // a crowd's balls, a slice at a time: J.step(ms) true once done; J.out { N, P (x, y, z, r), C (r, g, b, ambient
  // occlusion; bytes), NC, start, count, cen, rad, rMean, maxR, maxPt (0: the chip's), shrink, ao, allTrue }; J.f how far
  function job(key, K) {
    const J = { key, out: null, f: 0 };
    if (key !== 'cell') {
      const n = key === 'c1m' ? 1000000 : 100000;
      let it = null, y = 0;
      J.step = ms => {
        const t0 = performance.now();
        if (!CROWDS.T.done) { CROWDS.pack(ms); J.f = 0.3 * Math.min(1, CROWDS.T.ki / CROWDS.KINDS.length); return false; }
        // (each kind's shadow share feeds only the crowds story's cell culling, never a ball: set to 1 here, its 160 slow
        // slices skipped; the balls are the same)
        if (!it) { while (CROWDS.SHADOW.length < CROWDS.KINDS.length) CROWDS.SHADOW.push(1); it = CROWDS.build({ rng: K.rng, clamp: K.clamp }, n, 1, 11 + n + 7, 0); }
        for (;;) {
          const r = it.next();
          if (r.done) {
            const R = r.value;
            J.out = { N: R.n, P: R.P, C: R.C, NC: R.NC, start: R.start, count: R.count, cen: R.cen, rad: R.rad, rMean: R.rMean, maxR: R.maxR, maxPt: 0, shrink: true, ao: 1, allTrue: false };
            J.f = 1;
            return true;
          }
          J.f = 0.3 + 0.7 * Math.min(0.99, ++y / (n * 0.008));
          if (performance.now() - t0 > ms) return false;
        }
      };
      return J;
    }
    // Back into the cell's cube (hidden.html's loadPpicell): CROWD.pack, each ball jiggled to time 0, its kind's colour, no
    // ambient occlusion, scaled from the cube's half (CROWD.HALF) to the lab's (0.6) and sorted into 4 x 4 x 4 cells
    const G = 4, NC = G * G * G, HD = CROWDS.D / 2, h = CROWDS.D / G;
    let ph = 0, i = 0, N = 0, P0 = null, C0 = null, cof = null, fill = null;
    const o = { N: 0, P: null, C: null, NC, start: new Uint32Array(NC + 1), count: new Uint32Array(NC), cen: new Float32Array(3 * NC), rad: new Float32Array(NC), rMean: new Float32Array(NC), maxR: 0, maxPt: 256, shrink: false, ao: 0, allTrue: true };
    const ix = v => Math.max(0, Math.min(G - 1, Math.floor((v + HD) / h)));
    const lo = new Float32Array(3 * NC).fill(Infinity), hi = new Float32Array(3 * NC).fill(-Infinity), rs = new Float64Array(NC);
    J.step = ms => {
      const t0 = performance.now();
      if (ph === 0) { if (!CROWD.pack(ms)) { J.f = 0.5 * Math.min(1, CROWD.P.ki / CROWD.KINDS.length); return false; } ph = 1; N = CROWD.P.balls.length; P0 = new Float32Array(4 * N); C0 = new Uint8Array(4 * N); cof = new Uint8Array(N); }
      const S = HD / CROWD.HALF, B = CROWD.P.balls, M = CROWD.P.mols, J0 = CROWD.JIG;
      while (ph === 1 && i < N) {
        const b = B[i], m = M[b[4]], k = CROWD.KINDS[m.k], p = m.ph;
        const x = (b[0] + J0 * Math.sin(p)) * S, yy = (b[1] + J0 * Math.sin(p * 2.1)) * S, z = (b[2] + J0 * Math.sin(p * 0.7)) * S;
        P0[4 * i] = x; P0[4 * i + 1] = yy; P0[4 * i + 2] = z; P0[4 * i + 3] = b[3] * S;
        C0[4 * i] = k.c[0] * 255; C0[4 * i + 1] = k.c[1] * 255; C0[4 * i + 2] = k.c[2] * 255; C0[4 * i + 3] = 0;
        const c = cof[i] = ix(x) + G * (ix(yy) + G * ix(z));
        o.count[c]++;
        if ((++i & 2047) === 0 && performance.now() - t0 > ms) { J.f = 0.5 + 0.25 * i / N; return false; }
      }
      if (ph === 1) {
        ph = 2; i = 0; o.N = N; o.P = new Float32Array(4 * N); o.C = new Uint8Array(4 * N);
        for (let c = 0; c < NC; c++) o.start[c + 1] = o.start[c] + o.count[c];
        fill = o.start.slice(0, NC);
      }
      while (i < N) {
        const c = cof[i], j = fill[c]++;
        for (let q = 0; q < 4; q++) { o.P[4 * j + q] = P0[4 * i + q]; o.C[4 * j + q] = C0[4 * i + q]; }
        for (let q = 0; q < 3; q++) { const v = P0[4 * i + q]; if (v < lo[3 * c + q]) lo[3 * c + q] = v; if (v > hi[3 * c + q]) hi[3 * c + q] = v; }
        const r = P0[4 * i + 3]; rs[c] += r; if (r > o.maxR) o.maxR = r;
        if ((++i & 2047) === 0 && performance.now() - t0 > ms) { J.f = 0.75 + 0.25 * i / N; return false; }
      }
      for (let c = 0; c < NC; c++) {
        if (!o.count[c]) continue;
        for (let q = 0; q < 3; q++) o.cen[3 * c + q] = (lo[3 * c + q] + hi[3 * c + q]) / 2;
        o.rad[c] = Math.hypot(hi[3 * c] - lo[3 * c], hi[3 * c + 1] - lo[3 * c + 1], hi[3 * c + 2] - lo[3 * c + 2]) / 2; o.rMean[c] = rs[c] / o.count[c];
      }
      P0 = C0 = cof = null;
      J.out = o; J.f = 1;
      return true;
    };
    return J;
  }
  // ---- the parallel views of cut a (hidden.html's trainOutside): direction k of DIRS, the eye 4 half-widths out, the
  // box's half-width hw round the cube (its half 0.6, its corners and a margin)
  const HW = 0.6 * Math.sqrt(3) * 1.05 + 0.02 * 0.6;
  function dirOf(k, out) { const y = 1 - 2 * (k + 0.5) / DIRS, r = Math.sqrt(1 - y * y), a = k * 2.399963229728653; out[0] = r * Math.cos(a); out[1] = y; out[2] = r * Math.sin(a); return out; }
  // a view matrix looking from e at the origin, into a kept Matrix4 (hidden.html's lookAt), and the parallel projection
  function lookAt(m, e) {
    let zx = e[0], zy = e[1], zz = e[2]; const zl = Math.hypot(zx, zy, zz) || 1; zx /= zl; zy /= zl; zz /= zl;
    let ux = 0, uy = 1, uz = 0;
    if (Math.abs(zy) > 0.999) { uy = 0; uz = 1; }
    let xx = uy * zz - uz * zy, xy = uz * zx - ux * zz, xz = ux * zy - uy * zx; const xl = Math.hypot(xx, xy, xz); xx /= xl; xy /= xl; xz /= xl;
    const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx, E = m.elements;
    E[0] = xx; E[1] = yx; E[2] = zx; E[3] = 0; E[4] = xy; E[5] = yy; E[6] = zy; E[7] = 0; E[8] = xz; E[9] = yz; E[10] = zz; E[11] = 0;
    E[12] = -(xx * e[0] + xy * e[1] + xz * e[2]); E[13] = -(yx * e[0] + yy * e[1] + yz * e[2]); E[14] = -(zx * e[0] + zy * e[1] + zz * e[2]); E[15] = 1;
    return m;
  }
  function ortho(m, hw, n, f) { const E = m.elements; E.fill(0); E[0] = 1 / hw; E[5] = 1 / hw; E[10] = -2 / (f - n); E[14] = -(f + n) / (f - n); E[15] = 1; return m; }
  // ---- the shaders. A ball as the crowds draw it: one point as big as the ball, its round face shaded (hidden.html's
  // shade) and, with its true depth, its depth written where the sphere's surface is; flat (HB_FLAT): the point at the
  // ball's front, no depth of its own. hbOut: a ball left out by the cut on show (uCut 1: not in the outside set; 2: behind
  // the deepest value of the pyramid under its square: hidden.html's deepest, the level where that square is at most two
// texels wide and every texel it touches there, at most 3 x 3)
  const SHADE = `
vec3 shade(vec3 c, vec3 n) {
  vec3 L = normalize(vec3(-0.45, 0.6, 0.66));
  float diff = max(dot(n, L), 0.0), spec = pow(max(dot(reflect(-L, n), vec3(0.0, 0.0, 1.0)), 0.0), 28.0), rim = pow(1.0 - n.z, 2.0);
  return c * (0.42 + 0.62 * diff) * (0.78 + 0.22 * n.z) + 0.22 * spec + 0.18 * rim * c;
}`;
  const VHEAD = `
attribute float aR; attribute vec4 aC;
uniform float uHalf, uMaxPt, uShrink, uAo, uCut, uBase, uSub;
uniform highp sampler2D uSeen, uPA, uPB;
uniform vec4 uLv[${LMAX}]; uniform vec3 uPy;
// the deepest of the texels [a, b] of a level (at most 3 x 3: a square at most two texels wide; the ones past b repeat b)
float hbMax(highp sampler2D t, ivec2 og, ivec2 a, ivec2 b) {
  float m = 0.0;
  for (int y = 0; y < 3; y++) for (int x = 0; x < 3; x++) m = max(m, texelFetch(t, og + min(a + ivec2(x, y), b), 0).r);
  return m;
}
bool hbOut(int id, float zn, vec4 clip, float size, mat4 Pm) {
  if (uCut > 0.5 && uCut < 1.5) return texelFetch(uSeen, ivec2(id & 2047, id >> 11), 0).r < 0.5;
  if (uCut < 1.5) return false;
  float nz = Pm[3][2] / (Pm[2][2] - 1.0);
  if (zn <= nz || clip.w <= 1e-6) return false;
  vec2 p = (clip.xy / clip.w * 0.5 + 0.5) * uPy.xy;
  float h = (0.5 * size + 1.0) / uSub;
  vec2 lo = clamp(p - h, vec2(0.0), uPy.xy - 0.001), hi = clamp(p + h, vec2(0.0), uPy.xy - 0.001);
  int L = max(0, int(ceil(log2(max(max(hi.x - lo.x, hi.y - lo.y), 1.0) * 0.5))));
  if (L >= int(uPy.z + 0.5)) return false;
  float s = exp2(float(L));
  vec4 o = uLv[L];
  ivec2 og = ivec2(o.xy), mx = ivec2(o.zw) - 1, a = min(ivec2(lo / s), mx), b = min(ivec2(hi / s), mx);
  return zn > ((L & 1) == 0 ? hbMax(uPA, og, a, b) : hbMax(uPB, og, a, b)) * 1.0001;
}`;
  const BALL_V = VHEAD + `
varying vec3 vC, vP; varying float vR;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  float r = aR * length(modelViewMatrix[0].xyz), zn = -mv.z - r;
#ifdef HB_FLAT
  mv.z += r;
#endif
  vec4 clip = projectionMatrix * mv;
  float want = 2.0 * r * projectionMatrix[1][1] * uHalf / max(-mv.z, 1e-4), size = clamp(want, 1.0, uMaxPt);
  if (aR <= 0.0 || hbOut(int(uBase) + gl_VertexID, zn, clip, size, projectionMatrix)) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); gl_PointSize = 1.0; return; }
  gl_Position = clip; gl_PointSize = size;
  vR = uShrink > 0.5 ? r * min(1.0, size / max(want, 1e-6)) : r;
  vC = aC.rgb * mix(1.0, 1.0 - 0.6 * aC.a, uAo); vP = mv.xyz;
}`;
  const BALL_F = `
uniform float uA; uniform mat4 projectionMatrix;
varying vec3 vC, vP; varying float vR;
${SHADE}
void main() {
  vec2 c = gl_PointCoord * 2.0 - 1.0; c.y = -c.y;
  float d2 = dot(c, c);
  if (d2 > 1.0 || uA < 0.004) discard;
  vec3 n = vec3(c, sqrt(1.0 - d2));
#ifndef HB_FLAT
  vec4 q = projectionMatrix * vec4(vP + n * vR, 1.0);
  gl_FragDepthEXT = clamp(q.z / q.w * 0.5 + 0.5, 0.0, 1.0);
#endif
  gl_FragColor = vec4(shade(vC, n), uA);
}`;
  // b2's spheres: an icosphere of 80 triangles a ball (LAB.ico(1): 42 vertices), each copy's middle and radius (aB) and
  // colour (aCol) per instance
  const MESH_V = `
attribute vec4 aB; attribute vec4 aCol;
uniform float uAo;
varying vec3 vC, vN;
void main() {
  vN = normalize(mat3(modelViewMatrix) * position);
  vC = aCol.rgb * mix(1.0, 1.0 - 0.6 * aCol.a, uAo);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(aB.xyz + position * aB.w, 1.0);
}`;
  const MESH_F = `uniform float uA; varying vec3 vC, vN; ${SHADE}
void main() { if (uA < 0.004) discard; gl_FragColor = vec4(shade(vC, normalize(vN)), uA); }`;
  // c's first pass, an eye's: every ball's disc at its middle's depth (the view's distance, into a float target), its
  // radius in the pyramid's texels less half a texel's diagonal, so a texel counts as covered only where the whole of it
  // is; too small, none
  const PRE_V = `
attribute float aR;
uniform mat4 uMV, uP; uniform float uHalf, uMaxPt, uSub;
varying float vZ;
void main() {
  vec4 mv = uMV * vec4(position, 1.0);
  float r = aR * length(uMV[0].xyz), want = 2.0 * r * uP[1][1] * uHalf / max(-mv.z, 1e-4), size = clamp(want, 1.0, uMaxPt);
  float R = 0.5 * size / uSub - 0.7072;
  vZ = -mv.z;
  gl_Position = R < 0.5 || mv.z > -1e-4 || aR <= 0.0 ? vec4(2.0, 2.0, 2.0, 1.0) : uP * mv;
  gl_PointSize = 2.0 * max(R, 0.5);
}`;
  const PRE_F = `varying float vZ; void main() { vec2 c = gl_PointCoord * 2.0 - 1.0; if (dot(c, c) > 1.0) discard; gl_FragColor = vec4(vZ, 0.0, 0.0, 1.0); }`;
  // a level of the pyramid: each texel the deepest of the four under it one level down (the other atlas: no feedback)
  const TRI_V = `uniform float uZ; void main() { gl_Position = vec4(position.xy, uZ, 1.0); }`;
  const LVL_F = `
uniform highp sampler2D uSrc; uniform vec4 uFrom; uniform vec2 uTo;
void main() {
  ivec2 d = ivec2(gl_FragCoord.xy) - ivec2(uTo), og = ivec2(uFrom.xy), mx = ivec2(uFrom.zw) - 1;
  ivec2 s0 = min(d * 2, mx), s1 = min(d * 2 + 1, mx);
  float m = max(max(texelFetch(uSrc, og + s0, 0).r, texelFetch(uSrc, og + ivec2(s1.x, s0.y), 0).r), max(texelFetch(uSrc, og + ivec2(s0.x, s1.y), 0).r, texelFetch(uSrc, og + s1, 0).r));
  gl_FragColor = vec4(m, 0.0, 0.0, 1.0);
}`;
  const CLR_F = `uniform vec4 uClr; void main() { gl_FragColor = uClr; }`;
  // the count: each ball the eye draws (its middle in view, not left out by the cut) adds 1 / 255 to the pixel of its
  // number's low 16 bits in a target of 256 x 256 (a million balls: 16 at most a pixel)
  const CNT_V = VHEAD + `
uniform mat4 uMV, uP; uniform float uFlat;
void main() {
  vec4 mv = uMV * vec4(position, 1.0);
  float r = aR * length(uMV[0].xyz), zn = -mv.z - r;
  if (uFlat > 0.5) mv.z += r;
  vec4 clip = uP * mv;
  float want = 2.0 * r * uP[1][1] * uHalf / max(-mv.z, 1e-4), size = clamp(want, 1.0, uMaxPt);
  int id = int(uBase) + gl_VertexID;
  bool inView = clip.w > 0.0 && all(lessThanEqual(abs(clip.xyz), vec3(clip.w)));
  if (aR <= 0.0 || !inView || hbOut(id, zn, clip, size, uP)) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); gl_PointSize = 1.0; return; }
  gl_Position = vec4((vec2(float(id & 255), float((id >> 8) & 255)) + 0.5) / 128.0 - 1.0, 0.0, 1.0);
  gl_PointSize = 1.0;
}`;
  const CNT_F = `void main() { gl_FragColor = vec4(1.0 / 255.0, 0.0, 0.0, 1.0); }`;
  // cut a's id picture: every ball with its true depth, seen along parallel rays, its number + 1 as its colour
  const ID_V = `
attribute float aR;
uniform mat4 uV, uP; uniform float uHalf, uMaxPt, uShrink, uBase;
varying vec3 vP; varying float vR; flat varying highp int vId;
void main() {
  vec4 mv = uV * vec4(position, 1.0);
  float want = 2.0 * aR * uP[1][1] * uHalf, size = clamp(want, 1.0, uMaxPt);
  gl_Position = aR <= 0.0 ? vec4(2.0, 2.0, 2.0, 1.0) : uP * mv; gl_PointSize = size;
  vR = uShrink > 0.5 ? aR * min(1.0, size / max(want, 1e-6)) : aR;
  vP = mv.xyz; vId = int(uBase) + gl_VertexID + 1;
}`;
  const ID_F = `
uniform mat4 uP; varying vec3 vP; varying float vR; flat varying highp int vId;
void main() {
  vec2 c = gl_PointCoord * 2.0 - 1.0; c.y = -c.y;
  float d2 = dot(c, c);
  if (d2 > 1.0) discard;
  vec4 q = uP * vec4(vP + vec3(c, sqrt(1.0 - d2)) * vR, 1.0);
  gl_FragDepthEXT = clamp(q.z / q.w * 0.5 + 0.5, 0.0, 1.0);
  gl_FragColor = vec4(float(vId & 255), float((vId >> 8) & 255), float((vId >> 16) & 255), 255.0) / 255.0;
}`;
  // ... and each of its pixels marks its ball seen: one point a pixel, at the ball's texel of the seen texture (2,048 wide)
  const SC_V = `
uniform highp sampler2D uId; uniform float uRows;
void main() {
  vec4 c = texelFetch(uId, ivec2(gl_VertexID & ${ID - 1}, gl_VertexID >> ${Math.log2(ID)}), 0);
  int v = int(c.r * 255.0 + 0.5) + 256 * int(c.g * 255.0 + 0.5) + 65536 * int(c.b * 255.0 + 0.5);
  gl_PointSize = 1.0;
  if (v == 0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  int id = v - 1;
  gl_Position = vec4((vec2(float(id & ${SW - 1}), float(id >> ${Math.log2(SW)})) + 0.5) / vec2(${SW}.0, uRows) * 2.0 - 1.0, 0.0, 1.0);
}`;
  const PR_V = 'void main() { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); gl_PointSize = 1.0; }';
  const PR_F = 'void main() { gl_FragColor = vec4(0.0); }';
  return { CH, CAP, NEAR_PX, LMAX, FAR, ID, SW, DIRS, HW, job, dirOf, lookAt, ortho, BALL_V, BALL_F, MESH_V, MESH_F, PRE_V, PRE_F, TRI_V, LVL_F, CLR_F, CNT_V, CNT_F, ID_V, ID_F, SC_V, PR_V, PR_F };
})();

SETS.hidden = function (K) {
  const set = K.newSet('hidden'), H = HB_LAB, B = LAB.HB, CUTK = B.CUTS.map(c => c[0]);
  // the note while the outside set is still being found: every cut that takes a's part named (a and a+b1), each drawn
  // without that part until then (a+b1 as b1 alone)
  const A_WAIT = (n => n.length > 1 ? `Cuts ${n.slice(0, -1).join(', ')} and ${n[n.length - 1]} wait for the outside set: until it is found they draw without a's part.` : `Cut ${n[0]} waits for the outside set: until it is found it draws without a's part.`)(B.SHOWN.filter(([k]) => B.BITS[CUTK.indexOf(k)] & B.BIT.a).map(([, n]) => n.split(':')[0]));
  const NoD = { depthTest: false, depthWrite: false };
  const sm = (o, fade) => {
    const m = new THREE.ShaderMaterial(o);
    if (fade) {
      Object.defineProperty(m, 'transparent', { configurable: true, get: () => set.uA.value < 0.999, set() {} });
      Object.defineProperty(m, 'depthWrite', { configurable: true, get: () => set.uA.value >= 0.999, set() {} });
      set.mats.push(m);
    }
    return m;
  };
  // the drawn balls' uniforms: shared by both kinds of point and the count (the cut, the crowd's limits); per object and
  // eye in its onBeforeRender (its first ball's number, the eye's scale, the crowd's seen texture, the eye's pyramid)
  const HU = { cut: { value: 0 }, maxPt: { value: 64 }, shrink: { value: 1 }, ao: { value: 1 } };
  const LV0 = Array.from({ length: H.LMAX }, () => new THREE.Vector4());
  const ballU = () => ({ uA: set.uA, uHalf: { value: 400 }, uMaxPt: HU.maxPt, uShrink: HU.shrink, uAo: HU.ao, uCut: HU.cut, uBase: { value: 0 }, uSub: { value: 1 },
    uSeen: { value: null }, uPA: { value: null }, uPB: { value: null }, uLv: { value: LV0 }, uPy: { value: new THREE.Vector3(1, 1, 0) } });
  const MT = sm({ uniforms: ballU(), vertexShader: H.BALL_V, fragmentShader: H.BALL_F, extensions: { fragDepth: true } }, true);
  const MF = sm({ defines: { HB_FLAT: 1 }, uniforms: ballU(), vertexShader: H.BALL_V, fragmentShader: H.BALL_F }, true);
  const MM = sm({ uniforms: { uA: set.uA, uAo: HU.ao }, vertexShader: H.MESH_V, fragmentShader: H.MESH_F }, true);
  const MC = sm(Object.assign({ uniforms: Object.assign(ballU(), { uMV: { value: new THREE.Matrix4() }, uP: { value: new THREE.Matrix4() }, uFlat: { value: 0 } }), vertexShader: H.CNT_V, fragmentShader: H.CNT_F,
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendEquation: THREE.AddEquation }, NoD));
  const MPRE = [0, 1].map(() => sm({ uniforms: { uMV: { value: new THREE.Matrix4() }, uP: { value: new THREE.Matrix4() }, uHalf: { value: 400 }, uMaxPt: HU.maxPt, uSub: { value: 2 } }, vertexShader: H.PRE_V, fragmentShader: H.PRE_F, depthFunc: THREE.LessDepth }));
  const MID = sm({ uniforms: { uV: { value: new THREE.Matrix4() }, uP: { value: new THREE.Matrix4() }, uHalf: { value: H.ID / 2 }, uMaxPt: HU.maxPt, uShrink: HU.shrink, uBase: { value: 0 } }, vertexShader: H.ID_V, fragmentShader: H.ID_F, extensions: { fragDepth: true }, depthFunc: THREE.LessEqualDepth });
  const MSC = sm(Object.assign({ uniforms: { uId: { value: null }, uRows: { value: 1 } }, vertexShader: H.SC_V, fragmentShader: 'void main() { gl_FragColor = vec4(1.0); }' }, NoD));
  const MPR = sm({ vertexShader: H.PR_V, fragmentShader: H.PR_F });
  const clr = (c, z) => sm(Object.assign({ uniforms: { uClr: { value: new THREE.Vector4(...c) }, uZ: { value: z } }, vertexShader: H.TRI_V, fragmentShader: H.CLR_F, side: THREE.DoubleSide },
    z > 0.5 ? { depthFunc: THREE.AlwaysDepth } : NoD));
  const TRI = new THREE.BufferGeometry();
  TRI.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const PSC = new THREE.Camera();   // (the passes' camera: their shaders take their own matrices)
  const ex = o => { o.frustumCulled = false; o.matrixAutoUpdate = false; return o; };
  const sceneOf = () => { const s = new THREE.Scene(); s.autoUpdate = false; return s; };
  // ---- state
  const ST = { on: false, fid: 0, key: '', ci: 0, cut: 0, shown: 0, blink: false, pyr: 0, gl2: false, fbf: false, maxPt: 64, xr: false, ordAt: -1e9, live: '', liveAt: -1e9, sig: '', note: '', err: '' };
  // A fault goes to the panel's Fault line and to the console naming drawlab, logged once while it stays the same
  // (the count can fail again each frame).
  const fault = (what, e) => { const m = what + ': ' + ((e && e.message) || e); if (m !== ST.err) console.error('drawlab: ' + m, e); ST.err = m; };
  const CR = {}, CRL = [];   // the crowds built (or building), by key, and as a list (indexed loops: no garbage a frame)
  const HK = { cams: null, ne: 1, E: [null, null], vw: [1, 1], vh: [1, 1], half: [400, 400], p11: 2, pos: [0, 0, 0], fwd: [0, 0, 1], prevB: null, prevA: null, hooked: false };
  const _e = new THREE.Vector3(), _v2 = new THREE.Vector2(), _d3 = [0, 0, 0];
  // an off-screen render of one of the passes' scenes, the headset's own eyes out of it, nothing cleared but by the
  // scene's own objects; the target the frame had given back after
  function offRender(scene, target) {
    const r = GL.renderer, xr = r.xr.enabled, ac = r.autoClear, was = r.getRenderTarget();
    r.xr.enabled = false; r.autoClear = false;
    try { r.setRenderTarget(target); r.render(scene, PSC); } finally { r.setRenderTarget(was); r.xr.enabled = xr; r.autoClear = ac; }
  }
  // an object of a pass that draws into its own target (and region of it) first
  const into = (rt, reg) => function (r) { if (reg) { rt.viewport.copy(reg); rt.scissor.copy(reg); rt.scissorTest = true; } r.setRenderTarget(rt); };

  // ---- the crowds on the card: a piece of CH balls a geometry (sent a piece a frame), its balls' order (their cells
  // nearest first, those with their true depth before the flat ones) an index of its own, three geometries over the same
  // buffers (the true range, the flat range, all) so each draw has its own range
  const PS = sceneOf(), TS = sceneOf(), PRS = sceneOf();
  const PYG = [new THREE.Group(), new THREE.Group()], CNTG = new THREE.Group();
  PS.add(PYG[0], PYG[1], CNTG);
  function obrMain(r, sc, cam) {
    const u = this.material.uniforms, e = HK.cams && cam === HK.cams[1] ? 1 : 0, C = this.userData.C, Y = PY[e];
    u.uBase.value = this.userData.base; u.uHalf.value = HK.half[e];
    u.uSeen.value = C.seen ? C.seen.texture : null;
    if (Y && Y.ok) { u.uPA.value = Y.A.texture; u.uPB.value = Y.B.texture; u.uLv.value = Y.lv; u.uPy.value = Y.py; u.uSub.value = Y.subT; }
    this.material.uniformsNeedUpdate = true;
  }
  function obrCount() {
    const u = this.material.uniforms, C = this.userData.C, Y = PY[0];
    u.uBase.value = this.userData.base; u.uFlat.value = this.userData.flat;
    u.uSeen.value = C.seen ? C.seen.texture : null;
    if (Y && Y.ok) { u.uPA.value = Y.A.texture; u.uPB.value = Y.B.texture; u.uLv.value = Y.lv; u.uPy.value = Y.py; u.uSub.value = Y.subT; }
    this.material.uniformsNeedUpdate = true;
  }
  function obrBase() { this.material.uniforms.uBase.value = this.userData.base; this.material.uniformsNeedUpdate = true; }
  function gpuOf(C) {
    const D = C.D, pcs = [];
    for (let a = 0; a < D.N; a += H.CH) {
      const b = Math.min(D.N, a + H.CH), n = b - a, ib = new THREE.InterleavedBuffer(D.P.subarray(4 * a, 4 * b), 4);
      const pos = new THREE.InterleavedBufferAttribute(ib, 3, 0), aR = new THREE.InterleavedBufferAttribute(ib, 1, 3), aC = new THREE.BufferAttribute(D.C.subarray(4 * a, 4 * b), 4, true);
      const ix = [new Uint32Array(n), new Uint32Array(n)], idx = new THREE.BufferAttribute(ix[0], 1);
      const geo = () => { const g = new THREE.BufferGeometry(); g.setAttribute('position', pos); g.setAttribute('aR', aR); g.setAttribute('aC', aC); g.setIndex(idx); return g; };
      const P = { a, n, ix, cur: 0, idx, gT: geo(), gF: geo(), gA: geo(), nT: 0, nM: 0 };
      P.gT.setDrawRange(0, 0); P.gF.setDrawRange(0, 0);
      const pt = (g, m, ud, obr, parent, ro) => { const o = ex(new THREE.Points(g, m)); o.userData = Object.assign({ C, base: a }, ud); if (obr) o.onBeforeRender = obr; o.renderOrder = ro || 0; o.visible = false; parent.add(o); return o; };
      P.t = LAB.lean(pt(P.gT, MT, {}, obrMain, set.group)); P.f = LAB.lean(pt(P.gF, MF, {}, obrMain, set.group));
      P.cT = pt(P.gT, MC, { flat: 0 }, obrCount, CNTG, 1001); P.cF = pt(P.gF, MC, { flat: 1 }, obrCount, CNTG, 1001);
      P.pre = [0, 1].map(e => pt(P.gA, MPRE[e], {}, null, PYG[e], 100 * e + 1));
      P.id = pt(P.gA, MID, {}, obrBase, TS, 1);
      P.t.name = 'hidden:true'; P.f.name = 'hidden:flat';
      pcs.push(P);
    }
    C.pieces = pcs;
    // b2's spheres: the nearest true balls copied (at most CAP), two copies of their arrays (one drawn, one filled)
    const src = LAB.ico(1), g = new THREE.InstancedBufferGeometry();
    g.setIndex(src.index); g.setAttribute('position', src.attributes.position);
    const MB = [new Float32Array(4 * H.CAP), new Float32Array(4 * H.CAP)], MCc = [new Uint8Array(4 * H.CAP), new Uint8Array(4 * H.CAP)];
    const ib = new THREE.InstancedInterleavedBuffer(MB[0], 4, 1), ac = new THREE.InstancedBufferAttribute(MCc[0], 4, true);
    g.setAttribute('aB', new THREE.InterleavedBufferAttribute(ib, 4, 0)); g.setAttribute('aCol', ac);
    g.instanceCount = 0;
    C.mesh = LAB.lean(ex(new THREE.Mesh(g, MM))); C.mesh.visible = false; C.mesh.name = 'hidden:mesh';
    set.group.add(C.mesh);
    Object.assign(C, { MB, MCc, mib: ib, mac: ac, mcur: 0, mN: 0 });
    // the cells' order: kept arrays (the order wanted, the order drawn), the comparator made once
    const NC = D.NC;
    C.or = { ord: new Int32Array(NC), tru: new Uint8Array(NC), d: new Float32Array(NC), kOrd: new Int32Array(NC).fill(-1), kTru: new Uint8Array(NC), first: true };
    C.byD = (x, y) => C.or.d[x] - C.or.d[y];
    C.rb = null;
    C.rbs = { ord: new Int32Array(NC), tru: new Uint8Array(NC), pass: 0, ci: 0, j: -1, w: new Int32Array(pcs.length), nT: new Int32Array(pcs.length), m: new Int32Array(pcs.length), taken: 0 };
    C.pq = pcs.map(p => p.gA).concat(g);   // (to send to the card, one a frame)
    C.dir = 0; C.trained = false; C.seen = null;
  }

  // ---- the cells' order, from the eye (in the set's frame): nearest first, a cell with its true depth where its mean ball
  // is at least NEAR_PX pixels across seen from its nearest point (hidden.html's planCrowds), else flat
  function classify(C) {
    const D = C.D, O = C.or, e = LAB.eye(_e), px0 = HK.p11 * HK.half[0];
    for (let c = 0; c < D.NC; c++) {
      O.ord[c] = c;
      if (!D.count[c]) { O.d[c] = Infinity; O.tru[c] = 0; continue; }
      const d = Math.hypot(D.cen[3 * c] - e.x, D.cen[3 * c + 1] - e.y, D.cen[3 * c + 2] - e.z);
      O.d[c] = d;
      O.tru[c] = D.allTrue || D.rMean[c] * px0 / Math.max(d - (D.rad[c] + D.maxR), 1e-3) >= H.NEAR_PX ? 1 : 0;
    }
    O.ord.sort(C.byD);
    let same = !O.first;
    for (let c = 0; same && c < D.NC; c++) if (O.ord[c] !== O.kOrd[c] || O.tru[c] !== O.kTru[c]) same = false;
    return !same;
  }
  function rebuildStart(C) {
    const R = C.rbs, O = C.or;
    R.ord.set(O.ord); R.tru.set(O.tru); R.pass = 0; R.ci = 0; R.j = -1; R.w.fill(0); R.nT.fill(0); R.m.fill(0); R.taken = 0;
    C.rb = R;
  }
  // a slice of the order written into each piece's spare index: the true cells in order, then the flat ones; the first
  // CAP true balls copied for b2's spheres as they go (so each piece's spheres are the first of its true range)
  function rebuildStep(C, ms) {
    const R = C.rb, D = C.D, pcs = C.pieces, t0 = performance.now(), MBs = C.MB[1 - C.mcur], MCs = C.MCc[1 - C.mcur];
    let work = 0;
    while (R.pass < 2) {
      if (R.ci >= D.NC) { if (R.pass === 0) R.nT.set(R.w); R.pass++; R.ci = 0; R.j = -1; continue; }
      const c = R.ord[R.ci];
      if (!D.count[c] || (R.tru[c] === 1) !== (R.pass === 0)) { R.ci++; continue; }
      if (R.j < 0) R.j = D.start[c];
      const end = D.start[c] + D.count[c];
      while (R.j < end) {
        const p = (R.j / H.CH) | 0, P = pcs[p], stop = Math.min(end, P.a + P.n), arr = P.ix[1 - P.cur];
        let w = R.w[p];
        for (let g = R.j; g < stop; g++) arr[w++] = g - P.a;
        if (R.pass === 0 && R.taken < H.CAP) {
          const k = Math.min(stop - R.j, H.CAP - R.taken);
          for (let q = 0; q < k; q++) { const s = 4 * (R.j + q), t = 4 * (R.taken + q); for (let z = 0; z < 4; z++) { MBs[t + z] = D.P[s + z]; MCs[t + z] = D.C[s + z]; } }
          R.m[p] += k; R.taken += k;
        }
        work += stop - R.j; R.w[p] = w; R.j = stop;
        if (work > 32768) { work = 0; if (performance.now() - t0 > ms) return false; }
      }
      R.ci++; R.j = -1;
    }
    // done: every piece's new index drawn from the next frame, its ranges with it; the spheres' arrays likewise
    for (let p = 0; p < pcs.length; p++) {
      const P = pcs[p];
      P.cur = 1 - P.cur; P.idx.array = P.ix[P.cur]; P.idx.needsUpdate = true; P.nT = R.nT[p]; P.nM = R.m[p];
    }
    C.mcur = 1 - C.mcur; C.mN = R.taken;
    C.mib.array = C.MB[C.mcur]; C.mib.clearUpdateRanges(); C.mib.addUpdateRange(0, 4 * C.mN); C.mib.needsUpdate = true;
    C.mac.array = C.MCc[C.mcur]; C.mac.clearUpdateRanges(); C.mac.addUpdateRange(0, 4 * C.mN); C.mac.needsUpdate = true;
    C.or.kOrd.set(R.ord); C.or.kTru.set(R.tru); C.or.first = false;
    C.rb = null;
    return true;
  }

  // ---- sent to the card, a piece a frame: drawn by no pixel into a target of 1 x 1 (as the crowds story does)
  let PRT = null, PRO = null, PRM = null;
  function prime(g) {
    if (!PRT) {
      PRT = new THREE.WebGLRenderTarget(1, 1);
      PRO = ex(new THREE.Points(TRI, MPR)); PRM = ex(new THREE.Mesh(TRI, MPR));
      PRS.add(PRO, PRM);
    }
    const o = g.isInstancedBufferGeometry ? PRM : PRO;
    PRO.visible = o === PRO; PRM.visible = o === PRM; o.geometry = g;
    offRender(PRS, PRT);
    o.geometry = TRI;
  }

  // ---- cut a's outside set, a direction a frame: the id picture, then a point for each of its pixels into the seen texture
  let IDRT = null, SCO = null, IDC = null;
  const _mv = new THREE.Matrix4();
  function trainStep(C) {
    if (!IDRT) {
      IDRT = new THREE.WebGLRenderTarget(H.ID, H.ID, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: true, stencilBuffer: false, generateMipmaps: false });
      IDC = ex(new THREE.Mesh(TRI, clr([0, 0, 0, 0], 0.99999))); IDC.renderOrder = 0;
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(new Uint8Array(H.ID * H.ID), 1));
      g.boundingSphere = new THREE.Sphere();   // (r187 reads a sphere for its sort, which a one-number position makes NaN; never culled)
      SCO = ex(new THREE.Points(g, MSC)); SCO.renderOrder = 2;
      TS.add(IDC, SCO);
    }
    if (!C.seen) C.seen = new THREE.WebGLRenderTarget(H.SW, Math.max(1, Math.ceil(C.D.N / H.SW)), { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false, stencilBuffer: false, generateMipmaps: false });
    H.dirOf(C.dir, _d3);
    const k = H.HW * 4;
    _d3[0] *= k; _d3[1] *= k; _d3[2] *= k;
    H.lookAt(MID.uniforms.uV.value, _d3); H.ortho(MID.uniforms.uP.value, H.HW, H.HW * 2, H.HW * 6);
    MSC.uniforms.uId.value = IDRT.texture; MSC.uniforms.uRows.value = C.seen.height;
    SCO.onBeforeRender = into(C.seen, null);
    for (let j = 0; j < CRL.length; j++) { const X2 = CRL[j]; if (X2.pieces) for (let p = 0; p < X2.pieces.length; p++) X2.pieces[p].id.visible = X2 === C; }
    offRender(TS, IDRT);
    if (++C.dir >= H.DIRS) C.trained = true;
  }

  // ---- cut c's pyramid, an eye's: two float atlases (even levels in A, beside its base; odd ones in B, one under
  // another), sized from the eye's drawn size over the pyramid's (half: a texel for 2 x 2 pixels); its levels' regions
  // (uLv: x, y, width, height), the objects that clear it, draw the first pass and make each level
  const PY = [null, null], SUBS = [2, 1, 4];
  function pyrOf(e, vw, vh, sub) {
    let Y = PY[e];
    if (Y && Y.vw === vw && Y.vh === vh && Y.sub === sub) return Y;
    if (!Y) {
      Y = PY[e] = { lv: Array.from({ length: H.LMAX }, () => new THREE.Vector4()), py: new THREE.Vector3(), A: null, B: null, ok: false, reg: [], lvo: [] };
      Y.clr = ex(new THREE.Mesh(TRI, clr([H.FAR, 0, 0, 1], 0.99999))); Y.clr.renderOrder = 100 * e; PYG[e].add(Y.clr);
      for (let L = 1; L < H.LMAX; L++) {
        const m = sm(Object.assign({ uniforms: { uSrc: { value: null }, uFrom: { value: new THREE.Vector4() }, uTo: { value: new THREE.Vector2() }, uZ: { value: 0 } }, vertexShader: H.TRI_V, fragmentShader: H.LVL_F, side: THREE.DoubleSide }, NoD));
        const o = ex(new THREE.Mesh(TRI, m)); o.renderOrder = 100 * e + 10 + L; PYG[e].add(o); Y.lvo[L] = o;
      }
    }
    if (Y.A) { Y.A.dispose(); Y.B.dispose(); }
    const W0 = Math.ceil(vw / sub), H0 = Math.ceil(vh / sub), sz = [[W0, H0]];
    while (sz.length < H.LMAX && (sz[sz.length - 1][0] > 1 || sz[sz.length - 1][1] > 1)) { const [w, h] = sz[sz.length - 1]; sz.push([Math.max(1, Math.ceil(w / 2)), Math.max(1, Math.ceil(h / 2))]); }
    let ay = 0, by = 0, aw = W0, bw = 1;
    for (let L = 0; L < sz.length; L++) {
      const [w, h] = sz[L];
      if (L === 0) Y.lv[0].set(0, 0, w, h);
      else if (L & 1) { Y.lv[L].set(0, by, w, h); by += h; bw = Math.max(bw, w); }
      else { Y.lv[L].set(W0, ay, w, h); ay += h; aw = Math.max(aw, W0 + w); }
    }
    for (let L = sz.length; L < H.LMAX; L++) Y.lv[L].set(0, 0, 1, 1);
    const opt = d => ({ format: THREE.RedFormat, type: THREE.FloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: d, stencilBuffer: false, generateMipmaps: false });
    Y.A = new THREE.WebGLRenderTarget(aw, Math.max(H0, ay), opt(true)); Y.B = new THREE.WebGLRenderTarget(bw, Math.max(1, by), opt(false));
    Y.py.set(W0, H0, sz.length);
    Y.subT = Math.min(vw / W0, vh / H0); Y.subP = Math.max(vw / W0, vh / H0);
    Y.clr.onBeforeRender = into(Y.A, Y.reg[0] = new THREE.Vector4().copy(Y.lv[0]));
    for (let L = 1; L < H.LMAX; L++) {
      const o = Y.lvo[L], u = o.material.uniforms, odd = L & 1;
      o.visible = L < sz.length;
      u.uSrc.value = (odd ? Y.A : Y.B).texture; u.uFrom.value.copy(Y.lv[L - 1]); u.uTo.value.set(Y.lv[L].x, Y.lv[L].y);
      o.onBeforeRender = into(odd ? Y.B : Y.A, Y.reg[L] = new THREE.Vector4().copy(Y.lv[L]));
    }
    Object.assign(Y, { vw, vh, sub, ok: true });
    return Y;
  }

  // ---- the count of balls drawn: a pass now and then (after a change, the eye still for 0.6 s, at most once a second;
  // never while measuring or while the bench holds the page), read back through a pixel buffer once the card says done
  const CNT = { rt: null, pbo: null, sync: null, arr: new Uint8Array(256 * 256 * 4), at: -1e9, val: -1, due: false, force: false, chg: 0, chgN: 0, syncKey: -1, syncMN: 0, fid: -1, got: -1e9, cut: -1 };
  let CNC = null;
  // (what the count follows besides the eye, as one number: the crowd, the cut picked, the pyramid; never what Blink shows
  // this half second, so that a count can settle while it blinks: it is then taken on the cut's own turns, countWatch)
  const countKey = () => ST.ci * 100 + ST.cut * 10 + ST.pyr;
  // ---- the graphics card's time for the scene's frame, where it has a timer (EXT_disjoint_timer_query_webgl2)
  const TQ = { ext: null, gl: null, pool: [], q: [], cur: null, made: 0, tried: false };
  function timerBegin(r) {
    if (!TQ.tried) { TQ.tried = true; try { TQ.gl = r.getContext(); TQ.ext = r.capabilities.isWebGL2 ? TQ.gl.getExtension('EXT_disjoint_timer_query_webgl2') : null; } catch (e) { TQ.ext = null; } }
    if (!TQ.ext || TQ.cur) return;
    let q = TQ.pool.pop();
    if (!q && TQ.made < 6) { q = TQ.gl.createQuery(); TQ.made++; }
    if (!q) return;
    TQ.gl.beginQuery(TQ.ext.TIME_ELAPSED_EXT, q); TQ.cur = q;
  }
  function timerEnd() {
    if (!TQ.cur) return;
    TQ.gl.endQuery(TQ.ext.TIME_ELAPSED_EXT);
    TQ.cur.hbAt = performance.now(); TQ.cur.hbFlag = CNT.fid === ST.fid ? 1 : 0;   // (when, and whether a count pass was in it)
    TQ.q.push(TQ.cur); TQ.cur = null;
  }
  function timerPoll() {
    const gl = TQ.gl;
    while (TQ.q.length) {
      const q = TQ.q[0];
      if (!gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE)) break;
      const dis = gl.getParameter(TQ.ext.GPU_DISJOINT_EXT), ns = gl.getQueryParameter(q, gl.QUERY_RESULT);
      TQ.q.shift(); TQ.pool.push(q);
      if (!dis && !q.hbFlag) gpuSample(ns / 1e6, q.hbAt);
    }
  }

  // ---- the frame's numbers: the last second's frames (each frame's dt, the frames after a count pass left out) and the
  // card's times; a measure's window of its own
  const FS = { ms: new Float32Array(512), at: new Float64Array(512), i: 0, scr: new Float32Array(1024), g: new Float32Array(256), gat: new Float64Array(256), gi: 0, gtmp: new Float32Array(256), gscr: new Float32Array(512), skip: 0,
    med: 0, worst: 0, missed: 0, hz: 0, gpu: -1, n: 0 };
  const MW = { on: false, phase: '', list: [], i: 0, t0: 0, w0: 0, t: null, rows: [], saved: null, crowd: '', view: '', ms: new Float32Array(2048), n: 0, g: new Float32Array(512), gn: 0, eye: [0, 0, 0], k0: 0 };
  function gpuSample(ms, at) {
    FS.g[FS.gi] = ms; FS.gat[FS.gi] = at; FS.gi = (FS.gi + 1) & 255;
    if (MW.on && MW.phase === 'win' && at >= MW.w0 && MW.gn < MW.g.length) MW.g[MW.gn++] = ms;
  }
  const hzOf = best => {
    const s = HOST.session, v = s && Number(s.frameRate);
    if (GL.renderer.xr.isPresenting && v > 0 && isFinite(v)) return v;
    const f = 1000 / Math.max(best, 1e-3), R = [60, 72, 90, 120, 144];
    let h = R[0]; for (const x of R) if (Math.abs(x - f) < Math.abs(h - f)) h = x;
    return h;
  };
  // median, worst, missed (each frame's whole refresh periods past the first) and the refresh rate, of n kept samples
  function sumUp(src, n, out) {
    const s = FS.scr;
    s.fill(Infinity);
    for (let i = 0; i < n && i < s.length; i++) s[i] = src[i];
    s.sort();
    const m = Math.min(n, s.length);
    out.n = m;
    if (!m) { out.med = out.worst = out.missed = 0; return out; }
    out.med = s[(m - 1) >> 1]; out.worst = s[m - 1];
    out.hz = hzOf(s[Math.floor(m * 0.05)]);
    let miss = 0; const T = 1000 / out.hz;
    for (let i = 0; i < m; i++) miss += Math.max(0, Math.round(s[i] / T) - 1);
    out.missed = miss;
    return out;
  }
  const medOf = (src, n, scr) => { scr.fill(Infinity); for (let i = 0; i < n && i < scr.length; i++) scr[i] = src[i]; scr.sort(); const m = Math.min(n, scr.length); return m ? scr[(m - 1) >> 1] : -1; };
  const LASTW = { ms: new Float32Array(512), n: 0 }, SUM = { med: 0, worst: 0, missed: 0, hz: 0, n: 0 };
  function statsTick(now) {
    let n = 0;
    for (let i = 0; i < 512; i++) if (FS.at[i] > 0 && now - FS.at[i] <= 1000) LASTW.ms[n++] = FS.ms[i];
    sumUp(LASTW.ms, n, SUM);
    FS.med = SUM.med; FS.worst = SUM.worst; FS.missed = SUM.missed; FS.hz = SUM.hz; FS.n = SUM.n;
    let gn = 0;
    for (let i = 0; i < 256; i++) if (FS.gat[i] > 0 && now - FS.gat[i] <= 1000) FS.gtmp[gn++] = FS.g[i];
    FS.gpu = gn ? medOf(FS.gtmp, gn, FS.gscr) : -1;
  }

  // ---- the frame hooks on the scene: before it draws, cut c's passes for each eye and the count (one render of the
  // passes' scene, each group into its own targets), the card's timer begun; after, the timer ended
  function before(r, scene, cam) {
    if (!set.group.visible || !ST.on) return;
    const arr = !!(cam.isArrayCamera && cam.cameras && cam.cameras.length >= 2), rt = r.getRenderTarget();
    HK.cams = arr ? cam.cameras : null; HK.ne = arr ? 2 : 1;
    for (let e = 0; e < HK.ne; e++) {
      const c = arr ? cam.cameras[e] : cam;
      if (arr) { HK.vw[e] = c.viewport.z; HK.vh[e] = c.viewport.w; } else if (rt) { HK.vw[e] = rt.width; HK.vh[e] = rt.height; } else { r.getDrawingBufferSize(_v2); HK.vw[e] = _v2.x; HK.vh[e] = _v2.y; }
      HK.half[e] = HK.vh[e] / 2; HK.E[e] = c;
    }
    const E0 = HK.E[0], me = E0.matrixWorld.elements;
    HK.p11 = E0.projectionMatrix.elements[5];
    HK.pos[0] = me[12]; HK.pos[1] = me[13]; HK.pos[2] = me[14]; HK.fwd[0] = -me[8]; HK.fwd[1] = -me[9]; HK.fwd[2] = -me[10];
    timerBegin(r);
    const C = CR[ST.key], live = C && C.st === 'ready';
    const doC = live && ST.shown === 4 && ST.fbf, doN = live && CNT.due && r.capabilities.isWebGL2;
    if (!doC && !doN) return;
    for (let e = 0; e < 2; e++) PYG[e].visible = doC && e < HK.ne;
    if (doC) {
      for (let e = 0; e < HK.ne; e++) {
        const Y = pyrOf(e, HK.vw[e], HK.vh[e], SUBS[ST.pyr] || 2), u = MPRE[e].uniforms, c = HK.E[e];
        u.uMV.value.multiplyMatrices(c.matrixWorldInverse, set.group.matrixWorld); u.uP.value.copy(c.projectionMatrix);
        u.uHalf.value = HK.half[e]; u.uSub.value = Y.subP;
      }
    }
    CNTG.visible = doN;
    if (doN) {
      if (!CNT.rt) {
        CNT.rt = new THREE.WebGLRenderTarget(256, 256, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false, stencilBuffer: false, generateMipmaps: false });
        CNC = ex(new THREE.Mesh(TRI, clr([0, 0, 0, 0], 0))); CNC.renderOrder = 1000; CNC.onBeforeRender = into(CNT.rt, null); CNTG.add(CNC);
      }
      const u = MC.uniforms;
      u.uMV.value.multiplyMatrices(E0.matrixWorldInverse, set.group.matrixWorld); u.uP.value.copy(E0.projectionMatrix); u.uHalf.value = HK.half[0];
    }
    offRender(PS, rt);
    if (doN) countRead(r);
  }
  function after() { timerEnd(); }
  function hook() {
    if (HK.hooked || !GL.scene) return;
    const S = GL.scene;
    HK.prevB = S.onBeforeRender; HK.prevA = S.onAfterRender;
    HK.b = function (r, s, c, t) { HK.prevB.call(this, r, s, c, t); before(r, s, c); };
    HK.a = function (r, s, c) { HK.prevA.call(this, r, s, c); after(); };
    S.onBeforeRender = HK.b; S.onAfterRender = HK.a;
    HK.hooked = true;
  }
  function countRead(r) {
    const gl = r.getContext();
    CNT.due = false; CNT.force = false; CNT.fid = ST.fid; CNT.at = performance.now(); CNT.cut = ST.shown;
    try {
      if (!CNT.pbo) { CNT.pbo = gl.createBuffer(); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, CNT.pbo); gl.bufferData(gl.PIXEL_PACK_BUFFER, CNT.arr.byteLength, gl.STREAM_READ); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null); }
      const was = r.getRenderTarget();
      r.setRenderTarget(CNT.rt);
      gl.bindBuffer(gl.PIXEL_PACK_BUFFER, CNT.pbo);
      gl.readPixels(0, 0, 256, 256, gl.RGBA, gl.UNSIGNED_BYTE, 0);
      gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
      r.setRenderTarget(was);
      if (CNT.sync) gl.deleteSync(CNT.sync);
      CNT.sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush();
      CNT.syncKey = CNT.chgN; CNT.syncMN = ST.shown === 3 ? CR[ST.key].mN : 0;
    } catch (e) { CNT.sync = null; fault('count', e); }
  }
  function countPoll() {
    if (!CNT.sync) return;
    const gl = GL.renderer.getContext();
    // (MDN's way, WebGL best practices: clientWaitSync with no wait, the fence deleted, then the buffer read, its shadow copy
    // the browser made as the fence passed: nothing waits)
    const w = gl.clientWaitSync(CNT.sync, 0, 0);
    if (w !== gl.ALREADY_SIGNALED && w !== gl.CONDITION_SATISFIED) return;
    gl.deleteSync(CNT.sync); CNT.sync = null;
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, CNT.pbo);
    gl.getBufferSubData(gl.PIXEL_PACK_BUFFER, 0, CNT.arr);
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
    let s = 0;
    for (let i = 0; i < CNT.arr.length; i += 4) s += CNT.arr[i];
    if (CNT.syncKey === CNT.chgN) { CNT.val = s + CNT.syncMN; CNT.got = performance.now(); }
  }
  // a change the count must follow (the crowd, the cut, the pyramid, the eye 2 cm or 3 degrees away): counted again 0.6 s
  // after the last one, at most once a second; with Blink on, only in a frame that shows the cut (so it counts the cut)
  const CE = { pos: [0, 0, 0], fwd: [0, 0, 1], key: -1 };
  function countWatch(now) {
    const k = countKey(), dp = Math.hypot(HK.pos[0] - CE.pos[0], HK.pos[1] - CE.pos[1], HK.pos[2] - CE.pos[2]);
    const df = HK.fwd[0] * CE.fwd[0] + HK.fwd[1] * CE.fwd[1] + HK.fwd[2] * CE.fwd[2];
    if (k !== CE.key || dp > 0.02 || df < 0.99863) {
      CE.key = k; for (let i = 0; i < 3; i++) { CE.pos[i] = HK.pos[i]; CE.fwd[i] = HK.fwd[i]; }
      CNT.chg = now; CNT.chgN++; CNT.val = -1;   // (a count still on its way from before is then not taken)
    }
    const hold = !!(HOST.bench && HOST.bench.hold && HOST.bench.hold());
    if (ST.shown === ST.cut && (CNT.force || (!MW.on && !hold && CNT.val < 0 && now - CNT.chg > 600 && now - CNT.at > 1000 && !CNT.sync))) CNT.due = true;
  }

  // ---- the measure: each cut for 4 s where you stand (1.5 s to settle first, and until nothing builds), its frames and
  // card times summed up and its balls counted after; a row each, each row a log line; the cut and blink put back after
  const quiet = () => { const C = CR[ST.key]; return !!C && C.st === 'ready' && !C.rb && !C.pq.length && C.trained; };
  function logRow(ev, o) {
    try { if (HOST.collab && HOST.collab.log) HOST.collab.log(ev, o); } catch (e) { /* none */ }
    try { if (HOST.notes && HOST.notes.runEvent) HOST.notes.runEvent(ev.replace(/[^a-z0-9]/g, ''), o); } catch (e) { /* none */ }
  }
  const r2 = v => Math.round(v * 100) / 100;
  function measureStart() {
    if (MW.on) { measureEnd('stopped'); return; }
    const ui = set.ui;
    if (!ui || !ST.on) return;
    MW.on = true; MW.rows.length = 0; MW.crowd = ui.get('crowd'); MW.view = ui.get('view'); MW.saved = [ui.get('cut'), ui.get('blink')];
    LAB.eye(_e); MW.eye[0] = r2(_e.x); MW.eye[1] = r2(_e.y); MW.eye[2] = r2(_e.z);
    MW.list = B.SHOWN.map(c => c[0]); MW.i = -1;   // (a+b1 beside a and b1)
    if (MW.saved[1] !== 'off') ui.set('blink', 'off');
    measureNext();
  }
  function measureNext() {
    MW.i++;
    if (MW.i >= MW.list.length) { measureEnd('done'); return; }
    set.ui.set('cut', MW.list[MW.i]);
    MW.phase = 'settle'; MW.t0 = performance.now();
    sigNow(); later();
  }
  function measureTick() {
    MW.t = null;
    if (!MW.on || LOAD.gone) return;   // (dispose clears it too: the set's own)
    const now = performance.now();
    if (MW.phase === 'settle') {
      if (now - MW.t0 > 20000) { rowOf(null); measureNext(); return; }
      if (now - MW.t0 >= 1500 && quiet() && (ST.shown !== 4 || PY[0])) { MW.phase = 'win'; MW.w0 = now; MW.n = 0; MW.gn = 0; MW.k0 = CNT.got; }
    } else if (MW.phase === 'win') {
      if (now - MW.w0 >= 4000) { MW.phase = 'count'; MW.t0 = now; CNT.force = true; CNT.val = -1; }
    } else if (MW.phase === 'count') {
      if ((CNT.val >= 0 && CNT.got > MW.k0) || now - MW.t0 > 2500) { rowOf(CNT.val >= 0 && CNT.got > MW.k0 ? CNT.val : null); measureNext(); return; }
    }
    later();
  }
  // (the measure's next look, a tenth of a second on: kept in MW.t, which the set's dispose clears)
  function later() { MW.t = setTimeout(measureTick, 100); }
  const W4 = { med: 0, worst: 0, missed: 0, hz: 0, n: 0 };
  function rowOf(drawn) {
    const cut = MW.list[MW.i];
    if (drawn === null && MW.phase === 'settle') { MW.rows.push({ cut, med: null, worst: null, missed: null, gpu: null, drawn: null, n: 0, hz: 0, why: 'not ready' }); logRow('drawlab hidden', { crowd: MW.crowd, view: MW.view, cut, ready: false }); return; }
    sumUp(MW.ms, MW.n, W4);
    const g = MW.gn ? medOf(MW.g, MW.gn, FS.gscr) : -1;
    const row = { cut, med: r2(W4.med), worst: r2(W4.worst), missed: W4.missed, gpu: g >= 0 ? r2(g) : null, drawn, n: W4.n, hz: W4.hz };
    MW.rows.push(row);
    logRow('drawlab hidden', { crowd: MW.crowd, view: MW.view, cut, med: row.med, worst: row.worst, missed: row.missed, hz: row.hz, frames: row.n, gpu: row.gpu, drawn, balls: CR[ST.key] && CR[ST.key].D ? CR[ST.key].D.N : null, x: MW.eye[0], y: MW.eye[1], z: MW.eye[2] });
  }
  function measureEnd(why) {
    if (MW.t) clearTimeout(MW.t);
    MW.t = null; MW.on = false; MW.phase = '';
    const ui = set.ui;
    if (ui && MW.saved) { ui.set('cut', MW.saved[0]); if (MW.saved[1] !== 'off') ui.set('blink', MW.saved[1]); }
    if (why === 'stopped') logRow('drawlab hidden', { crowd: MW.crowd, view: MW.view, stopped: true, rows: MW.rows.length });
    sigNow();
    if (set.onChange) set.onChange();
  }
  // ---- the choice: the cut on show with the verdicts, into this scene's controls (so the shared state carries them) and
  // a line with the table (logRow: the log a note carries, and an event of the run log while one records, as developer
  // mode does by itself: HOST.notes.runEvent); a note's own text cannot be written, so the panel asks for a spoken one (B
  // or Y held)
  const SENT = { at: 0, line: '' };
  function send() {
    const ui = set.ui;
    if (!ui) return;
    const cut = ui.get('cut'), v = {};
    for (const [k] of B.SHOWN.slice(1)) v[k] = ui.get('v_' + k);
    ui.set('pick', cut);
    const tab = MW.rows.map(r => `${r.cut} ${r.med === null ? '-' : r.med}/${r.worst === null ? '-' : r.worst} ms gpu ${r.gpu === null ? '-' : r.gpu} drawn ${r.drawn === null ? '-' : r.drawn}`).join('; ');
    logRow('drawlab hidden choice', Object.assign({ pick: cut, crowd: ui.get('crowd'), view: ui.get('view'), table: tab.slice(0, 200), tableCrowd: MW.crowd, tableView: MW.view }, v));
    SENT.at = performance.now();
    SENT.line = `Sent: ${B.CUTS.find(c => c[0] === cut)[1]}${B.SHOWN.slice(1).map(([k, n]) => `, ${n.split(':')[0]} ${v[k] === 'none' ? 'not judged' : (B.VERDICTS.find(x => x[0] === v[k]) || ['', v[k]])[1].toLowerCase()}`).join('')}. It is in this scene's shared state and the run log: hold B or Y and say your choice.`;
    sigNow();
    if (set.onChange) set.onChange();
  }
  // what the panes' signature must follow besides the controls: the actions' labels, the table, the note's line
  function sigNow() {
    ST.sig = [MW.on ? 'm' + MW.i : '', MW.rows.length, SENT.at, ST.note].join('|');
  }

  // ---- the frame
  // the cut on show by its parts (LAB.HB's BITS: a the outside set, the drawn balls' uCut 1; b1 every ball flat; b2 the
  // spheres; c the pyramid, uCut 2): a single cut takes only its own part, as before a+b1 came; a+b1 takes a's and b1's
  function show(C) {
    const cut = ST.shown, f = B.BITS[cut] || 0, pcs = C.pieces, a = f & B.BIT.a && C.trained ? 1 : 0, c = f & B.BIT.c && ST.fbf ? 2 : 0;
    const b1 = (f & B.BIT.b1) !== 0, b2 = (f & B.BIT.b2) !== 0;
    HU.cut.value = a || c;
    for (let p = 0; p < pcs.length; p++) {
      const P = pcs[p];
      P.t.visible = !b1; P.f.visible = true; P.cT.visible = !b1; P.cF.visible = true;
      P.gT.setDrawRange(b2 ? P.nM : 0, b2 ? P.nT - P.nM : P.nT);
      P.gF.setDrawRange(b1 ? 0 : P.nT, b1 ? P.n : P.n - P.nT);
      for (let e = 0; e < 2; e++) P.pre[e].visible = true;
    }
    C.mesh.visible = b2 && C.mN > 0; C.mesh.geometry.instanceCount = b2 ? C.mN : 0;
  }
  function hideAll(keep) {
    for (let j = 0; j < CRL.length; j++) {
      const C = CRL[j];
      if (C === keep || !C.pieces) continue;
      for (let p = 0; p < C.pieces.length; p++) { const P = C.pieces[p]; P.t.visible = P.f.visible = P.cT.visible = P.cF.visible = P.pre[0].visible = P.pre[1].visible = false; }
      C.mesh.visible = false;
    }
  }
  function frameStats(dt, now) {
    if (FS.skip > 0) { FS.skip--; return; }
    const ms = dt * 1000;
    if (!(ms > 0)) return;
    FS.ms[FS.i] = ms; FS.at[FS.i] = now; FS.i = (FS.i + 1) & 511;
    if (MW.on && MW.phase === 'win' && MW.n < MW.ms.length) MW.ms[MW.n++] = ms;
  }
  set.dispose = () => {
    if (MW.t) clearTimeout(MW.t);
    MW.t = null; MW.on = false;
    const S = GL.scene;
    if (S && HK.hooked) { if (S.onBeforeRender === HK.b) S.onBeforeRender = HK.prevB; if (S.onAfterRender === HK.a) S.onAfterRender = HK.prevA; }
    HK.hooked = false;
    const gl = GL.renderer && GL.renderer.getContext();
    try { if (gl && CNT.sync) gl.deleteSync(CNT.sync); if (gl && CNT.pbo) gl.deleteBuffer(CNT.pbo); } catch (e) { /* gone */ }
    try { if (TQ.gl) for (const q of TQ.pool.concat(TQ.q)) TQ.gl.deleteQuery(q); } catch (e) { /* gone */ }
    CNT.sync = null; CNT.pbo = null;
    for (const t of [PRT, IDRT, CNT.rt, PY[0] && PY[0].A, PY[0] && PY[0].B, PY[1] && PY[1].A, PY[1] && PY[1].B]) if (t) t.dispose();
    for (const C of CRL) { if (C.seen) C.seen.dispose(); if (C.pieces) for (const P of C.pieces) { P.gT.dispose(); P.gF.dispose(); P.gA.dispose(); } if (C.mesh) C.mesh.geometry.dispose(); }
    for (const s of [PS, TS, PRS]) s.traverse(o => { if (o.material) o.material.dispose(); if (o.geometry) o.geometry.dispose(); });
    TRI.dispose();
  };
  LAB.finish(set);

  const BUD = () => (GL.renderer.xr.isPresenting ? 6 : 10);   // (the build's milliseconds a frame while on show: nothing is measured until it is done)
  return Object.assign(set, {
    params: B.params(),
    cam: B.cam(),
    controls: B.ctls().concat({ key: 'pick', label: 'Your choice', options: [['none', 'None']].concat(B.SHOWN), when: () => false }),
    explore: c => B.explore(c),
    // (nothing built while hidden: the crowds are built only on show, a slice a frame)
    idle: () => false,
    ready(v) {
      if (!ST.gl2) return false;
      const C = CR[v.crowd];
      return !!C && C.st === 'ready' && !C.rb && !C.pq.length && C.trained && (v.cut !== 'c' || ST.fbf);
    },
    update(S, t, dt) {
      const now = performance.now();
      ST.fid++;
      if (!ST.on) {
        ST.on = true;
        const c = LAB.caps();
        ST.gl2 = c.gl2; ST.maxPt = c.maxPt;
        ST.fbf = ST.gl2 && GL.renderer.extensions.has('EXT_color_buffer_float');
        hook();
      }
      frameStats(dt, now);
      if (!ST.gl2) { ST.note = 'This scene needs WebGL 2, which this browser does not offer.'; return; }
      const key = B.CROWDS[Math.round(S.hidden_crowd)] ? B.CROWDS[Math.round(S.hidden_crowd)][0] : 'c100k';
      const cut = Math.round(S.hidden_cut), blink = Math.round(S.hidden_blink) === 1;
      ST.key = key; ST.ci = Math.round(S.hidden_crowd); ST.cut = cut; ST.pyr = Math.round(S.hidden_pyr); ST.blink = blink;
      ST.shown = blink && Math.floor(t * 2) % 2 === 1 ? 0 : cut;   // (blink: before and the cut by turns, each half a second)
      let C = CR[key];
      if (!C) { C = CR[key] = { key, st: 'build', J: H.job(key, K), D: null, pieces: null }; CRL.push(C); }
      hideAll(C);
      if (CNT.sync) countPoll();
      if (TQ.ext) timerPoll();
      // the work of the frame: building, ordering, sending, finding the outside set (each a slice; nothing measured meanwhile)
      let ms = BUD();
      if (C.st === 'build') {
        if (!C.J.step(ms)) { liveTick(now, C); return; }
        C.D = C.J.out; C.J = null; gpuOf(C); C.st = 'order';
        ms = 0;
      }
      HU.maxPt.value = C.D.maxPt || ST.maxPt; HU.shrink.value = C.D.shrink ? 1 : 0; HU.ao.value = C.D.ao;
      if (now - ST.ordAt > 250 || C.or.first) {
        ST.ordAt = now;
        if (!C.rb && classify(C)) rebuildStart(C);
      }
      if (C.rb && ms >= 0) { const t1 = performance.now(); rebuildStep(C, Math.max(1, BUD() - (t1 - now))); }
      if (C.st === 'order' && !C.or.first) C.st = 'send';
      if (C.st === 'send') {
        if (C.pq.length) { try { prime(C.pq.shift()); } catch (e) { C.pq.length = 0; fault('sending', e); } }
        if (!C.pq.length) { C.st = 'ready'; FS.skip = 3; }
      }
      if (C.st === 'ready') {
        if (!C.trained && !C.rb) { try { trainStep(C); } catch (e) { C.trained = true; fault('outside set', e); } FS.skip = 1; }
        show(C);
        countWatch(now);
        if (CNT.due) FS.skip = Math.max(FS.skip, 2);
      } else {
        for (let p = 0; p < C.pieces.length; p++) C.pieces[p].t.visible = C.pieces[p].f.visible = false;
        C.mesh.visible = false;
      }
      liveTick(now, C);
    },
    // the panes: the actions (buttons), what an action does, the table of the last measure, the live line
    actions: () => [['measure', MW.on ? 'Stop measuring' : 'Measure every cut here'], ['send', 'Send my choice']],
    act(id) { if (id === 'measure') measureStart(); else if (id === 'send') send(); },
    busy: () => MW.on && MW.phase !== 'settle',   // (its frames being counted: the headset's live patch waits)
    sigKey: () => ST.sig,
    api: () => ({
      say(S) {
        const k = B.CROWDS[Math.round(S.hidden_crowd)] || B.CROWDS[0], C = CR[k[0]], n = C && C.D ? fmt(C.D.N) + ' balls' : 'Balls';
        const cut = Math.round(S.hidden_cut), what = [
          C && C.D && C.D.allTrue ? 'every ball one point with its true depth (as Back into the cell draws it)' : 'its cells nearest first, near balls one point each with their true depth, far ones flat at their front (as Protein crowds draws them)',
          'only the balls some view from outside sees (96 parallel views), the rest left out',
          'near balls flat at their front too, no depth of their own, so the graphics card can skip what lies behind',
          'near balls as spheres of 80 triangles (the nearest 65,536), the rest as before',
          'every ball tested each frame against a depth pyramid the graphics card builds from a first pass, in each eye; those behind it left out',
          'a and b1 at once: only the balls some view from outside sees (96 parallel views), and each of them flat at its front, no depth of its own',
        ][cut] || '';
        return `${n} of ${k[1]}, ${(B.CUTS[cut] || B.CUTS[0])[1].replace(/^Before$/, 'before')}: ${what}.`;
      },
      note: () => [ST.note, SENT.line, ST.err ? 'Fault: ' + ST.err : ''].filter(Boolean).join(' '),
      live: () => ST.live,
      table() {
        if (!MW.rows.length && !MW.on) return null;
        const f = v => (v === null || v === undefined ? '-' : String(v));
        const rows = [['Cut', 'Median ms', 'Worst ms', 'GPU ms', 'Balls drawn']];
        for (const r of MW.rows) rows.push([(B.CUTS.find(c => c[0] === r.cut) || [r.cut, r.cut])[1], f(r.med), f(r.worst), r.gpu === null ? (TQ.ext ? '-' : 'no timer') : f(r.gpu), r.drawn === null ? '-' : fmt(r.drawn)]);
        return { title: `${(B.CROWDS.find(c => c[0] === MW.crowd) || ['', MW.crowd])[1]}, ${MW.view}${MW.on ? ', measuring' : ''}`, rows };
      },
    }),
  });
  // the live line (each quarter second; the panes take it from there: liveTick in e4_explore.js, the headset's patch once
  // a second): building, or the last second's frames, the card's time, the balls drawn; the note's state line
  function liveTick(now, C) {
    if (now - ST.liveAt < 250) return;
    ST.liveAt = now;
    statsTick(now);
    let s;
    if (C.st === 'build') s = `Building the crowd: ${Math.round(100 * C.J.f)} %.`;
    else if (C.st === 'order' || C.st === 'send') s = 'Sending the crowd to the graphics card.';
    else {
      const f = `Last second: median ${FS.med.toFixed(1)} ms, worst ${FS.worst.toFixed(1)} ms, ${FS.missed} missed at ${Math.round(FS.hz)} Hz`;
      const g = TQ.ext ? (FS.gpu >= 0 ? `; graphics card ${FS.gpu.toFixed(1)} ms` : '; graphics card: no time yet') : '; no GPU timer';
      const d = CNT.val >= 0 ? `; ${fmt(CNT.val)} of ${fmt(C.D.N)} balls drawn${ST.blink && ST.cut ? ' by the cut' : ''}` : '; balls drawn: counting';
      s = f + g + d + '.' + (!C.trained ? ` Finding the outside set: ${C.dir} of ${H.DIRS} views.` : '');
    }
    if (MW.on) s = `Measuring ${(B.CUTS[CUTK.indexOf(MW.list[MW.i])] || ['', ''])[1]} (${MW.i + 1} of ${MW.list.length}). ` + s;
    ST.live = s;
    const note = C.st !== 'ready' ? 'Building: nothing is measured until it is done.' : !C.trained ? A_WAIT : ST.cut === 4 && !ST.fbf ? 'Cut c needs float targets (EXT_color_buffer_float), which this browser lacks: it draws as before.' : '';
    if (note !== ST.note) { ST.note = note; sigNow(); if (set.onChange) set.onChange(); }
    if (set.onLive) set.onLive();
  }
};
