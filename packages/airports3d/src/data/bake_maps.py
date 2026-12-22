"""The living globe's maps, step 1: real measurements as six cube faces (see README.md in this folder for every source).
usage: python3 bake_maps.py <raw folder> <work folder> [face size, 2048]
Raw folder: etopo.nc (NOAA ETOPO 2022, 60 arc seconds), bm/ and night/ (NASA GIBS tiles, 8 x 4 of 2,048 px), cl/ (VIIRS true
colour of two days from two satellites, 4 x 2 of 2,048 px), currents.nc (NOAA geostrophic currents), lakes/ and ocean/ (Natural Earth). Writes numpy arrays the
other steps read. Nothing here is drawn by hand: a face's pixel is a direction, looked up in the measured maps.
"""
import sys, os, time
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
Image.MAX_IMAGE_PIXELS = None
RAW, OUT = sys.argv[1], sys.argv[2]
F = int(sys.argv[3]) if len(sys.argv) > 3 else 2048
os.makedirs(OUT, exist_ok=True)
T0 = time.time()
say = lambda *a: print(f'{time.time() - T0:6.1f}s', *a, flush=True)
W, H = 8192, 4096

def tiles(folder, nx, ny, size, name=lambda i, j: f'{i}-{j}.jpg'):
    im = Image.new('RGB', (nx * size, ny * size))
    for i in range(nx):
        for j in range(ny):
            im.paste(Image.open(os.path.join(RAW, folder, name(i, j))).convert('RGB'), (i * size, (ny - 1 - j) * size))
    return im

def blur(a, s):
    """a gaussian on the globe: s degrees, wider in longitude towards the poles (by bands), wrapped round"""
    k = s * W / 360
    a = ndi.gaussian_filter1d(a, k, axis=0, mode='nearest')
    f = np.fft.rfft(a, axis=1); m = np.arange(f.shape[1])
    lat = (0.5 - (np.arange(a.shape[0]) + 0.5) / a.shape[0]) * np.pi
    sg = np.minimum(k / np.maximum(np.cos(lat), 0.02), W / 6) * 2 * np.pi / a.shape[1]
    f *= np.exp(-0.5 * (sg[:, None] * m[None, :]) ** 2)
    return np.fft.irfft(f, n=a.shape[1], axis=1).astype('f4')

# ---- heights ----
import h5py
z = h5py.File(os.path.join(RAW, 'etopo.nc'), 'r')['z'][:][::-1].astype('f4')      # north first
say('etopo', z.shape)
# land: over the sea, from the full grid, and what lies below it but is no sea (the Caspian's shore, the Dead Sea) stays land
sea_full = z <= 0
lab, n = ndi.label(ndi.zoom(sea_full.astype('u1'), 0.25, order=0))
big = np.bincount(lab.ravel()); keep = np.zeros(n + 1, bool); keep[np.argsort(-big * (np.arange(n + 1) > 0))[:1]] = True
keep |= big > 9000; keep[0] = False                      # (the ocean and the Caspian)
sea_keep = ndi.zoom(keep[lab].astype('u1'), 4, order=0)[:z.shape[0], :z.shape[1]] > 0
# (the ocean's own small bays, cut off at a quarter of the grid, are put back: any sea pixel within 4 of the kept sea)
sea = sea_full & ndi.binary_dilation(sea_keep, iterations=6)
say('sea', sea.mean())
box = lambda a: np.asarray(Image.fromarray(a.astype('f4')).resize((W, H), Image.BOX), 'f4')
seaf = box(sea)                                          # the share of sea in a pixel of the 8k map
# land that lies below the sea's level (the Caspian's plain, the Dutch polders) is no sea: there Natural Earth's coast counts
import shapefile
from PIL import ImageDraw
im = Image.new('L', (W * 2, H * 2), 0); dr = ImageDraw.Draw(im)
for s in shapefile.Reader(os.path.join(RAW, 'ocean', 'ne_10m_ocean')).iterShapes():
    parts = list(s.parts) + [len(s.points)]; rings = [[((x + 180) / 360 * W * 2, (90 - y) / 180 * H * 2) for x, y in s.points[a:b]] for a, b in zip(parts, parts[1:])]
    area = [sum(p[0] * q[1] - q[0] * p[1] for p, q in zip(g, g[1:] + g[:1])) for g in rings]
    for a, g in sorted(zip(area, rings), key=lambda t: -abs(t[0])): dr.polygon(g, fill=255 if a > 0 else 0)
ocean = np.asarray(im.resize((W, H), Image.BOX), 'f4') / 255; low = ndi.binary_opening(seaf - ocean > .6, iterations=3); low[int((90 + 60) / 180 * H):] = False
# (and the seas that hang on by a strait narrower than the grid, such as Marmara, are sea)
ocean[int((90 + 60) / 180 * H):] = 0; seaf = np.maximum(seaf, np.minimum(ocean, box(sea_full)))
seaf = np.where(ndi.binary_dilation(low, iterations=8), np.minimum(seaf, ocean), seaf); say('below the sea', low.mean())
h = np.maximum(box(np.where(sea, 0, np.maximum(z, 0))), 0); depth = np.maximum(box(np.where(sea, -z, 0)), 0)
del z
np.save(f'{OUT}/seaf.npy', seaf.astype('f2')); np.save(f'{OUT}/h.npy', h); np.save(f'{OUT}/depth.npy', depth)
say('8k heights', h.max(), depth.max())
