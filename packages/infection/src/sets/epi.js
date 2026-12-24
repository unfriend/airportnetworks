// An outbreak on the airline network (EPI): who catches it where and when, worked out here, for any airport it may begin at. A helpers file, not a set.
// The network is the airports story's (AIRNET: 3,214 airports, 18,858 routes). It holds no passenger numbers, so how many fly a route is taken from
// how well its two ends are connected, as the square root of the product of their numbers of routes: the rule Barrat, Barthelemy, Pastor-Satorras
// and Vespignani found in the real traffic (PNAS 101:3747, 2004). The outbreak: in every town the same simple illness (susceptible, infected, over),
// and people who travel, after Brockmann and Helbing, Science 342:1337 (2013), equations 1 to 3; so is the effective distance, 1 - ln P for a step along a route
// that a share P of those who leave take, and the shortest way of such steps. A model: no illness of any year, no forecast.
//   EPI.run(from, o)   { from, days, dt, inf: Float32Array(N * days) the infected share a day, at: Float32Array(N) the day it arrives (Infinity: never), d: effective distance,
//                      up: the airport it comes by (-1 none), km: the way as the crow flies, ang: the angle (clockwise from the top) and d the radius on the unfolded map, order }
//                      o: { R0 = 1.8, sick = 3 (days infectious), move = 0.0028 (the share of people who fly a day), cut: 0 to 1 the flights cancelled, shut: airports closed }
//   EPI.fit(r)         how well the arrival days follow each distance: { km, d }: the share of their spread it explains (r squared)
const EPI = (() => {
  const { NET } = AIRNET, { N, E, eu, ev, deg, lat, lon } = NET, D = Math.PI / 180;
  // each airport's routes in one list, and the share of its travellers who take each
  const off = new Uint32Array(N + 1); for (let e = 0; e < E; e++) { off[eu[e] + 1]++; off[ev[e] + 1]++; } for (let i = 0; i < N; i++) off[i + 1] += off[i];
  const to = new Uint16Array(2 * E), edge = new Uint16Array(2 * E), w = new Float32Array(2 * E), sum = new Float64Array(N), fill = off.slice();
  for (let e = 0; e < E; e++) { const a = eu[e], b = ev[e], f = Math.sqrt(deg[a] * deg[b]); let k = fill[a]++; to[k] = b; edge[k] = e; w[k] = f; k = fill[b]++; to[k] = a; edge[k] = e; w[k] = f; sum[a] += f; sum[b] += f; }
  const P = new Float32Array(2 * E); for (let i = 0; i < N; i++) for (let k = off[i]; k < off[i + 1]; k++) P[k] = w[k] / sum[i];
  const kmOf = (a, b) => { const s = Math.sin((lat[b] - lat[a]) * D / 2), t = Math.sin((lon[b] - lon[a]) * D / 2); return 12742 * Math.asin(Math.min(1, Math.sqrt(s * s + Math.cos(lat[a] * D) * Math.cos(lat[b] * D) * t * t))); };
  // the shortest ways by effective distance (Dijkstra with a heap of numbers)
  function ways(from, shut) {
    const d = new Float32Array(N).fill(Infinity), up = new Int32Array(N).fill(-1), done = new Uint8Array(N), H = [], order = [];
    const push = (x, i) => { let k = H.length; H.push([x, i]); while (k) { const p = (k - 1) >> 1; if (H[p][0] <= H[k][0]) break; [H[p], H[k]] = [H[k], H[p]]; k = p; } }, pop = () => { const top = H[0], l = H.pop(); if (H.length) { H[0] = l; let k = 0; for (;;) { let c = 2 * k + 1; if (c >= H.length) break; if (c + 1 < H.length && H[c + 1][0] < H[c][0]) c++; if (H[k][0] <= H[c][0]) break; [H[c], H[k]] = [H[k], H[c]]; k = c; } } return top; };
    d[from] = 0; push(0, from);
    while (H.length) { const [x, i] = pop(); if (done[i]) continue; done[i] = 1; order.push(i); for (let k = off[i]; k < off[i + 1]; k++) { const j = to[k]; if (shut && shut[j]) continue; const y = x + 1 - Math.log(P[k]); if (y < d[j]) { d[j] = y; up[j] = i; push(y, j); } } }
    return { d, up, order };
  }
  // the unfolded map: distance from the middle is the effective distance; every branch gets a share of the circle by how many ends it has, so the ends stand
  // evenly all round. The first step lies where it lies from the middle, as on a compass; every further one as it lies round the airport it leaves from,
  // seen along the way on, so that countries and continents keep together. An angle: clockwise from the top (north), in radians
  const toward = (a, b) => { const f = lat[a] * D, g = lat[b] * D, l = (lon[b] - lon[a]) * D, x = Math.atan2(Math.sin(l) * Math.cos(g), Math.cos(f) * Math.sin(g) - Math.sin(f) * Math.cos(g) * Math.cos(l)); return x < 0 ? x + 2 * Math.PI : x; };
  function rings(from, W) {
    const { up, order } = W, ends = new Float64Array(N), ang = new Float32Array(N), a0 = new Float64Array(N), a1 = new Float64Array(N), key = new Float64Array(N), kids = Array.from({ length: N }, () => []);
    for (const i of order) if (up[i] >= 0) kids[up[i]].push(i);
    for (let q = order.length - 1; q >= 0; q--) { const i = order[q]; if (!kids[i].length) ends[i] = 1; if (up[i] >= 0) ends[up[i]] += ends[i]; }
    a1[from] = 2 * Math.PI;
    for (const i of order) {
      ang[i] = (a0[i] + a1[i]) / 2; const l = kids[i]; if (!l.length) continue; const back = up[i] < 0 ? 0 : toward(i, up[i]);
      for (const j of l) { const x = toward(i, j) - back; key[j] = x < 0 ? x + 2 * Math.PI : x; }
      l.sort((a, b) => key[a] - key[b] || a - b); let a = a0[i]; for (const j of l) { const b = a + (a1[i] - a0[i]) * ends[j] / ends[i]; a0[j] = a; a1[j] = b; a = b; }
    }
    return ang;
  }
  function run(from, o = {}) {
    const { R0 = 1.8, sick = 3, move = .0028, cut = 0, shut = null, days = 220 } = o, al = R0 / sick, be = 1 / sick, g = move * (1 - cut), sub = 2, dt = 1 / sub, EPS = 1e-6, SEEN = 1e-4;
    let I = new Float64Array(N), S = new Float64Array(N).fill(1), J = new Float64Array(N); I[from] = 2e-4; S[from] = 1 - 2e-4;
    const inf = new Float32Array(N * days), at = new Float32Array(N).fill(Infinity); at[from] = 0;
    for (let day = 0; day < days; day++) {
      for (let s = 0; s < sub; s++) {
        for (let i = 0; i < N; i++) {
          if (shut && shut[i]) { J[i] = I[i]; continue; }
          let m = 0; for (let k = off[i]; k < off[i + 1]; k++) { const j = to[k]; if (!shut || !shut[j]) m += P[k] * (I[j] - I[i]); }
          // (a sigmoid keeps less than one person in a million from beginning an outbreak: Brockmann and Helbing's, exponent 4; SEEN: one in ten thousand ill: it is there)
          const x = I[i] / EPS, q = x * x * x * x, on = q / (1 + q), n = al * S[i] * I[i] * on; J[i] = Math.max(0, I[i] + dt * (n - be * I[i] + g * m)); S[i] = Math.max(0, S[i] - dt * n);
        }
        const t = I; I = J; J = t;
        for (let i = 0; i < N; i++) if (at[i] === Infinity && I[i] > SEEN) at[i] = day + (s + 1) * dt;
      }
      for (let i = 0; i < N; i++) inf[i + N * day] = I[i];
    }
    const W = ways(from, shut), km = new Float32Array(N); for (let i = 0; i < N; i++) km[i] = kmOf(from, i);
    return { from, days, inf, at, d: W.d, up: W.up, order: W.order, km, ang: rings(from, W) };
  }
  function fit(r) {
    const f = x => { let n = 0, sx = 0, sy = 0, xx = 0, yy = 0, xy = 0; for (let i = 0; i < N; i++) { if (i === r.from || !isFinite(r.at[i]) || !isFinite(x[i])) continue; n++; sx += x[i]; sy += r.at[i]; xx += x[i] * x[i]; yy += r.at[i] ** 2; xy += x[i] * r.at[i]; } const c = n * xy - sx * sy; return c * c / ((n * xx - sx * sx) * (n * yy - sy * sy)); };
    return { km: f(r.km), d: f(r.d) };
  }
  return { N, off, to, edge, P, run, ways, fit, kmOf };
})();
