// The heart of "The other muscle": packs what heart.py made (its folder out/: raw arrays, pictures, meta.json) into data/heart.bin,
// and the small heart for the scene of the arm into data/heartlet.bin. How the heart itself is made, and from what: heart.py, notes/heart.md.
//   HEART_OUT=<heart.py's folder>/out node packages/muscle/src/models/heart.mjs
import fs from 'node:fs';
import path from 'node:path';
import { story } from '../../../../tools/forms/models.mjs';
const { write } = story(import.meta.url);
const OUT = process.env.HEART_OUT; if (!OUT) throw new Error('set HEART_OUT to the folder out/ that heart.py wrote');
const meta = JSON.parse(fs.readFileSync(path.join(OUT, 'meta.json'), 'utf8')), T = { u8: Uint8Array, s8: Int8Array, u16: Uint16Array, s16: Int16Array, u32: Uint32Array, f32: Float32Array };
const raw = (k, C = T[meta.types[k]]) => { const b = fs.readFileSync(path.join(OUT, k + '.raw')); return new C(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); }, pic = k => fs.readFileSync(path.join(OUT, k + '.webp'));
const arrays = {}, images = {}; for (const k in meta.types) if (!k.startsWith('s_')) arrays[k] = raw(k); for (const k of ['extCol', 'extHgt', 'intCol', 'intHgt', 'deep', 'weave']) images[k] = pic(k);
const { types, ...rest } = meta; write('heart', { arrays, images, meta: rest });
// the small one: a plain mesh of the kit (place, normal, colour, baked shade), and for every point how far it goes by the end of a beat (sys: x y z; w: in along its normal as the upper chambers draw together)
{
  const pos = Array.from(raw('s_pos')), nrm = Array.from(raw('s_nrm')), col = Array.from(raw('s_col')), bake = raw('s_bake'), idx = Array.from(raw('s_idx')), sys = raw('s_sys'), n = pos.length / 3, most = sys.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
  const u8 = new Uint8Array(4 * n), at = new Uint8Array(4 * n); for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) u8[4 * i + k] = Math.round(255 * Math.min(1, Math.max(0, col[3 * i + k]))); u8[4 * i + 3] = 118; at[4 * i] = Math.round(255 * bake[2 * i]); at[4 * i + 1] = Math.round(255 * bake[2 * i + 1]); }
  let lo = [9, 9, 9], hi = [-9, -9, -9]; for (let i = 0; i < pos.length; i++) { lo[i % 3] = Math.min(lo[i % 3], pos[i]); hi[i % 3] = Math.max(hi[i % 3], pos[i]); } const box = [lo, hi.map((v, k) => v - lo[k])];
  const oct = (x, y, z) => { const s = Math.abs(x) + Math.abs(y) + Math.abs(z); x /= s; y /= s; if (z < 0) { const a = (1 - Math.abs(y)) * (x < 0 ? -1 : 1), b = (1 - Math.abs(x)) * (y < 0 ? -1 : 1); x = a; y = b; } return [Math.round(127 * x), Math.round(127 * y)]; };
  write('heartlet', { arrays: { position: Uint16Array.from(pos, (v, i) => Math.round(65535 * (v - box[0][i % 3]) / box[1][i % 3])), aN: Int8Array.from({ length: n }, (e, i) => i).constructor.from(Array.from({ length: n }, (e, i) => oct(nrm[3 * i], nrm[3 * i + 1], nrm[3 * i + 2])).flat()), aCol: u8, aBake: at, index: Uint16Array.from(idx), aSys: Int8Array.from(sys, v => Math.round(127 * v / most)) }, meta: { box, most, tris: idx.length / 3 } });
}
