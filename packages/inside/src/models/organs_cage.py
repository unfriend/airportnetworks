"""The chest's bones for the figures of glass: every rib one smooth tube of oval section swept along its own middle line, the gristle that joins it to the breastbone the same, a breath thinner and marked as gristle, the
breastbone one smooth plate. Middle lines and widths are measured on BodyParts3D 4.0 (CC BY 4.0, (c) The Database Center for Life Science); an outline cut from its many small triangles, whatever their number, was a kinked ribbon.
  node tools/forms/python.mjs packages/inside/src/models/organs_cage.py [w | m]      a look at it"""
import sys
from organs_base import *
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra
from numpy.polynomial import Chebyshev as Ch
NTH = ('first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth')
def spine_of(V, T, n, start, bends=7):
    """A long thing's middle line in n places from its end near `start`, and at each its two half widths with the way of the wider one."""
    T0 = T; u, i = np.unique(np.round(V, 2), axis=0, return_inverse=True); T = i.ravel()[T]; e = np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]); w = np.linalg.norm(u[e[:, 0]] - u[e[:, 1]], axis=1); G = coo_matrix((w, (e[:, 0], e[:, 1])), (len(u), len(u))).tocsr(); a = int(np.argmin(np.linalg.norm(u - start, axis=1)))
    d = dijkstra(G, False, a); d[~np.isfinite(d)] = -1; b = int(d.argmax()); d2 = dijkstra(G, False, b); ok = (d >= 0) & np.isfinite(d2); u, d, d2 = u[ok], d[ok], d2[ok]; t = (d - d2 + d2.max()) / 2; t = (t - t.min()) / np.ptp(t)   # (halfway between how far from the one end and how far from the other: slices square to the way)
    m = 60; g = np.linspace(0, 1, m); W = np.exp(-((t[None] - g[:, None]) / .016) ** 2); W /= W.sum(1, keepdims=True); C = W @ u; s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))]; L = s[-1]
    u = dots(V, np.asarray(T0), .8).astype(float)   # (its skin strewn evenly: a slice always meets it)
    for _ in range(3):   # (cut again square to the line found)
        f = [Ch.fit(s, C[:, j], bends) for j in range(3)]; D = norm(np.stack([q.deriv()(s) for q in f], 1)); P = np.stack([q(s) for q in f], 1); C2 = P.copy()
        for q in range(m): r = u - P[q]; x = r @ D[q]; k = (abs(x) < max(2.5, L / m * .8)) & (np.linalg.norm(r, axis=1) < 26); C2[q] = u[k].mean(0) if k.sum() > 5 else P[q]
        C = C2; s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))]
    f = [Ch.fit(s, C[:, j], bends) for j in range(3)]; g = np.linspace(0, s[-1], n); P = np.stack([q(g) for q in f], 1); D = norm(np.stack([q.deriv()(g) for q in f], 1)); A, B_, X = np.empty(n), np.empty(n), np.empty((n, 3)); last = None
    for q in range(n):
        r = u - P[q]; x = r @ D[q]; k = (abs(x) < max(3.0, s[-1] / n * .5)) & (np.linalg.norm(r, axis=1) < 26); k = k if k.sum() > 9 else np.argsort(np.linalg.norm(r, axis=1))[:60]; r = r[k] - np.outer(x[k], D[q]); c = r.T @ r / max(len(r), 1); w_, v = np.linalg.eigh(c); ax = v[:, 2]; ax = ax if last is None or ax @ last >= 0 else -ax; last = ax; X[q] = ax; sd = norm(np.cross(D[q], ax)); A[q], B_[q] = np.quantile(abs(r @ ax), .93), np.quantile(abs(r @ sd), .93)
    ev = lambda a, w=2.0: ndi.gaussian_filter1d(a, w * n / 26, axis=0, mode='nearest'); X = ev(X, 2.5); X = norm(X - D * (X * D).sum(1, keepdims=True)); return P, D, X, ev(A), ev(B_)
def swept(P, D, X, a, b, sides=6, square=2.0):
    """A tube with an oval section, a along X and b across, closed at both ends with a rounded tip; its directions worked out, not taken from its triangles."""
    n = len(P); Y = np.cross(D, X); w = (np.arange(sides) + .5) * 2 * np.pi / sides; c, s = np.cos(w), np.sin(w); V = P[:, None] + X[:, None] * (a[:, None] * c)[..., None] + Y[:, None] * (b[:, None] * s)[..., None]; N = norm(X[:, None] * (c / np.maximum(a[:, None], .3))[..., None] + Y[:, None] * (s / np.maximum(b[:, None], .3))[..., None])
    i, j = np.meshgrid(np.arange(n - 1), np.arange(sides), indexing='ij'); k = (j + 1) % sides; q = i * sides + j, i * sides + k, (i + 1) * sides + k, (i + 1) * sides + j; T = np.concatenate([np.stack([q[0], q[1], q[2]], -1).reshape(-1, 3), np.stack([q[0], q[2], q[3]], -1).reshape(-1, 3)]); V, N = V.reshape(-1, 3), N.reshape(-1, 3); e = len(V); caps = [np.c_[np.full(sides - 2, 0), np.arange(2, sides), np.arange(1, sides - 1)], np.c_[np.full(sides - 2, 0), np.arange(1, sides - 1), np.arange(2, sides)] + (n - 1) * sides]; T = np.concatenate([T, *caps]); m = Mesh(V.astype(F), T, N.astype(F))
    x = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); r = N[T[:, 0]].copy(); r[-2 * (sides - 2):-(sides - 2)] = -D[0]; r[-(sides - 2):] = D[-1]; m.idx = np.where(((x * r).sum(1) < 0)[:, None], T[:, ::-1], T); return m
