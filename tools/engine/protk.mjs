// PROTK for the Node tools and a protein story's own test (S2, 9 December 2026): the very text of the part PROTK
// (tools/engine/e1_head.js, tools/engine/parts.mjs) run here, so a test reads a story's proteins as the story does
// (tools/engine/SPEC.md, "Proteins (S2)"); and protMade, which reads the story's structure files and packs its crowd with the
// very text of e2_scene.js's molParse, molCoarse and protPrep (the files read from a folder in place of fetched), so the
// crowd a test counts is the one the story draws.
//   import { PROTK, protMade } from '<the app>/tools/engine/protk.mjs';
//   const P = PROTK.parse(YOURKEY_DATA.proteins);
//   const M = protMade('<the package>/models', { proteins: YOURKEY_DATA.proteins, crowd: YOURKEY_DATA.crowd });
//   // M: { P, coarse, A: { n, kind, pos, quat, ph, count }, side, hole, models: { <key>: { head, res } or { err } } }
import fs from 'fs';
import path from 'path';
import { parts } from './parts.mjs';
export const PROTK = new Function(parts('e1_head').get('PROTK') + '\nreturn PROTK;')();
const E2 = parts('e2_scene');
const make = new Function('PROTK', 'MOLS', 'molReady', 'pkgUrl', ['molParse', 'molCoarse', 'protPrep'].map(n => E2.get(n)).join('\n') + '\nreturn { molParse, molCoarse, protPrep };');
export function protMade(dir, O) {
  const MOLS = { m: {} }, f = make(PROTK, MOLS, () => true, x => x);
  O = Object.assign({}, O, { made: null, urlOf: x => x });
  const P = typeof O.proteins === 'string' ? PROTK.parse(O.proteins) : O.proteins || [];
  for (const p of P) {
    try { const b = fs.readFileSync(path.join(dir, p.key + '.mol')); MOLS.m[p.key] = Object.assign(f.molParse(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)), { pend: false }); }
    catch (e) { MOLS.m[p.key] = { pend: false, err: String(e.message || e) }; }
  }
  f.protPrep(O, Infinity);
  return Object.assign({}, O.made, { models: MOLS.m });
}
