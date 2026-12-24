// STAND-IN. The arrivals hall and its people; the friend on the left, you on the right.
// hall_talk 0 to 1 the breath's cloud; hall_day 0 evening, 1 morning; hall_mask, hall_air 0 to 1 the two cuts; hall_spread 0 to 1 who has breathed it lights up; hall_you 0 to 1 the near half of your head opens (radius from the nose)
SETS.hall = function (K) {
  const { THREE } = K, set = K.newSet('hall'), f = FX.of(set), L = TRIP.level(set, SETS.hall.world), G = L.g; f.fog(7, .05);
  const add = (g, x, y, z, o) => { const m = new THREE.Mesh(g, FX.solid(set, Object.assign({ geo: g, rough: .6 }, o))); m.position.set(x, y, z); G.add(m); return m; }, body = new THREE.CapsuleGeometry(.17, .95, 6, 16), head = new THREE.SphereGeometry(.1, 24, 16);
  const floor = new THREE.CircleGeometry(40, 48); floor.rotateX(-Math.PI / 2); add(floor, 0, 0, 0, { col: '#8a8378', rough: .3 });
  const who = (x, z, c) => { add(body, x, .75, z, { col: c }); return add(head, x, 1.55, z, { col: '#caa38a' }); };
  who(-.42, 0, '#6a7f9a'); const you = who(.28, 0, '#a8694c'); for (let i = 0; i < 40; i++) { const a = i * 2.4, r = 2.4 + i * .3; who(r * Math.cos(a), -1.2 - Math.abs(r * Math.sin(a)), ['#54606e', '#7a6a58', '#8c8c90', '#4a5a50'][i % 4]); }
  const N = 900, puff = FX.beads(set, N, { minPx: 1 }); G.add(puff);
  return Object.assign(set, { params: { hall_talk: 0, hall_day: 0, hall_mask: 0, hall_air: 0, hall_spread: 0, hall_you: 0, trip_at: 0 }, mood: { top: '#3a332c', low: '#1c1814', pool: '#6a5844', size: .8, up: .1 },
    update(S, t) { if (!L.put(S)) return; you.visible = S.hall_you < .5; for (let i = 0; i < N; i++) { const h = (i * .618034) % 1, k = (i * .7548) % 1, a = ((t * .12 + h) % 1), r = .02 + .16 * a; puff.at.iPos.set([-.32 + .5 * a, 1.53 + r * (k - .5) * 1.4, r * (((i * .5698) % 1) - .5) * 1.6, .0012 + .0016 * k], 4 * i); puff.at.iCol.set([255, 77, 109, 200], 4 * i); puff.at.iAux[4 * i] = 255; } puff.visible = S.hall_talk > .02; puff.sent(); }, anchors: { origin: [0, 0, 0] }, labels: [], cam: { default: [0, 0, 3.6, 0, 0, 0] } });
};
SETS.hall.prep = () => FX.prep();
SETS.hall.world = { unit: 1, at: [0, 0, 0], lw: [1.5, 1.2, -1.15, -1.35] };
