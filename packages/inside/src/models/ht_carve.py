"""The window in the heart's wall as a carved piece (read by ht_pit.py; by itself it makes pictures to judge it by: python ht_carve.py <folder>).
What it follows: dissected and fractured walls of the left chamber and a scanning micrograph (Stephenson and others, J Cardiovasc Dev Dis 2018;5:34, CC BY; Hales and others, Prog Biophys Mol Biol 2012;110:319, CC BY; looked at for form, nothing traced): the wall is built of bundles, one to two
millimetres broad, that lie beside each other like fingers, part and join again, with thin pale tissue in the seams; from outside to inside they turn by some 120 degrees (Streeter and others, Circ Res 1969;24:339).
The frame is ht_pit.py's: millimetres, x round the heart, y to its base, z out of the wall. A row is one bed of bundles: which way it runs, how deep its backs lie, how thick it is. Where a row is taken away its bundles are parted along their seams and torn across at
their ends, each a little further than the next. So every step of the window is made of the rounded flanks and the frayed ends of what was torn there: nothing is sawn but the first cut, through the skin."""
import os, sys
sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../tools/forms'))
from kit import *
import numba as nb
from scipy import ndimage as nd
from skimage import measure
RAD = np.pi / 180; UU = np.arange(-17, 17.05, .1); NU = len(UU)
def nz(seed): n = Noise(seed); return lambda a, b=0., c=0.: n(np.stack(np.broadcast_arrays(np.asarray(a, F), np.asarray(b, F), np.asarray(c, F)), -1).reshape(-1, 3).astype(F)).reshape(np.broadcast(np.asarray(a), np.asarray(b), np.asarray(c)).shape).astype(float)
NA, NB, NC = nz(7), nz(19), nz(37)
ss = lambda x, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1))
class Row:
    """th: which way its bundles run (degrees, from x to y); top: how deep their backs lie; H: how thick it is; marks: the seams where they are given (else drawn by chance between `a` and `b` mm apart)."""
    def __init__(s, th, top, H, seed, marks=None, a=1.45, b=2.2, still=False):
        s.th, s.top, s.H = th * RAD, top, H; g = rng(seed); m = list(marks) if marks else [0.]
        while m[-1] < 17: m.append(m[-1] + g.uniform(a, b))
        while m[0] > -17: m.insert(0, m[0] - g.uniform(a, b))
        m = np.array(m); s.n = n = len(m) - 1; w = .85 * NA(UU[None] / 6.5, m[:, None] * .16, seed) + .34 * NB(UU[None] / 2.6, m[:, None] * .55, seed + 3.) + .06 * NC(UU[None] / .8, m[:, None], seed)
        if still: w = w * (1 - np.exp(-(UU / 3.2) ** 6)[None] * np.exp(-(m / 1.7) ** 6)[:, None])     # (our own bundle runs straight where the cells will stand)
        s.B = m[:, None] + w; s.lift = g.uniform(-.17, .20, n); own = np.argmin(np.abs(.5 * (m[1:] + m[:-1]))); s.own = own; s.lift[own] = 0 if still else s.lift[own]
        s.ua, s.ub = np.full(n, 1e3), np.full(n, -1e3); s.seed = seed; s.m = m
        # (a bundle parts in two for a while: a finer seam along it, from where to where, how far across)
        s.fine = np.stack([g.uniform(-13, 7, n), g.uniform(6, 14, n), g.uniform(-.42, .42, n), g.uniform(.5, 1.1, n)], 1); s.fine[own, 3] = 0 if still else s.fine[own, 3]
    def uv(s, x, y): c, q = np.cos(s.th), np.sin(s.th); return x * c + y * q, y * c - x * q
    def take_away(s, region, jit=.36, seed=1):     # region(x, y) > 0: where this row is gone; every bundle from its own tear to its own tear
        g = rng(1000 + s.seed + seed); c, q = np.cos(s.th), np.sin(s.th)
        for i in range(s.n):
            v = .5 * (s.B[i] + s.B[i + 1]); r = region(UU * c - v * q, UU * q + v * c) > 0
            if r.sum() > 6: w = np.where(r)[0]; s.ua[i] = UU[w[0]] + g.uniform(-jit, jit); s.ub[i] = UU[w[-1]] + g.uniform(-jit, jit)
