// The outbreak: a simple model of how an illness travels along the flight routes, day by day. A helpers file, not a set; pure (src/test-data.mjs tests it in Node,
// src/models/net.mjs runs it for the story, explore mode runs it live). The rules are those of Pass it on (packages/pass, sets/globe.js): every infectious city
// passes it over each of its routes with a small chance a day; a city reached can pass it on after some days (INC), for some days (INF). No forecast, no real illness.
//   SPREAD.net(ll, edges)          { N, E, eu, ev, s, adj }: who has a route to whom
//   SPREAD.run(net, start, seed)   { at: the day each city is reached (1e6: never), from: by whom, end }
//   SPREAD.mean(net, start, runs)  { day: the mean day over many runs (a city missed in a run counts as LATE there), hit: in how many runs it was reached }
const SPREAD = (() => {
  const INC = 5, INF = 7, P = .06, NEVER = 1e6, LATE = 60;
  const hash = (a, b, c) => { let h = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 0x632be5ab, 0xc2b2ae35) ^ Math.imul(c + 0x1b873593, 0x27d4eb2f); h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 12; h = Math.imul(h, 0x297a2d39); h ^= h >>> 15; return (h >>> 0) / 4294967296; };
  function net(N, edges) { const E = edges.length / 2, s = new Int32Array(N + 1), adj = new Uint16Array(2 * E), f = new Int32Array(N); for (let e = 0; e < 2 * E; e++) s[edges[e] + 1]++; for (let i = 0; i < N; i++) { s[i + 1] += s[i]; f[i] = s[i]; } for (let e = 0; e < E; e++) { const a = edges[2 * e], b = edges[2 * e + 1]; adj[f[a]++] = b; adj[f[b]++] = a; } return { N, E, edges, s, adj }; }
  function run(G, start, seed = 1, p = P) {
    const { N, s, adj } = G, at = new Float32Array(N).fill(NEVER), on = new Float32Array(N).fill(NEVER), off = new Float32Array(N).fill(NEVER), from = new Int16Array(N).fill(-1), cnt = new Int32Array(N), best = new Float32Array(N), bf = new Int16Array(N), hit = [];
    const dur = (j, b, k) => Math.max(1, Math.round(b * (.7 + .6 * hash(seed, j, k)))), take = (j, d, f) => { at[j] = d; on[j] = d + dur(j, INC, 1); off[j] = on[j] + dur(j, INF, 2); from[j] = f; }; take(start, 0, -1); on[start] = 0; off[start] = 14;
    let act = [start], d = 0; for (; d < 400 && act.length; d++) {
      for (const i of act) { if (!(on[i] <= d && d < off[i])) continue; for (let k = s[i]; k < s[i + 1]; k++) { const j = adj[k]; if (at[j] !== NEVER) continue; if (!cnt[j]) { hit.push(j); best[j] = -1; } cnt[j]++; const w = hash(seed, i * 7919 + j, d); if (w > best[j]) { best[j] = w; bf[j] = i; } } }
      for (const j of hit) { if (hash(seed + 101, j, d) < 1 - Math.pow(1 - p, cnt[j])) { take(j, d + 1, bf[j]); act.push(j); } cnt[j] = 0; } hit.length = 0; act = act.filter(i => off[i] > d + 1);
    }
    return { at, from, end: d };
  }
  function mean(G, start, runs = 40, seed0 = 1000) { const N = G.N, day = new Float32Array(N), hit = new Uint16Array(N); for (let r = 0; r < runs; r++) { const { at } = run(G, start, seed0 + r); for (let i = 0; i < N; i++) { const v = at[i] < LATE ? at[i] : LATE; day[i] += v / runs; if (at[i] < NEVER) hit[i]++; } } return { day, hit }; }
  const count = (at, d) => { let n = 0; for (let i = 0; i < at.length; i++) if (at[i] <= d) n++; return n; };
  return { net, run, mean, count, NEVER, LATE, INC, INF, P };
})();
if (typeof module !== 'undefined') module.exports = SPREAD;
