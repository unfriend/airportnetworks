"""The cell: one unit is 10 micrometres, the viewer looks from +z and a little above. Everything is cut by one plane, as a
section for an electron microscope is, so one looks into the cell as into a geode.
usage: python cell.py [--only part,part] [--cache <dir>] [--out <file>]   (a part is made once and kept in the cache; --only makes
the named ones again; an empty cache makes all)
Sizes are a real cell's where they can be: about 21 micrometres across, a nucleus of 8, mitochondria 0.6 thick and 2 to 8
long. Drawn larger than life so that they can be seen: every membrane, the sheets of the endoplasmic reticulum (here 0.16
micrometres thick, 0.36 apart), nuclear pores (0.26 wide, 330 of the 2,000 or more), ribosomes, microtubules, vesicles.
What was looked at: whole HeLa cells in volume electron microscopy (Heinrich et al., Nature 599, 141, 2021), the helicoid
ramps between the sheets (Terasaki et al., Cell 154, 285, 2013), tubules meeting in threes.
"""
import os, pickle, sys
import numba
from scipy import ndimage
import os, sys; sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../tools/forms'))   # (the shared kit: tools/forms/README.md)
from kit import *
settings(simplify='edges', corners='numbers')   # (as data/*.bin were made: the story's reader knows no steps)

arg = lambda n, d=None: sys.argv[sys.argv.index(n) + 1] if n in sys.argv else d
CACHE = arg('--cache', os.path.expanduser('~/cellenv/cache')); AGAIN = (arg('--only') or '').split(',')
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = arg('--out', os.path.join(HERE, '..', '..', 'data', 'cell.bin'))
os.makedirs(CACHE, exist_ok=True)

# the section: what lies in front of the plane P . CN = CD is gone
CN = norm(np.array([0, .50, .87], F)); CD = F(.10)
cutd = lambda P: P @ CN - CD
# the nucleus stands out of the section as a globe, and has a cut of its own, turned to the light
C2 = norm(np.array([.46, .50, .73], F))
KEY = norm(np.array([-.52, .74, .43], F))                       # where the key light comes from
nA, nB, nC, nD = Noise(11), Noise(12), Noise(13), Noise(14)

# ------------------------------------------------------------- the outlines --
def beside(P, r, gap=.004):
    """Points of thin tubes moved out of the mitochondria and the small organelles they would run through."""
    W = cached('worms', worms); S = cached('small', small); C = np.concatenate([c for c, _, _ in W] + [S[:, 1:4]]); R = np.concatenate([np.full(len(c), q) for c, q, _ in W] + [S[:, 4]]); t = cKDTree(C)
    for _ in range(3):
        d, i = t.query(P, k=4, workers=-1)
        for k in range(4): q = P - C[i[:, k]]; l = np.linalg.norm(q, axis=1); need = R[i[:, k]] + r + gap; P = np.where((l < need)[:, None], C[i[:, k]] + norm(q) * need[:, None], P).astype(F)
    return P

def radial(P, c, ax, waves):
    q = P - c; r = np.linalg.norm(q, axis=1); u = q / np.maximum(r, 1e-6)[:, None]; R = 1 / np.sqrt(((u / ax) ** 2).sum(1))
    for n, f, a in waves: R = R * (1 + a * n(u, f))
    return r, u, R
def pm(P):                                                       # the outer membrane's outside, about a distance
    r, u, R = radial(P, 0, np.array([1.12, .86, 1.02], F), [(nA, 1.3, .06), (nB, 2.7, .028)])
    fold = np.clip(1 - np.abs(nC(u, 3.4)) * 5, 0, 1) * np.clip(nD(u, 2.1) - .05, 0, 1); k = np.abs(nA(u, 7.5)); return (r - R * (1 + .050 * fold) + .006 * nC(u, 9) - .009 * np.clip(1 - k * 7, 0, 1) * np.clip(nB(u, 3.1) + .1, 0, 1)) * F(.94)
PMT = F(.017)                                                    # its thickness
def relief(P):                                                   # the outside's own ruffles and fine wrinkles, none at the cut
    u = P / np.maximum(np.linalg.norm(P, axis=1), 1e-6)[:, None]; e = lambda n, f, w: np.clip(1 - np.abs(n(u, f)) * w, 0, 1)
    big = e(nC, 2.7, 11) ** F(.8) * smoothstep(-.02, .30, nD(u, 1.9)); mid = e(nB, 6.1, 8) * smoothstep(-.15, .30, nA(u, 2.6)); fine = e(nA, 11, 6); return (F(.066) * big + F(.024) * mid + F(.008) * fine + F(.007) * nD(u, 15)) * smoothstep(.004, .034, np.abs(cutd(P)))
skin = lambda P: pm(P) - relief(P)
NC = np.array([-.20, 0, -.10], F); NAX = np.array([.43, .37, .41], F)
def nuc(P): r, u, R = radial(P, NC, NAX, [(nB, 1.2, .05), (nA, 2.6, .018)]); return (r - R) * F(.96)

CD2 = F(NC @ C2 + .135); cut2 = lambda P: P @ C2 - CD2
PORES = sphere_points(420, 4, .55); PORES = PORES[np.abs(cut2((NC + PORES * (1 / np.sqrt(((PORES / NAX) ** 2).sum(1)))[:, None]).astype(F))) > .034]; PT = cKDTree(PORES)
def pore_rho(P):                                                 # how far from the nearest pore's axis
    q = P - NC; r = np.linalg.norm(q, axis=1); u = q / np.maximum(r, 1e-6)[:, None]; d, _ = PT.query(u, workers=-1); return (d * r).astype(F)

# the Golgi's own frame: u along the ribbon, v towards the viewer, w from the nucleus outwards
GC = np.array([.375, .075, .02], F); GV = CN; GU = norm(np.array([.12, .87, -.50], F)); GW = norm(np.cross(GU, GV)); GW = GW if GW[0] > 0 else -GW; GU = norm(np.cross(GV, GW)).astype(F)
a_ = np.radians(33); GV, GW = (GV * np.cos(a_) - GW * np.sin(a_)).astype(F), (GW * np.cos(a_) + GV * np.sin(a_)).astype(F)
CENT = np.array([.545, .115, -.02], F)                      # the centrosome sits by it

def cached(name, f):
    p = os.path.join(CACHE, name + '.pkl')
    if name not in AGAIN and os.path.exists(p): return pickle.load(open(p, 'rb'))
    if name in AGAIN: AGAIN.remove(name)
    say(name); v = f(); pickle.dump(v, open(p, 'wb')); return v
