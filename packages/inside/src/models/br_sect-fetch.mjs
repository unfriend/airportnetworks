// The section br_sect.py lays under the gold branches, cut out of the published volume (its source and licence: that script's first lines), 44 micrometres wide, three layers:
// the micrograph (6 nm a point), who is who (12 nm) and the membranes (12 nm), as $BR_WORK/em_pic.npy, em_who.npy and em_mem.npy (some 120 MB; three to six minutes, 1.5 GB over the
// line). Cut by pieces: each layer as it is written is held to its sha256 in raw.json, as a file fetched whole is; one that is there already and right is not fetched again.
//   [BR_WORK=<folder>] node packages/inside/src/models/br_sect-fetch.mjs       (Python with Pillow opens the pictures: $BR_PY, else python3; behind a proxy NODE_USE_ENV_PROXY=1)
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { spawn } from 'node:child_process';
import { held, there } from '../../../../tools/forms/models.mjs';
const WORK = process.env.BR_WORK || '/tmp/br-work', SECT = 1148, BOX = [27.6, 46.1, 22];   // (which section, its middle and half its width in the release, micrometres: as in br_sect.py)
const G = 'https://storage.googleapis.com/neuroglancer-public-data/kasthuri2011/', B = 'https://bossdb-open-data.s3.amazonaws.com/kasthuri2015/em/';
const [cx, cy, h] = BOX, box = [cx - h, cx + h, cy - h, cy + h].map(v => Math.trunc(v / .012));
async function get(u) {   // (a place the release has nothing for: null; one that cannot be had: an error, never a hole that looks like tissue)
  let why; for (let n = 0; n < 5; n++) try { const r = await fetch(u, { headers: { 'accept-encoding': 'identity' }, signal: AbortSignal.timeout(60000) }); if (r.status === 403 || r.status === 404) return null; if (!r.ok) throw new Error(r.status); const d = Buffer.from(await r.arrayBuffer()); return d[0] === 0x1f && d[1] === 0x8b ? zlib.gunzipSync(d) : d; } catch (e) { why = e; await new Promise(f => setTimeout(f, 500 * (n + 1))); }
  throw new Error(`${u} could not be fetched (offline?): ${why && (why.cause || why).message}`);
}
// a picture's one slice: the tiles stand under one another in it, sy rows each
function opener() {
  const p = spawn(process.env.BR_PY || 'python3', ['-I', '-c', 'import sys, io, struct\nfrom PIL import Image\ni, o = sys.stdin.buffer, sys.stdout.buffer\nwhile True:\n    q = i.read(12)\n    if len(q) < 12: break\n    n, y, sy = struct.unpack("<3I", q); m = Image.open(io.BytesIO(i.read(n))).convert("L"); o.write(m.tobytes()[y * m.width:(y + sy) * m.width]); o.flush()'], { stdio: ['pipe', 'pipe', 'inherit'] });
  const wait = []; let got = Buffer.alloc(0), over = null; const fail = e => { over = e; wait.splice(0).forEach(w => w.no(e)); };
  p.on('error', fail); p.on('exit', c => fail(new Error(`the opener of pictures ended (${c}): Python with Pillow?`))); p.stdin.on('error', () => {});
  p.stdout.on('data', d => { got = Buffer.concat([got, d]); while (wait.length && got.length >= wait[0].n) { const w = wait.shift(); w.yes(got.subarray(0, w.n)); got = got.subarray(w.n); } });
  return { open: (d, sx, sy, z) => new Promise((yes, no) => { if (over) return no(over); const q = Buffer.alloc(12); q.writeUInt32LE(d.length, 0); q.writeUInt32LE(z * sy, 4); q.writeUInt32LE(sy, 8); wait.push({ n: sx * sy, yes, no }); p.stdin.write(q); p.stdin.write(d); }), end: () => p.stdin.end() };
}
function words(d, sx, sy, zz) {   // (the release's own packing of labels: blocks of 8 with a table each)
  const w = new Uint32Array(d.buffer.slice(d.byteOffset, d.byteOffset + (d.length & ~3))), out = new Uint32Array(sx * sy), base = w[0], gx = sx + 7 >> 3, gy = sy + 7 >> 3, bz = zz >> 3, z = zz & 7;
  for (let by = 0; by < gy; by++) for (let bx = 0; bx < gx; bx++) {
    const q = base + 2 * (bx + gx * (by + gy * bz)), tab = base + (w[q] & 0xffffff), bits = w[q] >>> 24, val = base + w[q + 1];
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const X = bx * 8 + x, Y = by * 8 + y; if (X >= sx || Y >= sy) continue; const o = (x + 8 * (y + 8 * z)) * bits; out[Y * sx + X] = w[tab + 2 * (bits ? w[val + (o >>> 5)] >>> (o & 31) & 2 ** bits - 1 : 0)]; }
  }
  return out;
}
const npy = (a, type, hi, wi) => { let s = `{'descr': '${type}', 'fortran_order': False, 'shape': (${hi}, ${wi}), }`; s += ' '.repeat(63 - (10 + s.length) % 64) + '\n'; const q = Buffer.alloc(10); q.write('\x93NUMPY\x01\x00', 'latin1'); q.writeUInt16LE(s.length, 8); return Buffer.concat([q, Buffer.from(s, 'latin1'), Buffer.from(a.buffer, a.byteOffset, a.byteLength)]); };
async function layer(name, say, root, key, [x0, x1, y0, y1], n, zn, type, many, one) {
  const to = path.join(WORK, name), url = `${root.slice(0, -1)}#section-${SECT}-${key}nm-${x0}-${x1}-${y0}-${y1}`; if (there(url, to)) { console.log(`${say}: there already`); return; }
  const S = JSON.parse(await get(root + 'info')).scales.find(s => s.key.startsWith(key)), [W, H, D] = S.size, w = x1 - x0, out = new (type === '<u4' ? Uint32Array : Uint8Array)(w * (y1 - y0)), cz = Math.floor(SECT / zn) * zn, ez = Math.min(cz + zn, D), jobs = [];
  for (let a = Math.max(0, x0) - Math.max(0, x0) % n; a <= x1 && a < W; a += n) for (let c = Math.max(0, y0) - Math.max(0, y0) % n; c <= y1 && c < H; c += n) jobs.push([a, c]);
  let at = 0, none = 0; const all = jobs.length; await Promise.all(Array.from({ length: many }, async () => {
    while (at < all) {
      const [a, c] = jobs[at++], e = Math.min(a + n, W), f = Math.min(c + n, H), d = await get(`${root}${S.key}/${a}-${e}_${c}-${f}_${cz}-${ez}`); if (!d) { none++; continue; } const q = await one(d, e - a, f - c, SECT - cz);
      for (let y = Math.max(c, y0); y < Math.min(f, y1); y++) { const l = Math.max(a, x0), r = Math.min(e, x1); if (r > l) out.set(q.subarray((y - c) * (e - a) + l - a, (y - c) * (e - a) + r - a), (y - y0) * w + l - x0); }
    }
  }));
  const b = npy(out, type, y1 - y0, w); held(url, b); fs.writeFileSync(to, b); console.log(`${say}: ${w} x ${y1 - y0}, ${all} pieces${none ? `, ${none} of them empty` : ''}`);
}
fs.mkdirSync(WORK, { recursive: true }); const P = opener();
try {
  await layer('em_pic.npy', 'the picture', G + 'image_color_corrected/', '6_6', box.map(v => 2 * v), 64, 64, '|u1', 16, P.open);
  await layer('em_who.npy', 'who is who', G + 'ground_truth/', '12_12', box, 64, 64, '<u4', 16, words);
  await layer('em_mem.npy', 'the membranes', B + 'mem_cv_v1/', '12', box, 512, 16, '|u1', 4, (d, sx, sy, z) => d.subarray(z * sx * sy, (z + 1) * sx * sy));
} finally { P.end(); }
