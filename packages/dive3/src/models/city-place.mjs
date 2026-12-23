// Where things of the city stand: the shared places (PL), the park's edge, and how the real plan of Vienna is laid about
// them. The spot, its meadow, the wheel and the avenue are the story's own (PL); the real avenue starts 160 m west of ours and
// runs 8 degrees more to the south, and the real canal passes 300 m from the spot, through our meadow's wood. So the plan is
// drawn over a sheet of rubber (a thin plate): the avenue's first half is laid on ours (it ends at AVEND), the canal is pushed out to PARK's edge, the ring,
// the river and all that lies past 6 km stay to the metre. Metres [east, north] of the spot.
import { createRequire } from 'node:module';
export const { PL } = createRequire(import.meta.url)('../sets/places.js');
const { hypot, atan2, PI, log, min, max } = Math;
export const smooth = (a, b, x) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// how far from the spot the park's own wood reaches, by bearing: past it all is the city's. [bearing, metres]
const EDGE = [[0, 640], [45, 660], [80, 900], [100, 985], [125, 985], [140, 800], [160, 560], [185, 500], [215, 480], [250, 500], [285, 590], [320, 640], [360, 640]];
export const parkEdge = (e, n) => {
  const b = (atan2(e, n) * 180 / PI + 360) % 360; let i = 0; while (EDGE[i + 1][0] < b) i++;
  const [a, r] = EDGE[i], [c, s] = EDGE[i + 1]; return r + (s - r) * smooth(a, c, b);
};
export const inPark = (e, n, m = 0) => hypot(e, n) < parkEdge(e, n) + m;

// real -> ours. Rows: [real east, north, ours east, north]
const AVE = PL.avenue.points, AL = PL.avenue.long, real = s => [-138 + (3253 + 138) * s, 164 - (2531 + 164) * s];
export const AVEND = 2620;   // metres along PL.avenue where ours ends, at a round place in the wood
const PINS = [];
const pin = (e, n) => PINS.push([e, n, e, n]);
for (let i = 0; i <= 8; i++) { const s = i / 16, r = real(s), k = -0.035 + s * 0.93; PINS.push([...r, AVE[0][0] + (AVE[1][0] - AVE[0][0]) * k, AVE[0][1] + (AVE[1][1] - AVE[0][1]) * k]); }
for (const [e, n, r] of [[-560, -75, 690], [-430, -160, 650], [-319, -214, 610], [-161, -264, 575], [-2, -353, 575], [80, -520, 640], [148, -700, 760]]) { const l = hypot(e, n), k = max(1, r / l); PINS.push([e, n, e * k, n * k]); }
PINS.push([1917, -923, 2090, -745], [1350, -470, 1440, -330], [2700, -1500, 2760, -1370]);   // (the stadium and the trotting track off the avenue's line)
PINS.push([-330, 330, -480, 480], [60, 480, 95, 640], [450, 420, 600, 560]);
for (const p of PL.ring.points) pin(...p);
for (const p of [[-1500, 700], [-900, 1500], [-1400, -300], [-1000, -420]]) pin(...p);
for (let i = 0; i < 26; i++) { const a = i / 26 * 2 * PI; pin(6200 * Math.sin(a), 6200 * Math.cos(a)); }
// (the river's near bank, as it is)
for (const p of [[-1300, 4500], [-640, 3050], [0, 2050], [700, 1150], [1500, 300], [2300, -420], [3100, -1150], [3900, -1900]]) pin(...p);
const U = r2 => (r2 > 0 ? r2 * log(r2) : 0), N = PINS.length;
const solve = () => {
  const M = PINS.map((p, i) => [...PINS.map((q, j) => (i === j ? 2e4 : 0) + U(((p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2) / 1e6)), 1, p[0] / 1e3, p[1] / 1e3, p[2] - p[0], p[3] - p[1]]);
  for (let i = 0; i < N; i++) M[i][i] = 0.004;   // (a little give: no pin makes a spike)
  for (const f of [() => 1, p => p[0] / 1e3, p => p[1] / 1e3]) M.push([...PINS.map(f), 0, 0, 0, 0, 0]);
  const n = N + 3; for (let c = 0; c < n; c++) { let b = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[b][c])) b = r; [M[c], M[b]] = [M[b], M[c]]; for (let r = 0; r < n; r++) if (r !== c) { const k = M[r][c] / M[c][c]; if (k) for (let j = c; j < n + 2; j++) M[r][j] -= k * M[c][j]; } }
  return M.map((r, i) => [r[n] / r[i], r[n + 1] / r[i]]);
};
let W = null;
const push = (e, n) => {
  W = W || solve(); const x = e / 1e3, y = n / 1e3, k = 1 - smooth(5200, 6400, hypot(e, n)); if (!k) return [0, 0]; let a = W[N][0] + W[N + 1][0] * x + W[N + 2][0] * y, b = W[N][1] + W[N + 1][1] * x + W[N + 2][1] * y;
  for (let i = 0; i < N; i++) { const u = U((x - PINS[i][0] / 1e3) ** 2 + (y - PINS[i][1] / 1e3) ** 2); a += W[i][0] * u; b += W[i][1] * u; }
  return [a * k, b * k];
};
export const ours = (e, n) => { const d = push(e, n); return [e + d[0], n + d[1]]; };
// and back
export const theirs = (e, n) => { let x = e, y = n; for (let i = 0; i < 12; i++) { const p = ours(x, y), dx = e - p[0], dy = n - p[1]; x += dx * 0.8; y += dy * 0.8; if (hypot(dx, dy) < 0.5) break; } return [x, y]; };
export const pins = PINS;
// the ring road as it runs, from the canal round the old town to the canal, and the quay that closes it (the street graph's middle lines)
const pts = t => t.split(' ').map(s => s.split(',').map(Number));
export const RINGROAD = pts('-1804,217 -1906,147 -2056,45 -2210,-59 -2382,-173 -2446,-222 -2466,-303 -2503,-487 -2534,-649 -2557,-759 -2589,-921 -2585,-951 -2546,-999 -2419,-1142 -2292,-1284 -2240,-1333 -2118,-1375 -1974,-1423 -1855,-1464 -1715,-1512 -1555,-1562 -1508,-1549 -1462,-1520 -1378,-1413 -1296,-1292 -1210,-1163 -1104,-1007 -1035,-906 -969,-810 -916,-731 -895,-624 -876,-523 -867,-462');
export const KAI = pts('-867,-462 -1003,-451 -1125,-442 -1177,-429 -1337,-361 -1462,-244 -1520,-160 -1590,-60 -1688,75 -1756,190 -1804,217');
