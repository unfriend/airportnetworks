"""The nerve cell and its neighbours: real ones, from the H01 volume of the human temporal cortex (Shapson-Coe et al., Science 2024;
CC BY 4.0), traced through 5,000 slices for the electron microscope. The hero is cell 4873639924, a pyramidal neuron of layer 3, with
its real thorns (spines) and the places of its real synapses. Ours: the smoothing, the colours, the light, the turn (its trunk upright)
and the soft filling of the pits the tracing left in its body.
usage: python neuron.py [--only hero|wood]   -> data/neuron.bin, data/wood.bin   (raw files: ~/cdk5raw/h01, src/README.md)
"""
import csv, os, sys
from scipy import ndimage
from scipy.sparse import coo_matrix, diags
from kit import *
RAW = os.path.expanduser('~/cdk5raw/'); OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../data/'); HERO = 4873639924
SOMA = np.array([2875.6, 1641.1, 29.9]); TURN = np.radians(90 - 150.54); UNIT = 1 / 400; AT = np.array([0, -.46, 0]); KEY = norm(np.array([-.52, .74, .43]))   # (400 micrometres to the story's unit; the body a little below the middle)
c_, s_ = np.cos(TURN), np.sin(TURN); M = np.array([[c_, s_, 0], [-s_, c_, 0], [0, 0, 1]]); lay = lambda v: ((np.asarray(v, float) - SOMA) * [-1, -1, 1]) @ M   # micrometres, the body at 0, the trunk up
def weld(v, f, e=2e-3):   # (the traced mesh comes in blocks: the corners on their seams are the same place twice)
    q = np.round(v / e).astype(np.int64); _, i, inv = np.unique(q, axis=0, return_index=True, return_inverse=True); f = inv.ravel()[f]; return v[i], f[(f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 0] != f[:, 2])]
def raw(i, l): z = np.load(f'{RAW}h01/{i}_{l}.npz'); return weld(lay(z['v'] / 1000), z['f'].astype(np.int64))
def lap(n, f):
    e = np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]); W = coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (n, n)).tocsr(); W = ((W + W.T) > 0).astype(np.float32); return diags(1 / np.maximum(np.asarray(W.sum(1)).ravel(), 1)) @ W
def taubin(v, f, n, w=1.0):
    L = lap(len(v), f); w = np.asarray(w).reshape(-1, 1) if np.ndim(w) else w
    for _ in range(n): v = v + .55 * w * (L @ v - v); v = v - .57 * w * (L @ v - v)
    return v
def simp(v, f, tris, err=1.0, lock=False):
    import meshoptimizer as mo
    i = f.astype(np.uint32).ravel(); o = np.zeros_like(i); n = mo.simplify(o, i, v.astype(F), target_index_count=int(tris) * 3, target_error=err, options=1 if lock else 0); return o[:n].reshape(-1, 3).astype(np.int64)
def width(v, f, N):   # how thick the cell is behind each corner (micrometres)
    s = Scene([Mesh(v, f, N)]); d = np.zeros(len(v), F); T, B = onb(N.astype(F)); k = 0
    for h in hemi(5, 1): D = -(T * h[0] * .5 + B * h[1] * .5 + N * h[2]); q = s.e.run((v - N * .03).astype(F), norm(D).astype(F), query='DISTANCE'); d += np.minimum(q, 40); k += 1
    return d / k

