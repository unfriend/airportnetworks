"""What only the glass figures show of the insides, both bodies: the organs whole and light (the opened body's are held behind its wall, its lungs have fallen back: right to look into, wrong to look
through), the vessels of the trunk as fine trees, the bones of the trunk as an outline. -> data/organs_glass.bin
And of the opened figures the organs that come forward whole when one goes up to them, finer and with their ends. -> data/organs_whole_w.bin, organs_whole_m.bin
  node tools/forms/python.mjs packages/inside/src/models/organs_glass.py [w | m]     (after organs.py has kept the bowels' shapes; with one letter only that body is made anew; --lines: vessels and bones alone)
Organs, the trunk's vessels, pelvis: Human Reference Atlas, united female and male v1.10 (CC BY 4.0, HuBMAP). Stomach, gullet, ribs, spine, breastbone, collar and shoulder bones: BodyParts3D 4.0 (CC BY 4.0,
(c) The Database Center for Life Science), fitted to both by fit.json. The bowels' course and the vessels of neck, arms and legs: ours, along the bones the skin's set stands on (data/shell.bin). A place of the frame all the organs are made in goes into the figure as organs.py's do."""
import pickle, sys, gzip, json, struct
from organs import *
import organs_shape as S
ART = r'aortic_arch|ascending_aorta|descending_aorta|common_carotid|subclavian_artery|brachiocephalic_artery|celiac|hepatic_artery|splenic_artery|mesenteric_artery|colic_artery|Drummond|sigmoid_artery|rectal_artery|uterine_artery|pulmonary_(trunk|artery)'
VEIN = r'vena_cava|portal|hepatic_vein|splenic_vein|mesenteric_vein|colic_vein|sigmoid_vein|rectal_vein|sacral_vein|uterine_vein|pulmonary_vein|pancreaticoduodenal_vein'
NOT = r'ophthalm|opthalm|retinal|ciliary|cystic|kidney|lacent|valve|Allen'
def welded(L):
    """Pieces as one skin, corners that lie on each other made one."""
    o = []
    for _, V, T in L:
        u, i = np.unique(np.round(V * 20).astype(np.int64), axis=0, return_inverse=True); i = i.ravel(); c = np.zeros((len(u), 3)); np.add.at(c, i, V); c /= np.bincount(i)[:, None]; t = i[T]; t = t[(t[:, 0] != t[:, 1]) & (t[:, 1] != t[:, 2]) & (t[:, 2] != t[:, 0])]; o.append(Mesh(c.astype(F), t))
    return o
def share(L, tris, most=.5):
    """Thinned together: each piece keeps a share by the root of its skin."""
    a = np.array([np.sqrt(np.linalg.norm(np.cross(m.pos[m.idx[:, 1]] - m.pos[m.idx[:, 0]], m.pos[m.idx[:, 2]] - m.pos[m.idx[:, 0]]), axis=1).sum()) for m in L]); a /= a.sum(); out = []
    for m, s in zip(L, a): q = simplify(m, max(12, int(tris * s))); q.normals(); out.append(q)
    return out
def placed(k, m): n = m.nrm; q = Mesh(home(k, m.pos).astype(F), m.idx, norm(home(k, m.pos + n * .5) - home(k, m.pos - n * .5)).astype(F)); q.at = m.at; return q
# the organs, whole: (paint's name, triangles)
SHARES = dict(liver=2600, lungRU=1000, lungRM=600, lungRL=1000, lungLU=1300, lungLL=1000, gall=260, spleen=560, pancreas=640, kidneyL=560, kidneyR=560, bladder=460, duo=520, uterus=560, tubes=320, ovaries=200, prostate=380, stomach=1800, gullet=300, airway=700, airwaytop=420, colon=4600, gut=8200)
def lone(s):
    """The stomach by itself, as it was before its neighbours pressed on it; a finger further back, so that all of its front lies on the lattice."""
    w, L = s.w, s.L; st = [(q[0], boned(s.k, q[1]), q[2]) for q in s.B.parts('stomach')]; y1, down, fwd = (1222, 1.46, 4) if w else (1345, 1.3, 0)
    for q in st: h = (y1 - q[1][:, 1]) / 130; q[1][:, 1] = y1 - (y1 - q[1][:, 1]) * down; q[1][:, 2] += np.interp(h, [0, .4, 1], [-22, -10, fwd]) - 22; q[1][:, 0] += np.interp(h, [0, 1], [4, 0])
    G = grid(st, S.H, 6, 1.0, False, 3.4); b = L.box(G.lo - 9, G.hi + 9); return b, (G(L.xyz(b)) - 5.0).astype(F)
def whole(k):
    """Every organ as the atlas has it, pressed flat on its neighbours and kept inside the skin, nothing cut away."""
    s = S.Body(k); w, A, L = s.w, s.A, s.L; bp = lambda n: [(q[0], boned(k, q[1]), q[2]) for q in s.B.parts(n)]
    def add(name, L_, grow, close=0, blur=1.0, kind='soft'):
        G = grid(L_, S.H, 6, close, False, blur); b = L.box(G.lo - 9, G.hi + 9); s.put(name, b, G(L.xyz(b)) - grow, kind)
    [s.put(n, b, d.copy()) for n, (b, d) in S.kept(k, 'lungs', lambda: S.LU.lungs(s)).items()]
    add('liver', A.parts('_liver/', 'ligament'), 2.0, 2.5, 1.4); add('gall', A.parts('gallbladder', 'duct'), 2.6, 1.5); add('spleen', A.parts('_spleen/', 'artery|vein'), 1.5, 2.0); add('pancreas', A.parts('_pancreas/', 'duct'), 1.0, 1.5)
    add('airway', A.parts('_trachea$|carina|main_bronchus|lobar_bronchus'), .3, 2.5, 1.0, 'hard'); add('airwaytop', A.parts('cricoid|thyroid_cartilage'), .9, 0, .8, 'hard')
    for n in ('kidneyL', 'kidneyR', 'bladder', 'duo', 'uterus', 'tubes', 'ovaries', 'prostate', 'gullet', 'heart', 'stomach'):
        q = f'{WORK}/g_{n}_{k}.pkl'
        if os.path.exists(q): b, d = pickle.load(open(q, 'rb')); s.put(n, b, d - dict(kidneyL=.5, kidneyR=.5, bladder=2.0, duo=2.0, uterus=3.0, tubes=1.2, ovaries=.8, prostate=1.0, gullet=1.0, heart=.6, stomach=5.0)[n], 'hard' if n == 'heart' else 'soft')
    b, d, C, r = pickle.load(open(f'{WORK}/colon_{k}.pkl', 'rb')); s.put('colon', b, d); s.cl = {'colon': np.column_stack([C[:, :3], r])}; b, d = pickle.load(open(f'{WORK}/loops_{k}.pkl', 'rb')); s.put('gut', b, d); s.cl['gut'] = np.column_stack([along(pickle.load(open(f'{WORK}/gut_{k}.pkl', 'rb')), 1.0)[:, :3]]); s.gutr = 9.4 if w else 10.4
    s.full = {**{n: s.O[n] for n in s.O if s.at[n] == 'soft' and n not in ('duo', 'gullet', 'liver', 'gall')}, 'stomach': lone(s), 'tags': pickle.load(open(f'{WORK}/tags_{k}.pkl', 'rb'))}; soft = [n for n in s.O if s.at[n] == 'soft']; hard = s.union([n for n in s.O if s.at[n] == 'hard']); d1 = np.full(L.n, 60, F); d2 = d1.copy(); own = np.full(L.n, -1, np.int16)
    for i, n in enumerate(soft): b, d = s.O[n]; e = d1[b]; f = d2[b]; o = own[b]; c = d < e; f[c] = e[c]; o[c] = i; e[c] = d[c]; c2 = ~c & (d < f); f[c2] = d[c2]; d1[b] = e; d2[b] = f; own[b] = o
    X = L.xyz(); cave = s.skin(X) + 9.0 + 5.0 * smoothstep(*((1110, 1170) if w else (1240, 1310)), X[..., 1])   # (skin, fat and the ribs' cage)
    for i, n in enumerate(soft): b, d = s.O[n]; other = np.where(own[b] == i, d2[b], d1[b]); f = smax(d, (d - other) / 2 + .4, 2.5); f = smax(f, -hard[b] + .8, 1.5); s.O[n] = (b, smax(f, cave[b], 8.0).astype(F))
    return s
