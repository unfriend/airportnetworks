"""The wall: what the way down the brain looks at from the cortex to the synapse, as nested plates, each a picture of the generator's own tissue taken along the way's view, the finer inside the coarser."""
from br_ray import *
from scipy import ndimage
HERE = os.path.dirname(os.path.abspath(__file__)); WORK = os.environ.get('BR_WORK') or os.path.join(tempfile.gettempdir(), 'br-work'); os.makedirs(WORK, exist_ok=True)
THICK = 2900.   # (the cortex here)
LAYER = [0, .095, .175, .50, .565, .77, 1.]   # (I, II, III, IV, V, VI: shares of it; IV is thin here, before the central groove, but there: Garcia-Cabezas and Barbas 2014)
SOMA = np.array([0., -760., .2])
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
COL = {k: lin(v) for k, v in dict(sheath='#d8cdbb', felt='#6b4b49', ivory='#f6e3c4', rose='#e2a690', pearl='#c3cbd8', lilac='#b99fc6', sand='#f0c88f', plum='#8a6276', glia='#6d7396', oligo='#7f88a8', vein='#6a1f35', art='#8f1611', cap='#86140f', wm='#eadcc2', g1='#5b4d60', g2='#5a3e4c', g4='#5f4540', g3='#5d3c40', g5='#6d4a33', g6='#463a4d', gw='#b9a58c', b1='#7f7796', b2='#a07a92', b3='#b5807a', b4='#a5838c', b5='#bb9071', b6='#857f96', bw='#c0b6ab').items()}
def bands(d, vals):
    """a number (or colour) a layer, softly from one to the next"""
    x = d / THICK; v = np.array([np.atleast_1d(a) for a in vals], float); o = np.broadcast_to(v[0], (len(x), v.shape[1])).copy()
    for i, b in enumerate(LAYER[1:]): w = S_(b - .022, b + .022, x)[:, None]; o = o * (1 - w) + v[i + 1] * w
    return o
# cells a cubic millimetre (thousands) and their mean half width, micrometres, by layer; the last is the white matter (its cells are glia)
DENS = [1.2, 40, 19, 62, 10, 21, 1.5]; HALF = [4.6, 5.9, 8.6, 4.7, 11.0, 7.0, 4.6]; GLIA = [13, 10, 10, 10, 12, 14, 40]; INTER = [.98, .20, .18, .55, .18, .16, .9]

def people(box, seed=11):
    """The cells of the whole wall, the same for every plate: place, kind (0 pyramidal, 1 Betz, 2 interneuron, 3 star glia, 4 small round glia), half width, up, how deep, a key each."""
    r = rng(seed); x0, x1, y0, y1, z0, z1 = box; V = (x1 - x0) * (y1 - y0) * (z1 - z0) * 1e-9; n = int(V * 100e3); P = np.stack([r.uniform(x0, x1, n), r.uniform(y0, y1, n), r.uniform(z0, z1, n)], 1); d, up, s = down(P); u = r.random(n) * 100; dn = bands(d, DENS)[:, 0]; dg = bands(d, GLIA)[:, 0]
    # columns: the cells stand in loose upright rows, about 45 micrometres apart
    col = .5 + .5 * np.cos(s * 2 * np.pi / 46 + 2.2 * np.sin(s / 170) + P[:, 2] / 40.); dn *= .45 + 1.1 * col; live = d > 14; ne = live & (u < dn); gl = live & (u >= dn) & (u < dn + dg); keep = np.where(ne | gl)[0]; P, d, up, s, ne, gl = (a[keep] for a in (P, d, up, s, ne, gl)); n = len(P); q = r.random(n); kind = np.where(gl, np.where(q < bands(d, [.8, .5, .45, .4, .3, .25, .12])[:, 0], 3, 4), np.where(q < bands(d, INTER)[:, 0], 2, 0)); half = bands(d, HALF)[:, 0] * np.exp(r.normal(0, .16, n))
    x = d / THICK; half *= 1 + .55 * S_(.22, .48, x) * (x < .53) * (kind == 0); betz = (kind == 0) & (x > .61) & (x < .74) & (r.random(n) < .075); kind[betz] = 1; half[betz] = r.uniform(17, 27, betz.sum()); half = np.where(kind == 2, 5.6 * np.exp(r.normal(0, .15, n)), np.where(kind == 3, 4.4, np.where(kind == 4, 3.6, half)))
    # (nobody stands in another: of two that overlap the later one goes; and none stands in the measured cell's body)
    t = cKDTree(P); pr = t.query_pairs(26., output_type='ndarray'); bad = np.linalg.norm(P[pr[:, 0]] - P[pr[:, 1]], axis=1) < .82 * (half[pr[:, 0]] + half[pr[:, 1]]); gone = np.zeros(n, bool); lose = np.where(half[pr[bad, 0]] < half[pr[bad, 1]], pr[bad, 0], pr[bad, 1]); gone[lose] = True; gone |= np.linalg.norm((P - SOMA) * [1, .8, 1], axis=1) < 20
    k = ~gone; return dict(P=P[k], kind=kind[k], half=half[k], up=up[k], d=d[k], key=mix_(keep[k], seed))
def near(C, pl, m=None):
    """those of them a plate can see: in its window, or below it with a trunk that comes up through it"""
    m = m if m is not None else 160.; x, y = C['P'][:, 0], C['P'][:, 1]; k = (np.abs(x - pl.x) < pl.w / 2 + m) & (y < pl.y + pl.h / 2 + m * .6) & (y > pl.y - pl.h / 2 - m - 1100); low = y < pl.y - pl.h / 2 - m; C = {q: v[k] for q, v in C.items()}; C['low'] = low[k]; return C

