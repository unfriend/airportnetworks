// The study's numbers as this story uses them (a helpers file, not a set): ENDO_DATA (packages/endo/src/sets/data.js, the authors' run)
// unpacked once, and everything the text quotes counted from it.
//   ED.F        its facts (genes, links, seeds, module, endotypes, hood ...)        ED.seeds   the 35 seed genes: { s, name, gene, e }
//   ED.endo     the twelve endotypes: { id, n, name, term, strong, col, rgb (linear), place, seeds }   ED.gene[i]   a gene's endotype
//   ED.names    the names of the first 2,000 proteins (the module's 393 first)      ED.hood(i)  a module gene's 184 nearest, by rank
//   ED.meet(k)    the same counted for any k: two seeds are of one group when their neighbourhoods meet, each the seed and its k nearest
//   ED.together(k)   which seeds those are: a number a seed, the same for the seeds of one group
//   ED.groups(k)   in how many groups the seeds stand when each has its k nearest    ED.cuts    the forks the test accepts, the trunk's first
const ED = (() => {
  const D = ENDO_DATA, raw = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }, u16 = s => new Uint16Array(raw(s).buffer), F = D.facts, NS = D.seeds.length;
  const lin = v => (v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4)), rgb = h => [1, 3, 5].map(i => lin(parseInt(h.slice(i, i + 2), 16) / 255));
  const gene = raw(D.gene), names = D.names.split('|'), hoods = u16(D.hood), seedOf = raw(D.seedOf), G = raw(D.groups.g), cut = raw(D.tree.cut), ab = u16(D.tree.ab);
  const at = new Int32Array(NS); for (let i = 0; i < D.mod; i++) if (seedOf[i]) at[seedOf[i] - 1] = i;
  const endo = D.endo.map(e => Object.assign({ rgb: rgb(e.col) }, e)), seeds = D.seeds.map(([s, name], i) => ({ s, name, gene: at[i], e: gene[at[i]] }));
  // how the tree falls apart under the test: its accepted forks from the trunk up, and with which of them each endotype stands alone
  const M = D.mod, side = x => { const o = new Set(), st = [x]; while (st.length) { const y = st.pop(); if (y < M) o.add(gene[y]); else st.push(ab[2 * (y - M)], ab[2 * (y - M) + 1]); } return [...o]; }, cuts = [];
  for (let i = cut.length - 1; i >= 0; i--) if (cut[i]) cuts.push([side(ab[2 * i]), side(ab[2 * i + 1])]);
  const free = endo.map(e => { let k = 0; cuts.forEach((c, i) => { if (c[0].includes(e.id) || c[1].includes(e.id)) k = i + 1; }); return k; });
  const met = new Map(), together = k => { if (met.has(k)) return met.get(k); const up = seeds.map((_, i) => i), top = i => { while (up[i] !== i) i = up[i]; return i; }, by = new Map(); if (k) seeds.forEach((q, i) => { for (let r = 0; r <= k && r < F.hood; r++) { const g = hoods[q.gene * F.hood + r]; if (by.has(g)) up[top(i)] = top(by.get(g)); else by.set(g, i); } }); const o = up.map((_, i) => top(i)); met.set(k, o); return o; }, meet = k => new Set(together(k)).size;
  return { meet, together, D, F, gene, names, seedOf, endo, seeds, cuts, free, mod: M, nodes: D.nodes, core: D.core, hood: i => hoods.subarray(i * F.hood, (i + 1) * F.hood), groups: k => { const i = D.groups.k.indexOf(k); return i < 0 ? 0 : new Set(G.subarray(i * NS, (i + 1) * NS)).size; } };
})();
