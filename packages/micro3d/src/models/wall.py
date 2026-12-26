"""The block of bowel wall: python wall.py <data folder> [--hi] [--keep]. Its cut faces are flat and carry a painted cut (paint.py, the same rules as the shapes);
everything else is modelled: the inside's surface with the tubes' mouths, the tubes standing free in front on the left, the net of fine vessels round them, and
one step lower the pipes and the nerves' net of the soft layer. aN.w: how much of the soft layer lies below a place (0 to 1): with age only that layer is squeezed.
"""
import os, sys, io
import numpy as np
from PIL import Image
from scipy.spatial import Voronoi
import os, sys; sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../tools/forms'))   # (the shared kit: tools/forms/README.md)
from kit import *
import gut as G
import paint
import cells
from gut import nz, nz2

OUT = sys.argv[1] if len(sys.argv) > 1 and not sys.argv[1].startswith('--') else '../../data'; HI = '--hi' in sys.argv; KEEP = '--keep' in sys.argv; TMP = os.environ.get('WALL_TMP', '/tmp')
XW, ZW = G.XW, G.ZW; KEY = norm(np.array([-.45, .80, .62], F))
SQ = lambda p: np.clip((p[:, 1] - G.Y_SUB) / (G.Y_MM + G.swell(p[:, 0], p[:, 2]) - G.Y_SUB), 0, 1)

def clip(m, n, d):
    """what of a mesh lies on the side n . p <= d, its triangles cut at the plane"""
    n = np.asarray(n, F); s = m.pos @ n - d; t = s[m.idx]; inn = (t <= 0).sum(1); keep = m.idx[inn == 3]; cut = m.idx[(inn > 0) & (inn < 3)]
    if not len(cut): m.idx = keep; return tidy(m)
    names = ['pos', 'nrm'] + list(m.at); val = {'pos': m.pos, 'nrm': m.nrm, **m.at}; new = {k: [] for k in names}; tri = []; o = len(m.pos)
    for one in (True, False):
        c = cut[((s[cut] <= 0).sum(1) == 1) == one]
        if not len(c): continue
        k = np.argmax((s[c] <= 0) == one, 1); r = np.arange(len(c)); a, b, e = c[r, k], c[r, (k + 1) % 3], c[r, (k + 2) % 3]; tb = (s[a] / (s[a] - s[b])); te = (s[a] / (s[a] - s[e])); i = o + np.arange(len(c)); j = i + len(c); o += 2 * len(c)
        for q in names: v = val[q]; w = (lambda t: t.reshape((-1,) + (1,) * (v.ndim - 1))); new[q] += [v[a] + (v[b] - v[a]) * w(tb), v[a] + (v[e] - v[a]) * w(te)]
        tri += [np.stack([a, i, j], 1)] if one else [np.stack([i, b, e], 1), np.stack([i, e, j], 1)]
    x = Mesh(np.concatenate([m.pos] + new['pos']), np.concatenate([keep] + tri), np.concatenate([m.nrm] + new['nrm'])); x.at = {k: np.concatenate([m.at[k]] + new[k]).astype(F) for k in m.at}; return tidy(x)
def box(m): 
    for n, d in (((1, 0, 0), XW), ((-1, 0, 0), XW), ((0, 0, 1), ZW), ((0, 0, -1), ZW)): m = clip(m, n, d)
    return m
def split(m, keep):
    """without the triangles whose middle keep(x, y, z) refuses"""
    c = m.pos[m.idx].mean(1); m.idx = m.idx[keep(c[:, 0], c[:, 1], c[:, 2])]; return tidy(m)

# ----------------------------------------------------------------- pictures --
class Atlas:
    def __init__(s, w): s.w = w; s.y = 0; s.x = 0; s.h = 0; s.P = []
    def add(s, name, w, h):
        if s.x + w > s.w: s.x = 0; s.y += s.h + 4; s.h = 0
        s.P.append((name, s.x, s.y, w, h)); s.x += w + 4; s.h = max(s.h, h); return s
    def done(s): s.H = int(np.ceil((s.y + s.h) / 16) * 16); s.at = {n: (x, y, w, h) for n, x, y, w, h in s.P}; s.A = [np.zeros((s.H, s.w), F) for _ in range(3)] + [np.zeros((s.H, s.w), np.uint8), np.zeros((s.H, s.w, 3), F)]; return s
    def paint(s, name, f, rows=64):
        """f(u, v): places for the picture's own 0..1 (v up)"""
        x, y, w, h = s.at[name]; u = (np.arange(w) + .5) / w
        for r in range(0, h, rows):
            v = 1 - (np.arange(r, min(h, r + rows)) + .5) / h; U, V = np.meshgrid(u, v); P = f(U.ravel(), V.ravel()); q = paint.paint(P, s.px[name])
            for a, b in zip(s.A, q): a[y + r:y + r + len(v), x:x + w] = b.reshape((len(v), w) + b.shape[1:])
    def uv(s, name, u, v): x, y, w, h = s.at[name]; e = .5; return np.stack([(x + e + np.clip(u, 0, 1) * (w - 2 * e)) / s.w, (y + e + (1 - np.clip(v, 0, 1)) * (h - 2 * e)) / s.H], 1).astype(F)
