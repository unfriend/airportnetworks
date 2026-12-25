# Fine folds for the clothes the two friends wear (hall-two.py): a garment as the crowd's solver laid it, cut four times finer and let go again: it remembers how long its
# threads are at rest (the garment as it was cut, on a body with its arms out), so where the pose presses it together it buckles, and where it hangs it hangs. Position based
# dynamics (Mueller and others 2007). Nothing random but a breath of unevenness from a fixed seed. Lengths: metres.
import numpy as np, numba as nb
from scipy.spatial import cKDTree


def normals(v, f):
    n = np.zeros_like(v); c = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]])
    for k in range(3): np.add.at(n, f[:, k], c)
    return n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-20)


def edges(f):
    e = np.sort(np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]), 1); u, inv, cnt = np.unique(e, axis=0, return_inverse=True, return_counts=True); return u, inv.ravel(), cnt


# every triangle into four, Loop's points (open edges as curves); A: more columns that go along
def loop(v, f, A=()):
    u, inv, cnt = edges(f); n, m = len(v), len(f); opp = np.concatenate([f[:, 2], f[:, 0], f[:, 1]]); mid = (v[u[:, 0]] + v[u[:, 1]]) / 2; s = np.zeros_like(mid); np.add.at(s, inv, v[opp]); inner = cnt == 2
    e = np.where(inner[:, None], .75 * mid + .125 * s, mid); deg = np.bincount(u[inner].ravel(), minlength=n) if inner.any() else np.zeros(n); N = np.zeros_like(v); D = np.zeros(n)
    for a, b in ((0, 1), (1, 0)): np.add.at(N, u[:, a], v[u[:, b]]); np.add.at(D, u[:, a], 1)
    B = np.zeros_like(v); BD = np.zeros(n); r = u[~inner]
    for a, b in ((0, 1), (1, 0)): np.add.at(B, r[:, a], v[r[:, b]]); np.add.at(BD, r[:, a], 1)
    k = np.where(D > 3, 3 / (8 * np.maximum(D, 1)), 3 / 16)[:, None]; w = v * (1 - k * D[:, None]) + k * N; rim = BD == 2; w[rim] = .75 * v[rim] + .125 * B[rim]; w[BD > 2] = v[BD > 2]
    E = inv.reshape(3, m).T + n; F = np.concatenate([np.stack([f[:, 0], E[:, 0], E[:, 2]], 1), np.stack([f[:, 1], E[:, 1], E[:, 0]], 1), np.stack([f[:, 2], E[:, 2], E[:, 1]], 1), E])
    return np.concatenate([w, e]), F, [np.concatenate([a, (a[u[:, 0]] + a[u[:, 1]]) / 2]) for a in A]


@nb.njit(cache=True, fastmath=True)
def _run(X, V, S, E, L, K, hit, P, N, gap, g, damp, pull, rounds, rub):
    n, m = len(X), len(E)
    for i in range(n):
        for k in range(3):
            v = (X[i, k] - V[i, k]) * damp; V[i, k] = X[i, k]; X[i, k] += v
        X[i, 1] -= g
    for r in range(rounds):
        for e in range(m):
            a, b = E[e, 0], E[e, 1]; dx = X[b, 0] - X[a, 0]; dy = X[b, 1] - X[a, 1]; dz = X[b, 2] - X[a, 2]; d = (dx * dx + dy * dy + dz * dz) ** .5 + 1e-12; k = .5 * K[e] * (d - L[e]) / d
            X[a, 0] += dx * k; X[a, 1] += dy * k; X[a, 2] += dz * k; X[b, 0] -= dx * k; X[b, 1] -= dy * k; X[b, 2] -= dz * k
        for i in range(n):
            h = hit[i]; d = (X[i, 0] - P[h, 0]) * N[h, 0] + (X[i, 1] - P[h, 1]) * N[h, 1] + (X[i, 2] - P[h, 2]) * N[h, 2]
            if d < gap[i] and d > -.05:
                for k in range(3): t = N[h, k] * (gap[i] - d); X[i, k] += t; V[i, k] += t; V[i, k] += (X[i, k] - V[i, k]) * rub
    for i in range(n):
        for k in range(3): X[i, k] += (S[i, k] - X[i, k]) * pull[i]


