"""The liver cut open: one unbroken cut from the skin down to one cell, as nested plates (data/lv_cut.bin; sets/lv_cut.js draws them; notes/lv_cut.md says what the numbers follow).
Everything is grown here, nothing is a person's tissue. Frame: micrometres, 0 the cell the way goes to, 6 mm under the skin; y out of the organ, z towards who looks, x to the right.
  python lv_cut.py cut <k ..>      each plate's bare cut (where the skin of what is there lies), kept in $LV_WORK
  python lv_cut.py cells           the cells on it, and which of their sides lie on the blood;   ways: the rows of red cells near our own
  python lv_cut.py paint <k ..>    colour, height, light;   sheet <k ..>: one picture of them;   pack: data/lv_cut.bin"""
import os, sys, tempfile, io, json
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../tools/forms'))
from kit import *
import numba as nb
from scipy import ndimage
from scipy.spatial import cKDTree
from PIL import Image
nb.set_num_threads(int(os.environ.get('LV_CPU', 2)))
WORK = os.environ.get('LV_WORK') or os.path.join(tempfile.gettempdir(), 'lv-work'); os.makedirs(WORK, exist_ok=True)
# the plates: how wide (um), and how steeply each is looked down on: where the way's eyes stand when that one fills the view (page and headset in the middle)
WIDE = [64000., 25600., 10240., 4096., 1640., 655., 262., 105.]; TILT = [84., 76., 60., 47., 42., 42., 42., 42.]; LAST = len(WIDE)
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
    """a place's own place in the plane across the lobules: they lean, each region another way, and out from our cell they turn with the cut, so that its steep sides too show houses and not columns cut along"""
    r = np.sqrt(x * x + y * y + z * z); w = ss(500., 3500., r); tx = .10 + w * .30 * np.sin(x / 3300. + 1.7 * np.sin(z / 4100. + .4) + .6); tz = -.05 + w * .30 * np.sin(z / 2900. + 1.6 * np.sin(x / 3700. + 2.) - y / 5200.); q = 26. * np.sin(y / 210. + x / 900.); b = w * 210.; o = np.sqrt(x * x + z * z); o = 1 + ss(400., 2500., r) * ((r / max(o, .3 * r + 1.)) ** .6 - 1); return x * o + tx * y + q * .8 + b * np.sin(y / 390. + x / 1500. + 1.3 * np.sin(z / 1700.)), z * o + tz * y + b * .8 * np.sin(y / 450. + z / 1300. + 2.) + 22. * np.sin(y / 260. + 1.7) - 22. * np.sin(1.7)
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
SKIN = 6000.
@jit
def bow(x, z): return SKIN - (x * x + (z - 800.) ** 2) / 170000. + 60. * np.sin(x / 5200. + 1.) * np.sin(z / 6100.)
@jit
def steep(x, z, r):
    """how steeply the cut rises that way, so far off: level round our cell, then the plates stand up round it; steepest on the far side, least on the side you come from"""
    c = -z / (np.sqrt(x * x + z * z) + 1e-6); a = np.arctan2(x, -z); L = np.log(r + 60.)
    far = 26. * ss(44., 130., r) + 22. * ss(130., 560., r) + 13. * ss(560., 2400., r) + 8. * ss(2400., 6000., r)
    side = 15. * ss(44., 170., r) + 17. * ss(170., 800., r) + 15. * ss(800., 3000., r) + 7. * ss(3000., 7000., r)
    near = 3. * ss(44., 260., r) + 5. * ss(260., 1200., r) + 5. * ss(1200., 4200., r) + 5. * ss(4200., 9000., r)
    w = abs(c); w = w * w * (3 - 2 * w); e = side + ((far if c > 0 else near) - side) * w
    return DEG * (e + ss(60., 500., r) * (1.4 - .9 * w * (1. if c > 0 else 1.15)) * (3.6 * np.sin(2 * a + .8 * L + 1.) + 2.2 * np.sin(3 * a - 1.1 * L) + .8 * np.sin(7 * a + 1.6 * L + 2.)))
@jit
def cut(x, y, z):
    """how far a place stands out of the liver (um, below nought inside it): a cleft that narrows down to our cell, open through the skin over it"""
    q = np.sqrt(x * x + z * z); r = np.sqrt(q * q + y * y); d = .62 * r * (np.arctan2(y, q + 1e-6) - steep(x, z, r)); d += ss(300., 1500., r) * 16. * np.sin(x / 310. + 1.) * np.sin(y / 270. + 2.) * np.sin(z / 350.)
    k = 200.; e = y - bow(x, z); m = max(k - abs(d - e), 0.) / k; return max(d, e) + m * m * m * k / 6.
# the vessels too wide for a lobule's middle or corner, by hand, each where it opens in the wall (which way, degrees from the far side; how high): ends, radius of the bore, thickness of the wall, kind
# (0 a liver vein, 1 a portal vein in its white sheath, 2 its artery, 3 its duct), and how it winds
def opens(turn, high, along, into, R, wall, kind, by=None):
    a = turn * DEG; lo, hi = 30., 3e4
    for _ in range(60): m = (lo + hi) / 2; e = steep(m * np.sin(a), -m * np.cos(a), np.hypot(m, high)); lo, hi = (m, hi) if m * np.tan(e) < high else (lo, m)
    P = np.array([lo * np.sin(a), high, -lo * np.cos(a)]); n = -norm(np.array([P[0], 0, P[2]])); up = np.array([0., 1, 0]); t = np.cross(up, n); d = norm(t * along[0] + up * along[1] - n * into); g = norm(np.cross(d, up)); h = np.cross(g, d); rows = []
    for rr, w, k, off in [(R, wall, kind, (0, 0))] + (by or []): c = P + g * off[0] + h * off[1]; rows.append([*(c - d * 3.2 * R / into), *(c + d * 12000), rr, w, k, turn])
    return rows
