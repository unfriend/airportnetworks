"""The skin of cells on the bowel's inside, seen from above: one square of it that goes on without a seam. Small many-sided cells, domed, the borders between them
low; one in eight a goblet cell, its mouth open. Two pictures: how high (cell_h), and each cell's own tone (cell_t; above .9 the goblet cells' mucus)."""
import numpy as np
from scipy.spatial import cKDTree
import os, sys; sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../tools/forms'))   # (the shared kit: tools/forms/README.md)
from kit import rng, smoothstep, Noise
TILE = .50   # (its size in the block's millimetres: about 44 cells across)
def paint(N):
    r = rng(51); n = 44; g = np.stack(np.meshgrid(np.arange(n), np.arange(n), indexing='ij'), -1).reshape(-1, 2).astype(float); g[:, 0] += .5 * (g[:, 1] % 2); P = (g + r.normal(0, .30, g.shape)) / n % 1
    wrap = lambda P: np.concatenate([P + [i, j] for i in (-1, 0, 1) for j in (-1, 0, 1)]); m = len(P)
    for _ in range(4):
        t = cKDTree(wrap(P)); d, k = t.query(P, k=7); q = wrap(P)[k[:, 1:]]; v = P[:, None] - q; L = np.linalg.norm(v, axis=2, keepdims=True); P = (P + (v / L * np.clip(.92 / n - L, 0, None)).sum(1) * .3) % 1
    y, x = (np.mgrid[0:N, 0:N] + .5) / N; Q = np.stack([x, y], -1).reshape(-1, 2); wob = lambda k: (.0022 * np.sin(2 * np.pi * (k * Q[:, ::-1] + [.2, .7]))) + .0014 * np.sin(2 * np.pi * (11 * Q + [.4, .1])); d, i = cKDTree(wrap(P)).query(Q + wob(5), k=3, workers=-1); i %= m
    e = (d[:, 1] - d[:, 0]) * n; tone = r.uniform(.25, .75, m); gob = r.random(m) < .125; G = gob[i[:, 0]]; c = np.clip(d[:, 0] * n / .5, 0, 1)
    h = .62 * smoothstep(0, .34, e) + .38 * (1 - c ** 2); h = np.where(G, h * smoothstep(.10, .62, c) * .95 + .05, h)
    nz = Noise(5); z = nz(np.stack([Q[:, 0] * 260, Q[:, 1] * 260, Q[:, 0] * 0], -1).astype(np.float32), 1.); h = np.clip(h * .93 + .05 * z * (e > .1), 0, 1)
    t = tone[i[:, 0]] * (.55 + .45 * smoothstep(.02, .22, e)); t = np.where(G & (c < .62), .96, np.clip(t, 0, .86)); return h.reshape(N, N) * 255, t.reshape(N, N) * 255
