# Paints the page: a section of ovary stained with haematoxylin and eosin, every nucleus a small shape of its own (from page-layout.json).
# Out come not colours but the two dyes: how much light each lets through (th, te; 255 all of it), so that the app can run the dyes in one
# after the other and put a light behind. usage: python page-paint.py young|old [--s 2] [--w 3072] [--out dir]
import sys, json, os, time, math
import numpy as np
from numba import njit, prange, set_num_threads
from scipy import ndimage as ndi
from PIL import Image
here = os.environ.get('OVARY3D_PAGE') or os.path.dirname(os.path.abspath(__file__))   # (the work folder: every file these three write)
# the shapes of page-layout.json as distances: the same lines as in page.mjs (keep both in step)
@njit(cache=True, fastmath=True)
def waves(x, y, z, K, ph, f):
    s = 0.
    for i in range(6): s += np.sin(f * (1 + .37 * i) * (K[i, 0] * x + K[i, 1] * y + K[i, 2] * z) + ph[i]) / (1 + .45 * i)
    return s / 2.1
@njit(cache=True, fastmath=True)
def d_round(x, y, z, c, r, turn, wob, freq, K, ph):   # signed distance, about right near the edge
    ca, sa = np.cos(turn), np.sin(turn); dx, dy, dz = x - c[0], y - c[1], z - c[2]
    a, b, e = (ca * dx + sa * dy) / r[0], (-sa * dx + ca * dy) / r[1], dz / r[2]
    q = np.sqrt(a * a + b * b + e * e) + 1e-9
    f = 1 + wob * waves(a / q, b / q, e / q, K, ph, freq)
    return (q / f - 1) * (r[0] * r[1] * r[2]) ** (1 / 3)
@njit(cache=True, fastmath=True)
def d_lobed(x, y, z, B, k, wob, freq, K, ph):   # -> distance, distance to the seam between the two nearest lobes
    s = 0.; m1 = 1e9; m2 = 1e9
    for i in range(B.shape[0]):
        d = np.sqrt((x - B[i, 0]) ** 2 + (y - B[i, 1]) ** 2 + (z - B[i, 2]) ** 2) - B[i, 3]; s += np.exp(-d / k)
        if d < m1: m2 = m1; m1 = d
        elif d < m2: m2 = d
    return -k * np.log(s + 1e-300) + wob * waves(x, y, z, K, ph, freq), m2 - m1
@njit(cache=True, fastmath=True)
def d_tube(x, y, z, P, wob, freq, K, ph):   # -> distance, the radius there
    b = 1e9; rb = 0.
    for i in range(P.shape[0] - 1):
        ax, ay, az, ar = P[i]; ux, uy, uz = P[i + 1, 0] - ax, P[i + 1, 1] - ay, P[i + 1, 2] - az
        t = ((x - ax) * ux + (y - ay) * uy + (z - az) * uz) / (ux * ux + uy * uy + uz * uz); t = min(1., max(0., t)); r = ar + (P[i + 1, 3] - ar) * t
        d = np.sqrt((x - ax - ux * t) ** 2 + (y - ay - uy * t) ** 2 + (z - az - uz * t) ** 2) - r
        if d < b: b = d; rb = r
    return b + wob * waves(x, y, z, K, ph, freq), rb
arg = lambda n, d: type(d)(sys.argv[sys.argv.index(n) + 1]) if n in sys.argv else d
which = sys.argv[1] if len(sys.argv) > 1 else 'young'; SS = arg('--s', 1); OUTW = arg('--w', 3072); outdir = arg('--out', here); set_num_threads(3)
J = json.load(open(os.path.join(here, 'page-layout.json'))); LAY = J[which]; W, H = J['W'], J['H']; K = np.array(J['waves'], float); OLD = which == 'old'; CZ = .76   # CZ: how large the cells are against the things they build
NX = OUTW * SS; NY = int(round(NX * H / W)); PX = W / NX; U = 1 / PX      # PX: a pixel in units; U: pixels a unit
R = np.random.default_rng(LAY['seed'] + 100); t0 = time.time()
def say(*a): print(f'{time.time() - t0:6.1f}', *a, flush=True)

# ---------------------------------------------------------------- noise
@njit(cache=True, fastmath=True)
def hsh(i, j, s):
    h = (i * 374761393 + j * 668265263 + s * 1442695041) & 0xffffffff; h = ((h ^ (h >> 13)) * 1274126177) & 0xffffffff; h = ((h ^ (h >> 16)) * 1911520717) & 0xffffffff
    return ((h ^ (h >> 15)) & 0xffffffff) / 4294967296.
@njit(cache=True, fastmath=True)
def vn(x, y, s):   # -1..1
    i = int(np.floor(x)); j = int(np.floor(y)); a = x - i; b = y - j; f = a * a * a * (a * (a * 6 - 15) + 10); g = b * b * b * (b * (b * 6 - 15) + 10)
    q = hsh(i, j, s); r = hsh(i + 1, j, s); t = hsh(i, j + 1, s); w = hsh(i + 1, j + 1, s)
    return 2 * (q + (r - q) * f + (t - q) * g + (q - r - t + w) * f * g) - 1
@njit(cache=True, fastmath=True)
def fbm(x, y, s, n):
    v = 0.; a = .5; k = 0.
    for i in range(n): v += a * vn(x, y, s + 17 * i); k += a; a *= .5; x, y = 1.6 * x + 1.2 * y + 3.1, -1.2 * x + 1.6 * y - 1.7
    return v / k
@njit(cache=True, fastmath=True)
def st(a, b, x):
    t = (x - a) / (b - a); t = 0. if t < 0 else 1. if t > 1 else t; return t * t * (3 - 2 * t)
@njit(cache=True, fastmath=True)
def bil(A, x, y):
    h, w = A.shape; x = min(max(x, 0.), w - 1.001); y = min(max(y, 0.), h - 1.001); i = int(x); j = int(y); a = x - i; b = y - j
    return (A[j, i] * (1 - a) + A[j, i + 1] * a) * (1 - b) + (A[j + 1, i] * (1 - a) + A[j + 1, i + 1] * a) * b

# ---------------------------------------------------------------- where everything is, at a size (nx wide)
@njit(cache=True, parallel=True, fastmath=True)
def fill_round(D, I, id, c, r, turn, wob, f, K, ph, px, W, H, x0, x1, y0, y1):
    for j in prange(y0, y1):
        for i in range(x0, x1):
            d = d_round((i + .5) * px - W / 2, H / 2 - (j + .5) * px, 0., c, r, turn, wob, f, K, ph)
            if d < D[j, i]: D[j, i] = d; I[j, i] = id
