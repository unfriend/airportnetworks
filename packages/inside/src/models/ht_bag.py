"""The heart's bag, slit from top to bottom and laid open, and the great vessels: data/ht_bag.bin.
    node tools/forms/python.mjs packages/inside/src/models/ht_bag.py [--quick]        about a minute; pictures to look at: $WORK/ht_bag
Sources: the heart (after Rodero et al. 2021, CC BY 4.0) and the trunk round it as they stand in data/organs_fine.bin; the vessels' courses are the figures' own (organs_chest.py, after BodyParts3D, CC BY 4.0). What is made here is ours: how the vessels end, how the bag lies.
The bag (pericardium): a thin, tough, moist skin. It is slit down the front, its two flaps are turned outward and lie on the lungs; how they lie is worked out as cloth is (`laid`): a sheet hung at the bag's rim falls over what is there.
The vessels: the aorta with its arch and three branches; the artery to the lungs, which forks under the arch, one branch behind the aorta to her right lung, one over to her left; the upper hollow vein on her right. Each thicker by a hair than the one the trunk has, which it covers; where one is cut
one sees its wall. Frame: millimetres of each figure's own (sets/organs.js), w and m. On the page: `HT.bag` (sets/ht_chest.js)."""
import os, sys, tempfile; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../tools/forms')); sys.path.append(HERE)
WORK = os.environ.get('WORK') or tempfile.mkdtemp(); OUT = WORK + '/ht_bag'; os.makedirs(OUT, exist_ok=True); os.environ['INSIDE_WORK'] = OUT; os.environ['INSIDE_LOOK'] = OUT
from kit import *
import numba as nb
import organs_heart as OH, organs_chest as CH
from organs_base import look, home
from organs_way import along
from scipy import ndimage as nd
from scipy.spatial import cKDTree
QUICK = '--quick' in sys.argv; N1, N2 = Noise(7), Noise(23); KEY = norm(np.array([-.62, .62, .72])); hp = lambda *v: np.stack(np.broadcast_arrays(*v), -1).astype(F)
P, T, UV, *_ = OH.measured(); P = P.astype(F)
# ------------------------------------------------- the trunk as it stands there --
RAW_ = gzip.decompress(open(os.path.join(HERE, '../../data/organs_fine.bin'), 'rb').read()); n_ = struct.unpack('<I', RAW_[4:8])[0]; HEAD = json.loads(RAW_[8:8 + n_]); B0 = (8 + n_ + 3) // 4 * 4; KEYS = ['heart', 'lungs', 'fat']; LUNGS, FAT = 6, 5
def geo(k):
    a = HEAD['meshes'][k][0]; lo, s = np.array(a['box'][0]), np.array(a['box'][1]); g = lambda n, t, c: np.frombuffer(RAW_, t, a['arrays'][n][1], B0 + a['arrays'][n][0]).reshape(-1, c); ix = '<u4' if a['arrays']['index'][2] == 'u32' else '<u2'
    return (g('position', '<u2', 3) / 65535 * s + lo).astype(F), g('index', ix, 3).astype(np.int64), (g('aCol', 'u1', 4)[:, :3] / 255.).astype(F) ** 2, g('aUv', '<u2', 2) / 65535, g('aKind', 'u1', 4) if 'aKind' in a['arrays'] else None
def aside(p, kz, mid, way=1):     # (as one comes to the heart the lungs' edges are drawn aside: sets/organs.js, uAside)
    q = p[:, :2] - mid; r = np.hypot(*q.T); u = q / np.maximum(r, 8)[:, None]
    if way > 0: o = p.copy(); o[:, :2] += u * (20 * kz / 255 * np.exp(-r * r / 78 ** 2))[:, None]; return o
    r0 = r.copy()
    for _ in range(30): r0 = r - 20 * kz / 255 * np.exp(-r0 * r0 / 78 ** 2)
    o = p.copy(); o[:, :2] = mid + q / np.maximum(r, 1e-6)[:, None] * np.maximum(r0, 0)[:, None]; return o
