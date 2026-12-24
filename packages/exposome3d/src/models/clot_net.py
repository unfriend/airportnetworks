"""The clot: a net of fibrin, the red cells it catches, the platelets it hangs from (data/clot.bin; src/notes/clot.md).

  python clot_net.py [--draft]

To scale with itself: a red cell is 7.8 micrometres across (its profile: Evans and Fung 1972) and D = .32 of the set, so a micrometre is .041 and a fibre 80 to 300 nanometres thick
is .0033 to .012. Nothing here is a random curve. The fibres GROW: from the platelets and from loose seeds, tips run almost straight, split at shallow Ys (the two halves share the
parent's cross-section) and end where they meet another fibre. Then the net is let go TAUT (each fibre pulls as its thickness), with the cells in it as they were pushed together:
the fibres bow round the cells, the cells are dented where a fibre presses and flat where another cell does.
"""
import sys
import numpy as np
from scipy.spatial import cKDTree
from scipy.sparse import coo_matrix, diags
from kit import *
from fut import write, KEY
DRAFT = '--draft' in sys.argv; R = rng(7)
D = .32; UM = D / 7.82; RC = D / 2; NC = 30 if DRAFT else 48; LONG = 60 if DRAFT else 330; STEP = .02

# ------------------------------------------------------------------ the place --
def inside(p, k=1.0):
    """The wound's hollow: a bowl under the four molecules, open towards the seat."""
    p = np.atleast_2d(p); top = .20 + .10 * np.abs(p[:, 0]) + .75 * smoothstep(.02, -.50, p[:, 2]) + .06 * np.sin(4.1 * p[:, 0] + 2.3 * p[:, 2]) + .05 * np.sin(9.7 * p[:, 0] - 6.1 * p[:, 2] + 1.0)
    return (far(p) < k) & (p[:, 1] < top * k) & (p[:, 2] < .54 * k)
def far(p): return np.linalg.norm(np.atleast_2d(p) * np.array([1, 1.02, 1.04]), axis=1) / 1.075   # (1: out in the fog, where the set no longer shows it)
def somewhere(k=.9):
    while True:
        p = R.uniform([-1.05, -1.0, -1.0], [1.05, .95, .55])
        if inside(p, k)[0]: return p

# ---------------------------------------------------------------- the platelets --
PL = [np.array(p, float) for p in ([-.52, -.02, .16], [.44, -.12, .22], [.02, -.42, .38], [-.82, -.36, -.12], [.84, -.30, -.10], [.10, .06, -.30], [-.30, -.66, .10], [.50, -.64, .12], [-.10, -.30, -.62], [.60, .10, -.46], [-.56, .10, -.52])]
def fan(n, seed): return sphere_points(n, seed, .5) @ np.linalg.qr(rng(seed).normal(size=(3, 3)))[0].T
PR = [R.uniform(.030, .042) for _ in PL]; SQ = [R.uniform(.85, 1.45, 3).astype(F) for _ in PL]; ARMS = [fan(int(R.integers(12, 18)), 40 + i) for i in range(len(PL))]; ARML = [R.choice([.35, .7, 1.1, 1.7], len(a), p=[.25, .3, .3, .15]) * R.uniform(.8, 1.2, len(a)) for a in ARMS]

# ------------------------------------------------------------------- growing --
P, W, B, BR = [], [], [], []; E = []; pin = set(); tips = []; kin = {}
def node(p, r, t, b): P.append(np.asarray(p, float)); W.append(r); B.append(t); BR.append(b); return len(P) - 1
nb = 0
for i, (c, a, l) in enumerate(zip(PL, ARMS, ARML)):
    for d, q in zip(a, l): n = node(c + d * PR[i] * (.75 + .8 * q), R.uniform(.0024, .0044), 0, nb); pin.add(n); tips.append(dict(n=n, d=d.astype(float), r=W[n], b=nb, age=0)); kin[nb] = {nb}; nb += 1
for _ in range(26 if DRAFT else 150):
    c = somewhere(); d = norm(R.normal(size=3) * [1.25, .8, 1]); r = R.choice([.0016, .0021, .0028, .0042], p=[.32, .32, .24, .12]); t = int(R.integers(0, 16)); n = node(c, r, t, nb); kin[nb] = {nb}
    for s in (1, -1): tips.append(dict(n=n, d=s * d, r=r, b=nb, age=0, wait=t))
    nb += 1
