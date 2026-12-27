# What one sees through the hall's glass: the evening meadow in the Prater, drawn by rays, leaf by leaf. Trees stand where they stand (hall-park.mjs: Vienna's tree register,
# "Datenquelle: Stadt Wien - data.wien.gv.at", CC BY 4.0, by way of dive3's plan); how each has grown is our own (branches that reach for free places in a crown's outline,
# after Runions et al. 2007), the wheel is dive3's model. The sky, the small houses about the wheel and the few walkers are the outdoors' own, photographed from this very place in it (hall-shots.mjs), so
# that one looks out into the evening one came from. The trees near the glass are the house's own: birches (hall-birch.py). Nothing is taken from a photograph.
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
# the hall's sun: a summer evening in Vienna, behind the left shoulder of one who looks to 47. In the hall it comes in 10.5 degrees up, outdoors it stands at 22 (one bearing: 270); the park is drawn
# between the two, at 15: the crowns lit as outdoors, the shadows long
def sun_at(az, el): az, el = np.radians(az), np.radians(el); return np.array([np.sin(az) * np.cos(el), np.sin(el), -np.cos(az) * np.cos(el)])
SUN = sun_at(-132.9, 15.); SUNC = np.array([1.0, .68, .39]) * 4.8
EYE = np.array([0., 1.45, 2.]); FLOOR = -.15   # (where the pictures are taken from; the meadow lies a step under the hall's floor)

# -- the picture's width: all the way round in 6144 dots, two strips of 3072: the front (72 degrees to either side, 25 dots a degree in its middle), and the rest from 72 on round to 288 (14 a degree).
# hall.js has the same lines
W = 6144
def warp(a): a = (np.asarray(a, float) + 72) % 360 - 72; s = np.abs(a); return np.where(a <= 72, 1536 + np.sign(a) * np.where(s < 45, s * 25, 1125 + (s - 45) * 15.2222), 3072 + (a - 72) * 14.2222)
_f = np.linspace(-72, 72, 14401); _u = 1536 + np.sign(_f) * np.where(np.abs(_f) < 45, np.abs(_f) * 25, 1125 + (np.abs(_f) - 45) * 15.2222)
az = lambda u: np.where(np.asarray(u) < 3072, np.interp(u, _u, _f), 72 + (np.asarray(u, float) - 3072) / 14.2222)
WV = lambda f: .215 - .249 * np.asarray(f)   # the nearer trees' layer
FV = lambda f: np.where(np.asarray(f) < .28, .20 * (1.25 / .20) ** (1 - np.asarray(f) / .28), .20 - .214 * (np.asarray(f) - .28) / .72)   # far layer: f 0 its top .. 1 its foot -> slope (up over along)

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
    return dict(v=np.concatenate([v, lv]).astype(np.float32), f=np.concatenate([bf, lf + len(v)]).astype(np.int32), leaf=np.concatenate([np.zeros(len(bf), bool), np.ones(len(lf), bool)]), tone=np.concatenate([np.full(len(bf), .5), tone, tone]).astype(np.float32), hub=X[g], bone=(X, par, rad))

LEAF = dict(shrub='#5f7541', lime='#6f8442', chestnut='#546f3b', poplar='#7f8f55', pine='#566d50', spruce='#425a45', birch='#879655', column='#6c7f4c'); BARK = dict(shrub='#6d6050', lime='#7d6f5f', chestnut='#75675a', poplar='#8d8678', pine='#a0714f', spruce='#6e5a4b', birch='#dcd8ce', column='#7d6f5f')
cache = {}
def one(kind, seed, level):
    k = (kind, seed, level)
    if k not in cache: cache[k] = grow(*k); say(k, len(cache[k]['f']), 'triangles')
    return cache[k]
