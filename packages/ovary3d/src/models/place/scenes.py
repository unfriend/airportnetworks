"""What stands round the wearer in each scene (place.py paints it): the folds of thin veined skin inside the body, the reading room, the
laboratory at night. Metres; the wearer's eye is the origin, y up, the front -z; a floor lies 1.35 below. Every shape is made here."""
import math
import numpy as np
from numba import njit

FLOOR = -1.35


class Scene:
    def __init__(self): self.v, self.f, self.c, self.uv, self.m, self.mats, self.names, self.n = [], [], [], [], [], [], {}, 0; self.smooth = []
    def mat(self, name, **k):
        self.names[name] = len(self.mats); self.mats.append(k); return name
    def add(self, V, F, m, col=None, uv=None, nrm=None):
        V, F = np.asarray(V, np.float64), np.asarray(F, np.int64); n = len(V)
        if nrm is None:
            nrm = np.zeros_like(V); P = V[F]; c = np.cross(P[:, 1] - P[:, 0], P[:, 2] - P[:, 0])
            for k in range(3): np.add.at(nrm, F[:, k], c)
            nrm /= np.maximum(np.linalg.norm(nrm, axis=1, keepdims=True), 1e-12)
        self.v.append(V); self.f.append(F + self.n); self.smooth.append(nrm); self.c.append(np.ones((n, 3)) if col is None else np.broadcast_to(np.asarray(col, np.float64), (n, 3))); self.uv.append(np.zeros((n, 2)) if uv is None else uv)
        self.m.append(np.full(len(F), self.names[m])); self.n += n
    def box(self, lo, hi, m, col=None, turn=0, at=None):
        x0, y0, z0 = lo; x1, y1, z1 = hi; q = []
        for a, b, c, d in (((x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)), ((x1, y0, z0), (x0, y0, z0), (x0, y1, z0), (x1, y1, z0)), ((x1, y0, z1), (x1, y0, z0), (x1, y1, z0), (x1, y1, z1)), ((x0, y0, z0), (x0, y0, z1), (x0, y1, z1), (x0, y1, z0)), ((x0, y1, z1), (x1, y1, z1), (x1, y1, z0), (x0, y1, z0)), ((x0, y0, z0), (x1, y0, z0), (x1, y0, z1), (x0, y0, z1))): q += [a, b, c, d]
        V = np.array(q)
        if turn:
            o = np.array(at if at is not None else [(x0 + x1) / 2, 0, (z0 + z1) / 2]); s, k = math.sin(turn), math.cos(turn); W = V - o; V = np.stack([W[:, 0] * k + W[:, 2] * s, W[:, 1], -W[:, 0] * s + W[:, 2] * k], 1) + o
        self.add(V, [[4 * i + a for a in t] for i in range(6) for t in ((0, 1, 2), (0, 2, 3))], m, col)
    def done(self): return dict(V=np.concatenate(self.v), F=np.concatenate(self.f), NV=np.concatenate(self.smooth), C=np.concatenate(self.c), UV=np.concatenate(self.uv), mat=np.concatenate(self.m), mats=[{**m, 'kind': m.get('kind', 0)} for m in self.mats])


# ---------------------------------------------------------------- noise ----
@njit(cache=True)
def _h(i, j, k):
    h = (i * 374761393 + j * 668265263 + k * 1442695041) & 0xffffffff; h = ((h ^ (h >> 13)) * 1274126177) & 0xffffffff; return ((h ^ (h >> 16)) & 0xffffff) / 16777215.
@njit(cache=True)
def _n3(p):
    o = np.empty(len(p))
    for q in range(len(p)):
        x, y, z = p[q]; i, j, k = int(np.floor(x)), int(np.floor(y)), int(np.floor(z)); a, b, c = x - i, y - j, z - k; a = a * a * a * (a * (a * 6 - 15) + 10); b = b * b * b * (b * (b * 6 - 15) + 10); c = c * c * c * (c * (c * 6 - 15) + 10); s = 0.
        for t in range(8): s += (a if t & 1 else 1 - a) * (b if t & 2 else 1 - b) * (c if t & 4 else 1 - c) * _h(i + (t & 1), j + (t >> 1 & 1), k + (t >> 2))
        o[q] = 2 * s - 1
    return o
def noise(P, f=1., seed=0, oct=3):
    P = np.asarray(P, np.float64); s = P.shape[:-1]; Q = P.reshape(-1, P.shape[-1]); Q = np.concatenate([Q, np.zeros((len(Q), 3 - Q.shape[1]))], 1) if Q.shape[1] < 3 else Q; o = np.zeros(len(Q)); a = 1.; t = 0.
    for k in range(oct): o += a * _n3(Q * f + 17.31 * seed + 5.7 * k); t += a; a *= .5; f *= 2.03
    return (o / t).reshape(s)
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, np.float64) - a) / (b - a), 0, 1))


# -------------------------------------------------------------- vessels ----
@njit(cache=True)
def _grow(att, roots, step, reach, kill, turns):
    """growth towards places that want blood (Runions and others 2005): nodes and their parents"""
    M = 60000; P = np.empty((M, 2)); par = np.full(M, -1); n = len(roots); P[:n] = roots; live = np.ones(len(att), np.bool_); near = np.full(len(att), -1); nd = np.full(len(att), 1e9); seen = 0
    for it in range(turns):
        for i in range(len(att)):
            if not live[i]: continue
            for k in range(seen, n):
                d = (P[k, 0] - att[i, 0]) ** 2 + (P[k, 1] - att[i, 1]) ** 2
                if d < nd[i]: nd[i] = d; near[i] = k
            if nd[i] < kill * kill: live[i] = False
        seen = n; pull = np.zeros((n, 2)); cnt = np.zeros(n)
        for i in range(len(att)):
            if live[i] and nd[i] < reach * reach:
                k = near[i]; d = np.sqrt(nd[i]) + 1e-9; pull[k, 0] += (att[i, 0] - P[k, 0]) / d; pull[k, 1] += (att[i, 1] - P[k, 1]) / d; cnt[k] += 1
        m = n
        for k in range(m):
            if cnt[k] == 0 or n >= M - 2: continue
            x, y = pull[k] / cnt[k]; x += (np.random.random() - .5) * .5; y += (np.random.random() - .5) * .5; l = np.sqrt(x * x + y * y)
            if l < .05: continue
            P[n, 0] = P[k, 0] + step * x / l; P[n, 1] = P[k, 1] + step * y / l; par[n] = k; n += 1
        if n == m: break
    return P[:n].copy(), par[:n].copy()