CLOSE = dict(lungRU=3000, lungRM=2200, lungRL=2600, lungLU=3800, lungLL=2800, airway=4200, stomach=14000, spleen=2600, pancreas=2800, kidneyL=2200, kidneyR=2200, gut=26000, colon=15000, tags=4000, bladder=1800, uterus=3000, ovaries=900, prostate=1300)   # (those that come forward, where their neighbours had pressed or torn them: finer, and with their ends: the lungs on their windpipe, the stomach with gullet and duodenum, the womb with tubes and ligaments)
HOST = {'airway': 'lungs', 'ovaries': 'uterus', 'tags': 'colon'}
def swept(X, L_, near=40.0):
    """Distances to a soft tube along a line (rows x y z radius), joined smoothly; the line comes 1 mm apart."""
    d, i = cKDTree(L_[:, :3]).query(X.reshape(-1, 3), distance_upper_bound=near, workers=3); i = np.minimum(i, len(L_) - 1); return np.where(np.isfinite(d), d - L_[i, 3], near).reshape(X.shape[:-1]).astype(F)
def bend(P, sm=9): q = along(np.asarray(P, float), 1.0); q = np.column_stack([ndi.gaussian_filter1d(q[:, i], sm, mode='nearest') for i in range(4)]); return along(q, 1.0)
def with_ends(s, b, d):
    """The stomach with a piece of the gullet and the first bend of the bowel, both cut clean across: one looks into them. s.ends: how far a place lies from either (to colour them)."""
    (short, long), z, mid = S.curves(s); L = s.L; X = L.xyz(b); sd = lambda p: (lambda m: float(X[..., 2][m].mean()) if m.any() else 0.0)((d < 0) & (np.hypot(X[..., 0] - p[0], X[..., 1] - p[1]) < 9)); a, p = short[0], short[-1]; ina, inp = a + norm(mid - a) * 13, p + norm(mid - p) * 16; za, zp = sd(ina), sd(inp)
    lo = np.minimum(X.reshape(-1, 3).min(0), [p[0] - 62, p[1] - 118, zp - 50]); hi = np.maximum(X.reshape(-1, 3).max(0), [a[0] + 10, a[1] + 92, za + 20]); g = L.grid(b, d); b2 = L.box(lo, hi); Y = L.xyz(b2); d2 = g(Y); inside = np.ones(d2.shape, bool)
    for q, sl in enumerate(b2): c = np.arange(sl.start, sl.stop); m = (c >= b[q].start + 1) & (c < b[q].stop - 1); inside &= m.reshape([-1 if i == q else 1 for i in range(3)])
    d2 = np.where(inside, d2, 30.0).astype(F); g_ = bend([(ina[0], ina[1], za, 13), (a[0] - 4, a[1] + 14, za - 3, 11), (a[0] - 12, a[1] + 42, za - 9, 9.6), (a[0] - 17, a[1] + 78, za - 14, 9.6)]); u_ = bend([(inp[0], inp[1], zp, 14), (p[0] - 6, p[1] + 3, zp - 3, 10.5), (p[0] - 26, p[1] + 9, zp - 10, 14), (p[0] - 44, p[1] - 8, zp - 18, 13.5), (p[0] - 47, p[1] - 48, zp - 24, 13), (p[0] - 34, p[1] - 84, zp - 24, 12.5), (p[0] + 2, p[1] - 98, zp - 20, 12.5), (p[0] + 34, p[1] - 96, zp - 14, 12)]); no = Noise(29); f = np.full(d2.shape, 60.0, F)
    for q, tuck in ((g_, .9), (u_, 1.1)):
        i = np.arange(len(q)); q = q.copy(); q[:, 3] += tuck * no.fbm(np.column_stack([i / 9.0, 0 * i, 0 * i + tuck]).astype(F), 1.0, 2) - (1.3 * np.abs(np.sin(i / 5.2)) ** 3 if q is not g_ and tuck > 1 else 0); t = norm(q[-1, :3] - q[-6, :3]); e = swept(Y, q); cut = ((Y - q[-1, :3].astype(F)) @ t.astype(F)); e = smax(e, cut + 1.0, .8); th = np.arctan2(*[((Y - q[-1, :3].astype(F)) @ v.astype(F)) for v in (lambda u: (u, np.cross(t, u)))(norm(np.cross(t, [.3, .2, 1.0])))]); bore = swept(Y, np.column_stack([q[-26:, :3], np.maximum(q[-26:, 3] - 3.6, 2)])) + 1.5 * np.sin(5 * th + 1) * smoothstep(3, 8, np.linalg.norm(Y - q[-1, :3].astype(F), axis=-1) + 3); f = np.minimum(f, e); d2 = smin(d2, e, 8.0); d2 = np.maximum(d2, np.where(cut > -24, -bore, -30))
    s.ends = L.grid(b2, f.astype(F)), g_, u_; return b2, d2.astype(F)
def adnexa(s, tris=5200):
    """What hangs on the womb: its two tubes, thin at the womb and wide at the far end, where a crown of fringes opens over the ovary; the ovary's cord, the round cord cut short in front, and the thin fold of lining in which all of it hangs. -> [(paint's name, skin)]"""
    V = lambda n: (lambda b, d: s.L.xyz(b)[d < 0])(*s.O[n]); U, O_ = V('uterus'), V('ovaries'); no = Noise(83); R = rng(31); out = []; yb, yt = U[:, 1].min(), U[:, 1].max(); mx = np.median(U[:, 0]); top = U[U[:, 1] > yt - .5 * (yt - yb)]
    for sg in (1, -1):
        c = top[np.argsort(-sg * top[:, 0])[:30]].mean(0) - [sg * 2.5, 0, 0]; o = O_[(O_[:, 0] - mx) * sg > 0]; oc = o.mean(0); r_ = np.ptp(o, axis=0).max() / 2; A_ = np.array([sg, 1.0, 1.0])
        q = np.array([[*c, 2.4], [*(c + A_ * [10, 3, 2]), 2.0], [*(c * .55 + oc * .45 + A_ * [0, 13, 4]), 2.4], [*(oc + A_ * [-2, r_ + 11, 5]), 3.8], [*(oc + A_ * [r_ + 9, r_ * .7 + 6, 7]), 4.9], [*(oc + A_ * [r_ + 12, -4, 11]), 5.0], [*(oc + A_ * [r_ + 4, -r_ * .55 - 3, 14]), 5.6]]); L_ = bend(q, 7); i = np.arange(len(L_)); wig = smoothstep(.12, .4, i / len(L_)) * smoothstep(1.0, .86, i / len(L_)); L_[:, 1] += 2.6 * np.sin(i / 5.6) * wig; L_[:, 2] += 1.8 * np.cos(i / 6.7) * wig; L_[:, 3] += .5 * np.sin(i / 3.1) * wig
        tb = tube(L_[::2, :3], L_[::2, 3], sides=12, caps=False); fr = [tb]; e, t = L_[-1, :3], norm(L_[-1, :3] - L_[-7, :3]); u = norm(np.cross(t, [0, 0, 1.0])); v = np.cross(t, u)
        for ring, (n, l0, l1, open_) in enumerate(((11, 11, 19, 1.25), (8, 7, 12, .6))):
            for a in range(n):
                th = 2 * np.pi * (a + .5 * ring + R.normal() * .12) / n; o_ = np.cos(th) * u + np.sin(th) * v; l = R.uniform(l0, l1) * (1.5 if ring == 0 and a == 0 else 1); w = np.linspace(0, 1, 9)[:, None]; curl = R.normal(size=3) * 2.4; P = e - t * 2.5 + o_ * (4.6 - 1.6 * ring) + (t * (l * .75) * w + o_ * l * open_ * .62 * w ** 1.6 + curl * w ** 2 - t * l * .30 * w ** 3); rr = np.interp(w[:, 0], [0, .25, .7, 1], [1.9, 2.1, 1.5, .5]); f_ = tube(P, rr, sides=6, caps=True); fr.append(f_)
        out.append(('tubes', join(fr)))
        n = len(L_); k = np.linspace(0, .90 * n, 34).astype(int); T_ = L_[k, :3] - [0, 1, 0] * 1; side = U[np.abs(U[:, 1] - (yb + .42 * (yt - yb))) < 4]; low = np.array([np.max(side[:, 0] * sg) * sg - sg * 3, yb + .42 * (yt - yb), side[:, 2].mean()]); far_ = oc + A_ * [r_ + 3, -r_ - 5, -4]; w = np.linspace(0, 1, 34)[:, None]; B_ = low * (1 - w) + far_ * w + np.array([0, -9.0, 0]) * np.sin(np.pi * w ** .8); m = 13; g = np.linspace(0, 1, m)[:, None, None]; P = T_[None] * (1 - g) + B_[None] * g; P[..., 2] += (-5.0 * smoothstep(0, .25, g[..., 0]) - 7.0 * np.sin(np.pi * g[..., 0] * .9) + 1.5 * np.sin(k / 6.0)[None] * g[..., 0] - 12 * smoothstep(.25, .02, np.linspace(0, 1, 34))[None]); nz = np.zeros_like(P); nz[..., 2] = 1; th = .55; F_ = np.concatenate([P + nz * th, P - nz * th]).reshape(-1, 3); T = []
        for q_, f_ in ((0, 1), (1, -1)):
            for a in range(m - 1): x = (q_ * m + a) * 34 + np.arange(33); T += [np.column_stack([x, x + 34, x + 1])[:, ::f_], np.column_stack([x + 1, x + 34, x + 35])[:, ::f_]]
        T = np.concatenate(T); z_ = np.cross(F_[T[:33, 1]] - F_[T[:33, 0]], F_[T[:33, 2]] - F_[T[:33, 0]])[:, 2].mean(); out.append(('lining', Mesh(F_.astype(F), T if z_ > 0 else T[:, ::-1])))
        med = oc - A_ * [r_ * .8, 0, 0]; C_ = lambda P, sm=5, sides=8: (lambda q: tube(q[::2, :3], q[::2, 3], sides=sides, caps=True))(bend(P, sm)); out.append(('tubes', join([C_([(*(c + A_ * [-9, -10, -2]), 2.2), (*(c * .5 + med * .5 + [0, -8, -3]), 1.6), (*(oc * .8 + med * .2), 1.9)]), C_([(*(c + A_ * [-11, -4, 0]), 2.4), (*(c + A_ * [-2, -6, 7]), 2.3), (*(c + A_ * [10, -11, 13]), 1.9), (*(c + A_ * [22, -23, 18]), 1.4), (*(c + A_ * [30, -38, 17]), .7)]), C_([(*(oc + A_ * [0, 4, 0]), 2.0), (*(oc + A_ * [r_ * .7, 5, -2]), 2.1), (*(oc + A_ * [r_ + 9, 7, -5]), 1.7), (*(oc + A_ * [r_ + 16, 17, -10]), .8)])])))
    return out
