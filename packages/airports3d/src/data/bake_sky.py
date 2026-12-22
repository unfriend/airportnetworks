"""The living globe's maps, step 2c: the clouds of 22 September 2024 (VIIRS on two satellites half an orbit apart: a strip's edge
or the sun's glint in one is whole and clear in the other), the lights of the night (Black Marble 2016), the sea's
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
    a = np.asarray(im, 'f4') / 255; return a.min(-1), a.max(-1) > .012      # how white: the lowest channel (blue sea, green forest and red desert are dark in it), and where there is a picture at all
from scipy import ndimage as ndi
a, b = day('SNPP', '2024-09-22'), day('NOAA20', '2024-09-22')
lat = 90 - (np.arange(Hh) + .5) / Hh * 180; lon = (np.arange(W) + .5) / W * 360 - 180
# a satellite's day is 14 strips laid side by side, each cloud cut off at a strip's edge; the other satellite flies half a
# strip away and saw it whole: at every place the one further from its own strips' edges is taken, the change-over a ragged line
T = 101.44 / 1436.07 * 360; inc = np.radians(98.7); u = np.arcsin(np.clip(np.sin(np.radians(lat)) / np.sin(inc), -1, 1)); track = np.degrees(np.arctan2(np.cos(inc) * np.sin(u), np.cos(u))) - np.degrees(u) / 360 * T
def edge(p): f = np.mod(lon[None] - track[:, None] - p, T); return np.minimum(f, T - f)
wob = blur(np.random.default_rng(3).standard_normal((Hh, W)), .5); wob /= wob.std()
mix = np.clip((edge(.05) - edge(14.3) + wob * .8) + .5, 0, 1).astype('f4'); mix = mix * mix * (3 - 2 * mix); mix = np.where(a[1] & b[1], mix, np.where(a[1], 1, 0)).astype('f4')
# the sun's glint is a smooth brightness that each of them sees elsewhere: what the darkest places near by have more in one goes
def floor(w, ok): k = ndi.minimum_filter(np.where(ok, w, 1)[::4, ::4], 9); return np.asarray(Image.fromarray(blur(k, .45)).resize((W, Hh), Image.BILINEAR))
fa, fb = floor(*a), floor(*b); fl = np.minimum(fa, fb); rid = lambda w, f: w - np.maximum(f - fl, 0) * np.clip((1 - w) / .5, 0, 1)
ok = a[1] | b[1]; w = rid(a[0], fa) * mix + rid(b[0], fb) * (1 - mix); say('clouds', w[ok].mean())
bm = Image.new('RGB', (W, Hh))
for i in range(8):
    for j in range(4): bm.paste(Image.open(f'{RAW}/bm/{i}-{j}.jpg').resize((1024, 1024), Image.BOX), (i * 1024, (3 - j) * 1024))
g = np.asarray(bm, 'f4').min(-1) / 255; water = np.load(f'{OUT}/water.npy').astype('f4')
# how white the clear ground is: the darkest of four days there (two in September, two in March), no lighter than Blue Marble says
cg = np.min([np.where(q[1], q[0], 1) for q in (a, b, day('SNPP', '2024-03-21'), day('NOAA20', '2024-03-21'))], 0)
cg = np.minimum(blur(cg, .06), np.sqrt(g) * .62 + .10) + .04; land = np.clip(1 - blur(water, .05), 0, 1); shore = np.clip(1 - np.abs(land - .5) * 2.4, 0, 1)
base = .11 + (np.clip(cg, .11, .8) - .11) * land + .07 * shore
lat = np.abs(lat)[:, None]; trop = np.clip((40 - lat) / 8, 0, 1) * (1 - land)
base = base + np.clip(fl - base, 0, 1) * (1 - np.clip((fl - .38 - .10 * trop) / .22, 0, 1)) * (.88 + .12 * trop)      # (haze, smoke and the rest of the glint: smooth and faint)
# the cover: 0 the clear ground, 1 the whitest cloud there is, all the tones between kept (no curve, nothing cut off)
cl = np.clip((w - base) / (.98 - base), 0, 1)
# ice and snow look like cloud: towards the poles and over ice caps the clouds thin out into their own streaks
cap = np.maximum(g > .5, np.repeat(np.repeat(np.load(f'{OUT}/icecon.npy'), 2, 0), 2, 1) > .25).astype('f4'); cap = blur(cap, 1.1); pol = np.clip((lat - 66) / 12, 0, 1); hp = np.clip((w - blur(w, 1.6)) * 2.6 + .26, 0, 1)
k = np.clip(np.maximum(cap * 1.4, pol), 0, 1); cl = cl * (1 - k) + np.minimum(cl, hp) * k * .9
ns = 90 - (np.arange(Hh) + .5)[:, None] / Hh * 180; cl = cl * (1 - np.clip(blur((~ok).astype('f4'), .6) * 6, 0, 1)) * np.clip((81 - ns) / 8, 0, 1) * np.clip((74 + ns) / 8, 0, 1)      # (none where the day's picture ends, by degrees)
# the crumbs of fair weather, one pixel each, would only sparkle: what stands alone is softened a little, what has company stays sharp
b1 = blur(cl, .05); b2 = blur(cl, .22); k = np.clip(b2 * 3.2 - .05, 0, 1); cl = np.clip(b1 + (cl - b1) * (.45 + .55 * k), 0, 1)
# the satellites' day begins and ends at 180 degrees, 24 hours apart: each side is carried a little over the line, mirrored, and fades out there
S = int(3.5 / 360 * W); r = np.roll(cl, W // 2, 1); m = W // 2; seg = r[:, m - S:m + S].copy(); mir = seg[:, ::-1]; x = (np.arange(2 * S) + .5 - S)[None] / S
t = np.clip(.5 + .5 * x + np.roll(wob, W // 2, 1)[:, m - S:m + S] * .12 * (1 - np.abs(x)), 0, 1); t = t * t * (3 - 2 * t); right = np.where(x > 0, seg, mir); left = np.where(x < 0, seg, mir)
r[:, m - S:m + S] = left * (1 - t) + right * t; cl = np.roll(r, -(W // 2), 1); say('cover', cl.mean(), np.percentile(cl, [50, 75, 90, 97]))
np.save(f'{OUT}/cloud8k.npy', cl.astype('f2'))
# the night's lights: what is warm and brighter than its surroundings
im = Image.new('RGB', (W, Hh))
for i in range(8):
    for j in range(4): im.paste(Image.open(f'{RAW}/night/{i}-{j}.jpg').resize((1024, 1024), Image.BOX), (i * 1024, (3 - j) * 1024))
n = np.asarray(im, 'f4') / 255; warm = n[..., 0] * .6 + n[..., 1] * .4
li = np.clip((warm - .10 - .8 * np.maximum(n[..., 2] - n[..., 0], 0)) / .75, 0, 1) * np.clip((n[..., 0] - n[..., 2] + .10) * 6, 0, 1); say('lights', li.mean())
# the sea's tone: 1 deep down to 0.25 at the surface by its depth; under that how much of the shallows' own colour shows (reefs,
# banks, river mouths, the sea's ice: a sea pixel Blue Marble shows lighter than the open sea's dark blue; its colour is in col, bake_land.py), 0 all
dep = np.load(f'{OUT}/depth.npy'); dep = .25 + .75 * np.sqrt(np.clip(blur(dep, .05) / 6500, 0, 1))
tq, _ = shallows(np.asarray(bm, 'f4') / 255, water, np.load(f'{OUT}/icecon.npy')); say('shallows', tq[water > .97].mean())
lake = np.clip(blur(np.load(f'{OUT}/lake.npy').astype('f4'), .05) * 1.6, 0, 1); dep = np.maximum(dep, .25 + .45 * lake)      # (a lake is dark: from above nearly as dark as the deep sea)
tq = np.maximum(tq, np.load(f'{OUT}/ice.npy').astype('f4')) * (1 - lake); k = np.clip(tq / .2, 0, 1); dep = dep + (.25 * (1 - tq) - dep) * k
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
