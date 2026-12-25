// The stowaway at the cell's door (data/virus.bin, src/models/virus.mjs; what is measured and what is drawn: src/notes/virus.md). Units: 1 nm, the origin at WORLD.SITE; the skin's
// middle is y 0, the cut plane z 0: of the cell only what lies behind it stands there, the virus is whole.
// virus_in 0 to 1: it drifts and tumbles over the skin; .2 it touches and rolls, its scissors snip, its hooks take hold and let go; .4 it is held by several sugars at once;
// from there the skin wraps it, a basket grows under the pit, .95 the neck closes, 1 the bubble hangs at (0, -80, 0). At MARK.gulp the ride (sets/cell.js) takes bubble and virus over.
// virus_out 0 to 1: new ones bud from the skin, are cut free and drift off. virus_anti 0 to 1: antibodies come and sit on the hooks (.7); it bumps on the sugars, finds no hold and is carried off (1)
// Everything on the skin finds its place by one map (SKIN below): a round cap, the bend round its rim, the flat; as the cap grows the skin flows in, its area kept. So nothing is stretched and
// no gap opens, the edge in the cut stays 5 nm thick, and all of it is worked out on the graphics card from a few numbers a frame.
const VIRUS = (() => {
  const R = 65.5, RB = 45, RIM = 150, MAXB = 9, HAND = MARK.gulp, f = v => Number(v).toFixed(3), sm = (a, b, x) => { x = (x - a) / (b - a); x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); }, mix = (a, b, t) => a + (b - a) * t;
  // the rim's bend: wide while the pit is shallow, 6.5 nm at the neck; how far round the cap goes at the most (there the two sides of the neck touch)
  const bend = (th, r) => mix(r * .5, 6.5, sm(.3, 2.5, th)), full = r => Math.PI - Math.asin(9.2 / (r + 6.5));
  // the middle of the cap over the flat skin (a bud; a pit is the same, mirrored)
  const middle = (th, r, rho) => rho - (r + rho) * Math.cos(th);
  const SKIN = `
uniform vec4 uB[${MAXB}], uF[${MAXB}], uG[${MAXB}]; uniform vec4 uSk, uVS, uVSz; uniform vec3 uVP; uniform vec4 uVQ;
// uB: where a bud or pit is (x, z), how far round its cap goes, its rim's bend. uF: its middle's height, 1 when it has come free, a dimple it leaves, how wide its own piece of skin is
// uG: its cap's radius, by how much it is drawn out upwards, how it leans, a teat left where its neck was
// uSk: 1 buds, -1 a pit; the cap's radius; how many; how far out the flat is drawn. uVS: the virus in the set's frame and the radius of its spikes' heads there; uVP, uVQ: it in nanometres
// a place that lay r0 from the middle while the skin was flat: how far from the axis it is now, how high, and which way the skin faces there (out, up)
vec4 skMap(float r0, float R, float th, float rho) {
  if (th < 0.02) return vec4(r0, 0.0, 0.0, 1.0);
  float a = 0.5 * r0 * r0, ct = cos(th), Ac = R * R * (1.0 - ct), Re = (R + rho) * sin(th);
  if (a < Ac) { float ca = 1.0 - a / (R * R), sa = sqrt(max(1.0 - ca * ca, 0.0)); return vec4(R * sa, rho - (R + rho) * ct + R * ca, sa, ca); }
  float Af = rho * (Re * th - rho * (1.0 - ct)), b = a - Ac;
  if (b < Af) { float ps = th * (1.0 - b / max(Af, 1e-3)); for (int i = 0; i < 3; i++) ps = clamp(ps + (rho * (Re * (th - ps) - rho * (cos(ps) - ct)) - b) / (rho * max(Re - rho * sin(ps), 0.5)), 0.0, th); return vec4(Re - rho * sin(ps), rho - rho * cos(ps), sin(ps), cos(ps)); }
  return vec4(sqrt(max(Re * Re + 2.0 * (b - Af), 0.0)), 0.0, 0.0, 1.0);
}
// a cap drawn out into an oval or a finger: how much higher a place lies whose skin faced so far upwards (c, a cosine), and how much steeper it stands; none at the neck, so nothing tears
vec2 skLong(vec4 g, float th, float c) { float ct = cos(th), w = max(1.0 - ct, 0.02), t = clamp((c - ct) / w, 0.0, 1.0), L = g.y * smoothstep(1.2, 2.5, th); return vec2(L * t * t * (3.0 - 2.0 * t), 1.0 + L * 6.0 * t * (1.0 - t) / (w * g.x)); }
// the flat skin's slow swell, none of it near a bud: its height and its slope along x and z
vec3 skWave(vec2 p) {
  float w = 1.0 - smoothstep(330.0, 450.0, length(p)); for (int i = 0; i < ${MAXB}; i++) if (float(i) < uSk.z) w *= smoothstep(70.0, 190.0, length(p - uB[i].xy)); if (w <= 0.0) return vec3(0.0);
  vec2 k1 = vec2(0.021, 0.013), k2 = vec2(-0.017, 0.031), k3 = vec2(0.039, -0.022); float a = dot(p, k1) + uT * 0.31, b = dot(p, k2) - uT * 0.23 + 1.7, c = dot(p, k3) + uT * 0.41 + 4.0;
  return w * vec3(3.4 * sin(a) + 2.6 * sin(b) + 1.3 * sin(c), 3.4 * cos(a) * k1 + 2.6 * cos(b) * k2 + 1.3 * cos(c) * k3);
}
// how much of the key's light, and of the light all round, the virus leaves to a place under it (set's frame)
vec2 vShade(vec3 P, vec3 n) { vec3 d = uVS.xyz - P; float l = max(length(d), 1e-4), t = dot(d, uKey), s = length(d - uKey * t); float sun = t > 0.0 ? 0.16 + 0.84 * smoothstep(0.50 * uVS.w, 1.18 * uVS.w, s) : 1.0, q = min(uVS.w / l, 1.0); return vec2(mix(1.0, sun, uVSz.x), 1.0 - uVSz.x * 0.80 * q * q * clamp(0.35 + 0.65 * dot(n, d / l), 0.0, 1.0)); }
`;
  // the skin's own shaders (FX.solid: head, move, body), for whoever draws a bubble in section as this one: the rows of skinGeo below, uniforms uB uF uSk uVS uVSz uVP uVQ
  const SHEAD = `varying vec4 vS; varying vec3 vO, vC1; varying float vCt; flat varying vec3 vTx, vTy, vTz; ${SKIN}
float hs(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float ns(vec2 p) { vec2 i = floor(p), f = p - i; f = f * f * (3.0 - 2.0 * f); return mix(mix(hs(i), hs(i + vec2(1.0, 0.0)), f.x), mix(hs(i + vec2(0.0, 1.0)), hs(i + vec2(1.0, 1.0)), f.x), f.y); }
`;
  const ROW = `
float u = position.x, fi = position.y, what = position.z, layer = normal.y, across = normal.z; int bi = int(normal.x + 0.5); vec4 b = uB[bi], g = uF[bi], G4 = uG[bi]; float sg = uSk.x, Rr = G4.x, th = b.z, rho = b.w, Re = (Rr + rho) * sin(th), open = 1.0; if (g.y > 0.5) { th = 3.14159265; Re = 0.0; }
float rr, y, nr = 0.0, ny = 1.0, s, dep = 0.0;
if (what > 0.5 && what < 1.5) { rr = u < 0.8 ? 450.0 * u / 0.8 : 450.0 * pow(13.33, (u - 0.8) * 5.0); y = 0.0; s = rr; layer = uVSz.w; }
else if (u < 0.5005) { float a = th * u * 2.0; rr = Rr * sin(a); nr = sin(a); ny = cos(a); y = g.x + Rr * ny; s = Re - rho * th * (1.0 - g.y) - Rr * (th - a); dep = 1.0 - a / 3.15; vec2 lg = skLong(G4, th, ny); y += lg.x; { vec2 e = normalize(vec2(nr * lg.y, ny)); nr = e.x; ny = e.y; } if (g.y > 0.5) y -= G4.w * exp(-(th - a) * (th - a) * Rr * Rr / 110.0); }
else if (u <= 0.75) { float ps = th * (1.0 - (u - 0.5) * 4.0) * (1.0 - g.y); rr = max(Re - rho * sin(ps), 0.0); nr = sin(ps); ny = cos(ps); y = rho * (1.0 - ny); s = Re - rho * ps; dep = 0.6 * ps / 3.15 * step(0.5, 1.0 - g.y); }
else if (u <= 1.0) { float k = (u - 0.75) * 4.0; rr = mix(Re, max(g.w, Re + 1.0), k * k * 0.5 + k * 0.5); y = 0.0; s = rr; }
else { rr = u < 1.8 ? mix(max(g.w, Re + 1.0), 450.0, (u - 1.0) / 0.8) : 450.0 * pow(13.33, (u - 1.8) * 5.0); y = 0.0; s = rr; }
bool cap = u < 0.5005 && what != 1.0; if (!cap) rr = min(rr, uSk.w); if (!cap && g.z > 0.0) { float e = g.z * exp(-rr * rr / 110.0); y += e; nr = clamp(e * rr / 55.0, -0.8, 0.8); ny = sqrt(1.0 - nr * nr); }
vec3 mid; vec2 dir;
if (what > 1.5) { float cz = b.y, x = sqrt(max(rr * rr - cz * cz, 0.0)); mid = vec3(b.x + fi * x, sg * y, 0.0); dir = vec2(fi * x, -cz) / max(rr, 1e-3); if (rr < abs(cz)) dir = vec2(0.0, sign(-cz)); vec3 wv = cap ? vec3(0.0) : skWave(mid.xz); mid.y += wv.x; if (rr > 450.0) mid.y -= 0.02 * min(rr - 450.0, 200.0);
  vec3 no = vec3(sg * nr * dir.x, ny, 0.0) - vec3(wv.y, 0.0, 0.0); float lo = length(no); no = lo > 0.15 ? no / lo : vec3(0.0, 1.0, 0.0); float ha = 4.8, d = mix(ha, -ha - (uSk.x > 0.0 ? 6.0 * smoothstep(0.3, 1.0, th) * (cap ? 1.0 : 0.0) : 0.0), across) / max(lo, 0.35); p = mid + no * d; n = vec3(0.0, 0.0, 1.0); vS = vec4(s * fi + 0.31 * fi, d * max(lo, 0.35), 2.0, cap ? 1.0 : 0.0); vC1 = no; }
else { dir = vec2(cos(fi), sin(fi)); vec2 c = what > 0.5 ? vec2(0.0) : b.xy; mid = vec3(c.x + dir.x * rr, sg * y, c.y + dir.y * rr); if (u <= 0.75 && what < 0.5) mid.x += G4.z * (y - g.y * g.x); vec3 wv = cap ? vec3(0.0) : skWave(mid.xz); mid.y += wv.x; n = normalize(vec3(sg * nr * dir.x, ny - (cap ? G4.z * nr * dir.x : 0.0), sg * nr * dir.y) - vec3(wv.y, 0.0, wv.z)); p = mid + n * (2.5 * layer); if (rr > 450.0) p.y -= 0.02 * min(rr - 450.0, 200.0); n *= layer; vS = vec4(s, cap ? 1.0 : u < 0.75 && what < 0.5 ? (0.75 - u) * 4.0 : 0.0, what > 0.5 ? 1.0 : 0.0, dep); vC1 = p - vec3(b.x, sg * g.x, b.y); }
vO = p; vCt = g.y > 0.5 && what != 1.0 ? (cap ? 1.0 : 0.0) : 1.0; { mat3 M3 = mat3(modelMatrix); vTx = normalize(M3[0]); vTy = normalize(M3[1]); vTz = normalize(M3[2]); }
`;
  const SBODY = `
if (vCt > 0.002 && vCt < 0.998) discard;   // (once the bubble is free nothing joins it to the skin)
m.n = normalize(vN); float px = fwidth(vO.x) + fwidth(vO.y) + fwidth(vO.z);
if (vS.z > 1.5) {   // the edge in the cut: two rows of heads, the tails between, a protein across it here and there; it stays 5 nm thick wherever it goes
  float y = vS.y, x = vS.x, ay = abs(y), per = 1.06, k = clamp(per / px * 0.9 - 0.9, 0.0, 1.0), up = step(0.0, y); vec3 head = vec3(0.80, 0.47, 0.37), tail = vec3(0.36, 0.17, 0.12), far = mix(tail, head, smoothstep(0.9, 1.9, ay)); float wob = 0.16 * sin(uT * 1.3 + floor(x / per) * 2.4) + 0.12 * sin(floor(x / per) * 7.7);
  float i = floor(x / per + 0.5 * up), gx = (fract(x / per + 0.5 * up) - 0.5) * per; vec2 h = vec2(gx, ay - 2.05 - 0.22 * sin(uT * 1.7 + i * 3.1) - 0.18 * sin(i * 12.9)) / 0.60; float q = dot(h, h), ball = 1.0 - smoothstep(0.80, 1.10, q), z = sqrt(max(1.0 - q, 0.0));
  float w = abs(fract(x / per * 2.0 + 0.20 * sin(ay * 4.2 + i * 1.7 + uT) + 0.5 * up) - 0.5), leg = smoothstep(0.42, 0.18, w) * (0.55 + 0.30 * ay); vec3 c = mix(mix(tail * (0.35 + 1.15 * leg), head * 0.55, step(1.62, ay)), head * (0.86 + 0.26 * fract(i * 0.618)), ball);
  vec3 T = vec3(vC1.y, -vC1.x, 0.0) , nn = normalize(T * h.x * 0.9 + vC1 * (h.y * sign(y) * 0.9) + vec3(0.0, 0.0, z + 0.15)); m.n = normalize(mix(vec3(0.0, 0.0, 1.0), nn, ball * k)); m.col = mix(far, c, k); m.open = 1.0; float cov = max(ball, step(ay, 2.45));
  { float cell = floor(x / 13.0), cx = (cell + 0.3 + 0.4 * hs(vec2(cell, 3.0))) * 13.0, kd = hs(vec2(cell, 9.0)), wd = (1.0 + 1.6 * hs(vec2(cell, 7.0))) * (1.0 + 0.16 * sin(y * 1.3 + kd * 6.0)), on = step(0.40, hs(vec2(cell, 1.0))); vec2 e = vec2((x - cx - 0.12 * y * (kd - 0.5)) / wd, (y - 0.6 * (kd - 0.5)) / (3.2 + 1.1 * kd)); float in_ = (1.0 - smoothstep(0.86, 1.02, sqrt(dot(e * e, e * e)))) * on; m.col = mix(m.col, mix(vec3(0.44, 0.21, 0.22), vec3(0.33, 0.19, 0.30), kd) * (0.8 + 0.3 * hs(vec2(cell, 5.0))), in_); m.n = normalize(mix(m.n, normalize(vec3(T.xy * e.x * 0.85 + vC1.xy * e.y * 0.5, 1.0 - 0.5 * dot(e, e))), in_)); cov = max(cov, in_); }
  if (uSk.x > 0.0 && vS.w > 0.5 && y < -2.7) { float bx = x / 3.6, j = floor(bx), e = length(vec2((fract(bx) - 0.5) * 3.6, y + 5.6 + 0.5 * sin(j * 5.0)) / vec2(1.75, 2.2)), o = 1.0 - smoothstep(0.86, 1.04, e); m.col = mix(vec3(0.10, 0.05, 0.05), vec3(0.62, 0.32, 0.20) * (0.85 + 0.3 * fract(j * 0.37)), o); cov = o; m.n = normalize(vec3(0.0, 0.0, 1.0)); }
  cov = mix(step(ay, 2.62), cov, k); fxCov *= cov; m.rough = 0.6; m.wrap = 0.3; vec2 sh = vShade(vP, m.n); m.sun *= mix(1.0, sh.x, 0.6); m.open *= mix(1.0, sh.y, 0.5);
} else {
  if (vO.z > 0.02) discard;
  if (vS.z > 0.5) { float gap = 1e4; for (int i = 0; i < ${MAXB}; i++) if (float(i) < uSk.z && uF[i].y < 0.5) gap = min(gap, length(vO.xz - uB[i].xy) - uF[i].w + 3.0); fxCov *= fxEdge(gap); fxCov *= 1.0 - smoothstep(0.72, 0.99, length(vO.xz) / uSk.w); if (fxCov < 0.004) discard; }
  // the face: heads as fine grain that goes with the skin (from the cap's middle on the cap, from the world on the flat, the one over into the other in the bend), and wide soft patches
  vec3 a = uSk.x > 0.0 ? abs(vN) : abs(vC1); if (vS.y < 0.5) a = vec3(0.0, 1.0, 0.0); int ch = a.y > max(a.x, a.z) ? 0 : a.x > a.z ? 1 : 2; vec2 cp = ch == 0 ? vC1.xz : ch == 1 ? vC1.zy : vC1.xy, fl = vO.xz; vec3 A1 = ch == 1 ? vTz : vTx, A2 = ch == 0 ? vTz : vTy; float near = clamp(1.7 - px * 0.7, 0.0, 1.0);
  vec4 gn = texture(uGrain, vec3(fl * 0.030, 4.0)), gw = texture(uGrain, vec3(fl.yx * 0.0121 + 0.3, 5.0)); float big = ns(fl * 0.021 + 3.0); vec2 dx = dFdx(cp), dy = dFdy(cp);
  if (vS.y > 0.002) { gn = mix(gn, textureGrad(uGrain, vec3(cp * 0.030, 4.0), dx * 0.030, dy * 0.030), vS.y); gw = mix(gw, textureGrad(uGrain, vec3(cp.yx * 0.0121 + 0.3, 5.0), dx.yx * 0.0121, dy.yx * 0.0121), vS.y); big = mix(big, ns(cp * 0.021 + 7.0), vS.y); }   // (the wide flat skin, most of what is painted, needs none of the bubbles' own)
  float h = gn.b, w = gw.b;
  float mott = ns(fl * 0.052 + uT * 0.03); m.col = mix(vec3(0.53, 0.235, 0.19), vec3(0.78, 0.43, 0.32), 0.55 * big + 0.45 * mott); m.col *= (1.0 + 0.75 * (h - 0.5) * near + 0.55 * (w - 0.5)) * mix(1.0, 0.86 + 0.26 * ns(fl * 0.0085 + 5.0), 1.0 - vS.y);
  { float far = smoothstep(230.0, 430.0, length(fl)) * step(0.5, vS.z); if (far > 0.0) { vec2 q = vec2(fl.x / 11.0, fl.y / 46.0); float ro = floor(q.x), c0 = hs(vec2(ro, 1.7)); q.y += c0 * 9.0; vec2 id = vec2(ro, floor(q.y)); float h1 = hs(id), h2 = hs(id + 31.0), y = fract(q.y), x = (fract(q.x) - 0.5 - 0.5 * (h1 - 0.5)) * 11.0 + 2.5 * (h2 - 0.5) * (1.0 - y), wx = 0.75 + 0.5 * px; float tall = 0.25 + 0.6 * h2, st = smoothstep(wx, wx * 0.4, abs(x)) * step(1.0 - y, tall) * min(1.4 / wx, 1.0), tp = smoothstep(2.6 + px, 1.2, length(vec2(x + 1.6 * sin(y * 40.0 + h1 * 9.0), (fract((1.0 - y) * 9.0) - 0.5) * 4.6))) * step(1.0 - y, tall) * step(0.3 * tall, 1.0 - y) * min(2.2 / (1.2 + px), 1.0); m.col = mix(m.col, vec3(0.70, 0.40, 0.31) * 0.72, 0.55 * st * far); m.col = mix(m.col, vec3(0.95, 0.66, 0.36), 0.70 * tp * far); } }
  m.n = normalize(m.n - (A1 * (gn.r - 0.5) + A2 * (gn.g - 0.5)) * (0.9 * near) - (A2 * (gw.r - 0.5) + A1 * (gw.g - 0.5)) * 0.8);
  if (uSk.x > 0.0) m.col = mix(m.col, vec3(0.42, 0.105, 0.20) * (0.8 + 0.5 * big), 0.86 * vS.y * step(vS.z, 0.5));
  m.rough = 0.62 - 0.10 * h; m.wrap = 0.35; vec2 s = vShade(vP, m.n); if (uSk.x > 0.0) s = mix(s, vec2(1.0), vS.y); m.sun *= s.x; m.open *= s.y * (1.0 - 0.55 * vS.w); m.sun *= 1.0 - 0.25 * vS.w; if (vN.y < -0.2 && vS.z < 0.5 && uSk.x < 0.0) { m.col *= vec3(0.8, 0.72, 0.78); }
}
`;
  // smooth jitter of time, and how the virus is turned (e: a THREE.Euler): the ride's set takes it over at HAND with euler(e, 1, t, 0)
  const nz = (t, s) => (Math.sin(t * .83 + s) + .7 * Math.sin(t * 1.37 + 2.1 * s) + .5 * Math.sin(t * 2.29 + 3.7 * s) + .28 * Math.sin(t * 4.1 + 5.3 * s)) / 1.6, loose = u => 1 - .93 * sm(.14, .4, u);
  const euler = (e, u, t, anti) => { const free = loose(u); return e.set(.5 + 1.1 * Math.sin(u * 13) * free + .22 * free * nz(t * .55, 1.2) + .02 * nz(t, 4), .9 - 2.4 * Math.min(u, .4) + .30 * free * nz(t * .5, 3.3) + .02 * nz(t, 6), -4.2 * (Math.min(u, .4) - .4) + .22 * free * nz(t * .6, 7.7) + .018 * nz(t, 8) - 1.6 * sm(.7, 1, anti)); };
  return { R, RB, RIM, MAXB, HAND, sm, mix, bend, full, middle, SKIN, SHEAD, ROW, SBODY, nz, loose, euler };
})();
SETS.virus = function (K) {
  const { THREE } = K, set = K.newSet('virus'), f = FX.of(set), L = TRIP.level(set, SETS.virus.world), G = L.g, { R, RB, RIM, MAXB, HAND, sm, mix, bend, full, middle, SKIN, SHEAD, ROW, SBODY, nz, loose, euler } = VIRUS, M = MODELS.meta('virus');
  f.fog(4.5, .13); f.gain(1.12, 1.0, .55, 1.06); f.uDeep.value = 1;
  const rnd = s => () => { s = Math.imul(s, 48271) % 2147483647; return (s & 0xffffff) / 16777216; }, u1 = v => ({ value: v }), V4 = (a, b, c, d) => new THREE.Vector4(a, b, c, d), sq = c => FX.lin(c).map(x => Math.round(255 * Math.sqrt(Math.min(1, x)))), add = (g, m, to = G) => { const e = new THREE.Mesh(g, m); e.frustumCulled = false; to.add(e); return e; };
  const NEAR = 1, NO = 5, SNIP = MARK.snip, sec = v => v.toFixed(3);   // (the bud that is cut free before your eyes; how many other viruses are about; when its last sugar is cut)
  const U = { uG: { value: Array.from({ length: MAXB }, () => V4(R, 0, 0, 0)) }, uO: { value: Array.from({ length: NO }, () => V4(0, 0, 0, 30)) }, uOq: { value: Array.from({ length: NO }, () => V4(0, 0, 0, 1)) }, uOl: { value: Array.from({ length: NO }, () => V4(0, 1, 0, 0)) }, uB: { value: Array.from({ length: MAXB }, () => V4(0, 0, 0, 30)) }, uF: { value: Array.from({ length: MAXB }, () => V4(0, 0, 0, RIM)) }, uSk: { value: V4(-1, R, 1, 6000) }, uVS: { value: V4(0, 9, 0, .1) }, uVSz: { value: V4(1, 0, 0, 0) }, uVP: { value: new THREE.Vector3(0, 80, 0) }, uVQ: { value: V4(0, 0, 0, 1) },
    uGo: { value: V4(0, 0, 0, 0) }, uSize: { value: V4(1, 1, 1, 0) } };   // uGo: virus_in, virus_anti, story seconds, the rods' gathering; uSize: how much the small things are there (sugars, spikes on the skin)

  // ================================================================ the solids: one program, told by uKind what they are ==
  // 0 parts of the virus (spikes, its skin); 1 what stands on the cell's skin; 2 spikes on the skin and on the buds; 3 antibodies; 4 the basket's pins; 5 things that lie still; 6 the buds' threads; 7, 8 the other viruses about: their skin, their spikes
  const HEAD = `
#ifdef attribute
attribute vec4 iTo; uniform float uKind; uniform vec4 uGo, uSize, uO[${NO}], uOq[${NO}], uOl[${NO}];   // uO: another virus's middle and its skin's radius, uOq its turn, uOl how much longer than wide it is, its size
${SKIN}
float vHash(float x) { return fract(sin(x * 91.7) * 4371.13); }
vec3 vTrem(float s) { return vec3(sin(uT * 1.9 + s * 41.0) + 0.6 * sin(uT * 3.1 + s * 77.0), sin(uT * 2.3 + s * 63.0) + 0.6 * sin(uT * 3.7 + s * 19.0), sin(uT * 2.1 + s * 97.0) + 0.6 * sin(uT * 2.9 + s * 53.0)); }
#endif
`;
  const MOVE = `
float aSun = 1.0, aSky = 1.0; vec3 upL = vec3(0.0);
if (uKind < 0.5) {   // (a spike's stem stands in the dark between its neighbours; it leans a little, ever so little back and forth)
  if (iPos.w > 0.0 && length(iPos.xyz) > 1.0) { float h = p.y / 13.6; aSky = mix(0.16, 1.0, smoothstep(0.10, 0.86, h)); aSun = mix(0.05, 1.0, smoothstep(0.34, 0.90, h)); vec3 w = vTrem(tint.a); p.xz += p.y * 0.012 * w.xz * h; }
  else { aSky = 0.62; aSun = 0.42; }
}
else if (uKind < 1.5) {
  float H = iPos.y, big = iPos.w * uSize.x, seed = tint.a; vec2 c = uB[0].xy, d0 = iPos.xz - c; float r0 = length(d0); vec2 dir = d0 / max(r0, 1e-3); vec3 Fo, up; bool held = iTo.w > 0.5, strand = iTo.w > 5.0; if (strand && uSk.x < 0.0) big = 0.0;
  float th = uB[0].z, rho = uB[0].w, Re = (uSk.y + rho) * sin(th);
  if (uSk.x < 0.0 && uF[0].y < 0.5) { vec4 s = held ? skMap(r0, uSk.y, th, rho) : vec4(sqrt(r0 * r0 + Re * Re * smoothstep(0.0, 0.7, th)), 0.0, 0.0, 1.0); Fo = vec3(c.x + dir.x * s.x, -s.y + 2.0 * s.w, c.y + dir.y * s.x); up = normalize(vec3(-dir.x * s.z, s.w, -dir.y * s.z)); if (held && th > 0.6) big *= 1.0 - smoothstep(0.6, 1.3, th); }
  else { Fo = vec3(iPos.x, 2.0, iPos.z); up = vec3(0.0, 1.0, 0.0); if (held && !strand && uF[0].y > 0.5) big = 0.0; }
  for (int i = 0; i < ${MAXB}; i++) if (uSk.x > 0.0 && !strand && float(i) < uSk.z) { vec2 e = Fo.xz - uB[i].xy; float l = length(e), hole = (uG[i].x + uB[i].w) * sin(uB[i].z) + 6.0; if (uB[i].z > 0.05 && uF[i].y < 0.5) Fo.xz = uB[i].xy + e / max(l, 1e-3) * sqrt(l * l + hole * hole); }
  vec3 wv = skWave(Fo.xz); Fo.y += wv.x; up = normalize(up - vec3(wv.y, 0.0, wv.z)); vec3 tr = vTrem(seed);
  if (H < 0.5) {   // a protein: stiff, it rocks a little
    vec3 t = normalize(up + 0.035 * tr); vec3 sx = fxTurn(iQuat, vec3(1.0, 0.0, 0.0)); sx = normalize(sx - t * dot(sx, t)); vec3 sz = cross(sx, t); aSky = mix(0.45, 1.0, smoothstep(0.0, 9.0, p.y)); p *= big; p = Fo + sx * p.x + t * p.y + sz * p.z; n = sx * n.x + t * n.y + sz * n.z;
  } else {        // a tree of sugars: its stem bends from its foot to where its top is: swaying free, pushed aside by the virus's crown, or held in a hook's pocket
    H *= big; bool tip = aBake.z > 0.5; vec3 pkA = vec3(0.0); vec3 lean = vec3(vHash(seed + 0.1) - 0.5, 0.0, vHash(seed + 0.3) - 0.5); vec3 T = Fo + H * (up * 0.90 + lean * 0.9 + 0.10 * tr + vec3(0.10 + 0.5 * smoothstep(0.72, 0.95, uGo.y), 0.0, 0.0)), C = Fo + H * 0.55 * (up + lean * 0.25 + 0.03 * tr); float hold = 0.0, cutK = -1.0;
    if (held) { vec3 pk = uVP + fxTurn(uVQ, iTo.xyz); pkA = pk; float l = length(pk - Fo); hold = (1.0 - smoothstep(1.02, 1.22, l / H)) * uVSz.y; if (strand) { cutK = uGo.z - (iTo.w - 10.0 + ${sec(SNIP)}); hold = tip ? 1.0 : cutK < 0.0 ? 1.0 : exp(-7.0 * cutK) * cos(14.0 * cutK); } vec3 side = normalize(cross(pk - Fo, vec3(0.3, 0.2, 1.0))); float slack = sqrt(max(H * H - l * l, 0.0)); T = mix(T, pk, hold); C = mix(C, mix(Fo, pk, 0.55) + side * (slack * 0.45 * (vHash(seed + 0.7) > 0.5 ? 1.0 : -1.0)) + up * (0.12 * H), hold); }
    vec3 e = T - uVP; float l = length(e), rr = mix(64.0, 34.0, smoothstep(0.7, 1.7, th)); if (l < rr && hold < 0.99 && uSk.x < 0.0) T = mix(uVP + e / max(l, 1e-3) * rr, T, hold); e = C - uVP; l = length(e); if (l < rr && uSk.x < 0.0) C = uVP + e / max(l, 1e-3) * rr;
    float v = p.y * iPos.w / max(iPos.y * iPos.w, 1e-3), w = 1.0 - v; vec3 B = w * w * Fo + 2.0 * w * v * C + v * v * T, t = normalize(2.0 * w * (C - Fo) + 2.0 * v * (T - C) + vec3(0.0, 1e-3, 0.0)), sx = fxTurn(iQuat, vec3(1.0, 0.0, 0.0)); sx = normalize(sx - t * dot(sx, t)); vec3 sz = cross(sx, t);
    float px = p.x * big, pz = p.z * big; if (strand) { float k = tip ? 0.9 : 1.6; px *= k; pz *= k; } if (tip && v > 0.9) { px *= 1.0 + 0.45 * hold; pz *= 1.0 + 0.45 * hold; } px += 0.10 * length(p.xz) * sin(uT * 2.7 + p.y * 0.9 + seed * 60.0) * big; p = B + sx * px + sz * pz; n = sx * n.x + t * n.y + sz * n.z;
    if (tip && cutK > 0.0) { p = mix(pkA, p, 1.0 - smoothstep(0.5, 1.4, cutK)) + cutK * vec3(9.0 * (vHash(seed) - 0.3), -7.0, 11.0); }   // (what the scissors took off a bud's last sugars)
    if (tip && iTo.w < 0.0) { float k = max(uGo.z + iTo.w, 0.0); p += k * vec3(iTo.x, iTo.y, iTo.z) * (1.0 - 0.06 * min(k, 6.0)) + min(k, 1.0) * 1.6 * tr; }   // (its tip is snipped off at a story second of its own, and drifts away)
    aSky = vBake.x; vBake.x = 1.0; vBake.z = tip ? 1.0 : 0.35; if (tip) vCol.a = 0.42; if (hold > 0.0) { aSky = mix(aSky, 1.0, hold); vCol.rgb *= 1.0 + (tip ? 0.32 : 0.22) * hold; }
  }
}
else if (uKind < 2.5) {   // spikes: iPos: how far from its bud's middle on the flat skin, round it, which bud (-1: none: x and z), size
  float h = p.y / 13.6; aSky = mix(0.22, 1.0, smoothstep(0.05, 0.85, h)); aSun = mix(0.15, 1.0, smoothstep(0.3, 0.9, h)); vec3 Fo, up; float big = iPos.w * uSize.y;
  if (iPos.z < -0.5) { Fo = vec3(iPos.x, 2.0, iPos.y); vec3 wv = skWave(Fo.xz); for (int i = 0; i < ${MAXB}; i++) if (float(i) < uSk.z && uF[i].y < 0.5) { vec2 e = Fo.xz - uB[i].xy; float hole = 2.0 * uG[i].x; big *= smoothstep(hole, hole + 6.0, length(e)); } Fo.y += wv.x; up = normalize(vec3(-wv.y, 1.0, -wv.z)); }
  else { int i = int(iPos.z + 0.5); vec4 b = uB[i], g = uF[i]; vec4 s; vec2 dir = vec2(cos(iPos.y), sin(iPos.y)); vec4 G4 = uG[i]; float th = b.z; if (g.y > 0.5) { th = 3.14159; float ca = 1.0 - iPos.x * iPos.x / (2.0 * G4.x * G4.x), sa = sqrt(max(1.0 - ca * ca, 0.0)); s = vec4(G4.x * sa, g.x + G4.x * ca, sa, ca); } else s = skMap(iPos.x, G4.x, b.z, b.w); if (0.5 * iPos.x * iPos.x < G4.x * G4.x * (1.0 - cos(th))) { vec2 lg = skLong(G4, th, s.w); s.y += lg.x; s.zw = normalize(vec2(s.z * lg.y, s.w)); } up = vec3(dir.x * s.z, s.w, dir.y * s.z); Fo = vec3(b.x + dir.x * s.x + G4.z * (s.y - g.y * g.x), s.y, b.y + dir.y * s.x) + up * 2.0; }
  up = normalize(up + 0.04 * vTrem(tint.a) + 0.16 * vec3(vHash(tint.a) - 0.5, vHash(tint.a + 0.5) - 0.5, vHash(tint.a + 0.2) - 0.5)); vec3 sx = fxTurn(iQuat, vec3(1.0, 0.0, 0.0)); sx = normalize(sx - up * dot(sx, up)); vec3 sz = cross(sx, up); p *= big; p = Fo + sx * p.x + up * p.y + sz * p.z; n = sx * n.x + up * n.y + sz * n.z;
}
else if (uKind < 3.5) {   // an antibody: from the open water, tumbling, to its two hooks (iTo: from where, and when)
  float k = clamp((uGo.y / 0.7 - iTo.w) / 0.34, 0.0, 1.0), e = 1.0 - k, near = 1.0 - e * e * (3.0 - 2.0 * e); e *= e; vec3 tr = vTrem(tint.a); vec4 far = normalize(vec4(sin(uT * 0.31 + tint.a * 40.0), sin(uT * 0.23 + tint.a * 90.0), cos(uT * 0.27 + tint.a * 70.0), 0.6)); far *= sign(dot(far, iQuat) + 1e-5); vec4 qq = normalize(mix(far, iQuat, smoothstep(0.35, 1.0, k)));
  p = iPos.xyz + iTo.xyz * e + tr * (0.35 + 5.0 * (1.0 - near)) + fxTurn(qq, p + vec3(0.0, 0.0, 0.0)); n = fxTurn(qq, n); aSky = 0.92;
}
else if (uKind < 4.5) {   // a pin of the basket: it comes out of the dark below and fits in as the pit's edge passes its place; at the end they all let go
  vec3 c = iTo.xyz, o = normalize(c); float a = acos(clamp(-o.y, -1.0, 1.0)), seed = iTo.w, k = clamp((uB[0].z - a * 0.92 - 0.02 - 0.12 * seed) / 0.42, 0.0, 1.0); if (uF[0].y > 0.5) k = 1.0; float off = clamp((uGo.z - ${sec(HAND - 1.35)} - 0.75 * seed) / 0.55, 0.0, 1.0) * step(${sec(HAND - 1.7)}, uGo.z), e = 1.0 - k; if (uGo.x > 0.999 && uGo.z < ${sec(HAND - 1.7)}) off = 0.0; e = e * e; vec3 q3 = p - c; vec4 tq = normalize(vec4(sin(seed * 40.0), cos(seed * 70.0), sin(seed * 90.0), 0.35)); tq = normalize(mix(vec4(0.0, 0.0, 0.0, 1.0), tq, 0.8 * e + 0.8 * off));
  float sz = smoothstep(0.0, 0.25, k) * (1.0 - smoothstep(0.35, 1.0, off)); q3 = fxTurn(tq, q3) * sz; n = fxTurn(tq, n); p = uVP + c + q3 + normalize(o + vec3(0.0, -0.9, 0.0)) * (52.0 * e) + o * (26.0 * off * off) + 0.35 * vTrem(seed) * (1.0 + 4.0 * e); aSky = vBake.x * mix(1.0, 0.7, e); vBake.x = 1.0; if (sz < 0.02) on = 0.0; p.y = min(p.y, -5.0 - uF[0].z * exp(-dot(p.xz, p.xz) / 110.0) + 0.04 * p.y);
}
else if (uKind < 5.5) { p = iPos.xyz + fxTurn(iQuat, p * iPos.w * smoothstep(0.0, 0.7, uSize.z)) + 0.5 * vTrem(floor(tint.a * 200.0) * 0.005); n = fxTurn(iQuat, n); aSky = 0.35 + 0.65 * smoothstep(-190.0, -10.0, p.z); aSun = aSky; }
else if (uKind < 6.5) { float k = smoothstep(iTo.w, iTo.w + 0.55, uGo.w), e = 1.0 - k; vec4 b = uB[0], g = uF[0]; vec4 qq = normalize(mix(normalize(vec4(0.5, 0.2, 0.6, 0.6)), iQuat, k)); vec3 at0 = vec3(b.x, (uG[0].x + b.w) * (-cos(b.z)) + b.w, b.y); p = at0 + iPos.xyz + iTo.xyz * e + fxTurn(qq, p) + 0.4 * vTrem(iTo.w); n = fxTurn(qq, n); aSky = 0.8; }
else {   // another virus: a ball, an oval or a finger about its own y; iPos: a spike's place on it (how far along, a cosine; how far round), which virus, its size
  int i = int((uKind < 7.5 ? iPos.x : iPos.z) + 0.5); vec4 o = uO[i], l = uOl[i], G4 = vec4(o.w, l.x, 0.0, 0.0); vec3 d = uKind < 7.5 ? normalize(p) : vec3(sqrt(1.0 - iPos.x * iPos.x) * cos(iPos.y), iPos.x, sqrt(1.0 - iPos.x * iPos.x) * sin(iPos.y)); vec2 lg = skLong(G4, 3.14159, d.y); vec3 c = vec3(d.x * o.w, d.y * o.w + lg.x - 0.5 * l.x, d.z * o.w), u = normalize(vec3(d.x * lg.y, d.y, d.z * lg.y)); c.x += l.z * c.y * c.y / 100.0;
  if (uKind < 7.5) { p = c; n = u; aSky = 0.62; aSun = 0.42; }
  else { float h = p.y / 13.6; aSky = mix(0.22, 1.0, smoothstep(0.05, 0.85, h)); aSun = mix(0.15, 1.0, smoothstep(0.3, 0.9, h)); vec3 up = normalize(u + 0.16 * vec3(vHash(tint.a) - 0.5, vHash(tint.a + 0.5) - 0.5, vHash(tint.a + 0.2) - 0.5)), sx = fxTurn(iQuat, vec3(1.0, 0.0, 0.0)); sx = normalize(sx - up * dot(sx, up)); vec3 sz = cross(sx, up); p *= iPos.w; p = c + sx * p.x + up * p.y + sz * p.z; n = sx * n.x + up * n.y + sz * n.z; }
  aSky *= 0.8; aSun *= 0.8;   // (they are not the one we follow)
  p = o.xyz + fxTurn(uOq[i], p * l.y); n = fxTurn(uOq[i], n); upL = fxTurn(uOq[i], u);
}
if (uKind > 0.5) { at = vec4(0.0, 0.0, 0.0, 1.0); q = vec4(0.0, 0.0, 0.0, 1.0); }
`;
  const LAST = `
{ float v = 1.0; if (uKind < 0.5 || (uKind > 2.5 && uKind < 3.5)) { vec3 c = (W * vec4(0.0, 0.0, 0.0, 1.0)).xyz; float r = max(length(vP - c), 1e-5), d = dot((vP - c) / r, uKey), sd = smoothstep(-0.30, 0.34, d + 0.12); aSun *= uSk.x > 0.0 ? mix(sd, 1.0, 0.5) : sd; aSky *= 0.62 + 0.38 * smoothstep(-0.9, 0.6, d); if (uSk.x < 0.0) { vec3 o = (vP - c) / r; aSky *= mix(1.0, 0.45, uVSz.z * smoothstep(0.35, -0.9, o.y)); } }
  else if (uKind < 2.5) { vec2 s = vShade(vP, vN); if (uKind < 1.5 && iTo.w > 0.5) s = mix(s, vec2(1.0), 0.6 * uVSz.y); aSun *= s.x; aSky *= s.y; if (uKind > 1.5 && iPos.z > -0.5) { vec3 c = (uSI * modelMatrix * vec4(uB[int(iPos.z + 0.5)].x, uF[int(iPos.z + 0.5)].x, uB[int(iPos.z + 0.5)].y, 1.0)).xyz; aSun *= smoothstep(-0.35, 0.3, dot(normalize(vP - c), uKey) + 0.1); } }
  else if (uKind > 6.5) { float d = dot(normalize(mat3(uSI) * mat3(modelMatrix) * upL), uKey); aSun *= smoothstep(-0.35, 0.30, d + 0.1); aSky *= 0.62 + 0.38 * smoothstep(-0.9, 0.6, d); }
  vBake.x *= aSky; vBake.y *= aSun; }
`;
  const solid = (geo, kind, o = {}) => { const m = FX.solid(set, Object.assign({ geo, rough: .62, wrap: .42, near: 0, flat: true, head: HEAD, move: MOVE, last: LAST, uniforms: { ...U, uKind: u1(kind) } }, o)); return m; };   // (nothing of it but the skin comes near your seat: no soft cut, so what is hidden costs a headset nothing)

  // ================================================================ the virus: its spikes at three sizes, sorted by which way they face ==
  const v = new THREE.Group(); G.add(v); const SP = MODELS.arr('virus', 'spikes'), NS = SP.length / 10, carry = [1, 1, 1];
  const env = add(FX.inst(MODELS.geo('virus', 'envelope', 0), 1), null, v); env.geometry.attributes.iPos.array.set([0, 0, 0, 1]); env.material = solid(env.geometry, 0, { rough: .55, grain: { tile: 4, scale: .034, bump: .9, col: .7 } });
  const LOD = [['ha', 0], ['ha', 1], ['ha', 3], ['na', 0], ['na', 1], ['na', 2]].map(([n, l]) => { const g = FX.inst(MODELS.geo('virus', n, l), n === 'ha' ? 300 : 40), e = add(g, null, v); e.material = solid(g, 0); for (const k of ['iPos', 'iQuat', 'iTint']) g.attributes[k].setUsage(THREE.DynamicDrawUsage); return { g, e, P: g.attributes.iPos.array, Q: g.attributes.iQuat.array, C: g.attributes.iTint.array, n: 0 }; });
  const TINT = new Uint8Array(4 * NS); for (let i = 0; i < NS; i++) { const a = SP[10 * i + 8], b = SP[10 * i + 9]; const na = SP[10 * i + 7]; TINT.set([255 - 26 * a, 255 - 26 * a - (na ? 14 : 34) * b, 255 - 26 * a - (na ? 24 : 20) * (1 - b), 255 * b], 4 * i); }
  const DIR = new Float32Array(3 * NS); for (let i = 0; i < NS; i++) { const l = Math.hypot(SP[10 * i], SP[10 * i + 1], SP[10 * i + 2]); for (let k = 0; k < 3; k++) DIR[3 * i + k] = SP[10 * i + k] / l; }
  // which spike is drawn how finely: by how far it is turned to your seat (e: from the virus towards the seat, in its own frame)
  // nb: it is the near bud: which way is up (in its own frame), how far round its cap goes, its radius, its scissors' snap: hooks only where the cap is
  function sort(ex, ey, ez, fine, nb) {
    for (let k = 0; k < 6; k++) LOD[k].n = 0;
    for (let i = 0; i < NS; i++) { const c = DIR[3 * i] * ex + DIR[3 * i + 1] * ey + DIR[3 * i + 2] * ez; if (c < -.52) continue; let big = 1; if (nb) { const a = Math.acos(Math.max(-1, Math.min(1, DIR[3 * i] * nb[0] + DIR[3 * i + 1] * nb[1] + DIR[3 * i + 2] * nb[2]))); big = 1 - sm(nb[3] - .42, nb[3] - .26, a); if (big < .02) continue; if (SP[10 * i + 7]) big *= 1 + nb[5]; } const o = LOD[(SP[10 * i + 7] ? 3 : 0) + (fine > 19 ? 2 : fine > 9 ? (c > fine - 9.8 ? 1 : 2) : c > fine ? 0 : c > -.10 ? 1 : 2)], j = 4 * o.n++; for (let k = 0; k < 3; k++) o.P[j + k] = nb ? DIR[3 * i + k] * nb[4] : SP[10 * i + k]; o.P[j + 3] = big; for (let k = 0; k < 4; k++) { o.Q[j + k] = SP[10 * i + 3 + k]; o.C[j + k] = TINT[4 * i + k]; } }
    for (let k = 0; k < 6; k++) { const o = LOD[k], A = o.g.attributes; o.g.instanceCount = o.n; o.e.visible = o.n > 0; A.iPos.needsUpdate = A.iQuat.needsUpdate = A.iTint.needsUpdate = true; }
  }

  // ================================================================ where the virus is ==
  // the way it takes: [virus_in, x, y, z]: it comes from above, touches at .2, rolls over the sugars and is held at .4; then the skin's own shape says where it is
  const WAY_ = [[0, -70, 205, -60], [.06, 34, 142, -34], [.12, -16, 112, -30], [.17, 14, 98, -26], [.2, 27, 87, -24], [.26, 13, 82, -23], [.33, 5, 78, -22], [.4, 0, 75, -21]], pos = [0, 0, 0], Q = new THREE.Quaternion(), q1 = new THREE.Quaternion(), Qi = new THREE.Quaternion(), ax = new THREE.Vector3(), eul = new THREE.Euler(), eye = new THREE.Vector3();
  function pit(u) { const x = Math.min(1, Math.max(0, (u - .43) / .5)), th = full(R) * mix(x, sm(0, 1, x), .45), rho = bend(th, R); return [th, rho]; }
  function pose(u, t, anti) {
    let i = 0; while (i < WAY_.length - 2 && WAY_[i + 1][0] <= u) i++; const a = WAY_[Math.max(0, i - 1)], b = WAY_[i], c = WAY_[i + 1], d = WAY_[Math.min(WAY_.length - 1, i + 2)], x = Math.min(1, Math.max(0, (u - b[0]) / (c[0] - b[0]))), x2 = x * x, x3 = x2 * x, h = c[0] - b[0], sb = i ? h / (c[0] - a[0]) : .5, sc = h / (d[0] - b[0]);
    for (let k = 1; k < 4; k++) { const m0 = i ? (c[k] - a[k]) * sb : c[k] - b[k], m1 = (d[k] - b[k]) * sc; pos[k - 1] = (2 * x3 - 3 * x2 + 1) * b[k] + (x3 - 2 * x2 + x) * m0 + (3 * x2 - 2 * x3) * c[k] + (x3 - x2) * m1; }
    const [th, rho] = pit(u), w = sm(.4, .52, u); pos[1] = mix(pos[1], -middle(th, R, rho), w); pos[2] = mix(pos[2], 0, sm(.42, .7, u)); pos[0] = mix(pos[0], 0, w);
    const jt = (5.2 * loose(u) + .3) * (1 - .75 * w); if (anti > 0) { const g = sm(.72, 1, anti), bump = Math.sin(Math.PI * sm(.42, .62, anti)) + .8 * Math.sin(Math.PI * sm(.6, .78, anti)); pos[0] = mix(pos[0], -4, sm(0, .3, anti)) + 6 * bump + 300 * g * g; pos[1] = mix(pos[1], 92, sm(0, .3, anti)) - 13 * bump + 66 * g; pos[2] = mix(pos[2], -30, sm(0, .3, anti)) - 40 * g; }
    pos[0] += jt * nz(t, .3); pos[1] += jt * .8 * nz(t, 2.9); pos[2] += jt * .7 * nz(t, 5.1);
    // it tumbles as it drifts, rolls as it touches, trembles when held
    Q.setFromEuler(euler(eul, u, t, anti));
  }

  // ================================================================ what stands on the skin: proteins and sugars, one mesh of many copies ==
  // merged: [geometry, how many points] by copies, each with its place (iPos), turn, tint and aim (iTo)
  function merged(list) {
    let nv = 0, ni = 0; for (const c of list) { nv += c.geo.attributes.position.count; ni += c.geo.index.count; }
    const g = new THREE.BufferGeometry(), P = new Float32Array(3 * nv), N = new Int16Array(2 * nv), C = new Uint8Array(4 * nv), B = new Uint8Array(4 * nv), A = new Float32Array(4 * nv), Qa = new Int16Array(4 * nv), T = new Uint8Array(4 * nv), O = new Float32Array(4 * nv), I = new Uint32Array(ni); let v0 = 0, i0 = 0;
    return { *run() {
      for (const c of list) {
        const a = c.geo.attributes, n = a.position.count, [lo, sz] = c.geo.userData.box, p = a.position.array, ix = c.geo.index.array, to = c.to || [0, 0, 0, 0];
        for (let i = 0; i < n; i++) { const j = v0 + i; for (let k = 0; k < 3; k++) P[3 * j + k] = lo[k] + sz[k] * p[3 * i + k] / 65535; N[2 * j] = a.aN.array[2 * i]; N[2 * j + 1] = a.aN.array[2 * i + 1]; for (let k = 0; k < 4; k++) { C[4 * j + k] = a.aCol.array[4 * i + k]; B[4 * j + k] = a.aBake.array[4 * i + k]; A[4 * j + k] = c.at[k]; Qa[4 * j + k] = Math.round(32767 * c.q[k]); T[4 * j + k] = c.tint[k]; O[4 * j + k] = to[k]; } }
        for (let i = 0; i < ix.length; i++) I[i0 + i] = ix[i] + v0; v0 += n; i0 += ix.length; yield;
      }
      const at = (k, a, n, norm) => g.setAttribute(k, new THREE.BufferAttribute(a, n, norm)); at('position', P, 3); at('aN', N, 2, true); at('aCol', C, 4, true); at('aBake', B, 4, true); at('iPos', A, 4); at('iQuat', Qa, 4, true); at('iTint', T, 4, true); at('iTo', O, 4); g.setIndex(new THREE.BufferAttribute(I, 1)); g.userData = { box: [[0, 0, 0], [1, 1, 1]] };
    }, g };
  }
  const stand = [], r = rnd(4177), yaw = () => { const a = r() * Math.PI; return [0, Math.sin(a), 0, Math.cos(a)]; }, spots = [], free = (x, z, d) => { for (const s of spots) if ((s[0] - x) ** 2 + (s[1] - z) ** 2 < ((s[2] + d) * .5) ** 2) return false; return true; }, tone = (a, b) => { const s = 255 - 38 * r(); return [s, s - a * r(), s - b * r(), 255 * r()]; };
  // the proteins, clear of the place where it will be held
  for (let i = 0, n = 0; i < 4000 && n < 62; i++) { const z = -4 - 330 * Math.pow(r(), 1.35), x = (r() - .5) * (430 - z * .9), d = Math.hypot(x, z); if (d < 62 || d > 440 || !free(x, z, 25)) continue; const k = r(), name = k < .22 ? 'tfr' : k < .42 ? 'integrin' : k < .64 ? 'egfr' : k < .82 ? 'mhc' : 'cadherin'; spots.push([x, z, 21]); stand.push({ geo: MODELS.geo('virus', name, z > -34 ? 0 : 1), at: [x, 0, z, 1], q: yaw(), tint: tone(20, 26), to: [0, 0, 0, 0] }); n++; }
  // the sugars: those that end up in a hook first. Each of them is given a pocket it can reach at the moment it is held (or, further out, as it rolls past)
  const PK = M.pockets.map(([x, y, z]) => { const l = Math.hypot(x, z), k = 1 + 1.3 / l; return [x * k, y + .3, z * k]; }), aims = [];   // (a little out of the pocket, so its sugar is seen)
  const pocketAt = (i, k) => { ax.set(...PK[k]).applyQuaternion(q1.set(SP[10 * i + 3], SP[10 * i + 4], SP[10 * i + 5], SP[10 * i + 6])); return [ax.x + SP[10 * i], ax.y + SP[10 * i + 1], ax.z + SP[10 * i + 2]]; };
  for (const [u, n, wide] of [[.4, 19, 46], [.30, 7, 60], [.235, 5, 64]]) {
    pose(u, 3.7, 0); const cand = []; for (let i = 0; i < NS; i++) if (!SP[10 * i + 7]) for (let k = 0; k < 3; k++) { const l = pocketAt(i, k); ax.set(l[0], l[1], l[2]).applyQuaternion(Q); const x = ax.x + pos[0], y = ax.y + pos[1], z = ax.z + pos[2], d = Math.hypot(x - pos[0], z - pos[2]); if (y < pos[1] - 24 && d < wide + 6 && z < (u === .4 ? 15 : 4)) cand.push([d + (z < -34 ? 14 : 0), x, y, z, l, i]); }
    cand.sort((a, b) => a[0] - b[0]); let got = 0; const row = []; if (u === .4) for (const x0 of [-4, 9, -16, 21, -27, 32, -37, 42, -47, 48]) { let best = null, d0 = 1e9; for (const c of cand) { const d = Math.abs(c[1] - x0) * 1.2 + Math.abs(c[3] - 7) * .7 + Math.max(0, Math.hypot(c[2] - 2, c[3] + 2.5) - 31) * 3; if (d < d0 && d < 16 && !row.some(e => e[5] === c[5])) { d0 = d; best = c; } } if (best) row.push(best); }
    for (const [, x, y, z, l, i] of [...row, ...cand]) { if (got >= n) break; if (aims.some(e => e[1] === i)) continue; const side = (x - pos[0]) * .22, fx = x + side + (r() - .5) * 9, fz = Math.min(-2.5, z + (r() - .5) * 10), dist = Math.hypot(x - fx, y - 2, z - fz); if (dist > 36 || !free(fx, fz, 6)) continue; aims.push([l, i]); got++; spots.push([fx, fz, 7]); const tall = dist > 17, name = tall ? (r() < .5 ? 'tree0' : 'tree1') : 'fork0', h0 = name === 'tree0' ? 27 : name === 'tree1' ? 21 : 11, s = Math.min(1.35, dist * (1.03 + .10 * r()) / h0); stand.push({ geo: MODELS.geo('virus', name, 0), at: [fx, h0, fz, s], q: yaw(), tint: tone(10, 22), to: [...l, 1] }); }
  }
  // then the rest of the lawn, dense at the cut, thinner far back; some lose their tips to the scissors (iTo.w: minus the story second)
  for (let i = 0, n = 0; i < 14000 && n < 420; i++) { const z = -2 - 430 * Math.pow(r(), 1.8), x = (r() - .5) * (450 - z * 1.0), d = Math.hypot(x, z + 10); if (d > 445 || !free(x, z, 9 - z * .016)) continue; const under = d < 44, k = r(), name = under ? (k < .5 ? 'fork1' : 'stub') : k < .20 ? 'tree0' : k < .42 ? 'tree1' : k < .66 ? 'fork0' : k < .84 ? 'fork1' : 'stub', h0 = { tree0: 27, tree1: 21, fork0: 11, fork1: 8, stub: 4.4 }[name]; spots.push([x, z, 8.5 - z * .017]);
    const cut = !under && d < 100 && z > -80 && r() < .5; stand.push({ geo: MODELS.geo('virus', name, z > -26 && Math.abs(x) < 90 ? 0 : 1), at: [x, h0, z, .78 + .5 * r()], q: yaw(), tint: tone(10, 26), to: cut ? [6 + 9 * r(), 3 + 7 * r(), 5 * (r() - .5), -(MARK.sugar - .1 + 6.5 * r())] : [0, 0, 0, 0] }); n++; }
  const lawn = merged(stand), some = n => stand.slice(0, n).reduce((a, c) => a + c.geo.index.count, 0), lawnN = Array.from({ length: stand.length + 1 }, (e, i) => some(i)); for (const _ of lawn.run()) { /* (a copy at a time) */ }
  const grass = add(lawn.g, solid(lawn.g, 1, { rough: .55, thin: .42, wrap: .6 }));

  // ================================================================ the cell's skin: one mesh of rows round its buds, the flat beyond, and the edge in the cut ==
  // position: (row 0 to 1, round it or side, what: 0 a bud's own piece, 1 the flat, 2 the edge), normal: (which bud, layer 1 up -1 down, across the edge 0 to 1)
  const skinGeo = (() => {
    const P = [], N = [], I = [], sheet = (rows, cols, what, bud, layer, from, to) => { const o = P.length / 3; rows.forEach(u => { for (let j = 0; j <= cols; j++) { P.push(u, from + (to - from) * j / cols, what); N.push(bud, layer, 0); } }); for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < cols; j++) { const a = o + i * (cols + 1) + j, b = a + cols + 1; I.push(a, b, a + 1, a + 1, b, b + 1); } }, U_ = (n, a, b) => Array.from({ length: n }, (_, i) => a + (b - a) * i / (n - 1));
    const start = [], mark = () => start.push(I.length);
    const edge = (rows, bud) => { for (const side of [-1, 1]) { const o = P.length / 3; for (const u of rows) for (const c of [0, 1]) { P.push(u, side, 2); N.push(bud, 0, c); } for (let i = 0; i < rows.length - 1; i++) { const a = o + 2 * i; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } } };
    mark(); edge([...U_(41, 0, .5), ...U_(17, .5, .75), ...U_(15, .75, 1), ...U_(31, 1, 1.8).slice(1), ...U_(9, 1.8, 2).slice(1)], 0); mark();
    sheet([...U_(22, 0, .5), ...U_(12, .5, .75).slice(1), ...U_(8, .75, 1).slice(1)], 72, 0, 0, 1, 0, 2 * Math.PI); sheet([...U_(14, 0, .5), ...U_(9, .5, .75).slice(1), ...U_(5, .75, 1).slice(1)], 30, 0, 0, -1, Math.PI, 2 * Math.PI); mark();
    sheet([...U_(37, 0, .8), ...U_(9, .8, 1).slice(1)], 54, 1, 0, 1, Math.PI, 2 * Math.PI); mark();
    for (let b = 1; b < MAXB; b++) if (b === NEAR) sheet([...U_(24, 0, .5), ...U_(19, .5, .75).slice(1), ...U_(6, .75, 1).slice(1)], 56, 0, b, 1, 0, 2 * Math.PI); else sheet([...U_(13, 0, .5), ...U_(8, .5, .75).slice(1), ...U_(4, .75, 1).slice(1)], 26, 0, b, 1, 0, 2 * Math.PI); mark();
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); g.userData.start = start; return g;
  })();
  const skinM = FX.solid(set, { geo: skinGeo, rough: .6, wrap: .35, soft: true, near: 1.06, side: THREE.DoubleSide, head: SHEAD, move: ROW, body: SBODY, grain: { scale: 1, bump: 0, tile: 4 }, uniforms: U }), skin = add(skinGeo, skinM);

  // ================================================================ the basket, actin under the skin, the crowd ==
  const bk = MODELS.geo('virus', 'basket'), bg = new THREE.BufferGeometry(); { const of = MODELS.arr('virus', 'pinOf'), at = MODELS.arr('virus', 'pins'), n = of.length, O = new Float32Array(4 * n), P1 = new Float32Array(4 * n), r3 = rnd(99), seed = Array.from({ length: M.pins }, () => r3()); for (let i = 0; i < n; i++) { const k = of[i]; O[4 * i] = at[3 * k]; O[4 * i + 1] = at[3 * k + 1]; O[4 * i + 2] = at[3 * k + 2]; O[4 * i + 3] = seed[k]; P1[4 * i + 3] = 1; } for (const k in bk.attributes) bg.setAttribute(k, bk.attributes[k]); bg.setIndex(bk.index); bg.userData = bk.userData; bg.setAttribute('iTo', new THREE.BufferAttribute(O, 4)); bg.setAttribute('iPos', new THREE.BufferAttribute(P1, 4)); bg.setAttribute('iQuat', new THREE.BufferAttribute(new Float32Array(4 * n).map((_, i) => (i % 4 === 3 ? 1 : 0)), 4)); bg.setAttribute('iTint', new THREE.BufferAttribute(new Uint8Array(4 * n).fill(255), 4, true)); }
  const basket = add(bg, solid(bg, 4, { rough: .72 }));
  const ropes = []; { const r4 = rnd(311); for (let i = 0; i < 17; i++) { let x = (r4() - .5) * 560, y = -16 - 130 * Math.pow(r4(), 1.2), z = -14 - 120 * r4(), a = r4() * 6.28, b = (r4() - .5) * .55; const n = 3 + Math.floor(5 * r4()); for (let k = 0; k < n; k++) { a += (r4() - .5) * .10; b += (r4() - .5) * .07; const d = [Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b)], ex = x + 36 * d[0], ey = y + 36 * d[1], ez = z + 36 * d[2]; if (ez > -5 || ey > -11 || Math.hypot(x, y + 80, z) < 96 || Math.hypot(ex, ey + 80, ez) < 96) break; q1.setFromUnitVectors(ax.set(0, 1, 0), eye.set(...d)); ropes.push({ geo: MODELS.geo('virus', 'actin', z > -70 ? 0 : 1), at: [x, y, z, 1], q: [q1.x, q1.y, q1.z, q1.w], tint: [165, 180, 182, 255 * i / 17] }); x = ex; y = ey; z = ez; } } }
  const rope = merged(ropes); for (const _ of rope.run()) { /* (a piece at a time) */ } const actin = add(rope.g, solid(rope.g, 5, { rough: .75 }));
  // the crowd: small proteins as pictures that know which way their surface faces (models/virus-atoms.py), each with its own size, turn and tint; inside the cell teal and dusky, outside few and pale
  const TS = M.tiles, NC = 3600, KINDS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 15], rc = rnd(717), cr = []; const TEAL = ['#3f7f80', '#4a8c86', '#35707a', '#5a968a', '#3a6f86', '#6a9a86'].map(sq);
  for (let i = 0; i < NC; i++) { const big = i < 70, k = big ? Math.floor(rc() * 2) : KINDS[2 + Math.floor(Math.pow(rc(), .8) * 11)], s = TS[k], z = -s - 4 - (big ? 150 : 185) * Math.pow(rc(), big ? .8 : 1.15), y = -7 - s - (big ? 320 : 340) * Math.pow(rc(), .85), x = (rc() - .5) * (700 - z * .8), c = TEAL[Math.floor(rc() * 6)], q = .72 + .28 * rc(); cr.push([x, y, z, s, c[0] * q * (big ? 1.12 : 1), c[1] * q, c[2] * q, k, rc()]); }
  for (let i = 0; i < 4000; i++) { const big = i < 110, k = big ? Math.floor(rc() * 2) : KINDS[2 + Math.floor(Math.pow(rc(), .8) * 11)], s = TS[k], side = rc() < .74, z = -s - 4 - 150 * rc(), x = side ? (rc() < .5 ? -1 : 1) * (285 + 385 * Math.pow(rc(), 1.15)) : (rc() - .5) * 700, y = side ? -7 - s - 520 * Math.pow(rc(), .8) : -340 - 220 * rc(), c = TEAL[Math.floor(rc() * 6)], q = .72 + .28 * rc(); cr.push([x, y, z, s, c[0] * q, c[1] * q, c[2] * q, k, rc()]); }
  for (let i = 0; i < 70; i++) { const k = [12, 13, 14, 12][Math.floor(rc() * 4)], z = 60 - 420 * rc(), y = 50 + 230 * rc(), x = (rc() - .5) * (560 - z * .6), q = .8 + .2 * rc(); cr.push([x, y, z, TS[k], 176 * q, 150 * q, 158 * q, k, rc()]); }
  cr.sort((a, b) => b[2] - a[2]);
  const crowd = FX.beads(set, cr.length, { rough: .7, wrap: .4, split: false, uniforms: { ...U, uTiles: { value: MODELS.tex('virus', 'tiles') } }, order: 3, head: `varying vec4 vTl; uniform sampler2D uTiles;\n#ifdef attribute\nuniform vec4 uSize, uGo;\n${SKIN}\n#endif\n`,
    move: `{ r *= smoothstep(iAux.z * 0.8, iAux.z * 0.8 + 0.2, uSize.z); if (r < 0.3) P.y = 1e7; float k = floor(iAux.y * 255.0 + 0.5), s = iAux.z, dx = iAux.w; vec3 tr = vec3(sin(uT * 1.1 + s * 80.0) + 0.6 * sin(uT * 2.3 + dx * 90.0), sin(uT * 1.3 + dx * 70.0) + 0.6 * sin(uT * 1.9 + s * 60.0), 0.0); bool out_ = P.y > 0.0; P += tr * (out_ ? 7.0 : 1.3); float a = s * 6.283 + (out_ ? 0.5 : 0.16) * sin(uT * 0.7 + dx * 50.0); vTl = vec4(mod(k, 4.0), floor(k / 4.0), cos(a), sin(a));
  if (!out_) { if (uSk.x < 0.0) { float R1 = uSize.w; vec3 c = uVP, e = P - c; float l = max(length(e), 1.0); P = c + e / l * pow(l * l * l + R1 * R1 * R1, 0.33333); P.z = min(P.z, -r - 1.0); } P.y = min(P.y, -6.0 - r); for (int i = 0; i < ${MAXB}; i++) if (uSk.x > 0.0 && float(i) < uSk.z && uB[i].z > 0.6 && P.y > -12.0 - r) { } shade = mix(0.12, 1.0, exp(P.z / 75.0)) * mix(0.42, 1.0, smoothstep(-330.0, -20.0, P.y)) * (1.0 - 0.7 * smoothstep(380.0, 680.0, abs(P.x))); } else { float g = max(uGo.y - 0.72, 0.0) * 3.6; P.y += 26.0 * sin(uT * 0.05 + s * 30.0); P.x += 240.0 * g * g; shade = 0.9; } }`,
    body: `{ vec3 X = normalize(cross(vec3(0.0, 1.0, 0.0), vF) + vec3(1e-5, 0.0, 0.0)), Y = cross(vF, X); vec2 w = vec2(vTl.z * vQ.x - vTl.w * vQ.y, vTl.w * vQ.x + vTl.z * vQ.y); vec4 t = texture2D(uTiles, (vTl.xy + clamp(vec2(0.5 + 0.5 * w.x, 0.5 - 0.5 * w.y), 0.01, 0.99)) * 0.25); a = t.a; if (a < 0.03) discard; vec2 e = t.rg * 2.0 - 1.0; vec2 o = vec2(vTl.z * e.x + vTl.w * e.y, -vTl.w * e.x + vTl.z * e.y); m.n = normalize(X * o.x + Y * o.y + vF * sqrt(max(1.0 - dot(e, e), 0.02))); m.open *= t.b; m.sun *= t.b; m.emi = vec3(0.0); }` });
  for (let i = 0; i < cr.length; i++) { const c = cr[i]; crowd.at.iPos.set([c[0], c[1], c[2], c[3]], 4 * i); crowd.at.iCol.set([c[4], c[5], c[6], 0], 4 * i); crowd.at.iAux.set([255, c[7], 255 * c[8], 255 * ((c[8] * 7.7) % 1)], 4 * i); }
  crowd.sent(); G.add(crowd);

  // ================================================================ the antibodies: each on two hooks that stand side by side ==
  const NB = 96, sites = []; {
    const top = i => { ax.set(0, 13.2, 0).applyQuaternion(q1.set(SP[10 * i + 3], SP[10 * i + 4], SP[10 * i + 5], SP[10 * i + 6])); return [ax.x + SP[10 * i], ax.y + SP[10 * i + 1], ax.z + SP[10 * i + 2]]; }, T = []; for (let i = 0; i < NS; i++) T.push(SP[10 * i + 7] ? null : top(i));
    const pairs = []; for (let i = 0; i < NS; i++) if (T[i]) for (let j = i + 1; j < NS; j++) if (T[j]) { const d = Math.hypot(T[i][0] - T[j][0], T[i][1] - T[j][1], T[i][2] - T[j][2]); if (d > 8.6 && d < 13.5) pairs.push([Math.abs(d - 10.8), i, j]); }
    pairs.sort((a, b) => a[0] - b[0]); const used = new Set(); for (const [, i, j] of pairs) { if (sites.length >= NB) break; if (used.has(i) || used.has(j)) continue; const A = T[i], B = T[j], m = [0, 1, 2].map(k => (A[k] + B[k]) / 2), l = Math.hypot(...m), up = m.map(x => x / l); if (sites.some(s => Math.hypot(s.m[0] - m[0], s.m[1] - m[1], s.m[2] - m[2]) < 8.5)) continue; used.add(i); used.add(j); let x = [0, 1, 2].map(k => B[k] - A[k]), d = x[0] * up[0] + x[1] * up[1] + x[2] * up[2]; x = x.map((v, k) => v - d * up[k]); const n = Math.hypot(...x); x = x.map(v => v / n); const z = [x[1] * up[2] - x[2] * up[1], x[2] * up[0] - x[0] * up[2], x[0] * up[1] - x[1] * up[0]]; const mm = new THREE.Matrix4().makeBasis(ax.set(...x).clone(), ax.set(...up).clone(), ax.set(...z).clone()); q1.setFromRotationMatrix(mm); sites.push({ m, up, q: [q1.x, q1.y, q1.z, q1.w] }); }
  }
  const ig = [0, 1].map(l => { const g = FX.inst(MODELS.geo('virus', 'igg', l), NB); g.setAttribute('iTo', new THREE.InstancedBufferAttribute(new Float32Array(4 * NB), 4)); const e = add(g, solid(g, 3, { col: INF_DATA.colours.shut, rough: .5 }), v); return { g, e }; }), rb = rnd(53);
  { const n = [0, 0], w = new THREE.Vector3(); pose(.1, 0, .35); Qi.copy(Q).invert(); eye.set(-pos[0], 0, 300).normalize().applyQuaternion(Qi); sites.forEach(s => { const l = s.up[0] * eye.x + s.up[1] * eye.y + s.up[2] * eye.z > .12 ? 0 : 1, A = ig[l].g.attributes, i = n[l]++; A.iPos.array.set([...s.m.map((v, k) => v + 4.7 * s.up[k]), 1], 4 * i); A.iQuat.array.set(s.q, 4 * i); const c = 200 + 55 * rb(); A.iTint.array.set([c, c, 255, 255 * rb()], 4 * i);
    // (each comes from the open water, never through the skin: outwards from its place, the low ones from the side)
    w.set(...s.up).applyQuaternion(Q); const far = 90 + 110 * rb(), y = pos[1] + 64 * w.y; w.multiplyScalar(far); w.x += 50 * (rb() - .5) + (w.x < 0 ? -20 : 20); w.z = w.z * .8 + 30 * (rb() - .5); w.y = Math.max(w.y * .8 + 34 * rb(), 30 + .4 * Math.max(0, w.z) - y); w.applyQuaternion(Qi); A.iTo.array.set([w.x, w.y, w.z, .66 * rb()], 4 * i); }); ig.forEach((e, l) => { e.g.instanceCount = n[l]; e.e.visible = false; }); }

  // ================================================================ the new ones: buds at different stages, no two alike, spikes all over the skin ==
  // at: its place (x, z); R: its skin's radius; L: by how much it is drawn out; lean; th: how far round it is from when to when (seconds from the snip; no second number: until it closes); free: when it is cut free;
  // neck: how wide the skin bends at its foot; n: how thickly its hooks stand. The first is cut open and shows the eight threads, the second is the one that is cut free before your eyes
  const full3 = (r, q) => Math.PI - Math.asin((q + 2.7) / (r + q)), NR = 46;
  const BUD = [{ x: 8, z: 0, R: 45, L: 0, lean: 0, th: [1.0, 2.74], when: [-7.7, .2], neck: 6.5, n: 1 }, { x: 132, z: -68, R: NR, L: 0, lean: 0, th: [2.35], when: [-3.5, -1.0], free: -.98, neck: 22, n: 0 },
    { x: -98, z: -48, R: 31, L: 0, lean: -.04, th: [.45, 1.8], when: [-8, 1.5], neck: 9, n: .8 }, { x: 262, z: -128, R: 33, L: 34, lean: .14, th: [1.7, 2.72], when: [-8, .5], neck: 10, n: 1.1 }, { x: 30, z: -236, R: 30, L: 150, lean: -.17, th: [2.2, 2.8], when: [-8, 1], neck: 9, n: 1.15 },
    { x: 382, z: -236, R: 42, L: 7, lean: 0, th: [2.6], when: [-8, -4.4], free: -4.3, neck: 9, n: .7 }, { x: 196, z: -330, R: 47, L: 0, lean: .03, th: [.7, 2.1], when: [-8, 1], neck: 12, n: .75 }, { x: -214, z: -150, R: 43, L: 16, lean: -.08, th: [2.0, 2.86], when: [-8, 1], neck: 11, n: 1 }, { x: -70, z: -372, R: 27, L: 0, lean: 0, th: [2.7], when: [-8, -6], free: -5.8, neck: 7, n: 1.1 }];
  // spikes over a ball, an oval or a finger, by its area: [how far along it (a cosine), how far round, whether it is one of the scissors, its number]
  function over(R_, L_, n, lo, rr, keep) {
    const A = 4 * Math.PI * R_ * R_ + 1.6 * Math.PI * R_ * L_, N = Math.round(n * A / 104), sum = [0], M_ = 160; for (let i = 0; i < M_; i++) { const c = 1 - 2 * (i + .5) / M_, t = (c + 1) / 2; sum.push(sum[i] + R_ + L_ * 3 * t * (1 - t) * Math.sqrt(1 - c * c)); }
    const o = [], turn = 6.28 * rr(), cl = [0, 1, 2].map(() => { const c = 1.6 * rr() - .5, a = 6.28 * rr(); return [Math.sqrt(1 - c * c) * Math.cos(a), c, Math.sqrt(1 - c * c) * Math.sin(a)]; }); let k = 0;
    for (let i = 0; i < N; i++) { const w = (i + .5 + .5 * (rr() - .5)) / N * sum[M_]; while (sum[k + 1] < w && k < M_ - 1) k++; const c = 1 - 2 * (k + (w - sum[k]) / (sum[k + 1] - sum[k])) / M_, a = turn + i * 2.399963 + .34 * (rr() - .5), q = Math.sqrt(Math.max(0, 1 - c * c)), d = [q * Math.cos(a), c, q * Math.sin(a)]; if (c < lo || !keep(d)) continue; o.push([c, a, cl.some(e => e[0] * d[0] + e[1] * d[1] + e[2] * d[2] > .93) && rr() < .8 ? 1 : 0, rr()]); }
    return o;
  }
  const bs = [], ns = []; { const r5 = rnd(87); BUD.forEach((b, i) => { if (i !== NEAR) for (const [c, a, na, q] of over(b.R, b.L, b.n, -.93, r5, d => (i ? d[2] + .28 * d[1] > -.22 : d[2] < -.03))) (na && i ? ns : bs).push([b.R * Math.sqrt(2 * (1 - c)), a, i, 1, q]); });
    for (let i = 0; i < 260; i++) { const z = -6 - 820 * Math.pow(r5(), 1.25), x = (r5() - .5) * (980 - .9 * z); if (Math.hypot(x - BUD[NEAR].x, z - BUD[NEAR].z) > 84) bs.push([x, z, -1, 1, r5()]); } }
  const r6 = rnd(5), copies = (g, list) => list.forEach((b, i) => { const A = g.attributes; A.iPos.array.set(b.slice(0, 4), 4 * i); const a = r6() * 3.14, w = 255 - 26 * r6(); A.iQuat.array.set([0, Math.sin(a), 0, Math.cos(a)], 4 * i); A.iTint.array.set([w, w - 20 * r6(), w - 14 * r6(), 255 * b[4]], 4 * i); });
  const close = b => (b[2] < 0 ? b[1] > -140 : b[2] === 0 || b[2] === 2 || b[2] === 3), budS = [['ha', 3, bs.filter(close)], ['hafar', 0, bs.filter(b => !close(b))], ['na', 2, ns]].map(([n, l, list]) => { const g = FX.inst(MODELS.geo('virus', n, l), list.length); copies(g, list); return add(g, solid(g, 2, { near: 0 })); });

  // ================================================================ the other viruses about, at the door and on the way out: small and large, an oval, a rod, a thread, thickly and thinly set ==
  // [radius of its skin, by how much it is drawn out, its bend, how thickly set, its turn (three angles)], and where: at the door, on the way out
  const OTHER = [[34, 30, 0, .9, 1.1, .3, .5], [28, 200, .13, .7, .22, .4, .62], [25, 0, 0, 1.1, 0, 0, .4], [48, 6, 0, .5, .5, 0, -.3], [33, 70, -.10, .8, -.5, .2, -.75]], AT = [[[-196, 82, -340], [182, 210, -418], [206, 60, -240], [-385, 112, -580], [150, 300, -700]], [[-236, 236, -330], [300, 330, -420], [178, 212, -300], [-20, 330, -560], [470, 250, -520]]];
  const os = [], qO = OTHER.map(o => new THREE.Quaternion().setFromEuler(new THREE.Euler(o[4], o[5], o[6]))); { const r7 = rnd(411); OTHER.forEach((o, i) => { for (const [c, a, , q] of over(o[0], o[1], o[3], -1, r7, d => { ax.set(...d).applyQuaternion(qO[i]); return ax.z + .15 * ax.y > -.06; })) os.push([c, a, i, .92 + .16 * r7(), q]); }); }
  const othE = FX.inst(MODELS.geo('virus', 'envelope', 1), NO), othEn = add(othE, solid(othE, 7, { near: 0, rough: .55 })), othG = FX.inst(MODELS.geo('virus', 'hafar', 0), os.length), othS = add(othG, solid(othG, 8, { near: 0 })); copies(othG, os); for (let i = 0; i < NO; i++) othE.attributes.iPos.array.set([i, 0, 0, 1], 4 * i);
  function others(way, t) { OTHER.forEach((o, i) => { const p = AT[way][i]; U.uO.value[i].set(p[0] + 7 * nz(t * .5, i), p[1] + 5 * nz(t * .45, i + 3), p[2] + 5 * nz(t * .4, i + 7), o[0]); q1.setFromEuler(eul.set(.16 * nz(t * .4, i), .3 * nz(t * .23, i + 2), .12 * nz(t * .37, i + 5))).multiply(qO[i]); U.uOq.value[i].set(q1.x, q1.y, q1.z, q1.w); U.uOl.value[i].set(o[1], 1, o[2], 0); }); }

  // ================================================================ one of them cut free: held by its last sugars, which the scissors take off one after the other ==
  // where it is, c seconds from the last snip: grown until its neck closes, then it tugs, then it is off
  const nb = [0, 1, 0, 3, NR + 1.6, 0], CUTS = [-.72, -.5, -.3, -.13, 0], Q0 = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(.35, .30, .89).normalize(), new THREE.Vector3(.58, -.40, .71).normalize());
  function round(i, c) { const b = BUD[i], end = b.free === undefined ? b.th[1] : full3(b.R, b.neck); return mix(b.th[0], end, sm(b.when[0], b.when[1], c)); }
  const foot = (i, th) => mix(BUD[i].R * .5, BUD[i].neck, sm(.3, 2.4, th));
  function near(c, t) {
    const b = BUD[NEAR], th = round(NEAR, c), h = middle(th, b.R, foot(NEAR, th)), off = Math.max(0, c), tug = sm(b.free, b.free + .5, c); let jolt = 0; for (const k of CUTS) if (c > k) jolt += Math.exp(-5 * (c - k)) * Math.sin(16 * (c - k));
    pos[0] = b.x + 1.6 * jolt + tug * .8 * nz(t * 1.6, 2) + 13 * off + 5 * off * off; pos[1] = h + 4 * tug + 1.4 * jolt + tug * .6 * nz(t * 1.7, 5) + 30 * off * off / (.35 + .5 * off); pos[2] = b.z + tug * .5 * nz(t * 1.5, 8) - 6 * off * off;
    q1.setFromEuler(eul.set(.012 * tug * nz(t, 1) + .22 * off, .10 * off, .02 * jolt - .16 * off)); Q.copy(q1).multiply(Q0); return [th, h];
  }
  const strands = []; {
    near(-.2, 0); const cand = [], scis = []; for (let i = 0; i < NS; i++) if (SP[10 * i + 7]) { ax.set(DIR[3 * i], DIR[3 * i + 1], DIR[3 * i + 2]).multiplyScalar(nb[4] + 12).applyQuaternion(Q); scis.push([ax.x + pos[0], ax.y + pos[1], ax.z + pos[2]]); }
    for (let i = 0; i < NS; i++) if (!SP[10 * i + 7]) for (let k = 0; k < 3; k++) { const l = pocketAt(i, k); for (let j = 0; j < 3; j++) l[j] += DIR[3 * i + j] * nb[4] - SP[10 * i + j]; ax.set(...l).applyQuaternion(Q); const x = ax.x + pos[0], y = ax.y + pos[1], z = ax.z + pos[2], d = Math.min(...scis.map(e => Math.hypot(e[0] - x, e[1] - y, e[2] - z))); if (y > 18 && y < 48 && z > pos[2] + 4 && z < -9 && Math.abs(x - pos[0]) > 17) cand.push([(x > pos[0] ? d : 9) + .3 * Math.abs(y - 31), x, y, z, l, i]); }
    cand.sort((a, b) => a[0] - b[0]); const got = []; for (const e of cand) { if (got.length >= CUTS.length) break; if (got.some(g => g[5] === e[5] || Math.abs(g[1] - e[1]) < 7) || got.filter(g => (g[1] > pos[0]) === (e[1] > pos[0])).length > 2) continue; got.push(e); }
    got.sort((a, b) => Math.abs(b[1] - pos[0] + 6) - Math.abs(a[1] - pos[0] + 6)).forEach(([, x, y, z, l], i) => { const fx = x + .18 * (x - pos[0]) + 3 * (r() - .5), fz = Math.min(-4, z + 5 + 3 * r()), dist = Math.hypot(x - fx, y - 2, z - fz), name = dist > 21 ? 'tree0' : 'tree1', h0 = name === 'tree0' ? 27 : 21; strands.push({ geo: MODELS.geo('virus', name, 0), at: [fx, h0, fz, dist * 1.03 / h0], q: yaw(), tint: tone(10, 22), to: [...l, 10 + CUTS[i]], tip: [x, y, z] }); });
  }
  const strandM = merged(strands); for (const _ of strandM.run()) { /* (one at a time) */ } const strand = add(strandM.g, solid(strandM.g, 1, { rough: .5, thin: .42, wrap: .6 }));
  const flash = FX.glow(set, CUTS.length, { light: 5, fall: 6 }); G.add(flash);
  const RD = MODELS.arr('virus', 'rods'), threadsOf = l => Array.from({ length: 8 }, (_, i) => ({ geo: MODELS.geo('virus', 'rnp' + i, l), at: [RD[8 * i] * .92, RD[8 * i + 1] * .8 - 2, RD[8 * i + 2] * .92, .86], q: [RD[8 * i + 3], RD[8 * i + 4], RD[8 * i + 5], RD[8 * i + 6]], tint: [255, 250, 245, 255 * i / 8], to: [(i % 2 ? 1 : -1) * (18 + 7 * i), -95 - 13 * i, -26 - 6 * (i % 3), .05 * i] }));
  const rods = [0, 2].map(l => { const m = merged(threadsOf(l)); for (const _ of m.run()) { /* (one at a time) */ } return add(m.g, solid(m.g, 6, { rough: .6 })); });   // (fine on a page; a third of the triangles in a headset)
  const B = U.uB.value, F_ = U.uF.value, G_ = U.uG.value, st = skinGeo.userData.start;

  // the names of three things while the hooks try the sugars: a hook and the scissors to your side of the virus, a sugar at the cut
  const AN = { hook: [0, 0, 0], scissors: [0, 0, 0], sugar: [0, 0, 0] }, pick = (kind, x, y, z) => { let b = 0, d0 = -9; for (let i = 0; i < NS; i++) if (SP[10 * i + 7] === kind) { ax.set(DIR[3 * i], DIR[3 * i + 1], DIR[3 * i + 2]).applyQuaternion(Q); const d = ax.x * x + ax.y * y + ax.z * z; if (d > d0) { d0 = d; b = i; } } return b; }; pose(.36, 0, 0); const HK = pick(0, -.72, .1, .68), SC = pick(1, .45, .25, .85); near(-.2, 0); const SN = pick(1, .60, -.36, .71);
  const sign = (o, x, y, z, on) => { ax.set(x, y, z); if (on) ax.applyQuaternion(Q).add(v.position); ax.applyQuaternion(G.quaternion).multiplyScalar(L.k).add(G.position); o[0] = ax.x; o[1] = ax.y; o[2] = ax.z; }, named = S => { const at = S.trip_at || 0; return S.virus_anti || at > MARK.gulp ? 0 : sm(MARK.sugar + .49, MARK.sugar + 1.29, at) * (1 - sm(MARK.sugar + 8.29, MARK.sugar + 9.29, at)); };

  // the story opens on it, by itself in the dark: nothing else of the set is there, and it does not move
  const MOODS = [{ top: '#04060e', low: '#020308', pool: '#141d33', size: .8, up: .05 }, { top: '#33203a', low: '#0a2224', pool: '#5c3a58', size: .55, up: .42 }]; let was = false;
  function alone() {
    if (!L.first) { if (was) { was = false; for (const e of G.children) e.visible = true; } return false; }
    was = true; for (const e of G.children) e.visible = e === v;
    Q.setFromEuler(eul.set(.2, 2.1, 1.2)); v.position.set(0, 0, 0); v.quaternion.copy(Q); U.uVP.value.set(0, 0, 0); U.uVQ.value.set(Q.x, Q.y, Q.z, Q.w); U.uGo.value.set(0, 0, 0, 0); U.uSize.value.set(0, 0, 0, 0);
    ax.copy(G.position); U.uVS.value.set(ax.x, ax.y, ax.z, 63 * L.k); U.uVSz.value.set(1, 1, 0, 1);
    eye.set(-ax.x, -ax.y, 3.6 - ax.z).normalize(); Qi.copy(G.quaternion).multiply(Q).invert(); eye.applyQuaternion(Qi); sort(eye.x, eye.y, eye.z, .72); return true;
  }
  G.traverse(e => { if (e.isMesh && !e.renderOrder && e.material.side === THREE.FrontSide) e.renderOrder = -2; });   // (what stands in front is drawn first: the hairs behind it then cost nothing where it hides them)
  return Object.assign(set, { params: { virus_in: 0, virus_out: 0, virus_anti: 0, trip_at: 0 }, mood: MOODS[1],
    update(S, t) {
      if (!L.put(S)) return; set.mood = MOODS[L.first ? 0 : 1]; if (alone()) return; const at = S.trip_at || 0, out = S.virus_out > 0 || (at > MARK.gate && at < MARK.again), anti = out ? 0 : S.virus_anti, u = out ? 0 : S.virus_in, gone = (at > HAND && at < MARK.again), pull = L.lw;
      U.uSize.value.x = 1 - sm(-6.15, -5.8, pull); U.uSize.value.y = 1 - sm(-6.1, -5.75, pull); const up = G.position.y, near_ = 1 - sm(2.4, 4.4, up), mine = at < HAND || at > MARK.again ? 1 : at > MARK.gate ? 0 : 1 - sm(HAND + .3, HAND + 1.9, at); if (gone && at < MARK.gate && up > 1.6) { f.uMelt.value *= 1 - sm(1.6, 2.8, up); if (up >= 2.8) { G.visible = false; return; } }   // (on the ride, the skin well overhead: the set leaves, and its mood with it)
      U.uSize.value.x *= near_; U.uSize.value.z = near_ * mine * (1 - sm(-6.45, -6.15, pull));   // (mine: the ride's own crowd stands there from HAND on, and on the way out)
      U.uSk.value.w = mix(6000, 450, sm(-6.45, -6.25, pull)); U.uGo.value.set(u, anti, at, sm(0, .8, S.virus_out));
      if (!out) {
        pose(u, t, anti); const [th, rho] = pit(u), free = u > .945 ? 1 : 0; U.uSk.value.x = -1; U.uSk.value.y = R; U.uSk.value.z = 1; G_[0].set(R, 0, 0, 0); const cz = u > .4 || !anti ? mix(-21, 0, sm(.42, .7, u)) : 0;
        B[0].set(0, cz, th, rho); F_[0].set(middle(th, R, rho), free, free ? 11 * (1 - sm(.945, .985, u)) : 0, RIM); if (free) { pos[1] = mix(-middle(full(R), R, 6.5), -80, sm(.945, 1, u)); F_[0].x = -pos[1]; }
      } else {
        const c = at - SNIP; U.uSk.value.x = 1; U.uSk.value.y = R; U.uSk.value.z = MAXB;
        for (let i = 0; i < MAXB; i++) { const b = BUD[i], th = round(i, c), rho = foot(i, th), h = middle(th, b.R, rho), free = b.free !== undefined && c > b.free, g = free ? c - b.free : 0; G_[i].set(b.R, b.L, b.lean, free ? .9 * rho * (1 - sm(0, .38, g)) : 0); if (i === NEAR) continue;
          B[i].set(b.x + (free ? b.lean * h + 5 * g + 1.5 * g * g : 0), b.z, th, rho); F_[i].set(h + (free ? 9 * g + 3.5 * g * g + 2 * nz(t, i) : 0), free ? 1 : 0, free ? rho * (1 - sm(0, .5, g)) : 0, Math.max(95, 1.25 * (b.R + rho))); }
        { const [th] = near(c, t), b = BUD[NEAR], free = c > b.free, rho = foot(NEAR, th); B[NEAR].set(free ? pos[0] : b.x, free ? pos[2] : b.z, th, rho); F_[NEAR].set(free ? pos[1] : middle(th, b.R, rho), free ? 1 : 0, free ? rho * (1 - sm(0, .45, c - b.free)) : 0, 104); }
      }
      v.position.set(pos[0], pos[1], pos[2]); v.quaternion.copy(Q); U.uVP.value.copy(v.position); U.uVQ.value.set(Q.x, Q.y, Q.z, Q.w);
      // the virus and your seat, in the set's frame and in its own
      ax.copy(v.position).applyQuaternion(G.quaternion).multiplyScalar(L.k).add(G.position); U.uVS.value.set(ax.x, ax.y, ax.z, 63 * L.k); U.uVSz.value.set(gone && !out ? 0 : 1, anti > 0 ? 0 : 1, sm(.43, .8, u), 1);
      { const s = q1.copy(G.quaternion).invert(); eye.set(-G.position.x, -G.position.y, 3.6 - G.position.z).applyQuaternion(s); U.uVSz.value.w = eye.y < 0 ? -1 : 1; } eye.set(-ax.x, -ax.y, 3.6 - ax.z).normalize(); Qi.copy(G.quaternion).multiply(Q).invert(); eye.applyQuaternion(Qi); v.visible = !gone || out; if (out) { const c = at - SNIP; ax.set(0, 1, 0).applyQuaternion(Qi.copy(Q).invert()); nb[0] = ax.x; nb[1] = ax.y; nb[2] = ax.z; nb[3] = c > BUD[NEAR].free ? 9 : B[NEAR].z; nb[5] = 0; CUTS.forEach((k, i) => { const e = c - k, on = Math.abs(e) < .5; if (on) nb[5] = Math.max(nb[5], .16 * Math.exp(-e * e / .006)); const l = e > 0 && e < .55 ? sm(0, .07, e) * (1 - e / .55) ** 2 : 0, p = strands[i] ? strands[i].tip : pos; flash.at.iPos.set([p[0], p[1], p[2] + 7, 14 + 14 * Math.max(0, Math.min(.55, e))], 4 * i); flash.at.iCol.set([255, 244, 214, 255 * l], 4 * i); }); flash.sent(); flash.visible = c > -1 && c < .6; }
      else flash.visible = false; if (v.visible) sort(eye.x, eye.y, eye.z, pull > -6.5 ? 20 : FX.u.uHs.value > .5 && pull > -7.12 ? 10.25 : out ? (pull < -6.86 ? .72 + .5 * sm(-6.94, -6.86, pull) : 10) : .72 + .5 * sm(-7.06, -6.92, pull), out ? nb : null); env.visible = !out;
      { const on = up < 4.4 && at < MARK.again && !anti && U.uSize.value.x > 0; othEn.visible = othS.visible = on; if (on) others(out ? 1 : 0, t); }
      { const a = 10 * HK, b = 10 * SC; sign(AN.hook, SP[a] * 1.29, SP[a + 1] * 1.29, SP[a + 2] * 1.29, true); if (out) sign(AN.scissors, DIR[3 * SN] * 62, DIR[3 * SN + 1] * 62, DIR[3 * SN + 2] * 62, true); else sign(AN.scissors, SP[b] * 1.32, SP[b + 1] * 1.32, SP[b + 2] * 1.32, true); sign(AN.sugar, 88, 24, -6, false); }
      ig[0].e.visible = anti > .001; ig[1].e.visible = anti > .001; strand.visible = out; { const h = FX.u.uHs.value > .5; rods[0].visible = out && !h; rods[1].visible = out && h; } for (const e of budS) e.visible = out; basket.visible = !out && u > .43 && !gone; if (gone && !out) { F_[0].y = 1; F_[0].x = 1e5; } skinGeo.setDrawRange(st[0], (out ? st[4] : st[3]) - st[0]); crowd.visible = actin.visible = U.uSize.value.z > 0; if (out) actin.visible = false; skin.visible = up < 14; { const all = stand.length, most = (out ? 200 : at > MARK.again ? 390 : all) * (FX.u.uHs.value > .5 ? .66 * (1 - .35 * sm(.45, 1.2, up)) : 1), k = 1 - sm(-6.78, -6.3, pull); lawn.g.setDrawRange(0, lawnN[Math.min(all, Math.round(most * k + (1 - k) * Math.min(most, 70)))]); }   // (from further off the sugars furthest away go first: a few pixels each, and fifty thousand triangles; and in a headset as the view sinks below the skin, where they are seen from underneath)
      U.uSize.value.w = out ? 0 : 92 * sm(0, 1.3, B[0].z) * (gone ? 1 - sm(HAND + .3, HAND + 3.8, at) : 1); grass.visible = U.uSize.value.x > 0;
    }, anchors: { origin: [0, 0, 0], hook: () => AN.hook, scissors: () => AN.scissors, sugar: () => AN.sugar },
    labels: [{ text: () => [T('lbl.virus.hook'), T('lbl.virus.hook.of')], at: 'hook', alpha: named }, { text: () => [T('lbl.virus.scissors'), T('lbl.virus.scissors.of')], at: 'scissors', alpha: S => named(S) || sm(SNIP - 2.1, SNIP - 1.5, S.trip_at || 0) * (1 - sm(SNIP + .7, SNIP + 1.3, S.trip_at || 0)) }, { text: () => [T('lbl.virus.sugar'), T('lbl.virus.sugar.of')], at: 'sugar', alpha: named, minor: true }], cam: { default: [0, 0, 3.6, 0, 0, 0] } });
};
SETS.virus.prep = ms => MODELS.prep('virus', ms);
SETS.virus.world = { unit: 1e-9, at: WORLD.SITE, first: { at: WORLD.CHI, to: MARK.seed }, lw: [-5.72, -5.95, -12, -12], near: 6e-7, far: 3.2 };   // (far: from the slime, 7 um up, and from inside the nucleus, 17 um down, its 107,000 triangles would be paid unseen)
