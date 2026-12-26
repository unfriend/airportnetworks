"""Where every protein sits: in the map (a layout in space of the whole network, all its links pulling) and at home in the
cell (cell.py's parts, from its cache). usage: node net.mjs net.json; python place.py net.json
data/net.bin holds: map (each protein in the map), home (each location in the cell), wall and way (the nearest place where its
room's wall can be met, and the way out through it), grey (where the proteins without an address wait), hue (its
community's group in the map). Positions 16 bits, over 1.6.
"""
import json, sys
import cell as C
from cell import *
import os, sys; sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../tools/forms'))   # (the shared kit: tools/forms/README.md)
from kit import *

SRC = json.load(open(sys.argv[1])) if len(sys.argv) > 1 and sys.argv[1].endswith('.json') else None

@numba.njit(parallel=True, fastmath=True, cache=True)
def push(X, m, G):
    n = len(X); O = np.zeros((n, 3), np.float32)
    for i in numba.prange(n):
        x, y, z = X[i]; a = b = c = 0.0
        for j in range(n):
            dx = x - X[j, 0]; dy = y - X[j, 1]; dz = z - X[j, 2]; d = dx * dx + dy * dy + dz * dz + 1e-3; f = m[j] / d; a += dx * f; b += dy * f; c += dz * f
        O[i, 0] = a * m[i] * G; O[i, 1] = b * m[i] * G; O[i, 2] = c * m[i] * G
    return O
@numba.njit(fastmath=True, cache=True)
def pull(X, a, b, O):
    for k in range(len(a)):
        i, j = a[k], b[k]; dx = X[j, 0] - X[i, 0]; dy = X[j, 1] - X[i, 1]; dz = X[j, 2] - X[i, 2]; d = np.sqrt(dx * dx + dy * dy + dz * dz) + 1e-4; f = np.log1p(d) / d
        O[i, 0] += dx * f; O[i, 1] += dy * f; O[i, 2] += dz * f; O[j, 0] -= dx * f; O[j, 1] -= dy * f; O[j, 2] -= dz * f

def make_groups():
    """Communities of the network (Leiden, modularity: Traag et al. 2019): proteins that meet each other more than the rest; the big ones
    numbered by their size from 1, all others 0."""
    import igraph, random; random.seed(4); a, b = np.array(SRC['a']), np.array(SRC['b']); ok = a != b; g = igraph.Graph(n=SRC['N'], edges=np.stack([a[ok], b[ok]], 1).tolist()).simplify(); c = np.array(g.community_leiden('modularity', resolution=1.25, n_iterations=8).membership); k = np.bincount(c); o = np.argsort(-k); num = np.zeros(len(k), int); num[o[:14]] = np.arange(1, 15); say('   groups of', k[o[:16]]); return num[c]
