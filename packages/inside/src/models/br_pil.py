"""The packed tissue round the thorn the way goes to (plates E to H): axons with their swellings, thin dendrites with their thorns and star glia's sheets, as dense as counted in human and mouse
cortex, pushed apart until they lie skin to skin, and cut open in the plane of the thorn. Places here are told from the thorn (THORN, br_wall.py), micrometres."""
from br_wall import *
from br_cell import cell
from skimage import measure
import numba as nb
BOXN = (-53., 51., -41., 41., -9.5, 5.5); GLIA_, HERO, BOUT = 0, 1, 2; NPIL = os.path.join(WORK, 'pil.npz')
# (a micrometre of line a cubic micrometre: axons about 4 in mouse cortex, a little less in ours; dendrites about .4; radii: thin human axons .1 to .15, their swellings .25 to .45)
AXON, DEND = 4.2, .30
WAY = np.load(os.path.join(WORK, 'way.npz')); _W = WAY['W'] - THORN; _W = _W[(np.abs(_W[:, 0]) < 70) & (np.abs(_W[:, 1]) < 60)]; from br_ray import _s, _c

# ------------------------------------------------------------------------ where the cut runs --
def _branch(st=.25, rx=72, ry=62):
    """the middle lines of the measured cell's branches near the thorn, from the thorn (its own way: br_cell.py), and the thorn's own way down its neck into its branch"""
    W, up = WAY['W'] - THORN, WAY['up']; o = []
    for i in np.where((np.abs(W[:, 0]) < rx) & (np.abs(W[:, 1]) < ry))[0]:
        if up[i] < 0 or up[i] == i: continue
        a, b = W[i], W[up[i]]; n = max(2, int(np.linalg.norm(b - a) / st)); o.append(a + (b - a) * np.linspace(0, 1, n, endpoint=False)[:, None])
    return np.concatenate(o)
NECK = np.array([[.05, -.42, 0], [.16, -.70, .06], [.33, -1.0, .17], [.48, -1.5, .30], [.60, -1.9, .52]])
_BR = _branch(); _BR = _BR[_BR[:, 2] > -9.]
def hero_lines(step=.03):
    """the same middle lines, each branch one smooth line: points, ways, which one"""
    from scipy.interpolate import CubicSpline
    W, up = WAY['W'] - THORN, WAY['up']; inn = (np.abs(W[:, 0]) < 60) & (np.abs(W[:, 1]) < 48) & (np.abs(W[:, 2]) < 12); kids = np.zeros(len(W), int); i = np.where(inn & (up >= 0))[0]; np.add.at(kids, up[i], 1); seen = np.zeros(len(W), bool); o = []
    for i in np.where(inn & (kids == 0))[0]:
        c = [i]
        while up[c[-1]] >= 0 and up[c[-1]] != c[-1] and inn[up[c[-1]]] and not seen[c[-1]]: seen[c[-1]] = True; c.append(up[c[-1]])
        if len(c) > 3: q = W[c]; t = np.r_[0, np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))]; g = CubicSpline(t, q); u = np.arange(0, t[-1], step); o.append((g(u), norm(g(u, 1)), np.full(len(u), len(o))))
    return [np.concatenate([a[j] for a in o]) for j in range(3)]
_even = {}
def lie(X, Y):
    """how high the cut stands over the thorn's own plane, along the way's view: through the middle of the thorn's head and of its touch, down the neck into its branch, and along the middle of the measured cell's branches"""
    if 'a' not in _even:
        P = np.concatenate([_BR - [0, 0, .12], np.repeat(NECK, 3, 0)] + [np.stack([a.ravel(), b.ravel(), 0 * a.ravel()], 1) for a, b in [np.meshgrid(np.arange(-1.5, 1.3, .3), np.arange(-.45, 1.9, .3))]]); Q = np.stack([P[:, 0], P[:, 1] - P[:, 2] * _s / _c], 1); t = cKDTree(Q)
        for n, r, st in (('a', 9., .1), ('b', 68., .5)):
            g = np.arange(-r, r + st / 2, st); A, B = np.meshgrid(g, g, indexing='ij'); q = np.stack([A.ravel(), B.ravel()], 1); d, i = t.query(q, k=60); sg = np.clip(.42 * np.hypot(*q.T), .55, 4.5)[:, None]; w = np.exp(-(np.maximum(d - d[:, :1], 0) / sg) ** 2 - (d / sg / 3) ** 2) + 1e-9 / (1 + d); z = (w * P[i, 2]).sum(1) / w.sum(1) / _c; z = z - .045 * np.clip(d[:, 0] - 3, 0, 40); _even[n] = (ndimage.gaussian_filter(np.clip(z, -8, 4.5).reshape(A.shape), dict(a=1.2, b=2.2)[n]), r, st)
    X, Y = np.asarray(X, float), np.asarray(Y, float); f = lambda n: ndimage.map_coordinates(_even[n][0], np.stack([(X.ravel() + _even[n][1]) / _even[n][2], (Y.ravel() + _even[n][1]) / _even[n][2]]), order=1, mode='nearest').reshape(X.shape); w = S_(8., 5.5, np.hypot(X, Y)); return f('a') * w + f('b') * (1 - w)
def dip(X, Y):
    """how high the face stands to the eye: as lie, but it goes down with those branches that run on deeper than the packed tissue reaches, so that none ends in the air"""
    if 'd' not in _even:
        P = _branch(.5, 300, 260); P = P[(P[:, 2] > -70) & (P[:, 2] < 7)]; Q = np.stack([P[:, 0], P[:, 1] - P[:, 2] * _s / _c], 1); g = np.arange(-248, 249, 1.6); A, B = np.meshgrid(g, g, indexing='ij'); q = np.stack([A.ravel(), B.ravel()], 1); d, i = cKDTree(Q).query(q, k=60); sg = np.clip(.30 * np.hypot(*q.T), .8, 8.)[:, None]; w = np.exp(-(np.maximum(d - d[:, :1], 0) / sg) ** 2 - (d / sg / 3) ** 2) + 1e-9 / (1 + d); z = (w * P[i, 2]).sum(1) / w.sum(1) / _c
        z = np.clip(z - .03 * np.clip(d[:, 0] - 4, 0, 40), -64, 4.5).reshape(A.shape); f = S_(3., 16., d[:, 0]).reshape(A.shape); _even['d'] = (ndimage.gaussian_filter(ndimage.gaussian_filter(z, 1.2) * (1 - f) + ndimage.gaussian_filter(z, 8.) * f, .9), 248., 1.6)   # (soft where two branches part: no step on the face)
    X, Y = np.asarray(X, float), np.asarray(Y, float); a, r, st = _even['d']; w = S_(9., 16., np.hypot(X, Y)); return lie(X, Y) * (1 - w) + w * ndimage.map_coordinates(a, np.stack([(X.ravel() + r) / st, (Y.ravel() + r) / st]), order=1, mode='nearest').reshape(X.shape) * S_(175., 100., np.hypot(X, Y))   # (nought again well within plate C)
def at_cut(X, Y, h): return np.stack([X, Y + _s * h, _c * h], -1)   # (the place that a point of the picture shows, h over the thorn's plane)
def hero_skin():
    z = np.load(os.path.join(WORK, 'arm.npz')); return z['P'] - THORN, z['N']
