"""The measured cell as it is drawn (the way down the brain: src/notes/br_cell.md): its branches as smooth ropes along the tracing's own middle lines, each as thick as the traced skin is there; its thorns, each at
the place, of the length and of the size the tracing has it, drawn as a thin neck and a round head; its body and its roots as one filled, smooth solid. The giver: packages/cdk5live, data/neuron_hi.bin (H01 release,
cell 4873639924; Shapson-Coe et al., Science 2024, CC BY 4.0), read where it lies. About the one thorn the ropes and thorns are one skin (arm);
the one itself and the ending on it are two bodies of their own (br_pair.py). How high the wall's cut stands (lie, br_cell.py) is kept from data/br_cell.bin.
Micrometres, block frame (br_grow.py).   python br_gold.py [look]  -> data/br_cell.bin; with look: only $BR_WORK/gold.png"""
from br_felt import *
from br_cell import tree, cell, samples, places
from br_wall import SOMA, THORN, KEY
from skimage import measure
import json, struct, gzip
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components, minimum_spanning_tree, dijkstra
DATA = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'data'); ROOM = 23.   # (from here out the branches are ropes; nearer the body's solid has them)
def along(P): return np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]
def smooth(P, by):
    """a line as even steps, its corners gone"""
    l = along(P); n = max(3, int(l[-1] / .5) + 1); t = np.linspace(0, l[-1], n); Q = np.stack([np.interp(t, l, P[:, k]) for k in range(3)], 1); s = by / .5; e = np.stack([ndimage.gaussian_filter1d(Q[:, k], s, mode='nearest') for k in range(3)], 1); w = np.minimum(t, l[-1] - t)[:, None]; w = np.exp(-(w / by) ** 2); return e * (1 - w) + Q * w, t