BIG = np.array(opens(-34, 3500, (1., .25), .55, 480, 26, 0) + opens(62, 2500, (.5, 1.), .8, 230, 20, 0) + opens(168, 1500, (1., .1), .7, 170, 18, 0) + opens(30, 2350, (.8, -.55), .75, 330, 52, 1, [(76, 52, 2, (395, 175)), (92, 40, 3, (-130, 470))]) + opens(-96, 1900, (.4, 1.), .9, 190, 40, 1, [(44, 36, 2, (215, 110)), (52, 30, 3, (-215, 130))]), float)
@jit
def pipe(x, y, z, b):
    dx = b[3] - b[0]; dy = b[4] - b[1]; dz = b[5] - b[2]; t = ((x - b[0]) * dx + (y - b[1]) * dy + (z - b[2]) * dz) / (dx * dx + dy * dy + dz * dz); q = max(t - .1, 0.); w = 260. * np.sin(9 * q); u = 200. * (np.cos(8 * q + b[9]) - np.cos(b[9]))
    if t < 0: return 1e9, t
    return np.sqrt((x - b[0] - t * dx) ** 2 + (y - b[1] - t * dy - w) ** 2 + (z - b[2] - t * dz - u) ** 2), t
@jit
def bores(x, y, z):
    """the bores that run through it: how far inside one (above nought in it), which kind"""
    under = ss(150., 900., bow(x, z) - y); u, v = flat(x, y, z); i, j, su, sv, d1, d2 = near(u, v); a = np.arctan2(v - sv, u - su); R = (24. + 24. * hs(i, j, 5)) if (i or j) else 41.; R *= 1. + .09 * np.sin(2 * a + 6 * hs(i, j, 6) + y / 300.) + .05 * np.sin(3 * a + y / 170.); best = R - d1; kind = 1
    cx, cy, dt, Rt, tu = tract(u, v)
    if Rt > 40.:
        c = np.cos(tu); s = np.sin(tu); du = (u - cx) * c + (v - cy) * s; dv = -(u - cx) * s + (v - cy) * c
        e = .46 * Rt * (1. + .13 * np.sin(2 * np.arctan2(dv + .28 * Rt, du) + tu)) - np.sqrt((du * .88) ** 2 + (dv + .28 * Rt) ** 2)
        if e > best: best = e; kind = 2
        e = .105 * Rt - np.sqrt((du - .42 * Rt) ** 2 + (dv - .46 * Rt) ** 2)
        if e > best: best = e; kind = 3
        e = .135 * Rt - np.sqrt((du + .36 * Rt) ** 2 + (dv - .52 * Rt) ** 2)
        if e > best: best = e; kind = 4
    best -= (1 - under) * 90.   # (none of them comes out through the liver's skin)
    if x * x + y * y + z * z > 2.5e5:
        for n in range(len(BIG)):
            d, t = pipe(x, y, z, BIG[n]); e = (BIG[n, 6] - d) * .8 - (1 - under) * 700.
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
    n = n or N0; P = np.zeros((n, n, 3)); K = np.zeros((n, n), np.int32); G = np.zeros((n, n, 3)); march(basis(k), WIDE[k], n, 2.6 * WIDE[k] + 13000 * (WIDE[k] > 3000) + 40, P, K, G); np.savez(f'{WORK}/bare{k}.npz', P=P.astype(np.float32), K=K.astype(np.uint8), G=G.astype(np.float32)); say('cut', k, WIDE[k], 'kinds', np.bincount(K.ravel(), minlength=9)); return P, K, G
def got(k, f='bare'): z = np.load(f'{WORK}/{f}{k}.npz'); return {q: z[q] for q in z.files}
if __name__ == '__main__' and len(sys.argv) > 1 and sys.argv[1] == 'cut':
    for k in map(int, sys.argv[2:] or range(LAST)):
        P, K, G = bare(k); B = basis(k); key = norm(np.array([-.5, .75, .55])); sh = np.clip(G @ key, 0, 1) * .8 + .2; c = np.array([[.8, .45, .36], [.3, .05, .05], [.25, .1, .3], [.6, .1, .1], [.7, .6, .2], [.35, .05, .08], [.4, .15, .35], [.7, .1, .1], [.7, .6, .2]])[K] * sh[..., None]; Image.fromarray((np.sqrt(np.clip(c, 0, 1)) * 255).astype(np.uint8)).resize((512, 512), Image.LANCZOS).save(f'{WORK}/bare{k}.png')

# ------------------------------------------------------- the cells, and the blood's channels between them --
OWN = (-2.88, 0.); OWNX, OWNZ = 12.37, 13.69   # (our own cell's middle, x and z, and how far it goes either way:
# that of the cell which opens there, packages/dive3; its row lies from left to right, a channel before it and one behind it)
def ours(P): return smoothstep(46., 26., np.hypot(P[..., 0] - OWN[0], P[..., 2] - OWN[1]))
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
def cells():
    """the cells' middles, the same for every plate: scattered over plate 4 with room for one between any two, then over plate 3 outside it; with each, the way its plate runs (to the middle vein, wandering) and how wide the channels are there"""
    no = Noise(5); A = [np.array([[OWN[0], 0., OWN[1]], [OWN[0] + 25.4, 0., .8], [OWN[0] - 25.0, 0., -1.1], [OWN[0] + 3., 0., 37.], [OWN[0] - 21., 0., 36.4], [OWN[0] + 27., 0., 38.], [OWN[0] + 1.5, 0., -37.2], [OWN[0] + 26.5, 0., -37.8], [OWN[0] - 24., 0., -36.6]])]; M = [np.tile([0., 1., 0.], (9, 1))]
    for k in (4, 3):
        q = got(k); P = q['P'].astype(np.float64); N = q['G'].astype(np.float64); r = rng(k); u, v = place(P, 4); O = around(P); ok = (O[..., 6] > O[..., 7] - 4) | (O[..., 7] < 40); ok &= (q['K'] == 0) & (O[..., 11] > 4)
        if k == 3: ok &= np.maximum(abs(u - .5), abs(v - .5)) > .497
        i = np.flatnonzero(ok.ravel()); i = i[r.permutation(len(i))]; X = P.reshape(-1, 3)[i]; Y = N.reshape(-1, 3)[i]; on = cKDTree(A[0]).query(X)[0] > 21.5; X = X[on]; Y = Y[on]; t = thin(X, np.arange(len(X)), 21.); C = X[t]; old = np.concatenate(A)
        for _ in range(3):   # (each moves to the middle of its own room: no slivers)
            w = cKDTree(np.concatenate([old, C])).query(X, workers=2)[1] - len(old); g = w >= 0; h = np.maximum(np.bincount(w[g], minlength=len(C)), 1); C = np.stack([np.bincount(w[g], X[g, q], minlength=len(C)) for q in range(3)], 1) / h[:, None]
        w = cKDTree(X).query(C, workers=2)[1]; A.append(X[w]); M.append(Y[w]); say('cells', k, t.sum())
    X = np.concatenate(A); N = np.concatenate(M); O = around(X[None])[0]; own = ours(X); D = norm(O[:, 2:5]); D = norm(D * (1 - own)[:, None] + own[:, None] * np.array([1., 0, 0])); D = norm(D - (D * N).sum(-1, keepdims=True) * N); w = (.85 * no(X / 170.) + .55 * no(X / 70. + 9)) * (1 - own); R = D * np.cos(w)[:, None] + np.cross(N, D) * np.sin(w)[:, None]
    zone = O[:, 0] / (O[:, 0] + O[:, 6] + 1.); np.savez(f'{WORK}/cells.npz', X=X.astype(np.float32), R=R.astype(np.float32), Z=np.stack([1.22 - .45 * zone, .74 + .30 * no(X / 150. + 40)], 1).astype(np.float32))
