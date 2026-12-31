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
def walls(i, tight=1.):
    a, d = [], []
    for t, (l, j) in zip(*E[i]): a.append(t); d.append(l - (.032 if big[i] == big[j] else .19) * tight)
    q = np.array([P[i, 0], P[i, 1] + AZ]); r = np.hypot(q[0] / AX, q[1] / AZ)     # (the muscle's own skin is a wall too)
    if r > .5: n = np.array([q[0] / AX ** 2, q[1] / AZ ** 2]); n /= np.hypot(*n); a.append(np.arctan2(n[1], n[0])); d.append((1 / r - 1) * float(q @ n))
    return np.array(a), np.array(d)
# ---- all the other bundles: how a muscle cut across looks (sections stained and seen under the microscope; broken muscle in the electron microscope): bundles of very unequal size and outline, laid together to larger ones, thin walls
# between the ones and broad felted seams, of uneven width, between the others. A picture of the whole face, a fortieth of a millimetre a place: whose each place is, and how far inside its bundle it lies
from scipy.ndimage import distance_transform_edt, gaussian_filter, gaussian_filter1d, map_coordinates, maximum_filter, maximum_filter1d
from scipy.spatial.distance import cdist
SITES = [[('nerve', (-2.72, -6.62), .92, 1., .3), ('artery', (-4.42, -6.02), .50, .9, .8), ('vein', (-6.20, -6.85), .66, .62, 2.6), ('vein', (-3.95, -7.15), .30, .7, .4)],
         [('nerve', (8.62, -8.18), .78, 1., .6), ('artery', (6.72, -8.05), .42, .92, .2), ('vein', (6.86, -9.00), .40, .66, .3), ('vein', (7.40, -7.25), .30, .7, 1.2)],
         [('nerve', (-8.98, -10.02), .46, 1., .1), ('artery', (-8.12, -9.92), .26, .9, .5)],
         [('nerve', (1.02, -11.72), .48, 1., .5), ('artery', (.42, -12.62), .26, .9, .9), ('vein', (1.45, -12.70), .28, .7, 0.)],
         [('nerve', (14.05, -15.95), .56, 1., .7), ('vein', (14.60, -14.95), .36, .7, .2)],
         [('nerve', (-17.55, -11.75), .52, 1., .2), ('artery', (-16.75, -12.25), .28, .9, .6), ('vein', (-17.75, -12.80), .30, .7, .9)]]     # (where larger bundles meet, nerve, artery and veins run side by side in loose pale tissue and a little fat, as they do in every muscle)
SPINDLE = ((-.92, -6.98), .17)     # (a muscle spindle, one of the muscle's own feelers for stretch: a few very thin fibres in a round coat of their own, in a seam: where, and how thick, mm)
def outline(kind, r, flat, turn, th): return r * (1 + (0 if kind == 'nerve' else .05) * np.sin(2 * th + r * 37) + .03 * np.sin(3 * th + r * 91)) * (np.cos(th - turn) ** 2 + (np.sin(th - turn) / flat) ** 2) ** -.5
def beside(x, z):     # (how far a place is from the nearest nerve or vessel: mm, under 0 in it)
    o = np.full(np.shape(x), 9.)
    for parts in SITES:
        for kind, c, r, flat, turn in parts: a, b = x - c[0], z - c[1]; o = np.minimum(o, np.hypot(a, b) - outline(kind, r, flat, turn, np.arctan2(b, a)))
    return np.minimum(o, np.hypot(x - SPINDLE[0][0], z - SPINDLE[0][1]) - SPINDLE[1])
RL = rng(4); ST = .05 if QUICK else .025; GX, GZ = np.meshgrid(np.arange(-AX - .3, AX + .3, ST), np.arange(-2 * AZ - .3, .3, ST), indexing='ij'); ns = lambda s, N, k=0.: N(P1(GX.ravel() / s, GZ.ravel() / s, k)).reshape(GX.shape)
grid = lambda A, x, z, o=1: map_coordinates(A, [(np.asarray(x) + AX + .3) / ST, (np.asarray(z) + 2 * AZ + .3) / ST], order=o, mode='nearest')
QX, QZ = GX + .80 * ns(5.5, N1) + .26 * ns(1.6, N2) + .07 * ns(.55, N3), GZ + .80 * ns(5.5, N2, 7.) + .26 * ns(1.6, N3, 7.) + .07 * ns(.55, N1, 7.)
def thrown(n, least):
    o = []
    for q in np.stack([RL.uniform(-AX, AX, n), RL.uniform(-2 * AZ, 0, n)], 1):
        if ell(q[None])[0] and all(np.hypot(*(q - p)) > least for p in o): o.append(q)
    return np.array(o)
BIG = thrown(4000, 5.6); BW = RL.uniform(-1.3, 1.3, len(BIG)); gl = np.argmin(np.stack([np.hypot(QX - b[0], QZ - b[1]) - w for b, w in zip(BIG, BW)]), 0); say(len(BIG), 'larger bundles')
c0 = P[HERO]; a_, d_ = walls(HERO, .6); TH = np.linspace(0, 2 * np.pi, 720, endpoint=False); OUT = shape(TH, a_, d_, 12); own9 = lambda x, z: np.hypot(x - c0[0], z - c0[1]) - np.interp(np.arctan2(z - c0[1], x - c0[0]) % (2 * np.pi), TH, OUT, period=2 * np.pi)     # (how far outside the one bundle the way goes to)
SP, TL, LG = RL.choice([.95, 1.2, 1.45, 1.75], len(BIG), p=[.2, .35, .3, .15]), RL.uniform(0, np.pi, len(BIG)), RL.uniform(1.0, 1.55, len(BIG)); lab = np.full(GX.shape, -1); C, CG, CS = [], [], []
def lie(x, z, g): c, s = np.cos(TL[g]), np.sin(TL[g]); return np.stack([(x * c + z * s) / np.sqrt(LG[g]), (z * c - x * s) * np.sqrt(LG[g])], -1)     # (the bundles of one larger bundle are drawn out one way)
for g in range(len(BIG)):
    K = np.flatnonzero((gl == g).ravel()); o, sz = [], []
    for k in RL.permutation(K)[:1500]:
        x, z = GX.flat[k], GZ.flat[k]; s = SP[g] * np.exp(.30 * RL.normal()); q = lie(QX.flat[k], QZ.flat[k], g)
        if own9(x, z) > .34 * s and beside(x, z) > .2 and np.hypot(x / AX, (z + AZ) / AZ) < .97 and all(np.hypot(*(q - p)) > .46 * (s + t) for p, t in zip(o, sz)): o.append(q); sz.append(s); C.append((x, z)); CG.append(g); CS.append(s)
    if o: lab.flat[K] = len(C) - len(o) + np.argmin(cdist(lie(QX.flat[K], QZ.flat[K], g), np.array(o)) - .42 * np.array(sz), 1)
