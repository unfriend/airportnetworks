"""The shapes: every organ of one body as a solid that touches its neighbours, in the figure's millimetres (organs_base.py says from where).
  node tools/forms/python.mjs packages/inside/src/models/organs_shape.py w|m [--fresh a,b] [--look]      -> $INSIDE_WORK/shape_<k>.pkl
A solid is a lattice of distances (1.5 mm). Soft organs swell a little until they press on each other (half way between two of them runs a
thin gap), hard ones (heart, vessels, bones) stay as they are; the bowel is grown into the room that is left; fat and lining fill the rest."""
from organs_base import *
from organs_way import *
from organs_heart import measured, placed
import organs_chest as CH
import organs_lung as LU
import organs_alone as AL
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
    z = np.abs(np.sin(np.pi * at)) ** .62; size = 1 + .13 * no.fbm(np.column_stack([np.floor(at) * 3.3, col * 5.1, 0 * th]).astype(F), 1.0, 1); rr = r[i[m]] * (.76 + .33 * pouch * z * size); D = np.full(len(X), 30.0, F); rr = rr + 1.3 * smoothstep(.13, .08, np.minimum(f, 1 - f)); D[m] = (d[m] - rr) * .86; D = ndi.gaussian_filter(D.reshape(sh), .7); return b, D, C, r

