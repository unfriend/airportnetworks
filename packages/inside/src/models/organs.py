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
KEYS = ['brain', 'nose', 'heart', 'liver', 'muscle', 'fat', 'lungs', 'gall', 'stomach', 'spleen', 'pancreas', 'kidneys', 'gut', 'colon', 'bladder', 'uterus', 'ovaries', 'prostate', 'vessels', 'veins', 'airway', 'gullet', 'diaphragm', 'bones', 'thyroid', 'adrenals', 'eyes']
TILE = dict(liver=0, lung=1, bowel=2, fat=3, muscle=4, membrane=5, bone=6, gland=7)
P_ = lambda k, t, c, p, d, rough=.42, thin=6: dict(k=KEYS.index(k), t=TILE[t], c=c, p=p, d=d, rough=rough, thin=thin)
PAINT = {
    'lung': P_('lungs', 'lung', '#e0a294', '#f0c9bb', '#ac7674', .44, 10), 'liver': P_('liver', 'liver', '#6c271e', '#8c4636', '#44150f', .44, 5), 'falx': P_('liver', 'membrane', '#c4887a', '#e6bcaa', '#8c4a40', .36, 14), 'cord': P_('liver', 'membrane', '#dcb292', '#f0d6b8', '#b07860', .38, 8), 'gall': P_('gall', 'membrane', '#7f9152', '#b0b97e', '#4b5a2c', .34, 7),
    'spleen': P_('spleen', 'liver', '#4b333b', '#70565f', '#2a1a1f', .38, 5), 'pancreas': P_('pancreas', 'gland', '#dcb07e', '#ecca9c', '#c08c5c', .42, 6), 'kidney': P_('kidneys', 'liver', '#6e2a22', '#8f4a38', '#401512', .36, 5),
    'bladder': P_('bladder', 'membrane', '#d6ae9a', '#ecd2bf', '#a87464', .42, 7), 'duo': P_('gut', 'membrane', '#d4877a', '#eab8a4', '#a24c44', .40, 8), 'colon': P_('colon', 'membrane', '#c99e8a', '#ecd8c4', '#96665a', .42, 9), 'tags': P_('colon', 'fat', '#d99a5e', '#eabd8a', '#a8663a', .40, 7), 'gut': P_('gut', 'bowel', '#dc8273', '#f0b8a4', '#a8463f', .38, 9),
    'adrenal': P_('kidneys', 'gland', '#b98a50', '#d9b27a', '#84592c', .42, 5), 'ureter': P_('kidneys', 'membrane', '#dcb692', '#f0d8bc', '#b07c64', .40, 7), 'cords': P_('uterus', 'membrane', '#dcae9a', '#f0d2c0', '#aa6c5c', .38, 6), 'fold': P_('uterus', 'membrane', '#c98476', '#e8b8a6', '#8e4a44', .36, 14), 'sacs': P_('prostate', 'gland', '#cfa07e', '#e6c4a4', '#96603e', .40, 5), 'sphincter': P_('prostate', 'muscle', '#93423a', '#b8685a', '#5c241e', .42, 5), 'floor': P_('prostate', 'muscle', '#8a3a30', '#b05c4c', '#54201a', .46, 7), 'uterus': P_('uterus', 'membrane', '#cf7f7c', '#e6aba0', '#96464a', .40, 7), 'tubes': P_('uterus', 'membrane', '#d58a80', '#e8b0a0', '#a04c4c', .42, 6), 'ovaries': P_('ovaries', 'gland', '#e2c3ac', '#f0dcc8', '#b88a74', .45, 6), 'prostate': P_('prostate', 'membrane', '#b8705a', '#d69a80', '#84463a', .40, 6),
    'stomach': P_('stomach', 'membrane', '#d99a86', '#efc6ae', '#a85c4e', .40, 9), 'gullet': P_('gullet', 'muscle', '#b8705c', '#d89c84', '#84443a', .45, 7), 'aorta': P_('vessels', 'membrane', '#dba57e', '#f0d2ac', '#a85a48', .40, 6), 'cava': P_('veins', 'membrane', '#7a5872', '#a58aa0', '#4c3448', .40, 6), 'pulm': P_('veins', 'membrane', '#a8707c', '#d0a4a4', '#6a4152', .40, 6),
    'airway': P_('airway', 'bone', '#d8ccb8', '#ece4d4', '#a89080', .45, 6), 'appendix': P_('colon', 'membrane', '#d08c7a', '#e8b8a4', '#a05248', .42, 7), 'diaphragm': P_('diaphragm', 'muscle', '#a03a30', '#c4705a', '#6a201c', .40, 5), 'bed': P_('fat', 'fat', '#e3ba78', '#f5dfae', '#c0864e', .40, 8), 'lining': P_('fat', 'membrane', '#d9a592', '#f0d2c0', '#a8685c', .40, 6), 'tendon': P_('diaphragm', 'membrane', '#e6cfbe', '#f4e6d8', '#c09a8a', .34, 5), 'bone': P_('bones', 'bone', '#e8d6bc', '#f6ecda', '#b89878', .48, 4), 'ends': P_('bones', 'membrane', '#a04a3e', '#bc6a58', '#702820', .44, 4), 'rim': P_('bones', 'membrane', '#bd6f60', '#dca28e', '#8a4038', .36, 5), 'mesentery': P_('gut', 'fat', '#dfb48c', '#f2dcb8', '#b8745a', .42, 10), 'cage': P_('bones', 'membrane', '#dcc0a4', '#f2e4d0', '#a06a58', .44, 5), 'art': P_('vessels', 'membrane', '#b2453a', '#d07060', '#8a2c28', .40, 3), 'vein': P_('veins', 'membrane', '#7c4a5c', '#a07080', '#553040', .40, 3), 'thymus': P_('fat', 'fat', '#e2b566', '#f4dc9c', '#b8763c', .44, 8), 'cardiac': P_('fat', 'fat', '#dcb06a', '#f0d8a0', '#b47444', .42, 8), 'omentum': P_('fat', 'fat', '#e6bf76', '#f7e5b2', '#ca904c', .34, 9)}
