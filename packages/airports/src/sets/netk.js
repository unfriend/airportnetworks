// The airports story's graph maths (bfs, bestPath, connectivity) and seeded random numbers (mulberry) on the shared parts
// NETK and MATHS (tools/engine/e1_head.js, taken in engine/e1_head.js), since 7 December 2026: pasted in place of
// sets/model.js's line //@@GRAPH@@ by this story's build alone (src/build.mjs), under the names and with the answers the
// story's own copies had. Those copies are sets/graph.js, which the protein story's and the pass story's builds still
// paste (their programs unchanged: tools/engine/SPEC.md, "Who takes what"); src/test-globe.mjs runs both on the real
// network and finds every distance, order, path (equal-length ties too), count and share the same. Not a set.
// The network as NETK's graph: csr() of the routes in their order, so each airport's row lists its neighbours in NET.adj's
// order (the ties go the same way), made once, when first asked
let NETG = null;
const netGraph = () => {
  if (NETG) return NETG;
  const e = new Uint32Array(2 * NET.E);
  for (let k = 0; k < NET.E; k++) { e[2 * k] = NET.eu[k]; e[2 * k + 1] = NET.ev[k]; }
  return (NETG = NETK.csr(NET.N, e, NET.E));
};
// the search from airport s, the closed ones (removed[i] truthy) left out: { dist, order, n } (NETK.reach)
const bfs = (s, removed) => NETK.reach(netGraph(), s, removed ? { skip: removed } : null);
// Shortest path; among equally short ones prefer bigger (more recognisable) hubs: { path, count } or null (NETK.best,
// weighed by log(routes))
const logDeg = i => Math.log(NET.deg[i]);
const bestPath = (s, t, removed) => NETK.best(netGraph(), s, t, { skip: removed || null, weight: logDeg });
// with the closed airports out: { pairs (the share of airport pairs still connected), lcc, lost (routes) } (NETK.joined)
const connectivity = removed => NETK.joined(netGraph(), removed);
// the seeded random numbers (mulberry32): the kit's, MATHS.rng
const mulberry = MATHS.rng;
