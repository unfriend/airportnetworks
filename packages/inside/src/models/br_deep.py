"""The removed block of the brain, as a field of depths (the way down the brain: src/notes/br_fold.md, "The opening"): for every place before the cut how far it lies from the brain's skin, over it or beside it in a groove, so
that the floor of the opening shows the grey rim, the grooves and the white wherever it stands as it goes down (sets/br_fold.js). Beside the cut it is the cut's own section carried along the grooves (br_open.py,
carried), farther out the folds as they are (br_skin.py). And the white core's grain: its cables, fanning out of the deep into every fold, as streaks along their way, for the cut and for the floor.
  python br_deep.py [look]   -> $BR_WORK/deep.npz; packed by br_open.py"""
from br_open import *
BOX = np.array([[-36., 30.], [-26., 3.5], [0., 47.]]); NV = (188, 42, 134); NEAR, FAR = -.5, 6.   # (x, y, z: the block, millimetres; how many places; from which depth to which, millimetres)
def field():
    gx, gy, f, c, S = section(); X, D, u, t, end = ribbon(); x, h, G = lines(); hs = ndimage.gaussian_filter(ndimage.maximum_filter(h, int(2.4 / GRID)), 1.6 / GRID); cq, ct = core(X); MAP = raster(X, D, cq, ct); ax = [BOX[i, 0] + (np.arange(NV[i]) + .5) / NV[i] * (BOX[i, 1] - BOX[i, 0]) for i in range(3)]; V = np.zeros((NV[2], NV[1], NV[0]), F)
    # a groove is a sheet: how far from its middle, not how deep in its gap
    for k, z in enumerate(ax[2]):
        X_, Y_ = np.meshgrid(ax[0], ax[1]); Z_ = 0 * X_ + z; a = np.clip(carried(X_, Y_, Z_, MAP, hs), -300, 9000); w = S_(2.0, 6.5, z)
        un = skin_y(X_, Z_, hs) - Y_; b = true_depth(np.stack([X_, Y_, Z_], -1), un) if w > 0 else a; b = np.where(un < 0, np.minimum(b, -un * 1000 * -1), b); V[k] = a * (1 - w) + np.clip(b, -500, 9000) * w
    say('deep', V.shape, np.percentile(V, [1, 10, 50, 90]).round()); return V, ax
@nb.njit(cache=True, parallel=True, fastmath=True)
def along_(N, U, V, L):
    """noise drawn out along a field of ways (pixels), L steps to each side"""
    H, W = N.shape; O = np.zeros((H, W), np.float32)
    for j in nb.prange(H):
        for i in range(W):
            s = N[j, i]; w = 1.
            for sg in (-1., 1.):
                x, y = float(i), float(j); a, b = U[j, i] * sg, V[j, i] * sg
                for k in range(L):
                    x += a; y += b; p, q = int(x + .5), int(y + .5)
                    if p < 0 or q < 0 or p >= W or q >= H: break
                    u, v = U[q, p], V[q, p]
                    if u * a + v * b < 0: u, v = -u, -v
                    a, b = u, v
                    if a * a + b * b < .01: break
                    e = 1. - k / L; s += N[q, p] * e; w += e
            O[j, i] = s / w
    return O
def ways(white, goal, src, px, aspect=None):
    """the way of the cables in a plane: down the slope of a potential that is 1 at the grey rim (goal) and 0 in the deep (src): out of the deep they fan into every fold"""
    import scipy.sparse as sp; from scipy.sparse.linalg import spsolve; dom = white & ~goal & ~src; n = int(dom.sum()); idx = np.full(dom.shape, -1); idx[dom] = np.arange(n); J, I = np.nonzero(dom); rows, cols, dia, b = [], [], np.zeros(n), np.zeros(n)
    for dj, di in ((0, 1), (0, -1), (1, 0), (-1, 0)):
        j, i = np.clip(J + dj, 0, dom.shape[0] - 1), np.clip(I + di, 0, dom.shape[1] - 1); inn = (j == J + dj) & (i == I + di) & white[j, i]; k = idx[j, i]; o = inn & (k >= 0); rows.append(np.where(o)[0]); cols.append(k[o]); dia += inn; b += (inn & goal[j, i]) * 1.
    dia = np.maximum(dia, 1e-6); A = sp.csc_matrix((np.r_[-np.ones(sum(map(len, rows))), dia], (np.r_[np.concatenate(rows), np.arange(n)], np.r_[np.concatenate(cols), np.arange(n)])), (n, n)); f = np.where(goal, 1., 0.); f[dom] = spsolve(A, b); out = ~dom & ~src; return np.where(out, 1 + .012 * ndimage.distance_transform_edt(out), np.where(src, -.004 * ndimage.distance_transform_edt(src), f))   # (and on over the edge the same way, so that the streaks end in the rim and not before it)
