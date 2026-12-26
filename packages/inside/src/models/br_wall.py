"""The wall: what the way down the brain looks at from the cortex to the synapse, as nested plates, each a picture of the generator's own tissue taken along the way's view, the finer inside the coarser."""
from br_ray import *
from scipy import ndimage
HERE = os.path.dirname(os.path.abspath(__file__)); WORK = os.environ.get('BR_WORK') or os.path.join(tempfile.gettempdir(), 'br-work'); os.makedirs(WORK, exist_ok=True)
THICK = 2900.   # (the cortex here)
LAYER = [0, .09, .16, .52, .55, .78, 1.]   # (I, II, III, IV hardly there, V, VI: shares of it)
SOMA = np.array([0., -760., 0.])
S_ = smoothstep
# ------------------------------------------------ the crown's own curve (its skin over the cut) --
import json
SITE = json.load(open(os.path.join(HERE, 'br_site.json'))); _x = (SITE['x0'] + np.arange(len(SITE['crown'])) * SITE['dx']) * 1000.; _z = np.array(SITE['crown']) * 1000.
def crown(x): return np.interp(x, _x, _z) + 9 * np.sin(x / 190. + 1) - 9 * np.sin(1.)   # (the skin's height over the cut)
_sl = ndimage.gaussian_filter1d(np.gradient(_z, _x), 3)
def down(P):
    """how deep a place lies under the skin, the way up there (out of the brain), and where along the skin it belongs"""
    x = P[:, 0]; y = P[:, 1]; s = np.array(x, float)
    for _ in range(4): sl = np.interp(s, _x, _sl); s = s + .7 * ((x - s) + sl * (y - np.interp(s, _x, _z))) / (1 + sl * sl)
    sl = np.interp(s, _x, _sl); c = 1 / np.sqrt(1 + sl * sl); d = (np.interp(s, _x, _z) - y) * c + (s - x) * sl * c * -1.; return d + 9 * np.sin(x / 190. + 1) - 9 * np.sin(1.), np.stack([-sl * c, c, np.zeros_like(c)], 1), s
COL = {k: lin(v) for k, v in dict(ivory='#efe2cf', rose='#dcae9f', pearl='#c3cbd8', lilac='#b9a4be', sand='#e2c39b', plum='#8a6276', glia='#8f8fae', oligo='#a7aec6', vein='#7a2f3a', art='#b8402f', cap='#a83a34', wm='#efe7da', g1='#6f6675', g3='#6e5259', g5='#70544e', g6='#655155', gw='#a5988c', b1='#9a92a6', b2='#b9a0a8', b3='#bb9c9a', b4='#b8a3a8', b5='#c4a48c', b6='#a7a2b0', bw='#c9c4c4').items()}
def bands(d, vals):
    """a number (or colour) a layer, softly from one to the next"""
    x = d / THICK; v = np.array([np.atleast_1d(a) for a in vals], float); o = np.broadcast_to(v[0], (len(x), v.shape[1])).copy()
    for i, b in enumerate(LAYER[1:]): w = S_(b - .022, b + .022, x)[:, None]; o = o * (1 - w) + v[i + 1] * w
    return o
# cells a cubic millimetre (thousands) and their mean half width, micrometres, by layer; the last is the white matter (its cells are glia)
DENS = [1.5, 26, 15, 17, 11, 14, 2.]; HALF = [5., 6.2, 8.2, 6.0, 9.5, 7.4, 5.]; GLIA = [16, 10, 10, 10, 12, 16, 46]; INTER = [.98, .22, .20, .30, .20, .16, .9]

def people(r, x0, x1, y0, y1, z0, z1, k=1.):
    """the cells of a box: place, kind (0 pyramidal, 1 Betz, 2 interneuron, 3 star glia, 4 small round glia), half width, up"""
    V = (x1 - x0) * (y1 - y0) * (z1 - z0) * 1e-9; n = r.poisson(V * 80e3 * k); P = np.stack([r.uniform(x0, x1, n), r.uniform(y0, y1, n), r.uniform(z0, z1, n)], 1); d, up, s = down(P); u = r.random(n) * 80; dn = bands(d, DENS)[:, 0]; dg = bands(d, GLIA)[:, 0]
    # columns: the cells stand in loose upright rows, about 45 micrometres apart
    col = .5 + .5 * np.cos(s * 2 * np.pi / 46 + 2.2 * np.sin(s / 170) + P[:, 2] / 40.); dn *= .45 + 1.1 * col; live = d > 14; ne = live & (u < dn); gl = live & (u >= dn) & (u < dn + dg); keep = ne | gl; P, d, up, s, ne, gl = (a[keep] for a in (P, d, up, s, ne, gl)); n = len(P); q = r.random(n); kind = np.where(gl, np.where(q < bands(d, [.8, .5, .45, .4, .3, .25, .12])[:, 0], 3, 4), np.where(q < bands(d, INTER)[:, 0], 2, 0)); half = bands(d, HALF)[:, 0] * np.exp(r.normal(0, .16, n))
    x = d / THICK; half *= 1 + .35 * S_(.3, .5, x) * (x < .53) * (kind == 0); betz = (kind == 0) & (x > .64) & (x < .77) & (r.random(n) < .055); kind[betz] = 1; half[betz] = r.uniform(17, 27, betz.sum()); half = np.where(kind == 2, 5.6 * np.exp(r.normal(0, .15, n)), np.where(kind == 3, 4.4, np.where(kind == 4, 3.6, half))); return P, kind, half, up, d

