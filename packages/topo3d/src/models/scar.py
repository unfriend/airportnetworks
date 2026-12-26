"""The window of the new slide (data/scar.bin): 6,716 cells as pebbles cut from their own regions, a stained picture painted from
where they sit, and the small land of the one cell the story picks: the cells within 50 um of it.
usage: python scar.py <data.json> <out.bin>
"""
import json, os, sys
import numpy as np
from scipy.spatial import cKDTree
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import os, sys; sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../tools/forms'))   # (the shared kit: tools/forms/README.md)
import kit as Q, land as L, paint
F = np.float32


def soften(p):
    q = np.roll(p, -1, 0); return np.stack([p * .78 + q * .22, p * .22 + q * .78], 1).reshape(-1, 2)


if __name__ == '__main__':
    D = json.load(open(sys.argv[1])); s = D['slide']; pts = np.stack([s['x'], s['y']], 1).astype(float); side = float(s['side']); e = s['e']['cell']; r = np.random.default_rng(3); a = np.arange(10) / 10 * 2 * np.pi
    d = np.linalg.norm(pts - pts[e], axis=1); near = d < 170; count, ring = [], []; S = paint.Section(s, seed=5, grain=.6, part=1.)
    for i, poly in enumerate(L.regions(pts, 0, side)):
        R = 1.02 * paint.REACH[S.k[i]] if S.k[i] != paint.RBC else 4.2; p = pts[i]
        for k in range(10): n = np.array([np.cos(a[k]), np.sin(a[k])]); poly = L.clip(poly, p + n * R * r.uniform(.92, 1.04), n)
        if near[i]: poly = soften(poly)
        keep = np.linalg.norm(poly - np.roll(poly, 1, 0), axis=1) > (.5 if near[i] else 1.4); poly = poly[keep] if keep.sum() >= 4 else poly
        c = poly.mean(0); g = .45 / max(np.linalg.norm(poly - c, axis=1).mean(), 1); poly = c + (poly - c) * (1 - g); count.append(len(poly)); ring.append(poly)
    ring = np.concatenate(ring); print('corners', len(ring), 'triangles', 5 * len(ring))
    A, _, full = S.paint(0, 0, side, 2048); sn = 240.0; c = pts[e]; S2 = paint.Section(dict(s, x=pts[near][:, 0], y=pts[near][:, 1], type=np.array(s['type'])[near]), seed=5, part=1.); B, _, _ = S2.paint(c[0] - sn / 2, c[1] - sn / 2, sn, 1400)
    # the one cell's own land: the slide's land, cut out along the borders of the cells within 50 um (as topocyte cuts them out of
    # the slide's triangulation: worked out from the 28 cells alone, one island more would come up at the rim). The slide's cells
    # are stored in steps of .1 um, so its bars can be off by half of that
    own = np.flatnonzero(d <= 50); bars = D['ebars']; L.held_to(pts, own, bars['h0'], bars['h1'], 'the one cell:', .05)
    all_ = L.regions(pts, 0, side); mine = [all_[i] for i in own]; far = max(np.abs(p - c).max() for p in mine) + 1.5; N = [paint.Noise(760 + k) for k in range(8)]; C, _, _ = S2.paint(c[0] - far, c[1] - far, 2 * far, 1024)
    arr, head = L.terrain(pts, own, mine, c - far, 2 * far, 512, C, N, m2=6.0)
    more = {'site': pts.astype(F), 'count': np.array(count, np.uint8), 'ring': np.round(ring / side * 65535).astype(np.uint16), 'own': own.astype(np.uint16), 'pic': L.picture(A, dict(quality=84, method=6)), 'near': L.picture(B, dict(quality=86, method=6)), **{'o_' + k: v for k, v in arr.items()}}
    Q.pack(sys.argv[2], {}, extra={'side': side, 'nearAt': [float(c[0] - sn / 2), float(c[1] - sn / 2), sn], 'cell': int(e), 'o': head, 'sun': [round(float(v), 5) for v in L.SUN]}, more=more)