def chains():
    """the tracing's tree, walked from the stem out; and what of the traced skin its tree has left out (ends, a branch, the one cable that leads away)"""
    W, up = tree(); hi, _ = cell('neuron_hi'); n = len(W); d, i = cKDTree(W).query(hi.pos); R = np.full(n, np.nan); o = np.argsort(i); c = np.bincount(i, minlength=n); s = np.r_[0, np.cumsum(c)]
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
        P = W[c]; r = np.clip(ndimage.gaussian_filter1d(ndimage.median_filter(R[c], 9, mode='nearest'), 3, mode='nearest'), .20, 3.0) * .88; far = np.linalg.norm(P - SOMA, axis=1) > ROOM
        if not far.any(): continue
        j = np.where(far)[0]; j = j[j >= j[0]]; g = np.split(j, np.where(np.diff(j) > 1)[0] + 1); g = max(g, key=len)
        if len(g) < 3: continue
        r = np.minimum(r, 1.2 * ndimage.median_filter(r, 61, mode='nearest')); m_ = len(r)
        if m_ > 16: b_ = ndimage.percentile_filter(r, 60, size=9, mode='nearest'); b_[:6] = max(b_[:12]); r = np.minimum(r, 1.12 * np.minimum.accumulate(b_))   # (a branch never swells on its way out)
        if m_ > 8: e_ = min(24, m_ // 2); r[-e_:] = np.minimum(r[-e_:], np.percentile(r[max(0, m_ - 3 * e_):m_ - e_], 35))   # (what the tree leaves out at an end is not taken for thickness)
        out.append((P[g], r[g], bool(frm >= 0 and g[0] == 0)))
    L = np.concatenate([np.linspace(a, b, 6) for p, _, _ in out for a, b in zip(p[:-1], p[1:])]); dd = cKDTree(L).query(hi.pos)[0]; m = (dd > 3.6) & (np.linalg.norm(hi.pos - SOMA, axis=1) > ROOM + 2); X = hi.pos[m]; say('skin without a line', int(m.sum()), 'of', len(m))
    v = np.floor(X / 1.6).astype(int); _, b = np.unique(v, axis=0, return_inverse=True); b = b.ravel(); cnt = np.bincount(b); C = np.stack([np.bincount(b, X[:, k]) / cnt for k in range(3)], 1); t = cKDTree(C); C = np.stack([C[q].mean(0) for q in t.query_ball_point(C, 2.4)]); q = t.query_pairs(6.5, output_type='ndarray'); w = np.linalg.norm(C[q[:, 0]] - C[q[:, 1]], axis=1) ** 1.6 + 1e-3; A = coo_matrix((w, (q[:, 0], q[:, 1])), (len(C),) * 2).tocsr(); nc, lab = connected_components(A, False); more = 0; T = cKDTree(L)
    for k in range(nc):
        j = np.where(lab == k)[0]
        if len(j) < 6: continue
        B = A[j][:, j]; B = B + B.T; e = T.query(C[j])[0]; a = int(np.argmin(e)); D, pr = dijkstra(B, indices=a, return_predecessors=True); z = int(np.argmax(np.where(np.isfinite(D), D, -1))); c = [z]
        while c[-1] != a: c.append(pr[c[-1]])
        P = C[j][c[::-1]]; l = along(P)[-1]
        if l < 7: continue
        if e[a] < 14: P = np.concatenate([L[T.query(P[0])[1]][None], P])
        rr = cKDTree(P).query(X[np.isin(b, j)])[0]; r = np.full(len(P), np.clip(np.percentile(rr, 45) * .8, .28, 1.3)); more += 1; hit = None
        for g, (p, q, jn) in enumerate(out):   # (it goes on where a line has ended: one line then)
            if e[a] < 14 and np.linalg.norm(p[-1] - P[0]) < 9: hit = g
        if hit is not None: p, q, jn = out[hit]; out[hit] = (np.concatenate([p, P[1:]]), np.r_[q, np.full(len(P) - 1, min(q[-1], 1.1)) * np.linspace(1, .8, len(P) - 1)], jn)
        else: out.append((P, np.minimum(r, 1.0), e[a] < 14))
    # what begins near the body is led into it: to the nearest place of its middle or of its trunk
    trunk = np.stack([SOMA + [0.4 * u, 40 * u - 4, 0] for u in np.linspace(0, 1, 41)]); w_ = np.r_[np.linspace(0, 6, 41)]
    for g, (p, q, jn) in enumerate(out):
        if jn or np.linalg.norm(p[0] - SOMA) > 46: continue
        l = np.linalg.norm(trunk - p[0], axis=1)
        if l.min() < 5: out[g] = (lambda k, b: (np.concatenate([np.linspace(b, p[k][0], 7)[:-1], p[k]]), np.r_[np.full(6, q[k][:8].mean()), q[k]], False))(np.linalg.norm(p - SOMA, axis=1) > 35, SOMA + [-1., 20., 0]); continue
        a = trunk[int(np.argmin(l + .3 * w_))]; k = max(2, int(np.linalg.norm(a - p[0]) / 2.5)); u = np.linspace(0, 1, k, endpoint=False)[:, None]; t0 = norm((p[0] - p[min(3, len(p) - 1)])[None])[0] * np.linalg.norm(a - p[0]) * .45; c1 = p[0] + t0; line = (1 - u) ** 2 * a + 2 * u * (1 - u) * c1 + u * u * p[0]; q0 = np.median(q[:6]); out[g] = (np.concatenate([line, p]), np.r_[np.full(k, q0) * np.linspace(1.35, 1.05, k), np.minimum(q, q0 * 1.15)], False)
    say('lines', len(out), 'of them found again', more); return out, hi
def ropes(out):
    G = []; T0 = THORN; path = None
    for P, r, joined in out:
        Q, t = smooth(P, 2.6); rr = np.interp(t, along(P), r); s = t
        if joined: rr = rr * (1 + .40 * np.exp(-s / 1.3))   # (a branch leaves its stem with a small shoulder)
        L = t[-1]; e = L - t; rr = rr * (.62 + .38 * S_(0, 14, e))   # (and thins towards its end, which is round)
        fine = np.linalg.norm(Q - T0, axis=1).min() < 60; st = 1.5 if fine else 2.6; k = np.unique(np.r_[np.arange(0, len(Q), int(st / .5)), len(Q) - 1]); Q, rr = Q[k], rr[k]; w = Q[-1] - Q[-2]; w = w / np.linalg.norm(w); q = rr[-1]; Q = np.concatenate([Q, Q[-1] + np.outer([.55, .88, 1.], w) * q]); rr = np.r_[rr, q * .83, q * .47, q * .06]; G.append((Q, rr, 9 if fine else 7 if rr.max() > .8 else 6))
    return G
def thorns(hi, out):
    """the tracing's thorns: what stands out from a branch's skin, piece by piece"""
    P = np.concatenate([np.linspace(a, b, 5) for p, _, _ in out for a, b in zip(p[:-1], p[1:])]); R = np.concatenate([np.linspace(a, b, 5) for _, r, _ in out for a, b in zip(r[:-1], r[1:])]); X, N = samples(hi, 9.); X = X[np.linalg.norm(X - SOMA, axis=1) > 27]; d, i = cKDTree(P).query(X); h = d - R[i]; k = (h > .42) & (h < 3.4); X, d, h, i = X[k], d[k], h[k], i[k]
    TP = cKDTree(P); t = cKDTree(X); q = t.query_pairs(.36, output_type='ndarray'); nc, lab = connected_components(coo_matrix((np.ones(len(q)), (q[:, 0], q[:, 1])), (len(X),) * 2), False); o = np.argsort(lab); s = np.r_[0, np.cumsum(np.bincount(lab, minlength=nc))]; S = []
    for k in range(nc):
        j = o[s[k]:s[k + 1]]
        if len(j) < 5: continue
        hh = h[j]; top = hh.max()
        if top < .55: continue
        near = hh > max(.55 * top, top - .75); c = X[j][near].mean(0); foot = X[j][hh <= np.percentile(hh, 25)].mean(0); a = P[i[j]].mean(0); a = P[TP.query(foot)[1]]; v = c - a; l = np.linalg.norm(v)
        if l < .5: continue
        rad = np.clip(np.sqrt(((X[j][near] - c) ** 2).sum(1).mean()) * 1.02, .17, .46); S.append((a, R[TP.query(a)[1]], c, rad))
        if len(j) > 260 and top > 1.6:   # (two that stand close together are told as one: a second one, where the rest of its skin is)
            w = X[j][(np.linalg.norm(X[j] - c, axis=1) > 1.0) & (hh > .6)]
            if len(w) > 60: c2 = w.mean(0); a2 = P[TP.query(c2)[1]]; S.append((a2, R[TP.query(a2)[1]], c2, .24))
    say('thorns', len(S), 'head', np.percentile([q[3] for q in S], [5, 50, 95]).round(2), 'long', np.percentile([np.linalg.norm(q[2] - q[0]) for q in S], [5, 50, 95]).round(2)); return S
def as_line(a, ra, c, q):
    """one thorn as seven points of a line that swells: out of the branch's skin, a thin neck, a round head"""
    v = c - a; l = np.linalg.norm(v); v = v / l; x = np.array([max(ra * .55, .1), ra + .12, max(ra + .2, l - q * 1.05), l - q * .72, l, l + q * .62, l + q * .96]); x = np.maximum.accumulate(x + np.arange(7) * 1e-3); n = np.clip(q * .36, .075, .13); return a + np.outer(x, v), np.array([n * 1.7, n * 1.1, n, q * .74, q, q * .74, q * .10])
def body(hi, G, h=.42, rad=33.):
    """the cell's body and its roots, filled and smooth: what the tracing has of them, every slice filled, scraps and thorns taken off, and round it the ropes' own beginnings, melted in"""
    q = tidy(Mesh(hi.pos, hi.idx[(np.linalg.norm(hi.pos[hi.idx].mean(1) - SOMA, axis=1) < rad + 2)], hi.nrm)); P, _ = samples(q, 40.); lo = P.min(0) - 8 * h; n = np.ceil((P.max(0) - lo) / h).astype(int) + 8; V = np.zeros(n, bool); i = ((P - lo) / h).astype(int); V[i[:, 0], i[:, 1], i[:, 2]] = True; V = ndimage.binary_dilation(V, ndimage.generate_binary_structure(3, 2)); disk = np.ones((3, 3), bool)
    for ax in range(3):
        for k in range(n[ax]): s = [slice(None)] * 3; s[ax] = k; s = tuple(s); V[s] = ndimage.binary_fill_holes(ndimage.binary_closing(V[s], disk, 2) if ax == 0 else V[s])
    V = ndimage.binary_erosion(V, ndimage.generate_binary_structure(3, 1)); D = ndimage.distance_transform_edt(V) * h; core = D > 1.05; V = ndimage.distance_transform_edt(~core) * h < 1.05   # (what is thinner than two micrometres, thorns and shreds, goes)
    z_ = (np.arange(n[2]) + .5) * h + lo[2]; x_ = (np.arange(n[0]) + .5) * h + lo[0]; y_ = (np.arange(n[1]) + .5) * h + lo[1]; V &= ~((np.hypot(x_[:, None] - SOMA[0], y_[None] - SOMA[1]) < 13)[..., None] & (z_ > SOMA[2] + 6.5)[None, None])   # (a root that came straight at us was cut through by the slice: its stump goes)
    lab, k = ndimage.label(V); c = np.bincount(lab.ravel()); c[0] = 0; V = lab == c.argmax(); F0 = (ndimage.distance_transform_edt(~V) - ndimage.distance_transform_edt(V)) * h; g = np.stack(np.meshgrid(*[np.arange(m) for m in n], indexing='ij'), -1) * h + lo + .5 * h; X = g.reshape(-1, 3); away = np.linalg.norm(X - SOMA, axis=1)
    F1 = ndimage.gaussian_filter(F0, 1.5 / h).ravel(); C = []
    for p, r, _ in G:
        for a, b, ra, rb in zip(p[:-1], p[1:], r[:-1], r[1:]):
            if min(np.linalg.norm(a - SOMA), np.linalg.norm(b - SOMA)) < rad + 1: C.append((a, b, ra, rb))
    near = np.full(len(X), 9.)
    for a, b, ra, rb in C: k = np.where((np.abs(X - (a + b) / 2) < np.abs(b - a) / 2 + ra + 3.5).all(1))[0]; near[k] = np.minimum(near[k], cone(X[k], a, b, ra, rb))
    # a rounder front: the slice it was measured in ends in the middle of the body, flat; ours swells a little there
    el = (np.sqrt((((X - (SOMA + [0, 1.5, -1.])) / [8.6, 10.6, 8.2]) ** 2).sum(1)) - 1) * 8.6; f = smin(F1, el, 5.); f = smin(f, near, 2.6); f = f.reshape(n); f = ndimage.gaussian_filter(f, .55 / h)
    v, t, _, _ = measure.marching_cubes(f, 0.); m = Mesh(lo + (v + .5) * h, t[:, ::-1]); g = lambda Y: ndimage.map_coordinates(f, ((Y - lo) / h - .5).T, order=1, mode='nearest'); m = pieces(m, 3000); m.nrm = grad(g, m.pos, h * 1.4); r = np.linalg.norm(m.pos - SOMA, axis=1)
    if ((np.cross(m.pos[m.idx[:, 1]] - m.pos[m.idx[:, 0]], m.pos[m.idx[:, 2]] - m.pos[m.idx[:, 0]]) * m.nrm[m.idx[:, 0]]).sum(1) < 0).mean() > .5: m.idx = m.idx[:, ::-1]
    m = tidy(Mesh(m.pos, m.idx[(r < rad)[m.idx].all(1)], m.nrm)); m = simplify(m, 9000); m.nrm = grad(g, m.pos, h * 1.4); r = np.linalg.norm(m.pos - SOMA, axis=1); m.pos = m.pos - m.nrm * (1.1 * S_(rad - 9, rad - 1, r))[:, None].astype(F); say('body', m.tris); return m
def smin(a, b, k): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h)
def arm(G, S0, rad=15.2, h=.075):
    """the stretch about the one thorn as one skin: the ropes and the thorns that stand there, melted into one another as living skins are, a little uneven. As far as it is drawn the ropes and thorns of the set keep out"""
    C = []; T = THORN; who = 0   # (the pieces of one line are laid together as they are; lines melt into one another)
    for p, r, _ in G:
        who += 1
        for a, b, ra, rb in zip(p[:-1], p[1:], r[:-1], r[1:]):
            if min(np.linalg.norm(a - T), np.linalg.norm(b - T)) < rad + 2: C.append((a, b, ra, rb, .30, who))
    own = 0
    for s in S0:
        if np.linalg.norm(s[2] - T) > rad + .5: continue
        if np.linalg.norm(s[2] - T) < .9: own += 1; continue   # (the one itself is a body of its own: br_pair.py)
        p, r = as_line(*s); who += 1
        for a, b, ra, rb in zip(p[:-1], p[1:], r[:-1], r[1:]): C.append((a, b, ra, rb, .18, who))
    P = np.array([c[0] for c in C] + [c[1] for c in C]); k = np.linalg.norm(P - T, axis=1) < rad + 3; lo = np.maximum(P[k].min(0) - 2, T - rad - 1); hi = np.minimum(P[k].max(0) + 2, T + rad + 1); n = np.ceil((hi - lo) / h).astype(int); f = np.full(n, 3., np.float32); say('arm: grid', n, 'pieces', len(C), 'own', own)
    for w_ in range(1, who + 1):
        Q = [c for c in C if c[5] == w_]
        if not Q: continue
        e0, e1, big = np.min([np.minimum(c[0], c[1]) for c in Q], 0), np.max([np.maximum(c[0], c[1]) for c in Q], 0), max(max(c[2], c[3]) for c in Q); i0 = np.maximum(((e0 - big - 1.0 - lo) / h).astype(int), 0); i1 = np.minimum(((e1 + big + 1.0 - lo) / h).astype(int) + 2, n)
        if (i1 <= i0).any(): continue
        g = np.stack(np.meshgrid(*[np.arange(i0[c], i1[c]) for c in range(3)], indexing='ij'), -1) * h + lo + h / 2; X = g.reshape(-1, 3); d = np.full(len(X), 3.); [np.minimum(d, cone(X, a, b, ra, rb), out=d) for a, b, ra, rb, *_ in Q]; d = d.reshape(g.shape[:3]); s = tuple(slice(i0[c], i1[c]) for c in range(3)); f[s] = smin(f[s], d, Q[0][4])
    r = rng(7); w = sum(a * ndimage.zoom(r.normal(size=np.maximum((n * h / l).astype(int), 2) + 1), n / (np.maximum((n * h / l).astype(int), 2) + 1), order=1)[:n[0], :n[1], :n[2]] for a, l in ((.035, 1.4), (.018, .6))); f = ndimage.gaussian_filter(f + w * S_(.05, .35, np.linalg.norm(np.stack(np.meshgrid(*[np.arange(m) for m in n], indexing='ij'), -1) * h + lo - T, axis=-1) - .9), .09 / h)
    v, t, _, _ = measure.marching_cubes(f, 0.); g = lambda Y: ndimage.map_coordinates(f, ((Y - lo) / h - .5).T, order=1, mode='nearest'); m = Mesh(lo + (v + .5) * h, t[:, ::-1]); m.nrm = grad(g, m.pos, h * 1.4); r_ = np.linalg.norm(m.pos - T, axis=1)
    if ((np.cross(m.pos[m.idx[:, 1]] - m.pos[m.idx[:, 0]], m.pos[m.idx[:, 2]] - m.pos[m.idx[:, 0]]) * m.nrm[m.idx[:, 0]]).sum(1) < 0).mean() > .5: m.idx = m.idx[:, ::-1]
    m = tidy(Mesh(m.pos, m.idx[(r_ < rad)[m.idx].all(1)], m.nrm)); out = []
    for n_ in (26000, 11000): q = simplify(m, n_); q.nrm = grad(g, q.pos, h * 1.4); out.append(q)
    say('arm', [q.tris for q in out]); return out