class Skin:
    """how far a place lies outside the measured cell's skin (inside: under nought)"""
    def __init__(s):
        s.P, s.N = hero_skin(); s.t = cKDTree(s.P); s._f = None
    @property
    def t2(s):
        if s._f is None: from br_cell import cell, samples; H = cell('neuron_hi')[0]; q = H.pos - THORN; k = ((np.abs(q[:, 0]) < 64) & (np.abs(q[:, 1]) < 52) & (np.abs(q[:, 2]) < 12))[H.idx].all(1); P, N = samples(Mesh(H.pos, H.idx[k], H.nrm), 14.); s.P2, s.N2 = (P - THORN).astype(float), N.astype(float); s._f = cKDTree(s.P2)
        return s._f
    def near(s, X, k=8, sig=.10):
        if len(X) > 300000: return np.concatenate([s.near(X[q:q + 300000], k, sig) for q in range(0, len(X), 300000)])   # (little memory at a time)
        d, i = s.t.query(X, k=k, workers=2); w = np.exp(-((d - d[:, :1]) / sig) ** 2); return ((((X[:, None] - s.P[i]) * s.N[i]).sum(2)) * w).sum(1) / w.sum(1)
    def far(s, X): d, i = s.t2.query(X, workers=2); return np.where(d < 4, ((X - s.P2[i]) * s.N2[i]).sum(1), d)
# ---------------------------------------------------------------------------------- who is there --
def swell(W, st, every, big, seed, share=.85):
    """swellings along a thin line"""
    P, off, R, T, key = W; n = np.diff(off); k = (np.arange(len(P)) - np.repeat(off[:-1], n)) * st; q = np.repeat(key, n); ev = every[0] + (every[1] - every[0]) * u_(q, 41); x = k / ev + u_(q, 42); j = np.floor(x); f = (x - j - .5 + .5 * (u_(j, q, 43) - .5)) * ev; b = big[0] + (big[1] - big[0]) * u_(j, q, 44); on = u_(j, q, 45) < share; g = np.exp(-(np.abs(f) / (b * 1.35)) ** 2.4); return np.where(on, R + (b - R) * g, R), np.where(on & (g > .3), b, 0)
def inside_box(P, m=0.): return (P[:, 0] > BOXN[0] - m) & (P[:, 0] < BOXN[1] + m) & (P[:, 1] > BOXN[2] - m) & (P[:, 1] < BOXN[3] + m) & (P[:, 2] > BOXN[4] - m) & (P[:, 2] < BOXN[5] + m)
def runs(k, j):
    """lines cut to the places k holds: which run each kept place belongs to, renumbered, short ones dropped"""
    st = k & ~np.r_[False, k[:-1] & (j[1:] == j[:-1])]; r = np.cumsum(st) - 1; i = np.where(k)[0]; r = r[i]; n = np.bincount(r); ok = n[r] > 3; i, r = i[ok], r[ok]; _, f, n = np.unique(r, return_index=True, return_counts=True); return i, np.r_[0, np.cumsum(n)], f
