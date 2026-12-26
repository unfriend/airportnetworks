"""The clot: a net of fibrin, the red cells it catches, the platelets in it (data/clot.bin; src/notes/clot.md).

  python clot_net.py [--draft]

To scale with itself: a red cell is 7.8 micrometres across (its profile: Evans and Fung 1972) and D = .32 of the set, so a micrometre is .041 and a fibre 40 to 160 nanometres thick
is .0016 to .0066. As an electron micrograph shows it: many fine fibres, a few thick ones, none straight for long. The cells are pushed together first; those in the heart of it are squeezed
to the many-sided form. The fibres run long and gently bowed, slide along whatever cell they meet, fork at shallow angles and end only on another fibre or out of sight; then all is let go
TAUT: fibres that run side by side zip together, they wrap the cells, and a cell is dented where a fibre presses and flat where another cell does.
"""
import os, sys
import numpy as np
from scipy.spatial import cKDTree
from scipy.sparse import coo_matrix, diags
from scipy.sparse.csgraph import dijkstra
import os, sys; sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../tools/forms'))   # (the shared kit: tools/forms/README.md)
from kit import *
from fut import write, KEY
DRAFT = '--draft' in sys.argv; R = rng(7)
D = .32; UM = D / 7.82; RC = D / 2; NC = 50; STEP = .02; NMAIN, NFORK = (150, 330) if DRAFT else (235, 900)

# ------------------------------------------------------------------ the place --
def top(p): return .17 + .08 * np.abs(p[:, 0]) + .30 * smoothstep(.02, -.60, p[:, 2]) + .05 * np.sin(4.1 * p[:, 0] + 2.3 * p[:, 2]) + .035 * np.sin(9.7 * p[:, 0] - 6.1 * p[:, 2] + 1.0)
def far(p): return np.linalg.norm(np.atleast_2d(p) * np.array([1, 1.02, 1.04]), axis=1) / 1.075   # (1: out in the fog, where the set no longer shows it)
def inside(p, k=1.0):
    """The wound's hollow: a bowl under the four molecules, open towards the seat."""
    p = np.atleast_2d(p); return (far(p) < k) & (p[:, 1] < top(p) * k) & (p[:, 2] < .54 * k)

# ------------------------------------------------------------------- the cells --
def outline(n=400):
    x = np.linspace(0, 1, n); h = .5 * np.sqrt(np.maximum(1 - x * x, 0)) * (.81 + 7.83 * x ** 2 - 4.39 * x ** 4) * UM; return np.stack([x * RC, h], 1)
OUT = outline(); _g = np.linspace(0, 1.7 * RC, 160); _z = np.linspace(0, .9 * RC, 90); _G = np.stack(np.meshgrid(_g, _z, indexing='ij'), -1).reshape(-1, 2)
_d, _ = cKDTree(outline(4000)).query(_G); _in = _G[:, 1] < np.interp(_G[:, 0], OUT[:, 0], OUT[:, 1], right=-1); _S = np.where(_in, -_d, _d).reshape(160, 90).astype(F)
def disc(q):
    """The distance to a red cell's surface in its own frame (its axis z)."""
    a = np.hypot(q[:, 0], q[:, 1]) / _g[1]; b = np.abs(q[:, 2]) / _z[1]; o = np.maximum(a - 158.9, 0) * _g[1] + np.maximum(b - 88.9, 0) * _z[1]; a = np.clip(a, 0, 158.9); b = np.clip(b, 0, 88.9); i, j = a.astype(int), b.astype(int); u, v = a - i, b - j
    return (_S[i, j] * (1 - u) * (1 - v) + _S[i + 1, j] * u * (1 - v) + _S[i, j + 1] * (1 - u) * v + _S[i + 1, j + 1] * u * v + o).astype(F)
sph = [(0, 0, 0, .022)] + [(.40 * RC * np.cos(a), .40 * RC * np.sin(a), 0, .034) for a in np.arange(5) * 2 * np.pi / 5] + [(.72 * RC * np.cos(a), .72 * RC * np.sin(a), 0, .046) for a in np.arange(11) * 2 * np.pi / 11]; sph = np.array(sph)
def rot(w):
    a = np.linalg.norm(w); return np.eye(3) if a < 1e-9 else (lambda K: np.eye(3) + np.sin(a) * K + (1 - np.cos(a)) * K @ K)(np.array([[0, -w[2], w[1]], [w[2], 0, -w[0]], [-w[1], w[0], 0]]) / a)
