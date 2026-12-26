"""data/organs.bin: what one sees when the two figures are opened. The solids (organs_shape.py) become skins of triangles, coloured and
lit at their points; the finer grain comes from the shared pictures (organs_tiles.py).
  node tools/forms/python.mjs packages/inside/src/models/organs.py [w|m|wm] [--fast]
Sources and licences: organs_base.py; what is drawn, not measured: ../notes/organs.md."""
from organs_base import *
import organs_shape as S
from organs_way import along
from organs_shape import H, Field2, drape
from skimage import measure
import pickle
FAST = '--fast' in sys.argv
# an organ's number (aKind.x), its skin of the tiles, its colours: middle, pale, dark; rough; the thickness light goes through (mm)
KEYS = ['fat', 'lungs', 'heart', 'liver', 'gall', 'stomach', 'spleen', 'pancreas', 'kidneys', 'gut', 'colon', 'bladder', 'uterus', 'ovaries', 'prostate', 'vessels', 'veins', 'airway', 'gullet', 'diaphragm', 'bones', 'thyroid', 'adrenals', 'brain', 'eyes']
TILE = dict(liver=0, lung=1, bowel=2, fat=3, muscle=4, membrane=5, bone=6, gland=7)
P_ = lambda k, t, c, p, d, rough=.42, thin=6: dict(k=KEYS.index(k), t=TILE[t], c=c, p=p, d=d, rough=rough, thin=thin)
PAINT = {
    'lung': P_('lungs', 'lung', '#cf9591', '#ecc4ba', '#8d6470', .46, 10), 'liver': P_('liver', 'liver', '#662a22', '#86493c', '#401612', .44, 5), 'gall': P_('gall', 'membrane', '#7d8a5c', '#a9ab80', '#4a5a3c', .34, 7),
    'spleen': P_('spleen', 'liver', '#5c2433', '#84475a', '#33121d', .38, 5), 'pancreas': P_('pancreas', 'gland', '#d3a070', '#ecc79a', '#a8683e', .5, 6), 'kidney': P_('kidneys', 'liver', '#7d2f22', '#9f5138', '#4a1712', .36, 5),
    'bladder': P_('bladder', 'membrane', '#cf9c88', '#e8c4ac', '#a06052', .42, 7), 'duo': P_('gut', 'membrane', '#d4877a', '#eab8a4', '#a24c44', .40, 8), 'colon': P_('colon', 'membrane', '#c28a7c', '#e8cdb8', '#8e5450', .42, 9), 'tags': P_('colon', 'fat', '#dcb068', '#f2d8a0', '#b87842', .42, 8), 'gut': P_('gut', 'bowel', '#d88b7d', '#efbfac', '#a64c46', .38, 9),
    'uterus': P_('uterus', 'membrane', '#cf7f7c', '#e6aba0', '#96464a', .40, 7), 'tubes': P_('uterus', 'membrane', '#d58a80', '#e8b0a0', '#a04c4c', .42, 6), 'ovaries': P_('ovaries', 'gland', '#e2c3ac', '#f0dcc8', '#b88a74', .45, 6), 'prostate': P_('prostate', 'gland', '#c98a6a', '#e0ae8c', '#98583e', .45, 6),
    'stomach': P_('stomach', 'membrane', '#d99a86', '#efc6ae', '#a85c4e', .40, 9), 'gullet': P_('gullet', 'muscle', '#b8705c', '#d89c84', '#84443a', .45, 7), 'aorta': P_('vessels', 'membrane', '#d6a68e', '#ecd0b8', '#a8604e', .40, 6), 'cava': P_('veins', 'membrane', '#6c4a66', '#93708a', '#40283c', .40, 6), 'pulm': P_('veins', 'membrane', '#8f5f72', '#b58a98', '#5a3446', .40, 6),
    'airway': P_('airway', 'bone', '#d8ccb8', '#ece4d4', '#a89080', .45, 6), 'appendix': P_('colon', 'membrane', '#d08c7a', '#e8b8a4', '#a05248', .42, 7), 'diaphragm': P_('diaphragm', 'muscle', '#9c4034', '#d09c80', '#5c1c18', .42, 6), 'bed': P_('fat', 'fat', '#dcb87c', '#f2deb2', '#b87c50', .44, 8), 'art': P_('vessels', 'membrane', '#a8302a', '#cc5a48', '#741a1a', .40, 3), 'vein': P_('veins', 'membrane', '#5e2f4c', '#8a5470', '#38182c', .40, 3), 'thymus': P_('fat', 'fat', '#d9ae72', '#eed6a8', '#b0704a', .44, 8), 'cardiac': P_('fat', 'fat', '#dcb06a', '#f0d8a0', '#b47444', .42, 8), 'omentum': P_('fat', 'fat', '#deb56c', '#f4dfae', '#bb7f4a', .40, 9)}
