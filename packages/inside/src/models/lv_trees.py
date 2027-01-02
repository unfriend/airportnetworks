"""The liver's two trees of vessels, and a knife's plane through them (lv_cut.py, laid_open). Grown in space, each fork by the rule of Murray (1926: the cubes of the two widths make the cube of the one they come from), so that what lies open on the cut is what a cut
meets: round and oval sections, for nearly all go through it, small ones about the large one they spring from, and one vein that runs along it for a while. v: the veins that leave the liver, thin-walled, alone. p: the portal vein's branches, each with an artery and a bile
duct at its side, in one thin pale skin. Where the trunks go through is ours, set by hand for the picture. Millimetres, 0 the gene of our cell; y out of the liver, z down the picture."""
import numpy as np
from scipy.spatial import cKDTree
# the trunks: where each goes through the face (x, z), how wide there, half across, and which way it goes down from there. Alternately a vein and a tract, as in a liver; most of them steep, so that none reads as a tube laid on the face
THROUGH = [('v', 19, -17.5, 4.5, (.56, -.74, -.36)), ('v', -21.5, -14, 2.3, (-.46, -.80, .28)), ('v', 37, 5, 1.7, (.30, -.84, -.44)), ('v', -5, 27.5, 2.1, (-.52, -.72, .44)), ('v', 2.5, -25.5, .95, (.2, -.9, .3)), ('v', -13.4, -3.6, .78, (.50, -.78, .36)), ('v', 8.6, 5.9, .46, (-.5, -.8, -.3)), ('v', -27, 30, 1.2, (.4, -.85, .2)), ('v', 42, -13, 1.1, (.3, -.9, .2)),
  ('p', -18.5, 14.5, 3.0, (-.38, -.84, .36)), ('p', 31.5, -6.5, 2.3, (.42, -.80, .40)), ('p', -3.6, -15.2, 1.35, (-.45, -.82, -.30)), ('p', 20.5, 9.2, 1.6, (.50, -.80, -.22)), ('p', -31, 1.5, 1.3, (.1, -.9, -.4)), ('p', 11.5, 31.5, 1.35, (.3, -.86, .4)), ('p', -7.6, 8.1, .62, (.42, -.82, .36)), ('p', 6.1, -5.6, .36, (.5, -.8, .3)), ('p', 40, 18, 1.0, (-.3, -.9, .2))]
# the one vein that runs along: it comes out of the piece that is gone, its floor lies open as a groove that gets deeper, and it goes in under the flesh in one bow (how far over the face its middle is: the fourth number)
ALONG = [(8.0, 15.4, .80, 1.10), (11.5, 18.4, .90, .74), (15.6, 20.9, 1.02, .46), (20.2, 22.5, 1.16, .16), (25.0, 23.0, 1.30, -.28), (29.6, 22.2, 1.42, -1.20), (33.6, 20.2, 1.52, -3.0), (37.2, 16.8, 1.60, -6.0), (40, 12.5, 1.66, -10.5)]
norm = lambda a: a / np.maximum(np.linalg.norm(a, axis=-1, keepdims=True), 1e-9)
def spline(a):
    from scipy.interpolate import PchipInterpolator, CubicSpline
    a = np.array(a, float); l = np.r_[0, np.cumsum(np.linalg.norm(np.diff(a[:, :3], axis=0), axis=1))]; t = np.arange(0, l[-1], .25); return np.c_[CubicSpline(l, a[:, :3])(t), PchipInterpolator(l, a[:, 3])(t)]
def trunks(r):
    """each from some way over the face to deep under it, in a slight bow, a little narrower upward (it comes from there as a branch of that one)"""
    from lv_cut import slab
    y = lambda x, z: float(slab(np.array([x * 1000.]), np.array([z * 1000.]))[0]) / 1000.; out = [('v', [(x, y(x, z) + o, z, R) for x, z, R, o in ALONG])]
    for kind, x, z, R, d in THROUGH:
        d = norm(np.array(d, float)); b = norm(np.cross(d, norm(r.normal(size=3)))) * r.uniform(.004, .010) / max(R, .8); c = np.array([x, y(x, z), z]); t = np.array([-3.2, -1.5, 0, 2, 5, 9]) * (R + 1.2); out.append((kind, [(*(c + d * s + b * s * s), R * (1 + .012 * s / (R + 1.2) * 3)) for s in t]))
    return out
def steep(P, least=.50):
    """without the pieces that run along the face and lie open in it: a lattice of pale grooves is no liver (the one vein that may, piece 0, stays)"""
    from lv_cut import slab
    h = P[:, 1] - slab(P[:, 0] * 1000, P[:, 2] * 1000) / 1000.; on = (np.abs(h) < P[:, 3] * 1.02) & (P[:, 7] > 0); k = P[:, 7].astype(int); n = np.bincount(k[on], minlength=k.max() + 1); m = np.bincount(k[on], np.abs(P[on, 5]), k.max() + 1) / np.maximum(n, 1); return P[~np.isin(k, np.flatnonzero((n > 0) & (m < least)))]
def fewer(P, seed=4):
    """of the small ones only some: a hole beside a hole all over is cork"""
    k, i = np.unique(P[:, 7], return_inverse=True); R = np.bincount(i, P[:, 3]) / np.bincount(i); u = np.random.default_rng(seed).uniform(size=len(k)); return P[(u < .34 + .66 * np.clip((R - .28) / .5, 0, 1))[i]]
