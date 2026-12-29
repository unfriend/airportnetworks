"""The chest's own parts: the cage (ribs of BodyParts3D, CC BY 4.0, joined by the flesh between them, cut open in front), the great vessels
(drawn after the atlas's, set on the measured heart), the heart's bag cut open, the diaphragm as a dome over liver and stomach."""
from organs_base import *
H = 1.5
def closed(L, m, r):
    """Cells filled where a ball of r mm does not fit in: gaps narrower than that are bridged by a hollow curve."""
    i = np.argwhere(m); q = int(r / H) + 3; a, b = np.maximum(i.min(0) - q, 0), np.minimum(i.max(0) + q + 1, m.shape); s = tuple(slice(x, y) for x, y in zip(a, b)); e = np.pad(m[s], q); e = ndi.distance_transform_edt(~e) * H <= r; e = ndi.distance_transform_edt(e) * H > r; e = e[tuple(slice(q, -q) for _ in range(3))]; return s, signed(e | m[s], H)
def lay(s, name, sl, d, off=0.0, blur=.6, kind='hard'): s.put(name, sl, ndi.gaussian_filter(d, blur) - off, kind)
def merged(s, L_, each=True, close=2.0, grow=.2):
    """Parts read onto the trunk's lattice."""
    a = np.full(s.L.n, 40.0, F)
    for q in L_:
        G = grid([q], H, 6, close, False, .4); b = s.L.box(G.lo, G.hi); a[b] = np.minimum(a[b], G(s.L.xyz(b)) - grow)
    return a

def cage(s, whole=False):
    """Ribs, spine and breastbone and the flesh between; open in front: past a plane at the armpits, below the first ribs. Its colours need how far each place lies from bone: s.rib, s.gristle."""
    w, L = s.w, s.L; bp = lambda n: [(q[0], boned(s.k, q[1]), q[2]) for q in s.B.parts(n)]
    rib, gri, spine = merged(s, bp('rib')), merged(s, bp('costal cartilage')), merged(s, bp('thoracic vertebra') + bp('sternum'), close=2.5); s.rib = np.minimum(rib, spine); s.gristle = gri
    bone = np.minimum(s.rib, gri); sl, d = closed(L, bone < 0, 38.0); X = L.xyz(sl); q = X[..., 1] - (1318 if w else 1462); d = np.maximum(d + .3, q); d = np.minimum(d, bone[sl]); d = ndi.gaussian_filter(d, .8);
    s.hollow = (sl, d)
    # the cut: just inside the wall's inner edge, so that the ribs' ends frame the opening
    zc = np.full((2, L.n[1]), np.nan); full = np.full(L.n, 60.0, F); full[sl] = d; ys = L.lo[1] + np.arange(L.n[1]) * H; xs = L.lo[0] + np.arange(L.n[0]) * H; mx = s.I[:, 0].mean()
    for j, y in enumerate(ys):
        for i in (0, 1):
            q = s.I[(s.I[:, 0] < mx) == (i == 0)]; q = q[np.argsort(q[:, 1])]; x = np.interp(y, q[:, 1], q[:, 0]) + (7 if i == 0 else -7); m = np.where(full[int(round((x - L.lo[0]) / H)), j] < 0)[0]
            if len(m) and (1168 if w else 1308) < y < (1285 if w else 1435): zc[i, j] = L.lo[2] + m[-1] * H
    zc = np.stack([ndi.gaussian_filter1d(np.interp(ys, ys[np.isfinite(r)], r[np.isfinite(r)]), 10) for r in zc]); say('the ribs are cut at z', zc[:, ::40].round().tolist())
    side = [(lambda q: q[np.argsort(q[:, 1])])(s.I[(s.I[:, 0] < mx) == (i == 0)]) for i in (0, 1)]
    def cutz(x, y):   # (tilted to the middle, more nearly across the ribs)
        a, b = (np.interp(y, ys, zc[i]) + .55 * np.clip((1 if i else -1) * (x - np.interp(y, side[i][:, 1], side[i][:, 0])), -45, 25) for i in (0, 1)); return a + (b - a) * smoothstep(-20, 20, x - mx)
    s.cutz = cutz
    if not whole: d = np.maximum(d, X[..., 2] - s.cutz(X[..., 0], X[..., 1])); d = np.maximum(d, np.minimum(-(s.out[sl[0], sl[1]][..., None] + 15.0), X[..., 2] - s.cutz(X[..., 0], X[..., 1]) + 46.0))   # (a rib's end stands only along the wall: none in the middle of the opening)
    s.put('cage', sl, d, 'hard')

