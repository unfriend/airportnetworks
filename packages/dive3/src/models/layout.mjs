// Writes src/sets/places-data.js, the layouts behind PL (sets/places.js): the lobules, the river and the town's
// lines, the thread. Everything seeded; run again only when a number of the plan changes:
//   node packages/dive3/src/models/layout.mjs              write (about 5 s)
//   node packages/dive3/src/models/layout.mjs --check      does the file still say the same?
//   node packages/dive3/src/models/layout.mjs --pdb <1KX5.pdb>   write kx5.mjs (the crystal's middles) again, then the data
// Helpers beside it: lobules.mjs (also for tissue.mjs), town.mjs, thread.mjs, dive.mjs (dive's own sets in node), kx5.mjs;
// nuc.py and place.py are the plan's scripts, for checking the thread by another hand.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import * as L from './lobules.mjs';
import { town } from './town.mjs';
import { dive } from './dive.mjs';
import { middles, thread } from './thread.mjs';
import { PL } from '../sets/places.js';
const HERE = path.dirname(fileURLToPath(import.meta.url)), OUT = path.join(HERE, '../sets/places-data.js'), KX5 = path.join(HERE, 'kx5.mjs');
const arg = k => { const i = process.argv.indexOf(k); return i < 0 ? null : process.argv[i + 1] || true; };
const { round, hypot, abs, sin, cos, sqrt, PI } = Math, flat = a => [].concat(...a);

// ---- the lobules (03-body.md, 3.11) -------------------------------------------------------------------------------------
const REACH = 13000;
export function lobules() {
  let seed = 0, pl;
  for (seed = 1; seed <= 6; seed++) { pl = L.plan(seed, REACH); const o = L.ownCorners(pl); if (o.sides === 6 && o.off <= 37) break; }
  if (seed > 6) throw new Error('no seed of 1 to 6 gives our lobule six sides');
  const f = L.FOCUS_X, r1 = v => round(v * 10) / 10, near = p => [r1(p[0] - f) + f, r1(p[1])];   // a tenth of a micrometre, about the focus
  pl.seeds = pl.seeds.map((p, i) => (i ? near(p) : [0, 0])); pl.corners.forEach(c => { c.at = near(c.at); });
  L.vessels(pl, seed); pl.corners.forEach(c => { c.scale = round(c.scale * 100) / 100; });
  const veins = L.veins(pl, seed, REACH), n = L.net(pl, 0), t = p => [round((p[0] - f) * 10), round(p[1] * 10)], h = p => [round((p[0] - f) * 100), round(p[1] * 100)];
  return {
    seed, seeds: flat(pl.seeds.map((p, i) => (i ? t(p) : [-3428.8, 0]))), corners: flat(pl.corners.map(c => t(c.at))), plans: pl.polys,
    vessels: flat(pl.corners.map(c => [['bare', 'plain', 'large'].indexOf(c.kind), round(c.scale * 100), c.two, round(c.turn * 100), c.near ? 1 : 0])),
    veins: veins.map(v => ({ d: round(v.d * 10), path: flat(v.path.map(p => [...t(p), round(p[2] * 10)])) })),
    lines: n.lines.map(l => ({ o: l.order, i: l.into, p: flat(l.pts.map(p => [...h(p), round(p[2] * 100)])) })),
    links: flat(n.links.map(l => [...h(l.a), ...h(l.b), round(l.flow[0] * 100), round(l.flow[1] * 100), round(l.half * 100)])),
    cells: flat(n.cells.map(c => [...h(c), c[2]])),
  };
}

