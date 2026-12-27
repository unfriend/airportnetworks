// What both figures share (models/fit.json, the shell's builder's) in the one form the sets and the tests read: { plinth, w: { x, tall, site: { <organ>: [x, y, z] }, .. }, m }, metres, each figure's own frame (feet at 0).
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
// (the way into the brain begins on the brain that is shown, an average of 40, not on the atlas's own, which fit.json's place was taken from: its hand area lies 13 mm from there. models/br_site.json says where on the folds,
// data/organs_brain.bin how these folds lie in each figure)
// lean: how a head holds the brain against the upright branch the way runs down, a quaternion in the figure's frame (the whole brain is turned back by it as one comes near, sets/organs_brain.js; the way's own levels lean as
// much at first, sets/br.js, where the branch is faced 105 degrees)
function leanOf(R, f) {
  const a = 105 * Math.PI / 180 - Math.atan2(-f[2], f[0]), c = Math.cos(a), s = Math.sin(a), Y = [[c, 0, s], [0, 1, 0], [-s, 0, c]], M = R.map(r => Y.map(y => r[0] * y[0] + r[1] * y[1] + r[2] * y[2]));   // (turn x the upright one's back)
  const w = Math.sqrt(1 + M[0][0] + M[1][1] + M[2][2]) / 2; return [(M[2][1] - M[1][2]) / (4 * w), (M[0][2] - M[2][0]) / (4 * w), (M[1][0] - M[0][1]) / (4 * w), w].map(v => +v.toFixed(5));
}
function onFolds(o) {
  const d = zlib.gunzipSync(fs.readFileSync(path.join(here, '..', 'data', 'organs_brain.bin'))), M = JSON.parse(d.subarray(8, 8 + d.readUInt32LE(4)).toString('utf8')).meta, J = JSON.parse(fs.readFileSync(path.join(here, 'models', 'br_site.json'), 'utf8')), q = J.site.map(v => v * J.mm * .001);
  for (const w of ['w', 'm']) { const { scale: s, turn: R, shift: t } = M[w]; o[w].site.brain = t.map((v, i) => +(v + s * (R[i][0] * q[0] + R[i][1] * q[1] + R[i][2] * q[2])).toFixed(5)); o[w].lean = leanOf(R, J.frame[0]); }
  return o;
}
export function fitOf() {
  const f = JSON.parse(fs.readFileSync(path.join(here, 'models', 'fit.json'), 'utf8')), o = { plinth: f.plinth || .06 };
  for (const w of ['w', 'm']) o[w] = { ...f[w], x: f[w].x === undefined ? (w === 'w' ? -.55 : .55) : f[w].x, site: Object.fromEntries(Object.entries(f[w].site).map(([k, v]) => [k, Array.isArray(v) ? v : v.at])) };
  return onFolds(o);
}