def paint_of(n): return PAINT[next(k for k in sorted(PAINT, key=len, reverse=True) if n.startswith(k))]
# how many triangles each part may keep: finest (a page), (a headset)
SHARE = {'lung': (4200, 1500), 'liver': (9000, 3000), 'gall': (1500, 600), 'spleen': (2600, 700), 'pancreas': (3600, 900), 'kidney': (2600, 700), 'bladder': (1600, 500), 'duo': (3200, 900), 'colon': (17000, 6000), 'gut': (34000, 12500), 'uterus': (1800, 600), 'tubes': (1200, 400), 'ovaries': (700, 240), 'prostate': (1400, 460), 'stomach': (5000, 1800), 'gullet': (1000, 340), 'aorta': (3400, 1000), 'cava': (3000, 900), 'pulm': (1800, 500), 'airway': (3600, 1000), 'appendix': (700, 220), 'diaphragm': (6500, 2200), 'bed': (15000, 5000), 'thymus': (2600, 900), 'omentum': (14000, 5200), 'art': (4000, 1200), 'vein': (4000, 1200), 'tags': (7000, 2200), 'cardiac': (2600, 900)}
def share_of(n): return SHARE[next(k for k in sorted(SHARE, key=len, reverse=True) if n.startswith(k))]

def skinned(s, name, d, b, tris):
    """A solid's skin, evened to its field, and thinned."""
    G = s.L.grid(b, d); q = np.pad(d, 1, constant_values=9)
    if q.min() >= 0: return None
    v, f, *_ = measure.marching_cubes(q, 0); m = Mesh((v - 1) * H + G.lo, f); m = pieces(m, 200)
    g = Grid(G.lo - H * 2, np.pad(d, 2, mode='edge'), H); e = np.eye(3, dtype=F) * .8
    for _ in range(2): n = norm(np.column_stack([g(m.pos + a) - g(m.pos - a) for a in e])); m.pos = m.pos - n * g(m.pos)[:, None] * .8
    m.normals(); return simplify(m, tris)

def round_the_bowel(m, C, span, many, root):
    """Where on the bowel's picture each corner lies: along its middle line (in tiles; `many` tiles are 1), and once round it from the mesentery's
    side (half: the picture's height is .5 of the byte's way, so that a corner may lie past the seam). Corners on a seam, or in a crease between two loops, are doubled."""
    e1, e2 = S.turned(C); d, i = cKDTree(C[:, :3]).query(m.pos, workers=3); root = np.asarray(root, float); back = norm(root - C[:, :3] + [0, 0, -18.0])   # (the mesentery comes from the back wall's middle)
    def at(P, i): v = P - C[i, :3]; t = np.arctan2((v * e2[i]).sum(1), (v * e1[i]).sum(1)); b = np.arctan2((e2[i] * back[i]).sum(1), (e1[i] * back[i]).sum(1)); return i / span, ((t - b) / (2 * np.pi)) % 1
    u, v = at(m.pos, i); T = m.idx; P, N_, U, V, src = [m.pos], [m.nrm], [u], [v], [np.arange(len(u))]; r = i[T]; ref = np.median(r, axis=1).astype(int); bad = np.abs(r - ref[:, None]).max(1) > 30; w = bad | (np.ptp(v[T], axis=1) > .5); W = np.where(w)[0]
    if len(W):
        c = T[W].ravel(); q = np.repeat(ref[W], 3); X = m.pos[c]; k = np.arange(-30, 31); cand = np.clip(q[:, None] + k, 0, len(C) - 1); j = np.argmin(((C[cand, :3] - X[:, None]) ** 2).sum(2), 1); j = cand[np.arange(len(c)), j]; j = np.where(bad[W].repeat(3), j, i[c]); uu, vv = at(X, j); vv = vv.reshape(-1, 3); vv = np.where((np.ptp(vv, axis=1) > .5)[:, None] & (vv < .5), vv + 1, vv).ravel()
        n0 = len(m.pos); P.append(X); N_.append(m.nrm[c]); U.append(uu); V.append(vv); src.append(c); T = T.copy(); T[W] = n0 + np.arange(len(c)).reshape(-1, 3)
    o = Mesh(np.concatenate(P), T, np.concatenate(N_)); o.src = np.concatenate(src); o.at = {q: a[o.src] for q, a in m.at.items()}; o.at['uv'] = np.column_stack([np.concatenate(U) / many, np.concatenate(V) / 2]).astype(F); o.at['along'] = (np.concatenate(U) * span).astype(F); return tidy(o)