OTHER = {'bed': 'lining', 'diaphragm': 'tendon', 'cage': 'bone', 'ends': 'bone'}   # (parts of two kinds)
def paint_of(n): return PAINT[next(k for k in sorted(PAINT, key=len, reverse=True) if n.startswith(k))]
# how many triangles each part may keep: finest (a page), (a headset)
SHARE = {'lung': (10400, 3400), 'liver': (9000, 3000), 'gall': (1500, 600), 'spleen': (2600, 700), 'pancreas': (3600, 900), 'kidney': (2600, 700), 'bladder': (1600, 500), 'duo': (3200, 900), 'colon': (17000, 6000), 'gut': (37000, 12500), 'uterus': (1800, 600), 'tubes': (1200, 400), 'ovaries': (700, 240), 'prostate': (1400, 460), 'stomach': (9000, 2600), 'gullet': (1000, 340), 'aorta': (3400, 1000), 'cava': (3000, 900), 'pulm': (1800, 500), 'airway': (3600, 1000), 'appendix': (700, 220), 'falx': (2400, 1000), 'cord': (900, 400), 'cage': (3200, 900), 'rim': (6000, 1500), 'mesentery': (7000, 1500), 'ends': (8000, 2600), 'diaphragm': (7000, 2400), 'bed': (11000, 4500), 'thymus': (2600, 900), 'omentum': (3600, 1300), 'omentum_apron': (7600, 2300), 'art': (7000, 1700), 'vein': (6000, 1500), 'tags': (4600, 1700), 'cardiac': (2600, 900)}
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
    turn = np.unwrap(np.arctan2((e2 * back).sum(1), (e1 * back).sum(1))); turn = ndi.gaussian_filter1d(turn, 28, mode='nearest')   # (evened along it: where it runs towards the root this would spin, and the vessels with it)
    def at(P, i): v = P - C[i, :3]; t = np.arctan2((v * e2[i]).sum(1), (v * e1[i]).sum(1)); b = turn[i]; return i / span, ((t - b) / (2 * np.pi)) % 1
    u, v = at(m.pos, i); T = m.idx; P, N_, U, V, src = [m.pos], [m.nrm], [u], [v], [np.arange(len(u))]; r = i[T]; ref = np.median(r, axis=1).astype(int); bad = np.abs(r - ref[:, None]).max(1) > 30; w = bad | (np.ptp(v[T], axis=1) > .5); W = np.where(w)[0]
    if len(W):
        c = T[W].ravel(); q = np.repeat(ref[W], 3); X = m.pos[c]; k = np.arange(-30, 31); cand = np.clip(q[:, None] + k, 0, len(C) - 1); j = np.argmin(((C[cand, :3] - X[:, None]) ** 2).sum(2), 1); j = cand[np.arange(len(c)), j]; j = np.where(bad[W].repeat(3), j, i[c]); uu, vv = at(X, j); vv = vv.reshape(-1, 3); vv = np.where((np.ptp(vv, axis=1) > .5)[:, None] & (vv < .5), vv + 1, vv).ravel()
        n0 = len(m.pos); P.append(X); N_.append(m.nrm[c]); U.append(uu); V.append(vv); src.append(c); T = T.copy(); T[W] = n0 + np.arange(len(c)).reshape(-1, 3)
    o = Mesh(np.concatenate(P), T, np.concatenate(N_)); o.src = np.concatenate(src); o.at = {q: a[o.src] for q, a in m.at.items()}; o.at['uv'] = np.column_stack([np.concatenate(U) / many, np.concatenate(V) / 2]).astype(F); o.at['along'] = (np.concatenate(U) * span).astype(F); return tidy(o)