def streaks(f, white, k, shape, seed, mm, long=6.):
    """the picture of the grain: streaks along the ways f tells, silky, in bundles; a few vessels cut across. As a tone about .5"""
    r = rng(seed); H, W = shape; f = ndimage.zoom(ndimage.gaussian_filter(f, 1.2), (H / f.shape[0], W / f.shape[1]), order=1); gy, gx = np.gradient(f); gy = ndimage.gaussian_filter(gy, 6) / mm[1]; gx = ndimage.gaussian_filter(gx, 6) / mm[0]; l = np.hypot(gx, gy) + 1e-12; U, V = (gx / l / mm[0]), (gy / l / mm[1]); q = np.maximum(np.hypot(U, V), 1e-9); U, V = (U / q).astype(np.float32), (V / q).astype(np.float32); L = int(long / min(mm)); o = 0
    for s_, a in ((.045, .62), (.14, .52), (.42, .34)): m = ndimage.gaussian_filter(r.normal(size=shape), (s_ / mm[1], s_ / mm[0])).astype(np.float32); m /= m.std(); g = along_(m, U, V, L); g = (g - g.mean()) / g.std(); o = o + a * g
    c = np.repeat((.5 * (1 + .060 * np.clip(o, -2.6, 2.6)))[..., None], 3, 2) * np.array([1., 1. , 1.]) ; y, x = np.mgrid[0:H, 0:W]
    wh = np.clip(ndimage.gaussian_filter(ndimage.zoom(white.astype(F), (H / white.shape[0], W / white.shape[1]), order=1), 5) * 2 - .2, 0, 1); c = .5 + (c - .5) * wh[..., None]
    for i in range(k):   # (small vessels cut across: a dot in a pale ring; some cut along their way)
        cx, cy = r.uniform(0, W), r.uniform(0, H); ok = wh[int(cy), int(cx)] > .9; rad = r.uniform(.05, .14); w = int(5 * rad / min(mm)) + 3; 
        if not ok or np.hypot(U[int(cy), int(cx)], V[int(cy), int(cx)]) < .5: continue
        sl = (slice(max(0, int(cy) - w), int(cy) + w), slice(max(0, int(cx) - w), int(cx) + w)); u, v = U[int(cy), int(cx)], V[int(cy), int(cx)]; dx, dy = (x[sl] - cx) * mm[0], (y[sl] - cy) * mm[1]; e = np.hypot((dx * u + dy * v) / r.uniform(1., 2.6), -dx * v + dy * u); a = S_(rad * 1.9, rad * 1.3, e)[..., None]; c[sl] = c[sl] * (1 - a * .35) + a * .35 * np.array([.52, .43, .40]); a = S_(rad, rad * .55, e)[..., None]; c[sl] = c[sl] * (1 - .8 * a) + .8 * a * np.array([.27, .11, .10])
    return c
def grain(V, ax):
    """for the cut (x, y: BW) and for the opening's floor (x, the root of z: as its net tells it, br_open.py)"""
    gx, gy, f, c, S = section(); X, D, u, t, end = ribbon(); cq, ct = core(X); MAP, dx, dy = raster(X, D, cq, ct); k = 4; m = MAP[::k, ::k]; white = m > 2700; f = ways(white, (m > 2700) & (m < 5000), white & (dy[::k][:, None] < -31.5), .16); BW = [dx[0], dx[-1], dy[0], dy[-1]]; wall = streaks(f, white, 26, (640, 1152), 21, ((dx[-1] - dx[0]) / 1152, (dy[-1] - dy[0]) / 640))
    o = np.load(os.path.join(WORK, 'open.npz')); x0, x1, z1 = o['box']; n = (236, 256); Xf, Zf = np.meshgrid(x0 + (np.arange(n[1]) + .5) / n[1] * (x1 - x0), ((np.arange(n[0]) + .5) / n[0]) ** 2 * z1); Yf = wedge(Xf, Zf); d = ndimage.map_coordinates(V, [(Zf - BOX[2, 0]) / (BOX[2, 1] - BOX[2, 0]) * NV[2] - .5, (Yf - BOX[1, 0]) / (BOX[1, 1] - BOX[1, 0]) * NV[1] - .5, (Xf - BOX[0, 0]) / (BOX[0, 1] - BOX[0, 0]) * NV[0] - .5], order=1, mode='nearest')
    # (its plane is told by the root of z: solved on a level one, then laid over)
    nz = 200; zz = np.linspace(0, z1, nz); q = np.sqrt(zz / z1) * n[0] - .5; lv = lambda a: ndimage.map_coordinates(a, np.meshgrid(q, np.arange(n[1]), indexing='ij'), order=1, mode='nearest'); dl = lv(d); xx = x0 + (np.arange(n[1]) + .5) / n[1] * (x1 - x0); white = dl > 2700; src = (np.hypot((xx[None] - XC) / 9., (zz[:, None] - 0) / 4.) < 1) & white; f = ways(white, white & (dl < 4200), src, .24); g = streaks(f, white, 70, (800, 1024), 22, ((x1 - x0) / 1024, z1 / 800)); jj = ((np.arange(800) + .5) / 800) ** 2 * 800 - .5; fl = np.stack([ndimage.map_coordinates(g[..., c_], np.meshgrid(jj, np.arange(1024), indexing='ij'), order=1, mode='nearest') for c_ in range(3)], -1); return wall, BW, fl, g
if __name__ == '__main__':
    V, ax = field(); wall, BW, fl, flat_ = grain(V, ax); np.savez(os.path.join(WORK, 'deep.npz'), V=V.astype(np.float32), wall=wall.astype(np.float32), BW=BW, floor=fl.astype(np.float32))
    Image.fromarray((np.concatenate([wall[::-1], flat_[:, :1024].repeat(1, 0)[:, :1152] if 0 else np.pad(flat_, ((0, 0), (0, 128), (0, 0)))], 0) * 1.6 * 255).clip(0, 255).astype(np.uint8)).save(os.path.join(WORK, 'grain.png'))
