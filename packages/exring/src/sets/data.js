// The story's data and the numbers it quotes (tools/packages/AUTHORING.md, section 3, "A file of data or helpers"): a file of
// sets/ that is not a set. Everything here is made up: a town of points for the first chapters, and a ring of sixty people
// who each know the two on either side, with a few long-distance acquaintances drawn from a fixed seed. Every number the
// story quotes is worked out here from what the sets draw (EXRING_DATA.facts, FACTS in the text).
const EXRING_DATA = (() => {
  // the town of the first two chapters: how many points, and the seed of their draw (K.rng)
  const N = 1500, SEED = 7;
  // the ring: sixty people, each knowing K on either side; up to MAXS shortcuts, in the order they appear
  const RN = 60, K = 2, MAXS = 12;
  // a small seeded draw of our own (the kit's K.rng is not here in Node), so the shortcuts are the same everywhere
  let s = 20261220;
  const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  const ringDist = (a, b) => { const d = Math.abs(a - b); return Math.min(d, RN - d); };
  const SHORT = [];
  while (SHORT.length < MAXS) {
    const a = Math.floor(rnd() * RN), b = Math.floor(rnd() * RN);
    // only far-off pairs: at least a quarter of the ring apart, and no pair twice
    if (ringDist(a, b) < RN / 4 || SHORT.some(([x, y]) => (x === a && y === b) || (x === b && y === a))) continue;
    SHORT.push([a, b]);
  }
  // the average number of steps between two people, with the first k shortcuts (breadth-first search from everyone)
  function avgSteps(k) {
    const adj = Array.from({ length: RN }, (_, i) => { const l = []; for (let d = 1; d <= K; d++) l.push((i + d) % RN, (i - d + RN) % RN); return l; });
    for (const [a, b] of SHORT.slice(0, k)) { adj[a].push(b); adj[b].push(a); }
    let sum = 0, pairs = 0, far = 0;
    for (let i = 0; i < RN; i++) {
      const dist = new Array(RN).fill(-1), q = [i]; dist[i] = 0;
      for (let h = 0; h < q.length; h++) for (const j of adj[q[h]]) if (dist[j] < 0) { dist[j] = dist[q[h]] + 1; q.push(j); }
      for (let j = 0; j < RN; j++) if (j !== i) { sum += dist[j]; pairs++; far = Math.max(far, dist[j]); }
    }
    return { avg: sum / pairs, far };
  }
  const BY = []; for (let k = 0; k <= MAXS; k++) BY.push(avgSteps(k));
  // the story shows six shortcuts
  const SHOWN = 6;
  // what the text quotes, computed from the data above
  const facts = { points: N, people: RN, knows: 2 * K, shown: SHOWN, avgNone: BY[0].avg, farNone: BY[0].far, avgShort: BY[SHOWN].avg, farShort: BY[SHOWN].far };
  return { N, SEED, RN, K, MAXS, SHORT, SHOWN, BY, facts };
})();
if (typeof module !== 'undefined') module.exports = EXRING_DATA;
