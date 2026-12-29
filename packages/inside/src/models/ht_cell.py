"""The inside of one heart cell, as a break through it lays it bare: data/ht_cell.bin (sets/ht_cell.js; where every number comes from: notes/ht_cell.md).
usage: node tools/forms/python.mjs packages/inside/src/models/ht_cell.py [--quick] [--arm]
--arm: the inside of one fibre of the arm's muscle instead, with its own numbers (data/mu_cell.bin, sets/mu_cell.js, notes/mu_cell.md): thinner rods in better step, few and small power plants beside the Z lines, two tubules a
sarcomere where the bands meet, the nuclei at the edge under the skin, longer sarcomeres and thin threads.
Our own shape, grown from numbers: no scan and nobody's picture is in it. The frame is the giver's cell (packages/muscle, heart_cells 1): thousandths of a millimetre, x along the cell, z out of the wall, the nucleus at x = 2,
the disc at which the next cell begins at x = -40; its skin is a half-round some 10.6 by 9.9 from the middle line.
How it is made: the rods of muscle (myofibrils) and the rows of power plants (mitochondria) between them share the room as crowded things do: each has a middle line and a size, and the wall between two stands where both are equally
far off in their own sizes, less a thin gap. So everything fits against its neighbours, as in the electron microscope. Then the cut: a clean level face through all of it, as a knife leaves it (the look of a block face in the electron microscope, but
in relief), in a few terraces: from one to the next every rod ends at a Z line of its own, and one looks at its cut end. The knife went through the power plants; the rods lie whole, round and firm, as in a broken cell. Round the fall it is a trench. One mesh, finest at the place the fall ends (the simplifier works in a space drawn together about it)."""
import os, sys; sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../tools/forms'))
from kit import *
import pickle
QUICK = '--quick' in sys.argv; ARM = '--arm' in sys.argv; NAME = 'mu_cell' if ARM else 'ht_cell'; pick = lambda heart, arm: arm if ARM else heart
MLINE = -20.; FALL = np.array([MLINE - .28, -2.9, 5.6], F)      # where the fall ends (sets/flesh.js, HT.fall): the top of a rod
WIN = pick((-20.5, -2.25, 27.0, 7.9, .11), (-21.0, -2.6, 27.0, 11.0, .05))       # the window in the skin: middle x, y, half axes, how it slants (HT.open)
NUC = np.array(pick([2.2, .1, 3.6], [-6.5, .6, 5.55]), F); NR = np.array(pick([6.4, 2.7, 2.9], [6.2, 2.1, 1.05]), F)
GAP = pick(.052, .046); SAR = pick(2.0, 2.6); DISC = pick(-40., -4000.); THIN = pick(1.0, 1.25); REST = pick(2200., 2600.)     # (THIN: a thin thread, um; REST: a sarcomere at rest, nm)
ZPH = pick(1., MLINE + 1.3)     # (where an even Z line stands)
R = rng(11); N1, N2, N3 = Noise(3), Noise(14), Noise(25)
yc = lambda x: WIN[4] * (x - pick(0, FALL[0]))                  # the cell's middle line, as the giver's own cell lies

# ---------------------------------------------------------- where the rods run --
# seeds across the cell, evened out; every line sways with its neighbours, and a little by itself
Y0, Y1, Z0, Z1 = -12.5, 12.5, -3.5, 11.
P = []
for j in range(int((Z1 - Z0) / 1.62) + 2):
    for i in range(int((Y1 - Y0) / 1.88) + 2): P.append((Y0 + (i + .5 * (j % 2)) * 1.88, Z0 + j * 1.62))
if ARM: Y0, Y1, Z0, Z1 = -16., 11., .5, 9.; P = [(Y0 + (i + .5 * (j % 2)) * 1.22, Z0 + j * 1.06) for j in range(int((Z1 - Z0) / 1.06) + 2) for i in range(int((Y1 - Y0) / 1.22) + 2)]
P = np.array(P) + R.normal(0, pick(.30, .17), (len(P), 2)); NF = len(P)
r_ = np.clip(R.lognormal(np.log(.80), .20, NF), .55, 1.15) * pick(1, .68)
G2 = np.stack(np.meshgrid(np.arange(Y0 - 1, Y1 + 1, .12), np.arange(Z0 - 1, Z1 + 1, .12), indexing='ij'), -1).reshape(-1, 2)
for _ in range(5):
    lab = np.argmin(np.linalg.norm(G2[:, None] - P[None], axis=2) / r_[None], 1); C = np.array([G2[lab == i].mean(0) if (lab == i).any() else P[i] for i in range(NF)]); P = P + .45 * (C - P)
XS = np.arange(-54, 14.01, .25); NX = len(XS)
def sway(yz, own, amp=pick(.16, .07)):
    """The line through (y, z) of the cross-section along the cell: (NX, 2)."""
    q = np.stack([XS / 11., np.full(NX, yz[0] / 7.), np.full(NX, yz[1] / 7.)], 1).astype(F); big = np.stack([N1(q), N2(q)], 1) * pick(.75, .45)
    q2 = np.stack([XS / 3.2, np.full(NX, own * 7.31), np.full(NX, own * 3.17)], 1).astype(F); return np.stack([np.full(NX, yz[0]) + yc(XS), np.full(NX, yz[1])], 1) + big + np.stack([N2(q2), N3(q2)], 1) * amp