def webp(a, q): b = io.BytesIO(); Image.fromarray(np.clip(np.round(a), 0, 255).astype(np.uint8)).convert('RGB').save(b, 'WEBP', quality=min(q, 100), method=5, lossless=q > 100); return np.frombuffer(b.getvalue(), np.uint8)
YT = 2.66   # (the pictures' upper edge)
K = 1050 if HI else 525; k = K // 2
def P3(o, u, v): o, u, v = (np.asarray(a, F) for a in (o, u, v)); return lambda a, b: o + a[:, None].astype(F) * u + b[:, None].astype(F) * v
FR = Atlas(4096 if HI else 2048).add('front', 4096 if HI else 2048, int(YT * K)); FR.px = {'front': 1 / K}
RS = Atlas(4096 if HI else 2048); rs = {}
def rest(name, wmm, hmm, f, kk=None): kk = kk or k; rs[name] = (f, 1 / kk); RS.add(name, min(int(wmm * kk), RS.w), int(hmm * kk))
rest('right', 2 * ZW, YT, P3((XW, 0, ZW), (0, 0, -2 * ZW), (0, YT, 0))); rest('left', 2 * ZW, YT, P3((-XW, 0, -ZW), (0, 0, 2 * ZW), (0, YT, 0)))
rest('b1', BW := G.BX_ + XW, 1.36, P3((-XW, .62, G.BZ_), (BW, 0, 0), (0, 1.36, 0))); rest('b2', ZW - G.BZ_, 1.36, P3((G.BX_, .62, ZW), (0, 0, -(ZW - G.BZ_)), (0, 1.36, 0)))
rest('back', 2 * XW, YT, P3((XW, 0, -ZW), (-2 * XW, 0, 0), (0, YT, 0)))
rest('a1', AW := G.AX_ + XW, .92, P3((-XW, 1.74, G.AZ_), (AW, 0, 0), (0, .92, 0))); rest('a2', ZW - G.AZ_, .92, P3((G.AX_, 1.74, ZW), (0, 0, -(ZW - G.AZ_)), (0, .92, 0)))
def fa(u, v): x = -XW + u * AW; z = ZW - v * (ZW - G.AZ_); return np.stack([x, G.floor(x, z) - .012, z], 1).astype(F)
rest('fa', AW, ZW - G.AZ_, fa); rest('fb', BW, ZW - G.BZ_, lambda u, v: np.stack([-XW + u * BW, np.full(len(u), G.Y_SUB - .045), ZW - v * (ZW - G.BZ_)], 1).astype(F))
def profile(i, n):
    """a tube's outside from its foot up to its mouth: half width and height"""
    bot = G.CTOP[i] - G.LONG[i]; R = G.RAD[i] * 1.1; a = np.linspace(-np.pi / 2, 0, 9)[:-1]; y = np.concatenate([bot + R + R * np.sin(a), np.linspace(bot + R, G.CTOP[i] - .004, n - 8)]); r = np.concatenate([np.cos(a) * R, G.tube(np.full(n - 8, i), y[8:])[0]]); return np.maximum(r, .0006), y
BARE = [i for i in range(len(G.CR)) if (lambda q: G.in_a(q[0] + .012, q[1] - .012) and not G.in_b(q[0] - .055, q[1] + .055) and q[0] > -XW + .035 and q[1] < ZW - .035)(np.array(G.axis(i, G.Y_MM + .3)))]
# (and those the cut would run through: they stay whole, half free of the wall, so that no edge is torn there)
def half(i): x, z = np.array(G.axis(i, G.Y_MM + .3)); R = float(G.RAD[i]) * 1.15; return i not in BARE and G.in_a(x - R, z + R) and not G.in_b(x - R - .02, z + R + .02) and -XW + R < x < G.AX_ + R and G.AZ_ - R < z < ZW - R
def cutby(i): x, z = np.array(G.axis(i, G.Y_MM + .3)); R = float(G.RAD[i]) * 1.15; return not G.in_a(x + R, z - R)
HALF = [i for i in range(len(G.CR)) if half(i)]; say('bare', len(BARE), 'half free', len(HALF), 'cut', sum(map(cutby, BARE)))
RS.done(); FR.done(); RS.px = {k_: v[1] for k_, v in rs.items()}
f_ = f"{TMP}/wall_pics_{'hi' if HI else 'lo'}.npz"
if KEEP and os.path.exists(f_):
    z = np.load(f_); FR.A = [z[f'f{i}'] for i in range(5)]; RS.A = [z[f'r{i}'] for i in range(5)]; say('pictures kept')
else:
    FR.paint('front', P3((-XW, 0, ZW), (2 * XW, 0, 0), (0, YT, 0))); say('front', FR.w, FR.H)
    for n, (f, px) in rs.items(): RS.paint(n, f)
    say('the rest', RS.w, RS.H); np.savez(f_, **{f'f{i}': a.astype(np.float16) if i != 3 else a for i, a in enumerate(FR.A)}, **{f'r{i}': a.astype(np.float16) if i != 3 else a for i, a in enumerate(RS.A)})

