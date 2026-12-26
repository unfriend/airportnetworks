"""The net of the heart's muscle cells, from a square millimetre and a half down to one cell: data/ht_net.bin.
    node tools/forms/python.mjs packages/inside/src/models/ht_net.py [--quick]        about 5 minutes on four processors
Grown from numbers, no scan and nobody's picture is in it. The frame is packages/muscle's net of cells (its models/heart.py, stages net, s18, s20: read there; the way we store a cell's places in a corner's numbers is its,
so that its shader draws this one): thousandths of a millimetre, x along the cells, z out of the wall, our own cell (tone 66) at the middle, its nucleus at x = 2, its disc at x = -40.
What is ours: working muscle of the heart as a scanning microscope shows it (notes/ht_net.md, with the sources of the numbers): cells 13 to 29 um wide and 66 to 128 long, of very different widths side by side, nearly
straight, each joined to a neighbour here and there (the two run into one trunk that ends at one disc); narrow gaps; clefts between bundles, where one sees the next layer, which runs at a small angle; a fine vessel
in most grooves; the strands of collagen that tie the cells.
Two stages of packages/muscle's program are run as they are: its noise and its light (for the picture that is lit beforehand); ties.json."""
import os, re, sys, tempfile; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../tools/forms'))
from kit import *
import numba as nb
from scipy import ndimage as nd
from scipy.linalg import solveh_banded
from skimage import measure
from PIL import Image
import io
QUICK = '--quick' in sys.argv; WORK = os.environ.get('WORK') or tempfile.mkdtemp(); os.makedirs(WORK + '/ht_net', exist_ok=True); sys.path.append(WORK + '/ht_net')
P9 = re.split(r'^#={8} (\w+): (.*)$', open(os.path.join(HERE, '../../../muscle/src/models/heart.py'), encoding='utf8').read(), flags=re.M)[1:]
for i in range(0, len(P9), 3):
    if P9[i] in ('noise', 'light'): open(f'{WORK}/ht_net/giver_{P9[i]}.py', 'w', encoding='utf8').write(P9[i + 2])
