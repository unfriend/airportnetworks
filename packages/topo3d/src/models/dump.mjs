// The authors' numbers (packages/topo/src/sets/data.js, decoded by its tdata.js) as one JSON file for the models here.
// usage: node packages/topo3d/src/models/dump.mjs <out.json>
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const S = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..', 'topo', 'src', 'sets'), read = f => fs.readFileSync(path.join(S, f), 'utf8');
const { D, T } = new Function(read('data.js') + '\n' + read('tdata.js') + '\nreturn { D: TOPO_DATA, T: TDATA };')(); await T.ready;
const flat = v => (ArrayBuffer.isView(v) ? Array.from(v) : v), pick = o => Object.fromEntries(Object.entries(o).filter(([, v]) => typeof v !== 'function').map(([k, v]) => [k, v && typeof v === 'object' && !Array.isArray(v) && !ArrayBuffer.isView(v) ? pick(v) : flat(v)]));
fs.writeFileSync(process.argv[2], JSON.stringify({ patch: pick(T.patch), tile: Object.assign(pick(T.tile), { patch: D.tile.patch }), slide: Object.assign(pick(T.slide), { e: D.slide.e, side: D.slide.side }), ebars: D.slide.eBars, P: D.patch, loops: D.h1.curves.map(flat), labels: D.labels }));
