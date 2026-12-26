// The page's data (sets/page.js; its young picture is the bench's slice too): the two painted sections of ovary, a younger and an older one, nobody's
// slide, and the solid things they are cuts through. All of it comes from one layout (models/page/page-layout.py), so picture, solids, rings,
// squares, paint and threads fit each other. To make it again (python: node <the repository>/tools/forms/python.mjs, tools/forms/README.md, "Setup"):
//   cd packages/ovary3d/src/models/page; export OVARY3D_PAGE=<work>; python page-layout.py; python page-paint.py young --s 2 --out <work>; the same with
//   old (3 minutes each); python page-cut.py; node packages/ovary3d/src/models/page.mjs        (<work>: any folder outside the tree)
// Pictures, one channel each: h, e: how much light each of the two dyes lets through; map: R how near an edge (128 on it, more inside), G the kind of the
// nearest thing (25 + 50 k), B when the paint gets there. Units: 3 wide, 2.03 high, x right, y up, z to you; the cut is z = 0, the tissue 2 T thick.
// Kinds: 0 vessel, 1 macrophage, 2 corpus albicans, 3 follicle, 4 cyst. The solids are kept as what they are drawn from: sets/page.js builds them.
import fs from 'node:fs';
import path from 'node:path';
import { story } from '../../../../tools/forms/models.mjs';
const { write } = story(import.meta.url, { magic: 'OVA1' });
const WORK = process.env.OVARY3D_PAGE; if (!WORK) { console.error('OVARY3D_PAGE: the folder the painter wrote into (see above)'); process.exit(1); }
const LAY = JSON.parse(fs.readFileSync(path.join(WORK, 'page-layout.json'))), CUT = JSON.parse(fs.readFileSync(path.join(WORK, 'page-cut.json')));
const KW = LAY.waves;
const meshes = {}, arrays = {}, images = {}, meta = { W: CUT.W, H: CUT.H, T: LAY.T, waves: KW, edge: null }, i4 = v => Math.round(1e4 * v), STAGE = { resting: 0, primary: 1, secondary: 2, antral: 3, atretic: 4 };
for (const w of ['young', 'old']) {
  const C = CUT[w], s = w[0], L = LAY[w], eggs = [], rd = [], lb = [], tb = [], tp = []; if (!C) { console.log('no ' + w + ' page yet'); continue; }
  for (const k of ['h', 'e', 'map']) images[s + k] = fs.readFileSync(path.join(WORK, 'cut', `${w}-${k}.webp`));
  meta[s] = { mean: C.mean }; meta.edge = C.edgeAt; arrays[s + 'edge'] = Uint8Array.from(C.edge); arrays[s + 'rim'] = Int16Array.from(L.rim.filter((_, i) => !(i % 3)).flat().map(i4));
  for (const t of L.things) {
    const n = C.nodes.find(n => n[0] === t.id); if (!n) continue; const R = n[4], kd = CUT.kinds.indexOf(t.kind);
    if (t.shape === 'round' && t.egg && t.r[0] > .08 && Math.abs(t.egg[2]) < .5 * t.egg[3]) eggs.push([rd.length / 18, ...t.egg.map(v => +v.toFixed(4))]);   // (the eggs the cut goes through: whose, where, how large)
    if (t.shape === 'round') rd.push(kd, t.stage ? STAGE[t.stage] : 0, ...t.c, ...t.r, t.turn, t.wob, t.freq, ...t.ph, t.kind === 'cyst' ? 1 - .012 / R : t.stage === 'antral' ? 1 - (t.theca + t.gran) / R : t.egg ? Math.min(.86, t.egg[3] / R) : 0);   // 18 numbers each; the last: how far out its hollow, or its egg, goes
    else if (t.shape === 'lobed') { lb.push(n[2], n[3], t.r[2], t.balls.length); for (const b of t.balls) lb.push(...b); }   // a scar: its middle, its half height, and the lobes it is made of (x, y, z, how large)
    else { tb.push(t.sort === 'artery' ? 1 : 0, t.wob, t.freq, ...t.ph, t.wall, t.twigs.length); for (const P of [t.pts, ...t.twigs]) for (const p of P) tp.push(...p.map(i4)); }   // a vessel: 41 places, then its twigs, 10 each
  }
  Object.assign(arrays, { [s + 'rd']: Float32Array.from(rd), [s + 'lb']: Float32Array.from(lb), [s + 'tb']: Float32Array.from(tb), [s + 'tp']: Int16Array.from(tp) });
  meta[s].eggs = eggs;
  // rings: x, y of every point; per ring: first point, points, kind, order
  const P = [], I = []; for (const r of C.rings) { I.push(P.length / 2, r.pts.length / 2, r.kind, r.order); P.push(...r.pts.map(i4)); } arrays[s + 'ringp'] = Int16Array.from(P); arrays[s + 'ring'] = Uint16Array.from(I);
  arrays[s + 'tile'] = Uint8Array.from(C.tiles.flatMap(t => [t[0], t[1], Math.round(t[2] * 255), t[3]]));
  arrays[s + 'node'] = Float32Array.from(C.nodes.flatMap(n => [n[2], n[3], n[4], n[1]])); arrays[s + 'edges'] = Uint16Array.from(C.edges.flat());
}
write('page', { meshes, arrays, images, meta });