// ---- the world and the thread -----------------------------------------------------------------------------------------------
const metre = (P, k = 1) => flat(P.map(p => p.map(v => round(v * k) / k)));
export function world() {
  const T = town(dive());
  return {
    danube: metre(T.danube), ring: metre(T.ring, 10), quay: metre(T.quay, 10), canal: metre(T.canal), avenue: metre(T.avenue, 10),
    town: { newDanube: metre(T.newDanube), island: metre(T.island), oldDanube: metre(T.alte), oldTown: metre(T.loop), prater: metre(T.prater), edge: metre(T.edge), woods: metre(T.woods), lobau: metre(T.lobau),
      radials: T.radials.map(p => metre(p)), paths: T.paths.map(p => metre(p)), meadows: metre(T.meadows), parks: metre(T.parks, 100), fair: T.fair.map(v => round(v)) },
  };
}
export function dna(Q) {
  const t = thread(Q), I = t.pts.map(p => p.map(v => round(v * 1000))), z = [0, 0, 0], p = [], k4 = (a, k = 1e4) => a.map(v => round(v * k) / k);
  I.forEach((q, i) => { const a = I[i - 1] || z, b = I[i - 2] || z; q.forEach((v, c) => p.push(v - 2 * a[c] + (i > 1 ? b[c] : 0))); });
  return {
    s0: t.s0, p, spools: t.spools.map((s, i) => ({ at: k4(s.at), q: k4(s.q, 1e7), s0: s.s0, s1: s.s1, back: i === 1 })), crystal: { pdb: '1KX5', centre: k4(t.axis.centre), axis: k4(t.axis.v, 1e7), radius: k4([t.axis.r])[0], letters: 147 },
    reader: { at: t.reader.at, from: 197, letters: t.reader.letters, minBend: 17, s: t.reader.s, middle: t.reader.middle, dir: k4(t.reader.dir, 1e6) },
  };
}

// ---- the file -------------------------------------------------------------------------------------------------------------------
const wrap = s => s.replace(/(.{1,236}),/g, '$1,\n').replace(/\n$/, '');   // lines a person can still scroll
export function text(D) {
  return `// Written by src/models/layout.mjs: never edited by hand. lob: lobules, in
// tenths of a micrometre from the focus's axis [x, z] (lines, links, cells: hundredths). world: metres [east, north] of the
// spot, after Vienna (Natural Earth, public domain; the rest from memory, unchecked). thread: thousandths of a nm, second differences; from PDB 1KX5.
const PL_DATA = {
${Object.keys(D).map(k => `${k}: ${typeof D[k] === 'object' ? '{\n' + Object.keys(D[k]).map(q => `  ${q}: ${wrap(JSON.stringify(D[k][q]))}`).join(',\n') + '\n}' : wrap(JSON.stringify(D[k]))}`).join(',\n')},
};

if (typeof module !== 'undefined') module.exports = { PL_DATA };
`;
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const pdb = arg('--pdb');
  if (typeof pdb === 'string') {
    const Q = middles(fs.readFileSync(pdb, 'utf8'));
    fs.writeFileSync(KX5, `// The 147 base-pair middles of the nucleosome core PDB 1KX5 (Davey and others 2002; the archive's files are CC0): half way\n// between the two C1' atoms, chain I's first letter first, angstroms in the file's own frame. Written by layout.mjs --pdb.\nexport const KX5 = [\n${Q.map(p => '[' + p.map(v => +v.toFixed(3)).join(', ') + '],').reduce((s, x, i) => s + (i % 5 ? ' ' : i ? '\n  ' : '  ') + x, '')}\n];\n`);
    console.log('wrote', KX5);
  }
  const { KX5: Q } = await import('./kx5.mjs');
  const D = { lob: lobules(), world: world(), thread: dna(Q) }, out = text(D);
  if (process.argv.includes('--check')) { const same = fs.existsSync(OUT) && fs.readFileSync(OUT, 'utf8') === out; console.log(same ? 'places-data.js: as layout.mjs writes it' : 'places-data.js DIFFERS from what layout.mjs writes: run it again'); process.exitCode = same ? 0 : 1; } else {
    fs.writeFileSync(OUT, out); console.log('wrote', OUT, (out.length / 1000).toFixed(0), 'kB:', Object.keys(D).map(k => `${k} ${(JSON.stringify(D[k]).length / 1000).toFixed(0)}`).join(', '), '| seed', D.lob.seed, '| lobules', D.lob.plans.length, 'cells', D.lob.cells.length / 3);
  }
}
