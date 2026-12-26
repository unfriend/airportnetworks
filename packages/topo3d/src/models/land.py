"""The land of the poster's patch (data/land.bin): its height is the distance to the nearest cell, in micrometres.

Water that rises in it to a height r covers exactly the balls of radius r round the cells, so its lakes are the pieces and its
islands the loops of topocyte's alpha complex at that radius. This file works out the land's own passes and peaks and holds
them against the authors' stored numbers: no number shown in the story comes from here.
usage: python land.py <data.json> <out.bin>    (data.json: src/models/dump.mjs, the authors' numbers decoded)
"""
import json, sys, os, heapq, io
import numba
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from scipy.spatial import cKDTree, Delaunay
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import os, sys; sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../tools/forms'))   # (the shared kit: tools/forms/README.md)
import kit as Q
Q.settings(simplify='edges', corners='numbers')   # (as data/*.bin were made: the story's reader knows no steps)
F = np.float32
MARGIN = 14.0


def patch(D):
    P = D['P']; p = np.array(P['pts'], float).reshape(-1, 2); p[:, 1] = P['side'] - p[:, 1]; return p, P     # (the poster counts y upwards, the tile downwards)


def clip(poly, a, n):
    """the part of a polygon where (x - a) . n <= 0"""
    out = []
    for i in range(len(poly)):
        p, q = poly[i], poly[(i + 1) % len(poly)]
        u, v = (p - a) @ n, (q - a) @ n
        if u <= 0: out.append(p)
        if (u < 0 < v) or (v < 0 < u): out.append(p + (q - p) * u / (u - v))
    return np.array(out)


def regions(pts, lo, hi, k=24):
    """each site's Voronoi region inside the square lo..hi, as a polygon round it"""
    T = cKDTree(pts); k = min(k, len(pts) - 1); out = []
    box = np.array([[lo, lo], [hi, lo], [hi, hi], [lo, hi]], float)
    for i, p in enumerate(pts):
        poly = box
        for d, j in zip(*T.query(p, k + 1)):
            if j == i: continue
            poly = clip(poly, (p + pts[j]) / 2, pts[j] - p)
        r = np.linalg.norm(poly - p, axis=1).max()
        for j in T.query_ball_point(p, 2 * r + 1e-6):
            if j != i: poly = clip(poly, (p + pts[j]) / 2, pts[j] - p)
        out.append(poly)
    return out


def passes(pts):
    """the land's passes, lowest first (r, i, j, where), and its tops (r, where): from its own ridges alone"""
    tri = Delaunay(pts); E = {}
    A, B, C = (pts[tri.simplices[:, k]] for k in range(3))
    d = 2 * ((B - A)[:, 0] * (C - A)[:, 1] - (B - A)[:, 1] * (C - A)[:, 0]); b2 = ((B - A) ** 2).sum(1); c2 = ((C - A) ** 2).sum(1)
    cc = A + np.stack([(C - A)[:, 1] * b2 - (B - A)[:, 1] * c2, (B - A)[:, 0] * c2 - (C - A)[:, 0] * b2], 1) / d[:, None]
    R = np.linalg.norm(cc - A, axis=1)
    for t, s in enumerate(tri.simplices):
        for a, b in ((0, 1), (1, 2), (2, 0)): E.setdefault(tuple(sorted((int(s[a]), int(s[b])))), []).append(t)
    T = cKDTree(pts); P = []
    for (i, j), ts in E.items():
        m = (pts[i] + pts[j]) / 2; h = np.linalg.norm(pts[i] - pts[j]) / 2
        if T.query(m)[0] >= h - 1e-9: P.append((h, i, j, m, ts))          # the ridge between two pits dips to its middle
        else: t = min(ts, key=lambda t: R[t]); P.append((R[t], i, j, cc[t], ts))   # it only falls, down to its lower end
    P.sort(key=lambda p: p[0]); return P, R, cc, tri


