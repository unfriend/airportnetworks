// A first model script, to copy into packages/<key>/src/models/ as it is (tools/forms/README.md, "A first model"): a shape from a formula and a
// protein from its measured atoms, both in data/first.bin, which sets/first.js draws. first.py beside it makes the same file in Python.
// usage: node packages/<key>/src/models/first.mjs       (some seconds; the first run fetches one small file from the Protein Data Bank)
// The cell: a human red blood cell, by the formula of Evans and Fung (Microvasc Res 1972) for its thickness at each distance from its middle; micrometres.
// The protein: crambin, a small seed protein, Protein Data Bank 1CRN (Teeter 1984); Angstrom. Its two tones say what is measured: sulphur, and the rest.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { F, story, fetched, readCIF, molecule, finish } from '../../../../tools/forms/models.mjs';
const { write } = story(import.meta.url);

// half the cell's thickness at r from its middle (Evans and Fung's three numbers), and its outline from the under side round to the upper
const R = 3.91, half = s => Math.sqrt(1 - s * s) * (.81 + 7.83 * s * s - 4.39 * s ** 4) / 2;
export function cell() {
  const rows = 72, prof = Array.from({ length: rows }, (_, i) => { const a = Math.PI * i / (rows - 1), s = Math.min(1, Math.sin(a)); return [R * s, (a < Math.PI / 2 ? -1 : 1) * half(s)]; });
  const m = F.lathe(prof, 96), red = F.lin('#a8242c'), n = F.noise3(4);
  F.paint(m, p => ({ col: F.mul(red, 1 + .12 * n(p[0] * .8, p[1] * .8, p[2] * .8)), rough: .38 }));
  return [14000, 3000, 700].map(tris => finish(m, { tris, reach: 3, thick: 1.2 }));      // (finest first; near, further off, far)
}
// atoms: what readCIF or readPDB gives
export function protein(atoms) {
  const gold = F.lin('#e2b13c'), blue = F.lin('#6d93b8'), m = molecule(atoms, { cell: .7, blur: 1, col: i => (atoms.el[i] === 'S' ? gold : blue) }); m.rough.fill(.5);
  return [9000, 2000, 500].map(tris => finish(m, { tris, reach: 9, thick: 4 }));
}
export const make = atoms => ({ meshes: { cell: cell(), protein: protein(atoms) }, meta: { cell: { across: 2 * R, unit: 'micrometres' }, protein: { atoms: atoms.n, unit: 'Angstrom', from: 'PDB 1CRN' } } });

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) write('first', make(readCIF(fetched('https://files.rcsb.org/download/1CRN.cif'))));
