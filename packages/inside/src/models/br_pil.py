"""The packed tissue round the thorn the way goes to (plates E to H): axons with their swellings, thin dendrites with their thorns and star glia's sheets, as dense as counted in human and mouse
cortex, pushed apart until they lie skin to skin, and cut open in the plane of the thorn. Places here are told from the thorn (THORN, br_wall.py), micrometres."""
from br_wall import *
from br_cell import cell
from skimage import measure
import numba as nb
BOXN = (-53., 51., -41., 41., -9.5, 5.5); GLIA_, HERO, BOUT = 0, 1, 2; NPIL = os.path.join(WORK, 'pil.npz')
# (a micrometre of line a cubic micrometre: axons about 4 in mouse cortex, a little less in ours; dendrites about .4; radii: thin human axons .1 to .15, their swellings .25 to .45)
AXON, DEND = 3.0, .30
WAY = np.load(os.path.join(WORK, 'way.npz')); _W = WAY['W'] - THORN; _W = _W[(np.abs(_W[:, 0]) < 70) & (np.abs(_W[:, 1]) < 60)]
CORE = (8., 12.5)   # (how far about the thorn the tissue is cut smooth, and where its cut has gone over into single strands, micrometres)
_even = {}
def lie(X, Y):
    """how high the tissue stands (lie_), its cliffs evened out away from the synapse: where another branch became the nearest one the lines all ran down side by side, a ruled row of stubs"""
    X, Y = np.asarray(X, float), np.asarray(Y, float); r = S_(10., 14., np.hypot(X, Y)); z = lie_(X, Y)
    if not (r > 0).any(): return z
    if 'g' not in _even: a = np.arange(-66., 66.01, .75); A, B = np.meshgrid(a, a, indexing='ij'); _even['g'] = ndimage.gaussian_filter(lie_(A, B), 5.)
    return z * (1 - r) + r * ndimage.map_coordinates(_even['g'], np.stack([(X.ravel() + 66) / .75, (Y.ravel() + 66) / .75]), order=1, mode='nearest').reshape(X.shape)
def lie_(X, Y):
    """how high the tissue stands: up to the middle of the measured cell's branches, and flat in the thorn's own plane about the synapse"""
    t = cKDTree(_W[:, :2]); q = np.stack([X.ravel(), Y.ravel()], 1); d, i = t.query(q, k=12); w = np.exp(-(d / 5.) ** 2) + 1e-6 * np.exp(-d / 6.); z = (w * _W[i, 2]).sum(1) / w.sum(1); z = z - .8 - .05 * np.clip(d[:, 0] - 3, 0, None) + .5 * np.sin(q[:, 0] * .55 + 1) * np.sin(q[:, 1] * .47); f = S_(6.8, 2.7, np.hypot(q[:, 0] + .2, q[:, 1] - .2)); return (np.clip(z, -7.5, 4.) * (1 - f)).reshape(X.shape)
def hero_skin():
    z = np.load(os.path.join(WORK, 'arm.npz')); return z['P'] - THORN, z['N']
