// All the way in 3, the double helix (Z -7.2 to -8.4): the bare stretch between the two beads and round both carved out, 171 letters of the start of
// the albumin gene, the first copied one at the focus, and the gene's way on to the reader. Pieces of two turns, all alike (dna.turn),
// are laid end to end; the thread's own way (dna.way, letter by letter, as a small table on the card) bends and turns them and says which letter stands where. Before
// it the same thread stands there as a picture of itself, in step with it (chromatin.js); finer levels grow out of the plainer ones.
const HELIX_FROM = -277, HELIX_LETTERS = ['#74a898', '#c98a92', '#d8b077', '#8f9cc8'];   // A, T, G, C
const HELIX_MOVE = `#define DNA_REST 0.4
${DNA_HEAD}uniform highp sampler2D uWay; uniform float uWayN; uniform mat4 uLetter;
vec4 helixIn(float i, float r) { return texture2D(uWay, vec2((floor(i) + 0.5) / uWayN, (r + 0.5) / 3.0)); }   // (nothing between two numbers but what helixAt makes)
vec4 helixAt(float x, float r) { return mix(helixIn(x, r), helixIn(x + 1.0, r), fract(x)); }
// matt ivory and muted letters, no gloss: soft light round every strand, warm and darker where it lies close to its neighbours; a little deeper in its own colour
// at its edges, more so before your room
void helixCarved(vec3 P, vec3 n) {
  float o = smoothstep(0.05, 0.95, vBake.x), r = 1.0 - step(0.5, vKind.x); vec3 c = min(vCol.rgb, vec3(0.9));
  vCol.rgb *= mix(mix(vec3(0.66, 0.46, 0.36), c * 0.3 + 0.5, 1.0 - r), vec3(1.0), o) * mix(1.0, 0.86, uMed.w); vBake.x = 0.2 + 0.8 * vBake.x; vBake.y *= 0.45 + 0.55 * o; vKind.y = 0.0; dnaEdge(P, n);
}
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  float s0 = at.w, x = clamp(s0 + p.z / 0.34 - ${HELIX_FROM.toFixed(1)}, 0.0, uWayN - 2.0), e = helixIn(x + 0.5, 2.0).w, on = step(e, -0.5); x = mix(e, x, on);   // (letters that are not drawn all lie in one point at the end of those that are)
  at = vec4(0.0, 0.0, 0.0, 1.0);
  if (vKind.x > 1.5) {   // (which letter: its colour, and a short one drawn in)
    float c = floor(vUv.y * 42.0), j = floor(c * 0.5), i = c - 2.0 * j, w = 0.5983986 * j, k = helixIn(s0 + j - ${HELIX_FROM.toFixed(1)} + 0.5, 1.0).w; if (i > 0.5) k = k + 1.0 - 2.0 * mod(k, 2.0);
    p.xy += vec2(-sin(w), cos(w)) * (0.2 * mod(k, 2.0) * vUv.x * (1.0 - 2.0 * i)); vCol.rgb = mix(DNA_UNREAD, uLetter[int(k + 0.5)].rgb, uSpelt);
  }
  vec4 a = helixAt(x, 0.0), b = helixAt(x, 1.0); vec3 T = normalize(helixAt(x, 2.0).xyz), N = normalize(b.xyz - T * dot(b.xyz, T)), B = cross(T, N);
  on *= 1.0 - smoothstep(0.72, 1.0, length(dnaAt(a.xyz)) / uAir.z);   // (far off it thins out to nothing, as the beads there do)
  float cw = cos(a.w), sw = sin(a.w); vec2 g = vec2(cw * p.x - sw * p.y, sw * p.x + cw * p.y) * on, m = vec2(cw * n.x - sw * n.y, sw * n.x + cw * n.y); p = a.xyz + N * g.x + B * g.y; n = N * m.x + B * m.y + T * n.z;
  helixCarved(p, n); dnaAir(p, 1.0); dnaTone(vec3(0.0), vAir.z); dnaPull(p);
  // (a finer piece comes in a little nearer than the plainer one it takes over from, D3.melt; its letters do not, or they would show through the old strands)
  if (vKind.x > 1.5 && iWin.x - uZ < uSwapW) { mat3 M = mat3(uCI) * mat3(modelMatrix); p += ((dnaAt(p) - (uCI * vec4(cameraPosition, 1.0)).xyz) * M) * (0.0062 / dot(M[0], M[0])); }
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
      // (a stretch's pieces come together, as the links' own pieces there go: dnaCarved. They are near, so drawn first of all; but while they come in they are drawn after the band they
      // take over from, else it is hidden by what one hardly sees yet and the thread stands black for a moment)
      const W = FORMS.crowd('dna.turns').pos, kind = s => (s < -130 ? 6 : s < 50 ? 1 : s < 180 ? 7 : s < PL.dna.reader.middle ? 2 : s < FORMS.anchor('dna.tail')[0] ? 4 : 5), c = yield* dnaCrowd('dna.turns', { size: 2.2, r: 4, order: 0, over: 1.1, all: true, may: (i, l) => l || Math.abs(W[4 * i + 3] + 40) < 90, from: (i, l, p) => (l === P.length - 1 ? dnaCarved(kind(W[4 * i + 3])) : dnaFrom(p, 2.2, P[l])), mat: (l, geo) => dnaMat(geo, 'dry', HELIX_MOVE, HELIX_BODY, U) });
      return c;
    }],
    models: (Z, P) => { const px = wide(Z), Q = P[0].P; return [{ name: 'dna.turn', px, level: dnaLevel(px, Q, Q[Q.length - 1]), levels: Q.map((q, l) => ({ px: q, tris: FORMS.geo('dna.turn', l).userData.tris })), here: px >= Q[Q.length - 1] }]; },
    load: (Z, P) => [{ family: 'dry', share: Math.min(.3, .03 * Math.pow(10, -7.5 - Z)), over: 1.4, ops: D3.ops(P[0].meshes[0].material).f }],
  });
};
