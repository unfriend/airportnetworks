"""Liver cells cut across (data/lv_cut.bin, the plates from 400 um down to 3.4 um): which cell lies where between the blood's channels, and what fills each one, all where it lies in every plate.
After micrographs and textbook numbers of rat and human liver (Weibel and others 1969, Blouin and others 1977: power stations a fifth of a cell's room, a thousand and more in each; rough endoplasmic reticulum in stacks
that wrap round them; glycogen in rosettes of .1 um in fields of their own; bile channels about 1 um wide where two cells meet; the wall of the blood's channels thin, full of holes, a gap behind it full of fingers).
Looked at, not copied: the Wellcome Collection's micrographs of liver, kidney and pancreas cells. Where each lies is ours.
  python lv_cell.py world        the cells and what is in them within 230 um of ours, kept in $LV_WORK
Frame: micrometres, 0 the gene that is copied, y out of the cut, the picture's up is -z."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lv_light import *
import lv_nuc as NU
WL = 35.; WA = 62.     # (from one cord's middle to the next; how far apart the ways across are)
N1, N2, N3, N4 = Noise(51), Noise(52), Noise(53), Noise(54)
P2 = lambda x, z, y=0.: np.stack([x, np.full_like(x, y), z], -1).astype(F)
# ------------------------------------------------------------------ the cords --
@par
def waves_(px, pz, X, Z, KX, KZ, PH, S, start, items, lo0, lo1, step, n0, n1, sa, sb, CO, SI):
    """many small waves, each with a place, a way and a phase of its own, summed at each point: stripes that run as they are told, and part and join where they must"""
    for i in nb.prange(len(px)):
        a = int((px[i] - lo0) / step); b = int((pz[i] - lo1) / step); c = 0.; s = 0.
        for u in range(max(a - 1, 0), min(a + 2, n0)):
            for v in range(max(b - 1, 0), min(b + 2, n1)):
                for q in range(start[u * n1 + v], start[u * n1 + v + 1]):
                    j = items[q]; dx = px[i] - X[j]; dz = pz[i] - Z[j]; k = np.sqrt(KX[j] ** 2 + KZ[j] ** 2); e = (dx * KX[j] + dz * KZ[j]) / k; f = (-dx * KZ[j] + dz * KX[j]) / k; w = np.exp(-(e * e / (sa * sa) + f * f / (sb * sb)))
                    if w < 1e-3: continue
                    p = dx * KX[j] + dz * KZ[j] + PH[j]; c += w * np.cos(p); s += w * np.sin(p)
        CO[i] = c; SI[i] = s
@jit
def agree_(X, Z, KX, KZ, PH, S, start, items, lo0, lo1, step, n0, n1, sa, sb, turns):
    """each wave takes the phase its neighbours have at its place: few breaks are left"""
    n = len(X); order = np.random.permutation(n)
    for t in range(turns):
        for i in order:
            a = int((X[i] - lo0) / step); b = int((Z[i] - lo1) / step); c = 0.; s = 0.; ki = np.sqrt(KX[i] ** 2 + KZ[i] ** 2)
            for u in range(max(a - 1, 0), min(a + 2, n0)):
                for v in range(max(b - 1, 0), min(b + 2, n1)):
                    for q in range(start[u * n1 + v], start[u * n1 + v + 1]):
                        j = items[q]
                        if j == i: continue
                        dx = X[i] - X[j]; dz = Z[i] - Z[j]; k = np.sqrt(KX[j] ** 2 + KZ[j] ** 2); e = (dx * KX[j] + dz * KZ[j]) / k; f = (-dx * KZ[j] + dz * KX[j]) / k; w = np.exp(-(e * e / (sa * sa) + f * f / (sb * sb)))
                        if w < 1e-3: continue
                        d = (KX[i] * KX[j] + KZ[i] * KZ[j]) / (k * ki); g = 1. if d >= 0 else -1.; p = g * (dx * KX[j] + dz * KZ[j] + PH[j]); w *= d * d; c += w * np.cos(p); s += w * np.sin(p)
            PH[i] = np.arctan2(s, c)
class Waves:
    def __init__(s, half, step, way, length, seed, sa, sb):
        """waves within +-half, one every `step`; way(P) gives the unit way the wave runs at each"""
        r = rng(seed); n = int(2 * half / step); g = (np.arange(n) + .5) * step - half; X, Z = np.meshgrid(g, g); X = (X + r.uniform(-.45, .45, X.shape) * step).ravel(); Z = (Z + r.uniform(-.45, .45, Z.shape) * step).ravel(); k = way(X, Z); L = 2 * np.pi / length * r.uniform(.94, 1.06, len(X)); s.a = [X, Z, k[0] * L, k[1] * L, r.uniform(0, 6.283, len(X))]; s.sa, s.sb = sa, sb; s.step = 2.7 * max(sa, sb); s.lo = -half - 1; s.n = int(2 * (half + 1) / s.step) + 1; c = ((X - s.lo) / s.step).astype(int) * s.n + ((Z - s.lo) / s.step).astype(int); o = np.argsort(c, kind='stable'); s.items = o.astype(np.int64); s.start = np.searchsorted(c[o], np.arange(s.n * s.n + 1)).astype(np.int64); agree_(*s.a, s.a[0], s.start, s.items, s.lo, s.lo, s.step, s.n, s.n, sa, sb, 14)
    def __call__(s, x, z):
        c = np.zeros(x.size); q = np.zeros(x.size); waves_(x.ravel().astype(float), z.ravel().astype(float), *s.a, s.a[0], s.start, s.items, s.lo, s.lo, s.step, s.n, s.n, s.sa, s.sb, c, q); return c.reshape(x.shape), q.reshape(x.shape)
def smin2(a, b, k): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h)
OWN = np.array([-.4, .2])     # (our cell's middle, um)
class Cords:
    """the plates of cells and the blood's ways between them, the same for every plate. TI: the tissue (lv_cut.py): where the middle vein is, where the block's edge"""
    def __init__(s, TI, half=3700., name='waves'):
        f = f'{WORK}/{name}.pkl'; import pickle
        if os.path.exists(f): s.A, s.B = pickle.load(open(f, 'rb')); return
        def out(x, z): c = TI.middle(x, z); d = np.hypot(x - c[0], z - c[1]) + 1e-6; w = .55 * N1(P2(x / 240, z / 240, 5)); a = np.arctan2(z - c[1], x - c[0]) + w; return np.cos(a), np.sin(a)
        s.A = Waves(half, 21., lambda x, z: (lambda q: (-q[1], q[0]))(out(x, z)), WL, 61, 33., 62.); s.B = Waves(half, 34., out, WA, 62, 48., 52.); o = OWN[:, None]
        for w in (s.A, s.B): c, q = w(o[0], o[1]); w.a[4] = w.a[4] - np.arctan2(q, c)[0]
        pickle.dump((s.A, s.B), open(f, 'wb')); say('waves', len(s.A.items), len(s.B.items))
    def gap(s, x, z):
        """how far out of the nearest cord's cells (um, plus: in the blood's way)"""
        X = x + 5 * N3(P2(x / 38, z / 38, 7)); Z = z + 5 * N3(P2(x / 38, z / 38, 17)); c, q = s.A(X, Z); a = np.abs(np.arctan2(q, c)); c, q = s.B(X, Z); b = np.abs(np.arctan2(q, c)); n = N2(P2(x / 48, z / 48)); m = N2(P2(x / 85, z / 85, 30)); g = 4.5 + 2.2 * n - (np.pi - a) * WL / 6.283; h = 3.7 + 1.6 * n - (np.pi - b) * WA / 6.283 - 7 * smoothstep(.06, -.10, m); return -smin2(-g, -h, 6.)
def big(f, x, z, s):
    """f at every s-th point, brought up"""
    a = f(x[::s, ::s], z[::s, ::s]); n = x.shape[0]; up = lambda q: ndimage.zoom(np.pad(q, ((0, 1), (0, 1)), mode='edge'), s, order=1, grid_mode=True, mode='nearest')[:n, :n] if s > 1 else q; return up(a) if not isinstance(a, tuple) else tuple(up(q) for q in a)
# ------------------------------------------------------------------ the cells --
@jit
def strew_(G, X, Z, r, um, lo, order, keepx, keepz, n0, first):
    """seeds on the cords' middle lines, none nearer than r to another"""
    m = n0; q = r * r; c = r; w = int(2 * -lo / c) + 2; B = np.full((w, w, 6), -1, np.int32)
    for i in range(n0):
        a = int((keepx[i] - lo) / c); b = int((keepz[i] - lo) / c); B[a, b, 0] = i
    for i in order:
        x, z = X[i], Z[i]; a = int((x - lo) / c); b = int((z - lo) / c); ok = True
        for u in range(max(a - 1, 0), min(a + 2, w)):
            for v in range(max(b - 1, 0), min(b + 2, w)):
                for t in range(6):
                    j = B[u, v, t]
                    if j >= 0 and (keepx[j] - x) ** 2 + (keepz[j] - z) ** 2 < q: ok = False
        if not ok: continue
        for t in range(6):
            if B[a, b, t] < 0: B[a, b, t] = m; keepx[m] = x; keepz[m] = z; m += 1; break
        if m >= len(keepx): break
    return m