BOUTON = np.array([[-8.5, 3.6, -3.4], [-6, 3.0, -2.2], [-3.9, 2.35, -1.2], [-2.4, 1.75, -.6], [-1.45, 1.22, -.15], [-.85, .84, .04], [-.10, .64, .04], [.10, .92, 0.], [-.10, 1.45, -.4], [-.2, 2.1, -1.1], [.6, 3.0, -2.2], [2.2, 4.4, -3.3], [4.5, 6.6, -4.2]]); BR_ = np.array([.13, .12, .13, .15, .25, .46, .60, .44, .20, .13, .12, .13, .13])
MASS = np.stack([np.linspace(-.98, .02, 21), 1.02 + .05 * np.sin(np.linspace(0, 3.14, 21)), np.zeros(21)], 1), np.interp(np.linspace(0, 1, 21), [0, .2, .8, 1], [.30, .42, .45, .40])   # (the swelling's own mass over the touch: a rounded one, no fork)
def grow():
    from scipy.interpolate import CubicSpline
    r = rng(5); x0, x1, y0, y1, z0, z1 = BOXN; V = (x1 - x0) * (y1 - y0) * (z1 - z0); st = .3; out = []; lab = 3
    def rnd(n): return np.stack([r.uniform(x0 - 12, x1 + 12, n), r.uniform(y0 - 12, y1 + 12, n), r.uniform(z0 - 2, z1 + 2, n)], 1)
    def put(W, L, kind, b=None):
        P, off, R = W[:3]; j = np.repeat(np.arange(len(off) - 1), np.diff(off)); i, o, f = runs(inside_box(P, 1.), j); out.append(dict(P=P[i], n=np.diff(o), R=R[i], lab=np.asarray(L)[j[i][f]], kind=np.full(len(f), kind), b=(b[i] if b is not None else 0 * R[i])))
    n = int(V * DEND / 13); D = norm(r.normal(size=(n, 3)) * [.8, 1.1, .45]); ra = r.uniform(.30, .72, n); W = walks(rnd(n) - D * 35, D, 70, ra, ra * .8, D, .01, .035, st, mix_(np.arange(n), 51), 1, .05); put(W, lab + np.arange(n), 1); lab += n; dn = n
    n = int(V * AXON / 11.5); D = norm(r.normal(size=(n, 3)) * [1, 1, .5]); ra = np.clip(.115 * np.exp(r.normal(0, .28, n)), .07, .26); W = walks(rnd(n) - D * 47, D, 94, ra, ra, D, .006, .055, st, mix_(np.arange(n), 52), 1, .06); R, b = swell(W, st, (3.2, 7.5), (.24, .46), 1); W = (W[0], W[1], R, W[3], W[4]); put(W, lab + np.arange(n), 2, b); lab += n
    n = int(V * .36 / 9); D = norm(r.normal(size=(n, 3)) * [1, 1, .5]); ra = r.uniform(.12, .3, n); W = walks(rnd(n) - D * 15, D, 30, ra, ra * .6, D, .0, .12, st, mix_(np.arange(n), 53), 1, .4); put(W, lab + np.arange(n), 3); lab += n
    Q = {k: np.concatenate([o[k] for o in out]) for k in out[0]}; P, R = Q['P'], Q['R']; off = np.r_[0, np.cumsum(Q['n'])]; line = np.repeat(np.arange(len(Q['n'])), Q['n']); kd = Q['kind'][line]; say('points', len(P), 'lines', len(Q['n']), 'micrometres a cubic one:', [round((kd == i).sum() * st / V, 2) for i in (1, 2, 3)])
    # the bouton on our thorn, laid by hand: an axon that comes from the left, swells on the thorn's head, and goes on behind
    t = np.r_[0, np.cumsum(np.linalg.norm(np.diff(BOUTON, axis=0), axis=1))]; u = np.arange(0, t[-1], .1); BP, BRr = CubicSpline(t, BOUTON)(u), np.interp(u, t, BR_); BRr = ndimage.gaussian_filter1d(BRr, 1.2); fixP, fixR = np.r_[BP, [[-.35, .05, 0], [-.05, .06, 0], [.25, .05, 0]], MASS[0]], np.r_[BRr, .30, .30, .28, MASS[1]]; sk = Skin()
    ends = np.zeros(len(P), bool); ends[off[:-1]] = ends[off[1:] - 1] = True
    def even(v, w=2):   # (a push is shared out along its line, so that a line stays a line)
        for _ in range(w): a = v.copy(); a[1:] += v[:-1]; a[:-1] += v[1:]; c = np.full(len(v), 3.); e = off[:-1]; a[e[1:]] -= v[e[1:] - 1]; a[e[1:] - 1] -= v[e[1:]]; c[ends] = 2; v = a / c[:, None]
        return v
    dend = np.where(kd == 1)[0]; thin = np.where(kd != 1)[0]; tf = cKDTree(fixP)
    for it in range(14):
        mv = np.zeros_like(P)
        # thick ones among themselves, then the thin ones out of the thick ones' way and out of each other's
        t = cKDTree(P[dend]); pr = t.query_pairs(1.45, output_type='ndarray'); a, b = dend[pr[:, 0]], dend[pr[:, 1]]; k = line[a] != line[b]; a, b = a[k], b[k]; d = P[a] - P[b]; l = np.linalg.norm(d, axis=1) + 1e-6; o = np.clip(R[a] + R[b] + .03 - l, 0, None); q = d / l[:, None] * (o * .5)[:, None]; w = np.zeros(len(P)); np.add.at(mv, a, q); np.add.at(mv, b, -q); np.add.at(w, a, o > 0); np.add.at(w, b, o > 0); mv /= np.maximum(w, 1)[:, None]
        dl, j = t.query(P[thin], k=3, distance_upper_bound=1.4, workers=2)
        for c in range(3): ok = np.isfinite(dl[:, c]); i, g = thin[ok], dend[j[ok, c]]; d = P[i] - P[g]; l = dl[ok, c] + 1e-6; o = np.clip(R[i] + R[g] + .02 - l, 0, None); mv[i] += d / l[:, None] * o[:, None] * .7
        tt = cKDTree(P[thin]); dl, j = tt.query(P[thin], k=9, workers=2); acc = np.zeros((len(thin), 3)); cn = np.zeros(len(thin))
        for c in range(1, 9): g = thin[j[:, c]]; ok = line[g] != line[thin]; d = P[thin] - P[g]; l = dl[:, c] + 1e-6; o = np.where(ok, np.clip(R[thin] + R[g] + .015 - l, 0, None), 0); acc += d / l[:, None] * (o * .5)[:, None]; cn += o > 0
        mv[thin] += acc / np.maximum(cn, 1)[:, None] * 1.5
        dl, j = tf.query(P, distance_upper_bound=1.6); ok = np.where(np.isfinite(dl))[0]; d = P[ok] - fixP[j[ok]]; l = dl[ok] + 1e-6; mv[ok] += d / l[:, None] * np.clip(R[ok] + fixR[j[ok]] + .02 - l, 0, None)[:, None]
        # out of the measured cell
        nr = np.where(sk.t.query(P, distance_upper_bound=1.6, workers=2)[0] < 1.6)[0]; s = sk.near(P[nr]); i = sk.t.query(P[nr])[1]; mv[nr] += sk.N[i] * np.clip(R[nr] + .02 - s, 0, 1.2)[:, None]
        if it % 3 == 0: nr2 = np.where(sk.t2.query(P, distance_upper_bound=1.8, workers=2)[0] < 1.8)[0]
        i = sk.t2.query(P[nr2])[1]; s = ((P[nr2] - sk.P2[i]) * sk.N2[i]).sum(1); mv[nr2] += sk.N2[i] * np.clip(R[nr2] + .02 - s, 0, 1.2)[:, None]
        P += even(mv, 2); 
        if it % 4 == 0 or it == 13: say('  push', it, 'mean overlap', round(float(np.linalg.norm(mv, axis=1).mean()), 4))
    P = P + 0; Q['P'] = P
    # the thorns of the thin dendrites: short lines of their own, of the same cell
    W = (P, off, R, 0 * R, mix_(np.arange(len(off) - 1), 54)); Ls = Q['n'] * st; m, p, w, rt, k = points_on(W, np.where(Q['kind'] == 1, Ls * .9, 0), .01, .99); q = norm(np.cross(w, way_(k, 21)) + .3 * w * (2 * u_(k, 22) - 1)[:, None]); l = .6 + 1.1 * u_(k, 23); neck = .06 + .05 * u_(k, 24); head = .16 + .18 * u_(k, 25); u = np.linspace(0, 1, 9); rad = np.stack([neck * 1.8, neck * 1.15, neck, neck, neck * 1.2, head * .75, head, head * .8, head * .35], 1); bend = way_(k, 26) * .22; SP = p[:, None] + q[:, None] * (rt[:, None] * .8 + l[:, None] * u[None])[..., None] + bend[:, None] * (u ** 2)[None, :, None] * l[:, None, None]
    s = np.minimum(sk.near(SP[:, 5:].reshape(-1, 3)).reshape(len(SP), -1).min(1), np.linalg.norm(SP[:, 6][:, None] - fixP[None, ::4], axis=2).min(1) - .6); ok = s > .1; SP, rad, m, k = SP[ok], rad[ok], m[ok], k[ok]; say('thorns', len(m), 'of', len(ok))
    np.savez(NPIL, P=P.astype(F), R=R.astype(F), off=off, lab=Q['lab'], kind=Q['kind'], b=Q['b'].astype(F), BP=BP, BR=BRr, SP=SP.astype(F), SR=rad.astype(F), Sl=Q['lab'][m], Sk=k, nlab=lab)
def pil():
    if not os.path.exists(NPIL): grow()
    return np.load(NPIL)
TINT = [lin(c) for c in ('#84606a', '#7a5862', '#8b686c', '#80606c', '#755661', '#8d6c6c')]; T_AX = [lin(c) for c in ('#75697a', '#6c6376', '#7b6d78', '#6f6a7c', '#7a6874', '#806f78', '#686378')]
GLIA_C, GOLD, BLUE = lin('#5f5f6c'), lin('#ddb27a'), lin('#7d95d2')
def hues(z):
    """a colour a cell, all pale and pearly: dendrites a breath of rose, axons cool, star glia a watery grey; the measured cell gold, the swelling on it blue"""
    n = int(z['nlab']); c = np.zeros((n, 3)); k = np.zeros(n, int); k[z['lab']] = z['kind']; i = np.arange(n); a, b = np.array(TINT), np.array(T_AX); c = np.where((k == 1)[:, None], a[mix_(i, 61) % len(a)], np.where((k == 2)[:, None], b[mix_(i, 62) % len(b)], GLIA_C)) * np.exp((u_(i, 63) - .5) * .30)[:, None]; c[HERO] = GOLD; c[BOUT] = BLUE; c[GLIA_] = GLIA_C; k[HERO] = 1; k[BOUT] = 2; k[GLIA_] = 3; return c, k
