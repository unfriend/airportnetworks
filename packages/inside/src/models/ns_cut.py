"""The lower fold of the nose cut open: from the whole fold, with the middle one hanging over it, down to the cells of its lining, as nested plates (data/ns_cut.bin; sets/ns_cut.js draws them;
notes/ns_cut.md says what the numbers follow). The large shape is the flu story's own (packages/infection/data/head.bin, drawn after anatomy books); all the tissue is grown here, nothing is a person's.
The cells of the lining stand where that story's cut face has them (its data/carpet.bin), so that its own cell opens among them.
Frame: micrometres, 0 the skin of the cell the way goes to, on the fold's upper side; y out of the lining, z towards who looks, x to the right (to the throat). What lies at z > 0 is cut away.
  python ns_cut.py field            the large shape about the place, kept in $NS_WORK
  python ns_cut.py cut <k ..>       each plate's bare cut;   paint <k ..>: colour, height, light;   sheet: one picture of them;   pack: data/ns_cut.bin"""
import os, sys, tempfile, io, json, gzip, struct
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../tools/forms')); sys.path.insert(0, HERE)
from kit import *
import numba as nb
from scipy import ndimage
from scipy.spatial import cKDTree
from PIL import Image
from lv_cut import hs, ss, tap, sky, lamp, spots, eased, film_, C_, mixc, KEY, RIM, DEG
WORK = os.environ.get('NS_WORK') or os.path.join(tempfile.gettempdir(), 'ns-work'); os.makedirs(WORK, exist_ok=True); GIVER = os.path.join(HERE, '..', '..', '..', 'infection', 'data')
# the plates: how wide (um), how steeply each is looked at (the last two from below: the fold that hangs over it)
WIDE = [25600., 10240., 4096., 1640., 655., 262., 105., 25600., 10240.]; TILT = [30., 32., 34., 36., 38., 38., 38., -34., -34.]; FLOOR = 7; LAST = len(WIDE)
N0 = int(os.environ.get('NS_PX', 1024)); jit = nb.njit(cache=True, fastmath=True); par = nb.njit(cache=True, fastmath=True, parallel=True)
def basis(k): e = TILT[k] * DEG; return np.array([[1, 0, 0], [0, np.cos(e), -np.sin(e)], [0, np.sin(e), np.cos(e)]])   # (rows: right, up in the picture, towards the eye)

# ------------------------------------------------------------------- the large shape --
AT = np.array([-2.6, 0., -.90])   # (the place, cm in that story's head about its own SITE; its height is found on the fold)
STEP = 200.; LO = np.array([-16000., -15000., -9500.]); DIM = (161, 151, 96)
def head():
    d = gzip.decompress(open(os.path.join(GIVER, 'head.bin'), 'rb').read()); n = struct.unpack('<I', d[4:8])[0]; h = json.loads(d[8:8 + n]); base = (8 + n + 3) // 4 * 4; H = h['meshes']['wall'][0]; T = {'u16': np.uint16, 's16': np.int16, 'i16': np.int16, 'u32': np.uint32, 'u8': np.uint8}
    g = lambda q: np.frombuffer(d, T[H['arrays'][q][2]], H['arrays'][q][1], base + H['arrays'][q][0]); return g('position').reshape(-1, 3) / 65535 * np.array(H['box'][1]) + np.array(H['box'][0]), g('index').reshape(-1, 3).astype(np.int64)
def field():
    """how far each place of a box about ours is from the lining (um; above nought in the air), from that mesh"""
    V, I = head(); a, b, c = V[I[:, 0]], V[I[:, 1]], V[I[:, 2]]; fn = np.cross(b - a, c - a); area = np.linalg.norm(fn, axis=1); vn = np.zeros_like(V); [np.add.at(vn, I[:, q], fn) for q in range(3)]; vn = norm(vn); r = rng(1)
    mid = (a + b + c) / 3; ok = (np.abs(mid - AT - [0, 1., 0]) < [2.4, 2.4, 1.7]).all(1); t = r.choice(np.flatnonzero(ok), 700000, p=area[ok] / area[ok].sum()); u, v = r.random((2, len(t))); f = u + v > 1; u[f], v[f] = 1 - u[f], 1 - v[f]; w = np.stack([1 - u - v, u, v], 1)[..., None]
    X = (np.stack([V[I[t, q]] for q in range(3)], 1) * w).sum(1); N = norm((np.stack([vn[I[t, q]] for q in range(3)], 1) * w).sum(1)); tree = cKDTree(X)
    m = np.hypot(X[:, 0] - AT[0], X[:, 2] - AT[2]) < .03; up = m & (N[:, 1] > .3) & (X[:, 1] < 1.25) & (X[:, 1] > .7); y0 = float(X[up, 1].mean()); at = np.array([AT[0], y0, AT[2]]); say('the place, cm:', at.round(4), 'its skin faces', N[up].mean(0).round(2))
    ax = [LO[q] + STEP * np.arange(DIM[q]) for q in range(3)]; Q = np.stack(np.meshgrid(*ax, indexing='ij'), -1).reshape(-1, 3) * 1e-4 + at; s = np.zeros(len(Q)); dist = np.zeros(len(Q))
    for i in range(0, len(Q), 200000): q = Q[i:i + 200000]; dd, ii = tree.query(q, k=6); s[i:i + 200000] = ((q[:, None] - X[ii]) * N[ii]).sum(-1).mean(1); dist[i:i + 200000] = dd[:, 0]
    F = np.where(dist < .04, s, np.sign(s) * dist) * 1e4
    F = ndimage.gaussian_filter(F.reshape(DIM), .8); np.savez(f'{WORK}/field.npz', F=F.astype(np.float32), at=at, S=between(F)); say('field', F.min().round(), F.max().round())
def between(F):
    """how high the middle of the slit between the two folds lies, over each place of the floor: what is above belongs to the plates seen from below. Handed on from column to column, out from our cell"""
    from collections import deque
    S = np.full((DIM[0], DIM[2]), np.nan); i0, k0 = int(-LO[0] / STEP), int(-LO[2] / STEP); S[i0, k0] = 1300.; todo = deque([(i0, k0)])
    while todo:
        i, k = todo.popleft()
        for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            p, q = i + a, k + b
            if not (0 <= p < DIM[0] and 0 <= q < DIM[2]) or S[p, q] == S[p, q]: continue
            h = S[i, k]; j = int(np.clip(round((h - LO[1]) / STEP), 0, DIM[1] - 1)); col = F[p, :, q]
            if col[j] > 0:
                lo = j; hi = j
                while lo > 0 and col[lo] > 0 and j - lo < 12: lo -= 1
                while hi < DIM[1] - 1 and col[hi] > 0 and hi - j < 12: hi += 1
                h = np.clip(LO[1] + STEP * (lo + hi) / 2, h - 130, h + 130)
            S[p, q] = h; todo.append((p, q))
    return ndimage.gaussian_filter(S, 1.6)
