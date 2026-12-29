"""The packed tissue about the one thorn, cut open: plates F to J of the wall (sets/br_block.js), 52 micrometres down to 0.8.

Measured: the tissue is a real section of a mouse's cortex, section 1148 of the cylinder of N. Kasthuri and others, *Saturated reconstruction of a volume of neocortex*, Cell 162 (2015) 648: the electron
micrograph at 6 nanometres a point, the authors' reconstruction of who is who, and the membranes found in it by a program (both of the same release). Data: Open Data Commons Attribution License 1.0
(ODC-By), https://neurodata.io/data/kasthuri15/. Read from storage.googleapis.com/neuroglancer-public-data/kasthuri2011 and bossdb-open-data.s3.amazonaws.com/kasthuri2015. Not a person's tissue.
Ours: the colours; the measured human cell's two branches (gold; H01, models/br_gold.py) laid over it: the lower one wears the inside of a real dendrite that lay there, turned by 6 degrees and brought to its
outline, the upper one that of the dendrite beside it; the tissue gives way by up to half a micrometre along them. Drawn by us after micrographs: the thorn with its neck, the blue ending on it and
all that is in the two (bags of 40 nm, the dark density, threads of actin, the sac of smooth reticulum, a power station), and the gap of 20 nm.

  python br_sect.py fetch            the section -> $BR_WORK/em_*.npy (some 60 MB, three minutes)
  python br_sect.py lay              it laid under the branches, who is who, their kinds -> $BR_WORK/sect.npz
  python br_sect.py paint [F G ..]   the pictures -> $BR_WORK/pl_<k>.npz (and .png to look at)
  python br_sect.py pack             data/br_wall.bin (a computer's) and br_wall_s.bin (a headset's); the felt behind it is kept as it is (br_felt.py)
Places: micrometres from the thorn, X right, Y up, on the upright plane through it; heights are told along the way's view, 12 degrees from above, 0 on that plane, as in br_wall.py."""
import os, sys, io, json, gzip, struct, numpy as np, numba as nb
from scipy import ndimage as nd
from scipy.spatial import cKDTree
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); DATA = os.path.join(HERE, '..', '..', 'data'); WORK = os.environ.get('BR_WORK') or '/tmp/br-work'; os.makedirs(WORK, exist_ok=True); F = np.float32
THORN = np.array([110.1, -774.6, .3]); ZT = .3; PITCH = 12.; s12, c12 = np.sin(np.radians(PITCH)), np.cos(np.radians(PITCH)); W_ = lambda n: os.path.join(WORK, n)
PLATES = {'F': (0., 0., 52., 50.), 'G': (0., -.2, 21., 20.2), 'H': (0., 0., 8.6, 8.2), 'I': (0., 0., 3.9, 3.7), 'J': (-.02, 0., 1.8, 1.72), 'K': (-.035, 0., .84, .8)}; PX = 1536
say = lambda *a: print(*a, flush=True)
lin = lambda h: (lambda v: np.where(v < .04045, v / 12.92, ((v + .055) / 1.055) ** 2.4))(np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)]) / 255.).astype(F)
S_ = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, F) - a) / (b - a), 0, 1))
fall = lambda u: 1 - S_(0., 1., u)
def smin(a, b, k): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h)
def smax(a, b, k): return -smin(-a, -b, k)
def samp(a, x, y, px, order=1): return nd.map_coordinates(a, [y / px - .5, x / px - .5], order=order, mode='nearest', prefilter=order > 1)