def paint(m, room, gloss, col, mem=1):
    m.set(room=F(room), gloss=F(gloss), mem=F(mem) if np.isscalar(mem) else mem); m.set(col=col if getattr(col, 'ndim', 1) == 2 else lin(col) if isinstance(col, str) else col); return m
def mixcol(a, b, t): return lin(a)[None] * (1 - t[:, None]) + lin(b)[None] * t[:, None]
def grainy(m, col, amp, f, seed=21): n = Noise(seed); return np.clip(col * (1 + amp * n.fbm(m.pos, f, 3))[:, None], 0, 1)

# ------------------------------------------------------------ outer membrane --
def crest(m, c):                                                 # a little lighter on the ruffles; the nucleus shows through as a shadow
    k = smoothstep(.52, .10, nuc(m.pos) + .05 * nA(m.pos, 3)); return np.clip(lerp(c, c * np.array([.62, .60, .92], F), k[:, None] * .8) * (.86 + 4.5 * relief(m.pos))[:, None], 0, 1)
def make_pm():
    f = lambda P: smax(np.maximum(skin(P), -(pm(P) + PMT)), cutd(P), F(.007))
    m = solid(f, [-1.3, -1.1, -1.25], [1.3, 1.1, 1.25], .0075, 33000, e=.004)
    s = pm(m.pos); mem = np.where(np.abs(skin(m.pos)) < .0025, 1, np.clip((s + PMT / 2) / (PMT / 2), -1, 1)); out = smoothstep(-.3, .3, mem)
    c = mixcol('#5b4a72', '#a8647a', out); return paint(m, 9, .55, grainy(m, crest(m, c), .26, 7), mem)

def make_lid():
    """The front of the cell, which the story lifts off."""
    f = lambda P: smax(np.maximum(skin(P), -(pm(P) + PMT)), -cutd(P) + .001, F(.005))
    m = solid(f, [-1.3, -1.1, -1.25], [1.3, 1.1, 1.25], .0075, 30000, e=.004); s = pm(m.pos); mem = np.where(np.abs(skin(m.pos)) < .0025, 1, np.clip((s + PMT / 2) / (PMT / 2), -1, 1)); return paint(m, 9, .55, grainy(m, crest(m, mixcol('#5b4a72', '#a8647a', smoothstep(-.3, .3, mem))), .26, 7), mem)

def make_villi():
    """Little fingers (microvilli), in patches on the outside: where each stands, its way and size."""
    r = rng(8); u = sphere_points(30000, 3, .8); lo = np.full(len(u), .5); hi = np.full(len(u), 1.5)
    for _ in range(26): mid = (lo + hi) / 2; s = skin((u * mid[:, None]).astype(F)); hi = np.where(s > 0, mid, hi); lo = np.where(s > 0, lo, mid)
    P = (u * lo[:, None]).astype(F); n = grad(skin, P, .006); dens = nD.fbm(u, 2.2, 2); keep = (np.abs(cutd(P) + .001) > .012) & (r.random(len(P)) < .06 + smoothstep(-.35, .5, dens) * np.where(cutd(P) < 0, .30, .34) + 6 * np.clip(relief(P), 0, .05)); P, n, d = P[keep], n[keep], dens[keep]
    way = norm(n + r.normal(size=n.shape) * .28); ln = (.024 + .036 * r.random(len(P)) + .03 * np.clip(d, 0, 1)) * np.where(r.random(len(P)) < .012, 1.4, 1); ln = np.minimum(ln, .078); c0, c1 = cutd(P), cutd((P + way * ln[:, None]).astype(F)); ok = (c0 * c1 > 0) & (np.abs(c1) > .007); P, n, way, ln = P[ok], n[ok], way[ok], ln[ok]; say(f'   {len(P)} fingers')
    return np.concatenate([P - n * .004, way, ln[:, None], (.0034 + .0016 * r.random(len(P)))[:, None]], 1).astype(F)[r.permutation(len(P))]   # (in any order: some can be left out)

# ------------------------------------------- the nucleus's envelope and the ER --
ERP = F(.037); ERT = F(.0085)                                    # the sheets' spacing, half a sheet's thickness
AX = norm(np.array([.30, .80, .52], F)); AXA, AXB = [v[0] for v in onb(AX[None])]
def sheets(P, dn):
    """Stacked sheets round the nucleus, one spiral ramp from the innermost to the outermost."""
    q = P - NC; th = np.arctan2(q @ AXB, q @ AXA); w = dn + .014 * nC(P, 4.2) + .006 * nD(P, 9)
    s = (w - .030) / ERP - th / (2 * np.pi); fr = s - np.floor(s) - .5; u = norm(q)
    side = smoothstep(.30, .92, u @ norm(GC - NC))              # none where the Golgi stands
    n = 3.3 + 2.4 * nA(u, 1.7) - 5 * side + 1.3 * (u @ np.array([-.75, -.15, .2], F)); most = .030 + ERP * np.clip(n, .15, 6.2) + .016 * nD(P, 7)
    holes = np.clip(nB(P, 13) - .42, 0, 1) * smoothstep(-.075, -.02, dn - most) * .10
    d = np.maximum(np.abs(fr) * ERP - ERT, 0) if False else np.abs(fr) * ERP - ERT
    return smax(smax(d, (dn - most) * .75, F(.010)) + holes, .024 - dn, F(.006)), np.sign(fr)

def er_net():
    """The tubules: points spread through the cytosol, each joined to near ones so that they meet mostly in threes."""
    r = rng(31); X = (r.random((60000, 3)) * 2 - 1) * np.array([1.12, .9, 1.05]); X = X.astype(F); s, dn = pm(X), nuc(X); c = cutd(X)
    u = norm(X - NC); g = np.linalg.norm((X - GC) * [1, .8, 1], axis=1); ok = (s < -.045) & (dn > .10) & (c < -.012) & (g > .21); X = X[ok]; P = []
    want = .078 + .05 * np.clip(-pm(X) * 1.2, 0, .5); T = None; keep = []
    from collections import defaultdict
    cell = defaultdict(list); h = .16
    for x, w in zip(X, want):                                     # dart throwing, closer together near the edge
        k = tuple(np.floor(x / h).astype(int)); near = [q for a in (-1, 0, 1) for b in (-1, 0, 1) for e in (-1, 0, 1) for q in cell[(k[0] + a, k[1] + b, k[2] + e)]]
        if all(np.sum((x - q) ** 2) > w * w for q in near): cell[k].append(x); keep.append(x)
    X = np.array(keep, F); T = cKDTree(X); say(f'   {len(X)} junctions'); deg = np.zeros(len(X), int); E = []
    d, i = T.query(X, k=9); L = sorted((d[a, k], a, i[a, k]) for a in range(len(X)) for k in range(1, 9) if a < i[a, k])
    for w, a, b in L:
        if deg[a] >= 3 or deg[b] >= 3 or w > .22: continue
        mid = (X[a] + X[b]) / 2; q, _ = T.query(mid, k=1)
        if q < w * .33: continue
        E.append((a, b)); deg[a] += 1; deg[b] += 1
    return X, E, deg

