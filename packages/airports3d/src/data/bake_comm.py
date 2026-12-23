"""The living globe's maps, step 2d: the communities as a wash of colour round their airports (the airports story's Louvain
communities and colours): comm.npy, six faces of 256, the colour times how strongly it covers a place.
usage: python3 bake_comm.py <work folder> <comm.json: [[lat, lon, community, routes] ...]> <colours.json: [[r, g, b] ...]>"""
import sys, json
import numpy as np
from scipy.spatial import cKDTree
from cube import *
OUT = sys.argv[1]; A = np.array(json.load(open(sys.argv[2])), 'f8'); C = np.array(json.load(open(sys.argv[3])), 'f4')
la, lo = np.radians(A[:, 0]), np.radians(A[:, 1]); P = np.stack([np.cos(la) * np.cos(lo), np.sin(la), -np.cos(la) * np.sin(lo)], -1); k = np.minimum(A[:, 2].astype(int), len(C) - 1)
tree = cKDTree(P); water = np.load(f'{OUT}/water.npy'); out = np.zeros((6, 256, 256, 3), 'u1')
for f in range(6):
    v = face_dirs(256, f); d, i = tree.query(v.reshape(-1, 3), k=24)
    w = np.exp(-(d / .075) ** 2) * (1 + np.log1p(A[i, 3]))
    s = w.sum(1); col = (C[k[i]] * w[..., None]).sum(1) / np.maximum(s, 1e-9)[:, None]
    a = (1 - np.exp(-s * .55)) * (.35 + .65 * (1 - look(blur(water.astype('f4'), .5), v).reshape(-1)))
    out[f] = np.clip(col * a[:, None] * 255 + .5, 0, 255).reshape(256, 256, 3)
np.save(f'{OUT}/comm.npy', out); print('comm', out.mean())