def way_of(W, up):
    on = np.zeros(len(W), bool); i = int(np.argmin(np.linalg.norm(W - (THORN + [1.0, -2.3, .8]), axis=1)))
    while i >= 0 and not on[i]: on[i] = True; i = int(up[i]) if up[i] != i else -1
    return W[on]
def clear_of_pair(S0):
    """the tracing's thorns without those that would stand where the one thorn and its ending are drawn (the one itself, at its own place, stays in the list)"""
    import br_sect as S; c = np.array([s[2] for s in S0]) - THORN; q = np.array([s[3] for s in S0]); h = c[:, 2] / S.c12; X, Y = c[:, 0].astype(F4), (c[:, 1] - c[:, 2] * S.s12 / S.c12).astype(F4); near = np.where((np.abs(X) < 7) & (np.abs(Y) < 3))[0]; d = np.minimum(S.thorn(X[near], Y[near]), S.ending(X[near], Y[near])); own = np.linalg.norm(c, axis=1) < .9; bad = np.zeros(len(S0), bool); bad[near] = (d < q[near] + .05) & (np.abs(h[near] - S.dip(X[near], Y[near])) < q[near] + .5); say('thorns that make room for the pair', int((bad & ~own).sum())); return [s for s, b, o in zip(S0, bad, own) if o or not b]