def homology(pts, own=None):
    """lakes that join, and islands (born, drowned), from the passes and the tops
    own: only the land of these cells, cut out of the whole along their own borders (what is beyond never drowns)"""
    P, R, cc, tri = passes(pts); n = len(pts); up = list(range(n)); out = np.zeros(len(tri.simplices), bool)
    if own is not None: mine = np.zeros(n, bool); mine[own] = True; new = np.cumsum(mine) - 1; out = ~mine[tri.simplices].all(1); P = [(h, i, j, m, ts) for h, i, j, m, ts in P if mine[i] and mine[j]]
    else: new = np.arange(n)
    def root(u, x):
        while u[x] != x: u[x] = u[u[x]]; x = u[x]
        return x
    joins = []
    for h, i, j, m, _ in P:
        a, b = root(up, i), root(up, j)
        if a != b: up[a] = b; joins.append((h, int(new[i]), int(new[j]), m))
    # the islands backwards: going down, tops come up as islands and join at the passes; the outside is one that never drowns
    m = len(tri.simplices); u = list(range(m + 1)); top = list(R) + [np.inf]; loops = []
    for h, i, j, w, ts in reversed(P):
        a, b = (root(u, m if t is None or out[t] else t) for t in (ts[0], ts[1] if len(ts) > 1 else None))
        if a == b: continue
        if top[a] > top[b]: a, b = b, a
        if top[a] - h > 1e-9: loops.append((h, top[a], cc[a] if a < m else None))
        u[a] = b
    return joins, sorted(loops, key=lambda l: l[0]), P


def outline(poly, p, step=1.2, arc=3.0):
    """points along a region's border, close enough together that a circle round its cell stays round"""
    out = []
    for i in range(len(poly)):
        a, b = poly[i], poly[(i + 1) % len(poly)]; l = np.linalg.norm(b - a)
        if l < 1e-6: continue
        t = [0.0]; e = (b - a) / l; foot = np.clip((p - a) @ e, 0, l); x = 0.0
        while x < l - 1e-9:
            d = np.linalg.norm(a + e * x - p); h = abs((p - a) @ np.array([-e[1], e[0]])); x = min(l, x + max(.25, min(step, np.radians(arc) * d * d / max(h, .5))))
            t.append(x)
        t = np.array(t); k = np.argmin(np.abs(t - foot)); t = np.sort(np.append(t, foot)) if abs(t[k] - foot) > .3 else t
        out += [a + e * x for x in t[:-1]]
    return np.array(out)


@numba.njit(parallel=True, cache=True, fastmath=True)
def sky(h, px, nd):
    """how open every point of a height field lies, 0 to 1 (its horizon in nd directions)"""
    n = h.shape[0]; o = np.empty((n, n), np.float32)
    for j in numba.prange(n):
        for i in range(n):
            s = 0.0
            for q in range(nd):
                a = 6.2831853 * (q + .37) / nd; cx = np.cos(a); cy = np.sin(a); m = 0.0; t = 1.0
                while t * px < 60:
                    u = int(i + cx * t + .5); v = int(j + cy * t + .5)
                    if u < 0 or v < 0 or u >= n or v >= n: break
                    k = (h[v, u] - h[j, i]) / (t * px)
                    if k > m: m = k
                    t = t * 1.22 + .6
                s += 1 - m / np.sqrt(1 + m * m)
            o[j, i] = s / nd
    return o


@numba.njit(parallel=True, cache=True, fastmath=True)
def shade(h, px, lx, ly, lz, soft):
    """how much of a low sun reaches every point (soft: the tangent of its half width)"""
    n = h.shape[0]; o = np.empty((n, n), np.float32); l = np.hypot(lx, lz); cx = lx / l; cz = lz / l; up = ly / l
    for j in numba.prange(n):
        for i in range(n):
            m = 1.0; t = 1.5
            while t * px < 140:
                x = i + cx * t; y = j + cz * t; u = int(x); v = int(y)
                if u < 0 or v < 0 or u >= n - 1 or v >= n - 1: break
                a = x - u; b = y - v; H = (h[v, u] * (1 - a) + h[v, u + 1] * a) * (1 - b) + (h[v + 1, u] * (1 - a) + h[v + 1, u + 1] * a) * b
                g = (h[j, i] + up * t * px - H) / (t * px * soft); m = min(m, g)
                if m < -1: break
                t += max(.7, t * .02)
            m = (max(m, -1.0) + 1) / 2; o[j, i] = m * m * (3 - 2 * m)
    return o