class Body:
    def __init__(s, k):
        s.k = k; s.w = k == 'w'; s.A = Atlas(k); s.B = Parts3D(); s.fit = FIT[k]; s.C, s.I = wall_of(k); s.cut = s.I
        s.L = Lattice((-185, 772, -128), (172, 1420, 112)) if s.w else Lattice((-215, 862, -146), (206, 1570, 140))
        lo, g = kept(k, 'skin', s._skin); a = Grid(lo, g.astype(F), 3.0); lo, g = kept(k, 'shell', lambda: s._skin(shell_of(k))); s.own = Grid(lo, g.astype(F), 3.0); s.skin = lambda X: np.maximum(a(X), s.own(X)); s.atlas = a; s.walled(); s.O = {}; s.soft = {}; s.at = {}
    def _skin(s, of=None):
        V, T = of or soup(s.A.parts('integumentary_system/VH_._skin$')); V, T = V, T[((V[T][:, :, 1] > s.L.lo[1] - 60) & (V[T][:, :, 1] < s.L.lo[1] + s.L.n[1] * H + 60)).any(1)]; u = np.unique(T); m = np.full(len(V), -1); m[u] = np.arange(len(u)); V, T = V[u], m[T]
        e = np.sort(np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), axis=1); P = dots(V, T, 1.6); h = 3.0; lo = P.min(0) - 9; n = np.ceil((P.max(0) + 9 - lo) / h).astype(int) + 1; w = np.zeros(n, bool); q = np.round((P - lo) / h).astype(int); w[q[:, 0], q[:, 1], q[:, 2]] = True; w[:, 0] = True; w[:, -1] = True; y0, y1 = max(q[:, 1].min() + 2, int((s.L.lo[1] - 25 - lo[1]) / h)), min(q[:, 1].max() - 2, int((s.L.lo[1] + s.L.n[1] * H + 25 - lo[1]) / h)); w[:, :y0] = True; w[:, y1:] = True; w = ndi.binary_dilation(w); f = ~w; lab, _ = ndi.label(f); o = lab != lab[0, n[1] // 2, 0]; o[:, :y0] = False; o[:, y1:] = False; o = ndi.binary_erosion(o); g = signed(o, h); return lo, ndi.gaussian_filter(g, 1.0).astype(np.float16)
    def walled(s):
        """The wall of the opening as a solid nothing may enter: outside its inner edge, in front of the face that runs from there out to the skin. (heights of its face; distance to the inner edge, negative inside the opening)"""
        f = Field2(s.L); u = lambda a: np.concatenate([a * (1 - t) + np.roll(a, -1, 0) * t for t in (0, .5)]); I, E = u(s.I), u(s.C - s.I); s.out = poly(f.X, f.Y, s.I[:, :2]); at = np.column_stack([f.X.ravel(), f.Y.ravel()])
        q = np.concatenate([I + E * t for t in (0, .25, .5, .75, 1.0, 1.25)]); z = q[cKDTree(q[:, :2]).query(at)[1], 2].reshape(f.X.shape); s.wallz = ndi.gaussian_filter(z, 1.2); s.rimz = ndi.gaussian_filter(I[cKDTree(I[:, :2]).query(at)[1], 2].reshape(f.X.shape), 4); s.F2 = f
    def within(s, b, d, k=4.0, m=2.0):
        X = s.L.xyz(b)[..., 2]; return smax(d, np.minimum(s.out[b[0], b[1]][..., None], X - s.wallz[b[0], b[1]][..., None]) + m, k)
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

CHEST = ('lungR', 'lungL', 'heart', 'cage', 'aorta', 'pulm', 'cava', 'airway')
def pear(s):
    """The gall bladder in its bed under the liver: its round end a finger's tip past the lower edge, its body up and back along the under side, a neck that turns on itself and the duct. (The atlas's stands before the liver on him and is a plain bag on her.)"""
    L = s.L; f = s.F2 if hasattr(s, 'F2') else Field2(L); Z = front_of(L, s.union(['liver'], 9.0)); x = -64.0 if s.w else -56.0; i = int(round((x - L.lo[0]) / H)); on = np.where(Z[i - 2:i + 3].max(0) > -900)[0]; y = L.lo[1] + H * on.min(); q = Z[i, on.min():on.min() + 12]; z = float(np.median(q[q > -900])); k = .95 if s.w else 1.05; print('gall bladder under the edge at', round(y), round(z), flush=True)
    c = np.array([x, y, z]); P = c + k * np.array([[-2, -10, -8], [0, 3, -15], [5, 18, -26], [10, 30, -36], [14, 39, -45], [19, 44, -50], [23, 40, -53], [27, 36, -52], [32, 33, -48], [38, 26, -44], [42, 14, -42]]); r = k * np.array([11.5, 13.5, 13.5, 11.0, 7.5, 4.6, 4.2, 3.0, 2.4, 2.3, 2.3]); C = along(np.column_stack([P, r]), 1.0); C = np.column_stack([ndi.gaussian_filter1d(C[:, a], 3, mode='nearest') for a in range(4)]); b = L.box(C[:, :3].min(0) - 24, C[:, :3].max(0) + 24); X = L.xyz(b); d, n = cKDTree(C[:, :3]).query(X.reshape(-1, 3), distance_upper_bound=30, workers=3); n = np.minimum(n, len(C) - 1); d = np.where(np.isfinite(d), d - C[n, 3], 20).reshape(X.shape[:3]); no = Noise(67); s.put('gall', b, (d + .5 * no.fbm(X / 14, 1.0, 2)).astype(F))
def ours(s):
    """Kidneys and spleen in our own forms (organs_alone.py): the atlas's left kidney of hers is a third too long, both spleens are plain lumps."""
    for n, (f, lo, hi) in AL.fields(s.k).items(): b = s.L.box(lo, hi); s.put(n, b, f(s.L.xyz(b)))
def shape(k):
    s = Body(k); w, A, B, L = s.w, s.A, s.B, s.L; no = Noise(5); bp = lambda n: [(q[0], boned(k, q[1]), q[2]) for q in B.parts(n)]
    def edge(X, d, a, b, z):   # (the lower edge: one thin line that climbs from its right corner to the left, with a shallow notch at the round ligament)
        q = np.interp(X[..., 0], [a[0] - 30, a[0], -60, -34, -26, -18, 0, b[0], b[0] + 60], [a[1] + 6, a[1], a[1] + 5, a[1] + 14, a[1] + 21, a[1] + 15, a[1] + 21, b[1], b[1] + 30]) + 2.0 * no.fbm(X / 21 + 3, 1.0, 2); return smax(d, (q - X[..., 1]) * .80 + (X[..., 2] - z) * .34 - 20.0, 5.0)
    def lobe(X, d):   # (domed in front; (its front waves a little; her left lobe reaches the left flank in the atlas: here it thins out over the stomach)
        c, r = ((-40, 1140), (92, 62)) if w else ((-48, 1278), (100, 70)); d = d - 9.0 * np.clip(1 - ((X[..., 0] - c[0]) / r[0]) ** 2 - ((X[..., 1] - c[1]) / r[1]) ** 2, -.6, 1) * smoothstep(0, 30, X[..., 2]) + 1.8 * no.fbm(X / 34, 1.0, 2) + .5 * no.fbm(X / 13 + 5, 1.0, 1)
        t = np.clip(((1205 if w else 1345) - X[..., 1]) / 110, 0, 1); d = d + 2.6 * np.exp(-((X[..., 0] - ((2.0 if w else 6.0) - 6 * t + 3.0 * np.sin(t * 5 + 1) * t)) / 3.4) ** 2) * smoothstep(0, 25, X[..., 2])   # (the groove its fold stands in)
        if not w: return edge(X, d, (-125, 1206), (50, 1262), 4.0)
        n = norm(np.array([.80, -.42, .30])); d = smax(d, X @ n.astype(F) - float(n @ np.array([66, 1112, 40])), 34); return edge(X, d, (-112, 1078), (62, 1132), -18.0)
    s.add('liver', A.parts('_liver/', 'ligament'), 2.5, close=2.5, more=lobe, wide=12 if w else 14); pear(s); s.add('pancreas', A.parts('_pancreas/', 'duct'), 1.0, close=1.5); s.add('bladder', A.parts('urinary_bladder', 'urethra'), 2.0, close=3); s.add('duo', A.parts('small_intestine/.*duodenum'), 2.0, close=3); ours(s)
    if w: s.add('uterus', A.parts('VH_F_uterus/|_uterus$|cervix|cornua', 'ligament|artery|vein|os$'), 3.0, close=3); s.add('tubes', A.parts('fallopian|uterine_tube|fibria', 'ligament'), 1.2, close=1.5); s.add('ovaries', A.parts('_ovary', 'ligament'), .8, close=1.5)
    else: s.add('prostate', A.parts('of_prostate|stroma|seminal_vesicle'), 1.0, close=2)
    s.add('airway', A.parts('_trachea$|carina|main_bronchus|cricoid|thyroid_cartilage|lobar_bronchus'), .3, close=2.5, kind='hard'); s.add('aorta', A.parts('aortic_arch|ascending_aorta|descending_aorta|brachiocephalic_artery|common_carotid|subclavian_artery|iliac_artery'), .8, close=2.5, kind='hard'); s.add('cava', A.parts('vena_cava|iliac_vein|brachiocephalic_vein|jugular|subclavian_vein'), .8, close=2.5, kind='hard'); s.add('pulm', A.parts('pulmonary_(trunk|artery|vein)'), .8, close=2.5, kind='hard')
    HP, HT, *_ = measured(); M, t = placed(k); s.heart = HP @ M.T + t; HT = HT[(HP[HT][:, :, 2] < 116).all(1)]; s.add('heart', [('heart', s.heart, HT)], .6, close=4.0, kind='hard'); CH.great(s); CH.cage(s)
    st = bp('stomach'); y1, down, fwd = (1222, 1.46, 4) if w else (1345, 1.3, 0)   # (it hangs lower than the one it was taken from, and further back at its top)
    for q in st: h = (y1 - q[1][:, 1]) / 130; q[1][:, 1] = y1 - (y1 - q[1][:, 1]) * down; q[1][:, 2] += np.interp(h, [0, .4, 1], [-22, -10, fwd]); q[1][:, 0] += np.interp(h, [0, 1], [4, 0])
    s.add('stomach', st, 5.0, close=1.0, blur=3.4, wide=8); s.add('gullet', bp('esophagus'), 1.0, close=1.0)
    # the lungs of an opened chest have fallen back a finger's breadth from the wall: they are read a little smaller, about a place at each flank
    s.fis = {}
    for n, (b, d, c0_) in kept(k, 'lungs', lambda: LU.lungs(s)).items():
        c, f_ = (np.array([-112, 1250, -14], F), np.array([.975, .99, .98], F)) if n[4] == 'R' else (np.array([112, 1250, -14], F), np.array([.98, .99, .98], F)); c = c + (0 if w else np.array([0, 142, 8], F)); g_ = L.grid(b, d); X_ = L.xyz(b); at_ = c + (X_ - c) / f_; q = g_(at_) * .97; s.put(n, b, q.astype(F)); s.fis[n] = L.grid(b, c0_)(at_).astype(F)
    # what lies over the great vessels behind the breastbone: soft lobed fat
    q = (np.array([4, 1318, 30], F), np.array([25, 26, 13], F)) if w else (np.array([2, 1464, 44], F), np.array([28, 27, 15], F)); b = L.box(q[0] - 1.5 * q[1] - 6, q[0] + 1.5 * q[1] + 6); Y = L.xyz(b); s.put('thymus', b, ((np.linalg.norm((Y - q[0]) / q[1], axis=-1) - 1) * 15 - 5.5 * np.abs(no.fbm(Y / 13 + 3, 1.0, 2)) + 5.0 * no.fbm(Y / 26, 1.0, 2)).astype(F))
    s.cl = {}
    # ---- the stomach hangs lower and further forward than the one it was taken from
    # ---- large bowel
    CP = [p for p in A.parts('_colon/|_rectum', 'ileocecal|appendix')]; b, d, C, r = kept(k, 'colon', lambda: colon(L, CP, k)); s.put('colon', b, d); s.cl['colon'] = np.column_stack([C[:, :3], r])
    def tags():   # (fat tags: small rounded drops, half a centimetre to one, in uneven rows along the bands, their feet on the band and their bodies laid flat on the bowel's side)
        C = s.cl['colon']; e1, e2 = turned(C); fa = front_angle(C, e1, e2); r_ = rng(9); q = []; i = 60
        while i < len(C) - 50:
            for h in (0, 1):
                if r_.random() > (.80, .42)[h]: continue
                j0 = min(i + int(r_.integers(-7, 8)), len(C) - 1); th = fa[j0] + (h + r_.choice([-1, 1]) * r_.uniform(.02, .05)) * 2 * np.pi / 3; o = np.cos(th) * e1[j0] + np.sin(th) * e2[j0]; p0 = C[j0, :3] + o * C[j0, 3]; t = norm(np.gradient(C[max(j0 - 4, 0):j0 + 5, :3], axis=0).mean(0)); near = C[max(j0 - 26, 0):j0 + 27]
                for u in ((-.5, .5) if r_.random() < .4 else (0,)):
                    p = p0 + t * u * 5.4; a = r_.uniform(1.9, 2.9) * (1 if u <= 0 else .8); long = r_.uniform(3.0, 6.5) * (1 if u <= 0 else .7); v = norm(np.array([0, -1, 0]) + t * (u * .5 + r_.normal() * .25))
                    for z in np.linspace(0, 1, 4): c_ = p + v * long * z; e = near[np.linalg.norm(near[:, :3] - c_, axis=1).argmin()]; w = norm(c_ - e[:3]); g = a * (.62 + .38 * np.sin(np.pi * (.12 + .60 * z))) ; q.append((e[:3] + w * (e[3] + .10 * g), g))
            i += int(r_.integers(34, 62))
        q = np.array([[*p, a] for p, a in q]); b = L.box(q[:, :3].min(0) - 11, q[:, :3].max(0) + 11); Y = L.xyz(b); d = np.full(Y.shape[:3], 30.0, F); o0 = np.array([z.start for z in b])
        for x, y, z, a in q: c = np.round((np.array([x, y, z]) - L.lo) / H).astype(int) - o0; R = int(a / H) + 5; z_ = tuple(slice(max(j - R, 0), j + R + 1) for j in c); d[z_] = smin(d[z_], np.linalg.norm(Y[z_] - np.array([x, y, z], F), axis=-1) - a, 1.5)
        return b, d + .25 * no.fbm(Y / 6.5, 1.0, 2)
    b, d = kept(k, 'tags', tags); s.put('tags', b, d)
    CH.dome(s)
    # ---- the front: how far forward things may come. Its line is the wall's inner side
    X = L.xyz(); s.cave = kept(k, 'cave', lambda: (lambda g: np.maximum(ndi.gaussian_filter(g, 7), g - 6.0))(s.skin(X)).astype(F)) + 15.0 + 13.0 * smoothstep(*((1050, 1110) if w else (1180, 1245)), X[..., 1]) + 16.0 * smoothstep(s.I[:, 1].min() + 8, s.I[:, 1].min() - 8, X[..., 1])
    # ---- small bowel: room = in front of the back organs, under the stomach, liver and the crosswise colon, over the bladder
    def room():
        a = -s.union([n for n in s.O if n not in ('duo', 'tags')], 60.0) + 1.5; y0, y1 = (838, 1096) if w else (962, 1236); zf = np.interp(X[..., 1], *((s.cut[:, 1][np.argsort(s.cut[:, 1])], s.cut[:, 2][np.argsort(s.cut[:, 1])]))) if 0 else (62 if w else 84); zb = zf - 60; a = smax(a, s.cave + 1.0, 6); a = smax(a, X[..., 2] - zf - 6, 10); a = np.maximum(a, y0 - X[..., 1]); a = np.maximum(a, X[..., 1] - y1); a = np.maximum(a, zb - X[..., 2] + 14 * smoothstep(60, 110, np.abs(X[..., 0]))); a = smax(a, (np.interp(X[..., 1], [905, 935, 1100], [-110, -72, -64]) if w else np.interp(X[..., 1], [1030, 1065, 1240], [-122, -80, -72])) - X[..., 0], 8);   # (the climbing bowel stays in sight)
        return ndi.gaussian_filter(a, 1.5)
    rm = room(); G = Grid(L.lo, rm, H); r0 = 9.4 if w else 10.4; say('room for the bowel, litres', round((rm < 0).sum() * H ** 3 / 1e6, 2))
    st, en = ((14, 1048, 30), (-62, 905, 30)) if w else ((24, 1190, 40), (-60, 1030, 40)); P = kept(k, 'gut', lambda: grown(st, en, G, r0, 7600 if w else 9600, seed=11, fwd=.30)); s.cl['gut'] = np.column_stack([along(P, 1.0)[:, :3]]); s.gutr = r0
    def loops():
        C = s.cl['gut']; n = len(C); lo, hi = C.min(0) - 24, C.max(0) + 24; b = L.box(lo, hi); Y = L.xyz(b); sh = Y.shape[:3]; Y = Y.reshape(-1, 3); t = cKDTree(C[::3]); dd, ii = t.query(Y, k=48, distance_upper_bound=26, workers=3); ii = np.minimum(ii, len(C[::3]) - 1); far = np.abs(ii - ii[:, :1]) * 3 > 40; d2 = np.where(far & np.isfinite(dd), dd, 99).min(1); d1 = np.minimum(dd[:, 0], 26); sa = ii[:, 0] * 3.0; R = r0 * (1.42 + .46 * no.fbm(np.column_stack([sa / 150, 5 + 0 * sa, 0 * sa]).astype(F), 1.0, 1) + .44 * no.fbm(np.column_stack([sa / 44, 0 * sa, 0 * sa]).astype(F), 1.0, 2) - .42 * np.clip(2.4 * no.fbm(np.column_stack([sa / 21, 9 + 0 * sa, 0 * sa]).astype(F), 1.0, 1) - .55, 0, 1)); ring = .9 * no.fbm(np.column_stack([sa / 10, 3 + 0 * sa, 0 * sa]).astype(F), 1.0, 2) + .8 * no.fbm(Y / 11, 1.0, 2); d = smax(d1 - R - ring, (d1 - d2) / 2 + .25, 3.0); return b, ndi.gaussian_filter(d.reshape(sh).astype(F), .6)
    b, d = kept(k, 'loops', loops); s.put('gut', b, d)
    contact(s); sheets(s)
    return s

def round_front(s, n, b, f):
    """A lung's front as the opening shows it: domed under the wall and falling away to its own edges, not planed flat along it."""
    X = s.L.xyz(b); sg = -1 if n[4] == 'R' else 1; cx, cy = (62.0, 1258.0) if s.w else (68.0, 1400.0); x = (X[..., 0] * sg - cx) / 46.0; y = (X[..., 1] - cy) / 62.0; return smax(f, s.cave[b] + np.minimum(10.0 * x * x + 8.0 * y * y, 26.0), 18.0)
def even(s, b, f):
    """A lung's outline as one sees it from the front, evened: what is thinner than a finger's nail or juts out less than a finger is off, no shreds along the heart."""
    z = s.L.xyz(b)[0, 0, :, 2]; a = z[(f < 0).any((0, 1))]; z0 = a.min() + .42 * (a.max() - a.min()); A = np.pad((f[:, :, z > z0] < 0).sum(2) * H > 5.0, 20); r = 19.0; o = ndi.distance_transform_edt(~(ndi.distance_transform_edt(A) * H > r)) * H - r; q = ndi.distance_transform_edt(~(o < 0)) * H; q = -(ndi.distance_transform_edt(~(q > 16.0)) * H - 16.0); o = ndi.gaussian_filter(np.minimum(o, q), 3.0)[20:-20, 20:-20, None]   # (a bay narrower than two fingers is filled as well, a corner rounded: its edge is one long soft line)
    return ndi.gaussian_filter(smax(f, o - 40.0 * smoothstep(z0, z0 - 14, z)[None, None], 8.0), .9)
def contact(s, gap=.7):
    """Neighbours pressed flat on each other: half way between two of them runs a thin gap; hard ones give no way."""
    L = s.L; soft = [n for n in s.O if s.at[n] == 'soft']; hard = s.union([n for n in s.O if s.at[n] == 'hard']); d1 = np.full(L.n, 60, F); d2 = d1.copy(); own = np.full(L.n, -1, np.int16)
    for i, n in enumerate(soft): b, d = s.O[n]; e = d1[b]; f = d2[b]; o = own[b]; c = d < e; f[c] = e[c]; o[c] = i; e[c] = d[c]; c2 = ~c & (d < f); f[c2] = d[c2]; d1[b] = e; d2[b] = f; own[b] = o
    chest = s.union([n for n in CHEST[:2] + ('heart',) if n in s.O]); belly = s.union([n for n in soft if n not in CHEST and n != 'gullet']); X = L.xyz(); w = s.w; q, m = s.under; dm = np.full(L.n, 60.0, F); dm[q] = m - 5.0; y0 = np.interp(X[..., 0], s.crest[0], s.crest[1]) + 2.5; rise = smoothstep(-20, 20, X[..., 2])
    for i, n in enumerate(soft):
        b, d = s.O[n]; other = np.where(own[b] == i, d2[b], d1[b]); f = smax(d, (d - other) / 2 + gap / 2, 2.0); f = smax(f, -hard[b] + .8, 1.5); f = smax(f, s.cave[b], 5.0) if n not in s.fis else round_front(s, n, b, f); f = s.within(b, f)
        if n in CHEST: f = smax(f, -dm[b], 3.0); f = smax(f, (y0[b] - X[b][..., 1]) * .9 * rise[b] - 40 * (1 - rise[b]), 8.0)
        elif n != 'gullet': f = smax(f, (d - chest[b]) / 2 + 2.0, 2.0)
        if n in s.fis: f = even(s, b, f) + s.fis[n]
        s.O[n] = (b, f.astype(F))
        # (what is hard gives way only to the skin and to the wall)
    for n in s.O:
        if s.at[n] == 'hard': b, d = s.O[n]; d = np.maximum(d, s.cave[b] - 3.0); s.O[n] = (b, (np.maximum(d, np.minimum(s.out[b[0], b[1]][..., None], X[b][..., 2] - s.wallz[b[0], b[1]][..., None]) + 1.0) if n != 'heart' else d).astype(F))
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
    """The filled rest: the diaphragm between chest and belly; the bed of fat and lining behind and between everything; the fat over the great vessels; what is left of the apron of fat."""
    L, w = s.L, s.w; f = s.F2; X, Y = f.X, f.Y; no = Noise(23); cut = s.I; every = s.union([n for n in s.O if n not in ('cage', 'diaphragm')], 60.0); Zf = front_of(L, every); m = Zf > -900; s.Zf = Zf
    inside = s.out; s.inside = inside
    # the bed
    Zf_ = front_of(L, s.union([n for n in s.O if n not in ('cage', 'diaphragm', 'kidneyL', 'kidneyR')], 60.0)); m_ = Zf_ > -900   # (a kidney lies behind its own fat: where nothing else is in front of it the bed goes over it)
    Zh = healed(Zf_, m_, 5.0); far = ndi.distance_transform_edt(~m_, return_indices=True)[1]; Zh = np.where(np.isfinite(Zh), Zh, Zf_[far[0], far[1]]); Zh = np.where(m_, np.minimum(Zh, Zf_), Zh); Zh = ndi.gaussian_filter(Zh, 2.0)
    fat = lumps(X, Y, 15, 3) * 4.6 + lumps(X, Y, 7, 4) * 1.3 + 2.0 * no.fbm(np.column_stack([X.ravel() / 30, Y.ravel() / 30, 0 * X.ravel()]).astype(F), 1.0, 3).reshape(X.shape); chest = smoothstep(*((1092, 1116) if w else (1226, 1256)), Y); depth = 7.5 + 4 * chest; col_ = front_of(L, s.union(['colon'], 9.0)) > -900; dc = ndi.distance_transform_edt(~col_) * H; s.fatty = np.clip(smoothstep(22, 7, dc) + smoothstep(.12, .5, no.fbm(np.column_stack([X.ravel() / 34, Y.ravel() / 34, 0 * X.ravel() + 3]).astype(F), 1.0, 2).reshape(X.shape)) * .9, 0, 1); Zb = Zh - depth + fat * (.22 + .78 * s.fatty)
    lo_ = s.wallz - 56 + .8 * fat - 300 * smoothstep(.02, .5, chest); Zb = np.maximum(Zb, lo_) + 5 * np.exp(-np.abs(Zb - lo_) / 5) * (chest < .3)   # (nowhere in the belly a hole deeper than this: fat fills it)
    k = smoothstep(30, 0, -inside); k2 = smoothstep(11, 0, -inside); Zb = Zb * (1 - k) + np.maximum(Zb, np.minimum(s.rimz - 3, Zh - 3)) * k; Zb = Zb * (1 - k2) + np.maximum(Zb, s.rimz - 3) * k2; Zb = np.where(inside > 0, np.minimum(Zb, s.wallz - 1.5), Zb); s.bed = Zb.astype(F); s.chesty = chest
    s.Zh = Zh
    s.sheets = {}; fringe(s); apron(s)

def tree2(R, p, a, w, length, ok, turn, split, least=.30, wig=.16, spread=(.45, .95), kids=(.5, .75)):
    """A vessel and its branches in the plane: [(places n x 2, radius n)]."""
    out, more, P, W, l, w0, p = [], [], [np.array(p, float)], [w], 0, w, np.array(p, float)
    while l < length and w > least:
        a += R.normal() * wig + turn(p, a); q = p + np.array([np.cos(a), np.sin(a)]) * 2.0
        if not ok(q): break
        p = q; l += 2.0; w = w0 * (1 - .72 * l / length); P.append(p); W.append(w)
        if R.random() < 2.0 / split and l > 5: more.append((p, a + R.choice([-1, 1]) * R.uniform(*spread), w * R.uniform(*kids), (length - l) * R.uniform(.45, .85)))
    if len(P) > 3: out.append((np.array(P), np.array(W)))
    for k in more: out += tree2(R, *k, ok, turn, split * .8, least, wig, spread, kids)
    return out

def fringe(s):
    """What is left of the great omentum where it was cut from the stomach: a narrow cord of fat in small lobes along the long curve, half sunk in the crease under it. (The apron itself, folded up out of the way, read as cut-out dough whichever way it was made: a surgeon who wants to see the bowel takes it off along this line.)"""
    (_, c), z, mid = curves(s); no = Noise(41); R = rng(5); q = along(np.column_stack([c, z(c)]), 1.0); n = len(q); g = norm(np.gradient(q[:, :2], axis=0)); o = np.column_stack([-g[:, 1], g[:, 0]]); o *= np.sign(((q[:, :2] - mid) * o).sum(1).mean()) or 1; B = []; i = .05 * n
    while i < .93 * n:
        j = int(i); big = np.interp(j / n, [.05, .14, .5, .84, .93], [.45, .85, 1.0, .9, .4]) * (1 + .30 * float(no.fbm(np.array([[j / 26, 3, 0]], F), 1.0, 2)[0])); a = R.uniform(2.6, 3.9) * big
        for row in ((0, 1) if R.random() < .62 else (0,)): u = q[j, :2] + o[j] * (2.6 + row * 3.4 * big + R.normal() * .8) + g[j] * R.normal() * 1.2; B.append([*u, q[j, 2] - 2.6 - 2.2 * row + R.normal() * .5, a * (1 - .22 * row)])
        i += a * R.uniform(.80, 1.15)
    B = np.array(B); b = s.L.box(B[:, :3].min(0) - 9, B[:, :3].max(0) + 9); Y = s.L.xyz(b); d = np.full(Y.shape[:3], 30.0, F); o0 = np.array([v.start for v in b])
    for x, y, z_, a in B: c_ = np.round((np.array([x, y, z_]) - s.L.lo) / H).astype(int) - o0; k = int(a / H) + 5; w = tuple(slice(max(v - k, 0), v + k + 1) for v in c_); d[w] = smin(d[w], np.linalg.norm(Y[w] - np.array([x, y, z_], F), axis=-1) - a, 1.5)
    d = s.within(b, d + .45 * no.fbm(Y / 5.5, 1.0, 2) - .2, 2.0, 1.5); s.put('omentum', b, d, 'hard'); print('fat along the long curve:', len(B), 'lobes', flush=True)

def apron(s):
    """The apron of fat (the greater omentum), drawn up as a surgeon lays it: a hand's breadth of it hangs from the crosswise bowel over the first loops: one soft sheet of small round lobules, a few millimetres thick, its lower edge a slow line, thick and closed. (With windows and a ragged edge it read as dry leaves.)"""
    f, L, w = s.F2, s.L, s.w; X, Y = f.X, f.Y; no = Noise(133); c = front_of(L, s.union(['colon'], 9.0)); m = c > -900; mx = s.I[:, 0].mean(); xs = f.x; yb = np.full(len(xs), np.nan); yt = yb.copy()
    for i, x in enumerate(xs):
        j = np.where(m[i])[0]
        if abs(x - mx) > (78 if w else 88) or not len(j): continue
        e = len(j) - 1
        while e and j[e] - j[e - 1] == 1: e -= 1
        if (j[-1] - j[e]) * H < 75: yb[i] = f.y[j[e]]; yt[i] = f.y[j[-1]]
    ok = np.isfinite(yb)
    if ok.sum() < 30: print('no crosswise bowel to hang the apron on'); return
    yb = ndi.gaussian_filter1d(ndi.median_filter(np.interp(xs, xs[ok], yb[ok]), 15), 7, mode='nearest'); a, b_ = xs[ok].min(), xs[ok].max(); one = lambda t, o: no.fbm(np.column_stack([t, 0 * t + o, 0 * t]).astype(F), 1.0, 2)
    long = (48 if w else 56) + 15 * one(xs / 60, 1) + 4 * one(xs / 26, 5); long = long * (.16 + .84 * np.sqrt(np.clip(1 - ((xs - (a + b_) / 2) / ((b_ - a) / 2 + 4)) ** 2, 0, 1))); low = yb - np.maximum(long, 9.0)
    Z = ndi.gaussian_filter(ndi.grey_closing(np.where(s.Zf > -900, s.Zf, s.Zh), size=(21, 21)), 4.0); Z = np.maximum(Z, ndi.gaussian_filter(np.where(s.Zf > -900, s.Zf, s.Zh), 2.0) + .3); lob = lumps(X, Y, 13, 21); lob2 = lumps(X, Y, 7, 22); n2 = lambda q, o: no.fbm(np.column_stack([X.ravel() / q, Y.ravel() / q, 0 * X.ravel() + o]).astype(F), 1.0, 2).reshape(X.shape)
    edge = smin(smin(Y - low[:, None], X - a, 12.0), b_ - X, 12.0); T = (1.15 + 1.25 * lob + .55 * lob2 + .7 * np.exp(-((edge - 5) / 4.0) ** 2)) * np.sqrt(np.clip(edge / 5.0, 0, 1)); T = np.where(edge > 0, T, edge * 1.2); T = np.minimum(T, (yb[:, None] + 13 - Y) * .8); T = np.where(T > -6, ndi.gaussian_filter(T, .7), T)
    Z = Z + .5 + .45 * np.maximum(T, 0); k = T > -2.5; q = np.argwhere(k); z = Z[k]; box = L.box([xs[q[:, 0].min()] - 3, f.y[q[:, 1].min()] - 3, z.min() - 6], [xs[q[:, 0].max()] + 3, f.y[q[:, 1].max()] + 3, z.max() + 6]); zz = L.lo[2] + np.arange(box[2].start, box[2].stop) * H; d = np.abs(zz[None, None] - Z[box[0], box[1]][..., None]) - T[box[0], box[1]][..., None]; d = np.maximum(d, s.cave[box] - 4.0); d = s.within(box, ndi.gaussian_filter(d.astype(F), .55), 2.0, 1.5); s.put('omentum_apron', box, d, 'hard'); s.apron = (np.where(T > .1, Z + np.maximum(T, 0), -999), T > 1.0, yb, (a, b_)); print('apron: long', np.round(np.quantile(long[ok], [0, .5, 1])).tolist(), 'mm', flush=True)

def curves(s, M=None):
    """The stomach's short curve and its long one, as lines in the front's plane, from the gullet to the bowel; how high its front lies there; its middle. M: how far forward it comes. Kept: what is joined to it later does not move them."""
    from skimage import measure
    if hasattr(s, 'curved'): return s.curved
    f = s.F2; M = front_of(s.L, s.union(['stomach'], 9.0)) if M is None else M; m = M > -900; lab, k = ndi.label(m); m = lab == 1 + np.argmax(np.bincount(lab.ravel())[1:]); e = ndi.gaussian_filter(np.where(m, ndi.distance_transform_edt(m), -ndi.distance_transform_edt(~m)) * H, 2.0); Mf = ndi.gaussian_filter(np.where(m, M, M[tuple(ndi.distance_transform_edt(~m, return_indices=True)[1])]), 1.0); z = lambda p: ndi.map_coordinates(Mf, ((np.asarray(p) - [f.x[0], f.y[0]]) / H).T, order=1, mode='nearest')
    c = max(measure.find_contours(e, 5.0), key=len)[:-1]; c = np.column_stack([f.x[0] + c[:, 0] * H, f.y[0] + c[:, 1] * H]); b, d = s.O['gullet']; g = s.L.xyz(b)[d < 0]; g = g[g[:, 1] < g[:, 1].min() + 8].mean(0)[:2]; a = int(np.argmin(((c - g) ** 2).sum(1))); y = c[:, 1]; p = int(np.argmin(c[:, 0] + .25 * (c[:, 1] - y.min())))
    A = np.roll(c, -a, 0); q = (p - a) % len(c); parts = [A[:q + 1], np.concatenate([A[q:], A[:1]])[::-1]]; parts.sort(key=len); s.curved = (parts, z, c.mean(0)); return s.curved
def folded(s, b, d):
    """The stomach as it lies half empty: soft folds that run along it from top to outlet, stronger towards its long curve, here and there none."""
    (a, c), _, _ = curves(s); X = s.L.xyz(b); q = X[..., :2].reshape(-1, 2); u, v = cKDTree(a).query(q, workers=3)[0], cKDTree(c).query(q, workers=3)[0]; t = (u / (u + v + 1e-3)).reshape(d.shape).astype(F); no = Noise(151); w = 7.2 * t + .95 * no.fbm(X / 62, 1.0, 2); r = np.sin(2 * np.pi * w); r = np.sign(r) * np.abs(r) ** .8
    return (d + (.12 * r * np.clip(.62 + .95 * no.fbm(X / 40 + 7, 1.0, 1), 0, 1.25) * smoothstep(.02, .30, t) + .35 * no.fbm(X / 8, 1.0, 2)) * smoothstep(-30, 0, d)).astype(F)
def arcades(s, ok, R):
    """The stomach's two rows of vessels: from where the gullet comes in to where the bowel leaves, one along the long curve, one along the short, an artery and a vein side by side; from both, branches that wind over its front towards the middle, fork, thin out and never cross. ok: where it is in sight."""
    parts, z, mid = curves(s); out = []; taken = [np.array([[1e4, 1e4]])]
    def keep(P, W, kind, sink=.2):   # (only where it is in sight, its ends dipping under)
        v = ok(P); lab, k = ndi.label(v)
        for i in range(1, k + 1):
            w = np.where(lab == i)[0]
            if len(w) < 5: continue
            u = np.arange(len(w)) / len(w); h = ndi.gaussian_filter1d(z(P[w]), 1.2, mode='nearest') - W[w] * sink - .5 * smoothstep(.8, 1, u); out.append((np.column_stack([P[w], h]), W[w], kind, 'stomach'))
    for long, q in zip((False, True), parts):
        q = along(q, 2.4)[4:-4]; q = q + ndi.gaussian_filter1d(R.normal(size=q.shape), 7, axis=0, mode='nearest') * 7; n = norm(np.gradient(q, axis=0)); n = np.column_stack([-n[:, 1], n[:, 0]]); n *= np.sign(((mid - q) * n).sum(1).mean()) or 1; t = np.linspace(0, 1, len(q)); w0 = 1.15 if long else .95
        side = -2.2 + 2.6 * ndi.gaussian_filter1d(R.normal(size=len(q)), 5, mode='nearest') * 2.2; keep(q + n * side[:, None], .74 * w0 * np.interp(t, [0, .5, 1], [1, .7, .9]), 'art' if long else 'vein', .55)   # (one, which weaves about the edge and is gone behind it half the way: two side by side read as piping)
        i = 5
        while i < len(q) - 5:
            kind = ('art', 'vein')[int(R.random() < .4)]; todo = [(q[i], np.arctan2(n[i][1], n[i][0]) + R.normal() * .25, w0 * R.uniform(.46, .66), R.uniform(46, 78) if long else R.uniform(26, 44), 0)]
            while todo:
                p0, an, w, l, deep = todo.pop(0); P, W, r, ph, fork = [p0], [w], 0, R.uniform(0, 6.3), R.uniform(.30, .55) * l; old = cKDTree(np.concatenate(taken)); drift = R.normal() * .012
                while r < l:
                    an += drift + .13 * np.cos(r / 4.2 + ph) + R.normal() * .03; p1 = p0 + np.array([np.cos(an), np.sin(an)]) * 1.8
                    if r > 5 and old.query(p1)[0] < 3.6: break
                    p0 = p1; r += 1.8; P.append(p0); W.append(max(w * (1 - .72 * r / l), .17))
                    if r > fork and deep < 3: g = R.choice([-1, 1]); todo.append((p0, an + g * R.uniform(.45, .75), W[-1] * .82, (l - r) * R.uniform(.75, 1.05), deep + 1)); an -= g * .22; fork = r + R.uniform(.28, .5) * l
                if len(P) > 5: keep(np.array(P), np.array(W), kind); taken.append(np.array(P))
            i += int(R.integers(7, 12))
    return out
def mesentery(s):
    """The web the bowel hangs on: a thin fatty sheet from its border back towards the root, ruffled as the bowel winds more tightly than the web is long."""
    C = s.cl['gut'][:, :3]; root = np.array([-10, 985, -30.0] if s.w else [4, 1120, -50.0]); t = norm(np.gradient(C, axis=0)); q = root - C; q = q - t * (q * t).sum(1)[:, None]; q = norm(np.column_stack([ndi.gaussian_filter1d(norm(q)[:, i], 16, mode='nearest') for i in range(3)])); no = Noise(19); u = np.arange(len(C)); k = u[::5]; b = np.cross(t, q); wave = no.fbm(np.column_stack([k / 26, 0 * k, 0 * k]).astype(F), 1.0, 2); far = 25 + 9 * wave; rows = []; r0 = s.gutr
    for a, f in ((0, 0), (1, .34), (2, .68), (3, 1.0)): z = r0 * .9 + far * f; rows.append(C[k] + q[k] * z[:, None] + b[k] * ((2.6 * np.sin(k / 7.0 + 2 * wave) * f)[:, None]))
    V = np.stack(rows); m, n = V.shape[:2]; th = np.array([1.2, .9, .9, .5])[:, None, None]; nb = b[k][None]; V = np.concatenate([V + nb * th, V - nb * th]).reshape(-1, 3); T = []
    for side, o in ((0, 1), (1, -1)):
        for a in range(m - 1): i = np.arange(n - 1); x = (side * m + a) * n + i; T += [np.column_stack([x, x + n, x + 1])[:, ::o], np.column_stack([x + 1, x + n, x + n + 1])[:, ::o]]
    a, c = (m - 1) * n + np.arange(n - 1), (2 * m - 1) * n + np.arange(n - 1); T += [np.column_stack([a, c, a + 1]), np.column_stack([a + 1, c, c + 1])]; T = np.concatenate(T); v = V[T[:n - 1]]; w = np.cross(v[:, 1] - v[:, 0], v[:, 2] - v[:, 0]); return Mesh(V.astype(F), T if (w * nb[0][:n - 1]).sum(1).mean() > 0 else T[:, ::-1])

def strands(s):
    """Vessels that lie on things, as lines with a width: [(places n x 3, radius n, 'art' or 'vein', whose)]. Drawn here: along the stomach's long curve with twigs up its front."""
    f, L, w = s.F2, s.L, s.w; soft = [n for n in s.O]; tops = {n: front_of(L, s.union([n], 9.0)) for n in ('stomach', 'colon')}; Zo = front_of(L, s.union([n for n in s.O], 9.0)); out = []; R = rng(12)
    z = lambda M, p: ndi.map_coordinates(np.where(M > -900, M, -200), ((np.asarray(p) - [f.x[0], f.y[0]]) / H).T, order=1); own = lambda n, p: z(tops[n], p) > z(Zo, p) - 1.2
    def walk(M, p, a, wd, length, ok, turn=None, kinds='art', who='stomach', least=.32, split=16.0, wig=.22, lift=.05):
        P, W = [p], [wd]; l = 0; kids = []; w0 = wd
        while l < length and wd > least:
            a += R.normal() * wig + (turn(p, a) if turn else 0); q = p + np.array([np.cos(a), np.sin(a)]) * 2.4
            if not ok(q[None])[0]: break
            p = q; l += 2.4; wd = w0 * (1 - .80 * l / length); P.append(p); W.append(wd)
            if R.random() < 2.4 / split: g = R.choice([-1, 1]); kids.append((p, a + g * R.uniform(.45, .95), wd * R.uniform(.5, .75), (length - l) * R.uniform(.5, .9)))
        if len(P) > 3:
            P, W = np.array(P), np.array(W); h = ndi.gaussian_filter1d(z(M, P), 1.2, mode='nearest'); dip = ndi.gaussian_filter1d(R.normal(size=len(P) + 40), 5)[20:-20] * (.45 if who == 'fat' else .9); h = h + W * lift + dip - 1.6 * smoothstep(.65, 1, np.arange(len(P)) / len(P)); out.append((np.column_stack([P, h]), W, kinds, who))
        for k in kids: walk(M, *k, ok, None, kinds, who, least, split * .8, wig, lift)
    out += arcades(s, lambda q: own('stomach', q), R)
    if hasattr(s, 'apron'):   # (the apron's own vessels: straight down from the crosswise bowel, forking, an artery and its vein by turns)
        Z, on, yb, (a, b) = s.apron; Zs = np.where(Z > -900, Z, ndi.gaussian_filter(np.where(Z > -900, Z, 0), 3) / np.maximum(ndi.gaussian_filter((Z > -900).astype(F), 3), 1e-3)); in_ = lambda q: ndi.map_coordinates(on.astype(F), ((np.asarray(q) - [f.x[0], f.y[0]]) / H).T, order=1) > .5
        for i, x in enumerate(np.arange(a + 14, b - 10, 27.0)): x = x + R.normal() * 5; p = np.array([x, np.interp(x, f.x, yb) - 3.0]); walk(Zs, p, -np.pi / 2 + R.normal() * .2, R.uniform(.52, .74), R.uniform(40, 66), in_, lambda p, g: .10 * np.sin(-np.pi / 2 - g), 'art' if i % 2 else 'vein', 'fat', .30, 13.0, .14)
    return out

def falx(s):
    """On the liver: the fold that held it to the front wall and the midriff, cut free with the wall and fallen over to the left lobe: a thin sheet, low on the dome, broad below, and in its free edge the round cord, which comes out of the notch in the liver's edge and is cut off short, fading. -> (sheet, cord)"""
    f, L, w = s.F2, s.L, s.w; Z = front_of(L, s.union(['liver'], 9.0)); Zo = front_of(L, s.union(list(s.O), 9.0)); no = Noise(77); x0 = 2.0 if w else 6.0; sam = lambda M, x, y: ndi.map_coordinates(M, np.array([(np.asarray(x, float).ravel() - f.x[0]) / H, (np.asarray(y, float).ravel() - f.y[0]) / H]), order=1, mode='nearest').reshape(np.shape(x)); one = lambda M, x, y: float(sam(M, np.array([x]), np.array([y]))[0])
    ok = [y for y in np.arange(f.y[0] + 5, f.y[-1] - 5, 2.0) if one(Z, x0 - .03 * (y - 1150), y) > -300]; y1, y0 = max(ok) - 3, min(ok) + 2; n = int((y1 - y0) / 1.6); t = np.linspace(0, 1, n); y = y1 + (y0 - y1) * t; Zs = ndi.gaussian_filter(np.where(Zo > -900, Zo, -60), 1.4); x = x0 - 6 * t + 3.0 * np.sin(t * 5 + 1) * t; wob = no.fbm(np.column_stack([y / 21, 0 * y, 0 * y + 3]).astype(F), 1.0, 2); w2 = no.fbm(np.column_stack([y / 8, 0 * y, 0 * y + 9]).astype(F), 1.0, 1)
    wide = np.interp(t, [0, .10, .35, .70, .93, 1], [.3, 1.8, 3.4, 5.0, 6.4, 5.0]) * (1 + .22 * wob); a = np.linspace(0, 1, 11)[:, None]; sx = x[None] + wide[None] * (a - .16 * np.sin(np.pi * a) * (1 + wob[None])); sy = y[None] + (1.6 * w2[None] - 3.0 * smoothstep(.6, 1, t)[None]) * a; arch = (.30 * wide[None] * np.sin(np.pi * np.clip(a / .75, 0, 1)) ** 1.0 * (1 + .5 * wob[None])) + .9 * np.sin(y[None] / 4.2 + 3 * wob[None]) * a * (1 - .4 * a); sz = np.maximum(sam(Zs, sx, sy), sam(Zo, sx, sy) - .3) + .7 * smoothstep(0, .12, a) + np.maximum(arch, 0) - 1.6 * (1 - smoothstep(0, .08, a)); P = np.stack([sx, sy, sz], -1)
    m = AL.sheet(P, .9 - .45 * a);  q = np.tile(np.repeat(a[:, 0], n), 2); AL.dyed(m, '#84392c', .92 - .52 * smoothstep(.25, 1.0, q))   # (at its foot the liver shows through it)
    e = P[-1]; i0 = int(.30 * n); r = np.interp(t[i0:], [.30, .5, .9, 1], [.3, .9, 1.4, 1.5]); down = e[-1] + np.array([[-1.0, -3, 0], [-2.0, -6, 0], [-2.6, -9, 0], [-2.8, -12, 0]]); down[:, 2] = [max(one(Zo, a_, b_), -20) + u_ for (a_, b_), u_ in zip(down[:, :2], (1.6, .8, -1.0, -4.0))]; q = np.column_stack([np.concatenate([e[i0:], down]), np.concatenate([r, [1.5, 1.5, 1.5, 1.4]])]); return m, AL.cord(q, 3, sides=10, step=1.8)   # (it goes down between liver and bowel: cut off free it ended in a dark point like a pencil's)

def drape(s, Z, keep): return drape_on(s.F2.X, s.F2.Y, Z, keep)
def drape_on(X, Y, Z, keep):
    """A height field as a skin of triangles, where keep."""
    n, m = X.shape; V = np.column_stack([X.ravel(), Y.ravel(), Z.ravel()]); i = np.arange(n * m).reshape(n, m); a, b, c, d = i[:-1, :-1].ravel(), i[1:, :-1].ravel(), i[1:, 1:].ravel(), i[:-1, 1:].ravel(); q = (keep[:-1, :-1] & keep[1:, :-1] & keep[1:, 1:] & keep[:-1, 1:]).ravel(); T = np.concatenate([np.column_stack([a, b, c])[q], np.column_stack([a, c, d])[q]]); u = np.unique(T); k = np.full(len(V), -1); k[u] = np.arange(len(u)); return Mesh(V[u], k[T])

COL = {'lung': '#d9a0a0', 'liver': '#6a2719', 'gall': '#7c9464', 'spleen': '#5a1f35', 'pancreas': '#d8b070', 'kidney': '#8a3020', 'bladder': '#d8b0a0', 'duo': '#d99080', 'colon': '#c98a72', 'uterus': '#d9808a', 'tubes': '#d9808a', 'ovar': '#e8d0c0', 'prostate': '#c98a5e', 'stomach': '#e0a090', 'gullet': '#c07a62', 'gut': '#e09a88', 'heart': '#8a2018', 'aorta': '#d8c0a0', 'cava': '#584070', 'pulm': '#b08090', 'airway': '#d8d0c0', 'appendix': '#d99080', 'bed': '#e0b050', 'tags': '#e0b050', 'diaphragm': '#8a2a20', 'cage': '#e0cbb0', 'omentum': '#e8c060', 'thymus': '#e0b878'}
def quick(s, names=None, h=2.2):
    ms = []
    for n in names or s.O:
        b, d = s.O[n]; G = s.L.grid(b, d); q = max(1, 1)
        from skimage import measure
        if d.min() >= 0: continue
        v, f, *_ = measure.marching_cubes(np.pad(d, 1, constant_values=9), 0, step_size=1); ms.append((Mesh((v - 1) * H + G.lo, f), next(c for q, c in COL.items() if n.startswith(q))))
    ms.append((drape(s, s.bed, (s.inside < 7) & (s.chesty < .6)), COL['bed']))
    for n, (Z, r) in s.sheets.items(): ms.append((drape(s, Z, r < 5), '#e8c060'))
    return ms

if __name__ == '__main__':
    k = sys.argv[1]; s = shape(k); ms = quick(s); at = (0, 1090 if s.w else 1220, 0)
    for i, c in enumerate([(0, 0, 1), (.7, 0, .7), (-.7, 0, .7)]): look(ms, f'a{i}.png', cam=c, at=at, high=620, size=(620, 900), ao=12)
    from PIL import Image
    im = Image.new('RGB', (1860, 900))
    for i in range(3): im.paste(Image.open(f'{LOOK}/a{i}.png'), (620 * i, 0))
    im.save(f'{LOOK}/shape1_{k}.jpg', quality=90)
