"""Turns the maps of the living globe (packages/airports3d, read as they stand, commit 95542fac2; whose they are: notes/S1.md)
into plain pictures earth-bake.mjs reads, beside those of earth-fetch.mjs:
  g-col.ppm    the world, 8192 x 4096: the land's colour (carried out over the sea), snow, ice, the shallows
  g-sky.ppm    the world: red the lights of the night (a root), green the sea's tone, blue the clouds of 22 September 2024
  g-dat.ppm    the world: blue the way to the water's edge (128 at it, over it on water, 127 for 1.6 degrees)
  g-near.ppm   from the Atlantic to the Caspian at 1.6 km: the land's colour
  g-wet.ppm    the same piece: red the way to the water's edge (128 at it, over it on water, 16 a texel of 1.6 km)
usage: python3 -I earth-globe.py <packages/airports3d> <folder of earth-fetch.mjs>"""
import sys, os, io, struct
import numpy as np
from PIL import Image
FROM, TO = sys.argv[1], sys.argv[2]
BOX, PER = (-24.0, 27.0, 56.0, 68.0), 0.0148      # degrees; a texel of the near tiles

def side(la, lo):
    """a place's face, and where on it, -1 to 1 (the frame of the globe: y up, longitude 0 towards +x, 90 E towards -z)"""
    la, lo = np.radians(la), np.radians(lo); c = np.cos(la); x, y, z = c * np.cos(lo), np.sin(la), -c * np.sin(lo); ax, ay, az = abs(x), abs(y), abs(z); m = np.maximum(np.maximum(ax, ay), az)
    f = np.where(m == ax, np.where(x > 0, 0, 1), np.where(m == ay, np.where(y > 0, 2, 3), np.where(z > 0, 4, 5))); q = [f == k for k in range(6)]
    return f, np.select(q, [-z, z, x, x, x, -x]) / m, np.select(q, [-y, -y, z, -z, -y, -y]) / m
def read(C, f, u, v):
    """layer f of C at (u, v), between its texels"""
    h, w = C.shape[1:3]; a = np.clip(np.floor(u).astype(int), 0, w - 2); b = np.clip(np.floor(v).astype(int), 0, h - 2); p = np.clip(u - a, 0, 1)[..., None]; q = np.clip(v - b, 0, 1)[..., None]; g = lambda i, j: C[f, j, i].astype('f4')
    return (g(a, b) * (1 - p) + g(a + 1, b) * p) * (1 - q) + (g(a, b + 1) * (1 - p) + g(a + 1, b + 1) * p) * q
def save(name, a, box):
    p = os.path.join(TO, name + '.ppm')
    with open(p + '.part', 'wb') as o: o.write(('P6 %d %d 255 %s\n' % (a.shape[1], a.shape[0], ' '.join('%g' % v for v in box))).encode()); o.write(np.clip(np.round(a), 0, 255).astype('u1').tobytes())
    os.replace(p + '.part', p); print(name, a.shape, flush=True)

W, H = 8192, 4096
for name in ('col', 'sky', 'dat'):
    C = np.stack([np.asarray(Image.open(f'{FROM}/data/{name}2048-{f}.avif').convert('RGB')) for f in range(6)]); F = C.shape[1]; out = np.zeros((H, W, 3), 'f4')
    for y in range(0, H, 512):
        lo, la = np.meshgrid((np.arange(W) + .5) / W * 360 - 180, 90 - (np.arange(y, y + 512) + .5) / H * 180); f, s, t = side(la, lo); out[y:y + 512] = read(C, f, (s + 1) / 2 * F - .5, (t + 1) / 2 * F - .5)
    save('g-' + name, out, (-180, -90, 180, 90)); del C
# the near tiles: six by six a face, even in angle, 1024 texels with a rim of 2; each file four lengths, then colour, slopes, water beside lights, height
N, T, R = 6, 1024, 2; w, h = round((BOX[2] - BOX[0]) / PER), round((BOX[3] - BOX[1]) / PER); lo, la = np.meshgrid(BOX[0] + (np.arange(w) + .5) / w * (BOX[2] - BOX[0]), BOX[3] - (np.arange(h) + .5) / h * (BOX[3] - BOX[1]))
f, s, t = side(la, lo); a = (np.arctan(s) * 4 / np.pi + 1) / 2 * N; b = (np.arctan(t) * 4 / np.pi + 1) / 2 * N; i, j = np.clip(a.astype(int), 0, N - 1), np.clip(b.astype(int), 0, N - 1)
wide = np.fromfile(os.path.join(TO, 'g-col.ppm'), 'u1'); wide = wide[int(np.argmax(wide[:200] == 10)) + 1:].reshape(H, W, 3)
u, v = (lo + 180) / 360 * W - .5, (90 - la) / 180 * H - .5; col = read(wide[None], np.zeros_like(f), u, v); wet = np.zeros((h, w, 3), 'f4'); wet[..., 0] = 255      # (a tile that is not there is all sea)
for k in np.unique(f * 100 + i * 10 + j):
    p = f'{FROM}/data/near/{k:03d}.bin'
    if not os.path.exists(p): print('all sea', k); continue
    d = open(p, 'rb').read(); n = struct.unpack('<4I', d[:16]); o = 16; P = []
    for q in n: P.append(d[o:o + q]); o += q
    pic = lambda q, m: np.asarray(Image.open(io.BytesIO(P[q])).convert(m)); c, ww = pic(0, 'RGB'), pic(2, 'L')[:, :T]; at = np.nonzero((f * 100 + i * 10 + j) == k); x = (a[at] - i[at]) * (T - 2 * R) + R - .5; y = (b[at] - j[at]) * (T - 2 * R) + R - .5; z = np.zeros(len(x), int)
    col[at] = read(c[None], z, x, y); wet[at] = read(np.repeat(ww[..., None], 3, 2)[None], z, x, y); wet[at[0], at[1], 1] = 255
save('g-near', col, BOX); save('g-wet', wet, BOX)