def plant(L, level):   # [{x, z, kind, s, tall, yaw, tone, red, seed}] -> one mesh: v, f, colour, leaf
    V, F, C, Lf, no = [], [], [], [], 0
    for t in L:
        m = one(t['kind'], t['seed'], level); c, s = np.cos(t['yaw']), np.sin(t['yaw']); v = m['v'] * np.array([t['s'], t['s'] * t['tall'], t['s']], np.float32); v = v * min(1, (.205 * t.get('d', 1e9) - FLOOR + EYE[1]) / v[:, 1].max());   # (one that would stand taller in the picture than its layer is a younger tree)
        V.append(np.stack([v[:, 0] * c + v[:, 2] * s + t['x'], v[:, 1] + FLOOR, v[:, 2] * c - v[:, 0] * s + t['z']], 1)); F.append(m['f'] + no); no += len(v)
        g = lin('#8a5a4a') if t.get('red') else lin(LEAF[t['kind']]); w = t['tone'] - .5; col = np.where(m['leaf'][:, None], g * np.array([1.36, 1.27, .98]) * (.62 + .60 * m['tone'][:, None]) * (1 + .22 * w) * np.array([1 + .35 * w, 1, 1 - .3 * w]), lin(BARK[t['kind']])); C.append(col.astype(np.float32)); Lf.append(m['leaf'])
    return np.concatenate(V).astype(np.float32), np.concatenate(F), np.concatenate(C), np.concatenate(Lf)

# ============================================================ light, and looking ==
def fbm(x, y, seed, n=5):
    r = np.random.default_rng(seed); s, k, o = 0, 0, 1.
    for g in [r.random((64, 64)) for _ in range(n)]:
        a, b = x * o, y * o; i, j = np.floor(a).astype(int), np.floor(b).astype(int); u, w = a - i, b - j; u = u * u * (3 - 2 * u); w = w * w * (3 - 2 * w); q = lambda p, v: g[p % 64, v % 64]; s = s + ((q(i, j) * (1 - u) + q(i + 1, j) * u) * (1 - w) + (q(i, j + 1) * (1 - u) + q(i + 1, j + 1) * u) * w) / o; k += 1 / o; o *= 2.03
    return s / k
curve = lambda c: (lambda q: c * (q + .5) / (c * (q + 1.7) + .06))(6.2 * np.maximum(c, 0))
_c = np.concatenate([[0], np.geomspace(1e-5, 6, 6000)]); _y = curve(_c); uncurve = lambda y: np.interp(np.clip(y, 0, .985), _y, _c)
SEEN = .375   # (through the glass the hall shows the evening at this share of its light: hall.js, hTint)
def shot(n):   # a picture of the outdoors (hall-shots.mjs) as light
    from PIL import Image
    return (uncurve(np.arange(256) / 255.) / SEEN).astype(np.float32)[np.asarray(Image.open(TMP + '../cap/' + n + '.png').convert('RGB'))]
class Dome:   # the outdoors' sky, from six pictures: as sharp as they are, or blurred to what it throws on things
    def __init__(s): s.F = [shot('S' + n) for n in ('px', 'nx', 'py', 'nz', 'pz')]; k = 24; s.f = [np.stack([gaussian_filter(q[..., c], 60, mode='nearest') for c in range(3)], -1)[::k, ::k] for q in s.F]
    def __call__(s, d, soft=False):
        x, y, z = d[:, 0], d[:, 1], d[:, 2]; ax, ay, az_ = np.abs(x), np.abs(y), np.abs(z); out = np.zeros((len(d), 3)); up = (ay >= ax) & (ay >= az_)
        for F, m, u, v, w in zip(s.f if soft else s.F, ((x > 0) & (ax > az_) & ~up, (x <= 0) & (ax > az_) & ~up, up, (z <= 0) & (az_ >= ax) & ~up, (z > 0) & (az_ >= ax) & ~up), (z, -z, x, x, -x), (-y, -y, z, -y, -y), (ax, ax, ay, az_, az_)):
            g = np.flatnonzero(m)
            if not len(g): continue
            n = F.shape[0]; a = np.clip((u[g] / w[g] * .5 + .5) * n - .5, 0, n - 1.001); b = np.clip((v[g] / w[g] * .5 + .5) * n - .5, 0, n - 1.001); i, j = b.astype(int), a.astype(int); p, q = (b - i)[:, None], (a - j)[:, None]; out[g] = (F[i, j] * (1 - q) + F[i, j + 1] * q) * (1 - p) + (F[i + 1, j] * (1 - q) + F[i + 1, j + 1] * q) * p
        return out
_dome = None
def sky(d, clouds=True):
    global _dome
    if _dome is None: _dome = Dome()
    d = np.array(d, float); d[:, 1] = np.maximum(d[:, 1], .012) if clouds else np.abs(d[:, 1]) + .02; return _dome(d, not clouds)
# (the air takes the colour of the sky's foot, each row of trees a little paler than the one before it)