def tint(m, name, no, s):
    """Its colour at every corner: three sizes of mottling, what lies deep redder and darker, what stands out paler; and what is this organ's own."""
    q = paint_of(name); c, p, d = lin(q['c']), lin(q['p']), lin(q['d']); X = m.pos.astype(F); n = lambda f, o, k=2: no.fbm(X / f + o, 1.0, k); a, b, e = n(46, 3), n(17, 9), n(7, 21); g = .55 * a + .45 * b + .25 * e; r = np.full(len(X), q['rough'], F)
    if name.startswith('lung'): low = smoothstep(20, -60, X[:, 2]) * .5; g = .60 * a + .5 * b + .2 * e - low; grey = lin('#8a7f88'); k = np.clip(b * 1.3 + a * .8 - .25, 0, .7)
    elif name == 'liver': g = .95 * no.fbm(X / 74 + 3, 1.0, 2) + .30 * b + .06 * e
    elif name == 'gut': t = m.at['along']; g = 1.5 * no.fbm(np.column_stack([t / 120, 0 * t, 0 * t]).astype(F), 1.0, 3) + .35 * b + .2 * e
    elif name == 'colon': g = .5 * a + .45 * b + .2 * e - .25
    elif name == 'bed': g = .5 * a + .5 * b + .35 * e
    col = np.where(g[:, None] > 0, c + (p - c) * np.clip(g, 0, 1)[:, None], c + (d - c) * np.clip(-g, 0, 1)[:, None])
    if name == 'colon': t = m.at['band'][:, None] * (.62 + .25 * e[:, None]); col = col + (lin('#f0dcc8') - col) * t
    if name.startswith('lung'): col = col + (grey - col) * (k * .12)[:, None]
    if name == 'bed':   # (pink lining between the fat)
        f = ndi.map_coordinates(s.fatty, ((X[:, :2] - [s.F2.x[0], s.F2.y[0]]) / H).T, order=1, mode='nearest'); m.other = 1 - f - .2 * b; pk = PAINT['lining']; g2 = .6 * a + .5 * b + .3 * e; c2, p2, d2 = lin(pk['c']), lin(pk['p']), lin(pk['d']); pink = np.where(g2[:, None] > 0, c2 + (p2 - c2) * np.clip(g2, 0, 1)[:, None], c2 + (d2 - c2) * np.clip(-g2, 0, 1)[:, None]); f = smoothstep(.30, .62, f + .22 * b)[:, None]; col = pink + (col - pink) * f
    if name in ('omentum', 'omentum_apron', 'bed', 'tags'):   # (from cream to deep butter, in fields; pink where it is thin)
        t = np.clip(n(38, 80) * 1.6, -1, 1); col = col * (1 + np.clip(t, 0, 1)[:, None] * (np.array([.96, .80, .52]) - 1)) + (lin('#f3e6d0') - col) * (np.clip(-t, 0, 1) * .26)[:, None]
    if name in ('pulm', 'aorta'):   # (where a great vessel leaves the heart it has the colour of what the measured heart has of it)
        import organs_chest as CH_; q = CH_.roots(s.k, name); t = smoothstep(40, 14, np.linalg.norm(X - q[0, :3], axis=1)) * (.85 if name == 'pulm' else .4); col = col + (lin('#dcae9e') * (1 + .12 * e[:, None]) - col) * t[:, None]
    if name.startswith('omentum'): col = col * (1 - .30 * np.clip(.5 - e, 0, 1)[:, None] * [.25, .6, .9])
    if name in ('cage', 'ends'): col = cage_colour(m, s, no, col, name == 'ends')
    if name == 'diaphragm':   # (tendon, white and shining, over the height; its flesh in bundles below)
        t = smoothstep(64, 40, np.abs(X[:, 0] - s.I[:, 0].mean() - 6) + 9 * b + 4 * e) * smoothstep(-3, -20, X[:, 2] - np.interp(X[:, 0], s.crest[0], s.crest[2]) + 4 * b); col = col * (1 + .16 * np.sin(np.arctan2(X[:, 0] - s.I[:, 0].mean(), X[:, 2] - X[:, 2].min() + 30) * 46 + 1.5 * b) * (1 - t))[:, None]; col = col + (lin('#e6cfbe') - col) * (t * .80)[:, None]; m.other = t
    if name == 'stomach': t = np.clip(.5 + 1.2 * n(30, 40), 0, 1) * .35; col = col + (lin('#c4685c') - col) * t[:, None]
    if name == 'liver':   # (broad quiet fields, browner and paler; where the way goes down it keeps the colour the way takes over)
        away = smoothstep(30, 75, np.linalg.norm(X - back(s.k, np.array([FIT[s.k]['site']['liver']['at']]) * 1000), axis=1)); t = np.clip(n(60, 70) * 1.4, 0, 1) * (.25 + .32 * away); col = col + (lin('#643437') - col) * t[:, None]; t = np.clip(n(36, 95) * 1.3, 0, 1) * .34 * away; col = col + (lin('#96583e') - col) * t[:, None]
    m.set(col=col, rough=np.clip(r + .10 * e, .2, .9)); return m

def cage_colour(m, s, no, col, rim=False):
    """Bone where a rib runs, gristle bluish white, flesh between; """
    X = m.pos.astype(F); all_ = tuple(slice(0, n) for n in s.L.n); r, g = s.L.grid(all_, s.rib)(X), s.L.grid(all_, s.gristle)(X); q = np.minimum(r, g); f = .5 * no.fbm(X / 9, 1.0, 2) + .5 * no.fbm(X / 3.5, 1.0, 2); flesh = lin('#a04a3e') * (1 + .35 * f[:, None]); bone = lin('#e8d6bc') * (1 + .10 * f[:, None]); c = flesh + (bone - flesh) * smoothstep(2.2, .4, q)[:, None]; c = c + (lin('#b4bfbe') * (1 + .10 * f[:, None]) - c) * (smoothstep(.5, -.5, g) * (g < r))[:, None]; mar = lin('#b4604a') * (1 + .45 * f[:, None]); inn = smoothstep(-1.0, -2.0, r)[:, None]; m.other = (q < .8).astype(F) * 0; c = c + (mar - c) * inn; film = lin('#a8604f') * (1 + .16 * f[:, None])
    return c + (film * (.92 if rim else 1.0) - c) * (.88 if rim else .66)   # (over all of it the wet skin that lines the chest: the ribs show through it, paler; at the wall hardly: there the wall itself shows them sawn through)

def rim_colour(m, col):
    """Wet dark pink flesh in the chest, a rib under it paler; in the belly the lining's own lighter pink."""
    low = m.at['belly'][:, None]; col = col + (col * np.array([1.24, 1.30, 1.28]) - col) * low; t = m.at['near'][:, None] * (1 - low); m.at['col'] = np.clip(col * (1 - .62 * t) + lin('#e0bfa8') * .62 * t, 0, 1).astype(F)
def by_colour(m, tris):
    """Fewer triangles that keep where one colour meets another."""
    i = m.idx.astype(np.uint32).ravel(); o = np.zeros_like(i); a = np.column_stack([m.nrm, np.sqrt(np.clip(m.at['col'], 0, 1))]).astype(F); n = simplify_attr(o, i, m.pos, a, [.4, .4, .4, 2.0, 2.0, 2.0], int(tris) * 3, .05); return tidy(Mesh(m.pos, o[:n].reshape(-1, 3).astype(np.int64), m.nrm, **m.at))