class Skin:
    """how far a place lies outside the measured cell's skin (inside: under nought)"""
    def __init__(s): s.P, s.N = hero_skin(); s.t = cKDTree(s.P); H = cell('neuron_hi')[0]; q = H.pos - THORN; k = (np.abs(q[:, 0]) < 60) & (np.abs(q[:, 1]) < 48) & (np.linalg.norm(q, axis=1) > 12); s.P2, s.N2 = q[k], H.nrm[k]; s.t2 = cKDTree(s.P2)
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
def grow():
    from scipy.interpolate import CubicSpline
    r = rng(5); x0, x1, y0, y1, z0, z1 = BOXN; V = (x1 - x0) * (y1 - y0) * (z1 - z0); st = .3; out = []; lab = 3
    def rnd(n): return np.stack([r.uniform(x0 - 12, x1 + 12, n), r.uniform(y0 - 12, y1 + 12, n), r.uniform(z0 - 2, z1 + 2, n)], 1)
    def put(W, L, kind, b=None):
        P, off, R = W[:3]; j = np.repeat(np.arange(len(off) - 1), np.diff(off)); i, o, f = runs(inside_box(P, 1.), j); out.append(dict(P=P[i], n=np.diff(o), R=R[i], lab=np.asarray(L)[j[i][f]], kind=np.full(len(f), kind), b=(b[i] if b is not None else 0 * R[i])))
    n = int(V * DEND / 13); D = norm(r.normal(size=(n, 3)) * [.8, 1.1, .45]); ra = r.uniform(.30, .72, n); W = walks(rnd(n) - D * 35, D, 70, ra, ra * .8, D, .01, .035, st, mix_(np.arange(n), 51), 1, .05); put(W, lab + np.arange(n), 1); lab += n; dn = n
    n = int(V * AXON / 11.5); D = norm(r.normal(size=(n, 3)) * [1, 1, .5]); ra = np.clip(.115 * np.exp(r.normal(0, .28, n)), .07, .26); W = walks(rnd(n) - D * 47, D, 94, ra, ra, D, .006, .055, st, mix_(np.arange(n), 52), 1, .06); R, b = swell(W, st, (3.2, 7.5), (.24, .46), 1); W = (W[0], W[1], R, W[3], W[4]); put(W, lab + np.arange(n), 2, b); lab += n
    n = int(V * .30 / 9); D = norm(r.normal(size=(n, 3)) * [1, 1, .5]); ra = r.uniform(.12, .3, n); W = walks(rnd(n) - D * 15, D, 30, ra, ra * .6, D, .0, .12, st, mix_(np.arange(n), 53), 1, .4); put(W, lab + np.arange(n), 3); lab += n
    Q = {k: np.concatenate([o[k] for o in out]) for k in out[0]}; P, R = Q['P'], Q['R']; off = np.r_[0, np.cumsum(Q['n'])]; line = np.repeat(np.arange(len(Q['n'])), Q['n']); kd = Q['kind'][line]; say('points', len(P), 'lines', len(Q['n']), 'micrometres a cubic one:', [round((kd == i).sum() * st / V, 2) for i in (1, 2, 3)])
    # the bouton on our thorn, laid by hand: an axon that comes from the left, swells on the thorn's head, and goes on behind
    t = np.r_[0, np.cumsum(np.linalg.norm(np.diff(BOUTON, axis=0), axis=1))]; u = np.arange(0, t[-1], .1); BP, BRr = CubicSpline(t, BOUTON)(u), np.interp(u, t, BR_); BRr = ndimage.gaussian_filter1d(BRr, 1.2); fixP, fixR = np.r_[BP, [[-.35, .05, 0], [-.05, .06, 0], [.25, .05, 0]]], np.r_[BRr, .30, .30, .28]; sk = Skin()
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
TINT = [lin(c) for c in ('#c9a08f', '#b98a8c', '#b39aa8', '#cbb596', '#bba79a', '#c4a2a0', '#b0968f', '#bfb3a4')]; T_AX = [lin(c) for c in ('#cdbfae', '#b8a2a8', '#c3a295', '#b3a79f', '#c7ab8c', '#b59d9d')]
def hues(z):
    """a colour a cell: dendrites rosier, axons paler, glia blue grey; the measured cell and the bouton on it apart"""
    n = int(z['nlab']); c = np.zeros((n, 3)); k = np.zeros(n, int); k[z['lab']] = z['kind']; i = np.arange(n); a, b = np.array(TINT), np.array(T_AX); c = np.where((k == 1)[:, None], a[mix_(i, 61) % len(a)], np.where((k == 2)[:, None], b[mix_(i, 62) % len(b)], lin('#7d6a72'))) * np.exp((u_(i, 63) - .5) * .5)[:, None]; c[HERO] = lin('#e3b98c'); c[BOUT] = lin('#a3b2d6'); c[GLIA_] = lin('#6a565d'); k[HERO] = 1; k[BOUT] = 2; k[GLIA_] = 3; return c, k
# ------------------------------------------------------------------------------ cut open, in the round --
@nb.njit(cache=True)
def _paint(P, R, L, lo, h, lie, gm, b1, b2, l1, l2):
    nx, ny, nz = b1.shape
    for q in range(len(P)):
        r = R[q]; w = r + gm; i0 = max(0, int((P[q, 0] - w - lo[0]) / h)); i1 = min(nx, int((P[q, 0] + w - lo[0]) / h) + 1); j0 = max(0, int((P[q, 1] - w - lo[1]) / h)); j1 = min(ny, int((P[q, 1] + w - lo[1]) / h) + 1); g = L[q]
        for i in range(i0, i1):
            x = lo[0] + (i + .5) * h - P[q, 0]
            for j in range(j0, j1):
                y = lo[1] + (j + .5) * h - P[q, 1]; xy = x * x + y * y
                if xy > w * w: continue
                zz = P[q, 2] - lo[2] - lie[i, j]; k0 = max(0, int((zz - w) / h)); k1 = min(nz, int((zz + w) / h) + 1)
                for k in range(k0, k1):
                    z = (k + .5) * h - zz; d = np.sqrt(xy + z * z) - r
                    if d > gm: continue
                    if l1[i, j, k] == g:
                        if d < b1[i, j, k]: b1[i, j, k] = d
                    elif d < b1[i, j, k]: b2[i, j, k] = b1[i, j, k]; l2[i, j, k] = l1[i, j, k]; b1[i, j, k] = d; l1[i, j, k] = g
                    elif l2[i, j, k] == g or d < b2[i, j, k]:
                        if d < b2[i, j, k]: b2[i, j, k] = d; l2[i, j, k] = g