@njit(cache=True, parallel=True, fastmath=True)
def fill_lobed(D, I, S, id, B, k, wob, f, K, ph, px, W, H, x0, x1, y0, y1):
    for j in prange(y0, y1):
        for i in range(x0, x1):
            d, s = d_lobed((i + .5) * px - W / 2, H / 2 - (j + .5) * px, 0., B, k, wob, f, K, ph)
            if d < D[j, i]: D[j, i] = d; I[j, i] = id; S[j, i] = s
@njit(cache=True, parallel=True, fastmath=True)
def fill_tube(D, I, S, id, P, wob, f, K, ph, px, W, H, x0, x1, y0, y1):
    for j in prange(y0, y1):
        for i in range(x0, x1):
            d, s = d_tube((i + .5) * px - W / 2, H / 2 - (j + .5) * px, 0., P, wob, f, K, ph)
            if d < D[j, i]: D[j, i] = d; I[j, i] = id; S[j, i] = s
def where(nx, pad=.16):
    px = W / nx; ny = int(round(nx * H / W)); D = np.full((ny, nx), 9., np.float32); I = np.full((ny, nx), -1, np.int16); S = np.zeros((ny, nx), np.float32)
    for t in LAY['things']:
        ph = np.array(t['ph']); c = np.array(t['c']); r = np.array(t['r'])
        e = (max(r[:2]) if t['shape'] != 'tube' else t['sec'][2] * 1.5 + .05) + pad
        x0, x1 = [int(np.clip((v + W / 2) / px, 0, nx)) for v in (c[0] - e, c[0] + e)]; y0, y1 = [int(np.clip((H / 2 - v) / px, 0, ny)) for v in (c[1] + e, c[1] - e)]
        if t['shape'] == 'round': fill_round(D, I, t['id'], c, r, t['turn'], t['wob'], t['freq'], K, ph, px, W, H, x0, x1, y0, y1)
        elif t['shape'] == 'lobed': fill_lobed(D, I, S, t['id'], np.array(t['balls']), t['k'], t['wob'], t['freq'], K, ph, px, W, H, x0, x1, y0, y1)
        else: fill_tube(D, I, S, t['id'], np.array(t['pts']), t['wob'], t['freq'], K, ph, px, W, H, x0, x1, y0, y1)
    return D, I, S
# the tissue's outline: how far in from the rim (out of it: under 0)
def rim_points(): P = np.array(LAY['rim'] + LAY['rim'][:1]); return P[:, 0], P[:, 1]
def rim(nx):
    ny = int(round(nx * H / W)); from PIL import ImageDraw
    x, y = rim_points(); im = Image.new('L', (nx, ny), 0); ImageDraw.Draw(im).polygon([((a + W / 2) / W * nx, (H / 2 - b) / W * nx) for a, b in zip(x, y)], fill=1); m = np.asarray(im) > 0
    return ((ndi.distance_transform_edt(m) - ndi.distance_transform_edt(~m)) * W / nx).astype(np.float32)

# ---------------------------------------------------------------- which way the tissue runs (a quarter size)
nq = 1024; pq = W / nq; Dq, Iq, Sq = where(nq, .3); Rq = rim(nq); nqy = Dq.shape[0]
yy, xx = np.mgrid[0:nqy, 0:nq]; X = (xx + .5) * pq - W / 2; Y = H / 2 - (yy + .5) * pq
@njit(cache=True, parallel=True)
def nmap(X, Y, f, s, n):
    o = np.empty(X.shape)
    for j in prange(X.shape[0]):
        for i in range(X.shape[1]): o[j, i] = fbm(X[j, i] * f, Y[j, i] * f, s, n)
    return o
def tangent(P, w):   # the direction along P's contour lines, as a doubled angle with its weight
    gy, gx = np.gradient(ndi.gaussian_filter(P, 2.0)); a = 2 * np.arctan2(gx, gy) ; return w * np.cos(a), w * np.sin(a)     # (rows run down: along = (gy, gx) in x right, y up)
sd = LAY['seed'] * 7
P1 = nmap(X, Y, 3.6, sd + 1, 2); P2 = nmap(X, Y, 8.5, sd + 2, 1)
c2, s2 = tangent(P1 + .34 * P2, .8)
w = 1.5 * np.exp(-np.maximum(Rq, 0) / .085) + .30 * np.exp(-np.maximum(Rq, 0) / .35); a, b = tangent(Rq, w); c2 += a; s2 += b
big = np.zeros(len(LAY['things'])) ; 
for t in LAY['things']: big[t['id']] = min(1.6, .25 + (max(t['r'][:2]) if t['shape'] != 'tube' else 1.6 * t['r'][0]) / .09) 
bw = big[np.maximum(Iq, 0)]; w = np.where(Iq >= 0, 2.3 * np.minimum(bw, 1) * np.exp(-np.maximum(Dq, 0) / (.030 * bw)), 0); SC = np.isin(Iq, [t['id'] for t in LAY['things'] if t['kind'] == 'albicans']); w = np.where(Dq < 0, 4, w); w = np.where(SC & (Dq < 0), 2.3 * np.exp(Dq / .012), w); a, b = tangent(np.where(Iq >= 0, Dq, .3), w); c2 += a; s2 += b
c2 = ndi.gaussian_filter(c2, 1.5); s2 = ndi.gaussian_filter(s2, 1.5); AN = .5 * np.arctan2(s2, c2); CX, SX = np.cos(AN).astype(np.float32), np.sin(AN).astype(np.float32)
C2, S2 = np.cos(2 * AN).astype(np.float32), np.sin(2 * AN).astype(np.float32)
@njit(cache=True, fastmath=True)
def way(C2, S2, x, y, W, H, pq):   # the angle at a place
    u = (x + W / 2) / pq - .5; v = (H / 2 - y) / pq - .5; return .5 * np.arctan2(bil(S2, u, v), bil(C2, u, v))
@njit(cache=True, parallel=True, fastmath=True)
def lic(N, C2, S2, L, sc):   # noise drawn out along the tissue's run, L steps each way; sc: field pixels a pixel
    h, w = N.shape; o = np.empty((h, w), np.float32)
    for j in prange(h):
        for i in range(w):
            s = N[j, i]; k = 1.
            for g in (-1., 1.):
                x, y = float(i), float(j); px_, py_ = 0., 0.
                for q in range(L):
                    a = bil(C2, x * sc, y * sc); b = bil(S2, x * sc, y * sc); an = .5 * np.arctan2(b, a); dx, dy = np.cos(an), -np.sin(an)
                    if q == 0: dx *= g; dy *= g
                    elif dx * px_ + dy * py_ < 0: dx = -dx; dy = -dy
                    px_, py_ = dx, dy; x += dx; y += dy
                    ii = int(x + .5); jj = int(y + .5)
                    if ii < 0 or jj < 0 or ii >= w or jj >= h: break
                    e = 1 - (q + 1) / (L + 1); s += e * N[jj, ii]; k += e
            o[j, i] = s / k
    return o