def er_tubes():
    """The tubules' middle lines. A real net of them is under tension: its lines are short and smooth and meet at even angles. So the
    whole net, every edge a chain of points, is let go for a while, its loose ends held."""
    X, E, deg = er_net(); r = rng(32); X = X.astype(np.float64); V = [X]; ch = []; n0 = len(X); at = n0
    for a, b in E: A, B = X[a], X[b]; w = np.linalg.norm(B - A); m = max(3, int(w / .010)); t = (np.arange(1, m) / m)[:, None]; bow = np.cross(norm(B - A), norm(r.normal(size=3))) * w * r.uniform(.05, .22); V.append(A + (B - A) * t + bow * np.sin(np.pi * t)); ch.append(np.concatenate([[a], np.arange(at, at + m - 1), [b]])); at += m - 1
    V = np.concatenate(V); I = np.concatenate([c[:-1] for c in ch]); J = np.concatenate([c[1:] for c in ch]); cnt = np.bincount(np.concatenate([I, J]), minlength=len(V)).astype(float); hold = np.where(cnt <= 1, 0, np.where(np.arange(len(V)) < n0, .62, 1.0)); home = V.copy()
    for k in range(60):
        S = np.zeros_like(V); np.add.at(S, I, V[J]); np.add.at(S, J, V[I]); M = S / np.maximum(cnt, 1)[:, None]; V = V + (M - V) * hold[:, None] * .8
        V[:n0] += (home[:n0] - V[:n0]) * .05
    wav = lambda P: .012 * np.stack([nA(P, 5), nB(P, 5), nC(P, 5)], 1) + .0035 * np.stack([nB(P, 13), nC(P, 13), nD(P, 13)], 1)
    V = V + wav(V.astype(F)); pts = []; rad = []
    for c in ch: q = spline(V[c], max(6, len(c) * 3)); pts.append(q); w = r.uniform(.0060, .0080); rad.append(w * (1 + .22 * nD(q.astype(F), 26)))
    X = V[:n0]
    # from the sheets to the nearest junctions, and short stalks from the envelope to the first sheet
    T = cKDTree(X); u = sphere_points(900, 9, .6)
    for v in u[r.permutation(len(u))[:260]]:
        c = NC + v * np.linspace(.3, 1, 60)[:, None]; d = nuc(c.astype(F)); s, _ = sheets(c.astype(F), d); on = np.where((s < 0) & (d > .05))[0]
        if not len(on) or cutd(c[on[-1]]) > -.02: continue
        A = c[on[-1]]; k, j = T.query(A)
        if k > .20: continue
        B = X[j]; t = np.linspace(0, 1, 30)[:, None]; q = A + (B - A) * t + v * np.sin(np.pi * t) * .02; pts.append(q); rad.append(np.full(30, .0072))
    for v in sphere_points(70, 10, .9):
        a = NC + v * .30; c = a + v * np.linspace(0, .25, 80)[:, None]; d = nuc(c.astype(F)); on = (d > -.012) & (d < .045); q = c[on]
        if len(q) and pore_rho(q[:1].astype(F))[0] > .024 and cutd(q[0]) < -.01: pts.append(q); rad.append(np.full(len(q), .010))
    P = np.concatenate(pts).astype(F); R = np.concatenate(rad).astype(F); return beside(P, R), R

NET = F(.0100)                                                   # half the envelope's thickness
def envelope(P): return smax(np.abs(nuc(P) + NET) - NET, F(.0130) - pore_rho(P), F(.006))
def make_env():
    f = lambda P: smax(envelope(P), cut2(P), F(.0045)); m = solid(f, NC - .5, NC + .5, .0052, 40000, e=.0030, least=200); d = nuc(m.pos)
    mem = np.clip((np.abs(d + NET)) / NET, 0, 1) * np.sign(d + NET); c = mixcol('#6f67b4', '#968fd6', smoothstep(-.4, .4, mem)); return paint(m, 10, .5, grainy(m, c, .16, 8), mem)
def make_er():
    P, R = cached('ertubes', er_tubes); T = Tubes(P, R)
    def parts(X):
        dn = nuc(X); sh, side = sheets(X, dn); tb = T(X, far=.05); return dn, sh, side, np.where(np.isinf(tb), F(.05), tb)
    def f0(X, cut=False):
        dn, sh, side, tb = parts(X); rest = smax(smin(sh, tb, F(.012)), -dn - NET, F(.003)); return smax(rest, cutd(X), F(.0032)) if cut else rest
    m = solid(lambda X: f0(X, True), [-1.15, -.95, -1.1], [1.15, .85, .75], .0048, 96000, e=.0026, least=2600)
    dn, sh, side, tb = parts(m.pos); L = f0(m.pos); tub = smoothstep(.0, .006, sh - tb); mem = np.clip(1 + L / ERT, 0, 1) * np.where((side == 0) | (tub > .02), 1, side)
    c = mixcol('#3c8580', '#5fb3a4', tub); w = smoothstep(.026, .003, dn)[:, None]; c = c * (1 - w) + lin('#8f88d2')[None] * w     # (one membrane with the envelope: it runs over into it)
    return paint(m, 3, .5, grainy(m, c, .20, 9), mem)

def make_poreplugs():
    """Where each nuclear pore's ring of eight stands: its middle, the way out, its size (those behind the section)."""
    lo = np.full(len(PORES), .2); hi = np.full(len(PORES), .6)
    for _ in range(26): mid = (lo + hi) / 2; s = nuc((NC + PORES * mid[:, None]).astype(F)); hi = np.where(s > -NET, mid, hi); lo = np.where(s > -NET, lo, mid)
    P = (NC + PORES * lo[:, None]).astype(F); n = grad(nuc, P, .004); keep = cut2(P) < -.016; P = P + n * NET * .8; return np.concatenate([P[keep], n[keep], np.full((keep.sum(), 1), .0190)], 1).astype(F)   # (its foot in the outer face)

