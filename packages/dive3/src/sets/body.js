// All the way in 3, body: the person on the blanket (data/person.bin; src/models/person.mjs, src/notes/S4-person.md), with the
// blanket and its things (D3_BLANKET) and the opening in the belly (D3_INNER). Every surface here is solid at every moment.
//
// The figure is two models that change level together: person.body (head, arms, legs, the jumper) and person.trunk (shirt, belly,
// shorts), whose finest level is without a round piece of skin; person.patch is that piece. What happens to them, all of it from
// Z alone but the breath:
//   Z 1.95 to .3     born flat out of the grass (figure().at), a level finer three times (Z 1.6, .92, .55)
//   -.46 to -.97     the skin draws apart over the liver (bodyOpen in inner.js): the patch goes from its closed place to its open one
//   -.42 to -1.33    the evening round them goes out (look.js, DUSK); the park is solid until it is as dark as what comes (PARK_OUT)
//   -.7 to -2.2      nobody is cut off and nothing is see-through: the lit round on the belly draws closer (BODY_FAR) and the same dark takes what is past it,
//                    till the skin round the opening is the land one stands in, then the wall, then the liver (what is all behind that is not
//                    drawn: person.mjs, going, has the same table)
//   -1.6, -1.62      the last of the blanket, then of the head, the arms and the legs is past it, whichever way you look; -1.95 the skin
//
// One program for all that is wet or shiny in this picture: the person, the blanket's things (blanket.js) and what lies beside the
// liver (inner.js) take this very text, and only their uniforms differ (bodyWet). uHow: x 1 for all but the person, y how far the
// baked sun has gone, z the strength of the grain's tone (under 0: each corner's own).
const BODY_AIR = `uniform vec3 uAx, uAy, uAz, uHow; uniform float uAir, uStrand;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  vec2 b = vec2(dot(p, uAx), dot(p, uAy)), c = (b - vec2(0.045, 0.110)) * vec2(6.2, 5.0);
  p += uAz * (uAir * exp(-dot(c, c)) * smoothstep(-0.10, 0.06, dot(p, uAz)));
  vBake.w = min(vKind.z / 340.0, 0.28);
  // (vKind.w: how many freckles; on what is no skin the fourth of kind means something else)
  float part = vKind.x; vKind.w = part > 0.5 || uHow.x > 0.5 ? 0.0 : 2.0 * vKind.w;
  vKind.x = max(1.1 * vBake.w, 0.1);   // (from here on: how strong the slow tone is; by 0.1 all three colours go up and down together, as on cloth, by 0.24 the red stands still, as under skin)
  vUv = (p.xz + p.y * vec2(0.7, -0.7)) * (uGrainK * 0.21);
  if (uHow.x > 0.5) { if (uHow.z >= 0.0) { vBake.w = uHow.z; vKind.x = max(1.1 * uHow.z, 0.1); } vBake.y = mix(vBake.y, 0.8, uHow.y); return; }
  vBake.w = part > 1.5 && part < 2.5 ? min(vKind.z / 250.0, 0.95) : vBake.w * min(uGrainA / 0.35, 1.0);
  vKind.x = part < 1.5 ? 0.2 : 0.1;
  // (skin in the shade is warm: the light has come through it and off the cloth beside it)
  if (part < 1.5) vCol.rgb *= mix(vec3(1.22, 1.01, 0.84), vec3(1.0), smoothstep(0.0, 0.7, vBake.y));
  // (the light runs red round a limb, as in skin; on cloth and buttons that red line is taken back, on skin more than half of it)
  if (part < 1.5 || part > 4.5) { vec3 k = clamp(dot(mat3(uDraw) * n, uKey) * uWrapA + uWrapB, 0.0, 1.0) * (3.0 * vBake.y); vCol.rgb *= mix(vec3(1.0), (dot(k, vec3(0.3, 0.5, 0.2)) + 0.5) / (k + 0.5), part < 1.5 ? 0.6 : 1.0); }
}`;
// (the grain's tone and gloss by each vertex's own strength, vBake.w: a lens and a button have none)
// (laid on from above, and what stands upright goes on outwards from the body's length, so that a freckle on the side of an arm is no streak)
// (and a second, slow one in its colour alone: under skin blood lies in patches, a jumper and a shirt are nowhere quite one shade)
const BODY_SKIN = `void d3Body(inout Surf s, vec3 L) {
  vec4 m = texture(uGrain, vec3(vUv, 8.0)); float b = m.y - 0.5, f = vKind.w * (m.w - 0.5), g = 1.0 + vBake.w * (d3G.z - 0.5);
  s.alb *= vec3(g + b * (0.17 - 0.7 * vKind.x) - 0.45 * f, vec2(g + b * vKind.x - 0.67 * f)); s.rough += (d3G.w - 0.5) * vBake.w;
}
`;
// The air over the opened body. Everywhere else in the fall it closes by the one table of look.js; here it would close so near that a
// trunk lay there without its limbs, on nothing. So what belongs to this picture has a distance and a colour of its own: from,
// to (units off the focus; in AR where it goes over into your room), and the colour is the dark of the body one falls into: a lamp's round of light
// on a belly, drawn closer and closer, while the evening behind it goes out by itself (look.js, DUSK). Read when a thing is drawn, so nobody needs to hand it round.
const BODY_FAR = (() => {
  const AWAY = [[-.35, 26.7, 33.3], [-.7, 14, 30], [-1.0, 10, 24], [-1.25, 7, 14.5], [-1.5, 8, 16], [-1.8, 5.5, 11], [-3, 5.5, 11]], HOLD = [-.62, -.8], AR_BAND = .74;   // (AR_BAND: in your room the way out is as narrow as this, or a head is a ghost for as long as it takes to pass)
  const close = new THREE.Vector2(), edge = new THREE.Vector4(), sm = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); }; let was = 99, ar = -1;
  // (and the light there: this is a belly lying in the sun, no cave: the sky's blue in the shade is taken half back, or shaded flesh is violet)
  const SOFT = { uFillA: [.82, 1.09, .98, .87], uFillB: [.82, 1.09, .98, .87], uSky: [.70, 1.06, 1, .92], uRim: [.85, .62, .56, .50] }, NAMES = Object.keys(SOFT), soft = Object.fromEntries(NAMES.map(k => [k, new THREE.Vector3()])), seen = NAMES.map(() => new THREE.Vector3(-9, 0, 0)); let at = 99;
  // (asked for at every draw of every piece, for each of the six and for each eye: worked out only when what it is made of has changed, or it leaves 28 KB behind a frame)
  function now() {
    const Z = D3.u.uZ.value, m = D3.u.uMed.value; let same = Z === at; for (let i = 0; i < NAMES.length; i++) if (!seen[i].equals(D3.u[NAMES[i]].value)) same = false;
    if (!same) { at = Z; const on = sm((HOLD[0] - Z) / (HOLD[0] - HOLD[1]));
      for (let i = 0; i < NAMES.length; i++) { const n = NAMES[i], v = seen[i].copy(D3.u[n].value), T = SOFT[n], a = T[0], r = T[1], g = T[2], b = T[3], l = v.x * .3 + v.y * .5 + v.z * .2; soft[n].set(v.x + (l * r - v.x) * a * on, v.y + (l * g - v.y) * a * on, v.z + (l * b - v.z) * a * on); } }
    if (Z === was && m.w === ar) return; was = Z; ar = m.w;
    if (Z >= AWAY[0][0]) { close.copy(D3.u.uClose.value); edge.copy(D3.u.uEdge.value); was = 99; return; }
    let i = 0; while (i < AWAY.length - 2 && Z < AWAY[i + 1][0]) i++; const a = AWAY[i], b = AWAY[i + 1], k = sm((a[0] - Z) / (a[0] - b[0])), y = a[2] * Math.pow(b[2] / a[2], k), x = Math.max(a[1] * Math.pow(b[1] / a[1], k), ar > .5 ? AR_BAND * y : 0), d = 1 / (y * y - x * x);
    if (ar > .5) { close.set(1e3, 2e3); edge.set(y * y * d, d, 1, D3.AIR); } else { close.set(x, y); edge.set(1, 0, 1, D3.AIR); }
  }
  const o = { uClose: { get value() { now(); return close; } }, uEdge: { get value() { now(); return edge; } } };
  for (const n in SOFT) o[n] = { get value() { now(); return soft[n]; } };
  // (what closes here goes into the dark the way in ends in, never into the evening that still stands behind it: a head half gone into a pale sky is a ghost, one half gone into the dark is a head beside a lamp)
  { const none = new THREE.Vector4(), night = () => D3.u.uZ.value < AWAY[0][0]; for (const [n, a] of [['uMed', () => D3.dim.med], ['uTop', () => D3.dim.top], ['uEve', () => none], ['uMead', () => none]]) o[n] = { get value() { return night() ? a() : D3.u[n].value; } }; }
  // (own: the materials take these instead of the shared ones; before they are first drawn)
  return { own(mats) { for (const m of mats) for (const k in o) if (m.uniforms && m.uniforms[k]) m.uniforms[k] = o[k]; } };
})();
// (morph: the one text wants every level to have a coarser surface to come from; where the file has none, uMorph is held at 1)
const bodyWet = (geo, uniforms) => D3.mat('wet', { geo, grain: true, strand: true, soft: 'whole', morph: true, move: BODY_AIR, body: BODY_SKIN, uniforms: Object.assign({ uAx: { value: new THREE.Vector3(1, 0, 0) }, uAy: { value: new THREE.Vector3(0, 1, 0) }, uAz: { value: new THREE.Vector3(0, 0, 1) }, uAir: { value: 0 }, uStrand: { value: -1.3 }, uHow: { value: new THREE.Vector3(1, 0, -1) } }, geo.attributes.aFrom ? null : { uMorph: { get value() { return 1; }, set value(v) {} } }, uniforms) });
SETS.body = function (K) {
  const { THREE } = K, set = K.newSet('body'), key = 'body', L = ZL('size_person'), U = ZF('size_person') / 2, PX = [354, 151, 30, 10], WIDE = 1.7 / U, FO = PL.body.Fo;
  const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, mix = (a, b, f) => a + (b - a) * f;
  // (RUG, LIMBS, SKIN: all of it is behind the haze; STAY: from here the blanket is told no lower Z, or it would go by its own table. held: while any of the evening is left behind them nothing
  // of the person is let go either, though the dark may have taken all of it: against a sky not yet as dark each piece would go like a tile off a wall)
  const LIMBS = -1.62, SKIN = -1.95, STAY = -.9, RUG = -1.6, held = Z => (Z > PARK_OUT ? Math.max(Z, -1) : Z);
  // the trunk's outline at a height y of P: [centre x, half breadth, middle z, half depth, exponent] (test D's distance)
  const ring = y => { const T = PL.body.stations, h = y + .877; let i = 0; while (i < T.length - 2 && h < T[i + 1][0]) i++; const f = sm(T[i][0], T[i + 1][0], h), [w, a, b] = [1, 2, 3].map(k => T[i][k] + (T[i + 1][k] - T[i][k]) * f); return [.030, w, (a + b) / 2, (a - b) / 2, PL.body.exponent ? PL.body.exponent(h) : 2.4]; };
  const edge = (y, a) => { const [x, w, z, d, n] = ring(y), c = Math.cos(a), s = Math.sin(a); return [x + w * Math.sign(c) * Math.pow(Math.abs(c), 2 / n), y, z + d * Math.sign(s) * Math.pow(Math.abs(s), 2 / n)]; };
  let body, trunk, patch, more = [], rug;
  const V = v => new THREE.Vector3(...v), wide = Z => DIVE_PX * WIDE * Math.pow(10, L - Z), level = Z => { const w = wide(Z); if (w < PX[3] * 2 / 3) return -1; const i = PX.findIndex(p => w >= p); return i < 0 ? 3 : i; };
  // what they share: the body's axes (for the breath), the light in skin, the grain
  const N = { uAx: { value: V([1, 0, 0]) }, uAy: { value: V([0, 1, 0]) }, uAz: { value: V([0, 0, 1]) }, uAir: { value: 0 }, uHow: { value: V([0, 0, 0]) }, uWrapA: { value: V([.83, .89, .92]) }, uWrapB: { value: V([.17, .11, .08]) }, uGrainK: { value: 42.5 }, uGrainA: { value: .35 }, uGround: { value: new THREE.Vector4(.108, .176, .042, 1) } };
  const skin = geo => bodyWet(geo, N), tris = (n, k) => FORMS.geo(n, k).index.count / 3;
  const person = {
    update(S, t) {
      const Z = S.dz, w = wide(Z);
      body.visible = Z > LIMBS; trunk.visible = Z > SKIN; if (body.visible) body.at(held(Z), w); if (trunk.visible) trunk.at(held(Z), w);
      patch.visible = Z > SKIN && level(Z) === 0; patch.material.uniforms.uMorph.value = bodyOpen(Z); patch.material.uniforms.uBorn.value = 1; D3.melting(patch.material, trunk.children[0].material.transparent);
      N.uGrainA.value = mix(mix(.40, .30, sm(-.45, -.95, Z)), .17, sm(-1.0, -1.35, Z));   // (the creases are a skin's at arm's length: near by they would be leather, and glitter)
      N.uAir.value = .004 / U * sm(-.3, -.12, Z) * sm(1.0, .7, Z) * (.5 - .5 * Math.cos(t * 2 * Math.PI / 4.4));
    },
    load(Z) { return Z > SKIN && level(Z) >= 0 ? [{ family: 'wet', share: Math.min(.5, .1 * Math.pow(10, .3 - Z)), over: 1.2, ops: D3.ops(trunk.children[0].material).f, name: 'person' }] : []; },
    counts(Z) {
      const k = level(Z), w = wide(Z), c = { draws: 0, tris: 0, points: 0, segs: 0, glass: 0, models: [{ name: 'person.body', px: w, level: Z > LIMBS ? k : -1, levels: PX.map((px, l) => ({ px, tris: tris('person.body', l) })), here: Z > LIMBS }] };
      if (k >= 0) for (const [f, on] of [[body, Z > LIMBS], [trunk, Z > SKIN]]) if (on) { const q = f.count(held(Z), w); c.draws += q.draws; c.tris += q.tris; }   // (without what the haze has taken by then, with both levels while one melts into the next)
      if (Z > SKIN && k === 0) { c.draws++; c.tris += tris('person.patch', 0); }
      return c;
    },
  };
  return Object.assign(set, {
    L, Lkey: 'size_person', child: diveChild(key), files: ['person', 'organs', 'blanket'], far: 'person.far', prime: [], labels: [],
    *build(K2, F) {
      const G = set.group, gp = FORMS.geo('person.patch', 0);
      // (a direction of P as the content has it; times U: metres from the focus along it)
      N.uAx.value.copy(V(diveRotP([U, 0, 0]))); N.uAy.value.copy(V(diveRotP([0, U, 0]))); N.uAz.value.copy(V(diveRotP([0, 0, 1])));
      body = FORMS.figure('person.body', yield* diveMats('person.body', l => skin(FORMS.geo('person.body', l)))); yield; trunk = FORMS.figure('person.trunk', yield* diveMats('person.trunk', l => skin(FORMS.geo('person.trunk', l)))); yield;
      patch = new THREE.Mesh(gp, skin(gp)); yield; patch.name = 'person.patch'; patch.frustumCulled = false; patch.visible = false; patch.matrixAutoUpdate = false;
      G.add(body, trunk, patch); for (const o of [body, trunk].flatMap(g => g.children).concat(patch)) set.mats.push(o.material);
      patch.material.uniforms.uSwap = trunk.children[0].material.uniforms.uSwap;   // (it comes in with the trunk it closes)
      rug = yield* diveOf(D3_BLANKET(set, K2, F)); yield; const inner = yield* diveOf(D3_INNER(set, K2, F)), lies = Z => (Z > RUG ? Math.max(Z, STAY) : -9), S1 = { dz: 0 };
      more = [person, { update(S, t) { S1.dz = lies(S.dz); rug.update(S1, t); }, load: Z => rug.load(lies(Z)), counts: Z => rug.counts(lies(Z)) }, inner];
      yield; BODY_FAR.own(set.mats);
      // (what lies nearest is drawn first, the lawn and the trees after it: a third of the view is never shaded twice)
      for (const o of [body, trunk].flatMap(g => g.children).concat(patch)) o.renderOrder = -2; set.group.children.find(g => g.name === 'd3:blanket').traverse(o => { o.renderOrder = -1.9; });
      G.traverse(o => { if (o.geometry && !set.prime.includes(o.geometry)) set.prime.push(o.geometry); });
    },
    update(S, t) { for (const p of more) p.update(S, t); },
    // (what lies behind another is not shaded: at most 1.1 of the view, less what the liver covers)
    load(Z) {
      const l = more.flatMap(p => p.load(Z)), sum = l.reduce((a, b) => a + b.share * b.over, 0), c = DIVE.sets[DIVE_CHAIN[DIVE_CHAIN.indexOf(key) + 1]], most = 1.1 * (1 - (c && c.cover ? c.cover(Z, 2.5) : 0));
      if (sum > most) for (const x of l) x.share *= most / sum; return l;
    },
    counts(Z) { const c = { draws: 0, tris: 0, points: 0, segs: 0, glass: 0, models: [] }; for (const p of more) { const q = p.counts(Z); for (const k of ['draws', 'tris', 'points', 'segs', 'glass']) c[k] += q[k]; c.models.push(...(q.models || [])); } return c; },
    // (the distance to the trunk's outline, from below)
    sdf(q) {
      const p = diveFromBody(q), [x, w, z, d, n] = ring(p[1]), inside = Math.pow(Math.abs(p[0] - x) / w, n) + Math.pow(Math.abs(p[2] - z) / d, n) < 1;
      let m = 9; for (let j = -6; j <= 6; j++) for (let i = 0; i < 90; i++) { const e = edge(p[1] + j * .015, i / 90 * 2 * Math.PI); m = Math.min(m, Math.hypot(e[0] - p[0], e[1] - p[1], e[2] - p[2])); }
      return (inside ? -m : m) / U;
    },
    contains(p, r = 0) { return set.sdf(p) + r <= 1e-12; },
    cover(Z, view = 1) { const s = Math.pow(10, L - Z), F = dqRot(DIVE.Q[key], set.F || [0, 0, 0]); return diveDiscCover(Math.hypot(F[0], F[2]) * s, s, view); },
  });
};
