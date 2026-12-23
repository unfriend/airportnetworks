// The stained picture, as the page (sets/page.js) and the bench (sets/bench.js) both show it: one shader, so the slide that turns to the light and the window are the
// same picture. A helpers file, not a set. The picture (data/page.bin) holds how much light each of the two dyes lets through; the lamp stands behind it.
//   STAIN(): { W, H (its size, the page's own units), BEND (how it is bent round you), SC (a unit of the page in the set's), glsl, bends, pane, tex, bend, own(s) }
const STAIN = () => {
  const M = MODELS.meta('page'), W = M.W, H = M.H, BEND = 5.2, SC = .74, f3 = x => x.toFixed(4), v1 = x => ({ value: x }), v4 = (...a) => ({ value: new THREE.Vector4(...a) }), KIND = [...OVARY3D_DATA.KEYS, 'cyst'], COL = KIND.map(k => FX.lin(OVARY3D_DATA.col[k]));
  const bend = (x, y, z = 0) => { const a = x / BEND; return [Math.sin(a) * (BEND - z), y, BEND - (BEND - z) * Math.cos(a)]; };   // (as pgBend)
  const bends = `
vec3 pgBend(vec3 p) { float a = p.x / ${f3(BEND)}, r = ${f3(BEND)} - p.z; return vec3(sin(a) * r, p.y, ${f3(BEND)} - cos(a) * r); }
vec3 pgTurn(float x, vec3 n) { float a = x / ${f3(BEND)}, c = cos(a), s = sin(a); return vec3(c * n.x - s * n.z, n.y, s * n.x + c * n.z); }
`;
  const glsl = `
float pgA = 1.0, pgV = 1.0, pgD = 0.0, pgO = 0.0; uniform sampler2D uPh, uPe, uPm; uniform vec4 uLamp, uKa; uniform float uKb, uPaint; uniform vec3 uCols[5];
vec3 pgBack(vec3 v) { v = min(v, vec3(0.985)); vec3 a = 6.2 * (1.0 - v), b = 0.5 - 1.7 * v; return (sqrt(b * b + 0.24 * a * v) - b) / (2.0 * a); }
vec3 pgShow(vec3 pic) { return pgBack(pow(max(pic, vec3(0.0)), vec3(0.4545))) / uGain.w; }   // (light on a screen -> what the last line turns into it)
float pgLit(float k) { return mix(uLamp.w, 1.0, k < 0.5 ? uKa.x : k < 1.5 ? uKa.y : k < 2.5 ? uKa.z : k < 3.5 ? uKa.w : uKb); }
// the lamp behind the page: a wide soft pool, never quite even, dying away before the glass ends. uLamp: how much, how far it has come, its drift, what the unlit kinds keep
float pgLamp(vec2 p) {
  vec2 q = p - vec2(0.05, 0.02); float d = length(q * vec2(0.80, 1.0)), l = 0.80 + 0.34 * exp2(-d * d * 1.4);
  l *= 1.0 + 0.050 * sin(p.x * 2.3 + p.y * 1.7 + uLamp.z) + 0.030 * sin(p.x * 5.1 - p.y * 4.2 - 1.6 * uLamp.z);
  float o = length(q * vec2(0.665, 1.0)); l *= 1.0 - 0.97 * smoothstep(0.86, 1.34, o);
  return l * uLamp.x * smoothstep(0.0, 0.9, uLamp.y * 2.9 - d);
}
vec3 pgDusk(float l) { float k = clamp(l, 0.0, 1.0); return vec3(0.965, 0.95, 0.925) * l * mix(vec3(1.02, 0.74, 0.90), vec3(1.0), k); }   // (dying away it turns to a rose dusk: a warm brown would muddy the tissue)
// what the page looks like at p, as light on a screen. dye: how much of each dye has run in; clear: 1 where there is only glass
vec3 pgPic(vec2 p, vec2 dye, inout float lamp, out float clear) {
  vec2 uv = vec2(p.x / ${f3(W)} + 0.5, 0.5 - p.y / ${f3(H)}); vec3 m = texture2D(uPm, uv).rgb;
  float h = -log(max(texture2D(uPh, uv).r, 0.012)), e = -log(max(texture2D(uPe, uv).r, 0.012)), x = clamp(e - 1.1, 0.0, 1.0) * 1.6, k = floor(m.g * 5.1);
  clear = exp2(-2.2 * (h + e)); pgO = smoothstep(4.3, 4.8, m.g * 5.1);   // (outside the tissue; the map lets it reach in under the rim)
  h *= dye.x; e *= dye.y; x *= dye.y;
  float b = smoothstep(0.47, 0.54, m.r) * step(0.5, k) * step(k, 1.5) * (0.16 + 0.30 * smoothstep(0.18, 0.42, e)) * dye.y;   // (what macrophages have eaten: brown)
  vec3 od = vec3(1.02, 1.20, 0.36) * h + vec3(0.15, 1.02, 0.42) * e + vec3(0.16, 0.55, 1.10) * x + vec3(0.22, 0.50, 0.95) * b;
  lamp *= mix(uLamp.w, pgLit(k), smoothstep(0.38, 0.52, m.r)); vec3 pic = pgDusk(lamp) * exp(-1.18 * od);
  // color wells up in each thing: first through its pale places, a wet brim going before it, the stain's own drawing left to be seen in it
  if (uPaint > 0.002) {
    float lum = dot(pic, vec3(0.3, 0.5, 0.2)) / max(lamp, 0.02), f = uPaint * 1.20 - m.b * 1.02 + 0.10 * (lum - 0.55), in2 = smoothstep(0.490, 0.525, m.r) * step(m.b, 0.992), wet = smoothstep(0.0, 0.13, f) * in2, rim = smoothstep(0.75, 0.51, m.r), brim = wet * exp2(-900.0 * (f - 0.05) * (f - 0.05)); int ki = int(k + 0.5);
    vec3 c = pow(uCols[ki], vec3(0.95 + 0.45 * rim + 0.25 * brim)); pic = mix(pic * mix(1.0, 0.66, smoothstep(0.0, 0.25, uPaint)), c * lamp * (0.28 + 0.80 * lum) * (1.0 - 0.16 * rim), wet * 0.90);   // (as watercolor dries: deeper at its edges)
  }
  return pic;
}
`;
  const pane = 'm.col = vec3(0.004); m.open = 1.0; m.sun = 0.0; m.rough = 0.22; m.emi = pgShow(pic);';   // (a picture in glass: its light, and the glass's own reflection)
  const tex = (n, red) => { const t = MODELS.tex('page', n); if (red) { t.format = THREE.RedFormat; t.anisotropy = 8; } else { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; } return t; };
  // one page's pictures and its lamp (s: y the younger, o the older), over what the set shares among its own
  const own = (s, more) => Object.assign({ uPh: v1(tex(s + 'h', true)), uPe: v1(tex(s + 'e', true)), uPm: v1(tex(s + 'map')), uLamp: v4(1, 1, 0, 1), uKa: v4(0, 0, 0, 0), uKb: v1(0), uPaint: v1(0), uCols: v1(COL.map(c => new THREE.Vector3(...c))) }, more);
  return { W, H, BEND, SC, KIND, COL, bend, bends, glsl, pane, tex, own };
};
