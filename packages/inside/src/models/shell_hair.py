# The two heads' hair, cut as a sculptor cuts it: locks laid over each other as relief on the skull, each with its own rounded back and combed grooves. Hers is drawn back into a low knot, his is
# cropped short. Everything here is our own numbers. A height (metres) for each point of the skull, whose places come from the head's bone in the unposed head.
import numpy as np, numba as nb
nz = lambda a: a / np.maximum(np.linalg.norm(a, axis=-1, keepdims=True), 1e-12)
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1))
MID = dict(w=[0, .070, .002], m=[0, .074, .006])   # (the cranium's middle, from the head's bone)
LINE = dict(   # the hairline, seen from that middle: degrees round from the front, degrees up
    w=[(0, 21), (14, 21), (30, 21), (44, 18.5), (54, 12), (62, 3), (69, -8), (72, -13), (76, -13), (82, -12), (92, -12), (100, -16), (108, -27), (119, -42), (140, -50), (180, -51)],
    m=[(0, 27), (14, 28), (28, 31), (38, 32), (47, 26), (56, 13), (63, 1), (68, -13), (73, -21), (77, -16), (82, -12), (93, -12), (101, -17), (109, -29), (121, -43), (146, -50), (180, -51)])


def ear(k, p): x = abs(p[:, 0]); w = dict(w=.0755, m=.0800)[k]; return sm(w, w + .0035, x) * (1 - sm(*dict(w=(.053, .060), m=(.047, .056))[k], p[:, 1]))   # (what stands out there is the ear: no hair on it)
def seen(k, p): d = p - MID[k]; r = np.linalg.norm(d, axis=1); return d / r[:, None], r
def edge(k):   # the hairline as places on the unit sphere, all the way round, a point every half degree
    from scipy.interpolate import PchipInterpolator as P
    q = np.array(LINE[k], float); a = np.linspace(-180, 180, 1441); f = P(q[:, 0], q[:, 1])(abs(a)); a, f = np.radians(a), np.radians(f); return np.stack([np.sin(a) * np.cos(f), np.sin(f), np.cos(a) * np.cos(f)], 1), P(q[:, 0], q[:, 1])
@nb.njit(parallel=False, cache=True)
def _soft(P, L, e):
    o = np.empty(len(P)); g = -.5 / (e * e)
    for i in range(len(P)):
        s = 0.
        for j in range(len(L)): s += np.exp(((P[i, 0] - L[j, 0]) ** 2 + (P[i, 1] - L[j, 1]) ** 2 + (P[i, 2] - L[j, 2]) ** 2) * g) * L[j, 3]
        o[i] = e * np.sqrt(max(0., -2 * np.log(max(s, 1e-300) / (2.5066 * e))))
    return o
def deep(k, p, e=.16):   # the same without the ridge where two stretches of the line are equally far: for whatever swells from the line inwards
    d, r = seen(k, p); L = edge(k)[0][::6]; w = np.linalg.norm(np.roll(L, -1, 0) - np.roll(L, 1, 0), axis=1) / 2; return _soft(d, np.c_[L, w], e) * r
def inside(k, p):   # metres behind the hairline (under nought: on the face, the ears, the neck)
    from scipy.spatial import cKDTree
    d, r = seen(k, p); L, f = edge(k); a = np.degrees(np.arctan2(abs(d[:, 0]), d[:, 2])); e = np.degrees(np.arcsin(np.clip(d[:, 1], -1, 1))); return cKDTree(L).query(d)[0] * r * np.where(e > f(a), 1, -1)


