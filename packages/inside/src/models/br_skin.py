"""The brain's skin over the hand area, as it lies in life. The giver's folds (packages/cdk5live/data/brain_hi.bin, fsaverage) are a mean of many brains and their grooves gape: here each groove keeps its
own middle sheet and closes to a slit about it, as in a living brain, the folds on both sides swelling up to it; the short shallow dimples on the folds are ours. The larger vessels lie over the slits; the vessels themselves are grown here (arteries from the side fissure and over the upper edge, veins to the upper edge), after photographs of cortex in open
surgery. Frame S: millimetres, the block's axes (X to the person's back, Y out of the brain, Z towards you), 0 at SITE. Chart: (u, v), what lies so many millimetres from SITE along a ball
of R0 about CEN; a place of the surface is lift(u, v, h).   python br_skin.py grow | paint"""
from br_site import *
from scipy import ndimage
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra, connected_components
from PIL import Image
import resource, functools, br_tone as TN
resource.setrlimit(resource.RLIMIT_DATA, (int(3.9e9), resource.getrlimit(resource.RLIMIT_DATA)[1]))
WORK = os.environ.get('BR_WORK', '.'); J = json.load(open(os.path.join(HERE, 'br_site.json'))); C0 = np.array(J['site']); FR = np.array(J['frame']); G2S = np.stack([FR[0], FR[2], -FR[1]]); R0 = 62.; CEN = np.array([0, -R0, 0.])
S_ = lambda a, b, x: smoothstep(a, b, x)
def to_s(g): return (np.asarray(g, float) - C0 * MM) @ G2S.T      # (giver's axes, millimetres)
def to_g(s): return np.asarray(s, float) @ G2S + C0 * MM
def lay(P): q = np.asarray(P, float) - CEN; r = np.linalg.norm(q, axis=-1); a = np.hypot(q[..., 0], q[..., 2]); th = np.arctan2(a, q[..., 1]); k = np.where(a > 1e-6, th * R0 / np.maximum(a, 1e-6), 1.); return q[..., 0] * k, q[..., 2] * k, r - R0
def lift(u, v, h): a = np.hypot(u, v); th = a / R0; s = np.where(a > 1e-6, np.sin(th) / np.maximum(a, 1e-6), 1 / R0); r = R0 + h; return np.stack([u * s * r, np.cos(th) * r - R0, v * s * r], -1)

# ------------------------------------------------------------------- the surface: folds, and the arachnoid over them --
VOX = .6; HULL = 17.; SAG = 2.1; DEEP = 3.2   # (DEEP: a groove's floor under the crowns, millimetres: the clear skin bridges it there)
class Half:
    """one half of the brain: how far a place (giver's axes, millimetres) lies outside its pia (phi), its hull (hull), and the surface one sees (skin)"""
    def __init__(s, m):
        # (inside or out by the winding number, solved on the voxels from the faces' own area and way: the giver's shell is open at its inner wall and where its parts meet, so no crossings can be counted)
        kept = os.path.join(WORK, f"half_{'l' if m.pos[:, 0].mean() > 0 else 'r'}.npz")
        if os.path.exists(kept): z = np.load(kept); s.lo, s.n, s.phi, s.hull = z['lo'], z['n'], z['phi'].astype(F), z['hull'].astype(F); s.grooves(m); return
        import scipy.fft as fft; P = m.pos * MM; s.lo = P.min(0) - 21; s.n = np.ceil((P.max(0) + 21 - s.lo) / VOX).astype(int); I = m.idx; a, b, c = P[I[:, 0]], P[I[:, 1]], P[I[:, 2]]; g = np.cross(b - a, c - a) / 2; g *= np.sign((g * m.nrm[I].sum(1)).sum(1))[:, None]; ar = np.linalg.norm(g, axis=1); r = np.random.default_rng(3); n = np.maximum(1, np.ceil(ar / .03)).astype(int); t = np.repeat(np.arange(len(I)), n); u, v = r.random((2, len(t))); f = u + v > 1; u[f], v[f] = 1 - u[f], 1 - v[f]; Q = (a[t] + (b - a)[t] * u[:, None] + (c - a)[t] * v[:, None] - s.lo) / VOX - .5; w = g[t] / n[t][:, None] / VOX ** 2
        N = [fft.next_fast_len(int(q * 1.5), True) for q in s.n]; k = [fft.fftfreq(N[0]) * 2 * np.pi, fft.fftfreq(N[1]) * 2 * np.pi, fft.rfftfreq(N[2]) * 2 * np.pi]; k = [q.astype(F).reshape([-1 if i == j else 1 for j in range(3)]) for i, q in enumerate(k)]; k2 = k[0] ** 2 + k[1] ** 2 + k[2] ** 2; k2[0, 0, 0] = 1; X = 0
        for ax in range(3):
            V = np.zeros(N[0] * N[1] * N[2], F); q0 = np.floor(Q).astype(int); fr = Q - q0
            for d in np.ndindex(2, 2, 2): q = q0 + d; V += np.bincount((q[:, 0] * N[1] + q[:, 1]) * N[2] + q[:, 2], w[:, ax] * np.prod(np.where(d, fr, 1 - fr), 1), len(V)).astype(F)
            X = X + fft.rfftn(V.reshape(N)) * k[ax]; del V
        X = fft.irfftn(X * 1j / k2, s=N)[:s.n[0], :s.n[1], :s.n[2]].astype(F); X -= np.median(X[:3]); say('  the winding number runs from', np.percentile(X, .1).round(2), 'to', np.percentile(X, 99.9).round(2)); s.X = X
        ins = ndimage.binary_fill_holes(X > .5); lab, _ = ndimage.label(ins); ins = lab == np.argmax(np.bincount(lab.ravel())[1:]) + 1; edt = ndimage.distance_transform_edt; f = np.where(ins, .5 - edt(ins), edt(~ins) - .5).astype(F) * VOX; s.phi = ndimage.gaussian_filter(f, .8); dil = s.phi < HULL
        s.hull = ndimage.gaussian_filter((HULL - edt(dil) * VOX).astype(F), 1.6); np.savez(kept, lo=s.lo, n=s.n, phi=s.phi.astype(np.float16), hull=s.hull.astype(np.float16)); s.grooves(m)
    def grooves(s, m):
        # the grooves' middle sheets: where the way out of the folds turns over; from there each groove is told anew, by how far a place lies from its middle (slit). A gap wider than some 15 mm gets a fold of its own
        p = ndimage.gaussian_filter(s.phi, .6); g = np.sqrt(sum(q * q for q in np.gradient(p, VOX))); band = (s.hull < 1.2) & (s.hull > -8); mid = (g < .62) & (p > .5) & band; lab, _ = ndimage.label(mid, np.ones((3, 3, 3))); mid &= np.bincount(lab.ravel())[lab] > 60; w = ndimage.gaussian_filter(mid.astype(F), 3.2 / VOX); full = np.percentile(w[mid], 60)
        s.much = np.where(mid, .25 + .75 * S_(.30 * full, .80 * full, w), 0).astype(F); s.p = p; s.mid = mid   # (much: how deep a groove is there: towards its end it runs out)
        if m.pos[:, 0].mean() > 0: by_hand(s)
        spurs(s, 3 if m.pos[:, 0].mean() > 0 else 4); s.told()
    def told(s):
        edt = ndimage.distance_transform_edt; D, ix = edt(~s.mid, return_indices=True); W = ndimage.gaussian_filter(np.minimum(s.p[tuple(ix)], 14), 2.); D = np.maximum(D - .6, 0) * VOX; k = S_(7., 8.5, W); s.slit = ndimage.gaussian_filter((D * (1 - k) + np.abs(s.p - 2.2) * k).astype(F), .5); s.much = ndimage.gaussian_filter(s.much[tuple(ix)], 1.2)
        d = np.full(s.phi.shape, 0, F); j = np.nonzero((np.abs(s.hull + 3) < 5)); q = s.lo + (np.stack(j, 1) + .5) * VOX; d[j] = furrow(s.slit[j], q, s.much[j], .9); s.skin = (s.hull + d).astype(F); s.over = (s.hull + np.minimum(d, 1.6)).astype(F)   # (over: where the larger vessels run)
    def at(s, f, g): return ndimage.map_coordinates(f, ((np.asarray(g, float) - s.lo) / VOX - .5).T, order=1, mode='nearest')
    def mesh(s, f, h=.6):
        import skimage.measure as sm; v, i, _, _ = sm.marching_cubes(f, 0.); v = s.lo + (v + .5) * VOX; m = Mesh(v, i[:, ::-1]); g = np.stack([s.at(f, v + d) - s.at(f, v - d) for d in np.eye(3) * .5], 1); m.nrm = norm(g).astype(F); a, b, c = m.pos[m.idx[:, 0]], m.pos[m.idx[:, 1]], m.pos[m.idx[:, 2]]
        if (np.cross(b - a, c - a) * m.nrm[m.idx[:, 0]]).sum() < 0: m.idx = m.idx[:, ::-1].copy()
        return m