# ----------------------------------------------------------------- the vessels --
WALL = {'aorta': 1.9, 'pulm': 1.3, 'cava': .8}
CW = None
def vessels(k, heart, C_, heart_w):
    out = []; fs = []
    for n, L_ in CH.courses(k).items():
        L_ = [np.column_stack([home(k, q[:, :3]), q[:, 3]]) for q in L_]; C = [along(q, 1.0) for q in L_]; C = [np.column_stack([nd.gaussian_filter1d(c[:, i], 5, mode='nearest') for i in range(4)]) for c in C]; ends = []
        if n in ('aorta', 'pulm'):     # (it stands round what the measured heart has of it, down into the fat at its root: as wide as that is there, and a hair more)
            c = C[0]; t = norm(c[0, :3] - c[6, :3]); low = c[0, :3] + t * np.arange(4, 0, -1)[:, None]
            if n == 'pulm':     # (the heart's own trunk leaves it upright, before it leans over: its middle there, as she has it)
                yy = np.arange(1253., 1267.); xx = np.interp(yy, [1253, 1258, 1266], [5., 4., 1.5]); w2k = np.linalg.solve(np.r_[CW.T, [[0, 0, 0, 1]]].T, np.r_[C_.T, [[0, 0, 0, 1]]].T); q = raster([heart_w], np.arange(-30, 40, 1.), np.arange(1230, 1290, 1.), 1.); zz = nd.gaussian_filter1d(nd.map_coordinates(q, [yy - 1230, xx + 30], order=1), 4) - 15.; low = (np.column_stack([xx, yy, zz, np.ones(len(yy))]) @ w2k)[:, :3]; c = c[11:]
            c = np.concatenate([np.column_stack([low, np.full(len(low), 15.8 if n == 'pulm' else c[0, 3])]), c]); w9 = smoothstep(len(low) + 16, len(low) + 6, np.arange(len(c)))[:, None]; c[:, :3] = c[:, :3] * (1 - w9) + w9 * np.stack([nd.gaussian_filter1d(c[:, i], 4, mode='nearest') for i in range(3)], 1); T_ = norm(np.gradient(c[:, :3], axis=0)); top = 40
            for i in range(top): v = heart.pos - c[i, :3]; a = v @ T_[i]; q = np.linalg.norm(v - a[:, None] * T_[i], axis=1); ok = (np.abs(a) < 1.6) & (q < 1.45 * c[min(i + 8, top), 3]) & (v @ np.array([0, .2, 1.]) > -4); c[i, 3] = min(np.percentile(q[ok], 80), 16.6 if k == 'w' else 18.) if ok.sum() > 12 else c[i, 3]
            r0 = nd.gaussian_filter1d(nd.median_filter(c[:top, 3], 7, mode='nearest'), 3, mode='nearest'); k_ = smoothstep(top - 1, top - 12, np.arange(top)); c[:top, 3] = r0 * k_ + c[:top, 3] * (1 - k_); c[:, 3] = nd.gaussian_filter1d(c[:, 3], 3, mode='nearest'); c[:9, 3] *= np.linspace(.80, 1, 9); say(k, n, 'its root, mm wide', c[:top:6, 3].round(1).tolist()); C[0] = c
        for j, c in enumerate(C):
            for e in ((1,) if j or n != 'cava' else (1,)):
                i = len(c) - 5; t = norm(c[i, :3] - c[i - 4, :3]); t = norm(t + .22 * norm(np.array([.3, .5, .8]) - t * np.dot(t, [.3, .5, .8]))); ends.append((c[i, :3], t, c[i, 3]))
        A = np.concatenate(C); own = np.concatenate([np.full(len(c), j) for j, c in enumerate(C)]); at = np.concatenate([np.arange(len(c)) for c in C]).astype(F); lo, hi = A[:, :3].min(0) - A[:, 3].max() - 3, A[:, :3].max(0) + A[:, 3].max() + 3; trees = [cKDTree(c[:, :3]) for c in C]; w_ = WALL[n]
        def f(X):
            X = np.asarray(X, float); sh = X.shape[:-1]; Y = X.reshape(-1, 3); d = np.full(len(Y), 40.); a = np.full(len(Y), 40.)
            for c, tr in zip(C, trees):
                q, i = tr.query(Y, distance_upper_bound=26, workers=2); i = np.minimum(i, len(c) - 1); q = np.minimum(q, 26) - c[i, 3] - .7; g = Y * [1 / 9., 1 / 9., 1 / 9.]; q = q - (.35 if n == 'aorta' else .5 if n == 'pulm' else 1.0) * N1.fbm(g.astype(F), 1., 2) - (.9 if n == 'cava' else 0) * np.sin(i / 7. + 1) * .5; d = smin(d, q, 5.0)
            for E, t, r in ends:
                v = Y - E; pl = v @ t; near = np.linalg.norm(v, axis=1) < 2.6 * r + 6; ax = np.linalg.norm(v - (v @ t)[:, None] * t, axis=1); lum = np.maximum(ax - (r + .5 - w_), -(pl + 11)); d = np.where(near, np.maximum(np.maximum(d, pl), -lum), d)
            return d.reshape(sh).astype(F)
        fs.append(f); m = solid(f, lo, hi, 1.1 if QUICK else .85, 4600 if n == 'aorta' else 3000, least=400); X = m.pos.astype(float); col = {'aorta': '#dcb195', 'pulm': '#b18a9c', 'cava': '#77587e'}[n]; j = np.concatenate([(t.query(X)[0] - 0)[:, None] for t in trees], 1).argmin(1); c = np.tile(lin(col), (len(X), 1)); g = N2.fbm((X / 14).astype(F), 1., 3); c = c * (1 + .22 * g[:, None]) * np.where(g[:, None] > 0, [[1.03, 1.0, .95]], [[1.0, .95, .97]])
        inn = np.zeros(len(X)); cut = np.zeros(len(X))
        for E, t, r in ends: v = X - E; pl = v @ t; ax = np.linalg.norm(v - pl[:, None] * t, axis=1); inn = np.maximum(inn, (ax < r + .5 - w_ * .55) * (pl < -.15) * (pl > -11.6) * (((v - pl[:, None] * t) * m.nrm).sum(1) < 0)); cut = np.maximum(cut, smoothstep(-.55, -.12, pl) * (np.linalg.norm(v, axis=1) < 1.6 * r))
        c = c * (1 - inn[:, None]) + lin('#7a2a24') * inn[:, None]; c = c * (1 - cut[:, None]) + lin({'aorta': '#f0dcb8', 'pulm': '#e4c8c2', 'cava': '#c49aa8'}[n]) * cut[:, None]
        m.set(col=c.astype(F), rough=np.full(len(X), .40, F), paint=np.full(len(X), {'aorta': 26, 'pulm': 28, 'cava': 27}[n], F), organ=np.full(len(X), 18 if n == 'aorta' else 19, F), kz=np.zeros(len(X), F)); m.name = n; out.append(m); say(k, n, m.tris)
    return out, lambda X: np.min([f(X) for f in fs], 0)