# ------------------------------------------------------------------------------ cut open, flat --
@nb.njit(cache=True, fastmath=True)
def _fill(P, R, L, x0, y0, h, H, gm, o1, o2, l1, l2, sn, cs):
    """at every point of the picture the two nearest cells and how far their skins are"""
    nx, ny = H.shape
    for q in range(len(P)):
        i = min(nx - 1, max(0, int((P[q, 0] - x0) / h))); j = min(ny - 1, max(0, int((P[q, 1] - y0) / h))); hq = H[i, j]; r = R[q]; w = r + gm
        if abs(P[q, 2] - cs * hq) > w * 1.3: continue
        yy = P[q, 1] - sn * hq; i0, i1 = max(0, int((P[q, 0] - w - x0) / h)), min(nx, int((P[q, 0] + w - x0) / h) + 1); j0, j1 = max(0, int((yy - w * 1.1 - y0) / h)), min(ny, int((yy + w * 1.1 - y0) / h) + 1); g = L[q]
        for i in range(i0, i1):
            x = x0 + (i + .5) * h - P[q, 0]
            for j in range(j0, j1):
                k = H[i, j]; y = y0 + (j + .5) * h + sn * k - P[q, 1]; z = cs * k - P[q, 2]; d2 = x * x + y * y + z * z
                if d2 > w * w: continue
                d = d2 ** .5 - r
                if l1[i, j] == g:
                    if d < o1[i, j]: o1[i, j] = d
                elif d < o1[i, j]: o2[i, j] = o1[i, j]; l2[i, j] = l1[i, j]; o1[i, j] = d; l1[i, j] = g
                elif d < o2[i, j]: o2[i, j] = d; l2[i, j] = g
def finer(z, lo, hi, step, near=None):
    """every line that comes into this box, smooth and finely stepped: points, radii, labels, their line's way, a swelling's size"""
    from scipy.interpolate import CubicSpline
    P, R, off, lab, B = z['P'], z['R'], z['off'], z['lab'], z['b']; inn = ((P > lo - .8) & (P < hi + .8)).all(1); k = np.add.reduceat(inn, off[:-1]) > 0; o = []
    def one(p, r, l, b):
        q = ((p > lo - 1.6) & (p < hi + 1.6)).all(1)
        if q.sum() < 2: return
        a, e = np.where(q)[0][[0, -1]]; a = max(0, a - 2); e = min(len(p), e + 3); p, r, b = p[a:e], r[a:e], b[a:e]; t = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]; t += np.arange(len(t)) * 1e-6
        if len(p) < 4: return
        u = np.arange(0, t[-1], step); c = CubicSpline(t, p); x = c(u); m = ((x > lo - .8) & (x < hi + .8)).all(1); m = m & near(x) if near and m.any() else m
        if m.any(): o.append((x[m].astype(F), np.interp(u, t, r)[m].astype(F), np.full(m.sum(), l, np.int32), norm(c(u, 1))[m].astype(F), np.interp(u, t, b)[m].astype(F)))
    for i in np.where(k)[0]: a, e = off[i], off[i + 1]; one(P[a:e].astype(float), R[a:e].astype(float), lab[i], B[a:e].astype(float))
    for p, r, l in zip(z['SP'], z['SR'], z['Sl']):
        if ((p > lo - .8) & (p < hi + .8)).all(1).any(): one(p.astype(float), r.astype(float), l, 0 * r)
    one(z['BP'], z['BR'], BOUT, z['BR']); one(MASS[0], MASS[1], BOUT, MASS[1]); return [np.concatenate([a[i] for a in o]) for i in range(5)]
SKIN_ = .010   # (from the middle of the gap between two cells to a cell's skin: the gap is 20 nanometres)
class Cut:
    """The cut through the packed tissue about the thorn, told flat: for every point of the picture whose place it is (l1), who comes next (l2), how far the middle of the gap between them is (s), how high the cut stands (lie)"""
    def __init__(s, x0, x1, y0, y1, h, step):
        z = s.z = pil(); s.h = h; s.x0, s.y0 = x0, y0; X = x0 + (np.arange(int((x1 - x0) / h)) + .5) * h; Y = y0 + (np.arange(int((y1 - y0) / h)) + .5) * h; s.n = n = (len(X), len(Y)); s.X, s.Y = X, Y; g = np.meshgrid(X, Y, indexing='ij'); s.lie = lie(*g).astype(F); A = at_cut(g[0], g[1], s.lie); s.lo = np.array([x0, y0]); say('points of the cut', n)
        def close(x): f = s.flat(x); i = np.clip(((f[0] - x0) / h).astype(int), 0, n[0] - 1); j = np.clip(((f[1] - y0) / h).astype(int), 0, n[1] - 1); return np.abs(x[:, 2] / _c - s.lie[i, j]) < 2.2   # (only what comes near the cut)
        P, R, L, D, B = finer(z, A.reshape(-1, 3).min(0) - .2, A.reshape(-1, 3).max(0) + .2, step, close); s.lines = (P, R, L, D, B); hp, hd, hl = hero_lines(); s.lines = (np.r_[P, hp], np.r_[R, np.full(len(hp), .46)], np.r_[L, np.full(len(hp), HERO)], np.r_[D, hd], np.r_[B, 0 * hl]); o1, o2 = np.full(n, 9., F), np.full(n, 9., F); l1, l2 = np.zeros(n, np.int64), np.zeros(n, np.int64); k_ = L != BOUT; _fill(P[k_].astype(float), R[k_].astype(float), L[k_].astype(np.int64), x0, y0, h, s.lie, .5, o1, o2, l1, l2, _s, _c); s.col, s.kind = hues(z)
        # each cell grows till it meets the next, or its own reach; what is left between them is star glia, in thin sheets and corners
        m = len(s.col); lim = np.where(s.kind == 3, .20, .035 + .10 * u_(np.arange(m), 75)); lim[[HERO, BOUT]] = .3; gl = o1 > lim[l1]; p_ = (o2 - o1) / 2; e_ = lim[l1] - o1; d = np.where(gl, np.minimum(-e_, np.maximum(o2 - lim[l2], 0)), np.minimum(p_, e_)); nx_ = np.where(gl, l1, np.where(p_ < e_, l2, GLIA_)); l1 = np.where(gl, GLIA_, l1); gx, gy = np.gradient(d, h); q = np.clip(np.hypot(gx, gy), .16, 1.); d = np.where(d < .05, d / q, d)
        # the measured cell by its own skin, the swelling by its own mass: their neighbours lie close about them
        c = max(1, int(round(.022 / h))); G = A[::c, ::c].reshape(-1, 3); sk = Skin(); r = np.hypot(G[:, 0], G[:, 1]); a = np.full(len(G), 9.); i = np.where((r < 13.) & (sk.t.query(G, distance_upper_bound=.9, workers=2)[0] < .9))[0]
        if len(i): a[i] = sk.near(G[i], 12, .06)
        i = np.where(r >= 13.)[0]; i = i[sk.t2.query(G[i], distance_upper_bound=1.6, workers=2)[0] < 1.6] if len(i) else i
        if len(i): e, j = sk.t2.query(G[i], k=24, workers=2); w = np.exp(-((e - e[:, :1]) / .16) ** 2 - (e / .5) ** 2) + 1e-9; a[i] = (((G[i][:, None] - sk.P2[j]) * sk.N2[j]).sum(2) * w).sum(1) / w.sum(1)
        a = np.where(np.hypot(G[:, 0] - .82, G[:, 1] - 1.25) < .75, 9., a)   # (the tip of another of its thorns, which the cut only grazes)
        q = np.r_[z['BP'], MASS[0]], np.r_[z['BR'], MASS[1]]; e, j = cKDTree(q[0]).query(G, k=12); b = (e - q[1][j]).min(1); sh = A[::c, ::c].shape[:2]; at_ = np.meshgrid(np.arange(n[0]) / c, np.arange(n[1]) / c, indexing='ij'); dH, dB = (ndimage.map_coordinates(v.reshape(sh), at_, order=1, mode='nearest') for v in (a, b)); q = 2 * SKIN_ - dH; e = dB - .20 * S_(ACT + .28, ACT + .07, np.abs(g[0] - PSD[0])) * (np.abs(g[1]) < .4); kk = .03; m_ = np.maximum(q, e) + np.clip(kk - np.abs(q - e), 0, None) ** 2 / (4 * kk); dB = np.minimum(dB, m_); s.dH, s.dB = dH.astype(F), dB.astype(F)
        both = np.minimum(dH, dB) - SKIN_; who_ = np.where(dH < dB, HERO, BOUT); near_ = (dH + dB < 2 * SKIN_ + .003); mine = (both < 0) | near_; half_ = np.abs(dH - dB) / 2; inn = np.where(near_, half_, np.minimum(-both, half_)); nx_ = np.where(mine, np.where(near_ | (half_ < -both), np.where(dH < dB, BOUT, HERO), l1), np.where(both < d, who_, nx_)); s.s = np.where(mine, inn, np.minimum(d, np.maximum(both, 0))).astype(F); s.l1 = np.where(mine, who_, l1); s.l2 = nx_
    def flat(s, P): P = np.asarray(P, float); return P[:, 0], P[:, 1] - P[:, 2] * _s / _c
    def at(s, P, a, order=1): x, y = s.flat(P); return ndimage.map_coordinates(a, [(x - s.x0) / s.h - .5, (y - s.y0) / s.h - .5], order=order, mode='nearest')
    def who(s, P): x, y = s.flat(P); i = np.clip(((x - s.x0) / s.h).astype(int), 0, s.n[0] - 1); j = np.clip(((y - s.y0) / s.h).astype(int), 0, s.n[1] - 1); return s.l1[i, j], s.l2[i, j]
    def place(s, x, y, dh): i = np.clip(((x - s.x0) / s.h).astype(int), 0, s.n[0] - 1); j = np.clip(((y - s.y0) / s.h).astype(int), 0, s.n[1] - 1); return at_cut(x, y, s.lie[i, j] + dh)
