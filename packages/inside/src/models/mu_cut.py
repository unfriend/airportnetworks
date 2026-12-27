"""The cut through the biceps, and the few fibres it leads to: data/mu_cut.bin (sets/mu_cut.js), and the few fibres it ends on, close up: data/mu_fibre.bin (sets/mu_fibre.js); where every number comes from: notes/mu_cut.md, notes/mu_fibre.md.
usage: node tools/forms/python.mjs packages/inside/src/models/mu_cut.py [--quick]
Our own shape, grown from numbers: no scan and nobody's picture is in it. The frame is the branch's: millimetres, x across the arm, y up along the muscle, z out of it; the muscle's skin at the origin.
How it is made: bundles, bundles of bundles and single fibres are the cells of crowded points (each place belongs to the nearest), rounded and set apart by the tissue between them, and drawn along the muscle as prisms.
One cut goes across; the two ends draw back from each other, as a cut muscle's do, most at the surface: so the wound gapes and its lower face looks up at us. The corners are written with the wound shut; the set opens it by the
same rule (wound; sets/mu_cut.js, muWound), and lays it all under the figure's own arm (the table form: how far her or his flesh stands before or behind our straight muscle). The muscle's skin is that flesh itself
(data/shell.bin, models/shell_open.py: a hair's breadth before it), slit along the cut and drawn back from it: so from afar our arm is the figure's own. When shell.bin's arms change this runs again."""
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
    """From the straight muscle to its form: thinner to its ends, all its bundles swaying together."""
    x, y, z = P[:, 0], P[:, 1], P[:, 2]; s = 1 - .30 * (np.abs(y) / LONG) ** 2; far = (np.abs(y) / 30).clip(0, 1); q = np.stack([x / 15, y / 34, z / 15], 1).astype(F)
    return np.stack([x * s + 1.1 * N1(q) * far, y, (z + AZ) * s - AZ + .7 * N2(q) * far], 1).astype(F)
GAPE, BULGE, REACH, DEEP, HALF = 11., 3.4, 34., 25., 18.     # (how far each end draws back and swells, how far that reaches along the muscle, how deep the cut is, half its length: mm)
def wound(P, side):
    """How each place goes when the wound opens (side: -1 the lower end, 1 the upper)."""
    x, y, z = P[:, 0], P[:, 1], P[:, 2]; g = np.clip(1 - (x / HALF) ** 2, 0, 1) ** .8; s = np.clip((z + DEEP) / DEEP, 0, 1.2); w = np.exp(-np.abs(y) / REACH); return np.stack([.05 * x * g * s * w, side * GAPE * g * s ** 1.15 * w, BULGE * g * s ** 1.5 * w], 1).astype(F)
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
VES = [int(np.argmin(np.hypot(P[:, 0] - a, P[:, 1] - b) + 9 * (np.arange(NF) == HERO))) for a, b in ((-5.4, -9.4), (8.8, -7.2))]      # (two of the places are not muscle: there run vessels and a nerve)
H = .17 * R.normal(0, 1, NF).clip(-1.5, 1.5) + .5 * N3(P1(BIG[big, 0], BIG[big, 1])); d = P - P[HERO]; near = np.hypot(d[:, 0], d[:, 1]); H = np.where((near < 6) & (d[:, 1] > -.8), np.minimum(H, -.1), H); H[HERO] = 2.3
def walls(i, tight=1.):
    a, d = [], []
    for t, (l, j) in zip(*E[i]): a.append(t); d.append(l - (.032 if big[i] == big[j] else .19) * tight)
    q = np.array([P[i, 0], P[i, 1] + AZ]); r = np.hypot(q[0] / AX, q[1] / AZ)     # (the muscle's own skin is a wall too)
    if r > .5: n = np.array([q[0] / AX ** 2, q[1] / AZ ** 2]); n /= np.hypot(*n); a.append(np.arctan2(n[1], n[0])); d.append((1 / r - 1) * float(q @ n))
    return np.array(a), np.array(d)
MESH = []; CH = R.random(NF)
for i in range(NF):
    if i in VES or P[i, 1] < -DEEP - .5: continue
    a, dd = walls(i); outer = np.hypot(P[i, 0] / AX, (P[i, 1] + AZ) / AZ) > .72 and P[i, 1] > -AZ - 3; na = 44 if near[i] < 6 else 26; th = np.linspace(0, 2 * np.pi, na, endpoint=False) + .5; rad = shape(th, a, dd, 15); w = float(rad.mean())
    rows = [(s, 1, 0) for s in ([20, 14, 10, 7, 4.5, 2.4, 1.2, .5] if outer else [9, 4.5, 2.4, 1.2, .5])] + [(.20, 1, 0), (.055, .992, 0), (.014, .972, 1), (0, .92, 1), (0, .70, 1), (0, .42, 1), (0, .18, 1), (0, 0, 1)]
    for side in (-1, 1): MESH.append(tag(prism(P[i], rad, th, rows, side, (H[i] + (.04 if side > 0 else 0), .10 * w, (.07, 1.5), .035)), 8 if i == HERO and side < 0 else 0, CH[i], big[i] % 2, side))
say(NF, 'bundles in', len(BIG), sum(m.tris for m in MESH), 'triangles')

# ------------------------------------------------- the tissue between them, vessels, fat --
def ground(x, z):
    """The tissue between the bundles, as it stands in the cut: a little under the bundles round it, in the wide seams higher, frayed."""
    d, j = cKDTree(P).query(np.stack([x, z], 1), k=3); a = 1 / np.maximum(d, .05) ** 3; h = (np.minimum(H[j], .8) * a).sum(1) / a.sum(1); wide = ((big[j[:, 0]] != big[j[:, 1]]) & (d[:, 1] - d[:, 0] < 1.0)) | np.isin(j[:, 0], VES)
    return h - .11 + .05 * wide + .06 * N1(P1(x * 1.1, z * 1.1)) + .07 * N2(P1(x * 4.2, z * 4.2, 5.)), wide
