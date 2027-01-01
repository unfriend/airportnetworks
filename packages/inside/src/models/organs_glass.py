"""What only the glass figures show of the insides, both bodies: the organs whole and light (the opened body's are held behind its wall, its lungs have fallen back: right to look into, wrong to look
through), the vessels of the trunk as fine trees, the bones of the trunk as an outline. -> data/organs_glass.bin
And of the opened figures the organs that come forward whole when one goes up to them, finer and with their ends. -> data/organs_whole_w.bin, organs_whole_m.bin
  node tools/forms/python.mjs packages/inside/src/models/organs_glass.py [w | m]     (after organs.py has kept the bowels' shapes; with one letter only that body is made anew; --lines: vessels and bones alone)
Organs, the trunk's vessels, pelvis: Human Reference Atlas, united female and male v1.10 (CC BY 4.0, HuBMAP). Stomach, gullet, ribs, spine, breastbone, collar and shoulder bones: BodyParts3D 4.0 (CC BY 4.0,
(c) The Database Center for Life Science), fitted to both by fit.json. The bowels' course and the vessels of neck, arms and legs: ours, along the bones the skin's set stands on (data/shell.bin). A place of the frame all the organs are made in goes into the figure as organs.py's do."""
import pickle, sys, gzip, json, struct
from organs import *
import organs_shape as S
import organs_alone as AL
import organs_chest as CHEST, organs_cage as CAGE, shell_skull as SKULL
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
SHARES = dict(liver=2600, lungR=2500, lungL=2200, gall=260, spleen=560, pancreas=640, kidneyL=560, kidneyR=560, bladder=460, duo=520, uterus=560, tubes=320, ovaries=200, prostate=380, stomach=1800, gullet=380, airway=700, colon=4600, gut=8200)
def lone(s):
    """The stomach by itself, as it was before its neighbours pressed on it; a finger further back, so that all of its front lies on the lattice."""
    w, L = s.w, s.L; st = [(q[0], boned(s.k, q[1]), q[2]) for q in s.B.parts('stomach')]; y1, down, fwd = (1222, 1.46, 4) if w else (1345, 1.3, 0)
    for q in st: h = (y1 - q[1][:, 1]) / 130; q[1][:, 1] = y1 - (y1 - q[1][:, 1]) * down; q[1][:, 2] += np.interp(h, [0, .4, 1], [-22, -10, fwd]) - 22; q[1][:, 0] += np.interp(h, [0, 1], [4, 0])
    G = grid(st, S.H, 6, 1.0, False, 3.4); b = L.box(G.lo - 9, G.hi + 9); return b, (G(L.xyz(b)) - 5.0).astype(F)
def pipe(s):
    """The windpipe's middle and half its depth at a height; s.top: where it ends."""
    T = np.concatenate([p[1] for p in s.A.parts('_trachea$')]); s.top = T[:, 1].max(); s.pipe = lambda y: (lambda q: ((q.min(0) + q.max(0)) / 2, np.ptp(q[:, 2]) / 2))(T[np.abs(T[:, 1] - min(y, s.top - 12)) < 4])
def voice(s, tris):
    """The voice box: the atlas's two gristles round a smooth closed core (by themselves they are an open shield, and stood in the throat like torn paper). On cells of its own: the insides' lattice ends below its top."""
    V = lambda rx: np.concatenate([p[1] for p in s.A.parts(rx)]); K, C = V('cricoid_cartilage'), V('thyroid_cartilage'); mid = lambda q: (q.min(0) + q.max(0)) / 2; a, c, h = s.pipe(s.top - 16)[0], mid(K), mid(C)
    core = bend([(*a, 8.5), (*c, 9.5), (h[0], C[:, 1].max() - 21, h[2] + 1, 10.5)], 6); G = grid(s.A.parts('cricoid_cartilage|thyroid_cartilage'), .8, 24, 1.5, False, 1.0); X = np.stack(np.meshgrid(*[G.lo[i] + np.arange(n) * .8 for i, n in enumerate(G.g.shape)], indexing='ij'), -1).astype(F); d = smin((G.g - .8).astype(F), swept(X, core), 3.5)
    v, f, *_ = measure.marching_cubes(ndi.gaussian_filter(d, .8), 0); m = pieces(Mesh(((v * .8) + G.lo).astype(F), f), 300); m.normals(); m = simplify(m, tris); m.normals(); return m
def swallow(s):
    """The gullet's upper end close behind the windpipe, up to the voice box (it ended as a strip in the air, four centimetres behind)."""
    L = s.L; b, d = s.O['gullet']; g = L.grid(b, d); X = L.xyz(b); y0 = s.top - 118; m = (d < 0) & (np.abs(X[..., 1] - y0) < 3); at = X[m].mean(0); q = lambda up: (lambda p, r: (p[0] * .6 + at[0] * .4, s.top - up, p[2] - r - 7, 6.6))(*s.pipe(s.top - up)); line = bend([(*at, 6.6), *[q(u) for u in (84, 60, 36, 14)]], 8)
    B = L.box(np.minimum(X.reshape(-1, 3).min(0), line[:, :3].min(0) - 12), np.maximum(X.reshape(-1, 3).max(0), line[:, :3].max(0) + 12)); Y = L.xyz(B); s.put('gullet', B, smin(np.maximum(np.where(within(B, b), g(Y), 30.0), Y[..., 1] - y0 - 6).astype(F), swept(Y, line), 4.0), 'soft')