def rim(s):
    """The wet skin that lines the chest, drawn over the cut edge of the cage from the wall's inner edge inwards and round its lip: ribs show through it as soft paler bars. A strip as wide as the cage's cut shows there. near: how near a rib lies."""
    from organs_shape import front_of
    n = 560; e = lambda a: np.column_stack([np.interp(np.arange(n) * len(a) / n, np.arange(len(a) + 1), np.r_[a[:, i], a[0, i]]) for i in range(3)]); L, I, C = s.L, e(s.I), e(s.C); d_ = norm((I - C) * [1, 1, 0])[:, :2]; d_ = norm(ndi.gaussian_filter1d(d_, 4, axis=0, mode='wrap')); ds = np.linalg.norm(np.diff(I[:, :2], axis=0, append=I[:1, :2]), axis=1).mean(); mm = lambda a: max(int(round(a / ds)), 1)
    Zc = front_of(L, s.union(['cage'], 9.0)); at = lambda M, P: ndi.map_coordinates(M, ((P - L.lo[:2]) / H).reshape(-1, 2).T, order=0, mode='nearest').reshape(P.shape[:-1]); ts = np.arange(0, 27, 1.0); P = I[:, None, :2] + d_[:, None] * ts[None, :, None]; z = at(Zc, P); on = z > s.cutz(P[..., 0], P[..., 1]) - 7; W = np.where(on.any(1), len(ts) - 1 - np.argmax(on[:, ::-1], 1), 0).astype(float); say('rim: the cage stands in the opening by', W[::35].round().tolist())
    W = np.where(W > 0, W + 1.4, 0); W = ndi.gaussian_filter1d(ndi.maximum_filter1d(W, 2 * mm(6) + 1, mode='wrap'), mm(5), mode='wrap')
    def row(f, up): t = np.clip(W * f, 0, 26); w = (np.abs(ts[None] - t[:, None]) < 3.0) & on; q = np.where(w, z, -900).max(1); q = ndi.maximum_filter1d(q, 2 * mm(4) + 1, mode='wrap'); g = np.tile(q > -800, 3); q = np.interp(np.arange(-n, 2 * n), np.where(g)[0] - n, np.tile(q, 3)[g])[n:2 * n]; q = ndi.gaussian_filter1d(q, mm(3), mode='wrap'); return t, np.minimum(q + up, I[:, 2] - .3 - .12 * t)
    R = [(np.zeros(n) - .3, I[:, 2] - .2)] + [row(f, u) for f, u in ((.10, .9), (.30, 1.2), (.52, 1.3), (.74, 1.2), (.90, .6))]; t, q = R[-1]; R += [(W + .8, q - 1.6), (W + 1.5, q - 4.5), (W + 1.4, q - 10), (W + .2, q - 20), (W - 2, q - 38)]
    V = np.stack([np.column_stack([I[:, :2] + d_ * t[:, None], z_]) for t, z_ in R]); rib = L.grid(tuple(slice(0, m) for m in L.n), np.minimum(s.rib, s.gristle)); r = np.stack([rib(v.astype(F)) for v in V]); V[1:7, :, 2] += 1.3 * smoothstep(4.0, -.5, r[1:7]) - .5; keep = W > 1.0; T = []
    for a in range(len(R) - 1): i = np.arange(n); j = (i + 1) % n; k = keep[i] & keep[j]; i, j = i[k], j[k]; T.append(np.concatenate([np.column_stack([a * n + i, a * n + j, (a + 1) * n + i]), np.column_stack([a * n + j, (a + 1) * n + j, (a + 1) * n + i])]))
    T = np.concatenate(T); V = V.reshape(-1, 3).astype(F); v = V[T]; up = np.cross(v[:, 1] - v[:, 0], v[:, 2] - v[:, 0])[(T.min(1) >= n) & (T.max(1) < 5 * n), 2].mean(); m = Mesh(V, T if up > 0 else T[:, ::-1]); m.set(near=smoothstep(4.0, .0, r.ravel()).astype(F)); return tidy(m)