@njit(cache=True)
def _draw(img, P, par, R, dark):
    h, w = img.shape
    for k in range(len(P)):
        if par[k] < 0: continue
        a, b = P[par[k]] * w, P[k] * w; r = max(R[k] * w, .55); d = dark[k] * min(1., R[k] * w / .55); x0, x1, y0, y1 = min(a[0], b[0]) - 2 * r - 1, max(a[0], b[0]) + 2 * r + 1, min(a[1], b[1]) - 2 * r - 1, max(a[1], b[1]) + 2 * r + 1; ex, ey = b[0] - a[0], b[1] - a[1]; l = ex * ex + ey * ey + 1e-9
        for j in range(max(0, int(y0)), min(h, int(y1) + 1)):
            for i in range(max(0, int(x0)), min(w, int(x1) + 1)):
                px, py = i + .5 - a[0], j + .5 - a[1]; t = min(max((px * ex + py * ey) / l, 0.), 1.); q = np.sqrt((px - t * ex) ** 2 + (py - t * ey) ** 2) / r; v = d * np.exp(-q ** 4 * .7) * (1. - .25 * np.exp(-q * q * 9))
                if v > img[j, i]: img[j, i] = v
def vessels(seed, roots, inside, n=1024, count=2600, wide=.0062, thin=.0011, step=.0055):
    """a picture (0 none, 1 full) of a tree of vessels in the unit square: from `roots`, wherever inside(x, y) is true"""
    r = np.random.default_rng(seed); np.random.seed(seed); _seed(seed); A = r.random((count * 3, 2)); A = A[inside(A[:, 0], A[:, 1])][:count]; k = noise(A, 6, seed, 2); A = A[k > -.35]
    P, par = _grow(A, np.asarray(roots, np.float64), step, .30, step * 2.2, 900); N = len(P); load = np.ones(N)
    for i in range(N - 1, -1, -1):
        if par[i] >= 0: load[par[i]] += load[i]
    ends = np.where(np.bincount(par[par >= 0], minlength=N) == 0, 1., 0.)
    for i in range(N - 1, -1, -1):
        if par[i] >= 0: ends[par[i]] += ends[i]
    R = thin * np.maximum(ends, 1.) ** (1 / 2.35); R = np.minimum(R, wide * (1 + .25 * np.log(np.maximum(R / wide, 1e-3)).clip(0)))
    for _ in range(3): P[1:] = np.where((par[1:] >= 0)[:, None], .65 * P[1:] + .35 * P[np.maximum(par[1:], 0)], P[1:])   # (a vessel bends, it has no corners)
    img = np.zeros((n, n)); _draw(img, P, par, R, .45 + .55 * np.clip(R / wide, 0, 1)); return img
@njit
def _seed(s): np.random.seed(s)


# ================================================================ the body ==
# Veils of thin skin that hang from the far wall in folds, as the sheets that hold the bowel do (the mesentery), each with one free, wavy
# hem; behind them the wall, itself in soft folds; one broad light on the left. They all hang the same way, aslant, and lie over one another
# as scales do, each at its own distance from you: none cuts through another, no fold runs together to a point and nowhere do two hems meet.
def veil(S, m, az, el, turn, wide, long, r, folds, amp, seed, nu=520, nv=260):
    """az, el: where its middle hangs, degrees from ahead to the right and up; turn: how far its way down is turned from plumb"""
    A, E, T = np.radians([az, el, turn]); c = np.array([np.sin(A) * np.cos(E), np.sin(E), -np.cos(A) * np.cos(E)]); X = np.array([np.cos(A), 0, np.sin(A)]); Y = np.cross(X, c); Y *= np.sign(Y[1] + 1e-9)
    X, Y = np.cos(T) * X + np.sin(T) * Y, np.cos(T) * Y - np.sin(T) * X
    u, v = np.meshgrid(np.linspace(0, 1, nu), np.linspace(0, 1, nv)); q = np.stack([u * wide / 40, v * long / 40, u * 0 + seed * 3.1], -1)
    x = (u - .5) * (.66 + .34 * v) * np.radians(wide) + .16 * noise(q, .9, seed, 2); y = np.radians(long) * (.5 - v) + v ** 3 * (.17 * noise(np.stack([u * wide / 40, 0 * u, 0 * u + seed], -1), 1.1, seed + 3, 2) + .10 * np.sin(2.2 * u * np.pi + seed)); y -= .10 * np.sin(np.pi * u) * v
    w = (u * folds + .9 * noise(q, .55, seed + 5, 2)) * 2 * np.pi; own = .6 + .4 * noise(np.stack([u * folds, 0 * u, 0 * u], -1), .6, seed + 7, 1)
    p = np.sin(w) + .42 * np.sin(w * 1.83 + 1.3 + 2 * noise(q, .5, seed + 8, 1)) * ss(.3, .95, v) + .22 * np.sin(w * 3.7 + .4) * ss(.6, 1, v)
    hold = (ss(0, .20, v) * ss(0, .10, u) * ss(0, .10, 1 - u)) ** .8; R = 9.5 + (r + amp * own * p * (.35 + .65 * v) + .10 * noise(q, .5, seed + 9, 2) - 9.5) * hold
    x = x + .42 * amp / r * np.cos(w) * (.3 + .7 * v)   # (a fold leans over: it is no mere wave)
    h = np.hypot(x, y) + 1e-9; V = (np.cos(h)[..., None] * c + (np.sin(h) / h)[..., None] * (x[..., None] * X + y[..., None] * Y)) * R[..., None]
    i = np.arange(nu * nv).reshape(nv, nu); F = np.concatenate([np.stack([i[:-1, :-1], i[1:, :-1], i[1:, 1:]], -1).reshape(-1, 3), np.stack([i[:-1, :-1], i[1:, 1:], i[:-1, 1:]], -1).reshape(-1, 3)])
    k = 1 + .20 * noise(q, 1.1, seed + 11, 3); hem = ss(.965, .992, v); col = np.stack([k * (1 + .25 * hem), k * (1 + .45 * hem) * (1 + .10 * noise(q, 1.5, seed + 12, 2)), k * (1 + .40 * hem)], -1)
    a = seed + (u - .5) * 2.1; S.add(V.reshape(-1, 3), F, m, col.reshape(-1, 3), np.stack([.5 + (.13 + .35 * v) * np.cos(a), .5 + (.13 + .35 * v) * np.sin(a)], -1).reshape(-1, 2))