def inner(C):
    """mitochondria: in every thin dendrite one after another, in about half of the swellings one; places of our own, sizes as counted (0.2 to 0.4 across, 1 to 3 long)"""
    P, R, L, D, B = C.lines; k = C.kind[L]; st = np.r_[0, np.linalg.norm(np.diff(P, axis=0), axis=1)]; st[np.r_[True, L[1:] != L[:-1]] | (st > .3)] = 0; arc = np.cumsum(st); new = np.r_[True, (L[1:] != L[:-1]) | (np.linalg.norm(np.diff(P, axis=0), axis=1) > .3)]; base = np.maximum.accumulate(np.where(new, np.arange(len(P)), 0)); u = arc - arc[base]; o = []; run = np.cumsum(new)
    x = u / 3.4 + u_(L, 81); j = np.floor(x); f = np.abs(x - j - .5) * 3.4; ok = (k == 1) & (R > .28) & (np.hypot(P[:, 0], P[:, 1] + 1) > 2.6) & (f < .5 + .9 * u_(j, L, 82)) & (u_(j, L, 83) < .6); r = np.clip(R * .36, .10, .17); up = np.array([0, 0, 1.]); w = norm(np.cross(D, up) + 1e-6); q = P + w * ((u_(j, L, 84) - .5) * R)[:, None]; o.append((q[ok], (r * (1 - .25 * (f / 1.4) ** 4))[ok], D[ok], (mix_(j, L, 85) % 60000 + 1)[ok]))
    ok = (B > .30) & (u_(run, 86) < .45) & (L != BOUT); q = P + w * (B * .38)[:, None]; o.append((q[ok], np.full(ok.sum(), .105), D[ok], (mix_(run, 87) % 60000 + 1)[ok]))
    # ours: one in the swelling, at its back, away from the touch; and one in the measured cell's branch
    t = np.linspace(-1, 1, 60)[:, None]
    for m, d, h, r_, n in ((np.array([-.62, 1.10, .0]), np.array([.93, .16, .0]), .26, .105, 7001), (np.array([3.0, -3.05, .32]), np.array([.945, -.32, -.03]), .95, .15, 7002)): d = norm(d); o.append((m + d * t * h + np.array([0, 1., 0]) * (np.sin(t * 3) * .03), np.full(60, r_) * np.sqrt(np.clip(1.02 - (t[:, 0] ** 6), .05, 1)), np.tile(d, (60, 1)), np.full(60, n)))
    return [np.concatenate([a[i] for a in o]) for i in range(4)]
