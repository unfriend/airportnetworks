"""How the lining of a small airway folds as its muscle ring tightens, worked out as a sheet that keeps its length (step 1 of the set 'airway'; airway.py is step 2).

  python airway_fold.py <work folder>        writes fold.npz: B, A (keys, along, round, 2) in units of the scene

The sheet is a layer of tall cells on its base (the basement membrane): the base keeps its length, the cells keep their volume, the soft tissue between the base and
the muscle keeps its own and swells by as much again, and the muscle's ring gets smaller. Then the lining can only buckle: the folds are the outcome, not drawn.
Of the airway's inside (its area in section) about a sixth is left with the muscle only 14 parts in 100 shorter: that is why so little squeezing does so much.
"""
import sys, numpy as np, numba as nb
from scipy.spatial import cKDTree
W = sys.argv[1]
NI, NJ, KEYS, L = 256, 80, 6, 1.0        # round, along, states from open to tight, how long
RM0, RM1, E0 = .500, .430, .050          # the muscle ring's inner radius open and tight; how tall the cells are
P0 = 2 * np.pi * .452 * 1.10             # the base's length round: a tenth more than a smooth ring would need
LP0, SWELL = np.pi * (.5 ** 2 - .440 ** 2), .98      # the soft tissue's area, and how much of it comes on top as it swells
BEND = int(sys.argv[2]) if len(sys.argv) > 2 else 4                                # how stiff the sheet is: the stiffer, the fewer folds and the deeper

@nb.njit(cache=True, fastmath=True)
def step(B, A, n, rm, aB, e, bend, contact):
    nj, ni = B.shape[0], B.shape[1]; lb = P0 / ni; d0 = .010; t1 = np.zeros(ni); t2 = np.zeros(ni)
    for it in range(n):
        for j in range(nj):
            b, a = B[j], A[j]
            for i in range(ni):                                           # the base keeps its length
                k = (i + 1) % ni; dx = b[k, 0] - b[i, 0]; dy = b[k, 1] - b[i, 1]; l = np.sqrt(dx * dx + dy * dy) + 1e-9; f = .5 * (l - lb) / l * .9
                b[i, 0] += dx * f; b[i, 1] += dy * f; b[k, 0] -= dx * f; b[k, 1] -= dy * f
            for w in range(bend):                                           # it does not like to bend: short waves cost most (a fourth difference, taken off)
                for c in range(2):
                    x = b[:, c]
                    for i in range(ni): t1[i] = x[i - 1] - 2 * x[i] + x[(i + 1) % ni]
                    for i in range(ni): t2[i] = t1[i - 1] - 2 * t1[i] + t1[(i + 1) % ni]
                    for i in range(ni): x[i] -= .060 * t2[i]
            s = 0.
            for i in range(ni): k = (i + 1) % ni; s += b[i, 0] * b[k, 1] - b[k, 0] * b[i, 1]
            pr = (aB - .5 * s) / P0 * .25                                    # what is inside the base keeps its area: soft tissue neither comes nor goes
            for i in range(ni):
                p = (i - 1) % ni; k = (i + 1) % ni; tx = b[k, 0] - b[p, 0]; ty = b[k, 1] - b[p, 1]; l = np.sqrt(tx * tx + ty * ty) + 1e-9
                b[i, 0] += ty / l * pr; b[i, 1] -= tx / l * pr
                r = np.sqrt(b[i, 0] ** 2 + b[i, 1] ** 2); top = rm - .016
                if r > top: b[i, 0] *= top / r; b[i, 1] *= top / r
            for i in range(ni):                                           # the cells: as tall as they are, upright, their volume kept
                p = (i - 1) % ni; k = (i + 1) % ni; tx = b[k, 0] - b[p, 0]; ty = b[k, 1] - b[p, 1]; l = np.sqrt(tx * tx + ty * ty) + 1e-9; nx = -ty / l; ny = tx / l
                w = np.sqrt((a[k, 0] - a[p, 0]) ** 2 + (a[k, 1] - a[p, 1]) ** 2); h = 2 * e / (1 + min(max(w / (2 * lb), .35), 2.0)); h = .5 * h + .5 * e
                gx = b[i, 0] + nx * h - a[i, 0]; gy = b[i, 1] + ny * h - a[i, 1]; a[i, 0] += .30 * gx; a[i, 1] += .30 * gy; b[i, 0] -= .06 * gx; b[i, 1] -= .06 * gy
                mx = .5 * (a[p, 0] + a[k, 0]) - a[i, 0]; my = .5 * (a[p, 1] + a[k, 1]) - a[i, 1]; a[i, 0] += .16 * mx; a[i, 1] += .16 * my
            if contact and it % 2 == 0:                                   # two sides of a cleft meet and stop
                for i in range(ni):
                    for m in range(12, 74):
                        k = (i + m) % ni; dx = a[k, 0] - a[i, 0]; dy = a[k, 1] - a[i, 1]; d2 = dx * dx + dy * dy
                        if d2 < d0 * d0:
                            d = np.sqrt(d2) + 1e-9; f = .5 * (d0 - d) / d * .45; a[i, 0] -= dx * f; a[i, 1] -= dy * f; a[k, 0] += dx * f; a[k, 1] += dy * f; b[i, 0] -= .3 * dx * f; b[i, 1] -= .3 * dy * f; b[k, 0] += .3 * dx * f; b[k, 1] += .3 * dy * f
        for j in range(nj):                                               # along the airway the folds hold together
            p = max(j - 1, 0); q = min(j + 1, nj - 1)
            for i in range(ni):
                for c in range(2):
                    B[j, i, c] += .16 * (.5 * (B[p, i, c] + B[q, i, c]) - B[j, i, c]); A[j, i, c] += .16 * (.5 * (A[p, i, c] + A[q, i, c]) - A[j, i, c])

