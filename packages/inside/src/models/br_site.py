"""Where the way enters the brain: the place on the giver's brain (packages/cdk5live, data/brain_hi.bin: fsaverage's folds), the branch's own frame there, and the skin's line along
the cut. Writes br_site.json, which every other brain model and the sets read. The giver's file is read where it lies, nothing of it is copied here."""
from br_grow import *
import json, struct
HERE = os.path.dirname(os.path.abspath(__file__)); GIVER = os.path.abspath(os.path.join(HERE, '..', '..', '..', 'cdk5live', 'data')); MM = 88.   # (the giver's unit, millimetres)
def cel(name): d = open(os.path.join(GIVER, name + '.bin'), 'rb').read(); n = struct.unpack('<I', d[4:8])[0]; return d, json.loads(d[8:8 + n]), 8 + n
@nb.njit(cache=True)
def _steps(b, n):
    o = np.zeros(n, np.int64); p = 0; hi = 0
    for i in range(n):
        q = int(b[p]); p += 1; c = q & 127; s = 7
        while q > 127: q = int(b[p]); p += 1; c |= (q & 127) << s; s += 7
        x = hi - (-((c + 1) // 2) if c & 1 else c // 2); o[i] = x
        if x >= hi: hi = x + 1
    return o
def giver(name, k):
    """one of the giver's meshes, in its own units (kit.py's pack read back)"""
    d, h, at = cel(name); m = h['meshes'][k]; n = m['n']; rd = lambda t, q: np.frombuffer(d, t, 4 * n, at + m[q]).reshape(-1, 4); P = rd(np.int16, 'p'); N = rd(np.int8, 'nr'); C = rd(np.uint8, 'co'); L = rd(np.uint8, 'l')
    M = Mesh(P[:, :3] / 32767 * m['s'] + np.array(m['c']), _steps(np.frombuffer(d, np.uint8, m['ib'], at + m['ix']), m['i']).reshape(-1, 3), norm(N[:, :3].astype(F))); M.set(col=(C[:, :3] / 255.) ** 2, ao=L[:, 0] / 255.); return M, h
def giver_array(name, k): d, h, at = cel(name); a = h['arrays'][k]; return np.frombuffer(d, np.dtype(a['t']), a['n'], at + a['o']).copy()
def bare(B):
    """the brain without the giver's vessels (they are painted red and blue)"""
    c = B.at['col']; v = (c[:, 0] > 2.6 * c[:, 1]) | (c[:, 2] > c[:, 0] * .8); f = B.idx[~v[B.idx].any(1)]; return pieces(Mesh(B.pos, f, B.nrm, ao=B.at['ao']), 400)
def ring(n, f):
    from scipy.sparse import coo_matrix, diags; e = np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]); e = np.concatenate([e, e[:, ::-1]]); A = coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (n, n)).tocsr(); A.data[:] = 1; d = np.asarray(A.sum(1)).ravel(); return diags(1 / np.maximum(d, 1)) @ A
if __name__ == '__main__':
    B, h = giver('brain_hi', 'brain'); G = bare(B); say('brain', B.tris, 'without vessels', G.tris); s = Scene([G]); L = ring(len(G.pos), G.idx); p = G.pos.astype(float)
    for _ in range(10): p = p + .6 * (L @ p - p); p = p - .62 * (L @ p - p)
    G = Mesh(p, G.idx); s = Scene([G]); up = np.array([0, 1, 0.]); C0 = np.array([.442, .702, -.019])
    def frame(C):
        i = np.linalg.norm(G.pos - C, axis=1) < 8 / MM; n = norm(G.nrm[i].mean(0).astype(float)); y = norm(up - n * (up @ n)); return np.stack([np.cross(y, n), y, n])
    def drop(C, R, x, y): O = C + (np.asarray(x)[:, None] * R[0] + np.asarray(y)[:, None] * R[1]) / MM + R[2] * .3; q = s.e.run(O.astype(F), np.broadcast_to(-R[2], O.shape).astype(F).copy(), query='DISTANCE'); return (.3 - q.astype(float)) * MM
    C = C0
    for dx, dy in ((-2.6, 3.0), (0, 0), (0, 0)): R = frame(C); C = C + (dx * R[0] + dy * R[1]) / MM; C = C + R[2] * drop(C, R, [0.], [0.])[0] / MM
    x = np.arange(-7, 7.01, .1); z = drop(C, R, x, x * 0); from_ = np.polynomial.chebyshev.Chebyshev.fit(x, z, 9); zz = from_(x); zz -= np.interp(0, x, zz); print('skin along the cut', np.abs(z - z[70] - zz).max().round(3), 'mm off the smooth line'); print(np.stack([x, zz], 1)[::10].round(2).tolist())
    y = np.arange(-6, 6.1, 1); print('across', drop(C, R, y * 0, y).round(2).tolist()); inv = lambda p: [round(float(v), 1) for v in (-p[0] * MM, p[2] * MM - 18, p[1] * MM + 8)]
    json.dump({'site': C.round(6).tolist(), 'frame': R.round(6).tolist(), 'mm': MM, 'mni': inv(C), 'x0': -7., 'dx': .1, 'crown': zz.round(4).tolist()}, open(os.path.join(HERE, 'br_site.json'), 'w')); print('SITE', C.round(4), 'near MNI', inv(C), '\nframe', R.round(3).tolist())
