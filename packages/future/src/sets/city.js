// STAND-IN. The map as a city at blue hour: a tower for each of the busiest proteins at its place on the plane (data.js,
// place.flat), as tall as it has partners, TP53's in the middle; the streets are links. city_dive: down into a small square
// (SQUARE) until it lies where the next chapter's crowd stands.
SETS.city = function (K) {
  const { THREE, v3, prog, smooth, lerp } = K, set = K.newSet('city'), A = STAND(K, set), D = FUTURE_DATA, N = D.net, P = D.place, J = D.join, Y = J.discY;
  const SQUARE = [0.36, 0.42], SR = 0.055, DIVE = 17, GROUND = J.rare[1] - 0.11;   // the square on the plane, its half width; how much larger it gets; the ground the crowd stands on
  const xz = i => [P.flat[2 * i], P.flat[2 * i + 1]], free = (x, z) => Math.max(Math.abs(x - SQUARE[0]), Math.abs(z - SQUARE[1])) > SR + 0.012;
  // ---- the buildings: the busiest proteins that find room
  const cell = new Set(), B = [], ord = Array.from({ length: N.N }, (_, i) => i).sort((a, b) => N.deg[b] - N.deg[a]); ord.splice(ord.indexOf(P.tp53), 1); ord.unshift(P.tp53);
  for (const i of ord) { if (B.length >= 1500) break; const [x, z] = xz(i); if (!free(x, z) || Math.hypot(x, z) > 0.98) continue; const k = Math.round(x / 0.042) + ',' + Math.round(z / 0.042); if (cell.has(k)) continue; cell.add(k); B.push({ i, x: Math.round(x / 0.042) * 0.042, z: Math.round(z / 0.042) * 0.042, h: i === P.tp53 ? 0.62 : 0.02 + 0.3 * Math.pow(N.deg[i] / 870, 0.75), c: districtOf(x, z) }); }
  B[0].x = 0; B[0].z = 0;
  function districtOf(x, z) { let b = 0, d = 1e9; P.modAt.forEach((m, k) => { const r = Math.hypot(m[0], m[2]) || 1, q = Math.hypot(x - 0.6 * m[0] / r, z - 0.6 * m[2] / r); if (q < d) { d = q; b = k; } }); return b; }
  const u = { uRise: { value: 0 }, uHood: { value: 0 }, uHub: { value: 0 }, uLit: { value: 1 }, uDive: { value: 0 }, uStay: { value: 1 } }, HEAD = 'uniform float uRise, uHood, uHub, uLit, uDive, uStay; varying float vHub; varying vec2 vWin;';
  const towers = A.copies(new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), B.length, { rough: 0.3, uniforms: u, head: HEAD,
    move: `float far = length(at.xz); float g = smoothstep(0.0, 1.0, (uRise * 1.5 - far) / 0.5); vHub = far < 0.01 ? 1.0 : 0.0; g *= 1.0 - 0.93 * uDive * smoothstep(0.05, 0.085, dot(at.xz - vec2(${SQUARE[0]}, ${SQUARE[1]}), vec2(0.309, 0.951))); g *= uStay; p.xz *= smoothstep(0.0, 0.12, g); p.y *= max(0.03, tint.a * g) * 0.65 / at.w; vWin = vec2((p.x + p.z) * 4.0, p.y * at.w * 105.0); tint.rgb = mix(vec3(0.16, 0.19, 0.27), tint.rgb, uHood * (1.0 - vHub));`,
    body: 'float w = step(0.45, fract(vWin.y)) * step(0.35, fract(vWin.x)) * step(0.45, fract(sin(dot(floor(vWin), vec2(12.9, 78.2))) * 437.5)) * step(abs(m.n.y), 0.5); m.emi += vec3(1.0, 0.62, 0.26) * w * 0.55 * uLit * mix(1.0, 0.35, uHood) + vHub * uHub * vec3(0.9, 0.42, 0.10);' });
  B.forEach((b, k) => towers.put(k, b.x, Y, b.z, k ? 0.03 : 0.05, D.mods[b.c].col, 0, b.h / 0.65)); towers.sent();
  const ground = A.solid(new THREE.CylinderGeometry(1.02, 1.02, 0.012, 96), { col: '#141926', rough: 0.35 }); ground.position.y = Y - 0.006;
  const slab = A.solid(new THREE.BoxGeometry(2 * SR, 0.002, 2 * SR), { col: '#7f7466', rough: 0.7 }); slab.position.set(SQUARE[0], Y + 0.001, SQUARE[1]);
  // ---- the streets: links between buildings
  const at = new Map(B.map((b, k) => [b.i, k])), ST = []; for (const e of N.drawn) { const a = at.get(N.la[e]), b = at.get(N.lb[e]); if (a !== undefined && b !== undefined && a !== b && Math.hypot(B[a].x - B[b].x, B[a].z - B[b].z) < 0.5) ST.push([a, b]); }
  const G = k => [B[k].x, Y + 0.004, B[k].z], streets = A.links(ST.length, { minPx: 0.7, light: 0.5 }); ST.forEach(([a, b], i) => streets.put(i, G(a), G(b), 0.0009, '#ffb868', 0.55)); streets.sent();
  // ---- the pins, the route between them, the districts' and the diseases' rings
  const blue = B.findIndex((b, k) => k > 300 && Math.hypot(b.x, b.z) > 0.8 && b.x < -0.4 && b.z > 0.3), pinG = K.merge([A.part(new THREE.SphereGeometry(0.03, 20, 14), '#ffffff', 0, 0.075, 0), A.part(new THREE.ConeGeometry(0.012, 0.06, 14).rotateX(Math.PI), '#ffffff', 0, 0.03, 0)]);
  const pins = [A.solid(pinG, { col: '#ff4d6a', rough: 0.3, coat: 0.5 }), A.solid(pinG, { col: '#36c5e8', rough: 0.3, coat: 0.5 })], pinAt = [[0, Y + 0.66, 0], [B[blue].x, Y + B[blue].h + 0.02, B[blue].z]];
  const way = (N.route(B[blue].i, P.tp53) || [B[blue].i, P.tp53]).map(i => { const k = at.get(i), q = k === undefined ? xz(i) : [B[k].x, B[k].z]; return [q[0], q[1]]; }), wp = []; way.slice(1).forEach((b, k) => { const a = way[k]; for (let i = 0; i < 14; i++) { const v = i / 14; wp.push([lerp(a[0], b[0], v), Y + 0.012 + 0.32 * Math.sin(Math.PI * v), lerp(a[1], b[1], v)]); } }); wp.push([way[way.length - 1][0], Y + 0.012, way[way.length - 1][1]]);
  const route = A.threads([{ pts: wp, w: 0.007, col: '#ffb43b', light: 1 }], { minPx: 1.4, light: 1.3, pulse: [0.5, 1, 40, 1.5] });
  const circle = (x, z, r, h) => Array.from({ length: 65 }, (_, i) => [x + r * Math.cos(i / 64 * 2 * Math.PI), Y + h, z + r * Math.sin(i / 64 * 2 * Math.PI)]);
  const hoodAt = P.modAt.map(m => { const r = Math.hypot(m[0], m[2]) || 1; return [0.62 * m[0] / r, 0.62 * m[2] / r]; }), DIS = [['#ff4d8a', -0.42, 0.18, 0.2], ['#c46bff', -0.22, 0.3, 0.2], ['#ff8a3b', 0.62, -0.5, 0.17]];
  const rings = A.threads(DIS.flatMap(([col, x, z, r]) => [0.008, 0.05, 0.1].map((h, k) => ({ pts: circle(x, z, r, h), w: 0.005 - 0.001 * k, col, light: 1 - 0.28 * k }))), { minPx: 1.2, light: 1.2 });
  const anchors = { pinRed: () => A.at(...pinAt[0]), pinBlue: () => A.at(...pinAt[1]), hub: () => A.at(0, Y + 0.62, 0), core: () => A.at(0, Y, 0), route: () => A.at(...wp[Math.floor(wp.length / 2)]), square: () => A.at(SQUARE[0], Y, SQUARE[1]), dis0: () => A.at(DIS[0][1] - 0.1, Y + 0.24, DIS[0][2]), dis1: () => A.at(DIS[1][1] + 0.1, Y + 0.24, DIS[1][2]), dis2: () => A.at(DIS[2][1], Y + 0.24, DIS[2][2]) };
  hoodAt.forEach((h, k) => { anchors['hood' + k] = () => A.at(h[0], Y + 0.2, h[1]); });
  return Object.assign(set, {
    mood: { top: '#13203a', low: '#0a0d16', pool: '#3c4a6c', size: 1.1, up: 0.0 },
    params: { city_rise: 1, city_hub: 0, city_pins: 0, city_hood: 0, city_route: 0, city_dis: 0, city_dive: 0 },
    update(S) {
      const d = smooth(S.city_dive), s = A.lg(1, DIVE, d); A.zoom(s, SQUARE[0], Y, SQUARE[1], lerp(SQUARE[0], J.rare[0], d), lerp(Y, GROUND - 0.03, d), lerp(SQUARE[1], J.rare[2] - 0.3, d));
      u.uRise.value = S.city_rise; u.uHood.value = S.city_hood; u.uHub.value = S.city_hub; const stay = S.city_dive > 0.99 && S.city_a !== undefined ? S.city_a : 1; u.uStay.value = stay; slab.visible = ground.visible = stay > 0.9;   // (as the set goes, the buildings sink round the people)
      u.uDive.value = smooth(prog(S.city_dive, 0.3, 0.8)); streets.material.uniforms.uLine.value.y = 0.5 * (1 - 0.6 * S.city_hood);
      for (let k = 0; k < 2; k++) { const e = prog(S.city_pins, 0.25 * k, 0.75 + 0.25 * k), p = pinAt[k]; pins[k].visible = e > 0.002; pins[k].position.set(p[0], p[1] + 0.35 * (1 - e), p[2]); pins[k].scale.setScalar(Math.max(0.001, (k ? 1 : 1.5) * e)); }
      route.visible = S.city_route > 0.002; route.material.uniforms.uGrow.value = S.city_route; rings.visible = S.city_dis > 0.002; rings.material.uniforms.uGrow.value = S.city_dis;
    },
    anchors, labels: [{ text: () => [N.sym[P.tp53], T('city.pin.red')], at: 'pinRed', cls: 'mag', alpha: S => S.city_pins * (1 - S.city_dive) }, { text: () => [N.sym[B[blue].i], T('city.pin.blue')], at: 'pinBlue', cls: 'cyn', alpha: S => S.city_pins * (1 - S.city_dive) }].concat([[0, 'city.dis.ms', 'mag'], [1, 'city.dis.ra', ''], [2, 'city.dis.px', 'amb']].map(([k, w, cls]) => ({ text: () => [w === 'city.dis.ms' ? T('city.dis.ms') : w === 'city.dis.ra' ? T('city.dis.ra') : T('city.dis.px'), ''], at: 'dis' + k, cls, alpha: S => prog(S.city_dis, 0.5, 1) * (1 - prog(S.city_dive, 0, 0.2)) })))
      .concat([0, 5, 1, 9].map(k => ({ text: () => [T('mod.' + k), ''], at: 'hood' + k, cls: '', alpha: S => prog(S.city_hood, 0.5, 1) }))),
    cam: { default: [8, 30, 3.3, 0, -0.2, 0], city: [8, 30, 3.3, 0, -0.2, 0], hub: [16, 20, 2.0, 0, 0, 0], hoods: [24, 42, 3.3, 0, -0.25, 0], low: [30, 14, 2.6, 0, -0.1, 0], square: [18, 20, 2.7, J.rare[0], -0.05, 0.2] },
    controls: [{ key: 'view', label: T('ctl.view'), options: [['city', T('city.v.city')], ['hub', T('city.v.hub')], ['low', T('city.v.low')], ['square', T('city.v.square')]] }, { key: 'show', label: T('ctl.show'), options: [['none', T('ctl.none')], ['hood', T('city.s.hood')], ['route', T('city.s.route')], ['dis', T('city.s.dis')]] }],
    explore: c => ({ city_rise: 1, city_hub: c.view === 'hub' ? 1 : 0, city_pins: c.show === 'route' || c.view === 'hub' ? 1 : 0, city_hood: c.show === 'hood' ? 1 : 0, city_route: c.show === 'route' ? 1 : 0, city_dis: c.show === 'dis' ? 1 : 0, city_dive: c.view === 'square' ? 1 : 0 }),
    api: () => ({ buildings: B.length, streets: ST.length, blue: N.sym[B[blue].i], hub: N.sym[P.tp53], steps: way.length - 1 }),
  });
};