from scipy.spatial import Voronoi, Delaunay
D_ = Delaunay(P); L = []; RAD = []; KIND = []; CH = []; SPAN = []    # every component: its line, its size, 0 a rod, 1 a power plant, a chance number, from and to (x)
for i in range(NF): L.append(sway(P[i], i)); RAD.append(r_[i]); KIND.append(0); CH.append(R.random()); SPAN.append((-60., 20.))
ROW = []
cent = P[D_.simplices].mean(1); e1, e2 = (P[D_.simplices[:, k]] - P[D_.simplices[:, 0]] for k in (1, 2)); area = .5 * np.abs(e1[:, 0] * e2[:, 1] - e1[:, 1] * e2[:, 0])
ok = (area < 3.2) & (cent[:, 0] > Y0 + 1) & (cent[:, 0] < Y1 - 1) & (R.random(len(cent)) < .74)
def register(x, y, z):     # how far a Z line stands from its even place: the rods lie in step, not quite
    q = np.stack([np.asarray(x) / 13., np.asarray(y) / 6., np.asarray(z) / 6.], -1).astype(F).reshape(-1, 3); r = (np.asarray(x) - MLINE) ** 2 / 36. + (np.asarray(y) - FALL[1]) ** 2 / 6. + (np.asarray(z) - FALL[2]) ** 2 / 6.; return (N3(q) * pick(.55, .30)).reshape(np.shape(x)) * (1 - np.exp(-r))
def mito_row(yz, own, rad, fill=.93):
    ln = sway(yz, own, .10); x = -54 + R.random() * 2
    while x < 13:
        if ARM:     # (small ones, a pair at a Z line, on either side of it; long ones here and there)
            zl = np.ceil((x - ZPH) / SAR + 1e-6) * SAR + ZPH; long = R.random() < .10
            for s in (-1, 1):
                h_ = R.uniform(.24, .46) if not long else 1.1; a, b = sorted((zl + s * .07, zl + s * (.07 + 2 * h_)))
                if R.random() < fill: L.append(ln + np.array([[R.normal(0, .05), R.normal(0, .05)]])); RAD.append(rad * float(np.clip(R.lognormal(0, .25), .6, 1.5))); KIND.append(1); CH.append(R.random()); SPAN.append((a, b))
            x = zl + .3; continue
        u = R.random(); k = 1 if u < .74 else 2 if u < .88 else R.uniform(.40, .6); zl = np.floor((x - 1) / SAR + .5) * SAR + 1 if u < .88 else x     # (in columns between the rods, most as long as one sarcomere and in step with it)
       
        a = max(x, zl + .10); b = a + k * SAR - R.uniform(.14, .42) - (a - zl) * (R.random() < .8)
        if b - a > .5 and R.random() < fill: L.append(ln + np.array([[R.normal(0, .05), R.normal(0, .05)]]) + np.clip(XS - .5 * (a + b), -2, 2)[:, None] * R.normal(0, .030, (1, 2)) + np.sin((XS - a) * R.uniform(1.2, 2.6) + R.uniform(0, 6))[:, None] * R.normal(0, .030, (1, 2))); RAD.append(rad * float(np.clip(R.lognormal(.0, .15), .70, 1.35))); KIND.append(1); CH.append(R.random()); SPAN.append((a, b))
        x = b + .06
for k, c in enumerate(cent):
    if ok[k] and (not ARM or R.random() < .62): mito_row(c, 500 + k, R.uniform(.36, .60) * min(1.3, np.sqrt(area[k] / 1.45)) if not ARM else R.uniform(.17, .27), pick(.95, .72))
# some places of a rod are taken by a thick bundle of power plants instead
swap = [i for i in range(NF) if R.random() < pick(.16, 0) and np.hypot(P[i][0] - (FALL[1] - yc(FALL[0])), P[i][1] - (FALL[2] - .8)) > 1.7]
for i in swap:
    SPAN[i] = (99., 99.); w0 = R.uniform(0, 6.28)
    for e in range(3): mito_row(P[i] + .42 * r_[i] * np.array([np.cos(w0 + e * 2.094), np.sin(w0 + e * 2.094)]), 900 + 3 * i + e, .42, .97)
L = np.array(L, F); RAD = np.array(RAD, F); KIND = np.array(KIND); MOD = np.stack([R.uniform(.03, .12, len(L)), R.uniform(1.6, 4.2, len(L)), R.uniform(0, 6.28, len(L)), R.uniform(1.8, 2.9, len(L))], 1).astype(F); CH = np.array(CH, F); SPAN = np.array(SPAN, F); NC = len(L)
say(NF, 'rods', len(swap), 'taken by mitochondria', (KIND == 1).sum(), 'mitochondria')
# the rod the fall ends on lies straight and level there, its top at FALL
own = int(np.argmin(np.hypot(P[:, 0] - (FALL[1] - yc(FALL[0])), P[:, 1] - (FALL[2] - pick(.85, .62)))))
g = np.exp(-((XS - FALL[0]) / 7.) ** 2)[:, None]; shift = np.array([[FALL[1], FALL[2] - pick(.40, .30)]]) + np.stack([.0 * XS, 0 * XS], 1)
d0 = shift - L[own]; RAD[own] = pick(.68, .58)
for i in range(NC): w = np.exp(-(np.linalg.norm(L[i] - L[own], axis=1) / 2.6) ** 2)[:, None]; L[i] += (d0 * w * np.exp(-((XS - FALL[0]) / 9.) ** 2)[:, None]).astype(F)