def cut_tube(P, r, sides=14, cut=True, two=False):
    """A vessel along the points, its far end (two: both ends) cut clean across: the pale edge of its wall, and dark within. at dark: 0 the outside, 1 within, below 0 the wall's cut edge."""
    q = along(np.column_stack([np.asarray(P, float), np.broadcast_to(r, len(P))]), 2.0); C, R_ = q[:, :3], q[:, 3]; m = tube(C, R_, sides=sides, caps=False); n = len(C); m.set(dark=np.zeros(len(m.pos))); 
    if not cut: return m
    out = [m]
    for last, c, t in [(m.pos[(n - 1) * sides:n * sides], C[-1], norm(C[-1] - C[-3]))] + ([(m.pos[:sides], C[0], norm(C[0] - C[2]))] if two else []):
        e = last - c; Q = [last, last + t * .3 - e * .05, last + t * .3 - e * .30, last - e * .36 - t * 1.0, last - e * .45 - t * 4.5, np.repeat((c - t * 5)[None], sides, 0)]; a = np.arange(sides); T = [np.column_stack([a + k * sides, (a + 1) % sides + k * sides, a + (k + 1) * sides]) for k in range(5)] + [np.column_stack([(a + 1) % sides + k * sides, (a + 1) % sides + (k + 1) * sides, a + (k + 1) * sides]) for k in range(5)]
        x = Mesh(np.concatenate(Q).astype(F), np.concatenate(T)); w = (x.nrm[sides:2 * sides] * e).sum(1).mean(); x = x if w > 0 else Mesh(x.pos, x.idx[:, ::-1]); x.set(dark=np.repeat([-.6, -1, -1, .55, 1, 1], sides)); out.append(x)
    return join(out)
def hilum(s, n):
    """Where a kidney's hollow lies in its inner border, and the way out of it."""
    from scipy.spatial import ConvexHull
    b, d = s.O[n]; X = s.L.xyz(b)[d < 0]; md = -1.0 if n[-1] == 'L' else 1.0; c = X.mean(0); E = ConvexHull(X[rng(1).permutation(len(X))[:20000]]).equations; S_ = s.L.xyz(b)[(d < 0) & (d > -S.H * 1.1)]; S_ = S_[(np.abs(S_[:, 1] - c[1]) < .28 * np.ptp(X[:, 1])) & ((S_[:, 0] - c[0]) * md > 0)]
    D_ = -(S_ @ E[:, :3].T + E[:, 3]); k = np.argsort(-D_.min(1))[:24]; h = S_[k].mean(0); o = norm(E[D_[k].argmin(1), :3].mean(0) * [1, .3, 1] + [md * .35, 0, 0]); print(n, 'hollow', h.round(), 'deep', round(float(D_.min(1)[k].mean()), 1), 'out', o.round(2), flush=True); return h, o, md
def roots(s):
    """The kidneys' plumbing, which comes forward with them: a hand's breadth of the great artery and, on its right, of the great vein, both cut across above and below; from each kidney the vein in front (hers from the left runs over the great artery), the artery behind it (the right one behind the great vein), each gathered from branches, and the funnel that narrows to the ureter on its way down. -> [(paint's name, skin)]"""
    G_ = {n[-1]: hilum(s, n) for n in ('kidneyL', 'kidneyR')}; hL, hR = G_['L'][0], G_['R'][0]; ym = (hL[1] + hR[1]) / 2; mx = (hL[0] + hR[0]) / 2; z0 = (hL[2] + hR[2]) / 2 + 12; ax, cx = mx + 11.5, mx - 12.5; line = lambda x, z, r, a, b, lean=0.0: (np.array([[x + lean * t, ym + a + (b - a) * t, z + 2.0 * np.sin(np.pi * t)] for t in np.linspace(0, 1, 9)]), r * (1 + .035 * np.sin(np.linspace(0, 1, 9) * 5 + x) + .02 * np.sin(np.linspace(0, 1, 9) * 13))); both = lambda x, z, r, up, low, lean, sides=20: (lambda a, b: [cut_tube(np.concatenate([b[0][:0:-1], a[0]]), np.concatenate([b[1][:0:-1], a[1]]), sides=sides, two=True)])(line(x, z, r, 0, up), line(x, z, r, 0, -low, lean))   # (one piece: two that met here had each its own light, a line across both vessels)
    art = both(ax, z0, 9.4, 50, 58, 1.5); vein = both(cx, z0 + 1.5, 10.6, 46, 62, -1.5); pel = []
    art.append(cut_tube(np.array([[ax, ym + 30, z0 + 6], [ax - .5, ym + 31, z0 + 13], [ax - 1, ym + 24, z0 + 20], [ax - 1, ym + 10, z0 + 24]]), np.array([4.2, 4.0, 3.7, 3.5]), sides=12))   # (the bowel's own artery, cut short)
    u, f = np.array([0, 1.0, 0]), np.array([0, 0, 1.0])
    for side, (h, o, md) in G_.items():
        M_ = np.array([md, 0, 0]); at = lambda p: h + o * p[0] + M_ * p[1] + u * p[2] + f * p[3]; way = lambda a, end, r1, sm=4: (lambda e: (e[:, :3], e[:, 3]))(bend([(*at(p), p[4]) for p in a] + [(*q[:3], q[3]) for q in end], sm)); tie = lambda P, R_, sides: cut_tube(P, R_, sides=sides, cut=False)
        if side == 'L': ve = [(ax + 13, h[1] * .4 + (ym + 14) * .6, z0 + 11, 5.2), (ax, ym + 15, z0 + 15.5, 5.2), (ax - 11, ym + 16, z0 + 13, 5.4), (cx + 4, ym + 17, z0 + 4, 5.8)]; ar = [(ax + 17, ym + 21, z0 - 2, 3.1), (ax + 3, ym + 23, z0 - 1, 3.4)]
        else: ve = [(cx - 13, h[1] * .4 + (ym + 9) * .6, z0 + 4, 5.2), (cx - 3, ym + 12, z0 + 2.5, 5.8)]; ar = [(cx - 15, ym + 17, z0 - 9, 3.0), (cx, ym + 20, z0 - 14, 3.0), (ax - 3, ym + 23, z0 - 3, 3.4)]
        P, R_ = way([(-3, 0, 0, 2, 3.6), (7, 0, 1, 4, 4.5), (13, 9, 3, 6, 5.0)], ve, 5); vein.append(tie(P, R_, 14)); P, R_ = way([(-2, 0, 4, -3, 2.0), (8, 4, 7, -3, 2.7), (13, 12, 11, -2, 2.9)], ar, 3); art.append(tie(P, R_, 12))
        for a in (1, -1): vein.append(tie(*way([(-4, 0, 11 * a, 1, 2.2), (2, 0, 8 * a, 3, 2.7), (9, 6, 2, 5, 3.0)], [], 3), 10))
        for a in (14, -6): art.append(tie(*way([(-4, 0, a, -3, 1.3), (3, 1, a * .8 + 1, -3, 1.6), (9, 6, 8, -3, 1.9)], [], 2), 10))
        pel.append(cut_tube(*way([(-4, 0, -4, -5, 6.5), (4, 0, -8, -6, 6.2), (9, 2, -15, -6, 4.6), (10, 4, -25, -5, 3.0), (9, 5, -40, -3, 2.3), (7, 7, -58, -1, 2.1), (6, 6, -76, 0, 2.1), (6, 5, -92, 0, 2.2)], [], 2)))
    return [('vein', join(vein)), ('art', join(art)), ('lining', join(pel))]