# v: as it lies, rest: as it was cut, f; on: (points, normals) of what is under it. ease: how much longer its threads are; bend: 0 to 1
def folded(v, rest, f, on, ease=1.02, bend=.12, gap=.004, steps=260, pull=.004, g=.0006, rounds=5, hold=None, seed=1, sewn=.02, stiff=None):   # stiff: 0 to 1, where the cloth keeps the shape it lies in (hems, cuffs, seams)
    X = v.copy(); X += (np.random.default_rng(seed).random(X.shape) - .5) * .0016; V = X.copy(); u, inv, cnt = edges(f); L = np.linalg.norm(rest[u[:, 0]] - rest[u[:, 1]], axis=1) * ease; now = np.linalg.norm(v[u[:, 0]] - v[u[:, 1]], axis=1)
    L = np.clip(L, now * .94, now * 1.22)   # (a thread the pose has crushed to nothing does not burst out)
    m = len(f); opp = np.concatenate([f[:, 2], f[:, 0], f[:, 1]]); o = np.argsort(inv, kind='stable'); st = np.concatenate([[0], np.cumsum(cnt)[:-1]]); two = cnt == 2; B = np.stack([opp[o[st[two]]], opp[o[st[two] + 1]]], 1); LB = np.linalg.norm(rest[B[:, 0]] - rest[B[:, 1]], axis=1) * ease; nb_ = np.linalg.norm(v[B[:, 0]] - v[B[:, 1]], axis=1); LB = np.clip(LB, nb_ * .94, nb_ * 1.22)
    kb = np.full(len(B), bend)
    if stiff is not None: h = lambda e: stiff[e].max(1); a = h(u); L = L * (1 - a) + now * a; a = h(B); LB = LB * (1 - a) + nb_ * a; kb = kb * (1 - a) + .6 * a
    E = np.concatenate([u, B]); LL = np.concatenate([L, LB]); K = np.concatenate([np.full(len(u), .95), kb]); q = np.random.default_rng(seed + 1).permutation(len(E)); E, LL, K = E[q].astype(np.int64), LL[q], K[q]
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    c = connected_components(coo_matrix((np.ones(len(u)), (u[:, 0], u[:, 1])), (len(v), len(v))))[1]; rim = np.unique(u[cnt == 1])   # pieces of one garment that touch are sewn together
    for q in np.unique(c):
        i = rim[c[rim] == q]; j = np.flatnonzero(c != q)
        if len(i) and len(j): d, k = cKDTree(v[j]).query(v[i]); w = d < sewn; E = np.concatenate([E, np.stack([i[w], j[k[w]]], 1)]); LL = np.concatenate([LL, d[w] * .7]); K = np.concatenate([K, np.ones(w.sum())])
    P, N = on; T = cKDTree(P); d0, h = T.query(X); s0 = ((X - P[h]) * N[h]).sum(1); G = np.minimum(gap, np.maximum(s0, .0015)); X = X if stiff is None else X + (v - X) * stiff[:, None]; V = X.copy(); p = np.full(len(X), pull) if hold is None else pull + hold
    for s in range(steps):
        if s % 6 == 0: h = T.query(X, workers=4)[1]
        _run(X, V, v, E, LL, K, h, P, N, G, g, .95 if s < steps * .75 else .8, p, rounds, .5)
    return X


# to and fro (Taubin), so that nothing shrinks
def combed(v, f, times=2, a=.5, b=-.53):
    u, _, cnt = edges(f); n = len(v); rim = np.zeros(n, bool); rim[u[cnt == 1].ravel()] = True; use = ~(rim[u[:, 0]] ^ rim[u[:, 1]]) | True
    D = np.zeros(n); i, j = u[:, 0], u[:, 1]; wi = np.where(rim[i] & ~rim[j], 0, 1); wj = np.where(rim[j] & ~rim[i], 0, 1); np.add.at(D, i, wi); np.add.at(D, j, wj); D = np.maximum(D, 1)[:, None]; v = v.copy()
    for _ in range(times):
        for w in (a, b): s = np.zeros_like(v); np.add.at(s, i, v[j] * wi[:, None]); np.add.at(s, j, v[i] * wj[:, None]); v = v + w * (s / D - v)
    return v


# an open edge turned in: a hem of so many metres, laid behind the cloth, so that an edge has a thickness
def hemmed(v, f, A, depth=.012, thick=.0028):
    u, inv, cnt = edges(f); m = len(f); he = np.stack([np.concatenate([f[:, 0], f[:, 1], f[:, 2]]), np.concatenate([f[:, 1], f[:, 2], f[:, 0]])], 1); b = he[cnt[inv] == 1]; nr = normals(v, f); ids = np.unique(b); at = -np.ones(len(v), int); at[ids] = np.arange(len(ids)); inw = np.zeros((len(ids), 3)); c = v[b[:, 1]] - v[b[:, 0]]
    d = np.cross(nr[b[:, 0]], c); np.add.at(inw, at[b[:, 0]], d); np.add.at(inw, at[b[:, 1]], d); inw /= np.maximum(np.linalg.norm(inw, axis=1, keepdims=True), 1e-12); n0, k = len(v), len(ids); p = v[ids]; N = nr[ids]
    r1, r2 = p - N * thick * .6 - inw * thick * .35, p - N * thick + inw * depth; V = np.concatenate([v, r1, r2]); a, c = b[:, 0], b[:, 1]; i, j = at[a], at[c]; q = lambda w, x, y, z: [np.stack([w, x, y], 1), np.stack([w, y, z], 1)]
    F = np.concatenate([f] + q(c, a, n0 + i, n0 + j) + q(n0 + j, n0 + i, n0 + k + i, n0 + k + j)); return V, F, [np.concatenate([x, x[ids], x[ids]]) for x in A]


