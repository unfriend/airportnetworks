// The whole brain in the opened skull of both figures, and in glass (models/organs_brain.py; notes/organs.md): the folds under their clear wet skin, the vessels in the furrows, the falx between the halves.
// One shape, read once; each figure has its own place for it (the file's meta: scale, turn, shift, metres of the figure's frame; the shape's points are millimetres).
//   w_skull, m_skull 0 to 1  the cap is off: the brain is there from the first moment on, down to a view of a centimetre (the way's own first level lies on the very same folds from lw -1.0)
// Where the way goes in (the hand's place on the left motor cortex, SITE) the way's own folds lie over these from lw -1.0; from -1.06 on ours sink away under them there. The brain stays in its opened
// head all the way: head, brain and bag lean together (sets/world.js, figureAt) and the skull leaves by growing out of the picture (ways/brain.js, melt).
//   w_glass, m_glass 0 to 1  it glows quietly in the dark glass
SETS.organs_brain = function (K) {
  const { THREE } = K, set = K.newSet('organs_brain'), L = TRIP.level(set, SETS.organs_brain.world); FX.of(set).gain(1, 1, .32, 1).fog(9, .05); let figs = null, forms = null, uDew = null; const SITE = [37.324, 63.690, 1.4455];
  const smooth = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  // the wet skin: two small hard lamps run over the evened form and break up in its fine relief; under it the picture's own colours. Deep between the halves it is a warm dark, never black
  const body = `
if (vD < 1.0) discard;   // (there the way's own folds stand, the same skin, painted by the same rule: sets/br_fold.js; their edge runs out over ours as one comes nearer)
{ vec3 nn = m.n; int k = int(vK + 0.5); float fc0 = max(dot(nn, V), 0.0);
  if (k == 0 || k > 3) { vec3 c = texture2D(uCol1, vUv).rgb; m.col *= c * c; vec2 h = texture2D(uRel, vUv).rg * 2.0 - 1.0; vec3 q1 = dFdx(vP), q2 = dFdy(vP); vec2 u1 = dFdx(vUv), u2 = dFdy(vUv); vec3 a = cross(q2, nn), b = cross(nn, q1), tu = a * u1.x + b * u2.x, tv = a * u1.y + b * u2.y; float iv = inversesqrt(max(max(dot(tu, tu), dot(tv, tv)), 1e-20)); m.n = normalize(nn - (tu * h.x + tv * h.y) * iv * 0.85); }
  float wet = k == 3 ? 0.35 : k == 4 ? 0.45 : k == 5 ? 0.60 : 1.0; bool ves = k == 1 || k == 2; if (ves) m.rough = 0.7; m.open = max(m.open, 0.14 + 0.16 * fc0); m.sun = max(m.sun, 0.14 * fc0 * fc0); m.col *= mix(vec3(1.0, 0.80, 0.78), vec3(1.0), smoothstep(0.1, 0.7, m.open)); m.emi += m.col * vec3(0.055, 0.040, 0.038);
  vec3 wn = normalize(mix(nn, m.n, k == 0 ? 0.80 : k > 3 ? 0.5 : 0.0)), wr = 2.0 * dot(wn, V) * wn - V; float e = 1.0 - max(dot(wn, V), 0.0), a1 = dot(wr, vec3(-0.300, 0.620, 0.725)) - 1.0, a2 = dot(wr, vec3(0.560, 0.300, 0.772)) - 1.0;
  m.emi += vec3(1.0, 0.96, 0.92) * ((ves ? 0.15 * exp2(34.0 * a1) + 0.06 * exp2(30.0 * a2) : mix(0.34 * exp2(210.0 * a1) + 0.10 * exp2(22.0 * a1) + 0.12 * exp2(170.0 * a2), 0.34 * exp2(380.0 * a1) + 0.055 * exp2(30.0 * a1) + 0.13 * exp2(240.0 * a2), uDew)) * (0.75 + 2.0 * e * e * e) * wet * smoothstep(0.03, 0.16, m.col.g) * smoothstep(0.15, 0.65, m.open) * (1.0 - 0.8 * uGlass));
  if (uGlass > 0.0) { float r = 1.0 - max(dot(m.n, V), 0.0); m.emi = mix(m.emi, m.emi * 0.35 + (k == 1 ? vec3(1.0, 0.16, 0.09) : k == 2 ? vec3(0.22, 0.26, 0.9) : vec3(1.0, 0.66, 0.58)) * (0.030 + 0.30 * r * r * r + 0.05 * (1.0 - m.open)), uGlass); m.col *= 1.0 - 0.74 * uGlass; }
  m.col = mix(m.col, vec3(0.80, 0.90, 1.0) * dot(m.col, vec3(0.45, 0.45, 0.10)), uGrey); m.emi = mix(m.emi, vec3(0.80, 0.90, 1.0) * dot(m.emi, vec3(0.45, 0.45, 0.10)), uGrey); }`;
  function made() {
    if (figs || !lateFile('organs_brain')) return figs; const D = MODELS.meta('organs_brain'), G = MODELS.geo('organs_brain', 'brain'), like = n => { const b = new THREE.BufferGeometry(); for (const q in G.attributes) b.setAttribute(q, G.attributes[q]); b.userData = Object.assign({}, G.userData); b.setIndex(new THREE.BufferAttribute(MODELS.arr('organs_brain', n), 1)); b.boundingSphere = G.boundingSphere; return b; }; forms = [G, like('far'), like('clear')];
    const pic = (n, a) => { const t = MODELS.tex('organs_brain', n); t.anisotropy = a; return t; }, uCol1 = { value: pic('col', 8) }, uRel = { value: pic('rel', 4) }; uDew = { value: 0 };
    return figs = ['w', 'm'].map(k => {
      const g = new THREE.Group(), inn = new THREE.Group(), share = { value: 1 }, uGlass = { value: 0 }, uHole = { value: 0 }, P = D[k], R = P.turn, s = P.scale / 1000; L.g.add(g); g.add(inn); inn.matrixAutoUpdate = false; inn.matrix.set(...[0, 1, 2].flatMap(i => [R[i][0] * s, R[i][1] * s, R[i][2] * s, P.shift[i]]), 0, 0, 0, 1);
      const o = MODELS.geo('organs_brain', 'dura_' + k), skin = (geo, uHole) => FX.solid(set, { geo, uv: true, near: 1, soft: true, part: share, wrap: .30, thin: .7, uniforms: { uCol1, uRel, uGlass, uHole, uDew, uGrey: SETS.organs.grey }, head: '\n#ifdef attribute\nattribute vec4 aKind;\n#endif\nflat varying float vK; varying highp float vD; uniform float uGlass, uHole, uDew, uGrey;', fhead: 'uniform sampler2D uCol1, uRel;', move: `vK = aKind.x; vD = 9.0; if (uHole > 0.0) { float d = distance(p, vec3(${SITE.map(x => x.toFixed(3))})); vD = d / uHole; p -= normalize(p) * 1.5 * smoothstep(1.05, 1.0, vD); }`, body }), m = new THREE.Mesh(forms[1], skin(G, uHole)), bag = new THREE.Mesh(o, skin(o, { value: 0 })); inn.add(bag); bag.frustumCulled = false; bag.name = 'dura ' + k; m.frustumCulled = false; m.name = 'brain ' + k; inn.add(m); return { k, g, m, bag, share, uGlass, uHole };
    });
  }
  return Object.assign(set, {
    mood: { top: '#3a3230', low: '#141011', pool: '#6a5348', size: 1.4 }, params: { w_skull: 0, m_skull: 0, w_glass: 0, m_glass: 0, organs_brain_a: 1 }, anchors: { origin: [0, 0, 0] }, labels: [],
    update(S) {
      if (!L.put(S) || !made()) return; WINGS.send('organs_brain', set.group); if (!WINGS.sent('organs_brain')) { for (const F of figs) F.g.visible = false; return; } const V = TRIP.view; uDew.value = smooth((-.72 - V.lw) / .26);   // (on the card before it is shown; the shine: soft and broad from a step away, small wet points close to, as the way's own folds have them)
      for (const F of figs) { const r = ROOT[F.k], open = S[F.k + '_skull'] || 0, glass = S[F.k + '_glass'] || 0; F.g.visible = r.on > 0 && (open > .001 || glass > .001); if (!F.g.visible) continue; figureAt(F.k, F.g); F.share.value = r.on; F.uGlass.value = Math.min(1, glass * 7); F.bag.visible = open > .001 && glass < .5; if (V.who === F.k) { { const now = performance.now(); V.ticks = (V.ticks || 0) + 1; F.up = V.ticks - (V.foldsAt || -99) < 9 ? Math.min(1, (F.up || 0) + Math.min(.1, (now - (F.upAt || now)) / 500)) : 0; F.upAt = now; } V.brim = V.organ === 'brain' ? 66 * smooth((-1.06 - V.lw) / .12) * smooth(F.up) : 0; F.uHole.value = Math.max(0, V.brim - .8); } else F.uHole.value = 0; { const own = V.organ === 'brain' && V.who === F.k, inside = own && V.lw < (F.fine ? -.62 : -.68); F.fine = inside; F.m.geometry = forms[inside ? 0 : glass > .999 && !(own && V.lw < -.3) ? 2 : 1]; } }
    },
  });
};
SETS.organs_brain.world = { unit: 1, at: [0, 0, 0], lw: [2.2, 1.6, -2.1, -2.25] };
