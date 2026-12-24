// europe: a stand-in (src/SPEC.md, section 4, says what it will be).
SETS.europe = K => {
  const set = K.newSet('europe'), f = FX.of(set), A = STAND(K, set), C = EXPO.colours, J = EXPO.join, st = K.smooth || ((a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }), mix = (a, b, x) => a + (b - a) * x;
  const ball = A.solid(new THREE.SphereGeometry(.9, 64, 40), { col: '#24405e', rough: .6 }), n = EXPO.countries.length, at = c => { const la = c.lat * Math.PI / 180, lo = (c.lon - 13) * Math.PI / 180, up = .75; const x = Math.cos(la) * Math.sin(lo), y0 = Math.sin(la), z0 = Math.cos(la) * Math.cos(lo); return [x * .9, (y0 * Math.cos(up) - z0 * Math.sin(up)) * .9 + .0, (y0 * Math.sin(up) + z0 * Math.cos(up)) * .9]; }, P = EXPO.countries.map(at), L = A.links(n, { light: 1, hot: .3 }), most = Math.max(...EXPO.countries.map(c => (c.risk ? c.risk[2] : 0))), H = MOL.hero(K, set, 'endrin'), it = EXPO.countries.findIndex(c => c.name === 'Italy');
  return Object.assign(set, {
    params: { europe_sun: 0, europe_smoke: 0, europe_italy: 0, europe_endrin: 0, europe_near: 0, europe_all: 0 },
    mood: { top: '#070b14', low: '#04060b', pool: '#1d2f4a', size: .9, up: .2 },
    update(S, t) {
      P.forEach((p, i) => { const h = 1 + .45 * (.1 * S.europe_smoke + S.europe_all * (EXPO.countries[i].risk ? EXPO.countries[i].risk[2] / most : 0)); L.put(i, p, p.map(v => v * h), .004, i === it ? C.endrin : C.thread, S.europe_smoke); }); L.sent(); L.visible = S.europe_smoke > .01;
      H.put(P[it][0] * 1.3, P[it][1] * 1.3, P[it][2] * 1.3, .1, S.europe_endrin); H.tumble(t);
    },
    anchors: { core: () => [0, 0, 0], italy: () => P[it], endrin: () => P[it].map(v => v * 1.45), illness: () => [P[it][0] * 1.3 + .3, P[it][1] * 1.3, P[it][2] * 1.3] }, labels: [],
    cam: { default: [0, 22, 2.8, 0, 0, 0], high: J.sun.view, europe: [0, 24, 2.7, 0, .1, .1], italy: [-6, 30, 1.7, .1, .25, .3], low: [0, 12, 2.6, 0, .15, .1], sun: J.sun.view },
    controls: [],
  });
};
SETS.europe.prep = ms => MODELS.prep('heroes', ms);
