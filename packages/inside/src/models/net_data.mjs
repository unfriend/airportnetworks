// Writes src/sets/netdata.js: the numbers of the small networks (body, cells, machines, touch points), gathered from the stories and files they belong to. Nothing in it is typed twice: counts are counted.
//   node packages/inside/src/models/net_data.mjs [--check]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), pk = path.join(here, '..', '..', '..'), read = (f, name) => new Function(fs.readFileSync(path.join(pk, f), 'utf8') + ';return ' + name)(), json = f => JSON.parse(fs.readFileSync(path.join(here, f), 'utf8'));
// ---- the body: Geist and others, Med 6, 100881 (2025), CC BY 4.0, Fig 2A; how the cords lie: net_body.py
const PET = read('pet/src/sets/data.js', 'PET_DATA'), full = PET.nets.find(n => n.id === 'full'), way = json('net_body.json'), name = Object.fromEntries(PET.organs.map(o => [o.id, o.name]));
const body = { scans: PET.cohort.scans, cancer: PET.cohort.cancer, organs: way.organs, names: way.organs.map(o => name[o]), links: full.edges.map(e => [way.organs.indexOf(e[0]), way.organs.indexOf(e[1]), e[2]]), w: way.w, m: way.m };
// ---- the liver's cells: the patch of topo's
const TOPO = read('topo/src/sets/data.js', 'TOPO_DATA'), p = TOPO.patch, cells = { side: p.side, tile: TOPO.tile.side, patch: TOPO.tile.patch, pts: p.pts, links: p.edges };
const out = `// Written by node packages/inside/src/models/net_data.mjs (change it there): the numbers of the small networks. body: Geist and others, Med 6, 100881 (2025), CC BY 4.0; cells: HistoPLUS, CC BY 4.0, through packages/topo.\nconst NETDATA = ${JSON.stringify({ body, cells })};\nif (typeof module !== 'undefined') module.exports = { NETDATA };\n`;
const file = path.join(here, '..', 'sets', 'netdata.js');
if (process.argv.includes('--check')) { const same = fs.existsSync(file) && fs.readFileSync(file, 'utf8') === out; console.log(same ? 'netdata.js is up to date' : 'netdata.js is out of date: node packages/inside/src/models/net_data.mjs'); process.exit(same ? 0 : 1); }
fs.writeFileSync(file, out); console.log(`netdata.js ${(out.length / 1024).toFixed(1)} KB: body ${body.organs.length} organs, ${body.links.length} links (${body.links.filter(l => l[2] < 0).length} opposite); cells ${cells.pts.length / 2}, ${cells.links.length / 3} links`);
