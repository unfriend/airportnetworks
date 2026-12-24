// The land round Vienna for the city's own ground (city.mjs): a square of the finished picture of the Earth, in the light its hills have there, laid as the
// aerial picture is (MAPS.C1, city-plan.mjs), to <folder>/city-land.rgb. The painted ground goes over into it, so no rim shows. Run it when that picture changes, then city.mjs.
//   node --max-old-space-size=14000 packages/dive3/src/models/city-rim.mjs <the folder of earth-fetch.mjs> <the folder of city-plan.mjs>
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { bake, vOf, W, H } from './earth-bake.mjs';
import { MAPS } from './city-plan.mjs';
const { floor, max, min, hypot, atan2, PI } = Math, s8 = c => max(0, min(255, Math.round(255 * (c <= .0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - .055))));
async function main([earth, city]) {
  // (level land has the light .88; a third of it is the sky's, which falls on every slope)
  const B = await bake(earth, console.log), [half, k] = MAPS.C1, C = B.day.rgb.map((F, c) => F.subarray(0, W * floor(vOf(9500) * H)).map((v, i) => v * (.28 + .72 * B.day.light[i] / .88))), out = Buffer.alloc(3 * k * k);
  for (let y = 0; y < k; y++) for (let x = 0; x < k; x++) { const e = ((x + .5) / k * 2 - 1) * half, n = (1 - (y + .5) / k * 2) * half, v = max(0, vOf(max(2201, hypot(e, n))) * H - .5), u = ((atan2(e, n) / (2 * PI) * W - .5) % W + W) % W, i = floor(u), j = floor(v), a = u - i, b = v - j, p = j * W, q = (i + 1) % W; C.forEach((F, c) => { out[3 * (y * k + x) + c] = s8((F[p + i] * (1 - a) + F[p + q] * a) * (1 - b) + (F[p + W + i] * (1 - a) + F[p + W + q] * a) * b); }); }
  fs.writeFileSync(path.join(city, 'city-land.rgb'), out); console.log('city-land.rgb', k);
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main(process.argv.slice(2));
