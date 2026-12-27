// The inside of a muscle cell, for both ways (ht_cell.js, mu_cell.js say what they show). A maker, not a set. One mesh (models/ht_cell.py), finest where the fall ends; the bands, the threads, the lace of the calcium store
// and the folds in a broken power plant are painted in the pixel, so they are as sharp at any width. Its frame: thousandths of a millimetre, x along the cell, the fall's end at HT.fall in both.
// o: model, sar: how long a sarcomere is in the mesh (um), beat(t, lw) -> [length, thickness] against that, mood
FLESH.cell = function (K, name, o) {
  const { THREE } = K, INK = FLESH.INK, set = K.newSet(name), fx = FX.of(set), L = TRIP.level(set, SETS[name].world), G = FLESH.unit(o.model).G, val = v => ({ value: v });
  set.mood = o.mood;
  const uBeat = val(new THREE.Vector4(1, 1, 0, 0)), uSink = val(0), uEdge = val(o.soft ? 1 : 0), uFall = val(new THREE.Vector3(HT.mline, HT.fall[1], HT.fall[2])), uPress = val(new THREE.Vector4(1, 1, 2.4, 3.8));
  // (the model takes the arm's fibre for a half-round about the fall; the fibre itself (mu_fibre) is rounder far off and lies aslant there: up to .6 um lower on one side, 4 higher on the other. So all but the rod of the fall and its neighbours is laid to its true skin)
  const LIE = '{ vec2 d9 = p.xy - uFall.xy; float y9 = clamp(d9.y, -11.0, 14.0), w9 = max(smoothstep(1.3, 4.5, abs(d9.y)), smoothstep(6.0, 12.0, abs(d9.x))); p.z += w9 * (0.05 + 0.2135 * y9 + 0.01746 * y9 * y9); n = normalize(n - vec3(0.0, w9 * (0.2135 + 0.0349 * y9) * n.z, 0.0)); if (aKind.x < 4.5 && w9 > 0.0) p.z -= 0.8 * w9 * smoothstep(-0.25, 0.9, htTear(vRest.xy, vec4(-21.0, -2.6, 27.0, 11.0))); } ';     // (and what lies past the torn edge goes under the whole skin: it stood through it)
  const m = FX.solid(set, { geo: G, uv: true, rough: .45, coat: .40, wrap: .18, thin: .5, grain: { tile: 5, scale: 6, bump: .22 }, uniforms: { uBeat, uFall, uSink, uEdge, uPress, uTile: val(FLESH.tile()), uFur: val(FLESH.fur()), uStore: val(FLESH.store(!!o.arm, 1e9)) },
    head: `#ifdef attribute
attribute vec4 aKind;
${o.arm ? HT.TEAR.replace('0.110', '0.050') : ''}
#endif
${FLESH.LOW}uniform vec4 uBeat; uniform vec3 uFall; flat varying vec3 vAx; varying float vSunk; varying vec4 vKn; varying vec3 vRest;
`, fhead: `uniform sampler2D uTile, uFur, uStore; uniform float uSink, uEdge;
${FLESH.FUR}float bandAt(float x, float w, float a) { return clamp((w - abs(x)) / a + 0.5, 0.0, 1.0); }
`, move: 'vKn = aKind; vRest = p; vSunk = aKind.w / 255.0; ' + (o.arm ? LIE : '') + 'p = uFall + (p - uFall) * vec3(uBeat.x, uBeat.y, uBeat.y); n = normalize(n / vec3(uBeat.x, uBeat.y, uBeat.y));', last: 'vAx = normalize(A[0]); ' + FLESH.LOWED,
    body: `
vec3 N = normalize(vN), Ng = m.n - N, T = normalize(cross(N, vAx)); float px = length(fwidth(vRest)) * 0.7, chance = vKn.z / 255.0, cut = smoothstep(90.0, 200.0, vKn.y), close = 1.0 - smoothstep(0.004, 0.012, px); vec3 an = abs(N); vec2 on = an.z > max(an.x, an.y) ? vRest.xy : an.y > an.x ? vRest.xz : vRest.yz; float across = an.z > an.y ? vRest.y : vRest.z; if (vKn.x > 0.5) cut *= smoothstep(0.15, 0.45, N.z);     // (on: the plane it lies nearest to; across: across the cell)
      // (close: a pixel is a few millionths of a millimetre: then every skin has its own fine fur)
if (vKn.x < 0.5) {
  float ph = vUv.x * 64.0, f = fract(ph), L = uBeat.z, z = min(f, 1.0 - f) * L, mid = 0.5 * L - z, v = across, a = max(px, 0.012);
  vec4 t = texture2D(uTile, vec2(ph * 1.1, v * 0.55)), t2 = texture2D(uTile, vec2(ph * 0.13 + chance, v * 0.071 + 0.3)); float jag = (t.b - 0.5) * 0.07;
  float A = bandAt(mid, 0.80 + jag * 0.5, a + 0.03), Z = bandAt(z + jag * 0.3, 0.056, a) * min(1.0, 0.11 / a), M = bandAt(mid, 0.034, a) * min(1.0, 0.07 / a), H = bandAt(mid, max(0.5 * L - 1.0, 0.02), a + 0.02);
  vec3 c = mix(${INK.pale}, ${INK.dark}, A); c = mix(c, ${INK.mid}, H * 0.7); c = mix(c, ${INK.line}, M * 0.85); c = mix(c, ${INK.disc}, Z * 0.96); c = mix(c, mix(vec3(0.225, 0.040, 0.044), vec3(0.150, 0.018, 0.024), A), 0.85 * smoothstep(0.014, 0.046, px)); vec3 band = c;     // (from further off the bands run together, as they do under a lens: flesh, finely striped)
  c *= 0.80 + 0.40 * t.b; c *= 0.82 + 0.36 * chance;
  float up = smoothstep(0.012, 0.002, px); m.n = normalize(N + T * ((t.b - 0.5) * 0.55 + (t2.b - 0.5) * 0.5));
  // (the calcium store, a net of tubes on the rod: read from its picture (FLESH.store), a little deeper or higher as one looks along it, so that it stands off the rod; here and there it is torn away)
  float skin9 = (1.0 - cut) * (1.0 - smoothstep(0.02, 0.22, vSunk)), store = 0.0, tube9 = 0.0, shade = 1.0; vec2 lean = vec2(0.0), q = vec2(ph, (vUv.y - 0.5) * 5.333), qx = dFdx(q), qy = dFdy(q);
  if (skin9 > 0.01) {
    float nv = max(dot(N, V), 0.25); vec2 up9 = vec2(dot(V, vAx) / L, dot(V, T) / 1.5) / nv; q.y += chance * 7.0 + floor(q.x) * 0.37;
    float h9 = textureGrad(uStore, q, qx, qy).b; vec4 s9 = textureGrad(uStore, q - up9 * (1.0 - h9) * 0.030, qx, qy); float torn = smoothstep(${o.arm ? '0.60, 0.66' : '0.50, 0.57'}, t2.a + 0.16 * (t.a - 0.5) + 0.05 * s9.a);
    store = s9.b * (1.0 - torn) * skin9 * mix(1.0, 0.30, smoothstep(0.012, 0.034, px)); shade = mix(1.0, 0.30 + 0.70 * s9.a, (1.0 - torn) * skin9 * mix(1.0, 0.45, smoothstep(0.012, 0.034, px))); lean = (s9.rg - 0.498) * (3.2 * smoothstep(0.02, 0.45, nv - 0.24)); tube9 = ${o.arm ? 'bandAt(abs(z - (0.5 * L - 0.80)), 0.030, a)' : 'bandAt(z, 0.075, a)'};
  }
  vec3 e = mix(vec3(0.34, 0.075, 0.060), vec3(0.52, 0.170, 0.125), 0.5 + 0.5 * cos(vRest.y * 161.0) * cos(vRest.z * 140.0) * (1.0 - smoothstep(0.004, 0.012, px)));     // (its broken end: the ends of its threads)
  float face = cut * bandAt(z, 0.11, 0.04); e = mix(e, vec3(0.085, 0.011, 0.022) * (0.8 + 0.9 * smoothstep(0.35, 0.75, 0.5 + 0.5 * cos(vRest.y * 161.0) * cos(vRest.z * 161.0)) * (1.0 - smoothstep(0.006, 0.014, px))), face);     // (the inner face of a disc: dark, a fine lattice)
  c = mix(c, e, cut * (0.75 + 0.2 * face));
  { vec3 s8 = mix(${INK.store}, ${INK.tube}, tube9) * (0.72 + 0.45 * shade); c = mix(c * shade, s8, store); m.n = normalize(mix(m.n, normalize(N + vAx * lean.x + T * lean.y), store)); m.open *= mix(1.0, 0.45 + 0.55 * shade, skin9); m.coat *= 1.0 - 0.55 * store; }
  { float under = smoothstep(0.2, 0.7, vSunk) * uSink; m.col = mix(c, band * (0.24 + 0.20 * t.b), under); m.coat *= 1.0 - under; m.open = mix(m.open, 0.55, under); m.rough = mix(0.42 + 0.12 * A, 0.95, under); m.n = normalize(mix(m.n, N, under)); }     // (under the threads that have come out of it, it is dark)
} else if (vKn.x < 1.5) {
  // (no two broken alike: the folds lie another way, wider or closer, and in some they are tubes)
  vec2 q = vec2(vRest.x, across); float w = chance * 25.1, wide = 0.17 + 0.17 * fract(chance * 7.3), tubes = smoothstep(0.55, 0.75, fract(chance * 13.7)); vec2 d = vec2(cos(w), sin(w)); vec4 t = texture2D(uTile, vec2(dot(q, d), dot(q, vec2(-d.y, d.x))) * wide), g1 = texture2D(uTile, q * 0.31 + chance), t5 = texture2D(uTile, q * 0.83 + chance * 3.0);
  vec3 skin = mix(${INK.power[0]}, ${INK.power[1]}, chance) * (0.74 + 0.52 * g1.a); skin *= 0.98 + 0.05 * (1.0 - close) * smoothstep(0.35, 0.80, t.g) * smoothstep(0.35, 0.60, g1.a);     // (the folds show through a little)
 
  float line = mix(smoothstep(0.42, 0.78, t.g), smoothstep(0.35, 0.65, t5.r), tubes) * smoothstep(0.20, 0.42, g1.a + 0.10); vec4 g2 = texture2D(uTile, q * 1.7 + chance), g3 = texture2D(uTile, q.yx * 5.3); float fine = 1.0 - smoothstep(0.003, 0.012, px), rim = smoothstep(0.02, 0.35, vKn.y / 255.0) * (1.0 - smoothstep(0.55, 0.80, vKn.y / 255.0));
  // (cut open: a fine-grained inside, and in it the folds: each two thin pale walls with a dark slit between, side by side, some of them short; round it all its own double wall)
  float s9 = mix(t.g, t5.r, tubes), edge9 = fwidth(s9) * 0.8 + 0.02, slit = smoothstep(0.80 - edge9, 0.80 + edge9, s9), wall9 = smoothstep(0.58 - edge9, 0.58 + edge9, s9) * (1.0 - slit), there = smoothstep(0.24, 0.40, g1.a + 0.10), near9 = 1.0 - smoothstep(0.02, 0.06, px);
  vec3 fold = ${INK.power[1]} * (0.52 + 0.55 * g2.a); fold = mix(fold, ${INK.fold}, wall9 * there * near9); fold = mix(fold, vec3(0.050, 0.018, 0.012), slit * there * near9); fold = mix(fold, ${INK.fold} * 0.8, 0.22 * (1.0 - near9)); fold = mix(fold, ${INK.fold}, rim * 0.8);
  m.col = mix(skin, fold, cut); m.n = normalize(N + T * ((g1.a - 0.5) * 0.35) + (T * (g3.a - 0.5) + vAx * (g2.a - 0.5)) * 0.22 * fine * (1.0 - cut)); m.col *= 1.0 + 0.10 * fine * (g3.a + g2.a - 1.0) * (1.0 - cut); m.coat = 0.0; m.thin = max(m.thin, 0.75); { float e9 = 1.0 - clamp(dot(N, V), 0.0, 1.0); m.col = mix(m.col, vec3(0.500, 0.330, 0.170) * (0.8 + 0.4 * g1.a), (1.0 - cut) * smoothstep(0.62, 0.86, e9) * 0.75); m.col *= 1.0 - 0.45 * (1.0 - cut) * smoothstep(0.42, 0.56, e9) * (1.0 - smoothstep(0.58, 0.68, e9)); } m.n = normalize(m.n + cut * vec3(-d.y, d.x, 0.0) * (t.g - 0.5) * 0.5 * (1.0 - tubes) * smoothstep(0.05, 0.01, px)); m.rough = 0.72; m.open *= 1.0 - 0.45 * cut * (1.0 - line);
} else if (vKn.x < 2.5) {
  vec2 q = vRest.xy; vec4 t = texture2D(uTile, q * 0.17), g = texture2D(uTile, q * 0.06 + 0.4); float dx = texture2D(uTile, q * 0.17 + vec2(0.004, 0.0)).a - t.a, dy = texture2D(uTile, q * 0.17 + vec2(0.0, 0.004)).a - t.a;
  m.col = mix(vec3(0.085, 0.080, 0.190), vec3(0.190, 0.165, 0.330), g.a) * (0.8 + 0.4 * t.a); m.n = normalize(N - vec3(dx, dy, 0.0) * 1.6); m.rough = 0.40;
} else if (vKn.x < 3.5) {
  vec4 t = texture2D(uTile, vRest.yz * 0.8), t2 = texture2D(uTile, vRest.xz * 0.8); float side = smoothstep(0.55, 0.80, abs(dot(N, vAx)));
  m.col = mix(mix(vec3(0.17, 0.16, 0.22), vec3(0.30, 0.29, 0.37), t2.r), mix(vec3(0.30, 0.13, 0.13), vec3(0.44, 0.23, 0.21), t.b), side); m.rough = 0.55; m.coat *= 0.3;
} else if (vKn.x > 5.5) {
  // (our own rod, opened: its core, and the two discs, a square lattice of threads that go through them)
  if (vKn.x < 6.5) { float x9 = abs(vRest.x - uFall.x), a9 = 1.0 - smoothstep(0.76, 0.88, x9), m9 = 1.0 - smoothstep(0.02, 0.07, x9); vec4 t = texture2D(uTile, vec2(vRest.x * 0.12, vRest.y * 1.7)); m.col = mix(mix(vec3(0.034, 0.036, 0.070), vec3(0.070, 0.010, 0.017), a9), vec3(0.050, 0.014, 0.060), m9) * (0.55 + 0.90 * t.b); { float w9 = smoothstep(0.007, 0.022, px); m.col = mix(m.col, mix(${INK.pale}, ${INK.dark}, a9) * (0.70 + 0.40 * t.b), w9); } m.rough = 0.95; m.coat = 0.0; }     // (the threads below the outermost: the same bands, in the dark; from further off, where the outermost are not drawn yet, a rod like the others)
  else { float fine = 1.0 - smoothstep(0.006, 0.016, px), g9 = cos(vRest.y * 161.0) * cos(vRest.z * 140.0), side9 = smoothstep(0.5, 0.8, abs(dot(N, vAx))); vec4 t = texture2D(uTile, vRest.yz * 0.31); m.col = mix(${INK.disc} * 1.25, mix(vec3(0.150, 0.052, 0.165), ${INK.disc} * 0.55, 0.5 + 0.5 * mix(0.0, g9, fine)), side9) * (0.80 + 0.40 * t.a); m.n = normalize(N + T * ((t.b - 0.5) * 0.4)); m.rough = 0.62; m.coat *= 0.4; }
} else if (vKn.x > 4.5) {
  // (the torn skin's lip: its outside as the cell's, its broken edge pale)
  vec4 t = texture2D(uTile, vRest.xy * 0.35), t2 = texture2D(uTile, vRest.xy * 1.6); m.col = mix(${o.arm ? 'vec3(0.230, 0.034, 0.030), vec3(0.420, 0.150, 0.118)' : 'vec3(0.360, 0.085, 0.066), vec3(0.560, 0.255, 0.205)'}, smoothstep(0.25, 0.75, 0.5 * t.a + 0.5 * t2.b)); m.n = normalize(N + vec3(t2.a - 0.5, t2.b - 0.5, 0.0) * 0.5); m.rough = 0.60; m.coat *= 0.4;
} else {
  vec4 t = texture2D(uTile, vRest.xy * 0.6); m.col = mix(vec3(0.250, 0.085, 0.078), vec3(0.420, 0.185, 0.160), t.a); m.coat *= 0.4; m.rough = 0.55; m.n = normalize(N + vec3(t.a - 0.5, t.b - 0.5, 0.0) * 0.25);
}
if (close > 0.0) { vec4 f = flFur(uFur, vKn.x < 0.5 ? on * vec2(an.x > max(an.y, an.z) ? 1.0 : 0.13, 1.0) : on, px); vec3 lean = an.z > max(an.x, an.y) ? vec3(f.rg - 0.5, 0.0) : an.y > an.x ? vec3(f.r - 0.5, 0.0, f.g - 0.5) : vec3(0.0, f.rg - 0.5); float k9 = close * (vKn.x < 0.5 ? 0.50 : vKn.x < 1.5 ? 0.45 * (1.0 - 0.6 * cut) : 1.0 - 0.5 * cut); m.n = normalize(m.n + (k9 * 1.5 * smoothstep(0.05, 0.60, dot(N, V))) * lean); m.col *= mix(1.0, (0.60 + 0.62 * f.b) * (0.80 + 0.40 * f.a), k9); m.open *= mix(1.0, 0.55 + 0.6 * f.b, k9); }
{ float e9 = uEdge * (1.0 - smoothstep(0.12, 0.80, dot(N, V))); m.coat *= 1.0 - e9; m.rough = mix(m.rough, 0.98, e9); } m.n = normalize(m.n + Ng); m.coat *= smoothstep(0.1, 0.7, m.open); { float w9 = smoothstep(0.012, 0.036, px); if (vKn.x < 0.5) m.col *= mix(1.0, 0.42 + 0.58 * smoothstep(0.10, 0.75, dot(N, V)), w9); m.emi += vBk * (0.75 * (1.0 - 0.75 * w9) * (1.0 - smoothstep(0.0, 0.45, m.open))); }     // (from further off each rod is round, and dark between two: with the air's light in every furrow, and the bands across, it was a tartan)
     // (no black: in the deepest place there is still the warm dark of the air)
` });
  const e = new THREE.Mesh(G, m); e.frustumCulled = false; L.g.add(e);
  set.update = (S, t) => {
    if (!L.put(S)) return; L.g.visible = !S.aside; if (S.aside) return; set.mood = FLESH.air(o.mood); const b = o.beat(t, L.lw); uBeat.value.set(b[0], b[1], o.sar * b[0], 0); { const f = FLESH.smooth((-5.75 - L.lw) / .5); uPress.value.set(1, 1, 3.2 - .7 * f, 5.8 - .8 * f); } uSink.value = FLESH.smooth((-5.5 - L.lw) / .25); const far = FLESH.smooth((L.lw + 5.0) / .7); fx.gain(1.12 + .45 * far, 1.05 + .15 * far, .8 - .35 * far).fog(3.75, .42 * FLESH.smooth((-4.6 - L.lw) / .7));
  };
  return set;
};
