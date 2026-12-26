// The ring of 255 slides (sets/people.js; where each stands is worked out there, from the study's 20 age groups): the glass itself, a thin box with ground
// edges, and the picture of the stained slices (people-tissue.webp, painted by rules: people-paint.mjs). Units: metres; a slide stands .51 tall.
//   node packages/ovary3d/src/models/people.mjs      (a moment)
import fs from 'node:fs';
import { F, finish, story } from '../../../../tools/forms/models.mjs';
const { write } = story(import.meta.url, { magic: 'OVA1' });
const W = .17, H = .51, D = .012, B = .0030;
// front and back a little smaller than the middle: the ground edge between them
const P = [], N = [], Ix = [], ring = (w, h, z) => [[-w, -h, z], [w, -h, z], [w, h, z], [-w, h, z]], w = W / 2, h = H / 2, d = D / 2;
const face = (q, n) => { const a = P.length / 3; for (const p of q) { P.push(...p); N.push(...n); } Ix.push(a, a + 1, a + 2, a, a + 2, a + 3); };
const f = ring(w - B, h - B, d), m0 = ring(w, h, d - B), m1 = ring(w, h, -d + B), b = ring(w - B, h - B, -d), S = Math.SQRT1_2, O = [[0, -1], [1, 0], [0, 1], [-1, 0]];
face(f, [0, 0, 1]); face([b[1], b[0], b[3], b[2]], [0, 0, -1]);
for (let i = 0; i < 4; i++) { const j = (i + 1) % 4, [x, y] = O[i]; face([m0[i], m0[j], f[j], f[i]], [x * S, y * S, S]); face([m1[i], m1[j], m0[j], m0[i]], [x, y, 0]); face([b[i], b[j], m1[j], m1[i]], [x * S, y * S, -S]); }
const slide = { pos: new Float32Array(P), nrm: new Float32Array(N), idx: new Uint32Array(Ix) };
write('people', { arrays: { pos: slide.pos, nrm: slide.nrm, idx: new Uint16Array(Ix) }, images: { tissue: fs.readFileSync(new URL('./people-tissue.webp', import.meta.url)) }, meta: { W, H, D } });
