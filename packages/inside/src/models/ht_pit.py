"""The way through the heart's front wall: a knife's window in three steps, and the heart's own surface round it: data/ht_pit.bin.
    node tools/forms/python.mjs packages/inside/src/models/ht_pit.py [--quick]        about 4 minutes; pictures to look at: $WORK/ht_pit
Sources: the heart's shape, its vessels, where its fat lies and how it moves with the beat: packages/muscle's heart (after Rodero et al. 2021, CC BY 4.0), read from its own file. The turn of the fibres through the wall, about 120 degrees from the
outside to the inside and round the heart in the middle: Streeter and others 1969, and every wall measured since (notes/ht_pit.md). What is in the wall is ours, grown from numbers: nobody's picture is in it.
The frame: millimetres, x round the heart (the way the cells of the middle run), y from its tip to its base, z out of the wall, 0 on the skin; its middle is SPOT, a bare place of the left chamber's front between two of its vessels.
The wall is one solid (tissue): sheets of bundles, each sheet turned a little on the last. Whatever the knife lays open, a floor or a wall of the cut, is painted from that one solid: from above one sees the bundles' backs, on a wall
their ends, and from floor to floor they turn. Three floors side by side, like broad stairs: the outer sheet, the middle one (as deep as the net of cells lies: DEEP), the inner one."""
import os, sys, io, tempfile; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.append(os.path.join(HERE, '../../../../tools/forms')); sys.path.append(HERE)
WORK = os.environ.get('WORK') or tempfile.mkdtemp(); OUT = WORK + '/ht_pit'; os.makedirs(OUT, exist_ok=True); os.environ.setdefault('INSIDE_WORK', OUT); os.environ.setdefault('INSIDE_LOOK', OUT)
from kit import *
import organs_heart as OH
from scipy import ndimage as nd
from scipy.spatial import cKDTree
from PIL import Image
QUICK = '--quick' in sys.argv; N1, N2, N3, N4 = Noise(5), Noise(17), Noise(29), Noise(43); DEEP = 2.6; SPOT = (1., -9.); R_OUT = 22.5; HALF = 24.
hs = lambda *v: (np.sin(sum(a * b for a, b in zip(v, (12.9898, 78.233, 37.719, 9.151)))) * 43758.5453) % 1
pt = lambda *a: np.stack(np.broadcast_arrays(*a), -1).astype(F)
webp = lambda A, q: (lambda b: (Image.fromarray((np.clip(A, 0, 1) * 255 + .5).astype(np.uint8)).save(b, 'webp', quality=q, method=6), b.getvalue())[1])(io.BytesIO())
# ------------------------------------------------------ the heart, and where on it --
P, T, UV, B3, Q7, IMG, META = OH.measured(); P = P.astype(F); NP = Mesh(P, T).nrm; SCENE = Scene([Mesh(P, T)]); unit = lambda v: np.asarray(v, float) / np.linalg.norm(v)
F0 = META['focus']; AT, OU = np.array(F0['at'], float), unit(F0['out'])
def axes(ou): c = np.cross([0, 0, 1.], ou); al = -unit(c - ou * c.dot(ou)); return al, np.cross(ou, al)     # (al: round the heart, to the viewer's right as it hangs in the chest; ac: to its base)
AL, AC = axes(OU)
if AC[2] < 0: AL, AC = -AL, -AC
AT = AT + SPOT[0] * AL + SPOT[1] * AC
def cast(x, y):
    """Straight down on the heart: how high its skin stands, its place in the giver's picture, the slope there, whether there is any."""
    x, y = np.broadcast_arrays(np.asarray(x, float), np.asarray(y, float)); o = (AT + x.ravel()[:, None] * AL + y.ravel()[:, None] * AC + 25 * OU).astype(F); r = SCENE.e.run(o, np.broadcast_to(-OU, o.shape).astype(F).copy(), query='INTERSECT', output=1); p = r['primID'].astype(np.int64); ok = p >= 0; w = np.stack([1 - r['u'] - r['v'], r['u'], r['v']], 1); t = T[np.maximum(p, 0)]
    return np.where(ok, 25 - r['tfar'], np.nan).reshape(x.shape), np.einsum('ij,ijk->ik', w, UV[t]).reshape(x.shape + (2,)), (np.einsum('ij,ijk->ik', w, NP[t]) @ OU).reshape(x.shape), ok.reshape(x.shape)
for _ in range(6):
    v = np.arange(-9, 9.1, .25); X, Y = np.meshgrid(v, v); Z, *_ = cast(X, Y); m = np.hypot(X, Y) < 9; A = np.c_[X[m], Y[m], np.ones(m.sum()), X[m] ** 2, X[m] * Y[m], Y[m] ** 2]; c = np.linalg.lstsq(A, Z[m], rcond=None)[0]; AT = AT + OU * c[2]; OU = unit(OU - c[0] * AL - c[1] * AC); AL, AC = axes(OU)
    if AC[2] < 0: AL, AC = -AL, -AC