@par
def nearest_(X, Z, S, cand, G, um, lo, one, two, e):
    """of the nearest seeds the one that is reached without crossing the blood's way; the next; how far from the border of the two"""
    n = G.shape[0]
    for i in nb.prange(len(X)):
        b1 = 1e9; b2 = 1e9; j1 = 0; j2 = 0; p1 = 0.; p2 = 0.
        for q in range(cand.shape[1]):
            j = cand[i, q]; dx = S[j, 0] - X[i]; dz = S[j, 1] - Z[i]; d = np.sqrt(dx * dx + dz * dz); p = 0.
            for t in (.2, .4, .6, .8):
                u = min(max(int((X[i] + dx * t - lo) / um), 0), n - 1); v = min(max(int((Z[i] + dz * t - lo) / um), 0), n - 1); p += max(G[v, u] + .5, 0.) * 9.
            d += p
            if d < b1: b2 = b1; j2 = j1; p2 = p1; b1 = d; j1 = j; p1 = p
            elif d < b2: b2 = d; j2 = j; p2 = p
        one[i] = j1; two[i] = j2; k = np.sqrt((S[j1, 0] - S[j2, 0]) ** 2 + (S[j1, 1] - S[j2, 1]) ** 2) + 1e-6; e[i] = (b2 * b2 - b1 * b1) / (2 * k) if p1 + p2 < .01 else (b2 - b1) * .5