# ----------------------------------------------------------------- the faces --
def sheet(name, at, x0, x1, lo, hi, nrm, n=60, atl=RS, rows=3):
    """a flat face: columns from lo(x) to hi(x); at(x, y) gives (place, u, v)"""
    x = np.linspace(x0, x1, n); a, b = lo(x), hi(x); t = np.linspace(0, 1, rows)[:, None]; Y = a[None] * (1 - t) + b[None] * t; X = np.broadcast_to(x, Y.shape); p, u, v = at(X.ravel(), Y.ravel()); i = np.arange((rows - 1) * n).reshape(rows - 1, n)[:, :-1].ravel(); q = np.concatenate([np.stack([i, i + 1, i + n], 1), np.stack([i + 1, i + n + 1, i + n], 1)]); m = Mesh(p, q, np.broadcast_to(np.asarray(nrm, F), p.shape).copy())
    if (np.cross(m.pos[q[0, 1]] - m.pos[q[0, 0]], m.pos[q[0, 2]] - m.pos[q[0, 0]]) @ np.asarray(nrm)) < 0: m.idx = m.idx[:, ::-1]
    m.set(uv=atl.uv(name, u, v)); return m
c_ = lambda v: (lambda x: np.full(len(x), v)); TP = lambda f: (lambda s: np.minimum(f(s) + .006, YT - .002)); st = lambda *a: np.stack([np.broadcast_to(v, np.broadcast(*a).shape) for v in a], 1).astype(F)
fr = lambda x, y: (st(x, y, ZW), (x + XW) / (2 * XW), y / YT)
FACES = [sheet('front', fr, G.AX_, XW, c_(0), TP(lambda x: G.top(x, x * 0 + ZW)), (0, 0, 1), 90, FR), sheet('front', fr, G.BX_, G.AX_, c_(0), lambda x: G.floor(x, x * 0 + ZW), (0, 0, 1), 30, FR), sheet('front', fr, -XW, G.BX_, c_(0), c_(G.Y_SUB), (0, 0, 1), 10, FR)]
REST = [sheet('right', lambda z, y: (st(XW, y, z), (ZW - z) / (2 * ZW), y / YT), -ZW, ZW, c_(0), TP(lambda z: G.top(z * 0 + XW, z)), (1, 0, 0), 60),
    sheet('back', lambda x, y: (st(x, y, -ZW), (XW - x) / (2 * XW), y / YT), -XW, XW, c_(0), TP(lambda x: G.top(x, x * 0 - ZW)), (0, 0, -1), 90)]
lf = lambda z, y: (st(-XW, y, z), (z + ZW) / (2 * ZW), y / YT)
REST += [sheet('left', lf, -ZW, G.AZ_, c_(0), TP(lambda z: G.top(z * 0 - XW, z)), (-1, 0, 0), 40), sheet('left', lf, G.AZ_, G.BZ_, c_(0), lambda z: G.floor(z * 0 - XW, z), (-1, 0, 0), 14), sheet('left', lf, G.BZ_, ZW, c_(0), c_(G.Y_SUB), (-1, 0, 0), 8)]
REST += [sheet('a1', lambda x, y: (st(x, y, G.AZ_), (x + XW) / AW, (y - 1.74) / .92), -XW, G.AX_, lambda x: G.floor(x, x * 0 + G.AZ_), TP(lambda x: G.top(x, x * 0 + G.AZ_)), (0, 0, 1), 40), sheet('a2', lambda z, y: (st(G.AX_, y, z), (ZW - z) / (ZW - G.AZ_), (y - 1.74) / .92), G.AZ_, ZW, lambda z: G.floor(z * 0 + G.AX_, z), TP(lambda z: G.top(z * 0 + G.AX_, z)), (-1, 0, 0), 36)]
REST += [sheet('b1', lambda x, y: (st(x, y, G.BZ_), (x + XW) / BW, (y - .62) / 1.36), -XW, G.BX_, c_(G.Y_SUB), lambda x: G.floor(x, x * 0 + G.BZ_), (0, 0, 1), 20), sheet('b2', lambda z, y: (st(G.BX_, y, z), (ZW - z) / (ZW - G.BZ_), (y - .62) / 1.36), G.BZ_, ZW, c_(G.Y_SUB), lambda z: G.floor(z * 0 + G.BX_, z), (-1, 0, 0), 20)]
def plate(x0, x1, z0, z1, h, name, uv, nx, nz_):
    x, z = np.meshgrid(np.linspace(x0, x1, nx), np.linspace(z0, z1, nz_)); x, z = x.ravel(), z.ravel(); e = 2e-3; y = h(x, z); n = norm(np.stack([h(x - e, z) - h(x + e, z), np.full(len(x), 2 * e), h(x, z - e) - h(x, z + e)], 1)); i = np.arange((nz_ - 1) * nx).reshape(nz_ - 1, nx)[:, :-1].ravel(); return Mesh(st(x, y, z), np.concatenate([np.stack([i, i + nx, i + 1], 1), np.stack([i + 1, i + nx, i + nx + 1], 1)]), n).set(uv=RS.uv(name, *uv(x, z)))