def sheet(side):
    st = .30 if QUICK else .22; X, Z = np.meshgrid(np.arange(-AX, AX + st, st), np.arange(-DEEP - .5, .2, st), indexing='ij'); q = P1(X * 3, Z * 3); X = X + st * .3 * N1(q).reshape(X.shape); Z = Z + st * .3 * N2(q).reshape(X.shape); h, wide = ground(X.ravel(), Z.ravel())
    p = np.stack([X.ravel(), h if side < 0 else h + 1., Z.ravel()], 1).astype(F); a, b = X.shape; i = (np.arange(a - 1)[:, None] * b + np.arange(b - 1)[None]).ravel(); I = np.concatenate([np.stack([i, i + 1, i + b], 1), np.stack([i + 1, i + b + 1, i + b], 1)]); I = I[ell(np.stack([X.ravel(), Z.ravel()], 1))[I].all(1)]
    G = opened(p, side); m = Mesh(G, I)
    if (m.nrm[:, 1] * -side).mean() < 0: m = Mesh(G, I[:, ::-1])
    m.set(uv=np.stack([X.ravel(), Z.ravel()], 1), go=G - body(p), cut=np.ones(len(G))); return tag(m, 3, .5, wide * 1., side)
MESH += [sheet(-1), sheet(1)]
def pipe(c, r, wall, flat, kind, top, chance=.5, turn=0.):
    th = np.linspace(0, 2 * np.pi, 30, endpoint=False); rad = r * (1 + .06 * np.sin(2 * th + chance * 9) + .04 * np.sin(5 * th)) * (np.cos(th - turn) ** 2 + (np.sin(th - turn) / flat) ** 2) ** -.5; q = 1 - wall / r
    return tag(prism(np.asarray(c), rad, th, [(3, 1, 0), (1.2, 1, 0), (.4, 1, 0), (.08, 1, 0), (0, 1 - .3 * wall / r, 1), (0, 1 - .7 * wall / r, 1), (.07, q, 1), (.5, q * .97, 1), (1.3, q * .9, 1), (2.2, q * .7, 1), (2.6, 0, 1)], -1, (top, 0., (.02, 4.), .05)), kind, chance)
def cord_(c, r, top, chance):
    th = np.linspace(0, 2 * np.pi, 24, endpoint=False); return tag(prism(np.asarray(c), r * (1 + .05 * np.sin(3 * th + chance * 7)), th, [(3, 1, 0), (1.2, 1, 0), (.3, 1, 0), (.06, .99, 0), (0, .93, 1), (0, .75, 1), (0, .4, 1), (0, 0, 1)], -1, (top, .10 * r, (.03, 5.), .03)), 6, chance)
for k, v in enumerate(VES):
    c = P[v]; h = float(ground(c[None, 0], c[None, 1])[0][0]); w = 1 if k == 0 else .72
    MESH += [pipe(c + w * np.array([.05, .30]), .46 * w, .15 * w, .92, 4, h + .75, .2), pipe(c + w * np.array([-.72, -.12]), .50 * w, .055 * w, .62, 5, h + .42, .6, .5), pipe(c + w * np.array([.72, -.22]), .42 * w, .05 * w, .55, 5, h + .34, .8, 2.3)] + [cord_(c + w * np.array([.05 + .24 * np.cos(q), -.62 + .20 * np.sin(q)]), .17 * w, h + .55 + .06 * q, .1 * q) for q in (0, 2.1, 4.2)]
v_ = Voronoi(P).vertices; v_ = v_[ell(v_ * 1.02) & (v_[:, 1] > -18)]; v_ = v_[np.argsort(np.hypot(*(v_ - P[HERO]).T))]; lone = []     # (small ones where three bundles meet)
for q in v_:
    if all(np.hypot(*(q - p)) > 2.4 for p in lone): lone.append(q)
for k, q in enumerate(lone[:26]):
    h = float(ground(q[None, 0], q[None, 1])[0][0]); r = R.uniform(.09, .17); MESH.append(pipe(q + R.normal(0, .03, 2), r, r * (.34 if k % 2 else .14), .9 if k % 2 else .6, 4 if k % 2 else 5, h + R.uniform(.12, .30), R.random(), R.uniform(0, 3)))
def drop(c, q, b, squash, side, much=.2, extra=0., wounded=True):     # (fat: a soft drop)
    u = b.pos * (1 + much * N1((b.pos * F(1.3) + (np.asarray(c) * 3).astype(F)).astype(F)))[:, None] * np.array(squash, F); p = (np.asarray(c) + u * q).astype(F); B = body(p); G = B + wound(B, side) if wounded else B; m = Mesh(G, b.idx); m.set(uv=u[:, :2] * q * 4, go=G - B, cut=np.zeros(len(p))); return tag(m, 1, R.random(), extra)
g = np.stack([R.uniform(-AX, AX, 9000), R.uniform(-DEEP + 3, -.4, 9000)], 1); g = g[ell(g)]; h, wide = ground(g[:, 0], g[:, 1]); d2, j2 = cKDTree(P).query(g, k=2); inn = wide & (d2[:, 1] - d2[:, 0] < .35) & (N3(P1(g[:, 0] / 5, g[:, 1] / 5)) > .06); g, h = g[inn][:420], h[inn][:420]; b1, b2 = ball(1), ball(2)     # (in the wide seams, in places)
MESH += [drop((x, y + .02, z), R.uniform(.12, .27), b1, (1.15, .55, 1.15), -1) for (x, z), y in zip(g, h)]
say('with what lies between', sum(m.tris for m in MESH))

