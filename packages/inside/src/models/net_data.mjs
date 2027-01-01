// Writes src/sets/netdata.js: the numbers of the small networks (body, cells, machines, touch points), gathered from the stories and files they belong to. Nothing in it is typed twice: counts are counted.
//   node packages/inside/src/models/net_data.mjs [--check]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { small } from './net_small.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), pk = path.join(here, '..', '..', '..'), read = (f, name) => new Function(fs.readFileSync(path.join(pk, f), 'utf8') + ';return ' + name)(), json = f => JSON.parse(fs.readFileSync(path.join(here, f), 'utf8'));
// ---- the body: Geist and others, Med 6, 100881 (2025), CC BY 4.0, Fig 2A; where a node sits and how the links run: net_ways.mjs
const PET = read('pet/src/sets/data.js', 'PET_DATA'), full = PET.nets.find(n => n.id === 'full'), way = json('net_body.json'), bows = json('net_ways.json'), name = Object.fromEntries(PET.organs.map(o => [o.id, o.name]));
const body = { scans: PET.cohort.scans, people: PET.cohort.subjects, healthy: PET.cohort.healthy, cancer: PET.cohort.cancer, male: +PET.cohort.table1.rows.find(r => r[0] === 'Male (%)')[1], p: PET.protocol.p, organs: way.organs, names: way.organs.map(o => (o === 'muscle' ? 'Buttock muscle' : name[o])), links: full.edges.map(e => [way.organs.indexOf(e[0]), way.organs.indexOf(e[1]), e[2]]), w: bows.w, m: bows.m };   // (muscle: the study measured the gluteus maximus)
// ---- the liver's cells: the patch of topo's
// (the lines that are there once a circle round every cell has grown to 13 thousandths of a millimetre: neighbours whose circles meet, up to twice that apart)
const near = (E, most) => { const o = []; for (let i = 0; i < E.length; i += 3) if (E[i + 2] <= most) o.push(E[i], E[i + 1], E[i + 2]); return o; };
const TOPO = read('topo/src/sets/data.js', 'TOPO_DATA'), p = TOPO.patch, cells = { side: p.side, tile: TOPO.tile.side, patch: TOPO.tile.patch, reach: 13, pts: p.pts, links: near(p.edges, 13) };
// ---- the six machines: net_small.mjs
const S = small(), U = json('net_unit.json'), limb = (({ nodes, links }) => ({ nodes, links }))(json('net_limb.json')), unit = { here: U.here, mid: U.mid, root: U.root, at: U.at, tips: U.tips, tree: U.tree, flank: U.flank, plates: U.plates, near: (({ ends, ways, mid, hold }) => ({ ends, ways, mid, hold }))(json('net_ends.json')) };
const out = `// Written by node packages/inside/src/models/net_data.mjs (change it there): the numbers of the small networks. body: Geist and others, Med 6, 100881 (2025), CC BY 4.0; cells: HistoPLUS, CC BY 4.0, through packages/topo; small: links Menche and others, Science 2015, or by the source written beside each (UniProt, CC BY 4.0; Complex Portal, CC0; PubMed numbers), places src/models/net_small.json; limb: src/models/net_limb.json (reviews in PubMed); unit: src/models/net_unit.py, its ends seen from near src/models/net_ends.py.\nconst NETDATA = ${JSON.stringify({ body, cells, small: S, limb, unit })};\nif (typeof module !== 'undefined') module.exports = { NETDATA };\n`;
const file = path.join(here, '..', 'sets', 'netdata.js');
if (process.argv.includes('--check')) { const same = fs.existsSync(file) && fs.readFileSync(file, 'utf8') === out; console.log(same ? 'netdata.js is up to date' : 'netdata.js is out of date: node packages/inside/src/models/net_data.mjs'); process.exit(same ? 0 : 1); }
fs.writeFileSync(file, out); console.log(`netdata.js ${(out.length / 1024).toFixed(1)} KB: body ${body.organs.length} organs, ${body.links.length} links (${body.links.filter(l => l[2] < 0).length} opposite); cells ${cells.pts.length / 2}, ${cells.links.length / 3} links; ${Object.keys(S).map(k => `${k} ${S[k].nodes.length}/${S[k].links.length}`).join(', ')}`);