def whole(k):
    """Every organ as the atlas has it, pressed flat on its neighbours and kept inside the skin, nothing cut away."""
    s = S.Body(k); w, A, L = s.w, s.A, s.L; bp = lambda n: [(q[0], boned(k, q[1]), q[2]) for q in s.B.parts(n)]
    def add(name, L_, grow, close=0, blur=1.0, kind='soft'):
        G = grid(L_, S.H, 6, close, False, blur); b = L.box(G.lo - 9, G.hi + 9); s.put(name, b, G(L.xyz(b)) - grow, kind)
    [s.put(n, b, d + c) for n, (b, d, c) in S.kept(k, 'lungs', lambda: S.LU.lungs(s)).items()]
    add('liver', A.parts('_liver/', 'ligament'), 2.0, 2.5, 1.4); S.pear(s); S.ours(s); add('pancreas', A.parts('_pancreas/', 'duct'), 1.0, 1.5)
    add('airway', A.parts('_trachea$|carina|main_bronchus|lobar_bronchus'), .3, 2.5, 1.0, 'hard'); pipe(s)
    for n in ('bladder', 'duo', 'uterus', 'tubes', 'ovaries', 'prostate', 'gullet', 'heart', 'stomach'):
        q = f'{WORK}/g_{n}_{k}.pkl'
        if os.path.exists(q): b, d = pickle.load(open(q, 'rb')); s.put(n, b, d - dict(bladder=2.0, duo=2.0, uterus=3.0, tubes=1.2, ovaries=.8, prostate=1.0, gullet=1.0, heart=.6, stomach=5.0)[n], 'hard' if n == 'heart' else 'soft')
    swallow(s)
    b, d, C, r = pickle.load(open(f'{WORK}/colon_{k}.pkl', 'rb')); s.put('colon', b, d); s.cl = {'colon': np.column_stack([C[:, :3], r])}; b, d = pickle.load(open(f'{WORK}/loops_{k}.pkl', 'rb')); s.put('gut', b, d); s.cl['gut'] = np.column_stack([along(pickle.load(open(f'{WORK}/gut_{k}.pkl', 'rb')), 1.0)[:, :3]]); s.gutr = 9.4 if w else 10.4
    s.full = {**{n: s.O[n] for n in s.O if s.at[n] == 'soft' and n not in ('duo', 'gullet', 'liver', 'gall')}, 'stomach': lone(s), 'tags': pickle.load(open(f'{WORK}/tags_{k}.pkl', 'rb'))}; soft = [n for n in s.O if s.at[n] == 'soft']; hard = s.union([n for n in s.O if s.at[n] == 'hard']); d1 = np.full(L.n, 60, F); d2 = d1.copy(); own = np.full(L.n, -1, np.int16)
    for i, n in enumerate(soft): b, d = s.O[n]; e = d1[b]; f = d2[b]; o = own[b]; c = d < e; f[c] = e[c]; o[c] = i; e[c] = d[c]; c2 = ~c & (d < f); f[c2] = d[c2]; d1[b] = e; d2[b] = f; own[b] = o
    X = L.xyz(); cave = s.skin(X) + 9.0 + 5.0 * smoothstep(*((1110, 1170) if w else (1240, 1310)), X[..., 1])   # (skin, fat and the ribs' cage)
    for i, n in enumerate(soft): b, d = s.O[n]; other = np.where(own[b] == i, d2[b], d1[b]); f = smax(d, (d - other) / 2 + .4, 2.5); f = smax(f, -hard[b] + .8, 1.5); s.O[n] = (b, smax(f, cave[b], 8.0).astype(F))
    return s
CLOSE = dict(stomach=14000, gut=26000, colon=27000)   # (those that come forward, where their neighbours had pressed or torn them: finer, and with their ends: the lungs on their windpipe, the stomach with gullet and duodenum, the womb with tubes and ligaments)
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
def within(B, b):
    """Which places of the box B of the lattice lie well inside the box b."""
    x, y, z = (((c := np.arange(B[i].start, B[i].stop)) >= b[i].start + 1) & (c < b[i].stop - 1) for i in range(3)); return x[:, None, None] & y[None, :, None] & z[None, None, :]
def cut_tube(P, r, sides=14, cut=True, two=False):
    """A vessel along the points, its far end (two: both ends) cut clean across: the pale edge of its wall, and dark within. at dark: 0 the outside, 1 within, below 0 the wall's cut edge."""
    q = along(np.column_stack([np.asarray(P, float), np.broadcast_to(r, len(P))]), 2.0); C, R_ = q[:, :3], q[:, 3]; m = tube(C, R_, sides=sides, caps=False); n = len(C); m.set(dark=np.zeros(len(m.pos))); 
    if not cut: return m
    out = [m]
    for last, c, t in [(m.pos[(n - 1) * sides:n * sides], C[-1], norm(C[-1] - C[-3]))] + ([(m.pos[:sides], C[0], norm(C[0] - C[2]))] if two else []):
        e = last - c; Q = [last, last + t * .3 - e * .05, last + t * .3 - e * .30, last - e * .36 - t * 1.0, last - e * .45 - t * 4.5, np.repeat((c - t * 5)[None], sides, 0)]; a = np.arange(sides); T = [np.column_stack([a + k * sides, (a + 1) % sides + k * sides, a + (k + 1) * sides]) for k in range(5)] + [np.column_stack([(a + 1) % sides + k * sides, (a + 1) % sides + (k + 1) * sides, a + (k + 1) * sides]) for k in range(5)]
        x = Mesh(np.concatenate(Q).astype(F), np.concatenate(T)); w = (x.nrm[sides:2 * sides] * e).sum(1).mean(); x = x if w > 0 else Mesh(x.pos, x.idx[:, ::-1]); x.set(dark=np.repeat([-.6, -1, -1, .55, 1, 1], sides)); out.append(x)
    return join(out)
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
    c = C[52, :3]; r0 = C[52, 3] * .8; s.mouth = c + md * (r0 + 40) + np.array([0, -14, 10]); out.append(('duo', cut_tube(np.array([c + md * r0 * .5 + [0, -1, 4], c + md * (r0 + 8) + [0, -5, 7], c + md * (r0 + 24) + [0, -13, 9], c + md * (r0 + 40) + [0, -14, 10]]), np.array([9.5, 9.6, 10.2, 10.6]), sides=20))); return out