ua = lambda x, z: ((x + XW) / AW, (ZW - z) / (ZW - G.AZ_)); ff = lambda x, z: G.floor(x, z) + .004 * nz(np.stack([x * 2, x * 0, z * 26], -1).astype(F), 1.)
REST += [plate(G.BX_, G.AX_, G.AZ_, ZW, ff, 'fa', ua, 60, 110), plate(-XW, G.BX_, G.AZ_, G.BZ_, ff, 'fa', ua, 60, 44)]
def bund(x, z): w = x + .035 * nz(np.stack([x * 0, x * 0, z], -1).astype(F), 1.4); c = np.array([-2.0, -1.90, -1.76, -1.65, -1.50, -1.38, -1.27, -1.13, -1.0]); i = np.clip(np.searchsorted(c, w), 1, len(c) - 1); u = (w - c[i - 1]) / (c[i] - c[i - 1]) * 2 - 1; return G.Y_SUB - .055 + .055 * np.sqrt(np.clip(1 - np.abs(u) ** 2.6, 0, 1)) + .003 * nz(np.stack([x * 60, x * 0, z * 4], -1).astype(F), 1.)
REST.append(plate(-XW, G.BX_, G.BZ_, ZW, bund, 'fb', lambda x, z: ((x + XW) / BW, (ZW - z) / (ZW - G.BZ_)), 90, 30))
REST.append(Mesh(np.array([[-XW, 0, -ZW], [XW, 0, -ZW], [XW, 0, ZW], [-XW, 0, ZW]], F), np.array([[0, 1, 2], [0, 2, 3]]), np.tile(F([[0, -1, 0]]), (4, 1))).set(uv=FR.uv('front', np.array([0, 1, 1, 0]) * 1., np.full(4, .008)) * 0 + RS.uv('back', np.array([0, 1, 1, 0]) * 1., np.full(4, .008))))
say('faces')

# ------------------------------------------------------- the inside's surface --
DM = .15
def f_top(P):
    a, j, d, dep = G.air(P); band = np.maximum(dep - DM, -1); near = np.minimum.reduce([np.abs(P[:, 2] - ZW), np.abs(P[:, 2] + ZW), np.abs(P[:, 0] - XW), np.abs(P[:, 0] + XW), np.where(P[:, 0] < G.AX_ + .1, np.abs(P[:, 2] - G.AZ_), 9), np.where(P[:, 2] > G.AZ_ - .1, np.abs(P[:, 0] - G.AX_), 9)]) - .05
    return np.maximum(-a, -np.minimum(np.maximum(band, 0), np.maximum(near, 0)) * 0 + np.where((band > 0) & (near > 0), -.02, -9)).astype(F)   # (a mouth is open for a little way, and all the way where a face cuts it)
f_ = f"{TMP}/wall_top_{'hi' if HI else 'lo'}.npz"
if KEEP and os.path.exists(f_): z = np.load(f_); TOPM = Mesh(z['p'], z['i'], z['n'])
else:
    TOPM = solid(f_top, (-XW - .06, 1.80, -ZW - .06), (XW + .06, 2.70, ZW + .06), .0075 if HI else .0095, 230000 if HI else 74000); np.savez(f_, p=TOPM.pos, i=TOPM.idx, n=TOPM.nrm)
TOPM = split(TOPM, lambda x, y, z: ~G.in_a(x, z)); TOPM = box(TOPM); p = TOPM.pos; TOPM.set(uv=np.zeros((len(p), 2), F)); say('surface', TOPM.tris)

# ------------------------------------------------- the hollows the cuts open --
def hollow(i, S, R_):
    """the inside of a tube from just under its mouth to its foot, seen from within; with it which cuts run through it"""
    bot = G.CTOP[i] - G.LONG[i]; y0 = bot + G.RAD[i] * 1.1 * .98; y = np.linspace(G.CTOP[i] - .080, y0, R_); r = G.tube(np.full(R_, i), y)[1] * .985; a = np.linspace(0, np.pi / 2, 7)[1:]; y = np.concatenate([y, y0 - r[-1] * np.sin(a)]); r = np.concatenate([r, np.maximum(r[-1] * np.cos(a), 1e-4)]); ax, az = G.axis(np.full(len(y), i), y)
    w = np.array([(np.abs(az - ZW) < r).any() and ax.mean() > G.AX_ - .02, (np.abs(az + ZW) < r).any(), (np.abs(ax - XW) < r).any(), (np.abs(ax + XW) < r).any() and az.mean() < G.AZ_ + .02, (np.abs(az - G.AZ_) < r).any() and ax.mean() < G.AX_, (np.abs(ax - G.AX_) < r).any() and az.mean() > G.AZ_])
    if not w.any(): return None
    t = np.linspace(0, 2 * np.pi, S + 1); c, s_ = np.cos(t), np.sin(t); X = np.stack([ax[:, None] + r[:, None] * c, np.broadcast_to(y[:, None], (len(y), S + 1)), az[:, None] + r[:, None] * s_], -1); N = np.stack([np.broadcast_to(-c, X.shape[:2]), np.zeros(X.shape[:2]), np.broadcast_to(-s_, X.shape[:2])], -1); q = (np.arange(len(y) - 1)[:, None] * (S + 1) + np.arange(S)).ravel(); q2 = S + 1
    ln = np.concatenate([[0], np.cumsum(np.hypot(np.diff(r), np.diff(y)))]); B = lambda v: np.broadcast_to(v[:, None], X.shape[:2]).ravel(); m = Mesh(X.reshape(-1, 3).astype(F), np.concatenate([np.stack([q, q + 1, q + q2], 1), np.stack([q + 1, q + q2 + 1, q + q2], 1)]), N.reshape(-1, 3).astype(F))
    if (np.cross(m.pos[m.idx[0, 1]] - m.pos[m.idx[0, 0]], m.pos[m.idx[0, 2]] - m.pos[m.idx[0, 0]]) @ m.nrm[m.idx[0, 0]]) < 0: m.idx = m.idx[:, ::-1]
    m.set(uv=np.stack([np.broadcast_to(t / (2 * np.pi) * .30, X.shape[:2]).ravel(), B(ln * 1.25 / 1.6)], 1).astype(F), col=np.stack([B(np.clip(.5 + .5 * ln / ln[-1], 0, 1)), B(0 * ln), B(0 * ln + (i * .61803) % 1)], 1).astype(F))
    if w[4]: m = clip(m, (0, 0, 1), G.AZ_)
    if w[5]: m = clip(m, (-1, 0, 0), -G.AX_)
    m = box(m); return m if len(m.idx) else None