KEEP = np.array([(-.52, -.02, .16), (.44, -.12, .22), (.02, -.42, .38), (.10, .06, -.30), (.62, .06, -.30), (-.80, -.10, -.10)])   # (room for the platelets)
C = []
while len(C) < NC:
    p = R.uniform([-.92, -.92, -.82], [.92, .10, .42])
    if inside(p * 1.12)[0] and (not C or min(np.linalg.norm(p - q) for q in C) > .15): C.append(p)
C = np.array(C); Q = np.array([np.linalg.qr(R.normal(size=(3, 3)))[0] for _ in C]); Q[np.linalg.det(Q) < 0] *= -1
ident = np.repeat(np.arange(NC), len(sph)); 
MANY = np.zeros(NC, bool); MANY[np.argsort(np.linalg.norm((C - [.02, -.40, -.02]) * [.8, 1, .9], axis=1))[:15]] = True; SZ = np.where(MANY, R.uniform(.116, .130, NC), 1.); FLAT = R.uniform(.86, 1.12, (NC, 3))   # (the ones squeezed from all sides, and about how large a ball each would be)
for it in range(500):
    S = (np.einsum('nij,kj->nki', Q, sph[:, :3]) + C[:, None]).reshape(-1, 3); r = np.where(np.repeat(MANY, len(sph)), np.tile(np.r_[.086, np.full(len(sph) - 1, .0)], NC), np.tile(sph[:, 3], NC)); S = np.where(np.repeat(MANY, len(sph))[:, None], np.repeat(C, len(sph), 0), S); pr = cKDTree(S).query_pairs(.215, output_type='ndarray'); pr = pr[ident[pr[:, 0]] != ident[pr[:, 1]]]; v = S[pr[:, 0]] - S[pr[:, 1]]; l = np.linalg.norm(v, axis=1); o = r[pr[:, 0]] + r[pr[:, 1]] - l; k_ = o > 0; pr, v, l, o = pr[k_], v[k_], l[k_], o[k_]
    push = np.zeros_like(S); u = v / np.maximum(l, 1e-6)[:, None] * (.5 * o)[:, None]; np.add.at(push, pr[:, 0], u); np.add.at(push, pr[:, 1], -u)
    dd, jj = cKDTree(KEEP).query(S); q = S - KEEP[jj]; o2 = np.maximum(.040 + r - dd, 0); push += q / np.maximum(dd, 1e-6)[:, None] * o2[:, None]   # (a platelet keeps its place)
    push = push.reshape(NC, -1, 3); arm = S.reshape(NC, -1, 3) - C[:, None]; hit = np.maximum((np.abs(push).sum(2) > 0).sum(1), 1)[:, None]
    C += .8 * push.sum(1) / hit; w = np.cross(arm, push).sum(1) / np.maximum((arm ** 2).sum((1, 2)), 1e-9)[:, None] * 2.2
    for i in range(NC): Q[i] = rot(w[i]) @ Q[i]
    if it < 380: C += (.0010 + .0030 * MANY[:, None]) * (np.array([0, -.40, .02]) - C) * [.5, 1.2, .5]   # (drawn together, as a clot does)
    C[:, 2] = np.minimum(C[:, 2], .40); l = np.linalg.norm(C, axis=1); C *= np.minimum(1, .90 / l)[:, None]; C[:, 1] = np.minimum(C[:, 1], .10)
Q = np.array([np.linalg.qr(q)[0] * np.sign(np.diag(np.linalg.qr(q)[1])) for q in Q]); say(f'{NC} cells, still {o.max() if len(o) else 0:.3f} into each other at the most')
BEND = np.stack([R.normal(size=NC) * .80, R.normal(size=NC) * .55, R.uniform(0, 6.28, NC)], 1)
def ball_(i, X): return ((X - C[i]) @ Q[i] * FLAT[i]).astype(F)
def own(i, X):
    q = (X - C[i]) @ Q[i]; b = BEND[i]; u = q[:, 0] * np.cos(b[2]) + q[:, 1] * np.sin(b[2]); v = q[:, 1] * np.cos(b[2]) - q[:, 0] * np.sin(b[2]); q = q.copy(); q[:, 2] -= b[0] * u * u + b[1] * v * v - .004 * (b[0] + b[1]); return q   # (no cell is quite flat)
