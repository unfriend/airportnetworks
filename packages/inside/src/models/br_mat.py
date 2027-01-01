"""The packed tissue about the thorn as bodies (the way down the brain: src/notes/br_block.md, "The mat"): thin axons with swellings, dendrites with thorns, sheathed cables, pushed apart from the measured cell until
they lie against its skin, over, under and before it; at some of its thorns a swelling of another cell's axon is pressed on the head.
Dense about the thorn, thinner outwards, where the wall's picture (br_felt.py) goes on with the same ropes. Ours, from the numbers in notes/br_block.md; the measured cell: br_gold.py. Micrometres, block frame.
Run by br_grove.py, which packs it with the cell's farther neighbours."""
from br_felt import *
from br_wall import THORN, SOMA
TILT = np.tan(np.radians(12))   # (the view comes from 12 degrees above)
class Gold:
    def __init__(s):
        z = np.load(os.path.join(os.environ['BR_WORK'], 'gold.npz')); P, R, n = z['P'], z['R'], z['n']; o = np.r_[0, np.cumsum(n)]; s.a, s.c, s.q, s.tr = z['a'], z['c'], z['q'], z['tr']; A, B = [], []
        for i in range(len(n)):
            p, r = P[o[i]:o[i + 1]], R[o[i]:o[i + 1]]
            for a, b, ra, rb in zip(p[:-1], p[1:], r[:-1], r[1:]):
                if min(np.linalg.norm(a - THORN), np.linalg.norm(b - THORN)) > 260: continue
                k = max(2, int(np.linalg.norm(b - a) / .4) + 1); u = np.linspace(0, 1, k, endpoint=False)[:, None]; A.append(a + (b - a) * u); B.append(ra + (rb - ra) * u[:, 0])
        import br_sect as S; at = lambda X, Y: THORN + np.stack([X, Y + S.dip(np.asarray(X, np.float32), np.asarray(Y, np.float32)) * S.s12, S.dip(np.asarray(X, np.float32), np.asarray(Y, np.float32)) * S.c12], 1); n_, r_ = S.curve(S.NECK, S.NECKR, 12); b_ = np.array([[-.05, .42, .46], [.2, .5, .33], [-.30, .60, .26], [-.035, -.26, .36]]); A += [at(*n_.T), at(*b_.T[:2])] + [at(*P_.T) for P_, _ in S.axons()]; B += [r_, b_[:, 2]] + [q_ for _, q_ in S.axons()]   # (and round the one thorn, the ending on it and its axon, which are bodies of their own: br_pair.py)
        s.P, s.R = np.concatenate(A), np.concatenate(B); s.t = cKDTree(s.P); h = np.linalg.norm(s.c - THORN, axis=1) < 120; s.H, s.Q = s.c[h], s.q[h]; s.th = cKDTree(s.H); s.flat = cKDTree(np.stack([s.P[:, 0], s.P[:, 1] - s.P[:, 2] * TILT], 1))
    def push(s, X, r, off, times=26, gap=.03):
        """the lines X (points, offsets) led round the measured cell's branches and its thorns' heads, still smooth"""
        n = np.diff(off); m = np.repeat(np.arange(len(n)), n); first = np.zeros(len(X), bool); first[off[:-1]] = True; last = np.zeros(len(X), bool); last[off[1:] - 1] = True; inn = ~first & ~last
        for it in range(times):
            d, i = s.t.query(X, k=2)
            for c in (0, 1): v = X - s.P[i[:, c]]; l = np.linalg.norm(v, axis=1) + 1e-6; e = s.R[i[:, c]] + r + gap - l; k = e > 0; X[k] += (v / l[:, None])[k] * e[k, None]
            d, i = s.th.query(X); v = X - s.H[i]; l = np.linalg.norm(v, axis=1) + 1e-6; e = s.Q[i] + r + gap - l; k = e > 0; X[k] += (v / l[:, None])[k] * e[k, None]
            if it < times - 4: Y = X.copy(); Y[inn] = .5 * X[inn] + .25 * (X[np.where(inn)[0] - 1] + X[np.where(inn)[0] + 1]); X = Y
        return X
