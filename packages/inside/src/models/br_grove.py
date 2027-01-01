"""What stands round the one measured cell (the way down the brain: src/notes/br_cell.md): its neighbours, drawn by us as lines with a thickness, which the set gives their skin (sets/br_grove.js), and the packed
tissue about the thorn (br_mat.py).
Ours, from published numbers (notes/br_block.md, "The numbers"): pyramidal cells with a trunk to the skin and four to seven branches from the foot, a few cells of other kinds with branches to all sides, star-shaped glia
of 40 to 60 micrometres with their feet on the vessels, small round glia, a joined net of the finest vessels (5 to 7 micrometres wide), long thin cables. Micrometres, block frame (br_grow.py); the cut stands at z -150.
The nerve cells stand where the picture on the cut behind them (br_rind.py, laid along the skin by br_open.py) has its own, each before the one it stands for, so that the set can let them grow out of that picture.
  python br_open.py; python br_gold.py; python br_grove.py   -> data/br_grove.bin"""
from br_grow import *
from br_wall import SOMA, THORN
from br_mat import mat
from scipy import ndimage
class Lines:
    def __init__(s): s.P, s.R, s.C, s.S, s.n = [], [], [], [], []
    def add(s, P, R, c, sides): s.P.append(np.asarray(P, float)); s.R.append(np.broadcast_to(np.asarray(R, float), (len(P),)).copy()); s.C.append(np.asarray(c, float)); s.S.append(sides); s.n.append(len(P))
    def walks(s, W, c, sides, thin=1):
        W = thinned(W, thin)
        for i, (a, b) in enumerate(zip(W[1][:-1], W[1][1:])): s.add(W[0][a:b], W[2][a:b], c, sides)
        return W
def pyramid(L, r, p, h, c, fine, key, gold):
    up = norm(np.array([r.normal(0, .06), 1., r.normal(0, .05)])[None])[0]; side = norm(np.cross(up, r.normal(size=3))[None])[0]; w3 = np.cross(up, side); prof = np.array([(-1.02, .06), (-.93, .46), (-.70, .77), (-.36, .96), (0, 1.), (.42, .87), (.85, .67), (1.35, .48), (2.1, .35), (3.2, .27)]); L.add(p + np.outer(prof[:, 0] * h, up), prof[:, 1] * h, c, 10 if fine else 7)
    top = p + up * 3.1 * h; reach = max(60., -p[1] - r.uniform(70, 190) - 3.1 * h); T = walks(top[None], up[None], reach, h * .27, h * .15, np.array([[0, 1., 0]]), .0035, .035, 26., mix_(key, 3)); L.walks(T, c * .95, 6 if fine else 5)
    e = T[0][-1]; tuft = walks(np.repeat(e[None], 5, 0), norm(np.array([0, .8, 0]) + r.normal(0, .55, (5, 3)) * [1, .4, .6]), r.uniform(70, 170, 5), h * .13, .35, np.tile([[0, 1., 0]], (5, 1)), .001, .06, 22., mix_(np.arange(5), key, 4)); L.walks(tuft, c * .9, 4)
    m, q, w, rt, k = points_on(T, 7 if fine else 3, .02, .55, 5); O = walks(q, norm(w * .5 + way_(k, 6) * [1, .5, .8]), 50 + 110 * u_(k, 7), np.minimum(rt * .5, .9), .34, None, 0, .07, 13. if fine else 24., k); L.walks(O, c * .9, 4)
    n = r.integers(5, 8) if fine else 4; a = (np.arange(n) + r.uniform(-.25, .25, n)) / n * 2 * np.pi; fall = r.uniform(-.85, .10, n); D = norm(np.outer(np.cos(a), side) + np.outer(np.sin(a) * .75, w3) + np.outer(fall, up)); B = walks(p + D * h * .30 - up * h * .42, D, r.uniform(75, 150, n), h * .44, .55, np.tile(-up[None], (n, 1)), .0012, .055, 11. if fine else 20., mix_(np.arange(n), key, 8), 3.2); L.walks(B, c * .95, 6 if fine else 5)
    m, q, w, rt, k = points_on(B, 2.2 if fine else 1., .12, .6, 9); O = walks(q, norm(w + .75 * way_(k, 10)), 45 + 80 * u_(k, 11), np.minimum(rt * .75, 1.1), .32, None, 0, .07, 13. if fine else 24., k); L.walks(O, c * .9, 4)
    if fine: m, q, w, rt, k = points_on(O, .9, .2, .6, 12); L.walks(walks(q, norm(w + .8 * way_(k, 13)), 30 + 45 * u_(k, 14), np.minimum(rt * .8, .6), .3, None, 0, .08, 14., k), c * .85, 3)
    L.walks(walks((p - up * h)[None], (-up)[None], r.uniform(160, 420), .75, .42, -np.array([[0, 1., 0]]), .001, .05, 30., mix_(key, 15)), c * .9, 4)
