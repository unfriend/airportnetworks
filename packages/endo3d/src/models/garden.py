"""The garden of Down to the roots: data/garden.bin. The soil is the authors' network, a grain a protein; the roots lead from each of the
35 seeds to its 184 nearest proteins (the walk's own ranks); the tree is their tree of 393 genes: its forks, their order and how far up they
stand are the data's. Where a grain lies, how a root winds and which way a bough leans are drawn.
usage: python garden.py <data.json from dump.mjs> <out.bin> [--quick]"""
import json, sys
import os, sys; sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../tools/forms'))   # (the shared kit: tools/forms/README.md)
from kit import *
settings(simplify='edges', corners='numbers')   # (as data/*.bin were made: the story's reader knows no steps)
D = json.load(open(sys.argv[1])); QUICK = '--quick' in sys.argv; m = D['mod']; NN = D['nodes']; HS = D['facts']['hood']
ab = np.array(D['ab']).reshape(-1, 2); H = np.array(D['h']).astype(float); cut = np.array(D['cut']); gene = np.array(D['gene']); seedOf = np.array(D['seedOf']); hood = np.array(D['hood']).reshape(m, HS)
SEEDS = np.array([np.where(seedOf == i + 1)[0][0] for i in range(35)]); KEY = np.array([-.52, .74, .43], F)
nz = [Noise(s) for s in (3, 5, 8, 13)]

def spline(P, n):
    P = np.asarray(P, float); d = np.linalg.norm(np.diff(P, axis=0), axis=1); P = P[np.concatenate([[True], d > 1e-6])]
    if len(P) < 3: return np.array([lerp(P[0], P[-1], v) for v in np.linspace(0, 1, n)], F)
    Q = np.concatenate([[2 * P[0] - P[1]], P, [2 * P[-1] - P[-2]]]); o = []
    for i in range(1, len(Q) - 2):
        p0, p1, p2, p3 = Q[i - 1:i + 3]; t0 = 0.; t1 = t0 + np.linalg.norm(p1 - p0) ** .5; t2 = t1 + np.linalg.norm(p2 - p1) ** .5; t3 = t2 + np.linalg.norm(p3 - p2) ** .5; t = np.linspace(t1, t2, 12, endpoint=i == len(Q) - 3)[:, None]
        A1 = (t1 - t) / (t1 - t0) * p0 + (t - t0) / (t1 - t0) * p1; A2 = (t2 - t) / (t2 - t1) * p1 + (t - t1) / (t2 - t1) * p2; A3 = (t3 - t) / (t3 - t2) * p2 + (t - t2) / (t3 - t2) * p3; B1 = (t2 - t) / (t2 - t0) * A1 + (t - t0) / (t2 - t0) * A2; B2 = (t3 - t) / (t3 - t1) * A2 + (t - t1) / (t3 - t1) * A3; o.append((t2 - t) / (t2 - t1) * B1 + (t - t1) / (t2 - t1) * B2)
    C = np.concatenate(o); L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))]); x = np.linspace(0, L[-1], n); return np.stack([np.interp(x, L, C[:, j]) for j in range(3)], 1).astype(F)

# --------------------------------------------------------------- the crown --
# a bough is a cloud of leaves; which stand beside each other is the tree's own order
CL = {1: (-.60, .96, .34), 2: (-.76, 1.20, -.20), 10: (.44, .92, .42), 11: (.68, 1.26, -.14), 9: (-.30, 1.46, .36), 6: (-.40, 1.70, .02), 8: (-.30, 1.56, -.36), 4: (.06, 1.24, .56), 3: (.02, 1.90, .16), 7: (.12, 1.80, -.30), 0: (.02, 1.42, -.52), 5: (.38, 1.70, .30)}
n_of = {e['id']: e['n'] for e in D['endo']}; ids = sorted(CL); C = np.array([CL[i] for i in ids], float); R = np.array([.076 * n_of[i] ** (1 / 2.5) for i in ids]); C0 = C.copy()
for _ in range(300):
    for a in range(12):
        for b in range(a):
            d = C[a] - C[b]; l = np.linalg.norm(d); o = .90 * (R[a] + R[b]) - l
            if o > 0: C[a] += d / l * o * .25; C[b] -= d / l * o * .25
    C += (C0 - C) * .02
