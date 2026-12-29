"""The cut through the biceps, and the few fibres it leads to: data/mu_cut.bin (sets/mu_cut.js), and the few fibres it ends on, close up: data/mu_fibre.bin (sets/mu_fibre.js); where every number comes from: notes/mu_cut.md, notes/mu_fibre.md.
usage: node tools/forms/python.mjs packages/inside/src/models/mu_cut.py [--quick]
Our own shape, grown from numbers: no scan and nobody's picture is in it. The frame is the branch's: millimetres, x across the arm, y up along the muscle, z out of it; the muscle's skin at the origin.
How it is made: bundles, bundles of bundles and single fibres are the cells of crowded points (each place belongs to the nearest), rounded and set apart by the tissue between them, and drawn along the muscle as prisms.
One clean cut goes right across the biceps, and its upper half is lifted away, so that the lower half's face looks up at us: flesh, and between it the pale walls that hold it together, a little proud of it. The corners are written with
the cut shut; the set opens it by the same rule (wound; sets/mu_arm.js, MU.OPEN). Round it stands the arm: models/mu_arm.py, whose biceps has the same form (body)."""
import os, sys; sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../tools/forms'))
from kit import *
from scipy.spatial import Voronoi
QUICK = '--quick' in sys.argv
AX, AZ, LONG = 22., 14.5, 78.          # the muscle's half width and half depth, how long it is to each side (mm)
FIB = .053                             # a fibre's mean distance from the next (mm)
SARC = .0026                           # a sarcomere (mm)
R = rng(21); N1, N2, N3 = Noise(5), Noise(16), Noise(27)
P1 = lambda a, b=0., c=0.: np.stack(np.broadcast_arrays(np.asarray(a, F), np.asarray(b, F), np.asarray(c, F)), -1).astype(F).reshape(-1, 3)

# --------------------------------------------------------------- crowded cells --
def cells(P, least):
    """For each point of the plane, the walls between it and its neighbours: (directions, (distances, whose))."""
    v = Voronoi(np.concatenate([P, np.array([[-990, -990], [990, -990], [0, 1990]])])); E = [([], []) for _ in P]
    for a, b in v.ridge_points:
        for i, j in ((a, b), (b, a)):
            if i < len(P) and j < len(P):
                d = P[j] - P[i]; l = np.hypot(*d) / 2
                if l < least * 3: E[i][0].append(np.arctan2(d[1], d[0])); E[i][1].append((l, j))
    return E
def even_out(P, n, inside, step):
    lo, hi = P.min(0) - step * 2, P.max(0) + step * 2; g = np.stack(np.meshgrid(*[np.arange(a, b, step * .22) for a, b in zip(lo, hi)], indexing='ij'), -1).reshape(-1, 2); g = g[inside(g)]
    for _ in range(n):
        i = cKDTree(P).query(g)[1]; m = np.bincount(i, minlength=len(P)); c = np.stack([np.bincount(i, g[:, k], len(P)) for k in (0, 1)], 1) / np.maximum(m, 1)[:, None]; ok = m > 0; P = P[ok] + .5 * (c[ok] - P[ok])
    return P
def shape(th, ang, dist, p=9):
    """How far a cell reaches in each direction: its walls, with round corners."""
    c = np.maximum(np.cos(th[:, None] - np.asarray(ang)[None]), 0); return ((c / np.maximum(np.asarray(dist), 1e-3)[None]) ** p).sum(1).clip(1e-12) ** (-1 / p)

# ------------------------------------------------ the muscle's own form, and the wound --
def body(P):
    """From the straight muscle to its form: thinner to its ends (models/mu_arm.py draws its mantle by the same rule)."""
    x, y, z = P[:, 0], P[:, 1], P[:, 2]; s = 1 - .30 * (np.abs(y) / LONG) ** 2; return np.stack([x * s, y, (z + AZ) * s - AZ], 1).astype(F)
LIFT, FREE, BULGE, SWELL = 44., 118., 1.3, 9.     # (how far the upper half is lifted away at the cut, how far up that has died away; how far the cut's middle stands up, as a cut muscle's does, and how deep that reaches: mm)
EDGE, ROUND, SINK = 1.9, .19, 3.4     # (soft as it is, a cut muscle has no sharp rim: its face goes over into its side in a round, so deep, over so much of its breadth, and dies away so far under it: mm; the same rule bends the mantle of models/mu_arm.py: sets/mu_arm.js, MU.OPEN)
def wound(P, side):
    """How each place goes when the cut opens (side: -1 the lower end, which stays, 1 the upper)."""
    x, y, z = P[:, 0], P[:, 1], P[:, 2]; q = (x / AX) ** 2 + ((z + AZ) / AZ) ** 2; e = np.clip(1 - q, 0, 1); s9 = np.clip((np.sqrt(q) - 1 + ROUND) / ROUND, 0, 1); o = np.zeros_like(P); o[:, 1] = -side * BULGE * e * np.exp(-np.abs(y) / SWELL) + side * EDGE * (1 - np.sqrt(1 - s9 * s9)) * np.exp(-np.abs(y) / SINK) + (LIFT * (1 - smoothstep(0, FREE, y)) if side > 0 else 0); return o.astype(F)
def opened(P, side): Q = body(P); return Q + wound(Q, side)