# ----------------------------------------------------- the bundle the fall ends on: its fibres --
c0 = P[HERO]; a_, d_ = walls(HERO, .6); TH = np.linspace(0, 2 * np.pi, 720, endpoint=False); OUT = shape(TH, a_, d_, 12); reach = lambda q: np.interp(np.arctan2(q[:, 1], q[:, 0]) % (2 * np.pi), TH, OUT, period=2 * np.pi)
inh = lambda g: np.hypot(g[:, 0], g[:, 1]) < reach(g) - .008; w = OUT.max(); n = int((OUT ** 2).mean() * np.pi / (FIB ** 2 * .88)); say('the bundle', round(2 * float(OUT.mean()), 2), 'mm wide,', n, 'fibres')
q = R.uniform(-w, w, (n * 12, 2)); q = q[inh(q)]; _, one = np.unique(np.floor(q / (FIB * .62)).astype(int), axis=0, return_index=True); q = q[np.sort(one)]; FP = even_out(q[:n], 5, inh, FIB); FE = cells(FP, FIB); NB = len(FP)
FALLS = .33     # (the fall ends on the fibre that stands foremost, a little to the right: this far under its bundle's top, mm)
hero = int(np.argmax(FP[:, 1] - 3 * np.abs(FP[:, 0] - .12))); say('fibres', NB, 'the one', FP[hero].round(3))
def fwalls(i, gap=.0022):
    a, d = [], []
    for t, (l, j) in zip(*FE[i]): a.append(t); d.append(l - gap)
    a.append(np.arctan2(FP[i][1], FP[i][0])); d.append(max(float(reach(FP[i][None])[0]) - float(np.hypot(*FP[i])), .006)); return np.array(a), np.array(d)
far = np.hypot(FP[:, 0] - FP[hero, 0], FP[:, 1] - FP[hero, 1]); out_ = R.random(NB); FH = H[HERO] + .07 * R.normal(0, 1, NB).clip(-2, 2) + .16 * N1(P1(FP[:, 0] * 2.2, FP[:, 1] * 2.2)); FH += np.where((out_ < .05) & (far > .05), R.uniform(.1, .5, NB), 0) - np.where((out_ > .95) & (far > .05), R.uniform(.1, .35, NB), 0); FH[hero] = H[HERO] + .06
lean = R.normal(0, .010, (NB, 2)) * np.where(out_ < .05, 5, 1)[:, None]; lean += np.stack([N1(P1(FP[:, 0] * 2.1, FP[:, 1] * 2.1, 5.)), N2(P1(FP[:, 0] * 2.1, FP[:, 1] * 2.1, 8.))], 1) * .16 * smoothstep(.10, .42, far)[:, None]; lean[hero] = 0; edge = np.hypot(FP[:, 0], FP[:, 1]) > reach(FP) - .16; FC = R.random(NB); FIBR = []
for i in range(NB):
    a, dd = fwalls(i); lod = 0 if far[i] < .30 else 1 if far[i] < .75 else 2; th = np.linspace(0, 2 * np.pi, (20, 12, 7)[lod], endpoint=False) + R.random(); rad = shape(th, a, dd, 5); r = float(rad.mean())
    rows = [(s, 1, 0) for s in ([3.2, 2.75, 2.3, 1.9, 1.55, 1.25, 1., .8, .62, .47, .34, .22, .13, .06] if lod == 0 else [3.2, 2.6, 2.1, 1.7, 1.35, 1.05, .8, .58, .4, .24, .11, .04] if edge[i] else [.6, .35, .12, .04])] + ([(.016, 1, 0), (.006, .95, 0), (.001, .84, 1), (0, .60, 1), (0, .30, 1), (0, 0, 1)], [(.012, .98, 0), (.002, .82, 1), (0, .42, 1), (0, 0, 1)], [(.010, .96, 0), (.001, .72, 1), (0, 0, 1)])[lod]
    FIBR.append(tag(prism(c0 + FP[i], rad, th, rows, -1, (FH[i], .10 * r, (.0045, 38.), .03), bend=(lean[i, 0], lean[i, 1], .50), wavy=.16 * float(smoothstep(.06, .45, far[i])), crimp=.085 * float(smoothstep(.05, .32, far[i]))), 7, FC[i]))
say('its fibres', sum(m.tris for m in FIBR))
# its sleeve, let down: the tissue that held it together, torn off round its top, lowest in front
th = np.linspace(0, 2 * np.pi, 120, endpoint=False); cs, sn = np.cos(th), np.sin(th); rag = 1.15 + .42 * N1(P1(cs * 1.7, sn * 1.7)) + .22 * N2(P1(cs * 6, sn * 6)) + .9 * np.exp(-(((th - np.pi / 2 + np.pi) % (2 * np.pi) - np.pi) / .5) ** 2); rs = shape(th, a_, d_, 12)
V = np.array([np.stack([c0[0] + (rs + o) * cs, H[HERO] - rag - s, c0[1] + (rs + o) * sn], 1) for s, o in ((3.4, .012), (2.4, .014), (1.6, .016), (.9, .018), (.35, .024), (.1, .045), (0, .075), (-.05, .085), (-.03, .070), (.03, .045), (.12, .014))], F); k_, n_ = V.shape[:2]; G = opened(V.reshape(-1, 3), -1)
i = (np.arange(k_ - 1)[:, None] * n_ + np.arange(n_)[None]).ravel(); j = (np.arange(k_ - 1)[:, None] * n_ + (np.arange(n_)[None] + 1) % n_).ravel(); I = np.concatenate([np.stack([i, i + n_, j], 1), np.stack([j, i + n_, j + n_], 1)]); m = Mesh(G, I); g0 = G.reshape(k_, n_, 3)
if ((g0 - g0.mean(1, keepdims=True))[0] * m.nrm.reshape(k_, n_, 3)[0]).sum() < 0: m = Mesh(G, I[:, ::-1])
m.set(uv=np.stack([np.tile((th - np.pi) * rs.mean(), k_), (V[:, :, 1] - H[HERO]).ravel()], 1), go=G - body(V.reshape(-1, 3)), cut=np.zeros(len(G))); FIBR.append(tag(m, 9, .5))
# strands: the tissue between two bundles, drawn out where they came apart
def strand(p, q, r, sag, n=9, sides=4):
    t = np.linspace(0, 1, n)[:, None]; e = R.normal(0, 1, 3) * .10 * np.linalg.norm(q - p); C = p + (q - p) * t + 4 * t * (1 - t) * np.array([0, -sag, 0]) + np.sin(t * np.pi * R.uniform(1, 2.6)) * e; m = tube(C.astype(F), r * (1 + .5 * np.abs(2 * t[:, 0] - 1) ** 3), sides, caps=False)
    B = body(m.pos); M = Mesh(B + wound(B, -1), m.idx, m.nrm); M.set(uv=np.zeros((len(m.pos), 2)), go=M.pos - B, cut=np.zeros(len(m.pos))); return tag(M, 10, R.random())