ROOTS = dict(aorta=[(-19, 1250, 33, 12), (-22, 1260, 37, 17), (-23.5, 1271, 40, 17.4), (-23, 1284, 41, 16)], pulm=[(-2, 1266, 35, 12), (1, 1275, 37, 16), (5, 1286, 36.5, 16.5), (11, 1296, 32, 15.8)])
def roots(k, n):
    """Where the aorta (n: aorta) and the lungs' trunk (pulm) leave the measured heart, in this body: rows x y z half-width. They lie round what the heart has of them itself (organs.py's `heart_of` takes that away), so they move with it."""
    from organs_heart import placed
    (A, a), (B, b) = placed('w'), placed(k); q = np.array(ROOTS[n], float); return np.column_stack([(q[:, :3] - a) @ np.linalg.inv(A).T @ B.T + b, q[:, 3] * np.linalg.norm(B[:, 0]) / np.linalg.norm(A[:, 0])])
def great(s):
    """Aorta, trunk of the lungs, hollow veins and what branches off, as tubes; rows x y z half-width. Aorta and lung trunk come out of the measured heart's own: each lies round the stump of it there (`roots`), so that no torn edge shows."""
    up = (lambda p: p) if s.w else (lambda p: [p[0] + np.interp(p[1], [1285, 1325], [-9, -3]), p[1] + np.interp(p[1], [1285, 1325], [148, 142]), p[2] + np.interp(p[1], [1285, 1325], [23, 6]), p[3] * 1.08])
    T_ = {'aorta': [[*ROOTS['aorta'], (-17, 1298, 37, 14.5), (-7, 1309, 29, 14), (6, 1314, 14, 13.5), (18, 1311, -8, 13), (25, 1298, -28, 12.5), (26, 1262, -42, 12), (25, 1200, -46, 11.5)],
                    [(-9, 1311, 28, 7.5), (-17, 1326, 27, 6.8), (-25, 1342, 24, 6.4), (-30, 1362, 20, 6)], [(3, 1318, 17, 5), (5, 1334, 16, 4.4), (7, 1362, 16, 4)], [(14, 1316, 2, 6), (19, 1334, 0, 5.2), (25, 1362, 0, 5)]],
          'pulm': [[*ROOTS['pulm'], (17, 1302, 22, 14), (25, 1303, 9, 12.5), (38, 1298, -6, 11), (56, 1290, -16, 9.5), (70, 1282, -20, 8)], [(18, 1298, 14, 11), (0, 1291, 4, 11), (-26, 1284, 0, 10.5), (-46, 1278, -6, 9), (-62, 1270, -12, 7.5)]],
          'cava': [[(-31, 1240, 10, 11), (-36, 1262, 13, 11), (-35, 1285, 19, 10.5), (-34, 1306, 22, 10), (-39, 1324, 22, 8.5), (-47, 1346, 20, 8)], [(-34, 1306, 24, 8), (-20, 1314, 38, 7.4), (0, 1320, 43, 7.4), (22, 1328, 38, 7.6), (42, 1342, 28, 8)]]}
    no = Noise(77)
    from organs_way import along
    for n, L_ in T_.items():
        L_ = [np.array([up(p) for p in q], float) for q in L_]
        if n in ROOTS: L_[0][:len(ROOTS[n])] = roots(s.k, n)
        C = [along(q, 1.0) for q in L_]; C = [np.column_stack([ndi.gaussian_filter1d(c[:, i], 5, mode='nearest') for i in range(4)]) for c in C]; a = np.concatenate(C); b = s.L.box(a[:, :3].min(0) - 20, a[:, :3].max(0) + 20); X = s.L.xyz(b); sh = X.shape[:3]; Y = X.reshape(-1, 3); d = np.full(len(Y), 40.0, F)
        for c in C: q, i = cKDTree(c[:, :3]).query(Y, distance_upper_bound=34, workers=3); i = np.minimum(i, len(c) - 1); q = np.minimum(q, 34) - c[i, 3] * (1 + .05 * no.fbm(np.column_stack([i / 14.0, 0 * i, 0 * i]).astype(F), 1.0, 2)); d = smin(d, q.astype(F), 4.0)
        d = d.reshape(sh)
        if n in s.O: b0, d0 = s.O.pop(n); a_ = np.full(s.L.n, 40.0, F); X0 = s.L.xyz(b0)[..., 1]; top = (1210 if s.w else 1355); a_[b0] = np.maximum(d0, (X0 - top)) if n != 'pulm' else 40.0; a_[b] = smin(a_[b], d, 3.0); q = np.argwhere(a_ < 12); b = tuple(slice(max(i - 2, 0), min(j + 3, n)) for i, j, n in zip(q.min(0), q.max(0), a_.shape)); d = a_[b]
        s.put(n, b, d, 'hard')

