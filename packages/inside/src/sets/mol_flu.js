// What the virus's place at the cell's door gets from us (the set is the flu story's own, packages/infection/src/sets/virus.js; src/wings/nose.mjs puts this in): the net of actin close under the skin,
// a few proteins in the clear cell instead of thousands, and over the skin the thin slime, its long threads winding through. Pieces are laid end to end; lengths nm.
const FLU = (() => {
  const q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), d = new THREE.Vector3(), rnd = s => () => { s = Math.imul(s, 48271) % 2147483647; return (s & 0xffffff) / 16777216; };
  const piece = (geo, a, b, tint) => { d.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(); q.setFromUnitVectors(up, d); return { geo, at: [a[0], a[1], a[2], 1], q: [q.x, q.y, q.z, q.w], tint }; };
  // (that story's actin is green: the same, in the section's cream)
  const worn = new Map(), cream = g => { let o = worn.get(g); if (o) return o; o = new THREE.BufferGeometry(); for (const k in g.attributes) o.setAttribute(k, g.attributes[k]); o.setIndex(g.index); o.userData = g.userData; const a = g.attributes.aCol, A = a.array.slice(), n = a.count, l = i => A[4 * i] + A[4 * i + 1] + A[4 * i + 2]; let m = 0; for (let i = 0; i < n; i++) m += l(i) / n; for (let i = 0; i < n; i++) { const q = Math.pow(l(i) / m, 1.3); for (let k = 0; k < 3; k++) A[4 * i + k] = Math.min(255, [226, 168, 134][k] * q); } o.setAttribute('aCol', new THREE.BufferAttribute(A, 4, true)); worn.set(g, o); return o; };
  // threads that branch at 70 degrees (Arp2/3), all within some 70 nm of the skin (y 0), behind the cut (z 0) and clear of the place under the virus
  function cortex(geo, step) {
    const r = rnd(911), out = [], go = (x, y, z, a, b, n, deep, id) => {
      for (let k = 0; k < n; k++) { a += (r() - .5) * .08; b += (r() - .5) * .06 + (y > -20 ? -.05 : y < -58 ? .05 : 0); const e = [x + step * Math.cos(a) * Math.cos(b), y + step * Math.sin(b), z + step * Math.sin(a) * Math.cos(b)]; if (e[2] > -6 || e[1] > -10 || e[2] < -44) break; const s = 1 - .15 * r(); out.push(piece(cream(geo(z)), [x, y, z], e, [255 * s, 255 * s, 255 * s, 255 * ((id * .37) % 1)])); if (deep < 2 && k && r() < .3) go(x, y, z, a + (r() < .5 ? 1.22 : -1.22), b + (r() - .5) * .3, 2 + Math.floor(3 * r()), deep + 1, id + .5 + k); [x, y, z] = e; } };
    for (let i = 0; i < 26; i++) go((r() - .5) * 620, -12 - 40 * Math.pow(r(), 1.4), -8 - 32 * r(), (r() < .5 ? 0 : 3.1416) + .9 * (r() - .5), (r() - .5) * .25, 4 + Math.floor(6 * r()), 0, i); return out;
  }
  // the slime's threads: from one side to the other, over and behind the virus, never before it
  function slime(geo, step) {
    const r = rnd(77), out = []; for (let i = 0; i < 9; i++) {
      let z = -120 - 560 * Math.pow((i + r()) / 9, 1.1), x = -(330 - .55 * z), y = 50 + (270 - .25 * z) * r(), a = (r() - .5) * .8, b = (r() - .5) * .8, da = 0, db = 0; const wide = 330 - .55 * z;
      for (let k = 0; k < 60 && x < wide; k++) { da = .72 * da + (r() - .5) * .62 - .10 * a; db = .72 * db + (r() - .5) * .62 - .09 * b + (y < 40 ? .16 : y > 430 ? -.16 : 0); a += da; b += db; const e = [x + step * Math.cos(a) * Math.cos(b), y + step * Math.sin(b), z + step * Math.sin(a) * Math.cos(b)], m = [(x + e[0]) / 2, (y + e[1]) / 2 - 80, (z + e[2]) / 2 + 20]; if (Math.hypot(...m) > 112 && e[1] > 14 && e[2] < -30) { const s = (.92 + .08 * r()) * (1 + Math.max(-600, z) / 1500); out.push(piece(geo(z), [x, y, z], e, [255 * s, 208 * s, 178 * s, 255 * ((i * .37) % 1)])); } [x, y, z] = e; }
    } return out;
  }
  // what fills the cell under its skin, in a layer some forty nanometres deep before the picture of it (which draws back for it): proteins and ribosomes by that story's tiles, in the section's own colours; and few outside, in the slime.
  // list of [x, y, z, size, colour (0 to 255, the square root of its light), tile, when it comes (0 to 1)]; T: the tiles' sizes
  function crowd(T) {
    const r = rnd(2221), out = [], C = [[.60, .235, .195], [.50, .200, .215], [.70, .40, .285], [.42, .150, .180], [.66, .32, .28], [.78, .52, .39]], c = (i, q) => C[i].map(v => 255 * Math.sqrt(v * q)), KIND = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 15];
    for (let i = 0; i < 1500; i++) { const big = i < 64, k = big ? i % 2 : KIND[Math.floor(Math.pow(r(), .75) * 11)], s = T[k], x = 520 * (r() + r() - 1), y = (big ? -26 : -9) - s - 330 * Math.pow(r(), 1.5), z = -s * .5 - 3 - (big ? 20 : 34) * r(); out.push([x, y, z, s, ...(big ? [150, 80, 96].map(v => v * (.9 + .15 * r())) : c(Math.floor(r() * 6), .62 + .45 * r())), k, Math.min(.99, .10 + Math.hypot(x, y) / 560 + .15 * r())]); }
    for (let i = 0; i < 26; i++) { const k = 12 + i % 3, z = -30 - 330 * r(), y = 60 + 200 * r(), x = (r() - .5) * (520 - z * .6), q = .75 + .25 * r(); out.push([x, y, z, T[k], 226 * q, 178 * q, 152 * q, k, r()]); }
    return out;
  }
  return { cortex, slime, crowd };
})();
// The ground where the virus lands: the cell's own bristles (microvilli, a tenth of a micrometre thick, no two alike) crowded between the hairs, all of them furred with sugars, and in the cut itself the hairs that
// stand on the feet the picture shows (data/ns_cut.bin, feet): cut open as far as they lie in the plane, whole where they bend back behind it, beating as that story's do (NOSELAWN.SWELL). In the cut's frame, micrometres.
//   make(set, L, feet, U, clear)   in pieces: { all, update(unit) }   (clear: places to keep free, [x, z] by twos)
const NOSESHORE = {
  ON: { value: 0 },      // (how much of the lawn's own bristles round the spot give way to these: the wing's edit of sets/carpet.js reads it)
  TUBE: `
attribute vec4 iA, iB; uniform highp sampler2D uBeatT; uniform float uCalm; uniform vec3 uShow; varying highp vec3 vV; varying vec3 vN; varying vec4 vA, vB; varying highp float vZ;
FX_HEAD
// (the middle line at s, 0 to 1: a hair by that story's table of the stroke, nearly at rest close to; a bristle leans, and trembles a little)
highp vec3 line(float s) {
if (iB.w > 0.5) { vec2 r0 = iA.xy, sw = swell(r0); sw.y *= mix(1.0, 0.10, uCalm); float ph = sw.x + 0.17 * (iB.z - 0.5); vec2 lean = mix(1.0, 0.25, uCalm) * 0.12 * iB.xy + 0.075 * uCalm * vec2(sin(r0.x * 0.83), -0.8); vec3 b = textureLod(uBeatT, vec2(ph, (s * 16.0 + 0.5) / 17.0), 0.0).xyz;
  vec3 q = mix(vec3(lean.x * s * (0.35 + 0.65 * s), s, lean.y * s), b + vec3(lean.x, 0.0, lean.y) * 0.45 * s, sw.y); float y = s * iA.w; q.z = min(q.z, 0.0) * smoothstep(0.05, 0.4, s); return vec3(r0.x, -0.03, r0.y) + q * iA.w - vec3(0.0, 0.0, 0.42 * y * y / (1.0 + 1.0 * y * y)); }
return vec3(iA.x, -0.02, iA.y) + vec3((iB.xy + 0.05 * vec2(sin(uT * 1.7 + iB.z * 40.0), sin(uT * 1.3 + iB.z * 60.0))) * s * (0.25 + 0.75 * s), s).xzy * iA.w; }
void main() {
float R = iA.z * uShow.x, H = iA.w, y = min(position.y, 1.0) * (H - iA.z) / H, a = position.x; highp vec3 c = line(y), c1 = line(y + 0.02), T = normalize(c1 - c), X = normalize(cross(T, vec3(0.0, 0.0, 1.0))), Y = cross(X, T); float over = max(position.y - 1.0, 0.0) * 1.5708, up = y * H, foot = exp(-up / (0.35 * iA.z));
R *= (1.0 + 0.55 * foot) * (1.0 - (iB.w > 0.5 ? 0.16 : 0.10) * y); vec3 o = X * cos(a) + Y * sin(a), n = o * cos(over) + T * sin(over); n = normalize(mix(n, vec3(0.0, 1.0, 0.0), 0.8 * foot)); highp vec3 p = c + o * (R * cos(over)) + T * (R * sin(over));
#ifdef FUR
{ float k = position.z, l = aFur.x * uShow.y, e = floor(k * 0.5), b = k - 2.0 * e; vec3 d = normalize(n + 0.8 * (X * cos(aFur.y) + T * sin(aFur.y))), d2 = X * sin(aFur.y * 3.0) + T * cos(aFur.y * 5.0), sd = normalize(cross(d, vec3(0.2, 0.3, 1.0))); p += d * (l * 0.5 * e) + d2 * (l * 0.34 * e * e * 0.5) + sd * (e > 1.5 ? 0.0 : (b - 0.5) * uShow.z * (1.0 - 0.3 * e)); }
#endif
vZ = p.z; p.z = min(p.z, 0.0); vA = vec4(cos(a) * cos(over), up + R * over, iA.y, R); vB = vec4(iB.z, iB.w, clamp((up + R * sin(over)) / H, 0.0, 1.0), position.z);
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
c = hair ? mix(vec3(0.60, 0.205, 0.165), vec3(0.93, 0.555, 0.44), smoothstep(0.0, 0.85, h)) : mix(vec3(0.66, 0.285, 0.225), vec3(0.90, 0.52, 0.41), smoothstep(0.1, 1.0, h)); c *= (0.80 + 0.30 * vB.x) * mix(1.0, 0.70 + 0.60 * l, uShow.z); if (!hair) c = mix(c, c * vec3(0.94, 0.62, 0.74), uShow.z * smoothstep(0.62, 0.80, t.a) * 0.7);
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
vec3 N = normalize(uTurn * n); float k = dot(N, uKey), nv = clamp(dot(N, V), 0.0, 1.0), low = cut > 0.5 ? 1.0 : mix(0.34, 1.0, smoothstep(0.0, hair ? 0.35 : 0.6, h)) * mix(0.45, 1.0, back);
vec3 E = uKeyC * (0.62 * pow(clamp(0.5 + 0.5 * k, 0.0, 1.0), 1.7) * low) + vec3(0.34, 0.24, 0.215) * ((0.6 + 0.4 * N.y) * low) + vec3(0.10, 0.034, 0.024); if (cut < 0.5) E *= 0.42 + 0.66 * sqrt(nv);
c = c * E + (cut > 0.5 ? vec3(0.0) : mix(vec3(0.62, 0.27, 0.20), vec3(1.0, 0.66, 0.50), uShow.z * 0.6) * (pow(1.0 - nv, 2.5) * (0.40 + 0.35 * uShow.z) * low));   // (light that comes through where it is thin)
gl_FragColor = done(wetted(c, N, V, g, 0.7), V, d, 0.02);
}
`,
  // a skin close to: domes of many sizes, some of them darker, side by side without a seam (r, g how it faces, b how high, a which ones are dark)
  studs(rnd) {
    const n = 256, h = new Float32Array(n * n), w = new Float32Array(n * n), a = new Uint8Array(4 * n * n);
    for (const [much, r0, r1, up] of [[26, 18, 34, .20], [420, 3.2, 6.5, .30], [1500, 1.8, 3.2, .17]]) for (let i = 0; i < much; i++) {
      const x = rnd() * n, y = rnd() * n, r = r0 + (r1 - r0) * rnd() * rnd(), k = up * (.6 + .4 * rnd()), d = r1 < 20 && rnd() < .22 ? 1 : 0, m = Math.ceil(r);
      for (let v = -m; v <= m; v++) for (let u = -m; u <= m; u++) { const q = 1 - (u * u + v * v) / (r * r); if (q <= 0) continue; const p = ((Math.floor(y) + v + n) % n) * n + (Math.floor(x) + u + n) % n; h[p] = Math.max(h[p], up === .20 ? h[p] + k * q * q : k * Math.sqrt(q) + .5 * Math.min(h[p], .3)); if (d) w[p] = Math.max(w[p], Math.min(1, 2 * q)); }
    }
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const p = y * n + x, dx = h[y * n + (x + 1) % n] - h[y * n + (x + n - 1) % n], dy = h[((y + 1) % n) * n + x] - h[((y + n - 1) % n) * n + x]; a.set([127.5 - 260 * dx, 127.5 - 260 * dy, 255 * h[p] / .75, 255 * w[p]].map(q => Math.max(0, Math.min(255, q))), 4 * p); }
    const t = new THREE.DataTexture(a, n, n, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
  },
  * make(set, L, feet, U, clear) {
    const S = NOSESHORE, v1 = v => ({ value: v }), sm = PLATES.sm, all = [], ball = new THREE.Sphere(new THREE.Vector3(), 1e9), calm = v1(0); let q = 4711; const rnd = () => (q = (q * 16807) % 2147483647) / 2147483647;
    const tube = (rows, n) => { const P = [], I = []; for (const y of rows) for (let i = 0; i <= n; i++) P.push(6.28319 * i / n, y, 0); for (let j = 0; j + 1 < rows.length; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + n + 1; I.push(a, b, a + 1, a + 1, b, b + 1); } return { P, I }; };
    const fur = n => { const P = [], I = [], X = []; for (let i = 0; i < n; i++) { const a = 6.28319 * rnd(), y = i % 4 ? .12 + .88 * Math.sqrt(rnd()) : 1 + rnd(), l = .006 + .012 * rnd() * rnd() + .006 * rnd(), t = 6.28319 * rnd(), o = 5 * i; for (const k of [0, 1, 2, 3, 4]) { P.push(a, y, k); X.push(l, t); } I.push(o, o + 1, o + 2, o + 1, o + 3, o + 2, o + 2, o + 3, o + 4); } return { P, I, X }; };
    const mesh = (name, base, list, FUR) => {
      const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(base.P, 3)); if (base.X) g.setAttribute('aFur', new THREE.Float32BufferAttribute(base.X, 2)); g.setIndex(base.I); g.boundingSphere = ball;
      g.setAttribute('iA', new THREE.InstancedBufferAttribute(new Float32Array(list.flatMap(e => e.slice(0, 4))), 4)); g.setAttribute('iB', new THREE.InstancedBufferAttribute(new Float32Array(list.flatMap(e => e.slice(4, 8))), 4)); g.instanceCount = list.length;
      const show = v1(new THREE.Vector3(1, 1, 1)), m = FX.shader(set, 'shore', S.TUBE.replace('attribute vec4 iA', (FUR ? 'attribute vec2 aFur; ' : '') + 'attribute vec4 iA'), S.FRAG, { head: NOSELAWN.SWELL, fhead: NOSEPLATES.AIR }, { uBeatT: NOSELAWN.BEAT, uGrain: skin, uCalm: calm, uShow: show, uTurn: U.uTurn, uHaze: U.uHaze, uAir: U.uAir }, FUR ? { FUR: 1 } : undefined); m.blending = THREE.NoBlending; if (FUR) m.side = THREE.DoubleSide;
      const e = new THREE.Mesh(g, m); e.frustumCulled = false; e.visible = false; e.name = 'ns_cut ' + name; e.renderOrder = -1.5; L.g.add(e); all.push(e); return { e, g, show: show.value, list }; };
    // the hairs in the cut
    const skin = v1(S.studs(rnd)); yield; const hairs = []; for (let i = 0; i < feet.length; i += 2) hairs.push([feet[i] / 2000, .06 * feet[i + 1] / 2000, .118, 5.9 + .5 * rnd(), 2 * rnd() - 1, 2 * rnd() - 1, rnd(), 1]); hairs.sort((a, b) => Math.abs(a[0]) - Math.abs(b[0]));
    const H = mesh('cut hairs', tube([0, .004, .011, .022, .036, .048, .058, .067, .076, .085, .095, .106, .12, .14, .17, .22, .32, .43, .55, .67, .79, .90, 1, 1.35, 1.7, 1.98], 16), hairs); yield;
    // the bristles: thick in front, thinner behind, none where the virus sits; lower about it, so that one sees it
    const put = [], taken = hairs.map(h => [h[0], h[1], .20]); for (let i = 0; i < clear.length; i += 2) taken.push([clear[i], clear[i + 1], .21]); taken.push([0, .02, .135]);
    for (let i = 0; i < 9000 && put.length < 420; i++) { const z = .035 - 5.4 * Math.pow(rnd(), 1.6), x = (rnd() * 2 - 1) * 2.75, w = .125 + .012 * -z + .05 * rnd(); if (z > -5.4 && taken.every(t => (t[0] - x) ** 2 + (t[1] - z) ** 2 > ((t[2] + w) / 2 + (t[2] > .13 && t[2] < .14 ? .035 : 0)) ** 2)) { const r = Math.hypot(x, z), out = .16 * Math.exp(-r / .5); taken.push([x, z, w]); put.push([x, z, .046 + .010 * rnd(), (.30 + .55 * rnd() * rnd() + .22 * rnd()) * (.50 + .50 * sm(.12, .75, r)), .30 * (rnd() - .5) + out * x / r, .30 * (rnd() - .5) + out * z / r - .06, rnd(), 0]); } if (i % 300 === 299) yield; }
    put.sort((a, b) => Math.hypot(a[0], a[1]) - Math.hypot(b[0], b[1])); const near = put.filter(e => Math.hypot(e[0], e[1]) < 1.1), far = put.filter(e => Math.hypot(e[0], e[1]) >= 1.1);
    const N = mesh('bristles', tube([0, .03, .09, .2, .4, .6, .8, 1, 1.25, 1.5, 1.75, 1.98], 12), near); yield; const A = mesh('bristles behind', tube([0, .08, .4, 1, 1.5, 1.98], 8), far); yield; const W = mesh('fur', fur(110), near, true); yield; const V = mesh('fur close to', fur(720), near.slice(0, 11), true); yield;
    const upTo = (M, r) => { let n = 0; const l = M.list; while (n < l.length && Math.hypot(l[n][0], l[n][1]) < r) n++; M.g.instanceCount = n; };
    return { all, update(unit, on) {
      const s = on ? 1 - sm(7, 8, unit) : 0, r = 4.4 * unit + .3; S.ON.value = s > 0 ? 1 : 0; calm.value = 1 - sm(2.2, 8, unit); for (const M of [H, N, A]) { M.e.visible = s > 0; M.show.set(M === H ? 1 : .2 + .8 * s, 1, 1 - sm(.35, .9, unit)); } if (s <= 0) { W.e.visible = V.e.visible = false; return; }
      upTo(H, 3.4 * unit + 1); upTo(N, r); upTo(A, r); A.e.visible = A.g.instanceCount > 0; const f = 1 - sm(.55, 1.0, unit), c = 1 - sm(.20, .32, unit); W.e.visible = f > 0; W.show.set(1, f, .0018 + .0045 * unit); upTo(W, 1.6 * unit + .35); V.e.visible = c > 0; V.show.set(1, c, .0009 + .0032 * unit); } };
  },
};