# ------------------------------------------------------------- the bag, laid open --
@nb.njit(cache=True)
def _fall(X, fixed, L, S, B, Z, x0, y0, h, free, steps, seed):
    """A sheet of nr by nc corners falls (down is -z) on a height map; L, S, B: how long its sides, slants and doubled sides are."""
    nr, nc = X.shape[:2]; V = np.zeros_like(X); W = np.where(fixed, 0., 1.); g = -.05
    def pull(X, a, b, c, d, l, k):
        dx = X[c, d, 0] - X[a, b, 0]; dy = X[c, d, 1] - X[a, b, 1]; dz = X[c, d, 2] - X[a, b, 2]; q = (dx * dx + dy * dy + dz * dz) ** .5 + 1e-9; wa, wb = W[a, b], W[c, d]
        if wa + wb == 0: return
        e = k * (q - l) / q / (wa + wb); X[a, b, 0] += wa * e * dx; X[a, b, 1] += wa * e * dy; X[a, b, 2] += wa * e * dz; X[c, d, 0] -= wb * e * dx; X[c, d, 1] -= wb * e * dy; X[c, d, 2] -= wb * e * dz
    for it in range(steps):
        O = X.copy()
        for i in range(nr):
            for j in range(nc):
                if W[i, j] > 0:
                    for c in range(3): X[i, j, c] += V[i, j, c] * .985
                    X[i, j, 2] += g
        for sub in range(6):
            for i in range(nr):
                for j in range(nc):
                    if j + 1 < nc: pull(X, i, j, i, j + 1, L[i, j, 0], 1.)
                    if i + 1 < nr: pull(X, i, j, i + 1, j, L[i, j, 1], 1.)
                    if i + 1 < nr and j + 1 < nc: pull(X, i, j, i + 1, j + 1, S[i, j, 0], .5); pull(X, i + 1, j, i, j + 1, S[i, j, 1], .5)
                    if j + 2 < nc: pull(X, i, j, i, j + 2, B[i, j, 0], .45)
                    if i + 2 < nr: pull(X, i, j, i + 2, j, B[i, j, 1], .35)
            for i in range(nr):
                for j in range(nc):
                    if W[i, j] > 0 and free[i, j] > 0:
                        fx = (X[i, j, 0] - x0) / h; fy = (X[i, j, 1] - y0) / h; a = int(fx); b = int(fy)
                        if a < 0 or b < 0 or a >= Z.shape[1] - 1 or b >= Z.shape[0] - 1: continue
                        fx -= a; fy -= b; z = (Z[b, a] * (1 - fx) + Z[b, a + 1] * fx) * (1 - fy) + (Z[b + 1, a] * (1 - fx) + Z[b + 1, a + 1] * fx) * fy + .7
                        if X[i, j, 2] < z:
                            X[i, j, 2] += (z - X[i, j, 2]) * free[i, j]
                            for c in range(2): X[i, j, c] += .35 * (O[i, j, c] - X[i, j, c])
        for i in range(nr):
            for j in range(nc):
                for c in range(3): V[i, j, c] = X[i, j, c] - O[i, j, c]
    return X