def body():
    S = Scene(); tex = []
    for k in range(4):
        r = [(.5 + .012 * math.cos(x), .5 + .012 * math.sin(x)) for x in np.random.default_rng(k).random(9) * 6.28]
        tex.append(vessels(40 + k, r, lambda x, y: (x - .5) ** 2 + (y - .5) ** 2 < .235, count=2900))
    pale, thru, dark = (.47, .265, .270), (.25, .105, .105), (.55, 1.35, 1.2)
    for k in range(4): S.mat(f'veil{k}', kind=1, col=tuple(np.array(pale) * [.95, 1, 1.05, .9][k]), tau=tuple(np.array(thru) * [1.1, .95, 1., .8][k]), tex=k, dark=dark)
    S.mat('wall', kind=0, col=(.22, .095, .100))
    # the wall
    nu, nv = 640, 320; A, E = np.meshgrid(np.linspace(-np.pi, np.pi, nu), np.linspace(-np.pi / 2, np.pi / 2, nv)); D = np.stack([np.sin(A) * np.cos(E), np.sin(E), -np.cos(A) * np.cos(E)], -1)
    q = D + .35 * np.stack([noise(D, 1.4, s, 2) for s in (1, 2, 3)], -1); r = 9.2 * (1 + .10 * noise(q, 1.3, 4, 2)) + .60 * np.sin(9 * (q @ np.array([.5, .55, .67])) + 3 * noise(D, 1.2, 5, 2)) * (.6 + .4 * noise(D, 1.6, 6, 1)) + .10 * noise(q, 7, 7, 2)
    V = D * r[..., None] * np.array([1.05, .80, 1.0]); i = np.arange(nu * nv).reshape(nv, nu); F = np.concatenate([np.stack([i[:-1, :-1], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 3), np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:]], -1).reshape(-1, 3)])
    uv = np.stack([np.abs((A / (2 * np.pi) + .5) * 4 % 2 - 1), np.abs((E / np.pi + .5) * 2 % 2 - 1)], -1); c = 1 + .25 * noise(D, 2.4, 8, 3); S.add(V.reshape(-1, 3), F, 'wall', np.repeat(c.reshape(-1, 1), 3, 1), uv.reshape(-1, 2))
    # far ones first, each some way before the last
    for k, (m, az, el, turn, wide, long, folds, seed) in enumerate([
        ('veil3', 25, 8, 34, 150, 92, 12, 71), ('veil1', 150, 0, 28, 150, 96, 12, 83), ('veil2', -100, 2, 30, 140, 92, 11, 97), ('veil1', 80, -46, 40, 130, 80, 10, 23), ('veil0', -30, -52, 48, 140, 78, 11, 101),
        ('veil3', 195, 44, 24, 150, 88, 11, 47), ('veil2', 72, 40, 36, 124, 84, 10, 31), ('veil0', -52, 44, 38, 128, 88, 10, 11), ('veil1', -160, -28, 30, 120, 74, 9, 53)]):
        r = 8.6 - .50 * k; veil(S, m, az, el, turn, wide, long, r, folds, .034 * r, seed)
    s = S.done(); s['tex'] = np.array(tex)
    s['lights'] = [dict(at=(-.9, -.9, 2.3), a=(-2.7, 0, -3.1), b=(0, 3.6, .3), cells=(24, 17.2, 16), both=False), dict(at=(-6.6, -.6, -1.8), a=(1.0, 0, -3.0), b=(.8, 3.4, .3), cells=(130, 92, 84), both=True), dict(at=(-1.0, 3.2, 1.0), a=(2.0, 0, 0), b=(0, .2, -2), cells=(3.6, 2.3, 2.5), both=True), dict(at=(2.9, -1.0, -1.2), a=(.4, 0, 2.0), b=(0, 1.6, 0), cells=(2.6, 1.3, 1.6), both=True)]
    s['haze'], s['hcol'], s['amb'], s['bounces'] = .012, (1.0, .60, .60), (.0, .0, .0), 3
    s['expose'] = .032
    return s


def body_air(L, D, d):
    """what lies between the veils: a rose haze, lit from the left, so the far ones are paler and softer than the near"""
    l = np.array([-.80, .38, -.46]); c = d @ (l / np.linalg.norm(l)); T = np.exp(-np.maximum(D - 4.0, 0) * .17); H = np.array([.060, .0235, .0235]) * (.16 + 1.25 * np.exp((c - 1) * 1.7))[..., None] + np.array([.0065, .0030, .0026])
    return L * T[..., None] + H * (1 - T)[..., None]


# ======================================================== the reading room ==
# A long high hall of books at night, nothing lit in it but the page you stand before: its violet and rose fall on the floor, on the
# backs of the books, on the edges of the piers and the arches, and lose themselves in the vault. Bays of three metres, a gallery half way up.
STAIN = [[(.98, .60, .80), (.72, .46, .98), (1., .70, .84), (.86, .50, .82)], [(.62, .42, .96), (1., .66, .82), (.80, .52, .96), (1., .74, .86)], [(.94, .54, .78), (.84, .56, .98), (1., .72, .84), (.66, .44, .95)]]
def arch(S, m, c, r, w, d, axis=0, a0=0., a1=180., n=28, col=None):
    """a half ring of stone round c, r inside, w thick, d deep; axis 0: it spans x (seen from the end of the hall), 2: it spans z (in a side wall)"""
    a = np.radians(np.linspace(a0, a1, n + 1)); P = []
    for rr, k in ((r, 0), (r + w, 0), (r + w, 1), (r, 1)):
        u, y, t = rr * np.cos(a), rr * np.sin(a), np.full(n + 1, (k - .5) * d); P.append(np.stack([u, y, t] if axis == 0 else [t, y, u], -1) + c)
    for i in range(4):
        q = np.concatenate([P[i], P[(i + 1) % 4]]); j = np.arange(n); S.add(q, np.concatenate([np.stack([j, j + 1, j + n + 2], 1), np.stack([j, j + n + 2, j + n + 1], 1)]), m, col)
