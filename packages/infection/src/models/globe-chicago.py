# Chicago's lights as streets of points, for sets/globe.js (offline): the first the film sees of the Earth, from 80 km up. Reads NASA's Black Marble by GIBS
# (src/notes/globe.md says how it is asked for) at 500 m, 38 to 46 north, 92 to 82 west. The country there is surveyed in square miles, and its streets
# follow them: so the points are set along lines a mile apart (a few along the half miles), as many and as strong as the picture is bright there. The
# picture says where there is light; the streets are drawn, not mapped. Writes <out>-chicago.bin: u16 east, u16 north (of a square of 2 SPAN metres), u8 strength, u8 how white.
# usage: python -I globe-chicago.py <chi.png> <out> [points]
import sys
import numpy as np
from PIL import Image
WANT = int(sys.argv[3]) if len(sys.argv) > 3 else 12000; LA, LO, SPAN, MILE, STEP = 41.98, -87.90, 330e3, 1609.34, 536.45
a = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(np.float32); H, W = a.shape[:2]; R, B = a[..., 0], a[..., 2]
L = (np.clip((R - 30) / 225, 0, 1) ** 1.3) * np.clip((R - B + 6) / 14, 0, 1); L[R > 245] = 1; white = np.clip((B - 60) / 190, 0, 1)
rng = np.random.default_rng(5); n = int(SPAN / MILE); lines = np.arange(-n, n + 1) * MILE; steps = np.arange(-n * 3, n * 3 + 1) * STEP; P = []
for half, share in ((0, 1.), (.5, .16)):
    u, v = np.meshgrid(lines + half * MILE, steps, indexing='ij'); u, v = u.ravel(), v.ravel(); k = rng.random(len(u)) < share; u, v = u[k], v[k] + (rng.random(k.sum()) - .5) * STEP * .3; w = np.where(half, .55, 1.) * np.ones(len(u))
    P += [np.stack([u, v, w], 1), np.stack([v, u, w], 1)]
P = np.concatenate(P); M = 111195.; la = LA + P[:, 1] / M; lo = LO + P[:, 0] / (M * np.cos(np.radians(la)))
y, x = (46 - la) / 8 * H, (lo + 92) / 10 * W; ok = (y > 0) & (y < H - 1) & (x > 0) & (x < W - 1); P, y, x = P[ok], y[ok].astype(int), x[ok].astype(int); e, wh = L[y, x], white[y, x]
d = np.hypot(P[:, 0], P[:, 1]); dens = .10 + np.exp(-(d / 75e3) ** 2) + .35 * np.exp(-(d / 190e3) ** 2); dens *= np.clip((SPAN - d) / 90e3, 0, 1); p = e ** 1.15 * dens * P[:, 2]; lo_, hi_ = 1e-4, 1e3
for _ in range(50):
    m = (lo_ * hi_) ** .5
    if np.minimum(1, p * m).sum() > WANT: hi_ = m
    else: lo_ = m
k = rng.random(len(p)) < np.minimum(1, p * hi_); P, e, wh = P[k], e[k], wh[k]; 
# how strong: a crossing of two mile streets most, the way between them a third of it; no two quarters alike; brightest at the lake front in the city's middle
def noise(q, size): g = rng.random((80, 80)); t = (q + SPAN) / size; i = np.floor(t).astype(int) % 79; f = t - np.floor(t); f = f * f * (3 - 2 * f); return (g[i[:, 0], i[:, 1]] * (1 - f[:, 0]) + g[i[:, 0] + 1, i[:, 1]] * f[:, 0]) * (1 - f[:, 1]) + (g[i[:, 0], i[:, 1] + 1] * (1 - f[:, 0]) + g[i[:, 0] + 1, i[:, 1] + 1] * f[:, 0]) * f[:, 1]
off = np.abs(P[:, :2] / MILE - np.round(P[:, :2] / MILE)).max(1); cross = np.exp(-(off / .16) ** 2); d = np.hypot(P[:, 0] - 22.3e3, P[:, 1] + 11.5e3)
s = (.26 + .34 * e) * P[:, 2] * (.75 + .75 * cross) * (.45 + 1.1 * noise(P[:, :2], 9e3) * (.5 + noise(P[:, :2], 31e3))) * (.75 + .9 * np.exp(-(d / 11e3) ** 2) + .25 * np.exp(-d / 40e3)) * np.exp(.35 * rng.standard_normal(len(e))); s = np.clip(np.where(np.hypot(P[:, 0], P[:, 1]) > 75e3, s * 1.35, s), .10, 1); i = np.argsort(-s)
# (and not one of them quite in its row, one in four well off it: a map's streets, not a net's)
P[:, :2] += rng.standard_normal((len(P), 2)) * np.where(rng.random(len(P)) < .25, 420., 95.)[:, None]
o = np.zeros(len(i), dtype=[('a', '<u2'), ('b', '<u2'), ('c', 'u1'), ('d', 'u1')]); q = lambda t: np.round((t + SPAN) / (2 * SPAN) * 65535); o['a'], o['b'], o['c'], o['d'] = q(P[i, 0]), q(P[i, 1]), np.round(s[i] * 255), np.round(wh[i] * 255); o.tofile(sys.argv[2] + '-chicago.bin'); print(len(i), 'points, strengths', np.percentile(s, [5, 50, 95]).round(2))