z = lambda A: ((A - A.mean()) / A.std()).astype(np.float32)
bands = z(lic(ndi.gaussian_filter(R.standard_normal((nqy, nq)), 3.2).astype(np.float32), C2, S2, 46, 1.))      # bundles, a hand's breadth long
thin = z(lic(ndi.gaussian_filter(R.standard_normal((nqy, nq)), 1.1).astype(np.float32), C2, S2, 22, 1.))
say('the run of the tissue')
D, I, S = where(NX); RM = rim(NX); say('where everything is')
fib = z(lic(ndi.gaussian_filter(R.standard_normal((NY, NX)), .75 * SS).astype(np.float32), C2, S2, 13 * SS, nq / NX)); say('fibres')

# ---------------------------------------------------------------- the things' tables for the pixel loop
KIND = {'vessel': 1, 'macrophage': 2, 'albicans': 3, 'follicle': 4, 'cyst': 5}; STAGE = {'antral': 1, 'secondary': 2, 'primary': 3, 'resting': 4, 'atretic': 5}
nT = len(LAY['things']); TB = np.zeros((nT, 24)); R3 = lambda t: math.sqrt(max(0., t['egg'][3] ** 2 - t['egg'][2] ** 2))
for t in LAY['things']:
    k = t['id']; TB[k, 0] = KIND[t['kind']]; TB[k, 1] = STAGE.get(t.get('stage'), 0); TB[k, 2:5] = t['c']; TB[k, 5:8] = t['r']; TB[k, 8] = R.uniform(0, 1); TB[k, 9] = t.get('wall', 0); TB[k, 10] = 1 if t.get('sort') == 'artery' else 0; TB[k, 21] = t.get('turn', 0)
    if t['kind'] == 'follicle':
        TB[k, 11:13] = t['egg'][:2]; TB[k, 13] = R3(t) if R3(t) > .30 * t['egg'][3] else -9.; TB[k, 19] = t['egg'][2]; TB[k, 20] = t['egg'][3]; TB[k, 14] = t.get('theca', 0); TB[k, 15] = t.get('gran', 0); TB[k, 16:19] = t['nuc']
@njit(cache=True, fastmath=True)
def smin(a, b, k): return -k * np.log(np.exp(-a / k) + np.exp(-b / k))
# in a ripe follicle: how far from the hollow's wall (inside the hollow under 0)
@njit(cache=True, fastmath=True)
def hollow(d, x, y, T):
    w = -(d + T[14] + T[15] * (1 + .20 * waves0(x * 9, y * 9) + .10 * waves0(x * 23, y * 23)))        # over 0 inside the wall's inner face
    e = np.sqrt((x - T[11]) ** 2 + (y - T[12]) ** 2 + T[19] ** 2) - T[20] - .040 - .010 * waves0((x - T[11]) * 26 + 3, (y - T[12]) * 26)        # the egg's hill
    return hol(w, e)
@njit(cache=True, fastmath=True)
def waves0(x, y): return .5 * np.sin(x + 1.3 * y) + .3 * np.sin(2.1 * x - .7 * y + 1) + .2 * np.sin(3.3 * y + 2.2 * x + 2)
@njit(cache=True, fastmath=True)
def hol(w, e):   # hollow = inside the wall AND outside the hill, the corner between them rounded; -> under 0 in the hollow
    k = .020; return k * np.log(np.exp(-w / k) + np.exp(-e / k))
@njit(cache=True, fastmath=True)
def cells2(x, y, s):   # distance to the nearest of scattered points, and to the edge between two
    i = int(np.floor(x)); j = int(np.floor(y)); a = 9.; b = 9.
    for dj in range(-1, 2):
        for di in range(-1, 2):
            u = i + di + .5 + .8 * (hsh(i + di, j + dj, s) - .5) - x; v = j + dj + .5 + .8 * (hsh(i + di, j + dj, s + 7) - .5) - y; q = u * u + v * v
            if q < a: b = a; a = q
            elif q < b: b = q
    return np.sqrt(a), np.sqrt(b) - np.sqrt(a)

