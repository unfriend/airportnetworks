// All the way in 3, nucleus: a stand-in (src/SPEC.md, "The stand-ins"), in the set contract, until the scene builder S8's own
// file takes its place at this path. A hollow ball for the envelope with rings for its pores, and 46 balls for the chromosomes, number 4 warm.
SETS.nucleus = function (K) {
  return stStand(K, 'nucleus', { files: ['nucleus'], far: 'nuc.far', *parts(F, L) {   // (a generator: it yields where a load step may end)
    const c = F.map(x => -x), shell = new StMesh(), T = PL.nuc.terr.CH, lilac = [.34, .28, .50], Fl = Math.hypot(...F); yield;   // (the territories' places are about 40 ms of work of their own)
    // (the ball's pole towards the focus, so the grid is finest where we go in)
    const e2 = stUnit(F), e1 = stUnit(stCross(e2, [0, 0, 1])), e3 = stCross(e1, e2), turn = v => [0, 1, 2].map(k => e1[k] * v[0] + e2[k] * v[1] + e3[k] * v[2]);
    shell.ball(c, 1, 44, 60, { col: [.34, .28, .50], rough: .3, cut: [1, .955] }, turn); yield;
    shell.ball(c, .955, 30, 44, { col: lilac, rough: .4, cut: [-.955, 1], inside: true }, turn);
    yield; const shellG = shell.geo(); yield;
    // the pores: rings lying on the envelope, all of an even spread near the focus, fewer and fewer round the ball
    const NP = 1500, rp = 6e-8 / (Math.pow(10, L) / 2), ring = new StMesh().tube(Array.from({ length: 11 }, (_, i) => [rp * Math.cos(i / 10 * 2 * Math.PI), 0, rp * Math.sin(i / 10 * 2 * Math.PI)]), rp * .34, 5, { col: [.62, .50, .72], rough: .3, cut: [rp * .34, 0] }), pores = [];
    for (let i = 0; i < NP; i++) { const y = 1 - (2 * i + 1) / NP, q = Math.sqrt(1 - y * y), a = i * Math.PI * (3 - Math.sqrt(5)), n = [q * Math.cos(a), y, q * Math.sin(a)], w = Math.sqrt((1 + n[1]) / 2); pores.push({ d: Math.hypot(n[0] - F[0], n[1] - F[1], n[2] - F[2]), p: n.map((v, k) => v * 1.004 + c[k]), q: w < 1e-3 ? [1, 0, 0, 0] : [n[2] / (2 * w), 0, -n[0] / (2 * w), w] }); }
    pores.sort((a, b) => a.d - b.d); yield;
    const blob = new StMesh().ball([0, 0, 0], 1, 10, 16, { col: [1, 1, 1], rough: .6 }).geo(), rest = T.filter(x => !x.lit), lit = T.find(x => x.lit), at = x => x.p.map((v, k) => v + c[k]);
    const near = Math.min(...rest.map(x => Math.hypot(...at(x)) - x.r * .9)), U = Math.pow(10, L) / 2;
    const uOpen = { value: 0 }, uDark = { value: 0 }, uGo = { value: 0 }, melt = 'uniform float uOpen; void d3Body(inout Surf s, vec3 L) { d3Cov *= d3Edge(dot(vP, vP) - uOpen); }';
    // (one program for all 46: only number 4 opens, and goes over into the dark round it)
    const cap = (geo, u, d) => D3.mat('dry', { geo, gloss: true, cut: 'cap', inside: 'ball', under: 1, crowd: true, body: melt, uniforms: { uOpen: u, uShare: d } });
    const seen = (a, b) => Z => Math.min(a, b * Math.pow(10, 2 * (-5.2 - Z)), a * Math.max(.2, .2 + .65 * (-5.3 - Z)));   // (the share of the picture: by the nucleus's own size, then as counted around you, looking down: .15 of it at Z -5.3, .41 at -5.7, .60 at -6, .78 at -6.4)
    // (the envelope and its pores go into the dark round them whole, while the cut still reaches past every edge of the view: closed in on by the haze it
    // became a paper disc before the chromatin)
    return [
      { name: 'envelope', size: 2, at: c, levels: [{ px: 8, geo: stCrowd(shellG, [{ p: [0, 0, 0] }]) }], mat: (l, geo) => D3.mat('lacquer', { geo, cut: 'cap', inside: 'ball', crowd: true, leave: true, uniforms: { uShare: uGo } }), set(Z) { uGo.value = .97 * stSm(-6.1, -6.32, Z); }, share: seen(.4, .1), over: 1.4, to: -6.32, leave: [-6.0, -6.4, 9, 3.6], from: -4.2, born: false, order: 1 },
      { name: 'pores', size: 2.7 * rp, at: at({ p: F.map(x => x / Fl) }), levels: [{ px: 8, geo: stCrowd(ring.geo(), pores.filter((q, i) => stHash(i, 5) < Math.max(.09, stSm(1.0, .3, q.d)))) }], mat: (l, geo) => D3.mat('lacquer', { geo, cut: 'cap', inside: 'ring', crowd: true, leave: true, uniforms: { uShare: uGo, uRod: { value: new THREE.Vector3(rp, 0, rp * .34) } } }), share: .06, over: 1.4, to: -6.32, leave: [-6.0, -6.4, 9, 3.6], order: 2 },
      { name: 'territories', size: .44, levels: [{ px: 8, geo: stCrowd(blob, rest.map(x => ({ p: at(x), s: x.r * .9, tint: [.62 + .3 * stHash(x.i, 1), .52 + .2 * stHash(x.i, 2), .80 + .2 * stHash(x.i, 3)] }))) }], mat: (l, geo) => cap(geo, { value: 0 }, { value: 0 }), share: seen(.35, .1), over: 1.3, from: -4.9, to: Math.min(-6.8, Math.log10(2 * near * U / 14)), born: false, order: 3 },
      { name: 'chr4', size: 2 * lit.r, at: at(lit), levels: [{ px: 8, geo: stCrowd(blob, [{ p: at(lit), s: lit.r * .8, tint: [1, .72, .42] }]) }], mat: (l, geo) => cap(geo, uOpen, uDark), set(Z) { uOpen.value = Z > -5.85 ? 0 : Math.pow(.05 * Math.pow(10, 3.2 * (-5.85 - Z)), 2); uDark.value = stSm(-6.1, -6.8, Z); }, share: seen(.3, .05), from: -4.9, to: -6.75, born: false, order: 3 },
    ];
  } });
};