def hanging(s):
    """The large bowel as it hangs once it has come out: its last piece ran back into the pelvis, away from the eye; here it is cut across 95 mm before its end and hangs straight down. With its appendix, and the end of the small bowel that opens into it. -> [(paint's name, skin)]; s.hang: how to bend a skin so (after its light was found)"""
    b, d = s.O['colon']; C = s.cl['colon']; keep = len(C) - 95; C = C[:keep + 1]; X = s.L.xyz(b); _, i = cKDTree(s.cl['colon'][:, :3]).query(X.reshape(-1, 3), distance_upper_bound=45, workers=3); i = i.reshape(d.shape); e = norm(C[-1, :3] - C[-7, :3]); past = lambda b: (lambda i: (i >= keep - 12) & (i < len(s.cl['colon'])))(cKDTree(s.cl['colon'][:, :3]).query(s.L.xyz(b).reshape(-1, 3), distance_upper_bound=60, workers=3)[1].reshape(s.L.xyz(b).shape[:3])); s.O['colon'] = (b, np.where((i >= keep - 12) & (i < len(s.cl['colon'])), smax(d, ((X - C[-1, :3].astype(F)) @ e.astype(F)) + 5, 4.0), d).astype(F))
    if 'tags' in s.O: bt, dt = s.O['tags']; s.O['tags'] = (bt, np.where(past(bt), 9.0, dt).astype(F))   # (nor do the tags of fat on that piece come along)
    r1 = .80 * C[-1, 3]; q = np.concatenate([C[[-26, -14, -1], :3], (C[-1, :3] + e * 10)[None]]); out = [('duo', cut_tube(q, np.array([r1 * .80, r1 * .92, r1 * .96, r1 * .98]), sides=22))]
    T = norm(np.gradient(ndi.gaussian_filter1d(C[:, :3], 5, axis=0, mode='nearest'), axis=0)); n = len(C); w = smoothstep(n - 135, n - 50, np.arange(n))[:, None]; T2 = norm(ndi.gaussian_filter1d(norm(T * (1 - w) + w * (T * [.8, .3, .12] + [0, -1.0, .06])), 9, axis=0, mode='nearest') * w + T * (1 - w)); D_ = np.linalg.norm(np.diff(C[:, :3], axis=0), axis=1); K = np.concatenate([C[:1, :3], C[0, :3] + np.cumsum(((T2[1:] + T2[:-1]) / 2 + (np.diff(C[:, :3], axis=0) / D_[:, None] - (T[1:] + T[:-1]) / 2) * (1 - w[1:])) * D_[:, None], axis=0)]); ax_ = np.cross(T, T2); si = np.linalg.norm(ax_, axis=1); an = np.arctan2(si, (T * T2).sum(1)); ax_ = ax_ / np.maximum(si, 1e-9)[:, None]; tr = cKDTree(C[:, :3])
    def bent(m):
        _, i = tr.query(m.pos); v = m.pos - C[i, :3]; a, x = an[i][:, None], ax_[i]; turn = lambda v: v * np.cos(a) + np.cross(x, v) * np.sin(a) + x * (x * v).sum(1, keepdims=True) * (1 - np.cos(a))
        m.pos = (K[i] + turn(v)).astype(F); m.nrm = norm(turn(m.nrm.astype(float))).astype(F); return m
    s.hang = bent; c = C[14, :3]; p0 = C[0, :3]; back_ = norm(C[0, :3] - C[16, :3]); md = np.array([1.0, 0, 0]); r0 = C[10, 3] * .8; no = Noise(47)
    P = np.array([c + back_ * r0 * .7 + md * r0 * .30, c + back_ * r0 * 1.1 + md * r0 * .75 + [0, -7, 1], c + md * (r0 + 16) + back_ * 14 + [0, -22, 3], c + md * (r0 + 31) + [0, -31, 4], c + md * (r0 + 43) + [0, -23, 6], c + md * (r0 + 47) + [0, -8, 7], c + md * (r0 + 41) + [0, 3, 8]]); L_ = bend(np.column_stack([P, [4.4, 3.9, 3.6, 3.5, 3.5, 3.4, 2.6]]), 6); L_[:, 3] += .25 * no.fbm(np.column_stack([np.arange(len(L_)) / 6.0, 0 * L_[:, 0], 0 * L_[:, 0]]).astype(F), 1.0, 2); out.append(('appendix', tube(L_[::2, :3], L_[::2, 3], sides=14, caps=True)))
    c = C[52, :3]; r0 = C[52, 3] * .8; out.append(('duo', cut_tube(np.array([c + md * r0 * .5 + [0, -1, 4], c + md * (r0 + 8) + [0, -5, 7], c + md * (r0 + 24) + [0, -13, 9], c + md * (r0 + 40) + [0, -14, 10]]), np.array([9.5, 9.6, 10.2, 10.6]), sides=20))); return out
