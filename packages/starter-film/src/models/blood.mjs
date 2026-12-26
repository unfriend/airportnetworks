// Makes data/blood.bin, the story's models: a red blood cell from a formula, haemoglobin from its measured atoms, and where the others stand round it (how to make one: tools/forms/README.md).
// usage: node packages/starter-film/src/models/blood.mjs        (some ten seconds; the first run fetches one file from the Protein Data Bank)
// The cell: Evans and Fung, Microvasc Res 1972, its thickness at each distance from its middle; micrometres. Haemoglobin: human, its four seats filled, Protein Data Bank 2DN1 (Park et al.,
// J Mol Biol 2006); Angstrom, seen along its axis. The others: placed by chance, as close as in a red cell: each has 333 cubic nanometres (sets/data.js, room); nanometres.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { F, story, fetched, readCIF, molecule, finish } from '../../../../tools/forms/models.mjs';
const { write } = story(import.meta.url);

// CHANGE: your shape from a formula
const R = 3.91, half = s => Math.sqrt(1 - s * s) * (.81 + 7.83 * s * s - 4.39 * s ** 4) / 2;
function cell() {
  const rows = 72, m = F.lathe(Array.from({ length: rows }, (_, i) => { const a = Math.PI * i / (rows - 1), s = Math.min(1, Math.sin(a)); return [R * s, (a < Math.PI / 2 ? -1 : 1) * half(s)]; }), 96), n = F.noise3(4);
  F.paint(m, p => ({ col: F.mul([1, 1, 1], .88 + .12 * n(p[0] * .8, p[1] * .8, p[2] * .8)), rough: .38 }));   // (white: its colour is the set's, by how full the seats are)
  return [14000, 3000, 700].map(tris => finish(m, { tris, reach: 3, thick: 1.2 }));   // (finest first: near, further off, far)
}
// CHANGE: your protein: its file, the turn it is seen from, which atoms are what
const a = readCIF(fetched('https://files.rcsb.org/download/2DN1-assembly1.cif')), mid = ['x', 'y', 'z'].map(k => a[k].reduce((s, v) => s + v, 0) / a.n);
for (let i = 0; i < a.n; i++) { const [x, y, z] = [a.x[i] - mid[0], a.y[i] - mid[1], a.z[i] - mid[2]]; a.x[i] = (x - y) * Math.SQRT1_2; a.y[i] = z; a.z[i] = -(x + y) * Math.SQRT1_2; }
const only = f => { const l = [...Array(a.n).keys()].filter(f), o = { n: l.length }; for (const k of ['x', 'y', 'z', 'el', 'name', 'res', 'chain']) o[k] = l.map(i => a[k][i]); return o; };
const chains = [...new Set(a.chain)], place = (o, i) => [o.x[i], o.y[i], o.z[i]], haems = chains.map(c => only(i => a.chain[i] === c && a.res[i] === 'HEM')), iron = haems.map(h => place(h, h.el.indexOf('FE')));
const seat = chains.map(c => { const o = only(i => a.chain[i] === c && a.res[i] === 'OXY'); return [0, 1].map(i => place(o, i)); });
const chain = only(i => !a.het[i]), tone = [F.lin('#b42c3a'), F.lin('#cc5f58')];
// (blur: how soft; the copies in the crowd softer, or so few triangles look like splinters)
function body(blur, levels) { const m = molecule(chain, { cell: blur * .6, blur }); F.paint(m, (p, n, i) => ({ col: tone[chains.indexOf(chain.chain[m.near[i]]) % 2], rough: .55 })); return levels.map(tris => finish(m, { tris, reach: 14, thick: 12 })); }
const haem = haems.map(h => { const m = molecule(h, { cell: .45, blur: .7, col: () => [1, 1, 1] }); m.rough.fill(.4); return finish(m, { tris: 1400, reach: 5, thick: 3 }); });
// the crowd, the nearest first: none closer to another than its own width, 5.5 nm, and none above roof, where the cell's skin is
function crowd(n, room, roof) {
  const deep = 34, far = Math.sqrt(n * room / Math.PI / (roof + deep)), P = [[0, 0, 0]], G = new Map(), W = 5.5, key = (x, y, z) => `${Math.floor(x / W)},${Math.floor(y / W)},${Math.floor(z / W)}`, r = F.rng(7); G.set(key(0, 0, 0), [P[0]]);
  while (P.length < n) {
    const p = [(2 * r() - 1) * far, roof - (roof + deep) * r(), (2 * r() - 1) * far]; if (Math.hypot(p[0], p[2]) > far) continue; let ok = true;
    for (let i = -1; i < 2 && ok; i++) for (let j = -1; j < 2 && ok; j++) for (let k = -1; k < 2 && ok; k++) for (const q of G.get(key(p[0] + i * W, p[1] + j * W, p[2] + k * W)) || []) if (Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) < W) { ok = false; break; }
    if (ok) { P.push(p); const k = key(...p); if (G.has(k)) G.get(k).push(p); else G.set(k, [p]); }
  }
  return Int16Array.from(P.slice(1).sort((p, q) => Math.hypot(...p) - Math.hypot(...q)).flat(), v => Math.round(100 * v));
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) write('blood', { meshes: { cell: cell(), body: body(1.5, [14000]), copy: body(2.4, [1000, 240]), haem }, arrays: { crowd: crowd(14000, 333, 26) }, meta: { across: 2 * R, room: 333, iron, seat } });
