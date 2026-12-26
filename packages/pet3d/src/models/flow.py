"""flow.py: the vessels the sugar runs through: the reference's own where it has them (they are the cheapest way), and on from there the cheapest ways
through the body to some hundred places (generated: which small vessel runs where is made up). Each corner carries when the sugar gets there (0 to 1): up the
vein of an arm, the right heart, the lungs, the left heart, out along the arteries, back along the veins."""
import numpy as np, os
from scipy import ndimage as ni
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra
from scipy.interpolate import make_interp_spline
import os, sys; sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../tools/forms'))   # (the shared kit: tools/forms/README.md)
import kit; from kit import *; import vol
H3 = vol.H * 3

ARM = {}
def graph(inside, cost, d):
    """nodes: the coarse voxels inside; an edge to each of 26 neighbours, dear where cost is high"""
    id_ = np.full(inside.shape, -1); id_[inside] = np.arange(inside.sum()); I, J, W = [], [], []
    for o in [(i, j, k) for i in (-1, 0, 1) for j in (-1, 0, 1) for k in (-1, 0, 1) if (i, j, k) > (0, 0, 0)]:
        a = tuple(slice(max(0, -x), min(n, n - x)) for x, n in zip(o, id_.shape)); b = tuple(slice(max(0, x), min(n, n + x)) for x, n in zip(o, id_.shape)); p, q = id_[a], id_[b]; ok = (p >= 0) & (q >= 0); w = [d[tuple(slice(sl.start * 3 + 1 + m * x, (sl.stop - 1) * 3 + 2 + m * x, 3) for sl, x in zip(a, o))] < -.0015 for m in (1, 2)]; ok &= w[0] & w[1]; ok &= ~((ARM['m'][a] ^ ARM['m'][b]) & ARM['low'][a] & ARM['low'][b]);   # (an arm that hangs against the hip is no part of it)
        I.append(p[ok]); J.append(q[ok]); W.append(np.sqrt(sum(x * x for x in o)) * .5 * (cost[a][ok] + cost[b][ok]))
    I, J, W = map(np.concatenate, (I, J, W)); n = int(inside.sum()); return coo_matrix((np.r_[W, W], (np.r_[I, J], np.r_[J, I])), (n, n)).tocsr(), id_