HOL = {i: h_ for i in range(len(G.CR)) for h_ in [hollow(i, 26 if HI else 14, 40 if HI else 14)] if h_ is not None}; say('hollows', len(HOL))
_, j_, d_, dp_ = G.air(TOPM.pos[TOPM.idx].mean(1)); TOPM.idx = TOPM.idx[~(np.isin(j_, list(HOL)) & (dp_ > .092) & (d_ < .034))]; TOPM = tidy(TOPM)

# --------------------------------------------------------------- free tubes --
def tower(i, n, S, R_):
    r, y = profile(i, R_); s = np.concatenate([[0], np.cumsum(np.hypot(np.diff(r), np.diff(y)))]); s /= s[-1]; w = r[-1]; yt = y[-1]; lu = lambda v: float(G.tube(np.array([i]), np.array([v]))[1][0])
    lip = [(w * .985, yt + .004), (w * .90, yt + .0075), (w * .80, yt + .0075), (w * .70, yt + .004), (lu(yt - .010) * 1.0, yt - .012), (lu(yt - .035), yt - .037), (lu(yt - .08), yt - .08), (.004, yt - .16)]; lip = [(a_ * (1 if k < 2 else .90), b_ + .004) for k, (a_, b_) in enumerate(lip)] if i in HALF or cutby(i) else lip; r = np.concatenate([r, [q[0] for q in lip]]); y = np.concatenate([y, [q[1] for q in lip]]); v = np.concatenate([s, np.linspace(.995, .90, len(lip))])
    t = np.linspace(0, 2 * np.pi, S + 1); ax, az = G.axis(np.full(len(y), i), y); wob = 1 + .035 * nz(np.stack([np.cos(t)[None] * 2 + i, y[:, None] * 22 + 0 * t[None], np.sin(t)[None] * 2 + 0 * y[:, None]], -1).astype(F) if False else np.stack(np.broadcast_arrays(np.cos(t)[None] * 1.5 + i * 3.1, y[:, None] * 20, np.sin(t)[None] * 1.5), -1).astype(F), 1.)
    X = ax[:, None] + r[:, None] * wob * np.cos(t); Z = az[:, None] + r[:, None] * wob * np.sin(t); pos = np.stack([X, np.broadcast_to(y[:, None], X.shape), Z], -1); dr, dy = np.gradient(r), np.gradient(y); l = np.maximum(np.hypot(dr, dy), 1e-9); nrm = np.stack([(dy / l)[:, None] * np.cos(t), np.broadcast_to((-dr / l)[:, None], X.shape), (dy / l)[:, None] * np.sin(t)], -1); w_ = S + 1; q = (np.arange(len(y) - 1)[:, None] * w_ + np.arange(S)).ravel()
    ln = np.concatenate([[0], np.cumsum(np.hypot(np.diff(r), np.diff(y)))]); dep = np.concatenate([0 * s, [0, 0, 0, .04, .14, .42, .80, 1.]]); uu = np.broadcast_to(t / (2 * np.pi), X.shape); B = lambda v: np.broadcast_to(v[:, None], X.shape).ravel(); return Mesh(pos.reshape(-1, 3), np.concatenate([np.stack([q, q + w_, q + 1], 1), np.stack([q + 1, q + w_, q + w_ + 1], 1)]), nrm.reshape(-1, 3)).set(uv=np.stack([uu.ravel(), B(ln / 1.6)], 1).astype(F), col=np.stack([B(dep), B(0 * dep), B(0 * dep + (i * .61803) % 1)], 1).astype(F))   # (once round, and the way along it: its skin of cells, sets/wall.js)
TOW = join([tower(i, k_ % 3, 22 if HI else 12, 38 if HI else 22) for k_, i in enumerate(BARE + HALF)] + list(HOL.values())); say('tubes', len(BARE), TOW.tris)

# ------------------------------------------------- the net of fine vessels --
r = rng(21); at = np.array([np.array(G.axis(i, np.array(2.2))) for i in range(len(G.CR))]); V = Voronoi(at); FINE = []; S_ = 6 if HI else 4; ok = lambda q: (-XW + .012 < q[0] < G.AX_ - .006) and (G.AZ_ + .006 < q[1] < ZW - .012) and not (q[0] < G.BX_ - .02 and q[1] > G.BZ_ + .02)
def at_h(q, y): return np.array([q[0] + .010 * np.sin(y * 17 + q[1] * 40), y, q[1] + .010 * np.cos(y * 15 + q[0] * 40)])
okv = [ok(q) for q in V.vertices]; ring = lambda a, b, y, w, sag: FINE.append((spline([at_h(a, y), (at_h(a, y) + at_h(b, y)) / 2 + np.array([0, sag, 0]), at_h(b, y)], 6 if HI else 4), w))
for vi, q in enumerate(V.vertices):
    if not okv[vi]: continue
    yt = float(G.top(*q)) - .022; yb = float(G.floor(*q)) + .004; FINE.append((np.array([at_h(q, y) for y in np.linspace(yb, yt, 16 if HI else 9)]), r.uniform(.0040, .0062) if r.random() > .10 else .0125))
