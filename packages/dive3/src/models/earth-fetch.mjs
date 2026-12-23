// Fetches what the Earth of All the way in 3 is made of (sources, dates and credits: src/notes/S1.md) into a folder outside
// the repository, and turns each into a plain file earth-bake.mjs reads: pictures as .ppm (P6), heights as .dem (a line of
// JSON { z, x0, y0, w, h }, then 16-bit metres, web Mercator tiles joined).
//   node packages/dive3/src/models/earth-fetch.mjs <folder> [--only <name,..>]
// What is there already is not fetched again. Needs curl and, to open JPEG, python3 with Pillow.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { execFileSync, spawn } from 'node:child_process';

const GIBS = 'https://gibs.earthdata.nasa.gov/wms/epsg4326/best/wms.cgi?SERVICE=WMS&REQUEST=GetMap&VERSION=1.1.1&SRS=EPSG:4326&STYLES=';
const EOX = 'https://tiles.maps.eox.at/wms?SERVICE=WMS&REQUEST=GetMap&VERSION=1.1.1&SRS=EPSG:4326';
const TERR = 'https://s3.amazonaws.com/elevation-tiles-prod/terrarium';
const LAT = 48.2155, LON = 16.39464;   // the spot
// a picture: [west, south, east, north] degrees, its size in pixels, in how many pieces it is asked for
const win = (km, over = 1.06) => { const la = km / 2 * over / 111.2, top = Math.min(84, LAT + la), lo = km / 2 * over / (111.2 * Math.cos(top * Math.PI / 180)); return [LON - lo, LAT - la, LON + lo, top].map(v => Math.round(v * 1000) / 1000); };
const WORLD = [-180, -90, 180, 90];
export const PICTURES = {
  'bm-world': { url: `${GIBS}&LAYERS=BlueMarble_NextGeneration&FORMAT=image/jpeg`, box: WORLD, w: 8192, h: 4096, cut: [4, 2] },
  'cloud-world': { url: `${GIBS}&LAYERS=VIIRS_SNPP_CorrectedReflectance_TrueColor&TIME=2021-06-19&FORMAT=image/jpeg`, box: WORLD, w: 8192, h: 4096, cut: [4, 2] },
  'night-world': { url: `${GIBS}&LAYERS=VIIRS_Black_Marble&TIME=2016-01-01&FORMAT=image/png`, box: WORLD, w: 8192, h: 4096, cut: [4, 2] },
  'bm-4096': { url: `${GIBS}&LAYERS=BlueMarble_NextGeneration&FORMAT=image/png`, box: win(4096), per: 0.015, cut: [3, 2] },
  'bm-1024': { url: `${GIBS}&LAYERS=BlueMarble_NextGeneration&FORMAT=image/png`, box: win(1024), per: 0.0045, cut: [2, 2] },
  'night-640': { url: `${GIBS}&LAYERS=VIIRS_Black_Marble&TIME=2016-01-01&FORMAT=image/png`, box: win(640), per: 0.0045, cut: [2, 1] },
  's2-256': { url: `${EOX}&LAYERS=s2cloudless&FORMAT=image/jpeg`, box: win(256), per: 0.0011, cut: [2, 2] },
  's2-danube': { url: `${EOX}&LAYERS=s2cloudless&FORMAT=image/jpeg`, box: [9.9, 43.4, 23.7, 49.4], per: 0.002, cut: [4, 2] },
  's2-1024': { url: `${EOX}&LAYERS=s2cloudless&FORMAT=image/jpeg`, box: win(1024), per: 0.0035, cut: [2, 2] },
  's2-river': { url: `${EOX}&LAYERS=s2cloudless&FORMAT=image/jpeg`, box: [15.3, 47.9, 17.5, 48.46], per: 0.0003, cut: [3, 1] },
  's2-fields': { url: `${EOX}&LAYERS=s2cloudless&FORMAT=image/jpeg`, box: [16.44, 48.29, 16.84, 48.55], per: 0.00016, cut: [2, 1] },
  's2-64': { url: `${EOX}&LAYERS=s2cloudless&FORMAT=image/jpeg`, box: win(64), per: 0.00028, cut: [2, 2] },
};
// the ground from the air (basemap.at, Austria's own picture), its tiles joined (web Mercator: over so little the same as degrees): 8 km of the
// Marchfeld at 6.4 m a pixel for the fields under one's feet, and 29 km round the spot at 12.7 m
const AIR = [{ name: 'air-fields', z: 14, x: [8947, 8951], y: [5675, 5679] }, { name: 'air-near', z: 13, x: [4465, 4473], y: [2836, 2844] }], air = (z, x, y) => `https://mapsneu.wien.gv.at/basemap/bmaporthofoto30cm/normal/google3857/${z}/${y}/${x}.jpeg`;
// heights: Terrarium tiles of zoom z over so many km (null: the whole world)
export const HEIGHTS = { 'h-world': { z: 3 }, 'h-4096': { z: 5, km: 4096 }, 'h-1024': { z: 7, km: 1024 }, 'h-256': { z: 9, km: 256 }, 'h-64': { z: 11, km: 64 } };