def finer(z, lo, hi, step):
    """every line that comes into this box, smooth and finely stepped: points, radii, labels, their line's way, a swelling's size"""
    from scipy.interpolate import CubicSpline
    P, R, off, lab, B = z['P'], z['R'], z['off'], z['lab'], z['b']; inn = ((P > lo - .8) & (P < hi + .8)).all(1); k = np.add.reduceat(inn, off[:-1]) > 0; o = []
    def one(p, r, l, b):
        q = ((p > lo - 1.6) & (p < hi + 1.6)).all(1)
        if q.sum() < 2: return
        a, e = np.where(q)[0][[0, -1]]; a = max(0, a - 2); e = min(len(p), e + 3); p, r, b = p[a:e], r[a:e], b[a:e]; t = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]; t += np.arange(len(t)) * 1e-6
        if len(p) < 4: return
        u = np.arange(0, t[-1], step); c = CubicSpline(t, p); x = c(u); m = ((x > lo - .8) & (x < hi + .8)).all(1); o.append((x[m], np.interp(u, t, r)[m], np.full(m.sum(), l), norm(c(u, 1))[m], np.interp(u, t, b)[m]))
    for i in np.where(k)[0]: a, e = off[i], off[i + 1]; one(P[a:e].astype(float), R[a:e].astype(float), lab[i], B[a:e].astype(float))
    for p, r, l in zip(z['SP'], z['SR'], z['Sl']):
        if ((p > lo - .8) & (p < hi + .8)).all(1).any(): one(p.astype(float), r.astype(float), l, 0 * r)
    one(z['BP'], z['BR'], BOUT, z['BR']); return [np.concatenate([a[i] for a in o]) for i in range(5)]
class Cut:
    """The tissue about the thorn as a block of small boxes: whose each is, how far from the border with the next (the middle of the gap between two skins), and how high the cut stands there."""
    def __init__(s, x0, x1, y0, y1, h, up, deep, step, gm=.24, wild=0.):
        z = s.z = pil(); s.h = h; X = np.arange(x0, x1, h); Y = np.arange(y0, y1, h); g = np.meshgrid(X[::4], Y[::4], indexing='ij'); l = lie(*g); s.lo = lo = np.array([x0, y0, -deep]); n = (len(X), len(Y), int((up + deep) / h)); s.n = n; say('boxes', n)
        l = l - 2.2 * S_(*CORE, np.hypot(*g)) if wild else l; s.lie = ndimage.zoom(l, (n[0] / l.shape[0], n[1] / l.shape[1]), order=1).astype(F) if wild else np.zeros(n[:2], F); P, R, L, D, B = finer(z, lo + [0, 0, l.min() if wild else 0], lo + np.array(n) * h + [0, 0, l.max() if wild else 0], step); s.lines = (P, R, L, D, B); say('points', len(P)); b1 = np.full(n, .13, F); b2 = np.full(n, gm, F); l1 = np.zeros(n, np.uint16); l2 = np.zeros(n, np.uint16); _paint(P, R, L.astype(np.int64), lo, h, s.lie, gm, b1, b2, l1, l2)
        # the measured cell, by its own skin
        sk = Skin(); c = max(1, int(round(.04 / h))); m = [int(np.ceil(q / c)) + 1 for q in n]; ax = [lo[i] + (np.arange(m[i]) * c + .5) * h for i in range(3)]; G = np.stack(np.meshgrid(*ax, indexing='ij'), -1); G[..., 2] += s.lift(G[..., :2].reshape(-1, 2)).reshape(G.shape[:3]); G = G.reshape(-1, 3); d = np.full(len(G), 9., F); k = np.where(sk.t.query(G, distance_upper_bound=.9, workers=2)[0] < .9)[0]; d[k] = sk.near(G[k], 12, .06); i = np.where(~(d < 8))[0]; q = sk.t.query(G[i])[1]; d[i] = ((G[i] - sk.P[q]) * sk.N[q]).sum(1); d = d.reshape(m)
        for i in range(n[0]):   # (a slice at a time: the memory is shared)
            a, f = divmod(i / c, 1); a = int(a); q = d[a] * (1 - f) + d[min(a + 1, m[0] - 1)] * f; q = ndimage.map_coordinates(q, np.meshgrid(np.arange(n[1]) / c, np.arange(n[2]) / c, indexing='ij'), order=1, mode='nearest').astype(F); u = q < b1[i]; b2[i] = np.where(u, b1[i], np.minimum(b2[i], q)); l2[i] = np.where(u, l1[i], np.where(q <= b2[i], HERO, l2[i])); b1[i] = np.where(u, q, b1[i]); l1[i] = np.where(u, HERO, l1[i])
        b2 -= b1; b2 *= .5; del b1; s.s = b2; s.l1, s.l2 = l1, l2; s.col, s.kind = hues(z); s.wild = wild
    def lift(s, P): return ndimage.map_coordinates(s.lie, ((P[:, :2] - s.lo[:2]) / s.h - .5).T, order=1, mode='nearest')
    def flat(s, P): P = np.array(P, float); P[:, 2] -= s.lift(P); return P   # (in the block's own boxes, which follow the lie of the cut)
    def at(s, P, a, order=1): return ndimage.map_coordinates(a, ((s.flat(P) - s.lo) / s.h - .5).T, order=order, mode='nearest')
    def who(s, P): i = np.clip(((s.flat(P) - s.lo) / s.h).astype(int), 0, np.array(s.n) - 1); return s.l1[i[:, 0], i[:, 1], i[:, 2]], s.l2[i[:, 0], i[:, 1], i[:, 2]]
