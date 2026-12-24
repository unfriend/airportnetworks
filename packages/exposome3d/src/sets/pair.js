// pair: a stand-in (src/SPEC.md, section 4, says what it will be).
SETS.pair = K => {
  const set = K.newSet('pair'), f = FX.of(set), A = STAND(K, set), C = EXPO.colours, J = EXPO.join, st = K.smooth || ((a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }), mix = (a, b, x) => a + (b - a) * x;
  const H = [MOL.hero(K, set, 'des'), MOL.hero(K, set, 'zea')], er = A.solid(new THREE.IcosahedronGeometry(.5, 5), { col: '#8a6fa8', rough: .5, wrap: .3, grain: { tile: 5, scale: 3, bump: .5 } }), n = EXPO.shared.length, L = A.links(2 * n, { light: 1, minPx: .8, hot: .2 }), tie = A.links(1, { light: 1.2, hot: .4 }), p = [0, 0, .2];
  return Object.assign(set, {
    params: { pair_er: 0, pair_des: 0, pair_zea: 0, pair_genes: 0, pair_same: 0, pair_tie: 0 },
    mood: { top: '#1b1118', low: '#0c080b', pool: '#4a2b3a', size: .85, up: .1 },
    update(S, t) {
      er.visible = S.pair_er > .01; er.scale.setScalar(Math.max(.001, S.pair_er)); er.position.set(0, -.25, -.4);
      H.forEach((h, k) => { const j = k ? J.pair.zea : J.pair.des, v = k ? S.pair_zea : S.pair_des, e = v < 1 ? st(0, 1, v) : 1 - st(1, 2, v); h.put(mix(j.at[0], 0, e), mix(j.at[1], -.1, e), mix(j.at[2], .1, e), j.r * mix(1, .7, e)); h.tumble(t, 1 - e); });
      const a = J.pair.des.at, b = J.pair.zea.at, g = S.pair_genes, tt = st(0, 1, S.pair_tie); for (let i = 0; i < n; i++) { const u = i / (n - 1) - .5; p[0] = u * .9 * (1 - tt); p[1] = mix(-.45 + .1 * Math.cos(9 * u), a[1], tt); L.put(2 * i, a, p, .0012, C.des, g * (i / n < g * 1.2 ? .6 : 0) * (1 - tt)); L.put(2 * i + 1, b, p, .0012, C.zea, g * (i / n < g * 1.2 ? .6 : 0) * (1 - tt)); } L.sent(); L.visible = g > .01;
      tie.put(0, a, b, .004 * tt, C.thread, tt); tie.sent(); tie.visible = tt > .01;
    },
    anchors: { des: () => [-.55, .55, .25], zea: () => [.55, .55, .25], pocket: () => [0, -.1, 0], genes: () => [0, -.4, .2] }, labels: [],
    cam: { default: [0, 8, 2.8, 0, 0, 0], join: J.pair.view, receptor: [0, 8, 2.7, 0, 0, 0], pocket: [0, 4, 1.8, 0, .05, 0], genes: [0, 6, 2.7, 0, .05, 0] },
    controls: [],
  });
};
SETS.pair.prep = ms => MODELS.prep('heroes', ms);