def cell(i, X): return (np.linalg.norm(ball_(i, X), axis=1) - SZ[i]).astype(F) if MANY[i] else disc(own(i, X))
def give(i, X):
    if MANY[i]: return np.full(len(X), .017, F)
    q = own(i, X); return np.minimum(.022, .42 * np.interp(np.hypot(q[:, 0], q[:, 1]), OUT[:, 0], OUT[:, 1], right=.0))   # (how far a fibre may press in: less where the cell is thin)

# ------------------------------------------------------------------ the fibres --
def wall(x):
    """How deep each place lies in a cell, beyond what the cell gives, and the way out."""
    f = np.full(len(x), 9., F); n = np.zeros((len(x), 3), F); by = {}
    for a, L in enumerate(cKDTree(C).query_ball_point(x, RC + .02)):
        for c in L: by.setdefault(c, []).append(a)
    for c, L in by.items(): L = np.array(L); q = x[L].astype(F); v = cell(c, q) + give(c, q); h = v < f[L]; n[L[h]] = grad(lambda z: cell(c, z), q[h], .004); f[L[h]] = v[h]
    return f, n
P, W, CH = [], [], []                                                 # the places, how thick (half), the chains of them
def add(p, r): P.append(np.asarray(p, float)); W.append(r); return len(P) - 1
def on_a_cell():
    while True:
        c = int(R.integers(NC)); d = norm(R.normal(size=3) + [0, .35, .8]); p = C[c] + d * .02; 
        for _ in range(8): x = p[None].astype(F); v = float(cell(c, x)[0]); p = p + d * max(.004, -v if v < 0 else 0) if v < .003 else p
        if cell(c, p[None].astype(F))[0] > 0 and inside(p, .95)[0]: return p, norm(np.cross(d, R.normal(size=3)))
def loose():
    while True:
        p = R.uniform([-1., -.95, -.95], [1., .5, .54])
        if inside(p, .95)[0] and wall(p[None])[0][0] > .01: return p, norm(R.normal(size=3) * [1.2, .75, .9])
# many run at once: heads with a place, a way, a slow bow of their own
def run(p, d, r, steps, seekers=None, home=None):
    """All the heads forward together; a chain of places each. seekers: a tree of what they may end on, once they have gone a little way."""
    n = len(p); alive = np.ones(n, bool); path = [[] for _ in range(n)]; end = np.full(n, -1); bend = R.normal(size=(n, 3)) * 1.1
    for k in range(steps):
        a = np.where(alive)[0]
        if not len(a): break
        bend[a] = .93 * bend[a] + .37 * R.normal(size=(len(a), 3)) * 1.1; q, w = p[a], d[a]; w = norm(w + bend[a] * STEP + R.normal(size=(len(a), 3)) * .022)
        up_ = top(q) - q[:, 1]; w[:, 1] -= .30 * smoothstep(.07, -.01, up_) * (1 + np.maximum(w[:, 1], 0)); w[:, 2] -= .30 * smoothstep(.45, .54, q[:, 2]) * (1 + np.maximum(w[:, 2], 0)); w = norm(w)
        if seekers is not None and k > 5:
            tr, pts, own_ = seekers; dd, jj = tr.query(q + w * .03, k=6); ok = own_[jj] != home[a][:, None]; dd = np.where(ok, dd, 9); b = dd.argmin(1); m = dd[np.arange(len(a)), b]; j = jj[np.arange(len(a)), b]; near = m < .085; v = pts[j] - q; w = np.where(near[:, None], norm(w + .34 * norm(v)), w); hit = near & (np.linalg.norm(v, axis=1) < .024) & (k > 7); end[a[hit]] = j[hit]; alive[a[hit]] = False
        x = q + w * STEP; f, nn = wall(x); h = f < .001; x = np.where(h[:, None], x + nn * (.0015 - f)[:, None], x); d[a] = norm(np.where(h[:, None], w - nn * np.minimum((w * nn).sum(1), 0)[:, None], w)); go = alive[a]; p[a] = np.where(go[:, None], x, q)
        for i, y, g in zip(a, x, go):
            if g: path[i].append(y)
        alive[a] &= far(x) < 1.02
    return path, end, alive