ALONE = dict(kidneys=AL.kidneys)   # (those that can be made anew by themselves, --one <name>)
def organs(k, s, SHARES, only=None):
    near = SHARES is CLOSE; extra = []
    if only: extra = [(only, *q) for q in ALONE[only](k)]; ones = {only: Scene([m for _, _, m in extra])}; SHARES = {}
    elif near:   # (the stomach is another body's, and its neighbours here have carved it hollow; the bowel lies on the womb: alone each has its own whole shape)
        s.O.update(s.full); b, d = s.O['stomach']; S.curves(s); s.O['stomach'] = with_ends(s, b, S.folded(s, b, d)); mid = lambda n: (lambda b, d: s.L.xyz(b)[d < d.min() + 1.5].mean(0))(*s.O[n]); extra = [('lungs', *q) for q in AL.lungs(k)] + [('uterus', *q) for q in (AL.womb(mid('uterus')) if s.w else [])] + [('kidneys', *q) for q in AL.kidneys(k)] + [('spleen', *q) for q in AL.spleen(k)] + [('pancreas', *q) for q in AL.pancreas((6, 1058, 4) if s.w else (30, 1254, 6), .92 if s.w else 1.0)] + [('gut', 'mesentery', simplify(S.mesentery(s), 6000))] + [('colon', *q) for q in hanging(s)] + [('prostate', *q) for q in (AL.outflow(mid('prostate') + [0, 14, 8]) if not s.w else [])]+ [('bladder', *q) for q in AL.bladder(mid('bladder') + [0, -26, -4])]; ones = {h: Scene([m for h_, _, m in extra if h_ == h]) for h in ('lungs', 'kidneys', 'spleen', 'pancreas', 'uterus', 'prostate', 'bladder') if any(h_ == h for h_, _, _ in extra)}   # (what hangs together shades each other)
    fat = None if near else extra.append((None, 'airwaytop', voice(s, 900)))   # (host, name, form)
    if s and near and 'tags' in s.O: (b, d), (b2, d2) = s.O['colon'], s.O.pop('tags'); L = s.L; B = tuple(slice(min(p.start, q.start), max(p.stop, q.stop)) for p, q in zip(b, b2)); X = L.xyz(B); A_, B_ = L.grid(b, d), L.grid(b2, d2); at_ = lambda g, b: np.where(within(B, b), g(X), 30.0).astype(F); s.O['colon'] = (B, smin(at_(A_, b), at_(B_, b2), 2.2)); fat = B_   # (the tags of fat grow out of the bowel's own skin)
    no = Noise(61); GUT = s.cl['gut'] if s else []; span = 72.0; many = np.ceil(len(GUT) / span) + 1; out = []; N_ = list(PAINT)
    for n, host, m in [(n, None, None) for n in SHARES] + [(n, h, m) for h, n, m in extra]:
        if m is None:
            if n not in s.O or s.O[n][1].min() >= 0: continue
            b, d = s.O[n]; m = skinned(s, n, d, b, SHARES[n]); host = HOST.get(n) if near else None
        if n == 'gut': m = round_the_bowel(m, GUT, span, many, (-10, 985, 0) if s.w else (4, 1120, -40))
        if n == 'colon' and near and fat is not None: dye_, w_ = '#d9ab69', .78 * smoothstep(1.8, -.6, fat(m.pos)); m.set(dye=np.column_stack([np.tile(lin(dye_), (len(w_), 1)), w_]).astype(F))
        if n == 'colon': C = s.cl['colon']; e1, e2 = S.turned(C); _, i = cKDTree(C[:, :3]).query(m.pos); v = m.pos - C[i, :3]; th = np.arctan2((v * e2[i]).sum(1), (v * e1[i]).sum(1)) - S.front_angle(C, e1, e2)[i]; m.set(band=np.exp(-(np.sin(1.5 * th) / .27) ** 4))
        tint(m, n, no, s)
        if 'dark' in m.at: q = m.at.pop('dark')[:, None]; e = lin('#e8c8b4' if n != 'vein' else '#a890a4'); m.at['col'] = (m.at['col'] * (1 - np.abs(q)) + e * np.maximum(-q, 0) + lin('#2a0a0c') * np.maximum(q, 0)).astype(F)
        if host and n in ('art', 'vein') and near: m.at['col'] = (m.at['col'] * .55 + (lin('#8a4038' if host == 'spleen' else '#a8332a') if n == 'art' else lin('#54466a')) * .45).astype(F)
        if near and 'gone' not in m.at and n in ('stomach', 'colon', 'duo'):   # (what goes on into the body ends by fading: gullet and first bend of the bowel, the last piece of the large bowel, the end of the small one that opens into it)
            if n == 'stomach': f, g_, u_ = s.ends; go = np.max([smoothstep(a, b, np.linalg.norm(m.pos - e[-1, :3], axis=1)) for e, a, b in ((g_, 44, 13), (u_, 52, 15))], 0) * smoothstep(6, 3, f(m.pos))
            else: C = s.cl['colon'][:len(s.cl['colon']) - 94]; i = cKDTree(C[:, :3]).query(m.pos)[1]; e = norm(C[-1, :3] - C[-7, :3]); go = smoothstep(56, -7, len(C) - 1 - i - np.maximum((m.pos - C[-1, :3]) @ e, 0) * (i > len(C) - 9)); q = s.mouth; go = np.maximum(go, smoothstep(36, 12, np.linalg.norm(m.pos - q, axis=1)) if n == 'duo' else 0)
            m.set(gone=go.astype(F))
        overlaid(m)
        if near and n == 'stomach': f, g_, u_ = s.ends; w = smoothstep(9, -1, f(m.pos))[:, None] * .55; up = smoothstep(g_[14, 1] - 4, g_[14, 1] + 10, m.pos[:, 1])[:, None]; m.at['col'] = (m.at['col'] * (1 - w) + (lin('#b4665a') * up + lin('#d58c82') * (1 - up)) * w).astype(F)
        bake(m, ones[host] if near and host in ones else Scene([m]), SOFTBOX, rays=48, reach=45, soft=.14, thick=paint_of(n)['thin'], eps=.35, key_rays=12); [even(m, a, 1) for a in ('ao', 'key', 'thin')]
        q = paint_of(n); j = max((i for i, a in enumerate(N_) if n.startswith(a)), key=lambda i: len(N_[i])); m.set(kind=np.column_stack([np.full(len(m.pos), KEYS.index(host) if host else q['k']), np.full(len(m.pos), j), np.full(len(m.pos), 255), m.at['ao'] * 255])); m.at.setdefault('uv', np.zeros((len(m.pos), 2), F)); stomach = m if n == 'stomach' else stomach if out else None; out.append(Mesh(m.pos, m.idx, m.nrm, **{a: m.at[a] for a in ('col', 'rough', 'ao', 'key', 'thin', 'kind', 'uv')}))
    if only: return [cache_order(placed(k, m)) for m in out]
    if SHARES is CLOSE: out = [cache_order(placed(k, s.hang(m) if int(m.at['kind'][0, 0]) == KEYS.index('colon') else m)) for m in out]
    if SHARES is CLOSE:   # (the stomach's vessels; then where each organ's triangles begin)
        q = laid(S.arcades(s, lambda p: np.ones(len(p), bool), rng(12)), {'stomach': stomach}); L_ = []
        for kind in ('art', 'vein'):
            t = [tube(e[:, :3], e[:, 3], sides=6 if r[0] > .7 else 4, caps=False) for p, r, a, b in q if a == kind and len(p) > 4 for e in [along(np.column_stack([p, r]), 2.6)] if len(e) > 1]; m = join(t); tint(m, kind, no, s); m.at['col'] = (m.at['col'] * .8 + lin('#c9786a') * .2).astype(F); one = np.ones(len(m.pos), F); m.set(ao=one, key=one * .9, thin=one * .3, uv=np.zeros((len(m.pos), 2), F), kind=np.column_stack([np.full(len(m.pos), KEYS.index('stomach')), np.full(len(m.pos), N_.index(kind)), one * 255, one * 255])); L_.append(cache_order(placed(k, Mesh(m.pos, m.idx, m.nrm, **{a: m.at[a] for a in ('col', 'rough', 'ao', 'key', 'thin', 'kind', 'uv')}))))
        out += L_; at, box, n0 = {}, {}, 0; out.sort(key=lambda m: int(m.at['kind'][0, 0]))
        full = {q: np.concatenate([m.pos for m in out if KEYS[int(m.at['kind'][0, 0])] == q]) for q in {KEYS[int(m.at['kind'][0, 0])] for m in out}}
        for m in out: q_ = KEYS[int(m.at['kind'][0, 0])]; a = at.setdefault(q_, [n0 * 3, 0]); a[1] += len(m.idx) * 3; n0 += len(m.idx); y = spun(m.pos, full[q_], TURN.get(q_, 0)); y = np.array([y.min(0), y.max(0)]); w_ = box.setdefault(KEYS[int(m.at['kind'][0, 0])], y); w_[0] = np.minimum(w_[0], y[0]); w_[1] = np.maximum(w_[1], y[1])
        m = join(out); print(k, 'close', at, 'corners', len(m.pos), flush=True); return m, {q: dict(at=a, lo=box[q][0].round(1).tolist(), hi=box[q][1].round(1).tolist(), **({'turn': [TURN[q], *((full[q].min(0) + full[q].max(0)) / 2).round(1).tolist()[::2]]} if q in TURN else {})) for q, a in at.items()}, float(many)
    m = placed(k, join(out)); print(k, 'organs', len(m.idx), 'corners', len(m.pos), flush=True); return cache_order(m), float(many)
