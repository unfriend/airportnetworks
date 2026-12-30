# What the two wear, hung on them as cloth: a loose top without sleeves and shorts, each let fall over the body by its own weight until it rests. Offline only (shell.py calls it; kept in SHELL_TMP).
# The cloth is the figure's own mesh, moved: so every opening, sheet and paper place stays as it is. What it falls on is not the skin but the skin pulled tight over every hollow (shell.py, cagefit: across, level, drape):
# a garment that has slid into the navel, the groin or the seat's cleft is what one must never see here.
import os, hashlib, numpy as np, numba as nb, shell_body as B
from shell_body import nz, sm
from scipy.spatial import cKDTree
CELL, GAP = .004, .0030   # (the field's grid; how far the cloth's outer side lies off what is under it)


@nb.njit(cache=True, fastmath=True)
def field(S, lo, st, x, y, z):   # a grid of distances read between its places, and which way it grows
    a, b, c = (x - lo[0]) / st, (y - lo[1]) / st, (z - lo[2]) / st; i, j, k = int(a), int(b), int(c)
    if a < 0 or b < 0 or c < 0 or i >= S.shape[0] - 1 or j >= S.shape[1] - 1 or k >= S.shape[2] - 1: return 1., 0., 1., 0.
    a -= i; b -= j; c -= k; s000, s100, s010, s110, s001, s101, s011, s111 = S[i, j, k], S[i + 1, j, k], S[i, j + 1, k], S[i + 1, j + 1, k], S[i, j, k + 1], S[i + 1, j, k + 1], S[i, j + 1, k + 1], S[i + 1, j + 1, k + 1]
    x00, x10, x01, x11 = s000 + (s100 - s000) * a, s010 + (s110 - s010) * a, s001 + (s101 - s001) * a, s011 + (s111 - s011) * a; y0, y1 = x00 + (x10 - x00) * b, x01 + (x11 - x01) * b
    gx = ((s100 - s000) * (1 - b) + (s110 - s010) * b) * (1 - c) + ((s101 - s001) * (1 - b) + (s111 - s011) * b) * c; gy = (x10 - x00) * (1 - c) + (x11 - x01) * c; gz = y1 - y0; l = np.sqrt(gx * gx + gy * gy + gz * gz) + 1e-12
    return y0 + (y1 - y0) * c, gx / l, gy / l, gz / l
@nb.njit(cache=True, fastmath=True)
def fall(X, w, E, L, kE, H, M, kH, S, lo, st, gap, mid, side, n, h, g, damp, mu):
    """X the places, w how readily each moves (0: held); E pairs with rest lengths L (a step makes up the share kE); H pairs further apart that only push: the cloth's own body; S the distances from what it lies on;
    mid: the plane between the legs (a point, its normal), side: on which side of it a place stays (0: wherever)"""
    N = len(X); P = X.copy(); V = np.zeros_like(X)
    for s in range(n):
        for i in range(N):
            if w[i] == 0: continue
            V[i, 1] -= g * h
            for c in range(3): V[i, c] *= damp; P[i, c] = X[i, c]; X[i, c] += V[i, c] * h
        for r in range(2):
            Q, R, K = (E, L, kE) if r == 0 else (H, M, kH)
            for q0 in range(len(Q)):
                q = q0 if s % 2 == 0 else len(Q) - 1 - q0; a, b = Q[q, 0], Q[q, 1]; ww = w[a] + w[b]
                if ww == 0: continue
                dx, dy, dz = X[b, 0] - X[a, 0], X[b, 1] - X[a, 1], X[b, 2] - X[a, 2]; l = np.sqrt(dx * dx + dy * dy + dz * dz) + 1e-12; c = l - R[q]
                if r == 1 and c > 0: continue
                f = K[q] * c / l / ww
                if r == 0 and c < 0: f *= .5
                X[a, 0] += w[a] * f * dx; X[a, 1] += w[a] * f * dy; X[a, 2] += w[a] * f * dz; X[b, 0] -= w[b] * f * dx; X[b, 1] -= w[b] * f * dy; X[b, 2] -= w[b] * f * dz
        for i in range(N):
            if w[i] == 0: continue
            d, nx, ny, nz_ = field(S, lo, st, X[i, 0], X[i, 1], X[i, 2]); d -= gap
            if d < 0:
                d = max(d, -.004); X[i, 0] -= d * nx; X[i, 1] -= d * ny; X[i, 2] -= d * nz_
                tx, ty, tz = X[i, 0] - P[i, 0], X[i, 1] - P[i, 1], X[i, 2] - P[i, 2]; t = tx * nx + ty * ny + tz * nz_; tx -= t * nx; ty -= t * ny; tz -= t * nz_; l = np.sqrt(tx * tx + ty * ty + tz * tz) + 1e-12; f = min(1., mu * (-d + 2e-6) / l); X[i, 0] -= tx * f; X[i, 1] -= ty * f; X[i, 2] -= tz * f
            if side[i] != 0:
                e = ((X[i, 0] - mid[0, 0]) * mid[1, 0] + (X[i, 1] - mid[0, 1]) * mid[1, 1] + (X[i, 2] - mid[0, 2]) * mid[1, 2]) * side[i] - .0014
                if e < 0:
                    for c in range(3): X[i, c] -= e * side[i] * mid[1, c]
            for c in range(3): V[i, c] = (X[i, c] - P[i, c]) / h
            v = np.sqrt(V[i, 0] ** 2 + V[i, 1] ** 2 + V[i, 2] ** 2)
            if v > 1.5:
                for c in range(3): V[i, c] *= 1.5 / v
    return X


