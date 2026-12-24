"""The wood that votes: how its trees grow, the wood far off as a picture of every direction (place.py paints it like the other places), and the few trees that
stand near as real shapes with the night's light laid on them once and for all (python wood.py <work>: for models/grove.mjs).
A tree here is a decision tree drawn as a tree: every fork one question with two ways, every end a leaf with a kind. Five builds (BUILD), bark below, glass
above. An illustration, not the study's forest. Metres; the seat is the origin, the ground at 0 (in the picture 1.35 lower), the front -z."""
import json, math, os, sys
import numpy as np
from numba import njit, prange
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import trace
from scenes import Scene, noise, ss, FLOOR

EYE = 1.35
norm = lambda v: v / max(np.linalg.norm(v), 1e-9)
def rise(x, z): return .045 * np.sin(1.3 * x + .7) * np.cos(1.1 * z - .4) + .026 * np.sin(2.9 * x - 1.2 * z + 2) + .015 * np.sin(5.1 * z + 1.7 * x)   # (sets/grove.js has the same)
# bole: the height of the first fork; r: how thick; n: ends; tall: the crown's reach; gnarl: how crooked; ang: how wide the forks (degrees); up, droop: where the thin ones turn; tone: the bark; rough: its furrows
BUILD = dict(
    oak=dict(bole=1.75, r=.215, n=46, tall=4.4, gnarl=.34, ang=52, up=.10, droop=.0, tone=(.150, .128, .100), rough=1.),
    beech=dict(bole=3.0, r=.165, n=38, tall=6.0, gnarl=.09, ang=33, up=.34, droop=.0, tone=(.205, .210, .200), rough=.30),
    birch=dict(bole=1.05, r=.080, n=30, tall=5.2, gnarl=.12, ang=27, up=.40, droop=.16, tone=(.420, .415, .390), rough=.42),
    thorn=dict(bole=.95, r=.095, n=38, tall=2.9, gnarl=.52, ang=50, up=.12, droop=.0, tone=(.120, .108, .096), rough=.9),
    willow=dict(bole=1.35, r=.180, n=44, tall=4.4, gnarl=.22, ang=44, up=.22, droop=.55, tone=(.165, .150, .112), rough=.85))
# the near ones by hand: build, x, z, how large, seed
NEAR = [('thorn', .98, -2.50, 1., 1), ('beech', -1.95, -3.35, 1.05, 12), ('oak', 2.95, -3.55, 1.0, 13), ('birch', -.42, -4.75, 1.0, 14), ('birch', 1.75, -5.6, 1.12, 17), ('thorn', -2.75, -1.15, 1.15, 15), ('beech', 2.75, -.55, .92, 16),
        ('oak', -2.35, 2.15, .95, 18), ('birch', 1.45, 2.65, .95, 19), ('willow', -.35, 4.3, .95, 20), ('thorn', 3.3, 1.9, 1.2, 21)]


# ================================================================== how one grows ==
def walk(P, D, D1, L, r0, r1, R, gnarl, clear, fine=1.):
    """a crooked way from P, setting off along D and ending along D1: places, thickness, the direction at the end"""
    n = max(3, int(math.ceil(L / max(.035, .75 * r0) * fine))); k = R.normal(size=3); k2 = R.normal(size=3); p = P.copy(); pts, rad = [p.copy()], [r0]; d = D
    for i in range(n):
        t = (i + 1) / n; w = t * t * (3 - 2 * t); k += .35 * R.normal(size=3); k *= .9; d = norm(D * (1 - w) + D1 * w + gnarl * (.55 * np.sin(3.1 * t * math.pi * L + k2) * math.sin(math.pi * t) + .10 * k)); q = p + d * L / n
        v = q - np.array([0, EYE, 0]); l = np.linalg.norm(v)
        if clear and l < clear: q = np.array([0, EYE, 0]) + v / l * clear   # (nothing grows near the seat)
        if q[1] < .12: q[1] = .12
        d = norm(q - p); p = q; pts.append(p.copy()); rad.append(r0 + (r1 - r0) * t ** .8)
    return np.array(pts), np.array(rad), d


