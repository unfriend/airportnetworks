"""The liver cut open, from its own skin to our cell (sets/lv_cut.js, data/lv_cut.bin): one even cut, in plates one inside the other, each a picture of 1024 points and its heights. Every plate draws the same tissue: the
blocks, a six-sided net with a vein in each one's middle and three vessels at most corners; the cords of cells that run to that vein (lv_cell.py); in our cell the nucleus (lv_nuc.py). Lengths: micrometres.
After: Kiernan 1833 and any histology atlas (a block 1 to 1.3 mm across, its middle vein .1 mm and thin-walled, at a corner a wide thin-walled portal vein, a small thick-walled artery, a bile duct lined with cubes); a pig's
liver shows the pale borders this plain, a person's faintly: the card says so. What lies where is ours; no picture of anyone's liver is in it.
  python lv_cut.py paint 0 1 2 ..   those plates, kept in $LV_WORK        sheet 0 1 2 ..   a look at them        pack   data/lv_cut.bin and the nucleus's plates
Frame: 0 the gene that is copied, 9 mm under the liver's skin; y out of the liver; the picture's up is -z."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lv_light import *
import lv_nuc as NU, lv_cell as CE
from lv_cell import P2, smin2, big, N1, N2, N3, N4
PITCH = 1150.; VEIN = np.array([35., -365.])     # (from block to block; where our block's middle vein stands from the gene)
class Tissue:
    def __init__(s, half=31000., seed=5):
        r = rng(seed); n = int(half / PITCH) + 3; q = np.array([[(i + .5 * (j & 1)) * PITCH, j * PITCH * .866] for j in range(-n, n + 1) for i in range(-n, n + 1)]); q = q[np.argsort(np.hypot(*q.T))]; j = r.normal(size=q.shape) * 78; j[:7] *= .45; s.c = q + j + VEIN; t = s.t = cKDTree(s.c); s.rise = r.uniform(-24, 24, len(q)); s.rise[0] = 26; s.lean = r.normal(size=(len(q), 2)) * .016; s.lean[0] = 0
        from scipy.spatial import Voronoi
        v = Voronoi(s.c[np.abs(s.c).max(1) < half]).vertices; v = v[np.abs(v).max(1) < half - 500]; v = v[np.argsort(np.hypot(*(v - VEIN).T))]; k = r.uniform(size=len(v)) < .80; k[:9] = True; v = v[k]; m = len(v); s.v = v; s.vt = cKDTree(v); a = r.uniform(0, 6.283, m); s.ang = a; s.pv = r.uniform(50, 74, m); s.ha = r.uniform(19, 26, m); s.bd = r.uniform(22, 29, m); s.big = np.zeros(m)
        far = np.hypot(*v.T); f = np.flatnonzero((far > 3300)); g = f[r.permutation(len(f))][:26]; keep = []
        for i in g:
            if all(np.hypot(*(v[i] - v[k])) > 4600 for k in keep): keep.append(i)
        for i in keep: k = r.uniform(2.6, 5.2); s.pv[i] *= k; s.ha[i] *= k * .62; s.bd[i] *= k * .62; s.big[i] = 1
        s.keep = keep; w = []   # (a few large veins that carry the blood out: where a block would stand)
        for i in r.permutation(len(s.c)):
            if np.hypot(*s.c[i]) > 3000 and all(np.hypot(*(s.c[i] - q[:2])) > 5200 for q in w) and all(np.hypot(*(s.c[i] - v[k])) > 1900 for k in keep): w.append((*s.c[i], r.uniform(330, 640), r.uniform(0, 3.14), r.uniform(.68, .95)))
            if len(w) > 12: break
        s.veins = np.array(w + [(-11900., -5200., 1450., .5, .74), (8200., 10600., 1050., 2.2, .80)])   # (and two of the liver's great veins, in the window's side)
    def warp(s, x, z): return x + 34 * N1(P2(x / 330, z / 330, 1)) + 10 * N1(P2(x / 90, z / 90, 8)), z + 34 * N1(P2(x / 330, z / 330, 21)) + 10 * N1(P2(x / 90, z / 90, 28))
    def middle(s, x, z): X, Z = s.warp(x, z); _, i = s.t.query(np.stack([X.ravel(), Z.ravel()], 1), workers=3); q = s.c[i]; return q[:, 0].reshape(x.shape), q[:, 1].reshape(x.shape)
    def blocks(s, x, z):
        """which block, how far from its edge, how far from its vein (um), and the nearest corner's three vessels: how far outside each"""
        X, Z = s.warp(x, z); p = np.stack([X.ravel(), Z.ravel()], 1); d, i = s.t.query(p, k=2, workers=3); a, b = s.c[i[:, 0]], s.c[i[:, 1]]; e = (d[:, 1] ** 2 - d[:, 0] ** 2) / (2 * np.linalg.norm(a - b, axis=1)); _, j = s.vt.query(p, workers=3); q = p - s.v[j]; ca, sa = np.cos(s.ang[j]), np.sin(s.ang[j]); u = q[:, 0] * ca + q[:, 1] * sa; w = -q[:, 0] * sa + q[:, 1] * ca; pv, ha, bd = s.pv[j], s.ha[j], s.bd[j]; n = N2(P2(X.ravel() / 70, Z.ravel() / 70)) * .12 + 1; W = lambda q: q.reshape(x.shape)
        A = np.hypot((u + .34 * pv) / 1.18, w * 1.12) / n - pv; h = np.hypot(u - pv * 1.02 - ha * .9, w - ha * .55) - ha; k = np.hypot(u - pv * .62 - bd * .5, w + pv * .80 + bd * .55) - bd * n; T = np.minimum(np.minimum(A - 20, h - 26), k - 24) ; return dict(id=W(i[:, 0]), e=W(e), r=W(d[:, 0]), pv=W(A), ha=W(h), bd=W(k), t=W(T), k=W(pv / 62), dx=W(p[:, 0] - a[:, 0]), dz=W(p[:, 1] - a[:, 1]), at=W(j))
