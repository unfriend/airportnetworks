// The land's colours round Vienna for the city's own ground (city.mjs reads them as RIM): from the finished picture of the Earth, averaged over
// about 150 m, 256 bearings from north by east, 14 distances from 2.3 to 6.6 km (even steps of the logarithm), sRGB. Run it when that picture changes.
//   node --max-old-space-size=14000 packages/dive3/src/models/earth-rim.mjs <the folder of earth-fetch.mjs>
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { bake, blur, vOf, rOf, W, H } from './earth-bake.mjs';
export const NEAR = 2300, FARR = 6600;
const s8 = c => Math.max(0, Math.min(255, Math.round(255 * (c <= .0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - .055)))).toString(16).padStart(2, '0');
if (process.argv[1] && process.argv[1].endsWith('earth-rim.mjs')) {
  const B = bake(process.argv[2], console.log), n = Math.ceil(vOf(9e3) * H), C = B.day.rgb.map(F => blur(F.subarray(0, n * W).map((v, k) => v * (.28 + .72 * B.day.light[k] / .88)), 9, W, n)), L = [];
  for (let j = 0; j < 14; j++) { const r = NEAR * (FARR / NEAR) ** (j / 13), y = Math.min(n - 1, Math.floor(vOf(r) * H)); let s = ''; for (let i = 0; i < 256; i++) { const x = Math.floor((i / 256 * W) % W); for (const F of C) s += s8(F[y * W + x]); } L.push(`  '${s}',`); }
  fs.writeFileSync(fileURLToPath(new URL('./city-rim.mjs', import.meta.url)), `// The colour of the land round the town as the Earth's picture has it (earth-rim.mjs reads it out of earth-bake.mjs), in the light its hills have there: 256 bearings\n// from north by east, 14 distances from ${NEAR} to ${FARR} m (even steps of the logarithm), sRGB. The city's own ground goes over into it, so no rim shows.\nexport const RIM = [\n${L.join('\n')}\n];\n`);
  console.log('city-rim.mjs written', rOf(vOf(3000)).toFixed(0));
}
