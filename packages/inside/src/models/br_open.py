"""The brain cut open across a fold (the way down the brain: src/notes/br_fold.md): an upright cut through one whole fold and the grooves on both its sides, and before it a wedge lifted out, its floor rising
towards us. The upper line of the cut and the lines of the grooves are the folded skin's own (br_skin.py, ground); how the grooves go on in the deep is drawn by us after sections of brains (they go some 14 to
18 mm down, a little bent), since the giver's surface is a mean of many brains whose grooves gape. The grey rim is 2.9 mm thick on the crown and thinner towards the bottom of a groove; its layers keep their share
of the volume where it bends (Bok's rule). Frame S: millimetres, X right, Y out of the brain, Z towards you, 0 at SITE.   python br_open.py   -> $BR_WORK/open.npz, and with BR_LOOK pictures"""
import functools
from br_skin import *
from br_grow import walks, tubes, u_, mix_, points_on
THICK = 2900.; ZC = -.15; NARROW = .16   # (the cut stands so far behind the one measured cell: millimetres; half a groove's width)
XC, YB, RC, W0, UP, SIDE = -3.5, -23.4, 6., 14.7, np.radians(34), np.tan(np.radians(62))   # (the wedge: its middle; down to where the cut is upright, and the round it then takes into the floor; half its width there; how the floor rises towards us, how steep its sides)
def cove(z): z = np.maximum(z, 0); e = RC * (1 + np.sin(UP)); return np.where(z < e, YB - np.sqrt(np.maximum(RC * RC - (np.minimum(z, e) - RC) ** 2, 0)), YB - RC * np.cos(UP) + (z - e) * np.tan(UP))
def wedge(x, z): return smax(cove(z), YB + (np.abs(x - XC) - W0) * SIDE, 3.)
GROOVES = dict(r=[(0, 0), (.5, -3.6), (-.2, -7.4), (-1.6, -10.8), (-1.9, -13.6)], l=[(0, 0), (1.2, -2.4), (4.3, -4.9), (5.6, -7.6)], l2=[(1.0, -2.2), (-1.5, -4.4), (-2.6, -7.4)], e=[(0, 0), (-.4, -4), (-1.6, -8), (-1.8, -12)])
FRESH = np.array([lin(c) for c in ('#cfb5a9', '#bd988d', '#b48c82', '#aa8079', '#b28d83', '#bc9d8f', '#e6d2bd')]); LAY = np.array([0, .095, .175, .50, .575, .77, 1.]) * THICK
def fresh(d):
    """the tone of a fresh cut by depth (micrometres): a pinkish grey, two pale lines of sheathed fibres in it, then ivory"""
    d = np.asarray(d, float); o = np.broadcast_to(FRESH[0], d.shape + (3,)).copy()
    for i, b in enumerate(LAY[1:]): s = 90 if i < 5 else 170; w = S_(b - s, b + s, d)[..., None]; o = o * (1 - w) + FRESH[i + 1] * w
    return o * (1 + .13 * np.exp(-((d - 1690) / 100) ** 2) + .10 * np.exp(-((d - 2100) / 100) ** 2))[..., None]
@functools.lru_cache(None)
def lines():
    """where the grooves run beside the cut: for each z their place and the skin's height there; the skin's line at the cut"""
    x, h, g = ground(); o = {}; hi = ndimage.maximum_filter(h, int(5 / GRID)); row = lambda v: ndimage.map_coordinates(h, [np.full(len(x), (v - x[0]) / GRID), np.arange(len(x))], order=1)
    for k, x0 in (('l', -16.5), ('r', 9.4), ('e', 26.4)):
        for sg in (1, -1):
            a = x0; T = []
            for v in np.arange(0, 34 if sg > 0 else 8, .3): q = row(sg * v); j = abs(x - a) < 1.3; b = x[j][np.argmin(q[j])]; T.append((sg * v, b, q[j].min())); a = b
            o[k, sg] = np.array(T)
    say('grooves at the cut', {k: o[k, 1][0].round(2).tolist() for k in 'lre'}); return x, h, o
@functools.lru_cache(None)
def section(px=.05):
    """the cut's own plane: which of it is brain, how far each place lies from the skin; the skin's line from left to right"""
    x, h, G = lines(); X0, X1, Y0, Y1 = -36., 34., -34., 4.; gx, gy = np.meshgrid(np.arange(X0, X1, px), np.arange(Y0, Y1, px)); r0 = h[np.argmin(abs(x))]; r0 = np.where(abs(x) < 40, ndimage.gaussian_filter1d(ndimage.grey_closing(r0, int(3.3 / GRID)), .7 / GRID), r0); r0 = r0 - np.interp(0, x, r0); q = lift(x, 0 * x, r0); top = np.interp(gx[0], q[:, 0], q[:, 1]); f = top[None] - gy; d = np.full(gx.shape, 9.); S = {}
    for k, P in GROOVES.items():
        g = G[k[0], 1][0]; o = lift(np.array([g[1]]), np.zeros(1), np.array([np.interp(g[1], x, r0) + .6]))[0]; p = np.array(P) + [o[0], o[1]]; from scipy.interpolate import CubicSpline; t = np.arange(len(p)); p = CubicSpline(t, p)(np.linspace(0, len(p) - 1, 200)); S[k] = p; l = np.linspace(0, 1, 200); j = (abs(gx - p[:, 0].mean()) < 6) & (gy > p[:, 1].min() - 3); e, i = cKDTree(p).query(np.stack([gx[j], gy[j]], 1)); d[j] = np.minimum(d[j], e - (NARROW * (1.25 - .5 * l[i]) + .10 * np.sin(l[i] * 9 + 1) ** 2 + .22 * np.exp(-((1 - l[i]) / .06) ** 2)))
    f = ndimage.gaussian_filter(np.minimum(f, d), .09 / px); import skimage.measure as sm; c = max(sm.find_contours(f, 0.), key=len); c = np.stack([X0 + c[:, 1] * px, Y0 + c[:, 0] * px], 1); c = c if c[0, 0] < c[-1, 0] else c[::-1]; return gx, gy, f, c, S