_f = f'{WORK}/field.npz'; F_, S_ = [np.load(_f)[q].astype(np.float64) for q in 'FS'] if os.path.exists(_f) else (np.zeros(DIM), np.zeros((DIM[0], DIM[2])))
@jit
def sep(S, x, z):
    a = min(max((x - LO[0]) / STEP, 0.), DIM[0] - 1.001); c = min(max((z - LO[2]) / STEP, 0.), DIM[2] - 1.001); i = int(a); k = int(c); a -= i; c -= k; return (S[i, k] * (1 - a) + S[i + 1, k] * a) * (1 - c) + (S[i, k + 1] * (1 - a) + S[i + 1, k + 1] * a) * c
@jit
def big(F, x, y, z):
    """that shape, smooth (a quadratic spline over its grid)"""
    a = (x - LO[0]) / STEP; b = (y - LO[1]) / STEP; c = (z - LO[2]) / STEP; a = min(max(a, 1.), DIM[0] - 2.001); b = min(max(b, 1.), DIM[1] - 2.001); c = min(max(c, 1.), DIM[2] - 2.001); i = int(a + .5); j = int(b + .5); k = int(c + .5); u = a - i; v = b - j; w = c - k; s = 0.
    for p in range(3):
        wa = .5 * (.5 - u) ** 2 if p == 0 else .75 - u * u if p == 1 else .5 * (.5 + u) ** 2
        for q in range(3):
            wb = .5 * (.5 - v) ** 2 if q == 0 else .75 - v * v if q == 1 else .5 * (.5 + v) ** 2
            for r in range(3): s += wa * wb * (.5 * (.5 - w) ** 2 if r == 0 else .75 - w * w if r == 1 else .5 * (.5 + w) ** 2) * F[i + p - 1, j + q - 1, k + r - 1]
    return s
@jit
def skin(F, x, y, z):
    """how far a place stands out of the lining (um): that shape, softly uneven, and level where our cell lies"""
    r = np.sqrt(x * x + y * y + z * z); d = big(F, x, y, z); u = ss(250., 1100., r)
    if d < 3000.: v = z - .8 * y; w = z + .9 * y; d -= u * (22. * np.sin(x / 260. + 1.3 * np.sin(v / 340.)) * np.sin(v / 230. + .9 * np.sin(x / 410. + 1.)) + 38. * np.sin(x / 720. + 2. + 1.2 * np.sin(w / 800.)) * np.sin(w / 640. + 1. + 1.1 * np.sin(x / 900.)))
    w = ss(520., 2100., r); return y * (1 - w) + d * w
@jit
def face(x, y, z):
    """how far a place stands out of the cut: a flat face through our cell, right down through the fold, its sides falling open towards who looks (a lip below it would stand on edge to the eye and be smeared)"""
    d = y + 2700. if y > -2700. else 0.; q = np.sqrt((x / 1.72) ** 2 + d * d) - 4300.; r = np.sqrt(x * x + y * y); s = ss(600., 3000., r) * 45. * np.sin(x / 1500. + 1.) * np.sin(y / 1300.); return (z - s) if q < 0 else (z - s - 5. * q * q / (q + 700.)) * .3

# ----------------------------------------------------------------- what the fold is made of --
R_ = np.random.default_rng(41)
# the glands' ducts, each to its own mouth in the lining: where (um along the cut), lean, how wide, how far before or behind the cut it runs, how deep its gland lies, how large that is
DUCT = np.array([[x, R_.uniform(-.45, .45), R_.uniform(12, 25), R_.uniform(-6, 6), d, R_.uniform(120, 260), R_.uniform(-.5, .5) * w, R_.uniform(60, 130)] for x, d, w in ((-6700, 520, 1), (-5850, 860, 1), (-5420, 380, .2), (-4300, 640, .3), (-3080, 910, 1), (-2660, 430, .15), (-1890, 720, .1), (-960, 540, .6), (-430, 470, 0), (330, 660, .1), (1180, 390, .8), (1420, 830, .1), (2650, 560, .1), (3900, 760, .5), (4210, 420, .1), (5900, 640, .3))], float); DUCT[8, 1:6] = [.25, 19, 3, 470, 175]; DUCT[9, 1:6] = [-.22, 17, -4, 660, 205]
_r = np.random.default_rng(43); DUCT = np.vstack([DUCT, [[x, _r.uniform(-.4, .4), _r.uniform(13, 22), _r.uniform(-6, 6), d, _r.uniform(130, 240), 0., _r.uniform(60, 130)] for x, d in ((-7350, 640), (6550, 450), (7150, 800))]])
# the small arteries: a place each goes through, its way, its bore, its wall
ART = np.array([[-300, -960, 0, .3, .2, 1, 26, 21], [620, -1240, 0, -.2, .5, 1, 34, 26], [-1500, -1500, 0, .6, .1, 1, 42, 30], [1900, -800, 0, .1, -.4, 1, 24, 19], [-3100, -1100, 0, .5, .4, 1, 36, 27], [3300, -1750, 0, -.7, .2, 1, 44, 32], [-4700, -1800, 0, .2, .3, 1, 38, 28], [-700, -3950, 0, .4, -.2, 1, 40, 30], [2300, -4300, 0, -.3, .3, 1, 30, 24], [150, -700, 0, .5, .3, 1, 19, 16]], float); ART[:, 3:6] = norm(ART[:, 3:6])
@jit
def bone(x, y, z):
    """how far inside the bone a place is (um): a thin leaf in the fold's middle, bent, thicker here and thinner there"""
    c = -2720. + 260. * np.sin(x / 2300. + .8) + 120. * np.sin(x / 900. + 2.) + .22 * z + 55. * np.sin(x / 330. + z / 400.); h = 400. + 130. * np.sin(x / 1700. + 2.6) + 50. * np.sin(x / 520. + 1.); h *= 1 - .75 * ss(4200., 7600., abs(x + 300.)); return h - abs(y - c) * .97
@jit
def gland(x, y, z, dl):
    """how far inside a cluster of glands a place is (um)"""
    best = -1e9; low = 1 if y < -2700 else 0; x = 260. - x * .91 if low else x
    for n in range(len(DUCT)):
        D = DUCT[n]; cx = D[0] + D[1] * D[4] + 40. * np.sin(D[4] / D[7] + n) - 40. * np.sin(1. * n); a = np.arctan2(dl - D[4], x - cx); e = D[5] * (1 + .16 * np.sin(3 * a + n) + .10 * np.sin(5 * a + 2 * n)) - np.sqrt((x - cx) ** 2 * .72 + (dl - D[4] - 40) ** 2 * 1.2 + (z - D[3] - D[6] * D[4]) ** 2); best = max(best, e)
    i0 = int(np.floor(x / 470.)); j0 = int(np.floor(dl / 330.)); k0 = int(np.floor(z / 470.))
    for i in range(i0 - 1, i0 + 2):
        for j in range(max(j0 - 1, 0), min(j0 + 2, 4)):
            for k in range(k0 - 1, k0 + 2):
                q = hs(i + 700 * low, j, k)
                if q > (.52 if low else .30) - .06 * j: continue
                u = x - (i + .2 + .6 * hs(i, j + 9, k)) * 470; v = dl - (j + .35 + .4 * hs(i, j + 17, k)) * 330 - 90; w = z - (k + .2 + .6 * hs(i, j + 23, k)) * 470; a = np.arctan2(v, u); e = (120 + 105 * hs(i, j + 31, k)) * (1 + .18 * np.sin(3 * a + 9 * q) + .1 * np.sin(5 * a + 20 * q)) - np.sqrt(u * u * .7 + v * v * 1.25 + w * w)
                if v > -dl + 130: best = max(best, e)
    return min(best, dl - 105.)
