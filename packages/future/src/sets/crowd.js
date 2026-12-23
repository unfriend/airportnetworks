// STAND-IN. Two sets of people. crowd: a square full, one person lit (the light stands at join.rare, where the next picture
// has the disease gene), then one in every facts.oneIn lit, out to the horizon. team: the institute's people, from the
// points the tissue chapter leaves (join.embed) to a group standing in one network; as the set goes they become lights again.
const PERSON = (K, A) => { const { THREE } = K, L = '#ffffff';   // one person, 1 high, their feet at 0
  return K.merge([A.part(new THREE.CapsuleGeometry(0.115, 0.26, 4, 10), L, 0, 0.62, 0), A.part(new THREE.CapsuleGeometry(0.05, 0.4, 3, 8), L, 0.065, 0.25, 0), A.part(new THREE.CapsuleGeometry(0.05, 0.4, 3, 8), L, -0.065, 0.25, 0), A.part(new THREE.SphereGeometry(0.075, 12, 9), L, 0, 0.92, 0),
    A.part(new THREE.CapsuleGeometry(0.035, 0.32, 3, 6).rotateZ(0.16), L, 0.17, 0.6, 0), A.part(new THREE.CapsuleGeometry(0.035, 0.32, 3, 6).rotateZ(-0.16), L, -0.17, 0.6, 0)]); };