def ribbon(px=.05, step=.15):
    """the grey rim as a band: for places along the skin the way down to the white core (no way crosses another), the depth there by share of volume, micrometres, and how far along the band"""
    gx, gy, f, c, S = section(px); inside = f > 0; dist = ndimage.distance_transform_edt(inside) * px; top = np.interp(gx[0], c[:, 0][np.argsort(c[:, 0])], np.maximum.accumulate(c[:, 1][np.argsort(c[:, 0])] * 0 + c[:, 1][np.argsort(c[:, 0])] * 1.) * 0 + ndimage.maximum_filter1d(c[:, 1][np.argsort(c[:, 0])], 60)); low = top[None] - gy; T = 2.9 - .75 * S_(3.5, 13., low) + .10 * np.sin(gx * .9 + gy * .7) * S_(4, 7, abs(gx)); white = ndimage.gaussian_filter((dist - T).astype(F), 1.0 / px) > 0; white &= dist > 1.3
    lab, _ = ndimage.label(white); white = lab == np.argmax(np.bincount(lab.ravel())[1:]) + 1; dom = inside & ~white; n = dom.sum(); idx = np.full(dom.shape, -1); idx[dom] = np.arange(n); from scipy.sparse.linalg import spsolve; J, I = np.nonzero(dom); rows, cols, val, b, dia = [], [], [], np.zeros(n), np.zeros(n)
    for dj, di in ((0, 1), (0, -1), (1, 0), (-1, 0)): j, i = np.clip(J + dj, 0, dom.shape[0] - 1), np.clip(I + di, 0, dom.shape[1] - 1); k = idx[j, i]; o = k >= 0; edge = (J + dj != j) | (I + di != i); o &= ~edge; rows.append(np.where(o)[0]); cols.append(k[o]); val.append(-np.ones(o.sum())); dia += ~edge; b += white[j, i] & ~o & ~edge
    A = coo_matrix((np.concatenate(val + [dia]), (np.concatenate(rows + [np.arange(n)]), np.concatenate(cols + [np.arange(n)]))), (n, n)).tocsc(); v = np.zeros(dom.shape); v[dom] = spsolve(A, b); v[white] = 1; say('the rim solved', n)
    v = np.where(white, 1 + np.minimum(ndimage.distance_transform_edt(white) * px / 2.9, .6), v); v = np.where(inside, v, -np.minimum(ndimage.distance_transform_edt(~inside) * px / 2.9, .3)); v = ndimage.gaussian_filter(v, .10 / px); ay, ax = np.gradient(v, px); l = np.hypot(ax, ay) + 1e-9; ax /= l; ay /= l; at = lambda a, p: ndimage.map_coordinates(a, [(p[:, 1] - gy[0, 0]) / px, (p[:, 0] - gx[0, 0]) / px], order=1, mode='nearest')
    L = np.r_[0, np.cumsum(np.hypot(*np.diff(c, axis=0).T))]; k = int(L[-1] / step); t = np.linspace(0, L[-1], k); p = np.stack([np.interp(t, L, c[:, i]) for i in (0, 1)], 1); w = [p.copy()]; h = .03
    for _ in range(150): m = np.stack([at(ax, p), at(ay, p)], 1); m = norm(m); q = p + h * .5 * m; m = norm(np.stack([at(ax, q), at(ay, q)], 1)); p = p + h * m; w.append(p.copy())
    w = np.stack(w, 1); V = np.stack([at(v, w[:, i]) for i in range(w.shape[1])], 1); V = np.maximum.accumulate(V, 1); end = np.array([np.interp(.985, V[i], np.arange(V.shape[1])) for i in range(k)]) * h; end = ndimage.gaussian_filter1d(end, 2.); say('how thick', np.percentile(end, [2, 50, 98]).round(2)); ends = np.array([[np.interp(e / h, np.arange(w.shape[1]), w[i, :, a]) for a in (0, 1)] for i, e in enumerate(end)]); lp = np.gradient(t); lw_ = np.hypot(*np.gradient(ends, axis=0).T); lw_ = ndimage.gaussian_filter1d(lw_, 3.); lp = ndimage.gaussian_filter1d(lp, 3.)
    FR = np.array([0, .035, .08, .14, .22, .31, .41, .52, .64, .77, .90, 1.0]); X = np.zeros((k, len(FR) + 2, 2)); D = np.zeros((k, len(FR) + 2))
    for j, fr in enumerate(np.r_[FR, 0, 0]):
        r = end * fr if j < len(FR) else end + (.17, .40)[j - len(FR)]; X[:, j] = [[np.interp(r[i] / h, np.arange(w.shape[1]), w[i, :, a]) for a in (0, 1)] for i in range(k)]; D[:, j] = THICK * (lp * fr + (lw_ - lp) * fr * fr / 2) / ((lp + lw_) / 2) if j < len(FR) else THICK + (170, 400)[j - len(FR)]
    X[:, 1:] = ndimage.gaussian_filter1d(X[:, 1:], 1.2, axis=0); mid = X[:, 4]; u = np.r_[0, np.cumsum(np.hypot(*np.diff(mid, axis=0).T))]; o = np.argmin(np.abs(mid[:, 0]) + 9 * (mid[:, 1] < -4)); u = (u - np.interp(0, mid[o - 9:o + 10, 0], u[o - 9:o + 10])) * 1000; return X, D, u, t, end
