"""The shapes: every organ of one body as a solid that touches its neighbours, in the figure's millimetres (organs_base.py says from where).
  node tools/forms/python.mjs packages/inside/src/models/organs_shape.py w|m [--fresh a,b] [--look]      -> $INSIDE_WORK/shape_<k>.pkl
A solid is a lattice of distances (1.5 mm). Soft organs swell a little until they press on each other (half way between two of them runs a
thin gap), hard ones (heart, vessels, bones) stay as they are; the bowel is grown into the room that is left; fat and lining fill the rest."""
from organs_base import *
from organs_way import *
from organs_heart import measured, placed
import organs_chest as CH
import pickle
H = 1.5
FRESH = next((sys.argv[i + 1].split(',') for i, a in enumerate(sys.argv[:-1]) if a == '--fresh'), [])
def kept(k, name, f):
    p = f'{WORK}/{name}_{k}.pkl'
    if os.path.exists(p) and name not in FRESH and 'all' not in FRESH: return pickle.load(open(p, 'rb'))
    a = f(); pickle.dump(a, open(p, 'wb'), 4); say('made', name, k); return a

class Lattice:
    """One lattice for the whole trunk; a solid keeps only its own box of it."""
    def __init__(s, lo, hi): s.lo = np.array(lo, float); s.n = np.ceil((np.array(hi) - lo) / H).astype(int) + 1
    def box(s, lo, hi): a = np.clip(np.floor((np.asarray(lo) - s.lo) / H).astype(int), 0, s.n - 2); b = np.clip(np.ceil((np.asarray(hi) - s.lo) / H).astype(int) + 1, a + 2, s.n); return tuple(slice(i, j) for i, j in zip(a, b))
    def xyz(s, b=None): b = b or tuple(slice(0, n) for n in s.n); return np.stack(np.meshgrid(*[(s.lo[i] + np.arange(q.start, q.stop) * H).astype(F) for i, q in enumerate(b)], indexing='ij'), -1)
    def grid(s, b, d): return Grid(s.lo + np.array([q.start for q in b]) * H, d, H)

def off(V, c, m): return np.linalg.norm(V - np.asarray(c), axis=1) < m
def sect(p, q, X): return X @ (np.asarray(p, F) / np.linalg.norm(p)) - q

def tube(X, C, r, near=None):
    """Distances to a tube about the line C (rows x y z, 1 mm apart): d, the nearest row."""
    t = cKDTree(C[:, :3]); d, i = t.query(X, distance_upper_bound=near or np.inf, workers=3); i = np.minimum(i, len(C) - 1); return d.astype(F), i

def turned(C):
    """Frames carried along a line: (sideways, up) at every row."""
    t = norm(np.gradient(C[:, :3], axis=0)); n = np.zeros_like(t); n[0] = norm(np.cross(t[0], [0, 0, 1.0]) + 1e-6)
    for i in range(1, len(t)): v = n[i - 1] - t[i] * (n[i - 1] @ t[i]); n[i] = v / (np.linalg.norm(v) + 1e-9)
    return n, np.cross(t, n)

def front_angle(C, e1, e2):
    """Round a tube: which way its front lies, evened along it."""
    a = np.exp(1j * np.arctan2(e2[:, 2], e1[:, 2])); w = np.hypot(e1[:, 2], e2[:, 2]); a = ndi.gaussian_filter1d((a * w).real, 25) + 1j * ndi.gaussian_filter1d((a * w).imag, 25); return np.angle(a) + .25

def colon(L, A, k):
    """The large bowel: pouches between three bands, a crease from band to band between each and the next."""
    R0 = 21.0 if k == 'w' else 22.0; C0 = middle([p for p in A], 'caecum', 'rectum' if k == 'w' else 'rectum', step=7.0, k=5); r = np.clip(C0[:, 3], 15, 30); r = ndi.gaussian_filter1d(r, 6, mode='nearest'); C0[:, 3] = r
    C = along(C0, 1.0); n = len(C); s = np.arange(n); r = np.clip(C[:, 3] * 1.0, 16, 26) * np.interp(s / n, [0, .18, .3, .7, .82, 1], [1.12, 1.0, .95, .84, .82, .9]); e1, e2 = turned(C); lo, hi = C[:, :3].min(0) - 40, C[:, :3].max(0) + 40; b = L.box(lo, hi); X = L.xyz(b); sh = X.shape[:3]; X = X.reshape(-1, 3); d, i = tube(X, C, 0, 42.0); m = d < 41
    v = X[m] - C[i[m], :3]; th = np.arctan2((v * e2[i[m]]).sum(1), (v * e1[i[m]]).sum(1)) - front_angle(C, e1, e2)[i[m]]; no = Noise(17); w = 27 * (1 + .0 * th); q = (th / (2 * np.pi) * 3) % 3; col = np.floor(q); f = q - col; pouch = smoothstep(.0, .30, np.minimum(f, 1 - f) - .035); ph = np.array([0, .37, .71])[col.astype(int)]; at = s[i[m]] / 27.0 + ph + .16 * no.fbm(np.column_stack([s[i[m]] / 60., col * 7.0, 0 * th]).astype(F), 1.0, 2)
    z = np.abs(np.sin(np.pi * at)) ** .62; size = 1 + .13 * no.fbm(np.column_stack([np.floor(at) * 3.3, col * 5.1, 0 * th]).astype(F), 1.0, 1); rr = r[i[m]] * (.76 + .33 * pouch * z * size); D = np.full(len(X), 30.0, F); D[m] = (d[m] - rr) * .86; D = ndi.gaussian_filter(D.reshape(sh), .7); return b, D, C, r