def furrow(slit, P, much=1., sharp=.6):
    """how deep under the hull the skin lies, millimetres: the clear skin over the folds goes from one to the next, so a groove is a narrow crease with soft lips, never a gap; and the shallow short dimples of our own on the crowns"""
    d = np.maximum(slit - .1, 0); x = 1 - np.minimum(d / (1.4 + 1.8 * np.clip(much, 0, 1)), 1); o = much * (1.55 * (1 - np.sqrt(np.maximum(1 - x * x, 0))) + .55 * np.maximum(1 - d / 7.5, 0) ** 2 + 1.10 * np.exp(-(d / sharp) ** 1.25)); P = np.asarray(P, F); E = np.eye(3, dtype=F) * .5   # (a fold is a pillow: round over its whole width, steep only where it meets the next)
    for sd, f, a in ((22, .062, .5),):
        nz = Noise(sd); n = nz.fbm(P, f, 2, .3); g = np.sqrt(sum((nz.fbm(P + e, f, 2, .3) - n) ** 2 for e in E)) / .5; m = Noise(sd + 9).fbm(P, .05, 2); w = np.abs(n) / np.maximum(g, .045); o = np.maximum(o, o * .5 + a * S_(.10, .30, m) * S_(1.5, 4., d) * (.55 * np.exp(-(w / 1.5) ** 1.4) + .75 * np.exp(-(w / .45) ** 1.4)))
    return o - .34 * np.clip(Noise(33).fbm(P, .09, 2) / .3, -1.5, 1.5) * S_(1, 4, d)
KEEP = (-31., 24., 3.5)   # (about the cut nothing more of ours is added: its grooves are told by hand, br_open.py)
SHORT = np.array([(-9.6, -10.), (-8.0, -6.), (-6.9, -2.5), (-6.4, 0.), (-6.2, 3.), (-6.6, 6.), (-7.4, 9.)])   # (the chart's u, v, millimetres: the short groove that parts the broad fold under the hand into two, as folds are: ours. The cut goes through it)
def by_hand(s):
    from scipy.interpolate import CubicSpline; t = np.linspace(0, 1, 60); q = CubicSpline(np.linspace(0, 1, len(SHORT)), SHORT)(t); mu = .95 * S_(0, .22, t) * S_(1., .72, t) + .02; P = to_g(lift(q[:, 0], q[:, 1], 0 * t)); e = np.eye(3) * .8; n = norm(np.stack([s.at(s.hull, P + d) - s.at(s.hull, P - d) for d in e], 1)); P = P - n * s.at(s.hull, P)[:, None]
    for z in np.arange(-.6, 7, .4): j = np.floor((P - n * z - s.lo) / VOX).astype(int); s.mid[tuple(j.T)] = True; s.much[tuple(j.T)] = mu