def bed(seed=23):
    """what lies half sunk in the wall's felt, so that it is no flat ground: a few thick dendrites with thorns, thinner branches, one fine vessel, two cell bodies. Told from the thorn; z from the wall's own face (the set moves them with it): each rises out of it and dives into it again, so none ends in sight"""
    r = rng(seed); L = []; tone_ = lambda sp=.12: (soft_(hue(PAL, r, 1, PW)) * np.exp(r.normal(0, sp, (1, 1))))[0]; run = lambda n, s: (lambda a: a / (a.std() + 1e-9))(ndimage.gaussian_filter1d(r.normal(size=n + 8 * int(s)), s)[4 * int(s):4 * int(s) + n])
    def rope(p0, b, len_, rad, top, c, sides, step, bend=.35, thorns=0., taper=1., waves=1.):
        n = int(len_ / step) + 1; a = b + bend * run(n, 26 / step) * waves; q = np.cumsum(np.stack([np.cos(a), np.sin(a)], 1) * step, 0); q = q - q[n // 2] + p0; l = np.linspace(0, 1, n); R = rad * (1 - (1 - taper) * l) * (1 + .06 * run(n, 9 / step)); z = -R + .5 + top * np.clip(.55 + .6 * run(n, 22 / step), -.6, 1.) - 2.6 * rad * np.maximum(S_(.24, 0, l), S_(.76, 1, l)) ** 1.5; P = np.c_[q, z]; L.append((P, R, c, sides, 1))
        for i in np.flatnonzero(r.random(n) < thorns * step):
            if 2 < i < n - 3 and z[i] > -R[i] * 1.1: w = P[i + 1, :2] - P[i - 1, :2]; w = w / np.hypot(*w); s = r.choice([-1, 1]); v = np.array([-w[1] * s, w[0] * s]) + r.normal(0, .3, 2); v = v / np.hypot(*v); m = R[i] * .8; o = r.uniform(.6, 1.6); h = r.uniform(.2, .36); L.append((np.c_[P[i, :2] + np.outer([m, m + o - h, m + o, m + o + h * .85], v), np.full(4, z[i] + R[i] * .55 + .1)], np.array([.13, h * .55, h, h * .3]), c * 1.04, 5, 1))
    spots = lambda n, w, h, gap: (lambda K: np.array(K))([p for p in _apart(r, n, w, h, gap)])
    for p in spots(15, 170, 100, 34): rope(p, r.uniform(0, np.pi), r.uniform(130, 260), r.uniform(.7, 1.5), .8, tone_() * .78, 9, 3.6, thorns=.14)
    for p in spots(64, 170, 105, 13): rope(p, r.uniform(0, np.pi), r.uniform(50, 130), r.uniform(.3, .6), .6, tone_(.2) * .82, 5, 3., .6)
    rope(np.array([-20., 37.]), -.28, 330, 3.0, 1.3, lin('#87443d'), 14, 5., .22)   # (the fine vessel: it comes by above the thorn, clear of it)
    for p, b, R in (((58., 34.), 1.9, 6.6), ((-78., 38.), 1.3, 5.6)):   # (two bodies, each going over into its trunk)
        l = np.linspace(0, 1, 26); rr = R * np.where(l < .25, np.sqrt(np.clip(1 - ((.25 - l) / .25) ** 2, .003, 1)), .26 + .74 * np.exp(-((l - .25) / .17) ** 2)); s = np.r_[0, np.cumsum(np.full(25, 1.5))] * R / 6; s = s * (1 + 1.4 * l ** 2); a = b + .10 * np.sin(l * 4); P = np.c_[p + np.cumsum(np.gradient(s)[:, None] * np.stack([np.cos(a), np.sin(a)], 1), 0), -rr + 2. - 5 * S_(.72, 1, l)]; L.append((P, rr, soft_(lin('#a58f92')) * .95, 16, 1))
        for k in (2.3, 3.6, 4.4): v = np.array([np.cos(b + k), np.sin(b + k)]); m = np.linspace(0, 1, 9)[:, None]; L.append((np.c_[p + np.array([np.cos(b), np.sin(b)]) * R * .4 + v * R * .55 + v * m * 26 + np.stack([-v[1] * m[:, 0] ** 2, v[0] * m[:, 0] ** 2], 1) * 7, (-.9 + .6 - 4.5 * S_(.55, 1, m[:, 0]))], 1.5 * (1 - .55 * m[:, 0]), soft_(lin('#a58f92')) * .95, 8, 1))
    say('in the felt', len(L), 'lines', sum((len(p) - 1) * s * 2 for p, _, _, s, _ in L), 'triangles'); return [(P + THORN, *q) for P, *q in L]
def _apart(r, n, w, h, gap):
    """n places over a window, evenly apart and by chance"""
    K = []
    for _ in range(4000):
        p = np.array([r.uniform(-w, w), r.uniform(-h, h)])
        if all(np.hypot(*(p - q)) > gap for q in K): K.append(p)
        if len(K) == n: break
    return K
def mat(seed=5):
    """-> lines (points, thick, colour, sides), and to which part each belongs: 1 lying in the felt, 0 all about, 2 about the thorn, 3 what touches the branch"""
    r = rng(seed); g = Gold(); L = []; tone_ = lambda n, sp=.18: soft_(hue(PAL, r, n, PW)) * np.exp(r.normal(0, sp, (n, 1)))
    def strew(n, rho, z, len_, rad, step, wander, sides, part, c, bead=None, flat=.10, mid=THORN, front=.12, lean=0., per=0, wave=.8, wl=14., dive=8.):
        a = r.uniform(0, 2 * np.pi, n); q = np.sqrt(r.random(n)) * rho; zz = r.uniform(*z, n); S0 = np.stack([mid[0] + q * np.cos(a), mid[1] + q * np.sin(a) * .85, mid[2] + zz], 1); b = r.uniform(0, 2 * np.pi, n) if lean == 0 else np.pi / 2 + r.normal(0, lean, n) + np.pi * (r.random(n) < .5); D = norm(np.stack([np.cos(b), np.sin(b), r.normal(0, flat, n)], 1)); half = r.uniform(*len_, n) / 2; R0 = r.uniform(*rad, n)
        key = mix_(np.arange(n), seed * 1000 + int(rho * 7) + int(len_[0]) + sides + part); A = walks(S0, D, half, R0, R0 * r.uniform(.75, 1., n), None, 0, wander, step, key); B = walks(S0, -D, half, R0, R0 * r.uniform(.75, 1., n), None, 0, wander, step, mix_(key, 5)); X, R, off = [], [], [0]
        for i in range(n): p = np.concatenate([B[0][B[1][i]:B[1][i + 1]][::-1], A[0][A[1][i]:A[1][i + 1]][1:]]); rr = np.r_[B[2][B[1][i]:B[1][i + 1]][::-1], A[2][A[1][i]:A[1][i + 1]][1:]]; X.append(p); R.append(rr); off.append(off[-1] + len(p))
        X, R, off = np.concatenate(X), np.concatenate(R), np.array(off); m = np.repeat(np.arange(n), np.diff(off)); st_ = np.linalg.norm(np.diff(X, axis=0, prepend=X[:1]), axis=1); st_[off[:-1]] = 0; l_ = np.cumsum(st_); l_ = l_ - l_[off[:-1]][m]; full = np.array([l_[b - 1] for b in off[1:]])[m]; lean_ = np.diff(X, axis=0, append=X[-1:]); lean_[off[1:] - 1] = lean_[off[1:] - 2]; lean_ = norm(lean_); side = norm(np.stack([-lean_[:, 1], lean_[:, 0], 0 * lean_[:, 0]], 1)); wv = wave * (.5 + u_(key, 31)[m])   # (nothing in there is straight: each goes round what it met as it grew)
        for f_, a_ in ((1., 1.), (2.3, .42), (.41, 1.7)): X = X + side * (wv * a_ * np.sin(2 * np.pi * (l_ / (wl * f_ * (.8 + .4 * u_(key, 33)[m])) + u_(key, 34 + int(f_ * 10))[m])))[:, None]; X[:, 2] += wv * a_ * .6 * np.sin(2 * np.pi * (l_ / (wl * f_ * .9) + u_(key, 44 + int(f_ * 10))[m]))
        mz = THORN[2] + (z[0] + z[1]) / 2; hz = (z[1] - z[0]) / 2 + 1e-6; X[:, 2] = mz + hz * np.tanh((X[:, 2] - mz) / hz * 1.1); e_ = np.minimum(l_, full - l_); dv = dive; X[:, 2] -= (THORN[2] + z[1] - z[0] + 2) * .9 * S_(dv, 0, e_) ** 1.5   # (and none ends in sight: its ends go down into the rest)
        # what would hide the measured branches goes behind them, but for a few that cross over
        over = r.random(n) < front; d, i = g.flat.query(np.stack([X[:, 0], X[:, 1] - X[:, 2] * TILT], 1)); lie = g.P[i, 2]; w = S_(3.6, 1.2, d - g.R[i]); back = lie - g.R[i] - R - .1 - .5 * u_(key, 9)[m]; fr = lie + g.R[i] + R + .1; to = np.where(over[m], np.maximum(X[:, 2], fr), np.minimum(X[:, 2], back)); X[:, 2] = X[:, 2] * (1 - w) + to * w; X[:, 2] = np.concatenate([ndimage.gaussian_filter1d(X[a:b, 2], max(1., 1.6 / step), mode='nearest') for a, b in zip(off[:-1], off[1:])])
        # nothing stands before the one thorn and its touch
        near = np.hypot(X[:, 0] - THORN[0] - .1, X[:, 1] - THORN[1] - .1 - (X[:, 2] - THORN[2]) * TILT); X[:, 2] = np.where(near < 4.2, np.minimum(X[:, 2], THORN[2] - 1.5 + 2.4 * S_(1.8, 4.2, near)), X[:, 2]); X = g.push(X, R, off)
        if bead: st = np.linalg.norm(np.diff(X, axis=0, prepend=X[:1]), axis=1); st[off[:-1]] = 0; l = np.cumsum(st); l = l - l[off[:-1]][m]; ph = l / (bead[1] * (.75 + .5 * u_(key, 51)[m])) + u_(key, 52)[m]; f = (ph % 1) - .5; b_ = np.exp(-(f / (1.15 * bead[0] / bead[1] * 1.6)) ** 2); R = R + b_ * bead[0] * (.55 + .8 * u_(mix_(key[m], np.floor(ph).astype(np.int64)), 53))
        for i in range(n):
            p, rr = X[off[i]:off[i + 1]], R[off[i]:off[i + 1]].copy(); L.append((p, rr, c[i], sides, part))
            if per:   # (a dendrite's own thorns, each a neck and a head)
                k = r.poisson(per * len(p) * step); j = r.integers(1, len(p) - 1, k); w_ = norm(p[j + 1] - p[j - 1]); v = norm(r.normal(size=(k, 3))); v = norm(v - (v * w_).sum(1, keepdims=True) * w_)
                for a_, v_, ra in zip(p[j], v, rr[j]): l_ = ra + r.uniform(.5, 1.5); q_ = r.uniform(.18, .34); L.append((a_ + np.outer([ra * .5, max(ra + .1, l_ - q_ * .9), l_, l_ + q_ * .85], v_), np.array([.13, q_ * .55, q_, q_ * .3]), c[i] * 1.05, 4, part))
    strew(150, 58, (-6., 3.), (34, 96), (.12, .24), 2.7, .08, 4, 0, tone_(150), (.24, 5.5), .08, THORN + [2, -8, 0], .06, wave=1.0, wl=17., dive=9.); strew(14, 58, (-6.5, 1.5), (60, 120), (.40, .85), 3., .04, 7, 0, tone_(14, .12), None, .04, THORN + [2, -8, 0], .03, .5, .30, wave=1.4, wl=34., dive=12.)
    strew(180, 14, (-3.0, 2.2), (12, 30), (.10, .21), .85, .12, 5, 2, tone_(180), (.24, 4.2), .10, THORN, .10, wave=.55, wl=7.5, dive=4.5); strew(12, 14, (-3.2, 1.8), (20, 36), (.32, .62), 1.2, .05, 9, 2, tone_(12, .12), None, .03, THORN, .04, 0., .55, wave=.8, wl=16., dive=6.)
    # the touches: a swelling of another cell's axon on the head of a thorn. The one the way goes to is not among them: it is a body of its own
    d = np.linalg.norm(g.c - THORN, axis=1); o = [i for i in np.argsort(d) if 4 < d[i] < 60 and g.q[i] > .28 and (g.c[i] - g.a[i])[2] > -1.0]; sel = []
    for i in o:
        if np.hypot(*(g.c[i] - THORN)[:2]) > 3.2 and all(np.linalg.norm(g.c[i] - g.c[j]) > 3.4 for j in sel): sel.append(i)
        if len(sel) == 17: break
    def touch(h, v, q, big, c, sd, part, bow=1.):
        """an axon that comes by and swells where it lies on the head h (its middle), pressed on from the side v; q: the head's size"""
        x = norm(np.cross(v, [0, 0, 1.])[None])[0] if abs(v[2]) < .8 else np.array([1., 0, 0]); x = norm((x + .35 * r.normal(size=3) * [1, 1, .5])[None])[0]; x = norm((x - (x @ v) * v)[None])[0]; m = h + v * (q * .72 + big * .80); s = np.r_[np.arange(-22, -2, 2.2), np.linspace(-2, 2, 11) * big, np.arange(2.4, 23, 2.2)]; s = np.sort(s); p = m + np.outer(s, x) + np.outer(-.014 * s ** 2 * .55, v) * bow; p += np.outer(np.sin(s / r.uniform(3.2, 6.) + r.uniform(0, 6)) * r.uniform(.8, 1.7) * S_(1.2, 8, np.abs(s)), np.cross(x, [0, 0, 1.])) + np.outer(np.sin(s / r.uniform(1.8, 2.8) + r.uniform(0, 6)) * .35 * S_(1.2, 5, np.abs(s)), np.cross(x, [0, 0, 1.])); p[:, 2] -= (.05 * np.maximum(np.abs(s) - 2, 0) + .010 * np.maximum(np.abs(s) - 6, 0) ** 2) * r.uniform(.6, 1.5); rr = .14 + (big - .14) * np.exp(-(np.abs(s) / (big * 1.18)) ** 2.6); far = np.abs(s) > 2.2 * big; X = p.copy(); X = g.push(X, rr, np.array([0, len(X)]), 8); p[far] = X[far]
        n_ = np.hypot(p[:, 0] - THORN[0], p[:, 1] - THORN[1] - .3 - (p[:, 2] - THORN[2]) * TILT); p[:, 2] = np.where(n_ < 3.6, np.minimum(p[:, 2], THORN[2] - 1.5 + 2.4 * S_(1.8, 3.6, n_)), p[:, 2]); p[:, 2] = ndimage.gaussian_filter1d(p[:, 2], .8, mode='nearest')
        rr[0] = rr[-1] = .04; L.append((p, rr, c, sd, part))
    for i in sel: v = g.c[i] - g.a[i]; v = norm(v[None])[0]; touch(g.c[i], v, g.q[i], r.uniform(.42, .62), soft_(lin(['#a89a9f', '#b39a90', '#9d8f9c', '#b8a690'][r.integers(4)])) * 1.05, 9, 3)
    L += bed()
    say('mat', len(L), 'lines, triangles by part', [int(sum((len(p) - 1) * s * 2 for p, _, _, s, q in L if q == k)) for k in range(4)], 'touches', len(sel)); return L, [g.c[i] for i in sel]
if __name__ == '__main__':
    L, H = mat(); g = Gold()
    for name, c, w in (('mat', (110, -775), 90.), ('mat2', (110, -775), 24.)):
        K = Cones(); px = 1500; s = px / w; mv = lambda p: np.stack([p[:, 0] - c[0] + w / 2, w / 2 - (p[:, 1] - c[1] - p[:, 2] * TILT), p[:, 2]], 1); inn = lambda q: ((q[:-1, :2] > -0) & (q[:-1, :2] < w)).all(1)
        for p, rr, col, sd, part in L: q = mv(p); k = inn(q); K.add(q[:-1][k], q[1:][k], rr[:-1][k], rr[1:][k], col, 1)
        q = mv(g.P); k = np.r_[inn(q), False]; K.add(q[k], q[k] + [.01, 0, 0], g.R[k], g.R[k], lin('#e0b070'), 1)
        a, b = mv(g.a), mv(g.c); k = ((b[:, :2] > 1) & (b[:, :2] < w - 1) & (a[:, :2] > 1) & (a[:, :2] < w - 1)).all(1); K.add(a[k], b[k], .11, .11, lin('#e0b070'), 1); K.add(b[k], b[k] + [.01, 0, 0], g.q[k], g.q[k], lin('#e0b070'), 1)
        Z, N, Q, I = drawn2(K, w, px); im = lit2(Z, N, Q, s, lin('#4a383c'), -14., 12., (.25, .7, 2., 5.), .15); Image.fromarray((np.sqrt(np.clip(im, 0, 1)) * 255).astype(np.uint8)).save(os.path.join(os.environ['BR_WORK'], name + '.png'))
