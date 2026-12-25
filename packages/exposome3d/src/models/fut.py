"""Writes data/<name>.bin as the film layer's MODELS (tools/engine/e1_head.js) reads it ('FUT1'; src/models/lib.mjs is the same in node), straight from the sculpting kit's meshes (kit.py).

  from fut import write, load
  write('table', meshes={'cup': mesh or [finest, .. coarsest]}, arrays={'pos': np.int16 array}, images={'cloth': 'file.webp'}, meta={...})

A mesh is a kit.Mesh with pos, nrm, idx and in .at: col (n x 3, linear light), rough, ao (open sky, 0 to 1), key (how much of the key light arrives), thin (1: light comes
through from behind), kind (up to 4 bytes a corner, free for a set's shader: aKind), uv (n x 2, 0 to 1). What is missing: grey, .5, 1, 1, 0.
FX.solid reads it by MODELS.geo('<name>', '<mesh>', level).
"""
import gzip, json, os, struct
import numpy as np

DATA = os.environ.get('EXPO_DATA') or os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'data')
T = {'uint8': 'u8', 'int8': 's8', 'uint16': 'u16', 'int16': 's16', 'uint32': 'u32', 'float32': 'f32'}
KEY = np.array([-.62, .66, .58]) / np.linalg.norm([-.62, .66, .58])   # look.js's key light: the softbox, upper left behind you

def _oct(n):
    n = np.asarray(n, float); l = np.abs(n).sum(1, keepdims=True); l[l == 0] = 1; u = n[:, 0] / l[:, 0]; v = n[:, 1] / l[:, 0]; lo = n[:, 2] < 0
    a = (1 - np.abs(v)) * np.where(u >= 0, 1, -1); b = (1 - np.abs(u)) * np.where(v >= 0, 1, -1); u = np.where(lo, a, u); v = np.where(lo, b, v)
    return np.round(np.clip(np.stack([u, v], 1), -1, 1) * 32767).astype(np.int16)

def order(m):
    """The triangles in an order the graphics card likes, the corners as they come."""
    import meshoptimizer as mo
    i = np.ascontiguousarray(m.idx.astype(np.uint32).ravel()); o = np.zeros_like(i); mo.optimize_vertex_cache(o, i, len(i), len(m.pos)); _, first = np.unique(o, return_index=True); seq = o[np.sort(first)]; back = np.zeros(len(m.pos), np.int64); back[seq] = np.arange(len(seq))
    q = type(m)(m.pos[seq], back[o].reshape(-1, 3), m.nrm[seq]); q.at = {k: v[seq] for k, v in m.at.items()}; return q

def _mesh(m):
    m = order(m); n = len(m.pos); A = m.at; lo = m.pos.min(0).astype(float); size = m.pos.max(0) - lo; b8 = lambda v: np.clip(np.round(np.asarray(v, float) * 255), 0, 255).astype(np.uint8); g = lambda k, d: A.get(k, np.full(n, d, np.float32))
    P = np.round((m.pos - lo) / np.where(size > 0, size, 1) * 65535).astype(np.uint16); C = np.zeros((n, 4), np.uint8); C[:, :3] = b8(np.sqrt(np.clip(A.get('col', np.full((n, 3), .5)), 0, 1))); C[:, 3] = b8(g('rough', .5))
    B = np.stack([b8(g('ao', 1)), b8(g('key', 1)), b8(1 - g('thin', 0)), np.zeros(n, np.uint8)], 1); o = {'position': P, 'aN': _oct(m.nrm), 'aCol': C, 'aBake': B}
    if 'kind' in A: k = np.asarray(A['kind'], float).reshape(n, -1); K = np.zeros((n, 4), np.uint8); K[:, :k.shape[1]] = np.clip(np.round(k), 0, 255); o['aKind'] = K
    if 'uv' in A: o['aUv'] = np.round(np.clip(A['uv'], 0, 1) * 65535).astype(np.uint16)
    o['index'] = m.idx.ravel().astype(np.uint16 if n <= 65536 else np.uint32)
    return {'box': [lo.tolist(), size.tolist()], 'thickMax': 1, 'tris': len(m.idx)}, o

def write(name, meshes=None, arrays=None, images=None, meta=None, quiet=False):
    buf = bytearray(); head = {'meshes': {}, 'arrays': {}, 'images': {}, 'meta': meta or {}}; said = []
    def put(b):
        while len(buf) % 4: buf.append(0)
        at = len(buf); buf.extend(b); return at
    for k, L in (meshes or {}).items():
        head['meshes'][k] = []
        for i, m in enumerate(L if isinstance(L, (list, tuple)) else [L]):
            h, o = _mesh(m); h['arrays'] = {q: [put(a.tobytes()), int(a.size), T[a.dtype.name]] for q, a in o.items()}; head['meshes'][k].append(h); said.append(f"{k}{'/' + str(i) if i else ''}: {h['tris']} triangles, {len(gzip.compress(b''.join(a.tobytes() for a in o.values()), 6)) // 1024} kB")
    for k, a in (arrays or {}).items(): a = np.ascontiguousarray(a); head['arrays'][k] = [put(a.tobytes()), int(a.size), T[a.dtype.name]]; said.append(f'{k}: {a.size} {T[a.dtype.name]}, {len(gzip.compress(a.tobytes(), 6)) // 1024} kB')
    for k, f in (images or {}).items(): b = open(f, 'rb').read() if isinstance(f, str) else f; head['images'][k] = [put(b), len(b), 'image/png' if b[0] == 0x89 else 'image/jpeg' if b[0] == 0xff else 'image/avif' if b[4:8] == b'ftyp' else 'image/webp']; said.append(f'{k}: picture, {len(b) // 1024} kB')
    j = json.dumps(head, separators=(',', ':'), ensure_ascii=False).encode(); j += b' ' * (-(8 + len(j)) % 4)
    z = gzip.compress(b'FUT1' + struct.pack('<I', len(j)) + j + bytes(buf), 9, mtime=0); f = os.path.join(DATA, name + '.bin'); os.makedirs(os.path.dirname(f), exist_ok=True); open(f, 'wb').write(z)
    if not quiet: print('  ' + '\n  '.join(said)); print(f'data/{name}.bin: {len(z) // 1024} kB ({(len(j) + len(buf)) // 1024} open)', flush=True)

def load(name):
    d = gzip.decompress(open(os.path.join(DATA, name + '.bin'), 'rb').read()); n = struct.unpack('<I', d[4:8])[0]; h = json.loads(d[8:8 + n]); base = (8 + n + 3) // 4 * 4; R = {v: k for k, v in T.items()}
    return h['meta'], {k: np.frombuffer(d, R[t], c, base + o) for k, (o, c, t) in h['arrays'].items()}