# ---------------------------------------------------------------- the ground: everything but the nuclei
@njit(cache=True, parallel=True, fastmath=True)
def ground(HH, EE, BB, D, I, S, RM, fib, bands, thin, TB, W, H, PX, pq, sd, OLD):
    ny, nx = D.shape
    for j in prange(ny):
        for i in range(nx):
            r = RM[j, i]; x = (i + .5) * PX - W / 2; y = H / 2 - (j + .5) * PX; soft = PX * .8
            low = st(-.42, -.66, y); tw_ = st(.05, .45, fbm(x * 3.1 + 9, y * 3.1, sd + 7, 2)) * .5; rag = .0020 * fbm(x * 60, y * 60, sd + 9, 2) - tw_ * .010 * (.5 + fbm(x * 38, y * 38, sd + 71, 3)) + low * (.030 * fbm(x * 11, y * 11, sd + 8, 4) + .012 * fbm(x * 45, y * 45, sd + 72, 2) - .016); m = st(-soft, soft, r + rag)
            if m <= 0: continue
            u = (x + W / 2) / pq - .5; v = (H / 2 - y) / pq - .5; bd = bil(bands, u, v); tn = bil(thin, u, v); f = fib[j, i]
            med = st(.20, .52, r + .10 * fbm(x * 3, y * 3, sd + 11, 3))         # 0 in the cortex, 1 in the medulla
            if y < -.45: med = max(med, st(-.45, -.62, y + .06 * fbm(x * 5, y * 5, sd + 12, 2)))
            big = fbm(x * 2.2, y * 2.2, sd + 13, 3)
            # stroma: pale cytoplasm and collagen between the nuclei, in strands
            e = .56 + .10 * med + .13 * f + .12 * tn + .08 * bd + .14 * big; h = .20 * (1 - .55 * med) + .04 * bd + .045 * f
            if OLD: e += .08; h *= .75
            col = st(.7, 1.9, bd * .7 + tn * .75 + .5 * med); e += col * .20; h *= 1 - .6 * col              # thicker, pinker strands
            tun = st(.075, .022, r + .012 * fbm(x * 9, y * 9, sd + 14, 2)) * (1 - low); e = e * (1 - tun) + tun * (.80 + .16 * f + .08 * tn); h = h * (1 - tun) + tun * .07   # the firm white coat under the skin
            # clefts: the tissue drew back a little in the wax; white slits along its run
            cl = fbm(x * 26 + 40, y * 26, sd + 15, 2); lo_ = st(-.05, .55, fbm(x * 2.6 + 4, y * 2.6, sd + 73, 2)); q = -tn * .85 - .55 * f + .8 * cl + .30 * med - .25 * bd - .55 + .75 * lo_
            gap = st(1.95, 2.60, q) * (1 - tun * .8) * (.55 + .45 * lo_)
            d = D[j, i]; k = I[j, i]; b = 0.
            if k >= 0:
                T = TB[k]; kd = int(T[0]); sg = int(T[1]); rn = T[8]
                if d > 0 and d < .05 and kd in (1, 4) and (sg < 2):   # a loose, torn halo round vessels and big follicles
                    if d > .004: gap = max(gap, st(1.30, 1.7, q + .9 * st(.0, .010, d) * st(.036, .014, d) * (1.25 if kd == 4 and rn > .4 else .45)))
                if d < soft:
                    ins = st(soft, -soft, d); ee = 0.; hh = 0.; g2 = 0.
                    if kd == 1:      # a vessel: wall, then the lumen
                        rr = max(S[j, i], .006); wt = T[9] * rr * (1 + .22 * waves0(x / rr * 1.4 + 9 * rn, y / rr * 1.4)); lum = -d - wt
                        if T[10] > 0:   # artery: rings of muscle, a wavy inner line, a small round lumen
                            wv = .10 * np.sin(-d / rr * 34 + 1.2 * f); ee = .90 + .12 * f + wv + .10 * tn; hh = .11; out = st(.16, .0, -d / rr); ee = ee * (1 - out) + out * (.62 + .16 * f); lin = np.exp(-(lum + .035 * rr) ** 2 / (2 * (.022 * rr + .0006) ** 2)); ee += .30 * lin
                            if OLD: ee += .1
                        else: ee = .74 + .16 * f; hh = .10
                        lm = st(-soft, soft, lum); pl = .22 + .06 * fbm(x * 70, y * 70, sd + 16, 2); pl *= st(-.4, .3, fbm(x / rr * .8, y / rr * .8, sd + 17 + k, 2) + (rn - .3)); ee = ee * (1 - lm) + lm * pl; hh *= 1 - lm; 
                    elif kd == 2:    # a few big pale cells, full of small bubbles
                        wx, wy = x + .0022 * fbm(x * 120, y * 120, sd + 23, 1), y + .0022 * fbm(x * 120 + 9, y * 120, sd + 23, 1); a1, b1 = cells2(wx * 46 + 7 * k, wy * 46, sd + 20); a2, b2 = cells2(wx * 235, wy * 235, sd + 21); fo = st(.62, .12, a2) * (.55 + .45 * fbm(x * 90, y * 90, sd + 27, 1)); ed = st(.02, .12, b1)
                        ee = .34 - .20 * fo + .16 * (1 - ed) + .05 * rn; hh = .075 - .04 * fo + .05 * (1 - ed); b = (.16 + .22 * rn) * (1 - .4 * fo); g3 = fbm(x * 260, y * 260, sd + 22, 1); b += (.3 + .5 * rn) * st(.45, .8, g3) * ed
                        ins *= st(.0, .0040, -d + .009 * (min(b1, .4) - .22) + .003 * fbm(x * 80, y * 80, sd + 23, 1))
                    elif kd == 3:    # a scar: glassy, nearly empty, in lobes with thin pink partitions
                        # glass-like, folded: each lobe with faint sheets along its edge, thin cellular seams between the lobes, a looser middle
                        md = min(T[5], T[6]); ed = -d; ca_ = np.cos(T[21]); sa_ = np.sin(T[21]); u_ = (ca_ * (x - T[2]) + sa_ * (y - T[3])) / T[5]; v_ = (ca_ * (y - T[3]) - sa_ * (x - T[2])) / T[6]; el = np.sqrt(u_ * u_ + v_ * v_) + .16 * fbm(x * .9 / md, y * .9 / md, sd + 46 + k, 3)      # 1 at its rim, 0 in its middle
                        wx = x + .010 * fbm(x * 16, y * 16, sd + 41 + k, 3); wy = y + .010 * fbm(x * 16 + 5, y * 16, sd + 42 + k, 3); mid_ = st(.50, .16, el)
                        i2 = min(max(int(i + .055 * md / PX * fbm(x * 1.6 / md, y * 1.6 / md, sd + 48 + k, 3) * 2), 0), S.shape[1] - 1); j2 = min(max(int(j + .055 * md / PX * fbm(x * 1.6 / md + 7, y * 1.6 / md, sd + 49 + k, 3) * 2), 0), S.shape[0] - 1); sm_ = S[j2, i2]
                        iw = st(.46, .98, el); se = np.exp(-(sm_ / (.0010 + .030 * md * iw * iw)) ** 2) * st(.0, .010, ed) * st(.02, .30, iw)      # folds: wide at the rim, they come in and die away
                        wa = fbm(x * 8, y * 8, sd + 47 + k, 3); la = md * (1 - el) + .10 * min(sm_, .3 * md) + .03 * wa; sh_ = np.sin(la * 480 + 6 * wa + 3 * fbm(x * 30, y * 30, sd + 43, 2)) * (.4 + .6 * iw); fi = fbm(wx * 60, wy * 60, sd + 45, 3); cl_ = fbm(x * 7, y * 7, sd + 24 + k, 2)
                        ee = .46 + .15 * cl_ + .060 * sh_ + .12 * fi + .10 * st(.022, .0, ed) + .30 * se + .06 * (rn - .5) - .10 * mid_ * (1 - 1.6 * fi); hh = .015 + .11 * se + .03 * mid_
                        ck = fbm(wx * 48 + 3, wy * 48, sd + 26, 3)
                        if ck > .40: g2 = st(.40, .56, ck) * (.25 + .6 * mid_)
                    elif kd == 5:    # a small sac: a thin lining, pale fluid
                        fl = fbm(x * 9, y * 9, sd + 28, 3); ee = .20 + .06 * fl; hh = .01; li = st(.0125, .0095, -d); ee = ee * (1 - li) + li * .5; hh += li * .22; g2 = st(.0135, .0165, -d) * st(.027, .020, -d + .012 * fl) * .9 * (1 if rn > .3 else 0)
                    elif kd == 4:
                        if sg == 1:
                            wall = -d; w0 = wall - T[14]; ho = hollow(d, x, y, T); thc = st(.0, .4 * T[14], wall)
                            ee = .60 + .13 * f + .12 * (1 - thc); hh = .12 + .08 * thc                              # theca: outside pink strands, inside plump pale cells
                            gr = st(-soft, soft, w0); ee = ee * (1 - gr) + gr * .40; hh = hh * (1 - gr) + gr * .34       # the wall of small cells
                            bm = np.exp(-(w0 / .0016) ** 2); ee += .42 * bm
                            hl = st(soft, -soft, ho + .0025 * fbm(x * 90, y * 90, sd + 30, 2))
                            # the fluid: a fine pale curd, drawn back from the wall on one side
                            lace = 1 - abs(fbm(x * 21, y * 21, sd + 31, 3)) * 2.6; lace = max(lace, 0.); cu = fbm(x * 4.2, y * 4.2, sd + 32 + k, 3); sh = st(.004, .020, -ho - .016 + .045 * cu); gr_ = fbm(x * 130, y * 130, sd + 74, 2); fl = (.30 + .07 * lace * lace + .07 * cu + .05 * gr_) * (.10 + .90 * sh)
                            ee = ee * (1 - hl) + hl * fl; hh = hh * (1 - hl)
                        elif sg == 5:
                            w0 = -d; ee = .40 + .10 * f; hh = .10; gm = st(.012, .016, w0 + .006 * np.sin(f)) * st(.034, .028, w0); ee += gm * .50; hh *= 1 - gm; inn = st(.034, .040, w0); lo = fbm(x * 40, y * 40, sd + 34, 3); ee = ee * (1 - inn) + inn * (.17 + .12 * lo); hh = hh * (1 - inn) + inn * .05; g2 = inn * st(.25, .5, fbm(x * 18, y * 18, sd + 35, 2))
                        else:
                            ee = .42; hh = .30 if sg < 4 else .16
                            if sg == 2: tw = st(.020, .015, -d); ee = ee * (1 - tw) + tw * (.46 + .12 * f); hh = hh * (1 - tw) + tw * .12
                            if sg == 2: la = fbm(x * 24, y * 24, sd + 36 + k, 2); g2 = st(.42, .52, la) * st(.030, .036, -d) * .9
                        if sg != 5:   # the egg
                            ex, ey = x - T[11], y - T[12]; re = T[13] * (1 + .035 * waves0(ex / T[13] * 2.2 + 5 * rn, ey / T[13] * 2.2)); q2 = np.sqrt(ex * ex + ey * ey); zo = .0068 if sg == 1 else .0062 if sg == 2 else .0032 if sg == 3 else .0012
                            ring = st(-soft, soft, re + zo - q2); ee = ee * (1 - ring) + ring * (.62 if sg < 4 else .42); hh *= 1 - ring; g2 *= 1 - ring
                            sp = st(-soft, soft, re - q2 + .0004); pv = st(.0022, .0012, abs(q2 - re + .0004)) if sg <= 2 else 0.; gn = fbm(x * 210, y * 210, sd + 38, 2); ooz = .54 + .07 * gn + .06 * fbm(x * 40, y * 40, sd + 39, 2) + (.0 if sg < 4 else -.03); ee = ee * (1 - sp) + sp * ooz; hh = hh * (1 - sp) + sp * (.10 + .03 * gn); ee *= 1 - .75 * pv
                            if T[18] > 0:
                                nx_, ny_ = ex - T[16], ey - T[17]; rn2 = (.36 if sg < 3 else .43) * T[13]; qn = np.sqrt(nx_ * nx_ + ny_ * ny_); nu = st(-soft, soft, rn2 - qn); ee = ee * (1 - nu) + nu * .16; hh = hh * (1 - nu) + nu * (.13 + .09 * st(.1, .6, fbm(x * 300, y * 300, sd + 40, 2))); hh += .38 * np.exp(-((qn - rn2) / (.0011 + .3 * PX)) ** 2)
                                no = st(-soft, soft, .24 * rn2 + .0010 - np.sqrt((nx_ - .3 * rn2) ** 2 + (ny_ + .25 * rn2) ** 2)); hh += .95 * no; ee += .3 * no
                    e = e * (1 - ins) + ins * ee; h = h * (1 - ins) + ins * hh; gap = gap * (1 - ins) + ins * g2; b *= ins
            kn = x * .29 + y * .957; un = 1 + .20 * fbm(x * 1.3, y * 1.3, sd + 50, 2) + .09 * fbm(x * 5, y * 5, sd + 51, 2) + .035 * np.sin(kn * 95 + 2 * fbm(x * 2, y * 2, sd + 75, 1)) * st(-.2, .5, fbm(x * 1.1 + 3, y * 1.1, sd + 76, 2))       # the stain is never quite even; the knife left its beat
            EE[j, i] = max(e, 0.) * (1 - gap) * m * un; HH[j, i] = max(h, 0.) * (1 - gap) * m * un; BB[j, i] = b * (1 - gap) * m
