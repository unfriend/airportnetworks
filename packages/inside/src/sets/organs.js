// STAND-IN (the organs' builder replaces this file whole): a coloured ball at each organ's SITE. Params: SPEC.md, section 3; where each figure stands: ROOT (world.js).
SETS.organs = function (K) {
  const { THREE } = K, set = K.newSet('organs'), L = TRIP.level(set, SETS.organs.world), fig = {}, SHOW = { liver: ['#7a2a20', .075], heart: ['#a03028', .05], nose: ['#c98b86', .02], brain: ['#c9a79a', .07], muscle: ['#a8453c', .035] };
  FX.of(set).gain(1, .9, .8);
  for (const w of ['w', 'm']) { const g = fig[w] = new THREE.Group(); for (const k in SHOW) { const [c, r] = SHOW[k], s = FITS[w].site[k], m = new THREE.Mesh(new THREE.SphereGeometry(r, 40, 24), FX.solid(set, { col: c, rough: .35, coat: .5, grain: { tile: 3, scale: 26, bump: .3, col: .25 }, near: 1 })); m.position.set(s[0], s[1], s[2] - r); g.add(m); } L.g.add(g); }
  return Object.assign(set, {
    mood: { top: '#2a2d33', low: '#1c1e22', pool: '#5b6068', size: 1.4 }, params: { organs_a: 1, org_pick: 0, org_lift: 0 },
    update(S) { if (!L.put(S)) return; for (const w of ['w', 'm']) { const g = fig[w]; g.visible = ROOT[w].on > .5 && Math.max(S[w + '_open'], S[w + '_glass'], S[w + '_head'], S[w + '_skull'], S[w + '_arm']) > .02; if (g.visible) figureAt(w, g); } },
  });
};
SETS.organs.world = { unit: 1, at: [0, 0, 0], lw: [.9, .8, -1.5, -1.8] };
