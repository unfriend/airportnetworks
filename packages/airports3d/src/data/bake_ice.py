"""The living globe's maps, step 1b: the sea's ice as AMSR2 measured it (JAXA, through NASA GIBS), 22 September 2024, with
leads of open water in it and its edge drawn out in wisps. Writes icecon.npy (the share, 4k), ice.npy (how much the ice covers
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
lo = np.radians((np.arange(W) + .5) / W * 360 - 180); ice = np.zeros((H, W), 'f4'); tone = np.zeros((H, W), 'f4')
# the pack: a closed sheet with a few long leads in it; towards its edge the swell and the eddies draw it out into bands and
# wisps, so there the share of ice decides how much of a warped, stretched noise stands out of the water
wide = blur(con, 1.6)
for part in np.array_split(rows, 24):
    c = np.cos(np.radians(la[part]))[:, None]; p = np.stack([c * np.cos(lo), np.repeat(np.sin(np.radians(la[part]))[:, None], W, 1), -c * np.sin(lo)], -1).astype('f4')
    need = look(wide, p) > .01
    if not need.any(): continue
    p = p[need]; warp = [np.stack([noise(p, fr, sd + i, 3) - .5 for i in range(3)], -1) for fr, sd in ((7, 11), (26, 21))]; q = p + warp[0] * .10 + warp[1] * .05
    k = look(con, (p + warp[0] * .085 + warp[1] * .060)[None] / np.linalg.norm(p + warp[0] * .085 + warp[1] * .060, axis=-1, keepdims=True)[None])[0]
    n = noise(q, 40, 3, 5); m = noise(p + warp[0] * .05, 11, 7, 4); r = np.abs(noise(q, 13, 5, 3) - .5); r2 = np.abs(noise(p + warp[0] * .06 + warp[1] * .05, 36, 9, 2) - .5); cut = noise(p, 22, 13, 2)
    f = np.clip((k - .45 + (n - .5) * 2.6 * (.10 + 4.4 * k * (1 - k))) * 1.45 + .42, 0, 1); f = f * f * (3 - 2 * f)
    f = f * (1 - np.maximum(1 - r / .016, 0) * np.clip((cut - .47) * 9, 0, 1) * .75 - np.maximum(1 - r2 / .035, 0) * np.clip((.50 - cut) * 8, 0, 1) * .35) * (.80 + .20 * np.clip((k - .55) * 3, 0, 1))
    t = np.zeros(need.shape, 'f4'); t[need] = f; ice[part] = t; t = np.zeros(need.shape, 'f4'); t[need] = np.clip(.02 + .55 * np.clip((k - .55) * 2.2, 0, 1) + (m - .5) * 1.9 + (n - .5) * 1.5, 0, 1); tone[part] = t
np.save(f'{OUT}/ice.npy', ice.astype('f2')); np.save(f'{OUT}/icetone.npy', tone.astype('f2')); print('ice', (ice > .5).mean(), con.max())
