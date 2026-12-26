"""The measured heart of packages/muscle (after Rodero et al. 2021, CC BY 4.0): read from its own model file, set where the atlas's heart lies."""
from organs_base import *
from organs_base import _bs
def cols(u, n, c, run=True):
    u = np.asarray(u).ravel().view(np.uint8); o = np.zeros((n, c), np.int64)
    for k in range(c): z = u[2 * k * n:2 * k * n + n].astype(np.int64) | (u[2 * k * n + n:2 * k * n + 2 * n].astype(np.int64) << 8); d = (z >> 1) ^ -(z & 1); o[:, k] = np.cumsum(d) if run else d
    return o
def index(u, m):
    u = np.asarray(u).ravel().view(np.uint8); v = u[:m].astype(np.int64) | (u[m:2 * m].astype(np.int64) << 8); return np.where(v == 0, 0, 0) + (np.cumsum(v == 0) - (v == 0)) - v
def raw():
    """Its file: meta, arrays, pictures (bytes)."""
    d = gzip.decompress(open(os.path.join(PK, 'muscle/data/heart.bin'), 'rb').read()); n = struct.unpack('<I', d[4:8])[0]; h = json.loads(d[8:8 + n]); b = (8 + n + 3) // 4 * 4
    return h['meta'], {k: np.frombuffer(d, 'u1' if t[0] == 'u' else 'i1', c, b + o) for k, (o, c, t) in h['arrays'].items() if t == 'u8'}, {k: d[b + v[0]:b + v[0] + v[1]] for k, v in h['images'].items()}
def measured(name='ext'):
    """The outer skin at rest: P (mm: x to the right heart, y out of its cut, z from the tip to the base), T, uv, b (open, sun, vessel 0..1), Q (its beat at the points: squeeze x y z, twist in degrees, atria x y z), the pictures."""
    m, A, I = raw(); D = m[name]; n = D['n']; P = cols(A[name + '_p'], n, 3) * m['q'] + np.array(m['p0']); T = index(A[name + '_i'], 3 * D['tris']).reshape(-1, 3); uv = cols(A[name + '_uv'], n, 2) / m['uvq']; b = A[name + '_b'].reshape(D['cols'], n).T / 63.0 if True else 0
    nx, ny, nz = m['beat']['dim']; Q = cols(A['beat'], nx * ny * nz, 7, False).reshape(nx, ny, nz, 7).cumsum(2).cumsum(1).cumsum(0) * m['beat']['step']; Q = Q.astype(F); lo = np.array(m['beat']['lo'], float); X = P.astype(F); q = np.stack([_bs(np.pad(np.ascontiguousarray(Q[..., c]), 2, mode='edge'), X, lo - 2 * m['beat']['cell'], float(m['beat']['cell']), 0.0) for c in range(7)], 1)
    return P, T, uv, b, q, I, m
SIZE = {'w': .85, 'm': .92}; MIDDLE = {'w': (43, 1224, 21), 'm': (36, 1368, 45)}   # (where the middle of its chambers lies in the figure, mm: the atlas's, a few mm further to the front)
def placed(k):
    """That heart's millimetres into the figure's: M (its turn and size), t. Its tip points left, down and forward, as in the atlas; its right chamber lies in front."""
    z = norm(np.array([-.60, .70, -.40])); y = norm(np.array([0, 0, 1.0]) - z * z[2]); x = np.cross(y, z); r = np.radians(14); y, x = y * np.cos(r) + x * np.sin(r), x * np.cos(r) - y * np.sin(r)
    M = np.column_stack([x, y, z]) * SIZE[k]; return M, np.array(MIDDLE[k]) - M @ np.array([6.0, 8.0, 44.0])
if __name__ == '__main__':
    from PIL import Image; import io
    P, T, uv, b, q, I, m = measured(); say(P.min(0), P.max(0), uv.min(0), uv.max(0), b.min(0), b.max(0), 'beat', np.abs(q).max(0)); im = Image.open(io.BytesIO(I['extCol'])).convert('RGB'); say(im.size, Image.open(io.BytesIO(I['extHgt'])).mode); im.save(LOOK + '/extCol.png'); a = np.asarray(im) / 255.0; u = np.clip((uv * [im.size[0], im.size[1]]).astype(int), 0, np.array(im.size) - 1); C = (a[u[:, 1], u[:, 0]] ** 2).astype(F); M = Mesh(P.astype(F), T, col=C).smooth() if hasattr(Mesh, 'smooth') else Mesh(P.astype(F), T, col=C)
    for i, c in enumerate([(0, 1, 0), (1, 0, 0), (0, 0, 1)]): look([(M, None)], f'h{i}.png', cam=c, up=(0, 0, 1) if i < 2 else (0, 1, 0), size=(500, 500), high=130)
    from itertools import product
    im = Image.new('RGB', (1500, 500)); [im.paste(Image.open(f'{LOOK}/h{i}.png'), (500 * i, 0)) for i in range(3)]; im.save(LOOK + '/heart0.jpg')