def escape(d, cut):
    """for every point the height of water at which it is cut off from the outside: on an island when this <= r < its own height"""
    n = d.shape[0]; e = np.full(d.shape, -1.0); q = []
    for i in range(n):
        for a, b in ((0, i), (n - 1, i), (i, 0), (i, n - 1)):
            if e[a, b] < 0: e[a, b] = d[a, b]; heapq.heappush(q, (-d[a, b], a, b))
    while q:
        v, a, b = heapq.heappop(q); v = -v
        for x, y in ((a - 1, b), (a + 1, b), (a, b - 1), (a, b + 1)):
            if 0 <= x < n and 0 <= y < n and e[x, y] < 0: e[x, y] = min(v, d[x, y]); heapq.heappush(q, (-e[x, y], x, y))
    return e[cut:-cut, cut:-cut] if cut else e


SUN = np.array([-.80, .46, -.30]) / np.linalg.norm([-.80, .46, -.30])


def picture(A, how):
    b = io.BytesIO(); Image.fromarray(np.clip(np.round(A * 255), 0, 255).astype(np.uint8)).save(b, 'WEBP', **how); return np.frombuffer(b.getvalue(), np.uint8)


def relief(pts, lo, side, n, N):
    """the detail of the ground: gullies that run down to each cell and fork as they go up, thin layers, grain. A height (um)"""
    y, x = np.mgrid[0:n, 0:n].astype(F); x = lo[0] + (x + .5) * side / n; y = lo[1] + (y + .5) * side / n; T = cKDTree(pts); d, i = T.query(np.stack([x, y], -1).reshape(-1, 2)); d = d.astype(F).reshape(n, n); i = i.reshape(n, n)
    dx, dy = x - pts[i, 0].astype(F), y - pts[i, 1].astype(F); r = np.random.default_rng(9); h = np.zeros((n, n), F)
    for o in range(5):
        m = 7 * 2 ** o; lam = 6.2832 * d / m; w = np.exp(-(np.log(np.maximum(lam, .05) / 5.5) / .85) ** 2)
        u = np.cos(np.arctan2(dy, dx) * 1) * m / 6.2832; v = np.sin(np.arctan2(dy, dx)) * m / 6.2832; ph = r.uniform(0, 200, (len(pts), 2)).astype(F)
        z = N[o](u * 1.9 + ph[i, 0] + .35 * N[5].f(x, y, 7), v * 1.9 + ph[i, 1] + .06 * d, 1.0); h += w * np.minimum(lam, 9) * .24 * (np.abs(z) * 2 - .5)
    lay = d + .5 * N[6].f(x, y, 22, 2) + .10 * N[7](x, y, 3); q = lay / 1.25; q = q - np.floor(q); h += np.minimum(d / 6, 1) * .13 * np.where(q < .7, q / .7, (1 - q) / .3)
    h += .30 * N[7].f(x, y, 5, 4) * np.minimum(d / 4, 1); return h, d, i, lay