PSD = np.array([-.04, 0.]); ACT = .25   # (the middle of the touch in the thorn's plane, and half its width: set by where the two skins run side by side)
FIBRES = []   # (the thorn's fine net, for the plates that show it in the round)
def painted(C, k):
    """the cut's own colour, and how deep a cut cell lies open under its skin's edge: cells pale, between two of them the thin dark line of their skins and the gap; the dense band under a touch; mitochondria with two walls and their folds"""
    px = C.h; g_ = np.meshgrid(C.X, C.Y, indexing='ij'); A = at_cut(g_[0], g_[1], C.lie); q = A.reshape(-1, 3); a, o, s = C.l1.ravel(), C.l2.ravel(), C.s.ravel().astype(float); kd, ko = C.kind[a], C.kind[o]; nz = Noise(4); q2 = np.stack([g_[0].ravel(), g_[1].ravel(), 0 * s], 1).astype(F)
    n1 = nz.fbm(q2 * dict(E=4, F=9, G=26, H=60)[k], 1., 3); n2 = nz.fbm(q2 * dict(E=12, F=30, G=90, H=260)[k] + 7, 1., 2); own = u_(a, 71) - .5; n0 = nz.fbm(q2 * dict(E=1.4, F=2.6, G=5, H=14)[k] + 3, 1., 2); c = C.col[a] * (1 + .13 * n0 + .09 * n1 + .10 * n2 * (kd != 3) + .05 * n2)[:, None]
    P0, D0, B0, L0 = C.lines[0], C.lines[3], C.lines[4], C.lines[2]; tb = cKDTree(P0[B0 > 0]) if (B0 > 0).any() else None; lb = L0[B0 > 0]; bag_ = np.zeros(len(q))
    # the dense band: in the thorn (or dendrite) under a swelling that touches it, and the thinner one across from it
    x = q2[:, 0] - PSD[0]; ends = S_(ACT + .035, ACT - .035, np.abs(x)); ours = ((a == HERO) & (o == BOUT)); up_ = ((a == BOUT) & (o == HERO)); wd = dict(E=.11, F=.075, G=.058, H=.046)[k] * (1 + .20 * n2 + .10 * np.sin(x * 61)); band = np.where(ours, ends * S_(SKIN_ + .003, SKIN_ + .006, s) * S_(SKIN_ + .005 + wd, SKIN_ + .002 + wd * .72, s), 0); pre = np.where(up_, ends * S_(SKIN_ + .003, SKIN_ + .006, s) * S_(SKIN_ + .024, SKIN_ + .014, s), 0)
    if tb is not None: j = np.where((kd == 1) & (ko == 2) & ~ours & (s < .09))[0]; d, i = tb.query(q[j], distance_upper_bound=.62); ok = np.isfinite(d); ok[ok] = lb[i[ok]] == o[j[ok]]; ed = S_(.60, .38, d); band[j] = ok * (u_(a[j], o[j], 91) > np.where(a[j] == HERO, .72, .35)) * S_(0, .3, ed) * (np.hypot(q2[j, 0], q2[j, 1] + .6) > 1.6) * S_(SKIN_ + max(.036, 1.6 * px) * ed, SKIN_ + max(.022, .8 * px) * ed, s[j]) * .92; j = np.where((kd == 2) & (ko == 1) & ~up_ & (s < .06))[0]; d, i = tb.query(q[j], distance_upper_bound=.5); ok = np.isfinite(d); ok[ok] = lb[i[ok]] == a[j[ok]]; pre[j] = ok * (u_(o[j], a[j], 91) > np.where(o[j] == HERO, .72, .35)) * S_(.5, .4, d) * S_(SKIN_ + .022, SKIN_ + .010, s[j]) * .7
    if k in 'EF' and tb is not None: d, i = tb.query(q, distance_upper_bound=.6); ok = np.isfinite(d); ok[ok] = lb[i[ok]] == a[ok]; c = c * (1 - .10 * (ok * S_(.6, .2, d)))[:, None] + ok[:, None] * (S_(.05, .55, n2) * S_(.03, .07, s) * .16)[:, None]   # (its bags of messenger, from far: a faint sprinkle)
    c = c * (1 - .93 * band)[:, None] + lin('#2a1424') * (.93 * band)[:, None]; c = c * (1 - .62 * pre)[:, None] + lin('#36385e') * (.62 * pre)[:, None]
    # a mitochondrion: two walls and the folds of the inner one across it
    dish = np.zeros(len(q)); Pm, Rm, Dm, Lm = inner(C); C.m = np.full(C.n, .4, F)
    if len(Pm):
        t = cKDTree(Pm); d, i = t.query(q, distance_upper_bound=.30, workers=2); ok = np.where(np.isfinite(d))[0]; i = i[ok]; own_ = np.zeros(65536, np.int64); w_ = C.who(Pm)[0]; a_, n_ = np.unique(np.stack([Lm.astype(np.int64), w_], 1), axis=0, return_counts=True); u = np.argsort(n_, kind='stable'); own_[a_[u, 0]] = a_[u, 1]; r = q[ok] - Pm[i]; w = Dm[i]; side = r[:, 0] * w[:, 1] - r[:, 1] * w[:, 0]; m = np.sqrt((r ** 2).sum(1)) - Rm[i]; m = np.where(own_[Lm[i]] == a[ok], np.maximum(m, .040 - s[ok]), .4); al = (Pm[i] * w).sum(1) + (r * w).sum(1); C.m.ravel()[ok] = m; j = m < .012; ok, m, al, side, i = ok[j], m[j], al[j], side[j], i[j]
        e = px * .7; f_ = np.abs(((al / .058 + .35 * np.sin(side * 30 + al * 9) + .25 * np.sin(al * 23 + Lm[i])) % 1) - .5) * 2; out_ = S_(-.0075 - e, -.0045, m); inn_ = S_(-.0125 + e, -.0150, m) * S_(-.0225 - e, -.0195, m); room = S_(-.0165, -.0135, m) * S_(-.0045, -.0075, m); fold = S_(.55, .88, f_) * S_(-.018, -.024, m); body = lin('#7d5560') * (1 + .06 * n2[ok])[:, None]; body = body * (1 - .6 * room)[:, None] + lin('#a88891') * (.6 * room)[:, None]; w = np.maximum(np.maximum(out_, inn_), fold * .8)[:, None] * .80; v = body * (1 - w) + lin('#3a2230') * w; h_ = S_(.006, .001, m)[:, None]; c[ok] = c[ok] * (1 - h_) + v * h_; dish[ok] -= .004 * h_[:, 0]
    # the smooth net that runs from the branch up the neck, flat sacs side by side at the neck's top
    if k in 'FGH':
        for p_, r_ in SACS: u = (a == HERO) & (np.abs(q2[:, 0]) < 3) & (np.abs(q2[:, 1] + 1) < 2); j = np.where(u)[0]; d = rope(q2[j, :2], np.asarray(p_, float)) - r_; e = .6 * px; d = d + .0022 * n1[j]; w = S_(.0042 + e, .0018, np.abs(d)) * .62; l_ = S_(.001, -.004, d); c[j] = c[j] * (1 - .42 * l_)[:, None] + lin('#ecd3b0') * (.42 * l_)[:, None]; c[j] = c[j] * (1 - w)[:, None] + lin('#8a5a3c') * w[:, None]
    # the skins and the gap
    if k == 'H': gap = S_(.0108, .0092, s); wall = S_(.0092, .0106, s) * S_(.0186, .0172, s); mid_ = S_(.0118, .0128, s) * S_(.0160, .0150, s); c = c * (1 - wall)[:, None] + (lin('#3d2b3f') * (1 - mid_)[:, None] + (lin('#e6d9d2') * np.where((a == HERO) | (a == BOUT), 1., .45)[:, None]) * mid_[:, None]) * wall[:, None]; c = c * (1 - gap)[:, None] + lin('#5c6584') * (1 + .16 * n2)[:, None] * gap[:, None]
    elif k == 'G': wall = S_(.0195, .0150, s); gap = S_(.0095, .0065, s); c = c * (1 - .86 * wall)[:, None] + lin('#2b1f31') * (.86 * wall)[:, None]; c = c * (1 - .75 * gap)[:, None] + lin('#474c63') * (.75 * gap)[:, None]
    else: w = dict(E=.034, F=.024)[k]; wall = S_(w + px * .3, w * .35, s) * dict(E=.62, F=.86)[k]; c = c * (1 - wall)[:, None] + lin('#2b1f30') * wall[:, None]
    H = dish - DEEP[k] * (1 - np.exp(-np.clip(s - SKIN_ * .5, 0, None) / WIDE[k])) + own * dict(E=.10, F=.05, G=.004, H=0)[k] * S_(0, .05, s); return np.clip(c, .004, 1).reshape(C.n + (3,)).astype(F), H.reshape(C.n).astype(F)
DEEP = dict(E=-.12, F=-.062, G=-.034, H=.010); WIDE = dict(E=.13, F=.075, G=.045, H=.012)   # (how deep a cut cell lies open, and how softly its floor meets its skin; under nought: how it swells out of the cut, as soft wet things do, with the seams between them in shade)
SACS = [([(1.30, -2.52), (1.02, -2.33), (.80, -2.02), (.66, -1.72), (.60, -1.42), (.47, -1.16), (.33, -.95), (.25, -.72)], .0125), ([(-.02, -.555), (.07, -.538), (.17, -.532), (.27, -.545), (.36, -.572)], .0085), ([(.00, -.603), (.09, -.590), (.18, -.583), (.27, -.594), (.34, -.612)], .0085), ([(.04, -.655), (.11, -.640), (.19, -.634), (.26, -.645), (.31, -.660)], .0085)]   # (the spine's own store: three flat sacs over the neck, joined to the branch's net)
def rope(p, W):
    """the distance to a line of straight pieces, rounded"""
    from scipy.interpolate import splprep, splev
    if len(W) > 3: t, _ = splprep(W.T, s=0, k=3); W = np.stack(splev(np.linspace(0, 1, 60), t), 1)
    d = np.full(len(p), 9.)
    for a, b in zip(W, W[1:]): v = b - a; t = np.clip(((p - a) @ v) / (v @ v), 0, 1); d = np.minimum(d, np.linalg.norm(p - a - t[:, None] * v, axis=1))
    return d
