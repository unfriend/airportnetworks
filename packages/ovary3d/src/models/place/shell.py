"""A place's picture put on a shell of few triangles that stands as far off, in every direction, as what is painted there: so the near veil moves
against the far one when a head moves, for one unlit draw. And the place's light in nine numbers a colour, for what fades into it (FX.fxBack)."""
import heapq
import numpy as np
import trace


def shell(D, tris=2900, base=(24, 12), least=(384, 192)):
    """D: distances (trace.dirs' picture) -> places (n, 3), triangles; cells of an even net, cut in four where the distance errs most"""
    H, W = D.shape; nx, ny = least; w, h = nx, ny
    a = (np.arange(nx + 1) / nx - .5) * 2 * np.pi; e = (.5 - np.arange(ny + 1) / ny) * np.pi; u = ((a + trace.WARP * np.sin(a)) / (2 * np.pi) + .5) * W - .5; v = np.arange(ny + 1) / ny * H - .5
    iu, iv = np.round(u).astype(int) % W, np.clip(np.round(v).astype(int), 0, H - 1); from scipy.ndimage import minimum_filter, median_filter
    N = np.pad(D, ((0, 0), (8, 8)), 'wrap'); I = 1 / minimum_filter(median_filter(N, 5), 3)[:, 8:-8][np.ix_(iv, iu)]; I[0] = I[0].mean(); I[-1] = I[-1].mean()   # (at an edge the nearer thing has the point)
    def err(x, y, s):
        t = np.arange(s + 1) / s; g = I[y:y + s + 1, x:x + s + 1]; f = (g[0, 0] * (1 - t)[None] + g[0, -1] * t[None]) * (1 - t)[:, None] + (g[-1, 0] * (1 - t)[None] + g[-1, -1] * t[None]) * t[:, None]
        return float(np.abs(g - f).mean() * s ** 1.15 * max(np.cos(e[min(y + s // 2, ny)]), .15) ** .5)
    s0 = nx // base[0]; Q = []; cells = set()
    for y in range(0, ny, s0):
        for x in range(0, nx, s0): Q.append((-err(x, y, s0), x, y, s0)); cells.add((x, y, s0))
    heapq.heapify(Q); count = lambda: len(cells)
    while Q:
        q, x, y, s = heapq.heappop(Q)
        if s < 2 or count() * 2.95 > tris: 
            if count() * 2.95 > tris: break
            continue
        cells.remove((x, y, s)); k = s // 2
        for i, j in ((0, 0), (k, 0), (0, k), (k, k)): cells.add((x + i, y + j, k)); heapq.heappush(Q, (-err(x + i, y + j, k), x + i, y + j, k))
    pts = {(x + i * s, y + j * s) for x, y, s in cells for i in (0, 1) for j in (0, 1)}; col, row = {}, {}
    for x, y in pts: col.setdefault(x % nx, []).append(y); row.setdefault(y, []).append(x)
    for x, y in list(pts):
        if x == nx or x == 0: pts.add((0, y)); pts.add((nx, y)); row[y] += [0, nx]
    for d in (col, row):
        for k in d: d[k] = sorted(set(d[k]))
    P, F, at = [], [], {}
    def pt(x, y):
        x %= nx
        if (x, y) not in at: at[(x, y)] = len(P); r = 1 / I[y, x]; P.append([np.sin(a[x]) * np.cos(e[y]) * r, np.sin(e[y]) * r, -np.cos(a[x]) * np.cos(e[y]) * r])
        return at[(x, y)]
    for x, y, s in cells:
        ring = [(p, y) for p in row[y] if x <= p < x + s] + [(x + s, q) for q in col[(x + s) % nx] if y <= q < y + s] + [(p, y + s) for p in reversed(row[y + s]) if x < p <= x + s] + [(x, q) for q in reversed(col[x]) if y < q <= y + s]; R = [pt(*p) for p in ring]
        if len(R) == 4: d = abs(I[y, x] - I[y + s, (x + s) % nx]) > abs(I[y, (x + s) % nx] - I[y + s, x]); F += [[R[0], R[1], R[2]], [R[0], R[2], R[3]]] if not d else [[R[1], R[2], R[3]], [R[1], R[3], R[0]]]
        else: c = pt(x + s // 2, y + s // 2) if s > 1 else R[0]; F += [[c, R[i], R[(i + 1) % len(R)]] for i in range(len(R)) if s > 1 or 0 < i < len(R) - 1]
    F = np.array([f for f in F if len(set(f)) == 3]); P = np.array(P); k = np.linalg.norm(np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]), axis=1) > 1e-7
    return P, F[k]


def nine(L):
    """the light of a picture in the first nine even waves over the sphere, eased so that none rings: (9, 3)"""
    h, w = L.shape[:2]; d, o = trace.dirs(w, h); o = o / o.sum() * 4 * np.pi; x, y, z = d[..., 0], d[..., 1], d[..., 2]
    B = [np.full_like(x, .282095), .488603 * y, .488603 * z, .488603 * x, 1.092548 * x * y, 1.092548 * y * z, .315392 * (3 * z * z - 1), 1.092548 * x * z, .546274 * (x * x - y * y)]; K = [1] + [.80] * 3 + [.42] * 5
    k = np.array([[(b * L[..., c] * o).sum() * q for c in range(3)] for b, q in zip(B, K)]); f = np.array([.282095] + [.488603] * 3 + [1.092548, 1.092548, .315392, 1.092548, .546274])
    return k * f[:, None]   # (times what each wave is multiplied by, so the shader has plain sums)