def inner(C):
    """mitochondria: in every thin dendrite one after another, in about half of the swellings one; places of our own, sizes as counted (0.2 to 0.4 across, 1 to 3 long)"""
    P, R, L, D, B = C.lines; k = C.kind[L]; st = np.r_[0, np.linalg.norm(np.diff(P, axis=0), axis=1)]; st[np.r_[True, L[1:] != L[:-1]] | (st > .3)] = 0; arc = np.cumsum(st); new = np.r_[True, (L[1:] != L[:-1]) | (np.linalg.norm(np.diff(P, axis=0), axis=1) > .3)]; base = np.maximum.accumulate(np.where(new, np.arange(len(P)), 0)); u = arc - arc[base]; o = []
    a, b = around(D, np.random.default_rng(1)); run = np.cumsum(new)
    x = u / 3.4 + u_(L, 81); j = np.floor(x); f = np.abs(x - j - .5) * 3.4; ok = (k == 1) & (L != HERO) & (R > .28) & (f < .5 + .9 * u_(j, L, 82)) & (u_(j, L, 83) < .75); r = np.clip(R * .36, .10, .19); up = np.array([0, 0, 1.]); w = norm(np.cross(D, up) + 1e-6); q = P + w * ((u_(j, L, 84) - .5) * R)[:, None]; o.append((q[ok], (r * (1 - .25 * (f / 1.4) ** 4))[ok], D[ok], (mix_(j, L, 85) % 60000 + 1)[ok]))
    bl = np.floor(u / 1.6); ok = (B > .30) & (u_(run, 86) < .55) & (L != BOUT); q = P + w * (B * .38)[:, None]; o.append((q[ok], np.full(ok.sum(), .105), D[ok], (mix_(run, 87) % 60000 + 1)[ok]))
    # ours: one in the bouton, away from the touch; and one in the measured cell's branch under the thorn
    t = np.linspace(-1, 1, 60)[:, None]
    for m, d, h, r_, n in ((np.array([-.38, .93, -.02]), np.array([.93, .30, .05]), .30, .115, 7001), (np.array([2.5, -3.10, .05]), np.array([.957, -.29, 0]), .95, .16, 7002)): d = norm(d); o.append((m + d * t * h + np.array([0, 1., 0]) * (np.sin(t * 3) * .03), np.full(60, r_), np.tile(d, (60, 1)), np.full(60, n)))
    return [np.concatenate([a[i] for a in o]) for i in range(4)]
DISH = np.array([.045, .085, .11, .05])   # (how deep a cut one lies open under its skin's edge: glia, dendrites, axons, glia's branches)
PSD = np.array([-.04, 0.]); ACT = .25   # (the middle of the touch in the thorn's plane, and half its width: set by where the two skins run side by side)
def rind(s, k='F'): a, b = dict(F=(.028, .019), G=(.023, .0165), H=(.0170, .0145))[k]; return S_(a, b, s) * S_(.0085 if k == 'H' else .004, .010, s)   # (the skin itself, seen cut: at its true 5 nanometres where the picture is fine enough)
def mosaic(S, C, soup_kind=20, raw=.35, rim=2.4, by=4., felt=.05, flat=1., wall=(.024, .028, .010)):
    """the cut face as one skin: each profile a shallow dish under its own raised edge, its mitochondria standing in it, cut too"""
    n = C.n; X = C.lo[0] + (np.arange(n[0]) + .5) * C.h; Y = C.lo[1] + (np.arange(n[1]) + .5) * C.h; Z = C.lo[2] + (np.arange(n[2]) + .5) * C.h; G = np.empty(n, F); m = len(C.col); own = (u_(np.arange(m), 71) - .5) * 2; own[[HERO, BOUT]] = 0; k_ = C.kind; gh = C.h * .8
    P, R, D, L = inner(C); C.mito = (P, R, D, L, cKDTree(P)) if len(P) else None; M = np.full(n, .4, F)
    if len(P): q = np.zeros((1, 1, 1), np.uint16); m2 = np.full(n, 9., F); la, lb = np.zeros(n, np.uint16), np.zeros(n, np.uint16); _paint(P, R, L.astype(np.int64), C.lo, C.h, C.lie, .06, M, m2, la, lb); del m2, lb; own_ = np.zeros(65536, np.uint16); w_ = C.who(P)[0]; a_, n_ = np.unique(np.stack([L.astype(np.int64), w_.astype(np.int64)], 1), axis=0, return_counts=True); o_ = np.argsort(n_, kind='stable'); own_[a_[o_, 0]] = a_[o_, 1]   # (whose each is: it ends within its own cell, never cut off straight at the next one's skin)
    for i in range(n[0]):
        l = C.l1[i]; s_ = C.s[i]; w = np.clip((np.hypot(X[i] + .05, Y - .1) - rim) / by, 0, 1)[:, None]; w = w * w * (3 - 2 * w); M[i] = np.maximum(np.where(own_[la[i]] == l, M[i], .4) if len(P) else M[i], .036 - s_); u = M[i]; dish = DISH[k_[l]] * flat * (1 - np.exp(-np.clip(s_ - wall[0], 0, None) / wall[1])); inm = S_(.004, -.012, u); dish = dish * (1 - inm) + (.030 + .025 * S_(-.018, -.05, u)) * inm; top = own[l] * (.02 + raw * w) - dish + wall[2] * S_(wall[0] + .004, wall[0] - .004, s_); top = np.maximum(top, C.lo[2] + 4 * C.h); a = s_ - .010; b = top - Z[None]; q = np.clip(.5 + .5 * (b - a) / (gh * 2), 0, 1); G[i] = np.maximum(b * (1 - q) + a * q - gh * 2 * q * (1 - q), top - felt - Z[None])
    C.m = M; v, f, nn, _ = measure.marching_cubes(G, 0.); del G; v = C.lo + (v + .5) * C.h; nn = -nn if nn[:, 2].mean() < 0 else nn; ij = ((v[:, :2] - C.lo[:2]) / C.h - .5).T; gx, gy = np.gradient(C.lie, C.h); w = lambda a: ndimage.map_coordinates(a, ij, order=1, mode='nearest'); nn = norm(nn - nn[:, 2:] * np.stack([w(gx), w(gy), 0 * w(gx)], 1)); v[:, 2] += C.lift(v); S.add(v + THORN, nn, f, np.full((len(v), 3), .5, F), soup_kind); say('cut face', len(f)); return S