def spurs(s, seed, wide=6.4):
    """the short grooves a mean of forty brains has lost: from the middle of every fold that is too broad one runs to the nearest groove, winding a little, and on the other way until it runs out. s.mid, s.much grow by them"""
    r = rng(seed); m = s.mesh(s.hull); m = simplify(m, 60000); m.nrm = norm(np.stack([s.at(s.hull, m.pos + d) - s.at(s.hull, m.pos - d) for d in np.eye(3) * .8], 1)); V, N = m.pos.astype(float), m.nrm.astype(float); at0 = s.lo + (np.stack(np.nonzero(s.mid & (np.abs(s.hull + 1.5) < 1.2)), 1) + .5) * VOX; T = cKDTree(V); D = cKDTree(at0).query(V)[0]; side = 1 if V[:, 0].mean() > 0 else -1
    ok = (V[:, 0] * side > 7) & (V[:, 1] > -42); u, v, _ = lay(to_s(V)); ok &= ~((u > KEEP[0]) & (u < KEEP[1]) & (np.abs(v) < KEEP[2] + 4) & (side > 0)); lim = wide * np.exp(.16 * Noise(seed + 50).fbm(V.astype(F), .03, 2) / .3); n = 0; add, mu = [], []
    grad = lambda q: (lambda i, w: (D[i] * w).sum())(*(lambda d, i: (i, (1 / (d + .3)) / (1 / (d + .3)).sum()))(*T.query(q, k=6)))
    while n < 900:
        x = np.where(ok, D / lim, 0); i = int(np.argmax(x)); 
        if x[i] < 1: break
        n += 1; w = norm(N[i][None])[0]; e = np.linalg.svd(w[None])[2][1:]; a = np.linspace(0, 2 * np.pi, 24, endpoint=False); ring_ = V[i] + 1.8 * (np.cos(a)[:, None] * e[0] + np.sin(a)[:, None] * e[1]); f = np.array([grad(q) for q in ring_]); j = int(np.argmin(f + r.uniform(0, .5, len(a)))); way = norm((ring_[j] - V[i])[None])[0]; path = {}
        for sg, most in ((1, D[i] * 1.7 + 2), (-1, D[i] * r.uniform(.15, .75))):
            q, t, L = V[i].copy(), way * sg, 0.; bend = r.uniform(-.07, .07); out = []
            while L < most:
                k = int(T.query(q)[1]); nn = N[k]; t = t - nn * (t @ nn); t /= np.linalg.norm(t); b = np.cross(nn, t); d1, d2 = grad(q + t * 1.5 + b * 1.1), grad(q + t * 1.5 - b * 1.1); bend = .86 * bend + r.normal(0, .028) - (.040 * np.clip(d1 - d2, -1, 1) if sg > 0 else -.02 * np.clip(d1 - d2, -1, 1)); t = t + b * bend * 1.6; t /= np.linalg.norm(t); q = q + t * .6; q = q - nn * float(s.at(s.hull, q[None])[0]); L += .6; out.append((q.copy(), nn.copy(), L / most)); g = D[int(T.query(q)[1])]
                if sg > 0 and g < .7: break
                if sg < 0 and (g < 2.2): break
            path[sg] = out
        P = path[-1][::-1] + [(V[i].copy(), N[i].copy(), 0.)] + path[1]; m_ = np.r_[[1 - .75 * o[2] ** 1.5 for o in path[-1][::-1]], np.ones(1 + len(path[1]))]; Q = np.array([o[0] for o in P]); nn = np.array([o[1] for o in P]); m_ = m_ * r.uniform(.30, .62)
        for z in np.arange(-.6, 6, .5): add.append(Q - nn * z); mu.append(m_ * (1 - .02 * z))
        D = np.minimum(D, cKDTree(Q).query(V)[0]); ok[i] = False
    j = np.floor((np.concatenate(add) - s.lo) / VOX).astype(int); w = np.concatenate(mu); good = np.all((j >= 0) & (j < np.array(s.mid.shape)), 1); j, w = j[good], w[good]; new = np.zeros(s.mid.shape, F); np.maximum.at(new, tuple(j.T), w.astype(F)); s.much = np.where(s.mid, s.much, new); s.mid = s.mid | (new > 0); say('  short grooves of ours', n, 'the widest fold is now', round(float((D / lim)[ok].max() * wide * 2), 1), 'mm')
def halves():
    B, h = giver('brain_hi', 'brain'); G = bare(B); n = len(G.pos); e = np.concatenate([G.idx[:, [0, 1]], G.idx[:, [1, 2]]]); _, lab = connected_components(coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (n, n)), directed=False); t = lab[G.idx[:, 0]]; out = []
    for k in np.argsort(-np.bincount(t))[:6]: q = tidy(Mesh(G.pos, G.idx[t == k], G.nrm)); say('part', k, q.tris, 'middle', (q.pos.mean(0) * MM).round(1), 'size', (np.ptp(q.pos, axis=0) * MM).round(1)); out.append(q)
    return [join([q for q in out if q.tris > 5000 and q.pos[:, 0].mean() * MM * d > 20]) for d in (1, -1)]

# ------------------------------------------------------------------- vessels: trees on the surface --
@nb.njit(cache=True)
def _down(order, pred, load):
    for i in order:
        p = pred[i]
        if p >= 0: load[p] += load[i]
    return load
def graph(m):
    f = m.idx; e = np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]); e = np.unique(np.sort(e, 1), axis=0); return e, np.linalg.norm(m.pos[e[:, 0]] - m.pos[e[:, 1]], axis=1)
def tree(m, cost, roots, tips, tip, most, power=2.6, back=.16):
    """a tree grown from coarse to fine: the tips of each round run to the nearest place of what stands already, a little dearer the farther that place is from its root, so that a branch leaves
    its stem sideways and late; strands [(corners, radii)], a branch beginning on its stem"""
    e, l = graph(m); n = len(m.pos); w = l * .5 * (cost[e[:, 0]] + cost[e[:, 1]]); pred = np.full(n, -1); far = np.full(n, np.inf); far[roots] = 0
    for new in tips:
        have = np.where(np.isfinite(far))[0]; A = coo_matrix((np.r_[w, far[have] * back + 1e-6], (np.r_[e[:, 0], np.full(len(have), n)], np.r_[e[:, 1], have])), (n + 1, n + 1)).tocsr(); D, q = dijkstra(A, directed=False, indices=n, return_predecessors=True)
        for t in new[np.argsort(D[new])]:
            c = []; i = int(t)
            while not np.isfinite(far[i]) and 0 <= q[i] < n: c.append(i); i = int(q[i])
            if not np.isfinite(far[i]): continue
            for k in c[::-1]: pred[k] = i; far[k] = far[i] + np.linalg.norm(m.pos[k] - m.pos[i]); i = k
    load = np.zeros(n); load[np.concatenate(tips)] = 1; load[~np.isfinite(far)] = 0; used = _down(np.argsort(-np.where(np.isfinite(far), far, -1)), pred.astype(np.int64), load)
    on = np.where(used > 0)[0]; best = {}
    for i in on:
        p = pred[i]
        if p >= 0 and (p not in best or used[i] > used[best[p]]): best[p] = i
    out = []
    for i in on:
        p = pred[i]
        if p >= 0 and best.get(p) == i: continue
        c = [i] if p < 0 else [p, i]
        while c[-1] in best: c.append(best[c[-1]])
        if len(c) < 4: continue
        r = tip * used[c] ** (1 / power); r[0] = r[1]; r = np.minimum(r, most); r[-2:] *= .75; out.append((np.array(c), ndimage.gaussian_filter1d(r, 1.5, mode='nearest')))
    return out
