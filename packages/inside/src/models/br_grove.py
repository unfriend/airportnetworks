"""What stands round the one measured cell (the way down the brain: src/notes/br_cell.md): its neighbours, drawn by us as lines with a thickness, which the set gives their skin (sets/br_grove.js), and the measured
cell's own branches as one unbroken net of lines (packages/cdk5live, data/neuron_hi.bin: H01 release, Shapson-Coe et al., Science 2024, CC BY 4.0), so that no piece of it stands alone where its traced skin has holes.
Ours, from published numbers (notes/br_block.md, "The numbers"): pyramidal cells with a trunk to the skin and four to seven branches from the foot, a few cells of other kinds with branches to all sides, star-shaped glia
of 40 to 60 micrometres with their feet on the vessels, small round glia, a joined net of the finest vessels (5 to 7 micrometres wide), long thin cables. Micrometres, block frame (br_grow.py); the cut stands at z -150.
  python br_grove.py   -> data/br_grove.bin"""
from br_grow import *
from br_cell import tree, cell
from br_wall import SOMA, THORN
from scipy import ndimage
class Lines:
    def __init__(s): s.P, s.R, s.C, s.S, s.n = [], [], [], [], []
    def add(s, P, R, c, sides): s.P.append(np.asarray(P, float)); s.R.append(np.broadcast_to(np.asarray(R, float), (len(P),)).copy()); s.C.append(np.asarray(c, float)); s.S.append(sides); s.n.append(len(P))
    def walks(s, W, c, sides, thin=1):
        W = thinned(W, thin)
        for i, (a, b) in enumerate(zip(W[1][:-1], W[1][1:])): s.add(W[0][a:b], W[2][a:b], c, sides)
        return W
def pyramid(L, r, p, h, c, fine, key, gold):
    up = norm(np.array([r.normal(0, .06), 1., r.normal(0, .05)])[None])[0]; side = norm(np.cross(up, r.normal(size=3))[None])[0]; w3 = np.cross(up, side); prof = np.array([(-1.02, .06), (-.93, .46), (-.70, .77), (-.36, .96), (0, 1.), (.42, .87), (.85, .67), (1.35, .48), (2.1, .35), (3.2, .27)]); L.add(p + np.outer(prof[:, 0] * h, up), prof[:, 1] * h, c, 10 if fine else 7)
    top = p + up * 3.1 * h; reach = max(60., -p[1] - r.uniform(70, 190) - 3.1 * h); T = walks(top[None], up[None], reach, h * .27, h * .15, np.array([[0, 1., 0]]), .0035, .035, 26., mix_(key, 3)); L.walks(T, c * .95, 6 if fine else 5)
    e = T[0][-1]; tuft = walks(np.repeat(e[None], 5, 0), norm(np.array([0, .8, 0]) + r.normal(0, .55, (5, 3)) * [1, .4, .6]), r.uniform(70, 170, 5), h * .13, .35, np.tile([[0, 1., 0]], (5, 1)), .001, .06, 22., mix_(np.arange(5), key, 4)); L.walks(tuft, c * .9, 4)
    m, q, w, rt, k = points_on(T, 7 if fine else 3, .02, .55, 5); O = walks(q, norm(w * .5 + way_(k, 6) * [1, .5, .8]), 50 + 110 * u_(k, 7), np.minimum(rt * .5, .9), .34, None, 0, .07, 13. if fine else 24., k); L.walks(O, c * .9, 4)
    n = r.integers(5, 8) if fine else 4; a = (np.arange(n) + r.uniform(-.25, .25, n)) / n * 2 * np.pi; fall = r.uniform(-.85, .10, n); D = norm(np.outer(np.cos(a), side) + np.outer(np.sin(a) * .75, w3) + np.outer(fall, up)); B = walks(p + D * h * .30 - up * h * .42, D, r.uniform(75, 150, n), h * .44, .55, np.tile(-up[None], (n, 1)), .0012, .055, 11. if fine else 20., mix_(np.arange(n), key, 8), 3.2); L.walks(B, c * .95, 6 if fine else 5)
    m, q, w, rt, k = points_on(B, 2.2 if fine else 1., .12, .6, 9); O = walks(q, norm(w + .75 * way_(k, 10)), 45 + 80 * u_(k, 11), np.minimum(rt * .75, 1.1), .32, None, 0, .07, 13. if fine else 24., k); L.walks(O, c * .9, 4)
    if fine: m, q, w, rt, k = points_on(O, .9, .2, .6, 12); L.walks(walks(q, norm(w + .8 * way_(k, 13)), 30 + 45 * u_(k, 14), np.minimum(rt * .8, .6), .3, None, 0, .08, 14., k), c * .85, 3)
    L.walks(walks((p - up * h)[None], (-up)[None], r.uniform(160, 420), .75, .42, -np.array([[0, 1., 0]]), .001, .05, 30., mix_(key, 15)), c * .9, 4)