def paint_cut(C, k):
    """each point of the picture told by the tissue's own numbers there: the cell's hue, its skin, a mitochondrion's folds, the dense band under a touch"""
    P0, D0, B0, L0 = C.lines[0], C.lines[3], C.lines[4], C.lines[2]; tb = cKDTree(P0[B0 > 0]) if (B0 > 0).any() else None; lb = L0[B0 > 0]; nz = Noise(4)
    def tint(P, N, col, K):
        col = np.array(col); b = K == 20
        if b.any():
            q = P[b] - THORN; s = C.at(q, C.s); a, o = C.who(q); c = C.col[a]; kd = C.kind[a]; ko = C.kind[o]; e = rind(s, k)[:, None]; g = nz.fbm(q * (9 if k == 'F' else 30), 1., 3)[:, None] * .10; inner = c * ((.50 + .16 * (kd == 1) + .06 * (kd == 2))[:, None] + g); edge = (c * .75 + np.array([.13, .115, .105])) if k == 'F' else c * .60 + np.array([.34, .30, .275])
            # the dense band: in the thorn (or dendrite) under a swelling that touches it
            band = np.zeros(len(q)); ours = (a == HERO) & (o == BOUT) & (np.abs(q[:, 0] - PSD[0]) < ACT + .02); band[ours] = 1
            if tb is not None: j = np.where((kd == 1) & (ko == 2) & ~ours & (s < .09))[0]; d, i = tb.query(q[j], distance_upper_bound=.62); ok = np.isfinite(d); ok[ok] = lb[i[ok]] == o[j[ok]]; band[j] = ok * S_(.15, .45, u_(a[j].astype(np.int64), o[j].astype(np.int64), 91)) * S_(.62, .48, d)
            band = (band * S_(.075, .055, s) * S_(.018, .024, s))[:, None]; inner = inner * (1 - band * .85) + band * lin('#5a2b3f') * .35
            # a mitochondrion: two skins and the folds of the inner one, across it
            if C.mito is not None:
                m = C.at(q, C.m); j = np.where(m < .012)[0]
                if len(j): d, i = C.mito[4].query(q[j]); w = C.mito[2][i]; t = ((q[j] - C.mito[0][i]) * w).sum(1) + i * 0 + (C.mito[0][i] * w).sum(1); r = q[j] - C.mito[0][i]; side = r[:, 0] * w[:, 1] - r[:, 1] * w[:, 0]; ph = t / .052 + .5 * np.sin(side * 34 + t * 9) + .3 * np.sin(t * 21); f_ = np.abs((ph % 1) - .5) * 2; fold = S_(.62, .86, f_) * S_(-.018, -.026, m[j]); ring_ = np.maximum(S_(.010, .002, m[j]) * S_(-.008, -.002, m[j]), S_(-.012, -.016, m[j]) * S_(-.026, -.021, m[j])); mc = lin('#a96a58'); v = mc * (.42 + .95 * np.maximum(fold, ring_))[:, None]; h = S_(.008, .002, m[j])[:, None]; inner[j] = inner[j] * (1 - h) + v * h
            c = inner * (1 - e) + edge * e; w = S_(.0125, .0085, s)[:, None]; c = c * (1 - w) + lin('#596379') * (.80 + 1.6 * g) * w; col[b] = np.clip(c, .004, 1)   # (between two skins: the felt that fills the gap)
        return col
    return tint