def strands(m, H, T, sink, rough=.25, seed=0, step=.5):
    """the paths as smooth lines, laid on the surface again, half sunk in"""
    nz = Noise(seed); P, R, off = [], [], [0]
    for c, r in T:
        p = m.pos[c].astype(float); a = p[0].copy(); b = p[-1].copy()
        for _ in range(3): p[1:-1] = p[1:-1] * .4 + .3 * (p[:-2] + p[2:]); p[0], p[-1] = a, b
        L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]; n = max(4, int(L[-1] / step)); t = np.linspace(0, L[-1], n)
        from scipy.interpolate import CubicSpline; p = CubicSpline(L, p)(t) if len(L) > 3 and np.all(np.diff(L) > 1e-6) else p[np.linspace(0, len(p) - 1, n).astype(int)]; q = np.interp(t, L, r); w = np.minimum(1, np.minimum(t, L[-1] - t) / 3)[:, None]; p += w * rough * np.stack([nz.fbm(p + 40 * k, .22, 2) for k in range(3)], 1)
        for _ in range(2): f = H.at(H.over, p); g = np.stack([H.at(H.over, p + d) - H.at(H.over, p - d) for d in np.eye(3) * .4], 1); g = norm(g); p = p - g * f[:, None]
        p = p + g * ((1 - sink) * q)[:, None]; P.append(p); R.append(q); off.append(off[-1] + n)
    return np.concatenate(P).astype(F), np.array(off), np.concatenate(R).astype(F)
def vessels(m, H, left, seed):
    p = m.pos; d = np.clip(-H.at(H.hull, p) / SAG, 0, 1); nz = Noise(seed); s = 1 if left else -1; x = p[:, 0] * s; mni = np.stack([-p[:, 0], p[:, 2] - 18, p[:, 1] + 8], 1); mni[:, 0] *= s; r = rng(seed)   # (MNI places of a left half)
    near = lambda q: int(np.argmin(((mni - q) ** 2).sum(1) - 60 * d)); out_ = x > 2; ok = np.isfinite(x)
    side = m.nrm[:, 0] * s > -.35; up = side | (mni[:, 2] > 45)
    cost = lambda deep, k: np.where(up, 1., 4.) * np.exp(-deep * smoothstep(.08, .7, d)) * np.exp(.5 * nz.fbm(p + k * 31, .12, 3))
    def spread(gaps, groove):   # (the first rounds' tips lie in the grooves, the last ones everywhere)
        out = []; have = None
        for i, gap in enumerate(gaps):
            q = r.permutation(np.where(up & ((d > .4) | (i >= groove)))[0]); t = cKDTree(p[q]); keep = np.ones(len(q), bool)
            if have is not None: keep = cKDTree(p[have]).query(p[q])[0] > gap
            for a in range(len(q)):
                if keep[a]: b = np.array(t.query_ball_point(p[q[a]], gap)); keep[b[b > a]] = False
            q = q[keep]; out.append(q); have = q if have is None else np.r_[have, q]
        return out
    A_ = [near(np.array(q, float)) for q in ((-46, 16, 0), (-54, 4, 4), (-60, -10, 8), (-62, -24, 14), (-62, -40, 20), (-54, -50, 26), (-52, 0, -14), (-60, -20, -10), (-62, -40, -2), (-6, 50, 40), (-6, 25, 58), (-6, 0, 70), (-6, -25, 74), (-6, -50, 66), (-8, -72, 48), (-14, -96, 8))]
    V_ = [near(np.array(q, float)) for q in ((-5, 58, 30), (-5, 40, 50), (-5, 18, 64), (-5, -8, 73), (-5, -22, 77), (-5, -45, 72), (-5, -68, 56), (-6, -88, 30), (-44, 12, -8), (-58, -46, -16), (-30, 30, -18))]
    a = strands(m, H, tree(m, cost(1.5, 1), A_, spread((27, 15, 9, 5.6, 3.6), 2), .070, .92, 2.6), .35, .40, seed + 1); v = strands(m, H, tree(m, cost(2.0, 2), V_, spread((32, 18, 11, 7), 2), .13, 1.45, 2.5), .50, .25, seed + 2)
    return a, v
def grow():
    out = {}
    for m in halves():
        left = m.pos[:, 0].mean() > 0; k = 'l' if left else 'r'; H = Half(m); say(k, 'field', H.n); f = H.mesh(H.skin); say('  surface', f.tris); g = simplify(f, 110000); g.nrm = norm(np.stack([H.at(H.skin, g.pos + d) - H.at(H.skin, g.pos - d) for d in np.eye(3) * .4], 1)).astype(F); a, v = vessels(g, H, left, 5 if left else 9); say('  arteries', len(a[1]) - 1, 'veins', len(v[1]) - 1)
        out.update({k + '_pos': g.pos.astype(F), k + '_idx': g.idx.astype(np.int32), k + '_nrm': g.nrm.astype(F), k + '_groove': np.clip(-H.at(H.hull, g.pos) / DEEP, 0, 1).astype(F)}); out.update({f'{k}_{n}_{q}': w for n, z in (('art', a), ('vein', v)) for q, w in zip(('P', 'off', 'R'), z)})
        if left: np.savez(os.path.join(WORK, 'skin_l.npz'), lo=H.lo, **{n: getattr(H, n).astype(np.float16) for n in ('phi', 'hull', 'skin', 'slit', 'much')})
    os.makedirs(os.path.join(WORK, '..', 'share'), exist_ok=True); np.savez(os.path.join(WORK, '..', 'share', 'skin.npz'), **out); say('kept')

# ------------------------------------------------------------------- the pictures: what the skin looks like, in the chart --
PL = dict(O=(0., 0., 176.), P=(0., 14., 90.), Q=(0., -1.5, 28.), R=(0., -2.0, 8.4)); EDGE = 66.; MASKW = 176.; GRID = .3
class Left:
    lo = hull = phi = skin = slit = much = None; at = Half.at
    def __init__(s): z = np.load(os.path.join(WORK, 'skin_l.npz')); s.lo = z['lo']; s.phi, s.hull, s.skin, s.slit, s.much = [z[k].astype(F) for k in ('phi', 'hull', 'skin', 'slit', 'much')]