total = 0; k = 0
while tips and k < 400:
    k += 1; tree = cKDTree(np.array(P)); live = []
    for T in tips:
        if T.get('wait', 0) > k: live.append(T); continue
        p, d = P[T['n']], T['d']; near = [j for j in tree.query_ball_point(p + d * .05, .075) if BR[j] not in kin[T['b']] or (BR[j] != T['b'] and T['age'] > 9)]
        if near and T['age'] > 3:
            v = np.array([P[j] for j in near]) - p; l = np.linalg.norm(v, axis=1); ok = (v @ d) > .35 * l
            if ok.any():
                j = near[int(np.where(ok, l, 9).argmin())]; q = P[j] - p; l = np.linalg.norm(q)
                if l < .034:
                    if l < 1e-6: continue
                    E.append((T['n'], j)); total += l; continue
                d = norm(d + .16 * q / l)
        d = norm(d + R.normal(size=3) * .030); q = p + d * STEP; n = node(q, T['r'], max(k, T.get('wait', 0)), T['b']); E.append((T['n'], n)); total += STEP
        if not inside(q)[0]:
            if far(q)[0] > .97: pin.add(n)
            continue
        if T['age'] > 130: continue
        if total < LONG and T['age'] > 3 and R.random() < STEP / .17 and T['r'] > .0014:
            s = R.uniform(.35, .65); a = norm(np.cross(d, R.normal(size=3))); w = R.uniform(.42, .75); r0 = T['r']; kin[nb] = {nb, T['b']}; kin[T['b']].add(nb)
            live.append(dict(n=n, d=norm(d * np.cos(w * (1 - s)) - a * np.sin(w * (1 - s))), r=max(.0012, r0 * s ** .5 * 1.06), b=nb, age=0)); nb += 1; d = norm(d * np.cos(w * s) + a * np.sin(w * s)); T['r'] = max(.0012, r0 * (1 - s) ** .5 * 1.06)
        T.update(n=n, d=d, age=T['age'] + 1); live.append(T)
    tips = live
P = np.array(P); W = np.array(W); B = np.array(B, float); E = np.array(E); N = len(P)
# (a fibre that met nothing is let go: every end that is left runs on out of sight, or sits on a platelet)
hold_ = np.zeros(N, bool); hold_[list(pin)] = True; n0 = len(E)
while True:
    deg = np.bincount(E.ravel(), minlength=N); loose = (deg[E] == 1) & ~hold_[E]; k_ = loose.any(1)
    if not k_.any(): break
    E = E[~k_]
say(f'{n0 - len(E)} of {n0} steps hung loose'); X0 = P.copy(); deg = np.bincount(E.ravel(), minlength=N)
say(f'{N} points, {total:.0f} long ({total / UM / 1000:.1f} mm), {(deg == 3).sum()} forks, {(deg == 1).sum()} ends, {(deg > 3).sum()} more')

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
C = []
while len(C) < NC:
    p = R.uniform([-.92, -.92, -.82], [.92, .10, .42])
    if inside(p * 1.12)[0] and (not C or min(np.linalg.norm(p - q) for q in C) > .15): C.append(p)
C = np.array(C); Q = np.array([np.linalg.qr(R.normal(size=(3, 3)))[0] for _ in C]); Q[np.linalg.det(Q) < 0] *= -1
ident = np.repeat(np.arange(NC), len(sph)); far = np.array(PL)
for it in range(500):
    S = (np.einsum('nij,kj->nki', Q, sph[:, :3]) + C[:, None]).reshape(-1, 3); r = np.tile(sph[:, 3], NC); pr = cKDTree(S).query_pairs(.092, output_type='ndarray'); pr = pr[ident[pr[:, 0]] != ident[pr[:, 1]]]; v = S[pr[:, 0]] - S[pr[:, 1]]; l = np.linalg.norm(v, axis=1); o = r[pr[:, 0]] + r[pr[:, 1]] - l; k_ = o > 0; pr, v, l, o = pr[k_], v[k_], l[k_], o[k_]
    push = np.zeros_like(S); u = v / np.maximum(l, 1e-6)[:, None] * (.5 * o)[:, None]; np.add.at(push, pr[:, 0], u); np.add.at(push, pr[:, 1], -u)
    dd, jj = cKDTree(far).query(S); q = S - far[jj]; o2 = np.maximum(.062 + r - dd, 0); push += q / np.maximum(dd, 1e-6)[:, None] * o2[:, None]   # (a platelet keeps its place)
    push = push.reshape(NC, -1, 3); arm = S.reshape(NC, -1, 3) - C[:, None]; hit = np.maximum((np.abs(push).sum(2) > 0).sum(1), 1)[:, None]
    C += .8 * push.sum(1) / hit; w = np.cross(arm, push).sum(1) / (arm ** 2).sum((1, 2))[:, None] * 2.2
    for i in range(NC): Q[i] = rot(w[i]) @ Q[i]
    if it < 380: C += .0010 * (np.array([0, -.42, -.02]) - C) * [.5, 1.2, .5]   # (drawn together, as a clot does)
    C[:, 2] = np.minimum(C[:, 2], .40); l = np.linalg.norm(C, axis=1); C *= np.minimum(1, .90 / l)[:, None]; C[:, 1] = np.minimum(C[:, 1], .10)
