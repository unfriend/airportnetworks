"""The living globe's maps, step 2b: the colour of the land. NASA's Blue Marble (Next Generation), carried over the sea's edge
so no dark sea bleeds onto a coast (further out the shallows' own colours), graded for a lit model, its valleys shaded and its high peaks white; the sea's ice.
Reads h, water, ice; writes col.npy (six faces, sRGB).
usage: python3 bake_land.py <raw folder> <work folder> [face size]"""
import sys, time
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
from cube import *
RAW, OUT = sys.argv[1], sys.argv[2]; F = int(sys.argv[3]) if len(sys.argv) > 3 else 2048
T0 = time.time(); say = lambda *a: print(f'{time.time() - T0:6.1f}s', *a, flush=True)
W, Hh = 8192, 4096
im = Image.new('RGB', (W * 2, Hh * 2))
for i in range(8):
    for j in range(4): im.paste(Image.open(f'{RAW}/bm/{i}-{j}.jpg'), (i * 2048, (3 - j) * 2048))
c = np.asarray(im.resize((W, Hh), Image.BOX), 'f4') / 255; del im; say('blue marble')
h = np.load(f'{OUT}/h.npy')
raw = c
# the land's colour carried out over the sea: exactly next to the coast, softly beyond (no hard cells, and a small file)
water = np.load(f'{OUT}/water.npy').astype('f4')
bad = (water > .12) | ((c.sum(-1) < .36) & (c[..., 2] > c[..., 0] + .02) & (c[..., 2] > c[..., 1] + .005))
dist, idx = ndi.distance_transform_edt(bad, return_indices=True); near = c[idx[0], idx[1]]
soft = np.stack([blur(near[..., k], 1.0) for k in range(3)], -1)
t = np.clip((dist - 3) / 24, 0, 1)[..., None]; c = near + (soft - near) * t; del near, soft; say('carried')
lin = np.where(c < .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
# grade: Blue Marble is the ground as a satellite sees it, very dark; lifted to what a lit model needs, the deserts least (or they
# would outshine the clouds), and muted: forests from above are olive and blue-grey, farmland dun, never the green of a lawn
L = (lin @ np.array([.2126, .7152, .0722], 'f4'))[..., None]
white = np.clip((lin.min(-1) - .30) / .25, 0, 1); g = 1.38 / (1 + 5.4 * L); lin = lin * g; L = L * g; dry = np.clip((L - .05) / .11, 0, 1) * np.clip((lin[..., 0] / (lin[..., 1] + 1e-4) - .95) * 5, 0, 1)[..., None]
lin = np.maximum(L + (lin - L) * (.46 + .50 * dry - .20 * (1 - dry) * np.clip((L - .05) / .12, 0, 1)), 0) * (np.array([1.04, .97, 1.18], 'f4') + dry * np.array([.03, .0, -.12], 'f4'))
# the shade of valleys, the light of ridges, at two sizes
h1 = blur(h, .06); h2 = blur(h, .35); h3 = blur(h, 1.1)
cav = np.tanh((h1 - h2) / 420) * .30 + np.tanh((h2 - h3) / 700) * .16
lin *= (1 + cav)[..., None]
# snow: over a line that falls towards the poles, lower on what stands out, ragged
lat = np.abs(90 - (np.arange(Hh) + .5) / Hh * 180)[:, None]
line = np.interp(lat, [0, 20, 32, 45, 55, 65, 75, 90], [5250, 5650, 5650, 3150, 2000, 1250, 750, 300]).astype('f4')
s = np.clip((h1 + 1.6 * (h1 - h2) + 1.3 * (h - h1) - line) / 620 + .3, 0, 1); s = np.maximum(s * s * (3 - 2 * s), white)      # (and all that Blue Marble shows white: ice sheets and shelves)
snow = np.array([.70, .745, .82], 'f4') * (1 + .9 * cav)[..., None]
lin = lin + (np.clip(snow, 0, 1) - lin) * (s * .92)[..., None]; say('snow', s[h > 0].mean())
# the shallows' own colours, out from the shore (how much of them shows: bake_sky.py)
tq, own = shallows(raw, water, np.load(f'{OUT}/icecon.npy')); k = (np.clip((dist - 1.5) / 2, 0, 1) * np.clip(tq * 8, 0, 1))[..., None]; lin = lin + (own - lin) * k; say('shallows'); del own, k
# and the sea's ice, which covers the water the same way: old snow white, thin ice blue-grey (bake_ice.py)
ice = np.load(f'{OUT}/ice.npy').astype('f4'); t = np.load(f'{OUT}/icetone.npy').astype('f4'); t = np.where(ice > 0, t, .3)[..., None]; wl = np.clip(blur(ice, .06) * 6, 0, 1)[..., None] * (water[..., None] > .5)
lin = lin + (np.array([.34, .44, .56], 'f4') + np.array([.36, .30, .25], 'f4') * t - lin) * wl; say('ice'); del wl, t
gam = np.clip(np.where(lin < .0031308, lin * 12.92, 1.055 * np.maximum(lin, 1e-6) ** (1 / 2.4) - .055), 0, 1)
np.save(f'{OUT}/land8k.npy', (gam * 255).astype('u1'))
col = np.zeros((6, F, F, 3), 'u1')
for f in range(6): col[f] = np.clip(look(gam, face_dirs(F, f)) * 255 + .5, 0, 255); say('face', f)
np.save(f'{OUT}/col.npy', col)
