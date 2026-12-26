# src/models/net_body.json: how the body's network lies in the two figures: where each of the eleven organs is taken hold of, and the way of each of the 25 cords, out of the body between the organs, over its front
# and in again, so that none goes through an organ. Lengths in the figure's own frame (fit.json: soles at y 0, +x the person's left, z to the front), millimetres.
#   HRA=<folder with the atlas's f2/m2.json and .bin> python3 packages/inside/src/models/net_body.py        (some two minutes; then node packages/inside/src/models/net_data.mjs)
# The network: Geist and others, Med 6, 100881 (2025), CC BY 4.0, Fig 2A (packages/pet/src/sets/data.js). Organs: Human Reference Atlas v1.10, CC BY 4.0. No thyroid, adrenal glands or buttock muscle in that file:
# their places are found from what they lie on (the windpipe under the larynx; the kidneys' upper ends; the skin of the seat).
import os, sys, json, heapq, re, numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); D = os.environ.get('HRA', '') + '/'; FIT = json.load(open(os.path.join(HERE, 'fit.json'))); PK = os.path.join(HERE, '..', '..', '..')
txt = open(os.path.join(PK, 'pet/src/sets/data.js')).read(); m = re.search(r'const PET_DATA = (\{.*?\});?\s*$', txt, re.S | re.M); PET = json.loads(m[1]); NET = [n for n in PET['nets'] if n['id'] == 'full'][0]; ORG = NET['organs']; E = NET['edges']
def placed(k, p):
    a = FIT[k]['atlas']; b = FIT[k]['bend']; q = (np.asarray(p, float) - a['from']) * a['scale'] + a['shift']; h = np.arange(len(b['x'])) * b['step']; X = np.interp(q[:, 1], h, b['x']); R = np.interp(q[:, 1], h, b['roll']); x = q[:, 0].copy(); q[:, 0] += X; q[:, 1] += x * R; return q
def atlas(k):
    H = json.load(open(D + dict(w='f', m='m')[k] + '2.json')); b = open(D + dict(w='f', m='m')[k] + '2.bin', 'rb').read()
    return {h['name']: (placed(k, np.frombuffer(b, np.float32, h['v'] * 3, h['off']).reshape(-1, 3)), np.frombuffer(b, np.uint32, h['t'] * 3, h['off'] + h['v'] * 12).reshape(-1, 3)) for h in H}
def dust(p, f, step):   # points all over a surface, no further apart than a step
    a, b, c = p[f[:, 0]], p[f[:, 1]], p[f[:, 2]]; l = np.sqrt(np.maximum(np.linalg.norm(np.cross(b - a, c - a), axis=1), 1e-12)); n = np.ceil(l / step).astype(int).clip(1, 40); o = [p]
    for k in np.unique(n):
        s = n == k; u = (np.arange(k) + .5) / k
        for i in u:
            for j in u: 
                if i + j <= 1: o.append(a[s] + (b[s] - a[s]) * i + (c[s] - a[s]) * j)
    return np.concatenate(o)
G = .003   # (the depth pictures' step)
def face(P, sign=1):   # what of a cloud of points is seen from the front (or the back): z over (x, y)
    ij = np.round(P[:, :2] / G).astype(int); lo = ij.min(0) - 1; ij -= lo; z = np.full(ij.max(0) + 2, -9.); np.maximum.at(z, (ij[:, 0], ij[:, 1]), P[:, 2] * sign); return lo, z, sign
def on(F, x, y):   # the place on that face over (x, y), and its way outwards; nearest filled cell
    lo, z, sg = F; i, j = np.argwhere(z > -8).T; q = np.argmin((( (i + lo[0]) * G - x) ** 2 + ((j + lo[1]) * G - y) ** 2)); i, j = i[q], j[q]; r = 3; w = z[max(i - r, 0):i + r + 1, max(j - r, 0):j + r + 1]; a, b = np.argwhere(w > z[i, j] - .012).T; v = w[a, b]
    A = np.c_[a * G, b * G, np.ones(len(a))]; s = np.linalg.lstsq(A, v, rcond=None)[0] if len(a) > 5 else [0, 0, 0]; n = np.array([-s[0], -s[1], 1.]); n /= np.linalg.norm(n); return np.array([(i + lo[0]) * G, (j + lo[1]) * G, z[i, j] * sg]), n * [1, 1, sg]