ONE_ = len(C); C.append(tuple(c0)); CG.append(gl.flat[np.argmin(np.hypot(GX - c0[0], GZ - c0[1]))]); CS.append(1.2); lab = np.where(own9(GX, GZ) < .012, ONE_, lab)
def off(A): e = np.zeros(A.shape, bool); e[1:] |= A[1:] != A[:-1]; e[:, 1:] |= A[:, 1:] != A[:, :-1]; e[:-1] |= A[1:] != A[:-1]; e[:, :-1] |= A[:, 1:] != A[:, :-1]; return distance_transform_edt(~e).astype(F) * ST - .5 * ST
d1, d2 = off(lab), off(np.where(lab == ONE_, -7, gl)); d2 = np.where(own9(GX, GZ) < .5, np.maximum(d2, .5 - own9(GX, GZ).clip(0)), d2); s1 = .014 + .062 * np.clip(ns(2.4, N2, 3.) + .25, 0, 1) ** 1.5; s2 = smoothstep(0, .5, own9(GX, GZ)) * (.055 + .50 * np.clip(.42 + .75 * ns(4.2, N1, 5.) + .15 * ns(1.1, N3, 5.), 0, 1) ** 2.2)
near0 = np.hypot(GX - c0[0], GZ - c0[1]); by9 = beside(GX, GZ); IN = np.minimum(np.minimum(d1 - s1, d2 - s2), np.minimum(by9 - .16 - .34 * np.clip(.5 + ns(.9, N2, 9.), 0, 1), (.985 - np.hypot(GX / AX, (GZ + AZ) / AZ)) * AZ)); IN = np.where(lab == ONE_, np.maximum(-own9(GX, GZ), -.01), np.minimum(IN, own9(GX, GZ) - .02)); IN = gaussian_filter(IN.astype(F), .7)
TOP = 2.3; RIGHT, FRONT = np.array([.87, .5]), np.array([-.5, .87])     # (as one looks at the one bundle: what lies to the right of it, what before it)
# round the one bundle others were let go of too, and stand up behind it and beside it, each lower than the last: where (from its middle), how high: mm
RAISED = {int(grid(lab.astype(F), [c0[0] + x], [c0[1] + z], 0)[0]): h for x, z, h in ((1.37, 1.16, .62), (1.39, -.20, 1.95), (2.86, .03, 1.45), (1.0, -1.5, 1.62), (-.93, -.77, 1.02), (-1.44, .45, .26))}
BU = []     # (every bundle: its middle, how far it reaches each way, its height)
for i in range(len(C)):
    k = np.flatnonzero((lab == i).ravel() & (IN > 0).ravel())
    if len(k) * ST * ST < .06: continue
    m = np.array([GX.flat[k].mean(), GZ.flat[k].mean()]) if i != ONE_ else c0
    if grid(lab.astype(F), *m[:, None], 0)[0] != i or grid(IN, *m[:, None])[0] < .05: j = k[np.argmax(IN.flat[k])]; m = np.array([GX.flat[j], GZ.flat[j]])
    na = 48 if np.hypot(*(m - c0)) < 4 else 30 if np.hypot(*(m - c0)) < 8 else 20; th = np.linspace(0, 2 * np.pi, na, endpoint=False) + .5; r9 = np.arange(0, 4., .02); x, z = m[0] + r9[None] * np.cos(th)[:, None], m[1] + r9[None] * np.sin(th)[:, None]; bad = (grid(IN, x, z) <= 0) | (grid(lab, x, z, 0) != i); bad[:, -1] = True; rad = np.maximum(gaussian_filter1d(r9[np.argmax(bad, 1)], .7, mode='wrap'), .04)
    BU.append(dict(i=i, m=m, th=th, rad=rad, g=CG[i], one=i == ONE_, d=float(np.hypot(*(m - c0))), H=TOP if i == ONE_ else RAISED.get(i, float(.028 * RL.normal() + .06 * N3(P1(BIG[CG[i], 0], BIG[CG[i], 1]))[0])), ch=float(RL.random())))
HB = np.full(len(C) + 1, 0., F)
for b in BU: HB[b['i']] = min(b['H'], .06)
w9 = (IN > 0).astype(F); HS = (gaussian_filter(HB[lab] * w9, .16 / ST) + 1e-6) / (gaussian_filter(w9, .16 / ST) + 1e-3)
FAT = smoothstep(-.10, .38, ns(3.1, N3, 11.) + .25 * ns(.9, N1, 11.)) * smoothstep(.10, .22, s2) * smoothstep(.02, .10, s2 - d2 + .06); FAT = np.maximum(FAT, smoothstep(.62, .30, by9) * smoothstep(-.15, .35, ns(1.3, N2, 12.) + .4 * smoothstep(.5, .2, by9))); FAT = gaussian_filter(FAT.astype(F), 1.2)
CLEFT = smoothstep(.12, .40, ns(1.4, N1, 13.) + .3 * ns(.45, N2, 13.)); s9 = np.maximum(-IN, 0); GROUND = HS - .012 - .15 * CLEFT * np.exp(-((s9 - .035) / .030) ** 2) + smoothstep(.03, .16, s9) * (.020 + .050 * ns(.34, N2, 14.) + .035 * ns(.16, N3, 14.)) + .085 * FAT * smoothstep(.02, .14, s9) - .30 * smoothstep(.07, .15, IN) - .7 * smoothstep(.05, -.05, by9)     # (the felt stands a hair proud here, and there it has drawn back from the flesh and leaves a dark cleft)
def ground(x, z): return grid(GROUND, x, z), grid(s2 - d2, x, z) > 0
MESH, SHEATH = [], []
def bundle(b, side, h, r, kind, chance):
    w = float(b['rad'].mean()); rad, th = np.maximum(b['rad'] - r, .03), b['th']; top = [(.10, 1, 0), (.034, .998, 1), (.013, 1 - .025 / w, 1), (.003, 1 - .07 / w, 1), (0, 1 - .15 / w, 1), (0, .45, 1), (0, 0, 1)] if w > .3 else [(.10, 1, 0), (.030, .99, 1), (.008, .90, 1), (0, .6, 1), (0, 0, 1)]; hi = [(h + .5, 1, 0), (h + .05, 1, 0), (h * .8, 1, 0), (h * .55, 1, 0), (h * .3, 1, 0)] if h > .2 else [(1.5, 1, 0), (.4, 1, 0)]
    if side > 0: hi, rad, th = hi[1:], rad[::2], th[::2]; top = [(.03, 1, 0), (.004, .97, 1), (0, 0, 1)]
    MESH.append(tag(prism(b['m'], rad, th, hi + top, side, (h, .010 * w, (.014 if h < .2 else .05, 1.3), .05 if h > .2 else 0.)), kind, chance, .5, side))
for b in BU:
    bundle(b, 1, b['H'] if b['H'] < .2 else 0., 0., 0, b['ch'])
    if b['H'] < .2: bundle(b, -1, b['H'], 0., 0, b['ch'])
    else: bundle(b, -1, b['H'], 0., 8, b['ch']); bundle(b, -1, b['H'] - .12, .13, 0, b['ch'])     # (seen from afar; and its heart, which stands on in it once its fibres have come out of it)
say(len(BU), 'bundles', sum(m.tris for m in MESH), 'triangles')

# ------------------------------------------------- the tissue between them, vessels, fat --
def sheet(side, st, a9=0., b9=99.):     # (st: how fine; only what lies so far from the one bundle)
    X, Z = np.meshgrid(np.arange(-AX, AX + st, st), np.arange(-2 * AZ - .2, .2, st), indexing='ij'); q = P1(X * 3, Z * 3); X = X + st * .3 * N1(q).reshape(X.shape); Z = Z + st * .3 * N2(q).reshape(X.shape); r9 = np.hypot(X / AX, (Z + AZ) / AZ); k9 = np.where((r9 > .990) & (r9 < .990 + 1.5 * st / AZ), .990 / r9, 1.); X = X * k9; Z = (Z + AZ) * k9 - AZ; h, _ = ground(X.ravel(), Z.ravel()); deep = grid(IN, X.ravel(), Z.ravel())
    p = np.stack([X.ravel(), h if side < 0 else .05 - .5 * np.maximum(h, -.3), Z.ravel()], 1).astype(F); a, b = X.shape; i = (np.arange(a - 1)[:, None] * b + np.arange(b - 1)[None]).ravel(); I = np.concatenate([np.stack([i, i + 1, i + b], 1), np.stack([i + 1, i + b + 1, i + b], 1)]); I = I[(np.hypot(X / AX, (Z + AZ) / AZ).ravel() < .9901)[I].all(1)]; I = I if side > 0 else I[(deep[I] < .13).any(1)]; e9 = np.hypot(X.ravel() - c0[0], Z.ravel() - c0[1])[I]; I = I[(e9 > a9).all(1) & (e9 < b9).all(1)]     # (its last corners lie on one line close under the rim)
    G = opened(p, side); m = Mesh(G, I)
    if (m.nrm[:, 1] * -side).mean() < 0: m = Mesh(G, I[:, ::-1])
    m.set(uv=np.stack([X.ravel(), Z.ravel()], 1), go=G - body(p), cut=np.ones(len(G))); return tag(m, 3, .5, grid(FAT, X.ravel(), Z.ravel()).clip(0, 1), side)
