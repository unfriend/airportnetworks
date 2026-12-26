# What one sees through the hall's glass: the evening meadow in the Prater, drawn by rays, leaf by leaf. Trees stand where they stand (hall-park.mjs: Vienna's tree register,
# "Datenquelle: Stadt Wien - data.wien.gv.at", CC BY 4.0, by way of dive3's plan); how each has grown is our own (branches that reach for free places in a crown's outline,
# after Runions et al. 2007), the wheel is dive3's model. The trees near the glass are the house's own garden: birches. Nothing is taken from a photograph.
#   node packages/inside/src/models/hall-park.mjs <folder>;  HALL_TMP=<folder> node tools/forms/python.mjs packages/inside/src/models/hall-park.py [part ..]
import os, sys, json, time
import numpy as np
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter
from embreex import rtcore_scene as rs, mesh_construction as mc
TMP = os.environ['HALL_TMP'] + '/'; ONLY = sys.argv[1:]; FAST = float(os.environ.get('HALL_FAST', 1)); t0 = time.time()
unit = lambda a: a / np.maximum(np.linalg.norm(a, axis=-1, keepdims=True), 1e-9); say = lambda *a: print(*a, round(time.time() - t0), 's', flush=True)
def lin(h): return np.array([(lambda v: v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4)(int(h[i:i + 2], 16) / 255) for i in (1, 3, 5)])
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1))
# the hall's sun: a summer evening in Vienna, about twenty to seven: bearing 274, 12.5 degrees up, so behind the left shoulder of one who looks to 47. From above (above()) it
# is the sun All the way in 3 was painted with, bearing 270, 22 degrees up: one looks from that picture into this one there, and never sees both suns at once
def sun_at(az, el): az, el = np.radians(az), np.radians(el); return np.array([np.sin(az) * np.cos(el), np.sin(el), -np.cos(az) * np.cos(el)])
SUN = sun_at(-132.9, 12.5); SUNC = np.array([1.0, .64, .32]) * 4.4
EYE = np.array([0., 1.45, 2.]); FLOOR = -.15   # (where the pictures are taken from; the meadow lies a step under the hall's floor)

# -- the picture's width: 3072 dots for 240 degrees, finest straight ahead (hall.js and hall-place.py have the same lines)
def warp(a): a = np.asarray(a, float); s = np.abs(a); q = np.where(s < 40, s * 19, 760 + (s - 40) * 11); q = np.where((a < 0) & (s > 80), 1200 + (s - 80) * 7.9, q); return 1810 + np.sign(a) * q
_a = np.linspace(-156, 84, 24001); _u = warp(_a); W = 3072
az = lambda u: np.interp(u, _u, _a)

# ============================================================ how a tree grows ==
def noise(p, seed, k=1.):   # a soft field of numbers, -1 to 1
    r = np.random.default_rng(seed); d = unit(r.normal(size=(10, 3))); f = k * (.6 + 1.5 * r.random(10)); h = r.random(10) * 6.283; return sum(np.sin(p @ d[i] * f[i] + h[i]) for i in range(10)) / 4.5