def other(L, r, p, h, c, key):
    L.add(p + np.outer(np.array([-1, -.86, -.5, 0, .5, .86, 1]) * h * 1.12, [0, 1., 0]), np.array([.04, .5, .86, 1, .86, .5, .04]) * h, c, 9); n = 6; D = norm(way_(mix_(np.arange(n), key)) * [1, 1.3, .7]); B = walks(p + D * h * .4, D, r.uniform(60, 130, n), h * .30, .45, None, 0, .085, 11., mix_(np.arange(n), key, 2), 2.6); L.walks(B, c * .95, 5); m, q, w, rt, k = points_on(B, 2.4, .15, .75, 3); L.walks(walks(q, norm(w + .8 * way_(k, 4)), 30 + 60 * u_(k, 5), np.minimum(rt * .75, .8), .3, None, 0, .09, 12., k), c * .9, 4)
NEXT = [-188., -655., 34.]   # (one neighbour stands where the picture at the stop shows it whole: it is named there)
STAR = [142., -622., 38.]     # (and the star-shaped cell that is named, up on the right, well away from the vessel that is)
SHIP_ = [(-620, -640, -60), (-420, -760, -10), (-250, -868, 22), (-110, -902, 34), (20, -912, 36), (150, -962, 30), (290, -1060, 6), (430, -1090, -40), (620, -1180, -90)]     # (a fine vessel that runs before the others, under the measured cell: named)
def pictured():
    """the nerve cells of the picture on the cut about the measured one: block x, y, and half how wide each is"""
    from br_rind import cells, WIDE; from br_lit import net; C = cells(7); k = (C['kind'] == 0) & (C['P'][:, 2] > -24) & (C['half'] > 6.2); P, h = C['P'][k], C['half'][k]; at, along = net(); o = []
    for t in range(-3, 4): u = P[:, 0] + t * WIDE; q = np.abs(u - along(0.)) < 1100; o.append(np.c_[at(u[q], P[q, 1]), h[q]])
    o = np.concatenate(o); o = o[(np.abs(o[:, 0]) < 770) & (o[:, 1] < -240) & (o[:, 1] > -1460)]; say('pictured', len(o)); return o