@functools.lru_cache(None)
def ground():
    """heights over the ball on an even net of the chart, and how deep in a groove; 0 at SITE"""
    H = Left(); k = np.load(os.path.join(WORK, '..', 'share', 'skin.npz')); w = PL['O'][2] * .52; x = np.arange(-w, w + .01, GRID); U, V = np.meshgrid(x, x); O = lift(U, V, 34.); D = norm(CEN - O); d = []
    for s in 'lr': e = Scene([Mesh(to_s(k[s + '_pos']), k[s + '_idx'].astype(np.int64))]).e; d.append(e.run(O.reshape(-1, 3).astype(F), D.reshape(-1, 3).astype(F).copy(), query='DISTANCE').reshape(U.shape))
    ours = d[0] <= d[1]; d = np.minimum(*d); h = 34. - np.where(d > 1e3, 60, d).astype(float)
    for _ in range(5): P = to_g(lift(U, V, h).reshape(-1, 3)); f = H.at(H.skin, P).reshape(U.shape); h -= np.clip(f, -.4, .4) * .9 * ours
    e = lift(U, V, h); up = h.copy()
    for _ in range(14): P = to_g(lift(U, V, up).reshape(-1, 3)); f = H.at(H.hull, P).reshape(U.shape); up -= np.clip(f, -.6, .6) * .8
    P = to_g(lift(U, V, up).reshape(-1, 3)); d = furrow(H.at(H.slit, P), P, H.at(H.much, P), .45).reshape(U.shape); g = np.clip(d / DEEP, 0, 1); h = np.where(ours & (np.abs(up - d - h) < 3), up - d, h)   # (the grooves again, finer than the voxels have them)
    wide = ndimage.gaussian_filter(np.maximum(h, ndimage.gaussian_filter(h, 6 / GRID) - 3), 5 / GRID); split = S_(5.5, 8.5, wide - h) * (V < -8); h = np.maximum(h, wide - 8.5)   # (between the two halves a cleft without a floor: closed, and dark)
    h = ndimage.gaussian_filter(h, .30 / GRID); o = np.argmin(abs(x)); h = h - h[o, o] * np.exp(-(U ** 2 + V ** 2) / 24. ** 2)
    P = lift(U, V, h).reshape(-1, 3); q = ~ours.ravel(); g[~ours] = k['r_groove'][cKDTree(to_s(k['r_pos'])).query(P[q])[1]]; g = np.maximum(g, split); return x, h, ndimage.gaussian_filter(g, .5)
def on(a, u, v): x = ground()[0]; return ndimage.map_coordinates(a, np.stack([(v - x[0]) / GRID, (u - x[0]) / GRID]), order=3, mode='nearest')
def fine_end(q, r, L): return .38 + .62 * S_(0, min(26 * r, .7 * L), q)   # (a vessel's last stretch thins out: it goes down into the brain)
def flat_tree(rgn, step, gap, roots, tip, most, seed, power=2.6, wild=.7, parts=False):
    """finer vessels in the chart's own plane: from the ones already there into the field between them"""
    from scipy.spatial import Delaunay; u0, v0, w = rgn; r = rng(seed); n = int(w / step); i, j = np.meshgrid(np.arange(n), np.arange(n)); q = np.stack([(i + .5 * (j % 2)).ravel(), j.ravel() * .92], 1) + r.uniform(-.34, .34, (n * n, 2)); q = (q / n - .5) * w * 1.04 + [u0, v0]; f = Delaunay(q).simplices; f = f[np.linalg.norm(q[f] - q[np.roll(f, 1, 1)], axis=2).max(1) < 2.6 * step]; p = np.c_[q, np.zeros(len(q))]; m = Mesh(p, f); nz = Noise(seed)
    k = (abs(roots[:, 0] - u0) < w * .52) & (abs(roots[:, 1] - v0) < w * .52); ro = np.unique(cKDTree(q).query(roots[k][:, :2])[1]); cost = np.exp(wild * nz.fbm(p, .9 / gap, 2)); T = []; have = ro
    for d in (gap * 2.6, gap):
        o = r.permutation(len(q)); o = o[cKDTree(q[have]).query(q[o])[0] > d * .5]; t = cKDTree(q[o]); keep = np.ones(len(o), bool)
        for a in range(len(o)):
            if keep[a]: b = np.array(t.query_ball_point(q[o[a]], d)); keep[b[b > a]] = False
        T.append(o[keep]); have = np.r_[have, o[keep]]
    T = tree(m, cost, ro, T, tip, most, power); out = []
    for c, rr in T:
        z = q[c].copy(); a, b = z[0].copy(), z[-1].copy()
        for _ in range(2): z[1:-1] = z[1:-1] * .4 + .3 * (z[:-2] + z[2:]); z[0], z[-1] = a, b
        L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(z, axis=0), axis=1))]; k_ = max(6, int(L[-1] / min(step * .5, tip * .7))); s_ = np.linspace(0, L[-1], k_); from scipy.interpolate import CubicSpline
        if len(L) > 3 and np.all(np.diff(L) > 1e-7): z = CubicSpline(L, z)(s_)
        else: z = np.stack([np.interp(s_, L, z[:, i_]) for i_ in (0, 1)], 1)
        e = np.c_[z, np.zeros(len(z))]; z = z + step * .40 * np.stack([nz.fbm(e + 9, .45 / step, 2), nz.fbm(e + 77, .45 / step, 2)], 1) * np.minimum(1, np.minimum(s_, L[-1] - s_) / (step * 3))[:, None]; out.append(np.c_[z, np.interp(s_, L, rr) * fine_end(L[-1] - s_, rr[-1], L[-1])])
    say('  finer vessels', len(out), 'of', gap, 'mm')
    if parts: return out
    T = np.concatenate(out); T[:, 2] *= .12 + .88 * S_(.50, .30, np.hypot(T[:, 0] - u0, T[:, 1] - v0) / w) if w < 100 else 1.; return T   # (thinner towards the picture's rim: no patch shows in the coarser one)
