// All the way in 3, body: the person on the blanket (data/person.bin; src/models/person.mjs, src/notes/S4-person.md), with the
// blanket and its things (D3_BLANKET) and what lies under the wall (D3_INNER).
//
// The figure is two models that change level together: person.body (head, arms, legs, the jumper: never glass) and person.trunk
// (shirt, belly, shorts), whose finest level is open over the liver; person.lid is the piece out of the opening. What happens to
// them, all of it from Z alone but the breath:
//   Z 1.95 to .3     born flat out of the grass (figure().at), a level finer three times (Z 1.6, .92, .55)
//   .02 to -.20      the trunk turns to glass: its skin and cloth thin out to a veil that is thickest at the edges
//   -.34 to -.50     the lid's veil goes
//   -.42 to -.56     the glass closes from the ends towards the opening and is skin again
//   -1.02 to -1.22   the whole figure is let go from outside in (D3.leave, uGone), the blanket with it: all of it is past the closing haze. The skin round
//                    the opening stays (or the wall's ring would hang in the air with the liver's ball under it) until the ring itself has grown past the edge, -1.62
// Glass is drawn as ONE layer: the trunk still writes its depth, and its faces stand in the file in the order they hide each other (person.mjs, nearFirst),
// so of two faces behind each other only the nearer shows. It is a mesh of its own over the same data, so nothing is made on the way.
//
// One program for all that is wet or shiny in this picture: the person, the blanket's things (blanket.js) and what lies in the body (inner.js, and liver.js
// while the liver is whole) take this very text, and only their uniforms differ (bodyWet). uHow: x 1 for all but the person, y how far the
// baked sun has gone, z the strength of the grain's tone (under 0: each corner's own); of the person z is how far the clothes have sunk into the skin.
const BODY_AIR = `uniform vec3 uAx, uAy, uAz, uHow; uniform float uAir;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  vec2 b = vec2(dot(p, uAx), dot(p, uAy)), c = (b - vec2(0.045, 0.110)) * vec2(6.2, 5.0);
  p += uAz * (uAir * exp(-dot(c, c)) * smoothstep(-0.10, 0.06, dot(p, uAz)));
  vBake.w = min(vKind.z / 340.0, 0.28);
  if (uHow.x > 0.5) { if (uHow.z >= 0.0) vBake.w = uHow.z; vBake.y = mix(vBake.y, 0.8, uHow.y); return; }
  vBake.w *= min(uGrainA / 0.35, 1.0);
  // (shirt and shorts sink into the skin before their edges are let go: the shirt's hem hung there as a loose strip, in your room above all)
  if (vKind.x > 4.5) p -= uAz * (0.05 * uHow.z);
  // (the wall's cut edge comes with the opening: while the lid is on, its rim would glint through the seam)
  if (vKind.x + 1.0 - vKind.w < 0.1 && uZ > -0.3) p = vec3(0.0);
  // (skin in the shade is warm: the light has come through it and off the cloth beside it)
  if (vKind.x < 1.5) vCol.rgb *= mix(vec3(1.22, 1.03, 0.90), vec3(1.0), smoothstep(0.0, 0.7, vBake.y));
}`;
// (the grain's tone and gloss by each vertex's own strength, vBake.w: a lens and a button have none)
const BODY_SKIN = 'void d3Body(inout Surf s, vec3 L) { s.alb *= 1.0 + vBake.w * (d3G.z - 0.5); s.rough += (d3G.w - 0.5) * vBake.w; }\n';
// The same as glass: of the lit skin a veil is left (little in front, more at the edges) and all of its sheen. How much is
// worked out at the corners (vGl.x; y the rest of 1): it changes slowly, and a pixel then pays no more than skin's limit.
const BODY_GLASS_AIR = BODY_AIR.replace('void d3Move', 'varying vec2 vGl; uniform vec4 uGl; uniform vec2 uVeil;\nvoid d3Move').replace(/}$/, `  mat3 A = mat3(uCI) * mat3(modelMatrix); vec3 v = normalize((uCI * vec4(cameraPosition, 1.0)).xyz - A * p);
  float e = 1.0 - max(dot(normalize(A * n), v), 0.0), far = length((b - uGl.xy) * uGl.zw); vGl.y = uVeil.x * (1.0 - smoothstep(0.80, 1.16, far));
  vKind.y = max(vKind.y, 0.8 * vGl.y); vGl.y *= 0.93 - 0.55 * e * e;
  // (a cloth's inner side is no second layer: it is not there while its outer side is glass)
  float in1 = vKind.w; vKind.y *= 1.0 - in1 * uVeil.x; vGl.y = mix(vGl.y, uVeil.x * (1.0 - smoothstep(1.5, 1.9, far)), in1);
  if (vKind.x > 7.5) vCol.rgb = mix(vCol.rgb, vec3(0.79, 0.72, 0.56), smoothstep(0.0, 0.3, vGl.y));   // (a button is glass as its shirt is)
  vGl.x = 1.0 - vGl.y; vCol.rgb *= vGl.x;
}`);
const BODY_GLASS = BODY_SKIN + `varying vec2 vGl; uniform vec2 uVeil;
vec4 d3Thin(vec3 c) {
  c = mix(c, vFar.rgb * vGl.x, d3Hz.x);
  c = uFin > 0.5 ? d3Curve(c + 0.12 * vGl.y) - 0.4234 * vGl.y : min(c, vec3(8.0));
  return vec4(c, vGl.x) * (d3Hz.y * uVeil.y);
}
`;
// (morph: the one text wants every level to have a coarser surface to come from; where the file has none, uMorph is held at 1)
const bodyWet = (geo, uniforms) => D3.mat('wet', { geo, grain: true, leave: true, morph: true, move: BODY_AIR, body: BODY_SKIN, uniforms: Object.assign({ uAx: { value: new THREE.Vector3(1, 0, 0) }, uAy: { value: new THREE.Vector3(0, 1, 0) }, uAz: { value: new THREE.Vector3(0, 0, 1) }, uAir: { value: 0 }, uHow: { value: new THREE.Vector3(1, 0, -1) } }, geo.attributes.aFrom ? null : { uMorph: { get value() { return 1; }, set value(v) {} } }, uniforms) });
SETS.body = function (K) {
  const { THREE } = K, set = K.newSet('body'), key = 'body', L = ZL('size_person'), U = ZF('size_person') / 2, PX = [354, 151, 30, 10], WIDE = 1.7 / U, FO = PL.body.Fo;
  const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, mix = (a, b, f) => a + (b - a) * f;
  // the hand-overs' places on the fall
  const GLASS = [.02, -.20], LID = [-.34, -.50], SHUT = [-.42, -.56], LEAVE = [-1.02, -1.22, 9, 4], GONE = -1.62, LIMBS = -1.2;   // (GONE, LIMBS: the trunk, and head, arms and legs: past the edge by then, whichever way you look)
  // the trunk's outline at a height y of P: [centre x, half breadth, middle z, half depth, exponent] (test D's distance)
  const ring = y => { const T = PL.body.stations, h = y + .877; let i = 0; while (i < T.length - 2 && h < T[i + 1][0]) i++; const f = sm(T[i][0], T[i + 1][0], h), [w, a, b] = [1, 2, 3].map(k => T[i][k] + (T[i + 1][k] - T[i][k]) * f); return [.030, w, (a + b) / 2, (a - b) / 2, PL.body.exponent ? PL.body.exponent(h) : 2.4]; };
  const edge = (y, a) => { const [x, w, z, d, n] = ring(y), c = Math.cos(a), s = Math.sin(a); return [x + w * Math.sign(c) * Math.pow(Math.abs(c), 2 / n), y, z + d * Math.sign(s) * Math.pow(Math.abs(s), 2 / n)]; };
  let own = null, trio, body, trunk, glass, lid, more = [];
  const V = v => new THREE.Vector3(...v), wide = Z => DIVE_PX * WIDE * Math.pow(10, L - Z), level = Z => { const w = wide(Z); if (w < PX[3] * 2 / 3) return -1; const i = PX.findIndex(p => w >= p); return i < 0 ? 3 : i; };
  // what they share: the body's axes (for the glass's edge and the breath), the light in skin, the grain
  const N = { uAx: { value: V([1, 0, 0]) }, uAy: { value: V([0, 1, 0]) }, uAz: { value: V([0, 0, 1]) }, uGl: { value: new THREE.Vector4(0, 0, 1, 1) }, uAir: { value: 0 }, uHow: { value: V([0, 0, 0]) }, uGone: { value: 1e4 }, uWrapA: { value: V([.77, .88, .92]) }, uWrapB: { value: V([.23, .12, .08]) }, uGrainK: { value: 42.5 }, uGrainA: { value: .35 }, uGround: { value: new THREE.Vector4(.108, .176, .042, 1) } };
  const skin = geo => bodyWet(geo, N);
  function thin(geo, uniforms) {
    const m = D3.mat('wet', { geo, grain: true, move: BODY_GLASS_AIR, body: BODY_GLASS, uniforms: Object.assign({}, N, uniforms) }), line = 'gl_FragColor = d3FinO(d3Light(s, V));';
    if (!m.fragmentShader.includes(line)) throw new Error('dive3 body: look.js ends its pixels another way now, and the glass with it');
    m.fragmentShader = m.fragmentShader.replace(line, 'gl_FragColor = d3Thin(d3Light(s, V));'); m.name = 'd3-skin-glass';
    m.transparent = true; m.premultipliedAlpha = true; m.depthWrite = true; return m;
  }
  const glassy = Z => Z < GLASS[0] && Z > SHUT[1], lidOn = Z => level(Z) === 0 && Z > LID[1], tris = (n, k) => { const g = FORMS.geo(n, k); return (g.index ? g.index.count : g.attributes.position.count) / 3; };
  const person = {
    update(S, t) {
      const Z = S.dz, w = wide(Z), k = level(Z), see = glassy(Z), o1 = Math.min(1, Math.max(0, (Z - SHUT[0]) / (SHUT[1] - SHUT[0]))), out = .6 * o1 + .4 * sm(0, 1, o1), near = sm(GLASS[0], GLASS[1], Z);
      body.visible = Z > LIMBS; trunk.visible = Z > GONE; if (body.visible) body.at(Z, w); if (trunk.visible) trunk.at(Z, w); N.uGone.value = D3.leave(Z, ...LEAVE); N.uHow.value.z = sm(-.98, -1.16, Z);
      const M = trunk.children[0]; glass.visible = see && M.visible; if (see) M.visible = false; lid.visible = lidOn(Z); lid.renderOrder = near < 1 ? 3 : 4;   // (first while a lining behind it still fades)
      lid.material = lid.userData[see ? 'thin' : 'skin'];
      for (const m of trio) { m.uniforms.uMorph.value = M.material.uniforms.uMorph.value; m.uniforms.uBorn.value = 1; }
      // the glass: an oval from the rib arch's top to the groin, opening from the belly outwards; it closes about the opening
      const o = N.uGl.value, a = mix(mix(.125, .165, near), .030, out), b = mix(mix(.15, .215, near), .030, out);
      o.set(mix(.030, FO[0], out) - FO[0], mix(.190, FO[1], out) - FO[1], 1 / a, 1 / b);
      glass.material.uniforms.uVeil.value.set(near * (1 - .45 * out), 1); lid.userData.thin.uniforms.uVeil.value.set(near, 1 - sm(LID[0], LID[1], Z));
      N.uGrainA.value = mix(.35, .09, sm(-.45, -.95, Z));   // (the grain is a skin's at arm's length: nearer it would be leather, and the weave a waffle)
      N.uAir.value = .004 / U * sm(-.3, -.12, Z) * sm(1.0, .7, Z) * (.5 - .5 * Math.cos(t * 2 * Math.PI / 4.4));
    },
    load(Z) { return Z > GONE && level(Z) >= 0 ? [{ family: 'wet', share: Math.min(.5, .1 * Math.pow(10, .3 - Z)), over: 1.2, ops: D3.ops(glassy(Z) ? glass.material : trunk.children[0].material).f, name: 'person' }] : []; },
    counts(Z) {
      const k = level(Z), w = wide(Z), c = { draws: 0, tris: 0, points: 0, segs: 0, glass: glassy(Z) ? .2 : 0, models: [{ name: 'person.body', px: w, level: Z > LIMBS ? k : -1, levels: PX.map((px, l) => ({ px, tris: tris('person.body', l) })), here: Z > LIMBS }] };
      if (k >= 0) for (const [f, on] of [[body, Z > LIMBS], [trunk, Z > GONE]]) if (on) { const q = f.count(Z, w); c.draws += q.draws; c.tris += q.tris; }
      if (lidOn(Z)) { c.draws++; c.tris += tris('person.lid', 0); }
      return c;
    },
  };
  return Object.assign(set, {
    L, Lkey: 'size_person', child: diveChild(key), files: ['person', 'organs', 'blanket'], far: 'person.far', prime: [], labels: [],
    *build(K2, F) {
      const G = set.group, g0 = FORMS.geo('person.trunk', 0), gl = FORMS.geo('person.lid', 0);
      // (a direction of P as the content has it; times U: metres from the focus along it)
      N.uAx.value.copy(V(diveRotP([U, 0, 0]))); N.uAy.value.copy(V(diveRotP([0, U, 0]))); N.uAz.value.copy(V(diveRotP([0, 0, 1])));
      body = FORMS.figure('person.body', yield* diveMats('person.body', l => skin(FORMS.geo('person.body', l)))); yield; trunk = FORMS.figure('person.trunk', yield* diveMats('person.trunk', l => skin(FORMS.geo('person.trunk', l)))); yield;
      const veil = () => ({ uVeil: { value: new THREE.Vector2(0, 1) } }), mesh = (g, m, name) => { const o = new THREE.Mesh(g, m); o.name = name; o.frustumCulled = false; o.visible = false; o.matrixAutoUpdate = false; G.add(o); return o; };
      G.add(body, trunk); glass = mesh(g0, thin(g0, veil()), 'person.glass'); yield; lid = mesh(gl, skin(gl), 'person.lid'); yield; lid.userData = { skin: lid.material, thin: thin(gl, veil()) }; lid.userData.alt = [lid.userData.thin]; yield;   // (alt: what it is drawn with too, sent to the card with it)
      trio = [glass.material, lid.userData.thin, lid.userData.skin]; for (const m of trio) m.uniforms.uMelt = trunk.children[0].material.uniforms.uMelt;   // (the lid comes in with the trunk it closes)
      glass.renderOrder = lid.renderOrder = 4;   // over what lies in the body
      own = [body, trunk].flatMap(g => g.children).concat(glass, lid); for (const o of own) set.mats.push(o.material); set.mats.push(lid.userData.thin);
      more = [person]; more.push(yield* diveOf(D3_BLANKET(set, K2, F))); yield; more.push(yield* diveOf(D3_INNER(set, K2, F))); G.traverse(o => { if (o.geometry && !set.prime.includes(o.geometry)) set.prime.push(o.geometry); });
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