class Tree:
    def __init__(T, build, x, z, size, seed, n=None, clear=1.15, hero=False, fine=1.):
        b = BUILD[build]; T.R = R = np.random.default_rng(seed); T.b, T.build, T.x, T.z, T.size, T.clear, T.fine = b, build, x, z, size, clear, fine; T.y = float(rise(x, z)); T.pieces, T.ends, T.next = [], [], 0; T.r = b['r'] * size * R.uniform(.92, 1.08)
        N = n or b['n']; T.N = N; P = np.array([x, T.y - .04, z]); face = norm(np.array([-x, 0, -z])); T.face = face
        if hero: T.hero(P)
        else:
            lean = norm(np.array([R.uniform(-.14, .14), 1, R.uniform(-.14, .14)])); pl = norm(face + np.array([R.uniform(-.5, .5), 0, R.uniform(-.5, .5)])); T.grow(P, lean, lean, N, T.r, 0, pl, 0, None, bole=b['bole'] * size * R.uniform(.9, 1.12))
        T.n = T.next; kinds = np.empty(T.n, int); k = R.integers(4)
        for i in range(T.n):
            if R.random() < .55: k = R.integers(4)
            kinds[i] = k
        for q in range(4):
            if not (kinds == q).any(): kinds[R.integers(T.n)] = q
        T.kinds = kinds
        if hero: T.kinds[T.goal] = 3
    def put(T, pts, rad, s, lo, up, level, last, kid):
        T.pieces.append(dict(p=pts, r=rad, s=s, lo=lo, hi=lo, up=up, level=level, last=last, kid=kid)); return T.pieces[-1]
    def grow(T, P, D, D1, n, r0, s, plane, level, up, bole=None, r1=None):
        b, R = T.b, T.R; last = n == 1; q = n / T.N; L = bole or T.size * b['tall'] * (.30 * q ** .42 + .045) * R.uniform(.78, 1.25) * (1.0 if not last else .9)
        thin = ss(.03, .008, r0); D1 = norm(D1 + np.array([0, b['up'] * (.6 if level else 0) - b['droop'] * 1.8 * thin, 0]) + b['gnarl'] * .45 * R.normal(size=3) * (1 if level else .25)); re = r1 or (max(.0022, r0 * .35) if last else r0 * .86)
        pts, rad, De = walk(P, D, D1, L, r0, re, R, b['gnarl'], T.clear, T.fine); se = s + float(np.linalg.norm(np.diff(pts, axis=0), axis=1).sum()); lo = T.next; o = T.put(pts, rad, s, lo, up, level, last, r0)
        if last: T.next += 1; T.ends.append((pts[-1], De))
        else:
            a = int(np.clip(round(n * (R.uniform(.14, .30) if R.random() < .3 else R.uniform(.34, .66))), 1, n - 1)); a = n - a if R.random() < .5 else a
            T.fork(o, pts[-1], De, a, n - a, re, se, plane, level)
        o['hi'] = T.next; return o
    def fork(T, o, P, D, a, c, r, s, plane, level):
        b, R = T.b, T.R; lat = norm(np.cross(D, plane)); lat = lat if lat @ np.cross(T.face, [0, 1, 0]) >= 0 else -lat
        for m, sd in ((a, 1), (c, -1)):
            q = m / (a + c); an = math.radians(b['ang'] * (.38 + .95 * (1 - q)) * R.uniform(.8, 1.2)); d = norm(D * math.cos(an) + lat * sd * math.sin(an)); ax = norm(d); t = math.radians(R.uniform(35, 95)) * (1 if R.random() < .5 else -1)
            pl = norm(plane * math.cos(t) + np.cross(ax, plane) * math.sin(t) + ax * (ax @ plane) * (1 - math.cos(t)) + T.face * .15); T.grow(P - D * r * .5, norm(D * .75 + d * .6), d, m, max(r * q ** (1 / 2.15), .0042), s, pl, level + 1, (o['lo'], None, r, o))
    def hero(T, P):
        """the one whose way is followed: three forks at the height of your eyes, left, right, left, the ways wide apart and turned to you"""
        A = lambda *v: np.array(v, float); F = [A(.88, .95, -2.38), A(.30, 1.34, -2.22), A(.62, 1.76, -2.10), A(.30, 2.12, -2.02)]; R = T.R
        def leg(a, b, d0, r0, r1, s, up, level, last=False):
            L = np.linalg.norm(b - a); n = max(5, int(L / .03 * T.fine)); t = np.linspace(0, 1, n + 1)[:, None]; e = norm(b - a); d1 = norm(e + A(0, .35, 0)); p = a * (2 * t ** 3 - 3 * t ** 2 + 1) + d0 * L * (t ** 3 - 2 * t ** 2 + t) + b * (3 * t ** 2 - 2 * t ** 3) + d1 * L * (t ** 3 - t ** 2)
            p += np.stack([noise(np.concatenate([t * L * 5, np.full_like(t, 9.1 * level + k), t * 0], 1), 1., 31 + k) for k in range(3)], 1) * .055 * np.sin(math.pi * t) ** .7 * (r0 / .06) ** .3; se = s + float(np.linalg.norm(np.diff(p, axis=0), axis=1).sum())
            return T.put(p, r0 + (r1 - r0) * t[:, 0] ** .8, s, T.next, up, level, last, r0), norm(p[-1] - p[-2]), se
        T.N = 34; T.spots = F; o, d, s = leg(P, F[0], norm(A(-.12, 1, .08)), T.r * 1.02, .074, 0, None, 0); side = lambda a, d, to, m, r, s, up, lv, pl: T.grow(a - d * r * .4, norm(d * .7 + norm(to) * .6), norm(to), m, r, s, norm(np.array(pl, float)), lv, up)
        a, da, sa = leg(F[0] - d * .03, F[1], norm(d * .6 + A(-.8, .35, 0)), .060, .046, s, (0, None, .074, o), 1); side(F[0], d, A(.80, .62, -.12), 13, .056, s, (0, None, .074, o), 1, (0, .2, 1)); q0 = T.pieces[1]
        # (the ends are counted from the followed way outwards: its own first)
        T.pieces = [o, a]; T.ends = []; T.next = 0; b_, db, sb = leg(F[1] - da * .025, F[2], norm(da * .55 + A(.7, .6, .1)), .037, .029, sa, (0, None, .046, a), 2); c, dc, sc = leg(F[2] - db * .02, F[3], norm(db * .5 + A(-.8, .5, .05)), .019, .0055, sb, (0, None, .029, b_), 3, True)
        T.goal = 0; T.next = 1; T.ends.append((F[3], dc)); c['hi'] = 1
        side(F[2], db, A(.62, .72, -.05), 6, .023, sb, (0, None, .029, b_), 3, (0, .2, 1)); b_['hi'] = T.next
        side(F[1], da, A(-.72, .60, -.10), 9, .034, sa, (0, None, .046, a), 2, (0, .2, 1)); a['hi'] = T.next
        side(F[0], d, A(.80, .62, -.12), 13, .056, s, (0, None, .074, o), 1, (0, .2, 1)); o['hi'] = T.next
    def ways(T):
        """for every kind the end that is best seen from the seat: a little over eye level, on the near side"""
        out = []
        for k in range(4):
            best, bs = 0, -1e9
            for i, (p, d) in enumerate(T.ends):
                if T.kinds[i] != k: continue
                sc = -1.2 * abs(p[1] - 2.3) - .6 * math.hypot(p[0], p[2]) + .3 * len([o for o in T.pieces if o['lo'] <= i < o['hi']]) * .3
                if sc > bs: bs, best = sc, i
            out.append(best)
        if hasattr(T, 'goal'): out[3] = T.goal
        return out