say('clouds', {i: (np.round(c, 2).tolist(), round(r, 2)) for i, c, r in zip(ids, C, R)})
r = rng(4); SITE = {}
for i, c, q in zip(ids, C, R):                                     # leaves stand on the cloud's upper side more than inside it, evenly apart
    P = norm(r.normal(size=(6000, 3))) * (r.random(6000) ** .55)[:, None]; P = P[(P[:, 1] > -.55) & (r.random(6000) < .35 + .65 * smoothstep(-.6, .6, P[:, 1]))]; pick = [0]; d = np.linalg.norm(P - P[0], axis=1)
    while len(pick) < n_of[i]: k = int(np.argmax(d)); pick.append(k); d = np.minimum(d, np.linalg.norm(P - P[k], axis=1))
    SITE[i] = c + P[pick] * q * [1.08, .80, 1.08]

n = len(ab); size = np.ones(m + n, int)
for i in range(n): size[m + i] = size[ab[i]].sum()
def leaves(x):
    o, st = [], [x]
    while st: y = st.pop(); (o.append(y) if y < m else st.extend(ab[y - m]))
    return np.array(o)
pos = np.zeros((m + n, 3)); par = np.full(m + n, -1); ctr = np.zeros((m + n, 3)); hh = np.concatenate([np.zeros(m), H])
def bent(h): return 140 * (h / 140) ** 1.7 if h < 140 else h        # (inside a bough the forks stand further out than the data's heights would put them; their order is kept)
def share(x, S, base):                                             # a cloud's places dealt out: the thick side goes on outwards, the thin one takes the places beside the branch
    ctr[x] = S.mean(0)
    if par[x] >= 0:
        f = 1. if x < m else np.clip(1 - bent(hh[x]) / max(bent(hh[par[x]]), 1), .12, .62); tg = ctr[x].copy()
        if x >= m: tg[1] -= .10 * hh[x] / 255
        pos[x] = base + (tg - base) * f
    if x < m: return
    a, b = sorted(ab[x - m], key=lambda y: size[y]); par[a] = par[b] = x; k = size[a]
    if k > .3 * len(S): q = S - S.mean(0); w = np.linalg.svd(q, full_matrices=False)[2][0]; o = np.argsort(q @ w)
    else: c = S[np.argmin(np.linalg.norm(S - pos[x], axis=1))]; o = np.argsort(np.linalg.norm(S - c, axis=1))
    share(a, S[o[:k]], pos[x]); share(b, S[o[k:]], pos[x])
sys.setrecursionlimit(5000)
def mid(x): return SITE[int(gene[leaves(x)[0]])].mean(0) if x < m or not cut[x - m] else sum(size[y] * mid(y) for y in ab[x - m]) / size[x]
ROOT = m + n - 1; TRUNK = np.array([.03, .46, .0]); pos[ROOT] = TRUNK
def top(x):
    if not cut[x - m]: share(x, SITE[int(gene[leaves(x)[0]])], pos[par[x]]); return
    if par[x] >= 0: tg = mid(x); tg[1] -= .10; p = par[x]; pos[x] = pos[p] + (tg - pos[p]) * max(1 - hh[x] / hh[p], .13)
    for y in ab[x - m]: par[y] = x; top(y)
top(ROOT)
# gnarls: old wood bends
g = lambda P, f, a: np.stack([nz[k](P.astype(F), f) for k in range(3)], 1) * a
thick = np.array([min(size[x] / 393, 1) for x in range(m + n)]); inner = np.arange(m + n) >= m; pos[inner] += (g(pos, 3.1, .055) * (.35 + .65 * thick[:, None] ** .3))[inner]
heavy = {x: ab[x - m][np.argmax(size[ab[x - m]])] for x in range(m, m + n)}
RL, EX = .0036, 1.95; rad = RL * size ** (1 / EX)

# curves: along each branch its thickest way on; a side branch leaves its parent slanting forward
PATH = []                                                          # (points, radii, birth, id of the branch)
base = np.array([[.0, .0, .0], [-.012, .07, .008], [-.040, .19, .016], [.004, .335, -.012]]); birth = np.zeros(m + n); full = 0
def way(P, r0, r1s, step=.010):
    P = np.asarray(P, float); L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]); k = max(4, int(L[-1] / step)); C = spline(P, k); t = np.linspace(0, L[-1], k); return C, np.interp(t, L, np.concatenate([[r0], r1s])).astype(F), t