FORM = dict(shrub=(3.2, 2.3, .02, .40, 1.8, 1.0), lime=(20, 6.6, .11, .40, 1.9, 1.5), chestnut=(18, 7.8, .11, .40, 2.3, 1.7), poplar=(24, 6.2, .12, .40, 1.5, 1.4), pine=(19, 5.2, .45, .72, 1.6, 1.5), spruce=(19, 3.5, .06, .12, 1.0, 1.0), birch=(10.5, 2.6, .18, .44, 1.25, 1.2), column=(24, 2.8, .06, .3, 1.5, 1.4))   # height, half width, where the crown begins and is widest (shares), how full above and below
def grow(kind, seed, level):   # level 0 the garden's, 1 the wood's edge, 2 far off
    r = np.random.default_rng(seed); H, R, y0, ym, top, low = FORM[kind]; N = (3000, 2400, 800, 260)[level]; step = (.17, .36, .8, 1.5)[level]; N, step = (420, .22) if kind == 'shrub' else (N, step)
    t = y0 + (1 - y0) * r.random(N * 5); a = r.random(N * 5) * 6.283; cone = kind == 'spruce'
    up, dn = np.clip((t - ym) / (1 - ym), 0, 1), np.clip((ym - t) / (ym - y0), 0, 1); prof = (1 - t) / (1 - ym) * (.72 + .28 * (t * 17 % 1)) if cone else np.where(t > ym, 1 - up ** top, 1 - dn ** low) ** .62
    q = r.random(N * 5) ** (.6 if cone else .4); lob = 1 + .22 * np.sin(a * 3 + seed) * np.sin(t * 9 + seed * 2) + .13 * np.sin(a * 5 - seed * 3 + t * 14); P = np.stack([np.cos(a) * q * R * prof * lob, t * H, np.sin(a) * q * R * prof * lob], 1)
    A = P[(noise(P, seed + 5, 9 / H) > -.28 - .35 * (q > .8)) & (prof > 0)][:N]
    lean = r.normal(size=2) * .02; n0 = max(1, int(y0 * H * .9 / step)); i = np.arange(n0 + 1); X = np.stack([lean[0] * i * step + .03 * np.sin(i * .7 + seed) * (i > 0), i * step, lean[1] * i * step + .03 * np.cos(i * .6) * (i > 0)], 1).astype(float); par = [-1] + list(range(n0))
    if kind in ('spruce', 'pine', 'birch', 'column'):   # one stem to the top
        m = int((H * .97 - X[-1, 1]) / step); k = np.arange(1, m + 1); s = np.stack([X[-1, 0] + .05 * np.sin(k * .5 + seed), X[-1, 1] + step * k, X[-1, 2] + .05 * np.cos(k * .4 + seed)], 1); par += list(range(len(X) - 1, len(X) - 1 + m)); X = np.concatenate([X, s])
    di, dk, rise = 9 * step + .8, 1.9 * step, np.array([0, .34 if kind == 'birch' else .22, 0])
    for it in range(150):
        if not len(A): break
        d, j = cKDTree(X).query(A); near = d < (di if it else 1e9); D = np.zeros_like(X); c = np.zeros(len(X)); np.add.at(D, j[near], (A[near] - X[j[near]]) / np.maximum(d[near], 1e-6)[:, None]); np.add.at(c, j[near], 1); g = np.flatnonzero(c)
        if not len(g): break
        new = X[g] + step * unit(D[g] / c[g][:, None] + rise + .22 * r.normal(size=(len(g), 3))); par += list(g); X = np.concatenate([X, new]); d2, _ = cKDTree(new).query(A); A = A[d2 > dk]
    par = np.array(par); n = len(X); tip = (.006, .014, .03, .06)[level]; rp = np.zeros(n)
    for i in range(n - 1, 0, -1): rp[i] = rp[i] or tip ** 2.25; rp[par[i]] += rp[i]
    rad = rp ** (1 / 2.25); rad[:n0 + 1] = np.maximum(rad[:n0 + 1], rad[n0]) * (1 + .5 * np.exp(-np.arange(n0 + 1) * step / .35))
    j = np.flatnonzero(rad > (.007, .022, .06, .15)[level]); j = j[j > 0]; k = 4 if level else 6; a, b = X[par[j]], X[j]; T = unit(b - a); e = unit(np.cross(T, [.3, .1, 1.])); f = np.cross(T, e); q = np.arange(k) / k * 6.283
    ring = lambda c, w: c[:, None] + w[:, None, None] * (np.cos(q)[None, :, None] * e[:, None] + np.sin(q)[None, :, None] * f[:, None]); v = np.concatenate([ring(a, np.minimum(rad[par[j]], rad[j] * 1.35)), ring(b, rad[j])], 1).reshape(-1, 3); o = np.arange(len(j))[:, None] * 2 * k; s = np.arange(k); s2 = (s + 1) % k
    bf = np.concatenate([np.stack([o + s, o + s2, o + k + s2], -1).reshape(-1, 3), np.stack([o + s, o + k + s2, o + k + s], -1).reshape(-1, 3)])
    # leaves about the thin twigs: tufts, not an even cloud; each looks up and outwards, a birch's hang
    per, size, spread = {('birch', 0): (34, .033, .15), ('lime', 1): (30, .095, .34), ('chestnut', 1): (26, .125, .38), ('poplar', 1): (30, .08, .36), ('pine', 1): (44, .06, .24), ('spruce', 1): (34, .07, .24), ('column', 1): (28, .08, .30), ('shrub', 1): (26, .07, .20), ('shrub', 2): (18, .11, .24)}.get((kind, level), (30, .21, .66) if level == 2 else (24, .44, 1.2))
    g = np.flatnonzero((rad < (.012, .034, .09, .2)[level]) & (X[:, 1] > y0 * H * .85)); m = len(g) * per; c = np.repeat(X[g], per, 0) + r.normal(size=(m, 3)) * spread * np.array([1, .75, 1]); c[:, 1] -= np.abs(r.normal(size=m)) * .30 if kind == 'birch' else .1 * spread
    out = c - np.array([0, H * .45, 0]); nl = unit(unit(out) * .55 + np.array([0, .62, 0]) + .62 * r.normal(size=(m, 3))); w = size * (.7 + .6 * r.random(m))[:, None]; e = unit(np.cross(nl, r.normal(size=(m, 3)))); f = np.cross(nl, e); lv = np.stack([c - e * w, c - f * w * .62, c + e * w, c + f * w * .62], 1).reshape(-1, 3); o = np.arange(m)[:, None] * 4; lf = np.concatenate([o + [0, 1, 2], o + [0, 2, 3]])
    tone = np.repeat(r.random(len(g)), per) * .5 + r.random(m) * .5
    return dict(v=np.concatenate([v, lv]).astype(np.float32), f=np.concatenate([bf, lf + len(v)]).astype(np.int32), leaf=np.concatenate([np.zeros(len(bf), bool), np.ones(len(lf), bool)]), tone=np.concatenate([np.full(len(bf), .5), tone, tone]).astype(np.float32))

LEAF = dict(shrub='#5f7541', lime='#6f8442', chestnut='#546f3b', poplar='#7f8f55', pine='#566d50', spruce='#425a45', birch='#879655', column='#6c7f4c'); BARK = dict(shrub='#6d6050', lime='#7d6f5f', chestnut='#75675a', poplar='#8d8678', pine='#a0714f', spruce='#6e5a4b', birch='#dcd8ce', column='#7d6f5f')
cache = {}
def one(kind, seed, level):
    k = (kind, seed, level)
    if k not in cache: cache[k] = grow(*k); say(k, len(cache[k]['f']), 'triangles')
    return cache[k]
