// genome: a stand-in (src/SPEC.md, section 4, says what it will be).
SETS.genome = K => {
  const set = K.newSet('genome'), f = FX.of(set), A = STAND(K, set), C = EXPO.colours, J = EXPO.join, st = K.smooth || ((a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }), mix = (a, b, x) => a + (b - a) * x;
  const G = EXPO.genes(), n = 24, x = c => (c - 11.5) * .088, rods = A.copies(new THREE.CylinderGeometry(1, 1, 1, 12, 1), n, { col: '#6c6a9a', rough: .5, wrap: .3 }), bapG = G.of(EXPO.ids.bap), dots = A.beads(bapG.length, { rough: .4, glow: 2 }), H = ['des', 'zea', 'bap'].map(k => MOL.hero(K, set, k));
  const y = (c, p) => (p / G.len[0] - .5 * G.len[c] / G.len[0]) * 1.7; for (let c = 0; c < n; c++) rods.put(c, x(c), 0, -.2, .02); rods.sent();
  bapG.forEach((g, i) => { if (G.chr[g] < 24) dots.put(i, x(G.chr[g]) + .022 * Math.cos(i), y(G.chr[g], G.pos[g]), -.2 + .022 * Math.sin(i), .0032, C.bap, .9); }); dots.sent();
  rods.geometry.attributes.iPos.needsUpdate = true;
  return Object.assign(set, {
    params: { genome_all: 0, genome_bap: 0, genome_few: 0, genome_casp: 0, genome_two: 0 },
    mood: { top: '#10101c', low: '#08080e', pool: '#2e2c4a', size: .95, up: .08 },
    update(S, t) {
      const e = st(0, 1, S.genome_all); set.group.position.set(0, 0, 0); rods.visible = true; dots.visible = S.genome_bap > .01; dots.material.uniforms.uA.value; dots.geometry.instanceCount = Math.floor(bapG.length * S.genome_bap); dots.children[0] && (dots.children[0].visible = dots.visible);
      H[2].put(0, .62, .2, .16 * st(.1, .5, S.genome_bap)); H[2].tumble(t); H[0].put(...J.pair.des.at, J.pair.des.r, S.genome_two); H[1].put(...J.pair.zea.at, J.pair.zea.r, S.genome_two); H[0].tumble(t); H[1].tumble(t);
    },
    anchors: { core: () => [0, 0, 0], casp: () => [-.5, .1, -.2] }, labels: [],
    cam: { default: [0, 8, 3.2, 0, 0, 0], join: J.gene.view, all: [0, 8, 3.2, 0, 0, 0], casp: [0, 6, 1.4, -.5, .1, 0], pair: J.pair.view },
    controls: [],
  });
};
SETS.genome.prep = ms => MODELS.prep('heroes genes', ms);