def apart(a, b, room=.25):
    """the two trees without what would lie in the other one on the face: of two pieces that meet there the smaller goes"""
    from lv_cut import slab
    def open_(P): h = P[:, 1] - slab(P[:, 0] * 1000, P[:, 2] * 1000) / 1000.; Q = P[np.abs(h) < P[:, 3]]; k, i = np.unique(Q[:, 7], return_inverse=True); n = np.bincount(i); m = lambda c: np.bincount(i, Q[:, c]) / n; return k, np.stack([m(0), m(2)], 1), m(3)
    (ka, pa, ra), (kb, pb, rb) = open_(a), open_(b); d = np.hypot(pa[:, None, 0] - pb[None, :, 0], pa[:, None, 1] - pb[None, :, 1]) - 1.15 * ra[:, None] - 1.75 * rb[None]; i, j = np.nonzero(d < room); less = ra[i] < rb[j]; keep = lambda P, k: P[~np.isin(P[:, 7], k)]; return keep(a, ka[i[less]]), keep(b, kb[j[~less]])
GROOVE = [0]     # (how many pieces the one vein that runs along has, with its branches: the first ones)
def turned(P, by=-68., to=(25.5, 21.5), sway=1.5):
    """the one vein that runs along, turned in the face and a little bent both ways, after all dice are cast: lying level, its bow open to the top, under two round holes, it was a mouth"""
    from lv_cut import slab
    k = P[:, 7] < GROOVE[0]; y = lambda Q: slab(Q[:, 0] * 1000, Q[:, 2] * 1000) / 1000.; Q = P[k].copy(); o = Q[:, 1] - y(Q); c, n = np.cos(np.radians(by)), np.sin(np.radians(by)); u, v = Q[:, 0] - 21., Q[:, 2] - 20.5; v = v + sway * np.sin(u * .38); T = lambda a, b: (a * c - b * n, a * n + b * c)
    Q[:, 0], Q[:, 2] = (a + b for a, b in zip(T(u, v), to)); Q[:, 4], Q[:, 6] = T(Q[:, 4], Q[:, 6]); Q[:, 1] = y(Q) + o; return np.concatenate([Q, P[~k]])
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
    for j, (kind, a) in enumerate(trunks(r)):
        if j == 1: GROOVE[0] = n[0]
        q = spline(a); put(kind, q); w = norm(np.gradient(q[:, :3], axis=0)); i = int(r.uniform(4, 14))
        while i < len(q) - 4:
            R = q[i, 3]; f = np.clip(.16 + .22 * r.pareto(2.0), .16, .62); d = -w[i]; side = norm(np.cross(d, norm(r.normal(size=3)))); t = (1.15 - .5 * f) * r.uniform(.7, 1.1); go(kind, q[i, :3].copy(), norm(d * np.cos(t) + side * np.sin(t)), R * f, 3); i += int((.9 + .9 * R * r.uniform(.6, 1.5)) / .25)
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
    """a portal branch's artery and its duct, which run at its side and turn slowly about it"""
    R = P[:, 3:4]; d = P[:, 4:7]; u = norm(np.cross(d, np.where(np.abs(d[:, 1:2]) < .9, [[0., 1., 0]], [[1., 0, 0]]))); v = np.cross(d, u); k = P[:, 7].astype(int); r = np.random.default_rng(3); m = k.max() + 1; g = r.uniform(0, 6.28, m)[k]; gap, fa, fb = (r.uniform(a, b, m)[k] for a, b in ((.10, .85), (.15, .27), (.21, .33))); side = np.where(r.uniform(size=m) < .5, -1, 1)[k][:, None]; top = np.clip((R[:, 0] - 1.2) / .6, 0, 1); fa, fb, gap = np.maximum(fa, .235 * top)[:, None], np.maximum(fb, .28 * top)[:, None], (gap * (1 - .5 * top))[:, None]; l = np.zeros(len(P)); new = np.r_[True, np.diff(P[:, 7]) != 0]; st = np.r_[0, np.linalg.norm(np.diff(P[:, :3], axis=0), axis=1)]; st[new] = 0; l = np.cumsum(st); l = l - np.maximum.accumulate(np.where(new, l, 0)); g = (g + .10 * l / np.maximum(R[:, 0], .3))[:, None]
    at = lambda a, k: P[:, :3] + (u * np.cos(g + a) + v * np.sin(g + a)) * k; c = lambda p, r: np.c_[p, r, P[:, 4:]]; A, B = R * fa + .03, R * fb + .035; return c(at(0., R + A * 1.05 + .02), A), c(at(side * ((A + B) / (R + .5 * (A + B)) * 1.12 + gap), R + B * 1.02 + .03), B)     # (close together on one side, as they run; how close, how wide and which first differs from tract to tract, or they look at one like eyes)
def opened(F, x, y, z, deepest=9.):
    """how deep an open vessel goes down under each place of the cut (x, y, z: mm, any shape); nothing where it is not open"""
    d = np.zeros(x.size); q = np.stack([x.ravel(), y.ravel(), z.ravel()], 1); e = F(q); on = np.flatnonzero(e < 0); s = e.reshape(x.shape); w = -e[on]
    for turn in range(40):
        d[on] += np.maximum(w, .012); p = q[on]; p[:, 1] -= d[on]; w = -F(p); k = (w > .008) & (d[on] < deepest); on = on[k]; w = w[k]
        if not len(on): break
    return s, d.reshape(x.shape)
