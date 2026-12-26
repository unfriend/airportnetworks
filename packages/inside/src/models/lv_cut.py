"""The liver cut open: one unbroken cut from the skin down to one cell, as nested plates (data/lv_cut.bin; sets/lv_cut.js draws them; notes/lv_cut.md says what the numbers follow).
Everything is grown here, nothing is a person's tissue. Frame: micrometres, 0 the cell the way goes to, 6 mm under the skin; y out of the organ, z towards who looks, x to the right.
  python lv_cut.py cut <k ..>      each plate's bare cut (where the skin of what is there lies), kept in $LV_WORK
  python lv_cut.py grow            the channels on it, first on the plate that shows them best, then out and in
  python lv_cut.py paint <k ..>    colour, height, light;   sheet <k ..>: one picture of them;   pack: data/lv_cut.bin"""
import os, sys, tempfile, io, json
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', '..', '..', '..', 'tools', 'forms'))
from kit import *
import numba as nb
from scipy import ndimage
from scipy.spatial import cKDTree
from PIL import Image
nb.set_num_threads(int(os.environ.get('LV_CPU', 2)))
WORK = os.environ.get('LV_WORK') or os.path.join(tempfile.gettempdir(), 'lv-work'); os.makedirs(WORK, exist_ok=True)
# the plates: how wide (um), and how steeply each is looked down on: where the way's eyes stand when that one fills the view (page and headset in the middle)
WIDE = [64000., 25600., 10240., 4096., 1640., 655., 262., 105., 42.]; TILT = [84., 76., 60., 47., 42., 42., 42., 42., 42.]
N0 = int(os.environ.get('LV_PX', 1024)); jit = nb.njit(cache=True, fastmath=True); par = nb.njit(cache=True, fastmath=True, parallel=True)
DEG = np.pi / 180
def basis(k): e = TILT[k] * DEG; return np.array([[1, 0, 0], [0, np.cos(e), -np.sin(e)], [0, np.sin(e), np.cos(e)]])   # (rows: right, up in the picture, towards the eye)

# ------------------------------------------------------------------------- what the liver is --
L_ = 1130.; PHI = 22 * DEG; S0 = (225., -30.)   # (from one lobule's middle to the next; how the lattice lies; the middle vein of the lobule our cell is in)
@jit
def hs(i, j, k):
    a = (i * 73856093) ^ (j * 19349663) ^ (k * 83492791); a = (a ^ (a >> 13)) * 1274126177; a = a ^ (a >> 16); return (a & 0xffffff) / 16777216.
@jit
def ss(a, b, x):
    t = (x - a) / (b - a); t = 0. if t < 0 else 1. if t > 1 else t; return t * t * (3 - 2 * t)
@jit
def seed(i, j):
    u = i * L_ + j * L_ * .5; v = j * L_ * .8660254; jj = 0. if (i == 0 and j == 0) else .17 * L_; u += jj * (2 * hs(i, j, 1) - 1); v += jj * (2 * hs(i, j, 2) - 1); c = np.cos(PHI); s = np.sin(PHI); return S0[0] + c * u - s * v, S0[1] + s * u + c * v
@jit
def flat(x, y, z):
    """a place's own place in the plane across the lobules: they lean, each region another way"""
    r = np.sqrt(x * x + y * y + z * z); w = ss(500., 3500., r); tx = .10 + w * .55 * np.sin(x / 3300. + 1.7 * np.sin(z / 4100. + .4) + .6); tz = -.05 + w * .55 * np.sin(z / 2900. + 1.6 * np.sin(x / 3700. + 2.) - y / 5200.); q = 26. * np.sin(y / 210. + x / 900.); return x + tx * y + q * .8, z + tz * y + 22. * np.sin(y / 260. + 1.7) - 22. * np.sin(1.7)
@jit
def near(u, v):
    """the nearest middle vein (its two numbers, its place, how far) and how far the second is"""
    c = np.cos(PHI); s = np.sin(PHI); a = c * (u - S0[0]) + s * (v - S0[1]); b = -s * (u - S0[0]) + c * (v - S0[1]); j0 = int(np.floor(b / (L_ * .8660254) + .5)); i0 = int(np.floor((a - j0 * L_ * .5) / L_ + .5)); d1 = 1e18; d2 = 1e18; bi = 0; bj = 0; bu = 0.; bv = 0.
    for j in range(j0 - 2, j0 + 3):
        for i in range(i0 - 2, i0 + 3):
            x, y = seed(i, j); d = (u - x) ** 2 + (v - y) ** 2
            if d < d1: d2 = d1; d1 = d; bi = i; bj = j; bu = x; bv = y
            elif d < d2: d2 = d
    return bi, bj, bu, bv, np.sqrt(d1), np.sqrt(d2)
@jit
def corner(i, j, up):
    """a corner where three lobules meet: the middle of the circle through their veins"""
    ax, ay = seed(i, j); bx, by = seed(i + 1, j) if up else seed(i, j + 1); cx, cy = seed(i, j + 1) if up else seed(i - 1, j + 1)
    d = 2 * (ax * (by - cy) + bx * (cy - ay) + cx * (ay - by)); a2 = ax * ax + ay * ay; b2 = bx * bx + by * by; c2 = cx * cx + cy * cy; return (a2 * (by - cy) + b2 * (cy - ay) + c2 * (ay - by)) / d, (a2 * (cx - bx) + b2 * (ax - cx) + c2 * (bx - ax)) / d