def plane(d, K, S):   # the sphere without K laid flat (it keeps angles): S in the middle, straight lines from it are the ways of the combed hair, all ending in K. Gives angle, log of the way, and metres a unit is on a unit sphere
    K, S = nz(np.array(K, float)), nz(np.array(S, float)); u = nz(np.cross([0, 1, 0], K)) if abs(K[1]) < .99 else np.array([1., 0, 0]); w = np.cross(K, u); pr = lambda q: (q @ u + 1j * (q @ w)) / np.maximum(1 - q @ K, 1e-6)
    z, s = pr(d), pr(S[None])[0]; y = z - s; e = np.array([0, 1., 0]); up = pr(nz(S + .02 * nz(e - S * (S @ e)))[None])[0] - s; y = y / up * abs(up); return np.angle(y), np.log(np.abs(y) + 1e-9), (1 - d @ K) * np.abs(y)


@nb.njit(cache=True)
def locks(th, ro, sc, h, L, out, who):
    """Each lock: middle, first, last, half width, height, wave, its pace, its phase, tilt, grooves, their depth, their phase, tip in, tip out, drift, sits. th, ro: a point's angle and log of the way."""
    for j in range(L.shape[0]):
        m, a, b, w, H, A, kk, ph, ti, n, g, gp, t0, t1, dr, sit = L[j]
        for i in range(th.shape[0]):
            r = ro[i]
            if r < a or r > b: continue
            x = th[i] - m - A * np.sin(kk * r + ph) - dr * (r - a); x = (x + np.pi) % (2 * np.pi) - np.pi; e = min(1., (r - a) / t0, (b - r) / t1); e = max(e, 0.); W = w * np.sqrt(e * (2 - e)); e = e * e * (3 - 2 * e)
            if W <= 0 or abs(x) >= W: continue
            t = x / W; bump = 1 - abs(t) ** 2.6; c = np.cos(np.pi * n * t + gp + .7 * np.sin(1.7 * r * kk + ph)); q = sit * min(1., 2.6 * bump) + H * (bump ** .75 * (1 + ti * t)) * (.35 + .65 * e) - g * (.5 - .5 * c) ** 2.2 * min(1., 3 * bump) * min(1., 2 * e) * (.65 + .35 * np.sin(3.1 * r + 5 * ph))
            if q > out[i]: out[i] = q; who[i] = j
@nb.njit(cache=True)
def tufts(P, T, out, who):
    """Short locks: root's place and its two ways on the unit sphere (along, across), length, half width, bend, height, grooves, depth, phase, sits, tilt."""
    for j in range(T.shape[0]):
        r0, r1, r2, a0, a1, a2, b0, b1, b2, L, w, k, H, n, g, ph, sit, ti = T[j]; R2 = (L * 1.35 + w) ** 2
        for i in range(P.shape[0]):
            x, y, z = P[i, 0] - r0, P[i, 1] - r1, P[i, 2] - r2
            if x * x + y * y + z * z > R2: continue
            u = (x * a0 + y * a1 + z * a2) / L
            if u < -.25 or u > 1: continue
            v = x * b0 + y * b1 + z * b2 - k * L * u * u; q = (u + .25) / 1.25; e = np.sqrt(max(0., 1 - max(0., (q - .52) / .48) ** 2.2)) * min(1., q / .18); W = w * e
            if W <= 0 or abs(v) >= W: continue
            t = v / W; bump = 1 - abs(t) ** 2.4; c = np.cos(np.pi * n * t * (.55 + .45 * e) + ph); s = sit * min(1., 2.6 * bump) + H * bump ** .7 * (.35 + .75 * q) * (1 + ti * t) - g * (.5 - .5 * c) ** 2 * min(1., 3 * bump) * min(1., 3 * q)
            if s > out[i]: out[i] = s; who[i] = j