class Cells:
    def __init__(s, C, half=1460., own=None):
        f = f'{WORK}/cells.npz'; s.C = C; s.half = half; s.um = 2.
        if os.path.exists(f): z = np.load(f); s.seeds, s.G, s.nuc = z['seeds'], z['G'], z['nuc']; s.tree = cKDTree(s.seeds); return
        um = s.um; n = int(2 * half / um); g = (np.arange(n) + .5) * um - half; X, Z = np.meshgrid(g, g); s.G = C.gap(X, Z).astype(F); D = ndimage.distance_transform_edt(s.G < 0) * um; mid = (D > 5) & (D >= ndimage.maximum_filter(D, 5) - .7); i = np.flatnonzero(mid); r = rng(71); r.shuffle(i); m = 400000; kx = np.zeros(m); kz = np.zeros(m); kx[0], kz[0] = OWN
        k = strew_(s.G, X.ravel(), Z.ravel(), 17.5, um, -half - 1., i, kx, kz, 1, 0); s.seeds = np.stack([kx[:k], kz[:k]], 1)
        for turn in range(9):   # (each moves to its cell's middle; a mere sliver goes to its neighbours, too long a one is shared by two: 26 um across, more or less)
            s.tree = cKDTree(s.seeds); o, d, _, _, _ = s(X, Z, -s.G); q = d > 0; m = len(s.seeds); a = np.bincount(o[q], minlength=m); cx = np.bincount(o[q], X[q], m) / np.maximum(a, 1); cz = np.bincount(o[q], Z[q], m) / np.maximum(a, 1); vx = np.bincount(o[q], (X[q] - cx[o[q]]) ** 2, m) / np.maximum(a, 1); vz = np.bincount(o[q], (Z[q] - cz[o[q]]) ** 2, m) / np.maximum(a, 1); vc = np.bincount(o[q], (X[q] - cx[o[q]]) * (Z[q] - cz[o[q]]), m) / np.maximum(a, 1); a = a * um * um; edge = np.abs(s.seeds).max(1) > half - 30; t = .5 * np.arctan2(2 * vc, vx - vz); long_ = (a > 1010) & ~edge & (turn < 8); long_[0] = False; new = np.stack([cx, cz], 1); new[edge] = s.seeds[edge]; new[0] = OWN; keep = (a > 300) | edge; keep[0] = True; h = np.stack([np.cos(t), np.sin(t)], 1) * (np.sqrt(a) * .27)[:, None]; two = new[long_] - h[long_]; new[long_] += h[long_]; s.seeds = np.concatenate([new[keep], two])
        s.tree = cKDTree(s.seeds); o, d, _, _, _ = s(X, Z, -s.G); q = d > 0; m = len(s.seeds); a = np.bincount(o[q], minlength=m); c = np.stack([np.bincount(o[q], X[q], m), np.bincount(o[q], Z[q], m)], 1) / np.maximum(a, 1)[:, None]; a = a * um * um; nuc = [(*NU.N0, NU.R0 + .05, 0., 0)]
        for j in np.flatnonzero(a > 170):   # (the nuclei: one, in every fifth cell two; not every one is met by the cut)
            if j == 0: continue
            v = r.uniform(); t = r.uniform(0, 6.28); h = np.array([np.cos(t), np.sin(t)])
            for C_, R in ([(c[j] + 4.1 * h, 3.3), (c[j] - 4.1 * h, 3.4)] if v < .20 and a[j] > 560 else [(c[j] + r.normal(size=2) * 1.3, r.uniform(3.1, 4.1))] if v < .86 else []):
                if d[int((C_[1] + half) / um) % n, int((C_[0] + half) / um) % n] > R + .5: nuc.append((*C_, R, r.uniform(0, 6.28), j))
        s.nuc = np.array(nuc); edge = np.abs(s.seeds).max(1) > half - 30; np.savez(f, seeds=s.seeds, G=s.G, nuc=s.nuc); say('cells', k, 'and', len(s.seeds), 'within', half, '; ours', round(a[0]), 'um2, all', np.percentile(a[~edge], [5, 50, 95]).round())
    def __call__(s, x, z, gap=None):
        """which cell; how deep in it (um, minus: outside, in the blood's way); how far from the border with the next cell; that cell; how far from the blood"""
        w = .9; sh = x.shape; q = lambda y: big(lambda a, b: N3(P2(a / 9, b / 9, y)), x, z, 4) if min(sh) > 600 else N3(P2(x / 9, z / 9, y)); X = (x + w * q(0.)).ravel().astype(float); Z = (z + w * q(40.)).ravel().astype(float); _, c = s.tree.query(np.stack([X, Z], 1), k=5, workers=3); one = np.zeros(len(X), np.int64); two = np.zeros(len(X), np.int64); e = np.zeros(len(X), F); nearest_(X, Z, s.seeds, c, s.G, s.um, -s.half, one, two, e); one, two, e = one.reshape(sh), two.reshape(sh), e.reshape(sh); g = -s.C.gap(x, z) if gap is None else gap; return one, smin2(e - .02, g, 3.2).astype(F), e, two, g
