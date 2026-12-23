// The forest that votes (a random forest told as a forest): some forty thin branching trees of glass at night, round you on dark moss in low mist. One
// square of the stained page is there from the first (grove_in 0: where the page's one square stood, sets/page.js, page_one, the same picture; so back again) and flies in among them; its list of numbers comes off as a string of beads, a spark falls to the foot of every tree and climbs, left
// or right at every fork, to one end, which opens in the colour of a kind; then the lights run down and over the ground and pool under the square,
// and it takes the colour most of them have. The trees are an illustration (src/models/grove.mjs grows them); no number of trees is said.
//   grove_in     0 the page's one square, 1 it hangs among the trees          grove_beads  its numbers come off as beads, then a spark falls to every foot
//   grove_climb  the sparks climb, each at its own pace       grove_vote   the lights run down, over the ground, pool; the square takes the colour
//   grove_kind   which kind wins (0 to 3: vessels, macrophages, corpora albicantia, follicles; a STEP param)
SETS.grove = function (K) {
  const { THREE, clamp, smooth, lerp } = K, set = K.newSet('grove'), I = MODELS.meta('grove'), NT = I.trees.length, fx = FX.of(set);
  fx.gain(.5, .8, 1, 1).fog(3, 0);
  const v4 = (a, b, c, d) => ({ value: new THREE.Vector4(a, b, c, d) }), c3 = h => { const b = FX.back(h); return { value: new THREE.Vector3(b[0], b[1], b[2]) }; };
  const POOL = [0, 0, -2.1], SQ = [0, 1.46, -2.1], EYE = 1.35, BACK = 2;   // (metres, the ground at 0; the group hangs EYE lower, your eyes at its middle, and that is BACK behind the middle of the scenes before and after: so those are before you as one hands over to the other, never round your head)
  // ================================================================ the air: one night sky, one low mist, the pool's glow in it; every part reads the same lines
  const AIR = { uSkyT: c3('#03070d'), uSkyH: c3('#1c3d47'), uSkyG: c3('#030606'), uFrost: v4(.5, .8, .5, 1.6), uMoon: v4(-.07, .10, -.9925, 2.3), uMist: v4(.030, .26, .30, 0), uPoolP: v4(POOL[0], .12, POOL[2], 0), uPoolC: { value: new THREE.Vector3(1, .8, .5) } };
  const RISE = `
float gRise(float x, float z) { return 0.045 * sin(1.3 * x + 0.7) * cos(1.1 * z - 0.4) + 0.026 * sin(2.9 * x - 1.2 * z + 2.0) + 0.015 * sin(5.1 * z + 1.7 * x); }
`, rise = (x, z) => .045 * Math.sin(1.3 * x + .7) * Math.cos(1.1 * z - .4) + .026 * Math.sin(2.9 * x - 1.2 * z + 2) + .015 * Math.sin(5.1 * z + 1.7 * x);   // (src/models/grove.mjs has the same)
  const AIRG = `
uniform vec3 uSkyT, uSkyH, uSkyG, uPoolC; uniform vec4 uMist, uPoolP, uMoon, uFrost;
vec3 gSky(vec3 d) { float y = d.y, q = max(dot(d, uMoon.xyz) - uMist.w, 0.0) / (1.0 - uMist.w), g = q * q; g *= g; float g8 = g * g; vec3 hz = uSkyH * (0.10 + uMoon.w * (0.22 * g8 + 0.78 * g8 * g8 * g8)), up = mix(hz, uSkyT * (1.0 + 2.0 * g), 1.0 - exp2(-4.2 * max(y, 0.0))); return y > 0.0 ? up : mix(hz, uSkyG, 1.0 - exp2(5.0 * y)); }
// from the eye e to p: what the mist takes (a) and gives (rgb)
vec4 gAir(vec3 e, vec3 p) {
  vec3 v = p - e; float d = length(v), H = uMist.y, ya = max(e.y, 0.0), yb = max(p.y, 0.0), dy = yb - ya;
  float low = abs(dy) > 1e-3 ? H * (exp(-ya / H) - exp(-yb / H)) / dy : exp(-ya / H), T = exp(-d * (uMist.x + uMist.z * low));
  vec3 c = gSky(vec3(v.x / d, max(v.y / d, 0.0) * 0.6, v.z / d)) * (1.0 - T);
  if (uPoolP.w > 0.001) { vec3 q = uPoolP.xyz - e, n = v / d; float b = dot(q, n), s = sqrt(max(dot(q, q) - b * b, 0.0) + 0.012); c += uPoolC * (uPoolP.w * 0.010 * (atan((d - b) / s) + atan(b / s)) / s); }
  return vec4(c, T);
}
`;
  // ================================================================ the trees
  // a piece of branch is the half of a round rod that faces you: its edge lies on the outline from wherever you look, and no corner ever shows
  const seg = MODELS.arr('grove', 'seg'), key = MODELS.arr('grove', 'key'), leaf = MODELS.arr('grove', 'leaf');
  // per tree, brought up to date each frame: uJ: the end it chose, how far the spark is, how far down the vote's light has run, the light of the way
  const uJ = { value: Array.from({ length: NT }, () => new THREE.Vector4(-1, 0, 99, 0)) }, uJC = { value: Array.from({ length: NT }, () => new THREE.Vector4(1, 1, 1, 0)) };
  // the kinds' colours as light: the story's own, brought up to a lamp's brightness
  const KEYS = OVARY3D_DATA.KEYS, kindC = KEYS.map(k => { const l = FX.lin(OVARY3D_DATA.col[k]), m = Math.max(...l); return l.map(v => Math.pow(v / m, k === 'albicans' ? 1.1 : 1.45)); }), uKC = { value: kindC.map(c => new THREE.Vector3(...c)) };
  const BRANCH = {
    head: AIRG + RISE + `
#define NT ${NT}
varying vec3 vT, vAir; varying vec4 vW; varying float vBud, vR; flat varying vec4 vJ, vJC, vE; flat varying vec3 vKC;
`,
    vhead: `attribute vec4 iA, iB, iTa, iTb, iK, iL, iM; uniform vec4 uJ[NT], uJC[NT]; uniform vec3 uKC[4];`,
    move: `
  { int ti = int(iK.x + 0.5); vec4 J = uJ[ti]; bool bud = iL.z > 0.5 && iL.z < 1.5, root = iL.z > 1.5;
  float u = position.y, L = length(iB.xyz - iA.xyz), bl = min(0.045, 0.45 * L), t = u;
  if (bud) t = u < 0.4 ? u / 0.4 * (1.0 - bl / L) : 1.0 - bl / L * (1.0 - (u - 0.4) / 0.6);
  float t2 = t * t, t3 = t2 * t, m = L * 1.05; vec3 A = iA.xyz, B = iB.xyz, Ta = iTa.xyz * m, Tb = iTb.xyz * m;
  vec3 C = A * (2.0 * t3 - 3.0 * t2 + 1.0) + Ta * (t3 - 2.0 * t2 + t) + B * (3.0 * t2 - 2.0 * t3) + Tb * (t3 - t2);
  vec3 T = normalize(A * (6.0 * t2 - 6.0 * t) + Ta * (3.0 * t2 - 4.0 * t + 1.0) + B * (6.0 * t - 6.0 * t2) + Tb * (3.0 * t2 - 2.0 * t));
  float s = mix(iTa.w, iTb.w, t), r = mix(iA.w, iB.w, t), sd = iK.w * 40.0, w = 4.0 * t * (1.0 - t);
  r *= 1.0 + w * (0.09 * sin(s / iA.w * 0.42 + sd) + 0.06 * sin(s / iA.w * 0.97 + sd * 1.7));
  if (!root) { float e = t * L / (2.1 * iM.x); r = mix(r, iM.x * 1.12, exp(-e * e)); }   // (both ways begin as the whole branch and come apart: no seam at a fork)
  if (!bud && !root) { float e = (1.0 - t) * L / (2.2 * iB.w); r *= 1.0 + 0.12 * exp(-e * e); }
  if (iL.w < 0.5) r *= 1.0 + 0.55 * exp(-t * L / (1.5 * iA.w));
  vBud = 0.0; vKC = bud ? uKC[int(iM.y + 0.5)] : vec3(0.0);
  if (bud) { float k = clamp((t - 1.0 + bl / L) * L / bl, 0.0, 1.0); r = mix(r, 0.0098 * sqrt(max(sin(3.14159 * pow(k, 0.72)), 0.0)) + 0.0002, smoothstep(0.0, 0.25, k)); vBud = smoothstep(0.05, 0.4, k); if (abs(J.x - iK.y) < 0.5) r *= 1.0 - 0.7 * smoothstep(0.1, 0.4, k) * uJC[ti].w; }
  
  vec3 eye = fxEye(), E = eye - C, sd3 = cross(E, T); float sl = length(sd3); vec3 X = sl > 1e-4 ? sd3 / sl : vec3(1.0, 0.0, 0.0), F = cross(T, X); if (dot(F, E) < 0.0) F = -F;
  float px = fxWide(fxClip(C)), R = max(r, 1.15 * px), a = position.x * 1.5708; vec3 no = X * sin(a) + F * cos(a);
  p = C + no * R; p.y -= uAR * iM.z; n = no; vT = T; vW = vec4(sin(a), s, r / R, 2.0 * R / px);
  vJ = vec4(J.x >= iK.y - 0.5 && J.x < iK.z - 0.5 ? 1.0 : J.x >= iL.x - 0.5 && J.x < iL.y - 0.5 ? 0.5 : 0.0, J.yz, iK.x * 2.4); vJC = uJC[ti]; vE = vec4(iTa.w, J.w, iL.z, iM.x); vR = R;
  if (root) vJ.x = 0.0; }`,
    last: `{ vec4 A = gAir(eye, vP); vOn = A.a; vAir = A.rgb; }`,
    fhead: `
uniform sampler2D uMoss;
// the night's few small lights, as a rod of glass shows them: thin and hard (k: how small)
vec3 gLamps(vec3 d, float k) {
  vec4 q = vec4(dot(d, vec3(-0.52, 0.42, -0.744)), dot(d, vec3(0.66, 0.60, -0.452)), dot(d, vec3(-0.70, 0.30, 0.648)), dot(d, vec3(0.80, 0.16, 0.578))); q = exp2((q - 1.0) * k);
  return vec3(0.75, 0.95, 1.0) * (q.x * 1.6 + q.y * 0.9) + vec3(0.62, 0.80, 1.0) * (q.z * 1.1 + q.w * 0.6);
}
`,
    body: `{
  vec3 T = normalize(vT), F = normalize(V - T * dot(V, T)), X = cross(T, F); float hw = max(vW.w * 0.5, 1.0), nmin = min(0.9 / sqrt(hw), 0.85), x = clamp(vW.x, -1.0, 1.0), z = max(sqrt(1.0 - x * x), nmin), sd = vJ.w;
  x = sign(x) * sqrt(1.0 - z * z); vec3 N = X * x + F * z;
  float big = smoothstep(2.0, 9.0, hw), slow = texture(uGrain, vec3(vW.y * 0.55 + sd, sd * 0.37, 3.0)).z, slow2 = texture(uGrain, vec3(vW.y * 0.31 + sd * 1.7, sd * 0.11 + 0.4, 3.0)).x;
  float nv = clamp(dot(N, V), 0.0, 1.0), e = 1.0 - nv, fr = 0.04 + 0.96 * e * e * e * e * e;
  vec3 d1 = refract(-V, N, 0.667), dp = normalize(d1 - T * dot(d1, T)), N2 = normalize(N - 2.0 * dot(N, dp) * dp), d2 = refract(d1, -N2, 1.5); if (dot(d2, d2) < 0.1) d2 = reflect(d1, -N2);
  float thr = (1.0 - fr) * mix(0.80, 0.30 + 0.62 * smoothstep(0.05, 0.50, nv), big); vec3 Rf = reflect(-V, N), c = (uAR > 0.5 ? vec3(0.0) : mix(gSky(-V), gSky(d2), 0.6) * thr) + gSky(Rf) * fr * 1.5;   // (what stands behind, seen through; the dark line glass has along its outline; the night in its skin)
  { // the night's few small lights in a round rod: each a long thin streak on its side of the rod, and a fainter one through the glass on the other; it is there only where the rod lies across the light
    vec4 hx, ht; vec3 h; h = normalize(vec3(-0.52, 0.42, -0.744) + V); hx.x = dot(h, X); ht.x = dot(h, T); h = normalize(vec3(0.70, 0.52, -0.49) + V); hx.y = dot(h, X); ht.y = dot(h, T); h = normalize(vec3(-0.70, 0.30, 0.648) + V); hx.z = dot(h, X); ht.z = dot(h, T); h = normalize(vec3(0.62, 0.60, 0.51) + V); hx.w = dot(h, X); ht.w = dot(h, T);
    hx /= sqrt(max(1.0 - ht * ht, 0.05)); hx += (slow - 0.5) * 0.30 * big; float w = max(0.055 + 0.09 * slow2, 0.85 / hw); vec4 q = (x - hx) / w, q2 = (x + hx * 0.62 + (slow2 - 0.5) * 0.3) / (w * 1.5), st = exp2(-ht * ht * mix(vec4(40.0, 34.0, 60.0, 50.0), vec4(14.0, 12.0, 20.0, 18.0), big)) * smoothstep(0.22, 0.75, vec4(slow, slow2, slow2, slow) + 0.17) * min(1.0, hw * 0.16 + 0.22);
    vec4 l = st * (exp(-q * q) + 0.35 * big * exp(-q2 * q2)); c += vec3(0.52, 0.86, 1.0) * (l.x * 1.25 + l.y * 0.75) + vec3(0.45, 0.72, 1.0) * (l.z * 0.55 + l.w * 0.50);
    if (uPoolP.w > 0.001) { vec3 q = uPoolP.xyz + vec3(0.0, 0.10, 0.0) - vP; float r2 = dot(q, q); h = normalize(q / sqrt(r2) + V); float tt = dot(h, T), xx = dot(h, X) / sqrt(max(1.0 - tt * tt, 0.05)); xx = (x - xx) / (w * 1.7); c += uPoolC * (uPoolP.w * 1.6 / (0.5 + r2) * exp2(-tt * tt * 7.0) * (exp(-xx * xx) + 0.10)); } }
  { // frost, only here and there and on what looks up
    float up = N.y * 0.5 + 0.5, gr = texture(uGrain, vec3(vP.xz * 4.0 + vec2(vP.y * 3.1, vP.y * 4.3), 2.0)).z, ho = texture(uGrain, vec3(vP.xz * 0.27 + vP.y * 0.13 + sd, 3.0)).z, f = smoothstep(0.72, 1.05, up * 0.95 + 0.40 * (gr - 0.5) + 0.8 * (ho - 0.5)) * uFrost.x; c = mix(c, vec3(0.42, 0.64, 0.74) * (0.04 + 0.42 * pow(max(dot(N, uMoon.xyz) * 0.5 + 0.5, 0.0), 2.0)), f); }
  float on = vJ.x, R = vR;
  { float back = vJ.y - vW.y, gone = max(back, 0.0), lit = on > 0.75 ? smoothstep(-0.02, 0.01, back) * (0.35 + 1.6 * exp(-gone * 2.6)) : on > 0.25 ? smoothstep(-0.02, 0.01, back) * exp(-(vW.y - vE.x) * 16.0) * (0.35 + 1.6 * exp(-gone * 6.0)) : 0.0;
    float dn = smoothstep(-0.03, 0.01, vW.y - vJ.z) * step(0.25, on), past = dn * (0.22 + 1.7 * exp(-max(vW.y - vJ.z, 0.0) * 3.0)) * (on > 0.75 ? 1.0 : exp(-(vW.y - vE.x) * 16.0)); lit *= vE.y * (1.0 - dn); vec3 hot = mix(vJC.rgb, vec3(1.0), 0.35);
    // a thread of light burns in the clear rod, a little off its middle and never quite straight; the wall of the glass shows it again, thin and broken, along both edges
    float cw0 = clamp(0.0036 / R, 0.055, 0.42), cw = max(cw0, min(0.95 / hw, 0.9)), thin = mix(1.0, cw0 / cw, 0.75), sw = 1.0 - smoothstep(0.10, 0.40, cw), xc = 0.42 * sw * (sin(vW.y * 9.0 + sd) * 0.6 + 0.4 * sin(vW.y * 21.0 + sd * 2.0)), q = (x - xc) / cw, core = exp(-q * q * 1.2) * thin, veil = exp(-abs(x - xc) * mix(3.2, 6.0, sw));
    float gw = max(0.05, 0.9 / hw), g1 = (abs(x) - 0.86 + N.y * 0.10) / gw, wall = exp(-g1 * g1) * sw * 0.55 * (0.05 / gw) * smoothstep(0.15, 0.85, texture(uGrain, vec3(vW.y * 0.55 + sd, sign(x) * 0.2, 3.0)).z);
    c += lit * (mix(vec3(1.0, 0.66, 0.30), vec3(1.0, 0.86, 0.60), thin) * core * 3.4 + vec3(1.0, 0.52, 0.18) * (0.16 * veil + wall * 1.3)) + past * (hot * core * 3.0 + vJC.rgb * (0.16 * veil + wall)); }
  if (vBud > 0.0) { float sh = 0.35 + 0.65 * z; c = mix(c, vec3(0.30, 0.42, 0.45) * 0.10 * sh + vKC * (0.10 + 0.16 * z * z) + (gLamps(Rf, 60.0) + gLamps(d2, 60.0)) * 0.5, vBud * 0.85); }
  if (uAR > 0.5) { float a = clamp(mix(1.0 - thr * mix(0.92, 1.0, big), 1.0, clamp(dot(c, vec3(0.5)), 0.0, 1.0)), 0.0, 1.0); a = max(a, 0.9 * vBud); a *= uA * vW.z; gl_FragColor = vec4(fxFin(c), 1.0) * vec4(vec3(uA * vW.z), a) * smoothstep(0.0, 0.07, vP.y); return; }
  c = mix(gSky(-V), c, vW.z);   // (thinner than the picture can show: drawn as wide as it can and as faint as it is thin)
  if (uAR < 0.5 && vP.y < 0.16) { vec3 mo = texture2D(uMoss, vP.xz * 0.71 + vec2(vP.y * 0.7)).rgb; c = mix(mo * mo * uSkyH * 1.1, c, smoothstep(0.0, 0.02, vP.y - gRise(vP.x, vP.z) - 0.045 * mo.g * mo.g)); }
  c = c * vOn + vAir; gl_FragColor = vec4(fxFin(mix(vBk, c, uA)), 1.0); return; }`,
  };
  { let at = 0; const shapes = [[4, 8], [4, 5], [2, 4]];
    I.bands.forEach((n, b) => {
      const [nx, ny] = shapes[b], P = [], Ix = [], g = new THREE.InstancedBufferGeometry();
      for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { P.push(2 * i / nx - 1, j / ny, 0); if (i < nx && j < ny) { const a = j * (nx + 1) + i, d = a + nx + 1; Ix.push(a, a + 1, d, d, a + 1, d + 1); } }
      g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((e, i) => (i % 3 === 2 ? 1 : 0)), 3)); g.setIndex(Ix); g.instanceCount = n;
      const s = new THREE.InstancedInterleavedBuffer(seg.slice(16 * at, 16 * (at + n)), 16), k = new THREE.InstancedInterleavedBuffer(key.slice(12 * at, 12 * (at + n)), 12);
      ['iA', 'iB', 'iTa', 'iTb'].forEach((q, i) => g.setAttribute(q, new THREE.InterleavedBufferAttribute(s, 4, 4 * i))); ['iK', 'iL', 'iM'].forEach((q, i) => g.setAttribute(q, new THREE.InterleavedBufferAttribute(k, 4, 4 * i)));
      const m = FX.solid(set, { geo: g, head: 'GROVE_V\n' + BRANCH.head, move: BRANCH.move, last: BRANCH.last, fhead: BRANCH.fhead, body: BRANCH.body, uniforms: Object.assign({ uJ, uJC, uKC, uMoss: { value: MODELS.tex('grove', 'moss', { repeat: true }) } }, AIR), side: THREE.DoubleSide, grain: { tile: 2 } });
      m.vertexShader = m.vertexShader.replace('GROVE_V', '#define NT ' + NT + '\n' + BRANCH.vhead); m.fragmentShader = m.fragmentShader.replace('GROVE_V', ''); delete m.defines.FX_BOTH;
      const e = new THREE.Mesh(g, m); e.frustumCulled = false; e.renderOrder = b; set.group.add(e); at += n;
    }); }
  // ================================================================ the ground and the night behind: one closed surface, one layer
  { const P = [], N = [], Ix = [], nr = 40, ns = 96, R = 16;
    for (let i = 0; i <= nr; i++) for (let j = 0; j < ns; j++) { const r = R * Math.pow(i / nr, 1.7), a = j / ns * Math.PI * 2; P.push(r * Math.sin(a), 0, r * Math.cos(a)); N.push(0, 1, 0); if (i < nr) { const b = i * ns + j, c = i * ns + (j + 1) % ns; Ix.push(b, b + ns, c, c, b + ns, c + ns); } }
    const o = (nr + 1) * ns, nh = 14;
    for (let i = 0; i <= nh; i++) for (let j = 0; j < ns; j++) { const e = Math.PI / 2 * i / nh, a = j / ns * Math.PI * 2, r = R * Math.cos(e); P.push(r * Math.sin(a), R * Math.sin(e), r * Math.cos(a)); N.push(0, 0, 0); if (i < nh) { const b = o + i * ns + j, c = o + i * ns + (j + 1) % ns; Ix.push(b, b + ns, c, c, b + ns, c + ns); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(Ix);
    const m = FX.solid(set, { geo: g, head: AIRG + RISE, uniforms: Object.assign({ uMoss: { value: MODELS.tex('grove', 'moss', { repeat: true }) }, uFar: { value: MODELS.tex('grove', 'far', { repeat: true }) } }, AIR), side: THREE.DoubleSide, grain: { tile: 3, scale: 1 }, move: 'if (n.y > 0.5) p.y = gRise(p.x, p.z) * (1.0 - smoothstep(8.0, 15.0, length(p.xz))); n = vec3(normal.y, 1.0, 0.0); on = uAR > 0.5 ? 0.0 : 1.0;', fhead: 'uniform sampler2D uMoss, uFar;', body: `{
  vec3 E = fxEyeF, d = -V; vec3 c;
  if (vN.x > 0.35) { vec4 A = gAir(E, vP); vec2 q = vP.xz; float big = texture2D(uMoss, q * 0.093 + 0.2).g, mid = texture2D(uMoss, q.yx * 0.23, 2.5).g;
    vec3 al = texture2D(uMoss, q * 0.71).rgb; al = al * al * al.g * (0.45 + 1.1 * big) * (0.55 + 0.9 * mid); vec3 nn = normalize(vec3(-(dFdx(vP.y)), 1.0, 0.0)); nn = vec3(0.0, 1.0, 0.0);
    float up = mid - texture2D(uMoss, (q + normalize(vec2(-q.x, -6.0 - q.y) + 0.001) * 0.16).yx * 0.23, 2.5).g; al = mix(al, al.g * vec3(0.62, 0.86, 0.80), 0.55) * clamp(1.0 + 3.6 * up, 0.35, 2.2);   // (night takes most of the green; every cushion has a side toward the glow)
    c = al * (gSky(nn) * 1.2 + uSkyH * 2.0);
    A *= vec4(vec3(1.0), 1.0 - smoothstep(9.0, 15.5, length(q))); A.rgb += gSky(normalize(vec3(d.x, 0.0, d.z))) * max(0.0, 1.0 - A.a - (1.0 - gAir(E, vP).a)); float mm = texture2D(uMoss, (E.xz + q) * 0.021 + vec2(uT * 0.0022, uT * 0.0013)).g; mm = mix(0.45 + 1.3 * smoothstep(0.22, 0.62, mm), 1.0, smoothstep(3.5, 9.0, distance(E.xz, q))); A.a = pow(A.a, mm); A.rgb *= mm;   // (it drifts in banks; far off it is one with the sky)
    c = c * A.a + A.rgb; }
  else { vec4 A = gAir(E, vP); vec3 h = normalize(vP - vec3(0.0, 1.35, 0.0)); float az = atan(h.x, -h.z) / 6.2831853, el = clamp((asin(h.y) * 57.29578 + 5.0) / 52.5, 0.002, 0.998); vec2 dx = vec2(dFdx(h.x), dFdy(h.x)); float lod = log2(max(length(dFdx(h)), length(dFdy(h))) * 489.0);
    vec3 k = vec3(textureLod(uFar, vec2(az, 1.0 - (1.0 - el + 0.0) / 3.0), lod).g, textureLod(uFar, vec2(az, 1.0 - (2.0 - el) / 3.0), lod).g, textureLod(uFar, vec2(az, 1.0 - (3.0 - el) / 3.0), lod).g);
    c = gSky(d) * (0.45 + 1.1 * textureLod(uMoss, vec2(az * 3.0 + uT * 0.0012, el * 0.9), 5.0).g * (0.4 + 1.2 * textureLod(uMoss, vec2(az * 2.0 - uT * 0.0009 + 0.3, el * 0.5), 6.0).g)); k *= 1.0 - smoothstep(0.55, 0.92, el); c = mix(c, c * 0.55, k.z); c = mix(c, c * 0.34, k.y); c = mix(c, c * 0.17, k.x); c = mix(gSky(normalize(vec3(d.x, 0.0, d.z))), c, 1.0 - 0.96 * exp2(-max(h.y, 0.0) * 22.0)); { vec3 q = uPoolP.xyz - E; float b = max(dot(q, d), 0.0), r = sqrt(max(dot(q, q) - b * b, 0.0) + 0.012); c += uPoolC * (uPoolP.w * 0.010 * (1.5708 + atan(b / r)) / r); } }
  c = mix(vBk, c, uA); float nz = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))); gl_FragColor = vec4(fxFin(c) + (nz - 0.5) / 255.0 * uFin, 1.0); return; }` });
    m.fragmentShader = m.fragmentShader.replace('vec3 E = fxEyeF', 'vec3 E = vV + vP'); delete m.defines.FX_BOTH;
    const e = new THREE.Mesh(g, m); e.frustumCulled = false; e.renderOrder = 41; set.group.add(e); }

  // ================================================================ who votes for what: for every kind that may win, each tree's kind, its end and the way there
  const pieces = key.length / 12, way = [], END = [], VOTE = [], TOT = [];   // way[4 * tree + kind]: the pieces from the foot to the end of that kind
  { const of = Array.from({ length: NT }, () => []); for (let i = 0; i < pieces; i++) if (key[12 * i + 6] < 1.5) of[key[12 * i]].push(i);
    for (let t = 0; t < NT; t++) for (let k = 0; k < 4; k++) {
      const T = I.trees[t], at = i => leaf[8 * (T.from + i) + 7]; let best = 0, bs = -1e9;
      // (an end that is well seen from the seat: at eye level or a little over it, on the near side, its way long enough to be followed)
      for (let i = 0; i < T.n; i++) if (at(i) === k) { const o = 8 * (T.from + i), y = leaf[o + 1], d = Math.hypot(leaf[o], leaf[o + 2] - .2) - Math.hypot(T.x, T.z - .2), sc = -2.2 * Math.abs(y - (1.55 + .06 * Math.hypot(T.x, T.z))) - .5 * d + .13 * Math.min(6, T.forks[i].length); if (sc > bs) { bs = sc; best = i; } }
      const w = of[t].filter(i => key[12 * i + 1] <= best && best < key[12 * i + 2]).sort((a, b) => seg[16 * a + 11] - seg[16 * b + 11]); way.push(Int16Array.from(w)); END.push(best); TOT.push(seg[16 * w[w.length - 1] + 15]);
    }
    const r = K.rng(5); for (let k = 0; k < 4; k++) { const v = new Uint8Array(NT).fill(k); let left = Math.round(NT * .33); const others = [0, 1, 2, 3].filter(x => x !== k), share = [.45, .33, .22]; const free = Array.from({ length: NT }, (_, i) => i).filter(i => i).sort(() => r() - .5); let j = 0; others.forEach((o, q) => { for (let m = Math.round(left * share[q]); m > 0; m--) v[free[j++]] = o; }); VOTE.push(v); } }
  const PC = new Float32Array(3);
  function onWay(t, k, s) {   // the place on a tree's way, s metres from its foot
    const w = way[4 * t + k]; let i = 0; while (i < w.length - 1 && s > seg[16 * w[i] + 15]) i++;
    const o = 16 * w[i], s0 = seg[o + 11], s1 = seg[o + 15], q = clamp((s - s0) / (s1 - s0), 0, 1), q2 = q * q, q3 = q2 * q, L = Math.hypot(seg[o + 4] - seg[o], seg[o + 5] - seg[o + 1], seg[o + 6] - seg[o + 2]) * 1.05;
    for (let c = 0; c < 3; c++) PC[c] = seg[o + c] * (2 * q3 - 3 * q2 + 1) + seg[o + 8 + c] * L * (q3 - 2 * q2 + q) + seg[o + 4 + c] * (3 * q2 - 2 * q3) + seg[o + 12 + c] * L * (q3 - q2);
    return PC;
  }
  const AIRL = '{ vec4 A = gAir(eye, vP); vOn = A.a * uA; vBk = A.rgb / max(1.0 - A.a, 0.02); }';
  // ================================================================ the buds that open: six petals of thin glass, their light the kind's
  { const P = [], N = [], Aa = [], Ix = [], rows = 5, cols = 2; for (let w = 0; w < 2; w++) for (let q = 0; q < (w ? 5 : 6); q++) for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) { P.push(2 * i / cols - 1, j / rows, w); N.push(0, 0, 1); Aa.push((q + w * .5) / (w ? 5 : 6) * Math.PI * 2 + w * .2); if (j < rows && i < cols) { const a = P.length / 3 - 1, d = a + cols + 1; Ix.push(a, a + 1, d, d, a + 1, d + 1); } }
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('aA', new THREE.Float32BufferAttribute(Aa, 1)); g.setIndex(Ix); g.instanceCount = NT;
    const F = SETS.grove.flower = { at: new THREE.InstancedBufferAttribute(new Float32Array(4 * NT), 4), dir: new THREE.InstancedBufferAttribute(new Float32Array(4 * NT), 4), col: new THREE.InstancedBufferAttribute(new Float32Array(4 * NT), 4) }; g.setAttribute('iP', F.at); g.setAttribute('iD', F.dir); g.setAttribute('iC', F.col);
    const m = FX.solid(set, { geo: g, side: THREE.DoubleSide, uniforms: AIR, head: AIRG + 'FLOWER_V\nvarying vec4 vF; varying vec3 vAir; flat varying vec3 vKC;', move: `
  { vec3 Y = normalize(iD.xyz), X = normalize(cross(Y, vec3(0.31, 0.1, 0.94))), Z = cross(X, Y); float op = iC.w, in1 = position.z, y = position.y, x = position.x, al = aA + iD.w;
  float wd = 0.40 * pow(max(sin(3.14159 * pow(y, 0.72)), 0.0), 0.7) + 0.02, bend = mix(0.10, mix(1.05, 0.55, in1), op), len = iP.w * mix(1.0, 0.74, in1), an = bend * (1.25 - 0.45 * y);
  float ry = len * y * cos(an * 0.8), rx = len * (0.10 + 0.28 * sin(3.14159 * y) * (1.0 - op) + y * sin(an)), cw = wd * len * mix(0.75, 1.0, op) * x;
  vec3 o = X * cos(al) + Z * sin(al), s = Z * cos(al) - X * sin(al); p = iP.xyz + Y * (ry + 0.16 * len * x * x * wd) + o * rx + s * cw; n = normalize(o * -cos(an) + Y * sin(an) + s * x * 0.5);
  vF = vec4(x, y, op, in1); vKC = iC.rgb; if (op <= 0.001) on = 0.0; }`, last: '{ vec4 A = gAir(eye, vP); vOn = A.a; vAir = A.rgb; }', body: `{
  float e = abs(vF.x), rim = smoothstep(0.55, 1.0, e), vein = exp(-e * e * 60.0) * (1.0 - vF.y), f = 1.0 - abs(dot(m.n, V)); vec3 hot = mix(vKC, vec3(1.0), 0.45);
  vec3 c = vKC * (0.30 + 0.75 * (1.0 - vF.y) + 0.5 * f * f) * (0.45 + 0.75 * vF.z) + hot * (rim * 0.45 + vein * 0.7 + exp(-vF.y * 7.0) * 1.8);
  if (uAR > 0.5) { gl_FragColor = vec4(fxFin(c) * uA, uA); return; }
  gl_FragColor = vec4(fxFin(mix(vBk, c * vOn + vAir, uA)), 1.0); return; }` });
    m.vertexShader = m.vertexShader.replace('FLOWER_V', 'attribute vec4 iP, iD, iC; attribute float aA;'); m.fragmentShader = m.fragmentShader.replace('FLOWER_V', '');
    const e = new THREE.Mesh(g, m); e.frustumCulled = false; e.renderOrder = 4; set.group.add(e); F.mesh = e; }
  const FL = SETS.grove.flower;
  // ================================================================ the string of numbers: small beads in many tints, out of the square and round you once, over your head
  const NB = 620, uStr = v4(0, 0, 0, 0), STR = `
vec3 gStr(float s) { float a = s * 6.9 - 0.10, w = smoothstep(0.03, 0.24, s); vec3 r = vec3(sin(a) * 2.45, 2.12 + 0.16 * sin(a * 2.0 + 0.6) + 0.07 * sin(a * 5.0), -0.35 - cos(a) * 2.35);
  float b = s * 26.0; vec3 q = vec3(0.0, 1.46, -2.1) + vec3(0.20 + sin(b) * 0.9, 0.55 * (1.0 - cos(b)), 0.45) * (0.42 * smoothstep(-0.05, 0.05, s)); return mix(q, r, w); }
`;
  const strAt = s => { const a = s * 6.9 - .10, x = clamp((s - .03) / .21, 0, 1), w = x * x * (3 - 2 * x), b = s * 26, z = clamp((s + .05) / .1, 0, 1), k = .42 * z * z * (3 - 2 * z); PC[0] = lerp((.2 + Math.sin(b) * .9) * k, Math.sin(a) * 2.45, w); PC[1] = lerp(1.46 + .55 * (1 - Math.cos(b)) * k, 2.12 + .16 * Math.sin(a * 2 + .6) + .07 * Math.sin(a * 5), w); PC[2] = lerp(-2.1 + .45 * k, -.35 - Math.cos(a) * 2.35, w); return PC; };
  // (a bead is never drawn under 1.5 pixels, so the string cannot shrink away as one: its beads go out one by one, here and there along it)
  { const e = FX.beads(set, NB, { rough: .25, coat: .6, glow: 1.5, minPx: 1.5, split: false, uniforms: Object.assign({ uStr }, AIR), head: 'uniform vec4 uStr;\n' + AIRG + STR, move: 'float s = P.x * uStr.x + (uStr.x - 1.0) ; s = uStr.x - (1.0 - P.x); float go = clamp((uStr.y * 1.2 - fract(P.x * 383.7)) * 5.0, 0.0, 1.0); if (s <= 0.0 || go <= 0.0) on = 0.0; { float k = smoothstep(0.006, 0.075, s); vec3 q = vec3(P.y, 1.46 + P.z, -2.075 + 0.16 * smoothstep(0.0, 0.05, s)); P = mix(q, gStr(clamp(s, 0.0, 1.0)), k); } r *= smoothstep(0.0, 0.012, s) * go; P += vec3(sin(uT * 0.7 + s * 60.0), sin(uT * 0.9 + s * 47.0), 0.0) * 0.006;', last: AIRL });
    const tints = ['#5fb0d0', '#9fd4d8', '#f0e6c8', '#f2bd62', '#e08a4c', '#8a9ee6', '#cf9fe0', '#7fd09a'].map(h => FX.lin(h)), r = K.rng(12); let a = .5;
    for (let i = 0; i < NB; i++) { a = clamp(a + .5 * (r() - .5), 0, .999); const c = tints[Math.floor((r() < .6 ? a : r()) * tints.length)], w = .55 + .45 * r(); e.at.iPos.set([(i + .5) / NB, .5 * (r() - .5), .5 * (r() - .5), .0092 + .0062 * r() * r()], 4 * i); e.at.iCol.set([...c.map(v => 255 * Math.sqrt(v * w)), 60 + 150 * r() * r()], 4 * i); } e.sent(); e.renderOrder = 5; set.group.add(e); }
  // ================================================================ lights: the falling sparks and the climbing ones, the open buds' glow, the lights that run to the pool
  const NM = 2 * NT, NG = 3 * NT + NM, glow = FX.glow(set, NG, { light: 1, fall: 9, uniforms: AIR, head: AIRG, move: 'light *= gAir(fxEye(), P).a; P += normalize(fxEye() - P) * min(r, 0.2) * 0.9;' }), gP = glow.at.iPos, gC = glow.at.iCol; set.group.add(glow);
  const orb = FX.beads(set, 2 * NT + NM, { rough: .5, coat: .1, glow: 4, minPx: 1.2, split: false, uniforms: AIR, head: AIRG, last: AIRL }), oP = orb.at.iPos, oC = orb.at.iCol; orb.renderOrder = 6; set.group.add(orb);
  // light that lies on the moss: under each foot while its tree is lit, under the lights that run, and the one pool they gather to. at: place, how wide; col: colour, light
  const NL = 2 * NT + 1, lay = { p: new THREE.InstancedBufferAttribute(new Float32Array(4 * NL), 4), c: new THREE.InstancedBufferAttribute(new Uint8Array(4 * NL), 4, true) };
  { const g = new THREE.InstancedBufferGeometry(), P = [], Ix = [], q = 7; for (let j = 0; j <= q; j++) for (let i = 0; i <= q; i++) { P.push(2 * i / q - 1, 0, 2 * j / q - 1); if (i < q && j < q) { const a = j * (q + 1) + i, d = a + q + 1; Ix.push(a, d, a + 1, a + 1, d, d + 1); } }
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((e, i) => (i % 3 === 1 ? 1 : 0)), 3)); g.setIndex(Ix); g.setAttribute('iP', lay.p); g.setAttribute('iC', lay.c); g.instanceCount = NL;
    const m = FX.add(FX.solid(set, { geo: g, uniforms: Object.assign({ uMoss: { value: MODELS.tex('grove', 'moss', { repeat: true }) } }, AIR), head: 'LAY_V\n' + AIRG + RISE + 'varying vec2 vQ; varying vec4 vL;', move: 'vQ = position.xz * (gl_InstanceID == ' + 2 * NT + ' ? 1.0 : -1.0); vPool = gl_InstanceID == ' + 2 * NT + ' ? 1.0 : 0.0; vL = vec4(iC.rgb * iC.rgb, iC.a); p = vec3(iP.x + position.x * iP.w, 0.0, iP.z + position.z * iP.w); p.y = gRise(p.x, p.z) * (1.0 - uAR) + 0.006; if (iC.a < 0.004 || iP.w <= 0.0) on = 0.0;', last: 'vOn = gAir(eye, vP).a; vL.rgb *= vL.a * vOn * uA; gl_Position.xy += 0.0;', fhead: 'uniform sampler2D uMoss;', body: `{
  float q = dot(vQ, vQ); if (q > 1.0) discard; float e = 1.0 - q; vec3 pm = vec3(0.0);
  if (vPool > 0.5) { // the pool: no edge and no ring: brightest where most lights lie, running out between the cushions of the moss along the ways they came
    float n1 = texture2D(uMoss, vP.xz * 0.19 + 0.31, 3.0).g, n2 = texture2D(uMoss, vP.zx * 0.47, 2.0).g, an = atan(vQ.y, vQ.x), arm = 0.5 + 0.5 * sin(an * 5.0 + 9.0 * n1) * sin(an * 3.0 + 1.3), rr = sqrt(q) * (1.55 - 0.75 * n1 - 0.30 * arm) ; e = exp2(-rr * rr * 5.5) * (0.55 + 1.3 * n2) * smoothstep(1.0, 0.7, q) + 0.9 * exp2(-rr * rr * 26.0) * smoothstep(1.0, 0.7, q); }
  vec3 al = texture2D(uMoss, vP.xz * 0.71).rgb; al *= al; al = mix(al, vec3(al.g), 0.62); if (uAR > 0.5) al = vec3(0.10);
  if (vPool > 0.5) { gl_FragColor = vec4(fxFin(vL.rgb * e * (al * 0.85 + 0.020)), 0.0); return; }
  vec3 c = vL.rgb * (e * e * (al * 0.42 * exp2(-q * 3.0) + (al * 1.5 + 0.03) * exp2(-q * 26.0))); gl_FragColor = vec4(fxFin(c), 0.0); return; }` }));
    m.polygonOffset = true; m.polygonOffsetFactor = -6; m.polygonOffsetUnits = -40; m.vertexShader = m.vertexShader.replace('LAY_V', 'attribute vec4 iP, iC; varying float vPool;'); m.fragmentShader = m.fragmentShader.replace('LAY_V', 'varying float vPool;');
    const e = new THREE.Mesh(g, m); e.frustumCulled = false; e.renderOrder = 44; set.group.add(e); }
  // the ways over the ground, from each foot to where its light comes to rest: anywhere in the pool, more of them toward its middle, some on a cushion, some in a hollow
  const rr = K.rng(41), REST = Array.from({ length: NT }, (_, i) => { const a = 6.2832 * rr(), q = .44 * Math.pow(rr(), .8) * (1 + .35 * Math.sin(3 * a + 1)); return [POOL[0] + 1.25 * q * Math.sin(a), POOL[2] + .9 * q * Math.cos(a), .02 + .07 * rr() * rr(), .6 + .8 * rr(), 6.28 * rr()]; });
  const run = (i, u) => { const T = I.trees[i], e = REST[i], bx = T.x * .45 + (i % 2 ? .4 : -.4) * T.z * .18, bz = T.z * .45 + POOL[2] * .55, v = 1 - u; PC[0] = v * v * T.x + 2 * v * u * bx + u * u * e[0]; PC[2] = v * v * T.z + 2 * v * u * bz + u * u * e[1]; PC[1] = rise(PC[0], PC[2]) * (1 - FX.u.uAR.value); return PC; };
  const put = (A, i, x, y, z, r) => { A[4 * i] = x; A[4 * i + 1] = y; A[4 * i + 2] = z; A[4 * i + 3] = r; }, tint = (A, i, c, l) => { A[4 * i] = 255 * Math.sqrt(Math.min(1, c[0])); A[4 * i + 1] = 255 * Math.sqrt(Math.min(1, c[1])); A[4 * i + 2] = 255 * Math.sqrt(Math.min(1, c[2])); A[4 * i + 3] = 255 * clamp(l, 0, 1); };
  // ================================================================ the square: a pane of clear glass, the piece of stained page inside it, lit from behind; the vote fills it with the color most trees gave
  const sq = new THREE.Group(); set.group.add(sq);
  const uSq = v4(0, 0, 0, 0), uSqC = { value: new THREE.Vector3(1, 1, 1) }, uSqG = { value: new THREE.Vector3(1, 1, 1) }, pageC = KEYS.map(k => FX.lin(OVARY3D_DATA.col[k])), ONE = OVARY3D_DATA.place.square, XRO = { unit: 1, seat: 'seat', in: 1, at: ONE.xr.at, big: ONE.xr.big, most: ONE.xr.most };
  { const w = .35, d = .011, g = new THREE.BoxGeometry(2 * w, 2 * w, 2 * d), uv = [], Pp = g.attributes.position; for (let i = 0; i < Pp.count; i++) uv.push(Pp.getX(i) / w * .5 + .5, .5 - Pp.getY(i) / w * .5); g.setAttribute('aUv', new THREE.Float32BufferAttribute(uv, 2));
    const m = FX.solid(set, { geo: g, map: MODELS.tex('grove', 'square'), rough: .1, uniforms: Object.assign({ uSq, uSqC, uSqG, uSqM: { value: MODELS.tex('grove', 'square-mask') } }, AIR), head: 'uniform sampler2D uSqM; uniform vec4 uSq; uniform vec3 uSqC, uSqG; varying float vEd;\n' + AIRG, move: 'vEd = abs(normal.z) < 0.5 ? 1.0 : 0.0;', body: `{
  vec2 q = abs(vUv - 0.5) * 2.0; float ed = max(q.x, q.y), px = fwidth(ed) + 1e-4, inn = smoothstep(0.905 + px, 0.905 - px, ed), rim = smoothstep(0.970 - px, 0.985, ed); vec3 Rf = reflect(-V, m.n);
  // the page in it, from the middle outwards: its light, then the color of the vote over it, the drawing still to be read; the thing itself (uSqM) keeps most of the light
  vec2 at2 = (clamp((vUv - 0.5) / 0.905 + 0.5, 0.008, 0.992) + uSq.zw) * 0.5; float mk = smoothstep(0.15, 0.85, texture2D(uSqM, at2).r); vec3 t = texture2D(uMap, at2).rgb, own = pow(t, vec3(2.2)) * 1.04; t *= t; t = mix(vec3(dot(t, vec3(0.3, 0.55, 0.15))), t, 0.80); float back = 0.62 + 0.30 * exp2(-dot(q, q) * 1.1), k = uSq.y, lum = dot(t, vec3(0.25, 0.6, 0.15));
  float thru = smoothstep(0.05, 0.62, lum); vec3 dyed = (uSqC * (0.030 + 0.78 * thru + 0.66 * thru * thru) + t * (0.10 + 0.08 * thru)) * (0.62 + 0.62 * exp2(-dot(q, q) * 1.5)) * mix(0.50, 1.0, mk), page = mix(t * back, dyed, k);
  // as the page shows it, while it has only just left it (uSq.x): the same light on the screen
  own = mix(own, mix(vec3(dot(own, vec3(0.3, 0.5, 0.2))) * uSqG * 1.5, uSqG * 1.04, 0.35), 0.90 * k) * 0.80; own = min(pow(own, vec3(0.4545)), vec3(0.985)); { vec3 a = 6.2 * (1.0 - own), b = 0.5 - 1.7 * own; own = (sqrt(b * b + 0.24 * a * own) - b) / (2.0 * a); } page = mix(page, own, uSq.x);
  // the glass round it: what is behind, a little darker, a line of light where the page ends, its ground edge full of light
  vec3 clear = gSky(refract(-V, m.n, 0.75)) * 0.62 + mix(vec3(0.020, 0.042, 0.046), uSqC * 0.16, k); clear += mix(vec3(0.16, 0.24, 0.24), uSqC * 0.8, k) * exp2(-abs(ed - 0.918) * 60.0) * 0.5;
  vec3 gl = mix(vec3(0.42, 0.66, 0.66) * (0.35 + 0.45 * vUv.x + 0.35 * (1.0 - vUv.y)), uSqC * 1.5, k); vec3 c = mix(mix(clear, page, inn), gl, max(rim * 0.55, vEd));
  { float f = 1.0 - max(dot(m.n, V), 0.0); f = 0.04 + 0.96 * f * f * f * f * f; c += textureLod(uEnv, Rf, 0.5).rgb * f * vec3(0.5, 0.7, 0.9) * 0.8; }
  { float grown = 1.0 - uSq.x; if (grown < 0.999 && (vEd > 0.5 || ed > mix(0.905, 1.0, grown))) discard; }   // (the glass grows out round the picture)
  float al = max(uA, step(0.001, uSq.x)); if (uAR > 0.5) { gl_FragColor = vec4(fxFin(c) * al, al); return; } vec4 A = mix(gAir(vV + vP, vP), vec4(0.0, 0.0, 0.0, 1.0), uSq.x); gl_FragColor = vec4(fxFin(mix(vBk, c * A.a + A.rgb, al)), 1.0); return; }` });
    const e = new THREE.Mesh(g, m); e.frustumCulled = false; e.renderOrder = 7; sq.add(e); }

  // ================================================================ a frame
  const LATE = Float32Array.from({ length: NT }, (_, i) => (i ? (i * .6180339) % 1 : .12)), WARM = [1, .88, .64], EMBER = [1, .60, .26], MIXC = [0, 0, 0];
  const legAt = (T, i, u, end) => { const f = T.forks[i], n = f.length + 1, k = Math.min(n - 1, Math.floor(u * n)), q = u * n - k, a = k ? f[k - 1] : 0, b = k < f.length ? f[k] : end; return a + (b - a) * smooth(clamp(q * 1.12, 0, 1)); };
  // your own floor: in a headset the ground lies at your real one, whatever your height
  const down = () => (typeof XR !== 'undefined' && XR.on && GL.world && GL.rig ? clamp(GL.rig.position.y / Math.max(.2, GL.world.scale.y), .8, 2) : EYE);
  const seated = () => (typeof XR !== 'undefined' && XR.on) || (typeof GL !== 'undefined' && !!GL.seat);   // (GL.seat: the tools' pictures from the headset's seat, src/pages.mjs)
  function update(S, t) {
    set.group.position.set(0, -down(), BACK); if (seated()) { AIR.uMist.value.set(.030, .26, .30, 0); AIR.uMoon.value.w = 2.3; } else   // (before the page the lens sees a small piece of the night: the glow is as narrow in it, the mist thinner, the far trees dark)
       { AIR.uMist.value.set(.020, .24, .15, .68); AIR.uMoon.value.w = 1.6; }
    const come = clamp(S.grove_in, 0, 1), beads = clamp(S.grove_beads, 0, 1), climb = clamp(S.grove_climb, 0, 1), vote = clamp(S.grove_vote, 0, 1), kind = clamp(Math.round(S.grove_kind), 0, 3), V = VOTE[kind];
    // the square: it comes from where the page's one square stood, grows and stays, swaying a very little; the way back is the same
    { const q = smooth(come), w = q * q, k = kind, z0 = ONE.at[2] - BACK + .006; sq.position.set(lerp(ONE.at[0], SQ[0], q), lerp(ONE.at[1] + down(), SQ[1], q) + .34 * Math.sin(3.1416 * q) * (1 - q) + w * .012 * Math.sin(t * .8), lerp(z0, SQ[2], q)); sq.rotation.set(w * (.02 * Math.sin(t * .6) - .05) - .30 * Math.sin(3.1416 * q), w * .06 * Math.sin(t * .45) + .22 * Math.sin(3.1416 * q), w * .012 * Math.sin(t * .7)); sq.scale.setScalar(lerp(ONE.at[3] / (.7 * .905), 1, q)); sq.visible = true;
      const j = 1 - smooth(clamp(come / .8, 0, 1)); uSq.value.set(j, smooth(clamp((vote - .73) / .22, 0, 1)), k % 2, kind >> 1); uSqC.value.fromArray(kindC[k]); uSqG.value.fromArray(pageC[k]); XRO.in = q; }
    uStr.value.set(1.0 * smooth(clamp(beads / .62, 0, 1)) + (beads > 0 ? .0001 : 0), 1 - smooth(clamp((climb - .1) / .35, 0, 1)), 0, 0);
    let pool = 0; const pc = AIR.uPoolC.value; pc.set(0, 0, 0);
    for (let i = 0; i < NT; i++) {
      const T = I.trees[i], k = V[i], w = 4 * i + k, tot = TOT[w], J = uJ.value[i], C = uJC.value[i], col = kindC[k], fall = clamp((beads - .60 - .16 * LATE[i]) / .22, 0, 1);
      const u = clamp((climb - LATE[i] * .20) / (.76 - .08 * LATE[(i + 7) % NT]), 0, 1), s = u > 0 ? legAt(T, END[w], u, tot) : 0, open = smooth(clamp((climb - LATE[i] * .20 - (.76 - .08 * LATE[(i + 7) % NT]) + .02) / .10, 0, 1));
      const vd = clamp((vote - LATE[i] * .12) / .26, 0, 1), down = tot + .05 - (tot + .15) * vd * (.35 + .65 * vd), vg = clamp((vote - .24 - LATE[i] * .12) / .36, 0, 1), sett = smooth(clamp((vg - .9) / .1, 0, 1));
      J.set(climb > 0 || fall >= 1 ? END[w] : -1, climb > 0 ? s : 0.02, vote > 0 ? down : 99, 1); C.set(col[0], col[1], col[2], open);
      // the bud
      { const o = 8 * (T.from + END[w]), q = clamp(.052 + .010 * Math.hypot(T.x, T.z - .5), .06, .11); put(FL.at.array, i, leaf[o] - leaf[o + 4] * .03, leaf[o + 1] - leaf[o + 5] * .03, leaf[o + 2] - leaf[o + 6] * .03, q); put(FL.dir.array, i, leaf[o + 4], leaf[o + 5] + .15, leaf[o + 6], i * 1.7); const A = FL.col.array; A[4 * i] = col[0]; A[4 * i + 1] = col[1]; A[4 * i + 2] = col[2]; A[4 * i + 3] = open;
        put(gP, NT + i, leaf[o] + leaf[o + 4] * .02, leaf[o + 1] + leaf[o + 5] * .02, leaf[o + 2] + leaf[o + 6] * .02, 3.6 * q); tint(gC, NT + i, col, .36 * open); }
      // the spark: it falls from the string to the foot, then climbs
      if (fall > 0 && fall < 1) { strAt(.22 + .76 * ((i * .381966) % 1)); const q = fall * fall, x = lerp(PC[0], T.x, q), y = lerp(PC[1], T.y + .06, q) + .5 * fall * (1 - fall), z = lerp(PC[2], T.z, q); put(gP, i, x, y, z, .075); tint(gC, i, EMBER, .6); put(oP, i, x, y, z, .009); tint(oC, i, WARM, 1); }
      else if (fall >= 1 && u < 1) { onWay(i, k, Math.max(s, .05)); put(gP, i, PC[0], PC[1], PC[2], .085); tint(gC, i, EMBER, .5); put(oP, i, PC[0], PC[1], PC[2], .0075); tint(oC, i, WARM, 1); }
      else { put(gP, i, 0, -9, 0, 0); put(oP, i, 0, -9, 0, 0); }
      // the vote: down inside the glass, then over the ground, then its place in the pool
      if (vg > 0) { const e = REST[i], w = smooth(vg); run(i, w); const x = PC[0] + sett * .022 * Math.sin(t * .31 * e[3] + e[4]), z = PC[2] + sett * .022 * Math.cos(t * .27 * e[3] + 2 * e[4]), y = PC[1] + .02 + sett * (e[2] + .010 * Math.sin(t * .5 + e[4])), br = lerp(1, .62 + .22 * Math.sin(t * .7 * e[3] + 3 * e[4]), sett);
        put(oP, NT + i, x, y, z, lerp(.0095, .0050 + .0022 * e[3], sett)); tint(oC, NT + i, col, br); put(gP, 2 * NT + i, x, y + .008, z, lerp(.10, .042 + .020 * e[3], sett)); tint(gC, 2 * NT + i, col, lerp(.8, .42, sett) * br); put(lay.p.array, NT + i, x, 0, z, .34 * (1 - sett)); tint(lay.c.array, NT + i, col, 1 - sett); }
      else if (vd > 0) { onWay(i, k, Math.max(.03, down)); put(gP, 2 * NT + i, PC[0], PC[1], PC[2], .11); tint(gC, 2 * NT + i, col, .6); put(oP, NT + i, 0, -9, 0, 0); put(lay.p.array, NT + i, 0, -9, 0, 0); }
      else { put(gP, 2 * NT + i, 0, -9, 0, 0); put(oP, NT + i, 0, -9, 0, 0); put(lay.p.array, NT + i, 0, -9, 0, 0); }
      { const warm = fall >= 1 ? .30 + .7 * Math.exp(-s * 2.2) : fall * fall * fall * .6, gone = smooth(clamp((vd - .6) / .4, 0, 1)); put(lay.p.array, i, T.x, 0, T.z, .62); MIXC[0] = lerp(WARM[0], col[0], gone); MIXC[1] = lerp(WARM[1], col[1], gone); MIXC[2] = lerp(WARM[2], col[2], gone); tint(lay.c.array, i, MIXC, warm * (1 - .55 * gone)); }
      // and small ones keep drifting in after them, each from its tree, each in the color of its vote
      for (let m = 0; m < 2; m++) { const j = 3 * NT + 2 * i + m, o = 2 * NT + 2 * i + m, ph = (t * (.055 + .02 * LATE[(i + 5 * m) % NT]) + .5 * m + LATE[(3 * i + 11) % NT]) % 1, a = sett * smooth(clamp(ph * 6, 0, 1)) * smooth(clamp((1 - ph) * 5, 0, 1)); if (a > .004) { run(i, .04 + .93 * smooth(ph)); const y = PC[1] + .015 + .05 * Math.sin(3.1416 * ph) * (.4 + LATE[(i + m) % NT]); put(gP, j, PC[0], y, PC[2], .045); tint(gC, j, col, .46 * a); put(oP, o, PC[0], y, PC[2], .0042); tint(oC, o, col, a); } else { put(gP, j, 0, -9, 0, 0); put(oP, o, 0, -9, 0, 0); } }
      pool += sett / NT; pc.x += col[0] * sett / NT; pc.y += col[1] * sett / NT; pc.z += col[2] * sett / NT;
    }
    AIR.uPoolP.value.w = pool * 1.05; { const m = Math.max(pc.x, pc.y, pc.z, 1e-3); MIXC[0] = pc.x / m; MIXC[1] = pc.y / m; MIXC[2] = pc.z / m; put(lay.p.array, 2 * NT, POOL[0], 0, POOL[2], pool > 0 ? 1.15 : 0); tint(lay.c.array, 2 * NT, MIXC, pool); } FL.at.needsUpdate = FL.dir.needsUpdate = FL.col.needsUpdate = true; lay.p.needsUpdate = lay.c.needsUpdate = true; glow.sent(); orb.sent();
  }
  return Object.assign(set, {
    mood: { top: '#03070d', low: '#030606', pool: '#1c3d47', size: 2, up: 0 },
    params: { grove_in: 0, grove_beads: 0, grove_climb: 0, grove_vote: 0, grove_kind: 3 },
    update,
    anchors: { center: [0, EYE, -2.1], square: [SQ[0], SQ[1] + .36, SQ[2]], tree: [I.trees[0].x - .1, 1.55, I.trees[0].z], pool: [POOL[0], .30, POOL[2]], numbers: [.95, 2.32, -2.25] },
    labels: [],
    // (first: the page's `one`; seat: where you sit in a headset, between the trunks; one unit is one metre)
    cam: { default: [-7, 5, 5.6, .12, -.10, -0.1], square: [-7, 4, 4.6, .12, -.10, -0.1], first: OVARY3D_DATA.place.view.one, wide: [-7, 5, 5.6, .12, -.10, -0.1], vote: [-4, 8, 5.6, .05, -.30, -0.1], tree: [-14, -3, 3.3, .75, .12, 0.2], crown: [0, -12, 1.6, 1.1, .75, 0.38], pool: [-4, 10, 4.3, 0, -.45, -0.1], seat: [0, 0, .1, 0, 0, 1.9] },
    xr: XRO,
    controls: [],
    explore: () => ({ grove_in: 1, grove_beads: 1, grove_climb: 1, grove_vote: 1 }),
    api: () => ({ kinds: KEYS, votes: k => VOTE[k].reduce((n, v) => { n[v]++; return n; }, [0, 0, 0, 0]) }),
  });
};
SETS.grove.prep = ms => MODELS.prep('grove', ms);