KNOT = [0, -.60, -.80]   # her knot, seen from the middle
def hers(p, seed=4):
    d, r = seen('w', p); far = inside('w', p); th, ro, sc = plane(d, KNOT, [0, -.30, .95]); rg = np.random.default_rng(seed); L = []; end = 4.2
    # what lies where: the log of the way at the hairline, for each angle
    hl = np.linspace(-np.pi, np.pi, 181); near = abs(far) < .004; ha = np.array([np.median(ro[near & (abs((th - a + np.pi) % (2 * np.pi) - np.pi) < .10)]) if (near & (abs((th - a + np.pi) % (2 * np.pi) - np.pi) < .10)).any() else np.nan for a in hl]); ok = ~np.isnan(ha); ha = np.interp(hl, hl[ok], ha[ok]); at = lambda a: np.interp((a + np.pi) % (2 * np.pi) - np.pi, hl, ha)
    def add(n, W, H, G, sit, first, last, long=None, gr=(3, 6)):
        for i in range(n):
            m = -np.pi + 2 * np.pi * (i + .5 + rg.uniform(-.38, .38)) / n; a = at(m) + rg.uniform(*first); b = a + rg.uniform(*long) if long else end + rg.uniform(*last); w = W * rg.uniform(.65, 1.45); wav = .085 * np.cos(m) ** 2 + .030
            L.append([m, a, b, w, H * rg.uniform(.7, 1.3), wav * rg.uniform(.7, 1.3), rg.uniform(3.0, 3.6), m * 1.5 + rg.normal(0, .35), rg.choice([-1, 1]) * rg.uniform(.2, .6), rg.integers(*gr), G * rg.uniform(.6, 1.4), rg.uniform(0, 6.283), rg.uniform(.35, 1.1), .5, rg.uniform(-.04, .04), sit + rg.uniform(0, .0014)])
    add(15, .40, .0078, .0017, .0, (-.10, .16), (-.4, .2), None, (3, 5)); add(12, .20, .0070, .0013, .0016, (.0, .7), (-.4, .2), None, (2, 4)); add(9, .085, .0046, .0008, .0034, (.05, 1.2), (0, 0), (1.2, 2.6), (1, 3))   # (few and large, as one cuts them: three layers of masses, each combed the same way)
    # a few that left the comb's lines, at the temples and over the nape: they lie across the others and find their own way to the knot
    for side in (-1, 1):
        for lo, hi, n in ((1.05, 1.95, 3), (2.45, 3.05, 2)):
            for i in range(n):
                m = side * (lo + (hi - lo) * (i + rg.uniform(.1, .9)) / n); a = at(m) + rg.uniform(-.06, .45); L.append([m, a, a + rg.uniform(1.0, 2.3), rg.uniform(.016, .030), rg.uniform(.0016, .0026), rg.uniform(.02, .05), rg.uniform(2.2, 3.4), rg.uniform(0, 6.283), rg.uniform(-.5, .5), rg.integers(1, 3), rg.uniform(.0003, .0006), rg.uniform(0, 6.283), rg.uniform(.25, .6), .7, side * rg.choice([-1, 1], p=[.7, .3]) * rg.uniform(.07, .19), rg.uniform(.0034, .0048)])
    out = np.full(len(p), .0006); who = np.full(len(p), -1); locks(th, ro, sc, None, np.array(L, float), out, who)
    fine = .00012 * np.sin(th * 150 + 3 * np.sin(ro * 2.3 + th * 5)) + .00006 * np.sin(th * 281 + 2 * np.sin(ro * 3.1 - th * 9)); front = sm(.55, .9, d[:, 2])
    # the line itself: no step and no teeth. Hair lifts off the brow as a soft swell a thumb wide, and the cut deepens from a breath at the line to its full depth behind it; how fast changes from lock to lock
    slow = 1 + .35 * np.sin(th * 5 + .6) + .25 * np.sin(th * 11 + 2); e = sm(.0005, .015, far * slow); cut = sm(.0015, .024, far * slow); dp = deep('w', p); vol = .0078 * (1 - np.exp(-np.minimum(dp, np.maximum(far, 0) * 1.5) / .021)) + .0046 * sm(.018, .080, dp)
    h = np.where(far > .0002, e * vol + cut * np.maximum(out, 0) + e * .0006 * (1 - cut) * (.5 + .5 * np.sin(th * 61 + 2 * np.sin(th * 9))) + fine * sm(.001, .010, far), 0); rag = far
    # a few fine strands that would not lie: before the ears and at the nape
    T = []
    for i in range(4):
        s = rg.choice([-1, 1]) if i < 3 else (-1, 1)[i % 2]; w = 2 if i < 3 else 0; az, el, way = ((rg.uniform(60, 72), rg.uniform(-2, 8), [0, -1, -.12]), (rg.uniform(72, 77), rg.uniform(-14, -8), [0, -1, -.05]), (rg.uniform(126, 176), rg.uniform(-49, -43), [0, -1, .15]))[w]; az, el = np.radians(az), np.radians(el); c = np.array([s * np.sin(az) * np.cos(el), np.sin(el), np.cos(az) * np.cos(el)]); go = nz(np.array(way) - c * (c @ np.array(way))); u = np.cross(c, go)
        T.append([*c, *go, *u, rg.uniform(.16, .34) * (1, 1.1, .8)[w], rg.uniform(.006, .010), s * rg.uniform(.2, .6), rg.uniform(.0004, .0007), 1, .0002, 0, 0, 0])
    o2 = np.zeros(len(p)); tufts(d, np.array(T, float), o2, np.full(len(p), -1)); return (np.maximum(h, 0) + o2 * (1 - sm(.0, .010, rag))), far