for a, b in V.ridge_vertices:
    if a < 0 or b < 0 or not (okv[a] and okv[b]): continue
    qa, qb = V.vertices[a], V.vertices[b]; yt = float(G.top(*qa)) - .022; ring(qa, qb, yt - r.uniform(0, .006), .0052, .002)
    for _ in range(r.integers(1, 4)): ring(qa, qb, r.uniform(G.Y_MM + .12, yt - .06), r.uniform(.0034, .0048), r.uniform(-.02, .02))
CAGE = join([tube(C, w, S_, caps=False) for C, w in FINE]); say('net', len(FINE), CAGE.tris)

# ------------------------------------------- the pipes, bare in the lower step --
def pipe(C, w, kd, sides, inner=False):
    m = tube(C, w, sides, caps=False)
    if inner: m.idx = m.idx[:, ::-1]; m.nrm = -m.nrm
    return m.set(kind=float(kd))
PIPE = []; INN = []
for C, w, kd in G.VES:
    if w < .009: continue
    C = C[::(2 if HI else 4)] if len(C) > 40 else C
    if len(C) < 3: continue
    if ((C[:, 0] < G.BX_ + .15) & (C[:, 2] > G.BZ_ - .15)).any(): PIPE.append(pipe(C, w, kd, (22 if HI else 14) if w > .03 else 10 if HI else 6))
    if w > .036: wl = (.30 * w + .006) if kd == 0 else (.085 * w + .005) if kd == 1 else .0035; INN.append(pipe(C, w - wl + .001, kd, 22 if HI else 14, True))
def inside_b(m): return clip(clip(clip(clip(clip(m, (1, 0, 0), G.BX_ + .001), (0, 0, -1), -G.BZ_ + .001), (-1, 0, 0), XW), (0, 0, 1), ZW), (0, 1, 0), 1.86)
# where the step's open sides cut a vessel: the ring of its wall
def rings(C, w, wl, kd):
    n = 28 if HI else 16; a, b = (tube(C, r_, n, caps=False).pos.reshape(len(C), -1, 3) for r_ in (w, w - wl)); o = []
    for ax_, d, nn in ((0, -XW, (-1, 0, 0)), (2, ZW, (0, 0, 1))):
        L = []
        for q in (a, b):
            s = q[:, :, ax_] - d; k = np.argmax(np.sign(s[:-1]) != np.sign(s[1:]), 0); j = np.arange(q.shape[1])
            if (np.sign(s[k, j]) == np.sign(s[k + 1, j])).any(): break
            t = (s[k, j] / (s[k, j] - s[k + 1, j]))[:, None]; L.append(q[k, j] * (1 - t) + q[k + 1, j] * t)
        if len(L) < 2: continue
        m_ = L[0].mean(0)
        if not (m_[0] < G.BX_ and m_[2] > G.BZ_): continue
        for (u0, u1, k_) in ((0, .30, 5.), (.30, 1, 4.)) if kd == 0 else ((0, 1, 5.),):
            P_ = np.concatenate([L[0] * (1 - u0) + L[1] * u0, L[0] * (1 - u1) + L[1] * u1]); N_ = len(L[0]); i = np.arange(N_); j = (i + 1) % N_; T_ = np.concatenate([np.stack([i, j, i + N_], 1), np.stack([j, j + N_, i + N_], 1)]); m = Mesh(P_, T_, np.tile(F([nn]), (len(P_), 1)))
            c_n = np.cross(P_[T_[:, 1]] - P_[T_[:, 0]], P_[T_[:, 2]] - P_[T_[:, 0]]) @ np.asarray(nn); m.idx = np.where((c_n < 0)[:, None], m.idx[:, ::-1], m.idx); o.append(m.set(kind=k_))
    return o
RING = [m for C, w, kd in G.VES if w > .036 for m in rings(np.asarray(C), w, (.30 * w + .006) if kd == 0 else (.085 * w + .005) if kd == 1 else .0035, kd)]; say('rings', len(RING))
PIPE = inside_b(join(PIPE)); PIPE = join([PIPE] + RING); INB = split(inside_b(join(INN)), lambda x, y, z: (x < -XW + .5) | (z > ZW - .5)); INN = box(join(INN)); near = lambda v, w: np.abs(v - w) < .16; INN = split(INN, lambda x, y, z: (near(z, ZW) | near(z, -ZW) | near(x, XW) | near(x, -XW) | ((x < G.BX_ + .02) & near(z, G.BZ_)) | ((z > G.BZ_ - .02) & near(x, G.BX_))) & ~G.in_b(x - 1e-3, z + 1e-3)); say('pipes', PIPE.tris, INN.tris)
# the nerves' net of the soft layer: knots, and strands between them
r = rng(14); kn = [np.array([r.uniform(-XW + .08, G.BX_), r.uniform(.80, .90), r.uniform(G.BZ_, ZW - .06)]) for _ in range(60)]; kp = []
for q in kn:
    if all(np.linalg.norm(q - o) > .15 for o in kp) and min(np.linalg.norm(G.VP - q, axis=1) - G.VR) > .035: kp.append(q)