const curl = (url, to) => new Promise((ok, no) => { const p = spawn('curl', ['-sS', '-f', '-m', '180', '--retry', '3', '--retry-delay', '3', '-o', to, url], { stdio: ['ignore', 'inherit', 'inherit'] }); p.on('close', c => (c ? no(new Error(`${url}: curl ${c}`)) : ok())); });
const each = async (list, n, f) => { let i = 0; await Promise.all(Array.from({ length: n }, async () => { while (i < list.length) { const j = i++; await f(list[j], j); } })); };
// a PNG of eight bits a channel, RGB or RGBA, as { w, h, data (RGB) }
export function png(b) {
  let o = 8, w, h, c; const D = [];
  while (o < b.length) { const n = b.readUInt32BE(o), t = b.toString('latin1', o + 4, o + 8), d = b.subarray(o + 8, o + 8 + n); if (t === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); c = { 2: 3, 6: 4 }[d[9]]; if (d[8] !== 8 || !c || d[12]) throw new Error('a PNG of another kind'); } else if (t === 'IDAT') D.push(d); o += 12 + n; }
  const r = zlib.inflateSync(Buffer.concat(D)), s = w * c, out = Buffer.alloc(w * h * 3), a = Buffer.alloc(s), z = Buffer.alloc(s);
  for (let y = 0; y < h; y++) {
    const f = r[y * (s + 1)], q = r.subarray(y * (s + 1) + 1, (y + 1) * (s + 1));
    for (let i = 0; i < s; i++) { const L = i >= c ? a[i - c] : 0, U = z[i], C = i >= c ? z[i - c] : 0; let p = 0; if (f === 1) p = L; else if (f === 2) p = U; else if (f === 3) p = (L + U) >> 1; else if (f === 4) { const e = L + U - C, x = Math.abs(e - L), y2 = Math.abs(e - U), t = Math.abs(e - C); p = x <= y2 && x <= t ? L : y2 <= t ? U : C; } a[i] = q[i] + p & 255; }
    for (let x = 0; x < w; x++) for (let k = 0; k < 3; k++) out[3 * (y * w + x) + k] = a[c * x + k];
    a.copy(z);
  }
  return { w, h, data: out };
}
function open(f) {
  const b = fs.readFileSync(f); if (b[0] === 0x89) return png(b);
  const t = execFileSync('python3', ['-I', '-c', 'import sys;from PIL import Image;i=Image.open(sys.argv[1]).convert("RGB");sys.stdout.buffer.write(("%d %d\\n"%i.size).encode()+i.tobytes())', f], { maxBuffer: 1e9 }), n = t.indexOf(10), [w, h] = t.toString('latin1', 0, n).split(' ').map(Number);
  return { w, h, data: t.subarray(n + 1) };
}

