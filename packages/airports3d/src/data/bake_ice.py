"""The living globe's maps, step 1b: the sea's ice as AMSR2 measured it (JAXA, through NASA GIBS), 22 September 2024, broken
into plates with straight leads of open water between them, its edge into floes. Writes icecon.npy (the share, 4k), ice.npy (how much the ice covers
the water, 0 to 1, 8k) and icetone.npy (from thin blue-grey ice, 0, to old snow, 1). After bake_maps.py.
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
con[:12] = con[12:40].max(0)
# next to a coast the instrument sees land and ice in one and says nothing: there the nearest ice that it did see counts
from scipy import ndimage as ndi
W, H = 8192, 4096
land = np.load(f'{OUT}/seaf.npy').astype('f4').reshape(H // 2, 2, W // 2, 2).mean((1, 3)) < .5; by = ndi.binary_dilation(land, iterations=9)
idx = ndi.distance_transform_edt(by, return_distances=False, return_indices=True); near = con[idx[0], idx[1]]; con = np.where(by, np.maximum(con, near), con)
con = blur(con, .40); np.save(f'{OUT}/icecon.npy', con)
la = (90 - (np.arange(H) + .5) / H * 180); rows = np.nonzero(np.abs(la) > 46)[0]
lo = np.radians((np.arange(W) + .5) / W * 360 - 180); ice = np.zeros((H, W), 'f4'); tone8 = np.zeros((H, W), 'f4')
# the pack is plates frozen together: they part along straight, angular leads, a few of them wide and dark, most a hair of
# thin grey ice; long cracks run on across many plates and fork. Towards the open sea the plates get fewer and smaller,
# until the last floes lie apart in the water. The plates are the cells round points strewn over the sphere
from scipy.spatial import cKDTree
rng = np.random.default_rng(24)
def strewn(gap): q = rng.standard_normal((int(4 * np.pi / gap ** 2 * 1.15), 3)); q /= np.linalg.norm(q, axis=1, keepdims=True); return q[np.abs(q[:, 1]) > .66].astype('f4')
def plates(q, c, tree):      # at directions q: which plate, how far to its edge, and a number of the edge's own (0 to 1)
    d, i = tree.query(q, k=2, workers=-1); a, b = c[i[:, 0]], c[i[:, 1]]; lo, hi = np.minimum(i[:, 0], i[:, 1]).astype('u8'), i.max(1).astype('u8')
    return i[:, 0], (d[:, 1] ** 2 - d[:, 0] ** 2) / (2 * np.linalg.norm(a - b, axis=1)), (((lo * 2654435761 + hi * 40503) * 2246822519 >> np.uint64(13)) % np.uint64(1000)).astype('f4') / 1000
C = [strewn(g) for g in (.105, .036, .0125, .0062)]; T = [cKDTree(c) for c in C]; R = [rng.random(len(c)).astype('f4') for c in C]
# the long cracks: pieces of great circles, some starting where another one runs
A = strewn(.075); n = len(A); G = rng.standard_normal((n, 3)); G -= A * (G * A).sum(1, keepdims=True); G /= np.linalg.norm(G, axis=1, keepdims=True); G = G.astype('f4')
L = rng.uniform(.05, .20, n) * (.6 + .8 * rng.random(n) ** 2); wdt = .0004 + .0011 * rng.random(n) ** 4
def cracks(q):
    out = np.zeros(len(q), 'f4')
    for k in range(n):
        near = np.nonzero(q @ A[k] > np.cos(L[k]))[0]
        if not len(near): continue
        p = q[near]; x = p @ G[k]; y = p @ np.cross(A[k], G[k]); y = y + .0035 * np.abs(((x * 38 + k * .37) % 2) - 1) + .0012 * np.abs(((x * 131 + k * .71) % 2) - 1)      # (it goes in short straight pieces)
        w = wdt[k] * np.clip(1.15 - np.abs(x) / L[k], 0, 1); out[near] = np.maximum(out[near], np.clip((w - np.abs(y)) / .0009 + .5, 0, 1) * np.clip(w / .0010, .30, .85))
    return out
wide = blur(con, 1.6)
for part in np.array_split(rows, 24):
    c = np.cos(np.radians(la[part]))[:, None]; p = np.stack([c * np.cos(lo), np.repeat(np.sin(np.radians(la[part]))[:, None], W, 1), -c * np.sin(lo)], -1).astype('f4')
    need = look(wide, p) > .01
    if not need.any(): continue
    p = p[need]; wa = np.stack([noise(p, 26, 21 + i, 3) - .5 for i in range(3)], -1); wb = np.stack([noise(p, 7, 11 + i, 3) - .5 for i in range(3)], -1); unit = lambda q: q / np.linalg.norm(q, axis=-1, keepdims=True)
    k = look(con, unit(p + wb * .07 + wa * .05)[None])[0]; k2 = look(wide, unit(p + wb * .09 + wa * .07)[None])[0]; m = noise(p, 9, 7, 4); q = unit(p + wa * .004).astype('f4')
    P = [plates(q, c, t_) for c, t_ in zip(C, T)]
    lead = np.zeros(len(p), 'f4'); tone = .50 + (m - .5) * .9; work = np.clip((noise(p, 13, 31, 2) - .32) * 2.8, 0, 1)      # (where the pack is being pulled about, most of the leads are)
    for (i, d, h), wmax, open_, r, th in zip(P[:3], (.0011, .0009, .0004), (.45, .42, .35), R, (.16, .14, .10)):
        h = h * .5 + work * .5; w = wmax * np.clip((h - (1 - open_)) / open_, 0, 1) ** 1.5; lead = np.maximum(lead, np.clip((w - d) / .0008 + .5, 0, 1) * np.clip(w / .0009, 0, .8)); tone += (r[i] - .5) * th * 2
    lead = np.maximum(lead, cracks(q))
    # the edge: a floe is there or it is not, the small ones hold out last; each a little smaller than its place
    lone = np.clip((k2 - .10) / .62, 0, 1); s3 = R[2][P[2][0]] < lone * 1.5 - .40; s4 = R[3][P[3][0]] < lone * 1.2 - .12; gap = .0011 * (1 - lone)
    floe = np.maximum(np.where(s3, np.clip((P[2][1] - gap) / .0008 + .5, 0, 1), 0), np.where(s4, np.clip((P[3][1] - gap * .7) / .0008 + .5, 0, 1), 0))
    full = np.clip((k - .72) / .12, 0, 1); f = np.maximum(floe, full) * (1 - lead * (.35 + .65 * np.clip((k - .6) * 4, 0, 1)))
    t = np.zeros(need.shape, 'f4'); t[need] = np.clip(f, 0, 1); ice[part] = t; t = np.zeros(need.shape, 'f4'); t[need] = np.clip(tone * (.45 + .65 * lone) - .25 * lead, 0, 1); tone8[part] = t
np.save(f'{OUT}/ice.npy', ice.astype('f2')); np.save(f'{OUT}/icetone.npy', tone8.astype('f2')); print('ice', (ice > .5).mean(), con.max())