@functools.lru_cache(None)
def pial():
    """every vessel of the skin: rows of u, v, radius; arteries and veins, first the great ones, then what is grown for each picture"""
    k = np.load(os.path.join(WORK, '..', 'share', 'skin.npz')); o = []
    for n in ('art', 'vein'):
        T = []
        for s in 'lr':
            P = to_s(k[f'{s}_{n}_P']); R = k[f'{s}_{n}_R']; off = k[f'{s}_{n}_off']
            for a, b in zip(off[:-1], off[1:]): u, v, w = lay(P[a:b]); L = np.r_[0, np.cumsum(np.hypot(np.diff(u), np.diff(v)))]; m = max(b - a, int(L[-1] / max(.02, .25 * R[a:b].min()))); t = np.linspace(0, L[-1], m); T.append(np.stack([np.interp(t, L, u), np.interp(t, L, v), (VK if n == 'vein' else AK) * np.interp(t, L, R[a:b]) * fine_end(L[-1] - t, R[b - 1], L[-1]), np.interp(t, L, w)], 1))
        T = np.concatenate(T); T = T[(abs(T[:, 0]) < 92) & (abs(T[:, 1]) < 92)]; o.append(T[T[:, 3] > on(ground()[1], T[:, 0], T[:, 1]) - 1.8][:, :3])   # (none of those that run down between the halves)
    a, v = o; more = {}; ex = lambda T, p, s: np.concatenate([T, p]); P, Q, R = [(PL[k][0], PL[k][1], PL[k][2] * 1.06) for k in 'PQR']; more['O'] = (a, v)
    a1 = ex(a, flat_tree(P, .42, 1.9, a, .034, .09, 3), 0); v1 = ex(v, flat_tree(P, .5, 3.0, v, .05, .14, 4), 0); more['P'] = (a1, v1)
    a2 = ex(a1, flat_tree(Q, .13, .62, a1, .013, .035, 5), 0); v2 = ex(v1, flat_tree(Q, .16, .95, v1, .019, .05, 6), 0); more['Q'] = (a2, v2)
    a3 = ex(a2, flat_tree(R, .042, .17, a2, .0045, .012, 7), 0); v3 = ex(v2, flat_tree(R, .05, .28, v2, .006, .017, 8), 0); more['R'] = (a3, v3); return more
@functools.lru_cache(None)
def great():
    """the larger vessels, which lie over the grooves: rows of u, v, radius, height of their middle over the ball"""
    k = np.load(os.path.join(WORK, '..', 'share', 'skin.npz')); T = []
    for n in ('art', 'vein'):
        for s in 'lr':
            P = to_s(k[f'{s}_{n}_P']); R = k[f'{s}_{n}_R']; off = k[f'{s}_{n}_off']
            for a, b in zip(off[:-1], off[1:]):
                if R[a:b].max() < .2: continue
                u, v, w = lay(P[a:b]); L = np.r_[0, np.cumsum(np.hypot(np.diff(u), np.diff(v)))]; t = np.linspace(0, L[-1], max(b - a, int(L[-1] / .06))); r = (VK if n == 'vein' else AK) * np.interp(t, L, R[a:b]) * fine_end(L[-1] - t, R[b - 1], L[-1]); T.append(np.stack([np.interp(t, L, u), np.interp(t, L, v), r, np.interp(t, L, w)], 1))
    T = np.concatenate(T); T = T[(abs(T[:, 0]) < 92) & (abs(T[:, 1]) < 92) & (T[:, 2] > .16)]; return T[T[:, 3] > on(ground()[1], T[:, 0], T[:, 1]) - 1.2]
def over(h, U, V):
    """the skin with the larger vessels standing on it: where one crosses a groove it bridges it"""
    T = great(); q = np.stack([U.ravel(), V.ravel()], 1); d, i = cKDTree(T[:, :2]).query(q, k=6, distance_upper_bound=1.6); ok = np.isfinite(d); i = np.where(ok, i, 0); r = T[i, 2]; z = np.where(ok & (d < r), T[i, 3] + np.sqrt(np.maximum(r * r - d * d, 0)) * .9, -99).max(1).reshape(U.shape); return np.maximum(h, np.minimum(z, h + 5.5))
def stamp(T, u, v, px):
    """over an even net: how deep inside a vessel (0 its edge, 1 its middle), its radius there, and how far its edge is"""
    shape = u.shape; q = np.stack([u.ravel(), v.ravel()], 1); inside = np.zeros(len(q), F); rad = np.zeros(len(q), F); edge = np.full(len(q), 9., F)
    for a, b in ((0, .008), (.008, .018), (.018, .04), (.04, .09), (.09, .2), (.2, .45), (.45, 3)):
        k = (T[:, 2] >= a) & (T[:, 2] < b)
        if not k.any(): continue
        t = cKDTree(T[k, :2]); r = T[k, 2]; far = b * 2.4 + px * 2
        for c in range(0, len(q), 1 << 20): d, i = t.query(q[c:c + (1 << 20)], distance_upper_bound=far); ok = np.isfinite(d); j = np.where(ok)[0]; e = d[ok] - r[i[ok]]; z = np.clip(1 - (d[ok] / np.maximum(r[i[ok]], px * .6)) ** 2, 0, 1); j += c; w = z * r[i[ok]] >= inside[j] * rad[j]; g = j[w]; inside[g] = z[w]; rad[g] = r[i[ok]][w]; edge[j] = np.minimum(edge[j], e / r[i[ok]])
    return inside.reshape(shape), rad.reshape(shape), edge.reshape(shape)
# The whole brain (organs_brain.py) wears a picture of its own; ours is painted by the same rule on the same places, so that the one passes into the other: its noises, its colours, its radii.
AK, VK = .82, 1.35; BODY = dict(art=.26, vein=.40)
@functools.lru_cache(None)
def shade():
    """how open each place lies, how much of the key light reaches it, and how much comes through: as the whole brain has it"""
    x, h, _ = ground(); q = slice(0, None, 2); U, V = np.meshgrid(x[q], x[q]); P = lift(U, V, over(h[q, q], U, V)); n = len(U); i, j = np.meshgrid(np.arange(n - 1), np.arange(n - 1), indexing='ij'); a = (i * n + j).ravel(); m = Mesh(to_g(P.reshape(-1, 3)), np.concatenate([np.stack([a, a + n, a + 1], 1), np.stack([a + 1, a + n, a + n + 1], 1)])); m.pos = m.pos.astype(F); m.normals()
    if ((m.nrm * (m.pos - to_g(CEN[None]))).sum(1)).mean() < 0: m.idx = m.idx[:, ::-1].copy(); m.normals()
    bake(m, Scene([m]), np.array([-.30, .80, .52]), rays=96, reach=22, soft=.2, thick=2.5, eps=.12, key_rays=16)
    for k in ('ao', 'key', 'thin'): even(m, k, 2)
    say('  shade: open', np.percentile(m.at['ao'], [5, 50, 95]).round(2), 'key', np.percentile(m.at['key'], [5, 50, 95]).round(2)); return x[q], [m.at[k].reshape(n, n) for k in ('ao', 'key', 'thin')]