def tree(d, inside, cost, root, targets, r0, rmax, sides, step, seed, power=.42, tip=.35):
    """stretches of a tree: [(points, radii, way from the root in metres)]"""
    X = np.stack(np.nonzero(inside), 1); P = vol.LO + (X * 3 + 1.5) * vol.H; from scipy.spatial import cKDTree; kd = cKDTree(P); R = kd.query(np.atleast_2d(root))[1]; T = np.unique(kd.query(targets)[1])
    for turn in range(4):   # (the ways found so far are cheaper the next time: they run together into trunks)
        G, _ = graph(inside, cost, d); D, pre, _ = dijkstra(G, directed=False, indices=R, return_predecessors=True, min_only=True); flow = np.zeros(len(P)); T = T[np.isfinite(D[T])]
        for t in T:
            v = t
            while v >= 0: flow[v] += 1; v = pre[v]
        if turn < 3: q = np.zeros(inside.shape); q[inside] = flow; q = ni.gaussian_filter(q, .6); cost = cost / (1 + .55 * np.sqrt(q))
    on = np.where(flow > 0)[0]; order = on[np.argsort(D[on])]; way = np.zeros(len(P))
    for v in order:
        if pre[v] >= 0: way[v] = way[pre[v]] + np.linalg.norm(P[v] - P[pre[v]])
    kids = np.zeros(len(P), int); np.add.at(kids, pre[on][pre[on] >= 0], 1); at = np.full(len(P), -1); at[on] = np.arange(len(on)); e = np.stack([at[on], at[np.maximum(pre[on], 0)]], 1)[pre[on] >= 0]; n = len(on); ew = flow[on][e[:, 0]] ** 1.6; pair = lambda v: coo_matrix((np.r_[v, v], (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), (n, n)).tocsr(); W = pair(np.ones(len(e))); dg = np.maximum(np.asarray(W.sum(1)).ravel(), 1); WF = pair(ew); df = np.maximum(np.asarray(WF.sum(1)).ravel(), 1e-9); x = P[on].copy(); end = dg < 2; w8 = np.full(n, .62)   # (the more runs through, the more it says where the way goes: a twig does not pull its trunk aside)
    for _ in range(26): x = np.where(end[:, None], x, x + ((WF @ x) / df[:, None] - x) * w8[:, None])
    nz = Noise(40 + seed); x = x + (np.stack([nz.fbm((x + [0, 0, k]).astype(F), .055, 2) for k in (0, 3, 6)], 1) * .016 + np.stack([nz.fbm((x + [0, 0, k]).astype(F), .016, 1) for k in (1, 4, 7)], 1) * .004) * np.clip(1.4 - np.minimum(r0 * flow[on] ** power, rmax) / .004, .1, 1)[:, None]
    rad = np.minimum(r0 * flow[on] ** power, rmax); w = way[on].copy()
    for _ in range(6): m = (W @ rad) / dg; rad = .5 * rad + .5 * m
    out = []; kid = {}
    for v in on:
        if pre[v] >= 0: kid.setdefault(pre[v], []).append(v)
    for g in [v for v in on if kids[v] != 1]:
        path = [g]; v = pre[g]
        while v >= 0: path.append(v); v = -1 if kids[v] > 1 else pre[v]
        if len(path) < 2: continue
        k = at[np.array(path)]; q, r, s = x[k], rad[k].copy(), w[k]
        if kids[g] == 0: m = min(6, len(k)); r[:m] *= np.linspace(tip, 1, m)
        L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))]; root_ = path[-1]
        # a side branch leaves its trunk slantwise, along the flow: it starts some way up inside the trunk and bends out
        sib = [c for c in kid.get(root_, ()) if c != path[-2]]
        if pre[root_] >= 0 and sib and flow[path[-2]] < .8 * max(flow[c] for c in sib):
            up = min(.55 * L[-1], .034); a_, l_ = root_, 0.
            while pre[a_] >= 0 and l_ < up: l_ += np.linalg.norm(x[at[a_]] - x[at[pre[a_]]]); a_ = pre[a_]
            j = max(1, int(np.searchsorted(L, L[-1] - up * .9))); A0, A1 = x[at[a_]], x[at[root_]]; C0 = q[j - 1]; tc = q[max(j - 2, 0)] - q[min(j, len(q) - 1)]; tc = tc / max(np.linalg.norm(tc), 1e-9); ta = (A1 - A0) / max(np.linalg.norm(A1 - A0), 1e-9); gap = np.linalg.norm(C0 - A0); u = np.linspace(1, 0, 9)[1:, None]
            h = (2 * u ** 3 - 3 * u ** 2 + 1) * A0 + (u ** 3 - 2 * u ** 2 + u) * ta * gap + (-2 * u ** 3 + 3 * u ** 2) * C0 + (u ** 3 - u ** 2) * tc * gap; v_ = u[:, 0]; q = np.r_[q[:j], h]; s = np.r_[s[:j], w[at[a_]] * (1 - v_) + s[j - 1] * v_]; r = np.r_[r[:j], np.minimum(np.full(8, r[j - 1]) * (1 + .25 * (1 - v_)), rad[at[root_]] * .8)]; L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))]
        keep = np.r_[True, np.diff(L) > 1e-6]; q, r, s, L = q[keep], r[keep], s[keep], L[keep]; c = max(4, int(L[-1] / step) + 3); u = np.linspace(0, L[-1], c); qs = make_interp_spline(L, q, k=min(3, len(L) - 1))(u); out.append((qs, np.interp(u, L, r), np.interp(u, L, s)))
    return out, lambda p: way[on][cKDTree(x).query(p)[1]]