@jit
def duct(x, y, z, dl):
    """the nearest duct: how far inside its bore, which one"""
    best = -1e9; m = 0; x = 260. - x * .91 if y < -2700 else x
    for n in range(len(DUCT)):
        D = DUCT[n]
        if dl > D[4] + 30 or abs(x - D[0]) > 460: continue
        t = max(dl, 0.); cx = D[0] + D[1] * t + 40. * np.sin(t / D[7] + n) - 40. * np.sin(1. * n); cz = D[3] + D[6] * t + 9. * np.sin(t / 130. + 2 * n); R = D[2] * (1 + 1.1 * np.exp(-t / 34.)) * (1 - .45 * ss(D[4] - 160, D[4], t)); e = (R - np.sqrt((x - cx) ** 2 + (z - cz) ** 2)) * .9
        if e > best: best = e; m = n
    return best, m
@jit
def artery(x, y, z):
    best = -1e9; m = 0
    for n in range(len(ART)):
        A = ART[n]; u = x - A[0]; v = y - A[1]; w = z - A[2]; t = u * A[3] + v * A[4] + w * A[5]; q = 30. * np.sin(t / 210. + n); e = A[6] - np.sqrt((u - t * A[3] - q) ** 2 + (v - t * A[4]) ** 2 + (w - t * A[5]) ** 2)
        if e > best: best = e; m = n
    # (one that runs along the bone, in and out of the cut)
    R = 58.; e = R - np.sqrt((y + 2130. - 210. * np.sin(x / 2300. + .8) - 60 * np.sin(x / 700.)) ** 2 + (z + 34. + 85. * np.sin(x / 1050. + 1.2)) ** 2)
    if e > best: best = e; m = len(ART)
    return best, m
@jit
def lake(x, y, z, dl, bo, gl, ar):
    """how far inside a pool of blood a place is (um): the wide, thin-walled veins that can swell; irregular, many run into one another"""
    if dl < 300. or bo > -60.: return -1e9
    px = x + 95. * np.sin(y / 190. + z / 260. + 1.) + 60. * np.sin(z / 170. + x / 420.); py = -dl + 62. * np.sin(x / 270. + 1.7 * np.sin(z / 300.)) + 25. * np.sin(x / 95. + 1.); pz = z + .9 * y + 80. * np.sin(x / 310. + y / 200.); A, B, C = 780., 420., 700.; i0 = int(np.floor(px / A)); j0 = int(np.floor(py / B)); k0 = int(np.floor(pz / C)); m = 1e18; bi = bj = bk = 0; bx = by = bz = 0.; low = y < -2700.
    for i in range(i0 - 1, i0 + 2):
        for j in range(j0 - 1, j0 + 2):
            for k in range(k0 - 1, k0 + 2):
                sx = (i + .1 + .8 * hs(i, j, k)) * A; sy = (j + .1 + .8 * hs(i + 91, j, k)) * B; sz = (k + .1 + .8 * hs(i, j + 91, k)) * C; d = ((px - sx) / A) ** 2 + ((py - sy) / B) ** 2 + ((pz - sz) / C) ** 2
                if d < m: m = d; bi = i; bj = j; bk = k; bx = sx; by = sy; bz = sz
    if hs(bi, bj + 7, bk) > (.60 if low else .74): return -1e9
    D = 1e9
    for i in range(bi - 1, bi + 2):
        for j in range(bj - 1, bj + 2):
            for k in range(bk - 1, bk + 2):
                if i == bi and j == bj and k == bk: continue
                if hs(i, j + 7, k) <= (.60 if low else .74) and hs(i + bi, j + bj + 13, k + bk) < .50: continue
                sx = (i + .1 + .8 * hs(i, j, k)) * A; sy = (j + .1 + .8 * hs(i + 91, j, k)) * B; sz = (k + .1 + .8 * hs(i, j + 91, k)) * C; ux = (bx - sx) / A; uy = (by - sy) / B; uz = (bz - sz) / C; l = np.sqrt(ux * ux + uy * uy + uz * uz) + 1e-9; e = (((px - .5 * (bx + sx)) / A) * ux + ((py - .5 * (by + sy)) / B) * uy + ((pz - .5 * (bz + sz)) / C) * uz) / l * 500. - 11. - 30. * hs(i * 3 + bi * 3, j + bj, k + bk + 5)
                h = max(210. - abs(D - e), 0.) / 210. if D < 1e8 else 0.; D = min(D, e) - h * h * 52.
    D += 16. * np.sin(x / 47. + 1.4 * np.sin(y / 61.)) * np.sin(y / 39. + 1.3 * np.sin(z / 55.)) + 14.
    lo = 430. + 130. * np.sin(x / 510. + 2.) + 60. * np.sin(x / 190.); return min(min(min(D, (dl - lo) * .7), min(-gl - 16., -ar - 42.)), -bo - 70.)
MARROW = (330., 210., 330.)
@jit
def marrow(x, y, z, bo):
    """how far inside one of the bone's hollows a place is"""
    if bo < 60.: return -1e9
    px = x + 40. * np.sin(y / 90. + z / 150.); py = y + 30. * np.sin(x / 130.); A, B, C = MARROW; i0 = int(np.floor(px / A)); j0 = int(np.floor(py / B)); k0 = int(np.floor(z / C)); best = -1e9
    for i in range(i0 - 1, i0 + 2):
        for j in range(j0 - 1, j0 + 2):
            for k in range(k0 - 1, k0 + 2):
                if hs(i + 5, j, k + 3) > .72: continue
                u = (px - (i + .2 + .6 * hs(i, j, k + 41)) * A) / A; v = (py - (j + .2 + .6 * hs(i, j + 41, k)) * B) / B; w = (z - (k + .2 + .6 * hs(i + 41, j, k)) * C) / C; e = (.34 + .22 * hs(i, j + 3, k) - np.sqrt(u * u + v * v + w * w)) * 230.; h = max(50. - abs(best - e), 0.) / 50.; best = max(best, e) + h * h * 12.5
    return min(best, bo - 55. - 25. * np.sin(x / 140.))
@jit
def outs(F, S, x, y, z, roof, tol):
    """how far out of everything a place is; what lies there: 0 the lining, 1 the cut, 2 a pool of blood, 3 a duct, 4 an artery, 5 a hollow of the bone, 6 not ours"""
    d = skin(F, x, y, z); h = (y - sep(S, x, z)) * .8
    if roof: return (-h, 6) if -h > d else (d, 0)
    if h > d: return h, 6
    c = face(x, y, z)
    if d > c: return d, 0
    if c > tol: return c, 1
    dl = -d; du, _ = duct(x, y, z, dl); ar, _ = artery(x, y, z); bo = bone(x, y, z); gl = gland(x, y, z, dl); la = lake(x, y, z, dl, bo, gl, max(ar, du)); best = c; k = 1
    if la > best: best = la; k = 2
    if du > best: best = du; k = 3
    if ar > best and bo < 0: best = ar; k = 4
    if bo > 60.:
        m = marrow(x, y, z, bo); m = min(m, 34. + c)   # (they are full: a shallow hollow only)
        if m > best: best = m; k = 5
    return best, k
