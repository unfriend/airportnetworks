// The finer vessels of the brain's skin behind the cut's edge, as bodies (the way down the brain: src/notes/br_fold.md): the same trees the skin's picture shows there (models/br_skin.py), standing half out of it, so that
// one looks over the edge along a moist fold with its net of vessels, not against a line. They swell out of the picture's own as one comes near and sink again when one looks at the edge from below, where the skin behind it is out of sight.
SETS.br_pia = function (K) {
  const { THREE } = K, smooth = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, set = K.newSet('br_pia'), L = TRIP.level(set, SETS.br_pia.world), M = MODELS.meta('br_pia'), A = n => MODELS.arr('br_pia', n);
  FX.of(set).gain(1, 1, .32, 1).fog(9, .05).uDeep.value = 1;   // (as the skin they lie on: br_fold.js)
  // uPia: how far they have swollen (0 to 1); how much is one unit of the picture, over the lines' own; how far the skin behind the cut runs out of the light, and close to halfway into the dark
  const uPia = { value: new THREE.Vector4(0, 1, 0, 0) }, uSink = { value: 0 }, g = /*cut*/ BR.lines(THREE, { p: A('p'), r: A('r'), n: A('n'), s: A('s'), c: A('c'), step: M.unit });
  const mat = FX.solid(set, { col: '#ffffff', rough: .32, wrap: .30, thin: .5, near: 1, uniforms: { uPia, uSink }, head: BR.LINE + 'uniform highp vec4 uPia; uniform highp float uSink; varying float vBack, vT;', move: 'p.y -= uSink * smoothstep(0.0, 1.0, (-p.z * 0.0125 - 0.132) * 1.25); ' + BR.THICK('0.8', 'uPia.x') + ' vT = thin_; vBack = max(0.0, -p.z) * uPia.y; vCol.rgb = aC.rgb * aC.rgb;',
    body: '{ vec3 r_ = reflect(-V, m.n); float a_ = dot(r_, vec3(-0.300, 0.620, 0.725)) - 1.0, d_ = mix(1.0, 0.30, smoothstep(0.25, 2.6, vBack) * uPia.z); m.col = mix(vec3(0.60, 0.40, 0.34), m.col, 0.35 + 0.65 * vT); m.open = 0.9; m.sun = 0.8; m.emi += m.col * 0.05 + vec3(1.0, 0.95, 0.9) * (0.30 * exp2(220.0 * a_) + 0.05 * exp2(24.0 * a_)) * vT; float e_ = smoothstep(0.5, 3.0, vBack) * uPia.w; m.col *= d_ * (1.0 - e_); m.emi = mix(m.emi * d_, vec3(0.020, 0.012, 0.010), e_); }' });
  g.setIndex(new THREE.BufferAttribute(g.userData.pick(() => 1), 1)); const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.name = 'vessels on the skin'; m.scale.setScalar(M.unit); L.g.add(m);
  BR.free(THREE, set.group); return Object.assign(set, {
    mood: { top: '#2a1b19', low: '#0e0908', pool: '#65443a', size: 1.0 }, params: {},
    update(S) { if (!L.put(S)) return; const lw = L.lw; uSink.value = 500 / M.unit * smooth(-2.76, -3.10, lw);   // (with the skin they lie on: br_fold.js, uLip)
      uPia.value.set(smooth(-2.30, -2.55, lw) * (1 - smooth(-3.16, -3.34, lw)), L.k * M.unit, smooth(-1.9, -2.5, lw), .5 * smooth(-2.62, -2.98, lw)); },
  });
};
SETS.br_pia.world = { unit: 1e-6, at: [0, 0, 0], q: BR.q, lw: [-2.26, -2.30, -3.34, -3.36] };
SETS.br_pia.prep = ms => MODELS.prep('br_pia', ms);