_proto = {}
def protos(tris):
    if tris not in _proto:
        cache = os.path.join(WORK, f'proto{tris}.npz')
        import pickle
        if os.path.exists(cache + '.p'): _proto[tris] = pickle.load(open(cache + '.p', 'rb'))
        else:
            h = .09 if tris < 1500 else .05; _proto[tris] = ([pyramid_body(20 + i, tris, h) for i in range(9)], [star_body(40 + i, tris * 3 // 4, h, 3 + i % 3, 1.9, .21) for i in range(5)], [star_body(60 + i, tris, h, 9 + i % 4, 2.3, .13) for i in range(4)], [star_body(80 + i, tris // 2, h, 2, 1.5, .1) for i in range(3)]); pickle.dump(_proto[tris], open(cache + '.p', 'wb'))
    return _proto[tris]

def crowd(S, r, P, kind, half, up, d, tris=300, lod=1, sides=5, spines=0., box=None, golgi=1., trunks=1., dim=1.):
    """bodies and branches of these cells. lod 0: a trunk and stumps; 1: branches; 2: finer, with thorns.
    golgi: the share of the cells whose whole tree is drawn, as such a stain picks a few out of all; trunks: the share of the others that show their trunk; dim: how much the others stand back"""
    PR = protos(tris); n = len(P); tilt = r.normal(0, .07, (n, 3)); tilt[kind >= 2] *= 14; Y = norm(up + tilt); X, Z = around(Y, r); hue = r.random(n)
    warm = np.where(hue[:, None] < .45, COL['ivory'], np.where(hue[:, None] < .75, COL['sand'], COL['rose'])) * r.uniform(.85, 1.08, (n, 1)); full = r.random(n) < np.where(kind == 1, 1., np.where(kind == 0, golgi, golgi * .6)); trunk = full | (r.random(n) < trunks); full_ = full
    lay = bands(d, [COL['b1'], COL['b2'], COL['b3'], COL['b4'], COL['b5'], COL['b6'], COL['bw']]) * np.exp(r.normal(0, .16, (n, 1)) + r.normal(0, .05, (n, 3))) * dim; c = np.where(full[:, None], np.where((kind == 2)[:, None], COL['lilac'] * r.uniform(.9, 1.15, (n, 1)), warm), lay); c = np.where((kind == 3)[:, None] & ~full[:, None], COL['glia'] * r.uniform(.7, 1.0, (n, 1)) * dim, c); c = np.where((kind == 4)[:, None], COL['oligo'] * r.uniform(.7, 1.0, (n, 1)) * dim, c)
    st = {k: [] for k in 'SDRCHUKGT'}
    for fam, sel in ((0, kind <= 1), (1, kind == 2), (2, kind == 3), (3, kind == 4)):
        fam_ = PR[fam]; w = np.where(sel)[0]; pick = r.integers(0, len(fam_), len(w))
        for i, (m, out) in enumerate(fam_):
            q = w[pick == i]; S.copies(m, P[q], X[q], Y[q], Z[q], half[q], c[q], fam + 1)
            for j, (a, dr, th) in enumerate(out):
                M = lambda v: X[q] * v[0] + Y[q] * v[1] + Z[q] * v[2]; st['S'].append(P[q] + M(a) * half[q, None]); st['D'].append(M(dr)); st['R'].append(th * half[q]); st['C'].append(c[q]); st['H'].append(half[q]); st['U'].append(up[q]); st['G'].append(full_[q]); st['T'].append(trunk[q]); st['K'].append(np.full(len(q), 0 if fam == 0 and j == 0 else 2 if fam == 0 and j == len(out) - 1 else 1 if fam == 0 else 3 + fam))
    st = {k: np.concatenate(v) for k, v in st.items()}; K = st['K']; big = st['H'] / 8.; g = lambda m: (st['S'][m], st['D'][m]); step = {0: 28., 1: 16., 2: 4.}[lod]; th = lambda x: np.clip(x, .28 if lod == 2 else .45, None)
    G = st['G']; a = (K == 0) & st['T']; dep = down(st['S'][a])[0]; L = np.clip(dep - r.uniform(20, 190, a.sum()) - 16, 30, 1500) * np.where(r.random(a.sum()) < .8, 1, .5); rr = st['R'][a]; T = walks(*g(a), L, rr, th(rr * .42), st['U'][a], .02, .035, step, int(r.integers(1e9)), .7); S.lines(under(T), sides + 1, st['C'][a], 1); lines = [(T, st['C'][a], big[a])]
    if lod:
        # side branches of the trunk, and its tuft under the skin
        m, p, w, rt = points_on(*T, r, np.clip(L / 60, 1, 8) * G[a], .03, .5); q = norm(np.cross(w, r.normal(size=w.shape))); ro = np.clip(rt * .55, .5, 1.1 * big[a][m]); O = walks(p, q + .35 * w, r.uniform(50, 170, len(p)) * big[a][m] ** .4, ro, th(ro * .45), st['U'][a][m], .0015, .11, step, int(r.integers(1e9))); S.lines(O, sides, st['C'][a][m], 1); lines.append((O, st['C'][a][m], big[a][m]))
        e = T[1] [1:] - 1; near = (dep - L < 330) & G[a]; ti = np.where(near)[0]; ti = np.repeat(ti, 4); E = T[0][e[ti]]; ew = norm(T[0][e[ti]] - T[0][e[ti] - 1]); q = ew * .7 + norm(r.normal(size=(len(ti), 3))) * .9; ro = np.clip(T[2][e[ti]] * .8, .45, 1.4); O = walks(E, q, r.uniform(90, 230, len(ti)), ro, th(ro * .5), st['U'][a][ti], .004, .12, step, int(r.integers(1e9))); S.lines(under(O), sides, st['C'][a][ti], 1); lines.append((O, st['C'][a][ti], big[a][ti]))
        # branches from the foot, each forking once or twice
        a = (K == 1) & G; rr = np.clip(st['R'][a], .7, 3.2); L = r.uniform(60, 150, a.sum()) * big[a] ** .5; B = walks(*g(a), L, rr, th(rr * .5), None, 0, .075, step, int(r.integers(1e9))); S.lines(B, sides + 1, st['C'][a], 1); lines.append((B, st['C'][a], big[a]))
        m, p, w, rt = points_on(*B, r, 2.4, .12, .8); ro = np.clip(rt * .8, .45, None); O = walks(p, w + .8 * norm(np.cross(w, r.normal(size=w.shape))), r.uniform(50, 150, len(p)) * big[a][m] ** .4, ro, th(ro * .5), None, 0, .09, step, int(r.integers(1e9))); S.lines(O, sides, st['C'][a][m], 1); lines.append((O, st['C'][a][m], big[a][m]))
        a = (K == 2) & G; X_ = walks(*g(a), r.uniform(150, 500, a.sum()), np.clip(st['R'][a], .5, 1.2), .5, -st['U'][a], .01, .05, step, int(r.integers(1e9))); S.lines(X_, 4, st['C'][a] * .9, 1)
        a = (K == 4) & G; rr = np.clip(st['R'][a], .5, 1.1); B = walks(*g(a), r.uniform(40, 130, a.sum()), rr, .45, None, 0, .13, step, int(r.integers(1e9)), 1, .5); S.lines(B, sides, st['C'][a], 2); m, p, w, rt = points_on(*B, r, 1.6, .1, .8); O = walks(p, w + norm(r.normal(size=w.shape)), r.uniform(30, 90, len(p)), .55, .4, None, 0, .13, step, int(r.integers(1e9)), 1, .5); S.lines(O, sides, st['C'][a][m], 2)
        a = (K == 5) & G; B = walks(*g(a), r.uniform(14, 30, a.sum()), .5, .22, None, 0, .22, step * .5, int(r.integers(1e9))); S.lines(B, 4, st['C'][a], 3); m, p, w, rt = points_on(*B, r, 5 if lod > 1 else 2, .1, .95); O = walks(p, w + 1.2 * norm(r.normal(size=w.shape)), r.uniform(4, 14, len(p)), .3, .14, None, 0, .25, step * .5, int(r.integers(1e9))); S.lines(O, 3, st['C'][a][m], 3)
        a = (K == 6) & G; B = walks(*g(a), r.uniform(10, 28, a.sum()), .4, .22, None, 0, .16, step * .5, int(r.integers(1e9))); S.lines(B, 3, st['C'][a], 4)
    if spines:
        for (T, c_, b_) in lines[:5]:
            L = np.add.reduceat(np.r_[np.linalg.norm(np.diff(T[0], axis=0), axis=1), 0] * (np.r_[np.diff(np.repeat(np.arange(len(T[1]) - 1), np.diff(T[1]))), 1] == 0), T[1][:-1]); m, p, w, rt = points_on(*T, r, L * spines, .06, 1.)
            if box is not None: k = (p[:, 0] > box[0]) & (p[:, 0] < box[1]) & (p[:, 1] > box[2]) & (p[:, 1] < box[3]) & (p[:, 2] > box[4]); m, p, w, rt = m[k], p[k], w[k], rt[k]
            thorns(S, r, p, w, rt, c_[m], 4 if lod < 2 else 5)
    return S
def under(T, by=14.):
    """nothing grows out through the skin: what comes nearer than `by` runs along under it"""
    P = T[0]; d, up, _ = down(P); k = np.clip(by * (1 + .8 * np.sin(P[:, 0] / 9.)) - d, 0, None); P -= up * k[:, None]; return T
def thorns(S, r, p, w, rt, c, sides=5):
    n = len(p)
    if not n: return
    q = norm(np.cross(w, r.normal(size=w.shape)) + .35 * w * r.normal(size=(n, 1))); l = r.uniform(.7, 1.9, n); neck = r.uniform(.09, .16, n); head = r.uniform(.24, .5, n); u = np.array([0, .3, .62, .8, .95, 1.]); rad = np.stack([neck * 1.5, neck, head * .8, head, head * .7, head * .1], 1); bend = norm(r.normal(size=(n, 3))) * .16
    P = p[:, None] + q[:, None] * (rt * .8 + l[:, None] * u).reshape(n, 6, 1) if False else p[:, None] + q[:, None] * (rt[:, None] * .8 + l[:, None] * u[None])[..., None] + bend[:, None] * (u ** 2)[None, :, None] * l[:, None, None]; V, N, I = tubes(P.reshape(-1, 3), np.arange(n + 1) * 6, rad.ravel(), sides); S.add(V, N, I, np.repeat(np.repeat(c, 6, 0), sides, 0), 1)

def vessels(S, r, x0, x1, y0, y1, z0, z1, sides=8, step=8., gap=62., cap_r=3.3):
    """vessels straight down from the skin, and between them the fine mesh"""
    n = max(1, int((x1 - x0) * (z1 - z0) / 1e6 * 26)); x = r.uniform(x0, x1, n); z = r.uniform(z0, z1, n); y = crown(x) + 6; art = r.random(n) < .4; deep = np.where(r.random(n) < .25, r.uniform(2900, 4200, n), r.uniform(500, 2700, n)); ra = np.where(art, 1, 1.45) * np.interp(deep, [400, 4200], [7, 21]) * r.uniform(.8, 1.2, n); P0 = np.stack([x, y, z], 1); d, up, _ = down(P0 - [0, 20, 0]); c = np.where(art[:, None], COL['art'], COL['vein'])
    T = walks(P0, -up, deep, ra, ra * .4, -up, .004, .018, step * 2, int(r.integers(1e9)), .8, .04); S.lines(T, sides + 4, c, 8); m, p, w, rt = points_on(*T, r, deep / 130, .02, .98); ro = np.clip(rt * .5, 3.4, 8); O = walks(p, np.cross(w, r.normal(size=w.shape)), r.uniform(60, 200, len(p)), ro, cap_r, None, 0, .10, step, int(r.integers(1e9)), 1, .05); S.lines(O, sides, c[m], 8)
    V = (x1 - x0) * (y1 - y0) * (z1 - z0); k = int(V / gap ** 3); Q = np.stack([r.uniform(x0, x1, k), r.uniform(y0, y1, k), r.uniform(z0, z1, k)], 1); d, _, _ = down(Q); Q = Q[(d > 30) & (r.random(k) < np.where(d > THICK * 1.05, .3, 1))]; t = cKDTree(Q)
    for _ in range(3): j = t.query(Q, k=7)[1]; dl = Q[:, None] - Q[j[:, 1:]]; l = np.linalg.norm(dl, axis=2, keepdims=True); Q = Q + (dl / l * np.clip(gap * .95 - l, 0, None)).sum(1) * .18; t = cKDTree(Q)
    j = t.query(Q, k=4)[1]; e = np.unique(np.sort(np.concatenate([np.stack([j[:, 0], j[:, i]], 1) for i in (1, 2, 3)]), 1), axis=0); e = e[r.random(len(e)) < .8]; a, b = Q[e[:, 0]], Q[e[:, 1]]; l = np.linalg.norm(b - a, axis=1); m = 9; u = np.linspace(0, 1, m)[None, :, None]; s1 = norm(r.normal(size=a.shape)) * l[:, None] * .22; s2 = norm(r.normal(size=a.shape)) * l[:, None] * .10; C = a[:, None] * (1 - u) + b[:, None] * u + s1[:, None] * np.sin(np.pi * u) + s2[:, None] * np.sin(2 * np.pi * u); rad = cap_r * r.uniform(.85, 1.2, len(e)); S.lines((C.reshape(-1, 3), np.arange(len(e) + 1) * m, np.repeat(rad, m)), sides, np.repeat(COL['cap'][None], len(e), 0) * r.uniform(.8, 1.15, (len(e), 1)), 8)

def fibres(S, r, x0, x1, y0, y1, z0, z1, per, rad=(.3, .7), length=(200, 600), step=12., sides=3, where=None, col=None, way=None, wander=.05):
    """thin threads of the tissue: axons. per: how many begin in a cubic millimetre; where(d): a share by depth; way(P, up): the way they start"""
    n = r.poisson((x1 - x0) * (y1 - y0) * (z1 - z0) * 1e-9 * per); P = np.stack([r.uniform(x0, x1, n), r.uniform(y0, y1, n), r.uniform(z0, z1, n)], 1); d, up, _ = down(P); k = d > 6
    if where: k &= r.random(n) < where(d)
    P, d, up = P[k], d[k], up[k]; n = len(P); D = way(P, up) if way else r.normal(size=(n, 3)); c = (col if col is not None else COL['pearl']) * r.uniform(.6, 1.05, (n, 1)); L = r.uniform(*length, n); ra = r.uniform(*rad, n); T = walks(P - norm(D) * L[:, None] / 2, D, L, ra, ra, D, .004, wander, step, int(r.integers(1e9)), 1, .1); S.lines(T, sides, c, 5); return T

def ground(S, pl, base, amp, r, seed=3, res=None, deep=0., kinds=None):
    """what lies behind the cells: the tissue's felt, a soft uneven face `base` micrometres back, coloured by its layer"""
    n = res or pl.px // 2; W = pl.w * 1.12; H = pl.h * 1.12 + base * .5; m = int(n * H / W); x = pl.x + (np.arange(n) / (n - 1) - .5) * W; y = pl.y + (np.arange(m) / (m - 1) - .5) * H; X, Y = np.meshgrid(x, y); P = np.stack([X.ravel(), Y.ravel(), np.zeros(n * m)], 1).astype(F); d, up, s = down(P); nz = Noise(seed); k = 1 / pl.w; Q = np.stack([s * 1., d * .30, np.zeros_like(s)], 1).astype(F)
    f1 = nz.fbm(P, 9 * k, 4); f2 = nz.fbm(P + 50, 60 * k, 3); st = nz.fbm(Q, 1 / 26., 3); Z = -base + amp * (f1 * 1.1 + f2 * .35 + st * .35); g = bands(d, [COL['g1'], COL['g1'] * .97, COL['g3'], COL['g3'] * 1.02, COL['g5'], COL['g6'], COL['gw']]) * (1 + .16 * st + .10 * f2)[:, None]
    # cells deeper in, out of reach of the eye: soft lights and darks in it
    v = nz.fbm(P + 200, 1 / 16., 2); w = bands(d, DENS)[:, 0] / 26.; g = g * (1 + .30 * S_(.12, .5, v) * w - .22 * S_(.1, .5, -v))[:, None]; g = np.clip(g, .01, 1); top = d < 2; Z = np.where(top, Z - 0, Z); V = np.stack([P[:, 0], P[:, 1], Z], 1).astype(F); i = np.arange(n * m).reshape(m, n); a, b, c, e = i[:-1, :-1].ravel(), i[:-1, 1:].ravel(), i[1:, :-1].ravel(), i[1:, 1:].ravel(); I = np.concatenate([np.stack([a, b, c], 1), np.stack([b, e, c], 1)]); I = I[~(d[I] < -4).all(1)]; M = Mesh(V, I); S.add(V, M.nrm, I, g, 0); return S
