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
OUT, SKIN, D = (18700., 14900., 2.3), 9000., 5200.     # (the window's half sizes and how square it is, about: WAVY; how deep; how far its sides reach in)
class Tissue:
    def __init__(s, half=31000.):
        r = rng(5); n = int(half / PITCH) + 3; q = np.array([[(i + .5 * (j & 1)) * PITCH, j * PITCH * .866] for j in range(-n, n + 1) for i in range(-n, n + 1)]); q = q[np.argsort(np.hypot(*q.T))]; j = r.normal(size=q.shape) * 78; j[:7] *= .45; s.c = q + j + VEIN; t = s.t = cKDTree(s.c); s.rise = r.uniform(-24, 24, len(q)); s.rise[0] = 26; s.lean = r.normal(size=(len(q), 2)) * .016; s.lean[0] = 0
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
def lies():
    """how each one's own liver lies about the window: what its skin stands over bow(), um, as a sum of ten: 1 x z xx xz zz xxx xxz xzz zzz, x and z in 20 mm"""
    root = os.path.join(HERE, '../../data'); d = gzip.decompress(open(os.path.join(root, 'organs_fine.bin'), 'rb').read()); n = struct.unpack('<I', d[4:8])[0]; H = json.loads(d[8:8 + n]); arr = lambda a: np.frombuffer(d, {'u8': np.uint8, 'u16': np.uint16, 'u32': np.uint32}[a[2]], a[1], (8 + n + 3) // 4 * 4 + a[0]); keys = film_read(os.path.join(root, 'organs.bin'))[0]['keys']; fit = json.load(open(os.path.join(HERE, 'fit.json'))); Z = norm(OUTW[1] * OUTW - np.array([0, 1., 0])); X = np.cross(OUTW, Z); out_ = []
    for w in 'wm':
        m = H['meshes'][w][0]; A = m['arrays']; p = arr(A['position']).reshape(-1, 3) / 65535 * np.array(m['box'][1]) + np.array(m['box'][0]); I = arr(A['index']).reshape(-1, 3).astype(int); kind = arr(A['aKind']).reshape(len(p), -1)[:, 0]; at = (np.array(fit[w]['site']['liver']['at']) + CELL) * 1000
        q = ((p - at) @ np.stack([X, OUTW, Z], 1))[I[kind[I[:, 0]] == keys.index('liver')]]; q = q[(np.abs(q[..., 0]).min(1) < 40) & (np.abs(q[..., 2]).min(1) < 40)]; a, b, c = q[:, 0], q[:, 1], q[:, 2]; den = (b[:, 2] - c[:, 2]) * (a[:, 0] - c[:, 0]) + (c[:, 0] - b[:, 0]) * (a[:, 2] - c[:, 2]); den = np.where(np.abs(den) < 1e-9, 1e-9, den); T, Y = [], []
        for z in np.arange(-22, 22.1, 1.):
            for x in np.arange(-24, 24.1, 1.):
                u = ((b[:, 2] - c[:, 2]) * (x - c[:, 0]) + (c[:, 0] - b[:, 0]) * (z - c[:, 2])) / den; v = ((c[:, 2] - a[:, 2]) * (x - c[:, 0]) + (a[:, 0] - c[:, 0]) * (z - c[:, 2])) / den; k = (u >= 0) & (v >= 0) & (u + v <= 1)
                if not k.any(): continue
                y = (u * a[:, 1] + v * b[:, 1] + (1 - u - v) * c[:, 1])[k].max()
                if y < 2: continue
                r = rim(x * 1000., z * 1000.); T.append((x / 20, z / 20, 1. if r > -3000 else .25)); Y.append(y * 1000 - bow(x * 1000., z * 1000.))
        T = np.array(T); Y = np.array(Y); x, z, g = T.T; M = np.stack([x * 0 + 1, x, z, x * x, x * z, z * z, x ** 3, x * x * z, x * z * z, z ** 3], 1); k = np.linalg.lstsq(M * g[:, None], Y * g, rcond=None)[0]; e = np.abs(M @ k - Y); rimw = np.abs(rim_(np.stack([x * 20000, x * 0, z * 20000], -1))) < 1800; say('lies', w, 'over', len(Y), 'places; middle', Y[(np.abs(x) < .06) & (np.abs(z) < .06)].mean().round(), 'off by', np.percentile(e, [50, 90, 100]).round(), 'at the edge', np.percentile(e[rimw], [50, 90, 100]).round()); out_.append([round(float(q), 2) for q in k] + [0., 0.])
    return out_
def bow(x, z): return SKIN - (x * x + z * z) / 170000. + 60. * np.sin(x / 5200. + 1.) * np.sin(z / 6100.)     # (the liver's skin over the cut; sets/lv_cut.js has the same)
WAVY = ((2, .045, .7), (3, .034, -1.1), (5, .012, 2.))     # (cut by hand, not stamped out: how its outline sways; sets/lv_cut.js has the same)
def rim(x, z): t = np.arctan2(z / OUT[1], x / OUT[0]); return (1 - ((np.abs(x) / OUT[0]) ** OUT[2] + (np.abs(z) / OUT[1]) ** OUT[2]) ** (1 / OUT[2]) * (1 + sum(a * np.sin(n * t + f) for n, a, f in WAVY))) * 16800.   # (how far inside the window's edge)
def rim_(P): return rim(P[..., 0], P[..., 2])
def unrolled(p):
    """where on the even tissue a place of the window's side lies: as far out as the way up its side is long, so that the blocks there are as large and as six-sided as on the floor"""
    r = rim(p.x, p.z); t = np.linspace(0, D, 400); h = SKIN * (1 - (t / D * (2 - t / D)) ** 1.25); s = np.r_[0, np.cumsum(np.hypot(np.diff(t), np.diff(h)))]; e = np.interp(np.clip(r, 0, D), t, (s[-1] - s) - (D - t)).astype(F); gz, gx = np.gradient(r, p.um); l = np.hypot(gx, gz) + 1e-9; return p.x - e * gx / l, p.z - e * gz / l
def window(p):
    """the way in: round the even floor its sides rise to the liver's own skin, whose cut edge is a thin pale line (its capsule)"""
    x, z = p.x, p.z; r = rim(x, z); n = ndimage.zoom(N1.fbm(P2(x / 5200, z / 5200, 50)[::8, ::8], 1, 3), 8, order=1)[:p.n, :p.n]; t = np.clip((r + 260 * n) / D, 0, 1); b = bow(x, z); side = 1 - t * t * (3 - 2 * t) ** .5 if False else 1 - (t * (2 - t)) ** 1.25; h = np.where(r > 0, p.h * (1 - side) + side * b - 60 * (1 - side) * side, b); cap = smoothstep(260, 90, r) * (r > 0); alb = p.alb * (1 - .35 * smoothstep(D, D * .3, r) * (r > 0))[..., None]
    m = ndimage.zoom(N2.fbm(P2(x / 1500, z / 1500, 9)[::4, ::4], 1, 2), 4, order=1)[:p.n, :p.n]; skin = C_('#5d231b') * (1 + .22 * m)[..., None]; alb = mixc(alb, np.broadcast_to(C_('#d9b7a0'), alb.shape), cap); alb = np.where((r <= 0)[..., None], skin, alb); p.h, p.alb = h.astype(F), alb.astype(F); p.wet = np.where(r > 0, p.wet, .85).astype(F); return p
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
def draw(k):
    p = Plate(WIDE[k]); u = p.um; T, C, cells = world(); flat = p.x, p.z
    if k == 0: p.x, p.z = unrolled(p)
    tissue(p, T, C if u * SS < 7.5 else None, cells if WIDE[k] < 2900 else None)
    p.x, p.z = flat
    if k == 0: window(p)
    if WIDE[k] < 410:
        W = CE.Inside(C, cells); h, alb, wet, inc = CE.cellular(p, W, p.h, p.alb, p.wet); p.h, p.alb, p.wet = h.astype(F), np.clip(alb, 0, 1).astype(F), wet.astype(F)
        if u < .02: h, alb, wet, s = NU.nucleus(p); p.h = (p.h * (1 - s) + h * s).astype(F); p.alb = mixc(p.alb, alb, s).astype(F); p.wet = (p.wet * (1 - s) + wet * s).astype(F)
    near, wide, bl = (max(6, 9 * u), max(60, 60 * u), 2.) if u > .25 else (1.0, 6., .25) if u > .05 else (.35, 2.4, .10) if u > .02 else (.16, 1.1, .05) if u > .006 else (.07, .4, .02) if u > .003 else (.02, .25, .006); light(p, near, wide, bleed=bl); return p
Q = {0: (74, 60, 512), 1: (62, 50, 512), 2: (56, 50, 1024), 3: (56, 50, 1024), 4: (56, 50, 1024), 5: (54, 48, 1024), 6: (54, 48, 1024), 7: (54, 48, 1024), 8: (54, 48, 1024), 9: (54, 46, 1024), 10: (54, 46, 1024), 11: (54, 46, 1024), 12: (56, 48, 1024)}
def written():
    T, C, _ = world(); im, arr, meta = packed(range(0, 9), Q); W = ways(C); arr['ways'] = np.round(np.c_[W[:, :3] * 100, W[:, 3:4] * 1000, W[:, 4:7] * 100, W[:, 7:8] * 1000, W[:, 8:14] * 1000, W[:, 14:20] * 10000]).astype(np.int16).ravel(); z = got(0); t = (np.arange(1024) + .5) * WIDE[0] / 1024 - WIDE[0] / 2; X, Z = np.meshgrid(t, t); far = rim(X, Z) < -1500
    W2 = CE.Inside(C, None).O; W2 = W2[(W2[:, 7] == 3) & (W2[:, 8] < .62)]; q = W2[np.argmin(np.hypot(W2[:, 0] - 4.6, W2[:, 1] - 2.6))]; v = T.v[np.argmin(np.hypot(*(T.v - np.array([60., 330.])).T))]; g = np.arange(-190., 190., 2.); X, Z = np.meshgrid(v[0] + g, v[1] + g); B = T.blocks(X, Z); low = lambda k: np.unravel_index(np.argmin(np.where(np.hypot(X - v[0], Z - v[1]) < 185, B[k], 9e9)), X.shape); say('the corner', v)
    names = {k: [round(float(X[low(k)]), 1), 2., round(float(Z[low(k)]), 1)] for k in ('pv', 'ha', 'bd')}; names['power'] = [round(float(q[0]), 2), .08, round(float(q[1]), 2)]
    film(data_file(__file__, 'lv_cut'), arrays=arr, images=im, meta={'net': NET, 'plates': meta, 'out': [*OUT, SKIN], 'lie': lies(), 'ways': len(W), 'skin': [round(float(q), 4) for q in np.sqrt(z['c'][far].mean(0) / 1.55)], 'names': names})
    im, arr, meta = packed(range(9, LAST + 1), Q); film(data_file(__file__, 'mol_nuc'), arrays=arr, images=im, meta={'net': NET, 'plates': meta, 'names': NU.names()})
def main(a):
    if a[0] == 'try': [show(draw(int(k)), f't{k}') or say('drawn', k, WIDE[int(k)]) for k in a[1:]]
    if a[0] == 'paint':
        for k in a[1:]: p = draw(int(k)); keep(p, int(k)); show(p, f't{k}'); say('painted', k, WIDE[int(k)])
    if a[0] == "pack": written()
if __name__ == '__main__': main(sys.argv[1:])
