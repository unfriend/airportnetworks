// All the way in 3, nucleus: a stand-in (src/SPEC.md, "The stand-ins"), in the set contract, until the scene builder S8's own
// file takes its place at this path. A hollow ball for the envelope with rings for its pores, and 46 balls for the chromosomes, number 4 warm.
SETS.nucleus = function (K) {
  return stStand(K, 'nucleus', { files: ['nucleus'], far: 'nuc.far', parts(F, L) {
    const c = F.map(x => -x), shell = new StMesh(), T = PL.nuc.terr.CH, lilac = [.26, .20, .42], Fl = Math.hypot(...F);
    // (the ball's pole towards the focus, so the grid is finest where we go in)
    const e2 = stUnit(F), e1 = stUnit(stCross(e2, [0, 0, 1])), e3 = stCross(e1, e2), turn = v => [0, 1, 2].map(k => e1[k] * v[0] + e2[k] * v[1] + e3[k] * v[2]);
    shell.ball(c, 1, 44, 60, { col: [.34, .28, .50], rough: .3, cut: [1, .955] }, turn).ball(c, .955, 30, 44, { col: lilac, rough: .4, cut: [-.955, 1], inside: true }, turn);
    // the pores: rings lying on the envelope, the 220 nearest the focus of an even spread
    const NP = 2200, rp = 6e-8 / (Math.pow(10, L) / 2), ring = new StMesh().tube(Array.from({ length: 11 }, (_, i) => [rp * Math.cos(i / 10 * 2 * Math.PI), 0, rp * Math.sin(i / 10 * 2 * Math.PI)]), rp * .34, 5, { col: [.62, .50, .72], rough: .3 }), pores = [];
    for (let i = 0; i < NP; i++) { const y = 1 - (2 * i + 1) / NP, q = Math.sqrt(1 - y * y), a = i * Math.PI * (3 - Math.sqrt(5)), n = [q * Math.cos(a), y, q * Math.sin(a)], w = Math.sqrt((1 + n[1]) / 2); pores.push({ d: Math.hypot(n[0] - F[0], n[1] - F[1], n[2] - F[2]), p: n.map((v, k) => v * 1.004 + c[k]), q: w < 1e-3 ? [1, 0, 0, 0] : [n[2] / (2 * w), 0, -n[0] / (2 * w), w] }); }
    pores.sort((a, b) => a.d - b.d);
    const blob = new StMesh().ball([0, 0, 0], 1, 10, 16, { col: [1, 1, 1], rough: .6 }).geo(), rest = T.filter(x => !x.lit), lit = T.find(x => x.lit), at = x => x.p.map((v, k) => v + c[k]);
    const near = Math.min(...rest.map(x => Math.hypot(...at(x)) - x.r * .9)), U = Math.pow(10, L) / 2;
    const uOpen = { value: 0 }, uDark = { value: new THREE.Vector4(0, 0, 0, 0) }, melt = 'uniform float uOpen; uniform vec4 uDark; void d3Body(inout Surf s, vec3 L) { if (dot(vP, vP) < uOpen * uOpen) discard; s.alb *= 1.0 - uDark.w; s.glow = uDark.rgb * uDark.w; }';
    // (one program for all 46: only number 4 opens, and goes over into the dark round it)
    const cap = (geo, u, d) => D3.mat('dry', { geo, gloss: true, cut: 'cap', inside: 'ball', crowd: true, body: melt, uniforms: { uOpen: u, uDark: d } });
    const seen = (a, b) => Z => Math.min(a, b * Math.pow(10, 2 * (-5.2 - Z)));   // (the share of the picture: by the nucleus's own size)
    return [
      { name: 'envelope', size: 2, at: c, levels: [{ px: 8, geo: stCrowd(shell.geo(), [{ p: [0, 0, 0] }]) }], mat: (l, geo) => D3.mat('lacquer', { geo, cut: 'cap', inside: 'ball', crowd: true }), share: seen(.4, .1), over: 1.4, to: -8.2, from: -4.2, born: false, order: 1 },
      { name: 'pores', size: 2.7 * rp, at: at({ p: F.map(x => x / Fl) }), levels: [{ px: 8, geo: stCrowd(ring.geo(), pores.slice(0, 220)) }], mat: (l, geo) => D3.mat('lacquer', { geo, cut: 'cap', inside: 'ball', crowd: true }), share: .06, over: 1.4, to: -7.4, order: 2 },
      { name: 'territories', size: .44, levels: [{ px: 8, geo: stCrowd(blob, rest.map(x => ({ p: at(x), s: x.r * .9, tint: [.62 + .3 * stHash(x.i, 1), .52 + .2 * stHash(x.i, 2), .80 + .2 * stHash(x.i, 3)] }))) }], mat: (l, geo) => cap(geo, { value: 0 }, { value: new THREE.Vector4(0, 0, 0, 0) }), share: seen(.35, .1), over: 1.3, from: -4.9, to: Math.min(-6.8, Math.log10(2 * near * U / 14)), born: false, order: 3 },
      { name: 'chr4', size: 2 * lit.r, at: at(lit), levels: [{ px: 8, geo: stCrowd(blob, [{ p: at(lit), s: lit.r * .9, tint: [1, .72, .42] }]) }], mat: (l, geo) => cap(geo, uOpen, uDark), set(Z) { uOpen.value = Z > -6 ? 0 : .05 * Math.pow(10, 2.6 * (-6 - Z)); const m = D3.u.uMed.value; uDark.value.set(m.x, m.y, m.z, stSm(-6.1, -6.8, Z)); }, share: seen(.3, .05), from: -4.9, to: -7.15, born: false, order: 3 },
    ];
  } });
};