def whole(v, f, gap=34., size=25., least=250, dense=22.):
    """The traced mesh made one: the tracing broke some branches into pieces a few micrometres apart. Each piece of some size is joined to the
    nearest one, over a gap by a plain tube as thick as its two ends (ours, and said so in the README); specks and pieces too far off go.
    Returns the corners, the triangles and the pairs of corners that tie piece to piece."""
    from scipy.sparse.csgraph import connected_components
    n = len(v); _, l = connected_components(coo_matrix((np.ones(2 * len(f)), (np.r_[f[:, 0], f[:, 1]], np.r_[f[:, 1], f[:, 2]])), (n, n)), False); c = np.bincount(l); sz = np.zeros(len(c)); at = np.argsort(l, kind='stable'); cut = np.r_[0, np.cumsum(c)]; mem = lambda q: at[cut[q]:cut[q + 1]]
    big = [q for q in np.argsort(-c) if c[q] >= least]; long = {q: np.linalg.norm(np.ptp(v[mem(q)], axis=0)) for q in big}; big = [q for q in big if long[q] > size and c[q] > dense * long[q]]   # (few corners for its length: a shred, not a branch)
    T = {q: cKDTree(v[mem(q)]) for q in big}; best = {q: (1e9, 0, 0) for q in big[1:]}; last = big[0]; keep = [last]; ties = []; new_ = []; V, FA = [v], [f]; m = n
    while best:
        for q in best:
            d, j = T[last].query(v[mem(q)]); k = d.argmin()
            if d[k] < best[q][0]: best[q] = (d[k], mem(q)[k], mem(last)[j[k]])
        q = min(best, key=lambda k: best[k][0]); d, a, b = best.pop(q)
        if d > gap: break
        keep.append(q); last = q; ties.append((a, b))
        if d > .35:
            E = []
            for i in (b, a): t = T[l[i]]; I = mem(l[i]); p0 = v[I[t.query_ball_point(v[i], 1.4)]]; p1 = v[I[t.query_ball_point(v[i], 6.)]]; c0 = p0.mean(0); u = c0 - p1.mean(0); E.append((c0, u / max(np.linalg.norm(u), 1e-6), np.clip(np.linalg.norm(p0 - c0, axis=1).mean() * .8, .22, .8)))
            (c0, u0, r0), (c1, u1, r1) = E; g_ = np.linalg.norm(c1 - c0); nseg = max(6, int(g_ / .7)); C = spline(np.array([c0 - u0 * .8, c0 + u0 * g_ * .22, c1 + u1 * g_ * .22, c1 - u1 * .8]), nseg); w_ = np.sin(np.arange(nseg)[:, None] * [.9, 1.3, 1.1] + a % 7) * .10; C = C + w_ * np.sin(np.linspace(0, np.pi, nseg))[:, None]; b_ = tube(C, np.linspace(r0, r1, nseg) * (1 + .10 * np.sin(np.arange(nseg) * 1.7 + a)), 8); V.append(b_.pos.astype(float)); FA.append(b_.idx + m); new_ += [(b, m), (a, m + 8 * nseg - 1)]; m += len(b_.pos)
    ok = np.isin(l, keep); F_ = np.concatenate([f[ok[f[:, 0]]]] + FA[1:]); v2 = np.concatenate(V); u, inv = np.unique(F_, return_inverse=True); new = np.full(m, -1); new[u] = np.arange(len(u)); say('whole', len(keep), 'of', len(c), 'pieces,', len(V) - 1, 'gaps closed'); return v2[u], inv.reshape(-1, 3), new[np.array([t for t in ties if np.linalg.norm(v[t[0]] - v[t[1]]) <= .35] + new_, int).reshape(-1, 2)]

def shreds(v, f):
    """Threads that the tracing left in tatters (thin, with few corners round them) go; whole() then ties together what hung on them."""
    from scipy.sparse.csgraph import connected_components
    n = len(v); w = width(v, f, Mesh(v, f).nrm.astype(np.float64)); near = cKDTree(v).query_ball_point(v, 4., return_length=True, workers=-1); thin = (near < 130) & (w < 3); k = thin[f].all(1); g = f[k]   # (a whole branch has hundreds of corners within 4 micrometres)
    l = connected_components(coo_matrix((np.ones(2 * len(g)), (np.r_[g[:, 0], g[:, 1]], np.r_[g[:, 1], g[:, 2]])), (n, n)), False)[1]; c = np.bincount(l); u = np.unique(l[g[:, 0]]); o = np.argsort(l, kind='stable'); cut = np.r_[0, np.cumsum(c)]; bad = [a for a in u if np.linalg.norm(np.ptp(v[o[cut[a]:cut[a + 1]]], axis=0)) > 3.5]
    say('shreds', len(bad), 'gone,', int(sum(c[a] for a in bad)), 'corners'); return f[~(k & np.isin(l[f[:, 0]], bad))]

