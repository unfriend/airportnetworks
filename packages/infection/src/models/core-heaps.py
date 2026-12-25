# Twelve pictures of a heap of chromatin (the last one a nucleolus), each with the net of triangles it is worn on, after All the way in 3's clumps
# (packages/dive3/src/models/nucleus-crumb.mjs): lumps on lumps, and on all of it beads of some 12 nm, the spools. A heap's half width is 1.
# usage: python -I packages/infection/src/models/core-heaps.py <folder to write to>      heaps.webp (R, G: which way it faces; B: how open it lies; A: where it is), heaps.net
import sys, os
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, distance_transform_edt, map_coordinates
OUT = sys.argv[1]; N = 256; SS = 3; COLS, ROWS = 4, 3; SEC, RING = 18, (.42, .78, 1.)
unit = lambda v: v / np.linalg.norm(v, axis=-1, keepdims=True)
def raster(P, R, n, k):   # the heights of many balls seen from above, run together softly
    H = np.full((n, n), -9., np.float32); y, x = np.mgrid[0:n, 0:n]; 
    for (px, py, pz), r in zip(P, R):
        a, b = (px + 1) * n / 2 - .5, (1 - py) * n / 2 - .5; w = r * n / 2; i0, i1 = max(0, int(b - w)), min(n, int(b + w) + 2); j0, j1 = max(0, int(a - w)), min(n, int(a + w) + 2)
        if i0 >= i1 or j0 >= j1: continue
        d = ((x[i0:i1, j0:j1] - a) ** 2 + (y[i0:i1, j0:j1] - b) ** 2) / w ** 2; q = np.where(d < 1, pz + r * np.sqrt(np.maximum(1 - d, 0)), -9); o = H[i0:i1, j0:j1]; m = np.maximum(o, q); t = np.clip(1 - np.abs(o - q) / k, 0, 1); H[i0:i1, j0:j1] = m + np.where(np.minimum(o, q) > -8, t * t * k * .25, 0)
    return H
