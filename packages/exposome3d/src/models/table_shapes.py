"""The breakfast table's things, as patches (table_kit.py): table, linen, pewter plate, half-peeled lemon, toast, knife, cup, spoon, chamber stick and candle, pills, window and wall (notes/table.md).
usage: TABLE_WORK=<folder> TABLE_PH=<folder of the Poly Haven files> python table_shapes.py      writes <folder>/hi.npz (for baking), lo.npz (what is drawn), paint/*.png
Poly Haven (CC0): the lemon's skin and outline (`lemon`), the table top (`wood_table_worn`)."""
import os, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, numba
from PIL import Image
from scipy.ndimage import map_coordinates, gaussian_filter
from kit import Noise
from table_kit import *
PH = os.environ.get('TABLE_PH') or '.'
N1, N2, N3 = Noise(3), Noise(11), Noise(29)
TAU = 2 * np.pi

@numba.njit(cache=True)
def _cells(X, Y, seed, jit):
    n = X.size; D = np.empty(n, np.float32); E = np.empty(n, np.float32); I = np.empty(n, np.float32)
    def h(i, j, k):
        q = (i * 374761393 + j * 668265263 + k * 1442695041) & 0xffffffff; q = ((q ^ (q >> 13)) * 1274126177) & 0xffffffff; q = ((q ^ (q >> 16)) * 1911520717) & 0xffffffff; return ((q ^ (q >> 15)) & 0xffffff) / 16777216.0
    for k in range(n):
        x = X[k]; y = Y[k]; i = int(np.floor(x)); j = int(np.floor(y)); a = 9.0; b = 9.0; w = 0.0
        for dj in range(-1, 2):
            for di in range(-1, 2):
                p = i + di + .5 + jit * (h(i + di, j + dj, seed) - .5) - x; q = j + dj + .5 + jit * (h(i + di, j + dj, seed + 7) - .5) - y; d = p * p + q * q
                if d < a: b = a; a = d; w = h(i + di, j + dj, seed + 13)
                elif d < b: b = d
        D[k] = np.sqrt(a); E[k] = np.sqrt(b); I[k] = w
    return D, E, I
def cells(x, y, seed=1, jit=.9): x, y = np.broadcast_arrays(np.asarray(x, np.float64), np.asarray(y, np.float64)); d, e, i = _cells(x.ravel(), y.ravel(), seed, jit); return d.reshape(x.shape), e.reshape(x.shape), i.reshape(x.shape)
def p3(x, y, z=0.): return np.stack(np.broadcast_arrays(x, y, z), -1).astype(np.float32)
def noi(N, x, y, z=0., f=1., n=1): return N.fbm(p3(x, y, z), f, n) if n > 1 else N(p3(x, y, z), f)
def picture(f, grey=False): a = np.asarray(Image.open(os.path.join(PH, f)).convert('L' if grey else 'RGB'), np.float32) / 255; return a if grey else lin(a)
def look(a, u, v): h, w = a.shape[:2]; c = [np.mod(v, 1) * h - .5, np.mod(u, 1) * w - .5]; return map_coordinates(a, c, order=1, mode='grid-wrap') if a.ndim == 2 else np.stack([map_coordinates(a[..., k], c, order=1, mode='grid-wrap') for k in range(3)], -1)
def table_of(P, n=700):
    """A profile (r, y) as a function of t, even along its length, smooth."""
    q = even(spline(P, np.linspace(0, 1, n)), n); return lambda t: np.stack([np.interp(t, np.linspace(0, 1, n), q[:, k]) for k in (0, 1)], -1)
def disc_uv(rad): return (lambda S, Tt: (.5 + .5 * rad(Tt) * np.cos(TAU * S), .5 + .5 * rad(Tt) * np.sin(TAU * S)))
P_ = []
def add(*a, **k): p = Patch(*a, **k); P_.append(p); return p

# ================================================================ the table ==
WOOD, WH = picture('wood_table_worn_Diffuse.jpg'), picture('wood_table_worn_Displacement.jpg', True)
X0, X1, Z0, Z1, TH_, RAD = -1.08, 1.12, -.5, .5, .062, .013
def wood(x, z, dark=1.):   # boards of the same oak, each cut from another place in the tree
    b = np.floor((z + .5) / .335); g = np.abs((z + .5) / .335 - np.round((z + .5) / .335)) * .335; c = look(WOOD, x * .62 + .31 * b, z * .62 + .23 + .37 * b); m = c.mean(-1, keepdims=True); c = m + (c - m) * .78
    seam = 1 - .86 * np.exp(-(g / .0032) ** 2); worn = .72 + .5 * ss(-.35, .5, noi(N1, x, z, 0, 2.3, 3)); ring = 1 - .30 * np.exp(-((np.hypot(x - .93, (z - .22)) - .088) / .0042) ** 2) * (.35 + .65 * ss(-.2, .5, noi(N2, x, z, 0, 9)))
    return np.clip(c * (1.05 * dark * seam * worn * ring)[..., None], 0, 1)
def woodh(x, z): b = np.floor((z + .5) / .335); g = np.abs((z + .5) / .335 - np.round((z + .5) / .335)) * .335; return .0042 * (look(WH, x * .62 + .31 * b, z * .62 + .23 + .37 * b) - .5) - .0042 * np.exp(-(g / .0032) ** 2) + .0016 * noi(N1, x, z, 0, 3.1, 2)
sx = lambda S: np.where(S < .16, X0 + (0.02 - X0) * S / .16, .02 + (X1 - RAD - .02) * (S - .16) / .84)
isx = lambda u: u
def top(S, Tt, fine): x, z = sx(S), Z0 + RAD + (Z1 - Z0 - 2 * RAD) * Tt; return p3(x, T + (woodh(x, z) if fine else -.016 * (S < .08)), z).astype(float)   # (as drawn it sinks a little under the cloth, whose bend there is drawn in few faces)
add('top', top, (704, 640), (900, 800), ([0, .16, .4, .7, 1], [0, .33, .66, 1]), lambda S, Tt, P: wood(P[..., 0], P[..., 2]), flip=True, rough=lambda S, Tt, P: .46 + .16 * noi(N2, P[..., 0], P[..., 2], 0, 4, 2), inv=lambda u, v: (u, v), paint=1, grain=(1, 2.2, .22, .0), kind=1)
def edge(along, out, L, name, chart, hi, lo, end=False, flip=False):
    prof = even(np.array([(-RAD, 0)] + [(-RAD + RAD * np.sin(a), -RAD + RAD * np.cos(a)) for a in np.linspace(.15, np.pi / 2, 7)] + [(0, -TH_ + .008), (-.008, -TH_), (-.05, -TH_)]), 200)
    def pos(S, Tt, fine):
        o = np.interp(Tt, np.linspace(0, 1, 200), prof[:, 0]); y = np.interp(Tt, np.linspace(0, 1, 200), prof[:, 1]); l = L[0] + (L[1] - L[0]) * S; wear = (.006 * ss(.1, .9, noi(N3, l, 0, 0, 5, 3)) + .004 * ss(.3, .7, noi(N2, l, 1, 0, 23, 2))) * np.exp(-((Tt - .16) / .12) ** 2); p = np.zeros(S.shape + (3,)); p[..., along] = l; p[..., 2 - along] = out + (o - wear) * (1 if out > 0 else -1); p[..., 1] = T + y - .5 * wear
        if fine: p[..., 2 - along] += .0016 * noi(N1, l * (1 if end else .25), y * 6, out, 40, 2) * (1 if out > 0 else -1)
        elif not end: u_ = .018 * (1 - ss(.02, .12, l)); p[..., 1] -= u_; p[..., 2 - along] -= u_   # (as drawn it keeps a little behind the cloth's few faces)
        return p
    def col(S, Tt, P):
        l = P[..., along]; y = P[..., 1] - T
        if end: r = np.hypot((l + .21) % .335 - .15 + .02 * noi(N2, l, y * 3, 0, 9), y * 1.0 - .11); k = .5 + .5 * np.sin(r * 620 + 3 * noi(N1, l, y, 0, 20)); return np.clip(lin('#4a2b17') * (.55 + .45 * k + .25 * noi(N3, l * 2, y * 2, 0, 60))[..., None], 0, 1)
        c = wood(l, np.full_like(l, .47 if out > 0 else -.47) + .4 * y, .92); return np.clip(c * (1 + .5 * np.exp(-((Tt - .16) / .1) ** 2))[..., None], 0, 1)
    return add(name, pos, chart, hi, lo, col, flip=flip, rough=.5, inv=lambda u, v: (u, v), paint=1, kind=1, grain=(1, 2.2, .2, 0))
edge(0, Z1, (X0 + RAD, X1 - RAD), 'edgef', (1000, 56), (1400, 50), (14, [0, .08, .16, .26, .62, .74, 1]))
edge(2, X1, (Z0 + RAD, Z1 - RAD), 'edger', (400, 56), (700, 50), (8, [0, .08, .16, .26, .62, .74, 1]), end=True, flip=True)
def board(name, a, b, y0, y1, along, at, chart, flip=False): add(name, lambda S, Tt, fine: (lambda l, y: p3(l, y, at) if along == 0 else p3(at, y, l))(a + (b - a) * S, y1 + (y0 - y1) * Tt).astype(float), chart, (60, 12), (6, 1), lambda S, Tt, P: wood(P[..., along], P[..., 1] * 1.3 + .2, .75), flip=flip, rough=.6, kind=1, grain=(1, 2, .2, .3))
board('apronf', X0 + .06, X1 - .06, T - .062 - .15, T - .06, 0, Z1 - .055, (440, 40)); board('apronr', Z0 + .06, Z1 - .06, T - .062 - .15, T - .06, 2, X1 - .055, (200, 40), True)
LEN = T - .062 - FLOOR; LEG = table_of([(.042, 0), (.042, -.16), (.04, -.165), (.026, -.172), (.03, -.185), (.034, -.2), (.024, -.215), (.030, -.27), (.0355, -.36), (.0345, -.46), (.0300, -.70), (.0245, -1.10), (.0200, -1.45), (.0185, -1.60), (.0270, -1.625), (.0275, -1.645), (.0190, -1.665), (.0225, -1.70), (.0290, -1.74), (.0265, -LEN + .015), (.0215, -LEN)], 1400)
def leg(cx, cz):
    def pos(S, Tt, fine): q = LEG(Tt); a = TAU * S; sq = ss(-.17, -.155, q[..., 1]); r = q[..., 0] * (1 + sq * (1 / np.maximum(np.abs(np.cos(a)), np.abs(np.sin(a))) - 1)); return p3(cx + r * np.cos(a), T - .062 + q[..., 1], cz + r * np.sin(a)).astype(float)
    return pos
LT = [0, .04, .085, .092, .098, .104, .11, .118, .135, .16, .2, .26, .4, .6, .8, .866, .878, .888, .90, .92, .945, .975, 1]
for n_, cx, cz, ch in (('leg', X1 - .075, Z1 - .075, (110, 250)), ('leg2', X1 - .075, Z0 + .075, (64, 170)), ('leg3', X0 + .075, Z1 - .075, (64, 170)), ('leg4', X0 + .075, Z0 + .075, (48, 130))): add(n_, leg(cx, cz), ch, (48, 220), (14, LT), lambda S, Tt, P, cx=cx: wood(P[..., 1] * 1.2 + cx, S * .3 - .2, .8), wrap=True, flip=True, rough=.5, kind=1, grain=(1, 2, .2, .3))