def outflow(s):
    """His bladder, full, on the prostate, as they hang together: the chestnut under the bladder's neck, the two seminal vesicles and the seed's cords behind it, the ureters coming in, and the urethra cut across below. Our own shapes, in the measures of the textbooks (bladder 86 mm wide, prostate 44 x 33 x 30 mm), where the atlas has its prostate. -> [(paint's name, skin)]"""
    b, d = s.O.pop('prostate'); at = s.L.xyz(b)[d < 0].mean(0) + [0, 14, 0]; no = Noise(53); ell = lambda X, c, r: (lambda q: (np.linalg.norm(q, axis=-1) - 1) * min(r) * .92)((X - np.array(c, F)) / np.array(r, F))
    def water(X):
        a = smin(ell(X, (0, 42, 5), (43, 34, 36)), ell(X, (0, 6, 0), (11, 12, 10)), 22.0); a = smin(a, ell(X, (0, 66, 20), (15, 14, 12)), 14.0); return a + 1.5 * no.fbm(X / 30, 1.0, 2) + .45 * no.fbm(X / 9 + 7, 1.0, 2)
    def nut(X):
        Y = X.copy(); k = 1 + .20 * np.clip((Y[..., 1] + 15) / 16, -1, 1); Y[..., 0] = Y[..., 0] / k; Y[..., 2] = Y[..., 2] / (1 + .10 * np.clip((Y[..., 1] + 15) / 16, -1, 1)); a = smin(ell(Y, (6.5, -14.5, 0), (16.0, 17.0, 15.5)), ell(Y, (-6.5, -14.5, 0), (16.0, 17.0, 15.5)), 9.0); return a + .7 * no.fbm(X / 14 + 3, 1.0, 2)
    def sacs(X):
        a = np.full(X.shape[:-1], 60.0, F); r_ = rng(41)
        for sg in (1, -1):
            t = np.linspace(0, 1, 15); P = np.column_stack([sg * (7 + 33 * t), -1 + 22 * t ** 1.2, -15 - 3 * t]) + r_.normal(size=(15, 3)) * [1.0, 2.2, 1.2]; R_ = (4.0 + 2.6 * np.sin(np.pi * t ** .8)) * r_.uniform(.8, 1.2, 15)
            for p, r in zip(P, R_): a = smin(a, np.linalg.norm(X - p.astype(F), axis=-1) - r, 1.6)
        return a
    ends = lambda P, sm=5: (lambda e: (e[:, :3], e[:, 3]))(bend(P, sm)); out = [('bladder', solid(water, (-48, -8, -38), (48, 90, 46), 1.5, 2600)), ('prostate', solid(nut, (-32, -38, -22), (32, 6, 22), 1.1, 2400)), ('tubes', solid(sacs, (-50, -12, -30), (50, 34, -4), 1.1, 1500))]
    out.append(('tubes', cut_tube(*ends([(0, -26, 1, 5.0), (0, -36, 1, 6.6), (0, -46, 3, 6.0), (0, -60, 8, 5.4)]), sides=18)))
    for sg in (1, -1):
        out.append(('lining', cut_tube(*ends([(sg * 4, -4, -17, 1.9), (sg * 8, 10, -26, 2.6), (sg * 24, 34, -33, 2.2), (sg * 47, 52, -20, 1.8), (sg * 58, 50, 0, 1.7), (sg * 64, 36, 16, 1.7)], 8), sides=9)))
        out.append(('lining', cut_tube(*ends([(sg * 20, 22, -24, 2.4), (sg * 34, 32, -30, 2.5), (sg * 46, 62, -30, 2.4), (sg * 43, 96, -28, 2.5)], 8), sides=10)))
    for _, m in out: m.pos = (m.pos + at).astype(F)
    return out
def organs(k, s, SHARES):
    near = SHARES is CLOSE; extra = []
    if near:   # (the stomach is another body's, and its neighbours here have carved it hollow; the bowel lies on the womb: alone each has its own whole shape)
        s.O.update(s.full); b, d = s.O['stomach']; S.curves(s); s.O['stomach'] = with_ends(s, b, S.folded(s, b, d)); extra = [('uterus', *q) for q in (adnexa(s) if s.w else [])] + [('kidneys', *q) for q in roots(s)] + [('gut', 'mesentery', simplify(S.mesentery(s), 6000))] + [('colon', *q) for q in hanging(s)] + [('prostate', *q) for q in (outflow(s) if not s.w else [])]; one = Scene([m for h_, _, m in extra if h_ == 'prostate']) if not s.w else None
    no = Noise(61); GUT = s.cl['gut']; span = 72.0; many = np.ceil(len(GUT) / span) + 1; out = []; N_ = list(PAINT)
    lobes = Scene([skinned(s, n, d, b, 2500) for n, (b, d) in s.full.items() if n.startswith('lung')]) if near else None   # (lobes shade each other: that is what draws a fissure)
    for n, host, m in [(n, None, None) for n in SHARES] + [(n, h, m) for h, n, m in extra]:
        if m is None:
            if n not in s.O or s.O[n][1].min() >= 0: continue
            b, d = s.O[n]; m = S.LU.windpipe(s, SHARES[n]) if near and n == 'airway' else skinned(s, n, d, b, SHARES[n]); host = HOST.get(n) if near else None
        if n == 'gut': m = round_the_bowel(m, GUT, span, many, (-10, 985, 0) if s.w else (4, 1120, -40))
        if n == 'colon': C = s.cl['colon']; e1, e2 = S.turned(C); _, i = cKDTree(C[:, :3]).query(m.pos); v = m.pos - C[i, :3]; th = np.arctan2((v * e2[i]).sum(1), (v * e1[i]).sum(1)) - S.front_angle(C, e1, e2)[i]; m.set(band=np.exp(-(np.sin(1.5 * th) / .16) ** 2))
        tint(m, n, no, s)
        if 'dark' in m.at: q = m.at.pop('dark')[:, None]; e = lin('#e8c8b4' if n != 'vein' else '#a890a4'); m.at['col'] = (m.at['col'] * (1 - np.abs(q)) + e * np.maximum(-q, 0) + lin('#2a0a0c') * np.maximum(q, 0)).astype(F)
        if host == 'kidneys' and n in ('art', 'vein'): m.at['col'] = (m.at['col'] * (1 - .62 * (1 - np.abs(q))) + (lin('#d6a48e') if n == 'art' else lin('#5d5068')) * .62 * (1 - np.abs(q))).astype(F)
        if hasattr(m, 'ring'): m.at['col'] = (np.where(m.ring[:, None] < -.5, lin('#6e2a2a'), lin('#b4685a') + (lin('#e4dcce') - lin('#b4685a')) * smoothstep(-.3, .6, m.ring)[:, None]) * (.85 + .15 * m.at['col'] / m.at['col'].mean(0))).astype(F)
        if near and n == 'stomach': f, g_, u_ = s.ends; w = smoothstep(9, -1, f(m.pos))[:, None] * .55; up = smoothstep(g_[14, 1] - 4, g_[14, 1] + 10, m.pos[:, 1])[:, None]; m.at['col'] = (m.at['col'] * (1 - w) + (lin('#b4665a') * up + lin('#d58c82') * (1 - up)) * w).astype(F)
        bake(m, lobes if near and n.startswith('lung') else one if host == 'prostate' and one else Scene([m]), SOFTBOX, rays=48, reach=45, soft=.14, thick=paint_of(n)['thin'], eps=.35, key_rays=12); [even(m, a, 1) for a in ('ao', 'key', 'thin')]
        q = paint_of(n); j = max((i for i, a in enumerate(N_) if n.startswith(a)), key=lambda i: len(N_[i])); m.set(kind=np.column_stack([np.full(len(m.pos), KEYS.index(host) if host else q['k']), np.full(len(m.pos), j), np.full(len(m.pos), 255), m.at['ao'] * 255])); m.at.setdefault('uv', np.zeros((len(m.pos), 2), F)); stomach = m if n == 'stomach' else stomach if out else None; out.append(Mesh(m.pos, m.idx, m.nrm, **{a: m.at[a] for a in ('col', 'rough', 'ao', 'key', 'thin', 'kind', 'uv')}))
    if SHARES is CLOSE: out = [cache_order(placed(k, s.hang(m) if int(m.at['kind'][0, 0]) == KEYS.index('colon') else m)) for m in out]
    if SHARES is CLOSE:   # (the stomach's vessels; then where each organ's triangles begin)
        q = laid(S.arcades(s, lambda p: np.ones(len(p), bool), rng(12)), {'stomach': stomach}); L_ = []
        for kind in ('art', 'vein'):
            t = [tube(e[:, :3], e[:, 3], sides=6 if r[0] > .7 else 4, caps=False) for p, r, a, b in q if a == kind and len(p) > 4 for e in [along(np.column_stack([p, r]), 2.6)] if len(e) > 1]; m = join(t); tint(m, kind, no, s); m.at['col'] = (m.at['col'] * .8 + lin('#c9786a') * .2).astype(F); one = np.ones(len(m.pos), F); m.set(ao=one, key=one * .9, thin=one * .3, uv=np.zeros((len(m.pos), 2), F), kind=np.column_stack([np.full(len(m.pos), KEYS.index('stomach')), np.full(len(m.pos), N_.index(kind)), one * 255, one * 255])); L_.append(cache_order(placed(k, Mesh(m.pos, m.idx, m.nrm, **{a: m.at[a] for a in ('col', 'rough', 'ao', 'key', 'thin', 'kind', 'uv')}))))
        out += L_; at, box, n0 = {}, {}, 0; out.sort(key=lambda m: int(m.at['kind'][0, 0]))
        for m in out: a = at.setdefault(KEYS[int(m.at['kind'][0, 0])], [n0 * 3, 0]); a[1] += len(m.idx) * 3; n0 += len(m.idx); y = np.array([m.pos.min(0), m.pos.max(0)]); w_ = box.setdefault(KEYS[int(m.at['kind'][0, 0])], y); w_[0] = np.minimum(w_[0], y[0]); w_[1] = np.maximum(w_[1], y[1])
        m = join(out); print(k, 'close', at, 'corners', len(m.pos), flush=True); return m, {q: dict(at=a, lo=box[q][0].round(1).tolist(), hi=box[q][1].round(1).tolist()) for q, a in at.items()}, float(many)
    m = placed(k, join(out)); print(k, 'organs', len(m.idx), 'corners', len(m.pos), flush=True); return cache_order(m), float(many)
