"""Lines on a plate: of each pixel how far it lies out of the nearest of many lines, how far along it and to which side; and grains side by side (taken by ns_tissue.py)."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ns_cut import np, nb, jit, par
@par
def near_(A, B, ra, rb, S, L, I, ox, oy, um, reach, D, O, W):
    """of each pixel: how far out of the nearest of these lines it is (um; its thickness taken off), O how far along it, how far to its side, its whole length; W which. Lines are given by their pieces A to B"""
    h, w = D.shape
    for iy in nb.prange(h):
        y = oy - iy * um
        for m in range(len(A)):
            r = reach + max(ra[m], rb[m])
            if y > max(A[m, 1], B[m, 1]) + r or y < min(A[m, 1], B[m, 1]) - r: continue
            i0 = max(0, int((min(A[m, 0], B[m, 0]) - r - ox) / um)); i1 = min(w, int((max(A[m, 0], B[m, 0]) + r - ox) / um) + 2); dx = B[m, 0] - A[m, 0]; dy = B[m, 1] - A[m, 1]; l2 = dx * dx + dy * dy + 1e-18; l = np.sqrt(l2)
            for ix in range(i0, i1):
                px = ox + ix * um - A[m, 0]; py = y - A[m, 1]; t = min(max((px * dx + py * dy) / l2, 0.), 1.); ux = px - t * dx; uy = py - t * dy; d = np.sqrt(ux * ux + uy * uy) - ra[m] * (1 - t) - rb[m] * t
                if d < D[iy, ix]: D[iy, ix] = d; O[iy, ix, 0] = S[m] + t * l; O[iy, ix, 1] = (dx * py - dy * px) / l; O[iy, ix, 2] = L[m]; W[iy, ix] = I[m]
class Lines:
    """many lines, each some points and how thick it is at each"""
    def __init__(s, items=()): s.P = [np.asarray(p, float) for p, _ in items]; s.r = [np.broadcast_to(np.asarray(r, float), (len(p),)) for p, r in items]
    def add(s, p, r): p = np.asarray(p, float); s.P.append(p); s.r.append(np.broadcast_to(np.asarray(r, float), (len(p),)))
    def on(s, ox, oy, um, n, reach):
        D = np.full((n, n), 9e9); O = np.zeros((n, n, 3)); W = np.full((n, n), -1, np.int32); A = []; B = []; ra = []; rb = []; S = []; L = []; I = []; x1, y0 = ox + n * um, oy - n * um
        for k, (p, r) in enumerate(zip(s.P, s.r)):
            m = r.max() + reach
            if p[:, 0].max() < ox - m or p[:, 0].min() > x1 + m or p[:, 1].max() < y0 - m or p[:, 1].min() > oy + m: continue
            if len(p) == 1: p = np.concatenate([p, p + 1e-6]); r = np.repeat(r, 2)
            q = np.linalg.norm(np.diff(p, axis=0), axis=1); a = np.r_[0, np.cumsum(q)]; A.append(p[:-1]); B.append(p[1:]); ra.append(r[:-1]); rb.append(r[1:]); S.append(a[:-1]); L.append(np.full(len(q), a[-1])); I.append(np.full(len(q), k))
        if A: near_(np.concatenate(A), np.concatenate(B), np.concatenate(ra), np.concatenate(rb), np.concatenate(S), np.concatenate(L), np.concatenate(I).astype(np.int32), ox + .5 * um, oy - .5 * um, um, reach, D, O, W)
        return D, O, W
    def packed(s): return np.array([len(p) for p in s.P]), (np.concatenate(s.P) if s.P else np.zeros((0, 2))), (np.concatenate(s.r) if s.r else np.zeros(0))
def unpacked(n, p, r):
    c = np.r_[0, np.cumsum(n)]; L = Lines(); L.P = [p[a:b] for a, b in zip(c[:-1], c[1:])]; L.r = [r[a:b] for a, b in zip(c[:-1], c[1:])]; return L
@jit
def f3(i, j, k): 
    v = np.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return v - np.floor(v)
@par
def grains(X, Y, size, O):
    """grains side by side, `size` um each: how far from the nearest one's middle and from the next (shares of size), its two numbers, which way its middle lies"""
    for iy in nb.prange(X.shape[0]):
        for ix in range(X.shape[1]):
            u = X[iy, ix] / size; v = Y[iy, ix] / size; i0 = int(np.floor(u)); j0 = int(np.floor(v)); a = 9.; b = 9.; h1 = h2 = dx = dy = 0.
            for i in range(i0 - 2, i0 + 3):
                for j in range(j0 - 2, j0 + 3):
                    px = i + .15 + .7 * f3(i, j, 1); py = j + .15 + .7 * f3(i, j, 2); d = np.sqrt((u - px) ** 2 + (v - py) ** 2)
                    if d < a: b = a; a = d; h1 = f3(i, j, 3); h2 = f3(i, j, 4); dx = u - px; dy = v - py
                    elif d < b: b = d
            O[iy, ix, 0] = a; O[iy, ix, 1] = b; O[iy, ix, 2] = h1; O[iy, ix, 3] = h2; O[iy, ix, 4] = dx; O[iy, ix, 5] = dy
def grain(X, Y, size): O = np.zeros(X.shape + (6,)); grains(X, Y, size, O); return O
def f3_(i): v = np.sin(np.asarray(i) * 91.7 + 3.1) * 43758.5453; return v - np.floor(v)
def f3v(i, j): v = np.sin(np.asarray(i) * 91.7 + np.asarray(j) * 47.3 + 1.7) * 43758.5453; return v - np.floor(v)
