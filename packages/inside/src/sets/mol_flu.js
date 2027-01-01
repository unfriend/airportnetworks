// What the virus's place at the cell's door gets from us (the set is the flu story's own, packages/infection/src/sets/virus.js; src/wings/nose.mjs puts this in): the net of actin close under the skin,
// and a few proteins in the clear cell instead of thousands. Pieces are laid end to end; lengths nm. The slime's threads over the skin: NOSESHORE.threads.
const FLU = (() => {
  const q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), d = new THREE.Vector3(), rnd = s => () => { s = Math.imul(s, 48271) % 2147483647; return (s & 0xffffff) / 16777216; };
  const piece = (geo, a, b, tint) => { d.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(); q.setFromUnitVectors(up, d); return { geo, at: [a[0], a[1], a[2], 1], q: [q.x, q.y, q.z, q.w], tint }; };
  // (that story's actin is green: the same, in the section's cream)
  const worn = new Map(), cream = g => { let o = worn.get(g); if (o) return o; o = new THREE.BufferGeometry(); for (const k in g.attributes) o.setAttribute(k, g.attributes[k]); o.setIndex(g.index); o.userData = g.userData; const a = g.attributes.aCol, A = a.array.slice(), n = a.count, l = i => A[4 * i] + A[4 * i + 1] + A[4 * i + 2]; let m = 0; for (let i = 0; i < n; i++) m += l(i) / n; for (let i = 0; i < n; i++) { const q = Math.pow(l(i) / m, 1.3); for (let k = 0; k < 3; k++) A[4 * i + k] = Math.min(255, [226, 168, 134][k] * q); } o.setAttribute('aCol', new THREE.BufferAttribute(A, 4, true)); worn.set(g, o); return o; };
  // threads that branch at 70 degrees (Arp2/3), all within some 70 nm of the skin (y 0), behind the cut (z 0) and clear of the place under the virus
  function cortex(geo, step) {
    const r = rnd(911), out = [], go = (x, y, z, a, b, n, deep, id) => {
      for (let k = 0; k < n; k++) { a += (r() - .5) * .08; b += (r() - .5) * .06 + (y > -20 ? -.05 : y < -58 ? .05 : 0); const e = [x + step * Math.cos(a) * Math.cos(b), y + step * Math.sin(b), z + step * Math.sin(a) * Math.cos(b)]; if (e[2] > -6 || e[1] > -10 || e[2] < -27) break; const s = 1 - .15 * r(); out.push(piece(cream(geo(z)), [x, y, z], e, [255 * s, 255 * s, 255 * s, 255 * ((id * .37) % 1)])); if (deep < 2 && k && r() < .3) go(x, y, z, a + (r() < .5 ? 1.22 : -1.22), b + (r() - .5) * .3, 2 + Math.floor(3 * r()), deep + 1, id + .5 + k); [x, y, z] = e; } };
    for (let i = 0; i < 26; i++) go((r() - .5) * 620, -12 - 40 * Math.pow(r(), 1.4), -8 - 16 * r(), (r() < .5 ? 0 : 3.1416) + .9 * (r() - .5), (r() - .5) * .25, 4 + Math.floor(6 * r()), 0, i); return out;
  }
  // what fills the cell under its skin, in a layer some forty nanometres deep before the picture of it (which draws back for it): proteins and ribosomes by that story's tiles, in the section's own colours; and few outside, in the slime.
  // list of [x, y, z, size, colour (0 to 255, the square root of its light), tile, when it comes (0 to 1)]; T: the tiles' sizes
  function crowd(T) {
    const r = rnd(2221), out = [], C = [[.60, .235, .195], [.50, .200, .215], [.70, .40, .285], [.42, .150, .180], [.66, .32, .28], [.78, .52, .39]], c = (i, q) => C[i].map(v => 255 * Math.sqrt(v * q)), KIND = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 15];
    const FLOOR = [214, 158, 140], low = (v, y) => v.map((q, i) => q + (FLOOR[i] * .92 - q) * Math.min(.84, .52 + .32 * Math.max(0, -y - 40) / 160));      // (in the floor's own colour, the more so the further down: they lie in what they swim in, and are no stones before it)
    for (let i = 0; i < 430; i++) { const big = i < 13, k = big ? i % 2 : KIND[Math.floor(Math.pow(r(), .75) * 11)], s = T[k], x = 520 * (r() + r() - 1), y = (big ? -12 : -6) - s - (big ? 90 : 330) * Math.pow(r(), 1.5), z = -s * .5 - 6 - 13 * r(), thin = !big && y < -90 && r() < .45; const colour = low(big ? [158, 96, 100].map(v => v * (.88 + .12 * r())) : c(Math.floor(r() * 6), .46 + .30 * r()), y), late = r(); if (thin) continue; out.push([x, y, z, s, ...colour, k, Math.min(.99, .10 + Math.hypot(x, y) / 560 + .15 * late)]); }
    for (let i = 0; i < 26; i++) { const k = 12 + i % 3, z = -30 - 330 * r(), y = 60 + 200 * r(), x = (r() - .5) * (520 - z * .6), q = .75 + .25 * r(); out.push([x, y, z, T[k], 226 * q, 178 * q, 152 * q, k, r()]); }
    return out;
  }
  return { cortex, crowd };
})();
// The ground where the virus lands: the cell's own bristles (microvilli, a tenth of a micrometre thick, no two alike) crowded between the hairs, all of them furred with sugars, and in the cut itself the hairs that
// stand on the feet the picture shows (data/ns_cut.bin, feet): cut open as far as they lie in the plane, whole where they bend back behind it, beating as that story's do (NOSELAWN.SWELL). In the cut's frame, micrometres.
//   make(set, L, feet, U, clear)   in pieces: { all, update(unit) }   (clear: places to keep free, [x, z] by twos)
const NOSESHORE = {
  GRAIN: { value: null },      // (that skin close to, `studs`: the crowd under the cell's own skin wears it too, sets/ns_cut.js)
  ON: { value: 0 },      // (how much of the lawn's own bristles round the spot give way to these: the wing's edit of sets/carpet.js reads it)
  TUBE: `
attribute vec4 iA, iB; uniform highp sampler2D uBeatT, uCells; uniform float uCalm; uniform vec3 uShow; varying highp vec3 vV; varying vec3 vN; varying vec4 vA, vB; varying highp float vZ;
FX_HEAD
POSED
// (the middle line at s, 0 to 1: a hair by that story's table of the stroke, nearly at rest close to; a bristle leans, and trembles a little)
float there = 1.0;
highp vec3 line(float s) {
if (iB.w > 1.5) { vec4 c = textureLod(uCells, vec2(iA.x, -iA.y) / 256.0, 0.0); float e = 1.0 - min(c.z * 1.7, 1.0), f = clamp((c.w - 0.58) * 3.0, 0.0, 1.0); there = step(0.35, f);   // (on the low dome of a cell full of slime: as that story's ground has it, the wing's edits)
  return vec3(iA.x, f * 1.15 * sqrt(max(1.0 - e * e, 0.0)) * smoothstep(3.0, 9.0, length(iA.xy)) * smoothstep(0.0, 1.6, -iA.y) - 0.03, iA.y) + vec3(iB.x * s, s, iB.y * s) * iA.w; }
if (iB.w > 0.5) { vec2 r0 = iA.xy, sw = swell(r0); sw.y *= mix(1.0, 0.10, uCalm); float ph = sw.x + 0.17 * (iB.z - 0.5); vec2 lean = mix(1.0, 0.25, uCalm) * 0.12 * iB.xy; vec3 b = textureLod(uBeatT, vec2(ph, (s * 16.0 + 0.5) / 17.0), 0.0).xyz;
  vec3 q = mix(mix(vec3(lean.x * s * (0.35 + 0.65 * s), s, lean.y * s), posed(r0, s, iB.z, iB.x), 0.85 * uCalm), b + vec3(lean.x, 0.0, lean.y) * 0.45 * s, sw.y); float y = s * iA.w; q.z = min(q.z, 0.0) * smoothstep(0.05, 0.4, s); return vec3(r0.x, -0.03, r0.y) + q * iA.w; }
return vec3(iA.x, -0.02, iA.y) + vec3((iB.xy + 0.05 * vec2(sin(uT * 1.7 + iB.z * 40.0), sin(uT * 1.3 + iB.z * 60.0))) * s * (0.25 + 0.75 * s), s).xzy * iA.w; }
void main() {
float R = iA.z * uShow.x, H = iA.w, y = min(position.y, 1.0) * (H - iA.z) / H, a = position.x; highp vec3 c = line(y), c1 = line(y + 0.02), T = normalize(c1 - c), X = normalize(cross(T, vec3(0.0, 0.0, 1.0))), Y = cross(X, T); float over = max(position.y - 1.0, 0.0) * 1.5708, up = y * H, foot = exp(-up / (0.35 * iA.z));
bool hair = iB.w > 0.5 && iB.w < 1.5; R *= there; R *= hair ? (1.0 - 0.20 * exp(-pow((up - 0.085) / 0.07, 2.0)) + 0.30 * exp(-up / 0.022)) * (1.0 - 0.18 * y * y) : (1.0 + 0.55 * foot) * (1.0 - 0.10 * y); foot *= hair ? 0.25 : 1.0; vec3 o = X * cos(a) + Y * sin(a), n = o * cos(over) + T * sin(over); n = normalize(mix(n, vec3(0.0, 1.0, 0.0), 0.8 * foot)); highp vec3 p = c + o * (R * cos(over)) + T * (R * sin(over));
#ifdef FUR
{ float k = position.z, l = aFur.x * uShow.y, e = floor(k * 0.5), b = k - 2.0 * e; vec3 d = normalize(n + 0.8 * (X * cos(aFur.y) + T * sin(aFur.y))), d2 = X * sin(aFur.y * 3.0) + T * cos(aFur.y * 5.0), sd = normalize(cross(d, vec3(0.2, 0.3, 1.0))); p += d * (l * 0.5 * e) + d2 * (l * 0.34 * e * e * 0.5) + sd * (e > 1.5 ? 0.0 : (b - 0.5) * uShow.z * (1.0 - 0.3 * e)); }
#endif
float free = hair ? 0.17 * smoothstep(-0.03, 0.13, up) : 0.0; vZ = hair ? -1.0 : p.z; p.z = min(p.z, free); p.y += hill(iA.xy);   // (a hair of the cut's own row: out of the barrel the picture shows, through a short neck, it stands whole, its full length)
 vA = vec4(cos(a) * cos(over), up + R * over, iA.y, R); vB = vec4(iB.z, hair ? 1.0 : 0.0, clamp((up + R * sin(over)) / H, 0.0, 1.0), position.z);
mat4 M = uSI * modelMatrix; vN = n; highp vec3 P = (M * vec4(p, 1.0)).xyz; vV = fxEye() - P; gl_Position = fxClip(P);
}
`,
  FRAG: `
uniform sampler2D uGrain; uniform vec3 uShow; varying highp vec3 vV; varying vec3 vN; varying vec4 vA, vB; varying highp float vZ;
FX_HEAD
void main() {
highp float d = length(vV); vec3 V = vV / d; bool hair = vB.y > 0.5; float h = vB.z, back = exp2(vA.z * 0.55); vec3 n = normalize(vN), c;
#ifdef FUR
c = mix(vec3(0.70, 0.37, 0.29), vec3(0.96, 0.68, 0.52), min(vB.w * 0.3, 1.0)) * (0.85 + 0.3 * vB.x); if (vZ > 0.004) discard; float g = 0.2;
#else
vec2 gu = vec2(asin(clamp(vA.x, -1.0, 1.0)) * vA.w, vA.y) * 2.6 + vB.x * vec2(7.0, 3.0); vec4 t = texture2D(uGrain, gu), t2 = texture2D(uGrain, gu.yx * 3.1 + 0.37); float l = 0.5 + 0.9 * (t.z - 0.42) + 0.5 * (t2.z - 0.42), g = 0.42; { vec3 X = normalize(cross(vec3(0.0, 1.0, 0.0), vec3(0.0, 0.0, 1.0)) - n * n.x), Y = cross(n, X); vec2 q = (t.xy * 2.0 - 1.0) * 0.9 + (t2.yx * 2.0 - 1.0) * 0.5; n = normalize(n + (X * q.x + Y * q.y) * 0.55 * uShow.z); }
c = hair ? mix(vec3(0.62, 0.235, 0.185), vec3(0.93, 0.545, 0.43), smoothstep(0.0, 0.8, h)) : mix(vec3(0.66, 0.285, 0.225), vec3(0.90, 0.52, 0.41), smoothstep(0.1, 1.0, h)); c *= (0.80 + 0.30 * vB.x) * mix(1.0, 0.70 + 0.60 * l, uShow.z); if (!hair) c = mix(c, c * vec3(0.94, 0.62, 0.74), uShow.z * smoothstep(0.62, 0.80, t.a) * 0.7);
#endif
float cut = 0.0;
#ifndef FUR
if (vZ > 0.0) {   // the cut face: a double skin, in a hair nine pairs of staves about two in the middle, laid, close to, of rows of beads, in a bristle a sheaf of threads
  cut = 1.0; n = vec3(0.0, 0.0, 1.0); float a = abs(vA.x), px = max(fwidth(vA.x), 1e-4), f = 1.0 - smoothstep(0.06, 0.20, px); g = 0.35; float lim = sqrt(max(1.0 - pow(vA.z / vA.w, 2.0), 0.05)), e = (lim - a);
  vec3 in1 = vec3(0.66, 0.33, 0.27) * (0.72 + 0.5 * l); c = in1;
  if (hair) { float st = smoothstep(0.62 - px, 0.62 + px, a) * smoothstep(0.84 + px, 0.84 - px, a), mid = smoothstep(0.045 - px, 0.045 + px, a) * smoothstep(0.17 + px, 0.17 - px, a), hole = smoothstep(0.035 + px, 0.0, abs(a - 0.73)); c = mix(c, vec3(0.40, 0.130, 0.235) * (0.8 + 0.4 * l), max(st * (1.0 - 0.6 * hole * f), 0.85 * mid)); { float fine = (1.0 - smoothstep(0.003, 0.006, px)) * max(st, mid); c *= 1.0 + fine * (0.16 * cos(a * 150.0) + 0.20 * cos(vA.y * 1496.0 + a * 40.0)); } float tick = abs(fract(vA.y / 0.032) - 0.5) * 2.0; c = mix(c, vec3(0.80, 0.50, 0.42), 0.5 * f * smoothstep(0.55, 0.85, tick) * smoothstep(0.20, 0.26, a) * smoothstep(0.62, 0.56, a)); }
  else { float s = 0.5 + 0.5 * cos(vA.x * 26.0); c = mix(c, vec3(0.88, 0.62, 0.48), 0.75 * mix(0.5, s, f) * smoothstep(0.72, 0.60, a)); c *= 1.0 + 0.16 * (1.0 - smoothstep(0.007, 0.013, px)) * smoothstep(0.72, 0.60, a) * cos(vA.y * 1142.0 + vA.x * 13.0); }
  float skin = smoothstep(0.16 + px, 0.10, e); c = mix(c, vec3(0.90, 0.60, 0.48), skin); c = mix(c, vec3(0.42, 0.14, 0.13), f * smoothstep(0.025 + px, 0.0, abs(e - 0.085))); }
#endif
vec3 N = normalize(uTurn * n); float k = dot(N, uKey), nv = clamp(dot(N, V), 0.0, 1.0), low = cut > 0.5 ? 1.0 : mix(hair ? 0.50 : 0.34, 1.0, smoothstep(0.0, hair ? 0.35 : 0.6, h)) * mix(0.45, 1.0, back);
vec3 E = uKeyC * (0.62 * pow(clamp(0.5 + 0.5 * k, 0.0, 1.0), 1.7) * low) + vec3(0.34, 0.24, 0.215) * ((0.6 + 0.4 * N.y) * low) + vec3(0.10, 0.034, 0.024); if (cut < 0.5) E *= 0.42 + 0.66 * sqrt(nv);
c = c * E + (cut > 0.5 ? vec3(0.0) : mix(vec3(0.62, 0.27, 0.20), vec3(1.0, 0.66, 0.50), uShow.z * 0.6) * (pow(1.0 - nv, 2.5) * (0.40 + 0.35 * uShow.z) * low));   // (light that comes through where it is thin)
gl_FragColor = done(wetted(c, N, V, uKey, g, 0.7), V, d, 0.02);
}
`,
  // the slime between the bristles, close to: clear threads, each one smooth strand of uneven thickness that runs from one side to the other behind the virus and over it, never before it, and here and there one leaves
  // another and joins the next, thickest where they meet (drawn after pictures of the slime on such cells, where it is a net of threads some ten to forty nanometres thick; which way each runs is ours). One mesh, seen through; micrometres
  THREAD: `
attribute vec4 iMid; attribute vec2 iTurn; attribute vec3 iAlong; uniform vec3 uShow; varying highp vec3 vV; varying vec3 vN; varying vec2 vS;
FX_HEAD
void main() {
highp vec3 c = iMid.xyz; c += 0.007 * vec3(sin(uT * 0.31 + c.x * 5.0 + c.y * 3.0), sin(uT * 0.24 + c.x * 7.0), sin(uT * 0.27 + c.y * 6.0)); vec3 T = normalize(iAlong), X = normalize(cross(T, vec3(0.13, 0.96, 0.24))), Y = cross(X, T), o = X * cos(iTurn.x) + Y * sin(iTurn.x); mat4 M = uSI * modelMatrix; vN = o; vS = vec2(iTurn.y, iMid.w);
highp vec3 P = (M * vec4(c + o * (iMid.w * uShow.x), 1.0)).xyz; vV = fxEye() - P; gl_Position = fxClip(P);
}
`,
  CLEAR: `
uniform vec3 uShow; varying highp vec3 vV; varying vec3 vN; varying vec2 vS;
FX_HEAD
void main() {
highp float d = length(vV); vec3 V = vV / d, N = normalize(uTurn * normalize(vN)), H = normalize(uKey + V); float nv = clamp(dot(N, V), 0.0, 1.0), rim = 1.0 - nv, s = clamp(dot(N, H), 0.0, 1.0), e = rim * rim * (1.0 - smoothstep(0.93, 1.0, rim) * 0.5), glint = pow(s, 48.0) + 0.22 * pow(s, 9.0), a = clamp(0.17 + 0.66 * e + 0.75 * glint, 0.0, 0.92) * vS.x * uShow.y;   // (clear: one looks through its middle, its rims catch the light, and along its back lies the lamp's glint)
vec3 c = mix(vec3(0.66, 0.36, 0.29), vec3(0.98, 0.76, 0.64), e) * (0.62 + 0.38 * N.y) + uKeyC * (0.42 * glint); gl_FragColor = done(c, V, d, 0.02) * a;
}
`,
  * threads(rnd) {
    const P = [], T = [], W = [], I = [], lines = [], sides = 6, lay = (C, r0, ends) => {   // C: corners of its middle line; r0: how thick; ends: whether it grows out of another at its ends
      const n = (C.length - 3) * 7 + 1, base = P.length / 4, a0 = 6.28 * rnd(), a1 = 6.28 * rnd(); for (let i = 0; i < n; i++) { const k = Math.min(C.length - 4, Math.floor(i / 7)), u = i / 7 - k, [a, b, c, d] = [C[k], C[k + 1], C[k + 2], C[k + 3]], at = q => .5 * (2 * b[q] + (c[q] - a[q]) * u + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * u * u + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * u * u * u), go = q => .5 * ((c[q] - a[q]) + 2 * (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * u + 3 * (3 * b[q] - a[q] - 3 * c[q] + d[q]) * u * u), v = i / (n - 1), end = Math.min(v, 1 - v) * (n - 1), r = r0 * (1 + .30 * Math.sin(i * .37 + a0) + .20 * Math.sin(i * .83 + a1)) * (ends ? 1 + 1.3 * Math.exp(-end / 1.8) : 1), show = ends ? Math.min(1, .15 + end / 3) : 1;
        for (let s = 0; s <= sides; s++) { P.push(at(0), at(1), at(2), r); T.push(go(0), go(1), go(2)); W.push(6.28319 * s / sides, show); if (i && s < sides) { const e = base + (i - 1) * (sides + 1) + s, f = e + sides + 1; I.push(e, f, e + 1, e + 1, f, f + 1); } } } };
    const far = (x, y, z) => { const a = y - .08, b = z - .02, l = Math.hypot(x, a, b) || 1, k = l < .150 ? .150 / l : 1; return [x * k, Math.max(.045, .08 + a * k), Math.min(-.045, .02 + b * k)]; };   // (round the virus, not through it)
    for (let i = 0; i < 9; i++) { const z = -.09 - .60 * Math.pow((i + .8 * rnd()) / 9, 1.15), wide = .34 - .62 * z, C = []; let x = -wide - .1, y = .13 + (.46 - .25 * z) * rnd(), dy = 0, Z = z, dz = 0; while (x < wide + .2) { C.push(far(x, y, Z)); dy = .55 * dy + .15 * (rnd() - .5) + (y < .10 ? .05 : y > .62 ? -.05 : 0); dz = .5 * dz + .10 * (rnd() - .5) + .3 * (z - Z); x += .075 + .05 * rnd(); y = Math.max(.05, y + dy); Z += dz; } lines.push(C); lay(C, .0050 + .0055 * rnd() * rnd() + .0015 * rnd(), false); yield; }
    for (let i = 0; i < 12; i++) { const k = Math.floor(rnd() * 8), A = lines[k], B = lines[Math.min(8, k + 1 + Math.floor(1.4 * rnd()))], a = 2 + Math.floor((A.length - 8) * rnd()), p = A[a], b = B.reduce((m, e, j) => (j > 1 && j < B.length - 2 && Math.abs(e[0] - p[0] - .11) < Math.abs(B[m][0] - p[0] - .11) ? j : m), 2), q = B[b], back = A[a - 1], on = B[b + 1], mid = f => [0, 1, 2].map(c => p[c] + (q[c] - p[c]) * f + (c === 1 ? -.045 * Math.sin(3.1416 * f) : .02 * (rnd() - .5))); if (Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) > .42) continue;
      lay([back, p, far(...mid(.35)), far(...mid(.7)), q, on], .0034 + .0026 * rnd(), true); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(P.length / 4 * 3), 3)); g.setAttribute('iMid', new THREE.Float32BufferAttribute(P, 4)); g.setAttribute('iAlong', new THREE.Float32BufferAttribute(T, 3)); g.setAttribute('iTurn', new THREE.Float32BufferAttribute(W, 2)); g.setIndex(I); return g;
  },
  // a skin close to: domes of many sizes, some of them darker, side by side without a seam (r, g how it faces, b how high, a which ones are dark)
  * studs(rnd) {
    const n = 256, h = new Float32Array(n * n), w = new Float32Array(n * n), a = new Uint8Array(4 * n * n);
    for (const [much, r0, r1, up] of [[26, 18, 34, .20], [420, 3.2, 6.5, .30], [1500, 1.8, 3.2, .17]]) for (let i = 0; i < much; i++) {
      if (i % (r1 > 20 ? 2 : 100) === 0) yield; const x = rnd() * n, y = rnd() * n, r = r0 + (r1 - r0) * rnd() * rnd(), k = up * (.6 + .4 * rnd()), d = r1 < 20 && rnd() < .22 ? 1 : 0, m = Math.ceil(r);
      for (let v = -m; v <= m; v++) for (let u = -m; u <= m; u++) { const q = 1 - (u * u + v * v) / (r * r); if (q <= 0) continue; const p = ((Math.floor(y) + v + n) % n) * n + (Math.floor(x) + u + n) % n; h[p] = Math.max(h[p], up === .20 ? h[p] + k * q * q : k * Math.sqrt(q) + .5 * Math.min(h[p], .3)); if (d) w[p] = Math.max(w[p], Math.min(1, 2 * q)); }
    }
    for (let y = 0; y < n; y++, y % 32 || (yield)) for (let x = 0; x < n; x++) { const p = y * n + x, dx = h[y * n + (x + 1) % n] - h[y * n + (x + n - 1) % n], dy = h[((y + 1) % n) * n + x] - h[((y + n - 1) % n) * n + x]; for (let k = 0; k < 4; k++) a[4 * p + k] = Math.max(0, Math.min(255, k < 1 ? 127.5 - 260 * dx : k < 2 ? 127.5 - 260 * dy : k < 3 ? 255 * h[p] / .75 : 255 * w[p])); }
    const t = new THREE.DataTexture(a, n, n, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
  },
  * make(set, L, feet, U, clear) {
    const S = NOSESHORE, v1 = v => ({ value: v }), sm = PLATES.sm, all = [], ball = new THREE.Sphere(new THREE.Vector3(), 1e9), calm = v1(0); let q = 4711; const rnd = () => (q = (q * 16807) % 2147483647) / 2147483647;
    const tube = (rows, n) => { const P = [], I = []; for (const y of rows) for (let i = 0; i <= n; i++) P.push(6.28319 * i / n, y, 0); for (let j = 0; j + 1 < rows.length; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + n + 1; I.push(a, b, a + 1, a + 1, b, b + 1); } return { P, I }; };
    const fur = n => { const P = [], I = [], X = []; for (let i = 0; i < n; i++) { const a = 6.28319 * rnd(), y = i % 4 ? .12 + .88 * Math.sqrt(rnd()) : 1 + rnd(), l = .006 + .012 * rnd() * rnd() + .006 * rnd(), t = 6.28319 * rnd(), o = 5 * i; for (const k of [0, 1, 2, 3, 4]) { P.push(a, y, k); X.push(l, t); } I.push(o, o + 1, o + 2, o + 1, o + 3, o + 2, o + 2, o + 3, o + 4); } return { P, I, X }; };
    const mesh = (name, base, list, FUR) => {
      const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(base.P, 3)); if (base.X) g.setAttribute('aFur', new THREE.Float32BufferAttribute(base.X, 2)); g.setIndex(base.I); g.boundingSphere = ball;
      g.setAttribute('iA', new THREE.InstancedBufferAttribute(new Float32Array(list.flatMap(e => e.slice(0, 4))), 4)); g.setAttribute('iB', new THREE.InstancedBufferAttribute(new Float32Array(list.flatMap(e => e.slice(4, 8))), 4)); g.instanceCount = list.length;
      const show = v1(new THREE.Vector3(1, 1, 1)), m = FX.shader(set, 'shore', S.TUBE.replace('POSED', NOSELAWN.POSE).replace('attribute vec4 iA', (FUR ? 'attribute vec2 aFur; ' : '') + 'attribute vec4 iA'), S.FRAG, { head: NOSELAWN.HILL + NOSELAWN.SWELL, fhead: NOSEPLATES.AIR }, { uBeatT: NOSELAWN.BEAT, uTopT: NOSELAWN.TOPT, uCells: NOSELAWN.CELLS, uGrain: skin, uCalm: calm, uShow: show, uTurn: U.uTurn, uHaze: U.uHaze, uAir: U.uAir, uAirT: U.uAirT }, FUR ? { FUR: 1 } : undefined); m.blending = THREE.NoBlending; if (FUR) m.side = THREE.DoubleSide;
      const e = new THREE.Mesh(g, m); e.frustumCulled = false; e.visible = false; e.name = 'ns_cut ' + name; e.renderOrder = -1.5; L.g.add(e); all.push(e); return { e, g, show: show.value, list }; };
    // the hairs in the cut
    const skin = S.GRAIN; skin.value = yield* S.studs(rnd); yield; const hairs = []; for (let i = 0; i < feet.length; i += 2) hairs.push([feet[i] / 2000, .03 * feet[i + 1] / 2000, .121, 5.55 + 1.15 * rnd(), 2 * rnd() - 1, 2 * rnd() - 1, rnd(), 1]); hairs.sort((a, b) => Math.abs(a[0]) - Math.abs(b[0]));
    const H = mesh('cut hairs', tube([0, .006, .013, .020, .028, .036, .044, .054, .066, .085, .12, .18, .26, .35, .45, .55, .65, .75, .84, .92, 1, 1.4, 1.75, 1.98], 12), hairs.filter(h => Math.abs(h[0]) < 7)); yield;
    const K = mesh('cut hairs further out', tube([0, .013, .028, .044, .066, .12, .26, .45, .65, .84, 1, 1.75, 1.98], 9), hairs.filter(h => Math.abs(h[0]) >= 7)); yield;   // (never seen from close to)
    // the bristles: thick in front, thinner behind, none where the virus sits; lower about it, so that one sees it
    const put = [], taken = hairs.map(h => [h[0], h[1], .20]); for (let i = 0; i < clear.length; i += 2) taken.push([clear[i], clear[i + 1], .21]); taken.push([0, .02, .135]);
    for (let i = 0; i < 9000 && put.length < 420; i++) { const z = .035 - 5.4 * Math.pow(rnd(), 1.6), x = (rnd() * 2 - 1) * 2.75, w = .125 + .012 * -z + .05 * rnd(); if (z > -5.4 && taken.every(t => (t[0] - x) ** 2 + (t[1] - z) ** 2 > ((t[2] + w) / 2 + (t[2] > .13 && t[2] < .14 ? .035 : 0)) ** 2)) { const r = Math.hypot(x, z), out = .16 * Math.exp(-r / .5); taken.push([x, z, w]); put.push([x, z, .046 + .010 * rnd(), (.30 + .55 * rnd() * rnd() + .22 * rnd()) * (.50 + .50 * sm(.12, .75, r)), .30 * (rnd() - .5) + out * x / r, .30 * (rnd() - .5) + out * z / r - .06, rnd(), 0]); } if (i % 300 === 299) yield; }
    put.sort((a, b) => Math.hypot(a[0], a[1]) - Math.hypot(b[0], b[1])); const near = put.filter(e => Math.hypot(e[0], e[1]) < 1.1), far = put.filter(e => Math.hypot(e[0], e[1]) >= 1.1);
    const N = mesh('bristles', tube([0, .03, .09, .2, .4, .6, .8, 1, 1.25, 1.5, 1.75, 1.98], 12), near); yield; const A = mesh('bristles behind', tube([0, .08, .4, 1, 1.5, 1.98], 6), far); yield; const W = mesh('fur', fur(110), near, true); yield; const V = mesh('fur close to', fur(720), near.slice(0, 11), true); yield;
    // (and short sparse ones on the cells full of slime near by, whose bald tops lie among the hairs: their middles, from that story's data/carpet.bin, goblets)
    const tops = []; for (const [x, z, r] of NOSELAWN.FULL) for (let i = 0, n = 5 * 3.14 * r * r; i < n; i++) { const a = 2.39996 * i + .5 * rnd(), q = 1.12 * r * Math.sqrt((i + rnd()) / n), Z = z + q * Math.sin(a); if (Z < -.04) tops.push([x + q * Math.cos(a), Z, .052 + .012 * rnd(), .30 + .34 * rnd() * rnd() + .12 * rnd(), .5 * (rnd() - .5), .5 * (rnd() - .5), rnd(), 2]); } tops.sort((a, b) => Math.abs(a[0]) - Math.abs(b[0])); yield;
    const T = mesh('bristles on the slime cells', tube([0, .55, 1.4, 1.98], 3), tops); yield;
    const slime = v1(new THREE.Vector3(1, 1, 0)), sm_ = FX.shader(set, 'slime', S.THREAD, S.CLEAR, { fhead: NOSEPLATES.AIR }, { uShow: slime, uTurn: U.uTurn, uHaze: U.uHaze, uAir: U.uAir, uAirT: U.uAirT }); sm_.transparent = true; sm_.depthWrite = false; sm_.blending = THREE.CustomBlending; sm_.blendSrc = THREE.OneFactor; sm_.blendDst = THREE.OneMinusSrcAlphaFactor;
    const J = new THREE.Mesh(yield* S.threads(rnd), sm_); J.geometry.boundingSphere = ball; J.frustumCulled = false; J.visible = false; J.name = 'ns_cut slime threads'; J.renderOrder = 7; L.g.add(J); all.push(J); yield;
    const upTo = (M, r) => { let n = 0; const l = M.list; while (n < l.length && Math.hypot(l[n][0], l[n][1]) < r) n++; M.g.instanceCount = n; };
    return { all, update(unit, on) {
      T.e.visible = unit > 2.2 && unit < 17; if (T.e.visible) { T.show.set(1 - sm(13, 17, unit), 1, 0); let n = 0; while (n < tops.length && Math.abs(tops[n][0]) < 2.6 * unit + 1) n++; T.g.instanceCount = n; T.e.visible = n > 0; } const s = on ? 1 - sm(7, 8, unit) : 0, r = 4.4 * unit + .3; S.ON.value = s; calm.value = 1 - sm(2.2, 8, unit); for (const M of [H, K, N, A]) { M.e.visible = s > 0; M.show.set(M === H || M === K ? sm(.4, 1, s) : .2 + .8 * s, 1, 1 - sm(.35, .9, unit)); } { const f = s * (1 - sm(.75, 1.35, unit)); J.visible = f > 0; slime.value.set(.35 + .65 * f, f, 0); } if (s <= 0) { W.e.visible = V.e.visible = false; return; }
      upTo(H, 3.4 * unit + 1); upTo(K, 3.4 * unit + 1); K.e.visible = K.g.instanceCount > 0; upTo(N, r); upTo(A, r * (1 - .3 * sm(3.5, 5.5, unit))); A.e.visible = A.g.instanceCount > 0; const f = 1 - sm(.55, 1.0, unit), c = 1 - sm(.20, .32, unit); W.e.visible = f > 0; W.show.set(1, f, .0018 + .0045 * unit); upTo(W, 1.6 * unit + .35); V.e.visible = c > 0; V.show.set(1, c, .0009 + .0032 * unit); } };
  },
};