@nb.njit(parallel=True, fastmath=True)
def fill(D, I, G, xs, ys, zs, SK, c, q, B, lift, ua, ub, fine, top, H, u0, row, fr, k0):
    """The row's bundles into the field: D the distance (inside below 0), I whose place it is (row, and G how near a seam)."""
    n = B.shape[0] - 1
    for a in nb.prange(len(xs)):
        for b in range(len(ys)):
            u = xs[a] * c + ys[b] * q; v = ys[b] * c - xs[a] * q; f = (u - u0) / .1; j = int(f)
            if j < 0 or j >= B.shape[1] - 1: continue
            f -= j; i = -1
            for k in range(n):
                if B[k, j] * (1 - f) + B[k, j + 1] * f <= v < B[k + 1, j] * (1 - f) + B[k + 1, j + 1] * f: i = k; break
            if i < 0: continue
            for k in range(max(0, i - 1), min(n, i + 2)):
                lo = B[k, j] * (1 - f) + B[k, j + 1] * f; hi = B[k + 1, j] * (1 - f) + B[k + 1, j + 1] * f; h = .5 * (hi - lo); s = (v - .5 * (lo + hi)) / h; e_ = 9.
                if ua[k] < 900: e_ = min(u - ua[k] - fr[a, b], ub[k] - u - fr[b % fr.shape[0], a % fr.shape[1]])
                else: e_ = -9.
                if e_ > .8: continue
                gr = 0.
                if fine[k, 3] > 0:
                    t = min(max(min(u - fine[k, 0], fine[k, 0] + fine[k, 1] - u) / 3., 0.), 1.); g_ = (s - fine[k, 2] - .12 * np.sin(u * .9 + k)) * h / .17; gr = .30 * fine[k, 3] * t * np.exp(-abs(g_) ** 1.5)
                for d in range(len(zs)):
                    w = SK[a, b] - zs[d] - top - lift[k] - gr; t = (w - .5 * H) / (.5 * H); p = (abs(s) ** 2.15 + abs(t) ** 2.15) ** (1 / 2.15); o = (p - 1) * min(h, .5 * H)
                    if k == i and t > -.62 and t < .9:     # (between two of them the seam is filled, where both are there)
                        nb_ = i + (1 if s > 0 else -1)
                        if 0 <= nb_ < n and not (ua[nb_] < u < ub[nb_]): f_ = max((-.34 - t) * .5 * H, -.2); h_ = max(.16 - abs(o - f_), 0.) / .16; o = min(o, f_) - h_ * h_ * .04
                    if e_ > -.6 and e_ < .5: e_ = e_ + 0.; q_ = .085 * np.sin(v * 37. + 2.6 * np.sin(w * 7. + k)) * np.sin(w * 33. + 2.2 * np.sin(v * 6. + k * 2.)) + .06 * np.sin(v * 15. + w * 9. + k)
                    else: q_ = 0.
                    e = e_ + q_; m = max(o, e)
                    if o > -k0 and e > -k0: x_ = max(o + k0, 0.); y_ = max(e + k0, 0.); m = min(max(o, e), -k0) + np.sqrt(x_ * x_ + y_ * y_)     # (a torn end is blunt)
                    if m < D[a, b, d]:
                        D[a, b, d] = m; I[a, b, d] = row
                        G[a, b, d] = max(1 - (1 - abs(s)) * h / .22, .8 * gr / .30, 0.)