@par
def net_(dd, ii, X, R, Z, S):
    """how far each place lies from the blood, um: above nought in the cells, below it in a channel. A channel is a side between two cells: most of those that run along the way to the middle vein, few of those across it;
    so a plate of cells is short, one or two cells thick, breaks off and joins the next one; where a channel ends it ends round"""
    m = ii.shape[1]
    for p in nb.prange(len(S)):
        s = 14.; o = ii[p, 0]; d0 = dd[p, 0] ** 2
        for q in range(m - 1):
            a = ii[p, q]; pen = 0.
            if q: pen = (dd[p, q] ** 2 - d0) / (2 * np.sqrt((X[a, 0] - X[o, 0]) ** 2 + (X[a, 1] - X[o, 1]) ** 2 + (X[a, 2] - X[o, 2]) ** 2))
            if pen > 12: break
            for r in range(q + 1, m):
                b = ii[p, r]; ex = X[b, 0] - X[a, 0]; ey = X[b, 1] - X[a, 1]; ez = X[b, 2] - X[a, 2]; l = np.sqrt(ex * ex + ey * ey + ez * ez); t = (dd[p, r] ** 2 - dd[p, q] ** 2) / (2 * l)
                if l > 44 or t > 14: continue
                fx = R[a, 0] + R[b, 0]; fy = R[a, 1] + R[b, 1]; fz = R[a, 2] + R[b, 2]; c = abs(ex * fx + ey * fy + ez * fz) / (l * np.sqrt(fx * fx + fy * fy + fz * fz) + 1e-6); i = min(a, b); j = max(a, b); h = hs(i, j, 31)
                if j < 9: on = abs(ez) > .8 * l; w = 5.
                else: on = h < (Z[a, 1] + Z[b, 1]) * .5 if c < .52 else h < .11; w = (2.3 + 3.7 * hs(i, j, 37)) * .5 * (Z[a, 0] + Z[b, 0])
                if on: v = np.sqrt(t * t + pen * pen) - w; e = max(3. - abs(s - v), 0.) / 3.; s = min(s, v) - e * e * .75
        S[p] = s
def net(P, no):
    """`net_` over a plate, and the cell each place belongs to; round our own cell the channels lie as its own set has them"""
    z = np.load(f'{WORK}/cells.npz'); X = z['X'].astype(np.float64); n = P.shape[0]; dd, ii = cKDTree(X).query(P.reshape(-1, 3), k=6, workers=2); S = np.zeros(n * n); net_(dd, ii, X, z['R'].astype(np.float64), z['Z'].astype(np.float64), S); own = ours(P); s = S.reshape(n, n) + .9 * no(P / 8. + 3) * (1 - own); w = smoothstep(.55, .95, own)
    return s * (1 - w) + w * (OWNZ - np.abs((P[..., 2] - OWN[1] + 2.6 * no(P / 24.) * smoothstep(13, 26, np.abs(P[..., 0] - OWN[0])) + 18.7) % 37.4 - 18.7)), ii[:, 0].reshape(n, n)
def eased_(alb, shy, um, c):
    """what stands out from the mean of the cells about it, down to c of it: the tone stays"""
    g = 26. / um; w = ndimage.gaussian_filter(shy, g) + 1e-4; m = np.stack([ndimage.gaussian_filter(alb[..., q] * shy, g) / w for q in range(3)], -1); return np.where((shy > .5)[..., None], m + (alb - m) * c[..., None], alb)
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
@par
def dots(P, cell, O):
    """how far each place is from the nearest of many scattered points, some `cell` um apart (in cells)"""
    for iy in nb.prange(P.shape[0]):
        for ix in range(P.shape[1]):
            x = P[iy, ix, 0] / cell; y = P[iy, ix, 1] / cell; z = P[iy, ix, 2] / cell; i = int(np.floor(x)); j = int(np.floor(y)); k = int(np.floor(z)); m = 9.
            for a in range(i - 1, i + 2):
                for b in range(j - 1, j + 2):
                    for c in range(k - 1, k + 2):
                        q = a * 31 + c * 7; u = a + .15 + .7 * hs(a, b, c) - x; v = b + .15 + .7 * hs(a + 57, b, q) - y; w = c + .15 + .7 * hs(a, b + 91, q) - z; d = u * u + v * v + w * w
                        if d < m: m = d
            O[iy, ix] = np.sqrt(m)
def spots(P, cell): O = np.zeros(P.shape[:2]); dots(P, cell, O); return O
def dome(D):
    """the cushion a whole cell makes, D um in from its outline: the same sum as the skin of the cell that opens (packages/dive3, cwDome)"""
    t = 1 - np.clip(D / 11, 0, 1); k = 1 - np.clip(D / 4.5, 0, 1); return 1.4 * smoothstep(0, 6, D) - .5 - 2.3 * t * t - 2.5 * (1 - np.sqrt(np.clip(1 - k * k, 0, 1)))
