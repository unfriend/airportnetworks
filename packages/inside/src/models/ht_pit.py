"""The way through the heart's front wall, torn open bundle by bundle: data/ht_pit.bin.
    node tools/forms/python.mjs packages/inside/src/models/ht_pit.py [--quick]        about 2 minutes
Our own shape, grown from numbers. The frame is the wall's own at the place where the way goes in (packages/muscle, heart.js: its focus F): millimetres, x along the cells we come to, y across them, z out of the wall, 0 on the skin.
The wall is a bowl of many thin layers, each torn a little further in than the one above it, each turned a little on: so its bundles turn smoothly from the skin's way to the way of the cells at the bottom, as they do in a real wall
(there more slowly: notes/ht_pit.md). A bundle is three strands that part where it has torn. The nearer to the bottom, the finer all is, so that it looks the same from every height."""
import os, sys; sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../tools/forms'))
from kit import *
QUICK = '--quick' in sys.argv; g = rng(11); K = 15; DEEP = 2.6; TURN = -101.; TOP = 7.9; LOW = .84; LONG = 1.34
BEND = (-.0069, -.00344, -.00053, .03799, .00125); bend = lambda x, y: BEND[0] * x * x + BEND[1] * x * y + BEND[2] * y * y + BEND[3] * x + BEND[4] * y      # (how the skin curves there: the giver's focus.bend)
half = lambda s: TOP * (LOW / TOP) ** s                 # half the breadth of the hole in layer s (0 the skin, 1 the last)
deep = lambda b: .06 + (DEEP - .10) * (1 - np.clip((b - LOW) / (TOP - LOW), 0, 1)) ** .85 if np.ndim(b) == 0 else np.array([deep(float(q)) for q in np.ravel(b)]).reshape(np.shape(b))
turn = lambda s: np.deg2rad(TURN * (1 - s) ** 1.15); mid = lambda s: np.array([.5, -.3]) * (1 - s)
E0 = np.array([np.cos(turn(0.)), np.sin(turn(0.))]); F0 = np.array([-E0[1], E0[0]]); TUBES = []     # (past the hole's rim they dive under the skin)
def edge(v, b):     # how far along its bundle a layer's hole reaches, v from its middle
    y = np.abs(v) / b; return np.where(y < 1, LONG * b * np.maximum(1 - y ** 3, 0) ** .42, -1.)
def strand(P, r, sides, kind, tone, fray, s, seed):
    m = tube(P, r, sides, caps=False); n = len(P); L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]); a = (np.arange(sides) / sides)
    m.set(kind=np.stack([np.full(n * sides, kind, F), np.full(n * sides, tone * 255, F), np.repeat(fray, sides) * 255, np.full(n * sides, s * 255, F)], 1), uv=np.stack([np.repeat(np.clip(L / 16. + seed * .5, 0, 1), sides), np.tile(a, n)], 1)); TUBES.append(m)