def other(L, r, p, h, c, key):
    L.add(p + np.outer(np.array([-1, -.86, -.5, 0, .5, .86, 1]) * h * 1.12, [0, 1., 0]), np.array([.04, .5, .86, 1, .86, .5, .04]) * h, c, 9); n = 6; D = norm(way_(mix_(np.arange(n), key)) * [1, 1.3, .7]); B = walks(p + D * h * .4, D, r.uniform(60, 130, n), h * .30, .45, None, 0, .085, 11., mix_(np.arange(n), key, 2), 2.6); L.walks(B, c * .95, 5); m, q, w, rt, k = points_on(B, 2.4, .15, .75, 3); L.walks(walks(q, norm(w + .8 * way_(k, 4)), 30 + 60 * u_(k, 5), np.minimum(rt * .75, .8), .3, None, 0, .09, 12., k), c * .9, 4)
def star(L, r, p, c, key, ves):
    """a star-shaped glia cell: a small body, a dozen thick short arms that part again and again; one or two with a foot on a vessel"""
    h = r.uniform(3.6, 4.4); L.add(p + np.outer(np.array([-1, -.8, -.3, .3, .8, 1]) * h, [0, 1., 0]), np.array([.05, .6, .95, .95, .6, .05]) * h, c, 7); n = 15; D = norm(way_(mix_(np.arange(n), key)) * [1, 1, .8]); B = walks(p + D * h * .55, D, r.uniform(13, 24, n), 1.15, .6, None, 0, .10, 5., mix_(np.arange(n), key, 2)); L.walks(B, c, 4)
    m, q, w, rt, k = points_on(B, 3.1, .35, 1., 3); O = walks(q, norm(w + .8 * way_(k, 4)), 6 + 13 * u_(k, 5), rt * .75, .25, None, 0, .12, 5., k); L.walks(O, c * .92, 3); m, q, w, rt, k = points_on(O, 1.1, .3, .9, 6); L.walks(walks(q, norm(w + .9 * way_(k, 7)), 4 + 7 * u_(k, 8), .36, .2, None, 0, .1, 5., k), c * .85, 3)
    d = np.linalg.norm(ves - p, axis=1); o = np.argsort(d)[:60]
    for g in (0, 1):
        e = ves[o[g * 25]]; l = np.linalg.norm(e - p)
        if l > 60: continue
        t = np.linspace(0, 1, 7)[:, None]; v = norm((e - p)[None])[0]; f = p + (e - p) * t + np.cross(v, way_(np.array([key + g]))[0]) * np.sin(np.pi * t) * l * .12; L.add(f, np.array([1.7, 1.1, .9, .85, .95, 1.6, 2.9]), c, 5)