def books(S, r, side, x, z0, z1, y0, rows, gap):
    """shelves of books in a side wall (side -1 left, 1 right), their backs at x: every book its own height, depth and colour"""
    tones = np.array([(.30, .16, .11), (.22, .12, .10), (.34, .25, .16), (.17, .15, .14), (.40, .32, .22), (.24, .18, .22), (.14, .17, .19), (.30, .12, .12)])
    for k in range(rows):
        y = y0 + k * gap; S.box((min(x, x + side * .32), y - .035, z0), (max(x, x + side * .32), y, z1), 'wood')
        z = z0 + .03; run = tones[r.integers(8)]; left = 0
        while z < z1 - .05:
            if left <= 0: left = r.integers(4, 16); run = tones[r.integers(8)]; h0 = gap * (.60 + .26 * r.random()); w0 = .028 + .035 * r.random(); own = r.random() < .5
            left -= 1; w = w0 * (.8 + .4 * r.random()); h = min(gap - .05, h0 * (.94 + .10 * r.random())); b = .05 * r.random()
            if r.random() < .035: z += .10 + .16 * r.random(); continue
            c = (run if own else tones[r.integers(8)]) * (.75 + .5 * r.random()); S.box((min(x + side * b, x + side * .28), y, z), (max(x + side * b, x + side * .28), y + h, z + w * .94), 'book', c); z += w