# (the two stages just written into WORK, named as tools/forms/test-models.mjs reads them)
#@ giver_noise
from giver_noise import fbm
#@ giver_light
from giver_light import lit
D8 = np.float64; rg = np.random.default_rng(37)
def ss(x, a, b): t = np.clip((np.asarray(x, D8) - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def fb(q, s): return fbm(np.asarray(q, D8), int(s), 2)
# ------------------------------------------------------ the net as numbers --
RX, RY, ST = 2100., 1500., 4.; xs = np.arange(-RX, RX + 1, ST); M = len(xs); NC = 96; DROP = 18.5; TILT = (0., -4., 9.); PITCH = 21.6
WIN = (-20.5, -2.25, 27., 7.9, .11); own_y = lambda x: 19.4 * np.sin(np.asarray(x) / 176.) - .6     # (our own cell lies as sets/ht_cell.js has it: its slope .11, its half breadth 10.9, its half height 10)
def wave(x, y): a = 19.4 + 10 * np.sin(y / 610.); return a * np.sin(x / 176. * (1 - .22 * np.sin(y / 830.) ** 2) + 1.5 * np.sin(y / 540.)) - 1.5 * np.sin(y / 540.) * 6
def bulk(x, y):     # how high a bundle's back stands
    x, y = np.broadcast_arrays(np.asarray(x, D8), np.asarray(y, D8)); far = ss(np.hypot(x / 1.6, y), 80, 260); return far * 16. * fb(np.stack([x / 760. + 3.1, y / 150. + 7.7, 0. * x], -1).reshape(-1, 3), 91).reshape(x.shape)
class Row: pass
def row(r):
    R = Row(); R.r = r; tilt = np.tan(TILT[r] * np.pi / 180); J = int((RY + abs(tilt) * RX + 60) / PITCH) + 2; R.J = J; N = R.N = 2 * J + 1; js = np.arange(-J, J + 1)
    # where two neighbours run together: (j: with j + 1, x, half as long to the left and to the right, how soon they part); and the clefts between bundles
    EV = [(J, 84., 20., 30., 42.), (J - 1, -138., 30., 26., 40.)] if r == 0 else []; had = [[e[1] for e in EV if e[0] == j] for j in range(N)]; clefts = []
    for _ in range(9000 if r < 2 else 0):
        j, x, L, W = int(rg.integers(2, N - 3)), rg.uniform(-RX, RX), rg.uniform(170, 380), rg.uniform(8, 25) * (1 if r == 0 else .6)
        if r == 0 and abs(x) < 210 + L * .6 and abs((j + .5 - J) * PITCH) < 78: continue
        if any(abs(j - a) < 6 and abs(x - b) < L + c + 40 for a, b, c, _ in clefts): continue
        clefts.append((j, x, L, W))
    for x in np.arange(-RX + 10, RX - 20, 19.):
        for j in rg.permutation(N - 1):
            if r == 0 and abs(j + .5 - J) < 1 and -190 < x < 160: continue
            if any(abs(x - o) < 230 for o in had[j]) or any(abs(x - o) < 128 for q in (j - 1, j + 1) if 0 <= q < N for o in had[q]) or rg.random() > .16: continue
            if any(a == j and abs(x - b) < L * .85 for a, b, L, _ in clefts): continue
            q = x + rg.uniform(-9, 9); had[j].append(q); EV.append((int(j), q, rg.uniform(14, 40), rg.uniform(14, 40), rg.uniform(34, 58)))
    # the cells of each chain, disc to disc
    R.END = np.full((N, NC), 1e6); LOW = []
    for j in range(N):
        fix = sorted([e[1] for e in EV if e[0] == j] + [e[1] for e in EV if e[0] == j - 1]); e = list(fix) or [-RX + rg.uniform(0, 90)]
        if r == 0 and j == J: e = sorted(e + [-40.])
        while e[0] > -RX - 40: e.insert(0, e[0] - rg.uniform(66, 124))
        while e[-1] < RX + 40: e.append(e[-1] + rg.uniform(66, 124))
        o = []
        for p, q in zip(e[:-1], e[1:]):
            o.append(p); k = max(1, int(round((q - p) / 97.))) if not (r == 0 and j == J and p == -40.) else 1
            if k > 1: w = rg.uniform(.74, 1.26, k); o += [p + (q - p) * t for t in (np.cumsum(w) / w.sum())[:-1]]
        o = (o + [e[-1]])[:NC]; R.END[j, :len(o)] = o; LOW.append(len(o))
    WD = np.clip(np.exp(rg.normal(np.log(19.2), .25, (N, NC))), 12.6, 29.); R.TONE = rg.integers(0, 100, (N, NC)); R.TONE[abs(R.TONE - 66) < 1] = 70
    R.NUC = np.full((N, NC), 1e6); R.TWO = np.zeros((N, NC))
    for j in range(N): n = LOW[j]; R.NUC[j, :n - 1] = .5 * (R.END[j, :n - 1] + R.END[j, 1:n]) + rg.uniform(-9, 9, n - 1); R.TWO[j, :n - 1] = np.where(rg.random(n - 1) < .25, 9.5, 0)
    cell = lambda j, x: int(np.clip(np.searchsorted(R.END[j], x) - 1, 0, NC - 2)); same = {}     # (two that run together are one cell, on either side of the disc where they meet)
    def top(a):
        while same.get(a, a) != a: a = same[a]
        return a
    for j, x, a, b, p in EV:
        for o in (-2., 2.):
            A, B = top((j, cell(j, x + o))), top((j + 1, cell(j + 1, x + o)))
            if A != B: same[B] = A
    for a in list(same): A = top(a); R.TONE[a] = R.TONE[A]; R.NUC[a] = 1e6; WD[a] = .5 * (WD[a] + WD[A])
    KC = np.stack([np.clip(np.searchsorted(R.END[j], xs) - 1, 0, NC - 2) for j in range(N)]); w = np.take_along_axis(WD, KC, 1); e0, e1 = np.take_along_axis(R.END, KC, 1), np.take_along_axis(R.END, KC + 1, 1)
    q = np.clip((xs[None] - e0) / np.maximum(e1 - e0, 1), 0, 1); near_ = np.minimum(abs(xs[None] - e0), abs(e1 - xs[None])); hw = nd.gaussian_filter1d(.5 * w, 1.5, axis=1) * (.95 + .08 * np.sin(np.pi * q) ** .8 - .035 * np.exp(-(near_ / 5.) ** 2)); hz = nd.gaussian_filter1d(np.clip(.30 * w + 4.6, 8.2, 12.4), 1.5, axis=1) * (.97 + .05 * np.sin(np.pi * q) ** .8)
    if r == 0:
        k = cell(J, 0.); A = top((J, k))
        for a in set(list(same) + [(J, k), A]):
            if top(a) == A: R.TONE[a] = 66
        R.NUC[J, k] = 2.; R.TWO[J, k] = 0; g = 1 - ss(abs(xs), 62, 110); hw[J] = hw[J] * (1 - g) + 10.9 * g; hz[J] = hz[J] * (1 - g) + 10. * g
    ONE = np.zeros((N, M))     # how much a chain and its upper neighbour are one
    for j, x, a, b, p in EV: ONE[j] = np.maximum(ONE[j], ss(xs, x - a - p, x - a) * (1 - ss(xs, x + b, x + b + p)))
    slim = np.maximum(ONE, np.r_[np.zeros((1, M)), ONE[:-1]]); hw *= 1 - .10 * slim; hz *= 1 + .06 * slim
    gap = 1.0 + 1.5 * np.clip(.35 + 1.5 * fb(np.stack(np.broadcast_arrays(xs[None] / 105., js[:, None] * 7.31 + 3, 0. * xs[None]), -1).reshape(-1, 3), 40 + r).reshape(N, M), 0, 2); R.cleft = np.zeros((N, M))
    for j, x, L, W in clefts: b = np.clip(1 - ((xs - x) / L) ** 2, 0, 1) ** 2; gap[j] += W * b; R.cleft[j] = np.maximum(R.cleft[j], b * W / 18.)
    want = (hw[:-1] + hw[1:]) * (1 - .24 * ONE[:-1]) + gap[:-1] * (1 - ONE[:-1]); y0 = np.r_[0, np.cumsum(want.mean(1))]; y0 -= y0[J]
    lam = .03; ab = np.zeros((2, N)); ab[1] = lam + 2; ab[1, 0] = ab[1, -1] = lam + 1; ab[0, 1:] = -1; rhs = lam * y0[:, None] + np.zeros((N, M)); rhs[1:] += want; rhs[:-1] -= want; c = solveh_banded(ab, rhs)
    for _ in range(3): c[:, 1:-1] = .25 * c[:, :-2] + .5 * c[:, 1:-1] + .25 * c[:, 2:]
    com = nd.gaussian_filter1d(c - y0[:, None], 3., axis=0); c -= .92 * (com - nd.gaussian_filter1d(com, 55., axis=1))     # (what a whole row of neighbours does together it does slowly: no common zigzag)
    if r == 0: c -= (c[J] * (1 - ss(abs(xs), 90, 420)))[None] * np.exp(-(js / 9.) ** 2)[:, None]; far = ss(abs(c), 0, 260); c = c + own_y(xs)[None] * (1 - far) + wave(xs[None], c) * far
    else: c = c + tilt * xs[None] + .8 * wave(xs[None], c + tilt * xs[None] + 200 * r) + rg.uniform(-9, 9)
    z = np.stack([2.7 * fb(np.c_[xs / 150., np.full(M, j * 5.3 + 31 * r), 0 * xs], 60 + r) for j in range(N)])
    if r == 0: z *= 1 - (np.exp(-(xs / 150.) ** 4)[None] * np.exp(-(js / 1.2) ** 2)[:, None])
    dip = R.cleft + np.r_[np.zeros((1, M)), R.cleft[:-1]]; d2 = np.r_[dip[1:], np.zeros((1, M))] + np.r_[np.zeros((1, M)), dip[:-1]]; z -= 6. * dip + 2.6 * d2
    for j, x, a, b, p in EV: g = ONE[j] * (abs(xs - x) < a + b + 2 * p); m_ = .5 * (z[j] + z[j + 1]); z[j] = z[j] * (1 - g) + m_ * g; z[j + 1] = z[j + 1] * (1 - g) + m_ * g
    R.over = bulk(xs[None], c) * (1, .8, .7)[r]; R.cy, R.cz, R.hw, R.hz, R.ONE, R.K, R.gap, R.js = c, z - DROP * r + R.over, hw, hz, ONE, KC, gap, js; return R
R3 = [row(r) for r in range(3)]; own = R3[0]; J0 = own.J; say('chains', [R.N for R in R3], 'widths', np.percentile(own.hw * 2, [2, 25, 50, 75, 98]).round(1), 'gaps', np.percentile((own.cy[1:] - own.cy[:-1] - own.hw[1:] - own.hw[:-1])[own.ONE[:-1] < .05], [2, 25, 50, 75, 98]).round(1), 'our own from', own.END[J0][(own.END[J0] > -200) & (own.END[J0] < 200)].round(1))
# the fine vessels, each in a groove between two cells of the first row, over the trunk where the two are one
RC = 2.7; CAPS = []
def groove(j):
    y = .5 * (own.cy[j] + own.hw[j] + own.cy[j + 1] - own.hw[j + 1]); z = np.full(M, -99.)
    for q in (j, j + 1): z = np.maximum(z, own.cz[q] + (own.hz[q] + RC) * np.sqrt(np.clip(1 - ((y - own.cy[q]) / (own.hw[q] + RC)) ** 2, 0, 1)))
    y = y + 1.2 * np.sin(xs / 37. + j); z = np.minimum(z, .5 * (own.cz[j] + own.cz[j + 1]) + 10.5) - 1.3; return y, nd.gaussian_filter1d(nd.maximum_filter1d(z, 3), 2.)
def vessel(j, a, b): y, z = groove(j); e = np.minimum(xs - a, b - xs); z = z - 24 * (1 - ss(e, 0, 80)); ok = e > 0; CAPS.append((j, np.stack([xs, y, z], 1)[ok]))
for j in range(own.N - 1):
    if j == J0: vessel(j, -430, 520); continue
    if j == J0 - 2: vessel(j, -350, 640); continue
    if j == J0 - 1: continue
    x = -RX + rg.uniform(-300, 200)
    while x < RX:
        L = rg.uniform(280, 760)
        if rg.random() < .74 and not (j == J0 + 1 and x < 160 and x + L > -160): vessel(j, max(x, -RX), min(x + L, RX))
        x += L + rg.uniform(20, 160)
say('vessels', len(CAPS))
if '--plan' in sys.argv: raise SystemExit
# ----------------------------------------------- the middle piece as a body --
X, Y, Z0, Z1 = (330., 230., -46., 20.) if QUICK else (820., 580., -46., 24.)     # (half its length and breadth, its bottom and its top)
@nb.njit(parallel=True, fastmath=True)
def chains(CY, CZ, RY, RZ, PW, y, z, MATE, ONE):
    n, NX = CY.shape; D = np.empty((NX, len(y), len(z)), np.float32); I = np.empty((NX, len(y), len(z)), np.int16)
    for a in nb.prange(NX):
        L = np.empty(n, np.int64)
        for b in range(len(y)):
            q_ = 0
            for i in range(n):
                if abs(y[b] - CY[i, a]) < 34.: L[q_] = i; q_ += 1
            for c in range(len(z)):
                m = 60.; m2 = 60.; k = 0; k2 = 0
                for u_ in range(q_):
                    i = L[u_]; u = abs(y[b] - CY[i, a]) / RY[i, a]; w = abs(z[c] - CZ[i, a]) / RZ[i, a]; e = PW[i, a]; p = (u ** e + w ** e) ** (1 / e); d = (p - 1) * min(RY[i, a], RZ[i, a])
                    if d < m: m2 = m; k2 = k; m = d; k = i
                    elif d < m2: m2 = d; k2 = i
                g = 0.; q = min(k, k2)
                if MATE[q] == max(k, k2) and k != k2: g = ONE[q, a]
                h = max(8. - abs(m - m2), 0.) / 8.; o = m - h * h * 2. * g * min(1., abs(CY[k, a] - CY[k2, a]) / 9.)
                D[a, b, c] = o; I[a, b, c] = k     # (two that touch meet in a crease: a slit finer than the grid would only shred the skin)
    return D, I
@nb.njit(parallel=True)
def caps(P, A, R):
    n = P.shape[0]; o = np.empty(n, np.float32)
    for q in nb.prange(n):
        m = 1e9
        for i in range(A.shape[0] - 1):
            ax, ay, az = A[i]; bx, by, bz = A[i + 1] - A[i]; px, py, pz = P[q, 0] - ax, P[q, 1] - ay, P[q, 2] - az; l = bx * bx + by * by + bz * bz + 1e-9; t = min(1., max(0., (px * bx + py * by + pz * bz) / l)); d = np.sqrt((px - t * bx) ** 2 + (py - t * by) ** 2 + (pz - t * bz) ** 2) - R
            if d < m: m = d
        o[q] = m
    return o
def right(m): m.idx = m.idx if np.einsum('ij,ij->i', np.cross(m.pos[m.idx[:, 1]] - m.pos[m.idx[:, 0]], m.pos[m.idx[:, 2]] - m.pos[m.idx[:, 0]]), m.nrm[m.idx[:, 0]]).sum() > 0 else m.idx[:, ::-1]; return m
def fewer(m, A, tol, count):     # (fewer triangles the further they lie from our own cell)
    r = np.maximum(np.hypot(m.pos[:, 0] + 20, m.pos[:, 1] * 1.3), 1e-9)[:, None]; k = A * np.log1p(r / A) / r; Q = (m.pos * k).astype(F); e = float(np.ptp(Q, 0).max()); o = np.zeros(m.idx.size, np.uint32)
    q = simplify_attr(o, m.idx.astype(np.uint32).ravel(), Q, m.nrm, [.12 * tol / e * 40] * 3, 3 * count, tol / e); return tidy(Mesh(m.pos, o[:q].reshape(-1, 3).astype(np.int64), m.nrm))
# ---- each triangle's cell; for its corners: how far from the disc at that half's end (dd), from the nucleus (mm), the tone, and the tone of the cell past that disc, with the side of the disc that is its own as the sign
E3 = np.full((3, max(R.N for R in R3), NC), 1e6); NU3, TW3, TO3 = E3.copy(), E3 * 0, E3 * 0
for R in R3: E3[R.r, :R.N], NU3[R.r, :R.N], TW3[R.r, :R.N], TO3[R.r, :R.N] = R.END, R.NUC, R.TWO, R.TONE
def shown(m, sc, rays):     # (what can be seen from outside, in whole patches: single hidden specks would leave ragged edges that never grow coarser)
    k = Mesh(m.pos, m.idx, m.nrm, i=np.arange(len(m.pos))); on = np.zeros(len(m.pos), bool); on[seen(k, sc, rays).at['i'].astype(np.int64)] = True
    for way, times in ((1, 7), (0, 4)):
        for _ in range(times): w = on[m.idx].any(1) if way else ~on[m.idx].all(1); on[m.idx[w].ravel()] = bool(way)
    return pieces(tidy(Mesh(m.pos, m.idx[on[m.idx].all(1)], m.nrm)), 60)
def zone(X, Y, H, inner, count):     # a piece of the net so long and broad, H fine; inner: what another piece holds is left out
    x, y, z = np.arange(-X, X + .1, H), np.arange(-Y, Y + .1, H), np.arange(Z0, Z1 + .1, H); lo = np.array([-X, -Y, Z0]); say('grid', len(x), len(y), len(z))
    sel = [(R, j) for R in R3 for j in range(R.N) if np.abs(R.cy[j][abs(xs) < X + 20]).min() < Y + 30]; n = len(sel); f_ = lambda q: np.stack([np.interp(x, xs, getattr(R, q)[j]) for R, j in sel]); CY, CZ, WY, WZ, ONE = (f_(q) for q in ('cy', 'cz', 'hw', 'hz', 'ONE')); SR = np.array([R.r for R, j in sel]); SJ = np.array([j for R, j in sel])
    MATE = np.array([i + 1 if i + 1 < n and SR[i + 1] == SR[i] and SJ[i + 1] == SJ[i] + 1 else -1 for i in range(n)])
    near0 = 1 - ss(np.abs(x), 58, 100); PW = np.where(((SR == 0) & (SJ == J0))[:, None], 2.6 - .6 * near0[None], 2.6)     # (nearly round, a little squared: they are pressed together; our own as its inside was made)
    D, I = chains(CY, CZ, WY, WZ, PW, y, z, MATE, ONE); say('chains drawn')
    YZ = np.stack(np.meshgrid(y, z, indexing='ij'), -1).reshape(-1, 2)
    for a in range(0, len(x), 48):     # never quite round: long soft furrows
        b = min(a + 48, len(x)); Q = np.empty(((b - a) * len(YZ), 3)); Q[:, 0] = np.repeat(x[a:b], len(YZ)); Q[:, 1:] = np.tile(YZ, (b - a, 1))
        D[a:b] += (.95 * fbm(Q / np.array([46, 9, 9]), 5, 2) + .45 * fbm(Q / np.array([80, 3.4, 3.4]), 6, 2)).reshape(b - a, len(y), len(z))
    def carve(P, r, k, way):     # way 1: put a bean on; -1: press a groove
        a = np.maximum(np.floor((P.min(0) - r - k - 3 - lo) / H).astype(int), 0); b = np.minimum(np.ceil((P.max(0) + r + k + 3 - lo) / H).astype(int) + 1, D.shape)
        if (b <= a).any(): return
        s = tuple(slice(*t) for t in zip(a, b)); G = np.stack(np.meshgrid(x[s[0]], y[s[1]], z[s[2]], indexing='ij'), -1); d = caps(G.reshape(-1, 3), P.astype(D8), r).reshape(G.shape[:3]).astype(F)
        if way > 0: h = np.maximum(k - abs(D[s] - d), 0) / k; D[s] = np.minimum(D[s], d) - h * h * k * .25
        else: e = -d; h = np.maximum(k - abs(D[s] - e), 0) / k; D[s] = np.maximum(D[s], e) + h * h * k * .25
    nn = 0
    for h, (R, j) in enumerate(sel):      # the nuclei, flat beans just under the skin
        if R.r: continue
        for k in range(NC - 1):
            if abs(R.NUC[j, k]) > X + 10 or (j == J0 and R.TONE[j, k] == 66): continue
            for o in ((-1, 1) if R.TWO[j, k] else (0,)): xn = R.NUC[j, k] + o * R.TWO[j, k]; yn, zn, wn, hn = (np.interp(xn, x, A[h]) for A in (CY, CZ, WY, WZ)); carve(np.array([[xn - 4.6, yn + .10 * wn, zn + hn - 2.9], [xn + 4.6, yn + .10 * wn, zn + hn - 2.9]]), 3.7, 5., 1); nn += 1
    for j, c in CAPS:
        c = c[(abs(c[:, 0]) < X + 20) & (abs(c[:, 1]) < Y + 20)]
        for a in range(0, len(c) - 1, 12): carve(c[a:a + 13], RC + .35, 1.6, -1)
    D = nd.gaussian_filter(D, .55); say('nuclei', nn)
    v, f, _, _ = measure.marching_cubes(np.pad(D, 1, constant_values=5.), 0.); v = (v - 1) * H + lo; c = v[f].mean(1); f = f[(np.abs(c[:, 0]) < X - 2) & (np.abs(c[:, 1]) < Y - 2) & (c[:, 2] > Z0 + 2)]; v = v.astype(F)
    def slope(v): g = lambda k: nd.map_coordinates(D, ((v + np.eye(3)[k] * 1.2 - lo) / H).T, order=1, mode='nearest') - nd.map_coordinates(D, ((v - np.eye(3)[k] * 1.2 - lo) / H).T, order=1, mode='nearest'); return norm(np.stack([g(k) for k in range(3)], 1)).astype(F)
    if inner: c = v[f].mean(1); f = f[(np.abs(c[:, 0]) > inner[0] - 1.5 * H) | (np.abs(c[:, 1]) > inner[1] - 1.5 * H)]
    cel = right(tidy(Mesh(v, f, slope(v)))); say('skin', cel.tris)
    cel = tidy(Mesh(cel.pos, cel.idx[cel.nrm[cel.idx].mean(1)[:, 2] > -.4], cel.nrm)); g = 1.9 * max(X, Y); cel = shown(cel, Scene([cel, Mesh(np.array([[-g, -g, Z0], [g, -g, Z0], [g, g, Z0], [-g, g, Z0]], F), np.array([[0, 1, 2], [0, 2, 3]]))]), 24 if QUICK else 40); say('seen', cel.tris)
    cel = fewer(cel, 110., .45 if count < 51000 and H > 2 else .24, count); cel.nrm = slope(cel.pos); say('thinned', cel.tris, len(cel.pos))
    v, f, N = cel.pos.astype(D8), cel.idx, cel.nrm
    def mid(h, ix):     # where two are one, the middle and the half breadth of both together
        yc, zc, ry, rz = CY[h, ix].copy(), CZ[h, ix].copy(), WY[h, ix].copy(), WZ[h, ix].copy()
        for p in (MATE[h], np.where(np.isin(h - 1, np.where(MATE >= 0)[0]), h - 1, -1)): ok = p >= 0; l_ = np.minimum(h, np.maximum(p, 0)); g = np.where(ok, ONE[l_, ix], 0.); d_ = np.where(ok, CY[np.maximum(p, 0), ix] - CY[h, ix], 0.); yc += .5 * g * d_; ry += .5 * g * np.abs(d_)
        return yc, zc, ry, rz
    c = v[f].mean(1); ii = tuple(np.clip(np.round((c - lo) / H).astype(int), 0, np.array(D.shape) - 1).T); ch = I[ii].astype(np.int64); r_, j_ = SR[ch], SJ[ch]; kc = (E3[r_, j_] < c[:, :1]).sum(1) - 1; half = (c[:, 0] > .5 * (E3[r_, j_, kc] + E3[r_, j_, kc + 1])).astype(np.int64)
    tag_ = (ch * 1000 + kc) * 4 + half; uq, inv = np.unique((f.astype(np.int64) * 10 ** 9 + tag_[:, None]).ravel(), return_inverse=True); f = inv.reshape(-1, 3); vi, tg = uq // 10 ** 9, uq % 10 ** 9; v, N = v[vi], N[vi]
    ix = np.clip(np.round((v[:, 0] + X) / H).astype(int), 0, len(x) - 1); h_ = (tg // 4) // 1000; k_ = (tg // 4) % 1000; hf = tg % 4; r_, j_ = SR[h_], SJ[h_]; dd = v[:, 0] - np.where(hf == 1, E3[r_, j_, k_ + 1], E3[r_, j_, k_]); mm = v[:, 0] - NU3[r_, j_, k_]; mm = np.where(TW3[r_, j_, k_] > 0, np.abs(mm) - TW3[r_, j_, k_], mm)
    tone = TO3[r_, j_, k_]; past = TO3[r_, j_, np.clip(k_ + np.where(hf == 1, 1, -1), 0, NC - 1)]; past = np.where(hf == 1, -1., 1.) * (1 + past); yc, zc, ry, rz = mid(h_, ix); uu, ww = (v[:, 1] - yc) / ry, (v[:, 2] - zc) / rz
    return Mesh(v.astype(F), f, N.astype(F), sx=v[:, 0], dd=np.clip(dd, -900, 900), mm=np.clip(mm, -900, 900), id=tone, past=past, uu=np.clip(uu, -1.2, 1.2), ww=np.clip(ww, -1.2, 1.2))
cel = zone(X, Y, 1.8, None, 50000) if QUICK else join([zone(330., 230., 1.8, None, 52000), zone(X, Y, 2.8, (330., 230.), 50000)])
tubes = []
for j, c in CAPS:
    c = c[(abs(c[:, 0]) < X) & (abs(c[:, 1]) < Y)]
    if len(c) < 5: continue
    r9 = np.hypot(c[:, 0], c[:, 1]); keep = [0]
    for i in range(1, len(c)):
        if c[i, 0] - c[keep[-1], 0] >= np.clip(6 + .035 * r9[i], 6, 34) or i == len(c) - 1: keep.append(i)
    d = c[keep]; m = tube(d, RC * (1 + .10 * np.sin(d[:, 0] / 23. + j)), 7 if r9.min() < 160 else 5, caps=False); m.set(run=np.repeat(d[:, 0], len(m.pos) // len(d))); tubes.append(right(m))
ves = join(tubes); g = 1.9 * max(X, Y); box = Mesh(np.array([[-g, -g, Z0], [g, -g, Z0], [g, g, Z0], [-g, g, Z0]], F), np.array([[0, 1, 2], [0, 2, 3]])); say('vessels', ves.tris)
ves = seen(ves, Scene([cel, ves, box]), 24 if QUICK else 40); n9 = len(ves.pos); ves.at = dict(sx=ves.at['run'], dd=np.zeros(n9, F), mm=np.zeros(n9, F), id=np.full(n9, -1, F), past=np.zeros(n9, F), uu=np.zeros(n9, F), ww=np.zeros(n9, F))
fl = Mesh(np.array([[-X, -Y, Z0 + 3], [X, -Y, Z0 + 3], [X, Y, Z0 + 3], [-X, Y, Z0 + 3]], F), np.array([[0, 1, 2], [0, 2, 3]])); fl.set(**{k: float(q) for k, q in dict(sx=0, dd=900, mm=900, id=9, past=1, uu=0, ww=.5).items()})     # (what one sees through the last of the gaps: dark meat)
al = join([cel, ves, fl]); K = norm(np.array([-.62, .66, .58], F)); bake(al, Scene([al, box]), K, rays=48 if QUICK else 128, reach=30., soft=.10, thick=4., eps=.3); even(al, 'ao', 1); even(al, 'key', 1); al.at['ao'][-4:] = .25; al.at['key'][-4:] = .1; up = al.nrm[:, 2] > .5
say('corners', len(al.pos), 'triangles', al.tris, 'of them vessels', ves.tris, 'open, on top', al.at['ao'][up].mean(), 'lit', al.at['key'][up].mean(), 'own', int((al.at['id'] == 66).sum()))
# ---- the strands of collagen: short struts from cell to cell across the gaps, and long wavy ones that lie over them
S9 = Scene([al]); TH = []; onto = lambda X_, Y_: 40. - S9.e.run(np.stack([X_, Y_, np.full(len(X_), 40.)], 1).astype(F), np.broadcast_to(np.array([0, 0, -1], F), (len(X_), 3)).copy(), query='DISTANCE')
for k in range(620 if not QUICK else 300):
    far = 1 if k % 3 else 2.2; x0 = rg.uniform(-190, 190) * far; j = J0 + int(np.round(rg.uniform(-6, 6) * far)); g = groove(j)[0]; y0 = float(np.interp(x0, xs, g)); m = 12; t = np.linspace(0, 1, m)
    if k % 5 < 3: L = rg.uniform(7, 17); a = rg.choice([-1, 1]) * rg.uniform(.7, 1.5); px = x0 + L * (t - .5) * np.cos(a); py = y0 + L * (t - .5) * np.sin(a); hang = rg.uniform(.2, 1.6) * np.sin(np.pi * t)
    else: L = rg.uniform(40, 130); a = rg.uniform(-.25, .25); px = x0 + L * t * np.cos(a); py = y0 + rg.uniform(-4, 4) + L * t * np.sin(a) + 1.8 * np.sin(t * rg.uniform(6, 16) + k); hang = 0 * t
    if (((px + 20) / 34) ** 2 + ((py + 2.3) / 12) ** 2).min() < 1: continue     # (none over the window in our own cell)
    q = onto(px, py); q = np.where(np.isfinite(q) & (q > -30), q, -30.); q = nd.maximum_filter1d(q, 3 if k % 5 > 2 else 1)
    if k % 5 < 3: q = q[0] + (q[-1] - q[0]) * t - hang; q = q if min(q[0], q[-1]) > -8 else None
    if q is not None: TH.append(np.stack([px, py, q + .22], 1))
say('strands', len(TH))
# ---------------------------------------- the net to the wall's end, a picture --
# one picture round the place we fall to, the angle across and the logarithm of the distance down (the giver's stage s18: read by its shader): in the middle our own body seen from above, further out the chains as numbers
CO = 1280 if QUICK else 2048; R0, R1 = .006, 1.95; NR = int(round(np.log(R1 / R0) / (2 * np.pi / CO))); SS = 2; da = 2 * np.pi / CO; th = (np.arange(CO * SS) + .5) / (CO * SS) * 2 * np.pi; rr = np.exp(np.log(R0) + (np.arange(NR * SS) + .5) / SS * da) * 1000
VY, VZ, VR = np.zeros((own.N, M)), np.full((own.N, M), -99.), np.zeros((own.N, M))
for j, c in CAPS: i = np.round((c[:, 0] + RX) / ST).astype(int); VY[j, i], VZ[j, i], VR[j, i] = c[:, 1], c[:, 2], RC
@nb.njit(parallel=True, fastmath=True)
def tops(PX, PY, cy, cz, BY, BZ, RX, ST, O, r):
    NJ, M = cy.shape
    for q in nb.prange(len(PX)):
        x = PX[q]; y = PY[q]; f = (x + RX) / ST; i = min(max(int(f), 0), M - 2); f -= i; a = 0; b = NJ - 1
        while b - a > 1:
            m = (a + b) // 2
            if cy[m, i] < y: a = m
            else: b = m
        for j in range(max(a - 3, 0), min(a + 5, NJ)):
            ry = BY[j, i] * (1 - f) + BY[j, i + 1] * f; c = cy[j, i] * (1 - f) + cy[j, i + 1] * f
            if ry < .1: continue
            u = (y - c) / ry
            if u <= -1. or u >= 1.: continue
            rz = BZ[j, i] * (1 - f) + BZ[j, i + 1] * f; w = (1 - abs(u) ** 2.6) ** (1 / 2.6); z = cz[j, i] * (1 - f) + cz[j, i + 1] * f + rz * w
            if z > O[q, 0]: O[q, 0] = z; O[q, 1] = u; O[q, 2] = r; O[q, 3] = j; s0 = (cy[j, i + 1] - cy[j, i]) / ST; O[q, 4] = (cz[j, i + 1] - cz[j, i]) / ST * w - u * s0 * rz / ry; O[q, 5] = rz / ry
K9 = np.zeros((3, max(R.N for R in R3), M), np.int16); OV = np.zeros((3, max(R.N for R in R3), M), F)
for R in R3: K9[R.r, :R.N] = R.K; OV[R.r, :R.N] = R.over
sc = Scene([al]); tri = al.pos[al.idx]
def band(rows):     # (some rows of it: all at once would fill the machine)
    PX = np.clip((rr[rows, None] * np.cos(th)).ravel(), -RX + 5, RX - 5).astype(F); PY = np.clip((rr[rows, None] * np.sin(th)).ravel(), -RY + 60, RY - 60).astype(F); np_ = len(PX)
    O = np.zeros((np_, 6), np.float32); O[:, 0] = -95; O[:, 2] = -1
    for R in R3: tops(PX, PY, R.cy, R.cz, R.hw, R.hz, RX, ST, O, R.r)
    tops(PX, PY, np.where(VR > 0, VY, own.cy + own.hw), VZ, VR, VR, RX, ST, O, 3); z, u, rw, j, zx, ra = [O[:, k] for k in range(6)]; ri, ji = np.maximum(rw, 0).astype(int), j.astype(int); ves_ = rw > 2.5; non = rw < 0; rj = np.where(ves_, 0, ri); xi = np.clip(((PX + RX) / ST).astype(int), 0, M - 1)
    k = K9[rj, ji, xi].astype(int); e0, e1 = E3[rj, ji, k], E3[rj, ji, k + 1]; dd = np.where(PX - e0 < e1 - PX, PX - e0, PX - e1); mm = PX - NU3[rj, ji, k]; tw = TW3[rj, ji, k]; mm = np.where(tw > 0, np.abs(mm) - tw, mm); tone = TO3[rj, ji, k]; far_ = TO3[rj, ji, np.clip(np.where(PX - e0 < e1 - PX, k - 1, k + 1), 0, NC - 1)]
    w = np.clip(1 - np.abs(u) ** 2.6, 1e-4, 1) ** (1 / 2.6); N = np.stack([-zx, np.sign(u) * np.abs(u) ** 1.6 * ra * w ** -1.6 * .9, np.ones(np_)], -1); N[ves_] = np.stack([-zx, u, np.sqrt(np.clip(1 - u * u, .01, 1))], -1)[ves_]; N = norm(N); dep = np.clip(8. + OV[rj, ji, xi] - z, 0, None)
    op = np.clip(.93 - .80 * np.abs(u) ** 2.6, 0, 1) * np.exp(-np.maximum(dep - 8, 0) / 13.); su = np.clip(1 - .75 * np.maximum(-u, 0) ** 2.4, 0, 1) * np.exp(-np.maximum(dep - 11, 0) / 8.); op[non] = .02; su[non] = 0; op[ves_] = np.clip(op[ves_], .45, 1)
    # (in the middle: our own body's fine piece, looked at from above)
    inn = np.where((np.abs(PX) < 300) & (np.abs(PY) < 205))[0]
    for a in range(0, len(inn), 2000000):
        q = inn[a:a + 2000000]; o = np.stack([PX[q], PY[q], np.full(len(q), 60, F)], 1); h = sc.e.run(o, np.broadcast_to(np.array([0, 0, -1], F), o.shape).copy(), query='INTERSECT', output=1); p = h['primID'].astype(np.int64); ok = p >= 0; q9 = q[ok]; t = al.idx[p[ok]]; T = tri[p[ok]]; A_, B_, C_ = T[:, 0, :2], T[:, 1, :2], T[:, 2, :2]; d = (B_[:, 0] - A_[:, 0]) * (C_[:, 1] - A_[:, 1]) - (B_[:, 1] - A_[:, 1]) * (C_[:, 0] - A_[:, 0]); d = np.where(abs(d) < 1e-9, 1e-9, d)
        s, r9 = PX[q9] - A_[:, 0], PY[q9] - A_[:, 1]; b1 = np.clip((s * (C_[:, 1] - A_[:, 1]) - r9 * (C_[:, 0] - A_[:, 0])) / d, 0, 1); b2 = np.clip((r9 * (B_[:, 0] - A_[:, 0]) - s * (B_[:, 1] - A_[:, 1])) / d, 0, 1); W_ = np.stack([1 - b1 - b2, b1, b2], 1).astype(F); g = lambda V_: np.einsum('ij,ij...->i...', W_, V_[t]); at = al.at
        N[q9] = norm(g(al.nrm)); z[q9] = g(al.pos[:, 2]); op[q9] = g(at['ao']); su[q9] = g(at['key']); dd[q9] = g(at['dd']); mm[q9] = g(at['mm']); u[q9] = g(at['uu']); tone[q9] = at['id'][t[:, 0]]; far_[q9] = np.abs(at['past'][t[:, 0]]) - 1; ves_[q9] = at['id'][t[:, 0]] < 0; dep[q9] = np.clip(8. - z[q9], 0, None); non[q9] = False; miss = q[~ok]; op[miss] = .02; su[miss] = 0; non[miss] = True
    idn = ji * 7.7 + rj * 3.1; st = 7. * fbm(np.c_[np.floor(u * 3.2 + 7) * 2.7 + idn * 5.3, idn * .77, np.floor(PX / 60.) * 3.7].astype(D8), 8, 1); tone = np.where((np.sign(dd + st) != np.sign(dd)) & (np.abs(dd) < 9) & ~ves_, far_, tone)     # (a cell ends in steps)
    shade = .70 + .50 * ((np.maximum(tone, 0) * .073) % 1); L0, D0 = np.array([.52, .140, .145]), np.array([.325, .043, .060]); mean = .62 * D0 + .38 * L0 * .93; ang = u * 9; col = mean[None] * shade[:, None]; col *= (1 + .26 * fbm(np.c_[ang * 1.1 + idn * 31, PX * .05, idn].astype(D8), 5, 1) + .30 * fbm(np.c_[ang * 3. + idn * 9, PX * .045, idn].astype(D8), 6, 1))[:, None]
    nu = (1 - ss(np.hypot(mm / 8.5, (u - .10) / .36), .70, 1.05)) * (rj == 0) * ~ves_; col += (np.array([.30, .105, .125]) * .80 * shade[:, None] - col) * (nu * .7)[:, None]
    bar = (1 - ss(np.abs(dd + st), .7, 2.1)) * ~ves_; col *= (1 - .45 * bar)[:, None]; col[ves_] = (np.array([.27, .046, .042])[None] * (.92 + .16 * ss(np.sin(PX[ves_] / 1.9 + 3 * np.sin(PX[ves_] / 31.)), -.3, .5))[:, None])
    RD = np.hypot(PX, PY) / 1000; WET = np.array([.245, .034, .026]); kf = ss(np.log(RD), np.log(.7), np.log(1.8))[:, None]; col = col * (1 - kf) + WET[None] * shade[:, None] * kf * 1.05; A = np.zeros((np_, 3), F)
    for a in range(0, np_, 2000000):
        s = slice(a, a + 2000000); n0 = N[s]
        for dx, dy in ((-.16, .08), (0, -.06), (.16, .04)): n1 = norm(n0 + np.stack([np.full(len(n0), dx), dy * n0[:, 2], -dy * n0[:, 1]], 1)); A[s] += lit(col[s], n1, .05 + .95 * op[s] ** 2, su[s]) / 3
    A[non] *= .2; return A.reshape(-1, SS, CO, SS, 3).mean((1, 3))
A = np.concatenate([band(np.arange(a * SS, min(a + 120, NR) * SS)) for a in range(0, NR, 120)])
rq = np.exp(np.log(R0) + np.arange(NR) * da); at_ = lambda a, b: A[(rq > a) & (rq < b)].mean((0, 1)).round(4); say('the picture: near', at_(.02, .25), 'in the body', at_(.35, .5), 'past it', at_(.62, .8), 'far', at_(1.3, 1.9))
im = Image.fromarray((np.sqrt(np.clip(A, 0, 1)) * 255 + .5).astype(np.uint8)); im.save(WORK + '/ht_net/deep.png'); b = io.BytesIO(); im.save(b, 'webp', quality=80, method=6)
# ------------------------------------------------------------------- the file --
al = cache_order(al); Q = .03; a = al.at; s16 = lambda V_: np.clip(np.round(V_), -32767, 32767).astype(np.int64); steps = lambda V_: ((np.diff(V_, axis=0, prepend=0) + 32768) % 65536 - 32768).astype(np.int16).T.ravel(); step8 = lambda V_: (np.diff(V_, axis=0, prepend=0) % 256).astype(np.uint8).T.ravel()     # (a column at a time, each number as its step from the last)
S = s16(np.c_[a['sx'] / Q, a['dd'] / Q, a['mm'] / Q, a['id']]); N8 = np.clip(np.round(np.c_[al.nrm * 127, a['past']]), -127, 127).astype(np.int64); B8 = np.clip(np.round(np.c_[a['uu'] / 2.5 + .5, a['ww'] / 2.5 + .5, a['ao'], a['key']] * 255), 0, 255).astype(np.int64); ix = al.idx.ravel(); hi = np.maximum.accumulate(np.r_[-1, ix[:-1]]) + 1 - ix
film(data_file(__file__, 'ht_net'), arrays={'p': steps(s16(al.pos / Q)), 's': steps(S), 'n': step8(N8), 'b': step8(B8), 'i': hi.astype(np.uint32), 'th': np.round(np.stack(TH) / Q).astype(np.int16).ravel()},
     images={'deep': b.getvalue()}, meta={'q': Q, 'corners': len(al.pos), 'tris': al.tris, 'threads': [len(TH), 12], 'zoom': {'r0': R0, 'r1': R1, 'across': CO, 'rows': NR}, 'size': [X, Y]})