# how wide the cords take hold on each organ, metres
WIDE = dict(thyroid=.011, lungs=.036, heart=.024, liver=.034, spleen=.019, pancreas=.013, kidneys=.017, adrenal=.008, intestine=.042, marrow=.017, muscle=.034)
def holds(k, O):
    """[organ] -> [(place, way out, face)] one, or the person's right and left"""
    T = {n: dust(*O[n], .003) for n in O}; H = {}; mid = float(np.median(T['spine'][:, 0])); two = lambda P: [P[P[:, 0] < mid], P[P[:, 0] > mid]]
    def front(P, fx=.5, fy=.5): F = face(P); lo, hi = P.min(0), P.max(0); return (*on(F, lo[0] + fx * (hi[0] - lo[0]), lo[1] + fy * (hi[1] - lo[1])), F)
    H['lungs'] = [front(P, .5, .55) for P in two(T['lungs'])]; H['heart'] = [front(T['heart'], .55, .45)]; H['liver'] = [front(T['liver'], .33, .42)]; H['spleen'] = [front(T['spleen'], .6, .5)]; H['pancreas'] = [front(T['pancreas'], .5, .55)]; H['kidneys'] = [front(P, .5, .42) for P in two(T['kidneys'])]
    g = np.concatenate([T['gut']]); H['intestine'] = [front(g, .5, .5)]
    # adrenal glands: a cap on each kidney's upper end, a little towards the spine
    H['adrenal'] = []
    for P, s in zip(two(T['kidneys']), (1, -1)): t = P[P[:, 1] > np.quantile(P[:, 1], .985)].mean(0); c = t + [s * .010, .006, .004]; r = np.random.default_rng(1).normal(size=(900, 3)); r /= np.linalg.norm(r, axis=1)[:, None]; H['adrenal'].append((c + [0, 0, .006], np.array([0, 0, 1.]), face(c + r * [.014, .012, .006])))
    # thyroid: on the windpipe, just under the larynx, where the airway is narrowest between the voice box and the chest
    A = T['airway']; hs = np.arange(A[:, 1].max() - .10, A[:, 1].max() - .02, .003); wd = [np.ptp(A[abs(A[:, 1] - h) < .003][:, 0]) for h in hs]; h = hs[int(np.argmin(wd))]; q = A[abs(A[:, 1] - h) < .004]; c = np.array([q[:, 0].mean(), h, q[:, 2].max()]); r = np.random.default_rng(2).normal(size=(1500, 3)); r /= np.linalg.norm(r, axis=1)[:, None]; F = face(c + [0, 0, -.004] + r * [.024, .018, .010]); H['thyroid'] = [(*on(F, c[0], c[1]), F)]
    # marrow: the bodies of the five vertebrae of the loins, their front (between the lowest rib's vertebra and the pelvis: fixed shares of the spine's height)
    S = T['spine']; lo, hi = S[:, 1].min(), S[:, 1].max(); a, b = lo + (hi - lo) * .235, lo + (hi - lo) * .455; q = S[(S[:, 1] > a) & (S[:, 1] < b) & (abs(S[:, 0] - np.median(S[:, 0])) < .028)]; F = face(q); H['marrow'] = [(*on(F, float(np.median(q[:, 0])), (a + b) / 2), F)]
    # the buttock's muscle (gluteus maximus): 12 mm under the skin, at the outer back of the seat
    K = T['skin']; hy = O['bones'][0][:, 1]; tall = K[:, 1].max(); y = tall * .515; q = K[(abs(K[:, 1] - y) < .05) & (K[:, 0] > mid - .2) & (K[:, 0] < mid + .2)]; H['muscle'] = []
    for s in (-1, 1): r = q[(q[:, 0] - mid) * s > .03]; back = r[:, 2].min(); w = r[r[:, 2] < back + .075]; F = face(w, -1); x = mid + s * .115; p, n = on(F, x, y); H['muscle'].append((p - .012 * n, n, F))
    return H, T, mid