s0 = [on_a_cell() if i < NMAIN * .75 else loose() for i in range(NMAIN)]; p0 = np.array([a for a, _ in s0]); d0 = np.array([b for _, b in s0]); r0 = R.choice([.0009, .0012, .0017, .0026], NMAIN, p=[.36, .34, .20, .10])
a, _, la = run(p0.copy(), d0.copy(), r0, 190); b, _, lb = run(p0.copy(), -d0, r0, 190); OWN = []
for i in range(NMAIN):
    if la[i] or lb[i]: continue                                          # (one that never got out of sight: left out)
    L = [add(q, r0[i]) for q in a[i][::-1]] + [add(p0[i], r0[i])] + [add(q, r0[i]) for q in b[i]]; OWN += [len(CH)] * len(L); CH.append(L)
say(len(CH), 'long fibres,', len(P), 'places')
for turn in range(3):   # forks, from what is there onto what is there
    n = NFORK // 3; pts = np.array(P); own_ = np.array(OWN); w = np.exp(1.1 * pts[:, 2]) * (far(pts) < .9); st_ = R.choice(len(pts), n, p=w / w.sum()); tan = np.zeros((n, 3)); pos_ = {v: (c, k) for c, L in enumerate(CH) for k, v in enumerate(L)}
    for i, v in enumerate(st_): c, k = pos_[v]; L = CH[c]; tan[i] = norm(pts[L[min(k + 2, len(L) - 1)]] - pts[L[max(k - 2, 0)]]) * R.choice([-1, 1])
    an = R.uniform(.30, .85, n)[:, None]; side = norm(np.cross(tan, R.normal(size=(n, 3)))); d1 = norm(tan * np.cos(an) + side * np.sin(an)); pa, en, al = run(pts[st_].copy(), d1, None, 75, (cKDTree(pts), pts, own_), own_[st_])
    for i in range(n):
        if en[i] < 0 and al[i] or len(pa[i]) < 5: continue                 # (one that met nothing was never there)
        r = max(.0008, W[st_[i]] * R.uniform(.55, .85)); L = [int(st_[i])] + [add(q, r) for q in pa[i]]; OWN += [len(CH)] * (len(L) - 1); L += [int(en[i])] if en[i] >= 0 else []; CH.append(L)
P = np.array(P); W = np.array(W); N = len(P); E = np.array([e for L in CH for e in zip(L[:-1], L[1:])]); say(len(CH), 'with their forks,', N, 'places', round(len(E) * STEP / UM / 1000, 1), 'mm')

# --------------------------------------------------------------------- taut --
i, j = E.T; t = np.minimum(W[i], W[j]) ** 1.2; A = coo_matrix((np.r_[t, t], (np.r_[i, j], np.r_[j, i])), (N, N)).tocsr(); M = diags(1 / np.maximum(np.asarray(A.sum(1)).ravel(), 1e-12)) @ A; fix = far(P) > .99; X = P.copy(); X0 = P.copy(); OW = np.array(OWN); IX = np.arange(N)
for it in range(150):
    X = np.where(fix[:, None], X, X + .55 * (M @ X - X) + .012 * (X0 - X))
    if it % 4 == 0 and it > 10:   # (side by side, they zip together)
        pr = cKDTree(X).query_pairs(.027 if it < 90 else .020, output_type='ndarray'); pr = pr[(OW[pr[:, 0]] != OW[pr[:, 1]]) & ~fix[pr[:, 0]] & ~fix[pr[:, 1]]]; v = X[pr[:, 1]] - X[pr[:, 0]]; l = np.linalg.norm(v, axis=1); g = np.clip(l - 1.3 * (W[pr[:, 0]] + W[pr[:, 1]]), 0, None) / np.maximum(l, 1e-6); mv = np.zeros_like(X); ct_ = np.maximum(np.bincount(pr.ravel(), minlength=N), 1); wa = W[pr[:, 1]] / (W[pr[:, 0]] + W[pr[:, 1]]); np.add.at(mv, pr[:, 0], v * (g * wa)[:, None]); np.add.at(mv, pr[:, 1], -v * (g * (1 - wa))[:, None]); X += .55 * mv / ct_[:, None]
    if it % 2 == 0 or it > 135: f, nn = wall(X); h = (f < W) & ~fix; X[h] += nn[h] * (W - f)[h][:, None]
say('let go: moved', round(float(np.linalg.norm(X - X0, axis=1).mean()), 3), 'on average; deepest in a cell', round(float(wall(X)[0][~fix].min()), 4))