NV = []; kp += [np.array(q) for q in ((-XW - .02, .84, .5), (-XW - .02, .86, .85), (-1.75, .85, ZW + .02), (-1.42, .83, ZW + .02), (G.BX_ + .02, .85, .9), (G.BX_ + .02, .83, .55), (-1.6, .85, G.BZ_ - .02))]; out = lambda q: not (-XW < q[0] < G.BX_ and G.BZ_ < q[2] < ZW)
for i, a in enumerate(kp):
    o = sorted((np.linalg.norm(a - b), j) for j, b in enumerate(kp) if j != i)[:3]
    for d, j in o:
        if out(a) and out(kp[j]): continue
        if d < .42 and i < j or (d < .42 and i not in [q[1] for q in sorted((np.linalg.norm(kp[j] - b), jj) for jj, b in enumerate(kp) if jj != j)[:3]]):
            for s in range(2): m_ = (a + kp[j]) / 2 + r.normal(0, .016, 3); NV.append(tube(spline([a, m_, kp[j]], 10 if HI else 7), (.0052 - .0018 * s) * (1 + .25 * np.sin(np.arange(10 if HI else 7) * 2.1 + i)), 7 if HI else 5, caps=False))
for q in kp:
    if -XW < q[0] < G.BX_ and G.BZ_ < q[2] < ZW: b = ball(3 if HI else 2); p = b.pos * F([.036, .015, .028]); p *= 1 + .16 * nz(p + q.astype(F), 26.)[:, None]; NV.append(Mesh(p + q.astype(F), b.idx))
NERVE = inside_b(join(NV)); say('nerves', len(kp), NERVE.tris)

# ------------------------------------------------------------------- light --
# behind what is open: a dark core, so that no hole looks through the block
def core(x0, x1, y0, y1, z0, z1): p = np.array([[x, y, z] for x in (x0, x1) for y in (y0, y1) for z in (z0, z1)], F); q = np.array([[0, 1, 3, 2], [4, 6, 7, 5], [0, 4, 5, 1], [2, 3, 7, 6], [0, 2, 6, 4], [1, 5, 7, 3]]); P_ = p[q].reshape(-1, 3); i = np.arange(6)[:, None] * 4; n = np.cross(P_[1::4] - P_[0::4], P_[2::4] - P_[0::4]); return Mesh(P_, np.concatenate([i + [0, 1, 2], i + [0, 2, 3]]), np.repeat(norm(n), 4, 0)).set(kind=3.)
C_ = .15; CORE = join([core(-XW + C_, XW - C_, C_, G.Y_SUB - .16, -ZW + C_, ZW - C_), core(-XW + C_, XW - C_, C_, 1.70, -ZW + C_, G.BZ_ - C_), core(G.BX_ + C_, XW - C_, C_, 1.70, -ZW + C_, ZW - C_), core(-XW + C_, XW - C_, 1.6, G.TOP - .30, -ZW + C_, G.AZ_ - C_), core(G.AX_ + C_, XW - C_, 1.6, G.TOP - .30, -ZW + C_, ZW - C_)]); INN = join([INN, INB, CORE])
ALL = {'front': join(FACES), 'rest': join(REST), 'top': TOPM, 'tubes': TOW, 'net': CAGE, 'pipes': PIPE, 'inner': INN, 'nerve': NERVE}
ground = Mesh(np.array([[-9, -.02, -9], [9, -.02, -9], [9, -.02, 9], [-9, -.02, 9]], F), np.array([[0, 2, 1], [0, 3, 2]])); SC = Scene([m for k_, m in ALL.items()] + [ground]); rays = 128 if HI else 96
def dense(m, h):
    """a face with corners close enough to hold the shadows"""
    while True:
        a, b, c = (m.pos[m.idx[:, i]] for i in range(3)); L = np.stack([np.linalg.norm(b - a, axis=1), np.linalg.norm(c - b, axis=1), np.linalg.norm(a - c, axis=1)], 1); lg = L.argmax(1); big = L.max(1) > h
        if not big.any(): return m
        # (an edge is halved in both its triangles: the longest of either)
        e = np.sort(np.stack([m.idx[np.arange(len(m.idx)), lg], m.idx[np.arange(len(m.idx)), (lg + 1) % 3]], 1), 1)[big]; e = np.unique(e, axis=0); key = {tuple(q): len(m.pos) + i for i, q in enumerate(e.tolist())}; mid = lambda v: (v[e[:, 0]] + v[e[:, 1]]) / 2; T = []
        for t in m.idx.tolist():
            q = [key.get((min(t[i], t[(i + 1) % 3]), max(t[i], t[(i + 1) % 3]))) for i in range(3)]; n = sum(x is not None for x in q)
            if n == 0: T.append(t)
            elif n == 3: T += [[t[0], q[0], q[2]], [q[0], t[1], q[1]], [q[2], q[1], t[2]], [q[0], q[1], q[2]]]
            elif n == 1: i = [x is not None for x in q].index(True); T += [[t[i], q[i], t[(i + 2) % 3]], [q[i], t[(i + 1) % 3], t[(i + 2) % 3]]]
            else: i = [x is None for x in q].index(True); a, b, c = t[i], t[(i + 1) % 3], t[(i + 2) % 3]; qb, qc = q[(i + 1) % 3], q[(i + 2) % 3]; T += [[a, b, qb], [a, qb, qc], [qc, qb, c]]
        at = {k_: np.concatenate([v, mid(v)]) for k_, v in m.at.items()}; m = Mesh(np.concatenate([m.pos, mid(m.pos)]), np.array(T), np.concatenate([m.nrm, norm(mid(m.nrm))])); m.at = at
