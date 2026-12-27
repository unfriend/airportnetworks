# The three birches before the hall's glass, in the round: what stands near is not painted on the evening behind it but moves against it when a head moves. Each has grown as hall-park.py's trees grow
# (after Runions et al. 2007): its stem and boughs as tubes, its leaves as sprays, a card each with thirty-odd leaves painted on it; how much sun and sky each spray gets is worked out leaf by leaf
# with the whole tree about it. And the tufts of grass on the hall's roof. Our own throughout.
#   HALL_TMP=<folder> node tools/forms/python.mjs packages/inside/src/models/hall-birch.py        -> birch.npz, which hall-place.py packs
import os, sys, importlib.util, numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import gaussian_filter
from scipy.spatial import cKDTree
sp = importlib.util.spec_from_file_location('park', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'hall-park.py')); K = importlib.util.module_from_spec(sp); sp.loader.exec_module(K)
unit, lin, sm, say, SUN, SUNC, FLOOR, TMP = K.unit, K.lin, K.sm, K.say, K.SUN, K.SUNC, K.FLOOR, K.TMP
CARDS, HW, HH = 1300, .33, .36   # sprays a tree; half a card's width and height

def spray(seed, n=256, ss=4):   # a hanging spray of birch: a thin twig from the top, side twigs, leaves on short stalks, lighter and darker as they turn
    r = np.random.default_rng(seed); N = n * ss; im = Image.new('RGBA', (N, N), (0, 0, 0, 0)); d = ImageDraw.Draw(im); L = []; at = lambda x, y: (N * (.5 + x), N * y)
    for b in range(5):
        x0, y0 = (0, .02) if b == 0 else (r.normal() * .05, .04 + .30 * r.random()); a = r.normal() * .25 if b == 0 else (-1 if b % 2 else 1) * (.45 + .7 * r.random()); l = .85 if b == 0 else .40 + .25 * r.random(); p = [(x0, y0)]
        for k in range(9): a = a * .84 + .06 * r.normal(); p.append((p[-1][0] + np.sin(a) * l / 9, p[-1][1] + np.cos(a) * l / 9))
        d.line([at(*q) for q in p], fill=(92, 66, 48, 255), width=int(N * .006))
        for k in range(1, 10):
            for s in (-1, 1): L.append((p[k][0], p[k][1], s * (.5 + .6 * r.random()) + r.normal() * .2, r.random(), r.random()))
    r.shuffle(L)
    for x, y, a, q, w in L:
        ln = .072 + .040 * w; wd = ln * (.40 + .12 * w) * (.45 + .55 * abs(np.cos(q * 5))); ca, sa = np.cos(a), np.sin(a); st = .018; pts = [(0, 0), (.16, .72), (.38, 1), (.62, .70), (.85, .26), (1, 0), (.85, -.26), (.62, -.70), (.38, -1), (.16, -.72)]; f = lambda t, u: at(x + sa * (st + t * ln) + ca * u * wd * .9, y + ca * (st + t * ln) - sa * u * wd * .9)
        g = 105 + 120 * q; c = (int(min(255, g * (.90 + .14 * w))), int(g), int(g * (.80 + .1 * w)), 255); d.polygon([f(*p) for p in pts], fill=c); d.polygon([f(*p) for p in pts[:6]], fill=tuple(int(v * (.80 if s < 3 else 1)) for s, v in enumerate(c))); d.line([f(0, 0), f(.95, 0)], fill=tuple(int(min(255, v * 1.12)) for v in c[:3]) + (255,), width=max(1, int(N * .002)))
    a = np.asarray(im).astype(float) / 255; A = a[..., 3]; box = lambda q: q.reshape(n, ss, n, ss, -1).mean((1, 3)); al = box(A)[..., 0]; c = box(a[..., :3] ** 2 * A[..., None]) / np.maximum(al, 1e-3)[..., None]
    w, src = (al > .1).astype(float), np.where(al[..., None] > .1, c, 0)   # (colour carried out under the edges)
    acc = src.copy(); have = w > 0
    for s in (1, 2, 4, 9, 30): g = gaussian_filter(w, s); q = gaussian_filter(src, (s, s, 0)) / np.maximum(g, 1e-6)[..., None]; m = ~have & (g > 1e-3); acc[m] = q[m]; have |= m
    return np.sqrt(np.clip(acc, 0, 1)), al