# (a fibre that still cannot get round a cell was never there, nor what forks from it or ends on it)
f = wall(X)[0]; bad = np.array([far(X[L]).max() < 9 and f[L].min() < -.0022 for L in CH]); home = np.where(OW >= 0, OW, 0)
while True:
    more = np.array([b or bad[OW[L[0]]] or bad[OW[L[-1]]] for b, L in zip(bad, CH)])
    if (more == bad).all(): break
    bad = more
say(bad.sum(), 'of', len(CH), 'fibres left out'); CH = [L if not b else [] for b, L in zip(bad, CH)]; E = np.array([e for L in CH for e in zip(L[:-1], L[1:])]); used = np.zeros(N, bool); used[E.ravel()] = True

# ---------------------------------------------------------------- the platelets --
deg = np.bincount(E.ravel(), minlength=N); PL = []
for k in KEEP:
    m = np.where((deg > 2) & (far(X) < .92))[0]; m = m[np.argsort(np.linalg.norm(X[m] - k, axis=1))[:40]]; f = wall(X[m])[0]; m = m[f > min(.024, np.quantile(f, .8))]; PL.append(X[m[0]].copy() if len(m) else k)
PL = [np.asarray(p, float) for p in PL]; PR = [R.uniform(.022, .030) for _ in PL]; SQ = [R.uniform(.8, 1.35, 3).astype(F) for _ in PL]; near = cKDTree(np.where(used[:, None], X, 50.))
ARMS = []; ARML = []
for i, c in enumerate(PL):   # (its feelers go out along the fibres that hold it)
    q = near.query_ball_point(c, PR[i] * 2.3); v = X[q] - c; l = np.linalg.norm(v, axis=1); q = np.where(l > PR[i] * 1.5)[0]; a = []
    for z in q[np.argsort(-l[q])]:
        d = v[z] / l[z]
        if len(a) < 7 and all(d @ e < .80 for e in a): a.append(d)
    ARMS.append(np.array(a or [[0, 1, 0]])); ARML.append(R.uniform(.7, 1.25, len(ARMS[-1])))

# ------------------------------------------------------------ in pieces, each a bow --
# when each place is grown: how far it lies along the fibres from the nearest of the places where it all begins: the platelets, and four score places between them (from the platelets alone it looked like nerve cells)
def far_seeds(n):   # (spread out: each the farthest from those before it)
    c = np.where(used)[0]; c = c[np.linalg.norm(X[c], axis=1) < 1.0]; d = np.full(len(c), 9.); o = []
    for _ in range(n): k = int(d.argmax()) if o else 0; o.append(c[k]); d = np.minimum(d, np.linalg.norm(X[c] - X[c[k]], axis=1))
    return np.array(o)
src = np.unique(np.r_[near.query(np.array(PL), k=3)[1].ravel(), far_seeds(80)]); g_ = coo_matrix((np.linalg.norm(X[E[:, 0]] - X[E[:, 1]], axis=1) + 1e-4, (E[:, 0], E[:, 1])), (N, N)).tocsr(); B = dijkstra(g_, directed=False, indices=src, min_only=True); B[~np.isfinite(B)] = np.quantile(B[np.isfinite(B)], .9); B = B + .10 * Noise(9).fbm(X.astype(F), 2.2, 2); B = np.clip((B - B.min()) / (np.quantile(B[used], .95) - B.min()), 0, 1) ** .8
def soft(c):
    x = X[CH[c]].copy()
    for _ in range(2): y = x.copy(); y[1:-1] = .25 * x[:-2] + .5 * x[1:-1] + .25 * x[2:]; x = y
    return x
for c, L in enumerate(CH):   # (smoothed, out of the cells again, and what forks from a fibre or ends on it exactly on its line)
    if L: x = soft(c); own_ = OW[L] == c; X[np.array(L)[own_]] = x[own_]