# the colours: a cell's stuff at the edge of a block, and round its middle vein; the pale stuff of the borders and the walls; blood
EDGE, MIDDLE, PALE, WALLC, BLOOD, BILE = C_('#7d4431'), C_('#5a261b'), C_('#c49a82'), C_('#cfa48e'), C_('#5c1411'), C_('#8d9a3c')
def ground(p, T, C=None):
    """the tissue as broad as the plate shows it: heights and colours without the cells"""
    s = 4; x, z = p.x[::s, ::s], p.z[::s, ::s]; B = T.blocks(x, z); n = p.n; up = lambda a: ndimage.zoom(np.pad(a, ((0, 1), (0, 1)), mode='edge'), s, order=1, grid_mode=True, mode='nearest')[:n, :n].astype(F); near = p.um * SS
    o = {k: up(B[k]) for k in ('e', 'r', 'pv', 'ha', 'bd', 't', 'k')}; ri = T.rise[B['id']] + 1000 * 0 + (B['dx'] * T.lean[B['id'], 0] + B['dz'] * T.lean[B['id'], 1]); o['rise'] = up(ri); return o
def tissue(p, T, C=None, cells=None):
    g = ground(p, T); x, z = p.x, p.z; um = p.um; e, r = g['e'], g['r']; zone = smoothstep(90, 520, r) * .75 + .25 * smoothstep(300, 30, e); nn = N1.fbm(P2(x / 260, z / 260, 3)[::4, ::4], 1, 3); nn = ndimage.zoom(nn, 4, order=1)[:p.n, :p.n]; alb = mixc(np.broadcast_to(MIDDLE, (*x.shape, 3)), np.broadcast_to(EDGE, (*x.shape, 3)), zone + .35 * nn).astype(F); lift = smoothstep(215, 460, np.maximum(np.abs(x), np.abs(z))); g['rise'] = g['rise'] * lift; h = g['rise'] + (26 * (1 - np.clip(r / 620, 0, 1.2) ** 2) - 20) * lift;   # (level round our cell, for the finer plates that lie there)
    wet = np.full(x.shape, .42, F)
    # the cords, from where they are to be told apart
    if C is not None:
        s = 1 if um > 1 else 4 if um > .1 else 8; gap = big(lambda a, b: C.gap(a, b), x, z, s).astype(F); w = 1.2 + um * .7; k = smoothstep(-w, w, gap); f = float(smoothstep(5.2, 2.6, um)); alb = mixc(alb, BLOOD * (.75 + .35 * smoothstep(6, 0, gap))[..., None], k * f * .92); h = h + f * (np.where(gap < 0, 2.2 * smoothstep(0, -9, gap), -9 * smoothstep(0, 4, gap))); wet = wet + .25 * k * f
        if cells is not None: h, alb, wet = CE.plain(p, cells, gap, h, alb, wet, (.78 + .30 * zone + .3 * nn)[..., None] * np.array([1.04, .98, .96], F))
    else: k = N2(P2(x / 30, z / 30)) * .16; alb = alb * (1 + k)[..., None]
    # the borders: a thin pale seam in a groove, wider towards a corner; round the vessels at a corner pale stuff
    sw = 5.5 + 7 * smoothstep(260, 40, g['t']) + .6 * um; seam = smoothstep(sw * 1.5, sw * .5, e + 3 * nn) ; tr = smoothstep(6, -8, g['t'] + 9 * nn); pale = np.maximum(seam * .85, tr); fib = .5 + .5 * N3(P2(x / 7, z / 7)); alb = mixc(alb, PALE * (.72 + .38 * fib)[..., None], pale); h = h * (1 - tr) + (g['rise'] * .3 - 4) * tr - 13 * smoothstep(34, 4, e) * (1 - tr); wet = wet * (1 - pale) + .30 * pale
    # what is hollow: its wall, its way down, what is in it
    def tube(d, R, wall, deep, col, inner, rim=4., blood=True):
        nonlocal h, alb, wet
        w = smoothstep(wall + .8 * um, wall - .8 * um, d); hole = smoothstep(.6 * um, -.6 * um, d); alb = mixc(alb, np.broadcast_to(col, alb.shape), w); h = h * (1 - w) + rim * w; c = np.clip(-d / np.maximum(R, 1), 0, 1); dn = np.clip(-d / (wall * 1.2 + 6), 0, 1); a = mixc(np.broadcast_to(inner, alb.shape), BLOOD * (.34 if blood else 1.), smoothstep(.15, .85, dn) if blood else 0 * dn); alb = mixc(alb, a, hole); h = np.where(d < 0, rim - deep * R * np.sqrt(np.clip(1 - (1 - c) ** 2, 0, 1)), h); wet = wet * (1 - w) + (.35 + .35 * hole) * w
    R0 = 46 * (1 + .1 * nn); cv = r - R0; tube(cv, R0, 7., 1.7, WALLC * .86, C_('#b8604c'))
    k = g['k']; tube(g['pv'], 62 * k, 7 * np.sqrt(k), 1.7, WALLC * .95, C_('#c0705a')); tube(g['ha'] + 6 * np.sqrt(k), 16 * k, 13 * np.sqrt(k), 1.5, C_('#e79a86'), C_('#c4473c')); tube(g['bd'] + 11 * np.sqrt(k), 13 * k, 11.5 * np.sqrt(k), 1.0, C_('#c7bd74'), BILE * .55, blood=False)
    for (vx, vz, R, a, q) in T.veins:
        if max(abs(vx - p.at[0]), abs(vz - p.at[1])) > p.w / 2 + 6500: continue
        u = (x - vx) * np.cos(a) + (z - vz) * np.sin(a); v = -(x - vx) * np.sin(a) + (z - vz) * np.cos(a); d = np.hypot(u, v / q) * (1 + .05 * nn) - R; tube(d, R, max(34., .085 * R), 1.3, WALLC * .9, C_('#a9543f'))
    p.h, p.alb, p.wet = h.astype(F), np.clip(alb, 0, 1).astype(F), np.clip(wet, 0, 1).astype(F); return p
