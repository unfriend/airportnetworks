// The numbers the story quotes, each counted from the interactome when the story loads (PDATA, PSIDES: the data of the story
// Back into the cell, taken as they are), a slice at a time: NETF.step(ms) until it says true, then NETF.facts. src/test-data.mjs reads
// the same file in Node and holds the counts against that story's own.
const NETF = (() => {
  const P = typeof PDATA !== 'undefined' ? PDATA : require('../../../ppicell/src/sets/pdata.js'), S = typeof PSIDES !== 'undefined' ? PSIDES : require('../../../ppicell/src/sets/psides.js');
  const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now()), F = {};
  let gen = null, done = false;
  function* count() {
    const N = P.N, E = P.E, deg = new Uint32Array(N), lit = new Uint32Array(N), LIT = 1 << P.kinds.indexOf('literature'), v = new Int8Array(E), s = [0, 0, 0], g = [0, 0, 0], kJ = new Array(7).fill(0), kR = new Array(7).fill(0); let notC = 0, unpl = 0, wide = 0;
    let placed = 0, many = 0; for (let p = 0; p < N; p++) { let c = 0; for (let m = P.pl[p]; m; m &= m - 1) c++; if (c) placed++; if (c > 1) many++; }
    for (let i = 0; i < E; i++) {
      const a = P.la[i], b = P.lb[i]; deg[a]++; if (a !== b) deg[b]++; if (P.kind[i] === LIT) { lit[a]++; if (a !== b) lit[b]++; }
      v[i] = S.judge(i, false, true); if (v[i] >= 0) { s[v[i]]++; g[S.judge(i, true, true)]++; for (let k = 0; k < 7; k++) if (P.kind[i] >> k & 1) { kJ[k]++; if (v[i] === 2) kR[k]++; } } else if (!P.contact(i)) notC++; else unpl++;
      if (!(i & 4095)) yield;
    }
    const sym = new Map(P.sym.map((x, i) => [x, i])), at = x => { const p = sym.get(x); return p === undefined ? -1 : p; };
    const pct = n => { const k = P.kinds.indexOf(n); return kJ[k] ? 100 * kR[k] / kJ[k] : 0; };
    const one = x => { const p = at(x), t = [0, 0, 0]; let c = 0, n = 0; for (let i = 0; i < E; i++) if (P.la[i] === p || P.lb[i] === p) { if (v[i] >= 0) t[v[i]]++; const q = P.la[i] === p ? P.lb[i] : P.la[i]; if (q !== p && P.pl[q]) { if (P.pl[q] & 1) c++; if (P.pl[q] >> 1 & 1) n++; } } return { p, deg: deg[p], t, cyt: c, nuc: n, lit: lit[p] }; };
    const hubs = [...deg.keys()].sort((x, y) => deg[y] - deg[x] || x - y).slice(0, 100), sum = a => hubs.reduce((t, p) => t + a[p], 0);
    Object.assign(F, { N, E, L: P.L, placed, grey: N - placed, many, mean: deg.reduce((t, x) => t + x, 0) / N, s, g, judged: s[0] + s[1] + s[2], notC, unpl, binary: pct('binary'), complexes: pct('complexes'), litTop: 100 * sum(lit) / sum(deg), GRB2: one('GRB2'), RELA: one('RELA'), STAT3: one('STAT3'), TP53: one('TP53') }); yield;
    // the proteasome: how many of its parts are listed in both rooms, only in the cytosol, only in the nucleus
    const pm = S.masks(false, true), c = S.cx.find(x => x.name === '26S proteasome complex'), pr = { both: 0, cyt: 0, nuc: 0 }; if (c) for (const p of c.members) { const m = pm[p] & 3; if (m === 3) pr.both++; else if (m === 1) pr.cyt++; else if (m === 2) pr.nuc++; } F.prot = pr;
    F.deg = deg; F.verdict = v; F.at = at;
  }
  return { facts: F, P, S, get done() { return done; }, step(ms) { if (done) return true; gen = gen || count(); const t0 = now(); while (!done && now() - t0 < ms) done = gen.next().done; return done; } };
})();
if (typeof module !== 'undefined') module.exports = NETF;