def ends(P, a, b, tip=.45):   # its two ends drawn in, so that they close round
    s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; r = 5.; f = np.sqrt(np.clip(1 - np.clip(1 - np.minimum(s, s[-1] - s) / r, 0, 1) ** 2, 0, 1)); f = tip + (1 - tip) * f; return a * f, b * f
def cage(k, stations=24, sides=6):
    """[(name, Mesh in our frame, gristle 0 to 1)]"""
    P3 = Parts3D(); out = []; at = lambda n: (lambda p: (boned(k, p[1]), p[2]))(P3.parts(n, 'partof')[0]); st = [boned(k, p[1]) for p in P3.parts('sternum', 'partof')]; S = np.concatenate(st); mid = S.mean(0)
    for g, side in ((1, 'left'), (-1, 'right')):
        for i, n in enumerate(NTH):
            V, T = at(f'{side} {n} rib'); back_ = V[np.argsort(V[:, 2] + abs(V[:, 0] - mid[0]) * .9)[:25]].mean(0); P, D, X, a, b = spine_of(V, T, stations if i < 10 else 18, back_, (5, 6)[i > 0] if i < 10 else 4); a, b = np.clip(a * 1.04, 2.6, 7.5), np.clip(b * 1.06, 2.2, 4.4)
            if i < 10:   # the gristle: from the rib's front end, whose width and way it takes on
                try: V2, T2 = at(f'{side} {n} costal cartilage')
                except AssertionError: V2 = None
                m = 8 if i < 4 else 11
                if V2 is None:   # (the eighth to the tenth have none of their own there: each bends up to the one above it)
                    e = above[int(len(above) * .42)] + [0, -4.5, 0]; l = np.linalg.norm(e - P[-1]); h = np.linspace(0, 1, m)[:, None]; P2 = P[-1] * (1 - h) ** 3 + 3 * (P[-1] + D[-1] * l * .42) * h * (1 - h) ** 2 + 3 * (e - norm(above[int(len(above) * .42) + 2] - above[int(len(above) * .42)]) * l * .30) * h ** 2 * (1 - h) + e * h ** 3; D2 = norm(np.gradient(P2, axis=0)); X2 = np.tile(X[-1], (m, 1)); X2 = norm(X2 - D2 * (X2 * D2).sum(1, keepdims=True)); a2 = np.linspace(a[-1] * .93, 3.0, m); b2 = np.linspace(b[-1] * .93, 2.2, m)
                else:
                    P2, D2, X2, a2, b2 = spine_of(V2, T2, m, P[-1], 3 if i < 6 else 4)
                    if np.linalg.norm(P2[-1] - P[-1]) < np.linalg.norm(P2[0] - P[-1]): P2, D2, X2, a2, b2 = P2[::-1], -D2[::-1], X2[::-1], a2[::-1], b2[::-1]
                    X2 = X2 * (np.sign(X2[0] @ X[-1]) or 1); h = np.linspace(0, 1, m)[:, None]; w = (1 - h) ** 2; o = P[-1] - D[-1] * 1.5
                    if i < 4: l = np.linalg.norm(P2[-1] - o) * .36; P2 = o * (1 - h) ** 3 + 3 * (o + D[-1] * l) * h * (1 - h) ** 2 + 3 * (P2[-1] - D2[-1] * l) * h ** 2 * (1 - h) + P2[-1] * h ** 3   # (the short ones: one bend from the way the rib goes to the way it meets the breastbone)
                    else: P2 = P2 + (o - P2[0]) * w
                    D2 = norm(np.gradient(P2, axis=0)); X2 = norm(X2 * (1 - w) + X[-1] * w); X2 = norm(X2 - D2 * (X2 * D2).sum(1, keepdims=True)); w = w[:, 0]; a2, b2 = np.clip(a2, 2.2, 5.5) * (1 - w) + a[-1] * .93 * w, np.clip(b2, 1.9, 3.6) * (1 - w) + b[-1] * .93 * w
                above = P2; out.append((f'{side} {n} gristle', swept(P2, D2, X2, *ends(P2, a2, b2, .8), 5), 1.))
            out.append((f'{side} {n}', swept(P, D, X, *ends(P, a, b, .55), sides), 0.))
    q = [(p[0], boned(k, p[1]), p[2]) for p in P3.parts('sternum', 'partof')]; G = grid(q, 1.0, 6, 2.5, False, 1.8); v, f, *_ = measure.marching_cubes(np.pad(G.g, 1, constant_values=9), .2); m = pieces(Mesh((v - 1) * 1.0 + G.lo, f), 200); m.normals(); out.append(('sternum', simplify(m, 620), 0.)); return out
if __name__ == '__main__':
    k = next((a for a in sys.argv[1:] if a in 'wm'), 'w'); C = cage(k); print(k, sum(len(m.idx) for _, m, _ in C), 'triangles'); A = [(m, '#8fa9c4' if g else '#d8d4c8') for _, m, g in C]; fn = [look(A, f'cage{i}.png', cam=c, size=(560, 640), high=420, ao=8) for i, c in enumerate(([0, 0, 1], [.75, .1, .7], [1, .1, 0], [-.4, .2, -.9]))]
    from PIL import Image; o = Image.new('RGB', (2240, 640)); [o.paste(Image.open(f), (560 * i, 0)) for i, f in enumerate(fn)]; o.save(LOOK + '/cage.png')