def rods(S, C, r=.0115):
    """microtubules: long, side by side, along every dendrite and axon, where the open cell shows them; in the measured branch too"""
    P, R, L, D, B = C.lines; n0 = len(P); W = _BR; t = cKDTree(W); k = C.kind[L]; new = np.r_[True, (L[1:] != L[:-1]) | (np.linalg.norm(np.diff(P, axis=0), axis=1) > .3)]; run = np.cumsum(new) - 1; up = np.array([0, 0, 1.]); w = norm(np.cross(D, up) + 1e-6); w2 = np.cross(w, D); sel = ((k == 1) & (R > .22)) | ((k == 2) & (L != BOUT)); n = np.where(k == 1, 12, 3); tot = 0; wave = np.arange(len(P)) * .012
    for j in range(12):
        g = sel & (j < n); q = P + w * (R * (.86 * (2 * u_(L, j, 101) - 1) + .05 * np.sin(wave * (2 + 3 * u_(L, j, 103)) + 6 * u_(L, j, 104))))[:, None] + w2 * (R * .7 * (2 * u_(L, j, 102) - 1))[:, None]; i0 = np.where(g)[0]
        if not len(i0): continue
        x = q[i0]; px, py = C.flat(x); ins = (px > C.X[2]) & (px < C.X[-3]) & (py > C.Y[2]) & (py < C.Y[-3]); i1, x, px, py = i0[ins], x[ins], px[ins], py[ins]; a, _ = C.who(x); s = C.at(x, C.s); m = C.at(x, C.m); dh = x[:, 2] / _c - C.at(x, C.lie); ok = (a == L[i1]) & (s > .034) & (m > .014) & (dh < .03) & (dh > -.12); keep_ = np.zeros(len(P), bool); keep_[i1[ok]] = True; i, o, f = runs(keep_, run)
        if len(i): z = q[i]; px, py = C.flat(z); z = C.place(px, py, -DEEP['G'] + .3 * r); S.lines((z, o, np.full(len(i), r)), 6, C.col[L[i[o[:-1]]]] * 1.1 + np.array([.07, .06, .06]), 22); S.V[-1] += THORN.astype(F); tot += len(o) - 1
    say('rods', tot)
def spots(C, want, r, seed, lift, clump=None, least=1.05, tries=6):
    """little round things that stand in the open cells: places at random, none in another; want(q, label, s) says how likely; lift: how far under the cut (least, most), how many a square micrometre"""
    g = np.random.default_rng(seed); x0, x1, y0, y1 = C.X[2], C.X[-3], C.Y[2], C.Y[-3]; A = (x1 - x0) * (y1 - y0); out = np.zeros((0, 3))
    for t in range(tries):
        n = int(min(6e5, A * lift[2])); q = C.place(g.uniform(x0, x1, n), g.uniform(y0, y1, n), -g.uniform(lift[0], lift[1], n)); a, _ = C.who(q); s = C.at(q, C.s); p = want(q, a, s); q = q[g.random(n) < p]; al = np.concatenate([out, q]); tr = cKDTree(al); pr = tr.query_pairs(2 * r * least, output_type='ndarray'); bad = np.zeros(len(al), bool); bad[pr.max(1)] = True; bad[:len(out)] = False; out = al[~bad]
    return out
def dots(S, P, r, col, kind, sub=1):
    if not len(P): return
    b = ball(sub); E = np.tile(np.eye(3)[None], (len(P), 1, 1)); S.copies(b, P + THORN, E[:, 0], E[:, 1], E[:, 2], np.broadcast_to(r, (len(P),)).astype(float), np.broadcast_to(np.asarray(col, F), (len(P), 3)), kind)
def net_of(C, S, k_, r=.0032, seed=12):
    """the thorn's own skeleton: short threads of actin that part again and again at some 70 degrees, a fine felt from the neck to the dense band"""
    g = np.random.default_rng(seed); W = []; todo = [(np.array([g.uniform(-.40, .36), g.uniform(-.60, -.16)]), g.uniform(0, 6.28), 0) for _ in range(17)] + [(np.array([.25 + .1 * g.random(), -g.uniform(.7, 1.5)]), 1.7 + g.normal(0, .3), 0) for _ in range(9)]
    while todo:
        p, w, n = todo.pop(); l = g.uniform(.09, .24); t = np.arange(0, l, .008); a = w + np.cumsum(g.normal(0, .045, len(t)) + g.normal(0, .035)); q = p + np.cumsum(np.stack([np.cos(a), np.sin(a)], 1) * .008, 0); z = C.place(q[:, 0], q[:, 1], np.full(len(q), -DEEP[k_] - .001)); ok = (C.who(z)[0] == HERO) & (C.at(z, C.s) > SKIN_ + .010); e = len(q) if ok.all() else int(np.argmin(ok))
        if e > 4: W.append(z[:e])
        if e > 8 and n < 4: todo += [(q[i_], a[i_] + 1.22 * g.choice([-1, 1]), n + 1) for i_ in (e * g.uniform(.25, .95, g.integers(1, 3))).astype(int)]
    off = np.r_[0, np.cumsum([len(q) for q in W])]; S.lines((np.concatenate(W) + THORN, off, np.full(off[-1], r)), 5, lin('#e9b670') * g.uniform(.86, 1.04, (len(W), 1)), 22); say('threads of the thorn', len(W))
def gap_line(C):
    """the middle line of the gap between the thorn and its swelling on the cut's plane, for what stands there in the story (sets/br_syn.js): data/br_syn.bin, mid: s, x, y (nanometres from the thorn), its lean"""
    a, o, s = C.l1, C.l2, C.s; on = ((a == HERO) & (o == BOUT)) | ((a == BOUT) & (o == HERO)); x, y = C.X, C.Y; X, Yy = [], []
    for i in np.where(abs(x - PSD[0]) < .5)[0]:
        j = np.where(on[i] & (s[i] < C.h * 1.2) & (abs(y) < .3))[0]
        if len(j): X.append(x[i]); Yy.append(np.average(y[j], weights=1 / (s[i, j] + 1e-4)))
    X, Yy = np.array(X), np.array(Yy); f = np.polynomial.chebyshev.Chebyshev.fit(X, Yy, 9); print('the gap runs from', X.min().round(3), 'to', X.max().round(3), 'um; off the smooth line', np.abs(f(X) - Yy).max().round(4)); q = np.linspace(X.min(), X.max(), 1201); w = f(q); L = np.r_[0, np.cumsum(np.hypot(np.diff(q), np.diff(w)))]; L -= np.interp(PSD[0], q, L); t = np.linspace(L[0], L[-1], 129); xx, yy = np.interp(t, L, q), np.interp(t, L, w); b = np.arctan2(np.gradient(yy), np.gradient(xx)); return np.stack([t * 1e3, xx * 1e3, yy * 1e3, -b], 1).astype(np.float32)