def tubes(X, par, rad, s, tall):   # boughs as chains of few-sided tubes
    n = len(X); kids = [[] for _ in range(n)]
    for i in range(1, n): kids[par[i]].append(i)
    main = np.full(n, -1); 
    for i in range(n):
        k = [j for j in kids[i] if rad[j] > .0105]
        if k: main[i] = max(k, key=lambda j: rad[j])
    V, N, U, F, no = [], [], [], [], 0; starts = [0] + [j for i in range(n) for j in kids[i] if j != main[i] and rad[j] > .0105]
    for a in starts:
        ch = [par[a], a] if a else [a]
        while main[ch[-1]] >= 0: ch.append(main[ch[-1]])
        if len(ch) < 3: continue
        step = 3 if a == 0 else 4; ix = sorted(set(list(range(0, len(ch), step)) + [len(ch) - 1])); P = X[[ch[i] for i in ix]] * [s, s * tall, s]; R = rad[[ch[i] for i in ix]] * s; R = np.minimum(R, R[min(1, len(R) - 1)] * 1.3) if a else R; k = 7 if a == 0 else 4 if R[0] > .02 else 3; T = unit(np.gradient(P, axis=0)); e = unit(np.cross(T, [.3, .1, 1.])); f = np.cross(T, e); q = np.arange(k + 1) / k * 6.2832; m = len(P)
        nn = np.cos(q)[None, :, None] * e[:, None] + np.sin(q)[None, :, None] * f[:, None]; V.append((P[:, None] + R[:, None, None] * nn).reshape(-1, 3)); N.append(nn.reshape(-1, 3)); U.append(np.stack([np.tile(np.arange(k + 1) / k, m), np.repeat(R, k + 1)], 1)); i, j = np.meshgrid(np.arange(m - 1), np.arange(k), indexing='ij'); o = (i * (k + 1) + j).ravel() + no; F.append(np.concatenate([np.stack([o, o + 1, o + k + 2], 1), np.stack([o, o + k + 2, o + k + 1], 1)])); no += m * (k + 1)
    return np.concatenate(V), np.concatenate(N), np.concatenate(U), np.concatenate(F)