# ---- the ways: a grid of 7 mm over the trunk; dear through an organ, cheap before the body
S = .007
def field(k, T, mid):
    lo = np.array([mid - .26, .74 if k == 'w' else .80, -.17]); hi = np.array([mid + .26, 1.46 if k == 'w' else 1.62, .30]); n = np.ceil((hi - lo) / S).astype(int); occ = np.zeros(n, bool); body = np.zeros(n, bool)
    def put(P, A): i = np.floor((P - lo) / S).astype(int); ok = ((i >= 0) & (i < n)).all(1); i = i[ok]; A[i[:, 0], i[:, 1], i[:, 2]] = True
    for o in ('heart', 'lungs', 'liver', 'spleen', 'pancreas', 'kidneys', 'gut', 'colon', 'spine', 'bladder', 'airway', 'uterus', 'bones'):
        if o in T: put(T[o], occ)
    def fill(A):   # what cannot be reached from outside is inside
        out = np.zeros_like(A); out[0], out[-1], out[:, 0], out[:, -1], out[:, :, 0], out[:, :, -1] = (True,) * 6; out &= ~A
        while True:
            g = out.copy(); g[1:] |= out[:-1]; g[:-1] |= out[1:]; g[:, 1:] |= out[:, :-1]; g[:, :-1] |= out[:, 1:]; g[:, :, 1:] |= out[:, :, :-1]; g[:, :, :-1] |= out[:, :, 1:]; g &= ~A
            if (g == out).all(): return ~out
            out = g
    occ = fill(occ)
    K = T['skin']; zf = np.full(n[:2], -9.); i = np.floor((K[:, :2] - lo[:2]) / S).astype(int); ok = ((i >= 0) & (i < n[:2])).all(1); np.maximum.at(zf, (i[ok, 0], i[ok, 1]), K[ok, 2]); zz = lo[2] + (np.arange(n[2]) + .5) * S
    d = np.where(occ, 0, 9.)   # (how far from an organ, in steps, near enough)
    for _ in range(6):
        for ax in range(3): 
            a = np.moveaxis(d, ax, 0); a[1:] = np.minimum(a[1:], a[:-1] + 1); a[:-1] = np.minimum(a[:-1], a[1:] + 1)
    inside = zz[None, None, :] < zf[:, :, None]; c = np.where(inside, 2.2, 1.0) + np.where(occ, 14, 2.5 * np.exp(-d / 1.6)); c += np.where(~inside, 6 * np.clip(zz[None, None, :] - zf[:, :, None] - .035, 0, 9) / .1, 0)   # (before the body, but not far: how far it arches is the drawing's to say)
    c += np.where((zz < -.02)[None, None, :] & inside, .8, 0); side = np.abs(lo[0] + (np.arange(n[0]) + .5) * S - mid); c += 9 * np.clip((side - .085) / .05, 0, 2)[:, None, None]; return lo, n, c, occ, zf   # (and dear out to the flanks: over the front, never round the trunk like a hoop)
NB = [(a, b, c, np.sqrt(a * a + b * b + c * c) * S) for a in (-1, 0, 1) for b in (-1, 0, 1) for c in (-1, 0, 1) if (a, b, c) != (0, 0, 0)]
def way(fld, A, B):
    lo, n, c, *_ = fld; N = [int(v) for v in n]; ix = lambda p: tuple(int(v) for v in np.clip(np.floor((p - lo) / S), 0, n - 1)); goal = {ix(q[0]): i for i, q in enumerate(B)}; dist = {}; came = {}; H = []; c = c.tolist() if not isinstance(c, list) else c
    T = np.array([q[0] for q in B]); 
    for i, q in enumerate(A): s = ix(q[0]); dist[s] = 0; H.append((0, s, i)); came[s] = None
    done = set()
    while H:
        d, s, side = heapq.heappop(H); 
        if s in done: continue
        done.add(s)
        if s in goal:
            L = []; e = s
            while s is not None: L.append(lo + (np.array(s) + .5) * S); s = came[s]
            return np.array(L[::-1]), side, goal[e], d
        x, y, z = s; c0 = c[x][y][z]
        for a, b, e, l in NB:
            u, v, w = x + a, y + b, z + e
            if 0 <= u < N[0] and 0 <= v < N[1] and 0 <= w < N[2]:
                t = (u, v, w); g = d + l * .5 * (c0 + c[u][v][w])
                if g < dist.get(t, 1e9): dist[t] = g; came[t] = s; heapq.heappush(H, (g, t, side))
def even(L, n): s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(L, axis=0), axis=1))]; return np.stack([np.interp(np.linspace(0, s[-1], n), s, L[:, i]) for i in range(3)], 1)
def soft(L, times, w=.5):
    for _ in range(times): L = np.r_[L[:1], (1 - w) * L[1:-1] + w * .5 * (L[:-2] + L[2:]), L[-1:]]
    return L