SETS.crowd = function (K) {
  const { THREE, prog, smooth } = K, set = K.newSet('crowd'), A = STAND(K, set), J = FUTURE_DATA.join, ONE = FUTURE_DATA.facts.oneIn, R = K.rng(27);
  const H = 0.155, G = J.rare[1] - 0.72 * H, X = J.rare[0], Z = J.rare[2], COAT = ['#6b7487', '#8a7462', '#56616b', '#8d8478', '#4c5668', '#7b5c56', '#5f6f5d'];
  // near people as figures, far ones as points of the same crowd, each a step or so from the next
  const near = [], far = [], S0 = 0.15; near.push([X, Z, 0]);
  for (let r = 1; r < 160; r++) for (let q = 0, m = Math.round(2 * Math.PI * r); q < m; q++) { const a = (q + 0.7 * R()) / m * 2 * Math.PI, d = (r + 0.55 * (R() - 0.5)) * S0, x = X + d * Math.cos(a), z = Z + d * Math.sin(a); if (z > Z + 1.7) continue; if (r > 14 && R() < 0.55) continue; if (d < 1.55) near.push([x, z, d]); else if (far.length < 16000) far.push([x, z, d]); }
  const folk = A.copies(PERSON(K, A), near.length, { rough: 0.7, wrap: 0.2, uniforms: { uRed: { value: 0 }, uAll: { value: 0 } }, head: 'uniform float uRed, uAll; varying vec2 vLit;', move: 'float gd = distance(at.xz, vec2(' + X.toFixed(3) + ', ' + Z.toFixed(3) + ')); vLit = vec2(gd < 0.001 ? uRed : 0.0, tint.a < 0.5 ? smoothstep(0.0, 1.0, (uAll * 1.3 - gd / 24.0) / 0.12) : 0.0);', body: 'm.col = mix(m.col, vec3(0.9, 0.05, 0.25), max(vLit.x, vLit.y * 0.8)); m.emi += vec3(1.0, 0.09, 0.32) * (vLit.x * 0.75 + vLit.y * 0.42);' });
  near.forEach((p, i) => folk.put(i, p[0], G, p[1], H * (0.9 + 0.2 * R()), COAT[Math.floor(R() * 7)], R() * 6.28, i % ONE === 13 ? 0 : 1)); folk.put(0, X, G, Z, H, '#8a7462', 0.3, 1); folk.sent();
  const mass = A.beads(far.length, { rough: 0.8, minPx: 0.7, glow: 3, uniforms: { uAll: folk.material.uniforms.uAll, uOut: { value: 0 } }, head: 'uniform float uAll, uOut;', move: 'float g = smoothstep(0.0, 1.0, (uAll * 1.3 - iAux.y) / 0.12); if (iAux.z > 0.5) { col = mix(col, vec3(1.0, 0.05, 0.25), g); lit = g; r *= 1.0 + 0.7 * g; }' });
  far.forEach((p, i) => { mass.put(i, p[0], G + 0.09, p[1], 0.05, COAT[i % 7], 0); mass.at.iAux[4 * i + 1] = Math.round(255 * Math.min(1, p[2] / 24)); mass.at.iAux[4 * i + 2] = i % ONE === 5 ? 255 : 0; }); mass.sent();
  const floor = A.solid(new THREE.CircleGeometry(26, 64).rotateX(-Math.PI / 2), { col: '#4c463f', rough: 0.75 }); floor.position.set(X, G, Z); set.fx.fog(5, 0.075);
  const light = A.glow(2, { light: 1.1 });
  return Object.assign(set, {
    mood: { top: '#161c2c', low: '#0c0b10', pool: '#453a4e', size: 1.2, up: 0.1 },
    params: { crowd_red: 0, crowd_grow: 0 },
    update(S, t) {
      const U = folk.material.uniforms; U.uRed.value = S.crowd_red; U.uAll.value = S.crowd_grow; light.visible = S.crowd_red > 0.002;
      if (light.visible) { light.put(0, J.rare[0], J.rare[1], J.rare[2], 0.12, '#ff3f78', S.crowd_red); light.sent(); }
    },
    anchors: { red: [X, G + H * 1.02, Z], light: J.rare, far: [X, G + 0.1, Z - 6], square: [X, G, Z] }, labels: [],
    cam: { default: [18, 20, 2.7, X, -0.05, 0.2], square: [18, 20, 2.7, X, -0.05, 0.2], close: [10, 10, 1.05, X, -0.06, Z], wide: [14, 17, 4.6, X, 0.15, -0.6] },
    controls: [{ key: 'view', label: T('ctl.view'), options: [['square', T('crowd.v.square')], ['close', T('crowd.v.close')], ['wide', T('crowd.v.wide')]] }, { key: 'lit', label: T('crowd.lit'), options: [['one', T('crowd.l.one')], ['all', T('crowd.l.all')], ['none', T('ctl.none')]] }],
    explore: c => ({ crowd_red: c.lit === 'none' ? 0 : 1, crowd_grow: c.lit === 'all' ? 1 : 0 }),
    api: () => ({ near: near.length, far: far.length }),
  });
};
SETS.team = function (K) {
  const { THREE, v3, prog, smooth, lerp } = K, set = K.newSet('team'), A = STAND(K, set), J = FUTURE_DATA.join, NT = FUTURE_DATA.facts.team, R = K.rng(42), Y = -0.42, H = 0.42;
  const COAT = ['#d8dde2', '#4d6f8f', '#8f5a4a', '#5c7a5f', '#c9a25a', '#6a5a86', '#39414d'], spot = i => { const row = i < 9 ? 0 : i < 23 ? 1 : 2, n = [9, 14, 19][row], c = i - [0, 9, 23][row], a = (c - (n - 1) / 2) / n * [2.1, 2.5, 2.7][row], r = [0.42, 0.72, 1.0][row]; return [r * Math.sin(a), Y, 0.5 - r * Math.cos(a) + 0.02 * Math.sin(i * 5)]; };
  const folk = A.copies(PERSON(K, A), NT, { rough: 0.6, wrap: 0.25 }), chest = i => v3.add(spot(i), [0, 0.68 * H, 0.04]), dots = A.beads(NT, { rough: 0.3, glow: 2.4 });
  const E = []; for (let i = 0; i < NT; i++) { const L = Array.from({ length: NT }, (_, j) => j).filter(j => j !== i).sort((a, b) => v3.dist(spot(i), spot(a)) - v3.dist(spot(i), spot(b))); E.push([i, L[0]], [i, L[2]], [i, L[Math.floor(R() * 30) + 6]]); }
  const ties = A.links(E.length, { minPx: 0.9, light: 0.8, pulse: [0.4, 1, 60, 1.4] }); E.forEach(([a, b], k) => ties.put(k, chest(a), chest(b), 0.002, '#ffb868', 0.7)); ties.sent();
  const floor = A.solid(new THREE.CylinderGeometry(1.15, 1.15, 0.02, 80), { col: '#2a2d36', rough: 0.4 }); floor.position.set(0, Y - 0.01, 0);
  const stir = A.moved();
  return Object.assign(set, {
    mood: { top: '#171624', low: '#0b0a10', pool: '#4a3d4c', size: 1, up: 0.05 },
    params: { team_form: 1 },
    update(S) {
      const f = S.team_form, a = S.team_a, out = f > 0.99 ? 1 - smooth(a) : 0;   // (going: the people let go into their lights; coming: the lights are there first)
      floor.scale.setScalar(Math.max(0.001, prog(f, 0.2, 0.8) * (1 - out))); ties.material.uniforms.uGrow.value = prog(f, 0.55, 1);
      if (!stir(f, out)) return;
      for (let i = 0; i < NT; i++) { const q = J.embed(i), p = spot(i), e = prog(f, 0.008 * i, 0.5 + 0.008 * i), g = prog(f, 0.35 + 0.007 * i, 0.65 + 0.007 * i) * (1 - out), c = chest(i); folk.put(i, p[0], p[1], p[2], H * (0.93 + 0.1 * Math.sin(i * 3.3)) * g, COAT[i % 7], Math.atan2(-p[0], 1.6 - p[2]) * -1 + 0.25 * Math.sin(i * 2.7)); dots.put(i, lerp(q[0], c[0], e), lerp(q[1], c[1], e), lerp(q[2], c[2], e), lerp(0.022, 0.014, e), '#ffd9a0', 1); }
      folk.sent(); dots.sent();
    },
    anchors: { team: [0, Y + H, 0], left: spot(0), right: spot(8), core: [0, 0, 0] }, labels: [],
    cam: { default: [4, 10, 3.4, 0, -0.08, 0], team: [4, 10, 3.4, 0, -0.08, 0], close: [-12, 8, 2.1, 0, -0.1, 0.1] },
    controls: [{ key: 'view', label: T('ctl.view'), options: [['team', T('team.v.team')], ['close', T('team.v.close')]] }, { key: 'form', label: T('team.form'), options: [['people', T('team.f.people')], ['points', T('team.f.points')]] }],
    explore: c => ({ team_form: c.form === 'points' ? 0 : 1 }),
    api: () => ({ people: NT, ties: E.length }),
  });
};