def around():
    """how open and how sunny the whole brain lies about SITE (data/organs_brain.bin, its corners' own light): places in the block's frame, the two -> or None, when there is none yet"""
    import gzip, struct, json; p = os.path.join(HERE, '..', '..', 'data', 'organs_brain.bin')
    if not os.path.exists(p): return None
    d = gzip.decompress(open(p, 'rb').read()); n = struct.unpack('<I', d[4:8])[0]; h = json.loads(d[8:8 + n]); at = (8 + n + 3) // 4 * 4; q = h['meshes']['brain'][0]; T = dict(u8=np.uint8, u16=np.uint16, s16=np.int16); g = lambda k: np.frombuffer(d, T[q['arrays'][k][2]], q['arrays'][k][1], at + q['arrays'][k][0]); N = len(g('aBake')) // 4
    s = (np.array(q['box'][0]) + g('position').reshape(N, -1)[:, :3] / 65535. * np.array(q['box'][1]) - np.asarray(C0) * MM) @ np.linalg.inv(G2S); u, v, o = lay(s); k = (g('aKind').reshape(N, 4)[:, 0] == 0) & (np.hypot(u, v) < 95) & (o > -9); return s[k], g('aBake').reshape(N, 4)[k, :2] / 255.
def mask():
    n = 512; q = ((np.arange(n) + .5) / n - .5) * MASKW; x, A = shade(); g = x[1] - x[0]; u, v = np.meshgrid(q, q); M = np.stack([np.clip(ndimage.map_coordinates(a, np.stack([(v - x[0]) / g, (u - x[0]) / g]), order=1, mode='nearest'), 0, 1) for a in A], -1); W = around()
    # (out towards the seam our folds take the light the whole brain has there: it knows what stands about them, and nothing shows where the one goes over into the other)
    if W: r = np.hypot(u, v); on_ = r < 82; U, V = u[on_], v[on_]; e, i = cKDTree(W[0]).query(lift(U, V, on(ground()[1], U, V)), k=5); w = 1 / (e + .3) ** 2; b = (W[1][i] * w[..., None]).sum(1) / w.sum(1)[:, None]; t = S_(32., 49., r[on_])[:, None]; m = M[on_]; m[:, :2] = m[:, :2] * (1 - t) + b * t; M[on_] = m
    return M
def paint(k, px):
    u0, v0, w = PL[k]; q = ((np.arange(px) + .5) / px - .5) * w; U, V = np.meshgrid(q + u0, q + v0); x, h0, g0 = ground(); h = on(h0, U, V); g = np.clip(on(g0, U, V), 0, 1).astype(F); A, B = pial()[k]; s = w / px; G3 = to_g(lift(U, V, h).reshape(-1, 3)).astype(F); nz = Noise(41); P3 = np.stack([U, V, 0 * U], -1).reshape(-1, 3); fb = lambda f, n=3, o=0.: nz.fbm(P3 + o, f, n).reshape(U.shape).astype(F); gb = lambda sd, f, n: Noise(sd).fbm(G3, f, n).reshape(U.shape).astype(F)
    ia, ra, ea = stamp(A, U, V, s); ib, rb, eb = stamp(B, U, V, s); say(k, 'vessels laid')
    mix = lambda a, b, t: a * (1 - np.clip(t, 0, 1)[..., None]) + b * np.clip(t, 0, 1)[..., None]; L = lambda c: lin(c)[None, None]; dd = g * DEEP; fine = gb(8, .30, 3); near = k in 'QR'
    c = TN.crown(gb(5, .035, 3), gb(8, .06, 3), fine)
    if k != 'O': c = c * (1 + .06 * fb(1.7, 3, 9.) + (.05 * fb(6., 2, 29.) if near else 0))[..., None]; c = mix(c, L('#b5665a'), .16 * np.clip(.4 + fb(.9, 3, 31.) + .5 * fb(3.3, 2, 5.), 0, 1))   # (a blush where the finest vessels are too fine to see)
    c = TN.groove(c, dd); milk = S_(-.05, .55, gb(5, .05, 2) + .35 * np.exp(-(np.abs(G3[:, 0].reshape(U.shape)) / 16) ** 2)) * S_(.3, 1.5, dd); c = mix(c, L(TN.MILK), .24 * milk)
    rel = 0
    for ins, r, e, col, thin, dark, big in ((ib, rb, eb, *TN.VES['vein'], BODY['vein']), (ia, ra, ea, *TN.VES['art'], BODY['art'])):
        d = 1 + np.clip(e, -1, 9); body = S_(big * .8, big * 1.1, r); on_ = np.where(r > 0, 1., 0.); halo = np.exp(-(d * r / (1.7 * r + np.minimum(.25, 2.5 * r) + 1e-6)) ** 2) * on_; c = c * (1 - dark * halo * (.32 + .93 * body))[..., None]
        cov = np.clip(ins * 3.2, 0, 1) * np.clip(r * 2 / s, .12, 1); full = np.clip((.62 if big < .3 else .42) + 1.6 * r + (.35 * S_(.5, 3., r / s) if k != 'O' else 0), 0, .92); c = mix(c, mix(L(thin), L(col), S_(.08, .40, r)) * (.80 + .30 * np.sqrt(ins))[..., None], cov * (full * (1 - body) + body)); rel = np.maximum(rel, np.sqrt(ins) * r * .74 + .30 * r * np.clip(ins * 6, 0, 1) * body)
    mic = .035 * fine + .016 * gb(9, .85, 2) + (.006 * fb(2.6, 2, 90.) if k != 'O' else 0) + (.0016 * fb(7., 2, 95.) if near else 0) + (.0005 * fb(26., 2, 99.) if k == 'R' else 0); H_ = np.maximum(h + rel, over(h, U, V)) + mic; Q = lift(U, V, H_); sm = ndimage.gaussian_filter(h, .9 / s); Q0 = lift(U, V, sm); n0 = norm(np.cross(np.gradient(Q0, axis=0), np.gradient(Q0, axis=1))); n0 = n0 * np.sign(n0[..., 1:2] + 1e-9); du = np.gradient(Q, axis=1); dv = np.gradient(Q, axis=0); n = np.cross(dv, du); n = norm(n); n = n * np.sign(n[..., 1:2] + 1e-9); big_ = S_(.05, .6, H_ - h)[..., None]; k_ = (S_(2.0, 3.1, dd)[..., None] * .55) * (1 - big_); n = norm(n * (1 - k_) + norm(n0 + np.array([0, 1.2, 0])) * k_)   # (along the crease its steep sides throw no sparks)
    return np.clip(c, 0, 1).astype(F), n.astype(F), H_.astype(F)