MESH += [sheet(-1, .16 if QUICK else .085, 0, 5.2), sheet(-1, .17, 4.8), sheet(1, .34)]
def rim(side, n=260):     # (the muscle's own sheath, cut across: thin, drawn back a little here and there, from the mantle models/mu_arm.py draws over the round edge to the outermost bundles)
    th = np.linspace(0, 2 * np.pi, n, endpoint=False); cs, sn = np.cos(th), np.sin(th); f = N1(P1(cs * 6, sn * 6)); wd = .050 + .05 * N2(P1(cs * 4, sn * 4, 3.)) + .02 * N1(P1(cs * 19, sn * 19)); L = []
    for d, h in ((.12, -1.3), (.02, -.14), (0, .0), (.02, .02), (.03 + .5 * wd, .02), (.05 + wd, .0), (.12 + wd, -.02), (.30 + wd, -.03)): d = np.broadcast_to(d, (n,)); L.append(np.stack([(AX + .16 - d) * cs, h + .02 * f * (d > .02), (AZ + .16 - d) * sn - AZ], 1))
    V = np.concatenate(L).astype(F) * np.array([1, -side, 1], F); i, j = np.arange(n), (np.arange(n) + 1) % n; I = np.concatenate([np.concatenate([np.stack([k * n + i, k * n + j, (k + 1) * n + i], 1), np.stack([k * n + j, (k + 1) * n + j, (k + 1) * n + i], 1)]) for k in range(len(L) - 1)]); G = V + wound(V, side); m = Mesh(G, I); top = slice(4 * n, 5 * n)
    if (m.nrm[top, 1] * -side).mean() < 0: m = Mesh(G, I[:, ::-1])
    s_ = np.repeat([0, .3, .45, .5, .7, .85, 1.2, 2.0], n); m.set(uv=np.stack([V[:, 0] + .7 * s_ * np.tile(cs, len(L)), V[:, 2] + s_], 1), go=G - V, cut=np.ones(len(G))); return tag(m, 2, .5, .5, side)     # (its picture goes on round the edge)
MESH += [rim(-1), rim(1)]
def pipe(kind, c, r, flat, turn, top, chance):
    # a vessel, cut across, flush with the face: a soft collar that goes over into the tissue round it, its wall, its dark inside (extra: 1 there)
    th = np.linspace(0, 2 * np.pi, 34 if r > .3 else 20, endpoint=False); rad = outline(kind, r, flat, turn, th); w = .24 if kind == 'artery' else .13; q = 1 - w; m = prism(np.asarray(c), rad, th, [(.16, 1 + .26 / r, 0), (.03, 1 + .10 / r, 0), (-.01, 1.01, 0), (0, 1 - .3 * w, 1), (0, 1 - .75 * w, 1), (.05, q, 1), (.22, q * .97, 1), (.50, q * .90, 1), (.62, q * .55, 1), (.64, 0, 1)], -1, (top, 0., (.012, 4.), .02))
    y = (m.pos - m.at['go'])[:, 1]; return tag(m, 4 if kind == 'artery' else 5, chance, ((m.at['cut'] > .5) & (y < top - .035)) * 1.)
def trunk(c, r, top, chance, turn=0.):
    # a nerve, cut across: round cords, each in its own pale ring, in one soft common sheath (extra: how far out in its cord; 1: the sheath)
    n = 34 if r > .6 else 24; th = np.linspace(0, 2 * np.pi, n, endpoint=False); m = prism(np.asarray(c), outline('nerve', r, 1, 0, th), th, [(.16, 1 + .22 / r, 0), (.03, 1 + .08 / r, 0), (-.02, 1.0, 0), (-.03, .95, 1), (0, .86, 1), (.02, .5, 1), (.02, 0, 1)], -1, (top, 0., (.010, 4.), .02)); out = [tag(m, 6, chance, 1.)]
    q = [(a * r, turn + w, b * r) for a, w, b in (((.50, 0., .36), (.56, 1.75, .30), (.60, 3.05, .24), (.50, 4.25, .33), (.72, 5.25, .17), (.10, 2.6, .185), (.80, 2.45, .12)) if r > .6 else ((.42, 0., .42), (.50, 2.2, .32), (.48, 4.2, .34), (.80, 3.2, .13)))]     # (no two alike, packed as they come)
    for i, (a, w, b) in enumerate(q):
        e, t = c[0] + a * np.cos(w), np.linspace(0, 2 * np.pi, 22 if r > .6 else 14, endpoint=False); rad = b * (1 + .07 * np.sin(2 * t + i * 2.1) + .03 * np.sin(3 * t + i)); m = prism(np.array([e, c[1] + a * np.sin(w)]), rad, t, [(.10, 1.05, 0), (.02, 1.02, 0), (0, .97, 1), (0, .82, 1), (.004, .66, 1), (0, .35, 1), (0, 0, 1)], -1, (top + .045, .12 * b, (.004, 9.), .02)); u = m.at['uv'] - np.array([e, c[1] + a * np.sin(w)], F); f = np.hypot(u[:, 0], u[:, 1]) / np.interp(np.arctan2(u[:, 1], u[:, 0]) % (2 * np.pi), t, rad, period=2 * np.pi); out.append(tag(m, 6, float(R2.random()), np.where(m.at['cut'] > .5, np.clip(f, 0, 1) * .9, .9)))
    return out
R2 = rng(77)     # (its own chance: what is changed here changes nothing further down)
for parts in SITES:
    for kind, c, r, flat, turn in parts:
        c = np.array(c); a9 = np.linspace(0, 2 * np.pi, 12); h = float(np.median(ground(c[0] + (r + .16) * np.cos(a9), c[1] + (r + .16) * np.sin(a9))[0]))
        MESH += trunk(c, r, h + .05, float(R2.random()), turn) if kind == 'nerve' else [pipe(kind, c, r, flat, turn, h + .045, float(R2.random()))]
lone, k = [], np.flatnonzero(((IN < -.09) & (by9 > .7) & (np.hypot(GX / AX, (GZ + AZ) / AZ) < .93)).ravel())     # (small ones in the seams between the larger bundles)
for j in RL.permutation(k)[:6000]:
    q = np.array([GX.flat[j], GZ.flat[j]])
    if len(lone) < 34 and all(np.hypot(*(q - p)) > (1.2 if np.hypot(*(q - c0)) < 4 else 2.6) for p in lone): lone.append(q)
for k, q in enumerate(lone):
    h = float(ground(q[None, 0], q[None, 1])[0][0]); r = float(RL.uniform(.045, .10)); th = np.linspace(0, 2 * np.pi, 14, endpoint=False); kind = 'artery' if k % 2 else 'vein'; m = prism(q, outline(kind, r, .9 if k % 2 else .65, float(RL.uniform(0, 3)), th), th, [(.10, 1.5, 0), (.0, 1.05, 0), (0, .92, 1), (.01, .62 if k % 2 else .8, 1), (.05, .5, 1), (.05, 0, 1)], -1, (h + .025, 0., (.004, 6.), .02)); MESH.append(tag(m, 4 if k % 2 else 5, float(RL.random()), ((m.at['cut'] > .5) & ((m.pos - m.at['go'])[:, 1] < h + .025 - .008)) * 1.))
def spindle(c, r):     # (its coat of several thin skins, the fluid in it, and in that some seven fibres a fifth as thick as the others)
    c = np.array(c); h = float(np.median(ground(c[0] + (r + .08) * np.cos(np.arange(9)), c[1] + (r + .08) * np.sin(np.arange(9)))[0])) + .03; th = np.linspace(0, 2 * np.pi, 30, endpoint=False); rad = r * (1 + .06 * np.sin(2 * th + 1) + .03 * np.sin(5 * th)); m = prism(c, rad, th, [(.10, 1.25, 0), (.02, 1.05, 0), (0, 1.0, 1), (0, .95, 1), (.012, .91, 1), (.0, .87, 1), (.012, .83, 1), (.022, .80, 1), (.026, .70, 1), (.026, 0, 1)], -1, (h, 0., (.004, 9.), .02)); y = (m.pos - m.at['go'])[:, 1]; MESH.append(tag(m, 6, .4, np.where((m.at['cut'] > .5) & (y < h - .017), .30, 1.)))
    for a, d, q in ((0., 0., .021), (.3, .055, .016), (1.4, .062, .018), (2.5, .058, .014), (3.6, .060, .017), (4.6, .057, .015), (5.5, .063, .013)): e = np.linspace(0, 2 * np.pi, 9, endpoint=False); MESH.append(tag(prism(c + r / .17 * d * np.array([np.cos(a), np.sin(a)]), np.full(9, q * r / .17), e, [(.06, 1, 0), (.006, 1, 0), (0, .84, 1), (0, 0, 1)], -1, (h - .006 + .4 * q, .3 * q, (.002, 30.), .02)), 7, .5 + .05 * a, 0.))
spindle(*SPINDLE)

