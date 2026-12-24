# The forest's square (sets/grove.js) cut from the young page's own picture, so that the square that leaves the page and the one that stands among the trees are the
# same piece of tissue: one window for each kind the forest may vote for, two by two in OVARY3D_DATA.KEYS order, and beside it where the thing itself lies in each.
#   python3 packages/ovary3d/src/models/page/page-square.py     reads data/page.bin, writes models/grove-square.webp and models/grove-square-mask.webp (then models/grove.mjs)
# WIN: the middle and the side of each window in the page's units (y up); the follicle's is the one sets/page.js shows on its square (ONE there): change both.
import gzip, io, json, os, struct
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); M = os.path.join(HERE, '..'); D = os.environ.get('OVARY3D_DATA') or os.path.join(HERE, '..', '..', '..', 'data')
WIN = [(.10, -.585, .34), (-.185, -.075, .26), (-.52, -.42, .50), (.335, .545, .40)]; N = 512
b = gzip.open(os.path.join(D, 'page.bin')).read(); n = struct.unpack('<I', b[4:8])[0]; h = json.loads(b[8:8 + n]); base = (8 + n + 3) // 4 * 4; W, H = h['meta']['W'], h['meta']['H']
im = lambda k: Image.open(io.BytesIO(b[base + h['images'][k][0]:][:h['images'][k][1]])).convert('RGB')
yh, ye, ym = im('yh'), im('ye'), im('ymap'); sz = yh.size; f = lambda i, c, m=Image.BICUBIC: np.asarray(i.resize(sz, m), float)[..., c] / 255
# as sets/stain.js, pgPic, without the lamp
hh, e = (-np.log(np.maximum(f(i, 0), .012)) for i in (yh, ye)); x = np.clip(e - 1.1, 0, 1) * 1.6; mr = f(ym, 0); k = np.floor(f(ym, 1, Image.NEAREST) * 5.1)
st = lambda a, c, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (c - a), 0, 1)); brown = st(.47, .54, mr) * (k == 1) * (.16 + .30 * st(.18, .42, e))
od = sum(v[..., None] * np.array(c) for v, c in ((hh, (1.02, 1.20, .36)), (e, (.15, 1.02, .42)), (x, (.16, .55, 1.10)), (brown, (.22, .50, .95))))
pic = np.exp(-1.18 * od) * np.array((.965, .95, .925)); P = Image.fromarray((255 * np.clip(pic, 0, 1) ** (1 / 2.2)).round().astype('uint8'))
A, B = Image.new('RGB', (2 * N, 2 * N)), Image.new('L', (N, N))
for i, (cx, cy, s) in enumerate(WIN):
    box = tuple(v * q for v, q in zip(((cx - s / 2) / W + .5, .5 - (cy + s / 2) / H, (cx + s / 2) / W + .5, .5 - (cy - s / 2) / H), sz * 2)); at = (i % 2, i // 2)
    A.paste(P.resize((N, N), Image.LANCZOS, box=box), (at[0] * N, at[1] * N))
    B.paste(Image.fromarray((255 * st(.47, .53, mr) * (k == i)).astype('uint8')).resize((N // 2, N // 2), Image.LANCZOS, box=box), (at[0] * N // 2, at[1] * N // 2))
A.save(os.path.join(M, 'grove-square.webp'), quality=86, method=6); B.convert('RGB').save(os.path.join(M, 'grove-square-mask.webp'), quality=70, method=6)
print(*(f'{q}: {os.path.getsize(os.path.join(M, q)) / 1000:.0f} kB' for q in ('grove-square.webp', 'grove-square-mask.webp')))
