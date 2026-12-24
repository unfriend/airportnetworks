"""The Earth's pictures for the set `europe`, step 1: the raw files (NASA GIBS, NOAA ETOPO 2022, Natural Earth: notes/europe.md) onto two maps, saved as .npy in a work folder.
Region: Lambert's equal-area projection round C0 (as Europe's own maps are drawn), W x H cells; the whole Earth: the same projection drawn together outwards, 768 x 768, singular only at the far side.

  python europe_maps.py <raw folder> <work folder>        (numpy, scipy, Pillow, scikit-image, numba)
"""
import sys, os, json
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
Image.MAX_IMAGE_PIXELS = None

RAW, OUT = sys.argv[1], sys.argv[2]; os.makedirs(OUT, exist_ok=True)
C0 = (52.0, 11.0); HALF = .372; ASPECT = .84; W = 2048; H = int(round(W * ASPECT / 8)) * 8     # HALF: half the region's width, of the Earth's radius (2 sin(c / 2)); its middle row lies OFF below C0's
OFF = -.010; GN = 768; GB = .5                          # GB: the whole Earth's map is drawn closer together the further out: its radius is 1.25 r / (r + GB)
SUB = (4.0, 11.0 + 76)      # where the sun stands overhead for the slopes and the shadows: a September morning, 76 degrees before noon at C0
R = np.pi / 180
say = lambda *a: print(*a, flush=True)
def axes():
    la, lo = C0[0] * R, C0[1] * R; c = np.array([np.cos(la) * np.cos(lo), np.cos(la) * np.sin(lo), np.sin(la)]); e = np.array([-np.sin(lo), np.cos(lo), 0]); return c, e, np.cross(c, e)
C, E, N = axes()
def fwd(lat, lon):       # degrees -> plane, of the radius
    la, lo = np.asarray(lat) * R, np.asarray(lon) * R; d = np.stack([np.cos(la) * np.cos(lo), np.cos(la) * np.sin(lo), np.sin(la)], -1); k = np.sqrt(2 / np.maximum(1 + d @ C, 1e-9)); return (d @ E) * k, (d @ N) * k
def back(x, y):          # plane -> unit direction (x to 0 E, y to 90 E, z north)
    r2 = np.minimum(x * x + y * y, 4); c = 1 - r2 / 2; k = np.sqrt(1 - r2 / 4); return x[..., None] * k[..., None] * E + y[..., None] * k[..., None] * N + c[..., None] * C
def ll(d): return np.arcsin(np.clip(d[..., 2], -1, 1)) / R, np.arctan2(d[..., 1], d[..., 0]) / R
def grid(w, h, half=HALF, asp=ASPECT, off=OFF): x = ((np.arange(w) + .5) / w * 2 - 1) * half; y = off - ((np.arange(h) + .5) / h * 2 - 1) * half * asp; return np.meshgrid(x, y)

def mosaic(k, ext):      # 4 rows from 76 N, 6 columns from 46 W, 1/60 of a degree
    m = np.zeros((3000, 6480, 3), np.float32)
    for j in range(4):
        for i in range(6): m[750 * j:750 * (j + 1), 1080 * i:1080 * (i + 1)] = np.asarray(Image.open(f'{RAW}/tiles/{k}-{j}-{i}.{ext}').convert('RGB'), np.float32) / 255
    return m
def pick(m, lat, lon, blur=0):
    if blur: m = ndi.gaussian_filter(m, (blur, blur, 0) if m.ndim == 3 else blur)
    r, c = (76 - lat) * 60 - .5, (lon + 46) * 60 - .5; f = lambda a: ndi.map_coordinates(a, [r, c], order=1, mode='nearest')
    return f(m) if m.ndim == 2 else np.stack([f(m[..., k]) for k in range(3)], -1)
def world(k, ext, lat, lon):     # 2 rows, 4 columns of 90 degrees, 1536 cells each
    m = np.concatenate([np.concatenate([np.asarray(Image.open(f'{RAW}/tiles/{k}-w{j}{i}.{ext}').convert('RGB'), np.float32) / 255 for i in range(4)], 1) for j in range(2)]); h, w = m.shape[:2]; m = np.concatenate([m[:, -4:], m, m[:, :4]], 1); r, c = (90 - lat) / 180 * h - .5, (lon + 180) / 360 * w - .5 + 4
    return np.stack([ndi.map_coordinates(ndi.gaussian_filter(m[..., q], .8), [r, c], order=1, mode='nearest') for q in range(3)], -1)
