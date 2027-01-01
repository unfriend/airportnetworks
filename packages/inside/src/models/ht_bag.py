"""The great vessels at the heart's base: data/ht_bag.bin. (The heart's bag was in it too, slit and laid over the lungs; on the headset it was torn paper round every organ, and it is thrown out: notes/ht_wall.md.)
    node tools/forms/python.mjs packages/inside/src/models/ht_bag.py [--quick]        about a minute; pictures to look at: $WORK/ht_bag
Sources: the heart (after Rodero et al. 2021, CC BY 4.0) and the trunk round it as they stand in data/organs_fine.bin; the vessels' courses are the figures' own (organs_chest.py, after BodyParts3D, CC BY 4.0). What is made here is ours: how the vessels end.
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
                i = len(c) - (15 if n == 'pulm' else 5); t = norm(c[i, :3] - c[i - 4, :3]); t = norm(t + (.95 if n == 'pulm' else .22) * norm(np.array([.3, .5, .8]) - t * np.dot(t, [.3, .5, .8]))); ends.append((c[i, :3], t, c[i, 3]))
        A = np.concatenate(C); own = np.concatenate([np.full(len(c), j) for j, c in enumerate(C)]); at = np.concatenate([np.arange(len(c)) for c in C]).astype(F); lo, hi = A[:, :3].min(0) - A[:, 3].max() - 3, A[:, :3].max(0) + A[:, 3].max() + 3; trees = [cKDTree(c[:, :3]) for c in C]; w_ = WALL[n]
        def f(X):
            X = np.asarray(X, float); sh = X.shape[:-1]; Y = X.reshape(-1, 3); d = np.full(len(Y), 40.); a = np.full(len(Y), 40.)
            for c, tr in zip(C, trees):
                q, i = tr.query(Y, distance_upper_bound=26, workers=2); i = np.minimum(i, len(c) - 1); q = np.minimum(q, 26) - c[i, 3] - .7; g = Y * [1 / 9., 1 / 9., 1 / 9.]; q = q - (.35 if n == 'aorta' else .5 if n == 'pulm' else 1.0) * N1.fbm(g.astype(F), 1., 2) - (.9 if n == 'cava' else 0) * np.sin(i / 7. + 1) * .5; d = smin(d, q, 5.0)
            for E, t, r in ends:
                v = Y - E; pl = v @ t; near = np.linalg.norm(v, axis=1) < 2.6 * r + 6; ax = np.linalg.norm(v - (v @ t)[:, None] * t, axis=1); lum = np.maximum(ax - (r + .5 - w_), -(pl + 11)); d = np.where(near, np.maximum(np.maximum(d, pl), -lum), d)
            return d.reshape(sh).astype(F)
        fs.append(f); m = solid(f, lo, hi, 1.1 if QUICK else .85, 4600 if n == 'aorta' else 3000, least=400); X = m.pos.astype(float); col = {'aorta': '#d6af9f', 'pulm': '#d0a698', 'cava': '#726a7c'}[n]; j = np.concatenate([(t.query(X)[0] - 0)[:, None] for t in trees], 1).argmin(1); c = np.tile(lin(col), (len(X), 1)); g = N2.fbm((X / 14).astype(F), 1., 3); c = c * (1 + .22 * g[:, None]) * np.where(g[:, None] > 0, [[1.03, 1.0, .95]], [[1.0, .95, .97]])
        inn = np.zeros(len(X)); cut = np.zeros(len(X))
        for E, t, r in ends: v = X - E; pl = v @ t; ax = np.linalg.norm(v - pl[:, None] * t, axis=1); inn = np.maximum(inn, (ax < r + .5 - w_ * .55) * (pl < -.15) * (pl > -11.6) * (((v - pl[:, None] * t) * m.nrm).sum(1) < 0)); cut = np.maximum(cut, smoothstep(-.55, -.12, pl) * (np.linalg.norm(v, axis=1) < 1.6 * r))
        c = c * (1 - inn[:, None]) + lin('#7a2a24') * inn[:, None]; c = c * (1 - cut[:, None]) + lin({'aorta': '#f0dcb8', 'pulm': '#e4c8c2', 'cava': '#c49aa8'}[n]) * cut[:, None]
        m.set(col=c.astype(F), rough=np.full(len(X), .40, F), paint=np.full(len(X), {'aorta': 26, 'pulm': 28, 'cava': 27}[n], F), organ=np.full(len(X), 18 if n == 'aorta' else 19, F), kz=np.zeros(len(X), F)); m.name = n; out.append(m); say(k, n, m.tris)
    return out, lambda X: np.min([f(X) for f in fs], 0)
def raster(ms, x, y, h):     # how high things stand, seen from before the figure
    s = Scene(ms); X, Y = np.meshgrid(x, y); o = hp(X.ravel(), Y.ravel(), 400.); d = s.e.run(o, np.broadcast_to(np.array([0, 0, -1.], F), o.shape).astype(F).copy(), query='DISTANCE'); return np.where(d < 1e30, 400. - d, -200.).reshape(X.shape)
# --------------------------------------------------------------------- the two --
MESH = {}; META = {}
for k in 'wm':
    p, i, c, uv, kind = geo(k); hpz, hi, hc, huv, _ = geo('heart_' + k); e, j = cKDTree(UV).query(huv); ok = e < 2e-4; A = np.c_[P[j[ok]], np.ones(ok.sum())]; C = np.linalg.lstsq(A, hpz[ok], rcond=None)[0]; heart = Mesh((np.c_[P, np.ones(len(P))] @ C).astype(F), T); CW = C if k == 'w' else CW; HW = heart if k == 'w' else HW; mid = np.array({'w': [39, 1232], 'm': [36, 1375]}[k], float)
    mo = json.loads(gzip.decompress(open(os.path.join(HERE, '../../data/organs.bin'), 'rb').read())[8:].split(b'\x00')[0][:0] or b'{}'); lim = (p[:, 1] > (1130 if k == 'w' else 1270)) & (np.abs(p[:, 0]) < 160); tri = lim[i].all(1); moves = np.isin(kind[:, 0], [LUNGS, FAT]); q = np.where(moves[:, None], aside(p, kind[:, 2] * 1., mid), p).astype(F); chest = ~((kind[:, 0] == 23) & (p[:, 1] > (1300 if k == 'w' else 1440))); trunk = tidy(Mesh(q, i[tri & chest[i].all(1)], col=c))
    V, INSIDE = vessels(k, heart, C, HW); d9 = INSIDE(heart.pos.astype(float)); y9 = heart.pos[:, 1]; g9 = (y9 > (1277 if k == 'w' else 1425)) | ((d9 < -1.5) & (y9 > (1235 if k == 'w' else 1380))) | ((d9 < 2.5) & (y9 > (1258 if k == 'w' else 1404))) | ((y9 > (1262 if k == 'w' else 1408)) & (heart.pos[:, 0] < (-20 if k == 'w' else -30))) | ((d9 < 6) & (y9 > (1245 if k == 'w' else 1390)) & (heart.pos[:, 0] < (-24 if k == 'w' else -34))); hk = tidy(Mesh(heart.pos, heart.idx[~g9[heart.idx].any(1)])); GONE = g9 if k == 'w' else GONE; ms = V; sc = Scene([trunk, hk] + ms)
    for m in ms: bake(m, sc, KEY, rays=32 if QUICK else 96, reach=45, soft=.14, thick=4, eps=.35, key_rays=16); even(m, 'ao', 1); even(m, 'key', 2); even(m, 'thin', 1)
    for m in ms: o = {a: m.at[a].copy() for a in ('ao', 'key', 'thin')}; bake(m, Scene([m]), KEY, rays=24, reach=30, eps=.35, key_rays=4); own = m.at['ao'].copy(); m.set(**o); m.set(kind=np.column_stack([m.at['organ'], m.at['paint'], m.at['kz'], own * 255]).astype(F), uv=np.zeros((len(m.pos), 2), F))
    look([(trunk, None), (hk, '#a8301f')] + [(m, None) for m in ms], f'{OUT}/{k}0.png', at=(20, 1240 if k == 'w' else 1385, 0), high=200, size=(900, 900), ao=16); look([(hk, '#a8301f')] + [(m, None) for m in V], f'{OUT}/{k}1.png', at=(10, 1270 if k == 'w' else 1415, 0), high=200, size=(900, 900), ao=16)
    MESH[k + '_vessels'] = join([Mesh(m.pos, m.idx, m.nrm, **{a: m.at[a] for a in ('col', 'rough', 'ao', 'key', 'thin', 'kind', 'uv')}) for m in V]); META[k] = {'heart': C.T.ravel().tolist(), 'mid': mid.tolist()}
    if k == 'w':     # (what the measured heart has of these vessels itself, corner by corner: not drawn any more, it would stick out of ours)
        say('of the heart\'s own vessels gone', GONE.mean().round(3))
film(data_file(__file__, 'ht_bag'), meshes=MESH, arrays={'gone': np.packbits(GONE, bitorder='little')}, meta=META)