# --------------------------------------------------------------------- prisms --
def prism(c, rad, th, rows, side, cap, bend=None, swell=None, wavy=0., crimp=None):
    """One bundle or fibre. c: its middle (x, z); rad: how far it reaches in each direction th; rows: how far under its top, what share of its breadth, whether of the cut face; cap: the height of its cut, how it domes, how rough
    (how much, how fine), how it waves. Its mantle's uv: round it and along it, mm; its cut's: x, z. crimp (mm): a fibre let go of: it waves, and its neighbours with it; and its end is one skin with its mantle, so that thinning cannot tear a lid off it."""
    top, dome, rough, wave = cap; n = len(th); S, f, cut = (np.array([r[k] for r in rows], float) for k in range(3)); cs, sn = np.cos(th), np.sin(th)
    fr = 1 + wave * N3(P1(np.repeat(S, n) * .55, np.tile(th * 1.4, len(S)), c[0] * 3 + c[1])).reshape(len(S), n) * (1 - cut[:, None]); X = c[0] + rad[None] * cs[None] * f[:, None] * fr; Z = c[1] + rad[None] * sn[None] * f[:, None] * fr
    if swell is not None: up9, mask = swell(S, th); fr = fr + up9 * (1 - cut[:, None]) / rad[None]; mask = mask * (1 - cut[:, None]); X = c[0] + rad[None] * cs[None] * f[:, None] * fr; Z = c[1] + rad[None] * sn[None] * f[:, None] * fr
    grain = lambda k, h, N: h * N(P1(X * rough[1] * k, Z * rough[1] * k, c[0])).reshape(X.shape)
    up = -S[:, None] + cut[:, None] * (dome * (1 - f[:, None] ** 2) + grain(1, rough[0], N1) + grain(2.6, .5 * rough[0], N2))
    if bend is not None: e = np.exp(-np.maximum(S, 0) / bend[2])[:, None]; X = X + bend[0] * e; Z = Z + bend[1] * e; w9 = wavy * np.exp(-np.maximum(S, 0) / 2.2); X = X + (w9 * N1(P1(S * .75, c[0] * 1.1, c[1] * 1.1)))[:, None]; Z = Z + (w9 * N2(P1(S * .75, c[0] * 1.1, c[1] * 1.1)))[:, None]
    if crimp: y9 = top - S; X = X + (crimp * (N1(P1(y9 * 1.35, c[0] * 1.9, c[1] * 1.9)) + .16 * N3(P1(y9 * 3.1, c[0] * 11, c[1] * 11))))[:, None]; Z = Z + (crimp * (N2(P1(y9 * 1.35, c[0] * 1.9, c[1] * 1.9 + 4)) + .16 * N3(P1(y9 * 3.1, c[0] * 11 + 5, c[1] * 11))))[:, None]
    Y = top - side * up; P = np.stack([X, Y, Z], -1).astype(F); B = body(P.reshape(-1, 3)); G = (B + wound(B, side)).reshape(P.shape); go = G - B.reshape(P.shape)
    da = np.roll(G, -1, 1) - np.roll(G, 1, 1); dk = np.empty_like(G); dk[1:-1] = G[2:] - G[:-2]; dk[0] = G[1] - G[0]; dk[-1] = G[-1] - G[-2]; N = np.cross(da, dk)
    if (N[:2] * (G - G.mean(1, keepdims=True))[:2]).sum() < 0: N = -N
    N = norm(N); N[-1] = norm(N[-2].mean(0)); K = len(S); k0 = int(np.argmax(cut > 0)) if cut.any() else K - 1
    u = np.concatenate([[0], np.cumsum(np.hypot(np.roll(X[0], -1) - X[0], np.roll(Z[0], -1) - Z[0]))]); a = np.r_[np.arange(n), 0]
    def quad(k, uv, c_):
        V, Nn, g_ = (A[k][:, a].reshape(-1, 3) for A in (G, N, go)); i = (np.arange(len(k) - 1)[:, None] * (n + 1) + np.arange(n)[None]).ravel(); I = np.concatenate([np.stack([i, i + 1, i + n + 1], 1), np.stack([i + 1, i + n + 2, i + n + 1], 1)])
        t = np.cross(V[I[:, 1]] - V[I[:, 0]], V[I[:, 2]] - V[I[:, 0]]); ok = np.linalg.norm(t, axis=1) > 1e-12; I, t = I[ok], t[ok]
        if ((t * Nn[I[:, 0]]).sum(1) < 0).mean() > .5: I = I[:, ::-1]
        q = Mesh(V, I, Nn); q.set(uv=uv.reshape(-1, 2), go=g_, cut=np.full(len(V), c_) if np.isscalar(c_) else np.repeat(c_, n + 1)); q.at.update({} if swell is None else {'mask': mask[k][:, a].ravel()}); return q
    if crimp is not None: return quad(np.arange(K), np.stack(np.broadcast_arrays(u[None], (-S + cut * (1 - f) * rad.mean())[:, None]), -1), cut)
    out = [quad(np.arange(k0 + 1), np.stack(np.broadcast_arrays(u[None], -S[:k0 + 1, None]), -1), 0.)]
    if k0 < K - 1: kk = np.arange(k0, K); out.append(quad(kk, np.stack([X[kk][:, a], Z[kk][:, a]], -1), 1.))
    return join(out)
def tag(m, kind, chance, extra=0., side=-1):     # (kind, whether of a cut (254) and of the upper end (+ 1), a chance number, one more)
    n = len(m.pos); m.set(kind=np.stack([np.full(n, float(kind)), m.at['cut'] * 254 + (side > 0), np.full(n, chance * 255.), np.broadcast_to(np.asarray(extra, F) * 255, (n,))], 1)); m.k = kind; return m

# ------------------------------------------------------- the bundles of the muscle --
ell = lambda g: (g[:, 0] / (AX - .3)) ** 2 + ((g[:, 1] + AZ) / (AZ - .3)) ** 2 < 1
def scatter(n, inside, lo, hi, least):
    out = []; lo, hi = np.array(lo, float), np.array(hi, float)
    while len(out) < n:
        q = lo + R.random(2) * (hi - lo)
        if inside(q[None])[0] and all(np.hypot(*(q - p)) > least for p in out): out.append(q)
        least *= .9995
    return np.array(out)
BIG = even_out(scatter(26, ell, [-AX, -2 * AZ], [AX, 0], 5.6), 3, ell, 3.0)
P = even_out(scatter(330, ell, [-AX, -2 * AZ], [AX, 0], 1.45), 3, ell, .9); big = cKDTree(BIG).query(P + .8 * np.stack([N1(P1(P[:, 0] / 4, P[:, 1] / 4)), N2(P1(P[:, 0] / 4, P[:, 1] / 4))], 1))[1]
HERO = int(np.argmin(np.hypot(P[:, 0] - 1.6, P[:, 1] + 8.6))); NF = len(P); E = cells(P, 1.6)
SITES = [([104, 38, 101], [('nerve', (-2.72, -6.62), .92, 1., .3), ('artery', (-4.42, -6.02), .50, .9, .8), ('vein', (-6.20, -6.85), .66, .62, 2.6), ('vein', (-3.95, -7.15), .30, .7, .4)]),
         ([183, 319], [('nerve', (8.62, -8.18), .78, 1., .6), ('artery', (6.72, -8.05), .42, .92, .2), ('vein', (6.86, -9.00), .40, .66, .3), ('vein', (7.40, -7.25), .30, .7, 1.2)]),
         ([193], [('nerve', (-8.98, -10.02), .46, 1., .1), ('artery', (-8.12, -9.92), .26, .9, .5)]),
         ([112], [('nerve', (1.02, -11.72), .48, 1., .5), ('artery', (.42, -12.62), .26, .9, .9), ('vein', (1.45, -12.70), .28, .7, 0.)]),
         ([6], [('nerve', (14.05, -15.95), .56, 1., .7), ('vein', (14.60, -14.95), .36, .7, .2)]),
         ([232], [('nerve', (-17.55, -11.75), .52, 1., .2), ('artery', (-16.75, -12.25), .28, .9, .6), ('vein', (-17.75, -12.80), .30, .7, .9)])]     # (where bundles of bundles meet some places are not muscle: there run, in loose pale tissue and a little fat, nerve, artery and veins side by side, as they do in every muscle)