def plant(L, level):   # [{x, z, kind, s, tall, yaw, tone, red, seed}] -> one mesh: v, f, colour, leaf
    V, F, C, Lf, no = [], [], [], [], 0
    for t in L:
        m = one(t['kind'], t['seed'], level); c, s = np.cos(t['yaw']), np.sin(t['yaw']); v = m['v'] * np.array([t['s'], t['s'] * t['tall'], t['s']], np.float32); V.append(np.stack([v[:, 0] * c + v[:, 2] * s + t['x'], v[:, 1] + FLOOR, v[:, 2] * c - v[:, 0] * s + t['z']], 1)); F.append(m['f'] + no); no += len(v)
        g = lin('#8a5a4a') if t.get('red') else lin(LEAF[t['kind']]); w = t['tone'] - .5; col = np.where(m['leaf'][:, None], g * (.62 + .60 * m['tone'][:, None]) * (1 + .22 * w) * np.array([1 + .35 * w, 1, 1 - .3 * w]), lin(BARK[t['kind']])); C.append(col.astype(np.float32)); Lf.append(m['leaf'])
    return np.concatenate(V).astype(np.float32), np.concatenate(F), np.concatenate(C), np.concatenate(Lf)

# ============================================================ light, and looking ==
def fbm(x, y, seed, n=5):
    r = np.random.default_rng(seed); s, k, o = 0, 0, 1.
    for g in [r.random((64, 64)) for _ in range(n)]:
        a, b = x * o, y * o; i, j = np.floor(a).astype(int), np.floor(b).astype(int); u, w = a - i, b - j; u = u * u * (3 - 2 * u); w = w * w * (3 - 2 * w); q = lambda p, v: g[p % 64, v % 64]; s = s + ((q(i, j) * (1 - u) + q(i + 1, j) * u) * (1 - w) + (q(i, j + 1) * (1 - u) + q(i + 1, j + 1) * u) * w) / o; k += 1 / o; o *= 2.03
    return s / k
SKY = np.array([(0, 1.30, .95, .58), (.035, 1.22, .97, .66), (.09, 1.10, .94, .76), (.17, .82, .84, .90), (.30, .48, .64, .90), (.55, .27, .45, .74), (1, .14, .28, .52)])
def sky(d, clouds=True):   # a clear evening sky away from the sun: warm cream at the land's edge, clean soft blue above it, a little high thin cloud lit from below
    y = np.clip(d[:, 1], 0, 1); s = np.clip(d @ SUN, -1, 1)[:, None]; k = np.sqrt(y); c = np.stack([np.interp(k, np.sqrt(SKY[:, 0]), SKY[:, i]) for i in (1, 2, 3)], 1)
    c = c + np.array([1.5, .95, .45]) * (.35 * np.exp((s - 1) * 6) + 1.2 * np.exp((s - 1) * 60))
    if clouds:   # (ice threads high up, drawn out one way by the wind, combed by a slower swell)
        q = d / np.maximum(d[:, 1:2] + .05, .06); x, z = q[:, 0], q[:, 2]; u, w = .82 * x + .57 * z, -.57 * x + .82 * z; w = w + .9 * (fbm(u * .11 + 3, w * .16, 3, 4) - .5) + .25 * (fbm(u * .5, w * .7, 5, 4) - .5)
        big = fbm(u * .075 + 5.3, w * .20 + 2, 21, 4); fine = fbm(u * .30, w * 1.9 + 7, 24, 6); f = sm(.36, .64, big) * (.22 + .78 * sm(.36, .66, fine)); m = (f * sm(.05, .16, y) * .85)[:, None]; lit = (.55 + .45 * sm(.3, .8, fine))[:, None]; c = c * (1 - m) + m * (np.array([.74, .76, .80]) * (1 - lit) + np.array([1.42, 1.12, .80]) * lit)
    return c
