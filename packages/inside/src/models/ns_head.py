"""The brain's midline as the cut head shows it (data/ns_head.bin; sets/shell.js lays it over the figure's own section, src/wings/nose.mjs over the flu story's): one hemisphere's inner face with its furrows and vessels,
the bridge of white between the halves, what hangs under it, the brain stem, and the small brain cut through its white tree.
Drawn by rule after anatomy books: Gray's Anatomy (1918), figures 720 and 727 (the inner face), 707 and 708 (the small brain), all in the public domain; furrow by furrow: the cingulate and its rising end, the central, paracentral,
subparietal, parieto-occipital, calcarine and collateral furrows; the lobules of the vermis. Nobody's brain and no scan. The outlines it fills are those of the flu story's section (packages/infection/data/head.bin, made there).
Frame: that section's plane, cm: x to the back of the head, y up.
  python ns_head.py [picture.png]      paints it and writes data/ns_head.bin; picture.png: as it will be coloured, lit flat"""
import os, sys, io, json, gzip, struct
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../tools/forms')); sys.path.insert(0, HERE)
import numpy as np
from kit import film, data_file
from scipy import ndimage as nd
from PIL import Image, ImageDraw
X0, Y0, WX, WY = -6.0, 1.7, 17.2, 14.6; PX = 1 / float(os.environ.get('HEAD_PX', 90)); W, H = round(WX / PX), round(WY / PX); OUT_W = 960      # (painted at a ninetieth of a centimetre, kept at OUT_W across)
F = np.float32; R = np.random.default_rng(27)
GX, GY = np.meshgrid(X0 + (np.arange(W) + .5) * PX, Y0 + (np.arange(H) + .5) * PX); GX, GY = GX.astype(F), GY.astype(F)
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1)); rgb = lambda h: np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)], F) ** 2.2
at = lambda p: [((x - X0) / PX, (y - Y0) / PX) for x, y in p]; blur = lambda a, cm: nd.gaussian_filter(a.astype(F), cm / PX)
def noise(cm, seed, octaves=3):
    r = np.random.default_rng(seed); o = np.zeros((H, W), F); g = 1.
    for k in range(octaves):
        s = cm / 2 ** k; h, w = int(WY / s) + 4, int(WX / s) + 4; a = r.normal(0, 1, (h, w)); y, x = (np.arange(H) + .5) * PX / s + 1, (np.arange(W) + .5) * PX / s + 1; b = nd.map_coordinates(a, np.meshgrid(y, x, indexing='ij'), order=3, mode='reflect'); o += (g * b).astype(F); g *= .55
    return o / o.std()
def curve(P, step=.03, closed=False):
    P = np.asarray(P, float); P = np.vstack([P[-2:], P, P[:3]]) if closed else np.vstack([2 * P[0] - P[1], P, 2 * P[-1] - P[-2]]); o = []
    for i in range(1, len(P) - 2 - (1 if closed else 0)):
        a, b, c, d = P[i - 1:i + 3]; n = max(2, int(np.linalg.norm(c - b) / step)); t = np.linspace(0, 1, n, endpoint=False)[:, None]; o.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return np.vstack(o + [[P[-2]]] if not closed else o)
def wander(P, amount, long, seed):   # a drawn line made a grown one
    P = curve(P); n = len(P); r = np.random.default_rng(seed); q = nd.gaussian_filter1d(r.normal(0, 1, (n, 2)), long / .03, axis=0); q /= q.std() + 1e-9; e = np.minimum(1, np.minimum(np.arange(n), np.arange(n)[::-1]) / 6)[:, None]; return P + q * amount * e
def filled(P, closed=True): im = Image.new('L', (W, H)); ImageDraw.Draw(im).polygon(at(curve(P, closed=True)), fill=255); return nd.gaussian_filter(np.asarray(im, F) / 255, .8)
def lines(L):   # [(points, width cm)] -> how far each place is from the nearest, and its number
    im = Image.new('I', (W, H), 0); d = ImageDraw.Draw(im)
    for i, (p, w) in enumerate(L):
        d.line(at(p), fill=i + 1, width=max(1, int(round(w / PX))))
        if w > .06: [d.ellipse((x - w / PX / 2, y - w / PX / 2, x + w / PX / 2, y + w / PX / 2), fill=i + 1) for x, y in at(p)]   # (a wide line of short pieces has teeth along its edges)
    a = np.asarray(im); e, (j, i) = nd.distance_transform_edt(a == 0, return_indices=True); return (e * PX).astype(F), a[j, i] - 1
