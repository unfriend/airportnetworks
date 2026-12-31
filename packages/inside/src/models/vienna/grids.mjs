// What the measured town needs of dive3's: its rubber sheet as two grids (metres, every 50 m from -7000; ours.f32: the real place -> the story's, theirs.f32: back), its park's edge a degree at a time, the corners of the
// houses it has inside that, and the streets' blocks (../town-plan.mjs).   VIENNA=<folder> node grids.mjs
import fs from 'node:fs';
import { ours, theirs, parkEdge } from '../../../../dive3/src/models/city-place.mjs';
import { houses } from '../../../../dive3/src/models/park-fair.mjs';
import { FILL } from '../town-plan.mjs';
const D = process.env.VIENNA, N = 281, put = (f, x) => fs.writeFileSync(`${D}/${f}.json`, JSON.stringify(x)); fs.mkdirSync(D, { recursive: true });
for (const [k, f] of [['ours', ours], ['theirs', theirs]]) { const a = new Float32Array(N * N * 2); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) a.set(f(-7000 + 50 * i, -7000 + 50 * j).slice(0, 2), 2 * (j * N + i)); fs.writeFileSync(`${D}/${k}.f32`, a); }
put('edge', Array.from({ length: 360 }, (_, i) => +parkEdge(Math.sin(i / 180 * Math.PI) * 100, Math.cos(i / 180 * Math.PI) * 100).toFixed(1))); put('fill', FILL);
const P = houses().mesh.pos, o = []; for (let i = 0; i < P.length; i += 3) o.push([+P[i].toFixed(1), +(-P[i + 2]).toFixed(1), +P[i + 1].toFixed(1)]); put('gh', o);
