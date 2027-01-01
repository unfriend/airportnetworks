"""What lies under the skin of the nose's cell, seen from a micrometre off: one picture 2.56 um wide and deep that repeats sideways (data/ns_cut.bin, `under`; sets/ns_cut.js, uUnderT), for the finest plates of the cut, where the
proteins' crowd (ns_crowd.py) alone was a plain brown field. From the skin down: the sheaves of actin that come down out of the cell's bristles, some .4 um long; the web they end in, threads across; cables under it; small bags,
some cut open, some with a coat; bits of the membrane network with ribosomes on it, and ribosomes by themselves in small rings.
Sizes as textbooks and electron micrographs of airway cells have them (a bristle's sheaf of some 20 threads, its root .2 to .5 um long; bags 50 to 120 nm; a network's room 40 to 60 nm wide; ribosomes 25 nm). Where each lies is ours.
Axes: nanometres, x right, y down from the skin, z towards who looks, 0 the plane of the cut.
  python ns_under.py            draws it and puts it into data/ns_cut.bin beside the other pictures (ns_cut.py pack leaves it out: run this after it)"""
import os, sys, io, gzip, json, struct
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../tools/forms')); sys.path.insert(0, HERE)
from ns_cut import np, ndimage, Image, norm, smoothstep, mixc, lin, KEY, say, jit
from kit import film
WIDE, PX = 2560., 2048; A_ = lambda *v: np.array(v, float); MILK = A_(.405, .205, .172)   # (the sap's own tone, as the shader has it: the root of its light)

@jit
def stamp(P, r, flat, who, H, W, s):
    """balls (or flat rounds) seen from before the cut: how high each place is and whose it is; it repeats sideways"""
    n = H.shape[0]
    for k in range(len(P)):
        m = int(r[k] / s) + 1; ci, cj = P[k, 1] / s, P[k, 0] / s; i0, j0 = int(np.floor(ci)), int(np.floor(cj))
        for i in range(max(0, i0 - m), min(n, i0 + m + 1)):
            for j in range(j0 - m, j0 + m + 1):
                q = r[k] ** 2 - ((i + .5 - ci) ** 2 + (j + .5 - cj) ** 2) * s * s
                if q > 0:
                    h = P[k, 2] + (0. if flat[k] else np.sqrt(q))
                    if h > H[i, j % n]: H[i, j % n] = h; W[i, j % n] = who[k]