VES = [i for a, _ in SITES for i in a]
H = .045 * R.normal(0, 1, NF).clip(-1.5, 1.5) + .10 * N3(P1(BIG[big, 0], BIG[big, 1])); d = P - P[HERO]; near = np.hypot(d[:, 0], d[:, 1]); H = np.where((near < 6) & (d[:, 1] > -.8), np.minimum(H, -.03), H); H[HERO] = 2.3
def walls(i, tight=1.):
    a, d = [], []
    for t, (l, j) in zip(*E[i]): a.append(t); d.append(l - (.032 if big[i] == big[j] else .19) * tight)
    q = np.array([P[i, 0], P[i, 1] + AZ]); r = np.hypot(q[0] / AX, q[1] / AZ)     # (the muscle's own skin is a wall too)
    if r > .5: n = np.array([q[0] / AX ** 2, q[1] / AZ ** 2]); n /= np.hypot(*n); a.append(np.arctan2(n[1], n[0])); d.append((1 / r - 1) * float(q @ n))
    return np.array(a), np.array(d)
MESH = []; CH = R.random(NF)
for i in range(NF):
    if i in VES: continue
    a, dd = walls(i); outer = np.hypot(P[i, 0] / AX, (P[i, 1] + AZ) / AZ) > .72 and P[i, 1] > -AZ - 3; na = 44 if near[i] < 6 else 26; th = np.linspace(0, 2 * np.pi, na, endpoint=False) + .5; rad = shape(th, a, dd, 6 if i == HERO else 15); w = float(rad.mean())
    rows = [(s, 1, 0) for s in ([20, 14, 10, 7, 4.5, 2.4, 1.2, .5] if outer else [9, 4.5, 2.4, 1.2, .5])] + [(.12, 1, 0), (.030, .997, 0), (.006, .984, 1), (0, .95, 1), (0, .70, 1), (0, .42, 1), (0, .18, 1), (0, 0, 1)]; up_ = [(1.4, 1, 0), (.030, .997, 0), (.004, .98, 1), (0, .6, 1), (0, 0, 1)]     # (the upper half's cut looks down: fewer corners)
    if i == HERO: rows = rows[:-7] + [(.55, 1, 0), (.30, .985, 0), (.13, .955, 0), (.04, .905, 0), (.0, .83, 1), (0, .68, 1), (0, .42, 1), (0, .18, 1), (0, 0, 1)]     # (the one that stands out: a soft round end, no post)
    for side in (-1, 1): MESH.append(tag(prism(P[i], rad if side < 0 else rad[::2], th if side < 0 else th[::2], rows if side < 0 else up_, side, (H[i], (.16 if i == HERO else .035) * w, (.030, 1.5), .035)), 8 if i == HERO and side < 0 else 0, CH[i], big[i] % 2, side))
say(NF, 'bundles in', len(BIG), sum(m.tris for m in MESH), 'triangles')

# ------------------------------------------------- the tissue between them, vessels, fat --
def outline(kind, r, flat, turn, th): return r * (1 + (0 if kind == 'nerve' else .05) * np.sin(2 * th + r * 37) + .03 * np.sin(3 * th + r * 91)) * (np.cos(th - turn) ** 2 + (np.sin(th - turn) / flat) ** 2) ** -.5
def inside(x, z, soft=1.):     # (how near a place is to a nerve or a vessel: 1 on its outer line)
    o = np.full(len(x), 9.)
    for _, parts in SITES:
        for kind, c, r, flat, turn in parts: a, b = x - c[0], z - c[1]; o = np.minimum(o, np.hypot(a, b) / outline(kind, r, flat, turn, np.arctan2(b, a)))
    return o
under = lambda x, z: np.where(inside(x, z) < 1.3, .9, 0)     # (it goes down under them)
def ground(x, z):
    """The tissue between the bundles, as it stands in the cut: thin pale walls that go on from one bundle to the next, broader round the bundles of bundles."""
    d, j = cKDTree(P).query(np.stack([x, z], 1), k=3); a = 1 / np.maximum(d, .05) ** 3; h = (np.minimum(H[j], .8) * a).sum(1) / a.sum(1); off = d[:, 1] - d[:, 0]; wide = ((big[j[:, 0]] != big[j[:, 1]]) & (off < 1.0)) | np.isin(j[:, 0], VES); deep = np.where(wide, smoothstep(.40, .85, off), smoothstep(.06, .40, off)) * ~np.isin(j[:, 0], VES)     # (a wall between two bundles stands a hair above them, for the flesh draws back from the knife and it does not; under a bundle it goes down out of the way)
    return h + np.where(wide, .045, -.004) - .24 * deep + .012 * N1(P1(x * 1.1, z * 1.1)) + (.022 * wide + .004) * N2(P1(x * 4.2, z * 4.2, 5.)) - under(x, z) * smoothstep(1.22, .96, inside(x, z)), wide
def sheet(side):
    st = (.26 if QUICK else .17) if side < 0 else .30; X, Z = np.meshgrid(np.arange(-AX, AX + st, st), np.arange(-2 * AZ - .2, .2, st), indexing='ij'); q = P1(X * 3, Z * 3); X = X + st * .3 * N1(q).reshape(X.shape); Z = Z + st * .3 * N2(q).reshape(X.shape); r9 = np.hypot(X / AX, (Z + AZ) / AZ); k9 = np.where((r9 > .990) & (r9 < .990 + 1.5 * st / AZ), .990 / r9, 1.); X = X * k9; Z = (Z + AZ) * k9 - AZ; h, wide = ground(X.ravel(), Z.ravel())
    p = np.stack([X.ravel(), h if side < 0 else .05 - .5 * h, Z.ravel()], 1).astype(F); a, b = X.shape; i = (np.arange(a - 1)[:, None] * b + np.arange(b - 1)[None]).ravel(); I = np.concatenate([np.stack([i, i + 1, i + b], 1), np.stack([i + 1, i + b + 1, i + b], 1)]); I = I[(np.hypot(X / AX, (Z + AZ) / AZ).ravel() < .9901)[I].all(1)]     # (its last corners lie on one line close under the rim)
    G = opened(p, side); m = Mesh(G, I)
    if (m.nrm[:, 1] * -side).mean() < 0: m = Mesh(G, I[:, ::-1])
    m.set(uv=np.stack([X.ravel(), Z.ravel()], 1), go=G - body(p), cut=np.ones(len(G))); return tag(m, 3, .5, wide * 1., side)