def heart_of(k):
    """The measured heart (packages/muscle) in this body: fewer points, how each moves in a beat."""
    from organs_heart import measured, placed
    P, T, uv, b, q, I, meta = measured(); M, t = placed(k); keep = (P[T][:, :, 2] < 116).any(1); P[:, 2] = np.minimum(P[:, 2], 116); m = Mesh(P.astype(F), T[keep]); tw = np.radians(q[:, 3:4]); m.at = {'uv': uv.astype(F), 'sq': (q[:, :3] + np.column_stack([-P[:, 1:2] * tw, P[:, :1] * tw, 0 * tw])).astype(F), 'atr': q[:, 4:7].astype(F)}
    # (what is left of aorta and lung trunk above their roots goes: the great vessels' own tubes lie round it, organs_chest.py's `roots`)
    from organs_way import along
    import organs_chest as CH_
    Q = (P @ M.T + t)[m.idx]; gone = np.zeros(len(m.idx), bool)
    for n_ in CH_.ROOTS: c = along(CH_.roots(k, n_), 1.0); d_, i_ = cKDTree(c[:, :3]).query(Q.reshape(-1, 3)); gone |= ((d_ < c[i_, 3] + 2.0 + np.clip((i_ - 16) * .6, 0, 6)) & (i_ > 13)).reshape(-1, 3).all(1)
    m.idx = m.idx[~gone]
    # (corners that share a place but not a picture: one normal)
    _, inv = np.unique(np.round(P, 2), axis=0, return_inverse=True); inv = inv.ravel(); N_ = np.zeros((inv.max() + 1, 3)); fn = np.cross(P[m.idx[:, 1]] - P[m.idx[:, 0]], P[m.idx[:, 2]] - P[m.idx[:, 0]]); [np.add.at(N_, inv[m.idx[:, j]], fn) for j in range(3)]; m.nrm = norm(N_)[inv].astype(F); m = tidy(m)
    o = m.moved(M / np.linalg.norm(M[:, 0]), t, np.linalg.norm(M[:, 0])); o.at['sq'] = (m.at['sq'] @ M.T).astype(F); o.at['atr'] = (m.at['atr'] @ M.T).astype(F); return o, I

def fewer(m, tris):
    """Another, coarser list of triangles over the same corners."""
    i = m.idx.astype(np.uint32).ravel(); o = np.zeros_like(i); at = np.column_stack([m.nrm, m.at['kind'][:, :1] * 4, np.sqrt(np.clip(m.at['col'], 0, 1))]).astype(F) if 'kind' in m.at else m.nrm; n = simplify_attr(o, i, m.pos, at, [.3, .3, .3, 1.0, .7, .7, .7][:at.shape[1]], int(tris) * 3, .08); return o[:n].reshape(-1, 3).astype(np.int64)

def thinned(M, own, tris):
    """The coarser list for the whole trunk; own: parts that keep a number of their own (thinned with all the rest the fat got next to nothing, and looked cut out of paper)."""
    part = M.at['kind'][:, 1].round().astype(int)[M.idx[:, 0]]; L = []
    for i, n in [*own.items(), (-1, None)]: m = Mesh(M.pos, M.idx[part == i if n else ~np.isin(part, list(own))], M.nrm, **M.at); L.append(fewer(m, share_of(n)[1] if n else tris)); print('coarser', n or 'all else', len(m.idx), '->', len(L[-1]), flush=True)
    return np.concatenate(L)

def seen(m, T, sc, s, ok):
    """Which triangles an eye in front meets (up to 65 degrees round); ok: those one knows already."""
    a, b, c = (m.pos[T[:, i]] for i in range(3)); n = norm(np.cross(b - a, c - a)); ok = ok.copy(); r = rng(3)
    for az in (0, -14, 14, -28, 28, -42, 42, -56, 56, -66, 66):
        for el in (-18, 0, 20):
            z, e = np.radians(az), np.radians(el); D = np.array([np.sin(z) * np.cos(e), np.sin(e), np.cos(z) * np.cos(e)], F); t = np.where(~ok & (n @ D > -.02))[0]; w = r.dirichlet((1, 1, 1), len(t)); o = a[t] * w[:, :1] + b[t] * w[:, 1:2] + c[t] * w[:, 2:]; ok[t] = ~sc.hit((o + n[t] * .15 + D * .15).astype(F), np.broadcast_to(D, o.shape).copy(), 1e6)
    v = np.zeros(len(m.pos), bool); v[T[ok]] = True; return ok | v[T].any(1)
def drawn_aside(m, he):
    """Lungs and fat as they lie while one goes to the heart (uAside in sets/organs.js): drawn a finger or two away from it."""
    k = m.at['kind']; on = np.isin(k[:, 0].round(), [KEYS.index('lungs'), KEYS.index('fat')]); c = ((he.pos.min(0) + he.pos.max(0)) / 2)[:2]; q = m.pos[:, :2] - c; l = np.linalg.norm(q, axis=1); P = m.pos.copy(); P[:, :2] += q * (on * 20 * k[:, 2] / 255 * np.exp(-(l / 78) ** 2) / np.maximum(l, 8))[:, None]; return Mesh(P, m.idx, m.nrm)
def nearer(m, T, n=192):
    """A list of triangles in stretches of n, the ones in front before those behind: what is hidden is then never worked out (a headset pays for every place drawn twice)."""
    k = np.arange(len(T)) // n; z = np.bincount(k, m.pos[T].mean(1)[:, 2]) / np.bincount(k); return T[np.argsort(-z[k], kind='stable')]
