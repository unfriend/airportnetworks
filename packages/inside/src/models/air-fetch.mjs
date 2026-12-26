// The Prater from the air, for the park's grounds (meadow.mjs): basemap.at's orthophoto (CC BY 4.0, "Datenquelle: basemap.at"), its tiles joined into a .ppm with its box, as the giver's own
// fetch writes them (packages/dive3/src/models/earth-fetch.mjs); what is there already is not fetched again.   node packages/inside/src/models/air-fetch.mjs <folder>
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { theirs } from '../../../dive3/src/models/city-place.mjs';
const { PL } = createRequire(import.meta.url)('../../../dive3/src/sets/places.js');
// [name, zoom, west, north, east, south]: metres about the hall's spot, as the story's town lies (city-place.mjs: a little pushed about)
export const AIR = [['air-park', 16, -640, 700, 1020, -690], ['air-west', 17, -660, 150, 180, -690]];
const YEAR = [94, 128];   // (where the first of those words stands: 66, 32 from the corner)
export const real = (e, n) => PL.latlon(...theirs(e, n));
if (process.argv[1] && import.meta.url.endsWith(path.basename(process.argv[1]))) {
  const dir = path.resolve(process.argv[2]), raw = path.join(dir, 'raw'); fs.mkdirSync(raw, { recursive: true });
  for (const [name, z, w, n1, e, s] of AIR) {
    const to = path.join(dir, name + '.ppm'); if (fs.existsSync(to)) continue; const n = 2 ** z, X = lo => (lo + 180) / 360 * n, Y = la => (1 - Math.asinh(Math.tan(la * Math.PI / 180)) / Math.PI) / 2 * n; let x0 = 1e9, x1 = -1, y0 = 1e9, y1 = -1;
    for (let i = 0; i <= 20; i++) for (let j = 0; j <= 20; j++) { const [la, lo] = real(w + (e - w) * i / 20, s + (n1 - s) * j / 20), x = Math.floor(X(lo)), y = Math.floor(Y(la)); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const W = 256 * (x1 - x0 + 1), H = 256 * (y1 - y0 + 1), out = Buffer.alloc(3 * W * H), lat = y => Math.atan(Math.sinh(Math.PI * (1 - 2 * y / n))) * 180 / Math.PI, lon = x => x / n * 360 - 180; console.log(name, x1 - x0 + 1, 'x', y1 - y0 + 1, 'tiles');
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const f = path.join(raw, `${name}-${x}-${y}`); if (!fs.existsSync(f)) { execFileSync('curl', ['-sS', '-f', '-m', '60', '--retry', '3', '-o', f + '.part', `https://mapsneu.wien.gv.at/basemap/bmaporthofoto30cm/normal/google3857/${z}/${y}/${x}.jpeg`]); fs.renameSync(f + '.part', f); }
      const t = execFileSync('python3', ['-I', '-c', 'import sys;from PIL import Image;sys.stdout.buffer.write(Image.open(sys.argv[1]).convert("RGB").tobytes())', f], { maxBuffer: 1e8 }); for (let j = 0; j < 256; j++) t.copy(out, 3 * (((y - y0) * 256 + j) * W + (x - x0) * 256), 768 * j, 768 * (j + 1));
    }
    // (each piece of the map has its year printed on it, small and pale, every 320 pixels: what lies just under the word is laid over it)
    if (z === 17) { const was = Buffer.from(out); for (let q = 0; q < H; q++) for (let p = 0; p < W; p++) { const a = Math.abs((p + YEAR[0]) % 320 - 160), b = (q + YEAR[1]) % 320 - 160; if (a < 15 && b > -9 && b < 9 && q + 18 < H) was.copy(out, 3 * (q * W + p), 3 * ((q + 18) * W + p), 3 * ((q + 18) * W + p) + 3); } }
    fs.writeFileSync(to, Buffer.concat([Buffer.from(`P6 ${W} ${H} 255 ${[lon(x0), lat(y1 + 1), lon(x1 + 1), lat(y0)].join(' ')}\n`), out])); console.log(name, W, H);
  }
}