tri = lambda f: np.concatenate([f[:, [0, 1, 2]], f[:, [0, 2, 3]]])
def away(v, f, lo, hi, st=CELL, far=.026):   # how far from a skin each place of a grid lies (under 0: within), known near it, elsewhere only in or out
    from scipy.ndimage import label
    n = B.normals(v, tri(f)); t = cKDTree(v); m = np.ceil((np.array(hi) - lo) / st).astype(int) + 1; g = np.stack(np.meshgrid(*[lo[i] + np.arange(m[i]) * st for i in range(3)], indexing='ij'), -1).reshape(-1, 3); near = np.isfinite(t.query(g, k=1, distance_upper_bound=far, workers=4)[0]); q = g[near]
    d, i = t.query(q, k=8, workers=4); w = np.exp(-1.5 * (d / (d[:, :1] + .003)) ** 2); s = (((q[:, None] - v[i]) * n[i]).sum(2) * w).sum(1) / w.sum(1); s = np.where(d[:, 0] > .02, np.sign(s) * d[:, 0], s)
    o = np.full(len(g), np.nan); o[near] = s; free = ~near.reshape(m); lab, _ = label(free); o = o.reshape(m); o[free] = np.where(lab[free] == lab[0, -1, 0], far, -far); return o.astype(np.float32)
def struts(R, N, far, ways):   # pairs that far apart in even directions, whatever the mesh between them: MakeHuman's is ten times finer round a nipple than on a flank, and would crumple there
    t = cKDTree(R); a = nz(np.cross(N, np.where(abs(N[:, 1:2]) < .9, [[0., 1, 0]], [[1., 0, 0]]))); b = np.cross(N, a); o = []
    for i in range(ways): w = np.pi * i / ways; d, j = t.query(R + (a * np.cos(w) + b * np.sin(w)) * far); ok = (d < far * .35) & ((N[j] * N).sum(1) > .2) & (j != np.arange(len(R))); o.append(np.c_[np.arange(len(R))[ok], j[ok]])
    return np.unique(np.sort(np.concatenate(o), 1), axis=0)
def light(x, f): q = x[f]; a = np.linalg.norm(np.cross(q[:, 2] - q[:, 0], q[:, 3] - q[:, 1]), axis=1) / 2; m = np.zeros(len(x)); [np.add.at(m, f[:, i], a / 4) for i in range(4)]; return np.clip(np.median(m) / np.maximum(m, 1e-12), .4, 12)   # (one over the cloth a point carries)
def ripple(p, seed):   # a gentle unevenness the folds start from
    r = np.random.default_rng(seed); o = np.zeros(len(p))
    for _ in range(14): a, k = r.uniform(0, 6.283), r.uniform(60, 130); o += np.sin(k * (p[:, 0] * np.cos(a) + p[:, 2] * np.sin(a)) + r.uniform(-9, 9) * p[:, 1] + r.uniform(0, 6.283))
    return o / 2.6
def girth(x, ys):   # how far round, slice by slice
    from scipy.spatial import ConvexHull
    o = np.array([ConvexHull(x[m][:, [0, 2]]).area if (m := abs(x[:, 1] - h) < .012).sum() > 8 else np.nan for h in ys]); g = np.isfinite(o); return np.interp(ys, ys[g], o[g])
