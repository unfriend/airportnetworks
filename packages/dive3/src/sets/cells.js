// All the way in 3, the liver's cells (D3_CELLS): a stand-in (src/SPEC.md, "The stand-ins"), in the set contract, until the scene builder S6's own
// file takes its place at this path. Our lobule from Z -2.72 in: plates of box-shaped cells riding in the plane, a floor between, red cells as flat balls.
function* D3_CELLS(set, K, F) {
  const U = Math.pow(10, set.L) / 2, HAND = -2.72, C = PL.cell, wide = 2 * C.box[2], apart = 2 * Math.abs(C.channels[0].z), pitch = 2 * C.box[0], S0 = PL.lob.seeds[0], R = 1e-3 / Math.sqrt(3);
  const hexIn = (x, z, r) => { const a = Math.abs(x), b = Math.abs(z); return a < r * .8660 && b < r - a * .57735; };
  const geoRide = function* (m) { for (let i = 1; i < m.p.length; i += 3) m.p[i] = -m.p[i]; return yield* m.geoing(); }, top = [.40, .11, .085];
  const cell = new StMesh().prism([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(p => [p[0] * (C.box[0] - 3e-7) / U, p[1] * (C.box[2] - 3e-7) / U]), -2.4e-5 / U, 0, { col: top, rough: .45, side: { col: [.36, .10, .08] } });
  const list = [], red = [], redDeep = [];
  for (let j = 14; j >= -14; j--) for (let i = -24; i <= 24; i++) {   // (from the seat's side on, so that a plate's pixels hide the ones behind it)
    if (i === -24 && j % 4 === 0) yield;
    const x = C.at[0] + i * pitch, z = j * apart, h = stHash(i + 31, j + 7);
    if (hexIn(x - S0[0], z - S0[1], R - 2.2e-5) && Math.hypot(x - S0[0], z - S0[1]) > 1.15e-4 && (i || j)) list.push({ p: [x / U, 0, z / U], tint: [.9 + .1 * h, .88 + .12 * stHash(j, i), .9] });
    if (Math.abs(i) < 9 && Math.abs(j) < 4) for (const k of [.2, .7]) (j < -1 || j > 1 ? redDeep : red).push({ p: [(x + pitch * (k + .2 * h)) / U, 6e-6 / U, (z + apart / 2) / U], s: 1, q: stYaw(3 * h) });
  }
  const hex = Array.from({ length: 6 }, (_, k) => [(S0[0] + (R - 1.6e-5) * Math.sin(k * Math.PI / 3)) / U, (S0[1] + (R - 1.6e-5) * Math.cos(k * Math.PI / 3)) / U]);
  const floor = new StMesh().prism(hex, -1e-6 / U, 0, { col: top, rough: .45, side: { col: [.30, .07, .06] } }), disc = new StMesh().ball([0, 0, 0], [3.9e-6 / U, 1.3e-6 / U, 3.9e-6 / U], 4, 8, { col: [.62, .05, .04], rough: .3 });
  // (the channels sink and darken as the cells are born: at the hand-over the floor is the block's own top)
  const uDeep = { value: 0 }, sink = 'uniform float uDeep; void d3Body(inout Surf s, vec3 L) { s.alb = mix(s.alb, vec3(0.24, 0.025, 0.02), uDeep); }';
  const at = (Z, u) => { u.uScale.value = Math.pow(10, set.L - Z); u.uField.value = 1e6; }, none = { value: 0 };
  const uSink = { value: 0 }, down = 'uniform float uSink; void d3Move(inout vec3 p, inout vec3 n, vec4 at, vec4 q) { p.y += uSink; }', deep = Z => stSm(HAND, HAND - .35, Z);
  // (one program for the three: only the floor's two numbers ever move)
  const ride = (geo, d = none, y = none) => D3.mat('wet', { geo, cut: 'ride', side: THREE.DoubleSide, crowd: true, body: sink, move: down, uniforms: { uDeep: d, uSink: y } });
  yield; const f0 = yield* geoRide(floor); yield; const floorG = yield* stCrowding(f0, [{ p: [0, 0, 0] }]); yield; const c0 = yield* geoRide(cell); yield; const plates = yield* stCrowding(c0, list); yield; const r0 = yield* geoRide(disc); yield; const reds = yield* stCrowding(r0, red); yield; const r1 = yield* geoRide(disc); yield; const redsFar = yield* stCrowding(r1, redDeep); yield;
  return stParts(set, set.L, [
    { name: 'floor', levels: [{ px: 0, geo: floorG }], mat: (l, geo) => ride(geo, uDeep, uSink), from: HAND, to: -5.8, share: Z => .4 * (1 - .8 * stSm(3.9, 4.4, -Z)), order: 8,   // (order: what lies behind is drawn last, or its pixels are paid for twice)
      set(Z, u) { at(Z, u); uDeep.value = deep(Z); uSink.value = (2.3e-5 * deep(Z) + 2e-7) / U; } },
    { name: 'plates', size: pitch / U, levels: [{ px: 7, geo: plates }], mat: (l, geo) => ride(geo), set: at, from: HAND, to: -5.8, share: Z => .4 * (1 - .8 * stSm(3.9, 4.4, -Z)), over: 1.3, born: false, order: 7 },
    { name: 'red', size: 7.8e-6 / U, levels: [{ px: 8, geo: reds }], mat: (l, geo) => ride(geo), set: at, to: -5.4, share: .05, order: 6 },
    // (the far channels' red cells: from here on they lie too deep between the plates to be seen from the seat or on a page)
    { name: 'red.far', size: 7.8e-6 / U, levels: [{ px: 8, geo: redsFar }], mat: (l, geo) => ride(geo), set: at, to: -4.76, share: .01, order: 6 },
  ], 'cells');
}