def vessels(r, tg):
    """the finest vessels: places evenly apart, each tied to its nearest, no end left open; the joints rounded off, all of them led round the measured cell and round the place the way goes to"""
    X = np.array([1500., 1500., 190.]); lo = np.array([-750., -1560., -146.]); n = 250; Q = lo + r.random((n, 3)) * X
    for _ in range(40): t = cKDTree(Q); d, j = t.query(Q, k=8); v = Q[:, None] - Q[j[:, 1:]]; l = np.linalg.norm(v, axis=2, keepdims=True) + 1e-6; Q = np.clip(Q + (v / l * np.clip(106 - l, 0, None)).sum(1) * .15, lo, lo + X)
    d, j = cKDTree(Q).query(Q, k=11); E = {}; arms = [[] for _ in range(n)]; wide = lambda a, v: all(v @ w < .05 for w in arms[a])   # (no two leave a joint side by side: each bend stays round)
    for k in range(1, 11):
        for a in range(n):
            b = int(j[a, k]); v = (Q[b] - Q[a]) / max(d[a, k], 1e-6); e = (min(a, b), max(a, b))
            if len(arms[a]) < 3 and len(arms[b]) < 3 and e not in E and d[a, k] < 270 and wide(a, v) and wide(b, -v): E[e] = 1; arms[a].append(v); arms[b].append(-v)
    rim = (np.abs(Q[:, 0]) > 640) | (Q[:, 1] < -1450) | (Q[:, 1] > -170); E = np.array(sorted(E))
    def whole(E):   # (a place with one vessel only is an end that hangs in the open)
        while True:
            g = np.bincount(E.ravel(), minlength=n); bad = ((g[E] == 1) & ~rim[E]).any(1)
            if not bad.any(): return E, g
            E = E[~bad]
    m = 25; u = np.linspace(0, 1, m)[None, :, None]; side = r.normal(size=(len(E), 3)), r.normal(size=(len(E), 3)); keep = np.ones(len(E), bool)
    for turn in range(3):
        E, side = E[keep], [q[keep] for q in side]; E0 = E; E, g = whole(E); k = np.array([tuple(e) in set(map(tuple, E)) for e in E0]); side = [q[k] for q in side]; A, B = Q[E[:, 0]], Q[E[:, 1]]; l = np.linalg.norm(B - A, axis=1)[:, None]; P = A[:, None] * (1 - u) + B[:, None] * u + (norm(side[0]) * l * .30 * [1, 1, .6])[:, None] * np.sin(np.pi * u) + (norm(side[1]) * l * .16 * [1, 1, .6])[:, None] * np.sin(2 * np.pi * u); w = np.maximum(np.bincount(E.ravel(), minlength=n), 1)[:, None]
        for it in range(170):
            for e, f in ((.5, .25),): q = np.zeros_like(Q); np.add.at(q, E[:, 0], P[:, 1]); np.add.at(q, E[:, 1], P[:, -2]); q /= w; P[:, 0] = q[E[:, 0]]; P[:, -1] = q[E[:, 1]]; P[:, 1:-1] = e * P[:, 1:-1] + f * (P[:, :-2] + P[:, 2:])
            if it < 150 and it % 3 == 0:
                f = P.reshape(-1, 3); d, i = tg.query(f, distance_upper_bound=13.); k = np.isfinite(d); v = f[k] - tg.data[i[k]]; f[k] += v / (d[k][:, None] + 1e-3) * (13. - d[k])[:, None] * .5; c = np.hypot(f[:, 0] - THORN[0], f[:, 1] - THORN[1]); f[:, 2] = np.where((c < 78) & (f[:, 2] > -80), f[:, 2] - 4., f[:, 2]); f[:, 2] = np.clip(f[:, 2], -144, 60); P = f.reshape(P.shape)
        c = np.hypot(P[..., 0] - THORN[0], P[..., 1] - THORN[1]); keep = (tg.query(P.reshape(-1, 3))[0].reshape(P.shape[:2]).min(1) > 5.) & ((c > 60) | (P[..., 2] < -60)).all(1)
        if keep.all(): break
    w = P[:, 1:-1] - P[:, :-2]; v = P[:, 2:] - P[:, 1:-1]; say('vessels', len(P), 'sharpest bends', np.degrees(np.arccos(np.clip((norm(w.reshape(-1, 3)) * norm(v.reshape(-1, 3))).sum(1), -1, 1))).max().round(0), 'left out', int((~keep).sum())); return P[keep], r.uniform(2.7, 3.5, keep.sum())