@par
def march(F, S, B, W, n, start, P, K, G, roof):
    for iy in nb.prange(n):
        for ix in range(n):
            a = ((ix + .5) / n - .5) * W; b = (.5 - (iy + .5) / n) * W; ox = a * B[0, 0] + b * B[1, 0]; oy = a * B[0, 1] + b * B[1, 1]; oz = a * B[0, 2] + b * B[1, 2]; h = start; x = y = z = 0.; k = 0; e = W * 2e-5; tol = 1.5 * e
            for _ in range(500):
                x = ox + h * B[2, 0]; y = oy + h * B[2, 1]; z = oz + h * B[2, 2]; d, k = outs(F, S, x, y, z, roof, tol)
                if d < e or h < -start: break
                h -= max(d * .6, e)
            P[iy, ix, 0] = x; P[iy, ix, 1] = y; P[iy, ix, 2] = z; K[iy, ix] = k; e = max(W * 4e-4, .3)
            gx = outs(F, S, x + e, y, z, roof, tol)[0] - outs(F, S, x - e, y, z, roof, tol)[0]; gy = outs(F, S, x, y + e, z, roof, tol)[0] - outs(F, S, x, y - e, z, roof, tol)[0]; gz = outs(F, S, x, y, z + e, roof, tol)[0] - outs(F, S, x, y, z - e, roof, tol)[0]; l = np.sqrt(gx * gx + gy * gy + gz * gz) + 1e-9; G[iy, ix, 0] = gx / l; G[iy, ix, 1] = gy / l; G[iy, ix, 2] = gz / l
def bare(k):
    n = N0; P = np.zeros((n, n, 3)); K = np.zeros((n, n), np.int32); G = np.zeros((n, n, 3)); march(F_, S_, basis(k), WIDE[k], n, min(1.3 * WIDE[k] + 60, 14000.) if k < FLOOR else 14000., P, K, G, k >= FLOOR); np.savez(f'{WORK}/bare{k}.npz', P=P.astype(np.float32), K=K.astype(np.uint8), G=G.astype(np.float32)); say('cut', k, WIDE[k], 'kinds', np.bincount(K.ravel(), minlength=7)); return P, K, G
def got(k, f='bare'): z = np.load(f'{WORK}/{f}{k}.npz'); return {q: z[q] for q in z.files}
def quick(k):
    q = got(k); sh = np.clip(q['G'] @ KEY, 0, 1) * .8 + .2; c = np.array([[.75, .38, .32], [.8, .55, .45], [.28, .04, .05], [.75, .65, .3], [.6, .1, .08], [.7, .35, .15], [0, 0, .3]])[q['K']] * sh[..., None]; Image.fromarray((np.sqrt(np.clip(c, 0, 1)) * 255).astype(np.uint8)).resize((512, 512), Image.LANCZOS).save(f'{WORK}/bare{k}.png')

# ------------------------------------------------------------------------------------ the paint --
@par
def about_(F, P, O):
    """of each place on the cut: 0 how deep under the lining, 1 how far inside a cluster of glands, 2 inside the bone, 3 4 inside a duct's bore and which, 5 6 inside an artery's and which"""
    for iy in nb.prange(P.shape[0]):
        for ix in range(P.shape[1]):
            x = P[iy, ix, 0]; y = P[iy, ix, 1]; z = P[iy, ix, 2]; dl = -skin(F, x, y, z); o = O[iy, ix]; o[0] = dl; o[1] = gland(x, y, z, dl); o[2] = bone(x, y, z); a, b = duct(x, y, z, dl); o[3] = a; o[4] = b; a, b = artery(x, y, z); o[5] = a; o[6] = b
@par
def berries(P, cell, O):
    """the round bags of cells a gland is made of, some `cell` um apart: how far a place is from its bag's middle, from the wall to the next, a number of the bag"""
    for iy in nb.prange(P.shape[0]):
        for ix in range(P.shape[1]):
            x = P[iy, ix, 0] / cell; y = P[iy, ix, 1] / cell; z = P[iy, ix, 2] / cell; i = int(np.floor(x)); j = int(np.floor(y)); k = int(np.floor(z)); m = 9.; m2 = 9.; bx = by = bz = cx = cy = cz = 0.; h = 0.
            for a in range(i - 1, i + 2):
                for b in range(j - 1, j + 2):
                    for c in range(k - 1, k + 2):
                        u = a + .18 + .64 * hs(a, b, c + 9); v = b + .18 + .64 * hs(a + 57, b, c); w = c + .18 + .64 * hs(a, b + 91, c); d = (u - x) ** 2 + (v - y) ** 2 + (w - z) ** 2
                        if d < m: m2 = m; cx, cy, cz = bx, by, bz; m = d; bx, by, bz = u, v, w; h = hs(a + 5, b + 7, c)
                        elif d < m2: m2 = d; cx, cy, cz = u, v, w
            l = np.sqrt((bx - cx) ** 2 + (by - cy) ** 2 + (bz - cz) ** 2) + 1e-6; O[iy, ix, 0] = np.sqrt(m) * cell; O[iy, ix, 1] = (m2 - m) / (2 * l) * cell; O[iy, ix, 2] = h
def giver():
    """that story's lining: its cut face (256 x 50 um: how far the next wall is, the nucleus, what fills a cell, its kind), its cells from above, a patch of its lawn"""
    d = gzip.decompress(open(os.path.join(GIVER, 'carpet.bin'), 'rb').read()); n = struct.unpack('<I', d[4:8])[0]; h = json.loads(d[8:8 + n]); base = (8 + n + 3) // 4 * 4; I = {k: np.asarray(Image.open(io.BytesIO(d[base + o:base + o + l])).convert('RGBA')).astype(np.float32) / 255 for k, (o, l, _) in h['images'].items()}; return I
GOB = (lambda r, o: [o.append(o[-1] + r.uniform(15, 36)) for _ in range(110)] and np.array([[x, r.uniform(3.4, 4.7), r.uniform(15, 23), r.uniform(0, 6.3)] for x in o if abs(x - 1) > 21]))(np.random.default_rng(12), [-1400.])
def plump(x, dl):
    """the slime cells further than 20 um from our cell, some one in five: a full bowl on a stem that presses its neighbours aside. Where the picture of the cells is to be asked instead; how far inside such a cell a place is; which"""
    src = x.copy(); inn = np.full(x.shape, -99.); who = np.zeros(x.shape, int); t = np.clip(dl, 0, 50)
    for i, (c, w, deep, ph) in enumerate(GOB):
        m = np.abs(x - c) < 34
        if not m.any(): continue
        d = t[m]; h = (w * (.62 + .38 * smoothstep(0, 5, d)) * smoothstep(deep + 9, deep - 5, d) + .55) * smoothstep(49, 40, d); u = x[m] - c - (1.1 * np.sin(d / 9. + ph) - 1.1 * np.sin(ph)); a = np.abs(u); src[m] += np.where(a > h, -np.sign(u) * h * np.exp(-np.maximum(a - h, 0) / 8.), 0); v = h - a; q = inn[m]; k = v > q; q[k] = v[k]; inn[m] = q; g = who[m]; g[k] = i; who[m] = g
    return src, inn, who