# ------------------------------------- the ends of single fibres, and fat cells, round the one bundle: only where they stand, how large and how high; the page makes their shapes (sets/mu_cut.js, field) --
rel = np.stack([(GX - c0[0]) * RIGHT[0] + (GZ - c0[1]) * RIGHT[1], (GX - c0[0]) * FRONT[0] + (GZ - c0[1]) * FRONT[1]]); NEARBY = ((rel[0] - .2) / 2.25) ** 2 + ((rel[1] - .45) / 2.4) ** 2 < 1; HT_ = np.full(len(C) + 1, 0., F); TONE = np.full(len(C) + 1, .5, F)
for b in BU: HT_[b['i']], TONE[b['i']] = b['H'], b['ch']
FIELD = []
for b in BU:
    if b['one']: continue
    dx9, dz9 = GX - b['m'][0], GZ - b['m'][1]; ok = (lab == b['i']) & (NEARBY | (b['H'] > .2)) & (IN > (.012 if b['H'] > .2 else .032)) & (np.hypot(dx9, dz9) < np.interp(np.arctan2(dz9, dx9) % (2 * np.pi), b['th'], b['rad'], period=2 * np.pi)); k = np.flatnonzero(ok.ravel())
    if len(k) < 20: continue
    s = FIB * float(RL.uniform(1.0, 1.32)); n = max(4, int(len(k) * ST * ST / (s * s * .88))); g = np.stack([GX.flat[k], GZ.flat[k]], 1); q = g[RL.choice(len(k), min(len(k), n * 5), replace=False)]; _, u = np.unique(np.floor(q / (s * .62)).astype(int), axis=0, return_index=True); q = q[np.sort(u)][:n] if len(u) >= n else q[np.sort(u)]
    for _ in range(4): j = cKDTree(q).query(g)[1]; w = np.bincount(j, minlength=len(q)); c = np.stack([np.bincount(j, g[:, e], len(q)) for e in (0, 1)], 1) / np.maximum(w, 1)[:, None]; q = q[w > 0] + .42 * (c[w > 0] - q[w > 0])
    E9 = cells(q, s * 1.4); th = np.linspace(0, 2 * np.pi, 8, endpoint=False)
    for i, p in enumerate(q):
        a = np.array(E9[i][0] + [0.]); d = np.array([l for l, _ in E9[i][1]] + [.06]); a0 = float(RL.uniform(0, np.pi / 4)); r = np.minimum(shape(th + a0, a, d - .0016, 16), .080); t = np.linspace(.2, 1, 9)[None] * r[:, None]; bad = grid(IN, p[0] + t * np.cos(th + a0)[:, None], p[1] + t * np.sin(th + a0)[:, None]) < .002; r = np.where(bad.any(1), t[np.arange(8), np.argmax(bad, 1)] * .97, r).clip(.006)
        up = HT_[b['i']] + (.014 + .008 * RL.normal() - .03 * (RL.random() < .05) if b['H'] < .2 else .02 + .055 * RL.normal() + .16 * N1(P1(p[0] * 2.1, p[1] * 2.1))[0]); FIELD.append((0, p[0], p[1], float(np.clip(up, -.06, 2.4)), a0, *r, float(np.clip(.25 + .5 * (RL.random() < .45) + .16 * RL.normal(), 0, 1)), 0. if b['H'] < .2 else float(np.clip((b['H'] + .55) / 2.6, 0, 1)) if grid(IN, p[:1], p[1:])[0] < (.13 if b['H'] < .6 else .10) and (p - b['m']) @ FRONT > -.75 * np.hypot(*(p - b['m'])) else .24 if b['H'] < .6 else .13))     # (last: how far down one sees it, in 2.6 mm; 0: a tenth)
print('fibres round it', len(FIELD)); k = np.flatnonzero(((FAT > .35) & (IN < -.03) & (by9 > .02) & NEARBY).ravel()); fat = []
for j in RL.permutation(k)[:30000]:
    q = np.array([GX.flat[j], GZ.flat[j]]); r = float(np.clip(RL.lognormal(np.log(.046), .22), .028, .076))
    if len(fat) < 520 and all(np.hypot(*(q - p[:2])) > .56 * (r + p[2]) for p in fat): fat.append((*q, r))
# (of these only what somebody can see: a line from each end to where one's eyes are on the way, ways/muscle.js, half a unit aside or up as well, and over the heights of all that stands there)
HIGH = np.where(IN > 0, HT_[lab], 0.); TIP = np.array([(f[1], f[3], f[2]) for f in FIELD]); open9 = np.zeros(len(TIP), bool); last9 = np.zeros(len(TIP), bool)
for lw, off9, pitch, yaw in ((-2.06, (-3.2, -2, -3), 40, -10), (-2.3, (-2.3, -1.1, -1.7), 35, -12), (-2.5, (-1.5, -.4, -.6), 30, -14), (-2.65, (-1.1, -.2, 0), 23, -18), (-2.8, (-.6, 0, .4), 16, -22), (-3., (-.3, 0, .4), 8, -26), (-3.4, (-.1, 0, .1), 6, -28)):     # (about where the fall ends, FALL)
    u = 1e3 * 10. ** lw; p9, y9 = np.radians(pitch), np.radians(yaw); see = np.array([np.sin(y9) * np.cos(p9), np.sin(p9), np.cos(y9) * np.cos(p9)]); aside = np.array([np.cos(y9), 0, -np.sin(y9)])
    for a, h in ((0, 0), (-.6, 0), (.6, 0), (0, .5), (0, -.4)):
        d = np.array([2.2511, 2.8543, -7.6771]) + off9 + see * 2.8 * u + aside * a * u + np.array([0, h * u, 0]) - TIP; far9 = np.hypot(d[:, 0], d[:, 2]); hid = np.zeros(len(TIP), bool)
        for s in np.arange(.09, 5., .06): q = TIP + d * (s / far9)[:, None]; hid |= (q[:, 1] < grid(HIGH, q[:, 0], q[:, 2]) - .05) & (s < far9)
        open9 |= ~hid
        if lw < -3.3: last9 |= ~hid & (np.abs((TIP - np.array([2.2511, 2.8543, -7.6771])) @ aside) < 3.4 * u + .3)     # (what is still beside one when one stands before the one fibre)
FIELD = [(*f, float(l)) for f, k, l in zip(FIELD, open9, last9) if k]; say('of them one sees', len(FIELD), 'fat about', np.median(np.array(fat), 0).round(2), 'ground', ground([np.median([q[0] for q in fat])], [np.median([q[1] for q in fat])])[0])
for x, z, r in fat: FIELD.append((1, x, z, float(ground([x], [z])[0][0]) + .10 * r, float(RL.uniform(0, .7)), *(r * (1 + .10 * RL.normal(0, 1, 8).clip(-2, 2))), float(RL.random()), 0., 0.))
say('and fat cells', len(fat))
say('with what lies between', sum(m.tris for m in MESH))

# ----------------------------------------------------- the bundle the fall ends on: its fibres --
R.bit_generator.state = {'bit_generator': 'PCG64', 'state': {'state': 172432610879164991684649509967547937882, 'inc': 309141390015141504862174807861076180645}, 'has_uint32': 0, 'uinteger': 0}     # (so the fibres stand where they stood, whatever is changed above: the levels under this one are laid on them)
reach = lambda q: np.interp(np.arctan2(q[:, 1], q[:, 0]) % (2 * np.pi), TH, OUT, period=2 * np.pi)
inh = lambda g: np.hypot(g[:, 0], g[:, 1]) < reach(g) - .008; w = OUT.max(); n = int((OUT ** 2).mean() * np.pi / (FIB ** 2 * .88)); say('the bundle', round(2 * float(OUT.mean()), 2), 'mm wide,', n, 'fibres')
q = R.uniform(-w, w, (n * 12, 2)); q = q[inh(q)]; _, one = np.unique(np.floor(q / (FIB * .62)).astype(int), axis=0, return_index=True); q = q[np.sort(one)]; FP = even_out(q[:n], 5, inh, FIB); FE = cells(FP, FIB); NB = len(FP)
FALLS = .38     # (the fall ends on the fibre that stands foremost, a little to the right: this far under its bundle's top, mm)
hero = int(np.argmax(FP[:, 1] - 3 * np.abs(FP[:, 0] - .12))); say('fibres', NB, 'the one', FP[hero].round(3))
FP0, OUTER = FP.copy(), .105; FP[hero, 1] += OUTER     # (OUTER: so far, mm, the one fibre is drawn out before its neighbours)
def fshape(i, th, p=5):     # (a fibre's outline; the one drawn forward has room, and is round)
    r = shape(th, *fwalls(i), p); return r if i not in (hero, MATE) else (1.06 if i == hero else .98) * (.30 * r + .70 * r.mean())
def fwalls(i, gap=.0022):
    a, d = [], []
    for t, (l, j) in zip(*FE[i]): a.append(t); d.append(l - gap)
    a.append(np.arctan2(FP0[i][1], FP0[i][0])); d.append(max(float(reach(FP0[i][None])[0]) - float(np.hypot(*FP0[i])), .006)); return np.array(a), np.array(d)