# how many triangles an organ that has come forward is drawn with till one is near (sets/organs.js)
FEW = dict(lungs=6500, stomach=8000, gut=10500, colon=7600, uterus=6000, kidneys=5200, spleen=1300, pancreas=1500, bladder=1000, prostate=3200)
def fewer_each(m, at):
    """A coarser list over the same corners, organ by organ; at gets where each one's begins (few)."""
    L = []; n = 0
    for q, a in at.items(): b, c = a['at']; i = fewer(Mesh(m.pos, m.idx[b // 3:(b + c) // 3], m.nrm, **m.at), FEW.get(q, 2000)); a['few'] = [n, len(i) * 3]; n += len(i) * 3; L.append(i)
    print('fewer', {q: a['few'][1] // 3 for q, a in at.items()}, flush=True); return np.concatenate(L).ravel().astype(np.uint16 if len(m.pos) < 65536 else np.uint32)
def hollows(k, m, few, at):
    """The place an organ left, seen into from the front: of its own skin (not of what hangs on it) the coarser triangles that look away from the opening, turned round, as far as they lie within it. at gets where each one's begins (hole)."""
    N_ = list(PAINT); I = wall_of(k)[1]; L = []; n = 0
    for q, a in at.items():
        b, c = a['few']; i = few[b:b + c].reshape(-1, 3).astype(np.int64); P = m.pos[i]; v = np.cross(P[:, 1] - P[:, 0], P[:, 2] - P[:, 0]); C = back(k, P.mean(1)); own = np.array([N_[int(j)].startswith(q.rstrip('s')) for j in m.at['kind'][i[:, 0], 1]]); i = i[own & (v[:, 2] < .2 * np.linalg.norm(v, axis=1)) & (S.poly(C[:, 0], C[:, 1], I[:, :2]) < -9)][:, ::-1]; a['hole'] = [n, len(i) * 3]; n += len(i) * 3; L.append(i)
    print('hollows', {q: a['hole'][1] // 3 for q, a in at.items()}, flush=True); return np.concatenate(L).ravel().astype(few.dtype)
class Long:
    """The long bones of a figure's arms and legs (data/shell.bin), and its skull: at(name, side, share of its height) -> its middle there, mm in the figure."""
    def __init__(s, k):
        from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
        d = gzip.decompress(open(os.path.join(HERE, '../../data/shell.bin'), 'rb').read()); n = struct.unpack('<I', d[4:8])[0]; h = json.loads(d[8:8 + n]); b = (8 + n + 3) // 4 * 4; m = h['meshes'][k + '_bones'][0]; o, c, t = m['arrays']['position']
        P = (np.frombuffer(d, np.uint16, c, b + o).reshape(-1, 3) / 65535 * np.array(m['box'][1]) + np.array(m['box'][0])) * 1000; o, c, t = m['arrays']['index']; T = np.frombuffer(d, np.uint16 if t == 'u16' else np.uint32, c, b + o).reshape(-1, 3).astype(int); u, i = np.unique(np.round(P * 5).astype(int), axis=0, return_inverse=True); i = i.ravel(); t = i[T]; r, q = np.concatenate([t[:, 0], t[:, 1]]), np.concatenate([t[:, 1], t[:, 2]]); L = connected_components(coo_matrix((np.ones(len(r)), (r, q)), shape=(len(u),) * 2), directed=False)[1][i]
        C = [P[L == j] for j in np.argsort(-np.bincount(L))]; s.skull = C[0]; s.mid = C[0][:, 0].mean() * .3 + np.mean([v[:, 0].mean() for v in C[1:9]]) * .7; tall = lambda v: np.ptp(v[:, 1]); s.b = {}; H_ = C[0][:, 1].max()
        for side in (1, -1):
            Q = [v for v in C[1:] if (v[:, 0].mean() - s.mid) * side > 0]; long = [v for v in Q if tall(v) > 150]; leg = sorted([v for v in long if tall(v) > .2 * H_], key=lambda v: -v[:, 1].mean()); arm = sorted([v for v in long if tall(v) <= .2 * H_], key=lambda v: -v[:, 1].mean())
            s.b['femur', side], lo = leg[0], sorted(leg[1:3], key=lambda v: -len(v)); s.b['tibia', side], s.b['fibula', side] = lo; s.b['humerus', side] = arm[0]; fore = sorted(arm[1:3], key=lambda v: v[:, 1].min()); s.b['radius', side], s.b['ulna', side] = fore
            small = [v for v in Q if tall(v) <= 150]; wrist = fore[0][:, 1].min(); s.b['hand', side] = [v for v in small if v[:, 1].max() < wrist + 20 and v[:, 1].min() > .33 * H_]; s.b['foot', side] = [v for v in small if v[:, 1].max() < .06 * H_]
        V, T = shell_of(k); s.solid = grid([('skin', home(k, V), T)], 3.0, 4, 6, False, 1.0); print(k, 'the figure as a solid, litres', round(float((s.solid.g < 0).sum()) * 27e-6, 1))
    def far(s, P): return ndi.map_coordinates(s.solid.g, ((np.asarray(P, float) - s.solid.lo) / 3.0).T, order=1, mode='nearest')
    def deep(s, P): return -s.far(P), norm(np.stack([s.far(P + a) - s.far(P - a) for a in np.eye(3) * 3], -1) + 1e-9)   # (how far under the skin, and which way out it is)
    def under(s, P, least):
        P = P.copy()
        for _ in range(4): d, n = s.deep(P); P -= n * np.clip(least - d, 0, 4)[:, None]
        return P
    def at(s, n, side, f): v = s.b[n, side]; y0, y1 = v[:, 1].min(), v[:, 1].max(); y = y0 + f * (y1 - y0); w = np.exp(-((v[:, 1] - y) / (.06 * (y1 - y0) + 4)) ** 2); lo, hi = [np.array([v[w > .3][:, a].min(), v[w > .3][:, a].max()]) for a in (0, 2)] if (w > .3).any() else [np.array([v[:, a].mean()] * 2) for a in (0, 2)]; return np.array([lo.mean(), y, hi.mean()])
def soft_line(P, step=9.0): P = np.asarray(P, float); q = along(np.column_stack([P, np.zeros(len(P))]), 2.0)[:, :3]; q = np.column_stack([ndi.gaussian_filter1d(q[:, a], 7, mode='nearest') for a in range(3)]); n = max(3, int(len(q) * 2 / step)); return q[np.linspace(0, len(q) - 1, n).round().astype(int)]
def fewer_points(q, r, e):
    """A line by as few places as keep it within e mm."""
    keep = {0, len(q) - 1}; todo = [(0, len(q) - 1)]
    while todo:
        a, b = todo.pop(); d = q[b] - q[a]; l = np.linalg.norm(d) + 1e-9; v = q[a:b + 1] - q[a]; h = np.linalg.norm(v - np.outer(np.clip(v @ d / l, 0, l), d / l), axis=1); i = int(h.argmax())
        if h[i] > e and b - a > 1: keep.add(a + i); todo += [(a, a + i), (a + i, b)]
    k = sorted(keep); return q[k], r[k]
def limbs(k, B, end):
    """The vessels of neck, arms and legs: [(places, radius, 0 artery or 1 vein)]; end: where the trunk's end, by name and side."""
    R = rng(5 if k == 'w' else 6); out = []; no = Noise(8); V = lambda x=0, y=0, z=0: np.array([x, y, z], float)
    def line(P, r0, r1, vein, twigs=0, away=None):
        q = soft_line(P); n = len(q); t = np.linspace(0, 1, n); q = B.under(q + 2.6 * np.stack([no.fbm((q / 70 + 7 * a + 50 * vein).astype(F), 1.0, 2) for a in range(3)], 1) * np.minimum(1, 6 * np.minimum(t, 1 - t))[:, None], 3.5); r = r0 + (r1 - r0) * t; out.append((q, r, vein))
        for _ in range(int(twigs * .75 + .5)):
            i = int(R.uniform(.06, .88) * n); d = norm(q[min(i + 1, n - 1)] - q[max(i - 1, 0)]); u = R.normal(size=3); u = norm(u - d * (u @ d)); a = R.uniform(.5, .95); g = norm(d * np.cos(a) + u * np.sin(a)); p = [q[i]]; l = R.uniform(35, 95)
            for j in range(int(l / 9)): g = norm(g + .22 * d + .16 * R.normal(size=3)); p.append(p[-1] + g * 9)
            p = np.array(p); far = B.deep(p)[0] < 4.0; p = p[:int(far.argmax()) if far.any() else len(p)]
            if len(p) < 3: continue
            w = r[i] * R.uniform(.40, .58); out.append((p, np.linspace(w, .35 * w, len(p)), vein))
            if len(p) > 6 and R.random() < .6: j = int(len(p) * R.uniform(.3, .6)); g = norm(p[j + 1] - p[j] + 6 * R.normal(size=3)); e = B.under(np.array([p[j] + g * 9 * m_ + norm(p[j + 1] - p[j]) * 3 * m_ for m_ in range(5)]), 4.0); out.append((e, np.linspace(.6 * w, .25 * w, 5), vein))
    big = 1.0 if k == 'w' else 1.12
    for s in (1, -1):
        X = lambda x, y=0, z=0: V(s * x, y, z)   # (x outward)
        for v in (0, 1):
            o = X(5, 0, -4) if v else V(); w = 1.18 if v else 1.0; c = lambda n, f: B.at(n, s, f)
            # the arm: under the collarbone, along the inner side of the upper arm, over the front of the elbow, down both sides of the forearm into the palm
            *b, a = end[v]['arm', s]; top = c('humerus', .93); el = c('humerus', .04) + X(-4, 0, 17); line([*b, a, a * .55 + top * .45 + X(0, 8, 4), top + X(-30, -26, 6) + o, c('humerus', .70) + X(-17, 0, 4) + o, c('humerus', .4) + X(-15, 0, 6) + o, el + o], 3.8 * big * w, 2.5 * big * w, v, 7)
            H = sorted(B.b['hand', s], key=lambda q: q[:, 1].min()); tips = []
            for q in H:
                e = q[q[:, 1].argmin()]
                if all(np.hypot(*(e - f)[[0, 2]]) > 13 for f in tips): tips.append(e)
                if len(tips) == 4: break
            palm = np.concatenate(B.b['hand', s]).mean(0) if H else c('radius', 0) - V(0, 60)
            for n, out_, f0 in (('radius', 6, .86), ('ulna', -5, .84)): line([el + o, c(n, f0) + X(0, 0, 11) + o, c(n, .5) + X(out_, 0, 9) + o, c(n, .08) + X(out_ * .6, 0, 9) + o, palm + (c(n, 0) - palm) * .55 + X(0, 0, 6) + o * .5, palm + V(0, -6, 7) + o * .4], 2.0 * big * w, 1.2 * w, v, 4)
            for e in tips: line([palm + V(0, -6, 7) + o * .4, palm + (e - palm) * .5 + V(0, 0, 6) + o * .3, e + V(0, 9, 2) + o * .3], 1.1 * w, .6, v)
            # the leg: over the groin, round the thigh's inner side to the hollow of the knee, three ways down, over the foot
            a = end[v]['leg', s][0]; gr = c('femur', .93) + X(-24, 6, 26) + o; kn = c('femur', .03) + X(0, 0, -25); side = a * .52 + gr * .48 + X(6, 6, -20); line([side, side + X(-6, -34, -22), side + X(-22, -66, -30)], 3.4 * big * w, 1.6 * w, v, 5); line([a, a * .78 + gr * .22 + X(5, 0, -9), side, gr, c('femur', .74) + X(-26, 0, 26) + o, c('femur', .46) + X(-24, 0, 10) + o, c('femur', .22) + X(-14, 0, -16) + o, kn + o, c('tibia', .90) + X(4, 0, -24) + o], 6.0 * big * w, 3.4 * big * w, v, 12); fork = c('tibia', .90) + X(4, 0, -24) + o; line([c('femur', .84) + X(-25, 0, 27) + o, c('femur', .66) + X(-8, 0, -14) + o, c('femur', .42) + X(6, 0, -20) + o, c('femur', .24) + X(10, 0, -16)], 3.4 * big * w, 1.5 * w, v, 6)
            mid = lambda f, z: (c('tibia', f) + c('fibula', f)) / 2 + V(0, 0, z); ft = np.concatenate(B.b['foot', s]); hl = ft[:, 2].min(); ln = np.ptp(ft[:, 2]); on = lambda f, up: (lambda q: V(q[:, 0].mean(), q[:, 1].max() + up, hl + f * ln))(ft[np.abs(ft[:, 2] - hl - f * ln) < 14]); ankle = V(*((c('tibia', .02) + V(0, 0, 22)))) + o
            line([fork, mid(.84, 4) + o, mid(.6, 12) + o, mid(.3, 14) + o, ankle, on(.62, 3) + o * .5], 2.4 * big * w, 1.4 * w, v, 5); line([fork, c('tibia', .66) + X(-4, 0, -25) + o, c('tibia', .3) + X(-9, 0, -20) + o, c('tibia', .03) + X(-24, -4, -12) + o * .5, V(ft[:, 0].mean(), 26, hl + .38 * ln)], 2.5 * big * w, 1.3 * w, v, 5); line([fork, c('fibula', .72) + X(-6, 0, -16) + o, c('fibula', .35) + X(-4, 0, -12) + o, c('fibula', .06) + X(2, 0, -12) + o], 1.9 * big * w, 1.0 * w, v, 3)
            T_ = ft[ft[:, 2] > hl + .8 * ln]; xs = np.linspace(T_[:, 0].min() + 8, T_[:, 0].max() - 8, 4)
            for x in xs: line([on(.62, 3) + o * .5, V(x * .6 + on(.7, 0)[0] * .4, on(.76, 2)[1], hl + .77 * ln), V(x, 14, hl + .93 * ln)], 1.1 * w, .6, v)
            # the neck: up beside the windpipe to the angle of the jaw, then in under the skull and up before the ear
            *b, a = end[v]['neck', s]; K = B.skull; y0, y1 = K[:, 1].min(), K[:, 1].max(); sx = K[:, 0].mean(); zc = K[:, 2].min() + .42 * np.ptp(K[:, 2]); hw = lambda f: np.abs(K[np.abs(K[:, 1] - y0 - f * (y1 - y0)) < 9][:, 0] - sx).max(); jaw = V(sx + s * (30 + 4 * v), y0 + .16 * (y1 - y0), zc - 4 - 5 * v); line([*b[1:], a, a + (jaw - a) * .5 + X(3 * v), jaw], 3.4 * big * w, 2.8 * w, v, 2); line([jaw, V(sx + s * 26, y0 + .30 * (y1 - y0), zc - 4 - 4 * v)], 2.4 * w, 1.8, v)
            line([jaw, V(sx + s * (hw(.30) + 1), y0 + .30 * (y1 - y0), zc + 4 - 4 * v), V(sx + s * (hw(.48) + 3), y0 + .48 * (y1 - y0), zc + 6 - 5 * v), V(sx + s * (hw(.66) + 3), y0 + .66 * (y1 - y0), zc + 14 - 6 * v), V(sx + s * (hw(.80) + 2), y0 + .80 * (y1 - y0), zc + 30 - 8 * v)], 1.7 * w, .7, v, 5)
        # two veins that lie under the skin: up the inner side of the leg from the ankle to the groin; up the outer side of the arm
        X = lambda x, y=0, z=0: V(s * x, y, z); c = lambda n, f: B.at(n, s, f); line([c('tibia', .04) + X(-26, 0, 10), c('tibia', .4) + X(-34, 0, -2), c('tibia', .85) + X(-42, 0, -18), c('femur', .1) + X(-48, 0, -12), c('femur', .45) + X(-46, 0, 14), c('femur', .74) + X(-30, 0, 34), c('femur', .88) + X(-24, 0, 30)], 1.6, 2.6, 1, 8); line([c('radius', .1) + X(12, 0, 0), c('radius', .55) + X(16, 0, 10), c('humerus', .06) + X(18, 0, 16), c('humerus', .5) + X(18, 0, 20), c('humerus', .85) + X(4, 0, 30), end[1]['arm', s][-1] * .35 + (c('humerus', .93) + X(-20, 0, 18)) * .65], 1.4, 2.2, 1, 6)
    return out
def banded(m, step=20.0):
    """Its triangles from the top down, in bands: while the glass comes down a figure only the bands over its line are drawn (all the rest pressed flat into the line would lie round head and neck as a disc of red threads). -> the skin, [height of the first band's top, a band's height, triangles' corners down to each band's end]"""
    y = m.pos[:, 1][m.idx].max(1); y0 = float(y.max()); b = np.floor((y0 - y) / step).astype(int); o = np.argsort(b, kind='stable'); t = m.idx[o]; _, first = np.unique(t.ravel(), return_index=True); seq = t.ravel()[np.sort(first)]; to = np.zeros(len(m.pos), int); to[seq] = np.arange(len(seq)); q = Mesh(m.pos[seq], to[t], m.nrm[seq]); q.at = {a: v[seq] for a, v in m.at.items()}; return q, [round(y0, 1), step, (np.cumsum(np.bincount(b)) * 3).tolist()]
def build(k):
    A, P3 = Atlas(k), Parts3D(); B = Long(k); out = {}; T = []; end = []; mx = home(k, np.array([[0, 1200., 0]]))[0, 0]
    for i, (rx, n) in enumerate(((ART, 3400), (VEIN, 2700))):
        q = share(welded(A.parts(rx, NOT)), n); m = join(q); m.set(kind=np.column_stack([np.full(len(m.pos), i), np.full(len(m.pos), 60), np.zeros(len(m.pos)), np.zeros(len(m.pos))])); T.append(placed(k, m)); e = {}
        tip = lambda rx, up: (lambda V: V[np.argsort(-up * V[:, 1])[:14]].mean(0))(home(k, np.concatenate([a[1] for a in A.parts(rx, NOT)])))
        if i: S_, I_ = tip('superior_vena_cava', 1), tip('inferior_vena_cava_b', -1); e = {(n_, s): [S_, np.array([S_[0] * .5 + mx * .5 + s * 34, S_[1] + 26, S_[2] - 2])] for n_ in ('arm', 'neck') for s in (1, -1)}; e.update({('leg', s): [I_] for s in (1, -1)})
        else: R_, C_, U_, D_ = tip('brachiocephalic_artery_b', 1), tip('left_common_carotid_artery_b', 1), tip('left_subclavian_artery_b', 1), tip('descending_aorta_b', -1); e = {('arm', 1): [U_], ('arm', -1): [R_], ('neck', 1): [C_], ('neck', -1): [R_], ('leg', 1): [D_], ('leg', -1): [D_]}
        end.append(e); print(k, 'vein' if i else 'artery', 'ends', {a: b[-1].round().astype(int).tolist() for a, b in e.items()})
    for p, r_, v in limbs(k, B, end): p, r_ = fewer_points(p, r_, 1.1 if r_[0] > 1.3 else 2.4); m = tube(p.astype(F), np.maximum(r_, .5).astype(F), sides=5 if r_[0] > 3 else 4 if r_[0] > 1.3 else 3, caps=False); m.set(kind=np.column_stack([np.full(len(m.pos), v), np.repeat(np.clip(r_ * 20, 0, 255), len(m.pos) // len(p))[:len(m.pos)] if len(m.pos) % len(p) == 0 else np.full(len(m.pos), r_.mean() * 20), np.zeros(len(m.pos)), np.zeros(len(m.pos))])); T.append(m)
    for m in T: m.at = {'kind': m.at['kind']}
    out['tree_' + k] = cache_order(join(T))
    # the cage and the spine as one skin: no caps where a rib meets its gristle
    q = []
    for n in ('rib', 'costal cartilage', 'thoracic vertebra', 'lumbar vertebra', 'sternum'): q += [(p[0], boned(k, p[1]), p[2]) for p in P3.parts(n)]
    N = [(p[0], boned(k, p[1]), p[2]) for p in P3.parts('cervical vertebra')]; a = np.concatenate([p[1] for p in N]); K = back(k, B.skull); y0, h = K[:, 1].min(), np.ptp(K[:, 1]); to = np.array([K[:, 0].mean(), y0 + .335 * h, K[:, 2].min() + .40 * np.ptp(K[:, 2])]); top = a[a[:, 1] > a[:, 1].max() - 12]; go = to - [(top[:, 0].min() + top[:, 0].max()) / 2, a[:, 1].max(), (top[:, 2].min() + top[:, 2].max()) / 2]; ya, yb = a[:, 1].min(), a[:, 1].max(); print(k, 'the neck reaches the skull by', go.round())
    q += [(p[0], p[1] + go * smoothstep(ya + 6, yb, p[1][:, 1])[:, None], p[2]) for p in N]; G = grid(q, 1.5, 6, 1.5, False, .9); d = G.g; v, f, *_ = measure.marching_cubes(np.pad(d - .5, 1, constant_values=9), 0); m = pieces(Mesh((v - 1) * 1.5 + G.lo, f), 200); m.normals(); L = [simplify(m, 7600)]; L[0].normals()
    # the shoulders: from the breastbone out to where the arm hangs
    for s, side in ((1, 'left'), (-1, 'right')):
        q = [(p[0], boned(k, p[1]), p[2]) for n in ('clavicle', 'scapula') for p in P3.parts(n)]; q = [p for p in q if (p[1][:, 0].mean() - 0) * s > 0]; a = np.concatenate([p[1] for p in q]); arm = back(k, B.at('humerus', s, .93)[None])[0]; tip = a[np.argsort(-a[:, 0] * s)[:40]].mean(0); go = arm + [s * 2, 20, -6] - tip; x0 = np.abs(a[:, 0]).min(); print(k, side, 'shoulder moved', go.round()); L += share(welded([(p[0], p[1] + go * smoothstep(x0 + 8, np.abs(tip[0]), np.abs(p[1][:, 0]))[:, None], p[2]) for p in q]), 700)
    L += share(welded(A.parts(r'_pelvis/|sacrum|coccyx', NOT)), 2600); m = join(L); out['bones_' + k] = cache_order(placed(k, m)); print(k, {a: len(b.idx) for a, b in out.items()}, flush=True); return out
if __name__ == '__main__':
    near, M, meta = {}, {}, {'from': 'Human Reference Atlas v1.10 (CC BY 4.0); BodyParts3D 4.0 (CC BY 4.0)'}; who = next((a for a in sys.argv[1:] if a in ('w', 'm')), 'wm')
    for k in 'wm':   # (each body's parts are kept: one letter alone is quick)
        p = f'{WORK}/clear_{k}.pkl'
        if k in who or not os.path.exists(p[:-4] + '_all.pkl'): o, many, close = pickle.load(open(p, 'rb')) if '--lines' in sys.argv else (lambda s: organs(k, s, SHARES) + (organs(k, s, CLOSE),))(whole(k)); pickle.dump((o, many, close), open(p, 'wb'), 4); q = build(k); q['organs_' + k] = o; pickle.dump((q, many), open(p[:-4] + '_all.pkl', 'wb'), 4)
        q, meta[k] = (lambda a: (a[0], dict(many=a[1])))(pickle.load(open(p[:-4] + '_all.pkl', 'rb'))); q = {a: banded(m) for a, m in q.items()}; meta[k]['bands'] = [q[a + k][1] for a in ('organs_', 'tree_', 'bones_')]; M.update({a: m for a, (m, _) in q.items()}); near[k] = pickle.load(open(p, 'rb'))[2]
    for k in 'wm': film(data_file(__file__, 'organs_whole_' + k), meshes={'close': near[k][0]}, arrays=(lambda f: {'close_1': f, 'hole_1': hollows(k, near[k][0], f, near[k][1])})(fewer_each(near[k][0], near[k][1])), meta={'from': meta['from'], 'many': near[k][2], 'at': near[k][1]}, order=lambda m: m)   # (a file a body: one goes up to one of them)
    film(data_file(__file__, 'organs_glass'), meshes=M, meta=meta, order=lambda m: m)