AIR = np.array([.66, .67, .66])
# (each row of trees a little paler and cooler than the one before it)
def haze(c, t, d): k = (1 - np.exp(-np.maximum(np.asarray(t) - 45, 0) / 430.))[:, None]; return c * (1 - k) + AIR * k
class World:
    def __init__(s, *M):
        no = np.cumsum([0] + [len(m[0]) for m in M[:-1]]); s.v = np.concatenate([m[0] for m in M]); s.f = np.concatenate([m[1] + n for m, n in zip(M, no)]); s.col = np.concatenate([m[2] for m in M]); s.leaf = np.concatenate([m[3] for m in M]); s.own = len(M[0][1]); s.sc = rs.EmbreeScene(); s.m = mc.TriangleMesh(s.sc, s.v[s.f]); say(len(s.f), 'triangles in rays')
    def hit(s, o, d): return s.sc.run(o.astype(np.float32), d.astype(np.float32), output=1)
    def dark(s, o, d): return s.sc.run(o.astype(np.float32), d.astype(np.float32), query='OCCLUDED') >= 0
    def sun(s, q, r, w=.006):   # is the sun seen from q? The hall stands there too, a box with its brow
        d = unit(SUN + w * r.normal(size=(len(q), 3))); a = np.array([-16.4, FLOOR, -16.4]); b = np.array([16.4, 7.5, 18.4]); t1, t2 = (a - q) / d, (b - q) / d; n, f = np.minimum(t1, t2).max(1), np.maximum(t1, t2).min(1); return ~s.dark(q + SUN * .02, d) & ~((f > n) & (f > 0))
    def shade(s, o, d, r):   # -> colour, distance, which triangle (-1 none)
        h = s.hit(o, d); i = h['primID']; g = np.flatnonzero(i >= 0); c = np.zeros((len(o), 3)); t = np.where(i >= 0, h['tfar'], 1e9)
        if len(g):
            p = o[g] + d[g] * t[g][:, None]; n = unit(h['Ng'][g].astype(float)); n = np.where((n * d[g]).sum(1)[:, None] > 0, -n, n); k = i[g]; lf = s.leaf[k][:, None]; alb = s.col[k]; q = p + n * .004; ns = (n @ SUN)[:, None]; v = s.sun(q, r)
            front = np.clip(ns, 0, 1) * alb; thru = np.clip(-ns, 0, 1) * alb * np.array([.95, 1.05, .45]) * lf; e = unit(n + unit(r.normal(size=(len(g), 3)))); far = s.hit(q, e); m = far['primID']; free = (m < 0)[:, None]; dn = e[:, 1:2] < 0
            amb = .80 * np.where(free & ~dn, sky(e, False) * [.80, .95, 1.18], np.where(free, np.array([.10, .115, .045]), s.col[np.maximum(m, 0)] * .30 * sm(0, 3, far['tfar'])[:, None])); gl = .05 * np.clip((n * unit(SUN - d[g])).sum(1), 0, 1)[:, None] ** 24 * lf; c[g] = haze((front + thru + gl) * SUNC * v[:, None] + alb * amb, t[g], d[g])
        return c, t, i
curve = lambda c: (lambda q: c * (q + .5) / (c * (q + 1.7) + .06))(6.2 * np.maximum(c, 0))
def view(name, c, a=None, back=(.6, .6, .62)):   # a picture to look at
    from PIL import Image
    if a is not None: c = c * a[..., None] + np.array(back) * (1 - a[..., None])
    Image.fromarray((np.clip(curve(c), 0, 1) * 255).astype(np.uint8)).save(TMP + name + '.png')

J = json.load(open(TMP + 'park.json')); KIND = dict(a='chestnut', b='lime', c='poplar', d='pine', e='spruce', f='column', shrub='chestnut')
glade = lambda x, z: (lambda u, v: -10 < u < 135 and v < 13)((x + 16.2) * -.7325 + (z - 15) * .6807, abs((x + 16.2) * .6807 + (z - 15) * .7325))   # (ours: the register's trees that would keep this evening's sun off the figures are left out)
TREES = [dict(x=t['x'], z=t['z'], kind=KIND[t['k']], s=t['s'], tall=1 + t['tall'], yaw=t['yaw'], tone=t['tone'], red=t['red'], seed=1 + i % 3, d=np.hypot(t['x'], t['z'] - 2), a=np.degrees(np.arctan2(t['x'], -(t['z'] - 2)))) for i, t in enumerate(J['trees']) if not glade(t['x'], t['z'])]
# the garden: birches, two by two and one alone, off the middle so that nobody's head stands before a stem
GARDEN = [dict(x=x, z=z, kind='birch', s=s, tall=h, yaw=y, tone=c, seed=q) for x, z, s, h, y, c, q in ((13.2, -25.5, 1.06, 1.0, .4, .5, 1), (16.4, -28.4, .92, 1.04, 2.2, .7, 2), (-17.8, -30.5, 1.0, 1.02, 4.0, .4, 3), (-24.6, -23.0, .9, .98, 1.1, .6, 1), (8.4, -41.0, .9, 1.0, 5.2, .55, 2), (-31, -8, 1.0, 1.0, 3.0, .5, 2), (-29.5, 8.5, .95, 1.02, .8, .6, 3))]