# where the window lies on the two figures' livers (data/organs_fine.bin, src/models/fit.json): our cell, metres from the way's place in the figure's frame, and which way the liver's skin faces over it: the same numbers in src/ways/liver.js and src/wings/liver.js
CELL, OUTW = (.0009, .0134, -.0032), norm(np.array([-.277, .060, .959]))
# ------------------------------------------------------------------ the whole face, from a hand's breadth --
CREASE = ((.80, -.22, -.9755, 21000.), (.62, .97, .2431, 31000.), (.60, -.98, .199, 38000.))     # (a wedge: the knife went in flat, and met a second, steeper cut from above; to the right and the left it comes out at a slant. How steep, which way, from where on, um. sets/organs.js has the same, SLAB)
def slab(x, z): q = np.stack([k * (x * a + z * b - c) for k, a, b, c in CREASE]); q = .5 * (q + np.sqrt(q * q + 350. ** 2)) - 350. ** 2 / np.sqrt(q * q + 4 * 350. ** 2) * .25; return np.maximum(0, q.max(0)).astype(F)
# the vessels the knife laid open along their length, in the outer face only: points and how wide, mm. v: a vein that leaves the liver, thin-walled, smooth; p: a branch of the portal vein, in its pale sleeve with an artery and a bile duct
TREE = [('v', [(74, -45, 3.6), (54, -36, 3.3), (38, -28, 3.0), (22, -20, 2.5), (6, -15.5, 1.9), (-9, -15, 1.35), (-23, -9, .8), (-31, -1, .35)]), ('v', [(24, -21, 1.5), (27, -30, 1.0), (33, -40, .5)]), ('v', [(5, -15.5, 1.3), (1, -24, .9), (-2, -34, .4)]), ('v', [(-9, -15, .95), (-17, -22, .6), (-22, -30, .3)]), ('v', [(-13, -13.5, .8), (-17, -5, .5), (-16, 3, .25)]), ('v', [(13, -17.5, .9), (17, -9, .55), (16, -2, .25)]),
  ('p', [(76, -4, 3.0), (56, 3, 2.7), (43, 8, 2.4), (30, 11, 1.9), (18, 16, 1.5), (8, 25, 1.05), (-3, 31, .7), (-13, 41, .3)]), ('p', [(31, 11, 1.25), (29, 21, .85), (34, 32, .45), (33, 41, .25)]), ('p', [(42, 8, 1.2), (41, -3, .75), (36, -12, .35)]), ('p', [(9, 24, .8), (15, 33, .5), (14, 43, .25)]), ('p', [(-3, 31, .55), (-14, 27, .42), (-25, 30, .22)])]