class Piece:   # a garment cut out of the figure's mesh: its points, squares, the ways out evened
    def __init__(s, v, f, keep, l):
        fk = f[keep[f].all(1)]; s.id, i = np.unique(fk, return_inverse=True); s.f = i.reshape(-1, 4); s.x = v[s.id]; L = B.laplace(s.f, len(s.id)); N = B.normals(s.x, tri(s.f))
        for _ in range(12 * 4 ** (l - 1)): N = nz(N - .6 * (L @ N))
        s.N = N
    def hang(s, R, X, w, S, lo, mid, side, steps=4000, g=2.5, body=.10):   # R: as it was cut; X: as it is put on
        e = B.edges(s.f); d = np.concatenate([s.f[:, [0, 2]], s.f[:, [1, 3]]]); h = np.concatenate([struts(R, s.N, .016, 4), struts(R, s.N, .030, 3)[::2]]); E = np.concatenate([e, d]); ln = lambda q: np.linalg.norm(R[q[:, 0]] - R[q[:, 1]], axis=1)
        s.X = fall(X.astype(float), w.astype(float), E.astype(np.int64), ln(E), np.r_[np.full(len(e), .9), np.full(len(d), .25)], h.astype(np.int64), ln(h), np.full(len(h), body), S, lo, CELL, GAP, mid, side, steps, 1 / 1600, g, .996, .35); return s
def spread(p, L, n, rounds):   # a piece's moves, known where it is, carried on a little beyond its edges
    from scipy.sparse import identity
    M = np.zeros((n, 3)); kn = np.zeros(n); M[p.id] = p.X - p.x; kn[p.id] = 1; P = identity(n) - L
    for _ in range(rounds): a, u = P @ (M * kn[:, None]), P @ kn; new = (kn == 0) & (u > 0); M[new] = a[new] / u[new][:, None]; kn[new] = 1
    return M
def arch(a, z):   # the least arch over a line of heights
    i = np.where(np.isfinite(z))[0]; o = np.array(z, float); H = []
    if len(i) < 3: return o
    for t in i:
        while len(H) > 1 and (z[H[-1]] - z[H[-2]]) * (a[t] - a[H[-2]]) <= (z[t] - z[H[-2]]) * (a[H[-1]] - a[H[-2]]): H.pop()
        H.append(t)
    o[i] = np.interp(a[i], a[H], z[H]); return o
def front(p, z0, x0, half, y0, y1, st=.004):   # a hung piece's front as a picture of depths: the picture, its two scales, which of its points it holds and how much
    from scipy.interpolate import griddata
    x = p.X; n = B.normals(x, tri(p.f)); m = (n[:, 2] > -.05) & (x[:, 2] > z0) & (abs(x[:, 0] - x0) < half + .03) & (x[:, 1] > y0 - .03) & (x[:, 1] < y1 + .03); xs, ys = x0 + np.arange(-half, half + 1e-6, st), np.arange(y0, y1, st); X, Y = np.meshgrid(xs, ys); Z = griddata(x[m][:, :2], x[m][:, 2], (X, Y), 'linear'); return Z, xs, ys, sm(-.25, .30, n[:, 2]) * (x[:, 2] > z0)
def put(p, D, xs, ys, w):   # that picture's changes back onto the piece
    from scipy.ndimage import map_coordinates as mc
    p.X = p.X + (mc(np.nan_to_num(D), [(p.X[:, 1] - ys[0]) / (ys[1] - ys[0]), (p.X[:, 0] - xs[0]) / (xs[1] - xs[0])], order=1, mode='constant') * w)[:, None] * np.array([0, 0, 1.])
def even(D, sy, sx):   # smoothed where it is known
    from scipy.ndimage import gaussian_filter as g
    k = np.isfinite(D) * 1.; return g(np.nan_to_num(D), (sy, sx)) / np.maximum(g(k, (sy, sx)), 1e-3)
def lap(p, F0, hip):   # shorts hang from thigh to thigh as one plain panel that narrows down to the fork: nothing of what is under them shows. The panel is a straight line across, whatever stood out or fell in there
    y0, y1 = F0[1] - .004, hip[1] + .10; Z, xs, ys, w = front(p, hip[2] - .01, hip[0], .13, y0, y1); D = np.zeros_like(Z)
    for i, y in enumerate(ys):
        h = .088 * float(sm(y0 - .012, hip[1] + .015, y)) ** .75; c = F0[0] + (hip[0] - F0[0]) * float(sm(F0[1], hip[1], y)); z = Z[i]; k = np.isfinite(z)
        if k.sum() < 8: continue
        a, b = np.interp([c - h, c + h], xs[k], z[k]); u = (xs - c) / h; D[i] = np.where(abs(u) < 1, a + (b - a) * (u + 1) / 2 - .0025 * (1 - u * u) - z, 0)
    D *= (1 - sm(y1 - .05, y1 - .01, ys))[:, None]; D = even(np.where(np.isfinite(Z), D, np.nan), 2.2, 2.0); put(p, D, xs, ys, w); print('   the lap lies straight: mm', np.round(1e3 * np.array([np.nanmin(D), np.nanmax(D)]), 1))
