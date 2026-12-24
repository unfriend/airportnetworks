// The stained picture, as the page (sets/page.js) and the bench (sets/bench.js) both show it: one shader, so the slide that is lifted into the light and the
// page are the same picture. A helpers file, not a set. The picture (data/page.bin) holds how much light each of the two dyes lets through; the lamp stands
// behind it, and there is no glass to be seen: past the tissue's ragged rim the light itself dies away (glow).
//   STAIN(): { XR (where the page stands in a headset), W, H (the picture's size, the page's own units), T (half the thickness of what it is cut from), BEND (how it is bent round you), SC (a unit of
//   the page in the set's), glsl, bends, pane, tex, bend, own(s), star(s, rows, z) the tissue's own shape, glow(s, o) the light round it }
const STAIN = () => {
  const M = MODELS.meta('page'), W = M.W, H = M.H, T = M.T, BEND = 5.2, SC = .74, HALO = .62, [EW, EH, EX, EY] = M.edge, f3 = x => x.toFixed(4), v1 = x => ({ value: x }), v4 = (...a) => ({ value: new THREE.Vector4(...a) }), KIND = [...OVARY3D_DATA.KEYS, 'cyst'], COL = KIND.map(k => FX.lin(OVARY3D_DATA.col[k]));
  const bend = (x, y, z = 0) => { const a = x / BEND; return [Math.sin(a) * (BEND - z), y, BEND - (BEND - z) * Math.cos(a)]; };   // (as pgBend)
  const bends = `
vec3 pgBend(vec3 p) { float a = p.x / ${f3(BEND)}, r = ${f3(BEND)} - p.z; return vec3(sin(a) * r, p.y, ${f3(BEND)} - cos(a) * r); }
vec3 pgTurn(float x, vec3 n) { float a = x / ${f3(BEND)}, c = cos(a), s = sin(a); return vec3(c * n.x - s * n.z, n.y, s * n.x + c * n.z); }
`;
  const glsl = `
float pgA = 1.0, pgV = 1.0; uniform sampler2D uPh, uPe, uPm, uPd; uniform vec4 uLamp, uKa; uniform float uKb, uPaint; uniform vec3 uCols[5];
vec3 pgBack(vec3 v) { v = min(v, vec3(0.985)); vec3 a = 6.2 * (1.0 - v), b = 0.5 - 1.7 * v; return (sqrt(b * b + 0.24 * a * v) - b) / (2.0 * a); }
vec3 pgShow(vec3 pic) { return pgBack(pow(max(pic, vec3(0.0)), vec3(0.4545))) / uGain.w; }   // (light on a screen -> what the last line turns into it)
float pgLit(float k) { return mix(uLamp.w, 1.0, k < 0.5 ? uKa.x : k < 1.5 ? uKa.y : k < 2.5 ? uKa.z : k < 3.5 ? uKa.w : uKb); }
// the lamp behind the page: even, as a good one is, only just alive. uLamp: how much, how far it has come from the middle outwards, its drift, what the unlit kinds keep
float pgLamp(vec2 p) {
  float l = 0.965 + 0.030 * sin(p.x * 2.3 + p.y * 1.7 + uLamp.z) + 0.018 * sin(p.x * 5.1 - p.y * 4.2 - 1.6 * uLamp.z);
  return l * uLamp.x * smoothstep(0.0, 0.9, uLamp.y * 2.9 - length(p));
}
vec3 pgDusk(float l) { float k = clamp(l, 0.0, 1.0); return vec3(0.985, 0.968, 0.945) * l * mix(vec3(0.95, 0.54, 0.78), vec3(1.0), k); }   // (dying away it turns to a rose dusk: a warm brown would muddy the tissue)
float pgEdge(vec2 p) { return texture2D(uPd, vec2(p.x / ${f3(EX)} + 0.5, 0.5 - p.y / ${f3(EY)})).r * 0.92 - 0.66; }   // how far in from the tissue's outline; under 0: out of it
float pgFar(float d) { float k = clamp((d + ${f3(HALO)}) / ${f3(HALO * .96)}, 0.0, 1.0), k2 = k * k; k = k2 * (0.05 + 0.13 * k2 * k); return uFin > 0.5 ? k : 0.055 * k; }   // the light round it, by how far out: a breath of it, no border (under the lens it is laid on in linear light, where a tenth of it looks the same)
vec3 pgRound(float e) { return vec3(0.94, 0.76, 0.90); }   // (and its color: what the tissue lets through, a rose)
vec2 pgUV(vec2 p) { return vec2(p.x / ${f3(W)} + 0.5, 0.5 - p.y / ${f3(H)}); }
vec2 pgDyes(vec2 uv) { return vec2(-log(max(texture2D(uPh, uv).r, 0.012)), -log(max(texture2D(uPe, uv).r, 0.012))); }
vec3 pgOD(float h, float e, float x, float b) { return vec3(1.02, 1.20, 0.36) * h + vec3(0.15, 1.02, 0.42) * e + vec3(0.16, 0.55, 1.10) * x + vec3(0.22, 0.50, 0.95) * b; }   // what a depth of each dye takes from the light (x: red cells; b: what macrophages have eaten)
vec3 pgTint(vec2 q, vec3 m, vec2 dye) { float k = floor(m.g * 5.1); return pgOD(q.x * dye.x, q.y * dye.y, clamp(q.y - 1.1, 0.0, 1.0) * 1.6 * dye.y, smoothstep(0.47, 0.54, m.r) * step(0.5, k) * step(k, 1.5) * (0.16 + 0.30 * smoothstep(0.18, 0.42, q.y)) * dye.y); }
// what the page looks like at p, as light on a screen. dye: how much of each dye has run in; clear: 1 where there is only glass
vec3 pgPicQ(vec2 p, vec2 uv, vec2 q, vec2 dye, inout float lamp, out float clear) {   // (uv: its place in the pictures, q: the dyes there, for whoever has them already)
  vec3 m = texture2D(uPm, uv).rgb; float k = floor(m.g * 5.1);
  clear = exp2(-2.2 * (q.x + q.y)); lamp *= mix(uLamp.w, pgLit(k), smoothstep(0.38, 0.52, m.r)); vec3 pic = pgDusk(lamp) * exp(-1.18 * pgTint(q, m, dye));
  pic = mix(pic, vec3(0.80, 0.50, 0.68) * lamp, clear * min(1.0, dye.x) * (1.0 - smoothstep(0.02, 0.20, pgEdge(p))));   // (at the tissue's own rim no bare lamp: its last thin layer)
  // color wells up in each thing: first through its pale places, a wet brim going before it, the stain's own drawing left to be seen in it
  if (uPaint > 0.002) {
    float lum = dot(pic, vec3(0.3, 0.5, 0.2)) / max(lamp, 0.02), f = uPaint * 1.20 - m.b * 1.02 + 0.10 * (lum - 0.55), in2 = smoothstep(0.490, 0.525, m.r) * step(m.b, 0.992), wet = smoothstep(0.0, 0.13, f) * in2, rim = smoothstep(0.75, 0.51, m.r), brim = wet * exp2(-900.0 * (f - 0.05) * (f - 0.05)); int ki = int(k + 0.5);
    vec3 c = pow(uCols[ki], vec3(0.95 + 0.45 * rim + 0.25 * brim)); pic = mix(pic * mix(1.0, 0.66, smoothstep(0.0, 0.25, uPaint)), c * lamp * (0.28 + 0.80 * lum) * (1.0 - 0.16 * rim), wet * 0.90);   // (as watercolor dries: deeper at its edges)
  }
  return pic;
}
vec3 pgPic(vec2 p, vec2 dye, inout float lamp, out float clear) { vec2 uv = pgUV(p); return pgPicQ(p, uv, pgDyes(uv), dye, lamp, clear); }
`;
  const pane = 'm.col = vec3(0.004); m.open = 1.0; m.sun = 0.0; m.rough = 0.22; m.emi = pgShow(pic);';   // (a picture in glass: its light, and the glass's own reflection)
  const tex = (n, red) => { const t = MODELS.tex('page', n); if (red) { t.format = THREE.RedFormat; t.anisotropy = 8; } else { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; } return t; };
  const edges = {}, edge = s => { if (!edges[s]) { const t = edges[s] = new THREE.DataTexture(MODELS.arr('page', s + 'edge'), EW, EH, THREE.RedFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; } return edges[s]; };
  // one page's pictures and its lamp (s: y the younger, o the older), over what the set shares among its own
  const own = (s, more) => Object.assign({ uPh: v1(tex(s + 'h', true)), uPe: v1(tex(s + 'e', true)), uPm: v1(tex(s + 'map')), uPd: v1(edge(s)), uLamp: v4(1, 1, 0, 1), uKa: v4(0, 0, 0, 0), uKb: v1(0), uPaint: v1(0), uCols: v1(COL.map(c => new THREE.Vector3(...c))) }, more);
  // the tissue's outline, every `step`-th corner; the tissue as a sheet, from its middle to its rim; the light's own ground, from the rim to where it ends
  const rim = (s, step = 1) => { const r = MODELS.arr('page', s + 'rim'), P = []; for (let i = 0; i < r.length; i += 2 * step) P.push([r[i] / 1e4, r[i + 1] / 1e4]); return P; };
  const plane = (P, I) => { const g = new THREE.BufferGeometry(), n = P.length / 3; g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(Array.from({ length: 3 * n }, (_, i) => (i % 3 === 2 ? 1 : 0)), 3)); g.setIndex(I); return g; };
  function star(s, rows = 8, step = 1) {
    const R = rim(s, step), n = R.length, P = [0, 0, 0], I = []; for (let j = 1; j <= rows; j++) for (const [x, y] of R) P.push(x * j / rows, y * j / rows, 0);
    for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) { const k = (i + 1) % n, a = 1 + (j - 1) * n, b = 1 + j * n; if (!j) I.push(0, b + i, b + k); else I.push(a + i, b + i, b + k, a + i, b + k, a + k); } return plane(P, I);
  }
  function round(s, rows = 6) {
    const R = rim(s, 1), n = R.length, P = [], I = [], w = Math.round(n / 14), F = R.map((_, i) => { let x = 0, y = 0, c = 0; for (let k = -w; k <= w; k++) { const g = 1 - Math.abs(k) / (w + 1), p = R[(i + k + n) % n]; x += g * p[0]; y += g * p[1]; c += g; } return [x / c, y / c]; });   // (its outer edge: the rim without its bumps and clefts, a step further out)
    const N = F.map((_, i) => { const p = F[(i - 6 + n) % n], q = F[(i + 6) % n], l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(q[1] - p[1]) / l, (p[0] - q[0]) / l]; });
    for (let j = 0; j <= rows; j++) for (let i = 0; i < n; i++) { const d = Math.pow(j / rows, 1.2), r = HALO * 1.10; P.push(R[i][0] + (F[i][0] + N[i][0] * r - R[i][0]) * d, R[i][1] + (F[i][1] + N[i][1] * r - R[i][1]) * d, 0); }
    for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) { const k = (i + 1) % n, a = j * n, b = a + n; I.push(a + i, b + i, b + k, a + i, b + k, a + k); } return plane(P, I);
  }
  // twelve figures in one row, drawn by strokes: 0 to 9, a point, a rest (the same as the wood's, sets/grove.js: one ribbon runs through both)
  const figures = () => { const cv = document.createElement('canvas'), W = 40, H = 64; cv.width = 12 * W; cv.height = H; const x = cv.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#000'; x.fillRect(0, 0, cv.width, H); x.strokeStyle = '#fff'; x.lineWidth = 11; x.lineCap = 'round'; x.lineJoin = 'round';
    ['M30 6C10 6 6 28 6 50C6 72 10 94 30 94C50 94 54 72 54 50C54 28 50 6 30 6Z', 'M14 22L34 6L34 94', 'M8 29C8 -1 52 -1 52 28C52 50 8 70 8 94L54 94', 'M9 17C16 2 50 0 50 27C50 43 36 48 25 48C40 48 54 54 54 71C54 98 14 101 7 80', 'M43 94L43 6L6 67L56 67', 'M50 6L16 6L12 45C24 33 54 36 54 64C54 98 16 101 7 82', 'M46 8C22 14 7 42 7 66C7 84 17 94 31 94C45 94 54 84 54 68C54 38 14 40 7 64', 'M7 6L54 6L24 94', 'M30 48C10 44 10 7 30 6C50 7 50 44 30 48C4 54 4 94 30 94C56 94 56 54 30 48Z', 'M14 92C38 86 53 58 53 34C53 16 43 6 29 6C15 6 6 16 6 32C6 62 46 60 53 36', 'M30 90L30 92'].forEach((d, i) => { x.save(); x.translate(i * W + 6, 7); x.scale(.47, .50); x.stroke(new Path2D(d)); x.restore(); });
    const t = new THREE.CanvasTexture(cv); t.anisotropy = 4; return t; };
  // (in a headset: the tissue 3.2 m wide and 2.2 m off, about 70 degrees, clear of the panel on your left; the bench's slide comes up to the same place)
  return { XR: { at: [.50, .06, -2.2], big: 5, most: 1.5 }, W, H, T, BEND, SC, KIND, COL, bend, bends, glsl, pane, tex, own, rim, star, round, figures, mean: s => M[s].mean };
};