# ------------------------------------------------------- inside the nucleus --
NUC1, NUC2 = NC + C2 * .050 + np.array([.05, -.09, .03], F), NC + C2 * .060 + np.array([-.17, .16, .0], F)
r_ = rng(41); TERR = (NC + norm(r_.normal(size=(30, 3))) * (.33 * r_.random((30, 1)) ** (1 / 3)) * NAX / .40).astype(F); TT = cKDTree(TERR)
def terr(P): d, i = TT.query(P, k=2, workers=-1); return ((d[:, 1] - d[:, 0]) * .5).astype(F), i[:, 0]
def chrom_floor(P): return cut2(P) + .040 + .026 * nA(P, 5.5) + .010 * nB(P, 12)
@numba.njit(cache=True)
def _walk(allow, occ, lo, v, starts, step, R, wander, seed, longest, most):
    """Folded chains that never touch themselves or each other: a step at a time, of many ways on the straightest one that is free."""
    np.random.seed(seed); sh = allow.shape; out = np.zeros((most, 3), np.float32); cid = np.zeros(most, np.int32); n = 0; c = 0; rr = int(np.ceil(2 * R / v)); r2 = (2 * R / v) ** 2
    for si in range(len(starts)):
        x = starts[si].copy(); ter = allow[int((x[0] - lo[0]) / v), int((x[1] - lo[1]) / v), int((x[2] - lo[2]) / v)]
        if ter == 0 or occ[int((x[0] - lo[0]) / v), int((x[1] - lo[1]) / v), int((x[2] - lo[2]) / v)] > 0: continue
        d = np.random.normal(0., 1., 3); d /= np.sqrt((d * d).sum()); n0 = n; ax = np.random.normal(0., 1., 3); age = 0
        for k in range(longest):
            if n >= most: return out[:n], cid[:n]
            out[n] = x; cid[n] = c; n += 1; best = -9.; bd = d
            for t in range(48):
                q = d + np.random.normal(0., 1., 3) * wander * (1. + t * .05) + ax * .05; q /= np.sqrt((q * q).sum()); y = x + q * step; i = int((y[0] - lo[0]) / v); j = int((y[1] - lo[1]) / v); l = int((y[2] - lo[2]) / v)
                if i < 1 or j < 1 or l < 1 or i >= sh[0] - 1 or j >= sh[1] - 1 or l >= sh[2] - 1 or allow[i, j, l] != ter: continue
                o = occ[i, j, l]
                if o > 0 and not (o == c + 1 and False): 
                    continue
                sc = (q * d).sum() + np.random.random() * .45
                if sc > best: best = sc; bd = q
            # the ground a few steps back is taken now (the last ones left free for the way on)
            b = n - 1 - int(2.2 * R / step)
            if b >= n0:
                p = out[b]; i0 = int((p[0] - lo[0]) / v); j0 = int((p[1] - lo[1]) / v); l0 = int((p[2] - lo[2]) / v)
                for a1 in range(-rr, rr + 1):
                    for a2 in range(-rr, rr + 1):
                        for a3 in range(-rr, rr + 1):
                            if a1 * a1 + a2 * a2 + a3 * a3 <= r2 * .92 and 0 <= i0 + a1 < sh[0] and 0 <= j0 + a2 < sh[1] and 0 <= l0 + a3 < sh[2]: occ[i0 + a1, j0 + a2, l0 + a3] = c + 1
            if best < -8.: break
            d = bd; x = x + d * step; age += 1
            if age % 22 == 0: ax = np.random.normal(0., 1., 3)
        for b in range(max(n0, n - 1 - int(2.2 * R / step)), n):
            p = out[b]; i0 = int((p[0] - lo[0]) / v); j0 = int((p[1] - lo[1]) / v); l0 = int((p[2] - lo[2]) / v)
            for a1 in range(-rr, rr + 1):
                for a2 in range(-rr, rr + 1):
                    for a3 in range(-rr, rr + 1):
                        if a1 * a1 + a2 * a2 + a3 * a3 <= r2 * .92 and 0 <= i0 + a1 < sh[0] and 0 <= j0 + a2 < sh[1] and 0 <= l0 + a3 < sh[2]: occ[i0 + a1, j0 + a2, l0 + a3] = c + 1
        if n - n0 < 9: n = n0
        else: c += 1
    return out[:n], cid[:n]
def dense(P):                                                    # the packed, silent part of the DNA: along the envelope and round the nucleoli, darker
    k = smoothstep(-.105, -.040, nuc(P) + .018 * nA(P, 9)); 
    for c, R in ((NUC1, .098), (NUC2, .058)): k = np.maximum(k, .8 * smoothstep(R + .045, R + .018, np.linalg.norm(P - c, axis=1) + .010 * nB(P, 12)))
    return 1 - k[:, None] * np.array([.62, .66, .40], F)
def make_chrom():
    """Chromosomes, each in its own part of the nucleus (as chromosome painting shows them), its fibre folded up."""
    def body(P):
        b = smax(nuc(P) + .026, chrom_floor(P), F(.02))
        for c, R in ((NUC1, .098), (NUC2, .058)): b = smax(b, R + .013 - np.linalg.norm(P - c, axis=1), F(.012))
        return b
    v = .004; lo = (NC - .46).astype(np.float64); N = int(.92 / v); ax = np.arange(N) * v; A = np.zeros((N, N, N), np.int32); R = .0060
    def slab(i):
        P = np.stack(np.meshgrid(lo[0] + ax[i:i + 1] + v / 2, lo[1] + ax + v / 2, lo[2] + ax + v / 2, indexing='ij'), -1).reshape(-1, 3).astype(F); b = body(P); o = np.zeros(len(P), np.int32); k = (b < -.002) & (b > -.052)
        if k.any(): e, t = terr(P[k]); o[k] = np.where(e > R * .55, t + 1, 0)
        return o.reshape(N, N)
    for i, o in shared(slab, range(N)): A[i] = o
    r = rng(66); W = np.argwhere(A > 0); W = W[r.permutation(len(W))[:160000]]; X, cid = _walk(A, np.zeros_like(A), lo, v, lo + (W + .5) * v, .0046, R, .40, 5, 420, 60000); say(f'   {len(X)} steps in {cid.max() + 1} chains'); r = rng(6)
    pal = np.stack([lin(h) for h in ('#7466c8', '#9468c0', '#5f74cc', '#b06fb8', '#5488c4', '#8460b0', '#bd7fae', '#6a62b8')]); hue = np.arange(len(TERR)); r.shuffle(hue); ms = []
    for k in range(cid.max() + 1):                                    # (without the side towards the middle of the nucleus, never seen but at the section's edge)
        C = X[cid == k].astype(np.float64)
        for _ in range(3): C[1:-1] = C[1:-1] * .5 + (C[:-2] + C[2:]) * .25
        _, t = terr(C[:1].astype(F)); C = C[::3] if len(C) > 24 else C[::2]; n = len(C); w = np.full(n, R); w[[0, -1]] *= .55; m = tube(C, w, 5); m.normals(); z = body(m.pos); fn = norm(m.nrm[m.idx].mean(1)); mc = m.pos[m.idx].mean(1); m.idx = m.idx[((fn * norm(grad(body, mc, .004))).sum(1) > -.5) | ((nuc(mc) > -.060) & (z[m.idx[:, 0]] > -.034))]; c = pal[hue[t[0]] % 8] * (1 + .10 * np.sin(np.repeat(np.arange(n), 5) * 1.7)[..., None] * 0 + 0); ms.append(paint(m, 1, .5, np.clip(np.broadcast_to(pal[hue[t[0]] % 8], (len(m.pos), 3)) * (1.02 + .10 * r.normal() - .62 * smoothstep(-.006, -.040, z))[:, None] * dense(m.pos), 0, 1)))
    core = solid(lambda P: body(P) + .046, NC - .46, NC + .46, .012, 2600); ms.append(paint(core, 1, .2, '#1f1a44')); m = join(ms); say(f'   {m.tris} triangles'); return m