STR = []; order = np.argsort(near)
for _ in range(260 if QUICK else 420):
    i = int(order[min(int(R.exponential(14)), NF - 1)]) if R.random() < .7 else int(R.integers(NF))
    if P[i, 1] < -20 or not E[i][1]: continue
    j = E[i][1][int(R.integers(len(E[i][1])))][1]; f = P[j] - P[i]; f = f / np.hypot(*f); o = np.array([-f[1], f[0]]); p = P[i] + f * shape(np.array([np.arctan2(f[1], f[0])]), *walls(i))[0] * .97 + o * R.normal(0, .35); q = P[j] - f * shape(np.array([np.arctan2(-f[1], -f[0])]), *walls(j))[0] * .97 + o * R.normal(0, .35)
    y0, y1 = H[i] - R.uniform(.05, .8), H[j] - R.uniform(.05, .8); STR.append(strand(np.array([p[0], min(y0, y1 + 1.2), p[1]]), np.array([q[0], min(y1, y0 + 1.2), q[1]]), R.uniform(.006, .022), R.uniform(-.1, .3)))
say(len(STR), 'strands')

# --------------------------------------------------------- where the fall ends, and which way things lie there --
up = shape(np.array([np.pi / 2]), *fwalls(hero), 5)[0]; F0 = np.array([[c0[0] + FP[hero, 0], FH[hero] - FALLS, c0[1] + FP[hero, 1] + up]], F); FALL = opened(F0, -1)[0]; e = .02
step = lambda v: opened(F0 + np.array(v, F) * F(e), -1)[0] - opened(F0 - np.array(v, F) * F(e), -1)[0]; ax = norm(step([0, 1, 0])); nn = norm(np.cross(step([1, 0, 0]), ax))
say('the fall ends at', FALL.round(4).tolist(), 'along', ax.round(4).tolist(), 'out', nn.round(4).tolist(), 'pitch', round(float(np.degrees(np.arctan2(nn[1], np.hypot(nn[0], nn[2])))), 1), 'yaw', round(float(-np.degrees(np.arctan2(nn[0], nn[2]))), 1))

# ------------------------------- the figure's own flesh over it, and how far that lies before or behind our straight muscle --
import gzip, json, struct
from scipy.ndimage import gaussian_filter, map_coordinates, maximum_filter1d, gaussian_filter1d, distance_transform_edt
FIT = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fit.json')))
def flesh_of(w):
    """The flesh of her (w) or his (m) upper arm as data/shell.bin has it, the forearm lifted all the way (sets/shell.js, sway): rows of place (mm, from the branch's origin), normal, uv, colour, roughness, open, key."""
    b = gzip.decompress(open(data_file(__file__, 'shell'), 'rb').read()); k = struct.unpack('<I', b[4:8])[0]; h = json.loads(b[8:8 + k]); base = (8 + k + 3) // 4 * 4; l = h['meshes'][w + '_arm'][0]
    a = {n: np.frombuffer(b, dict(u8='u1', u16='<u2', s16='<i2', u32='<u4')[t], c, base + o).astype(float) for n, (o, c, t) in l['arrays'].items()}
    p = a['position'].reshape(-1, 3) / 65535 * np.array(l['box'][1]) + np.array(l['box'][0]); u, v = a['aN'].reshape(-1, 2).T / 32767; z = 1 - np.abs(u) - np.abs(v); lo = z < 0; n = norm(np.stack([np.where(lo, (1 - np.abs(v)) * np.where(u >= 0, 1, -1), u), np.where(lo, (1 - np.abs(u)) * np.where(v >= 0, 1, -1), v), z], 1).astype(F))
    m = h['meta'][w]['move']['arm']; el, hinge, fore = (np.array(m[i:i + 3]) for i in (0, 3, 6)); q = ((p - el) @ fore + .04).clip(0, .08) / .08; r = hinge[None] * (q * q * (3 - 2 * q))[:, None]
    from scipy.spatial.transform import Rotation; M = Rotation.from_rotvec(r); p, n = el + M.apply(p - el), M.apply(n)
    c, bk = a['aCol'].reshape(-1, 4) / 255, a['aBake'].reshape(-1, 4) / 255; s = np.array(FIT[w]['site']['muscle']['at']); return np.concatenate([(p - s) * 1000, n, a['aUv'].reshape(-1, 2) / 65535, c[:, :3] ** 2, c[:, 3:], bk[:, :2]], 1), a['index'].astype(int).reshape(-1, 3)
