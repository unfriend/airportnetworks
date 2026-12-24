// table: a stand-in (src/SPEC.md, section 4, says what it will be).
SETS.table = K => {
  const set = K.newSet('table'), f = FX.of(set), A = STAND(K, set), C = EXPO.colours, J = EXPO.join, st = K.smooth || ((a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }), mix = (a, b, x) => a + (b - a) * x;
  const wood = new THREE.BoxGeometry(2, .06, 1.2); A.solid(wood, { col: '#5a3a22', rough: .6, grain: { tile: 1, scale: 2, bump: .3 } }).position.y = -.36;
  const cup = A.solid(new THREE.CylinderGeometry(.16, .12, .2, 40), { col: '#e8e2d6', rough: .3, coat: .5 }); cup.position.set(.52, -.23, .1);
  const toast = A.solid(new THREE.BoxGeometry(.4, .06, .4), { col: '#a8662e', rough: .8, grain: { tile: 2, scale: 3, bump: .6 } }); toast.position.set(0, -.3, .2);
  const lemon = A.solid(new THREE.SphereGeometry(.13, 32, 20), { col: '#e8c02e', rough: .45, coat: .2, grain: { tile: 2, scale: 4, bump: .4 } }); lemon.position.set(-.5, -.2, .15); lemon.scale.set(1.25, 1, 1);
  const candle = A.solid(new THREE.CylinderGeometry(.05, .05, .4, 24), { col: '#efe6cf', rough: .5, wrap: .4 }); candle.position.set(.62, -.13, -.35);
  const H = ['caffeine', 'limonene', 'bap'].map(n => MOL.hero(K, set, n)), from = { caffeine: [.52, -.12, .1], limonene: [-.5, -.1, .15], bap: [0, -.26, .2] };
  const N = 46, web = A.links(24 * 14 + 24, { light: .8, minPx: .7 }), dew = A.beads(24 * 14, { rough: .1, coat: 1, minPx: .5 }), wc = [-.62, .5, -.45], P = [];
  for (let k = 0; k < 14; k++) for (let j = 0; j < 24; j++) { const r = .04 + .022 * k, a = j / 24 * 6.2832; P.push([wc[0] + r * Math.cos(a), wc[1] + r * Math.sin(a), wc[2]]); }
  P.forEach((p, i) => { const k = Math.floor(i / 24), j = i % 24; web.put(i, p, P[k * 24 + (j + 1) % 24], .0008, C.dew, .5); dew.put(i, p[0], p[1], p[2], .004, C.dew, .2); }); for (let j = 0; j < 24; j++) web.put(336 + j, wc, P[13 * 24 + j], .001, C.dew, .6); web.sent(); dew.sent();
  const lamp = A.glow(2, { light: 1 });
  return Object.assign(set, {
    params: { table_wick: 1, table_smoke: 0, table_caffeine: 0, table_limonene: 0, table_bap: 0, table_dim: 0, table_sun: 0, table_dew: 0, table_pluck: 0 },
    mood: { top: '#17130f', low: '#0b0908', pool: '#4a3b2c', size: .9, up: .12 },
    update(S, t) {
      f.gain(mix(1, 1.15, S.table_sun), 1, 1, mix(1, .45, S.table_dim));
      lamp.put(0, .62, .12, -.35, .12 * S.table_wick, '#ffb060', S.table_wick); lamp.put(1, -.62, .5, -.6, .5, '#cfe0f0', .12 + .2 * S.table_sun); lamp.sent();
      for (const h of H) { const x = S['table_' + h.name], e = x * x * (3 - 2 * x), a = from[h.name], b = J.three[h.name]; h.put(mix(a[0], b.at[0], e), mix(a[1], b.at[1], e), mix(a[2], b.at[2], e), b.r * mix(.2, 1, e), x * 4); h.tumble(t); }
      web.visible = dew.visible = S.table_dew > .001; web.material.uniforms.uGrow.value = 1; dew.scale.setScalar(1);
    },
    anchors: { candle: () => [.62, .1, -.35], cup: () => [.52, -.1, .1], lemon: () => [-.5, -.05, .15], toast: () => [0, -.25, .2], web: () => wc, caffeine: () => [.52, .3, .1], limonene: () => [-.52, .32, .1], bap: () => [0, .5, .18] }, labels: [],
    cam: { default: [0, 12, 3.2, 0, 0, 0], title: [-8, 14, 3.1, 0, .05, 0], smoke: [-14, 6, 1.5, .5, .3, 0], cup: [10, 20, 1.5, .45, -.1, .1], window: [-24, 6, 1.7, -.55, .35, -.4], toast: [12, 24, 1.3, 0, -.15, .2], lemon: [-14, 18, 1.3, -.45, -.12, .2], pill: [6, 28, 1.1, .2, -.2, .5], rise: [0, 12, 2.6, 0, .05, .1], three: J.three.view, web0: [-20, 4, 1.5, -.62, .5, -.45], web: [-20, 4, 1.1, -.62, .5, -.45], drop: [-16, 2, .8, -.6, .5, -.4], sun: J.sun.view },
    controls: [],
  });
};
SETS.table.prep = ms => MODELS.prep('heroes', ms);