def tint(m, name, no, s):
    """Its colour at every corner: three sizes of mottling, what lies deep redder and darker, what stands out paler; and what is this organ's own."""
    q = paint_of(name); c, p, d = lin(q['c']), lin(q['p']), lin(q['d']); X = m.pos.astype(F); n = lambda f, o, k=2: no.fbm(X / f + o, 1.0, k); a, b, e = n(46, 3), n(17, 9), n(7, 21); g = .55 * a + .45 * b + .25 * e; r = np.full(len(X), q['rough'], F)
    if name.startswith('lung'): low = smoothstep(20, -60, X[:, 2]) * .5; g = .60 * a + .5 * b + .2 * e - low; grey = lin('#8a7f88'); k = np.clip(b * 1.6 + a * .8 - .25, 0, .75)
    elif name == 'liver': g = .55 * a + .4 * b + .25 * e
    elif name == 'gut': t = m.at['along']; g = 1.5 * no.fbm(np.column_stack([t / 120, 0 * t, 0 * t]).astype(F), 1.0, 3) + .35 * b + .2 * e
    elif name == 'colon': g = .5 * a + .45 * b + .2 * e - .25 + 1.1 * m.at['band']
    elif name == 'bed': g = .5 * a + .5 * b + .35 * e
    col = np.where(g[:, None] > 0, c + (p - c) * np.clip(g, 0, 1)[:, None], c + (d - c) * np.clip(-g, 0, 1)[:, None])
    if name.startswith('lung'): col = col + (grey - col) * (k * .55)[:, None]
    if name == 'bed': t = smoothstep(*((1165, 1215) if s.w else (1300, 1350)), X[:, 1]) * .8; t = np.clip(t + .25 * b, 0, 1); col = col + (lin('#a8604e') - col) * t[:, None]
    if name == 'stomach': t = np.clip(.5 + 1.2 * n(30, 40), 0, 1) * .35; col = col + (lin('#c4685c') - col) * t[:, None]
    if name == 'liver': t = np.clip(n(60, 70) * 1.4, 0, 1) * .25; col = col + (lin('#6c3c3c') - col) * t[:, None]
    m.set(col=col, rough=np.clip(r + .10 * e, .2, .9)); return m

def heart_of(k):
    """The measured heart (packages/muscle) in this body: fewer points, how each moves in a beat."""
    from organs_heart import measured, placed
    P, T, uv, b, q, I, meta = measured(); M, t = placed(k); keep = (P[T][:, :, 2] < 116).all(1); m = Mesh(P.astype(F), T[keep]); tw = np.radians(q[:, 3:4]); m.at = {'uv': uv.astype(F), 'sq': (q[:, :3] + np.column_stack([-P[:, 1:2] * tw, P[:, :1] * tw, 0 * tw])).astype(F), 'atr': q[:, 4:7].astype(F)}
    # (corners that share a place but not a picture: one normal)
    _, inv = np.unique(np.round(P, 2), axis=0, return_inverse=True); inv = inv.ravel(); N_ = np.zeros((inv.max() + 1, 3)); fn = np.cross(P[m.idx[:, 1]] - P[m.idx[:, 0]], P[m.idx[:, 2]] - P[m.idx[:, 0]]); [np.add.at(N_, inv[m.idx[:, j]], fn) for j in range(3)]; m.nrm = norm(N_)[inv].astype(F); m = tidy(m)
    o = m.moved(M / np.linalg.norm(M[:, 0]), t, np.linalg.norm(M[:, 0])); o.at['sq'] = (m.at['sq'] @ M.T).astype(F); o.at['atr'] = (m.at['atr'] @ M.T).astype(F); return o, I

