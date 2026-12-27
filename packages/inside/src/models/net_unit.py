"""One nerve cell's fibres on the cut through the biceps: models/net_unit.json (sets/net_unit.js). Run after mu_cut.py: python3 -I packages/inside/src/models/net_unit.py
How many: 209 fibres to a nerve cell in the biceps, on average (Gath and Stalberg 1981, PubMed 7262230). Ours: which ones, scattered by chance over a round patch 6.4 mm wide, as they do lie scattered in a muscle; and the ways
the twigs take. Each stands on a fibre's cut end of our own model (data/mu_cut.bin): in the bundle that stands out on the end of one of its fibres, on the others anywhere on their cut faces. Written with the wound shut, in
thousandths of a millimetre, as the model is; the set opens it. root: the nerve twig of the model, cut across, that lies nearest: out of it the branches come."""
import gzip, json, os, struct
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); N, WIDE, R = 209, 3.2, np.random.default_rng(23)
raw = open(os.path.join(HERE, '..', '..', 'data', 'mu_cut.bin'), 'rb').read(); b = gzip.decompress(raw) if raw[:2] == b'\x1f\x8b' else raw; n = struct.unpack_from('<I', b, 4)[0]; H = json.loads(b[8:8 + n]); base = (8 + n + 3) // 4 * 4
T = {'f32': '<f4', 's16': '<i2', 'u16': '<u2', 'u8': 'u1', 's8': 'i1', 'u32': '<u4'}; arr = lambda q: np.frombuffer(b, T[q[2]], q[1], base + q[0])
def mesh(k):
    m = H['meshes'][k][0]; A = m['arrays']; p = arr(A['position']).reshape(-1, 3); lo, sz = np.array(m['box'][0]), np.array(m['box'][1]); return p, lo + sz * (p / 65535.), arr(A['aKind']).reshape(-1, 4), arr(A['index']).astype(np.int64).reshape(-1, 3)
def pieces(p, K, I):     # (which corners hang together)
    _, w = np.unique(np.concatenate([p, K[:, 2:3]], 1), axis=0, return_inverse=True); w = w.ravel(); par = np.arange(w.max() + 1)
    def f(i):
        while par[i] != i: par[i] = par[par[i]]; i = par[i]
        return i
    for t in w[I]: a, c, d = f(t[0]), f(t[1]), f(t[2]); par[c] = a; par[f(d)] = a
    return np.array([f(i) for i in range(len(par))])[w]
# the ends of the fibres that stand out
p, P, K, I = mesh('fibres'); own = pieces(p, K, I); ends = np.array([P[q].mean(0) for q in ((own == c) & (K[:, 1] > 127) & (K[:, 0] == 7) for c in np.unique(own)) if q.sum() > 2]); mid = ends.mean(0); reach = np.hypot(*(ends - mid)[:, [0, 2]].T).max()
# the cut faces of the others: triangles whose three corners lie on the cut, of a bundle, of the lower side
p, P, K, I = mesh('cut'); ok = ((K[I, 1] >> 1 << 1) > 127).all(1) & (K[I[:, 0], 0] == 0) & (K[I, 1] % 2 == 0).all(1); F = P[I[ok]]; c = F.mean(1); near = np.hypot(c[:, 0] - mid[0], c[:, 2] - mid[2]) < WIDE + 1; F = F[near]; n3 = np.cross(F[:, 1] - F[:, 0], F[:, 2] - F[:, 0]); F = F[n3[:, 1] > .2 * np.linalg.norm(n3, axis=1)]
def under(x, z):
    a, b_, c_ = F[:, 0], F[:, 1], F[:, 2]; d = (b_[:, 2] - c_[:, 2]) * (a[:, 0] - c_[:, 0]) + (c_[:, 0] - b_[:, 0]) * (a[:, 2] - c_[:, 2]); d = np.where(np.abs(d) < 1e-12, 1e-12, d); u = ((b_[:, 2] - c_[:, 2]) * (x - c_[:, 0]) + (c_[:, 0] - b_[:, 0]) * (z - c_[:, 2])) / d; v = ((c_[:, 2] - a[:, 2]) * (x - c_[:, 0]) + (a[:, 0] - c_[:, 0]) * (z - c_[:, 2])) / d; w = 1 - u - v
    q = np.flatnonzero((u >= 0) & (v >= 0) & (w >= 0)); return None if not len(q) else float(max(u[i] * a[i, 1] + v[i] * b_[i, 1] + w[i] * c_[i, 1] for i in q))
at, tries = [], 0
while len(at) < N and tries < 40000:
    tries += 1; r, a = WIDE * np.sqrt(R.random()), 2 * np.pi * R.random(); x, z = mid[0] + r * np.cos(a), mid[2] + r * np.sin(a); hero = np.hypot(x - mid[0], z - mid[2]) < reach
    if hero: e = ends[np.argmin(np.hypot(ends[:, 0] - x, ends[:, 2] - z))]; x, y, z = e; ok = np.hypot(ends[:, 0] - x, ends[:, 2] - z).min() < .1
    else: y = under(x, z); ok = y is not None
    if ok and all(np.hypot(x - q[0], z - q[2]) > .17 for q in at): at.append([x, y, z, int(hero)])
A = np.array(sorted(at, key=lambda q: -q[3])); assert len(A) == N     # (those of the bundle that stands out come first: `here` of them)
# the nerve twig nearest to it, cut across
nv = (K[:, 0] == 6) & (K[:, 1] > 127) & (K[:, 1] % 2 == 0); own = pieces(p[:], K, I[(K[I[:, 0], 0] == 6)]) if nv.any() else None; best = min((P[nv & (own == c)].mean(0) for c in np.unique(own[nv])), key=lambda q: np.hypot(q[0] - mid[0], q[2] - mid[2]))
i3 = lambda q: [int(round(1000 * v)) for v in q]; out = {'about': 'written by models/net_unit.py: one nerve cell of the biceps and its fibres; what is measured and what is ours stands there', 'root': i3(best), 'mid': i3(mid), 'here': int(A[:, 3].sum()), 'at': [i3(q[:3]) for q in A]}
open(os.path.join(HERE, 'net_unit.json'), 'w').write(json.dumps(out, separators=(',', ':')) + '\n'); print(len(ends), 'ends,', len(F), 'faces; reach', round(float(reach), 2), 'mid', mid.round(2), 'here', out['here'], 'root', best.round(2), 'tries', tries, 'heights', A[:, 1].min().round(2), A[:, 1].max().round(2))