def rods(S, C, r=.0125):
    """microtubules: long straight rods along every dendrite and axon, where the open dish shows them"""
    P, R, L, D, B = C.lines; k = C.kind[L]; new = np.r_[True, (L[1:] != L[:-1]) | (np.linalg.norm(np.diff(P, axis=0), axis=1) > .3)]; run = np.cumsum(new) - 1; up = np.array([0, 0, 1.]); w = norm(np.cross(D, up) + 1e-6); w2 = np.cross(w, D); sel = ((k == 1) & (R > .22)) | ((k == 2) & (L != BOUT))
    n = np.where(k == 1, 26, 5); tot = 0
    for j in range(26):
        g = sel & (j < n); q = P + w * (R * .86 * (2 * u_(L, j, 101) - 1))[:, None] + w2 * (R * .7 * (2 * u_(L, j, 102) - 1))[:, None]; i0 = np.where(g)[0]
        if not len(i0): continue
        x = q[i0]; ins = ((x > C.lo + .01) & (x < C.lo + np.array(C.n) * C.h - .01))[:, :2].all(1); i1, x = i0[ins], x[ins]; a, _ = C.who(x); s = C.at(x, C.s); m = C.at(x, C.m); ij = ((x[:, :2] - C.lo[:2]) / C.h).astype(int); z = C.lie[ij[:, 0], ij[:, 1]]; ok = (a == L[i1]) & (s > .036) & (m > .012) & (x[:, 2] < z - .012) & (x[:, 2] > z - .14); keep_ = np.zeros(len(P), bool); keep_[i1[ok]] = True; i, o, f = runs(keep_, run)
        if len(i): S.lines((q[i], o, np.full(len(i), r)), 6, C.col[L[i[o[:-1]]]] * .5 + np.array([.33, .32, .30]), 22); S.V[-1] += THORN.astype(F); tot += len(o) - 1
    say('rods', tot)
def spots(C, want, r, seed, lift, clump=None, least=1.05, tries=6):
    """little round things that stand in the dishes: places at random, none in another; want(q, label, s) says how likely"""
    g = np.random.default_rng(seed); X0, X1 = C.lo + .02, C.lo + np.array(C.n) * C.h - .02; A = (X1 - X0)[0] * (X1 - X0)[1]; out = np.zeros((0, 3)); 
    for t in range(tries):
        n = int(min(4e5, A * lift[2])); q = np.stack([g.uniform(X0[0], X1[0], n), g.uniform(X0[1], X1[1], n), np.zeros(n)], 1); i = ((q[:, :2] - C.lo[:2]) / C.h).astype(int); z0 = C.lie[i[:, 0], i[:, 1]]; q[:, 2] = z0 - g.uniform(lift[0], lift[1], n); a, _ = C.who(q); s = C.at(q, C.s); p = want(q, a, s); q = q[g.random(n) < p]; al = np.concatenate([out, q]); tr = cKDTree(al); pr = tr.query_pairs(2 * r * least, output_type='ndarray'); bad = np.zeros(len(al), bool); bad[pr.max(1)] = True; bad[:len(out)] = False; out = al[~bad]
    return out
def dots(S, P, r, col, kind, sub=1):
    if not len(P): return
    b = ball(sub); E = np.tile(np.eye(3)[None], (len(P), 1, 1)); S.copies(b, P + THORN, E[:, 0], E[:, 1], E[:, 2], np.broadcast_to(r, (len(P),)).astype(float), np.broadcast_to(np.asarray(col, F), (len(P), 3)), kind)
def pool_wide(c, P, h): return pool(c, P, h, 27., 5.)
def pool(c, P, h, far=15., near=2.4):
    """the light gathers about the touch and falls off round it, into the warm dark of the plates before"""
    q = P - THORN; d = np.hypot(q[:, 0] + .2, (q[:, 1] - .1) * 1.15); w = (.42 + .58 * S_(far, near, d))[:, None]; dk = S_(.25, 5.5, -q[:, 2] - .15 * d)[:, None] * .8; c = c * w * (1 - dk) + DARK * (dk + (1 - w) * .5) * .6; return np.maximum(c, DARK * .35)
def strands(S, pl, m=1.5):
    """the same tissue from further off: every line in the round, broken off where the cut stands"""
    z = pil(); col, kind = hues(z); x0, y0 = pl.x - THORN[0], pl.y - THORN[1]
    def lay(P, R, j, lab, sides, kd):
        l = lab[j]; q = np.hypot(P[:, 0], P[:, 1]); L0 = l.astype(np.int64); top = lie(P[:, 0], P[:, 1]) + (u_(L0, 71) - .5) * .3; out = S_(CORE[0] - .4, CORE[1], q); d_ = top - R - P[:, 2]; P = P.copy(); P[:, 2] -= out * (np.logaddexp(0, -d_ / .9) * .9) * (.8 + .4 * u_(L0, 72)); top = top + out * 3; far = np.hypot(P[:, 0] + 2, P[:, 1] * 1.15); k = (u_(L0, 74) > .8 * S_(14, 46, far)) & (np.abs(P[:, 0] - x0) < pl.w / 2 + m) & (np.abs(P[:, 1] - y0) < pl.h / 2 + m) & (P[:, 2] + R * .4 < top) & (P[:, 2] > top - 7.5); i, o, f = runs(k, j); lf = l[i[f]].astype(np.int64); g_ = u_(lf, 73); c = col[lf] * (np.where(g_ > .93, 1.35, .26 + .66 * g_ ** 2) * np.where(kind[lf] == 1, 1.35, 1.))[:, None]; c = (c * .86 + c.mean(1, keepdims=True) * .14) * np.array([1.10, .95, 1.0]); W = (P[i] + THORN, o, R[i]); S.lines(W, sides, c, kd); e = np.r_[i[o[:-1]], i[o[1:] - 1]]; n = len(e); b = ball(1); I3 = np.tile(np.eye(3)[None], (n, 1, 1)); S.copies(b, P[e] + THORN, I3[:, 0], I3[:, 1], I3[:, 2], R[e] * .99, np.tile(c * .8, (2, 1)), kd)
    j = np.repeat(np.arange(len(z['off']) - 1), np.diff(z['off'])); thick = z['kind'][j] == 1
    for q, sd in ((thick, 12), (~thick, 7)): lay(z['P'][q].astype(float), z['R'][q].astype(float), j[q], z['lab'], sd, 1 if sd > 9 else 5)
    n = len(z['Sl']); lay(z['SP'].reshape(-1, 3).astype(float), z['SR'].ravel().astype(float), np.repeat(np.arange(n), 9), z['Sl'], 7, 1); t = np.arange(len(z['BP'])); lay(z['BP'], z['BR'], 0 * t, np.array([BOUT]), 9, 5)
