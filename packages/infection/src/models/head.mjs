// data/head.bin: the median section of your head and upper neck, and the far half's walls behind it (the set `head`).
//   1. HEAD_SRC=<BodyParts3D 4.0 unzipped> python head.py <work folder> map wall pack
//   2. HEAD_RAW=<work folder>/raw node packages/infection/src/models/head.mjs
// What is measured and what is sculpted: src/notes/head.md. Lengths are cm about WORLD.SITE, x to the back of the
// head, y up, z to the viewer; the cut is the plane z = 0 and the far half lies behind it.
import fs from 'node:fs';
import path from 'node:path';
import { F, KEY, write } from './lib.mjs';

const RAW = process.env.HEAD_RAW; if (!RAW) throw new Error('set HEAD_RAW (see the head of this file)');
const meta = JSON.parse(fs.readFileSync(path.join(RAW, 'meta.json'), 'utf8'));
const T = { u8: Uint8Array, u16: Uint16Array, u32: Uint32Array, f32: Float32Array }, A = {};
for (const [k, t] of Object.entries(meta.arrays)) { const b = fs.readFileSync(path.join(RAW, k + '.' + t)); A[k] = new T[t](b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); }

const LUT = Float32Array.from({ length: 256 }, (_, i) => { const c = i / 255; return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; });
function one(name) {
  const col8 = A[name + '_col'], col = new Float32Array(col8.length);
  for (let i = 0; i < col8.length; i++) col[i] = LUT[col8[i]];
  const r8 = A[name + '_rgh'], rough = new Float32Array(r8.length);
  for (let i = 0; i < r8.length; i++) rough[i] = r8[i] / 255;
  const m = F.mesh(A[name + '_pos'], A[name + '_idx'], { col, rough, kind: A[name + '_kind'] });
  m.kinds = true; return m;
}

const plate = one('plate'), wall = one('wall'), fine = one('fine');
const B = F.bvh([plate, wall]);
for (const [m, lo, own] of [[plate, .14, 0], [wall, .30, 0], [fine, .34, 1]]) {
  F.light(m, { bvh: own ? F.bvh([m]) : B, reach: own ? .22 : 1.9, rays: 56, sun: KEY, spread: 18 });
  for (let i = 0; i < m.ao.length; i++) m.ao[i] = lo + (1 - lo) * m.ao[i];       // (a cut head is lit for the eye, not by physics)
}
const air = { air_path: A.air_path, air_catch: A.air_catch, air_when: A.air_when };
write('head', { meshes: { plate, wall, fine }, arrays: air, meta: JSON.parse(fs.readFileSync(path.join(RAW, 'meta.json'), 'utf8')).own });