TURN = dict(spleen=40)   # (what turns as it comes, degrees about the upright: the spleen shows its hollow side. lo and hi are its box when it has turned)
def spun(P, of, deg): c = (of.min(0) + of.max(0)) / 2; a = np.radians(deg); x, z = P[:, 0] - c[0], P[:, 2] - c[2]; return np.column_stack([c[0] + np.cos(a) * x + np.sin(a) * z, P[:, 1], c[2] - np.sin(a) * x + np.cos(a) * z])
# how many triangles an organ that has come forward is drawn with till one is near (sets/organs.js)
FEW = dict(lungs=22000, stomach=8000, gut=10500, colon=7600, uterus=17000, kidneys=17000, spleen=5500, pancreas=8500, bladder=5000, prostate=12000)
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
def anew(k, close, n):
    """One organ that comes forward made again, the others as they are kept."""
    m, at, many = close; b, c = (q // 3 for q in at[n]['at']); L = [Mesh(q.pos, q.idx, q.nrm, **{a: np.asarray(q.at[a], F) for a in m.at}) for q in organs(k, None, CLOSE, n)]; P = np.concatenate([q.pos for q in L]); T = sum(len(q.idx) for q in L)
    def cut(i): u, j = np.unique(i, return_inverse=True); return Mesh(m.pos[u], j.reshape(-1, 3), m.nrm[u], **{a: m.at[a][u] for a in m.at})
    q = join([x for x in (cut(m.idx[:b]), *L, cut(m.idx[b + c:])) if len(x.idx)]); at = {a: {x: v[x] for x in ('at', 'lo', 'hi', 'turn') if x in v} for a, v in at.items()}
    for v in at.values(): v['at'] = [v['at'][0] + 3 * (T - c) * (v['at'][0] > b * 3), v['at'][1]]
    at[n].update(at=[b * 3, T * 3], lo=P.astype(float).min(0).round(1).tolist(), hi=P.astype(float).max(0).round(1).tolist()); print(k, n, 'anew', c, '->', T, 'corners', len(q.pos), at[n], flush=True); return q, at, many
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
def soft_line(P, step=9.0): P = np.asarray(P, float); q = along(np.column_stack([P, np.zeros(len(P))]), 2.0)[:, :3]; q = np.column_stack([ndi.gaussian_filter1d(q[:, a], 7, mode='nearest') for a in range(3)]); w = np.exp(-(np.arange(len(q)) / 9.0) ** 2)[:, None]; q = q + (P[0] - q[0]) * w + (P[-1] - q[-1]) * w[::-1]; n = max(3, int(len(q) * 2 / step)); return q[np.linspace(0, len(q) - 1, n).round().astype(int)]   # (smooth, but it ends where it was told to: drawn in by the smoothing, the vessels stood a finger apart at every elbow and knee)
def fewer_points(q, r, e):
    """A line by as few places as keep it within e mm."""
    keep = {0, len(q) - 1}; todo = [(0, len(q) - 1)]
    while todo:
        a, b = todo.pop(); d = q[b] - q[a]; l = np.linalg.norm(d) + 1e-9; v = q[a:b + 1] - q[a]; h = np.linalg.norm(v - np.outer(np.clip(v @ d / l, 0, l), d / l), axis=1); i = int(h.argmax())
        if h[i] > e and b - a > 1: keep.add(a + i); todo += [(a, a + i), (a + i, b)]
    k = sorted(keep); return q[k], r[k]
def limbs(k, B, end):
    """The vessels of neck, arms and legs: [(places, radius, 0 artery or 1 vein)]; end: where the trunk's end, by name and side."""
    c_ = FIT[k]['cranium']; Hd = lambda P: 1000 * ((np.asarray(P, float) - c_['from']) @ np.array(c_['turn']).T * c_['scale'] + c_['to']); sk = Scene([SKULL.kept()['skull']]); R = rng(5 if k == 'w' else 6); out = []; no = Noise(8); V = lambda x=0, y=0, z=0: np.array([x, y, z], float)
    def line(P, r0, r1, vein, twigs=0, stray=2.6, least=3.5):
        q = soft_line(P); n = len(q); t = np.linspace(0, 1, n); q = B.under(q + stray * np.stack([no.fbm((q / 70 + 7 * a + 50 * vein).astype(F), 1.0, 2) for a in range(3)], 1) * np.minimum(1, 6 * np.minimum(t, 1 - t))[:, None], least); r = r0 + (r1 - r0) * t; out.append((q, r, vein))
        for _ in range(int(twigs * .34 + .5)):
            i = int(R.uniform(.06, .88) * n); d = norm(q[min(i + 1, n - 1)] - q[max(i - 1, 0)]); u = R.normal(size=3); u = norm(u - d * (u @ d)); a = R.uniform(.5, .95); g = norm(d * np.cos(a) + u * np.sin(a)); p = [q[i]]; l = R.uniform(35, 95)
            for j in range(int(l / 9)): g = norm(g + .22 * d + .16 * R.normal(size=3)); p.append(p[-1] + g * 9)
            p = np.array(p); far = B.deep(p)[0] < 4.0; p = p[:int(far.argmax()) if far.any() else len(p)]
            if len(p) < 3: continue
            w = r[i] * R.uniform(.40, .58); out.append((p, np.linspace(w, .35 * w, len(p)), vein))
            if len(p) > 6 and R.random() < .6: j = int(len(p) * R.uniform(.3, .6)); g = norm(p[j + 1] - p[j] + 6 * R.normal(size=3)); e = B.under(np.array([p[j] + g * 9 * m_ + norm(p[j + 1] - p[j]) * 3 * m_ for m_ in range(5)]), 4.0); out.append((e, np.linspace(.6 * w, .25 * w, 5), vein))
    big = 1.0 if k == 'w' else 1.12
    crown = [(lambda w: Hd([0, *(np.array([1560., 55.]) + w * (300 - float(sk.e.run(np.array([[0, 1560 + w[0] * 300, 55 + w[1] * 300]], F), np.array([[0, -w[0], -w[1]]], F), query='DISTANCE')[0]) - 7))]))(np.array([np.cos(g_), np.sin(g_)])) for g_ in np.radians(np.linspace(52, -118, 26))]
    for s in (1, -1):
        X = lambda x, y=0, z=0: V(s * x, y, z)   # (x outward)
        for v in (0, 1):
            o = X(5, 0, -4) if v else V(); w = 1.18 if v else 1.0; c = lambda n, f: B.at(n, s, f)
            # the arm: under the collarbone, along the inner side of the upper arm, over the front of the elbow, down both sides of the forearm into the palm
            *b, a = end[v]['arm', s]; top = c('humerus', .93); el = c('humerus', .04) + X(-4, 0, 17); line([*b, a, a * .55 + top * .45 + X(0, 8, 4), top + X(-30, -26, 6) + o, c('humerus', .70) + X(-17, 0, 4) + o, c('humerus', .4) + X(-15, 0, 6) + o, el + o], 3.8 * big * w, 2.5 * big * w, v, 7)
            palm = np.concatenate(B.b['hand', s]).mean(0) if len(B.b['hand', s]) else c('radius', 0) - V(0, 60)
            for n, out_, f0 in (('radius', 6, .86), ('ulna', -5, .84)): line([el + o, c(n, f0) + X(0, 0, 11) + o, c(n, .5) + X(out_, 0, 9) + o, c(n, .08) + X(out_ * .6, 0, 9) + o, palm + (c(n, 0) - palm) * .55 + X(0, 0, 6) + o * .5, palm + V(0, -2, 6) + o * .4], 2.0 * big * w, .8 * w, v, 4)
# (they end in the palm: on into the fingers they ran out past the glass)
            # the leg: over the groin, round the thigh's inner side to the hollow of the knee, three ways down, over the foot
            a = end[v]['leg', s][0]; gr = c('femur', .93) + X(-24, 6, 26) + o; kn = c('femur', .03) + X(0, 0, -25); side = a * .52 + gr * .48 + X(6, 6, -20); line([side, side + X(-6, -34, -22), side + X(-22, -66, -30)], 3.4 * big * w, 1.6 * w, v, 5); line([a, a * .78 + gr * .22 + X(5, 0, -9), side, gr, c('femur', .74) + X(-26, 0, 26) + o, c('femur', .46) + X(-24, 0, 10) + o, c('femur', .22) + X(-14, 0, -16) + o, kn + o, c('tibia', .90) + X(4, 0, -24) + o], 6.0 * big * w, 3.4 * big * w, v, 12); fork = c('tibia', .90) + X(4, 0, -24) + o; line([c('femur', .84) + X(-25, 0, 27) + o, c('femur', .66) + X(-8, 0, -14) + o, c('femur', .42) + X(6, 0, -20) + o, c('femur', .24) + X(10, 0, -16)], 3.4 * big * w, 1.5 * w, v, 6)
            mid = lambda f, z: (c('tibia', f) + c('fibula', f)) / 2 + V(0, 0, z); ft = np.concatenate(B.b['foot', s]); hl = ft[:, 2].min(); ln = np.ptp(ft[:, 2]); on = lambda f, up: (lambda q: V(q[:, 0].mean(), q[:, 1].max() + up, hl + f * ln))(ft[np.abs(ft[:, 2] - hl - f * ln) < 14]); ankle = V(*((c('tibia', .02) + V(0, 0, 22)))) + o
            line([fork, mid(.84, 4) + o, mid(.6, 12) + o, mid(.3, 14) + o, ankle, on(.62, 3) + o * .5], 2.4 * big * w, 1.4 * w, v, 5); line([fork, c('tibia', .66) + X(-4, 0, -25) + o, c('tibia', .3) + X(-9, 0, -20) + o, c('tibia', .03) + X(-24, -4, -12) + o * .5, V(ft[:, 0].mean(), 26, hl + .38 * ln)], 2.5 * big * w, 1.3 * w, v, 5); line([fork, c('fibula', .72) + X(-6, 0, -16) + o, c('fibula', .35) + X(-4, 0, -12) + o, c('fibula', .06) + X(2, 0, -12) + o], 1.9 * big * w, 1.0 * w, v, 3)
            T_ = ft[ft[:, 2] > hl + .8 * ln]; xs = np.linspace(T_[:, 0].min() + 8, T_[:, 0].max() - 8, 4)
            for x in xs: line([on(.62, 3) + o * .5, V(x * .6 + on(.7, 0)[0] * .4, on(.76, 2)[1], hl + .77 * ln), V(x, 14, hl + .93 * ln)], 1.1 * w, .6, v)
            # the neck and the head, along BodyParts3D's own carotid (fit.json, cranium, takes its places here): the artery up beside the windpipe, in through the skull's base, under the brain and out into its side groove; one branch over the brain's middle.
            # The vein from the inner side of the skull's back, round behind the ear, out through the base and down beside the artery. (Both ran up over the temple before: before a brain in a glass head that was a rod that stopped in the air)
            *b, a = end[v]['neck', s]; h = lambda x, y, z: Hd([s * x, y, z]); (vb, hw), (wp, ww) = B.throat; low = [wp + X(ww + (12 if v else 6), 0, -8), vb + X(hw + (9 if v else 3), 0, -12 if v else -9)]   # (beside the windpipe, then beside the voice box)
            if v == 0:
                line([*b[1:], a, *low, h(33, 1460, 107), h(27, 1475, 105), h(23, 1487, 103), h(16, 1501, 97), h(13, 1513, 97), h(13, 1524, 109), h(13, 1535, 111)], 3.4 * big, 2.0, v, 0, 1.2, 8.); line([h(13, 1535, 111), h(26, 1536, 109), h(41, 1539, 106), h(51, 1547, 98), h(55, 1556, 83), h(56, 1566, 63), h(55, 1574, 42)], 1.7, .7, v, 0, .8); line([h(13, 1535, 111), h(5, 1542, 121), h(2.5, 1556, 131), h(2.5, 1575, 130), h(2.5, 1590, 112), h(2.5, 1596, 86), h(2.5, 1592, 58)], 1.3, .6, v, 0, .5)
                line([low[1] * .6 + h(33, 1460, 107) * .4, low[1] * .3 + h(42, 1458, 104) * .7, h(47, 1468, 98)], 2.0, 1.2, v, 0, .8, 7.)
            else:
                rim = lambda az, y, d: (lambda o, w: o + w * (float(sk.e.run(o[None].astype(F) + w[None].astype(F) * 300, -w[None].astype(F), query='DISTANCE')[0]) * -1 + 300 - d))(np.array([0, y, 55.]), np.array([np.sin(az), 0, np.cos(az)])); back_ = [Hd(rim(s * np.radians(g_), y_, 9.)) for g_, y_ in ((112, 1494), (126, 1504), (142, 1510), (160, 1513), (172, 1515))] + [crown[-1]]
                line([*b[1:], a, *low, h(38, 1462, 90), h(31, 1481, 74), h(42, 1484, 58), *back_], 4.0 * big, 2.2, v, 0, 1.0, 6.)
        if s < 0:   # the vein over the brain's middle, inside the skull's crown, down to where the two of its back meet
            line(crown, .7, 2.6, 1, 0, .2)
        # two veins that lie under the skin: up the inner side of the leg from the ankle to the groin; up the outer side of the arm
        X = lambda x, y=0, z=0: V(s * x, y, z); c = lambda n, f: B.at(n, s, f); line([c('tibia', .04) + X(-26, 0, 10), c('tibia', .4) + X(-34, 0, -2), c('tibia', .85) + X(-42, 0, -18), c('femur', .1) + X(-48, 0, -12), c('femur', .45) + X(-46, 0, 14), c('femur', .74) + X(-30, 0, 34), c('femur', .88) + X(-24, 0, 30)], 1.6, 2.6, 1, 8); line([c('radius', .1) + X(12, 0, 0), c('radius', .55) + X(16, 0, 10), c('humerus', .06) + X(18, 0, 16), c('humerus', .5) + X(18, 0, 20), c('humerus', .85) + X(4, 0, 30), end[1]['arm', s][-1] * .35 + (c('humerus', .93) + X(-20, 0, 18)) * .65], 1.4, 2.2, 1, 6)
    return out
def hips(W):
    """Her pubic bones and sit bones: the atlas's woman has only the wings of her hips, and her bladder and womb hung under them in the open. The man's (same atlas), each side laid on her wing by the wing of his (turned, sized and stretched till both lie on one another, about 3 mm apart), the two brought together at the joint in front, and the arch under it opened as a woman's is. -> parts for A.parts' list"""
    M = Atlas('m'); out = []; pts = lambda A, rx: np.concatenate([p[1] for p in A.parts(rx)]).astype(float)
    for side in 'LR':
        a, b = pts(M, '_ilium_compact_bone_' + side), pts(W, '_ilium_compact_bone_' + side); X = a - a.mean(0); T = cKDTree(b); L_, o = np.eye(3), b.mean(0); B_ = b[::3]
        for i in range(140):
            y = X @ L_.T + o; d, j = T.query(y); e, g = cKDTree(y).query(B_); S_ = np.concatenate([X, X[g]]); D = np.concatenate([b[j], B_]); w = np.concatenate([1 / (1 + (d / 4) ** 2), 1 / (1 + (e / 4) ** 2)])
            if i < 40: c0, c1 = (S_ * w[:, None]).sum(0) / w.sum(), (D * w[:, None]).sum(0) / w.sum(); U, s, Vt = np.linalg.svd(((S_ - c0) * w[:, None]).T @ (D - c1)); L_ = Vt.T @ np.diag([1, 1, np.sign(np.linalg.det(Vt.T @ U.T))]) @ U.T * s.sum() / (((S_ - c0) ** 2).sum(1) * w).sum(); o = c1 - L_ @ c0
            else: H = np.column_stack([S_, np.ones(len(S_))]) * np.sqrt(w)[:, None]; C = np.linalg.lstsq(H, D * np.sqrt(w)[:, None], rcond=None)[0]; L_, o = C[:3].T, C[3]
        print('w hip', side, 'his wing on hers, mm', np.sqrt((d ** 2).mean()).round(1)); out += [[p[0].replace('VH_M', 'his'), (p[1] - a.mean(0)) @ L_.T + o, p[2], 1 if side == 'L' else -1] for p in M.parts('_(pubis|ischium)_compact_bone_' + side)]
    near = {s: min((p[1][:, 0] * s).min() for p in out if p[3] == s) for s in (1, -1)}; mid = (near[1] - near[-1]) / 2; q = np.concatenate([p[1][np.abs(p[1][:, 0] - mid) < 14] for p in out]); low = q[:, 1].min() + .25 * np.ptp(q[:, 1])
    for p in out: s = p[3]; x = (p[1][:, 0] - mid) * s; p[1][:, 0] = mid + s * (x + (2.4 - (near[s] - mid * s)) * smoothstep(46, 12, x) + .20 * np.maximum(low - p[1][:, 1], 0))
    print('w hips: the joint in front at x', mid.round(), 'y', q.min(0).round()[1], q.max(0).round()[1], 'the two were', (near[1] + near[-1]).round(1), 'mm apart'); return [(p[0], p[1].astype(F), p[2]) for p in out]
def tucked(k, m, of, least, soft, but=()):
    """What stands in a glass figure keeps under that figure's own skin (of: solid_of): the atlas's bodies are a little wider in the flank, and a loop of bowel that came out through the glass was brown there and pale within. The nearer the skin the more it is pressed together, from soft mm down to least; but: kinds that stay."""
    far = lambda P: ndi.map_coordinates(of.g, ((np.asarray(P, float) - of.lo) / 3.0).T, order=1, mode='nearest')
    def f(P): d = -far(P); n = norm(np.stack([far(P + a) - far(P - a) for a in np.eye(3) * 5], -1) + 1e-9); u = np.maximum(soft - d, 0); w = soft - least; return P - n * (u - w * (1 - np.exp(-u / w)))[:, None]
    P = m.pos.astype(float); go = ~np.isin(m.at['kind'][:, 0], [KEYS.index(b) for b in but]) if 'kind' in m.at else np.ones(len(P), bool); d0 = far(P); p = np.where(go[:, None], f(P), P); n = np.where(go[:, None], norm(f(P + m.nrm * .5) - f(P - m.nrm * .5)), m.nrm); q = Mesh(p.astype(F), m.idx, n.astype(F)); q.at = m.at
    print(k, 'outside the glass skin: %d corners, by %.1f mm; now by %.1f mm; moved %.1f mm at most' % ((d0 > 0).sum(), d0.max(), far(p).max(), np.linalg.norm(p - P, axis=1).max()), flush=True); return q
def lean(k, m, of):
    """What stands in the throat goes with the figure's own neck, the voice box as one piece, the windpipe drawn after it: both givers hold their heads otherwise, hers reached five centimetres before the throat, and on both the voice box stood behind the chin instead of under it. Its top comes to where chin and neck meet, its front close under the skin. -> a function of places: how far each goes, mm."""
    far = lambda P: ndi.map_coordinates(of.g, ((np.asarray(P, float) - of.lo) / 3.0).T, order=1, mode='nearest'); P = m.pos[m.at['kind'][:, 0] == KEYS.index('airway')].astype(float); y1 = P[:, 1].max(); T = P[P[:, 1] > y1 - 48]
    row = of.g[:, int(round((y1 - 50 - of.lo[1]) / 3)), :] < 0; i, j = np.where(row); x = of.lo[0] + 3 * i; near = np.abs(x - T[:, 0].mean()) < 90; mid = x[near].mean(); dx = mid - T[:, 0].mean()
    ys = np.arange(y1 - 120, y1 + 12, 2.0); zs = np.arange(of.lo[2], of.lo[2] + 3 * of.g.shape[2], 2.0); front = np.array([zs[far(np.column_stack([zs * 0 + mid, zs * 0 + y, zs])) < 0].max() for y in ys]); i0 = int(front.argmin()); nape = next((ys[i] for i in range(i0, len(ys) - 4) if front[i + 4] - front[i] > 8), ys[-1]); dy = min(0, nape + 4 - y1);   # (where chin and neck meet: from there up the outline runs forward faster than up)
    dz = next((-z for z in range(-8, 80) if far(T + [dx, dy, -z]).max() < -4), 0); go = np.array([dx, dy, dz]); print(k, 'the voice box goes with the neck by', go.round(1), 'its top', round(float(y1 + dy)), flush=True)
    return lambda Q: go * (smoothstep(y1 - 150, y1 - 55, np.asarray(Q, float)[:, 1]) * smoothstep(95, 60, np.abs(np.asarray(Q, float)[:, 0] - T[:, 0].mean())))[:, None]
def throat(k, m, of): on = np.isin(m.at['kind'][:, 0], [KEYS.index('airway'), KEYS.index('gullet')]); p = m.pos.astype(float); p[on] += lean(k, m, of)(p[on]); q = Mesh(p.astype(F), m.idx, m.nrm); q.at = m.at; return q
def solid_of(k): V, T = shell_of(k, '_clear'); return grid([('skin', home(k, V), T)], 3.0, 4, 6, False, 1.0)
def banded(m, step=20.0):
    """Its triangles from the top down, in bands: while the glass comes down a figure only the bands over its line are drawn (all the rest pressed flat into the line would lie round head and neck as a disc of red threads). -> the skin, [height of the first band's top, a band's height, triangles' corners down to each band's end]"""
    y = m.pos[:, 1][m.idx].max(1); y0 = float(y.max()); b = np.floor((y0 - y) / step).astype(int); o = np.argsort(b, kind='stable'); t = m.idx[o]; _, first = np.unique(t.ravel(), return_index=True); seq = t.ravel()[np.sort(first)]; to = np.zeros(len(m.pos), int); to[seq] = np.arange(len(seq)); q = Mesh(m.pos[seq], to[t], m.nrm[seq]); q.at = {a: v[seq] for a, v in m.at.items()}; return q, [round(y0, 1), step, (np.cumsum(np.bincount(b)) * 3).tolist()]
def coarse(m, tris, whole=None, step=20.0):
    """A second, coarser list of triangles over the same corners, for the figure one does not go up to; whole: triangles that stay as they are. -> (the list, its bands as `banded` has them)"""
    stay = np.zeros(len(m.idx), bool) if whole is None else whole; i = m.idx[~stay].astype(np.uint32).ravel(); o = np.zeros_like(i); n = simplify_attr(o, i, m.pos, np.column_stack([m.nrm, m.at['kind'][:, :1] * .5]).astype(F), [.15, .15, .15, 1.], 3 * tris, .2); t = np.concatenate([m.idx[stay], o[:n].reshape(-1, 3).astype(np.int64)])
    y = m.pos[:, 1][t].max(1); y0 = float(m.pos[:, 1].max()); b = np.maximum(np.floor((y0 - y) / step).astype(int), 0); a = np.argsort(b, kind='stable'); return t[a].ravel().astype(np.uint16 if len(m.pos) < 65536 else np.uint32), [round(y0, 1), step, (np.cumsum(np.bincount(b)) * 3).tolist()]
def build(k, o):
    A, P3 = Atlas(k), Parts3D(); go_ = lean(k, o, solid_of(k)); on = lambda P: np.asarray(P, float) + go_(P); t_ = on(o.pos[o.at['kind'][:, 0] == KEYS.index('airway')]); y_ = t_[:, 1].max(); level = lambda a, b: (lambda q: ((q.min(0) + q.max(0)) / 2, np.ptp(q[:, 0]) / 2))(t_[(t_[:, 1] < y_ - a) & (t_[:, 1] > y_ - b)]); B = Long(k); B.throat = level(10, 34), level(58, 72); out = {}; T = []; end = []; mx = home(k, np.array([[0, 1200., 0]]))[0, 0]
    # (at the heart the vessels are the opened body's own, organs_chest.py's `courses`: they lie round what the measured heart has of them. The atlas's left its stumps standing open beside them)
    from organs_way import along
    OWN_ = (r'|aortic_arch|ascending_aorta|pulmonary_trunk', r'|superior_vena_cava'); G_ = CHEST.courses(k); up_ = G_['cava'][0].copy(); up_[0] += [2, 0, 0, 4]; up_[-1] += [6, 0, -9, -1]; up_[-2] += [2, 0, -4, 0]; near_ = ([G_['aorta'][0][:10]], [up_, *G_['pulm']])   # (the lungs' trunk carries used blood: blue, as on every such model; the hollow vein's upper end keeps behind the lung)
    for i, (rx, n) in enumerate(((ART, 3000), (VEIN, 2500))):
        q = share(welded(A.parts(rx, NOT + OWN_[i])), n); m = join(q); t_ = Scene([m]).e.run((m.pos - m.nrm * .06).astype(F), (-m.nrm).astype(F), query='DISTANCE'); t_ = np.where(t_ > 60, np.median(t_[t_ < 60]), t_) / 2; at_ = np.cumsum([0] + [len(a.pos) for a in q]); t_ = np.concatenate([np.maximum(t_[x:y], .8 * np.median(t_[x:y])) for x, y in zip(at_, at_[1:]) if y > x]);   # (a piece's rounded end is not a thinner vessel: thin ones are drawn dark)
        m.set(calibre=t_.astype(F)); even(m, 'calibre', 6); m.set(kind=np.column_stack([np.full(len(m.pos), i), np.clip(m.at.pop('calibre') * 20, 6, 250), np.zeros(len(m.pos)), np.zeros(len(m.pos))])); m = placed(k, m); m.pos = on(m.pos).astype(F); T.append(m); e = {}
        tip = lambda rx, up: (lambda V: V[np.argsort(-up * V[:, 1])[:14]].mean(0))(on(home(k, np.concatenate([a[1] for a in A.parts(rx, NOT)]))))
        if i: S_, I_ = tip('superior_vena_cava', 1), tip('inferior_vena_cava_b', -1); e = {(n_, s): [S_, np.array([S_[0] * .5 + mx * .5 + s * 34, S_[1] + 26, S_[2] - 2])] for n_ in ('arm', 'neck') for s in (1, -1)}; e.update({('leg', s): [I_] for s in (1, -1)})
        else: R_, C_, U_, D_ = tip('brachiocephalic_artery_b', 1), tip('left_common_carotid_artery_b', 1), tip('left_subclavian_artery_b', 1), tip('descending_aorta_b', -1); e = {('arm', 1): [U_], ('arm', -1): [R_], ('neck', 1): [C_], ('neck', -1): [R_], ('leg', 1): [D_], ('leg', -1): [D_]}
        end.append(e); print(k, 'vein' if i else 'artery', 'ends', {a: b[-1].round().astype(int).tolist() for a, b in e.items()})
    for v, L_ in enumerate(near_):
        for q in L_:
            q = along(q, 3.0); q = np.column_stack([ndi.gaussian_filter1d(q[:, j], 2, mode='nearest') for j in range(4)]); p, r_ = fewer_points(on(home(k, q[:, :3])), q[:, 3], .5); m = tube(p.astype(F), r_.astype(F), sides=9, caps=True); m.set(kind=np.tile([v, 200, 0, 0], (len(m.pos), 1))); T.append(m)
    for p, r_, v in limbs(k, B, end): p, r_ = fewer_points(p, r_, .8 if np.max(r_) > 1.6 else 1.1 if r_[0] > 1.3 else 2.0); m = tube(p.astype(F), np.maximum(r_, .5).astype(F), sides=5 if r_[0] > 3 else 4 if r_[0] > 1.3 else 3, caps=False); m.set(kind=np.column_stack([np.full(len(m.pos), v), np.repeat(np.clip(r_ * 20, 0, 255), len(m.pos) // len(p))[:len(m.pos)] if len(m.pos) % len(p) == 0 else np.full(len(m.pos), r_.mean() * 20), np.zeros(len(m.pos)), np.zeros(len(m.pos))])); T.append(m)
    for m in T: m.at = {'kind': m.at['kind']}
    out['tree_' + k] = cache_order(join(T))
    # the cage and the spine, each as one skin: no caps where a rib meets its gristle. (Two skins, since the spine stands behind everything and took half the triangles: seen close, a rib had the edges of a box)
    B_ = [(m, g) for _, m, g in CAGE.cage(k)]; q = [(p[0], boned(k, p[1]), p[2]) for n in ('thoracic vertebra', 'lumbar vertebra') for p in P3.parts(n)]; G = grid(q, 1.5, 6, 1.5, False, .9); v, f, *_ = measure.marching_cubes(np.pad(G.g - .5, 1, constant_values=9), 0); m = pieces(Mesh((v - 1) * 1.5 + G.lo, f), 200); m.normals(); B_.append((simplify(m, 1700), .35))   # (with the fine form's own directions: worked out from the few triangles left, a bone's outline broke up into scratches)
    # the neck's seven, each a bone of its own: the uppermost where the skull holds it (fit.json, cranium), the lowest on the chest's spine, those between shared out
    SK = SKULL.kept(); c = FIT[k]['cranium']; top = lambda P: back(k, 1000 * ((np.asarray(P, float) - c['from']) @ np.array(c['turn']).T * c['scale'] + c['to']))
    for i in range(1, 8): v = SK[f'c{i}']; w = smoothstep(7.6, .9, i); a, b = boned(k, v.pos), top(v.pos); n = Mesh((a * (1 - w) + b * w).astype(F), v.idx.copy()); n.normals(); B_.append((n, .15)); print(k, 'neck bone', i, 'moved', (b - a).mean(0).round() * round(float(w), 2)) if i in (1, 4, 7) else None
    # the shoulders: from the breastbone out to where the arm hangs
    for s, side in ((1, 'left'), (-1, 'right')):
        q = [(p[0], boned(k, p[1]), p[2]) for n in ('clavicle', 'scapula') for p in P3.parts(n)]; q = [p for p in q if (p[1][:, 0].mean() - 0) * s > 0]; a = np.concatenate([p[1] for p in q]); arm = back(k, B.at('humerus', s, .93)[None])[0]; tip = a[np.argsort(-a[:, 0] * s)[:40]].mean(0); go = arm + [s * 2, 20, -6] - tip; x0 = np.abs(a[:, 0]).min(); print(k, side, 'shoulder moved', go.round()); B_ += [(a, 0.) for a in share(welded([(p[0], p[1] + go * smoothstep(x0 + 8, np.abs(tip[0]), np.abs(p[1][:, 0]))[:, None], p[2]) for p in q]), 1500)]
    B_ += [(a, 0.) for a in share(welded(A.parts(r'_pelvis/|sacrum|coccyx', NOT) + (hips(A) if k == 'w' else [])), 3000 if k == 'w' else 2600)]; [m.set(kind=np.tile([100 * g, 255 * {0.: .24, 1.: .10, .15: .60, .35: .30}[g], 0, 0], (len(m.pos), 1)).astype(F)) for m, g in B_]; [setattr(m, 'at', {'kind': m.at['kind']}) for m, _ in B_]; m = join([m for m, _ in B_]); out['bones_' + k] = cache_order(placed(k, m)); print(k, {a: len(b.idx) for a, b in out.items()}, flush=True); return out
if __name__ == '__main__':
    if '--one' in sys.argv:   # (w | m --one kidneys: that organ alone, in the files of the whole ones)
        for k in 'wm':
            if k not in next((a for a in sys.argv[1:] if a in ('w', 'm')), 'wm'): continue
            p = f'{WORK}/clear_{k}.pkl'; o, many, close = pickle.load(open(p, 'rb')); m, at, n = close = anew(k, close, sys.argv[sys.argv.index('--one') + 1]); pickle.dump((o, many, close), open(p, 'wb'), 4); f = fewer_each(m, at)
            film(data_file(__file__, 'organs_whole_' + k), meshes={'close': m}, arrays={'close_1': f, 'hole_1': hollows(k, m, f, at)}, meta={'from': 'Human Reference Atlas v1.10 (CC BY 4.0); BodyParts3D 4.0 (CC BY 4.0)', 'many': n, 'at': at}, order=lambda m: m)
        raise SystemExit
    A_ = {}; near, M, meta = {}, {}, {'from': 'Human Reference Atlas v1.10 (CC BY 4.0); BodyParts3D 4.0 (CC BY 4.0)'}; who = next((a for a in sys.argv[1:] if a in ('w', 'm')), 'wm')
    for k in 'wm':   # (each body's parts are kept: one letter alone is quick)
        if '--only' in sys.argv and k not in who: continue   # (w --only and m --only side by side, then --pack: both from what is kept)
        p = f'{WORK}/clear_{k}.pkl'
        if (k in who and '--pack' not in sys.argv) or not os.path.exists(p[:-4] + '_all.pkl'): o, many, close = pickle.load(open(p, 'rb')) if '--lines' in sys.argv else (lambda s: organs(k, s, SHARES) + (organs(k, s, CLOSE),))(whole(k)); pickle.dump((o, many, close), open(p, 'wb'), 4); q = build(k, o); q['organs_' + k] = o; pickle.dump((q, many), open(p[:-4] + '_all.pkl', 'wb'), 4)
        q, meta[k] = (lambda a: (a[0], dict(many=a[1])))(pickle.load(open(p[:-4] + '_all.pkl', 'rb'))); of = solid_of(k); q['organs_' + k] = tucked(k, throat(k, q['organs_' + k], of), of, 5., 24., ('liver',)); q['bones_' + k] = tucked(k, q['bones_' + k], of, 3., 9.); q = {a: banded(m) for a, m in q.items()}; meta[k]['bands'] = [q[a + k][1] for a in ('organs_', 'tree_', 'bones_')]; b_ = q['bones_' + k][0]; neck = np.abs(b_.at['kind'][b_.idx[:, 0], 1] - 255 * .6) < 2; far_ = {a: coarse(q[a + k][0], n, w) for a, n, w in (('organs_', 13000, None), ('tree_', 5200, None), ('bones_', 5200, neck))}; A_.update({a + k + '_far': l for a, (l, _) in far_.items()}); meta[k]['bands1'] = [far_[a][1] for a in far_]; print(k, 'from afar', {a: len(l) // 3 for a, (l, _) in far_.items()}, 'the neck', int(neck.sum())); M.update({a: m for a, (m, _) in q.items()}); near[k] = pickle.load(open(p, 'rb'))[2]
    if '--only' in sys.argv: raise SystemExit
    for k in 'wm': film(data_file(__file__, 'organs_whole_' + k), meshes={'close': near[k][0]}, arrays=(lambda f: {'close_1': f, 'hole_1': hollows(k, near[k][0], f, near[k][1])})(fewer_each(near[k][0], near[k][1])), meta={'from': meta['from'], 'many': near[k][2], 'at': near[k][1]}, order=lambda m: m)   # (a file a body: one goes up to one of them)
    film(data_file(__file__, 'organs_glass'), meshes=M, arrays=A_, meta=meta, order=lambda m: m)
