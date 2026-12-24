"""Helpers of relay.py: how much of the light round it each ball (an atom, or a few) sees past the others, the atoms' sizes, and one set of points laid onto another."""
import numba
import numpy as np
from scipy.spatial import cKDTree

VDW = {'C': .170, 'N': .155, 'O': .150, 'P': .185}   # nm
def fit(A, B): a, b = A.mean(0), B.mean(0); u, _, vt = np.linalg.svd((A - a).T @ (B - b)); d = np.sign(np.linalg.det(vt.T @ u.T)); Q = vt.T @ np.diag([1, 1, d]) @ u.T; return Q, b - Q @ a
@numba.njit(parallel=True, cache=True, fastmath=True)
def open_balls(X, r, nb, ns, D, reach, Y, s, key):
    """How open each ball lies (share of its own open half, about), which way, and how much of the key light reaches it."""
    n = len(X); ao = np.zeros(n, np.float32); bent = np.zeros((n, 3), np.float32); kv = np.zeros(n, np.float32)
    for i in numba.prange(n):
        a, b = ns[i], ns[i + 1]
        for k in range(len(D) + 9):
            if k < len(D): dx, dy, dz = D[k]
            else: j = k - len(D); dx = key[0] + .10 * (j % 3 - 1); dy = key[1] + .10 * (j // 3 - 1); dz = key[2]; l = (dx * dx + dy * dy + dz * dz) ** .5; dx /= l; dy /= l; dz /= l
            ox = X[i, 0] + dx * r[i]; oy = X[i, 1] + dy * r[i]; oz = X[i, 2] + dz * r[i]; hit = False
            for q in range(a, b):
                m = nb[q]; wx = Y[m, 0] - ox; wy = Y[m, 1] - oy; wz = Y[m, 2] - oz; l2 = wx * wx + wy * wy + wz * wz; R2 = s[m] * s[m]
                if l2 < R2 * .97: hit = True; break
                t = wx * dx + wy * dy + wz * dz
                if t > 0 and t < reach and l2 - t * t < R2: hit = True; break
            if not hit:
                if k < len(D): ao[i] += 1; bent[i, 0] += dx; bent[i, 1] += dy; bent[i, 2] += dz
                else: kv[i] += 1
    return ao * 2 / len(D), bent * 3 / len(D), kv / 9
def bake_balls(X, r, key, reach=2.4, rays=160, others=None):
    Y = X if others is None else np.concatenate([X, others[0]]); s = r if others is None else np.concatenate([r, others[1]])
    T = cKDTree(Y); N = T.query_ball_point(X, reach + .4); N = [[j for j in q if j != i] for i, q in enumerate(N)]; ns = np.cumsum([0] + [len(q) for q in N]); nb = np.concatenate([np.array(q, np.int64) for q in N]) if ns[-1] else np.zeros(0, np.int64)
    K = np.arange(rays) + .5; ph = np.arccos(1 - 2 * K / rays); th = np.pi * (1 + 5 ** .5) * K; D = np.stack([np.cos(th) * np.sin(ph), np.sin(th) * np.sin(ph), np.cos(ph)], 1)
    return open_balls(X.astype(np.float64), r.astype(np.float64), nb, ns, D, reach, Y.astype(np.float64), s.astype(np.float64), np.asarray(key, float))