def his(p, seed=7):
    d, r = seen('m', p); far = inside('m', p); rg = np.random.default_rng(seed); W = nz(np.array([.10, .80, -.58]))   # (the whorl, on the crown a little to his left)
    # the roots: evenly over the scalp, nearest the whorl last, so that they lie on those before them like tiles
    n = 400; i = np.arange(n) + .5; f = np.arccos(1 - 2 * i / n); a = np.pi * (1 + 5 ** .5) * i; q = np.stack([np.cos(a) * np.sin(f), np.cos(f), np.sin(a) * np.sin(f)], 1); q = nz(q + rg.normal(0, .014, q.shape)); from scipy.spatial import cKDTree; t = cKDTree(d); D, ix = t.query(q); fr = far[ix]; ok = (D < .05) & (fr > -.0015 + .0035 * np.sin(q[:, 0] * 31) * np.sin(q[:, 0] * 13 + q[:, 1] * 17)); q, fr = q[ok], fr[ok]; o = np.argsort(-np.arccos(np.clip(q @ W, -1, 1)) + rg.normal(0, .05, len(q))); q, fr = q[o], fr[o]; T = []
    for c, x in zip(q, fr):
        g = np.arccos(np.clip(c @ W, -1, 1)); away = nz(c * (c @ W) - W); az = np.arctan2(abs(c[0]), c[2]); side = np.sign(c[0]) or 1.; fwd = np.array([0, -.15, 1.]); fwd = nz(fwd - c * (fwd @ c)); down = nz(np.array([0, -1., .55]) - c * (np.array([0, -1., .55]) @ c)); back = nz(np.array([-.35 * side, -1., 0.]) - c * (np.array([-.35 * side, -1., 0.]) @ c))
        m = sm(.25, .7, g); front = 1 - sm(.7, 1.2, az); rear = sm(1.7, 2.2, az); go = nz(away * (1 - m * .75) + m * .75 * (front * (fwd + np.array([.30 * np.clip(c[0] * 4 - .25, -1, 1), 0, 0])) + (1 - front - rear) * down + rear * back)); go = nz(go - c * (go @ c)); sw = np.sin(5 * c[0] + 3 * c[1] + 4 * c[2]); an = .20 * sw + rg.normal(0, .10); s = np.cross(c, go); go = go * np.cos(an) + s * np.sin(an); s = np.cross(c, go); big = rg.uniform(0, 1) ** 1.5
        tm = sm(.80, 1.1, az) * (1 - sm(1.75, 2.1, az)) * sm(.45, .15, c[1]); L = (.42 + .20 * big) * (1 - .42 * tm) * (.80 + .20 * sm(0, .025, x)); T.append([*c, *go, *s, L, (.074 + .040 * big) * (1 - .30 * tm), np.sign(np.sin(3 * c[0] - 4 * c[2] + 2 * c[1]) + rg.normal(0, .35)) * rg.uniform(.25, .55), (.0040 + .0024 * big + .0003 * rg.normal()) * (1 - .45 * tm), rg.integers(2, 5), rg.uniform(.0005, .0009), rg.uniform(0, 6.283), rg.uniform(0, .0007) * sm(0, .012, x), rg.uniform(-.45, .45)])
    out = np.full(len(p), .0004); who = np.full(len(p), -1); tufts(d, np.array(T), out, who); az = np.arctan2(abs(d[:, 0]), d[:, 2]); tm = sm(.80, 1.15, az) * (1 - sm(1.8, 2.3, az)) * sm(.55, .1, d[:, 1]); dp = deep('m', p); out = out * (1 - .80 * sm(1.75, 2.3, az) * sm(.05, -.30, d[:, 1]) * (1 - sm(.002, .026, far)))   # (cropped to nothing at the nape)
    from shell_body import WHO; m = np.asarray(p) * WHO['m']['head']['size']; up = nz(np.array([0, .19, -.046])); out = out * (1 - .55 * np.exp(-((m @ up - up @ np.array([0, .084, .10])) / .011) ** 2))   # (quieter along the line where his head is opened, shell_open.py, skull: a rim that runs over every tuft is a torn one)
    vol = (.0052 * (1 - np.exp(-(np.minimum(dp, np.maximum(far, 0) * 1.5) / .0095) ** 1.6)) + .0055 * sm(.02, .07, dp)) * (1 - .45 * tm)
    return np.where((far > .006) | (who >= 0), np.maximum(vol + out * sm(-.012, .006, far), 0) * sm(-.012, -.002, far), 0), far