# what grows under and before the wood; and the house's own planting along its terrace: drifts of feather grass, knee high
_r = np.random.default_rng(12); BUSH = [dict(x=t['x'] + a, z=t['z'] + b, kind='shrub', s=c, tall=h, yaw=y, tone=n, seed=1 + i % 3) for i, t in enumerate(TREES) if 80 < t['d'] < 205 and -162 < t['a'] < 92 for a, b, c, h, y, n in [(_r.normal() * 5, 2 + _r.normal() * 5, .55 + .6 * _r.random(), .8 + .5 * _r.random(), 6 * _r.random(), _r.random()) for _ in range(3)] if np.hypot(t['x'] + a + 30.6, t['z'] + b + 146) > 30 and abs(t['x'] + a + 14) > 6]
def grass():
    r = np.random.default_rng(31); V, F, C, no = [], [], [], 0; green, gold, pale = lin('#6f7a46'), lin('#a8905c'), lin('#cdb98a'); t = np.linspace(0, 1, 5); m = 34
    for cx, cz, w, d, n in ((-13.5, -18.6, 5.2, 1.3, 210), (11.0, -18.4, 4.6, 1.2, 190), (-24, -19.5, 4, 1.6, 120), (22, -19.6, 5, 1.8, 170), (-5.4, -17.7, 1.6, .6, 40)):
        a, q = r.random(n) * 6.283, np.sqrt(r.random(n)); X, Z = cx + w * q * np.cos(a), cz + d * q * np.sin(a); H = (.42 + .30 * r.random(n)) * (1.1 - .45 * q)
        for x, z, h in zip(X, Z, H):
            b = r.random(m) * 6.283; hh = h * (.6 + .5 * r.random(m)); ln = (.10 + .34 * r.random(m)) * hh; dx, dz = np.cos(b), np.sin(b); px, pz = x + .05 * r.normal(size=m), z + .05 * r.normal(size=m); c = np.stack([px[:, None] + np.outer(dx * ln, t ** 2.2) + .05 * h * t ** 2, FLOOR + np.outer(hh, t - .16 * t ** 3), pz[:, None] + np.outer(dz * ln, t ** 2.2) - .05 * h * t ** 2], -1); e = np.stack([-dz, 0 * dx, dx], 1)[:, None] * (.0045 * np.array([1, 1, .9, 1.5, .5]))[None, :, None]
            v = np.stack([c - e, c + e], 2).reshape(-1, 3); o = (np.arange(m)[:, None] * 10 + np.arange(4) * 2).reshape(-1, 1); V.append(v); F.append(np.concatenate([o + [0, 1, 3], o + [0, 3, 2]]) + no); no += len(v); u = r.random(m)[:, None]; g = green * (1 - u) + gold * u; C.append(np.tile(np.stack([g * .7, g, g * 1.05, pale * (.7 + .4 * u)], 1).reshape(-1, 3), (2, 1)))
    F = np.concatenate(F); return np.concatenate(V).astype(np.float32), F, np.concatenate(C).astype(np.float32), np.ones(len(F), bool)
