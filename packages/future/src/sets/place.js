// The square where the flight over the town ends and the crowd stands, said once for the two sets that show it, so that nothing changes
// hands in view: sets/city.js has the houses round it (and, looked at by itself, all of it), sets/crowd.js the stones, what stands on them
// (fountain, lamps, limes, benches), the people and, once the houses have gone into the haze, the rest of the plain and the town far off.
// A helpers file, not a set. Shapes, shade and lamplight: src/models/city.mjs, part 9 (meshes square and stay; squareOn, stayOn, skyline).
//   PLACE.flight(dive, rise)   where the town hangs, and how large, on its way down: { d, s, x, y, z }
//   PLACE.now(S)               what the two of them make of the moment: { here (the crowd's set shows the square), town (the houses are
//                              there), dawn, gone, open, fog: [near, per], gain: [key, fill] }
//   PLACE.own(PLACE.dials())   the uniforms its materials share: one set's dials, the sun, the pictures
//   PLACE.solid(set, o)        FX.solid in this light; the body may set `night` (the same thing under the lamps), and with `dotted: true`
//                              the haze is worked out dot by dot and the body may set `share` (how much of it the haze leaves)
//   PLACE.thing(house)         the body of what is built: houses, lamps, the fountain, trees
// The light: uDawn 0 is the town's blue hour, lit by lamps; 1 the last low light of the day, the lamps still lit. A sunbeam comes from the
// left and a little behind you (src/models/crowd.mjs has the same), so the sky you look at is the one across from it: rose over the horizon.
const PLACE = (() => {
  const unit = a => { const l = Math.hypot(...a); return a.map(v => v / l); }, F1 = x => { const t = String(+x.toFixed(6)); return /[.e]/.test(t) ? t : t + '.0'; }, v3 = a => `vec3(${a.map(F1).join(', ')})`, v2 = a => `vec2(${a.map(F1).join(', ')})`, f1 = value => ({ value });
  const M = 1400, PY = .00034, HAZE = 430, SUN = unit([-.80, .44, .40]), WEST = unit([-.85, 0, -.53]), LOW = [.966 * SUN[0] - .259 * SUN[2], SUN[1], .259 * SUN[0] + .966 * SUN[2]], sm = x => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x)), prog = (x, a, b) => sm((x - a) / (b - a)), lerp = (a, b, x) => a + (b - a) * x;
  let was = null; const about = () => { if (was) return was; const I = MODELS.meta('city'), J = FUTURE_DATA.join, her = I.her, US = .72 * .155 / her[1], DIVE = M * US, q = I.sq.at; return (was = { I, J, US, DIVE, q, to: [J.rare[0] - her[0] * US - .259 * 2.5 * US, J.rare[1] - her[1] * US - DIVE * PY, J.rare[2] - her[2] * US - .966 * 2.5 * US] }); };
  function flight(dive, rise = 1) {
    const { q, to, DIVE, J } = about(), Y = J.discY, d = sm(dive), s = Math.exp(Math.log(DIVE) * d) * lerp(1 / 1.2, 1, prog(rise, .45, 1));   // (the map before it lies on the ground a sixth less wide: the town begins as wide and spreads as it rises)
    return { d, s, x: d ? lerp(q[0], to[0], d) - s * q[0] : 0, y: lerp(Y, to[1], d) - s * Y, z: d ? lerp(q[1], to[2], d) - s * q[1] : 0 };
  }
  const NEAR = 8.5;   // (from this size on the square is drawn: a person is two dots high then)
  function now(S) {
    const town = (S.city_a || 0) > .001 && S.city_dive > 0, f = town ? flight(S.city_dive, S.city_rise) : null, day = town && !(S.crowd_a > .001) ? 0 : S.crowd_dawn === undefined ? 1 : S.crowd_dawn, dawn = Math.max(0, Math.min(1, day)), e = sm(S.crowd_grow || 0), d = f ? f.d : 1;
    const gone = town ? 1 - prog(S.city_a, .25, 1) : 1, open = town && S.city_a > .25 ? 0 : Math.max(0, Math.min(1, (day - .62) / .38));   // (the light begins to change when the crowd's set comes on, never before)
    return { town, f, dawn, gone, open, here: (S.crowd_a || 0) > .001 && (!f || f.s > NEAR), fog: [lerp(lerp(1.9, 4.2, d), 2.7, dawn) + 4.3 * e, lerp(lerp(.20, .105, d), Math.exp(-1.25 - 1.90 * e), dawn)], gain: [lerp(1.48, 1.55, dawn), lerp(1.04, .66, dawn)] };
  }

  // ---- the sky low down, laid over the story's backdrop. duskSky: warm where the sun went, cool about it. dawnSky: across from a low sun, rose
  // over the horizon and blue above; warmer the further you turn to it. The haze takes everything into it, whatever way you look
  const SKY = `const vec3 WEST = ${v3(WEST)}, SUNW = ${v3(unit([SUN[0], 0, SUN[2]]))}, LAMP = vec3(1.0, 0.50, 0.17), SKY = vec3(0.058, 0.092, 0.168);
vec3 duskSky(vec3 d) { float y = d.y, l = max(length(d.xz), 1e-3), a = 0.5 + 0.5 * dot(d.xz, WEST.xz) / l, up = max(y, 0.0), dn = min(y, 0.0); a *= a; float w = a * a;
  float low = exp2(-up * up / 0.0022 - dn * dn / 0.010), mid = exp2(-up * up / 0.016 - dn * dn / 0.03), hi = exp2(-up * up / 0.12 - dn * dn / 0.08);
  return vec3(0.62, 0.235, 0.060) * (low * (0.05 + 0.95 * w)) + vec3(0.150, 0.095, 0.085) * (mid * (0.25 + 0.75 * a)) + vec3(0.020, 0.046, 0.098) * hi + vec3(0.006, 0.013, 0.030); }
vec3 dawnSky(vec3 d) { float y = d.y, l = max(length(d.xz), 1e-3), a = 0.5 + 0.5 * dot(d.xz, SUNW.xz) / l, up = max(y, 0.0), dn = min(y, 0.0); a *= a;
  float low = exp2(-up * up / 0.0036 - dn * dn / 0.030), mid = exp2(-up * up / 0.026 - dn * dn / 0.06), hi = exp2(-up * up / 0.24 - dn * dn / 0.10);
  return mix(vec3(0.350, 0.168, 0.058), vec3(0.56, 0.285, 0.090), a) * low + mix(vec3(0.108, 0.058, 0.026), vec3(0.15, 0.090, 0.040), a) * mid + vec3(0.007, 0.036, 0.080) * hi; }
vec3 placeSky(vec3 d, float day, float dawn) { return dawn >= 1.0 ? dawnSky(d) : dawn <= 0.0 ? duskSky(d) * day : duskSky(d) * (day * (1.0 - dawn)) + dawnSky(d) * dawn; }
`;
  // ---- the stones, metre by metre. w: from the square's middle (to the right along the courses, towards you), g: from her, px: about a dot's
  // length on the ground. Slabs in courses, no two of one tone, mended in places; a gutter of setts between flush kerbs; round the fountain
  // rings of setts in a pale kerb, and three courses of pale stone that run out from it to the lamps
  const MEET = `uniform vec2 uFall; const float LINE = 12.6;
vec2 onSquare(vec2 g) { return vec2(0.966 * g.x - 0.259 * g.y, 0.259 * g.x + 0.966 * g.y + 2.5); }
const vec2 SLANT = ${v2([LOW[0] / LOW[1], LOW[2] / LOW[1]])};   // (a metre up, a sunbeam has come so far)
`, STONES = `struct Stone { vec3 col; float rough, wet, seen, joint; vec2 tilt; };
float h21(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float soft21(vec2 p) { vec2 i = floor(p), f = p - i; f *= f * (3.0 - 2.0 * f); return textureLod(tLay, (i + f + 0.5) / 64.0, 0.0).r; }   // (tLay: h21 of whole numbers, 64 each way: the card goes from one to the next)
Stone paved(vec2 w, vec2 g, float px) {
  Stone s; vec2 q = vec2(w.x, w.y - 2.5), F = w - uFall; float k = q.y + 4.2, r = length(F), sett = step(k, 0.0) * step(-1.5, k), pale = 0.0, row = floor(q.y / 0.6), sx = q.x / 0.9 + 0.5 * mod(row, 2.0);
  vec2 size = vec2(0.9, 0.6), id = vec2(floor(sx), row), c = vec2(fract(sx) * 0.9, q.y - row * 0.6), mid = vec2((id.x + 0.5 - 0.5 * mod(row, 2.0)) * 0.9, (row + 0.5) * 0.6);
  if (sett > 0.5) { size = vec2(0.225, 0.15); float n = floor(q.y / 0.15), e = q.x / 0.225 + 0.5 * mod(n, 2.0); id = vec2(floor(e), n + 0.37); c = vec2(fract(e) * 0.225, q.y - n * 0.15); mid = q; }
  float kerb = step(abs(k - 0.15), 0.15) + step(abs(k + 1.65), 0.15); if (kerb > 0.5) { size = vec2(1.05, 0.3); float e = q.x / 1.05; id = vec2(floor(e), 777.0 + step(k, -1.0)); c = vec2(fract(e) * 1.05, k > -1.0 ? k : k + 1.8); sett = 0.0; }
  if (r > 4.8 && abs(w.x) < LINE + 0.151 && abs(w.y) < 31.0) { float a = abs(abs(w.x) - LINE), b = abs(F.y); if (a < 0.15) { size = vec2(1.05, 0.3); float e = w.y / 1.05; id = vec2(floor(e), 771.0 + sign(w.x)); c = vec2(fract(e) * 1.05, abs(w.x) - LINE + 0.15); pale = 1.0; sett = 0.0; } else if (b < 0.15) { size = vec2(1.05, 0.3); float e = w.x / 1.05; id = vec2(floor(e), 765.0); c = vec2(fract(e) * 1.05, F.y + 0.15); pale = 1.0; sett = 0.0; } }
  if (r < 4.8) { float a = atan(F.y, F.x) / 6.2831853 + 0.5; if (r > 4.5) { float e = a * 28.0; size = vec2(1.043, 0.3); id = vec2(floor(e), 761.0); c = vec2(fract(e) * 1.043, r - 4.5); pale = 1.0; sett = 0.0; kerb = 0.0; } else { float n = floor(r / 0.15), m = floor(6.2831853 * (n + 0.5) * 0.15 / 0.225), e = a * m + 0.5 * mod(n, 2.0); size = vec2(6.2831853 * (n + 0.5) * 0.15 / m, 0.15); id = vec2(mod(floor(e), m), n + 0.71); c = vec2(fract(e) * size.x, r - n * 0.15); sett = 1.0; kerb = 0.0; mid = q; } }
  vec4 n1 = texture(uGrain, vec3(g * 0.043, 2.0)), n2 = texture(uGrain, vec3(g.yx * 0.17 + 0.3, 4.0)), n3 = texture(uGrain, vec3(g * 1.3, 2.0)); float big = 0.6 * n1.z + 0.4 * n2.z, fine = (n3.z - 0.5) * (1.0 - smoothstep(0.006, 0.03, px));
  float e = min(min(c.x, size.x - c.x), min(c.y, size.y - c.y)), seen = 1.0 - smoothstep(0.10, 0.60, px / size.y), h = h21(id), h2 = h21(id + 17.0), worn = (1.0 - smoothstep(0.0, 0.05, e)) * seen;
  s.joint = (1.0 - smoothstep(0.004, 0.006 + px * 0.7, e)) * min(1.0, 0.011 / max(px * 0.7, 0.003)) * (sett > 0.5 ? min(1.0, 0.30 + 0.70 * seen) : 1.0); s.seen = seen;
  // (stone from three beds, laid as it came; now and then a stretch taken up and laid again with newer slabs; and all of it walked on unevenly)
  float bed = soft21(mid / 3.1 + 7.0) + 0.55 * (h2 - 0.5) * seen, old = soft21(mid / 11.0 + 31.0), mend = step(0.77, soft21(mid / vec2(4.6, 2.9) + 3.0)) * (1.0 - sett);
  vec3 a = mix(mix(vec3(0.094, 0.102, 0.118), vec3(0.106, 0.102, 0.098), smoothstep(0.32, 0.46, bed)), vec3(0.120, 0.106, 0.090), smoothstep(0.62, 0.78, bed));
  a *= (1.0 + seen * (0.52 * h - 0.26) + 0.34 * (old - 0.5) + 0.60 * (big - 0.5) + 0.36 * fine) * (1.0 + 0.16 * mend) * (1.0 - 0.10 * worn);
  if (sett > 0.5) a *= vec3(0.94, 0.95, 0.97) * (1.0 - 0.18 * worn); a *= 1.0 + 0.14 * min(kerb, 1.0); if (pale > 0.5) a = vec3(0.152, 0.143, 0.128) * (1.0 + seen * (0.36 * h - 0.18) + 0.50 * (big - 0.5) + 0.30 * fine) * (1.0 - 0.10 * worn);
  s.col = mix(a, vec3(0.018), s.joint * 0.85);
  // damp: smoother where it lies, and there it gives back the sky
  float low = 0.16 * sett * (1.0 - smoothstep(0.0, 0.7, abs(k + 0.75))); s.wet = smoothstep(0.50, 0.70, 0.55 * n1.z + 0.45 * n2.z + 0.10 * (h - 0.5) * seen + low) * (1.0 - 0.7 * fine);
  s.rough = mix(0.66 - 0.10 * h * seen, 0.30, s.wet) + 0.12 * s.joint; s.col *= 1.0 - 0.30 * s.wet; s.tilt = (vec2(h, h2) - 0.5) * 0.035 * seen * (1.0 + sett) + (n3.xy - 0.5) * 0.10 * (1.0 - 0.8 * s.wet) * (1.0 - smoothstep(0.006, 0.03, px));
  return s;
}
// the same stones under the lamps at blue hour. open: how much sky they see, lam: the lamps' light on them
vec3 stoneNight(vec3 a, float open, float lam) { return a * ((SKY * 1.05 + vec3(0.016, 0.010, 0.007)) * open * open + LAMP * lam * 6.4) * 1.36; }
`;
  // ---- what is built. How rough a piece is says what it is: under .16 a lit pane (how bright), .2 dark glass, .24 falling water, .26 standing
  // water, .62 tiles, .9 leaves. vBake: the sky it sees, the lamps' light, how far it stands out of the low sun (for what stays: only of its own kind)
  // (hard: nothing that has holes, no leaves and no falling water: what a headset need not draw behind it, it leaves out)
  const thing = (house, hard) => `
  float r0 = m.rough, lam = vBake.y * vBake.y * 2.5, vis = 1.0 - vBake.z, ao = vBake.x; vec3 N = normalize(vN), a = m.col, an = abs(vNo); m.n = N; bool pane = r0 < 0.17, glass = r0 >= 0.17 && r0 < 0.23, fall = r0 > 0.23 && r0 < 0.25, water = r0 >= 0.25 && r0 < 0.3, tile = r0 > 0.59 && r0 < 0.65, leaf = r0 > 0.86;
  ${house ? '' : `if (uGone < 1.0) vis *= mix(textureLod(tOn, (vq.xz - SLANT * vq.y) / 84.0 + 0.5, 0.0).b, 1.0, uGone);`}
  vec2 w = an.y > 0.7 ? vq.xz : an.x > an.z ? vq.zy : vq.xy; float px = length(fwidth(vq)) * 0.7, near = 1.0 - smoothstep(0.02, 0.10, px); vec4 g1 = texture(uGrain, vec3(w * 0.11, 2.0)), g2 = texture(uGrain, vec3(w * 0.9, 3.0));
  ${hard ? '' : `if (leaf) {   // a twig: leaves by twos along it, one at its end
    vec2 t = vec2(vUv.x, (vUv.y - 0.5) * 1.24), s = vec2(t.x * 3.6 + 0.10, abs(t.y)); float i = floor(s.x), y0 = s.y * 3.3; vec2 e = vec2(s.x - i - 0.38 - 0.42 * y0, y0 - 0.62); e = vec2(e.x * 0.92 + e.y * 0.38, e.y * 0.92 - e.x * 0.38); float d = min(length(e / vec2(0.36, 0.60)), length(vec2((t.x - 0.90) * 8.5, t.y * 5.5))), px2 = clamp(px * 9.0, 0.0, 0.55), rib = 1.0 - smoothstep(0.02, 0.07, abs(e.x)); if (d > 1.0 + px2 && abs(t.y) > 0.012 + px) discard; a *= (0.70 + 0.55 * g2.z) * (1.0 + 0.22 * rib * near) * (0.86 + 0.28 * fract(i * 0.618 + 0.5 * step(0.0, t.y))); }
  else `}if (tile) { float row = vq.y * 4.6, f = fract(row); a *= (0.86 + 0.28 * fract(sin(floor(row) * 91.7 + floor((an.x > an.z ? vq.z : vq.x) * 4.0 + 0.5 * mod(floor(row), 2.0)) * 37.3) * 437.5) * near) * (1.0 - 0.45 * near * smoothstep(0.80, 0.98, f)); } else if (r0 > 0.65) a *= (0.84 + 0.32 * g1.z) * (1.0 + near * 0.16 * (g2.z - 0.5)) * (1.0 - 0.22 * exp(-vq.y * 0.9) * step(an.y, 0.5));
  // the water that falls: threads of it, never the same, thinner the further down
  ${hard ? '' : `if (fall) { vec2 c = vq.xz - uFall; float th = atan(c.y, c.x), v = texture(uGrain, vec3(th * 5.2, vq.y * 0.12 + uT * 0.75, 3.0)).z * 0.5 + texture(uGrain, vec3(th * 17.0, vq.y * 0.30 + uT * 1.7, 4.0)).z * 0.5; if (v < 0.55 + 0.04 * step(2.1, vq.y)) discard; a = vec3(0.46, 0.41, 0.35) * (0.7 + 2.2 * (v - 0.55)); }`}
  vec3 lit = vec3(0.0); float west = max(dot(N, vec3(WEST.x, 0.25, WEST.z)), 0.0);
  if (pane) { float b = r0 / 0.155; lit = a * b * (0.70 + 0.35 * g1.z) * (vq.y < 3.3 ? 0.42 + 0.85 * smoothstep(0.5, 3.2, vq.y) : 0.80 + 0.35 * smoothstep(0.0, 0.8, fract(vq.y * 0.31))); a = vec3(0.02); m.rough = 0.12; ao = 1.0; }
  else if (glass || water) { m.rough = 0.08; if (water) { vec2 c = vq.xz - uFall; float r = length(c); vec3 e = texture(uGrain, vec3(vq.xz * 0.55 + vec2(0.05, 0.08) * uT, 4.0)).xyz - 0.5; m.n = normalize(N + 0.22 * vec3(e.x, 0.0, e.y) + 0.10 * vec3(c.x, 0.0, c.y) / max(r, 0.1) * sin(r * 17.0 - uT * 9.0) * exp(-1.4 * abs(r - 1.2))); float w1 = max(dot(m.n, normalize(V + vec3(0.0, 0.35, 0.0))), 0.0); lit = LAMP * lam * 0.10 + LAMP * (0.5 * pow(w1, 60.0)); } }
  else m.rough = fall ? 0.30 : tile ? 0.75 : max(r0, 0.42);
  night = a * ((SKY * (0.22 + 0.78 * (0.5 + 0.5 * N.y)) + vec3(0.30, 0.135, 0.060) * west * west) * ao * 1.25 + LAMP * lam * 2.6 + vec3(0.060, 0.040, 0.026) * (0.5 - 0.5 * N.y)) + lit; if (glass || water) night += (SKY * 0.5 + vec3(0.30, 0.13, 0.05) * west) * 0.25; night *= 1.36;
  m.col = a; m.open = ao; m.sun = vis; m.thin = 0.0; m.wrap = leaf ? 0.5 : 0.0; m.metal = 0.0; m.emi = a * (LAMP * lam * 1.9 + vec3(0.115, 0.098, 0.084) * (0.5 - 0.5 * N.y)) + lit * (pane && vq.y > 3.4 ? ${house ? '0.95' : '2.3'} : 0.95); if (glass || water) { float e = 1.0 - clamp(dot(m.n, V), 0.0, 1.0), e2 = e * e; vec3 R = reflect(-V, m.n); m.emi += placeSky(vec3(R.x, abs(R.y), R.z), uDay, uDawn) * (0.10 + 0.90 * e2 * e2 * e); } if (fall) m.emi += a * vec3(0.16, 0.18, 0.21);   // (and what the paving sends back up)
  if (leaf) m.emi += a * a * uKeyC * vis * 1.2 * max(dot(-V, uKey), 0.0);`;

  // ---- its materials
  const dials = () => ({ uDawn: f1(1), uDay: f1(1), uGone: f1(1), uGo: f1(1) });
  let pics = null; function pictures() {
    if (pics) return pics; const I = MODELS.meta('city').square, data = (a, n, format) => { const t = new THREE.DataTexture(MODELS.arr('city', a), n, n, format, THREE.UnsignedByteType); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.unpackAlignment = 1; t.needsUpdate = true; t.name = 'place ' + a; return t; };
    const N = new Uint8Array(4096), fr = x => x - Math.floor(x); for (let i = 0; i < 4096; i++) { const x = (i & 63) - (i & 32 ? 64 : 0), y = (i >> 6) - (i & 2048 ? 64 : 0), a = fr(x * .1031), b = fr(y * .1031), d = a * (b + 33.33) + b * (a + 33.33) + a * (a + 33.33); N[i] = 255 * fr((a + b + 2 * d) * (a + d)) + .5; }
    const lay = new THREE.DataTexture(N, 64, 64, THREE.RedFormat, THREE.UnsignedByteType); lay.wrapS = lay.wrapT = THREE.RepeatWrapping; lay.magFilter = lay.minFilter = THREE.LinearFilter; lay.unpackAlignment = 1; lay.needsUpdate = true; lay.name = 'place laid';
    return (pics = { tOn: f1(data('squareOn', I.n, THREE.RGBAFormat)), tStay: f1(data('stayOn', I.on, THREE.RGFormat)), tLay: f1(lay), uFall: f1(new THREE.Vector2(...I.fall)) });
  }
  const own = d => Object.assign({ uKey: f1(new THREE.Vector3(...SUN)), uKeyC: f1(new THREE.Vector3(1.36, .82, .43)) }, pictures(), d);
  const HEAD = 'uniform float uDawn, uDay, uGone, uGo; uniform sampler2D tOn, tStay, tLay;\n' + SKY + MEET;
  function solid(set, o) {
    const m = FX.solid(set, Object.assign({}, o, { head: HEAD + (o.head || ''), fhead: (o.grain ? '' : 'uniform highp sampler2DArray uGrain;\n') + 'vec3 night = vec3(0.0); float share = 1.0;\n' + (o.fhead || '') }));
    m.vertexShader = m.vertexShader.replace(/vBk = fxBack\(([^;]*)\);/, 'vBk = fxBack($1) + placeSky(-normalize(vV), uDay, uDawn) * (1.0 - uAR);');
    m.fragmentShader = m.fragmentShader.replace('vec3 c = fxLight(m, V);', 'vec3 c = night; if (uDawn > 0.0) c = mix(night, fxLight(m, V), uDawn);');
    if (o.dotted) m.fragmentShader = m.fragmentShader.replace(/gl_FragColor = uAR[^;]*;/, '{ float on = vOn * share; gl_FragColor = uAR > 0.5 ? vec4(fxFin(c) * on, on) : vec4(fxFin(mix(fxBack(normalize(mat3(uS) * -V)) + placeSky(-V, uDay, uDawn), c, on)), 1.0); }');
    m.fragmentShader = m.fragmentShader.replace(/\}\s*$/, '  gl_FragColor *= uGo;\n}\n'); return m;
  }
  // a solid thing laid over what is there with as much of it as is left, as long as `when()`: before a room's own picture it would else be black
  const see = (m, when) => { m.blendEquation = THREE.AddEquation; m.blendSrc = m.blendSrcAlpha = THREE.OneFactor; m.blendDst = m.blendDstAlpha = THREE.OneMinusSrcAlphaFactor; Object.defineProperty(m, 'blending', { configurable: true, get: () => (when() ? THREE.CustomBlending : THREE.NoBlending), set() {} }); return m; };
  return { M, PY, HAZE, SUN, NEAR, flight, now, dials, own, solid, see, thing, HEAD, SKY, MEET, STONES, F1, free() { if (pics) for (const k of ['tOn', 'tStay', 'tLay']) pics[k].value.dispose(); pics = was = null; } };
})();