# ------------------------------------------------------------------ what is in them --
HALF = 218.; RA = .125     # (how far out the cells have their parts; a point of the map they are laid out on)
@jit
def stamp_(M, x, z, dx, dz, bx, bz, L, r, um, half, put):
    """a bent bar: is there room for it (put 0), or lay it down (put 1)"""
    n = M.shape[0]; R = (L + r) / um + 2; cx = (x + half) / um; cz = (z + half) / um
    if cx - R < 1 or cz - R < 1 or cx + R > n - 2 or cz + R > n - 2: return False
    for v in range(int(cz - R), int(cz + R) + 1):
        for u in range(int(cx - R), int(cx + R) + 1):
            px = (u + .5) * um - half - x; pz = (v + .5) * um - half - z; best = 1e9
            for s in range(2):
                sg = 1. if s else -1.; ax = dx * L * sg; az = dz * L * sg; qx = bx; qz = bz   # (two pieces, from the bent middle to each end)
                ex = ax - qx; ez = az - qz; t = min(max(((px - qx) * ex + (pz - qz) * ez) / (ex * ex + ez * ez + 1e-9), 0.), 1.); d = (px - qx - t * ex) ** 2 + (pz - qz - t * ez) ** 2
                if d < best: best = d
            if best < r * r:
                if put: M[v, u] = put
                elif M[v, u]: return False
    return True
@jit
def lay_(M, D, tries, seed, half, um, kind, O, n0, r0, r1, l0, l1, gap, most, Q, wax, waz):
    """so many tries at a bar of this kind: r and half its length from .. to .., where the map D says such a one may lie"""
    np.random.seed(seed); m = n0; n = M.shape[0]
    for t in range(tries):
        x = (np.random.random() * 2 - 1) * half; z = (np.random.random() * 2 - 1) * half; u = int((x + half) / um); v = int((z + half) / um)
        if M[v, u] or np.random.random() > D[v, u]: continue
        r = r0 + (r1 - r0) * np.random.random(); L = l0 + (l1 - l0) * np.random.random() ** 2; a = np.random.random() * 6.2832; dx = np.cos(a); dz = np.sin(a); c = np.random.normal() * .22 * L; bx = -dz * c; bz = dx * c
        if not stamp_(M, x, z, dx, dz, bx, bz, L, r + gap, um, half, 0): continue
        stamp_(M, x, z, dx, dz, bx, bz, L, r, um, half, kind); O[m, 0] = x; O[m, 1] = z; O[m, 2] = dx; O[m, 3] = dz; O[m, 4] = c; O[m, 5] = L; O[m, 6] = r; O[m, 7] = kind; O[m, 8] = np.random.random(); O[m, 9] = np.random.random(); m += 1
        if m >= most: break
    return m
class Inside:
    """the cells within HALF of ours and their parts"""
    def __init__(s, C, cells):
        s.C, s.cells = C, cells; f = f'{WORK}/world.npz'
        if os.path.exists(f): z = np.load(f); s.nuc, s.O, s.duct = z['nuc'], z['O'], z['duct']; import pickle; s.W = pickle.load(open(f'{WORK}/sheets.pkl', 'rb')); return
        r = rng(83); n = int(2 * HALF / RA); g = ((np.arange(n) + .5) * RA - HALF).astype(F); x, z = np.meshgrid(g, g); gap = -big(C.gap, x, z, 8).astype(F); k = cells; one, deep, e, two, _ = cells(x, z, gap); say('map', n)
        # the bile's ways: where two cells meet, midway along their border, one to a border
        B = (np.abs(e) < .35) & (gap > 3.); v, u = np.nonzero(B); lo = np.minimum(one[v, u], two[v, u]); hi = np.maximum(one[v, u], two[v, u]); key = lo * 100003 + hi; o = np.lexsort((-gap[v, u], key)); first = np.r_[True, np.diff(key[o]) > 0]; o = o[first]; s.duct = np.stack([g[u[o]], g[v[o]], r.uniform(.45, .95, len(o)), r.uniform(0, 6.28, len(o)), r.uniform(.62, 1, len(o))], 1)
        M = np.zeros((n, n), np.uint8); M[deep < .28] = 1
        for q in s.duct: stamp_(M, q[0], q[1], 1., 0., 0., 0., .01, q[2] * 1.15 + .35, RA, HALF, 1)
        s.nuc = cells.nuc[np.abs(cells.nuc[:, :2]).max(1) < HALF - 7]; [stamp_(M, q[0], q[1], 1., 0., 0., 0., .01, q[2] + .06, RA, HALF, 2) for q in s.nuc]
        # the parts: a cell's zones first (each its own share of each), then the power stations, drops of fat, small round bodies
        h = CE_h(one); s.rer = rersof(x, z, one, 0 * x + 9); O = np.zeros((90000, 10)); m = 0; dens = np.clip(1.05 - 1.12 * s.rer, .012, 1).astype(F); q = np.minimum(1, deep / 1.)
        m = lay_(M, (.0011 * (h > .93) + .00016).astype(F) * q, 3000000, 1, HALF, RA, 5, O, m, .30, .95, .0, .01, .12, 90000, 0, 0., 0.); say('fat', m); m0 = m
        m = lay_(M, dens * q, 9000000, 2, HALF, RA, 3, O, m, .30, .47, .22, 1.35, .10, 90000, 0, 0., 0.); say('power stations', m - m0, 'of the cells', round(float(np.pi * (O[m0:m, 6] ** 2).sum() + (4 * O[m0:m, 5] * O[m0:m, 6]).sum()) / (deep > 0).sum() / RA ** 2, 3)); m0 = m
        m = lay_(M, np.full(dens.shape, .02, F), 9000000, 3, HALF, RA, 6, O, m, .20, .34, .0, .05, .10, 90000, 0, 0., 0.); say('small bodies', m - m0); s.O = O[:m].astype(F)
        # how far each place is from all of these: what the sheets of the reticulum follow
        D = ndimage.distance_transform_edt((M == 0) | (M == 1) & (deep > .3)) * RA; h2 = 36.; c0 = np.abs(g) < h2; S = ndimage.gaussian_filter(D, .15 / RA)[np.ix_(c0, c0)]; gz, gx = np.gradient(S, RA); sg = .8 / RA; L = ndimage.gaussian_filter(gx * gz, sg); K = ndimage.gaussian_filter(gx * gx - gz * gz, sg); an = .5 * np.arctan2(2 * L, K); u = -h2 + (np.arange(c0.sum()) + .5) * RA; cs, sn = np.cos(2 * an), np.sin(2 * an)
        def way(X, Z): i = [np.clip((Z + h2) / RA - .5, 0, len(u) - 1), np.clip((X + h2) / RA - .5, 0, len(u) - 1)]; a = .5 * np.arctan2(ndimage.map_coordinates(sn, i, order=1), ndimage.map_coordinates(cs, i, order=1)); return np.cos(a), np.sin(a)
        s.W = Waves(h2 - 1, .105, way, PIT, 65, .17, .36); import pickle; pickle.dump(s.W, open(f'{WORK}/sheets.pkl', 'wb')); np.savez(f, nuc=s.nuc, O=s.O, S=np.zeros(1), duct=s.duct); say('laid out')