Q = np.array([np.linalg.qr(q)[0] * np.sign(np.diag(np.linalg.qr(q)[1])) for q in Q]); say(f'{NC} cells, still {o.max() if len(o) else 0:.3f} into each other at the most')
BEND = np.stack([R.normal(size=NC) * .9, R.normal(size=NC) * .7, R.uniform(0, 6.28, NC)], 1)
def own(i, X):
    q = (X - C[i]) @ Q[i]; b = BEND[i]; u = q[:, 0] * np.cos(b[2]) + q[:, 1] * np.sin(b[2]); v = q[:, 1] * np.cos(b[2]) - q[:, 0] * np.sin(b[2]); q = q.copy(); q[:, 2] -= b[0] * u * u + b[1] * v * v - .004 * (b[0] + b[1]); return q   # (no cell is quite flat)
def cell(i, X): return disc(own(i, X))
def give(i, X): q = own(i, X); return np.minimum(.022, .42 * np.interp(np.hypot(q[:, 0], q[:, 1]), OUT[:, 0], OUT[:, 1], right=.0))   # (how far a fibre may press in: less where the cell is thin)

# --------------------------------------------------------------------- taut --
T = W ** 1.5; fix = np.zeros(N, bool); fix[list(pin)] = True; i, j = E.T; t = np.minimum(T[i], T[j]); A = coo_matrix((np.r_[t, t], (np.r_[i, j], np.r_[j, i])), (N, N)).tocsr(); s = np.asarray(A.sum(1)).ravel(); M = diags(1 / np.maximum(s, 1e-12)) @ A; X = P.copy(); ct = cKDTree(C)
for it in range(420):
    Y = M @ X; X = np.where(fix[:, None], X, X + .7 * (Y - X) + .010 * (X0 - X)); near = ct.query_ball_point(X, RC + .02)
    if it % 2 == 0:
        g = {}
        for a, L in enumerate(near):
            for c in L: g.setdefault(c, []).append(a)
        for c, L in g.items():
            L = np.array(L); L = L[~fix[L]]
            if not len(L): continue
            x = X[L].astype(F); f = cell(c, x); gv = give(c, x); h = f < W[L] * .5 - gv   # (it may press a little way in)
            if h.any(): gr = grad(lambda q: cell(c, q), x[h], .004); X[L[h]] += gr * (W[L[h]] * .5 - gv[h] - f[h])[:, None]
say(f'let go: moved {np.linalg.norm(X - X0, axis=1).mean():.3f} on average')

# ------------------------------------------------------------ fibres, end to end --
adj = [[] for _ in range(N)]
for e, (a, b) in enumerate(E): adj[a].append((b, e)); adj[b].append((a, e))
seen_ = np.zeros(len(E), bool); runs = []
for a in np.where(deg != 2)[0]:
    for b, e in adj[a]:
        if seen_[e]: continue
        L = [a]; p, q = a, b; seen_[e] = True
        while True:
            L.append(q)
            if deg[q] != 2: break
            z = [(m, f) for m, f in adj[q] if not seen_[f]]
            if not z: break
            seen_[z[0][1]] = True; q = z[0][0]
        m = max(1, round(len(L) / 17)); cut = np.linspace(0, len(L) - 1, m + 1).round().astype(int); runs += [L[cut[c]:cut[c + 1] + 1] for c in range(m)]
def bez(L):
    x = X[L]; l = np.r_[0, np.cumsum(np.linalg.norm(np.diff(x, axis=0), axis=1))]
    if l[-1] < 1e-5: return None
    u = l / l[-1]; b = np.stack([(1 - u) ** 3, 3 * u * (1 - u) ** 2, 3 * u * u * (1 - u), u ** 3], 1); y = x - b[:, [0]] * x[0] - b[:, [3]] * x[-1]; c = np.linalg.solve(b[:, 1:3].T @ b[:, 1:3] + np.eye(2) * 2e-2, b[:, 1:3].T @ y + 2e-2 * np.array([x[0] + (x[-1] - x[0]) / 3, x[-1] - (x[-1] - x[0]) / 3])); return np.stack([x[0], c[0], c[1], x[-1]])