def terrain(pts, own, polys, lo, side, px, colour, N, m2=48.0):
    """the land of the cells `own`: their regions (polys), its cut side, its light and its pictures. lo: the corner of its pictures (x, z)"""
    lo = np.array(lo, float); T = cKDTree(pts); mine = np.zeros(len(pts), bool); mine[own] = True; count, ring, rim, rimn = [], [], [], []
    for k, (o, poly) in enumerate(zip(own, polys)):
        p = pts[o]; c = outline(poly, p); count.append(len(c)); ring.append(c); a, b = poly, np.roll(poly, -1, 0); turn = np.sign(((a[:, 0] - p[0]) * (b[:, 1] - p[1]) - (a[:, 1] - p[1]) * (b[:, 0] - p[0])).sum())
        for u, v in zip(a, b): # the borders with nobody, or with a cell that is not ours: the cut side
            l = np.linalg.norm(v - u)
            if l < 1e-6: continue
            d, i = T.query((u + v) / 2, 2)
            if d[1] - d[0] < 1e-6 and mine[i].all(): continue
            on = np.abs((c - u) @ np.array([-(v - u)[1], (v - u)[0]])) / l < 1e-6; t = ((c[on] - u) @ (v - u)) / l ** 2; t = np.unique(np.round(np.concatenate([t[(t >= 0) & (t <= 1)], [0, 1]]), 7)); w = u + (v - u) * t[:, None]; e = np.array([(v - u)[1], -(v - u)[0]]) / l * turn
            rim.append(np.concatenate([w, np.linalg.norm(w - p, axis=1)[:, None], np.full((len(t), 1), k), np.repeat(e[None], len(t), 0)], 1)); rimn.append(len(t))
    ring = np.concatenate(ring); h, d, i, lay = relief(pts, lo, side, px, N); s = side / px; gy, gx = np.gradient(h, s); H = np.where(mine[i], d + h, -20).astype(F); ao = sky(H, s, 20); sun = shade(H, s, *SUN, .05)
    k = 512; cut = int(np.ceil(m2 / (side / k))); k2 = k + 2 * cut; y, x = np.mgrid[0:k2, 0:k2]; st = side / k; d2, i2 = T.query(np.stack([lo[0] + (x - cut + .5) * st, lo[1] + (y - cut + .5) * st], -1).reshape(-1, 2))
    e = escape(np.where(mine[i2], d2, 200.).reshape(k2, k2), cut); e2 = nd.zoom(e, px / k, order=1, grid_mode=True, mode='nearest')
    c = np.clip(((ring - lo) / st).astype(int), 0, k - 1); low = nd.minimum_filter(e, 5)[c[:, 1], c[:, 0]]   # (how high the water stands when a point of a region's edge is cut off: what is an island's top)
    maps = {'pic': picture(colour, dict(quality=88, method=6)), 'nrm': picture(np.stack([gx / 3 + .5, gy / 3 + .5, ao], -1), dict(quality=95, method=4)), 'inf': picture(np.stack([np.minimum(e2 + .25, d) / 50, sun, d / 64], -1), dict(lossless=True, method=6))}
    joins, loops, _ = homology(pts, own); print('triangles', len(ring), ' cut side', sum(rimn))
    lp = np.array([[l[0], l[1], *(l[2] if l[2] is not None else (0, 0))] for l in loops if l[1] - l[0] > 1e-5], F).reshape(-1, 4)
    return {'site': pts[own].astype(F), 'count': np.array(count, np.uint16), 'ring': np.round((ring - lo) / side * 65535).astype(np.uint16), 'top': np.round(np.clip(low, 0, 65) * 1000).astype(np.uint16), 'rim': np.concatenate(rim).astype(F), 'rimn': np.array(rimn, np.uint16), 'joins': np.array([[j[0], j[1], j[2], *j[3]] for j in joins], F), 'loops': lp, **maps}, dict(lo=[float(v) for v in lo], side=float(side))


def held_to(pts, own, h0, h1, what, tol):
    """this land's passes and tops against topocyte's stored bars"""
    joins, loops, _ = homology(pts, own); h0 = np.sort(h0); h1 = np.asarray(h1, float).reshape(-1, 2); mine = np.array([l[:2] for l in loops if l[1] - l[0] > 1e-5]); a = np.abs(np.sort([j[0] for j in joins]) - h0).max(); b = max(np.abs(h1 - o).max(1).min() for o in mine)
    print(what, 'joins', len(joins), 'of', len(h0), 'off by', round(a, 4), ' islands', len(mine), 'of', len(h1), 'furthest from its like', round(b, 4)); assert len(joins) == len(h0) and len(mine) == len(h1) and max(a, b) < tol


if __name__ == '__main__':
    import paint
    D = json.load(open(sys.argv[1])); pts, P = patch(D); side0 = P['side']; lo, side = -MARGIN, side0 + 2 * MARGIN; big = int(os.environ.get('PX', 2048)); hi = lo + side
    all_ = np.arange(len(pts)); held_to(pts, None, P['h0'], P['h1'], 'the patch:', .006); N = [paint.Noise(700 + k) for k in range(8)]; S = paint.Section(D['tile']); a0, b0, _ = D['tile']['patch']; A, nuc, full = S.paint(a0 + lo, b0 + lo, side, big); print('painted')
    arr, head = terrain(pts, all_, regions(pts, lo, hi), (lo, lo), side, big // 2, A, N)
    Q.pack(sys.argv[2], {}, extra={**head, 'sun': [round(float(v), 5) for v in SUN]}, more=arr)
