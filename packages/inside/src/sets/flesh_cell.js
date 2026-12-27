// The inside of a muscle cell, for both ways (ht_cell.js, mu_cell.js say what they show). A maker, not a set. One mesh (models/ht_cell.py), finest where the fall ends; the bands, the threads, the lace of the calcium store
// and the folds in a broken power plant are painted in the pixel, so they are as sharp at any width. Its frame: thousandths of a millimetre, x along the cell, the fall's end at HT.fall in both.
// o: model, sar: how long a sarcomere is in the mesh (um), beat(t, lw) -> [length, thickness] against that, mood
FLESH.cell = function (K, name, o) {
  const { THREE } = K, set = K.newSet(name), fx = FX.of(set), L = TRIP.level(set, SETS[name].world), G = FLESH.file(o.model).geo('cell'), val = v => ({ value: v });
  set.mood = o.mood;
  const uBeat = val(new THREE.Vector4(1, 1, 0, 0)), uSink = val(0), uEdge = val(o.soft ? 1 : 0), uFall = val(new THREE.Vector3(HT.mline, HT.fall[1], HT.fall[2])), uPress = val(new THREE.Vector4(1, 1, 2.4, 3.8));
  const m = FX.solid(set, { geo: G, uv: true, rough: .45, coat: .40, wrap: .18, thin: .5, grain: { tile: 5, scale: 6, bump: .22 }, uniforms: { uBeat, uFall, uSink, uEdge, uPress, uTile: val(FLESH.tile()), uFur: val(FLESH.fur()) },
    head: `#ifdef attribute
attribute vec4 aKind;
#endif
${FLESH.LOW}uniform vec4 uBeat; uniform vec3 uFall; flat varying vec3 vAx; varying float vSunk; varying vec4 vKn; varying vec3 vRest;
`, fhead: `uniform sampler2D uTile, uFur; uniform float uSink, uEdge;
${FLESH.FUR}float bandAt(float x, float w, float a) { return clamp((w - abs(x)) / a + 0.5, 0.0, 1.0); }
`, move: 'vKn = aKind; vRest = p; vSunk = aKind.w / 255.0; p = uFall + (p - uFall) * vec3(uBeat.x, uBeat.y, uBeat.y); n = normalize(n / vec3(uBeat.x, uBeat.y, uBeat.y));', last: 'vAx = normalize(A[0]); ' + FLESH.LOWED,
    body: `
vec3 N = normalize(vN), Ng = m.n - N, T = normalize(cross(N, vAx)); float px = length(fwidth(vRest)) * 0.7, chance = vKn.z / 255.0, cut = smoothstep(90.0, 200.0, vKn.y), close = 1.0 - smoothstep(0.004, 0.012, px); vec3 an = abs(N); vec2 on = an.z > max(an.x, an.y) ? vRest.xy : an.y > an.x ? vRest.xz : vRest.yz; float across = an.z > an.y ? vRest.y : vRest.z; if (vKn.x > 0.5) cut *= smoothstep(0.15, 0.45, N.z);     // (on: the plane it lies nearest to; across: across the cell)
      // (close: a pixel is a few millionths of a millimetre: then every skin has its own fine fur)
if (vKn.x < 0.5) {
  float ph = vUv.x * 64.0, f = fract(ph), L = uBeat.z, z = min(f, 1.0 - f) * L, mid = 0.5 * L - z, v = across, a = max(px, 0.012);
  vec4 t = texture2D(uTile, vec2(ph * 1.1, v * 0.55)), t2 = texture2D(uTile, vec2(ph * 0.13 + chance, v * 0.071 + 0.3)); float jag = (t.b - 0.5) * 0.07;
  float A = bandAt(mid, 0.80 + jag * 0.5, a + 0.03), Z = bandAt(z + jag * 0.3, 0.056, a) * min(1.0, 0.11 / a), M = bandAt(mid, 0.034, a) * min(1.0, 0.07 / a), H = bandAt(mid, max(0.5 * L - 1.0, 0.02), a + 0.02);
  vec3 c = mix(vec3(0.350, 0.235, 0.255), vec3(0.300, 0.052, 0.040), A); c = mix(c, vec3(0.37, 0.075, 0.066), H * 0.7); c = mix(c, vec3(0.15, 0.018, 0.028), M * 0.75); c = mix(c, vec3(0.075, 0.008, 0.020), Z * 0.94);
  c *= 0.80 + 0.40 * t.b; c *= 0.82 + 0.36 * chance;
  float up = smoothstep(0.012, 0.002, px); m.n = normalize(N + T * ((t.b - 0.5) * 0.55 + (t2.b - 0.5) * 0.5));
  float gone = smoothstep(0.46, 0.60, t2.a + 0.10 * (t.r - 0.5)), lace = t.r * (1.0 - gone) * (1.0 - cut); lace = max(lace, 0.0) * (1.0 - smoothstep(0.02, 0.22, vSunk)); float sac = bandAt(z - 0.125, 0.042, a + 0.02) * smoothstep(0.36, 0.52, texture2D(uTile, vec2(floor(ph + 0.5) * 0.37, v * 0.62)).a) * (1.0 - cut) * (1.0 - smoothstep(0.02, 0.22, vSunk));     // (sac: the store's end sacs, on either side of the tubule that lies on every Z line)
 
  c = mix(c, vec3(0.120, 0.185, 0.250) * (0.7 + 0.6 * t.r), 0.80 * smoothstep(0.46, 0.72, lace)); c = mix(c, vec3(0.185, 0.255, 0.325), 0.80 * sac); m.n = normalize(m.n + vAx * (clamp((z - 0.125) / 0.05, -1.0, 1.0) * sac * (f < 0.5 ? 1.0 : -1.0) * 0.6)); if (close > 0.0 && lace > 0.02) { vec2 u9 = vec2(ph * 1.1, v * 0.55); m.n = normalize(m.n + close * 2.2 * (vAx * (t.r - texture2D(uTile, u9 + vec2(0.0040, 0.0)).r) + T * (t.r - texture2D(uTile, u9 + vec2(0.0, 0.0040)).r))); }     // (a net of tubes, round from near)
  m.open *= 1.0 - 0.35 * (1.0 - gone) * (1.0 - smoothstep(0.2, 0.6, lace)) * (1.0 - cut);
  vec3 e = mix(vec3(0.34, 0.075, 0.060), vec3(0.52, 0.170, 0.125), 0.5 + 0.5 * cos(vRest.y * 161.0) * cos(vRest.z * 140.0) * (1.0 - smoothstep(0.004, 0.012, px)));     // (its broken end: the ends of its threads)
  float face = cut * bandAt(z, 0.11, 0.04); e = mix(e, vec3(0.085, 0.011, 0.022) * (0.8 + 0.9 * smoothstep(0.35, 0.75, 0.5 + 0.5 * cos(vRest.y * 161.0) * cos(vRest.z * 161.0)) * (1.0 - smoothstep(0.006, 0.014, px))), face);     // (the inner face of a disc: dark, a fine lattice)
  c = mix(c, e, cut * (0.75 + 0.2 * face));
  { float under = smoothstep(0.2, 0.7, vSunk) * uSink; m.col = mix(c, vec3(0.105, 0.017, 0.013) * (0.75 + 0.5 * t.b), under); m.coat *= 1.0 - under; m.open = mix(m.open, 0.55, under); m.rough = mix(0.42 + 0.12 * A, 0.95, under); m.n = normalize(mix(m.n, N, under)); }     // (under the threads that have come out of it, it is dark)
} else if (vKn.x < 1.5) {
  // (no two broken alike: the folds lie another way, wider or closer, and in some they are tubes)
  vec2 q = vec2(vRest.x, across); float w = chance * 25.1, wide = 0.17 + 0.17 * fract(chance * 7.3), tubes = smoothstep(0.55, 0.75, fract(chance * 13.7)); vec2 d = vec2(cos(w), sin(w)); vec4 t = texture2D(uTile, vec2(dot(q, d), dot(q, vec2(-d.y, d.x))) * wide), g1 = texture2D(uTile, q * 0.31 + chance), t5 = texture2D(uTile, q * 0.83 + chance * 3.0);
  vec3 skin = mix(vec3(0.185, 0.058, 0.052), vec3(0.385, 0.165, 0.128), chance) * (0.74 + 0.52 * g1.a); skin *= 0.98 + 0.05 * (1.0 - close) * smoothstep(0.35, 0.80, t.g) * smoothstep(0.35, 0.60, g1.a);     // (the folds show through a little)
 
  float line = mix(smoothstep(0.42, 0.78, t.g), smoothstep(0.35, 0.65, t5.r), tubes) * smoothstep(0.20, 0.42, g1.a + 0.10); vec4 g2 = texture2D(uTile, q * 1.7 + chance), g3 = texture2D(uTile, q.yx * 5.3); float fine = 1.0 - smoothstep(0.003, 0.012, px), rim = smoothstep(0.02, 0.35, vKn.y / 255.0) * (1.0 - smoothstep(0.55, 0.80, vKn.y / 255.0));
  vec3 fold = mix(vec3(0.200, 0.078, 0.046), vec3(0.330, 0.165, 0.098), mix(line, 0.45, smoothstep(0.02, 0.06, px))) * (0.85 + 0.30 * g2.a); fold = mix(fold, vec3(0.40, 0.21, 0.13), rim * 0.7);
  m.col = mix(skin, fold, cut); m.n = normalize(N + T * ((g1.a - 0.5) * 0.35) + (T * (g3.a - 0.5) + vAx * (g2.a - 0.5)) * 0.22 * fine * (1.0 - cut)); m.col *= 1.0 + 0.10 * fine * (g3.a + g2.a - 1.0) * (1.0 - cut); m.coat = 0.0; m.thin = max(m.thin, 0.75); { float e9 = 1.0 - clamp(dot(N, V), 0.0, 1.0); m.col = mix(m.col, vec3(0.52, 0.275, 0.225) * (0.8 + 0.4 * g1.a), (1.0 - cut) * smoothstep(0.62, 0.86, e9) * 0.75); m.col *= 1.0 - 0.45 * (1.0 - cut) * smoothstep(0.42, 0.56, e9) * (1.0 - smoothstep(0.58, 0.68, e9)); } m.n = normalize(m.n + cut * vec3(-d.y, d.x, 0.0) * (t.g - 0.5) * 0.5 * (1.0 - tubes) * smoothstep(0.05, 0.01, px)); m.rough = 0.72; m.open *= 1.0 - 0.45 * cut * (1.0 - line);
} else if (vKn.x < 2.5) {
  vec2 q = vRest.xy; vec4 t = texture2D(uTile, q * 0.17), g = texture2D(uTile, q * 0.06 + 0.4); float dx = texture2D(uTile, q * 0.17 + vec2(0.004, 0.0)).a - t.a, dy = texture2D(uTile, q * 0.17 + vec2(0.0, 0.004)).a - t.a;
  m.col = mix(vec3(0.085, 0.080, 0.190), vec3(0.190, 0.165, 0.330), g.a) * (0.8 + 0.4 * t.a); m.n = normalize(N - vec3(dx, dy, 0.0) * 1.6); m.rough = 0.40;
} else if (vKn.x < 3.5) {
  vec4 t = texture2D(uTile, vRest.yz * 0.8), t2 = texture2D(uTile, vRest.xz * 0.8); float side = smoothstep(0.55, 0.80, abs(dot(N, vAx)));
  m.col = mix(mix(vec3(0.17, 0.16, 0.22), vec3(0.30, 0.29, 0.37), t2.r), mix(vec3(0.30, 0.13, 0.13), vec3(0.44, 0.23, 0.21), t.b), side); m.rough = 0.55; m.coat *= 0.3;
} else if (vKn.x > 4.5) {
  // (the torn skin's lip: its outside as the cell's, its broken edge pale)
  vec4 t = texture2D(uTile, vRest.xy * 0.35), t2 = texture2D(uTile, vRest.xy * 1.6); m.col = mix(vec3(0.360, 0.085, 0.066), vec3(0.560, 0.255, 0.205), smoothstep(0.25, 0.75, 0.5 * t.a + 0.5 * t2.b)); m.n = normalize(N + vec3(t2.a - 0.5, t2.b - 0.5, 0.0) * 0.5); m.rough = 0.60; m.coat *= 0.4;
} else {
  vec4 t = texture2D(uTile, vRest.xy * 0.6); m.col = mix(vec3(0.250, 0.085, 0.078), vec3(0.420, 0.185, 0.160), t.a); m.coat *= 0.4; m.rough = 0.55; m.n = normalize(N + vec3(t.a - 0.5, t.b - 0.5, 0.0) * 0.25);
}
if (close > 0.0) { vec4 f = flFur(uFur, on, px); vec3 lean = an.z > max(an.x, an.y) ? vec3(f.rg - 0.5, 0.0) : an.y > an.x ? vec3(f.r - 0.5, 0.0, f.g - 0.5) : vec3(0.0, f.rg - 0.5); float k9 = close * (vKn.x < 0.5 ? 0.45 : 1.0 - 0.5 * cut); m.n = normalize(m.n + (k9 * 1.5) * lean); m.col *= mix(1.0, (0.60 + 0.62 * f.b) * (0.80 + 0.40 * f.a), k9); m.open *= mix(1.0, 0.55 + 0.6 * f.b, k9); }
{ float e9 = uEdge * (1.0 - smoothstep(0.12, 0.80, dot(N, V))); m.coat *= 1.0 - e9; m.rough = mix(m.rough, 0.98, e9); } m.n = normalize(m.n + Ng); m.coat *= smoothstep(0.1, 0.7, m.open); m.emi += vBk * (0.75 * (1.0 - smoothstep(0.0, 0.45, m.open)));     // (no black: in the deepest place there is still the warm dark of the air)
` });
  const e = new THREE.Mesh(G, m); e.frustumCulled = false; L.g.add(e);
  set.update = (S, t) => {
    if (!L.put(S)) return; L.g.visible = !S.aside; if (S.aside) return; set.mood = FLESH.air(o.mood); const b = o.beat(t, L.lw); uBeat.value.set(b[0], b[1], o.sar * b[0], 0); { const f = FLESH.smooth((-5.75 - L.lw) / .5); uPress.value.set(1, 1, 3.0 - .9 * f, 5.4 - 1.2 * f); } uSink.value = FLESH.smooth((-5.5 - L.lw) / .25); const far = FLESH.smooth((L.lw + 5.0) / .7); fx.gain(1.12 + .45 * far, 1.05 + .15 * far, .8 - .35 * far).fog(3.75, .42 * FLESH.smooth((-4.6 - L.lw) / .7));
  };
  return set;
};