_proto = {}
def protos(tris):
    if tris not in _proto:
        cache = os.path.join(WORK, f'body2_{tris}')
        import pickle
        if os.path.exists(cache + '.p'): _proto[tris] = pickle.load(open(cache + '.p', 'rb'))
        else:
            h = .09 if tris < 1500 else .05; _proto[tris] = ([pyramid_body(20 + i, tris, h) for i in range(9)], [star_body(40 + i, tris * 3 // 4, h, 3 + i % 3, 1.9, .21) for i in range(5)], [star_body(60 + i, tris, h, 9 + i % 4, 2.3, .13) for i in range(4)], [star_body(80 + i, tris // 2, h, 2, 1.5, .1) for i in range(3)]); pickle.dump(_proto[tris], open(cache + '.p', 'wb'))
    return _proto[tris]

def crowd(S, C, tris=300, by=2, sides=5, spines=0., box=None, golgi=1., trunks=1., dim=1., least=.45, stain=1., hush=0., tone=None):
    """Bodies and branches of these cells. golgi: the share of the cells whose whole tree is drawn, as such a stain picks a few out of all; trunks: the share that show their trunk; dim: how much the
    others stand back; hush: how much more the small ones do, most of them, so that a few large cells carry the picture; by: every how manyth point of a branch is drawn; least: the thinnest radius, micrometres; spines: thorns a micrometre, in box."""
    PR = protos(tris); P, kind, half, up, d, key, low = (C[k] for k in ('P', 'kind', 'half', 'up', 'd', 'key', 'low')); n = len(P); g = lambda *k: u_(key, *k); nrm = lambda k: (way_(key, k) * (g(k, 3) ** .5)[:, None])
    tilt = nrm(1) * .19; tilt[kind >= 2] *= 14; Y = norm(up + tilt); X = norm(np.cross(Y, way_(key, 2))); Z = np.cross(X, Y); hue = g(5)
    full = g(6) < np.where(kind == 1, max(golgi, .5), np.where(kind == 0, golgi, golgi * .5)) ; trunk = full | (g(7) < trunks); full_ = full; full = full & ~low
    warm = lin('#ddd4cc') * (.86 + .16 * g(8))[:, None]
    lay = bands(d, [COL['b1'], COL['b2'], COL['b3'], COL['b4'], COL['b5'], COL['b6'], COL['bw']]) * np.exp((g(9) - .5) * .5)[:, None] * np.exp((np.stack([g(10), g(11), g(12)], 1) - .5) * .16) * dim * (1 - hush * (1 - np.clip((half - 6.5) / 7, 0, 1) * .7) * (1 - g(15) ** 3))[:, None]; c = np.where(full_[:, None], np.where((kind == 2)[:, None], COL['lilac'] * (.9 + .25 * g(8))[:, None], warm) * stain, lay); c = np.where((kind == 3)[:, None] & ~full_[:, None], COL['glia'] * (.7 + .3 * g(8))[:, None] * dim, c); c = np.where((kind == 4)[:, None], COL['oligo'] * (.7 + .3 * g(8))[:, None] * dim, c)
    if tone is not None: c = tone * np.exp((g(9) - .5) * .4)[:, None]
    st = {k: [] for k in ('S', 'D', 'R', 'C', 'H', 'U', 'K', 'G', 'T', 'k', 'low')}; b_ = ~low; S.hearts.append((P[b_] - Y[b_] * half[b_, None] * .02, half[b_] * np.where(kind[b_] < 2, .50, .62)))
    for fam, sel in ((0, kind <= 1), (1, kind == 2), (2, kind == 3), (3, kind == 4)):
        fam_ = PR[fam]; w = np.where(sel)[0]; pick = mix_(key[w], 13) % len(fam_)
        for i, (m, out) in enumerate(fam_):
            q = w[pick == i]; b_ = q[~low[q]]; S.copies(m, P[b_], X[b_], Y[b_], Z[b_], half[b_], c[b_], fam + 1)
            for j, (a, dr, th) in enumerate(out):
                M = lambda v: X[q] * v[0] + Y[q] * v[1] + Z[q] * v[2]; st['S'].append(P[q] + M(a) * half[q, None]); st['D'].append(M(dr)); st['R'].append(th * half[q]); st['C'].append(c[q] * np.where(full_[q], 1, .66)[:, None]); st['H'].append(half[q]); st['U'].append(up[q]); st['G'].append(full[q]); st['T'].append(trunk[q]); st['low'].append(low[q]); st['k'].append(mix_(key[q], j, 14)); st['K'].append(np.full(len(q), 0 if fam == 0 and j == 0 else 2 if fam == 0 and j == len(out) - 1 else 1 if fam == 0 else 3 + fam))
    st = {k: np.concatenate(v) for k, v in st.items()}; K = st['K']; big = st['H'] / 8.; G = st['G']; th = lambda x: np.clip(x, least, None); lines = []; Uk = lambda *q: u_(st['k'], *q)
    def draw(W, sd, col, bg, under_=False, kind=1):
        if under_: W = under(W)
        S.lines(thinned(W, by), sd, col, kind); lines.append((W, col, bg))
    a = (K == 0) & st['T']; dep = down(st['S'][a])[0]; L = np.clip((dep - (20 + 170 * Uk(1)[a]) - 16), 30, 1500) * np.where(Uk(2)[a] < .8, 1, .5); rr = st['R'][a]; T = walks(st['S'][a], st['D'][a], L, rr, th(rr * .42), st['U'][a], .006, .030, 8., st['k'][a], .7); sway(T, 2.2); draw(T, sides + 1, st['C'][a], big[a], True)
    # side branches of the trunk, and its tuft under the skin
    Ga = G[a]; m, p, w, rt, k = points_on(T, np.clip(L / 60, 1, 8) * Ga, .03, .5); ro = np.clip(rt * .55, .5, 1.1 * big[a][m]); draw(walks(p, norm(np.cross(w, way_(k, 3))) + .35 * w, (50 + 120 * u_(k, 4)) * big[a][m] ** .4, ro, th(ro * .45), st['U'][a][m], .0015, .08, 8., k), sides, st['C'][a][m], big[a][m])
    e = T[1][1:] - 1; ti = np.repeat(np.where((dep - L < 330) & Ga)[0], 4); k = mix_(T[4][ti], np.arange(len(ti)) % 4, 5); E = T[0][e[ti]]; ew = norm(T[0][e[ti]] - T[0][e[ti] - 1]); ro = np.clip(T[2][e[ti]] * .8, .45, 1.4); draw(walks(E, ew * .7 + way_(k, 3) * .9, 90 + 140 * u_(k, 4), ro, th(ro * .5), st['U'][a][ti], .004, .09, 8., k), sides, st['C'][a][ti], big[a][ti], True)
    # branches from the foot, each forking once or twice
    a = (K == 1) & G; rr = np.clip(st['R'][a], .7, 3.2); L = (60 + 90 * Uk(1)[a]) * big[a] ** .5; B = walks(st['S'][a], st['D'][a], L, rr, th(rr * .5), None, 0, .055, 8., st['k'][a]); draw(B, sides + 1, st['C'][a], big[a])
    m, p, w, rt, k = points_on(B, 2.4, .12, .8); ro = np.clip(rt * .8, .45, None); draw(walks(p, w + .8 * norm(np.cross(w, way_(k, 3))), (50 + 100 * u_(k, 4)) * big[a][m] ** .4, ro, th(ro * .5), None, 0, .07, 8., k), sides, st['C'][a][m], big[a][m])
    a = (K == 2) & G; S.lines(thinned(walks(st['S'][a], st['D'][a], 150 + 350 * Uk(1)[a], np.clip(st['R'][a], .5, 1.2), th(.5), -st['U'][a], .01, .04, 8., st['k'][a]), by), 4, st['C'][a] * .9, 1)
    a = (K == 4) & G; rr = np.clip(st['R'][a], .5, 1.1); B = walks(st['S'][a], st['D'][a], 40 + 90 * Uk(1)[a], rr, th(.45), None, 0, .10, 8., st['k'][a], 1, .5); S.lines(thinned(B, by), sides, st['C'][a], 2); m, p, w, rt, k = points_on(B, 1.6, .1, .8); S.lines(thinned(walks(p, w + way_(k, 3), 30 + 60 * u_(k, 4), th(.55), th(.4), None, 0, .10, 8., k, 1, .5), by), sides, st['C'][a][m], 2)
    if by <= 2:
        a = (K == 5) & ~np.isnan(K); near_ = st['H'] > 0; a &= near_; B = walks(st['S'][a], st['D'][a], 14 + 16 * Uk(1)[a], .5, .22, None, 0, .22, 3., st['k'][a]); S.lines(B, 4, st['C'][a], 3); m, p, w, rt, k = points_on(B, 5 if by < 2 else 2, .1, .95); S.lines(walks(p, w + 1.2 * way_(k, 3), 4 + 10 * u_(k, 4), .3, .14, None, 0, .25, 2.5, k), 3, st['C'][a][m], 3)
        a = K == 6; S.lines(walks(st['S'][a], st['D'][a], 10 + 18 * Uk(1)[a], .4, .22, None, 0, .16, 4., st['k'][a]), 3, st['C'][a], 4)
    a = (K == 1) & ~G & (st['low'] == 0); rr = st['R'][a]; w = walks(st['S'][a], st['D'][a], (16 + 34 * Uk(1)[a]) * big[a] ** .5, rr, rr * .22, None, 0, .06, 8. if by > 1 else 4., st['k'][a], .9); S.lines(thinned(w, 1 if by < 3 else 2), max(3, sides - 1), st['C'][a], 1)
    a = (K == 0) & ~st['T'] & (st['low'] == 0); rr = st['R'][a]; w = walks(st['S'][a], st['D'][a], (40 + 90 * Uk(1)[a]) * big[a] ** .5, rr, rr * .22, st['U'][a], .006, .035, 8., st['k'][a], .8); S.lines(under(thinned(w, 1 if by < 3 else 2)), max(3, sides - 1), st['C'][a], 1)
    if spines:
        for (T, c_, b_) in lines:
            if S.onto: T = (S.onto(T[0], T[2]),) + tuple(T[1:])
            if len(T[1]) < 2: continue
            m, p, w, rt, k = points_on(T, np.add.reduceat(np.r_[np.linalg.norm(np.diff(T[0], axis=0), axis=1), 0] * (np.r_[np.diff(np.repeat(np.arange(len(T[1]) - 1), np.diff(T[1]))), 1] == 0), T[1][:-1]) * spines, .06, 1.)
            if box is not None: q = (p[:, 0] > box[0]) & (p[:, 0] < box[1]) & (p[:, 1] > box[2]) & (p[:, 1] < box[3]) & (p[:, 2] > box[4]); m, p, w, rt, k = m[q], p[q], w[q], rt[q], k[q]
            thorns(S, k, p, w, rt, c_[m], 4 if sides < 14 else 9, 6 if sides < 14 else 13)
    return S
def sway(W, by):
    """a slight waviness along a line, some 90 micrometres long"""
    P, off, R, T, key = W; n = np.diff(off); i = np.arange(len(P)) - np.repeat(off[:-1], n); w = np.minimum(i / 9., 1.); a, b, c, d = (np.repeat(u_(key, q) * 6.283, n) for q in (31, 32, 33, 34)); f = np.repeat(.28 + .26 * u_(key, 35), n); P[:, 0] += by * w * (np.sin(i * f + a) + .6 * np.sin(i * f * .43 + b)); P[:, 2] += by * w * (np.sin(i * f * .9 + c) + .6 * np.sin(i * f * .37 + d)); return W
def under(T, by=14.):
    """nothing grows out through the skin: what comes nearer than `by` runs along under it"""
    P = T[0]; d, up, _ = down(P); k = np.clip(by * (1 + .8 * np.sin(P[:, 0] / 9.)) - d, 0, None); P -= up * k[:, None]; return T
def thorns(S, k, p, w, rt, c, sides=5, m=6):
    n = len(p)
    if not n: return
    q = norm(np.cross(w, way_(k, 21)) + .35 * w * (2 * u_(k, 22) - 1)[:, None]); l = .7 + 1.2 * u_(k, 23); neck = .09 + .07 * u_(k, 24); head = .24 + .26 * u_(k, 25); u = np.array([0, .3, .62, .8, .95, 1.]); rad = np.stack([neck * 1.5, neck, head * .8, head, head * .7, head * .1], 1)
    if m > 6: x = np.linspace(0, 1, m); f = np.maximum(np.interp(x, [0, .12, .5], [1.7, 1.1, .95])[None] * neck[:, None], head[:, None] * np.sqrt(np.clip(1 - ((x[None] - 1 + (head / l)[:, None]) / (head / l)[:, None]) ** 2, 0, 1))); u, rad = x, np.maximum(f, .01)
    bend = way_(k, 26) * .16
    P = p[:, None] + q[:, None] * (rt[:, None] * .8 + l[:, None] * u[None])[..., None] + bend[:, None] * (u ** 2)[None, :, None] * l[:, None, None]; V, N, I = tubes(P.reshape(-1, 3), np.arange(n + 1) * m, rad.ravel(), sides); S.add(V, N, I, np.repeat(np.repeat(c, m, 0), sides, 0), 1)

def vessels(box, seed=5, gap=62., cap_r=2.9):
    """The wall's vessels, the same for every plate: straight down from the skin, and between them the fine mesh. A list of lines, each with its colour."""
    r = rng(seed); x0, x1, y0, y1, z0, z1 = box; n = max(1, int((x1 - x0) * (z1 - z0) / 1e6 * 22)); x = r.uniform(x0, x1, n); z = r.uniform(z0 * .8, z1 - 20, n); x = np.where(np.abs(x - 60) < 230, x + 460 * np.sign(x - 60 + 1e-3), x); y = crown(x) + 10; art = r.random(n) < .42; deep = np.where(r.random(n) < .25, r.uniform(2900, 4200, n), r.uniform(500, 2700, n)); ra = np.where(art, 1, 1.4) * np.interp(deep, [400, 4200], [6, 17]) * r.uniform(.8, 1.2, n); P0 = np.stack([x, y, z], 1); d, up, _ = down(P0 - [0, 20, 0]); c = np.where(art[:, None], COL['art'], COL['vein']); out = []
    T = walks(P0, -up, deep, ra, np.maximum(ra * .35, 3.6), -up, .004, .016, 8., mix_(np.arange(n), seed, 1), .8, .04); out.append((T, c, 2)); m, p, w, rt, k = points_on(T, deep / 150, .03, .98); ro = np.clip(rt * .5, 3.4, 8); O = walks(p, norm(np.cross(w, way_(k, 3))) + .3 * w, 60 + 160 * u_(k, 4), ro, cap_r, None, 0, .07, 8., k, 1, .05); out.append((O, c[m], 1))
    m2, p, w, rt, k = points_on(O, 1.4, .3, .9); out.append((walks(p, w + .9 * way_(k, 3), 50 + 90 * u_(k, 4), cap_r * 1.1, cap_r * .9, None, 0, .09, 8., k), c[m][m2] * .5 + COL['cap'] * .5, 0))
    V = (x1 - x0) * (y1 - y0) * (z1 - z0); k = int(V / gap ** 3); Q = np.stack([r.uniform(x0, x1, k), r.uniform(y0, y1, k), r.uniform(z0, z1, k)], 1); d, _, _ = down(Q); Q = Q[(d > 30) & (r.random(k) < np.where(d > THICK * 1.05, .3, 1))]; t = cKDTree(Q)
    for _ in range(3): j = t.query(Q, k=7)[1]; dl = Q[:, None] - Q[j[:, 1:]]; l = np.linalg.norm(dl, axis=2, keepdims=True); Q = Q + (dl / l * np.clip(gap * .95 - l, 0, None)).sum(1) * .18; t = cKDTree(Q)
    j = t.query(Q, k=4)[1]; e = np.unique(np.sort(np.concatenate([np.stack([j[:, 0], j[:, i]], 1) for i in (1, 2, 3)]), 1), axis=0); e = e[r.random(len(e)) < .8]; a, b = Q[e[:, 0]], Q[e[:, 1]]; l = np.linalg.norm(b - a, axis=1); m = 13; u = np.linspace(0, 1, m)[None, :, None]; s1 = norm(r.normal(size=a.shape)) * l[:, None] * .22; s2 = norm(r.normal(size=a.shape)) * l[:, None] * .10; C = a[:, None] * (1 - u) + b[:, None] * u + s1[:, None] * np.sin(np.pi * u) + s2[:, None] * np.sin(2 * np.pi * u)
    for _ in range(14):   # (every joint goes to the middle of what meets there: no corners)
        q = np.zeros_like(Q); w = np.zeros(len(Q)); np.add.at(q, e[:, 0], C[:, 1]); np.add.at(q, e[:, 1], C[:, -2]); np.add.at(w, e[:, 0], 1); np.add.at(w, e[:, 1], 1); q = np.where(w[:, None] > 1, q / np.maximum(w, 1)[:, None], Q); C[:, 0] = q[e[:, 0]]; C[:, -1] = q[e[:, 1]]; C[:, 1:-1] = .5 * C[:, 1:-1] + .25 * (C[:, :-2] + C[:, 2:])
    far_ = np.linalg.norm((C.reshape(-1, 3) - SOMA) * [1, .7, 1], axis=1).reshape(len(e), m).min(1) > 26; C = C[far_]; rad = np.repeat(cap_r * r.uniform(.92, 1.08, len(C)), m) * (1 + .07 * np.sin(np.arange(len(C) * m) * 1.9)); rad = rad.reshape(-1, m); rad[:, 0] = rad[:, -1] = cap_r; rad = rad.ravel()
    out.append(((C.reshape(-1, 3), np.arange(len(C) + 1) * m, rad, np.tile(np.linspace(0, 1, m), len(C)), np.arange(len(C))), np.repeat(COL['cap'][None], len(C), 0) * r.uniform(.85, 1.1, (len(C), 1)), 0)); return out
def seen_by(W, col, pl, m=60.):
    """those lines that touch a plate's window"""
    P, off, R, T, key = W; inn = (np.abs(P[:, 0] - pl.x) < pl.w / 2 + m) & (np.abs(P[:, 1] - pl.y) < pl.h / 2 + m); k = np.add.reduceat(inn, off[:-1]) > 0; n = np.diff(off); q = np.repeat(k, n); return (P[q], np.r_[0, np.cumsum(n[k])], R[q], T[q], key[k]), col[k]
def lay_vessels(S, VS, pl, sides=8, by=1, m=60., few=1., dull=1.):
    """few, dull: from far off the finest ones are fewer and darker, so that the great ones lead"""
    for W, c, more in VS:
      W, c = seen_by(W, c, pl, m)
      if more == 0 and few < 1 and len(W[1]) > 1: k = u_(W[4], 77) < few; q = np.repeat(k, np.diff(W[1])); W = (W[0][q], np.r_[0, np.cumsum(np.diff(W[1])[k])], W[2][q], W[3][q], W[4][k]); c = c[k] * dull
      if len(W[1]) > 1:
        W = thinned(W, by); S.lines(W, sides + 2 * more, c, 8); E = np.concatenate([W[1][:-1], W[1][1:] - 1]); b = ball(1 if sides < 10 else 2); I3 = np.tile(np.eye(3)[None], (len(E), 1, 1)); S.copies(b, W[0][E], I3[:, 0], I3[:, 1], I3[:, 2], W[2][E] * .995, np.concatenate([c, c]), 8)

def fibres(S, pl, z0, z1, per, rad=(.3, .7), length=(200, 600), where=None, col=None, way=None, wander=.05, m=100., seed=1, by=1, sides=3, beads=0., pull=.004):
    """thin threads of the tissue: axons. per: how many begin in a cubic millimetre; where(d): a share by depth; way(P, up, r): the way they start"""
    r = rng(seed); x0, x1, y0, y1 = pl.x - pl.w / 2 - m, pl.x + pl.w / 2 + m, pl.y - pl.h / 2 - m, pl.y + pl.h / 2 + m; n = int((x1 - x0) * (y1 - y0) * (z1 - z0) * 1e-9 * per); P = np.stack([r.uniform(x0, x1, n), r.uniform(y0, y1, n), r.uniform(z0, z1, n)], 1); d, up, _ = down(P); k = d > 6
    if where: k &= r.random(n) < where(d)
    P, d, up = P[k], d[k], up[k]; n = len(P); D = way(P, up, r) if way else r.normal(size=(n, 3)); D = norm(D); D *= np.sign(r.random((n, 1)) - .5); c = (col if col is not None else COL['pearl']) * r.uniform(.6, 1.05, (n, 1)); L = r.uniform(*length, n); ra = r.uniform(*rad, n); W = walks(P - D * L[:, None] / 2, D, L, ra, ra, D, pull, wander, max(1., length[0] / 25.), int(r.integers(1e9)), 1, beads); W = under(W); W[0][:, 2] = z1 - np.abs(z1 - W[0][:, 2]); S.lines(thinned(W, by), sides, c, 5); return W, c

def ground(S, pl, base, amp, r, seed=3, res=None, deep=0., kinds=None):
    """what lies behind the cells: the tissue's felt, a soft uneven face `base` micrometres back, coloured by its layer"""
    n = res or pl.px // 2; W = pl.w * 1.12; H = pl.h * 1.12 + base * .5; m = int(n * H / W); x = pl.x + (np.arange(n) / (n - 1) - .5) * W; y = pl.y + (np.arange(m) / (m - 1) - .5) * H; X, Y = np.meshgrid(x, y); P = np.stack([X.ravel(), Y.ravel(), np.zeros(n * m)], 1).astype(F); d, up, s = down(P); nz = Noise(seed); k = 1 / pl.w; Q = np.stack([s * 1., d * .30, np.zeros_like(s)], 1).astype(F)
    f1 = nz.fbm(P, 9 * k, 4); f2 = nz.fbm(P + 50, 60 * k, 3); st = nz.fbm(Q, 1 / 26., 3); Z = -base + amp * (f1 * 1.1 + f2 * .35 + st * .35); g = bands(d, [COL['g1'], COL['g2'], COL['g3'], COL['g4'], COL['g5'], COL['g6'], COL['gw']]) * (1 + .16 * st + .10 * f2)[:, None]
    # cells deeper in, out of reach of the eye: soft lights and darks in it
    v = nz.fbm(P + 200, 1 / 16., 2); w = bands(d, DENS)[:, 0] / 26.; g = g * (1 + .30 * S_(.12, .5, v) * w - .22 * S_(.1, .5, -v))[:, None]; g = np.clip(g, .01, 1); top = d < 2; Z = np.where(top, Z - 0, Z); V = np.stack([P[:, 0], P[:, 1], Z], 1).astype(F); i = np.arange(n * m).reshape(m, n); a, b, c, e = i[:-1, :-1].ravel(), i[:-1, 1:].ravel(), i[1:, :-1].ravel(), i[1:, 1:].ravel(); I = np.concatenate([np.stack([a, b, c], 1), np.stack([b, e, c], 1)]); I = I[~(d[I] < -4).all(1)]; M = Mesh(V, I); S.add(V, M.nrm, I, g, 0); return S

# ------------------------------------------------------------------------ the plates --
ZT = .3                                   # (the plane the lines of sight are told by: the thorn's own)
THORN = np.array([110.1, -774.6, ZT])     # (the giver's touch point 339, turned with the cell: notes/br_cell.md)
#         middle x, y, width, height, how far under the plane its lowest point, how far over it its highest (micrometres)
PLATES = {'Z': (0, -7600, 28000, 20000), 'A': (0, -1650, 9000, 5400), 'B': (70, -820, 2640, 1980), 'C': (72, -745, 760, 570), 'D': (80, -768, 290, 217.5), 'E': (109, -774.6, 96, 72), 'F': (110.1, -774.6, 27, 22), 'G': (110.1, -775.0, 9.6, 8.8), 'H': (110.1, -774.6, 1.7, 1.5), 'I': (110.065, -774.575, .50, .42), 'J': (110.065, -774.59, .19, .15)}
def plate(k, px): x, y, w, h = PLATES[k]; return Plate(x, y, w, h, px, ZT)
def keep(k, R, px):
    c, n, h, kind = R; np.savez(os.path.join(WORK, f'plate_{k}.npz'), c=c.astype(np.float16), n=n.astype(np.float16), h=h.astype(F), kind=kind, px=px); say(f'plate {k} kept')
def take(k):
    z = np.load(os.path.join(WORK, f'plate_{k}.npz')); o = {q: z[q].astype(F) if q != 'kind' else z[q] for q in ('c', 'n', 'h', 'kind')}
    if k in 'ABCD': from br_cut import FACE; o['h'] = o['h'] - F(FACE)   # (heights are told from the cut's own face: the set says where it stands)
    return o
def shrink(a, W, H):
    """a picture made smaller by the mean of what each new point covers"""
    im = [np.asarray(Image.fromarray(a[..., i].astype(F), 'F').resize((W, H), Image.BOX)) for i in range(a.shape[2])] if a.ndim == 3 else [np.asarray(Image.fromarray(a.astype(F), 'F').resize((W, H), Image.BOX))]; return np.stack(im, -1) if a.ndim == 3 else im[0]
def edge_of(u, v):
    """how much of a finer plate shows at a place of it (its middle 0, its sides -.5 and .5): a torn edge, no frame; the set's shader says the same (br_block.js, brIn)"""
    return S_(1., .80, 2 * (u ** 4 + v ** 4) ** .25 + .075 * np.sin(u * 23 + 1.3 + 2 * np.sin(v * 17)) * np.sin(v * 29 + 2 * np.sin(u * 13)))
def even_tone(A, B, pa, pb, box):
    i0, i1, j0, j1 = box; w, h = i1 - i0, j1 - j0; H, W = A['h'].shape; z = shrink(B['c'], w, h); on = shrink((B['kind'] != 255).astype(F), w, h) > .98; dep = lambda p, W, H: down(np.stack([(p[0] + ((np.arange(W) + .5) / W - .5) * p[2])[None].repeat(H, 0).ravel(), (p[1] + (.5 - (np.arange(H) + .5) / H) * p[3])[:, None].repeat(W, 1).ravel(), np.zeros(W * H)], 1))[0].reshape(H, W)
    d = dep(pa, W, H); si, sj = np.clip([i0, i1], 0, W), np.clip([j0, j1], 0, H); z = z[sj[0] - j0:h - (j1 - sj[1]), si[0] - i0:w - (i1 - si[1])]; on = on[sj[0] - j0:h - (j1 - sj[1]), si[0] - i0:w - (i1 - si[1])]; q = A['c'][sj[0]:sj[1], si[0]:si[1]]; dd = d[sj[0]:sj[1], si[0]:si[1]]; e = np.linspace(0, THICK * 1.3, 40); r = np.ones((40, 3)); n = np.zeros(40)
    for i in range(40): k = on & (np.abs(dd - e[i]) < 60); n[i] = k.sum(); r[i] = z[k].mean(0) / np.maximum(q[k].mean(0), 1e-4) if n[i] > 400 else 1
    if (n > 400).any():
        k = np.where(n > 400)[0]; r = np.stack([np.interp(np.arange(40), k, r[k, c]) for c in range(3)], 1); r = np.clip(ndimage.gaussian_filter1d(r, 1.2, axis=0, mode='nearest'), .5, 2.); say('tone', np.round(r[k][::max(1, len(k) // 4)], 2).tolist()); A['c'] = A['c'] * np.stack([np.interp(d, e, r[:, c]) for c in range(3)], -1).astype(F)
def as_near(A, B, pa, box, r0, r1):
    """the coarser picture takes the finer one's light and contrast about the middle, fading outwards (r0 to r1, micrometres)"""
    i0, i1, j0, j1 = box; z = np.sqrt(np.clip(shrink(B['c'], i1 - i0, j1 - j0), 0, 1)); q = np.sqrt(np.clip(A['c'][j0:j1, i0:i1], 0, 1)); g = np.clip(z.std((0, 1)) / q.std((0, 1)), .7, 1.6); H, W = A['h'].shape; d = np.hypot(((np.arange(W) + .5) / W - .5)[None] * pa[2], ((np.arange(H) + .5) / H - .5)[:, None] * pa[3]); w = S_(r1, r0, d)[..., None]; c = np.sqrt(np.clip(A['c'], 0, 1)); A['c'] = (np.clip(c * (1 - w) + ((c - q.mean((0, 1))) * g + z.mean((0, 1))) * w, 0, 1) ** 2).astype(F); say('as near', q.mean((0, 1)).round(2), '->', z.mean((0, 1)).round(2), 'contrast', g.round(2))
def golden(c): r = np.maximum(c[..., 0], 1e-4); g = S_(.44, .32, c[..., 2] / r) * S_(.38, .46, c[..., 1] / r) * S_(.10, .2, r); return np.clip(ndimage.gaussian_filter(ndimage.maximum_filter(g.astype(np.float32), 7), 1.2) * 1.3, 0, 1)
def ungold(c, s):
    """the measured branch taken out of a picture (its ground runs on under it): in the wide pictures the branch itself stands before the cut"""
    g = golden(c); b = np.stack([ndimage.gaussian_filter((c[..., i] * (1 - g)).astype(np.float32), s) for i in range(3)], -1) / (ndimage.gaussian_filter(1 - g, s) + 1e-3)[..., None]; return (c * (1 - g[..., None]) + b * g[..., None]).astype(F)
def tie(A, B, pa, box, r0, r1, s):
    """the coarser picture takes the finer one's light, place by place (over s micrometres), and its contrast; fading outwards (r0 to r1)"""
    i0, i1, j0, j1 = box; H, W = A['h'].shape; w, h = i1 - i0, j1 - j0; o = np.zeros((H, W), np.float32); z = np.zeros((H, W, 3), np.float32); a, b = max(j0, 0), min(j1, H); c, d = max(i0, 0), min(i1, W); z[a:b, c:d] = shrink(B['c'], w, h)[a - j0:b - j0, c - i0:d - i0]; e = max(2, int(.04 * w)); o[a + e:b - e, c + e:d - e] = 1; sp = s / pa[2] * W; G_ = lambda x: ndimage.gaussian_filter(x, sp); q = A['c'].astype(np.float32); m = G_(o) + 1e-4; bz = np.stack([G_(z[..., i] * o) for i in range(3)], -1) / m[..., None]; bq = np.stack([G_(q[..., i] * o) for i in range(3)], -1) / m[..., None]
    R = np.clip(bz / np.maximum(bq, 1e-3), .4, 2.4); ii = ndimage.distance_transform_edt(o == 0, return_distances=False, return_indices=True); R = R[ii[0], ii[1]]; dd = np.hypot((np.arange(W) + .5 - (i0 + i1) / 2)[None], (np.arange(H) + .5 - (j0 + j1) / 2)[:, None]) * pa[2] / W; far = np.clip((dd - r0) / max(r1 - r0, 1e-6), 0, 1)[..., None]; Rs = np.stack([ndimage.gaussian_filter(R[..., i], 2.5 * sp) for i in range(3)], -1); R = R * (1 - far) + Rs * far; t = S_(r1, r0, dd)[..., None].astype(np.float32); say('tie', R[o > 0].mean(0).round(2), 'from', R[o > 0].min(0).round(2), 'to', R[o > 0].max(0).round(2)); A['c'] = np.clip(A['c'] * (1 + (R - 1) * t), 0, 1).astype(F)
def nest(P):
    """the finer picture set into the coarser one, so that one passes into the other unseen"""
    ks = [k for k in PLATES if k in P]
    if 'D' in P and 'E' in P:   # (the felt from near is cooler than the ground from far: half the way to it, the gold and the blue ending left as they are)
        e = ungold(P['E']['c'], 3. / 96 * P['E']['h'].shape[1]).mean((0, 1)); d = np.median(P['D']['c'], (0, 1)); r_ = d / e; r_ = (r_ / (r_ @ [.25, .6, .15])) ** .55; say('the felt warmer by', r_.round(2))
        for k in 'EFGH':
            if k not in P: continue
            c = P[k]['c']; m = np.maximum(c[..., 0], 1e-4); own = np.maximum(S_(.44, .32, c[..., 2] / m) * S_(.38, .46, c[..., 1] / m) * S_(.10, .2, m), S_(1.5, 2.1, c[..., 2] / m) * S_(.12, .22, c[..., 2])); own = ndimage.maximum_filter(own.astype(np.float32), 3)[..., None]; P[k]['c'] = (c * (1 + (r_ - 1) * (1 - own) * 1.)).astype(F)
    for a, b in list(zip(ks, ks[1:]))[::-1]:
        if b == 'J': continue   # (that one shows only what lies behind the bodies: models/br_near.py)
        A, B = P[a], P[b]; xa, ya, wa, ha = PLATES[a]; xb, yb, wb, hb = PLATES[b]; H, W = A['h'].shape; x0 = ((xb - wb / 2 - xa) / wa + .5) * W; x1 = ((xb + wb / 2 - xa) / wa + .5) * W; y0 = (.5 - (yb + hb / 2 - ya) / ha) * H; y1 = (.5 - (yb - hb / 2 - ya) / ha) * H; i0, i1, j0, j1 = [int(round(v)) for v in (x0, x1, y0, y1)]; w, h = i1 - i0, j1 - j0
        if a in 'ZABC': even_tone(A, B, PLATES[a], PLATES[b], (i0, i1, j0, j1))
        else:   # (from the finest up: the light of one is the light of all)
            if a == 'D': own_ = golden(B['c']); B = dict(B, c=ungold(B['c'], 3. / wb * B['h'].shape[1])); si, sj = slice(max(i0, 0), i1), slice(max(j0, 0), j1); r_ = np.clip(B['c'].mean((0, 1)) / np.median(A['c'][sj, si], (0, 1)), .5, 1.6); say(a, 'takes the light of', b, r_.round(2)); A['c'] = A['c'] * r_.astype(F)
            tie(A, B, PLATES[a], (i0, i1, j0, j1), *dict(D=(36, 80, 7.), E=(9, 30, 2.), F=(3.6, 10, .5), G=(.75, 3., .10), H=(.2, .72, .022))[a])
        m = edge_of(((np.arange(w) + .5) / w - .5)[None], ((np.arange(h) + .5) / h - .5)[:, None])[..., None]; si, sj = slice(max(i0, 0), i1), slice(max(j0, 0), j1)
        if a == 'D': m = m * (1 - shrink(own_, w, h)[..., None])   # (under the measured branch the wide picture keeps its own ground)
        m = m[max(-j0, 0):, max(-i0, 0):]
        for q in ('c', 'n', 'h'):
            z = shrink(B[q], w, h); z = z if z.ndim == 3 else z[..., None]
            if q == 'c' and a in 'ZAB': g = np.stack([ndimage.gaussian_filter(z[..., i], w * .06) for i in range(3)], -1); z = g + (z - g) * dict(Z=.5, A=.55, B=.85)[a]   # (its cells are many and strongly lit: from far they are a quiet grain)
            z = z[max(-j0, 0):, max(-i0, 0):]; t = A[q][sj, si]; t3 = t if t.ndim == 3 else t[..., None]; k = z.shape[0], z.shape[1]; t3 = t3[:k[0], :k[1]]; o = t3 * (1 - m[:t3.shape[0], :t3.shape[1]]) + z[:t3.shape[0], :t3.shape[1]] * m[:t3.shape[0], :t3.shape[1]]; A[q][sj.start:sj.start + o.shape[0], si.start:si.start + o.shape[1]] = o if t.ndim == 3 else o[..., 0]
    return P
def dip_(k, H, W):
    from br_pil import dip; x, y, w, h = PLATES[k]; X, Y = np.meshgrid(x + ((np.arange(W) + .5) / W - .5) * w - THORN[0], y + (.5 - (np.arange(H) + .5) / H) * h - THORN[1]); return dip(X, Y)
def shade_of(k, n=460):
    """the shadow that the measured cell throws on the face (0 to 1), soft as from a wide lamp: for the wide plates as the face stands while one looks at the whole cell, for E as it stands at the thorn"""
    from br_cell import cell; from br_pil import dip; from br_cut import FACE; x, y, w, h = PLATES[k]; m = int(round(n * h / w)); X, Y = np.meshgrid(x + ((np.arange(n) + .5) / n - .5) * w, y + (.5 - (np.arange(m) + .5) / m) * h); z = np.load(os.path.join(WORK, 'arm.npz')); M = cell('neuron')[0]; e = rtcs.EmbreeScene(); V = [np.asarray(M.pos, F), np.asarray(z['P'], F)]; TriangleMesh(e, np.concatenate(V), np.concatenate([np.asarray(M.idx), np.asarray(z['I']) + len(V[0])]).astype(np.int32)); e.run(np.zeros((1, 3), F), np.array([[0, 0, 1]], F))
    H = dip(X - THORN[0], Y - THORN[1]) if k == 'E' else np.full(X.shape, FACE); O = (np.stack([X, Y, np.full_like(X, ZT)], -1) - VIEW * (H + (.10 if k == 'E' else .5))[..., None]).reshape(-1, 3).astype(F); kh = hemi(24, 1); kt, kb = onb(KEY[None].astype(F)); s = np.zeros(len(O), F)
    for q in kh: G = np.broadcast_to(norm(KEY + (kt[0] * q[0] + kb[0] * q[1]) * .26).astype(F), O.shape); s += e.run(O, G.copy(), query='DISTANCE') < (30 if k == 'E' else 900)
    return (s / len(kh)).reshape(X.shape)
LAMP = np.array([KEY @ RIGHT, KEY @ UP, -(KEY @ VIEW)])
def relit(P):
    """one clear lamp over all the pictures, from the upper left: what turns to it is bright, what turns from it goes into shade, seams and hollows lie dark, round things have a thin rim of light from behind; the measured cell throws its
    shadow. The slow rise and fall of the cut is the same field on every plate and nought at the thorn, so that one still passes into the other unseen"""
    nz = Noise(83)
    for k, q in P.items():
        x, y, w, h = PLATES[k]; n = q['n'] / np.maximum(np.linalg.norm(q['n'], axis=-1, keepdims=True), 1e-6); c = q['c']; H_, W_ = q['h'].shape
        if k in 'ZABCD':
            m = 300; mh = int(round(m * h / w)); X, Y = np.meshgrid(x + ((np.arange(m) + .5) / m - .5) * w, y + (.5 - (np.arange(mh) + .5) / mh) * h); X, Y = np.r_[X.ravel(), THORN[0]], np.r_[Y.ravel(), THORN[1]]; Q = np.stack([X, Y, 0 * X], 1).astype(F) / 1e3; t = np.stack([nz.fbm(Q, .42, 2), nz.fbm(Q + 40, .42, 2)], 1) * .20; t = (t[:-1] - t[-1]).reshape(mh, m, 2); T = np.stack([np.asarray(Image.fromarray(t[..., i].astype(np.float32)).resize((W_, H_), Image.BICUBIC)) for i in (0, 1)], -1); n = np.concatenate([n[..., :2] + T, n[..., 2:]], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True)
        a, g, r, s1, s2 = dict(Z=(1., .9, 0, 0, 0), A=(1., .7, .02, 0, 0), B=(1., .8, .06, .10, .12), C=(1., .85, .10, .35, .25), D=(1., .85, .10, .45, .3), E=(1., .8, .03, .55, .35), F=(1., .75, .03, .5, .35), G=(1., .6, .02, .4, .3), H=(.8, .4, 0, .25, .2), I=(.6, .25, 0, 0, 0), J=(0, 0, 0, 0, 0))[k]
        if g:
            f = np.clip(n @ LAMP.astype(F), 0, None) / LAMP[2]; f = (1 - a) + a * (.18 + .82 * f); c = c * (np.minimum(f, 2.2) ** g)[..., None]
        if s1:
            hh = np.where(q['kind'] == 255, np.median(q['h']), q['h'] - (dip_(k, H_, W_) if k in 'EFGH' else 0)).astype(np.float32); ao = np.ones_like(hh)
            for sg, st in ((W_ * .012, s1), (W_ * .0035, s2)): v = np.clip(ndimage.gaussian_filter(hh, sg) - hh, 0, None); v = ndimage.gaussian_filter(v, max(.6, sg * .12)); ao *= np.exp(-st * np.clip(v / max(float(v.std()) * 2, 1e-9), 0, 3))
            c = c * ao[..., None]
        if r: fr = np.clip(1 - n[..., 2], 0, 1) ** 2 * np.clip(.55 + n[..., 0] * .7 + n[..., 1] * .25, 0, 1); c = c + (fr * r * 4)[..., None] * lin('#ffd9bd')
        if k in 'BCDE':
            s = np.asarray(Image.fromarray(shade_of(k).astype(np.float32)).resize((W_, H_), Image.BICUBIC)); gold = S_(.40, .30, c[..., 2] / np.maximum(c[..., 0], 1e-4)) * S_(.40, .48, c[..., 1] / np.maximum(c[..., 0], 1e-4)); s = np.clip(s, 0, 1) * (1 - ndimage.gaussian_filter(gold.astype(np.float32), 1.)); c = c * (1 - .66 * s)[..., None] * (1 + np.array([-.05, -.01, .07], F) * s[..., None]); say(k, 'the cell\'s shadow over', round(float((s > .3).mean()), 3))
        q['c'] = np.clip(c, 0, 1).astype(F); q['n'] = n.astype(F)
        if k in 'CD': q['h'] = q['h'] + dip_(k, H_, W_).astype(F)   # (the face goes down with the branches that dive)
    return P
def skirt(m, by):
    """a hem round every open edge, at the edge's own height: the set cuts the outline out of it by the picture's own depths, so that no triangle's edge is ever seen"""
    f = m.idx; e = np.concatenate([f[:, [0, 1, 2]], f[:, [1, 2, 0]], f[:, [2, 0, 1]]]); k = np.sort(e[:, :2], 1); _, i, n = np.unique(k[:, 0].astype(np.int64) * len(m.pos) + k[:, 1], return_index=True, return_counts=True); e = e[i[n == 1]]; P = m.pos.astype(float); d = P[e[:, 1], :2] - P[e[:, 0], :2]; o = np.stack([d[:, 1], -d[:, 0]], 1); o /= np.linalg.norm(o, axis=1, keepdims=True) + 1e-9; o *= np.sign(((P[e[:, 0], :2] - P[e[:, 2], :2]) * o).sum(1) + 1e-12)[:, None]
    N = np.zeros((len(P), 2)); np.add.at(N, e[:, 0], o); np.add.at(N, e[:, 1], o); v = np.unique(e[:, :2]); to = np.full(len(P), -1); to[v] = len(P) + np.arange(len(v)); l = np.linalg.norm(N[v], axis=1, keepdims=True); q = P[v].copy(); q[:, :2] += N[v] / np.maximum(l, .6) * by; a, b = e[:, 0], e[:, 1]
    return Mesh(np.concatenate([P, q]), np.concatenate([f, np.stack([b, a, to[a]], 1), np.stack([b, to[a], to[b]], 1)]))
def front(q, w, h, tris, net=620):
    """what stands before the depths of a plate, as true skin in the round: the picture's own heights as a net, torn where one thing ends and a farther one begins, then thinned out; with it the
    depths behind, smooth (far), and where in the picture the skin lies (on). Seen straight on it looks like the picture itself; to two eyes, or a moving one, every branch has its place"""
    H = q['h']; ny_, nx_ = H.shape; none = q['kind'] == 255; lo = np.percentile(H[~none], .05); H = np.where(none, lo, H); H = ndimage.median_filter(H, 3); nx = min(net, nx_); ny = int(round(nx * h / w)); jj = ((np.arange(ny) + .5) / ny * ny_).astype(int); ii = ((np.arange(nx) + .5) / nx * nx_).astype(int); G = H[np.ix_(jj, ii)].astype(float); c = w / nx
    s = ndimage.zoom(G, .25, order=1); f = ndimage.percentile_filter(s, 12, size=max(5, int(nx / 4 / 9))); f = ndimage.gaussian_filter(np.minimum(f, ndimage.gaussian_filter(f, 4)), 4); far = np.asarray(Image.fromarray(f.astype(np.float32)).resize((nx, ny), Image.BILINEAR)); go = G - far > w * .010
    a = np.arange(nx * ny).reshape(ny, nx); A_, B_, C_, D_ = a[:-1, :-1].ravel(), a[:-1, 1:].ravel(), a[1:, :-1].ravel(), a[1:, 1:].ravel(); T = np.concatenate([np.stack([A_, C_, B_], 1), np.stack([B_, C_, D_], 1)]); g = G.ravel()[T]; T = T[(np.ptp(g, axis=1) < 2.4 * c) & go.ravel()[T].any(1) & ~none[np.ix_(jj, ii)].ravel()[T].any(1)]
    X, Y = np.meshgrid((np.arange(nx) + .5) / nx * w, (np.arange(ny) + .5) / ny * h); m = pieces(Mesh(np.stack([X.ravel(), -Y.ravel(), G.ravel()], 1), T), 40); n0 = m.tris; m = simplify(m, tris, 4., plain=True) if m.tris > tris else m; m = pieces(m, 70 if net > 600 else 40); e = Scene([m]).e; X, Y = np.meshgrid((np.arange(nx_) + .5) / nx_ * w, (np.arange(ny_) + .5) / ny_ * h); O = np.stack([X.ravel(), -Y.ravel(), np.full(X.size, G.max() + 9)], 1).astype(F); D = np.zeros_like(O); D[:, 2] = -1
    on = (e.run(O, D, query='DISTANCE') < 1e6).reshape(X.shape); say('  before the depths', n0, '->', m.tris, 'triangles over', round(float(on.mean()), 2)); return skirt(m, 2.4 * c), f, on
def close_(m):
    """a net's corners and triangles as small steps from one to the next (the set adds them up again): half as large in the file"""
    i = m.idx.ravel().astype(np.int64); _, at = np.unique(i, return_index=True); order = i[np.sort(at)]; new = np.empty(len(m.pos), np.int64); new[order] = np.arange(len(order)); i = new[i]; top = np.maximum.accumulate(np.r_[-1, i[:-1]]) + 1; return m.pos[order], (top - i).astype(np.uint32)
def steep(pos, r):
    """how flat each corner of a front mesh lies, 1 the cut's plane, 0 a wall: the sides' own shade grows softly over the triangles, so none is told from the next by it"""
    r = r.astype(np.int64); z = (r == 0).astype(np.int64); T = (np.cumsum(z) - z - r).reshape(-1, 3); a, b, c = pos[T[:, 0]], pos[T[:, 1]], pos[T[:, 2]]; g = np.cross(b - a, c - a); N = np.zeros((len(pos), 3))
    for i in range(3): np.add.at(N, T[:, i], g)
    return (np.abs(N[:, 2]) / np.maximum(np.linalg.norm(N, axis=1), 1e-30) * 127 + .5).astype(np.uint8)
def whole(q, w, h, tris, net=560, small=0, most=9e9, at=None, low=None):
    """a cut face (plates F to J) as one unbroken skin: its own heights as a net, each thing a little wider than it is so that its sides fall outside its outline, then thinned out. The set darkens
    the steep sides. No edge is torn, so none can show. What is smaller than `small` is left in the picture alone (a few corners across, it came out as a crystal), and nothing
    stands more than `most` out: seen from the side its flank would be a smear"""
    H = q['h'].astype(float); ny_, nx_ = H.shape; nx = net; low = np.zeros((ny_, nx_)) if low is None else low; H = H - low; H = np.maximum(H, np.percentile(H, .6));   # (low: how the whole face lies; the limits are for what stands on it)
    ny = int(round(nx * h / w)); st = nx_ / nx
    if small: n_ = int(small / w * 300) | 1; S = np.asarray(Image.fromarray(H.astype(np.float32)).resize((300, int(300 * h / w)), Image.BILINEAR)).astype(float); S = ndimage.gaussian_filter(ndimage.median_filter(S, n_), n_ * .3); H = np.asarray(Image.fromarray(S.astype(np.float32)).resize((nx_, ny_), Image.BICUBIC)).astype(float)
    mid = ndimage.gaussian_filter(H, nx_ / 22); H = mid + most * np.tanh((H - mid) / most); H = ndimage.median_filter(H, 2 * int(st) + 1); H = ndimage.maximum_filter(H, 2 * int(round(st * .7)) + 1); H = ndimage.gaussian_filter(H, st * .45)
    jj = np.linspace(0, ny_ - 1, ny); ii = np.linspace(0, nx_ - 1, nx); G = ndimage.map_coordinates(H + low, np.meshgrid(jj, ii, indexing='ij'), order=1)
    if at:   # (the measured cell's branches lie on the tissue, never in it: the skin passes under each)
        from br_pil import _W, THORN; X, Y = np.meshgrid(at[0] - w / 2 + ii / (nx_ - 1) * w, at[1] + h / 2 - jj / (ny_ - 1) * h); q_ = np.stack([X.ravel(), Y.ravel()], 1) - THORN[:2]; t_ = cKDTree(_W[:, :2]); e_, i_ = t_.query(q_, k=6, distance_upper_bound=3.4); z_ = np.r_[_W[:, 2] + THORN[2], 9e9][i_] + np.where(np.isfinite(e_), 1.1 * np.clip(e_ - .8, 0, None) ** 1.3, 9e9) - .45; cap = z_.min(1) + 9 * S_(9.5, 7., np.hypot(*q_.T)); cap = cap.reshape(G.shape); say('  passes under a branch at', round(float((cap < G).mean()), 3)); G = np.minimum(G, cap); G = np.where(cap < 1e8, ndimage.gaussian_filter(G, 1.2), G)
    a = np.arange(nx * ny).reshape(ny, nx); A_, B_, C_, D_ = a[:-1, :-1].ravel(), a[:-1, 1:].ravel(), a[1:, :-1].ravel(), a[1:, 1:].ravel(); g = G.ravel(); d = np.abs(g[A_] - g[D_]) <= np.abs(g[B_] - g[C_])
    T = np.concatenate([np.where(d[:, None], np.stack([A_, C_, D_], 1), np.stack([A_, C_, B_], 1)), np.where(d[:, None], np.stack([A_, D_, B_], 1), np.stack([B_, C_, D_], 1))]); X, Y = np.meshgrid(ii / (nx_ - 1) * w, jj / (ny_ - 1) * h); m = Mesh(np.stack([X.ravel(), -Y.ravel(), g], 1), T); n0 = m.tris; m = simplify(m, tris, 4., plain=True); s = ndimage.zoom(G, .25, order=1); f = ndimage.gaussian_filter(s, 3) - .0015 * w
    say('  a skin of', n0, '->', m.tris, 'triangles, heights', np.percentile(G, [1, 50, 99]).round(4)); return m, f, np.ones(H.shape, bool)
def packed(name, px, qual=(80, 82), npx=None, folder=None, tris=42000, wide={}, fnet=620):
    """data/<name>.bin: the plates' pictures (colour as its square root; the way of the skin and how far it stands out), and what they are"""
    import io; ks = [k for k in PLATES if os.path.exists(os.path.join(WORK, f'plate_{k}.npz'))]; P = nest(relit({k: take(k) for k in ks})); im = {}; arr = {}; from br_cut import FACE; meta = {'zt': ZT, 'pitch': PITCH, 'face': FACE, 'plates': []}
    if 'Z' in P:   # (its tones by depth, for the floor of the cut: br_open.py)
        c = P['Z']['c'][::2, ::2]; x, y, w, h = PLATES['Z']; H, W = c.shape[:2]; X, Y = np.meshgrid(x + ((np.arange(W) + .5) / W - .5) * w, y + (.5 - (np.arange(H) + .5) / H) * h); k = (np.abs(X) < 4300) & (Y > -4200) & (Y < 200); d = down(np.stack([X[k], Y[k], 0 * X[k]], 1))[0]; e = np.linspace(40, THICK * 1.35, 44); v = c[k]; np.savez(os.path.join(WORK, 'ztone.npz'), e=e, c=np.array([np.median(v[np.abs(d - q) < 70], 0) if (np.abs(d - q) < 70).sum() > 50 else [np.nan] * 3 for q in e]))
    if os.environ.get('LOOK_AT'):
        for k in ks: i_ = Image.fromarray((np.sqrt(np.clip(P[k]['c'], 0, 1)) * 255).astype(np.uint8)); i_.thumbnail((1200, 1200)); i_.save(os.path.join(os.environ['LOOK_AT'], f'n_{k}.jpg'), quality=92)
    for k in ks:
        q = P[k]; x, y, w, h = PLATES[k]; W = wide.get(k, px); H = int(round(W * h / w))
        if (q['kind'] == 255).any():
            i = ndimage.distance_transform_edt(q['kind'] == 255, return_distances=False, return_indices=True); q['c'] = q['c'][i[0], i[1]]; q['n'] = q['n'][i[0], i[1]]
            if k in 'EFGHIJ': q['h'] = q['h'][i[0], i[1]]; q['kind'][q['kind'] == 255] = 1   # (no black seam along the skin; and deep inside no hole)
        c = np.sqrt(np.clip(shrink(q['c'], W, H), 0, 1)); f = lambda a, **o: (lambda b: (Image.fromarray(a).save(b, 'WEBP', method=6, **o), b.getvalue())[1])(io.BytesIO()); im[f'c{k}'] = f((c * 255 + .5).astype(np.uint8), quality=qual[0])
        W2 = npx or px // 2; H2 = int(round(W2 * h / w)); hh = q['h']; none = q['kind'] == 255; far = on = None
        if k in 'BCDEFGHIJ': t_ = dict(B=26000, C=30000, D=30000, E=22000, F=18000, G=18000, H=14000, I=12000, J=11000)[k]; m, far, on = whole(q, w, h, t_ if tris > 20000 else min(t_, 18000), small=dict(E=.5, F=.12, G=.05, H=.012, I=.014, J=.008).get(k, 0), most=w * dict(B=.004, C=.012, D=.017, E=.008, F=.006, G=.004, H=.0045, I=.012, J=.05)[k], net=fnet, low=dip_(k, *hh.shape) if k in 'BCDEFG' else None); far_ = np.asarray(Image.fromarray(far.astype(np.float32)).resize(hh.shape[::-1], Image.BILINEAR)); hh = np.where(on, hh, far_)
        real = hh[~none]; lo, hi = np.percentile(real, .05), np.percentile(real, 99.95)
        if far is None: far = ndimage.gaussian_filter(np.where(none, np.median(real), hh), hh.shape[1] / 90); far = np.asarray(Image.fromarray(far.astype(np.float32)).resize((155, int(round(155 * h / w))), Image.BILINEAR)); hh = np.asarray(Image.fromarray(far).resize(hh.shape[::-1], Image.BILINEAR)); lo, hi = float(far.min()) - 1, float(far.max()) + 1; arr['f' + k] = np.clip((far - lo) / (hi - lo) * 255 + .5, 0, 255).astype(np.uint8).ravel()
        else: lo = min(lo, float(far.min())); hi = max(hi, float(m.pos[:, 2].max())); pos, arr['i' + k] = close_(cache_order(m)); arr['s' + k] = steep(pos, arr['i' + k]); c_ = np.clip((pos * [1 / w, -1 / h, 1 / (hi - lo)] - [0, 0, lo / (hi - lo)]) * 65535 + .5, 0, 65535).astype(np.int64); arr['q' + k] = (np.diff(c_, axis=0, prepend=0) & 65535).astype(np.uint16).T.ravel(); arr['f' + k] = np.clip((far - lo) / (hi - lo) * 255 + .5, 0, 255).astype(np.uint8).ravel()
        n = norm(shrink(q['n'], W2, H2)); there = shrink((~none).astype(F), W2, H2)
        if k in 'ZAB': import br_open as O_; X_ = (x + ((np.arange(W2) + .5) / W2 - .5) * w) / 1000; Y_ = (y + (.5 - (np.arange(H2) + .5) / H2) * h) / 1000; there = np.clip((O_.chart_y(X_, X_ * 0)[0][None] + .010 - Y_[:, None]) / (h / H2 / 1000) + .5, 0, 1).astype(F)   # (the wall ends where the painted skin lies over it, in the grooves too)
        fore = shrink(((on if on is not None else none * False) & ~none).astype(F), W2, H2)
        im[f'n{k}'] = f((np.stack([n[..., 0] * .5 + .5, n[..., 1] * .5 + .5, there * (.5 + .5 * fore)], -1) * 255 + .5).astype(np.uint8), quality=qual[1]); meta['plates'].append({'k': k, 'x': x, 'y': y, 'w': w, 'h': h, 'lo': float(lo), 'hi': float(hi), 'far': list(far.shape[::-1]), 'front': 0 if on is None else 2})
    film(os.path.join(folder or os.path.join(HERE, '..', '..', 'data'), name + '.bin'), arrays=arr, images=im, meta=meta)

# ------------------------------------------------------------------- what stands on each --
BOX = (-4750, 4750, -4600, 150, -125, -5)
_held = {}
def crew():
    if not _held: _held['C'] = people(BOX); _held['V'] = vessels(BOX); _held['B'] = bundles(BOX); say('cells of the wall', len(_held['C']['P']), 'lines of vessels', sum(len(v[0][1]) - 1 for v in _held['V']))
    return _held['C'], _held['V']
def white(P, up, r):   # (the white matter's fibres: along the fold's core, and up into the cortex in sheaves)
    d, _, s = down(P); a = S_(THICK * 1.16, THICK * .98, d)[:, None]; t = np.stack([up[:, 1], -up[:, 0], 0 * d], 1); return up * a + t * (1 - a) * (.9 + .1 * np.sin(s / 300.))[:, None] + up * (1 - a) * (.45 * np.sin(s / 700. + d / 500.))[:, None] + .10 * r.normal(size=P.shape)
DARK = lin('#2a1512') * .9
def mist(z0, by, most=.86):
    def f(c, P, h): t = most * S_(0, 1, (z0 - P[:, 2]) / by)[:, None].astype(F); return c * (1 - t) + DARK * t * (.6 + .8 * c.mean(1, keepdims=True) / (c.mean(1, keepdims=True) + .1))
    return f
def calm(f, t):
    """from far a cell is a point or two: its light goes towards its layer's own tone, so that the layers read and nothing sparkles; what stands forward in ivory, and the vessels, keep theirs"""
    B_ = [COL['b1'], COL['b2'], COL['b3'], COL['b4'], COL['b5'], COL['b6'], COL['bw']]
    def g(c, P, h): c = f(c, P, h); l = c.max(1); w = (t * S_(.62, .30, l) * (c[:, 0] < 2.6 * c[:, 1]))[:, None].astype(F); m = bands(down(P)[0], B_).astype(F); return c * (1 - w) + m * .36 * w
    return g
def skins(S, k):
    """what a surface has of its own: a cell's skin is mottled, a vessel shows its dark blood through a thin pale wall, with the cells that line it as low swellings"""
    nu = nuclei(S) if S.hearts else (lambda P, N, C, K: C); nz = Noise(9)
    def f(P, N, C, K):
        C = nu(P, N, C, K); b = K == 8; g = K == 1
        if g.any(): C = C.copy(); q = P[g]; C[g] *= (1 + .16 * nz.fbm(q, .55, 3) + (.14 * nz.fbm(q, 2.6, 2) if k in 'DE' else 0))[:, None]
        if b.any(): C = C.copy(); q = P[b]; v = np.abs(N[b] @ VIEW); w = (S_(.62, .16, v) * .62 + S_(.35, .75, nz.fbm(q, .055, 2)) * .20)[:, None]; C[b] = C[b] * (.80 + .45 * nz.fbm(q, .30, 2))[:, None] * (1 - w) + lin('#c08a80') * .62 * w
        return C
    return f
def nuclei(S):
    """the nucleus shows faintly through a body: a rounder, paler middle with a dark speck in it"""
    c = np.concatenate([a[0] for a in S.hearts]); h = np.concatenate([a[1] for a in S.hearts]); t = cKDTree(c)
    def f(P, N, C, K):
        b = (K >= 1) & (K <= 5); C = C.copy(); i = np.where(b)[0]
        if not len(i): return C
        d, j = t.query(P[i], distance_upper_bound=60); ok = np.isfinite(d); i, j = i[ok], j[ok]; ok = d[ok] < h[j] * 2.6; i, j = i[ok], j[ok]
        if not len(i): return C
        v = P[i] - c[j]; q = v - (v @ VIEW)[:, None] * VIEW; b = np.linalg.norm(q, axis=1) / h[j]; w = S_(1.08, .86, b) * .30; r_ = S_(.92, 1.0, b) * S_(1.12, 1.0, b) * .12; dot = S_(.30, .20, np.linalg.norm(q - .25 * h[j, None] * np.stack([np.sin(j * 1.7), np.cos(j * 2.3), 0 * j], 1), axis=1) / h[j]) * .42; C[i] = C[i] * (1 + w - r_ - dot)[:, None] + (C[i].mean(1) * w * .5)[:, None] * np.array([1.0, .96, 1.06], F); return C
    return f
def bundles(box, seed=21, per=24.):
    """bundles of axons in their fatty sheaths, the same for every plate: most rise out of the white matter, some run along the layers"""
    r = rng(seed); x0, x1, y0, y1, z0, z1 = box; n = int((x1 - x0) * (y1 - y0) * 1e-6 * per); A = np.stack([r.uniform(x0, x1, n), r.uniform(y0, y1, n), r.uniform(-74, -36, n)], 1); d, up, _ = down(A); k = (d > 60) & (d < THICK * 1.05) & (r.random(n) < .35 + .65 * S_(0, THICK, d)); A, up, d = A[k], up[k], d[k]; n = len(A); flat = r.random(n) < .24 + .5 * (d < 200)
    D = norm(np.where(flat[:, None], np.stack([up[:, 1], -up[:, 0] + .22, 0 * d], 1), up + .12 * r.normal(size=up.shape))); L = r.uniform(420, 900, n); c = np.where(flat, r.integers(5, 11, n), r.integers(3, 8, n)); i = np.repeat(np.arange(n), c); a, b = around(D, r); th = r.uniform(0, 6.283, len(i)); q = 3.2 * np.sqrt(r.random(len(i))) * np.sqrt(c[i] / 4)
    O = A[i] - D[i] * (L[i] / 2)[:, None] + (a[i] * np.cos(th)[:, None] + b[i] * np.sin(th)[:, None]) * q[:, None]; return dict(O=O, D=D[i], L=L[i], r=r.uniform(.55, 1.1, len(i)), i=i, k=mix_(np.arange(len(i)), seed), c=COL['sheath'] * r.uniform(.62, .95, (len(i), 1)) * np.array([1, .97, .93]), I=r.uniform(38, 85, len(i)), o=r.uniform(0, 80, len(i)))
def sheaths(S, pl, B, sides=8, st=1.6, m=30.):
    """those that touch a plate: thick between, thin at the nodes"""
    e = B['O'] + B['D'] * B['L'][:, None]; lo, hi = np.minimum(B['O'], e), np.maximum(B['O'], e); k = (hi[:, 0] > pl.x - pl.w / 2 - m - 40) & (lo[:, 0] < pl.x + pl.w / 2 + m + 40) & (hi[:, 1] > pl.y - pl.h / 2 - m - 40) & (lo[:, 1] < pl.y + pl.h / 2 + m + 40); O, D, L, ra, i, key, c, I0, o0 = (B[q][k] for q in ('O', 'D', 'L', 'r', 'i', 'k', 'c', 'I', 'o'))
    # (one walk a line and one a bundle, mixed: they keep together and part again)
    s0 = 1.6; W = walks(O, D, L, ra, ra, D, .02, .035, s0, key, 1); W2 = walks(O, D, L, ra, ra, D, .02, .030, s0, mix_(i, 5), 1); P = W[0] * .72 + W2[0] * .28; n_ = np.diff(W[1]); q = (np.arange(len(P)) - np.repeat(W[1][:-1], n_)) * s0; I_ = np.repeat(I0, n_); x = (q + np.repeat(o0, n_)) % I_; e = np.minimum(x, I_ - x)
    fine = st <= 1.6; R = W[2] * ((.42 + .58 * S_(.9, 3.2, e) + .16 * S_(9, 3.5, e) * S_(2, 3.5, e)) if fine else 1); j = np.repeat(np.arange(len(L)), n_); P, off, R = clip_to(P, W[1], R, j, pl, m); W = (P, off, R, np.zeros(len(P)), np.arange(len(off) - 1)); W = thinned(W, max(1, int(round(st / s0)))) if not fine else W; S.lines(W, sides, c[clip_to.of], 6)
def clip_to(P, off, R, j, pl, m):
    """a set of lines cut to what lies near a plate"""
    inn = (np.abs(P[:, 0] - pl.x) < pl.w / 2 + m) & (np.abs(P[:, 1] - pl.y) < pl.h / 2 + m); st = inn & ~np.r_[False, inn[:-1] & (j[1:] == j[:-1])]; run = np.cumsum(st) - 1; P, R, run, jj = P[inn], R[inn], run[inn], j[inn]; n = np.bincount(run); ok = n[run] > 2; P, R, jj, run = P[ok], R[ok], jj[ok], run[ok]; _, first, n = np.unique(run, return_index=True, return_counts=True); clip_to.of = jj[first]; return P, np.r_[0, np.cumsum(n)], R
def threads(S, pl, z0, z1, n, seed, col, rad=(.16, .30), every=(4, 9), big=(.38, .72), sides=6, length=None, m=30.):
    """thin bare axons with their swellings, the boutons, strung along them"""
    r = rng(seed); O = np.stack([r.uniform(pl.x - pl.w / 2 - m, pl.x + pl.w / 2 + m, n), r.uniform(pl.y - pl.h / 2 - m, pl.y + pl.h / 2 + m, n), r.uniform(z0, z1, n)], 1); D = norm(r.normal(size=(n, 3)) * [1, 1, .35]); L = length or pl.w * 1.2; ra = r.uniform(*rad, n); W = walks(O - D * L / 2, D, L, ra, ra, D, .008, .05, .45 if pl.w < 100 else .8, mix_(np.arange(n), seed), 1); P, off, R, T, key = W; n_ = np.diff(off); st = .45 if pl.w < 100 else .8; k = (np.arange(len(P)) - np.repeat(off[:-1], n_)) * st; ev = np.repeat(r.uniform(*every, n), n_); x = k / ev + np.repeat(r.random(n), n_); j = np.floor(x); f = (x - j - .5 + .5 * (u_(j, np.repeat(key, n_)) - .5)) * ev; b = big[0] + (big[1] - big[0]) * u_(j, np.repeat(key, n_), 3); on = u_(j, np.repeat(key, n_), 4) < .8; R = np.maximum(R, np.where(on, b * np.exp(-(f / (b * 1.25)) ** 2), 0)); P[:, 2] = z1 - np.abs(z1 - P[:, 2]); S.lines((P, off, R, T, key), sides, np.asarray(col) * r.uniform(.7, 1.1, (n, 1)), 5); return W
TILES = dict(A=(4, 2), B=(2, 2), C=(2, 1))
def gyrus(px):
    """plate Z: the whole crown cut across, down to the grooves' floors, from the giver's folds (br_skin.py): grey rind, white core, its tones those of plate A by depth"""
    from br_skin import Left, to_g
    H = Left(); x, y, w, h = PLATES['Z']; py = int(round(px * h / w)); X, Y = np.meshgrid(x + ((np.arange(px) + .5) / px - .5) * w, y + (.5 - (np.arange(py) + .5) / py) * h); lift_ = np.where(abs(X) < 5000, 0, 0); G = to_g(np.stack([X.ravel() / 1e3, (Y.ravel() - lift_.ravel()) / 1e3, np.zeros(X.size)], 1)); f = H.at(H.phi, G).reshape(X.shape); hu = H.at(H.hull, G).reshape(X.shape); near = S_(5200, 3800, abs(X)) * S_(-6000, -4000, Y); dd = down(np.stack([X.ravel(), Y.ravel(), np.zeros(X.size)], 1))[0].reshape(X.shape); q = (-f * 1e3) * (1 - near) + dd * near
    from br_open import tissue, bumps, groove
    q = ndimage.gaussian_filter(q, .10 / (w / px / 1e3)); P = np.stack([X, Y, 0 * X], -1) / 1e3; c, Hh = tissue(q, P, w / px / 1e3, 4); csf = q < 0; c = np.where(csf[..., None], groove(q, P, w / px / 1e3, 5), c); c *= (1 - .55 * np.exp(-np.abs(q) / 90) * (1 - near))[..., None]
    kind = np.where((hu > -1.2) & csf | (dd < 0) & (abs(X) < 5000), 255, 1).astype(np.uint8); return [np.clip(c, 0, None).astype(F), bumps(Hh, .42).astype(F), np.where(csf, -250., 0).astype(F), kind]
def make(k, px, ss=2, **o):
    if k == 'Z': return gyrus(px)
    if k in 'EFGH': from br_pil import fine; return fine(k, px, ss)
    if k in 'IJ': from br_mol import cleft; return cleft(k, px, ss)
    pl = plate(k, px); nx, ny = TILES.get(k, (1, 1))
    if nx * ny == 1: return tile(k, pl, pl, ss, **o)
    # (a wide plate piece by piece, each from what may be seen in it: the memory is shared; the pixels of the pieces lie where the whole's would)
    ex = np.linspace(0, pl.px, nx + 1).round().astype(int); ey = np.linspace(0, pl.py, ny + 1).round().astype(int); rows = []
    for j in range(ny):
        row = []
        for i in range(nx): w, h = ex[i + 1] - ex[i], ey[j + 1] - ey[j]; t = Plate(pl.x + ((ex[i] + ex[i + 1]) / 2 / pl.px - .5) * pl.w, pl.y + (.5 - (ey[j] + ey[j + 1]) / 2 / pl.py) * pl.h, pl.w * w / pl.px, pl.h * h / pl.py, int(w), ZT); t.py = int(h); row.append(tile(k, pl, t, ss, **o))
        rows.append([np.concatenate([r[q] for r in row], 1) for q in range(4)])
    return [np.concatenate([r[q] for r in rows], 0) for q in range(4)]
def silver(C):
    """the few cells of the whole wall that are stained: mostly large pyramids of layers III and V, none near the measured cell; far enough from one another that each stands alone"""
    P, k = C['P'], C['key']; ok = (C['kind'] < 2) & (np.abs(P[:, 2] + 95) < 22) & (C['half'] > 7.5); far_ = (np.hypot(P[:, 0] - 20, P[:, 1] + 700) > 330) & ~((np.abs(P[:, 0] - 80) < 250) & (P[:, 1] < -350));   # (nor any whose trunk passes before it)
    i = np.where(ok & far_)[0]; i = i[np.argsort(u_(k[i], 301) - .25 * (C['half'][i] > 11))]; out = []; Q = np.zeros((0, 2))
    for j in i:
        p = P[j, :2]
        if len(Q) and (np.hypot(*(Q - p).T * np.array([[1.], [.55]])) < 300).any(): continue
        out.append(j); Q = np.r_[Q, p[None]]
        if len(out) >= 46: break
    return np.array(out)
def before(S, pg, C, k):
    """bodies that the cut left whole: they stand half out of the face, in the round, with the stumps of their branches going back into it"""
    from br_cut import cut_people, clear_of, FACE; from br_pil import hero_lines; c = cut_people(pg, C, 40.); P, h = c['P'], c['half']; dz = P[:, 2] - FACE; ok = (dz >= h * .93) & (c['kind'] < 4) & (u_(c['key'], 311) < .42) & clear_of(P, 17 + 2 * h.max() if len(h) else 17)
    ok &= ~((np.abs(P[:, 0] - 109) < 58) & (P[:, 1] > -980) & (P[:, 1] < -722))   # (none where plate E lies: that one does not have them)
    if ok.any(): q = hero_lines()[0]; ok &= cKDTree(np.stack([q[:, 0] + THORN[0], q[:, 1] + THORN[1] - q[:, 2] * np.tan(np.radians(PITCH))], 1)).query(P[:, :2])[0] > h * 1.5 + 2
    if not ok.any(): return
    c = {n: v[ok] for n, v in c.items()}; h = c['half']; c['P'] = np.stack([c['P'][:, 0], c['P'][:, 1], np.full(len(h), ZT)], 1) - VIEW * (FACE + h * (.25 + .75 * u_(c['key'], 312)))[:, None]; c['low'] = np.zeros(len(h), bool); crowd(S, c, **dict(B=dict(tris=300, by=2, sides=6, least=.8), C=dict(tris=1500, by=1, sides=9, least=.4), D=dict(tris=4000, by=1, sides=14, least=.3))[k], golgi=0., trunks=0., tone=lin('#a88791')); S.hearts = []
def tile(k, pl, pt, ss=2, **o):
    """a piece of plates A to D: the cut face (br_cut.py), and the silver cells that stand before it, in the round"""
    from br_cut import face, lay_face, FACE, SILVER
    S = Soup(); m_ = dict(A=130, B=70, C=45, D=40)[k]; S.win = (pt.x - pt.w / 2 - m_, pt.x + pt.w / 2 + m_, pt.y - pt.h / 2 - m_, pt.y + pt.h / 2 + m_); C, VS = crew(); pg = face(k, pt, dict(A=1, B=1, C=1, D=2)[k]); i = silver(C); q = {n: v[i] for n, v in C.items()}; q['low'] = np.zeros(len(i), bool); z0 = np.zeros(1)
    # (they lie on the cut: what of a tree runs forwards or back is drawn in towards it, each branch stays round)
    lift = dict(A=5., B=4., C=3., D=2.5)[k]; L0, C0 = S.lines, S.copies
    def onto(P, R): h = FACE + lift + (np.max(R) if len(R) else 0) * .3 + 14 * np.tanh((P[:, 2] - FACE) / 60.) * (P[:, 2] > FACE) - 2.2 * np.tanh((FACE - P[:, 2]) / 30.) * (P[:, 2] < FACE); return np.stack([P[:, 0], P[:, 1], np.full(len(P), pt.z)], 1) - VIEW * h[:, None]
    S.onto = onto; S.lines = lambda W, sides, col, kind=0: L0((onto(W[0], W[2]), W[1], W[2]), sides, col, kind); S.copies = lambda m, pos, X, Y, Z, size, col, kind=0: C0(m, onto(pos, np.array([4.])), X, Y, Z, size, col, kind) if len(pos) else S
    q['P'] = q['P'].copy(); crowd(S, q, **dict(A=dict(tris=80, by=3, sides=4, least=2.3), B=dict(tris=300, by=2, sides=6, least=1.15), C=dict(tris=1500, by=1, sides=9, least=.5, spines=.7), D=dict(tris=4000, by=1, sides=14, spines=1.2))[k], golgi=2., trunks=1., stain=.62, box=(pt.x - pt.w / 2 - 5, pt.x + pt.w / 2 + 5, pt.y - pt.h / 2 - 20, pt.y + pt.h / 2 + 5, -999.)); S.lines, S.copies = L0, C0; S.onto = None; S.hearts = []
    if k != 'A': before(S, pg, C, k)
    lay_face(S, pt, pg); S.done(); say(f'plate {k}: {len(S.I) / 1e6:.1f} M triangles'); R = render(S, pt, ss=ss, ao=o.get('ao', 14), reach=dict(A=40, B=26, C=14, D=7)[k], back=pl.w * 2, far=pl.w * .4, keys=o.get('keys', 6), thin=3.); X, Y = pt.xy(*np.meshgrid(np.arange(pt.px), np.arange(pt.py))); R[3][down(np.stack([X.ravel(), Y.ravel(), 0 * X.ravel()], 1))[0].reshape(X.shape) < 0] = 255; return R   # (over the skin: nothing)
if __name__ == '__main__':
    px = int(sys.argv[2]); ss = int(sys.argv[3]) if len(sys.argv) > 3 else 2
    for k in sys.argv[1]:
        R = make(k, px, ss); keep(k, R, px)
        if os.environ.get('BR_LOOK'): save(R[0], os.path.join(os.environ['BR_LOOK'], f'p{k}.png'))