for _ in range(6): f, nn = wall(X); h = (f < W + .0004) & ~fix & used; X[h] += nn[h] * (W + .0004 - f)[h][:, None]
BZ, wd, tm, jn = [], [], [], []
for c, L in enumerate(CH):
    if not L: continue
    x = X[L].copy()
    T = np.gradient(x, axis=0); n = max(1, round((len(L) - 1) / 7)); cut = np.unique(np.linspace(0, len(L) - 1, n + 1).round().astype(int)); forked = c >= 0 and L[0] != L[-1]
    for u, v in zip(cut[:-1], cut[1:]):
        k = v - u; b = np.stack([x[u], x[u] + T[u] * k / 3, x[v] - T[v] * k / 3, x[v]]); w = W[L[max(u, 1)]], W[L[min(v, len(L) - 2)]]; e = (2 if u == 0 and OW[L[0]] != c else 1, 2 if v == len(L) - 1 and OW[L[-1]] != c else 1); q = (B[L[u]], B[L[v]])
        if min(far(b)) > 1.01: continue
        if q[0] > q[1]: b, w, e, q = b[::-1], w[::-1], e[::-1], q[::-1]
        BZ.append(b); wd.append(w); jn.append(e); tm.append(q)
BZ, wd, tm, jn = (np.array(v) for v in (BZ, wd, tm, jn)); say(len(BZ), 'pieces')
def dense_(b, n=15): u = np.linspace(0, 1, n)[None, :, None]; b = b[:, None]; return (1 - u) ** 3 * b[:, :, 0] + 3 * u * (1 - u) ** 2 * b[:, :, 1] + 3 * u * u * (1 - u) * b[:, :, 2] + u ** 3 * b[:, :, 3]
dense = dense_(BZ, 21); dr = np.repeat(wd.mean(1), 21); FT = cKDTree(dense.reshape(-1, 3))

# ----------------------------------------------------------------- the meshes --
def field(i):
    near = [j for j in range(NC) if j != i and np.linalg.norm(C[j] - C[i]) < 2.1 * RC]; fp = np.unique(np.concatenate([[0], *FT.query_ball_point(C[i][None], 1.25 * RC)])).astype(int); tub = Tubes(dense.reshape(-1, 3)[fp], dr[fp])
    def f(X):
        X = np.asarray(X, F); d = cell(i, X)
        for j in near: d = smax(d, .5 * (d - cell(j, X)) + (.0030 if MANY[i] or MANY[j] else .0022), .014 if MANY[i] else .012)
        return smax(d, -(tub(X) - .0008), .030)
    return f
red = lin('#a02a22'); old = lin('#561418'); parts = []; cen = []; h = .012 if DRAFT else .0066; NT = 420 if DRAFT else 780
def one(i):
    f = field(i); m = solid(f, C[i] - 1.25 * RC, C[i] + 1.25 * RC, h, NT, least=200); p = m.pos.copy()
    if MANY[i]: q = norm((m.pos - C[i]) @ Q[i]); z = q[:, 2]; rh = np.hypot(q[:, 0], q[:, 1]); p = C[i] + np.c_[q[:, :2] * RC * .985, np.sign(z) * np.interp(rh * RC * .985, OUT[:, 0], OUT[:, 1])] @ Q[i].T   # (as it was: a flat, dimpled disc)
    for _ in range(0 if MANY[i] else 4): p = p - grad(lambda q: cell(i, q), p, .003) * cell(i, p)[:, None]
    q = own(i, m.pos.astype(F)); rho = np.ones(len(q)) if MANY[i] else np.hypot(q[:, 0], q[:, 1]) / RC; g = rng(100 + i); tint = np.exp(.22 * g.normal()); m.set(col=(red + (old - red) * g.choice([0, .2, .4, .6, .9], p=[.25, .25, .2, .15, .15])) * tint * (1 + (.10 * np.exp(-(rho / .45) ** 2))[:, None] * [1, .9, .8]), rough=np.clip(.68 + .05 * g.normal(), .6, .8)); m.set(kind=np.c_[np.clip((p - m.pos) / .11 * 127 + 128, 0, 255), np.full(len(p), i)]); return m
