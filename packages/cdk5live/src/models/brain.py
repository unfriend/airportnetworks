"""The brain: the average human cortex of FreeSurfer (fsaverage: Fischl et al. 1999) in three states on the same corners, so that one
flows into the other: whole (the average's too wide furrows closed, as they are in a living brain), smooth (a brain that never
folded: the surface left to flow flat) and thin (drawn towards the white matter, as in Alzheimer's disease). Below it the
cerebellum and the stem, from the MNI ICBM152 average (Fonov et al. 2009), their folia ours. Vessels: ours, grown along the furrows.
usage: python brain.py   -> data/brain.bin   (raw files: ~/cdk5raw/brain, src/README.md)
"""
import os, sys
import nibabel as nib
from scipy import ndimage
from scipy.sparse import coo_matrix, diags
from scipy.sparse.csgraph import dijkstra
import os, sys; sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../tools/forms'))   # (the shared kit: tools/forms/README.md)
from kit import *
RAW = os.path.expanduser('~/cdk5raw/brain/'); OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../data/'); MM = 1 / 88; MID = np.array([0, -18, 8.])
turn = lambda v: np.stack([-v[:, 0], v[:, 2], v[:, 1]], 1)   # (right, front, up) in mm -> x to the left of who looks at the face, y up, z to the front
place = lambda v: (turn(np.asarray(v, float) - MID) * MM).astype(F)
KEY = norm(np.array([-.52, .74, .43]))

def surf(h, s): g = nib.load(f'{RAW}fs_{h}_{s}_164k.gii'); return g.darrays[0].data.astype(np.float64), g.darrays[1].data.astype(np.int64)
def lap(n, f):
    e = np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]); W = coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (n, n)).tocsr(); W = ((W + W.T) > 0).astype(float); return diags(1 / np.maximum(np.asarray(W.sum(1)).ravel(), 1)) @ W
def nrm(v, f): return Mesh(v, f).nrm.astype(np.float64)

def states(h):
    p, f = surf(h, 'pial'); w, _ = surf(h, 'white'); n = len(p); L = lap(n, f); N = nrm(p, f)
    if (N * (p - p.mean(0))).sum(1).mean() < 0: f = f[:, ::-1]; N = -N
    # whole: every place grows outwards, a crown by 2.6 mm, a furrow's wall until it nearly meets the one across
    s = Scene([Mesh(p, f, N)]); gap = np.full(n, 99.); T, B = onb(N.astype(F))
    for h_ in hemi(9, 3) * [.55, .55, 1]: D = norm(T * h_[0] + B * h_[1] + N * h_[2]).astype(F); gap = np.minimum(gap, s.e.run((p + N * .02).astype(F), D, query='DISTANCE') * np.maximum((D * N).sum(1), .3))
    d = np.minimum(2.7, .47 * gap)
    for _ in range(3): d = np.minimum(d, .3 * d + .7 * (L @ d))
    q = p + N * d[:, None]
    for _ in range(2): q = .6 * q + .4 * (L @ q)
    # smooth: the flow of a soap skin, its volume given back
    m = p.copy(); c = m.mean(0); r0 = np.linalg.norm(m - c, axis=1); vol = lambda v: np.einsum('ij,ij->', v[f[:, 0]] - c, np.cross(v[f[:, 1]] - c, v[f[:, 2]] - c)) / 6; V0 = vol(q)
    for i in range(900): m = .35 * m + .65 * (L @ m); m = c + (m - m.mean(0)) * (V0 * .93 / vol(m)) ** (1 / 3)
    keep = m
    for a in (0, 1, 2): lo, hi = np.quantile(q[:, a], [.004, .996]); l2, h2 = np.quantile(keep[:, a], [.004, .996]); keep[:, a] = lo + (keep[:, a] - l2) * (hi - lo) / (h2 - l2)
    # (its own few shallow furrows: the Sylvian one, and a hint of the old folds, as such brains have)
    keep = keep + .10 * (q - keep) * smoothstep(9, 0, np.linalg.norm(q - keep, axis=1))[:, None]
    # thin: towards the white matter, the furrows gaping, the whole a little smaller
    t = p * .42 + w * .58
    for _ in range(3): t = .5 * t + .5 * (L @ t)
    t = np.array([np.sign(p[:, 0].mean()) * 3, -18, 5]) + (t - np.array([np.sign(p[:, 0].mean()) * 3, -18, 5])) * .955
    return q, keep, t, f, L