def ways(v, f, ties, S, step=3.):
    """The inside ways: the cell's branches as a tree of points, each with the next one towards the body, and where on it each place S begins."""
    from scipy.sparse.csgraph import connected_components, dijkstra
    n = len(v); e = np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]], ties]); e = np.unique(np.sort(e, 1), axis=0); L_ = np.linalg.norm(v[e[:, 0]] - v[e[:, 1]], axis=1); G = coo_matrix((np.r_[L_, L_] + 1e-4, (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), (n, n)).tocsr()
    used = np.unique(f); r0 = int(used[np.linalg.norm(v[used], axis=1).argmin()]); d = dijkstra(G, indices=r0); bad = ~np.isfinite(d); d[bad] = d[~bad][cKDTree(v[~bad]).query(v[bad])[1]] if bad.any() else 0
    b = np.maximum(((d - 9) / step).astype(int), 0); same = b[e[:, 0]] == b[e[:, 1]]; q = e[same]; k, l = connected_components(coo_matrix((np.ones(len(q)), (q[:, 0], q[:, 1])), (n, n)), False); c = np.bincount(l); P = np.stack([np.bincount(l, v[:, j]) / c for j in range(3)], 1); B = np.zeros(k, int); B[l] = b; r = l[r0]; P[r] = 0
    x = e[~same]; x = np.where((b[x[:, 0]] > b[x[:, 1]])[:, None], x, x[:, ::-1]); up = {}; 
    for i, j in np.unique(np.stack([l[x[:, 0]], l[x[:, 1]]], 1), axis=0): up[i] = j if i not in up or c[j] > c[up[i]] else up[i]
    s = l[cKDTree(v[~bad]).query(S)[1]] if not bad.any() else l[np.where(~bad)[0][cKDTree(v[~bad]).query(S)[1]]]; use = {r}; ok = np.zeros(len(S), bool)
    for i, a in enumerate(s):
        w = []; 
        while a != r and a in up and a not in use: w.append(a); a = up[a]
        if a in use: ok[i] = True; use.update(w)
    N_ = sorted(use, key=lambda a: B[a]); at = {a: i for i, a in enumerate(N_)}; out = np.array([[*P[a], at[up[a]] if a != r else 0] for a in N_]); out[0, 3] = 0; s0 = np.array([at.get(a, 0) for a in s]); say('ways', len(out), 'points;', ok.sum(), 'of', len(S), 'places reach the body'); return out, s0, ok

def body(v, f):
    """The cell body made whole: its pits filled by the surface of a blurred solid, the branches kept as they are."""
    R = 17.; near = np.linalg.norm(v * [1, .8, 1], axis=1) < R + 4; h = .3; n = int(2 * (R + 6) / h); lo = -np.array([1, 1, 1]) * (R + 6)
    t = v[f[near[f].all(1)]]; s = Scene([Mesh(v, f, np.zeros_like(v))]); g = (np.stack(np.meshgrid(*[np.arange(n)] * 2, indexing='ij'), -1).reshape(-1, 2) + .5) * h; occ = np.zeros((n, n, n), F)
    for ax in range(3):   # inside by parity along each axis, two of three agree: small faults of the tracing drop out
        O = np.zeros((n * n, 3), F); o1, o2 = [a for a in range(3) if a != ax]; O[:, o1] = lo[o1] + g[:, 0]; O[:, o2] = lo[o2] + g[:, 1]; O[:, ax] = lo[ax]; D = np.zeros_like(O); D[:, ax] = 1; T = np.zeros(n * n, F); C = np.zeros((n * n, n), np.int16); live = np.ones(n * n, bool)
        for _ in range(24):
            d = s.e.run(np.where(np.arange(3) == ax, O + D * T[:, None], O).astype(F), D, query='DISTANCE'); ok = live & (d < 2 * (R + 6) - T); 
            if not ok.any(): break
            T = np.where(ok, T + d + 1e-3, T); k = np.minimum(((T[ok]) / h).astype(int), n - 1); C[np.where(ok)[0], k] += 1; live = ok
        ins = (np.cumsum(C, 1) % 2 == 1) & (np.sum(C, 1, keepdims=True) % 2 == 0); occ += np.moveaxis(ins.reshape(n, n, n), 2, ax).astype(F)
    A = occ >= 2; A = ndimage.binary_closing(A, iterations=9); A = ndimage.binary_fill_holes(A); A = ndimage.binary_opening(A, iterations=7); lab, k = ndimage.label(A); c = np.bincount(lab.ravel()); c[0] = 0; A = lab == c.argmax(); G = ndimage.gaussian_filter(A.astype(F), 3.2)
    return G, lo, h

RINGS = {'': [(0, 26, 6000), (26, 75, 46000), (75, 130, 26000), (130, 1e9, 42000)], '_hi': [(0, 26, 16000), (26, 75, 150000), (75, 130, 90000), (130, 1e9, 120000)]}
def hero(size=''):
    v, f = raw(HERO, 2); say('raw', len(f)); f = shreds(v, f); v, f, ties = whole(v, f); n = len(v)
    N = nrm = Mesh(v, f).nrm.astype(np.float64); w = width(v, f, N); L = lap(n, f)
    for _ in range(8): w = L @ w
    thick = smoothstep(1.2, 6, w)
    v = taubin(v, f, 3 if not size else 2, .8); v = taubin(v, f, 40, thick); say('smooth')
    # the body: corners inside or near the filled solid go to its surface
    G, lo, h = body(v, f); val = lambda x: ndimage.map_coordinates(G, ((x - lo) / h - .5).T, order=1, mode='constant'); far = np.linalg.norm(v, axis=1) < 22; k = np.where(far)[0]; x = v[k].copy(); g0 = val(x); 
    for _ in range(14):
        gr = np.stack([val(x + d) - val(x - d) for d in np.eye(3) * .3], 1) / .6; m = np.linalg.norm(gr, axis=1, keepdims=True); step = np.clip((.5 - val(x))[:, None] * gr / np.maximum(m ** 2, 1e-3), -.6, .6); x = x + step * (m > .02)
    near = smoothstep(2.4, .8, np.linalg.norm(x - v[k], axis=1)) * smoothstep(.02, .3, g0) + (g0 > .5); near = np.clip(near, 0, 1); wgt = np.zeros(n); wgt[k] = near
    for _ in range(12): wgt = L @ wgt
    y = v.copy(); y[k] = x; v = v + (y - v) * wgt[:, None]; v = taubin(v, f, 12, np.clip(thick + wgt, 0, 1)); say('body')
    N = Mesh(v, f).nrm.astype(np.float64)
    for _ in range(3): N = norm(.4 * N + .6 * (L @ N))
    # fewer triangles, more of them near the body, where the story looks; loose specks go
    dist = np.linalg.norm(v * [1, .85, 1], axis=1); fd = dist[f].min(1); rings = RINGS[size]
    v = v + N * (.20 * smoothstep(1.7, .5, w))[:, None]   # (the thinnest a little stouter, so that they are seen)
    F2 = np.concatenate([simp(v, f[(fd >= a) & (fd < b)], t, lock=True) for a, b, t in rings]); say('simplified', len(F2))
    m = pieces(Mesh(v, F2, N, w=w), 12); rad = m.at['w'] / 2
    # a corner of a spine: far out for how thin it is
    syn = np.array([[float(r[k]) for k in ('x', 'y', 'z')] for r in csv.DictReader(open(RAW + 'h01_syn.csv')) if r['104'] == str(HERO) and r['prepost'] == 'post']) * [.008, .008, .033]
    syn = lay(syn); d, i = cKDTree(v).query(syn); ok = d < 1.2; S = v[i[ok]] + N[i[ok]] * .1; say('synapses', len(syn), 'on it', ok.sum())
    p = (m.pos * UNIT + AT).astype(F); m2 = Mesh(p, m.idx, m.nrm); bake(m2, Scene([m2]), KEY, rays=128, reach=.05, thick=.004, soft=.2, eps=2e-4); even(m2, 'ao'); even(m2, 'key')
    nz = Noise(3); big = smoothstep(1.0, 9, m.at['w']); axon = np.zeros(len(p)); col = lin('#e9b48c') * (1 - big[:, None]) + lin('#f0cdb0') * big[:, None]; col = col * (1 + .12 * nz.fbm(m.pos, .08, 3))[:, None]
    m2.set(col=np.clip(col, 0, 1), gloss=F(.42), thin=np.clip(m2.at['thin'] * .9 + .25 * smoothstep(3, .6, m.at['w']), 0, 1), room=F(0), mem=F(1))
    r = rng(2); keep = r.permutation(len(S)); S = S[keep][:1100]; W_, s0, ok = ways(v, f, ties, S); S = S[ok][:900]; s0 = s0[ok][:900]; S = (S * UNIT + AT).astype(F); W_[:, :3] = W_[:, :3] * UNIT + AT
    # the lamps' way when they come loose: from the skin into the body, ending round or in the nucleus
    pack(OUT + f'neuron{size}.bin', {'hero': m2}, more={'syn': S.ravel(), 'way': W_.astype(F).ravel(), 'from': s0.astype(F)}, extra={'unit': UNIT, 'at': AT.tolist(), 'syn': int(len(S)), 'incoming': int(len(syn))}, frame=float(np.abs(p).max()))

WOOD = {'': 62000, '_hi': 210000}
def wood(size=''):
    """Its neighbours: the proofread cells of the same volume that stand nearest, each where it really stands."""
    import glob
    ids = [int(os.path.basename(p).split('_')[0]) for p in glob.glob(RAW + 'h01/*_3.npz')]; got = []; nz = Noise(6); r = rng(4)
    for i in sorted(ids):
        if i == HERO: continue
        v, f = raw(i, 3); v, f, _ = whole(v, f, 14., 18., 60, 5.); w = width(v, f, Mesh(v, f).nrm.astype(np.float64)); k = np.argsort(-w)[:max(20, len(w) // 200)]; so = np.median(v[k], 0)
        if np.linalg.norm(so[:2]) < 760: got.append((np.linalg.norm(so[:2]), i, v, f, w, so))
    got.sort(key=lambda a: a[0]); say(len(got), 'neighbours'); share = np.array([len(a[3]) ** .75 for a in got]); share = share / share.sum() * WOOD[size]; ms = []; cols = ['#8fa3d8', '#7f8fc9', '#9c93cf', '#7aa0c8', '#a58fc4', '#88b0cc']; pk = lambda k: lin(cols[k % len(cols)])
    for k, (d, i, v, f, w, so) in enumerate(got):
        v = taubin(v, f, 3); N = Mesh(v, f).nrm; v = v + N * (.30 * smoothstep(2.2, .5, w))[:, None]; m = pieces(Mesh(v, simp(v, f, share[k], 4.0), N, w=w), 6); c = pk(r.integers(6)) * (1 + .10 * nz.fbm(m.pos, .05, 2))[:, None]
        m.pos = (m.pos * UNIT + AT).astype(F); m.set(col=np.clip(c, 0, 1), gloss=F(.3), room=F(min(15, int(k / len(got) * 16))), mem=F(1)); ms.append(m)
    s = Scene(ms); n = 0
    for m in ms: bake(m, s, KEY, rays=48, reach=.08, thick=.004, soft=.2, eps=3e-4, key_rays=8); m.at['thin'] = np.clip(m.at['thin'] + .2, 0, 1)
    m = join(ms); say('wood', m.tris); pack(OUT + f'wood{size}.bin', {'wood': m}, extra={'cells': len(got), 'somas': [[round(float(x), 4) for x in a[5] * UNIT + AT] for a in got]}, frame=float(np.abs(m.pos).max()))
if __name__ == '__main__':
    o = sys.argv[sys.argv.index('--only') + 1] if '--only' in sys.argv else ''
    if o != 'wood': [hero(s) for s in ('', '_hi')]
    if o != 'hero': [wood(s) for s in ('', '_hi')]