todo = [(ROOT, base, np.array([.150, .108, .088, .080]), 0.)]; bid = 0; tip = {}
while todo:
    x, pre, rpre, b0 = todo.pop(); nodes = [x]
    while nodes[-1] >= m: nodes.append(heavy[nodes[-1]])
    P = np.concatenate([pre, pos[nodes]]); rr = np.concatenate([rpre, [max(rad[q], RL * .8) * (1 if q >= m else .75) for q in nodes]]); keep = [0]
    for i in range(1, len(P)):
        if np.linalg.norm(P[i] - P[keep[-1]]) > .012 or i == len(P) - 1: keep.append(i)
    C, rc, t = way(P[keep], rr[keep][0], rr[keep][1:]); z_ = np.linalg.norm(C[-1] - pos[nodes[-2]]) if len(nodes) > 1 else t[-1]; u_ = np.clip((t - (t[-1] - max(z_, .05))) / max(z_, .05), 0, 1); rc = (rc * (1 + .25 * (len(nodes) == 1) * (1 - u_)) * (1 - .58 * u_)).astype(F)   # (a twig runs out thin towards its leaf)
    a = .004 * (1 - rc / .1); C = C + (g(C, 11., 1.) * np.minimum(a, .004)[:, None] * smoothstep(0, .05, t)[:, None]).astype(F); PATH.append((C, rc, b0 + t, bid)); bid += 1; tip[nodes[-1]] = (C[-1], norm(C[-1] - C[-3]), b0 + t[-1])
    for i, q in enumerate(nodes[:-1]):
        c = [y for y in ab[q - m] if y != nodes[i + 1]][0]; j = int(np.argmin(np.linalg.norm(C - pos[q], axis=1))); fwd = norm(C[min(j + 1, len(C) - 1)] - C[max(j - 1, 0)]); d = pos[c] - C[j]; l = np.linalg.norm(d); w = norm(fwd * .75 + d / l * .7)
        r0 = min(rad[c] * 1.15, rc[j]); todo.append((c, np.array([C[j], C[j] + w * l * .34]), np.array([r0, rad[c] * 1.05]), b0 + t[j]))
BMAX = max(p[2][-1] for p in PATH); say('branches', len(PATH), 'longest way', round(BMAX, 2), 'height', round(max(p[0][:, 1].max() for p in PATH), 2))

# ---------------------------------------------------------------- the soil --
# places evenly apart in the shape of a root ball; which protein lies where: near the genes in whose neighbourhood it is
def ball_in(P): q = np.hypot(P[:, 0], P[:, 2]); a = np.arctan2(P[:, 2], P[:, 0]); e = 1 + .05 * np.sin(3 * a + 1) + .04 * np.sin(5 * a + 2.4) + .02 * np.sin(9 * a); s = np.clip(q / e, 0, 1.2); top = .055 * (1 - s ** 2) + .012 * nz[0](np.stack([P[:, 0], P[:, 0] * 0, P[:, 2]], 1).astype(F), 6.); return np.where(s < 1, np.minimum(top - P[:, 1], P[:, 1] + .78 * np.sqrt(np.clip(1 - s ** 2.6, 0, 1)) + .02 * nz[1](P.astype(F), 4.)), -1)
r = rng(9); V = (r.random((400000, 3)) * [2.3, 1.0, 2.3] - [1.15, .85, 1.15]); V = V[ball_in(V) > 0]; vol = len(V) / 400000 * 2.3 * 2.3; gap = (vol / NN) ** (1 / 3); say('root ball', round(vol, 2), 'gap between grains', round(gap, 4))
S = V[r.permutation(len(V))[:NN]].copy()
for it in range(24):                                               # (pushed apart until none is much nearer than the rest)
    t = cKDTree(S); d, i = t.query(S, k=9, workers=-1); w = np.clip(1.12 * gap - d[:, 1:], 0, None) / np.maximum(d[:, 1:], 1e-6); mv = ((S[:, None] - S[i[:, 1:]]) * w[..., None]).sum(1) * .35; Q = S + mv; ok = ball_in(Q) > .004; S[ok] = Q[ok]
for _ in range(60):                                                # (a pocket near the skin would show as a black hole: a grain from where they stand closest goes there)
    V2 = V[r.permutation(len(V))[:60000]]; V2 = V2[ball_in(V2) < .16]; t = cKDTree(S); d = t.query(V2, workers=-1)[0]; o = np.argsort(-d); pk = []
    for j in o[:400]:
        if d[j] < .80 * gap: break
        if all(np.linalg.norm(V2[j] - V2[q]) > 1.5 * gap for q in pk): pk.append(j)
    if not pk: break
    nn = t.query(S, k=2, workers=-1)[0][:, 1]; S[np.argsort(nn)[:len(pk)]] = V2[pk]