# ==================================================================== its shape ==
def sides(r): return 12 if r > .10 else 9 if r > .05 else 7 if r > .024 else 5 if r > .010 else 4 if r > .006 else 3


LEAVES = 7   # (of glass, at an end of a near tree)


def mesh(T, far=False):
    """pieces -> places, normals, (round, along) of the bark, triangles, and for every point: how far from the foot, thickness, the piece's ends and its parent's"""
    V, N, U, F, W = [], [], [], [], []; n = 0; b = T.b
    def tube(p, r, s, k, lo, hi, plo, phi, foot=False, cap=True, seed=0., glass=None):
        nonlocal n
        m = len(p); t = np.gradient(p, axis=0); t /= np.maximum(np.linalg.norm(t, axis=1, keepdims=True), 1e-9); x = np.array([1., 0, 0]) if abs(t[0][0]) < .8 else np.array([0, 0, 1.]); X = np.empty((m, 3))
        for i in range(m): x = norm(x - t[i] * (x @ t[i])); X[i] = x
        Y = np.cross(t, X); a = np.arange(k + 1) / k * 2 * math.pi; ca, sa = np.cos(a), np.sin(a); l = s + np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]); dr = X[:, None] * ca[None, :, None] + Y[:, None] * sa[None, :, None]; R = np.repeat(r[:, None], k + 1, 1)
        if k >= 6:   # lumps, and hollows that run up the trunk between the roots
            c = p[:, None] + dr * r[:, None, None]; e = noise(np.stack([c[..., 0] * 1., c[..., 1] * .55, c[..., 2]], -1), 1.1 / max(r.max(), .03) * .35, 3 + int(seed), 2); R *= 1 + (.16 if b['rough'] > .5 else .06) * e; R[:, -1] = R[:, 0]
        if foot:
            h = p[:, 1:2] - T.y; lob = .5 + .5 * np.cos(a[None] * T.lobes + T.turn + .9 * np.sin(a[None] * 2 + T.turn)); lob = lob ** 1.5; R *= 1 + (.10 + .95 * lob) * np.exp(-np.maximum(h, 0) / (.62 * r[0] + .02)) + .34 * (lob - .42) * np.exp(-np.maximum(h, 0) / (3.2 * r[0]))
        Q = p[:, None] + dr * R[..., None]; gu = np.gradient(Q[:, :-1], axis=0); w = np.concatenate([Q[:, -2:-1], Q[:, :-1], Q[:, :1]], 1); gv = (w[:, 2:] - w[:, :-2]); nn = np.cross(gv, gu); nn /= np.maximum(np.linalg.norm(nn, axis=-1, keepdims=True), 1e-12); flip = (nn * dr[:, :-1]).sum(-1) < 0; nn[flip] *= -1; nn = np.concatenate([nn, nn[:, :1]], 1)
        turns = max(1, round(2 * math.pi * r.max() / .34)); uv = np.stack([np.broadcast_to(a[None] / (2 * math.pi) * turns, R.shape) + seed * .37, np.repeat((l * 1. / .42)[:, None], k + 1, 1) + seed * .61], -1)
        V.append(Q.reshape(-1, 3)); N.append(nn.reshape(-1, 3)); U.append(uv.reshape(-1, 2)); i = (np.arange(m - 1)[:, None] * (k + 1) + np.arange(k)[None]).ravel() + n; F.append(np.stack([np.stack([i, i + 1, i + k + 1], 1), np.stack([i + 1, i + k + 2, i + k + 1], 1)], 1).reshape(-1, 3))
        g = np.repeat((l)[:, None], k + 1, 1).ravel(); W.append(np.stack([g, R.ravel(), np.full(len(g), lo), np.full(len(g), hi), np.full(len(g), plo), np.full(len(g), phi), np.full(len(g), s), np.full(len(g), -1. if glass is None else glass)], 1)); n += m * (k + 1)
    R = np.random.default_rng(int(T.x * 977 + T.z * 131) & 0xffff); T.lobes = int(R.integers(4, 7)); T.turn = R.uniform(0, 6.28); T.coarse = 1 if far or math.hypot(T.x, T.z) < 3.4 else 1.35; sm = 1 / T.coarse if not far else .6
    for i, o in enumerate(T.pieces):
        p, r = o['p'].copy(), o['r'].copy(); up = o['up']
        if up is not None:   # (both ways begin nearly as thick as the branch they come from, and come apart)
            d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]); r = r + np.maximum(up[2] * .93 - r[0], 0) * np.exp(-(d / (1.5 * up[2] + 1e-6)) ** 2)
        k = sides(r.max() * sm); keep = [0]
        for j in range(1, len(p) - 1):   # (points only where it bends or a step has been made)
            if np.linalg.norm(p[j] - p[keep[-1]]) > (3.4 if not far else 6) * max(r[j], .013) * T.coarse: keep.append(j)
        keep.append(len(p) - 1); po = up[3] if up is not None else None; tube(p[keep], r[keep], o['s'], k, o['lo'], o['hi'], po['lo'] if po else -1, po['hi'] if po else -1, foot=i == 0, seed=i % 50)
        # small dead spurs, now and then, of no meaning: they carry no light
        if not far and r[0] > .008 and o['level']:
            for _ in range(int(R.poisson(1.6 if T.build in ('thorn', 'oak') else .7))):
                j = int(R.integers(1, len(p) - 1)); d = norm(R.normal(size=3) + np.array([0, .5, 0])); L = R.uniform(.03, .13); q = p[j]; tube(np.array([q, q + d * L * .5, q + (d + .3 * R.normal(size=3)) * L]), np.array([.0035, .0026, .0008]), 0, 3, -1, -1, -1, -1)
    # roots that run out over the moss and go under
    for q in range(T.lobes if not far else 0):
        a = (2 * math.pi * q - T.turn) / T.lobes + R.uniform(-.2, .2); L = T.r * R.uniform(3.0, 5.5); t = np.linspace(0, 1, 9); w = R.uniform(-.35, .35); x = T.x + np.cos(a + w * t * t) * (T.r * .7 + L * t); z = T.z + np.sin(a + w * t * t) * (T.r * .7 + L * t); rr = T.r * .40 * (1 - .8 * t) ** 1.2 + .004; y = rise(x, z) + rr * (.35 - 1.9 * t ** 1.5) + T.r * .75 * np.exp(-t * 6) - .012 * t; tube(np.stack([x, y, z], 1), rr, 0, 7, 0, T.n, -1, -1, seed=q, glass=0.)   # (bark to the end; they light with the stem)
    # leaves of clear glass at every end: a kite of two triangles each, a little hollow; more of them along the last twig
    for q, (e, d) in enumerate(T.ends if not far else []):
        o = next(x for x in T.pieces if x['last'] and x['lo'] == q); po = o['up'][3]; L = np.linalg.norm(np.diff(o['p'], axis=0), axis=1).sum()
        for w in range(LEAVES if math.hypot(T.x, T.z) < 4.2 else LEAVES - 2):
            j = -1 if w == 0 else int(R.integers(len(o['p']) // 4, len(o['p']) - 1)); f = norm(d + (.9 if w else .25) * R.normal(size=3) * .6 + np.array([0, .15, 0])); sd = norm(np.cross(f, R.normal(size=3))); up = np.cross(sd, f); z = R.uniform(.034, .072) * (1.25 if w == 0 else 1) * min(1.5, T.size); a = o['p'][j]
            V.append(np.array([a, a + f * z * .48 + sd * z * .27 + up * z * .07, a + f * z, a + f * z * .48 - sd * z * .27 + up * z * .07])); N.append(np.array([norm(up - sd * 0), norm(up - sd * .6), norm(up + f * .3), norm(up + sd * .6)])); U.append(np.array([[0, 0], [.1, .05], [0, .1], [-.1, .05]])); F.append(np.array([[0, 1, 2], [0, 2, 3]]) + n)
            s = o['s'] + L * (1 if j < 0 else j / len(o['p'])); W.append(np.stack([np.array([s, s + .02, s + .04, s + .02]), np.full(4, .001), np.full(4, q), np.full(4, q + 1), np.full(4, po['lo'] if po else -1), np.full(4, po['hi'] if po else -1), np.full(4, o['s']), np.full(4, 1.)], 1)); n += 4
    return dict(V=np.concatenate(V), N=np.concatenate(N), U=np.concatenate(U), F=np.concatenate(F), W=np.concatenate(W))


def leafs(T, R, per, size, spread):
    """leaves round the ends: places of four corners, colour's own chance"""
    E = np.array([e[0] for e in T.ends]); D = np.array([e[1] for e in T.ends]); n = len(E) * per; i = np.repeat(np.arange(len(E)), per); c = E[i] + R.normal(size=(n, 3)) * spread * np.array([1, .75, 1]) - D[i] * R.uniform(0, 1.2, (n, 1)) * spread; a = R.normal(size=(n, 3)); a[:, 1] *= .5; a /= np.linalg.norm(a, axis=1, keepdims=True); b = np.cross(a, R.normal(size=(n, 3)) + np.array([0, 2.2, 0])); b /= np.linalg.norm(b, axis=1, keepdims=True); s = size * R.uniform(.6, 1.3, (n, 1))
    V = np.stack([c - a * s, c - b * s * .45, c + a * s, c + b * s * .45], 1).reshape(-1, 3); q = np.arange(n)[:, None] * 4; F = np.concatenate([q + [0, 1, 2], q + [0, 2, 3]]); return V, F, np.repeat(R.uniform(.55, 1.45, n), 4)


# ================================================================== the far wood ==
def far_trees():
    R = np.random.default_rng(404); out, spots = [], [(t[1], t[2]) for t in NEAR]
    for _ in range(9000):
        if len(out) >= 128: break
        a = R.uniform(0, 2 * math.pi); d = 5.6 + 25 * R.random() ** .75; x, z = d * math.sin(a), -d * math.cos(a)
        if min(math.hypot(x - q[0], z - q[1]) for q in spots) < .9 + .085 * d: continue
        if abs(x + .10 * z + .3) < .55 + .02 * d and z < -5: continue   # (a way through, a little left of the middle, to the light)
        spots.append((x, z)); out.append((str(R.choice(['beech', 'beech', 'oak', 'birch', 'birch', 'thorn', 'willow'])), x, z, R.uniform(1.05, 1.75), int(R.integers(1 << 30))))
    return [Tree(b, x, z, s, k, n=22 if math.hypot(x, z) < 14 else 14, clear=0, fine=.6) for b, x, z, s, k in out]


def sky(d):
    """the night behind the trees: a bank of mist with the moon in it, low, before you and a little to the left; dark blue-green elsewhere"""
    m = norm(np.array([-.16, .13, -.978])); c = d @ m; y = d[..., 1]; b = np.exp((d @ norm(np.array([.62, .16, .77])) - 1) * 6.); h = np.exp(-np.maximum(y, 0) * 3.4) * np.where(y < 0, np.exp(y * 3.), 1.); g = np.exp((c - 1) * 5.5); g2 = np.exp((c - 1) * 34.); g3 = np.exp((c - 1) * 2.); hz = np.array([.026, .062, .072]) * (.30 + .75 * g3)[..., None]
    return (hz + np.array([.16, .335, .345]) * g[..., None] + np.array([.40, .62, .56]) * g2[..., None]) * (.10 + .90 * h)[..., None] + np.array([.022, .046, .062]) * (b * (.10 + .90 * h))[..., None] + np.array([.0045, .0095, .0150]) * (.5 + .5 * np.maximum(y, 0))[..., None]


def ground(S):
    a = np.linspace(0, 2 * np.pi, 721); r = np.concatenate([[0], .35 * (34 / .35) ** np.linspace(0, 1, 300)]); A, Q = np.meshgrid(a, r); x, z = Q * np.sin(A), -Q * np.cos(A); P = np.stack([x, z * 0, z], -1)
    cush = np.maximum(0, noise(P, 2.1, 5, 2) + .15) ** 1.3 * .10 + np.maximum(0, noise(P, 7.5, 6, 2)) * .030 + noise(P, 24., 7, 3) * .010; y = rise(x, z) + (cush + .05 * noise(P, .35, 9, 2) * ss(4, 9, Q)) * ss(.2, 1.2, Q) - .012; V = np.stack([x, y + FLOOR, z], -1)
    m = ss(-.35, .35, noise(P, 1.3, 8, 3)); c = np.array([.046, .112, .052]) * (.55 + .9 * m)[..., None] * (1 + .5 * noise(P, 30., 10, 2))[..., None] + np.array([.070, .054, .034]) * (1 - m)[..., None] * .7
    for t in NEAR: c = c * (1 - .72 * np.exp(-((x - t[1]) ** 2 + (z - t[2]) ** 2) / (2.4 * BUILD[t[0]]['r']) ** 2))[..., None]
    i = (np.arange(len(r) - 1)[:, None] * len(a) + np.arange(len(a) - 1)[None]).ravel(); F = np.concatenate([np.stack([i, i + len(a), i + 1], 1), np.stack([i + 1, i + len(a), i + len(a) + 1], 1)]); S.add(V.reshape(-1, 3), F, 'moss', c.reshape(-1, 3))


def ferns(S, trees):
    R = np.random.default_rng(9); V, F, C = [], [], []; n = 0
    for _ in range(230):
        a = R.uniform(0, 2 * math.pi); d = 1.9 + 11 * R.random() ** .9; x, z = d * math.sin(a), -d * math.cos(a); y = float(rise(x, z)) + FLOOR; s = R.uniform(.35, .85) * (1 + .03 * d) * (.62 if d < 3 else 1)
        if abs(x) < .8 and z < 0 and d < 3.4: continue
        for f in range(int(R.integers(6, 11))):
            b = R.uniform(0, 2 * math.pi); o = np.array([math.cos(b), 0, math.sin(b)]); sd = np.array([-o[2], 0, o[0]]); t = np.linspace(.08, 1, 26); L = s * R.uniform(.75, 1.15); hgt = R.uniform(.7, 1.); sp = np.array([x, y, z]) + o * (L * .85 * t ** 1.2)[:, None] + np.array([0, 1, 0]) * (L * hgt * (1.35 * t - 1.05 * t ** 2.2))[:, None]
            w = L * .22 * np.sin(np.pi * np.clip(t, .05, 1) ** .7) ** .8 + .004; tan = np.gradient(sp, axis=0); tan /= np.linalg.norm(tan, axis=1, keepdims=True)
            for e in (-1, 1):
                p0 = sp - tan * (L * .012); p1 = sp + tan * (L * .012); tip = sp + sd * (e * w)[:, None] + tan * (w * .35)[:, None] - np.array([0, 1, 0]) * (w * .25)[:, None]; q = np.stack([p0, tip, p1], 1).reshape(-1, 3); V.append(q); F.append(np.arange(len(q)).reshape(-1, 3) + n); C.append(np.full((len(q), 3), R.uniform(.6, 1.3))); n += len(q)
    S.add(np.concatenate(V), np.concatenate(F), 'fern', np.concatenate(C))


def scene(both=False):
    """both: the near trees too, to look at the whole"""
    S = Scene(); R = np.random.default_rng(77); S.mat('bark'); S.mats[-1]['col'] = (1, 1, 1); S.mat('moss', col=(1, 1, 1)); S.mat('leaf', kind=1, col=(.045, .095, .058), tau=(.045, .120, .060)); S.mat('fern', kind=1, col=(.055, .150, .070), tau=(.050, .150, .056)); S.mat('stone', col=(.10, .115, .10)); S.names['stone'] = len(S.mats) - 1
    ground(S); T = far_trees(); ferns(S, T); tops = []
    for t in T:
        m = mesh(t, True); V = m['V'].copy(); k = noise(np.stack([m['U'][:, 0] * 3, m['U'][:, 1] * .8, m['U'][:, 0] * 0 + t.x], 1), 1., 2, 3); up = ss(.7, .1, V[:, 1] - t.y); C = np.array(t.b['tone'])[None] * (1 + .8 * t.b['rough'] * k)[:, None]; C = C * (1 - .75 * up * .8)[:, None] + np.array([.030, .072, .034])[None] * (.75 * up)[:, None]; V[:, 1] += FLOOR; S.add(V, m['F'], 'bark', np.clip(C, .008, 1), nrm=m['N'])
        d = math.hypot(t.x, t.z); lv, lf, lc = leafs(t, R, 44 if d < 14 else 40, .062 if d < 14 else .11, .34 * t.size); lv[:, 1] += FLOOR; S.add(lv, lf, 'leaf', np.repeat(lc[:, None], 3, 1))
    for t in near() if both else []:
        m = mesh(t); g = glassy(t, m['W'][:, 1])[:, None]; V = m['V'].copy(); V[:, 1] += FLOOR; S.add(V, m['F'], 'bark', np.array(t.b['tone'])[None] * (1 - g) + .5 * g, nrm=m['N'])
    s = S.done(); s['tex'] = np.zeros((1, 4, 4)); g = np.linspace(0, 1, 6); s['trees'] = T
    # the bank of light behind the trees, the little that comes from the rest of the night, and one hole in the leaves overhead
    s['lights'] = [dict(at=(-15, -1.5, -27), a=(20, 0, 0), b=(0, 9, 0), cells=np.array([[(.25 + math.exp(-((x - .55) / .22) ** 2)) * (1 - .6 * y) * 1. * np.array([.40, .74, .72]) for x in g] for y in g]) * 1.15, both=True), dict(at=(-3, 11, -9), a=(7, 0, 0), b=(0, 0, 7), cells=np.array([[.30, .50, .62]]) * 1.3, both=True), dict(at=(6, -1.5, 25), a=(15, 0, 0), b=(0, 8, 0), cells=np.array([[.16, .32, .42]]) * .8, both=True)]
    s['amb'], s['bounces'], s['own'] = (.017, .036, .046), 2, True
    return s


def air(L, D, d, eye=EYE):
    """what the mist takes and gives, on the finished picture: thin everywhere, thick low down, in slow banks"""
    y1 = np.maximum(eye + d[..., 1] * D, 0.); H = .55; dy = y1 - eye; low = np.where(np.abs(dy) > 1e-3, H * (math.exp(-eye / H) - np.exp(-y1 / H)) / np.where(np.abs(dy) > 1e-3, dy, 1), math.exp(-eye / H)); P = d * np.minimum(D, 14.)[..., None]; bank = 1 + .75 * noise(np.stack([P[..., 0] * .22, P[..., 1] * .5, P[..., 2] * .22], -1), 1., 41, 3)
    T = np.exp(-np.maximum(D - .8, 0) * (.052 + .20 * low) * np.clip(bank, .25, 2)); e = d.copy(); e[..., 1] = np.where(e[..., 1] < 0, e[..., 1] * .25, e[..., 1]); return L * T[..., None] + sky(e) * (1 - T)[..., None]


# ================================================================= the near trees ==
@njit(parallel=True, cache=False, fastmath=True)
def _open(S, P, N, rays, seed, far, tab, tw, th):
    """the night's light on each point: straight from the sky's picture where the way is free, from the mist before what stands in it"""
    O = np.zeros((len(P), 3), np.float32)
    for i in prange(len(P)):
        np.random.seed(seed + i * 7919); buf = np.zeros(48, np.float32); q = buf[((64 - buf.ctypes.data % 64) % 64) // 4:]; iq = q.view(np.uint32); a = b = c = 0.
        for _ in range(rays):
            dx, dy, dz = trace._round(N[i, 0], N[i, 1], N[i, 2]); t, f, _, _ = trace._hit(S, q, iq, P[i, 0] + N[i, 0] * .003, P[i, 1] + N[i, 1] * .003, P[i, 2] + N[i, 2] * .003, dx, dy, dz, 1e9, False); k = 1. if f < 0 else 1 - math.exp(-t * far)
            x = int((math.atan2(dx, -dz) / 6.2831853 + .5) * tw) % tw; y = min(max(int((.5 - math.asin(min(max(dy, -1.), 1.)) / math.pi) * th), 0), th - 1); a += tab[y, x, 0] * k; b += tab[y, x, 1] * k; c += tab[y, x, 2] * k
        O[i, 0] = a / rays; O[i, 1] = b / rays; O[i, 2] = c / rays
    return O


def before(V):
    """points that would hang before the square (sets/grove.js, SQ), seen from the seat or the page, or within two metres of the seat's eyes"""
    return int((np.linalg.norm(V - [0, EYE, 0], axis=1) < 2.05).sum()) + int(((np.abs(V[:, 0] + .36) < .60) & (np.abs(V[:, 1] - 1.52) < .50) & (V[:, 2] > -2.15) & (V[:, 2] < 1.6)).sum())


def near():
    out = []
    for i, (b, x, z, s, k) in enumerate(NEAR):   # (those behind the seat a little coarser: all have to fit one u16 list; another is grown in its stead until none of its twigs hangs there)
        f = .94 if z > 1.5 else 1.
        t = Tree(b, x, z, s, k, hero=i == 0, fine=f)
        while i and before(np.concatenate([o['p'] for o in t.pieces])): k += 100; t = Tree(b, x, z, s, k, fine=f)
        out.append(t)
    return out


def glassy(T, r): return ss(.026, .009, r) if T.build != 'birch' else ss(.020, .007, r)


def write_near(out):
    TT = near(); M = [mesh(t) for t in TT]
    far = scene(); V = np.concatenate([far['V']] + [m['V'] + [0, FLOOR, 0] for m in M]); F = [far['F']]; n = len(far['V'])
    for m in M: F.append(m['F'] + n); n += len(m['V'])
    S = trace.tree(V, np.concatenate(F)); tw, th = 256, 128; a = (np.arange(tw) + .5) / tw * 2 * np.pi - np.pi; e = np.pi / 2 - (np.arange(th) + .5) / th * np.pi; A, E = np.meshgrid(a, e); tab = sky(np.stack([np.sin(A) * np.cos(E), np.sin(E), -np.cos(A) * np.cos(E)], -1)) + np.array([.006, .012, .015]); tab[E < 0] = tab[E < 0] * .35
    pos, nor, uvs, col, way, idx, trees = [], [], [], [], [], [], []; n = 0; rk = np.random.default_rng(3)
    for i, (t, m) in enumerate(zip(TT, M)):
        P = m['V'] + [0, FLOOR, 0]; W = m['W']; O = _open(S, P.astype(np.float64), m['N'].astype(np.float64), 220, 17 * i, .055, tab, tw, th); g = np.where(W[:, 7] >= 0, W[:, 7], glassy(t, W[:, 1])); up = ss(.55, .05, m['V'][:, 1] - rise(m['V'][:, 0], m['V'][:, 2])); mo = np.clip(up * .75 + .55 * ss(.35, .9, m['N'][:, 1]) * ss(.02, .06, W[:, 1]), 0, 1)
        tone = np.array(t.b['tone'])[None] * (1 - mo[:, None]) + np.array([.034, .080, .036])[None] * mo[:, None]; c = O * tone; c = c * (1 - g[:, None]) + O * .20 * g[:, None]
        pos.append(m['V']); nor.append(m['N']); uvs.append(m['U']); col.append(np.concatenate([c, g[:, None]], 1)); way.append(np.concatenate([np.full((len(W), 1), i), W[:, :7], mo[:, None], np.full((len(W), 1), t.b['rough'])], 1)); idx.append(m['F'] + n); n += len(P)
        ln = [o for o in t.pieces]; E = [dict(p=[round(float(v), 4) for v in e[0]], d=[round(float(v), 3) for v in e[1]], k=int(t.kinds[j])) for j, e in enumerate(t.ends)]
        w = []
        for k, j in enumerate(t.ways()):   # the way to the end that is lit when this kind wins: places and how far from the foot
            q = sorted([o for o in ln if o['lo'] <= j < o['hi']], key=lambda o: o['s']); p, s = [], []
            for o in q:
                l = o['s'] + np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(o['p'], axis=0), axis=1))])
                for a_, b_ in list(zip(o['p'], l))[(0 if not p else 1)::2] + [(o['p'][-1], l[-1])]: p.append([round(float(v), 3) for v in a_]); s.append(round(float(b_), 3))
            w.append(dict(end=j, forks=[round(float(o['s']), 3) for o in q[1:]], p=p, s=s))
        trees.append(dict(build=t.build, x=t.x, z=t.z, y=round(t.y, 4), r=round(t.r, 3), n=t.n, ways=w, ends=[[*x['p'], *x['d'], x['k']] for x in E])); print(t.build, len(m['V']), 'points', len(m['F']), 'triangles', t.n, 'ends', 'nearest', round(float(np.linalg.norm(m['V'] - [0, EYE, 0], axis=1).min()), 2), 'top', round(float(m['V'][:, 1].max()), 2))
    crowns = []
    for t in far['trees']:
        E = np.array([e[0] for e in t.ends]); d = math.hypot(t.x, t.z)
        if d < 17:
            for j in rk.permutation(len(E))[:2]: crowns.append([*[round(float(v), 3) for v in E[j]], round(t.x, 3), round(t.z, 3), round(t.r, 3)])
    I = np.concatenate(idx); np.savez(os.path.join(out, 'near.npz'), pos=np.concatenate(pos), nor=np.concatenate(nor), uv=np.concatenate(uvs), col=np.concatenate(col), way=np.concatenate(way), idx=I); json.dump(dict(trees=trees, crowns=crowns, spots=[[round(float(v), 4) for v in p] for p in TT[0].spots]), open(os.path.join(out, 'near.json'), 'w')); print(n, 'points', len(I), 'triangles', len(crowns), 'far lights')