def make_map():
    """The network laid out in space: each community a cluster of its own, by its own links (forces as in ForceAtlas2 with logarithmic
    pull, Jacomy et al. 2014; every pair pushes), the clusters round a hollow middle, those with many links between them side by side;
    the links between them cross the middle (sets/net.js)."""
    n = SRC['N']; a, b = np.array(SRC['a']), np.array(SRC['b']); ok = a != b; a, b = a[ok], b[ok]; r = rng(3); g = cached('groups', make_groups); cnt = np.bincount(g, minlength=15); X = np.zeros((n, 3), F)
    rad = .315 * (cnt / cnt[1]) ** .36; W = np.zeros((15, 15)); np.add.at(W, (g[a], g[b]), 1); W = W + W.T; W = W / np.sqrt(np.outer(W.sum(0), W.sum(0))); np.fill_diagonal(W, 0); best = None
    for t in range(60):                                                          # where the clusters sit: apart, friends near each other
        c = norm(r.normal(size=(15, 3)))
        for s in range(500):
            d = c[:, None] - c[None]; l = np.linalg.norm(d, axis=2) + np.eye(15); need = (rad[:, None] + rad[None]) / .74 + .10; f = np.where(l < need, (need - l) / l * .5, 0) - W * .10 * (1 - s / 500); np.fill_diagonal(f, 0); f[0] = 0; f[:, 0] = 0; c = norm(c + (d * f[:, :, None]).sum(1))
        l = np.linalg.norm(c[:, None] - c[None], axis=2)[1:, 1:]; E = (W[1:, 1:] * l).sum() + 40 * (np.maximum(0, (need[1:, 1:] - .06 - l)) * (1 - np.eye(14))).sum()
        if best is None or E < best[0]: best = (E, c)
    c = best[1]; say(f'   clusters at {best[0]:.2f}')
    for k in range(1, 15):
        q = np.where(g == k)[0]; to = np.full(n, -1); to[q] = np.arange(len(q)); e = (g[a] == k) & (g[b] == k); x, y = to[a[e]], to[b[e]]; m = (np.bincount(np.concatenate([x, y]), minlength=len(q)) + 1).astype(F); Y = (r.normal(size=(len(q), 3)) * 14).astype(F); V = np.zeros_like(Y); steps = 160
        for s in range(steps):
            O = push(Y, m, F(1.1)); pull(Y, x, y, O); O -= Y * (.55 * m)[:, None]; O /= m[:, None]; V = V * .72 + O * .28; l = np.linalg.norm(V, axis=1, keepdims=True); cap = 5 * (1 - s / steps) + .2; Y += (V * np.minimum(1, cap / np.maximum(l, 1e-6))).astype(F)
        Y -= np.median(Y, 0); d = np.linalg.norm(Y, axis=1); u = Y / np.maximum(d, 1e-6)[:, None]; o = np.argsort(np.argsort(d / (m + 6) ** .10)) / len(q); d = .10 + .95 * o ** .62 + .50 * np.maximum(0, o - .80) / .20 * r.random(len(q)) ** 2.2   # (dense in the middle, where those with the most links are, loose at the rim)
        nz = Noise(k + 60); d = d * (1 + .34 * nz(u * 1.5) + .12 * nz(u * 4 + 7)); Y = u * d[:, None] * rad[k] * 1.02; t = -(Y @ c[k]) / rad[k]; s = np.clip(t, 0, 2); Y = Y + (Y @ c[k])[:, None] * c[k] * np.where(t > 0, .85, -.12)[:, None]; side = Y - (Y @ c[k])[:, None] * c[k]; Y = Y - side * (1 - 1 / (1 + .75 * s ** 1.5))[:, None]; X[q] = Y + c[k] * (.80 + .05 * np.sin(k * 5.3))   # (drawn out towards the middle, where its links leave)
    z = np.where(g == 0)[0]; A = np.zeros((n, 3)); w = np.zeros(n)                                 # those of no big community: between the ones they know
    for x, y in ((a, b), (b, a)): np.add.at(A, x, X[y] * (g[y] > 0)[:, None]); np.add.at(w, x, g[y] > 0)
    m = A[z] / np.maximum(w[z], 1)[:, None]; u = norm(r.normal(size=(len(z), 3)) + m * 3.0); X[z] = np.where((w[z] > 0)[:, None], m * .45 + u * (.36 + .55 * r.random((len(z), 1)) ** .8), u * (.92 + .22 * r.random((len(z), 1))))
    return X.astype(F)

def blue(X, w, n, r, loose=.62):
    """n of the points, as evenly apart as they can be, those of a larger weight sooner."""
    X = X[w > 0]; w = w[w > 0]; o = np.argsort(r.exponential(size=len(X)) / w); X = X[o]; idx = o; t = cKDTree(X); lo, hi = 0.0, .1; best = np.arange(min(n, len(X)))
    for _ in range(11):
        d = (lo + hi) / 2; dead = np.zeros(len(X), bool); got = []
        for i in range(len(X)):
            if dead[i]: continue
            got.append(i)
            if len(got) >= n: break
            dead[t.query_ball_point(X[i], d)] = True
        if len(got) >= n: lo = d; best = np.array(got)
        else: hi = d
    d = lo * loose; dead = np.zeros(len(X), bool); got = []                      # closer than need be, so that the weights tell
    for i in range(len(X)):
        if dead[i]: continue
        got.append(i)
        if len(got) >= n: break
        dead[t.query_ball_point(X[i], d)] = True
    if len(got) >= n: best = np.array(got)
    return X[best[:n]], d
