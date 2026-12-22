// All the way in 3, cell: a stand-in (src/SPEC.md, "The stand-ins"), in the set contract, until the scene builder S7's own
// file takes its place at this path. A box with a thin wall, cut at uCut; a lid that sinks and becomes the floor (uLid, then uTide); mitochondria as short rods.
SETS.cell = function (K) {
  const C = PL.cell, HX = p => [C.box[0], C.box[1], C.box[2]];
  return stStand(K, 'cell', { files: ['cell'], far: 'cell.lid', reach: 1.13,
    sdf: p => { const U = ZF('size_hepatocyte') / 2; return Math.max(Math.abs(p[0]) - C.box[0] / U, Math.abs(p[1]) - C.box[1] / U, Math.abs(p[2]) - C.box[2] / U); },
    *parts(F, L) {
      const U = Math.pow(10, L) / 2, c = C.at.map(v => v / U), [a, b, d] = HX().map(v => v / U), t = C.walls.thick / U, wall = [.42, .13, .10], in1 = [.36, .17, .11];
      const rect = (x, z) => [[c[0] - x, c[2] - z], [c[0] + x, c[2] - z], [c[0] + x, c[2] + z], [c[0] - x, c[2] + z]];
      const shell = new StMesh(), side = (x, z, s) => { const q = rect(x, z); for (let i = 0; i < 4; i++) { const p = q[i], r = q[(i + 1) % 4], n = [[0, 0, -s], [s, 0, 0], [0, 0, s], [-s, 0, 0]][i], id = [[p, c[1] - b], [r, c[1] - b], [r, c[1] + b], [p, c[1] + b]].map(([v, y]) => shell.v([v[0], y, v[1]], n, { col: wall, thick: t, rough: .4 })); shell.t(id[0], id[1], id[2]); shell.t(id[0], id[2], id[3]); } };
      side(a - 5e-8 / U, d - 5e-8 / U, 1); side(a - 5e-8 / U - t, d - 5e-8 / U - t, -1);
      // (the lid: rings out from under the focus to its four sides, each a sixth wider than the last, since it takes its haze a vertex)
      const hx = a - 5e-8 / U - t * .5, hz = d - 5e-8 / U - t * .5, ang = [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(q => Math.atan2(c[2] + q[1] * hz - F[2], c[0] + q[0] * hx - F[0]));
      for (let i = 0; i < 44; i++) ang.push(-Math.PI + 2 * Math.PI * (i + .5) / 44);
      ang.sort((p, q) => p - q);
      yield; const lid = yield* new StMesh().ringing(40, 48, (j, i) => { const u = Math.cos(ang[i]), v = Math.sin(ang[i]), far = Math.min((c[0] + Math.sign(u) * hx - F[0]) / u, (c[2] + Math.sign(v) * hz - F[2]) / v), r = j ? far * Math.pow(.86, 39 - j) : 0; return [[F[0] + u * r, 0, F[2] + v * r], [0, 1, 0], { col: [1, 1, 1], rough: .4 }]; });
      // (the rods: at heights the floor uncovers, none in the nucleus or through the wall)
      const list = [], N = C.nucleus, rod = new StMesh().tube([[-.6e-6 / U, 0, 0], [0, .05e-6 / U, 0], [.6e-6 / U, 0, 0]], .38e-6 / U, 8, { col: [.60, .20, .06], rough: .3 });
      for (let i = 0; i < 900 && list.length < 330; i++) {
        if (i % 16 === 15) yield;
        const p = [(stHash(i, 1) * 2 - 1) * 11, 0, (stHash(i, 2) * 2 - 1) * 12.6].map(v => v * 1e-6), y = (3.1 - 5.2 * stHash(i, 3)) * 1e-6, q = [C.at[0] + p[0], y, C.at[2] + p[2]];
        if (Math.hypot(q[0] - N.at[0], q[1] - N.at[1], q[2] - N.at[2]) < N.r + .9e-6 || list.some(o => Math.hypot(o.m[0] - q[0], o.m[1] - q[1], o.m[2] - q[2]) < 1.0e-6)) continue;
        const h = stHash(i, 4), e = stHash(i, 5) * .5 - .25, y1 = stYaw(6.28 * h); list.push({ m: q, p: q.map(v => v / U), s: .85 + .4 * h, q: dqMul(y1, [0, 0, Math.sin(e / 2), Math.cos(e / 2)]), tint: [.9 + .1 * h, .85 + .15 * stHash(i, 6), .8] });
      }
      const uTone = { value: new THREE.Vector3() }, A = [.40, .11, .085], tone = 'uniform vec3 uTone; void d3Body(inout Surf s, vec3 L) { s.alb = uTone; }';
      // (a thing with a cut is shaded wherever a triangle of it lies, seen or not: so the walls end at the cut, and a
      // rod wholly over the cut or under the floor is not drawn. uSpan: the two heights, the floor's and the cut's, in the set's units)
      const uSpan = { value: new THREE.Vector2(-1e6, 1e6) }, span = Z => { const v = D3.u, s = Math.pow(10, L - Z); uSpan.value.set((v.uLid.value - (v.uCut.value - v.uTide.value) - .02) / s, (v.uCut.value + .04) / s); }, move = b => `uniform vec2 uSpan; void d3Move(inout vec3 p, inout vec3 n, vec4 at, vec4 q) { ${b} }`;
      const less = Z => 1 - .8 * stSm(5.4, 6.1, -Z);   // (of the view, as it leaves: at -5.8 the floor is a sixth of it)
      const lidG = yield* lid.geoing(), rods = yield* stCrowding(rod.geo(), list); yield;
      return [
        { name: 'wall', size: 2 * a, levels: [{ px: 8, geo: shell.geo() }], mat: (l, geo) => D3.mat('wet', { geo, cut: 'cap', inside: 'slab', move: move('p.y = min(p.y, uSpan.y);'), uniforms: { uSpan } }), set: span, from: -4.05, share: Z => Math.min(.15, .04 * Math.pow(10, 2 * (-4.6 - Z))) * less(Z), over: 1.5, born: false, to: -5.9, order: 2 },
        { name: 'lid', size: 2 * a, levels: [{ px: 7, geo: lidG }], mat: (l, geo) => D3.mat('wet', { geo, body: tone, leave: true, uniforms: { uTone } }), born: false, to: -6.2, leave: [-5.2, -6.18, 19, 1.5], share: Z => Math.min(.6, .15 * Math.pow(10, 2 * (-4.6 - Z))) * less(Z),
          set(Z, u, o) { const v = D3.u, k = stSm(-4.1, -4.5, Z), s = Math.pow(10, L - Z); o.position.y = (v.uLid.value - (v.uCut.value - v.uTide.value)) / s;
            uTone.value.set(A[0] + (in1[0] - A[0]) * k, A[1] + (in1[1] - A[1]) * k, A[2] + (in1[2] - A[2]) * k); } },
        { name: 'rods', size: 1.9e-6 / U, levels: [{ px: 8, geo: rods }], mat: (l, geo) => D3.mat('wet', { geo, cut: 'cap', inside: 'tube', crowd: true, leave: true, move: move(`float r = ${(.62e-6 / U).toFixed(6)} * at.w; if (at.y - r > uSpan.y || at.y + r < uSpan.x) p = vec3(0.0);`), uniforms: { uSpan } }), set: span, from: -4.3, to: -6.2, leave: [-5.2, -6.18, 19, 1.5], share: Z => Math.min(.15, .04 * Math.pow(10, 2 * (-4.6 - Z))) * less(Z), over: 1.6, born: false, order: 3 },
      ];
    } });
};
