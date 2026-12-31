"""The net of the heart's muscle cells, from two square millimetres and a half down to one cell: data/ht_net.bin.
    node tools/forms/python.mjs packages/inside/src/models/ht_net.py [--quick | --plan]        about 5 minutes on four processors
    node tools/forms/python.mjs packages/inside/src/models/ht_net.py --joints       only data/ht_joints.bin, 10 seconds: which cell of the upper sheet holds on to which, and where (sets/net_beat.js, notes/net.md); after any change to the weave
Grown from numbers, no scan and nobody's picture is in it. The frame: thousandths of a millimetre, x along the cells, z out of the wall, our own cell (tone 66) at the middle, its nucleus at x = 2, its stepped seam at x = -40.
Working muscle of the heart as light and scanning microscopes show it (notes/ht_net.md, with the sources of the numbers): short blunt cells, some 105 um long and 27 wide, most of them forked at both ends. A cell lies over two threads of the
weave (`Row`), and where it ends each of its two arms meets another cell, as bricks lie in a wall that is bonded: so every cell holds on to three or four others, and between the arms long eyes stand open, in which one sees the next sheet, which
runs at a small angle. Wide clefts part bundles of eight to twelve cells with round backs; in the clefts lie the larger vessels, over the cells the finest ones, from eye to eye.
Two stages of packages/muscle's program are run as they are: its noise and its light (for the picture that is lit beforehand: the net from straight above, a piece that goes on mirrored, which the wall's middle floor wears)."""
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
D8 = np.float64
def ss(x, a, b): t = np.clip((np.asarray(x, D8) - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def fb(q, s, o=2): return fbm(np.asarray(q, D8), int(s), o)
def n2(a, b, s, o=2): a, b = np.broadcast_arrays(np.asarray(a, D8), np.asarray(b, D8)); return np.asarray(fb(np.stack([a.ravel(), b.ravel(), np.full(a.size, .37)], 1), s, o)).reshape(a.shape)
# ------------------------------------------------------ the net as numbers --
RX, RY, ST = 2700., 1760., 4.; xs = np.arange(-RX, RX + 1, ST); M = len(xs); PITCH = 14.2; LONG = 105.; DROP = 19.; TILT = (0., -5., 8.); MX, MY = 2000., 1400.; BX, BY = 1000., 700.; X, Y, Z0, Z1 = BX + 5, BY + 5, -172., 34.     # (the weave's rows; the picture's half size; the body's)
own_y = lambda x: 19.4 * np.sin(np.asarray(x) / 176.) - .6     # (our own cell lies as sets/ht_cell.js has it: its slope .11, its half breadth 10.9, its half height 10)
def calm(x): t = np.clip((np.abs(x) - MX + 300.) / 300., 0, 1); return np.sign(x) * (np.minimum(np.abs(x), MX - 300.) + 300. * (t - .5 * t * t))     # (the rows run level into the rims of the piece, where it goes on into its own likeness)
def wave(x, y): x = calm(x); a = (19.4 + 9 * np.sin(y / 610.)) * (1 - ss(np.abs(y), MY - 190, MY - 15)); return a * np.sin(x / 176. * (1 - .30 * np.sin(y / 830.) ** 2) + 1.5 * np.sin(y / 540.)) - 9. * np.sin(y / 540.)
class Row: pass
def row(r):
    """One sheet: its threads (c: where they run, z, how broad and high), which two of them are one cell where (ONE), and where each cell ends (END, a column a thread)."""
    g = np.random.default_rng(500 + 7 * r); R = Row(); R.r = r; tilt = np.tan(TILT[r] * np.pi / 180); J = int((RY + abs(tilt) * RX + 60) / PITCH) + 2; N = R.N = 2 * J + 2; R.J = J; js = np.arange(N) - J - .5; K0 = int((RX + 260) / LONG) + 6; NC = 2 * K0 + 1; own = r == 0
    # where the cells end: the columns lean this way and that from thread to thread, so that no line of seams runs across the field
    near = lambda s: np.exp(-(js / s) ** 2); lean = np.cumsum(g.normal(0, 19., N)); lean -= nd.gaussian_filter1d(lean, 18.) * .70; lean -= lean[J]; END = np.zeros((N, NC)); xi = np.arange(NC) - K0
    for k in range(NC): END[:, k] = xi[k] * LONG - 40 + lean + 34. * n2(js / 4.2, k * 3.71, 11 + r) + g.uniform(-8, 8, N)
    # which cells: from below, two threads or now and then one, so that the ends of a column's cells do not lie where the last one's lay; and between bundles no cell reaches across
    CL = []; g2 = np.random.default_rng(90 + r)
    def line(base, wide=1.):     # (one cleft after the other along the wall, each beginning beside where the last one ends: there two strands are one)
        x = -RX + g2.uniform(-900, 0)
        while x < RX: L = g2.uniform(420, 980); j = int(np.clip(base + g2.integers(-2, 3), 2, N - 4)); CL.append([j, x + L, L, g2.uniform(30, 58) * wide * (1, .7, .6)[r]]); x += 2 * L - g2.uniform(60, 330)
    if own: line(J + 6); line(J - 7, .9); up, down = J + 6 + int(g2.integers(9, 13)), J - 7 - int(g2.integers(8, 12))
    else: up = J + int(g2.integers(0, 9)); down = up - int(g2.integers(9, 14))
    while up < N - 4: line(up); up += int(g2.integers(8, 14))
    while down > 3: line(down); down -= int(g2.integers(8, 14))
    if own:     # (our own cell lies in the middle of a strand of its own: whole for half a millimetre, wide clefts on either side of it)
        CL = [c for c in CL if not (abs(c[0] - J) < 13 and abs(c[1]) < c[2] + 620)]; CL += [[J + 6, 40., 760., 46.], [J - 6, -120., 700., 40.]]
    R.CL = CL
    PAIR = np.zeros((N, NC), bool); last = np.zeros(N, bool)
    for k in range(NC):
        xm = END[:, k] + .5 * LONG; shut = np.zeros(N, bool)
        for j, x, L, W in CL:
            if abs(xm[j] - x) < L * .93: shut[j] = True
        # (the likeliest way to part the threads, weighed by chance: from the top down what each beginning is worth, then drawn from below)
        w1 = .10 * g.uniform(.4, 1.6, N); w2 = g.uniform(.6, 1.4, N) * np.where(last, .10, 1.) * np.where(shut, 0, 1.); V = np.ones(N + 2)
        for j in range(N - 1, -1, -1): V[j] = w1[j] * V[j + 1] + (w2[j] * V[j + 2] if j < N - 1 else 0); V[j:j + 3] /= max(V[j], 1e-9)
        if own and k in (K0 - 1, K0): w1[J - 1:J + 2] = 1e-9; w2[J] = 1e3 if k == K0 else 1e3; w2[J - 1] = w2[J + 1] = 0
        j = 0
        while j < N:
            a = w1[j] * V[j + 1]; b = w2[j] * V[j + 2] if j < N - 1 else 0
            if own and k in (K0 - 1, K0) and j == J: a = 0; b = 1
            if own and k in (K0 - 1, K0) and j == J - 1: b = 0; a = 1
            if a + b <= 0 or g.random() * (a + b) < a: j += 1
            else: PAIR[j, k] = True; j += 2
        last = PAIR[:, k].copy()
    if own: END[J:J + 2, K0] = -40.; END[J, K0 + 1], END[J + 1, K0 + 1] = 61., 78.; END[J, K0 - 1], END[J + 1, K0 - 1] = -158., -137.
    for k in range(1, NC): END[:, k] = np.where((END[:, k] - END[:, k - 1] < 62) & ~((np.abs(js) < 1.2) & (abs(k - K0 - .5) < 2) & own), END[:, k - 1] + 62, END[:, k])
    R.END = END; R.PAIR = PAIR
    # each cell its breadth, height and tone
    first = np.where(PAIR | ~np.r_[np.zeros((1, NC), bool), PAIR[:-1]], np.arange(N)[:, None], np.arange(N)[:, None] - 1); rnd = lambda f: np.take_along_axis(f((N, NC)), first, 0)
    two = PAIR | np.r_[np.zeros((1, NC), bool), PAIR[:-1]]; W = np.where(two, np.clip(np.exp(rnd(lambda s: g.normal(np.log(26.8), .13, s))), 21, 34), rnd(lambda s: g.uniform(16.5, 21.5, s))); TONE = rnd(lambda s: g.integers(0, 100, s)); TONE[np.abs(TONE - 66) < 1] = 70; up = rnd(lambda s: g.normal(0, 1.7, s)); part = np.clip(rnd(lambda s: g.normal(.5, .055, s)), .40, .60); share = np.where(two, np.where(first == np.arange(N)[:, None], part, 1 - part), 1.)
    if own:
        W[J:J + 2, K0] = 21.8; W[J:J + 2, K0 - 1] = 22.4; share[J:J + 2, K0 - 1:K0 + 1] = .5; TONE[J:J + 2, K0] = 66; up[J:J + 2, K0 - 1:K0 + 1] = 0
    R.TONE = TONE; R.NUC = .5 * (END + np.c_[END[:, 1:], END[:, -1:] + LONG]); R.NUC = np.where(two, np.take_along_axis(.5 * (R.NUC + np.r_[R.NUC[1:], R.NUC[-1:]]), first, 0), R.NUC) + rnd(lambda s: g.uniform(-12, 12, s)); R.TWO = np.where(rnd(lambda s: g.random(s)) < .25, 9.5, 0.)
    if own: R.NUC[J:J + 2, K0] = 2.; R.TWO[J:J + 2, K0] = 0
    KC = np.stack([np.clip(np.searchsorted(END[j], xs) - 1, 0, NC - 2) for j in range(N)]); at = lambda A: np.take_along_axis(A, KC, 1); e0, e1 = at(END), np.take_along_axis(END, KC + 1, 1); q = np.clip((xs[None] - e0) / np.maximum(e1 - e0, 1), 0, 1); so = lambda A, um: nd.gaussian_filter1d(A, um / ST, axis=1)
    hw = so(.5 * at(W) * at(share), 9.) * (.955 + .07 * np.sin(np.pi * q) ** .7); hz = so(np.clip(.27 * at(W) + 2.3, 7.4, 10.8), 9.) * (.965 + .05 * np.sin(np.pi * q) ** .7); z = so(at(up), 11.)
    # ONE: how much a thread and its upper neighbour are one body: from where the arms on the left have come together to where those on the right part. An arm: 14 to 34 um; where the next cell lies over the same two threads, none
    ONE = np.zeros((N, M)); arm = g.uniform(13, 34, (N, NC, 2)); EYE = np.zeros((N, M)); wide = np.clip(g.gamma(2.2, .95, (N, NC, 2)), .6, 7.)
    if own: arm[J, K0, 1] = 21; arm[J, K0 - 1, 0] = 24; wide[J, K0, 1] = 7
    for j in range(N - 1):
        for k in np.where(PAIR[j, :-1])[0]:
            a0, a1, b0, b1 = END[j, k], END[j + 1, k], END[j, k + 1], END[j + 1, k + 1]; l, r_ = max(a0, a1), min(b0, b1); lk, rk = k > 0 and PAIR[j, k - 1], k < NC - 2 and PAIR[j, k + 1]
            s = min(1., (r_ - l) / 74.); f = np.ones(M)
            if not lk: x1 = l + arm[j, k, 0] * s; f *= ss(xs, x1 - 5, x1 + 11); EYE[j] = np.maximum(EYE[j], wide[j, k, 0] * np.clip(1 - np.abs((xs - (min(a0, a1) - 10)) / (x1 - min(a0, a1) + 26 + 3 * wide[j, k, 0])) ** 2.4, 0, 1))
            else: f *= xs > min(a0, a1) - 2
            if not rk: x1 = r_ - arm[j, k, 1] * s; f *= 1 - ss(xs, x1 - 11, x1 + 5); EYE[j] = np.maximum(EYE[j], wide[j, k, 1] * np.clip(1 - np.abs((xs - (max(b0, b1) + 10)) / (max(b0, b1) - x1 + 26 + 3 * wide[j, k, 1])) ** 2.4, 0, 1))
            else: f *= xs < max(b0, b1) + 2
            ONE[j] = np.maximum(ONE[j], f)
    ONE = so(ONE, 2.5); ONE[ONE < .004] = 0; R.CLEFT = np.zeros((N, M)); gap = 1.3 + 1.8 * np.clip(.5 + 1.3 * n2(xs[None] / 95., js[:, None] * 7.31 + 3, 40 + r), 0, 2) + EYE
    for j, x, L, W_ in CL: b = np.clip(1 - ((xs - x) / L) ** 2, 0, 1) ** 1.3; gap[j] = gap[j] + W_ * b; R.CLEFT[j] = np.maximum(R.CLEFT[j], b)
    if own: k_ = np.exp(-(xs / 95.) ** 4); gap[J - 1] = gap[J - 1] * (1 - k_) + 3.4 * k_; gap[J + 1] = gap[J + 1] * (1 - k_) + 3.4 * k_
    gap *= 1 - ONE
    # where they run: each thread as far from the next as both are broad and the gap between them is; what a whole field does together it does slowly
    want = hw[:-1] + hw[1:] + gap[:-1]; y0 = np.r_[0, np.cumsum(want.mean(1))]; y0 -= .5 * (y0[J] + y0[J + 1]); lam = .022; ab = np.zeros((2, N)); ab[1] = lam + 2; ab[1, 0] = ab[1, -1] = lam + 1; ab[0, 1:] = -1; rhs = lam * y0[:, None] + np.zeros((N, M)); rhs[1:] += want; rhs[:-1] -= want; c = solveh_banded(ab, rhs); c = so(c, 5.)
    com = nd.gaussian_filter1d(c - y0[:, None], 3.5, axis=0); c -= .85 * (com - so(com, 170.))
    if own: m = .5 * (c[J] - hw[J] + c[J + 1] + hw[J + 1]); c -= (m * (1 - ss(abs(xs), 120, 420)))[None] * near(16.)[:, None]; far = ss(abs(c), 0, 300); c = c + own_y(xs)[None] * (1 - far) + wave(xs[None], c) * far
    else: c = c + tilt * calm(xs)[None] + .8 * wave(xs[None], c + tilt * xs[None] + 200 * r) + g.uniform(-9, 9)
    z = z + 2.2 * n2(xs[None] / 160., js[:, None] * .71 + 9, 60 + r); g_ = ONE; m = .5 * (z[:-1] + z[1:]); d = z[1:] - z[:-1]; z[:-1] += .5 * g_[:-1] * d; z[1:] -= .5 * g_[:-1] * d
    if own: z *= 1 - (np.exp(-(xs / 110.) ** 4)[None] * near(2.6)[:, None]); k_ = np.exp(-(xs / 84.) ** 6); hw[J:J + 2] = hw[J:J + 2] * (1 - k_) + 5.45 * k_; hz[J:J + 2] = hz[J:J + 2] * (1 - k_) + 10. * k_
    # a bundle's back is round: it falls away towards the clefts on either side
    top = np.zeros((N, M))
    for j in range(N):
        for jj in range(max(0, j - 9), min(N, j + 9)):
            if R.CLEFT[jj].any(): d_ = np.maximum(np.abs(c[j] - .5 * (c[jj] + c[min(jj + 1, N - 1)])) - .5 * R.CLEFT[jj] * gap[jj], 0); top[j] -= (1, .7, .6)[r] * R.CLEFT[jj] ** .7 * 84. * np.exp(-(d_ / 34.) ** 1.35)
    far = ss(np.hypot(xs[None] / 1.6, c), 100, 330); top += far * 15. * n2(xs[None] / 520. + 5, c / 210., 91 + r); R.lay = None
    if own: top *= 1 - np.exp(-(xs[None] / 190.) ** 4) * np.exp(-(c / 30.) ** 4)
    else:     # (the sheets below follow the first: a strand is round right through)
        T0 = R0_.over; top = .35 * top + np.stack([np.interp(c[:, i], R0_.cy[:, i], T0[:, i]) for i in range(M)], 1)
    R.over = np.maximum(top, -100); R.cy, R.cz, R.hw, R.hz, R.ONE, R.K, R.gap = c, z - DROP * r * (1 + .5 * far) + R.over, hw, hz, ONE, KC, gap; return R
R0_ = None; R3 = []
for r_ in range(3): R3.append(row(r_)); R0_ = R3[0]
own = R3[0]; J0 = own.J; real = np.abs(xs) < MX
say('threads', [R.N for R in R3], 'cells of two', [round(float((2 * R.PAIR.sum()) / R.PAIR.size), 2) for R in R3], 'gaps', np.percentile(own.gap[own.ONE < .05], [2, 25, 50, 75, 98]).round(1), 'our own', own.END[J0, [own.PAIR.shape[1] // 2, own.PAIR.shape[1] // 2 + 1]].round(1), own.cy[J0:J0 + 2, M // 2].round(2))
# the finest vessels: each finds its way from eye to eye, over an arm where it must (the cheapest way through a field of what lies in its path); the one beside our own cell lies where sets/ht_cell.js opens it
RC = 2.7; CAPS = []; near_own = lambda x: np.exp(-(np.maximum(np.abs(x + 14) - 26, 0) / 42.) ** 2)
def top_at(y, R=own, rad=RC):     # how high the sheet stands at y(x), a tube's middle lying on it
    z = np.full(M, -99.)
    for j in range(R.N):
        d = np.abs(y - R.cy[j]) / (R.hw[j] + rad)
        if d.min() < 1: z = np.maximum(z, np.where(d < 1, R.cz[j] + (R.hz[j] + rad) * np.sqrt(np.clip(1 - d * d, 0, 1)), -99))
        if j < R.N - 1 and R.ONE[j].any(): h = .5 * (R.cy[j + 1] + R.hw[j + 1] - R.cy[j] + R.hw[j]); m = .5 * (R.cy[j + 1] + R.hw[j + 1] + R.cy[j] - R.hw[j]); d = np.abs(y - m) / (h + rad); z = np.maximum(z, np.where((d < 1) & (R.ONE[j] > .5), .5 * (R.cz[j] + R.cz[j + 1]) + (.5 * (R.hz[j] + R.hz[j + 1]) + rad) * np.sqrt(np.clip(1 - d * d, 0, 1)), -99))
    return z
def find(j0, a, b, used, mine=False):
    xi = np.arange(max(0, int((a + RX) / ST)), min(M, int((b + RX) / ST)), 2); lo, hi = max(1, j0 - 5), min(own.N - 3, j0 + 6); C = np.where(own.ONE[lo:hi][:, xi] > .3, 5., np.clip(1.4 - .16 * own.gap[lo:hi][:, xi], .1, 2)) + 2.2 * used[lo:hi][:, xi] + .10 * np.abs(np.arange(lo, hi) - j0)[:, None] + .4 * own.CLEFT[lo:hi][:, xi]
    if mine: C += 9. * (np.abs(xs[xi] + 14) < 150) * (np.arange(lo, hi)[:, None] != J0 + 1)
    n = hi - lo; D = np.zeros((n, len(xi))); B = np.zeros((n, len(xi)), int); D[:, 0] = C[:, 0]
    for i in range(1, len(xi)):
        for j in range(n): o = [D[q, i - 1] + (5.5 if q != j else 0) if 0 <= q < n else 1e9 for q in (j - 1, j, j + 1)]; k = int(np.argmin(o)); D[j, i] = o[k] + C[j, i]; B[j, i] = j + k - 1
    j = int(np.argmin(D[:, -1])); w = [j]
    for i in range(len(xi) - 1, 0, -1): j = B[j, i]; w.append(j)
    w = np.array(w[::-1]) + lo; return xi, w
used = np.zeros((own.N, M)); g = np.random.default_rng(31)
def lay(xi, w, a, b):
    x = xs[xi]; y = .5 * (own.cy[w, xi] + own.hw[w, xi] + own.cy[w + 1, xi] - own.hw[w + 1, xi]); y = nd.gaussian_filter1d(y, 1.9) + 1.0 * np.sin(x / 31. + w[0]); Y9 = np.interp(xs, x, y); return x, y, Y9
def vessel(j0, a, b, mine=False):
    xi, w = find(j0, a, b, used, mine); used[w, xi] = 1; used[np.minimum(w + 1, own.N - 1), xi] = 1; used[w - 1, xi] = 1; used[:, 1:] = np.maximum(used[:, 1:], used[:, :-1]); x, y, Y9 = lay(xi, w, a, b)
    if mine: k = near_own(xs); Y9 = Y9 * (1 - k) + (8.75 + .0725 * xs + .0004 * xs * xs) * k
    z = top_at(Y9); z = nd.gaussian_filter1d(nd.maximum_filter1d(z, 3), 2.2) - 1.5
    if mine: z = z * (1 - k) + (7.35 + .057 * xs) * k
    ok = (xs >= x[0]) & (xs <= x[-1]); e = np.minimum(xs - x[0], x[-1] - xs); z = z - 26 * (1 - ss(e, 0, 85)); CAPS.append((j0, np.stack([xs, Y9, z], 1)[ok]))
vessel(J0 + 1, -470, 560, True)
for j in range(4, own.N - 6, 5):
    x = -RX + g.uniform(-300, 260)
    while x < RX:
        L = g.uniform(330, 900); a, b = max(x, -RX + 8), min(x + L, RX - 8); jj = j + int(g.integers(-1, 2))
        if b - a > 160 and not (abs(jj - J0) < 6 and a < 330 and b > -330) and g.random() < .72: vessel(jj, a, b)
        x += L + g.uniform(40, 260)
say('vessels', len(CAPS))
BIG = []
for n_, (j, x, L, W) in enumerate(sorted(own.CL, key=lambda q: np.hypot(q[1] / 1.4, (q[0] - J0) * PITCH))):
    if n_ % 3 or W < 34: continue
    lo_, hi_ = own.cy[j] + own.hw[j], own.cy[j + 1] - own.hw[j + 1]; mid_ = nd.gaussian_filter1d(.5 * (lo_ + hi_), 6.); zm = nd.gaussian_filter1d(.5 * (own.cz[j] + own.cz[j + 1]), 8.); R_ = min(.30 * W, 15.); e = np.abs(xs - x); ok = e < L * .95; BIG.append((R_, n_ % 2 == 0, np.stack([xs, mid_ + 5. * np.sin(xs / 90. + n_), zm - R_ * .3 - 8 - 62 * ss(e, .42 * L, .95 * L)], 1)[ok]))
say('wide clefts', len(own.CL), 'larger vessels', len(BIG))
if '--plan' in sys.argv:
    # (the first sheet as a flat picture, to judge the weave: a few seconds)
    s = 1.0; W_, H_ = 900, 640; im = np.zeros((H_, W_, 3)); yy = (H_ / 2 - np.arange(H_)) * s
    for i in range(W_):
        x = (i - W_ / 2) * s; k = int(round((x + RX) / ST)); 
        for j in np.where(np.abs(own.cy[:, k]) < H_ * s / 2 + 20)[0]:
            c = .45 + .5 * ((own.TONE[j, own.K[j, k]] * .073) % 1); col = np.array([c, .4 * c, .36 * c]) if own.TONE[j, own.K[j, k]] != 66 else np.array([1, .8, .5]); a, b = own.cy[j, k] - own.hw[j, k], own.cy[j, k] + own.hw[j, k]
            if own.ONE[j, k] > .5: b = own.cy[j + 1, k] - own.hw[j + 1, k] + .5
            m = (yy > a) & (yy < b); im[m, i] = col
            if np.abs(own.END[j] - x).min() < 1.6: im[m, i] = .05
    d = Image.fromarray((np.clip(im, 0, 1) * 255).astype(np.uint8)).resize((1800, 1280)); from PIL import ImageDraw; w = ImageDraw.Draw(d)
    for j, c in CAPS: w.line([((p[0] + W_ / 2) * 2, (H_ / 2 - p[1]) * 2) for p in c], fill=(240, 200, 170), width=9)
    d.save(WORK + '/ht_net/plan.jpg'); raise SystemExit
if '--joints' in sys.argv:
    # The upper sheet as a network: its cells (the middle of each nucleus on the cell's back) and its joints (every seam where a cell ends and another begins: the two cells, the seam's place, and a place on
    # either side of it in the arm, so that a thread laid through them runs where the flesh does). Read from the threads the net is drawn from, so a joint lies on its drawn seam
    R = own; N, NC = R.PAIR.shape; first = np.array([[j if R.PAIR[j, k] or not (j and R.PAIR[j - 1, k]) else j - 1 for k in range(NC)] for j in range(N)]); at1 = lambda A, x: np.interp(x, xs, A)
    def on(j, k, x):     # (on the back of cell k of thread j, at x: over the one body where its threads are one, else over this thread)
        a = first[j, k]; two = R.PAIR[a, k]; w = at1(R.ONE[a], x) if two else 0.; y, z = at1(R.cy[j], x), at1(R.cz[j] + R.hz[j], x)
        if two: y = y * (1 - w) + w * .5 * at1(R.cy[a] - R.hw[a] + R.cy[a + 1] + R.hw[a + 1], x); z = z * (1 - w) + w * .5 * at1(R.cz[a] + R.hz[a] + R.cz[a + 1] + R.hz[a + 1], x)
        return [float(x), float(y), float(z)]
    number, cells, J_ = {}, [], []; inside = lambda p: abs(p[0]) < .915 * BX and abs(p[1]) < .915 * BY
    def cell(j, k):
        a = first[j, k]
        if (a, k) not in number:
            p = on(a, k, float(np.clip(R.NUC[a, k], R.END[a, k] + 12, R.END[a, k + 1] - 12)))
            number[(a, k)] = len(cells); cells.append((p, (a, k)))
        return number[(a, k)]
    for k in range(1, NC - 1):
        for j in range(N):
            x = float(R.END[j, k]); a, b = (first[j, k - 1], k - 1), (first[j, k], k)
            if not inside(on(a[0], a[1], float(R.NUC[a[0], a[1]]))) or not inside(on(b[0], b[1], float(R.NUC[b[0], b[1]]))): continue
            i, q = cell(j, k - 1), cell(j, k); da, db = min(20., .5 * abs(x - cells[i][0][0])), min(20., .5 * abs(x - cells[q][0][0])); s = [.5 * (u + v) for u, v in zip(on(j, k - 1, x), on(j, k, x))]; J_.append([i, q, on(j, k - 1, x - da), s, on(j, k, x + db)])
    # (two arms that both end on the two arms of one and the same cell: one joint, midway)
    by = {}
    for l in J_: by.setdefault((l[0], l[1]), []).append(l)
    J_ = [[a, b, *[np.mean([l[c] for l in L], 0) for c in (2, 3, 4)]] for (a, b), L in by.items()]
    # (what hangs together with our own cell; the rest, a few at the rim whose neighbours lie outside, are left out. Our own is number 0, then by how far they lie from it, so that near to it only the first are drawn)
    me = number[(J0, own.PAIR.shape[1] // 2)]; nb_ = {}
    for a, b, *_ in J_: nb_.setdefault(a, []).append(b); nb_.setdefault(b, []).append(a)
    seen_, todo = {me}, [me]
    while todo:
        for b in nb_[todo.pop()]:
            if b not in seen_: seen_.add(b); todo.append(b)
    order = sorted(seen_, key=lambda i: (i != me, np.hypot(cells[i][0][0] - cells[me][0][0], cells[i][0][1] - cells[me][0][1]))); new = {o: i for i, o in enumerate(order)}; J_ = sorted([[new[a], new[b], *q] for a, b, *q in J_ if a in new], key=lambda l: (max(l[0], l[1]), min(l[0], l[1])))
    q16 = lambda v: np.round(np.asarray(v) / .05).astype(np.int16); deg = np.bincount([i for l in J_ for i in l[:2]]); say('cells', len(order), 'joints', len(J_), 'a cell holds on to', np.bincount(deg).tolist(), 'our own at', np.round(cells[me][0], 1), 'left out', len(cells) - len(order))
    film(data_file(__file__, 'ht_joints'), arrays={'cell': q16([cells[i][0] for i in order]).ravel(), 'pair': np.array([l[:2] for l in J_], np.uint16).ravel(), 'way': q16([l[2:] for l in J_]).ravel()}, meta={'q': .05, 'cells': len(order), 'joints': len(J_)}); raise SystemExit
def stack3(q, pad): return np.stack([np.pad(getattr(R, q), ((0, max(S.N for S in R3) - R.N), (0, 0)), constant_values=pad) for R in R3])
E3, NU3, TW3, TO3 = (stack3(q, p) for q, p in (('END', 1e6), ('NUC', 1e6), ('TWO', 0), ('TONE', 0)))
# ------------------------------------------------- the net from above, a picture --
# straight down on the piece that is drawn, worked out from the threads themselves (finer than any mesh of them), lit beforehand; it goes on mirrored. The floor of the wall wears it from the first (sets/ht_pit.js), so that the cells one comes to are what one
# saw in the wall; the net wears it as it takes that floor's place. And how high it stands, softened (`high`): so the floor has its bundles as a shape long before the cells stand there. The colours: PAINT here and in sets/ht_skin.js, the same numbers
CO = 1280 if '--quick' in sys.argv else 2560; NR = int(round(CO * MY / MX / 8)) * 8; SS = 2; mir = lambda A, s: nd.gaussian_filter(A, s, mode='reflect')
@nb.njit(parallel=True, fastmath=True)
def from_above(px, py, CY, CZ, RY, RZ, ONE, R0, PW, NEXT):
    n, NX = CY.shape; H = np.full((len(py), len(px)), -168., np.float32); I = np.full((len(py), len(px)), -1, np.int16); U = np.zeros((len(py), len(px)), np.float32)
    for a in nb.prange(len(px)):
        f = (px[a] + R0) / 4.; i0 = int(f); f -= i0; w = np.empty((5, n))
        for j in range(n):
            for q, V in enumerate((CY, CZ, RY, RZ, ONE)): w[q, j] = V[j, i0] * (1 - f) + V[j, i0 + 1] * f
        lo = np.searchsorted(py, w[0] - w[2] - 1); hi = np.searchsorted(py, w[0] + w[2] + 1)
        for j in range(n):
            e = PW[j, i0]
            for b in range(lo[j], hi[j]):
                d = abs(py[b] - w[0, j]) / w[2, j]
                if d < 1:
                    z = w[1, j] + w[3, j] * (1 - d ** e) ** (1 / e)
                    if z > H[b, a]: H[b, a] = z; I[b, a] = j; U[b, a] = (py[b] - w[0, j]) / w[2, j]
        for j in range(n):      # (where the two threads of a cell are one: one body in place of two)
            if NEXT[j] < 0 or w[4, j] <= 0: continue
            k = NEXT[j]; g = w[4, j]; y0 = w[0, j] - w[2, j]; y1 = w[0, k] + w[2, k]; h = .5 * (y1 - y0); m = .5 * (y0 + y1); zc = .5 * (w[1, j] + w[1, k]); rz = .5 * (w[3, j] + w[3, k]); e = PW[j, i0]
            for b in range(np.searchsorted(py, y0), np.searchsorted(py, y1)):
                d = abs(py[b] - m) / h
                if d >= 1: continue
                z = zc + rz * (1 - d ** e) ** (1 / e); own = I[b, a] == j or I[b, a] == k; v = H[b, a] * (1 - g) + max(z, H[b, a]) * g if own or H[b, a] < z - 40 * (1 - g) else H[b, a]
                if v > H[b, a] or own: H[b, a] = max(v, H[b, a]); I[b, a] = j if py[b] < .5 * (w[0, j] + w[2, j] + w[0, k] - w[2, k]) else k; U[b, a] = (1 - g) * U[b, a] + g * (py[b] - m) / h
    return H, I, U
@nb.njit(parallel=True, fastmath=True)
def shade(H, px, K, far):     # how much of the lamp gets to a place: along the way to it, how far it lies under what stands there
    n, m = H.shape; o = np.empty((n, m), np.float32); L = np.hypot(K[0], K[1]); dx, dy, up = K[0] / L, K[1] / L, K[2] / L
    for b in nb.prange(n):
        for a in range(m):
            q = 9.; s = 1.6
            while s < far:
                i = int(a + dx * s / px + .5); j = int(b + dy * s / px + .5); i = -i - 1 if i < 0 else 2 * m - 1 - i if i >= m else i; j = -j - 1 if j < 0 else 2 * n - 1 - j if j >= n else j; q = min(q, (H[b, a] + s * up - H[j, i]) / (.07 * s + .5)); s *= 1.13
            o[b, a] = min(max(q * .5 + .5, 0.), 1.)
    return o
def seam(dd, um, idn):     # how far a place lies from the disc in which its cell ends: across the cell in steps, each some 3.4 um broad, its foot along the cell (sets/ht_skin.js, STEPS, draws the same)
    f = um / 3.4; i = np.floor(f); f = f - i; k = np.floor(idn * 7.) * .731; h = lambda j: 3.4 * np.floor((np.sin(j * 12.9898 + k) * 43758.5453 % 1) * 2.99) - 3.4; o, p = h(i), np.where(f < .5, h(i - 1), h(i + 1)); d = dd + o; away = np.where(f < .5, f, 1 - f) * 3.4; run = np.maximum(np.maximum(-dd - np.maximum(o, p), dd + np.minimum(o, p)), 0); return np.minimum(np.abs(d), np.hypot(away, run))
def paint(tone, u, x, y, dd, mm, kind, idn, um, pair, one):     # what each place is made of, no light in it
    n = len(x); t9 = np.maximum(tone, 0); warm = ((t9 * .37) % 1)[:, None]; col = np.array([.400, .082, .066]) * warm + np.array([.310, .058, .072]) * (1 - warm); col = col * (.74 + .44 * ((t9 * .073) % 1))[:, None]
    ang = u * 13; col *= (1 + .16 * fbm(np.c_[ang * 1.1 + idn * 31, x * .03, idn].astype(D8), 5, 1) + .10 * fbm(np.c_[ang * 3. + idn * 9, x * .04, idn].astype(D8), 6, 1))[:, None]
    nu = (1 - ss(np.hypot(mm / 8.6, (u - .05) / .36), .62, 1.08)) * one; col += (np.array([.520, .300, .350]) - col) * (nu * .60)[:, None]; col *= (1 - .70 * (1 - ss(seam(dd, um, pair), .6, 3.4)))[:, None]
    cap, art, vein = (np.abs(kind - k) < .5 for k in (-1, -2, -3)); red = ss(np.sin(x / 1.31 + 3 * np.sin(x / 31.)), .1, .9)[:, None]; col[cap] = (np.array([.560, .270, .220]) * (1 - .30 * red) + np.array([.46, .060, .050]) * .30 * red)[cap]
    ring = (.94 + .10 * np.sin(x / 4.9 + 3 * np.sin(x / 13.) + 3 * u))[:, None]; col[art] = (np.array([.620, .285, .225]) * ring)[art]; col[vein] = (np.array([.300, .080, .150]) * (.9 + .1 * ring))[vein]; return col
def picture():
    n, m = NR * SS, CO * SS; pxs, pys = (np.arange(m) + .5) / m * 2 * MX - MX, (np.arange(n) + .5) / n * 2 * MY - MY; st = pxs[1] - pxs[0]; SR = np.concatenate([np.full(R.N, R.r) for R in R3]); SJ = np.concatenate([np.arange(R.N) for R in R3]); NEXT = np.array([i + 1 if i + 1 < len(SR) and SR[i + 1] == SR[i] else -1 for i in range(len(SR))]); C = lambda q: np.concatenate([getattr(R, q) for R in R3]); CY, CZ, RY_, RZ, ONE = (C(q) for q in ('cy', 'cz', 'hw', 'hz', 'ONE'))
    mine = (SR == 0) & ((SJ == J0) | (SJ == J0 + 1)); PW = np.where(mine[:, None], 2.3 - .3 * (1 - ss(np.abs(xs), 56, 96))[None], 2.3); H, I, U = from_above(pxs, pys, CY, CZ, RY_, RZ, ONE, RX, PW, NEXT); PX, PY = np.meshgrid(pxs, pys); H += .85 * np.asarray(fbm(np.stack([PX.ravel() / 44, PY.ravel() / 11, H.ravel() / 11.], 1).astype(D8), 5, 2)).reshape(n, m).astype(F)
    KIND, RUN = np.full((n, m), 9., F), PX.astype(F)
    for R_, kind, c in [(RC * 1.05, -1., c) for j, c in CAPS] + [(R_, -2. if a else -3., c) for R_, a, c in BIG]:     # (the vessels, laid over it)
        c = spline(c, max(8, int(len(c) * 4))); a0, a1 = np.searchsorted(pxs, [c[:, 0].min(), c[:, 0].max()]); xx = pxs[a0:a1]
        if len(xx) < 4: continue
        yy, zz = np.interp(xx, c[:, 0], c[:, 1]), np.interp(xx, c[:, 0], c[:, 2]); sl = np.sqrt(1 + np.gradient(yy, xx) ** 2); rr = R_ * sl
        for i in range(int(np.ceil(2.4 * R_ / st)) + 1):
            for s_ in (-1, 1):
                b = np.round((yy + MY) / st - .5).astype(int) + s_ * i; ok = (b >= 0) & (b < n); a = np.arange(a0, a1)[ok]; b = b[ok]; d = (pys[b] - yy[ok]) / rr[ok]; k = np.abs(d) < 1; a, b, d = a[k], b[k], d[k]; z = zz[ok][k] + R_ * np.sqrt(1 - d * d); up = z > H[b, a]; H[b[up], a[up]] = z[up]; KIND[b[up], a[up]] = kind; U[b[up], a[up]] = d[up]
    say('seen from above'); LOW_ = -160.; soft = np.maximum(H, LOW_); grd = lambda A: (lambda g: norm(np.stack([-g[1], -g[0], np.ones_like(A)], -1)))(np.gradient(A, st)); N0, N1_ = grd(mir(soft, .8 / st)), grd(mir(soft, 11. / st)); K = norm(np.array([-.39, .82, .85]))
    op = np.ones_like(H)
    for s, k in ((2.2, .16), (5., .26), (12., .42), (30., .50), (62., .42)): op *= np.exp(-k * np.maximum(mir(soft, s / st) - soft, 0) / s)     # (how open a place lies: under how much of what is round it, near and far)
    turned = np.clip((.40 + .60 * np.clip(N0 @ K, 0, 1)) / (.40 + .60 * np.clip(N1_ @ K, 0, 1)), .55, 1.35); TOPZ = nd.zoom(mir(nd.maximum_filter(mir(soft, 3.)[::8, ::8], 25, mode='reflect'), 40. / st / 8.), 8, order=1, grid_mode=True, mode='reflect')[:n, :m]; dep = np.clip(TOPZ - H, 0, None); say('open', op.mean().round(3), np.percentile(op, [2, 20, 50, 80]).round(2), 'under the highest', np.percentile(dep, [20, 50, 80, 98]).round(0))
    A = np.zeros((n, m, 3), F); W9 = np.zeros((n, m), F)
    for a in range(0, n, 256):
        s = slice(a, a + 256); i = np.maximum(I[s].ravel(), 0); px, py = PX[s].ravel(), PY[s].ravel(); r_, j_ = SR[i], SJ[i]; k = (E3[r_, j_] < px[:, None]).sum(1) - 1; e0, e1 = E3[r_, j_, k], E3[r_, j_, k + 1]; dd = np.where(px - e0 < e1 - px, px - e0, px - e1); tone = np.where(I[s].ravel() < 0, 9, TO3[r_, j_, k]); mm = px - NU3[r_, j_, k]; mm = np.where(TW3[r_, j_, k] > 0, np.abs(mm) - TW3[r_, j_, k], mm); kind = KIND[s].ravel(); u = U[s].ravel(); left = px - e0 < e1 - px; past = TO3[r_, j_, np.clip(k + np.where(left, -1, 1), 0, E3.shape[2] - 1)]
        ix_ = np.clip(((px + RX) / ST + .5).astype(int), 0, M - 1); c = paint(tone, u, px, py, np.where(kind < 0, 900, dd), np.where(r_ > 0, 900, mm), kind, tone * 1.7, py - CY[i, ix_], tone + past, ss(np.maximum(ONE[i, ix_], np.where(i > 0, ONE[i - 1, ix_] * (SR[i - 1] == r_), 0)), .75, .97) + 0. * mm); d = dep[s].ravel()[:, None]
        c = c + (np.array([.56, .30, .25]) - c) * (.16 * ss(d, 12, 26) * (1 - ss(d, 34, 62))) * (kind[:, None] > 0)     # (the thin pale skin of a strand, seen where its back turns down into the cleft)
        c *= 1 - ss(d, 22, 105) * (1 - np.array([.42, .33, .37])); o = .05 + .95 * op[s].ravel()[:, None]; c = c * o / (1 - .8 * c * (1 - o)); A[s] = (c * turned[s].ravel()[:, None]).reshape(-1, m, 3)     # (light goes from wall to wall in a cleft, redder each time)
    HIGH = np.maximum(H, LOW_); q = (n // hy, m // hx); HIGH = mir(HIGH, 4.5 / st).reshape(hy, q[0], hx, q[1]).mean((1, 3)); say('how high, softened', HIGH.shape, HIGH.min().round(1), HIGH.max().round(1)); return A.reshape(NR, SS, CO, SS, 3).mean((1, 3)), HIGH
hx, hy = 640, 448
A, HIGH = picture()
say('the picture', A.shape, 'mean', A.mean((0, 1)).round(4), 'the lightest', np.percentile(A, 99.5, (0, 1)).round(3))
im = Image.fromarray((np.sqrt(np.clip(A, 0, 1)) * 255 + .5).astype(np.uint8)); im.save(WORK + '/ht_net/deep.png'); np.save(WORK + '/ht_net/high.npy', HIGH); b = io.BytesIO(); im.save(b, 'webp', quality=80, method=6)
if '--picture' in sys.argv: raise SystemExit
# ----------------------------------------------- the middle piece as a body --
@nb.njit(parallel=True, fastmath=True)
def threads(CY, CZ, RY, RZ, PW, y, z, PQ, ONE):
    n, NX = CY.shape; D = np.empty((NX, len(y), len(z)), np.float32); I = np.empty((NX, len(y), len(z)), np.int16)
    for a in nb.prange(NX):
        L = np.empty(n, np.int64)
        for b in range(len(y)):
            q_ = 0
            for i in range(n):
                if abs(y[b] - CY[i, a]) < 36.: L[q_] = i; q_ += 1
            for c in range(len(z)):
                m = 60.; k = 0
                for u_ in range(q_):
                    i = L[u_]; e = PW[i, a]; p = ((abs(y[b] - CY[i, a]) / RY[i, a]) ** e + (abs(z[c] - CZ[i, a]) / RZ[i, a]) ** e) ** (1 / e); d = (p - 1) * min(RY[i, a], RZ[i, a])
                    if d < m: m = d; k = i
                o = m
                for q in (k, k - 1):      # (where the two threads of a cell are one: one body in place of two)
                    if q < 0 or PQ[q] < 0 or ONE[q, a] <= 0: continue
                    j = PQ[q]; lo = CY[q, a] - RY[q, a]; hi = CY[j, a] + RY[j, a]; h = .5 * (hi - lo); zc = .5 * (CZ[q, a] + CZ[j, a]); rz = .5 * (RZ[q, a] + RZ[j, a]); e = PW[q, a]; p = ((abs(y[b] - .5 * (lo + hi)) / h) ** e + (abs(z[c] - zc) / rz) ** e) ** (1 / e); d = (p - 1) * min(h, rz); g = ONE[q, a]; o = min(o, m * (1 - g) + g * min(m, d))
                D[a, b, c] = o; I[a, b, c] = k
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
def fewer(m, A, tol, count, one):     # (fewer triangles the further they lie from our own cell)
    r = np.maximum(np.hypot(m.pos[:, 0] + 20, m.pos[:, 1] * 1.3), 1e-9)[:, None]; k = A * np.log1p(r / A) / r; Q = (m.pos * k).astype(F); e = float(np.ptp(Q, 0).max()); o = np.zeros(m.idx.size, np.uint32)
    q = simplify_attr(o, m.idx.astype(np.uint32).ravel(), Q, np.c_[m.nrm, one], [.12 * tol / e * 40] * 3 + [12 * tol / e], 3 * count, tol / e); return tidy(Mesh(m.pos, o[:q].reshape(-1, 3).astype(np.int64), m.nrm))
def shown(m, sc, rays):     # (what can be seen from outside, in whole patches: single hidden specks would leave ragged edges that never grow coarser)
    k = Mesh(m.pos, m.idx, m.nrm, i=np.arange(len(m.pos))); on = np.zeros(len(m.pos), bool); on[seen(k, sc, rays).at['i'].astype(np.int64)] = True
    for way, times in ((1, 7), (0, 4)):
        for _ in range(times): w = on[m.idx].any(1) if way else ~on[m.idx].all(1); on[m.idx[w].ravel()] = bool(way)
    return pieces(tidy(Mesh(m.pos, m.idx[on[m.idx].all(1)], m.nrm)), 60)
def zone(X, Y, H, inner, count):     # a piece of the net so long and broad, H fine; inner: what another piece holds is left out
    x, y, z = np.arange(-X, X + .1, H), np.arange(-Y, Y + .1, H), np.arange(Z0, Z1 + .1, H); lo = np.array([-X, -Y, Z0]); say('grid', len(x), len(y), len(z))
    sel = [(R, j) for R in R3 for j in range(R.N) if np.abs(R.cy[j][abs(xs) < X + 20]).min() < Y + 40]; n = len(sel); f_ = lambda q: np.stack([np.interp(x, xs, getattr(R, q)[j]) for R, j in sel]); CY, CZ, WY, WZ, ONE = (f_(q) for q in ('cy', 'cz', 'hw', 'hz', 'ONE')); SR = np.array([R.r for R, j in sel]); SJ = np.array([j for R, j in sel])
    PQ = np.array([i + 1 if i + 1 < n and SR[i + 1] == SR[i] and SJ[i + 1] == SJ[i] + 1 else -1 for i in range(n)]); mine = (SR == 0) & ((SJ == J0) | (SJ == J0 + 1))
    PW = np.where(mine[:, None], 2.3 - .3 * (1 - ss(np.abs(x), 56, 96))[None], 2.3)     # (nearly round, a little squared: they are pressed together; our own as its inside was made)
    D, I = threads(CY, CZ, WY, WZ, PW, y, z, PQ, ONE); say('threads drawn')
    YZ = np.stack(np.meshgrid(y, z, indexing='ij'), -1).reshape(-1, 2)
    for a in range(0, len(x), 48):     # never quite round: long soft furrows
        b = min(a + 48, len(x)); Q = np.empty(((b - a) * len(YZ), 3)); Q[:, 0] = np.repeat(x[a:b], len(YZ)); Q[:, 1:] = np.tile(YZ, (b - a, 1)); D[a:b] += (.85 * fbm(Q / np.array([44, 11, 11]), 5, 2)).reshape(b - a, len(y), len(z))
    def press(P, r, k):     # a groove for a vessel
        a = np.maximum(np.floor((P.min(0) - r - k - 3 - lo) / H).astype(int), 0); b = np.minimum(np.ceil((P.max(0) + r + k + 3 - lo) / H).astype(int) + 1, D.shape)
        if (b <= a).any(): return
        s = tuple(slice(*t) for t in zip(a, b)); G = np.stack(np.meshgrid(x[s[0]], y[s[1]], z[s[2]], indexing='ij'), -1); e = -caps(G.reshape(-1, 3), P.astype(D8), r).reshape(G.shape[:3]).astype(F); h = np.maximum(k - abs(D[s] - e), 0) / k; D[s] = np.maximum(D[s], e) + h * h * k * .25
    for j, c in CAPS:
        c = c[(abs(c[:, 0]) < X + 20) & (abs(c[:, 1]) < Y + 20)]
        for a in range(0, len(c) - 1, 12): press(c[a:a + 13], RC + .35, 1.6)
    D = nd.gaussian_filter(D, .55)
    v, f, _, _ = measure.marching_cubes(np.pad(D, 1, constant_values=5.), 0.); v = (v - 1) * H + lo; c = v[f].mean(1); f = f[(np.abs(c[:, 0]) < X - 2) & (np.abs(c[:, 1]) < Y - 2) & (c[:, 2] > Z0 + 2)]; v = v.astype(F)
    def slope(v): g = lambda k: nd.map_coordinates(D, ((v + np.eye(3)[k] * 1.2 - lo) / H).T, order=1, mode='nearest') - nd.map_coordinates(D, ((v - np.eye(3)[k] * 1.2 - lo) / H).T, order=1, mode='nearest'); return norm(np.stack([g(k) for k in range(3)], 1)).astype(F)
    if inner: c = v[f].mean(1); f = f[(np.abs(c[:, 0]) > inner[0] - 1.5 * H) | (np.abs(c[:, 1]) > inner[1] - 1.5 * H)]
    cel = right(tidy(Mesh(v, f, slope(v)))); say('skin', cel.tris)
    cel = tidy(Mesh(cel.pos, cel.idx[cel.nrm[cel.idx].mean(1)[:, 2] > -.4], cel.nrm)); g = 1.9 * max(X, Y); cel = shown(cel, Scene([cel, Mesh(np.array([[-g, -g, Z0], [g, -g, Z0], [g, g, Z0], [-g, g, Z0]], F), np.array([[0, 1, 2], [0, 2, 3]]))]), 24 if QUICK else 40); say('seen', cel.tris)
    i9 = tuple(np.clip(np.round((cel.pos - lo) / H).astype(int), 0, np.array(D.shape) - 1).T); h9 = I[i9].astype(np.int64); joined = np.maximum(ONE[h9, i9[0]], np.where((h9 > 0) & (PQ[h9 - 1] == h9), ONE[h9 - 1, i9[0]], 0)).astype(F)
    cel = fewer(cel, 110., 1.05 if H > 2 else .40, count, joined); cel.nrm = slope(cel.pos); say('thinned', cel.tris, len(cel.pos))
    v, f, N = cel.pos.astype(D8), cel.idx, cel.nrm
    def mid(h, ix):     # where two are one, the middle and the half breadth of both together
        yc, zc, ry, rz = CY[h, ix].copy(), CZ[h, ix].copy(), WY[h, ix].copy(), WZ[h, ix].copy()
        for q, ok in ((h, PQ[h] >= 0), (h - 1, (h > 0) & (PQ[h - 1] == h))): q = np.maximum(q, 0); j = np.minimum(q + 1, n - 1); g = np.where(ok, ONE[q, ix], 0.); a, b = CY[q, ix] - WY[q, ix], CY[j, ix] + WY[j, ix]; yc = yc * (1 - g) + .5 * (a + b) * g; ry = ry * (1 - g) + .5 * (b - a) * g; zc = zc * (1 - g) + .5 * (CZ[q, ix] + CZ[j, ix]) * g
        return yc, zc, ry, rz
    c = v[f].mean(1); ii = tuple(np.clip(np.round((c - lo) / H).astype(int), 0, np.array(D.shape) - 1).T); ch = I[ii].astype(np.int64); r_, j_ = SR[ch], SJ[ch]; kc = (E3[r_, j_] < c[:, :1]).sum(1) - 1; half = (c[:, 0] > .5 * (E3[r_, j_, kc] + E3[r_, j_, kc + 1])).astype(np.int64)
    tag_ = (ch * 1000 + kc) * 4 + half; uq, inv = np.unique((f.astype(np.int64) * 10 ** 9 + tag_[:, None]).ravel(), return_inverse=True); f = inv.reshape(-1, 3); vi, tg = uq // 10 ** 9, uq % 10 ** 9; v, N = v[vi], N[vi]
    ix = np.clip(np.round((v[:, 0] + X) / H).astype(int), 0, len(x) - 1); h_ = (tg // 4) // 1000; k_ = (tg // 4) % 1000; hf = tg % 4; r_, j_ = SR[h_], SJ[h_]; dd = v[:, 0] - np.where(hf == 1, E3[r_, j_, k_ + 1], E3[r_, j_, k_]); mm = v[:, 0] - NU3[r_, j_, k_]; mm = np.where(TW3[r_, j_, k_] > 0, np.abs(mm) - TW3[r_, j_, k_], mm)
    tone = TO3[r_, j_, k_]; past = TO3[r_, j_, np.clip(k_ + np.where(hf == 1, 1, -1), 0, None)]; past = np.where(hf == 1, -1., 1.) * (1 + past); yc, zc, ry, rz = mid(h_, ix); uu, ww = (v[:, 1] - yc) / ry, (v[:, 2] - zc) / rz
    return Mesh(v.astype(F), f, N.astype(F), sx=v[:, 0], dd=np.clip(dd, -900, 900), mm=np.clip(mm, -900, 900), id=tone, past=past, uu=np.clip(uu, -1.2, 1.2), ww=np.clip(ww, -1.2, 1.2))
cel = zone(X, Y, 4., None, 60000) if QUICK else join([zone(330., 230., 1.8, None, 36000), zone(X, Y, 2.8, (330., 230.), 46000)])
tubes = []
for j, c in CAPS:
    c = c[(abs(c[:, 0]) < X) & (abs(c[:, 1]) < Y)]
    if len(c) < 5: continue
    r9 = np.hypot(c[:, 0], c[:, 1]); keep = [0]
    for i in range(1, len(c)):
        if c[i, 0] - c[keep[-1], 0] >= np.clip(6 + .022 * r9[i], 6, 24) or i == len(c) - 1: keep.append(i)
    d = c[keep]; m = tube(d, RC * (1 + .08 * np.sin(d[:, 0] / 23. + j)), 8 if r9.min() < 200 else 6, caps=False); m.set(run=np.repeat(d[:, 0], len(m.pos) // len(d))); tubes.append(right(m))
for R_, art, c in BIG:
    c = c[(abs(c[:, 0]) < X) & (abs(c[:, 1]) < Y)][::5]
    if len(c) > 4: m = tube(c, R_ * (1 + .05 * np.sin(c[:, 0] / 41.)), 14, caps=False); m.set(run=np.repeat(c[:, 0], len(m.pos) // len(c))); m.R_ = -2. if art else -3.; tubes.append(right(m))
for m in tubes: m.set(kind_=np.full(len(m.pos), getattr(m, 'R_', -1.)))
ves = join(tubes); g = 1.9 * max(X, Y); box = Mesh(np.array([[-g, -g, Z0], [g, -g, Z0], [g, g, Z0], [-g, g, Z0]], F), np.array([[0, 1, 2], [0, 2, 3]])); say('vessels', ves.tris)
ves = seen(ves, Scene([cel, ves, box]), 24 if QUICK else 40); say('of them seen', ves.tris); n9 = len(ves.pos); ves.at = dict(sx=ves.at['run'], dd=np.zeros(n9, F), mm=np.zeros(n9, F), id=ves.at['kind_'].astype(F), past=np.zeros(n9, F), uu=np.zeros(n9, F), ww=np.zeros(n9, F))
fl = Mesh(np.array([[-X, -Y, Z0 + 3], [X, -Y, Z0 + 3], [X, Y, Z0 + 3], [-X, Y, Z0 + 3]], F), np.array([[0, 1, 2], [0, 2, 3]])); fl.set(**{k: float(q) for k, q in dict(sx=0, dd=900, mm=900, id=9, past=1, uu=0, ww=.5).items()})     # (what one sees through the last of the gaps: dark meat)
al = join([cel, ves, fl]); K = norm(np.array([-.62, .66, .58], F)); bake(al, Scene([al, box]), K, rays=48 if QUICK else 128, reach=26., soft=.10, thick=4., eps=.3); even(al, 'ao', 1); even(al, 'key', 1); al.at['ao'][-4:] = .25; al.at['key'][-4:] = .1; up = al.nrm[:, 2] > .5
say('corners', len(al.pos), 'triangles', al.tris, 'of them vessels', ves.tris, 'open, on top', al.at['ao'][up].mean(), 'lit', al.at['key'][up].mean(), 'own', int((al.at['id'] == 66).sum()))
# ------------------------------------------------------------------- the file --
al = cache_order(al); Q = .04; a = al.at; s16 = lambda V_: np.clip(np.round(V_), -32767, 32767).astype(np.int64); steps = lambda V_: ((np.diff(V_, axis=0, prepend=0) + 32768) % 65536 - 32768).astype(np.int16).T.ravel(); step8 = lambda V_: (np.diff(V_, axis=0, prepend=0) % 256).astype(np.uint8).T.ravel()     # (a column at a time, each number as its step from the last)
X9 = np.round(al.pos[:, 0] / Q).astype(np.int64); S = np.c_[np.round(a['sx'] / Q) - X9, X9 - np.round(a['dd'] / Q), X9 - np.round(a['mm'] / Q), np.round(a['id'])].astype(np.int64);     # (sets/ht_net.js puts them together again; whole numbers of 16 bits that go round)
N8 = np.clip(np.round(np.c_[al.nrm * 127, a['past']]), -127, 127).astype(np.int64); B8 = np.clip(np.round(np.c_[a['uu'] / 2.5 + .5, a['ww'] / 2.5 + .5, a['ao'], a['key']] * 255), 0, 255).astype(np.int64); ix = al.idx.ravel(); hi = np.maximum.accumulate(np.r_[-1, ix[:-1]]) + 1 - ix; HI = np.clip(np.round((HIGH + 160) * 1.35), 0, 255).astype(np.int64)
film(data_file(__file__, 'ht_net'), arrays={'p': steps(s16(al.pos / Q)), 's': steps(S), 'n': step8(N8), 'b': step8(B8), 'i': hi.astype(np.uint32), 'high': (np.diff(HI, axis=1, prepend=0) % 256).astype(np.uint8).ravel()},
     images={'deep': b.getvalue()}, meta={'q': Q, 'corners': len(al.pos), 'tris': al.tris, 'mean': [float(v) for v in A.mean((0, 1))], 'tile': [MX, MY], 'size': [X, Y], 'high': [hx, hy, 160, 1.35], 'body': [BX, BY]})