def cerebellum(hemis):
    z = np.load(RAW + 'mni_gw.npz'); A = z['A']; V = ndimage.gaussian_filter(z['gm'] + z['wm'], .7); dep = ndimage.gaussian_filter(z['wm'], 2.0)
    idx = np.stack(np.meshgrid(*[np.arange(s) for s in V.shape], indexing='ij'), -1); X = (idx @ A[:3, :3].T + A[:3, 3]).astype(F); box = (X[..., 2] < 6) & (X[..., 1] < 8) & (X[..., 1] > -100)
    P = np.concatenate([h[0] for h in hemis]); N = np.concatenate([nrm(h[0], h[3]) for h in hemis]); t = cKDTree(P[::2]); Q = X[box]; d, i = t.query(Q, workers=-1); out = ((Q - P[::2][i]) * N[::2][i]).sum(1); sd = np.where(out < 0, -d, d)
    W = np.zeros_like(V); W[box] = np.where((sd > 1.2) & (V[box] > .5), 1, 0); W[X[..., 2] > np.where(np.abs(X[..., 0]) < 14, 4, -4)] = 0
    W = ndimage.binary_opening(W > 0, iterations=3); lab, k = ndimage.label(W); n = np.bincount(lab.ravel()); n[0] = 0; W = ndimage.gaussian_filter(ndimage.binary_fill_holes(ndimage.binary_dilation(lab == n.argmax(), iterations=1)).astype(F), 1.6)
    S = (ndimage.distance_transform_edt(W < .5) - ndimage.distance_transform_edt(W >= .5)).astype(F); S = ndimage.gaussian_filter(S, 1.1); inv = np.linalg.inv(A); nz = Noise(4); nz2 = Noise(9)
    val = lambda G, x: ndimage.map_coordinates(G, (x @ inv[:3, :3].T + inv[:3, 3]).T, order=1, mode='nearest').astype(F)
    lob = lambda x: smoothstep(-9, -20, x[:, 1] + .35 * np.maximum(-x[:, 2] - 30, 0) * 0) * smoothstep(-24, -31, x[:, 1] - .22 * (x[:, 2] + 30))   # (the lobes; in front of them the stem, which has no folia)
    def fol(x):   # the folia: thin leaves, bent round the lobe's own middle
        y = x[:, 1] + 40; z_ = x[:, 2] + 24 + .0022 * x[:, 0] ** 2 + 2.6 * nz(x, .05); an = np.arctan2(z_, -y + 12) + .15 * nz2(x, .035); s = an * 34 + 1.1 * nz(x, .10); a = np.abs(np.sin(s * np.pi / 2.9)); b = np.abs(np.sin(s * np.pi / 14.5 + .7)); return (.95 * (1 - a) ** 2.2 + 1.5 * (1 - b) ** 7)
    f = lambda x: val(S, x) + fol(x) * lob(x)
    lo, hi = Q[W[box] > .3].min(0) - 6, Q[W[box] > .3].max(0) + 6; m = solid(f, lo, hi, .62, 17000, e=.5, least=300); m.set(lob=lob(m.pos)); return m

