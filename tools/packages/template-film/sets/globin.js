// The second scene: haemoglobin, packed as it is in a red cell, and one of them with its four seats; in nanometres, round SITE. CHANGE: your scene. Its params, which the script moves:
// globin_open 0 to 1: its body turns to glass, the seats show. globin_o2 0 to 4: so many seats taken, one after the other.
SETS.globin = function (K) {
  const { THREE } = K, set = K.newSet('globin'), L = TRIP.level(set, SETS.globin.world), M = MODELS.meta('blood'), A = .1, hash = i => { const x = Math.sin(i * 91.7 + 47.3) * 43758.5453; return x - Math.floor(x); };
  const f = FX.of(set).gain(1, 1, 1).fog(3.4, .3); f.panel = true;   // (panel: a scene all round you leaves the headset's text panel free)
  const add = (m, name) => { m.name = name; m.frustumCulled = false; L.g.add(m); return m; }, free = { value: -2.3 }, crowd = { uniforms: { uClear: free }, head: 'uniform float uClear;' };
  // (none of the crowd nearer to your seat than .9 view units, nor nearer than the one we look at by more than `free`)
  const to = p => `length(fxSeat() - (uSI * modelMatrix * vec4(${p}, 1.0)).xyz)`, clear = p => `smoothstep(0.9, 1.4, ${to(p)}) * smoothstep(uClear, uClear + 0.9, ${to(p)} - ${to('vec3(0.0)')})`;
  // the crowd: the nearest as copies of the model, the rest as balls; the nearest first, so that none is drawn that the haze has taken (FX.seen; 3.5: a ball's size and its drift)
  const P = MODELS.arr('blood', 'crowd'), N = P.length / 3, NEAR = [0, 40, 340], drift = '0.45 * sin(uT * vec3(0.7, 0.9, 0.8) + float(gl_InstanceID) * vec3(1.0, 2.0, 3.0))', put = (a, i, r) => a.set([P[3 * i] / 100, P[3 * i + 1] / 100, P[3 * i + 2] / 100, r]);
  const off = Float32Array.from({ length: N }, (_, i) => Math.hypot(P[3 * i], P[3 * i + 1], P[3 * i + 2]) / 100), seen = (m, from, n, name) => add(FX.seen(set, m, off.subarray(from, from + n), 3.5), name);
  for (const l of [0, 1]) {
    const from = NEAR[l], n = NEAR[l + 1] - from, g = FX.inst(MODELS.geo('blood', 'copy', l), n), q = new THREE.Quaternion();
    for (let i = 0; i < n; i++) { put(g.attributes.iPos.array.subarray(4 * i, 4 * i + 4), from + i, A); q.setFromEuler(new THREE.Euler(6 * hash(i), 6 * hash(i + .3), 6 * hash(i + .6))); g.attributes.iQuat.array.set([q.x, q.y, q.z, q.w], 4 * i); }
    seen(new THREE.Mesh(g, FX.solid(set, { ...crowd, geo: g, wrap: .3, coat: .15, move: `at.xyz += ${drift}; at.w *= ${clear('at.xyz')}; if (at.w < 0.001) on = 0.0;` })), from, n, 'crowd');
  }
  const balls = FX.beads(set, N - NEAR[2], { ...crowd, rough: .55, wrap: .3, move: `P += ${drift}; r *= ${clear('P')};` });
  for (let i = 0; i < N - NEAR[2]; i++) { put(balls.at.iPos.subarray(4 * i, 4 * i + 4), i + NEAR[2], 2.7); balls.at.iCol.set([i % 2 ? 180 : 196, i % 2 ? 52 : 86, i % 2 ? 62 : 84, 0], 4 * i); }
  seen(balls.sent(), NEAR[2], N - NEAR[2], 'balls');
  // beyond the crowd: a ground with the same lumps in its grain, so that nobody sees where the copies end
  add(new THREE.Mesh(new THREE.SphereGeometry(1000, 64, 32), FX.solid(set, { col: '#a03038', rough: .5, wrap: .3, grain: { tile: 5, scale: .011, bump: 1, col: .5 } })), 'ground').position.y = -1030;
  // the one we came for: solid, then a shell of glass (part: how much of it is there), its four seats inside, and the oxygen
  const one = new THREE.Group(), solid = { value: 1 }, shell = { value: 0 }, geo = MODELS.geo('blood', 'body', 0); L.g.add(one);
  const body = new THREE.Mesh(geo, FX.solid(set, { geo, wrap: .3, coat: .15, part: solid })), glass = new THREE.Mesh(geo, FX.glass(set, { geo, cover: .05, edge: .5, part: shell })), inner = new THREE.Group();
  const taken = M.iron.map((p, i) => { const g = MODELS.geo('blood', 'haem', i), u = { value: 0 }; inner.add(new THREE.Mesh(g, FX.solid(set, { geo: g, rough: .4, wrap: .4, uniforms: { uTaken: u }, head: 'uniform float uTaken;', body: 'm.col *= mix(vec3(0.20, 0.03, 0.09), vec3(0.95, 0.05, 0.02), uTaken); m.emi = m.col * (0.25 + 0.9 * uTaken);' }))); return u; });
  const NO = 30, dots = FX.beads(set, 4 + 2 * NO, { rough: .3, glow: 1.3 }), at = dots.at.iPos, way = Array.from({ length: NO }, (_, i) => { const a = i * 2.4, z = 1.8 * hash(i + 7) - .9, r = Math.sqrt(1 - z * z), d = 38 + 26 * hash(i + 70); return [d * r * Math.cos(a), d * z, d * r * Math.sin(a) * (i < 4 ? .2 : 1)]; });
  for (let i = 0; i < 4 + 2 * NO; i++) dots.at.iCol.set(i < 4 ? [255, 205, 120, 90] : [190, 235, 255, 200], 4 * i);
  M.iron.forEach((p, i) => at.set([...p, 1.1], 4 * i)); inner.add(dots); one.scale.setScalar(A); one.add(body, glass, inner); body.name = 'body'; glass.name = 'glass'; inner.name = 'seats';
  const names = TRIP.names(L, [['globin', [0, 3.3, 0], MARK.bench, MARK.open], ['haem', M.iron[0].map(v => v * A), MARK.open + 1, MARK.full]]);
  return Object.assign(set, {
    mood: { top: '#22090e', low: '#120507', pool: '#5c1a20', size: 1.2 },
    params: { globin_a: 1, globin_open: 0, globin_o2: 0 },
    update(S, t) {
      if (!L.put(S)) return; const open = S.globin_open; one.visible = L.lw < -7.6; free.value = 3.1 * L.win(-7.8, -8.3) - 2.3; f.fog(3.4 + .5 * open, .3 + .7 * open);   // (the crowd steps back, and sinks into the haze once we look inside the one)
      solid.value = 1 - open; shell.value = open; body.visible = open < 1; glass.visible = inner.visible = open > 0; dots.visible = open > .5;
      one.rotation.set(.12 * Math.sin(.31 * t), .3 * Math.sin(.17 * t), 0);
      for (let i = 0; i < NO; i++) {
        const x = i < 4 ? Math.max(0, Math.min(1, S.globin_o2 - i)) : 0, u = x * x * (3 - 2 * x), w = way[i], s = M.seat[i % 4]; if (i < 4) taken[i].value = Math.max(0, 2 * x - 1);
        for (let k = 0; k < 2; k++) for (let c = 0; c < 3; c++) at[4 * (4 + 2 * i + k) + c] = u * s[k][c] + (1 - u) * (w[c] + 4 * Math.sin(.6 * t + 2.1 * c + i) + (k ? .6 : -.6) * Math.sin(1.3 * t + i + 1.6 * c));
        at[4 * (4 + 2 * i) + 3] = at[4 * (5 + 2 * i) + 3] = 1.2;
      }
      dots.geometry.attributes.iPos.needsUpdate = true;
    },
    anchors: names.anchors, labels: names.labels,
  });
};
// (where it lies: a unit is a nanometre; it comes in as a view unit falls from 10^-6.5 to 10^-6.8 metres, behind the skin of the cell)
SETS.globin.world = { unit: 1e-9, at: SITE, lw: [-6.5, -6.8, -12, -12] };
SETS.globin.prep = ms => MODELS.prep('blood', ms);