BEND = [float(v) for v in c[3:]]; bend = lambda x, y: BEND[0] * x * x + BEND[1] * x * y + BEND[2] * y * y; M3 = np.column_stack([AL, AC, OU]); say('the place, heart mm', AT.round(2), 'out', OU.round(3), 'the skin curves', np.round(BEND, 4))
# where that heart lies in the two figures (data/organs_fine.bin has it as it stands there): a turn, a size and the little the body's own bend has done to it, so that ours can stand exactly in its place
def stands():
    d = gzip.decompress(open(os.path.join(HERE, '../../data/organs_fine.bin'), 'rb').read()); n = struct.unpack('<I', d[4:8])[0]; h = json.loads(d[8:8 + n]); B = (8 + n + 3) // 4 * 4; fit = json.load(open(os.path.join(HERE, 'fit.json'))); find = lambda q: [v for k, v in q.items() if k == 'site'] + [y for v in q.values() if isinstance(v, dict) for y in find(v)]; site = [np.array(s['heart']['at']) * 1000 for s in find(fit)]; o = {}; tree = cKDTree(UV)
    for i, k in enumerate('wm'):
        a = h['meshes']['heart_' + k][0]; lo, s = np.array(a['box'][0]), np.array(a['box'][1]); g = lambda n_, t, c: np.frombuffer(d, t, a['arrays'][n_][1], B + a['arrays'][n_][0]).reshape(-1, c); p = g('position', '<u2', 3) / 65535 * s + lo; e, j = tree.query(g('aUv', '<u2', 2) / 65535); ok = e < 2e-4; A = np.c_[P[j[ok]], np.ones(ok.sum())]; w = np.exp(-(np.linalg.norm(P[j[ok]] - AT, axis=1) / 45) ** 2)[:, None]; C = np.linalg.lstsq(A * w, (p[ok] - site[i]) * w, rcond=None)[0]; r = np.linalg.norm(A @ C - (p[ok] - site[i]), axis=1); near = np.linalg.norm(P[j[ok]] - AT, axis=1) < 45; say('figure', k, 'off by mm', np.percentile(r[near], [50, 95]).round(2)); o[k] = [float(v) for v in C.T.ravel()]     # (three rows: turn and size, then the place, mm from the branch's own)
    return o