# ================================================================ the linen ==
CL = np.load(os.path.join(WORK, 'cloth.npy')).astype(float); CL = np.stack([gaussian_filter(CL[..., k], .7, mode='nearest') for k in range(3)], -1); nx, nz = CL.shape[:2]
# under a plate or a cup it lies flat
for c, r in ((PLATE, .125), (DISH, .135), (GLASS, .075)): d = np.hypot(CL[..., 0] - c[0], CL[..., 2] - c[2]); k = 1 - ss(r, r + .07, d); CL[..., 1] = CL[..., 1] * (1 - k) + (T + .0036) * k
CL[..., 1] = np.where((CL[..., 2] < Z1 - .012) & (CL[..., 0] > X0 + .012), np.maximum(CL[..., 1], T + .0034), CL[..., 1])
# two large folds in the part that hangs down in front, and a shallow one between: they begin at the table's edge as nothing, grow on the way down, lean, and stand steeper on one side
_d = np.clip(T + .004 - CL[..., 1], 0, None) * (CL[..., 2] > Z1 - .04); _g = ss(.015, .32, _d) * ss(.55, .20, np.abs(CL[..., 0] + .38) - .30); _x = CL[..., 0].copy()
for x0_, lean, w_, am_ in ((-.72, .20, .066, .098), (-.12, -.26, .070, .112), (.16, .12, .046, .050)):
    u_ = (_x - x0_ - lean * _d) / w_; b_ = np.exp(-np.abs(u_ + .30 * np.exp(-u_ * u_)) ** 2.2); CL[..., 2] += am_ * _g * b_; CL[..., 0] -= .34 * am_ * _g * np.tanh(1.4 * u_) * np.exp(-.32 * u_ * u_); CL[..., 1] += .16 * am_ * _g * b_