def make_nucleolus():
    ms = []
    for c, R, t in ((NUC1, .098, 5000), (NUC2, .058, 2000)):
        f = lambda P: (lambda d: d + .010 * nA(P, 8) + .0035 * nB(P, 24) + .0016 * nC(P, 60))(np.linalg.norm((P - c) * [1, 1.08, .96], axis=1) - R)
        m = solid(f, c - R * 1.4, c + R * 1.4, .0042, t); hub = c + sphere_points(9, 5, .9) * R * .96; k = nA(m.pos, 24) * .5 + .9 * (1 - smoothstep(.10 * R, .30 * R, cKDTree(hub).query(m.pos)[0] + .05 * R * nB(m.pos, 40))) - .1; ms.append(paint(m, 2, .4, np.clip(mixcol('#a04a74', '#efb0b4', smoothstep(-.35, .8, k)), 0, 1)))
    return join(ms)

# ------------------------------------------------------------------- Golgi --
def golgi_local(P): q = P - GC; return q @ GU, q @ GV, q @ GW
GK = 6; GP = F(.0225)
def make_golgi():
    """A bowed stack of flat sacs, each a little different, thin in the middle and full at the rim, with windows near the rim only."""
    def sheet(P, k):
        u, v, w = golgi_local(P); one = np.full_like(u, k * 1.31); m = (GK - 1) / 2; uv = np.stack([u, v, one], 1)
        w = w + 1.55 * u * u + 2.3 * v * v + .007 * nA(np.stack([u, v, one * .12], 1), 6) + .0022 * nB(uv, 13) - (k - m) * GP * (1 + 1.1 * (u / .24) ** 2 * .35)
        U = .238 * (1 - .035 * abs(k - 2.3) ** 1.7) * (1 + .05 * nC(np.stack([one, v, one], 1), 7)); V = .094 * (1 - .075 * abs(k - 2.4)) * (1 + .16 * nB(np.stack([u, one, u * 0], 1), 7) + .07 * nC(np.stack([u, one, u * 0], 1), 17))
        e = (np.power(np.power(np.abs(u / U), 2.8) + np.power(np.abs(v / V), 2.4), 1 / 2.6) - 1) * V * .85; full = smoothstep(-.030, -.006, e); th = .0040 + .0052 * full
        hole = np.clip(nD(uv, 36) - (.74 - .34 * smoothstep(-.045, -.018, e) * (1 - smoothstep(-.012, -.004, e))), 0, 1) * .06
        d = np.sqrt(np.maximum(w, 0) ** 2 + 0) * 0 + np.abs(w); return smax(d - th + hole, e, F(.0085))
    f = lambda P: np.min([sheet(P, k) for k in range(GK)], 0)
    m = solid(f, GC - .31, GC + .31, .0034, 34000, e=.0022); D = np.stack([sheet(m.pos, k) for k in range(GK)], 1); k = D.argmin(1) / (GK - 1); c = lerp(mixcol('#9fc78f', '#e6c873', smoothstep(0, .55, k)), lin('#e8965a')[None], smoothstep(.5, 1, k)[:, None])
    return paint(m, 4, .6, grainy(m, c, .12, 14))

# ------------------------------------------------------------ mitochondria --
def clear(P, a=.03): return (pm(P) < -a - .01) & (nuc(P) > .05)
def worms():
    """Middle lines of mitochondria: long bent worms, none through another; `cut` ones lie in the section itself."""
    r = rng(63); out = []; occ = np.zeros((0, 3), F); inplane = [v[0] for v in onb(CN[None])]
    er = lambda P: sheets(P, nuc(P))[0]
    def grow(x, d, n, step, wander, plane):
        C = [x]
        for _ in range(n):
            d = norm(d + r.normal(size=3) * wander)
            if plane: d = norm(d - CN * (d @ CN))
            C.append(C[-1] + d * step)
        return np.array(C, F)
    def fine(C, R, plane):
        if not clear(C, R + .012).all() or (er(C) < R + .004).any(): return False
        g = golgi_local(C)
        if (((g[0] / .25) ** 2 + (g[1] / .13) ** 2 + (g[2] / .10) ** 2) < 1).any() or (np.linalg.norm(C - CENT, axis=1) < .07).any(): return False
        return not len(occ) or cKDTree(occ).query(C)[0].min() > R * 2 + .012
    for want, near, tries in ((7, .02, 9000), (15, .16, 9000), (46, 9, 14000)):   # along the section, across it, anywhere
        got = 0
        for _ in range(tries):
            if got >= want: break
            R = r.uniform(.028, .039); n = int(r.integers(5, 13) if near < .1 else r.integers(5, 24)); x = ((r.random(3) * 2 - 1) * [1.1, .85, 1.0]).astype(F); flat = near < .1
            if near < 1: x = x - CN * (cutd(x[None])[0] + r.uniform(0, near) * (.3 if flat else 1))
            elif cutd(x[None])[0] > 0: continue
            rad = norm(x - NC); tang = norm(np.cross(rad, r.normal(size=3))); C = grow(x, norm(tang * r.uniform(.6, 1) + rad * r.uniform(-.6, .6)), n, .038, .20 if flat else .25, flat); C = spline(C, len(C) * 5); c = cutd(C); on = c < R * 1.1
            if not flat and not on.all():                         # what is past the section is gone: keep the piece it starts in
                k = int(np.argmax(~on)); C = C[:k]
                if k < 18: continue
            if flat and np.abs(cutd(C)).max() > R * .6: continue
            if fine(C, R, True): out.append((C, R, bool((cutd(C) > -R * .8).any()))); occ = np.concatenate([occ, C]); got += 1
        say(f'   {got} within {near}')
    return out