for i, m in sorted(shared(one, range(NC), 2, 1), key=lambda a: a[0]): parts.append(m)
NB_ = 0; plates = []
def arms(i):
    c, a = PL[i], ARMS[i]; pts, rr = [c + np.zeros((1, 3))], [np.array([.004])]
    for d, l in zip(a, ARML[i]): s = np.linspace(.2, 1, 16)[:, None]; pts.append(c + d * PR[i] * (1 + .9 * l) * s); rr.append(.010 * (1 - s[:, 0]) ** 1.5 + .0022)
    tb = Tubes(np.concatenate(pts), np.concatenate(rr)); nz = Noise(60 + i)
    def f(X):
        X = np.asarray(X, F); q = X - c; w = nz.fbm(q, 24, 2).astype(F); d = np.linalg.norm(q * SQ[i], axis=1) - PR[i] * .86 + .012 * w + .0030 * np.abs(nz.fbm(q + 3, 95, 2)).astype(F); return smin(d, tb(X), .009)
    m = solid(f, c - .10, c + .10, .008 if DRAFT else .0046, 500 if DRAFT else 900, least=60); n = nz.fbm(m.pos - c, 70, 2); m.set(col=lin('#c9b39c') * (1 + .30 * n)[:, None], rough=.60); m.set(kind=np.c_[np.full((len(m.pos), 3), 128), np.full(len(m.pos), NC + i)]); return m
for i, m in sorted(shared(arms, range(len(PL)), 2, 1), key=lambda a: a[0]): plates.append(m)
sc = Scene(parts + plates); allm = join(parts); plm = join(plates); inn = 0; q = dense_(BZ, 25).reshape(-1, 3)
for i in range(NC):
    k_ = np.where(np.linalg.norm(q - C[i], axis=1) < 1.2 * RC)[0]
    if len(k_): inn = max(inn, float(-field(i)(q[k_].astype(F)).min()))
say(f'deepest any fibre lies in a cell as drawn: {inn:.4f} (a fibre is .0012 to .0046 thick, half)'); [(bake(m, sc, KEY, rays=48 if DRAFT else 128, reach=.34, soft=.20, thick=.055), even(m, 'ao', 2), even(m, 'key', 2), even(m, 'thin', 2), m.at.__setitem__('ao', np.clip(m.at['ao'], 0, 1) ** 1.35)) for m in (allm, plm)]; print('thin', np.quantile(allm.at['thin'], [.05, .5, .95]), 'ao', np.quantile(allm.at['ao'], [.05, .5, .95]))
# the light that gets to a fibre: at its two ends, all round
def light(p):
    o = np.zeros(len(p)); H = sphere_points(40); far_ = .34
    for d in H: h_ = sc.e.run((p + d * .009).astype(F), np.broadcast_to(d, p.shape).astype(F).copy(), query='DISTANCE'); o += np.clip(np.where(h_ > 1e30, 1, h_ / far_), 0, 1) ** .6
    k_ = np.zeros(len(p)); g = rng(3)
    for _ in range(12): d = norm(KEY + g.normal(size=3) * .10); k_ += sc.e.run((p + d * .010).astype(F), np.broadcast_to(d, p.shape).astype(F).copy(), query='DISTANCE') > 1e30
    return o / 40, k_ / 12
ao, ky = zip(light(BZ[:, 0]), light(BZ[:, 3])); cen = [np.r_[c, 0] for c in C] + [np.r_[c, 1] for c in PL]
# when each cell comes: the lower and the deeper first
o = np.argsort(np.argsort(C[:, 1] - .45 * C[:, 2] + .30 * R.random(NC))) / NC
net = np.round(np.clip(BZ.reshape(-1, 12), -1.35, 1.35) * 24000).astype(np.int16); nb8 = lambda v: np.clip(np.round(np.asarray(v) * 255), 0, 255).astype(np.uint8)
net2 = np.stack([nb8(wd[:, 0] / .012), nb8(wd[:, 1] / .012), nb8(tm[:, 0]) // 4 * 4 + jn[:, 0], nb8(tm[:, 1]) // 4 * 4 + jn[:, 1], nb8(ao[0]), nb8(ao[1]), nb8(ky[0]), nb8(ky[1])], 1).astype(np.uint8)
# what the drop at the end holds, upside down: a picture of this very net (BEHIND: a square one of the view 'mesh', taken with tools/engine/shot.mjs)
BH = os.environ.get('BEHIND') or os.path.join(os.path.dirname(os.path.abspath(__file__)), 'clot_behind.webp')
write('clot', meshes=dict(cells=allm, plates=plm), images=({'behind': BH} if os.path.exists(BH) else {}), arrays=dict(net=net, net2=net2), meta=dict(D=D, um=UM, cells=[[*np.round(c, 4).tolist(), *np.round(q[:, 2], 3).tolist(), round(float(a), 3)] for c, q, a in zip(C, Q, o)], platelets=[np.round(c, 4).tolist() for c in PL]))
