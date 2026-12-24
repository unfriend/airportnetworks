"""The inside of the living body round the ovary, a room of soft tissue in a soft light (place.py paints it). Metres; the wearer's eye is the origin, y
up, the front -z. The lining is one closed sack; the light comes from above in front, THROUGH it, as a lamp shines through a hand. Ahead the broad
ligament, a thin sheet between the side wall (left) and the womb (right); more thin folds hang before it and at the sides; the side wall with its big
vessels under the lining on the left, loops of bowel on their own thin sheet low on the right and behind. The sheets are really hung (_hang: a cloth held at its
edges, longer than the way between them, let down until it is still), so that the folds are those a sheet makes; vessels are raised a little and
tinted, not drawn."""
import math
import numpy as np
from numba import njit, prange
from scipy.interpolate import CubicSpline, RectBivariateSpline
from scipy.ndimage import gaussian_filter, map_coordinates
from scenes import Scene, noise, ss, vessels

SIZE = 1280   # (a picture of vessels)


def way(az, el): a, e = np.radians(az), np.radians(el); return np.stack([np.sin(a) * np.cos(e), np.sin(e), -np.cos(a) * np.cos(e)], -1)
def line(P, n, closed=False):
    """n places along a smooth line through P, evenly spaced"""
    P = np.asarray(P, float); t = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; c = CubicSpline(t, P); q = c(np.linspace(0, t[-1], 2000)); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))]
    return np.stack([np.interp(np.linspace(0, s[-1], n), s, q[:, k]) for k in range(q.shape[1])], -1)
def grid(nv, nu): i = np.arange(nu * nv).reshape(nv, nu); return np.concatenate([np.stack([i[:-1, :-1], i[1:, :-1], i[1:, 1:]], -1).reshape(-1, 3), np.stack([i[:-1, :-1], i[1:, 1:], i[:-1, 1:]], -1).reshape(-1, 3)])
def normals(V):
    n = np.cross(np.gradient(V, axis=1), np.gradient(V, axis=0)); return n / np.maximum(np.linalg.norm(n, axis=-1, keepdims=True), 1e-12)


# ------------------------------------------------------------ the lining ----
@njit(parallel=True, cache=True)
def _close(D, C):
    """how far (radians) every direction of D is from the line C, and where along it"""
    o = np.empty((len(D), 2))
    for i in prange(len(D)):
        b = -2.; k = 0
        for j in range(len(C)):
            q = D[i, 0] * C[j, 0] + D[i, 1] * C[j, 1] + D[i, 2] * C[j, 2]
            if q > b: b = q; k = j
        o[i, 0] = math.acos(min(b, 1.)); o[i, 1] = k / (len(C) - 1)
    return o
# the big vessels of the side wall: [way (az, el), half width in degrees, how proud, artery 0 or vein 1]
BIG = [([(-172, 34), (-140, 20), (-108, 7), (-80, -5), (-58, -19), (-42, -34)], 4.6, .62, 1), ([(-168, 45), (-138, 31), (-107, 17), (-79, 5), (-55, -8), (-36, -20)], 3.3, .58, 0), ([(-122, 60), (-112, 38), (-103, 12), (-100, -12), (-106, -40)], 1.35, .24, 0),
       ([(-92, 2), (-88, -16), (-74, -34), (-52, -48)], 2.3, .34, 1), ([(176, 24), (150, 32), (122, 42), (96, 56)], 3.0, .42, 1), ([(-60, -8), (-50, 8), (-44, 26)], 1.7, .22, 0)]