def cut_mito(C, R, seed):
    r = rng(100 + seed); n = Noise(200 + seed); T, _, _ = frames(C); t = cKDTree(C); arc = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))]).astype(F); S = arc[-1]; Rk = R
    ks = []; s = -.5 * R
    while s < S + .5 * R: ks.append((s, r.choice([-1, 1]), r.uniform(.30, .92) if r.random() < .78 else r.uniform(-.5, .3), r.uniform(-.42, .42), r.uniform(.0024, .0034))); s += r.uniform(.0100, .0165)
    def loc(P):
        d, i = t.query(P, workers=-1); q = P - C[i]; al = (q * T[i]).sum(1); sa = arc[i] + al; side = norm(np.cross(T[i], CN)); l = (q * side).sum(1); return d.astype(F), sa, l
    def f(P, full=False):
        d, s, l = loc(P); o = d - Rk * (1 + .05 * n(P, 16)); so = np.abs(o + .0028) - .0028; inn = o + .0105; si = np.abs(inn) - .0021; cr = np.full(len(P), 1.0, F); wob = .0065 * n(P, 26)
        for sk, sd, far, tilt, th in ks:
            q = np.abs(s - sk - tilt * l + wob) - th; cr = np.minimum(cr, smax(q, (-l * sd - Rk * far) * .9, F(.0035)))
        cr = np.maximum(cr, inn); c = cutd(P); floor = np.maximum(inn, c + .021 + .003 * n(P, 40)); inner = smin(smin(si, cr, F(.0022)), floor, F(.003)); body = np.minimum(so, inner)
        if full: return o, inn, cr, floor, inner, so
        return smax(body, c, F(.0011))
    m = solid(f, C.min(0) - R - .012, np.minimum(C.max(0) + R + .012, 9), .0017, int(840 + 730 * min(4, max(1, (np.sum(cutd(C) > -R) / len(C)) * S / .1))), e=.0011, least=150)
    o, inn, cr, floor, inner, so = f(m.pos, True); fl = smoothstep(.0012, -.0004, floor) * (cutd(m.pos) < -.008); outm = so < inner; mem = np.where(outm, np.clip((o + .0028) / .0028, -1, 1), np.clip(inn / .0021, -1, 1)); c = np.where(outm[:, None], lin('#cf6a45')[None], lin('#f0a878')[None]); c = lerp(c, lin('#4c1c1c')[None], fl[:, None])
    return paint(m, 5, .5, grainy(m, c, .12, 20), mem)

def make_mito():
    W = cached('worms', worms)
    def one(k):
        C, R, plane = W[k]
        n = Noise(300 + k); end = 0
        if plane:                                                 # one that the section meets end on is not opened: it ends just behind it, rounded (a round cut face looks like a lid taken off)
            T, _, _ = frames(C); c = cutd(C); on = np.abs(c) < R; al = float(np.abs((T * CN).sum(1))[on].mean()) if on.any() else 0.
            if al < .55: return cut_mito(C, R, k)
            ok = c < -R * .25; e = np.diff(np.concatenate([[0], ok.astype(int), [0]])); a, b = np.where(e == 1)[0], np.where(e == -1)[0]
            if not len(a): return None
            w = np.argmax(b - a); end = 1; C = C[a[w]:b[w]]
            if len(C) < 12: return None
        q = spline(C, max(8 + 8 * end, int(len(C) * (.62 + .3 * end)))); s = np.linspace(0, 1, len(q)); r = R * (1 + .10 * n(q, 11)) * np.minimum(1, np.sqrt(np.clip(1 - (2 * np.abs(s - .5)) ** 9, .02, 1))); m = tube(q, r, 11 + 5 * end); m.normals()
        return paint(m, 5, .5, grainy(m, np.broadcast_to(lin('#c65f40'), (len(m.pos), 3)), .20, 16))
    M = dict(shared(one, range(len(W)), 2, 1)); return join([M[k] for k in range(len(W))])

# ------------------------------------------------------- the small organelles --
def small():
    """Lysosomes, endosomes, peroxisomes and lipid droplets: [kind, x, y, z, r], none in another."""
    W = cached('worms', worms); occ = np.concatenate([C for C, _, _ in W]); rr = np.concatenate([np.full(len(C), R) for C, R, _ in W]); r = rng(71); out = []; T = cKDTree(occ)
    kinds = [(6, 17, .024, .040), (7, 13, .022, .034), (8, 21, .013, .018), (13, 5, .026, .042)]
    for kind, want, a, b in kinds:
        got = 0
        for _ in range(20000):
            if got >= want: break
            x = ((r.random(3) * 2 - 1) * [1.05, .8, .95]).astype(F); R = r.uniform(a, b); c = cutd(x[None])[0]; front = got < want * .55
            if front: x = x - CN * (c + r.uniform(-.2, .9) * R); c = cutd(x[None])[0]
            if c > R: continue
            p = x[None]
            if not clear(p, R + .01)[0] or sheets(p, nuc(p))[0][0] < R + .006: continue
            g = golgi_local(p)
            if ((g[0] / .27) ** 2 + (g[1] / .15) ** 2 + (g[2] / .12) ** 2)[0] < 1 or np.linalg.norm(x - CENT) < .06 + R: continue
            d, i = T.query(x)
            if d < rr[i] + R + .006 or any(np.linalg.norm(x - q[1:4]) < R + q[4] + .008 for q in out): continue
            out.append(np.array([kind, *x, R], F)); got += 1
        say(f'   kind {kind}: {got}')
    return np.array(out)