def tissue(k, P, N, s, shy, um, no, n2, alb, gloss):
    """the plates of cells and the blood between them, where cells can be told: height and colour"""
    n = P.shape[0]; X = np.load(f'{WORK}/cells.npz')['X'].astype(np.float64); dd, ii = cKDTree(X).query(P.reshape(-1, 3), k=2, workers=2); a, b = (dd[:, q].reshape(n, n) for q in (0, 1)); i0, i1 = (ii[:, q].reshape(n, n) for q in (0, 1)); far = np.linalg.norm(X[i0] - X[i1], axis=-1) + 1e-6; seam = (b * b - a * a) / (2 * far) * 1.5   # (steeper than towards the blood: the cells of one plate stand shoulder to shoulder)
    r = rng(77); kt = r.random((len(X), 6)); kt[0] = .5; t = kt[i0]; fine = np.clip(1.15 - um / 1.1, 0, 1); s = s + .5 * no(P / 11.) * (1 - ours(P))
    R = 5.; D = np.where((s < R) & (seam < R), R - np.hypot(np.maximum(R - s, 0), np.maximum(R - seam, 0)), np.minimum(s, seam)); mine = (i0 == 0)
    ox, oz = P[..., 0] - OWN[0], P[..., 2] - OWN[1]; ro = np.hypot(ox, oz) + 1e-6; out_ = 12.5 / np.sqrt(np.sqrt((ox / ro / (.99 - .075 * oz / ro)) ** 4 + (oz / ro / 1.095) ** 4)); D = np.where(mine, out_ - ro, D); body = smoothstep(-.5 * um - .1, .5 * um + .1, D) * shy; lift = np.zeros((n, n))
    # ---- the cells: cushions; short hairs on the side that faces the blood; what lies under the skin shows through a little
    top = dome(D) + np.where(mine, -1.1 * oz / 12.5 * smoothstep(0, 6, D), 1.3 * (t[..., 0] - .5)); col = alb * (1 + .30 * (t[..., 1] - .5))[..., None]; col = mixc(col, col * np.array([1.10, .90, .74]), t[..., 2] * .8); g1 = no(P / 1.9) * .5 + n2(P / .85) * .5
    grain = min(1, 1.2 / um); col = col * (1 + grain * .20 * g1)[..., None]; col = mixc(col, C_('#b5613a'), smoothstep(.30, .72, n2(P / 1.35 + 33)) * .42 * grain * fine); col = mixc(col, C_('#d8ab62'), smoothstep(.70, .84, no(P / 2.1 + 71)) * .55 * grain * fine); top = top + .10 * g1 * fine
    two = kt[:, 0] > .80; none = kt[:, 1] < .12; none[0] = True; off = (kt[:, 3:6] - .5) * 6.
    for w_, on in ((1, ~none), (-1, two & ~none)):
        c = X + off * w_ * np.where(two, 1.1, .7)[:, None]; g = np.linalg.norm(P - c[i0], axis=-1); g = np.where(on[i0], g, 99.); Rn = 3.6 + .8 * kt[i0][..., 4]; soft = .7 + .5 * um; nu = smoothstep(Rn + soft, Rn - soft, g); col = mixc(col, C_('#6b4155'), nu * .62); top = top + nu * .45 * np.sqrt(np.clip(1 - (g / Rn) ** 2, 0, 1))
        if um < .8: h = np.linalg.norm(P - c[i0] - (kt[i0][..., 1:4] - .5) * 2.6, axis=-1); col = mixc(col, C_('#3f1f38'), nu * smoothstep(1.5, .7, h) * .55)
    edge = smoothstep(6.0, .6, s) * smoothstep(-.4, 1.2, D)   # (the shoulder over the blood)
    if um < .5: c_ = max(.30, 2.4 * um); h = 1 - np.clip(spots(P, c_) / .62, 0, 1); top = top + edge * h * min(.30, c_ * .5); col = mixc(col, C_('#d79a80'), edge * h * .50); col = col * (1 - edge * (1 - h) * .38)[..., None]
    else: col = mixc(col, C_('#b87a60'), edge * .25)
    # ---- between two cells: a dark seam, and in it the fine channel for the bile, round where it is cut, here and there laid open along its length
    mid = (X[i0] + X[i1]) / 2; away = np.linalg.norm(P - mid - ((P - mid) * (X[i0] - X[i1])).sum(-1, keepdims=True) / (far * far)[..., None] * (X[i0] - X[i1]), axis=-1); pair = ((np.minimum(i0, i1) * 7919 + np.maximum(i0, i1) * 104729) % 997) / 997.; long_ = pair < .24; q = np.where(long_, np.maximum(np.abs(away) - 5.5, 0), away); row = far < 34; rb = np.hypot(q, seam); shy_b = shy * row * smoothstep(2., 5., s) * (pair < .85)
    lift = np.where(body > .5, top, 0.); gap = (D <= 0) & (s > -.3); lift = np.where(gap & (shy > .5), -6.0, lift); col = np.where((gap)[..., None], C_('#3a0f0c') , col); col = col * (1 - .55 * np.exp(-(np.maximum(D, 0) / max(.55, um)) ** 2) * (s > 2))[..., None]
    rb = rb * (1 + .30 * no(P / 1.6) + .30 * long_); ring = np.sqrt(np.clip(1 - ((rb - 1.25) / .60) ** 2, 0, 1)) * shy_b; hole = smoothstep(.85 + .4 * um, .85 - .4 * um, rb) * shy_b; vis = min(1, 1.1 / um); lift = np.where(ring > .05, np.maximum(lift, -3.4 + 1.2 * ring), lift); lift = np.where(hole > .5, -4.6, lift); col = mixc(col, C_('#7d5040'), smoothstep(0, .6, ring) * .6 * vis); col = mixc(col, C_('#5a4c1e'), hole * .85 * vis)
    # ---- the blood's channel: a tube of the thinnest cells, full of small windows; its torn edge stands up beside the cells
    u = -s - .45; m = np.clip(1 - u / 4.6, 0, 1); ch = smoothstep(-.5 * um, .5 * um, u) * shy; tube = -1.9 - 6.6 * np.sqrt(np.clip(1 - m * m, 0, 1)) + .5 * no(P / 4.); lip_ = smoothstep(.55 + um * .4, .1, u) * (ch > .5); tube = tube + lip_ * (1.0 + 1.1 * no(P / 6. + 8)); lin_ = mixc(C_('#9c5a50'), C_('#4a1613'), smoothstep(-2.0, -6.6, tube))
    if um < .5:
        sieve = smoothstep(-.05, .22, no(P / 2.6 + 50)); c_ = max(.42, 2.6 * um); w = spots(P, c_); win = smoothstep(.40, .28, w) * sieve; rim = smoothstep(.55, .42, w) * (1 - win) * sieve; lin_ = mixc(lin_, C_('#2c0605'), win * .85 * min(1, .32 / um)); lin_ = mixc(lin_, C_('#d08a74'), rim * .30 * smoothstep(-7.5, -3, tube)); tube = tube - win * .16
        fold = no(P * np.array([.10, .3, .55])); lin_ = lin_ * (1 + .22 * fold)[..., None]; tube = tube + .30 * fold
    lift = np.where(ch > .5, tube, lift); col = mixc(col, lin_, ch); disse = smoothstep(.6, 0., np.abs(s + .2)) * shy * (1 - body); col = mixc(col, C_('#6b2a20'), disse * .5)
    alb = mixc(alb, col, np.clip(shy, 0, 1)); gloss = np.where(shy > .5, np.where(ch > .5, .85, np.where(gap, .3, .62)), gloss); return lift * smoothstep(0, .6, shy), alb, gloss, s
