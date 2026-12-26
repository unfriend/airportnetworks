// What both figures share (models/fit.json, the shell's builder's) in the one form the sets and the tests read: { plinth, w: { x, tall, site: { <organ>: [x, y, z] }, .. }, m }, metres, each figure's own frame (feet at 0).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
export function fitOf() {
  const f = JSON.parse(fs.readFileSync(path.join(here, 'models', 'fit.json'), 'utf8')), o = { plinth: f.plinth || .06 };
  for (const w of ['w', 'm']) o[w] = { ...f[w], x: f[w].x === undefined ? (w === 'w' ? -.55 : .55) : f[w].x, site: Object.fromEntries(Object.entries(f[w].site).map(([k, v]) => [k, Array.isArray(v) ? v : v.at])) };
  return o;
}