def make_small():
    S = cached('small', small)
    def one(k):
        kind, x, y, z, R = S[k]; c = np.array([x, y, z], F); n = Noise(500 + k); r = rng(600 + k); open_ = cutd(c[None])[0] > -.75 * R; base = lambda P: np.linalg.norm(P - c, axis=1) - R * (1 + (.05 if kind != 13 else .01) * n(P, 1.6 / R))
        if kind == 13: m = solid(base, c - R * 1.2, c + R * 1.2, R / 11, 420); return paint(m, 13, .95, '#e6c45c')
        if not open_: m = solid(base, c - R * 1.25, c + R * 1.25, R / 10, 300); return paint(m, kind, .55, grainy(m, np.broadcast_to(lin({6: '#8a4c86', 7: '#4f86b8', 8: '#a3ad52'}[int(kind)]), (len(m.pos), 3)), .15, 20))
        th = max(.0042, R * .13); B = c + norm(r.normal(size=(26, 3))) * (R * .74 * r.random((26, 1)) ** (1 / 2.4)) - CN * R * .15; br = R * r.uniform(.10, .24 if kind == 6 else .17, 26)
        def f(P):
            b = base(P); sh = np.abs(b + th / 2) - th / 2; ins = np.min([np.linalg.norm(P - q, axis=1) - w for q, w in zip(B, br)], 0) if kind != 8 else np.linalg.norm(P - c, axis=1) - R * .45
            fl = np.maximum(b + th * .5, cutd(P) + R * .62); return np.minimum(smax(sh, cutd(P), F(.0018)), np.minimum(smax(np.maximum(ins, b + th * .8), cutd(P) - .002, F(.002)), fl))
        m = solid(f, c - R * 1.25, c + R * 1.25, max(.0021, R / 17), 900, e=.0016); b = base(m.pos); mem = np.clip((b + th / 2) / (th / 2), -1, 1); a, d = {6: ('#9a5794', '#d9956f'), 7: ('#4f86b8', '#a9d3e6'), 8: ('#a3ad52', '#d8dc92')}[int(kind)]
        return paint(m, kind, .55, mixcol(d, a, smoothstep(-th * 1.6, -th, b)), mem)
    M = dict(shared(one, range(len(S)), 2, 1)); return join([M[k] for k in range(len(S))])

# --------------------------------------------------------------- skeleton --
def make_mts():
    """Microtubules from the centrosome outwards, bent round the nucleus, and the two centrioles of nine blades."""
    r = rng(81); ms = []; lines = []; W = cached('worms', worms)
    for v in sphere_points(150, 12, .8):
        d = v.copy(); C = [CENT + d * .022]
        for _ in range(110):
            p = C[-1][None].astype(F)
            if pm(p)[0] > -.030 or cutd(p)[0] > -.012: break
            dn = nuc(p)[0]
            if dn < .045: g = grad(nuc, p, .01)[0]; d = norm(d + g * (.045 - dn) * 22)
            z = -cutd(p)[0]
            if z < .055: d = norm(d - CN * (.055 - z) * 9)
            d = norm(d + .060 * np.array([nA(p, 2.9)[0], nB(p, 2.9)[0], nC(p, 2.9)[0]])); C.append(C[-1] + d * .02)
        if len(C) > 14: lines.append(np.array(C, F))
    lines = [lines[i] for i in r.permutation(len(lines))[:74]]; say(f'   {len(lines)} microtubules')
    lines = [spline(ndimage.gaussian_filter1d(beside(spline(C, len(C) * 2), F(.0033), .003), 3.0, axis=0, mode='nearest'), len(C)) for C in lines]
    for C in lines: q = spline(C, max(6, int(len(C) * .6))); m = tube(q, .0033, 5); ms.append(paint(m, 11, .4, '#a9bccb'))
    for a, o in ((GU, 0), (GW, 1)):
        e, g = [v[0] for v in onb(norm(a)[None])]; c = CENT + (GU * .034 + CN * .012 if o else -GU * .008 + CN * .004)
        for k in range(9):
            t = k * 2 * np.pi / 9; x = e * np.cos(t) + g * np.sin(t); y = -e * np.sin(t) + g * np.cos(t)
            for j in range(3): b = c + x * (.0150 - j * .0014) + y * j * .0046; m = tube(np.array([b - norm(a) * .024, b, b + norm(a) * .024]), .0026, 5); ms.append(paint(m, 11, .5, '#e8d9a0'))
    g = Noise(88); r = rng(89); q = CENT + GU * .012 + CN * .006 + r.normal(size=(110, 3)) * .021; q = q[(np.linalg.norm(q - CENT - GU * .012, axis=1) > .024) & (cutd(q.astype(F)) < -.004)]   # (in a loose cloud of stuff)
    for x in q.astype(F): m = tube(np.array([x + norm(r.normal(size=3)) * w for w in (-.0035, 0, .0035)]), .0030, 5); ms.append(paint(m, 11, .4, '#8f8fb4'))
    return join(ms), lines

def make_grains():
    """What is drawn as copies: vesicles, ribosomes on the sheets and free ones in curls. [x, y, z, r]"""
    r = rng(91); W = cached('worms', worms); S = cached('small', small); occ = np.concatenate([C for C, _, _ in W] + [S[:, 1:4]]); R = np.concatenate([np.full(len(C), q) for C, q, _ in W] + [S[:, 4]]); T = Tubes(occ, R)
    X = ((r.random((90000, 3)) * 2 - 1) * [1.1, .85, 1.0]).astype(F); ok = clear(X, .012) & (cutd(X) < .004) & (T(X) > .012) & (sheets(X, nuc(X))[0] > .010); u, v, w = golgi_local(X); w = w + 1.5 * u * u + 2.1 * v * v; gd = np.sqrt((u / .255) ** 2 + (v / .115) ** 2 + (w / .080) ** 2); near = np.exp(-((gd - 1.12) / .16) ** 2)
    ok &= gd > 1.03; front = np.exp(-np.clip(-cutd(X), 0, 9) / .12); p = .035 + .85 * near + .06 * front; ves = X[ok & (r.random(len(X)) < p)]; k = cKDTree(ves).query_pairs(.022); bad = {b for a, b in k}; ves = np.delete(ves, list(bad), 0)[:640]; say(f'   {len(ves)} vesicles')
    ves = np.concatenate([ves, r.uniform(.0062, .0098, (len(ves), 1))], 1)
    er = join([cached('er', make_er), cached('env', make_env)]); a, b, c = (er.pos[er.idx[:, i]] for i in range(3)); ar = np.linalg.norm(np.cross(b - a, c - a), axis=1) / 2; ctr = (a + b + c) / 3; dn = nuc(ctr); env = er.at['room'][er.idx[:, 0]] == 10; ok = np.where(env, (np.abs(dn) < .004) & (pore_rho(ctr) > .021) & (cut2(ctr) < -.004), (dn < .28) & (cutd(ctr) < -.004) & (sheets(ctr, dn)[0] < .003)); pr = ar * ok; t = r.choice(len(ar), 9500, p=pr / pr.sum())
    q = r.random((9500, 2)); q = np.where(q.sum(1, keepdims=True) > 1, 1 - q, q); x = a[t] + (b[t] - a[t]) * q[:, :1] + (c[t] - a[t]) * q[:, 1:]; nn = norm(er.nrm[er.idx[t]].mean(1)); rib = x + nn * .0016
    free = []; Y = ((r.random((60000, 3)) * 2 - 1) * [1.1, .85, 1.0]).astype(F); Y = Y[clear(Y, .02) & (cutd(Y) < -.004) & (cutd(Y) > -.42) & (T(Y) > .02) & (sheets(Y, nuc(Y))[0] > .02)][:3000]
    for y in Y:
        e, g = [v[0] for v in onb(norm(r.normal(size=3))[None].astype(F))]; m = r.integers(4, 11); th = np.arange(m) * .85 + r.random() * 6; rr = .006 + .0011 * np.arange(m); free.append(y + e * (rr * np.cos(th))[:, None] + g * (rr * np.sin(th))[:, None])
    free = np.concatenate(free); rib = np.concatenate([rib, free]).astype(F); vd, vi = cKDTree(ves[:, :3]).query(rib); rib = rib[(cutd(rib) < .002) & (T(rib) > .0075) & (vd > ves[vi, 3] + .003)]; body = join([cached(k, f) for k, f in (('mito', make_mito), ('small_', make_small), ('golgi', make_golgi))])
    d, i = cKDTree(body.pos).query(rib); rib = rib[(((rib - body.pos[i]) * body.nrm[i]).sum(1) > np.where(d < .06, .0125, -9)) & ~((d < .06) & ((rib - body.pos[i]) @ CN > .35 * d))]
    e, g = [v[0] for v in onb(CN[None].astype(F))]; flat = lambda p: np.stack([p @ e, p @ g], 1); near = cKDTree(flat(body.pos)).query_ball_point(flat(rib), .009); hb = body.pos @ CN; hr = rib @ CN; hung = np.array([len(q) > 0 and bool(((hr[k] > hb[q]) & (hr[k] < hb[q] + .30)).any()) for k, q in enumerate(near)]); rib = rib[~hung | (sheets(rib, nuc(rib))[0] < .006)]   # (none that hangs before an organelle: it looks like dirt on it)
    say(f'   {len(rib)} ribosomes'); rib = np.concatenate([rib, r.uniform(.0021, .0026, (len(rib), 1))], 1); return ves.astype(F), rib.astype(F)

