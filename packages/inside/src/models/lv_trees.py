"""The liver's two trees of vessels, and a knife's plane through them (lv_cut.py, face). Grown in space, each fork by the rule of Murray (1926: the cubes of the two widths make the cube of the one they come from), so that what lies open on the cut is what a cut
meets: long grooves where a vessel runs along it, ovals where it goes through, small ones about the large one they spring from. v: the veins that leave the liver, thin-walled, alone. p: the portal vein's branches, each in a pale sleeve with an artery and a bile
duct at its side. Where the trunks run is ours, set by hand for the picture. Millimetres, 0 the gene of our cell; y out of the liver, z down the picture."""
import numpy as np
from scipy.spatial import cKDTree
# trunks: points on the way and how wide, half across
TRUNKS = [('v', [(72, -24, -40, 5.0), (52, -16.5, -31, 4.8), (34, -9.0, -23, 4.5), (18, -1.0, -16.5, 4.1), (4, 6.0, -11.5, 3.5), (-10, 12, -5, 2.8), (-24, 17, 4, 2.0)]), ('v', [(60, -14, 50, 3.4), (44, -6, 37, 2.9), (35, 0, 28.5, 2.5), (29, 7, 21, 2.1)]), ('v', [(-50, -12, -34, 2.6), (-36, -5, -24, 2.2), (-25, .6, -17.5, 1.9), (-16, 7, -13, 1.5)]),
  ('p', [(-62, -14, 46, 3.9), (-44, -8, 35, 3.6), (-28, -2.6, 25.5, 3.2), (-16, 2.2, 19.5, 2.8), (-4, 9, 16, 2.2)]), ('p', [(70, -5, -2, 3.0), (50, -3.0, 2, 2.7), (36, -1.3, 4.5, 2.3), (24, -.4, 10.5, 1.9), (15, .2, 19.5, 1.5), (9, .7, 29.5, 1.15), (6, 2, 40, .8)])]
norm = lambda a: a / np.maximum(np.linalg.norm(a, axis=-1, keepdims=True), 1e-9)
def spline(a):
    from scipy.interpolate import PchipInterpolator, CubicSpline
    a = np.array(a, float); l = np.r_[0, np.cumsum(np.linalg.norm(np.diff(a[:, :3], axis=0), axis=1))]; t = np.arange(0, l[-1], .25); return np.c_[CubicSpline(l, a[:, :3])(t), PchipInterpolator(l, a[:, 3])(t)]