def heap(seed, kind):
    r = np.random.default_rng(seed); round_ = kind == 'nucleolus'
    if round_: L0 = [(np.array([0, 0, -.12]), .68), (np.array([.3, .12, -.1]), .5), (np.array([-.28, -.16, -.1]), .55), (np.array([-.05, .3, -.15]), .45)]
    else:
        a = r.uniform(0, 6.28); L0 = [(np.zeros(3), r.uniform(.36, .46))]
        for k in range(r.integers(4, 7)): p, q = L0[r.integers(max(0, len(L0) - 3), len(L0))]; a += r.normal(0, 1.1); L0.append((p + np.array([np.cos(a), np.sin(a), r.normal(0, .35)]) * q * r.uniform(.8, 1.2), r.uniform(.2, .4)))
    def on(L, n, lo, hi, out, sub):
        o = []
        for p, q in L:
            m = int(n * (q / .4) ** 2 + 3); d = unit(r.normal(0, 1, (m, 3))); d[:, 2] = np.abs(d[:, 2]) - .25; d = unit(d)
            for v in d: s = np.clip(q * r.uniform(lo, hi), *sub); o.append((p + v * (q * out - s * .3), s))
        return o
    L1 = on(L0, 16 if not round_ else 26, .28, .56, .95, (.07, .22)); L2 = on(L1, 9, .30, .60, .97, (.035, .10)); S = L0 + L1 + L2; P = np.array([x[0] for x in S]); R = np.array([x[1] for x in S])
    ext = np.maximum(np.abs(P[:, :2]).max(0), 0); lo, hi = (P - R[:, None])[:, :2].min(0), (P + R[:, None])[:, :2].max(0); c = (lo + hi) / 2; k = .955 / ((hi - lo).max() / 2 + .03); P = (P - [*c, 0]) * k; R = R * k; n = N * SS
    H = raster(P, R, n, .05); body = np.where(H > -8, H, np.nan)
    # the beads: thrown over it, a bead every so often along a loose line, standing out of it a little more than half
    b = .0175 if not round_ else .010; m = 5200 if not round_ else 9000; q = r.uniform(-.97, .97, (m * 3, 2)); i = np.clip(((1 - q[:, 1]) * n / 2).astype(int), 0, n - 1); j = np.clip(((q[:, 0] + 1) * n / 2).astype(int), 0, n - 1); z = H[i, j]; ok = z > -8; q, z = q[ok][:m], z[ok][:m]
    s = b * r.uniform(.85, 1.25, len(q)); B = raster(np.c_[q, z - s * .25], s, n, .008); T = np.where(H > -8, np.maximum(H, B), B); T = np.where(T > -8, T, -9.)
    a = (T > -8).astype(np.float32); floor = np.nanmin(np.where(T > -8, T, np.nan)); inner = np.where(T > -8, T, floor)
    # how it faces: its own form, a little of the lumps, a little of the beads. (outside: carried on from the edge, so a softer picture of it has no rim)
    i = distance_transform_edt(a < .5, return_distances=False, return_indices=True); inner = inner[tuple(i)]; f = lambda s: gaussian_filter(inner, s * n / 768); form = .42 * f(16) + .33 * f(5) + .25 * f(1.6) if not round_ else .7 * f(18) + .2 * f(5) + .10 * f(1.6); gy, gx = np.gradient(form, 2 / n); 
    d = distance_transform_edt(a > .5) * 2 / n; e = np.exp(-d / .05); rim = gaussian_filter(np.where(a > .5, d, 0), 3); ry, rx = np.gradient(rim, 2 / n); nx = -gx - e * rx * 1.1; ny = gy + e * ry * 1.1; l = np.sqrt(nx ** 2 + ny ** 2 + 1); nx, ny = nx / l, ny / l
    # how open: what stands higher round it, at four sizes
    ao = np.ones((n, n))
    for s, w in ((3, .55), (9, .75), (26, .85), (60, .6)): ao *= np.exp(-np.maximum(gaussian_filter(inner, s * n / 768) - inner, 0) / (s / 768 * 2) * w)
    ao = np.clip(ao, 0, 1); box = lambda q: q.reshape(N, SS, N, SS).mean((1, 3)); A = np.stack([box(nx) * .5 + .5, box(ny) * .5 + .5, box(ao), box(a)], -1)
    # its net: the middle, and three rings of eighteen that keep to its outline; heights from the soft form
    hs = gaussian_filter(inner, 7 * n / 768); V = [[0, 0, map_coordinates(hs, [[n / 2], [n / 2]], order=1)[0]]]; an = np.arange(SEC) / SEC * 2 * np.pi; t = np.linspace(0, 1.38, 500); out = []
    fine = np.linspace(0, 2 * np.pi, 361)[:-1]; edge = np.array([t[np.where(map_coordinates(a, [(1 - t * np.sin(u)) * n / 2 - .5, (t * np.cos(u) + 1) * n / 2 - .5], order=1) > .3)[0].max(initial=0)] for u in fine])
    w = int(360 / SEC / 2) + 3; edge = np.array([np.r_[edge, edge, edge][360 + i * 360 // SEC - w:360 + i * 360 // SEC + w + 1].max() for i in range(SEC)]) * 1.035 + .012
    for g in RING:
        for u, e in zip(an, edge): x, y = np.cos(u) * e * g, np.sin(u) * e * g; k = max(abs(x), abs(y), 1e-9); q = min(1, .995 / k); x, y = x * q, y * q; V.append([x, y, map_coordinates(hs, [[np.clip((1 - y * .93) * n / 2, 0, n - 1)], [np.clip((x * .93 + 1) * n / 2, 0, n - 1)]], order=1)[0]])
    V = np.array(V); V[:, 2] -= V[:, 2].mean(); return A, V, a.mean()
sheet = np.zeros((ROWS * N, COLS * N, 4)); nets = []
for i in range(COLS * ROWS):
    A, V, share = heap(400 + 7 * i, 'nucleolus' if i == COLS * ROWS - 1 else 'heap'); y, x = divmod(i, COLS); sheet[y * N:(y + 1) * N, x * N:(x + 1) * N] = A; nets.append(V); print(i, 'fills', round(share, 2), 'open', round(A[..., 2][A[..., 3] > .5].mean(), 2), 'net z', V[:, 2].min().round(2), V[:, 2].max().round(2), flush=True)
q = np.round(np.clip(sheet, 0, 1) * 255).astype('u1'); q[..., :3] = np.where(q[..., 3:] == 0, [128, 128, 200], q[..., :3]); im = Image.fromarray(q, 'RGBA'); im.save(OUT + '/heaps.png')
im.save(OUT + '/heaps.webp', lossless=False, quality=93, alpha_quality=80, method=6, exact=True); print('webp', os.path.getsize(OUT + '/heaps.webp') // 1024, 'kB'); im.save(OUT + '/heaps-l.webp', lossless=True, quality=100, method=6, exact=True); print('lossless', os.path.getsize(OUT + '/heaps-l.webp') // 1024)
np.array(nets).astype('f4').tofile(OUT + '/heaps.net')
# a look at them, lit
n = sheet[..., :3] * 2 - 1; z = np.sqrt(np.maximum(1 - n[..., 0] ** 2 - n[..., 1] ** 2, 0)); K = np.array([-.62, .66, .58]) / np.linalg.norm([-.62, .66, .58]); lam = np.clip((n[..., 0] * K[0] + n[..., 1] * K[1] + z * K[2] + .3) / 1.3, 0, 1); ao = sheet[..., 2]; c = np.array([.19, .16, .52]) * (lam * (.4 + .6 * ao) * 1. + ao * .4)[..., None]; bg = np.array([.012, .011, .03]); c = c * sheet[..., 3:] + bg * (1 - sheet[..., 3:]); k = 6.2 * c; c = c * (k + .5) / (c * (k + 1.7) + .06); Image.fromarray((np.clip(c, 0, 1) * 255).astype('u1')).save(OUT + '/heaps-lit.png')
