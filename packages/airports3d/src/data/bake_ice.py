"""The living globe's maps, step 1b: the sea's ice as AMSR2 measured it (JAXA, through NASA GIBS), 22 September 2024, broken
into floes with leads of open water between them. Writes icecon.npy (the share, 4k) and ice.npy (the floes, 0 to 1, 8k).
usage: python3 bake_ice.py <raw folder> <work folder>"""
import sys
import numpy as np
from PIL import Image
from cube import *
RAW, OUT = sys.argv[1], sys.argv[2]
a = np.asarray(Image.open(f'{RAW}/ice.png').convert('RGBA'), 'f4') / 255      # the picture's own scale: white all ice, pink to red much, then through the rainbow to little
mx, mn = a[..., :3].max(-1), a[..., :3].min(-1); d = np.maximum(mx - mn, 1e-3); r, g, b = a[..., 0], a[..., 1], a[..., 2]
hue = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) / 6
con = np.where((r > .99) & (np.abs(g - b) < .01), .8 + .2 * g, .8 - .78 * hue) * (a[..., 3] > .5)
con[:12] = con[12:40].max(0); con = blur(con, .25); np.save(f'{OUT}/icecon.npy', con)
W, H = 8192, 4096
la = (90 - (np.arange(H) + .5) / H * 180); rows = np.nonzero(np.abs(la) > 50)[0]
lo = np.radians((np.arange(W) + .5) / W * 360 - 180); ice = np.zeros((H, W), 'f4')
rnd = np.random.default_rng(5)
# floes: the cells round scattered points (a point an area of about 0.35 degrees), their edges the leads
from scipy.spatial import cKDTree
n = 260000; v = rnd.normal(size=(n, 3)); v /= np.linalg.norm(v, axis=1, keepdims=True); v = v[np.abs(v[:, 1]) > .74]; tree = cKDTree(v); keep = rnd.random(len(v))
for part in np.array_split(rows, 12):
    c = np.cos(np.radians(la[part]))[:, None]; p = np.stack([c * np.cos(lo), np.repeat(np.sin(np.radians(la[part]))[:, None], W, 1), -c * np.sin(lo)], -1).astype('f4')
    k = con[np.minimum(part // 2, con.shape[0] - 1)][:, np.arange(W) // 2]; need = k > .04
    q = p[need]; q = q + (noise(q, 40, 3, 3)[:, None] - .5) * .006; dd, i = tree.query(q, k=2, workers=-1)
    edge = (dd[:, 1] - dd[:, 0]) / np.radians(.12); kk = k[need]
    f = np.clip(edge * 1.6 - .9 * (1 - kk) + .25, 0, 1) * (keep[i[:, 0]] < kk * 1.25 - .05)
    f = np.maximum(f, np.clip((kk - .93) * 14, 0, 1) * (.75 + .25 * np.clip(edge * 3, 0, 1)))
    t = np.zeros(k.shape, 'f4'); t[need] = f; ice[part] = t
np.save(f'{OUT}/ice.npy', ice.astype('f2')); print('ice', (ice > .5).mean(), con.max())
