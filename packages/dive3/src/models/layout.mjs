// Writes src/sets/places-data.js, the layouts behind PL (sets/places.js): the window's rim, the lobules, the river and the
// town's lines, the thread. Everything seeded; run again only when a number of the plan changes:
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

// ---- the window's rim (03-body.md, 3.7), mm from the focus's axis -------------------------------------------------------
const BEAR = [315, 0, 45, 90, 135], TABLE = { skin: [56, 60, 64, 67, 70], fat: [49, 52, 55, 58, 61], muscle: [41, 43, 46, 48, 49], lining: [34, 35, 38, 37, 36] };
export function rims() {
  const B = PL.body, F = B.Fo, z = (r, b) => { const a = (b - B_HEAD) * PI / 180; return (B.skin(F[0] + r / 1000 * sin(a), F[1] + r / 1000 * cos(a)) - F[2]) * 1000; };   // the skin over the focus, mm
  const low = (b, deep) => { for (let r = 30; r < 90; r += 0.01) { const h = z(r, b); if (!(h - deep > B.low(r))) return r; } return 90; };   // where the low side's cut comes out of a layer deep under the skin
  const LOWS = [165, 180, 195, 210, 225, 240, 255, 270], out = { step: 5 };
  // skin and fat end where the cut meets them; the muscle would end inside the lining's 38 on this thin flank (at 36): it
  // keeps a band of 4 mm there, so the fat above it is drawn about 5 mm thinner than over the focus
  const more = { skin: LOWS.map(b => [b, low(b, 0)]), fat: LOWS.map(b => [b, low(b, 2)]), muscle: LOWS.slice(1).map(b => [b, 42]), lining: [180, 225, 270].map(b => [b, 38]) };
  for (const k in TABLE) {
    const f = periodic(BEAR.map((b, i) => [b, TABLE[k][i]]).concat(more[k])); out[k] = [];
    for (let b = 0; b < 360; b += 5) out[k].push(round(f(b) * 100));
  }
  return out;
}
const B_HEAD = 315;
// the smooth closed curve (a cubic spline of period 360) through points [bearing, value]
function periodic(P) {
  P = P.slice().sort((a, b) => a[0] - b[0]); const n = P.length, x = i => P[(i % n + n) % n][0] + 360 * Math.floor(i / n), y = i => P[(i % n + n) % n][1], h = i => x(i + 1) - x(i);
  const M = [...Array(n)].map((_, i) => { const r = Array(n + 1).fill(0); r[(i + n - 1) % n] += h(i - 1); r[i] += 2 * (h(i - 1) + h(i)); r[(i + 1) % n] += h(i); r[n] = 6 * ((y(i + 1) - y(i)) / h(i) - (y(i) - y(i - 1)) / h(i - 1)); return r; });
  for (let c = 0; c < n; c++) { let p = c; for (let r = c; r < n; r++) if (abs(M[r][c]) > abs(M[p][c])) p = r; [M[c], M[p]] = [M[p], M[c]]; for (let r = 0; r < n; r++) if (r !== c) { const f = M[r][c] / M[c][c]; for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k]; } }
  const m = i => M[(i % n + n) % n][n] / M[(i % n + n) % n][(i % n + n) % n];
  return b => { let i = 0; while (i < n && x(i + 1) <= b) i++; if (b < x(0)) i = -1; const H = h(i), a = (x(i + 1) - b) / H, c = 1 - a; return a * y(i) + c * y(i + 1) + ((a ** 3 - a) * m(i) + (c ** 3 - c) * m(i + 1)) * H * H / 6; };
}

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
  return `// Written by src/models/layout.mjs: never edited by hand. rim: the window's rims by bearing, a hundredth of a mm. lob: lobules, in
// tenths of a micrometre from the focus's axis [x, z] (lines, links, cells: hundredths). world: metres [east, north] of the
// spot, after Vienna (Natural Earth, public domain; the rest from memory, unchecked). thread: thousandths of a nm, second differences; from PDB 1KX5.
const PL_DATA = {
${Object.keys(D).map(k => `${k}: ${typeof D[k] === 'object' && k !== 'rim' ? '{\n' + Object.keys(D[k]).map(q => `  ${q}: ${wrap(JSON.stringify(D[k][q]))}`).join(',\n') + '\n}' : wrap(JSON.stringify(D[k]))}`).join(',\n')},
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
  const D = { rim: rims(), lob: lobules(), world: world(), thread: dna(Q) }, out = text(D);
  if (process.argv.includes('--check')) { const same = fs.existsSync(OUT) && fs.readFileSync(OUT, 'utf8') === out; console.log(same ? 'places-data.js: as layout.mjs writes it' : 'places-data.js DIFFERS from what layout.mjs writes: run it again'); process.exitCode = same ? 0 : 1; } else {
    fs.writeFileSync(OUT, out); console.log('wrote', OUT, (out.length / 1000).toFixed(0), 'kB:', Object.keys(D).map(k => `${k} ${(JSON.stringify(D[k]).length / 1000).toFixed(0)}`).join(', '), '| seed', D.lob.seed, '| lobules', D.lob.plans.length, 'cells', D.lob.cells.length / 3);
  }
}
