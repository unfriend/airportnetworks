// 255 people: a glass slide for each, upright in a ring round you, in the study's 20 age groups (src/README.md, "people"). Nobody is told apart: the slides are drawn
// alike, none can be picked, none has an age of its own; how many stand in a group is the study's (OVARY3D_DATA.groups), the groups are clusters, not columns.
//   people_on    0 dark .. 1 all lit, one after another in no order of age
//   people_ring  0 the lights where the older scars are (mark's diary) .. 1 the ring
//   people_pick  0 .. 1  one slide comes forward to where the bench's clean slide lies
// A stand-in in its forms (models/people.mjs); the places are meant to stay.
SETS.people = function (K) {
  const { THREE, clamp } = K, set = K.newSet('people'), fx = FX.of(set), geo = n => MODELS.geo('people', n), r = K.rng(255), GR = OVARY3D_DATA.groups, N = OVARY3D_DATA.facts.donors, st = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  // the ring: from 156 degrees to your left (the youngest) round the front to 156 to your right, a gap behind you; each group a loose cluster in its own stretch
  const P = [], SPAN = 312 / GR.length; GR.forEach((g, k) => { const mid = -156 + (k + .5) * SPAN, mine = []; for (let i = 0; i < g.n; i++) { let best = null, bd = -1; for (let q = 0; q < 24; q++) { const a = (mid + (r() - .5) * SPAN * .74) * Math.PI / 180, R = 1.28 + .52 * r(), y = -.26 + .66 * r(), p = [R * Math.sin(a), y, -R * Math.cos(a), a]; let d = 9; for (const o of mine) d = Math.min(d, Math.hypot(p[0] - o[0], (p[1] - o[1]) * .55, p[2] - o[2])); if (d > bd) { bd = d; best = p; } } mine.push(best); P.push(best); } });
  const uRing = { value: 1 }, uOnn = { value: 1 }, uPickd = { value: 0 }, U = { uRing, uOnn, uPickd };
  // where each light starts: at one of the older scars (mark's own places, scattered a little)
  const OLD = typeof GL !== 'undefined' && GL.sets && GL.sets.mark && GL.sets.mark.api ? GL.sets.mark.api() : null, from = new Float32Array(4 * N), order = Array.from({ length: N }, (_, i) => i); for (let i = N - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  const pick = P.reduce((b, p, i) => (Math.abs(p[3] - .12) + Math.abs(p[1]) < Math.abs(P[b][3] - .12) + Math.abs(P[b][1]) ? i : b), 0);
  for (let i = 0; i < N; i++) { const s = OLD ? OLD.old(i % OLD.n) : [Math.cos(i) * 1.3, Math.sin(i) * 1.1, 0]; from.set([s[0] + (r() - .5) * .16, s[1] + (r() - .5) * .16, s[2] + .2, (order[i] + .5) / N], 4 * i); }
  // (the slide that comes forward: its place on the bench, sets/bench.js, view `default`)
  const TO = [.86, -.20, .12], HEAD = '\n#ifdef attribute\nattribute vec4 iFrom;\n#endif\nuniform float uRing, uOnn, uPickd; float lamp(float k) { return smoothstep(k * 0.9, k * 0.9 + 0.1, uOnn); }', FLY = `float rg = smoothstep(0.25 * iFrom.w, 0.75 + 0.25 * iFrom.w, uRing);`;
  const give = g => g.setAttribute('iFrom', new THREE.InstancedBufferAttribute(from, 4));
  const place = (name, list, o) => { const g = FX.inst(geo(name), list.length), f = new Float32Array(4 * list.length), q = new THREE.Quaternion(), e = new THREE.Euler(); list.forEach((i, k) => { const p = P[i]; g.attributes.iPos.array.set([p[0], p[1], p[2], 1], 4 * k); q.setFromEuler(e.set(0, -p[3] + .5 * Math.sin(i * 7.1), 0)); g.attributes.iQuat.array.set([q.x, q.y, q.z, q.w], 4 * k); g.attributes.iTint.array[4 * k + 3] = i === pick ? 255 : 0; f.set(from.subarray(4 * i, 4 * i + 4), 4 * k); }); g.setAttribute('iFrom', new THREE.InstancedBufferAttribute(f, 4));
    const m = new THREE.Mesh(g, FX.solid(set, Object.assign({ geo: g, uniforms: U, head: HEAD + ' varying float vLamp;', move: `${FLY} vLamp = lamp(iFrom.w); at.w = smoothstep(0.7, 1.0, uRing) * mix(1.0, 1.0 + 3.2 * uPickd, step(0.5, tint.a)); at.xyz = mix(iFrom.xyz, at.xyz, rg); at.y += 0.012 * sin(uT * 0.5 + 40.0 * iFrom.w); at.xyz = mix(at.xyz, vec3(${TO.join(', ')}), step(0.5, tint.a) * uPickd);` }, o))); m.frustumCulled = false; set.group.add(m); return m; };
  const all = P.map((_, i) => i), slides = place('slide', all, { coat: 1, body: 'm.col *= mix(0.25, 1.0, vLamp); m.emi += vec3(1.0, 0.78, 0.48) * 0.035 * vLamp;' }), stains = [0, 1, 2].map(s => place('stain' + s, all.filter(i => i % 3 === s), { body: 'm.col *= mix(0.2, 1.0, vLamp); m.emi += m.col * 0.55 * vLamp;' }));
  const lampMove = `${FLY} float on_ = lamp(iFrom.w); P = mix(iFrom.xyz, P, rg); P.y += 0.012 * sin(uT * 0.5 + 40.0 * iFrom.w); r *= on_;`;
  const glow = FX.glow(set, N, { light: .9, fall: 16, uniforms: U, head: HEAD, move: lampMove + ' light *= on_ * (0.86 + 0.14 * sin(uT * 0.9 + 60.0 * iFrom.w)); r *= mix(1.7, 1.0, rg);' }), bulbs = FX.beads(set, N, { split: false, minPx: .9, glow: 2.6, uniforms: U, head: HEAD, move: lampMove + ' lit *= on_; col *= mix(0.15, 1.0, on_); r *= 1.0 - smoothstep(0.08, 0.2, uRing) * (1.0 - smoothstep(0.65, 0.8, uRing));'   // (on the way out only the glow: in a headset they fly past you)
   });
  P.forEach((p, i) => { const q = [p[0], p[1] - .115, p[2]]; glow.at.iPos.set([...q, .11], 4 * i); glow.at.iCol.set([255, 214, 150, 150], 4 * i); bulbs.at.iPos.set([...q, .0085], 4 * i); bulbs.at.iCol.set([255, 224, 170, 255], 4 * i); }); give(glow.geometry); give(bulbs.geometry); glow.sent(); bulbs.sent(); set.group.add(glow, bulbs);
  const at = k => { const a = (-156 + (k + .5) * SPAN) * Math.PI / 180; return [1.5 * Math.sin(a), .50, -1.5 * Math.cos(a)]; };
  return Object.assign(set, {
    mood: { top: '#0c0e15', low: '#06070b', pool: '#1c2130', size: 1.3, up: .1 },
    params: { people_on: 1, people_ring: 1, people_pick: 0 },
    update(S) { uRing.value = clamp(S.people_ring, 0, 1); set.xr.in = st(.1, .7, uRing.value); uOnn.value = clamp(S.people_on, 0, 1) * 1.001; uPickd.value = st(0, 1, S.people_pick); const k = 1 - .75 * uPickd.value; fx.gain(.30 * k, .55 * k, 1, 1); slides.visible = uRing.value > .7; for (const s of stains) s.visible = slides.visible; },
    anchors: { center: [0, 0, 0], young: at(1), old: at(18), front: [0, 0, -1.5] },
    labels: [],
    // (diary: mark's own; pick: the bench's default; seat: where you sit in a headset, in the middle)
    cam: { default: [-16, 20, 4.9, 0, -.05, 0], ring: [-16, 20, 4.9, 0, -.05, 0], arc: [0, 6, 1.75, 0, .02, -.50], diary: [-4, 5, 4.9, 0, 0, 0], pick: [0, 14, 3.7, 0, -.05, 0], seat: [0, 2, .1, 0, .05, 0] },
    xr: { unit: 1.5, seat: 'seat', in: 1 },   // (in: how far the headset has gone from the page's view to the seat: the lights start at mark's scars, in front of you, and go out round you)
    controls: [],
    explore: () => ({ people_on: 1, people_ring: 1, people_pick: 0 }),
    api: () => ({ n: N, groups: GR.map(g => g.n) }),
  });
};
SETS.people.prep = ms => MODELS.prep('people', ms);