def paint(k):
    q = got(k); P = q['P'].astype(np.float64); N = q['G'].astype(np.float64); K = q['K']; n = P.shape[0]; B = basis(k); um = WIDE[k] / n; O = around(P); no = Noise(5); n2 = Noise(8); d1, d2, dt, Rt = O[..., 0], O[..., 1], O[..., 6], O[..., 7]; wide, which, deep, Rv = O[..., 11], O[..., 12].astype(int), O[..., 13], O[..., 14]
    solid_ = K == 0; lip = smoothstep(150, 20, deep) * solid_   # (lip: the liver's own skin)
    zone = d1 / (d1 + dt + 1.)   # (0 round the middle vein, 1 at the corners)
    tone = O[..., 5]; slow = no(P / 1500.) * .5 + no(P / 640. + 5) * .3; tz = zone + .14 * slow + .07 * no(P / 120. + 60) + (.30 * (.5 - zone) + .16 * no(P / 330. + 21) if k < 2 else 0); alb = mixc(mixc(C_('#5a2118'), C_('#7d3e2d'), smoothstep(.08, .52, tz)), C_('#9c5b45'), smoothstep(.50, .96, tz)) if k > 1 else mixc(C_('#61281d'), C_('#8b4b3a'), smoothstep(.10, .95, tz)); alb = alb * (1 + .20 * (tone - .5) + .16 * slow)[..., None]; gloss = np.full((n, n), .6); lift = np.zeros((n, n)); red = C_('#3d070a'); ch = np.zeros((n, n))
    # ---- the plates and the blood between them
    if k >= 2:
        shy = solid_ * smoothstep(0, 12, dt - Rt * (.96 + .10 * no(P / 60.))) * smoothstep(0, 14, wide - np.where(which >= 3, 150., 60.)) * (1 - lip); shy = np.where(Rt <= 40, solid_ * smoothstep(0, 10, wide - 60.) * (1 - lip), shy)
        if k == 2: alb = mixc(alb, red, shy * .17); alb = alb * (1 + shy * (.13 * no(P / (2.0 * um)) + .10 * n2(P / (1.1 * um))))[..., None]; lift += shy * 1.2 * no(P / (2.4 * um)); gloss = np.where(solid_ & (shy > .5), .30, gloss)   # (a cell is two of its points: here they are but a grain)
        else:
            s, mine = net(P, no)
            if k == 3:
                ch = smoothstep(.5 * um + .4, -.5 * um - .4, s) * shy; e = np.clip(-s / 4.8, 0, 1); lift -= shy * 6. * np.sqrt(np.clip(1 - (1 - e) ** 2, 0, 1)) * smoothstep(.0, .25, e); lift += shy * (1 - ch) * 2.6 * (1 - (1 - np.clip(s / 9., 0, 1)) ** 2); t = rng(77).random((mine.max() + 1, 2))[mine]
                alb = alb * (1 + (1 - ch) * shy * (.34 * (t[..., 0] - .5) + .16 * n2(P / 9.)))[..., None]; alb = mixc(alb, red * (1 + .5 * no(P / 7.))[..., None], ch * .90); gloss = np.where(ch > .5, .50, .34)
            else:
                lift, alb, gloss, s = tissue(k, P, N, s, shy, um, no, n2, alb, gloss)
                if k < 6: lift, alb = coins(k, P, N, s, shy, lift, alb, um, no)
            if k < 6: far_ = np.linalg.norm(P, axis=-1); c = 1 - .42 * smoothstep(150, 700, far_) - (.36 if k == 3 else .13) * smoothstep(680, 1500, far_); alb = eased_(alb, shy, um, c) * (1 + (1 - c) * shy * (.26 * n2(P / 10. + 5) + .12 * no(P / 23. + 8)) * (k == 3))[..., None]; lift = lift * np.where(shy > .5, c, 1)   # (from far one sees the houses' tone, and of the cells a grain)
        if (K == 1).any(): alb = mixc(alb, red, (K == 1) * .4)
    # ---- the corner tracts: a pale sleeve, in it a wide thin vein, a small thick artery, a duct or two
    ang = np.arctan2(O[..., 10], O[..., 9]); star = 1 + .16 * np.cos(3 * ang + O[..., 8]) + .07 * np.sin(5 * ang + 9 * tone) + .16 * no(P / 55.); T = smoothstep(4 + um, -4 - um, dt - Rt * star) * (Rt > 40) * solid_ * (1 - lip) * smoothstep(300, 900, deep); D = np.stack([-(O[..., 10] * np.cos(O[..., 8]) + O[..., 9] * np.sin(O[..., 8])), np.zeros((n, n)), O[..., 9] * np.cos(O[..., 8]) - O[..., 10] * np.sin(O[..., 8])], -1); D = norm(D + 1e-9)
    if um < 12:
        co = fibres_(P, N, D, no, 1 / 9.) if um < 5 else np.zeros((n, n)); pale = C_('#b98a72') * (1 + .30 * co + .22 * no(P / 23.))[..., None]; alb = mixc(alb, pale, T * .90); lift += T * (1.4 * co + 1.); a_, b_ = O[..., 9], O[..., 10]; v_ = np.sqrt((a_ * .88) ** 2 + (b_ + .28 * Rt) ** 2) - .46 * Rt * (1. + .13 * np.sin(2 * np.arctan2(b_ + .28 * Rt, a_) + O[..., 8])); ar = np.sqrt((a_ - .42 * Rt) ** 2 + (b_ - .46 * Rt) ** 2) - .105 * Rt; du = np.sqrt((a_ + .36 * Rt) ** 2 + (b_ - .52 * Rt) ** 2) - .135 * Rt; on = T > .5
        band = lambda e, w: smoothstep(w + .5 * um, w - .5 * um, e) * smoothstep(-.5 * um - .5, .5 * um, e) * on
        alb = mixc(alb, C_('#9c5c52'), band(v_, 3.5) * .9); lift += band(v_, 3.5) * 1.5; alb = mixc(alb, C_('#a8473c') * (1 + .25 * np.sin(ar * 2.2))[..., None], band(ar, .11 * Rt) * .95); lift += band(ar, .11 * Rt) * 3
        th = np.arctan2(b_ - .52 * Rt, a_ + .36 * Rt); nn = np.maximum(8, np.round(2 * np.pi * (.135 * Rt + 4) / 7.)); ph = (th / (2 * np.pi) * nn) % 1 - .5; db = band(du, 9.); alb = mixc(alb, C_('#c39a62'), db * .95)
        if um < 4: g = np.sqrt(((ph) * 7.) ** 2 + (du - 4.2) ** 2); alb = mixc(alb, C_('#6d4668'), db * smoothstep(2.6 + .5 * um, 2.6 - .5 * um, g) * .85); alb = mixc(alb, C_('#8f6436'), db * smoothstep(.44, .5, np.abs(ph)) * .6); lift += db * (2.2 - 1.2 * smoothstep(.36, .5, np.abs(ph)))
    # ---- the wide vessels, their walls and the portal ones' white sheath
    w_ = np.where(BIG[np.clip(which, 0, len(BIG) - 1), 8] >= 1, 1., 0.); wall = BIG[np.clip(which, 0, len(BIG) - 1), 7]; rag = 1 + .30 * no(P / 210.) + .14 * no(P / 70.); under = smoothstep(200, 700, deep); sh = smoothstep(wall * 2.5 * rag + um, wall * 2.1 * rag - um, wide) * w_ * solid_ * under; alb = mixc(alb, C_('#c7a489') * (1 + .16 * no(P / 60.) + .12 * no(P * np.array([1 / 90., 1 / 14., 1 / 90.])))[..., None], sh); lift += sh * 10; vw = smoothstep(wall * .5 + um, wall * .5 - um, wide) * solid_ * under; wc = np.array([lin('#8b4a4a'), lin('#a5736a'), lin('#ad5145'), lin('#c09c62')])[BIG[np.clip(which, 0, len(BIG) - 1), 8].astype(int)]; alb = mixc(alb, wc, vw * .9)
    # ---- inside the bores: their smooth lining, seen for a little way down
    inn = K > 0; lining = np.array([[.3, .1, .1], lin('#76302c'), lin('#5c1f28'), lin('#8a2f2a'), lin('#8d6b38'), lin('#6e2a2c'), lin('#5c2029'), lin('#8a2a22'), lin('#8f7238')])[K]; keep = np.where((K == 1) & (ch > 0), .35, 1.) * inn; alb = mixc(alb, lining * (1 + .14 * no(P * np.array([1 / 40., 1 / 160., 1 / 40.])) + .10 * no(P / 220.))[..., None], keep); gloss = np.where(inn, .95, gloss)
    # ---- the liver's own skin: thin, clear, wet; the lobules show through it, and its cut edge is a fine pale line
    net_ = smoothstep(.62, .98, zone); sk = mixc(C_('#4b261e'), C_('#5d2e26'), .16 * net_ + .10 * tone + .5 + .5 * slow); hair = smoothstep(.10, .0, np.abs(no(P / 2600. + 3) + .3 * no(P / 900.))) * smoothstep(0, .5, no(P / 3000. + 40)); sk = mixc(sk, C_('#5f1212'), hair * .4); alb = mixc(alb, sk, lip); gloss = np.where(lip > .5, 1., gloss); edge = np.exp(-((deep - 95) / (30 + um * .5)) ** 2) * solid_ * smoothstep(12, 60, deep); alb = mixc(alb, C_('#b48d78'), edge * min(1, 50 / um) * .7); lift = lift * (1 - lip)
    if k < 3: alb = alb * (1 + (1 - lip) * solid_ * .12 * no(P / (5 * um)))[..., None]
    # ---- how it stands, and the light on it
    lift += solid_ * (1 - lip) * (.5 * um * no(P / (9 * um)) * (um > 1) + 1.3 * no(P / 41.) * min(1, 8 / um) * (1 - ours(P))); H = P @ B[2]; H2 = H + lift / np.maximum((N * B[2]).sum(-1), .35); q = np.stack([P @ B[0], P @ B[1]], -1); P2 = q[..., :1] * B[0] + q[..., 1:] * B[1] + H2[..., None] * B[2]
    N2 = norm(np.cross(np.gradient(P2, axis=0), np.gradient(P2, axis=1))); N2 = np.where(((N2 * B[2]).sum(-1) < 0)[..., None], -N2, N2); ao = np.zeros((n, n)); sky(P2, N2, WIDE[k] / 9., ao); fine = np.zeros((n, n)); sky(P2, N2, 7. if k > 3 else 14., fine); ao = np.clip(ao, .04, 1) * np.clip(.35 + .65 * fine, 0, 1); L = B @ KEY; sun = np.zeros((n, n)); lamp(H2, L, um, .30, sun)
    nk = np.clip((N2 @ KEY + .22) / 1.22, 0, 1) * sun; nr = np.clip(N2 @ RIM, 0, 1) * ao; up = .5 + .5 * N2[..., 1]; E = nk[..., None] * np.array([2.42, 2.16, 1.94]) + (ao * up)[..., None] * np.array([.50, .45, .45]) + nr[..., None] * np.array([.42, .38, .40]) + ((1 - ao) * .07)[..., None] * np.array([1., .2, .14])
    for c, s_ in enumerate((8., 3., 2.)):
        g = min(s_ / um, 26); E[..., c] = .62 * E[..., c] + .38 * ndimage.gaussian_filter(E[..., c], g) if g > .4 else E[..., c]
    deep_ = 1.
    if inn.any(): fall = np.exp(np.minimum(cutd(P), 0) / np.where(K == 1, 110., np.where(K < 5, 90., 1100.))); deep_ = np.where(inn, .10 + .90 * fall, 1.)[..., None]
    c = np.clip(alb * E * deep_, 0, 4); np.savez(f'{WORK}/plate{k}.npz', c=c.astype(np.float32), n=N2.astype(np.float32), h=H2.astype(np.float32), g=gloss.astype(np.float32), a=ao.astype(np.float32)); say('painted', k, 'mean', c.mean((0, 1)).round(3), 'lift', lift.min().round(1), lift.max().round(1))
