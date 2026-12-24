# The towns at night as points of light, for sets/globe.js (offline). Reads NASA's Black Marble 2016 (src/notes/globe.md says where from): the
# whole Earth at 3 km, and its tile C1 at 500 m for the land round Vienna, which the story falls into. Writes raw numbers for models/globe.mjs:
# <out>-far.bin and <out>-near.bin, each u16 latitude, u16 longitude, u8 strength, u8 how white, brightest first (near: within the box NEAR).
# The picture is cut into squares, every square that holds too much light into four again, down to one pixel: each last square gives one point, where
# its brightest town is and as strong as all of it (in the middle of its light the points would stand in rows). So the points lie along coasts,
# rivers and roads as the light does.
# usage: python -I globe-lamps.py <BlackMarble_2016_3km.jpg> <BlackMarble_2016_C1.tif> <out> [far points] [near points]
import sys
import numpy as np
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
FAR, CLOSE = [int(sys.argv[4 + i]) if len(sys.argv) > 4 + i else d for i, d in enumerate([32000, 7000])]
VIE, NEAR = (48.2, 16.4), (43, 9, 53, 24)      # (the box: south, west, north, east)
def light(a):
    a = a.astype(np.float32); R, B = a[..., 0], a[..., 2]
    return (np.clip((R - 26) / 229, 0, 1) ** 1.7) * np.clip((R - B + 8) / 14, 0, 1)      # (moonlit land and sea are blue there, lamps are not)
def four(m): return np.stack([m[0::2, 0::2], m[1::2, 0::2], m[0::2, 1::2], m[1::2, 1::2]])
def points(L, want, finer):
    H, W = L.shape; S = 64; h, w = (H + S - 1) // S * S, (W + S - 1) // S * S; P = np.zeros((h, w), np.float32); P[:H, :W] = L
    M = P.copy(); M[1:-1, 1:-1] = .4 * P[1:-1, 1:-1] + .1 * (P[:-2, 1:-1] + P[2:, 1:-1] + P[1:-1, :-2] + P[1:-1, 2:]) + .05 * (P[:-2, :-2] + P[2:, 2:] + P[:-2, 2:] + P[2:, :-2])
    Y, X = np.indices((h, w), dtype=np.int32); pyr = [(P, X, Y, M)]
    for _ in range(6):
        p, x, y, m = pyr[-1]; i = four(m).argmax(0)[None]; pick = lambda q: np.take_along_axis(four(q), i, 0)[0]
        pyr.append((four(p).sum(0), pick(x), pick(y), pick(m)))
    def cut(E):
        out = []; ys, xs = np.nonzero(pyr[6][0] > 0)
        for k in range(6, -1, -1):
            p, px, py, _ = pyr[k]; e = p[ys, xs]; keep = e > 0; ys, xs, e = ys[keep], xs[keep], e[keep]
            z = finer((ys + .5) * 2 ** k, (xs + .5) * 2 ** k); split = (e > E / z) & (k > 0); last = ~split & (e > .16 * E / z)
            out.append(np.stack([py[ys[last], xs[last]], px[ys[last], xs[last]], e[last]], 1)); ys, xs = ys[split], xs[split]
            if k: ys, xs = np.concatenate([2 * ys, 2 * ys + 1, 2 * ys, 2 * ys + 1]), np.concatenate([2 * xs, 2 * xs, 2 * xs + 1, 2 * xs + 1])
        return np.concatenate(out)
    lo, hi = 1e-3, 4000.
    for _ in range(30):
        m = (lo * hi) ** .5
        if len(cut(m)) > want: lo = m
        else: hi = m
    o = cut(hi); return o[:, 0], o[:, 1], o[:, 2], P[o[:, 0].astype(int), o[:, 1].astype(int)]
km = lambda la, lo: np.hypot((la - VIE[0]) * 111, (lo - VIE[1]) * 111 * np.cos(np.radians(la)))
def save(f, a, b, e, white):
    s = np.clip(np.sqrt(e / np.percentile(e, 99.5)), .05, 1); i = np.argsort(-s); u = np.zeros(len(i), dtype=[('a', '<u2'), ('b', '<u2'), ('c', 'u1'), ('d', 'u1')])
    u['a'], u['b'], u['c'], u['d'] = np.round(a[i] * 65535), np.round(b[i] * 65535), np.round(s[i] * 255), np.round(np.clip(white[i], 0, 1) * 255); u.tofile(f); print(f, len(i), 'points, strengths', np.percentile(s, [5, 50, 95]).round(2))
# ---- the whole Earth
L = light(np.asarray(Image.open(sys.argv[1]).convert('RGB'))); H, W = L.shape; lat = 90 - (np.arange(H) + .5) * 180 / H
L *= np.clip(np.cos(np.radians(lat)), .05, 1)[:, None]; L[(lat > 74) | (lat < -60)] = 0
def finer(y, x): d = km(90 - y * 180 / H, -180 + x * 360 / W); return 1 + 1.3 * np.exp(-(d / 1900.) ** 2) + 2.2 * np.exp(-(d / 750.) ** 2)      # (finer towards Vienna, with no edge)
y, x, e, white = points(L, FAR, finer); la, lo = 90 - (y + .5) * 180 / H, -180 + (x + .5) * 360 / W
# (where they lie very close, in India or on the Nile, each a little weaker: together they are the light, not a blot)
cy, cx = ((90 - la) / 1.5).astype(int), ((lo + 180) / 1.5 * np.cos(np.radians(la))).astype(int); D = np.zeros((130, 260)); np.add.at(D, (cy, cx), e); near = D[cy, cx]
save(sys.argv[3] + '-far.bin', (la + 90) / 180, (lo + 180) / 360, e * np.clip((np.percentile(near, 45) / near) ** .55, .28, 1.0), white)
# ---- the land round Vienna, 240 pixels a degree, thinning out from there
G = 240; s0, w0, n0, e0 = NEAR; im = Image.open(sys.argv[2]).crop((w0 * G, (90 - n0) * G, e0 * G, (90 - s0) * G)).convert('RGB'); L = light(np.asarray(im))
def finer(y, x): d = km(n0 - y / G, w0 + x / G); return .02 + np.exp(-d / 95.) * 6 + np.exp(-(d / 300.) ** 2)
d = km(n0 - (np.arange(L.shape[0]) + .5)[:, None] / G, w0 + (np.arange(L.shape[1]) + .5)[None, :] / G); L[d > 520] = 0
y, x, e, white = points(L, CLOSE, finer)      # (each anywhere in its pixel: a city full of light would show the picture's own rows)
u = np.random.default_rng(3).random((2, len(y))); save(sys.argv[3] + '-near.bin', 1 - (y + u[0]) / L.shape[0], (x + u[1]) / L.shape[1], e * finer(y, x) ** .5, white)