def fine(k, px, ss=2, ao=16, keys=6):
    from br_cut import Page, lay_face, big, crew
    pl = plate(k, px); S = Soup(); o = dict(E=dict(h=.040, step=.06), F=dict(h=.0125, step=.03), G=dict(h=.0044, step=.012), H=dict(h=.0008, step=.004))[k]; h = o['h']; m = 6 * h; C = Cut(pl.x - THORN[0] - pl.w / 2 - m, pl.x - THORN[0] + pl.w / 2 + m, pl.y - THORN[1] - pl.h / 2 - m, pl.y - THORN[1] + pl.h / 2 + m, **o); A, Hh = painted(C, k)
    pg = Page(C.x0 + THORN[0], C.y0 + THORN[1] + C.n[1] * h, C.n[0], C.n[1], h); pg.A = A.transpose(1, 0, 2)[::-1].copy(); pg.H = Hh.T[::-1].copy()
    if k == 'E':
        px_e = 1.2 * h; w_ = C.l1.T[::-1]; fa = pg.A.copy()   # (the felt that other plates are laid with holds no piece of the measured cell)
        for l_, to in ((HERO, '#7b5b66'), (BOUT, '#6c6476')): j = w_ == l_; fa[j] = fa[j] / C.col[l_] * lin(to)
        np.savez(os.path.join(WORK, 'felt.npz'), c=fa[60:-60:2, 60:-60:2].astype(np.float16), h=pg.H[60:-60:2, 60:-60:2].astype(np.float16), st=2 * h); C_, VS = crew(); from br_wall import _held; a0, h0 = pg.A.copy(), pg.H.copy(); big(pg, C_, VS, _held['B'], 1.); w_ = S_(SKIN_ + px_e, SKIN_ - px_e, np.minimum(C.dH, C.dB)).T[::-1].astype(F); pg.A += (a0 - pg.A) * w_[..., None]; pg.H += (h0 - pg.H) * w_   # (nothing lies over the measured cell)
    lay_face(S, pl, pg, 0.); n_face = len(S.V); g = np.random.default_rng(9); up_ = lambda P: ndimage.map_coordinates(C.lie, [(C.flat(P)[0] - C.x0) / h - .5, (C.flat(P)[1] - C.y0) / h - .5], order=1, mode='nearest')[:, None]   # (how high the cut stands at a place)
    if k in 'FGH':
        BL = C.lines; tb = cKDTree(BL[0][BL[4] > 0]) if (BL[4] > 0).any() else None; lb = BL[2][BL[4] > 0]; free = lambda q, s: (s > .034) * (C.at(q, C.m) > .024); from br_mol import bags as own_, among, lumps, clear, PAL, BAGS
        def bags(q, a, s):   # (the small bags of messenger in every swelling: 40 nanometres across, crowded where ours touches the thorn)
            d, i = tb.query(q, distance_upper_bound=.55); ok = np.isfinite(d); h_ = np.zeros(len(q)); h_[ok] = lb[i[ok]] == a[ok]; x, y = C.flat(q); near = np.exp(-(np.hypot((x - PSD[0]) / .34, (y - PSD[1] - .16) / .20)) ** 2); return (C.kind[a] == 2) * free(q, s) * h_ * np.where(a == BOUT, (.06 if k != 'H' else .25) + (.94 if k != 'H' else .75) * near, .26 * (u_(a, 57) < .42))
        deep = DEEP[k]
        if k == 'H': V = np.concatenate([spots(C, bags, .021, 5, (-.003, .011, 700), tries=4), spots(C, bags, .021, 6, (.021, .031, 700), tries=3)]); V = V[cKDTree(V).query(V, k=2)[0][:, 1] > .034]; V = own_(V + VIEW * up_(V)); BG = V   # (the last plates are cut flat: told from the cut)
        else:
            B = own_() * 1e-3; B = B[(B[:, 2] > -.02)]; x, y = C.flat(B); B = C.place(x, y, np.full(len(B), -deep + .006)); V = spots(C, bags, .0225, 5, (deep - .008, deep, 1500), tries=6); V = V[cKDTree(B).query(V)[0] > .046]; V = np.concatenate([B, V]); say('bags', len(V)); a, _ = C.who(V)
            if k == 'F': dots(S, V, .021, C.col[a] * .8 + np.where((a == BOUT)[:, None], np.array([.42, .42, .46]), np.array([.17, .15, .17])), 21, 1)
            else:   # (every other one opened by the cut: a pale ring about its gold)
                b = ball(2); z_ = b.pos[:, 2]; b.pos = b.pos.copy(); b.pos[:, 2] = np.minimum(z_, .30); r_ = np.hypot(b.pos[:, 0], b.pos[:, 1]); b.at['col'] = np.where(((z_ >= .30) & (r_ < .74))[:, None], lin('#eda94a') * .95, C.col[BOUT] * .30 + np.array([.58, .58, .62])).astype(np.float32); o_ = (u_(np.arange(len(V)), 55) < .55) & (a == BOUT); I3 = lambda n: np.tile(np.eye(3)[None], (n, 1, 1)); E = I3(o_.sum()); S.copies(b, V[o_] + THORN, E[:, 0], E[:, 1], E[:, 2], np.full(o_.sum(), .0205), np.ones((o_.sum(), 3)), 21); dots(S, V[~o_], .0205, C.col[a[~o_]] * .8 + np.where((a[~o_] == BOUT)[:, None], np.array([.42, .42, .46]), np.array([.17, .15, .17])), 21, 2)
        if k in 'FG': rods(S, C, .0115 if k == 'G' else .013)
        net_of(C, S, k, dict(F=.004, G=.003, H=.0026)[k])
        if k == 'G':
            P = spots(C, lambda q, a, s: free(q, s) * (.30 + .3 * (C.kind[a] == 1)), .007, 6, (deep - .0005, deep + .003, 4000), tries=1, least=.6); a, _ = C.who(P); dots(S, P, g.uniform(.0026, .0046, len(P)), C.col[a] * g.uniform(.84, 1.04, (len(P), 1)), 23, 0)
        if k == 'H':
            P = spots(C, lambda q, a, s: (s > .0195) * (C.at(q, C.m) > .016) * 1., .0026, 6, (-.004, .010, 5000), tries=2, least=1.); P = clear(P + VIEW * up_(P), BG, g); P = P - VIEW * up_(P); a, _ = C.who(P); pc = C.col[a] * g.uniform(.72, 1.08, (len(P), 1)); s = C.at(P, C.s); x, y = C.flat(P)
            for l_, n_ in ((BOUT, 'up'), (HERO, 'low')): j = np.where(a == l_)[0]; pc[j] = np.array([lin(v) for v in PAL[n_]])[g.integers(len(PAL[n_]), size=len(j))] * g.uniform(.62, 1.08, (len(j), 1))
            j = (a == HERO) & (np.abs(x - PSD[0]) < ACT + .02) & (np.abs(y) < .2) & (s < SKIN_ + .045); pc[j] = lin('#6a2b47') * g.uniform(.35, 1.15, (j.sum(), 1)); lumps(S, P, pc, g)
    # (the light falls on the cut as if it were flat: its own rise and fall is told by its height alone, and throws no shadow)
    for i in range(n_face, len(S.V)): S.V[i] = (S.V[i] + VIEW * up_(S.V[i] - THORN)).astype(F)
    if k == 'H': among(S, C, BG)
    S.done(); say(f'plate {k}: {len(S.I) / 1e6:.1f} M triangles'); R = render(S, pl, ss=ss, ao=ao, reach=dict(E=.8, F=.25, G=.06, H=.03)[k], keys=keys, thin=dict(E=.4, F=.1, G=.04, H=.02)[k]); X, Y = pl.xy(*np.meshgrid(np.arange(pl.px), np.arange(pl.py))); R[2] = R[2] + dip(X - THORN[0], Y - THORN[1]).astype(F); return R
if __name__ == '__main__':
    if 'grow' in sys.argv or not os.path.exists(NPIL): grow()