def dusk(c, P, h):
    """plate E's dark: what lies deep goes under, what is far from the thorn stands back"""
    q = P - THORN; d = np.hypot(q[:, 0], q[:, 1] * 1.1); dp = lie(q[:, 0], q[:, 1]) - q[:, 2]; t = np.clip(S_(.2, 5., dp) * .86 + .0, 0, .9)[:, None]; near = S_(36, 9, d)[:, None]; w = .52 + .36 * near; old = S_(0, 1, (-10 - P[:, 2]) / 68.)[:, None] * .9; big = np.clip((P[:, 2:3] < THORN[2] - 9.5) * 1., 0, 1); t = t * (1 - big) * (.35 + .65 * near) + old * big; w = np.where(big > 0, 1, w); return c * (1 - t) * w + DARK * (t * .75 + .1)
def gap_line(C):
    """the middle line of the gap between the thorn and its swelling on the cut's plane, for what stands there in the story (sets/br_syn.js): data/br_syn.bin, mid: s, x, y (nanometres from the thorn), its lean"""
    k = int(round((0 - C.lo[2]) / C.h - .5)); a, o, s = C.l1[:, :, k], C.l2[:, :, k], C.s[:, :, k]; on = ((a == HERO) & (o == BOUT)) | ((a == BOUT) & (o == HERO)); x = C.lo[0] + (np.arange(C.n[0]) + .5) * C.h; y = C.lo[1] + (np.arange(C.n[1]) + .5) * C.h; X, Yy = [], []
    for i in np.where(abs(x - PSD[0]) < .5)[0]:
        j = np.where(on[i] & (s[i] < C.h * 1.2))[0]
        if len(j): X.append(x[i]); Yy.append(np.average(y[j], weights=1 / (s[i, j] + 1e-4)))
    X, Yy = np.array(X), np.array(Yy); f = np.polynomial.chebyshev.Chebyshev.fit(X, Yy, 9); print('the gap runs from', X.min().round(3), 'to', X.max().round(3), 'um; off the smooth line', np.abs(f(X) - Yy).max().round(4)); q = np.linspace(X.min(), X.max(), 1201); w = f(q); L = np.r_[0, np.cumsum(np.hypot(np.diff(q), np.diff(w)))]; L -= np.interp(PSD[0], q, L); t = np.linspace(L[0], L[-1], 129); xx, yy = np.interp(t, L, q), np.interp(t, L, w); b = np.arctan2(np.gradient(yy), np.gradient(xx))
    film(os.path.join(HERE, '..', '..', 'data', 'br_syn.bin'), arrays={'mid': np.stack([t * 1e3, xx * 1e3, yy * 1e3, -b], 1).astype(np.float32).ravel()}, meta={'gap': 20})