def gold():
    """the measured cell as lines: its tree walked from tip to stem, how thick by how far its traced skin lies from it"""
    W, up = tree(); hi, _ = cell('neuron_hi'); d, i = cKDTree(W).query(hi.pos); n = len(W); R = np.full(n, np.nan); o = np.argsort(i); c = np.bincount(i, minlength=n); s = np.r_[0, np.cumsum(c)]
    for k in range(n):
        if c[k] > 5: R[k] = np.percentile(d[o[s[k]:s[k + 1]]], 35)
    root = np.where((up < 0) | (up == np.arange(n)))[0]; par = up.copy(); par[root] = -1; kids = [[] for _ in range(n)]
    for a in range(n):
        if par[a] >= 0: kids[par[a]].append(a)
    size = np.ones(n); order = []; st = list(root)
    while st: a = st.pop(); order.append(a); st += kids[a]
    for a in order[::-1]:
        if par[a] >= 0: size[par[a]] += size[a]
    R = np.where(np.isnan(R), .5, R); out = []; st = [(a, -1) for a in root]
    while st:
        a, frm = st.pop(); c = [frm, a] if frm >= 0 else [a]
        while kids[a]:
            k = sorted(kids[a], key=lambda q: -size[q]); st += [(q, a) for q in k[1:]]; a = k[0]; c.append(a)
        c = np.array(c)
        if len(c) < 3: continue
        P = W[c]; rr = ndimage.gaussian_filter1d(ndimage.median_filter(R[c], 9, mode='nearest'), 3, mode='nearest'); rr = np.clip(rr, .22, 3.2); l = np.linalg.norm(P - SOMA, axis=1); rr = np.where(l < 14, np.minimum(rr, 2.2), rr); rr[-1] *= .4; P = np.stack([ndimage.gaussian_filter1d(P[:, q], .8, mode='nearest') for q in range(3)], 1); P[0] = W[c[0]]; k = np.unique(np.r_[np.arange(0, len(c), 3), len(c) - 1]); out.append((P[k], rr[k] * .86))
    say('the measured cell: lines', len(out), 'points', sum(len(p) for p, _ in out), 'thick', np.percentile(np.concatenate([q for _, q in out]), [5, 50, 95]).round(2)); return out, W