def strands(w): return max(9, int(round(abs(w) * 60)))   # (a cord's hairs: as many as it is strong)
def roots(q, toward, n, wide, seed):   # where the hairs take hold: spread over the organ's face, thick about its middle on the other organ's side, thin further out, none beside another
    p, nrm, F = q; lo, z, sg = F; r = np.random.default_rng(seed); d = np.array(toward[:2]) - p[:2]; d /= max(np.linalg.norm(d), 1e-6); c = p[:2] + d * wide * .5; i, j = np.argwhere(z > -8).T; x, y = (i + lo[0]) * G, (j + lo[1]) * G; e = np.hypot(x - c[0], y - c[1]) / wide
    # (never at the very rim of what one sees: there the face falls away)
    zc = z[i, j]; rim = np.zeros(len(i)); 
    for a, b in ((2, 0), (-2, 0), (0, 2), (0, -2)): u, v = np.clip(i + a, 0, z.shape[0] - 1), np.clip(j + b, 0, z.shape[1] - 1); rim = np.maximum(rim, np.where(z[u, v] > -8, zc - z[u, v], 0))
    ok = np.where((e < 2.6) & (rim < .018))[0]; w = np.exp(-.5 * (e[ok] / 1.15) ** 2) + .03; gap = wide * 1.5 / np.sqrt(n); o = []
    for k in ok[np.argsort(r.exponential(size=len(ok)) / w)].tolist() * 2:
        if len(o) >= n: break
        P = np.array([x[k], y[k], zc[k] * sg]); 
        if all(np.linalg.norm(P - u) > gap for u in o): o.append(P)
        elif len(o) and r.random() < .002: gap *= .9
    while len(o) < n: k = ok[r.integers(len(ok))]; o.append(np.array([x[k], y[k], zc[k] * sg]))
    o = np.array(o); return o if sg > 0 else o - .012 * nrm
mm = lambda P: np.round(np.asarray(P) * 1000).astype(int).tolist()
out = {'about': 'written by models/net_body.py; millimetres, the figure\'s own frame (fit.json): per figure at: where an organ is taken hold of (of two the person\'s right and left), links in the order of PET_DATA (packages/pet): p: the cord\'s way, a, b: its strands\' ends', 'organs': ORG}
OLD = json.load(open(os.path.join(HERE, 'net_body.json'))) if '--roots' in sys.argv else None   # (--roots: the ways stay as they are, only where the hairs take hold is found again: seconds)
for k in 'wm':
    O = atlas(k); H, T, mid = holds(k, O); L = [None] * len(E)
    if not OLD: lo, n, c, occ, zf = field(k, T, mid); fl = (lo, n, c.tolist())
    for i, (a, b, w) in enumerate(E):
        st = lambda org: [(q[0] + q[1] * .012, q[1]) for q in H[org]]; ns = strands(w)
        if OLD: P = np.array(OLD[k]['links'][i]['p']) / 1000; sa, sb = (int(np.argmin([np.linalg.norm(q[0] - e) for q in H[o]])) for o, e in ((a, P[0]), (b, P[-1])))
        else: P, sa, sb, cost = way(fl, st(a), st(b))
        A, B = H[a][sa], H[b][sb]; ra, rb = roots(A, B[0], ns, WIDE[a], 10 + i), roots(B, A[0], ns, WIDE[b], 70 + i)
        if not OLD: P = np.r_[[A[0]], P[2:-2], [B[0]]] if len(P) > 6 else np.array([A[0], (A[0] + B[0]) / 2 + [0, 0, .03], B[0]]); P = soft(even(P, 40), 60); P[0], P[-1] = A[0], B[0]; P = even(P, 15)
        L[i] = dict(p=mm(P), a=mm(ra), b=mm(rb))
        print(k, a, b, w, 'sides', sa, sb, 'long', round(float(np.linalg.norm(np.diff(P, axis=0), axis=1).sum()), 3), 'front', round(float(P[:, 2].max()), 3), 'spread', round(float(np.ptp(ra[:, :2], axis=0).max()), 3), round(float(np.ptp(rb[:, :2], axis=0).max()), 3), flush=True)
    out[k] = dict(at={o: [mm(q[0]) for q in H[o]] for o in ORG}, out={o: [np.round(q[1], 2).tolist() for q in H[o]] for o in ORG}, links=L)
json.dump(out, open(os.path.join(HERE, 'net_body.json'), 'w'), separators=(',', ':'))
