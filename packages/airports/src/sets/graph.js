// The graph maths (bfs, bestPath, connectivity) and the seeded random numbers (mulberry) that the airports story's and the
// protein story's models held the same, byte for byte, until 7 December 2026: kept once here. Not a set: each model.js
// (this story's and packages/proteins/src/sets/model.js) has a line //@@GRAPH@@ in its "graph maths" section. The protein
// story's src/build.mjs and src/test-proteins.mjs, and the pass story's src/build.mjs (which pastes this story's model.js),
// put this file's text in its place; those two builds take it by use('airports/graph'), so tools/engine/all.mjs rebuilds
// them after a change here. This story's own build pastes sets/netk.js there instead since networks-v323 (the same maths
// on the shared parts MATHS and NETG); its src/test-globe.mjs runs both and finds every answer the same. Each function
// reads the pasting model's NET ({ N, E, adjS, adj, deg, eu, ev }) when it runs, never at load.
function bfs(s, removed) {
  const { N, adjS, adj } = NET;
  const dist = new Int16Array(N).fill(-1), order = new Int32Array(N);
  let h = 0, t = 0;
  if (removed && removed[s]) return { dist, order, n: 0 };
  dist[s] = 0; order[t++] = s;
  while (h < t) {
    const u = order[h++];
    for (let k = adjS[u]; k < adjS[u + 1]; k++) {
      const v = adj[k];
      if (dist[v] < 0 && !(removed && removed[v])) { dist[v] = dist[u] + 1; order[t++] = v; }
    }
  }
  return { dist, order, n: t };
}
// Shortest path; among equally short ones prefer bigger (more recognisable) hubs.
function bestPath(s, t, removed) {
  const { adjS, adj, deg } = NET;
  const { dist, order, n } = bfs(s, removed);
  if (dist[t] < 0) return null;
  const score = new Float64Array(NET.N).fill(-Infinity), prev = new Int32Array(NET.N).fill(-1);
  const sigma = new Float64Array(NET.N);
  score[s] = 0; sigma[s] = 1;
  for (let q = 1; q < n; q++) {
    const v = order[q], d = dist[v];
    if (d > dist[t]) break;
    let best = -Infinity, bp = -1;
    for (let k = adjS[v]; k < adjS[v + 1]; k++) {
      const u = adj[k];
      if (dist[u] === d - 1 && (!removed || !removed[u])) {
        sigma[v] += sigma[u];
        const sc = score[u] + (u === s ? 0 : Math.log(deg[u]));
        if (sc > best) { best = sc; bp = u; }
      }
    }
    score[v] = best; prev[v] = bp;
  }
  const path = [t];
  while (path[path.length - 1] !== s) path.push(prev[path[path.length - 1]]);
  return { path: path.reverse(), count: sigma[t] };
}
function connectivity(removed) {
  const { N, E, eu, ev } = NET;
  const parent = new Int32Array(N), size = new Int32Array(N).fill(1);
  for (let i = 0; i < N; i++) parent[i] = i;
  const find = x => { while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; } return x; };
  let lost = 0;
  for (let e = 0; e < E; e++) {
    const u = eu[e], v = ev[e];
    if (removed[u] || removed[v]) { lost++; continue; }
    let a = find(u), b = find(v);
    if (a === b) continue;
    if (size[a] < size[b]) [a, b] = [b, a];
    parent[b] = a; size[a] += size[b];
  }
  let pairs = 0, big = 0;
  for (let i = 0; i < N; i++) {
    if (!removed[i] && parent[i] === i) { pairs += size[i] * (size[i] - 1); if (size[i] > big) big = size[i]; }
  }
  return { pairs: pairs / (N * (N - 1)), lcc: big / N, lost };
}
function mulberry(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