p0 = np.array(D['pos'], float).reshape(-1, 3) / 10000; W = np.zeros(NN); X = np.zeros((NN, 3)); GP = p0[:m] * [1.0, .8, 1.0]
q = np.linalg.norm(GP - np.median(GP, 0), axis=1); GP = (GP - np.median(GP, 0)); GP = GP / np.maximum(np.linalg.norm(GP, axis=1, keepdims=True), 1e-9) * (np.argsort(np.argsort(q)) / m)[:, None] ** (1 / 3)
for _ in range(60):                                                # the genes among themselves: those that share neighbours near each other
    if _ == 0: M = np.zeros((m, NN), np.float32); M[np.arange(m)[:, None], hood] = 1 / (6 + np.arange(HS)); Mn = M / np.linalg.norm(M, axis=1, keepdims=True); SIM = Mn @ Mn.T; np.fill_diagonal(SIM, 0); SIM = np.where(SIM > .08, SIM, 0); SW = SIM.sum(1, keepdims=True) + .15
    GP = GP + .5 * ((SIM @ GP + .15 * GP) / SW - GP); dd = GP[:, None] - GP[None]; l = np.linalg.norm(dd, axis=2) + 1e-6; GP += (dd / l[..., None] * np.clip(.16 - l, 0, None)[..., None]).sum(1) * .25; GP = GP / max(np.percentile(np.linalg.norm(GP, axis=1), 97), 1e-6) * .95
WT = M ** 1.3; WT[SEEDS] *= 14; X = (WT.T @ GP) / np.maximum(WT.sum(0), 1e-9)[:, None]; none = M.sum(0) == 0; far = norm(p0 + 1e-9) * 1.25; X[none] = far[none]; X += r.normal(size=X.shape) * .02; X[:m] = GP + (X[:m] - GP) * .2; SPOT = GP[SEEDS] * .95
for _ in range(400):
    dd = SPOT[:, None] - SPOT[None]; l = np.linalg.norm(dd, axis=2) + 1e-6; SPOT += (dd / l[..., None] * np.clip(.62 - l, 0, None)[..., None]).sum(1) * .08; q = np.linalg.norm(SPOT, axis=1, keepdims=True); SPOT = np.where(q > .92, SPOT / q * .92, SPOT)
rk0 = np.full((35, NN), 999); rk0[np.arange(35)[:, None], hood[SEEDS]] = np.arange(HS); w0 = np.argmin(rk0, 0); r0 = rk0.min(0); got = r0 < 999; pull = np.where(rk0 < 999, 1 / (8. + rk0), 0); mean = (pull.T @ SPOT) / np.maximum(pull.sum(0), 1e-9)[:, None]
X[got] = (SPOT[w0] * .72 + mean * .28 + norm(r.normal(size=(NN, 3))) * (.16 * (np.minimum(r0, HS) / HS) ** .4)[:, None])[got]; X[~got] = X[~got] * 1.12
X[:, 1] = X[:, 1] * .5 - .33
for it in range(140):                                              # carried over to the places, each move the shortest there is
    w = norm(r.normal(size=3)); a, b = np.argsort(X @ w), np.argsort(S @ w); X[a] += np.outer(np.sort(S @ w) - np.sort(X @ w), w) * .55
free = np.ones(NN, bool); at = np.full(NN, -1); want = np.concatenate([np.arange(m), m + r.permutation(NN - m)]); t = cKDTree(S)
left = want
for k in (1, 12, 60, 300):                                         # the nearest place still free
    d, i = t.query(X[left], k=k, workers=-1); i = i.reshape(len(left), -1); rest = []
    for a, row in zip(left, i):
        f = row[free[row]]
        if len(f): at[a] = f[0]; free[f[0]] = False
        else: rest.append(a)
    left = np.array(rest, int)
at[left] = np.where(free)[0]; G = S[at]; say('grains placed; a gene to its neighbours, mean', round(float(np.linalg.norm(G[hood] - G[:m][:, None], axis=2).mean()), 3), 'to any', round(float(np.linalg.norm(G[r.permutation(NN)] - G, axis=1).mean()), 3))
air = r.random((900000, 3)) * [2.5, 1.2, 2.5] - [1.25, .95, 1.25]; air = air[ball_in(air) < 0]; DEEP = cKDTree(air).query(G, workers=-1)[0]
rank = np.full(NN, 255); who = np.full(NN, 255)
for s, x in enumerate(SEEDS):
    for k, y in enumerate(hood[x]):
        if k < rank[y]: rank[y] = k; who[y] = s

