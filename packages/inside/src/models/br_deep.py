"""The cut and the bowl before it rolled out into one plane (the way down the brain: src/notes/br_fold.md, "The opening"): along it X, down it how far one goes down the cut and on over the floor (br_open.py,
along). One plane, so nothing joins where the cut runs out into the floor. Two maps of it, for br_rim.js and br_fold.js: how far under the skin, or beside a groove, each place of the floor lies (so that the grey rim,
the grooves and the white go on there); and how the white core's cables run, out of the deep into every fold: along them (0 deep, 1 at the grey) and across them, so that the grain can be drawn as finely as one
comes near. The ways are ours, a flow from the deep to the rim, after cut brains.
  python br_deep.py   -> $BR_WORK/deep.npz; packed by br_open.py"""
from br_open import *
import scipy.sparse as sp
from scipy.sparse.linalg import spsolve, factorized
X0, X1, S1, S0 = XC - 21, XC + 21, 2., float(along(np.array(REACH))); NW = (212, 168); ND = (384, 320)
def places(n): x = X0 + (np.arange(n[1]) + .5) / n[1] * (X1 - X0); w = S1 + (np.arange(n[0]) + .5) / n[0] * (S0 - S1); return np.meshgrid(x, w)
def depth(X, W):
    """micrometres under the skin or beside a groove; the cut has its own (br_open.py, raster); on the floor each groove's sheet goes on as it stands in the cut, along the groove's line on the skin"""
    gx, gy, f, c, S = section(); B, D, u, t, end = ribbon(); x, h, G = lines(); hs = ndimage.gaussian_filter(ndimage.maximum_filter(h, int(2.4 / GRID)), 1.6 / GRID); cq, ct = core(B); D, dc = soft(B, D, cq, ct); MAP = raster(B, D, cq, ct, dc=dc); Z = out_of(W); Y = np.where(W > YB, W, wedge(X, Z)); a = np.clip(carried(X, Y, Z, MAP, hs), -300, 9000); un = skin_y(X, Z, hs) - Y; d = un.copy()
    for k in S:
        g = G[k[0], 1]; zk = g[:, 0]; xk = ndimage.gaussian_filter1d(g[:, 1], 5, mode='nearest'); p = S[k] - S[k[0]][0]; much = lambda z: S_(9.5, 4., z) if k == 'm' else 1.
        for j in np.where(Z[:, 0] > 0)[0]:
            z = Z[j, 0]; q = much(z)
            if q < .05: continue
            i = int(np.argmin(np.abs(zk - z))); sl = np.gradient(xk, zk)[i]; q0 = np.array([np.interp(z, zk, xk), 0.]); q0[1] = skin_y(q0[:1], np.array([z]), hs)[0]; P = p * [1, q] + q0; P = np.concatenate([P[:1] + [0, 1.5], P]); e = cKDTree(P * [1 / np.hypot(1, sl), 1]).query(np.stack([X[j] / np.hypot(1, sl), Y[j]], 1))[0]; d[j] = np.minimum(d[j], np.maximum(e - NARROW * .9, 0) + 9 * (1 - q))
    w = S_(1.5, 5.5, Z); o = np.clip(a * (1 - w) + d * 1000 * w, -300, 9000)
    # (what is thinner than the rim itself, a drip under a groove or a smear in the white, is not the rim: it is white)
    px = np.hypot(*(np.abs([X[0, 1] - X[0, 0], W[1, 0] - W[0, 0]]))) / 2 ** .5; g = o < 3150; e = ndimage.distance_transform_edt(g) * px > 1.5; e = g & (ndimage.distance_transform_edt(~e) * px < 1.7); t = ndimage.gaussian_filter((g & ~e).astype(float), .25 / px) * S_(.02, .5, YB - W); t = np.clip(t * 3, 0, 1); say('taken for white', (g & ~e).mean().round(4)); return np.where(o < 3300, o * (1 - t) + np.maximum(o, 3400) * t, o), Y, Z
def solve(dom, fix, val, flux=None):
    """a level sheet over dom: held at val where fix, else as even as it can be; flux: (what it should rise by to the right, and down) instead of nothing"""
    n = int(dom.sum()); idx = np.full(dom.shape, -1); idx[dom] = np.arange(n); J_, I_ = np.nonzero(dom); r, c, v, b, dia = [], [], [], np.zeros(n), np.zeros(n)
    for dj, di in ((0, 1), (0, -1), (1, 0), (-1, 0)):
        j, i = J_ + dj, I_ + di; ok = (j >= 0) & (i >= 0) & (j < dom.shape[0]) & (i < dom.shape[1]); j, i = np.clip(j, 0, dom.shape[0] - 1), np.clip(i, 0, dom.shape[1] - 1); k = idx[j, i]; o = ok & (k >= 0); r.append(np.where(o)[0]); c.append(k[o]); v.append(-np.ones(o.sum())); dia += o; g = ok & ~o & fix[j, i]; dia += g; b += np.where(g, val[j, i], 0)
        if flux is not None: q = flux[0] if di else flux[1]; m = (q[J_, I_] + q[j, i]) / 2 * (di + dj); b -= np.where(o, m, 0)
    dia = np.maximum(dia, 1e-9) + (1e-7 if flux is not None else 0); A = sp.csc_matrix((np.concatenate(v + [dia]), (np.concatenate(r + [np.arange(n)]), np.concatenate(c + [np.arange(n)]))), (n, n)); o = np.zeros(dom.shape); o[dom] = spsolve(A, b); return o
