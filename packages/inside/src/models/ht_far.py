"""The net of the heart's cells with few triangles, for the pieces that stand round it (sets/ht_wall.js): data/ht_far.bin.
    node tools/forms/python.mjs packages/inside/src/models/ht_far.py        half a minute, after models/ht_net.py
Only corners' numbers: the corners themselves are the net's own (data/ht_net.bin), so a cell keeps its shape, its seams and its stripes. What no eye above it sees is left out."""
import os, sys; sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../tools/forms'))
from kit import *
meta, A = film_read(data_file(__file__, 'ht_net')); n = meta['corners']; q = meta['q']; col = lambda a, c, t: np.cumsum(a.reshape(c, n).astype(np.int64), 1).T.astype(t)
P = col(A['p'], 3, np.int16).astype(F) * q; S = col(A['s'], 4, np.int16); X9 = col(A['p'], 3, np.int16)[:, 0]; S[:, 0] += X9; S[:, 1:3] = X9[:, None] - S[:, 1:3]; S = S.astype(F); N = col(A['n'], 4, np.int8).astype(F) / 127; B = col(A['b'], 4, np.uint8).astype(F) / 255
h = A['i'].astype(np.int64); I = np.zeros(len(h), np.int64); top = 0
for i, v in enumerate(h.tolist()):
    k = top - v; I[i] = k; top += k == top
I = I.reshape(-1, 3); T = P[I]; say('the net', len(I), 'triangles', n, 'corners', P.min(0), P.max(0))
# seen from above: rays straight down, a few a triangle's breadth, and from two slants
sc = Scene([Mesh(P, I)]); X, Y = meta['size']; g = np.stack(np.meshgrid(np.arange(-X, X, 1.6), np.arange(-Y, Y, 1.6), indexing='ij'), -1).reshape(-1, 2).astype(F); seen = np.zeros(len(I), bool)
for d in ((0, 0, -1), (.42, 0, -.9), (-.42, 0, -.9), (0, .42, -.9), (0, -.42, -.9)):
    d = np.array(d, F) / np.linalg.norm(d); o = np.c_[g, np.zeros(len(g), F)] - d * 80; r = sc.e.run(o.astype(F), np.broadcast_to(d, o.shape).copy().astype(F), query='INTERSECT', output=1); p = r['primID'].astype(np.int64); seen[p[p >= 0]] = True
J = I[seen]; say('seen', len(J)); e = float(np.ptp(P, 0).max()); at = np.c_[N[:, :3], S[:, 1:3] * q / 30.].astype(F); out = {}
for name, count, tol in (('near', 60000, .7), ('far', 15000, 2.4)):
    o = np.zeros(J.size, np.uint32); k = simplify_attr(o, J.astype(np.uint32).ravel(), P, at, [tol / e * .5] * 3 + [tol / e * 1.] * 2, 3 * count, tol * 3 / e); L = o[:k].reshape(-1, 3).astype(np.int64)
    r = L.argmin(1); L = np.stack([L[np.arange(len(L)), (r + c) % 3] for c in range(3)], 1); L = L[np.lexsort((L[:, 1], L[:, 0]))]; z = lambda v: np.where(v >= 0, 2 * v, -2 * v - 1); say(name, len(L), 'triangles'); out[name] = np.r_[np.diff(L[:, 0], prepend=0), z(L[:, 1] - L[:, 0]), z(L[:, 2] - L[:, 0])]     # (the first corner as its step from the last triangle's, the others as theirs from it)
film(data_file(__file__, 'ht_far'), arrays={k: v.astype(np.uint32) for k, v in out.items()}, meta={'tris': {k: len(v) // 3 for k, v in out.items()}})