def seen_first(m, T, wall, s, everything, he=None):
    """The triangles one sees from in front before the others: (triangles, how many). With he (the heart) those too that one sees once the lungs are drawn aside from it."""
    ok = seen(m, T, Scene(everything + [wall]), s, np.zeros(len(T), bool)); a = int(ok.sum())
    if he is not None: q = drawn_aside(m, he); ok = seen(q, T, Scene([q, he, wall]), s, ok); print('seen in front', a, 'and with the lungs drawn aside', int(ok.sum()), flush=True)
    return np.concatenate([nearer(m, T[ok]), T[~ok]]), int(ok.sum())
# what one sees besides when an organ has come forward out of its place: these by themselves, all the others (small and deep) together
OUT = (('lungs',), ('stomach',), ('gut',), ('colon',), ('spleen', 'pancreas', 'kidneys', 'bladder', 'uterus', 'ovaries', 'prostate'))
def seen_behind(o):
    """The coarse list again: what one sees from in front, then, a stretch for each of OUT (o['out']: where it begins, how many), what one sees besides when that organ is away, then the rest. One triangle may stand in two stretches."""
    M, T, n = o['M'], o['coarse'], o['nc']; key = M.at['kind'][:, 0].round().astype(int)[M.idx[:, 0]]; front = np.arange(len(T)) < n; L = [T[:n]]; at = n; rest = ~front; o['out'] = {}
    for g in OUT:
        k = [KEYS.index(a) for a in g]; more = seen(M, T, Scene([Mesh(M.pos, M.idx[~np.isin(key, k)], M.nrm), o['he'], o['skin']]), None, front) & ~front; L.append(T[more]); o['out'][g[0]] = [at * 3, int(more.sum()) * 3]; at += int(more.sum()); rest &= ~more
    o['coarse'] = np.concatenate(L + [T[rest]]); print('one sees besides', {a: b[1] // 3 for a, b in o['out'].items()}, 'of', len(T), 'front', n, flush=True)

def dense(m, d=.7):
    """Places strewn over a skin's own triangles, and which way it faces there."""
    if hasattr(m, 'strewn'): return m.strewn
    V, T = m.pos, m.idx; a, b, c = V[T[:, 0]], V[T[:, 1]], V[T[:, 2]]; x = np.cross(b - a, c - a); A = np.linalg.norm(x, axis=1); g = rng(1); n = np.maximum((A / 2 / d ** 2 + g.random(len(A))).astype(int), 1); i = np.repeat(np.arange(len(T)), n); q = np.sqrt(g.random(len(i)))[:, None]; v = g.random(len(i))[:, None]; m.strewn = ((a[i] * (1 - q) + b[i] * q * (1 - v) + c[i] * q * v).astype(F), (x / np.maximum(A, 1e-9)[:, None])[i].astype(F)); return m.strewn
def laid(lines, on):
    """Vessels laid on the skins as they are drawn (thinned, their flat faces a little off the shape): each place at the nearest one of the skin, up by a part of the vessel's half width, its ends dipping under."""
    t = {w: (*dense(m), cKDTree(dense(m)[0])) for w, m in on.items()}; out = []
    for p, r, kind, who in lines:
        P, N_, tr = t[who]; d, i = tr.query(p, workers=3); n = N_[i]; end = np.clip(np.minimum(np.arange(len(p)), np.arange(len(p))[::-1]) / 3.0, 0, 1); q = P[i] + n * (r * (.45 - 1.1 * (1 - end)))[:, None]; near = np.where(d < 5, 1.0, 0.0)[:, None]; q = q * near + p * (1 - near); out.append((np.column_stack([ndi.gaussian_filter1d(q[:, a], .7, mode='nearest') for a in range(3)]).astype(F), r, kind, who))
    return out
def round_(m):
    """A vessel's light the same all round it (its under side lies in the skin and would be black: from corner to corner that makes beads)."""
    if hasattr(m, 'host'):
        for a in ('ao', 'key', 'thin'): v = m.at[a].reshape(-1, 5); m.at[a] = np.repeat(np.quantile(v, .8, axis=1), 5).astype(F)
def overlaid(m):
    """What a modelled part brings along: another colour laid over its own (dye), and how far it has faded, which sets/organs.js takes from uv's second number (the bowel alone uses uv for its picture)."""
    if 'dye' in m.at: q = m.at.pop('dye'); m.at['col'] = (m.at['col'] * (1 - q[:, 3:]) + q[:, :3] * q[:, 3:] * (m.at['col'] / np.maximum(m.at['col'].mean(0), 1e-3)) ** .5).astype(F)
    if 'gone' in m.at: g = m.at.pop('gone'); m.set(uv=np.column_stack([0 * g, g]).astype(F))
def body(k):
    s = S.shape(k); no = Noise(61); ms = []; GUT = s.cl['gut']; span = 72.0; many = np.ceil(len(GUT) / span) + 1
    names = [n for n in s.O if n not in ('heart',) and s.O[n][1].min() < 0]
    for n in names:
        b, d = s.O[n]; m = skinned(s, n, S.folded(s, b, d) if n == 'stomach' else d, b, 160000 if n == 'cage' else share_of(n)[0] // 2)
        if m is None: continue
        if n == 'gut': m = round_the_bowel(m, GUT, span, many, (-10, 985, 0) if s.w else (4, 1120, -40))
        if n == 'colon': C = s.cl['colon']; e1, e2 = S.turned(C); _, i = cKDTree(C[:, :3]).query(m.pos); v = m.pos - C[i, :3]; th = np.arctan2((v * e2[i]).sum(1), (v * e1[i]).sum(1)) - S.front_angle(C, e1, e2)[i]; m.set(band=np.exp(-(np.sin(1.5 * th) / .27) ** 4))
        if n == 'cage': tint(m, n, no, s); m = by_colour(m, share_of(n)[0] // 2)
        ms.append((n, m))
    for n, Z, keep in [('bed', s.bed, (s.inside < 7) & (s.F2.Y < np.interp(s.F2.X, s.crest[0], s.crest[1]) + 3))]: m = pieces(drape(s, Z, keep), 300); ms.append((n, simplify(m, share_of(n)[0] // 2)))
    # (what lines chest and belly from within, from the wall's inner edge back into the depth: the one sheet `rim`)
    ms.append(('rim', S.CH.rim(s))); M_ = dict(ms); s.lines = laid(S.strands(s), {'stomach': M_['stomach'], **({'fat': M_['omentum_apron']} if 'omentum_apron' in M_ else {})})
    fa, cord = S.falx(s); ms += [('falx', fa), ('cord', cord)]
    for kind in ('art', 'vein'):
        for who in ('stomach', 'fat'):
            q = [tube(e[:, :3], e[:, 3], sides=5, caps=False) for p, r, a, b in s.lines if a == kind and b == who and len(p) > 4 and np.mean(r) > .34 for e in [along(np.column_stack([p, r]), 2.1)]]
            if q: m = join(q); m.host = who; ms.append((kind, m))
    he, pics = heart_of(k); he = simplify_kept(he, 14000)
    skin = Mesh(*(lambda v, f: ((v * 3.0 + s.own.lo), f))(*measure.marching_cubes(s.own.g, 0)[:2])); q = skin.pos[skin.idx].mean(1); hole = (S.poly(q[:, 0], q[:, 1], s.cut[:, :2]) < 0) & (q[:, 2] > -30); skin.idx = skin.idx[~hole]; skin = tidy(skin)
    every = [m for _, m in ms] + [he]; sc = Scene(every + [skin]); alone = {}
    for n, m in ms + [('heart', he)]:
        if n != 'heart': tint(m, n, no, s); overlaid(m)
        bake(m, sc, SOFTBOX, rays=64 if not FAST else 24, reach=55, soft=.14, thick=paint_of(n)['thin'] if n != 'heart' else 5, eps=.35, key_rays=16); [even(m, a, 1) for a in ('ao', 'key', 'thin')]; round_(m)
        o = m.at['ao'].copy(); key = m.at['key'].copy(); th = m.at['thin'].copy(); bake(m, Scene([m]), SOFTBOX, rays=24, reach=40, eps=.35, key_rays=4); round_(m); m.at['own'] = m.at['ao']; m.at['ao'], m.at['key'], m.at['thin'] = o, key, th
    for host in ('omentum_apron', 'bed', 'stomach'):
        L_ = [np.column_stack([p, r]) for p, r, a, b in s.lines if b == ('stomach' if host == 'stomach' else 'fat')]
        for n, m in ms:
            if n == host and L_: q = np.concatenate(L_); d, i = cKDTree(q[:, :3]).query(m.pos, workers=3); t = np.exp(-(d / (1.6 + 1.6 * q[i, 3])) ** 2) * .55; m.at['col'] = (m.at['col'] * (1 - t[:, None]) + lin('#a8503e') * t[:, None]).astype(F)
    for n, m in ms:
        if n == 'rim': rim_colour(m, m.at['col'])
        if getattr(m, 'host', '') == 'fat': t = .25; m.at['col'] = (m.at['col'] * (1 - t) + lin('#c98868') * t).astype(F)
        elif getattr(m, 'host', '') == 'stomach': t = .38; m.at['col'] = (m.at['col'] * (1 - t) + lin('#c9786a') * t).astype(F)
    say('baked')
    N_ = list(PAINT); parts = []; info = {}; free = lambda P: smoothstep(2, 42, -ndi.map_coordinates(s.out, ((P[:, :2] - [s.F2.x[0], s.F2.y[0]]) / H).T, order=1, mode='nearest')) * 255
    for n, m in ms: j = max((i for i, a in enumerate(N_) if n.startswith(a)), key=lambda i: len(N_[i])); q = PAINT[N_[j]]; m.set(kind=np.column_stack([np.full(len(m.pos), KEYS.index(m.host) if hasattr(m, 'host') else q['k']), (np.where(m.other > .5, N_.index(OTHER[n]), j) if n in OTHER else np.full(len(m.pos), j)), free(m.pos), m.at['own'] * 255])); m.at.setdefault('uv', np.zeros((len(m.pos), 2), F)); parts.append(Mesh(m.pos, m.idx, m.nrm, **{a: m.at[a] for a in ('col', 'rough', 'ao', 'key', 'thin', 'kind', 'uv')}))
    for n, m in [q for q in ms if not hasattr(q[1], 'host')] + [('heart', he)]: K_ = KEYS[paint_of(n)['k']] if n != 'heart' else 'heart'; info.setdefault(K_, []).append(m.pos)
    M = join(parts); M = cache_order(M); coarse = thinned(M, {N_.index(n.split('_')[0]): n for n, _ in ms if n in ('tags', 'omentum', 'omentum_apron')}, sum(share_of(n)[1] for n, _ in ms if n not in ('tags', 'omentum', 'omentum_apron'))); fine, nf = seen_first(M, M.idx, skin, s, every, he); coarse, nc = seen_first(M, coarse, skin, s, every); M.idx = fine
    he = cache_order(he); hc = fewer(he, 8000); hf, h0 = seen_first(he, he.idx, skin, s, every); he.idx = hf; hc, h1 = seen_first(he, hc, skin, s, every)
    q = M.pos; ij = ((q[:, :2] - [s.F2.x[0], s.F2.y[0]]) / H).T; o_, w_ = (ndi.map_coordinates(a, ij, order=1, mode='nearest') for a in (s.out, s.wallz)); bad = (o_ > .5) & (q[:, 2] > w_); far = s.own(q) > -3; ps = M.at['kind'][:, 0].round()
    say('beyond the wall', {KEYS[int(p)]: [int((bad & (ps == p)).sum()), int((far & (ps == p)).sum())] for p in np.unique(ps[bad | far])})
    say(k, 'triangles', len(M.idx), 'front', nf, 'coarse', len(coarse), 'front', nc, 'heart', len(he.idx), h0, len(hc), h1, 'corners', len(M.pos), len(he.pos))
    return dict(M=M, coarse=coarse, nf=nf, nc=nc, he=he, hc=hc, h0=h0, h1=h1, info=info, many=many, pics=pics, skin=skin, cut=s.cut, lid=lid(s, k))

def lid(s, k):   # how high the midriff stands, whole mm, over a net of places (x to the left, z to the front; in front of its cut edge: that edge): what is laid over it (the heart's bag) ends there, sets/organs.js
    from scipy.interpolate import NearestNDInterpolator as Near
    b, d = s.O['diaphragm']; X = s.L.xyz(b); on = d < 0; n = on.shape[1]; top = n - 1 - on[:, ::-1].argmax(1); has = on.any(1); i, j = np.where(has); P = home(k, np.stack([X[i, top[i, j], j, c] for c in range(3)], 1)); x, z = np.arange(-108, 121, 6), np.arange(-30, 121, 6); G = np.stack(np.meshgrid(x, z, indexing='ij'), -1).reshape(-1, 2); q = Near(P[:, [0, 2]] * [6, 1], P[:, 1])(G * [6, 1]).reshape(len(x), len(z)); return dict(at=[-108, -30, 6], n=[len(x), len(z)], y=np.round(ndi.gaussian_filter(q, .7)).astype(int).ravel().tolist())
NOPICK = ('fat', 'muscle', 'diaphragm', 'bones', 'vessels', 'veins', 'airway')
def balls(P, n=10):
    """A dozen balls that fill an organ, to point at it by: middles and radii (mm), from its skin's corners parted into n heaps."""
    from scipy.cluster.vq import kmeans2; q = P[rng(3).permutation(len(P))[:4000]]; c, l = kmeans2(q, n, minit='++', seed=3); return [[*c[i].round(1).tolist(), round(float(np.quantile(np.linalg.norm(q[l == i] - c[i], axis=1), .8)), 1)] for i in range(n) if (l == i).sum() > 3]
def behind(k, m, of=('bladder', 'prostate'), least=1.5, soft=5.0, deep=22.0):
    """What lies low in the trunk keeps behind the front the figure shows once its cloth has come down (data/shell.bin, `_low`): her bladder stood 8 mm out through the shorts while the slit was still short, and over the edge of the full opening after. The nearer the front the more it is pressed together, from soft mm down to least."""
    d = gzip.decompress(open(os.path.join(HERE, '../../data/shell.bin'), 'rb').read()); n = struct.unpack('<I', d[4:8])[0]; h = json.loads(d[8:8 + n]); b = (8 + n + 3) // 4 * 4; g = h['meshes'][k][0]; read = lambda q, t: np.frombuffer(d, t, q[1], b + q[0]); q = g['arrays']
    P = (read(q['position'], np.uint16).reshape(-1, 3) / 65535 * np.array(g['box'][1]) + np.array(g['box'][0])) * 1000; L = read(h['arrays'][k + '_low'], np.uint16).reshape(-1, 4); P = P + np.where(L[:, 3:] > 0, L[:, :3] / 65535 * 160 - 80, 0); T = read(q['index'], np.uint32 if 'u32' in q['index'] else np.uint16).reshape(-1, 3).astype(int)
    v = m.pos; go = np.isin(m.at['kind'][:, 0].round(), [KEYS.index(a) for a in of]); lo, hi = v[go].min(0) - 12, v[go].max(0) + 12; t = P[T]; t = t[((t.max(1) > lo) & (t.min(1) < hi))[:, :2].all(1)]; N = 24; a, c = np.meshgrid(np.arange(N + 1) / N, np.arange(N + 1) / N); w = a + c < 1.001; a, c = a[w], c[w]
    p = (t[:, None, 0] * (1 - a - c)[None, :, None] + t[:, None, 1] * a[None, :, None] + t[:, None, 2] * c[None, :, None]).reshape(-1, 3); S_ = 2.0; sh = np.ceil((hi - lo)[:2] / S_).astype(int) + 1; Z = np.full(sh, -999.); ij = ((p[:, :2] - lo[:2]) / S_).round().astype(int); ok = ((ij >= 0) & (ij < sh)).all(1); np.maximum.at(Z, tuple(ij[ok].T), p[ok, 2])
    Z = np.where(Z < -900, ndi.maximum_filter(Z, 5), Z); Z = ndi.gaussian_filter(ndi.minimum_filter(Z, 3), 1.2)
    I = home(k, wall_of(k)[1]); gx, gy = np.meshgrid(lo[0] + S_ * np.arange(sh[0]), lo[1] + S_ * np.arange(sh[1]), indexing='ij'); q = np.zeros(gx.shape, bool); J = np.roll(I, -1, 0)   # (towards the wall's inner edge it goes back behind the wall: looked down on, as one does in a headset, it hung out over the rim)
    for a_, b_ in zip(I, J): c_ = (a_[1] > gy) != (b_[1] > gy); q ^= c_ & (gx < (b_[0] - a_[0]) * (gy - a_[1]) / (b_[1] - a_[1] if b_[1] != a_[1] else 1e-9) + a_[0])
    e = (ndi.distance_transform_edt(q) - ndi.distance_transform_edt(~q)) * S_; Z = Z - deep * ndi.gaussian_filter(1 - smoothstep(-2, 16, e), 1.0); front = lambda A: ndi.map_coordinates(Z, ((A[:, :2] - lo[:2]) / S_).T, order=1, mode='nearest')
    def f(A): u = np.maximum(soft - (front(A) - A[:, 2]), 0); w = soft - least; A = A.copy(); A[:, 2] -= u - w * (1 - np.exp(-u / w)); return A
    A = v[go].astype(float); o = (A[:, 2] - front(A)).max(); r = m.nrm[go]; B_ = f(A); m.pos = m.pos.copy(); m.pos[go] = B_; m.nrm = m.nrm.copy(); m.nrm[go] = norm(f(A + r * .5) - f(A - r * .5)); say(k, 'low in the trunk, before the front by %.1f mm; now %.1f' % (o, (B_[:, 2] - front(B_)).max())); return m
def settled(k, o):
    """From the frame all is made in to where fit.json has the figure's organs; each organ's middle and size there."""
    o = dict(o)
    for a in ('M', 'he'): m = o[a]; n = m.nrm if len(m.nrm) == len(m.pos) else m.pos * 0; q = Mesh(home(k, m.pos).astype(F), m.idx, norm(home(k, m.pos + n * .5) - home(k, m.pos - n * .5)).astype(F)); q.at = m.at; o[a] = behind(k, q) if a == 'M' else q
    if 'info' in o:
        o['balls'] = {a: balls(np.concatenate([home(k, p) for p in v])) for a, v in o['info'].items() if a not in NOPICK}
        q = {a: np.concatenate([home(k, p) for p in v]) for a, v in o['info'].items()}; o['where'] = {a: dict(mid=((p.min(0) + p.max(0)) / 2).round(1).tolist(), size=np.ptp(p, axis=0).round(1).tolist()) for a, p in q.items()}
    return o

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
    if '--shapes' in sys.argv: [S.shape(k) for k in who]; raise SystemExit   # (the shapes alone, kept for the next run: with the skins in one run they take 5 GB)
    for k in 'wm':
        p = f'{WORK}/body_{k}.pkl'
        if k in who and '--pack' not in sys.argv: B[k] = body(k); pickle.dump(B[k], open(p, 'wb'), 4)
        elif os.path.exists(p) and '--only' not in sys.argv: B[k] = pickle.load(open(p, 'rb'))
    if '--only' in sys.argv: raise SystemExit   # (kept: --pack writes the files)
    [seen_behind(o) for o in B.values()]; B = {k: settled(k, o) for k, o in B.items()}
    t = np.load(WORK + '/tiles.npy'); n = len(t); im = np.concatenate([np.concatenate([t[..., :3], np.repeat(t[..., 3:], 3, 3)], 2)[i] for i in range(n)], 0); b = io.BytesIO(); Image.fromarray(im).save(b, 'webp', quality=80, method=2 if '--wall' in sys.argv or FAST else 6); fine, more, late = {}, {}, {}; meshes, arrays, meta = {}, {}, {'keys': KEYS, 'paint': [dict(tile=[q['t'], 1000 / __import__('organs_tiles').SPAN[q['t']]], pale=(lin(q['p']) / np.maximum(lin(q['c']), .02)).round(3).tolist(), dark=(lin(q['d']) / np.maximum(lin(q['c']), .02)).round(3).tolist()) for q in PAINT.values()], 'names': list(PAINT)}
    pics = {}
    for k, o in B.items():
        if '--wall' in sys.argv: meshes['wall_' + k] = stand_in(o)
        U_ = lambda m: np.uint16 if len(m.pos) < 65536 else np.uint32; few = lambda m, t: cache_order(tidy(Mesh(m.pos, t, m.nrm, **m.at))); far, hf = few(o['M'], o['coarse'][:o['nc']]), few(o['he'], o['hc'][:o['h1']])
        meshes[k] = far; meshes['heart_' + k] = hf; fine[k] = o['M']; fine['heart_' + k] = o['he']; more[f'{k}_1'] = o['coarse'].ravel().astype(U_(o['M'])); more[f'heart_{k}_1'] = o['hc'].ravel().astype(U_(o['he'])); more[f'heart_{k}_2'] = fewer(o['he'], 2500).ravel().astype(U_(o['he']))
        for A_, m in ((arrays, hf), (more, o['he'])): A_[f'heart_{k}_sq'] = np.round(m.at['sq'] * 1000).astype(np.int16); A_[f'heart_{k}_at'] = np.round(m.at['atr'] * 1000).astype(np.int16)
        meta[k] = dict(wall='--wall' in sys.argv, where=o['where'], balls=o.get('balls', {}), many=o['many'], lid=o['lid'], low=round(float(home(k, o['cut'])[:, 1].min()), 1), top=round(float(home(k, o['cut'])[:, 1].max()), 1)); late[k] = dict(front=o['nf'] * 3, heart=o['h0'] * 3, far=o['nc'] * 3, out=o['out']); pics = o['pics']
    film(data_file(__file__, 'organs'), meshes=meshes, arrays=arrays, images={'tiles': b.getvalue(), 'heartCol': pics['extCol'], 'heartHgt': pics['extHgt']}, meta=meta, order=lambda m: m)
    film(data_file(__file__, 'organs_fine'), meshes=fine, arrays=more, meta=late, order=lambda m: m)   # (all of it, read once the story stands: until then the figures, closed at first, have their far front only)