async function main() {
  const A = process.argv.slice(2), dir = path.resolve(A[0] || ''), i = A.indexOf('--only'), only = i > 0 ? A[i + 1].split(',') : null, raw = path.join(dir, 'raw');
  if (!A[0] || A[0].startsWith('--')) { console.log('node earth-fetch.mjs <folder> [--only <name,..>]'); process.exit(2); }
  fs.mkdirSync(raw, { recursive: true });
  const get = async (url, name) => { const f = path.join(raw, name); if (!fs.existsSync(f)) { await curl(url, f + '.part'); fs.renameSync(f + '.part', f); } return f; };
  for (const [name, p] of Object.entries(PICTURES)) {
    const to = path.join(dir, name + '.ppm'); if (fs.existsSync(to) || only && !only.includes(name)) continue;
    const [x0, y0, x1, y1] = p.box, [cx, cy] = p.cut, pw = Math.ceil((p.w || (x1 - x0) / p.per) / cx), ph = Math.ceil((p.h || (y1 - y0) / p.per) / cy), W = pw * cx, H = ph * cy, out = Buffer.alloc(3 * W * H), L = [];
    for (let j = 0; j < cy; j++) for (let k = 0; k < cx; k++) L.push([k, j]);
    await each(L, 2, async ([k, j]) => {
      const dx = (x1 - x0) / cx, dy = (y1 - y0) / cy, box = [x0 + k * dx, y1 - (j + 1) * dy, x0 + (k + 1) * dx, y1 - j * dy].map(v => +v.toFixed(7)).join(',');
      const q = open(await get(`${p.url}&WIDTH=${pw}&HEIGHT=${ph}&BBOX=${box}`, `${name}-${k}-${j}`)); if (q.w !== pw || q.h !== ph) throw new Error(`${name}: ${q.w} x ${q.h}`);
      for (let y = 0; y < ph; y++) q.data.copy(out, 3 * ((j * ph + y) * W + k * pw), 3 * y * pw, 3 * (y + 1) * pw);
    });
    fs.writeFileSync(to, Buffer.concat([Buffer.from(`P6 ${W} ${H} 255 ${p.box.join(' ')}\n`), out])); console.log(name, W, H);
  }
  for (const { name, z, x: [x0, x1], y: [y0, y1] } of AIR) {
    const to = path.join(dir, name + '.ppm'); if (fs.existsSync(to) || only && !only.includes(name)) continue;
    const n = 2 ** z, W = 256 * (x1 - x0 + 1), H = 256 * (y1 - y0 + 1), out = Buffer.alloc(3 * W * H), lat = y => Math.atan(Math.sinh(Math.PI * (1 - 2 * y / n))) * 180 / Math.PI, lon = x => x / n * 360 - 180; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const q = open(await get(air(z, x, y), `${name}-${x}-${y}`)); for (let j = 0; j < 256; j++) q.data.copy(out, 3 * (((y - y0) * 256 + j) * W + (x - x0) * 256), 768 * j, 768 * (j + 1)); }
    fs.writeFileSync(to, Buffer.concat([Buffer.from(`P6 ${W} ${H} 255 ${[lon(x0), lat(y1 + 1), lon(x1 + 1), lat(y0)].join(' ')}\n`), out])); console.log(name, W, H);
  }
  for (const [name, p] of Object.entries(HEIGHTS)) {
    const to = path.join(dir, name + '.dem'); if (fs.existsSync(to) || only && !only.includes(name)) continue;
    const n = 2 ** p.z, X = lo => (lo + 180) / 360 * n, Y = la => (1 - Math.asinh(Math.tan(la * Math.PI / 180)) / Math.PI) / 2 * n;
    let r = [0, 0, n - 1, n - 1]; if (p.km) { const b = win(p.km); r = [X(b[0]), Y(b[3]), X(b[2]), Y(b[1])].map(Math.floor); }
    const w = (r[2] - r[0] + 1) * 256, h = (r[3] - r[1] + 1) * 256, out = new Int16Array(w * h), L = []; for (let y = r[1]; y <= r[3]; y++) for (let x = r[0]; x <= r[2]; x++) L.push([x, y]);
    // (tenths of a metre near Vienna, where the plain is flat: k)
    const k = p.z >= 9 ? 10 : 1;
    await each(L, 4, async ([x, y]) => { const q = png(fs.readFileSync(await get(`${TERR}/${p.z}/${x}/${y}.png`, `t-${p.z}-${x}-${y}`))), d = q.data; for (let j = 0; j < 256; j++) for (let i = 0; i < 256; i++) { const o = 3 * (j * 256 + i); out[((y - r[1]) * 256 + j) * w + (x - r[0]) * 256 + i] = Math.max(-32767, Math.min(32767, Math.round(k * (d[o] * 256 + d[o + 1] + d[o + 2] / 256 - 32768)))); } });
    fs.writeFileSync(to, Buffer.concat([Buffer.from(JSON.stringify({ z: p.z, x0: r[0], y0: r[1], w, h, k }) + '\n'), Buffer.from(out.buffer)])); console.log(name, w, h, L.length, 'tiles');
  }
}
if (process.argv[1] && import.meta.url.endsWith(path.basename(process.argv[1]))) main().catch(e => { console.error(e.message); process.exit(1); });
