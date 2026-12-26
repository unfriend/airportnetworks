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
    bone = np.minimum(s.rib, gri); sl, d = closed(L, bone < 0, 38.0); X = L.xyz(sl); q = X[..., 1] - (1318 if w else 1462); d = np.maximum(d + .3, q); d = np.minimum(d, bone[sl]); d = ndi.gaussian_filter(d, .8); z1, y1 = (24.0, 1314.0) if w else (30.0, 1458.0)
    s.hollow = (sl, d)
    s.cutz = lambda y: z1 + 3.0 * np.sin(y / 31.0) * smoothstep(y1, y1 - 20, y) + np.maximum(y - y1, 0) / .75   # (the cut: a plane at the armpits, sloping forward over the first ribs, so that one looks onto it)
    if not whole: d = np.maximum(d, (X[..., 2] - s.cutz(X[..., 1])) * np.where(X[..., 1] > y1, .6, 1.0))
    s.put('cage', sl, d, 'hard')

def ends(s):
    """The face of that cut, finely: a height over the front, where the cage was cut through."""
    w = s.w; h = .8; x = np.arange(-150, 150, h) if w else np.arange(-176, 176, h); y = np.arange(1070, 1352, h) if w else np.arange(1200, 1500, h); X, Y = np.meshgrid(x, y, indexing='ij'); Z = s.cutz(Y) + .35; sl, d = s.hollow; g = s.L.grid(sl, d)(np.stack([X, Y, Z], -1)); r = s.L.grid(tuple(slice(0, n) for n in s.L.n), np.minimum(s.rib, s.gristle))(np.stack([X, Y, Z], -1)); Z = Z - 1.6 * smoothstep(-1.2, .4, g) + .5 * smoothstep(.4, -.5, r); return X, Y, Z, g < .3

def great(s):
    """Aorta, trunk of the lungs, hollow veins and what branches off, as tubes; rows x y z half-width."""
    up = (lambda p: p) if s.w else (lambda p: [p[0] + np.interp(p[1], [1285, 1325], [-9, -3]), p[1] + np.interp(p[1], [1285, 1325], [148, 142]), p[2] + np.interp(p[1], [1285, 1325], [23, 6]), p[3] * 1.08])
    T_ = {'aorta': [[(-12, 1258, 18, 13), (-19, 1276, 29, 14.5), (-17, 1295, 34, 14.5), (-7, 1309, 29, 14), (6, 1314, 14, 13.5), (18, 1311, -8, 13), (25, 1298, -28, 12.5), (26, 1262, -42, 12), (25, 1200, -46, 11.5)],
                    [(-9, 1311, 28, 7.5), (-17, 1326, 27, 6.8), (-25, 1342, 24, 6.4), (-30, 1362, 20, 6)], [(3, 1318, 17, 5), (5, 1334, 16, 4.4), (7, 1362, 16, 4)], [(14, 1316, 2, 6), (19, 1334, 0, 5.2), (25, 1362, 0, 5)]],
          'pulm': [[(4, 1268, 32, 13.5), (9, 1284, 35, 14), (15, 1297, 28, 13.5), (24, 1301, 10, 12.5), (38, 1298, -6, 11), (56, 1290, -16, 9.5), (70, 1282, -20, 8)], [(18, 1298, 14, 11), (0, 1291, 4, 11), (-26, 1284, 0, 10.5), (-46, 1278, -6, 9), (-62, 1270, -12, 7.5)]],
          'cava': [[(-31, 1240, 10, 11), (-34, 1262, 15, 11), (-35, 1285, 19, 10.5), (-34, 1306, 22, 10), (-39, 1324, 22, 8.5), (-47, 1346, 20, 8)], [(-34, 1306, 24, 8), (-20, 1314, 38, 7.4), (0, 1320, 43, 7.4), (22, 1328, 38, 7.6), (42, 1342, 28, 8)]]}
    no = Noise(77)
    from organs_way import along
    for n, L_ in T_.items():
        C = [along(np.array([up(p) for p in q], float), 1.0) for q in L_]; C = [np.column_stack([ndi.gaussian_filter1d(c[:, i], 5, mode='nearest') for i in range(4)]) for c in C]; a = np.concatenate(C); b = s.L.box(a[:, :3].min(0) - 20, a[:, :3].max(0) + 20); X = s.L.xyz(b); sh = X.shape[:3]; Y = X.reshape(-1, 3); d = np.full(len(Y), 40.0, F)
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
    P = [(-140, 1150), (-110, 1166), (-75, 1180), (-35, 1176), (0, 1168), (30, 1166), (60, 1172), (90, 1172), (112, 1158), (140, 1140)] if w else [(-170, 1296), (-130, 1312), (-85, 1324), (-40, 1318), (0, 1308), (35, 1306), (70, 1312), (100, 1312), (130, 1298), (170, 1280)]
    ye = np.interp(x, *np.array(P, float).T) + 4 * no.fbm(X / 24, 1.0, 2) - 70 * smoothstep(20, -40, z); th = 1.5 + .35 * no.fbm(X / 9, 1.0, 2); e = np.abs(m - 3.0) - th; e = smax(e, s.skin(X) + 27.0, 3.0); s.put('diaphragm', q, np.maximum(e, (ye - y) * .85).astype(F), 'hard'); s.under = (q, m)
