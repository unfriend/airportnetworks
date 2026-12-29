// The cut through the biceps (lw -1 to -3.6). From afar it is the figure's own upper arm: the flesh of data/shell.bin a hair's breadth before itself, so that nobody sees the one take the other's place. Then a surgeon's cut goes
// across it: its skin and its two ends draw back, and on the lower face lie bundles of bundles in their pale tissue, vessels, nerve twigs and fat, wet under the lamp; one bundle stands out of it, its sleeve let down, and on its
// flank the fall ends, on one fibre among some nine hundred. Meshes (models/mu_cut.py): the skin, hers and his; the cut; that bundle whole as one sees it from afar, and its fibres, which come out of it as one comes nearer.
// All are written with the wound shut and straight; muWound opens it, and the table `form` lays it under the figure's own arm. Its frame: the branch's own, millimetres. (Every number: notes/mu_cut.md)
SETS.mu_cut = function (K) {
  const { THREE } = K, set = K.newSet('mu_cut'), fx = FX.of(set), L = TRIP.level(set, SETS.mu_cut.world), file = FLESH.file('mu_cut'), val = v => ({ value: v }), sm = FLESH.smooth;
  set.mood = MU.mood;
  const uFall = val(new THREE.Vector3(...MU.fall)), uAxis = val(new THREE.Vector3(...MU.axis)), uPull = val(new THREE.Vector4(0, 1, 1, 0)), uPress = val(new THREE.Vector4(1, 1, 4.2, 7.5)), uSkin = val(0), uTile = val(FLESH.tile()), uMeat = val(FLESH.meat()), D = file.meta;
  // how far each figure's flesh lies before our straight muscle (mm), and its slope: a picture the corners read
  const [fx0, fdx, fnx, fy0, fdy, fny] = D.form, form = /*cut*/ (w) => { const a = file.arr('form_' + w), d = new Uint16Array(4 * fnx * fny), h = (i, j) => a[Math.max(0, Math.min(fny - 1, j)) * fnx + Math.max(0, Math.min(fnx - 1, i))] / 1000, half = THREE.DataUtils.toHalfFloat, edge = file.arr('edge_' + w);
    // (the fourth number: how far a place is drawn in to the side, so that our muscle, broader than hers, stays within the figure's outline; the middle keeps its place)
    const WIDEST = 24, aside = (i, j) => { const x = fx0 + i * fdx, e = edge[(x < 0 ? 0 : fny) + j] / 100 - .8, a = .5 * e, X = Math.abs(x); if (X < a || e > WIDEST - 1) return 0; const room = e - a, t = Math.min(1, (X - a) / (WIDEST - a)); return Math.sign(x) * (a + room * (1 - Math.pow(1 - t, (WIDEST - a) / room)) - X); };
    for (let j = 0; j < fny; j++) for (let i = 0; i < fnx; i++) d.set([half(h(i, j)), half((h(i + 1, j) - h(i - 1, j)) / (2 * fdx)), half((h(i, j + 1) - h(i, j - 1)) / (2 * fdy)), half(aside(i, j))], 4 * (j * fnx + i));
    const t = new THREE.DataTexture(d, fnx, fny, THREE.RGBAFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t; }, forms = [form('w'), form('m')], uForm = val(forms[0]);
  // the picture the shell draws its flesh with
  const pic = (() => { let t = null; const g = GL.sets.shell; if (g) g.group.traverse(o => { const u = o.material && o.material.uniforms; if (u && u.uMeat && u.uMeat.value) t = u.uMeat.value; }); return t || FLESH.meat(); })(), uArm = val(pic), n1 = x => (Number.isInteger(x) ? x + '.0' : String(x));
  const WOUND = `uniform sampler2D uForm;
vec3 muWound(vec3 p, float sd) { float g = pow(clamp(1.0 - p.x * p.x / ${n1(D.wound[4] ** 2)}, 0.0, 1.0), 0.8), s = clamp((p.z + ${n1(D.wound[3])}) / ${n1(D.wound[3])}, 0.0, 1.2), w = exp(-abs(p.y) / ${n1(D.wound[2])}); return vec3(0.05 * p.x * g * s * w, sd * ${n1(D.wound[0])} * g * pow(s, 1.15) * w, ${n1(D.wound[1])} * g * pow(s, 1.5) * w); }
vec4 muForm(vec2 p) { return texture2D(uForm, vec2((p.x - ${n1(fx0)}) / ${n1(fdx * fnx)} + ${n1(.5 / fnx)}, (p.y - ${n1(fy0)}) / ${n1(fdy * fny)} + ${n1(.5 / fny)})); }
`;
  // uPull: how far the wound is open, how long and how thick the muscle is with its pull, how large the smallest things are now (mm); uSkin: how far the whole bundle has gone back under its fibres (mm)
  const PULLED = '{ vec3 d9 = p - uFall; float a9 = dot(d9, uAxis); p = uFall + (d9 - uAxis * a9) * uPull.z + uAxis * (a9 * uPull.y); }';
  const make = (name, scale, sink) => {
    const G = file.geo(name), m = FX.solid(set, { geo: G, uv: true, rough: .38, coat: .70, wrap: .16, thin: .5, uniforms: { uFall, uAxis, uPull, uPress, uSkin, uTile, uMeat, uFur: val(FLESH.fur()), uForm, uOwn: val(new THREE.Vector2(scale, sink ? 1 : 0)) }, head: `#ifdef attribute
attribute vec4 aKind;
${WOUND}#endif
${FLESH.LOW}uniform vec3 uFall, uAxis; uniform vec4 uPull; uniform vec2 uOwn; uniform float uSkin; varying vec4 vKn; varying vec3 vRest; flat varying vec3 vAx;
`, fhead: 'uniform sampler2D uTile, uMeat, uFur;\n' + FLESH.FUR + MU.SKIN, move: `vKn = aKind; p.x += muForm(p.xy).w; vec4 fm = muForm(p.xy); if (aKind.x < 6.5) p.z -= (0.7 * smoothstep(1.5, 7.0, abs(p.y)) + 7.0 * smoothstep(8.0, 16.0, abs(p.y))) * (1.0 - step(128.0, aKind.y)) + 3.5 * smoothstep(17.0, 19.5, abs(p.x));     // (what still lies under the skin sinks away from it, so that nothing comes through; not the fibres that stand out)
 p += muWound(p, mod(aKind.y, 2.0) > 0.5 ? 1.0 : -1.0) * uPull.x; vRest = p; p -= n * uSkin * uOwn.y; p.z += fm.x - 0.9 * (1.0 - uPull.x); n = normalize(n - vec3(fm.yz * n.z, 0.0)); ${PULLED}`,
      last: 'vAx = normalize(A[0] * uAxis.x + A[1] * uAxis.y + A[2] * uAxis.z); ' + FLESH.LOWED,
      body: `
vec3 N = normalize(vN), Ng = m.n - N, T = normalize(cross(vAx, N) + 1e-4), Bn = cross(N, T); float px = length(fwidth(vRest)) * 0.6, kd = vKn.x, cut = vKn.y / 255.0, chance = vKn.z / 255.0; vec2 q = (vUv - 0.5) * uOwn.x;     // (one text for all three, with their own measure of a picture: one graphics program)
 bool face = cut > 0.5;
if (kd < 0.5 || (kd > 7.5 && kd < 8.5)) {
  // a bundle: on its cut the ends of its fibres; along it its fibres under a thin skin
  vec4 t2 = texture2D(uTile, q * 0.043 + chance), t3 = texture2D(uTile, q * 0.31 + chance * 3.0);
  if (face) {
    vec4 t = texture2D(uMeat, q / 1.28 + chance); float fine = 1.0 - smoothstep(0.016, 0.055, px); vec2 e = (t.rg - 0.5) * 2.0;
    m.col = mix(vec3(0.150, 0.010, 0.011), vec3(0.400, 0.044, 0.034), clamp(0.55 * chance + 0.45 * t2.a + 0.30 * t.a - 0.10, 0.0, 1.0)); m.col = mix(m.col, vec3(0.50, 0.200, 0.150), (1.0 - t.b) * 0.42 * fine + 0.10 * (1.0 - fine)); m.n = normalize(N + fine * 0.52 * (T * e.x + Bn * e.y) + 0.55 * (T * (t3.a - 0.5) + Bn * (t3.b - 0.5)) + 0.30 * (T * (t2.a - 0.5) + Bn * (t2.b - 0.5))); m.open *= mix(1.0, 0.55 + 0.45 * t.b, fine); m.rough = 0.34 + 0.20 * t3.a;
  } else {
    vec4 g = texture2D(uTile, vec2(q.y * 0.011 + chance, q.x * 0.105)), g2 = texture2D(uTile, vec2(q.y * 0.030, q.x * 0.37 + chance)); float film = smoothstep(0.38, 0.66, t2.a + 0.25 * (g.b - 0.5)) * smoothstep(0.6, 5.0, -q.y * sign(1.0));
    m.col = mix(vec3(0.170, 0.012, 0.013), vec3(0.380, 0.046, 0.036), 0.25 * chance + 0.75 * smoothstep(0.25, 0.75, g.b)); m.col = mix(m.col, vec3(0.560, 0.330, 0.285), film * (0.22 + 0.38 * smoothstep(0.45, 0.75, g2.b))); float calm = 1.0 - 0.75 * smoothstep(0.012, 0.070, px); m.n = normalize(N + T * ((g.b - 0.5) * 0.9 * calm + (g2.b - 0.5) * 0.7 * calm)); m.rough = mix(0.52, 0.30, calm) + 0.12 * film; m.coat *= (0.85 + 0.5 * film) * mix(0.35, 1.0, calm);
  }
} else if (kd < 1.5) {
  // fat: soft, light goes into it
  vec4 t = texture2D(uTile, vRest.xy * 0.16 + chance), t2 = texture2D(uTile, vRest.xz * 2.3 + vRest.yy * 1.7); m.col = mix(vec3(0.560, 0.330, 0.130), vec3(0.780, 0.580, 0.330), 0.5 * chance + 0.5 * t.a); m.col = mix(m.col, vec3(0.50, 0.17, 0.10), 0.30 * smoothstep(0.45, 0.75, t2.r)); m.n = normalize(N + 0.5 * vec3(t.a - 0.5, t2.a - 0.5, t.b - 0.5)); m.thin = max(m.thin, 0.7); m.rough = 0.36;
} else if (kd < 3.5) {
  // the pale tissue between the bundles: a felt of fine strands, wet, stained
  vec2 a1 = vec2(q.x * 0.91 + q.y * 0.42, q.y * 0.91 - q.x * 0.42), a2 = vec2(q.x * 0.64 - q.y * 0.77, q.y * 0.64 + q.x * 0.77); vec4 t = texture2D(uTile, a1 * vec2(0.10, 0.17)), t2 = texture2D(uTile, a2 * vec2(0.21, 0.33) + 0.3), f1 = flFur(uFur, a1 * vec2(0.35, 1.0), px * 1.3), f2 = flFur(uFur, a2 * vec2(1.0, 0.35), px * 1.3); float over = smoothstep(-0.12, 0.12, f1.b - f2.b + 0.5 * (t.b - t2.b)), hi = mix(f2.b, f1.b, over), st = clamp(0.46 + 0.45 * (max(t.b, t2.b) - 0.58) + 1.15 * (hi - 0.5) + 0.40 * (t.a - 0.5), 0.0, 1.0), wide = vKn.w / 255.0;     // (threads that cross, the finest one can see at any width)
  m.col = mix(vec3(0.300, 0.070, 0.055), mix(vec3(0.560, 0.300, 0.235), vec3(0.690, 0.480, 0.370), wide), smoothstep(0.12, 0.80, st)); vec2 g9 = mix((f2.rg - 0.5).yx, f1.rg - 0.5, over); m.n = normalize(N + (T * (g9.x + 0.5 * (t.b - 0.5)) + Bn * (g9.y + 0.5 * (t2.b - 0.5))) * 0.95); m.open *= 0.55 + 0.45 * smoothstep(0.1, 0.6, st); m.rough = 0.44; m.coat *= 0.7;
} else if (kd < 4.5) { vec4 t = texture2D(uTile, q * 0.7 + chance); float w = smoothstep(0.30, 0.62, m.open); m.col = mix(vec3(0.120, 0.006, 0.006), mix(vec3(0.520, 0.170, 0.130), vec3(0.700, 0.400, 0.310), t.a), face ? w : 1.0); m.n = normalize(N + 0.3 * (T * (t.a - 0.5) + Bn * (t.b - 0.5))); m.rough = 0.34;
} else if (kd < 5.5) { vec4 t = texture2D(uTile, q * 0.6 + chance); float w = smoothstep(0.30, 0.62, m.open); m.col = mix(vec3(0.055, 0.004, 0.010), mix(vec3(0.190, 0.060, 0.085), vec3(0.330, 0.140, 0.165), t.a), face ? w : 1.0); m.n = normalize(N + 0.3 * (T * (t.a - 0.5) + Bn * (t.b - 0.5))); m.rough = 0.30;
} else if (kd < 6.5) { vec4 t = texture2D(uMeat, q * 3.1 + chance), g = texture2D(uTile, vec2(q.y * 0.06, q.x * 0.6)); m.col = face ? mix(vec3(0.560, 0.360, 0.220), vec3(0.840, 0.730, 0.540), t.b) : mix(vec3(0.600, 0.440, 0.300), vec3(0.840, 0.730, 0.560), g.b); m.n = normalize(N + (face ? 0.6 * (T * (t.r - 0.5) + Bn * (t.g - 0.5)) : 0.6 * T * (g.b - 0.5))); m.rough = 0.36;
} else if (kd < 7.5) {
  // one fibre: a thread of a hair's half breadth. On its cut the ends of its rods, along it its bands and, under its skin, the nuclei
  vec4 t = texture2D(uTile, vRest.xz * 3.0 + chance), t2 = texture2D(uTile, vRest.xz * 14.0 + chance); vec3 c = mix(vec3(0.250, 0.018, 0.017), vec3(0.440, 0.066, 0.048), chance * 0.6 + 0.4 * t.a);
  if (face) { float r1 = 1.0 - smoothstep(0.0010, 0.0040, px); m.col = c * (0.92 + 0.35 * t2.a) * mix(1.0, 0.72 + 0.55 * t2.r, r1); m.n = normalize(N + (T * (t2.a - 0.5) + Bn * (t2.b - 0.5)) * 0.9); m.rough = 0.40; }
  else {
    muFibre(q, px, chance, 0.0, N, T, vAx, V, m.col, m.n, m.rough);
  }
} else if (kd < 9.5) { vec4 t = texture2D(uTile, q * vec2(0.35, 0.60)), f1 = flFur(uFur, vec2(q.y * 0.8 + q.x * 0.45, q.x), px * 1.2), f2 = flFur(uFur, vec2(q.y * 0.6 - q.x * 0.8, q.x * 0.7) + 0.4, px * 1.2); float hi = max(f1.b, f2.b * 0.96 + 0.3 * (t.b - 0.5)); m.col = mix(vec3(0.360, 0.110, 0.085), vec3(0.700, 0.470, 0.370), smoothstep(0.35, 0.85, hi + 0.3 * (t.a - 0.5))); m.n = normalize(N + T * ((f1.g - 0.5) * 0.7 + (f2.r - 0.5) * 0.4) + Bn * ((f1.r - 0.5) * 0.3 + (f2.g - 0.5) * 0.6)); m.rough = 0.44; m.coat *= 0.6;     // (its sleeve: a felt of threads)
} else { m.col = mix(vec3(0.560, 0.330, 0.260), vec3(0.800, 0.640, 0.500), chance); m.rough = 0.36; }
if (!face && (kd < 0.5 || (kd > 6.5 && kd < 8.5))) { float e9 = smoothstep(0.12, 0.85, dot(N, V)); m.coat *= (kd < 0.5 ? 0.40 : 0.75) * e9 * e9; m.rough = mix(0.98, max(m.rough, kd < 0.5 ? 0.44 : 0.0), e9); }     // (what is seen from its side mirrors no sky: no white edges between fibres or bundles)
if (face && vAx.y * dot(N, vAx) < 0.0) { m.coat *= 0.30; m.rough = max(m.rough, 0.62); m.emi += m.col * vec3(0.30, 0.16, 0.13) * m.open; }     // (the upper half hangs over it and looks down: lit by what the lower one gives back, no sky in it)
m.n = normalize(m.n + Ng); m.coat *= smoothstep(0.12, 0.65, m.open); if (kd > 6.5 && kd < 7.5) m.sun = mix(m.sun, 0.72, 0.88);     // (as in mu_fibre: worked out at the corners of long triangles, at full strength it lay on the fibres in sharp dark patches)
` });
    const e = new THREE.Mesh(G, m); e.frustumCulled = false; L.g.add(e); return e;
  };
  // the muscle's skin: the figure's own flesh, drawn as the shell draws it (sets/shell.js, FIBRES); from near its threads and the film over them; its slit edge pale. It draws back further than the muscle does, and its lip stands up a little
  const skin = ['w', 'm'].map(w => {
    const G = file.geo('skin_' + w), m = FX.solid(set, { geo: G, uv: true, rough: .4, coat: .2, wrap: .35, uniforms: { uFall, uAxis, uPull, uPress, uTile, uForm: val(forms[w === 'm' ? 1 : 0]), uArm }, head: `#ifdef attribute
attribute vec4 aKind;
${WOUND}#endif
${FLESH.LOW}uniform vec3 uFall, uAxis; uniform vec4 uPull; varying vec2 vKn; varying vec3 vRest;
`, fhead: 'uniform sampler2D uTile, uArm;\n', move: `{ float sd = mod(aKind.y, 2.0) > 0.5 ? 1.0 : -1.0, g = pow(clamp(1.0 - p.x * p.x / ${n1(D.wound[4] ** 2)}, 0.0, 1.0), 0.8) * uPull.x, ay = abs(p.y), lip = exp(-ay / 1.6); vec4 fm = muForm(p.xy); vRest = p; vKn = vec2(aKind.y / 255.0, g * exp(-ay / 5.0));
p += muWound(p, sd) * uPull.x; p.y += sd * aKind.w / 25.5 * g * exp(-ay / 9.0); p.z += 0.9 * g * lip + fm.x; n = normalize(n + vec3(0.0, sd * 0.56 * g * lip, 0.0)); }
${PULLED}`, last: FLESH.LOWED,
      body: `
{ vec4 a = texture2D(uArm, vec2(vUv.x * 5.0, vUv.y * 0.9)), b = texture2D(uArm, vec2(vUv.x * 13.0 + 0.3, vUv.y * 2.1)); float red = smoothstep(0.42, 0.75, 1.0 - m.col.g / max(m.col.r, 1e-3)), f = 0.6 * a.b + 0.4 * b.b;
  m.col *= mix(1.0, 0.72 + 0.5 * f, red); m.col = mix(m.col, vec3(0.58, 0.36, 0.30), 0.28 * red * (1.0 - smoothstep(0.02, 0.22, a.b))); m.rough += 0.12 * (0.5 - f);
  float px = length(fwidth(vRest)) * 0.6, near9 = 1.0 - smoothstep(0.050, 0.200, px); vec2 q = vRest.xy; vec3 N9 = normalize(vN);
  if (near9 > 0.0) {
    vec4 g = texture2D(uTile, vec2(q.y * 0.011, q.x * 0.105)), g2 = texture2D(uTile, vec2(q.y * 0.030, q.x * 0.37)), t = texture2D(uTile, q * 0.13), t2 = texture2D(uTile, q.yx * 0.47 + 0.3), g0 = texture2D(uTile, vec2(q.y * 0.0045 + 0.2, q.x * 0.046)); float film = smoothstep(0.30, 0.70, t.a + 0.3 * (g2.b - 0.5));
    vec3 c = mix(vec3(0.200, 0.016, 0.016), vec3(0.400, 0.052, 0.042), smoothstep(0.25, 0.75, 0.6 * g.b + 0.4 * g2.b)) * (0.74 + 0.52 * g0.b); c = mix(c, vec3(0.500, 0.240, 0.200), film * (0.10 + 0.26 * smoothstep(0.35, 0.70, t2.r)) + 0.34 * smoothstep(0.40, 0.26, g.b) + 0.20 * smoothstep(0.42, 0.28, g0.b));     // (its bundles show through as ridges, with a pale line between two)
     m.col = mix(m.col, c, 0.85 * near9 * mix(0.4, 1.0, red));
    m.n = normalize(m.n + near9 * vec3((g0.b - 0.5) * 0.9 + (g.b - 0.5) * 1.1 + (g2.b - 0.5) * 0.6, (t2.g - 0.5) * 0.35, 0.0)); m.coat = mix(m.coat, 0.42, near9); m.rough = mix(m.rough, 0.38, near9);
  }
  { float e9 = smoothstep(0.12, 0.85, dot(N9, V)), k9 = max(near9, uPull.x); m.coat *= mix(1.0, e9 * e9, k9); m.rough = mix(m.rough, 0.98, k9 * (1.0 - e9)); }     // (seen from its side it mirrors no sky)
  float edge = smoothstep(0.55, 0.95, vKn.y); m.col = mix(m.col, vec3(0.600, 0.360, 0.300), 0.55 * edge); if (vKn.x > 0.5) { m.col = vec3(0.620, 0.400, 0.330) * (0.75 + 0.5 * texture2D(uTile, q * 0.9).a); m.rough = 0.40; }
}
` });
    const e = new THREE.Mesh(G, m); e.frustumCulled = false; e.renderOrder = -1; L.g.add(e); return e;
  });
  const cut = make('cut', 192, false), whole = make('whole', 192, true), fib = make('fibres', 8, false);
  set.update = (S, t) => {
    if (!L.put(S)) return; set.mood = FLESH.air(MU.mood); const lw = L.lw, b = MU.beat(t, lw), out = sm((-1.42 - lw) / .55), net = sm((-1.4 - lw) / .4), far = sm((lw + 1.9) / .4), who = S.who === 'm' ? 1 : 0; uForm.value = forms[who]; { const G = cut.geometry, U = D.upto; if (!G.all) G.all = G.index.count; let k = 0; while (k < U.length && U[k][0] < 9e3 * L.w) k++; G.setDrawRange(0, k < U.length ? 3 * U[k][1] : G.all); } skin.forEach((m, i) => { m.visible = i === who && lw > -2.8; }); cut.visible = lw < -1.35; uPull.value.set(out, b[0], b[1], L.w * 1e3);
    uSkin.value = .10 * sm((-2.15 - lw) / .30); whole.visible = lw < -1.35 && lw > -2.46; fib.visible = lw < -2.0; uPress.value.set(net, 1, 4.2 + 1.8 * (1 - net), 7.5 + 1.3 * (1 - net)); fx.gain(1.30 - .38 * far, 1.10 - .26 * far, .7 - .1 * far).fog(4.2, .30 * sm((-2.6 - lw) / .7));
  };
  return set;
};
SETS.mu_cut.world = { unit: 1e-3, at: [0, 0, 0], q: [0, 0, 0, 1], lw: [-.86, -1.0, -3.5, -3.65] };
SETS.mu_cut.prep = ms => FLESH.file('mu_cut').prep() && !!FLESH.tile(ms || 8) && !!FLESH.meat(ms || 8) && !!FLESH.fur(ms || 8);