def library():
    S = Scene(); r = np.random.default_rng(5); S.mat('stone', col=(.42, .39, .37)); S.mat('wood', kind=2, col=(.17, .095, .06), rough=.45); S.mat('book', kind=2, col=(1, 1, 1), rough=.6); S.mat('floor', kind=2, col=(.105, .085, .080), rough=.11); S.mat('plaster', col=(.30, .275, .27)); S.mat('night', col=(0, 0, 0), emi=(.030, .052, .11)); S.mat('brass', kind=2, col=(.42, .28, .13), rough=.3)
    X, Z0, Z1, B, SP = 5.6, -19.5, 16.5, 3.0, 5.1; nb = int((Z1 - Z0) / B)
    # the floor: big slabs, each a little its own tone, joints dark
    for i in range(-6, 6):
        for j in range(nb * 3): x, z = i * 1.0 + .5 * (j % 2) - .25, Z0 + j; S.box((x + .006, FLOOR - .05, z + .006), (x + .994, FLOOR, z + .994), 'floor', (.8 + .4 * r.random()) * np.ones(3))
    S.box((-7, FLOOR - .2, Z0), (7, FLOOR - .055, Z1), 'wood', (.3, .3, .3))
    for sd in (-1, 1):
        for b in range(nb + 1):
            z = Z0 + b * B; x = sd * X; a = sorted
            # a pier: a shaft on a foot, a capital, and the rib that springs from it across the vault
            for lo, hi, y0, y1, hw in ((.0, .9, FLOOR, FLOOR + .55, .40), (.10, .9, FLOOR + .55, SP - .35, .30), (.02, .9, SP - .35, SP - .22, .36), (-.06, .9, SP - .22, SP, .42)): S.box((min(x + sd * lo, x + sd * hi), y0, z - hw), (max(x + sd * lo, x + sd * hi), y1, z + hw), 'stone')
            S.box((min(x + sd * -.02, x + sd * .2), FLOOR + .55, z - .10), (max(x + sd * -.02, x + sd * .2), SP - .35, z + .10), 'stone')
            if b == nb: continue
            z0, z1 = z + .30, z + B - .30; fx = x + sd * .38
            books(S, r, sd, fx, z0 + .06, z1 - .06, FLOOR + .55, 7, .385); S.box((min(fx, fx + sd * .4), FLOOR, z0), (max(fx, fx + sd * .4), FLOOR + .50, z1), 'wood')
            for q in range(4): w = (z1 - z0) / 4; S.box((min(fx - sd * .03, fx), FLOOR + .10, z0 + q * w + .04), (max(fx - sd * .03, fx), FLOOR + .45, z0 + (q + 1) * w - .04), 'wood', (1.3, 1.3, 1.3))
            for q in (z0, z1 - .06): S.box((min(fx - sd * .02, fx + sd * .4), FLOOR, q), (max(fx - sd * .02, fx + sd * .4), FLOOR + 3.3, q + .06), 'wood')
            # the gallery: a shelf of wood to walk on, a rail of thin bars, more books behind, and a round arch over them
            g = FLOOR + 3.3; S.box((min(x - sd * .12, x + sd * 1.3), g - .16, z), (max(x - sd * .12, x + sd * 1.3), g, z + B), 'wood'); S.box((min(x - sd * .10, x - sd * .04), g + .92, z), (max(x - sd * .10, x - sd * .04), g + .97, z + B), 'brass')
            for q in np.arange(z + .10, z + B, .155): S.box((min(x - sd * .08, x - sd * .06), g, q), (max(x - sd * .08, x - sd * .06), g + .92, q + .018), 'brass')
            books(S, r, sd, x + sd * .95, z0 + .06, z1 - .06, g + .30, 6, .37); S.box((min(x + sd * .95, x + sd * 1.3), g, z0), (max(x + sd * .95, x + sd * 1.3), g + .27, z1), 'wood')
            arch(S, 'stone', (x + sd * .30, SP - .9, z + B / 2), 1.2, .30, .62, 2)
            S.box((min(x + sd * 1.32, x + sd * 1.5), FLOOR, z), (max(x + sd * 1.32, x + sd * 1.5), SP + .4, z + B), 'plaster')
            # the wall over the arch, as steps that follow it
            for q in range(14): u0, u1 = -1.5 + q * 3 / 14, -1.5 + (q + 1) * 3 / 14; um = min(abs(u0), abs(u1)); y = SP - .9 + (math.sqrt(1.5 ** 2 - um ** 2) if um < 1.5 else 0); S.box((min(x + sd * .06, x + sd * .5), y - .02, z + B / 2 + u0), (max(x + sd * .06, x + sd * .5), SP + .9, z + B / 2 + u1), 'plaster')
            S.box((min(x - sd * .10, x + sd * .5), SP + .75, z), (max(x - sd * .10, x + sd * .5), SP + .95, z + B), 'stone'); S.box((min(x - sd * .16, x + sd * .5), SP + .95, z), (max(x - sd * .16, x + sd * .5), SP + 1.02, z + B), 'stone')
    # the vault, its ribs
    a = np.radians(np.linspace(0, 180, 61)); zz = np.linspace(Z0, Z1, 73); A, Q = np.meshgrid(a, zz); V = np.stack([(X + .1) * np.cos(A), SP + 1.0 + (X + .1) * .82 * np.sin(A), Q], -1); i = np.arange(61 * 73).reshape(73, 61); F = np.concatenate([np.stack([i[:-1, :-1], i[1:, :-1], i[1:, 1:]], -1).reshape(-1, 3), np.stack([i[:-1, :-1], i[1:, 1:], i[:-1, 1:]], -1).reshape(-1, 3)]); S.add(V.reshape(-1, 3), F, 'plaster')
    for b in range(nb + 1):
        z = Z0 + b * B; n = 40; t = np.radians(np.linspace(0, 180, n + 1)); P = []
        for q, dz in ((0, -.17), (.24, -.17), (.24, .17), (0, .17)): P.append(np.stack([(X + .1 - q) * np.cos(t), SP + 1.0 + ((X + .1) * .82 - q) * np.sin(t), np.full(n + 1, z + dz)], -1))
        for k in range(3): V = np.concatenate([P[k], P[k + 1]]); j = np.arange(n); S.add(V, np.concatenate([np.stack([j, j + 1, j + n + 2], 1), np.stack([j, j + n + 2, j + n + 1], 1)]), 'stone')
    # the ends: a tall window with the night in it, books on both sides, a dark door behind you
    for z, d in ((Z0, 1), (Z1, -1)):
        S.box((-7.2, FLOOR, min(z, z - d * .3)), (7.2, 12, max(z, z - d * .3)), 'plaster')
        for q in (-1, 1): S.box((q * 3.9 - .9, FLOOR, min(z, z + d * .4)), (q * 3.9 + .9, FLOOR + 3.4, max(z, z + d * .4)), 'wood')
        if d > 0:
            S.box((-1.7, 1.2, z + .01), (1.7, 6.2, z + .03), 'night'); arch(S, 'stone', (0, 6.2, z + .12), 1.7, .34, .24, 0); k = np.radians(np.linspace(0, 180, 25)); V = np.concatenate([[[0, 6.2, z + .03]], np.stack([1.7 * np.cos(k), 6.2 + 1.7 * np.sin(k), np.full(25, z + .03)], -1)]); S.add(V, [[0, j, j + 1] for j in range(1, 25)], 'night')
            for q in (-1.7, -.6, .56, 1.66): S.box((q - .03, 1.2, z + .03), (q + .05, 7.8 if abs(q) < 1 else 6.3, z + .12), 'stone')
            for q in (2.4, 3.65, 4.9, 6.15): S.box((-1.7, q, z + .03), (1.7, q + .05, z + .10), 'stone')
            for q in (-1, 1): S.box((q * 1.88 - .17, 1.0, z), (q * 1.88 + .17, 6.2, z + .24), 'stone')
            S.box((-2.1, .9, z), (2.1, 1.2, z + .34), 'stone')
        else:
            S.box((-1.1, FLOOR, z - .08), (1.1, 1.9, z), 'wood'); arch(S, 'stone', (0, 1.9, z - .12), 1.1, .30, .26, 0)
            for q in (-1, 1): S.box((q * 1.26 - .15, FLOOR, z - .26), (q * 1.26 + .15, 1.9, z), 'stone')
    # long tables with their chairs and lamps, all dark, well away from you
    for sd in (-1, 1):
        for z in (-15.4, -10.6, 6.2, 11.0):
            x = sd * 2.9; t = FLOOR + .76; S.box((x - .55, t - .05, z - 1.7), (x + .55, t, z + 1.7), 'wood', (1.5, 1.5, 1.5)); S.box((x - .47, t - .16, z - 1.6), (x + .47, t - .05, z + 1.6), 'wood')
            for q in (-1.5, 1.5):
                for u in (-.42, .42): S.box((x + u - .04, FLOOR, z + q - .04), (x + u + .04, t - .05, z + q + .04), 'wood')
            for q in (-.95, .95):
                S.box((x - .012, t, z + q - .012), (x + .012, t + .38, z + q + .012), 'brass'); S.box((x - .10, t, z + q - .07), (x + .10, t + .025, z + q + .07), 'brass'); S.box((x - .09, t + .36, z + q - .19), (x + .09, t + .45, z + q + .19), 'book', (.05, .13, .09))
            for q in np.arange(-1.3, 1.4, .87):
                for e in (-1, 1):
                    cx, cz = x + e * .78, z + q; S.box((cx - .20, FLOOR + .43, cz - .20), (cx + .20, FLOOR + .47, cz + .20), 'wood'); S.box((cx + e * .18 - .02, FLOOR + .47, cz - .20), (cx + e * .18 + .02, FLOOR + .92, cz + .20), 'wood')
                    for lx in (-.17, .17):
                        for lz in (-.17, .17): S.box((cx + lx - .018, FLOOR, cz + lz - .018), (cx + lx + .018, FLOOR + .43, cz + lz + .018), 'wood')
            if r.random() < .8: S.box((x - .30, t, z - .16), (x - .02, t + .05, z + .22), 'book', (.4, .3, .2)); S.box((x + .06, t, z - .3), (x + .32, t + .012, z + .08), 'book', (.62, .56, .46))
    s = S.done(); s['tex'] = np.zeros((1, 4, 4))
    s['lights'] = [dict(at=(-.63, -.82, -2.5), a=(2.5, 0, 0), b=(0, 1.56, 0), cells=np.array(STAIN) * 11, both=True)]
    s['haze'], s['hcol'], s['amb'], s['bounces'], s['own'] = .0035, (1, 1, 1), (0, 0, 0), 4, True
    return s