# ------------------------------------------------------------ the cut --
# of the rod the fall ends on one sarcomere is drawn thread by thread (sets/flesh_unit.js): the fall ends NOTCH um under its top. Here it is whole
NOTCH = .10
def tear(x, y):
    """The window's edge, as the shader has it (HT.TEAR): under 0 open; in half breadths."""
    qx = x - WIN[0]; qy = y - WIN[1] - WIN[4] * qx; a = np.arctan2(qy / WIN[3], qx / WIN[2]); r = np.hypot(qx / WIN[2], qy / WIN[3]); return r - (1 + .07 * np.sin(a * 5 + 1.3) + .05 * np.sin(a * 11 + .4) + .025 * np.sin(a * 23 + 2.))
def skin(x, y):
    if ARM: return 7.35 - (np.asarray(y) + 2.9) ** 2 / 56.     # (a fibre some 55 um thick: its skin is nearly flat here)
    Y = y - yc(x) + .6; return 10.0 * np.sqrt(np.clip(1 - (Y / 10.9) ** 2, 0, 1))
ZL = pick(0, MLINE + .5 * SAR) * 1. + (np.arange(-61, 21, SAR) if not ARM else np.arange(-16, 14) * SAR)     # the even places of the Z lines
zl_ = lambda x: float(ZL[np.argmin(np.abs(ZL - x))])
STEPS = pick([(-33., 5.75, 6.55), (-13., 6.55, 7.35), (-5., 7.35, 5.55)], [(-34., 5.95, 6.30), (-10.5, 6.30, 6.72)])     # (the terraces: where the next begins, how high the last lies and the next)
TRENCH = pick((-27., -15., 2.35, 5.72), (-28., -12.4, 1.75, 5.72))                # (from, to, half its breadth, how high it lies: only what is whole stays in it)
def level(x, y, k=0., off=0.):
    """How high the knife leaves things standing: k: by how many sarcomeres its steps are later here, off: a little higher or lower."""
    x, y = np.broadcast_arrays(np.asarray(x, F), np.asarray(y, F)); h = np.full(x.shape, STEPS[0][1], F)
    for x0, a, b in STEPS: h = h + (b - a) * smoothstep(-.02, .02, x - (zl_(x0) + SAR * k))
    q = np.stack([x / 9., y / 5., 0 * x], -1).astype(F).reshape(-1, 3); h = h + off + .16 * N1(q).reshape(x.shape); return np.minimum(h, skin(x, y) - pick(.62, .42))