HH = np.zeros((NY, NX), np.float32); EE = np.zeros((NY, NX), np.float32); BB = np.zeros((NY, NX), np.float32)
ground(HH, EE, BB, D, I, S, RM, fib, bands, thin, TB, W, H, PX, pq, sd, OLD); say('the ground')

# ---------------------------------------------------------------- nuclei: where
# sorts: 0 stroma, 1 theca, 2 granulosa, 3 muscle, 4 lining, 5 scar, 6 skin, 7 macrophage, 8 stray dark ones
# a nucleus: x, y, angle, half length, half width, bend, dark, chance, sort, crisp
@njit(cache=True, fastmath=True)
def scatter(seed, tries, per, HHg, EEg, D, I, S, RM, bands, thin, C2, S2, TB, W, H, PX, pq, sd, OLD, cap):
    np.random.seed(seed); N = np.empty((cap, 10), np.float32); n = 0; cs = .0095; gx, gy = int(W / cs) + 2, int(H / cs) + 2; G = np.full((gy, gx, 16), -1, np.int32); C = np.zeros((gy, gx), np.int32)
    ny, nx = D.shape
    for t in range(tries):
        x = (np.random.random() - .5) * W; y = (np.random.random() - .5) * H; j = min(ny - 1, max(0, int((H / 2 - y) / PX))); i = min(nx - 1, max(0, int((x + W / 2) / PX))); r = RM[j, i]
        if r < .0035: continue
        k = I[j, i]; d = D[j, i]; so = 0; u = (x + W / 2) / pq - .5; v = (H / 2 - y) / pq - .5; bd = bil(bands, u, v); tn = bil(thin, u, v); med = st(.20, .52, r + .10 * fbm(x * 3, y * 3, sd + 11, 3))
        if y < -.45: med = max(med, st(-.45, -.62, y + .06 * fbm(x * 5, y * 5, sd + 12, 2)))
        a = way(C2, S2, x, y, W, H, pq); z1 = np.random.standard_normal(); z2 = np.random.standard_normal(); z3 = np.random.standard_normal(); hard = .80
        L = .0068 * CZ * np.exp(.24 * z1); w = .00245 * CZ * np.exp(.17 * z2); p = 1.; dk = .86 + .22 * z3; bend = .16 * np.random.standard_normal(); cr = .5
        if EEg[j, i] + HHg[j, i] < .14 : continue
        if k >= 0 and d < 0:
            T = TB[k]; kd = int(T[0]); sg = int(T[1])
            if kd == 1:
                rr = max(S[j, i], .006); wt = T[9] * rr * (1 + .22 * waves0(x / rr * 1.4 + 9 * T[8], y / rr * 1.4)); lum = -d - wt
                if lum > -.0012: continue
                if lum > -.0042: so = 4; L *= .72; w *= .72; dk = 1.25 + .15 * z3; p = .8; hard = 1.35
                elif T[10] > 0: so = 3; p = .42; L *= 1.05; w *= .72; dk = .95; bend *= 1.8
                else: p = .55; w *= .8
                a += .12 * z3
            elif kd == 2: continue
            elif kd == 3:
                sm = S[j, i]; so = 5; ca_ = np.cos(T[21]); sa_ = np.sin(T[21]); el = np.sqrt(((ca_ * (x - T[2]) + sa_ * (y - T[3])) / T[5]) ** 2 + ((ca_ * (y - T[3]) - sa_ * (x - T[2])) / T[6]) ** 2); p = .018 + .10 * st(.42, .12, el) + .50 * np.exp(-(sm / .007) ** 2) * st(.004, .012, -d) * st(.55, .95, el) + .20 * st(.012, .003, -d); w *= .66; L *= .92; dk = 1.0; a += .5 * z3
            elif kd == 5:
                if -d > .0095 or -d < .0025: continue
                so = 4; L = .0046 * CZ; w = .0034 * CZ; dk = 1.15; p = 1.; hard = .95
            else:
                re = np.sqrt((x - T[11]) ** 2 + (y - T[12]) ** 2)
                if sg == 1:
                    if re < T[13] + .0110: continue
                    w0 = -d - T[14]
                    if w0 > .0036:
                        ho = hollow(d, x, y, T)
                        if ho < .0028 and np.random.random() > .20 * st(-.03, .0, ho): continue
                        so = 2
                    elif w0 > -.0036: continue
                    elif -d > .42 * T[14]: so = 1; L = .0050 * CZ * np.exp(.15 * z1); w = .0036 * CZ * np.exp(.12 * z2); dk = .74 + .14 * z3; a += .35 * z3; p = .8; hard = .92
                    else: p = .85; w *= .85; L *= 1.1
                elif sg == 5:
                    if -d > .012 and -d < .034: continue
                    p = .8 if -d < .012 else .10; so = 0 if -d < .012 else 1
                else:
                    ed = .0125 if sg == 2 else .0072 if sg == 3 else .0024
                    if re < T[13] + ed: continue
                    if sg == 2 and -d < .017: p = .85; L *= .9; w *= .95
                    elif sg < 4: so = 2; p = 1.
                    else: so = 2; L = .0058 * CZ * np.exp(.12 * z1); w = .0021 * CZ; dk = 1.15; hard = 1.05; a = np.arctan2(y - T[12], x - T[11]) + 1.5708
                if so == 2 and sg < 4: L = .0047 * CZ * np.exp(.09 * z1); w = L * (.80 + .07 * z2); dk = 1.16 + .16 * z3; a = np.random.random() * 6.28; bend = 0.; hard = 1.03; cr = 1.
        else:
            tun = st(.075, .022, r + .012 * fbm(x * 9, y * 9, sd + 14, 2))
            low = st(-.42, -.66, y); tun *= 1 - low
            if r < .0085 and low < .3: so = 6; L = .0046 * CZ; w = .0037 * CZ; dk = 1.12 + .15 * z3; p = 1. if fbm(x * 6, y * 6, sd + 60, 1) > -.35 else .0; a += 1.57; hard = 1.02
            elif r < .013 and low < .3: continue
            else:
                p = (1.05 - .26 * med) * (.46 + .54 * st(-1.7, .3, bd * .75 + .55 * tn + .9 * (1 - med))); p = min(p, 1.); p *= 1 - .80 * tun
                if OLD: p *= .62
                # where the bundles run through the page the nuclei are cut across: short and round
                o = st(.12, .62, fbm(x * 4.5 + 70, y * 4.5, sd + 61, 2)); L *= 1 - .52 * o; w *= 1 + .22 * o; dk += .10 * o; a += (.16 + .5 * o) * z3 * .8
                if med > .5: L *= .95
                if np.random.random() < .012: L = w = .0030 * CZ; dk = 1.45; so = 8; bend = 0.
                hard = .74 + .20 * med
        if p < .9995 and np.random.random() > 1 - (1 - p) ** per: continue
        if so in (0, 1, 3) and np.random.random() < .30: cr = -1.2 - 1.6 * np.random.random(); dk *= .72
        L = min(max(L, .0020 * CZ), .0125 * CZ); w = min(max(w, .0013 * CZ), .0060 * CZ); ci = int((x + W / 2) / cs); cj = int((H / 2 - y) / cs); ca, sa = np.cos(a), np.sin(a); ok = True
        for dj in range(-1, 2):
            for di in range(-1, 2):
                a_, b_ = cj + dj, ci + di
                if a_ < 0 or b_ < 0 or a_ >= gy or b_ >= gx: continue
                for q in range(C[a_, b_]):
                    M = N[G[a_, b_, q]]; ex, ey = x - M[0], y - M[1]; l2 = (L + M[3]) * hard; w2 = (w + M[4]) * hard; uu = (ex * ca + ey * sa) / l2; vv = (-ex * sa + ey * ca) / w2
                    if uu * uu + vv * vv < 1: ok = False; break
                    c_, s_ = np.cos(M[2]), np.sin(M[2]); uu = (ex * c_ + ey * s_) / l2; vv = (-ex * s_ + ey * c_) / w2
                    if uu * uu + vv * vv < 1: ok = False; break
                if not ok: break
            if not ok: break
        if not ok or C[cj, ci] >= 16 or n >= cap: continue
        N[n, 0] = x; N[n, 1] = y; N[n, 2] = a; N[n, 3] = L; N[n, 4] = w; N[n, 5] = bend; N[n, 6] = max(.35, dk); N[n, 7] = np.random.random(); N[n, 8] = so; N[n, 9] = cr; G[cj, ci, C[cj, ci]] = n; C[cj, ci] += 1; n += 1
    return N[:n]