# ===================================================== the laboratory at night ==
# The dark part of the laboratory the bench stands in: a row of tall windows on your left with the very last blue of the evening in them,
# benches, shelves of bottles and boxes, a cabinet with glass doors, a door with a round pane; the bench's lamp sends a little warm light up.
def tube(S, m, c, r, h, n=14, col=None, r1=None):
    r1 = r if r1 is None else r1; t = np.linspace(0, 2 * np.pi, n, endpoint=False); C, D = np.cos(t), np.sin(t); lo = np.stack([c[0] + r * C, np.full(n, c[1]), c[2] + r * D], -1); hi = np.stack([c[0] + r1 * C, np.full(n, c[1] + h), c[2] + r1 * D], -1); i = np.arange(n); j = (i + 1) % n
    S.add(np.concatenate([lo, hi]), np.concatenate([np.stack([i, i + n, j + n], 1), np.stack([i, j + n, j], 1)]), m, col); S.add(np.concatenate([hi, [[c[0], c[1] + h, c[2]]]]), np.stack([j, i, np.full(n, n)], 1), m, col)
def bottles(S, r, x0, x1, z0, z1, y, room, along):
    """glass and boxes on a shelf: along 2 (z) or 0 (x)"""
    a0, a1 = (z0, z1) if along == 2 else (x0, x1); p = a0 + .05; mid = (x0 + x1) / 2 if along == 2 else (z0 + z1) / 2
    while p < a1 - .08:
        k = r.random(); w = .035 + .035 * r.random(); h = min(room - .04, .10 + .16 * r.random()); q = mid + .05 * (r.random() - .5); at = lambda v: (q, v, p + w) if along == 2 else (p + w, v, q)
        if k < .22: b = w * 1.9; h = min(room - .04, .12 + .16 * r.random()); c = np.array([(.5, .47, .42), (.32, .36, .40), (.42, .28, .20), (.55, .54, .52)][r.integers(4)]); lo, hi = ((q - .11, y, p), (q + .11, y + h, p + 2 * b)) if along == 2 else ((p, y, q - .11), (p + 2 * b, y + h, q + .11)); S.box(lo, hi, 'matt', c); p += 2 * b + .02; continue
        if k < .30: p += .08 + .12 * r.random(); continue
        c = np.array([(.34, .15, .05), (.36, .17, .06), (.30, .36, .36), (.42, .46, .46), (.16, .22, .34), (.40, .37, .30)][r.integers(6)]) * (.8 + .4 * r.random()); tube(S, 'glass', at(y), w, h * .72, 14, c); tube(S, 'glass', at(y + h * .72), w, h * .10, 14, c, w * .42); tube(S, 'matt', at(y + h * .82), w * .46, h * .15, 10, (.08, .08, .09) if r.random() < .6 else (.45, .16, .10)); tube(S, 'matt', at(y + h * .18), w * 1.02, h * .34, 14, (.62, .60, .55)); p += 2 * w + .012
