// Inside one heart cell (lw -3.6 to -5.9): its skin stands torn open (sets/ht_wall.js), and in the break lie the rods of muscle in step with one another, the power plants between them, the skin's own tubes at every
// Z line, the nucleus, and at the left the stepped joint to the next cell. One mesh (models/ht_cell.py), finest where the fall ends; the bands, the threads, the lace of the calcium store and the folds in a broken
// power plant are painted in the pixel, so they are as sharp at any width. Its frame: the giver's cell, thousandths of a millimetre, x along the cell. Everything goes with the beat about the fall's end (HT.beat).
SETS.ht_cell = function (K) {
  const { THREE } = K, set = K.newSet('ht_cell'), fx = FX.of(set), L = TRIP.level(set, SETS.ht_cell.world), G = FLESH.file('ht_cell').geo('cell'), val = v => ({ value: v });
  set.mood = HT.mood;
  const uBeat = val(new THREE.Vector4(1, 1, 0, 0)), uSink = val(0), uFall = val(new THREE.Vector3(HT.mline, HT.fall[1], HT.fall[2])), uPress = val(new THREE.Vector4(1, 1, 2.4, 3.8));
  const m = FX.solid(set, { geo: G, uv: true, rough: .45, coat: .40, wrap: .18, thin: .5, grain: { tile: 5, scale: 6, bump: .22 }, uniforms: { uBeat, uFall, uSink, uPress, uTile: val(FLESH.tile()) },
    head: `#ifdef attribute
attribute vec4 aKind;
#endif
${FLESH.LOW}uniform vec4 uBeat; uniform vec3 uFall; uniform float uSink; flat varying vec3 vAx; varying float vSunk; varying vec4 vKn; varying vec3 vRest;
`, fhead: `uniform sampler2D uTile;
float bandAt(float x, float w, float a) { return clamp((w - abs(x)) / a + 0.5, 0.0, 1.0); }
`, move: 'vKn = aKind; vRest = p; vSunk = aKind.w / 255.0 * smoothstep(0.0, 0.5, uSink / max(length((p - vec3(uFall.x - 0.45, uFall.yz)) * vec3(1.0, 1.4, 0.6)), 0.05) - 0.7); p -= n * (0.15 * vSunk); p = uFall + (p - uFall) * vec3(uBeat.x, uBeat.y, uBeat.y); n = normalize(n / vec3(uBeat.x, uBeat.y, uBeat.y));', last: 'vAx = normalize(A[0]); ' + FLESH.LOWED,
    body: `
vec3 N = normalize(vN), Ng = m.n - N, T = normalize(cross(N, vAx)); float px = length(fwidth(vRest)) * 0.7, chance = vKn.z / 255.0, cut = smoothstep(90.0, 200.0, vKn.y);
if (vKn.x < 0.5) {
  float ph = vUv.x * 64.0, f = fract(ph), L = uBeat.z, z = min(f, 1.0 - f) * L, mid = 0.5 * L - z, v = (vUv.y - 0.5) * 8.0, a = max(px, 0.012);
  vec4 t = texture2D(uTile, vec2(ph * 0.5, v * 0.25)), t2 = texture2D(uTile, vec2(ph * 0.13 + chance, v * 0.071 + 0.3)); float jag = (t.b - 0.5) * 0.07;
  float A = bandAt(mid, 0.80 + jag * 0.5, a + 0.03), Z = bandAt(z + jag * 0.4, 0.045, a) * min(1.0, 0.10 / a), M = bandAt(mid, 0.030, a) * min(1.0, 0.06 / a), H = bandAt(mid, max(0.5 * L - 1.0, 0.02), a + 0.02);
  vec3 c = mix(vec3(0.350, 0.235, 0.255), vec3(0.300, 0.052, 0.040), A); c = mix(c, vec3(0.37, 0.075, 0.066), H * 0.7); c = mix(c, vec3(0.17, 0.020, 0.030), M * 0.55); c = mix(c, vec3(0.085, 0.008, 0.020), Z * 0.9);
  c *= 0.80 + 0.40 * t.b; c *= 0.82 + 0.36 * chance;
  float up = smoothstep(0.012, 0.002, px); m.n = normalize(N + T * ((t.b - 0.5) * 0.55 + (t2.b - 0.5) * 0.5));
  float gone = smoothstep(0.46, 0.60, t2.a + 0.10 * (t.r - 0.5)), lace = t.r * (1.0 - gone) * (1.0 - cut); lace = max(lace, 0.0);
  c = mix(c, vec3(0.120, 0.185, 0.250) * (0.7 + 0.6 * t.r), 0.88 * smoothstep(0.35, 0.65, lace)); m.n = normalize(m.n + (T * (t.g - 0.5) * 1.4) * smoothstep(0.1, 0.6, lace));
  m.open *= 1.0 - 0.35 * (1.0 - gone) * (1.0 - smoothstep(0.2, 0.6, lace)) * (1.0 - cut);
  vec3 e = mix(vec3(0.55, 0.16, 0.12), vec3(0.24, 0.03, 0.035), step(0.5, fract(dot(vRest.yz, vec2(31.0, 17.0))))); c = mix(c, e, cut * 0.75);
  m.col = c * (1.0 - 0.72 * vSunk); m.coat *= 1.0 - vSunk; m.rough = 0.42 + 0.12 * A;     // (under the threads that have come out of it, it is dark)
} else if (vKn.x < 1.5) {
  // (no two broken alike: the folds lie another way, wider or closer, and in some they are tubes)
  vec2 q = vec2(vUv.x * 128.0, vRest.y); float w = chance * 25.1, wide = 0.17 + 0.17 * fract(chance * 7.3), tubes = smoothstep(0.55, 0.75, fract(chance * 13.7)); vec2 d = vec2(cos(w), sin(w)); vec4 t = texture2D(uTile, vec2(dot(q, d), dot(q, vec2(-d.y, d.x))) * wide), g1 = texture2D(uTile, q * 0.31 + chance), t5 = texture2D(uTile, q * 0.83 + chance * 3.0);
  vec3 skin = mix(vec3(0.185, 0.058, 0.052), vec3(0.385, 0.165, 0.128), chance) * (0.74 + 0.52 * g1.a); skin *= 0.90 + 0.22 * smoothstep(0.35, 0.80, t.g) * smoothstep(0.35, 0.60, g1.a);     // (the folds show through a little)
 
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
m.n = normalize(m.n + Ng); m.coat *= smoothstep(0.1, 0.7, m.open);
` });
  const e = new THREE.Mesh(G, m); e.frustumCulled = false; L.g.add(e);
  set.update = (S, t) => {
    if (!L.put(S)) return; const b = HT.beat(t, L.lw); uBeat.value.set(b[0], b[1], 2 * b[0], 0); uSink.value = L.lw > -5.3 ? 0 : Math.min(1e3, .42 * Math.pow(10, (-5.5 - L.lw) * 1.3)); const far = FLESH.smooth((L.lw + 5.0) / .7); fx.gain(1.12 + .45 * far, 1.05 + .15 * far, .8 - .35 * far).fog(3.75, .42 * FLESH.smooth((-4.6 - L.lw) / .7));
  };
  return set;
};
SETS.ht_cell.world = { unit: 1e-6, at: HT.place(0, 0, 0), q: FLESH.about([0, 0, 1], HT.roll), lw: [-3.2, -3.35, -6.58, -6.78] };
SETS.ht_cell.prep = ms => FLESH.file('ht_cell').prep() && !!FLESH.tile(ms || 8);