def star(L, r, p, c, key, ves, big=1.):
    """a star-shaped glia cell: a small body, a dozen thick short arms that part again and again; one or two with a foot on a vessel"""
    STARS.append(p); h = r.uniform(3.0, 3.9) * big ** .6; L.add(p + np.outer(np.array([-1, -.8, -.3, .3, .8, 1]) * h, [0, 1., 0]), np.array([.05, .6, .95, .95, .6, .05]) * h, c, 7); n = 12; D = norm(way_(mix_(np.arange(n), key)) * [1, 1, .8]); B = walks(p + D * h * .55, D, r.uniform(12, 25, n) * big, .62 * big, .30, None, 0, .13, 5., mix_(np.arange(n), key, 2)); L.walks(B, c, 3)
    m, q, w, rt, k = points_on(B, 4.6, .22, 1., 3); O = walks(q, norm(w + 1.0 * way_(k, 4)), (6 + 12 * u_(k, 5)) * big, rt * .7, .17, None, 0, .16, 5.5, k); L.walks(O, c * .92, 3)
    d = np.linalg.norm(ves - p, axis=1); o = np.argsort(d)[:60]
    for g in (0, 1):
        e = ves[o[g * 25]]; l = np.linalg.norm(e - p)
        if l > 60: continue
        t = np.linspace(0, 1, 7)[:, None]; v = norm((e - p)[None])[0]; f = p + (e - p) * t + np.cross(v, way_(np.array([key + g]))[0]) * np.sin(np.pi * t) * l * .12; L.add(f, np.array([1.3, .8, .62, .58, .66, 1.3, 2.7]), c, 5)
def vessels(r, tg):
    """the finest vessels: places evenly apart, each tied to its nearest, no end left open; the joints rounded off, all of them led round the measured cell and round the place the way goes to"""
    X = np.array([1500., 1500., 190.]); lo = np.array([-750., -1560., -146.]); n = 250; Q = lo + r.random((n, 3)) * X
    for _ in range(40): t = cKDTree(Q); d, j = t.query(Q, k=8); v = Q[:, None] - Q[j[:, 1:]]; l = np.linalg.norm(v, axis=2, keepdims=True) + 1e-6; Q = np.clip(Q + (v / l * np.clip(106 - l, 0, None)).sum(1) * .15, lo, lo + X)
    d, j = cKDTree(Q).query(Q, k=11); E = {}; arms = [[] for _ in range(n)]; wide = lambda a, v: all(v @ w < .05 for w in arms[a])   # (no two leave a joint side by side: each bend stays round)
    for k in range(1, 11):
        for a in range(n):
            b = int(j[a, k]); v = (Q[b] - Q[a]) / max(d[a, k], 1e-6); e = (min(a, b), max(a, b))
            if len(arms[a]) < 3 and len(arms[b]) < 3 and e not in E and d[a, k] < 270 and wide(a, v) and wide(b, -v): E[e] = 1; arms[a].append(v); arms[b].append(-v)
    rim = (np.abs(Q[:, 0]) > 640) | (Q[:, 1] < -1450) | (Q[:, 1] > -170); E = np.array(sorted(E))
    def whole(E):   # (a place with one vessel only is an end that hangs in the open)
        while True:
            g = np.bincount(E.ravel(), minlength=n); bad = ((g[E] == 1) & ~rim[E]).any(1)
            if not bad.any(): return E, g
            E = E[~bad]
    m = 25; u = np.linspace(0, 1, m)[None, :, None]; side = r.normal(size=(len(E), 3)), r.normal(size=(len(E), 3)); keep = np.ones(len(E), bool)
    for turn in range(3):
        E, side = E[keep], [q[keep] for q in side]; E0 = E; E, g = whole(E); k = np.array([tuple(e) in set(map(tuple, E)) for e in E0]); side = [q[k] for q in side]; A, B = Q[E[:, 0]], Q[E[:, 1]]; l = np.linalg.norm(B - A, axis=1)[:, None]; P = A[:, None] * (1 - u) + B[:, None] * u + (norm(side[0]) * l * .30 * [1, 1, .6])[:, None] * np.sin(np.pi * u) + (norm(side[1]) * l * .16 * [1, 1, .6])[:, None] * np.sin(2 * np.pi * u); w = np.maximum(np.bincount(E.ravel(), minlength=n), 1)[:, None]
        for it in range(170):
            for e, f in ((.5, .25),): q = np.zeros_like(Q); np.add.at(q, E[:, 0], P[:, 1]); np.add.at(q, E[:, 1], P[:, -2]); q /= w; P[:, 0] = q[E[:, 0]]; P[:, -1] = q[E[:, 1]]; P[:, 1:-1] = e * P[:, 1:-1] + f * (P[:, :-2] + P[:, 2:])
            if it < 150 and it % 3 == 0:
                f = P.reshape(-1, 3); d, i = tg.query(f, distance_upper_bound=13.); k = np.isfinite(d); v = f[k] - tg.data[i[k]]; f[k] += v / (d[k][:, None] + 1e-3) * (13. - d[k])[:, None] * .5; c = np.hypot(f[:, 0] - THORN[0], f[:, 1] - THORN[1]); f[:, 2] = np.where((c < 78) & (f[:, 2] > -80), f[:, 2] - 4., f[:, 2]); f[:, 2] = np.clip(f[:, 2], -144, np.where(np.hypot(f[:, 0] - 40, (f[:, 1] + 765) * 1.1) < 330, -45., 45.)); P = f.reshape(P.shape)
        c = np.hypot(P[..., 0] - THORN[0], P[..., 1] - THORN[1]); keep = (tg.query(P.reshape(-1, 3))[0].reshape(P.shape[:2]).min(1) > 5.) & ((c > 60) | (P[..., 2] < -60)).all(1)
        if keep.all(): break
    w = P[:, 1:-1] - P[:, :-2]; v = P[:, 2:] - P[:, 1:-1]; say('vessels', len(P), 'sharpest bends', np.degrees(np.arccos(np.clip((norm(w.reshape(-1, 3)) * norm(v.reshape(-1, 3))).sum(1), -1, 1))).max().round(0), 'left out', int((~keep).sum())); return P[keep], r.uniform(2.3, 3.0, keep.sum())
