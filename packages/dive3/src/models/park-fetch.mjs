// The park's sources, fetched once into a folder outside the repository (park-plan.mjs reads them there; only what is worked
// out of them is committed). All CC BY 4.0: the city's trees one by one, its paved ground, its buildings and the land use of 2018,
// "Datenquelle: Stadt Wien - data.wien.gv.at"; the aerial picture (photo-17.ppm, 0.8 m a pixel), "Datenquelle: basemap.at".
//   node packages/dive3/src/models/park-fetch.mjs <folder>      (needs curl and, to open JPEG, python3 with Pillow)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
function main() {
  const dir = process.argv[2]; if (!dir) { console.log('node packages/dive3/src/models/park-fetch.mjs <folder>'); process.exit(2); }
  const BOX = [16.375, 48.203, 16.412, 48.227], PIC = [16.3775, 48.2040, 16.4125, 48.2272], Z = 17;
  const curl = (url, to) => { if (fs.existsSync(to)) return; execFileSync('curl', ['-sS', '-f', '-m', '280', '--retry', '3', '-o', to + '.part', url]); fs.renameSync(to + '.part', to); };
  fs.mkdirSync(path.join(dir, 'raw'), { recursive: true });
  for (const n of ['BAUMKATOGD', 'FMZKVERKEHR1OGD', 'FMZKVERKEHR2OGD', 'FMZKBKMOGD', 'REALNUT2018OGD']) curl(`https://data.wien.gv.at/daten/geo?service=WFS&request=GetFeature&version=1.1.0&typeName=ogdwien:${n}&srsName=EPSG:4326&outputFormat=json&bbox=${BOX.join(',')},EPSG:4326`, path.join(dir, n + '.json'));
  const to = path.join(dir, 'photo-17.ppm'); if (fs.existsSync(to)) return;
  const k = 2 ** Z, X = lo => Math.floor((lo + 180) / 360 * k), Y = la => Math.floor((1 - Math.asinh(Math.tan(la * Math.PI / 180)) / Math.PI) / 2 * k), x0 = X(PIC[0]), x1 = X(PIC[2]), y0 = Y(PIC[3]), y1 = Y(PIC[1]);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) curl(`https://mapsneu.wien.gv.at/basemap/bmaporthofoto30cm/normal/google3857/${Z}/${y}/${x}.jpeg`, path.join(dir, 'raw', `${Z}-${x}-${y}.jpg`));
  // (P6, then: zoom, the first tile across and down)
  execFileSync('python3', ['-I', '-c', `import sys
from PIL import Image
d,z,x0,x1,y0,y1,to=sys.argv[1],*map(int,sys.argv[2:7]),sys.argv[7]
im=Image.new('RGB',(256*(x1-x0+1),256*(y1-y0+1)))
for y in range(y0,y1+1):
  for x in range(x0,x1+1): im.paste(Image.open('%s/raw/%d-%d-%d.jpg'%(d,z,x,y)).convert('RGB'),(256*(x-x0),256*(y-y0)))
open(to,'wb').write(('P6 %d %d 255 %d %d %d\\n'%(im.size[0],im.size[1],z,x0,y0)).encode()+im.tobytes())`, dir, Z, x0, x1, y0, y1, to].map(String)); console.log(to);
}
// (the tests load every file in this folder: nothing runs then)
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