def told(u, v):
    """the skin's height as the set has it: the four pictures of heights one in the other, by the same smooth curve (sets/br_fold.js, surf_)"""
    H = np.load(os.path.join(WORK, 'heights.npz')); o = None
    for k in 'OPQR': u0, v0, w = PL[k]; q = np.stack([.5 + (np.asarray(v) - v0) / w, .5 + (np.asarray(u) - u0) / w]); h = ndimage.map_coordinates(H[k].astype(float), q * 256 - .5, order=3, prefilter=False, mode='nearest'); m = S_(1., .86, 2 * ((q - .5) ** 4).sum(0) ** .25); o = h if o is None else o * (1 - m) + h * m
    return o
def seam(n=512, a=51., b=65.):
    """where the way's own folds end and the whole brain's go on (organs_brain.js): a closed line round SITE that keeps to the grooves, so that nothing of it is seen; how far out it runs, by the way it lies in: millimetres of the chart, three to one"""
    x, _, g = ground(); r = np.arange(a, b, .25); t = np.arange(n) / n * 2 * np.pi; G = on(g, np.outer(np.cos(t), r), np.outer(np.sin(t), r)); c = 1 / (.04 + np.clip(G, 0, 1)) ** 1.5; m = len(r); best = None; J = np.arange(m); most = 5
    cost = np.zeros(m); back = np.zeros((2 * n, m), int)   # (twice round, so that it closes)
    for i in range(2 * n):
        s = np.full((2 * most + 1, m), np.inf)
        for e in range(-most, most + 1): k = J + e; ok = (k >= 0) & (k < m); s[e + most, ok] = cost[k[ok]] + (abs(e) * 1.2 if e else 0)
        j = s.argmin(0); back[i] = J + j - most; cost = s.min(0) + c[i % n]
    j = int(cost.argmin()); path = np.zeros(2 * n, int)
    for i in range(2 * n - 1, -1, -1): path[i] = j; j = back[i, j]
    p = np.r_[path[n:n + n // 2], path[n // 2:n]]; say('  the seam runs', r[p].min(), 'to', r[p].max(), 'in grooves', (G[np.arange(n), p] > .4).mean().round(2), 'of its way'); return np.clip(np.round(r[p] * 3), 0, 255).astype(np.uint8)
def r_of(e, r, s): return np.where(e < 8, 1., 0.)
def pack(px, npx, name='br_fold'):
    import io; KH = {}; im = {}; arr = {}; meta = dict(r0=R0, maskW=MASKW, edge=EDGE, plates=[]); web = lambda a, q: (lambda b: (Image.fromarray(a).save(b, 'WEBP', method=6, quality=q), b.getvalue())[1])(io.BytesIO()); PX = {k: int(px * f) // 64 * 64 for k, f in dict(R=1, Q=1, P=1.3, O=.7).items()}; D = {k: paint(k, PX[k]) for k in 'RQPO'}; small = lambda a, n: np.stack([np.asarray(Image.fromarray(a[..., i]).resize((n, n), Image.BOX)) for i in range(a.shape[-1])], -1) if a.ndim == 3 else np.asarray(Image.fromarray(a).resize((n, n), Image.BOX))
    # the finer picture takes the coarser one's tone and lies in it, so that nothing changes where one passes into the other
    def where(a, b): (u0, v0, w0), (u1, v1, w1) = PL[a], PL[b]; px = PX[a]; n = int(round(px * w1 / w0)); i = int(round((v1 - v0 - w1 / 2 + w0 / 2) / w0 * px)); j = int(round((u1 - u0 - w1 / 2 + w0 / 2) / w0 * px)); return n, (slice(i, i + n), slice(j, j + n))
    for a, b in ('OP', 'PQ', 'QR'): n, z = where(a, b); D[b][0][:] *= np.clip(D[a][0][z].mean((0, 1)) / D[b][0].mean((0, 1)), .7, 1.4)
    for a, b in ('QR', 'PQ', 'OP'): n, z = where(a, b); e = np.abs((np.arange(n) + .5) / n - .5) * 2; m = (S_(1., .8, (e[None] ** 4 + e[:, None] ** 4) ** .25))[..., None].astype(F); D[a][0][z] = D[a][0][z] * (1 - m) + small(D[b][0], n) * m; D[a][1][z] = norm(D[a][1][z] * (1 - m) + small(D[b][1], n) * m); D[a][2][z] = D[a][2][z] * (1 - m[..., 0]) + small(D[b][2], n) * m[..., 0]
    for k in 'OPQR':
        c, n, h = D[k]; px = PX[k]; im['c' + k] = web((np.sqrt(np.clip(ndimage.gaussian_filter(c, (.6, .6, 0)) if k in 'PO' else c, 0, 1)) * 255 + .5).astype(np.uint8), 82); n = norm(small(n, npx)); lo, hi = float(h.min()), float(h.max()); h = small(ndimage.gaussian_filter(h, 1.2 * px / 256), 256); lev = [h]
        while len(lev[-1]) > 1: q = lev[-1]; lev.append((q[::2, ::2] + q[1::2, ::2] + q[::2, 1::2] + q[1::2, 1::2]) / 4)
        KH[k] = h; arr['h' + k] = np.concatenate([q.astype(np.float16).view(np.uint16).ravel() for q in lev]); im['n' + k] = web((np.stack([n[..., 0] * .5 + .5, n[..., 2] * .5 + .5, 0 * n[..., 0] + .5], -1) * 255 + .5).astype(np.uint8), 88); meta['plates'].append(dict(k=k, u=PL[k][0], v=PL[k][1], w=PL[k][2], lo=lo, hi=hi)); Image.fromarray((np.sqrt(np.clip(c, 0, 1)) * 255).astype(np.uint8)).save(os.path.join(os.environ.get('BR_LOOK', '.'), f's{k}.png'))
    np.savez(os.path.join(WORK, 'heights.npz'), **KH); arr['seam'] = seam()
    im['hall'] = open(os.path.join(HERE, 'br_hall.webp'), 'rb').read()   # (the hall behind the brain, soft: br_hall.mjs)
    im['mask'] = web((mask() * 255 + .5).astype(np.uint8), 92); film(os.path.join(HERE, '..', '..', 'data', name + '.bin'), arrays=arr, images=im, meta=meta)
if __name__ == '__main__':
    if sys.argv[1] == 'grow': grow()
    if sys.argv[1] == 'paint': pack(int(sys.argv[2]), int(sys.argv[3]), *(sys.argv[4:5]))