def bark(out, n=512):
    """the bark, a tile that goes on in both directions (u round, v along; 0.34 by 0.42 m on a rough one): plates that run up the stem, torn apart by furrows. R, G the slope round
    and along, B how deep in a furrow"""
    R = np.random.default_rng(8); u, v = np.meshgrid((np.arange(n) + .5) / n, (np.arange(n) + .5) / n)
    def per(f, g, k):   # smooth chance, f times round and g times along, that closes on itself
        a, b = R.random((g, f)), None; x, y = u * f, v * g; i, j = np.floor(x).astype(int), np.floor(y).astype(int); s, t = x - i, y - j; s, t = s * s * (3 - 2 * s), t * t * (3 - 2 * t); q = lambda I, J: a[J % g, I % f]
        return (q(i, j) * (1 - s) + q(i + 1, j) * s) * (1 - t) + (q(i, j + 1) * (1 - s) + q(i + 1, j + 1) * s) * t
    wx = u + .020 * (per(4, 5, 0) - .5) + .012 * (per(9, 14, 0) - .5) + .005 * (per(30, 40, 0) - .5); wy = v
    def far(f, g, k):   # (a chance that is long up the stem; where it crosses its middle a furrow runs: so they part and meet again and leave long plates between)
        w = R.random((g, f)); w = (w - w.mean()) / w.std() * .28 + .5; x, y = wx * f, wy * g; i, j = np.floor(x).astype(int), np.floor(y).astype(int); s_, t_ = x - i, y - j; s_, t_ = s_ * s_ * (3 - 2 * s_), t_ * t_ * (3 - 2 * t_); q = lambda I, J: w[J % g, I % f]
        n_ = (q(i, j) * (1 - s_) + q(i + 1, j) * s_) * (1 - t_) + (q(i, j + 1) * (1 - s_) + q(i + 1, j + 1) * s_) * t_; gr = np.hypot((np.roll(n_, -1, 1) - np.roll(n_, 1, 1)) * n / 2, (np.roll(n_, -1, 0) - np.roll(n_, 1, 0)) * n / 2 * .35); return np.abs(n_ - .5) / np.maximum(gr, .8)   # how far from the furrow, in shares of the tile
    fine = per(64, 20, 0) * .5 + per(128, 40, 0) * .3 + per(200, 128, 0) * .2; wide = .010 + .016 * per(5, 4, 0); d1, d2 = far(13, 3, 0), far(26, 7, 1); jag = .006 * (fine - .5)
    fur = np.maximum(1 - ss(0, 1, (d1 + jag) / wide), .34 * (1 - ss(0, 1, (d2 + jag) / .009)) * ss(.3, .8, per(6, 5, 0))) * (.45 + .75 * per(9, 9, 0)); h = -.80 * np.maximum(1 - ss(0, 1, d1 / (2.2 * wide)), .5 * (1 - ss(0, 1, d2 / .016))) + .22 * (fine - .5) + .10 * (per(12, 46, 0) - .5); gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * n / 2; gy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * n / 2
    im = np.stack([.5 + np.clip(gx * .012, -.5, .5), .5 + np.clip(gy * .012, -.5, .5), np.clip(fur + .25 * (.5 - fine), 0, 1)], -1); from PIL import Image; Image.fromarray((im * 255).round().astype(np.uint8)).save(os.path.join(out, 'bark.webp'), quality=70, method=6)