def make():
    r = rng(41); z = np.load(os.path.join(os.environ['BR_WORK'], 'gold.npz')); W = z['P']; L = Lines(); tg = cKDTree(W); V, vr = vessels(r, tg); vt = V.reshape(-1, 3); clear = lambda p, a: np.hypot(p[..., 0] - THORN[0], p[..., 1] - THORN[1]) > a; SHIP = len(V)
    from scipy.interpolate import CubicSpline; s_ = np.array(SHIP_, float); t_ = np.r_[0, np.cumsum(np.linalg.norm(np.diff(s_, axis=0), axis=1))]; own = CubicSpline(t_, s_)(np.linspace(0, t_[-1], 90)); own += np.stack([np.sin(np.arange(90) * a + b) * c for a, b, c in ((.31, 0, 3.), (.27, 1, 5.), (.23, 2, 4.))], 1); clash = cKDTree(own).query(V.reshape(-1, 3))[0].reshape(V.shape[:2]).min(1) > 12.; V, vr = [*V[clash], own], [*vr[clash], 3.8]; SHIP = len(V); vt = np.concatenate(V)
    for p, q in zip(V, vr): L.add(p, q, lin('#a4483d') * r.uniform(.85, 1.12), 8 if p is own else 7)
    for p, q in zip(V, vr):   # (the flat kernels of the cells a small vessel is made of, seen on its skin)
        for j in range(4 + r.integers(3), len(p) - 5, 9):
            if np.hypot(p[j, 0] - 40, p[j, 1] + 765) > 300: continue
            w = norm((p[j + 1] - p[j - 1])[None])[0]; v = norm(np.cross(w, norm(np.array([[r.normal(0, .8), r.normal(0, .8), .4]]))[0])[None])[0]; v = v if v[2] > 0 else -v; c_ = p[j] + v * q * .72; L.add(c_ + np.outer([-5.4, -3.6, 0, 3.6, 5.4], w), np.array([.12, .84, 1.12, .84, .12]), lin('#7c3f4c'), 6)
    have = [SOMA]; near_ = []; tones = [lin(c) for c in ('#c99c8f', '#d8b29d', '#bf8f8a', '#e2c8b4', '#b38d8c')]; k = 0; done = dict(near=0, mid=0, far=0, other=0, star=0, small=0); tv = cKDTree(vt)
    star(L, r, np.array(STAR), lin('#9db0d8'), 4242, vt, 1.5); have.append(np.array(STAR)); pic = pictured()
    want = [('near', 9), ('mid', 17), ('far', 16), ('other', 11), ('star', 20), ('small', 30)]
    for what, n in want:
        t = 0
        while done[what] < n and t < 9000:
            t += 1; k += 1; z = dict(near=r.uniform(12, 62), mid=r.uniform(-85, -10), far=r.uniform(-140, -95), other=r.uniform(-110, 30), star=r.uniform(-120, 45), small=r.uniform(-135, 40))[what]; wide = 760 if what in ('far', 'mid') else 560; p = np.array([r.uniform(-wide, wide), r.uniform(-1440, -250), z]); h = 5.6
            if what in ('near', 'mid', 'far'):
                g = np.argmin(np.hypot(*(pic[:, :2] - NEXT[:2]).T)) if what == 'near' and t < 2 else r.integers(len(pic)); p[:2] = pic[g, :2]; h = pic[g, 2]
                if abs(p[0]) > wide: continue
                if what == 'near' and t < 2: p[2] = NEXT[2]; NEXT[:2] = p[:2].tolist()
            a = abs(p[0]); rad = np.hypot(p[0] - 20, p[1] - SOMA[1])
            if what == 'near' and rad < 190 or z > -20 and rad < 95: continue
            if tg.query(p)[0] < (34 if what in ('near', 'mid', 'far') else 17) or min(np.linalg.norm(q - p) for q in have) < (62 if what in ('near', 'mid', 'far') else 30) or tv.query(p)[0] < h + 5: continue
            if not (clear(p, 74) or z < -80): continue
            if what == 'star' and tv.query(p)[0] > 26: continue
            have.append(p); done[what] += 1; near_.append(p) if what == 'near' else None; c = tones[r.integers(5)] * r.uniform(.8, 1.1)
            if what in ('near', 'mid', 'far'): pyramid(L, r, p, h, c, what != 'far', k, tg)
            elif what == 'other': other(L, r, p, r.uniform(5.2, 6.8), lin('#a08a9c') * r.uniform(.85, 1.1), k)
            elif what == 'star': star(L, r, p, lin('#a091a2') * r.uniform(.85, 1.1), k, vt)
            else: hh = r.uniform(3.0, 3.8); c = lin('#8e8498') * r.uniform(.8, 1.1); L.add(p + np.outer(np.array([-1, -.8, -.3, .3, .8, 1]) * hh, [0, 1., 0]), np.array([.05, .6, .95, .95, .6, .05]) * hh, c, 7); L.walks(walks(np.repeat(p[None], 5, 0), way_(mix_(np.arange(5), k)), r.uniform(14, 34, 5), .5, .25, None, 0, .1, 7., mix_(np.arange(5), k, 1)), c * .9, 3)
    say('stand', done); n = 190; q = np.stack([r.uniform(-700, 700, n), r.uniform(-1500, -200, n), r.uniform(-140, 20, n)], 1); D = norm(np.stack([r.normal(0, .8, n), r.choice([-1, 1], n), r.normal(0, .15, n)], 1)); A = walks(q, D, r.uniform(120, 420, n), .40, .28, None, 0, .16, 19., 77)
    for a, b in zip(A[1][:-1], A[1][1:]): t = np.arange(b - a); L.add(A[0][a:b], .30 + .42 * (r.random(b - a) < .28) * (t > 0) * (t < b - a - 1), lin('#9c7f7c') * r.uniform(.6, 1.), 4)   # (thin, winding, with a knob here and there)
    # what would stand in the measured cell's own branches, or before the place the way goes to, stops short of it
    P2, R2, C2, S2 = [], [], [], []
    for g, (P, R, c, s) in enumerate(zip(L.P, L.R, L.C, L.S)):
        if g < SHIP: P2.append(P); R2.append(R); C2.append(c); S2.append(s); continue   # (the vessels are led round it as they are)
        d = tg.query(P)[0]; bad = (d < R + 1.6) | ((~clear(P, 46)) & (P[:, 2] > -60)) | (P[:, 1] > -8) | (P[:, 2] > 78) | (P[:, 2] < -149); j = np.where(bad)[0]; P, R = (P[:j[0]], R[:j[0]].copy()) if len(j) else (P, R)
        if len(P) < 3: continue
        if len(j): R[-1] *= .3
        P2.append(P); R2.append(R); C2.append(c); S2.append(s)
    say('near pyramids', np.round(near_).astype(int).tolist()); return (P2, R2, C2, S2), SHIP