def runs(pts, k=60):
    """a smooth way through the points, um: where it goes, how wide it is there, and how far over or under the face its middle lies (so a vessel comes up into the cut, is open for a while and goes down again)"""
    from scipy.interpolate import PchipInterpolator, CubicSpline
    a = np.array(pts, float) * 1000; l = np.r_[0, np.cumsum(np.hypot(*np.diff(a[:, :2], axis=0).T))]; t = np.linspace(0, l[-1], max(8, int(l[-1] / k))); q = np.c_[CubicSpline(l, a[:, :2])(t), PchipInterpolator(l, a[:, 2])(t), 0 * t]; n = len(q); g = rng(len(pts) * 7 + int(abs(a[0, 0]) + 3 * abs(a[-1, 1])))
    w = np.stack([ndimage.gaussian_filter1d(g.normal(size=n + 400), s / k, mode='nearest')[200:-200] for s in (1400, 1400, 900, 3400)], 1); w = w / (w.std(0) + 1e-9) if n > 60 else w * 0; q[:, :2] += w[:, :2] * 330 * np.sin(np.pi * np.linspace(0, 1, n))[:, None]; q[:, 2] *= 1 + .13 * w[:, 2]; u = t / l[-1]; q[:, 3] = q[:, 2] * (.70 * w[:, 3] + 1.5 * smoothstep(.80, 1., u)); return q
