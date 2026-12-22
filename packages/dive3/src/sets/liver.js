// All the way in 3, liver: the liver with its ligament and the gallbladder (data/organs.bin; src/models/organs.mjs,
// src/notes/S5.md). Within 32 mm of the axis its front is the ball PL.body.dome, the ground the lobules stand in.
//   Z 0              first shown, while the skin over it only begins to turn to glass; to -.2 in the person's own material (bodyWet in body.js: a
//                    program less; nothing that is the liver's alone shows yet)
//   -.39 to -.50     the shade the window's wall throws on it, worked out from the way to the lining's edge
//   -1.2 to -1.5     the lobules' plan comes up under the capsule, as faint as it is drawn (a healthy surface shows none), and the
//                    baked sun goes
//   -1.52            the plane reaches the dome's top: what is over it is not drawn, the cut's edge is the capsule, a pale line
//   -2.4             gone: the ground has filled the view
SETS.liver = function (K) {
  const { THREE } = K, set = K.newSet('liver'), L = ZL('size_liver'), U = ZF('size_liver') / 2, Rd = PL.body.Rd / U, WIDE = .206, Z0 = 0, WHOLE = -.2, Z1 = -2.4, NAME = 'organs.liver', COMB = .56;
  const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, px = Z => DIVE_PX * WIDE / U * Math.pow(10, L - Z), on = Z => Z < Z0 && Z > Z1;
  const N = { uComb: { value: null }, uTone: { value: new THREE.Vector3(0, 0, 1) }, uWet: { value: new THREE.Vector2(1, 1) }, uRing: { value: 0 }, uSkinW: { value: 1 }, uVes: { value: 0 }, uLip: { value: 0 }, uRound: { value: 0 }, uDusk: { value: new THREE.Vector2(0, .8) } };
  const MOVE = `uniform vec2 uDusk; uniform float uRing, uRound;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) { float r = mix(1.0, vKind.w, uRing); vBake.x *= r; vBake.y = mix(vBake.y * mix(1.0, r, 0.6), uDusk.y, uDusk.x); n = normalize(n + uRound * vec3(p.x, 0.0, p.z)); }`;
  const BODY = `uniform sampler2D uComb; uniform vec3 uTone; uniform float uSkinW, uVes, uLip; uniform vec2 uWet;
void d3Body(inout Surf s, vec3 L) {
  vec3 c = texture(uComb, L.xz * ${(1 / COMB).toFixed(4)} + 0.5).rgb;
  s.alb *= uTone.z + dot(uTone.xy, c.rb); s.wet *= uWet.x; s.rough *= uWet.y;
  s.alb = mix(s.alb, vec3(0.09, 0.008, 0.014), c.g * uVes);
  float e = clamp((uPlane - vP.y) * uSkinW, 0.0, 1.0); s.alb = mix(s.alb, vec3(0.62, 0.36, 0.28), (1.0 - e * e) * uLip);
}
`;
  let fig = null, whole = null, tris = [], lv = [];
  return Object.assign(set, {
    L, Lkey: 'size_liver', child: diveChild('liver'), files: ['organs'], far: null, prime: [], labels: [],
    *build() {
      N.uComb.value = FORMS.tex('organs.comb'); fig = FORMS.figure(NAME, yield* diveMats(NAME, l => D3.mat('wet', { geo: FORMS.geo(NAME, l), cut: 'plane', move: MOVE, body: BODY, uniforms: Object.assign({}, N) }))); set.group.add(fig); yield;
      whole = FORMS.figure(NAME, yield* diveMats(NAME, l => bodyWet(FORMS.geo(NAME, l), { uHow: { value: new THREE.Vector3(1, 0, 0) }, uGrainA: { value: 0 } }))); set.group.add(whole); for (const m of whole.children) set.mats.push(m.material);
      tris = fig.children.map((m, i) => FORMS.geo(NAME, i).index.count / 3); lv = tris.map((t, i) => ({ px: FORM_PX(NAME, i), tris: t })); for (const m of fig.children) { set.mats.push(m.material); set.prime.push(m.geometry); }
    },
    update(S) {
      const Z = S.dz, w = Z >= WHOLE; whole.visible = on(Z) && w; if (whole.visible) whole.at(Z, px(Z)); fig.visible = on(Z) && !w; if (!fig.visible) return; fig.at(Z, px(Z));
      const c = sm(-.2, -.6, Z), a = .24 * sm(-1.15, -1.5, Z); N.uTone.value.set(1.1 * a, .35 * c, 1 - .55 * a - .175 * c); N.uWet.value.set(1 - .25 * c - .8 * a, 1 - .6 * c);   // (near, a small crisp light on it instead of a broad one, and a soft mottle)
      N.uRound.value = 1.1 * sm(-.2, -.6, Z) * (1 - sm(-1.15, -1.5, Z));   // (its light bent as on a rounder ball: the sky's reflection a narrow arc, not a broad band)
      N.uRing.value = sm(-.39, -.5, Z); N.uVes.value = .6 * sm(-.48, -.7, Z); N.uDusk.value.x = sm(-1.2, -1.5, Z);
      N.uLip.value = sm(-1.53, -1.68, Z);   // (on the flat top so thin a skin is a wide disc: it pales as the cut opens, not at once)
      N.uSkinW.value = 1 / Math.max(2.2 / 370, 7e-5 / U * Math.pow(10, L - Z));   // (the capsule, 70 um, never under two pixels; one over its width)
    },
    load(Z) { return on(Z) ? [{ family: 'wet', share: (1 - .8 * sm(-1.2, -1.7, Z)) * Math.min(.6, .12 * Math.pow(10, -.4 - Z)), over: 1.1, ops: D3.ops(fig.children[0].material).f, name: 'liver' }] : []; },
    counts(Z) { const k = on(Z) ? 0 : -1; return { draws: k < 0 ? 0 : 1, tris: k < 0 ? 0 : tris[k], points: 0, segs: 0, glass: 0, models: [{ name: NAME, px: px(Z), level: k, levels: lv, here: k >= 0 }] }; },
    // (places here are from the ball's middle, as every level's own)
    sdf: p => Math.hypot(p[0], p[1], p[2]) - Rd, contains(p, r = 0) { return set.sdf(p) + r <= 1e-12; },
    cover(Z, view = 1) { const s = Math.pow(10, L - Z), F = dqRot(DIVE.Q.liver, set.F || [0, 0, 0]); return diveDiscCover(Math.hypot(F[0], F[2]) * s, s * Rd, view); },
  });
};
