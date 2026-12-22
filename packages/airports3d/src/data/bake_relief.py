"""The living globe's maps, step 2a: the relief. From h.npy, seaf.npy (bake_maps.py) and Natural Earth's lakes:
  H.npy      the globe's height over the sphere of radius 1, exaggerated (EXAG below), 8k map
  dat.npy    six faces: slope to the east, slope to the north (for the light), signed distance to the water's edge
usage: python3 bake_relief.py <raw folder> <work folder> [face size]"""
import sys, os, time
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
from cube import *
RAW, OUT = sys.argv[1], sys.argv[2]; F = int(sys.argv[3]) if len(sys.argv) > 3 else 2048
T0 = time.time(); say = lambda *a: print(f'{time.time() - T0:6.1f}s', *a, flush=True)
W, Hh = 8192, 4096
h = np.load(f'{OUT}/h.npy'); seaf = np.load(f'{OUT}/seaf.npy').astype('f4')
# the lakes of 150 km2 and more, drawn at twice the size
import shapefile
im = Image.new('L', (W * 2, Hh * 2), 0); dr = ImageDraw.Draw(im); n = 0
for sr in shapefile.Reader(os.path.join(RAW, 'lakes', 'ne_10m_lakes')).iterShapeRecords():
    s = sr.shape
    if not s.points: continue
    parts = list(s.parts) + [len(s.points)]
    rings = [[((x + 180) / 360 * W * 2, (90 - y) / 180 * Hh * 2) for x, y in s.points[a:b]] for a, b in zip(parts, parts[1:])]
    area = abs(sum(p[0] * q[1] - q[0] * p[1] for p, q in zip(rings[0], rings[0][1:])) / 2)
    # (a small lake is left to the ground's own colour, a high one sooner: on steep relief it would hang on a slope)
    cx, cy = (sum(c) / len(rings[0]) for c in zip(*rings[0])); up = h[min(int(cy / 2), Hh - 1), min(int(cx / 2), W - 1)]
    if area < (40 if up < 1200 else 150 if up < 2500 else 420): continue
    dr.polygon(rings[0], fill=255); n += 1
    for r in rings[1:]:
        if len(r) > 2: dr.polygon(r, fill=0)
lake = np.asarray(im.resize((W, Hh), Image.BOX), 'f4') / 255
water = np.maximum(seaf, lake); np.save(f'{OUT}/water.npy', water.astype('f2')); np.save(f'{OUT}/lake.npy', lake.astype('f2'))
say('lakes', n, lake.mean())
# The height. A true globe of this size would be as smooth as a billiard ball: Everest is 0.0014 of the radius. The broad
# shape is lifted 15 times, what stands out over its surroundings (300 km) more, so a range reads as a range and Tibet stays
# a plateau, not a block; the sharpest detail less, as it only makes the light crawl.
R = 6371000.0
h1 = blur(h, 0.055); h3 = blur(h, 0.9); h9 = blur(h, 2.6)
peak = np.maximum(h1 - h3, 0)
H = (15 * h9 + 21 * (h3 - h9) + 25 * (h1 - h3)) / R
H = np.maximum(H, 0) * (1 - seaf ** 2)
# (a lake lies level, at its shore's lower heights)
lab, n = ndi.label(ndi.binary_dilation(lake > .2)); ids = np.arange(1, n + 1); rim = np.where((lake < .5) & (lab > 0), lab, 0)
lv = ndi.labeled_comprehension(H, rim, ids, lambda q: np.percentile(q, 25), 'f4', 0); H = np.where(lab > 0, np.concatenate([[0], lv])[lab], H)
# (a soft knee: nothing rises over 0.05)
H = np.where(H > .03, .03 + .022 * np.tanh((H - .03) / .022), H).astype('f4')
np.save(f'{OUT}/H.npy', H); np.save(f'{OUT}/peak.npy', peak.astype('f4')); say('H max', H.max(), 'at Everest', H[int((90 - 27.99) / 180 * Hh), int((86.93 + 180) / 360 * W)], 'Alps', H[int((90 - 45.9) / 180 * Hh), int((7.7 + 180) / 360 * W)])
# the slopes: along the sphere, east and north
fine = (15 * h9 + 21 * (h3 - h9) + 22 * (h1 - h3) + 9 * (h - h1)) / R * (1 - water)
d = 2 * np.pi / W; lat = (0.5 - (np.arange(Hh) + .5) / Hh) * np.pi
gx = (np.roll(fine, -1, 1) - np.roll(fine, 1, 1)) / (2 * d * np.maximum(np.cos(lat), .03))[:, None]
gy = np.zeros_like(fine); gy[1:-1] = (fine[:-2] - fine[2:]) / (2 * d)
soft = lambda g: g / np.sqrt(1 + (g / 1.6) ** 2)
gx, gy = soft(gx), soft(gy); say('slopes', np.percentile(np.abs(gx[h > 1500]), [50, 90, 99]))
# the distance to the water's edge, from the edge's own crossings between pixels
water = water * (1 - np.clip(np.load(f'{OUT}/ice.npy').astype('f4') * 1.6 - .3, 0, 1))      # (an ice floe is ground to the light and an edge to the surf)
w = water - .5; xs, ys = [], []
j, i = np.nonzero(np.signbit(w) != np.signbit(np.roll(w, -1, 1))); a = w[j, i]; b = np.roll(w, -1, 1)[j, i]; xs.append(i + .5 + a / (a - b)); ys.append(j + .5)
j, i = np.nonzero(np.signbit(w[:-1]) != np.signbit(w[1:])); a = w[j, i]; b = w[j + 1, i]; xs.append(i + .5); ys.append(j + .5 + a / (a - b))
x = np.concatenate(xs); y = np.concatenate(ys); la = np.radians(90 - y / Hh * 180); lo = np.radians(x / W * 360 - 180)
from scipy.spatial import cKDTree
tree = cKDTree(np.stack([np.cos(la) * np.cos(lo), np.sin(la), -np.cos(la) * np.sin(lo)], -1)); say('edge points', len(x))
RANGE = np.radians(1.6)
dat = np.zeros((6, F, F, 3), 'u1')
for f in range(6):
    v = face_dirs(F, f)
    q, _ = tree.query(v.reshape(-1, 3), distance_upper_bound=RANGE * 1.02, workers=-1)
    s = np.minimum(q.reshape(F, F), RANGE) / RANGE * np.where(look(water, v) > .5, 1, -1)      # over water: positive
    dat[f, ..., 0] = np.clip(look(gx, v) / 1.6 * 127 + 128, 0, 255); dat[f, ..., 1] = np.clip(look(gy, v) / 1.6 * 127 + 128, 0, 255)
    dat[f, ..., 2] = np.clip(s * 127 + 128, 0, 255)
    say('face', f)
np.save(f'{OUT}/dat.npy', dat)