def carve(rows, outside, skin, base, lo, hi, h):
    """The solid as one skin of triangles. outside(x, y): > 0 inside the first cut (mm from its edge); skin(x, y): how high the heart's skin stands; base(x, y): the same without its bumps, which the rows follow. Returned: a mesh with row (0 the cut wall under the skin, 1.. the rows), seam, wide (mm under the skin)."""
    xs, ys, zs = (np.arange(lo[k], hi[k] + h / 2, h) for k in range(3)); X, Y = np.meshgrid(xs, ys, indexing='ij'); SK, SZ = base(X, Y).astype(float), skin(X, Y).astype(float); IN = outside(X, Y); D = np.full((len(xs), len(ys), len(zs)), 9., F); I = np.zeros(D.shape, np.int8); G = np.zeros(D.shape, F); say('the field', D.shape)
    for r, R_ in enumerate(rows, 1):
        U_, V_ = R_.uv(X, Y); fr = .22 * NB(V_ / .42, U_ / 6., r * 3.) + .14 * NC(V_ / .15, U_ / 4., r * 5.); fill(D, I, G, xs, ys, zs, SK, np.cos(R_.th), np.sin(R_.th), R_.B, R_.lift, R_.ua, R_.ub, R_.fine, R_.top, R_.H, UU[0], r, fr.astype(float), .34)
    W = SZ[..., None] - zs[None, None]; rag = .05 * NB(X / .5, Y / .5, 2.) + .03 * NC(X / .16, Y / .16, 1.); wall = (IN + rag)[..., None] + .10 * np.minimum(W, 1.6) + .07 * nz(53)(X[..., None] / .9, Y[..., None] / .9, W / .22).astype(F)      # (the first cut: through the skin, its fat and the outermost muscle, a little wavy from layer to layer)
    out = np.maximum(wall, -W); m = out < D; D = np.where(m, out, D).astype(F); I[m] = 0; G[m] = 0; D = nd.gaussian_filter(D, .7); V, T, _, _ = measure.marching_cubes(D, 0.); c = V[T].mean(1)
    P = V * h + np.array(lo); q = lambda A, o=1: nd.map_coordinates(A, V.T, order=o, mode='nearest'); e = 1.0; g = np.stack([nd.map_coordinates(D, (V + np.eye(3)[k] * e).T, order=1, mode='nearest') - nd.map_coordinates(D, (V - np.eye(3)[k] * e).T, order=1, mode='nearest') for k in range(3)], 1); N = norm(g).astype(F)
    m = Mesh(P.astype(F), T.astype(np.int64), N); t = m.pos[m.idx]; up = np.einsum('ij,ij->i', np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]), N[m.idx].mean(1)); m.idx = np.where(up[:, None] > 0, m.idx, m.idx[:, ::-1]); z = nd.map_coordinates(SZ, V[:, :2].T, order=1, mode='nearest') - P[:, 2]
    m.set(row=nd.map_coordinates(I, np.round(V).astype(int).T, order=0, mode='nearest').astype(F), seam=np.clip(q(G), 0, 1).astype(F), wide=z.astype(F), rim=nd.map_coordinates(IN, V[:, :2].T, order=1, mode='nearest').astype(F)); return m
def back(R_, x, y):
    """How far under the wall's skin a row's back lies at a place, and how near a seam that is (0 to 1): the same shape as `fill` gives it, as a plain function, for the floor the story makes itself (sets/ht_pit.js)."""
    x, y = np.broadcast_arrays(np.asarray(x, float), np.asarray(y, float)); sh = x.shape; u, v = R_.uv(x.ravel(), y.ravel()); f = np.clip((u - UU[0]) / .1, 0, NU - 1.001); j = f.astype(int); f = f - j; B = R_.B[:, j] * (1 - f) + R_.B[:, j + 1] * f; i = np.clip((B <= v).sum(0) - 1, 0, R_.n - 1); k = np.arange(len(u)); lo, hi = B[i, k], B[i + 1, k]; h = .5 * (hi - lo); s = np.clip((v - .5 * (lo + hi)) / h, -1, 1)
    a, L, at, how = R_.fine[i].T; t = np.clip(np.minimum(u - a, a + L - u) / 3., 0, 1); gr = .30 * how * t * np.exp(-np.abs((s - at - .12 * np.sin(u * .9 + i)) * h / .17) ** 1.5); d = np.minimum(.5 * R_.H * (1 - (1 - np.abs(s) ** 2.15) ** (1 / 2.15)), .5 * R_.H * .66 + .02); return (R_.top + R_.lift[i] + gr + d).reshape(sh), np.clip(np.maximum(1 - (1 - np.abs(s)) * h / .22, .8 * gr / .30), 0, 1).reshape(sh)