def make():
    r = rng(41); G, W = gold(); L = Lines(); tg = cKDTree(W); V, vr = vessels(r, tg); vt = V.reshape(-1, 3); clear = lambda p, a: np.hypot(p[..., 0] - THORN[0], p[..., 1] - THORN[1]) > a; SHIP = len(V)
    for p, q in zip(V, vr): L.add(p, q, lin('#7a2c2c') * r.uniform(.8, 1.15), 8)
    have = [SOMA]; near_ = []; tones = [lin(c) for c in ('#b58d88', '#c3a094', '#a77f86', '#cdb0a0', '#97737f')]; k = 0; done = dict(near=0, mid=0, far=0, other=0, star=0, small=0); tv = cKDTree(vt)
    want = [('near', 9), ('mid', 14), ('far', 9), ('other', 7), ('star', 18), ('small', 26)]
    for what, n in want:
        t = 0
        while done[what] < n and t < 9000:
            t += 1; k += 1; z = dict(near=r.uniform(12, 62), mid=r.uniform(-85, -10), far=r.uniform(-140, -95), other=r.uniform(-110, 30), star=r.uniform(-120, 45), small=r.uniform(-135, 40))[what]; wide = 760 if what in ('far', 'mid') else 560; p = np.array([r.uniform(-wide, wide), r.uniform(-1440, -250), z]); h = r.uniform(8.2, 10.8) * (1.25 if p[1] < -1650 else 1) if what in ('near', 'mid', 'far') else 5.6; a = abs(p[0]); rad = np.hypot(p[0] - 20, p[1] - SOMA[1])
            if what == 'near' and rad < 190 or z > -20 and rad < 95: continue
            if tg.query(p)[0] < (34 if what in ('near', 'mid', 'far') else 17) or min(np.linalg.norm(q - p) for q in have) < (62 if what in ('near', 'mid', 'far') else 30) or tv.query(p)[0] < h + 5: continue
            if not (clear(p, 74) or z < -80): continue
            have.append(p); done[what] += 1; near_.append(p) if what == 'near' else None; c = tones[r.integers(5)] * r.uniform(.8, 1.1)
            if what in ('near', 'mid', 'far'): pyramid(L, r, p, h, c, what != 'far', k, tg)
            elif what == 'other': other(L, r, p, r.uniform(5.2, 6.8), lin('#a08a9c') * r.uniform(.85, 1.1), k)
            elif what == 'star': star(L, r, p, lin('#7f86a6') * r.uniform(.85, 1.15), k, V.reshape(-1, 3))
            else: hh = r.uniform(3.0, 3.8); c = lin('#8e8498') * r.uniform(.8, 1.1); L.add(p + np.outer(np.array([-1, -.8, -.3, .3, .8, 1]) * hh, [0, 1., 0]), np.array([.05, .6, .95, .95, .6, .05]) * hh, c, 7); L.walks(walks(np.repeat(p[None], 5, 0), way_(mix_(np.arange(5), k)), r.uniform(14, 34, 5), .5, .25, None, 0, .1, 7., mix_(np.arange(5), k, 1)), c * .9, 3)
    say('stand', done); n = 190; q = np.stack([r.uniform(-700, 700, n), r.uniform(-1500, -200, n), r.uniform(-140, 20, n)], 1); D = norm(np.stack([r.normal(0, .8, n), r.choice([-1, 1], n), r.normal(0, .15, n)], 1)); A = walks(q, D, r.uniform(120, 420, n), .40, .28, None, 0, .16, 19., 77)
    for a, b in zip(A[1][:-1], A[1][1:]): t = np.arange(b - a); L.add(A[0][a:b], .30 + .42 * (r.random(b - a) < .28) * (t > 0) * (t < b - a - 1), lin('#9c7f7c') * r.uniform(.6, 1.), 4)   # (thin, winding, with a knob here and there)
    # what would stand in the measured cell's own branches, or before the place the way goes to, stops short of it
    P2, R2, C2, S2 = [], [], [], []
    for g, (P, R, c, s) in enumerate(zip(L.P, L.R, L.C, L.S)):
        if g < SHIP: P2.append(P); R2.append(R); C2.append(c); S2.append(s); continue   # (the vessels are led round it as they are)
        d = tg.query(P)[0]; bad = (d < R + 1.6) | ((~clear(P, 46)) & (P[:, 2] > -60)) | (P[:, 1] > -8) | (P[:, 2] > 78) | (P[:, 2] < -149); j = np.where(bad)[0]; P, R = (P[:j[0]], R[:j[0]].copy()) if len(j) else (P, R)
        if len(P) < 3: continue
        if len(j): R[-1] *= .3
        P2.append(P); R2.append(R); C2.append(c); S2.append(s)
    say('near pyramids', np.round(near_).astype(int).tolist()); return (P2, R2, C2, S2), G, SHIP
def pack():
    import io; (P, R, C, S), G, SHIP = make(); tris = sum((len(p) - 1) * s * 2 for p, s in zip(P, S)); tg = sum((len(p) - 1) * 10 for p, _ in G); say('neighbours: lines', len(P), 'points', sum(map(len, P)), 'triangles', tris, 'the cell', tg); q = lambda A: np.clip(np.round(np.concatenate(A) * 20), -32767, 32767).astype(np.int16); half = lambda A: np.concatenate(A).astype(np.float16).view(np.uint16)
    dd = lambda A: np.concatenate([np.diff(a, axis=0, prepend=np.zeros((1, 3), a.dtype)) for a in (np.round(np.asarray(p) * 20).astype(np.int32) for p in A)]).astype(np.int16)   # (each point as a step from the last one: small numbers pack well)
    far = np.concatenate([np.zeros(0)] + [np.linalg.norm(p - SOMA, axis=1) for p, _ in G]); film(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'data', 'br_grove.bin'), arrays=dict(p=dd(P).T.ravel(), r=np.concatenate(R).astype(np.float16).view(np.uint16), n=np.array([len(p) for p in P], np.uint16), c=np.clip(np.sqrt(np.array(C)) * 255 + .5, 0, 255).astype(np.uint8).ravel(), s=np.array(S, np.uint8), gp=dd([p for p, _ in G]).T.ravel(), gr=np.concatenate([q for _, q in G]).astype(np.float16).view(np.uint16), gn=np.array([len(p) for p, _ in G], np.uint16)), meta=dict(step=20, vessels=int(SHIP)))
if __name__ == '__main__': pack()