PIT = .150     # (from one sheet of the reticulum to the next in a stack)
def rersof(x, z, one, nr):
    """where the stacks of the rough reticulum are, 0 to 1 (nr: how far from the nearest nucleus)"""
    s = 4; a, b = x[::s, ::s], z[::s, ::s]; q = N1.fbm(P2(a / 5.2, b / 5.2), 1, 2) * 1.0 + .35 * N4(P2(a / 2.2, b / 2.2, 5)); q = ndimage.zoom(np.pad(q, ((0, 1), (0, 1)), mode='edge'), s, order=1, grid_mode=True, mode='nearest')[:x.shape[0], :x.shape[1]]; return np.clip(smoothstep(-.06, .06, q + .16 * (CE_h(one + 977) - .5)) + smoothstep(.62, .40, nr), 0, 1).astype(F)
def CE_h(i): return NU.hash1(i * 7 + 3)
# colours
CYT, ERC, RIB, GLY, MITO, MATR, CRIS, FAT, PERO, LYSO, MEMB, NUCM = [C_(h) for h in ('#3d1f28', '#8677a4', '#3a2a4c', '#8a5c3c', '#94401f', '#571c13', '#c47c4b', '#c99a3c', '#6b7a4c', '#3c2232', '#c4937a', '#cdb6f2')]
@jit
def bars_(H, I, A, Bq, Tn, px, pz, O, um, kinds, lift):
    """the bars laid on: how high, whose, how far along (um) and across (-1 to 1) each point is, how near an end"""
    n = H.shape[0]
    for i in range(len(O)):
        dx, dz, c, L, r = O[i, 2], O[i, 3], O[i, 4], O[i, 5], O[i, 6]; R = (L + r) / um + 1
        if px[i] + R < 0 or pz[i] + R < 0 or px[i] - R > n or pz[i] - R > n: continue
        bx = -dz * c; bz = dx * c
        for v in range(max(0, int(pz[i] - R)), min(n, int(pz[i] + R) + 1)):
            for u in range(max(0, int(px[i] - R)), min(n, int(px[i] + R) + 1)):
                x = (u - px[i]) * um; z = (v - pz[i]) * um; best = 1e9; al = 0.; sd = 0.
                for s in range(2):
                    sg = 1. if s else -1.; ex = dx * L * sg - bx; ez = dz * L * sg - bz; ll = ex * ex + ez * ez + 1e-9; t = min(max(((x - bx) * ex + (z - bz) * ez) / ll, 0.), 1.); qx = x - bx - t * ex; qz = z - bz - t * ez; d = qx * qx + qz * qz
                    if d < best: best = d; al = sg * t * np.sqrt(ll); sd = (ex * z - ez * x) * sg
                q = best / (r * r)
                if q >= 1: continue
                h = lift[int(O[i, 7])] * r + r * np.sqrt(1 - q) * .8
                if h > H[v, u]: H[v, u] = h; I[v, u] = i; A[v, u] = al; Bq[v, u] = np.sqrt(q) * (1 if sd >= 0 else -1); Tn[v, u] = L
def tile():
    """our nucleus as the picture of all others: from the plate of 23 um"""
    z = np.load(f'{WORK}/nuc.npz'); return z['h'], z['alb'], z['wet'], float(z['um'])
