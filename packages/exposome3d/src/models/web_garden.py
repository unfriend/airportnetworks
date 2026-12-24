"""What stands behind the web of proteins (sets/web.js): a wood in the morning, out of focus, all the way round; the web's drops show it too, upside down (notes/web.md).
usage: python -I web_garden.py mossy_forest_2k.hdr      (Poly Haven, 'Mossy Forest', CC0: https://polyhaven.com/a/mossy_forest) writes data/garden.bin
The picture: 512 x 256, all round by top to bottom, the square root of linear light / 1.2; the light's gap in the trees stands 42 degrees left of straight ahead (-z)."""
import io, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image
from fut import write

def rgbe(f):   # Radiance's own format, run lengths and all
    b = open(f, 'rb').read(); i = b.index(b'\n\n') + 2; j = b.index(b'\n', i); _, H, _, W = b[i:j].split(); H, W = int(H), int(W); p = j + 1; o = np.zeros((H, W, 4), np.uint8); a = np.frombuffer(b, np.uint8)
    for y in range(H):
        p += 4
        for c in range(4):
            x = 0
            while x < W:
                n = int(a[p]); p += 1
                if n > 128: n -= 128; o[y, x:x + n, c] = a[p]; p += 1
                else: o[y, x:x + n, c] = a[p:p + n]; p += n
                x += n
    return o[..., :3] * np.where(o[..., 3:] > 0, np.exp2(o[..., 3:].astype(np.float32) - 136), 0)

def small(a, k): H, W = a.shape[:2]; return a.reshape(H // k, k, W // k, k, 3).mean((1, 3))
def lum(a): return a @ np.array([.2126, .7152, .0722])
def lens(a, deg):   # every point an even disc, a little brighter at its rim; the picture goes on all round, and over the poles
    H, W = a.shape[:2]; r = deg / 360 * W; P = np.concatenate([a[::-1], a, a[::-1]], 0); y, x = np.mgrid[-(3 * H // 2):3 * H - 3 * H // 2, -(W // 2):W - W // 2]; d = np.hypot(x, y)
    k = np.clip(r - d + .5, 0, 1) * (.75 + .45 * (d / r) ** 4); k /= k.sum(); F = np.fft.rfft2(np.fft.ifftshift(k)); return np.stack([np.fft.irfft2(np.fft.rfft2(P[..., c]) * F, P.shape[:2])[H:2 * H] for c in range(3)], -1)

a = small(rgbe(sys.argv[1]), 2); m = np.median(lum(a)); H, W = a.shape[:2]
a = np.minimum(a / m, 90) * .016   # (the sun's own disc is left to the drops: sets/web.js)
b = np.maximum(lens(a, 2.9), 0)
# the morning: shadows cool, the light through the leaves a little warm; bright gaps bent over, so that silk and water stay the brightest things in the picture
l = lum(b)[..., None]; s = np.clip(l / .25, 0, 1) ** .6; b = b * ((1 - s) * np.array([.62, .92, 1.22]) + s * np.array([1.24, 1.0, .62])); b = b * .92 + .08 * lum(b)[..., None] * np.array([.92, 1.0, 1.02]); b = b / (1 + b / .55)
b = np.roll(b, int(round(W * (.5 - .237))), 1); b = small(b, 2)
v = np.linspace(0, 1, b.shape[0])[:, None, None]; b *= 1 - .45 * np.clip((v - .52) / .3, 0, 1)   # (the ground, darker yet: the web hangs well over it)
pole = lambda q: q.mean(0, keepdims=True).mean(1, keepdims=True)
for e, y in ((0, range(10)), (1, range(b.shape[0] - 10, b.shape[0]))):   # straight up and straight down: one even patch, no star
    e = pole(b[list(y)]); n = len(list(y))
    for i, q in enumerate(y): f = (i if q < 128 else n - 1 - i) / n; b[q] = b[q] * f + e[0] * (1 - f)
im = Image.fromarray(np.round(np.sqrt(np.clip(b / 1.2, 0, 1)) * 255).astype(np.uint8)); f = io.BytesIO(); im.save(f, 'WEBP', quality=94, method=6); print('median', np.median(lum(b)).round(4), 'brightest', b.max().round(2))
write('garden', images={'wood': f.getvalue()}, meta={'of': 'Mossy Forest, Poly Haven, CC0'})
if os.environ.get('LOOK'): im.save(os.environ['LOOK'])