def fewer(m, tris):
    """Another, coarser list of triangles over the same corners."""
    i = m.idx.astype(np.uint32).ravel(); o = np.zeros_like(i); at = np.column_stack([m.nrm, m.at['kind'][:, :1] * 4]) if 'kind' in m.at else m.nrm; n = simplify_attr(o, i, m.pos, at, [.3, .3, .3, 1.0][:at.shape[1]], int(tris) * 3, .08); return o[:n].reshape(-1, 3).astype(np.int64)

def seen_first(m, T, wall, s, everything):
    """The triangles an eye in front meets (up to 65 degrees round), before the others: (triangles, how many)."""
    a, b, c = (m.pos[T[:, i]] for i in range(3)); n = norm(np.cross(b - a, c - a)); q = (a + b + c) / 3; sc = Scene(everything + [wall]); ok = np.zeros(len(T), bool); r = rng(3)
    for az in (0, -14, 14, -28, 28, -42, 42, -56, 56, -66, 66):
        for el in (-18, 0, 20):
            z, e = np.radians(az), np.radians(el); D = np.array([np.sin(z) * np.cos(e), np.sin(e), np.cos(z) * np.cos(e)], F); t = np.where(~ok & (n @ D > -.02))[0]; w = r.dirichlet((1, 1, 1), len(t)); o = a[t] * w[:, :1] + b[t] * w[:, 1:2] + c[t] * w[:, 2:]; ok[t] = ~sc.hit((o + n[t] * .15 + D * .15).astype(F), np.broadcast_to(D, o.shape).copy(), 1e6)
    v = np.zeros(len(m.pos), bool); v[T[ok]] = True; ok |= v[T].any(1); return np.concatenate([T[ok], T[~ok]]), int(ok.sum())