def draw():
    r = np.random.default_rng(8); P, R, L, W, C = [], [], [], [], []; put = lambda p, rad, col, flat=False: (P.append(np.asarray(p, float)), R.append(np.broadcast_to(np.asarray(rad, float), (len(p),))), L.append(np.full(len(p), flat)), W.append(np.full(len(p), len(C))), C.append(lin(col) * (1 + .10 * r.normal())))
    def way(a, l, kink, step=3., start=0.):   # (a line that bends a little as it goes)
        n = int(l / step); b = start + np.cumsum(ndimage.gaussian_filter1d(r.normal(size=n), 14)) * kink; return np.stack([a[0] + np.cumsum(np.cos(b)) * step, a[1] + np.cumsum(np.sin(b)) * step], 1), b
    z = lambda p, h: np.c_[p, np.full(len(p), h) if np.isscalar(h) else h]
    for i in range(22):     # (the bristles' sheaves)
        x0 = (i + .5 + r.uniform(-.28, .28)) * WIDE / 22; l = r.uniform(290, 520); lean = r.normal() * .10; y = np.arange(-6, l, 2.5); w = np.interp(y / l, [0, .7, 1.], [37, 25, 15]); swing = 9 * np.sin(y / 120. + r.random() * 6)
        for j in range(11): o = (j - 5) / 5 + .10 * r.normal(); e = int(len(y) * r.uniform(.80, 1.)); put(z(np.stack([x0 + lean * y + swing + o * w + 1.5 * np.sin(y / 31. + j), y], 1)[:e], -3 - 13 * o * o + 3 * r.normal()), 3.6, '#dcb293')
    for i in range(190): p, _ = way((r.random() * WIDE, 300 + 210 * r.random() ** .8 + 20 * r.normal()), r.uniform(160, 620), .05, start=r.normal() * .17 + np.pi * (r.random() < .5)); put(z(p, -14 - 16 * r.random()), 3.4, '#c08d78')     # (the web)
    for i in range(15):     # (cables under it)
        x, y = r.random() * WIDE, r.uniform(520, 980); a = r.normal() * .35; p, b = way((x, y), r.uniform(500, 1500), .035, start=a)
        for j in range(r.integers(3, 6)): put(z(p + np.stack([-np.sin(b), np.cos(b)], 1) * ((j - 2) * 9.5 + 4 * np.sin(np.arange(len(p)) / 50. + j)[:, None]), -18 + 4 * r.normal()), 4.6, '#b98a86')
    full = []; free = lambda x, y, d: all(min(abs(x - a), WIDE - abs(x - a)) ** 2 + (y - b) ** 2 > (d + c) ** 2 for a, b, c in full)
    for i in range(400):     # (the membrane network)
        if sum(1 for q in full if q[2] == 61) > 260: break
        x, y = r.random() * WIDE, r.uniform(640, 2500); p, b = way((x, y), r.uniform(260, 950), .05, start=r.normal() * .6); q = p[::14]
        if q[:, 1].max() > WIDE - 40 or q[:, 1].min() < 560 or not all(free(a % WIDE, c, 62) for a, c in q): continue
        full += [(a % WIDE, c, 61) for a, c in q]; n = np.stack([-np.sin(b), np.cos(b)], 1); t = np.arange(len(p)) / (len(p) - 1); w = (24 + 5 * np.sin(np.arange(len(p)) / 40. + i)) * np.sqrt(np.clip(1 - (1 - np.minimum(1, np.minimum(t, 1 - t) * len(p) * 3. / 24)) ** 2, .02, 1))
        put(z(p, -20), w, '#874a4a', True); [put(z(p + n * (w * s)[:, None], -7), 4.2, '#e3b995') for s in (-1, 1)]
        k = np.arange(5, len(p) - 5, 11); [put(z((p + n * ((w + 15) * s)[:, None])[k + r.integers(-3, 4, len(k))][r.random(len(k)) < .80], -9), 11.5, '#a87a86') for s in (-1, 1)]
    for i in range(900):     # (small bags)
        if sum(1 for q in full if q[2] != 61) > 46: break
        y = 150 + 2330 * r.random() ** .9; x = r.random() * WIDE; a = r.uniform(25, 58) * (1 if y > 500 else .8)
        if not free(x, y, a + 16): continue
        full.append((x, y, a + 5)); g = np.linspace(0, 2 * np.pi, 90); o = np.stack([x + np.cos(g) * a, y + np.sin(g) * a * r.uniform(.86, 1.)], 1); kind = r.random()
        if kind < .55: put(z(o, -4), 4.4, '#e8c19c'); put([[x, y, -26]], a - 2, '#8a4b47', True); put(z(np.array([x, y]) + r.normal(size=(7, 2)) * a * .32, -18), 6., '#c08f7f')
        else: put([[x, y, -a * .95]], a, '#cf9d83')
        if kind > .80: h = g[::6]; put(z(np.stack([x + np.cos(h) * (a + 10), y + np.sin(h) * (a + 10)], 1), -12), 7., '#a6788a')
    for i in range(70):     # (ribosomes by themselves, in rings)
        x, y = r.random() * WIDE, r.uniform(430, 2520)
        if not free(x, y, 46): continue
        n = r.integers(3, 9); g = np.arange(n) * .9 + r.random() * 6; q = 15 + 3.6 * np.arange(n); put(z(np.stack([x + np.cos(g) * q, y + np.sin(g) * q], 1), -14 + 5 * r.normal(size=n)), 11.5, '#a87a86')
    H = np.full((PX, PX), -44.); who = np.full((PX, PX), -1); s = WIDE / PX; stamp(np.concatenate(P), np.concatenate(R), np.concatenate(L), np.concatenate(W), H, who, s); say('balls', sum(map(len, P)), 'things', len(C), 'bags', sum(1 for q in full if q[2] != 61))
    wrap = ('nearest', 'wrap'); g = lambda a, nm: ndimage.gaussian_filter(a, nm / s, mode=wrap); h = g(H, 1.3); N = norm(np.stack([-(np.roll(h, -1, 1) - np.roll(h, 1, 1)) / (2 * s), np.gradient(h, axis=0) / s, np.full_like(h, 1.3)], -1)); milk = MILK ** 2 * 1.55
    alb = np.r_[np.array(C), [milk]][who]; ao = np.clip(1 - .022 * np.maximum(g(H, 9) - h, 0), .5, 1) * np.clip(1 - .012 * np.maximum(g(H, 34) - h, 0), .6, 1); key = np.clip((N @ norm(A_(*KEY)) + .30) / 1.30, 0, 1)[..., None]; c = alb * (key * A_(1.06, .96, .86) + .34 * A_(.85, .74, .76)) * ao[..., None]
    # (a breath of it: a cell is full, and what lies a little deeper goes over into the milky sap)
    low = ndimage.gaussian_filter(r.normal(size=(PX, PX)), 90. / s, mode='wrap'); low = low / low.std(); deep = smoothstep(2, 46, -H); c = mixc(c, milk * (1 + .07 * low[..., None]), .36 + .50 * deep); c = (c[::2, ::2] + c[1::2, ::2] + c[::2, 1::2] + c[1::2, 1::2]) / 4; say('light', c.mean((0, 1)).round(3), 'sap', milk.round(3)); return np.sqrt(np.clip(c / 1.55, 0, 1))
def into(a, quality=56):
    """into data/ns_cut.bin, all else as it is"""
    f = os.path.join(HERE, '../../data/ns_cut.bin'); d = gzip.decompress(open(f, 'rb').read()); m = struct.unpack('<I', d[4:8])[0]; H = json.loads(d[8:8 + m]); at = (8 + m + 3) // 4 * 4; T = {'u8': np.uint8, 's8': np.int8, 'u16': np.uint16, 's16': np.int16, 'u32': np.uint32, 'f32': np.float32}; b = io.BytesIO(); Image.fromarray((a * 255 + .5).astype(np.uint8)).save(b, 'WEBP', method=6, quality=quality)
    arr = {k: np.frombuffer(d, T[t], n, at + o).copy() for k, (o, n, t) in H['arrays'].items()}; im = {k: d[at + o:at + o + n] for k, (o, n, t) in H['images'].items()}; im['under'] = b.getvalue(); assert not H['meshes']; film(f, arrays=arr, images=im, meta=H['meta']); say('under', len(im['under']) // 1024, 'kB')
if __name__ == '__main__': a = draw(); into(a); Image.fromarray((np.clip(a * 1.25, 0, 1) * 255).astype(np.uint8)).save(os.environ.get('SEE', '/tmp') + '/under.png')