def face(p, T, show_):
    """a plate of the outer face: what the small blocks look like from there (show_: how much of their pattern, 0 to 1), the liver's own mottle over it, and the vessels"""
    x, z, um = p.x, p.z, p.um; z8 = lambda s, k, o, f=4: ndimage.zoom(N1.fbm(P2(x / s, z / s, k)[::f, ::f], 1, o), f, order=1)[:p.n, :p.n]
    g = 1100 / um; soft = lambda a: ndimage.gaussian_filter(a, g, mode='nearest'); q = np.full(x.shape, show_, F)
    for i in T.keep: q = np.maximum(q, smoothstep(1.5, 1.15, np.hypot(x - T.v[i, 0], z - T.v[i, 1]) / (T.pv[i] * 1.5 + 90)))     # (the large vessels the blocks' own net has keep their edges)
    for c in range(3): p.alb[..., c] = soft(p.alb[..., c]) * (1 - q) + p.alb[..., c] * q
    p.h = soft(p.h) * (1 - q) + p.h * q; v1, v2, v3 = z8(9000, 3, 3, 8), z8(2300, 13, 3), z8(520, 23, 2); m = (.20 * v1 + .22 * v2 + .17 * v3)[..., None]; p.alb = p.alb * (1 + m * (1 - .55 * show_)) * (1 + np.array([.02, .10, .06]) * np.clip(v2 + .6 * v1, -1, 1)[..., None]); p.h = p.h + 130 * v1 + 46 * v2 + 16 * v3
    # the knife's own fine drag over it
    k = z8(300, 33, 2); d = np.sin((x * .32 + z * .95) / 260. + 2.2 * v1 + .8 * k); p.h = p.h + 5. * d * smoothstep(-.2, .6, v2); h, alb, wet = p.h, p.alb, p.wet
    def laid(d, R, wall, deep, sleeve, inner, dark):
        nonlocal h, alb, wet
        e = .7 * um; w = smoothstep(wall + e, wall - e, d); hole = smoothstep(e, -e, d); c = np.clip(-d / np.maximum(R, 1), 0, 1); alb = mixc(alb, sleeve, w); h = h * (1 - w) + 20 * w; a = mixc(inner, np.broadcast_to(C_(dark), alb.shape), smoothstep(.10, .95, c) * .55); alb = mixc(alb, a, hole); h = np.where(d < 0, 20 - deep * R * np.sqrt(np.clip(1 - (1 - c) ** 2, 0, 1)), h); wet = wet * (1 - w) + (.40 + .45 * hole) * w
    half = p.w / 2 + 6000; s = 4; X, Z = x[::s, ::s], z[::s, ::s]; up = lambda a: ndimage.zoom(np.pad(a, ((0, 1), (0, 1)), mode='edge'), s, order=1, grid_mode=True, mode='nearest')[:p.n, :p.n].astype(F); tint = (1 + .10 * v2 + .08 * v3)[..., None]
    pts = np.stack([X.ravel(), Z.ravel()], 1); own = np.zeros(x.shape, F)
    for kind in 'pv':
        H_, E_ = np.zeros(X.shape), np.full(X.shape, -9e3)     # (how deep the vessel lies open there, and how far inside its edge a place is)
        for q in [runs(a) for t, a in TREE if t == kind]:
            if (np.abs(q[:, :2]).max(1) < half).sum() < 3: continue
            d, i = cKDTree(q[:, :2]).query(pts, workers=3); R, o = q[i, 2], q[i, 3]; e = np.sqrt(np.maximum(R * R - o * o, 0)); e = np.where(np.abs(o) < R, e, -2 * (np.abs(o) - R)) - d; E_ = np.maximum(E_, e.reshape(X.shape)); H_ = np.maximum(H_, (np.sqrt(np.maximum(R * R - d * d, 0)) - o).reshape(X.shape))
        if E_.max() < 0: continue
        E_ = ndimage.gaussian_filter(E_, 1.); H_ = ndimage.gaussian_filter(np.maximum(H_, 0), 1.); d = -up(E_) + 70 * v3 + 35 * k; deep = np.maximum(up(H_), 0) * smoothstep(60, -160, d); e = .7 * um; wall = 190. if kind == 'p' else 75.; w = smoothstep(wall + e, wall - e, d) * (d > -9e2 * 9); hole = smoothstep(e, -e, d)
        sleeve, inner = (C_('#8e5d49'), C_('#925044')) if kind == 'p' else (C_('#7d4636'), C_('#7e3a30')); streak = (1 + .20 * v3 + .12 * k)[..., None]; c = smoothstep(150, 2600, deep); alb = mixc(alb, sleeve * tint, w * (.85 if kind == 'p' else .7)); alb = mixc(alb, mixc(inner * streak, np.broadcast_to(C_('#4a1612'), alb.shape), .55 * c), hole); h = h * (1 - w) + 14 * w; h = np.where(d < 0, 14 - .80 * deep, h); wet = wet * (1 - w) + (.40 + .45 * hole) * w; own = np.maximum(own, smoothstep(900, 300, d))
    # and those cut across: a dark mouth each, a third of them in a pale sleeve
    r = rng(77); M = [(*v, False) for v in the().own]; LINE = np.concatenate([runs(a)[::12, :3] for t, a in TREE])
    while len(M) < 235:
        c = r.uniform(-64000, 64000, 2); R = float(np.clip(190 * r.pareto(1.7) + 170, 170, 1500))
        if np.abs(c).max() > 4300 and (np.abs(c).max() > 12500 or R < 420) and all(np.hypot(c[0] - a, c[1] - b) > 1.3 * w + R + 700 for a, b, w in LINE) and all(np.hypot(*(c - m[:2])) > 1500 + 2.2 * (R + m[2]) for m in M) and all(np.hypot(*(c - q)) > 1600 + R for q in the().v[the().keep]): M.append((*c, R, r.uniform(0, 3.14), r.uniform(.55, .96), r.uniform() < .36))
    for (cx, cz, R, a, b, pale) in M:
        if max(abs(cx), abs(cz)) > p.w / 2 + 3 * R: continue
        k = int(3.2 * R / um) + 8; u, v = p.on(cx, cz); y0, y1, x0, x1 = max(0, int(v) - k), min(p.n, int(v) + k), max(0, int(u) - k), min(p.n, int(u) + k)
        if y1 <= y0 or x1 <= x0: continue
        S = np.s_[y0:y1, x0:x1]; dx, dz = x[S] - cx, z[S] - cz; u = dx * np.cos(a) + dz * np.sin(a); v = -dx * np.sin(a) + dz * np.cos(a); d = (np.hypot(u, v / b) - R) * b ** .5 + .08 * R * v3[S]; keep_ = (h, alb, wet); h, alb, wet = h[S].copy(), alb[S].copy(), wet[S].copy(); laid(d, R, (50 + .20 * R) if pale else (30 + .05 * R), 1.25, (C_('#96654f') if pale else C_('#7d4636')) * tint[S], C_('#74332a') * tint[S], '#260807'); a_ = (h, alb, wet); h, alb, wet = keep_; h[S], alb[S], wet[S] = a_
    p.h, p.alb, p.wet = (h + slab(x, z)).astype(F), np.clip(alb, 0, 1).astype(F), np.clip(wet, 0, 1).astype(F); return p