# --------------------------------------------------------------- the roots --
# each seed's rootlets: the walk's 184 in the order of their rank, each joined where the way home is short and hardly turns
FINE = []                                                          # (points, radii, rank along it, seed)
for s, x in enumerate(SEEDS):
    N = hood[x]; P = G[N]; home = np.zeros(HS); pa = np.full(HS, -1); dirs = np.zeros((HS, 3))
    for k in range(1, HS):
        d = P[k] - P[:k]; l = np.linalg.norm(d, axis=1); u = d / np.maximum(l, 1e-9)[:, None]; turn = np.where(np.arange(k) == 0, .15, 1 - (u * dirs[:k]).sum(1)); j = int(np.argmin(l * (1 + .55 * turn) + .30 * home[:k])); pa[k] = j; home[k] = home[j] + l[j]; dirs[k] = u[j]
    load = np.ones(HS)
    for k in range(HS - 1, 0, -1): load[pa[k]] += load[k]
    kids = {k: [] for k in range(HS)}; [kids[pa[k]].append(k) for k in range(1, HS)]; st = [(0, c) for c in kids[0]]
    while st:
        a, b = st.pop(); w = [a, b]
        while kids[w[-1]]: c = max(kids[w[-1]], key=lambda q: load[q]); st += [(w[-1], q) for q in kids[w[-1]] if q != c]; w.append(c)
        q = P[w]; rr = .00125 * np.maximum(load[w], 1) ** .46; rr[0] = min(rr[0], rr[1] * 1.15); rr[-1] *= .5; rk = np.maximum.accumulate(np.array(w, float)); L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))]); k = max(3, int(L[-1] / .034)); c = spline(q, k) if len(q) > 2 else np.array([lerp(q[0], q[1], v) for v in np.linspace(0, 1, k)], F); t = np.linspace(0, L[-1], k)
        c = c + (g(c, 16., .010) * np.sin(np.pi * np.clip(t / L[-1], 0, 1))[:, None]).astype(F); FINE.append((c, np.interp(t, L, rr).astype(F), np.interp(t, L, rk).astype(F), s))
say('a seed to its 184, mean', round(float(np.mean([np.linalg.norm(G[hood[x]] - G[x], axis=1).mean() for x in SEEDS])), 3)); say('rootlets', len(FINE), 'points', sum(len(f[0]) for f in FINE))
# the thick roots: from the collar to each seed, splitting on the way
from scipy.cluster.hierarchy import linkage
SP = G[SEEDS]; dirv = norm(SP - [0, .10, 0]) * [1, .55, 1]; Z = linkage(np.concatenate([dirv, SP * .5], 1), 'average'); k = 35; rs = np.ones(2 * k - 1, int); rp = np.full(2 * k - 1, -1); rc_ = np.concatenate([SP, np.zeros((k - 1, 3))])
for i, z in enumerate(Z): a, b = int(z[0]), int(z[1]); rs[k + i] = rs[a] + rs[b]; rc_[k + i] = (rc_[a] * rs[a] + rc_[b] * rs[b]) / rs[k + i]; rp[a] = rp[b] = k + i
rq = np.zeros((2 * k - 1, 3)); rq[-1] = [0, .085, 0]
for x in range(2 * k - 3, -1, -1):
    p = rq[rp[x]]; tg = rc_[x].copy(); f = 1 if x < k else .40; rq[x] = p + (tg - p) * f
    if x >= k: h = np.hypot(rq[x][0], rq[x][2]); rq[x][1] = lerp(rq[x][1], .082 - .10 * h, smoothstep(.55, .22, h))   # (old roots show on the ground round the trunk before they dive)
    if x >= k: rq[x] += g(rq[x][None], 5., .03)[0]
RT = .0090 * rs ** (1 / 1.55); THK = []; kids = {x: [y for y in range(2 * k - 1) if rp[y] == x] for x in range(k, 2 * k - 1)}; st = [(2 * k - 2, np.zeros((0, 3)), np.zeros(0), 0.)]
while st:
    x, pre, rpre, b0 = st.pop(); w = [x]
    while w[-1] >= k: c = max(kids[w[-1]], key=lambda q: rs[q]); w.append(c)
    P = np.concatenate([pre, rq[w]]); rr = np.concatenate([rpre, RT[w]]); L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]); kk = max(4, int(L[-1] / .012)); C_ = spline(P, kk); t = np.linspace(0, L[-1], kk); C_ = C_ + (g(C_, 7., .016) * (smoothstep(0, .1, t) * smoothstep(0, .06, L[-1] - t))[:, None]).astype(F); THK.append((C_, np.interp(t, L, rr).astype(F), b0 + t, bid)); bid += 1
    for i, q in enumerate(w[:-1]):
        for c in kids[q]:
            if c != w[i + 1]: j = int(np.argmin(np.linalg.norm(C_ - rq[q], axis=1))); d = rq[c] - C_[j]; fw = norm(C_[min(j + 1, kk - 1)] - C_[max(j - 1, 0)]); st.append((c, np.array([C_[j], C_[j] + norm(fw * .5 + norm(d) * .8) * np.linalg.norm(d) * .3]), np.array([min(RT[c] * 1.1, RT[q]), RT[c]]), b0 + t[j]))
