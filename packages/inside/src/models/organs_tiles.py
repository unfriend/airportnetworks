"""The skins of the organs as small pictures that repeat, each in true millimetres (all drawn here, after what surgical photographs show; no photograph is in them).
Each 512 x 512: red what is pale (over half) or dark, green and blue the slope of its fine relief, a fourth plane the blood vessels.
  node tools/forms/python.mjs packages/inside/src/models/organs_tiles.py     -> $INSIDE_WORK/tiles.npy, a look in $INSIDE_LOOK/tiles.jpg"""
from organs_base import *
N = 512
yy, xx = np.mgrid[0:N, 0:N].astype(np.float64) / N   # (0..1 over the tile; x is the picture's width)
def fft_noise(seed, lo, hi, slope=1.6, stretch=(1, 1)):
    """Cloudy noise that repeats: waves between lo and hi to a tile; about -1..1."""
    r = np.random.default_rng(seed); f = np.fft.fftfreq(N) * N; fx, fy = np.meshgrid(f, f); k = np.hypot(fx * stretch[0], fy * stretch[1]); a = np.where((k >= lo) & (k <= hi), 1 / np.maximum(k, 1) ** slope, 0); z = np.fft.ifft2(np.fft.fft2(r.normal(size=(N, N))) * a).real; return z / (z.std() * 2.2)
def warp(seed, lo, hi, amp): return fft_noise(seed, lo, hi) * amp, fft_noise(seed + 1, lo, hi) * amp
def cells(n, seed, jitter=.9, wx=0, wy=0, k=3):
    """Cells that repeat: distances (in cells) to the nearest places, and whose."""
    r = np.random.default_rng(seed); g = (np.stack(np.meshgrid(np.arange(n), np.arange(n), indexing='ij'), -1).reshape(-1, 2) + .5 + (r.random((n * n, 2)) - .5) * jitter) / n; t = cKDTree(g % 1, boxsize=1.0); d, i = t.query(np.column_stack([((xx + wx) % 1).ravel(), ((yy + wy) % 1).ravel()]), k=k); return [q.reshape(N, N) * n for q in d.T], [q.reshape(N, N) for q in i.T]
def slopes(h, k): return k * (np.roll(h, -1, 1) - np.roll(h, 1, 1)) / 2 * N / 100, k * (np.roll(h, -1, 0) - np.roll(h, 1, 0)) / 2 * N / 100
def sunk(d): return np.clip(.62 * ndi.gaussian_filter(d, .9, mode='wrap') + .55 * ndi.gaussian_filter(d, 3.2, mode='wrap'), 0, 1)   # (vessels lie in the wall, not on it: a soft core in a wider, fainter flush)
class Pen:
    """Vessels drawn as strokes that taper, over the rim and back in on the other side."""
    def __init__(s): s.d = np.zeros((N, N)); s.h = np.zeros((N, N))
    def stroke(s, P, w):
        for (x, y), r in zip(P, w):
            R = int(np.ceil(r + 1.5)); cx, cy = x * N, y * N; ix, iy = np.arange(int(cx) - R, int(cx) + R + 1), np.arange(int(cy) - R, int(cy) + R + 1); X, Y = np.meshgrid(ix, iy); e = np.hypot(X + .5 - cx, Y + .5 - cy); a = np.clip(r - e + .5, 0, 1) * min(1, r * 1.6); j = np.ix_(iy % N, ix % N); s.d[j] = np.maximum(s.d[j], a); s.h[j] = np.maximum(s.h[j], np.sqrt(np.clip(1 - (e / (r + .3)) ** 2, 0, 1)) * r)
    def tree(s, r, x, y, a, w, length, wiggle=.35, split=.055, least=.42, turn=None, spread=.6):
        P, W = [], []; l = 0; kids = []; step = .6 / N * 2
        while l < length and w > least:
            a += r.normal() * wiggle * .22 + (turn(x, y, a) if turn else 0) * .05; x += np.cos(a) * step; y += np.sin(a) * step; l += step; w *= 1 - .45 * step / length; P.append((x, y)); W.append(w)
            if r.random() < step / split: q = r.choice([-1, 1]); kids.append((x, y, a + q * r.uniform(.5, 1.2) * spread / .6, w * r.uniform(.45, .72), (length - l) * r.uniform(.5, .95)))
        s.stroke(P, W)
        for k in kids: s.tree(r, *k, wiggle, split * .8, least, turn, spread)
        if w > least * 1.3 and l >= length: [s.tree(r, x, y, a + q * r.uniform(.3, .6), w * .68, length * .5, wiggle, split * .8, least, turn, spread) for q in (-1, 1)]
def tile(red, h, slope, ves=None, vh=0):
    if ves is not None and vh: h = h + ves.h * vh
    gx, gy = slopes(h, slope); return np.clip(np.stack([.5 + .5 * red, .5 + .5 * gx, .5 + .5 * gy, ves.d if ves is not None else np.zeros((N, N))], -1), 0, 1)
