// data/arm.bin: the arm that lifts an apple (notes/arm.md says where everything comes from).
//   1. python arm.py <work folder>          bones, muscles, hand, apple, nerve and stand in ten poses with their light, packed small, and the hand's three pictures (relief, tone; tendon, nail and where it touches), into <work folder>/raw
//   2. ARM_RAW=<work folder>/raw node packages/muscle/src/models/arm.mjs
// (The small heart beside the arm is the heart set's: data/heartlet.bin, models/heart.mjs.)
import fs from 'node:fs';
import path from 'node:path';
import { story } from '../../../../tools/forms/models.mjs';
const { write } = story(import.meta.url);
const RAW = process.env.ARM_RAW; if (!RAW) throw new Error('set ARM_RAW (see the head of this file)');
const meta = JSON.parse(fs.readFileSync(path.join(RAW, 'meta.json'), 'utf8')), T = { u8: Uint8Array, u16: Uint16Array, s16: Int16Array }, arrays = {};
for (const [k, t] of Object.entries(meta.arrays)) { const b = fs.readFileSync(path.join(RAW, k + '.' + t)); arrays[k] = new T[t](b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); }
const images = Object.fromEntries(Object.entries(meta.images).map(([k, f]) => [k, fs.readFileSync(path.join(RAW, f))])); delete meta.arrays; delete meta.images;

write('arm', { arrays, images, meta });
