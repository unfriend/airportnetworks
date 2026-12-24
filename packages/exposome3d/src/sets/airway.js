// airway: a stand-in (src/SPEC.md, section 4, says what it will be).
SETS.airway = K => {
  const set = K.newSet('airway'), f = FX.of(set), A = STAND(K, set), C = EXPO.colours, J = EXPO.join, st = K.smooth || ((a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }), mix = (a, b, x) => a + (b - a) * x;
  const tube = A.solid(new THREE.TorusGeometry(.62, .2, 40, 96), { col: '#c9746a', rough: .4, coat: .5, wrap: .4, grain: { tile: 3, scale: 4, bump: .5 } }), oz = Array.from({ length: 5 }, () => MOL.hero(K, set, 'ozone', { level: 1 }));
  return Object.assign(set, {
    params: { airway_in: 0, airway_ozone: 0, airway_tight: 0, airway_pairs: 0, airway_out: 0 },
    mood: { top: '#1c1413', low: '#0d0908', pool: '#5a3a33', size: .9, up: .06 },
    update(S, t) {
      const k = 1 - .35 * S.airway_tight; tube.visible = S.airway_in > .01; tube.scale.set(k * S.airway_in, k * S.airway_in, 1.6); 
      oz.forEach((h, i) => { const x = i ? S.airway_ozone : 1; h.put(i ? .25 * Math.cos(i * 1.6) : 0, i ? .25 * Math.sin(i * 1.6) : .05, i ? .2 - .1 * i : .55 - .4 * S.airway_in, i ? .06 : mix(J.ozone.r, .07, S.airway_in), x); h.tumble(t); });
    },
    anchors: { ring: () => [0, .6, 0], ozone: () => [0, .05, .3] }, labels: [],
    cam: { default: [0, 8, 2.8, 0, 0, 0], join: J.ozone.view, inside: [0, 2, 2.2, 0, 0, 0], ring: [16, 10, 2.5, 0, 0, 0], out: [0, 6, 3, 0, .1, 0] },
    controls: [],
  });
};
SETS.airway.prep = ms => MODELS.prep('heroes', ms);
