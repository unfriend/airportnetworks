// All the way in 3, the double helix (Z -7.5 to -8.4): one rung, a pair of letters with each strand's share, copied along the
// thread's own way so that the two strands run on without a break: the start of the albumin gene, letter for letter, the first
// copied one at the focus. Before a rung is there the thread is a rope (chromatin.js), and it opens out of that rope. The models and
// the places: data/dna.bin (models/dna.mjs); what is shared with the chromatin (dnaCrowd, dnaSet, dnaMat) stands in its file.

// how each rung's two neighbours stand against where a straight helix would have them, in the rung's own frame: a small turn and
// a step for the next one and for the one before (12 numbers). The far end of each link is bent by just that much, so it
// meets the neighbour's own first ring exactly, whatever the thread's bend and twist do
function* dnaNear(crowds) {
  const A = [], cell = new Map(), key = p => p.map(v => Math.round(v)).join(), V = (q, v) => dqRot(q, v), inv = q => [-q[0], -q[1], -q[2], q[3]];
  for (const [k, c] of crowds.entries()) for (let i = 0; i < c.n; i++) { if (i % 64 === 63) yield; const q = [0, 1, 2, 3].map(e => { const v = c.quat[4 * i + e]; return c.quat instanceof Int16Array ? v / 32767 : v; }), e = { k, i, p: [0, 1, 2].map(e => c.pos[4 * i + e]), q }; A.push(e); const s = key(e.p), l = cell.get(s); if (l) l.push(e); else cell.set(s, [e]); }
  const out = crowds.map(c => new Float32Array(12 * c.n)), W = 2 * Math.PI / 10.5, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  let m = 0;
  for (const e of A) for (const [sg, o] of [[1, 0], [-1, 6]]) {
    if (++m % 16 === 0) yield;
    const z = V(e.q, [0, 0, 1]), t = e.p.map((v, k) => v + sg * .34 * z[k]), c = t.map(v => Math.round(v)); let best = null, d = .15;
    for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (let k = -1; k < 2; k++) for (const g of cell.get([c[0] + i, c[1] + j, c[2] + k].join()) || []) { const l = Math.hypot(g.p[0] - t[0], g.p[1] - t[1], g.p[2] - t[2]); if (g !== e && l < d) { d = l; best = g; } }
    if (!best) continue;
    // R: the neighbour's axes in this one's frame (turned over where it reads the other strand); S: a straight helix's
    const flip = dot(V(best.q, [0, 0, 1]), z) < 0 ? -1 : 1, ax = [[1, 0, 0], [0, flip, 0], [0, 0, flip]].map(v => V(inv(e.q), V(best.q, v))), w = sg * W, S = [[Math.cos(w), Math.sin(w), 0], [-Math.sin(w), Math.cos(w), 0], [0, 0, 1]];
    const M = (i, j) => ax[0][i] * S[0][j] + ax[1][i] * S[1][j] + ax[2][i] * S[2][j], r = [(M(2, 1) - M(1, 2)) / 2, (M(0, 2) - M(2, 0)) / 2, (M(1, 0) - M(0, 1)) / 2], s = V(inv(e.q), best.p.map((v, k) => v - e.p[k])), h = sg * .34;
    out[e.k].set([...r, s[0] - r[1] * h, s[1] + r[0] * h, s[2] - h], 12 * e.i + o);
  }
  // (two numbers in one, each -0.5 to 0.5 in 4096 steps: a shader has room for so many arrays only)
  const step = v => Math.round(Math.min(.4999, Math.max(-.5, v)) * 4096) + 2048, two = (a, i) => step(a[i]) * 4096 + step(a[i + 1]);
  return out.map(a => ({ iB: [4, i => [0, 2, 4, 6].map(k => two(a, 12 * i + k))], iC: [2, i => [8, 10].map(k => two(a, 12 * i + k))] }));
}
SETS.helix = function (K) {
  return dnaSet(K, 'helix', {
    parts() {
      const N = ['dna.rungs.at', 'dna.rungs.gc']; let near = null;
      return N.map((n, k) => () => dnaCrowd(n, { size: 2.2, r: 1.1, grown: true, near: [4.5, 11.5], order: 0, goes: DNA_TIPS, *more() { near = near || (yield* dnaNear(N.map(n => FORMS.crowd(n)))); return near[k]; }, first: () => 50, mat: (l, geo, last) => dnaMat(geo, { spelt: l === last ? 0 : 1, gone: DNA_ENDS }, ['DNA_RUNG']) }));
    },
    models: (Z, P) => P.map(p => { const px = dnaPx([0, 0, 0], 2.2, Z); return { name: p.of, px, level: dnaLevel(px, p.P, p.P[2]), levels: p.P.map((q, l) => ({ px: q, tris: FORMS.geo(p.of, l).userData.tris })), here: true }; }),
    load: (Z, P) => [{ family: 'lacquer', share: Math.min(.32, .035 * Math.pow(10, -7.5 - Z)), over: 1.3, ops: D3.ops(P[0].meshes[0].material).f }],
  });
};