def morton(X):
    q = np.clip(((X - X.min(0)) / max(np.ptp(X), 1e-6) * 1023), 0, 1023).astype(np.int64); o = np.zeros(len(X), np.int64)
    for b in range(10):
        for k in range(3): o |= ((q[:, k] >> b) & 1) << (3 * b + k)
    return np.argsort(o)
def on_mesh(m, n, r, w=None):
    a, b, c = (m.pos[m.idx[:, i]] for i in range(3)); ar = np.linalg.norm(np.cross(b - a, c - a), axis=1); mid = (a + b + c) / 3; g = lambda k: m.at[k][m.idx].mean(1); W = ar * (w(mid, g) if w else 1); t = r.choice(len(ar), n, p=W / W.sum()); q = r.random((n, 2)); q = np.where(q.sum(1, keepdims=True) > 1, 1 - q, q)
    return a[t] + (b[t] - a[t]) * q[:, :1] + (c[t] - a[t]) * q[:, 1:], norm(m.nrm[m.idx[t]].mean(1)), t

def make_home():
    place, cls, lay = np.array(SRC['place']), np.array(SRC['cls']), np.array(SRC['lay']); com = np.array(SRC['com']) if len(SRC['com']) == SRC['L'] else np.array(SRC['com'])[np.array(SRC['prot'])]; r = rng(17); L = cached('lit', None); W = cached('worms', worms); S = cached('small', small); ves, rib = cached('grains', make_grains); mts, lines = cached('mts', make_mts)
    home = np.zeros((SRC['L'], 3), F); wall = np.zeros_like(home); way = np.zeros_like(home); occ = np.concatenate([c for c, _, _ in W] + [S[:, 1:4]]); R = np.concatenate([np.full(len(c), q) for c, q, _ in W] + [S[:, 4]]); T = Tubes(occ, R); front = lambda P, k=.10: np.exp(-np.clip(-cutd(P), 0, 9) / k)
    def put(ids, X, wl=None, wy=None):
        """Communities stay together: the places in one winding line, the proteins by community along it."""
        ids = ids[np.lexsort((r.random(len(ids)), com[ids]))]; o = morton(X); home[ids] = X[o]; wall[ids] = X[o] if wl is None else wl[o]; way[ids] = CN if wy is None else wy[o]
    def envelope(X): d = nuc(X); n = grad(nuc, X, .004); return X - n * d[:, None], n
    for k in range(13):
        ids = np.where(place == k)[0]; n = len(ids)
        if k in (0, 11):
            if k == 0:
                X = ((r.random((420000, 3)) * 2 - 1) * [1.12, .88, 1.03]).astype(F); X = X[(cutd(X) < -.004) & (cutd(X) > -.5)]; dn = nuc(X); X = X[(pm(X) < -.030) & (dn > .012)]; sh = sheets(X, nuc(X))[0]; X = X[(sh > .006) & (T(X) > .008)]; w = front(X, .09) + .05
            else: X = np.concatenate([spline(l, 160) for l in lines]).astype(F); e, g = onb(norm(r.normal(size=X.shape)).astype(F)); X = X + e * .0045; w = front(X, .12) + .03
            X, d = blue(X, w, n, r); i = cKDTree(X); pmn = grad(pm, X, .004); put(ids, X, X - pmn * pm(X)[:, None], pmn)
        elif k == 1:
            X = (NC + (r.random((500000, 3)) * 2 - 1) * .5).astype(F); c = cut2(X); X = X[(nuc(X) < -.028) & (c < -.004) & (c > -.11)]; t = cKDTree(L['chrom'].pos); dd, i = t.query(X); up = ((X - L['chrom'].pos[i]) * L['chrom'].nrm[i]).sum(1); t2 = cKDTree(L['nucleolus'].pos); d2, j = t2.query(X); up2 = ((X - L['nucleolus'].pos[j]) * L['nucleolus'].nrm[j]).sum(1); ok = (up > .003) & ((up2 > .004) | (d2 > .02)); X, up = X[ok], up[ok]
            X, d = blue(X, np.exp(-up / .02) + .08, n, r); put(ids, X, *envelope(X))
        elif k == 2: X, N, _ = on_mesh(L['nucleolus'], 14000, r, lambda p, g: g('ao') ** 2 + .001); X = X + N * .002; X, d = blue(X, np.ones(len(X)), n, r); put(ids, X, *envelope(X))
        elif k in (3, 10):
            E = L['er' if k == 3 else 'env']; X, N, _ = on_mesh(E, 40000, r, lambda p, g: (g('ao') ** 1.5 + .002) * ((front(p, .10) + .03) if k == 3 else (cut2(p) < -.004) * 1.0)); X = X + N * .002; X, d = blue(X, np.ones(len(X)), n, r); t = cKDTree(E.pos); i = t.query(X)[1]; put(ids, X, X, E.nrm[i])
        elif k == 4: X, N, _ = on_mesh(L['golgi'], 20000, r, lambda p, g: g('ao') + .02); X = X + N * .002; X, d = blue(X, np.ones(len(X)), n, r); i = cKDTree(L['golgi'].pos).query(X)[1]; put(ids, X, X, L['golgi'].nrm[i])
        elif k == 5:
            m = L['mito']; t = Tubes(np.concatenate([c for c, _, _ in W]), np.concatenate([np.full(len(c), q) for c, q, _ in W])); axis = np.concatenate([c for c, _, _ in W]); tr = np.concatenate([np.full(len(c), q) for c, q, _ in W]); ta = cKDTree(axis)
            inside = np.isin(lay[ids], ['m', 'i', 'g']); 
            for part, sel in ((ids[inside], True), (ids[~inside], False)):
                def w(p, g): depth = t(p); return ((depth < -.008) & (cutd(p) > -.045) if sel else (depth > -.004)) * (g('ao') + .01) * (front(p, .10) + .02)
                X, N, _ = on_mesh(m, 26000, r, w); X = X + N * .0018; X, d = blue(X, np.ones(len(X)), len(part), r); dd, i = ta.query(X); q = X - axis[i]; q = q - CN * np.maximum(q @ CN, 0)[:, None]; q = norm(np.where(np.linalg.norm(q, axis=1, keepdims=True) < 1e-4, -CN[None], q)); put(part, X, (axis[i] + q * tr[i][:, None]).astype(F), q.astype(F))
        elif k in (6, 7, 8): s = S[S[:, 0] == k]; X = s[r.permutation(len(s))[np.arange(n) % len(s)]]; c = X[:, 1:4]; p = c + CN * np.minimum(X[:, 4], np.maximum(-cutd(c), -X[:, 4] * .5) + 0)[:, None] * .9; q = norm(r.normal(size=c.shape)); q = norm(q - CN * (q @ CN)[:, None]); put(ids, p.astype(F), (c + q * X[:, 4:5]).astype(F), q.astype(F))
        elif k == 9:
            m = L['pm']; far = np.isin(cls[ids], [2, 4, 7]); through = np.isin(cls[ids], [5, 6, 0, 1])
            for part, f in ((ids[far], lambda p, g: (g('mem') > .9) * (.12 + smoothstep(-.35, 0, cutd(p)))), (ids[through], lambda p, g: (np.abs(g('mem')) < .75) * 6.0 + (g('mem') < -.9) * front(p, .20)), (ids[~far & ~through], lambda p, g: (g('mem') < -.9) * front(p, .25))):
                X, N, _ = on_mesh(m, 40000, r, f); X = X + N * .002; X, d = blue(X, np.ones(len(X)), len(part), r); g = grad(pm, X, .004); put(part, X, X - g * pm(X)[:, None], g)
        elif k == 12: i = r.integers(0, len(ves), 26000); q = norm(r.normal(size=(26000, 3)) + CN * .6); X = ves[i, :3] + q * ves[i, 3:4] * 1.12; X, d = blue(X.astype(F), front(X, .12) + .05, n, r); i = cKDTree(ves[:, :3]).query(X)[1]; q = norm(X - ves[i, :3]); put(ids, X, X, q)
        say(f'   place {k}: {n}, {d:.4f} apart')
    # the proteins with no address wait outside, in a cloud of their own beside the cell: what is left of the map
    P = np.array(SRC['pl']); un = np.where(P == 0)[0]; X = cached('map', None)[un]; X = X / np.percentile(np.linalg.norm(X, axis=1), 96); X = X * (np.minimum(1, 1.25 / np.maximum(np.linalg.norm(X, axis=1), 1e-6)))[:, None]; g = X * .30 + np.array([1.36, .50, -.05]); grey = np.zeros((SRC['N'], 3), F); grey[un] = g; return home, wall, way, grey