RMAX = max(p[2][-1] for p in THK); say('thick roots', len(THK), 'longest', round(RMAX, 2))

# --------------------------------------------------------------- the wood --
def wood(paths, lim, lo, hi, h, tris, bark, sm=.55):
    """The branches thicker than lim as one skin, grown together where they meet; its bark stands in the skin itself."""
    A = [(c[q], rr[q], b[q], np.full(q.sum(), i), *[v[q] for v in frames(c)], np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(c, axis=0), axis=1))])[q]) for c, rr, b, i in paths for q in [rr > lim] if q.sum() > 1]
    P, rr, b, i, T, N, B, s = [np.concatenate([a[k] for a in A]) for k in range(8)]; t = cKDTree(P)
    def near(X):
        d, j = t.query(X, k=24, workers=1); e = d - rr[j]; o = np.argmin(e, 1); row = np.arange(len(X)); e0 = e[row, o]; j0 = j[row, o]; other = np.where(i[j] == i[j0][:, None], 1e3, e); return e0, j0, other.min(1)
    def f(X, rough=True):
        X = np.asarray(X, F); e0, j0, e1 = near(X); d = smin(e0, np.minimum(e1, 1.), np.maximum(rr[j0] * sm, .004))
        if not rough: return d.astype(F)
        q = X - P[j0]; q = q - T[j0] * (q * T[j0]).sum(1, keepdims=True); u = norm(q); R0 = rr[j0]; c = np.stack([(u * N[j0]).sum(1) * R0, (u * B[j0]).sum(1) * R0, s[j0] * .22 + (X * 0.)[:, 0]], 1).astype(F); w = nz[1](c, 34.) + .5 * nz[2](c, 78.); rid = np.abs(w) ; crack = smoothstep(.0, .22, rid)
        return (d + bark * np.minimum(R0, .09) * ((1 - crack) * .9 - .25 * nz[3](X, 21.))).astype(F)
    M = solid(f, lo, hi, h, tris, e=h * .9, least=400); e0, j0, e1 = near(M.pos); q = M.pos - P[j0]; q = q - T[j0] * (q * T[j0]).sum(1, keepdims=True); u = norm(q); R0 = rr[j0]; c = np.stack([(u * N[j0]).sum(1) * R0, (u * B[j0]).sum(1) * R0, s[j0] * .22], 1).astype(F); w = np.abs(nz[1](c, 34.) + .5 * nz[2](c, 78.))
    M.set(ax=np.concatenate([P[j0], b[j0][:, None]], 1), crack=(1 - smoothstep(.0, .22, w)), rad=R0); return M
def rods(paths, lim, sides):
    o = []
    for c, rr, b, i in paths:
        q = np.where(rr <= lim * 1.12)[0]
        if len(q) < 2: continue
        a = max(q[0] - 1, 0); cc, r2, bb = c[a:], rr[a:], b[a:]; k = sides if r2.max() > .004 else 3
        if len(cc) > 8 and lim < 1: z = np.unique(np.concatenate([np.arange(0, len(cc), 2), [len(cc) - 1]])); cc, r2, bb = cc[z], r2[z], bb[z]
        if len(cc) < 2: continue
        M = tube(cc, r2, k, caps=False); M.set(ax=np.concatenate([np.repeat(cc, k, 0), np.repeat(bb, k)[:, None]], 1), rad=np.repeat(r2, k), crack=0., who=F(i)); o.append(M)
    return join(o) if o else None
LIM = .0085; hh_ = .0062 if QUICK else .0036
trunk = wood(PATH, LIM, (-1.1, -.10, -1.0), (1.25, 2.1, 1.0), hh_, 52000, .13); twigs = rods(PATH, LIM, 6); say('twigs', twigs.tris)
roots = wood(THK, .0060, (-1.1, -.85, -1.1), (1.1, .16, 1.1), hh_ * 1.05, 26000, .10); fine = rods([(c, rr, b, s) for c, rr, b, s in FINE], 9., 5); say('rootlets', fine.tris)
print('bounds', trunk.pos.min(0), trunk.pos.max(0), roots.pos.min(0), roots.pos.max(0))