def lab():
    S = Scene(); r = np.random.default_rng(8); S.mat('wall', col=(.36, .36, .35)); S.mat('floor', kind=2, col=(.13, .14, .15), rough=.13); S.mat('wood', kind=2, col=(.20, .13, .085), rough=.5); S.mat('top', kind=2, col=(.055, .058, .065), rough=.22); S.mat('matt', col=(1, 1, 1)); S.mat('glass', kind=2, col=(1, 1, 1), rough=.10); S.mat('dusk', col=(0, 0, 0), emi=(.050, .098, .21)); S.mat('low', col=(0, 0, 0), emi=(.125, .115, .145)); S.mat('hill', col=(0, 0, 0), emi=(.006, .010, .020)); S.mat('spark', col=(0, 0, 0), emi=(2.2, 1.35, .6)); S.mat('go', col=(0, 0, 0), emi=(.25, 1.7, .75)); S.mat('amber', col=(0, 0, 0), emi=(2.2, .9, .15)); S.mat('frame', col=(.30, .31, .32))
    X0, X1, Z0, Z1, Y1 = -4.7, 4.6, -5.8, 5.2, 2.35
    for i in range(16):
        for j in range(19): x, z = X0 + i * .6, Z0 + j * .6; S.box((x + .004, FLOOR - .05, z + .004), (min(x + .596, X1), FLOOR, min(z + .596, Z1)), 'floor', (.85 + .3 * r.random()) * np.ones(3))
    S.box((X0, FLOOR - .2, Z0), (X1, FLOOR - .055, Z1), 'top'); S.box((X0, Y1, Z0), (X1, Y1 + .1, Z1), 'wall', (.8, .8, .8)); S.box((X0 - .3, FLOOR, Z0 - .2), (X1, Y1, Z0), 'wall'); S.box((X0 - .3, FLOOR, Z1), (X1, Y1, Z1 + .2), 'wall'); S.box((X1, FLOOR, Z0), (X1 + .2, Y1, Z1), 'wall')
    for z in np.arange(Z0 + 1.1, Z1, 2.2): S.box((X0, Y1 - .22, z - .10), (X1, Y1, z + .10), 'wall')
    for x in (-1.6, 1.9): S.box((x - .10, Y1 - .34, Z0 + .5), (x + .10, Y1 - .27, Z1 - .5), 'matt', (.5, .5, .5)); [S.box((x - .008, Y1 - .27, z), (x + .008, Y1, z + .016), 'top') for z in np.arange(Z0 + 1, Z1, 1.8)]
    # the windows on the left: sill, frames, the last of the evening low down, a dark line of roofs, a few lit panes far off
    S.box((X0 - .3, FLOOR, Z0), (X0, FLOOR + .95, Z1), 'wall'); S.box((X0 - .3, 1.95, Z0), (X0, Y1, Z1), 'wall'); wz = [(-5.0, -3.0), (-2.4, -.4), (.2, 2.2), (2.8, 4.7)]; edge = [Z0] + [q for w in wz for q in w] + [Z1]
    for a, b in zip(edge[::2], edge[1::2]): S.box((X0 - .3, FLOOR + .95, a), (X0, 1.95, b), 'wall')
    for a, b in wz:
        S.box((X0 - .02, FLOOR + .91, a - .06), (X0 + .16, FLOOR + .95, b + .06), 'frame')
        for q in (a, (a + b) / 2 - .025, b - .05): S.box((X0 - .22, FLOOR + .95, q), (X0 - .16, 1.95, q + .05), 'frame')
        for q in (FLOOR + .95, .55, 1.25, 1.90): S.box((X0 - .22, q, a), (X0 - .16, q + .05, b), 'frame')
    x = X0 - 7; S.box((x - .1, -2, -30), (x, 9, 30), 'dusk'); S.box((x, -2, -30), (x + .05, 1.6, 30), 'low'); z = -28.
    while z < 28: w = 1 + 2.4 * r.random(); h = .1 + 1.0 * r.random(); S.box((x + .1, -3, z), (x + .3, h, z + w), 'hill'); [S.box((x + .30, -.6 + 1.2 * r.random() * max(h, .2), z + w * r.random() * .9), (x + .32, 0, 0), 'spark') for _ in range(0)]; z += w
    for _ in range(26): z, y = -14 + 28 * r.random(), -.7 + .8 * r.random(); S.box((x + .32, y, z), (x + .34, y + .06, z + .05), 'spark')
    # benches along the windows and the walls, cupboards under them, what stands there at night
    def run(x0, x1, z0, z1, n, along):
        t = FLOOR + .92; S.box((x0 - .02, t - .04, z0 - .02), (x1 + .02, t, z1 + .02), 'top'); S.box((x0, FLOOR + .10, z0), (x1, t - .04, z1), 'wood'); S.box((x0 + .04, FLOOR, z0 + .04), (x1 - .04, FLOOR + .10, z1 - .04), 'top')
        for i in range(n):
            if along == 2: a = z0 + (z1 - z0) * i / n; b = z0 + (z1 - z0) * (i + 1) / n; [S.box((x - .012, y0, a + .02), (x + .012, y1, b - .02), 'wood', (1.25, 1.25, 1.25)) for x in (x0, x1) for y0, y1 in ((FLOOR + .13, FLOOR + .66), (FLOOR + .69, FLOOR + .86))]
            else: a = x0 + (x1 - x0) * i / n; b = x0 + (x1 - x0) * (i + 1) / n; [S.box((a + .02, y0, z - .012), (b - .02, y1, z + .012), 'wood', (1.25, 1.25, 1.25)) for z in (z0, z1) for y0, y1 in ((FLOOR + .13, FLOOR + .66), (FLOOR + .69, FLOOR + .86))]
    run(X0, X0 + .68, Z0 + .3, Z1 - .3, 14, 2); run(X1 - .68, X1, Z0 + .3, 3.1, 13, 2); run(-2.6, 2.7, Z0, Z0 + .68, 8, 0); t = FLOOR + .92
    for z, h, c in ((-4.6, .42, .16), (-3.7, .30, .3), (-1.5, .36, .22), (1.0, .46, .16), (1.9, .24, .34), (3.6, .38, .2)): S.box((X0 + .14, t, z - .20), (X0 + .52, t + h, z + .22), 'matt', (c, c, c * 1.05)); S.box((X0 + .52, t + h * .55, z - .02), (X0 + .53, t + h * .6, z + .0), 'go' if c < .2 else 'amber')
    for z in (-2.9, -2.72, -.6, .1, .24, 2.6, 2.8, 2.94): h = .16 + .16 * r.random(); w = .04 + .03 * r.random(); tube(S, 'glass', (X0 + .34, t, z), w, h * .6, 16, (.30, .34, .36)); tube(S, 'glass', (X0 + .34, t + h * .6, z), w, h * .2, 16, (.30, .34, .36), w * .35); tube(S, 'glass', (X0 + .34, t + h * .8, z), w * .35, h * .3, 12, (.30, .34, .36))
    # shelves on the right wall and the far wall
    for y in (.55, .95, 1.35): S.box((X1 - .30, y, Z0 + .5), (X1, y + .025, 3.0), 'wood'); bottles(S, r, X1 - .30, X1, Z0 + .55, 2.95, y + .025, .37, 2)
    for z in np.arange(Z0 + .5, 3.1, 1.25): S.box((X1 - .30, .30, z - .012), (X1, 1.75, z + .012), 'wood')
    bottles(S, r, X1 - .55, X1 - .25, Z0 + .6, 2.8, t, .5, 2)
    for y in (.30, .70, 1.10, 1.50): S.box((-2.5, y, Z0), (2.6, y + .025, Z0 + .30), 'wood'); bottles(S, r, -2.45, 2.55, Z0, Z0 + .30, y + .025, .36, 0)
    for x in np.arange(-2.5, 2.7, 1.27): S.box((x - .012, .30, Z0), (x + .012, 1.90, Z0 + .30), 'wood')
    bottles(S, r, -2.4, 2.4, Z0 + .2, Z0 + .5, t, .5, 0)
    # behind you: a tall cabinet with books and boxes, the door with its round pane, coats
    S.box((-.6, FLOOR, Z1 - .06), (.5, .86, Z1), 'wood', (1.4, 1.4, 1.4)); k = np.linspace(0, 2 * np.pi, 25); V = np.concatenate([[[-.05, .38, Z1 - .075]], np.stack([-.05 + .15 * np.cos(k), .38 + .15 * np.sin(k), np.full(25, Z1 - .075)], -1)]); S.add(V, [[0, j, j + 1] for j in range(1, 25)], 'amber', None); S.mats[S.names['amber']]['emi'] = (.62, .34, .13)
    for a, b in ((-.72, -.6), (.5, .62)): S.box((a, FLOOR, Z1 - .10), (b, .98, Z1), 'frame')
    S.box((-.72, .86, Z1 - .10), (.62, .98, Z1), 'frame')
    S.box((1.5, FLOOR, Z1 - .5), (3.9, 1.5, Z1), 'wood', (.8, .8, .8))
    for y in np.arange(FLOOR + .15, 1.3, .42): S.box((1.56, y, Z1 - .52), (3.84, y + .37, Z1 - .5), 'top', (.6, .6, .6)); bottles(S, r, 1.6, 3.8, Z1 - .62, Z1 - .53, y, .36, 0); S.box((1.5, y - .03, Z1 - .68), (3.9, y, Z1 - .5), 'wood')
    for x in (-1.3, -1.7, -2.1): S.box((x - .02, .70, Z1 - .10), (x + .02, .74, Z1), 'top'); S.box((x - .17, -.75 + .1 * r.random(), Z1 - .16), (x + .17, .66, Z1 - .03), 'matt', (.55, .56, .58))
    # stools
    for x, z in ((-2.6, -3.1), (-2.9, 1.5), (2.7, -1.9), (2.9, 1.2)):
        tube(S, 'top', (x, FLOOR + .60, z), .17, .05, 20); tube(S, 'frame', (x, FLOOR + .04, z), .022, .56, 10); [S.box((x - .2 * abs(q) - .015, FLOOR, z - .2 * (1 - abs(q)) - .015), (x + .2 * abs(q) + .015, FLOOR + .04, z + .2 * (1 - abs(q)) + .015), 'frame') for q in (0, 1)]
    s = S.done(); s['tex'] = np.zeros((1, 4, 4))
    s['lights'] = [dict(at=(X0 - .02, FLOOR + .98, a), a=(0, 0, b - a), b=(0, 2.3, 0), cells=((.13, .24, .50),), share=2.) for a, b in wz] + [dict(at=(.7, -.42, -1.75), a=(-1.2, 0, 0), b=(0, 0, .7), cells=((9.0, 5.6, 2.9),), both=False), dict(at=(-.2, .23, Z1 - .09), a=(.3, 0, 0), b=(0, .3, 0), cells=((.9, .5, .2),), both=True)]
    for l in s['lights'][:4]: l['cells'] = np.array(l['cells']); l['both'] = True
    s['haze'], s['hcol'], s['amb'], s['bounces'] = .002, (1, 1, 1), (.02, .04, .09), 4
    return s