def tops(B, e):   # where the cells' tops are: every one as far from the base as it is tall, and where two sides of a cleft are nearer than that they meet in its middle: so they never pass through each other
    out = np.empty_like(B); q = np.arange(8) / 8
    for j in range(len(B)):
        b = B[j]; d = (b[:, None] * (1 - q[None, :, None]) + np.roll(b, -1, 0)[:, None] * q[None, :, None]).reshape(-1, 2); n = len(d); t = cKDTree(d); tg = np.roll(b, -1, 0) - np.roll(b, 1, 0); tg /= np.linalg.norm(tg, axis=1, keepdims=True); at = np.arange(NI) * 8
        p = b + np.stack([-tg[:, 1], tg[:, 0]], 1) * .002; go = np.ones(NI, bool); st = e / 40
        for _ in range(44):
            w, k = t.query(p); g = (p - d[k]) / np.maximum(w, 1e-6)[:, None]; r = p + g * np.minimum(st, np.maximum(e - w, 0))[:, None]; w2, k2 = t.query(r + g * .0035); far = np.abs(k2 - at); far = np.minimum(far, n - far); go &= far < 90; p = np.where(go[:, None], r, p)
        for _ in range(2): p = .5 * p + .25 * (np.roll(p, 1, 0) + np.roll(p, -1, 0))
        out[j] = p
    return .5 * out + .25 * (np.concatenate([out[:1], out[:-1]]) + np.concatenate([out[1:], out[-1:]]))

def area(X): x, y = X[..., 0], X[..., 1]; return .5 * (x * np.roll(y, -1, -1) - np.roll(x, -1, -1) * y).sum(-1)

SEED = int(sys.argv[3]) if len(sys.argv) > 3 else 11; rng = np.random.default_rng(SEED); th = np.arange(NI) / NI * 2 * np.pi; s = np.arange(NJ) / (NJ - 1) * L
bump = np.zeros((NJ, NI))
for m in range(4, 13):                                                    # a first unevenness that runs along and drifts a little: where folds begin
    a = rng.normal() / (1 + ((m - 7.4) / 1.6) ** 2); d = rng.uniform(-1.1, 1.1); ph = rng.uniform(0, 6.283); bump += a * np.cos(m * th[None] + ph + d * s[:, None] + .5 * np.sin(2.6 * s[:, None] + ph))
r = .440 + .022 * bump / bump.std(); B = np.stack([r * np.cos(th), r * np.sin(th)], -1); A = B * (1 - E0 / r)[..., None]
out, info = [], []
for k in range(KEYS):
    x = k / (KEYS - 1); n = 3000 if k == 0 else 2400
    for sub in range(1 if k == 0 else 6):
        y = x if k == 0 else (k - 1 + (sub + 1) / 6) / (KEYS - 1); rm = RM0 + (RM1 - RM0) * y; lp = LP0 * (1 + SWELL * y); step(B, A, n // (1 if k == 0 else 6), rm, np.pi * rm * rm - lp, E0 * (1 + .10 * y), BEND, True)
    out.append((B.copy(), tops(B, E0 * (1 + .10 * x)))); info.append([rm, float(area(out[-1][1]).mean()), float(np.abs(area(B)).mean()), lp]); print('state', k, 'muscle ring', round(rm, 3), 'open area', round(info[-1][1], 4), 'of the first', round(info[-1][1] / info[0][1], 3), flush=True)
def crossings(X):                                                         # a sheet cannot pass through itself: how many pairs of its pieces do
    n = 0
    for q in X:
        p, d = q, np.roll(q, -1, 0) - q; c = lambda a, b: a[..., 0] * b[..., 1] - a[..., 1] * b[..., 0]; r_ = p[None] - p[:, None]; den = c(d[:, None], d[None]); t = c(r_, d[None]) / np.where(den == 0, 1e-12, den); u = c(r_, d[:, None]) / np.where(den == 0, 1e-12, den); n += int(((t > 0) & (t < 1) & (u > 0) & (u < 1) & (np.abs(den) > 1e-12)).sum()) // 2
    return n
print('crossings, state by state', [crossings(o[1][::4]) for o in out], 'bases', [crossings(o[0][::4]) for o in out])
np.savez(W + '/fold.npz', B=np.stack([o[0] for o in out]), A=np.stack([o[1] for o in out]), info=np.array(info))