@nb.njit(cache=True, parallel=True)
def within(R, P):
    o = np.zeros(len(P), np.bool_); n = len(R)
    for k in nb.prange(len(P)):
        c = False; j = n - 1
        for i in range(n):
            if (R[i, 1] > P[k, 1]) != (R[j, 1] > P[k, 1]) and P[k, 0] < (R[j, 0] - R[i, 0]) * (P[k, 1] - R[i, 1]) / (R[j, 1] - R[i, 1]) + R[i, 0]: c = not c
            j = i
        o[k] = c
    return o
def core(X):
    """the white core: a net inside the band's inner line"""
    from scipy.spatial import Delaunay
    b = X[:, -1]; e = np.array([[b[-1, 0], -33.], [b[0, 0], -33.]]); n = lambda a, c, m: np.linspace(a, c, m)[1:-1]; ring_ = np.concatenate([b, n(b[-1], e[0], 40), e[:1], n(e[0], e[1], 60), e[1:], n(e[1], b[0], 40)]); g = np.stack(np.meshgrid(np.arange(b[0, 0], b[-1, 0], 1.4), np.arange(-33, 0, 1.4)), -1).reshape(-1, 2); g = g[within(ring_, g)]; g = g[cKDTree(ring_).query(g)[0] > .7]; q = np.concatenate([ring_, g]); t = Delaunay(q).simplices; t = t[within(ring_, q[t].mean(1))]; e1, e2 = q[t[:, 1]] - q[t[:, 0]], q[t[:, 2]] - q[t[:, 0]]; a = e1[:, 0] * e2[:, 1] - e1[:, 1] * e2[:, 0]; t[a < 0] = t[a < 0][:, ::-1]; return q, t[np.abs(a) > 1e-6]
def stems(X, D, u, t):
    """vessels that come in from the skin, straight down across the layers, with side branches; the finest vessels between them are in the picture"""
    r = rng(12); n = X.shape[0]; at = lambda s, d, z: np.stack([ndimage.map_coordinates(X[:, :12, a], [s, np.interp(d, np.linspace(0, 1, 60), np.linspace(0, 1, 60)) * 0 + fr_(d)], order=1, mode='nearest') for a in (0, 1)] + [z], 1); FRk = np.array([0, .035, .08, .14, .22, .31, .41, .52, .64, .77, .90, 1.0]); fr_ = lambda d: np.interp(d, FRk, np.arange(12)); out = []; s = 12.
    while s < n - 12: s += r.uniform(3.2, 12.); out.append(s)
    out = [s for s in out if abs(X[int(s), 0, 0]) < 24 and not -.42 < X[int(s), 0, 0] < .50]
    P, R, C, off = [], [], [], [0]; 
    def put(p, rad, c): P.append(p); R.append(rad); C.append(np.repeat(c[None], len(p), 0)); off.append(off[-1] + len(p))
    ART, VEN = lin('#93392f'), lin('#5b2a38')
    for s in out:
        if s > n - 14: continue
        art = r.random() < .5; deep = r.choice([.22, .45, .7, 1.02], p=[.3, .3, .25, .15]) * r.uniform(.8, 1.1); r0 = r.uniform(.0055, .0105) * (1 + .6 * (deep > .6)) * (1 if art else 1.3); m = max(5, int(deep * 2.8 / .11)); d = np.linspace(-.004, min(deep, 1.), m); w = np.cumsum(r.normal(0, .30, m)); w = ndimage.gaussian_filter1d(w - w[0], 1.2); z = ZC + .004 + ndimage.gaussian_filter1d(r.normal(0, .02, m), 2); p = at(s + w, np.maximum(d, 0), z); rad = r0 * (1 - .62 * np.linspace(0, 1, m)); rad[-1] *= .3; put(p, rad, (ART if art else VEN) * r.uniform(.85, 1.15))
        for i in range(2, m - 1):
            if r.random() > (.42 if abs(X[int(s), 0, 0]) < 7 else .16): continue
            k = r.integers(4, 10); sg = r.choice([-1, 1]); sl = r.uniform(-.006, .012); q = np.arange(k); e = at(s + w[i] + sg * q * .62 + .25 * np.cumsum(r.normal(0, .3, k)), np.clip(d[i] + sl * q + .006 * np.cumsum(r.normal(0, .6, k)), 0, 1), z[i] + .003 * q * r.uniform(-1, .6)); rr = max(rad[i] * .55, .0036) * (1 - .4 * q / k); rr[-1] *= .4; put(e, rr, (ART if art else VEN) * r.uniform(.8, 1.1))
    return np.concatenate(P), np.array(off), np.concatenate(R), np.concatenate(C)
def lumps(S, c):
    """vessels in the grooves and on the crown, cut across: their middles, radii, vein or artery"""
    r = rng(8); o = []
    for k, p in S.items():
        if k == 'l2': continue
        for f, rad, v in ((.05, r.uniform(.30, .42), 1), (.16, r.uniform(.14, .22), 0), (.36, .13, 1), (.60, .11, 0), (.96, .17, 1)): i = int(f * 199); q = p[i]; o.append((q[0] + (r.uniform(-.1, .1) if f > .1 else 0), q[1] + (.12 if f < .1 else 0), rad, v))
    a = c[np.argsort(c[:, 0])]
    for x, rad, v in ((-11.6, .11, 1), (-6.3, .06, 0), (3.4, .05, 1), (6.6, .10, 0), (14.4, .08, 1), (-21., .11, 0)): j = abs(a[:, 0] - x) < .2; o.append((x, a[j, 1].max() + rad * .15, rad, v))
    return np.array(o)