# loops of bowel, low on the right and on behind you, under the same lining: soft, broad, a little squeezed here and there; no end of one is to be seen
GUT = [([(36, -46), (62, -36), (88, -29), (114, -34), (140, -28), (168, -36), (196, -31), (222, -42), (244, -52)], 9.0, 1.75), ([(128, -14), (150, -5), (172, -9), (196, -3), (218, -12), (238, -26)], 7.6, 1.45)]
def lining(D):
    """how far the lining is that way; how much of an artery, of a vein and of bowel is under it; how near one of the bowel's own small vessels is"""
    D = np.asarray(D, float); s = D.shape[:-1]; d = D.reshape(-1, 3); y = d[:, 1]; r = 1 / np.sqrt((d[:, 0] / 9.4) ** 2 + (y / np.where(y > 0, 7.2, 5.4)) ** 2 + (d[:, 2] / 10.4) ** 2)
    q = d + .30 * np.stack([noise(d, 1.2, k, 2) for k in (1, 2, 3)], -1); r = r * (1 + .10 * noise(q, 1.0, 4, 2)); f = noise(q * [1, .75, 1], 2.3, 9, 2); A, B, G, H, up = np.zeros((5, len(d)))
    near = lambda c: _close(d, (lambda p: p / np.linalg.norm(p, axis=1, keepdims=True))(line(way(*np.array(c, float).T), 500))); body = lambda x: .75 * np.sqrt(np.maximum(1 - (x / 1.25) ** 2, 0)) + .25 * np.exp(-x * x * .8)
    for k, (c, w, h) in enumerate(GUT):
        o = near(c); t = o[:, 1] * len(c) * 1.6; x = o[:, 0] / np.radians(w) / (1 + .13 * noise(t[:, None], 1.3, 41 + k, 2) + .03 * np.sin(t * 9 + 2 * noise(d, 4, 44 + k, 1))); end = ss(0, .12, o[:, 1]) * ss(0, .12, 1 - o[:, 1]); g = h * np.exp(-1.15 * x * x - .30 * x ** 4) * end; H = np.where(g > up, np.exp(-(((t * 3.1 + .35 * noise(d, 5, 47 + k, 2)) % 1 - .5) / .045) ** 2) * ss(1.1, .3, x) * (.6 + .4 * noise(d, 3, 50 + k, 1)), H); up = np.maximum(up, g); G = np.maximum(G, ss(1.3, .9, x) * end)
    r = r - up - (1 - G) * (.55 * ss(.05, .62, f) * (1 - .5 * ss(.3, .9, y)) + .10 * noise(q, 4.6, 10, 2)) - .06 * noise(q, 3.1, 10, 2)
    for c, w, h, k in BIG:
        o = near(c); x = o[:, 0] / np.radians(w) * (1 + .12 * noise(d, 5, 21, 1)); end = ss(0, .10, o[:, 1]) * ss(0, .10, 1 - o[:, 1]); r = r - h * body(x) * end; t = np.exp(-x ** 4 * .5) * end * (.75 + .25 * noise(d, 3, 22, 2))
        if k: B = np.maximum(B, t)
        else: A = np.maximum(A, t)
    return tuple(x.reshape(s) for x in (r, A, B, G, H))
def on(az, el, k=1.): d = way(np.asarray(az, float), np.asarray(el, float)); return d * (lining(d)[0] * k)[..., None]


# ------------------------------------------------------------ the sheets ----
@njit(cache=True, fastmath=True)
def _hang(P, W, Lu, Lv, turns, g, air, seed):
    """a sheet of threads (held where W is 0): pulled down by g, pushed by the wind `air`, every thread its own length, no fold sharper than a thumb"""
    nv, nu = P.shape[:2]; Q = P.copy()
    def pull(i, j, a, b, l, k, least):
        wa, wb = W[i, j], W[a, b]; w = wa + wb
        if w == 0: return
        dx, dy, dz = P[a, b, 0] - P[i, j, 0], P[a, b, 1] - P[i, j, 1], P[a, b, 2] - P[i, j, 2]; d = math.sqrt(dx * dx + dy * dy + dz * dz) + 1e-9
        if least and d > l: return
        s = k * (d - l) / d / w; P[i, j, 0] += wa * s * dx; P[i, j, 1] += wa * s * dy; P[i, j, 2] += wa * s * dz; P[a, b, 0] -= wb * s * dx; P[a, b, 1] -= wb * s * dy; P[a, b, 2] -= wb * s * dz
    for t in range(turns):
        damp = .985 if t < turns * .6 else .93
        for i in range(nv):
            for j in range(nu):
                if W[i, j] == 0: continue
                for k in range(3): v = (P[i, j, k] - Q[i, j, k]) * damp; Q[i, j, k] = P[i, j, k]; P[i, j, k] += v + g[k] + air[i, j, k]
        for _ in range(3):
            for i in range(nv):
                for j in range(nu):
                    if j + 1 < nu: pull(i, j, i, j + 1, Lu[i, j], .9, False)
                    if i + 1 < nv: pull(i, j, i + 1, j, Lv[i, j], .9, False)
                    if i + 1 < nv and j + 1 < nu: l = math.sqrt(Lu[i, j] ** 2 + Lv[i, j] ** 2); pull(i, j, i + 1, j + 1, l, .15, False); pull(i + 1, j, i, j + 1, l, .15, False)
                    for m, e in ((2, .985), (5, .95), (11, .84), (17, .70)):   # (it bends, it does not crease)
                        if j + m < nu: pull(i, j, i, j + m, Lu[i, j] * m * e, .35, True)
                        if i + m < nv: pull(i, j, i + m, j, Lv[i, j] * m * e, .35, True)
    return P