MATE = min((i for i in range(NB) if i != hero), key=lambda i: np.hypot(FP0[i, 0] - FP0[hero, 0] - .050, FP0[i, 1] - FP0[hero, 1] + .012))     # (and its neighbour to the right goes with it most of the way and lies against it, as they lie in a muscle)
FP[MATE] = FP[hero] + np.array([.0535, -.020]); p9 = np.exp(-((FP0[:, 0] - FP0[hero, 0]) / .21) ** 2) * smoothstep(-.35, .0, FP0[:, 1] - FP0[hero, 1]); p9[[hero, MATE]] = 0; FP[:, 1] += .74 * OUTER * p9     # (and those round them bulge out behind them: so it stands in its bundle, not before it)
far = np.hypot(FP[:, 0] - FP[hero, 0], FP[:, 1] - FP[hero, 1]); out_ = R.random(NB); FH = TOP + .020 * R.normal(0, 1, NB).clip(-2, 2) + .09 * N1(P1(FP[:, 0] * 2.2, FP[:, 1] * 2.2)); RH = rng(8); FH += .10 + .16 * N2(P1(FP[:, 0] * 1.1, FP[:, 1] * 1.1)) + .055 * RH.normal(0, 1, NB).clip(-2, 2) - smoothstep(.12, .20, far) * (RH.random(NB) < np.where(reach(FP0) - np.hypot(*FP0.T) < .17, .50, .12)) * RH.uniform(.08, .95, NB); FH[hero] = TOP + .14; FH[MATE] = TOP + .07     # (torn, not cut: no two end at one height, and of the outer ones every other has broken off lower, so that one sees the rows behind)
lean = R.normal(0, .004, (NB, 2)); lean += np.stack([N1(P1(FP[:, 0] * 2.1, FP[:, 1] * 2.1, 5.)), N2(P1(FP[:, 0] * 2.1, FP[:, 1] * 2.1, 8.))], 1) * .09 * smoothstep(.10, .42, far)[:, None]; lean[hero] = lean[MATE] = 0; e_ = FP / np.maximum(np.hypot(*FP.T), 1e-6)[:, None]; o_ = np.maximum((lean * e_).sum(1), 0) * smoothstep(.34, .10, reach(FP) - np.hypot(*FP.T)); lean -= e_ * o_[:, None]; edge = np.hypot(FP[:, 0], FP[:, 1]) > reach(FP) - .16; FC = R.random(NB); FIBR = []
view = (FP[:, 1] > np.sqrt(np.maximum(.78 ** 2 - FP[:, 0] ** 2, 0)) - .36) | (far < .12); sel = [i for i in np.argsort(far) if far[i] < .95 and view[i] and FP[i, 1] > -.1]     # (those that stand close to the one: they are drawn finer as well, for close by, below)
for i in range(NB):
    lod = 0 if far[i] < .30 else 1 if far[i] < .75 else 2; th = np.linspace(0, 2 * np.pi, (20, 12, 7)[lod], endpoint=False) + R.random(); rad = fshape(i, th); r = float(rad.mean())
    rows = [(s, 1, 0) for s in ([3.2, 2.75, 2.3, 1.9, 1.55, 1.25, 1., .8, .62, .47, .34, .22, .13, .06] if lod == 0 else [3.2, 2.6, 2.1, 1.7, 1.35, 1.05, .8, .58, .4, .24, .11, .04] if edge[i] else [2.0, 1.2, .6, .3, .12, .04])] + ([(.010, 1, 0), (.0025, .975, 0), (0, .89, 1), (0, .60, 1), (0, .30, 1), (0, 0, 1)], [(.012, .98, 0), (.002, .82, 1), (0, .42, 1), (0, 0, 1)], [(.010, .96, 0), (.001, .72, 1), (0, 0, 1)])[lod]
    FIBR.append(tag(prism(c0 + FP[i], rad, th, rows, -1, (FH[i], .06 * r, (.0100, 60.), .03), bend=(lean[i, 0], lean[i, 1], .50), wavy=.05 * float(smoothstep(.06, .45, far[i])), crimp=.034 * float(smoothstep(.05, .32, far[i]))), 7, FC[i], 1. if i == hero else .2 if i in sel else 0.))
say('its fibres', sum(m.tris for m in FIBR))
front9 = lambda t: .74 * OUTER * np.exp(-((np.interp(t % (2 * np.pi), TH, OUT, period=2 * np.pi) * np.cos(t) - FP[hero, 0]) / .21) ** 2) * (np.sin(t) > .2)     # (how far the bundle bulges in front)
# its sleeve, let down: the tissue that held it together, torn off round its top, lowest in front
th = np.linspace(0, 2 * np.pi, 300, endpoint=False); cs, sn = np.cos(th), np.sin(th); rag = 1.92 + .16 * N1(P1(cs * 1.7, sn * 1.7)) + .10 * N2(P1(cs * 6, sn * 6)) + .05 * N3(P1(cs * 17, sn * 17)) + .20 * np.exp(-(((th - np.pi / 2 + np.pi) % (2 * np.pi) - np.pi) / .5) ** 2); tongue = sum(h * np.exp(-((((th - np.radians(a) + np.pi) % (2 * np.pi)) - np.pi) / w) ** 2) for a, h, w in ((176, .24, .5), (44, .16, .4), (262, .4, .5), (330, .3, .4))) * np.maximum(1 + .45 * N1(P1(cs * 7, sn * 7, 2.)) + .45 * N2(P1(cs * 17, sn * 17, 5.)) + .25 * N3(P1(cs * 41, sn * 41, 5.)), .1); rag = rag - tongue     # (here and there a piece of it still clings, higher up)
rs = shape(th, a_, d_, 12) + .012 + front9(th) + (.31 * OUTER + .012) * np.exp(-((np.angle(np.exp(1j * (th - np.arctan2(FP[hero, 1], FP[hero, 0]))))) / .10) ** 2)
r9 = np.array([np.mean(fshape(i, TH[::40])) for i in range(NB)]); al9 = FP @ np.stack([cs, sn]); pe9 = np.abs(FP @ np.stack([-sn, cs])); cling = np.where(pe9 < r9[:, None], al9 + np.sqrt(np.maximum((1.04 * r9[:, None]) ** 2 - pe9 ** 2, 0)), 0).max(0); cling = gaussian_filter1d(maximum_filter1d(cling, 3, mode='wrap'), 1.4, mode='wrap') + .010     # (how far out the fibres stand, all round: what still clings to them follows them)
V, TH9 = [], []
for s, o in ((3.4, .004), (2.4, .004), (1.6, .005), (1.1, .005), (.7, .006), (.35, .006), (.16, .007), (.06, .009), (.02, .012), (-.004, .014), (-.004, .011), (.02, .006), (.10, .001)): y9 = TOP - rag - s; k9 = smoothstep(.42, .75, y9); r_ = rs + (cling - rs) * k9 + o; V.append(np.stack([c0[0] + r_ * cs, y9, c0[1] + r_ * sn], 1)); TH9.append(1 - .85 * k9 * smoothstep(-.01, .10, s))
V, TH9 = np.array(V, F), np.array(TH9); k_, n_ = V.shape[:2]; G = opened(V.reshape(-1, 3), -1)
i = (np.arange(k_ - 1)[:, None] * n_ + np.arange(n_)[None]).ravel(); j = (np.arange(k_ - 1)[:, None] * n_ + (np.arange(n_)[None] + 1) % n_).ravel(); I = np.concatenate([np.stack([i, i + n_, j], 1), np.stack([j, i + n_, j + n_], 1)]); m = Mesh(G, I); g0 = G.reshape(k_, n_, 3)
if ((g0 - g0.mean(1, keepdims=True))[0] * m.nrm.reshape(k_, n_, 3)[0]).sum() < 0: m = Mesh(G, I[:, ::-1])
m.set(uv=np.stack([np.tile((th - np.pi) * rs.mean(), k_), (V[:, :, 1] - TOP).ravel()], 1), go=G - body(V.reshape(-1, 3)), cut=np.zeros(len(G))); FIBR.append(tag(m, 9, .5, TH9.ravel()))
# strands: the tissue between two bundles, drawn out where they came apart
def strand(p, q, r, sag, n=9, sides=4):
    t = np.linspace(0, 1, n)[:, None]; e = R.normal(0, 1, 3) * .10 * np.linalg.norm(q - p); C = p + (q - p) * t + 4 * t * (1 - t) * np.array([0, -sag, 0]) + np.sin(t * np.pi * R.uniform(1, 2.6)) * e; m = tube(C.astype(F), r * (1 + .5 * np.abs(2 * t[:, 0] - 1) ** 3), sides, caps=False)
    B = body(m.pos); M = Mesh(B + wound(B, -1), m.idx, m.nrm); M.set(uv=np.zeros((len(m.pos), 2)), go=M.pos - B, cut=np.zeros(len(m.pos))); return tag(M, 10, R.random())