def ways(C, half=78.):
    """the red cells in the channels near our cell: rows of places, each cell going on to the next one's. A row a stretch of channel between two forks"""
    from skimage.morphology import skeletonize
    um = .5; n = int(2 * half / um); g = (np.arange(n) + .5) * um - half; X, Z = np.meshgrid(g, g); G = C.gap(X, Z); S = skeletonize(G > 1.4); deg = ndimage.convolve(S.astype(int), np.ones((3, 3), int), mode='constant') * S; fork = ndimage.binary_dilation(deg > 3, np.ones((3, 3))); L, m = ndimage.label(S & ~fork, np.ones((3, 3))); r = rng(31); out = []
    for i in range(1, m + 1):
        v, u = np.nonzero(L == i)
        if len(v) < 24: continue
        P = np.stack([g[u], g[v]], 1); d = np.linalg.norm(P[:, None] - P[None], axis=2); near = (d < 1.2 * um * 1.42).sum(1); o = [int(np.argmin(near))]; left = np.ones(len(P), bool); left[o[0]] = False
        while left.any():
            q = np.where(left, d[o[-1]], 9e9); j = int(np.argmin(q))
            if q[j] > 3: break
            o.append(j); left[j] = False
        Y = P[o]; Y = ndimage.gaussian_filter1d(Y, 7, axis=0, mode='nearest'); l = np.r_[0, np.cumsum(np.linalg.norm(np.diff(Y, axis=0), axis=1))]
        if l[-1] < 13: continue
        k = max(1, int(l[-1] / 7.6)); t = np.clip(np.arange(k + 1) * l[-1] / k + np.r_[0, r.uniform(-1.6, 1.6, k - 1), 0], 0, l[-1]); C3 = np.stack([np.interp(t, l, Y[:, 0]), r.uniform(-4.4, -2.6, k + 1), np.interp(t, l, Y[:, 1])], 1); T = np.gradient(C3, axis=0) if k > 1 else np.repeat((C3[1] - C3[0])[None], 2, 0); A = norm(np.cross(norm(T), [0, 1, 0]) * r.uniform(-.5, .5, (k + 1, 1)) + norm(T) * r.uniform(.2, .8, (k + 1, 1)) + np.array([0, 1., 0]) * r.uniform(.45, 1., (k + 1, 1)) + r.normal(size=(k + 1, 3)) * .2); size = r.uniform(.90, 1.03, k + 1); size[0] = size[-1] = 0.
        for j in range(k): out.append(np.r_[C3[j], size[j], C3[j + 1], size[j + 1], T[j], T[j + 1], A[j], A[j + 1]])
    W = np.array(out, np.float32); say('ways', m, 'red cells', len(W)); return W