def haze(c, t, d): k = .85 * (1 - np.exp(-np.maximum(np.asarray(t) - 70, 0) / 620.))[:, None]; e = np.array(d); e[:, 1] = .06; return c * (1 - k) + .80 * sky(unit(e)) * k
class World:
    def __init__(s, *M):
        no = np.cumsum([0] + [len(m[0]) for m in M[:-1]]); s.v = np.concatenate([m[0] for m in M]); s.f = np.concatenate([m[1] + n for m, n in zip(M, no)]); s.col = np.concatenate([m[2] for m in M]); s.leaf = np.concatenate([m[3] for m in M]); s.own = len(M[0][1]); s.sc = rs.EmbreeScene(); s.m = mc.TriangleMesh(s.sc, s.v[s.f]); say(len(s.f), 'triangles in rays')
    def hit(s, o, d): return s.sc.run(o.astype(np.float32), d.astype(np.float32), output=1)
    def dark(s, o, d): return s.sc.run(o.astype(np.float32), d.astype(np.float32), query='OCCLUDED') >= 0
    def sun(s, q, r, w=.006):   # is the sun seen from q? The hall stands there too: a roof on posts, one white wall, glass (some of the light stays in it)
        d = unit(SUN + w * r.normal(size=(len(q), 3))); f = np.ones(len(q))
        for lo, hi, k in (((-18.4, 6.9, -16.4), (18.4, 7.5, 20.4), 0.), ((16., -.2, -14.), (16.3, 6.9, 10.), 0.), ((-16., -.2, -14.), (16., 6.9, 18.), .72)): t1, t2 = (np.array(lo) - q) / d, (np.array(hi) - q) / d; n, x = np.minimum(t1, t2).max(1), np.maximum(t1, t2).min(1); f = np.where((x > n) & (x > 0), f * k, f)
        g = np.flatnonzero(f > 0); f[g] *= ~s.dark(q[g] + SUN * .02, d[g]); return f
    def shade(s, o, d, r):   # -> colour, distance, which triangle (-1 none)
        h = s.hit(o, d); i = h['primID']; g = np.flatnonzero(i >= 0); c = np.zeros((len(o), 3)); t = np.where(i >= 0, h['tfar'], 1e9)
        if len(g):
            p = o[g] + d[g] * t[g][:, None]; n = unit(h['Ng'][g].astype(float)); n = np.where((n * d[g]).sum(1)[:, None] > 0, -n, n); k = i[g]; lf = s.leaf[k][:, None]; alb = s.col[k]; q = p + n * .004; ns = (n @ SUN)[:, None]; v = s.sun(q, r)
            front = np.clip(ns, 0, 1) * alb; thru = np.clip(-ns, 0, 1) * alb * np.array([.95, 1.05, .45]) * lf; e = unit(n + unit(r.normal(size=(len(g), 3)))); far = s.hit(q, e); m = far['primID']; free = (m < 0)[:, None]; dn = e[:, 1:2] < 0
            amb = .62 * np.where(free & ~dn, sky(e, False) * [.86, .98, 1.12], np.where(free, np.array([.13, .135, .050]), s.col[np.maximum(m, 0)] * .30 * sm(0, 3, far['tfar'])[:, None])); gl = .05 * np.clip((n * unit(SUN - d[g])).sum(1), 0, 1)[:, None] ** 24 * lf; c[g] = haze((front + thru + gl) * SUNC * v[:, None] + alb * amb, t[g], d[g])
        return c, t, i
def view(name, c, a=None, back=(.6, .6, .62)):   # a picture to look at
    from PIL import Image
    if a is not None: c = c * a[..., None] + np.array(back) * (1 - a[..., None])
    Image.fromarray((np.clip(curve(c), 0, 1) * 255).astype(np.uint8)).save(TMP + name + '.png')