# threads of the tissue that held it all together, torn: they cling to the one bundle, the more the lower, run over the seams and from bundle to bundle; and two rings of small vessels' worth of them hang loose. Each by five places on its way
WOOL, RW = [], rng(12)
def held(t, y, o): r = np.interp(t % (2 * np.pi), TH, OUT, period=2 * np.pi) + front9(t) + o; return np.stack([c0[0] + r * np.cos(t), y, c0[1] + r * np.sin(t)], -1)
for k in range(74):     # (round the bundle)
    y0 = 1.05 * RW.random() ** 1.8; t0 = RW.uniform(0, 2 * np.pi); n = RW.choice([-1, 1]); t = t0 + n * np.cumsum(np.r_[0, RW.uniform(.05, .20, 4)]); y = y0 + np.cumsum(np.r_[0, RW.normal(0, .07, 4)]) - .03; o = .006 + .020 * RW.random() + np.r_[0, .012 * RW.random(3), .03 * RW.random()]; o[0] = -.02; WOOL.append((held(t, y.clip(-.05), o), RW.uniform(.0016, .0045)))
for b in BU:     # (and from one that stands up to the next)
    if b['one'] or b['H'] < .2: continue
    for _ in range(6):
        v = c0 - b['m']; a = np.arctan2(v[1], v[0]) + RW.normal(0, .45); r = np.interp(a % (2 * np.pi), b['th'], b['rad'], period=2 * np.pi); y = b['H'] * RW.uniform(.05, .95); p = np.array([b['m'][0] + r * np.cos(a), y, b['m'][1] + r * np.sin(a)]); t = np.arctan2(p[2] - c0[1], p[0] - c0[0]) + RW.normal(0, .12); q = held(np.array([t]), np.array([y + RW.normal(.05, .18)]), np.array([-.01]))[0]; e = np.linspace(0, 1, 5)[:, None]; WOOL.append((p + (q - p) * e - 4 * e * (1 - e) * np.array([0, RW.uniform(.0, .14), 0]) + RW.normal(0, .012, (5, 3)), RW.uniform(.0018, .0055)))
NW = len(WOOL)
k9 = np.flatnonzero(((IN < -.012) & NEARBY & (by9 > .02) & (own9(GX, GZ) > .05)).ravel())
for j in RW.choice(k9, 230):     # (over the seams, along them and across)
    a = RW.uniform(0, 2 * np.pi); p = np.array([GX.flat[j], GZ.flat[j]]); q = [p]
    for _ in range(4): a += RW.normal(0, .55); q.append(q[-1] + RW.uniform(.05, .15) * np.array([np.cos(a), np.sin(a)]))
    q = np.array(q); y = np.maximum(grid(GROUND, q[:, 0], q[:, 1]), np.where(grid(IN, q[:, 0], q[:, 1]) > 0, .03 + grid(HT_[lab].clip(0, .06), q[:, 0], q[:, 1]), -9)) + np.r_[-.02, .012, .02 + .05 * RW.random() ** 3, .012, -.02]; WOOL.append((np.stack([q[:, 0], y, q[:, 1]], 1), RW.uniform(.0018, .0050)))
STR = []