# what lies where s is above nought, cut clean through its triangles; then the points of the cut's edge, run by run in order (longest first)
def sliced(v, f, s, A=()):
    s = np.where(np.abs(s) < 1e-7, 1e-7, s); u, inv, _ = edges(f); m = len(f); x = (s[u[:, 0]] > 0) != (s[u[:, 1]] > 0); at = -np.ones(len(u), int); at[x] = len(v) + np.arange(x.sum()); a, b = u[x].T; t = (s[a] / (s[a] - s[b])); mix = lambda q: q[a] + (q[b] - q[a]) * (t[:, None] if q.ndim > 1 else t); V = np.concatenate([v, mix(v)]); E = at[inv.reshape(3, m).T]; up = s[f] > 0; k = up.sum(1); F = [f[k == 3]]
    for j in range(3):
        i, c, d = j, (j + 1) % 3, (j + 2) % 3; w = (k == 1) & up[:, i]; F.append(np.stack([f[w, i], E[w, i], E[w, d]], 1)); w = (k == 2) & ~up[:, i]; F += [np.stack([E[w, i], f[w, c], f[w, d]], 1), np.stack([E[w, i], f[w, d], E[w, d]], 1)]
    F = np.concatenate(F); u, i = np.unique(F, return_inverse=True); return V[u], i.reshape(-1, 3), [np.concatenate([q, mix(q)])[u] for q in A], u >= len(v)


def runs(f, on):   # the open edges between points of `on`, as runs of points, in the order the faces go round
    he = np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]); _, inv, cnt = edges(f); b = he[(cnt[inv] == 1) & on[he].all(1)]; nx = dict(b.tolist()); start = [a for a in nx if a not in set(nx.values())]; out, seen = [], set()
    for a in start + list(nx):
        if a in seen: continue
        r = [a]; seen.add(a)
        while r[-1] in nx and nx[r[-1]] not in seen: r.append(nx[r[-1]]); seen.add(r[-1])
        out.append((np.array(r), nx.get(r[-1]) == a))
    return sorted(out, key=lambda q: -len(q[0]))


def filled(v, f, longest=.12):   # small holes shut (a fan over each short closed run of open edges)
    out = [f]; n = 0
    for r, closed in runs(f, np.ones(len(v), bool)):
        if closed and 2 < len(r) and np.linalg.norm(v[r] - v[np.roll(r, -1)], axis=1).sum() < longest: k = np.arange(1, len(r) - 1); out.append(np.stack([np.full(len(k), r[0]), r[k + 1], r[k]], 1)); n += 1
    print('   holes shut', n); return np.concatenate(out)


# the pieces of a mesh, largest first: [points of each]
def pieces(v, f):
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    c = connected_components(coo_matrix((np.ones(2 * len(f)), (np.concatenate([f[:, 0], f[:, 1]]), np.concatenate([f[:, 1], f[:, 2]]))), (len(v), len(v))))[1]; q, k = np.unique(c, return_counts=True); return [np.flatnonzero(c == q[i]) for i in np.argsort(-k)]


# a piece that lies on another (a collar, a lapel): kept so far off it, the push evened out along the cloth
def laid(v, f, P, N, gap=.003, times=6, low=0):   # low: 0 to 1, what is to come down to the gap too
    u, _, _ = edges(f); D = np.maximum(np.bincount(u.ravel(), minlength=len(v)), 1)[:, None]; T = cKDTree(P)
    for _ in range(times):
        d, h = T.query(v); s = ((v - P[h]) * N[h]).sum(1); t = np.where((d < .03) & (s < gap), np.minimum(gap - s, .02), np.where(d < .03, (gap - s) * low * .7, 0)); m = N[h] * t[:, None]
        for _ in range(3): q = np.zeros_like(m); np.add.at(q, u[:, 0], m[u[:, 1]]); np.add.at(q, u[:, 1], m[u[:, 0]]); m = np.where(t[:, None] != 0, .6 * m, 0) + .4 * q / D * 1.0
        v = v + m
    return v