TRY = 15000000; NU = scatter(LAY['seed'], TRY, 1 / (TRY / (W * H) * .0150 * .0052 * CZ * CZ), HH, EE, D, I, S, RM, bands, thin, C2, S2, TB, W, H, PX, pq, sd, OLD, 300000)
say(len(NU), 'nuclei', np.bincount(NU[:, 8].astype(int)))
# macrophages: one or two small round nuclei a cell, off its middle
ex = []
for t in LAY['things']:
    if t['kind'] != 'macrophage': continue
    pts = []
    for q in range(60):
        x, y = t['c'][0] + R.normal() * .5 * t['r'][0], t['c'][1] + R.normal() * .5 * t['r'][1]
        if all(np.hypot(x - a, y - b) > .0125 for a, b in pts): pts.append((x, y))
        if len(pts) >= 4: break
    for x, y in pts: ex.append([x, y, R.uniform(0, 6.28), .0040 * CZ * np.exp(.1 * R.normal()), .0033 * CZ, 0, .95 + .1 * R.normal(), R.uniform(), 7, .8])
# capillaries: a ring of two to four flat nuclei round a few red cells
CAP = []; tries = 0; wantc = 460 if not OLD else 210
while len(CAP) < wantc and tries < 60000:
    tries += 1; x, y = R.uniform(-W / 2, W / 2), R.uniform(-H / 2, H / 2); i, j = int((x + W / 2) / PX), int((H / 2 - y) / PX)
    if RM[j, i] < .03 or (I[j, i] >= 0 and D[j, i] < .018 and not (LAY['things'][I[j, i]]['kind'] == 'follicle' and LAY['things'][I[j, i]].get('stage') == 'antral' and -.045 < D[j, i] < -.030 and R.uniform() < .5)): continue
    r = R.uniform(.0045, .0092) * (1 if RM[j, i] < .3 else 1.25)
    if any(np.hypot(x - c[0], y - c[1]) < r + c[2] + .02 for c in CAP): continue
    CAP.append([x, y, r, R.uniform(.55, 1), float(waves(0, 0, 0, K, np.zeros(6), 1.)) + R.uniform(0, 3.14), R.uniform()])