if __name__ == '__main__':
    out, hi = chains(); G = ropes(out); S0 = clear_of_pair(thorns(hi, out)); S = [as_line(*s) for s in S0]; B = body(hi, G); W, up = tree(); wt = cKDTree(way_of(W, up))
    if 'look' in sys.argv:
        for name, c, w in (('gold', (10, -760), 330.), ('gold2', (110, -775), 80.), ('gold3', (0, -757), 76.)):
            K = Cones(); cs = lin('#d9b27a'); px = 1500; s = px / w; mv = lambda p: np.stack([p[:, 0] - c[0] + w / 2, w / 2 - (p[:, 1] - c[1]), p[:, 2]], 1); ok = lambda p: (np.abs(p[:, 0] - c[0]) < w / 2).any() and (np.abs(p[:, 1] - c[1]) < w / 2).any()
            for L_ in ([(p, r) for p, r, _ in G], S):
                for p, r in L_:
                    if ok(p): q = mv(p); K.add(q[:-1], q[1:], r[:-1], r[1:], cs, 1)
            q = mv(B.pos); e = B.idx; K.add(q[e[:, 0]], q[e[:, 1]], .25, .25, lin('#c08a50'), 1); K.add(q[e[:, 1]], q[e[:, 2]], .25, .25, lin('#c08a50'), 1); a = K.all(); inn = ((a[0][:, :2] > 0) & (a[0][:, :2] < w)).all(1); K2 = Cones(); K2.add(*[v[inn] for v in a]); Z, N, Q, I = drawn2(K2, w, px); c_ = lit2(Z, N, Q, s, lin('#2a2022'), -60., 60., (.4, 1., 3., 8.), .1); Image.fromarray((np.sqrt(np.clip(c_, 0, 1)) * 255).astype(np.uint8)).save(os.path.join(os.environ['BR_WORK'], name + '.png'))
        sys.exit()
    d, h, b0 = (lambda d: (d, json.loads(d[8:8 + struct.unpack('<I', d[4:8])[0]]), (8 + struct.unpack('<I', d[4:8])[0] + 3) // 4 * 4))(gzip.decompress(open(os.path.join(DATA, 'br_cell.bin'), 'rb').read())); size = dict(u8=1, s8=1, u16=2, s16=2, u32=4, f32=4, i8=1, i16=2)
    tmp = os.path.join(os.environ['BR_WORK'], 'body.bin'); bake(B, Scene([B]), KEY, rays=64, reach=8., thick=2., soft=.25, eps=.03, key_rays=16); even(B, 'ao'); even(B, 'key'); B.set(col=np.broadcast_to(lin('#e8c795'), (len(B.pos), 3)).astype(F), rough=F(.4)); film(tmp, meshes={'body': B}, quiet=True); d2 = gzip.decompress(open(tmp, 'rb').read()); n2 = struct.unpack('<I', d2[4:8])[0]; h2 = json.loads(d2[8:8 + n2]); b2 = (8 + n2 + 3) // 4 * 4; buf = bytearray()
    def put(src, base, e): o, c, t = e; buf.extend(b'\0' * (-len(buf) % 4)); at = len(buf); buf.extend(src[base + o:base + o + c * size[t]]); return [at, c, t]
    M = {}; M['body'] = [dict(q, arrays={k: put(d2, b2, e) for k, e in q['arrays'].items()}) for q in h2['meshes']['body']]; M['arm'] = [];
    for j, m in enumerate(arm(G, S0)):
        tmp = os.path.join(os.environ['BR_WORK'], 'arm%d.bin' % j); bake(m, Scene([m]), KEY, rays=64, reach=1.6, thick=.5, soft=.06, eps=.01, key_rays=16); even(m, 'ao'); even(m, 'key'); m.set(col=np.broadcast_to(lin('#f0c07a'), (len(m.pos), 3)).astype(F), rough=F(.4)); film(tmp, meshes={'arm': m}, quiet=True); d3 = gzip.decompress(open(tmp, 'rb').read()); n3 = struct.unpack('<I', d3[4:8])[0]; h3 = json.loads(d3[8:8 + n3]); M['arm'] += [dict(q, arrays={k: put(d3, (8 + n3 + 3) // 4 * 4, e) for k, e in q['arrays'].items()}) for q in h3['meshes']['arm']]
    import br_pair; two = br_pair.pair(simplify, Mesh, tidy); tmp = os.path.join(os.environ['BR_WORK'], 'pair.bin'); around = Scene(two); [(bake(m, around, KEY, rays=64, reach=1.0, thick=.4, soft=.05, eps=.006, key_rays=16), even(m, 'ao'), even(m, 'key'), m.set(col=np.broadcast_to(lin(c), (len(m.pos), 3)).astype(F), rough=F(.4))) for m, c in zip(two, ('#f0c07a', '#8ea6dc'))]; film(tmp, meshes={'thorn': two[0], 'ending': two[1]}, quiet=True); d4 = gzip.decompress(open(tmp, 'rb').read()); n4 = struct.unpack('<I', d4[4:8])[0]; h4 = json.loads(d4[8:8 + n4])
    for k_ in ('thorn', 'ending'): M[k_] = [dict(q, arrays={k: put(d4, (8 + n4 + 3) // 4 * 4, e) for k, e in q['arrays'].items()}) for q in h4['meshes'][k_]]
    A = {'lie': put(d, b0, h['arrays']['lie'])}; STEP = 40
    def new(k, a): buf.extend(b'\0' * (-len(buf) % 4)); A[k] = [len(buf), int(a.size), {'uint8': 'u8', 'int16': 's16', 'uint16': 'u16'}[a.dtype.name]]; buf.extend(np.ascontiguousarray(a).tobytes())
    new('gp', np.concatenate([np.diff(np.round(p * STEP).astype(np.int32), axis=0, prepend=np.zeros((1, 3), np.int32)) for p, _, _ in G]).astype(np.int16).T.ravel()); new('gr', np.concatenate([q for _, q, _ in G]).astype(np.float16).view(np.uint16)); new('gn', np.array([len(p) for p, _, _ in G], np.uint16)); new('gs', np.array([s for _, _, s in G], np.uint8)); on = np.array([np.mean(wt.query(p)[0] < 1.5) > .15 and np.linalg.norm(p - THORN, axis=1).min() < 6 for p, _, _ in G]); new('gc', np.array([(243, 184, 99) if o else (232, 199, 149) for o in on], np.uint8).ravel())
    a, R, c, q = (np.array([s[k] for s in S0]) for k in range(4)); o = np.lexsort((a[:, 0], np.floor(np.linalg.norm(a - THORN, axis=1) / 12))); new('ta', np.diff(np.round(a[o] * STEP).astype(np.int32), axis=0, prepend=np.zeros((1, 3), np.int32)).astype(np.int16).T.ravel()); new('tv', np.round((c - a)[o] * STEP).astype(np.int16).T.ravel()); new('tr', np.clip(np.round(np.stack([R[o], q[o]]) * 80), 0, 255).astype(np.uint8).ravel())   # (a thorn: where it stands on the branch's middle line, the way to its head's middle; how thick the branch is, how large the head)
    j = json.dumps(dict(meshes=M, arrays=A, images={}, meta=dict(soma=SOMA.tolist(), thorn=THORN.tolist(), lie=h['meta']['lie'], step=STEP)), separators=(',', ':')).encode(); j += b' ' * (-(8 + len(j)) % 4); z = gzip.compress(b'FUT1' + struct.pack('<I', len(j)) + j + bytes(buf), 9, mtime=0); open(os.path.join(DATA, 'br_cell.bin'), 'wb').write(z); np.savez(os.path.join(os.environ['BR_WORK'], 'gold.npz'), P=np.concatenate([p for p, _, _ in G]), R=np.concatenate([q for _, q, _ in G]), n=[len(p) for p, _, _ in G], a=a, c=c, q=q, tr=R)
    say('br_cell.bin', len(z) // 1024, 'kB; lines', len(G), 'points', sum(len(p) for p, _, _ in G), 'triangles', sum((len(p) - 1) * s * 2 for p, _, s in G), 'thorns', len(S0), 'warm', on.sum())
