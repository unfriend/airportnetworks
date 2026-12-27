"""The six views of br_hall.mjs as one soft picture all round (512 x 256: east along x, up along y, in the hall's own axes): br_hall.webp, which br_skin.py's pack takes into data/br_fold.bin."""
import sys, json, os, numpy as np
from PIL import Image
from scipy import ndimage
d = sys.argv[1]; V = json.load(open(d + '/views.json')); W, H = 512, 256; a = (np.arange(W) + .5) / W * 2 * np.pi - np.pi; b = np.pi / 2 - (np.arange(H) + .5) / H * np.pi; A, B = np.meshgrid(a, b); D = np.stack([np.sin(A) * np.cos(B), np.sin(B), -np.cos(A) * np.cos(B)], -1)
x, y, z, w = V[0]['q']; R = np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]]); D = D @ R.T   # (the hall's axes to the view's)
o = np.zeros((H, W, 3)); g = np.zeros((H, W))
for i, v in enumerate(V):
    m = np.array(v['m']).reshape(4, 4).T[:3, :3]; q = D @ m; im = (np.asarray(Image.open(f'{d}/{i}.png').convert('RGB')) / 255.) ** 2.2; n = len(im); k = -q[..., 2]; s = np.where(k > 1e-3, q[..., 0] / np.maximum(k, 1e-3), 9); t = np.where(k > 1e-3, q[..., 1] / np.maximum(k, 1e-3), 9); on = (abs(s) <= 1) & (abs(t) <= 1); c = np.stack([ndimage.map_coordinates(ndimage.uniform_filter(im[..., j], 3), [(1 - t) / 2 * n - .5, (s + 1) / 2 * n - .5], order=1, mode='nearest') for j in range(3)], -1); o += c * on[..., None]; g += on
o /= np.maximum(g, 1)[..., None]; P = np.concatenate([o[:, -64:], o, o[:, :64]], 1); out = np.zeros_like(P)
for r in range(H): out[r] = ndimage.gaussian_filter1d(P[r], min(1.6 / max(np.cos(b[r]), .05), 40), axis=0)
out = ndimage.gaussian_filter1d(out, 1.6, axis=0)[:, 64:-64]; p = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'br_hall.webp'); Image.fromarray((np.clip(out, 0, 1) ** (1 / 2.2) * 255 + .5).astype(np.uint8)).save(p, 'WEBP', quality=86, method=6); print(p, os.path.getsize(p))