for k in range(K):
    s = k / (K - 1); b = half(s); w = .052 * b; e = np.array([np.cos(turn(s)), np.sin(turn(s))]); f = np.array([-e[1], e[0]]); c0 = mid(s); d = deep(b) + .15 * w; b3 = half(s - 2.6 / (K - 1)); s1 = g.uniform(0, 6.28)
    v = -1.30 * b; i = 0; slow = g.normal(size=400); slow = np.convolve(slow, np.ones(5) / 5 ** .5, 'same')
    while v < 1.30 * b:
        wi = w * g.uniform(.65, 1.5); v += wi * .5; vm = v; v += wi * .5 + w * max(0, g.normal(-.10, .22)); i += 1; tone = g.random(); xe = float(edge(vm, b)); out = LONG * 1.10 * np.sqrt(max(b3 * b3 * 1.10 - vm * vm * .86, 0))
        runs = [(-1, xe), (1, xe)] if xe >= 0 else [(0, 0.)]
        for side, x0 in runs:
            if out < .3 * w: continue
            if side:
                a = x0 * (1 + .035 * slow[i % 400] + .02 * np.sin(vm / b * 5 + s1 + side)) - w * (7. * g.random() ** 2. + 1.5 * slow[(i * 3 + 7) % 400]); a = max(a, .15 * b if x0 > .4 * b else a); a -= .62 * b * g.random() ** 1.6 * float(k >= K - 3);     # (at the bottom some lie in over the cells)
                L = out + .55 * w * g.uniform(1, 4) - a
                if L < 2 * w: continue
                n = int(np.clip(L / (1.5 * w), 6, 15)); t = np.linspace(0, 1, n) ** 1.35; x = side * (a + L * t); far = a * 0 + L * t / w      # (far: how many of its own widths from the torn end)
            else: n = int(np.clip(2 * out / (2.2 * w), 6, 22)); x = np.linspace(-out, out, n); far = np.full(n, 99.)
            y = vm + .30 * w * np.sin(x / (7. * w) + s1) + .22 * w * np.sin(x / (3.1 * w) + 2 * s1 + i); curl = g.uniform(-1.5, .25) if side else 0; up = w * .55 * curl * np.exp(-(far / 2.4) ** 2) + .10 * w * np.sin(x / (5 * w) + i); drop = w * g.uniform(-.18, .12)
            spread = 1 + .55 * np.exp(-(far / 1.7) ** 2) * g.uniform(.3, 1.2) * (side != 0); ph = g.uniform(0, 6.28); tw = g.uniform(-.35, .35)
            for q in range(3):
                ang = ph + q * 2.094 + tw * x / w * .35; ro = .235 * wi * spread; yy = y + ro * np.cos(ang); zz = up + drop + ro * .62 * np.sin(ang); own = g.uniform(-1.3, .9) * w * (side != 0); xx = x + side * own * np.exp(-(far / 3.) ** 2) * (side != 0)
                X = c0[0] + e[0] * xx + f[0] * yy; Y = c0[1] + e[1] * xx + f[1] * yy; Z = bend(X, Y) - d + zz - .16 * np.maximum(np.hypot((X * E0[0] + Y * E0[1]) / LONG, X * F0[0] + Y * F0[1]) - 1.10 * TOP, 0) ** 1.15; r = .30 * wi * np.clip(.42 + .58 * np.clip(far / 2.2, 0, 1) ** .7, 0, 1) * g.uniform(.85, 1.1); r = np.maximum(r, .035 * wi)
                strand(np.stack([X, Y, Z], 1).astype(F), r.astype(F), 5, 0, np.clip(tone * .8 + .2 * g.random(), 0, 1), np.exp(-far / 2.2), s, g.random())
say('strands', len(TUBES), 'triangles', sum(m.tris for m in TUBES))
# the small vessels that run between the layers, and climb from one to the next
for k in range(7):
    a0 = g.uniform(0, 6.28); n = 34; t = np.linspace(0, 1, n); s = np.clip(.02 + .42 * t + .03 * np.sin(t * 9 + k), 0, 1) if k % 2 else np.clip(.10 + .10 * np.sin(t * 5 + k), 0, 1); an = a0 + (1.9 if k % 2 else 1.3) * t + .10 * np.sin(t * 13 + 2 * k); b = half(s) * 1.05; X = .5 * (1 - s) + LONG * b * np.cos(an + turn(s) * 0 - 1.76 * (1 - s)); Y = -.3 * (1 - s) + LONG * b * np.sin(an - 1.76 * (1 - s))
    r = g.uniform(.045, .10) * (1 - .6 * t); Z = bend(X, Y) - deep(b) + r * .8 + .02; strand(np.stack([X, Y, Z], 1).astype(F), r.astype(F), 7, 1 + k % 2, g.random(), 0 * t, .3, g.random())