@jit
def tract(u, v):
    """the nearest tract: how far its middle is, its size (0: too small to see), its three pipes' places from it: vein, artery, duct"""
    c = np.cos(PHI); s = np.sin(PHI); a = c * (u - S0[0]) + s * (v - S0[1]); b = -s * (u - S0[0]) + c * (v - S0[1]); j0 = int(np.floor(b / (L_ * .8660254))); i0 = int(np.floor((a - j0 * L_ * .5) / L_)); best = 1e18; bx = 0.; by = 0.; bi = 0; bj = 0; bk = 0
    for j in range(j0 - 1, j0 + 2):
        for i in range(i0 - 1, i0 + 3):
            for k in range(2):
                x, y = corner(i, j, k == 0); d = (u - x) ** 2 + (v - y) ** 2
                if d < best: best = d; bx = x; by = y; bi = i; bj = j; bk = k
    q = hs(bi, bj, 11 + bk); R = 72. + 62. * hs(bi, bj, 13 + bk) if q > .16 else 30.
    return bx, by, np.sqrt(best), R, hs(bi, bj, 15 + bk) * 6.2832
# the vessels too wide for a lobule's middle or corner, by hand: ends, radius of the bore, thickness of the wall, kind (0 a liver vein, 1 a portal vein in its white sheath, 2 artery, 3 duct)
BIG = np.array([
    [-9000, 3300, -3300, 9500, 2100, -3900, 560, 26, 0], [-5200, 900, 5200, -4300, 5200, -700, 330, 20, 0], [3400, 1900, 7400, 6400, 5000, 1100, 250, 18, 0],
    [2300, 2300, -1500, 9000, 3700, 5200, 520, 60, 1], [2300, 2950, -1100, 9000, 4350, 5600, 105, 60, 2], [2100, 1700, -900, 8800, 3100, 5800, 130, 45, 3],
    [-7600, 3000, 3900, -900, 2500, 9000, 300, 46, 1], [-7600, 3400, 4100, -900, 2900, 9200, 62, 42, 2], [-7700, 2650, 4200, -1000, 2150, 9300, 76, 36, 3]], float)
@jit
def pipe(x, y, z, b):
    dx = b[3] - b[0]; dy = b[4] - b[1]; dz = b[5] - b[2]; t = ((x - b[0]) * dx + (y - b[1]) * dy + (z - b[2]) * dz) / (dx * dx + dy * dy + dz * dz); w = 160. * np.sin(6 * t + b[0]); u = 120. * np.sin(7 * t + b[2])
    return np.sqrt((x - b[0] - t * dx) ** 2 + (y - b[1] - t * dy - w) ** 2 + (z - b[2] - t * dz - u) ** 2), t
SKIN = 6000.
@jit
def bow(x, z): return SKIN - (x * x + (z - 800.) ** 2) / 170000. + 60. * np.sin(x / 5200. + 1.) * np.sin(z / 6100.)
CE = np.cos(42 * DEG); SE = np.sin(42 * DEG)
@jit
def cut(x, y, z):
    """how far a place stands out of the liver (um, below nought inside it): a leaning cleft with our cell where it narrows, which opens upwards into a bowl, and the bowl through the skin"""
    r = np.sqrt(x * x + y * y + z * z); h = y * SE + z * CE; q = y * CE - z * SE; a = np.arctan2(q, x); wob = 1. + .10 * np.sin(2 * a + .8 * np.log(r + 30.)) + .06 * np.sin(5 * a - 1.3 * np.log(r + 30.) + 1.)
    ay = (.92 if q > 0 else 1.06) * wob; ax = .50 * wob; H = np.sqrt((ay * q) ** 2 + (ax * x) ** 2 + 30. ** 2) - 30.; H += .035 * r * np.sin(3 * a + 2.2 * np.log(r + 60.)) * ss(60., 400., r)
    cone = (h - H) * .70
    zc = z - 1500. * ss(600., 5000., r); xc = x * (.80 if x > 0 else .90); p = np.sqrt(xc * xc + zc * zc); g = 1.02 * (np.sqrt(p * p + 500. ** 2) - 500.) * (.30 + .55 * ss(3000., 9000., p)); g += 160. * np.sin(x / 1900. + 1.) * np.sin(z / 1500.) * ss(900., 4000., p); bowl = (y - g) * .78
    w = ss(900., 5200., r); d = cone * (1 - w) + bowl * w; k = 260.; e = y - bow(x, z); m = max(k - abs(d - e), 0.) / k; return max(d, e) + m * m * m * k / 6.
@jit
def bores(x, y, z):
    """the bores that run through it: how far inside one (above nought in it), which kind"""
    u, v = flat(x, y, z); i, j, su, sv, d1, d2 = near(u, v); a = np.arctan2(v - sv, u - su); R = (24. + 24. * hs(i, j, 5)) if (i or j) else 41.; R *= 1. + .09 * np.sin(2 * a + 6 * hs(i, j, 6) + y / 300.) + .05 * np.sin(3 * a + y / 170.); best = R - d1; kind = 1
    cx, cy, dt, Rt, tu = tract(u, v)
    if Rt > 40.:
        c = np.cos(tu); s = np.sin(tu); du = (u - cx) * c + (v - cy) * s; dv = -(u - cx) * s + (v - cy) * c
        e = .46 * Rt * (1. + .13 * np.sin(2 * np.arctan2(dv + .28 * Rt, du) + tu)) - np.sqrt((du * .88) ** 2 + (dv + .28 * Rt) ** 2)
        if e > best: best = e; kind = 2
        e = .105 * Rt - np.sqrt((du - .42 * Rt) ** 2 + (dv - .46 * Rt) ** 2)
        if e > best: best = e; kind = 3
        e = .135 * Rt - np.sqrt((du + .36 * Rt) ** 2 + (dv - .52 * Rt) ** 2)
        if e > best: best = e; kind = 4
    if x * x + y * y + z * z > 1.2e6:
        for n in range(len(BIG)):
            d, t = pipe(x, y, z, BIG[n]); e = (BIG[n, 6] - d) * .8
            if e > best: best = e; kind = 5 + int(BIG[n, 8])
    return best, kind
@jit
def out(x, y, z):
    d = cut(x, y, z); b, k = bores(x, y, z); return (d, 0) if d > b else (b, k)