# --------------------------------------------------------- where the fall ends, and which way things lie there --
up = float(fshape(hero, TH)[len(TH) // 4]); F0 = np.array([[c0[0] + FP[hero, 0], FH[hero] - FALLS, c0[1] + FP[hero, 1] + up]], F); FALL = opened(F0, -1)[0]; e = .02
step = lambda v: opened(F0 + np.array(v, F) * F(e), -1)[0] - opened(F0 - np.array(v, F) * F(e), -1)[0]; ax = norm(step([0, 1, 0])); nn = norm(np.cross(step([1, 0, 0]), ax))
say('the fall ends at', FALL.round(4).tolist(), 'along', ax.round(4).tolist(), 'out', nn.round(4).tolist(), 'pitch', round(float(np.degrees(np.arctan2(nn[1], np.hypot(nn[0], nn[2])))), 1), 'yaw', round(float(-np.degrees(np.arctan2(nn[0], nn[2]))), 1))

from scipy.ndimage import gaussian_filter, map_coordinates, maximum_filter, maximum_filter1d, gaussian_filter1d

# ---------------------------------------------- the fibres round the fall, close up: thousandths of a millimetre, x along the fibre, z out of it, the fall's end at 0 --
A3 = np.stack([ax, np.cross(nn, ax), nn]).astype(F); close = lambda G: ((G - FALL) @ A3.T * 1000).astype(F); HOLE = (-.55, .3, 27., 11., .05)     # (HOLE: the window torn into its skin: models/mu_cell.py, WIN, from the fall's end)
def stations(mid, h0, lo, hi): o = [0.]; [o.append(o[-1] + h0 * (1 + (o[-1] / .10) ** 1.6)) for _ in range(400) if o[-1] < 3]; o = np.array(o); q = np.concatenate([-o[::-1], o[1:]]) + mid; return q[(q > lo) & (q < hi)]
FB = []
for i in sel:
    mid = FH[i] - (FH[hero] - FALLS); k = 0 if far[i] < .030 else 1 if far[i] < .13 else 2 if far[i] < .28 else 3; na = (110, 52, 28, 16)[k]; th = np.linspace(0, 2 * np.pi, na, endpoint=False) + .3; rad = fshape(i, th); r = float(rad.mean())
    S = stations(mid, (.0022, .0042, .0090, .0200)[k], .012, mid + 1.25); S = np.r_[S[S < mid + 1.05], mid + 1.25, mid + 1.7, mid + 2.1]; rows = [(q, 1, 0) for q in S[::-1]] + [(.012, 1, 0), (.005, .995, 0), (.0015, .975, 0), (0, .92, 1), (0, .78, 1), (0, .58, 1), (0, .38, 1), (0, .18, 1), (0, 0, 1)]
    m = prism(c0 + FP[i], rad, th, rows, -1, (FH[i], .06 * r, (.0100, 60.), .03), bend=(lean[i, 0], lean[i, 1], .50), wavy=.05 * float(smoothstep(.06, .45, far[i])), crimp=.034 * float(smoothstep(.05, .32, far[i]))); FB.append(tag(m, 8 if i == hero else 7, FC[i], 0.)); m.go9 = 1; m.mate = i == MATE
for m in FB: m.pos = close(m.pos); m.nrm = m.nrm @ A3.T; m.at.pop('go')
say(len(FB), 'fibres close up', sum(m.tris for m in FB), 'they end at', round(float(max(m.pos[:, 0].min() for m in FB)), 1))
# what runs over them lies on them: how high they stand, from in front
top_ = Scene(FB); XG, YG = np.arange(-780, 340, 2.), np.arange(-300, 300, 1.); gx, gy = np.meshgrid(XG, YG, indexing='ij'); o_ = np.stack([gx.ravel(), gy.ravel(), np.full(gx.size, 300.)], 1).astype(F); hh = top_.e.run(o_, np.broadcast_to(np.array([0, 0, -1], F), o_.shape).copy(), query='DISTANCE'); hh = np.where(hh > 1e30, -80, 300 - hh).reshape(gx.shape).clip(-80, 90)
soft9 = gaussian_filter(hh, (6, 3)); hat = lambda x, y, H9=hh: map_coordinates(H9, [(np.asarray(x) - XG[0]) / 2., (np.asarray(y) - YG[0]) / 1.], order=1, mode='nearest')
in_hole = lambda x, y, m=1.25: np.hypot((x - HOLE[0]) / HOLE[2], (y - HOLE[1] - HOLE[4] * (x - HOLE[0])) / HOLE[3]) < m
def lay(x, y, r, stiff):     # (a line laid over them, as a hose lies in a furrow: it touches both sides, and is pressed in a little)
    gx9, gy9 = np.gradient(x), np.gradient(y); l9 = np.maximum(np.hypot(gx9, gy9), 1e-6); e = np.linspace(-.96, .96, 13) * r; z = np.max([hat(x - gy9 / l9 * q, y + gx9 / l9 * q) + np.sqrt(r * r - q * q) for q in e], 0) - .30 * r; return gaussian_filter1d(maximum_filter1d(z, 3), stiff)
def thinned(C):     # (which of a line's points are enough: it strays from the whole one by no more than a tenth of a thousandth of a millimetre near the fall, by more far off)
    on = np.zeros(len(C), bool); on[[0, -1]] = True; todo = [(0, len(C) - 1)]; tol = .10 + .0035 * np.maximum(np.abs(C[:, 0]) - 60, 0)
    while todo:
        a, b = todo.pop(); u = C[b] - C[a]; l = np.linalg.norm(u)
        if b - a < 2: continue
        w = C[a + 1:b] - C[a]; d = np.linalg.norm(w - np.outer(w @ u / max(l * l, 1e-9), u), axis=1) / tol[a + 1:b]; k = int(np.argmax(d))
        if d[k] > 1 or l > 14 + .12 * abs(C[a + 1 + k][0]): k = a + 1 + (k if d[k] > 1 else (b - a) // 2 - 1); on[k] = True; todo += [(a, k), (k, b)]
    return np.where(on)[0]
def run(x, y, z, r, sides, kind, chance, extra=0.): C = np.stack([x, y, z], 1).astype(F); d9 = np.r_[0, np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))]; i9 = thinned(C.astype(float)); r = np.broadcast_to(np.asarray(r, F), (len(C),))[i9]; extra = np.broadcast_to(np.asarray(extra, F), (len(C),))[i9]; C, d9 = C[i9], d9[i9]; m = tube(C, r.copy(), sides, caps=False); m.set(uv=np.stack([np.zeros(len(m.pos)), np.repeat(d9, len(m.pos) // len(C))[:len(m.pos)] * 1e-3 - .5], 1), cut=np.zeros(len(m.pos))); e = np.repeat(np.broadcast_to(np.asarray(extra, F), (len(C),)), len(m.pos) // len(C)); return tag(m, kind, chance, e[:len(m.pos)] if len(e) >= len(m.pos) else 0.)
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
    x, y = furrow(y0, -760, 282 if y0 == -27 else 226); ok = ~in_hole(x, y, 1.6); x, y = x[ok], y[ok]; b9 = 3.1 + .30 * np.sin(x * .21 + y0) + .45 * np.exp(-((x * .031 + y0) % 3.1 - 1.2) ** 2 / .02); CAP.append((x, y)); e8 = x[-1] + 1 - x; z9 = np.maximum(lay(x, y, 3.1, 4), gaussian_filter1d(hat(x, y, top9), 6) - 15) - 75 * smoothstep(150, 0, e8) ** 1.6; FB.append(run(x, y, z9, b9, 10, 4, gR.random(), np.exp(-((x * .017 + y0 * .3) % 2.7 - 1.) ** 2 / .012))); FB[-1].mate = y0 == -27
for a9, b9, x0 in ((0, 1, 92), (1, 2, -215), (2, 3, 128), (3, 4, -60), (1, 2, 160), (0, 5, -150)):
    (xa, ya), (xb, yb) = CAP[a9], CAP[b9]; i0, i1 = np.argmin(abs(xa - x0)), np.argmin(abs(xb - x0 - gR.uniform(-45, 45))); t = np.linspace(0, 1, 90); e = t * t * (3 - 2 * t); x = xa[i0] + (xb[i1] - xa[i0]) * e + 16 * np.sin(t * np.pi) * gR.choice((-1, 1)); y = ya[i0] + (yb[i1] - ya[i0]) * t; FB.append(run(x, y, lay(x, y, 2.9, 3) - 1.5 * (smoothstep(.10, 0, t) + smoothstep(.90, 1, t)), 2.9 + .2 * np.sin(t * 9), 10, 4, gR.random(), 0.))
say('with vessels', sum(m.tris for m in FB))

# ----------------------------------------------------------------- what is seen, and its light --
KEYL = norm(np.array([-.45, .62, .64], F)); rays = 40 if QUICK else 100
def fewer(m, at, A, tol, count, stiff=40):     # (fewer triangles the further they lie from where the fall ends: so far off, so coarse)
    d = m.pos - np.asarray(at, F); r = np.maximum(np.linalg.norm(d, axis=1, keepdims=True), 1e-9); Q = (d * (A * np.log1p(r / A) / r)).astype(F); e = float(np.ptp(Q, 0).max()); o = np.zeros(m.idx.size, np.uint32)
    n = simplify_attr(o, m.idx.astype(np.uint32).ravel(), Q, m.nrm, [.12 * tol / e * stiff] * 3, 3 * count, tol / e); return tidy(Mesh(m.pos, o[:n].reshape(-1, 3).astype(np.int64), m.nrm, **m.at))
def light(ms, scene, reach_, eps, few=None):
    al = tidy(join(ms)); al = seen(al, scene, 40 if QUICK else 90); n9 = al.tris; al = fewer(al, *few) if few else al; say('seen', n9, 'left', al.tris); bake(al, scene, KEYL, rays=rays, reach=reach_, soft=.22, thick=reach_ * .25, eps=eps); even(al, 'ao', 1); even(al, 'key', 1); return al
def inner(m):     # (more than a millimetre and a half from the cut the bundles stand inside the muscle's own mantle, models/mu_arm.py: there nobody sees them, and here and there one stood through it)
    if m.k not in (0, 2, 3): return m
    y = np.abs((m.pos - m.at['go'])[:, 1])[m.idx].min(1); q = m.pos.mean(0); deep = .1 if np.hypot(q[0] / AX, (q[2] + AZ) / AZ) > .86 else 1.5; o = tidy(Mesh(m.pos, m.idx[y < deep], m.nrm, **m.at));     # (the outermost end behind the rim)
    o.k = m.k; return o
rest = [m for m in map(inner, MESH) if m.k in (0, 2, 3) and m.tris]; small = [m for m in map(inner, MESH) if m.k not in (0, 2, 3, 8) and m.tris]; one = [m for m in MESH if m.k == 8]
cut = light(rest, Scene(rest + small + one + FIBR), 2.2, .004, (FALL + np.array([FRONT[0] * 2.6, 0, FRONT[1] * 2.6]), 2.4, .034, 40000, 90)); tiny = light(small, Scene(rest + small), .8, .002, (FALL, 1.6, .0042, 12000)); say('nerves, vessels', tiny.tris); cut = join([cut, tiny]); whole = light(one, Scene(MESH), 2.2, .004); fib = light(FIBR, Scene(rest + FIBR), .30, .0006, (FALL, .22, .0032, 34000))
say('seen', cut.tris, 'the bundle whole', whole.tris, 'its fibres', fib.tris)
def packed(m, scale, order=cache_order):     # (in the order the graphics chip likes, the wound shut)
    m.set(uv=np.clip(m.at['uv'] / scale + .5, 0, 1)); m = order(m); m.pos = (m.pos - m.at.pop('go')).astype(F); return m
UPTO = []
def ringed(m):     # (what lies near the fall first: close by only that is drawn; ring by ring in the order the graphics chip likes; the upper half last of all, for it is soon over one's head)
    I = m.idx.reshape(-1, 3); r = np.linalg.norm(m.pos[I].mean(1) - FALL, axis=1) - .5 * np.linalg.norm(np.ptp(m.pos[I], axis=1), axis=1); r = np.where(m.pos[I[:, 0], 1] - m.at['go'][I[:, 0], 1] > 15 , 900, r); out = []
    E9 = (-9, 3., 4., 5.5, 7., 9., 12., 16., 22., 40., 999)
    for a, b in zip(E9, E9[1:]): ok = (r >= a) & (r < b); out.append(cache_order(tidy(Mesh(m.pos, I[ok], m.nrm, **m.at)))); UPTO.append([b, int(sum(o.tris for o in out))])
    say('rings', UPTO); return join(out)
def light(m):     # (a smaller file: the leaning in steps of half a degree, the shade in steps of a fiftieth)
    for k in ('ao', 'key', 'thin'):
        if k in m.at: m.at[k] = np.round(m.at[k] * 51) / 51
    q = m.nrm / np.abs(m.nrm).sum(1, keepdims=True).clip(1e-9); b = q[:, 2] < 0; o = q[:, :2].copy(); o[b] = (1 - np.abs(q[b][:, [1, 0]])) * np.where(q[b][:, :2] >= 0, 1, -1); o = np.round(o * 127) / 127; v = np.c_[o, 1 - np.abs(o).sum(1)]; b = v[:, 2] < 0; v[b, :2] = (1 - np.abs(o[b][:, [1, 0]])) * np.where(o[b] >= 0, 1, -1); m.nrm = norm(v).astype(F); return m
def slabs(m, depth, n=5):     # (what stands before the rest first, a slab at a time: what it hides is not worked out)
    I = m.idx.reshape(-1, 3); d = depth(m.pos[I].mean(1)); e = np.quantile(d, np.linspace(0, 1, n + 1)); e[0] -= 1; return join([cache_order(tidy(Mesh(m.pos, I[ok], m.nrm, **m.at))) for a, b in zip(e[-2::-1], e[:0:-1]) for ok in [(d > a) & (d <= b)] if ok.any()])
def parted(m):     # (those of its fibres last that data/mu_fibre.bin has as well: once it is there they are left out)
    I = m.idx.reshape(-1, 3); q = m.at['kind'][I[:, 0], 3]; own = (m.at['kind'][I[:, 0], 0] == 7) & (q > 20); out = [slabs(tidy(Mesh(m.pos, I[ok], m.nrm, **m.at)), lambda p: (p[:, 0] - c0[0]) * FRONT[0] + (p[:, 2] - c0[1]) * FRONT[1]) for ok in (~own, own)]; UPTO.append(int(out[0].tris)); say('without the near ones', UPTO[-1]); return join(out)
cut, whole, fib = packed(cut, 192., ringed), packed(whole, 192.), packed(fib, 8., parted)
FA = np.array(FIELD, float); d9 = np.hypot(FA[:, 1] - c0[0], FA[:, 2] - c0[1]); f9 = (FA[:, 1] - c0[0]) * FRONT[0] + (FA[:, 2] - c0[1]) * FRONT[1]; low9 = (FA[:, 14] < .01) & (FA[:, 0] == 0); FA = FA[np.argsort(-f9 + 49 * (FA[:, 15] < .5) + 99 * low9 + 999 * (FA[:, 0] > 0))]; up9_ = (FA[:, 14] >= .01) & (FA[:, 0] == 0); n9 = [int((up9_ & (FA[:, 15] > .5)).sum()), int(up9_.sum())]; say('that stand up', n9);     # (those that stand up first, of them those still beside one at the end, then those of the face, then the fat; what stands before the others first, so that it hides them before they are worked out)
B9 = body(np.stack([FA[:, 1], FA[:, 3], FA[:, 2]], 1).astype(F)); lo9, sz9 = B9.min(0), np.ptp(B9, 0); W9 = body(np.concatenate([w for w, _ in WOOL]).astype(F)); lw9, sw9 = W9.min(0), np.ptp(W9, 0)
film(data_file(__file__, 'mu_cut'), meshes={'cut': cut, 'whole': whole, 'fibres': fib}, arrays={'wool_p': np.round((W9 - lw9) / sw9 * 65535).astype(np.uint16), 'wool_r': np.round(np.array([r for _, r in WOOL]) / .006 * 255).astype(np.uint8), 'field_p': np.round((B9 - lo9) / sz9 * 65535).astype(np.uint16), 'field_r': np.round(np.c_[FA[:, 5:13] / .09 * 255, FA[:, 13] * 255, FA[:, 4] / 0.8 * 255, FA[:, 14] * 255].clip(0, 255)).astype(np.uint8)}, order=light, meta={'upto': UPTO[:-2], 'fib': UPTO[-1], 'wound': [0., 0., 34., 29., 18.], 'open': [LIFT, FREE, BULGE, SWELL, AX, AZ, EDGE, ROUND, SINK], 'fall': FALL.tolist(), 'axis': ax.tolist(), 'out': nn.tolist(), 'bundles': NF, 'fibres': NB, 'bundle': c0.tolist(), 'sarc': SARC, 'field': [lo9.tolist(), sz9.tolist(), int((FA[:, 0] == 0).sum()), *n9], 'wool': [lw9.tolist(), sw9.tolist(), NW]})
for m in FB: m.set(mate=np.full(len(m.pos), float(getattr(m, 'mate', False))))
nl = tidy(join(FB)); sn = Scene(FB); nl = seen(nl, sn, 40 if QUICK else 90); say('close up', nl.tris); T9 = nl.idx.reshape(-1, 3); w9 = nl.at['kind'][T9[:, 0], 0] == 4; part9 = lambda ok: tidy(Mesh(nl.pos, T9[ok], nl.nrm, **nl.at)); veins = part9(w9); nl = tidy(join([fewer(part9(~w9), (0, 0, 0), 22., .20, 46000), veins])); say('of them vessels', veins.tris); K9 = norm(A3 @ KEYL); bake(nl, sn, K9, rays=rays, reach=300., soft=.22, thick=75., eps=.6); even(nl, 'ao', 1); even(nl, 'key', 1)
u9 = nl.at['uv']; k9 = nl.at['kind']
for c9 in np.unique(k9[(k9[:, 0] > 6) & (k9[:, 0] < 9), 2]):     # (a fibre's bands go by where they lie along it: measured from its torn end they had a step in them, wherever a long triangle began at the tip. And they are in step with the rods in the window: a disc at 1.58, models/mu_cell.py)
    g = (k9[:, 0] > 6) & (k9[:, 0] < 9) & (k9[:, 2] == c9) & (k9[:, 1] < 128); u9[g, 1] = nl.pos[g, 0] * 1e-3 + np.round((np.median(u9[g, 1] - nl.pos[g, 0] * 1e-3) + .00158) / .0026) * .0026 - .00158
    # (and round it from where it looks at us, so that the seam of that measure lies behind it: at its side the bands ran together in a fold)
    f9 = (k9[:, 0] > 6) & (k9[:, 0] < 9) & (k9[:, 2] == c9); t9 = nl.idx.reshape(-1, 3); t9 = nl.pos[t9[f9[t9].all(1)]]; X9 = np.arange(-1860., 420., 40.); E9 = []
    for x0 in X9:
        q9 = []
        for i, j in ((0, 1), (1, 2), (2, 0)): d1, d2 = t9[:, i, 0] - x0, t9[:, j, 0] - x0; o = d1 * d2 < 0; w = d1[o] / (d1[o] - d2[o]); q9.append(t9[o, i, 1] * (1 - w) + t9[o, j, 1] * w)
        q9 = np.concatenate(q9); E9.append((q9.min(), q9.max()) if len(q9) > 3 else (np.nan, np.nan))
    E9 = np.array(E9); ok = ~np.isnan(E9[:, 0])
    if ok.sum() > 3:
        mid9, half9 = (np.interp(nl.pos[f9, 0], X9[ok], gaussian_filter1d(v[ok], 1.5)) for v in (E9.mean(1), np.ptp(E9, 1) / 2)); half9 = np.median(half9); a9 = np.arcsin(np.clip((nl.pos[f9, 1] - mid9) / half9, -1, 1)) * half9 * 1e-3; o9 = u9[f9, 0]; fr = np.abs(nl.pos[f9, 1] - mid9) < .7 * half9; s9 = 1. if np.corrcoef(a9[fr], o9[fr])[0, 1] > 0 else -1.; u9[f9, 0] = np.clip(s9 * a9 + np.median(o9[fr] - s9 * a9[fr]), 0, 2.4)
        if c9 in k9[k9[:, 0] == 8][:1, 2]: say('round', int(c9), s9, half9.round(1), np.percentile(np.abs(o9[fr] - u9[f9, 0][fr]) * 1e3, [50, 90]).round(2))
nl.set(uv=np.stack([np.clip(u9[:, 0] / 2.4, 0, 1), np.clip((u9[:, 1] + 2.35) / 3.2, 0, 1)], 1)); say('close up, seen', nl.tris)
own9 = nl.at['kind'][nl.idx.reshape(-1, 3)[:, 0], 0] == 8; of9 = lambda ok: tidy(Mesh(nl.pos, nl.idx.reshape(-1, 3)[ok], nl.nrm, **{k: v for k, v in nl.at.items()}))     # (the fibre with the window by itself: its edge is cut in the pixel, all others hide what is behind them for nothing)
mate9 = nl.at.pop('mate')[nl.idx.reshape(-1, 3)[:, 0]] > .5
film(data_file(__file__, 'mu_fibre'), meshes={'fibres': slabs(of9(~own9 & ~mate9), lambda p: p[:, 2]), 'mate': of9(mate9), 'hero': of9(own9)}, order=light, meta={'hole': HOLE, 'ending': ENDING, 'fall_v': float(-FALLS - (FH[hero] - FH[hero])), 'radius': float(np.mean(fshape(hero, TH)) * 1000)})
