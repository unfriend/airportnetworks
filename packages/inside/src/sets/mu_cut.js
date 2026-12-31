// The cut through the biceps (lw -1.1 to -3.6). One clean cut goes right across the round muscle of mu_arm.js, and its upper half is lifted away: on the lower face lie bundles and bundles of bundles between the pale walls that hold them
// together, vessels, nerve twigs and a little soft fat, wet under the lamp; one bundle stands out of it, its sleeve let down, and before its flank one fibre is drawn forward, on which the fall ends, one among some nine hundred.
// Meshes (models/mu_cut.py): the cut; that bundle whole as one sees it from afar, and its fibres, which come out of it as one comes nearer. All are written with the cut shut; muWound opens it. Its frame: the branch's own, millimetres.
// (Every number: notes/mu_cut.md)
SETS.mu_cut = function (K) {
  const { THREE } = K, set = K.newSet('mu_cut'), fx = FX.of(set), L = TRIP.level(set, SETS.mu_cut.world), file = FLESH.file('mu_cut'), val = v => ({ value: v }), sm = FLESH.smooth;
  set.mood = MU.mood;
  const uFall = val(new THREE.Vector3(...MU.fall)), uAxis = val(new THREE.Vector3(...MU.axis)), uPull = val(new THREE.Vector4(0, 1, 1, 0)), uPress = val(new THREE.Vector4(1, 1, 4.2, 7.5)), uSkin = val(0), uDim = val(0), uTile = val(FLESH.tile()), uMeat = val(FLESH.meat()), D = file.meta;
  const n1 = x => (Number.isInteger(x) ? x + '.0' : String(x)), [LIFT, FREE, BULGE, SWELL, AX, AZ, EDGE, ROUND, SINK] = D.open;
  const WOUND = `vec3 muWound(vec3 p, float sd, float k) { float q = p.x * p.x / ${n1(AX * AX)} + (p.z + ${n1(AZ)}) * (p.z + ${n1(AZ)}) / ${n1(AZ * AZ)}, e = clamp(1.0 - q, 0.0, 1.0), s = clamp((sqrt(q) - ${n1(1 - ROUND)}) / ${n1(ROUND)}, 0.0, 1.0); return vec3(0.0, k * (-sd * ${n1(BULGE)} * e * exp(-abs(p.y) / ${n1(SWELL)}) + sd * ${n1(EDGE)} * (1.0 - sqrt(1.0 - s * s)) * exp(-abs(p.y) / ${n1(SINK)}) + max(sd, 0.0) * ${n1(LIFT)} * (1.0 - smoothstep(0.0, ${n1(FREE)}, p.y))), 0.0); }
`;
  // uPull: how far the wound is open, how long and how thick the muscle is with its pull, how large the smallest things are now (mm); uSkin: how far the whole bundle has gone back under its fibres (mm)
  const PULLED = '{ vec3 d9 = p - uFall; float a9 = dot(d9, uAxis); p = uFall + (d9 - uAxis * a9) * uPull.z + uAxis * (a9 * uPull.y); }';
  const make = (name, scale, sink) => {
    const G = file.geo(name), m = FX.solid(set, { geo: G, uv: true, rough: .38, coat: .70, wrap: .16, thin: .5, uniforms: { uFall, uAxis, uPull, uPress, uSkin, uTile, uMeat, uFur: val(FLESH.fur()), uDim, uOwn: val(new THREE.Vector2(scale, sink ? 1 : 0)) }, head: `#ifdef attribute
attribute vec4 aKind;
${WOUND}#endif
${FLESH.LOW}uniform vec3 uFall, uAxis; uniform vec4 uPull; uniform vec2 uOwn; uniform float uSkin, uDim; varying vec4 vKn; varying vec3 vRest; flat varying vec3 vAx;
`, fhead: 'uniform sampler2D uTile, uMeat, uFur;\n' + FLESH.FUR + MU.SKIN, move: `vKn = aKind; p += muWound(p, mod(aKind.y, 2.0) > 0.5 ? 1.0 : -1.0, uPull.x); vRest = p; p -= n * (uSkin * uOwn.y + (uOwn.x < 9.0 ? 0.0045 * uDim : 0.0)); ${PULLED}`,
      last: 'vAx = normalize(A[0] * uAxis.x + A[1] * uAxis.y + A[2] * uAxis.z); ' + FLESH.LOWED,
      body: `
vec3 N = normalize(vN), Ng = m.n - N, T = normalize(cross(vAx, N) + 1e-4), Bn = cross(N, T); float px = length(fwidth(vRest)) * 0.6, kd = vKn.x, cut = vKn.y / 255.0, chance = vKn.z / 255.0; vec2 q = (vUv - 0.5) * uOwn.x;     // (one text for all three, with their own measure of a picture: one graphics program)
 bool face = cut > 0.5;
if (kd < 0.5 || (kd > 7.5 && kd < 8.5)) {
  // a bundle: on its cut the ends of its fibres; along it its fibres under a thin skin
  vec4 t2 = texture2D(uTile, q * 0.043 + chance), t3 = texture2D(uTile, q * 0.31 + chance * 3.0);
  if (face) {
    vec4 t = texture2D(uMeat, q / 1.28 + chance); float fine = 1.0 - smoothstep(0.016, 0.055, px), near8 = 1.0 - smoothstep(0.0018, 0.0070, px), dots = near8 > 0.0 ? texture2D(uTile, q * 11.0 + chance).a - 0.5 : 0.0; vec2 e = (t.rg - 0.5) * 2.0;
    m.col = mix(vec3(0.150, 0.010, 0.011), vec3(0.400, 0.044, 0.034), clamp(0.36 * chance + 0.34 * t2.a + 0.10 + 0.62 * fine * (t.a - 0.5) + 0.7 * near8 * dots, 0.0, 1.0)); m.col = mix(m.col, vec3(0.440, 0.175, 0.135), (1.0 - t.b) * mix(0.34, 0.20, near8) * fine + 0.09 * (1.0 - fine)); m.n = normalize(N + (fine * 0.15) * (T * e.x + Bn * e.y) + near8 * dots * 0.5 * T + 0.55 * (T * (t3.a - 0.5) + Bn * (t3.b - 0.5)) + 0.30 * (T * (t2.a - 0.5) + Bn * (t2.b - 0.5))); m.open *= mix(1.0, 0.74 + 0.26 * t.b, fine); m.rough = 0.50 + 0.20 * t3.a; { float e8 = smoothstep(0.20, 0.90, dot(N, V)); m.coat *= 0.12 + 0.36 * e8; }     // (the ends of its fibres: some darker, some paler, in thin walls; from near, each finely dotted with the ends of its rods)
  } else {
    vec4 g = texture2D(uTile, vec2(q.y * 0.011 + chance, q.x * 0.105)), g2 = texture2D(uTile, vec2(q.y * 0.030, q.x * 0.37 + chance)); float film = smoothstep(0.38, 0.66, t2.a + 0.25 * (g.b - 0.5)) * smoothstep(0.6, 5.0, -q.y * sign(1.0));
    m.col = mix(vec3(0.170, 0.012, 0.013), vec3(0.380, 0.046, 0.036), 0.25 * chance + 0.75 * smoothstep(0.25, 0.75, g.b)); m.col = mix(m.col, vec3(0.560, 0.330, 0.285), film * (0.22 + 0.38 * smoothstep(0.45, 0.75, g2.b))); float calm = 1.0 - 0.75 * smoothstep(0.012, 0.070, px); m.n = normalize(N + T * ((g.b - 0.5) * 0.9 * calm + (g2.b - 0.5) * 0.7 * calm)); m.rough = mix(0.52, 0.30, calm) + 0.12 * film; m.coat *= (0.85 + 0.5 * film) * mix(0.35, 1.0, calm);
  }
} else if (kd < 1.5) {
  // fat: soft, light goes into it
  vec4 t = texture2D(uTile, vRest.xy * 0.16 + chance), t2 = texture2D(uTile, vRest.xz * 2.3 + vRest.yy * 1.7); m.col = mix(vec3(0.600, 0.410, 0.210), vec3(0.790, 0.640, 0.420), 0.5 * chance + 0.5 * t.a); m.col = mix(m.col, vec3(0.50, 0.17, 0.10), 0.30 * smoothstep(0.45, 0.75, t2.r)); m.n = normalize(N + 0.5 * vec3(t.a - 0.5, t2.a - 0.5, t.b - 0.5)); m.thin = max(m.thin, 0.7); m.rough = 0.36;
} else if (kd < 3.5) {
  // the pale tissue between the bundles: a felt of fine strands, wet, stained
  vec2 a1 = vec2(q.x * 0.91 + q.y * 0.42, q.y * 0.91 - q.x * 0.42), a2 = vec2(q.x * 0.64 - q.y * 0.77, q.y * 0.64 + q.x * 0.77); vec4 t = texture2D(uTile, a1 * vec2(0.10, 0.17)), t2 = texture2D(uTile, a2 * vec2(0.21, 0.33) + 0.3), f1 = flFur(uFur, a1 * vec2(0.35, 1.0), px * 1.3), f2 = flFur(uFur, a2 * vec2(1.0, 0.35), px * 1.3); float over = smoothstep(-0.12, 0.12, f1.b - f2.b + 0.5 * (t.b - t2.b)), hi = mix(f2.b, f1.b, over), st = clamp(0.46 + 0.45 * (max(t.b, t2.b) - 0.58) + (face ? 1.15 : 0.40) * (hi - 0.5) + 0.40 * (t.a - 0.5), 0.0, 1.0), wide = vKn.w / 255.0;     // (threads that cross, the finest one can see at any width)
  m.col = mix(vec3(0.300, 0.070, 0.055), mix(vec3(0.560, 0.300, 0.240), vec3(0.740, 0.560, 0.450), wide), smoothstep(0.12, 0.80, st)); vec2 g9 = mix((f2.rg - 0.5).yx, f1.rg - 0.5, over); m.n = normalize(N + (T * (g9.x + 0.5 * (t.b - 0.5)) + Bn * (g9.y + 0.5 * (t2.b - 0.5))) * (face ? 0.95 : 0.34)); m.open *= 0.55 + 0.45 * smoothstep(0.1, 0.6, st); m.rough = face ? 0.44 : 0.72; m.coat *= face ? 0.7 : 0.12; if (abs(wide - 0.5) < 0.2) { m.col = mix(vec3(0.330, 0.050, 0.042), vec3(0.560, 0.260, 0.205), smoothstep(0.30, 0.85, st)); m.coat *= 0.15; m.rough = 0.62; }     // (the thin sheath at the rim: the flesh shines through it)
} else if (kd < 5.5) {
  // a vessel, cut across: its wall, and the wet dark in it (vKn.w: 255 there); an artery's thick and pale, a vein's thin and bluish
  bool art = kd < 4.5; vec4 t = texture2D(uTile, q * 0.7 + chance), t2 = texture2D(uTile, q * 3.1 + chance); float in9 = smoothstep(0.25, 0.75, vKn.w / 255.0);
  m.col = art ? mix(vec3(0.560, 0.200, 0.155), vec3(0.760, 0.440, 0.350), 0.5 * t.a + 0.5 * t2.b) : mix(vec3(0.290, 0.120, 0.145), vec3(0.470, 0.255, 0.270), 0.5 * t.a + 0.5 * t2.b); m.col = mix(m.col, art ? vec3(0.150, 0.007, 0.007) : vec3(0.075, 0.006, 0.014), in9); m.n = normalize(N + (0.4 - 0.25 * in9) * (T * (t.a - 0.5) + Bn * (t.b - 0.5))); m.rough = mix(0.40, 0.16, in9);
} else if (kd < 6.5) {
  // a nerve, cut across: cream and honey, each cord in its pale ring and full of the ends of its own fine fibres (vKn.w: how far out in its cord one is; 255: the soft sheath round all of them)
  float w = vKn.w / 255.0, f = min(w / 0.9, 1.0), sh = smoothstep(0.93, 0.97, w), ring = smoothstep(0.80, 0.92, f), fine = 1.0 - smoothstep(0.010, 0.040, px); vec4 t = texture2D(uMeat, q * 1.9 + chance), t2 = texture2D(uTile, q * 0.9 + chance);
  vec3 cord = mix(vec3(0.720, 0.480, 0.170), vec3(0.930, 0.740, 0.390), clamp(0.55 + 0.5 * (t2.a - 0.5) + fine * 0.9 * (t.a - 0.5), 0.0, 1.0)); cord *= mix(1.0, 0.62 + 0.38 * t.b, fine); m.col = mix(cord, vec3(0.900, 0.835, 0.660), ring); m.col = mix(m.col, mix(vec3(0.540, 0.330, 0.200), vec3(0.790, 0.580, 0.390), t2.b), sh);
  m.n = normalize(N + (face ? 0.35 : 0.2) * (T * (t.r - 0.5) + Bn * (t.g - 0.5)) * fine + 0.3 * (T * (t2.a - 0.5) + Bn * (t2.b - 0.5))); m.rough = 0.38; m.coat *= 0.7;
} else if (kd < 7.5) {
  // one fibre: a thread of a hair's half breadth. On its cut the ends of its rods, along it its bands and, under its skin, the nuclei
  vec4 t = texture2D(uTile, vRest.xz * 3.0 + chance), t2 = texture2D(uTile, vRest.xz * 14.0 + chance); vec3 c = mix(vec3(0.250, 0.018, 0.017), vec3(0.440, 0.066, 0.048), chance * 0.6 + 0.4 * t.a);
  if (face) { float r1 = 1.0 - smoothstep(0.0010, 0.0040, px); m.col = c * (0.92 + 0.35 * t2.a) * mix(1.0, 0.72 + 0.55 * t2.r, r1); m.n = normalize(N + (T * (t2.a - 0.5) + Bn * (t2.b - 0.5)) * 0.9); m.rough = 0.40; }
  else {
    muFibre(q, px * 0.8, chance, 0.0, N, T, vAx, V, m.col, m.n, m.rough);
  }
  // (the one drawn forward keeps the light; its neighbours go back into the dusk)
  m.col = mix(m.col, vKn.w > 127.0 ? m.col * 1.30 : mix(m.col * 0.62, vec3(0.040, 0.026, 0.040), 0.25), uDim);     // (word for word as in mu_fibre, which stands on them from lw -2.92 on)
} else if (kd < 9.5) { vec4 t = texture2D(uTile, q * vec2(0.35, 0.60)), f1 = flFur(uFur, vec2(q.y * 0.8 + q.x * 0.45, q.x), px * 1.2), f2 = flFur(uFur, vec2(q.y * 0.6 - q.x * 0.8, q.x * 0.7) + 0.4, px * 1.2); float hi = max(f1.b, f2.b * 0.96 + 0.3 * (t.b - 0.5)); m.col = mix(vec3(0.500, 0.235, 0.180), vec3(0.720, 0.500, 0.400), smoothstep(0.25, 0.85, hi + 0.16 * (t.a - 0.5))); m.n = normalize(N + T * ((f1.g - 0.5) * 0.7 + (f2.r - 0.5) * 0.4) + Bn * ((f1.r - 0.5) * 0.3 + (f2.g - 0.5) * 0.6)); m.rough = 0.44; { float e8 = smoothstep(0.15, 0.85, dot(N, V)); m.coat *= 0.6 * e8 * e8; m.rough = mix(0.95, m.rough, e8); }     // (its sleeve: a felt of threads)
} else { m.col = mix(vec3(0.560, 0.330, 0.260), vec3(0.800, 0.640, 0.500), chance); m.rough = 0.36; }
if (!face && (kd < 0.5 || (kd > 6.5 && kd < 8.5))) { float e9 = smoothstep(0.12, 0.85, dot(N, V)); m.coat *= (kd < 0.5 ? 0.40 : 0.75) * e9 * e9; m.rough = mix(0.98, max(m.rough, kd < 0.5 ? 0.44 : 0.0), e9); }     // (what is seen from its side mirrors no sky: no white edges between fibres or bundles)
if (face && vAx.y * dot(N, vAx) < 0.0) { m.coat *= 0.30; m.rough = max(m.rough, 0.62); m.emi += m.col * vec3(0.30, 0.16, 0.13) * m.open; }     // (the upper half hangs over it and looks down: lit by what the lower one gives back, no sky in it)
m.n = normalize(m.n + Ng); m.coat *= smoothstep(0.12, 0.65, m.open); if (kd > 6.5 && kd < 7.5) m.sun = mix(m.sun, 0.72, 0.88);     // (as in mu_fibre: worked out at the corners of long triangles, at full strength it lay on the fibres in sharp dark patches)
` });
    const e = new THREE.Mesh(G, m); e.frustumCulled = false; L.g.add(e); return e;
  };
  const cut = make('cut', 192, false), whole = make('whole', 192, true), fib = make('fibres', 8, false);
  set.update = (S, t) => {
    if (!L.put(S)) return; set.mood = FLESH.air(MU.mood); const lw = L.lw, b = MU.beat(t, lw), net = sm((-1.4 - lw) / .4), far = sm((lw + 1.9) / .4), go = MU.lift(lw); { const G = cut.geometry, U = D.upto; if (!G.all) G.all = G.index.count; let k = 0; while (k < U.length && U[k][0] < 9e3 * L.w) k++; G.setDrawRange(0, k < U.length ? 3 * U[k][1] : G.all); } { const k = MU.broad(S.who, lw); for (const e of [cut, whole, fib]) e.scale.set(k, 1, k); } cut.visible = go > 0; uPull.value.set(go, b[0], b[1], L.w * 1e3);
    uSkin.value = .10 * sm((-2.15 - lw) / .30); whole.visible = go > 0 && lw > -2.46; fib.visible = lw < -2.0; uDim.value = sm((-2.5 - lw) / .6); uPress.value.set(net, 1, 4.2 + 1.8 * (1 - net), 7.5 + 1.3 * (1 - net)); fx.gain(1.30 - .38 * far, 1.10 - .26 * far, .7 - .1 * far).fog(4.2, .30 * sm((-2.6 - lw) / .7));
  };
  return set;
};
SETS.mu_cut.world = { unit: 1e-3, at: [0, 0, 0], q: [0, 0, 0, 1], lw: [-1.0, -1.02, -3.5, -3.65] };
SETS.mu_cut.prep = ms => FLESH.file('mu_cut').prep() && !!FLESH.tile(ms || 8) && !!FLESH.meat(ms || 8) && !!FLESH.fur(ms || 8);