def pack(out):
    """near.npz -> near.bin, the rows sets/grove.js reads: a point 28 bytes, then the triangles (u16)"""
    z = np.load(os.path.join(out, 'near.npz')); P, N, U, C, W, I = (z[k] for k in ('pos', 'nor', 'uv', 'col', 'way', 'idx')); n = len(P); assert n < 65536
    b = lambda x, t, lo, hi: np.clip(np.round(x), lo, hi).astype(t); top = float(np.percentile(C[:, :3].max(1), 99.7)); e = lambda x: b(np.where(x < 0, 255, x), np.uint8, 0, 255)
    A = dict(at=b(np.concatenate([P * 2500, W[:, 1:2] * 1000], 1), '<i2', -32768, 32767), nor=b(np.concatenate([N, C[:, 3:4]], 1) * 127, np.int8, -127, 127), uv=b(U * 1000, '<i2', -32768, 32767), col=b(np.concatenate([np.sqrt(np.clip(C[:, :3] / top, 0, 1)), W[:, 8:9]], 1) * 255, np.uint8, 0, 255),
             way=np.stack([e(W[:, 0]), e(W[:, 3]), e(W[:, 4]), b(W[:, 2] * 1000, np.uint8, 0, 255)], 1), up=np.stack([e(W[:, 5]), e(W[:, 6]), b(W[:, 9] * 255, np.uint8, 0, 255), b((W[:, 1] - W[:, 7]) * 500, np.uint8, 0, 255)], 1), idx=I.astype('<u2'))
    for k, a in A.items(): a.tofile(os.path.join(out, 'near.' + k))
    j = json.load(open(os.path.join(out, 'near.json'))); j['top'] = round(top, 5); json.dump(j, open(os.path.join(out, 'near.json'), 'w')); print({k: a.nbytes // 1024 for k, a in A.items()}, 'kB, top', round(top, 4))


if __name__ == '__main__':
    if '--bark' not in sys.argv: write_near(sys.argv[1]); pack(sys.argv[1])
    bark(sys.argv[1])