in_trench = lambda x, y: (x > TRENCH[0]) & (x < TRENCH[1]) & (np.abs(y - FALL[1] - WIN[4] * (x - FALL[0])) < TRENCH[2])
floor = lambda x, y: np.where(in_trench(np.asarray(x), np.asarray(y)), TRENCH[3], level(x, y))
def at(i, x): return np.interp(x, XS, L[i, :, 0]), np.interp(x, XS, L[i, :, 1])
KS = np.array([float(np.round(float(N1(np.array([[L[i, NX // 2, 0] / 2.3, L[i, NX // 2, 1] / 2.3, 9.]], F))[0]) * 3.2)) for i in range(NC)]); OFF = np.where(KIND == 0, R.uniform(-.13, .13, NC), R.uniform(-.17, .17, NC))
NEXT = {}                        # what is left of each: a list of (from, to, cut open at z or None)
stepx = {}                       # at which step of the disc a rod ends
for i in range(NC):
    if KIND[i] == 0:
        if SPAN[i][0] > 90: continue
        y, z = at(i, XS); keep = (z + .36 * RAD[i] < level(XS, y, KS[i], OFF[i])) & (z + 1.12 * RAD[i] < skin(XS, y) - .13); t_ = in_trench(XS, np.full(NX, np.interp(FALL[0], XS, y)) + WIN[4] * (XS - FALL[0])); keep = np.where(t_, z + .62 * RAD[i] < TRENCH[3], keep) | ((i == own) & (np.abs(XS - FALL[0]) < 9)); q = np.array([[P[i][0] / 3.4, P[i][1] / 3.4, 4.]], F); k = int(np.round(float(N1(q)[0]) * 3.4)); stepx[i] = DISC + SAR * k
        # its ends go to the nearest Z line, its short pieces fall out
        runs = []; a = None
        for m in range(NX):
            if keep[m] and a is None: a = XS[m]
            if a is not None and (not keep[m] or m == NX - 1): runs.append([a, XS[m]]); a = None
        out = []
        for a, b in runs:
            if a > XS[0]: a = ZL[np.argmin(abs(ZL - a))] + R.uniform(-.05, .05)
            if b < XS[-1]: b = ZL[np.argmin(abs(ZL - b))] + R.uniform(-.05, .05)
            if b - a > 1.5: out.append((a, b, None))
        NEXT[i] = out
    else:
        a, b = SPAN[i]; xm = .5 * (a + b); y, z = at(i, xm); t_ = bool(in_trench(xm, y)); f = TRENCH[3] - .10 if t_ else float(level(np.array(xm), np.array(y), KS[i], OFF[i])); over = (z - f) / RAD[i]
        in_nuc = (((np.array([xm, y, z]) - NUC) / (NR + .25)) ** 2).sum() < 1
        if in_nuc: continue
        # (the way we come down stays free: a cone from the fall's end towards the eye, HT's turn there)
        q_ = np.stack([np.linspace(a, b, 9), *at(i, np.linspace(a, b, 9))], 1) - FALL; ax_ = np.array(pick([-.48, .10, .87], [-.30, .05, .95])); t_ = q_ @ ax_; off_ = np.linalg.norm(q_ - t_[:, None] * ax_, axis=1) - RAD[i]
        if ((t_ > -.35) & (off_ < .95 + .50 * np.maximum(t_, 0))).any(): continue
        if over < -1.25: NEXT[i] = [(a, b, None)]
        elif over < .42: NEXT[i] = [(a, b, f)]
def seen_(i, a, b):     # nothing deep under the others, and nothing under the whole skin
    if min(b, 14) - max(a, -54) < .3: return False     # (it lies beyond the ends of what is made)
    x = np.linspace(max(a, -54), min(b, 14), 12); y, z = at(i, x); f_ = floor(x, y); return bool(((z + RAD[i] > f_ - pick(2.3, 3.6)) & (tear(x, y) < .30)).any())
NEXT = {i: [p for p in v if seen_(i, p[0], p[1])] for i, v in NEXT.items()}
say('left standing', sum(len(v) for v in NEXT.values()))
# (who stands next to whom: points along every line, and the pairs of them that lie near one another)
_pt, _of = [], []
for i in range(NC):
    if SPAN[i][0] > 90: continue
    x = np.arange(max(SPAN[i][0], -54), min(SPAN[i][1], 14) + .01, .6 if KIND[i] == 0 else max(.3, (SPAN[i][1] - SPAN[i][0]) / 4)); y, z = at(i, x); _pt.append(np.stack([x, y, z], 1)); _of.append(np.full(len(x), i))
_pt = np.concatenate(_pt); _of = np.concatenate(_of); _tree = cKDTree(_pt)
def near(i):
    q = _pt[_of == i]; j = np.unique(_of[np.unique(np.concatenate(_tree.query_ball_point(q, (RAD[i] + .75) * 1.65 + .3)).astype(int))]); return j[j != i].astype(np.int64)
CAP = pick(1.48, 1.34); SOFT = pick(.12, .20)     # (how far beyond its own size one may swell into room nobody takes, and how round a power plant's edges are: they lie packed, with hardly a gap)
@numba.njit(cache=True, fastmath=True)
def crowd(X, i, js, L, RAD, KIND, SPAN, x0, dx, gap, MOD):
    """How deep each place lies in component i: to the wall between it and whoever is next to it."""
    n = len(X); out = np.empty(n, np.float32); m = L.shape[1]
    def dist(k, t, h, y, z, x):
        cy = L[k, h, 0] * (1 - t) + L[k, h + 1, 0] * t; cz = L[k, h, 1] * (1 - t) + L[k, h + 1, 1] * t; rho = np.sqrt((y - cy) ** 2 + (z - cz) ** 2) / RAD[k]
        if KIND[k] == 0: return rho
        rho = rho / (1 + MOD[k, 0] * np.sin(MOD[k, 1] * x + MOD[k, 2])); a, b = SPAN[k, 0], SPAN[k, 1]; e = max(abs(x - .5 * (a + b)) - max(.5 * (b - a) - .42 * RAD[k], 0.), 0.) / RAD[k] * 2.1; return (rho ** MOD[k, 3] + e ** MOD[k, 3]) ** (1 / MOD[k, 3]) if MOD[k, 3] > 2 else np.sqrt(rho * rho + e * e)
    s = .06 if KIND[i] == 0 else SOFT
    for q in range(n):
        x, y, z = X[q, 0], X[q, 1], X[q, 2]; u = min(max((x - x0) / dx, 0.), m - 1.001); h = int(u); t = u - h; d = dist(i, t, h, y, z, x); w = (CAP - d) * RAD[i]
        for j in js:
            if KIND[j] == 1 and (x < SPAN[j, 0] - .9 or x > SPAN[j, 1] + .9): continue
            v = (dist(j, t, h, y, z, x) - d) * RAD[i] * RAD[j] / (RAD[i] + RAD[j]) - gap * (.5 if KIND[i] + KIND[j] == 0 else .30); e = min(max(.5 + .5 * (v - w) / s, 0.), 1.); w = v * (1 - e) + w * e - s * e * (1 - e)
        out[q] = w
    return out
own_f = lambda X: -crowd(np.ascontiguousarray(X, F), own, near(own), L, RAD, KIND, SPAN, XS[0], XS[1] - XS[0], GAP, MOD)
for _ in range(6):     # (its top exactly at the fall's end)
    zz = np.linspace(-1, 1.2, 441); v = own_f(np.stack([np.full(441, FALL[0]), np.full(441, FALL[1]), FALL[2] + zz], 1).astype(F)); inn = zz[v < 0]; top = (inn.max() if len(inn) else -.5) - NOTCH; L[own, :, 1] -= (top * np.exp(-((XS - FALL[0]) / 9.) ** 2)).astype(F)
say('the rod of the fall: its top off by', round(float(top), 4), 'um')
def disc_x(y, z):
    """Where the disc stands across the cell: a step for every rod, a fine ruffle on it. (its place, and its slope)"""
    ids = np.array(sorted(stepx)); d = np.stack([np.hypot(y - np.interp(DISC, XS, L[i, :, 0]), z - np.interp(DISC, XS, L[i, :, 1])) / RAD[i] for i in ids], 1); w = np.exp(-(d - d.min(1, keepdims=True)) * 16.); w /= w.sum(1, keepdims=True); s = w @ np.array([stepx[i] for i in ids], F)
    q = np.stack([y * 1.5, z * 1.5, 0 * y], 1).astype(F); return s + .26 * N2(q) + .12 * N3(q * 2.1)
def face(i, x, y):
    """The knife's face through a rod, um: far up, since every rod lies whole."""
    return np.full(np.shape(x), 90., F)
def component(i, piece):
    a, b, open_ = piece; js = near(i)
    def f(X):
        w = crowd(np.ascontiguousarray(X, F), i, js, L, RAD, KIND, SPAN, XS[0], XS[1] - XS[0], GAP, MOD)
        if KIND[i] == 0: ph = (X[:, 0] - ZPH - register(X[:, 0], X[:, 1], X[:, 2])) / SAR; w = w - .022 * np.cos(2 * np.pi * ph) * -1 - .012
        e = np.sqrt((((X - NUC) / NR) ** 2).sum(1)); w = smin(w, (e - 1) * 2.6 - .10, .08)
        if KIND[i] == 0:
            rough = .16 * N1(X * F(3.1)) + .10 * N2(X * F(9.)); 
            for s_, e_ in ((X[:, 0] - a, open_[0]), (b - X[:, 0], open_[1])): w = np.minimum(w, s_) if e_ else smin(w, s_ + .22 * rough, .03)
        if i == own: w = w + .035 * np.exp(-((np.abs(X[:, 0] - MLINE) - .5 * SAR) / .05) ** 2)     # (its two discs stand out a little)
        elif KIND[i] == 0: w = smin(w, face(i, X[:, 0], X[:, 1]) - X[:, 2], .030)
        if KIND[i] and open_ is not None: w = smin(w, open_ - X[:, 2], .030)
        return -w
    return f
def split_disc(i, piece):   # a rod that crosses the disc is two: the next cell's and ours
    a, b, o = piece
    if KIND[i] == 1:
        y, z = at(i, .5 * (a + b)); xd = float(disc_x(np.array([y]), np.array([z]))[0]); return [] if a - .1 < xd < b + .1 else [piece]
    if a > stepx[i] - .3 or b < stepx[i] + .3: return [piece]
    return [(a, stepx[i] - .12, o), (stepx[i] + .12, b, o)]
def in_parts(i, piece):   # (a long rod is made in lengths, that near the fall as fine as it needs to be; at a seam they go into each other a little)
    a, b, o = piece
    if KIND[i]: return [piece]
    at_ = [z for z in ZL if a + 1.5 < z < b - 1.5]; far_ = np.hypot(np.interp(FALL[0], XS, L[i, :, 0]) - FALL[1], np.interp(FALL[0], XS, L[i, :, 1]) - FALL[2]); cuts_ = []
    if far_ < 4.5: cuts_ = [z for z in (zl_(FALL[0] - 5), zl_(FALL[0] + 5)) if z in at_]
    e = [a] + sorted(cuts_ + [z for k, z in enumerate(at_) if k % 8 == 4 and all(abs(z - c) > 6 for c in cuts_)]) + [b]; return [(e[k] - .02 * (k > 0), e[k + 1] + .02 * (k + 2 < len(e)), (k > 0, k + 2 < len(e))) for k in range(len(e) - 1)]
JOBS = [(i, r) for i in NEXT for p in NEXT[i] for q in split_disc(i, p) for r in in_parts(i, q)]
warp = lambda X, A=1.0: FALL + (X - FALL) * (A * np.log1p(np.linalg.norm(X - FALL, axis=1, keepdims=True) / A) / np.maximum(np.linalg.norm(X - FALL, axis=1, keepdims=True), 1e-6)).astype(F)
def thin(m, tol, soft=.09):
    """Fewer triangles: as many as it takes to stay within tol (at the fall's end; further off more is let go)."""
    Q = warp(m.pos); e = float(np.ptp(Q, 0).max()); i = m.idx.astype(np.uint32).ravel(); o = np.zeros_like(i); n = simplify_attr(o, i, Q, m.nrm, [soft / e] * 3, 36, tol / e); return tidy(Mesh(m.pos, o[:n].reshape(-1, 3).astype(np.int64), m.nrm))
H = .16 if QUICK else .12; TOL = .010; H0 = H
UP = norm(np.array([[0, 0, 1], [.5, 0, .9], [-.5, 0, .9], [0, .5, .9], [0, -.5, .9], [.45, .45, .75], [-.45, .45, .75], [.45, -.45, .75], [-.45, -.45, .75], [.95, 0, .5], [-.95, 0, .5], [0, .9, .5], [0, -.9, .5]], F))
def grain(i, a, b):     # how fine a piece's net is (um): finest where the fall ends, where the last levels look at it
    xx = np.linspace(max(a, -54), min(b, 14), 40); y, z = at(i, xx); off = np.sqrt((xx - FALL[0]) ** 2 + (y - FALL[1]) ** 2 + (z - FALL[2]) ** 2).min(); return (.045 if i == own else (.036 if KIND[i] else .050)) if off < 2.4 else .070 if off < 4.5 else .100 if off < 9 else H0
def build(job):
    i, (a, b, o) = job; f = component(i, (a, b, o)); xx = np.linspace(max(a, -54), min(b, 14), 40); y, z = at(i, xx); r = RAD[i] * 1.36; H = grain(i, a, b)
    try: m = field_mesh(f, [max(a, -54) - .3, y.min() - r, z.min() - r], [min(b, 14) + .3, y.max() + r, z.max() + r], H)
    except ValueError: return None     # (its neighbours have left it no room)
    if m.tris < 20: return None
    m = pieces(m, 40)
    if m.tris < 20: return None
    m.nrm = grad(f, m.pos, H * .6); g_ = f(m.pos); m.pos = m.pos - m.nrm * np.clip(g_, -H, H)[:, None] * F(.8); m.nrm = grad(f, m.pos, H * .5); return (m.pos, m.idx, m.nrm)
parts = []
_raw = os.path.join(os.environ.get('WORK', '/tmp'), NAME + ('_q.pkl' if QUICK else '_raw.pkl')); got = {}     # (every piece is kept as it is made: a run that is cut off goes on where it stopped; --fresh makes all anew)
if '--fresh' not in sys.argv and os.path.exists(_raw):
    with open(_raw, 'rb') as fh:
        while True:
            try: k_, g_ = pickle.load(fh); got[k_] = g_
            except Exception: break
key = lambda j: repr((j, round(float(RAD[j[0]]), 4), [round(float(v), 3) for v in L[j[0], ::40].ravel()][:12], H0) + ((2, round(float(MOD[j[0], 3]), 3)) if KIND[j[0]] else (2,) if j[0] == own else ()) + ('cut 3', KS[j[0]], round(float(OFF[j[0]]), 3), GAP, STEPS, TRENCH) + ((grain(j[0], *j[1][:2]),) if grain(j[0], *j[1][:2]) < H0 else ()))
todo = [j for j in JOBS if key(j) not in got]; say(len(JOBS), 'pieces', len(todo), 'to make')
with open(_raw, 'wb') as fh:
    for q in got.items(): pickle.dump(q, fh)
    for q, g_ in shared(build, todo, 8, 2): got[key(q)] = g_; pickle.dump((key(q), g_), fh); fh.flush()
got = [(j, got[key(j)]) for j in JOBS if got[key(j)] is not None]
for (i, piece), g_ in got: m = Mesh(g_[0], g_[1], g_[2]); m.job = (i, piece); parts.append(m)
say(len(parts), 'pieces', sum(m.tris for m in parts), 'triangles before')

# ----------------------------------------------- the nucleus, the disc, the skin over all --
def nuc_f(X): q = (X - NUC) / NR; r = np.sqrt((q * q).sum(1)); return ((r - 1) * 2.7 + .22 * N1(X * F(.55)) + .05 * N2(X * F(1.7))).astype(F)
nuc = field_mesh(nuc_f, NUC - NR * 1.15, NUC + NR * 1.15, H); nuc.nrm = grad(nuc_f, nuc.pos, H); nuc.pos -= nuc.nrm * np.clip(nuc_f(nuc.pos), -H, H)[:, None]
def disc_f(X):
    e = .03; x0 = disc_x(X[:, 1], X[:, 2]); sy = (disc_x(X[:, 1] + e, X[:, 2]) - x0) / e; sz = (disc_x(X[:, 1], X[:, 2] + e) - x0) / e; w = .062 - np.abs(X[:, 0] - x0) / np.sqrt(1 + sy * sy + sz * sz)
    top = floor(X[:, 0], X[:, 1]) + .10 + .16 * N1(X * F(1.3)); return -smin(smin(w, top - X[:, 2], .02), skin(X[:, 0], X[:, 1]) - .1 - X[:, 2], .02)
dis = None if ARM else pieces(field_mesh(disc_f, [DISC - 9, -13, .5], [DISC + 9, 5, 10], .055 if not QUICK else .09), 200)
if dis: dis.nrm = grad(disc_f, dis.pos, .03)
# the skin round the window throws its shade in, and its torn lip lies on its edge
def sheet(nu=420):
    a = np.linspace(0, 2 * np.pi, nu, endpoint=False); rs = np.linspace(0, 1, 14); V = []
    for q in rs:
        k = 1 + .07 * np.sin(a * 5 + 1.3) + .05 * np.sin(a * 11 + .4) + .025 * np.sin(a * 23 + 2.) + q * .55; x = WIN[0] + WIN[2] * k * np.cos(a); y = WIN[1] + WIN[3] * k * np.sin(a) + WIN[4] * (x - WIN[0]); V.append(np.stack([x, y, skin(x, y)], 1))
    i = np.arange(nu); j = (i + 1) % nu; I = np.concatenate([np.concatenate([np.stack([k * nu + i, k * nu + j, (k + 1) * nu + i], 1), np.stack([k * nu + j, (k + 1) * nu + j, (k + 1) * nu + i], 1)]) for k in range(len(rs) - 1)]); return Mesh(np.concatenate(V), I)
roof = sheet()
def lip(nu=560):
    """The skin's edge where it tore: as thick as the skin with what clings to it (.25 um), standing up and curled back unevenly, its foot under the skin round the window."""
    a = np.linspace(0, 2 * np.pi, nu, endpoint=False); c = np.stack([np.cos(a), np.sin(a), 0 * a], 1); up = np.clip(1 + .75 * N1((c * 5.1).astype(F)) + .55 * N2((c * 14.).astype(F)), .25, 2.3); back = np.clip(1 + .9 * N3((c * 7.3).astype(F)) + .5 * N1((c * 21.).astype(F)), .3, 2.6)
    k = 1 + .07 * np.sin(a * 5 + 1.3) + .05 * np.sin(a * 11 + .4) + .025 * np.sin(a * 23 + 2.); ex, ey = WIN[2] * k * np.cos(a), WIN[3] * k * np.sin(a); tx, ty = np.roll(ex, -1) - np.roll(ex, 1), np.roll(ey, -1) - np.roll(ey, 1); l = np.hypot(tx, ty); nx, ny = ty / l, -tx / l
    prof = np.array([(1.9, -.40, 0), (1.35, -.02, 0), (.95, .12, .15), (.55, .24, .55), (.25, .34, .95), (.02, .36, 1.), (-.10, .27, .9), (-.10, .15, .6), (.02, .04, .3), (.10, -.12, 0), (.16, -.45, 0), (.30, -.95, 0)]); V = []
    for o, z, w in prof:
        d = o * (.6 + .4 * back) - .30 * w * (back - 1); x, y = WIN[0] + ex + nx * d, WIN[1] + ey + ny * d; y = y + WIN[4] * (x - WIN[0]); V.append(np.stack([x, y, skin(x, y) + z * (up if z > 0 else 1)], 1))
    i = np.arange(nu); j = (i + 1) % nu; I = np.concatenate([np.concatenate([np.stack([k * nu + i, k * nu + j, (k + 1) * nu + i], 1), np.stack([k * nu + j, (k + 1) * nu + j, (k + 1) * nu + i], 1)]) for k in range(len(prof) - 1)]); V = np.concatenate(V).astype(F)
    t = np.cross(V[I[:, 1]] - V[I[:, 0]], V[I[:, 2]] - V[I[:, 0]]); N = np.zeros_like(V); [np.add.at(N, I[:, k], t) for k in range(3)]; N = norm(N)
    if N[2 * nu:4 * nu, 2].mean() < 0: N = -N; I = I[:, ::-1]
    return Mesh(V, I, N)
lp = lip()

# -------------------------------------------------------------- the tubules --
# at every Z line one of the skin's own tubes runs in and round the rods: laid over what the break has left, down between two rods where it ends
scene = Scene(parts + [nuc]); TUB = []
def height(x, y): o = np.stack([x, y, np.full_like(x, 12.)], 1).astype(F); d = scene.e.run(o, np.broadcast_to(np.array([0, 0, -1], F), o.shape).copy(), query='DISTANCE'); return np.where(d > 1e30, -9, 12 - d)
for zl in (ZL if not ARM else np.sort(np.concatenate([ZL - .5 * SAR + .80, ZL - .5 * SAR - .80]))):     # (in the heart at the Z line, in the arm twice a sarcomere, where the bands meet)
    ys = np.arange(-9.6, 9.6, .09) + yc(zl); xs = zl + register(np.full_like(ys, zl), ys, np.full_like(ys, 6.)) + .05 * np.sin(ys * 3 + zl); inside = (tear(xs, ys) < -.05)
    if inside.sum() < 20: continue
    h = height(xs, ys); inside &= (h < level(xs, ys) + .45) & (in_trench(xs, ys) | (N2(np.stack([xs / 5., ys / 2.6, 0 * xs], 1).astype(F)) > .16)); inside &= ~((np.abs(xs - MLINE) < .62 * SAR) & (np.abs(ys - FALL[1]) < 1.05))     # (here and there over the rods, and all of them where the fall ends)
    if inside.sum() < 8: continue
    k = np.ones(9) / 9; h2 = np.maximum(np.convolve(np.pad(h, 4, mode='edge'), k, 'valid'), h - .02); h2 = np.convolve(np.pad(h2, 2, mode='edge'), np.ones(5) / 5, 'valid')
    a = 0
    while a < len(ys):
        n = int(R.uniform(26, 70)); b = min(a + n, len(ys)); q = np.arange(a, b); q = q[inside[q]]
        if len(q) > 6 and (q[-1] - q[0] == len(q) - 1):
            e = np.minimum(q - q[0], q[-1] - q) * .09; dip = .75 * np.exp(-(e / .17) ** 2); C = np.stack([xs[q], ys[q], h2[q] - .045 - dip], 1); C = spline(C[::2] if len(C[::2]) > 4 else C, max(8, len(q))); TUB.append((C, pick(.085, .05) * R.uniform(.75, 1.2)))
        a = b + int(R.uniform(1, 6))
say(len(TUB), 'tubules')
tubm = join([tube(C, r * (1 + .16 * np.sin(np.arange(len(C)) * 1.3 + i)), 9) for i, (C, r) in enumerate(TUB)])

# --------------------------------------------------------------- thinner, then lit --
def phase(p): return (p[:, 0] - ZPH - register(p[:, 0], p[:, 1], p[:, 2])) / SAR + 32.
out = []
for m in parts:
    i, (a, b, o) = m.job; away = 1 + 1.3 * np.clip((np.hypot(*(m.pos.mean(0) - np.asarray(FALL))[:2]) - 5) / 8, 0, 1); q = thin(m, (TOL if KIND[i] == 0 else .8 * TOL) * away)     # (far from where one goes on, nothing is ever looked at close by)
    y, z = at(i, q.pos[:, 0]); ang = np.arctan2(q.pos[:, 1] - y, q.pos[:, 2] - z) * RAD[i]; end = (np.abs(q.nrm[:, 0]) > .50) if KIND[i] == 0 else (o is not None) & (q.nrm[:, 2] > .55) & (q.pos[:, 2] > (o or 0) - .025)
    lie = (np.abs(q.pos[:, 2] - face(i, q.pos[:, 0], q.pos[:, 1])) < .020) & (q.nrm[:, 2] > .55) & (i != own) if KIND[i] == 0 else 0. * y     # (the knife's face along a rod)
    q.set(kind=np.stack([np.full(len(q.pos), KIND[i] * 1.), end * 255., np.full(len(q.pos), CH[i] * 255), 255. * (np.abs(q.pos[:, 0] - MLINE) < .5 * SAR - .04) * (q.nrm[:, 2] > .2) if i == own else 128. * lie], 1), uv=np.stack([phase(q.pos) / 64 if KIND[i] == 0 else (q.pos[:, 0] + 64) / 128, np.clip(ang / 8 + .5, 0, 1)], 1)); out.append(q)
def more(m, kind, tol, chance=0): q = thin(m, tol); q.set(kind=np.stack([np.full(len(q.pos), kind), np.zeros(len(q.pos)), np.full(len(q.pos), chance), np.zeros(len(q.pos))], 1), uv=np.stack([(q.pos[:, 0] + 64) / 128, np.clip((q.pos[:, 1] + 32) / 64, 0, 1)], 1)); out.append(q)
more(nuc, 2., .03)
if dis: more(dis, 3., .02)
more(tubm, 4., .006); more(lp, 5., .012)
for q in out:      # (every face looks the way its field says)
    t = np.cross(q.pos[q.idx[:, 1]] - q.pos[q.idx[:, 0]], q.pos[q.idx[:, 2]] - q.pos[q.idx[:, 0]])
    if ((t * q.nrm[q.idx].mean(1)).sum(1) < 0).mean() > .5: q.idx = q.idx[:, ::-1]
al = join(out); say('thinned', al.tris)
# what no eye above the wall can see goes
sc2 = Scene([al]); ctr = al.pos[al.idx].mean(1); fn = norm(np.cross(al.pos[al.idx[:, 1]] - al.pos[al.idx[:, 0]], al.pos[al.idx[:, 2]] - al.pos[al.idx[:, 0]])); ok = np.zeros(len(ctr), bool)
for k in range(16):     # (a long triangle may show no more than a sliver of itself: so many places of it are asked)
    w = R.dirichlet((.7, .7, .7), len(ctr)).astype(F) if k else np.full((len(ctr), 3), 1 / 3, F); O = (al.pos[al.idx] * w[:, :, None]).sum(1) + fn * .004
    for d in UP: s = (fn @ d > 0) & ~ok; ok[np.where(s)[0][~sc2.hit(O[s], np.broadcast_to(d, (s.sum(), 3)), 60.)]] = True
# (and what a lens near by sees, from wherever one may look: a long sliver of a rod's flank in a cleft was missed by the rays above, and stood open as a black slot)
for up_, ov_, wide in [(u, v, q) for q in (7., 16., 44.) for u in (-34, -12, 10, 32) for v in (-34, -12, 10, 32)]:
    a9, b9 = np.radians(up_), np.radians(ov_); n9 = np.array([np.sin(a9) * np.cos(b9), np.sin(b9), np.cos(a9) * np.cos(b9)]); X9 = norm(np.array([1., 0, 0]) - n9 * n9[0]); Y9 = np.cross(X9, n9); U, V = np.meshgrid(np.linspace(-.6, .6, 760) * wide, np.linspace(-.6, .6, 760) * wide); eye9 = np.asarray(FALL) + n9 * wide * .82; D = norm(np.asarray(FALL) + U[..., None] * Y9 + V[..., None] * X9 - eye9).reshape(-1, 3).astype(F)
    p9 = sc2.e.run(np.broadcast_to(eye9.astype(F), D.shape).copy(), D, output=1)['primID']; h9 = p9 >= 0; p9, D = p9[h9], D[h9]; ok[p9[(fn[p9] * D).sum(1) < 0]] = True
wn = tear(ctr[:, 0], ctr[:, 1]) < .32; out9 = (ctr[:, 2] > skin(ctr[:, 0], ctr[:, 1]) - .12) & (al.at["kind"][al.idx[:, 0], 0] != 5) & (tear(ctr[:, 0], ctr[:, 1]) > -.10); wn &= ~out9; ok &= wn; v = np.zeros(len(al.pos), bool); v[al.idx[ok]] = True; al.idx = al.idx[ok | ((v[al.idx].sum(1) >= 3) & wn)]; al = tidy(al)
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
_, w_ = np.unique(np.round(al.pos * 500).astype(np.int64), axis=0, return_inverse=True); w_ = w_.ravel(); e_ = w_[al.idx]; n_, c_ = connected_components(coo_matrix((np.ones(2 * len(e_)), (np.r_[e_[:, 0], e_[:, 1]], np.r_[e_[:, 1], e_[:, 2]])), shape=(w_.max() + 1,) * 2), directed=False); f_ = c_[e_[:, 0]]; e8 = np.linalg.norm(np.cross(al.pos[al.idx[:, 1]] - al.pos[al.idx[:, 0]], al.pos[al.idx[:, 2]] - al.pos[al.idx[:, 0]]), axis=1) * .5; al.idx = al.idx[(np.bincount(f_, minlength=n_)[f_] >= 24) | (np.bincount(f_, e8, minlength=n_)[f_] > .12)]; al = tidy(al)     # (no loose scraps; but what is seen of a rod down in a cleft stays, however few its triangles)
say('seen', al.tris, len(al.pos))
full = Scene([m for m in parts + [nuc, dis, tubm, roof, lp] if m]); bake(al, full, SOFTBOX, rays=48 if QUICK else 110, reach=1.5, soft=.30, thick=.25, eps=.006)
even(al, 'ao', 1); even(al, 'key', 2)
film(data_file(__file__, NAME), meshes={'cell': al}, arrays={}, meta={'mline': MLINE, 'fall': FALL.tolist(), 'notch': NOTCH, 'win': WIN, 'tris': al.tris})
