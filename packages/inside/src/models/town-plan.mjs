// The streets between the park and the town. Dive3's town (packages/dive3, city-plan.mjs) leaves a round place free for its park and fills it with wood, so from two kilometres up a dark ring lay round a hole. In the real
// Vienna the town goes on there: the closed blocks of the Leopoldstadt come up to the railway, houses stand east of the line and along the canal. These are such blocks, by hand between the ways the park's plan has
// (park-plan-data.mjs; "Datenquelle: Stadt Wien - data.wien.gv.at", CC BY 4.0); their outlines are ours, no real house's. Metres east and north of the spot, counter-clockwise; kind as in the town's plan (D closed
// blocks, M rows, H halls), how red the roofs, how light the walls (0 to 9).
export const FILL = [
  // west of the main road, up to the town
  ['D', 7, 4, [[-548, 230], [-440, 72], [-396, 98], [-396, 262], [-452, 316]]], ['D', 6, 5, [[-692, 84], [-640, 16], [-524, 14], [-462, 52], [-574, 214], [-632, 172]]], ['D', 7, 4, [[-762, -26], [-712, -88], [-648, -92], [-652, 2], [-698, 62]]],
  ['D', 8, 4, [[-622, -106], [-530, -148], [-520, -28], [-544, -44]]], ['D', 5, 5, [[-496, -34], [-388, -24], [-392, 58], [-498, -12]]], ['D', 7, 5, [[-502, -60], [-508, -166], [-466, -190], [-396, -192], [-386, -50]]], ['D', 3, 6, [[-478, -262], [-438, -300], [-410, -306], [-402, -218], [-478, -216]]],
  // between the main road and the railway
  ['D', 6, 5, [[-328, 14], [-258, 10], [-246, 106], [-318, 108]]], ['D', 2, 6, [[-338, -122], [-272, -130], [-258, -14], [-328, -8]]], ['D', 7, 4, [[-350, -254], [-286, -240], [-276, -152], [-342, -144]]], ['D', 4, 5, [[-366, -366], [-316, -392], [-300, -302], [-358, -304]]],
  // north, beside the station's square
  ['D', 6, 5, [[-626, 420], [-520, 382], [-486, 408], [-624, 506]]], ['D', 3, 6, [[-572, 498], [-484, 440], [-474, 508], [-508, 548]]],
  // east of the railway: a few rows of houses with yards between
  ['M', 7, 6, [[-214, -186], [-160, -184], [-84, -132], [-84, -74], [-206, -128]]],
];
export const area = P => { let s = 0; for (let i = 0, j = P.length - 1; i < P.length; j = i++) s += P[j][0] * P[i][1] - P[i][0] * P[j][1]; return s / 2; };
const inside = (P, e, n) => { let s = false; for (let a = 0, b = P.length - 1; a < P.length; b = a++) if ((P[a][1] > n) !== (P[b][1] > n) && e < (P[b][0] - P[a][0]) * (n - P[a][1]) / (P[b][1] - P[a][1]) + P[a][0]) s = !s; return s; };
// whether a place lies in one of them, or within m metres of its edge
export function inFill(e, n, m = 0) {
  for (const [, , , P] of FILL) { if (inside(P, e, n)) return true; if (m) for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], x = b[0] - a[0], y = b[1] - a[1], t = Math.max(0, Math.min(1, ((e - a[0]) * x + (n - a[1]) * y) / (x * x + y * y))); if (Math.hypot(e - a[0] - t * x, n - a[1] - t * y) < m) return true; } }
  return false;
}