MESH += [sheet(-1), sheet(1)]
def rim(side, n=260):     # (the muscle's own sheath, cut across: thin, drawn back a little here and there, from the mantle models/mu_arm.py draws over the round edge to the outermost bundles)
    th = np.linspace(0, 2 * np.pi, n, endpoint=False); cs, sn = np.cos(th), np.sin(th); f = N1(P1(cs * 6, sn * 6)); wd = .035 + .03 * N2(P1(cs * 4, sn * 4, 3.)) + .015 * N1(P1(cs * 19, sn * 19)); L = []
    for d, h in ((.12, -1.3), (.02, -.14), (0, .02), (.02, .04), (.03 + .5 * wd, .04), (.05 + wd, .0), (.40 + wd, -.22), (1.2, -.55)): d = np.broadcast_to(d, (n,)); L.append(np.stack([(AX + .16 - d) * cs, h + .03 * f * (d > .02), (AZ + .16 - d) * sn - AZ], 1))
    V = np.concatenate(L).astype(F) * np.array([1, -side, 1], F); i, j = np.arange(n), (np.arange(n) + 1) % n; I = np.concatenate([np.concatenate([np.stack([k * n + i, k * n + j, (k + 1) * n + i], 1), np.stack([k * n + j, (k + 1) * n + j, (k + 1) * n + i], 1)]) for k in range(len(L) - 1)]); G = V + wound(V, side); m = Mesh(G, I); top = slice(4 * n, 5 * n)
    if (m.nrm[top, 1] * -side).mean() < 0: m = Mesh(G, I[:, ::-1])
    s_ = np.repeat([0, .3, .45, .5, .7, .85, 1.2, 2.0], n); m.set(uv=np.stack([V[:, 0] + .7 * s_ * np.tile(cs, len(L)), V[:, 2] + s_], 1), go=G - V, cut=np.ones(len(G))); return tag(m, 3, .5, .5, side)     # (its picture goes on round the edge)
MESH += [rim(-1), rim(1)]
def pipe(kind, c, r, flat, turn, top, chance):
    # a vessel, cut across, flush with the face: a soft collar that goes over into the tissue round it, its wall, its dark inside (extra: 1 there)
    th = np.linspace(0, 2 * np.pi, 34 if r > .3 else 20, endpoint=False); rad = outline(kind, r, flat, turn, th); w = .24 if kind == 'artery' else .13; q = 1 - w; m = prism(np.asarray(c), rad, th, [(.16, 1 + .26 / r, 0), (.03, 1 + .10 / r, 0), (-.01, 1.01, 0), (0, 1 - .3 * w, 1), (0, 1 - .75 * w, 1), (.05, q, 1), (.22, q * .97, 1), (.50, q * .90, 1), (.62, q * .55, 1), (.64, 0, 1)], -1, (top, 0., (.012, 4.), .02))
    y = (m.pos - m.at['go'])[:, 1]; return tag(m, 4 if kind == 'artery' else 5, chance, ((m.at['cut'] > .5) & (y < top - .035)) * 1.)
def trunk(c, r, top, chance, turn=0.):
    # a nerve, cut across: round cords, each in its own pale ring, in one soft common sheath (extra: how far out in its cord; 1: the sheath)
    n = 34 if r > .6 else 24; th = np.linspace(0, 2 * np.pi, n, endpoint=False); m = prism(np.asarray(c), outline('nerve', r, 1, 0, th), th, [(.16, 1 + .22 / r, 0), (.03, 1 + .08 / r, 0), (-.02, 1.0, 0), (-.03, .95, 1), (0, .86, 1), (.02, .5, 1), (.02, 0, 1)], -1, (top, 0., (.010, 4.), .02)); out = [tag(m, 6, chance, 1.)]
    k = 5 if r > .6 else 3; q = [(.60 * r if k == 5 else .50 * r, turn + 2 * np.pi * i / k + R2.uniform(-.12, .12), (.285 if k == 5 else .37) * r * R2.uniform(.86, 1.12)) for i in range(k)] + ([(.05 * r, 0., .27 * r)] if k == 5 else [])
    for i, (a, w, b) in enumerate(q):
        e, t = c[0] + a * np.cos(w), np.linspace(0, 2 * np.pi, 22 if r > .6 else 14, endpoint=False); rad = b * (1 + .07 * np.sin(2 * t + i * 2.1) + .03 * np.sin(3 * t + i)); m = prism(np.array([e, c[1] + a * np.sin(w)]), rad, t, [(.10, 1.05, 0), (.02, 1.02, 0), (0, .97, 1), (0, .82, 1), (.004, .66, 1), (0, .35, 1), (0, 0, 1)], -1, (top + .045, .12 * b, (.004, 9.), .02)); u = m.at['uv'] - np.array([e, c[1] + a * np.sin(w)], F); f = np.hypot(u[:, 0], u[:, 1]) / np.interp(np.arctan2(u[:, 1], u[:, 0]) % (2 * np.pi), t, rad, period=2 * np.pi); out.append(tag(m, 6, float(R2.random()), np.where(m.at['cut'] > .5, np.clip(f, 0, 1) * .9, .9)))
    return out
R2 = rng(77)     # (its own chance: what is changed here changes nothing further down)
for _, parts in SITES:
    for kind, c, r, flat, turn in parts:
        c = np.array(c); a9 = np.linspace(0, 2 * np.pi, 12); h = float(np.median(ground(c[0] + 1.4 * r * np.cos(a9), c[1] + 1.4 * r * np.sin(a9))[0]))
        MESH += trunk(c, r, h + .05, float(R2.random()), turn) if kind == 'nerve' else [pipe(kind, c, r, flat, turn, h + .045, float(R2.random()))]
v_ = Voronoi(P).vertices; v_ = v_[ell(v_ * 1.02) & (v_[:, 1] > -18)]; v_ = v_[np.argsort(np.hypot(*(v_ - P[HERO]).T))]; lone = []     # (small ones where three bundles meet)
for q in v_:
    if np.hypot(*(q - P[HERO])) > 1.5 and inside(q[None, 0], q[None, 1])[0] > 2 and all(np.hypot(*(q - p)) > 2.4 for p in lone): lone.append(q)
