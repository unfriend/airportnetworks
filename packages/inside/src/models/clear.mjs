// The land round Vienna without a cloud on it, for the wing `vienna` (src/wings/): the rings of dive3's own round picture from 50 to 1,400 km off, baked once more by its own
// program (packages/dive3/src/models/earth-bake.mjs) with its weather left out, so that this story's own clouds (weather.mjs) can stand over it. Nothing else is changed: the same land, light and relief.
//   sources, all the giver's (its notes/S1.md): NASA (Blue Marble, Black Marble; public domain), Sentinel-2 cloudless 2016 by EOX (CC BY 4.0), basemap.at (CC BY 4.0), Terrain Tiles (public)
//   node packages/dive3/src/models/earth-fetch.mjs <folder>;  python3 -I packages/dive3/src/models/earth-globe.py packages/airports3d <folder>
//   node tools/forms/run.mjs packages/inside/src/models/clear.mjs --src <folder> --limit 400     -> packages/inside/data/clear.bin
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
const HERE = new URL('../../../dive3/src/models/', import.meta.url), folder = () => path.resolve(process.argv[process.argv.indexOf('--src') + 1]);
export const RING = [50e3, 1400e3];
// (the giver's program with three lines the less: the great systems, the heaps, the modelled clouds' shadows; what they would have covered is handed out)
async function theirs() {
  let s = fs.readFileSync(new URL('earth-bake.mjs', HERE), 'utf8'); const put = (a, b) => { if (s.split(a).length !== 2) throw new Error('the giver\'s bake has changed: ' + a); s = s.replace(a, () => b); };
  s = s.replace(/from '(\.[^']+)'/g, (_, f) => `from '${new URL(f, HERE).href}'`); put('createRequire(import.meta.url)', `createRequire('${new URL('earth-bake.mjs', HERE).href}')`);
  put('let ro = lit[k]; if (r > 1.5e5) {', 'let ro = lit[k]; if (r > 9e9) {'); put('for (let k = w.j0 * W; k < w.j1 * W; k++) {', 'S.heaps = w; for (let k = 0; k < 0; k++) {'); put('for (const c of sky()) for (const p of c.puffs)', 'for (const c of []) for (const p of c.puffs)');
  const f = path.join(folder(), 'bake-clear.mjs'); fs.writeFileSync(f, s); return import(pathToFileURL(f).href);
}
let made = null;
export const all = () => made || (made = (async () => {
  const E = await theirs(), B = await E.bake(folder(), m => console.log('  ' + m)), { W, H, vOf, blur } = E, a = 2 * Math.round(vOf(RING[0]) * H / 2), b = 2 * Math.round(vOf(RING[1]) * H / 2), P = E.split(B.day), heaps = B.S.heaps, c = new Float32Array(W * H);
  // where the clouds were: the satellite's systems and the giver's heaps, soft (about 14 texels, some 4 % of the way to Vienna)
  for (let k = 0; k < W * H; k++) c[k] = Math.max(B.cloud[k], k >= heaps.j0 * W && k < heaps.j1 * W ? heaps.cover[k] : 0); return { W, H, a, b, P, E, S: B.S, cover: blur(c, 14), v0: a / H, v1: b / H };
})());
export default {
  file: 'clear', unit: 1, uses: [],
  models: {
    'evening.land': { closed: false, async build(F) { const { W, a, b, P, v0, v1 } = await all(), w = W / 2, C = P.rgb; return { anchors: { 'evening.land': { v0, v1 } }, maps: { 'evening.land': { col: F.image(w, (b - a) / 2, (u, v, x, y) => { const k = (y + a / 2) * w + x; return [C[0][k], C[1][k], C[2][k], Math.min(.998, Math.sqrt(Math.max(0, P.light[k]) / 4))]; }), q: .84 } } }; } },
    'evening.fine': { closed: false, async build(F) { const { W, a, b, P, cover } = await all(); return { maps: { 'evening.fine': { col: F.image(W, b - a, (u, v, x, y) => { const k = (y + a) * W + x, q = P.fine[k]; return [q, cover[k], q]; }, { raw: true }), q: .74 } } }; } },
  },
};