@par
def cutd_(P, O):
    for y in nb.prange(P.shape[0]):
        for x in range(P.shape[1]): O[y, x] = cut(P[y, x, 0], P[y, x, 1], P[y, x, 2])
def cutd(P): O = np.zeros(P.shape[:2]); cutd_(P, O); return O
def coins(k, P, N, s, shy, lift, alb, um, no):
    """red cells where they are too small to be bodies of their own (those near our cell are: `ways`): discs hollow on both faces, some 7.5 um, one behind the other in the channels"""
    n = P.shape[0]; ok = (s < -2.6) & (shy > .8); i = np.flatnonzero(ok.ravel()); r = rng(200); i = i[r.permutation(len(i))[:160000]]
    if not len(i): return lift, alb
    X = P.reshape(-1, 3)[i]; NN = N.reshape(-1, 3)[i]; t = thin(X, np.argsort(s.ravel()[i] + r.random(len(i)) * 1.5), 7.2); X, NN = X[t], NN[t]; m = len(X); key = np.random.default_rng(9).random((m, 4)); ax = norm(NN * (.75 + .5 * key[:, :1]) + (key[:, 1:4] - .5) * 1.5); c0 = X - NN * (4.6 + 1.2 * key[:, 1:2]); T = cKDTree(X); dd, jj = T.query(P.reshape(-1, 3), k=3, distance_upper_bound=8.); top = np.full(n * n, -99.); PP = P.reshape(-1, 3); NF = N.reshape(-1, 3)
    for q in range(3):
        g = np.flatnonzero(np.isfinite(dd[:, q])); j = jj[g, q]; a = ax[j]; o = PP[g] - c0[j]; den = (NF[g] * a).sum(-1); den = np.where(np.abs(den) < .35, .35 * np.where(den < 0, -1, 1), den); h = -(o * a).sum(-1) / den; w = o + h[:, None] * NF[g]; rr = np.linalg.norm(w, axis=-1) / 3.7; th = 1.25 * np.sqrt(np.clip(1 - rr ** 2, 0, 1)) * (.40 + 1.15 * rr ** 2 - .50 * rr ** 4) / np.abs(den); top[g] = np.where(rr < 1, np.maximum(top[g], h + th), top[g])
    top = top.reshape(n, n); hit = (top > lift) & (top < 1.) & (shy > .5) & (s < .2); lift = np.where(hit, top, lift); hue = C_('#74140f') * (1 + .16 * no(P / 9.))[..., None]; return lift, mixc(alb, hue, hit * .95 * min(1, 2.4 / um))