def grown(seed=11, least=.10):
    """every vessel's points: {kind: (n x 8) place, half width, way, which piece}"""
    r = np.random.default_rng(seed); out = {'v': [], 'p': []}; n = [0]
    def put(kind, q): w = norm(np.gradient(q[:, :3], axis=0)) if len(q) > 1 else np.array([[1., 0, 0]]); out[kind].append(np.c_[q, w, np.full(len(q), n[0])]); n[0] += 1
    def go(kind, p, d, R, deep):
        """one stretch from fork to fork: it wanders a little, and ends in two"""
        if R < least or np.abs(p[[0, 2]]).max() > 72 or not -26 < p[1] < 22 or deep > 15: return
        L = R * r.uniform(5, 11) + 1.1; s = max(.06, min(.25, R * .4)); m = max(3, int(L / s)); Q = np.zeros((m, 4)); k = norm(r.normal(size=3)) * r.uniform(.3, 1.) / max(L, 2)
        for i in range(m): Q[i, :3] = p; Q[i, 3] = R * (1 - .10 * i / m); p = p + d * s; d = norm(d + k * s + r.normal(size=3) * .05 * np.sqrt(s))
        put(kind, Q); R = Q[-1, 3]; a = r.uniform(.30, .92); R1 = R / (1 + a ** 3) ** (1 / 3); R2 = R1 * a; side = norm(np.cross(d, norm(r.normal(size=3)))); t1, t2 = .62 * a * a * r.uniform(.7, 1.1), (1.25 - .55 * a) * r.uniform(.8, 1.15); go(kind, p, norm(d * np.cos(t1) + side * np.sin(t1)), R1, deep + 1); go(kind, p, norm(d * np.cos(t2) - side * np.sin(t2)), R2, deep + 1)
    for kind, a in TRUNKS:
        q = spline(a); wob = np.stack([np.interp(np.arange(len(q)) / 20, np.arange(len(q) // 20 + 2), r.normal(size=len(q) // 20 + 2)) for _ in range(4)], 1); q[:, :3] += wob[:, :3] * .30 * np.sin(np.pi * np.linspace(0, 1, len(q)))[:, None]; q[:, 3] *= 1 + .05 * wob[:, 3]; put(kind, q); w = norm(np.gradient(q[:, :3], axis=0)); i = int(r.uniform(6, 24))
        while i < len(q) - 4:
            R = q[i, 3]; f = np.clip(.16 + .22 * r.pareto(2.0), .16, .62); d = w[i]; side = norm(np.cross(d, norm(r.normal(size=3)))); t = (1.30 - .5 * f) * r.uniform(.8, 1.1); go(kind, q[i, :3].copy(), norm(d * np.cos(t) + side * np.sin(t)), R * f, 3); i += int((1.1 + 1.1 * R * r.uniform(.6, 1.5)) / .25)
        go(kind, q[-1, :3].copy(), w[-1], q[-1, 3] * .95, 2)
    return {k: np.concatenate(v) for k, v in out.items()}
class Field:
    """how far outside the nearest of many round pieces a place is, mm; pieces of a like width by themselves, and where two meet the corner between them is rounded"""
    def __init__(s, P, round_=.16):
        k = np.floor(np.log2(np.maximum(P[:, 3], .02)) * 1.5); s.L = [(cKDTree(P[k == i, :3]), P[k == i, 3], P[k == i, 3].mean() * round_, P[k == i, 3].max()) for i in np.unique(k)]
    def __call__(s, q, far=1.2):
        d = np.full(len(q), far)
        for t, R, w, top in s.L:
            l, i = t.query(q, workers=3, distance_upper_bound=top + far); ok = np.isfinite(l); e = np.full(len(q), far); e[ok] = l[ok] - R[i[ok]]; h = np.clip(.5 + .5 * (d - e) / w, 0, 1); d = d * (1 - h) + e * h - w * h * (1 - h)
        return d
def kept(P, near=5.4, face=None):
    """without the pieces that would come up in the middle, where the finer plates have blocks of their own"""
    h = np.hypot(P[:, 0], P[:, 2]); bad = (h < near + P[:, 3]) & (np.abs(P[:, 1]) < P[:, 3] * 1.6 + .25); return P[~np.isin(P[:, 7], np.unique(P[bad, 7]))]
def tracts(P):
    """a portal branch's sleeve, its artery and its duct, which run at its side and turn slowly about it"""
    R = P[:, 3:4]; d = P[:, 4:7]; u = norm(np.cross(d, np.where(np.abs(d[:, 1:2]) < .9, [[0., 1., 0]], [[1., 0, 0]]))); v = np.cross(d, u); g = np.random.default_rng(3).uniform(0, 6.28, int(P[:, 7].max()) + 1)[P[:, 7].astype(int)]; l = np.zeros(len(P)); new = np.r_[True, np.diff(P[:, 7]) != 0]; st = np.r_[0, np.linalg.norm(np.diff(P[:, :3], axis=0), axis=1)]; st[new] = 0; l = np.cumsum(st); l = l - np.maximum.accumulate(np.where(new, l, 0)); g = (g + .10 * l / np.maximum(R[:, 0], .3))[:, None]
    at = lambda a, k: P[:, :3] + (u * np.cos(g + a) + v * np.sin(g + a)) * R * k; c = lambda p, r: np.c_[p, r, P[:, 4:]]; A, B = R * .27 + .03, R * .30 + .03; return c(at(.0, 1.0) + (at(0, 1) - P[:, :3]) * (A / R + .10), A), c(at(1.05, 1.0) + (at(1.05, 1) - P[:, :3]) * (B / R + .12), B), c(at(.5, .32), R * 1.26 + .16)
def opened(F, x, y, z, deepest=9.):
    """how deep an open vessel goes down under each place of the cut (x, y, z: mm, any shape); nothing where it is not open"""
    d = np.zeros(x.size); q = np.stack([x.ravel(), y.ravel(), z.ravel()], 1); e = F(q); on = np.flatnonzero(e < 0); s = e.reshape(x.shape); w = -e[on]
    for turn in range(40):
        d[on] += np.maximum(w, .012); p = q[on]; p[:, 1] -= d[on]; w = -F(p); k = (w > .008) & (d[on] < deepest); on = on[k]; w = w[k]
        if not len(on): break
    return s, d.reshape(x.shape)