class Body:
    def __init__(s, k):
        s.k = k; s.w = k == 'w'; s.A = Atlas(k); s.B = Parts3D(); s.fit = FIT[k]; s.cut = np.array(s.fit['cut']) * 1000
        s.L = Lattice((-185, 772, -128), (172, 1420, 112)) if s.w else Lattice((-215, 862, -146), (206, 1570, 140))
        lo, g = kept(k, 'skin', s._skin); s.skin = Grid(lo, g.astype(F), 3.0); s.O = {}; s.soft = {}; s.at = {}
    def _skin(s):
        V, T = soup(s.A.parts('integumentary_system/VH_._skin$')); V, T = V, T[((V[T][:, :, 1] > s.L.lo[1] - 60) & (V[T][:, :, 1] < s.L.lo[1] + s.L.n[1] * H + 60)).any(1)]; u = np.unique(T); m = np.full(len(V), -1); m[u] = np.arange(len(u)); V, T = V[u], m[T]
        e = np.sort(np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), axis=1); P = dots(V, T, 1.6); h = 3.0; lo = P.min(0) - 9; n = np.ceil((P.max(0) + 9 - lo) / h).astype(int) + 1; w = np.zeros(n, bool); q = np.round((P - lo) / h).astype(int); w[q[:, 0], q[:, 1], q[:, 2]] = True; w[:, 0] = True; w[:, -1] = True; y0, y1 = q[:, 1].min() + 2, q[:, 1].max() - 2; w[:, :y0] = True; w[:, y1:] = True; w = ndi.binary_dilation(w); f = ~w; lab, _ = ndi.label(f); o = lab != lab[0, n[1] // 2, 0]; o[:, :y0] = False; o[:, y1:] = False; o = ndi.binary_erosion(o); g = signed(o, h); return lo, ndi.gaussian_filter(g, 1.0).astype(np.float16)
    def add(s, name, L_, grow=2.0, close=0, blur=1.0, kind='soft', each=False, more=None, wide=0, warp=None):
        if not L_: return
        def make():
            G = grid(L_, H, 6, close, each, blur); b = s.L.box(G.lo - 9 - [wide, 0, 0], G.hi + 9 + [wide, 0, 0]); X = s.L.xyz(b)
            if wide: x = X[..., 0]; x0 = 45.0; X[..., 0] = np.sign(x) * np.where(np.abs(x) < x0, np.abs(x), x0 + np.maximum(np.abs(x) - x0, 0) * (75.0 / (75.0 + wide)))   # (the chest and belly wall is where the atlas's skin puts it: what lies against it reaches it)
            return b, G(warp(X) if warp else X)
        b, d = kept(s.k, 'g_' + name, make); d = d - grow
        if more is not None: d = more(s.L.xyz(b), d)
        s.put(name, b, d, kind)
    def put(s, name, b, d, kind='soft'): s.O[name] = (b, d.astype(F)); s.at[name] = kind
    def union(s, names, fill=60.0):
        a = np.full(s.L.n, fill, F)
        for n in names:
            if n in s.O: b, d = s.O[n]; a[b] = np.minimum(a[b], d)
        return a

CHEST = ('lungRU', 'lungRM', 'lungRL', 'lungLU', 'lungLL', 'heart', 'bag', 'cage', 'aorta', 'pulm', 'cava', 'airway')
def shape(k):
    s = Body(k); w, A, B, L = s.w, s.A, s.B, s.L; no = Noise(5); bp = lambda n: [(q[0], boned(k, q[1]), q[2]) for q in B.parts(n)]
    # the lungs of an opened chest have fallen back from its wall: they are read smaller, about their roots
    for q, side, lobe in (('RU', 'R', 'upper'), ('RM', 'R', 'middle'), ('RL', 'R', 'lower'), ('LU', 'L', 'upper'), ('LL', 'L', 'lower')):
        c = np.array([(-30 if side == 'R' else 30), 1250 if w else 1392, -14 if w else -6], F); f_ = np.array([.80, .95, .80] if w else [.80, .95, .82], F); s.add('lung' + q, A.parts(f'_lungs/.*({side}_lung|lungs_{side})_{lobe}_lobe/', 'hilum'), 3.0, close=3.0, blur=1.0, warp=lambda X, c=c, f_=f_: c + (X - c) / f_)
    def edge(X, d, a, b, z):   # (the lower edge: one thin line that climbs from its right corner to the left, with a shallow notch at the round ligament)
        q = np.interp(X[..., 0], [a[0] - 30, a[0], -60, -34, -26, -18, 0, b[0], b[0] + 60], [a[1] + 6, a[1], a[1] + 5, a[1] + 14, a[1] + 21, a[1] + 15, a[1] + 21, b[1], b[1] + 30]) + 2.0 * no.fbm(X / 21 + 3, 1.0, 2); return smax(d, (q - X[..., 1]) * .80 + (X[..., 2] - z) * .34 - 20.0, 5.0)
    def lobe(X, d):   # (domed in front; (its front waves a little; her left lobe reaches the left flank in the atlas: here it thins out over the stomach)
        c, r = ((-40, 1140), (92, 62)) if w else ((-48, 1278), (100, 70)); d = d - 9.0 * np.clip(1 - ((X[..., 0] - c[0]) / r[0]) ** 2 - ((X[..., 1] - c[1]) / r[1]) ** 2, -.6, 1) * smoothstep(0, 30, X[..., 2]) + 1.8 * no.fbm(X / 34, 1.0, 2) + .5 * no.fbm(X / 13 + 5, 1.0, 1)
        if not w: return edge(X, d, (-125, 1206), (50, 1262), 4.0)
        n = norm(np.array([.80, -.42, .30])); d = smax(d, X @ n.astype(F) - float(n @ np.array([66, 1112, 40])), 34); return edge(X, d, (-112, 1078), (62, 1132), -18.0)
    s.add('liver', A.parts('_liver/', 'ligament'), 2.5, close=2.5, more=lobe, wide=12 if w else 14); GB = A.parts('gallbladder', 'duct'); [q[1].__iadd__([0, -7, 9] if w else [0, -4, 4]) for q in GB]; s.add('gall', GB, 3.4, close=1.5); s.add('spleen', A.parts('_spleen/', 'artery|vein'), 1.5, close=2.0, wide=10); s.add('pancreas', A.parts('_pancreas/', 'duct'), 1.0, close=1.5); s.add('kidneyL', A.parts('_kidney_L/|kidney_capsule_L|left_kidney', 'artery|vein|ureter|_ph|pyramid'), .5, close=5); s.add('kidneyR', A.parts('_kidney_R/|kidney_capsule_R|right_kidney', 'artery|vein|ureter|_ph|pyramid'), .5, close=5); s.add('bladder', A.parts('urinary_bladder', 'urethra'), 2.0, close=3); s.add('duo', A.parts('small_intestine/.*duodenum'), 2.0, close=3)
    if w: s.add('uterus', A.parts('VH_F_uterus/|_uterus$|cervix|cornua', 'ligament|artery|vein|os$'), 3.0, close=3); s.add('tubes', A.parts('fallopian|uterine_tube|fibria', 'ligament'), 1.2, close=1.5); s.add('ovaries', A.parts('_ovary', 'ligament'), .8, close=1.5)
    else: s.add('prostate', A.parts('of_prostate|stroma|seminal_vesicle'), 1.0, close=2)
    s.add('airway', A.parts('_trachea$|carina|main_bronchus|cricoid|thyroid_cartilage|lobar_bronchus'), .3, close=2.5, kind='hard'); s.add('aorta', A.parts('aortic_arch|ascending_aorta|descending_aorta|brachiocephalic_artery|common_carotid|subclavian_artery|iliac_artery'), .8, close=2.5, kind='hard'); s.add('cava', A.parts('vena_cava|iliac_vein|brachiocephalic_vein|jugular|subclavian_vein'), .8, close=2.5, kind='hard'); s.add('pulm', A.parts('pulmonary_(trunk|artery|vein)'), .8, close=2.5, kind='hard')
    HP, HT, *_ = measured(); M, t = placed(k); s.heart = HP @ M.T + t; HT = HT[(HP[HT][:, :, 2] < 116).all(1)]; s.add('heart', [('heart', s.heart, HT)], .6, close=4.0, kind='hard'); CH.great(s); CH.cage(s); CH.bag(s)
    st = bp('stomach'); y1, down, fwd = (1222, 1.46, 4) if w else (1345, 1.3, 0)   # (it hangs lower than the one it was taken from, and further back at its top)
    for q in st: h = (y1 - q[1][:, 1]) / 130; q[1][:, 1] = y1 - (y1 - q[1][:, 1]) * down; q[1][:, 2] += np.interp(h, [0, .4, 1], [-22, -10, fwd]); q[1][:, 0] += np.interp(h, [0, 1], [4, 0])
    s.add('stomach', st, 5.0, close=1.0, blur=3.4, wide=8); s.add('gullet', bp('esophagus'), 1.0, close=1.0)
    s.cl = {}
    # ---- the stomach hangs lower and further forward than the one it was taken from
    # ---- large bowel
    CP = [p for p in A.parts('_colon/|_rectum', 'ileocecal|appendix')]; b, d, C, r = kept(k, 'colon', lambda: colon(L, CP, k)); s.put('colon', b, d); s.cl['colon'] = np.column_stack([C[:, :3], r])
    def tags():
        C = s.cl['colon']; e1, e2 = turned(C); fa = front_angle(C, e1, e2); r_ = rng(9); q = []
        for i in range(140, len(C) - 60, 1):
            if r_.random() < 1 / 8: th = fa[i] + (r_.integers(0, 3) + r_.choice([-1, 1]) * .05) * 2 * np.pi / 3; o = np.cos(th) * e1[i] + np.sin(th) * e2[i]; p = C[i, :3] + o * (C[i, 3] * .80); t = norm(np.cross(o, e1[i] + e2[i])); a = r_.uniform(2.0, 4.4); v = r_.normal(size=3) * .5 + t * r_.choice([-1, 1]) - [0, .8, 0]; v = v - o * (v @ o) * .7; q += [(p + o * a * .1 + v * a * .75 * j, a * (1 - .13 * j) * r_.uniform(.8, 1.1)) for j in range(int(r_.integers(2, 5)))]
        q = np.array([[*p, a] for p, a in q]); b = L.box(q[:, :3].min(0) - 9, q[:, :3].max(0) + 9); Y = L.xyz(b); d = np.full(Y.shape[:3], 30.0, F); o0 = np.array([z.start for z in b])
        for x, y, z, a in q: c = np.round((np.array([x, y, z]) - L.lo) / H).astype(int) - o0; R = int(a / H) + 4; z_ = tuple(slice(max(j - R, 0), j + R + 1) for j in c); d[z_] = smin(d[z_], np.linalg.norm(Y[z_] - np.array([x, y, z], F), axis=-1) - a, 2.0)
        return b, d + .5 * no.fbm(Y / 4.0, 1.0, 2)
    b, d = kept(k, 'tags', tags); s.put('tags', b, d)
    CH.dome(s)
    # ---- the front: how far forward things may come. Its line is the wall's inner side
    X = L.xyz(); s.cave = kept(k, 'cave', lambda: (s.skin(X)).astype(F)) + 15.0 + 13.0 * smoothstep(*((1050, 1110) if w else (1180, 1245)), X[..., 1])
    # ---- small bowel: room = in front of the back organs, under the stomach, liver and the crosswise colon, over the bladder
    def room():
        a = -s.union([n for n in s.O if n not in ('duo', 'tags')], 60.0) + 1.5; y0, y1 = (838, 1096) if w else (962, 1236); zf = np.interp(X[..., 1], *((s.cut[:, 1][np.argsort(s.cut[:, 1])], s.cut[:, 2][np.argsort(s.cut[:, 1])]))) if 0 else (62 if w else 84); zb = zf - 60; a = smax(a, s.cave + 1.0, 6); a = smax(a, X[..., 2] - zf - 6, 10); a = np.maximum(a, y0 - X[..., 1]); a = np.maximum(a, X[..., 1] - y1); a = np.maximum(a, zb - X[..., 2] + 14 * smoothstep(60, 110, np.abs(X[..., 0]))); a = smax(a, (np.interp(X[..., 1], [905, 935, 1100], [-110, -72, -64]) if w else np.interp(X[..., 1], [1030, 1065, 1240], [-122, -80, -72])) - X[..., 0], 8);   # (the climbing bowel stays in sight)
        return ndi.gaussian_filter(a, 1.5)
    rm = room(); G = Grid(L.lo, rm, H); r0 = 9.4 if w else 10.4; say('room for the bowel, litres', round((rm < 0).sum() * H ** 3 / 1e6, 2))
    st, en = ((14, 1048, 30), (-62, 905, 30)) if w else ((24, 1190, 40), (-60, 1030, 40)); P = kept(k, 'gut', lambda: grown(st, en, G, r0, 7600 if w else 9600, seed=11, fwd=.30)); s.cl['gut'] = np.column_stack([along(P, 1.0)[:, :3]]); s.gutr = r0
    def loops():
        C = s.cl['gut']; n = len(C); lo, hi = C.min(0) - 24, C.max(0) + 24; b = L.box(lo, hi); Y = L.xyz(b); sh = Y.shape[:3]; Y = Y.reshape(-1, 3); t = cKDTree(C[::3]); dd, ii = t.query(Y, k=48, distance_upper_bound=26, workers=3); ii = np.minimum(ii, len(C[::3]) - 1); far = np.abs(ii - ii[:, :1]) * 3 > 40; d2 = np.where(far & np.isfinite(dd), dd, 99).min(1); d1 = np.minimum(dd[:, 0], 26); sa = ii[:, 0] * 3.0; R = r0 * (1.42 + .34 * no.fbm(np.column_stack([sa / 38, 0 * sa, 0 * sa]).astype(F), 1.0, 2)); ring = .9 * no.fbm(np.column_stack([sa / 10, 3 + 0 * sa, 0 * sa]).astype(F), 1.0, 2) + .8 * no.fbm(Y / 11, 1.0, 2); d = smax(d1 - R - ring, (d1 - d2) / 2 + .25, 3.0); return b, ndi.gaussian_filter(d.reshape(sh).astype(F), .6)
    b, d = kept(k, 'loops', loops); s.put('gut', b, d)
    contact(s); sheets(s)
    return s

def contact(s, gap=.7):
    """Neighbours pressed flat on each other: half way between two of them runs a thin gap; hard ones give no way."""
    L = s.L; soft = [n for n in s.O if s.at[n] == 'soft']; hard = s.union([n for n in s.O if s.at[n] == 'hard']); d1 = np.full(L.n, 60, F); d2 = d1.copy(); own = np.full(L.n, -1, np.int16)
    for i, n in enumerate(soft): b, d = s.O[n]; e = d1[b]; f = d2[b]; o = own[b]; c = d < e; f[c] = e[c]; o[c] = i; e[c] = d[c]; c2 = ~c & (d < f); f[c2] = d[c2]; d1[b] = e; d2[b] = f; own[b] = o
    chest = s.union([n for n in CHEST[:5] + ('heart', 'bag') if n in s.O]); belly = s.union([n for n in soft if n not in CHEST and n != 'gullet']); X = L.xyz(); w = s.w; q, m = s.under; dm = np.full(L.n, 60.0, F); dm[q] = m - 5.5; y0 = np.interp(X[..., 0], [-120, -75, -30, 0, 40, 80, 120], [1196, 1212, 1206, 1200, 1200, 1200, 1186] if w else [1342, 1358, 1350, 1344, 1344, 1344, 1330]); rise = smoothstep(-20, 20, X[..., 2])
    for i, n in enumerate(soft):
        b, d = s.O[n]; other = np.where(own[b] == i, d2[b], d1[b]); f = smax(d, (d - other) / 2 + gap / 2, 2.0); f = smax(f, -hard[b] + .8, 1.5); f = smax(f, s.cave[b], 5.0)
        if n in CHEST: f = smax(f, -dm[b], 3.0); f = smax(f, (y0[b] - X[b][..., 1]) * .8 * rise[b] - 40 * (1 - rise[b]), 12.0)
        elif n != 'gullet': f = smax(f, (d - chest[b]) / 2 + 2.0, 2.0)
        s.O[n] = (b, f.astype(F))
    s.chest, s.belly = chest, belly

class Field2:
    """Heights over the front: a lattice in x and y."""
    def __init__(s, L): s.L = L; s.x = L.lo[0] + np.arange(L.n[0]) * H; s.y = L.lo[1] + np.arange(L.n[1]) * H; s.X, s.Y = np.meshgrid(s.x, s.y, indexing='ij')
def front_of(L, a):
    """How far forward solids come at every place of the front (-999: nothing there); read between cells."""
    m = a < 0; any_ = m.any(2); i = m.shape[2] - 1 - np.argmax(m[:, :, ::-1], 2); i = np.where(any_, i, 0); j = np.minimum(i + 1, m.shape[2] - 1); I, J = np.indices(i.shape); d0, d1 = a[I, J, i], a[I, J, j]; return np.where(any_, L.lo[2] + (i + np.clip(d0 / (d0 - d1 - 1e-6), 0, 1)) * H, -999).astype(F)
def healed(Z, m, s, least=1e-4):
    """Heights evened over s mm, where there are none taken from round about."""
    w = m.astype(F); q = s / H; a, b = ndi.gaussian_filter(np.where(m, Z, 0).astype(F), q), ndi.gaussian_filter(w, q); return np.where(b > least, a / np.maximum(b, least), np.nan)
def poly(X, Y, P):
    """Distances to a closed line in the plane, negative inside."""
    P = np.asarray(P, float); d = np.full(X.shape, 1e9); ins = np.zeros(X.shape, bool); n = len(P)
    for i in range(n):
        a, b = P[i], P[(i + 1) % n]; e = b - a; t = np.clip(((X - a[0]) * e[0] + (Y - a[1]) * e[1]) / (e @ e), 0, 1); d = np.minimum(d, np.hypot(X - a[0] - e[0] * t, Y - a[1] - e[1] * t)); c = (a[1] > Y) != (b[1] > Y); ins ^= c & (X < e[0] * (Y - a[1]) / (e[1] if abs(e[1]) > 1e-9 else 1e-9) + a[0])
    return np.where(ins, -d, d).astype(F)
def lumps(X, Y, size, seed, Z=0):
    """Lobes of fat: rounded cushions with creases between, 0 in a crease, 1 on a lobe."""
    r = rng(seed); n = int(np.ptp(X) * np.ptp(Y) / size ** 2 * 1.3); P = np.column_stack([r.uniform(X.min(), X.max(), n), r.uniform(Y.min(), Y.max(), n)]); no = Noise(seed); q = np.column_stack([X.ravel(), Y.ravel()]); q = q + size * .35 * np.column_stack([no.fbm(np.column_stack([q / (size * 1.3), q[:, :1] * 0 + s_]).astype(F), 1.0, 2) for s_ in (0, 9)]); d, _ = cKDTree(P).query(q, k=2, workers=3); return np.clip((d[:, 1] - d[:, 0]) / (size * .75), 0, 1).reshape(X.shape).astype(F) ** .55

def sheets(s):
    """The filled rest: the diaphragm between chest and belly; the bed of fat and lining behind and between everything; the fat over the great vessels; the apron of fat, folded aside."""
    L, w = s.L, s.w; f = Field2(L); X, Y = f.X, f.Y; no = Noise(23); cut = s.cut; every = s.union([n for n in s.O if n not in ('cage', 'diaphragm')], 60.0); Zf = front_of(L, every); m = Zf > -900; s.F2 = f; s.Zf = Zf
    inside = poly(X, Y, cut[:, :2]); s.inside = inside
    # the bed
    Zh = healed(Zf, m, 5.0); far = ndi.distance_transform_edt(~m, return_indices=True)[1]; Zh = np.where(np.isfinite(Zh), Zh, Zf[far[0], far[1]]); Zh = np.where(m, np.minimum(Zh, Zf), Zh); Zh = ndi.gaussian_filter(Zh, 2.0)
    zr = np.array([np.interp(f.y, *(lambda q: (q[:, 1], q[:, 2]))(cut[c][np.argsort(cut[c][:, 1])])) for c in (cut[:, 0] < cut[:, 0].mean(), cut[:, 0] >= cut[:, 0].mean())]); rim = np.where(X < cut[:, 0].mean(), zr[0][None], zr[1][None]); s.rim = rim
    fat = lumps(X, Y, 15, 3) * 4.6 + lumps(X, Y, 7, 4) * 1.3 + 2.0 * no.fbm(np.column_stack([X.ravel() / 30, Y.ravel() / 30, 0 * X.ravel()]).astype(F), 1.0, 3).reshape(X.shape); chest = smoothstep(*((1092, 1116) if w else (1226, 1256)), Y); depth = 7.5 + 4 * chest; col_ = front_of(L, s.union(['colon'], 9.0)) > -900; dc = ndi.distance_transform_edt(~col_) * H; s.fatty = np.clip(smoothstep(22, 7, dc) + smoothstep(.12, .5, no.fbm(np.column_stack([X.ravel() / 34, Y.ravel() / 34, 0 * X.ravel() + 3]).astype(F), 1.0, 2).reshape(X.shape)) * .9, 0, 1); Zb = Zh - depth + fat * (.22 + .78 * s.fatty)
    k = smoothstep(26, 2, -inside) * (1 - .0 * chest); Zb = Zb * (1 - k) + np.maximum(Zb, np.minimum(rim - 7, Zh - 4)) * k; s.bed = Zb.astype(F); s.chesty = chest
    s.Zh = Zh
    # fat over the great vessels between the lungs
    def sheet(name, P, thick, ragged, size, seed, lift=0.0, folds=None, under=None):
        r = poly(X, Y, P); q = np.column_stack([X.ravel(), Y.ravel(), 0 * X.ravel() + seed]).astype(F); r = r + ragged * no.fbm(q / 19, 1.0, 2).reshape(X.shape); r = r + 5.0 * (.5 - lumps(X, Y, size * .8, seed + 2)); u = np.clip(-r / 16, 0, 1); t = thick * np.sqrt(u * (2 - u)); Z0 = healed(Zf, m, 4.0) if under is None else under; Z0 = np.where(np.isfinite(Z0), Z0, Zh); l = lumps(X, Y, size, seed) * 3.2 + lumps(X, Y, size * .5, seed + 1) * .8; Z = ndi.gaussian_filter(Z0, 1.6) + lift + t + (l + (folds if folds is not None else 0)) * np.clip(u * 2.2, 0, 1) - 7 * np.clip(r / 6, 0, 1.5); s.sheets[name] = (Z.astype(F), r.astype(F))
    s.sheets = {}
    if w: P = [(-64, 1050), (-46, 1072), (-22, 1088), (4, 1086), (30, 1070), (70, 1070), (104, 1092), (112, 1040), (112, 960), (104, 905), (84, 880), (66, 900), (58, 940), (46, 968), (20, 990), (-20, 1004), (-62, 1018)]
    else: P = [(-70, 1196), (-30, 1150), (20, 1130), (70, 1170), (112, 1200), (124, 1150), (124, 1050), (112, 990), (90, 965), (70, 990), (60, 1040), (44, 1075), (10, 1100), (-30, 1120), (-74, 1150)]
    c = np.array([95.0, 1010.0 if w else 1130.0]); a = np.arctan2(Y - c[1], X - c[0] - 40); fold = 3.0 * np.sin((X * .55 + Y * .20) / 5.2 + 1.8 * no.fbm(np.column_stack([X.ravel() / 40, Y.ravel() / 40, 0 * X.ravel() + 5]).astype(F), 1.0, 2).reshape(X.shape)); sheet('omentum', P, 9.5, 8, 12.5, 41, -1.0, fold * smoothstep(20, 70, X))

def strands(s):
    """Vessels that lie on things, as lines with a width: [(places n x 3, radius n, 'art' or 'vein', whose)]. Drawn here: along the stomach's long curve with twigs up its front and down into the apron; over the apron."""
    f, L, w = s.F2, s.L, s.w; soft = [n for n in s.O]; tops = {n: front_of(L, s.union([n], 9.0)) for n in ('stomach', 'colon')}; Zo = front_of(L, s.union([n for n in s.O], 9.0)); Zs, r = s.sheets['omentum']; Za = np.where(r < 0, np.maximum(Zs, Zo), Zo); out = []; R = rng(12)
    z = lambda M, p: ndi.map_coordinates(np.where(M > -900, M, -200), ((np.asarray(p) - [f.x[0], f.y[0]]) / H).T, order=1); own = lambda n, p: z(tops[n], p) > z(Zo, p) - 1.2
    def walk(M, p, a, wd, length, ok, turn=None, kinds='art', who='stomach', least=.32, split=16.0, wig=.22, lift=.05):
        P, W = [p], [wd]; l = 0; kids = []; w0 = wd
        while l < length and wd > least:
            a += R.normal() * wig + (turn(p, a) if turn else 0); q = p + np.array([np.cos(a), np.sin(a)]) * 2.4
            if not ok(q[None])[0]: break
            p = q; l += 2.4; wd = w0 * (1 - .62 * l / length); P.append(p); W.append(wd)
            if R.random() < 2.4 / split: g = R.choice([-1, 1]); kids.append((p, a + g * R.uniform(.45, .95), wd * R.uniform(.5, .75), (length - l) * R.uniform(.5, .9)))
        if len(P) > 3:
            P, W = np.array(P), np.array(W); h = ndi.gaussian_filter1d(z(M, P), 1.2, mode='nearest'); dip = ndi.gaussian_filter1d(R.normal(size=len(P) + 40), 5)[20:-20] * (1.5 if who == 'fat' else .9); h = h + W * lift + dip - 1.6 * smoothstep(.65, 1, np.arange(len(P)) / len(P)); out.append((np.column_stack([P, h]), W, kinds, who))
        for k in kids: walk(M, *k, ok, None, kinds, who, least, split * .8, wig, lift)
    # the stomach's long curve: the lower left rim of what shows of it
    m = tops['stomach'] > Zo - .5; m &= tops['stomach'] > -900; m &= ~(r < 0); lab, k = ndi.label(m); m = lab == 1 + np.argmax(np.bincount(lab.ravel())[1:]) if k else m; e = ndi.distance_transform_edt(m) * H; X, Y = f.X, f.Y; mid = np.array([X[m].mean(), Y[m].mean()])
    from skimage import measure
    c = max(measure.find_contours(np.where(e > 0, e, 0), 6.5), key=len); c = np.column_stack([f.x[0] + c[:, 0] * H, f.y[0] + c[:, 1] * H]); i = np.array([0, 0]); th = np.arctan2(c[:, 1] - mid[1], c[:, 0] - mid[0]); keep = (th > -2.25) & (th < 1.05); st = np.argmax(~keep) if (~keep).any() else 0; c = np.roll(c, -st, 0); keep = np.roll(keep, -st); c = c[keep]; c = along(np.column_stack([c]), 2.4)
    c = c + ndi.gaussian_filter1d(R.normal(size=c.shape), 6, axis=0) * 5; ok = lambda q: own('stomach', q)
    for kinds, dx, wd in (('vein', 0, 1.5), ('art', 2.6, 1.05)):
        n_ = np.gradient(c, axis=0); n_ = norm(np.column_stack([-n_[:, 1], n_[:, 0]])); n_ *= np.sign(((mid - c) * n_).sum(1).mean()); p = c + n_ * dx; h = ndi.gaussian_filter1d(z(tops['stomach'], p), 2, mode='nearest') - 9 * smoothstep(8, 0, np.minimum(np.arange(len(p)), len(p) - 1 - np.arange(len(p)))); W = wd * np.interp(np.linspace(0, 1, len(p)), [0, .3, 1], [.8, 1, .55]); out.append((np.column_stack([p, h - W * .1]), W, kinds, 'stomach')); j = 3
        while j < len(p) - 3: a = np.arctan2(*(n_[j][::-1])); walk(tops['stomach'], p[j], a + R.normal() * .25, wd * R.uniform(.42, .62), R.uniform(22, 52), ok, None, kinds, 'stomach', .28, 13, .16); j += int(R.integers(5, 11))
    # over the apron
    in_ = lambda q: ndi.map_coordinates(r, ((np.asarray(q) - [f.x[0], f.y[0]]) / H).T, order=1) < -4.5
    top = [q for q in np.argwhere((r < -6) & (r > -10)) if np.gradient(r, axis=1)[tuple(q)] > .35] if w else [q for q in np.argwhere((r < -6) & (r > -10)) if np.gradient(r, axis=1)[tuple(q)] > .35]; gx, gy = np.gradient(ndi.gaussian_filter(r, 4)); used = []
    down = lambda q, a: (lambda v: .30 * np.sin(np.arctan2(v[1], v[0]) - a))(np.array([.35 * (q[0] < 70), -1.0]) - 2.0 * np.array([ndi.map_coordinates(g_, ((q - [f.x[0], f.y[0]]) / H)[:, None], order=1)[0] for g_ in (gx, gy)]) * (ndi.map_coordinates(r, ((q - [f.x[0], f.y[0]]) / H)[:, None], order=1)[0] > -9))
    for i in R.permutation(len(top)):
        p = np.array([f.x[top[i][0]], f.y[top[i][1]]])
        if any(np.linalg.norm(p - q) < 24 for q in used) or len(used) > 4: continue
        used.append(p); g = R.uniform(.85, 1.25)
        for kinds, dx, k_ in (('vein', 0, 1.2), ('art', 2.2, .85)): walk(ndi.gaussian_filter(Za, 2.2), p + [dx, 0], -np.pi / 2 + R.normal() * .15, g * k_, R.uniform(70, 150), in_, down, kinds, 'fat', .34, 30, .10, -.15)
    return out

def drape(s, Z, keep): return drape_on(s.F2.X, s.F2.Y, Z, keep)
def drape_on(X, Y, Z, keep):
    """A height field as a skin of triangles, where keep."""
    n, m = X.shape; V = np.column_stack([X.ravel(), Y.ravel(), Z.ravel()]); i = np.arange(n * m).reshape(n, m); a, b, c, d = i[:-1, :-1].ravel(), i[1:, :-1].ravel(), i[1:, 1:].ravel(), i[:-1, 1:].ravel(); q = (keep[:-1, :-1] & keep[1:, :-1] & keep[1:, 1:] & keep[:-1, 1:]).ravel(); T = np.concatenate([np.column_stack([a, b, c])[q], np.column_stack([a, c, d])[q]]); u = np.unique(T); k = np.full(len(V), -1); k[u] = np.arange(len(u)); return Mesh(V[u], k[T])

COL = {'lung': '#d9a0a0', 'liver': '#6a2719', 'gall': '#7c9464', 'spleen': '#5a1f35', 'pancreas': '#d8b070', 'kidney': '#8a3020', 'bladder': '#d8b0a0', 'duo': '#d99080', 'colon': '#c98a72', 'uterus': '#d9808a', 'tubes': '#d9808a', 'ovar': '#e8d0c0', 'prostate': '#c98a5e', 'stomach': '#e0a090', 'gullet': '#c07a62', 'gut': '#e09a88', 'heart': '#8a2018', 'aorta': '#d8c0a0', 'cava': '#584070', 'pulm': '#b08090', 'airway': '#d8d0c0', 'appendix': '#d99080', 'bed': '#e0b050', 'tags': '#e0b050', 'diaphragm': '#8a2a20', 'cage': '#e0cbb0', 'bag': '#e0b0a0', 'omentum': '#e8c060'}
def quick(s, names=None, h=2.2):
    ms = []
    for n in names or s.O:
        b, d = s.O[n]; G = s.L.grid(b, d); q = max(1, 1)
        from skimage import measure
        if d.min() >= 0: continue
        v, f, *_ = measure.marching_cubes(np.pad(d, 1, constant_values=9), 0, step_size=1); ms.append((Mesh((v - 1) * H + G.lo, f), next(c for q, c in COL.items() if n.startswith(q))))
    ms.append((drape(s, s.bed, (s.inside < 10) & (s.chesty < .6)), COL['bed']))
    for n, (Z, r) in s.sheets.items(): ms.append((drape(s, Z, r < 5), '#e8c060'))
    return ms

if __name__ == '__main__':
    k = sys.argv[1]; s = shape(k); ms = quick(s); at = (0, 1090 if s.w else 1220, 0)
    for i, c in enumerate([(0, 0, 1), (.7, 0, .7), (-.7, 0, .7)]): look(ms, f'a{i}.png', cam=c, at=at, high=620, size=(620, 900), ao=12)
    from PIL import Image
    im = Image.new('RGB', (1860, 900))
    for i in range(3): im.paste(Image.open(f'{LOOK}/a{i}.png'), (620 * i, 0))
    im.save(f'{LOOK}/shape1_{k}.jpg', quality=90)