def raster(X, D, cq, ct, px=.04):
    """the band and the core as a picture of depths: micrometres under the skin, 9000 in the core, -300 outside and in the grooves"""
    gx, gy = np.meshgrid(np.arange(-33, 31, px), np.arange(-33, 4, px)); n, m = X.shape[:2]; i, j = np.meshgrid(np.arange(n - 1), np.arange(m - 1), indexing='ij'); q = (i * m + j).ravel(); I = np.concatenate([np.stack([q, q + m, q + 1], 1), np.stack([q + 1, q + m, q + m + 1], 1), ct + n * m]); V = np.concatenate([X.reshape(-1, 2), cq]); D_ = np.r_[D.ravel(), 0 * cq[:, 0] + 9000]; r = Scene([Mesh(np.c_[V, 0 * V[:, 0]], I)]).e.run(np.stack([gx, gy, 0 * gx + 5], -1).reshape(-1, 3).astype(F), np.tile(np.array([0, 0, -1], F), (gx.size, 1)), output=True); t = r['primID'].astype(np.int64); ok = (t >= 0) & (t < len(I)); T = I[np.where(ok, t, 0)]; w1, w2 = r['u'], r['v']; return np.where(ok, D_[T[:, 0]] * (1 - w1 - w2) + D_[T[:, 1]] * w1 + D_[T[:, 2]] * w2, -300).reshape(gx.shape), gx[0], gy[:, 0]
def skin_y(X, Z, hs):
    """the skin's height over a place of the level"""
    r = np.hypot(X, Z); h = 0 * r
    for _ in range(4): th = np.arcsin(np.clip(r / (R0 + h), 0, .99)); k = np.where(r > 1e-6, th * R0 / np.maximum(r, 1e-6), 1.); h = on(hs, X * k, Z * k)
    return (R0 + h) * np.cos(th) - R0
def carried(X, Y, Z, M, hs):
    """how deep places before the cut lie: the cut's own section, moved along with the grooves and with the skin over them, so that the rim keeps its thickness and nothing leaps where the two meet"""
    x, h, G = lines(); D, dx, dy = M; g = {k: np.interp(Z, G[k, 1][:, 0], ndimage.gaussian_filter1d(G[k, 1][:, 1], 5, mode='nearest')) for k in 'lre'}; c = {k: G[k, 1][0, 1] for k in 'lre'}; w = 4.2; s = {k: g[k] - c[k] for k in 'lre'}; f = lambda a, b, q: np.clip((q - a) / np.maximum(b - a, .5), 0, 1); sh = s['l'] + (s['r'] - s['l']) * f(g['l'] + w, g['r'] - w, X); sh = sh + (s['e'] - s['r']) * f(g['r'] + w, g['e'] - w, X); x0 = X - sh; y0 = Y - (skin_y(X, Z, hs) - skin_y(x0, 0 * Z, hs)); px = dx[1] - dx[0]; q = [(y0 - dy[0]) / px, (x0 - dx[0]) / px]; return ndimage.map_coordinates(ndimage.gaussian_filter(D, .6), q, order=1, mode='nearest')
def true_depth(P, under):
    """how deep places lie under the skin or beside a groove, micrometres: by the folds as they are (br_skin.py: the hull, and each groove's middle sheet as deep as it goes). under: how far below the skin, millimetres: the folds' own field is a shell some 26 thick, and from its middle down it tells the way to its inner side"""
    z = np.load(os.path.join(WORK, 'skin_l.npz')); lo = z['lo']; q = to_g(P.reshape(-1, 3)); a = np.maximum(((q.min(0) - 8 - lo) / VOX).astype(int), 0); b = ((q.max(0) + 8 - lo) / VOX).astype(int); cut = tuple(slice(i, j) for i, j in zip(a, b)); p = ndimage.gaussian_filter(z['phi'][cut].astype(F), .6); hull = z['hull'][cut].astype(F); g = np.sqrt(sum(k * k for k in np.gradient(p, VOX))); mid = (g < .62) & (p > .5) & (hull < 1.2) & (hull > -20); mid = ndimage.binary_closing(mid, np.ones((3, 3, 3))); lab, _ = ndimage.label(mid, np.ones((3, 3, 3))); mid &= np.bincount(lab.ravel())[lab] > 90
    d = np.minimum(np.maximum(ndimage.distance_transform_edt(~mid) - .5, -.5) * VOX, np.where(hull > -12, -hull, 99)); d = ndimage.gaussian_filter(d.astype(F), .55); return ndimage.map_coordinates(d, ((q - lo) / VOX - .5 - a).T, order=1, mode='nearest').reshape(P.shape[:-1]) * 1000 * (1 - S_(11.5, 13.5, under)) + 9000 * S_(11.5, 13.5, under)