def front(V, I, x, y): o = np.stack([x, y, np.full(len(x), 120.)], 1).astype(F); d = Scene([Mesh(V[:, :3], I)]).e.run(o, np.broadcast_to(np.array([0, 0, -1], F), o.shape).copy(), query='DISTANCE'); return np.where(d > 1e30, np.nan, 120 - d)
ztop = lambda x: AZ * np.sqrt(np.maximum(1 - (np.asarray(x) / AX) ** 2, .05)) - AZ     # (our own muscle's front)
C0 = body(F0)[0]; TX, TY = np.arange(-34, 35, 1.), np.arange(-96, 97, 2.); CLEAR = .35     # (CLEAR: so far before the figure's flesh ours lies)
def under(T, x, y): return map_coordinates(T, [np.clip((np.asarray(x) - TX[0]) / 1., 0, len(TX) - 1), np.clip((np.asarray(y) - TY[0]) / 2., 0, len(TY) - 1)], order=1, mode='nearest')
def split(V, I, at):
    """Splits every edge for which at(a, b) names a place between 0 and 1 (nan: whole): each triangle into two, three or four."""
    u, inv = np.unique(np.sort(np.stack([I, np.roll(I, -1, 1)], -1), -1).reshape(-1, 2), axis=0, return_inverse=True); t = at(V[u[:, 0]], V[u[:, 1]]); ok = np.isfinite(t); new = np.full(len(u), -1); new[ok] = len(V) + np.arange(ok.sum()); k = t[ok][:, None]
    V = np.concatenate([V, V[u[ok, 0]] * (1 - k) + V[u[ok, 1]] * k]); M = new[inv.reshape(-1, 3)]; n = (M >= 0).sum(1); out = [I[n == 0]]
    def turned(j, first): i = np.arange(len(j)); o = (first[:, None] + np.arange(3)) % 3; return I[j][i[:, None], o].T, M[j][i[:, None], o].T
    j = np.where(n == 1)[0]; (a, b, c), (p, _, _) = turned(j, np.argmax(M[j] >= 0, 1)); out += [np.stack([a, p, c], 1), np.stack([p, b, c], 1)]
    j = np.where(n == 2)[0]; (a, b, c), (p, q, _) = turned(j, (np.argmax(M[j] < 0, 1) + 1) % 3); out += [np.stack([p, b, q], 1), np.stack([a, p, q], 1), np.stack([a, q, c], 1)]
    j = np.where(n == 3)[0]; (a, b, c), (p, q, r) = turned(j, np.zeros(len(j), int)); out += [np.stack([a, p, r], 1), np.stack([p, b, q], 1), np.stack([r, q, c], 1), np.stack([p, q, r], 1)]
    return V, np.concatenate(out)
