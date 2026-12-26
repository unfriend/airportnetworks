// src/models/net_ways.json: the way of each of the body's 25 links before the figure, as few crossings as can be had: every link is one bow from node to node, bent outwards, round the middle of the trunk and never
// through another organ's node. Ours, not measured: only which organs are joined, how strongly and with which sign is the study's.
//   node packages/inside/src/models/net_ways.mjs [-v]       (some ten seconds; then node packages/inside/src/models/net_data.mjs)
// From net_body.json (net_body.py): where on each organ's face its node sits, and points of the organs' faces, over which a way has to pass. Millimetres, the figure's own frame.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), B = JSON.parse(fs.readFileSync(path.join(here, 'net_body.json'), 'utf8')), V = process.argv.includes('-v');
const PET = new Function(fs.readFileSync(path.join(here, '../../../pet/src/sets/data.js'), 'utf8') + ';return PET_DATA')(), E = PET.nets.find(n => n.id === 'full').edges.map(e => [B.organs.indexOf(e[0]), B.organs.indexOf(e[1]), e[2]]);
const dice = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }, M = 24, K = E.length;
// a bow: [which of the first's two nodes, of the second's, how far it bends (of its length, + to the left of the way), how far its crest leans to the one end]
const flat = (a, b, h, s) => { const dx = b[0] - a[0], dy = b[1] - a[1], Q = new Float64Array(2 * M + 2); for (let i = 0; i <= M; i++) { const t = i / M, f = 4 * t * (1 - t) * (1 + s * (2 * t - 1)) * h; Q[2 * i] = a[0] + dx * t - dy * f; Q[2 * i + 1] = a[1] + dy * t + dx * f; } return Q; };
const out = {};
let start = null; for (const w of ['w', 'm']) {
  const F = B[w], at = B.organs.map(o => F.at[o]), nodes = at.flatMap((L, o) => L.map((p, c) => ({ o, c, p }))), wide = w === 'w' ? 112 : 132, trunk = nodes.filter(n => !['muscle', 'thyroid'].includes(B.organs[n.o])), C = [0, 1].map(i => trunk.reduce((s, n) => s + n.p[i], 0) / trunk.length);
  const line = (k, x) => flat(at[E[k][0]][x[0]], at[E[k][1]][x[1]], x[2], x[3]), force = k => .5 + 1.4 * Math.abs(E[k][2]);
  // what one way costs by itself
  const alone = (k, x, Q) => {
    const a = at[E[k][0]][x[0]], b = at[E[k][1]][x[1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), m = [(a[0] + b[0]) / 2 - C[0], (a[1] + b[1]) / 2 - C[1]], away = (-(b[1] - a[1]) * m[0] + (b[0] - a[0]) * m[1]) / (L * 60 || 1) * Math.sign(x[2]); let c = .004 * L + .9 * Math.pow((Math.abs(x[2]) - .27) / .22, 2) - .8 * Math.max(-1, Math.min(1, away)) * Math.min(1, Math.abs(x[2]) / .2) + .5 * x[3] * x[3];
    for (const n of nodes) { if ((n.o === E[k][0] && n.c === x[0]) || (n.o === E[k][1] && n.c === x[1])) continue; let d = 1e9; for (let i = 0; i <= M; i++) d = Math.min(d, Math.hypot(Q[2 * i] - n.p[0], Q[2 * i + 1] - n.p[1])); if (d < 20) c += 3.5 * Math.pow(1 - d / 20, 2); }
    for (let i = 0; i <= M; i++) { const o = Math.abs(Q[2 * i] - 0) - wide; if (o > 0) c += .05 * o; const e = Math.hypot((Q[2 * i] - C[0]) / 34, (Q[2 * i + 1] - C[1]) / 80); if (e < 1) c += .07 * (1 - e); } return c;
  };
  // what two cost each other: a crossing, running on one another, leaving a node side by side
  const both = (j, x, P, k, y, Q) => {
    let c = 0, near = 0; const same = [[0, 0], [0, 1], [1, 0], [1, 1]].filter(([u, v]) => E[j][u] === E[k][v] && x[u] === y[v]);
    for (let a = 0; a < M; a++) { const ax = P[2 * a], ay = P[2 * a + 1], bx = P[2 * a + 2], by = P[2 * a + 3]; for (let b = 0; b < M; b++) { const cx = Q[2 * b], cy = Q[2 * b + 1], dx = Q[2 * b + 2], dy = Q[2 * b + 3]; if (Math.max(cx, dx) < Math.min(ax, bx) - 7 || Math.min(cx, dx) > Math.max(ax, bx) + 7 || Math.max(cy, dy) < Math.min(ay, by) - 7 || Math.min(cy, dy) > Math.max(ay, by) + 7) continue;
      const s = (p, q, r, t, u, v) => (r - p) * (v - q) - (t - q) * (u - p), s1 = s(ax, ay, bx, by, cx, cy), s2 = s(ax, ay, bx, by, dx, dy), s3 = s(cx, cy, dx, dy, ax, ay), s4 = s(cx, cy, dx, dy, bx, by); const end = same.length && ((a < 3 || a > M - 4) && (b < 3 || b > M - 4)); if (s1 * s2 < 0 && s3 * s4 < 0 && !end) c += 1.6 * force(j) * force(k); if (!end && Math.hypot((ax + bx - cx - dx) / 2, (ay + by - cy - dy) / 2) < 7) near++; } }
    c += .10 * near; for (const [u, v] of same) { const d = (Z, e) => (e ? Math.atan2(Z[2 * M - 5] - Z[2 * M + 1], Z[2 * M - 6] - Z[2 * M]) : Math.atan2(Z[7] - Z[1], Z[6] - Z[0])); let g = Math.abs(d(P, u) - d(Q, v)); if (g > Math.PI) g = 2 * Math.PI - g; if (g < .42) c += 1.6 * Math.pow(1 - g / .42, 2); } return c;
  };
  let best = null, least = 1e9; for (let go = 0; go < 6; go++) {
    const rnd = dice(41 + go * 7), X = start && go < 3 ? start.map(x => [...x]) : E.map(([a, b]) => [at[a].length > 1 ? +(rnd() < .5) : 0, at[b].length > 1 ? +(rnd() < .5) : 0, (rnd() < .5 ? -1 : 1) * .27, 0]), P = X.map((x, k) => line(k, x)), one = (k, x, Q) => { let c = alone(k, x, Q); for (let j = 0; j < K; j++) if (j !== k) c += both(j, X[j], P[j], k, x, Q); return c; };
    let cost = X.map((x, k) => one(k, x, P[k])); const N = 12000; for (let n = 0; n < N; n++) {
      const heat = 1.6 * Math.pow(1 - n / N, 2) + .004, k = Math.floor(rnd() * K), x = [...X[k]], how = rnd(); if (how < .16) x[2] = -x[2]; else if (how < .30 && at[E[k][0]].length > 1) x[0] = 1 - x[0]; else if (how < .44 && at[E[k][1]].length > 1) x[1] = 1 - x[1]; else { x[2] += (rnd() - .5) * .3 * (.2 + heat); x[3] = Math.max(-.7, Math.min(.7, x[3] + (rnd() - .5) * .5 * (.2 + heat))); } if (Math.abs(x[2]) > .85) continue;
      const Q = line(k, x), was = one(k, X[k], P[k]), now = one(k, x, Q); if (now < was || rnd() < Math.exp((was - now) / heat)) { X[k] = x; P[k] = Q; }
    }
    let sum = 0; for (let k = 0; k < K; k++) { sum += alone(k, X[k], P[k]); for (let j = 0; j < k; j++) sum += both(j, X[j], P[j], k, X[k], P[k]); } if (sum < least) { least = sum; best = X.map(x => [...x]); }
  }
  start = best; const X = best, P = X.map((x, k) => line(k, x)); let cross = 0; for (let k = 0; k < K; k++) for (let j = 0; j < k; j++) for (let a = 0; a < M; a++) for (let b = 0; b < M; b++) { const s = (p, q, r, t, u, v) => (r - p) * (v - q) - (t - q) * (u - p), A = P[j], Q = P[k], g = i => [A[2 * i], A[2 * i + 1]], h = i => [Q[2 * i], Q[2 * i + 1]]; if (s(...g(a), ...g(a + 1), ...h(b)) * s(...g(a), ...g(a + 1), ...h(b + 1)) < 0 && s(...h(b), ...h(b + 1), ...g(a)) * s(...h(b), ...h(b + 1), ...g(a + 1)) < 0) cross++; }
  // ---- how far before the body it runs: over the faces of the organs under it, in one smooth bow
  const faces = F.links.flatMap(l => [...l.a, ...l.b]).concat(nodes.map(n => n.p)), top = (x, y) => { let z = -200; for (const p of faces) { const d = Math.hypot(p[0] - x, p[1] - y); if (d < 26) z = Math.max(z, p[2] - .35 * d); } return z; };
  const links = X.map((x, k) => {
    const a = at[E[k][0]][x[0]], b = at[E[k][1]][x[1]], Q = P[k], L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), rise = t => Math.pow(Math.sin(Math.PI * t), .5); let up = 8 + .08 * L; for (let i = 4; i <= M - 4; i++) { const t = i / M, z = a[2] + (b[2] - a[2]) * t; up = Math.max(up, Math.min(w === 'w' ? 118 - z : 138 - z, (top(Q[2 * i], Q[2 * i + 1]) + 9 - z) / rise(t))); }
    return { c: [x[0], x[1]], p: Array.from({ length: 9 }, (_, i) => { const t = i / 8, j = 3 * i; return [Q[2 * j], Q[2 * j + 1], a[2] + (b[2] - a[2]) * t + up * rise(t)].map(v => Math.round(v)); }) };
  });
  out[w] = { links }; console.log(`${w}: ${K} ways, ${cross} crossings (the straight lines: ${(() => { const S = X.map((x, k) => [at[E[k][0]][x[0]], at[E[k][1]][x[1]]]), s = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); let c = 0; for (let k = 0; k < K; k++) for (let j = 0; j < k; j++) { const [a, b] = S[j], [e, f] = S[k]; if (s(a, b, e) * s(a, b, f) < 0 && s(e, f, a) * s(e, f, b) < 0) c++; } return c; })()}), cost ${least.toFixed(1)}`);
  if (V) links.forEach((l, k) => console.log(B.organs[E[k][0]] + '-' + B.organs[E[k][1]], E[k][2], X[k].map(v => +v.toFixed(2)).join(' '), 'z', Math.max(...l.p.map(p => p[2]))));
}
fs.writeFileSync(path.join(here, 'net_ways.json'), JSON.stringify(out).replace(/\},\{/g, '},\n{') + '\n');