CL = np.stack([gaussian_filter(CL[..., k], .8, mode='nearest') for k in range(3)], -1)
_q = CL - np.stack([np.clip(CL[..., 0], X0 + RAD, X1 - RAD), np.clip(CL[..., 1], -1.5, T - RAD), np.clip(CL[..., 2], Z0 + RAD, Z1 - RAD)], -1); _l = np.linalg.norm(_q, axis=-1, keepdims=True); CL = np.where((_l > 1e-6) & (_l < RAD + .0042), CL + _q / np.maximum(_l, 1e-6) * (RAD + .0042 - _l), CL)   # (and out of the table's edge again)
_cn = np.cross(np.gradient(CL, axis=1), np.gradient(CL, axis=0)); _cn = norm(_cn); _cn *= np.sign(_cn[nx // 2, nz // 2, 1])
def bic(A, S, Tt): return np.stack([map_coordinates(A[..., k], [S * (nx - 1), Tt * (nz - 1)], order=3, mode='nearest') for k in range(A.shape[-1])], -1)
def cloth(S, Tt, fine):
    p, n = bic(CL, S, Tt), norm(bic(_cn, S, Tt))
    # it was ironed folded: sharp low creases in a grid, up and down by turns, gone where it is pulled
    x, z = S * 1.6, Tt * 1.216; h = 0
    for i, c in enumerate((.36, .86, 1.36)): h = h + (.0052 if i % 2 else -.0044) * np.exp(-np.abs(x - c - .004 * noi(N1, z, i, 0, 4)) / .016) * (.55 + .45 * noi(N2, z, i, 0, 3))
    for i, c in enumerate((.30, .72, 1.02)): h = h + (.0048 if i % 2 else -.0040) * np.exp(-np.abs(z - c - .004 * noi(N1, x, i + 7, 0, 4)) / .016) * (.55 + .45 * noi(N2, x, i + 7, 0, 3))
    for c, r in ((PLATE, .13), (DISH, .145), (GLASS, .08)): h = h * ss(r - .02, r + .05, np.hypot(p[..., 0] - c[0], p[..., 2] - c[2]))
    p = p + n * (h + .0028)[..., None]
    if fine: p = p + n * (.0012 * noi(N3, x, z, 0, 30, 3) + .0007 * noi(N1, x * 1.0, z * 6, 0, 60, 2))[..., None]
    # the hem: folded over and sewn
    e = np.minimum(np.minimum(x, 1.6 - x), np.minimum(z, 1.216 - z)); return p + n * (.0032 * (1 - ss(.022, .027, e)) - (.0022 * np.exp(-((e - .0245) / .0022) ** 2) if fine else 0))[..., None]
def linen(S, Tt, P):   # washed many times: a little uneven, thicker threads here and there, one old coffee stain
    x, z = S * 1.6, Tt * 1.216; m = noi(N1, x, z, 0, 2.5, 3); th = noi(N2, x * .7, z * 9, 0, 34, 2) + noi(N2, x * 9, z * .7, 5, 34, 2); st = np.exp(-((np.hypot(x - 1.02, z - .93) + .004 * noi(N3, x, z, 0, 20, 2) - .030) / .0035) ** 2) * .5 + .35 * (np.hypot(x - 1.02, z - .93) < .030)
    return np.clip(lin('#e9e2d4') * (1 + .05 * m + .05 * th)[..., None] * (1 - .30 * st[..., None] * np.array([.12, .45, 1.])), 0, 1)
def knots(ax, n):   # the drawn mesh is close where the cloth bends, wide where it lies
    c = np.linalg.norm(np.diff(CL, 2, axis=ax), axis=-1); c = np.sort(c, axis=1 - ax); c = c[:, -14:].mean(1) if ax == 0 else c[-14:].mean(0); c = gaussian_filter(np.r_[c[0], c, c[-1]], 1.5); w = np.r_[0, np.cumsum(.35 * c.mean() + c)]; w = np.interp(np.arange(len(c) + 0), np.arange(len(w)) - .5, w); w = (w - w[0]) / (w[-1] - w[0]); return np.interp(np.linspace(0, 1, n + 1), w, np.linspace(0, 1, len(w)))
add('cloth', cloth, (1000, 770), (700, 520), (knots(0, 138), knots(1, 104)), linen, flip=True, rough=.85, kind=2, grain=(6, 15, .30, .20))

# ================================================================ pewter plate, lemon, peel ==
def round_(name, at, prof, chart, hi, lo, col, wob=.0, seed=0, planar=None, tilt=None, **k):
    f = table_of(prof); R = max(p[0] for p in prof) if planar is None else planar
    def pos(S, Tt, fine):
        q = f(Tt); a = TAU * S; w = 1 + wob * noi(N1, np.cos(a) + seed, np.sin(a), 2 * q[..., 1], 1.3, 2); p = np.stack([q[..., 0] * w * np.cos(a), q[..., 1] + .35 * wob * q[..., 0] * noi(N2, np.cos(a), np.sin(a) + seed, 0, .9), q[..., 0] * w * np.sin(a)], -1); return (rot(p, tilt[:3], tilt[3]) if tilt else p) + at
    if planar is not None: k['uv'] = lambda S, Tt: (lambda r: (.5 + .5 * r * np.cos(TAU * S), .5 + .5 * r * np.sin(TAU * S)))(f(Tt)[..., 0] / R)
    return add(name, pos, chart, hi, lo, col, wrap=True, flip=True, **k)
def pewter(S, Tt, P): return np.clip(lin('#8d8c88') * (1 + .16 * noi(N1, P[..., 0], P[..., 2], P[..., 1], 14, 3) + .10 * noi(N2, P[..., 0], P[..., 2], 0, 60, 2))[..., None], 0, 1)
R = PLATE_R
round_('plate', PLATE + [0, .0065, 0], [(0, .0085), (.05, .0085), (.10, .0085), (.118, .0095), (.130, .015), (.138, .0225), (.148, .0262), (.17, .0285), (R - .010, .0308), (R - .0085, .0335), (R - .003, .034), (R, .0318)], (360, 360), (400, 120), (56, [0, .3, .5, .58, .63, .68, .73, .84, .93, .955, .98, 1]), pewter, wob=.006, planar=R, metal=1, rough=lambda S, Tt, P: .40 + .10 * noi(N2, P[..., 0], P[..., 2], 0, 30, 2), kind=3, grain=(6, 1.6, .05, .0))
round_('plateb', PLATE + [0, .0065, 0], [(R, .0318), (R - .004, .029), (.15, .022), (.136, .015), (.125, .001), (.110, -.0045), (.08, -.0045)], (512, 40), (160, 30), (48, 6), pewter, wob=.006, metal=1, rough=.34, kind=3, grain=(1, 1.6, .1, 0))

# the scan of a lemon as a map of its radius and colour, by direction from its middle (its long axis along z)
def scan():
    f = os.path.join(WORK, 'lemon.npz')
    if os.path.exists(f): d = np.load(f); return d['r'], d['c'], d['h']
    import trimesh; sc = trimesh.load(os.path.join(PH, 'lemon/lemon.gltf'), force='mesh', process=False); V = np.array(sc.vertices); V -= (V.max(0) + V.min(0)) / 2; ax = int(np.argmax(np.ptp(V, axis=0))); V = V[:, [(ax + 1) % 3, (ax + 2) % 3, ax]]; V /= np.ptp(V[:, 2]) / 2; m = trimesh.Trimesh(V, sc.faces, process=False)
    n, k = 900, 450; ph, th = (np.arange(n) + .5) / n * TAU, (np.arange(k) + .5) / k * np.pi; H, Q = np.meshgrid(ph, th, indexing='ij'); D = np.stack([np.sin(Q) * np.cos(H), np.sin(Q) * np.sin(H), np.cos(Q)], -1).reshape(-1, 3)
    loc, ray, tri = m.ray.intersects_location(np.zeros_like(D), D, multiple_hits=False); r = np.ones(len(D)); r[ray] = np.linalg.norm(loc, axis=1); uv = np.array(sc.visual.uv); b = trimesh.triangles.points_to_barycentric(V[sc.faces[tri]], loc); q = (uv[sc.faces[tri]] * b[..., None]).sum(1)
    C = picture('lemon/textures/lemon_diff_2k.jpg'); Nn = picture('lemon/textures/lemon_nor_gl_2k.jpg', True); c = np.zeros((len(D), 3)); c[ray] = look(C, q[:, 0], q[:, 1] if q[:, 1].min() >= 0 else q[:, 1] % 1); h = np.zeros(len(D)); h[ray] = look(Nn, q[:, 0], q[:, 1] % 1)
    r, c, h = r.reshape(n, k).astype(np.float32), c.reshape(n, k, 3).astype(np.float32), h.reshape(n, k).astype(np.float32); np.savez(f, r=r, c=c, h=h); return r, c, h
LR, LC, LHt = scan(); print('lemon: widest', np.round((LR * np.sin((np.arange(450) + .5) / 450 * np.pi)).max(), 3), 'of its half length')
LS = .112; lx, ly, lz = frame(LAX)
def pores(phi, c): x, y = phi * .083, c; d, e, i = cells(x / .0036, y / .0036, 5, .95); d2, e2, i2 = cells(x / .0085, y / .0085, 9, .9); return -(1 - ss(.0, .52, d)) * (.45 + .55 * i) - .6 * (1 - ss(.0, .45, d2)) * (i2 > .35)
def skin(phi, q): u, v = (phi / TAU) % 1, q / np.pi; A = np.concatenate([LR, LR[:1]]); return map_coordinates(A, [u * 900 - .5, np.clip(v * 450 - .5, 0, 449)], order=1, mode='nearest') * LS
def skinc(phi, q): u, v = (phi / TAU) % 1, q / np.pi; c = np.stack([map_coordinates(LC[..., k], [u * 900 - .5, np.clip(v * 450 - .5, 0, 449)], order=1, mode='grid-wrap') for k in range(3)], -1); m = c.mean(-1, keepdims=True); return np.clip((m + (c - m) * 1.06) * np.array([1.18, 1.17, .56]), 0, 1)
ZC, ZB = .046, -.002    # along the axis from the lemon's middle: the cut face; where the skin begins again
def lem(ph, a, r): return LEMON + (r * np.cos(ph))[..., None] * lx + (r * np.sin(ph))[..., None] * ly + a[..., None] * lz
rad_at = lambda ph, a: (lambda q: skin(ph, q) * np.sin(q))(np.arctan2(np.full_like(a, .080), a))
def prof_r(ph, a):   # the skin's distance from the axis at a place a along it (the scan is a map by angle: two steps bring it to a place along the axis)
    q = np.arctan2(.078, a)
    for _ in range(4): r = skin(ph, q); q = np.arctan2(np.maximum(r * np.sin(q), .012), a) if False else np.arccos(np.clip(a / np.maximum(r, 1e-4), -.9999, .9999))
    r = skin(ph, q); return r * np.sin(q), q
PEEL = .0068
def lemon_side(S, Tt, fine):   # t: 0 its far end, up to .72 skin, then the peel's edge, then bare pith to the cut
    ph = TAU * S; a = np.interp(Tt, [0, .02, .10, .25, .5, .72, .75, .97, 1], [-.1115, -.110, -.095, -.07, -.036, ZB - .001, ZB + .0015, ZC - .0015, ZC]); zb = .005 * np.sin(ph * 1. + .6) + .0022 * noi(N1, np.cos(ph), np.sin(ph), 0, 2.2, 2); a = a + zb * ss(.4, .72, Tt) * (1 - ss(.80, .97, Tt)); r, q = prof_r(ph, a)
    peeled = ss(.722, .748, Tt); r = r - PEEL * peeled + (-.0016 * ss(.97, 1., Tt))
    if fine: r = r + (1 - peeled) * .00115 * pores(ph, a) + peeled * (.0011 * noi(N2, ph * 3, a * 30, 0, 1, 3) + .0006 * noi(N3, ph * 30, a * 120, 0, 1, 2)) + .0010 * peeled * np.round(1.5 * noi(N1, np.cos(ph) * 1.6, np.sin(ph) * 1.6, a * 6, 1.))
    return lem(ph, a, np.maximum(r, 1e-4))
def lemon_col(S, Tt, P):
    ph = TAU * S; a = (P - LEMON) @ lz; r = np.linalg.norm(P - LEMON, axis=-1); q = np.arccos(np.clip(a / np.maximum(r, 1e-5), -1, 1)); z = skinc(ph, q) * (1 + .30 * pores(ph, a))[..., None]; w = lin('#f3ead0') * (1 + .06 * noi(N2, ph * 5, a * 60, 0, 1, 3))[..., None]; w = mix(w, lin('#e8cf74'), (.40 * ss(.1, .7, noi(N1, ph * 1.4, a * 26, 3, 1, 3)))[..., None]); return np.clip(mix(z, w, (ss(.722, .742, Tt))[..., None]), 0, 1)
add('lemon', lemon_side, (560, 330), (760, 420), (44, [0, .02, .06, .12, .2, .3, .42, .55, .66, .72, .735, .75, .84, .97, .985, 1]), lemon_col, wrap=True, inv=lambda u, v: (u, v), paint=1, rough=lambda S, Tt, P: .36 + .42 * ss(.72, .745, Tt), coat=.25, kind=5, grain=(2, 13, .16, 0), soft=2.2, thin=.2)
SEG = np.cumsum(np.r_[0, np.random.default_rng(8).uniform(.8, 1.2, 9)]); SEG = SEG / SEG[-1] * TAU
CUTR = lambda ph: prof_r(ph, np.full_like(ph, ZC))[0] - PEEL - .0016
def flesh(ph, r):   # r: 0 to 1 over the cut. How high, what colour, how wet
    ph = np.mod(ph + .10 * (1 - r) * np.sin(3 * ph), TAU); k = np.clip(np.searchsorted(SEG, ph, side='right') - 1, 0, 8); a, b = SEG[k], SEG[k + 1]; x = (ph - a) / (b - a); e = np.minimum(x, 1 - x) * (b - a) * np.maximum(r, .02) * .075; core = .115 + .02 * np.sin(ph * 4); rim = .865 + .012 * np.sin(9 * ph + 1)
    inn = ss(.0009, .0034, e) * ss(core, core + .05, r) * (1 - ss(rim - .035, rim, r))
    # the juice sacs: long drops that point to the core
    u = (x - .5) * (b - a) * (.35 + .65 * r) * .075 / .0062 + 31 * k; v = r * .075 / .0145 + .35 * noi(N1, u, k, 0, .7); d, d2, i = cells(u, v + .5 * np.floor(u), 3 + 0, .8); sac = np.sqrt(np.maximum(1 - (d / .72) ** 2, 0)); gap = 1 - ss(.02, .16, d2 - d)
    h = inn * (.0016 * sac - .0012 * gap) - .0012 * inn + .0006 * (1 - inn) * noi(N2, ph * 6, r * 20, 0, 1, 2); pulp = mix(lin('#e6cf5c'), lin('#f4e79a'), (np.clip(.25 + .6 * i + .3 * sac, 0, 1))[..., None]) * (1 - .42 * gap)[..., None] * (.82 + .25 * r)[..., None]; w = lin('#f6efd8') * np.ones(r.shape + (3,)); c = mix(w, pulp, inn[..., None]); return h, c, inn
def cutface(S, Tt, fine): ph = TAU * S; r = Tt; R_ = CUTR(ph) * r; h = (flesh(ph, r)[0] if fine else 0 * r) + .0012 * (1 - r ** 6); return lem(ph, ZC + h, R_)
CR = .083
cu = lambda S, Tt: (lambda r: (.5 + .5 * r * np.cos(TAU * S), .5 + .5 * r * np.sin(TAU * S)))(CUTR(TAU * S) * Tt / CR)
def cinv(u, v): x, y = (u - .5) * 2 * CR, (v - .5) * 2 * CR; ph = np.arctan2(y, x) % TAU; r = np.hypot(x, y) / CUTR(ph); return ph / TAU, np.minimum(r, 1), r < 1.12
add('cut', cutface, (330, 330), (700, 330), (40, [0, .2, .5, .8, .93, 1]), lambda S, Tt, P: flesh(TAU * S, Tt)[1], wrap=True, flip=True, uv=cu, inv=cinv, paint=2, rough=lambda S, Tt, P: .62 - .46 * flesh(TAU * S, Tt)[2], coat=.0, kind=6, grain=(3, 26, .42, 0), soft=2.6, thin=.5)
# the peel: a ribbon that keeps the lemon's own roundness, comes off beside the cut, lies over the plate's rim and hangs down before the cloth
A0 = LEMON + lz * .024
AX = np.array([A0, A0 + lz * .030 + [.012, -.004, 0], [-.438, T + .080, .345], [-.420, T + .084, .418], [-.402, T + .072, .497], [-.390, T + .022, .575], [-.386, T - .060, .607], [-.390, T - .145, .602], [-.396, T - .235, .590], [-.398, T - .300, .584]])
TURNS, PH0 = 2.75, 1.45; axis_ = even(spline(AX, np.linspace(0, 1, 600)), 600)
def framed(P):   # frames that never twist of themselves
    t_ = norm(np.gradient(P, axis=0)); x = np.zeros_like(P); x[0] = norm(lx - t_[0] * (lx @ t_[0]))
    for i in range(1, len(P)): x[i] = norm(x[i - 1] - t_[i] * (x[i - 1] @ t_[i]))
    return t_, x, np.cross(t_, x)
AT, AXX, AXY = framed(axis_)
def on(s, A): return np.stack([np.interp(s, np.linspace(0, 1, 600), A[:, k]) for k in range(3)], -1)
def ribbon(S, w, lift):   # S along it, w across (-1 to 1), lift out of its inner face
    ph = PH0 + TAU * TURNS * S; rr = np.interp(S, [0, .06, .2, .35, .5, .7, .9, 1], [.0815, .080, .066, .060, .058, .055, .050, .046]); half = .0255 * np.interp(S, [0, .03, .3, .8, .95, 1], [.75, 1, 1, .92, .62, .12]) * (1 + .10 * noi(N1, S * 9, 0, 0, 1, 2)); ax, tx, x, y = on(S, axis_), norm(on(S, AT)), norm(on(S, AXX)), norm(on(S, AXY)); out = np.cos(ph)[..., None] * x + np.sin(ph)[..., None] * y
    bow = -.0055 * w * w * (1 if True else 0); return ax + out * (rr + bow + lift)[..., None] + tx * (w * half * .96)[..., None] + out * (.006 * noi(N2, S * 5, 4, 0, 1))[..., None]
def peel(S, Tt, fine):   # t round it: over the skin, the edge, back along the pith
    q = Tt % 1; w = np.interp(q, [0, .04, .46, .50, .54, .96, 1], [-1, -.985, .985, 1, .985, -.985, -1]); th = np.interp(q, [0, .04, .46, .50, .54, .96, 1], [.0034, .0066, .0066, .0034, .0, .0, .0034]); o = (q > .03) & (q < .47)
    if fine: s = S * TAU * TURNS; th = th + np.where(o, .0011 * pores(s * .75, w * .02), .0008 * noi(N3, s * 9, w * 3, 0, 1, 3))
    return ribbon(S, w, th)
def peelc(S, Tt, P): q = Tt % 1; o = ss(.02, .04, q) * (1 - ss(.46, .48, q)); s = S * TAU * TURNS; w = np.interp(q, [0, .04, .46, .5, .54, .96, 1], [-1, -.985, .985, 1, .985, -.985, -1]); z = skinc(1.2 + s, 1.5 + w * .25) * (1 + .30 * pores(s * .75, w * .02))[..., None]; p = lin('#f3ead0') * (1 + .07 * noi(N2, s * 6, w * 3, 0, 1, 3))[..., None]; p = mix(p, lin('#e9d27a'), .35 * ss(.1, .7, noi(N1, s * 2, w * 2, 3, 1, 3))[..., None]); return np.clip(mix(p, z, o[..., None]), 0, 1)
add('peel', peel, (920, 140), (1500, 130), (118, [0, .04, .14, .25, .36, .46, .50, .54, .75, .96, 1]), peelc, inv=lambda u, v: (u, v), paint=1, rough=lambda S, Tt, P: np.where((Tt > .03) & (Tt < .47), .36, .8), coat=.25, kind=5, grain=(2, 13, .16, 0), soft=2., thin=.35)

# ================================================================ the toast ==
OUT = np.array([(-.118, -.108), (-.05, -.112), (.05, -.111), (.117, -.107), (.124, -.09), (.121, -.02), (.119, .035), (.130, .062), (.132, .090), (.112, .113), (.06, .124), (0, .127), (-.06, .123), (-.113, .110), (-.131, .086), (-.129, .06), (-.119, .032), (-.122, -.02), (-.124, -.09)])
_o = even(np.stack([map_coordinates(np.tile(OUT[:, k], 3), [np.linspace(len(OUT), 2 * len(OUT), 900)], order=3, mode='nearest') for k in (0, 1)], 1), 900); _a = np.unwrap(np.arctan2(_o[:, 1], _o[:, 0])); _r = np.hypot(_o[:, 0], _o[:, 1]); _i = np.argsort(_a % TAU); _a, _r = (_a % TAU)[_i], _r[_i]
rim = lambda f: np.interp(f % TAU, _a, _r, period=TAU)
TK = .034
def crumb(x, y, seed):   # the crumb's surface: holes of all sizes, drawn a little up the loaf; and how deep a hole it is
    q = 1 + .35 * noi(N1, x, y, seed, 6, 2); X, Y = x * 1.18 + .004 * noi(N2, x, y, seed, 40), y * .86 + .004 * noi(N3, x, y, seed, 40); o = 0
    for sz, dp, pr in ((.0250, .0036, .10), (.0130, .0030, .20), (.0064, .0020, .30), (.0032, .0011, .42)): d, e, i = cells(X / sz + seed * 3.1, Y / sz + seed, 17 + int(sz * 1e4), .95); rr = .30 + .36 * ((i * 7.7) % 1); o = np.maximum(o, np.where(i < pr * q, dp * np.sqrt(np.maximum(1 - (d / rr) ** 2, 0)) * (.55 + .45 * ((i * 13.3) % 1)), 0))
    return o + .0006 * noi(N3, x, y, seed, 260, 2)
r_ = DISH_R; DPROF = [(0, .008), (.07, .0082), (.112, .0092), (.140, .0128), (.163, .0200), (.190, .0290), (r_ - .008, .0365), (r_ - .003, .0385), (r_, .0365)]; _dp = table_of(DPROF)(np.linspace(0, 1, 700))
def dishy(r): return np.where(r < r_ + .002, T + .006 + np.interp(r, _dp[:, 0], _dp[:, 1]), T + .004)   # how high the plate stands under a place, by its distance from the plate's middle
def laid(x, y, h, at, turn, lean, roll):   # a slice's own place (x across, y up the loaf, h out of its face) in the room: tipped about its two lines, turned, put down
    p = np.stack([x, h, -y], -1); return rot(rot(rot(p, (1, 0, 0), lean), (0, 0, 1), roll), (0, 1, 0), turn) + at
def rest(x0, z0, turn, first, under=None):
    """A slice let down on the plate, and on the slice that lies there: the way of lying in which its middle is lowest and nothing of it is in anything. Gives (at, turn, lean, roll)."""
    from scipy.optimize import minimize
    f, q = np.meshgrid(np.linspace(0, TAU, 160, endpoint=False), np.r_[np.linspace(.1, .97, 14), 1.], indexing='ij'); r = rim(f) * q; x, y = (r * np.cos(f)).ravel(), (r * np.sin(f)).ravel(); low = np.where(q.ravel() > .99, -TK / 2 * .72, -TK / 2 + .0002)
    def need(p):   # how high its middle must be, tipped so
        P = laid(x, y, low, np.array([x0, 0, z0]), turn, *p); h = dishy(np.hypot(P[:, 0] - DISH[0], P[:, 2] - DISH[2]))
        if under is not None:
            at, tn, le, ro = under; n = laid(np.zeros(1), np.zeros(1), np.ones(1), np.zeros(3), tn, le, ro)[0]; top_ = at[1] + ((TK / 2 + .0024) - (P[:, 0] - at[0]) * n[0] - (P[:, 2] - at[2]) * n[2]) / n[1]
            d = np.stack([P[:, 0], top_, P[:, 2]], 1) - at; d = rot(rot(rot(d, (0, 1, 0), -tn), (0, 0, 1), -ro), (1, 0, 0), -le); a, b = d[:, 0], -d[:, 2]; k = ss(1.03, .96, np.hypot(a, b) / rim(np.arctan2(b, a))); h = np.maximum(h, top_ * k + (T - 1) * (1 - k))
        return float((h - P[:, 1]).max())
    b = min((minimize(need, s, method='Nelder-Mead', options=dict(xatol=1e-5, fatol=1e-7, maxiter=900)) for s in first), key=lambda m: m.fun); return np.array([x0, b.fun + .0004, z0]), turn, float(b.x[0]), float(b.x[1])
def slice_(name, pose, seed, burn, charts, lo):
    """pose: how it lies (rest); burn: (direction, how far in) of the burnt edge"""
    def put(x, y, h): return laid(np.asarray(x, float), np.asarray(y, float), np.asarray(h, float), *pose)
    def dome(x, y, r): return -.0030 * (1 - r * r) + .0016 * noi(N2, x, y, seed, 9, 2) + .0022 * np.exp(-((r - .96) / .035) ** 2)
    def brown(x, y, r):   # how far it is toasted: 0 pale, 1 golden, 2 black
        b = .62 + .34 * noi(N1, x, y, seed, 7, 3) + .18 * noi(N3, x, y, seed + 2, 17, 2) - .22 * np.exp(-((r - .80) / .10) ** 2) + .30 * ss(.88, .99, r); d = (x * np.cos(burn[0]) + y * np.sin(burn[0])) / .125 + .16 * noi(N2, x, y, seed + 4, 10, 4); return np.clip(b + 1.55 * ss(burn[1], burn[1] + .62, d) ** 1.35, 0, 2.2)
    CO = [lin(c) for c in ('#ecd6ac', '#d6ad74', '#ad7a48', '#744724', '#351e11', '#130b07', '#0c0806')]; KX = np.array([0, .32, .62, .98, 1.35, 1.75, 2.2])
    ramp = lambda b: np.stack([np.interp(b, KX, [c[k] for c in CO]) for k in range(3)], -1)
    def face(S, Tt, fine): f = TAU * S; r = rim(f) * Tt * .985; x, y = r * np.cos(f), r * np.sin(f); h = TK / 2 + dome(x, y, Tt); return put(x, y, h - (crumb(x, y, seed) * (1 - ss(.93, .985, Tt)) if fine else 0) - .0028 * ss(.965, 1, Tt))
    def fcol(S, Tt, P): f = TAU * S; r = rim(f) * Tt * .985; x, y = r * np.cos(f), r * np.sin(f); d = crumb(x, y, seed) * (1 - ss(.93, .985, Tt)); b = brown(x, y, Tt) - 85 * d; c = ramp(np.clip(b, 0, 2.2)); return np.clip(c * (1 - .30 * ss(.0012, .0050, d))[..., None] * (1 + .12 * noi(N3, x, y, seed, 120, 2))[..., None], 0, 1)
    R_ = .150; uvf = lambda S, Tt: (lambda f, r: (.5 + .5 * r * np.cos(f) / R_, .5 + .5 * r * np.sin(f) / R_))(TAU * S, rim(TAU * S) * Tt * .985)
    def fi(u, v): x, y = (u - .5) * 2 * R_, (v - .5) * 2 * R_; f = np.arctan2(y, x) % TAU; r = np.hypot(x, y) / (rim(f) * .985); return f / TAU, np.minimum(r, 1), r < 1.08
    add(name, face, charts[0], (1100, 420), (lo, [0, .3, .6, .82, .93, .97, 1]), fcol, wrap=True, uv=uvf, inv=fi, paint=2, rough=.82, kind=4, grain=(2, 38, .10, .0))
    def side(S, Tt, fine):   # the crust: from the face's edge down and under
        f = TAU * S; q = np.interp(Tt, [0, .06, .14, .30, .5, .70, .86, .94, 1], [1., .93, .72, .36, 0, -.36, -.72, -.93, -1.]); o = np.interp(Tt, [0, .06, .14, .30, .5, .7, .86, .94, 1], [-.0035, -.0008, .0012, .0026, .0030, .0026, .0012, -.0008, -.0035]); r = rim(f) + o; x, y = r * np.cos(f), r * np.sin(f); h = q * TK / 2 + dome(x, y, np.ones_like(f)) * np.maximum(q, 0) - .0028 * (Tt < .03)
        if fine: k = .0011 * noi(N3, x * 1.2, y * 1.2, q * .02 + seed, 60, 3) - .0016 * ss(.25, .6, noi(N1, x, y, q * .03, 32, 2)); x, y = x * (1 + k / r), y * (1 + k / r)
        return put(x, y, h)
    def scol(S, Tt, P): f = TAU * S; x, y = rim(f) * np.cos(f), rim(f) * np.sin(f); b = brown(x, y, np.full_like(f, .9)); q = np.abs(Tt - .5) * 2; c = ramp(np.clip(1.02 + .22 * noi(N1, x, y, Tt * .05, 16, 3) - .30 * ss(.75, 1, q) + .75 * np.maximum(b - 1.05, 0) - .25 * (y < -.09), 0, 2.2)); return np.clip(c * (1 + .3 * noi(N2, x, y, Tt * .05, 70, 2))[..., None], 0, 1)
    add(name + 's', side, charts[1], (1200, 40), (lo, [0, .06, .14, .5, .86, .94, 1]), scol, wrap=True, inv=lambda u, v: (u, v), paint=1, rough=.80, kind=4, grain=(2, 30, .14, 0))
    add(name + 'b', lambda S, Tt, fine: (lambda f, r: put(r * np.cos(f), r * np.sin(f), np.full_like(r, -TK / 2)))(TAU * S, (rim(TAU * S) - .0035) * Tt), (90, 90), (120, 20), (lo, 1), lambda S, Tt, P: lin('#a8662e') * np.ones(P.shape), wrap=True, flip=True, uv=uvf, rough=.8, kind=4)
    return put
# the lower one lies in the plate, its corners on the rising rim, the upper one leans on it, its near edge on the plate, its far corner burnt
LIE = rest(DISH[0] + .056, DISH[2] - .050, -.72, [(0, 0), (.03, .02), (-.03, -.02)]); LEAN = rest(DISH[0] - .045, DISH[2] + .036, .10, [(.22, 0), (.18, .05), (.25, -.05)], LIE); print('the slices lie', [np.round(v, 4).tolist() for v in LIE], [np.round(v, 4).tolist() for v in LEAN])
slice_('toastb', LIE, 5, (2.4, .85), ((300, 300), (460, 34)), 52); puta = slice_('toasta', LEAN, 2, (np.radians(38), .40), ((430, 430), (700, 40)), 64)
BURNT = puta(np.array(.075), np.array(.085), np.array(TK / 2))
def glaze(base, rust, y_edge, w):   # stoneware: a warm white glaze, run thin and brown at the edges (its iron specks are too small for this mesh: the page's shader puts them in)
    def col(S, Tt, P): e = np.exp(-((Tt - y_edge) / w) ** 2); c = mix(lin(base) * (1 + .05 * noi(N1, P[..., 0], P[..., 1], P[..., 2], 9, 3))[..., None], lin(rust), np.clip(1.05 * e * (.75 + .5 * noi(N2, P[..., 0], P[..., 2], 0, 24, 2)), 0, 1)[..., None]); return np.clip(c, 0, 1)
    return col
DG = glaze('#c9c2b2', '#6e4322', .955, .022)
round_('dish', DISH + [0, .006, 0], DPROF, (390, 390), (360, 100), (56, [0, .4, .6, .72, .82, .92, .96, .985, 1]), DG, wob=.010, seed=3, planar=r_, rough=.30, coat=.5, inv=None, kind=7, grain=(0, 5, .10, .0))
round_('dishb', DISH + [0, .006, 0], [(r_, .0365), (r_ - .002, .034), (.186, .0205), (.147, .006), (.119, .0), (.117, -.0045), (.095, -.0045)], (512, 40), (160, 30), (48, 6), glaze('#b9b0a0', '#6e4322', .02, .05), wob=.010, seed=3, rough=.35, coat=.4, kind=7, grain=(0, 5, .10, 0))
# crumbs
rc = np.random.default_rng(21); CRB = []
def _on(at, c, m=.012): d = rot(np.array([c[0] - at[0][0], 0, c[2] - at[0][2]]), (0, 1, 0), -at[1]); return np.hypot(d[0], d[2]) < float(rim(np.arctan2(-d[2], d[0]))) + m
while len(CRB) < 70:   # on the plate where no slice lies, and round it on the cloth
    f, d, inn = rc.uniform(0, TAU), rc.random(), len(CRB) < 26; q = .205 * np.sqrt(d) if inn else r_ + .012 + .11 * d ** 1.6; s_ = .0020 + .0064 * rc.random() ** 3.2; c = DISH + [np.cos(f) * q, 0, np.sin(f) * q]; c[1] = float(dishy(np.array(q))) if inn else T + .0066
    if c[2] < .485 and not (inn and (_on(LIE, c) or _on(LEAN, c))) and np.hypot(c[0] - CUP[0], c[2] - CUP[2]) > .19 and np.hypot(c[0] - PLATE[0], c[2] - PLATE[2]) > PLATE_R + .01 and not (not inn and c[0] < -.13): CRB.append((c + [0, .45 * s_, 0], s_, rc.uniform(0, 9), rc.random()))
for k in range(9): CRB.append((np.array([rc.normal(-.005, .05), T + .0070, rc.normal(.445, .02)]), .0018 + .004 * rc.random(), rc.uniform(0, 9), rc.random()))
def crumbs(S, Tt, fine):   # all in one strip: a crumb a unit of S
    n = len(CRB); k = np.minimum((S * n).astype(int), n - 1); f = (S * n - k) * TAU; C = np.array([c[0] for c in CRB])[k]; s_ = np.array([c[1] for c in CRB])[k]; sd = np.array([c[2] for c in CRB])[k]; q = Tt * np.pi; d = np.stack([np.sin(q) * np.cos(f), np.cos(q) * .75, np.sin(q) * np.sin(f)], -1); return C + d * (s_ * (1 + .55 * N1((d + sd[..., None]).astype(np.float32), 1.6)))[..., None]
def crumbc(S, Tt, P): n = len(CRB); k = np.minimum((S * n).astype(int), n - 1); b = np.array([c[3] for c in CRB])[k]; return np.stack([np.interp(b, [0, .5, .85, 1], [lin(c)[j] for c in ('#dcae6c', '#a8662e', '#5a2f14', '#1a0f08')]) for j in range(3)], -1)
nc = len(CRB); add('crumbs', crumbs, (nc * 14, 14), (nc * 12, 8), (np.concatenate([(np.linspace(0, 1, 7) + k) / nc - [0, 0, 0, 0, 0, 0, 1e-6] for k in range(nc)]), 4), crumbc, rough=.8, kind=4, flip=True, keep=lambda S, Tt, P: np.ones(S.shape, bool), glue=nc)

# ================================================================ cup, saucer, coffee, spoon ==
_h = lambda P: P
CUPG = glaze('#d8d2c4', '#7a4a25', .985, .03)
CP = [(0, .012), (.05, .012), (.066, .014), (.071, .024), (.082, .046), (.0985, .082), (.1075, .125), (.1105, .165), (.1125, .196), (.1115, .2015)]
def cupf(prof, sgn):
    f = table_of(prof)
    def pos(S, Tt, fine):
        q = f(Tt); a = TAU * S; w = 1 + .011 * noi(N1, np.cos(a) + 5, np.sin(a), 0, 1.1, 2) + .0045 * np.sin(q[..., 1] * 330 + 1.2 * np.cos(a)) * ss(.03, .06, q[..., 1]) * (1 - ss(.16, .19, q[..., 1])) * (1 if sgn > 0 else .4); y = q[..., 1] + .0028 * noi(N2, np.cos(a), np.sin(a), 0, 1.3, 2) * ss(.1, .2, q[..., 1]); return np.stack([q[..., 0] * w * np.cos(a), y, q[..., 0] * w * np.sin(a)], -1) + CUP + [0, .0205, 0]
    return pos
add('cup', cupf([(.030, .006), (.050, .005), (.052, .0), (.060, .0), (.064, .006), (.070, .020), (.0845, .046), (.1005, .082), (.1095, .125), (.1125, .165), (.1145, .196), (.1128, .2015)], 1), (640, 220), (420, 170), (60, [0, .1, .13, .17, .21, .27, .36, .46, .56, .66, .76, .86, .94, .975, 1]), CUPG, wrap=True, flip=False, rough=lambda S, Tt, P: .24 + .06 * noi(N2, P[..., 0], P[..., 1], P[..., 2], 8, 2), coat=.6, kind=7, grain=(0, 5, .10, 0))
LEVEL = .158
add('cupin', cupf([(.1128, .2015), (.1105, .1985), (.1085, .19), (.1070, .165), (.1045, .150)], -1), (640, 60), (420, 40), (60, [0, .06, .14, .5, 1]), glaze('#d8d2c4', '#7a4a25', .0, .09), wrap=True, flip=False, rough=.25, coat=.6, kind=7, grain=(0, 5, .08, 0))
rcof = lambda a: .1066 * (1 + .011 * noi(N1, np.cos(a) + 5, np.sin(a), 0, 1.1, 2))
def coffee(S, Tt, fine): a = TAU * S; r = rcof(a) * Tt; return np.stack([r * np.cos(a), LEVEL + .0030 * np.exp((Tt - 1) * 26), r * np.sin(a)], -1) + CUP + [0, .0205, 0]
def coffeec(S, Tt, P): e = np.exp((Tt - 1) * 15); x, z = P[..., 0] - CUP[0], P[..., 2] - CUP[2]; c = mix(lin('#1a0b05') * np.ones(P.shape), lin('#5a2a10'), np.clip(e, 0, 1)[..., None]); return np.clip(c, 0, 1)
add('coffee', coffee, (160, 160), (160, 60), (48, [0, .5, .86, .95, 1]), coffeec, wrap=True, flip=True, uv=lambda S, Tt: (.5 + .47 * Tt * np.cos(TAU * S), .5 + .47 * Tt * np.sin(TAU * S)), rough=.05, coat=0, kind=8, grain=(0, 1, 0, 0))
def handle():
    C = np.array([(.098, .176), (.128, .186), (.158, .178), (.176, .150), (.176, .118), (.160, .088), (.132, .066), (.100, .058), (.080, .060)]); q = even(spline(C, np.linspace(0, 1, 400)), 400); a = np.radians(28.); d = np.array([np.cos(a), 0, np.sin(a)]); sd = np.array([-np.sin(a), 0, np.cos(a)])
    def pos(S, Tt, fine):
        c = np.stack([np.interp(Tt, np.linspace(0, 1, 400), q[:, k]) for k in (0, 1)], -1); g = np.stack([np.interp(Tt, np.linspace(0, 1, 400), np.gradient(q[:, k])) for k in (0, 1)], -1); g = norm(g); nn = np.stack([g[..., 1], -g[..., 0]], -1); f = TAU * S; w = .0135 * (1 + .55 * np.abs(2 * Tt - 1) ** 5 + .10 * noi(N1, Tt * 3, 0, 0, 1)); th = .0088 * (1 + .75 * np.abs(2 * Tt - 1) ** 6); o = np.cos(f) * th; return CUP + [0, .0205, 0] + (c[..., 0] + nn[..., 0] * o)[..., None] * d + (c[..., 1] + nn[..., 1] * o)[..., None] * np.array([0, 1., 0]) + (np.sin(f) * w)[..., None] * sd
    add('handle', pos, (110, 210), (60, 200), (10, 20), glaze('#d8d2c4', '#7a4a25', .5, .0001), wrap=True, flip=True, rough=.25, coat=.6, kind=7, grain=(0, 5, .1, 0))
handle()
sr = .178
round_('saucer', CUP + [0, .006, 0], [(0, .010), (.055, .010), (.063, .0085), (.09, .0105), (.12, .017), (.15, .0255), (sr - .007, .0325), (sr - .0025, .0335), (sr, .0318)], (360, 360), (360, 90), (56, [0, .3, .36, .5, .68, .85, .95, .98, 1]), glaze('#d2cbbc', '#7a4a25', .955, .022), wob=.010, seed=8, planar=sr, rough=.26, coat=.6, kind=7, grain=(0, 5, .1, 0))
round_('saucerb', CUP + [0, .006, 0], [(sr, .0318), (sr - .002, .0295), (.14, .0165), (.105, .004), (.085, 0), (.083, -.0055), (.07, -.0055)], (512, 40), (160, 30), (48, 6), glaze('#c2baa9', '#7a4a25', .02, .05), wob=.010, seed=8, rough=.3, coat=.5, kind=7, grain=(0, 5, .1, 0))
def bar_(name, line, half, thick, crown, chart, hi, lo, col, up=(0, 1, 0), bowl=None, **k):   # a flat bar along a line: the knife, the spoon
    q = even(spline(line, np.linspace(0, 1, 500)), 500)
    def pos(S, Tt, fine):
        c = np.stack([np.interp(Tt, np.linspace(0, 1, 500), q[:, j]) for j in range(3)], -1); g = norm(np.stack([np.interp(Tt, np.linspace(0, 1, 500), np.gradient(q[:, j])) for j in range(3)], -1)); sd = norm(np.cross(g, up)); u = np.cross(sd, g); f = TAU * S; w, h = half(Tt), thick(Tt); a, b = np.cos(f), np.sin(f); z = (np.sign(b) * np.abs(b) ** .8) * h + crown(Tt) * (1 - a * a)
        if bowl: z = z - bowl(Tt, a)
        return c + sd * (w * np.sign(a) * np.abs(a) ** .85)[..., None] + u * z[..., None]
    return add(name, pos, chart, hi, lo, col, wrap=True, **k)
sa = np.radians(205.); sd_ = np.array([np.cos(sa), 0, np.sin(sa)]); so = np.array([-np.sin(sa), 0, np.cos(sa)]); sb = CUP + so * .118
def bowlf(Tt, a): e = (Tt - .86) / .14; r2 = np.clip(1 - e * e, 0, 1); return .0150 * r2 * np.clip(1 - a * a, 0, 1)
bar_('spoon', [sb - sd_ * .215 + [0, .046, 0], sb - sd_ * .15 + [0, .0425, 0], sb - sd_ * .05 + [0, .034, 0], sb + sd_ * .02 + [0, .027, 0], sb + sd_ * .06 + [0, .0275, 0], sb + sd_ * .115 + [0, .031, 0]], lambda q: np.interp(q, [0, .02, .10, .3, .62, .70, .74, .80, .87, .94, .985, 1], [.002, .0085, .0115, .0065, .0046, .0055, .012, .0215, .0245, .019, .008, .001]), lambda q: np.interp(q, [0, .02, .3, .7, 1], [.001, .0026, .003, .0026, .0012]), lambda q: 0 * q, (90, 330), (40, 240), (10, [0, .02, .06, .12, .3, .5, .62, .68, .72, .76, .81, .87, .92, .96, .985, 1]), lambda S, Tt, P: lin('#b9b6ae') * np.ones(P.shape), bowl=bowlf, metal=1, rough=.22, kind=3, grain=(1, 3, .06, 0))
KN = np.array([[-.232, T + .012, .060], [-.214, T + .0125, .145], [-.190, T + .0145, .265], [-.176, T + .019, .345], [-.162, T + .021, .43], [-.146, T + .022, .550]])
kc = lambda S, Tt, P: np.clip(mix(lin('#a9a8a4') * np.ones(P.shape), lin('#efe3c6') * (1 + .10 * noi(N1, P[..., 0] * 1.0, P[..., 2] * .2, 0, 60, 2))[..., None], ss(.575, .58, Tt)[..., None]) * (1 - .55 * np.exp(-((Tt - .578) / .006) ** 2))[..., None], 0, 1)
bar_('knife', KN, lambda q: np.interp(q, [0, .008, .04, .12, .40, .50, .545, .565, .572, .60, .75, .93, .985, 1], [.002, .0095, .0165, .0195, .0190, .0165, .0085, .0080, .0125, .0130, .0135, .0160, .0125, .003]), lambda q: np.interp(q, [0, .05, .5, .565, .575, .7, .95, 1], [.0008, .0012, .0020, .0040, .0085, .0095, .0105, .002]), lambda q: 0 * q, (110, 480), (48, 360), (10, [0, .008, .03, .08, .2, .4, .5, .545, .565, .572, .578, .6, .75, .93, .985, 1]), kc, metal=lambda Tt: 1 - ss(.573, .578, Tt), rough=lambda S, Tt, P: .20 + .16 * ss(.573, .578, Tt), kind=3, grain=(1, 1.4, .03, 0))

# ================================================================ a milk jug, and the glass of water ==
JP = table_of([(0, .004), (.052, .003), (.060, .0), (.064, .006), (.072, .030), (.088, .070), (.094, .105), (.086, .145), (.069, .180), (.0615, .205), (.0645, .232), (.0715, .252), (.0705, .2565), (.0665, .2535), (.0585, .230), (.054, .200), (.052, .180)], 900)
JA = np.radians(140.)   # where its lip points
def jug(S, Tt, fine):
    q = JP(Tt); a = TAU * S; w = 1 + .010 * noi(N1, np.cos(a) + 2, np.sin(a), 0, 1.2, 2) + .004 * np.sin(q[..., 1] * 260 + np.cos(a)) * ss(.02, .05, q[..., 1]) * (1 - ss(.19, .22, q[..., 1])); d = (a - JA + np.pi) % TAU - np.pi; l = np.exp(-(d / .42) ** 2) * ss(.195, .252, q[..., 1]); r = q[..., 0] * w + .026 * l; return np.stack([r * np.cos(a), q[..., 1] + .010 * l, r * np.sin(a)], -1) + JUG
def jugc(S, Tt, P): y = P[..., 1] - T; a = TAU * S; e = .075 + .018 * noi(N1, np.cos(a) * 1.3, np.sin(a) * 1.3, 4, 1.3, 3); g = ss(e - .003, e + .003, y); c = mix(lin('#6d5238') * (1 + .15 * noi(N2, a * 3, y * 60, 0, 1.5, 3))[..., None], mix(lin('#2b1a10'), lin('#5f3f22'), np.clip(.45 + .6 * noi(N3, a * 2, y * 14, 1, 1, 3) + .8 * np.exp(-((y - .254) / .006) ** 2) + .5 * np.exp(-((y - e - .006) / .006) ** 2), 0, 1)), g); return np.clip(c, 0, 1)
add('jug', jug, (390, 250), (340, 220), (48, 34), jugc, wrap=True, flip=False, rough=lambda S, Tt, P: .62 - .42 * ss(.070, .085, P[..., 1] - T), coat=.0, kind=7, grain=(0, 5, .12, 0))
def jugh():
    q = even(spline(np.array([(.058, .226), (.092, .236), (.122, .216), (.130, .176), (.118, .136), (.098, .104), (.086, .088)]), np.linspace(0, 1, 400)), 400); a = JA - np.pi; d = np.array([np.cos(a), 0, np.sin(a)]); sd = np.array([-np.sin(a), 0, np.cos(a)])
    def pos(S, Tt, fine): I = lambda k, A=q: np.interp(Tt, np.linspace(0, 1, 400), A[:, k]); g = np.gradient(q, axis=0); g = norm(np.stack([I(0, g), I(1, g)], -1)); f = TAU * S; e = np.abs(2 * Tt - 1) ** 6; o = np.cos(f) * .0075 * (1 + e); return JUG + (I(0) + g[..., 1] * o)[..., None] * d + (I(1) - g[..., 0] * o)[..., None] * np.array([0, 1., 0]) + (np.sin(f) * .0125 * (1 + .6 * e))[..., None] * sd
    add('jugh', pos, (90, 200), (40, 160), (8, 16), jugc, wrap=True, flip=True, rough=.2, kind=7, grain=(0, 5, .1, 0))
jugh()
def milk(S, Tt, fine): a = TAU * S; q = .0575 * Tt; return np.stack([q * np.cos(a), .196 + .0022 * np.exp((Tt - 1) * 14), q * np.sin(a)], -1) + JUG
add('milk', milk, (120, 40), (60, 20), (36, [0, .8, 1]), lambda S, Tt, P: lin('#f2ead8') * np.ones(P.shape), wrap=True, flip=False, rough=.12, kind=13, soft=2.)
# drops of juice on the plate, small bubbles at the coffee's rim: low domes, all in one strip each
def domes(name, B, col, n=(12, 5), **k):
    m = len(B); at_ = np.array([b[0] for b in B]); rad = np.array([b[1] for b in B]); hgt = np.array([b[2] for b in B])
    def pos(S, Tt, fine): i = np.minimum((S * m).astype(int), m - 1); a = (S * m - i) * TAU; q = np.pi / 2 * Tt; return at_[i] + np.stack([np.sin(q) * np.cos(a) * rad[i], np.cos(q) ** 1.0 * hgt[i], np.sin(q) * np.sin(a) * rad[i]], -1)
    add(name, pos, (m * 12, 10), (m * 12, 8), (np.concatenate([(np.linspace(0, 1, n[0] + 1) + j) / m - np.r_[np.zeros(n[0]), 1e-6] for j in range(m)]), n[1]), col, flip=False, glue=m, keep=lambda S, Tt, P: np.ones(S.shape, bool), **k)
domes('juice', [(PLATE + [x, .0150, z], r_, .52 * r_) for x, z, r_ in ((.050, .078, .0075), (.071, .064, .0042), (-.012, .100, .0060), (.030, .101, .0034), (-.070, .072, .0046))], lambda S, Tt, P: mix(lin('#6b6a58'), lin('#b9b27c'), ss(.4, 1, Tt)[..., None]), rough=.04, coat=1., kind=16)
rb = np.random.default_rng(8); BU = []
for g0, n_ in ((2.2, 13), (4.4, 8), (.4, 5)):
    a_ = g0
    for i in range(n_): z_ = .0016 + .0030 * rb.random() ** 2.2; a_ += (z_ + .0022) / .1; d_ = float(rcof(np.array(a_))) - z_ * .9 - .004 * (rb.random() < .25); BU.append((CUP + [d_ * np.cos(a_), .0205 + LEVEL + .0012, d_ * np.sin(a_)], z_, .8 * z_))
domes('bubble', BU, lambda S, Tt, P: mix(lin('#2a1409'), lin('#a9713f'), ss(.55, 1, Tt)[..., None]), n=(8, 3), rough=.05, coat=1., kind=16)
def glassware():   # for the pictures alone: what the page draws of it is worked out in its shader
    n = 160
    def turn(prof): a = np.linspace(0, TAU, n, endpoint=False); p = np.array(prof, float); k = len(p); V = np.stack([p[:, None, 0] * np.cos(a), np.broadcast_to(p[:, None, 1], (k, n)), p[:, None, 0] * np.sin(a)], -1).reshape(-1, 3) + GLASS + [0, .0066, 0]; i = np.arange(k * n).reshape(k, n); j = np.roll(i, -1, 1); return V, np.concatenate([np.stack([i[:-1], i[1:], j[1:]], -1).reshape(-1, 3), np.stack([i[:-1], j[1:], j[:-1]], -1).reshape(-1, 3)])
    ro = lambda y: GR[0][0] + (GR[1][0] - GR[0][0]) * y / GR[1][1]; H_ = GR[1][1]; gp = [(1e-4, 0.), (ro(0) - .004, 0.), (ro(0) - .001, .0015), (ro(.004), .004)] + [(ro(y), y) for y in np.linspace(.02, H_ - .003, 12)] + [(ro(H_) - .0006, H_ - .0008), (ro(H_) - GWALL / 2, H_), (ro(H_) - GWALL + .0006, H_ - .0008)] + [(ro(y) - GWALL, y) for y in np.linspace(H_ - .003, GBASE + .006, 12)] + [(ro(GBASE) - GWALL - .002, GBASE + .0015), (ro(GBASE) - GWALL - .008, GBASE), (1e-4, GBASE)]
    wp = [(1e-4, GBASE + .0004), (ro(GBASE) - GWALL - .008, GBASE + .0004), (ro(GBASE) - GWALL - .0024, GBASE + .002)] + [(ro(y) - GWALL - .0004, y) for y in np.linspace(GBASE + .006, GWATER, 12)] + [(ro(GWATER) - GWALL - .004, GWATER - .0018), (1e-4, GWATER - .0022)]
    a, b = turn(gp), turn(wp); np.savez(os.path.join(WORK, 'glass.npz'), gV=a[0], gF=a[1], wV=b[0], wF=b[1])

# ================================================================ chamber stick and candle ==
def brass(S, Tt, P): k = ss(-.25, .55, noi(N1, P[..., 0], P[..., 1], P[..., 2], 12, 3)); return np.clip(mix(lin('#b98a45'), lin('#5b3d1c'), (.65 * k)[..., None]) * (1 + .15 * noi(N2, P[..., 0], P[..., 1], P[..., 2], 50, 2))[..., None], 0, 1)
br = lambda S, Tt, P: .27 + .22 * ss(-.2, .6, noi(N1, P[..., 0], P[..., 1], P[..., 2], 12, 3))
pr = .150
round_('pan', STICK + [0, .004, 0], [(.0, .030), (.024, .030), (.030, .022), (.036, .011), (.05, .0065), (.09, .0060), (.118, .0085), (.133, .0175), (.1405, .0290), (.1455, .0318), (pr, .0300)], (290, 290), (300, 110), (48, [0, .15, .2, .26, .34, .55, .7, .8, .89, .95, 1]), brass, wob=.004, planar=pr, metal=1, rough=br, kind=9, grain=(1, 2, .08, 0))
round_('panb', STICK + [0, .004, 0], [(pr, .0300), (.1455, .0275), (.139, .0150), (.122, .003), (.108, -.0035), (.09, -.0035)], (440, 36), (160, 30), (48, 5), brass, wob=.004, metal=1, rough=.34, kind=9, grain=(1, 2, .08, 0))
round_('socket', STICK + [0, .004, 0], [(.0415, .0065), (.030, .0145), (.0255, .024), (.030, .030), (.0345, .0335), (.0300, .0375), (.0365, .046), (.0375, .066), (.0385, .078), (.0520, .0835), (.0535, .0865), (.0500, .0880), (.0355, .0845), (.0350, .080)], (280, 110), (200, 130), (32, 22), brass, wob=.004, metal=1, rough=br, kind=9, grain=(1, 2, .08, 0))
P_[-1].flip = False
def ring(S, Tt, fine): a = np.radians(35.); d = np.array([np.cos(a), 0, np.sin(a)]); f = TAU * Tt; c = STICK + d * (pr + .030) + [0, .032, 0]; g = TAU * S; r = .0048 * (1 + .9 * np.exp(-((np.abs(Tt - .5) - .5) / .06) ** 2)); rr = .034 + r * np.cos(g); return c + (rr * -np.cos(f))[..., None] * d + (rr * np.sin(f))[..., None] * np.array([0, 1., 0]) + (r * np.sin(g) * 1.6)[..., None] * np.array([-d[2], 0, d[0]])
add('ring', ring, (60, 200), (30, 160), (8, 24), brass, wrap=True, flip=True, metal=1, rough=.33, kind=9, grain=(1, 2, .08, 0))
def wax(S, Tt, fine):   # the candle: a low well with a softened rim, one side burnt lower, runs that went down and set
    a = TAU * S; q = np.interp(Tt, [0, .55, .66, .72, .76, .80, .90, 1], [0, 1, 1.05, 1.07, 1.05, 1.0, .985, .975]); lowr = .020 * (.5 + .5 * np.cos(a - 1.1)) + .004 * noi(N1, np.cos(a), np.sin(a), 0, 1.6, 2); r0 = np.interp(Tt, [0, .55, .66, .70, .735, .77, .82, .90, 1], [.0342, .0338, .0342, .0342, .0325, .0280, .0225, .012, .0]); hgt = .300 - .070; y = STICK[1] + .084 + (hgt - lowr * ss(.2, .6, q)) * q
    run = 0
    for f0, w, e, am in ((1.15, .17, .30, .0085), (1.62, .13, .52, .0070), (.62, .11, .62, .0050), (4.2, .12, .70, .0045)): d = (a - f0 + np.pi) % TAU - np.pi; t0 = Tt / .70; run = run + 1.7 * am * np.exp(-(d / w) ** 2) * ss(e - .035, e + .05, t0) * (1 - ss(1.0, 1.06, t0)) * (1 + .9 * np.exp(-((t0 - e - .03) / .05) ** 2))
    r = r0 + run + .0011 * noi(N2, np.cos(a) * 2, np.sin(a) * 2, y * 9, 1.2, 2)
    if fine: r = r + .0005 * noi(N3, np.cos(a) * 4, np.sin(a) * 4, y * 40, 1.6, 2)
    return np.stack([STICK[0] + r * np.cos(a), y, STICK[2] + r * np.sin(a)], -1)
def waxc(S, Tt, P): d = np.hypot(P[..., 0] - STICK[0], P[..., 2] - STICK[2]); c = mix(lin('#e9dec4') * np.ones(P.shape), lin('#f1e6c6'), ss(.70, .85, Tt)[..., None]); return np.clip(c * (1 - .35 * np.exp(-((d - .003) / .0045) ** 2) * (Tt > .8))[..., None] * (1 + .04 * noi(N1, P[..., 0], P[..., 1], P[..., 2], 30, 2))[..., None], 0, 1)
add('wax', wax, (290, 290), (320, 320), (sorted(set(np.round(np.r_[np.linspace(.035, .325, 38), np.linspace(.325, 1.035, 38)[1:-1] % 1, 0, 1], 5).tolist())), [0, .08, .15, .185, .205, .225, .25, .30, .335, .36, .385, .41, .435, .465, .49, .515, .56, .62, .665, .69, .71, .74, .77, .82, .90, 1]), waxc, wrap=True, flip=False, rough=.42, coat=.3, kind=10, grain=(0, 6, .1, 0), soft=3., thin=.7)
WK = np.array([STICK + [0, .286, 0], STICK + [0, .300, 0], STICK + [.0015, .315, .0005], STICK + [.0045, .327, .0015], WICK + [.0058, -.0012, .0015]])
def wick(S, Tt, fine): q = spline(WK, Tt); g = norm(spline(WK, np.minimum(Tt + .01, 1)) - spline(WK, np.maximum(Tt - .01, 0))); x = norm(np.cross(g, (0, 0, 1.))); y = np.cross(g, x); f = TAU * S; r = .0030 * np.interp(Tt, [0, .8, .94, 1], [1, .92, .75, .05]) * (1 + .25 * noi(N1, S * 9, Tt * 9, 0, 1)); return q + (r * np.cos(f))[..., None] * x + (r * np.sin(f))[..., None] * y
add('wick', wick, (24, 60), (16, 40), (8, 10), lambda S, Tt, P: mix(lin('#3a2c1e') * np.ones(P.shape), lin('#0b0908'), ss(.0, .35, Tt)[..., None]), wrap=True, flip=True, rough=.9, kind=11)
# ================================================================ pills ==
BC, BA = np.array([.455, T, .390]), np.radians(-24.); BX, BZ = np.array([np.cos(BA), 0, np.sin(BA)]), np.array([-np.sin(BA), 0, np.cos(BA)]); BW, BD = .128, .052; WELL = [(-.096 + .048 * i, z) for z in (-.0235, .0235) for i in range(5)]; GONE = 9; PR, PH_ = .0148, .0098
def foil(S, Tt, fine):   # the strip: a thin sheet, a clear dome over each tablet, the pressed-out one dented
    x, z = (2 * S - 1) * BW, (2 * Tt - 1) * BD; h = .0022 + .0030 * (z / BD) ** 2 * noi(N1, x, 0, 0, 7) + .0035 * ss(.6, 1, np.abs(x) / BW) * (.5 + .5 * np.sin(x * 9)); e = np.minimum(BW - np.abs(x), BD - np.abs(z))
    for i, (a, b) in enumerate(WELL):
        r = np.hypot(x - a, z - b); d = PH_ * (1 - ss(.0110, .0192, r)) ** .8
        if i == GONE: d = d * (.42 + .30 * noi(N2, x, z, 0, 60, 2)) + .0016 * np.abs(noi(N3, x, z, 0, 90, 2)) * (r < .019)
        h = h + d
    if fine: h = h - .0006 * np.exp(-((np.abs(z) - .0) / .0012) ** 2) * (np.floor(x / .004) % 2)
    return BC + x[..., None] * BX + z[..., None] * BZ + h[..., None] * np.array([0, 1., 0])
def foilc(S, Tt, P):
    x, z = (2 * S - 1) * BW, (2 * Tt - 1) * BD; g = (np.floor((x + z) / .0045) + np.floor((x - z) / .0045)) % 2; c = lin('#9ea2a6') * (.82 + .18 * g)[..., None]
    for i, (a, b) in enumerate(WELL):
        r = np.hypot(x - a, z - b)
        if i != GONE: c = mix(c, lin('#f1eee6'), (1 - ss(.0128, .0140, r))[..., None]) * (1 - .55 * np.exp(-((r - .0162) / .0016) ** 2) - .30 * (r < .0128) * np.exp(-(((x - a) * .8 + (z - b) * .6) / .0009) ** 2))[..., None]
        else: c = mix(c, lin('#6f7478'), (.6 * (1 - ss(.012, .018, r)))[..., None])
    return np.clip(c, 0, 1)
add('strip', foil, (380, 170), (380, 170), (62, 26), foilc, flip=True, rough=.30, coat=1., metal=.0, kind=12, grain=(0, 3, .03, 0), inv=lambda u, v: (u, v), paint=1)
add('stripb', lambda S, Tt, fine: BC + ((2 * S - 1) * BW)[..., None] * BX + ((2 * Tt - 1) * BD)[..., None] * BZ + np.array([0, .0008, 0]), (40, 20), (8, 4), (1, 1), lambda S, Tt, P: lin('#8a8d90') * np.ones(P.shape), rough=.4, kind=12, drawn=False)
PILLS = [(np.array([.300, T + .0061, .452]), (0, 1, 0), .4), (np.array([.345, T + .0061, .478]), (0, 1, 0), 1.7)]
TAB = table_of([(0, .0062), (.006, .0060), (.0112, .0050), (.0126, .0038), (.0132, .0022), (.0132, -.0022), (.0126, -.0038), (.0112, -.0050), (.006, -.0060), (0, -.0062)])
def pills(S, Tt, fine):
    k = np.minimum((S * 2).astype(int), 1); a = (S * 2 - k) * TAU; q = TAB(Tt); c = np.array([p[0] for p in PILLS])[k]; tn = np.array([p[2] for p in PILLS])[k]; x, z = q[..., 0] * np.cos(a), q[..., 0] * np.sin(a); s_ = x * np.cos(tn) + z * np.sin(tn); y = q[..., 1] - .0011 * np.exp(-(s_ / .0009) ** 2) * (Tt < .35)
    return c + np.stack([x, y, z], -1)
add('pills', pills, (340, 60), (400, 90), (np.concatenate([np.linspace(0, .5 - 1e-6, 23), np.linspace(.5, 1, 23)]), [0, .2, .36, .44, .5, .58, .66, 1]), lambda S, Tt, P: lin('#f2efe8') * (1 + .03 * noi(N1, P[..., 0], P[..., 1], P[..., 2], 160, 2))[..., None], flip=True, rough=.55, kind=13, grain=(0, 14, .1, 0), glue=2)

# ================================================================ window, wall ==
PAINT = '#8d9488'
def painted(S, Tt, P): k = ss(.35, .62, noi(N1, P[..., 0], P[..., 1], P[..., 2], 7, 4)); d = 1 - .25 * ss(-.1, .5, noi(N2, P[..., 0], P[..., 1] * .3, P[..., 2], 26, 3)); return np.clip(mix(lin(PAINT) * np.ones(P.shape), lin('#5a4a38'), k[..., None]) * d[..., None], 0, 1)
def stick(name, a, b, prof, up, chart, lo=1, **k):   # a moulded bar from a to b (window places), its section prof: (across, w)
    a, b = np.array(a, float), np.array(b, float); d = norm(b - a); ac = np.array([-d[1], d[0]]); q = even(np.array(prof, float), 160); kn = np.unique(np.r_[0, [np.argmin(np.abs(q - p).sum(1)) / 159 for p in np.array(prof)], 1])
    def pos(S, Tt, fine): l = a + (b - a) * S[..., None]; x = np.interp(Tt, np.linspace(0, 1, 160), q[:, 0]); w = np.interp(Tt, np.linspace(0, 1, 160), q[:, 1]); wv = .0009 * noi(N1, S * 4, Tt * 3, len(name), 1, 2) if fine else 0; return win(l[..., 0] + ac[0] * x, l[..., 1] + ac[1] * x, w + wv)
    def col(S, Tt, P):
        w = (P - PW) @ NW; v = P[..., 1] - PW[1]; e = 1 - ss(.0132, .0165, w); up = {'stb': .66, 'stt': .95, 'stl': .93, 'str': .90, 'barv': .90}.get(name, 0); k = up if up else np.where(v > 0, .66, .95); return painted(S, Tt, P) * (1 - e * k * (.88 + .24 * noi(N2, S * 7, k * 5, 1, 1, 3)))[..., None]
    return add(name, pos, chart, (160, 30), (lo, list(kn)), col, rough=.5, coat=.15, kind=14, grain=(7, 5, .25, .25), **k)
bp = [(BAR, -.004), (BAR, .003), (BAR * .55, .012), (BAR * .45, .016), (-BAR * .45, .016), (-BAR * .55, .012), (-BAR, .003), (-BAR, -.004)]
stick('barv', (0, -HH), (0, HH), bp, 0, (300, 36)); stick('barh', (-HW, 0), (HW, 0), bp, 0, (240, 36))
sp = [(STILE, -.004), (STILE, .003), (STILE * .82, .013), (STILE * .70, .017), (0, .019), (0, .034), (-.012, .034)]   # (its inner edge faces the glass)
e_ = .016; stick('stl', (-HW, HH + e_), (-HW, -HH - e_), sp, 0, (300, 50)); stick('str', (HW, -HH - e_), (HW, HH + e_), sp, 0, (300, 50)); stick('stt', (HW + e_, HH), (-HW - e_, HH), sp, 0, (240, 50)); stick('stb', (-HW - e_, -HH), (HW + e_, -HH), sp, 0, (240, 50))
plc = lambda S, Tt, P: np.clip(lin('#b9a88c') * (1 + .16 * noi(N1, P[..., 0], P[..., 1], P[..., 2], 3.2, 4) + .10 * noi(N2, P[..., 0], P[..., 1], P[..., 2], 24, 3))[..., None] * (1 - .30 * ss(.2, .6, noi(N3, P[..., 0], P[..., 1] * .5, P[..., 2], 4.5, 3)))[..., None], 0, 1)
O = .012; A_ = np.array([(-HW - O, HH + O), (HW + O, HH + O), (HW + O, -HH), (-HW - O, -HH)]); B_ = np.array([(-HW - O - SPLAY, HH + O + .055), (HW + O + SPLAY, HH + O + .055), (HW + O + SPLAY, -HH - .01), (-HW - O - SPLAY, -HH - .01)])
def trowel(p, q): s = noi(N2, p * 1.1 + .5 * noi(N1, p, q, 6, 1.6), q * 1.1 - p * .5, 8, 4.2, 3); d, _, i = cells(p / .17 + 3 + .3 * noi(N3, p, q, 2, 6), q / .17 + 7, 41, .95); return .0062 * s + .0018 * np.abs(noi(N3, p * .5 + q * .35, q * 2.2 - p, 9, 8, 2)) - .0052 * (i > .80) * np.exp(-(d / .30) ** 2)
def reveal(name, i, j, chart, flip):   # one side of the deep opening, its inner corner rounded over by a hand with a trowel
    def pos(S, Tt, fine):
        e = A_[i] + (A_[j] - A_[i]) * S[..., None]; o = B_[i] + (B_[j] - B_[i]) * S[..., None]; r = .085; k = np.clip(Tt / (1 - r), 0, 1); th = np.clip((Tt - (1 - r)) / r, 0, 1) * np.pi / 2; q = .018; dr = norm(o - e); p = e + (o - e) * (k * (1 - q / .1))[..., None] + dr * (q * (1 - np.cos(th)) * (Tt > 1 - r) + 0)[..., None]; w = .034 + (WALL - .034 - q) * k + q * np.sin(th)
        z = win(p[..., 0], p[..., 1], w); z = z + (.004 * noi(N1, z[..., 0], z[..., 1], z[..., 2], 5, 3) * (1 - ss(.80, 1, Tt)))[..., None] * NW
        if fine: t_ = norm(A_[j] - A_[i]); z = z + (.8 * trowel(S * 1.3 + 3 * i, Tt * .22 + i) * (1 - ss(.9, 1, Tt)))[..., None] * (t_[1] * UW - t_[0] * VW)
        return z
    add(name, pos, chart, (220, 80), (8, [0, .5, .91, .94, .97, 1]), plc, flip=flip, rough=.85, kind=15, grain=(7, 1.4, .13, .08))
reveal('revt', 0, 1, (300, 130), False); reveal('revr', 1, 2, (360, 130), False); reveal('revl', 3, 0, (360, 130), False)
def sill(S, Tt, fine): x = (2 * S - 1) * (HW + O + SPLAY * np.clip(Tt * 1.15, 0, 1) + .03 * ss(.80, .82, Tt)); w = np.interp(Tt, [0, .82, .90, .95, 1], [.030, .205, .222, .226, .218]); y = np.interp(Tt, [0, .82, .90, .95, 1], [-HH + .002, -HH - .008, -HH - .012, -HH - .022, -HH - .034]); return win(x, y + (.0012 * noi(N1, x, w, 3, 14, 3) if fine else 0), w)
add('sill', sill, (360, 140), (260, 120), (4, [0, .4, .82, .87, .9, .95, 1]), lambda S, Tt, P: wood(P[..., 0] * 1.3 + .2, P[..., 2] * 1.3 + .5, 1.5), flip=False, rough=.55, kind=1, grain=(1, 2.4, .22, .25))
WX = (-.95, 1.75); WY = (-.95, .82); BP = B_ + np.array([(.003, -.003), (-.003, -.003), (-.003, 0), (.003, 0)])   # (it begins under the opening's rounded edge)
def wall(S, Tt, fine):   # the wall's face, in rings from the opening out
    s4 = S * 4; i = np.minimum(s4.astype(int), 3); f = s4 - i; a = BP[i] + (BP[(i + 1) % 4] - BP[i]) * f[..., None]; C = np.array([(WX[0], WY[1]), (WX[1], WY[1]), (WX[1], WY[0]), (WX[0], WY[0])]); b = C[i] + (C[(i + 1) % 4] - C[i]) * f[..., None]; p = a + (b - a) * (Tt ** 1.5)[..., None]; z = win(p[..., 0], p[..., 1], np.full(S.shape, WALL)); n = .012 * noi(N1, p[..., 0], p[..., 1], 3, 1.8, 3) * ss(0, .15, Tt)
    if fine: n = n + trowel(p[..., 0], p[..., 1]) * ss(0, .10, Tt) + .0007 * noi(N1, p[..., 0], p[..., 1], 5, 40, 3)
    return z + n[..., None] * NW
def wfade(P): d = P - PW; u, v = d @ UW, P[..., 1]; return ss(-.95, -.43, u) * (1 - ss(.80, 1.62, u)) * (1 - ss(.86, 1.12, v))
add('wall', wall, (520, 390), (640, 90), (32, [0, .06, .15, .28, .42, .58, .75, 1]), plc, flip=False, rough=.9, uv=lambda S, Tt: (lambda p: ((((p - PW) @ UW) - WX[0]) / (WX[1] - WX[0]), (((p - PW) @ VW) - WY[0]) / (WY[1] - WY[0])))(wall(S, Tt, False)), kind=15, grain=(7, 1.2, .14, .09), fade=wfade)
# under the table the wall goes on down, less closely looked at, to a skirting board and the floor
VF = FLOOR - PW[1]
def wallb(S, Tt, fine): u, v = WX[0] + (WX[1] - WX[0]) * S, WY[0] + (VF - WY[0]) * Tt; n = .012 * noi(N1, u, v, 3, 1.8, 3); return win(u, v, np.full(S.shape, WALL)) + ((n + trowel(u, v)) if fine else n)[..., None] * NW
add('wallb', wallb, (230, 120), (320, 180), (14, 9), plc, flip=False, rough=.9, kind=15, grain=(7, 1.2, .14, .09), fade=wfade)
stick('skirt', (WX[0], VF), (WX[1], VF), [(.0, WALL + .034), (.24, WALL + .034), (.262, WALL + .026), (.274, WALL + .012), (.276, WALL - .01)], 0, (300, 30), lo=9, fade=wfade)
FW = (WX[0] - .35, WX[1] + .30); FD = (WALL + .03, WALL + 2.95)
def floor(S, Tt, fine): return win(FW[0] + (FW[1] - FW[0]) * S, np.full(S.shape, VF), FD[0] + (FD[1] - FD[0]) * Tt)
add('floor', floor, (330, 270), (120, 120), (6, 6), lambda S, Tt, P: np.array([.060, .040, .026]) * np.ones(P.shape), flip=True, rough=.6, kind=17, grain=(1, 1.1, .3, .4))

# ================================================================ out ==
def shelf(ps, W, gut):   # each chart, the largest first, as low and as far left as it goes
    from scipy.signal import fftconvolve
    g = 4; n = W // g; full = np.zeros((2 * n, n), np.float32); o = {}; top_ = 0
    for p in sorted(ps, key=lambda p: -max(p.chart[1] * 1.0, p.chart[0] * .6) * 1000 - p.chart[0] * p.chart[1] * .001):
        w, k = p.chart; a, b = -(-(w + gut) // g), -(-(k + gut) // g); I = np.zeros((2 * n + 1, n + 1)); I[1:, 1:] = full.cumsum(0).cumsum(1); free = (I[b:, a:] - I[:-b, a:] - I[b:, :-a] + I[:-b, :-a]) < .5; y, x = np.unravel_index(np.argmax(free), free.shape); full[y:y + b, x:x + a] = 1; o[p.name] = (int(x * g + gut // 2), int(y * g + gut // 2), w, k); top_ = max(top_, (y + b) * g)
    print('  filled', round(float(full[:top_ // g].mean()), 3)); return o, top_
PAINT_ = {}   # how fine a thing's colour picture is against its light
# which skins come out of their two directions facing inwards: turned over (looked at with rays, each part once)
for p in P_: p.flip ^= p.name in 'edgef edger apronf apronr leg plate plateb toastb toastbs toastbb toasta toastas toastab dish dishb crumbs cup cupin coffee saucer saucerb spoon knife jug pan panb socket ring wax wick pills barv barh stl str stt stb sill leg2 leg3 leg4'.split()
def main():
    os.makedirs(os.path.join(WORK, 'paint'), exist_ok=True); glassware(); only = sys.argv[1:]; LW = 2048
    for p in P_: p.chart = tuple(max(12, int(c * .955)) for c in p.chart)
    R1, used = shelf(P_, LW, 6)
    print('light map used', used, 'of', LW)
    if used > LW: raise SystemExit('the charts do not fit')
    pt = [p for p in P_ if p.paint]
    class Q: pass
    qs = []
    for p in pt: q = Q(); q.name = p.name; q.chart = (int(p.chart[0] * p.paint * PAINT_.get(p.name, .5)), int(p.chart[1] * p.paint * PAINT_.get(p.name, .5))); qs.append(q)
    R2, used2 = shelf(qs, 1024, 6); print('paint used', used2, 'of 1024')
    hi, lo = {}, {}; info = {}
    img = np.zeros((1024, 1024, 3), np.float32); have = np.zeros((1024, 1024), bool)
    for p in pt:
        x, y, w, h = R2[p.name]; m = 3; v, u = np.meshgrid((np.arange(-m, h + m) + .5) / h, (np.arange(-m, w + m) + .5) / w, indexing='ij'); st = p.inv(u, v) if len(p.inv(u, v)) == 3 else (*p.inv(u, v), np.ones(u.shape, bool)); S, Tt, ok = st; S = S % 1 if p.wrap else np.clip(S, 0, 1); Tt = np.clip(Tt, 0, 1)
        # (a pixel is the mean of four of its places)
        c = 0; du, dv = .5 / w, .5 / h
        for a in (-.5, .5):
            for b in (-.5, .5): q = p.inv(u + a * du, v + b * dv); s1 = q[0] % 1 if p.wrap else np.clip(q[0], 0, 1); t1 = np.clip(q[1], 0, 1); c = c + p.col(s1, t1, p.pos(s1, t1, False)) / 4
        yy, xx = slice(y - m, y + h + m), slice(x - m, x + w + m); sub = img[yy, xx]; sub[ok] = c[ok]; have[yy, xx] |= ok
    from scipy.ndimage import distance_transform_edt
    ix = distance_transform_edt(~have, return_distances=False, return_indices=True); img = img[ix[0], ix[1]]; img[-4:, -4:] = 1
    np.save(os.path.join(WORK, 'paint.npy'), img); Image.fromarray(np.clip(255 * np.sqrt(np.clip(img, 0, 1)) + .5, 0, 255).astype(np.uint8)).save(os.path.join(WORK, 'paint/paint.png'))
    tris = 0
    for p in P_:
        x, y, w, h = R1[p.name]; info[p.name] = dict(rect=(x, y, w, h), soft=p.soft, kind=p.kind, drawn=p.drawn)
        for which, D in (('hi', hi), ('lo', lo)):
            if which == 'lo' and not p.drawn: continue
            V, N, F, uv, C, Rr = p.mesh(which)
            if p.glue:   # (several bodies in one strip: no skin between them)
                S, Tt = p.grid(which); k = np.minimum((S * p.glue).astype(int), p.glue - 1).ravel(); F = F[(k[F] == k[F][:, :1]).all(1)]
            U = np.stack([(x + uv[:, 0] * w) / LW, (y + uv[:, 1] * h) / LW], 1); D[p.name + '.V'] = V.astype(np.float32); D[p.name + '.F'] = F.astype(np.int32); D[p.name + '.U'] = U.astype(np.float32); D[p.name + '.C'] = np.clip(C, 0, 1).astype(np.float32)
            if which == 'lo':
                D[p.name + '.N'] = N.astype(np.float32); D[p.name + '.R'] = Rr.astype(np.float32); tris += len(F); n = len(V); S, Tt = p.grid('lo'); m = p.metal(Tt).ravel() if callable(p.metal) else np.full(n, p.metal); D[p.name + '.M'] = np.stack([m, np.full(n, p.coat), np.full(n, p.thin), np.ones(n) if p.fade is None else p.fade(V)], 1).astype(np.float32); D[p.name + '.G'] = np.array(p.grain, np.float32)
                if p.name in R2: a, b, c, d = R2[p.name]; D[p.name + '.U2'] = np.stack([(a + uv[:, 0] * c) / 1024, (b + uv[:, 1] * d) / 1024], 1).astype(np.float32)
                info[p.name]['tris'] = len(F)
    np.savez(os.path.join(WORK, 'hi.npz'), **hi); np.savez(os.path.join(WORK, 'lo.npz'), **lo); json.dump(dict(parts=info, level=float(CUP[1] + .0205 + LEVEL), burnt=BURNT.tolist(), wick=(WICK).tolist()), open(os.path.join(WORK, 'info.json'), 'w'))
    print('drawn triangles', tris, {k: v.get('tris') for k, v in info.items()})
if __name__ == '__main__': main()