def vessels(h, G, seed, kinds):
    """Trees of the cheapest ways along the furrows from a few roots to many places: the way real ones run."""
    q, keep, t, f, L = h; n = len(q); N = nrm(q, f); r = rng(seed); hull = q.copy()
    for _ in range(40): hull = .5 * hull + .5 * (L @ hull)
    for _ in range(1): pass
    dep = ((q - hull) * N).sum(1); dep = L @ (L @ dep); s = Scene([Mesh(q, f, N)]); T, B = onb(N.astype(F)); sky = np.zeros(n)
    for k in hemi(24, 4): sky += s.e.run((q + N * .05).astype(F), (T * k[0] + B * k[1] + N * k[2]).astype(F), query='DISTANCE') > 1e30
    sky /= 24; e = np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]); l = np.linalg.norm(q[e[:, 0]] - q[e[:, 1]], axis=1); open_ = sky > .22
    cost = l * (1 + 1.6 * np.clip(sky[e].mean(1) - .35, 0, 1) * 2 + 7 * (~open_[e].all(1))) * (1 + .5 * np.abs(Noise(seed)(q[e[:, 0]], .12))); W = coo_matrix((np.concatenate([cost, cost]), (np.concatenate([e[:, 0], e[:, 1]]), np.concatenate([e[:, 1], e[:, 0]]))), (n, n)).tocsr()
    side = np.sign(q[:, 0].mean()); out = []
    for name, roots, many, rmax, col in kinds:
        R = [int(np.argmin(np.linalg.norm(q - np.array([side * x, y, z]), axis=1) + 40 * (~open_))) for x, y, z in roots]; lat = np.abs(q[:, 0]) > 12; ok = np.where(open_ & (sky > .3) & lat & (q[:, 2] > -34))[0]; tgt = r.choice(ok, many, replace=False)
        D, pre, src = dijkstra(W, directed=False, indices=R, return_predecessors=True, min_only=True); flow = np.zeros(n)
        for g in tgt:
            v = g
            while v >= 0: flow[v] += 1; v = pre[v]
        up = pre; kids = np.zeros(n, int); on = np.where(flow > 0)[0]; np.add.at(kids, up[on][up[on] >= 0], 1); seen_ = set()
        for g in [v for v in on if kids[v] == 0 or kids[v] > 1]:   # a stretch: from a tip or a fork down to the next fork
            path = [g]; v = up[g]
            while v >= 0: path.append(v); v = -1 if kids[v] > 1 else up[v]
            if len(path) < 2: continue
            P = np.array(path); rad = np.clip(.26 * flow[P] ** .42, .26, rmax); m_ = min(9, len(P)); rad[:m_] *= np.where(kids[g] == 0, np.linspace(.12, 1, m_), 1)
            if up[P[-1]] < 0: m2_ = min(12, len(P)); rad[-m2_:] *= np.linspace(1, .15, m2_)   # (where a tree begins it comes up out of a furrow, no cut end)
            out.append((P, rad, col, name))
    # the tree smoothed as a whole, forks and all, in each state, and lifted back onto that state's skin
    ed = np.unique(np.concatenate([np.stack([P[:-1], P[1:]], 1) for P, *_ in out]), axis=0); nodes = np.unique(ed); at_ = np.full(n, -1); at_[nodes] = np.arange(len(nodes)); ei = at_[ed]; k = len(nodes); Wt = coo_matrix((np.ones(2 * len(ei)), (np.r_[ei[:, 0], ei[:, 1]], np.r_[ei[:, 1], ei[:, 0]])), (k, k)).tocsr(); dg = np.maximum(np.asarray(Wt.sum(1)).ravel(), 1); tip = (dg == 1)[:, None]; rn = np.full(k, .2)
    for P, rad, *_ in out: rn[at_[P]] = np.maximum(rn[at_[P]], rad)
    ST = []
    for v, nn in ((q, N), (keep, G[0]), (t, G[1])):
        x = v[nodes].copy()
        for _ in range(26): x = np.where(tip, x, .45 * x + .55 * (Wt @ x) / dg[:, None])
        kd = cKDTree(v)
        for _ in range(2): d_, i_ = kd.query(x, k=4); w_ = 1 / (d_ + .2); w_ /= w_.sum(1, keepdims=True); c_ = (v[i_] * w_[..., None]).sum(1); m_ = norm((nn[i_] * w_[..., None]).sum(1)); h_ = ((x - c_) * m_).sum(1); x = x + m_ * (np.clip(rn * .42, .1, 1) - h_)[:, None] * .9
        ST.append(x)
    ms = []
    for P, rad, col, name in out:
        k = max(4, int(len(P) / (1.6 if HI else 2.7))); j = np.linspace(0, len(P) - 1, k); I_ = at_[P]; C = [spline(np.stack([np.interp(j, np.arange(len(P)), x[I_][:, c]) for c in range(3)], 1), k) for x in ST]; rr = np.interp(j, np.arange(len(P)), rad)
        b = [tube(c.astype(F), rr * g_, 7 if HI else 5, caps=False) for c, g_ in zip(C, (1, 1, .85))]; m = b[0]; m.set(p1=b[1].pos, n1=b[1].nrm, p2=b[2].pos, n2=b[2].nrm, col=np.asarray(lin(col), F), gloss=F(.95)); ms.append(m)
    return join(ms)