def opening(px=1024):
    gx, gy, f, c, S = section(); X, D, u, t, end = ribbon(); x, h, G = lines(); hs = ndimage.gaussian_filter(ndimage.maximum_filter(h, int(2.4 / GRID)), 1.6 / GRID)
    cq, ct = core(X); MAP = raster(X, D, cq, ct); n, m = 122, 62; gx_ = np.linspace(-34, 28, n); gz_ = np.linspace(0, 1, m) ** 1.45 * 47.; P = np.stack([np.repeat(gx_[:, None], m, 1), np.zeros((n, m)), np.repeat(gz_[None], n, 0)], -1); P[..., 1] = wedge(P[..., 0], P[..., 2]); T = np.linspace(0, 1, m); u_, v_, o_ = lay(P.reshape(-1, 3)); air = (o_ - on(h, u_, v_)).reshape(n, m)   # (how far over the skin the wedge's floor lies there: the set shows what of it lies under it)
    i, j = np.meshgrid(np.arange(n - 1), np.arange(m - 1), indexing='ij'); q = (i * m + j).ravel(); I_ = np.concatenate([np.stack([q, q + m, q + 1], 1), np.stack([q + 1, q + m, q + m + 1], 1)]); I_ = I_[air.ravel()[I_].min(1) < 5.5]; fl = Mesh(P.reshape(-1, 3), I_); fl.normals(); fl.idx, fl.nrm = (fl.idx, fl.nrm) if fl.nrm[:, 1].mean() > 0 else (fl.idx[:, ::-1], -fl.nrm); say('floor', len(I_), 'reaches', gz_[(air < 0).any(0)].max().round(1), 'towards us', gx_[(air < 0).any(1)][[0, -1]].round(1))
    # its picture, along the floor (across: x; down: the root of z, so that the upright part of its round has as many points as the rest)
    x0, x1, z1 = P[..., 0].min() - .2, P[..., 0].max() + .2, P[..., 2].max() + .2; H_ = int(px * .92); s = (x1 - x0) / px; Xf, Zf = np.meshgrid(x0 + (np.arange(px) + .5) * s, ((np.arange(H_) + .5) / H_) ** 2 * z1); Yf = wedge(Xf, Zf); dep = carried(Xf, Yf, Zf, MAP, hs); w_ = S_(3.5, 9., Zf); dep = np.clip(dep, -300, 5000) * (1 - w_) + np.clip(true_depth(np.stack([Xf, Yf, Zf], -1), skin_y(Xf, Zf, hs) - Yf), -300, 5000) * w_; far_ = ndimage.binary_opening(np.pad(dep < 0, 40, mode='edge'), np.hypot(*np.mgrid[-24:25, -24:25]) < 24.5)[40:-40, 40:-40]; lab, k_ = ndimage.label(dep < 2990); cut_ = np.zeros(k_ + 1, bool); cut_[np.unique(lab[far_])] = True; dep = np.where(cut_[lab] | (lab == 0), dep, 5000.); nz = Noise(77); q3 = np.stack([Xf, Yf, Zf], -1).reshape(-1, 3).astype(F); fb = lambda f_, k=3, o=0.: nz.fbm(q3 + o, f_, k).reshape(Xf.shape)   # (only the grey that belongs to the skin's edge is shown: the grooves end above the floor, on the cut)
    out_ = S_(30, -120, dep); out_ = (out_ * (1 - np.clip(ndimage.gaussian_filter(ndimage.maximum_filter(far_, 9).astype(F), 3), 0, 1) * S_(1.5, 4., Zf)))[..., None]; col = fresh(np.clip(dep + 25 * fb(.6), 0, 9000)); r = rng(4); g = ndimage.gaussian_filter(r.normal(size=Xf.shape), 1.0); g /= g.std(); w = S_(2750, 3100, dep); col = col * (1 + .040 * g * (1 - .7 * w) + .05 * fb(.35, 3, 9.) + .03 * fb(1.6, 3, 19.) * w)[..., None]; edge = np.exp(-(np.maximum(dep, 0) / 90) ** 2)[..., None]; col = col * (1 - .35 * edge); col = col * (1 - out_) + lin('#2c1016') * out_
    kk = 420; ix, iy = r.uniform(0, px, kk), r.uniform(0, H_, kk); rad = r.uniform(.7, 1.9, kk); el = r.uniform(1, 2.4, kk); an = r.uniform(0, np.pi, kk); JJ, II_ = np.mgrid[0:H_, 0:px]
    for i_ in range(kk):
        w_ = int(4 * rad[i_] * el[i_]) + 2; jx, jz = int(ix[i_]), int(iy[i_]); sl = (slice(max(0, jz - w_), jz + w_ + 1), slice(max(0, jx - w_), jx + w_ + 1)); dx, dz = II_[sl] - ix[i_], JJ[sl] - iy[i_]; ca, sa = np.cos(an[i_]), np.sin(an[i_]); e_ = np.hypot((dx * ca + dz * sa) / el[i_], -dx * sa + dz * ca) / rad[i_]; k_ = .5 * S_(1.3, .6, e_)[..., None]; col[sl] = col[sl] * (1 - k_) + lin('#7d2f2c' if i_ % 2 else '#532531') * k_
    face = Mesh(np.array([[-40, -34, ZC], [40, -34, ZC], [40, 0, ZC], [-40, 0, ZC]], float), np.array([[0, 1, 2], [0, 2, 3]])); face.normals(); bake(fl, Scene([fl, face]), np.array([-.52, .72, .46]), rays=128, reach=14, soft=.22, thick=2, eps=.04, key_rays=32); even(fl, 'ao', 2); even(fl, 'key', 2); lit = (.32 + .50 * fl.at['ao'] ** 1.4 + .34 * fl.at['key'] * np.clip((fl.nrm * norm(np.array([-.52, .72, .46]))).sum(1), 0, 1)); up_ = np.exp(-(P[..., 2] / 1.6) ** 2).ravel(); lit = lit * (1 - up_) + .74 * up_; say('light on the floor', np.percentile(lit, [2, 50, 98]).round(2))
    o = dict(X=X, D=D, u=u, cq=cq, ct=ct, fp=P, fn=fl.nrm.reshape(n, m, 3), fi=fl.idx, fl_lit=lit.reshape(n, m), pic=col, box=np.array([x0, x1, z1]), line=c, lumps=lumps(S, c), **{'sl_' + k: v for k, v in S.items()}); o.update(zip(('sp', 'so', 'sr', 'sc'), stems(X, D, u, t))); say('band', X.shape, 'core', ct.shape, 'stems', len(o['so']) - 1, len(o['sp'])); return o