for k, q in enumerate(lone[:26]):
    h = float(ground(q[None, 0], q[None, 1])[0][0]); r = float(R2.uniform(.08, .15)); th = np.linspace(0, 2 * np.pi, 12, endpoint=False); kind = 'artery' if k % 2 else 'vein'; m = prism(q + R2.normal(0, .03, 2), outline(kind, r, .9 if k % 2 else .65, float(R2.uniform(0, 3)), th), th, [(.10, 1.9, 0), (.0, 1.05, 0), (0, .92, 1), (.01, .62 if k % 2 else .8, 1), (.03, .5, 1), (.03, 0, 1)], -1, (h + .035, 0., (.004, 6.), .02)); MESH.append(tag(m, 4 if k % 2 else 5, float(R2.random()), ((m.at['cut'] > .5) & ((m.pos - m.at['go'])[:, 1] < h + .035 - .008)) * 1.))
def drop(c, q, b, squash, side, much=.2, extra=0., wounded=True):     # (fat: a soft drop)
    u = b.pos * (1 + much * N1((b.pos * F(1.3) + (np.asarray(c) * 3).astype(F)).astype(F)))[:, None] * np.array(squash, F); p = (np.asarray(c) + u * q).astype(F); B = body(p); G = B + wound(B, side) if wounded else B; m = Mesh(G, b.idx); m.set(uv=u[:, :2] * q * 4, go=G - B, cut=np.zeros(len(p))); return tag(m, 1, R.random(), extra)
g = np.stack([R.uniform(-AX, AX, 9000), R.uniform(-2 * AZ + .5, -.4, 9000)], 1); g = g[ell(g)]; h, wide = ground(g[:, 0], g[:, 1]); d2, j2 = cKDTree(P).query(g, k=2); inn = wide & (d2[:, 1] - d2[:, 0] < .30) & (N3(P1(g[:, 0] / 3.4, g[:, 1] / 3.4)) > .10) & (np.hypot(*(g - P[HERO]).T) > 1.5) & (inside(g[:, 0], g[:, 1]) > 1.5); g, h = g[inn][:420], h[inn][:420]; b1, b2 = ball(1), ball(2)     # (in the wide seams, in places)
MESH += [drop((x, y - .07, z), float(np.clip(R.lognormal(np.log(.13), .35), .07, .27)), b2, (1.35, .60, 1.35), -1, .16) for (x, z), y in zip(g, h)]
own_ = np.stack([R2.uniform(-AX, AX, 60000), R2.uniform(-2 * AZ, 0, 60000)], 1); own_ = own_[ell(own_) & np.isin(cKDTree(P).query(own_)[1], VES) & (inside(own_[:, 0], own_[:, 1]) > 1.22)]; put = []     # (and in the loose tissue round nerve and vessels: lobules, side by side)
for q in own_:
    if len(put) < 150 and all(np.hypot(*(q - p)) > .17 for p in put): put.append(q); MESH.append(drop((q[0], float(ground(q[None, 0], q[None, 1])[0][0]) - .06, q[1]), float(R2.uniform(.10, .19)), b2, (1.2, .75, 1.2), -1, .14))
say('with what lies between', sum(m.tris for m in MESH))

# ----------------------------------------------------- the bundle the fall ends on: its fibres --
R.bit_generator.state = {'bit_generator': 'PCG64', 'state': {'state': 172432610879164991684649509967547937882, 'inc': 309141390015141504862174807861076180645}, 'has_uint32': 0, 'uinteger': 0}     # (so the fibres stand where they stood, whatever is changed above: the levels under this one are laid on them)
c0 = P[HERO]; a_, d_ = walls(HERO, .6); TH = np.linspace(0, 2 * np.pi, 720, endpoint=False); OUT = shape(TH, a_, d_, 12); reach = lambda q: np.interp(np.arctan2(q[:, 1], q[:, 0]) % (2 * np.pi), TH, OUT, period=2 * np.pi)
inh = lambda g: np.hypot(g[:, 0], g[:, 1]) < reach(g) - .008; w = OUT.max(); n = int((OUT ** 2).mean() * np.pi / (FIB ** 2 * .88)); say('the bundle', round(2 * float(OUT.mean()), 2), 'mm wide,', n, 'fibres')
q = R.uniform(-w, w, (n * 12, 2)); q = q[inh(q)]; _, one = np.unique(np.floor(q / (FIB * .62)).astype(int), axis=0, return_index=True); q = q[np.sort(one)]; FP = even_out(q[:n], 5, inh, FIB); FE = cells(FP, FIB); NB = len(FP)
FALLS = .50     # (the fall ends on the fibre that stands foremost, a little to the right: this far under its bundle's top, mm)
hero = int(np.argmax(FP[:, 1] - 3 * np.abs(FP[:, 0] - .12))); say('fibres', NB, 'the one', FP[hero].round(3))
FP0, OUTER = FP.copy(), .105; FP[hero, 1] += OUTER     # (OUTER: so far, mm, the one fibre is drawn out before its neighbours)
def fshape(i, th, p=5):     # (a fibre's outline; the one drawn forward has room, and is round)
    r = shape(th, *fwalls(i), p); return r if i not in (hero, MATE) else (1.06 if i == hero else .98) * (.30 * r + .70 * r.mean())
def fwalls(i, gap=.0022):
    a, d = [], []
    for t, (l, j) in zip(*FE[i]): a.append(t); d.append(l - gap)
    a.append(np.arctan2(FP0[i][1], FP0[i][0])); d.append(max(float(reach(FP0[i][None])[0]) - float(np.hypot(*FP0[i])), .006)); return np.array(a), np.array(d)