# what lies under them all: a dark closed bowl, so that no gap looks into nothing
na, nr = 72, 30; b = np.geomspace(LOW * .92, 10.2, nr); an = np.arange(na) * 2 * np.pi / na; BB, AA = np.meshgrid(b, an, indexing='ij'); s = np.clip(np.log(BB / TOP) / np.log(LOW / TOP), 0, 1); T9 = np.deg2rad(TURN) * (1 - s) ** 1.15; ex, ey = LONG * BB * np.cos(AA), BB * np.sin(AA); X = .5 * (1 - s) + ex * np.cos(T9) - ey * np.sin(T9); Y = -.3 * (1 - s) + ex * np.sin(T9) + ey * np.cos(T9); Z = bend(X, Y) - deep(BB) - .055 * BB
i, j = np.meshgrid(np.arange(nr - 1), np.arange(na), indexing='ij'); p = lambda i, j: i * na + j % na; I = np.stack([p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j), p(i + 1, j + 1), p(i, j + 1)], -1).reshape(-1, 3); bowl = Mesh(np.stack([X, Y, Z], -1).reshape(-1, 3), I)
if bowl.nrm[:, 2].mean() < 0: bowl = Mesh(bowl.pos, bowl.idx[:, ::-1])
N9 = len(bowl.pos); bowl.set(kind=np.stack([np.full(N9, 3., F), np.full(N9, 90., F), np.zeros(N9, F), (s * 255).ravel()], 1), uv=np.stack([np.clip(((X * np.cos(T9) + Y * np.sin(T9)) / 32 + .5).ravel(), 0, 1), np.clip(((Y * np.cos(T9) - X * np.sin(T9)) / 32 + .5).ravel(), 0, 1)], 1))     # (its grain: the way of the layer there)
al = join(TUBES + [bowl]); lid = 30.; box = Mesh(np.array([[-lid, -lid, -4], [lid, -lid, -4], [lid, lid, -4], [-lid, lid, -4]], F), np.array([[0, 1, 2], [0, 2, 3]])); sc = Scene([al, box]); n0 = al.tris; al = seen(al, sc, 24 if QUICK else 64); say('seen', n0, al.tris)
def fewer(m, A, tol, count):     # (fewer triangles the further they lie from the middle of the bottom)
    r = np.maximum(np.linalg.norm(m.pos + np.array([0, 0, DEEP], F), axis=1, keepdims=True), 1e-9); Q = (m.pos * (A * np.log1p(r / A) / r)).astype(F); e = float(np.ptp(Q, 0).max()); o = np.zeros(m.idx.size, np.uint32)
    q = simplify_attr(o, m.idx.astype(np.uint32).ravel(), Q, m.nrm, [.12 * tol / e * 40] * 3, 3 * count, tol / e); return tidy(Mesh(m.pos, o[:q].reshape(-1, 3).astype(np.int64), m.nrm, **m.at))
if '--holes' in sys.argv:     # (does the bowl close? rays straight down on it)
    for nm, m9 in (('bowl', bowl), ('all', al)):
        gx, gy = np.meshgrid(np.linspace(-9, 9, 37), np.linspace(-9, 9, 37)); o9 = np.stack([gx.ravel(), gy.ravel(), np.full(gx.size, 25.)], 1).astype(F); d9 = Scene([m9]).e.run(o9, np.broadcast_to(np.array([0, 0, -1], F), o9.shape).copy(), query='DISTANCE').reshape(gx.shape)
        print(nm, '\n'.join([''] + [''.join('.' if np.isfinite(q) else 'o' for q in r) for r in d9[::-1]]), 'n.z', m9.nrm[:, 2].min(), m9.nrm[:, 2].mean())
al = fewer(al, .5, .0075, 84000); say('thinned', al.tris); KEY = norm(np.array([-.62, .66, .58], F))     # (the light of the giver's story, as its shapes have it: it is turned into this frame by the set, near enough)
bake(al, Scene([al, box]), KEY, rays=48 if QUICK else 128, reach=1.1, soft=.16, thick=.15, eps=.002); even(al, 'ao', 1); even(al, 'key', 1); say('open', al.at['ao'].mean(), 'lit', al.at['key'].mean())
film(data_file(__file__, 'ht_pit'), meshes={'pit': al}, meta={'deep': DEEP, 'bend': BEND, 'top': TOP})