def strokes(k, p, brow, lids, seed=5):   # brows and lashes: the same cut, small. brow: its line (x, y) for one side, metres from the head's bone; lids: the lines where the lids meet
    d, r = seen(k, p); rg = np.random.default_rng(seed); T = []; from scipy.interpolate import PchipInterpolator as P; from scipy.spatial import cKDTree; tr = cKDTree(p[:, :2][p[:, 2] > .03]); fp = p[p[:, 2] > .03]; q = np.array(brow['at']); f = P(q[:, 0], q[:, 1]); on = lambda x, y: fp[tr.query([x, y])[1]] - MID[k]
    def put(a, b, w, bend, h, n, g, sit):   # from place a to place b
        c = nz(a); go = b - a; L = np.linalg.norm(go) / np.linalg.norm(a); go = nz(go - c * (go @ c)); T.append([*c, *go, *np.cross(c, go), L, w / np.linalg.norm(a), bend, h, n, g, 0, sit, 0])
    for s in (-1, 1):
        for i in range(190):
            u = ((i * .6180339) % 1) ** .95; end = sm(0, .16, u) * (1 - sm(.80, 1, u)); x = q[0, 0] + u * (q[-1, 0] - q[0, 0]) * .97; wd = brow['wide'] * (.75 + .55 * sm(0, .25, u) - .75 * sm(.45, 1, u)); v = rg.uniform(-.85, .75) * wd; m = f(x, 1); a = np.arctan(m) + (1.0 * (1 - sm(0, .35, u)) + .30 - .36 * sm(.3, .8, u)) * (1 if v < .2 * wd else .3) + rg.normal(0, .06); L = rg.uniform(.0055, .0085) * (.65 + .35 * np.sin(np.pi * u)); y = f(x) + v
            put(on(s * x, y), on(s * (x + L * np.cos(a)), y + L * np.sin(a)), rg.uniform(.00032, .00046), -s * rg.uniform(.05, .4), brow['high'] * rg.uniform(.6, 1.) * (.15 + .85 * end), 1, 0., 0)
    n0 = len(T)
    for L in lids:
        L = L[np.argsort(L[:, 0])]; t = np.r_[0, np.cumsum(np.linalg.norm(np.diff(L, axis=0), axis=1))]; mid = L[:, 0].mean(); s = np.sign(mid)
        for i in range(27):
            u = (i + .5 + rg.uniform(-.25, .25)) / 27; g = u if s > 0 else 1 - u; a = np.array([np.interp(u * t[-1], t, L[:, j]) for j in range(3)]); l = (.0018 + .0024 * sm(.1, .75, g)) * rg.uniform(.75, 1.2); out = (u - .5) * 1.1 + s * .15; b = on(a[0] + l * out, a[1] - l); put(on(a[0], a[1] - .0003), b, rg.uniform(.00016, .00023), s * rg.uniform(.0, .3), .00012, 1, 0., .0)
    o1, o2 = np.zeros(len(p)), np.zeros(len(p)); w = np.full(len(p), -1); T = np.array(T, float); tufts(d, T[:n0], o1, w); tufts(d, T[n0:], o2, w); return o1 + o2