MATE = min((i for i in range(NB) if i != hero), key=lambda i: np.hypot(FP0[i, 0] - FP0[hero, 0] - .050, FP0[i, 1] - FP0[hero, 1] + .012))     # (and its neighbour to the right goes with it most of the way and lies against it, as they lie in a muscle)
FP[MATE] = FP[hero] + np.array([.0535, -.020])
far = np.hypot(FP[:, 0] - FP[hero, 0], FP[:, 1] - FP[hero, 1]); out_ = R.random(NB); FH = H[HERO] + .020 * R.normal(0, 1, NB).clip(-2, 2) + .09 * N1(P1(FP[:, 0] * 2.2, FP[:, 1] * 2.2)); FH[hero] = H[HERO] + .26; FH[MATE] = H[HERO] + .05
lean = R.normal(0, .004, (NB, 2)); lean += np.stack([N1(P1(FP[:, 0] * 2.1, FP[:, 1] * 2.1, 5.)), N2(P1(FP[:, 0] * 2.1, FP[:, 1] * 2.1, 8.))], 1) * .09 * smoothstep(.10, .42, far)[:, None]; lean[hero] = lean[MATE] = 0; e_ = FP / np.maximum(np.hypot(*FP.T), 1e-6)[:, None]; o_ = np.maximum((lean * e_).sum(1), 0) * smoothstep(.34, .10, reach(FP) - np.hypot(*FP.T)); lean -= e_ * o_[:, None]; edge = np.hypot(FP[:, 0], FP[:, 1]) > reach(FP) - .16; FC = R.random(NB); FIBR = []
for i in range(NB):
    lod = 0 if far[i] < .30 else 1 if far[i] < .75 else 2; th = np.linspace(0, 2 * np.pi, (20, 12, 7)[lod], endpoint=False) + R.random(); rad = fshape(i, th); r = float(rad.mean())
    rows = [(s, 1, 0) for s in ([3.2, 2.75, 2.3, 1.9, 1.55, 1.25, 1., .8, .62, .47, .34, .22, .13, .06] if lod == 0 else [3.2, 2.6, 2.1, 1.7, 1.35, 1.05, .8, .58, .4, .24, .11, .04] if edge[i] else [.6, .35, .12, .04])] + ([(.016, 1, 0), (.006, .95, 0), (.001, .84, 1), (0, .60, 1), (0, .30, 1), (0, 0, 1)], [(.012, .98, 0), (.002, .82, 1), (0, .42, 1), (0, 0, 1)], [(.010, .96, 0), (.001, .72, 1), (0, 0, 1)])[lod]
    FIBR.append(tag(prism(c0 + FP[i], rad, th, rows, -1, (FH[i], .10 * r, (.0045, 38.), .03), bend=(lean[i, 0], lean[i, 1], .50), wavy=.05 * float(smoothstep(.06, .45, far[i])), crimp=.034 * float(smoothstep(.05, .32, far[i]))), 7, FC[i], float(i == hero)))
say('its fibres', sum(m.tris for m in FIBR))
# its sleeve, let down: the tissue that held it together, torn off round its top, lowest in front
th = np.linspace(0, 2 * np.pi, 120, endpoint=False); cs, sn = np.cos(th), np.sin(th); rag = 1.35 + .16 * N1(P1(cs * 1.7, sn * 1.7)) + .045 * N2(P1(cs * 6, sn * 6)) + .55 * np.exp(-(((th - np.pi / 2 + np.pi) % (2 * np.pi) - np.pi) / .5) ** 2); rs = shape(th, a_, d_, 12) + .034 + (OUTER + .012) * np.exp(-((np.angle(np.exp(1j * (th - np.arctan2(FP[hero, 1], FP[hero, 0]))))) / .16) ** 2)
V = np.array([np.stack([c0[0] + (rs + o) * cs, H[HERO] - rag - s, c0[1] + (rs + o) * sn], 1) for s, o in ((3.4, .012), (2.4, .014), (1.6, .016), (.9, .018), (.35, .024), (.1, .045), (0, .075), (-.05, .085), (-.03, .070), (.03, .045), (.12, .014))], F); k_, n_ = V.shape[:2]; G = opened(V.reshape(-1, 3), -1)
i = (np.arange(k_ - 1)[:, None] * n_ + np.arange(n_)[None]).ravel(); j = (np.arange(k_ - 1)[:, None] * n_ + (np.arange(n_)[None] + 1) % n_).ravel(); I = np.concatenate([np.stack([i, i + n_, j], 1), np.stack([j, i + n_, j + n_], 1)]); m = Mesh(G, I); g0 = G.reshape(k_, n_, 3)
if ((g0 - g0.mean(1, keepdims=True))[0] * m.nrm.reshape(k_, n_, 3)[0]).sum() < 0: m = Mesh(G, I[:, ::-1])
m.set(uv=np.stack([np.tile((th - np.pi) * rs.mean(), k_), (V[:, :, 1] - H[HERO]).ravel()], 1), go=G - body(V.reshape(-1, 3)), cut=np.zeros(len(G))); FIBR.append(tag(m, 9, .5))
# strands: the tissue between two bundles, drawn out where they came apart
def strand(p, q, r, sag, n=9, sides=4):
    t = np.linspace(0, 1, n)[:, None]; e = R.normal(0, 1, 3) * .10 * np.linalg.norm(q - p); C = p + (q - p) * t + 4 * t * (1 - t) * np.array([0, -sag, 0]) + np.sin(t * np.pi * R.uniform(1, 2.6)) * e; m = tube(C.astype(F), r * (1 + .5 * np.abs(2 * t[:, 0] - 1) ** 3), sides, caps=False)
    B = body(m.pos); M = Mesh(B + wound(B, -1), m.idx, m.nrm); M.set(uv=np.zeros((len(m.pos), 2)), go=M.pos - B, cut=np.zeros(len(m.pos))); return tag(M, 10, R.random())
STR = []