# ------------------------------------------------------------- our window --
AX = -70 * RAD; DEEP = 2.6; WAYS = (-62., 0., 60.); TOPS = (1.15, DEEP, 4.25)
def turn(x, y, t): return x * np.cos(t) + y * np.sin(t), y * np.cos(t) - x * np.sin(t)
def first(x, y):     # the first cut: a spindle from the upper left to the lower right, through skin and fat (mm inside its edge, about)
    u, v = turn(np.asarray(x, float) - .3, np.asarray(y, float) + .1, AX); q = np.abs(u / 12.2); wide = 6.7 * np.clip(1 - q ** 2.6, 0, 1) ** .66; return np.where(q < 1, wide - np.abs(v + .30 * NA(u / 3.6, 1.)) + .26 * NA(u / 2.4, 5., np.sign(v) * 3.) + .07 * NB(u / .6, 9., np.sign(v)), -1.) * .92
def window():
    """The three rows: the outer one aslant, seen as the first step; the middle one level, our own bundle in it; the inner one aslant the other way, the deepest step."""
    outer = Row(WAYS[0], TOPS[0], 1.36, 3, a=1.45, b=2.1); mid = Row(WAYS[1], TOPS[1], 1.55, 11, marks=[-4.35, -2.62, -1.0, 1.0, 2.7, 4.55], a=1.5, b=2.1, still=True); inner = Row(WAYS[2], TOPS[2], 1.6, 23, a=1.5, b=2.2)
    outer.take_away(lambda x, y: np.minimum(first(x, y) - .42, 4.7 + .25 * np.sin(x * .9) - y)); mid.take_away(lambda x, y: np.minimum(first(x, y) - .95, -4.2 - y + .0 * x), jit=.5); return [outer, mid, inner]