@par
def dots2(u, v, O):
    """how far each place is from the nearest of many scattered points in the plane, one a unit"""
    for iy in nb.prange(u.shape[0]):
        for ix in range(u.shape[1]):
            x = u[iy, ix]; y = v[iy, ix]; i = int(np.floor(x)); j = int(np.floor(y)); m = 9.
            for a in range(i - 1, i + 2):
                for b in range(j - 1, j + 2): d = (a + .12 + .76 * hs(a, b, 77) - x) ** 2 + (b + .12 + .76 * hs(a + 57, b, 78) - y) ** 2; m = min(m, d)
            O[iy, ix] = np.sqrt(m)
def spots2(u, v): O = np.zeros(u.shape); dots2(u, v, O); return O
def tile(a, u, v, soft=0.):
    """a repeating picture at places u, v (0 to 1 a turn), softened to `soft` of its own pixels"""
    if soft > .7: a = np.stack([ndimage.gaussian_filter(a[..., c], soft * .5, mode='wrap') for c in range(a.shape[2])], -1)
    h, w = a.shape[:2]; return np.stack([ndimage.map_coordinates(a[..., c], [v * h - .5, u * w - .5], order=1, mode='grid-wrap') for c in range(a.shape[2])], -1)
def paint(k):
    q = got(k); P = q['P'].astype(np.float64); N = q['G'].astype(np.float64); K = q['K']; n = P.shape[0]; B = basis(k); um = WIDE[k] / n; no = Noise(5); n2 = Noise(8); x, y, z = P[..., 0], P[..., 1], P[..., 2]; r = np.sqrt((P * P).sum(-1)); roof = k >= FLOOR; O = np.zeros((n, n, 7)); about_(F_, P, O) if not roof else None; dl, gl, bo = O[..., 0], O[..., 1], O[..., 2]; H_ = giver()
    top = (K == 0); cutf = (K == 1); gloss = np.full((n, n), .6); lift = np.zeros((n, n)); fine = np.clip(1.2 - um / 2.2, 0, 1); T = lambda e, w=0.: smoothstep(w - .5 * um - .2, w + .5 * um + .2, e)
    slow = .6 * no(P / 1900.) + .4 * no(P / 620. + 3); mid = no(P / 150. + 7)
    # ---- the lining from above: wet, rose, a fine net of vessels under it, here and there a mouth of a gland; close to, the lawn of hairs with its bald, domed slime cells
    vein = smoothstep(.13, .0, np.abs(no(P / 1500. + 13) + .35 * no(P / 420. + 5))) * smoothstep(-.1, .5, no(P / 2600. + 31)); vein2 = smoothstep(.10, .0, np.abs(no(P / 460. + 23) + .3 * no(P / 130.))) * .6
    skin_ = mixc(C_('#9c463f'), C_('#bd6c61'), .5 + .8 * slow); skin_ = mixc(skin_, C_('#7c1f22'), .55 * vein + .30 * vein2 * min(1, 30 / um)); skin_ = skin_ * (1 + .10 * mid + .08 * no(P / 46.) * min(1, 12 / um))[..., None]; gl_top = np.full((n, n), .95)
    LAWN = np.array([.455, .142, .103]); skin_ = mixc(skin_, LAWN * (1 + .26 * slow + .10 * mid)[..., None], .85 * smoothstep(3000, 500, r) * (1 - .5 * vein)); f_ = smoothstep(1200, 5500 if roof else 8000, r) * (.97 if roof else .85)   # (told by the place alone, not by the plate, so that no plate's edge shows)
    if f_.any(): wr = .5 + .5 * np.sin((x if roof else z) / 210. + 2.2 * no(P / 900.) + 1.2 * no(P / 340.)); skin_ = mixc(skin_, mixc(C_('#a8675c'), C_('#cb958a'), .5 + .5 * slow + .3 * (wr - .5)) * np.array([.84, .60, .66] if roof else [.74, .50, .56]) * (1 + .10 * mid)[..., None], f_ * (1 - .55 * vein))
    if um < 9 and top.any():
        near_ = smoothstep(9., 2.2, um); u, v = x / 256., -z / 256.; c = tile(H_['cells'], u, v, um * 2.); gb = smoothstep(.45, .75, c[..., 3]); wall = c[..., 2] * 3; dx, dz = (c[..., 0] - .5) * 16, (c[..., 1] - .5) * 16; fu = tile(H_['fur'], (x + .20 * z) / 24., -z / 24., um * 21.); a_ = 2 * np.pi * (x * .037 + z * .0165) + 2.6 * no(P / 70.) + 1.2 * no(P / 31.); wave = .5 + .5 * np.sin(a_); gust = smoothstep(-.35, .55, no(P / 190. + 11)); wave = 1 - gust * (1 - wave)
        h = fu[..., 2] * (.55 + .45 * wave); tuft = .5 + .5 * n2(P * np.array([1 / 3.4, 1, 1 / 1.7])); h = np.clip(h * .75 + .35 * tuft - .12, 0, 1); lawn = mixc(np.array([.23, .046, .038]), np.array([.64, .325, .245]), smoothstep(.12, .95, h)) * (.80 + .34 * fu[..., 3])[..., None]; lawn = lawn * (.80 + .24 * smoothstep(.2, .95, wave))[..., None]; dome_ = np.sqrt(np.clip(1 - (dx * dx + dz * dz) / 11., 0, 1)); gob = mixc(np.array([.40, .15, .11]), np.array([.62, .39, .28]), dome_)
        lawn = mixc(lawn, gob, gb * min(1, 4 / um)); lawn = lawn * (skin_ / lawn[top].mean(0)); skin_ = mixc(skin_, lawn, near_ * (.35 + .65 * smoothstep(1.9, .45, um))); lift += top * near_ * 5. * smoothstep(-5, -20, z) * smoothstep(2.6, 1.2, um) + top * near_ * (gb * dome_ * 2.4 + (1 - gb) * (h * 4.2 + wave * 1.6)) * min(1, 3 / um) * smoothstep(0, 6, r - 2); gl_top = np.where(gb > .5, .9, .95 - .55 * near_)
        for D in DUCT: m = np.hypot(x - D[0], z - D[3]); skin_ = mixc(skin_, np.array([.30, .05, .05]), smoothstep(1.9, 1.1, m / D[2]) * .8)
    alb = skin_.copy(); gloss = np.where(top, gl_top, gloss)
    if not roof:
        # ---- the loose tissue: pale threads that run along the lining, small dark cells between them, many right under the lining, and the finest vessels
        W = np.array([1 / 46., 1 / 7., 1 / 46.]); w_ = P + np.stack([0 * x, 26 * no(P / 210. + 3) + 9 * no(P / 62.), 0 * x], -1); co = (.6 * no(w_ * W) + .4 * n2(w_ * W * 2.3 + 7)) * min(1, 6 / um); lp = mixc(C_('#86392f'), C_('#b57463'), .5 + .55 * co + .6 * slow + .35 * mid); lp = mixc(lp, C_('#c98f78'), smoothstep(.25, .7, no(w_ * np.array([1 / 150., 1 / 26., 1 / 150.]) + 19)) * .5); lp = lp * (1 - .22 * smoothstep(260, 40, dl))[..., None]; lp = mixc(lp, C_('#96382f') * (1 + .5 * slow + .35 * mid)[..., None], .62 * smoothstep(900, 4200, r)); lift += cutf * co * 1.5 * min(1, 5 / um)
        if um < 5: d = spots(P * np.array([.8, 1.25, .8]), 15.); crowd = np.clip(.25 + .75 * smoothstep(240, 50, dl) + .5 * no(P / 90. + 2), 0, 1); hit = smoothstep(.20 + .13 * um / 4, .12, d - .10 * crowd) * smoothstep(-.35, .1, no(P / 24. + 40) + crowd - .55); lp = mixc(lp, C_('#4c2a45'), hit * .80 * min(1, 2.6 / um)); lift += cutf * hit * .9
        c_ = spots2((x * .40 + 9 * no(P / 60.)) / 44., (dl + 7 * no(P / 45. + 9)) / 44.); near_v = smoothstep(56, 62, dl) * smoothstep(420, 150, dl); cap = smoothstep(.115 + .4 * um / 44, .085, c_) * near_v; rim_ = smoothstep(.165 + .4 * um / 44, .135, c_) * near_v; lp = mixc(lp, C_('#cf9a86'), rim_ * .7 * min(1, 5 / um)); lp = mixc(lp, C_('#640f10'), cap * .92 * min(1, 7 / um)); lift += cutf * (rim_ * .8 - cap * 2.4)
        alb = np.where(cutf[..., None], lp, alb)
        # ---- the bone: ivory, in fine layers, its cells as dark specks; a pale skin round it; its hollows full of red marrow and fat
        bn = T(bo) * cutf; lay = no(np.stack([x / 260., (y + 26 * no(P / 120.)) / 13., z / 260.], -1)); ivory = mixc(C_('#a87f68'), C_('#caa389'), .5 + .7 * lay * min(1, 9 / um) + .4 * no(P / 210.)); ivory = mixc(ivory, C_('#6f4334'), smoothstep(.16, .09, spots(P * np.array([.6, 1.6, .8]), 26.)) * min(1, 5 / um) * .75); alb = mixc(alb, ivory, bn); lift += bn * 5; peri = np.exp(-((bo + 20) / (22 + .5 * um)) ** 2) * cutf; alb = mixc(alb, C_('#cfa18c'), peri * .7)
        mr = (K == 5); fat = spots(P, 58.); fd = smoothstep(.52, .40, fat); marrow_ = mixc(C_('#7a1f1a') * (1 + .5 * n2(P / 8.) * min(1, 8 / um))[..., None], C_('#cf9f72'), fd * .75 * min(1, 14 / um)); alb = np.where(mr[..., None], marrow_, alb); lift += mr * fd * 6; gloss = np.where(mr, .8, gloss)
        # ---- the glands: bags of wedge-shaped cells about a fine bore, the watery ones darker, the slimy ones pale; a thin sleeve round a cluster
        g_ = T(gl) * cutf * (1 - bn)
        if g_.any() and um < 14:
            A = np.zeros((n, n, 3)); berries(P + 5 * np.stack([no(P / 30.), no(P / 30. + 5), 0 * x], -1), 47., A); r1, rb, h = A[..., 0], A[..., 1], A[..., 2]; slimy = h < .42; bag = mixc(C_('#a85c4a'), C_('#c98468'), .5 + .5 * n2(P / 3.) * min(1, 3 / um)); bag = np.where(slimy[..., None], mixc(C_('#d0a07c'), C_('#e8c9a0'), .5 + .8 * n2(P / 2.6 + 4) * min(1, 3 / um)), bag)
            if um < 4: ang = spots(P, 10.5); nu = smoothstep(.36, .26, ang) * smoothstep(1.6, 3.4, rb) * smoothstep(10.5, 7.5, rb); bag = mixc(bag, C_('#55304c'), nu * .85 * min(1, 2.2 / um)); rays = spots(P + 40, 9.5); bag = bag * (1 - .20 * smoothstep(.42, .60, rays) * min(1, 1.6 / um))[..., None]
            bore = smoothstep(6.5 + .4 * um, 3.5 - .4 * um, r1 + 1.5 * no(P / 4.)); bag = mixc(bag, C_('#5a1d18'), bore * .85 * min(1, 5 / um)); gap = smoothstep(2.6 + .4 * um, .6, rb); bag = mixc(bag, C_('#7c352c'), gap * .75 * min(1, 5 / um)); alb = mixc(alb, bag, g_); lift += g_ * (3.2 * np.sqrt(np.clip(rb / 14, 0, 1)) - 3.4 * bore - 1.) * min(1, 9 / um)
        elif g_.any(): alb = mixc(alb, mixc(C_('#b06c57'), C_('#d09a80'), .5 + .6 * no(P / 45.)), g_ * .85)
        rim = np.exp(-((gl + 9) / (9 + .5 * um)) ** 2) * cutf * (gl > -40) * (1 - bn); alb = mixc(alb, C_('#d3a58a'), rim * .45)
        # ---- what is round the bores: a duct's two rows of cells, an artery's rings of muscle, the thin lining of the pools
        du, wh = O[..., 3], O[..., 4].astype(int); w = 15.; db = smoothstep(-w - .5 * um, -w + .5 * um, du) * cutf * (dl < DUCT[wh, 4] + 20); dc = mixc(C_('#c08062'), C_('#dba684'), .5 + .5 * n2(P / 4.) * min(1, 4 / um))
        if um < 4: s2 = spots(P, 8.2); dc = mixc(dc, C_('#54304e'), smoothstep(.40, .28, s2) * np.maximum(np.exp(-((du + 5) / 2.6) ** 2), np.exp(-((du + 11.5) / 2.4) ** 2)) * .85)
        alb = mixc(alb, dc, db); lift += db * 1.6; ar, wa = O[..., 5], O[..., 6].astype(int); ww = np.r_[ART[:, 7], 34.][wa]; ab = smoothstep(-ww - .5 * um, -ww + .5 * um, ar) * cutf; ring = .5 + .5 * np.sin(ar * 2 * np.pi / 5.4 + 2.2 * no(P / 17.)); alb = mixc(alb, mixc(C_('#a04234'), C_('#c96f58'), ring * min(1, 2.2 / um) + .5 * (1 - min(1, 2.2 / um))), ab); alb = mixc(alb, C_('#e0b295'), np.exp(-((ar + 2.2) / (1.4 + .5 * um)) ** 2) * ab * .8); alb = mixc(alb, C_('#cf9c84'), np.exp(-((ar + ww + 7) / (8 + .4 * um)) ** 2) * cutf * .55); lift += ab * 3.5
        pool = K == 2
        if pool.any(): e = ndimage.distance_transform_edt(~pool) * um; wl = smoothstep(17 + um, 5, e) * cutf * (1 - bn); alb = mixc(alb, mixc(C_('#a04a3e'), C_('#cf8a74'), .5 + .8 * no(w_ * np.array([1 / 60., 1 / 9., 1 / 60.]))), wl * .8); alb = mixc(alb, C_('#e4b59c'), smoothstep(3.5 + .8 * um, 1., e) * cutf * .75 * (1 - bn)); lift += wl * 2.
        # ---- the lining cut through: tall cells side by side, their kernels at many heights, small ones at the foot, and every so often a plump one full of slime; under them a clear pale skin
        D50 = 50.; ep = smoothstep(D50 + .5 * um, D50 - .5 * um, dl) * cutf; soft = um * 8.
        if ep.any() and um < 14:
            xs, bowl, who = plump(x, dl); xs = xs + 6. * smoothstep(140, 260, np.abs(x)) * no(P * np.array([1 / 40., .01, .01])); f = tile(H_['face'], xs / 256. + .5, np.clip(dl / D50, .002, .998) , min(soft, 9)); wall, nu, fill, gb = f[..., 0] * 2, (f[..., 1] - .5) * 4, f[..., 2], np.clip((f[..., 3] - .5) * 2, 0, 1); own = np.clip(.5 - f[..., 3], 0, .5) * (gb < .02); inb = smoothstep(-.5 * um, .5 * um, bowl); wall = np.where(bowl > 0, bowl, np.minimum(wall, -bowl)); G_ = GOB[who]; full = inb * smoothstep(G_[..., 2] + 4, G_[..., 2] - 1, dl); gb = np.maximum(gb * (1 - inb), full); nu = np.where(bowl > -.2, np.minimum(bowl, 2.6 - np.abs(dl - G_[..., 2] - 5.) * .8), nu); drops = spots2(x / 1.9, dl / 1.9); fill = np.where(full > .3, np.clip(1.15 - .75 * drops, 0, 1), fill)
            cy = mixc(np.array([.42, .118, .105]), np.array([.68, .285, .235]), .5 * smoothstep(.3, .72, fill) + .4 * smoothstep(.1, 1.8, wall) + .25 * n2(P / 1.1) * fine); cy = cy * (.80 + 1.5 * own + .10 * no(P / 3.))[..., None]; band = smoothstep(1.5, 3, dl) * smoothstep(15, 8, dl); cy = mixc(cy, np.array([.46, .13, .10]), .45 * band * smoothstep(.55, .8, fill) * fine)
            mu = mixc(np.array([.42, .19, .13]), np.array([.74, .50, .345]), smoothstep(.45, .95, fill) * (.7 + .3 * fine)); mu = mixc(mu, np.array([.55, .20, .15]), smoothstep(1.3, 0, wall) * .7); cy = mixc(cy, mu, gb * smoothstep(12, 4, um)); nin = smoothstep(-.3 - .5 * um, .3 + .5 * um, nu); nc = mixc(np.array([.135, .040, .115]), np.array([.30, .115, .235]), .5 + .7 * n2(P / 1.3 + 9)); nc = nc * (.85 + .35 * smoothstep(0, 2, nu))[..., None]; cy = mixc(cy, nc, nin * .92 * (1 - gb)); cy = mixc(cy, np.array([.17, .045, .045]), smoothstep(.10 + 1.1 * um, 0, wall) * (.85 if um < .5 else .55 * min(1, .9 / um))); cy = mixc(cy, np.array([.90, .52, .42]), np.exp(-((wall - .34) / .16) ** 2) * .28 * (um < .3)); cy = cy * (.66 + .34 * smoothstep(0, 1.6, wall))[..., None]
            alb = mixc(alb, cy, ep); lift += ep * (1.5 * np.sqrt(np.clip(wall / 2.2, 0, 1)) + 1.1 * gb + .7 * nin * np.clip(nu, 0, 1.5) + .25 * (fill - .5) * fine) * min(1, 2 / um); gloss = np.where(ep > .5, .55 + .35 * gb, gloss)
        elif ep.any(): alb = mixc(alb, mixc(C_('#8d4544'), C_('#b7685a'), .5 + .5 * no(P / 30.)), ep)
        bm = smoothstep(D50 - .5 * um, D50 + .5 * um, dl) * smoothstep(D50 + 7.4 + .5 * um, D50 + 4.6 - .5 * um, dl + 1.2 * no(P / 22.)) * cutf; alb = mixc(alb, np.array([.50, .285, .215]) * (1 + .30 * co + .12 * n2(P * np.array([1 / 9., 1 / 1.1, 1 / 9.])) * fine)[..., None], bm * .92); lift += bm * .4
        if um > 1.2: alb = mixc(alb, np.array([.66, .36, .28]), smoothstep(7, 0, dl) * cutf * (dl > -2) * .5 * min(1, 7 / um))   # (the hairs, too small to tell: a pale edge)
        # ---- inside the bores: wet, wine-red, dark a little way down
        inn = (K >= 2) & (K <= 4); lin_ = np.array([[.5] * 3, [.5] * 3, lin('#8f2c2c'), lin('#b8795c'), lin('#a44a3a'), [.5] * 3, [0., 0., 0.]])[K]; alb = np.where(inn[..., None], lin_ * (1 + .22 * no(P / 90.) + .12 * no(P / 26.) * min(1, 20 / um))[..., None], alb); gloss = np.where(inn, .95, gloss)
    # ---- how it stands, and the light on it: as in models/lv_cut.py
    H = P @ B[2]; lift += (.45 * um * no(P / (8 * um)) * (um > 1)) * (cutf | top) + cutf * 1.6 * no(P / 38.) * min(1, 8 / um) * smoothstep(30, 90, r); H2 = H + lift / np.maximum((N * B[2]).sum(-1), .35); q = np.stack([P @ B[0], P @ B[1]], -1); P2 = q[..., :1] * B[0] + q[..., 1:] * B[1] + H2[..., None] * B[2]
    N2 = norm(np.cross(np.gradient(P2, axis=0), np.gradient(P2, axis=1))); N2 = np.where(((N2 * B[2]).sum(-1) < 0)[..., None], -N2, N2); ao = np.zeros((n, n)); sky(P2, N2, WIDE[k] / 9., ao); near_ = np.zeros((n, n)); sky(P2, N2, 7. if um < .5 else 18. if um < 3 else 70., near_); ao = np.clip(ao, .05, 1) * np.clip(.35 + .65 * near_, 0, 1); L = B @ KEY; sun = np.zeros((n, n)); lamp(H2, L, um, .30, sun)
    if roof: sun = np.clip(sun * .55 + .25, 0, 1); front = smoothstep(-5200, 2600, z); warm = (.16 + .84 * front)[..., None] * np.array([1.05, .92, .88])
    nk = np.clip((N2 @ KEY + .25) / 1.25, 0, 1) * sun; nr = np.clip(N2 @ RIM, 0, 1) * ao; up = .5 + .5 * N2[..., 1]; E = nk[..., None] * np.array([1.95, 1.76, 1.60]) + (ao * up)[..., None] * np.array([.44, .38, .37]) + nr[..., None] * np.array([.40, .36, .38]) + ((1 - ao) * .07)[..., None] * np.array([1., .2, .14])
    if roof: E = (np.clip(N2 @ norm(np.array([-.35, -.45, .8])), 0, 1) * ao)[..., None] * np.array([1.42, 1.30, 1.22]) * warm + (ao[..., None] * np.array([.36, .30, .28])) * warm
    else: E = E * (1 - .72 * smoothstep(-1500, -4200, z) * top)[..., None]   # (in under the fold above it is dark)
    for c, s_ in enumerate((8., 3., 2.)):
        g = min(s_ / um, 26); E[..., c] = .62 * E[..., c] + .38 * ndimage.gaussian_filter(E[..., c], g) if g > .4 else E[..., c]
    if not roof and inn.any(): c0 = np.zeros((n, n)); faced(P, c0); fall = np.exp(np.minimum(c0, 0) / np.select([K == 2, K == 3], [230., 46.], 60.)); E = np.where(inn[..., None], E * (.20 + .80 * fall)[..., None], E)
    if k < 2 and not roof: j = ndimage.maximum_filter(H2, 7) - ndimage.minimum_filter(H2, 7); j = ndimage.gaussian_filter(smoothstep(1500, 3200, j), 1.5) * (1 - cutf if 'cutf' in locals() else 1.); E = E * (1 - .88 * j)[..., None]; gloss = gloss * (1 - .8 * j)   # (where the fold ends and one looks past its edge at what lies behind: the picture is drawn out there, so it is dark)
    c = np.clip(alb * E, 0, 4); mask = K != 6; np.savez(f'{WORK}/plate{k}.npz', c=c.astype(np.float32), n=N2.astype(np.float32), h=H2.astype(np.float32), g=gloss.astype(np.float32), a=ao.astype(np.float32), m=mask); say('painted', k, 'mean', c[mask].mean(0).round(3), 'lift', lift.min().round(1), lift.max().round(1))