CAP = np.array(CAP)
keep = np.ones(len(NU), bool)
for c in CAP: keep &= np.hypot(NU[:, 0] - c[0], NU[:, 1] - c[1]) > c[2] * 1.05 + .002
NU = NU[keep]
for c in CAP:
    for q in range(int(R.integers(2, 5))):
        a = R.uniform(0, 6.28); ca, sa = np.cos(c[4]), np.sin(c[4]); u, v = c[2] * np.cos(a), c[2] * c[3] * np.sin(a); tx, ty = -c[2] * np.sin(a), c[2] * c[3] * np.cos(a); an = np.arctan2(sa * tx + ca * ty, ca * tx - sa * ty); ex.append([c[0] + ca * u - sa * v, c[1] + sa * u + ca * v, an, .0052 * CZ, .0019 * CZ, -.5 * np.sign(1), 1.25, R.uniform(), 4, .8])
NU = np.concatenate([NU, np.array(ex, np.float32)]); NU = NU[R.permutation(len(NU))]; NU = NU[np.argsort(NU[:, 9] > 0, kind='stable')]
@njit(cache=True, parallel=True, fastmath=True)
def caps(HH, EE, CAP, W, H, PX, sd):
    for n in prange(len(CAP)):
        x0, y0, r, sq, a, rn = CAP[n]; ca, sa = np.cos(a), np.sin(a); e = int(1.5 * r / PX) + 2; ic, jc = int((x0 + W / 2) / PX), int((H / 2 - y0) / PX)
        for j in range(max(0, jc - e), min(HH.shape[0], jc + e)):
            for i in range(max(0, ic - e), min(HH.shape[1], ic + e)):
                x, y = (i + .5) * PX - W / 2 - x0, H / 2 - (j + .5) * PX - y0; u, v = ca * x + sa * y, (-sa * x + ca * y) / sq; q = np.sqrt(u * u + v * v) * (1 + .10 * np.sin(3 * np.arctan2(v, u) + 6 * rn)) - r; s = PX * .9
                wl = st(.0017 + s, .0017 - s, q); lu = st(s, -s, q + .0004); EE[j, i] = EE[j, i] * (1 - wl) + wl * .55; HH[j, i] = HH[j, i] * (1 - wl) + wl * .08; EE[j, i] = EE[j, i] * (1 - lu) + lu * .05; HH[j, i] *= 1 - lu
caps(HH, EE, CAP, W, H, PX, sd)
# ---------------------------------------------------------------- red cells, in the lumens
rb = []
for t in LAY['things']:
    if t['kind'] != 'vessel': continue
    x, y, r = t['sec']; full = .85 if t['sort'] == 'vein' else .5; full *= R.uniform(.35, 1.25); lean = R.uniform(0, 6.28); r2 = r * 1.4
    for q in range(int(8600 * (r2 / .1) ** 2)):
        u, v = R.uniform(-r2, r2), R.uniform(-r2, r2); i, j = int((x + u + W / 2) / PX), int((H / 2 - y - v) / PX)
        if not (0 <= i < NX and 0 <= j < NY) or I[j, i] != t['id']: continue
        rr = max(S[j, i], .006); lum = -D[j, i] - t['wall'] * rr * 1.10
        if lum < .0036 or R.uniform() > full * (.25 + .75 / (1 + np.exp(-9 * (u * np.cos(lean) + v * np.sin(lean)) / r2 - 2))): continue
        rb.append([x + u, y + v, .0034 * np.exp(.08 * R.normal()), R.uniform(.55, 1), R.uniform(0, 3.14), R.uniform(1.25, 1.75)])
for c in CAP:
    for q in range(int(c[5] * 6 * (c[2] / .0068) ** 2)):
        a, e = R.uniform(0, 6.28), np.sqrt(R.uniform()) * max(0, c[2] * .62 - .001); rb.append([c[0] + e * np.cos(a), c[1] + e * np.sin(a) * c[3], .0031, R.uniform(.6, 1), R.uniform(0, 3.14), R.uniform(1.2, 1.7)])
rb = np.array(rb); say(len(rb), 'red cells')
@njit(cache=True, fastmath=True)
def reds(EE, HH, rb, W, H, PX):
    for n in range(len(rb)):
        x0, y0, r, sq, a, dk = rb[n]; ca, sa = np.cos(a), np.sin(a); e = int(1.3 * r / PX) + 2; ic, jc = int((x0 + W / 2) / PX), int((H / 2 - y0) / PX)
        for j in range(max(0, jc - e), min(HH.shape[0], jc + e)):
            for i in range(max(0, ic - e), min(HH.shape[1], ic + e)):
                x, y = (i + .5) * PX - W / 2 - x0, H / 2 - (j + .5) * PX - y0; u, v = ca * x + sa * y, (-sa * x + ca * y) / sq; q = np.sqrt(u * u + v * v) / r; k = st(1 + PX / r, 1 - PX / r, q)
                if k > 0: v_ = dk * (.80 + .20 * q * q); EE[j, i] = EE[j, i] * (1 - k) + k * v_ - .25 * dk * k * st(.72, 1., q); HH[j, i] *= 1 - k