def fork(p, F0, hip, l):   # where the legs part the cloth is one smooth saddle, not the gathers of the many small squares the body has there
    L = B.laplace(p.f, len(p.X)); d = p.X - [F0[0], F0[1] + .030, (F0[2] + hip[2] + .05) / 2]; w = np.exp(-(np.linalg.norm(d * [1, .85, .62], axis=1) / .060) ** 2); w = np.where(w > .02, np.minimum(1, 1.6 * w), 0)[:, None]
    for _ in range((60, 240)[l - 1]): p.X = p.X - .55 * w * (L @ p.X)
def plumb(p, x0, z0, bust, low, k):   # the top falls plumb from the chest: straight over from side to side and from the collar over the breast down to its hem, then a few folds, none before the breast and deepest at the hem
    y1 = bust + .14; Z, xs, ys, w = front(p, z0, x0, .15, low, y1); A = np.stack([arch(xs, z) for z in Z]); A = np.stack([arch(ys, z) for z in A.T], 1); A = np.stack([arch(xs, z) for z in A]); D = even(A - Z, 3., 2.5) + even(Z, 1.6, 1.6) - Z; down = np.clip((bust - .01 - ys) / (bust - low), 0, 1)[:, None]; X = (xs - x0)[None]
    folds = dict(w=[(-.092, .016, .0052, -.05, .00), (-.040, .011, .0036, .02, .30), (.034, .013, .0050, .03, .10), (.080, .017, .0058, .07, .00), (-.066, .008, .0022, -.03, .42), (.010, .008, .0020, .00, .52), (.058, .0075, .0022, .05, .38)], m=[(-.098, .017, .0050, -.06, .05), (-.030, .012, .0040, -.02, .28), (.052, .014, .0052, .05, .08), (.108, .017, .0050, .06, .15), (-.066, .009, .0022, -.04, .40), (.012, .008, .0020, .01, .50), (.082, .008, .0024, .05, .35)])[k]
    for at, wd, much, lean, first in folds: u = (X - at - lean * (down - .5) * .5) / (wd * (1.25 - .35 * down)); D = D + 1.65 * much * sm(first, 1.0, down) * (np.exp(-u * u) - .55 * np.exp(-((u - 1.7) / 1.2) ** 2) - .35 * np.exp(-((u + 1.9) / 1.3) ** 2))
    e = (1 - sm(y1 - .06, y1 - .01, ys))[:, None] * (1 - sm(.115, .145, abs(X))); D = D * e; put(p, D, xs, ys, w); print('   the top falls plumb: mm', np.round(1e3 * np.array([np.nanmin(D), np.nanmax(D)]), 1))