# --------------------------------------------------------- where the fall ends, and which way things lie there --
up = float(fshape(hero, TH)[len(TH) // 4]); F0 = np.array([[c0[0] + FP[hero, 0], FH[hero] - FALLS, c0[1] + FP[hero, 1] + up]], F); FALL = opened(F0, -1)[0]; e = .02
step = lambda v: opened(F0 + np.array(v, F) * F(e), -1)[0] - opened(F0 - np.array(v, F) * F(e), -1)[0]; ax = norm(step([0, 1, 0])); nn = norm(np.cross(step([1, 0, 0]), ax))
say('the fall ends at', FALL.round(4).tolist(), 'along', ax.round(4).tolist(), 'out', nn.round(4).tolist(), 'pitch', round(float(np.degrees(np.arctan2(nn[1], np.hypot(nn[0], nn[2])))), 1), 'yaw', round(float(-np.degrees(np.arctan2(nn[0], nn[2]))), 1))

from scipy.ndimage import gaussian_filter, map_coordinates, maximum_filter, maximum_filter1d, gaussian_filter1d

# ---------------------------------------------- the fibres round the fall, close up: thousandths of a millimetre, x along the fibre, z out of it, the fall's end at 0 --
A3 = np.stack([ax, np.cross(nn, ax), nn]).astype(F); close = lambda G: ((G - FALL) @ A3.T * 1000).astype(F); HOLE = (-.55, .3, 27., 11., .05)     # (HOLE: the window torn into its skin: models/ht_cell.py --arm, WIN, from the fall's end)
def stations(mid, h0, lo, hi): o = [0.]; [o.append(o[-1] + h0 * (1 + (o[-1] / .10) ** 1.6)) for _ in range(400) if o[-1] < 3]; o = np.array(o); q = np.concatenate([-o[::-1], o[1:]]) + mid; return q[(q > lo) & (q < hi)]
FB = []; view = (FP[:, 1] > np.sqrt(np.maximum(.78 ** 2 - FP[:, 0] ** 2, 0)) - .20) | (far < .12); sel = [i for i in np.argsort(far) if far[i] < .95 and view[i] and FP[i, 1] > -.1]
for i in sel:
    mid = FH[i] - (FH[hero] - FALLS); k = 0 if far[i] < .030 else 1 if far[i] < .13 else 2 if far[i] < .28 else 3; na = (110, 52, 28, 16)[k]; th = np.linspace(0, 2 * np.pi, na, endpoint=False) + .3; rad = fshape(i, th); r = float(rad.mean())
    S = stations(mid, (.0022, .0042, .0090, .0200)[k], .012, mid + 1.25); S = np.r_[S[S < mid + 1.05], mid + 1.25]; rows = [(q, 1, 0) for q in S[::-1]] + [(.012, 1, 0), (.006, .975, 0), (.002, .92, 0), (.0005, .83, 1), (0, .72, 1), (0, .56, 1), (0, .38, 1), (0, .18, 1), (0, 0, 1)]
    m = prism(c0 + FP[i], rad, th, rows, -1, (FH[i], .10 * r, (.0045, 38.), .03), bend=(lean[i, 0], lean[i, 1], .50), wavy=.05 * float(smoothstep(.06, .45, far[i])), crimp=.034 * float(smoothstep(.05, .32, far[i]))); FB.append(tag(m, 8 if i == hero else 7, FC[i], 0.)); m.go9 = 1; m.mate = i == MATE
for m in FB: m.pos = close(m.pos); m.nrm = m.nrm @ A3.T; m.at.pop('go')
say(len(FB), 'fibres close up', sum(m.tris for m in FB), 'they end at', round(float(max(m.pos[:, 0].min() for m in FB)), 1))
# what runs over them lies on them: how high they stand, from in front
top_ = Scene(FB); XG, YG = np.arange(-780, 340, 2.), np.arange(-300, 300, 1.); gx, gy = np.meshgrid(XG, YG, indexing='ij'); o_ = np.stack([gx.ravel(), gy.ravel(), np.full(gx.size, 300.)], 1).astype(F); hh = top_.e.run(o_, np.broadcast_to(np.array([0, 0, -1], F), o_.shape).copy(), query='DISTANCE'); hh = np.where(hh > 1e30, -80, 300 - hh).reshape(gx.shape).clip(-80, 90)
soft9 = gaussian_filter(hh, (6, 3)); hat = lambda x, y, H9=hh: map_coordinates(H9, [(np.asarray(x) - XG[0]) / 2., (np.asarray(y) - YG[0]) / 1.], order=1, mode='nearest')
in_hole = lambda x, y, m=1.25: np.hypot((x - HOLE[0]) / HOLE[2], (y - HOLE[1] - HOLE[4] * (x - HOLE[0])) / HOLE[3]) < m
def lay(x, y, r, stiff):     # (a line laid over them, as a hose lies in a furrow: it touches both sides, and is pressed in a little)
    gx9, gy9 = np.gradient(x), np.gradient(y); l9 = np.maximum(np.hypot(gx9, gy9), 1e-6); e = np.linspace(-.96, .96, 13) * r; z = np.max([hat(x - gy9 / l9 * q, y + gx9 / l9 * q) + np.sqrt(r * r - q * q) for q in e], 0) - .30 * r; return gaussian_filter1d(maximum_filter1d(z, 3), stiff)
def run(x, y, z, r, sides, kind, chance, extra=0.): C = np.stack([x, y, z], 1).astype(F); m = tube(C, np.broadcast_to(np.asarray(r, F), (len(C),)).copy(), sides, caps=False); d9 = np.r_[0, np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))]; m.set(uv=np.stack([np.zeros(len(m.pos)), np.repeat(d9, len(m.pos) // len(C))[:len(m.pos)] * 1e-3 - .5], 1), cut=np.zeros(len(m.pos))); e = np.repeat(np.broadcast_to(np.asarray(extra, F), (len(C),)), len(m.pos) // len(C)); return tag(m, kind, chance, e[:len(m.pos)] if len(e) >= len(m.pos) else 0.)
# capillaries: along the furrows between two fibres, from one to the next by short bridges, whose ends go down into the furrows as their own ends go down between the fibres; 6 to 7 um thick, now and then a red cell or a nucleus of their wall swells them
ENDING = [[round(float(z), 3) for z in hat(np.full(7, 64. + a), np.arange(-12, 13, 4.), soft9)] for a in (-9, 0, 9)]; say('under the ending', ENDING)     # (how high the skin stands where the nerve ends: sets/mu_gap.js lays the giver's ending on it)
CAP = []; gR = np.random.default_rng(77)
top9 = gaussian_filter(maximum_filter(hh, (9, 45)), (12, 14))     # (how high the fibres' backs stand round a place: a vessel lies no deeper than some way under them, however wide two of them have come apart)
def furrow(y0, x0, x1):
    x = np.arange(x0, x1, 2.5); y = np.empty(len(x)); e = np.arange(-22, 23.); c = y0 + e[np.argmin(hat(np.full(45, 0.), y0 + e, soft9))]; v = 0
    for k in np.argsort(np.abs(x), kind='stable'):
        if k in (np.argmin(np.abs(x)), np.argmin(np.abs(x)) - 1): c0_ = c; up_ = [c0_, c0_]
        s_ = int(x[k] < 0); e = np.arange(-7, 8.); h9 = hat(np.full(15, x[k]), up_[s_] + e, soft9) + .06 * e ** 2; up_[s_] += float(np.clip(e[np.argmin(h9)] * .35, -1.1, 1.1)); y[k] = up_[s_]
    return x, gaussian_filter1d(y, 5)
for y0 in (-112, -27, 40, 88, 142, -168):
    x, y = furrow(y0, -760, 282 if y0 == -27 else 226); ok = ~in_hole(x, y, 1.6); x, y = x[ok], y[ok]; b9 = 3.1 + .30 * np.sin(x * .21 + y0) + .45 * np.exp(-((x * .031 + y0) % 3.1 - 1.2) ** 2 / .02); CAP.append((x, y)); e8 = x[-1] + 1 - x; z9 = np.maximum(lay(x, y, 3.1, 4), gaussian_filter1d(hat(x, y, top9), 6) - 15) - 75 * smoothstep(80, 0, e8); FB.append(run(x, y, z9, b9, 12, 4, gR.random(), np.exp(-((x * .017 + y0 * .3) % 2.7 - 1.) ** 2 / .012))); FB[-1].mate = y0 == -27
for a9, b9, x0 in ((0, 1, 92), (1, 2, -84), (2, 3, 128), (3, 4, -60), (1, 2, 160), (0, 5, -150)):
    (xa, ya), (xb, yb) = CAP[a9], CAP[b9]; i0, i1 = np.argmin(abs(xa - x0)), np.argmin(abs(xb - x0 - gR.uniform(-45, 45))); t = np.linspace(0, 1, 40); e = t * t * (3 - 2 * t); x = xa[i0] + (xb[i1] - xa[i0]) * e + 16 * np.sin(t * np.pi) * gR.choice((-1, 1)); y = ya[i0] + (yb[i1] - ya[i0]) * t; FB.append(run(x, y, lay(x, y, 2.9, 3) - 1.5 * (smoothstep(.10, 0, t) + smoothstep(.90, 1, t)), 2.9 + .2 * np.sin(t * 9), 12, 4, gR.random(), 0.))
say('with vessels', sum(m.tris for m in FB))

# ----------------------------------------------------------------- what is seen, and its light --
KEYL = norm(np.array([-.45, .62, .64], F)); rays = 40 if QUICK else 100
def fewer(m, at, A, tol, count):     # (fewer triangles the further they lie from where the fall ends: so far off, so coarse)
    d = m.pos - np.asarray(at, F); r = np.maximum(np.linalg.norm(d, axis=1, keepdims=True), 1e-9); Q = (d * (A * np.log1p(r / A) / r)).astype(F); e = float(np.ptp(Q, 0).max()); o = np.zeros(m.idx.size, np.uint32)
    n = simplify_attr(o, m.idx.astype(np.uint32).ravel(), Q, m.nrm, [.12 * tol / e * 40] * 3, 3 * count, tol / e); return tidy(Mesh(m.pos, o[:n].reshape(-1, 3).astype(np.int64), m.nrm, **m.at))
def light(ms, scene, reach_, eps, few=None):
    al = tidy(join(ms)); al = seen(al, scene, 40 if QUICK else 90); n9 = al.tris; al = fewer(al, *few) if few else al; say('seen', n9, 'left', al.tris); bake(al, scene, KEYL, rays=rays, reach=reach_, soft=.22, thick=reach_ * .25, eps=eps); even(al, 'ao', 1); even(al, 'key', 1); return al
def inner(m):     # (more than a millimetre and a half from the cut the bundles stand inside the muscle's own mantle, models/mu_arm.py: there nobody sees them, and here and there one stood through it)
    if m.k not in (0, 2, 3): return m
    y = np.abs((m.pos - m.at['go'])[:, 1])[m.idx].min(1); q = m.pos.mean(0); deep = .1 if np.hypot(q[0] / AX, (q[2] + AZ) / AZ) > .86 else 1.5; o = tidy(Mesh(m.pos, m.idx[y < deep], m.nrm, **m.at));     # (the outermost end behind the rim)
    o.k = m.k; return o
rest = [m for m in map(inner, MESH) if m.k != 8 and m.tris] + STR; one = [m for m in MESH if m.k == 8]
cut = light(rest, Scene(rest + FIBR), 2.2, .004, (FALL, 1.6, .0094, 44000)); whole = light(one, Scene(MESH), 2.2, .004); fib = light(FIBR, Scene(rest + FIBR), .30, .0006, (FALL, .22, .0014, 46000))
say('seen', cut.tris, 'the bundle whole', whole.tris, 'its fibres', fib.tris)
def packed(m, scale, order=cache_order):     # (in the order the graphics chip likes, the wound shut)
    m.set(uv=np.clip(m.at['uv'] / scale + .5, 0, 1)); m = order(m); m.pos = (m.pos - m.at.pop('go')).astype(F); return m
UPTO = []
def ringed(m):     # (what lies near the fall first: close by only that is drawn; ring by ring in the order the graphics chip likes)
    I = m.idx.reshape(-1, 3); r = np.linalg.norm(m.pos[I].mean(1) - FALL, axis=1) - .5 * np.linalg.norm(np.ptp(m.pos[I], axis=1), axis=1); out = []
    for a, b in ((-9, 3.), (3., 5.5), (5.5, 9.), (9., 999)): ok = (r >= a) & (r < b); out.append(cache_order(tidy(Mesh(m.pos, I[ok], m.nrm, **m.at)))); UPTO.append([b, int(sum(o.tris for o in out))])
    say('rings', UPTO); return join(out)
cut, whole, fib = packed(cut, 192., ringed), packed(whole, 192.), packed(fib, 8.)
film(data_file(__file__, 'mu_cut'), meshes={'cut': cut, 'whole': whole, 'fibres': fib}, order=lambda m: m, meta={'upto': UPTO[:-1], 'wound': [0., 0., 34., 29., 18.], 'open': [LIFT, FREE, BULGE, SWELL, AX, AZ, EDGE, ROUND, SINK], 'fall': FALL.tolist(), 'axis': ax.tolist(), 'out': nn.tolist(), 'bundles': NF, 'fibres': NB, 'bundle': c0.tolist(), 'sarc': SARC})
for m in FB: m.set(mate=np.full(len(m.pos), float(getattr(m, 'mate', False))))
nl = tidy(join(FB)); sn = Scene(FB); nl = seen(nl, sn, 40 if QUICK else 90); say('close up', nl.tris); nl = fewer(nl, (0, 0, 0), 22., .10, 62000); K9 = norm(A3 @ KEYL); bake(nl, sn, K9, rays=rays, reach=26., soft=.22, thick=6., eps=.08); even(nl, 'ao', 1); even(nl, 'key', 1)
u9 = nl.at['uv']; nl.set(uv=np.stack([np.clip(u9[:, 0] / 2.4, 0, 1), np.clip((u9[:, 1] + 1.85) / 3.2, 0, 1)], 1)); say('close up, seen', nl.tris)
own9 = nl.at['kind'][nl.idx.reshape(-1, 3)[:, 0], 0] == 8; of9 = lambda ok: tidy(Mesh(nl.pos, nl.idx.reshape(-1, 3)[ok], nl.nrm, **{k: v for k, v in nl.at.items()}))     # (the fibre with the window by itself: its edge is cut in the pixel, all others hide what is behind them for nothing)
mate9 = nl.at.pop('mate')[nl.idx.reshape(-1, 3)[:, 0]] > .5
film(data_file(__file__, 'mu_fibre'), meshes={'fibres': of9(~own9 & ~mate9), 'mate': of9(mate9), 'hero': of9(own9)}, meta={'hole': HOLE, 'ending': ENDING, 'fall_v': float(-FALLS - (FH[hero] - FH[hero])), 'radius': float(np.mean(fshape(hero, TH)) * 1000)})
