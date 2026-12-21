// scene.bin (our own layout): 'PICN', the header's length (uint32, little-endian), the header as JSON, then the arrays,
// each at a 4-byte boundary. Per hero mesh (32 bytes a vertex): position int16 x3 in the mesh's box (decoded to Float32 at
// load), normal and tangent as octahedral int16 x2, uv uint16 x2 over the mesh's uv range (metres), bake RGBA8 (occlusion,
// sun, thickness, curvature), misc RGBA8 (region, roughness, motion weight, up flag), tint RGBA8 (albedo as its square
// root, wetness), and uint16 indices. Then the shade maps, RGBA8. The header records the generator's hash (gen_scene.mjs
// --check compares that, not the bytes: floating point may differ between Node versions).
export const MAGIC = 'PICN';
const oct = (x, y, z) => {
  const l = Math.abs(x) + Math.abs(y) + Math.abs(z) || 1; let u = x / l, v = y / l;
  if (z < 0) { const pu = u; u = (1 - Math.abs(v)) * (pu >= 0 ? 1 : -1); v = (1 - Math.abs(pu)) * (v >= 0 ? 1 : -1); }
  return [Math.round(Math.max(-1, Math.min(1, u)) * 32767), Math.round(Math.max(-1, Math.min(1, v)) * 32767)];
};
export function packMesh(m) {
  const n = m.pos.length / 3, lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { const v = m.pos[3 * i + k]; if (v < lo[k]) lo[k] = v; if (v > hi[k]) hi[k] = v; }
  const pos = new Int16Array(n * 3), nrm = new Int16Array(n * 2), tan = new Int16Array(n * 2), uv = new Uint16Array(n * 2);
  let um = 1e-6, vm = 1e-6, u0 = Infinity, v0 = Infinity;
  for (let i = 0; i < n; i++) { u0 = Math.min(u0, m.uv[2 * i]); v0 = Math.min(v0, m.uv[2 * i + 1]); }
  for (let i = 0; i < n; i++) { um = Math.max(um, m.uv[2 * i] - u0); vm = Math.max(vm, m.uv[2 * i + 1] - v0); }
  for (let i = 0; i < n; i++) {
    for (let k = 0; k < 3; k++) pos[3 * i + k] = Math.round(((m.pos[3 * i + k] - lo[k]) / Math.max(1e-9, hi[k] - lo[k])) * 65535 - 32768);
    nrm.set(oct(m.nrm[3 * i], m.nrm[3 * i + 1], m.nrm[3 * i + 2]), 2 * i);
    tan.set(oct(m.tan[3 * i], m.tan[3 * i + 1], m.tan[3 * i + 2]), 2 * i);
    uv[2 * i] = Math.round((m.uv[2 * i] - u0) / um * 65535); uv[2 * i + 1] = Math.round((m.uv[2 * i + 1] - v0) / vm * 65535);
  }
  if (n > 65535) throw new Error('pack: a mesh over 65535 vertices');
  return { n, box: [lo, hi], uvBox: [u0, v0, um, vm], arrays: { pos, nrm, tan, uv, bake: m.bake, misc: m.misc, tint: m.tint, idx: Uint16Array.from(m.tri) } };
}
export function writeScene(hash, meshes, maps, stats, extra = {}) {
  const parts = [], header = Object.assign({ v: 1, hash, meshes: {}, maps: {}, stats }, extra);   // (extra: more keys for the header, e.g. the buttons)
  let off = 0;
  const put = a => { const b = Buffer.from(a.buffer, a.byteOffset, a.byteLength), o = off; parts.push(b); off += b.length; const pad = (4 - (off % 4)) % 4; if (pad) { parts.push(Buffer.alloc(pad)); off += pad; } return [o, a.length]; };
  for (const [name, m] of Object.entries(meshes)) {
    const p = packMesh(m), arr = {};
    for (const [k, a] of Object.entries(p.arrays)) arr[k] = put(a);
    header.meshes[name] = { n: p.n, ni: p.arrays.idx.length, box: p.box, uvBox: p.uvBox, a: arr };
  }
  for (const [name, mp] of Object.entries(maps)) header.maps[name] = { w: mp.w, h: mp.h, box: mp.box, a: put(mp.data) };
  const hj = Buffer.from(JSON.stringify(header), 'utf8'), pad = (4 - ((8 + hj.length) % 4)) % 4;
  const head = Buffer.alloc(8); head.write(MAGIC, 0, 'ascii'); head.writeUInt32LE(hj.length + pad, 4);
  return Buffer.concat([head, hj, Buffer.alloc(pad, 32), ...parts]);
}
// the header and a view of each array (the test's and --check's reader; the story has its own, in look.js)
export function readScene(buf) {
  const b = buf instanceof ArrayBuffer ? Buffer.from(buf) : buf;
  if (b.toString('ascii', 0, 4) !== MAGIC) throw new Error('scene.bin: not a picnic scene');
  const hl = b.readUInt32LE(4), header = JSON.parse(b.toString('utf8', 8, 8 + hl)), base = 8 + hl;
  const T = { pos: Int16Array, nrm: Int16Array, tan: Int16Array, uv: Uint16Array, bake: Uint8Array, misc: Uint8Array, tint: Uint8Array, idx: Uint16Array };
  const ab = b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength), view = (C, [o, n]) => new C(ab, base + o, n);
  const meshes = {};
  for (const [name, m] of Object.entries(header.meshes)) { meshes[name] = { ...m }; for (const k in m.a) meshes[name][k] = view(T[k], m.a[k]); }
  const maps = {};
  for (const [name, m] of Object.entries(header.maps)) maps[name] = { ...m, data: view(Uint8Array, m.a) };
  return { header, meshes, maps };
}