def tree(t, i):
    m = K.grow('birch', t['seed'], 0); X, par, rad = m['bone']; S = np.array([t['s'], t['s'] * t['tall'], t['s']]); c, s = np.cos(t['yaw']), np.sin(t['yaw']); Y = np.array([[c, 0, -s], [0, 1, 0], [s, 0, c]]); at = np.array([t['x'], FLOOR, t['z']]); place = lambda p: p @ Y + at; r = np.random.default_rng(40 + i)
    V, N, U, F = tubes(X, par, rad, t['s'], t['tall']); V, N = place(V), N @ Y
    H = m['hub'] * S; lo, hi = .15, 1.2   # as many cards as wanted: the hubs of leaves gathered cell by cell
    for _ in range(18):
        g = (lo + hi) / 2; q = np.unique(np.floor(H / g).astype(int), axis=0); lo, hi = (g, hi) if len(q) > CARDS else (lo, g)
    _, ix = np.unique(np.floor(H / hi).astype(int), axis=0, return_inverse=True); ix = ix.ravel(); C = np.stack([np.bincount(ix, H[:, k]) / np.bincount(ix) for k in range(3)], 1); say(len(H), 'hubs ->', len(C), 'cards of', round(hi, 2), 'm;', len(F), 'triangles of wood')
    world = K.World(K.plant([t], 0)); P = place(C); mid = place(np.array([[0, H[:, 1].max() * .5, 0]]))[0]; out = unit((P - mid) * [1, .5, 1]); n = unit(out * .7 + .8 * r.normal(size=P.shape)); n[:, 1] = n[:, 1] * .45 + .12; n = unit(n); up = np.array([0, 1., 0]) + .20 * r.normal(size=P.shape); rt = unit(np.cross(up, n)); up = np.cross(n, rt); z = (.8 + .45 * r.random(len(P)))[:, None]
    corner = np.array([[-1, -1], [1, -1], [1, 1], [-1, 1]]); W = np.stack([P + rt * HW * z * a + up * HH * z * b - np.array([0, .10, 0]) for a, b in corner], 1); LQ = np.stack([P + rt * HW * z * a * .62 + up * HH * z * b * .62 for a, b in corner], 1).reshape(-1, 3)
    v, amb = np.zeros(len(LQ)), np.zeros((len(LQ), 3)); k = 40
    for _ in range(k):
        q = LQ + .16 * r.normal(size=LQ.shape); v += ~world.dark(q + SUN * .10, unit(SUN + .006 * r.normal(size=q.shape))) / k; e = unit(r.normal(size=q.shape)); e[:, 1] = np.where(r.random(len(e)) < .75, np.abs(e[:, 1]), e[:, 1]); h = world.hit(q + e * .06, e); fr = (h['primID'] < 0)[:, None]; amb += np.where(fr & (e[:, 1:2] > 0), K.sky(e, False) * [.86, .98, 1.12], np.where(fr, [.13, .135, .05], [.045, .055, .015])) / k
    ns = np.repeat(n @ SUN, 4); toward = .5 + .5 * np.abs(ns); lit = SUNC * (v * toward * .62)[:, None] * np.where(ns[:, None] > 0, 1, [.98, 1.04, .62]); alb = lin('#77905a') * (1 + .3 * (t['tone'] - .5)) * np.repeat(.75 + .5 * r.random(len(P)), 4)[:, None]; leaf = alb * (lit + amb * .72)
    wv = ~world.dark(V + N * .02 + SUN * .05, np.repeat(SUN[None], len(V), 0)); kk = np.clip(N @ SUN, 0, 1) * wv; woodl = lin('#dcd8ce') * (SUNC * kk[:, None] * .8 + K.sky(unit(N + [0, .3, 0]), False) * .45)
    kind = r.integers(0, 4, len(P)); uvq = np.array([[0, 1], [1, 1], [1, 0], [0, 0]], float); flip = r.random(len(P)) < .5; uv = np.repeat(uvq[None], len(P), 0); uv[flip, :, 0] = 1 - uv[flip, :, 0]; uv[..., 0] = (kind[:, None] + .004 + .992 * uv[..., 0]) / 4
    o = np.arange(len(P))[:, None] * 4 + len(V); fq = np.concatenate([o + [0, 1, 2], o + [0, 2, 3]], 1).reshape(-1, 3); far_ = np.argsort(np.linalg.norm(P - K.EYE, axis=1))[::-1]; fq = fq.reshape(-1, 6)[far_].reshape(-1, 3)   # (the farthest from the hall first: laid over each other they are in the right order from there)
    sway = np.repeat(np.clip((P[:, 1] - FLOOR) / 10., 0, 1), 4)
    # its shade on the ground, seen along the sun: across, and from the foot to the tip
    w, h = 128, 256; e1 = unit(np.cross(SUN, [0, 1., 0])); hgt = H[:, 1].max() * 1.04; hw = np.abs((C @ Y) @ e1).max() + .5; a, b = np.meshgrid((np.arange(h) + .5) / h * hgt, -hw + 2 * hw * (np.arange(w) + .5) / w); sh = np.zeros(a.shape)
    for _ in range(12): q = at + (b + .04 * r.normal(size=b.shape)).reshape(-1, 1) * e1 + (a + .04 * r.normal(size=a.shape)).reshape(-1, 1) * np.array([0, 1., 0]); sh += world.dark(q - SUN * 9, np.repeat(SUN[None], len(q), 0)).reshape(sh.shape) / 12
    return dict(v=np.concatenate([V, W.reshape(-1, 3)]), n=np.concatenate([N, np.repeat(n, 4, 0)]), c=np.concatenate([woodl, leaf]), uv=np.concatenate([U * [1, 1 / .2], uv.reshape(-1, 2)]), k=np.concatenate([np.zeros(len(V)), np.full(4 * len(P), 1.)]), w=np.concatenate([np.clip((V[:, 1] - FLOOR) / 10, 0, 1) ** 2, sway]), f=np.concatenate([F, fq + 0]), sh=gaussian_filter(sh, 1.2), sb=(hw, hgt))

def tuft(seed, w=120, h=128, ss=5):   # a tuft of roof grass: forty blades out of one foot, green below, straw at the tips, a few ears
    r = np.random.default_rng(seed); W, H = w * ss, h * ss; im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    for b in range(64):
        a = r.normal() * .38; l = (.55 + .42 * r.random()) * (1 - .35 * abs(a)); x0 = .5 + .10 * r.normal(); t = np.linspace(0, 1, 9); x, y = x0 + a * l * (t * .5 + t ** 2.2 * .75), 1 - l * (t - .22 * abs(a) * t ** 3); wd = (.017 + .010 * r.random()) * (1 - t) ** .7 + .002; dry = r.random() ** 1.6
        for k in range(8): q = t[k]; c = np.array([112, 134, 62]) * (1 - q) * (.55 + .45 * q) + np.array([204, 184, 118]) * q; c = c * (1 - dry) + np.array([214, 190, 128]) * dry * (.6 + .4 * q); c = c * (.80 + .4 * r.random() * 0 + .2 * (b / 64)); d.polygon([((x[k] - wd[k]) * W, y[k] * H), ((x[k] + wd[k]) * W, y[k] * H), ((x[k + 1] + wd[k + 1]) * W, y[k + 1] * H), ((x[k + 1] - wd[k + 1]) * W, y[k + 1] * H)], fill=tuple(int(min(255, v)) for v in c) + (255,))
        if b % 6 == 0:
            for q in np.linspace(0, .16, 9): px, py = x[-1] - a * q * .5, y[-1] + q; d.ellipse([(px - .012) * W, (py - .012) * H, (px + .012) * W, (py + .012) * H], fill=(196, 168, 112, 255))
    a = np.asarray(im).astype(float) / 255; A = a[..., 3]; box = lambda q: q.reshape(h, ss, w, ss, -1).mean((1, 3)); al = box(A)[..., 0]; c = box(a[..., :3] ** 2 * A[..., None]) / np.maximum(al, 1e-3)[..., None]; g = gaussian_filter((al > .1).astype(float), 5); f = gaussian_filter(np.where(al[..., None] > .1, c, 0), (5, 5, 0)) / np.maximum(g, 1e-4)[..., None]; c = np.where(al[..., None] > .1, c, np.where(g[..., None] > 1e-4, f, .2)); return np.sqrt(np.clip(c, 0, 1)), al