@par
def march(B, W, n, start, P, K, G):
    for iy in nb.prange(n):
        for ix in range(n):
            a = ((ix + .5) / n - .5) * W; b = (.5 - (iy + .5) / n) * W; ox = a * B[0, 0] + b * B[1, 0]; oy = a * B[0, 1] + b * B[1, 1]; oz = a * B[0, 2] + b * B[1, 2]; h = start; x = y = z = 0.
            for _ in range(420):
                x = ox + h * B[2, 0]; y = oy + h * B[2, 1]; z = oz + h * B[2, 2]; d = cut(x, y, z); k = 0   # (before the cut is reached nothing else needs asking)
                if d < W * 2e-5: d, k = out(x, y, z)
                if d < W * 2e-5: break
                h -= max(d * .62, W * 2e-5)
            P[iy, ix, 0] = x; P[iy, ix, 1] = y; P[iy, ix, 2] = z; K[iy, ix] = k; e = max(W * 4e-4, .4)
            gx = out(x + e, y, z)[0] - out(x - e, y, z)[0]; gy = out(x, y + e, z)[0] - out(x, y - e, z)[0]; gz = out(x, y, z + e)[0] - out(x, y, z - e)[0]; l = np.sqrt(gx * gx + gy * gy + gz * gz) + 1e-9; G[iy, ix, 0] = gx / l; G[iy, ix, 1] = gy / l; G[iy, ix, 2] = gz / l
def bare(k, n=None):
    n = n or N0; P = np.zeros((n, n, 3)); K = np.zeros((n, n), np.int32); G = np.zeros((n, n, 3)); march(basis(k), WIDE[k], n, 1.4 * WIDE[k] + 9000 * (WIDE[k] > 9000) + 40, P, K, G); np.savez(f'{WORK}/bare{k}.npz', P=P.astype(np.float32), K=K.astype(np.uint8), G=G.astype(np.float32)); say('cut', k, WIDE[k], 'kinds', np.bincount(K.ravel(), minlength=9)); return P, K, G
def got(k, f='bare'): z = np.load(f'{WORK}/{f}{k}.npz'); return {q: z[q] for q in z.files}
if __name__ == '__main__' and len(sys.argv) > 1 and sys.argv[1] == 'cut':
    for k in map(int, sys.argv[2:] or range(9)):
        P, K, G = bare(k); B = basis(k); key = norm(np.array([-.5, .75, .55])); sh = np.clip(G @ key, 0, 1) * .8 + .2; c = np.array([[.8, .45, .36], [.3, .05, .05], [.25, .1, .3], [.6, .1, .1], [.7, .6, .2], [.35, .05, .08], [.4, .15, .35], [.7, .1, .1], [.7, .6, .2]])[K] * sh[..., None]; Image.fromarray((np.sqrt(np.clip(c, 0, 1)) * 255).astype(np.uint8)).resize((512, 512), Image.LANCZOS).save(f'{WORK}/bare{k}.png')

# --------------------------------------------------------------- the channels between the plates of cells --
LAM = 33.   # (from one channel to the next: a plate one cell thick, some 22 um, and the blood beside it, some 11)
@par
def where_(P, O):
    """of each place on the cut: 0 1 how far to its middle vein and to the second; 2 3 4 the way to it; 5 a number of the lobule; 6 7 8 how far the nearest tract is, its size, its turn; 9 10 the place in that one;
    11 12 the nearest of the wide vessels: how far outside its bore, which; 13 how far under the skin; 14 how wide its middle vein is"""
    for iy in nb.prange(P.shape[0]):
        for ix in range(P.shape[1]):
            x = P[iy, ix, 0]; y = P[iy, ix, 1]; z = P[iy, ix, 2]; u, v = flat(x, y, z); i, j, su, sv, d1, d2 = near(u, v); o = O[iy, ix]; o[0] = d1; o[1] = d2; o[2] = (su - u) / (d1 + 1e-6); o[4] = (sv - v) / (d1 + 1e-6); r = np.sqrt(x * x + y * y + z * z); w = ss(500., 3500., r)
            o[3] = -(o[2] * (.10 + w * .4 * np.sin(x / 3300.)) - .05 * o[4]); o[5] = hs(i, j, 21); cx, cy, dt, Rt, tu = tract(u, v); o[6] = dt; o[7] = Rt; o[8] = tu; c = np.cos(tu); s = np.sin(tu); o[9] = (u - cx) * c + (v - cy) * s; o[10] = -(u - cx) * s + (v - cy) * c
            best = 1e9; kind = -1.
            for n in range(len(BIG)):
                d, t = pipe(x, y, z, BIG[n]); d -= BIG[n, 6]
                if d < best: best = d; kind = n
            o[11] = best; o[12] = kind; o[13] = bow(x, z) - y; o[14] = (24. + 24. * hs(i, j, 5)) if (i or j) else 41.
def around(P): O = np.zeros(P.shape[:2] + (15,)); where_(P.astype(np.float64), O); return O
def ways_on(P, N, D):
    """how a step of 1 um along D (a way in space, laid into the skin) goes on the picture, pixels; how much of D lies in the skin"""
    Pu = np.gradient(P, axis=1); Pv = np.gradient(P, axis=0); T = D - (D * N).sum(-1, keepdims=True) * N; l = np.linalg.norm(T, axis=-1); T = T / np.maximum(l, 1e-6)[..., None]; a = (Pu * Pu).sum(-1); b = (Pu * Pv).sum(-1); c = (Pv * Pv).sum(-1); q = np.maximum(a * c - b * b, 1e-12); s = (T * Pu).sum(-1); t = (T * Pv).sum(-1)
    return np.stack([(c * s - b * t) / q, (a * t - b * s) / q], -1).astype(np.float32), l.astype(np.float32), T
