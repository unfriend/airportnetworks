"""The living globe's maps, step 2c: the clouds of 22 September 2024 (VIIRS on two satellites half an orbit apart: the sun's
glint, which each sees elsewhere, goes with the darker of the two), the lights of the night (Black Marble 2016), the sea's
depth (ETOPO) and its currents (NOAA, geostrophic, a day of June 2026). Writes sky.npy (six faces: lights, depth, clouds)
and flow.npy (six faces of 256: the current to the east and to the north, the ground's height).
usage: python3 bake_sky.py <raw folder> <work folder> [face size]"""
import sys, time
import numpy as np
from PIL import Image
from cube import *
RAW, OUT = sys.argv[1], sys.argv[2]; F = int(sys.argv[3]) if len(sys.argv) > 3 else 2048
T0 = time.time(); say = lambda *a: print(f'{time.time() - T0:6.1f}s', *a, flush=True)
W, Hh = 8192, 4096
def day(sat, d):
    im = Image.new('RGB', (W, Hh))
    for i in range(4):
        for j in range(2): im.paste(Image.open(f'{RAW}/cl/{sat}-{d}-{i}-{j}.jpg'), (i * 2048, (1 - j) * 2048))
    return np.asarray(im, 'f4') / 255
a, b = day('SNPP', '2024-09-22'), day('NOAA20', '2024-09-22')
va, vb = a.max(-1) > .012, b.max(-1) > .012
# how white and bright: the lowest channel, so blue sea, green forest and red desert are dark in it
wa, wb = a.min(-1), b.min(-1)
w = np.where(va & vb, np.minimum(wa, wb) * .75 + .25 * np.maximum(wa, wb) * (np.minimum(wa, wb) > .3) + .25 * np.minimum(wa, wb) * (np.minimum(wa, wb) <= .3), np.where(va, wa, wb)); say('clouds', w.mean())
bm = Image.new('RGB', (W, Hh))
for i in range(8):
    for j in range(4): bm.paste(Image.open(f'{RAW}/bm/{i}-{j}.jpg').resize((1024, 1024), Image.BOX), (i * 1024, (3 - j) * 1024))
g = np.asarray(bm, 'f4').min(-1) / 255; g = np.sqrt(g) * .62      # the clear ground, about as VIIRS shows it
lat = np.abs(90 - (np.arange(Hh) + .5) / Hh * 180)[:, None]
base = np.maximum(.17, np.minimum(g + .06, .8))
cl = np.clip((w - base) / (.80 - .5 * base), 0, 1)
# ice and snow look like cloud: towards the poles and over ice caps the clouds thin out into their own streaks
cap = np.maximum(g > .5, np.repeat(np.repeat(np.load(f'{OUT}/icecon.npy'), 2, 0), 2, 1) > .25).astype('f4'); cap = blur(cap, .5); pol = np.clip((lat - 66) / 12, 0, 1); hp = np.clip((w - blur(w, 1.2)) * 2.2 + .12, 0, 1)
k = np.clip(np.maximum(cap * 1.4, pol), 0, 1); cl = cl * (1 - k) + np.minimum(cl, hp) * k * .8
no = ~(va | vb); cl[blur(no.astype('f4'), .6) > .02] *= 0
cl = np.clip(cl, 0, 1) ** .9
# the crumbs of fair weather, one pixel each, would only sparkle: what stands alone is softened away, what has company stays sharp
b1 = blur(cl, .05); b2 = blur(cl, .22); k = np.clip(b2 * 2.6 - .12, 0, 1); cl = np.clip((b1 + (cl - b1) * k) * (.35 + .65 * k), 0, 1); say('cover', cl.mean())
np.save(f'{OUT}/cloud8k.npy', cl.astype('f2'))
# the night's lights: what is warm and brighter than its surroundings
im = Image.new('RGB', (W, Hh))
for i in range(8):
    for j in range(4): im.paste(Image.open(f'{RAW}/night/{i}-{j}.jpg').resize((1024, 1024), Image.BOX), (i * 1024, (3 - j) * 1024))
n = np.asarray(im, 'f4') / 255; warm = n[..., 0] * .6 + n[..., 1] * .4
li = np.clip((warm - .10 - .8 * np.maximum(n[..., 2] - n[..., 0], 0)) / .75, 0, 1) * np.clip((n[..., 0] - n[..., 2] + .10) * 6, 0, 1); say('lights', li.mean())
# the sea's tone: 1 deep down to 0.25 at the surface by its depth; under that the shallows as Blue Marble shows them (reefs, banks,
# river mouths: a sea pixel that is lighter than the open sea's dark blue), 0 the brightest
dep = np.load(f'{OUT}/depth.npy'); dep = .25 + .75 * np.sqrt(np.clip(blur(dep, .05) / 6500, 0, 1))
c = np.asarray(bm, 'f4') / 255; water = np.load(f'{OUT}/water.npy').astype('f4')
tq = np.clip((c[..., 1] - .10) / .42, 0, 1) * (water > .97) * (np.repeat(np.repeat(np.load(f'{OUT}/icecon.npy'), 2, 0), 2, 1) < .02) * np.clip((62 - lat) / 8, 0, 1); ok = blur((water > .97).astype('f4'), .07); tq = np.clip(blur(tq, .07) / np.maximum(ok, .2), 0, 1); say('shallows', tq[water > .97].mean())
dep = dep * (1 - tq * np.clip((dep < .62) * 1.0 + .3, 0, 1))
sky = np.zeros((6, F, F, 3), 'u1')
for f in range(6):
    v = face_dirs(F, f)
    for c, m in enumerate((np.sqrt(li), dep, cl)): sky[f, ..., c] = np.clip(look(m, v) * 255 + .5, 0, 255)
    say('face', f)
np.save(f'{OUT}/sky.npy', sky)
from scipy.io import netcdf_file
nc = netcdf_file(f'{RAW}/currents.nc', 'r', mmap=False)
def cur(k):
    q = nc.variables[k][0].astype('f4')[::-1].copy(); bad = ~np.isfinite(q) | (np.abs(q) > 20); q[bad] = 0
    ok = blur((~bad).astype('f4'), .5); return blur(q, .5) / np.maximum(ok, .15) * (ok > .02)
u, v_ = cur('ugos'), cur('vgos'); sp = np.hypot(u, v_); say('currents', np.percentile(sp, [50, 90, 99, 100]))
lim = lambda q: q / np.maximum(1, np.maximum(sp, 1e-6) / .9) / .9; u, v_ = lim(u), lim(v_)
Hm = np.load(f'{OUT}/H.npy') if __import__('os').path.exists(f'{OUT}/H.npy') else np.zeros((Hh, W), 'f4')
flow = np.zeros((6, 256, 256, 3), 'u1')
for f in range(6):
    d = face_dirs(256, f); flow[f, ..., 0] = np.clip(look(u, d) * 127 + 128, 0, 255); flow[f, ..., 1] = np.clip(look(v_, d) * 127 + 128, 0, 255)
    flow[f, ..., 2] = np.clip(look(blur(Hm, .3), d) / .05 * 255, 0, 255)
np.save(f'{OUT}/flow.npy', flow); say('done')