def kept(name, f):
    """The slow first step, kept beside the raw files (delete the file to work it out again)."""
    import pickle; p = f'{RAW}cache-{name}.pkl'
    if os.path.exists(p): return pickle.load(open(p, 'rb'))
    v = f(); pickle.dump(v, open(p, 'wb')); return v

def main():
    import meshoptimizer as mo
    H, cb = kept('shape', lambda: (lambda H: (H, cerebellum(H)))([states(h) for h in 'LR'])); say('states and cerebellum'); parts = {}; nz = Noise(2); full = []
    tint = lambda p, sky: (lin('#dda592') * (1 - .72 * smoothstep(.92, .30, sky)[:, None]) + lin('#93302f') * .72 * smoothstep(.92, .30, sky)[:, None]) * (1 + .10 * nz.fbm(p, .055, 3))[:, None]
    ctx = [[Mesh(place(h[i]), h[3]) for h in H] + [Mesh(place(cb.pos), cb.idx)] for i in range(3)]
    if '--look' in sys.argv: return ctx
    out = []
    for hi, h in enumerate(H):
        q, keep, t, f, L = h; idx = f.astype(np.uint32).ravel(); dst = np.zeros_like(idx); at = np.concatenate([keep, t], 1).astype(F); 
        nq, nt = nrm(q, f).astype(F), nrm(t, f).astype(F); n = simplify_attr(dst, idx, q, np.concatenate([nq, nt], 1), [.5, .5, .5, .25, .25, .25], 3 * TRIS, .05); i2 = dst[:n].reshape(-1, 3).astype(np.int64); u, inv = np.unique(i2, return_inverse=True); i2 = inv.reshape(-1, 3); say(f'hemisphere {len(i2)} triangles')
        S = []
        for k, v in enumerate((q, keep, t)): N = nrm(v, f)[u]; m = Mesh(place(v[u]), i2, turn(N)); bake(m, Scene(ctx[k]), KEY, rays=128, reach=.42, thick=.03, soft=.2); even(m, 'ao'); even(m, 'sky'); even(m, 'key'); S.append(m)
        m = S[0]; sky = m.at['ao']; m.set(col=np.clip(tint(q[u], sky), 0, 1), gloss=F(.92), p1=S[1].pos, n1=S[1].nrm, p2=S[2].pos, n2=S[2].nrm, a1=np.stack([S[1].at[x] for x in ('ao', 'sky', 'key')], 1), a2=np.stack([S[2].at[x] for x in ('ao', 'sky', 'key')], 1)); out.append(m); say('light')
        v = vessels(h, [nrm(keep, f), nrm(t, f)], 11 + hi, [('vein', [(9, 30, 66), (9, -20, 78), (9, -58, 66), (9, 55, 40)], 60, 1.15, '#5d3350'), ('artery', [(38, 8, -6)], 52, .95, '#b3282c')])
        w = Mesh(place(v.pos), v.idx, turn(v.nrm)); w.at = {'col': v.at['col'], 'gloss': v.at['gloss'], 'p1': place(v.at['p1']), 'n1': turn(v.at['n1']), 'p2': place(v.at['p2']), 'n2': turn(v.at['n2'])}
        for k, sf in enumerate('012'):
            b = w if k == 0 else Mesh(w.at['p' + sf], w.idx, w.at['n' + sf]); bake(b, Scene(ctx[k]), KEY, rays=48, reach=.42, thick=.03, soft=.2)
            if k: w.at['a' + sf] = np.stack([b.at[x] for x in ('ao', 'sky', 'key')], 1)
        out.append(w); say(f'vessels {w.tris} triangles')
    c = Mesh(place(cb.pos), cb.idx, turn(cb.nrm)); L = lap(len(c.pos), c.idx); bake(c, Scene(ctx[0]), KEY, rays=128, reach=.3, thick=.03, soft=.2); lb = cb.at['lob']; sm = c.pos.astype(np.float64)
    col = lin('#c98a7c') * lb[:, None] + lin('#dcb9a2') * (1 - lb[:, None]); col = col * (1 - .5 * smoothstep(.8, .2, c.at['ao'])[:, None] * np.array([.3, .8, .8])); c.set(col=np.clip(col * (1 + .08 * nz(cb.pos, .08))[:, None], 0, 1), gloss=F(.5), p1=c.pos, n1=c.nrm, p2=(c.pos - c.pos.mean(0)) * .97 + c.pos.mean(0), n2=c.nrm)
    a = np.stack([c.at[x] for x in ('ao', 'sky', 'key')], 1); c.set(a1=a, a2=a); out.append(c); m = join(out); m = cache_order(m); say(f'brain {m.tris} triangles, {len(m.pos)} corners')
    n = len(m.pos); fr = float(max(np.abs(m.pos).max(), np.abs(m.at['p1']).max(), np.abs(m.at['p2']).max())); q16 = lambda p, w: np.concatenate([np.round(p / fr * 32767), np.asarray(w)[:, None]], 1).astype(np.int16); q8 = lambda v, w: np.concatenate([np.round(np.clip(v, -1, 1) * 127), np.asarray(w)[:, None]], 1).astype(np.int8); b8 = lambda v: np.clip(np.round(np.asarray(v) * 255), 0, 255).astype(np.uint8)
    # (the two other states: place and normal beside the whole one's, and their light; the same order of corners as the mesh)
    extra = {'p1': q16(m.at['p1'], np.zeros(n)).ravel(), 'p2': q16(m.at['p2'], np.zeros(n)).ravel(), 'n1': q8(m.at['n1'], np.zeros(n)).ravel(), 'n2': q8(m.at['n2'], np.zeros(n)).ravel(), 'l1': b8(np.concatenate([m.at['a1'], m.at['gloss'][:, None]], 1)).ravel(), 'l2': b8(np.concatenate([m.at['a2'], m.at['gloss'][:, None]], 1)).ravel()}
    # places for the lamps: in the grey matter, a little under the crowns, the same place in all three states
    r = rng(3); lamps = []
    for q, keep, t, f, L in H: k = r.choice(len(q), 420, replace=False); N = nrm(q, f); lamps.append(np.concatenate([place(q[k] - N[k] * 1.0), place(keep[k] - nrm(keep, f)[k] * 1.0), place(t[k] - nrm(t, f)[k] * .6)], 1))
    extra['lamps'] = np.concatenate(lamps).astype(F).ravel(); pack(OUT + ('brain_hi.bin' if HI else 'brain.bin'), {'brain': m}, more=extra, frame=fr, ordered=True)
HI = '--hi' in sys.argv; TRIS = 88000 if HI else 36000   # (--hi: the page's, data/brain_hi.bin; without, a headset's)
if __name__ == '__main__': main()