@jit
def tap(f, x, y):
    n = f.shape[0]; x = min(max(x, 0.), n - 1.001); y = min(max(y, 0.), n - 1.001); i = int(x); j = int(y); a = x - i; b = y - j; return (f[j, i] * (1 - a) + f[j, i + 1] * a) * (1 - b) + (f[j + 1, i] * (1 - a) + f[j + 1, i + 1] * a) * b
def place(P, k):
    """where places lie on plate k: across and down, 0 to 1"""
    B = basis(k); return P @ B[0] / WIDE[k] + .5, .5 - P @ B[1] / WIDE[k]
def grown(k, n, times, inner=None, seed_=3):
    P, K, G = (bare(k, n) if n != N0 else [got(k)[q] for q in 'PKG']); O = around(P); D = O[..., 2:5].astype(np.float32); D = norm(D); N = G.astype(np.float32); no = Noise(5); w = .62 * no(P / 190.) + .34 * no(P / 75. + 9); S = norm(np.cross(N, D - (D * N).sum(-1, keepdims=True) * N)); D = D * np.cos(w)[..., None] + S * np.sin(w)[..., None]
    R, l, T = ways_on(P, N, D); S, _, _ = ways_on(P, N, np.cross(N, T)); a = smoothstep(.35, .75, l).astype(np.float32); f = ndimage.gaussian_filter(rng(seed_ + k).normal(size=(n, n)), max(.8, LAM * n / WIDE[k] / 5)).astype(np.float32); f /= f.std(); g = np.zeros_like(f); lam = (LAM * (1 + .10 * no(P / 260. + 4))).astype(np.float32); hold = None
    if inner is not None: u, v = place(P, inner[0]); m = inner[1].shape[0]; hold = smoothstep(.49, .455, np.maximum(np.abs(u - .5), np.abs(v - .5))).astype(np.float32); near_ = ndimage.map_coordinates(inner[1], [v * m - .5, u * m - .5], order=1, mode='nearest')
    for i in range(times):
        if hold is not None: f = f * (1 - hold) + near_ * hold
        once(f, g, R, S, a, lam, 1.1 if i < times - 6 else 1.6); f, g = g, f
    if hold is not None: f = f * (1 - hold) + near_ * hold
    say('grown', k, n, 'rms', round(float(f.std()), 3)); return f, P, K, G
@par
def once(f, g, R, S, a, lam, gain):
    n = f.shape[0]
    for y in nb.prange(n):
        for x in range(n):
            ru = R[y, x, 0]; rv = R[y, x, 1]; su = S[y, x, 0]; sv = S[y, x, 1]; e = a[y, x]; L = lam[y, x]; t = 0.; w = 0.
            for i in range(-4, 5):
                c = np.exp(-i * i / 7.); q = i * L * .30 * e; t += c * tap(f, x + ru * q, y + rv * q); w += c
            t /= w; h = L * .5; b = .5 * (tap(f, x + su * h, y + sv * h) + tap(f, x - su * h, y - sv * h)); m = .5 * (tap(f, x + su * 2 * h, y + sv * 2 * h) + tap(f, x - su * 2 * h, y - sv * 2 * h)); q = t - b + .45 * (m - t)
            c = .5 * (tap(f, x + ru * h, y + rv * h) + tap(f, x - ru * h, y - rv * h)); q = q * e + (1 - e) * (t - .5 * (b + c)) * 1.2; g[y, x] = np.tanh(gain * q)
def grow():
    f4, *_ = grown(4, N0, 46); np.savez(f'{WORK}/f4.npz', f=f4); f3, *_ = grown(3, N0, 40, (4, f4)); np.savez(f'{WORK}/f3.npz', f=f3)
    f2, P, K, G = grown(2, 2 * N0, 34, (3, f3)); np.savez(f'{WORK}/f2.npz', f=f2); np.savez(f'{WORK}/fine2.npz', P=P.astype(np.float32)); bare(2)
def channels(k, P):
    """the pattern on plate k: its own, or the next coarser plate's, drawn finer"""
    if k in (3, 4): return got(k, 'f')['f']
    if k == 2: return got(2, 'f')['f']
    if k > 4: f = got(4, 'f')['f']; u, v = place(P, 4); m = f.shape[0]; return ndimage.map_coordinates(f, [v * m - .5, u * m - .5], order=3, mode='nearest')
    return None

# ------------------------------------------------------------------------------------ the cells --
@jit
def thin(P, order, r):
    """places at least r apart, taken in this order"""
    lo = np.array([P[:, 0].min(), P[:, 1].min(), P[:, 2].min()]); n = len(P); cell = nb.typed.Dict.empty(nb.types.int64, nb.types.int64); nxt = -np.ones(n, np.int64); take_ = np.zeros(n, np.bool_)
    for q in range(n):
        i = order[q]; a = int((P[i, 0] - lo[0]) / r); b = int((P[i, 1] - lo[1]) / r); c = int((P[i, 2] - lo[2]) / r); ok = True
        for da in range(-1, 2):
            for db in range(-1, 2):
                for dc in range(-1, 2):
                    h = (a + da) * 4000037 + (b + db) * 2003 + (c + dc); j = cell[h] if h in cell else -1
                    while ok and j >= 0:
                        if (P[i, 0] - P[j, 0]) ** 2 + (P[i, 1] - P[j, 1]) ** 2 + (P[i, 2] - P[j, 2]) ** 2 < r * r: ok = False
                        j = nxt[j]
        if ok: h = a * 4000037 + b * 2003 + c; nxt[i] = cell[h] if h in cell else -1; cell[h] = i; take_[i] = True
    return take_
def side(f, P, no):
    """how far a place lies from the blood, um: above nought in a plate, below it in a channel"""
    d = LAM / (2 * np.pi) * np.arccos(np.clip(-f, -1, 1)); s = d - (5.4 + 1.3 * no(P / 60. + 3)); l = np.abs(no(P / 62. + 21)) * 40 - 3.6; l = np.where(no(P / 150. + 40) > -.12, l, 9.); return smin(s, np.maximum(l, s - 9.), 4.)
