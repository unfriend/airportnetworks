// The egg: one human egg cell in its clear shell (zona pellucida), the corona standing on it, the cloud (cumulus) round that, its jelly as
// fine silk. Lit from behind against near black, as a planet with its air. sets/eggk.js works the ball and the cells out in every pixel;
// models/egg.mjs says where each cell sits. One unit is about 105 micrometers: the cell's radius .5, the shell's outside .70.
//   egg_near   0 only its rim is lit, from behind, a small thing in the dark .. 1 fully seen
//   egg_cloud  0 the bare egg .. 1 the corona and the whole cloud (they come from the shell outwards, and leave the other way round)
//   egg_far    0 here .. 1 a point of light at the place it has inside the ovary (OVARY3D_DATA.place.egg, the organ's own frame)
SETS.egg = function (K) {
  const { THREE, clamp, lerp } = K, set = K.newSet('egg'), M = MODELS.meta('egg'), n = M.n, G = new THREE.Group(), fx = FX.of(set), v3 = a => ({ value: new THREE.Vector3(...a) }), st = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  fx.fog(4.2, .13); set.group.add(G);
  const uCloud = { value: 1 }, uFar = { value: 0 };
  // the cloud swims, its strings as one; and it comes and goes from the shell outwards, each cell in its own time
  const SWIM = `uniform float uCloud, uFar;
vec3 swim(vec3 P, float rn) { vec3 u = normalize(P), w = sin(P.yzx * vec3(2.1, 1.7, 1.9) + uT * vec3(0.23, 0.19, 0.17) + vec3(0.0, 2.0, 4.0)); return P + (w - u * (dot(w, u) * 0.6)) * (0.055 * rn * rn + 0.002); }
float here(float rn, float j) { float a = sqrt(rn) * 0.74 + 0.10 * j; return smoothstep(a, a + 0.16, uCloud); }
`, HEAD = '#ifdef attribute\n' + SWIM + '#endif\n', RN = 'clamp((length(P) - 0.74) / 1.15, 0.0, 1.0)';
  const ball = EGGK.ball(set), U = ball.material.uniforms; const uBall = U.uA = { value: 1 }; G.add(ball); U.uLitC.value.set(1, .83, .60);
  const uLit = { value: U.uLit.value.clone() }, cells = EGGK.cells(set, n, { uniforms: { uLit, uLitC: v3([1, .86, .68]), uFront: v3([0, 0, 0]), uCloud, uFar }, head: HEAD, dense: .86, bump: .26, move: `
  { float rn = ${RN}, k = here(rn, S.w); vec3 u = normalize(P); P = swim(P, rn) + u * ((1.0 - k) * (0.10 + 0.40 * S.w)); k *= smoothstep(0.1, 0.9, uA); ra *= k; rb *= k; on = smoothstep(0.02, 0.35, k) * (1.0 - uFar); }`, body: 'c += vCol * uFront * (vS.y * (0.6 + 2.0 * nv) * (0.4 + 0.6 * side));' }), CU = cells.material.uniforms;
  { const p = MODELS.arr('egg', 'pos'), q = MODELS.arr('egg', 'ax'), P = cells.at.iP, A = cells.at.iQ, s0 = MODELS.arr('egg', 's'), c0 = MODELS.arr('egg', 'col');
    // (the ones nearest to you are drawn first, so that the many behind them cost nothing: they sway, but keep their places as they are seen from every view of this set)
    const far = i => .21 * p[4 * i] - .17 * p[4 * i + 1] - .96 * p[4 * i + 2], row = Array.from({ length: n }, (_, i) => i).sort((i, j) => far(i) - far(j));
    row.forEach((i, j) => { for (let k = 0; k < 4; k++) { P[4 * j + k] = p[4 * i + k] * (k > 2 ? M.sw : M.sp); A[4 * j + k] = q[4 * i + k] * (k > 2 ? M.sw : 1 / 32767); cells.at.iS[4 * j + k] = s0[4 * i + k]; cells.at.iC[4 * j + k] = c0[4 * i + k]; } }); } G.add(cells);
  // the jelly between the cells: threads of silk, a slow shimmer running along them
  let silk;
  { const tn = MODELS.arr('egg', 'tn'), tp = MODELS.arr('egg', 'tp'), tw = MODELS.arr('egg', 'tw'), C = []; for (let i = 0, o = 0; i < tn.length; i++) { const pts = []; for (let k = 0; k < tn[i]; k++, o += 3) pts.push([tp[o] * M.sp, tp[o + 1] * M.sp, tp[o + 2] * M.sp]); C.push({ pts, w: tw[2 * i], light: tw[2 * i + 1], col: i % 3 ? '#e6d6c4' : '#c9d2e6' }); }
    silk = FX.threads(set, C, { light: .15, minPx: .6, maxPx: 2.5, order: 40, uniforms: { uCloud, uFar }, head: HEAD, move: `{ vec3 P = A; float ra = ${RN}; P = B; float rb = ${RN}, k = here(min(ra + 0.05, 1.0), 0.5); A = swim(A, ra); B = swim(B, rb); light *= k * (1.0 - uFar) * (1.0 - 0.75 * smoothstep(0.25, 0.7, rb)); }`, body: 'c *= smoothstep(0.0, 0.32, vX.y) * smoothstep(1.0, 0.55, vX.y) * (0.42 + 1.9 * pow(0.5 + 0.5 * sin(vX.y * 6.5 + vX.z * 6.2832 - uT * 0.42), 6.0));' }); G.add(silk); }
  // the light behind it, in the haze: what makes the dark round it air and not nothing. The last one is the egg as a point of light
  const air = FX.glow(set, 4, { light: 1, fall: 3.6, order: 20 }), AIR = [[-.30, .36, -1.0, 1.9, 255, 200, 140, 14], [-.10, .12, -1.2, 2.7, 118, 150, 222, 9]]; AIR.forEach((a, i) => air.at.iCol.set(a.slice(4), 4 * i)); air.at.iCol.set([255, 226, 176, 0, 255, 196, 120, 0], 8); set.group.add(air);
  const E = OVARY3D_DATA.place.egg, q = new THREE.Quaternion(), ax = new THREE.Vector3(.2, 1, .1).normalize(), L1 = new THREE.Vector3(...M.lit), L0 = new THREE.Vector3(-.20, .26, -.95).normalize(), L = new THREE.Vector3();
  return Object.assign(set, { mood: { top: '#080a12', low: '#060506', pool: '#10131f', size: .9, up: .2 }, params: { egg_near: 1, egg_cloud: 1, egg_far: 0 },
    update(S, t) {
      const f = st(0, 1, S.egg_far), nr = clamp(S.egg_near, 0, 1), s = Math.pow(.012, f) * (1 + .005 * Math.sin(t * .7)); G.scale.setScalar(s); G.position.set(E[0] * f, E[1] * f, E[2] * f);
      uCloud.value = S.egg_cloud; uFar.value = st(.64, .84, f); uBall.value = set.uA.value * (1 - st(.72, .90, f)); cells.visible = silk.visible = S.egg_cloud > .003 && f < .85; ball.visible = f < .90; ball.material.depthWrite = uBall.value > .98;
      // from the rim alone to the whole egg: the light comes round from right behind it, the cell lets more of it through
      const w = st(0, 1, nr); L.copy(L0).lerp(L1, w).normalize(); U.uLit.value.set(L.x, L.y, L.z, lerp(1.05, 1.35, w)); uLit.value.set(L.x, L.y, L.z, lerp(1.0, 2.35, w)); U.uDense.value = lerp(9, 1, w); U.uSheen.value = w; U.uSolid.value = CU.uSolid.value = w; CU.uCell.value.z = lerp(9, .86, w); CU.uCell.value.w = w;
      U.uFront.value.set(.026 * w, .025 * w, .040 * w); CU.uFront.value.set(.046 * w, .036 * w, .040 * w);
      q.setFromAxisAngle(ax, .35 * Math.sin(t * .045)); U.uTurn.value.set(q.x, q.y, q.z, q.w);
      const h = air.at, g = lerp(.55, 1, w) * (1 - st(.3, .9, f)), k = Math.pow(s, .7); for (let i = 0; i < 2; i++) { const a = AIR[i], o = 4 * i; h.iPos[o] = G.position.x + a[0] * s; h.iPos[o + 1] = G.position.y + a[1] * s; h.iPos[o + 2] = G.position.z + a[2] * s; h.iPos[o + 3] = a[3] * k; h.iCol[o + 3] = a[7] * g; }
      h.iPos[8] = G.position.x; h.iPos[9] = G.position.y; h.iPos[10] = G.position.z; h.iPos[11] = f > .45 ? lerp(.10, .034, st(.6, 1, f)) : 0; h.iCol[11] = 255 * st(.55, .86, f); h.iPos[12] = h.iPos[8]; h.iPos[13] = h.iPos[9]; h.iPos[14] = h.iPos[10]; h.iPos[15] = f > .45 ? lerp(.6, .34, st(.4, 1, f)) : 0; h.iCol[15] = 9 * st(.45, .95, f); air.sent();
    },
    anchors: { cell: [0, 0, .50], zona: [.50, .36, .20], polar: [.27, .39, .26], corona: [.80, -.50, .20], light: E, center: [0, 0, 0] }, labels: [],
    // (far: the join with the ovary, its view `whole`: the same six numbers)
    cam: { default: [-18, 9, 4.4, 0, 0, 0], all: [-18, 9, 5.5, 0, 0, 0], small: [-30, 6, 7.0, 0, 0, 0], near: [-12, 10, 2.6, 0, 0, 0], far: (OVARY3D_DATA.place.view || {}).whole || [-14, 8, 5.0, .12, .12, 0] },
    controls: [], explore: () => ({ egg_near: 1, egg_cloud: 1, egg_far: 0 }), api: () => ({ cells: n }) });
};
SETS.egg.prep = ms => EGGK.prep(ms) && MODELS.prep('egg', ms);