def join(*M): no = np.cumsum([0] + [len(m[0]) for m in M[:-1]]); return np.concatenate([m[0] for m in M]), np.concatenate([m[1] + n for m, n in zip(M, no)]), np.concatenate([m[2] for m in M]), np.concatenate([m[3] for m in M])
def look(world, vtop, vlow, H, ss=4, seed=1):   # one layer round EYE; a row is a slope (up over along), from vtop down to vlow
    w, h = W, H; r = np.random.default_rng(seed); C = np.zeros((h, w, 3)); A = np.zeros((h, w)); n = max(1, int(ss * ss * FAST))
    for k in range(n):
        jx, jy = r.random(2) if n < ss * ss else ((k % ss + r.random()) / ss, (k // ss + r.random()) / ss); u = az(np.arange(w) + jx); y = vtop + (vlow - vtop) * (np.arange(h) + jy) / h; a, y = np.meshgrid(np.radians(u), y); d = unit(np.stack([np.sin(a), y, -np.cos(a)], -1).reshape(-1, 3)); o = np.repeat(EYE[None], len(d), 0)
        for b in range(0, len(d), 400000): s = slice(b, b + 400000); c, t, i = world.shade(o[s], d[s], r); m = (i >= 0) & (i < world.own); yy, xx = np.divmod(np.arange(len(d))[s], w); C[yy[m], xx[m]] += c[m]; A[yy[m], xx[m]] += 1
    return C / n, A / n
def fill(C, A):   # colour carried out under the edge, so that a softer copy of the picture has no dark rim
    k = A > .02; acc = np.where(k[..., None], C / np.maximum(A, 1e-6)[..., None], 0); w = k.astype(float); src = acc.copy(); aw = w.copy()
    for s in (1, 2, 4, 9, 20, 60): g = gaussian_filter(w, s); q = gaussian_filter(src, (s, s, 0)) / np.maximum(g, 1e-6)[..., None]; need = (aw < .5) & (g > 1e-3); acc[need] = q[need]; aw[need] = 1
    acc[aw < .5] = src[k].mean(0) if k.any() else 0; return acc
def keep(name, C, A): C = fill(C, A); np.savez_compressed(TMP + name + '.npz', c=C.astype(np.float32), a=A.astype(np.float32)); view(name, C, A); say(name)

def meadow(p, r, W1, sun=True):   # the lawn's light at points on it: mown some weeks ago, worn where people walk, longer grass in drifts, a gravel path from the house to the wheel
    x, z = p[:, 0], p[:, 2]; a, b, c = fbm(x / 21, z / 21, 5), fbm(x / 5.5, z / 5.5, 6), fbm(x * .9, z * .9, 7, 3); k = np.clip(.5 + 1.5 * (a - .5) + .9 * (b - .5), 0, 1)[:, None]; g = lin('#5d6e3a') * (1 - k) + lin('#87824e') * k; g = g * (.60 + .80 * c[:, None]) * (.85 + .3 * r.random((len(p), 1)))
    s = np.clip(-(z + 16) / 112, 0, 1.2); px = 1.5 - 17 * s - 11 * np.sin(s * 3.3) * (1 - s * .4) + 1.2 * (a - .5); w = np.abs(x - px) - 1.25; e = sm(.45, -.25, w + .7 * (b - .5) + .3 * (c - .5))[:, None] * (z < -16)[:, None]; worn = sm(2.6, 0, w)[:, None] * .35; g = g * (1 - worn) + lin('#8f8558') * worn; alb = g * (1 - e) + lin('#b3a68c') * (.86 + .28 * c[:, None]) * e
    q = p + np.array([0, .06, 0]); v = np.zeros(len(p)); n = 3
    for i in range(n): v += W1.sun(q, r, .008) / n
    d = unit(np.array([0, 1, 0]) + unit(r.normal(size=(len(p), 3)))); f = W1.hit(q, d); free = (f['primID'] < 0)[:, None]; amb = np.where(free, sky(d, False), np.array([.035, .045, .012])); up = .30 * e + .46 * (1 - e) * (.75 + .5 * c[:, None]); return alb * (SUNC * v[:, None] * up + amb * [1.30, 1.55, 1.75])
near = lambda a, b: [t for t in TREES if a <= t['d'] < b and -162 < t['a'] < 92]
WOODY = lambda: near(28, 106)
def wood(): w = World(plant(WOODY() + [b for b in BUSH if np.hypot(b['x'], b['z'] - 2) < 106], 1)); C, A = look(w, .245, -.022, 224); keep('wood', C, A)
def far():
    w = World(plant(near(106, 205) + [b for b in BUSH if np.hypot(b['x'], b['z'] - 2) >= 106], 2), plant(near(205, 460), 3)); H = 352; r = np.random.default_rng(3); C = np.zeros((H, W, 3)); n = max(2, int(16 * FAST)); v0, v1 = .40, -.022
    for k in range(n):
        u = az(np.arange(W) + r.random()); a, y = np.meshgrid(np.radians(u), v0 + (v1 - v0) * (np.arange(H) + r.random()) / H); d = unit(np.stack([np.sin(a), y, -np.cos(a)], -1).reshape(-1, 3)); o = np.repeat(EYE[None], len(d), 0); c, t, i = w.shade(o, d, r); m = i < 0; c[m] = sky(d[m]); g = np.flatnonzero(m & (d[:, 1] < -.004)); p = o[g] + d[g] * ((FLOOR - EYE[1]) / d[g, 1])[:, None]
        if len(g): L = np.linalg.norm(p - o[g], axis=1); c[g] = haze(meadow(p, r, w), L, d[g])
        C += c.reshape(H, W, 3)
    np.savez_compressed(TMP + 'far.npz', c=(C / n).astype(np.float32)); view('far', C / n); say('far')
def ground():   # the same eye's picture of the lawn alone, from 11 m to 125 m; a row is a slope, spaced by its square root so that near and far are as fine
    w = World(plant(WOODY() + GARDEN + BUSH, 1), plant(near(106, 150), 2), grass()); H = 144; r = np.random.default_rng(4); C = np.zeros((H, W, 3)); n = max(2, int(16 * FAST))
    for k in range(n):
        u = az(np.arange(W) + r.random()); a, y = np.meshgrid(np.radians(u), GV((np.arange(H) + r.random()) / H)); d = unit(np.stack([np.sin(a), y, -np.cos(a)], -1).reshape(-1, 3)); L = (FLOOR - EYE[1]) / d[:, 1]; C += haze(meadow(EYE + d * L[:, None], r, w), L, d).reshape(H, W, 3)
    np.savez_compressed(TMP + 'ground.npz', c=(C / n).astype(np.float32)); view('ground', C / n); say('ground')
def above():   # the lawn from straight above, 140 m by 140, the hall's own long shadow on it; the crowns are left to whoever draws the park
    global SUN; was, SUN = SUN, sun_at(-137, 22); w = World(plant(WOODY() + GARDEN, 1), plant(near(106, 150), 2)); n, r, C = 320, np.random.default_rng(6), 0; k = max(2, int(16 * FAST))
    for i in range(k): u, v = np.meshgrid((np.arange(n) + r.random()) / n, (np.arange(n) + r.random()) / n); p = np.stack([140 * u - 70, 0 * u + FLOOR, 140 * v - 70], -1).reshape(-1, 3); C = C + meadow(p, r, w).reshape(n, n, 3) / k
    np.savez_compressed(TMP + 'above.npz', c=C.astype(np.float32)); view('above', C); SUN = was; say('above')
GV = lambda f: -(np.sqrt(.0128) + (np.sqrt(.150) - np.sqrt(.0128)) * f) ** 2   # f 0 far .. 1 near
def garden(): keep('garden', *look(World(join(plant(GARDEN[5:], 0), grass())), .36, (FLOOR - EYE[1]) / 24., 256, ss=5))
CARD = [(0, 3.5, 11.6, 336, 544), (1, 3.1, 10.5, 320, 544), (2, 3.3, 11.2, 336, 544), (3, 3.0, 9.8, 320, 544), (4, 3.0, 9.8, 192, 320)]   # which birch, half its card's width, height; dots
def cards():   # the five birches before the glass, each a picture of its own at its own distance: they move against one another when a head moves
    out = {}
    for i, hw, hh, w, h in CARD:
        t = GARDEN[i]; world = World(plant([t], 0)); rest = World(plant(GARDEN[:i] + GARDEN[i + 1:], 1)); own = world.dark; world.dark = lambda o, d: own(o, d) | rest.dark(o, d); r = np.random.default_rng(7 + i); n = 7; b = np.array([t['x'], FLOOR, t['z']]); f = unit((b - EYE) * [1, 0, 1]); right = np.array([-f[2], 0, f[0]]); C, A = np.zeros((h * w, 3)), np.zeros(h * w); k = 0
        for a in range(n * n):
            u, v = np.meshgrid(-hw + 2 * hw * (np.arange(w) + (a % n + r.random()) / n) / w, hh - (hh + .1) * (np.arange(h) + (a // n + r.random()) / n) / h); q = b + u.reshape(-1, 1) * right + v.reshape(-1, 1) * np.array([0, 1., 0]); d = unit(q - EYE); o = q - d * 5.; c, tt, j = world.shade(o, d, r); m = j >= 0; C[m] += c[m]; A[m] += 1; k += 1
        C, A = (C / k).reshape(h, w, 3), (A / k).reshape(h, w); view('card%d' % i, C, A); out['c%d' % i], out['a%d' % i] = fill(C, A).astype(np.float32), A.astype(np.float32); say('card', i)
    np.savez_compressed(TMP + 'cards.npz', **out)

def ferris():   # the wheel seen from the hall, face on (its axle points here within a degree): what turns, a cabin, what stands; metres about the axle, right and up
    J2 = json.load(open(TMP + 'wheel.json')); P = np.array(J2['pos']).reshape(-1, 3); F = np.array(J2['idx']).reshape(-1, 3); col = np.array(J2['col']).reshape(-1, 3); mv = np.array(J2['move'])[F[:, 0]]; ax = J2['W']['axle']; pin = J2['W']['pin']; P = P - [0, ax, 0]; D = np.hypot(*J['wheel']); r = np.random.default_rng(9); out = {}
    a = np.radians(J['axle']) - np.arctan2(J['wheel'][0], -J['wheel'][1]); up = np.array([0., 1, 0])
    for name, sel, (x0, x1, y0, y1), (w, h), turn in (('ring', mv == 0, (-30.8, 30.8, -30.8, 30.8), (416, 416), 1), ('cabin', mv == 1, (-1.75, 1.75, -4.05, .25), (48, 59), 0), ('tower', mv == 20, (-34, 34, -ax, 5.), (416, 240), 0)):
        f = F[sel]; p = P.copy(); p -= [pin, 0, 0] if name == 'cabin' else [0, 0, 0]; sc = rs.EmbreeScene(); m = mc.TriangleMesh(sc, p[f].astype(np.float32)); C = np.zeros((h * w, 3)); A = np.zeros(h * w); n = 64
        for k in range(n):
            u, v = np.meshgrid(x0 + (x1 - x0) * (np.arange(w) + r.random()) / w, y1 + (y0 - y1) * (np.arange(h) + r.random()) / h); q = np.stack([u, v, 0 * u], -1).reshape(-1, 3); eye = np.array([0, EYE[1] - FLOOR - ax if name == 'tower' else 0, D])   # (what turns is looked at along its axle, so that it stays true all the way round)
            - (np.array([np.cos(0), 0, 0]) * pin * 0 if name != 'cabin' else 0); d = unit(q - eye); o = np.repeat(eye[None], len(q), 0)
            g = r.random() * 6.283 if turn else 0; b = np.arctan2(J['wheel'][0], -J['wheel'][1]); R = lambda q: np.stack([q[..., 0] * np.cos(b) + q[..., 2] * np.sin(b), q[..., 1], -q[..., 0] * np.sin(b) + q[..., 2] * np.cos(b)], -1); S = R(SUN); S = np.array([S[0] * np.cos(g) - S[1] * np.sin(g), S[0] * np.sin(g) + S[1] * np.cos(g), S[2]])
            t = sc.run(o.astype(np.float32), d.astype(np.float32), output=1); i = t['primID']; j = np.flatnonzero(i >= 0); nn = unit(t['Ng'][j].astype(float)); nn = np.where((nn * d[j]).sum(1)[:, None] > 0, -nn, nn); pt = o[j] + d[j] * t['tfar'][j][:, None]; vis = sc.run((pt + nn * .02).astype(np.float32), np.repeat(S[None], len(j), 0).astype(np.float32), query='OCCLUDED') < 0
            c = col[f[i[j], 0]] * (np.clip(nn @ S, 0, 1)[:, None] * vis[:, None] * SUNC + np.array([.44, .46, .50])); C[j] += haze(c, np.full(len(j), D), None); A[j] += 1
        C, A = (C / n).reshape(h, w, 3), (A / n).reshape(h, w); view('w-' + name, C, A, (.5, .55, .62)); out[name + '_c'], out[name + '_a'] = fill(C, A), A
    np.savez_compressed(TMP + 'ferris.npz', **out); say('wheel', a)
def sunny():   # how much of the sun's disc comes through the trees: onto the left wall's glass (z -14 to 18, y 0 to 7) and the roof light (x -4 to 4, z 6 to 14)
    L = [t for t in WOODY() if t['a'] < -70 or t['a'] > 120]; w = World(plant(L, 1), plant(GARDEN[5:], 0)); r = np.random.default_rng(5); out = {}
    for name, (nx, ny), f in (('wall', (320, 72), lambda u, v: np.stack([0 * u - 16.4, 7 - 7 * v, -14 + 32 * u], -1)), ('roof', (80, 80), lambda u, v: np.stack([-4 + 8 * u, 0 * u + 7.2, 6 + 8 * v], -1))):
        s = 0
        for k in range(96): u, v = np.meshgrid((np.arange(nx) + r.random()) / nx, (np.arange(ny) + r.random()) / ny); q = f(u, v).reshape(-1, 3); e = r.normal(size=(len(q), 3)) * .0045; s = s + ~w.dark(q, unit(SUN + e))
        out[name] = (s / 96).reshape(ny, nx).astype(np.float32); view('s-' + name, np.repeat(out[name][..., None], 3, 2)); say(name, out[name].mean())
    np.savez_compressed(TMP + 'sunny.npz', **out)

def leaves():   # two limes' lower boughs hang before the left wall, 0.6 to 3 m from it: their shadow on the glass, 9.6 by 6.9 metres (it repeats), the nearer leaves and the farther ones apart so that they can stir apart
    r = np.random.default_rng(8); out = []; LW, LH = 9.6, 6.9; outline = np.array([(0, -.5), (.26, -.34), (.40, -.08), (.34, .18), (.16, .40), (0, .62), (-.16, .40), (-.34, .18), (-.40, -.08), (-.26, -.34)])
    for layer, (near_, far_, nb) in enumerate(((.35, 1.2, 15), (1.3, 3.0, 21))):
        V, F, no = [], [], 0
        for b in range(nb):   # a bough: it comes from above or from the side, hangs at its end; twigs to both sides, leaves along them
            z0, y0 = LW * (b + .8 * r.random()) / nb, 7.1 + 1.0 * r.random(); a = r.choice([-1, 1]) * (.2 + .8 * r.random()); L = 1.3 + 3.6 * r.random() ** 1.5; x0 = near_ + (far_ - near_) * r.random(); s = np.linspace(0, 1, 26); P = np.stack([-x0 + .25 * np.sin(s * 3 + b), y0 - L * (.25 * s + .55 * s ** 2.2), z0 + np.sin(a) * L * s + .05 * np.sin(s * 9)], 1); path = [(P, .011)]
            for k in range(2, 26, 1 if L > 2.4 else 2): T = unit(P[k] - P[k - 1]); sd = 1 if k % 4 == 1 else -1; d = unit(T * .7 + sd * np.array([.25 * r.normal(), -.10, .75 * np.cos(a)]) + .2 * r.normal(size=3)); l = (.28 + .30 * r.random()) * (1.15 - s[k]); q = np.linspace(0, 1, 8)[:, None]; path.append((P[k] + d * l * q + np.array([0, -.28, 0]) * l * q ** 2, .004))
            for Q, w in path:
                T = unit(np.gradient(Q, axis=0)); e = unit(np.cross(T, SUN)); ww = (w * np.linspace(1, .5, len(Q)))[:, None]; v = np.concatenate([Q - e * ww, Q + e * ww]); n = len(Q); i = np.arange(n - 1); V.append(v); F.append(np.concatenate([np.stack([i, i + 1, i + n + 1], 1), np.stack([i, i + n + 1, i + n], 1)]) + no); no += len(v)
                if w > .01: continue
                for k in range(1, n): T1 = T[k]; sd = 1 if k % 2 else -1; ax = unit(T1 * .75 + sd * unit(np.cross(T1, [1, .2, 0])) * .7 + np.array([0, -.45, 0]) + .22 * r.normal(size=3)); nn = unit(unit(r.normal(size=3)) * .55 + SUN * 1.0 + np.array([.2, .3, 0])); sx = unit(np.cross(ax, nn)); z = .082 * (.65 + .55 * r.random()); v = Q[k] + ax * .045 + (outline[:, :1] * sx + (outline[:, 1:] + .5) * ax) * z; V.append(v); F.append(np.stack([np.zeros(8, int), np.arange(1, 9), np.arange(2, 10)], 1) + no); no += 10
        v, f = np.concatenate(V).astype(np.float32), np.concatenate(F); sc = rs.EmbreeScene(); keep = [mc.TriangleMesh(sc, (v + np.array([0, 0, k * LW], np.float32))[f]) for k in (-1, 0, 1)]; w, h = 768, 552; u, y = np.meshgrid((np.arange(w) + .5) / w * LW, LH - (np.arange(h) + .5) / h * LH); o = np.stack([0 * u, y, u], -1).reshape(-1, 3); g = np.zeros(len(o)); n = 80
        for k in range(n): g += sc.run((o + r.normal(size=(len(o), 3)) * [0, .004, .004]).astype(np.float32), unit(SUN + .0042 * r.normal(size=(len(o), 3))).astype(np.float32), query='OCCLUDED') < 0
        out.append((g / n).reshape(h, w).astype(np.float32)); say('leaves', layer, len(f), out[-1].mean()); del keep
    np.savez_compressed(TMP + 'leaves.npz', a=out[0], b=out[1]); view('leaves', np.repeat((out[0] * out[1])[..., None], 3, 2) * .6)

if __name__ == '__main__':
    P = dict(garden=garden, wood=wood, far=far, ground=ground, ferris=ferris, sunny=sunny, above=above, leaves=leaves, cards=cards)
    for k in ONLY or P: P[k]()