def cells():
    """the cells' middles, the same for every plate: sown on plate 4's plates, then on plate 3's outside it"""
    no = Noise(5); A = []
    for k in (4, 3):
        q = got(k); P = q['P'].astype(np.float64); f = got(k, 'f')['f']; s = side(f, P, no); n = P.shape[0]; r = rng(k); u, v = place(P, 4); ok = (s > 3.5) & (k == 4 or True); ok &= ~((k == 3) & (np.maximum(abs(u - .5), abs(v - .5)) < .495)); O = around(P); ok &= (O[..., 6] > O[..., 7]) | (O[..., 7] < 40); i = np.flatnonzero(ok.ravel()); i = i[r.permutation(len(i))[:260000 if k == 4 else 420000]]; X = P.reshape(-1, 3)[i]; order = np.argsort(-np.minimum(s.ravel()[i], 9.) + r.random(len(i)) * 4.); t = thin(X, order, 19.5); A.append(X[t]); say('cells', k, t.sum())
    X = np.concatenate(A); np.savez(f'{WORK}/cells.npz', X=X.astype(np.float32))
# ------------------------------------------------------------------------------------ the light --
@par
def sky(P, N, reach, O):
    n = P.shape[0]; st = np.array([1, 2, 3, 5, 8, 12, 18, 27, 40, 60, 90])
    for y in nb.prange(n):
        for x in range(n):
            t = 0.; r0 = hs(x, y, 3) * 6.28
            for a in range(10):
                c = np.cos(r0 + a * .62832); s = np.sin(r0 + a * .62832); m = 0.
                for q in st:
                    i = int(x + c * q + .5); j = int(y + s * q + .5)
                    if i < 0 or j < 0 or i >= n or j >= n: break
                    v0 = P[j, i, 0] - P[y, x, 0]; v1 = P[j, i, 1] - P[y, x, 1]; v2 = P[j, i, 2] - P[y, x, 2]; l = np.sqrt(v0 * v0 + v1 * v1 + v2 * v2) + 1e-6; h = (v0 * N[y, x, 0] + v1 * N[y, x, 1] + v2 * N[y, x, 2]) / l; h = (h - .05) / (1 + (l / reach) ** 2)
                    if h > m: m = h
                t += m
            O[y, x] = max(0., 1. - t / 10 * 1.18)
@par
def lamp(H, L, um, soft, O):
    """how much of a lamp from L (in the picture's own frame) reaches each place, over the heights H; um: a pixel"""
    n = H.shape[0]; l = np.sqrt(L[0] ** 2 + L[1] ** 2) + 1e-6
    for y in nb.prange(n):
        for x in range(n):
            m = 1.; t = 1.2 + hs(x, y, 5) * .8
            while t < 260:
                i = x + L[0] / l * t; j = y - L[1] / l * t
                if i < 0 or j < 0 or i >= n - 1 or j >= n - 1: break
                g = (H[y, x] + t * um * L[2] / l - tap(H, i, j)) / (t * um * soft)
                if g < m: m = g
                if m < -1: break
                t *= 1.16
            q = (max(min(m, 1.), -1.) + 1) * .5; O[y, x] = q * q * (3 - 2 * q)
KEY = norm(np.array([-.55, .72, .42])); RIM = norm(np.array([.80, .30, .10])); C_ = lambda h: lin(h).astype(np.float32)
def mixc(a, b, t): t = np.clip(t, 0, 1)[..., None]; return a * (1 - t) + b * t
def fibres_(P, N, D, no, f, seed_=0):
    """a grain drawn out along D: collagen"""
    o = 0
    for q in (-2, -1, 0, 1, 2): o = o + no(P + D * (q * .9 / f) + seed_, f)
    return o / 5 * 1.6
