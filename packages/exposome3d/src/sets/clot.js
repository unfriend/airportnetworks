// clot: a stand-in (src/SPEC.md, section 4, says what it will be).
SETS.clot = K => {
  const set = K.newSet('clot'), f = FX.of(set), A = STAND(K, set), C = EXPO.colours, J = EXPO.join, st = K.smooth || ((a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }), mix = (a, b, x) => a + (b - a) * x;
  const H = ['heparin5', 'ee', 'dye', 'clobazam'].map(k => MOL.hero(K, set, k)), J4 = [J.four.heparin, J.four.ee, J.four.dye, J.four.clobazam], R = (() => { let s = 5; return () => (s = (s * 16807) % 2147483647) / 2147483647; })(), n = 90, net = A.threads(Array.from({ length: n }, () => { const a = [R() * 2 - 1, R() * .9 - .75, R() * 1.2 - .6], d = [R() - .5, (R() - .5) * .5, R() - .5]; return { pts: Array.from({ length: 9 }, (_, i) => [0, 1, 2].map(c => a[c] + d[c] * i / 4 + .04 * Math.sin(i + c + a[0] * 9))), w: .009, col: '#e9d6b8', light: .5 }; }), { minPx: 1 });
  const cells = A.copies(new THREE.TorusGeometry(.07, .035, 12, 28), 40, { col: C.blood, rough: .4, coat: .4, wrap: .25 }); for (let i = 0; i < 40; i++) cells.put(i, R() * 1.8 - .9, R() * .8 - .75, R() * 1 - .5, 1, undefined, R() * 6); cells.sent();
  return Object.assign(set, {
    params: { clot_net: 0, clot_cells: 0, clot_brake: 0, clot_touch: 0, clot_new: 0, clot_out: 0 },
    mood: { top: '#1a0c0c', low: '#0b0606', pool: '#53231f', size: .95, up: .1 },
    update(S, t) {
      net.visible = S.clot_net > .01; net.material.uniforms.uGrow.value = S.clot_net; cells.visible = S.clot_cells > .01; cells.position.y = .6 * (1 - st(0, 1, S.clot_cells));
      H.forEach((h, k) => { h.put(...J4[k].at, J4[k].r, 1 - S.clot_out); h.tumble(t); });
    },
    anchors: { mesh: () => [0, -.3, 0], brake: () => [0, .3, .3] }, labels: [],
    cam: { default: [0, 12, 3, 0, 0, 0], join: J.four.view, mesh: [14, 14, 2.9, 0, -.1, 0], brake: [0, 6, 1.7, 0, .15, .3], new: [-10, 8, 2.4, 0, .1, 0], out: J.drop.view },
    controls: [],
  });
};
SETS.clot.prep = ms => MODELS.prep('heroes', ms);