T_ = None
def the():
    global T_
    T_ = T_ or Tissue(); return T_

def world(): T = the(); C = CE.Cords(T); return T, C, CE.Cells(C)
SHOW = {0: .08, 1: .15, 2: .36}     # (how plain the blocks are on the outer plates: in a person one hardly sees them from there; the net of them comes out as one goes nearer)
def draw(k):
    p = Plate(WIDE[k]); u = p.um; fine = WIDE[k] < 7200; T, C, cells = world() if fine else (the(), None, None)
    if k in SHOW: T.own, T.veins = (T.veins, np.zeros((0, 5))) if len(T.veins) else (T.own, T.veins)     # (the large ones are drawn with the others, in face)
    if k == 0: far = Tissue(76000., 6); far.keep = []; far.veins = T.veins; tissue(p, far)
    else: tissue(p, T, C if u * SS < 7.5 else None, cells if WIDE[k] < 2900 else None)
    if k in SHOW: face(p, T if k else far, SHOW[k])
    if WIDE[k] < 410:
        W = CE.Inside(C, cells); h, alb, wet, inc = CE.cellular(p, W, p.h, p.alb, p.wet); p.h, p.alb, p.wet = h.astype(F), np.clip(alb, 0, 1).astype(F), wet.astype(F)
        if u < .02: h, alb, wet, s = NU.nucleus(p); p.h = (p.h * (1 - s) + h * s).astype(F); p.alb = mixc(p.alb, alb, s).astype(F); p.wet = (p.wet * (1 - s) + wet * s).astype(F)
    near, wide, bl = (max(6, 9 * u), max(60, 60 * u), 2.) if u > .25 else (1.0, 6., .25) if u > .05 else (.35, 2.4, .10) if u > .02 else (.16, 1.1, .05) if u > .006 else (.07, .4, .02) if u > .003 else (.02, .25, .006); light(p, near, wide, bleed=bl); return p
Q = {0: (72, 56, 1280), 1: (64, 50, 1024), 2: (60, 50, 768), 3: (56, 50, 1024), 4: (56, 50, 1024), 5: (56, 50, 1024), 6: (54, 48, 1024), 7: (54, 48, 1024), 8: (54, 48, 1024), 9: (54, 48, 1024), 10: (54, 46, 1024), 11: (54, 46, 1024), 12: (54, 46, 1024), 13: (56, 48, 1024)}
def written():
    T, C, _ = world(); im, arr, meta = packed(range(0, 10), Q); W = ways(C); arr['ways'] = np.round(np.c_[W[:, :3] * 100, W[:, 3:4] * 1000, W[:, 4:7] * 100, W[:, 7:8] * 1000, W[:, 8:14] * 1000, W[:, 14:20] * 10000]).astype(np.int16).ravel()
    W2 = CE.Inside(C, None).O; W2 = W2[(W2[:, 7] == 3) & (W2[:, 8] < .62)]; q = W2[np.argmin(np.hypot(W2[:, 0] - 4.6, W2[:, 1] - 2.6))]; v = T.v[np.argmin(np.hypot(*(T.v - np.array([60., 330.])).T))]; g = np.arange(-190., 190., 2.); X, Z = np.meshgrid(v[0] + g, v[1] + g); B = T.blocks(X, Z); low = lambda k: np.unravel_index(np.argmin(np.where(np.hypot(X - v[0], Z - v[1]) < 185, B[k], 9e9)), X.shape); say('the corner', v)
    names = {k: [round(float(X[low(k)]), 1), 2., round(float(Z[low(k)]), 1)] for k in ('pv', 'ha', 'bd')}; names['power'] = [round(float(q[0]), 2), .08, round(float(q[1]), 2)]
    film(data_file(__file__, 'lv_cut'), arrays=arr, images=im, meta={'net': NET, 'plates': meta, 'ways': len(W), 'names': names})
    im, arr, meta = packed(range(10, LAST + 1), Q); film(data_file(__file__, 'mol_nuc'), arrays=arr, images=im, meta={'net': NET, 'plates': meta, 'names': NU.names()})