def paint(k):
    q = got(k); P = q['P'].astype(np.float64); N = q['G'].astype(np.float64); K = q['K']; n = P.shape[0]; B = basis(k); um = WIDE[k] / n; O = around(P); no = Noise(5); n2 = Noise(8); d1, d2, dt, Rt = O[..., 0], O[..., 1], O[..., 6], O[..., 7]; wide, which, deep, Rv = O[..., 11], O[..., 12].astype(int), O[..., 13], O[..., 14]
    solid_ = K == 0; lip = smoothstep(150, 20, deep) * solid_   # (lip: the liver's own skin)
    zone = d1 / (d1 + dt + 1.)   # (0 round the middle vein, 1 at the corners)
    tone = O[..., 5]; slow = no(P / 1500.) * .5 + no(P / 640. + 5) * .3; alb = mixc(C_('#8c4334'), C_('#b3705a'), smoothstep(.12, .92, zone + .12 * slow)); alb = alb * (1 + .16 * (tone - .5) + .14 * slow)[..., None]; gloss = np.full((n, n), .55); blood = np.zeros((n, n)); lift = np.zeros((n, n)); see = np.zeros((n, n)); red = C_('#5e0a0d'); dark = np.ones((n, n))
    # ---- the plates and the blood between them
    f = channels(k, P) if k >= 2 else None
    if k == 2: f = None if f is None else f
    if f is not None:
        m = f.shape[0]
        if m != n: s = side(f, got_fine(k), no); s = s.reshape(n, m // n, n, m // n); ch = smoothstep(1.5, -1.5, s).mean((1, 3)); s = s.mean((1, 3))
        else: s = side(f, P, no); ch = smoothstep(.5 * um + .4, -.5 * um - .4, s)
        shy = solid_ * smoothstep(0, 12, dt - Rt * .96) * smoothstep(0, 14, wide - np.where(which >= 3, 170., 60.)) * (1 - lip); shy = np.maximum(shy, (K == 1) * 1.); ch = ch * shy; e = np.clip(-s / 5.6, 0, 1); lift -= shy * 9.5 * np.sqrt(np.clip(1 - (1 - e) ** 2, 0, 1)) * smoothstep(.0, .25, e); lift -= shy * 1.6 * np.clip(1 - np.abs(s) / 4.5, 0, 1) ** 2
        if k >= 3:
            X = np.load(f'{WORK}/cells.npz')['X'].astype(np.float64); C = P.reshape(-1, 3).mean(0); near_ = np.linalg.norm(X - C, axis=1) < WIDE[k] * 1.5 + 80; X = X[near_]; dd, ii = cKDTree(X).query(P.reshape(-1, 3), k=2); a, b = dd[:, 0].reshape(n, n), dd[:, 1].reshape(n, n); ii = ii[:, 0].reshape(n, n); seam = (b * b - a * a) / (2 * np.linalg.norm(X[ii] - X[np.asarray(cKDTree(X).query(P.reshape(-1, 3), k=2)[1])[:, 1].reshape(n, n)], axis=-1) + 1e-6)
            r = rng(77); kt = r.random((len(X), 6)); t = kt[ii]; cell = shy * (1 - ch); lift += cell * (1.5 * (1 - np.clip(a / 14, 0, 1) ** 2) + 1.4 * (t[..., 0] - .5)); w = max(.55, .55 * um); line = np.exp(-(seam / w) ** 2) * cell * min(1, 1.4 / um); lift -= 1.2 * np.exp(-(seam / max(.8, um)) ** 2) * cell
            alb = alb * (1 + cell * .26 * (t[..., 1] - .5))[..., None]; alb = mixc(alb, alb * np.array([1.08, .92, .80]), cell * t[..., 2] * .8); alb = mixc(alb, C_('#5a2019'), line * .75)
            green = np.exp(-((seam) / max(.7, um * .6)) ** 2) * smoothstep(4.5, 8., s) * cell; alb = mixc(alb, C_('#7d7a2c'), green * .75 * min(1, 1.2 / um))
            # the kernels: most cells show one, some two, some are cut past it
            off = (kt[:, 3:6] - .5) * 7; two = kt[:, 0] > .84; none = kt[:, 1] < .20
            for w_, on in ((1, ~none), (-1, two & ~none)):
                c = X + off * w_ * np.where(two, 1.1, .7)[:, None]; g = np.linalg.norm(P - c[ii], axis=-1); g = np.where(on[ii], g, 99.); R = 3.5 + .8 * kt[ii][..., 4]; nu = smoothstep(R + .5 * um + .15, R - .5 * um - .15, g) * cell; alb = mixc(alb, C_('#8d5f80'), nu * .80); alb = mixc(alb, C_('#5d3458'), nu * np.exp(-((g - R + .35) / max(.4, um * .5)) ** 2) * .7); lift += nu * .9 * np.sqrt(np.clip(1 - (g / R) ** 2, 0, 1))
                if um < .8: h = np.linalg.norm(P - c[ii] - (kt[ii][..., 1:4] - .5) * 2.6, axis=-1); alb = mixc(alb, C_('#4a1f4c'), nu * smoothstep(1.1, .8, h) * .8)
            if um < 2.2: g1 = no(P / 1.7) * .5 + n2(P / .8) * .5; amp = min(1, .9 / um); alb = alb * (1 + cell * amp * .22 * g1)[..., None]; alb = mixc(alb, C_('#c8703a'), cell * smoothstep(.45, .75, n2(P / 1.25 + 33)) * .55 * amp); alb = mixc(alb, C_('#e0b35a'), cell * smoothstep(.72, .85, no(P / 2.3 + 71)) * .8 * amp); lift += cell * .18 * g1
        # the blood: dark, with the red cells one behind the other where they can be told
        alb = mixc(alb, red, ch * .92); blood = ch; gloss = np.where(ch > .5, .8, gloss)
        if k >= 4: lift, alb = coins(k, P, N, s, shy, lift, alb, um, no)
    # ---- the corner tracts: a pale sleeve, in it a wide thin vein, a small thick artery, a duct or two
    ring = lambda e, w: smoothstep(-.6 * um - .3, .6 * um + .3, w - np.abs(e - w * .0)) if False else None
    T = smoothstep(4 + um, -4 - um, dt - Rt * (1 + .10 * no(P / 45.))) * (Rt > 40) * solid_ * (1 - lip); D = np.stack([-(O[..., 10] * np.cos(O[..., 8]) + O[..., 9] * np.sin(O[..., 8])), np.zeros((n, n)), O[..., 9] * np.cos(O[..., 8]) - O[..., 10] * np.sin(O[..., 8])], -1); D = norm(D + 1e-9)
    if um < 12:
        co = fibres_(P, N, D, no, 1 / 9.) if um < 5 else 0; alb = mixc(alb, C_('#d9b09b') * (1 + .22 * co)[..., None] if um < 5 else C_('#d9b09b'), T * .92); lift += T * (1.2 * (co if um < 5 else 0) + 1.); a_, b_ = O[..., 9], O[..., 10]; v_ = np.sqrt((a_ * .88) ** 2 + (b_ + .28 * Rt) ** 2) - .46 * Rt * (1. + .13 * np.sin(2 * np.arctan2(b_ + .28 * Rt, a_) + O[..., 8])); ar = np.sqrt((a_ - .42 * Rt) ** 2 + (b_ - .46 * Rt) ** 2) - .105 * Rt; du = np.sqrt((a_ + .36 * Rt) ** 2 + (b_ - .52 * Rt) ** 2) - .135 * Rt; on = T > .5
        band = lambda e, w: smoothstep(w + .5 * um, w - .5 * um, e) * smoothstep(-.5 * um - .5, .5 * um, e) * on
        alb = mixc(alb, C_('#c58a7c'), band(v_, 3.5) * .9); lift += band(v_, 3.5) * 1.5; alb = mixc(alb, C_('#c4574c') * (1 + .25 * np.sin(ar * 2.2))[..., None], band(ar, .11 * Rt) * .95); lift += band(ar, .11 * Rt) * 3
        th = np.arctan2(b_ - .52 * Rt, a_ + .36 * Rt); nn = np.maximum(8, np.round(2 * np.pi * (.135 * Rt + 4) / 7.)); ph = (th / (2 * np.pi) * nn) % 1 - .5; db = band(du, 9.); alb = mixc(alb, C_('#d8b27a'), db * .95)
        if um < 4: g = np.sqrt(((ph) * 7.) ** 2 + (du - 4.2) ** 2); alb = mixc(alb, C_('#7a4a78'), db * smoothstep(2.6 + .5 * um, 2.6 - .5 * um, g) * .85); alb = mixc(alb, C_('#a2743f'), db * smoothstep(.44, .5, np.abs(ph)) * .6); lift += db * (2.2 - 1.2 * smoothstep(.36, .5, np.abs(ph)))
    # ---- the wide vessels, their walls and the portal ones' white sheath
    for b in range(len(BIG)):
        if (which == b).any() or BIG[b, 8] == 1:
            e = None
    w_ = np.where(which >= 3, 1., 0.); wall = BIG[np.clip(which, 0, len(BIG) - 1), 7]; rag = 1 + .25 * no(P / 210.); sh = smoothstep(wall * 2.4 * rag + um, wall * 2.0 * rag - um, wide) * w_ * solid_ * (1 - lip); alb = mixc(alb, C_('#e2c4b0') * (1 + .12 * no(P / 60.))[..., None], sh); lift += sh * 10; vw = smoothstep(wall * .5 + um, wall * .5 - um, wide) * solid_ * (1 - lip); wc = np.array([lin('#a9676a'), lin('#c08d86'), lin('#c9665a'), lin('#d9bb84')])[BIG[np.clip(which, 0, 8), 8].astype(int)]; alb = mixc(alb, wc, vw * .9)
    # ---- inside the bores: their smooth lining, seen for a little way down
    inn = K > 0; lining = np.array([[.3, .1, .1], lin('#8a3a35'), lin('#6d2430'), lin('#a53a34'), lin('#a98046'), lin('#7c2f33'), lin('#6a2834'), lin('#a8352c'), lin('#ad8a45')])[K]; keep = np.where((K == 1) & (blood > 0), .35, 1.) * inn; alb = mixc(alb, lining * (1 + .12 * no(P * np.array([1 / 40., 1 / 160., 1 / 40.])))[..., None], keep); gloss = np.where(inn, .95, gloss)
    # ---- the liver's own skin: thin, clear, wet; the lobules show through it, and its cut edge is a fine pale line
    net_ = smoothstep(.62, .98, zone); sk = mixc(C_('#5c1f17'), C_('#87402f'), .55 * net_ + .35 * tone + .2 * slow); hair = smoothstep(.10, .0, np.abs(no(P / 2600. + 3) + .3 * no(P / 900.))) * smoothstep(0, .5, no(P / 3000. + 40)); sk = mixc(sk, C_('#7d1c1c'), hair * .5); alb = mixc(alb, sk, lip); gloss = np.where(lip > .5, 1., gloss); edge = np.exp(-((deep - 95) / (38 + um * .5)) ** 2) * solid_; alb = mixc(alb, C_('#d8b7a4'), edge * min(1, 60 / um) * .75); lift = lift * (1 - lip)
    if k < 3: alb = alb * (1 + (1 - lip) * solid_ * .10 * no(P / (5 * um)))[..., None]
    # ---- how it stands, and the light on it
    lift += solid_ * (1 - lip) * (.5 * um * no(P / (9 * um)) + 1.3 * no(P / 41.) * min(1, 8 / um)); H = P @ B[2]; H2 = H + lift / np.maximum((N * B[2]).sum(-1), .35); q = np.stack([P @ B[0], P @ B[1]], -1); P2 = q[..., :1] * B[0] + q[..., 1:] * B[1] + H2[..., None] * B[2]
    N2 = norm(np.cross(np.gradient(P2, axis=0), np.gradient(P2, axis=1))); N2 = np.where(((N2 * B[2]).sum(-1) < 0)[..., None], -N2, N2); ao = np.zeros((n, n)); sky(P2, N2, WIDE[k] / 9., ao); fine = np.zeros((n, n)); sky(P2, N2, 7. if k > 3 else 14., fine); ao = np.clip(ao, .04, 1) * np.clip(.35 + .65 * fine, 0, 1); L = B @ KEY; sun = np.zeros((n, n)); lamp(H2, L, um, .30, sun)
    nk = np.clip((N2 @ KEY + .22) / 1.22, 0, 1) * sun; nr = np.clip(N2 @ RIM, 0, 1) * ao; up = .5 + .5 * N2[..., 1]; E = nk[..., None] * np.array([2.55, 2.20, 1.90]) + (ao * up)[..., None] * np.array([.62, .50, .48]) + nr[..., None] * np.array([.30, .34, .42]) + ((1 - ao) * .16)[..., None] * np.array([1., .16, .10])
    for c, s_ in enumerate((20., 7., 4.5)):
        g = min(s_ / um, 26); E[..., c] = .45 * E[..., c] + .55 * ndimage.gaussian_filter(E[..., c], g) if g > .4 else E[..., c]
    deep_ = 1.
    if inn.any(): t = np.clip((cutd(P)) / np.maximum(Rv * 5, 1), -1, 0); fall = np.exp(np.minimum(cutd(P), 0) / np.where(K == 1, 110., np.where(K < 5, 90., 1500.))); deep_ = np.where(inn, .10 + .90 * fall, 1.)[..., None]
    c = np.clip(alb * E * deep_, 0, 4); np.savez(f'{WORK}/plate{k}.npz', c=c.astype(np.float32), n=N2.astype(np.float32), h=H2.astype(np.float32), g=gloss.astype(np.float32), a=ao.astype(np.float32)); say('painted', k, 'mean', c.mean((0, 1)).round(3), 'lift', lift.min().round(1), lift.max().round(1))
def got_fine(k): return got_bare2[k] if k in got_bare2 else got_bare2.setdefault(k, np.load(f'{WORK}/fine{k}.npz')['P'].astype(np.float64))
got_bare2 = {}
@par
def cutd_(P, O):
    for y in nb.prange(P.shape[0]):
        for x in range(P.shape[1]): O[y, x] = cut(P[y, x, 0], P[y, x, 1], P[y, x, 2])
def cutd(P): O = np.zeros(P.shape[:2]); cutd_(P, O); return O
def coins(k, P, N, s, shy, lift, alb, um, no):
    """red cells: discs hollow on both faces, some 7.5 um, leaning one behind the other in the channels"""
    n = P.shape[0]; ok = (s < -2.2) & (shy > .8); i = np.flatnonzero(ok.ravel()); r = rng(200); i = i[r.permutation(len(i))[:160000]]
    if not len(i): return lift, alb
    X = P.reshape(-1, 3)[i]; NN = N.reshape(-1, 3)[i]; t = thin(X, np.argsort(s.ravel()[i] + r.random(len(i)) * 2.5), 5.2); X, NN = X[t], NN[t]; m = len(X); key = np.random.default_rng(9).random((m, 4)); ax = norm(NN * (.25 + .9 * key[:, :1]) + (key[:, 1:4] - .5) * 1.7); c0 = X - NN * (6.0 + 2.6 * key[:, 1:2]); T = cKDTree(X); dd, jj = T.query(P.reshape(-1, 3), k=3, distance_upper_bound=7.); top = np.full(n * n, -99.); PP = P.reshape(-1, 3); NF = N.reshape(-1, 3)
    for q in range(3):
        g = np.flatnonzero(np.isfinite(dd[:, q])); j = jj[g, q]; a = ax[j]; o = PP[g] - c0[j]; den = (NF[g] * a).sum(-1); den = np.where(np.abs(den) < .12, .12 * np.where(den < 0, -1, 1), den); h = -(o * a).sum(-1) / den; w = o + h[:, None] * NF[g]; rr = np.linalg.norm(w, axis=-1) / 3.7; th = 1.15 * np.sqrt(np.clip(1 - rr ** 2, 0, 1)) * (.36 + 1.1 * rr ** 2 - .45 * rr ** 4) / np.maximum(np.abs(den), .3); top[g] = np.where(rr < 1, np.maximum(top[g], h + th), top[g])
    top = top.reshape(n, n); hit = (top > lift) & (top < 2.) & (shy > .5) & (s < .6); lift = np.where(hit, top, lift); hue = C_('#a8181a') * (1 + .25 * no(P / 9.))[..., None]; return lift, mixc(alb, hue, hit * .95 * min(1, 2.2 / um))
def sheet(ks, px=640):
    A = []
    for k in ks: q = got(k, 'plate'); A.append(Image.fromarray((np.clip(film_(q['c']), 0, 1) * 255).astype(np.uint8)).resize((px, px), Image.LANCZOS))
    w = min(4, len(A)); S = Image.new('RGB', (w * px, -(-len(A) // w) * px)); [S.paste(a, (i % w * px, i // w * px)) for i, a in enumerate(A)]; S.save(f'{WORK}/sheet.jpg', quality=92); say('sheet', ks)
NET = 257
def packed(ks=None, q=(58, 62)):
    """data/lv_cut.bin: each plate's picture (its light as the fourth part of its square root ..: the shader squares it), the way its skin faces with how wet it is, its heights at the net's corners"""
    ks = ks or [k for k in range(9) if os.path.exists(f'{WORK}/plate{k}.npz')]; im = {}; arr = {}; meta = {'net': NET, 'plates': []}
    def pic(a, quality): b = io.BytesIO(); Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)).save(b, 'WEBP', method=6, quality=quality); return b.getvalue()
    for k in ks:
        z = got(k, 'plate'); n = z['h'].shape[0]; B = basis(k); im[f'c{k}'] = pic(np.sqrt(np.clip(z['c'] / 1.55, 0, 1)), q[0]); N = z['n'] @ B.T; N = ndimage.zoom(N, (.5, .5, 1), order=1) if n > 1200 else N; g = z['g'] * (.35 + .65 * z['a']); g = ndimage.zoom(g, .5, order=1) if n > 1200 else g; im[f'n{k}'] = pic(np.stack([N[..., 0] * .5 + .5, N[..., 1] * .5 + .5, g], -1), q[1])
        t = np.linspace(0, n - 1, NET); h = ndimage.map_coordinates(ndimage.gaussian_filter(z['h'].astype(float), n / NET * .35), np.meshgrid(t, t, indexing='ij'), order=1); lo, hi = float(h.min()), float(h.max()); v = np.round((h - lo) / (hi - lo) * 65535).astype(np.int64); d = np.diff(v, axis=0, prepend=0); d = np.diff(d, axis=1, prepend=0); arr[f'h{k}'] = (d & 65535).astype(np.uint16).ravel(); meta['plates'].append({'k': k, 'w': WIDE[k], 'tilt': TILT[k], 'lo': lo, 'hi': hi})
    film(data_file(__file__, 'lv_cut'), arrays=arr, images=im, meta=meta)
def film_(c): c = c * .9; return np.clip((c * (2.51 * c + .03)) / (c * (2.43 * c + .59) + .14), 0, 1) ** (1 / 2.2)
if __name__ == '__main__' and len(sys.argv) > 1:
    a, ks = sys.argv[1], [int(q) for q in sys.argv[2:] if q.isdigit()]
    if a == 'grow': grow(); cells()
    if a == 'cells': cells()
    if a == 'paint': [paint(k) for k in ks or range(9)]; sheet(ks or range(9))
    if a == 'sheet': sheet(ks or range(9))
    if a == 'pack': packed()
