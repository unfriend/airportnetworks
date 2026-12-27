// DNA on its spools: the thread that is copied (mol_gene.js) goes on to both sides from spool to spool (models/mol_fibre.py: what is measured and what is ours). A spool, and five letters of the
// thread between two, are each one model in several finenesses; which each takes goes by how large it stands before your eyes, so that the same thing is seen at every width. Lengths: nanometres.
//   molFibreSet.prep(ms), bits(K, o): o { TRIP, world, eye(out) } (eye: where your eyes are, in its own frame)
const molFibreSet = (() => {
  // how large each fineness begins (its width over how far it is, both in view units), and how many of it at most (LAST: at the end of the way, where the letters themselves are what counts): spools, fives
  //   (a spool's last one is the drum of those that hang loose in the nucleus: it is there, a few pixels wide, before one comes in)
  const FROM = { spool: [.26, .10, .042, .0125, .0035], five: [.075, .034, .013, .0045] }, MOST = { spool: [1, 8, 20, 260, 260], five: [12, 40, 150, 1700] }, LAST = { spool: [0, 3, 14, 60, 0], five: [6, 20, 60, 500] }, SIZE = { spool: 11, five: 2 };
  function* bits(K, o) {
    const set = K.newSet('mol_fibre'), L = o.TRIP.level(set, o.world), eye = new THREE.Vector3(), all = []; FX.of(set).gain(1.05, .85, .6).fog(3.4, .10);
    const kind = {}; for (const k of ['spool', 'five']) {
      const A = MOL.arr('mol_fibre', k + 's'), n = A.length / 8, q = { A, n, d: new Float32Array(n), order: Array.from({ length: n }, (_, i) => i), e: [] }; kind[k] = q; yield;
      for (let l = 0; l < FROM[k].length; l++) { const e = MOL.crowd(set, k === 'spool' && l === 4 ? MOL.geo('mol_nuc', 'puck', 0) : MOL.geo('mol_fibre', k, l), Math.min(n, MOST[k][l]), {}); e.name = k + ' ' + l; e.sent(0); L.g.add(e); all.push(e); q.e.push(e); yield; }
    }
    let was = 9, wx = 9; const tone = i => { const v = Math.sin(i * 12.9898) * 43758.5453; return v - Math.floor(v); };
    function deal(unit) {
      for (const k in kind) {
        const { A, n, d, order, e } = kind[k], f = FROM[k], m = (unit < 4.4 ? LAST : MOST)[k], c = f.map(() => 0); for (let i = 0; i < n; i++) { const x = A[8 * i] - eye.x, y = A[8 * i + 1] - eye.y, z = A[8 * i + 2] - eye.z; d[i] = SIZE[k] / Math.sqrt(x * x + y * y + z * z); } order.sort((a, b) => d[b] - d[a]); let l = 0;
        for (const i of order) { while (l < f.length && (d[i] < f[l] || c[l] >= m[l])) l++; if (l >= f.length) break; const a = e[l].at, j = c[l]++; a.iPos.set([A[8 * i], A[8 * i + 1], A[8 * i + 2], 1], 4 * j); a.iQuat.set(A.subarray(8 * i + 3, 8 * i + 7), 4 * j); const t = 236 + 19 * tone(i); a.iTint.set([t, t, t, Math.round(255 * A[8 * i + 7])], 4 * j); }
        e.forEach((x, l) => x.sent(c[l]));
      }
    }
    yield; return Object.assign(set, { mood: molGeneSet.mood, params: {}, anchors: {}, labels: [], spot: MOL.spots(L.g, { spool: MOL.meta('mol_fibre').name }), all,
      update(S) { L.put(S); set.mood = molNucSet.mood(L.lw); const unit = Math.pow(10, L.lw + 9); o.eye(eye); const x = eye.x / unit; if (Math.abs(L.lw - was) > .02 || Math.abs(x - wx) > .05) { was = L.lw; wx = x; deal(unit); } },
    });
  }
  return { prep: () => MOL.prep('mol_fibre') & MOL.prep('mol_nuc') ? true : false, bits };
})();