@par
def faced(P, O):
    for i in nb.prange(P.shape[0]):
        for j in range(P.shape[1]): O[i, j] = face(P[i, j, 0], P[i, j, 1], P[i, j, 2])
def sheet(ks, px=640):
    A = []
    for k in ks: q = got(k, 'plate'); A.append(Image.fromarray((np.clip(film_(q['c'] * q['m'][..., None]), 0, 1) * 255).astype(np.uint8)).resize((px, px), Image.LANCZOS))
    w = min(3 if len(A) > 4 else 2, len(A)); S = Image.new('RGB', (w * px, -(-len(A) // w) * px)); [S.paste(a, (i % w * px, i // w * px)) for i, a in enumerate(A)]; S.save(f'{WORK}/sheet.jpg', quality=92); say('sheet', ks)
NET = 161
def seams():
    """twelve borders of the giver's cut face, six on each side of the middle cell, every 3 um down, a tenth of a micrometre: SEAMS in sets/ns_cut.js, along which our wall is cut open"""
    w = giver()['face'][..., 0] * 2; h, n = w.shape; xs = (np.arange(n) + .5) / n * 256 - 128; A = []
    for x in (-32.6, -26.9, -19.2, -13.2, -9.4, -3.2, 5.6, 7.3, 11.7, 16.4, 20.3, 26.2):
        q = []
        for d in range(0, 49, 3):
            for y in [max(2, int(d / 50 * h))] if d == 0 else range(int((d - 3) / 50 * h), min(int(d / 50 * h), h - 3) + 1, 3): i = np.where(np.abs(xs - x) < .9)[0]; x = float(xs[i[np.argmin(w[max(y, 2)][i] + .25 * np.abs(xs[i] - x))]])
            q.append(round(x * 10))
        A.append(q)
    A = np.array(A); A[5] = np.minimum(A[5], A[6] - 20); A[6] = np.maximum(A[6], A[5] + 20)   # (the middle cell's foot: never quite shut)
    for i in range(4, -1, -1): A[i] = np.minimum(A[i], A[i + 1] - 12)
    for i in range(7, 12): A[i] = np.maximum(A[i], A[i - 1] + 12)
    return A.T.flatten().tolist()
def packed(q=(58, 48)):
    """data/ns_cut.bin: as models/lv_cut.py has it (packed); where a plate shows what belongs to the other stack its gleam is nought"""
    im = {}; arr = {}; meta = {'net': NET, 'plates': [], 'floor': FLOOR}
    def pic(a, quality): b = io.BytesIO(); Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)).save(b, 'WEBP', method=6, quality=quality); return b.getvalue()
    for k in range(LAST):
        z = got(k, 'plate'); n = z['h'].shape[0]; B = basis(k); m = z['m']; idx = ndimage.distance_transform_edt(~m, return_distances=False, return_indices=True) if not m.all() else None; fill = (lambda a: a[idx[0], idx[1]]) if idx is not None else (lambda a: a)
        im[f'c{k}'] = pic(np.sqrt(np.clip(fill(z['c']) / 1.55, 0, 1)), q[0]); N = fill(z['n']) @ B.T; m = ndimage.binary_erosion(m, border_value=1); g = np.where(m, np.maximum(z['g'] * (.35 + .65 * z['a']), .30), 0.); im[f'n{k}'] = pic(np.stack([N[..., 0] * .5 + .5, N[..., 1] * .5 + .5, g], -1), q[1])
        t = np.linspace(0, n - 1, NET); h = ndimage.map_coordinates(ndimage.gaussian_filter(fill(z['h']).astype(float), n / NET * .35), np.meshgrid(t, t, indexing='ij'), order=1); h = eased(h, 1.6 * WIDE[k] / (NET - 1)); lo, hi = float(h.min()), float(h.max()); v = np.round((h - lo) / (hi - lo) * 65535).astype(np.int64); d = np.diff(v, axis=0, prepend=0); d = np.diff(d, axis=1, prepend=0); arr[f'h{k}'] = (d & 65535).astype(np.uint16).ravel(); meta['plates'].append({'k': k, 'w': WIDE[k], 'tilt': TILT[k], 'lo': lo, 'hi': hi})
    film(data_file(__file__, 'ns_cut'), arrays=arr, images=im, meta=meta)
if __name__ == '__main__' and len(sys.argv) > 1:
    a, ks = sys.argv[1], [int(q) for q in sys.argv[2:] if q.isdigit()]
    if a == 'seams': print(json.dumps(seams(), separators=(',', ':')))
    if a == 'field': field()
    if a == 'cut': [(bare(k), quick(k)) for k in ks or range(LAST)]
    if a == 'paint': [paint(k) for k in ks or range(LAST)]; sheet(ks or range(LAST))
    if a == 'sheet': sheet(ks or range(LAST))
    if a == 'pack': packed()