def raster(ms, x, y, h):     # how high things stand, seen from before the figure
    s = Scene(ms); X, Y = np.meshgrid(x, y); o = hp(X.ravel(), Y.ravel(), 400.); d = s.e.run(o, np.broadcast_to(np.array([0, 0, -1.], F), o.shape).astype(F).copy(), query='DISTANCE'); return np.where(d < 1e30, 400. - d, -200.).reshape(X.shape)
def laid(k, trunk, heart, ves):
    h = .8; y0, y1 = (1140, 1350) if k == 'w' else (1280, 1500); x = np.arange(-130, 150, h); y = np.arange(y0, y1, h); Zh = raster([heart], x, y, h); Za = raster([trunk, heart] + ves, x, y, h); body = Zh > -100; body[:, :] &= True; lab, n = nd.label(nd.binary_opening(body, iterations=14)); big = lab == (np.bincount(lab.ravel())[1:].argmax() + 1); wide = nd.binary_dilation(big, iterations=int(5 / h)); wide = nd.gaussian_filter(wide.astype(float), 6 / h)
    Zc = nd.grey_closing(np.maximum(Za, -60), size=int(13 / h)); Zc = nd.gaussian_filter(Zc, 1.6 / h); cy, cx = (np.argwhere(big).mean(0) * h + [y0, x[0]]); flaps = []
    # its rim: where the heart's outline ends, seen from before; from its foot on the diaphragm up to where the vessels go through
    from skimage import measure as SM
    c = max(SM.find_contours(wide, .5), key=len) * h + [y0, x[0]]; ang = np.degrees(np.arctan2(c[:, 0] - cy, c[:, 1] - cx)) % 360; o = np.argsort(ang); ang, c = ang[o], c[o]; rim = lambda a: np.stack([np.interp(np.asarray(a) % 360, ang, nd.gaussian_filter1d(c[:, i], 9, mode='wrap')) for i in (1, 0)], -1)
    for side, (a0, a1), long in (('right', (246., 146.), 44.), ('left', (-62., 60.), 40.)):
        a = np.linspace(a0, a1, 400); q = rim(a); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))]; st = 1.9; nr = int(s[-1] / st) + 1; t = np.linspace(0, s[-1], nr); A = np.stack([np.interp(t, s, nd.gaussian_filter1d(q[:, i], 14, mode='nearest')) for i in range(2)], 1); nrm = np.gradient(A, axis=0); nrm = norm(np.stack([nrm[:, 1], -nrm[:, 0]], 1)); nrm *= np.sign(((A - [cx, cy]) * nrm).sum(1).mean()); nrm = norm(np.stack([nd.gaussian_filter1d(nrm[:, i], 5, mode='nearest') for i in range(2)], 1)); u = t / s[-1]
        # how long it is: cut by hand, so its edge wanders, and rounder at both ends
        Lg = long * np.clip(np.sin(np.pi * np.clip(u, 0, 1)), 0, 1) ** .42 * (1 + .13 * np.sin(5.1 * u + (1.1 if side == 'right' else 3.)) + .06 * np.sin(13. * u + 2) + .035 * np.sin(31. * u) + .02 * np.sin(67. * u)) + 3; nc = 24; v = np.linspace(0, 1, nc)
        z0 = np.interp(np.arange(nr), np.arange(nr), nd.gaussian_filter1d(nd.map_coordinates(Zc, [(A[:, 1] + 3 * nrm[:, 1] - y0) / h, (A[:, 0] + 3 * nrm[:, 0] - x[0]) / h], order=1), 5)) - 9.; l = Lg[:, None] * v[None]; full = 1 + .055 * np.sin(u * 23. + 1.7 * np.sin(7 * u))[:, None] * smoothstep(0, .5, v)[None] + .03
        O2 = A[:, None] + nrm[:, None] * l[..., None]; d = lambda a, b: np.linalg.norm(a - b, axis=-1); al_ = np.maximum(d(A[1:], A[:-1]), .2)[:, None]; out_ = d(A[1:, None] + nrm[1:, None] * (.5 * (l[1:] + l[:-1]))[..., None], A[:-1, None] + nrm[:-1, None] * (.5 * (l[1:] + l[:-1]))[..., None]); go = al_ + (out_ - al_) * .86; go = go * full[:-1]     # (it is a little too short for the way round outside, and here and there a little too long: so it draws taut there and lies in soft folds here)
        L = np.zeros((nr, nc, 2)); S = np.zeros((nr, nc, 2)); B = np.zeros((nr, nc, 2)); L[:, :-1, 0] = np.diff(l, axis=1); L[:-1, :, 1] = np.hypot(go, np.diff(l, axis=0)); g1 = .5 * (go[:, 1:] + go[:, :-1]); S[:-1, :-1, 0] = np.hypot(g1, l[1:, 1:] - l[:-1, :-1]); S[:-1, :-1, 1] = np.hypot(g1, l[:-1, 1:] - l[1:, :-1]); B[:, :-2, 0] = l[:, 2:] - l[:, :-2]; B[:-2, :, 1] = np.hypot(go[1:] + go[:-1], l[2:] - l[:-2])
        X = np.zeros((nr, nc, 3)); X[..., :2] = A[:, None] + nrm[:, None] * (l * .9)[..., None]; X[..., 2] = np.where(l < 14, z0[:, None] + .8 * l, 0) + np.where(l >= 14, np.maximum(nd.map_coordinates(Zc, [(X[..., 1].ravel() - y0) / h, (X[..., 0].ravel() - x[0]) / h], order=1, mode='nearest').reshape(nr, nc) + 3, z0[:, None] + 9), 0); X[:, :2, :2] = A[:, None] + nrm[:, None] * (l[:, :2] * .3)[..., None]; fixed = np.zeros((nr, nc), bool); fixed[:, :2] = True; free = np.broadcast_to(smoothstep(.10, .24, v)[None], (nr, nc)).copy(); X = _fall(X, fixed, L, S, B, Zc, float(x[0]), float(y0), h, free, 500 if QUICK else 1400, 3)
        X = np.stack([nd.gaussian_filter(X[..., i], (.8, .6), mode='nearest') for i in range(3)], -1); say(k, side, 'flap', nr, nc, 'over the lungs by mm', np.percentile(X[:, 8:, 2] - nd.map_coordinates(Za, [(X[:, 8:, 1].ravel() - y0) / h, (X[:, 8:, 0].ravel() - x[0]) / h], order=1).reshape(nr, -1), [5, 50, 95]).round(1))
        # both its faces, and its cut edge: eight tenths of a millimetre thick, a little fuller at the edge
        gu, gv = np.gradient(X, axis=0), np.gradient(X, axis=1); N = norm(np.cross(gu, gv)); N *= np.sign(N[:, 10:, 2].mean()); th = (.40 + .35 * smoothstep(.93, .99, v))[None, :, None] * np.where(np.arange(nc)[None, :, None] == nc - 1, .2, 1.); i, j = np.meshgrid(np.arange(nr - 1), np.arange(nc - 1), indexing='ij'); p = (i * nc + j).ravel(); q4 = np.stack([p, p + 1, p + nc + 1, p, p + nc + 1, p + nc], 1).reshape(-1, 3); up = X + N * th; dn = X - N * th; m = nr * nc
        f = np.cross(up.reshape(-1, 3)[q4[:, 1]] - up.reshape(-1, 3)[q4[:, 0]], up.reshape(-1, 3)[q4[:, 2]] - up.reshape(-1, 3)[q4[:, 0]]); q4 = q4 if (f * N.reshape(-1, 3)[q4[:, 0]]).sum() > 0 else q4[:, ::-1]; low = np.repeat(((np.arange(nc - 1) > nc - 6)[None] | (np.arange(nr - 1) < 3)[:, None] | (np.arange(nr - 1) > nr - 5)[:, None]).ravel(), 2); e = np.arange(nr - 1) * nc + nc - 1; edge = np.concatenate([np.stack([e, e + nc, e + nc + m], 1), np.stack([e, e + nc + m, e + m], 1)]); fe = np.cross(np.concatenate([up, dn]).reshape(-1, 3)[edge[:, 1]] - np.concatenate([up, dn]).reshape(-1, 3)[edge[:, 0]], np.concatenate([up, dn]).reshape(-1, 3)[edge[:, 2]] - np.concatenate([up, dn]).reshape(-1, 3)[edge[:, 0]]); edge = edge if (fe * gv[:, -1][edge[:, 0] % m // nc]).sum() > 0 else edge[:, ::-1]
        M = Mesh(np.concatenate([up, dn]).reshape(-1, 3).astype(F), np.concatenate([q4, q4[low][:, ::-1] + m, edge]), np.concatenate([N, -N]).reshape(-1, 3).astype(F)); vv, uu = [np.tile(np.broadcast_to(a_, (nr, nc)).ravel(), 2) for a_ in (v[None], u[:, None])]; Y = M.pos.astype(float); g = N2.fbm((Y / 16).astype(F), 1., 3); g2 = N1.fbm((Y / 5).astype(F), 1., 2)
        c_ = lin('#d9aea0') * (1 + .20 * g[:, None]); fat = smoothstep(.1, .5, g2 + .9 * smoothstep(.30, .10, vv) + .5 * smoothstep(.22, .0, uu) - .45); c_ = c_ * (1 - fat[:, None]) + lin('#dcb06a') * fat[:, None]; ed = smoothstep(.93, 1., vv); c_ = c_ * (1 - .5 * ed[:, None]) + .5 * ed[:, None] * lin('#f0d8c8')
        M.set(col=np.clip(c_, 0, 1).astype(F), rough=np.full(len(Y), .34, F), paint=np.where(fat > .5, 43, 40).astype(F), organ=np.full(len(Y), FAT, F), kz=(255 * smoothstep(.12, .75, vv)).astype(F)); M = tidy(M); M.name = 'flap ' + side; flaps.append(M)
        # and what is left of the bag behind the heart: from the flap's root it goes on inwards and down, so no lung's edge shows between the two
        w_ = np.array([0, .22, .5, .8, 1.]); q = A[:, None] + nrm[:, None] * (2.2 - 15 * w_ ** 1.2)[None, :, None]; zz = z0[:, None] + 1.6 - (20 * w_ ** .8)[None]; Q = np.concatenate([q, zz[..., None]], -1); gu, gv = np.gradient(Q, axis=0), np.gradient(Q, axis=1); N = norm(np.cross(gu, gv)); N *= np.sign(N[..., 2].mean()); nw = len(w_); i, j = np.meshgrid(np.arange(nr - 1), np.arange(nw - 1), indexing='ij'); p = (i * nw + j).ravel(); q4 = np.stack([p, p + 1, p + nw + 1, p, p + nw + 1, p + nw], 1).reshape(-1, 3); V9 = Q.reshape(-1, 3); f = np.cross(V9[q4[:, 1]] - V9[q4[:, 0]], V9[q4[:, 2]] - V9[q4[:, 0]]); q4 = q4 if (f * N.reshape(-1, 3)[q4[:, 0]]).sum() > 0 else q4[:, ::-1]
        M = Mesh(V9.astype(F), q4, N.reshape(-1, 3).astype(F)); g = N2.fbm((V9 / 16).astype(F), 1., 3); M.set(col=np.clip(lin('#c89a8c') * (1 + .20 * g[:, None]), 0, 1).astype(F), rough=np.full(len(V9), .36, F), paint=np.full(len(V9), 40, F), organ=np.full(len(V9), FAT, F), kz=np.zeros(len(V9), F)); M = tidy(M); M.name = 'bed ' + side; flaps.append(M)
    return flaps
# --------------------------------------------------------------------- the two --
MESH = {}; META = {}
for k in 'wm':
    p, i, c, uv, kind = geo(k); hpz, hi, hc, huv, _ = geo('heart_' + k); e, j = cKDTree(UV).query(huv); ok = e < 2e-4; A = np.c_[P[j[ok]], np.ones(ok.sum())]; C = np.linalg.lstsq(A, hpz[ok], rcond=None)[0]; heart = Mesh((np.c_[P, np.ones(len(P))] @ C).astype(F), T); CW = C if k == 'w' else CW; HW = heart if k == 'w' else HW; mid = np.array({'w': [39, 1232], 'm': [36, 1375]}[k], float)
    mo = json.loads(gzip.decompress(open(os.path.join(HERE, '../../data/organs.bin'), 'rb').read())[8:].split(b'\x00')[0][:0] or b'{}'); lim = (p[:, 1] > (1130 if k == 'w' else 1270)) & (np.abs(p[:, 0]) < 160); tri = lim[i].all(1); moves = np.isin(kind[:, 0], [LUNGS, FAT]); q = np.where(moves[:, None], aside(p, kind[:, 2] * 1., mid), p).astype(F); chest = ~((kind[:, 0] == 23) & (p[:, 1] > (1300 if k == 'w' else 1440))); trunk = tidy(Mesh(q, i[tri & chest[i].all(1)], col=c))
    # (the ground they fall on: lungs, bag and liver, not the vessels the trunk has itself)
    V, INSIDE = vessels(k, heart, C, HW); d9 = INSIDE(heart.pos.astype(float)); y9 = heart.pos[:, 1]; g9 = (y9 > (1277 if k == 'w' else 1425)) | ((d9 < -1.5) & (y9 > (1235 if k == 'w' else 1380))) | ((d9 < 2.5) & (y9 > (1258 if k == 'w' else 1404))) | ((y9 > (1262 if k == 'w' else 1408)) & (heart.pos[:, 0] < (-20 if k == 'w' else -30))) | ((d9 < 6) & (y9 > (1245 if k == 'w' else 1390)) & (heart.pos[:, 0] < (-24 if k == 'w' else -34))); hk = tidy(Mesh(heart.pos, heart.idx[~g9[heart.idx].any(1)])); GONE = g9 if k == 'w' else GONE; FL = laid(k, trunk, hk, V); ms = V + FL; sc = Scene([trunk, hk] + ms)
    for m in ms: bake(m, sc, KEY, rays=32 if QUICK else 96, reach=45, soft=.14, thick=4, eps=.35, key_rays=16); even(m, 'ao', 1); even(m, 'key', 2); even(m, 'thin', 1)
    for m in ms: o = {a: m.at[a].copy() for a in ('ao', 'key', 'thin')}; bake(m, Scene([m]), KEY, rays=24, reach=30, eps=.35, key_rays=4); own = m.at['ao'].copy(); m.set(**o); m.set(kind=np.column_stack([m.at['organ'], m.at['paint'], m.at['kz'], own * 255]).astype(F), uv=np.zeros((len(m.pos), 2), F))
    look([(trunk, None), (hk, '#a8301f')] + [(m, None) for m in ms], f'{OUT}/{k}0.png', at=(20, 1240 if k == 'w' else 1385, 0), high=200, size=(900, 900), ao=16); look([(hk, '#a8301f')] + [(m, None) for m in V], f'{OUT}/{k}1.png', at=(10, 1270 if k == 'w' else 1415, 0), high=200, size=(900, 900), ao=16)
    for m in FL: m.pos = aside(m.pos.astype(float), m.at['kz'], mid, -1).astype(F)     # (as they lie before the lungs are drawn aside: they go with them)
    MESH[k + '_flaps'] = join([Mesh(m.pos, m.idx, m.nrm, **{a: m.at[a] for a in ('col', 'rough', 'ao', 'key', 'thin', 'kind', 'uv')}) for m in FL]); MESH[k + '_vessels'] = join([Mesh(m.pos, m.idx, m.nrm, **{a: m.at[a] for a in ('col', 'rough', 'ao', 'key', 'thin', 'kind', 'uv')}) for m in V]); META[k] = {'heart': C.T.ravel().tolist(), 'mid': mid.tolist()}
    if k == 'w':     # (what the measured heart has of these vessels itself, corner by corner: not drawn any more, it would stick out of ours)
        say('of the heart\'s own vessels gone', GONE.mean().round(3))
film(data_file(__file__, 'ht_bag'), meshes=MESH, arrays={'gone': np.packbits(GONE, bitorder='little')}, meta=META)
