// All the way in 3, lobule: a stand-in (src/SPEC.md, "The stand-ins"), in the set contract, until the scene builder S6's own
// file takes its place at this path. The liver's cut face: a dark floor and one hollow six-sided block a lobule, their tops riding in the plane.
SETS.lobule = function (K) {
  const Rd = PL.body.Rd, dc = PL.body.Fo[2] - PL.body.C[2], FIELD = .0128;
  // the radius (m) of the cut the plane makes in the liver's dome at Z: -1 until it reaches the dome's top
  const cutR = Z => { const h = dc + D3.u.uPlane.value * Math.pow(10, Z) / 2; return h < Rd ? Math.sqrt(Rd * Rd - h * h) : -1; };
  const HAND = -2.72;   // (Z: our own block gives way to its cells: cells.js)
  return stStand(K, 'lobule', { files: ['tissue', 'cells'], far: 'lob.far3', *parts(F, L, set) {
    const U = Math.pow(10, L) / 2, top = [.40, .11, .085], floor = [.16, .02, .02], S = PL.lob.seeds, R = 1e-3 / Math.sqrt(3), hex = r => Array.from({ length: 6 }, (_, k) => [r * Math.sin(k * Math.PI / 3), r * Math.cos(k * Math.PI / 3)]);
    // (a ride mesh keeps its depth under the plane in y, downwards: a prism's top is depth 0)
    const down = m => { for (let i = 0; i < m.p.length; i += 3) { m.p[i + 1] = -m.p[i + 1]; } return m; };
    const block = () => new StMesh().prism(hex((R - 1.6e-5) / U), -3.5e-4 / U, 0, { col: top, rough: .5, side: { col: [.30, .07, .06] } }, hex(1.1e-4 / U));
    const g = yield* new StMesh().ringing(40, 72, (j, i) => { const r = j === 0 ? 0 : j < 12 ? FIELD * j / 11 : FIELD * (j === 12 ? 1.0002 : Math.pow(.031 / FIELD, (j - 12) / 27)), a = 2 * Math.PI * i / 72; return [[r * Math.cos(a) / U, j < 12 ? 3.5e-4 / U : 0, r * Math.sin(a) / U], [0, 1, 0], { col: j < 12 ? floor : stLerp(top, floor, .16), rough: .5 }]; });
    const uCutR = { value: 0 }, body = 'uniform float uCutR; void d3Body(inout Surf s, vec3 L) { float r = dot(vP.xz, vP.xz), x = uCutR - r, k = smoothstep(0.3, 0.95, r / uCutR); d3Cov *= clamp(1.5 + x / max(fwidth(x), 1e-9), 0.0, 1.0); s.alb = mix(s.alb, vec3(0.30, 0.055, 0.045), k); s.N = mix(s.N, vec3(0.0, 1.0, 0.0), k); }';   // (a pixel past the cut's rim: the dome lies whole under it there; towards the rim they take the dome's own colour and slope, so no disc lies on it)
    const move = 'uniform float uCutR; void d3Move(inout vec3 p, inout vec3 n, vec4 at, vec4 q) { vec2 c = (at.xz + p.xz) * uScale; p.y *= 1.0 - smoothstep(0.3, 0.8, dot(c, c) / max(uCutR, 1e-9)); }';   // (and lie ever flatter: at the rim there is no depth to look into)
    const ride = (geo, o) => D3.mat('wet', Object.assign({ geo, cut: 'ride', body, uniforms: { uCutR }, move, side: THREE.DoubleSide }, o));
    const scale = (Z, Um) => { const s = Math.pow(10, L - Z); Um.uScale.value = s; Um.uField.value = 1e6; const R = cutR(Z) / U * s; uCutR.value = R * Math.abs(R); };
    // (from: a melt and a bit before the dome opens, .018 decades there by D3.meltW, whose table is not made in a build's turn: they are whole by then, no dark hole: what makes room never does so before what fills it has come in)
    const open = Math.log10(2 * (Rd - dc) / .4), from = open + .022, blocks = S.map((p, i) => ({ p: [p[0] / U, 0, p[1] / U], tint: [.93 + .07 * stHash(i, 1), .9 + .1 * stHash(i, 2), .9 + .1 * stHash(i, 3)], i }));
    yield; const ground = yield* g.geoing(); yield; const b0 = yield* down(block()).geoing(); yield; const rest = yield* stCrowding(b0, blocks.filter(b => b.i)); yield; const b1 = yield* down(block()).geoing(); yield; const ours = yield* stCrowding(b1, blocks.filter(b => !b.i)); yield;
    return [
      { name: 'ground', order: 9, levels: [{ px: 0, geo: ground }], mat: (l, geo) => ride(geo, { leave: true }), set: scale, from, to: -4.45, leave: [-4.25, -4.43, 19, 8], share: Z => .5 * (1 - .75 * stSm(3.4, 3.9, -Z)) },
      { name: 'blocks', size: 1e-3 / U, levels: [{ px: 8, geo: rest }], mat: (l, geo) => ride(geo, { crowd: true, leave: true }), set: scale, from, to: -4.45, leave: [-4.25, -4.43, 19, 8], share: Z => .45 * (1 - .75 * stSm(3.4, 3.9, -Z)), over: 1.3, born: false },
      { name: 'ours', size: 1e-3 / U, levels: [{ px: 8, geo: ours }], mat: (l, geo) => ride(geo, { crowd: true, leave: true }), set: scale, from, to: HAND, share: .1, born: false },
      yield* D3_CELLS(set, K, F),
    ];
  } });
};