def lamp(): r = 17.797 * RAD; k = np.array([-.50, .62, .72]); return norm(np.array([k[0] * np.cos(r) + k[1] * np.sin(r), k[1] * np.cos(r) - k[0] * np.sin(r), k[2]]))     # (the pit's own lamp, from the upper left as one sees it, higher than the room's: so that it reaches the lowest step)
if __name__ == '__main__':
    from PIL import Image
    out = sys.argv[1]; h = .11 if '--quick' in sys.argv else .07; sk = lambda x, y: -.010 * x * x - .003 * y * y; rows = window(); m = carve(rows, first, sk, sk, (-8.6, -12.6, -7.2), (9.4, 12.8, .5), h); say('triangles', m.tris)
    base = Mesh(np.array([[-60, -60, -8], [60, -60, -8], [60, 60, -8], [-60, 60, -8]], F), np.array([[0, 1, 2], [0, 2, 3]])); K = lamp(); sc = Scene([m, base]); bake(m, sc, K.astype(F), rays=64, reach=2.2, soft=.22, thick=.2, eps=.01, key_rays=32); say('lit')
    deep = np.asarray(Image.open(os.environ['WORK'] + '/ht_net/deep.png').convert('RGB').resize((1280, 896), Image.BOX)).astype(F) / 255; deep = deep ** 2; high = nd.gaussian_filter(np.load(os.environ['WORK'] + '/ht_net/high.npy'), .8); Hh, Hw = high.shape
    def tex(A, a, b): n, w = A.shape[:2]; f = lambda t: 1 - np.abs(1 - np.mod(t, 2)); x, y = f(a / 4. + .5) * (w - 1), f(b / 2.8 + .5) * (n - 1); return np.stack([nd.map_coordinates(A[..., k] if A.ndim == 3 else A, [y, x], order=1, mode='nearest') for k in range(3 if A.ndim == 3 else 1)], -1)
    def view(name, lw, ax, ay, W_=760, H_=760, mm=None):
        unit = 10 ** lw * 1000; r = 17.797 * RAD; right, up = np.array([np.cos(-r), np.sin(-r), 0]), np.array([-np.sin(-r), np.cos(-r), 0]); at = right * ax + up * ay + np.array([0, 0, -1.8]); eye = at + np.array([0, 0, 2.8 * unit]); f = W_ / 2 / (3.3 / 2.8)     # (a square of 3.3 view units)
        jx, jy = np.meshgrid(np.arange(W_) - W_ / 2 + .5, H_ / 2 - np.arange(H_) - .5); d = norm((right[None, None] * jx[..., None] + up[None, None] * jy[..., None]) / f + np.array([0, 0, -1.])).reshape(-1, 3).astype(F); o = np.broadcast_to(eye.astype(F), d.shape).copy(); R = sc.e.run(o, d, query='INTERSECT', output=1); p = R['primID'].astype(np.int64); g = R['geomID']; ok = (g == 0) & (p >= 0); p = np.where(ok, p, 0); w = np.stack([1 - R['u'] - R['v'], R['u'], R['v']], 1); t = m.idx[p]; I_ = lambda A: np.einsum('ij,ij...->i...', w, A[t]); P = I_(m.pos); N = norm(I_(m.nrm)); ao, key, seam, row, wide = (I_(m.at[k]) for k in ('ao', 'key', 'seam', 'row', 'wide')); row = np.round(m.at['row'][t[:, 0]])
        th = np.select([row == 1, row == 2, row == 3], [WAYS[0] * RAD, 0., WAYS[2] * RAD], WAYS[0] * RAD); a, b = P[:, 0] * np.cos(th) + P[:, 1] * np.sin(th) + row * 1.7 * (row != 2), P[:, 1] * np.cos(th) - P[:, 0] * np.sin(th) + row * 1.3 * (row != 2); col = tex(deep, a, b); e = .012; sx, sy = (tex(high, a + e, b) - tex(high, a - e, b))[:, 0] / 2e3 / e, (tex(high, a, b + e) - tex(high, a, b - e))[:, 0] / 2e3 / e; end = ss(np.abs(N[:, 0] * np.cos(th) + N[:, 1] * np.sin(th)), .5, .8); k = (1 - end) * np.clip((-2.0 - lw) * 1.6, 0, 1) * .8; T_ = np.stack([np.cos(th), np.sin(th), 0 * th], 1); B_ = np.cross(np.array([0, 0, 1.]), T_); N2 = norm(N - (T_ * (sx * k)[:, None] + B_ * (sy * k)[:, None]))
        col = col * (1 - end[:, None]) + np.array([.30, .075, .070]) * end[:, None]; rim = row == 0; fat = rim & (wide < .45); col = np.where(rim[:, None], np.array([.32, .075, .066]), col); col = np.where(fat[:, None], np.array([.60, .36, .16]), col); s_ = ss(seam, .30, .95) * ~rim * (.12 + .55 * np.clip(.5 + 1.1 * NA(a / 1.9, b / 1.1, row), 0, 1)); col = col + (np.array([.56, .33, .27]) - col) * s_[:, None]
        by = P[:, 1]; mark = (row == 2) * (1 - ss(np.abs(by), .8, 1.25)); col = col * (.80 + .45 * mark)[:, None]
        L = np.clip(N2 @ K, 0, 1) * key; Vw = norm(eye - P); hv = norm(Vw + K); spec = np.clip((N2 * hv).sum(1), 0, 1) ** 38 * key; amb = .42 * (.10 + .90 * ao) * (.65 + .35 * N2[:, 2]); c = col * (1.75 * L + amb)[:, None] + np.array([1., .93, .85]) * (.055 * spec)[:, None]; c = np.where(ok[:, None], c, 0); Image.fromarray((np.clip(1 - np.exp(-1.5 * c), 0, 1).reshape(H_, W_, 3) ** (1 / 2.2) * 255).astype(np.uint8)).save(f'{out}/{name}.jpg', quality=90)
    for n_, lw, ax, ay in (('c21', -2.3, -1., -1.), ('c25', -2.6, -.7, -.9), ('c28', -2.9, -.2, -.3)): view(n_, lw, ax, ay)
    say('looked at')