def roof(n1=950, n2=450):   # where tufts stand on the roof (its skin: sets/hall.js, hRoofSkin): two crossed cards each, thicker where the roof stays when it parts
    r = np.random.default_rng(77); keep = []; box = lambda p, c, h: max(abs(p[0] - c[0]) - h[0], abs(p[1] - c[1]) - h[1])
    want = [n1, n2]
    while sum(want) > 0:
        p = np.array([r.uniform(-17, 17), r.uniform(-15, 19)]); inside = abs(p[0]) < 13.4 and -12.4 < p[1] < 16.7; k = int(inside)
        if want[k] <= 0 or box(p, (-13.9, 18.2), (1.3, 1.4)) < 0 or box(p, (-10.7, 18.2), (1.3, 1.4)) < 0 or box(p, (-8.3, 14.), (4.7, .8)) < 0 or box(p, (-12.3, 15.8), (.8, 2.5)) < 0 or box(p, (0, -5.2), (.8, 10.2)) < 0 or box(p, (0, 10.), (5.8, 5.8)) < 0: continue
        if np.sin(p[0] * .9 + 2) * np.sin(p[1] * .7 + p[0] * .3) < r.uniform(-1.3, .7): continue
        want[k] -= 1; keep.append(p)
    V, N, C, U, F, no = [], [], [], [], [], 0; _ = 0
    for p in keep:
        a, h, w = r.random() * 3.14, .20 + .20 * r.random(), .15 + .10 * r.random(); alb = (.75 + .5 * r.random()) * np.array([1 + .16 * (r.random() - .5), 1, 1]); i = r.integers(0, 2)
        for b in (a, a + 1.57):
            e = np.array([np.cos(b), 0, np.sin(b)]) * w; foot = np.array([p[0], 7.49, p[1]]); ln = np.array([r.normal() * .05, h, r.normal() * .05]); V += [foot - e, foot + e, foot + e + ln, foot - e + ln]; n = np.array([-np.sin(b), .8, np.cos(b)]); N += [unit(n)] * 4; low, top = alb * np.array([.16, .17, .24]), alb * np.array([.32, .34, .37]); C += [low, low, top, top]; u0 = (780 + 122 * i) / 1024; U += [[u0, .99], [u0 + 120 / 1024, .99], [u0 + 120 / 1024, 0], [u0, 0]]; F += [[no, no + 1, no + 2], [no, no + 2, no + 3]]; no += 4
    return np.array(V), np.array(N), np.array(C) / K.SEEN, np.array(U), np.array(F)

if __name__ == '__main__':
    T = [tree(t, i) for i, t in enumerate(K.BIRCH)]; no = np.cumsum([0] + [len(t['v']) for t in T[:-1]]); order = np.argsort([-np.hypot(t['x'], t['z'] - 2) for t in K.BIRCH]); cat = lambda k: np.concatenate([t[k] for t in T]); q = [spray(60 + i) for i in range(4)]; pic, al = np.concatenate([a for a, b in q], 1), np.concatenate([b for a, b in q], 1)
    np.savez_compressed(TMP + 'birch.npz', v=cat('v'), n=cat('n'), c=cat('c'), uv=cat('uv'), k=cat('k'), w=cat('w'), f=np.concatenate([T[i]['f'] + no[i] for i in order]), pic=pic, al=al, tufts=np.concatenate([np.concatenate([a, b[..., None]], -1) for a, b in (tuft(5), tuft(6))], 1), **dict(zip(('rv', 'rn', 'rc', 'ru', 'rf'), roof())), sh=np.stack([t['sh'] for t in T]), sb=np.array([t['sb'] for t in T])); Image.fromarray((np.concatenate([pic * al[..., None] + .15 * (1 - al[..., None])], 1) * 255).astype(np.uint8)).save(TMP + 'spray.png'); say('birches', len(cat('f')), 'triangles', len(cat('v')), 'corners')