def ways():
    """the red cells near our cell: each has a place in a row along its channel and moves to the next one's; there it is that one, so that the row flows for ever. Eight numbers each at both ends: place, size (nought where a row begins or ends), the way on, the way its axis lies"""
    from skimage.morphology import skeletonize
    k = 6; q = got(k); P = q['P'].astype(np.float64); N = q['G'].astype(np.float64); no = Noise(5); s, _ = net(P, no); n = P.shape[0]; m = ndimage.gaussian_filter((s < -1.6).astype(float), 3) > .5; m[:8] = m[-8:] = 0; m[:, :8] = m[:, -8:] = 0; sk = skeletonize(m); nb_ = ndimage.convolve(sk.astype(int), np.ones((3, 3), int), mode='constant') - 1; todo = sk.copy(); rows = []
    ends = np.argwhere(sk & (nb_ == 1)).tolist() + np.argwhere(sk & (nb_ > 2)).tolist() + np.argwhere(sk).tolist()
    for y, x in ends:
        if not todo[y, x]: continue
        row = [(y, x)]; todo[y, x] = False; d = None
        while True:
            y, x = row[-1]; c = [(y + a, x + b) for a in (-1, 0, 1) for b in (-1, 0, 1) if (a or b) and todo[y + a, x + b]]
            if not c: break
            if d is not None: c.sort(key=lambda p: -((p[0] - y) * d[0] + (p[1] - x) * d[1]))
            row.append(c[0]); todo[c[0]] = False; e = row[max(0, len(row) - 9)]; d = (row[-1][0] - e[0], row[-1][1] - e[1])
        if len(row) > 60: rows.append(np.array(row))
    out_ = []; r = rng(31); used = []
    for row in rows:
        Y = P[row[:, 0], row[:, 1]] - N[row[:, 0], row[:, 1]] * 4.4; Y = ndimage.gaussian_filter1d(Y, 9, axis=0, mode='nearest'); l = np.r_[0, np.cumsum(np.linalg.norm(np.diff(Y, axis=0), axis=1))]
        if l[-1] < 34: continue
        m = int(l[-1] / 8.3); t = (np.arange(m + 1) + np.r_[0, r.uniform(-.13, .13, m - 1), 0]) * l[-1] / m; C = np.stack([np.interp(t, l, Y[:, q]) for q in range(3)], 1); T = np.gradient(C, axis=0); up = N[row[np.clip(np.searchsorted(l, t), 0, len(row) - 1), 0], row[np.clip(np.searchsorted(l, t), 0, len(row) - 1), 1]]; A = norm(norm(T) * r.uniform(.25, .95, (m + 1, 1)) + up * r.uniform(.5, 1., (m + 1, 1)) + r.normal(size=(m + 1, 3)) * .30); size = np.full(m + 1, 1.); size *= r.uniform(.94, 1.04, m + 1); size[0] = size[-1] = 0.; C = C + up * r.uniform(-.7, .9, (m + 1, 1))
        for i in range(m): out_.append(np.r_[C[i], size[i], C[i + 1], size[i + 1], T[i], T[i + 1], A[i], A[i + 1]])
    W = np.array(out_, np.float32); W = W[np.linalg.norm(W[:, :3] - np.array([OWN[0], 0, 0]), axis=1) < 118]; np.savez(f'{WORK}/ways.npz', W=W); say('ways', len(rows), 'rows', W.shape)