T = {}
# 0 liver, spleen, kidney: 40 mm. A tight capsule over lobules a little over a millimetre wide, clouded; faint small pits
def liver():
    wx, wy = warp(3, 2, 9, .010); (a, b, _), (i, _, _) = cells(30, 1, .9, wx, wy); r = np.random.default_rng(5).random(900); edge = np.clip((b - a) / .35, 0, 1); cloud = fft_noise(7, 1, 7, 1.0); red = .26 * (edge - .6) + .24 * (r[i] - .5) + .16 * cloud + .10 * fft_noise(6, 6, 22, 1.0) + .08 * fft_noise(9, 40, 160, .5); h = .24 * edge + .55 * fft_noise(8, 3, 26, 1.4) + .10 * fft_noise(12, 24, 90, 1.0); return tile(red, h, .50)
# 1 lung: 80 mm. Many-sided fields (lobules, 8 to 15 mm) drawn in grey-violet lines that thicken, break off and pool; inside fine bubbles
def lung():
    wx, wy = warp(13, 2, 14, .013); (a, b, c), (i, _, _) = cells(10, 21, .95, wx * 1.3, wy * 1.3); (a2, b2, _), _ = cells(23, 22, .9, wx * 1.3, wy * 1.3); var = np.clip(.60 + .95 * fft_noise(23, 2, 9, .7), 0, 1.3); l1 = np.exp(-((b - a) / .065) ** 2) * var; l2 = np.exp(-((b2 - a2) / .13) ** 2) * np.clip(fft_noise(24, 2, 9, .8) * 1.1 + .12, 0, 1); knot = np.exp(-((c - a) / .22) ** 2) * var; soot = np.clip(np.maximum(l1 * .95, l2 * .80) + knot * .30, 0, 1) * np.clip(.86 + .5 * fft_noise(25, 20, 90, .6), .2, 1.2); (d, e, _), _ = cells(74, 26, .95); bub = np.clip((e - d) / .5, 0, 1); r = np.random.default_rng(6).random(100); blot = np.clip(fft_noise(29, 2, 12, .9) * 1.5 - .55, 0, 1); soot = np.clip(soot + .45 * blot, 0, 1); soot = ndi.gaussian_filter(soot, 1.3, mode='wrap'); red = -.72 * soot + .20 * (r[i] - .5) + .16 * (bub - .6) + .30 * fft_noise(27, 1, 8, 1.0); h = -.16 * np.exp(-((b - a) / .16) ** 2) + .26 * bub + .16 * fft_noise(28, 6, 40, 1.2); return tile(red + .1, h, .50)
# 2 bowel: across the picture along the bowel (72 mm), up it once round; the vessels come from the mesentery's border (the picture's rim) round both sides
def bowel():
    p = Pen(); r = np.random.default_rng(31); x = 0
    for side in (0, 1):
        x = r.uniform(0, .05)
        while x < 1 - .03: w = r.uniform(1.6, 3.0); up = np.pi / 2 if side == 0 else -np.pi / 2; p.tree(r, x, .0 if side == 0 else 1.0, up + r.normal() * .3, w, r.uniform(.34, .60), .62, .085, .50, (lambda x_, y_, a_: (up - a_) * .9), .75); x += r.uniform(.08, .19)
    fine = Pen(); [fine.tree(r, *r.random(2), r.uniform(0, 6.3), r.uniform(.5, .8), r.uniform(.05, .12), .9, .03, .33) for _ in range(70)]; rings = fft_noise(35, 14, 60, .9, (1, 5)); red = .30 * fft_noise(33, 1, 7, 1.0, (1, 1.6)) + .17 * rings + .10 * fft_noise(34, 30, 120, .5); rim = np.minimum(yy, 1 - yy); red = red + .45 * np.exp(-(rim / .035) ** 2); p.d = sunk(np.maximum(p.d, fine.d * .30)); h = .30 * rings + .18 * fft_noise(36, 5, 40, 1.2); return tile(red, h, .42, p, .10)
# 3 fat: 48 mm. Lobes in lobes, creases between them, a few red threads
def fat():
    wx, wy = warp(43, 2, 10, .022); (a, b, _), (i, _, _) = cells(8, 41, .95, wx, wy); (a2, b2, _), (j, _, _) = cells(21, 42, .95, wx, wy); r = np.random.default_rng(7); dome = lambda a, b, s: np.clip((b - a) / s, 0, 1) ** .7 * (.55 + .45 * np.clip(1.15 - a * a * 1.3, 0, 1)); l1, l2 = dome(a, b, .5), dome(a2, b2, .55); p = Pen(); [p.tree(r, *r.random(2), r.uniform(0, 6.3), r.uniform(.9, 1.8), r.uniform(.18, .4), .6, .05, .40) for _ in range(6)]; p.d = sunk(p.d) * .7; red = .34 * (l1 - .6) + .28 * (l2 - .6) + .22 * (r.random(64)[i] - .5) + .16 * (r.random(441)[j] - .5) + .18 * fft_noise(44, 1, 6, 1.0); h = 1.5 * l1 + .62 * l2 + .1 * fft_noise(45, 20, 90, 1.0); return tile(red, h, .42, p, .08)