J = json.load(open(TMP + 'park.json')); KIND = dict(a='chestnut', b='lime', c='poplar', d='pine', e='spruce', f='column', shrub='chestnut')
glade = lambda x, z: (lambda u, v: -10 < u < 135 and v < 13)((x + 16.2) * -.7325 + (z - 15) * .6807, abs((x + 16.2) * .6807 + (z - 15) * .7325))   # (ours: the register's trees that would keep this evening's sun off the figures are left out)
TREES = [dict(x=t['x'], z=t['z'], kind=KIND[t['k']], s=t['s'], tall=1 + t['tall'], yaw=t['yaw'], tone=t['tone'], red=t['red'], seed=1 + i % 3, d=np.hypot(t['x'], t['z'] - 2), a=np.degrees(np.arctan2(t['x'], -(t['z'] - 2)))) for i, t in enumerate(J['trees']) if not glade(t['x'], t['z'])]
# the house's own birches before the glass, off the middle so that nobody's head stands before a stem: in the round, not in these pictures (hall-birch.py)
BIRCH = [dict(x=x, z=z, kind='birch', s=s, tall=h, yaw=y, tone=c, seed=q) for x, z, s, h, y, c, q in ((12.4, -26.5, 1.08, 1.0, .4, .55, 1), (16.6, -30.0, .94, 1.04, 2.2, .7, 2), (-17.6, -29.0, 1.02, 1.02, 4.0, .45, 3))]