def fronted(n=4):
    """only the outer plates made anew, put before the inner ones as they lie in the file (python lv_cut.py front)"""
    f = os.path.join(HERE, '../../data/lv_cut.bin'); d = gzip.decompress(open(f, 'rb').read()); m = struct.unpack('<I', d[4:8])[0]; H = json.loads(d[8:8 + m]); at = (8 + m + 3) // 4 * 4; M = H['meta']; was = len(M['plates']) - 10; im, arr, meta = packed(range(0, n), Q); T = {'u8': np.uint8, 's8': np.int8, 'u16': np.uint16, 's16': np.int16}
    for k in range(n, 10):
        for c in 'cn': o, l = H['images'][f'{c}{k + was}'][:2]; im[f'{c}{k}'] = d[at + o:at + o + l]
        o, l, t = H['arrays'][f'h{k + was}']; arr[f'h{k}'] = np.frombuffer(d, T[t], l, at + o).copy(); meta.append({**M['plates'][k + was], 'k': k})
    o, l, t = H['arrays']['ways']; arr['ways'] = np.frombuffer(d, T[t], l, at + o).copy(); film(data_file(__file__, 'lv_cut'), arrays=arr, images=im, meta={'net': NET, 'plates': meta, 'ways': M['ways'], 'names': M['names']})
def finest():
    """only the nucleus's two finest plates made anew (1.3 and .5 um: nothing but the thread on its spools), hung into the coarser ones as they lie in the file (python lv_nuc.py grow; python lv_cut.py finest)"""
    f = os.path.join(HERE, '../../data/mol_nuc.bin'); d = gzip.decompress(open(f, 'rb').read()); m = struct.unpack('<I', d[4:8])[0]; H = json.loads(d[8:8 + m]); at = (8 + m + 3) // 4 * 4; M = H['meta']; P = M['plates']; im, arr, meta = {}, {}, P[:2]; n = M['net']
    for q in P[:2]:
        for c in 'cn': o, l = H['images'][f"{c}{q['k']}"][:2]; im[f"{c}{q['k']}"] = d[at + o:at + o + l]
        o, l, t = H['arrays'][f"h{q['k']}"]; arr[f"h{q['k']}"] = np.frombuffer(d, np.uint16, l, at + o).copy()
    k0, name = WIDE.index(P[1]['w']), P[1]['k']; v = np.cumsum(np.cumsum(arr[f'h{name}'].reshape(n, n).astype(np.int64), axis=1), axis=0) & 65535; np.save(f'{WORK}/net{k0}.npy', P[1]['lo'] + (P[1]['hi'] - P[1]['lo']) * v / 65535.); c = np.asarray(Image.open(io.BytesIO(im[f'c{name}'])).convert('RGB')) / 255.; np.save(f'{WORK}/tone{k0}.npy', (c * c * 1.55).astype(np.float32))
    for k in (k0 + 1, k0 + 2): p = Plate(WIDE[k]); h, alb, wet, s = NU.nucleus(p); p.h, p.alb, p.wet = h.astype(F), np.clip(alb, 0, 1).astype(F), wet.astype(F); light(p, .012, .16, bleed=.003); keep(p, k); show(p, f't{k}')
    i2, a2, m2 = packed([k0 + 1, k0 + 2], Q)
    for q in m2: new = name + q['k'] - k0; im[f'c{new}'] = i2[f"c{q['k']}"]; im[f'n{new}'] = i2[f"n{q['k']}"]; arr[f'h{new}'] = a2[f"h{q['k']}"]; meta = meta + [{**q, 'k': new}]
    film(data_file(__file__, 'mol_nuc'), arrays=arr, images=im, meta={'net': n, 'plates': meta, 'names': M['names']})
def main(a):
    if a[0] == 'finest': finest()
    if a[0] == 'front': fronted()
    if a[0] == 'try': [show(draw(int(k)), f't{k}') or say('drawn', k, WIDE[int(k)]) for k in a[1:]]
    if a[0] == 'paint':
        for k in a[1:]: p = draw(int(k)); keep(p, int(k)); show(p, f't{k}'); say('painted', k, WIDE[int(k)])
    if a[0] == "pack": written()
if __name__ == '__main__': main(sys.argv[1:])
