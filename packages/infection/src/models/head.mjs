// data/head.bin: the median section of your head and upper neck, the far half's walls behind it, the pictures both wear, and the breath
// (the set `head`).
//   1. HEAD_SRC=<BodyParts3D 4.0 unzipped> python head.py <work folder>
//   2. HEAD_RAW=<work folder>/raw node packages/infection/src/models/head.mjs
// What is measured and what is drawn and sculpted: src/notes/head.md. Lengths are cm about WORLD.SITE, x to the back of the head, y up,
// z to the viewer; the cut is the plane z = 0 and the far half lies behind it.
import fs from 'node:fs';
import path from 'node:path';
import { F, KEY, story } from '../../../../tools/forms/models.mjs';
const { write } = story(import.meta.url, { was: 'MUSCLE' });

const RAW = process.env.HEAD_RAW; if (!RAW) throw new Error('set HEAD_RAW (see the head of this file)');
const meta = JSON.parse(fs.readFileSync(path.join(RAW, 'meta.json'), 'utf8'));
const T = { u8: Uint8Array, u16: Uint16Array, u32: Uint32Array, f32: Float32Array }, A = {};
for (const [k, t] of Object.entries(meta.arrays)) { const b = fs.readFileSync(path.join(RAW, k + '.' + t)); A[k] = new T[t](b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); }
const one = n => { const m = F.mesh(A[n + '_pos'], A[n + '_idx'], { col: A[n + '_col'], rough: A[n + '_rgh'], nrm: A[n + '_nrm'], kind: A[n + '_kind'] }); m.kinds = true; return m; };

const plate = one('plate'), wall = one('wall'), plain = one('wallb'), all = F.bvh([plate, wall]);
for (const [m, lo] of [[plate, .10], [wall, .32], [plain, .32]]) {
  F.light(m, { bvh: all, reach: 1.9, rays: 64, sun: KEY, spread: 16 });
  for (let i = 0; i < m.ao.length; i++) m.ao[i] = lo + (1 - lo) * m.ao[i];       // (a cut head is lit for the eye, not by physics)
}
const images = Object.fromEntries(Object.keys(meta.own.pics).map(k => [k, fs.readFileSync(path.join(RAW, k + '.avif'))]));
write('head', { meshes: { plate, wall: [wall, plain] }, arrays: { air_path: A.air_path, air_catch: A.air_catch, air_when: A.air_when }, images, meta: meta.own });