def knot(n=(560, 260), seed=3):   # her knot: a twist of hair wound into a flat coil and tucked under itself. Points round an axis (z out of the head), n: round, from the middle out. Metres
    u = np.linspace(0, 2 * np.pi, n[0], endpoint=False); s = np.linspace(0, 1, n[1]); U, V = np.meshgrid(u, s, indexing='ij'); f = V * np.pi * .90; rg = np.random.default_rng(seed)
    turns = 2.15; w = V * turns + U / (2 * np.pi) + .035 * np.sin(2 * U + 1) + .02 * np.sin(5 * U + 9 * V); c = w - np.floor(w); i = np.floor(w)   # (which winding, and where across it)
    ridge = np.clip(1 - abs(2 * c - 1) ** 2.4, 0, 1) ** .6; run = U + 2 * np.pi * i; tw = 3.2 * c + run * 1.15 + .3 * np.sin(run * 1.7 + i); g = 0
    for k, a, p in ((1, .0014, .3), (2.7, .0009, 1.9), (6.1, .0005, .8), (14.3, .00022, 2.2)): g = g + a * (abs(np.sin(np.pi * k * tw + p)) ** .7 - .6)
    R = 1 + .0; h = .0072 * ridge * sm(0, .10, V) + g * (.25 + .75 * ridge) * sm(0, .06, V); lump = 1 + .035 * np.sin(U + .6) + .03 * np.sin(2 * U + 2.1); a, b = .0335 * lump, .0225
    N = np.stack([np.sin(f) * np.cos(U) / a, np.sin(f) * np.sin(U) / a, np.cos(f) / b], -1); N = nz(N); P = np.stack([a * np.sin(f) * np.cos(U), .92 * a * np.sin(f) * np.sin(U), b * np.cos(f)], -1) + N * h[..., None]; j = np.arange(n[0]); F = []
    for t in range(n[1] - 1): F.append(np.stack([j * n[1] + t, ((j + 1) % n[0]) * n[1] + t, ((j + 1) % n[0]) * n[1] + t + 1, j * n[1] + t + 1], 1))
    j2, m = np.arange(n[0]), n[1]; ft = np.concatenate([np.stack([j2 * m + t, (j2 + 1) * m + t, (j2 + 1) * m + t + 1, j2 * m + t + 1], 1) for t in range(m - 1)])[:, ::-1]; U2, V2 = np.meshgrid(np.arange(n[0] + 1) / n[0], s, indexing='ij'); return P.reshape(-1, 3), np.concatenate(F)[:, ::-1], np.stack([U2.ravel(), V2.ravel()], 1), ft   # (its paper has a seam: one column more than the form)