def body(k):
    s = S.shape(k); no = Noise(61); ms = []; GUT = s.cl['gut']; span = 72.0; many = np.ceil(len(GUT) / span) + 1
    names = [n for n in s.O if n not in ('heart',) and s.O[n][1].min() < 0]
    for n in names:
        b, d = s.O[n]; m = skinned(s, n, d, b, share_of(n)[0] // (2 if FAST else 1))
        if m is None: continue
        if n == 'gut': m = round_the_bowel(m, GUT, span, many, (-10, 985, 0) if s.w else (4, 1120, 10))
        if n == 'colon': C = s.cl['colon']; e1, e2 = S.turned(C); _, i = cKDTree(C[:, :3]).query(m.pos); v = m.pos - C[i, :3]; th = np.arctan2((v * e2[i]).sum(1), (v * e1[i]).sum(1)) - S.front_angle(C, e1, e2)[i]; m.set(band=np.exp(-(np.sin(1.5 * th) / .16) ** 2))
        ms.append((n, m))
    for n, Z, keep in [('bed', s.bed, s.inside < 9)] + [(n, Z, r < 5) for n, (Z, r) in s.sheets.items()]: m = pieces(drape(s, Z, keep), 300); ms.append((n, simplify(m, share_of(n)[0] // (2 if FAST else 1))))
    s.lines = S.strands(s)
    for kind in ('art', 'vein'):
        for who in ('stomach', 'fat'):
            q = [tube(along(np.column_stack([p, r]), 3.2)[:, :3], along(np.column_stack([p, r]), 3.2)[:, 3], sides=5, caps=False) for p, r, a, b in s.lines if a == kind and b == who and len(p) > 3]
            if q: m = join(q); m.host = who; ms.append((kind, m))
    he, pics = heart_of(k); he = simplify_kept(he, 26000 if not FAST else 12000)
    skin = Mesh(*(lambda v, f: ((v * 3.0 + s.skin.lo), f))(*measure.marching_cubes(s.skin.g, 0)[:2])); q = skin.pos[skin.idx].mean(1); hole = (S.poly(q[:, 0], q[:, 1], s.cut[:, :2]) < 0) & (q[:, 2] > -30); skin.idx = skin.idx[~hole]; skin = tidy(skin)
    every = [m for _, m in ms] + [he]; sc = Scene(every + [skin]); alone = {}
    for n, m in ms + [('heart', he)]:
        if n != 'heart': tint(m, n, no, s)
        bake(m, sc, SOFTBOX, rays=64 if not FAST else 24, reach=55, soft=.14, thick=paint_of(n)['thin'] if n != 'heart' else 5, eps=.35, key_rays=16); [even(m, a, 1) for a in ('ao', 'key', 'thin')]
        o = m.at['ao'].copy(); key = m.at['key'].copy(); th = m.at['thin'].copy(); bake(m, Scene([m]), SOFTBOX, rays=24, reach=40, eps=.35, key_rays=4); m.at['own'] = m.at['ao']; m.at['ao'], m.at['key'], m.at['thin'] = o, key, th
    say('baked')
    N_ = list(PAINT); parts = []; info = {}
    for n, m in ms: j = max((i for i, a in enumerate(N_) if n.startswith(a)), key=lambda i: len(N_[i])); q = PAINT[N_[j]]; m.set(kind=np.column_stack([np.full(len(m.pos), KEYS.index(m.host) if hasattr(m, 'host') else q['k']), np.full(len(m.pos), j), np.full(len(m.pos), 255), m.at['own'] * 255])); m.at.setdefault('uv', np.zeros((len(m.pos), 2), F)); parts.append(Mesh(m.pos, m.idx, m.nrm, **{a: m.at[a] for a in ('col', 'rough', 'ao', 'key', 'thin', 'kind', 'uv')}))
    for n, m in [q for q in ms if not hasattr(q[1], 'host')] + [('heart', he)]: K_ = KEYS[paint_of(n)['k']] if n != 'heart' else 'heart'; info.setdefault(K_, []).append(m.pos)
    M = join(parts); M = cache_order(M); coarse = fewer(M, sum(share_of(n)[1] for n, _ in ms)); fine, nf = seen_first(M, M.idx, skin, s, every); coarse, nc = seen_first(M, coarse, skin, s, every); M.idx = fine
    he = cache_order(he); hc = fewer(he, 8000); hf, h0 = seen_first(he, he.idx, skin, s, every); he.idx = hf; hc, h1 = seen_first(he, hc, skin, s, every)
    where = {a: dict(mid=(np.concatenate(v).min(0) / 2 + np.concatenate(v).max(0) / 2).round(1).tolist(), size=np.ptp(np.concatenate(v), axis=0).round(1).tolist()) for a, v in info.items()}
    say(k, 'triangles', len(M.idx), 'front', nf, 'coarse', len(coarse), 'front', nc, 'heart', len(he.idx), h0, len(hc), h1, 'corners', len(M.pos), len(he.pos))
    return dict(M=M, coarse=coarse, nf=nf, nc=nc, he=he, hc=hc, h0=h0, h1=h1, where=where, many=many, pics=pics, skin=skin, cut=s.cut)

def simplify_kept(m, tris):
    i = m.idx.astype(np.uint32).ravel(); o = np.zeros_like(i); n = simplify_attr(o, i, m.pos, m.nrm, [.35] * 3, int(tris) * 3, .05); return tidy(Mesh(m.pos, o[:n].reshape(-1, 3).astype(np.int64), m.nrm, **m.at))

def stand_in(o):
    """(for looking only, --wall) A wall round the opening, till the skin's own is there: pale skin, a cut of fat and flesh."""
    C = o['cut']; n = len(C); q = np.concatenate([[C[i] * (1 - t) + C[(i + 1) % n] * t for t in np.linspace(0, 1, 9)[:-1]] for i in range(n)]); q = np.stack([ndi.gaussian_filter1d(q[:, i], 3, mode='wrap') for i in range(3)], 1); c = q.mean(0); i = np.arange(len(q)); d = norm((q - c) * [1, 1, 0]); no = Noise(3); w = 1 + .5 * no.fbm((q / 25).astype(F), 1.0, 2)[:, None]; R = [q + d * 6 + [0, 0, 1.5], q + [0, 0, 1], q - d * 1.0 - [0, 0, 2], q - d * 2 * w - [0, 0, 12] * w, q - d * 3 * w - [0, 0, 14] * w, q - d * 2 * w - [0, 0, 24] * w, q + d * 6 - [0, 0, 60]]; col = ['#e8dcd0', '#e8dcd0', '#e6bd78', '#e0b26c', '#a03a30', '#8a2c26', '#6a221e']; V = np.concatenate(R); K_ = np.repeat(np.array([lin(a) for a in col]), len(q), 0); T = []; m = len(q)
    for r in range(len(R) - 1): a, b = r * m + i, r * m + (i + 1) % m; T += [np.column_stack([a, b, b + m]), np.column_stack([a, b + m, a + m])]
    W = Mesh(V, np.concatenate(T)); fn = W.nrm[m * 3:m * 4]; W = Mesh(V, W.idx[:, ::-1]) if (fn[:, 2].mean() < 0) else W; W.set(col=K_); sk = o['skin']; c2 = sk.pos[sk.idx].mean(1); keep = (c2[:, 1] < q[:, 1].max() + 160) & (np.abs(c2[:, 0]) < 200); sk = tidy(Mesh(sk.pos, sk.idx[keep])); sk = Mesh(sk.pos, sk.idx); sk.set(col=np.tile(lin('#e8dcd0'), (len(sk.pos), 1))); return join([W, simplify_kept(sk, 40000)])

if __name__ == '__main__':
    from PIL import Image; import io
    who = next((a for a in sys.argv[1:] if a in ('w', 'm', 'wm')), 'wm'); B = {}
    for k in 'wm':
        p = f'{WORK}/body_{k}.pkl'
        if k in who: B[k] = body(k); pickle.dump(B[k], open(p, 'wb'), 4)
        elif os.path.exists(p): B[k] = pickle.load(open(p, 'rb'))
    t = np.load(WORK + '/tiles.npy'); n = len(t); im = np.concatenate([np.concatenate([t[..., :3], np.repeat(t[..., 3:], 3, 3)], 2)[i] for i in range(n)], 0); b = io.BytesIO(); Image.fromarray(im).save(b, 'webp', quality=80, method=6); meshes, arrays, meta = {}, {}, {'keys': KEYS, 'paint': [dict(tile=[q['t'], 1000 / __import__('organs_tiles').SPAN[q['t']]], pale=(lin(q['p']) / np.maximum(lin(q['c']), .02)).round(3).tolist(), dark=(lin(q['d']) / np.maximum(lin(q['c']), .02)).round(3).tolist()) for q in PAINT.values()], 'names': list(PAINT)}
    pics = {}
    for k, o in B.items():
        if '--wall' in sys.argv: meshes['wall_' + k] = stand_in(o)
        meshes[k] = o['M']; meshes['heart_' + k] = o['he']; arrays[f'{k}_1'] = o['coarse'].ravel().astype(np.uint32); arrays[f'heart_{k}_1'] = o['hc'].ravel().astype(np.uint16 if len(o['he'].pos) < 65536 else np.uint32); arrays[f'heart_{k}_sq'] = np.round(o['he'].at['sq'] * 1000).astype(np.int16); arrays[f'heart_{k}_at'] = np.round(o['he'].at['atr'] * 1000).astype(np.int16); meta[k] = dict(wall='--wall' in sys.argv, front=[o['nf'] * 3, o['nc'] * 3], heart=[o['h0'] * 3, o['h1'] * 3], where=o['where'], many=o['many']); pics = o['pics']
    film(data_file(__file__, 'organs'), meshes=meshes, arrays=arrays, images={'tiles': b.getvalue(), 'heartCol': pics['extCol'], 'heartHgt': pics['extHgt']}, meta=meta, order=lambda m: m)