def sheet(S, m, top, low, seed, full=1.12, drop=1.05, hold=(1, 1, 1, 0), folds=4, amp=.40, lean=.5, g=.0009, wind=0., nu=170, nv=100, fine=(1000, 560), tex=0, gather=.35, bump=.016, rim=.065, tone=1., turns=1500):
    """a sheet between two lines of places (top, low); full: how much longer it is than its way along, drop: down; hold: held at the top, left, right, low edge"""
    T, B = line(top, nu), line(low, nu); v = np.linspace(0, 1, nv)[:, None, None]; P = T[None] * (1 - v) + B[None] * v; N = normals(P); u = np.linspace(0, 1, nu); wide = np.linalg.norm(np.diff(P, axis=1), axis=-1).sum(1).mean(); tall = np.linalg.norm(np.diff(P, axis=0), axis=-1).sum(0).mean()
    Lu = np.linalg.norm(np.diff(P, axis=1), axis=-1); Lv = np.linalg.norm(np.diff(P, axis=0), axis=-1); Lu = np.concatenate([Lu, Lu[:, -1:]], 1) * full; Lv = np.concatenate([Lv, Lv[-1:]], 0) * drop
    if not gather: Lu *= (1 + (full - 1) * ss(0, .7, v[..., 0])) / full   # (stretched along the line it is held at, fuller below)
    q = np.stack(np.broadcast_arrays((u[None] + lean * v[..., 0] * tall / wide) * folds, v[..., 0] * folds * tall / wide * .40, 0. * v[..., 0]), -1); w = np.sin(2 * np.pi * (q[..., 0] + .60 * noise(q, .55, seed, 2))) * (.55 + .75 * noise(q, .45, seed + 3, 1)) * .55 + .30 * noise(q, 1.7, seed + 1, 2); edge = np.ones((nv, nu)); e = lambda x: ss(0, .16, x)
    if hold[0]: edge *= gather + (1 - gather) * ss(0, .16 if gather else .5, v[..., 0])   # (held in folds, as a sheet grows from a wall)
    if hold[3]: edge *= .55 + .45 * e(1 - v[..., 0])
    if hold[1]: edge *= e(u)[None]
    if hold[2]: edge *= e(1 - u)[None]
    P = P + N * (amp * 1.6 * w * edge)[..., None]; W = np.ones((nv, nu))
    if hold[0]: W[0] = 0
    if hold[3]: W[-1] = 0
    if hold[1]: W[:, 0] = 0
    if hold[2]: W[:, -1] = 0
    air = N * (wind * noise(q, .5, seed + 2, 1))[..., None]; P = _hang(P.astype(float), W, Lu, Lv, turns, np.array([0., -g, 0.]), air, seed)
    a, b = np.linspace(0, 1, fine[0]), np.linspace(0, 1, fine[1]); V = np.stack([RectBivariateSpline(v[:, 0, 0], u, gaussian_filter(P[..., k], .8, mode='nearest'), s=0)(b, a) for k in range(3)], -1)
    k = max(wide * full, tall * drop); uu, vv = a * wide * full / k, b * tall * drop / k; UV = np.stack(np.broadcast_arrays(uu[None], vv[:, None]), -1); h = S.tex_at(tex, UV); V = V + normals(V) * (bump * k / 8 * h + .010 * noise(V, 2.6, seed + 5, 2))[..., None]
    c = np.stack([1 + .10 * noise(V, .55, seed + 6, 2)] * 3, -1) * tone; blush = noise(V, .8, seed + 7, 2)[..., None]; c = c * (1 + blush * np.array([.02, .16, .12])) * (1 + .5 * ss(.94, 1, vv / vv[-1])[:, None, None] * np.array([.1, .35, .3]))
    f = np.stack(np.broadcast_arrays((uu[None] + lean * vv[:, None]) * k, vv[:, None] * k * .22, 0. * vv[:, None]), -1); z = 1.1 * noise(V, .42, seed + 8, 2) + .9 * noise(f, 1.5, seed + 9, 3) + .5 * noise(V, 3.2, seed + 10, 2) + .9 * ss(.12, 0, vv / vv[-1])[:, None] - .35 * ss(.8, 1, vv / vv[-1])[:, None]   # (thin patches and thick, strands along the folds)
    S.add(V.reshape(-1, 3), grid(fine[1], fine[0]), m, c.reshape(-1, 3), UV.reshape(-1, 2), thick=(1.5 * z).ravel())
    if not hold[3] and rim: cord(S, m, V[-1], rim * (1 + .35 * noise(np.linspace(0, 1, fine[0])[:, None] * 9, 1, seed, 2)), tone * np.array([1.25, 1.55, 1.5]))
    if not hold[0] and rim: cord(S, m, V[0], rim * (1 + .35 * noise(np.linspace(0, 1, fine[0])[:, None] * 9, 1, seed, 2)), tone * np.array([1.25, 1.55, 1.5]))
    return V