def build(get, d, hi):
    dn = lambda m: m[:, :, :][1::3, 1::3, 1::3]; S = dn(d); inside = S < -.004; nz = Noise(12); X = np.stack(np.nonzero(np.ones(inside.shape, bool)), 1); P = (vol.LO + (X * 3 + 1.5) * vol.H).astype(F); wob = nz.fbm(P, .05, 2).reshape(inside.shape); wob2 = nz.fbm(P + 9, .05, 2).reshape(inside.shape); r = rng(31)
    z = np.load(os.path.expanduser('~/petraw/posed.npz')); from scipy.spatial import cKDTree; ARM['m'] = ((z['w'][cKDTree(z['v']).query(P, distance_upper_bound=.2)[1].clip(0, len(z['v']) - 1)] > .5).reshape(inside.shape)); ARM['low'] = P[:, 1].reshape(inside.shape) < .47
    grow = lambda k: dn(ni.binary_dilation(get(k), iterations=2)); org = dn(get('lungs')) | dn(get('brain')); heart = grow('lv') | grow('rv') | grow('atria') | grow('sept')
    from hra import Body; B = Body('VH_M_v110.glb')
    def mark(words, no=()):
        q = np.zeros(vol.N, bool)
        for i, p in B.P.items():
            n = p.split('/')[-1]
            if 'mesh' in B.J['nodes'][i] and ('blood_vasc' in p or 'aorta' in p) and any(w in n for w in words) and not any(w in n for w in no): v, _ = B.get(p); k = np.round((v - vol.LO) / vol.H - .5).astype(int); k = np.clip(k, 0, np.array(vol.N) - 1); q[k[:, 0], k[:, 1], k[:, 2]] = True
        return dn(ni.binary_dilation(q, iterations=2))
    A = mark(('artery', 'aort', 'trunk'), ('pulmonary', 'cardiac', 'coronary')) | grow('aorta'); V = mark(('vein', 'cava'), ('pulmonary', 'cardiac')) | grow('cava'); Y = P[:, 1].reshape(inside.shape); limb = (np.abs(P[:, 0]).reshape(inside.shape) > .17) | (Y < -.13)
    deep = 1 + np.where(limb, 5.0 * np.exp(S / .010), 1.2 * np.exp(S / .012)); sup = 1 + 2.2 * np.clip(-S - .012, 0, .05) / .02 + 6 * (S > -.006)
    mid = (dn(get('vert')) | dn(get('pelvis')) | ((np.abs(P[:, 0]).reshape(inside.shape) < .022) & (Y > .57) & (Y < .75))); deep = deep * np.where(mid, 4, 1)
    ca = np.where(A, .12, (deep * (1 + 1.5 * np.abs(wob))) * np.where(org | heart, 2.2, 1)); cv = np.where(V, .12, ((.5 * deep + .6 * sup) * (1 + 1.5 * np.abs(wob2))) * np.where(org | heart, 2.2, 1))
    def pick(m, n): i = np.where(m.ravel())[0]; return P[r.choice(i, n, replace=False)]
    k = 1.0 if hi else .5; body = inside & (S < -.006) & ~dn(get('lungs')) & ~heart; arm = body & (np.abs(P[:, 0]).reshape(body.shape) > .185) & (Y > -.19); leg = body & (Y < -.12) & ~arm; head = body & (Y > .66); tor = body & ~arm & ~leg & ~head; bone = dn(ni.binary_erosion(get('vert') | get('pelvis') | get('legs')))
    T = np.concatenate([pick(arm, int(210 * k)), pick(leg, int(330 * k)), pick(head & ~bone, int(230 * k)), pick(tor & ~bone, int(420 * k))]); st = .0105 if hi else .019; sd = lambda r: (9 if r > .004 else 7 if r > .0018 else 5 if r > .0009 else 4) if hi else (6 if r > .003 else 4 if r > .0012 else 3)
    ra, la = np.array([-.018, .50, .008]), np.array([.012, .515, -.022]); lo = [P[(grow('atria') & (P[:, 0].reshape(inside.shape) < 0)).ravel()], P[(grow('atria') & (P[:, 0].reshape(inside.shape) > .01)).ravel()]]; ra, la = lo[0].mean(0), lo[1].mean(0)
    al, da = tree(d, inside, ca, la, T, .00062, .0088, sd, st, 1); wm = max(s[2].max() for s in al); T2 = T + r.normal(size=T.shape) * .012; vl, dv = tree(d, inside, cv, ra, T2, .00066, .0098, sd, st, 2); wv = max(s[2].max() for s in vl)
    ms = []
    def put(L, when, col, least=0):
        for q, rr, w in L: m = tube(q.astype(F), rr.astype(F), sd(rr.max()), caps=False); t = when(cd(q, w, m.pos)); m.set(mem=(2 * t - 1).astype(F), col=lin(col), gloss=F(.7), room=F(0)); ms.append(m)
    def cd(q, w, p): from scipy.spatial import cKDTree; return w[cKDTree(q).query(p)[1]]
    put(al, lambda w: .36 + .50 * w / wm, '#b02c20'); put(vl, lambda w: .99 - .11 * w / wv, '#41508c')
    # the vein of the left arm, where the needle goes in: just under the skin, up to the heart
    el = np.array([.262, .165, .035]); i = np.argmin(np.where((S > -.009) & (S < -.004), np.linalg.norm(P - el, axis=1).reshape(S.shape), 9).ravel()); el = P[i]; cs = np.where(V & (Y > .4), .3, sup * (1 + np.abs(wob2))) ; il, di = tree(d, inside, cs, ra, el[None], .0032, .0046, sd, st, 3, tip=.8); wi = max(s[2].max() for s in il); put(il, lambda w: .15 - .15 * w / wi, '#4a5c9e')
    # the lungs: out along the arteries, back along the veins
    lu = dn(get('lungs')) | heart | (np.linalg.norm(P - [0, .5, -.02], axis=1).reshape(S.shape) < .06); tl = pick(dn(ni.binary_erosion(get('lungs'), iterations=3)), int(260 * k)); cl = 1 + 1.6 * np.abs(wob)
    pl, dp = tree(d, lu, cl, ra + [.02, 0, .02], tl, .00060, .0062, sd, st, 4); wp = max(s[2].max() for s in pl); put(pl, lambda w: .16 + .09 * w / wp, '#5a5590'); ql, dq = tree(d, lu, 1 + 1.6 * np.abs(wob2), la, tl + r.normal(size=tl.shape) * .008, .00060, .0060, sd, st, 5); wq = max(s[2].max() for s in ql); put(ql, lambda w: .35 - .08 * w / wq, '#a83a34')
    m = join(ms); say('vessels', m.tris, 'triangles'); return m, el
