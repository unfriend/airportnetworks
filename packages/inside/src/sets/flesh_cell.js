// The inside of a muscle cell, for both ways (ht_cell.js, mu_cell.js say what they show). A maker, not a set. One mesh (models/ht_cell.py), finest where the fall ends; the bands, the threads, the lace of the calcium store
// and the folds in a broken power plant are painted in the pixel, so they are as sharp at any width. Its frame: thousandths of a millimetre, x along the cell, the fall's end at HT.fall in both.
// o: model, sar: how long a sarcomere is in the mesh (um), beat(t, lw) -> [length, thickness] against that, mood; or geo: a mesh of its own, with lie (what the torn skin's lip does as it opens), open(lw) and bare (which pieces of its rods have no store round them): ht_seam.js
FLESH.cell = /*cut*/ (K, name, o) => {
  const { THREE } = K, INK = FLESH.INK, set = K.newSet(name), fx = FX.of(set), L = TRIP.level(set, SETS[name].world), G = o.geo || FLESH.unit(o.model).G, val = v => ({ value: v });
  set.mood = o.mood;
  const uBeat = val(new THREE.Vector4(1, 1, 0, 0)), uSink = val(0), uOpen = val(1), uEdge = val(o.soft ? 1 : 0), uFall = val(new THREE.Vector3(HT.mline, HT.fall[1], HT.fall[2])), uPress = val(new THREE.Vector4(1, 1, 2.4, 3.8));
  // (the model takes the arm's fibre for a half-round about the fall; the fibre itself (mu_fibre) lies a little aslant there. So all but the rod of the fall and its neighbours is laid to its true skin: models/mu_cut.py, the section through hero at the fall)
  const LIE = 'if (aKind.x > 4.5 && aKind.x < 5.5) { float y8 = p.y - uFall.y, m8 = 0.35 + 0.05 * (p.x + 21.0); p.x = -21.0 + (p.x + 21.0) * (0.30 + 0.70 * uOpen); p.y = uFall.y + m8 + (y8 - m8) * uOpen; float y7 = p.y - uFall.y; p.z += (y8 * y8 - y7 * y7) / 56.0; if (uOpen < 0.02) on = 0.0; } { vec2 d9 = p.xy - uFall.xy; float y9 = clamp(d9.y, -11.0, 14.0), w9 = max(smoothstep(1.3, 4.5, abs(d9.y)), smoothstep(6.0, 12.0, abs(d9.x))); p.z += w9 * (-0.08 + 0.0500 * y9 + 0.00436 * y9 * y9); n = normalize(n - vec3(0.0, w9 * (0.0500 + 0.0087 * y9) * n.z, 0.0)); if (aKind.x < 4.5 && w9 > 0.0) p.z -= 0.8 * w9 * smoothstep(-0.25, 0.9, htTear(vRest.xy, vec4(-21.0, -2.6, 27.0, 11.0))); } ';     // (and what lies past the torn edge goes under the whole skin: it stood through it)
  const m = FX.solid(set, { geo: G, uv: true, rough: .45, wrap: .18, thin: .5, uniforms: { uBeat, uFall, uSink, uOpen, uEdge, uPress, uTile: val(FLESH.tile()), uFur: val(FLESH.fur()), uStore: val(FLESH.store(!!o.arm, 1e9)) },
    head: `#ifdef attribute
attribute vec4 aKind;
${o.arm ? HT.TEAR.replace('0.110', '0.050') : ''}
#endif
${FLESH.LOW}uniform float uOpen; uniform vec4 uBeat; uniform vec3 uFall; flat varying vec3 vAx; varying float vSunk, vPx; varying vec4 vKn; varying vec3 vRest;
`, fhead: `uniform sampler2D uTile, uFur, uStore; uniform float uSink, uEdge;
${FLESH.FUR}float bandAt(float x, float w, float a) { return clamp((w - abs(x)) / a + 0.5, 0.0, 1.0); }
`, move: 'vKn = aKind; vRest = p; vSunk = aKind.w / 255.0; ' + (o.lie || (o.arm ? LIE : '')) + 'p = uFall + (p - uFall) * vec3(uBeat.x, uBeat.y, uBeat.y); n = normalize(n / vec3(uBeat.x, uBeat.y, uBeat.y));', last: 'vAx = normalize(A[0]); vPx = length(eye - vP) / (uPx * projectionMatrix[1][1] * length(A[0])); ' + FLESH.LOWED,
    body: `
vec3 N = normalize(vN), Ng = m.n - N, T = normalize(cross(N, vAx)); float nV = dot(N, V), px = vPx * 0.7 * sqrt(1.0 + 1.0 / max(nV * nV, 0.06)), chance = vKn.z / 255.0, cut = smoothstep(90.0, 200.0, vKn.y), close = 1.0 - smoothstep(0.0032, 0.0085, px); vec3 an = abs(N); vec2 on = an.z > max(an.x, an.y) ? vRest.xy : an.y > an.x ? vRest.xz : vRest.yz; float across = an.z > an.y ? vRest.y : vRest.z; cut *= vKn.x > 0.5 ? smoothstep(0.15, 0.45, N.z) : smoothstep(0.40, 0.65, abs(dot(N, vAx)));     // (on: the plane it lies nearest to; across: across the cell)
      // (close: a pixel is a few millionths of a millimetre: then every skin has its own fine fur)
if (vKn.x < 0.5) {
  // (a rod: its bands, all in step along the whole cell, as in the electron microscope: the dark one with a paler middle and its line, the pale one with the disc in it; from near its threads; here and there, a whole pulling piece at a time, the lace
  // of its calcium store round it, which grows as one comes nearer. No share of any of it hangs on how large the card says a pixel is: a headset works the sides of its picture out coarser, in tiles, and one saw a tile's edge as a pane laid over the rods)
  float ph = vUv.x * 64.0, f = fract(ph), n9 = floor(ph), L = uBeat.z, z = min(f, 1.0 - f) * L, mid = 0.5 * L - z, v = across, a = max(px, 0.008), fine = 1.0 - smoothstep(0.007, 0.018, px), grow = 1.0 - smoothstep(0.014, 0.034, px);
  vec4 t = texture2D(uTile, vec2(ph * 1.1, v * 0.55)); float jag = (t.a - 0.5) * 0.024;
  float A = bandAt(mid, 0.80 + jag, a + 0.010), Z = bandAt(z + 0.5 * jag, 0.045, a) * min(1.0, 0.11 / a), M = bandAt(mid, 0.030, a) * min(1.0, 0.060 / a), H = bandAt(mid, max(0.5 * L - ${o.arm ? '1.24' : '1.0'}, 0.05), a + 0.012) * A;
  vec3 c = mix(${INK.pale}, ${INK.dark}, A); c = mix(c, ${INK.mid}, H * 0.85); c = mix(c, ${INK.line}, M * 0.80); c = mix(c, mix(vec3(0.150, 0.058, 0.172), ${INK.disc}, smoothstep(0.0003, 0.0016, px)), Z * 0.96); vec3 band = c;     // (from very near a disc fills much of the view: not so dark there, or it stood as a hole)
  // (its threads, 39 millionths of a millimetre apart: thick and dark in the dark band, thin and pale in the pale one)
  if (fine > 0.0) { float w9 = 0.005 * (t.g - 0.5), l9 = 0.5 + 0.5 * cos((v + w9) * 161.0), l8 = 0.5 + 0.5 * cos((v + w9) * 322.0); c *= mix(1.0, mix(0.62 + 0.62 * l8, 0.55 + 0.80 * l9, A) + 0.10, fine * (1.0 - 0.7 * Z)); m.n = normalize(N + T * (sin((v + w9) * 161.0) * 0.36 * fine * A)); }
  c *= (0.90 + 0.20 * t.b) * (0.93 + 0.14 * chance); m.coat = 0.16; m.rough = 0.56; m.n = normalize(m.n + vAx * ((Z * sign(f - 0.5)) * -0.30 * (1.0 - fine)));
  float store = 0.0, tube9 = 0.0, shade = 1.0, lace; { float bare9 = ${o.bare || `step(abs(vRest.x + 20.0 - (f - 0.5) * ${o.sar.toFixed(1)}), ${(o.sar * 1.2).toFixed(2)}) * step(242.5, chance * 255.0)`};     // (round the piece that opens its neighbours stay bare, whole pieces of them: chance 243 and over, models/)
    lace = step(${o.arm ? '0.47' : '0.44'}, fract(sin(n9 * 2.17 + chance * 91.7) * 437.58) * 0.45 + 0.55 * textureLod(uTile, vec2(n9 * 0.043 + chance * 0.31, chance * 0.77), 0.0).a) * (1.0 - bare9) * (1.0 - cut) * (1.0 - step(0.5, vSunk)) * smoothstep(0.0, 0.5, uBeat.w * 1.5 - fract(chance * 17.3 + n9 * 0.618)) * (1.0 - smoothstep(0.030, 0.060, px)); } vec2 lean = vec2(0.0), q = vec2(ph, (vUv.y - 0.5) * 5.333), qx = dFdx(q), qy = dFdy(q);
  if (lace > 0.01) {     // (the calcium store: read from its picture (FLESH.store), a little deeper or higher as one looks along it, so that it stands off the rod)
    float nv = max(nV, 0.25); vec2 up9 = vec2(dot(V, vAx) / L, dot(V, T) / 1.5) / nv; q.y += chance * 7.0 + n9 * 0.37;
    float h9 = textureGrad(uStore, q, qx, qy).b; vec4 s9 = textureGrad(uStore, q - up9 * (1.0 - h9) * 0.020, qx, qy); store = smoothstep(0.10, 0.26, s9.b) * lace; shade = mix(1.0, 0.50 + 0.50 * s9.a, lace); lean = (s9.rg - 0.498) * (3.0 * lace * smoothstep(0.02, 0.45, nv - 0.24)); tube9 = ${o.arm ? 'bandAt(abs(z - (0.5 * L - 0.80)), 0.024, a)' : 'bandAt(z, 0.060, a)'};
  }
  // (its broken end, flat: the ends of its threads, in sixes)
  if (cut > 0.0) { float d9 = 0.5 + 0.5 * cos(vRest.y * 80.55) * cos(vRest.z * 139.6), d8 = 1.0 - smoothstep(0.003, 0.010, px); vec3 e = mix(vec3(0.300, 0.110, 0.125), mix(vec3(0.380, 0.170, 0.180), ${INK.dark}, smoothstep(0.52, 0.72, d9)), d8) * (0.90 + 0.20 * t.a); c = mix(c, e, cut); }
  { vec3 s8 = mix(${INK.store}, ${INK.tube}, tube9) * (0.78 + 0.34 * shade); c = mix(c * shade, s8, store); m.n = normalize(mix(m.n, normalize(N + vAx * lean.x + T * lean.y), store)); m.open *= mix(1.0, 0.65 + 0.35 * shade, lace); m.coat = mix(m.coat, 0.10, store); }
  m.col = c;
} else if (vKn.x < 1.5) {
  // (a power plant. Whole: a soft oval, dull and brownish. Cut open: its own double wall, and in it the folds, thin, wavy, dense, now and then forked, most of them across its length; no two alike)
  vec2 q = vec2(vRest.x + 0.30 * vRest.z, vRest.y - 0.62 * vRest.z); float w = 1.5708 + (chance - 0.5) * 1.1, wide = 0.27 + 0.09 * fract(chance * 7.3); vec2 d = vec2(cos(w), sin(w)), qf = vec2(dot(q, d), dot(q, vec2(-d.y, d.x))) * wide + chance * 3.7; vec4 t = vec4(0.5), g1 = texture2D(uTile, q * 0.23 + chance), g2 = texture2D(uTile, q * 1.1 + chance);
  float fine = 1.0 - smoothstep(0.003, 0.008, px), lit9 = smoothstep(0.42, 0.62, N.z), cut9 = smoothstep(0.30, 0.42, vKn.y / 255.0) * lit9, near9 = 1.0 - smoothstep(0.016, 0.040, px); if (cut9 > 0.0) { float a8 = textureLod(uTile, qf * 0.80, 1.0).a, b8 = textureLod(uTile, qf.yx * 0.80 + 0.37, 1.0).a, c8 = textureLod(uTile, qf * 2.1 + 0.21, 1.0).a; t.g = 0.5 + 0.5 * sin(6.2832 * (50.0 * qf.y + 4.2 * a8 + 1.1 * c8) + atan(a8 - 0.5, b8 - 0.5)); }     // (where the last runs round a place once, one fold becomes two)
  vec3 skin = mix(${INK.power[0]}, ${INK.power[1]}, 0.30 + 0.50 * chance) * (0.72 + 0.42 * g1.a);
  float wall9 = smoothstep(0.42, 0.72, t.g), there = smoothstep(0.26, 0.40, g1.b * 0.6 + g1.a * 0.4), e8 = vKn.y / 255.0, rim = 1.0 - smoothstep(0.52, 0.64, e8), slit = smoothstep(0.58, 0.64, e8) * (1.0 - smoothstep(0.68, 0.76, e8));
  vec3 dark9 = ${INK.power[0]} * (0.62 + 0.30 * g2.a), fold = mix(mix(dark9, ${INK.fold}, 0.42), mix(dark9, ${INK.fold}, wall9 * mix(0.35, 0.92, there)), near9); fold = mix(fold, ${INK.power[0]} * 0.55, slit * 0.7 * near9); fold = mix(fold, ${INK.fold} * 1.05, rim * 0.9);
  m.col = mix(skin, fold, cut9); m.n = normalize(N + T * ((g1.a - 0.5) * 0.25 * (1.0 - cut9)) + cut9 * vec3(d.y, -d.x, 0.0) * (cos(6.2832 * clamp(t.g, 0.0, 1.0)) * 0.10 * near9)); m.coat = 0.14 * (1.0 - cut9); m.thin = max(m.thin, 0.4); m.rough = 0.62;
} else if (vKn.x < 2.5) {
  vec2 q = vRest.xy; vec4 t = texture2D(uTile, q * 0.17), g = texture2D(uTile, q * 0.06 + 0.4); float dx = texture2D(uTile, q * 0.17 + vec2(0.004, 0.0)).a - t.a, dy = texture2D(uTile, q * 0.17 + vec2(0.0, 0.004)).a - t.a;
  m.col = mix(vec3(0.090, 0.040, 0.120), vec3(0.175, 0.088, 0.200), g.a) * (0.62 + 0.76 * smoothstep(0.25, 0.75, t.a)); m.n = normalize(N - vec3(dx, dy, 0.0) * 1.6); m.rough = 0.40;
} else if (vKn.x < 3.5) {
  vec4 t = texture2D(uTile, vRest.yz * 0.8), t2 = texture2D(uTile, vRest.xz * 0.8); float side = smoothstep(0.55, 0.80, abs(dot(N, vAx)));
  m.col = mix(mix(vec3(0.17, 0.16, 0.22), vec3(0.30, 0.29, 0.37), t2.r), mix(vec3(0.30, 0.13, 0.13), vec3(0.44, 0.23, 0.21), t.b), side); m.rough = 0.55; m.coat *= 0.3;
} else if (vKn.x > 5.5) {
  // (our own rod, opened: its core, and the two discs, a square lattice of threads that go through them)
  if (vKn.x < 6.5) { float x9 = abs(vRest.x - uFall.x), a9 = 1.0 - smoothstep(0.76, 0.88, x9), m9 = 1.0 - smoothstep(0.02, 0.07, x9); vec4 t = texture2D(uTile, vec2(vRest.x * 0.12, vRest.y * 1.7)); m.col = mix(mix(vec3(0.115, 0.135, 0.200), vec3(0.070, 0.010, 0.017), a9), vec3(0.050, 0.014, 0.060), m9) * (0.55 + 0.90 * t.b); { float w9 = smoothstep(0.007, 0.022, px); m.col = mix(m.col, mix(mix(${INK.pale}, ${INK.dark}, a9), ${INK.line}, 0.8 * m9) * (0.88 + 0.24 * t.b), w9); m.open = mix(m.open, 0.80, w9); m.sun = mix(m.sun, 0.70, w9); } m.rough = 0.95; m.coat = 0.0; }     // (the threads below the outermost: the same bands, in the dark; from further off, where the outermost are not drawn yet, a rod like the others)
  else { float fine = 1.0 - smoothstep(0.006, 0.016, px), g9 = cos(vRest.y * 161.0) * cos(vRest.z * 140.0), side9 = smoothstep(0.5, 0.8, abs(dot(N, vAx))); vec4 t = texture2D(uTile, vRest.yz * 0.31); m.col = mix(${INK.disc} * 1.25, mix(vec3(0.150, 0.052, 0.165), ${INK.disc} * 0.55, 0.5 + 0.5 * mix(0.0, g9, fine)), side9) * (0.80 + 0.40 * t.a); m.n = normalize(N + T * ((t.b - 0.5) * 0.4)); m.rough = 0.62; m.coat *= 0.4; }
} else if (vKn.x > 4.5) {
  // (the torn skin's lip: its outside as the cell's, its broken edge pale)
  vec4 t = texture2D(uTile, vRest.xy * 0.35), t2 = texture2D(uTile, vRest.xy * 1.6); m.col = mix(${o.torn ? o.torn : o.arm ? 'vec3(0.230, 0.034, 0.030), vec3(0.420, 0.150, 0.118)' : 'vec3(0.360, 0.085, 0.066), vec3(0.560, 0.255, 0.205)'}, ${o.torn ? 'clamp(0.85 * smoothstep(0.15, 0.9, vKn.y / 255.0) + 0.5 * (t.a - 0.5) + 0.3 * (texture2D(uTile, vRest.xz * 3.1).b - 0.5), 0.0, 1.0)' : 'smoothstep(0.25, 0.75, 0.5 * t.a + 0.5 * t2.b)'}); m.n = normalize(N + vec3(t2.a - 0.5, t2.b - 0.5, 0.0) * 0.5); m.rough = 0.60; m.coat *= 0.4;
} else {
  vec4 t = texture2D(uTile, vRest.xy * 0.6); m.col = mix(vec3(0.250, 0.085, 0.078), vec3(0.420, 0.185, 0.160), t.a); m.coat *= 0.4; m.rough = 0.55; m.n = normalize(N + vec3(t.a - 0.5, t.b - 0.5, 0.0) * 0.25);
}
if (close > 0.0 && (vKn.x > 0.5 || vSunk < 0.2 && cut < 0.5)) { vec4 f = flFur(uFur, vKn.x < 0.5 ? on * vec2(an.x > max(an.y, an.z) ? 1.0 : 0.13, 1.0) : on, px); vec3 lean = an.z > max(an.x, an.y) ? vec3(f.rg - 0.5, 0.0) : an.y > an.x ? vec3(f.r - 0.5, 0.0, f.g - 0.5) : vec3(0.0, f.rg - 0.5); float k9 = close * (vKn.x < 0.5 ? 0.22 : vKn.x < 1.5 ? 0.45 * (1.0 - 0.6 * cut) : 1.0 - 0.5 * cut); m.n = normalize(m.n + (k9 * 1.5 * smoothstep(0.05, 0.60, nV)) * lean); m.col *= mix(1.0, (0.60 + 0.62 * f.b) * (0.80 + 0.40 * f.a), k9); m.open *= mix(1.0, 0.55 + 0.6 * f.b, k9); }
{ float e9 = uEdge * (1.0 - smoothstep(0.12, 0.80, nV)); m.coat *= 1.0 - e9; m.rough = mix(m.rough, 0.98, e9); } m.n = normalize(m.n + Ng); m.coat *= smoothstep(0.1, 0.7, m.open); { float w9 = smoothstep(0.012, 0.036, px); if (vKn.x < 0.5) m.col *= mix(1.0, 0.72 + 0.28 * smoothstep(0.10, 0.60, nV), w9 * (1.0 - cut)); m.emi += vBk * (0.75 * (1.0 - 0.75 * w9) * (1.0 - smoothstep(0.0, 0.45, m.open))); }     // (from further off each rod is round, and dark between two: with the air's light in every furrow, and the bands across, it was a tartan)
     // (no black: in the deepest place there is still the warm dark of the air)
` });
  const e = new THREE.Mesh(G, m); e.frustumCulled = false; L.g.add(e);
  set.update = (S, t) => {
    if (!L.put(S)) return; L.g.visible = !S.aside; if (S.aside) return; set.mood = FLESH.air(o.mood); const b = o.beat(t, L.lw); G.setDrawRange(0, L.lw < -6.3 && G.userData.near9 ? G.userData.near9 : 1e9); if (o.open) uOpen.value = o.open(L.lw); else if (o.arm) uOpen.value = MU.open(L.lw); uBeat.value.set(b[0], b[1], o.sar * b[0], FLESH.smooth((-5.28 - L.lw) / .42)); { const f = FLESH.smooth((-5.75 - L.lw) / .5); uPress.value.set(1, 1, 4.6 - 1.3 * f, 9.5 - 3.2 * f); } uSink.value = FLESH.smooth((-5.5 - L.lw) / .25); const far = FLESH.smooth((L.lw + 5.0) / .7); fx.gain(1.12 + .45 * far, 1.05 + .15 * far, .8 - .35 * far).fog(4.0, .20 * FLESH.smooth((-4.6 - L.lw) / .7));
  };
  return set;
};