def cellular(p, W, h, alb, wet, k0=1.):
    """the cells of a plate, into the tissue's h, alb, wet"""
    x, z, um, n = p.x, p.z, p.um, p.n; up = lambda f, s: big(f, x, z, s); gap = -up(W.C.gap, 8 if um < .5 else 4).astype(F); one, deep, e, two, _ = W.cells(x, z, gap); inc = deep > 0; hs1 = CE_h(one).astype(F); c = lambda q: np.broadcast_to(q, alb.shape); nr = np.full(x.shape, 99., F)
    for q in W.nuc:
        if max(abs(q[0] - p.at[0]), abs(q[1] - p.at[1])) < p.w / 2 + 8: nr = np.minimum(nr, np.hypot(x - q[0], z - q[1]) - q[2])
    # the stuff between the parts, by zones: stacks of sheets, or glycogen
    fine = float(smoothstep(.040, .022, um)); fer = float(smoothstep(.09, .055, um)); wob = ndimage.zoom(N2(P2(x / .9, z / .9, 11)[::2, ::2]), 2, order=1)[:n, :n]; br = ndimage.zoom(N3(P2(x / 1.1, z / 1.1, 60)[::2, ::2]), 2, order=1)[:n, :n]; rer = rersof(x, z, one, nr) * smoothstep(.14, .26, deep) * smoothstep(-.42, -.36, br)     # (here and there among the stacks a pocket of glycogen)
    if fer > 0: st = max(1, int(.012 / um)); C9, S9 = up(lambda a, b: W.W(a, b), st); f = np.arctan2(S9, C9) / 6.283; sh = np.abs(f) * PIT; amp = np.hypot(C9, S9)
    else: sh = np.full(x.shape, .05, F); f = sh; amp = sh * 0 + 1
    there = rer * smoothstep(.10, .25, amp); s0 = smoothstep(.030 + um * .6, .024 - um * .2, sh) * there     # (sh: how far from a sheet's middle)
    g1 = np.clip(.5 + .5 * N2(P2(x / .16, z / .16, 3)), 0, 1) if um < .12 else np.full(x.shape, .5, F); gl = (1 - rer) * inc; sand = mixc(c(GLY * .62), c(GLY), g1 * .8 + .2 * hs1); mean_er = ERC * .40 + CYT * .60
    base = mixc(c(CYT), sand, gl * .8); base = mixc(base, c(mean_er), rer * (1 - fer)); hh = -.20 + .10 * gl * g1; col = mixc(base, c(ERC), s0 * fer); hh = hh + s0 * fer * .17; ww = .3 + .25 * s0
    if fine > 0 and um < .03:   # (between a sheet's two membranes its hollow; on them the ribosomes; the glycogen's grains)
        lum = smoothstep(.014, .008, sh) * s0; col = mixc(col, c(ERC * .42), lum * fine); hh = hh - .05 * lum * fine; r = rng(3); st = .046; m = int(p.w / st) + 2; gx = (np.arange(m) + .5) * st - p.w / 2 + p.at[0]; gz = (np.arange(m) + .5) * st - p.w / 2 + p.at[1]; X, Z = [q.ravel() + r.uniform(-.4, .4, m * m) * st for q in np.meshgrid(gx, gz)]; cu, cv = p.on(X, Z); at = lambda A: ndimage.map_coordinates(A, [cv, cu], order=1, mode='nearest'); gz_, gx_ = np.gradient(ndimage.gaussian_filter(C9, max(1., .02 / um)), um); gw_, gv_ = np.gradient(ndimage.gaussian_filter(S9, max(1., .02 / um)), um); fx = at(C9 * gv_ - S9 * gx_); fz = at(C9 * gw_ - S9 * gz_); ln = np.hypot(fx, fz) + 1e-6; sg = np.where(at(S9) > 0, 1., -1.); need = .037 - at(sh); X = X + fx / ln * need * sg; Z = Z + fz / ln * need * sg; ok = (at(there) > .6) & (np.abs(need) < .022); R = np.stack([X[ok], r.uniform(-.075, -.012, ok.sum()), Z[ok]], 1); Hb, Ib = balls(p, R, .0125, np.arange(len(R))); b = Hb > hh; hh = np.where(b, Hb, hh); col = np.where(b[..., None], RIB * 1.25, col); ww = np.where(b, .45, ww)
        ok = at(gl) > .55; j = r.uniform(size=len(X)) < .55; ok &= j; r2 = r.uniform(.020, .045, ok.sum()); X2, Z2 = [q.ravel() + r.uniform(-.4, .4, m * m) * st for q in np.meshgrid(gx, gz)]; R = np.stack([X2[ok], r.uniform(-.20, -.08, ok.sum()), Z2[ok]], 1); Hb, Ib = balls(p, R, r2, np.arange(len(R))); b = Hb > hh; hh = np.where(b, Hb, hh); tone = (.65 + .6 * NU.hash1(np.maximum(Ib, 0)))[..., None]; col = np.where(b[..., None], GLY * tone, col)
        # the smooth tubes among the glycogen
        tb = ndimage.zoom(N4.fbm(P2(x / .34, z / .34, 70)[::2, ::2], 1, 2), 2, order=1)[:n, :n]; tu = smoothstep(.045, .02, np.abs(tb)) * gl * smoothstep(-.1, .1, wob); col = mixc(col, c(ERC * .95), tu * .8); hh = np.maximum(hh, -.12 + .08 * tu)
    # the parts
    H = np.full(x.shape, -9., F); I = np.full(x.shape, -1, np.int32); A = np.zeros(x.shape, F); B = np.zeros(x.shape, F); L = np.zeros(x.shape, F); O = W.O.astype(float); pu, pv = p.on(O[:, 0], O[:, 1]); lift = np.zeros(8); lift[3] = -.18; lift[5] = -.05; lift[6] = -.25; bars_(H, I, A, B, L, pu, pv, O, um, 0, lift); on = I >= 0; q = O[np.maximum(I, 0)]; kd = np.where(on, q[..., 7], 0); r = q[..., 6].astype(F); s1, s2 = q[..., 8].astype(F), q[..., 9].astype(F); m3 = kd == 3; ed = 1 - np.abs(B); edu = ed * r; ends = (L + r - np.abs(A)) 
    cutm = m3 & (s1 < .62); whole = m3 & ~cutm; tone = (.80 + .42 * s2)[..., None]; bump = .5 + .5 * np.sin(A * 6.283 / .30 + 5 * s2 + 1.6 * B); col = np.where(whole[..., None], MITO * tone * (.84 + .22 * bump)[..., None], col); hh = np.where(whole, H + .018 * bump * np.sqrt(np.clip(ed, 0, 1)), hh); ww = np.where(whole, .62, ww)
    cw = .118; ph = A / cw + .55 * np.sin(B * 2.4 + 9 * s2) + .35 * wob + .5 * s2; tr = np.abs(ph - np.floor(ph) - .5) * cw; far = np.where(NU.hash1(np.floor(ph).astype(np.int64) * 31 + I) < .5, 1., -1.); reach = smoothstep(-.35, .15, .75 + far * B * 1.0 - .75 * NU.hash1(np.floor(ph).astype(np.int64) * 17 + I * 3)); cr = smoothstep(.027 + .5 * um, .016, tr) * reach * smoothstep(.055, .085, edu); rim = smoothstep(.052 + .4 * um, .036, edu); sp = float(smoothstep(.075, .035, um)); mt = mixc(c(MATR), c(CRIS), cr * sp + .30 * (1 - sp)); mt = mixc(mt * tone, c(MITO * 1.18), rim); col = np.where(cutm[..., None], mt, col); hh = np.where(cutm, np.where(edu < .05, .10 + .5 * edu, .075) - .06 * (1 - rim) + .055 * cr * sp, hh); ww = np.where(cutm, .5, ww)
    if um < .02: g = smoothstep(.010, .006, np.abs(edu - .027)); col = mixc(col, c(MATR * .5), g * cutm * .8); hh = hh - .03 * g * cutm
    f5 = kd == 5; col = np.where(f5[..., None], FAT * (.9 + .2 * s2[..., None]), col); hh = np.where(f5, H, hh); ww = np.where(f5, 1., ww); f6 = kd == 6; col = np.where(f6[..., None], np.where((s1 < .7)[..., None], PERO * tone, LYSO * tone), col); hh = np.where(f6, H + .05, hh); ww = np.where(f6, .55, ww)
    # the borders: each cell's own membrane; the bile's way midway along
    mw = max(.055, 1.1 * um); mb = smoothstep(mw + um, mw * .6, np.abs(deep - .03)) ; col = mixc(col, c(MEMB), mb * inc); hh = np.where(inc, hh * (1 - mb) + .16 * mb, hh); ww = ww * (1 - mb) + .5 * mb
    if um < .02: k = smoothstep(.016, .008, np.abs(e)); hh = hh - .12 * k * (gap > .1); col = mixc(col, c(CYT * .6), k)
    alb_, h_, wet_ = col, hh, ww
    for (dx_, dz_, R, an, fl) in W.duct:
        if max(abs(dx_ - p.at[0]), abs(dz_ - p.at[1])) > p.w / 2 + 3 or max(abs(dx_), abs(dz_)) > HALF - 3: continue
        cu, cv = p.on(dx_, dz_); m = int((R * 1.35 + .5) / um) + 2; a0, a1, b0, b1 = max(0, int(cv) - m), min(n, int(cv) + m), max(0, int(cu) - m), min(n, int(cu) + m)
        if a1 <= a0 or b1 <= b0: continue
        sl = (slice(a0, a1), slice(b0, b1)); X = x[sl] - dx_; Z = z[sl] - dz_; u = X * np.cos(an) + Z * np.sin(an); v = (-X * np.sin(an) + Z * np.cos(an)) / fl; t = np.arctan2(v, u); rr = np.hypot(u, v); D = rr - R * (1 + .10 * np.sin(3 * t + an * 3) + .06 * np.sin(5 * t + an)); fr = smoothstep(.16, .02, np.abs(D + .10)) * (.5 + .5 * np.sin(t * R * 6.283 / .14 + 3 * np.sin(rr * 40))) if um < .05 else 0 * D; wl = smoothstep(.10 + um, .03, np.abs(D)); ho = smoothstep(um * .7, -um * .7, D); cc = C_('#a9b04a') * .9 * (1 - .55 * smoothstep(0, -.55 * R, D))[..., None]; ab = alb_[sl]; ab = mixc(ab, cc, ho); ab = mixc(ab, np.broadcast_to(C_('#dfe0a0'), ab.shape), np.maximum(wl, fr * ho)); alb_[sl] = ab; hb = h_[sl]; hb = hb * (1 - ho) + ho * (-.25 - .9 * np.sqrt(np.clip(-D / R, 0, 1)) * R + .45 * fr); hb = np.maximum(hb, .17 * wl - 9 * (wl < .02)); h_[sl] = hb; wet_[sl] = np.maximum(wet_[sl], .8 * ho)
    # the nuclei: ours as it is; every other wears its picture, turned
    if um > .0045 or True:
        th, ta, tw, tu = tile(); tn = th.shape[0]
        for q in W.nuc:
            if max(abs(q[0] - p.at[0]), abs(q[1] - p.at[1])) > p.w / 2 + 6: continue
            own = q[4] == 0
            if own and um < .02: continue
            cu, cv = p.on(q[0], q[1]); m = int((q[2] + .2) / um) + 2; a0, a1, b0, b1 = max(0, int(cv) - m), min(n, int(cv) + m), max(0, int(cu) - m), min(n, int(cu) + m)
            if a1 <= a0 or b1 <= b0: continue
            sl = (slice(a0, a1), slice(b0, b1)); X = x[sl] - q[0]; Z = z[sl] - q[1]; k = (NU.R0 + .05) / q[2]; ca, sa = np.cos(q[3]), np.sin(q[3]); u = (X * ca + Z * sa) * k; v = (-X * sa + Z * ca) * k * (1 if q[3] < 3.14 or own else -1); fz = max(1, int(um * k / tu / 1.3)); f = lambda A: ndimage.map_coordinates(A if fz == 1 else ndimage.uniform_filter(A, fz), [v / tu + tn / 2 - .5, u / tu + tn / 2 - .5], order=1, mode='nearest'); D = np.hypot(X, Z) - q[2]; g = smoothstep(um * .8, -um * .8, D - .03); hb = f(th); h_[sl] = h_[sl] * (1 - g) + (hb + .22 * np.sqrt(np.clip(1 - (np.hypot(X, Z) / q[2]) ** 2, 0, 1)) * (0 if own else 1)) * g; alb_[sl] = mixc(alb_[sl], np.stack([f(ta[..., c_]) for c_ in range(3)], -1), g); wet_[sl] = wet_[sl] * (1 - g) + f(tw) * g
    # behind the cells' free faces: the gap full of fingers, then the thin wall of the blood's way with its holes
    dg = np.where(inc, 0, np.maximum(-deep, 0)); GP = .55; wall = smoothstep(.13 + um, .06, np.abs(dg - GP)); ff = um < .06; hole = smoothstep(.05, .22, N3(P2(x / .5, z / .5, 9))) if ff else np.full(x.shape, .2, F); fin = np.clip(.62 + .8 * N4(P2(x / .15, z / .15, 33)), 0, 1) if ff else np.full(x.shape, .6, F); sp = smoothstep(GP * 1.05, GP * .8, dg); fw = np.clip(.5 + .5 * ndimage.zoom(N4.fbm(P2(x / 3.4, z / 3.4, 90)[::4, ::4], 1, 3), 4, order=1)[:n, :n], 0, 1); cg = mixc(c(C_('#6d2a22')), c(MEMB * .72), fin * sp); lum = mixc(np.broadcast_to(C_('#4c1714'), alb.shape), np.broadcast_to(C_('#7a3a30'), alb.shape), .15 + .55 * fw * smoothstep(5.5, .6, dg)); cg = mixc(cg, lum, smoothstep(GP, GP + .12, dg)); cg = mixc(cg, c(C_('#d98f7b')), wall * (1 - .8 * hole)); hg = np.where(dg < GP, -.55 + .55 * fin * sp, -.6 - 6.2 * smoothstep(GP, 4.4, dg) + .5 * fw); hg = np.maximum(hg, .08 * wall * (1 - hole) - 1.0 * (1 - wall)); far = inc.astype(F) if um < .3 else smoothstep(-um, um, deep); alb_ = mixc(cg, alb_, far); h_ = np.where(inc, h_, hg); wet_ = np.where(inc, wet_, .6)
    return h_ , alb_, wet_, inc