# ================================================================ the water ==
# Warm night water round the egg: soft shafts of light from high on the left, a low glow far below in front, and other cells hanging in it,
# clear and faint, further than you can reach. Worked out along each line of sight, not by the tracer: light, distance, surface.
def water(W):
    h, w = W.shape[:2]; r = np.random.default_rng(21); D = W.astype(np.float64); sun = np.array([-.52, .80, .28]); sun /= np.linalg.norm(sun); a = np.cross(sun, [0, 0, 1.]); a /= np.linalg.norm(a); b = np.cross(sun, a)
    deep, mid, shaft, warm = np.array([.0026, .0052, .0150]), np.array([.0050, .0135, .036]), np.array([.030, .062, .105]), np.array([.088, .030, .022])
    L = deep + (mid - deep) * ss(-.7, .9, D[..., 1])[..., None]; g = np.zeros((h, w)); n = 40
    for k in range(n):
        t = .8 + 13 * ((k + .5) / n) ** 1.3; P = D * t; q = np.stack([P @ a, P @ b, np.zeros((h, w))], -1); v = ss(.05, .75, noise(q, .34, 3, 2) + .35 * noise(q, 1.1, 5, 2)); g += v * np.exp(-t * .14) * np.exp(np.minimum(P @ sun, 6) * .16 - .5) / n
    L += (g * 1.55)[..., None] * shaft * (.55 + .45 * ss(-.6, .8, D[..., 1]))[..., None]
    L += warm * (np.exp((D @ np.array([.10, -.62, -.78]) - 1) * 3.4) * (.85 + .3 * noise(D, 2.2, 9, 2)))[..., None]
    dist = np.full((h, w), 15.); nrm = -D.copy(); C = []
    while len(C) < 74:   # (cells, none before another within a hand's breadth, none where the egg hangs)
        u = r.normal(size=3); u /= np.linalg.norm(u); t = 5.2 + 8 * r.random() ** .8; q = .20 + .42 * r.random() ** 2
        if abs(u[1]) > .93 or u @ [0, 0, -1] > .965 or any(np.linalg.norm(u * t - c[0]) < q + c[1] + .25 for c in C): continue
        C.append((u * t, q, r.random(4)))
    for c, q, z in sorted(C, key=lambda c: -np.linalg.norm(c[0])):
        t = np.linalg.norm(c); m = D @ (c / t) > math.cos(min(1.2, 1.35 * q / t)); d = D[m]; B = d @ c; H = B * B - (c @ c - q * q); wob = 1 + .06 * noise(d * t / q, 1.1, int(z[0] * 99), 2); rho = np.sqrt(np.maximum(c @ c - B * B, 0)) / (q * wob); aa = 1.2 / (w / (2 * math.pi)) * t / q
        i = ss(1 + aa, 1 - aa, rho); k = np.sqrt(np.maximum(1 - rho ** 2, 0)); N = (d * (B - q * k)[:, None] - c) / q; N /= np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9)
        lit = .35 + .65 * np.clip(N @ sun * .5 + .5, 0, 1) ** 1.5; rim = np.exp(-((1 - rho) / .085) ** 2) * .8 + .20 * np.exp(-(1 - rho) / .28); nu = c * 0; off = (z[1:3] - .5) * .5; e1 = np.cross(c / t, [0, 1, 0]); e1 /= np.linalg.norm(e1); e2 = np.cross(e1, c / t); X = (d @ e1) * t / q - off[0]; Y = (d @ e2) * t / q - off[1]; rn = np.sqrt(X * X + Y * Y) / (.34 + .10 * z[3])
        body = .10 * k + .13 * ss(1.06, .86, rn) * (.75 + .5 * noise(d * t / q, 5, 3, 2)) + .10 * np.exp(-((rn - 1) / .10) ** 2); fog = math.exp(-t * .13); base = L[m]; warmth = np.clip(.5 - .5 * c[1] / t, 0, 1) ** 2 * .7
        glow = np.array([.10, .20, .33]) * (1 - warmth) + np.array([.42, .23, .11]) * warmth; L[m] = base * (1 - i[:, None] * (.25 * k + .35 * rim)[:, None] * fog) + (i * (rim * lit + body * (.5 + .5 * lit)) * fog * 1.05)[:, None] * glow; o = dist[m]; o[rho < 1] = t; dist[m] = o
    return L, dist, nrm


SCENES = dict(body=body, library=library, lab=lab, water=water)