runs = [L if B[L[0]] <= B[L[-1]] else L[::-1] for L in runs]; Z = [(L, bez(L)) for L in runs]; Z = [(L, b) for L, b in Z if b is not None]; 
# (a fibre that would still run through a cell was never there; what then hangs loose goes with it)
def dense_(b, n=15): u = np.linspace(0, 1, n)[None, :, None]; b = b[:, None]; return (1 - u) ** 3 * b[:, :, 0] + 3 * u * (1 - u) ** 2 * b[:, :, 1] + 3 * u * u * (1 - u) * b[:, :, 2] + u ** 3 * b[:, :, 3]
q = dense_(np.array([b for _, b in Z])); deep = np.zeros(len(Z), bool); near = ct.query_ball_point(q.reshape(-1, 3), RC + .01); byc = {}
for a, L in enumerate(near):
    for c in L: byc.setdefault(c, []).append(a)
for c, L in byc.items():
    L = np.array(L); x = q.reshape(-1, 3)[L].astype(F); f = cell(c, x); o_ = own(c, x); deep[L[f < -give(c, x) - .008] // 15] = True; m_ = (f < -.003) & (np.hypot(o_[:, 0], o_[:, 1]) < .85 * RC)
    for e in np.unique(L[m_] // 15): z_ = o_[m_ & (L // 15 == e), 2]; deep[e] |= z_.min() < 0 < z_.max()   # (in at one side and out at the other)
keep = ~deep; pinned = set(pin); lone = 0
while True:
    cnt = {}
    for k_, (L, _) in enumerate(Z):
        if keep[k_]: cnt[L[0]] = cnt.get(L[0], 0) + 1; cnt[L[-1]] = cnt.get(L[-1], 0) + 1
    bad = [k_ for k_, (L, b) in enumerate(Z) if keep[k_] and any(cnt[a] == 1 and a not in pinned for a in (L[0], L[-1]))]
    if not bad: break
    keep[bad] = False; lone += len(bad)
say(f'{len(Z)} fibres, {deep.sum()} through a cell and {lone} loose ones left out'); Z = [z for z, k_ in zip(Z, keep) if k_]; deg = np.zeros(N, int)
for L, _ in Z: deg[L[0]] += 1; deg[L[-1]] += 1
for L, _ in Z:
    for a in (L[0], L[-1]): deg[a] = 3 if deg[a] > 1 or (a in pinned and B[a] == 0) else deg[a]
BZ = np.array([b for _, b in Z]); tm = np.array([[B[L[0]], B[L[-1]]] for L, _ in Z]); last = np.quantile(tm, .985); tm = np.clip(tm / last, 0, 1); wd = np.array([[W[L[0]], W[L[-1]]] for L, _ in Z]); jn = np.array([[deg[L[0]] > 2, deg[L[-1]] > 2] for L, _ in Z])
u = np.linspace(0, 1, 61)[None, :, None]; b = BZ[:, None]; dense = ((1 - u) ** 3 * b[:, :, 0] + 3 * u * (1 - u) ** 2 * b[:, :, 1] + 3 * u * u * (1 - u) * b[:, :, 2] + u ** 3 * b[:, :, 3]); dr = np.repeat(wd.mean(1), 61); FT = cKDTree(dense.reshape(-1, 3))

# ----------------------------------------------------------------- the meshes --
def field(i):
    near = [j for j in range(NC) if j != i and np.linalg.norm(C[j] - C[i]) < 2.1 * RC]; fp = np.unique(np.concatenate([[0], *FT.query_ball_point(C[i][None], 1.25 * RC)])).astype(int); tub = Tubes(dense.reshape(-1, 3)[fp], dr[fp])
    def f(X):
        X = np.asarray(X, F); d = cell(i, X)
        for j in near: d = smax(d, .5 * (d - cell(j, X)) + .0022, .012)
        return smax(d, -(tub(X) + .0002), .036)
    return f
red = lin('#96241f'); old = lin('#4e1214'); parts = []; cen = []; h = .012 if DRAFT else .0070; NT = 420 if DRAFT else 760
def one(i):
    f = field(i); m = solid(f, C[i] - 1.25 * RC, C[i] + 1.25 * RC, h, NT, least=200); p = m.pos.copy()
    for _ in range(4): p = p - grad(lambda q: cell(i, q), p, .003) * cell(i, p)[:, None]
    q = own(i, m.pos.astype(F)); rho = np.hypot(q[:, 0], q[:, 1]) / RC; g = rng(100 + i); tint = np.exp(.22 * g.normal()); m.set(col=(red + (old - red) * g.choice([0, .2, .4, .6, .9], p=[.25, .25, .2, .15, .15])) * tint * (1 + (.10 * np.exp(-(rho / .45) ** 2))[:, None] * [1, .9, .8]), rough=np.clip(.68 + .05 * g.normal(), .6, .8)); m.set(kind=np.c_[np.clip((p - m.pos) / .07 * 127 + 128, 0, 255), np.full(len(p), i)]); return m
for i, m in sorted(shared(one, range(NC), 2, 1), key=lambda a: a[0]): parts.append(m)
J3 = [a for a in range(N) if deg[a] == 3 and X[a][2] > -.15 and X[a][1] < .16 and np.linalg.norm(X[a]) < .85 and min(np.linalg.norm(X[a] - c) for c in PL) > .22 and all(cell(c, X[a][None].astype(F))[0] > .030 for c in range(NC))]; J3.sort(key=lambda a: -W[a]); few = []
for a in J3:
    if len(few) < 8 and all(np.linalg.norm(X[a] - X[b]) > .20 for b in few): few.append(a)
say(f'{len(few)} more platelets caught at forks'); NB_ = len(PL)
for a in few: c = X[a].copy(); PL.append(c); PR.append(R.uniform(.015, .022)); SQ.append(R.uniform(.8, 1.5, 3).astype(F)); ARMS.append(fan(int(R.integers(5, 8)), 300 + a)); ARML.append(R.uniform(.5, 1.3, len(ARMS[-1])))
def arms(i):
    c, a = PL[i], ARMS[i]; pts, rr = [], []
    for d, l in zip(a, ARML[i]): s = np.linspace(.2, 1, 16)[:, None]; pts.append(c + d * PR[i] * (1 + .8 * l) * s); rr.append(((.0125 if i < NB_ else .006) * (1 - s[:, 0]) ** 1.6 + .0042 * (1 - .45 * s[:, 0])))
    tb = Tubes(np.concatenate(pts), np.concatenate(rr)); nz = Noise(60 + i)
    def f(X):
        X = np.asarray(X, F); q = X - c; w = nz.fbm(q, 24, 2).astype(F); d = np.linalg.norm(q * SQ[i], axis=1) - PR[i] * .92 + (.022 if i < NB_ else .010) * w + .0045 * np.abs(nz.fbm(q + 3, 95, 2)).astype(F); return smin(d, tb(X), .009)
    m = solid(f, c - .115, c + .115, .009 if DRAFT else .0052, (500 if DRAFT else 980) if i < NB_ else 460, least=60); n = nz.fbm(m.pos - c, 70, 2); m.set(col=lin('#bfa593') * (1 + .30 * n)[:, None], rough=.60); m.set(kind=np.c_[np.full((len(m.pos), 3), 128), np.full(len(m.pos), NC + i)]); return m
for i, m in sorted(shared(arms, range(len(PL)), 2, 1), key=lambda a: a[0]): parts.append(m)
sc = Scene(parts); allm = join(parts); inn = 0; q = dense_(BZ, 25).reshape(-1, 3)
for i in range(NC):
    k_ = np.where(np.linalg.norm(q - C[i], axis=1) < 1.2 * RC)[0]
    if len(k_): inn = max(inn, float(-field(i)(q[k_].astype(F)).min()))
say(f'deepest any fibre lies in a cell as drawn: {inn:.4f} (a fibre is .0012 to .0046 thick, half)'); bake(allm, sc, KEY, rays=48 if DRAFT else 128, reach=.34, soft=.16, thick=.055); even(allm, 'ao', 2); even(allm, 'key', 2); even(allm, 'thin', 2); allm.at['ao'] = np.clip(allm.at['ao'], 0, 1) ** 1.45; print('thin', np.quantile(allm.at['thin'], [.05, .5, .95]), 'ao', np.quantile(allm.at['ao'], [.05, .5, .95]))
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
net2 = np.stack([nb8(wd[:, 0] / .012), nb8(wd[:, 1] / .012), nb8(tm[:, 0]) // 2 * 2 + jn[:, 0], nb8(tm[:, 1]) // 2 * 2 + jn[:, 1], nb8(ao[0]), nb8(ao[1]), nb8(ky[0]), nb8(ky[1])], 1)
write('clot', meshes=dict(cells=allm), arrays=dict(net=net, net2=net2), meta=dict(D=D, um=UM, cells=[[*np.round(c, 4).tolist(), *np.round(q[:, 2], 3).tolist(), round(float(a), 3)] for c, q, a in zip(C, Q, o)], platelets=[np.round(c, 4).tolist() for c in PL]))
