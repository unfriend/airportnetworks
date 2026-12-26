// Inside one heart cell (lw -3.6 to -5.9): its skin stands torn open (sets/ht_wall.js), and in the break lie the rods of muscle in step with one another, the power plants between them, the skin's own tubes at every
// Z line, the nucleus, and at the left the stepped joint to the next cell. One mesh (models/ht_cell.py), finest where the fall ends; the bands, the threads, the lace of the calcium store and the folds in a broken
// power plant are painted in the pixel, so they are as sharp at any width. Its frame: the giver's cell, thousandths of a millimetre, x along the cell. Everything goes with the beat about the fall's end (HT.beat).
SETS.ht_cell = function (K) {
  const { THREE } = K, set = K.newSet('ht_cell'), fx = FX.of(set), L = TRIP.level(set, SETS.ht_cell.world), G = MODELS.geo('ht_cell', 'cell'), val = v => ({ value: v });
  set.mood = HT.mood;
  const uBeat = val(new THREE.Vector4(1, 1, 0, 0)), uSink = val(0), uFall = val(new THREE.Vector3(HT.mline, HT.fall[1], HT.fall[2]));
  const m = FX.solid(set, { geo: G, uv: true, rough: .45, coat: .40, wrap: .18, thin: .5, grain: { tile: 5, scale: 6, bump: .22 }, uniforms: { uBeat, uFall, uSink, uTile: val(SETS.ht_cell.tile()) },
    head: `#ifdef attribute
attribute vec4 aKind;
#endif
uniform vec4 uBeat; uniform vec3 uFall; uniform float uSink; flat varying vec3 vAx; varying vec4 vKn; varying vec3 vRest;
`, fhead: `uniform sampler2D uTile;
float bandAt(float x, float w, float a) { return clamp((w - abs(x)) / a + 0.5, 0.0, 1.0); }
`, move: 'vKn = aKind; vRest = p; p -= n * (uSink * aKind.w / 255.0); p = uFall + (p - uFall) * vec3(uBeat.x, uBeat.y, uBeat.y); n = normalize(n / vec3(uBeat.x, uBeat.y, uBeat.y));', last: 'vAx = normalize(A[0]);',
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
  m.col = c; m.rough = 0.42 + 0.12 * A;
} else if (vKn.x < 1.5) {
  vec2 q = vec2(vUv.x * 128.0, vRest.y); float w = chance * 6.283; vec2 d = vec2(cos(w * 0.35 + 0.9), sin(w * 0.35 + 0.9)); vec4 t = texture2D(uTile, vec2(dot(q, d), dot(q, vec2(-d.y, d.x))) * 0.25), g1 = texture2D(uTile, q * 0.31 + chance);
  vec3 skin = mix(vec3(0.255, 0.090, 0.046), vec3(0.400, 0.190, 0.095), chance) * (0.80 + 0.40 * g1.a);
  float line = smoothstep(0.30, 0.70, t.g); vec3 fold = mix(vec3(0.150, 0.050, 0.028), vec3(0.42, 0.215, 0.110), mix(line, 0.5, smoothstep(0.02, 0.06, px))); vec4 g2 = texture2D(uTile, q * 1.7 + chance), g3 = texture2D(uTile, q.yx * 5.3); float fine = 1.0 - smoothstep(0.003, 0.012, px);
  m.col = mix(skin, fold, cut); m.n = normalize(N + T * ((g1.a - 0.5) * 0.35) + (T * (g3.a - 0.5) + vAx * (g2.a - 0.5)) * 1.1 * fine * (1.0 - cut)); m.col *= 1.0 + 0.5 * fine * (g3.a + g2.a - 1.0) * (1.0 - cut); m.coat *= 0.55; m.n = normalize(m.n + cut * vec3(-d.y, d.x, 0.0) * (t.g - 0.5) * 0.9 * smoothstep(0.05, 0.01, px)); m.rough = 0.40; m.open *= 1.0 - 0.45 * cut * (1.0 - line);
} else if (vKn.x < 2.5) {
  vec2 q = vRest.xy; vec4 t = texture2D(uTile, q * 0.17), g = texture2D(uTile, q * 0.06 + 0.4); float dx = texture2D(uTile, q * 0.17 + vec2(0.004, 0.0)).a - t.a, dy = texture2D(uTile, q * 0.17 + vec2(0.0, 0.004)).a - t.a;
  m.col = mix(vec3(0.085, 0.080, 0.190), vec3(0.190, 0.165, 0.330), g.a) * (0.8 + 0.4 * t.a); m.n = normalize(N - vec3(dx, dy, 0.0) * 1.6); m.rough = 0.40;
} else if (vKn.x < 3.5) {
  vec4 t = texture2D(uTile, vRest.yz * 0.8), t2 = texture2D(uTile, vRest.xz * 0.8); float side = smoothstep(0.55, 0.80, abs(dot(N, vAx)));
  m.col = mix(mix(vec3(0.60, 0.42, 0.20), vec3(0.72, 0.56, 0.30), t2.r), mix(vec3(0.42, 0.20, 0.27), vec3(0.58, 0.32, 0.36), t.b), side); m.rough = 0.38;
} else {
  vec4 t = texture2D(uTile, vRest.xy * 0.6); m.col = mix(vec3(0.44, 0.200, 0.185), vec3(0.62, 0.350, 0.300), t.a); m.rough = 0.36; m.n = normalize(N + vec3(t.a - 0.5, t.b - 0.5, 0.0) * 0.25);
}
m.n = normalize(m.n + Ng); m.coat *= smoothstep(0.1, 0.7, m.open);
` });
  const e = new THREE.Mesh(G, m); e.frustumCulled = false; L.g.add(e);
  set.update = (S, t) => {
    if (!L.put(S)) return; const b = HT.beat(t, L.lw); uBeat.value.set(b[0], b[1], 2 * b[0], 0); uSink.value = .05 * FLESH.smooth((-5.1 - L.lw) / .4) + .06 * FLESH.smooth((-5.7 - L.lw) / .5); fx.gain(1.12, 1.05, .8).fog(3.75, .42 * FLESH.smooth((-4.6 - L.lw) / .7));
  };
  return set;
};
SETS.ht_cell.world = { unit: 1e-6, at: HT.place(0, 0, 0), q: FLESH.about([0, 0, 1], HT.roll), lw: [-3.2, -3.35, -6.6, -6.8] };
SETS.ht_cell.prep = ms => MODELS.prep('ht_cell', ms) && !!SETS.ht_cell.tile();
// the fine patterns, one tile 4 um wide that repeats: r the lace of the calcium store, g the folds of a power plant (spaced .08 um), b the threads along a rod, a soft lumps
SETS.ht_cell.tile = (() => {
  let tex = null;
  return () => {
    if (tex) return tex; const N = 512, d = new Uint8Array(4 * N * N), sat = x => (x < 0 ? 0 : x > 1 ? 1 : x), sm = x => { x = sat(x); return x * x * (3 - 2 * x); };
    const hash = (x, y, s) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1442695041) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
    const vn = (x, y, px, py, s) => { const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, f = a * a * (3 - 2 * a), g = b * b * (3 - 2 * b), i0 = (i % px + px) % px, j0 = (j % py + py) % py, i1 = (i0 + 1) % px, j1 = (j0 + 1) % py, q = hash(i0, j0, s), r = hash(i1, j0, s), t = hash(i0, j1, s), w = hash(i1, j1, s); return q + (r - q) * f + (t - q) * g + (q - r - t + w) * f * g; };
    for (let y = 0, k = 0; y < N; y++) for (let x = 0; x < N; x++, k += 4) {
      const X = x / N, Y = y / N, wx = .012 * (vn(X * 9, Y * 9, 9, 9, 5) - .5) * 4, wy = .012 * (vn(X * 9, Y * 9, 9, 9, 6) - .5) * 4; let a = 9, b = 9; const cx = (X + wx) * 18, cy = (Y + wy) * 15, i = Math.floor(cx), j = Math.floor(cy);
      for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) { const ci = ((i + u) % 18 + 18) % 18, cj = ((j + v) % 15 + 15) % 15, q = Math.hypot(i + u + .5 + .85 * (hash(ci, cj, 3) - .5) - cx, j + v + .5 + .85 * (hash(ci, cj, 8) - .5) - cy); if (q < a) { b = a; a = q; } else if (q < b) b = q; }
      const z = Math.min(X * 2 % 1, 1 - X * 2 % 1), wide = .16 + .16 * sm(1 - z / .07) + .10 * sm(1 - Math.abs(z - .5) / .05); d[k] = 255 * sm(1.25 - (b - a) / wide);
      const warp = 2.6 * vn(X * 5, Y * 5, 5, 5, 21) + .8 * vn(X * 14, Y * 14, 14, 14, 22); d[k + 1] = 255 * (.5 + .5 * Math.sin(2 * Math.PI * (50 * Y + warp * 1.4)));
      d[k + 2] = 255 * sat(.5 + 1.1 * (.5 * vn(X * 10, Y * 90, 10, 90, 31) + .3 * vn(X * 16, Y * 180, 16, 180, 32) + .2 * vn(X * 5, Y * 40, 5, 40, 33) - .5)); d[k + 3] = 255 * (.55 * vn(X * 6, Y * 6, 6, 6, 41) + .3 * vn(X * 17, Y * 17, 17, 17, 42) + .15 * vn(X * 40, Y * 40, 40, 40, 43));
    }
    tex = new THREE.DataTexture(d, N, N, THREE.RGBAFormat); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.magFilter = THREE.LinearFilter; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.generateMipmaps = true; tex.anisotropy = 4; tex.needsUpdate = true; tex.name = 'ht_cell tile'; return tex;
  };
})();