def kinds():   # the flu story's section, kind by kind (its head_paint.py, KEYS)
    d = gzip.decompress(open(os.path.join(HERE, '../../../infection/data/head.bin'), 'rb').read()); n = struct.unpack('<I', d[4:8])[0]; h = json.loads(d[8:8 + n]); o = (8 + n + 3) // 4 * 4; T = {'u8': np.uint8, 'u16': np.uint16, 's16': np.int16}; m = h['meshes']['plate'][0]
    g = lambda k, c: np.frombuffer(d, T[m['arrays'][k][2]], m['arrays'][k][1], o + m['arrays'][k][0]).reshape(-1, c); P = g('position', 3) / 65535 * np.array(m['box'][1]) + np.array(m['box'][0]); K = g('aKind', 4)[:, 0]; im = Image.new('L', (W, H), 255); dr = ImageDraw.Draw(im)
    for t in g('index', 3): dr.polygon(at(P[t, :2]), fill=int(np.bincount(K[t]).argmax()))
    return np.asarray(im)

# ------------------------------------------------------------ the furrows of the inner face --
MAIN = [   # (the great ones, deep and wide)
    ([(-.55, 6.95), (-1.6, 6.95), (-2.75, 7.55), (-3.42, 8.75), (-3.2, 10.05), (-2.2, 11.25), (-.7, 12.0), (1.0, 12.35), (2.9, 12.25), (4.45, 11.95), (5.45, 12.35), (6.05, 13.25), (6.35, 14.2), (6.75, 15.2)], .125, 1.),        # the cingulate, round the knee of the white bridge, over its back, and up to the edge behind the central
    ([(4.9, 14.1), (5.3, 14.75), (5.45, 15.7)], .105, 1.),                                                     # the central's end
    ([(10.05, 12.9), (9.55, 12.2), (9.05, 11.2), (8.65, 10.1), (8.0, 9.1), (7.45, 8.45)], .13, 1.),            # parieto-occipital
    ([(10.95, 8.15), (10.3, 8.55), (9.4, 8.95), (8.4, 8.85), (7.45, 8.45), (6.75, 7.95), (6.2, 7.5)], .12, 1.),  # calcarine
    ([(10.6, 6.75), (9.5, 7.3), (8.3, 7.6), (7.1, 7.5)], .065, .8),                                               # collateral, at the lower edge
    ([(6.45, 11.75), (6.95, 11.2), (7.5, 10.95), (7.85, 10.25), (7.75, 9.55)], .055, .75), ([(7.5, 10.95), (7.75, 11.8), (7.55, 12.5)], .05, .8), ([(6.95, 11.2), (6.6, 10.6)], .045, .7),   # subparietal, an H
    ([(2.75, 12.3), (2.95, 13.2), (2.7, 14.25), (2.85, 14.9)], .065, .8),                                       # paracentral
    ([(-.95, 6.35), (-2.1, 6.1), (-3.3, 6.35), (-4.3, 7.2)], .05, .8), ([(-1.9, 5.55), (-3.0, 5.5), (-3.9, 5.75)], .045, .7),   # the rostral two
]
LESS = [   # (the smaller ones: those that come over the edge, and those within)
    [(1.25, 16.2), (1.2, 15.2), (1.55, 14.4), (1.35, 13.8)], [(-.55, 15.7), (-.35, 14.6), (-.75, 13.7), (-.6, 13.1)], [(-2.15, 14.7), (-1.8, 13.7), (-2.2, 12.75)], [(-3.6, 13.3), (-3.05, 12.45), (-3.45, 11.7)], [(-4.75, 11.7), (-4.15, 11.1), (-4.35, 10.3)],
    [(-5.35, 9.9), (-4.65, 9.55), (-4.4, 8.75)], [(-5.0, 8.2), (-4.45, 8.05), (-4.0, 7.5)], [(-.55, 13.1), (.45, 13.35), (1.35, 13.8), (2.1, 13.55)], [(-2.2, 12.75), (-1.45, 12.75), (-1.1, 12.4)], [(-3.45, 11.7), (-2.85, 11.85)], [(-4.35, 10.3), (-3.75, 10.1)],
    [(3.75, 13.2), (4.25, 13.65), (4.05, 14.5)], [(3.95, 16.2), (3.9, 15.5), (4.2, 15.0)], [(3.3, 12.75), (3.9, 12.6)], [(7.55, 14.7), (7.3, 13.9), (7.6, 13.2)], [(8.75, 14.0), (8.35, 13.2), (8.55, 12.4), (8.2, 11.8)], [(9.35, 13.3), (9.0, 12.8)],
    [(10.75, 11.4), (10.05, 11.0), (9.6, 10.2)], [(11.0, 10.1), (10.3, 9.8), (9.75, 9.5)], [(10.1, 10.4), (10.45, 10.6)], [(9.9, 7.9), (9.0, 8.2), (8.2, 8.1)], [(10.9, 7.35), (10.4, 7.6)],
    [(-2.45, 8.4), (-2.55, 9.3), (-2.15, 10.2)], [(-.6, 11.3), (.7, 11.6), (1.9, 11.55)], [(3.5, 11.2), (4.6, 10.95), (5.3, 10.5)], [(6.55, 9.9), (6.95, 9.3), (6.85, 8.7)], [(-1.3, 7.4), (-2.1, 7.6)], [(-3.6, 6.9), (-3.0, 7.05)], [(-4.9, 6.6), (-4.45, 6.35)],
]
def cortex(rows):
    A = [(wander(p, .055, .35, 10 + i), w, d) for i, (p, w, d) in enumerate(MAIN)]; B = [(wander(p, .07, .28, 60 + i), .022 + .020 * ((i * .618) % 1), .36 + .26 * ((i * .618) % 1)) for i, p in enumerate(LESS)]; r = np.random.default_rng(5); C = []
    e, _ = lines([(p, .02) for p, _, _ in A + B])   # (short dimples where a fold is still broad)
    for _ in range(4000):
        x, y = X0 + r.random() * WX, 5.2 + r.random() * 11; j, i = int((y - Y0) / PX), int((x - X0) / PX)
        if not (0 <= j < H and 0 <= i < W) or rows[j, i] < .5 or e[j, i] < .36 or any(np.hypot(*(p[len(p) // 2] - (x, y))) < .75 for p, _, _ in C): continue
        gy, gx = e[min(j + 9, H - 1), i] - e[j - 9, i], e[j, min(i + 9, W - 1)] - e[j, i - 9]; a = np.arctan2(gy, gx) + r.choice([0, np.pi / 2], p=[.7, .3]) + r.normal(0, .35); l = r.uniform(.18, .42); b = r.normal(0, .5); q = np.array([[-l, 0], [0, l * .25 * b], [l, 0]]); c, s = np.cos(a), np.sin(a); C.append((curve(q @ np.array([[c, s], [-s, c]]) + (x, y)), .018, r.uniform(.14, .28)))
        if len(C) > 40: break
    h = np.ones((H, W), F); near = np.full((H, W), 9., F); deep = np.zeros((H, W), F)
    for G, wide, slit in ((A, .17, .040), (B, .085, .024), (C, .075, .018)):
        d, i = lines([(p, w * .7) for p, w, _ in G]); D = np.array([k for _, _, k in G], F)[i]; h *= 1 - D * np.exp(-(d / wide) ** 1.2); deep = np.maximum(deep, D ** 1.3 * np.exp(-(d / slit) ** 2)); near = np.minimum(near, d + (1 - D) * .25)
    dome = 1 - (1 - np.clip(near / .50, 0, 1)) ** 2; return h * (.42 + .58 * dome), deep, near

# ------------------------------------------------------------------- vessels --
def vessels(seeds, inside, seed, long=(1.2, 3.2), fork=.045):
    r = np.random.default_rng(seed); Q = [(x, y, a, w, 0) for x, y, a, w in seeds]; o = []
    while Q:
        x, y, a, w, lvl = Q.pop(); P = [(x, y)]; b = 0.; n = int(r.uniform(*long) * (.62 ** lvl) / .05)
        for _ in range(n):
            b = .90 * b + r.normal(0, .055); a += b * .55; x += .05 * np.cos(a); y += .05 * np.sin(a)
            if not inside(x, y): break
            P.append((x, y))
            if lvl < 3 and w > .011 and r.random() < fork: s = r.choice([-1, 1]); Q.append((x, y, a + s * r.uniform(.5, 1.0), w * r.uniform(.5, .75), lvl + 1))
        if len(P) > 3: o.append((np.array(P), w))
    return o
def inked(V):   # thin lines, wide ones first: how much of each place they cover
    s = 2; im = Image.new('L', (W * s, H * s)); d = ImageDraw.Draw(im)
    for p, w in V:
        n = len(p)
        for k in range(0, n - 1, 4): d.line([((x - X0) / PX * s, (y - Y0) / PX * s) for x, y in p[k:k + 5]], fill=255, width=max(1, int(round(w * (1 - .55 * k / n) / PX * s))))
    return np.asarray(im.resize((W, H), Image.BOX), F) / 255

# ------------------------------------------------------------- the small brain --
VERMIS = [(4.36, 6.05), (4.62, 6.62), (5.2, 7.0), (6.2, 7.12), (7.3, 6.98), (8.4, 6.62), (9.45, 6.1), (10.2, 5.45), (10.32, 4.75), (9.9, 4.05), (9.25, 3.3), (8.35, 2.6), (7.3, 2.12), (6.25, 1.92), (5.4, 2.05), (4.9, 2.5), (4.72, 3.2), (4.78, 3.95), (5.02, 4.55), (4.62, 5.1), (4.38, 5.55)]
ROOT = np.array([5.45, 4.72]); TRUNK = [([(5.3, 4.72), (5.9, 4.78), (6.55, 4.72)], .36), ([(5.75, 4.9), (6.1, 5.35), (6.45, 5.75)], .19), ([(6.45, 4.74), (7.3, 4.86), (8.05, 4.84)], .20), ([(5.95, 4.6), (6.35, 4.05), (6.75, 3.62)], .18)]   # (the white core and its three limbs: up, back, down)
LOBES = [([(5.45, 5.0), (5.1, 5.45), (4.72, 5.98)], .05), ([(6.0, 5.3), (5.72, 5.95), (5.28, 6.70)], .085), ([(6.45, 5.75), (6.42, 6.3), (6.38, 6.92)], .10), ([(6.45, 5.75), (7.05, 6.2), (7.62, 6.72)], .105), ([(7.5, 4.9), (8.15, 5.45), (8.85, 6.16)], .105), ([(8.05, 4.84), (8.95, 5.05), (10.05, 5.18)], .10), ([(8.05, 4.84), (8.9, 4.5), (9.75, 4.22)], .08), ([(6.75, 3.62), (7.7, 3.45), (8.85, 3.2)], .10), ([(6.75, 3.62), (7.05, 2.95), (7.35, 2.34)], .095), ([(6.3, 4.1), (6.05, 3.2), (5.85, 2.18)], .085), ([(5.65, 4.5), (5.35, 3.9), (5.02, 3.1)], .055)]   # (from the front over the top to the back and under: lingula, centralis, culmen in two, declive, folium and tuber, tuber, pyramis, uvula, nodulus)
def tree(M):
    r = np.random.default_rng(9); L = []; far = nd.distance_transform_edt(M > .5) * PX; room = lambda p: (lambda j, i: far[j, i] if 0 <= j < H and 0 <= i < W else 0)(int((p[1] - Y0) / PX), int((p[0] - X0) / PX))   # L: (points, width, lobule, its branch, its twig)
    def limb(p, a, l, w, lvl, lobe, br, tw, bend):
        P = [p]; n = max(3, int(l / .03)); go = True
        for k in range(n):
            a += bend / n + r.normal(0, .035); q = P[-1] + .03 * np.array([np.cos(a), np.sin(a)])
            if room(q) < .035: go = False; break
            P.append(q)
        P = np.array(P); i = len(L); L.append((P, w, lobe, br, tw, lvl)); return P, a, go
    off = lambda P, k: np.arctan2(*(P[min(k + 2, len(P) - 1)] - P[max(k - 2, 0)])[::-1])
    for lb, (K_, w) in enumerate(LOBES):
        P = curve(K_); l = .03 * len(P); q4 = len(P) // 4; L += [(P[k0:k1 + 1], w * q, lb, (lb, 0), (lb, 0, 0), 0) for k0, k1, q in ((0, q4, 1.), (q4, 2 * q4, .78), (2 * q4, 3 * q4, .58), (3 * q4, len(P) - 1, .40))]; br = 1; s = .20 * l; sg = 1
        while s < l * .97:
            k = min(len(P) - 1, int(s / l * (len(P) - 1))); a = off(P, k); t = s / l; l1 = r.uniform(.46, .66) * (.62 + .5 * np.sin(np.pi * min(1, .15 + t * .7))); q, a1, _ = limb(P[k], a + sg * r.uniform(.75, .98), l1, .030, 1, lb, (lb, br), (lb, br, 0), -sg * r.uniform(.1, .45)); tw = 1; u = .17
            while u < len(q) * .03 - .03:   # leaves along the branch
                k2 = int(u / .03); a2 = off(q, k2); s2 = 1 if tw % 2 else -1; limb(q[k2], a2 + s2 * r.uniform(.8, 1.05), r.uniform(.11, .17), .011, 2, lb, (lb, br), (lb, br, tw), -s2 * .3); tw += 1; u += r.uniform(.10, .14)
            br += 1; sg = -sg; s += r.uniform(.19, .25)
        for s2 in (-.6, .1, .7): limb(P[-1], off(P, len(P) - 2) + s2, r.uniform(.14, .2), .018, 2, lb, (lb, br), (lb, br, 1 + int(2 * s2 + 1.5)), 0)
    for h_, (p, w) in enumerate(TRUNK):
        P = curve(p); e = P[len(P) // 2]; lb = len(LOBES) + h_; tw = 1; u = .10
        while h_ and u < .03 * len(P) - .05:   # (leaves on the limbs themselves)
            for s2 in (1, -1): limb(P[int(u / .03)], off(P, int(u / .03)) + s2 * r.uniform(.9, 1.3), w * .5 + r.uniform(.16, .34), .022, 1, lb, (lb, tw), (lb, tw, 0), -s2 * .2); tw += 1
            u += r.uniform(.13, .19)
        n = int(np.argmin([np.hypot(*(np.asarray(K_[0]) - e)) for K_, _ in LOBES])); L += [(P[:len(P) // 2 + 1], w, n, (n, 0), (n, 0, 0), 0), (P[len(P) // 2:], w * .86, n, (n, 0), (n, 0, 0), 0)]
    return L
def vermis(M):
    L = tree(M); d, i = lines([(p, w) for p, w, *_ in L]); wy, wx = ((GY - Y0) / PX + 1.8 * noise(.10, 71, 2)), ((GX - X0) / PX + 1.8 * noise(.10, 72, 2)); i = nd.map_coordinates(i, [wy, wx], order=0, mode='nearest')   # (the furrows between them wander)
    lobe = np.array([q[2] for q in L])[i]; ids = {}; num = lambda t: ids.setdefault(t, len(ids)); br = np.array([num(('b',) + q[3]) for q in L])[i]; tw = np.array([num(('t',) + q[4]) for q in L])[i]
    edge = lambda a: ((a != np.roll(a, 1, 0)) | (a != np.roll(a, 1, 1)))   # where two leaves, two branches, two lobules meet: the furrows between them
    e1 = edge(lobe) & (d > .05); e2 = edge(br) & (d > .045); e3 = edge(tw) & (d > .030); f = lambda e: (nd.distance_transform_edt(~e) * PX).astype(F); return d, f(e1), f(e2), f(e3), np.array([q[5] for q in L])[i]

def paint():
    K = kinds(); inside = lambda *k: nd.gaussian_filter(np.isin(K, k).astype(F), .8); n1, n2, n3 = noise(.9, 1), noise(.16, 2), noise(.045, 3, 2); C = np.zeros((H, W, 3), F); Z = np.zeros((H, W), F); put = lambda m, c: C.__setitem__(slice(None), C + (c - C) * m[..., None])
    mix = lambda a, b, t: a + (b - a) * np.clip(t, 0, 1)[..., None]
    # what lies round it: the hard skin, and the water's room, dark, with its threads
    put(np.ones((H, W), F), mix(rgb('#7d4c46'), rgb('#94625a'), .5 + .25 * n2 + .2 * n1)); d5 = nd.distance_transform_edt(K == 5) * PX; put(inside(5) * sm(.10, .02, d5) * sm(7.6, 8.4, GY), rgb('#b08a7d')); th = inked(vessels([(GX[0, 0] + R.random() * WX, Y0 + R.random() * 6, R.random() * 6.3, .012) for _ in range(260)], lambda x, y: True, 3, (.4, 1.2))); put(.35 * th * inside(5) * (GY < 7.6), rgb('#c79e90'))
    # the inner face
    cx = inside(6); h, deep, near = cortex(cx); rim = nd.distance_transform_edt(np.isin(K, (6, 7))) * PX; round_ = sm(0, .26, rim.astype(F)); call = nd.distance_transform_edt(K != 7) * PX; along = np.exp(-(call / .055) ** 2) * (GY > 7.6)   # (the furrow along the white bridge)
    h = h * (1 - .8 * along) * (.35 + .65 * round_); pale = sm(.25, .95, h); c = mix(rgb('#8a5a52'), rgb('#c9a597'), pale); c = mix(c, rgb('#d9bdb0'), .55 * sm(.72, 1.0, h) * (.6 + .3 * n2)); c = c * (1 + .045 * n1 + .035 * n2 + .02 * n3)[..., None]; c = mix(c, rgb('#4a2325'), .92 * np.maximum(deep, .75 * along)); c = c * (.62 + .38 * sm(0, .9, h + .35 * (blur(h, .10) - .3)))[..., None]
    put(cx, c); Z += cx * h * .10
    # its vessels: the artery round the bridge and its branches up over the folds, veins in the furrows
    ok = lambda x, y: (lambda j, i: 0 <= j < H and 0 <= i < W and K[j, i] == 6)(int((y - Y0) / PX), int((x - X0) / PX)); r = np.random.default_rng(31)
    peri = wander([(-.35, 7.45), (-1.7, 7.7), (-2.35, 8.6), (-1.95, 9.85), (-.6, 10.65), (1.2, 11.0), (3.0, 10.85), (4.7, 10.3), (6.1, 9.7), (6.7, 9.0)], .035, .3, 77); call_ = wander([(-2.3, 8.7), (-3.25, 9.3), (-3.05, 10.3), (-2.0, 11.45), (-.4, 12.15), (1.4, 12.42), (3.0, 12.3), (4.2, 12.1)], .05, .3, 78)
    seeds = [(*peri[k], np.arctan2(*(peri[min(k + 3, len(peri) - 1)] - peri[k - 3])[::-1]) + r.uniform(.5, 1.1), r.uniform(.026, .038)) for k in r.integers(20, len(peri) - 8, 6)] + [(*call_[k], np.arctan2(*(call_[min(k + 3, len(call_) - 1)] - call_[k - 3])[::-1]) + r.uniform(.4, 1.1), r.uniform(.026, .042)) for k in r.integers(12, len(call_) - 8, 7)]
    red = inked([(peri, .072), (call_, .058)] + vessels(seeds, ok, 41, (1.6, 3.8))); ed = [(x, y) for x, y in ((X0 + r.random() * WX, 5.4 + r.random() * 10.8) for _ in range(5000)) if ok(x, y)]; top = [(x, y, np.arctan2(9.4 - y, 2.6 - x) + r.normal(0, .5), r.uniform(.016, .030)) for x, y in ed if rim[int((y - Y0) / PX), int((x - X0) / PX)] < .10][:26]; blue = inked(vessels(top, ok, 42, (.8, 2.4)))
    fine = inked(vessels([(x, y, r.random() * 6.3, .009) for x, y in ed[:110]], ok, 43, (.3, .9))); put(.30 * fine * cx, rgb('#96524c')); put(.55 * blue * cx, rgb('#6b4a55')); put(.85 * red * cx, rgb('#96302b')); Z += cx * .010 * red
    # the bridge of white, and what hangs under it
    under = filled([(-1.35, 8.35), (-1.45, 9.15), (-.6, 9.85), (.9, 10.05), (2.6, 9.85), (4.2, 9.2), (5.0, 8.4), (5.05, 7.5), (4.5, 6.95), (3.6, 6.8), (1.6, 6.75), (.7, 6.95), (.5, 7.8), (-.4, 8.15)]) * (1 - inside(6)); und = np.maximum(inside(8), under * inside(8, 9, 7)); put(und, mix(rgb('#5a3432'), rgb('#6d423e'), .5 + .3 * n2)); 
    sept = filled([(-1.3, 8.45), (-1.35, 9.15), (-.5, 9.8), (.9, 9.98), (2.3, 9.75), (1.5, 9.35), (.75, 8.75), (.45, 8.05), (-.45, 8.2)]) * und; put(sept, mix(rgb('#a57f74'), rgb('#b89488'), .5 + .3 * n1)); put(.5 * inked(vessels([(-.9 + r.random() * 2.2, 9.7, -1.6, .011) for _ in range(8)], lambda x, y: y > 8.3, 45, (.5, 1.4))) * sept, rgb('#8a4a48'))
    thal = filled([(1.42, 7.35), (1.45, 8.1), (1.95, 8.62), (2.8, 8.78), (3.6, 8.45), (4.02, 7.85), (3.95, 7.25), (3.3, 6.98), (2.2, 6.92)]); put(thal, mix(rgb('#ad8478'), rgb('#c09a8d'), .5 + .25 * n1 + .15 * n2)); dt = nd.distance_transform_edt(thal > .5) * PX; put(.5 * thal * sm(.12, 0, dt), rgb('#7a4a44')); Z += .10 * thal * sm(0, .4, dt)
    mass = filled([(2.25, 7.7), (2.3, 8.05), (2.6, 8.2), (2.92, 8.05), (2.95, 7.72), (2.62, 7.56)]); put(mass, rgb('#d0b3a4') * (1 + .04 * n2)[..., None]); put(sm(.05, .02, np.abs(nd.distance_transform_edt(mass < .5) * PX - .02)) * (1 - mass) * .5 * thal, rgb('#6b3d38'))
    hyp = filled([(.62, 6.1), (.55, 7.0), (.8, 7.6), (1.45, 7.4), (2.1, 7.0), (2.05, 6.55), (1.5, 6.35), (1.0, 6.2)]); put(hyp, mix(rgb('#a07a6e'), rgb('#b08b7e'), .5 + .3 * n2)); mam = filled([(1.42, 6.12), (1.38, 6.38), (1.6, 6.55), (1.84, 6.42), (1.84, 6.18), (1.62, 6.04)]); put(mam, rgb('#ddcabb')); Z += .06 * mam; chi = filled([(-.22, 6.42), (.1, 6.62), (.58, 6.5), (.62, 6.32), (.2, 6.3)]); put(chi, rgb('#e3d4c4')); put(inside(9) * (GX < 1.05) * (GY < 6.9), rgb('#b88a78') * (1 + .05 * n2)[..., None])
    w7 = inside(7) * (1 - filled([(.6, 8.2), (.6, 9.0), (1.6, 9.5), (3.3, 9.4), (3.3, 8.7), (1.6, 8.6)])); fib = np.sin(np.arctan2(GY - 7.2, (GX - 2.2) * .8) * 150 + 1.6 * n2 + 5 * n1); put(w7, mix(rgb('#dccbb8'), rgb('#efe4d4'), .55 + .10 * fib + .22 * n2 + .1 * n1)); dw = nd.distance_transform_edt(w7 > .5) * PX; put(.45 * w7 * sm(.06, 0, dw), rgb('#b0907f')); Z += .03 * w7 * sm(0, .1, dw)
    forn = wander([(5.05, 9.05), (4.4, 9.42), (3.4, 9.42), (2.3, 9.22), (1.35, 8.75), (.78, 8.1), (.58, 7.62)], .012, .3, 90); df, _ = lines([(forn, .02)]); fw = .13 * sm(-1, 2.5, GX - .3) + .03; band = sm(fw + .02, fw - .02, df); put(band * (1 - w7), mix(rgb('#d6c4b1'), rgb('#eadfce'), .5 + .3 * n2)); Z += .05 * band * (1 - w7); ac = filled([(.44, 7.42), (.42, 7.6), (.58, 7.68), (.72, 7.56), (.66, 7.4)]); put(ac, rgb('#efe5d6'))
    plex = wander([(1.05, 8.3), (1.6, 8.76), (2.4, 8.99), (3.2, 8.93), (3.9, 8.55)], .012, .3, 91); dp, ip = lines([(plex[k:k + 4], .012) for k in range(0, len(plex) - 3, 3)]); wp = .078 * np.sin(np.pi * np.clip((ip + 1) / (len(plex) / 3), .04, .97)) ** .7 * (1 + .30 * noise(.13, 92, 1)); tuft = np.clip(1 - dp / np.maximum(blur(wp, .05), .01), 0, 1)   # (the tuft that makes the water: a soft strip of uneven thickness)
    put(.85 * sm(0, .30, tuft) * (1 - band), mix(rgb('#96524a'), rgb('#b97a6d'), .35 + .5 * tuft + .22 * noise(.07, 94, 1))); Z += .04 * np.sqrt(tuft) * (1 - band); pin = filled([(4.28, 7.32), (4.45, 7.52), (4.8, 7.42), (4.92, 7.22), (4.62, 7.12)]); put(pin, rgb('#c08e7c')); Z += .05 * pin
    # the brain stem: the midbrain with its water-pipe and four hills behind, the bridge's belly with its crossing fibres, the long marrow
    st = np.maximum(inside(9) * ((GX > 1.4) | (GY < 5)) * (GY < 7.02), filled([(2.02, 6.6), (1.72, 6.05), (1.62, 5.2), (1.75, 4.4), (2.15, 3.72), (2.6, 3.2), (3.1, 2.2), (3.4, 1.5), (4.9, 1.5), (4.5, 2.6), (4.15, 3.6), (3.95, 4.6), (4.0, 5.5), (4.18, 6.0), (4.3, 6.4), (4.28, 6.95), (3.6, 7.02), (2.6, 6.95)]) * inside(9, 5, 8)); long_ = np.sin(((GX - 3.4) + .33 * (GY - 3.5) - .05 * (GY - 3.5) ** 2) * 60 + 1.4 * n1 + .8 * n2)
    put(st, mix(rgb('#c3a998'), rgb('#dccab8'), .5 + .16 * long_ + .22 * n1)); pons = filled([(1.98, 6.1), (1.66, 5.6), (1.62, 5.0), (1.8, 4.35), (2.2, 3.82), (2.62, 3.78), (3.0, 4.2), (3.1, 5.0), (2.98, 5.75), (2.55, 6.15)]) * st; put(pons, mix(rgb('#cdb29f'), rgb('#e6d8c6'), .5 + .22 * np.sin(GY * 46 + 2.2 * n1 + 1.2 * n2) + .25 * n2)); dq = nd.distance_transform_edt(pons > .5) * PX; put(.35 * pons * sm(.07, 0, dq), rgb('#a07e6e'))
    aq = wander([(3.62, 7.05), (3.72, 6.6), (3.84, 6.1), (3.98, 5.6)], .008, .2, 92); da, _ = lines([(aq, .035)]); put(sm(.055, .02, da), rgb('#5c3230')); hills = sm(.05, .015, np.abs(np.hypot((GX - 4.38) / 1., (GY - 6.40)) - .02)) * st; put(.6 * hills, rgb('#8a5f54')); ds = nd.distance_transform_edt(st > .5) * PX; put(.4 * st * sm(.07, 0, ds), rgb('#94705f')); Z += .10 * st * sm(0, .25, ds); sn = filled([(2.35, 6.32), (2.55, 6.6), (2.95, 6.72), (3.0, 6.55), (2.75, 6.35)]); put(.35 * sn * st, rgb('#6d5350'))
    # the small brain
    M = filled(VERMIS) * (1 - st); d, f1, f2, f3, LV = vermis(M); lvl = LV; lit = sm(.014, .0, d) * np.array([1., .92, .74], F)[lvl]; gran = sm(.095, .050, d); c = mix(rgb('#c79f92'), rgb('#d2aea1'), .5 + .3 * n2); c = mix(c, rgb('#9c6a5e'), .75 * gran); c = mix(c, rgb('#efe3d3') * (1 + .03 * n2)[..., None], lit); core = 0 * d
    dm = nd.distance_transform_edt(M > .5) * PX; keep = 1.; fur = np.maximum.reduce([1. * sm(.050, .018, f1), .66 * sm(.026, .008, f2), .42 * sm(.016, .005, f3)]) * keep * sm(.02, .05, d); c = mix(c, rgb('#54292a'), fur); c = mix(c, rgb('#7a4a44'), .7 * sm(.04, 0, dm)); put(M, c); Z += M * (.05 * sm(0, .05, np.minimum(f1, np.minimum(f2 + .012, f3 + .022))) + .06 * sm(0, .12, dm) - .012 * gran + .012 * lit)
    # the fourth chamber before it, the tent over it with its vein
    four = filled([(4.02, 5.55), (4.25, 5.15), (4.95, 4.62), (4.7, 4.1), (4.42, 3.45), (4.28, 3.0), (4.05, 3.7), (3.94, 4.6)]) * (1 - M); put(four, rgb('#4a2829')); tent = wander([(5.55, 7.3), (6.6, 7.33), (7.9, 7.05), (9.2, 6.6), (10.6, 5.95), (11.0, 5.75)], .01, .5, 93); dt, _ = lines([(tent, .05)]); q = (1 - M) * (K == 5); put(q * sm(.085, .045, dt), rgb('#c2a091')); put(q * sm(.040, .015, dt), rgb('#5b3a48')); Z += .04 * q * sm(.08, .03, dt)
    Z = nd.gaussian_filter(Z, 1.1); gy, gx = np.gradient(Z, PX); ao = np.clip(1 + 2.2 * (Z - blur(Z, .11)) + 1.2 * (Z - blur(Z, .3)), .62, 1.16); C = np.clip(C * ao[..., None], 0, 1); mask = np.isin(K, (5, 6, 7, 8, 9, 10)); return C, gx, gy, mask

if __name__ == '__main__':
    C, gx, gy, m = paint(); w, h = OUT_W, round(OUT_W * H / W); small = lambda a: np.asarray(Image.fromarray(a.astype(F)).resize((w, h), Image.LANCZOS)); e = lambda a: np.clip(np.round(255 * a), 0, 255).astype(np.uint8)
    c = np.dstack([small(C[..., i]) for i in range(3)]); s = np.dstack([np.full((h, w), .5, F), .5 + small(gx), .5 + small(gy)])   # (a slope of a half: the picture's end)
    def web(a, q): b = io.BytesIO(); Image.fromarray(a).save(b, 'WEBP', quality=q, method=6); return b.getvalue()
    a = web(e(np.clip(c, 0, 1) ** (1 / 2.2)), 66); half = Image.fromarray(e(s)).resize((w // 2, h // 2), Image.LANCZOS); b = web(np.asarray(half), 58); print('colour %d kB, slopes %d kB, %d x %d' % (len(a) // 1024, len(b) // 1024, w, h))
    film(data_file(__file__, 'ns_head'), images={'mid': a, 'mids': b}, meta={'box': [X0, Y0, WX, WY]})
    if len(sys.argv) > 1:
        n = np.dstack([-s[..., 1] + .5, -s[..., 2] + .5, np.ones((h, w), F) * .5]) * 2; n /= np.linalg.norm(n, axis=2, keepdims=True); k = np.array([-.5, .6, .62]); k /= np.linalg.norm(k); v = np.maximum(n @ k, 0)[..., None] * 1.0 + .38; Image.fromarray(e(np.clip(c * v, 0, 1) ** (1 / 2.2))[::-1]).save(sys.argv[1])
