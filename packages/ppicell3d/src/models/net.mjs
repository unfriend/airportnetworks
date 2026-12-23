// What the sculptor needs of the interactome (the story Back into the cell's data, packages/ppicell/src/sets): each location's place,
// side and layer, each protein's community and every link, as plain arrays for place.py. usage: node net.mjs <out.json>
import fs from 'fs';
import { createRequire } from 'module';
const q = createRequire(import.meta.url), P = q('../../../ppicell/src/sets/pdata.js'), S = q('../../../ppicell/src/sets/psides.js');
const kind = new Uint8Array(P.E); for (let i = 0; i < P.E; i++) kind[i] = P.contact(i) ? 1 : 0;
const v = new Int8Array(P.E); for (let i = 0; i < P.E; i++) v[i] = S.judge(i, false, true);   // (the story's reading: sides carried, the unknown ones inside)
const mask = new Uint16Array(P.L); for (let l = 0; l < P.L; l++) mask[l] = S.locMask(l, false, true);
fs.writeFileSync(process.argv[2], JSON.stringify({ N: P.N, L: P.L, v: Array.from(v), mask: Array.from(mask), gates: S.GATES, a: Array.from(P.la), b: Array.from(P.lb), contact: Array.from(kind), pl: Array.from(P.pl), prot: Array.from(P.lProt), place: Array.from(P.lPlace), com: Array.from(P.com).slice(0, P.L), cls: Array.from(S.cls), lay: Array.from(S.lay).map(String) }));
console.log('written', P.N, P.E, P.L);