def look(o, to):
    """the cut as a flat picture"""
    z = np.load(os.path.join(WORK, 'rind.npz'))['c'].astype(F); px = float(os.environ.get('BR_PX', .03)); gx, gy = np.meshgrid(np.arange(-28, 24, px), np.arange(3, -26, -px)); X = o['X'].reshape(-1, 2); n, m = o['X'].shape[:2]; i, j = np.meshgrid(np.arange(n - 1), np.arange(m - 1), indexing='ij'); q = (i * m + j).ravel(); I = np.concatenate([np.stack([q, q + m, q + 1], 1), np.stack([q + 1, q + m, q + m + 1], 1), o['ct'] + n * m]); V = np.concatenate([X, o['cq']]); U = np.r_[np.repeat(o['u'], m), 0 * o['cq'][:, 0]]; D_ = np.r_[o['D'].ravel(), 0 * o['cq'][:, 0] + 9000]
    r = Scene([Mesh(np.c_[V, 0 * V[:, 0]], I)]).e.run(np.stack([gx, gy, 0 * gx + 5], -1).reshape(-1, 3).astype(F), np.tile(np.array([0, 0, -1], F), (gx.size, 1)), output=True); t = r['primID'].astype(np.int64); ok = (t >= 0) & (t < len(I)); T = I[np.where(ok, t, 0)]; w1, w2 = r['u'], r['v']; it = lambda v: v[T[:, 0]] * (1 - w1 - w2) + v[T[:, 1]] * w1 + v[T[:, 2]] * w2; u, d = it(U), it(D_); h, w = z.shape[:2]; im = z[np.clip(d / 3280 * h, 0, h - 1).astype(int), np.floor(u / 4096 * w).astype(int) % w]; k = float(os.environ.get('BR_FRESH', .5)); im = im * (1 - k) + fresh(np.clip(d, 0, 4000)) * k; wh = S_(2900, 3250, d)[:, None]; im = im * (1 - wh) + FRESH[-1] * wh; im = np.where(ok[:, None], im, lin('#2a1216')).reshape(gx.shape + (3,)); Image.fromarray((np.sqrt(np.clip(im, 0, 1)) * 255).astype(np.uint8)).save(os.path.join(to, 'cut.png')); Image.fromarray((np.sqrt(np.clip(o['pic'], 0, 1)) * 255).astype(np.uint8)).save(os.path.join(to, 'floor.png'))
def tile(px=512, um=2400.):
    """the white core's own grain, closing on all sides: an even ivory, the faintest streaks of its cables, rows of small glia, a few of the finest vessels"""
    r = rng(5); f = lambda sy, sx: (lambda a: (a - a.mean()) / a.std())(ndimage.gaussian_filter(r.normal(size=(px, px)), (sy, sx), mode='wrap')); s = um / px; c = np.repeat((1 + .020 * f(120 / s, 11 / s) + .010 * f(6 / s, 6 / s) + .012 * f(150 / s, 90 / s))[..., None], 3, 2) * FRESH[-1] * .80; y, x = np.mgrid[0:px, 0:px]
    def dot(cx, cy, rad, col, k): d = np.hypot((x - cx + px / 2) % px - px / 2, (y - cy + px / 2) % px - px / 2) * s; w = (k * S_(rad * 1.3, rad * .5, d))[..., None]; c[:] = c * (1 - w) + col * w
    for _ in range(46):
        cx, cy = r.uniform(0, px, 2)
        for i in range(r.integers(1, 7)): dot(cx + i * 13 / s + r.normal(0, 3) / s, cy + r.normal(0, 5) / s, 6.5, lin('#a08c8c'), .4)
    for _ in range(5): q = r.uniform(0, px, 2); k = r.uniform(9, 17); dot(q[0], q[1], k * 1.7, lin('#c79a88'), .5); dot(q[0], q[1], k, lin('#6d2422'), .8)   # (small vessels cut across)
    for _ in range(9):
        q = r.uniform(0, px, 2); a = r.uniform(0, 6.28)
        for i in range(int(r.uniform(60, 190))): a += r.normal(0, .10); q = q + np.array([np.cos(a), np.sin(a)]) * 3.2 / s; dot(q[0], q[1], 4.6, lin('#8c3f38'), .28)
    return c
