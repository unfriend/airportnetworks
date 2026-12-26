// The whole brain in the opened skull of both figures, and in glass (models/organs_brain.py; notes/organs.md): the folds under their clear wet skin, the vessels in the furrows, the falx between the halves.
// One shape, read once; each figure has its own place for it (the file's meta: scale, turn, shift, metres of the figure's frame; the shape's points are millimetres).
//   w_skull, m_skull 0 to 1  the cap is off: the brain is there from the first moment on, down to a view of a centimetre (the way's own first level lies on the very same folds from lw -1.0)
// Where the way goes in (the hand's place on the left motor cortex, SITE) the way's own folds lie over these from lw -1.0; from -1.06 on ours sink away under them there, and with them we turn upright
// about SITE as one comes near (NOD: axis in the figure's frame, degrees; the brain's own builder's numbers, sets/br_*.js).
//   w_glass, m_glass 0 to 1  it glows quietly in the dark glass
SETS.organs_brain = function (K) {
  const { THREE } = K, set = K.newSet('organs_brain'), L = TRIP.level(set, SETS.organs_brain.world); FX.of(set).gain(1, 1, .32, 1).fog(9, .05); let figs = null, forms = null; const SITE = [37.324, 63.690, 1.4455], NOD = { w: [-.7898, -.0252, .6129, 8.28], m: [-.5266, .5935, -.6087, 5.52] };
  const smooth = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  // the wet skin: two small hard lamps run over the evened form and break up in its fine relief; under it the picture's own colours. Deep between the halves it is a warm dark, never black
  const body = `
if (vD < 1.0) discard;   // (under the way's own folds nothing of ours is left)
{ vec3 nn = m.n; int k = int(vK + 0.5); float fc0 = max(dot(nn, V), 0.0);
  if (k == 0 || k > 3) { vec3 c = texture2D(uCol1, vUv).rgb; m.col *= c * c; vec2 h = texture2D(uRel, vUv).rg * 2.0 - 1.0; vec3 q1 = dFdx(vP), q2 = dFdy(vP); vec2 u1 = dFdx(vUv), u2 = dFdy(vUv); vec3 a = cross(q2, nn), b = cross(nn, q1), tu = a * u1.x + b * u2.x, tv = a * u1.y + b * u2.y; float iv = inversesqrt(max(max(dot(tu, tu), dot(tv, tv)), 1e-20)); m.n = normalize(nn - (tu * h.x + tv * h.y) * iv * 0.85); }
  float wet = k == 3 ? 0.35 : k == 4 ? 0.45 : k == 5 ? 0.60 : 1.0; bool ves = k == 1 || k == 2; if (ves) m.rough = 0.7; m.open = max(m.open, 0.14 + 0.16 * fc0); m.sun = max(m.sun, 0.14 * fc0 * fc0); m.col *= mix(vec3(1.0, 0.80, 0.78), vec3(1.0), smoothstep(0.1, 0.7, m.open)); m.emi += m.col * vec3(0.055, 0.040, 0.038);
  vec3 wn = normalize(mix(nn, m.n, k == 0 ? 0.80 : k > 3 ? 0.5 : 0.0)), wr = 2.0 * dot(wn, V) * wn - V; float e = 1.0 - max(dot(wn, V), 0.0), a1 = dot(wr, vec3(-0.300, 0.620, 0.725)) - 1.0, a2 = dot(wr, vec3(0.560, 0.300, 0.772)) - 1.0;
  m.emi += vec3(1.0, 0.96, 0.92) * ((ves ? 0.15 * exp2(34.0 * a1) + 0.06 * exp2(30.0 * a2) : 1.05 * exp2(460.0 * a1) + 0.045 * exp2(40.0 * a1) + 0.32 * exp2(300.0 * a2)) * (0.75 + 2.0 * e * e * e) * wet * smoothstep(0.15, 0.65, m.open) * (1.0 - 0.8 * uGlass));
  if (uGlass > 0.0) { float r = 1.0 - max(dot(m.n, V), 0.0); m.emi = mix(m.emi, m.emi * 0.35 + (k == 1 ? vec3(1.0, 0.16, 0.09) : k == 2 ? vec3(0.22, 0.26, 0.9) : vec3(1.0, 0.66, 0.58)) * (0.030 + 0.30 * r * r * r + 0.05 * (1.0 - m.open)), uGlass); m.col *= 1.0 - 0.74 * uGlass; } }`;
  function made() {
    if (figs || !lateFile('organs_brain')) return figs; const D = MODELS.meta('organs_brain'), G = MODELS.geo('organs_brain', 'brain'), like = n => { const b = new THREE.BufferGeometry(); for (const q in G.attributes) b.setAttribute(q, G.attributes[q]); b.userData = Object.assign({}, G.userData); b.setIndex(new THREE.BufferAttribute(MODELS.arr('organs_brain', n), 1)); b.boundingSphere = G.boundingSphere; return b; }; forms = [G, like('far'), like('clear')];
    const pic = (n, a) => { const t = MODELS.tex('organs_brain', n); t.anisotropy = a; return t; }, uCol1 = { value: pic('col', 8) }, uRel = { value: pic('rel', 4) };
    return figs = ['w', 'm'].map(k => {
      const g = new THREE.Group(), nod = new THREE.Group(), inn = new THREE.Group(), share = { value: 1 }, uGlass = { value: 0 }, uHole = { value: 0 }, P = D[k], R = P.turn, s = P.scale / 1000; L.g.add(g); g.add(nod); nod.add(inn); const at = P.shift.map((v, i) => v + s * (R[i][0] * SITE[0] + R[i][1] * SITE[1] + R[i][2] * SITE[2])), axis = new THREE.Vector3(...NOD[k].slice(0, 3)).normalize(); inn.matrixAutoUpdate = false; inn.matrix.set(...[0, 1, 2].flatMap(i => [R[i][0] * s, R[i][1] * s, R[i][2] * s, P.shift[i]]), 0, 0, 0, 1);
      const o = MODELS.geo('organs_brain', 'dura_' + k), skin = (geo, uHole) => FX.solid(set, { geo, uv: true, near: 1, soft: true, part: share, wrap: .30, thin: .7, uniforms: { uCol1, uRel, uGlass, uHole }, head: '\n#ifdef attribute\nattribute vec4 aKind;\n#endif\nflat varying float vK; varying highp float vD; uniform float uGlass, uHole;', fhead: 'uniform sampler2D uCol1, uRel;', move: `vK = aKind.x; vD = 9.0; if (uHole > 0.0) { float d = distance(p, vec3(${SITE.map(x => x.toFixed(3))})); vec3 c_ = vec3(-2.450, 16.189, 3.822); float r_ = 39.0 * uHole; p = c_ + (p - c_) * (1.0 - 0.24 * smoothstep(r_ + 2.0, r_ - 4.0, d)); vD = d / (r_ - 4.0); }`, body }), m = new THREE.Mesh(forms[1], skin(G, uHole)), bag = new THREE.Mesh(o, skin(o, { value: 0 })), still = new THREE.Group(); still.matrixAutoUpdate = false; still.matrix.copy(inn.matrix); still.add(bag); g.add(still); bag.frustumCulled = false; bag.name = 'dura ' + k; m.frustumCulled = false; m.name = 'brain ' + k; inn.add(m); return { k, g, m, bag, nod, at, axis, share, uGlass, uHole };
    });
  }
  return Object.assign(set, {
    mood: { top: '#3a3230', low: '#141011', pool: '#6a5348', size: 1.4 }, params: { w_skull: 0, m_skull: 0, w_glass: 0, m_glass: 0, organs_brain_a: 1 }, anchors: { origin: [0, 0, 0] }, labels: [],
    update(S) {
      if (!L.put(S) || !made()) return; const V = TRIP.view;
      for (const F of figs) { const r = ROOT[F.k], open = S[F.k + '_skull'] || 0, glass = S[F.k + '_glass'] || 0; F.g.visible = r.on > 0 && (open > .001 || glass > .001); if (!F.g.visible) continue; figureAt(F.k, F.g); F.share.value = r.on; F.uGlass.value = Math.min(1, glass * 7); F.bag.visible = open > .001 && glass < .5; { const e = smooth((-1.15 - V.lw) / .95); F.uHole.value = V.lw < -1.06 && V.who === F.k && V.organ === 'brain' ? 1 + smooth((-1.12 - V.lw) / .38) : 0; if (e !== F.e) { F.e = e; F.nod.quaternion.setFromAxisAngle(F.axis, -e * NOD[F.k][3] * Math.PI / 180); F.nod.position.set(...F.at).applyQuaternion(F.nod.quaternion).multiplyScalar(-1); F.nod.position.x += F.at[0]; F.nod.position.y += F.at[1]; F.nod.position.z += F.at[2]; } } { const inside = V.organ && V.who === F.k && V.lw < (F.fine ? -.22 : -.28); F.fine = inside; F.m.geometry = forms[inside ? 0 : glass > .999 ? 2 : 1]; } }
    },
  });
};
SETS.organs_brain.world = { unit: 1, at: [0, 0, 0], lw: [2.2, 1.6, -2.45, -2.6] };