def rings(f, keep=lambda p: True):
    for ft in json.load(open(f'{RAW}/{f}.geojson'))['features']:
        g = ft['geometry']
        if not g or not keep(ft['properties']): continue
        for P in ([g['coordinates']] if g['type'] == 'Polygon' else g['coordinates'] if g['type'] == 'MultiPolygon' else []): yield P
def paint(files, w, h, ss=1, half=HALF, asp=ASPECT, off=OFF, keep=lambda p: True, box=None):     # land drawn as white polygons, holes black
    im = Image.new('L', (w * ss, h * ss)); d = ImageDraw.Draw(im); x0, x1, y0, y1 = box or (-half, half, off - half * asp, off + half * asp)
    for f, v in files:
        for P in rings(f, keep):
            for i, r in enumerate(P):
                a = np.asarray(r, float)[:, :2]; q = np.cos(a[:, 1] * R)[:, None] * 0 + a
                x, y = fwd(q[:, 1], q[:, 0]); 
                if x.max() < x0 or x.min() > x1 or y.max() < y0 or y.min() > y1 or np.hypot(x, y).max() > 1.6: continue
                px = np.stack([(x - x0) / (x1 - x0) * w * ss, (y1 - y) / (y1 - y0) * h * ss], 1); d.polygon([tuple(p) for p in px], fill=v if i == 0 else 255 - v)
    return np.asarray(im, np.float32) / 255
srgb2lin = lambda v: np.where(v <= .04045, v / 12.92, ((v + .055) / 1.055) ** 2.4)
lum = lambda c: c @ np.array([.2126, .7152, .0722], np.float32)

if __name__ == '__main__':
    X, Y = grid(W, H); D = back(X, Y); LAT, LON = ll(D); say('region', W, H, 'corners', [(round(float(LAT[j, i]), 1), round(float(LON[j, i]), 1)) for j, i in ((0, 0), (0, -1), (-1, 0), (-1, -1))], 'km a cell', round(2 * HALF * 6371 / W, 2))
    # ---- land and water: the coasts of Natural Earth, 1:10m, lakes cut out; the way to the shore in cells (+ over land)
    ss = 3; land = paint([('ne_10m_land', 255), ('ne_10m_minor_islands', 255)], W, H, ss) * (1 - paint([('ne_10m_lakes', 255)], W, H, ss)); a = land > .5
    way = (ndi.distance_transform_edt(a) - ndi.distance_transform_edt(~a)) / ss; way = way.reshape(H, ss, W, ss).mean((1, 3)).astype(np.float32); np.save(f'{OUT}/way.npy', way); say('coasts', float((way > 0).mean()))
    # ---- heights: ETOPO 2022, 60 arc seconds, 20 to 80 N, 60 W to 70 E
    b = open(f'{RAW}/etopo.dods', 'rb').read(); o = b.index(b'\nData:\n') + 7 + 8; Z = np.frombuffer(b, '>f4', 3601 * 7801, o).reshape(3601, 7801).astype(np.float32); say('heights', Z.min(), Z.max())
    z = ndi.map_coordinates(Z, [(LAT - 20) * 60, (LON + 60) * 60], order=1, mode='nearest'); z = np.where(way > -.5, np.maximum(z, 0), 0) * np.clip(way * .5 + .5, 0, 1); np.save(f'{OUT}/z.npy', z.astype(np.float32))
    # ---- colour, lights, clouds
    bm = pick(mosaic('bm', 'jpg'), LAT, LON); np.save(f'{OUT}/bm.npy', bm.astype(np.float32)); nl = pick(mosaic('nl', 'png'), LAT, LON); np.save(f'{OUT}/nl.npy', nl.astype(np.float32)); cl = pick(mosaic('cl', 'jpg'), LAT, LON); np.save(f'{OUT}/cl.npy', cl.astype(np.float32)); say('pictures')
    # ---- the whole Earth
    x, y = np.meshgrid((np.arange(GN) + .5) / GN * 2 - 1, 1 - (np.arange(GN) + .5) / GN * 2); q = np.minimum(np.hypot(x, y), 1); k = GB / (1.25 - q); d = back(x * k, y * k); la, lo = ll(d)
    np.save(f'{OUT}/g_bm.npy', world('bm', 'jpg', la, lo)); np.save(f'{OUT}/g_nl.npy', world('nl', 'png', la, lo)); np.save(f'{OUT}/g_cl.npy', world('cl', 'jpg', la, lo)); say('the whole Earth')
