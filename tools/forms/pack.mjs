// The one file format, packages/<key>/data/<file>.bin (gzip): 'D3F1', the length of a JSON header (u32, little-endian),
// the header, then the arrays, each at a 4-byte boundary, counted in bytes from the first boundary after the header.
//   { hash, stats, meshes: { name: [ { box: [min3, size3], thickMax, tris, arrays: { position: [offset, elements, type], .. } }, .. ] },
//     crowds: { name: { of, n, arrays } }, maps: { name: { w, h, col: [offset, bytes], alpha, nrm } }, anchors }
// Written here in node, read here again for tests and other model files (read), and in the story by src/sets/forms.js.
import fs from 'node:fs';
import zlib from 'node:zlib';
import { oct, unoct, tanByte, unTan, clamp } from './math.mjs';
import { count, at, tris } from './mesh.mjs';
import { clusters } from './leave.mjs';

export const MAGIC = 'D3F1';
const TYPE = { u8: Uint8Array, u16: Uint16Array, s16: Int16Array, u32: Uint32Array, f32: Float32Array }, KIND = a => Object.keys(TYPE).find(k => a instanceof TYPE[k]);
const b8 = v => Math.round(255 * clamp(v));
// one level as its packed arrays. drawn: view units a model unit when it is largest (a 16-bit step must stay under 1e-4
// view units); f32: places as they are, for land
// (aCut is a share of the box's longest side, so the box must say a true size and hold the largest radius: a mesh as f32 that
// carries a cut is written over a power of two, which costs no digit; one without has the box 0 and 1 and its places themselves)
export function packMesh(src, { drawn = 0, f32 = false, name = 'a mesh' } = {}) {
  const m = src.leave || src.patched ? src : clusters(src), n = count(m), lo = [1 / 0, 1 / 0, 1 / 0], hi = [-1 / 0, -1 / 0, -1 / 0];
  if (!n) throw new Error(`pack: ${name} is empty`);
  for (const a of [m.pos, m.from]) if (a) for (let i = 0; i < a.length; i++) { const v = a[i], k = i % 3; if (!Number.isFinite(v)) throw new Error(`pack: ${name} has a place that is no number`); if (v < lo[k]) lo[k] = v; if (v > hi[k]) hi[k] = v; }
  const size = hi.map((v, k) => v - lo[k]), cut = m.cut && m.cut.some(v => v !== 0) ? m.cut : null, far = cut ? cut.reduce((s, v) => (Number.isFinite(v) ? Math.max(s, Math.abs(v)) : s), 0) : 0, k0 = size[0] >= size[2] ? 0 : 2;
  if (!f32 && far > Math.max(...size)) { lo[k0] -= (far - size[k0]) / 2; size[k0] = far; }   // (a shallow piece of a wide shell: its box let out sideways)
  const wide = Math.max(...size), S = !f32 ? wide : cut ? 2 ** Math.ceil(Math.log2(Math.max(wide, far))) : 1, step = wide / 65535 * (drawn || 0);
  if (!f32 && step > 1e-4) throw new Error(`pack: ${name}: a 16-bit step is ${step.toExponential(2)} units when it is largest (at most 1e-4): split it, or f32`);
  const A = {}, P = a => { const o = f32 ? Float32Array.from(a, v => v / S) : new Uint16Array(3 * n); if (!f32) for (let i = 0; i < o.length; i++) o[i] = size[i % 3] > 0 ? Math.round((a[i] - lo[i % 3]) / size[i % 3] * 65535) : 0; return o; }, O = a => { const o = new Int16Array(2 * n); for (let i = 0; i < n; i++) o.set(oct(at(a, i)), 2 * i); return o; };
  A.position = P(m.pos); A.aN = O(m.nrm);
  const col = A.aCol = new Uint8Array(4 * n), bake = A.aBake = new Uint8Array(4 * n), tm = m.thickMax || Math.max(1e-9, ...chunkMax(m.thick)); A.aKind = Uint8Array.from(m.kind);
  for (let i = 0; i < n; i++) {
    for (let k = 0; k < 3; k++) col[4 * i + k] = b8(Math.sqrt(clamp(m.col[3 * i + k]))); col[4 * i + 3] = b8(m.rough[i]);
    bake[4 * i] = b8(m.ao[i]); bake[4 * i + 1] = b8(m.sun[i]); bake[4 * i + 2] = b8(m.thick[i] / tm); bake[4 * i + 3] = m.tan ? tanByte(unoct(A.aN[2 * i], A.aN[2 * i + 1]), at(m.tan, i)) : 0;
  }
  if (m.uv) { A.aUv = new Uint16Array(2 * n); for (let i = 0; i < 2 * n; i++) { if (m.uv[i] < -1e-6 || m.uv[i] > 1.000001) throw new Error(`pack: ${name}: uv ${m.uv[i]} is not in 0..1 (repeat it in the material)`); A.aUv[i] = Math.round(65535 * clamp(m.uv[i])); } }
  if (m.from) { A.aFrom = P(m.from); A.aFromN = O(m.fromN || m.nrm); }
  if (cut) A.aCut = Int16Array.from(cut, v => Math.round(32767 * clamp(v / S, -1, 1)));
  A.index = n <= 65536 ? Uint16Array.from(m.idx) : Uint32Array.from(m.idx);
  if (m.leave) A.leave = Float32Array.from(m.leave);
  return { box: f32 ? [[0, 0, 0], [S, S, S]] : [lo, size], thickMax: tm, tris: tris(m), arrays: A, n };
}
function chunkMax(a) { let v = 0; for (let i = 0; i < a.length; i++) if (a[i] > v) v = a[i]; return [v]; }
const packCrowd = c => {
  const A = { iPos: Float32Array.from(c.pos), iQuat: Int16Array.from(c.quat, v => Math.round(32767 * clamp(v, -1, 1))), iTint: new Uint8Array(4 * c.n), iWin: Float32Array.from(c.win) };
  for (let i = 0; i < 4 * c.n; i++) A.iTint[i] = b8(i % 4 === 3 ? c.tint[i] : Math.sqrt(clamp(c.tint[i])));   // (as aCol: the shader squares it, then multiplies, so a tint only darkens)
  for (let i = 1; i < c.n; i++) if (c.win[2 * i + 1] < c.win[2 * i - 1]) throw new Error('pack: a crowd that is not in leaving order (make it with crowd())');
  return A;
};
// write(file, { meshes, crowds, maps, anchors, stats, hash }) -> { bytes, raw }. meshes: { name: Mesh or [Mesh, ..] finest
// first }, a mesh's own .drawn and .f32 as above; maps: { name: { w, h, col, alpha, nrm } }, each WebP bytes or null;
// file null: only the bytes (.data)
export function write(file, { meshes = {}, crowds = {}, maps = {}, anchors = {}, stats = {}, hash = '' }) {
  const head = { hash, stats, meshes: {}, crowds: {}, maps: {}, anchors }, parts = []; let off = 0;
  const put = a => { const b = Buffer.isBuffer(a) ? a : Buffer.from(a.buffer, a.byteOffset, a.byteLength), o = off; parts.push(b); off += b.length; const pad = (4 - off % 4) % 4; if (pad) { parts.push(Buffer.alloc(pad)); off += pad; } return o; }, all = A => Object.fromEntries(Object.entries(A).map(([k, a]) => [k, [put(a), a.length, KIND(a)]]));
  for (const [name, v] of Object.entries(meshes)) head.meshes[name] = (Array.isArray(v) ? v : [v]).map((m, i) => { const p = packMesh(m, { drawn: m.drawn, f32: m.f32, name: `${name}, level ${i}` }); return { box: p.box, thickMax: p.thickMax, tris: p.tris, arrays: all(p.arrays) }; });
  for (const [name, c] of Object.entries(crowds)) head.crowds[name] = { of: c.of, n: c.n, arrays: all(packCrowd(c)) };
  for (const [name, p] of Object.entries(maps)) head.maps[name] = { w: p.w, h: p.h, ...Object.fromEntries(['col', 'alpha', 'nrm'].map(k => [k, p[k] ? [put(Buffer.from(p[k])), p[k].length] : null])) };
  const j = Buffer.from(JSON.stringify(head), 'utf8'), h = Buffer.alloc(8), pad = (4 - (8 + j.length) % 4) % 4; h.write(MAGIC, 0, 'ascii'); h.writeUInt32LE(j.length, 4);
  const raw = Buffer.concat([h, j, Buffer.alloc(pad), ...parts]), data = zlib.gzipSync(raw, { level: 9 }); data[9] = 255;   // (the header's "made on" byte differs between machines)
  if (file) fs.writeFileSync(file, data);
  return { bytes: data.length, raw: raw.length, data };
}
// read(buf) -> { hash, stats, meshes, crowds, maps, anchors, arrays }: meshes and crowds in the kit's own form again
// (places, unit normals, linear colours), maps as their WebP bytes, arrays the packed ones
export function read(buf) {
  const b = buf[0] === 0x1f && buf[1] === 0x8b ? zlib.gunzipSync(buf) : Buffer.from(buf);
  if (b.toString('latin1', 0, 4) !== MAGIC) throw new Error('not a D3F1 file');
  const n = b.readUInt32LE(4), head = JSON.parse(b.toString('utf8', 8, 8 + n)), base = Math.ceil((8 + n) / 4) * 4, ab = b.buffer.slice(b.byteOffset, b.byteOffset + b.length);
  const V = ([o, len, t]) => new TYPE[t](ab, base + o, len), all = A => Object.fromEntries(Object.entries(A).map(([k, a]) => [k, V(a)])), arrays = { meshes: {}, crowds: {} }, out = { hash: head.hash, stats: head.stats, meshes: {}, crowds: {}, maps: {}, anchors: head.anchors, head, arrays };
  for (const [name, L] of Object.entries(head.meshes)) { arrays.meshes[name] = L.map(l => all(l.arrays)); out.meshes[name] = L.map((l, i) => unpack(l, arrays.meshes[name][i])); }
  for (const [name, c] of Object.entries(head.crowds)) { const A = arrays.crowds[name] = all(c.arrays); out.crowds[name] = { of: c.of, n: c.n, pos: A.iPos, quat: Float32Array.from(A.iQuat, v => Math.max(v / 32767, -1)), tint: Float32Array.from(A.iTint, (v, i) => (i % 4 === 3 ? v / 255 : (v / 255) ** 2)), win: A.iWin }; }
  for (const [name, p] of Object.entries(head.maps)) out.maps[name] = { w: p.w, h: p.h, ...Object.fromEntries(['col', 'alpha', 'nrm'].map(k => [k, p[k] ? b.subarray(base + p[k][0], base + p[k][0] + p[k][1]) : null])) };
  return out;
}
export function unpack(l, A) {
  const n = A.position.length / 3, [lo, size] = l.box, S = Math.max(...size), P = a => { const q = a instanceof Float32Array ? 1 : 65535; return Float64Array.from(a, (v, i) => lo[i % 3] + v / q * size[i % 3]); }, O = a => { const o = new Float32Array(3 * n); for (let i = 0; i < n; i++) o.set(unoct(a[2 * i], a[2 * i + 1]), 3 * i); return o; };
  const m = { pos: P(A.position), nrm: O(A.aN), idx: Uint32Array.from(A.index), kind: A.aKind, col: new Float32Array(3 * n), rough: new Float32Array(n), ao: new Float32Array(n), sun: new Float32Array(n), thick: new Float32Array(n), tan: new Float32Array(3 * n), pig: new Float32Array(n), thickMax: l.thickMax };
  for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) m.col[3 * i + k] = (A.aCol[4 * i + k] / 255) ** 2; m.rough[i] = A.aCol[4 * i + 3] / 255; m.ao[i] = A.aBake[4 * i] / 255; m.sun[i] = A.aBake[4 * i + 1] / 255; m.thick[i] = A.aBake[4 * i + 2] / 255 * l.thickMax; m.tan.set(unTan(at(m.nrm, i), A.aBake[4 * i + 3]), 3 * i); }
  if (A.aUv) m.uv = Float32Array.from(A.aUv, v => v / 65535); if (A.aCut) m.cut = Float32Array.from(A.aCut, v => Math.max(v / 32767, -1) * S); if (A.aFrom) { m.from = P(A.aFrom); m.fromN = O(A.aFromN); } if (A.leave) m.leave = A.leave;
  return m;
}
