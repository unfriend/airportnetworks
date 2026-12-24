// The crowd: every light one kind of microbe of this field (20,000 of about 100,000 drawn: all the common kinds and a sample of the rest, as the data keeps them: SDATA.cloud). They rise out of the plots into the
// night. Unit: a metre, round WORLD.MID. Where a light hangs has no meaning (the many common ones further in), but in the net, whose places are the data's stored ones.
//   crowd_rise 0 to 1: up out of the ground;  crowd_feed: the common kinds that answer the fertiliser burn amber;  crowd_two: all sink but the two that answer the wheat line;
//   crowd_net: the 1,564 that are linked gather into the net, its links drawn;  crowd_mix: the samples shuffled: no link is left, and they drift apart
SETS.lights = function (K) {
  const { THREE } = K, set = K.newSet('lights'), f = FX.of(set), L = TRIP.level(set, SETS.lights.world), C = SDATA.cloud, M = SDATA.common, N = SDATA.net, R = FORM.rng(101), { PLOTS, MID } = WORLD, n = C.n, UP = 4.7, uA = { value: new THREE.Vector4() }, uB = { value: new THREE.Vector4() };
  const common = new Int32Array(n).fill(-1), node = new Int32Array(n).fill(-1); for (let i = 0; i < M.n; i++) common[M.idx[i]] = i; for (let i = 0; i < N.n; i++) node[N.cloudOf(i)] = i;
  const two = new Set(TRIAL.kinds.line.map(i => M.idx[i])), HEAD = `uniform vec4 uA2, uB2; attribute vec4 iFrom, iNet;
vec3 whereTo(vec3 home, vec4 from, vec4 net, float s0, out float up) { float u = clamp(uA2.x * 1.55 - 0.55 * s0, 0.0, 1.0); up = u; float e = u * u * (3.0 - 2.0 * u); vec3 p = mix(from.xyz, home, e); p.xz += 0.9 * sin(3.14159 * e) * vec2(sin(s0 * 40.0), cos(s0 * 40.0));
  float a = uT * 0.02, c = cos(a), s = sin(a); p.xz = mix(p.xz, mat2(c, s, -s, c) * p.xz, e); float k = net.w * uB2.x; vec3 q = net.xyz + uB2.y * uB2.y * 5.0 * (fract(vec3(s0 * 91.7, s0 * 47.3, s0 * 73.1)) - 0.5); q.xz = mat2(c, s, -s, c) * q.xz; return mix(p, q, k * k * (3.0 - 2.0 * k)) + 0.05 * sin(uT * vec3(0.7, 0.9, 0.6) + s0 * 60.0); }`;
  // kinds: x: common, y: answers the feed, z: one of the two, w: a chance number (bytes)
  const B = FX.beads(set, n, { minPx: .9, rough: 1, glow: 1.5, order: 55, uniforms: { uA2: uA, uB2: uB }, vhead: HEAD, move: `
    { float up; P = whereTo(iPos.xyz, iFrom, iNet, iAux.w, up); float hot = iAux.y * uA2.y, lone = iAux.z * uA2.z, sink = 1.0 - 0.93 * uA2.z * (1.0 - iAux.z); col = mix(col, vec3(1.0, 0.46, 0.07), hot); lit *= smoothstep(0.0, 0.12, up) * (0.45 + 0.55 * iAux.x) * mix(1.0, 0.35, uA2.y * (1.0 - iAux.y)) * sink * mix(1.0, 0.25, uB2.x * (1.0 - iNet.w)); lit = min(1.0, lit * (1.0 + 0.8 * hot));
      col = mix(col, vec3(1.0, 0.97, 0.9), lone); r *= 1.0 + 0.5 * hot + 5.0 * lone; lit = mix(lit, 1.0, lone); on = step(0.004, lit); }` }), G = B.geometry;
  const from = new Float32Array(4 * n), net = new Float32Array(4 * n), PH = [[120, 200, 235], [150, 220, 190], [205, 205, 235], [235, 200, 170], [170, 190, 240], [215, 230, 180], [235, 185, 205], [180, 225, 225]].map(c => c);
  for (let i = 0; i < n; i++) {
    const p = PLOTS[Math.floor(R() * 24)], c = common[i], a = 6.28318 * R(), y = 2 * R() - 1, s = Math.sqrt(1 - y * y), q = (c >= 0 ? .95 : .55 + .75 * Math.cbrt(R())) * (c >= 0 ? Math.cbrt(R()) * .86 : 1), col = PH[C.phy[i] % 8];
    from.set([p.x0 + 3 * R() - MID[0], .02, p.z0 + 4 * R() - MID[2], 0], 4 * i); B.at.iPos.set([7.2 * q * s * Math.cos(a), UP + 2.9 * q * y, 6.4 * q * s * Math.sin(a), c >= 0 ? .030 : .020], 4 * i); B.at.iCol.set([...col, c >= 0 ? 235 : 150], 4 * i); B.at.iAux.set([c >= 0 ? 255 : 90, c >= 0 && TRIAL.kinds.fert[c] ? 255 : 0, two.has(i) ? 255 : 0, 255 * R()], 4 * i);
    const k = node[i]; if (k >= 0) net.set([N.xyz[3 * k] * 3.7, UP + .1 + N.xyz[3 * k + 1] * 2.9, N.xyz[3 * k + 2] * 3.7, 1], 4 * i);
  }
  G.setAttribute('iFrom', new THREE.InstancedBufferAttribute(from, 4)); G.setAttribute('iNet', new THREE.InstancedBufferAttribute(net, 4)); B.sent(); B.name = 'kinds'; L.g.add(B);
  // ---- the links: the strongest first; as many as an eye can take (the panel says how many there are)
  const NL = Math.min(N.links, 7000), LK = FX.links(set, NL, { minPx: .5, maxPx: 1.4, light: .11, depth: false, order: 61, uniforms: { uB2: uB }, head: 'uniform vec4 uB2;', move: '{ float a = uT * 0.02, c = cos(a), s = sin(a), g = clamp(uB2.x * 1.8 - 0.8 - 0.4 * iAux.z * 0.5, 0.0, 1.0), cut = step(uB2.y * 1.3, iAux.z + 0.02); A.xz = mat2(c, s, -s, c) * A.xz; B.xz = mat2(c, s, -s, c) * B.xz; Ta = B - A; Tb = Ta; light *= g * cut * (1.0 - uB2.y); }' });
  for (let i = 0; i < NL; i++) { const a = N.ij[2 * i], b = N.ij[2 * i + 1], pa = N.cloudOf(a), pb = N.cloudOf(b); LK.at.iA.set([net[4 * pa], net[4 * pa + 1], net[4 * pa + 2], .004], 4 * i); LK.at.iB.set([net[4 * pb], net[4 * pb + 1], net[4 * pb + 2], .004], 4 * i); LK.at.iCol.set([170, 200, 240, 255], 4 * i); LK.at.iAux[4 * i + 2] = 255 * R(); } LK.sent(); LK.name = 'links'; L.g.add(LK);
  return Object.assign(set, { params: { trip_at: 0, crowd_rise: 0, crowd_feed: 0, crowd_two: 0, crowd_net: 0, crowd_mix: 0 }, anchors: { origin: [0, 0, 0] }, labels: [], cam: { default: [0, 0, 3.6, 0, 0, 0] },
    update(S) { if (!L.put(S)) return; f.fog(60, 0); uA.value.set(S.crowd_rise, S.crowd_feed, S.crowd_two, 0); uB.value.set(S.crowd_net, S.crowd_mix, 0, 0); B.visible = S.crowd_rise > .002; LK.visible = S.crowd_net > .3 && S.crowd_mix < .97; } });
};
SETS.lights.world = { unit: 1, at: WORLD.MID, lw: [2, 1.6, -1, -1.4], when: [[MARK.night, MARK.light + 8, .5, 3]] };