KEEP = .52   # (the picture's mean tone is the fresh cut's own, so much darker: from afar it is lightened again, br.js, tune)
def pack(o):
    """data/br_rim.bin: one for a computer and a headset"""
    import io
    web = lambda a, q: (lambda b: (Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)).save(b, 'WEBP', method=6, quality=q), b.getvalue())[1])(io.BytesIO()); z = np.load(os.path.join(WORK, 'rind.npz')); c = z['c'].astype(F); nr = z['n'].astype(F); H_, W_ = c.shape[:2]; y = (np.arange(H_) + .5) / H_ * 3280; w = S_(2880, 3150, y)[:, None, None]; mean = ndimage.gaussian_filter1d(c.mean(1), 26 * H_ / 1640, axis=0, mode='nearest'); c = c * np.clip(fresh(np.minimum(y, 2800)) * KEEP / mean, .3, 3)[:, None]; c = c * (1 - w) + FRESH[-1] * .80 * w; nr = ndimage.gaussian_filter(nr, (.8, .8, 0), mode='wrap')[::2, ::2] * (1 - w[::2])
    X, D, u = o['X'], o['D'], o['u']; n, m = X.shape[:2]; i, j = np.meshgrid(np.arange(n - 1), np.arange(m - 1), indexing='ij'); q = (i * m + j).ravel(); I = np.concatenate([np.stack([q, q + m, q + 1], 1), np.stack([q + 1, q + m, q + m + 1], 1)]); P = X.reshape(-1, 2); a = P[I]; e = a[:, 1] - a[:, 0]; g = a[:, 2] - a[:, 0]; cr = e[:, 0] * g[:, 1] - e[:, 1] * g[:, 0]; I = I if cr.mean() > 0 else I[:, ::-1]; nz = Noise(6); deep = np.zeros(n)
    top = ndimage.maximum_filter1d(X[:, 0, 1], 150); low = np.clip(top - X[:, 0, 1], 0, 20); gl = 1 + .10 * nz.fbm(np.stack([u / 1000, 0 * u, 0 * u], 1), .16, 3) / .3; sh = (gl * (1 - .34 * S_(2., 15., low)))[:, None] * np.ones((1, m)); edge = np.linspace(0, 1, m) * 0 + 1; edge[:4] = (.80, .92, .97, 1.); wallslit = S_(.8, 3., low)[:, None]; sh = sh * (1 - wallslit * (1 - edge[None])); cq = o['cq']; shc = 1 - .26 * S_(-5, -23, cq[:, 1]) + .05 * nz.fbm(np.c_[cq, 0 * cq[:, 0]], .22, 3) / .3; col = np.concatenate([fresh(np.clip(D.ravel(), 0, 4000)), np.repeat(FRESH[-1:], len(cq), 0)]); k = n * m
    V = np.concatenate([P, cq]); A = np.stack([np.r_[np.repeat(u, m), 0 * cq[:, 0]], np.r_[D.ravel(), 0 * cq[:, 0] + 9000]], 1); I = np.concatenate([I, o['ct'] + k]); free = ((low < 1.2) & (abs(X[:, 0, 0]) < 40)); lift_ = np.zeros((n, m)); lift_[:, :6] = free[:, None] * np.array([1, .9, .7, .45, .2, .06]); L_ = np.r_[lift_.ravel(), 0 * cq[:, 0]]; S1 = np.r_[sh.ravel(), shc]; S1 = S1 * (1 - .34 * np.exp(-np.maximum(V[:, 1] - wedge(V[:, 0], 0 * V[:, 0]), 0) / 1.1) * S_(-3., 1.5, np.abs(V[:, 0] - XC) - W0))   # (darker in the corner where a side of the wedge meets the cut)
    # the plain place of the picture under the one measured cell, for the wall that goes on (br_block.js)
    b = (np.abs(P[:, 0]) < .8) & (np.abs(P[:, 1] + .76) < .7); G = np.c_[np.ones(b.sum()), P[b] * 1000]; J1 = np.linalg.lstsq(G, np.repeat(u, m)[b], rcond=None)[0]; J2 = np.linalg.lstsq(G, D.ravel()[b], rcond=None)[0]; say('the picture about the cell', J1.round(3), J2.round(3), 'off by', np.abs(G @ J2 - D.ravel()[b]).max().round(1))
    # what stands on the cut: the skin's edge, the dark of the grooves, the vessels
    VV, NN, CC, LL, II = [], [], [], [], []; cnt = 0
    def put(v, n_, c_, i_, l_=0.): nonlocal cnt; VV.append(np.asarray(v, F)); NN.append(np.asarray(n_, F)); CC.append(np.broadcast_to(np.asarray(c_, F), (len(v), 3))); LL.append(np.broadcast_to(np.asarray(l_, F), (len(v),))); II.append(np.asarray(i_) + cnt); cnt += len(v)
    p = X[:, 0]; tn = norm(np.gradient(p, axis=0)); nn = np.stack([-tn[:, 1], tn[:, 0]], 1); an = np.radians([2, 38, 78, 118]); rad = .016; K_ = len(an); v = np.stack([np.concatenate([p + nn * rad * np.sin(t_), np.full((n, 1), ZC + .001 + rad * .8 * np.cos(t_) - (.05 if t_ > 1.6 else 0))], 1) for t_ in an], 1); vn = np.stack([np.concatenate([nn * np.sin(t_), np.full((n, 1), np.cos(t_))], 1) for t_ in an], 1); q = (i[:, :K_ - 1] * K_ + j[:, :K_ - 1]).ravel(); put(v.reshape(-1, 3), vn.reshape(-1, 3), lin('#c79487'), np.concatenate([np.stack([q, q + 1, q + K_], 1), np.stack([q + 1, q + K_ + 1, q + K_], 1)]), np.repeat(free * 1., K_))
    for k_ in ('l', 'r', 'e', 'l2'):
        s_ = o['sl_' + k_][::5]; t_ = norm(np.gradient(s_, axis=0)); w_ = np.stack([-t_[:, 1], t_[:, 0]], 1) * .75; N_ = len(s_); v = np.concatenate([np.c_[s_ - w_, np.full(N_, ZC - .5)], np.c_[s_ + w_, np.full(N_, ZC - .5)]]); q = np.arange(N_ - 1); put(v, np.repeat([[0, 0, 1.]], 2 * N_, 0), lin('#2c1016'), np.concatenate([np.stack([q, q + 1, q + N_], 1), np.stack([q + 1, q + N_ + 1, q + N_], 1), np.stack([q, q + N_, q + 1], 1), np.stack([q + 1, q + N_, q + N_ + 1], 1)]))
    a_ = np.arange(20) / 20 * 2 * np.pi; cs = np.stack([np.cos(a_), np.sin(a_)], 1)
    for x_, y_, r_, ven in o['lumps']:
        wall = lin('#c98a80') if not ven else lin('#a5747a'); blood = lin('#7e1f1c') if not ven else lin('#3d1420'); rings = [(.6, ZC - .5, wall * .5, 1), (1.0, ZC + .012, wall * .8, 1), (1.0, ZC + .012, wall, 0), (.72 if not ven else .84, ZC + .012, wall * .9, 0), (.70 if not ven else .82, ZC - .02, blood * .6, 0), (.35, ZC - .03, blood, 0), (0., ZC - .03, blood, 0)]; sq = np.array([1, .86 if ven else .95]); v = np.concatenate([np.c_[cs * r_ * k_ * sq + [x_, y_], np.full(20, z_)] for k_, z_, _, _ in rings]); nn_ = np.concatenate([np.c_[cs, np.full(20, .2)] if side else np.repeat([[0, 0, 1.]], 20, 0) for *_, side in rings]); q = np.arange(20); f_ = np.concatenate([np.concatenate([np.stack([a0 + q, a0 + (q + 1) % 20, a0 + 20 + q], 1), np.stack([a0 + (q + 1) % 20, a0 + 20 + (q + 1) % 20, a0 + 20 + q], 1)]) for a0 in range(0, 20 * (len(rings) - 1), 20)]); put(v, nn_, np.repeat([c_ for *_, c_, _ in rings], 20, 0), f_)
    first = sum(len(q) for q in II) * 3
    v, n_, i_ = tubes(o['sp'], o['so'], o['sr'], 5); put(v, n_, np.repeat(o['sc'], 5, 0), i_)
    from kit import simplify_attr; f_ = np.ascontiguousarray(I).astype(np.uint32).ravel(); o_ = np.zeros_like(f_); k_ = simplify_attr(o_, f_, np.c_[V, 0 * V[:, 0]].astype(np.float32), np.c_[A[:, 0] / 1000, np.minimum(A[:, 1], 4000) / 1000, S1 * 4].astype(np.float32), [.5, 1., .5], 3 * 8000, .02); far = o_[:k_].reshape(-1, 3); say('the cut from afar', len(far))
    B = dict(v=np.concatenate(VV), n=norm(np.concatenate(NN)), c=np.concatenate(CC), l=np.concatenate(LL), i=np.concatenate(II)); say('wall', len(I), 'what stands on it', len(B['i'])); u16 = lambda a, lo, hi: np.clip((a - lo) / (hi - lo) * 65535 + .5, 0, 65535).astype(np.uint16); b8 = lambda a: np.clip(np.sqrt(np.clip(a, 0, 1)) * 255 + .5, 0, 255).astype(np.uint8); ix = lambda I_, nv: cache_i(I_, nv); lo2, hi2 = V.min(0), V.max(0); lo3, hi3 = B['v'].min(0), B['v'].max(0); ar = dict(wp=u16(V, lo2, hi2).ravel(), wu=A[:, 0].astype(F), wd=A[:, 1].astype(np.float32), wc=np.c_[b8(col), np.clip(S1 * 127, 0, 255).astype(np.uint8)].ravel(), wi=ix(I, len(V)), wf=ix(far, len(V)), bp=u16(B['v'], lo3, hi3).ravel(), bn=np.clip(B['n'] * 127, -127, 127).astype(np.int8).ravel(), bc=np.c_[b8(B['c']), np.clip(B['l'] * 255, 0, 255)].astype(np.uint8).ravel(), bi=np.concatenate([ix(B['i'][:first // 3], len(B['v'])), ix(B['i'][first // 3:], len(B['v']))]), fp=o['fp'].astype(F).ravel(), fn=np.clip(o['fn'] * 127, -127, 127).astype(np.int8).ravel(), fl=np.clip(o['fl_lit'] * 127, 0, 255).astype(np.uint8).ravel(), fi=o['fi'].astype(np.uint16).ravel())
    n2 = np.stack([nr[..., 0] * .5 + .5, nr[..., 1] * .5 + .5, 0 * nr[..., 0] + .5], -1); im = dict(rind=web(np.sqrt(np.clip(c, 0, 1)), int(os.environ.get('BR_Q', 70))), rindn=web(n2, 62), core=web(np.sqrt(tile()), 80), floor=web(np.sqrt(np.clip(o['pic'], 0, 1)), 80))
    film(os.path.join(HERE, '..', '..', 'data', 'br_rim.bin'), arrays=ar, images=im, meta=dict(lo=lo2.tolist(), hi=hi2.tolist(), lo3=lo3.tolist(), hi3=hi3.tolist(), box=o['box'].tolist(), wedge=[XC, YB, RC, W0, float(UP), float(SIDE)], n=o['fp'].shape[0], m=o['fp'].shape[1], ju=J1.round(5).tolist(), jd=J2.round(5).tolist(), shade=float(S1[:n * m][b].mean()), z=ZC, first=first, wide=4096, deep=3280, ivory=FRESH[-1].round(4).tolist()))
def cache_i(I, nv): import meshoptimizer as mo; f = np.ascontiguousarray(I).astype(np.uint32).ravel(); o = np.zeros_like(f); mo.optimize_vertex_cache(o, f, len(f), nv); return o.astype(np.uint16 if nv < 65536 else np.uint32)
if __name__ == '__main__':
    R = dict(np.load(os.path.join(WORK, 'open.npz'))) if 'pack' in sys.argv else opening()
    if 'pack' not in sys.argv: np.savez(os.path.join(WORK, 'open.npz'), **R)
    pack(R)
    if os.environ.get('BR_LOOK'): look(R, os.environ['BR_LOOK'])
