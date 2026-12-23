// All the way in 3, the double helix (Z -7.2 to -8.4): the bare stretch between the two beads carved out, 171 letters of the start of
// the albumin gene, the first copied one at the focus, and the gene's way on to the reader. Pieces of two turns, all alike (dna.turn),
// are laid end to end; the thread's own way (dna.way, letter by letter, as a small table on the card) bends and turns them and says which letter stands where. Each
// grows out of the round cord the links are (chromatin.js), and its finer levels out of the plainer ones.
const HELIX_FROM = -130, HELIX_LETTERS = ['#2f8571', '#b34459', '#c07f2c', '#465cb0'];   // A, T, G, C
const HELIX_MOVE = `#define DNA_REST 0.4
${DNA_HEAD}uniform highp sampler2D uWay; uniform float uWayN; uniform mat4 uLetter;
vec4 helixIn(float i, float r) { return texture2D(uWay, vec2((floor(i) + 0.5) / uWayN, (r + 0.5) / 3.0)); }   // (nothing between two numbers but what helixAt makes)
vec4 helixAt(float x, float r) { return mix(helixIn(x, r), helixIn(x + 1.0, r), fract(x)); }
// carved ivory and dark enamel: the light falls off round each ribbon and goes warm where it turns away; one long quiet light along it
void helixCarved(vec3 P, vec3 n) {
  vec3 N = dnaWay(n); float k = smoothstep(-0.35, 0.75, dot(N, uKey)), o = smoothstep(0.1, 0.95, vBake.x), r = 1.0 - step(0.5, vKind.x), nv = max(dot(N, normalize(uSeat - dnaAt(P))), 0.0);
  vCol.rgb *= mix(vec3(0.74, 0.55, 0.42), vec3(1.0), k * (0.3 + 0.7 * o)) * mix(vec3(1.0), vec3(0.86, 0.83, 0.78) * (0.62 + 0.38 * smoothstep(0.0, 0.62, nv)), r);
  vBake.y *= (0.25 + 0.75 * o) * (0.62 + 0.38 * k); vBake.x = 0.12 + 0.88 * o; vCol.a = mix(vCol.a, 0.36, r); vKind.y *= 0.1 + 0.65 * uSpelt * uSpelt;
}
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  float s0 = at.w, x = clamp(s0 + p.z / 0.34 - ${HELIX_FROM.toFixed(1)}, 0.0, uWayN - 2.0), e = helixIn(x + 0.5, 2.0).w, on = step(e, -0.5); x = mix(e, x, on);   // (letters that are not drawn all lie in one point at the end of those that are)
  at = vec4(0.0, 0.0, 0.0, 1.0);
  if (vKind.x > 1.5) {   // (which letter: its colour, and a short one drawn in)
    float c = floor(vUv.y * 42.0), j = floor(c * 0.5), i = c - 2.0 * j, w = 0.5983986 * j, k = helixIn(s0 + j - ${HELIX_FROM.toFixed(1)} + 0.5, 1.0).w; if (i > 0.5) k = k + 1.0 - 2.0 * mod(k, 2.0);
    p.xy += vec2(-sin(w), cos(w)) * (0.2 * mod(k, 2.0) * vUv.x * (1.0 - 2.0 * i)); vCol.rgb = mix(DNA_UNREAD, uLetter[int(k + 0.5)].rgb, uSpelt);
  }
  vec4 a = helixAt(x, 0.0), b = helixAt(x, 1.0); vec3 T = normalize(helixAt(x, 2.0).xyz), N = normalize(b.xyz - T * dot(b.xyz, T)), B = cross(T, N);
  float d = s0 + p.z / 0.34 - ${(PL.dna.reader.middle + 22).toFixed(1)}; on *= (1.0 - smoothstep(0.72, 1.0, length(dnaAt(a.xyz)) / uAir.z)) * (1.0 - (d > 0.0 && d < 210.0 ? dnaSpent(d) : 0.0));   // (far off it thins out to nothing, as the beads there do)
  float cw = cos(a.w), sw = sin(a.w); vec2 g = vec2(cw * p.x - sw * p.y, sw * p.x + cw * p.y) * on, m = vec2(cw * n.x - sw * n.y, sw * n.x + cw * n.y); p = a.xyz + N * g.x + B * g.y; n = N * m.x + B * m.y + T * n.z;
  helixCarved(p, n); dnaAir(p); if (d > 0.0 && d < 210.0) vAir.z = max(vAir.z, dnaDown(d)); dnaTone(vec3(0.0), vAir.z); dnaPull(p);
}`;
const HELIX_BODY = `${DNA_FILL} void d3Body(inout Surf s, vec3 L) { s.alb += vDusk; ${DNA_GO} }`;
SETS.helix = function (K) {
  const wide = Z => dnaPx([0, 0, 0], 2.2, Z), rows = () => {
    const A = FORMS.anchor('dna.way'), n = A.length / 8, d = new Float32Array(12 * n), at = (i, k) => A[8 * Math.min(n - 1, Math.max(0, i)) + k], end = i => { for (let j = 1; j < n; j++) for (const k of [i - j, i + j]) if (k >= 0 && k < n && at(k, 7) > 3) return k; return 0; };
    for (let i = 0; i < n; i++) { const k = at(i, 7); d.set([at(i, 0), at(i, 1), at(i, 2), at(i, 6)], 4 * i); d.set([at(i, 3), at(i, 4), at(i, 5), k % 4], 4 * (n + i)); d.set([0, 1, 2].map(e => at(i + 1, e) - at(i - 1, e)).concat(k > 3 ? -1 : end(i)), 4 * (2 * n + i)); }
    const t = new THREE.DataTexture(d, n, 3, THREE.RGBAFormat, THREE.FloatType); t.name = 'dna.way'; t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.needsUpdate = true; return t;
  };
  return dnaSet(K, 'helix', {
    parts: () => [function* () {
      const U = { uWay: { value: rows() }, uWayN: { value: FORMS.anchor('dna.way').length / 8 }, uLetter: { value: new THREE.Matrix4().fromArray(HELIX_LETTERS.flatMap(h => [...D3.lin(h), 1])) } }, P = FORMS.stats('dna.turn').px;
      // (a stretch's pieces come together, as the links' own pieces there go: dnaCarved)
      const W = FORMS.crowd('dna.turns').pos, kind = s => (s < 100 ? 1 : s < PL.dna.reader.middle ? 2 : s < 535 ? 4 : 5), c = yield* dnaCrowd('dna.turns', { size: 2.2, r: 4, order: 0, all: true, may: (i, l) => l || W[4 * i + 3] < 100, from: (i, l, p) => (l === P.length - 1 ? dnaCarved(kind(W[4 * i + 3])) : dnaFrom(p, 2.2, P[l])), mat: (l, geo) => dnaMat(geo, 'lacquer', HELIX_MOVE, HELIX_BODY, U) });
      return c;
    }],
    models: (Z, P) => { const px = wide(Z), Q = P[0].P; return [{ name: 'dna.turn', px, level: dnaLevel(px, Q, Q[Q.length - 1]), levels: Q.map((q, l) => ({ px: q, tris: FORMS.geo('dna.turn', l).userData.tris })), here: px >= Q[Q.length - 1] }]; },
    load: (Z, P) => [{ family: 'lacquer', share: Math.min(.3, .03 * Math.pow(10, -7.5 - Z)), over: 1.4, ops: D3.ops(P[0].meshes[0].material).f }],
  });
};