def ways(D, X, W):
    white = ndimage.binary_opening(D > 2750, iterations=1); px = abs(X[0, 1] - X[0, 0]); py = abs(W[1, 0] - W[0, 0]); low = YB - RC * np.pi / 2; along_, across = np.zeros(D.shape), np.zeros(D.shape); row = int(np.argmin(np.abs(W[:, 0] - low)))
    for up in (True, False):
        side = np.zeros(D.shape, bool); side[(slice(0, row) if up else slice(row + 1, None))] = True; dom = white & side; goal = ~white & side; src = np.zeros(D.shape, bool); src[row] = True; f = solve(dom, goal | src, goal * 1.); f = np.where(goal, 1., f); fx = np.zeros(D.shape); fy = np.zeros(D.shape)
        fx[:, 1:-1] = (f[:, 2:] - f[:, :-2]) / 2; fy[1:-1] = (f[2:] - f[:-2]) / 2; p = solve(dom, np.zeros_like(dom), f, (-fy * px / py, fx * py / px)); g = np.hypot(np.gradient(p, axis=1) / px, np.gradient(p, axis=0) / py)[ndimage.binary_erosion(dom, iterations=3)]; say('  ways', 'up' if up else 'floor', dom.sum(), 'across them, a millimetre', np.percentile(g, [5, 50, 95]).round(3)); p = p / np.median(g) + (0 if up else .5) * (X - XC) * S_(8., 24., low - W); ix = ndimage.distance_transform_edt(~dom, return_indices=True)[1]; p = p[tuple(ix)]; f_ = np.where(dom, f, np.where(side, 1, 0)); along_ = np.where(side, f_, along_); across = np.where(side, p + (0 if up else 40.37), across)
    return np.stack([along_, across], -1), white
def silk(n=256):
    """the grain itself, across it to the right, closing on all sides: how light a cable is, which way its skin leans, and bundles"""
    r = rng(5); f = lambda a, b, sd: (lambda q: (q - q.mean()) / q.std())(ndimage.gaussian_filter(rng(sd).normal(size=(n, n)), (b, a), mode='wrap')); v = .62 * f(1.5, 30, 1) + .55 * f(3.2, 46, 2) + .42 * f(8., 60, 3); g = (np.roll(v, -1, 1) - np.roll(v, 1, 1)) / 2; b = f(11., 40, 4); return np.clip(np.stack([.5 + v * .17, .5 + g * .42, .5 + b * .17], -1), 0, 1)
if __name__ == '__main__':
    X, W = places(ND); D, Y, Z = depth(X, W); say('depth', np.percentile(D, [2, 20, 50, 80]).round()); Xw, Ww = places(NW); D2 = ndimage.map_coordinates(D, [(Ww - S1) / (S0 - S1) * ND[0] - .5, (Xw - X0) / (X1 - X0) * ND[1] - .5], order=1, mode='nearest'); A, white = ways(D2, Xw, Ww); s = silk(); np.savez(os.path.join(WORK, 'deep.npz'), D=D.astype(np.float32), W=A.astype(np.float32), silk=s.astype(np.float32), box=np.array([X0, X1, S1, S0]))
    # (a look: the plane as a picture)
    n = (1040, 840); X, W = places(n); at = lambda a, N: ndimage.map_coordinates(a, [(W - S1) / (S0 - S1) * N[0] - .5, (X - X0) / (X1 - X0) * N[1] - .5], order=1, mode='nearest'); d = at(D, ND); f, p = at(A[..., 0], NW), at(A[..., 1], NW); t = lambda k, c, q=0: ndimage.map_coordinates(s[..., c], [(f * .8 + q) * 256 % 256, (p * k + q) * 256 % 256], order=1, mode='wrap') - .5; v = (t(.25, 0) + .8 * t(1.03, 0, .31)) * S_(.03, .3, f); c = fresh(np.clip(d, 0, 4000)); w = S_(2900, 3230, d)[..., None]; c = c * (1 - w) + FRESH[-1] * (1 + .9 * v)[..., None] * w; c = np.where((d < 120)[..., None] & (Y_ := (W < 0))[..., None], lin('#4d231c'), c); Image.fromarray((np.sqrt(np.clip(c, 0, 1)) * 255).astype(np.uint8)).save(os.path.join(WORK, 'flat.png'))