# ---------------------------------------------------------------- the leaves --
r = rng(12); LP = np.array([tip[i][0] for i in range(m)]); LD = np.array([tip[i][1] for i in range(m)]); LB = np.array([tip[i][2] for i in range(m)]); HEART = np.array([-.33, .78, .15])   # (the leaves turn away from the tree's heart)
out = norm(LP - HEART + 1e-6); L1 = norm(LD * .7 + out * .7 + [0, .0, 0] + r.normal(size=(m, 3)) * .22 + np.array([0, -.28, 0])); up = norm(np.array([-.25, 1., .25]) + out * .45 + r.normal(size=(m, 3)) * .30); up = norm(up - L1 * (up * L1).sum(1, keepdims=True)); LZ = .128 * (.60 + .74 * r.random(m) ** 1.15)
def blade(i): a = LP[i]; s = np.cross(L1[i], up[i]); l = LZ[i]; b = a + L1[i] * l * .5 + s * l * .30; c = a + L1[i] * l; d = a + L1[i] * l * .5 - s * l * .30; return np.array([a, b, c, d])
LM = Mesh(np.concatenate([blade(i) for i in range(m)]), np.concatenate([[[4 * i, 4 * i + 1, 4 * i + 2], [4 * i, 4 * i + 2, 4 * i + 3]] for i in range(m)]))
xx, zz = np.meshgrid(np.linspace(-1.05, 1.05, 60), np.linspace(-1.05, 1.05, 60)); gy = .055 * (1 - np.clip(xx ** 2 + zz ** 2, 0, 1)); ii = np.arange(3600).reshape(60, 60); fl = Mesh(np.stack([xx, gy, zz], -1).reshape(-1, 3), np.concatenate([np.stack([ii[:-1, :-1], ii[1:, :-1], ii[:-1, 1:]], -1).reshape(-1, 3), np.stack([ii[1:, :-1], ii[1:, 1:], ii[:-1, 1:]], -1).reshape(-1, 3)]))
SC = Scene([trunk, twigs, LM, fl]); K3 = 40 if QUICK else 96
for M in (trunk, twigs): bake(M, SC, KEY, rays=K3, reach=.5, soft=.10, thick=.02)
SR = Scene([roots, trunk])
for M in (roots, fine): bake(M, SR, KEY, rays=32, reach=.35, soft=.2, thick=.02)
for M in (trunk, roots): even(M, 'ao', 1); even(M, 'key', 1); even(M, 'sky', 1)
mid = LP + L1 * LZ[:, None] * .5; o = np.zeros((m, 3), F); T_, B_ = onb(up.astype(F))
for hsm in hemi(64, 3):
    for q, sg in enumerate((1, -1)): Dq = (T_ * hsm[0] + B_ * hsm[1] + up * hsm[2] * sg).astype(F); o[:, q] += np.clip(SC.e.run((mid + Dq * .012).astype(F), Dq, query='DISTANCE') / .6, 0, 1)
o[:, :2] /= 64; kd = norm(KEY + r.normal(size=(48, 3)) * .10).astype(F)
for q in kd:
    for a in (-.2, .0, .2): O = (mid + np.cross(L1, up) * LZ[:, None] * a + q * .012).astype(F); o[:, 2] += (SC.e.run(O, np.broadcast_to(q, O.shape).copy(), query='DISTANCE') > 1e30) / 144
say('leaves: light', o.mean(0).round(2))
# the ground's own light under the finished tree
gsh = np.zeros(NN); topg = ball_in(G) < gap * 1.3
for q in kd[:24]: gsh += Scene([trunk, twigs, LM]).hit((G + q * .01).astype(F), np.broadcast_to(q, G.shape).astype(F).copy(), 1e6) / 24 if False else 0
ST = Scene([trunk, twigs, LM])
for q in kd[:24]: gsh += ST.hit((G + q * .02).astype(F), np.broadcast_to(q, G.shape).astype(F).copy(), 1e6) / 24

# ------------------------------------------------------------------ colours --
def bark_col(M):
    a = nz[0].fbm(M.pos, 9., 3)[:, None]; c = mixcol('#7d6553', '#a08b76', np.clip(.5 + .7 * a[:, 0], 0, 1)); ck = M.at['crack'][:, None]; c = c * (1 - .62 * ck); fresh = np.clip(1 - M.at['rad'] / .012, 0, 1)[:, None]; c = c * (1 - fresh) + lin('#7f6a49') * fresh
    moss = smoothstep(.55, .85, M.nrm[:, 1] + .35 * a[:, 0]) * smoothstep(.75, .1, M.pos[:, 1]) * (M.at['rad'] > .03); return c * (1 - .55 * moss[:, None]) + lin('#5d6b35') * .55 * moss[:, None]