def worn(k, q, legs, edges, cut):
    """q: the cage with its skin pulled tight; legs: over 0 the left leg's points; edges(v, n, arm): how far inside top, shorts, over the top's lower edge; cut: the garments' numbers (shell.py, CLOTH).
    Back: q divided three times, and there how far top and shorts have moved from the tight skin (metres, six numbers a point; known a little beyond their edges too).
    (Cloth buckles: a difference in the fifteenth place of its start, as two runs of the same sums have, moved a fold and with it the opening's line by 5 mm. So it starts from rounded places.)"""
    arm = q.W[:, 0]; o = type(q)(np.round(q.v, 6), q.f, q.t, q.ft, np.c_[arm, legs]); key = hashlib.sha1(b''.join([o.v.tobytes(), repr(sorted(cut.items())).encode(), open(__file__, 'rb').read()])).hexdigest()[:12]; at = os.path.join(os.environ.get('SHELL_TMP', '.'), f'cloth-{k}-{key}.npz')
    tall = B.WHO[k]['tall']; hip = cut['hip']; lo = np.array([-.36, hip[1] - .44, -.27]); hi = np.array([.36, tall * .885, .27]); old = None
    if os.path.exists(at): o = o.finer().finer(); w3 = o.finer(); return w3, w3.S(np.load(at)['m'].astype(float))
    for l in (1, 2):
        o = o.finer(); v, f = o.v, o.f; n = B.normals(v, tri(f)); arm, lr = o.W.T; top, leg, wa = edges(v, n, arm); L = B.laplace(f, len(v)); S = away(v - n * .0008, f, lo, hi); start = None if old is None else o.S(old)
        # the shorts: from the waist, under the top; the fork a hand's breadth lower than the body's
        p = Piece(v, f, (leg > -.010) & (v[:, 1] < cut['belt'] + .012) & (arm < .5), l); x, i = p.x, p.id; lb = np.where(lr[i] > 0, 1., -1.); e = B.edges(p.f); e = e[(lb[e[:, 0]] != lb[e[:, 1]]) & (x[e][:, :, 1].max(1) < hip[1] - .03)]; F = x[e].mean(1); y = F[:, 1].min(); m = F[F[:, 1] < y + .006]; F0 = np.array([m[:, 0].mean(), y, (m[:, 2].min() + m[:, 2].max()) / 2])
        inf = cut['wide'] * sm(cut['belt'], cut['belt'] - .09, x[:, 1]); r = np.linalg.norm((x - F0) * [1, .8, .55], axis=1); R = x + p.N * inf[:, None]; R[:, 1] -= cut['fork'] * np.exp(-(r / .055) ** 2); w = np.where(x[:, 1] > cut['belt'], 0, light(x, p.f)); X = x + p.N * (GAP + .9 * inf[:, None]) + p.N * (.0016 * ripple(x, 0))[:, None] if start is None else x + start[i, 3:]; X[w == 0] = (x + p.N * .0022)[w == 0]
        a = x[:, 1] < y - .03; mx = (np.quantile(x[a & (lb > 0)][:, 0], .02) + np.quantile(x[a & (lb < 0)][:, 0], .98)) / 2; mid = np.array([F0, nz(np.array([1, (mx - F0[0]) / max(y - x[a][:, 1].mean(), .02), 0]))]); p.hang(R, X, w, S, lo, mid, lb * (x[:, 1] < y - .006)); shorts = p; F1 = np.array([F0[0], p.X[e.ravel()][:, 1].min(), F0[2]]); fork(p, F1, hip, l); lap(p, F1, hip); fork(p, F1, hip, 1)
        # the top: over the body and the shorts; as wide at the waist as a straight cut makes it, or nearly; taut from breast to breast
        b = v.copy(); m = wa[p.id] > -.002; b[p.id[m]] = p.X[m]; S = away(b, f, lo, hi); p = Piece(v, f, (top > -.004) & (wa > -.010) & (arm < .5), l); x, i = p.x, p.id; t = top[i]; ys = np.arange(x[:, 1].min() + .01, x[:, 1].max(), .01); C = girth(x, ys); A = cut['pit']; low = ys < A; want = C + cut['box'] * np.maximum(np.interp(ys, [ys[0], A], [C[:6].max() * 1.02, C[low][-6:].max()]) - C, 0) + .01
        inf = np.interp(x[:, 1], ys, (want - C) / 6.283) * sm(A + .05, A - .05, x[:, 1]) + .005 * sm(.005, .05, t) * sm(A - .02, A - .12, x[:, 1]) - .0012 * np.exp(-((x[:, 1] - cut['bust']) / .05) ** 2) * sm(.02, .06, t); R = x + p.N * inf[:, None]; w = np.where(t > .007, light(x, p.f), 0); X = x + p.N * (.0040 + .9 * inf[:, None]) + p.N * (.0016 * ripple(x, 1))[:, None] if start is None else x + start[i, :3]; X[w == 0] = (x + p.N * .0022)[w == 0]
        p.hang(R, X, w, S, lo, np.array([[0., 0, 0], [1, 0, 0]]), np.zeros(len(x))); plumb(p, float(np.median(x[:, 0])), float(np.median(x[:, 2])), cut['bust'], float(p.X[:, 1].min()), k); n_ = 4 * l; old = np.c_[spread(p, L, len(v), n_), spread(shorts, L, len(v), n_)]; print(k, 'cloth, fineness', l, ':', len(shorts.id), 'and', len(p.id), 'points; stands off by mm', *[np.round(1e3 * np.quantile(np.linalg.norm(z.X - z.x, axis=1), [.1, .5, .9, 1]), 1).tolist() for z in (shorts, p)], flush=True)
    np.savez(at, m=old.astype(np.float32)); w3 = o.finer(); return w3, w3.S(old)
def moved(d, top, leg, wa, arm):   # the two garments' moves put together at any places: each ends in a step that lies behind its hem
    legs = d[:, 3:] * sm(.0008, .0052, leg)[:, None]; on = sm(.0008, .0052, wa)[:, None]; up = d[:, :3] * sm(.0002, .0034, top)[:, None]; return (legs + (up - legs) * on) * np.where((arm > .5) | (top < -.001), 0, 1)[:, None]