reds(EE, HH, rb, W, H, PX)
# ---------------------------------------------------------------- nuclei: painted
@njit(cache=True, fastmath=True)
def nuclei(HH, EE, NU, W, H, PX, sd):
    for n in range(len(NU)):
        x0, y0, a, L, w, bend, dk, ch, so, cr = NU[n]; ca, sa = np.cos(a), np.sin(a); e = int(1.25 * L / PX) + 3; ic, jc = int((x0 + W / 2) / PX), int((H / 2 - y0) / PX); s = max(.55 * PX, .00045 * (1 - .4 * cr) if cr > 0 else .0005 * (1 - cr)); pw = 2.0 + 1.0 * ch; k0 = int(ch * 9999)
        for j in range(max(0, jc - e), min(HH.shape[0], jc + e + 1)):
            for i in range(max(0, ic - e), min(HH.shape[1], ic + e + 1)):
                x, y = (i + .5) * PX - W / 2 - x0, H / 2 - (j + .5) * PX - y0; u, v = ca * x + sa * y, -sa * x + ca * y; t = u / L
                if abs(t) > 1.12: continue
                v -= bend * w * (t * t * 2 - .7) * 1.6; v += .12 * w * np.sin(3 * t + 9 * ch); hw = w * max(0., 1 - abs(t) ** pw) ** .72; hw *= 1 + .14 * np.sin(4.1 * t + 21 * ch)
                de = hw - abs(v); en = (1 - abs(t)) * L * .55; de = min(de, en) if so != 2 else w * (1 - np.sqrt(t * t + (v / w) ** 2)); k = st(-s, s, de)
                if k <= 0: continue
                gr = vn(u * 420 + k0, v * 760, sd + 70); g2 = vn(x * 260 + k0, y * 260, sd + 71); me = st(.0014, .0003, de) * (.5 + .9 * hsh(k0, 3, 5)); sh2 = 1. if cr > 0 else .3; gr *= sh2; me *= sh2     # chromatin in grains, a darker skin
                h = dk * (.80 + .27 * gr + .22 * g2 + .30 * me); HH[j, i] = HH[j, i] * (1 - .55 * k) + k * h * .92; EE[j, i] = EE[j, i] * (1 - .45 * k)
nuclei(HH, EE, NU, W, H, PX, sd); say('nuclei painted')

# ---------------------------------------------------------------- what handling did: a fold, specks beside the tissue
def fold(p0, p1, w, bow):
    global HH, EE, BB
    p0, p1 = np.array(p0), np.array(p1); d = p1 - p0; ln = np.hypot(*d); d /= ln; n = np.array([-d[1], d[0]]); y, x = np.mgrid[0:NY, 0:NX].astype(np.float32); x = (x + .5) * PX - W / 2 - p0[0]; y = H / 2 - (y + .5) * PX - p0[1]
    u = x * d[0] + y * d[1]; v = x * n[0] + y * n[1] - bow * np.sin(np.pi * np.clip(u / ln, 0, 1)) - .004 * np.sin(u * 47 + 1) - .002 * np.sin(u * 131); t = np.clip(u / ln, 0, 1); wd = w * np.sin(np.pi * t) ** .6 + 1e-6; k = np.clip((wd - np.abs(v)) / (2 * PX) + .5, 0, 1) * ((u > 0) & (u < ln))
    sh_ = int(.021 / PX); H2, E2 = np.roll(HH, (sh_, sh_ // 2), (0, 1)), np.roll(EE, (sh_, sh_ // 2), (0, 1)); HH = HH + k * H2 * .9; EE = EE + k * E2 * .9
    ln2 = np.exp(-((np.abs(v) - wd * 1.35) / .0022) ** 2) * ((u > .1 * ln) & (u < .9 * ln)) * .35; HH = HH * (1 - ln2); EE = EE * (1 - ln2)
if not OLD: fold([-.30, .00], [-.16, .16], .0075, .016); fold([.86, -.62], [1.02, -.36], .0065, -.014)
else: fold([.05, .02], [.33, .14], .010, -.02)
HH = np.clip(HH, 0, 3).astype(np.float32); EE = np.clip(EE, 0, 3).astype(np.float32)
th, te = np.exp(-HH), np.exp(-EE)
if SS > 1: f = lambda A: A.reshape(NY // SS, SS, NX // SS, SS).mean((1, 3)); th, te, BB = f(th), f(te), f(BB)
bl = .38; th, te = ndi.gaussian_filter(th, bl), ndi.gaussian_filter(te, bl)
@njit(cache=True, parallel=True, fastmath=True)
def holes(D, I, TB, W, H, px):   # the hollows alone: under 0 inside
    o = np.full(D.shape, 9., np.float32)
    for j in prange(D.shape[0]):
        for i in range(D.shape[1]):
            k = I[j, i]
            if k < 0: continue
            if TB[k, 1] == 1: o[j, i] = hollow(D[j, i], (i + .5) * px - W / 2, H / 2 - (j + .5) * px, TB[k])
            elif TB[k, 0] == 5: o[j, i] = D[j, i] + .0110
    return o
Dc, Ic, Sc = where(1536, .06); np.savez_compressed(os.path.join(outdir, f'{which}-where.npz'), D=Dc, I=Ic, HO=holes(Dc, Ic, TB, W, H, W / 1536), R=rim(1536))
np.savez_compressed(os.path.join(outdir, f'{which}.npz'), th=np.round(th * 255).astype(np.uint8), te=np.round(te * 255).astype(np.uint8), b=np.clip(np.round(BB * 255), 0, 255).astype(np.uint8))
Image.fromarray(np.round(th * 255).astype(np.uint8)).save(os.path.join(outdir, f'{which}-h.png')); Image.fromarray(np.round(te * 255).astype(np.uint8)).save(os.path.join(outdir, f'{which}-e.png'))
def show(th, te, b):   # as sets/page.js shows it
    h, e = -np.log(np.clip(th, 1 / 255, 1)), -np.log(np.clip(te, 1 / 255, 1)); x = np.clip(e - 1.1, 0, 1) * 1.6
    od = np.stack([1.02 * h + .15 * e + .16 * x + .22 * b, 1.20 * h + 1.02 * e + .55 * x + .50 * b, .36 * h + .42 * e + 1.10 * x + .95 * b], -1); L_ = np.array([.965, .955, .945]) * np.exp(-od); return np.clip(np.where(L_ < .0031308, 12.92 * L_, 1.055 * np.power(np.maximum(L_, 1e-6), 1 / 2.4) - .055), 0, 1)
Image.fromarray((show(th, te, BB) * 255 + .5).astype(np.uint8)).save(os.path.join(outdir, f'{which}.png')); say('done')