def mixcol(a, b, t): return lin(a)[None] * (1 - t[:, None]) + lin(b)[None] * t[:, None]
for M in (trunk, twigs): M.set(col=bark_col(M), gloss=F(.22), room=F(0))
for M in (roots,):
    a = nz[0].fbm(M.pos, 9., 3); deep = smoothstep(-.02, -.10, M.pos[:, 1])[:, None]; M.set(col=(bark_col(M) * (1 - deep) + mixcol('#b98f63', '#dcb98a', np.clip(.5 + .8 * a, 0, 1)) * (1 - .35 * M.at['crack'][:, None]) * deep), gloss=F(.25), room=F(1))
fine.set(col=mixcol('#c99f6a', '#ecd2a2', np.clip(.5 + .8 * nz[0].fbm(fine.pos, 12., 2), 0, 1)), gloss=F(.35), room=fine.at['who'])   # (a rootlet's room is its seed's number)
AX = 2.6
def ax(M, top_): v = M.at['ax'].copy(); v[:, 3] = v[:, 3] / top_; M.at['ax'] = v; return M
def scaled(M): M.at['ax'][:, :3] = M.at['ax'][:, :3]; return M
wood_ = join([ax(trunk, BMAX), ax(twigs, BMAX)]); root_ = ax(roots, RMAX); fine_ = ax(fine, HS)
FR = 2.2
for M in (wood_, root_, fine_): M.at['ax'][:, :3] = np.clip(M.at['ax'][:, :3], -FR, FR)
i16 = lambda v, s=FR: np.round(np.clip(np.asarray(v) / s, -1, 1) * 32767).astype(np.int16); u8 = lambda v: np.clip(np.round(np.asarray(v) * 255), 0, 255).astype(np.uint8)
forks = [x for x in range(m, m + n) if cut[x - m]][::-1]; fk = []
for x in forks:
    a, b = ab[x - m]; ptx = min((np.linalg.norm(p[0] - pos[x], axis=1).min(), i, int(np.argmin(np.linalg.norm(p[0] - pos[x], axis=1)))) for i, p in enumerate(PATH)); c, rr, b_, _ = PATH[ptx[1]]; j = ptx[2]; ax_ = norm(c[min(j + 1, len(c) - 1)] - c[max(j - 1, 0)]); fk.append({'p': np.round(c[j], 4).tolist(), 'd': np.round(ax_, 3).tolist(), 'r': round(float(rr[j]), 4), 'b': round(float(b_[j] / BMAX), 4), 'sides': [sorted(set(gene[leaves(q)].tolist())) for q in (a, b)], 'n': [int(size[a]), int(size[b])]})
no = []                                                            # the forks the test refuses, the thickest of each bough first
for i in ids:
    x = [y for y in range(m, m + n) if not cut[y - m] and par[y] >= m and cut[par[y] - m] and gene[leaves(y)[0]] == i]
    for y in x: c = pos[y]; no.append({'e': i, 'p': np.round(c, 4).tolist(), 'r': round(float(rad[y]), 4), 'n': [int(size[q]) for q in ab[y - m]], 'sides': [sorted(int(v) for v in leaves(q)) for q in ab[y - m]] if i == 9 else []})
pack(sys.argv[2], {'wood': wood_, 'roots': root_, 'fine': fine_}, frame=FR, extra={'forks': fk, 'no': no, 'bmax': round(BMAX, 4), 'clouds': [{'e': int(i), 'c': np.round(LP[gene == i].mean(0), 3).tolist(), 'r': round(float(np.linalg.norm(LP[gene == i] - LP[gene == i].mean(0), axis=1).mean()), 3)} for i in ids], 'gap': round(gap, 4), 'seeds': np.round(G[SEEDS], 4).tolist()},
     more={'grain': i16(G), 'rank': rank.astype(np.uint8), 'who': who.astype(np.uint8), 'gao': u8(1 - np.clip((DEEP - .022) / .050, 0, 1)), 'gsh': u8(gsh), 'leafP': i16(LP), 'leafD': i16(L1, 1), 'leafU': i16(up, 1), 'leafS': LZ.astype(np.float32), 'leafB': (LB / BMAX).astype(np.float32), 'leafL': u8(o), 'gene': gene.astype(np.uint8), 'links': np.array(D['links'], np.uint16), 'rootEnd': i16(np.array([[*p[0][-1]] for p in THK]))})