# ------------------------------------------------------------------ the real section --
SECT = 1148; BOX = (27.6, 46.1, 22.)   # (which section, its middle and half its width in the release, micrometres)
def fetch():
    import urllib.request, concurrent.futures as cf
    def get(u):
        for _ in range(4):
            try: return urllib.request.urlopen(u, timeout=60).read()
            except urllib.error.HTTPError as e:
                if e.code in (403, 404): return None
            except Exception: pass
    G = 'https://storage.googleapis.com/neuroglancer-public-data/kasthuri2011/'; B = 'https://bossdb-open-data.s3.amazonaws.com/kasthuri2015/em/'; cx, cy, h = BOX; b = [int((cx - h) / .012), int((cx + h) / .012), int((cy - h) / .012), int((cy + h) / .012)]
    @nb.njit
    def words(buf, sx, sy, sz, zz, out):   # (the release's own packing of labels: blocks of 8 with a table each)
        base = buf[0]; gx, gy = (sx + 7) // 8, (sy + 7) // 8; bz = zz // 8; z = zz % 8
        for by in range(gy):
            for bx in range(gx):
                q = base + 2 * (bx + gx * (by + gy * bz)); a = buf[q]; tab = base + (a & 0xffffff); bits = a >> 24; val = base + buf[q + 1]
                for y in range(8):
                    for x in range(8):
                        X, Y = bx * 8 + x, by * 8 + y
                        if X >= sx or Y >= sy: continue
                        i = 0
                        if bits: o = (x + 8 * (y + 8 * z)) * bits; i = (buf[val + (o >> 5)] >> (o & 31)) & ((1 << bits) - 1)
                        out[Y, X] = buf[tab + 2 * i]
    def slab(root, key, step, box, n, zn, one, dt, workers):
        S = next(s for s in json.loads(get(root + 'info'))['scales'] if s['key'].startswith(key)); W, H, D = S['size']; x0, x1, y0, y1 = box; out = np.zeros((y1 - y0, x1 - x0), dt); cz = SECT // zn; ez = min(cz * zn + zn, D)
        def tile(j):
            a, c = j; e, f = min(a * n + n, W), min(c * n + n, H); d = get(f"{root}{S['key']}/{a * n}-{e}_{c * n}-{f}_{cz * zn}-{ez}")
            if d is None: return
            q = one(d, e - a * n, f - c * n, ez - cz * zn, SECT - cz * zn); X0, X1, Y0, Y1 = max(a * n, x0), min(e, x1), max(c * n, y0), min(f, y1)
            if X1 > X0 and Y1 > Y0: out[Y0 - y0:Y1 - y0, X0 - x0:X1 - x0] = q[Y0 - c * n:Y1 - c * n, X0 - a * n:X1 - a * n]
        with cf.ThreadPoolExecutor(workers) as ex: list(ex.map(tile, [(a, c) for a in range(max(0, x0) // n, x1 // n + 1) for c in range(max(0, y0) // n, y1 // n + 1) if a * n < W and c * n < H]))
        return out
    def seg(d, sx, sy, sz, z): q = np.zeros((sy, sx), np.int64); words(np.frombuffer(d[:len(d) // 4 * 4], '<u4').astype(np.int64), sx, sy, sz, z, q); return q
    raw = lambda t: lambda d, sx, sy, sz, z: np.frombuffer(gzip.decompress(d) if d[:2] == b'\x1f\x8b' else d, t, count=sx * sy, offset=z * sx * sy * np.dtype(t).itemsize).reshape(sy, sx)
    np.save(W_('em_pic.npy'), slab(G + 'image_color_corrected/', '6_6', 6, [2 * v for v in b], 64, 64, lambda d, sx, sy, sz, z: np.array(Image.open(io.BytesIO(d)).convert('L')).reshape(sz, sy, sx)[z], np.uint8, 16)); say('the picture')
    np.save(W_('em_who.npy'), slab(G + 'ground_truth/', '12_12', 12, b, 64, 64, seg, np.int32, 16)); say('who is who')
    np.save(W_('em_mem.npy'), slab(B + 'mem_cv_v1/', '12', 12, b, 512, 16, raw('u1'), np.uint8, 4)); say('the membranes')

# --------------------------------------------------------- how it lies under the branches --
SRC, X0, ROT = (21.6, 26.46), (.3, -2.35), np.radians(-6.2)   # (this place of the section comes to lie there, turned by so much)
EDGE = (-5.18610422e-02, 4.20278401e+02)   # (the section's picture ends on the left along a slanted line, 12 nm points: beyond it the tissue is mirrored)
STEPS = ((0., 0.), (17.5, 6.), (12., 15.), (15., -14.), (-15., 9.), (-13., -15.), (19., 1.), (3., -19.), (4., 18.))   # (where the section has nothing, another part of it stands: moved by so much)
def to_src(X, Y, which=0):
    """a place of the picture in the section's box (micrometres, x right, y down). which: 0 as it lies; else moved by the first of STEPS that finds tissue. And whether there is tissue"""
    x, y = X - X0[0], Y - X0[1]; c, s = np.cos(ROT), np.sin(ROT); a, b = SRC[0] + c * x - s * y, SRC[1] - (s * x + c * y); h = BOX[2] * 2 - .4; there = lambda a, b: (a > (EDGE[0] * b / .012 + EDGE[1]) * .012 + .4) & (a < h) & (b > .4) & (b < h)
    if not which: return a.astype(F), b.astype(F), there(a, b)
    A, B, ok = a.copy(), b.copy(), np.zeros(a.shape, bool)
    for dx, dy in STEPS[1:]: k = ~ok & there(a + dx, b + dy); A[k] = a[k] + dx; B[k] = b[k] + dy; ok |= k
    return np.clip(A, .1, h).astype(F), np.clip(B, .1, h).astype(F), ok
def grid(k, px): cx, cy, w, h = PLATES[k] if isinstance(k, str) else k; nx, ny = int(round(w / px)), int(round(h / px)); return np.meshgrid((cx - w / 2 + (np.arange(nx) + .5) * px).astype(F), (cy + h / 2 - (np.arange(ny) + .5) * px).astype(F))
_t = {}
def lie_():
    """how high the cut's face stands (micrometres, along the view): the same numbers that take the bodies down to it (data/br_cell.bin, lie; sets/br.js, BR.sink)"""
    if 'lie' not in _t: d = gzip.decompress(open(os.path.join(DATA, 'br_cell.bin'), 'rb').read()); n = struct.unpack('<I', d[4:8])[0]; H = json.loads(d[8:8 + n]); o, c, _ = H['arrays']['lie']; b = (8 + n + 3) // 4 * 4 + o; m, w, lo, hi = H['meta']['lie']; _t['lie'] = np.frombuffer(d[b:b + 2 * c], '<u2').reshape(m, m).astype(F) / 65535 * hi + lo
    return _t['lie']
def dip(X, Y): return nd.map_coordinates(lie_(), [Y + 46, X + 46], order=1, mode='nearest').astype(F)
def branches():
    """the two gold branches in the picture: middle lines and half widths, over X"""
    if 'br' not in _t:
        from scipy.interpolate import CubicSpline
        z = np.load(W_('gold.npz')); P, R, n = z['P'], z['R'], z['n']; o = np.r_[0, np.cumsum(n)]; q = [i for i in range(len(n)) if (np.abs(P[o[i]:o[i + 1], :2] - THORN[:2]) < [4, 4.5]).all(1).any()]; L = []
        for i in q: p = P[o[i]:o[i + 1]] - THORN; x, y, r = p[:, 0], p[:, 1] - p[:, 2] * s12 / c12, R[o[i]:o[i + 1]]; t = np.r_[0, np.cumsum(np.hypot(np.diff(x), np.diff(y)))]; g = CubicSpline(t, np.stack([x, y], 1)); u = np.arange(0, t[-1], .03); p = g(u); k = (np.abs(p[:, 0]) < 30); L.append((p[k], np.interp(u, t, r)[k]))
        L.sort(key=lambda l: -np.interp(0, *(l[0][np.argsort(l[0][:, 0])].T))); _t['br'] = L   # (the upper one first)
    return _t['br']
def tube(X, Y, l): d, i = cKDTree(l[0]).query(np.stack([X.ravel(), Y.ravel()], 1), workers=2); return (d - l[1][i]).reshape(X.shape).astype(F)
def rims(l, x): o = np.argsort(l[0][:, 0]); p, r = l[0][o], l[1][o]; sl = np.gradient(p[:, 1], p[:, 0] + 1e-6 * np.arange(len(p))); w = r * np.sqrt(1 + np.clip(sl, -2, 2) ** 2); return np.interp(x, p[:, 0], p[:, 1] + w), np.interp(x, p[:, 0], p[:, 1] - w)

# ------------------------------------------------------------------ the thorn and the ending --
GAP, SKIN = .020, .0046; ACT = .225   # (micrometres: the gap, a skin, half the active zone)
mid_y = lambda x: .0125 - .16 * (np.asarray(x, F) + .035) ** 2   # (the middle of the gap: nearly straight, a little bowed up)
def over(X, Y): x = np.clip(X, -.42, .38); sl = -.32 * (x + .035); return (Y - mid_y(x)) / np.sqrt(1 + sl * sl)   # (how high over the middle of the gap)
def blob(X, Y, c, r, p=2., a=0.): ca, sa = np.cos(a), np.sin(a); x, y = X - c[0], Y - c[1]; u, v = np.abs(x * ca + y * sa) / r[0], np.abs(-x * sa + y * ca) / r[1]; f = (u ** p + v ** p + 1e-9) ** (1 / p); return (f - 1) * min(r) * (1 + .35 * np.clip(f - 1, 0, 1))
def hose(X, Y, P, R):
    d = np.full(X.shape, 9., F)
    for a, b, ra, rb in zip(P[:-1], P[1:], R[:-1], R[1:]): a, b = np.array(a), np.array(b); v = b - a; t = np.clip(((X - a[0]) * v[0] + (Y - a[1]) * v[1]) / (v @ v), 0, 1); np.minimum(d, np.hypot(X - a[0] - v[0] * t, Y - a[1] - v[1] * t) - (ra + (rb - ra) * t), out=d)
    return d.astype(F)
def curve(P, R, n=24):
    from scipy.interpolate import CubicSpline
    P = np.array(P, float); t = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; u = np.linspace(0, t[-1], n); return CubicSpline(t, P)(u), np.interp(u, t, R)
NECK = [(.0, -.42), (.03, -.62), (.10, -.86), (.17, -1.10), (.20, -1.40), (.22, -1.75)]; NECKR = [.14, .082, .070, .074, .13, .26]
AXON = [[(-.34, .62), (-.66, .66), (-1.05, .50), (-1.55, .52), (-2.15, .72), (-2.75, .66)], [(.14, .72), (.30, 1.0), (.55, 1.22), (.74, 1.32)]]; AXONR = [[.20, .095, .070, .066, .07, .012], [.24, .125, .085, .050]]
def thorn(X, Y): d = smin(blob(X, Y, (-.015, -.245), (.375, .290), 2.35), hose(X, Y, *curve(NECK, NECKR)), .09); return smax(d, over(X, Y) + GAP / 2, .016)
def ending(X, Y):
    d = smin(blob(X, Y, (-.09, .40), (.50, .44), 2.5, -.10), blob(X, Y, (.20, .47), (.32, .34), 2.2, .5), .14); d = smin(d, blob(X, Y, (-.28, .66), (.36, .235), 2.2, .42), .14)
    for P, R in zip(AXON, AXONR): d = smin(d, hose(X, Y, *curve(P, R, 40)), .14)
    return smax(d + .012 * np.sin(7.3 * X + 1.7 * np.sin(6.1 * Y)) * np.sin(6.7 * Y + 1.) * S_(.03, .16, over(X, Y)), GAP / 2 - over(X, Y), .016)

# ----------------------------------------------------------------- who is who, and of what kind --
BPX = .018; WIDE = (0., 0., 52.4, 50.4)
def stations(E, far):
    """the power stations: dark, even, smooth of outline, within a profile (a heap of bags is as dark, but ragged)"""
    from skimage.measure import regionprops
    g = nd.gaussian_filter(E, 1.); m = nd.gaussian_filter(nd.binary_opening((g < 142) & (g > 78) & (far > 2.5), iterations=3).astype(F), 1.6) > .5; l, n = nd.label(m); e = nd.mean(E, l, np.arange(n + 1)); k = np.zeros(n + 1, bool)
    for q in regionprops(l): a = q.area * BPX ** 2; k[q.label] = a > .016 and a < 3 and e[q.label] < 129 and (q.solidity > .88 or a > .12 and q.solidity > .74 and e[q.label] < 119)
    m = nd.gaussian_filter(nd.binary_dilation(k[l], iterations=2).astype(F), 1.2) > .5; say('power stations', k.sum(), round(float(m.mean()), 3)); return m
def healed(L, M, true):
    """two profiles with no skin between them are one (where the authors' reconstruction ends, and where the flooding split a wide one)"""
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    o, L = np.unique(L, return_inverse=True); n = len(o); L = L.reshape(M.shape).astype(np.int32); a, b, m = [], [], []
    for p, q, u, v in ((L[:-3], L[3:], M[1:-2], M[2:-1]), (L[:, :-3], L[:, 3:], M[:, 1:-2], M[:, 2:-1])): k = p != q; a.append(np.minimum(p[k], q[k])); b.append(np.maximum(p[k], q[k])); m.append(np.maximum(u[k], v[k]).astype(F))
    a, b, m = [np.concatenate(v) for v in (a, b, m)]; key = a.astype(np.int64) * n + b; u, i = np.unique(key, return_inverse=True); c = np.bincount(i); e = np.bincount(i, m) / c; low = np.bincount(i, m < 60) / c; sure = np.zeros(n, bool); sure[L[true]] = True; k = (c > 30) & (low > .86) & ~(sure[u // n] & sure[u % n]); g = coo_matrix((np.ones(k.sum()), (u[k] // n, u[k] % n)), shape=(n, n)); _, w = connected_components(g, directed=False); say('healed', int(k.sum())); return np.unique(w[L], return_inverse=True)[1].reshape(L.shape).astype(np.int32)
def lay():
    from skimage import segmentation, measure; from skimage.morphology import h_maxima
    X, Y = grid(WIDE, BPX); e2 = nd.uniform_filter(np.load(W_('em_pic.npy')), 2)[::2, ::2]; mem, who = np.load(W_('em_mem.npy')), np.load(W_('em_who.npy')); H = who.shape
    def part(w):
        x, y, ok = to_src(X, Y, w); E = samp(e2, x, y, .012).astype(F); M = samp(mem, x, y, .012).astype(F); S = who[np.clip((y / .012).astype(int), 0, H[0] - 1), np.clip((x / .012).astype(int), 0, H[1] - 1)]
        bad = nd.binary_dilation(nd.uniform_filter((M > 248) * F(1), 9) > .98, iterations=6); g = nd.gaussian_filter(E, 1.); M = np.where(bad, np.clip((nd.gaussian_filter(E, 6) - g) * 4, 0, 255), M).astype(np.uint8)   # (a tile of the program's membranes is missing: there the picture's own dark lines)
        D = nd.gaussian_filter(nd.distance_transform_edt(M < 70).astype(F), 1.); W = segmentation.watershed(M, measure.label(h_maxima(np.minimum(D, 14), .8))).astype(np.int32); u, i = np.unique(S, return_inverse=True); return E, np.where(S > 0, i.reshape(S.shape) + W.max(), W).astype(np.int32), ok, M, S > 0
    E, L, ok, M, true = part(0); n = int(L.max()) + 1; lost = np.zeros(n, bool); lost[np.unique(L[nd.binary_dilation(~ok, iterations=3)])] = True; lost[L[np.unravel_index(np.argmin(np.hypot(X + 6, Y + .45)), X.shape)]] = False; from2 = (lost[L] & (np.hypot(X, Y) > 9)) | ~ok; E2, L2, _, M2, t2 = part(1); true = np.where(from2, t2, true); E = np.where(from2, E2, E); M = np.where(from2, M2, M); L = np.where(from2, L2 + n, L); del E2, L2, M2   # (whoever is cut off by the section's edge gives way whole: so no seam runs through a cell)
    L = healed(L, M, true); n = int(L.max()) + 1; ix = np.arange(n); say('profiles', n, 'of another part', round(float(from2.mean()), 2))
    per = np.zeros(L.shape, bool); per[:-1] |= L[:-1] != L[1:]; per[:, :-1] |= L[:, :-1] != L[:, 1:]; far = nd.distance_transform_edt(~per).astype(F); inn = (far > 3) * F(1); m = np.maximum(nd.sum(inn, L, ix), 1); mean = lambda a: nd.sum(a * inn, L, ix) / m
    area = np.bincount(L.ravel(), minlength=n) * BPX ** 2; br = mean(E); tex = mean(np.abs(E - nd.gaussian_filter(E, 2.2))); wide = nd.maximum(far, L, ix) * 2 * BPX; peri = np.bincount(L[per], minlength=n) * BPX; mt = stations(E, far)
    low = int(np.bincount(L[(np.abs(X + 6) < .3) & (np.abs(Y + .45) < .3)]).argmax()); say('the dendrite that lends its inside', low, round(float(area[low]), 1))
    np.savez(W_('sect.npz'), L=L, E=E.astype(np.uint8), far=far.astype(np.float16), mt=mt, from2=from2, area=area, br=br, tex=tex, wide=wide, peri=peri, low=low)

# ------------------------------------------------------------------ how the tissue makes room --
_w = {}
def gold_at(X, Y):
    """how far outside the measured cell's branches (micrometres; within: below nought): all its lines where the cut goes through them"""
    if 'g' not in _w:
        z = np.load(W_('gold.npz')); P, R, n = z['P'], z['R'], z['n']; o = np.r_[0, np.cumsum(n)]; A = []
        for i in range(len(n)): p = P[o[i]:o[i + 1]] - THORN; r = R[o[i]:o[i + 1]]; t = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]; u = np.arange(0, t[-1], .04); q = np.stack([np.interp(u, t, p[:, c]) for c in range(3)], 1); r = np.interp(u, t, r); x, y, h = q[:, 0], q[:, 1] - q[:, 2] * s12 / c12, q[:, 2] / c12; k = (np.abs(x) < 30) & (np.abs(y) < 28); dh = h[k] - dip(x[k], y[k]); e = r[k] * S_(1.5, 1.2, np.abs(dh) / r[k]); A.append(np.stack([x[k], y[k], e], 1)[e > .07])
        A = np.concatenate([a for a in A if len(a)]); _w['g'] = A, cKDTree(A[:, :2])
    A, T = _w['g']; d, i = T.query(np.stack([X.ravel(), Y.ravel()], 1), k=4, workers=2); return (d - A[i, 2]).min(1).reshape(X.shape).astype(F)
def rim_real():
    """the borrowed dendrite's own upper and lower outline, over X"""
    if 'rr' not in _w:
        z = np.load(W_('sect.npz')); L = z['L']; X, Y = grid(WIDE, BPX); m = L == int(z['low']); lo = branches()[-1]; up_, dn_ = rims(lo, X[0]); c = (up_ + dn_) / 2; t, b, ok = [], [], []
        for j in range(m.shape[1]):
            k = np.where(m[:, j])[0]
            if not len(k): t.append(0); b.append(0); ok.append(0); continue
            g = np.split(k, np.where(np.diff(k) > 3)[0] + 1); g = min(g, key=lambda q: abs(Y[q[len(q) // 2], j] - c[j]) - .3 * len(q) * BPX); t.append(Y[g[0], j]); b.append(Y[g[-1], j]); ok.append(len(g) * BPX > .5)
        ok = np.array(ok, bool) & (np.array(t) - np.array(b) < 3.6); x = X[0]; g = np.where(~nd.binary_closing(ok, iterations=8))[0]; m = len(x) // 2; _w['span'] = x[max(g[g < m], default=0)] + .4, x[min(g[g > m], default=len(x) - 1)] - .4; say('it lends from', _w['span']); t = nd.median_filter(np.interp(x, x[ok], np.array(t)[ok]), 41); b = nd.median_filter(np.interp(x, x[ok], np.array(b)[ok]), 41); _w['rr'] = x, nd.gaussian_filter1d(t, 9).astype(F), nd.gaussian_filter1d(b, 9).astype(F)
    return _w['rr']
def warp():
    """where each place of the picture has its tissue from: a coarse net of steps (micrometres), the same for every plate; and the same for the insides of the branches"""
    if 'w' not in _w:
        X, Y = grid(WIDE, .04); up, lo = branches(); x, rt, rb = rim_real(); gt, gb = rims(lo, X[0]); ut, ub = rims(up, X[0]); D = np.zeros_like(X); a, b = [np.clip(nd.gaussian_filter1d(np.interp(X[0], x, q) - g, 6), -1.1, 1.1) for q, g in ((rt, gt), (rb, gb))]
        for g, o_, dl, sg in ((gt, gb, a, 1), (gb, gt, b, -1), (ut, ub, -(ut - ub) * .42, 1), (ub, ut, (ut - ub) * .42, -1)): q = sg * (Y - g); D += dl * np.where(q > 0, fall(np.maximum(q, 0) / np.maximum(1.9, 2.9 * np.abs(dl))), fall(-q / np.abs(g - o_)))
        s0, s1 = _w['span']; fold = lambda x_: s0 + (s1 - s0) * (1 - np.abs(((x_ - s0) / (s1 - s0)) % 2 - 1)); lend = lambda g1, g0, sx, v: (lambda t, b_: t + v * (b_ - t) - Y)(np.interp(sx, x, rt), np.interp(sx, x, rb)); c = Y > np.maximum(gt, (gt + ub) / 2); e = lambda v: .04 + .92 * np.clip(v, 0, 1)   # (past the borrowed dendrite's ends its inside comes again, mirrored; the upper branch wears another stretch of it, the other way round)
        sx = np.where(c, fold(-.86 * X - 1.5), fold(X)); _w['in'] = (sx - X).astype(F), np.where(c, lend(ut, ub, sx, e((ut - Y) / (ut - ub))), lend(gt, gb, sx, e((gt - Y) / (gt - gb)))).astype(F); DX = np.zeros_like(D)
        A = _w['g'][0] if 'g' in _w else (gold_at(X[:2, :2], Y[:2, :2]), _w['g'][0])[1]; k = A[:, 1] < np.interp(A[:, 0], X[0], gb) - 1.5; A = A[k][np.argsort(A[k][:, 0])]; m = Y < gb - 1.2; yc = np.interp(X[0], A[:, 0], A[:, 1]); sx = fold(X + 9); _w['in'][0][m] = (sx - X)[m]; _w['in'][1][m] = lend(0, 0, sx, .5 - .44 * np.clip((Y - yc) / 1.1, -1, 1))[m]   # (and a third one, farther down)
        h = np.minimum(thorn(X, Y), ending(X, Y)); n = np.stack(np.gradient(nd.gaussian_filter(h, 1.5), -.04, .04)); q = -.16 * fall(np.maximum(h, 0) / .55); D = D + n[0] * q; DX = DX + n[1] * q; _w['w'] = DX.astype(F), D.astype(F)
    return _w['w']
def pull(X, Y, inside=False):
    """the place in the laid section (still in the picture's own micrometres) that comes to stand here"""
    DX, DY = warp(); DX, DY = _w['in'] if inside else (DX, DY); c = [(WIDE[1] + WIDE[3] / 2 - Y) / .04 - .5, (X - WIDE[0] + WIDE[2] / 2) / .04 - .5]; return X + nd.map_coordinates(DX, c, order=1, mode='nearest'), Y + nd.map_coordinates(DY, c, order=1, mode='nearest')
def votes(L, z, px):
    """the profiles at a finer scale: every one's outline smooth; and how far each point is from the nearest other one (micrometres). L: labels px apart; z: how many times finer"""
    from scipy.special import erfinv
    sg = 1.15 if z > 1 else .75; H, W = L.shape[0] * z, L.shape[1] * z; b1, b2, who = np.zeros((H, W), F), np.zeros((H, W), F), np.zeros((H, W), np.int32); pad = 5
    for i, s in enumerate(nd.find_objects(L + 1)):
        if s is None: continue
        y0, y1, x0, x1 = max(0, s[0].start - pad), min(L.shape[0], s[0].stop + pad), max(0, s[1].start - pad), min(L.shape[1], s[1].stop + pad); a = nd.gaussian_filter((L[y0:y1, x0:x1] == i).astype(F), sg)
        if z > 1: h_, w_ = a.shape; a = nd.map_coordinates(nd.spline_filter(np.pad(a, 1, mode='edge'), 3).astype(F), np.meshgrid((np.arange(h_ * z) + .5) / z + .5, (np.arange(w_ * z) + .5) / z + .5, indexing='ij'), order=3, prefilter=False)
        q = (slice(y0 * z, y1 * z), slice(x0 * z, x1 * z)); p1, p2, w = b1[q], b2[q], who[q]; k = a > p1; p2[k] = p1[k]; p1[k] = a[k]; w[k] = i; k = ~k & (a > p2); p2[k] = a[k]
    return who, (np.sqrt(2) * sg * erfinv(np.clip(b1 - b2, 0, .9995)) * px).astype(F)

# ------------------------------------------------------------------ colours --
GOLD, BLUE = lin('#e39c49') * .90, lin('#8099d6') * .74
KIND = {'dend': ('#c9a79c', '#c4a4a0', '#cbb0a4', '#bf9f9c'), 'axon': ('#a898b0', '#b3a1a8', '#a39aae', '#b5a6a0', '#9b95ab', '#ae9ca6'), 'glia': ('#8b9b9b', '#93a09c'), 'coat': ('#54404f',), 'blood': ('#8c6a68',)}
MITO, LINE, GAPC, DENSE = lin('#a5705f') * .74, lin('#3a2830') * .55, lin('#8f7f7c') * .55, lin('#5a2138') * .55
def tints(z):
    r = np.random.default_rng(5); n = len(z['area']); a, br, tex, w, pe = z['area'], z['br'], z['tex'], z['wide'], z['peri']; rnd = 4 * np.pi * a / np.maximum(pe, .1) ** 2; kind = np.full(n, 'axon', object); kind[(w > .5) & (br > np.percentile(br, 45)) & (rnd > .16)] = 'dend'; kind[(rnd < .20) & (a > .12) & (br > np.percentile(br, 35)) & (w < .6)] = 'glia'; kind[(br < 95) & (a > .05)] = 'coat'; kind[(rnd > .2) & ((w > 2.2) & (tex < 5) | (w > 3.3))] = 'blood'
    C = np.stack([lin(KIND[k][r.integers(len(KIND[k]))]) for k in kind]) * r.uniform(.80, 1.08, (n, 1)).astype(F) * .60; return C, kind
def lay_on(c, cov, col): cov = np.clip(cov, 0, 1)[..., None].astype(F); return c * (1 - cov) + np.asarray(col, F) * cov
def band(t, a, b, p): return np.clip((b - t) / p + .5, 0, 1) - np.clip((a - t) / p + .5, 0, 1)
class Grain:
    """soft noise over places in micrometres, the same at every plate"""
    def __init__(s, seed): s.g = np.random.default_rng(seed).normal(size=(256, 256)).astype(F); s.g = nd.gaussian_filter(s.g, 1., mode='wrap'); s.g /= s.g.std()
    def __call__(s, X, Y, f): return nd.map_coordinates(s.g, [(Y * f) % 256, (X * f) % 256], order=1, mode='grid-wrap').astype(F)
def tissue(k):
    """the real section at a plate: colour (light, not its root), and how far to the next skin"""
    z = np.load(W_('sect.npz')); p = PLATES[k][2] / PX; X, Y = grid(k, p); q = p if p > .010 else p * max(2, int(round(.013 / p))); zz = int(round(q / p)); w, h = PLATES[k][2:]; nx, ny = int(np.ceil(round(w / p) / zz)), int(np.ceil(X.shape[0] / zz)); cx, cy = PLATES[k][:2]; Xq, Yq = np.meshgrid((cx - w / 2 + (np.arange(nx) + .5) * q).astype(F), (cy + h / 2 - (np.arange(ny) + .5) * q).astype(F)); a, b = pull(Xq, Yq); L0 = z['L']; L = L0[np.clip(((WIDE[1] + WIDE[3] / 2 - b) / BPX).astype(int), 0, L0.shape[0] - 1), np.clip(((a - WIDE[0] + WIDE[2] / 2) / BPX).astype(int), 0, L0.shape[1] - 1)]; mt0 = z['mt'].astype(F); C, kind = tints(z); low = int(z['low'])
    u, Li = np.unique(L, return_inverse=True); who, t = votes(Li.reshape(L.shape), zz, q); who, t = u[who][:X.shape[0], :X.shape[1]], t[:X.shape[0], :X.shape[1]]
    e0 = np.load(W_('em_pic.npy'), mmap_mode='r'); f2_, mt0 = z['from2'].astype(np.uint8), nd.gaussian_filter(mt0, .8)
    def pic(inside):
        a, b = pull(X, Y, inside); at = lambda v, o=0: nd.map_coordinates(v, [(WIDE[1] + WIDE[3] / 2 - b) / BPX - .5, (a - WIDE[0] + WIDE[2] / 2) / BPX - .5], order=o, mode='nearest'); ex, ey, _ = to_src(a, b); f2 = at(f2_) > 0; ex, ey = (np.where(f2, v, u) for u, v in zip((ex, ey), to_src(a, b, 1)[:2])); f = max(1, int(p / .006 + .3)); x0, y0 = max(0, int(ex.min() / .006) - 20), max(0, int(ey.min() / .006) - 20); e = np.asarray(e0[y0:int(ey.max() / .006) + 20, x0:int(ex.max() / .006) + 20])
        e = e[:e.shape[0] // f * f, :e.shape[1] // f * f].reshape(e.shape[0] // f, f, -1, f).mean((1, 3)).astype(F) if f > 1 else calm(e.astype(F)); E = nd.map_coordinates(e, [(ey - y0 * .006) / (.006 * f) - .5, (ex - x0 * .006) / (.006 * f) - .5], order=1, mode='nearest').astype(F); return E, S_(.42, .62, at(mt0, 1)) * S_(160, 128, nd.gaussian_filter(E, .010 / p))
    return X, Y, p, pic(False), pic(True), who, t, C, kind, low
def calm(e):
    """the electron picture's noise off, its lines kept (six steps of Perona and Malik's, 1990)"""
    for _ in range(7):
        o = np.zeros_like(e)
        for ax in (0, 1):
            for s in (1, -1): d = np.roll(e, s, ax) - e; o += np.exp(-(nd.gaussian_filter(d, .7) / 17) ** 2) * d
        e = e + .19 * o
    return e
def tone(E, lo=78., hi=188.): return (.30 + .86 * S_(lo - 30, hi + 24, E)).astype(F)

# ------------------------------------------------------------------ the face of the cut; the file --
def face():
    """how the cut lies: one level plane through the measured branches, bent a little so that it goes through their middles; level about the thorn. Written into data/br_cell.bin (lie), where the bodies read it"""
    z = np.load(W_('gold.npz')); P, R, n = z['P'], z['R'], z['n']; o = np.r_[0, np.cumsum(n)]; Q = []
    for i in range(len(n)):
        p = P[o[i]:o[i + 1]] - THORN; t = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]; u = np.arange(0, t[-1], .5); p = np.stack([np.interp(u, t, p[:, c]) for c in range(3)], 1); x, y, h = p[:, 0], p[:, 1] - p[:, 2] * s12 / c12, p[:, 2] / c12; k = (np.abs(x) < 46) & (np.abs(y) < 46)
        if ((np.abs(x) < 24) & (np.abs(y) < 24) & (h > -6)).sum() > 8: Q.append(np.stack([x, y, h], 1)[k & (h > -8) & (h < 9)])
    Q = np.concatenate(Q); A = np.c_[Q[:, :2], np.ones(len(Q))]; w = np.exp(-(np.hypot(Q[:, 0], Q[:, 1]) / 18) ** 2); a = np.linalg.lstsq(A * w[:, None], Q[:, 2] * w, rcond=None)[0]; g = np.linspace(-46, 46, 93); X, Y = np.meshgrid(g, g); f = a[0] * X + a[1] * Y + a[2]; e = Q[:, 2] - A @ a; d = np.hypot(X[..., None] - Q[:, 0], Y[..., None] - Q[:, 1]); q = np.exp(-(d / 2.6) ** 2); f = f + nd.gaussian_filter((q * e).sum(-1) / (q.sum(-1) + .25), .7); f = np.clip(f, -14, 5.9); f0 = nd.map_coordinates(f, [[46], [46]], order=1)[0]; near = fall((np.hypot(X, Y) - 1.6) / 2.6); f = f * (1 - near); say('the cut: tilt', a.round(3), 'from', f.min().round(1), 'to', f.max().round(1), 'at the thorn it was', round(float(f0), 2))
    p = os.path.join(DATA, 'br_cell.bin'); d = bytearray(gzip.decompress(open(p, 'rb').read())); n_ = struct.unpack('<I', d[4:8])[0]; H = json.loads(bytes(d[8:8 + n_])); o_, c, _ = H['arrays']['lie']; b = (8 + n_ + 3) // 4 * 4 + o_; m, w_, lo, hi = H['meta']['lie']; d[b:b + 2 * c] = np.clip((f - lo) / hi * 65535 + .5, 0, 65535).astype('<u2').tobytes(); open(p, 'wb').write(gzip.compress(bytes(d), 9, mtime=0)); _t.pop('lie', None)
def pack():
    """data/br_wall.bin: the pictures, how high each lies, and the felt that goes on beyond them (br_felt.py's, as it stands in the file). One file for a computer and for a headset"""
    sys.path[:0] = [os.path.join(HERE, *['..'] * 4, 'tools', 'forms')]; from kit import film, film_read
    old = gzip.decompress(open(os.path.join(DATA, 'br_wall.bin'), 'rb').read()); n = struct.unpack('<I', old[4:8])[0]; H = json.loads(old[8:8 + n]); b0 = (8 + n + 3) // 4 * 4; o, l, _ = H['images']['felt']; felt = old[b0 + o:b0 + o + l]; assert felt[:4] == b'RIFF'
    web = lambda a, q: (lambda b: (Image.fromarray(a).save(b, 'WEBP', method=6, quality=q), b.getvalue())[1])(io.BytesIO())
    PLATES['L'] = PLATES['K']   # (the ground behind the bodies: br_mol.py)
    for name, px, Q in (('br_wall', PX, dict(F=80, G=81, H=82)), ('br_wall_s', 1280, dict(F=70, G=71, H=75))):
        im, arr, meta = {'felt': felt}, {}, dict(H['meta'], plates=[])
        for k in PLATES:
            if not os.path.exists(W_(f'pl_{k}.npz')): continue
            z = np.load(W_(f'pl_{k}.npz')); x, y, w, h = PLATES[k]; c = z['c'].astype(F); i = Image.fromarray((np.sqrt(c) * 255 + .5).astype(np.uint8)); m = min(px, 1024 if 'deep' in z else px); i = i if m == i.width else i.resize((m, int(round(m * i.height / i.width))), Image.LANCZOS); im['c' + k] = web(np.asarray(i), Q.get(k, 82 if name == 'br_wall' else 78)); X, Y = np.meshgrid(x + (np.arange(64) / 63 - .5) * w, y - (np.arange(60) / 59 - .5) * h)
            u = dip(X.astype(F), Y.astype(F)) - (float(z['deep']) if 'deep' in z else 0); lo, hi = float(u.min()) - .001, float(u.max()) + .001; arr['f' + k] = np.clip((u - lo) / (hi - lo) * 255 + .5, 0, 255).astype(np.uint8).ravel(); meta['plates'].append({'k': k, 'x': x + THORN[0], 'y': y + THORN[1], 'w': w, 'h': h, 'lo': lo, 'hi': hi, 'far': [64, 60], 'deep': int('deep' in z)}); say(name, k, i.size, len(im['c' + k]))
        film(os.path.join(DATA, name + '.bin'), arrays=arr, images=im, meta=meta)

# ------------------------------------------------------------------ what is in the ending and the thorn: once, for the pictures and for the bodies (br_near.py) --
RV = .0200   # (a bag's outside)
def P_(s, h): s = np.asarray(s, F); x = s - .035; sl = -.32 * s; n = np.sqrt(1 + sl * sl); return x - sl / n * h, mid_y(x) + h / n   # (along the gap and over its middle, to X and Y)
MITO_ = [((-.27, .66), (.255, .094), .42)]   # (the power stations of the ending: middle, half length and half width, turn)
SAC = [([(-.17, -.33), (-.10, -.40), (-.02, -.425), (.05, -.41)], .019), ([(-.15, -.40), (-.08, -.465), (.0, -.485), (.05, -.47)], .017), ([(.05, -.41), (.075, -.47), (.05, -.54), (.035, -.66), (.085, -.82), (.13, -.98), (.17, -1.12), (.20, -1.36), (.30, -1.62), (.62, -1.80)], .0135)]   # (the sac of smooth reticulum: flat bags in the foot of the head, and the thin way down the neck)
def bags():
    """the bags of messenger: x, y, z (micrometres; z: before the cut), and which stand at the skin"""
    if 'bags' in _w: return _w['bags']
    r = np.random.default_rng(12); L = []; free = lambda p: all((p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2 > (2 * RV + .0035) ** 2 for q in L)
    for i, s in enumerate(np.arange(-4, 5) * .0475): x, y = P_(s + r.uniform(-.004, .004) * (i != 4), GAP / 2 + SKIN + .0025 + RV); L.append((float(x), float(y), [-.006, .004, -.008, .002, 0., -.004, .006, -.007, .003][i], 1))
    for z in (-.047, -.093): 
        for s in np.arange(-4, 5) * .049 + .02: x, y = P_(s + r.uniform(-.008, .008), GAP / 2 + SKIN + .003 + RV); L.append((float(x), float(y), z + r.uniform(-.004, .004), 1))
    for t in range(52000):
        x, y, z = r.uniform(-.62, .62), r.uniform(.03, .98), r.uniform(-.12, .010); z = -.0225 if -.0215 < z < -.0125 else z; s = (x + .035); h = over(np.array([x], F), np.array([y], F))[0]
        if h < .066 or ending(np.array([[x]], F), np.array([[y]], F))[0, 0] > -RV - .012 or min(blob(np.array(x), np.array(y), c, a, 2.2, w) for c, a, w in MITO_) < RV + .010: continue
        near_ = np.exp(-(np.hypot(s / .30, (h - .05) / .27)) ** 2); 
        if r.random() < .05 + .95 * near_ and free((x, y, z)): L.append((x, y, z, 0))
    _w['bags'] = np.array(L); say('bags', len(L), 'cut', (np.abs(_w['bags'][:, 2]) < RV).sum()); return _w['bags']
def actin():
    """the thorn's fine net: threads that come up the neck and branch, 70 degrees at a time, till under the felt: lists of points (x, y, z)"""
    if 'act' in _w: return _w['act']
    r = np.random.default_rng(7); O = []; q = [(np.array([x, y]), w, 0, z) for x, y, w, z in ((.10, -.98, 1.75, -.01), (.06, -.92, 1.68, -.03), (.13, -1.05, 1.9, -.05), (.03, -.70, 1.62, .0), (.05, -.64, 1.45, -.04), (.0, -.60, 1.8, -.02), (.07, -.62, 1.2, -.06), (-.02, -.58, 2.1, -.05))] + [(np.array([x, y]), w, 1, z) for x, y, w, z in ((-.20, -.27, 1.3, -.008), (-.10, -.30, 1.9, -.022), (.02, -.26, 1.45, -.012), (.12, -.30, 1.75, -.030), (.21, -.25, 1.6, -.010), (-.27, -.22, 1.1, -.035), (-.04, -.22, 1.2, -.040))]; ok = lambda p, top: thorn(np.array([[p[0]]], F), np.array([[p[1]]], F))[0, 0] < -.012 and over(np.array([p[0]], F), np.array([p[1]], F))[0] < top   # (one thread in four comes up to the felt, the others end lower: beneath the gap it is nearly empty)
    while q and len(O) < 210:
        p, w, g, z = q.pop(0); P = [(*p, z)]; bend = r.normal(0, 1.5); n = int(r.integers(9, 26)); dz = r.normal(0, .12); top = -.045 if r.random() < .25 else -.135
        for i in range(n):
            p = p + .012 * np.array([np.cos(w), np.sin(w)]); w += bend * .012 * 4 * .2 + r.normal(0, .02); z += dz * .012
            if not ok(p, top): break
            P.append((*p, z))
            if i > 2 and g < 7 and r.random() < .20: q.append((p.copy(), w + 1.22 * r.choice([-1, 1]) + r.normal(0, .08), g + 1, z))
        if len(P) > 3: O.append(np.array(P))
    say('threads of actin', len(O)); _w['act'] = O; return O
def station(X, Y, c, a, w, seed, p, col, wet=1.):
    """a power station cut open: two skins, and folds of the inner one that begin at it"""
    d = blob(X, Y, c, a, 2.3, w) + .006 * np.sin(9 * X / a[1] * .3 + seed) * .5; ca, sa = np.cos(w), np.sin(w); u, v = (X - c[0]) * ca + (Y - c[1]) * sa, -(X - c[0]) * sa + (Y - c[1]) * ca; r = np.random.default_rng(seed); inner = d + .017; lum = np.full(X.shape, 9., F); n = int(2 * a[0] / .040)
    for i in range(n): x = -a[0] + (i + .5) * 2 * a[0] / n; h = a[1] * (1 - abs(x / a[0]) ** 2.3) ** (1 / 2.3) if abs(x) < a[0] else 0; s = 1 if (i + (r.random() < .2)) % 2 else -1; deep = r.uniform(1.0, 1.72) * h; f = r.normal(0, .010); P = [(x, s * h), (x + f, s * (h - deep * .5)), (x + r.normal(0, .010), s * (h - deep))]; lum = np.minimum(lum, hose(u, v, *curve(P, [.0052, .0058, .0072], 7)))
    lum = smin(lum, -(inner + .0) - .0, .008); m = LINE * 1.0 + np.array([.045, .008, .0], F); out = col
    out = lay_on(out, .5 - d / p, MITO * .92); g = np.maximum(lum, inner); out = lay_on(out, (.5 - d / p) * np.clip(.5 - lum / p, 0, 1), MITO * 1.55 + .05)   # (the space between the skins runs on into the folds)
    out = lay_on(out, (.5 - (d + .004) / p) * band(lum, 0, .0058, p), m); return lay_on(out, band(d, -.0062, .001, p), m)
_g = [Grain(3), Grain(4)]
def hero(X, Y, p, c, gold_c):
    """the thorn and the ending over the tissue. gold_c: what the gold is at each place"""
    dT, dE, h = thorn(X, Y), ending(X, Y), over(X, Y); root = S_(-1.02, -1.22, Y); s = X + .035; g1 = _g[0](X, Y, 34.) * .6 + _g[1](X, Y, 90.) * .4; fine = S_(.016, .006, p)
    # the blue one: a clear pale ground, a little denser towards the gap
    b = BLUE[None, None] * (1.0 - .16 * np.exp(-((h - .06) / .20) ** 2) + .055 * g1)[..., None] * (1 - .10 * S_(-.06, 0, dE))[..., None]; c = lay_on(c, .5 - dE / p, b); t = gold_c * (1 + .03 * g1)[..., None]; c = lay_on(c, (.5 - dT / p) * (1 - root), t)
    # the sac and its way down the neck; the net of actin
    sac = np.full(X.shape, 9., F)
    for P, R in SAC: sac = np.minimum(sac, hose(X, Y, *curve(P, [R] * len(P), 30)))
    if p < .02:
        ink = np.zeros(X.shape, F)
        for P in actin():
            P = P + np.stack([.004 * np.sin(np.arange(len(P)) * .55 + P[0, 0] * 900), .004 * np.cos(np.arange(len(P)) * .47 + P[0, 1] * 700), 0 * P[:, 2]], 1)
            x0, x1, y0, y1 = P[:, 0].min() - .02, P[:, 0].max() + .02, P[:, 1].min() - .02, P[:, 1].max() + .02; i0, i1, j0, j1 = [int(np.clip(v, 0, m)) for v, m in (((Y[0, 0] - y1) / p, X.shape[0]), ((Y[0, 0] - y0) / p + 1, X.shape[0]), ((x0 - X[0, 0]) / p, X.shape[1]), ((x1 - X[0, 0]) / p + 1, X.shape[1]))]
            if i1 <= i0 or j1 <= j0: continue
            q = (slice(i0, i1), slice(j0, j1)); d = hose(X[q], Y[q], P[:, :2], [.0029] * len(P)); a = np.clip(.5 - d / p, 0, 1) * np.clip(.0072 / p, 0, 1) * (1 - .55 * S_(.0, -.07, P[:, 2].mean())); ink[q] = np.maximum(ink[q], a)
        c = lay_on(c, ink * .70, lin('#c87f3c') * .86)
    c = lay_on(c, .5 - sac / p, GOLD * np.array([.95, 1.0, 1.25], F)); c = lay_on(c, band(sac, -.0050, .0010, p), lin('#8a5a34') * .55)
    # under the skin of the thorn the felt: dark, thick, all along; granular, with a sharp upper and a loose lower edge
    end = S_(ACT + .012, ACT - .018, np.abs(s)); low = -GAP / 2 - SKIN; dn = low - h; f = end * band(dn, -.002, .034 + .004 * _g[1](X, Y, 40.), max(p, .007)) * (.93 + .05 * fine * _g[1](X, Y, 160.)); c = lay_on(c, f, DENSE)
    c = lay_on(c, end * (h < 0) * .22 * np.exp(-np.maximum(dn - .034, 0) / .035) * (dn > .03), DENSE * 1.6)
    for (a, r_, w) in MITO_: c = station(X, Y, a, r_, w, 3, p, c)
    # the bags, as the molecules' picture has them (br_mol.py), so that one passes into the other unseen: those at the skin first; between them the small dark tufts of the zone
    B = bags(); up = h - GAP / 2 - SKIN; tuft = end * np.exp(-np.maximum(up, 0) / .013) * (up > -.001) * (.5 + .5 * np.cos(2 * np.pi * (s / .0475 + .5))) ** 2 * .75; c = lay_on(c, tuft * (dE < 0), lin('#3b3f78') * .5)
    for x, y, z, k in B[np.argsort(B[:, 2])]:
        if z < -.062: continue
        i0, i1, j0, j1 = [int(v) for v in ((Y[0, 0] - y - .03) / p, (Y[0, 0] - y + .03) / p + 2, (x - .03 - X[0, 0]) / p, (x + .03 - X[0, 0]) / p + 2)]
        if i1 < 1 or j1 < 1 or i0 >= X.shape[0] or j0 >= X.shape[1]: continue
        q = (slice(max(i0, 0), i1), slice(max(j0, 0), j1)); d = np.hypot(X[q] - x, Y[q] - y); cut = abs(z) < RV * .80
        if cut: R = np.sqrt(RV ** 2 - z * z); Ri = np.sqrt(max((RV - .0055) ** 2 - z * z, 0)); lit = (.86 + .16 * np.clip(((Y[q] - y) - .6 * (X[q] - x)) / RV, -1, 1))[..., None]; w = lay_on(c[q], .5 - (d - R) / p, lin('#dbe1ee') * .74 * lit); w = lay_on(w, .5 - (d - (R + Ri) / 2 - .0006) / p, lin('#8a90a8') * .56); c[q] = lay_on(w, .5 - (d - Ri) / p, lin('#eba63f') * .90)
        elif z < 0: a = .80 * np.exp(min(z + RV, 0) / .030); w = np.clip(.5 - (d - RV) / p, 0, 1); lit = (.84 + .20 * np.clip(((Y[q] - y) - .6 * (X[q] - x)) / RV, -1, 1) - .22 * np.clip(d / RV, 0, 1) ** 4)[..., None]; c[q] = lay_on(c[q], w * a, lin('#dbe1ee') * .80 * lit)
    # the two skins and the gap between
    n = lin('#2b2f58') * .5; m = lin('#6b3a20') * .42; c = lay_on(c, band(dE, -SKIN, .0008, p), n); c = lay_on(c, band(dT, -SKIN, .0008, p) * (1 - root), m)
    gap = (np.abs(h) < GAP / 2) & (np.abs(s) < .33) & (dE < .06) & (dT < .06); c = lay_on(c, gap * np.clip((GAP / 2 - np.abs(h)) / p + .5, 0, 1) * S_(.325, .29, np.abs(s)), lin('#f4e9d6') * .82); return c, dT, dE
def paint(k):
    X, Y, p, (E, M), (Ei, Mi), who, t, C, kind, low = tissue(k); g = gold_at(X, Y) + .035 * _g[0](X, Y, 1.6) + .012 * _g[1](X, Y, 5.); T = tone(E); lo = branches()[-1][0]; o = np.argsort(lo[:, 0]); far = np.where((who == low) & (Y < np.interp(X[0], lo[o, 0], lo[o, 1])[None] + 1.9) & (X > -13.5), -t, .3)
    g = np.minimum(g, far); dT = thorn(X, Y); inside = smin(g, dT, .16); c = C[who] * T[..., None]; c = lay_on(c, M * .60, MITO * T[..., None] * 1.15)
    # what the gold is: the borrowed dendrite's own inside, its threads and power stations, brighter in the middle than along its skin
    Ti = tone(Ei); D = np.clip((Ei - nd.gaussian_filter(Ei, .11 / p)) / 40, -1.2, .6); G = GOLD * ((.80 + .20 * S_(-.02, -.55, g)) * (1 + .34 * D) * (.93 + .07 * _g[0](X, Y, .8)))[..., None]; G = lay_on(G, Mi * .62, lin('#a9743c') * .72 * (Ti * 1.2)[..., None]); c = lay_on(c, .5 - inside / p, G)
    # skins: two dark lines with a pale one between where the picture can hold them; one where it cannot
    a = np.where(np.minimum(g, dT) < .012, 9., t); fine = S_(.012, .005, p); c = lay_on(c, band(a, -.002, .0135, max(p, .004)) * .92, LINE); c = lay_on(c, fine * band(a, -.002, .0052, max(p, .003)) * .75, GAPC); c = lay_on(c, band(np.abs(inside), -.001, .0078, p) * S_(-.004, .02, dT), lin('#4a2c1a') * .4)
    c, dT, dE = hero(X, Y, p, c, G); k += '0' * (k == 'K'); np.savez(W_(f'pl_{k}.npz'), c=np.clip(c, 0, 1).astype(np.float16)); im = Image.fromarray((np.sqrt(np.clip(c, 0, 1)) * 255 + .5).astype(np.uint8)); im.save(W_(f'pl_{k}.png')); say(k, 'painted', im.size, 'mean', round(float(c.mean()), 3))
if __name__ == '__main__':
    a = sys.argv[1:]
    if a[0] == 'fetch': fetch()
    if a[0] == 'lay': lay()
    if a[0] == 'face': face()
    if a[0] == 'pack': pack()
    if a[0] == 'paint': [paint(k) for k in (a[1:] or PLATES)]
