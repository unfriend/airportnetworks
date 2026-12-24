// All the way in 3, the double helix (Z -7.2 to -8.4): the bare stretch between the two beads and round both carved out, 171 letters of the start of
// the albumin gene, the first copied one at the focus, and the gene's way on to the reader. Pieces of two turns, all alike (dna.turn),
// are laid end to end; near you, from about Z -7.9 on, single letters take their place (dna.letter), first as smooth as the pieces are: two ribbons, flat plates.
// As the fall ends each letter's skin goes over from that smooth shape to its atoms, by how wide the thread stands before you there, so what is nearest changes first and nothing ever jumps.
// The thread's own way (dna.way, letter by letter, as a small table on the card) bends and turns them all and says which letter stands where. Before
// it the same thread stands there as a picture of itself, in step with it (chromatin.js); finer levels grow out of the plainer ones.
const HELIX_FROM = -277, HELIX_FIRST = -273, HELIX_LETTERS = ['#74a898', '#c98a92', '#d8b077', '#8f9cc8'], HELIX_PHOSPHATE = '#d59c74';   // A, T, G, C; and the phosphates, as the atoms come out
const HELIX_ATOMS = [182, 325], HELIX_NEAR = [-10, 10], HELIX_LATER = 152;   // (how wide the thread is, px, where its atoms begin to show and where they are out; the letters drawn at their finest, counted from the focus: what the page's last picture holds; and how wide a piece no letter takes the place of is when it takes its finer form)
const _hv = v => 'vec3(' + v.map(x => x.toFixed(4)).join(', ') + ')';
const HELIX_MOVE = `#define DNA_REST 0.4
${DNA_HEAD}attribute vec3 aFrom; attribute vec2 aFromN; uniform highp sampler2D uWay; uniform float uWayN, uAtoms; uniform vec3 uBondN, uBondC; uniform mat4 uLetter; uniform vec2 uTape;
${TAPE_LIT}vec4 helixIn(float i, float r) { return texture2D(uWay, vec2((floor(i) + 0.5) / uWayN, (r + 0.5) / 3.0)); }   // (nothing between two numbers but what helixAt makes)
vec4 helixAt(float x, float r) { return mix(helixIn(x, r), helixIn(x + 1.0, r), fract(x)); }
// matt ivory and muted letters, no gloss: soft light round every strand, warm and darker where it lies close to its neighbours; a little deeper in its own colour
// at its edges, more so before your room. open: how much of the key light the way it lies open lets in
void helixCarved(vec3 c0, vec3 n, float open) {
  { vec3 f = 1.0 / (1.0 - 0.9 * (1.0 - vBake.x) * min(vCol.rgb, vec3(0.9))); float g = dot(f, vec3(0.3, 0.5, 0.2)); vBake.x *= g; vCol.rgb *= f / g; }   // (as the look's own hollows, once the letter has its colour)
  float o = smoothstep(0.05, 0.95, vBake.x), r = 1.0 - step(0.5, vKind.x); vec3 c = min(vCol.rgb, vec3(0.9));
  vCol.rgb *= mix(mix(c * 0.3 + 0.5, vec3(0.66, 0.46, 0.36), r), vec3(1.0), o) * mix(1.0, 0.86, uMed.w); vBake.x = 0.2 + 0.8 * vBake.x; vBake.y = open * (0.45 + 0.55 * o); vKind.y = 0.0; dnaEdge(c0, n);
}
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  float s0 = at.w, c = floor(vUv.y * 42.0), disc = uAtoms * step(1.5, c), x = clamp(s0 + p.z / 0.34 - ${HELIX_FROM.toFixed(1)}, 0.0, uWayN - 2.0), e = helixIn(x + 0.5, 2.0).w, on = step(e, -0.5), lit = 0.0, mo, size = 0.0, base = step(1.5, vKind.x), j = floor(c * 0.5 - disc), i = c - 2.0 * (disc + j), w = 0.5983986 * j, k = helixIn(s0 + j - ${HELIX_FROM.toFixed(1)} + 0.5, 1.0).w, two = mod(k, 2.0);
  vec3 f = d3Place(aFrom), fn = d3Oct(aFromN), col = aCol.rgb * aCol.rgb, open = n, rim = n; vBake.x = aBake.x; vBake.y = aBake.y;
  at = vec4(0.0, 0.0, 0.0, 1.0);
  if (uAtoms > 0.5) {
    // a letter: how far its atoms are out goes by its own place, along a strand by where on its way to the next letter a corner lies, so that the two stay shut where they meet
    vec3 o = helixAt(s0 - ${HELIX_FROM.toFixed(1)} + (1.0 - base) * (2.0 * vUv.x - 0.5), 0.0).xyz / uNm - ${_hv(DNA_SEAT)}; mo = smoothstep(${HELIX_ATOMS[0].toFixed(1)}, ${HELIX_ATOMS[1].toFixed(1)}, ${(2.2 * 370 * Math.hypot(...DNA_SEAT)).toFixed(2)} / (uNm * length(o)));
    open = d3Oct(vKind.zw * vec2(1.0 / 127.5, 2.0) - 1.0); rim = n;
    // (a disc within an atom, dna-atoms.mjs: its middle first; it opens as the atom comes out)
    if (disc > 0.5) { rim.xy = normalize(n.xy); size = aFromN.x * 0.25; p.xy -= rim.xy * size; size *= mo; vBake.z = 1.0; }
    // (the group a letter lacks, the large base's or the small one's, goes in along its own bond, its disc shut; its disc and that of the atom that bears it stand further back, or they would show in the dent between the two)
    float lone = base * step(0.002, vUv.x) * (i < 0.5 ? step(k, 1.5) : step(1.5, k)); vec3 bond = i < 0.5 ? uBondN : uBondC; p -= bond * (0.3 * vUv.x * lone); n = normalize(n + bond * (2.5 * lone)); size *= 1.0 - step(0.1, vUv.x) * lone; rim.z = 0.02 + base * (0.012 + 0.045 * step(0.002, vUv.x));
    vBake.x = mix(aBake.y, aBake.x, mo); vBake.y = 1.0; col = mix(mix(base > 0.5 ? vec3(1.0) : ${_hv(D3.lin(DNA_CREAM))}, col, mo), ${_hv(D3.lin(HELIX_PHOSPHATE))}, vKind.y * mo * mo); vKind.zw = vec2(0.0);
    p = mix(f, p, mo); n = normalize(mix(fn, n, mo) + vec3(1e-5));
    if (base * two > 0.5) { p.yz = -p.yz; n.yz = -n.yz; open.yz = -open.yz; i = 1.0 - i; }   // (where the first strand has the small one the pair is turned over about its dyad)
  } else { mo = uMorph * smoothstep(0.0, 0.2, iWin.x - uZ); p = mix(f, p, mo); n = normalize(mix(fn, n, mo) + vec3(1e-5)); }
  if (base > 0.5) {   // (which letter: its colour, and in a piece a short one drawn in)
    k = mix(k, k + 1.0 - 2.0 * two, i); if (uAtoms < 0.5) { p.xy += vec2(-sin(w), cos(w)) * (0.4 * mod(k, 2.0) * vUv.x * (1.0 - 2.0 * i)); col = vec3(1.0); }
    col *= mix(DNA_UNREAD, uLetter[int(k + 0.5)].rgb, uSpelt);
    // (as its letter comes on the tape, scale.js, a base lights up from within, and glows on a little while the letter stands: the strand that is copied more than its partner)
    k = uTape.x - s0 - j; lit = tapeOn(k, s0 + j) * (0.36 + 1.8 * uTape.y * exp2(-0.9 * max(k, 0.0))) * (1.0 - 0.6 * i);
  }
  vCol.rgb = col; x = clamp(s0 + p.z / 0.34 - ${HELIX_FROM.toFixed(1)}, 0.0, uWayN - 2.0); x = mix(e, x, on);   // (letters that are not drawn all lie in one point at the end of those that are)
  vec4 a = helixAt(x, 0.0), b = helixAt(x, 1.0); vec3 T = normalize(helixAt(x, 2.0).xyz), N = normalize(b.xyz - T * dot(b.xyz, T)), B = cross(T, N);
  on *= 1.0 - smoothstep(0.72, 1.0, length(dnaAt(a.xyz)) / uAir.z);   // (far off it thins out to nothing, as the beads there do)
  // (a letter counts its turn from itself, a piece from its first letter: a whole number of turns from the first piece's)
  float t = a.w + 0.5983986 * mod(s0 - ${HELIX_FIRST.toFixed(1)}, 21.0), cw = cos(t), sw = sin(t); mat3 F = mat3(N * cw + B * sw, B * cw - N * sw, T); p = a.xyz + F * vec3(p.xy * on, 0.0); n = F * n;
  if (uAtoms > 0.5) {
    // (the disc turned to your eye, a little back from its atom's middle, so that it only shows past the skin's edge; and the skin there looks no further away than the disc does, or its edge would be a dark line within the outline)
    mat3 M = mat3(uDraw); vec3 E = normalize((uEyeC - dnaAt(p)) * M), X = normalize(vec3(E.z, 1e-4, -E.x)), Y = cross(E, X);
    if (disc > 0.5) { n = normalize((X * rim.x + Y * rim.y) * 0.98 + E * 0.2); p += (X * rim.x + Y * rim.y) * (size * on) - E * rim.z; vBake.x = clamp(vBake.x + mo * aBake.z * dot(n, F * open), 0.0, 1.0); }
    else n = normalize(n + E * (mo * max(0.2 - dot(n, E), 0.0)));
    float d = 0.75 - vBake.x; vBake.y = mix(1.0, smoothstep(d - 0.4, d + 0.4, dot(dnaWay(F * open), uKey)), mo);
  }
  vec3 c0 = dnaAt(p); helixCarved(c0, n, vBake.y); dnaAirs(p, c0, 1.0); dnaTone(vec3(0.0), vAir.z); vGlow += col * lit; dnaPulls(p, c0);
  // (a finer piece comes in a little nearer than the plainer one it takes over from, D3.melt; its letters do not, or they would show through the old strands)
  if (uAtoms < 0.5 && base > 0.5 && iWin.x - uZ < uSwapW) { mat3 M = mat3(uDraw); p += ((dnaAt(p) - uEyeC) * M) * (0.0062 / dot(M[0], M[0])); }
}`;
// (min: at the edge of a triangle seen end on, a pixel's middle lies outside it, and what it reads there would be a white or a black spark)
const HELIX_BODY = `${DNA_FILL} void d3Body(inout Surf s, vec3 L) { s.alb = clamp(s.alb + vDusk, 0.03, 0.9); s.ao = clamp(s.ao, 0.2, 1.0); s.sun = clamp(s.sun, 0.0, 1.0); ${DNA_GO} s.glow = max(s.glow, 0.0); }`;
SETS.helix = function (K) {
  const wide = Z => dnaPx([0, 0, 0], 2.2, Z), rows = () => {
    const A = FORMS.anchor('dna.way'), n = A.length / 8, d = new Float32Array(12 * n), at = (i, k) => A[8 * Math.min(n - 1, Math.max(0, i)) + k], end = i => { for (let j = 1; j < n; j++) for (const k of [i - j, i + j]) if (k >= 0 && k < n && at(k, 7) > 3) return k; return 0; };
    for (let i = 0; i < n; i++) { const k = at(i, 7); d.set([at(i, 0), at(i, 1), at(i, 2), at(i, 6)], 4 * i); d.set([at(i, 3), at(i, 4), at(i, 5), k % 4], 4 * (n + i)); d.set([0, 1, 2].map(e => at(i + 1, e) - at(i - 1, e)).concat(k > 3 ? -1 : end(i)), 4 * (2 * n + i)); }
    const t = new THREE.DataTexture(d, n, 3, THREE.RGBAFormat, THREE.FloatType); t.name = 'dna.way'; t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.needsUpdate = true; return t;
  };
  return dnaSet(K, 'helix', {
    parts: () => [function* () {
      const U = { uTape: TAPE_U, uWay: { value: rows() }, uWayN: { value: FORMS.anchor('dna.way').length / 8 }, uLetter: { value: new THREE.Matrix4().fromArray(HELIX_LETTERS.flatMap(h => [...D3.lin(h), 1])) } }, P = FORMS.stats('dna.turn').px, Q = FORMS.stats('dna.letter').px; yield;
      const bond = k => new THREE.Vector3(...FORMS.anchor('dna.bonds').slice(k, k + 3)), mat = uAtoms => (l, geo) => dnaMat(geo, 'dry', HELIX_MOVE, HELIX_BODY, { ...U, uAtoms: { value: uAtoms }, uBondN: { value: bond(0) }, uBondC: { value: bond(3) } }, null, { morph: false });
      // (a stretch's pieces come together, as the links' own pieces there go: dnaCarved. They are near, so drawn first of all; but while they come in they are drawn after the band they
      // take over from, else it is hidden by what one hardly sees yet and the thread stands black for a moment)
      const W = FORMS.crowd('dna.turns'), E = FORMS.crowd('dna.letters'), at = (c, i) => [c.pos[4 * i], c.pos[4 * i + 1], c.pos[4 * i + 2]], kind = s => (s < -130 ? 6 : s < 50 ? 1 : s < 180 ? 7 : s < PL.dna.reader.middle ? 2 : s < FORMS.anchor('dna.tail')[0] ? 4 : 5), last = Q.length - 1;
      // all the letters of a piece take its place at once, when the first of them is wide enough (and are drawn after it, for the same reason); those next to the focus at their finest, once and for all
      const own = new Map(), piece = s => Math.floor((s - HELIX_FIRST) / 21 + 1e-6), of = i => own.get(piece(E.pos[4 * i + 3])); for (let i = 0; i < E.n; i++) { if (i % 2) yield; const k = piece(E.pos[4 * i + 3]); own.set(k, Math.max(own.has(k) ? own.get(k) : -99, dnaFrom(at(E, i), 2.2, Q[last]))); }
      for (const [k, z] of own) if (z < -8.3) own.delete(k);   // (those would hardly begin to show their atoms)
      const letters = yield* dnaCrowd('dna.letters', { size: 2.2, r: 4, order: .05, over: 1.1, all: true, may: i => of(i) !== undefined, from: (i, l, p) => (l === last ? of(i) : l ? Math.min(of(i), dnaFrom(p, 2.2, Q[l])) : E.pos[4 * i + 3] >= HELIX_NEAR[0] && E.pos[4 * i + 3] <= HELIX_NEAR[1] ? of(i) : -99), mat: mat(1) }); yield;
      const turns = yield* dnaCrowd('dna.turns', { size: 2.2, r: 4, order: 0, over: 1.1, all: true, till: i => { const z = own.get(piece(W.pos[4 * i + 3])); return z === undefined ? -99 : z; }, from: (i, l, p) => { const o = own.has(piece(W.pos[4 * i + 3])); return l === P.length - 1 ? dnaCarved(kind(W.pos[4 * i + 3])) : l ? (o ? -99 : dnaFrom(p, 2.2, HELIX_LATER)) : o ? dnaFrom(p, 2.2, P[0]) : -99; }, mat: mat(0) });
      return { ...turns, meshes: [...letters.meshes, ...turns.meshes], geos: [...letters.geos, ...turns.geos], at(Z) { letters.at(Z); turns.at(Z); }, counts() { const a = letters.counts(), b = turns.counts(); return { draws: a.draws + b.draws, tris: a.tris + b.tris }; } };
    }],
    models: (Z, P) => { const px = wide(Z), one = (name, Q) => ({ name, px, level: dnaLevel(px, Q, Q[Q.length - 1]), levels: Q.map((q, l) => ({ px: q, tris: FORMS.geo(name, l).userData.tris })), here: px >= Q[Q.length - 1] }), T = one('dna.turn', P[0].P), Q = FORMS.stats('dna.letter').px, L = one('dna.letter', Q); if (!L.here) return [T]; L.sooner = [Q[Q.length - 1] / Q[0]]; L.level = 0; return [L]; },
    load: (Z, P) => [{ family: 'dry', share: Math.min(.3, .03 * Math.pow(10, -7.5 - Z)), over: 1.4, ops: D3.ops(P[0].meshes[0].material).f }],
  });
};