RAGS = lambda x, side: np.clip(3.2 + 2.0 * N1(P1(x * .30, side * 9.)) + 1.1 * N2(P1(x * 1.1, side * 5.)) + .5 * N3(P1(x * 4., side * 3.)), .5, 9.5)     # (how much further than the muscle its skin draws back, mm)
def skinned(P, side, rag): x, y = P[:, 0], P[:, 1]; g = np.clip(1 - (x / HALF) ** 2, 0, 1) ** .8; o = P + wound(P, side); o[:, 1] += side * rag * g * np.exp(-np.abs(y) / 9.); o[:, 2] += .9 * g * np.exp(-np.abs(y) / 1.6); return o
def skin_of(w):
    V, I = flesh_of(w); V[:, :3] += V[:, 3:6] * CLEAR; mid9 = np.abs(TY) < 16; X9, Y9 = np.meshgrid(TX, TY, indexing='ij'); high = lambda: front(V, I, X9.ravel(), Y9.ravel()).reshape(X9.shape); h = high()
    c = gaussian_filter1d(np.nan_to_num(np.nanmean(h[:, mid9], 1), nan=-40.), 1.5); best = float(TX[8:-8][np.argmax(c[8:-8])]) - 1.; zf = float(np.nanmean(front(V, I, C0[0] + best + np.linspace(-1, 1, 9), np.full(9, C0[1])))) - float(ztop(C0[0])); s = np.array(FIT[w]['site']['muscle']['at']); say(w, 'its crest', best + 1, 'mm across; the best place for the origin (fit.json, site.muscle)', (s + np.array([best, 0, zf]) / 1000).round(5).tolist())
    if abs(best) > 1 or abs(zf) > .1: V[:, :3] -= [best, 0, zf]; h = high()     # (put it there: the way's first look does)
    bad = np.isnan(h); T = np.where(bad, 0, h - ztop(X9)); T = T[tuple(distance_transform_edt(bad, return_distances=False, return_indices=True))]; T = gaussian_filter(np.maximum(T, -24), (1.1, .7)); q = (np.hypot(X9 - C0[0], Y9 - C0[1]) - 1.5).clip(0, 4.5) / 4.5; T = np.round(T * q * q * (3 - 2 * q) * 1000) / 1000
    # how far to the left and to the right the figure's flesh goes on before ours falls behind it or stands beyond its outline: our muscle, broader than hers, is drawn in to that (sets/mu_cut.js, muForm)
    gone = bad | (h - ztop(X9) < -23); mid_ = len(TX) // 2; EDGE = []
    for k in (-1, 1): e_ = np.array([next((i for i in range(1, mid_) if gone[mid_ + k * i, j]), mid_) for j in range(len(TY))], float); EDGE.append(gaussian_filter1d(np.minimum(e_, 30.), 2.5))
    say(w, 'covered at the cut from', -EDGE[0][len(TY) // 2].round(1), 'to', EDGE[1][len(TY) // 2].round(1))
    V, I = split(V, I, lambda a, b: np.where((a[:, 1] * b[:, 1] < 0), a[:, 1] / np.where(a[:, 1] == b[:, 1], 1, a[:, 1] - b[:, 1]), np.nan)); V[np.abs(V[:, 1]) < 1e-6, 1] = 0
    for _ in range(9):
        def long_(a, b): m = (a + b) / 2; return np.where(np.linalg.norm(a[:, :3] - b[:, :3], axis=1) > .40 + .24 * np.hypot(np.maximum(np.abs(m[:, 0]) - HALF, 0) * 2, m[:, 1]) + 9. * (np.abs(m[:, 0]) > HALF + 6), .5, np.nan)
        n = len(I); V, I = split(V, I, long_)
        if len(I) == n: break
    out = []; mid = V[I][:, :, 1].mean(1)
    for side in (-1, 1):
        J = I[(mid > 0) == (side > 0)]; e = np.stack([J, np.roll(J, -1, 1)], -1).reshape(-1, 2); on = (V[e][:, :, 1] == 0).all(1) & (np.abs(V[e][:, :, 0]) < HALF).all(1); e = e[on]; e = e[np.argsort(V[e][:, :, 0].mean(1))]
        A, B9 = V[e[:, 0]].copy(), V[e[:, 1]].copy(); rows = []
        for dn, back in ((0, 0), (.26, 0), (.60, 5.5)):
            for q in (A, B9): r = q.copy(); r[:, :3] -= q[:, 3:6] * dn; r[:, 1] += side * back; r[:, 3:6] = norm(np.array([0, -side, .4])[None] + .3 * q[:, 3:6]) if back == 0 else -q[:, 3:6]; rows.append(r)
        k = len(e); L = np.concatenate(rows); i = np.arange(k); Q = np.concatenate([np.concatenate([np.stack([i + 2 * r * k, i + (2 * r + 1) * k, i + (2 * r + 3) * k], 1), np.stack([i + 2 * r * k, i + (2 * r + 3) * k, i + (2 * r + 2) * k], 1)]) for r in (0, 1)])
        t = np.cross(L[Q[:, 1], :3] - L[Q[:, 0], :3], L[Q[:, 2], :3] - L[Q[:, 0], :3]); ref = np.where((Q.max(1) >= 4 * k)[:, None], L[Q.max(1), 3:6], L[Q, 3:6].mean(1)); flip = (t * ref).sum(1) < 0; Q[flip] = Q[flip][:, ::-1]
        for U, K9, c_ in ((V, J, 0.), (L, Q, 1.)):
            m = Mesh(U[:, :3], K9, U[:, 3:6], uv=U[:, 6:8], col=U[:, 8:11], rough=U[:, 11], ao=U[:, 12], key=U[:, 13], cut=np.full(len(U), c_)); rag = RAGS(U[:, 0], side); m.pos[:, 2] -= under(T, m.pos[:, 0], m.pos[:, 1]); out.append(tidy(tag(m, 2, .5, rag / 10, side)))
    say(w, 'its skin', sum(m.tris for m in out), 'triangles, under it from', T.min().round(1), 'to', T.max().round(1)); return out, T, np.stack(EDGE)
SKINS = {w: skin_of(w) for w in 'wm'}; OVER = [Mesh(skinned(m.pos, 1 if m.at['kind'][0, 1] % 2 else -1, m.at['kind'][:, 3] / 25.5), m.idx, m.nrm) for m in SKINS['w'][0]]     # (hers, drawn back: what stands over the cut)

# ---------------------------------------------- the fibres round the fall, close up: thousandths of a millimetre, x along the fibre, z out of it, the fall's end at 0 --
A3 = np.stack([ax, np.cross(nn, ax), nn]).astype(F); close = lambda G: ((G - FALL) @ A3.T * 1000).astype(F); HOLE = (-.55, .3, 27., 11., .05)     # (HOLE: the window torn into its skin: models/ht_cell.py --arm, WIN, from the fall's end)
def stations(mid, h0, lo, hi): o = [0.]; [o.append(o[-1] + h0 * (1 + (o[-1] / .10) ** 1.6)) for _ in range(400) if o[-1] < 3]; o = np.array(o); q = np.concatenate([-o[::-1], o[1:]]) + mid; return q[(q > lo) & (q < hi)]
def nuclei(i, r):     # (flat ovals under the skin, 12 by 4 um and 1 high, about a hundred to a millimetre of fibre; none in the window)
    g = np.random.default_rng(900 + i); n = int(1.5 * 105); s0 = g.uniform(-.1, 1.4, n); t0 = g.uniform(0, 2 * np.pi, n); lean_ = g.normal(0, .25, n); sz = g.uniform(.8, 1.2, n)
    if i == hero: mid = FH[i] - (FH[hero] - FALLS); dy = r * np.angle(np.exp(1j * (t0 - np.pi / 2))); ok = np.hypot((s0 - mid) / .038, dy / .019) > 1; s0, t0, lean_, sz = s0[ok], t0[ok], lean_[ok], sz[ok]
    def swell(S, th):
        m = np.zeros((len(S), len(th)), F)
        for a, b, c_, q in zip(s0, t0, lean_, sz): u = (S - a)[:, None]; w = r * np.angle(np.exp(1j * (th - b)))[None]; e = ((u * np.cos(c_) + w * np.sin(c_)) / (.0066 * q)) ** 2 + ((w * np.cos(c_) - u * np.sin(c_)) / (.0024 * q)) ** 2; m = np.maximum(m, np.exp(-e ** 1.6 * .7))
        return .00095 * m, m
    return swell
FB = []; view = (FP[:, 1] > FP[hero, 1] - .16) | (far < .10); sel = [i for i in np.argsort(far) if far[i] < .52 and view[i]]
for i in sel:
    a, dd = fwalls(i); mid = FH[i] - (FH[hero] - FALLS); k = 0 if far[i] < .030 else 1 if far[i] < .13 else 2 if far[i] < .28 else 3; na = (110, 52, 28, 16)[k]; th = np.linspace(0, 2 * np.pi, na, endpoint=False) + .3; rad = shape(th, a, dd, 5); r = float(rad.mean())
    S = stations(mid, (.0022, .0042, .0090, .0200)[k], .012, mid + 1.25); rows = [(q, 1, 0) for q in S[::-1]] + [(.012, 1, 0), (.006, .975, 0), (.002, .92, 0), (.0005, .83, 1), (0, .72, 1), (0, .56, 1), (0, .38, 1), (0, .18, 1), (0, 0, 1)]
    m = prism(c0 + FP[i], rad, th, rows, -1, (FH[i], .10 * r, (.0045, 38.), .03), bend=(lean[i, 0], lean[i, 1], .50), wavy=.16 * float(smoothstep(.06, .45, far[i])), swell=nuclei(i, r), crimp=.085 * float(smoothstep(.05, .32, far[i]))); FB.append(tag(m, 8 if i == hero else 7, FC[i], m.at.pop('mask'))); m.go9 = 1
for m in FB: m.pos = close(m.pos); m.nrm = m.nrm @ A3.T; m.at.pop('go')
say(len(FB), 'fibres close up', sum(m.tris for m in FB), 'they end at', round(float(max(m.pos[:, 0].min() for m in FB)), 1))
# what runs over them lies on them: how high they stand, from in front
top_ = Scene(FB); XG, YG = np.arange(-420, 340, 2.), np.arange(-300, 300, 1.); gx, gy = np.meshgrid(XG, YG, indexing='ij'); o_ = np.stack([gx.ravel(), gy.ravel(), np.full(gx.size, 300.)], 1).astype(F); hh = top_.e.run(o_, np.broadcast_to(np.array([0, 0, -1], F), o_.shape).copy(), query='DISTANCE'); hh = np.where(hh > 1e30, -80, 300 - hh).reshape(gx.shape).clip(-80, 90)
soft9 = gaussian_filter(hh, (6, 3)); hat = lambda x, y, H9=hh: map_coordinates(H9, [(np.asarray(x) - XG[0]) / 2., (np.asarray(y) - YG[0]) / 1.], order=1, mode='nearest')
in_hole = lambda x, y, m=1.25: np.hypot((x - HOLE[0]) / HOLE[2], (y - HOLE[1] - HOLE[4] * (x - HOLE[0])) / HOLE[3]) < m
def lay(x, y, r, stiff): z = hat(x, y) + r * .55; z = maximum_filter1d(z, 5); return gaussian_filter1d(z, stiff)     # (a line laid over them)
def run(x, y, z, r, sides, kind, chance, extra=0.): C = np.stack([x, y, z], 1).astype(F); m = tube(C, np.broadcast_to(np.asarray(r, F), (len(C),)).copy(), sides, caps=False); d9 = np.r_[0, np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))]; m.set(uv=np.stack([np.zeros(len(m.pos)), np.repeat(d9, len(m.pos) // len(C))[:len(m.pos)] * 1e-3 - .5], 1), cut=np.zeros(len(m.pos))); e = np.repeat(np.broadcast_to(np.asarray(extra, F), (len(C),)), len(m.pos) // len(C)); return tag(m, kind, chance, e[:len(m.pos)] if len(e) >= len(m.pos) else 0.)
# capillaries: along the furrows between two fibres, from one to the next by short bridges, whose ends go down into the furrows as their own ends go down between the fibres; 6 to 7 um thick, now and then a red cell or a nucleus of their wall swells them
ENDING = [[round(float(z), 3) for z in hat(np.full(7, 64. + a), np.arange(-12, 13, 4.), soft9)] for a in (-9, 0, 9)]; say('under the ending', ENDING)     # (how high the skin stands where the nerve ends: sets/mu_gap.js lays the giver's ending on it)
CAP = []; gR = np.random.default_rng(77)
def furrow(y0, x0, x1):
    x = np.arange(x0, x1, 2.5); y = np.empty(len(x)); c = y0; v = 0
    for k, q in enumerate(x): e = np.arange(-9, 10.); h9 = hat(np.full(19, q), c + e, soft9) + .010 * e ** 2; t9 = e[np.argmin(h9)]; v = .85 * v + .03 * t9 + gR.normal(0, .02); v = np.clip(v, -.5, .5); c = c + v * 2.5 * .5; y[k] = c
    return x, gaussian_filter1d(y, 4)
for y0 in (-118, -58, 27, 88, 150, -190):
    x, y = furrow(y0 + gR.uniform(-6, 6), -400, 320); ok = ~in_hole(x, y, 1.6); x, y = x[ok], y[ok]; b9 = 3.1 + .30 * np.sin(x * .21 + y0) + .45 * np.exp(-((x * .031 + y0) % 3.1 - 1.2) ** 2 / .02); CAP.append((x, y)); e9 = np.minimum(x + 400 - gR.uniform(0, 70), 320 - gR.uniform(0, 60) - x); FB.append(run(x, y, lay(x, y, 3.2, 4) + .6 - 34 * smoothstep(60, 0, e9), b9, 12, 4, gR.random(), np.exp(-((x * .017 + y0 * .3) % 2.7 - 1.) ** 2 / .012)))
for a9, b9, x0 in ((0, 1, 92), (1, 2, -84), (2, 3, 128), (3, 4, -60), (1, 2, 210), (0, 5, -150)):
    (xa, ya), (xb, yb) = CAP[a9], CAP[b9]; i0, i1 = np.argmin(abs(xa - x0)), np.argmin(abs(xb - x0 - gR.uniform(-45, 45))); t = np.linspace(0, 1, 40); e = t * t * (3 - 2 * t); x = xa[i0] + (xb[i1] - xa[i0]) * e + 9 * np.sin(t * np.pi) * gR.choice((-1, 1)); y = ya[i0] + (yb[i1] - ya[i0]) * t; FB.append(run(x, y, lay(x, y, 3., 3) + .5 - 15 * (smoothstep(.13, 0, t) + smoothstep(.87, 1, t)), 2.9 + .2 * np.sin(t * 9), 12, 4, gR.random(), 0.))
# the felt over them: strands of collagen, .3 to 1.6 um thick, aslant over the fibres, and finer ones between them
n9 = 0
while n9 < (210 if QUICK else 300):
    x0, y0 = gR.uniform(-300, 260), gR.uniform(-190, 190); a9 = gR.choice((-1, 1)) * np.radians(gR.uniform(18, 74)); l9 = gR.uniform(60, 240); k = 26; t = np.linspace(-.5, .5, k); w9, f9, g9 = gR.uniform(0, 6.28), gR.uniform(4, 9), gR.uniform(4, 9)
    for m9 in range(gR.choice((1, 1, 2, 3, 4, 5))):     # (several of them keep together for a while, and part)
        d9 = gR.normal(0, 1.1, 2); f8 = gR.normal(0, 7); x = x0 + d9[0] + t * l9 * np.cos(a9) + 7 * np.sin(t * f9 + w9) + 2.2 * np.sin(t * f9 * 3.1 + d9[1] * 4); y = y0 + d9[1] + t * l9 * np.sin(a9) + 7 * np.cos(t * g9 + w9) + 2.6 * np.sin(t * g9 * 2.7 + d9[0] * 4) + f8 * np.maximum(t + .1, 0) ** 2 * 4; n9 += 1
        if in_hole(x, y, 1.35).any() or (np.hypot((x - 64) / 20, (y + 16) / 34) < 1).any(): continue     # (none over the window, none before the nerve's ending)
        r9 = float(np.clip(gR.lognormal(np.log(.24), .42), .12, .62)); FB.append(run(x, y, lay(x, y, r9, 1.6) - 5 * (smoothstep(.40, .5, np.abs(t))), r9 * (1 + .2 * np.sin(t * 13 + w9)) * (1 - .75 * smoothstep(.25, .5, np.abs(t))), 4, 10, gR.random()))
say('with vessels and strands', sum(m.tris for m in FB))

# ----------------------------------------------------------------- what is seen, and its light --
KEYL = norm(np.array([-.45, .62, .64], F)); rays = 40 if QUICK else 100
def fewer(m, at, A, tol, count):     # (fewer triangles the further they lie from where the fall ends: so far off, so coarse)
    d = m.pos - np.asarray(at, F); r = np.maximum(np.linalg.norm(d, axis=1, keepdims=True), 1e-9); Q = (d * (A * np.log1p(r / A) / r)).astype(F); e = float(np.ptp(Q, 0).max()); o = np.zeros(m.idx.size, np.uint32)
    n = simplify_attr(o, m.idx.astype(np.uint32).ravel(), Q, m.nrm, [.12 * tol / e * 40] * 3, 3 * count, tol / e); return tidy(Mesh(m.pos, o[:n].reshape(-1, 3).astype(np.int64), m.nrm, **m.at))
def light(ms, scene, reach_, eps, few=None):
    al = tidy(join(ms)); al = seen(al, scene, 40 if QUICK else 90); n9 = al.tris; al = fewer(al, *few) if few else al; say('seen', n9, 'left', al.tris); bake(al, scene, KEYL, rays=rays, reach=reach_, soft=.22, thick=reach_ * .25, eps=eps); even(al, 'ao', 1); even(al, 'key', 1); return al
rest = [m for m in MESH if m.k != 8] + STR; one = [m for m in MESH if m.k == 8]
cut = light(rest, Scene(rest + FIBR + OVER), 2.2, .004, (FALL, 1.6, .0075, 60000)); whole = light(one, Scene(MESH + OVER), 2.2, .004); fib = light(FIBR, Scene(rest + FIBR), .30, .0006, (FALL, .22, .0011, 60000))
say('seen', cut.tris, 'the bundle whole', whole.tris, 'its fibres', fib.tris)
def packed(m, scale, order=cache_order):     # (in the order the graphics chip likes, the wound shut)
    m.set(uv=np.clip(m.at['uv'] / scale + .5, 0, 1)); m = order(m); m.pos = (m.pos - m.at.pop('go')).astype(F); return m
UPTO = []
def ringed(m):     # (what lies near the fall first: close by only that is drawn; ring by ring in the order the graphics chip likes)
    I = m.idx.reshape(-1, 3); r = np.linalg.norm(m.pos[I].mean(1) - FALL, axis=1) - .5 * np.linalg.norm(np.ptp(m.pos[I], axis=1), axis=1); out = []
    for a, b in ((-9, 3.), (3., 5.5), (5.5, 9.), (9., 999)): ok = (r >= a) & (r < b); out.append(cache_order(tidy(Mesh(m.pos, I[ok], m.nrm, **m.at)))); UPTO.append([b, int(sum(o.tris for o in out))])
    say('rings', UPTO); return join(out)
cut, whole, fib = packed(cut, 192., ringed), packed(whole, 192.), packed(fib, 8.); hers, his = (cache_order(join(SKINS[w][0])) for w in 'wm')
film(data_file(__file__, 'mu_cut'), meshes={'cut': cut, 'whole': whole, 'fibres': fib, 'skin_w': hers, 'skin_m': his}, arrays={**{'form_' + w: np.round(SKINS[w][1].T * 1000).astype(np.int16) for w in 'wm'}, **{'edge_' + w: np.round(SKINS[w][2] * 100).astype(np.int16) for w in 'wm'}}, order=lambda m: m, meta={'upto': UPTO[:-1], 'wound': [GAPE, BULGE, REACH, DEEP, HALF], 'form': [TX[0], 1., len(TX), TY[0], 2., len(TY)], 'fall': FALL.tolist(), 'axis': ax.tolist(), 'out': nn.tolist(), 'bundles': NF, 'fibres': NB, 'bundle': c0.tolist(), 'sarc': SARC})
nl = tidy(join(FB)); sn = Scene(FB); nl = seen(nl, sn, 40 if QUICK else 90); say('close up', nl.tris); nl = fewer(nl, (0, 0, 0), 22., .10, 62000); K9 = norm(A3 @ KEYL); bake(nl, sn, K9, rays=rays, reach=26., soft=.22, thick=6., eps=.08); even(nl, 'ao', 1); even(nl, 'key', 1)
u9 = nl.at['uv']; nl.set(uv=np.stack([np.clip(u9[:, 0] / 2.4, 0, 1), np.clip((u9[:, 1] + 1.3) / 2.4, 0, 1)], 1)); say('close up, seen', nl.tris)
own9 = nl.at['kind'][nl.idx.reshape(-1, 3)[:, 0], 0] == 8; of9 = lambda ok: tidy(Mesh(nl.pos, nl.idx.reshape(-1, 3)[ok], nl.nrm, **{k: v for k, v in nl.at.items()}))     # (the fibre with the window by itself: its edge is cut in the pixel, all others hide what is behind them for nothing)
film(data_file(__file__, 'mu_fibre'), meshes={'fibres': of9(~own9), 'hero': of9(own9)}, meta={'hole': HOLE, 'ending': ENDING, 'fall_v': float(-FALLS - (FH[hero] - FH[hero])), 'radius': float(np.mean(shape(TH, *fwalls(hero), 5)) * 1000)})