ALL['front'] = dense(ALL['front'], .12 if HI else .18); ALL['rest'] = dense(ALL['rest'], .12 if HI else .18)
for n, m in ALL.items():
    bake(m, SC, KEY, rays, reach=.30 if n in ('tubes', 'net', 'pipes', 'nerve') else .22, thick=.03); m.set(mem=SQ(m.pos), room=0.)
    if n in ('top', 'tubes'): even(m, 'ao'); even(m, 'key', 2)
    say('light', n, m.tris)
# ------------------------------------------------------------------ colours --
C = {k_: lin(v) for k_, v in dict(net='#c9302c', deep='#8e1f2a', art='#b5362f', vein='#5c2c38', lymph='#cfd8c0', nerve='#e6c79a', inner='#8c2b2d', core='#1c0507', media='#cf7462', coat='#eccab9').items()}
for n in ('front', 'rest', 'top'): ALL[n].set(col=lin('#d9877c'), gloss=.42 if n in ('front', 'rest') else .62)
TOW.set(gloss=.62)
# (the inside's surface: down which mouth a place lies and how far, how far it is from its middle, and the mouth's own number: sets/wall.js)
_, j_, d_, dp = G.air(TOPM.pos); ALL['top'].set(col=np.stack([np.clip(dp / DM, 0, 1), np.clip(d_ / .085, 0, 1), (j_ * .61803) % 1], 1).astype(F))
p = CAGE.pos; h = smoothstep(1.86, 2.5, p[:, 1])[:, None]; CAGE.set(col=C['deep'] * (1 - h) + C['net'] * h, gloss=.65)
def by(m, tab): q = np.round(m.at.pop('kind')).astype(int); m.set(col=np.stack([C[t] for t in tab])[np.clip(q, 0, len(tab) - 1)]); return m
v_ = 1 + .16 * nz(PIPE.pos, 14.)[:, None] + .12 * nz(PIPE.pos * F([4, 1, 4]), 30.)[:, None]; by(PIPE, ('art', 'vein', 'lymph', 'core', 'media', 'coat')); PIPE.at['col'] *= v_; PIPE.set(gloss=.7); dark = INN.at['kind'] > 2.5; by(INN, ('inner', 'inner', 'lymph', 'core')); INN.set(gloss=.35); INN.at['gloss'][dark] = 0; INN.at['sky'][dark] = 0; INN.at['key'][dark] = 0; INN.at['col'] = INN.at['col'] * (.35 + .65 * np.clip(INN.at['ao'], 0, 1))[:, None]; NERVE.set(col=C['nerve'] * (1 + .12 * nz(NERVE.pos, 40.)[:, None]), gloss=.5)
pic = {}
for nm, A in (('front', FR), ('rest', RS)):
    for i, c in enumerate('hez'):
        if c == 'z' or nm == 'front': pic[nm + '_' + c] = webp(A.A[i].astype(F) / (1.3 if i < 2 else 1) * 255, 84 if HI else 80)   # (only the slice is dyed)
    pic[nm + '_c'] = webp(np.sqrt(A.A[4].astype(F) * paint.LIT) * 255, 86 if HI else 82)
    d = A.A[3][::2, ::2] if HI else A.A[3]; pic[nm + '_d'] = webp(d.astype(F), 101)
for k_, a_ in zip(('cell_h', 'cell_t'), cells.paint(1024 if HI else 512)): pic[k_] = webp(a_, 90)
say({k_: round(len(v) / 1e6, 2) for k_, v in pic.items()})
share = lambda s: (G.Y_MM - G.Y_SUB - s) / (G.H - s); d70 = (G.Y_MM - G.Y_SUB - G.SHARE70 * G.H) / (1 - G.SHARE70)
pack(f"{OUT}/wallpic{'_hi' if HI else ''}.bin", {}, more=pic)
pack(f"{OUT}/wall{'_hi' if HI else ''}.bin", ALL, extra={'mouths': [[round(float(v), 3) for v in (G.CR[i, 0], G.top(*G.CR[i]), G.CR[i, 1])] for i in range(len(G.CR)) if abs(G.CR[i, 0]) < XW - .05 and abs(G.CR[i, 1]) < ZW - .05 and not G.in_a(*G.CR[i])], 'tile': cells.TILE, 'w': XW, 'd': ZW, 'h': G.H, 'ysub': G.Y_SUB, 'ymm': G.Y_MM, 'less': round(d70, 5), 'share': [round(share(0), 4), round(share(d70), 4)], 'front': [2 * XW, YT], 'step': [G.AX_, G.AZ_, G.BX_, G.BZ_], 'follicle': [*G.FOL.tolist(), *G.FR.tolist()]})
