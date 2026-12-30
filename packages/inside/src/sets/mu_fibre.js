// A few fibres of the arm's muscle, close up (lw -3.3 to -5.3): each some fifty thousandths of a millimetre thick, its bands coming through its skin, its nuclei flat under it, capillaries in the furrows between them, a felt of
// fine strands over all; into the foremost a window is torn, and in it lies its inside (mu_cell.js). One mesh (models/mu_cut.py, the same fibres as in the cut). Its frame: thousandths of a millimetre from the fall's end on
// the fibre's skin, x along the fibre, z out of it. (Every number: notes/mu_fibre.md)
FLESH.FINE = x => Math.max(8, .5 * Math.abs(x));     // (how long an edge of the fibre with the window may be, by how far along it from the fall it lies)
SETS.mu_fibre = function (K) {
  const { THREE } = K, set = K.newSet('mu_fibre'), fx = FX.of(set), L = TRIP.level(set, SETS.mu_fibre.world), file = FLESH.file('mu_fibre'), val = v => ({ value: v }), sm = FLESH.smooth;
  set.mood = MU.mood; fx.uDeep.value = 1;     // (what runs out of the picture goes into the dark as it is, whole: a skin that thins out was drawn as a sieve of dots)
  const uPull = val(new THREE.Vector4(1, 1, 0, 0)), uPress = val(new THREE.Vector4(1, 0, 4.0, 7.0)), uDusk = val(new THREE.Vector2(6.0, 10.0)), uOpen = val(1), uFar = val(0);
  // (two meshes: the fibre with the window, whose torn edge is cut in the pixel, and all else, of which no pixel is left out: so what it hides costs nothing)
  const make = (name, hero) => { const G = hero ? FLESH.finer(file.geo(name), FLESH.FINE) : file.geo(name), m = FX.solid(set, { geo: G, uv: true, soft: hero || undefined, flat: hero ? undefined : true, rough: .38, coat: .60, wrap: .16, thin: .5, uniforms: { uPull, uPress, uOpen, uFar, uDusk, uTile: val(FLESH.tile()) }, head: `#ifdef attribute
attribute vec4 aKind;
#endif
${FLESH.LOW}uniform vec4 uPull; varying vec4 vKn; varying vec3 vRest; varying float vPx, vFar; flat varying vec3 vAx;
`, fhead: 'uniform sampler2D uTile; uniform float uOpen, uFar; uniform vec2 uDusk;\n' + HT.TEAR.replace('0.110', '0.050') + MU.SKIN, move: 'vKn = aKind; vRest = p; p *= vec3(uPull.x, uPull.y, uPull.y);', last: 'vAx = normalize(A[0]); vPx = length(eye - vP) / (uPx * projectionMatrix[1][1] * length(A[0])); vFar = length(vP - eye); ' + FLESH.LOWED,
    body: `
vec3 N = normalize(vN), Ng = m.n - N, T = normalize(cross(vAx, N) + 1e-4); float nV = dot(N, V), px = vPx * 0.0006 * sqrt(1.0 + 1.0 / max(nV * nV, 0.06)), kd = vKn.x, chance = vKn.z / 255.0, more = vKn.w / 255.0; vec2 q = vec2(vUv.x * 2.4, vUv.y * 3.2 - 1.85);
if (kd > 6.5 && kd < 8.5) {
  ${hero ? `{ float e9 = htTear(vRest.xy + vec2(${HT.fall[0].toFixed(3)}, ${HT.fall[1].toFixed(3)}), vec4(-21.0, -2.6, 27.0 * (0.30 + 0.70 * uOpen), 0.01 + 10.99 * uOpen)); if (vRest.z > -8.0 && uOpen > 0.004) { fxCov *= clamp(e9 / max(fwidth(e9), 1e-4) + 0.5, 0.0, 1.0); m.open *= 0.75 + 0.25 * smoothstep(0.0, 1.5, e9); } }` : ''}
  if (vKn.y > 127.0) { vec4 t = texture2D(uTile, vRest.yz * 0.012 + chance), t2 = texture2D(uTile, vRest.yz * 0.09 + chance), t3 = texture2D(uTile, vRest.yz * 0.31); m.col = mix(vec3(0.230, 0.017, 0.016), vec3(0.440, 0.070, 0.052), 0.5 * chance + 0.5 * t.a) * (0.75 + 0.35 * t2.a + 0.35 * t3.r); m.n = normalize(N + 0.8 * vec3(0.0, t3.a - 0.5, t3.b - 0.5) + 0.6 * vec3(0.0, t2.a - 0.5, t2.b - 0.5)); m.rough = 0.42; }
  else { float k9 = 1.0 - smoothstep(0.00006, 0.00030, px); muFibre(q, px, chance, k9, N, T, vAx, V, m.col, m.n, m.rough); m.thin = max(m.thin, 0.4); if (k9 > 0.0) { vec4 a = texture2D(uTile, vRest.xy * 0.043), a2 = texture2D(uTile, vRest.xy * 0.19); m.n = normalize(m.n + k9 * vec3((a.a - 0.5) * 0.16 + (a2.a - 0.5) * 0.10, (a.b - 0.5) * 0.16 + (a2.b - 0.5) * 0.10, 0.0)); m.col *= mix(1.0, 0.90 + 0.14 * a.a + 0.08 * a2.r, k9); } }     // (from very near: taut, smooth, wet, hardly uneven)
} else if (kd < 4.5) {
  // a capillary: a thin, pale wall, and in it red cells in single file, pressed to caps, with gaps; here and there one of the wall's own nuclei
  float s9 = q.y * 116.0 + chance * 7.0 - uPull.w, i9 = floor(s9), h9 = fract(i9 * 0.618 + 0.3), aa = fwidth(s9), c9 = dot(N, V), lat = sqrt(max(1.0 - c9 * c9, 0.0)), u9 = (s9 - i9 - 0.5) * 2.0 + 0.55 * lat * lat, w9 = 0.80 + 0.26 * fract(i9 * 0.41), R9 = h9 < 0.10 ? 9.0 : u9 * u9 / (w9 * w9) + lat * lat * 1.45, on9 = 1.0 - smoothstep(0.78 - 2.0 * aa, 1.0 + 2.0 * aa, R9); vec4 t2 = texture2D(uTile, vRest.xy * 0.17);
  m.col = mix(vec3(0.310, 0.062, 0.050), vec3(0.420, 0.150, 0.115), smoothstep(0.45, 1.0, lat)) * (0.85 + 0.3 * t2.a); m.col = mix(m.col, mix(vec3(0.300, 0.020, 0.018), vec3(0.190, 0.010, 0.010), smoothstep(0.35, 0.95, R9)), on9 * 0.86); m.col = mix(m.col, vec3(0.170, 0.060, 0.130), 0.70 * smoothstep(0.35, 0.8, more)); m.n = normalize(N + 0.15 * vec3(t2.a - 0.5, t2.b - 0.5, 0.0) + vAx * (0.45 * u9 * on9)); m.rough = 0.30;
} else { vec4 t2 = texture2D(uTile, vec2(q.y * 9.0 + chance, vRest.z * 0.5 + vRest.y * 0.3)); m.col = mix(vec3(0.440, 0.230, 0.180), vec3(0.660, 0.470, 0.370), 0.6 * chance + 0.4 * t2.b); m.n = normalize(N + 0.6 * T * (t2.b - 0.5)); m.rough = 0.50; m.coat *= 0.5; }
if (kd > 6.5 && kd < 8.5) { float e9 = smoothstep(0.25, 0.95, dot(N, V)); m.coat *= 0.42 * e9 * e9; m.rough = mix(0.98, max(m.rough, 0.46), e9); }     // (as in the cut: no white edges)
if (kd < 4.5) { float e9 = smoothstep(0.15, 0.70, nV); m.coat *= 0.7 * e9; m.rough = mix(0.9, m.rough, e9); }     // (nor round a vessel)
m.n = normalize(m.n + Ng); if (kd > 6.5) m.sun = mix(m.sun, 0.72, 0.88);${hero ? ' if (kd > 6.5) m.open = mix(m.open, 0.84, 0.70);' : ''}     // (the shadow is worked out at the corners, and a fibre's triangles are long: at full strength it lay on them in sharp dark patches)
m.coat *= smoothstep(0.12, 0.65, m.open); m.col *= mix(1.0, ${hero ? '1.30' : 'kd > 6.5 ? 0.62 : 0.86'}, uPull.z);${hero ? '' : ' if (kd > 6.5) m.col = mix(m.col, vec3(0.040, 0.026, 0.040), 0.25 * uPull.z);'}     // (the one we go into has the light)
{ float d9 = smoothstep(uDusk.x, uDusk.y, vFar) * 0.86, k9 = ${name === 'fibres' ? 'max(d9, uFar)' : 'd9'}; if (k9 > 0.0) { m.col *= 1.0 - k9; m.coat *= 1.0 - k9; m.sun *= 1.0 - k9; m.emi = mix(m.emi, vBk * ${name === 'fibres' ? 'mix(vec3(0.80, 0.40, 0.40), vec3(1.0), smoothstep(0.6, 1.0, uFar))' : 'vec3(0.80, 0.40, 0.40)'}, k9); } }     // (what lies far off goes into the dusk, smoothly, pixel by pixel and whole: worked out at the corners it stood there in dark peaks)
` }), e = new THREE.Mesh(G, m); e.frustumCulled = false; if (hero) e.renderOrder = -1; L.g.add(e); return e; };
  make('hero', true); const rest = make('fibres', false), mate = make('mate', false);
  set.update = (S, t) => { if (!L.put(S)) return; if (S.aside) { L.g.visible = false; return; }     // (on the way to the nerve's end sets/mu_gap.js draws this fibre, cut open)
    set.mood = FLESH.air(MU.mood); const b = MU.beat(t, L.lw); uOpen.value = MU.open(L.lw); uFar.value = sm((-4.55 - L.lw) / .33); rest.visible = uFar.value < 1; mate.visible = L.lw > -5.33; uPull.value.set(b[0], b[1], sm((-2.5 - L.lw) / .6), t * .7); fx.gain(1.30, 1.10, .7).fog(4.2, .06); };
  return set;
};
SETS.mu_fibre.world = { unit: 1e-6, at: MU.fall.map(x => x * 1e-3), q: MU.q, lw: [-2.92, -3.04, -5.2, -5.35] };
SETS.mu_fibre.prep = ms => FLESH.file('mu_fibre').prep() && !!FLESH.finer(FLESH.file('mu_fibre').geo('hero'), FLESH.FINE, ms || 8) && !!FLESH.tile(ms || 8) && !!FLESH.fur(ms || 8);
