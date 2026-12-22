// All the way in 3, body: the person on the blanket (data/person.bin; src/models/person.mjs, src/notes/S4-person.md): the
// figure in two parts (what turns to glass later: person.trunk; what never does: person.body) and the window's lid, with
// the blanket (D3_BLANKET) and what lies under the wall (D3_INNER). The models in their places only: the opening, the glass
// and the breath come with the scene's next stage.
SETS.body = function (K) {
  const U = ZF('size_person') / 2;
  // the trunk's outline at a height y of P: [centre x, half breadth, middle z, half depth, exponent]
  const ring = y => { const T = PL.body.stations, h = y + .877; let i = 0; while (i < T.length - 2 && h < T[i + 1][0]) i++; const f = stSm(T[i][0], T[i + 1][0], h), [w, a, b] = [1, 2, 3].map(k => T[i][k] + (T[i + 1][k] - T[i][k]) * f); return [.030, w, (a + b) / 2, (a - b) / 2, PL.body.exponent ? PL.body.exponent(h) : 2.4]; };
  const edge = (y, a) => { const [x, w, z, d, n] = ring(y), c = Math.cos(a), s = Math.sin(a); return [x + w * Math.sign(c) * Math.pow(Math.abs(c), 2 / n), y, z + d * Math.sign(s) * Math.pow(Math.abs(s), 2 / n)]; };
  return stStand(K, 'body', { files: ['person', 'organs'], far: 'person.far',
    // (the distance to the trunk's outline, from below: enough for test D)
    sdf(q) {
      const p = diveFromBody(q), [x, w, z, d, n] = ring(p[1]), inside = Math.pow(Math.abs(p[0] - x) / w, n) + Math.pow(Math.abs(p[2] - z) / d, n) < 1;
      let m = 9; for (let j = -6; j <= 6; j++) for (let i = 0; i < 90; i++) { const e = edge(p[1] + j * .015, i / 90 * 2 * Math.PI); m = Math.min(m, Math.hypot(e[0] - p[0], e[1] - p[1], e[2] - p[2])); }
      return (inside ? -m : m) / U;
    },
    parts(F, L, set) {
      // the whole figure's width decides both parts' levels, so they change together
      const size = 1.7 / U, wide = Z => 2 * DIVE_PX * size * Math.pow(10, L - Z), share = Z => Math.min(.5, .1 * Math.pow(10, .3 - Z)), OPEN = -.42;
      const skin = geo => D3.mat('wet', { geo, grain: true, uniforms: { uWrapA: { value: new THREE.Vector3(.77, .88, .92) }, uWrapB: { value: new THREE.Vector3(.23, .12, .08) }, uGrainK: { value: 42.5 }, uGrainA: { value: .35 } } });
      const own = ['person.body', 'person.trunk'].map(n => FORMS.figure(n, l => skin(FORMS.geo(n, l)))), lid = new THREE.Mesh(FORMS.geo('person.lid', 0), skin(FORMS.geo('person.lid', 0)));
      lid.frustumCulled = false; lid.name = 'person.lid'; for (const g of [...own, lid]) set.group.add(g); let at = -1;
      const here = Z => Z > -1.9, lidOn = (Z, k) => k === 0 && Z > OPEN, level = Z => { const T = own[0].children.length, P = PX, w = wide(Z); for (let i = 0; i < T; i++) if (w >= P[i]) return i; return -1; }, tris = (n, k) => { const g = FORMS.geo(n, k); return (g.index ? g.index.count : g.attributes.position.count) / 3; };
      const PX = [354, 151, 30, 10];
      const person = {
        update(S) { const Z = S.dz, w = wide(Z); for (const g of own) { g.visible = here(Z); if (g.visible) at = g.at(Z, w); } const m = own[1].children[0].material.uniforms; lid.visible = here(Z) && lidOn(Z, at); lid.material.uniforms.uMorph.value = m.uMorph.value; lid.material.uniforms.uBorn.value = 1; },
        load(Z) { return here(Z) && level(Z) >= 0 ? [{ family: 'wet', share: share(Z), over: 1.2, ops: D3.ops(lid.material).f, name: 'person' }] : []; },
        counts(Z) { const k = level(Z), on = here(Z) && k >= 0; return { draws: on ? 2 + lidOn(Z, k) : 0, tris: on ? tris('person.body', k) + tris('person.trunk', k) + (lidOn(Z, k) ? tris('person.lid', 0) : 0) : 0, points: 0, segs: 0, glass: 0, models: [{ name: 'person.body', px: wide(Z), level: k, levels: PX.map((px, l) => ({ px, tris: tris('person.body', l) })), here: here(Z) }] }; },
      };
      return [person, D3_BLANKET(set, K, F), D3_INNER(set, K, F)];
    } });
};