def frames(C):
    t = np.gradient(C, axis=0); t /= np.linalg.norm(t, axis=1, keepdims=True) + 1e-12; n = np.empty_like(C); x = np.cross(t[0], [0, 1, .01]); n[0] = x / np.linalg.norm(x)
    for i in range(1, len(C)): x = n[i - 1] - t[i] * (n[i - 1] @ t[i]); n[i] = x / np.linalg.norm(x)
    return t, n, np.cross(t, n)
def cord(S, m, C, r, tone=1., sides=20, uv=None):
    """a round cord along C, its ends round too"""
    C = np.asarray(C, float); r = np.broadcast_to(r, len(C)).astype(float); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))]; r = r * np.sqrt(np.clip(1 - (1 - np.clip(np.minimum(s, s[-1] - s) / np.maximum(r, 1e-6), 0, 1)) ** 2, .01, 1)); _, n, b = frames(C); a = np.linspace(0, 2 * np.pi, sides + 1)
    V = C[:, None] + r[:, None, None] * (np.cos(a)[None, :, None] * n[:, None] + np.sin(a)[None, :, None] * b[:, None]); S.add(V.reshape(-1, 3), grid(len(C), sides + 1), m, np.broadcast_to(np.asarray(tone, float) * np.ones(3), (V.shape[0] * V.shape[1], 3)))


def bowel(S, m, path, r, seed, n=1400, sides=300):
    """a loop that stands out from the lining: soft, wet, a little squeezed here and there, fine vessels coming round it"""
    C = line(path, n); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))]; _, x, y = frames(C); u, w = np.meshgrid(s, np.linspace(0, 2 * np.pi, sides + 1), indexing='ij'); q = np.stack([u, np.cos(w), np.sin(w)], -1); t = u * 1.55 + .5 * noise(q, .9, seed + 4, 2)
    R = r * (1 + .15 * noise(s[:, None], .55, seed, 2))[:, None] * (1 + .045 * np.sin(u * 5.0 / r + 1.6 * noise(q, .8, seed + 1, 2)) * ss(-.4, .5, noise(q, .5, seed + 2, 1)) + .05 * noise(q, .9, seed + 3, 2)); V = C[:, None] + R[..., None] * (np.cos(w)[..., None] * x[:, None] + np.sin(w)[..., None] * y[:, None])
    h = np.exp(-((t % 1 - .5) / .045) ** 2) * ss(-.5, .5, noise(q, 1.3, seed + 5, 2)) + .6 * np.exp(-(((t * 2.3 + .7 * noise(q, 2.2, seed + 6, 2)) % 1 - .5) / .07) ** 2) * ss(.0, .6, noise(q, 1.6, seed + 7, 2)); c = 1 + .12 * noise(V, .7, seed + 8, 3)[..., None] * np.array([.3, 1, .9]) - .75 * h[..., None] * np.array([.16, .42, .36]); S.add(V.reshape(-1, 3), grid(n, sides + 1), m, c.reshape(-1, 3))