MEAN = C_('#7b4a38')     # (a cell's own mean, all its parts together: what it is where they are too small to be seen)
def plain(p, cells, gap, h, alb, wet, tint):
    """the cells of a plate too coarse for their parts: their borders, their nuclei, a grain"""
    x, z, um, n = p.x, p.z, p.um, p.n; one, deep, e, two, _ = cells(x, z, -gap); inc = smoothstep(-um, um, deep); tone = .90 + .20 * CE_h(one); g = N3(P2(x / 2.4, z / 2.4)) if um < .7 else N3(P2(x / 5, z / 5)); a = MEAN * tint * (tone + .16 * g)[..., None]; f = float(smoothstep(1.5, .8, um)); mb = smoothstep(.6 + 1.1 * um, .2 + .3 * um, np.abs(deep - .3)); a = mixc(a, np.broadcast_to(MEMB * .8, a.shape), mb * (.35 + .45 * f)); hh = np.minimum(1.1, .5 * np.maximum(deep, 0)) + .12 * g
    m = p.w / 2 + 6
    for q in cells.nuc:
        if max(abs(q[0] - p.at[0]), abs(q[1] - p.at[1])) > m: continue
        cu, cv = p.on(q[0], q[1]); k = int(q[2] / um) + 2; a0, a1, b0, b1 = max(0, int(cv) - k), min(n, int(cv) + k + 1), max(0, int(cu) - k), min(n, int(cu) + k + 1)
        if a1 <= a0 or b1 <= b0: continue
        sl = (slice(a0, a1), slice(b0, b1)); d = np.hypot(x[sl] - q[0], z[sl] - q[1]); w = smoothstep(um * .8, -um * .8, d - q[2]); c = mixc(np.broadcast_to(C_('#6d55a0'), d.shape + (3,)), np.broadcast_to(C_('#3b2566'), d.shape + (3,)), smoothstep(q[2] - 1.0 - um, q[2] - .2, d) * .8 + .9 * smoothstep(.9 + um, .5, np.hypot(x[sl] - q[0] - .9 * np.cos(q[3]), z[sl] - q[1] - .9 * np.sin(q[3])))); a[sl] = mixc(a[sl], c, w); hh[sl] = hh[sl] + .5 * w * np.sqrt(np.clip(1 - (d / q[2]) ** 2, 0, 1))
    return h + hh * inc, mixc(alb, a.astype(F), inc), wet
BLOOD_ = C_('#8e1714')
if __name__ == '__main__':
    import lv_cut; lv_cut.main(['cell'] + sys.argv[1:])
