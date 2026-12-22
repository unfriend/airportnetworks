// All the way in 3, the double helix (Z -7.5 to -8.4): one rung, a pair of letters with each strand's share, copied along the
// thread's own way so that the two strands run on without a break: the start of the albumin gene, letter for letter, the first
// copied one at the focus. Before a rung is there the thread is a rope (chromatin.js), and it grows out of that rope. The models and
// the places: data/dna.bin (models/dna.mjs); what is shared with the chromatin (dnaCrowd, dnaSet, DNA_BODY) stands in its file.
SETS.helix = function (K) {
  const mat = (l, geo) => D3.mat('lacquer', { geo, crowd: true, grain: 7, move: dnaMove(DNA_LETTER), uniforms: { ...DNA_LOOK, uGrainK: { value: 1.1 }, uGrainA: { value: .08 } } });
  return dnaSet(K, 'helix', {
    parts: () => ['dna.rungs.at', 'dna.rungs.gc'].map(n => dnaCrowd(n, { size: 2.2, r: 1.1, uncut: top => top > 98.5, grown: true, order: 3, first: (i, top) => (top > 98.5 ? 50 : 80), mat })),   // (the plane does not cut the bare stretch)
    update(Z) { const x = Math.min(1, Math.max(0, (-7.45 - Z) / .3)); DNA_LOOK.uLet.value = x * x * (3 - 2 * x); },
    models: (Z, P) => P.map(p => { const px = dnaPx([0, 0, 0], 2.2, Z); return { name: p.of, px, level: dnaLevel(px, p.P, p.P[2]), levels: p.P.map((q, l) => ({ px: q, tris: FORMS.geo(p.of, l).userData.tris })), here: true }; }),
    load: Z => [{ family: 'lacquer', share: Math.min(.32, .035 * Math.pow(10, -7.5 - Z)), over: 1.3, ops: 185 }],
  });
};