def dome(S, m, at, R, turn, seed, tex, n=900):
    """the womb: smooth, round, heavy, a net of fine vessels under its wet skin"""
    a, e = np.meshgrid(np.linspace(0, 2 * np.pi, n), np.linspace(-np.pi / 2, np.pi / 2, n // 2)); d = np.stack([np.cos(e) * np.cos(a), np.sin(e), np.cos(e) * np.sin(a)], -1); r = 1 + .055 * noise(d, 1.1, seed, 2) + .008 * noise(d, 5, seed + 1, 2); V = d * r[..., None] * np.array(R)
    c, s = math.cos(turn), math.sin(turn); V = np.stack([V[..., 0] * c - V[..., 1] * s, V[..., 0] * s + V[..., 1] * c, V[..., 2]], -1) + np.array(at); f = -np.array(at, float); f /= np.linalg.norm(f); x = np.cross([0, 1, 0], f); x /= np.linalg.norm(x); y = np.cross(f, x); N = normals(V); N = N * np.sign((N * (V - np.array(at))).sum(-1, keepdims=True)); z = np.arccos(np.clip(N @ f, -1, 1)) / np.pi; h = np.hypot(N @ x, N @ y) + 1e-9
    UV = np.stack([.5 + .86 * z * (N @ x) / h, .5 + .86 * z * (N @ y) / h], -1); V = V + N * (.022 * S.tex_at(tex, UV))[..., None]; c = 1 + noise(V, .6, seed + 5, 3)[..., None] * np.array([.05, .18, .15]); S.add(V.reshape(-1, 3), grid(n // 2, n), m, c.reshape(-1, 3), UV.reshape(-1, 2))


# --------------------------------------------------------------- the scene ----
def scene():
    S = Scene(); tex = []
    def soft(k, *a, **b):   # a tree of vessels, partly under the skin: here near it, there deeper, its edges soft
        v = vessels(*a, n=SIZE, **b); y, x = np.mgrid[0:SIZE, 0:SIZE] / SIZE; q = np.stack([x, y], -1)   # (they wander)
        v = map_coordinates(v, [(y + .011 * noise(q, 9, k + 50, 2)) * SIZE, (x + .011 * noise(q, 9, k + 60, 2)) * SIZE], order=1, mode='nearest'); d = ss(-.55, .45, noise(np.stack([x, y], -1), 5, k, 2)); v = gaussian_filter(v, 1.1) * d + gaussian_filter(v, 3.5) * 1.3 * (1 - d) * .7; tex.append(np.minimum(v + .5 * gaussian_filter(v, 9), 1)); return len(tex) - 1
    S.tex_at = lambda k, UV: map_coordinates(gaussian_filter(tex[k], 1.6), [np.clip(UV[..., 1], 0, 1) * (SIZE - 1), np.clip(UV[..., 0], 0, 1) * (SIZE - 1)], order=1)
    g = np.random.default_rng(3); fan = lambda k, n, lo=.05, hi=.95, y=.002: [(lo + (hi - lo) * (i + .5 + .5 * (g.random() - .5)) / n, y) for i in range(n)]
    fine = dict(count=1000, wide=.0030, thin=.00052, step=.005)
    a = soft(1, 41, [(.02, .06), (.98, .05), (.55, .003)], lambda x, y: y < .52, **fine); b = soft(2, 42, fan(2, 4), lambda x, y: y < .60, **fine); c = soft(3, 43, fan(3, 5), lambda x, y: y < .60, **fine)
    w = soft(4, 44, [(.5 + .47 * math.cos(t), .5 + .47 * math.sin(t)) for t in (.3, 1.7, 2.6, 3.9, 5.2)], lambda x, y: (x - .5) ** 2 + (y - .5) ** 2 < .225, count=700, wide=.0034, thin=.0007, step=.006)
    skin, thru, dark = (.56, .285, .285), (.27, .12, .100), (.30, 1.0, .85)
    S.mat('sheet', kind=3, col=(.57, .31, .285), tau=(.33, .135, .110), rough=.12, dark=dark); mats = {}
    def veil(name, k, tone=1.): S.mat(name, kind=3, col=(.55 * tone, .30 * tone, .275 * tone), tau=(.38, .20, .165), rough=.12, tex=k, dark=dark); return name
    veil('va', a); veil('vd', b, 1.05); veil('vb', b); veil('vc', c); S.mat('womb', kind=2, col=(.62, .285, .270), rough=.10, tex=w, dark=(.22, .60, .50)); S.mat('wall', kind=3, col=skin, tau=thru, rough=.14, tex=w, dark=(.26, .85, .65))
    # the lining, in two halves that meet beside you
    for sd in (-1, 1):
        n, k = 900, 560; t, p = np.meshgrid(np.linspace(0, 2 * np.pi, n), np.linspace(0, np.pi / 2, k)); d = np.stack([np.sin(p) * np.cos(t), np.sin(p) * np.sin(t), sd * np.cos(p)], -1); r, A, B, G, H = lining(d); q = p / np.pi
        c0 = np.ones((k, n, 3)) * (1 + noise(d, 2.2, 30, 3)[..., None] * np.array([.08, .20, .17])); c0 *= 1 + A[..., None] * np.array([.10, -.22, -.24]) + B[..., None] * np.array([-.30, -.40, -.26]); c0 *= 1 - .42 * (ss(-.25, -.8, d[..., 1]) * (1 - G))[..., None]; c0 *= 1 + G[..., None] * np.array([.16, .20, .14]) - H[..., None] * np.array([.10, .32, .28]); UV = np.stack([.5 + .92 * q * np.cos(t), .5 + .92 * q * np.sin(t)], -1); r = r - .020 * S.tex_at(w, UV) * (1 - np.maximum(np.maximum(A, B), G)) - .012 * noise(d, 22, 31, 2)
        S.add((d * r[..., None]).reshape(-1, 3), grid(k, n), 'wall', c0.reshape(-1, 3), UV.reshape(-1, 2), thick=(1.3 * noise(d, 2.0, 33, 2) + 1.0 * noise(d * [1, .4, 1], 7, 34, 3) + 2.5 * (A + B)).ravel())
    # the womb, further off on the right; the cord that leaves its shoulder and runs along the top of the sheet; the sheet itself, from there to the side wall
    dome(S, 'womb', (5.7, -.5, -7.0), (3.1, 2.6, 2.7), .34, 61, w)
    top = np.array([on(-58, 12, 1.02), (-6.0, 1.5, -6.3), (-3.9, .72, -7.3), (-1.4, .50, -7.8), (1.0, .85, -7.7), (3.4, 1.25, -7.4)]); low = np.array([on(-64, -24, 1.02), on(-48, -31, 1.02), on(-28, -34, 1.02), on(-6, -35, 1.02), on(14, -34, 1.02), on(30, -30, 1.02)])
    V = sheet(S, 'va', top, low, 7, full=1.16, drop=1.08, hold=(1, 1, 1, 1), folds=4.5, amp=.62, lean=2.2, gather=0, tex=a, rim=0); C = line(top, 500) + [0, .06, 0]; cord(S, 'sheet', C, .13 + .10 * ss(.95, .1, np.linspace(0, 1, 500)) + .03 * noise(np.linspace(0, 14, 500)[:, None], 1, 8, 2), (1.05, 1.0, 1.02), 40)
    # thin folds before the light: one grows from the lining along a long line up on the left and over you, its free edge one taut arch; one further off on the right, over the womb; a smaller one well round on the right
    sheet(S, 'vb', [on(-106, -2, 1.02), on(-98, 28, 1.02), on(-74, 52, 1.02), on(-34, 64, 1.02), on(8, 68, 1.02), on(48, 58, 1.02)], [on(-100, -12, 1.02), (-6.9, 1.3, -2.2), (-5.3, 2.9, -4.0), (-2.6, 4.1, -5.3), (1.2, 5.2, -5.3), on(44, 50, 1.02)], 17, full=1.16, folds=6, amp=.50, lean=-.8, tex=b)
    sheet(S, 'vd', [on(12, 52, 1.02), on(32, 55, 1.02), on(56, 48, 1.02), on(76, 30, 1.02)], [on(8, 44, 1.02), (2.6, 4.0, -8.0), (4.8, 2.9, -7.2), (7.3, 2.0, -5.0), on(78, 16, 1.02)], 23, full=1.16, folds=4.5, amp=.45, lean=.5, tex=c)
    sheet(S, 'vc', [on(80, 42, 1.02), on(94, 42, 1.02), on(112, 32, 1.02), on(126, 12, 1.02)], [on(76, 30, 1.02), (6.6, 2.2, -.4), (6.6, 1.1, 2.0), on(124, 0, 1.02)], 29, full=1.16, folds=3.5, amp=.45, lean=.8, tex=c)
    # behind you: one more, from the vault down
    sheet(S, 'va', [on(120, 12, 1.02), on(134, 38, 1.02), on(166, 50, 1.02), on(204, 46, 1.02), on(236, 24, 1.02), on(246, 2, 1.02)], [on(122, 6, 1.02), (4.9, 2.7, 4.4), (2.4, 2.9, 6.0), (-1.0, 1.9, 6.6), (-4.2, .1, 6.0), on(240, -16, 1.02)], 37, full=1.06, folds=2.6, amp=.60, lean=2.0, tex=a)
    # one loop of bowel far off on the right: it comes from behind the womb, sweeps round and goes down behind the lining's own fold; no end of it is to be seen
    S.mat('gut', kind=2, col=(.66, .37, .335), rough=.12); bowel(S, 'gut', [(6.8, -2.0, -8.2), (8.0, -1.9, -5.6), (8.0, -1.5, -3.2), (7.6, -.95, -.7), (7.3, -1.0, 1.9), (6.6, -2.0, 4.3), (5.2, -4.2, 6.3)], 1.12, 71, 1800)
    s = S.done(); s['tex'] = np.array(tex)
    # the light: a broad one outside the lining, above in front, that shines through it; a soft one under it, for what stands in the room; a faint one over your shoulder, for the wet
    def panel(az, el, r, w, h, col, power, share, both=False, to=(0, 0, 0)):
        c = way(az, el) * r; f = np.array(to) - c; f = f / np.linalg.norm(f); x = np.cross([0, 1, 0], f); x /= np.linalg.norm(x); y = np.cross(f, x); return dict(at=tuple(c - x * w / 2 - y * h / 2), a=tuple(x * w), b=tuple(y * h), cells=np.array(col) * power, both=both, share=share)
    s['lights'] = [panel(8, 25, 12.8, 8.0, 5.0, (1, .86, .76), 120, .03), panel(-34, 42, 8.1, 4.4, 2.3, (1, .86, .77), 14.0, 1, True), panel(24, 38, 5.2, 2.0, 1.4, (1, .82, .74), 5.0, 1), panel(75, 62, 2.6, 1.8, 1.2, (1, .84, .75), 11.0, 1, to=(.2, -1.0, -7.6)), panel(150, 48, 5.2, .8, .6, (1, .84, .80), 60.0, 2), panel(-130, 44, 5.4, .7, .5, (1, .84, .80), 48.0, 2)]; s['most'] = 2.5
    s['haze'], s['hcol'], s['amb'], s['bounces'] = .004, (1.0, .62, .60), (.0, .0, .0), 3
    s['expose'] = np.array([1., .92, 1.06])
    return s


def air(L, D, d):
    """what lies between here and the far parts: a rose haze, brightest towards the light; and the eye's own softness, more for what is far"""
    l = way(-8, 40); c = d @ l; T = np.exp(-np.maximum(D - 4.5, 0) * .075); H = np.array([.17, .050, .052]) * (.10 + .9 * np.exp((c - 1) * 2.2))[..., None]; L = L * T[..., None] + H * (1 - T)[..., None]
    k = k0 = L.shape[1] / 2560; out = L; near = np.clip((D - 5.0) / 6.0, 0, 1)
    for s in (1.6, 3.2, 5.0):
        w = ss(s / 5.0 - .45, s / 5.0, near)[..., None]; out = out * (1 - w) + w * np.stack([gaussian_filter(L[..., i], s * k, mode=('nearest', 'wrap')) for i in range(3)], -1)
    l = out @ np.array([.42, .42, .16]); k = .78 * (np.maximum(l, 1e-5) / .055) ** .38; w = ss(.02, .22, l)[..., None]   # (deep where it is dark, a breath of cream where it is light)
    c = out * k[..., None] * (np.array([1.02, .84, .96]) * (1 - w) + np.array([1., 1.10, .98]) * w)
    l = gaussian_filter(c @ np.array([.42, .42, .16]), 45 * k0, mode=('nearest', 'wrap')); c = c * np.minimum(1, np.maximum(l / .11, 1) ** -.5)[..., None]   # (a broad light part is held down as a whole, what is drawn in it stays)
    l = c @ np.array([.42, .42, .16]); m = np.where(l < .15, l, .15 + .20 * (1 - np.exp(-(l - .15) / .20))); c = c * (m / np.maximum(l, 1e-6))[..., None]; c = m[..., None] + (c - m[..., None]) * 1.05   # (no light so bright that it has no color)
    w = ss(.14, .32, m)[..., None]; return np.maximum(c, 0) * (np.array([.90, .92, 1.04]) * (1 - w) + np.array([1.08, .94, .93]) * w)
