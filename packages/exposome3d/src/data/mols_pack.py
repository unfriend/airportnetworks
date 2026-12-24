"""The molecules of mols.py made ready for gen.mjs: the parts of a salt set side by side, touching (the force field leaves them on top of each other), everything in bytes.
python -I mols_pack.py mols.npz <folder>   writes mols.json, mols-nb.json, mols-xyz.s8, mols-z.u8, mols-b.u16"""
import json, os, sys
import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from scipy.spatial.distance import cdist

GAP = 2.7   # Å between the nearest atoms of two parts: about an ion's distance from its neighbours

def apart(X, B):
    n = len(X); c, l = connected_components(coo_matrix((np.ones(len(B)), (B[:, 0], B[:, 1])), shape=(n, n)), directed=False) if len(B) else (n, np.arange(n))
    if c < 2 or min(cdist(X[l == i], X[l != i]).min() for i in range(c)) > 2.2: return X, False
    parts = sorted(range(c), key=lambda i: -(l == i).sum()); X = X.copy(); done = X[l == parts[0]] - X[l == parts[0]].mean(0); X[l == parts[0]] = done
    # each further part goes round the first ones, where it comes nearest to their middle without touching them
    t = np.arange(240); y = 1 - 2 * (t + .5) / 240; w = np.sqrt(1 - y * y); D = np.c_[w * np.cos(2.39996 * t), y * .8, w * np.sin(2.39996 * t) * .35]; D /= np.linalg.norm(D, axis=1)[:, None]
    for i in parts[1:]:
        P = X[l == i] - X[l == i].mean(0); best = None
        for d in D:
            r = 0.
            while cdist(P + d * r, done).min() < GAP: r += .1
            v = np.linalg.norm(P + d * r + 0, axis=1).max()
            if best is None or v < best[0]: best = (v, P + d * r)
        X[l == i] = best[1]; done = np.r_[done, best[1]]
    X = X - X.mean(0); w, V = np.linalg.eigh(X.T @ X); V = V[:, ::-1]
    if np.linalg.det(V) < 0: V[:, 2] *= -1
    return X @ V, True

if __name__ == '__main__':
    d = np.load(sys.argv[1]); out = sys.argv[2]; n, nb, o, e, xs, rs, moved = d['n'], d['nb'], 0, 0, [], [], 0
    for k in range(len(n)):
        X = d['pos'][o:o + n[k]].astype(float); B = d['bond'][e:e + nb[k]].astype(int); o += n[k]; e += nb[k]
        X, m = apart(X, B) if len(X) > 1 else (X, False); moved += m; r = float(np.linalg.norm(X, axis=1).max()) if len(X) else 0.; rs.append(round(r, 3)); xs.append(np.round(127 * X / max(r, 1e-6)).astype(np.int8))
    json.dump({'sub': d['sub'].tolist(), 'n': n.tolist(), 'r': rs}, open(os.path.join(out, 'mols.json'), 'w')); json.dump(nb.tolist(), open(os.path.join(out, 'mols-nb.json'), 'w'))
    np.concatenate(xs).tofile(os.path.join(out, 'mols-xyz.s8')); d['z'].astype(np.uint8).tofile(os.path.join(out, 'mols-z.u8')); d['bond'].astype('<u2').tofile(os.path.join(out, 'mols-b.u16'))
    print(len(n), 'molecules,', moved, 'salts set apart')
