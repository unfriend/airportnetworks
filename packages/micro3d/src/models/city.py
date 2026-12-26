"""The drawn slice of the bowel's wall as tiles: python city.py <data folder>. Reads the cut's own picture back (wallpic_hi.bin: front_h, front_e, front_d) and writes a grid
of tiles, as many as the study has a slice on average (162 million tiles over 24,945 slices: 6,494). A tile holds: its district; what it shows by itself (how many nuclei: 0 to 255); the
same after it has asked its neighbours once, and after many times. (The study does the same with a longer fingerprint a tile, then sorts the tiles into groups.)
"""
import sys, io, json, struct
import numpy as np
from PIL import Image
import os, sys; sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../tools/forms'))   # (the shared kit: tools/forms/README.md)
from kit import *
OUT = sys.argv[1] if len(sys.argv) > 1 else '../../data'
b = open(f'{OUT}/wallpic_hi.bin', 'rb').read(); n = struct.unpack('<I', b[4:8])[0]; H = json.loads(b[8:8 + n]); at = 8 + n
def pic(k): a = H['arrays'][k]; return np.asarray(Image.open(io.BytesIO(b[at + a['o']:at + a['o'] + a['n']])).convert('L'))
h, e, d = (pic('front_' + k) for k in 'hed'); NX, NY = 103, 70; cut = lambda a, i, j: a[int(j * a.shape[0] / NY):int((j + 1) * a.shape[0] / NY), int(i * a.shape[1] / NX):int((i + 1) * a.shape[1] / NX)]
D = np.zeros((NY, NX), np.uint8); R = np.zeros((NY, NX), F)
for j in range(NY):
    for i in range(NX):
        q = cut(d, i, j); k = q >> 4; air = (q & 15) == 0; c = np.bincount(k[~air].ravel(), minlength=8) if (~air).any() else np.zeros(8); D[j, i] = 0 if air.mean() > .55 else int(c.argmax()); R[j, i] = cut(h, i, j).mean()
m = D > 0; lo, hi = np.percentile(R[m], [2, 98]); R = np.clip((R - lo) / (hi - lo), 0, 1) * m
def ask(a, n):
    for _ in range(n):
        s = a * m * 2; w = m * 2.
        for dy, dx in ((0, 1), (1, 0), (0, -1), (-1, 0)): s = s + np.roll(a * m, (dy, dx), (0, 1)); w = w + np.roll(m, (dy, dx), (0, 1))
        a = np.where(m, s / np.maximum(w, 1), 0)
    return a
A1, A2 = ask(R, 2), ask(R, 14); q = np.stack([D.astype(F), R * 255, A1 * 255, A2 * 255], -1); N = int(m.sum())
say('tiles', NX * NY, 'with tissue', N, {k: round(float((D == k).sum() / N), 4) for k in (1, 2, 3, 4, 6)})
pack(f'{OUT}/city.bin', {}, extra={'nx': NX, 'ny': NY, 'n': N}, more={'tiles': np.clip(np.round(q), 0, 255).astype(np.uint8).ravel()})