def names_(P, SHIP, touched):
    """places for the names in the picture at -3.95 and at the thorn: a vessel low on the right, a star-shaped cell, the axon's swelling on the thorn"""
    v = np.concatenate(P[:SHIP]); v = v[v[:, 2] > -110]; a = P[SHIP - 1][np.argmin(np.abs(P[SHIP - 1][:, 0] + 6))]; s = np.array(STARS); b = s[0]; say('named: vessel', a.round(), 'star', b.round(), 'touches', np.round(touched[:4], 1).tolist()); return dict(beside=[NEXT[0], NEXT[1] - 4, NEXT[2] + 9], vessel=a.round(1).tolist(), star=b.round(1).tolist(), axon=(THORN + [-.42, .74, .3]).round(2).tolist())
STARS = []
def pack():
    import io; (P, R, C, S), SHIP = make(); mt, touched = mat(); tris = sum((len(p) - 1) * s * 2 for p, s in zip(P, S)); say('neighbours: lines', len(P), 'points', sum(map(len, P)), 'triangles', tris); q = lambda A: np.clip(np.round(np.concatenate(A) * 20), -32767, 32767).astype(np.int16); half = lambda A: np.concatenate(A).astype(np.float16).view(np.uint16)
    dd = lambda A: np.concatenate([np.diff(a, axis=0, prepend=np.zeros((1, 3), a.dtype)) for a in (np.round(np.asarray(p) * 20).astype(np.int32) for p in A)]).astype(np.int16)   # (each point as a step from the last one: small numbers pack well)
    few = lambda A: np.clip(np.round(np.sqrt(np.concatenate(A) / 12) * 255), 1, 255).astype(np.uint8); fine = lambda A, k: np.concatenate([np.diff(a, axis=0, prepend=np.zeros((1, 3), a.dtype)) for a in (np.round((np.asarray(p) - THORN) * k).astype(np.int32) for p in A)]).astype(np.int16)
    g = np.array([q for *_, q in mt]); film(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'data', 'br_grove.bin'), arrays=dict(p=dd(P).T.ravel(), r=few(R), n=np.array([len(p) for p in P], np.uint16), c=np.clip(np.sqrt(np.array(C)) * 255 + .5, 0, 255).astype(np.uint8).ravel(), s=np.array(S, np.uint8),
        mp=fine([p for p, *_ in mt], 60).T.ravel(), mr=few([q for _, q, *_ in mt]), mn=np.array([len(p) for p, *_ in mt], np.uint16), mc=np.clip(np.sqrt(np.array([c for _, _, c, _, _ in mt])) * 255 + .5, 0, 255).astype(np.uint8).ravel(), ms=np.array([s for *_, s, _ in mt], np.uint8), mg=g.astype(np.uint8)), meta=dict(step=20, vessels=int(SHIP), fine=60, names=names_(P, SHIP, touched)))   # (thick as the skin reads it: the root of a twelfth, in one byte)
if __name__ == '__main__': pack()
