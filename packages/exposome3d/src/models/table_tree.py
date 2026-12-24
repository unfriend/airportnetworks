"""What stands outside the breakfast table's window: a tree near the house, grown branch by branch, as a small grey picture (how much of the sky it hides), a little out of focus (notes/table.md).
usage: TABLE_WORK=<folder> python table_tree.py      writes <folder>/tree.npy (512 x 512, 0 to 1; the way up as you see it) and treeb.npy (256 x 256, far more out of focus)"""
import os
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import gaussian_filter
W, r = 2048, np.random.default_rng(26)
wood, leaf = Image.new('L', (W, W), 0), Image.new('L', (W, W), 0); dw, dl = ImageDraw.Draw(wood), ImageDraw.Draw(leaf); tips = []
def limb(x, y, a, w, n):   # from (x, y) along a (0 up, growing to the left below 0), w wide, n more forks
    L = W * (.018 + .020 * r.random()) * (.45 + .115 * n); k = 5
    for i in range(k):
        a += r.normal(0, .085) - .035 * np.sin(a) * (n > 3) + .02 * (n < 3) * np.sign(a) * abs(np.sin(a)); x1, y1 = x + np.sin(a) * L, y - np.cos(a) * L; w1 = w * (1 - .055)
        dw.line([x, y, x1, y1], fill=255, width=max(5, int(round(w)))); dw.ellipse([x1 - w1 / 2, y1 - w1 / 2, x1 + w1 / 2, y1 + w1 / 2], fill=255); x, y, w = x1, y1, w1
        if n < 4 and r.random() < .42: tips.append((x, y, n))
        if n > 1 and i > 0 and r.random() < .30: limb(x, y, a + r.choice([-1, 1]) * r.uniform(.5, 1.0), w * r.uniform(.28, .45), n - 2)
    if n <= 0 or w < 1.2: tips.append((x, y, 0)); return
    s = r.uniform(.20, .42); q = r.uniform(.35, .65); limb(x, y, a - s * 1.1, w * (1 - q) ** .45, n - 1); limb(x, y, a + s, w * q ** .45, n - 1)
# the trunk stands beyond the window's right-hand side: what is seen are its lower limbs, reaching to the left
limb(W * 1.06, W * 1.02, -.10, 58, 8); limb(W * 1.04, W * .66, -.95, 34, 7); limb(W * 1.05, W * .40, -.72, 27, 7); limb(W * 1.03, W * .86, -1.18, 22, 6)
for x, y, n in tips:   # leaves, single ones, in loose sprays round the twigs' ends; thinner towards the outside of the crown
    d = np.clip((x / W - .16) / .62, 0, 1)
    for _ in range(int(r.poisson(.9 + 3.6 * d))):
        px, py = x + r.normal(0, .014 * W), y + r.normal(0, .012 * W) + .004 * W; a = r.uniform(0, np.pi); l, b = W * r.uniform(.0060, .0115), W * r.uniform(.0028, .0060); c, s = np.cos(a), np.sin(a)
        dl.polygon([(px + c * l, py + s * l), (px + c * l * .2 - s * b, py + s * l * .2 + c * b), (px - c * l, py - s * l), (px + c * l * .2 + s * b, py + s * l * .2 - c * b)], fill=255)
a = np.maximum(np.asarray(wood, float), np.asarray(leaf, float)) / 255
def lens(a, R):   # out of focus as a lens does it: every point a small even disc
    f = np.fft.rfft2(np.pad(a, 64, mode='reflect')); n = a.shape[0] + 128; y, x = np.mgrid[:n, :n]; y, x = np.minimum(y, n - y), np.minimum(x, n - x); k = np.clip(R + .5 - np.hypot(x, y), 0, 1); return np.fft.irfft2(f * np.fft.rfft2(k / k.sum()), (n, n))[64:-64, 64:-64]
b = np.clip(gaussian_filter(lens(a, 46.), 9.), 0, 1).reshape(256, 8, 256, 8).mean((1, 3)); a = np.clip(gaussian_filter(lens(a, 6.), 2.), 0, 1).reshape(512, 4, 512, 4).mean((1, 3))   # (as you see it from the table, and with your nose at the web)
np.save(os.path.join(os.environ['TABLE_WORK'], 'tree.npy'), a.astype(np.float32)); np.save(os.path.join(os.environ['TABLE_WORK'], 'treeb.npy'), b.astype(np.float32)); print('hides', round(float(a.mean()), 3), 'tips', len(tips))