# what grows under and before the wood
_r = np.random.default_rng(12); BUSH = [dict(x=t['x'] + a, z=t['z'] + b, kind='shrub', s=c, tall=h, yaw=y, tone=n, seed=1 + i % 3) for i, t in enumerate(TREES) if 80 < t['d'] < 205 for a, b, c, h, y, n in [(_r.normal() * 5, 2 + _r.normal() * 5, .55 + .6 * _r.random(), .8 + .5 * _r.random(), 6 * _r.random(), _r.random()) for _ in range(3)] if np.hypot(t['x'] + a + 30.6, t['z'] + b + 146) > 30 and abs(t['x'] + a + 14) > 6]
def look(world, rows, H, ss=4, seed=1):   # one layer round EYE; a row is a slope (up over along): rows, from 0 its top to 1 its foot
    w, h = W, H; r = np.random.default_rng(seed); C = np.zeros((h, w, 3), np.float32); A = np.zeros((h, w), np.float32); n = max(1, int(ss * ss * FAST))
    for k in range(n):
        jx, jy = r.random(2) if n < ss * ss else ((k % ss + r.random()) / ss, (k // ss + r.random()) / ss); u = az(np.arange(w) + jx); y = rows((np.arange(h) + jy) / h); a, y = np.meshgrid(np.radians(u), y); d = unit(np.stack([np.sin(a), y, -np.cos(a)], -1).reshape(-1, 3)); o = np.repeat(EYE[None], len(d), 0)
        for b in range(0, len(d), 400000): s = slice(b, b + 400000); c, t, i = world.shade(o[s], d[s], r); m = (i >= 0) & (i < world.own); yy, xx = np.divmod(np.arange(len(d))[s], w); C[yy[m], xx[m]] += c[m]; A[yy[m], xx[m]] += 1
    return C / n, A / n
def fill(C, A):   # colour carried out under the edge, so that a softer copy of the picture has no dark rim
    k = A > .02; acc = np.where(k[..., None], C / np.maximum(A, 1e-6)[..., None], 0); w = k.astype(float); src = acc.copy(); aw = w.copy()
    for s in (1, 2, 4, 9, 20, 60): g = gaussian_filter(w, s); q = gaussian_filter(src, (s, s, 0)) / np.maximum(g, 1e-6)[..., None]; need = (aw < .5) & (g > 1e-3); acc[need] = q[need]; aw[need] = 1
    acc[aw < .5] = src[k].mean(0) if k.any() else 0; return acc
def keep(name, C, A): C = fill(C, A); np.savez_compressed(TMP + name + '.npz', c=C.astype(np.float32), a=A.astype(np.float32)); view(name, C, A); say(name)

def meadow(p, r, W1):   # the lawn's light at points on it: mown some weeks ago, worn where people walk, longer grass in drifts, a gravel path from the house to the wheel -> light, how long the grass is (0 none .. 1)
    x, z = p[:, 0], p[:, 2]; a, b, c = fbm(x / 21, z / 21, 5), fbm(x / 5.5, z / 5.5, 6), fbm(x * .9, z * .9, 7, 3); k = np.clip(.42 + 2.6 * (a - .5) + 1.3 * (b - .5), 0, 1)[:, None]; g = lin('#586f35') * (1 - k) + lin('#938c55') * k; g = g * (.70 + .60 * c[:, None])
    s = np.clip(-(z + 16) / 112, 0, 1.2); px = 1.5 - 17 * s - 11 * np.sin(s * 3.3) * (1 - s * .4) + 1.2 * (a - .5); w = np.abs(x - px) - 1.25; e = sm(.30, -.20, w + .5 * (b - .5) + .3 * (c - .5))[:, None] * (z < -16)[:, None]; worn = (sm(2.2, 0, w) * (z < 0))[:, None] * .35; g = g * (1 - worn) + lin('#a0966a') * worn; alb = g * (1 - e) + lin('#c0b296') * (.72 + .56 * r.random((len(p), 1))) * (.9 + .2 * c[:, None]) * e
    q = p + np.array([0, .06, 0]); v = np.zeros(len(p)); n = 3
    for i in range(n): v += W1.sun(q, r, .008) / n
    d = unit(np.array([0, 1, 0]) + unit(r.normal(size=(len(p), 3)))); f = W1.hit(q, d); free = (f['primID'] < 0)[:, None]; amb = np.where(free, sky(d, False), np.array([.05, .06, .018])); up = .30 * e + .58 * (1 - e)
    return alb * (SUNC * v[:, None] * up + amb * [.92, 1.02, 1.10]), (1 - e[:, 0]) * (.10 + .90 * np.clip(1.6 * (b - .42) + 1.2 * (a - .5), 0, 1)), v
near = lambda a, b: [t for t in TREES if a <= t['d'] < b]
WOODY = lambda: near(28, 128)
def folk():   # the few who walk or lie on the meadow: the outdoors' own, seen twice, before black and before white, so that one knows what they cover
    C, A = np.zeros((382, W, 3)), np.zeros((382, W)); u, v = np.meshgrid(np.radians(az(np.arange(W) + .5)), WV((np.arange(382) + .5) / 382)); B = np.degrees(u) % 360; q = np.tan(np.radians(9.)); el = np.arctan(v)
    from PIL import Image
    from scipy.ndimage import map_coordinates
    for i in range(24):
        a, b = (np.asarray(Image.open(TMP + '../cap/%s%02d.png' % (n, i)).convert('RGB')).astype(float) / 255 for n in 'TU'); al = np.clip(1 - (b - a).mean(-1) / (1 - np.array([3, 6, 13]).mean() / 255), 0, 1)
        if al.max() < .1: continue
        a = np.clip(a - np.array([3, 6, 13]) / 255 * (1 - al[..., None]), 0, 1); off = np.radians((B - i * 15 + 180) % 360 - 180); m = np.abs(off) < np.radians(7.6); yy, xx = np.nonzero(m); d = np.stack([np.sin(off[m]) * np.cos(el[m]), np.sin(el[m]), np.cos(off[m]) * np.cos(el[m])]); t = 0.; y2, z2 = d[1] * np.cos(t) - d[2] * np.sin(t), d[2] * np.cos(t) + d[1] * np.sin(t); X, Y = (d[0] / z2 / q * .5 + .5) * 1000 - .5, (.5 - y2 / z2 / q * .5) * 1000 - .5; s = 1.3; al = gaussian_filter(al, s); cc = np.stack([gaussian_filter(a[..., k], s) for k in range(3)], -1); A[yy, xx] = map_coordinates(al, [Y, X], order=1); C[yy, xx] = np.stack([map_coordinates(cc[..., k], [Y, X], order=1) for k in range(3)], -1)
    return uncurve(np.clip(C / np.maximum(A, 1e-3)[..., None], 0, 1)) / SEEN * A[..., None], A
def wood(): w = World(plant(WOODY() + [b for b in BUSH if np.hypot(b['x'], b['z'] - 2) < 128], 1)); C, A = look(w, WV, 382); c, a = folk(); keep('wood', C * (1 - a[..., None]) + c, A + a - A * a)
def far():   # all that is farther off, and the sky
    w = World(plant(near(128, 172) + [b for b in BUSH if 128 <= np.hypot(b['x'], b['z'] - 2) < 180], 2), plant(near(172, 460), 3)); H = 426; r = np.random.default_rng(3); C = np.zeros((H, W, 3)); n = max(2, int(16 * FAST))
    F = [shot('F%02d' % i) for i in range(24)]
    def behind(d):   # sky, and before it the small houses and what stands up from the fair
        a = np.degrees(np.arctan2(d[:, 0], -d[:, 2])) % 360; i = np.round(a / 15).astype(int) % 24; o = np.radians((a - i * 15 + 180) % 360 - 180); c, h = sky(d), np.hypot(d[:, 0], d[:, 2]); x, y, z = np.sin(o) * h, d[:, 1], np.cos(o) * h; t = np.radians(6.); y2, z2 = y * np.cos(t) - z * np.sin(t), z * np.cos(t) + y * np.sin(t); q = np.tan(np.radians(9.)); X, Y = (x / z2 / q * .5 + .5) * 1000, (.5 - y2 / z2 / q * .5) * 1000; g = np.flatnonzero((X >= 0) & (X < 1000) & (Y >= 0) & (Y < 1000) & (d[:, 1] > -.02))
        for k in range(24): m = g[i[g] == k]; c[m] = F[k][Y[m].astype(int), X[m].astype(int)]
        return c
    for k in range(n):
        u = az(np.arange(W) + r.random()); a, y = np.meshgrid(np.radians(u), FV((np.arange(H) + r.random()) / H)); d = unit(np.stack([np.sin(a), y, -np.cos(a)], -1).reshape(-1, 3))
        for b in range(0, len(d), 700000):
            e = d[b:b + 700000]; o = np.repeat(EYE[None], len(e), 0); c, t, i = w.shade(o, e, r); m = i < 0; c[m] = behind(e[m]); g = np.flatnonzero(m & (e[:, 1] < -.0052)); p = o[g] + e[g] * ((FLOOR - EYE[1]) / e[g, 1])[:, None]
            if len(g): L = np.linalg.norm(p - o[g], axis=1); c[g] = haze(meadow(p, r, w)[0], L, e[g])
            C.reshape(-1, 3)[b:b + 700000] += c
    np.savez_compressed(TMP + 'far.npz', c=(C / n).astype(np.float32)); view('far', C / n); say('far')
GV = lambda f: -(np.sqrt(.0105) + (np.sqrt(.092) - np.sqrt(.0105)) * f) ** 2   # the lawn: f 0 far (150 m) .. 1 near (17 m)
def _hash(i, j, k): h = (i * 73856093) ^ (j * 19349663) ^ (k * 83492791); h = (h ^ (h >> 13)) * 1274126177; return ((h ^ (h >> 16)) & 0xffff) / 65536.
def ground():   # the same eye's picture of the lawn, blade by blade: a look walks down through the grass until it meets one
    w = World(plant(WOODY() + [b for b in BUSH if np.hypot(b['x'], b['z'] - 2) < 128], 2), plant(near(128, 190), 3)); H = 130; r = np.random.default_rng(4); C = np.zeros((H, W, 3)); n = max(2, int(16 * FAST)); N = 30
    for k in range(n):
        u = az(np.arange(W) + r.random()); a, y = np.meshgrid(np.radians(u), GV((np.arange(H) + r.random()) / H)); d = unit(np.stack([np.sin(a), y, -np.cos(a)], -1).reshape(-1, 3)); L = (FLOOR - EYE[1]) / d[:, 1]; p = EYE + d * L[:, None]; c, long_, lie = meadow(p, r, w); top = .035 + .15 * long_
        z = np.zeros(len(p)); tone = np.full(len(p), .5); open_ = np.flatnonzero(long_ > .02); q = p[open_]; e = d[open_]; T = top[open_]; got = np.zeros(len(open_), bool); zz = np.zeros(len(open_)); tt = np.full(len(open_), .3)
        for s_ in range(N):
            h = T * (1 - (s_ + r.random(len(q))) / N); b = h / -e[:, 1]; x, y_ = q[:, 0] - e[:, 0] * b, q[:, 2] - e[:, 2] * b; g = .016 + .10 * T; i, j = np.floor(x / g).astype(np.int64), np.floor(y_ / g).astype(np.int64); f = _hash(i, j, 1); fx, fy = x / g - i - .5, y_ / g - j - .5; up = T * (.30 + .70 * f) * np.clip(1.25 - 2.1 * np.hypot(fx - .3 * (f - .5), fy), 0, 1); m = ~got & (h < up); zz[m] = h[m]; tt[m] = _hash(i[m], j[m], 2); got |= m
        z[open_] = zz / T; tone[open_] = tt; g = long_ > .02; k_ = np.where(g, (.30 + .95 * z ** 1.2) * (.62 + .76 * tone), 1.); c = c * k_[:, None] * np.where(g[:, None], 1 + (tone[:, None] - .5) * np.array([.45, .05, -.35]), 1); C += haze(c, L, d).reshape(H, W, 3)
        say('ground', k)
    np.savez_compressed(TMP + 'ground.npz', c=(C / n).astype(np.float32)); view('ground', C / n); say('ground')
def ferris():   # the wheel seen from the hall, face on (its axle points here within a degree): what turns, a cabin, what stands; metres about the axle, right and up
    J2 = json.load(open(TMP + 'wheel.json')); P = np.array(J2['pos']).reshape(-1, 3); F = np.array(J2['idx']).reshape(-1, 3); col = np.array(J2['col']).reshape(-1, 3); mv = np.array(J2['move'])[F[:, 0]]; ax = J2['W']['axle']; pin = J2['W']['pin']; P = P - [0, ax, 0]; D = np.hypot(*J['wheel']); r = np.random.default_rng(9); out = {}
    a = np.radians(J['axle']) - np.arctan2(J['wheel'][0], -J['wheel'][1]); up = np.array([0., 1, 0])
    for name, sel, (x0, x1, y0, y1), (w, h), turn in (('ring', mv == 0, (-30.8, 30.8, -30.8, 30.8), (832, 832), 1), ('cabin', mv == 1, (-1.75, 1.75, -4.05, .25), (96, 118), 0), ('tower', mv == 20, (-34, 34, -ax, 5.), (832, 480), 0)):
        f = F[sel]; p = P.copy(); p -= [pin, 0, 0] if name == 'cabin' else [0, 0, 0]; sc = rs.EmbreeScene(); m = mc.TriangleMesh(sc, p[f].astype(np.float32)); C = np.zeros((h * w, 3)); A = np.zeros(h * w); n = 64
        for k in range(n):
            u, v = np.meshgrid(x0 + (x1 - x0) * (np.arange(w) + r.random()) / w, y1 + (y0 - y1) * (np.arange(h) + r.random()) / h); q = np.stack([u, v, 0 * u], -1).reshape(-1, 3); eye = np.array([0, EYE[1] - FLOOR - ax if name == 'tower' else 0, D])   # (what turns is looked at along its axle, so that it stays true all the way round)
            - (np.array([np.cos(0), 0, 0]) * pin * 0 if name != 'cabin' else 0); d = unit(q - eye); o = np.repeat(eye[None], len(q), 0)
            g = r.random() * 6.283 if turn else 0; b = np.arctan2(J['wheel'][0], -J['wheel'][1]); R = lambda q: np.stack([q[..., 0] * np.cos(b) + q[..., 2] * np.sin(b), q[..., 1], -q[..., 0] * np.sin(b) + q[..., 2] * np.cos(b)], -1); S = R(SUN); S = np.array([S[0] * np.cos(g) - S[1] * np.sin(g), S[0] * np.sin(g) + S[1] * np.cos(g), S[2]])
            t = sc.run(o.astype(np.float32), d.astype(np.float32), output=1); i = t['primID']; j = np.flatnonzero(i >= 0); nn = unit(t['Ng'][j].astype(float)); nn = np.where((nn * d[j]).sum(1)[:, None] > 0, -nn, nn); pt = o[j] + d[j] * t['tfar'][j][:, None]; vis = sc.run((pt + nn * .02).astype(np.float32), np.repeat(S[None], len(j), 0).astype(np.float32), query='OCCLUDED') < 0
            c = col[f[i[j], 0]] * (np.clip(nn @ S, 0, 1)[:, None] * vis[:, None] * SUNC + np.array([.44, .46, .50])); C[j] += c; A[j] += 1
        C, A = (C / n).reshape(h, w, 3), (A / n).reshape(h, w); view('w-' + name, C, A, (.5, .55, .62)); out[name + '_c'], out[name + '_a'] = fill(C, A), A
    np.savez_compressed(TMP + 'ferris.npz', **out); say('wheel', a)
def sunny():   # how much of the sun's disc comes through the trees: onto the left wall's glass (z -14 to 18, y 0 to 7) and the roof light (x -4 to 4, z 6 to 14)
    L = [t for t in WOODY() if t['a'] < -70 or t['a'] > 120]; w = World(plant(L, 1)); r = np.random.default_rng(5); out = {}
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
    P = dict(wood=wood, far=far, ground=ground, ferris=ferris, sunny=sunny, leaves=leaves)
    for k in ONLY or P: P[k]()
