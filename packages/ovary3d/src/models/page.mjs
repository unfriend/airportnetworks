// The page's data (sets/page.js; its young picture is the bench's slice too): the two painted sections of ovary, a younger and an older one, nobody's
// slide, and the solid things they are cuts through. All of it comes from one layout (models/page/page-layout.py), so picture, solids, rings,
// squares, paint and threads fit each other. To make it again (Python 3 with numpy, scipy, numba, scikit-image, shapely, Pillow):
//   cd packages/ovary3d/src/models/page; export OVARY3D_PAGE=<work>; python page-layout.py; python page-paint.py young --s 2 --out <work>; the same with
//   old (3 minutes each); python page-cut.py; node packages/ovary3d/src/models/page.mjs        (<work>: any folder outside the tree)
// Pictures, one channel each: h, e: how much light each of the two dyes lets through; map: R how near an edge (128 on it, more inside), G the kind of the
// nearest thing (25 + 50 k), B when the paint gets there. Units: 3 wide, 2.03 high, x right, y up, z to you; the cut is z = 0, the tissue 2 T thick.
// Kinds: 0 vessel, 1 macrophage, 2 corpus albicans, 3 follicle, 4 cyst. The solids are kept as what they are drawn from: sets/page.js builds them.
import fs from 'node:fs';
import path from 'node:path';
import { write } from './lib.mjs';
const WORK = process.env.OVARY3D_PAGE; if (!WORK) { console.error('OVARY3D_PAGE: the folder the painter wrote into (see above)'); process.exit(1); }
const LAY = JSON.parse(fs.readFileSync(path.join(WORK, 'page-layout.json'))), CUT = JSON.parse(fs.readFileSync(path.join(WORK, 'page-cut.json'))), { sin, cos, exp, log, hypot, PI } = Math;
const KW = LAY.waves, waves = (x, y, z, ph, f) => { let s = 0; for (let i = 0; i < 6; i++) s += sin(f * (1 + .37 * i) * (KW[i][0] * x + KW[i][1] * y + KW[i][2] * z) + ph[i]) / (1 + .45 * i); return s / 2.1; };   // (as page-paint.py has it)
const lobed = t => (x, y, z) => { let s = 0; for (const [a, b, c, r] of t.balls) s += exp(-(hypot(x - a, y - b, z - c) - r) / t.k); return -t.k * log(s + 1e-300) + t.wob * waves(x, y, z, t.ph, t.freq); };
const out = (f, o, u, far) => { let a = 0, b = 0, s = .002; for (;;) { b = a + s; if (f(o[0] + u[0] * b, o[1] + u[1] * b, o[2] + u[2] * b) > 0) break; a = b; s = Math.min(s * 1.25, .012); if (b > far) return far; } for (let i = 0; i < 22; i++) { const m = (a + b) / 2; if (f(o[0] + u[0] * m, o[1] + u[1] * m, o[2] + u[2] * m) > 0) b = m; else a = m; } return (a + b) / 2; };
const meshes = {}, arrays = {}, images = {}, meta = { W: CUT.W, H: CUT.H, T: LAY.T, waves: KW, edge: null }, i4 = v => Math.round(1e4 * v), STAGE = { resting: 0, primary: 1, secondary: 2, antral: 3, atretic: 4 };
for (const w of ['young', 'old']) {
  const C = CUT[w], s = w[0], L = LAY[w], rd = [], lb = [], lr = [], tb = [], tp = []; if (!C) { console.log('no ' + w + ' page yet'); continue; }
  for (const k of ['h', 'e', 'map']) images[s + k] = fs.readFileSync(path.join(WORK, 'cut', `${w}-${k}.webp`));
  meta[s] = { mean: C.mean }; meta.edge = C.edgeAt; arrays[s + 'edge'] = Uint8Array.from(C.edge); arrays[s + 'rim'] = Int16Array.from(L.rim.filter((_, i) => !(i % 3)).flat().map(i4));
  for (const t of L.things) {
    const n = C.nodes.find(n => n[0] === t.id); if (!n) continue; const R = n[4], kd = CUT.kinds.indexOf(t.kind);
    if (t.shape === 'round') rd.push(kd, t.stage ? STAGE[t.stage] : 0, ...t.c, ...t.r, t.turn, t.wob, t.freq, ...t.ph, t.kind === 'cyst' ? 1 - .012 / R : t.stage === 'antral' ? 1 - (t.theca + t.gran) / R : t.egg ? Math.min(.86, t.egg[3] / R) : 0);   // 18 numbers each; the last: how far out its hollow, or its egg, goes
    else if (t.shape === 'lobed') {   // a scar: how far out its skin lies, all round (rows from pole to pole, the middle one in the page)
      const f = lobed(t), o = [n[2], n[3], 0], rows = 2 * Math.round(7 + 34 * R), sides = 4 * Math.round(9 + 62 * R), far = t.r[0] * 1.6, q = []; if (f(...o) > 0) throw new Error('the middle is outside: ' + t.id);
      for (let j = 0; j <= rows; j++) { const th = (j / rows - .5) * PI; for (let i = 0; i < sides; i++) { const a = i / sides * 2 * PI; q.push(out(f, o, [cos(a) * cos(th), sin(a) * cos(th), sin(th)], far)); } } lb.push(...o, rows, sides); lr.push(...q.map(i4));
    } else { tb.push(t.sort === 'artery' ? 1 : 0, t.wob, t.freq, ...t.ph, t.wall, t.twigs.length); for (const P of [t.pts, ...t.twigs]) for (const p of P) tp.push(...p.map(i4)); }   // a vessel: 41 places, then its twigs, 10 each
  }
  Object.assign(arrays, { [s + 'rd']: Float32Array.from(rd), [s + 'lb']: Float32Array.from(lb), [s + 'lr']: Uint16Array.from(lr), [s + 'tb']: Float32Array.from(tb), [s + 'tp']: Int16Array.from(tp) });
  // rings: x, y of every point; per ring: first point, points, kind, order
  const P = [], I = []; for (const r of C.rings) { I.push(P.length / 2, r.pts.length / 2, r.kind, r.order); P.push(...r.pts.map(i4)); } arrays[s + 'ringp'] = Int16Array.from(P); arrays[s + 'ring'] = Uint16Array.from(I);
  arrays[s + 'tile'] = Uint8Array.from(C.tiles.flatMap(t => [t[0], t[1], Math.round(t[2] * 255), t[3]]));
  arrays[s + 'node'] = Float32Array.from(C.nodes.flatMap(n => [n[2], n[3], n[4], n[1]])); arrays[s + 'edges'] = Uint16Array.from(C.edges.flat());
}
write('page', { meshes, arrays, images, meta });
