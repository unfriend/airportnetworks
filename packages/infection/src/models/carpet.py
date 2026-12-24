# The lining of the soft palate, worked out: which cell stands where, its hairs' roots, the cut face's fields, the loose tissue under it, the hairs
# seen from above. Nobody's tissue: everything is grown by rules from a fixed seed, at the sizes src/notes/carpet.md names.
# usage: python -I carpet.py <work folder> [--only cells,face,tissue,fur]     (numpy, scipy, pillow, numba); then: node carpet.mjs --work <work folder>
# Units: 1 um. The pattern of cells repeats every P um in x and z; z runs back from the cut (row 0 of the map is z = 0, the last z = -P).
import sys, os, json
import numpy as np
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter, map_coordinates
from PIL import Image
from numba import njit
out = sys.argv[1]; os.makedirs(out, exist_ok=True)
only = sys.argv[sys.argv.index('--only') + 1].split(',') if '--only' in sys.argv else ['cells', 'face', 'tissue', 'fur']
P = 256.0; TAU = 2 * np.pi
b8 = lambda v: np.clip(np.round(255 * v), 0, 255).astype(np.uint8)
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
def save(name, chans, lossless=True, q=90):   # (fields are packed as AVIF with whole colour: their channels have nothing to do with each other)
    im = Image.fromarray(np.dstack([b8(c) for c in chans]), 'RGBA' if len(chans) == 4 else 'RGB'); f = os.path.join(out, name + '.img')
    im.save(f, 'WEBP', lossless=True, quality=100, method=6, exact=True) if lossless else im.save(f, 'AVIF', quality=q, subsampling='4:4:4', speed=3); print(name, im.size, os.path.getsize(f) // 1024, 'kB')
def noise(shape, cells, seed):   # smooth noise that repeats, -1 to 1: a grid of so many cells (y, x) over the picture
    r = np.random.default_rng(seed); g = r.uniform(-1, 1, cells); y = np.arange(shape[0]) / shape[0] * cells[0]; x = np.arange(shape[1]) / shape[1] * cells[1]
    i, j = np.floor(y).astype(int), np.floor(x).astype(int); u, v = y - i, x - j; u = (u * u * u * (u * (6 * u - 15) + 10))[:, None]; v = (v * v * v * (v * (6 * v - 15) + 10))[None]
    A = lambda a, b: g[(i + a) % cells[0]][:, (j + b) % cells[1]]
    return (A(0, 0) * (1 - v) + A(0, 1) * v) * (1 - u) + (A(1, 0) * (1 - v) + A(1, 1) * v) * u
def fbm(shape, cells, seed, n=4, fall=.5):
    s, a, k = 0, 1., 0.
    for i in range(n): s = s + a * noise(shape, (cells[0] << i, cells[1] << i), seed + 17 * i); k += a; a *= fall
    return s / k

# ================================================================ the cells ==
# points thrown at random but no nearer than their sizes allow, loosened once: an even crowd, never a honeycomb
rng = np.random.default_rng(20261224)
@njit
def throw(tries, seed):
    np.random.seed(seed); X = np.empty(6000); Z = np.empty(6000); R = np.empty(6000); X[0], Z[0], R[0] = 1.0, -3.5, 4.35; n = 1
    for k in range(tries):   # (big ones first, small ones into the holes that are left)
        x, z = np.random.uniform(-P / 2, P / 2), -np.random.uniform(0, P); r = min(4.4, max(2.3, np.exp(np.log(3.2) + .18 * np.random.normal(0, 1)))) if k < tries // 3 else np.random.uniform(2.0, 2.8); ok = True
        for i in range(n):
            a = abs(X[i] - x); a = min(a, P - a); b = abs(Z[i] - z); b = min(b, P - b)
            if a * a + b * b < (.80 * (R[i] + r)) ** 2: ok = False; break
        if ok: X[n], Z[n], R[n] = x, z, r; n += 1
    return X[:n], Z[:n], R[:n]
def grow_cells():
    X, Z, R = throw(400000, 20261224); pts, rad = np.stack([X, Z], 1), R
    p, r = np.array(pts), np.array(rad); n = len(p)
    for _ in range(1):   # (one turn towards the middle of its own room)
        g = np.stack(np.meshgrid((np.arange(768) + .5) / 768 * P, (np.arange(768) + .5) / 768 * P), -1).reshape(-1, 2); i, _, _ = owner(g, p, r)
        a = np.exp(1j * g / P * TAU); m = np.stack([np.bincount(i, a[:, c].real, n) + 1j * np.bincount(i, a[:, c].imag, n) for c in (0, 1)], 1); q = np.angle(m) / TAU * P; d = (q - p + P / 2) % P - P / 2; d[0] = 0; p = p + .6 * d
    return p, r
def owner(g, p, r):   # which cell a place belongs to, how far its rim is, and where its middle lies
    t = cKDTree(np.mod(p, P), boxsize=P); d, i = t.query(np.mod(g, P), k=9, workers=3); w = d * d - .75 * r[i] ** 2; o = np.argsort(w, 1); i = np.take_along_axis(i, o, 1); w = np.take_along_axis(w, o, 1)
    a = np.mod(p[i[:, 0]], P)[:, None]; b = np.mod(p[i[:, 1:]], P); l = (b - a + P / 2) % P - P / 2; e = np.min((w[:, 1:] - w[:, :1]) / (2 * np.hypot(l[..., 0], l[..., 1])), 1)
    m = (np.mod(p[i[:, 0]], P) - np.mod(g, P) + P / 2) % P - P / 2
    return i[:, 0], e, m
p, r = grow_cells(); n = len(p); W1 = [noise((512, 512), (37, 37), 5), noise((512, 512), (37, 37), 6), noise((512, 512), (83, 83), 7), noise((512, 512), (83, 83), 8)]
def bent(g):   # (the walls between cells are never quite straight)
    c = [np.mod(g[:, 1], P) / P * 512, np.mod(g[:, 0], P) / P * 512]; f = [map_coordinates(w, c, order=1, mode='grid-wrap') for w in W1]; return g + np.stack([.55 * f[0] + .22 * f[2], .55 * f[1] + .22 * f[3]], 1)
area = np.bincount(owner(np.stack(np.meshgrid((np.arange(1024) + .5) / 4, -(np.arange(1024) + .5) / 4), -1).reshape(-1, 2), p, r)[0], minlength=n) / 16
kind = np.zeros(n, int); u = rng.uniform(0, 1, n); kind[u < .15] = 1; kind[(u > .15) & (u < .19)] = 2   # 0 with hairs, 1 full of slime (a goblet), 2 bare, with stubs only
near0 = np.hypot((p[:, 0] + P / 2) % P - P / 2, ((p[:, 1] + P / 2) % P - P / 2) + 4)
kind[(near0 < 13) & (kind > 0)] = 0
# (two goblets where the first close look finds them, one cut by the plane, one behind)
def nearest(q): d = (p - np.array(q) + P / 2) % P - P / 2; return int(np.argmin(np.hypot(d[:, 0], d[:, 1])))
for q in ((-16.5, -1.5), (21, -2), (-29, -11), (13, -17), (38, -3), (-46, -2.5)): kind[nearest(q)] = 1
kind[0] = 0
print(n, 'cells, mean width', round(float(np.mean(np.sqrt(4 * area / np.pi))), 2), 'um, from', round(float(np.sqrt(4 * area.min() / np.pi)), 1), 'to', round(float(np.sqrt(4 * area.max() / np.pi)), 1), '; SITE\'s', round(float(np.sqrt(4 * area[0] / np.pi)), 1))
meta = {'P': P, 'cells': n}

if 'cells' in only:
    N = 512; g = np.stack(np.meshgrid((np.arange(N) + .5) / N * P, -(np.arange(N) + .5) / N * P), -1).reshape(-1, 2); i, e, m = owner(bent(g), p, r)
    gob = sm(.0, 1.3, e) * (kind[i] == 1) ; bare = sm(.0, 1.0, e) * (kind[i] == 2)
    A = .5 + .5 * gob - .22 * bare
    save('cells', [.5 + m[:, 0].reshape(N, N) / 16, .5 + m[:, 1].reshape(N, N) / 16, np.clip(e / 3, 0, 1).reshape(N, N), A.reshape(N, N)])
    # ---- the hairs' roots. A cell has some 200 (its room in um^2 times 7), in rough rows, none on its rim, none within .3 um of the spot
    def roots(x0, x1, z0, z1, d, thin, seed, rim=.30, tooth=.62):
        q = np.random.default_rng(seed); s = 1 / np.sqrt(d); xs = np.arange(x0, x1, s); zs = np.arange(z1 - .02, z0, -s * .92)
        X, Z = np.meshgrid(xs, zs); X = X + (np.arange(len(zs)) % 2)[:, None] * s / 2; a = np.stack([X.ravel(), Z.ravel()], 1) + q.uniform(-.5, .5, (X.size, 2)) * s * tooth; a[:, 1] = np.minimum(a[:, 1], z1 - .02)
        i, e, m = owner(bent(a), p, r); ok = (kind[i] == 0) & (e > rim) & (q.uniform(0, 1, len(a)) < thin(a[:, 0], a[:, 1])); a, i, e, m = a[ok], i[ok], e[ok], m[ok]
        c = p[i]; c = a + (c - a + P / 2) % P - P / 2; return a, i, e, c   # (its cell's middle, the same number for every hair of a cell)
    def pack(name, a, i, c, seed, ln, extra=None):
        q = np.random.default_rng(seed); k = len(a); cell = np.random.default_rng(99).uniform(0, 1, (n, 4)); rank = q.permutation(k) / k if extra is None else extra
        o = np.argsort(rank, kind='stable'); f = np.concatenate([a, c], 1)[o].astype(np.float32); b = np.stack([rank[o], ln[o] / 8, cell[i][o, 0], q.uniform(0, 1, k)], 1)
        f.tofile(os.path.join(out, name + '.f32')); b8(b).tofile(os.path.join(out, name + '.u8')); print(name, k); meta[name] = k
    def length(a, i, e, seed): q = np.random.default_rng(seed); return np.clip(6.5 + .35 * q.normal(0, 1, len(a)) - .9 * np.exp(-((e - .2) / .5) ** 2) + .4 * (np.random.default_rng(99).uniform(0, 1, (n, 4))[i, 1] - .5), 4.2, 7.6)
    hyp = np.hypot
    # near: every hair within 7 um of the spot; full: the front rows, whole; back: behind them, where only the ends are seen
    a, i, e, c = roots(-7.4, 7.4, -7.4, -.06, 7, lambda x, z: (hyp(x, z) < 7) & (hyp(x, z) > .42), 1); pack('near', a, i, c, 11, length(a, i, e, 21), np.clip(hyp(a[:, 0], a[:, 1]) / 7, 0, 1))
    a, i, e, c = roots(-34, 34, -6.0, -.04, 6.4, lambda x, z: (hyp(x, z) >= 7) & (np.random.default_rng(3).uniform(0, 1, len(x)) < sm(-36, -27, -np.abs(x))), 2); pack('full', a, i, c, 12, length(a, i, e, 22))
    a, i, e, c = roots(-150, 150, -56, -.05, 1.05, lambda x, z: np.random.default_rng(6).uniform(0, 1, len(x)) < np.where(z > -4.5, 1, .07 + .98 * np.exp(-np.maximum(-z - 9, 0) / 17)) * sm(-150, -112, -np.abs(x)) * (.5 + .5 * sm(-85, -50, -np.abs(x))), 4, rim=.35); pack('mid', a, i, c, 14, length(a, i, e, 24))
    a, i, e, c = roots(-560, 560, -26, -.05, .30, lambda x, z: np.random.default_rng(7).uniform(0, 1, len(x)) < np.where(z > -7, 1, .30 * sm(-27, -8, z)) * sm(-560, -380, -np.abs(x)), 5, rim=.4); pack('far', a, i, c, 15, length(a, i, e, 25))
    # ---- the stubs between them (microvilli, 100 nm thick, up to 1 um): round the spot, and as a crust along the cut
    q = np.random.default_rng(31); k = 1500; a = np.stack([q.uniform(-5.2, 5.2, 6 * k), -q.uniform(.03, 5.2, 6 * k)], 1); h = hyp(a[:, 0], a[:, 1]); a = a[(h > .50) & (h < 5.2) & (q.uniform(0, 1, len(h)) < 1 / (1 + (h / 2.6) ** 3))][:620]
    b = np.stack([q.uniform(-40, 40, 700), -q.uniform(0, 1, 700) ** 1.6 * 1.4 - .03], 1); b = b[np.abs(b[:, 0]) > 4.6]; a = np.concatenate([a, b]); i, e, m = owner(bent(a), p, r); ok = kind[i] != 1; a, i = a[ok], i[ok]
    pack('stubs', a, i, a + (p[i] - a + P / 2) % P - P / 2, 16, q.uniform(.45, 1.05, len(a)), np.clip(np.where(hyp(a[:, 0], a[:, 1]) < 5.2, hyp(a[:, 0], a[:, 1]) / 5.2 * .5, .5 + np.abs(a[:, 0]) / 80), 0, 1))
    # ---- the goblets near by (their domes are bumps of the ground), for the slime that leaves them
    gi = [int(j) for j in np.where(kind == 1)[0]]; meta['goblets'] = [[round(float((p[j, 0] + P / 2) % P - P / 2), 2), round(float(-((-p[j, 1]) % P)), 2), round(float(np.sqrt(area[j] / np.pi)), 2)] for j in gi if hyp((p[j, 0] + P / 2) % P - P / 2, -((-p[j, 1]) % P)) < 60]

# ================================================================ the cut face ==
# cells side by side from the surface down to the basement membrane: their walls wander, some reach the bottom broad and some thin, and young cells
# sit in between at the base. Four fields a point: how far the next wall is, the nucleus (inside over .5), what fills the cell, what kind it is
if 'face' in only:
    nx, H, D = 2048, 400, 50.0; X = (np.arange(nx) + .5) / nx * P - P / 2; Y = (np.arange(H) + .5) / H * D
    s = np.stack([np.arange(-P / 2, P / 2, .02), np.full(int(P / .02), -.02)], 1); i, _, _ = owner(bent(s), p, r); ch = np.where(np.diff(i) != 0)[0] + 1; run = np.split(np.arange(len(i)), ch)
    top = [[int(i[q[0]]), len(q) * .02, s[q[0], 0]] for q in run]
    if top[0][0] == top[-1][0]: top[0][1] += top[-1][1]; top[0][2] = top[-1][2] - P; top.pop()
    q = np.random.default_rng(77); C = []
    for k, (j, w, x0) in enumerate(top):
        kd = kind[j]; yn = q.uniform(27, 34) if kd == 1 else q.uniform(12.5, 26); C.append(dict(kind=kd, w=max(w, .5), yn=yn, top=0., lean=q.uniform(-1, 1), base=(q.uniform(.25, .6) if q.uniform() < .7 else q.uniform(.7, 1.1)), cell=j, r=q.uniform()))
        if j == 0: site = len(C) - 1
        if q.uniform() < .58: C.append(dict(kind=3, w=q.uniform(5.2, 7.4), yn=q.uniform(39.5, 42.5), top=q.uniform(30, 36), lean=0, base=1.0, cell=-1, r=q.uniform()))   # a basal cell
        elif q.uniform() < .22: C.append(dict(kind=4, w=q.uniform(4.4, 6), yn=q.uniform(28, 34), top=q.uniform(13, 21), lean=0, base=.8, cell=-1, r=q.uniform()))   # one on its way up
    M = len(C); S = np.zeros((H, M))
    for k, c in enumerate(C):
        y = Y; bulge = np.exp(-((y - c['yn']) / 8.5) ** 2)
        if c['kind'] < 3:
            w = c['w'] * (1 - (1 - c['base']) * sm(8, 40, y)) + (max(0, 5.6 - .8 * c['w']) * .8) * bulge
            if c['kind'] == 1: w = c['w'] * (.98 + .30 * np.exp(-((y - 9) / 8) ** 2) - .62 * sm(19, 27, y)) + 2.6 * bulge   # (a wineglass: a full bowl on a stem)
        else: w = c['w'] * sm(c['top'], c['yn'] + 1, y) * (1 + (.25 * sm(c['yn'], 46, y) if c['kind'] == 3 else -.75 * sm(c['yn'] + 2, 44, y)))
        S[:, k] = np.maximum(w, 0) * (1 + .10 * np.sin(y * .33 + 7 * c['r']) * sm(2, 12, y))
    # SITE's own cell has the walls agreed with the set `cell` (which draws its inside); the others fill the row from its right wall round to its left
    d_ = np.minimum(Y, 32); xl = -3.5 + .45 * np.sin(.42 * d_) - .012 * d_; xr = 5.5 + .40 * np.sin(.36 * d_ + .8) - .40 * np.sin(.8) - .03 * d_; sh = sm(31.6, 36, Y); xl, xr = xl + (.8 - xl) * sh, xr + (.8 - xr) * sh
    S[:, site] = 0; S = S * ((P - (xr - xl)) / S.sum(1))[:, None]; od = [(site + 1 + k) % M for k in range(M - 1)]; L = np.zeros((H, M)); L[:, od] = xr[:, None] + np.cumsum(S[:, od], 1) - S[:, od]
    # (the row is full at every depth; the drift that gives a wall far from there is taken off slowly, so that tops stay where the map has them)
    tj = [k for k in od if C[k]['cell'] >= 0]; want = {k: t[2] + t[1] / 2 for k, t in zip([k for k, c in enumerate(C) if c['cell'] >= 0], top)}; pos = np.array([od.index(k) for k in tj])
    for h in range(H):
        now = L[h, tj] + S[h, tj] / 2; d = np.array([want[k] for k in tj]) - now; d = (d + P / 2) % P - P / 2; d = gaussian_filter(np.concatenate([[0] * 8, d, [0] * 8]), 1.5 + 3 * h / H)[8:-8] * (1 - .35 * h / H); e_ = np.minimum(now - xr[h], xl[h] + P - now - 0); d *= sm(1, 14, e_); L[h, od] = np.maximum.accumulate(L[h, od] + np.interp(np.arange(M - 1), pos, d))
    L[:, site] = xl; S[:, site] = xr - xl
    F = [np.zeros((H, nx)) for _ in range(4)]; wall = np.full((H, nx), 9.); own = np.zeros((H, nx), int); wob = 1.1 * fbm((H, nx), (6, 32), 3, 3)
    Xb = X[None] + wob * sm(2, 10, Y)[:, None] * sm(5, 14, np.abs(X - 1))[None]
    for h in range(H):
        e = np.sort(np.concatenate([L[h], L[h] + P, L[h] - P])); x = Xb[h]; order = np.argsort(np.concatenate([L[h], L[h] + P, L[h] - P]), kind='stable'); live = np.concatenate([S[h]] * 3)[order] > .05; ee = e[live]; oo = (np.arange(3 * M) % M)[order][live]
        j = np.searchsorted(ee, x) - 1; own[h] = oo[j]; wall[h] = np.minimum(x - ee[j], ee[np.minimum(j + 1, len(ee) - 1)] - x)
    # (a wall that runs aslant is nearer than it looks along the row)
    gy, gx = np.gradient(gaussian_filter(wall, 1.2)); wall = wall / np.sqrt(1 + np.clip((gy * (H / D)) ** 2 / np.maximum((gx * nx / P) ** 2, .25), 0, 4)); dep = Y[:, None] + 0 * wall
    kf = np.array([c['kind'] for c in C])[own]; cr = np.array([c['r'] for c in C])[own]; nuc = np.full((H, nx), -4.)
    for k, c in enumerate(C):
        h = int(c['yn'] / D * H); w = S[h, k]; cx = L[h, k] + w / 2 - np.interp(c['yn'], Y, np.zeros(H)); 
        if w < 2.6: continue
        rx = min(.42 * w, 3.1) if c['kind'] != 1 else min(.44 * w, 2.7); ry = {0: 4.6, 1: 2.7, 2: 4.4, 3: 3.0, 4: 3.8}[c['kind']] * (.88 + .24 * c['r']); a = .16 * c['lean']
        dx = (Xb - cx + P / 2) % P - P / 2; dy = dep - c['yn']; m_ = (np.abs(dx) < 7) & (np.abs(dy) < 9); u_, v_ = dx * np.cos(a) + dy * np.sin(a), dy * np.cos(a) - dx * np.sin(a); q_ = np.sqrt((u_ / rx) ** 2 + (v_ / ry) ** 2); d_ = (1 - q_) * min(rx, ry) * np.where(q_ > .3, 1, 1); nuc = np.where(m_ & (own == k), np.maximum(nuc, d_), nuc)
    # what fills it: rows of short rods (mitochondria) under the surface, a pale coil over the nucleus, fine streaks along the cell, and in a goblet its drops
    q = np.random.default_rng(5); fill = .5 + .09 * fbm((H, nx), (10, 128), 40, 3) + .05 * fbm((H, nx), (3, 256), 44, 2); up = np.zeros((H, nx))
    def spots(num, y0, y1, rad, long, keep, seed, lift):
        q = np.random.default_rng(seed); 
        for _ in range(num):
            x, y = q.uniform(0, nx), q.uniform(y0, y1) / D * H; kk = own[int(y) % H, int(x) % nx]
            if not keep(kf[int(y) % H, int(x) % nx], nuc[int(y) % H, int(x) % nx], q): continue
            rr = q.uniform(*rad) * 8; l = q.uniform(*long) * 8; a = q.normal(0, .35); R = int(rr + l + 2); yy, xx = np.mgrid[-R:R + 1, -R:R + 1]; u_, v_ = xx * np.cos(a) + yy * np.sin(a), yy * np.cos(a) - xx * np.sin(a); d_ = np.hypot(u_, np.maximum(np.abs(v_) - l, 0)) / rr
            iy = int(y) + yy; ix = (int(x) + xx) % nx; ok = (iy >= 0) & (iy < H); iy, ix, d_ = iy[ok], ix[ok], d_[ok]; ok = (own[iy, ix] == kk) & (wall[iy, ix] > .18) & (nuc[iy, ix] < -.1); iy, ix, d_ = iy[ok], ix[ok], d_[ok]; v = np.sqrt(np.clip(1 - d_ * d_, 0, 1)); up[iy, ix] = np.maximum(up[iy, ix], lift * v)
    spots(9000, 1.6, 11, (.17, .26), (.3, 1.0), lambda k, u, q: k in (0, 2) and u < -.3, 6, .30)
    spots(5200, 9, 44, (.16, .24), (.2, .8), lambda k, u, q: k != 1 and u < -.3, 7, .24)
    spots(26000, .3, 25, (.38, .66), (0, .02), lambda k, u, q: k == 1 and u < -.2, 8, .5)
    fill = fill + up; fill = fill - .30 * np.exp(-((dep - .55) / .22) ** 2) * (kf == 0)   # (the feet of the hairs: a fine dark line under the surface)
    G = sm(-1.2, .9, np.where(kf == 1, 1., -1.) * np.minimum(wall, 1.2)) * (1 - sm(20, 27, dep)); type_ = np.where(kf == 1, .5 + .5 * G, .5 - .12 * (kf >= 3) - .16 * (cr - .5))
    save('face', [np.clip(wall / 2, 0, 1), np.clip(.5 + nuc / 4, 0, 1), np.clip(fill, 0, 1), type_], lossless=False, q=87)
    own.astype(np.int16).tofile(os.path.join(out, 'own.i16')); meta['faceDeep'] = D

# ================================================================ under it ==
# loose tissue: wavy bundles, thin-walled vessels, slime glands with their ducts; colours as living, wet tissue has them, not a stain's. Repeats both ways
if 'tissue' in only:
    TX, TY, w, h = 1024., 512., 1536, 768; px = w / TX; q = np.random.default_rng(1234); yy, xx = np.mgrid[0:h, 0:w] / px
    wx = 26 * fbm((h, w), (3, 6), 50, 3); wy = 20 * fbm((h, w), (3, 6), 60, 3)
    def tilewarp(a, dx, dy): return map_coordinates(a, [np.mod((yy + dy) * px, h), np.mod((xx + dx) * px, w)], order=1, mode='grid-wrap')
    fib = sum(a * np.abs(noise((h, w), (cy, cx), s)) for a, cy, cx, s in ((.5, 48, 14, 1), (.35, 96, 30, 2), (.28, 170, 60, 3))); fib = tilewarp(fib, 1.6 * wx, 1.8 * wy); fib = 1 - fib / fib.max(); fib = fib ** 2.2
    cross = np.abs(noise((h, w), (60, 90), 9)); cross = tilewarp(1 - cross / cross.max(), wx, wy) ** 5
    gap = sm(.05, .55, tilewarp(fbm((h, w), (20, 30), 77, 3), wx, wy))
    lin = lambda s: np.array([int(s[k:k + 2], 16) / 255 for k in (1, 3, 5)]) ** 2.2
    col = np.zeros((h, w, 3)) + lin('#c98d7c'); H_ = .45 + .30 * fib + .12 * cross - .22 * gap
    mixin = lambda c, k: (col * (1 - k[..., None]) + np.array(c) * k[..., None])
    col = mixin(lin('#e6b9a4'), np.clip(.85 * fib + .5 * cross, 0, 1)); col = mixin(lin('#9a5a50'), .75 * gap * (1 - .7 * fib))
    def dd(cx, cy): return (xx - cx + TX / 2) % TX - TX / 2, (yy - cy + TY / 2) % TY - TY / 2
    # cells of the tissue: small dark spindles along the bundles
    for _ in range(1500):
        cx, cy = q.uniform(0, TX), q.uniform(0, TY); R = 8; x0, y0 = int(cx * px), int(cy * px); iy, ix = np.mgrid[y0 - R:y0 + R + 1, x0 - R:x0 + R + 1]; a = q.normal(0, .5) + .25 * np.sin(cx * .02); u_, v_ = (ix / px - cx) * np.cos(a) + (iy / px - cy) * np.sin(a), (iy / px - cy) * np.cos(a) - (ix / px - cx) * np.sin(a); k = np.clip(1.6 * (1 - np.hypot(u_ / 4.6, v_ / 1.5)), 0, 1) * .6; iy %= h; ix %= w
        col[iy, ix] = col[iy, ix] * (1 - k[..., None]) + lin('#8d5a62') * k[..., None]; H_[iy, ix] += .10 * k
    taken = []
    def free(cx, cy, R):
        return all(np.hypot((cx - a + TX / 2) % TX - TX / 2, (cy - b + TY / 2) % TY - TY / 2) > R + r_ + 6 for a, b, r_ in taken)
    # slime glands: bunches of small round sacs, each a ring of pale wedge cells round a narrow middle
    for gx_, gy_, gr in ((150, 235, 88), (420, 330, 74), (700, 215, 96), (905, 345, 70), (560, 130, 44)):
        lob, tries = [], 0; taken.append((gx_, gy_, gr))
        while tries < 2600:
            a, R = q.uniform(0, TAU), gr * np.sqrt(q.uniform()); x_, y_, s_ = gx_ + 1.25 * R * np.cos(a), gy_ + .8 * R * np.sin(a), q.uniform(15, 25) * (1 if tries < 900 else .72)
            if all(np.hypot(x_ - b[0], y_ - b[1]) > .86 * (s_ + b[2]) for b in lob): lob.append((x_, y_, s_, q.uniform(0, 9), q.uniform(.10, .30), q.uniform(-.25, .25))); 
            tries += 1
        for x_, y_, s_, ph, lum, el in lob:
            dx, dy = dd(x_, y_); d = np.hypot(dx * (1 + el), dy * (1 - el)); an = np.arctan2(dy, dx); rr = s_ * (1 + .07 * np.sin(3 * an + ph) + .04 * np.sin(5 * an + 2 * ph)); t = d / rr; m_ = t < 1.08
            if not m_.any(): continue
            nc = max(7, int(s_ * .62)); wd = np.abs(np.sin((an * nc + 3 * np.sin(2 * an + ph)) / 2)); body = sm(1.04, .97, t); lumen = sm(lum + .07, lum, t); ring = np.exp(-((t - 1.0) / .05) ** 2); seam = sm(.28, .05, wd) * sm(lum, lum + .15, t) * body
            ccol = lin('#f0cdb6') * (1 - .22 * sm(.55, .95, t))[..., None] ; col = np.where(m_[..., None], col * (1 - body[..., None]) + ccol * body[..., None], col); col = np.where(m_[..., None], col * (1 - .42 * (seam + .8 * ring)[..., None]), col); nu = np.exp(-((t - .84) / .075) ** 2) * sm(.45, .85, wd) * body; col = np.where(m_[..., None], col * (1 - .72 * nu[..., None]) + lin('#8a5663') * .72 * nu[..., None], col); col = np.where(m_[..., None], col * (1 - .80 * lumen[..., None]) + lin('#7b3f3c') * .80 * lumen[..., None], col)
            H_ = np.where(m_, H_ * (1 - body) + (.62 + .20 * np.sqrt(np.clip(1 - (2 * t - 1) ** 2, 0, 1)) - .3 * lumen - .10 * seam) * body, H_)
    # vessels: most cut across, some along; a wall of flat cells, dark red within
    for cx, cy, R, el, a in ((275, 70, 15, .35, .3), (330, 120, 7, .2, 1), (505, 235, 21, .30, -.2), (800, 90, 12, .5, .2), (985, 160, 18, .25, .6), (60, 400, 26, .30, .1), (600, 420, 30, .22, -.4), (760, 440, 9, .1, 0), (250, 430, 13, .4, .8), (870, 40, 6, .3, .4), (40, 95, 8, .6, -.3), (430, 45, 7, .5, .4), (655, 60, 6, .2, .4), (965, 460, 10, .2, .4), (345, 215, 6, .2, .4)):
        dx, dy = dd(cx, cy); u_, v_ = dx * np.cos(a) + dy * np.sin(a), dy * np.cos(a) - dx * np.sin(a); an = np.arctan2(v_, u_); d = np.hypot(u_ * (1 - el), v_ * (1 + el)); rr = R * (1 + .08 * np.sin(2 * an + cx) + .05 * np.sin(5 * an + cy)); w_ = 2.2 + .10 * R; t = d - rr; wallk = np.exp(-(t / w_) ** 2); ins = sm(.6, -1.2, t)
        blood = 1 + .22 * noise((h, w), (128, 256), int(cx)) + .15 * noise((h, w), (40, 80), int(cy)); col = mixin(lin('#d9a592'), .85 * wallk * (1 - ins)); col = col * (1 - ins[..., None]) + (lin('#6e1f1d') * blood[..., None]) * ins[..., None]; col = mixin(lin('#edc0a8'), .5 * np.exp(-((t - .5) / 1.3) ** 2)); H_ = H_ * (1 - ins) + ins * (.22 + .10 * (blood - 1)) + .22 * wallk * (1 - ins)
    # fine vessels that run along the cut
    for cx, cy, ln_, s in ((360, 28, 210, 1), (760, 36, 260, 2), (90, 40, 150, 3), (620, 300, 170, 4), (210, 340, 160, 5)):
        dx, dy = dd(cx, cy); c_ = 7 * np.sin(dx * .045 + s) + 4 * np.sin(dx * .11 + 2 * s); d = np.abs(dy - c_) / np.sqrt(1 + (.315 * np.cos(dx * .045 + s)) ** 2); e_ = sm(ln_ / 2, ln_ / 2 - 14, np.abs(dx)); ins = sm(3.4, 2.2, d) * e_; wl = np.exp(-((d - 3.9) / 1.0) ** 2) * e_; beads = 1 + .35 * np.sin(dx * .9 + 3 * np.sin(dx * .2)); col = mixin(lin('#e3b29d'), .7 * wl); col = col * (1 - ins[..., None]) + lin('#7a2422') * beads[..., None] * ins[..., None]; H_ = H_ * (1 - .5 * ins) + .12 * wl
    col = col * (1 + .10 * fbm((h, w), (4, 8), 90, 5))[..., None] * (1 + .10 * np.random.default_rng(8).normal(0, .5, (h, w)))[..., None]
    H_ = gaussian_filter(H_, .6, mode='wrap'); save('tissue', [np.clip(col[..., k], 0, 1) ** .5 for k in range(3)] + [.35 + .6 * np.clip(H_, 0, 1)], lossless=False, q=72); meta['tissue'] = [TX, TY]

# ================================================================ the hairs from above ==
# 24 um of lawn, every hair there, leaning one way with its neighbours: which way the light meets it (two slopes), how high it stands, and a tone of its own
if 'fur' in only:
    T, N, ss = 24., 512, 2; M_ = N * ss; k_ = M_ / T; q = np.random.default_rng(404); num = int(T * T * 6.2)
    s = 1 / np.sqrt(6.2); g = np.stack(np.meshgrid(np.arange(0, T, s), np.arange(0, T, s)), -1).reshape(-1, 2); g = (g + q.uniform(-.5, .5, g.shape) * s * .95) % T
    n1, n2, n3 = noise((256, 256), (4, 4), 1), noise((256, 256), (4, 4), 2), noise((256, 256), (9, 9), 3)
    f = lambda a, g: map_coordinates(a, [g[:, 1] / T * 256, g[:, 0] / T * 256], order=1, mode='grid-wrap')
    lean = .80 + .34 * f(n1, g) + .10 * q.normal(0, 1, len(g)); turn = .50 * f(n2, g) + .35 * f(n3, g) + .10 * q.normal(0, 1, len(g)); tall = 6.5 + .5 * f(n3, g) + .3 * q.normal(0, 1, len(g)); tone = q.uniform(0, 1, len(g))
    Z = np.full((M_, M_), -1.); NX = np.zeros((M_, M_)); NY = np.zeros((M_, M_)); TN = np.zeros((M_, M_)) + .5; R = .135 * k_; Ri = int(R + 1); dy, dx = np.mgrid[-Ri:Ri + 1, -Ri:Ri + 1]
    for (x, y), a, b, l, t in zip(g, lean, turn, tall, tone):
        for s_ in np.linspace(.30, 1, 46):
            an = a * s_ ** .7; r_ = l * s_ * np.sin(an * .8); X_, Y_, Zc = (x + r_ * np.cos(b)) * k_, (y + r_ * np.sin(b)) * k_, l * s_ * np.cos(an * .72)
            ix, iy = int(np.floor(X_)), int(np.floor(Y_)); ox, oy = dx - (X_ - ix), dy - (Y_ - iy); d2 = (ox * ox + oy * oy) / (R * R); ok = d2 < 1; zz = Zc + .135 * np.sqrt(np.clip(1 - d2, 0, 1)); jy, jx = (iy + dy) % M_, (ix + dx) % M_; ok &= zz > Z[jy, jx]
            jy, jx = jy[ok], jx[ok]; Z[jy, jx] = zz[ok]; across = ox[ok] / R * -np.sin(b) + oy[ok] / R * np.cos(b); NX[jy, jx] = across * -np.sin(b) + np.cos(b) * np.sin(an) * .5; NY[jy, jx] = across * np.cos(b) + np.sin(b) * np.sin(an) * .5; TN[jy, jx] = t
    Z = np.where(Z < 0, 2.5, Z); big = gaussian_filter(Z, 1.1 * k_, mode='wrap'); H_ = sm(-2.2, 1.3, Z - big) * .62 + .38 * sm(2.5, 6.6, Z)
    dn = lambda a: a.reshape(N, ss, N, ss).mean((1, 3)); a = [dn(v) for v in (NX, NY, H_, TN)]; a[0] -= a[0].mean(); a[1] -= a[1].mean(); print('fur: height mean', round(float(a[2].mean()), 3))
    meta['furTall'] = round(float(a[2].mean()), 4); save('fur', [.5 + .5 * np.clip(a[0], -1, 1), .5 + .5 * np.clip(a[1], -1, 1), a[2], .25 + .75 * a[3]], lossless=False, q=80); meta['fur'] = T
mf = os.path.join(out, 'meta.json'); old = json.load(open(mf)) if os.path.exists(mf) else {}; old.update(meta); json.dump(old, open(mf, 'w'))
