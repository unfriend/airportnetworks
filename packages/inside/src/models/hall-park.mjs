// What stands round the hall in the Prater, for hall-park.py to draw: every tree of dive3's park within 460 m of the spot (park-place.mjs: Vienna's tree register,
// "Datenquelle: Stadt Wien - data.wien.gv.at", CC BY 4.0, and dive3's own planting where the register is silent) and the giant wheel (park-wheel.mjs), in the hall's
// frame: metres, x right, y up, z towards you, the view looking to bearing 47. Writes park.json and wheel.json into a folder outside the repository.
//   node packages/inside/src/models/hall-park.mjs <folder>        then hall-park.py with HALL_TMP=<folder>
import fs from 'node:fs';
import path from 'node:path';
import { trees, WHEEL } from '../../../dive3/src/models/park-place.mjs';
import { wheel, W } from '../../../dive3/src/models/park-wheel.mjs';
const dir = process.argv[2]; if (!dir) { console.log('node packages/inside/src/models/hall-park.mjs <folder>'); process.exit(2); }
const B = 47 * Math.PI / 180, c = Math.cos(B), s = Math.sin(B), at = (e, n) => [+(e * c - n * s).toFixed(2), +(-(e * s + n * c)).toFixed(2)];
const T = trees().map(t => { const [x, z] = at(t.e, t.n); return { x, z, k: t.kind, s: +t.s.toFixed(3), tall: +t.tall.toFixed(3), tone: +t.tone.toFixed(3), red: t.red ? 1 : 0, yaw: +t.yaw.toFixed(2) }; }).filter(t => Math.hypot(t.x, t.z) < 460);
fs.writeFileSync(path.join(dir, 'park.json'), JSON.stringify({ wheel: at(...WHEEL), axle: 215 - 47, trees: T }));
const m = wheel(0), arr = a => Array.from(a, v => +v.toFixed(4));
fs.writeFileSync(path.join(dir, 'wheel.json'), JSON.stringify({ W, pos: arr(m.pos), col: arr(m.col), idx: Array.from(m.idx), move: Array.from({ length: m.pos.length / 3 }, (e, i) => m.kind[4 * i]) }));
console.log(T.length, 'trees;', m.idx.length / 3, 'triangles of the wheel at', at(...WHEEL));
