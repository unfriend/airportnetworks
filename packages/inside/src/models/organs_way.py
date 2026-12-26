"""Middle lines: the colon's, read off the atlas's, and the small bowel's, grown: a cord that lengthens in the room the other
organs leave, pushes itself aside and folds until the room is full. (Made here; a real bowel lies otherwise in everybody.)"""
from organs_base import *
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra

def middle(L, first, last, step=8.0, k=6):
    """The middle line of a tube of parts from the part `first` to the part `last`: rows x, y, z, half width, some `step` mm apart."""
    V, T = soup(L); q = np.round(V / 1.5).astype(int); u, inv = np.unique(q, axis=0, return_inverse=True); inv = inv.ravel(); P = np.zeros((len(u), 3)); np.add.at(P, inv, V); P /= np.bincount(inv)[:, None]; T = inv[T]
    e = np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]); _, j = cKDTree(P).query(P, k=7); e = np.concatenate([e, np.column_stack([np.repeat(np.arange(len(P)), 6), j[:, 1:].ravel()])]); w = np.linalg.norm(P[e[:, 0]] - P[e[:, 1]], axis=1) + 1e-6; keep = w < 14; e, w = e[keep], w[keep]
    G = coo_matrix((w, (e[:, 0], e[:, 1])), (len(P), len(P))).tocsr(); G = G.maximum(G.T); o = np.cumsum([0] + [len(p[1]) for p in L]); at = {p[0]: inv[o[i]:o[i + 1]] for i, p in enumerate(L)}
    a = at[next(n for n in at if first in n)]; b = P[at[next(n for n in at if last in n)]].mean(0); s0 = int(a[np.argmax(np.linalg.norm(P[a] - b, axis=1))]); g = dijkstra(G, directed=False, indices=s0); g[~np.isfinite(g)] = -1; C = []
    for s in np.arange(step / 2, g.max(), step):
        i = np.abs(g - s) < step * .9
        if i.sum() > 5: c = P[i].mean(0); C.append([*c, np.median(np.linalg.norm(P[i] - c, axis=1))])
    return evened(np.array(C), k)

def evened(C, k):
    C = C.copy()
    for _ in range(k): C[1:-1] = .25 * C[:-2] + .5 * C[1:-1] + .25 * C[2:]
    return C

def along(C, step):
    """A line of places (and what else its columns hold) evenly spaced."""
    s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(C[:, :3], axis=0), axis=1))]; n = max(int(round(s[-1] / step)), 2); t = np.linspace(0, s[-1], n + 1); return np.column_stack([np.interp(t, s, C[:, i]) for i in range(C.shape[1])])

@numba.njit(cache=True, fastmath=True)
def _push(P, cell, lo, dim, r, F_, skip):
    n = len(P); head = np.full((dim[0], dim[1], dim[2]), -1, np.int64); nxt = np.full(n, -1, np.int64); q = np.empty((n, 3), np.int64)
    for i in range(n):
        for k in range(3): q[i, k] = min(max(int((P[i, k] - lo[k]) / cell), 0), dim[k] - 1)
        nxt[i] = head[q[i, 0], q[i, 1], q[i, 2]]; head[q[i, 0], q[i, 1], q[i, 2]] = i
    for i in range(n):
        for x in range(max(q[i, 0] - 1, 0), min(q[i, 0] + 2, dim[0])):
            for y in range(max(q[i, 1] - 1, 0), min(q[i, 1] + 2, dim[1])):
                for z in range(max(q[i, 2] - 1, 0), min(q[i, 2] + 2, dim[2])):
                    j = head[x, y, z]
                    while j >= 0:
                        if abs(i - j) > skip:
                            dx = P[i, 0] - P[j, 0]; dy = P[i, 1] - P[j, 1]; dz = P[i, 2] - P[j, 2]; d = np.sqrt(dx * dx + dy * dy + dz * dz)
                            if d < r and d > 1e-6: f = (r - d) / d * .5; F_[i, 0] += dx * f; F_[i, 1] += dy * f; F_[i, 2] += dz * f
                        j = nxt[j]

def grown(start, end, room, r, length, seed=3, step=6.0, rounds=2200, soft=.12, fwd=0.0):
    """The bowel: from start to end, r its half width, inside room (a Grid: under 0 there is place). Its middle line, some `step` apart."""
    R = rng(seed); n = 30; t = np.linspace(0, 1, n)[:, None]; start, end = np.asarray(start, float), np.asarray(end, float); P = start * (1 - t) + end * t + R.normal(size=(n, 3)) * 6 * np.sin(np.pi * t); lo = room.lo; dim = np.ceil((room.hi - lo) / (2 * r)).astype(np.int64) + 1; L0 = np.linalg.norm(np.diff(P, axis=0), axis=1).sum(); W = room.g; GR = np.stack(np.gradient(ndi.gaussian_filter(W, 2.0)), -1); GR /= np.linalg.norm(GR, axis=-1, keepdims=True) + 1e-6
    for k in range(rounds):
        want = L0 + (length - L0) * min(1, k / (rounds * .75)); rest = want / (len(P) - 1)
        if rest > step * 1.3 or (k % 50 == 0 and k): P = along(P, step)[:, :3]; rest = want / (len(P) - 1)
        F_ = np.zeros_like(P); _push(P, 2.05 * r, lo, dim, 2.05 * r, F_, int(3.4 * r / step))
        d = np.diff(P, axis=0); l = np.linalg.norm(d, axis=1, keepdims=True) + 1e-9; s = d / l * (l - rest) * .45; F_[:-1] += s; F_[1:] -= s
        F_[1:-1] += soft * (P[:-2] + P[2:] - 2 * P[1:-1]); F_[2:-2] += soft * .6 * (.5 * (P[:-4] + P[4:]) - P[2:-2])
        q = np.clip(np.round((P - lo) / room.h).astype(int), 0, np.array(W.shape) - 1); v = W[q[:, 0], q[:, 1], q[:, 2]] + r * .95; F_ -= GR[q[:, 0], q[:, 1], q[:, 2]] * np.clip(v, 0, 10)[:, None] * .6
        F_[:, 2] += fwd   # (it lies against the front wall: gaps are at the back)
        F_ += R.normal(size=P.shape) * (.4 if k < rounds * .8 else 0); m = np.linalg.norm(F_, axis=1, keepdims=True); P += F_ * np.minimum(1, 3 / (m + 1e-6)) * .8; P[0] = start; P[-1] = end
    return evened(P, 3)
