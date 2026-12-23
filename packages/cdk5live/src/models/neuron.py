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
    v, f = raw(HERO, 2); say('raw', len(f)); n = len(v)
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
    v = v + N * (.13 * smoothstep(1.6, .5, w))[:, None]   # (the thinnest a little stouter, so that they are seen)
    F2 = np.concatenate([simp(v, f[(fd >= a) & (fd < b)], t, lock=True) for a, b, t in rings]); say('simplified', len(F2))
    m = pieces(Mesh(v, F2, N, w=w), 190); rad = m.at['w'] / 2
    # a corner of a spine: far out for how thin it is
    syn = np.array([[float(r[k]) for k in ('x', 'y', 'z')] for r in csv.DictReader(open(RAW + 'h01_syn.csv')) if r['104'] == str(HERO) and r['prepost'] == 'post']) * [.008, .008, .033]
    syn = lay(syn); d, i = cKDTree(v).query(syn); ok = d < 1.2; S = v[i[ok]] + N[i[ok]] * .1; say('synapses', len(syn), 'on it', ok.sum())
    p = (m.pos * UNIT + AT).astype(F); m2 = Mesh(p, m.idx, m.nrm); bake(m2, Scene([m2]), KEY, rays=128, reach=.05, thick=.004, soft=.2, eps=2e-4); even(m2, 'ao'); even(m2, 'key')
    nz = Noise(3); big = smoothstep(1.0, 9, m.at['w']); axon = np.zeros(len(p)); col = lin('#e9b48c') * (1 - big[:, None]) + lin('#f0cdb0') * big[:, None]; col = col * (1 + .12 * nz.fbm(m.pos, .08, 3))[:, None]
    m2.set(col=np.clip(col, 0, 1), gloss=F(.42), thin=np.clip(m2.at['thin'] * .9 + .25 * smoothstep(3, .6, m.at['w']), 0, 1), room=F(0), mem=F(1))
    r = rng(2); keep = r.permutation(len(S)); S = (S[keep] * UNIT + AT).astype(F); V = v[f].mean(1)
    # the lamps' way when they come loose: from the skin into the body, ending round or in the nucleus
    pack(OUT + f'neuron{size}.bin', {'hero': m2}, more={'syn': S.ravel()}, extra={'unit': UNIT, 'at': AT.tolist(), 'syn': int(len(S)), 'incoming': int(len(syn))}, frame=float(np.abs(p).max()))

WOOD = {'': 62000, '_hi': 210000}
def wood(size=''):
    """Its neighbours: the proofread cells of the same volume that stand nearest, each where it really stands."""
    import glob
    ids = [int(os.path.basename(p).split('_')[0]) for p in glob.glob(RAW + 'h01/*_3.npz')]; got = []; nz = Noise(6); r = rng(4)
    for i in sorted(ids):
        if i == HERO: continue
        v, f = raw(i, 3); w = width(v, f, Mesh(v, f).nrm.astype(np.float64)); k = np.argsort(-w)[:max(20, len(w) // 200)]; so = np.median(v[k], 0)
        if np.linalg.norm(so[:2]) < 760: got.append((np.linalg.norm(so[:2]), i, v, f, w, so))
    got.sort(key=lambda a: a[0]); say(len(got), 'neighbours'); share = np.array([len(a[3]) ** .75 for a in got]); share = share / share.sum() * WOOD[size]; ms = []; cols = ['#8fa3d8', '#7f8fc9', '#9c93cf', '#7aa0c8', '#a58fc4', '#88b0cc']; pk = lambda k: lin(cols[k % len(cols)])
    for k, (d, i, v, f, w, so) in enumerate(got):
        v = taubin(v, f, 3); N = Mesh(v, f).nrm; v = v + N * (.30 * smoothstep(2.2, .5, w))[:, None]; m = pieces(Mesh(v, simp(v, f, share[k], 4.0), N, w=w), 14); c = pk(r.integers(6)) * (1 + .10 * nz.fbm(m.pos, .05, 2))[:, None]
        m.pos = (m.pos * UNIT + AT).astype(F); m.set(col=np.clip(c, 0, 1), gloss=F(.3), room=F(min(15, int(k / len(got) * 16))), mem=F(1)); ms.append(m)
    s = Scene(ms); n = 0
    for m in ms: bake(m, s, KEY, rays=48, reach=.08, thick=.004, soft=.2, eps=3e-4, key_rays=8); m.at['thin'] = np.clip(m.at['thin'] + .2, 0, 1)
    m = join(ms); say('wood', m.tris); pack(OUT + f'wood{size}.bin', {'wood': m}, extra={'cells': len(got), 'somas': [[round(float(x), 4) for x in a[5] * UNIT + AT] for a in got]}, frame=float(np.abs(m.pos).max()))
if __name__ == '__main__':
    o = sys.argv[sys.argv.index('--only') + 1] if '--only' in sys.argv else ''
    if o != 'wood': [hero(s) for s in ('', '_hi')]
    if o != 'hero': [wood(s) for s in ('', '_hi')]