STANDS = stands()
# ------------------------------------------------------- the skin round the place --
gs = .1; gv = np.arange(-HALF - 1, HALF + 1 + gs / 2, gs); GX, GY = np.meshgrid(gv, gv); GZ, GU, GN, GO = cast(GX, GY); GZ = np.where(GO & (GN > .15), GZ, np.nan); fillz = GZ.copy(); bad = ~np.isfinite(GZ); ix = nd.distance_transform_edt(bad, return_distances=False, return_indices=True); fillz = GZ[tuple(ix)] - .5 * nd.distance_transform_edt(bad) * gs
soft = lambda A, mm: nd.gaussian_filter(A, mm / gs); take = lambda A, x, y, o=1: nd.map_coordinates(A, [(np.asarray(y) + HALF + 1) / gs, (np.asarray(x) + HALF + 1) / gs], order=o, mode='nearest')
gcol = np.asarray(Image.open(io.BytesIO(IMG['extCol'])).convert('RGB')).astype(F) / 255; GC = np.stack([nd.map_coordinates(gcol[..., k], [GU[..., 1] * gcol.shape[0] - .5, GU[..., 0] * gcol.shape[1] - .5], order=1, mode='nearest') for k in range(3)], -1); GC = np.stack([soft(np.where(GO, GC[..., k], .3), .09) for k in range(3)], -1)
R_, G_, B_ = (np.maximum(GC[..., k], .02) for k in range(3)); FATM = smoothstep(.43, .55, G_ / R_) * smoothstep(.86, .70, B_ / G_) * smoothstep(.42, .60, R_); ARTM = smoothstep(.41, .49, G_ / R_) * (1 - FATM) * smoothstep(.44, .54, R_); VEINM = smoothstep(.36, .47, B_ / R_) * smoothstep(.52, .42, R_)     # (what the giver has painted there, told by its colours: fat, arteries, veins)
say('of the skin fat', FATM.mean().round(3), 'veins', VEINM.mean().round(3), 'arteries', ARTM.mean().round(3))
SKZ = soft(fillz, .14)
# ---------------------------------------------------------------- the cut --
W2, YB, YT, LEAN = 5.9, -11.6, 11.3, .40; FLOORS = [(1.05, -62.), (2.6, 0.), (4.4, 60.)]; Y1, Y2 = -5.55, 4.75     # (half its breadth at the skin, its ends; how far a wall leans back a millimetre down; each floor's depth and which way its bundles run; where the steps are)
EDGE = lambda s, k: .13 * N1(pt(s / 4.3, k * 9.1, 0 * s)) + .05 * N2(pt(s / 1.1, k * 5.3, 0 * s))
SX = [0., .19, .81, 1.]     # (across: rim, foot, foot, rim, in the picture's breadth; and along, by the true length of each part)
RUN = [(YB, YB + LEAN * FLOORS[0][0])]; y1a, y1b = Y1, Y1 + LEAN * (FLOORS[1][0] - FLOORS[0][0]); y2a, y2b = Y2, Y2 + LEAN * (FLOORS[2][0] - FLOORS[1][0]); y3a = YT - LEAN * FLOORS[2][0]; KY = np.array([YB, YB + LEAN * FLOORS[0][0], y1a, y1b, y2a, y2b, y3a, YT]); KD = np.array([0., 1.05, 1.05, 2.6, 2.6, 4.4, 4.4, 0.]); LY = np.hypot(np.diff(KY), np.diff(KD)); KT = np.r_[0, np.cumsum(LY)] / LY.sum()
rimx = lambda y, s: s * (W2 * (1.03 - .27 * np.abs((y + .15) / 11.45) ** 3.2) + .22 * np.sin(y / 4.3 + 2 * s)) + EDGE(y, 2 + s); wavey = lambda x, i: EDGE(x, 11. + i) + (1.05 if i < 2 else -1.05 if i > 5 else .30 * (-1) ** (i // 2)) * (x / W2) ** 2     # (it gapes: no box)
def cut(s, t):
    """A place of the cut from its place in the picture (0 to 1 across and along): x, y, z, how deep under the skin, how much of a wall it is."""
    y0 = np.interp(t, KT, KY); d = np.interp(t, KT, KD); xm = (np.asarray(s) - .5) * 2 * W2; k = np.interp(t, KT, np.arange(8.)); i = np.minimum(np.floor(k), 6).astype(int); f = k - i; wv = np.stack([wavey(xm, j) for j in range(8)]); y = y0 + np.take_along_axis(wv, i[None], 0)[0] * (1 - f) + np.take_along_axis(wv, i[None] + 1, 0)[0] * f
    l, r = rimx(y, -1.), rimx(y, 1.); u = LEAN * d; a, b = l + u, r - u; x = np.where(s < SX[1], l + (a - l) * s / SX[1], np.where(s > SX[2], b + (r - b) * (s - SX[2]) / (1 - SX[2]), a + (b - a) * (s - SX[1]) / (SX[2] - SX[1]))); side = np.where(s < SX[1], (x - l) / LEAN, np.where(s > SX[2], (r - x) / LEAN, 99.)); top = take(SKZ, x, y); lay = np.minimum(d, side); base = bend(x, y); g = np.clip(lay / .9, 0, 1); z = (top * (1 - g) + base * g) - lay; w = np.maximum(lay, 0)
    wall = np.maximum(((s < SX[1]) | (s > SX[2])).astype(F), np.isin(i, (0, 2, 4, 6)).astype(F)); return x, y, z, w, wall
# --------------------------------------------------- what the wall is made of --
TH = .27; WAY = lambda w: np.interp(w, [0, .5, 1.25, 1.75, 2.3, 2.95, 3.5, 4.05, 6], [-72, -64, -60, -34, -3, 3, 32, 60, 64])     # (a sheet's thickness; which way the bundles run so deep: it turns smoothly, and holds still where a floor lies)
VES = [([(-6.2, -4.3, 1.7), (-3.6, -3.4, 2.40), (-.6, -3.9, 2.69), (2.4, -3.1, 2.73), (4.2, -3.6, 2.5), (6.2, -3.0, 1.6)], .085, 0), ([(-6.2, -3.6, 1.9), (-3.4, -2.95, 2.48), (-.4, -3.55, 2.74), (2.6, -2.75, 2.80), (4.4, -3.2, 2.6), (6.2, -2.5, 1.9)], .115, 1), ([(-6.2, 2.4, 1.3), (-5.2, 2.6, 1.6), (-4.6, 3.6, 2.9), (-1.5, 4.9, 3.4), (1, 5.3, 3.9), (4, 6.4, 4.52)], .10, 0),
       ([(6.2, -8.2, .55), (3.6, -8.9, 1.02), (.4, -8.1, 1.13), (-2.5, -9.2, 1.10), (-6.2, -8.8, .6)], .085, 1), ([(6.2, -4.6, .9), (5.2, -4.2, 1.2), (4.7, -3.9, 2.2), (3.2, -5.3, 3.2)], .15, 1), ([(-6.2, .6, 1.0), (-4.9, .9, 1.5), (-4.4, 1.3, 2.9), (-3, 1.6, 4)], .13, 0), ([(-4, 11.4, 2.0), (-2, 10.4, 3.1), (0, 9.6, 4.42), (2.5, 8.6, 4.60), (4.4, 7.6, 4.3)], .10, 1), ([(2, 11.6, 1.2), (2.4, 10.6, 2.6), (3.2, 9.9, 4.0), (3.6, 9.2, 4.9)], .10, 0)]     # (vessels in it, where the knife has met them: places x, y, how deep; half as thick as; 0 an artery, 1 a vein)
WARM, WINE, CREAM = np.array([.345, .062, .050]), np.array([.262, .036, .062]), np.array([.560, .370, .280]); FAT = np.array([.790, .400, .150]); ART, VEIN = np.array([.520, .155, .120]), np.array([.175, .045, .100])
def lobes(q, wide):     # (little cushions: which one, 0 to 1; how near its rim)
    i0 = np.floor(q); d1 = np.full(len(q), 9., F); d2 = d1.copy(); who = np.zeros(len(q), F)
    for o in np.ndindex(3, 3, 3): c = i0 + np.array(o) - 1; h = np.stack([hs(c[:, 0], c[:, 1], c[:, 2], k + 1.) for k in range(3)], 1); e = np.linalg.norm(q - c - .5 - .8 * (h - .5), axis=1).astype(F); m = e < d1; d2 = np.where(m, d1, np.minimum(d2, e)); who = np.where(m, hs(c[:, 0], c[:, 1], c[:, 2], 9.), who); d1 = np.minimum(d1, e)
    return who, np.clip((d2 - d1) / wide, 0, 1)
def puffs(q, k):     # (soft cushions pressed together: how high, 0 to 1, and which one)
    i0 = np.floor(q); s_ = np.zeros(len(q), F); d1 = np.full(len(q), 9., F); who = s_.copy()
    for o in np.ndindex(3, 3, 3): c = i0 + np.array(o) - 1; h = np.stack([hs(c[:, 0], c[:, 1], c[:, 2], k_ + 1.) for k_ in range(3)], 1); e = (np.linalg.norm(q - c - .5 - .8 * (h - .5), axis=1) / (.78 + .44 * hs(c[:, 0], c[:, 1], c[:, 2], 4.))).astype(F); s_ += np.exp(-k * e * e); m = e < d1; who = np.where(m, hs(c[:, 0], c[:, 1], c[:, 2], 9.), who); d1 = np.minimum(d1, e)
    return np.clip(1.25 + np.log(np.maximum(s_, 1e-6)) / (.62 * k), 0, 1.15), who
def tissue(x, y, w, wall, fat):
    """The solid at places x, y, so deep (w), on a wall of the cut or a floor: its colour and how high it stands there (mm)."""
    n = len(x); kf = w / TH + .30 * N1(pt(x / 2.6, y / 2.6, w)) + .10; k0 = np.floor(kf); d1 = np.full(n, 9., F); d2 = d1.copy(); who = np.zeros(n, F); K = np.zeros(n); S = np.full(n, .42, F); join = np.zeros(n, F)
    for dk in (-1, 0, 1):
        k = k0 + dk; th = np.deg2rad(WAY((k + .5) * TH) + 5 * (hs(k, 3.1) - .5)); s = .34 + .20 * hs(k, 7.7); u, v = x * np.cos(th) + y * np.sin(th), y * np.cos(th) - x * np.sin(th); v = v + s * (.80 * N1(pt(u / 4.6, v / 2.6, k * 7.7)) + .30 * N2(pt(u / 1.5, v / 1.2, k * 5.1))); p = v / s; i0 = np.floor(p)
        for di in (-1, 0, 1): i = i0 + di; e = np.hypot((p - i - .5 - .55 * (hs(i, k, 1.) - .5)), (kf - k - .5 - .25 * (hs(k, i, 2.) - .5)) * TH / s * 1.25).astype(F); m = e < d1; d2 = np.where(m, d1, np.minimum(d2, e)); who = np.where(m, hs(i * 1.7, k * 2.3, 5.), who); K = np.where(m, k, K); S = np.where(m, s, S); d1 = np.minimum(d1, e)
    th = np.deg2rad(WAY((K + .5) * TH) + 5 * (hs(K, 3.1) - .5)); u, v = x * np.cos(th) + y * np.sin(th), y * np.cos(th) - x * np.sin(th); e = (d2 - d1) * S; one = smoothstep(.05, .5, N1(pt(u / 3.2, v / .6, K * 3.3))); seam = 1 - smoothstep(.0, .055, e); seam = seam * (1 - .75 * one)     # (one: here two bundles are one)
    fine = .60 * N2(pt(u / 1.6, v / .050, w / .050)) + .40 * N3(pt(u / .8, v / .023, w / .023)); mid = N4(pt(u / 2.4, v / .15, w / .15)); deep = smoothstep(1.2, 4.2, w)[:, None]; hue = np.clip(.5 + .35 * (who - .5) + .4 * mid, 0, 1)[:, None] * (1 - .55 * deep) + .10 * (1 - deep); c = WARM * hue + WINE * (1 - hue); c = c * (.72 + .52 * who + .26 * mid + .22 * fine)[:, None] * (1 - .14 * deep)
    c = c * np.where(wall > .5, 1.10, 1.)[:, None]; pale = seam * smoothstep(-.10, .35, N3(pt(u / 1.9, v / .5, K))); c = c + (CREAM * .92 - c) * (.78 * pale)[:, None]; c = c * (1 - .62 * seam * (1 - pale))[:, None]
    h = S * .17 * (np.sqrt(np.clip(e / (.42 * S), 0, 1)) - 1) * (1 - .55 * one) * np.where(wall > .5, .30, 1.) + .010 * mid + .0055 * fine * np.where(wall > .5, 1.3, 1.)
    for line, r, vein in VES:
        L = spline(np.array(line, float), 1200); d, j = cKDTree(L).query(np.stack([x, y, w], 1), distance_upper_bound=.9); on = d < r * 1.5
        if on.any(): inn = smoothstep(r * .70, r * .56, d[on]) if not vein else smoothstep(r * .90, r * .80, d[on]); wl = smoothstep(r * 1.12, r, d[on]); skin = (ART * 1.05 if not vein else VEIN * 1.5); blood = np.array([.105, .006, .010]) if vein else np.array([.200, .012, .012]); q = np.where(wall[on] > .5, inn, 0)[:, None]; cc = skin * (1 - q) + blood * q; c[on] = c[on] * (1 - wl[:, None]) + cc * wl[:, None]; h[on] = h[on] * (1 - wl) + wl * np.where(wall[on] > .5, .02 - .09 * inn, .10 * np.sqrt(np.clip(1 - (d[on] / r) ** 2, 0, 1)))
    ft = np.clip(.10 + .85 * fat + .22 * N1(pt(x / 1.5, y / 1.5, 3.)) * (.25 + fat), .07, 1.1); wf = smoothstep(ft, ft - .05, w) * (wall > .5)
    if (wf > 0).any(): on = wf > 0; q = np.stack([x[on], y[on], w[on] * 1.3], 1) / .30; q = q + .30 * np.stack([N1(q), N2(q), N3(q)], 1); wh, rim = lobes(q, .22); fc = FAT * (.80 + .42 * wh)[:, None]; fc = fc + (np.array([.60, .27, .12]) - fc) * (.5 * (1 - smoothstep(.0, .55, rim)))[:, None]; fc = fc * (.60 + .40 * smoothstep(0, .35, rim))[:, None]; g = wf[on][:, None]; c[on] = c[on] * (1 - g) + fc * g; h[on] = h[on] * (1 - wf[on]) + wf[on] * .07 * (np.sqrt(rim) - 1)
    lip = smoothstep(.075, .045, w) * (wall > .5); c = c + (CREAM * 1.05 - c) * (.85 * lip)[:, None]; h = h * (1 - lip); return np.clip(c, 0, 1), h
# ---- the light on the cut: how open a place lies, and how much of the lamp of the story gets there (it stands turned with the cells: sets/flesh.js, HT.roll)
ro = np.deg2rad(17.797); KEY = unit([-.62 * np.cos(ro) + .66 * np.sin(ro), .62 * np.sin(ro) + .66 * np.cos(ro), .58])
def grid(ns, nt, extra=False):
    s = np.unique(np.r_[np.linspace(0, 1, ns), SX]) if extra else (np.arange(ns) + .5) / ns; t = np.unique(np.r_[np.linspace(0, 1, nt), KT]) if extra else (np.arange(nt) + .5) / nt; S, T_ = np.meshgrid(s, t); return S, T_
def quads(nr, nc): i, j = np.meshgrid(np.arange(nr - 1), np.arange(nc - 1), indexing='ij'); p = (i * nc + j).ravel(); return np.concatenate([np.stack([p, p + 1, p + nc + 1], 1), np.stack([p, p + nc + 1, p + nc], 1)])
S0, T0_ = grid(160 if QUICK else 300, 320 if QUICK else 640, True); x, y, z, w, wall = cut(S0, T0_); CUT = Mesh(np.stack([x, y, z], -1).reshape(-1, 3).astype(F), quads(*S0.shape), S=S0.ravel(), T=T0_.ravel()); say('the cut', CUT.tris, 'deepest', w.max().round(2), 'up', (CUT.nrm[:, 2] > 0).mean().round(3))
# the skin round it: rings from the cut's rim out to a circle, the inner ones close together
ns_ = S0[0]; nt_ = T0_[:, 0]; nr, nc = S0.shape; loop = np.r_[np.arange(nc), np.arange(1, nr) * nc + nc - 1, (nr - 1) * nc + np.arange(nc - 2, -1, -1), np.arange(nr - 2, 0, -1) * nc]; RIM = CUT.pos[loop].astype(float); a = np.arctan2(RIM[:, 1] - .1, RIM[:, 0]); arc = np.unwrap(np.arctan2(RIM[:, 1] / YT, RIM[:, 0] / W2)); far = np.stack([np.cos(arc), np.sin(arc)], 1) * R_OUT; nrg = 60 if QUICK else 110; g = np.linspace(0, 1, nrg) ** 1.7
ring = RIM[None, :, :2] * (1 - g[:, None, None]) + far[None] * g[:, None, None]; nl = len(RIM); XS, YS = ring[..., 0], ring[..., 1]
# its own fine shape: cushions of fat, the finest vessels, the wet skin over them
def trees():     # (fine vessels that branch and branch again over the muscle: from the giver's larger ones outwards, never straight)
    r = rng(71); L = []; todo = []; f1 = lambda q, a, b: float(N1(np.array([[q[0] / a, q[1] / a, b]], F))[0])
    for k in range(60 if not QUICK else 30):
        for _ in range(60):
            q = r.uniform(-20, 20, 2)
            if np.hypot(*q) < 20.5 and (take(VEINM, q[:1], q[1:])[0] > .5 or take(ARTM, q[:1], q[1:])[0] > .5): break
        todo.append((q, r.uniform(0, 2 * np.pi), r.uniform(.045, .085), float(r.uniform(0, 50))))
    while todo and len(L) < 700:
        q, a, w0, own_ = todo.pop(0); n = int(r.integers(16, 46)); pts = [q]
        for i in range(n): t = a + 1.3 * f1(q, 1.9, own_) + .9 * f1(q, .62, own_ + 9); q = q + .15 * np.array([np.cos(t), np.sin(t)]); pts.append(q)
        w1 = w0 * .66; L.append((np.array(pts), np.linspace(w0, w1, n + 1)))
        if w1 > .013 and np.hypot(*q) < 21.5:
            for s in (-1, 1): todo.append((q, a + s * r.uniform(.35, .85), w1 * r.uniform(.72, .98), own_ + 3 * s))
            if r.random() < .5: j = int(r.integers(4, n - 3)); todo.append((pts[j], a + r.choice([-1, 1]) * r.uniform(.7, 1.3), w1 * .7, own_ + 7))
    return L
def draw_trees(L, px):     # (as a picture: how much of a vessel is there, and how high it stands)
    from skimage.draw import disk; n = NS; ss_ = 2; A = np.zeros((n * ss_, n * ss_), F)
    for pts, w in L:
        for (p, q, a, b) in zip(pts[:-1], pts[1:], w[:-1], w[1:]):
            m = max(2, int(np.hypot(*(q - p)) / (px * .7)))
            for f in np.linspace(0, 1, m, endpoint=False): c = p + (q - p) * f; rr = max(a + (b - a) * f, .55 * px); i, j = disk(((c[1] + HALF_S) / px * ss_, (c[0] + HALF_S) / px * ss_), rr / px * ss_, shape=A.shape); A[i, j] = 1
    return A.reshape(n, ss_, n, ss_).mean((1, 3))
NS = 768 if QUICK else 1536; px = 2 * HALF / NS; TREE = trees(); say('fine vessels', len(TREE)); 
# (where a place of the picture lies: by the skin's own length from the middle, across and along, not by its shadow, so that nothing is drawn out where the heart falls away; W: the picture's place of a spot x, y)
LOWZ = soft(fillz, 1.6); LX_ = np.sqrt(1 + np.minimum(np.gradient(LOWZ, gs, axis=1) ** 2, 2.6)); LY9 = np.sqrt(1 + np.minimum(np.gradient(LOWZ, gs, axis=0) ** 2, 2.6)); mid_ = len(gv) // 2; UX = np.cumsum(LX_, 1) * gs; UX -= UX[:, mid_:mid_ + 1]; UY = np.cumsum(LY9, 0) * gs; UY -= UY[mid_:mid_ + 1]; UX, UY = soft(UX, 1.), soft(UY, 1.); disc = np.hypot(GX, GY) < R_OUT + .3; HALF_S = float(max(np.abs(UX[disc]).max(), np.abs(UY[disc]).max())) + .1; say('the skin laid flat', HALF_S)
to_uv = lambda x, y: (take(UX, x, y), take(UY, x, y))
def from_uv(u, v):
    x, y = u.copy(), v.copy()
    for _ in range(40): a, b = to_uv(x, y); x = np.clip(x + .7 * (u - a), -HALF, HALF); y = np.clip(y + .7 * (v - b), -HALF, HALF)
    return x, y
px = 2 * HALF_S / NS; sv = (np.arange(NS) + .5) * px - HALF_S; TU, TW_ = np.meshgrid(sv, sv); TX, TY = (A.astype(F) for A in from_uv(TU, TW_)); TV = draw_trees([(np.stack(to_uv(p_[:, 0], p_[:, 1]), 1), w_) for p_, w_ in TREE], px)
def skin_paint():
    """The giver's own colours, made sharp, and what is finer than they are: cushions of fat, fibres that shine through, the finest vessels, the wet skin over it all."""
    x, y = TX.ravel(), TY.ravel(); f = take(soft(FATM, .12), x, y); vn = take(VEINM, x, y); ar = take(ARTM, x, y); tv = TV.ravel(); fat = smoothstep(.30, .70, f); r_ = np.hypot(x, y); g = smoothstep(17.0, 21.8, r_)[:, None]; X9, Y9 = x, y; x, y = TU.ravel(), TW_.ravel()
    q = np.stack([x * .8, y, 0 * x + 2.2], 1) / 1.9; q = q + .42 * np.stack([N1(q), N2(q), N3(q)], 1); up1, wh = puffs(q, 9.); q2 = np.stack([x, y, 0 * x + 5.], 1) / .72; q2 = q2 + .35 * np.stack([N2(q2), N3(q2), N1(q2)], 1); up2, wh2 = puffs(q2, 9.); th = np.deg2rad(-66 + 10 * N1(pt(x / 9, y / 9, 8.))); u, v = x * np.cos(th) + y * np.sin(th), y * np.cos(th) - x * np.sin(th); v2 = v + .30 * N1(pt(u / 3.4, v / 1.5, 0)); bun = N2(pt(u / 4., v2 / .42, 0)) * np.clip(.55 + .9 * N4(pt(x / 2.8, y / 2.8, 7.)), 0, 1); fine = N3(pt(u / 1.7, v2 / .085, 0)); cloud = N4(pt(x / 3.1, y / 3.1, 4.)); speck = N1(pt(x / .32, y / .32, 4.))
    SHARP = [GC[..., k] + .9 * (GC[..., k] - soft(GC[..., k], .30)) for k in range(3)]; giv = np.stack([take(GC[..., k], X9, Y9) for k in range(3)], 1); c = np.clip(np.stack([take(A, X9, Y9, 3) for A in SHARP], 1), .02, 1) ** 2; big = np.maximum(smoothstep(.2, .7, vn), smoothstep(.3, .7, ar)); mus = (1 - fat) * (1 - big)
    c = c * (1 + mus * (.13 * bun + .06 * fine + .08 * speck + .16 * cloud))[:, None] * (1 + fat * (.06 * speck + .16 * cloud))[:, None]; veil = np.clip(.10 + .34 * N1(pt(x / 2.2, y / 2.2, 6.)) + .18 * N3(pt(x / .7, y / .7, 2.)), 0, .5) * mus; c = c + (np.array([.42, .150, .115]) - c) * (.50 * veil)[:, None]     # (a little milky here and there)
    sept = fat * (1 - smoothstep(.25, .95, up1 * .72 + up2 * .28)) ** 1.3; c = c + (np.array([.50, .185, .070]) - c) * (.62 * sept)[:, None]; c = c + (np.array([.80, .55, .27]) - c) * (.22 * fat * smoothstep(.75, 1.05, up1 * .75 + up2 * .25))[:, None]; tone = (N1(pt(x / 5., y / 5., 12.)) > 0)[:, None]; fv = np.clip(tv * 1.2, 0, 1) * (1 - .85 * big) * (1 - .72 * fat); c = c + (np.where(tone, np.array([.230, .012, .014]), np.array([.125, .014, .040])) - c) * (.62 * fv)[:, None]
    h = fat * (.36 * (up1 - 1) + .085 * (up2 - 1)) + (1 - fat) * (.022 * bun + .004 * fine) + .09 * smoothstep(.1, .9, vn) + .035 * soft_px(tv.reshape(NS, NS)).ravel() * (1 - big) * (1 - .7 * fat) + .012 * cloud + .004 * speck
    c = np.sqrt(np.clip(c, 0, 1)) * (1 - g) + giv * g; return c.reshape(NS, NS, 3), h.reshape(NS, NS), g.reshape(NS, NS)     # (towards its rim it goes over into the giver's own)
soft_px = lambda A: nd.gaussian_filter(A, .8)
SC, SH, SG = skin_paint(); say('the skin is painted')
# the cushions of the fat stand up as a shape, not only as light
low = nd.gaussian_filter(SH, .16 / px); LOW_ = low - nd.gaussian_filter(low, 2.2 / px); at_px = lambda A, x, y: (lambda u, v: nd.map_coordinates(A, [(v + HALF_S) / px - .5, (u + HALF_S) / px - .5], order=1, mode='nearest'))(*to_uv(x, y))
zs = take(SKZ, XS, YS); inn = smoothstep(0, .5, g)[:, None]; rr = np.hypot(XS, YS); zs = zs + (at_px(LOW_, XS, YS) * inn + .05 * smoothstep(0, .06, g)[:, None]) * smoothstep(R_OUT - .3, R_OUT - 4, rr) + .06 * smoothstep(R_OUT - 5, R_OUT - 1.5, rr); zs[0] = RIM[:, 2]
i, j = np.meshgrid(np.arange(nrg - 1), np.arange(nl), indexing='ij'); p = (i * nl + j).ravel(); q = (i * nl + (j + 1) % nl).ravel(); COLLAR = Mesh(np.stack([XS, YS, zs], -1).reshape(-1, 3).astype(F), np.concatenate([np.stack([p, p + nl, q + nl], 1), np.stack([p, q + nl, q], 1)]))
if COLLAR.nrm[:, 2].mean() < 0: COLLAR = Mesh(COLLAR.pos, COLLAR.idx[:, ::-1])
if CUT.nrm[:, 2].mean() < 0: CUT = Mesh(CUT.pos, CUT.idx[:, ::-1], **CUT.at)
say('the skin round it', COLLAR.tris); LIT = Scene([CUT, COLLAR])
def light(pos, nrm, reach): m = Mesh(pos, np.array([[0, 1, 2]]), nrm); bake(m, LIT, KEY, rays=48 if QUICK else 160, reach=reach, soft=.10, thick=.2, eps=.004, key_rays=24 if QUICK else 64); return m.at['ao'], m.at['key']
# ------------------------------------------------------------------- the pictures --
WS, WT = (512, 1024) if QUICK else (1024, 2048); S1, T1 = grid(WS, WT); x, y, z, w, wall = [np.asarray(v).ravel() for v in cut(S1, T1)]; fat = take(soft(FATM, .5), x, y); fat = np.maximum(fat, .55 * smoothstep(1.5, -5., x + .2 * y)); CC, HH = np.zeros((len(x), 3)), np.zeros(len(x))
for a in range(0, len(x), 400000): sl = slice(a, a + 400000); CC[sl], HH[sl] = tissue(x[sl], y[sl], w[sl], wall[sl], fat[sl])
say('the cut is painted'); LS, LT = (128, 256) if QUICK else (256, 512); S2, T2 = grid(LS, LT); q = np.stack([np.asarray(v).ravel() for v in cut(S2, T2)[:3]], 1).astype(F); hit = cKDTree(CUT.pos).query(q)[1]; ao, key = light(q + CUT.nrm[hit] * .01, CUT.nrm[hit], 2.2); up = lambda A: np.asarray(Image.fromarray(nd.gaussian_filter(A.reshape(LT, LS), .7).astype(F)).resize((WS, WT), Image.BICUBIC)); AO, KE = np.clip(up(ao), 0, 1), np.clip(up(key), 0, 1); say('open', AO.mean().round(3), 'lit', KE.mean().round(3))
CC = CC.reshape(WT, WS, 3); HH = HH.reshape(WT, WS); XX, YY, ZZ = (v.reshape(WT, WS) for v in (x, y, z))
def slopes(H, X, Y, Z, k):     # (how the relief leans, across and along the picture, a millimetre of the true surface)
    a = np.sqrt(np.gradient(X, axis=1) ** 2 + np.gradient(Y, axis=1) ** 2 + np.gradient(Z, axis=1) ** 2); b = np.sqrt(np.gradient(X, axis=0) ** 2 + np.gradient(Y, axis=0) ** 2 + np.gradient(Z, axis=0) ** 2); return np.gradient(H, axis=1) / np.maximum(a, 1e-4) * k, np.gradient(H, axis=0) / np.maximum(b, 1e-4) * k
RANGE = 1.6; gx, gy = slopes(HH, XX, YY, ZZ, 1.); pack = lambda gx, gy, b: np.stack([.5 - .5 * np.clip(gx / RANGE, -1, 1), .5 - .5 * np.clip(gy / RANGE, -1, 1), b], -1); shade = np.clip(AO, .02, 1) ** .85
COL = np.sqrt(np.clip(CC, 0, 1)) * np.sqrt(shade)[..., None]; REL = pack(gx, gy, KE)
gx, gy = np.gradient(SH, axis=1) / px, np.gradient(SH, axis=0) / px; LN = 256; lv = (np.arange(LN) + .5) * 2 * HALF_S / LN - HALF_S; LX, LY_ = from_uv(*np.meshgrid(lv, lv)); q = np.stack([LX.ravel(), LY_.ravel(), (take(SKZ, LX, LY_) + at_px(LOW_, LX, LY_)).ravel()], 1).astype(F); hit = cKDTree(COLLAR.pos[:, :2]).query(q[:, :2])[1]; q[:, 2] = np.maximum(q[:, 2], COLLAR.pos[hit, 2]) + .08; ao, key = light(q, COLLAR.nrm[hit], 2.5); away = smoothstep(.45, .20, COLLAR.nrm[hit] @ KEY); key = key * (1 - away) + away;     # (what is turned from the lamp is dark by itself: no shadow is asked for there)
ups = lambda A: np.asarray(Image.fromarray(nd.gaussian_filter(A.reshape(LN, LN), .8).astype(F)).resize((NS, NS), Image.BICUBIC)); SAO, SKE = np.clip(ups(ao), 0, 1), np.clip(ups(key), 0, 1); crease = np.clip(1 + 3.2 * (SH - nd.gaussian_filter(SH, .22 / px)) / .12, .80, 1.08)
SREL = pack(gx * (1 - .6 * SG), gy * (1 - .6 * SG), SKE * (1 - SG) + SG); SCOL = SC * np.sqrt(np.clip(SAO, .05, 1) ** .8 * (1 - SG) + SG)[..., None] * np.sqrt(crease * (1 - SG) + SG)[..., None]
for n_, A_ in dict(cut=COL, cut_r=REL, skin=SCOL, skin_r=SREL).items(): Image.fromarray((np.clip(A_, 0, 1) * 255).astype(np.uint8)).save(f'{OUT}/{n_}.png')
# -------------------------------------------------------------------- the shapes --
def fewer(m, count, tol, w=.35):     # (its rim keeps every corner: the cut and the skin meet there)
    from meshoptimizer._loader import lib; P_, U_, f = ctypes.POINTER(ctypes.c_float), ctypes.POINTER(ctypes.c_uint), lib.meshopt_simplifyWithAttributes; z_ = ctypes.c_size_t; f.argtypes = [U_, U_, z_, P_, z_, z_, P_, z_, P_, z_, ctypes.c_void_p, z_, ctypes.c_float, ctypes.c_uint, ctypes.c_void_p]; f.restype = z_
    I = np.ascontiguousarray(m.idx.ravel(), np.uint32); O = np.zeros_like(I); at = np.ascontiguousarray(m.nrm, F); wt = np.array([w] * 3, F); c = lambda a, t: a.ctypes.data_as(t); p = np.ascontiguousarray(m.pos, F); e = float(np.ptp(p, 0).max()); n = f(c(O, U_), c(I, U_), I.size, c(p, P_), len(p), 12, c(at, P_), 12, c(wt, P_), 3, None, 3 * count, tol / e, 1, None); return tidy(Mesh(m.pos, O[:n].reshape(-1, 3).astype(np.int64), m.nrm, **m.at))
# (its rim, once for both: every third corner of it, and those of its steps)
c_ = fewer(CUT, 26000, .010, .10); s_ = fewer(COLLAR, 24000, .016, .12); s_ = cache_order(s_); say('kept: the cut', c_.tris, len(c_.pos), 'the skin', s_.tris, len(s_.pos))
# before it is cut: the skin closed over it, a line from end to end. How far each corner goes aside and up for that
def closed(p):
    x, y, z = p.T.astype(float); out = np.maximum(np.maximum(np.abs(x) - W2, np.maximum(YB - y, y - YT)), 0); t = np.clip((y - YB) / (YT - YB), 0, 1); f = (1 - smoothstep(0, 7.5, out)) * np.where((y > YB) & (y < YT), 1., np.clip(1 - out / 5, 0, 1)); x2 = x * (1 - .985 * f); return np.stack([x2 - x, np.where(out > 0, take(SKZ, x2, y) + (z - take(SKZ, x, y)), take(SKZ, x2, y)) - z], 1)
i16 = lambda v, q: np.clip(np.round(np.asarray(v, float) / q), -32767, 32767).astype(np.int64); step = lambda V: ((np.diff(V, axis=0, prepend=0) + 32768) % 65536 - 32768).astype(np.int16).T.ravel(); order = lambda m: cache_order(m)
def hold(m, name, uv):
    m = order(m) if name == 'cut' else m; ix = m.idx.ravel(); hi = (np.maximum.accumulate(np.r_[-1, ix[:-1]]) + 1 - ix).astype(np.uint16 if len(m.pos) < 65536 else np.uint32); return {name + '_p': step(i16(m.pos, .001)), name + '_g': step(i16(closed(m.pos), .001)), name + '_n': (np.diff(np.round(octa(m.nrm) / 32767 * 127).astype(np.int64), axis=0, prepend=0) % 256).astype(np.uint8).T.ravel(), name + '_i': hi, **({name + '_u': step(i16(np.stack([m.at['S'], m.at['T']], 1), 1 / 32000))} if uv else {})}, dict(n=len(m.pos), tris=m.tris)
A1, d1 = hold(c_, 'cut', True); u_, v_ = to_uv(s_.pos[:, 0], s_.pos[:, 1]); s_.set(S=(u_ / HALF_S + 1) / 2, T=(v_ / HALF_S + 1) / 2); A2, d2 = hold(s_, 'skin', True)
# how the beat moves a place here: the giver's field (squeeze x y z, twist, the upper chambers x y z), as one smooth curve in x, y, z of this frame (products of their powers: POW), its error said
POW = [(a, b, c) for a in range(7) for b in range(7 - a) for c in range(3) if a + b + c < 7]
def powers(p): x, y, z = (p / 24).T; return np.stack([x ** a * y ** b * z ** c for a, b, c in POW], 1)
o_ = (AT + s_.pos[:, :1] * AL + s_.pos[:, 1:2] * AC + 25 * OU).astype(F); hit = SCENE.e.run(o_, np.broadcast_to(-OU, o_.shape).astype(F).copy(), query='INTERSECT', output=1); w_ = np.stack([1 - hit['u'] - hit['v'], hit['u'], hit['v']], 1); BK = np.einsum('ij,ijk->ik', w_, np.asarray(B3, float)[T[np.maximum(hit['primID'].astype(np.int64), 0)], :2])     # (how open a place lies and how much of the lamp it gets, as the giver has it)
near = np.linalg.norm(P - AT, axis=1) < 30; q = (P[near] - AT) @ M3; ok = (np.hypot(q[:, 0], q[:, 1]) < 25) & (q[:, 2] > -14); wt = np.where(np.hypot(q[ok, 0], q[ok, 1]) > 19, 3., 1.)[:, None]; B7 = Q7[near][ok]; CF = np.linalg.lstsq(powers(q[ok]) * wt, B7 * wt, rcond=None)[0]; rq = np.hypot(q[ok, 0], q[ok, 1]); E7 = np.abs(powers(q[ok]) @ CF - B7); say('the beat, off by mm', E7[rq < 23.5].max(0).round(3), 'at the rim', E7[(rq > 20.5) & (rq < 23.5) & (np.abs(q[ok, 2] - bend(q[ok, 0], q[ok, 1])) < 3)].max(0).round(3), 'of', np.abs(B7).max(0).round(2))
film(data_file(__file__, 'ht_pit'), arrays={**A1, **A2, 'skin_b': np.clip(np.round(BK * 255), 0, 255).astype(np.uint8).T.ravel(), 'beat': CF.astype(F).ravel()}, images={'cut': webp(COL, 82), 'cutR': webp(REL, 82), 'skin': webp(SCOL, 90), 'skinR': webp(SREL, 88)}, meta={'q': .001, 'cut': d1, 'skin': d2, 'at': AT.tolist(), 'axes': M3.T.ravel().tolist(), 'stands': STANDS, 'half': HALF, 'out': R_OUT, 'range': RANGE, 'deep': DEEP, 'bend': BEND, 'slit': [YB, YT, W2], 'ways': [v for _, v in FLOORS], 'steps': [Y1, Y2], 'powers': POW})
