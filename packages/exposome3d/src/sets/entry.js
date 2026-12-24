// entry: a stand-in (src/SPEC.md, section 4, says what it will be).
SETS.entry = K => {
  const set = K.newSet('entry'), f = FX.of(set), A = STAND(K, set), C = EXPO.colours, J = EXPO.join, st = K.smooth || ((a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }), mix = (a, b, x) => a + (b - a) * x;
  const bap = MOL.hero(K, set, 'bap'), body = A.solid(new THREE.IcosahedronGeometry(.42, 5), { col: '#4f8f94', rough: .5, wrap: .3, grain: { tile: 5, scale: 3, bump: .5 }, side: THREE.DoubleSide }), skin = A.beads(1200, { rough: .4 }), dna = A.threads([0, 1].map(k => ({ pts: Array.from({ length: 81 }, (_, i) => { const y = (i / 80 - .5) * 2, a = y * 9 + k * 2.4; return [.12 * Math.cos(a), y, .12 * Math.sin(a)]; }), w: .012, col: C.dna, light: .8 })), { hot: .1 }), lamp = A.glow(1, {});
  for (let i = 0; i < 1200; i++) skin.put(i, ((i % 60) / 59 - .5) * 2, .3, (Math.floor(i / 60) / 19 - .5) * .7, .017, '#c9a06a'); skin.sent();
  return Object.assign(set, {
    params: { entry_slip: 0, entry_dock: 0, entry_free: 0, entry_go: 0, entry_grip: 0, entry_on: 0 },
    mood: { top: '#0c1a1e', low: '#070d10', pool: '#214750', size: .85, up: .1 },
    update(S, t) {
      const s = st(0, 1, S.entry_slip), d = st(0, 1, S.entry_dock), g = st(0, 1, S.entry_go);
      skin.visible = S.entry_dock < .3 && S.entry_slip > .01; body.visible = S.entry_slip > .9 && g < .99; body.position.set(mix(.0, 0, d), mix(-.9, 0, st(.5, 1, S.entry_dock)), -.1); body.scale.setScalar(1 - g);
      dna.visible = g > .01; bap.put(0, mix(.0, 0, s), 0, J.bap.r * mix(1, .4, d) * (1 - .9 * g)); bap.tumble(t);
      lamp.put(0, 0, 0, 0, .3, C.bap, S.entry_on * .8); lamp.sent();
    },
    anchors: { bap: () => [0, .3, 0], ahr: () => [0, .55, 0], pocket: () => [0, 0, 0], dna: () => [0, 0, 0], gene: () => [0, 0, 0] }, labels: [],
    cam: { default: [14, 12, 2.8, 0, 0, 0], bap: J.bap.view, skin: [24, 10, 2.4, 0, 0, 0], receptor: [0, 10, 2.6, 0, 0, 0], pocket: [8, 6, 1.6, 0, 0, 0], free: [-6, 10, 2.8, 0, 0, 0], dna: [0, 8, 2.8, 0, 0, 0], gene: [6, 6, 2.2, 0, 0, 0], join: J.gene.view },
    controls: [],
  });
};
SETS.entry.prep = ms => MODELS.prep('heroes', ms);
