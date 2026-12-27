// A few fibres of the arm's muscle, close up (lw -3.3 to -5.3): each some fifty thousandths of a millimetre thick, its bands coming through its skin, its nuclei flat under it, capillaries in the furrows between them, a felt of
// fine strands over all; into the foremost a window is torn, and in it lies its inside (mu_cell.js). One mesh (models/mu_cut.py, the same fibres as in the cut). Its frame: thousandths of a millimetre from the fall's end on
// the fibre's skin, x along the fibre, z out of it. (Every number: notes/mu_fibre.md)
SETS.mu_fibre = function (K) {
  const { THREE } = K, set = K.newSet('mu_fibre'), fx = FX.of(set), L = TRIP.level(set, SETS.mu_fibre.world), file = FLESH.file('mu_fibre'), val = v => ({ value: v }), sm = FLESH.smooth;
  set.mood = MU.mood; const uPull = val(new THREE.Vector4(1, 1, 0, 0)), uPress = val(new THREE.Vector4(1, 1, 4.0, 7.0));
  // (two meshes: the fibre with the window, whose torn edge is cut in the pixel, and all else, of which no pixel is left out: so what it hides costs nothing)
  const make = (name, hero) => { const G = file.geo(name), m = FX.solid(set, { geo: G, uv: true, soft: hero || undefined, rough: .38, coat: .60, wrap: .16, thin: .5, uniforms: { uPull, uPress, uTile: val(FLESH.tile()) }, head: `#ifdef attribute
attribute vec4 aKind;
#endif
${FLESH.LOW}uniform vec4 uPull; varying vec4 vKn; varying vec3 vRest; flat varying vec3 vAx;
`, fhead: 'uniform sampler2D uTile;\n' + HT.TEAR.replace('0.110', '0.050') + MU.SKIN, move: 'vKn = aKind; vRest = p; p *= vec3(uPull.x, uPull.y, uPull.y);', last: 'vAx = normalize(A[0]); ' + FLESH.LOWED,
    body: `
vec3 N = normalize(vN), Ng = m.n - N, T = normalize(cross(vAx, N) + 1e-4); float px = length(fwidth(vRest)) * 0.0006, kd = vKn.x, chance = vKn.z / 255.0, more = vKn.w / 255.0; vec2 q = vec2(vUv.x * 2.4, vUv.y * 2.4 - 1.3);
if (kd > 6.5 && kd < 8.5) {
  ${hero ? `{ float e9 = htTear(vRest.xy + vec2(${HT.fall[0].toFixed(3)}, ${HT.fall[1].toFixed(3)}), vec4(-21.0, -2.6, 19.0, 6.6)); if (vRest.z > -8.0) { fxCov *= clamp(e9 / max(fwidth(e9), 1e-4) + 0.5, 0.0, 1.0); m.open *= 0.75 + 0.25 * smoothstep(0.0, 1.5, e9); } }` : ''}
  if (vKn.y > 127.0) { vec4 t = texture2D(uTile, vRest.yz * 0.012 + chance), t2 = texture2D(uTile, vRest.yz * 0.09 + chance), t3 = texture2D(uTile, vRest.yz * 0.31); m.col = mix(vec3(0.230, 0.017, 0.016), vec3(0.440, 0.070, 0.052), 0.5 * chance + 0.5 * t.a) * (0.75 + 0.35 * t2.a + 0.35 * t3.r); m.n = normalize(N + 0.8 * vec3(0.0, t3.a - 0.5, t3.b - 0.5) + 0.6 * vec3(0.0, t2.a - 0.5, t2.b - 0.5)); m.rough = 0.42; }
  else { muFibre(q, px, chance, more, N, T, vAx, m.col, m.n, m.rough); m.thin = max(m.thin, 0.4); }
} else if (kd < 4.5) {
  // a capillary: a thin, pale wall, and in it red cells in single file, pressed to caps, with gaps; here and there one of the wall's own nuclei
  float s9 = q.y * 116.0 + chance * 7.0 - uPull.w, i9 = floor(s9), h9 = fract(i9 * 0.618 + 0.3), aa = fwidth(s9), c9 = dot(N, V), lat = sqrt(max(1.0 - c9 * c9, 0.0)), u9 = (s9 - i9 - 0.5) * 2.0 + 0.55 * lat * lat, w9 = 0.62 + 0.24 * fract(i9 * 0.41), R9 = h9 < 0.16 ? 9.0 : u9 * u9 / (w9 * w9) + lat * lat * 1.45, on9 = 1.0 - smoothstep(0.78 - 2.0 * aa, 1.0 + 2.0 * aa, R9); vec4 t2 = texture2D(uTile, vRest.xy * 0.17);
  m.col = mix(vec3(0.330, 0.130, 0.100), vec3(0.500, 0.260, 0.205), smoothstep(0.60, 1.0, lat)) * (0.8 + 0.4 * t2.a); m.col = mix(m.col, vec3(0.360, 0.018, 0.017) * (0.62 + 0.45 * min(R9, 1.0)), on9 * 0.94); m.col = mix(m.col, vec3(0.260, 0.120, 0.200), 0.75 * smoothstep(0.35, 0.8, more)); m.n = normalize(N + 0.25 * vec3(t2.a - 0.5, t2.b - 0.5, 0.0) + vAx * (0.22 * u9 * on9)); m.rough = 0.30;
} else { m.col = mix(vec3(0.500, 0.290, 0.235), vec3(0.760, 0.600, 0.480), chance); m.n = normalize(N + 0.3 * vAx * sin(dot(vRest, vAx) * 3.0)); m.rough = 0.45; m.coat *= 0.6; }
m.n = normalize(m.n + Ng); m.coat *= smoothstep(0.12, 0.65, m.open);
` }), e = new THREE.Mesh(G, m); e.frustumCulled = false; if (hero) e.renderOrder = -1; L.g.add(e); };
  make('hero', true); make('fibres', false);
  set.update = (S, t) => { if (!L.put(S)) return; const b = MU.beat(t, L.lw); uPull.value.set(b[0], b[1], 0, t * .7); fx.gain(1.30, 1.10, .7).fog(4.2, .30); };
  return set;
};
SETS.mu_fibre.world = { unit: 1e-6, at: MU.fall.map(x => x * 1e-3), q: MU.q, lw: [-3.2, -3.35, -5.2, -5.35] };
SETS.mu_fibre.prep = ms => FLESH.file('mu_fibre').prep() && !!FLESH.tile(ms || 8);
