// What the film layer's reader (MODELS, tools/engine/e1_head.js) shows, made in Node: the writer of a story's data/<name>.bin, readers of PDB,
// mmCIF and GLB, molecular surfaces from a grid, and the studio's key light for the baked shade, over every maker of this folder (F).
// Which way to take for which shape, and a first model to copy: README.md. kit.py's film() writes the same file from Python.
//   import { F, KEY, story, readPDB, molecule, finish } from '../../../../tools/forms/models.mjs';
//   const { write, read, src } = story(import.meta.url);      // (packages/<key>/data; the downloads' folder is $<KEY>_SRC)
// Offline only (node): nothing here goes into the app, and no download into the repository.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import * as F from './kit.mjs';
import { packMesh } from './pack.mjs';
export { F };
export const KEY = (v => { const l = Math.hypot(...v); return v.map(x => x / l); })([-.62, .66, .58]);   // (the film layer's key light: the softbox, high on the left behind you)

// ============================================================ the file ==
// data/<name>.bin, gzip: 'FUT1' (its magic), the header's length (u32), a JSON header, then the arrays, each on a 4-byte boundary:
//   { meshes: { name: [ { box, thickMax, tris, arrays: { position: [offset, elements, type], aN, aCol, aBake, aUv, index } }, ... ] },
//     arrays: { name: [offset, elements, type] }, images: { name: [offset, bytes, mime] }, meta }
export const MAGIC = 'FUT1';
const TYPE = { u8: Uint8Array, s8: Int8Array, u16: Uint16Array, s16: Int16Array, u32: Uint32Array, f32: Float32Array };
const kind = a => Object.keys(TYPE).find(k => a.constructor === TYPE[k]);
const mimeOf = b => (b[0] === 0x89 ? 'image/png' : b[0] === 0xff ? 'image/jpeg' : b[4] === 0x66 && b[5] === 0x74 ? 'image/avif' : 'image/webp');
// parts: { meshes: { name: mesh or [finest, ... coarsest] } (this folder's meshes), arrays: { name: typed array }, images: { name: Buffer (webp, jpg,
// png, avif) }, meta: anything JSON (numbers, anchors, lists) } -> { data, raw, said }: the file, its size unzipped, what each part weighs, zipped by
// itself. aKind goes unless the mesh says .kinds = true
export function pack({ meshes = {}, arrays = {}, images = {}, meta = {} }, { magic = MAGIC } = {}) {
  const parts = [], head = { meshes: {}, arrays: {}, images: {}, meta }; let off = 0; const said = [];
  const put = b => { b = Buffer.isBuffer(b) ? b : Buffer.from(b.buffer, b.byteOffset, b.byteLength); const o = off; parts.push(b); off += b.length; const pad = (4 - off % 4) % 4; if (pad) { parts.push(Buffer.alloc(pad)); off += pad; } return o; };
  const kb = b => (zlib.gzipSync(b, { level: 6 }).length / 1024).toFixed(0) + ' kB';
  for (const [k, v] of Object.entries(meshes)) head.meshes[k] = (Array.isArray(v) ? v : [v]).map((m, i) => {
    const p = packMesh(m, { f32: m.f32, name: `${k}, level ${i}` }), A = p.arrays; delete A.leave; delete A.aCut; if (!m.kinds) delete A.aKind;
    const from = parts.length;
    const r = { box: p.box, thickMax: p.thickMax, tris: p.tris, arrays: Object.fromEntries(Object.entries(A).map(([n, a]) => [n, [put(a), a.length, kind(a)]])) };
    said.push(`${k}${i ? '/' + i : ''}: ${p.tris} triangles, ${p.n} points, ${kb(Buffer.concat(parts.slice(from)))}`); return r;
  });
  for (const [k, a] of Object.entries(arrays)) { if (!kind(a)) throw new Error(`write: ${k} is no typed array`); head.arrays[k] = [put(a), a.length, kind(a)]; said.push(`${k}: ${a.length} ${kind(a)}, ${kb(Buffer.from(a.buffer, a.byteOffset, a.byteLength))}`); }
  for (const [k, b] of Object.entries(images)) { const mime = mimeOf(b); head.images[k] = [put(b), b.length, mime]; said.push(`${k}: ${mime} ${(b.length / 1024).toFixed(0)} kB`); }
  const j = Buffer.from(JSON.stringify(head)), h = Buffer.alloc(8); h.write(magic, 0, 'ascii'); h.writeUInt32LE(j.length, 4); const pad = (4 - (8 + j.length) % 4) % 4;
  const raw = Buffer.concat([h, j, Buffer.alloc(pad), ...parts]), data = zlib.gzipSync(raw, { level: 9 }); data[9] = 255;   // (the header's "made on" byte differs between machines)
  return { data, raw: raw.length, said };
}
// the same file read again, for a model file that builds on another's: { meshes (packed arrays), arrays, images, meta }
export function unpack(data, { magic = MAGIC } = {}) {
  const b = zlib.gunzipSync(data); if (b.toString('latin1', 0, 4) !== magic) throw new Error(`not a model file (${magic})`);
  const n = b.readUInt32LE(4), head = JSON.parse(b.toString('utf8', 8, 8 + n)), base = Math.ceil((8 + n) / 4) * 4, ab = b.buffer.slice(b.byteOffset, b.byteOffset + b.length);
  const V = ([o, len, t]) => new TYPE[t](ab, base + o, len), all = A => Object.fromEntries(Object.entries(A).map(([k, a]) => [k, V(a)]));
  return { meshes: Object.fromEntries(Object.entries(head.meshes).map(([k, L]) => [k, L.map(l => ({ ...l, arrays: all(l.arrays) }))])), arrays: all(head.arrays), images: Object.fromEntries(Object.entries(head.images).map(([k, [o, len]]) => [k, b.subarray(base + o, base + o + len)])), meta: head.meta };
}
// a story's own folders, from one of its scripts (import.meta.url): write(name, parts) and read(name) its packages/<key>/data/<name>.bin, src(file)
// a download in the folder $<KEY>_SRC names; $<KEY>_DATA is a trial's own folder in place of data/. env: other first words than <KEY>; magic: the
// file's first four letters, for a story with a reader of its own
export function story(url, { env = null, magic = MAGIC, was = null } = {}) {
  const file = fileURLToPath(url).replace(/\\/g, '/'), m = /^(.*\/packages\/([\w-]+))\//.exec(file) || /^(.*\/([\w-]+))\/models\//.exec(file); if (!m) throw new Error(`${file} is in no story's folder (packages/<key>/src/models/)`);
  at = path.dirname(fileURLToPath(url)); const name = env || m[2].toUpperCase().replace(/-/g, '_'); for (const q of was ? ['_DATA', '_SRC'] : []) if (process.env[was + q] && !process.env[name + q]) throw new Error(`this story reads $${name + q} now, no longer $${was + q}: set that one (or neither, for the story's own data/)`);
  const DATA = process.env[name + '_DATA'] || path.join(m[1], 'data'), SRC = process.env[name + '_SRC'] || '';
  return {
    DATA,
    write(to, parts) {
      const { data, raw, said } = pack(parts, { magic }); fs.mkdirSync(DATA, { recursive: true }); fs.writeFileSync(path.join(DATA, to + '.bin'), data);
      console.log(said.map(s => '  ' + s).join('\n') + `\ndata/${to}.bin: ${(data.length / 1024).toFixed(0)} kB (${(raw / 1024).toFixed(0)} open)`); return data.length;
    },
    read: from => unpack(fs.readFileSync(path.join(DATA, from + '.bin')), { magic }),
    src(p) {
      if (!SRC) throw new Error(`set ${name}_SRC to the folder with the downloads (the script's first lines or the story's notes say where each came from)`);
      const f = path.join(SRC, p); if (!fs.existsSync(f)) throw new Error('missing download: ' + f); return f;
    },
  };
}
export const RAW = process.env.MODELS_RAW || path.join(os.tmpdir(), 'networks-raw');   // (raw files go outside the repository: here, unless a script says where)
const rawKey = url => url.toLowerCase().replace(/\.gz$/, '');   // (an address as raw.json has it: the entry is the same, zipped or not)
// the hashes: the kit's own raw.json, and beside a story's scripts a raw.json of its own, of the same form, { "files": { address: sha256 } }, for what that story alone fetches
let at = process.argv[1] ? path.dirname(path.resolve(process.argv[1])) : '';   // (the script that runs; story() says it too)
const ownRaw = () => (/[\\/](packages[\\/][\w-]+[\\/]src|[\w-]+)[\\/]models$/.test(at) ? path.join(at, 'raw.json') : ''), rawFiles = f => { let J; try { J = JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { throw new Error(`${f}: ${e.message}`); } if (!J.files) throw new Error(`${f}: { "files": { "<address>": "<sha256>" } }`); return J.files; };
const rawList = () => ({ ...(ownRaw() && fs.existsSync(ownRaw()) ? rawFiles(ownRaw()) : {}), ...rawFiles(fileURLToPath(new URL('./raw.json', import.meta.url))) });
const rawPut = () => (ownRaw() ? `${path.relative(process.cwd(), ownRaw()) || ownRaw()}${fs.existsSync(ownRaw()) ? '' : ' (a new file, { "files": { ... } })'}` : "your story's src/models/raw.json, { \"files\": { ... } }");
// bytes from a public source held to the sha256 raw.json has for their address: true; false where it is new there (the line to add is printed); others: an error that ends
// with what to do. (An address may carry a "#.." of its own: a piece cut out of a file too large to fetch, muscle's sarco.mjs)
export function held(url, b, { what = url, then = 'look at what the source says has changed; if it is right, put the new number there', list = rawList(), quiet = false } = {}) {
  let c = b; if (b[0] === 0x1f && b[1] === 0x8b) try { c = zlib.gunzipSync(b); } catch (e) { /* half a download: its bytes as they are, which are no file's */ }
  const key = rawKey(url), is = crypto.createHash('sha256').update(c).digest('hex');
  if (!list[key]) { if (!quiet) console.log(`new here: put "${key}": "${is}" into ${rawPut()}`); return false; }
  if (list[key] !== is) throw new Error(`${what} (sha256 ${is}, raw.json ${list[key]}): ${then}`); return true;
}
// is this address's file there already? The right one: true; none: false; another one, or half of it: an error that says so. What lies there is never written over
export function there(url, to, { list = rawList() } = {}) {
  if (!fs.existsSync(to)) return false;
  held(url, fs.readFileSync(to), { list, what: `${to} lies there already, but it is not the file raw.json knows for ${url}`, then: 'half a download, or another version of it. Move it away and run this again: it is then fetched anew' }); return true;
}
// a raw file from its public source, once, held to its sha256 in raw.json (kit.py's fetch does the same; README.md, "Raw files"): the file's path. One that lies there
// already is held to it too
const seen = new Set();
export function fetched(url, to = path.join(RAW, path.basename(url)), { list = rawList() } = {}) {
  if (seen.has(to)) return to; if (there(url, to, { list })) { seen.add(to); return to; }
  const part = `${to}.${process.pid}.part`; fs.mkdirSync(path.dirname(to), { recursive: true });   // (two runs at once: each its own)
  try { execFileSync('curl', ['-sSfL', '-m', '600', '--retry', '3', '-o', part, url], { stdio: ['ignore', 'ignore', 'pipe'] }); } catch (e) { fs.rmSync(part, { force: true }); throw new Error(`${url} could not be fetched (offline?): ${String(e.stderr || e.message).trim().split('\n')[0]}`); }   // (this run's own half)
  held(url, fs.readFileSync(part), { list, what: `${url} is not the file it was`, then: `look at ${part} and at what the source says has changed; if it is right, put the new number there` });
  fs.renameSync(part, to); seen.add(to); return to;
}

// ====================================================== what was measured ==
// atoms: { n, x, y, z (Float32Array), el, name, res, seq, chain, b (plain arrays) }, hydrogens and water left out
const mk = () => ({ n: 0, x: [], y: [], z: [], el: [], name: [], res: [], seq: [], chain: [], b: [], het: [] });
export function readPDB(file) {
  const a = mk(); for (const l of fs.readFileSync(file, 'latin1').split('\n')) {
    if (l.startsWith('ENDMDL')) break; const het = l.startsWith('HETATM'); if (!het && !l.startsWith('ATOM')) continue;
    const el = (l.slice(76, 78).trim() || l.slice(12, 14).replace(/[^A-Z]/g, '')).toUpperCase(), res = l.slice(17, 20).trim(); if (el === 'H' || res === 'HOH') continue;
    if (l[16] !== ' ' && l[16] !== 'A') continue;
    a.x.push(+l.slice(30, 38)); a.y.push(+l.slice(38, 46)); a.z.push(+l.slice(46, 54)); a.el.push(el); a.name.push(l.slice(12, 16).trim()); a.res.push(res); a.seq.push(+l.slice(22, 26)); a.chain.push(l[21]); a.b.push(+l.slice(60, 66)); a.het.push(het); a.n++;
  }
  return a;
}
// chain: the authors' name of it (auth_asym_id), or label: true for the file's own
export function readCIF(file, { label = false } = {}) {
  const T = fs.readFileSync(file, 'latin1').split('\n'), a = mk(), cols = []; let i = T.findIndex(l => l.startsWith('_atom_site.')); for (; T[i].startsWith('_atom_site.'); i++) cols.push(T[i].trim().slice(11));
  const c = n => cols.indexOf(n), [X, Y, Z, E, N, R, S, C, B, M, G, A] = ['Cartn_x', 'Cartn_y', 'Cartn_z', 'type_symbol', 'label_atom_id', 'label_comp_id', label ? 'label_seq_id' : 'auth_seq_id', label ? 'label_asym_id' : 'auth_asym_id', 'B_iso_or_equiv', 'pdbx_PDB_model_num', 'group_PDB', 'label_alt_id'].map(c); let first = null;
  for (; i < T.length && !T[i].startsWith('#'); i++) {
    const f = T[i].match(/'[^']*'|"[^"]*"|\S+/g); if (!f || f.length < cols.length) continue; if (first === null) first = f[M]; if (M >= 0 && f[M] !== first) continue;
    const el = f[E].toUpperCase(); if (el === 'H' || el === 'D' || f[R] === 'HOH' || (A >= 0 && f[A] !== '.' && f[A] !== 'A')) continue;
    a.x.push(+f[X]); a.y.push(+f[Y]); a.z.push(+f[Z]); a.el.push(el); a.name.push(f[N].replace(/"/g, '')); a.res.push(f[R]); a.seq.push(+f[S]); a.chain.push(f[C]); a.b.push(+f[B]); a.het.push(f[G] === 'HETATM'); a.n++;
  }
  return a;
}
export const pick = (a, test) => { const o = mk(); for (let i = 0; i < a.n; i++) if (test(i, a)) { for (const k in o) if (k !== 'n') o[k].push(a[k][i]); o.n++; } return o; };
export const RADIUS = { C: 1.7, N: 1.55, O: 1.52, S: 1.8, P: 1.8, FE: 1.4, ZN: 1.4, MG: 1.3, CA: 1.7, NA: 1.6, CL: 1.75 };
// a glTF binary: [{ name, pos, idx, nrm?, uv?, material }], each in the file's own world (its nodes' transforms taken in)
export function readGLB(file, want = () => true) {
  const fd = fs.openSync(file, 'r'), hb = Buffer.alloc(20); fs.readSync(fd, hb, 0, 20, 0); const jl = hb.readUInt32LE(12), jb = Buffer.alloc(jl); fs.readSync(fd, jb, 0, jl, 20); const J = JSON.parse(jb.toString('utf8')), base = 20 + jl + 8, out = [];
  const CT = { 5120: Int8Array, 5121: Uint8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array }, NC = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };
  const acc = i => { const A = J.accessors[i], V = J.bufferViews[A.bufferView], C = CT[A.componentType], w = NC[A.type], st = V.byteStride && V.byteStride !== w * C.BYTES_PER_ELEMENT ? V.byteStride : 0, len = st ? st * A.count : A.count * w * C.BYTES_PER_ELEMENT, b = Buffer.alloc(len); fs.readSync(fd, b, 0, len, base + (V.byteOffset || 0) + (A.byteOffset || 0)); const ab = b.buffer.slice(b.byteOffset, b.byteOffset + len); if (!st) return new C(ab); const o = new C(A.count * w), d = new DataView(ab); for (let k = 0; k < A.count; k++) for (let q = 0; q < w; q++) o[k * w + q] = new C(ab.slice(k * st + q * C.BYTES_PER_ELEMENT, k * st + (q + 1) * C.BYTES_PER_ELEMENT))[0]; return o; };
  const mul = (a, b) => { const o = new Array(16).fill(0); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]; return o; }, I = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
  const local = n => { if (n.matrix) return n.matrix; const [x, y, z, w] = n.rotation || [0, 0, 0, 1], s = n.scale || [1, 1, 1], t = n.translation || [0, 0, 0]; return [(1 - 2 * (y * y + z * z)) * s[0], 2 * (x * y + z * w) * s[0], 2 * (x * z - y * w) * s[0], 0, 2 * (x * y - z * w) * s[1], (1 - 2 * (x * x + z * z)) * s[1], 2 * (y * z + x * w) * s[1], 0, 2 * (x * z + y * w) * s[2], 2 * (y * z - x * w) * s[2], (1 - 2 * (x * x + y * y)) * s[2], 0, ...t, 1]; };
  const walk = (i, M, up) => { const n = J.nodes[i], W = mul(M, local(n)), name = n.name || up; if (n.mesh !== undefined) for (const p of J.meshes[n.mesh].primitives) { const mat = p.material !== undefined ? J.materials[p.material] : null, id = { node: name, mesh: J.meshes[n.mesh].name, material: mat && mat.name }; if (!want(id)) continue; if (p.extensions && p.extensions.KHR_draco_mesh_compression) throw new Error('readGLB: draco'); const s = acc(p.attributes.POSITION), pos = new Float64Array(s.length); for (let k = 0; k < s.length; k += 3) for (let r = 0; r < 3; r++) pos[k + r] = W[r] * s[k] + W[4 + r] * s[k + 1] + W[8 + r] * s[k + 2] + W[12 + r]; out.push({ ...id, name, pos, idx: p.indices !== undefined ? Uint32Array.from(acc(p.indices)) : Uint32Array.from({ length: pos.length / 3 }, (e, k) => k), uv: p.attributes.TEXCOORD_0 !== undefined ? acc(p.attributes.TEXCOORD_0) : null, base: mat && mat.pbrMetallicRoughness && mat.pbrMetallicRoughness.baseColorFactor }); } for (const c of n.children || []) walk(c, W, name); };
  for (const r of J.scenes[J.scene || 0].nodes) walk(r, I, ''); fs.closeSync(fd); return out;
}

// ============================================================== surfaces ==
// a closed surface where a grid of numbers crosses `iso` (inside: above), by surface nets on the whole box. g: Float32Array, [nx,
// ny, nz], origin, cell. Normals from the grid's own slope
export function gridSurface(g, [nx, ny, nz], origin, cell, iso) {
  const id = new Int32Array(nx * ny * nz).fill(-1), P = [], N = [], T = [], at = (i, j, k) => g[i + nx * (j + ny * k)];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const o = i + nx * (j + ny * k), v = [g[o], g[o + 1], g[o + nx], g[o + nx + 1], g[o + nx * ny], g[o + nx * ny + 1], g[o + nx * ny + nx], g[o + nx * ny + nx + 1]]; let c = 0; for (let q = 0; q < 8; q++) if (v[q] > iso) c++; if (!c || c === 8) continue;
    let sx = 0, sy = 0, sz = 0, n = 0; for (let e = 0; e < 12; e++) { const ax = e >> 2, b = 1 << ax, r = e & 3, a = ax === 0 ? r << 1 : ax === 1 ? (r & 1) | ((r & 2) << 1) : r, d = a | b, va = v[a] - iso, vb = v[d] - iso; if ((va > 0) === (vb > 0)) continue; const t = va / (va - vb); sx += (a & 1) + (ax === 0 ? t : 0); sy += ((a >> 1) & 1) + (ax === 1 ? t : 0); sz += ((a >> 2) & 1) + (ax === 2 ? t : 0); n++; }
    const fx = sx / n, fy = sy / n, fz = sz / n; id[o] = P.length / 3; P.push(origin[0] + (i + fx) * cell, origin[1] + (j + fy) * cell, origin[2] + (k + fz) * cell);
    const L = (a, b, t) => a + (b - a) * t, dx = L(L(v[1] - v[0], v[3] - v[2], fy), L(v[5] - v[4], v[7] - v[6], fy), fz), dy = L(L(v[2] - v[0], v[3] - v[1], fx), L(v[6] - v[4], v[7] - v[5], fx), fz), dz = L(L(v[4] - v[0], v[5] - v[1], fx), L(v[6] - v[2], v[7] - v[3], fx), fy), l = Math.hypot(dx, dy, dz) || 1; N.push(-dx / l, -dy / l, -dz / l);
  }
  const quad = (a, b, c, d, f) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (f) T.push(a, b, c, a, c, d); else T.push(a, c, b, a, d, c); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const o = i + nx * (j + ny * k), s = g[o] > iso, X = 1, Y = nx, Z = nx * ny;
    if (s !== (g[o + X] > iso)) quad(id[o - Y - Z], id[o - Z], id[o], id[o - Y], s); if (s !== (g[o + Y] > iso)) quad(id[o - X - Z], id[o - X], id[o], id[o - Z], s); if (s !== (g[o + Z] > iso)) quad(id[o - X - Y], id[o - Y], id[o], id[o - X], s);
  }
  return F.mesh(P, T, { nrm: N });
}
// atoms' surface: each atom a soft ball, cell the grid's side and blur how soft (Angstrom): 1.0 and 1.1 show side chains, 2 and 2.4 a
// smooth body. col(i): linear colour of atom i, or null. Returns a mesh in the atoms' own Angstroms; mesh.near: the nearest atom of each point
// (a softer body than some 2.2 lies in places over 5.5 Angstrom from every atom, where col has no say and the mesh keeps its light grey: it is said, and far: true gives those points
// their nearest atoms' colour. Not by itself: models made before it would come out otherwise)
export function molecule(a, { cell = 1.2, blur = 1.3, iso = .42, col = null, grow = 0, far = false } = {}) {
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < a.n; i++) [a.x[i], a.y[i], a.z[i]].forEach((v, k) => { lo[k] = Math.min(lo[k], v); hi[k] = Math.max(hi[k], v); });
  const pad = 4 + 3 * blur, o = lo.map(v => v - pad), n = hi.map((v, k) => Math.ceil((v + pad - o[k]) / cell) + 1), g = new Float32Array(n[0] * n[1] * n[2]), s2 = 1 / (2 * blur * blur);
  for (let q = 0; q < a.n; q++) {
    const r0 = (RADIUS[a.el[q]] || 1.7) + grow, w = Math.exp(r0 * r0 * s2) * iso, R = Math.sqrt(Math.log(w / 1e-3) / s2), p = [a.x[q], a.y[q], a.z[q]], A = p.map((v, k) => Math.max(0, Math.ceil((v - R - o[k]) / cell))), B = p.map((v, k) => Math.min(n[k] - 1, Math.floor((v + R - o[k]) / cell)));
    for (let k = A[2]; k <= B[2]; k++) { const dz = o[2] + k * cell - p[2]; for (let j = A[1]; j <= B[1]; j++) { const dy = o[1] + j * cell - p[1], d0 = dz * dz + dy * dy; if (d0 > R * R) continue; const row = n[0] * (j + n[1] * k); for (let i = A[0]; i <= B[0]; i++) { const dx = o[0] + i * cell - p[0], d = d0 + dx * dx; if (d < R * R) g[row + i] += w * Math.exp(-d * s2); } } }
  }
  for (let i = 0; i < g.length; i++) g[i] = g[i] > 0 ? Math.log(g[i] / iso + 1e-6) : -14;   // (its logarithm runs straight through the surface)
  const m = gridSurface(g, n, o, cell, 0), N = m.pos.length / 3, H = new Map(), C = 4, key = (x, y, z) => Math.floor(x / C) + 4096 * (Math.floor(y / C) + 4096 * Math.floor(z / C)); for (let i = 0; i < a.n; i++) { const k = key(a.x[i], a.y[i], a.z[i]), l = H.get(k); if (l) l.push(i); else H.set(k, [i]); }
  m.near = new Int32Array(N); const lost = [];
  for (let v = 0; v < N; v++) { const p = F.at(m.pos, v); let b = 1e9, bi = 0; const cs = [0, 0, 0]; let W = 0; for (let e = -1; e < 2; e++) for (let f = -1; f < 2; f++) for (let h = -1; h < 2; h++) for (const i of H.get(key(p[0] + e * C, p[1] + f * C, p[2] + h * C)) || []) { const d = (p[0] - a.x[i]) ** 2 + (p[1] - a.y[i]) ** 2 + (p[2] - a.z[i]) ** 2; if (d < b) { b = d; bi = i; } if (col && d < 30) { const w = Math.exp(-d / 5), c = col(i); W += w; for (let k = 0; k < 3; k++) cs[k] += w * c[k]; } } m.near[v] = bi; if (col && W) for (let k = 0; k < 3; k++) m.col[3 * v + k] = cs[k] / W; else if (col) lost.push(v); }
  if (lost.length && !far) console.log(`  molecule: ${lost.length} of ${N} points lie over 5.5 Angstrom from every atom (blur ${blur}) and keep the mesh's light grey: far: true colours them too`);
  else for (const v of lost) {   // (rings of the atoms' boxes outwards until one is found, and one ring more: a box further on may hold a nearer one)
    const p = F.at(m.pos, v), q = p.map(x => Math.floor(x / C)), L = []; for (let R = 0, stop = 1e9; R <= stop && R < 64; R++) for (let e = -R; e <= R; e++) for (let f = -R; f <= R; f++) for (let h = -R; h <= R; h += Math.max(Math.abs(e), Math.abs(f)) === R ? 1 : 2 * R || 1) for (const i of H.get(q[0] + e + 4096 * (q[1] + f + 4096 * (q[2] + h))) || []) { L.push([(p[0] - a.x[i]) ** 2 + (p[1] - a.y[i]) ** 2 + (p[2] - a.z[i]) ** 2, i]); stop = Math.min(stop, R + 1); }
    if (!L.length) continue; const [b, bi] = L.reduce((x, y) => (y[0] < x[0] ? y : x)); let W = 0; const cs = [0, 0, 0]; for (const [d, i] of L) { const w = Math.exp((b - d) / 5), c = col(i); W += w; for (let k = 0; k < 3; k++) cs[k] += w * c[k]; }
    m.near[v] = bi; for (let k = 0; k < 3; k++) m.col[3 * v + k] = cs[k] / W;
  }
  return m;
}
// thinner (tris), its shade baked, ready to pack. reach: how far a hollow's walls shade each other; bvh: what else stands near (F.bvh([...]))
export function finish(m, { tris, reach, rays = 64, thick = 0, bvh, weight, sun = KEY, spread = 18, ground } = {}) {
  const o = tris && F.tris(m) > tris ? F.decimate(m, tris, weight) : m;
  F.light(o, { reach, rays, sun, spread, thick, bvh, ground }); return o;
}
export const place = (m0, { at = [0, 0, 0], scale = 1, center } = {}) => { const c = center || [0, 0, 0], m = { ...m0, pos: m0.pos.slice(), nrm: m0.nrm && m0.nrm.slice(), thick: m0.thick && m0.thick.slice() }; for (let i = 0; i < m.pos.length; i += 3) for (let k = 0; k < 3; k++) m.pos[i + k] = (m.pos[i + k] - c[k]) * scale + at[k]; if (m.thick) for (let i = 0; i < m.thick.length; i++) m.thick[i] *= scale; return m; };
// moved by a function of the place where that folds or creases (F.moved's normals look a small step along the old normal and turn round where a fold runs back)
export const bent = (m, fn) => { const o = F.moved(m, fn); delete o.nrm; return F.normals(o, true); };