def make_links():
    """Which links are drawn at home, a sample: the links of each verdict, near ones sooner, between which two addresses."""
    home = cached('home', make_home)[0]; v = np.array(SRC['v']); a, b = np.array(SRC['a']), np.array(SRC['b']); prot = np.array(SRC['prot']); mask = np.array(SRC['mask']); place = np.array(SRC['place']); r = rng(23); first = np.searchsorted(prot, np.arange(SRC['N'])); last = np.searchsorted(prot, np.arange(SRC['N']), side='right'); G = {(x, y) for x, y in SRC['gates']} | {(y, x) for x, y in SRC['gates']}; out = []
    gated = lambda x, y: any((s, t) in G for s in range(10) if x >> s & 1 for t in range(10) if y >> t & 1); used = np.zeros(SRC['L'], int)
    for verdict, many, reach, most in ((0, 560, .30, 3), (1, 250, .45, 2), (2, 150, .60, 2)):
        E = np.where((v == verdict) & (a != b))[0]; c = []
        for i in E:
            best = None
            for x in range(first[a[i]], last[a[i]]):
                for y in range(first[b[i]], last[b[i]]):
                    if verdict == 0 and not mask[x] & mask[y]: continue
                    if verdict == 1 and not gated(int(mask[x]), int(mask[y])): continue
                    d = float(np.linalg.norm(home[x] - home[y])) + (0 if verdict or place[x] == place[y] else .3)
                    if best is None or d < best[0]: best = (d, x, y)
            if best: c.append(best)
        w = np.array([np.exp(-q[0] / reach) + .004 for q in c]); o = np.argsort(r.exponential(size=len(c)) / w); n = 0; full = {}; room = {0: 3, 1: 2, 2: 2}[verdict]; H = .11
        for i in o:
            d, x, y = c[i]
            if used[x] >= most or used[y] >= most or d < .02: continue
            k = [tuple(np.floor(home[q] / H).astype(int)) + (verdict,) for q in (x, y)]                   # (no thicket anywhere: so many ends a place at the most)
            if any(full.get(q, 0) >= room for q in k): continue
            for q in k: full[q] = full.get(q, 0) + 1
            used[x] += 1; used[y] += 1; out.append((x, y, verdict)); n += 1
            if n >= many: break
        say(f'   verdict {verdict}: {n} of {len(E)}, half within {np.median([c[i][0] for i in o[:n]]):.2f}')
    return np.array(out)

if __name__ == '__main__':
    X = cached('map', make_map); home, wall, way, grey = cached('home', make_home); K = cached('links', make_links); r = rng(5); ok = np.where(np.array(SRC['a']) != np.array(SRC['b']))[0]; g = cached('groups', make_groups); ga, gb = g[np.array(SRC['a'])[ok]], g[np.array(SRC['b'])[ok]]; e = ok[np.argsort(r.exponential(size=len(ok)) / np.where((ga == 0) | (gb == 0), .10, np.where(ga == gb, 1.0, .72)))[:7200]]; q = lambda a: np.clip(np.round(a / 1.75 * 32767), -32767, 32767).astype(np.int16)
    pack(os.path.join(HERE, '..', '..', 'data', 'net.bin'), {}, {'by': 1.75}, {'map': q(X), 'home': q(home), 'wall': q(wall), 'way': np.round(way * 127).astype(np.int8), 'grey': q(grey), 'group': cached('groups', make_groups).astype(np.uint8), 'ends': K[:, :2].astype(np.uint16).copy(), 'verdict': K[:, 2].astype(np.uint8), 'lines': r.permutation(e).astype(np.uint32)})