def sheet(ks, px=640):
    A = []
    for k in ks: q = got(k, 'plate'); A.append(Image.fromarray((np.clip(film_(q['c']), 0, 1) * 255).astype(np.uint8)).resize((px, px), Image.LANCZOS))
    w = min(4, len(A)); S = Image.new('RGB', (w * px, -(-len(A) // w) * px)); [S.paste(a, (i % w * px, i // w * px)) for i, a in enumerate(A)]; S.save(f'{WORK}/sheet.jpg', quality=92); say('sheet', ks)
NET = 193
@jit
def eased(H, step):
    """no wall of the net steeper than `step` from corner to corner: a hole's sides then lean, and no corner of the net stands alone (their colour says how deep they are)"""
    n = H.shape[0]
    for turn in range(2):
        for y in range(n):
            for x in range(n):
                if x: H[y, x] = max(H[y, x], H[y, x - 1] - step)
                if y: H[y, x] = max(H[y, x], H[y - 1, x] - step)
        for y in range(n - 1, -1, -1):
            for x in range(n - 1, -1, -1):
                if x < n - 1: H[y, x] = max(H[y, x], H[y, x + 1] - step)
                if y < n - 1: H[y, x] = max(H[y, x], H[y + 1, x] - 2.2 * step)   # (towards who looks the floor itself is steep, seen so)
    return H
def packed(ks=None, q=(60, 50)):
    """data/lv_cut.bin: each plate's picture (the root of its light: the shader squares it), the way its skin faces with how wet it is, its heights at the net's corners (steps from corner to corner), and the red cells' rows"""
    ks = ks or [k for k in range(LAST) if os.path.exists(f'{WORK}/plate{k}.npz')]; im = {}; arr = {}; meta = {'net': NET, 'plates': [], 'own': [*OWN, OWNX, OWNZ]}
    def pic(a, quality): b = io.BytesIO(); Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)).save(b, 'WEBP', method=6, quality=quality); return b.getvalue()
    for k in ks:
        z = got(k, 'plate'); n = z['h'].shape[0]; B = basis(k); im[f'c{k}'] = pic(np.sqrt(np.clip(z['c'] / 1.55, 0, 1)), q[0]); N = z['n'] @ B.T; g = z['g'] * (.35 + .65 * z['a']); im[f'n{k}'] = pic(np.stack([N[..., 0] * .5 + .5, N[..., 1] * .5 + .5, g], -1), q[1])
        t = np.linspace(0, n - 1, NET); h = ndimage.map_coordinates(ndimage.gaussian_filter(z['h'].astype(float), n / NET * .35), np.meshgrid(t, t, indexing='ij'), order=1); h = eased(h, 1.25 * WIDE[k] / (NET - 1)); lo, hi = float(h.min()), float(h.max()); v = np.round((h - lo) / (hi - lo) * 65535).astype(np.int64); d = np.diff(v, axis=0, prepend=0); d = np.diff(d, axis=1, prepend=0); arr[f'h{k}'] = (d & 65535).astype(np.uint16).ravel(); meta['plates'].append({'k': k, 'w': WIDE[k], 'tilt': TILT[k], 'lo': lo, 'hi': hi})
    if os.path.exists(f'{WORK}/ways.npz'): W = np.load(f'{WORK}/ways.npz')['W']; W = np.c_[W[:, :8], W[:, 8:11], W[:, 11:14], W[:, 14:17], W[:, 17:20]]; arr['ways'] = np.round(np.c_[W[:, :3] * 100, W[:, 3:4] * 1000, W[:, 4:7] * 100, W[:, 7:8] * 1000, W[:, 8:14] * 1000, W[:, 14:20] * 10000]).astype(np.int16).ravel(); meta['ways'] = len(W)
    film(data_file(__file__, 'lv_cut'), arrays=arr, images=im, meta=meta)
def film_(c): c = c * .9; return np.clip((c * (2.51 * c + .03)) / (c * (2.43 * c + .59) + .14), 0, 1) ** (1 / 2.2)
if __name__ == '__main__' and len(sys.argv) > 1:
    a, ks = sys.argv[1], [int(q) for q in sys.argv[2:] if q.isdigit()]
    if a == 'cells': cells()
    if a == 'ways': ways()
    if a == 'paint': [paint(k) for k in ks or range(LAST)]; sheet(ks or range(LAST))
    if a == 'sheet': sheet(ks or range(LAST))
    if a == 'pack': packed()