def bag(s):
    """The heart's bag: a thin skin a few millimetres off the heart, its front cut away; the cut edge runs round the heart."""
    L, w = s.L, s.w; b, d = s.O['heart']; a = np.full(L.n, 60.0, F); a[b] = d
    for n in ('aorta', 'pulm', 'cava'): q, e = s.O[n]; X = L.xyz(q)[..., 1]; a[q] = np.minimum(a[q], np.maximum(e, X - (1286 if w else 1432)))
    a[:, :np.searchsorted(L.lo[1] + np.arange(L.n[1]) * H, 1176 if w else 1316)] = 60; sl, c = closed(L, a < 0, 13.0); c = ndi.gaussian_filter(c, 1.2); q = tuple(slice(max(z.start - 6, 0), min(z.stop + 6, n)) for z, n in zip(sl, L.n)); a = np.full(L.n, 60.0, F); a[sl] = c; m = a[q]; m = ndi.gaussian_filter(signed(m < 0, H), 1.2); X = L.xyz(q); no = Noise(91); z1 = (30 if w else 54) + .10 * (X[..., 1] - (1230 if w else 1375)); e = np.abs(m - 6.5 - 1.2 * no.fbm(X / 22, 1.0, 2)) - 1.0; cut = X[..., 2] - z1 - 5.0 * no.fbm(X / 26 + 7, 1.0, 2); s.put('bag', q, np.maximum(e, cut).astype(F), 'hard'); s.heartside = (q, m)

def dome(s):
    """The diaphragm: three millimetres of flesh over liver, stomach and spleen, tendon at its height; its front hangs down over the liver a little way and ends in a cut edge."""
    L, w = s.L, s.w; a = s.union([n for n in ('liver', 'stomach', 'spleen') if n in s.O], 60.0); y0 = 1100 if w else 1235; a[:, :np.searchsorted(L.lo[1] + np.arange(L.n[1]) * H, y0 - 30)] = 60; sl, c = closed(L, a < 0, 24.0); q = tuple(slice(max(z.start - 5, 0), min(z.stop + 5, n)) for z, n in zip(sl, L.n)); a = np.full(L.n, 60.0, F); a[sl] = ndi.gaussian_filter(c, 1.4); m = ndi.gaussian_filter(signed(a[q] < 0, H), 1.6); X = L.xyz(q); x, y, z = X[..., 0], X[..., 1], X[..., 2]; no = Noise(71)
    top = np.where((m < 0).any(1), y[0, :, 0][np.maximum(m.shape[1] - 1 - np.argmax((m < 0)[:, ::-1], 1), 0)], -9e3); top[:, z[0, 0] > (62 if w else 92)] = -9e3; j = top.argmax(1); yc = top.max(1); ok = yc > 0; xs = x[:, 0, 0]; yc = ndi.gaussian_filter1d(np.interp(xs, xs[ok], yc[ok]), 4, mode='nearest'); zc = ndi.gaussian_filter1d(np.interp(xs, xs[ok], z[0, 0][j][ok]), 6, mode='nearest'); s.crest = (xs, yc, zc); mx = s.I[:, 0].mean()
    # (cut just before it turns down in front: a thin line of red over the liver; at both sides it runs down along the ribs it springs from)
    ye = yc[:, None, None] - 6.0 + .8 * no.fbm(X / 30, 1.0, 1) - 60 * smoothstep(6, -30, z - zc[:, None, None]) - 50 * smoothstep(82, 102, np.abs(x - mx)); u = np.clip((y - ye) / 12, 0, 1); th = 1.7 + .7 * u + .2 * no.fbm(X / 9, 1.0, 2); e = np.abs(m - 1.9 - 1.3 * u) - th; e = smax(e, s.skin(X) + 27.0, 3.0); s.put('diaphragm', q, np.maximum(e, (ye - y) * .85).astype(F), 'hard'); s.under = (q, m)