# --------------------------------------------------------------------- all --
if __name__ == '__main__':
    P = {k: cached(k, f) for k, f in (('pm', make_pm), ('env', make_env), ('er', make_er), ('chrom', make_chrom), ('nucleolus', make_nucleolus), ('golgi', make_golgi), ('lid', make_lid), ('mito', make_mito), ('small_', make_small))}
    mts, lines = cached('mts', make_mts); P['mts'] = mts; villi = cached('villi', make_villi); plugs = cached('plugs', make_poreplugs); ves, rib = cached('grains', make_grains)
    say('light'); B = ball(1); grains = join([Mesh(B.pos * v[3] + v[:3], B.idx, B.nrm) for v in ves]); sc = Scene([m for k, m in P.items() if k != 'lid'] + [grains])
    def lit():
        ks = sorted(P, key=lambda k: -P[k].tris); lidS = Scene([P['pm'], P['lid']])
        def one(i): k = ks[i]; m = bake(P[k], sc if k != 'lid' else lidS, KEY, rays=80 if P[k].tris > 60000 else 110, reach=.32); [even(m, q) for q in ('ao', 'sky', 'key', 'thin')]; return m
        L = {ks[i]: m for i, m in shared(one, range(len(ks)), 2, 1)}
        def pts(a, off):
            q = Mesh(a[:, :3], np.zeros((0, 3), int), np.broadcast_to(CN, (len(a), 3))); q.pos = a[:, :3] + CN * off; bake(q, Scene(list(P.values())), KEY, rays=48, reach=.3, key_rays=8); return np.stack([q.at['ao'], q.at['key']], 1)
        side = lambda a, off: (lambda q: (bake(q, sc, KEY, rays=48, reach=.3, key_rays=8), np.stack([q.at['ao'], q.at['key']], 1))[1])(Mesh(a[:, :3] + a[:, 3:6] * off, np.zeros((0, 3), int), a[:, 3:6]))
        e = L['env']; q, dn = pore_rho(e.pos), nuc(e.pos); rim = (q < .0235) & (q > .0148) & (np.minimum(np.abs(dn), np.abs(dn + 2 * NET)) < .0045); far = np.where((q > .0245) & (q < .06))[0]; _, j = cKDTree(np.concatenate([e.pos[far], dn[far, None] * 9], 1)).query(np.concatenate([e.pos[rim], dn[rim, None] * 9], 1), k=4)   # (a hole's own shade stays in the hole)
        for a in ('ao', 'sky', 'key', 'thin'):
            if a in e.at: v = e.at[a].copy(); v[rim] = e.at[a][far[j]].mean(1); e.at[a] = v
        w = side(villi, .02); _, j = cKDTree(villi[:, :3]).query(villi[:, :3], k=9); w = np.maximum(w, .62 * np.median(w[j], 1)); L['villi_l'] = w; L['pores_l'] = side(plugs, .008); L['ves_l'] = pts(ves, .011); L['rib_l'] = pts(rib, .004); return L
    if arg('--only'): AGAIN.append('lit')
    L = cached('lit', lit); allT = Scene([P[k] for k in P if k != 'lid'])
    ks = [k for k in sorted(P, key=lambda k: -P[k].tris) if k != 'lid']
    for i, m in shared(lambda i: seen(L[ks[i]], allT, 144 if ks[i] == 'chrom' else 96), range(len(ks)), 2, 1): say(f'   {ks[i]}: {L[ks[i]].tris} -> {m.tris} that can be seen'); L[ks[i]] = m
    names = {'small_': 'small'}
    q8 = lambda a: np.clip(np.round(a * 255), 0, 255).astype(np.uint8); q16 = lambda a: np.round(a / 1.3 * 32767).astype(np.int16)
    bk = cutd(villi[:, :3]) < 0; more = {'ves': ves, 'vesL': q8(L['ves_l']), 'rib': q16(rib[:, :3]), 'ribL': q8(L['rib_l']), 'villi': villi[bk], 'villiL': q8(L['villi_l'][bk]), 'lidv': villi[~bk], 'lidvL': q8(L['villi_l'][~bk]), 'pores': plugs, 'poresL': q8(L['pores_l']), 'mt': np.concatenate([spline(C, 24) for C in lines]).astype(F)}
    pack(OUT, {names.get(k, k): L[k] for k in P}, {'cut': [*map(float, CN), float(CD)], 'key': [*map(float, KEY)], 'nc': [*map(float, NC)], 'gc': [*map(float, GC)], 'cent': [*map(float, CENT)], 'mtN': 24}, more, frame=1.3)
