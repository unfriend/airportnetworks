"""What stands outside the breakfast table's window: a hillside in the morning, put together from two photographs (Poly Haven, CC0: the land is `ehingen_hillside`, the sky `belfast_sunset`, both as tonemapped pictures 8192 wide), in two lights (notes/table.md).
usage: TABLE_WORK=<folder> TABLE_PH=<folder of the Poly Haven files> python table_view.py      writes <folder>/view.npz: lum (h, w, 2: before sunrise, at sunrise; the root of the light over TOPV), col (small, their two colours one above the other), and view-*.png to look at
A place in it is where a look crosses a pane one unit away: VX from left to right, VY from the top down (table_kit.py)."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates
from scipy.signal import medfilt
from table_kit import *
import os, sys; sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../tools/forms'))   # (the shared kit: tools/forms/README.md)
from kit import Noise
Image.MAX_IMAGE_PIXELS = None
PH = os.environ.get('TABLE_PH') or '.'; W, H = 1024, 640; CW, CH = 128, 80; TOPV = (.36, 1.9); LUM = np.array([.30, .55, .15])
x_, y_ = np.meshgrid(VX[0] + (VX[1] - VX[0]) * (np.arange(W) + .5) / W, VY[0] + (VY[1] - VY[0]) * (np.arange(H) + .5) / H); A = np.degrees(np.arctan(x_)); E = np.degrees(np.arctan(y_ * np.cos(np.radians(A)))); RIDGE = -3.1   # (how high the far hills stand under the sun; in the photograph .7)
PX = 8192 / 360; lum = lambda c: c @ LUM; N1, N2 = Noise(5), Noise(12)
def photo(name, box): x, y, u, v = box; return lin(np.asarray(Image.open(os.path.join(PH, name)).convert('RGB').crop(box), np.float32) / 255).astype(np.float32)
def at(a, x, y, soft=0.): return np.stack([map_coordinates(gaussian_filter(a[..., k], soft) if soft else a[..., k], [y, x], order=1, mode='nearest') for k in range(3)], -1)
def bell(x, s): return np.exp(-(x / s) ** 2)
# ---------------------------------------------------------------- the land
X0, Y0 = 2900, 1300; a = photo('ehingen_hillside.jpg', (X0, Y0, 8190, 3300)); SX, SY = 4933., 1931.   # (where its sun stands)
def hide(x, y, w, h, dx, dy):   # (a train, white roofs: painted over with the field beside them)
    x, y = x - X0, y - Y0; m = np.zeros(a.shape[:2], np.float32); m[y:y + h, x:x + w] = 1; m = np.clip(gaussian_filter(m, 5) * 1.5, 0, 1)[..., None]; a[:] = a * (1 - m) + np.roll(a, (-dy, -dx), (0, 1)) * m
hide(4960, 2212, 250, 36, 0, 30); hide(4330, 2070, 120, 26, 0, 24)
NEAR = .42; land = at(a, SX + (A - VSUN[0]) * PX / NEAR - X0, 2048 - ((E - RIDGE) / NEAR + .7) * PX - Y0, 1.7)   # (NEAR: the land as if through a wider lens, or its hedges would stand below the window's sill)
# the camera's own rays round the sun are not of the place: what goes out from the sun in straight lines is taken out again
r_, f_ = np.meshgrid(np.linspace(20, 420, 200), np.linspace(-np.pi, 0, 720), indexing='ij'); sx, sy = (np.tan(np.radians(VSUN[0])) - VX[0]) / (VX[1] - VX[0]) * W, (np.tan(np.radians(RIDGE + 4.4)) - VY[0]) / (VY[1] - VY[0]) * H
L = np.log(lum(gaussian_filter(land, (1.5, 1.5, 0))) + .02); pol = map_coordinates(L, [sy - r_ * np.sin(f_), sx + r_ * np.cos(f_)], order=1, mode='nearest'); hp = pol - gaussian_filter(pol, (0, 34)); ray = gaussian_filter(np.median(hp[45:110], 0), 1.2) - 0; rr, ff = np.hypot(np.arange(W)[None] - sx, np.arange(H)[:, None] - sy), -np.arctan2(np.arange(H)[:, None] - sy, np.arange(W)[None] - sx)
k = np.interp(ff, f_[0], ray, left=0, right=0) * ss(20, 60, rr) * (1 - ss(150, 300, rr)); land = land * np.exp(-1.0 * k)[..., None]; WARM = land.copy()
el = np.degrees(np.arctan(VY[0] + (VY[1] - VY[0]) * (np.arange(H) + .5) / H)); G = np.abs(np.gradient(gaussian_filter(lum(land), 1.2), axis=0)); near = np.abs(E - RIDGE + .3) < 1.9; ridge = gaussian_filter(medfilt(np.argmax(np.where(near, G, 0), 0).astype(float), 61), 6); d = np.arange(H)[:, None] - ridge[None]   # (d: pixels under the skyline)
cover = ss(-1.5, 1.5, d); trees = 1 - ss(.45, .78, lum(land) / np.maximum(gaussian_filter(lum(land), 24), 1e-3)); cover = np.maximum(cover, trees * ss(-26, -16, d) * (np.abs(A - VSUN[0]) > 17))   # (tree tops that stand out over the far hills)
# ---------------------------------------------------------------- the sky: its clouds begin at the glow over the place where the sun is
b = photo('belfast_sunset.jpg', (0, 700, 8192, 2100)); BX, BY = 1296 * 4., 2020.; heaven = at(b, np.mod(BX - (A - VSUN[0]) * PX * 1.12, 8191), np.minimum(BY - (E - RIDGE) * PX * 1.12, 1990) - 700, 1.4)
up = np.clip(E - RIDGE, 0, 40); low = np.stack([gaussian_filter(heaven[..., k], (2, 26)) for k in range(3)], -1); heaven = mix(low, heaven, ss(.9, 2.6, up)[..., None]); Lh = lum(heaven); smooth = gaussian_filter(Lh, 60); cl = np.clip(Lh / smooth, .4, 1.8)   # (cl: the clouds alone, 1 where there is none)
hue = heaven / np.maximum(Lh, 1e-3)[..., None]; s = np.hypot((A - VSUN[0]) * .75, E - VSUN[1])
def ramp(P): return np.stack([np.interp(up, [p[0] for p in P], [p[1][c] for p in P]) for c in range(3)], -1)
sky0 = ramp([(0, (.225, .180, .205)), (2.5, (.185, .172, .225)), (7, (.108, .135, .220)), (14, (.060, .092, .185)), (30, (.030, .062, .150))]) * mix(1, hue, .55) * (cl ** 1.5)[..., None] + np.array([.115, .055, .022]) * (bell(A - VSUN[0], 20) * np.exp(-up / 2.6))[..., None]
sky1 = ramp([(0, (.98, .56, .25)), (3, (.92, .56, .31)), (7, (.70, .49, .38)), (13, (.40, .37, .43)), (30, (.17, .25, .42))]) * mix(1, hue, .6) * (cl ** 1.25)[..., None] + np.array([1.05, .58, .22]) * (.75 * np.exp(-s / 3.2) + .30 * np.exp(-s / 9.))[..., None]
# ---------------------------------------------------------------- the two lights, and the mist that lies in the valley
Ll = lum(WARM); calm = gaussian_filter(Ll, (2.5, 14)); kc = ss(230, 90, rr) * ss(-4, 4, d) * ss(50, 32, d); Lc = Ll + (calm - Ll) * kc; deep = np.clip((RIDGE - E) / NEAR, 0, 60); dark = 1 - ss(.10, .26, Ll); q = N1.fbm(np.stack([A * .10, E * .55, 0 * A], -1).astype(np.float32), 1., 4); q2 = N2.fbm(np.stack([A * .05, E * .30, 0 * A], -1).astype(np.float32), 1., 3)
mist = np.clip(.62 * bell(deep - 5.0 - 1.3 * q2, 2.6) * (.75 + .9 * q) + .42 * np.exp(-deep / 2.6), 0, .92) * (1 - .80 * dark * ss(5.5, 8, deep))
g = Ll / .42; land0 = ((Lc / .42) ** 1.15)[..., None] * np.array([.040, .055, .085]) * mix(1, WARM / np.maximum(Ll, 1e-3)[..., None], .35) * (1 - .45 * ss(8, 22, deep))[..., None]; land0 = mix(land0, np.array([.150, .158, .205]), mist[..., None])
glow = np.exp(-s / 9.); land1 = (g ** 1.30)[..., None] * np.array([.42, .31, .19]) * mix(1, WARM / np.maximum(Ll, 1e-3)[..., None], .8) * (1 - .35 * ss(8, 22, deep))[..., None]; land1 = mix(land1, np.array([.62, .42, .27]) + np.array([.70, .36, .12]) * glow[..., None], mist[..., None] * .92)
v0, v1 = mix(sky0, land0, cover[..., None]), mix(sky1, land1, cover[..., None])
out, col = [], []
for v, top, n in ((v0, TOPV[0], 'dawn'), (v1, TOPV[1], 'rise')):
    v = np.maximum(v, .002).astype(np.float32); Image.fromarray((255 * np.clip(v / (.30 if n == 'dawn' else 1.15), 0, 1) ** (1 / 2.2)).astype(np.uint8)).save(os.path.join(WORK, f'view-{n}.png')); l = lum(v); out.append(np.sqrt(np.clip(l / top, 0, 1))); s_ = W // CW; c = v.reshape(CH, s_, CW, s_, 3).mean((1, 3)); col.append(np.clip(c / lum(c)[..., None] / 3., 0, 1))
np.savez(os.path.join(WORK, 'view.npz'), lum=np.stack(out, -1).astype(np.float32), col=np.concatenate(col, 0).astype(np.float32), top=np.array(TOPV)); print('light at most', lum(v0).max(), lum(v1).max())