# 4 muscle: 40 mm. Bundles along the picture, pale seams between
def muscle():
    wx, wy = warp(53, 1, 5, .02); y = yy + wy + .012 * fft_noise(54, 1, 4, 1); b1 = np.abs(np.sin(np.pi * (y * 13 + .5 * fft_noise(55, 1, 5, 1.0, (4, 1))))); b2 = np.abs(np.sin(np.pi * (y * 47 + .6 * fft_noise(56, 2, 9, 1.0, (4, 1))))); seam = np.exp(-(b1 / .20) ** 2) * np.clip(.5 + fft_noise(57, 1, 6, .8, (3, 1)), 0, 1); red = .42 * seam + .20 * (b2 - .6) + .22 * fft_noise(58, 1, 8, 1.0, (3, 1)); h = .7 * b1 ** .6 + .30 * b2; return tile(red.T, h.T, .40)   # (the bundles run up the picture)
# 5 membrane: 64 mm. Smooth skins (stomach, bladder, womb, linings): clouds, a net of fine vessels
def membrane():
    r = np.random.default_rng(61); p = Pen(); [p.tree(r, *r.random(2), r.uniform(0, 6.3), r.uniform(1.4, 2.5), r.uniform(.3, .6), .42, .055, .40, None, .8) for _ in range(9)]; [p.tree(r, *r.random(2), r.uniform(0, 6.3), r.uniform(.5, .7), r.uniform(.06, .16), .8, .04, .35) for _ in range(40)]; red = .36 * fft_noise(62, 1, 7, 1.0) + .16 * fft_noise(63, 8, 40, 1.0) + .08 * fft_noise(64, 50, 150, .5); p.d = sunk(p.d); h = .40 * fft_noise(65, 4, 30, 1.3) + .08 * fft_noise(66, 40, 130, .6); return tile(red, h, .45, p, .10)
# 6 bone and cartilage: 40 mm. Pores and streaks
def bone(): q = fft_noise(71, 8, 60, .8, (3.2, 1)); pit = np.clip(fft_noise(72, 24, 90, .6) - .55, 0, 1); return tile(.26 * q + .30 * fft_noise(73, 1, 7, 1.0) - .7 * pit, .35 * q - .9 * pit, .35)
# 7 glands (pancreas, thyroid, spare skins): 32 mm. Small lobes, closely set
def gland(): wx, wy = warp(83, 3, 12, .012); (a, b, _), (i, _, _) = cells(13, 81, .95, wx, wy); r = np.random.default_rng(8).random(169); l = np.clip((b - a) / .5, 0, 1) ** .6; return tile(.55 * (l - .75) + .3 * (r[i] - .5) + .2 * fft_noise(84, 1, 7, 1), 1.0 * l + .2 * fft_noise(85, 20, 80, 1), .42)
MADE = [liver, lung, bowel, fat, muscle, membrane, bone, gland]; SPAN = [52, 80, 72, 48, 40, 64, 40, 32]   # (mm a tile; the bowel's goes round once)
if __name__ == '__main__':
    from PIL import Image
    A = []
    for f in MADE: t = f(); A.append(t); print(f.__name__, 'mean', t.mean((0, 1)).round(3), 'spread', t.std((0, 1)).round(3), 'slope over the edge', ((np.abs(t[..., 1:3] - .5) > .497).mean() * 100).round(2), '%')
    A = np.stack(A); np.save(WORK + '/tiles.npy', (A * 255 + .5).astype(np.uint8)); im = Image.new('RGB', (2048, 1024))
    pal = [('#6a2a1e', '#b87058', '#3a100c', '#5a1010'), ('#d79a96', '#f0c8c0', '#5c5564', '#a03038'), ('#dc8a78', '#f2c0a8', '#a84a44', '#a01c20'), ('#e0b04c', '#f6dc98', '#b86a24', '#b02a20'), ('#8c2a20', '#e0b090', '#5a1410', '#5a1010'), ('#d99484', '#f0c4b0', '#b0605c', '#a01c20'), ('#e0d2b4', '#f4ecd8', '#a88a68', '#a01c20'), ('#d8a070', '#f0cca0', '#a86840', '#a01c20')]
    for i, t in enumerate(A):
        c, p, d, v = [lin(q) for q in pal[i]]; s = t[..., :1] * 2 - 1; q = np.where(s > 0, c + (p - c) * s, c + (d - c) * -s); q = q + (v - q) * t[..., 3:] * .8; n = np.stack([-(t[..., 1] * 2 - 1), (t[..., 2] * 2 - 1), np.ones((N, N))], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True); l = np.clip(n @ norm(np.array([-.5, .5, .7])), 0, 1); q = q * (.25 + .9 * l[..., None]) + (np.clip(n @ norm(np.array([-.25, .25, .95])), 0, 1) ** 80 * .4)[..., None]; im.paste(Image.fromarray((np.clip(q, 0, 1) ** (1 / 2.2) * 255).astype(np.uint8)), (512 * (i % 4), 512 * (i // 4)))
    im.save(LOOK + '/tiles.jpg', quality=92)