def fine(k, px, ss=2, ao=16, keys=6):
    pl = plate(k, px); S = Soup(); m = pl.w * .04 + .05; X0, X1, Y0, Y1 = pl.x - THORN[0] - pl.w / 2 - m, pl.x - THORN[0] + pl.w / 2 + m, pl.y - THORN[1] - pl.h / 2 - m, pl.y - THORN[1] + pl.h / 2 + m
    o = dict(F=dict(h=.034, up=.5, deep=.62, step=.04, wild=1), G=dict(h=.0088, up=.03, deep=.17, step=.012), H=dict(h=.0026, up=.02, deep=.15, step=.005))[k]; C = Cut(X0, X1, Y0, Y1, **o); gap_line(C) if k == 'H' else None; ax = lambda a: C.kind[a] == 2; mosaic(S, C, raw=.45, rim=5.5, by=6.5, felt=.09) if k == 'F' else mosaic(S, C, raw=.03, felt=.013, flat=.42, wall=(.0165, .010, .002)) if k == 'H' else mosaic(S, C, raw=.03, felt=.035); strands(S, pl) if k == 'F' else None; g = np.random.default_rng(9)
    # the small bags of messenger in every swelling: 40 nanometres across, crowded where ours touches the thorn
    BL = C.lines; tb = cKDTree(BL[0][BL[4] > 0]) if (BL[4] > 0).any() else None; lb = BL[2][BL[4] > 0]; free = lambda q, s: (s > .034) * (C.at(q, C.m) > .024)
    def bags(q, a, s):
        if tb is None: return 0 * s
        d, i = tb.query(q, distance_upper_bound=.55); ok = np.isfinite(d); h = np.zeros(len(q)); h[ok] = lb[i[ok]] == a[ok]; near = np.exp(-(np.linalg.norm(q[:, :2] - PSD - [0, .14], axis=1) / .26) ** 2); return ax(a) * free(q, s) * h * np.where(a == BOUT, (.10 if k != 'H' else .25) + (.9 if k != 'H' else .75) * near, .22)
    V = spots(C, bags, .021, 5, (.035, .12, 900 if k == 'F' else 1500), tries=4) if k != 'H' else np.concatenate([spots(C, bags, .021, 5, (-.003, .011, 700), tries=4), spots(C, bags, .021, 6, (.021, .031, 700), tries=3)])
    if k == 'H': from br_mol import bags as own_, among, lumps, clear, PAL; V = V[cKDTree(V).query(V, k=2)[0][:, 1] > .034]; V = own_(V); among(S, C, V); BG, V = V, V[:0]   # (they come with the crowd, opened by the cut)
    a, _ = C.who(V); say('bags', len(V)); dots(S, V, .0205 if k != 'F' else .023, C.col[a] * .40 + np.array([.42, .41, .42]), 21, 1 if k == 'F' else 2) if k == 'F' else None
    if k == 'G':   # (every other one opened by the cut: a pale ring about its gold)
        b = ball(2); z_ = b.pos[:, 2]; b.pos = b.pos.copy(); b.pos[:, 2] = np.minimum(z_, .30); r_ = np.hypot(b.pos[:, 0], b.pos[:, 1]); b.at['col'] = np.where(((z_ >= .30) & (r_ < .74))[:, None], lin('#f0ab48') * .9, C.col[BOUT] * .40 + np.array([.42, .41, .42])).astype(np.float32); o = u_(np.arange(len(V)), 55) < .55; I3 = lambda n: np.tile(np.eye(3)[None], (n, 1, 1)); E = I3(o.sum()); S.copies(b, V[o] + THORN, E[:, 0], E[:, 1], E[:, 2], np.full(o.sum(), .0205), np.ones((o.sum(), 3)), 21); dots(S, V[~o], .0205, C.col[a[~o]] * .40 + np.array([.36, .35, .37]), 21, 2)
    if k != 'F':
        rods(S, C)
        # what else fills a cell: proteins everywhere, thick as a crowd in the dense band under the touch, and little cones of them where the bags open
        P = spots(C, lambda q, a, s: free(q, s) * (.35 + .4 * (C.kind[a] == 1)), .007, 6, (.03, .125, 9000), tries=1, least=.6) if k == 'G' else spots(C, lambda q, a, s: (s > .0185) * (C.at(q, C.m) > .016) * 1., .0026, 6, (-.001, .052, 90000), tries=2, least=1.); P = P if k == 'G' else clear(P, BG, g); a, _ = C.who(P); pc = C.col[a] * g.uniform(.45, .95, (len(P), 1)) + .05
        for l_, n_ in ((BOUT, 'up'), (HERO, 'low')): j = np.where(a == l_)[0]; pc[j] = np.array([lin(v) for v in PAL[n_]])[g.integers(len(PAL[n_]), size=len(j))] * g.uniform(.55, 1.05, (len(j), 1)) if k == 'H' else pc[j]
        dots(S, P, g.uniform(.003, .0075, len(P)), pc, 23, 0) if k == 'G' else lumps(S, P, pc, g)
        if k == 'G': P = spots(C, lambda q, a, s: (a == HERO) * (s > .017) * S_(.070, .050, s) * (np.abs(q[:, 0] - PSD[0]) < ACT) * (np.abs(q[:, 1] - PSD[1]) < .25), .005, 7, (.0, .10, 60000), tries=3, least=.7); dots(S, P, g.uniform(.004, .0085, len(P)), lin('#8f4a5c') * g.uniform(.5, 1.25, (len(P), 1)), 24, 1); say('band', len(P))
        if k == 'G': P = spots(C, lambda q, a, s: (a == BOUT) * (s > .017) * S_(.055, .02, s + .03 * np.abs(np.sin((q[:, 0] - PSD[0]) * 3.1416 / .085))) * (np.abs(q[:, 0] - PSD[0]) < ACT) * (q[:, 1] < .3), .005, 8, (.0, .09, 60000), tries=2, least=.7); dots(S, P, g.uniform(.004, .007, len(P)), lin('#5d5f86') * g.uniform(.6, 1.2, (len(P), 1)), 24, 1); say('cones', len(P))
    S.done(); S.tint = paint_cut(C, k); say(f'plate {k}: {len(S.I) / 1e6:.1f} M triangles'); return render(S, pl, ss=ss, ao=ao, reach=dict(F=.5, G=.14, H=.05)[k], keys=keys, thin=.05, haze=pool_wide if k == 'F' else pool)
if __name__ == '__main__':
    if 'grow' in sys.argv or not os.path.exists(NPIL): grow()
