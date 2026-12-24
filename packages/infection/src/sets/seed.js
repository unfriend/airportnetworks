// What the story opens on, once the virus itself is too small to be seen: a point of light where it lies, on the ground at Chicago, and dust in the dark round it, so that one sees
// how fast the view draws back, through fourteen powers of ten to the whole Earth. The dust lies evenly on a scale of tens (as many motes between a metre and ten as between ten and a hundred)
// and stands still in the world: what moves is the view. Units: view units, round that place.
SETS.seed = function (K) {
  const { THREE } = K, set = K.newSet('seed'), f = FX.of(set), L = TRIP.level(set, SETS.seed.world), rnd = K.rng ? K.rng(5) : Math.random, N = 1500;
  const sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, uAt = { value: new THREE.Vector4() }, uGo = { value: new THREE.Vector4() };
  const e = FX.glow(set, 1, { light: 1, fall: 5, uniforms: { uAt, uGo }, head: '/*own*/ uniform vec4 uAt; uniform vec4 uGo;', move: 'P = uAt.xyz; light *= uGo.x;' });
  e.at.iPos.set([0, 0, 0, .13]); e.at.iCol.set([255, 77, 109, 255]); e.sent(); e.material.depthTest = false; set.group.add(e);
  // the dust: a mote is a short thread along the way it goes, as long as it moves in a fiftieth of a second (uGo.z: tens a second), and a speck while the view stands
  const d = FX.links(set, N, { minPx: 1.1, maxPx: 2.4, depth: false, uniforms: { uAt, uGo }, head: '/*own*/ uniform vec4 uAt; uniform vec4 uGo;', move: `
    { float lr = iB.x - uAt.w, on = step(-1.4, lr) * step(lr, 1.7), r = on * pow(10.0, lr); A = uAt.xyz + iA.xyz * r; B = uAt.xyz + iA.xyz * (r * pow(10.0, 0.022 * uGo.z) + 0.006); Ta = B - A; Tb = Ta; light *= uGo.y * on * smoothstep(0.08, 0.5, r) * (1.0 - smoothstep(6.0, 26.0, r)); { vec3 eS = fxSeat(), ab = B - A; float near = distance(eS, A + ab * clamp(dot(eS - A, ab) / max(dot(ab, ab), 1e-9), 0.0, 1.0)); light *= smoothstep(1.0, 1.9, near); if (near < 1.0) { A = B = vec3(1e5); } } }`   /* (none goes by nearer than an arm's length to where you sit) */ });
  for (let i = 0; i < N; i++) {
    const y = 2 * rnd() - 1, a = 6.2832 * rnd(), s = Math.sqrt(1 - y * y), k = .45 + .55 * rnd();
    d.at.iA.set([s * Math.cos(a), y, s * Math.sin(a), .0022 + .0030 * rnd() * rnd()], 4 * i); d.at.iB.set([-7.4 + 13.8 * (i / N), 0, 0, .0030], 4 * i); d.at.iCol.set([170 * k, 190 * k, 235 * k, 255], 4 * i);
  }
  d.sent(); set.group.add(d);
  return Object.assign(set, { params: { trip_at: 0 }, mood: { top: '#020309', low: '#010205', pool: '#070c18', size: 1, up: 0 }, anchors: { origin: [0, 0, 0] }, labels: [], cam: { default: [0, 0, 3.6, 0, 0, 0] },
    update(S) {
      if (!L.put(S)) return; const p = L.g.position, lw = L.lw; f.uFogK.value.set(400, 0, 1, 0);
      uAt.value.set(p.x, p.y, p.z, lw); const t = S.trip_at || 0, v = Math.abs(TRIP.rawAt(t + .4).lw - TRIP.rawAt(t - .4).lw) / .8; uGo.value.set(sm(-6.25, -5.75, lw), .9 * sm(-6.95, -6.4, lw) * (1 - sm(4.6, 5.6, lw)), v, 0); d.visible = uGo.value.y > .003;
    } });
};
SETS.seed.world = { unit: 1, at: WORLD.CHI, here: true, lw: [9, 9, -12, -12], when: [[0, MARK.seed, 0, 2]] };
