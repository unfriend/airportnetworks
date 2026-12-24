# The median section of your head and upper neck (the set `head`): the cut face in the plane z = 0, the far half's
# cavity walls behind it, the fine soft palate round SITE, and the air that is breathed in through it.
# usage: HEAD_SRC=<BodyParts3D 4.0 unzipped> python head.py <work folder> [step ...]
#   steps: map (the midline map, 20 s)  plate (the cut face)  wall (the far half)  fine (round SITE)  air (streamlines)
#   then: node packages/infection/src/models/head.mjs <work folder>   writes data/head.bin
# What is measured: BodyParts3D 4.0 (CC BY 4.0), fitted to our own face's outline (models/you-profile.json). What is
# sculpted here is said in src/notes/head.md. Lengths: cm, the origin WORLD.SITE, x to the back of the head, y up, z to
# the viewer; the far half (what is seen behind the cut) is z < 0.
import os, sys, json, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
import scipy.ndimage as nd
import head_bp as B

PX = 0.015                                   # cm a pixel of the midline map
X0, X1, Y0, Y1 = -12., 17., -38., 20.
NX, NY = int((X1 - X0) / PX), int((Y1 - Y0) / PX)
ix = lambda x: (np.asarray(x) - X0) / PX
iy = lambda y: (np.asarray(y) - Y0) / PX
xs = X0 + (np.arange(NX) + .5) * PX
ys = Y0 + (np.arange(NY) + .5) * PX

# ---------------------------------------------------------------- the tissues
# name: colour (as it shows), roughness, grain tile (look.js TILES), how strong, how far it lies back (cm), how large the grain is
T = ['air', 'soft', 'fat', 'skin', 'bone', 'spongy', 'brain', 'white', 'stem', 'cereb', 'cart', 'tong', 'musc',
     'palate', 'teeth', 'disc', 'gullet', 'cord', 'lining', 'gland', 'vessel', 'hair', 'sept']
L = {n: i for i, n in enumerate(T)}
LOOK = {
  'air':    ('#0a0708', .9, 0, 0, .0, 1.0),
  'soft':   ('#a9655e', .62, 3, .60, .020, 1.0),
  'fat':    ('#e8c279', .50, 2, .55, .016, 2.2),
  'skin':   ('#c98c74', .45, 3, .30, .006, 2.0),
  'bone':   ('#f1e6cf', .34, 2, .30, .004, 2.6),
  'spongy': ('#c9a88a', .72, 2, 1.0, .030, 3.4),
  'brain':  ('#9a9490', .66, 3, .30, .024, 1.4),
  'white':  ('#ded6d0', .58, 3, .22, .022, 1.4),
  'stem':   ('#c4b4ac', .60, 3, .25, .022, 1.4),
  'cereb':  ('#a89a94', .62, 7, .55, .024, 2.6),
  'cart':   ('#e2e7e6', .28, 4, .30, .008, 1.6),
  'tong':   ('#b0564e', .52, 1, .75, .018, 1.2),
  'musc':   ('#9e4340', .50, 1, .85, .018, 1.2),
  'palate': ('#c87a71', .46, 1, .45, .014, 1.2),
  'teeth':  ('#f6efdd', .18, 0, .10, .000, 2.0),
  'disc':   ('#d8c9ae', .55, 1, .40, .014, 1.6),
  'gullet': ('#ad7d79', .55, 3, .45, .018, 1.4),
  'cord':   ('#e3d5cd', .62, 3, .25, .022, 1.4),
  'lining': ('#d98f86', .22, 3, .35, .002, 2.4),
  'gland':  ('#caa08f', .40, 3, .35, .012, 2.0),
  'vessel': ('#8f3f44', .45, 1, .30, .016, 1.2),
  'hair':   ('#2a1e19', .55, 1, .60, .010, 3.0),
  'sept':   ('#e7e2d6', .32, 4, .30, .006, 1.8),
}
# what is taken from BodyParts3D, by label; the plane is 0.7 mm into the far half so that paired things show their face
PARTS = [
  ('brain',  -.30, ['right cerebral hemisphere']),
  ('white',  -.30, ['white matter of right cerebral hemisphere', 'corpus callosum', 'right fornix of forebrain']),
  ('cereb',  -.30, ['cerebellum']),
  ('stem',   -.10, ['pons', 'medulla oblongata', 'midbrain', 'right thalamus', 'hypothalamus', 'pituitary gland']),
  ('cord',   -.10, ['spinal cord']),
  ('bone',   -.07, ['frontal bone', 'parietal bone', 'occipital bone', 'sphenoid bone', 'ethmoid', 'nasal bone',
                    'maxilla', 'palatine bone', 'mandible', 'hyoid bone', 'temporal bone', 'cervical vertebra',
                    'first thoracic vertebra', 'second thoracic vertebra', 'axis', 'atlas']),
  ('sept',   -.07, ['vomer', 'cartilaginous part of nasal septum']),
  ('cart',   -.07, ['epiglottis', 'thyroid cartilage', 'cricoid cartilage', 'trachea', 'arytenoid cartilage',
                    'corniculate cartilage']),
  ('tong',   -.07, ['genioglossus', 'geniohyoid', 'mylohyoid', 'tongue']),
  ('musc',   -.07, ['constrictor muscle of pharynx', 'levator veli palatini', 'longus capitis',
                    'rectus capitis anterior', 'palatopharyngeus', 'salpingopharyngeus', 'digastric', 'sternohyoid',
                    'thyrohyoid', 'omohyoid', 'semispinalis capitis', 'splenius capitis', 'rectus capitis posterior major',
                    'obliquus capitis inferior', 'sternocleidomastoid']),
  ('teeth',  -.07, ['upper central secondary incisor tooth', 'lower central secondary incisor tooth',
                    'upper lateral secondary incisor tooth', 'lower lateral secondary incisor tooth']),
  ('disc',   -.07, ['intervertebral disk of cervical vertebra', 'intervertebral disk of thoracic vertebra']),
  ('gullet', -.07, ['esophagus']),
  ('gland',  -.07, ['submandibular gland', 'sublingual gland']),
]

# ------------------------------------------------------------------- drawing
def fill(seg, out, val, where=None):
    "scanline fill of a soup of segments, even-odd"
    if not len(seg): return out
    A, Bb = seg[:, 0, :], seg[:, 1, :]
    ya, yb = iy(A[:, 1]), iy(Bb[:, 1]); xa, xb = ix(A[:, 0]), ix(Bb[:, 0])
    lo, hi = np.minimum(ya, yb), np.maximum(ya, yb)
    for j in range(max(0, int(np.floor(lo.min()))), min(NY - 1, int(np.ceil(hi.max()))) + 1):
        y = j + .5; k = (lo <= y) & (hi > y)
        if not k.any(): continue
        t = (y - ya[k]) / (yb[k] - ya[k]); q = np.sort(xa[k] + (xb[k] - xa[k]) * t)
        for a, b in zip(q[0::2], q[1::2]):
            i0, i1 = max(0, int(np.ceil(a - .5))), min(NX - 1, int(np.floor(b - .5)))
            if i1 < i0: continue
            if where is None: out[j, i0:i1 + 1] = val
            else: out[j, i0:i1 + 1] = np.where(where[j, i0:i1 + 1], val, out[j, i0:i1 + 1])
    return out


def poly(pts, out, val, where=None):
    P = np.asarray(pts, float)
    return fill(np.concatenate([np.stack([P[:-1], P[1:]], 1), [[P[-1], P[0]]]]), out, val, where)


def curve(pts, n=None):
    "a smooth curve through the points (Catmull-Rom), every <n> cm"
    P = np.asarray(pts, float); Q = np.vstack([P[0] + (P[0] - P[1]), P, P[-1] + (P[-1] - P[-2])]); out = []
    for i in range(len(P) - 1):
        p0, p1, p2, p3 = Q[i], Q[i + 1], Q[i + 2], Q[i + 3]
        m = max(2, int(np.hypot(*(p2 - p1)) / (n or .05)))
        for k in range(m):
            t = k / m; t2 = t * t; t3 = t2 * t
            out.append(.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3))
    out.append(P[-1]); return np.array(out)


# ------------------------------------------------------- the sculpted shapes
# The way in, drawn by hand where BodyParts3D has no air and no lining (src/notes/head.md). Only unnamed soft tissue,
# muscle and the septum give way to it: bone, cartilage, the tongue and the teeth stand where they are measured.
# The soft palate is drawn a little raised, as while a breath is drawn in through the nose, so that its upper face is
# the plane y = 0 round SITE.
NOSE_FLOOR = [(-7.30, -.18), (-6.0, -.46), (-4.2, -.72), (-2.4, -.76), (-1.15, -.62)]
PAL_TOP    = [(-1.15, -.62), (-.55, -.24), (-.10, -.02), (.55, .02), (1.30, -.22), (1.86, -.92), (2.04, -1.78)]
PAL_LOW    = [(-1.20, -1.70), (-.40, -1.52), (.45, -1.40), (1.25, -1.50), (1.80, -1.95), (2.04, -1.78)]
MOUTH_ROOF = [(-1.20, -1.70), (-2.6, -1.42), (-4.4, -1.30), (-5.7, -1.42), (-6.35, -1.66)]
TONGUE     = [(-6.35, -2.10), (-5.2, -2.15), (-3.4, -1.95), (-1.6, -2.05), (-.35, -2.45)]
THROAT     = [(-.35, -2.45), (.35, -3.3), (.62, -4.4), (.5, -5.6), (.28, -6.5), (.55, -7.5), (1.0, -8.4), (1.2, -9.6), (1.28, -11.0), (1.35, -12.6)]
BACK       = [(2.26, 3.15), (2.34, 1.0), (2.26, -1.5), (2.14, -4.0), (2.26, -6.2), (2.42, -8.2), (2.55, -10.0), (2.66, -12.6)]
NOSE_ROOF  = [(1.00, 3.00), (-.40, 3.30), (-1.8, 3.80), (-3.2, 4.05), (-4.6, 4.45), (-5.7, 4.55), (-6.5, 3.95), (-7.05, 2.70), (-7.55, 1.70), (-8.05, 1.08)]
VEST       = [(-8.05, 1.08), (-8.30, .95), (-8.02, .60), (-7.55, .30), (-7.30, -.18)]    # down the vestibule to the floor
NARIS      = [(-8.52, 1.20), (-8.05, .70), (-7.62, .38), (-7.44, .58), (-7.90, .95), (-8.28, 1.42)]   # the opening in the nose's underside
SINUS_F    = [(-6.30, 5.15), (-5.95, 5.05), (-5.55, 5.5), (-5.5, 6.6), (-5.9, 7.25), (-6.25, 6.9), (-6.4, 6.0)]
SINUS_S    = [(1.90, 1.55), (2.95, 1.75), (3.35, 2.4), (3.25, 3.15), (2.6, 3.35), (1.95, 3.05), (1.78, 2.3)]


def air_poly():
    """the airway as one closed outline, the air on the left: in at the nostril, over the palate, round its free edge,
    through the mouth's slit and the throat, down the windpipe, up the back wall and forward over the nose's roof"""
    P = [curve(NOSE_FLOOR), curve(PAL_TOP), curve([(2.04, -1.78)] + PAL_LOW[::-1][1:]),
         curve([PAL_LOW[0]] + MOUTH_ROOF[1:]), curve([MOUTH_ROOF[-1], (-6.52, -1.88), TONGUE[0]]),
         curve(TONGUE), curve(THROAT), curve([THROAT[-1], (2.0, -13.1), BACK[-1]]), curve(BACK[::-1]),
         curve(NOSE_ROOF), curve(VEST)]
    return np.concatenate(P)


def skin_band():
    "our own face's outline: the skin, the fat under it and the scalp's hair"
    F, N = B.ours('front'), B.ours('nape')
    return np.vstack([F, N[::-1]])


def mapOf():
    "the midline map: a label a pixel"
    t0 = time.time()
    G = np.zeros((NY, NX), np.uint8)
    out = skin_band()
    poly(out, G, L['soft'])
    inside = G > 0
    for name, z, names in PARTS:
        lab = L.get(name, L['bone'])
        for nm in names:
            try: s = B.cut(nm, z)
            except KeyError: print('   no', nm); continue
            if len(s): fill(s, G, lab)
    G[~inside] = L['air']
    print('parts %.1f s' % (time.time() - t0))
    # the air: only unnamed soft tissue, muscle, glands and the septum give way to it
    give = np.isin(G, [L['soft'], L['musc'], L['gland'], L['sept']])
    A = np.zeros((NY, NX), np.uint8); poly(air_poly(), A, 1)
    G[(A > 0) & give] = L['air']
    S = np.zeros((NY, NX), np.uint8); poly(SINUS_F, S, 1); poly(SINUS_S, S, 1)   # (the two sinuses are hollows in bone)
    G[S > 0] = L['air']
    # the soft palate, drawn as one body between its two faces
    P = np.zeros((NY, NX), np.uint8); poly(np.vstack([curve(PAL_TOP), curve(PAL_LOW[::-1])]), P, 1)
    G[(P > 0) & (G == L['air'])] = L['palate']
    print('air %.1f s' % (time.time() - t0))
    return G


PAL = {n: np.array([int(LOOK[n][0][i:i + 2], 16) for i in (1, 3, 5)], np.uint8) for n in T}


def preview(G, path, box=None, w=900):
    from PIL import Image
    pal = np.zeros((32, 3), np.uint8)
    for n, i in L.items(): pal[i] = PAL[n]
    im = Image.fromarray(pal[G][::-1])
    if box:
        a, b, c, d = box
        im = im.crop((int(ix(a)), int(NY - iy(d)), int(ix(c)), int(NY - iy(b))))
    im = im.resize((w, int(w * im.size[1] / im.size[0])))
    im.save(path); return im


def dress(G):
    "the skin and the fat under it, the hair over the scalp, the lining along the air, spongy bone inside the dense"
    out = skin_band()
    D = nd.distance_transform_edt(~edge(out), sampling=PX)
    inside = (G != L['air'])
    G[(D < .30) & inside] = L['fat']
    G[(D < .11) & inside] = L['skin']
    F = B.ours('front')
    scalp = np.zeros((NY, NX), np.uint8)
    poly(np.vstack([F[F[:, 1] > 6], [[F[F[:, 1] > 6][-1, 0] - 3, 6]], [[16, 6]], [[16, 20]], [[-12, 20]]]), scalp, 1)
    G[(D < .42) & (scalp > 0) & (G != L['air'])] = L['hair']
    # the nostril and the mouth are open
    N = np.zeros((NY, NX), np.uint8); poly(NARIS, N, 1)
    G[(N > 0) & np.isin(G, [L['skin'], L['fat'], L['soft']])] = L['air']
    # the lining: a wet skin on everything the air touches
    A = (G == L['air'])
    DA = nd.distance_transform_edt(~A, sampling=PX)
    G[(DA < .062) & ~A & ~np.isin(G, [L['teeth'], L['skin'], L['hair']])] = L['lining']
    # bone: dense outside, spongy within
    bone = np.isin(G, [L['bone'], L['sept']])
    G[bone & (nd.distance_transform_edt(bone, sampling=PX) > .085)] = L['spongy']
    return G


def edge(pts):
    "a closed outline as a mask of its line alone"
    m = np.zeros((NY, NX), bool); P = np.asarray(pts)
    P = np.vstack([P, P[:1]])
    for a, b in zip(P[:-1], P[1:]):
        n = max(2, int(np.hypot(*(b - a)) / PX * 1.6))
        t = np.linspace(0, 1, n)[:, None]; q = a + (b - a) * t
        i = np.clip(ix(q[:, 0]).astype(int), 0, NX - 1); j = np.clip(iy(q[:, 1]).astype(int), 0, NY - 1)
        m[j, i] = True
    return m


# ------------------------------------------------------------- the cut face
RNG = np.random.default_rng(7)
WORK = ['.']


def noise(shape, cells, seed=0):
    "value noise over the map, <cells> cm a cell"
    r = np.random.default_rng(seed)
    n = r.random((int(shape[0] * PX / cells) + 3, int(shape[1] * PX / cells) + 3))
    return nd.zoom(n, (shape[0] / (n.shape[0] - 1), shape[1] / (n.shape[1] - 1)), order=3)[:shape[0], :shape[1]]


def at(F, P):
    "a map's value at points in cm"
    return nd.map_coordinates(F, [iy(P[:, 1]), ix(P[:, 0])], order=1, mode='nearest')


def points(G):
    "where the cut face's triangles meet: along every border, and a jittered grid between"
    from skimage import measure
    body = (G != L['air']); out = []
    for lab in range(len(T)):
        m = (G == lab)
        if not m.any(): continue
        step = .075 if lab in (L['air'], L['lining'], L['teeth'], L['cart'], L['palate'], L['sept']) else .17
        for c in measure.find_contours(nd.binary_closing(m, np.ones((3, 3))).astype(float), .5):
            P = np.stack([X0 + c[:, 1] * PX, Y0 + c[:, 0] * PX], 1)
            shut = np.hypot(*(P[0] - P[-1])) < .04
            P = nd.gaussian_filter1d(P, 1.6, axis=0, mode='wrap' if shut else 'nearest')
            d = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(P, axis=0).T))])
            if d[-1] < 4 * step: continue
            q = np.arange(0, d[-1] - step * .4, step)
            out.append(np.stack([np.interp(q, d, P[:, 0]), np.interp(q, d, P[:, 1])], 1))
    E = np.concatenate(out)
    near = np.zeros((NY, NX), bool)
    near[np.clip(iy(E[:, 1]).astype(int), 0, NY - 1), np.clip(ix(E[:, 0]).astype(int), 0, NX - 1)] = True
    D = nd.distance_transform_edt(~near, sampling=PX)
    FINE = (-9.6, -8.0, 4.0, 7.0)                      # the nose, the throat and the palate are looked at from near
    grid = []
    for step, box in ((.26, FINE), (.60, (X0 + .2, Y0 + .2, X1 - .2, Y1 - .2))):
        gx, gy = np.meshgrid(np.arange(box[0], box[2], step), np.arange(box[1], box[3], step * .866))
        P = np.stack([(gx + (np.arange(len(gy))[:, None] % 2) * step / 2).ravel(), gy.ravel()], 1)
        P = P + RNG.normal(0, step * .14, P.shape)
        if step > .3:
            P = P[(P[:, 0] < FINE[0]) | (P[:, 0] > FINE[2]) | (P[:, 1] < FINE[1]) | (P[:, 1] > FINE[3])]
        P = P[(P[:, 0] > X0 + .1) & (P[:, 0] < X1 - .1) & (P[:, 1] > Y0 + .1) & (P[:, 1] < Y1 - .1)]
        grid.append(P[(at(body.astype(float), P) > .5) & (at(D, P) > step * .58)])
    P = np.concatenate([E] + grid)                                 # (two borders along one line would leave slivers)
    cell = {}
    for i, p in enumerate(np.round(P / .045).astype(int)): cell.setdefault((p[0], p[1]), i)
    return P[sorted(cell.values())]


def relief(G):
    "how far back each tissue lies, as a smooth height (cm), with the lining proud as a wet rim"
    H = np.zeros((NY, NX), np.float32)
    for n, i in L.items(): H[G == i] = LOOK[n][4]
    H[G == L['air']] = .034
    H = nd.gaussian_filter(H, .055 / PX)
    H += noise(H.shape, .9, 3) * .012 + noise(H.shape, .22, 4) * .006
    return H


def plate(G):
    "the cut face: one mesh in the plane z = 0, a tissue a triangle"
    from scipy.spatial import Delaunay
    P = points(G); print('  %d points' % len(P))
    D = Delaunay(P)
    tri = D.simplices
    C = P[tri].mean(1)
    lab = nd.map_coordinates(G, [iy(C[:, 1]), ix(C[:, 0])], order=0, mode='nearest')
    side = np.max(np.linalg.norm(P[tri] - P[tri][:, [1, 2, 0]], axis=2), 1)
    keep = (lab != L['air']) & (side < 1.4)
    for e in range(3):                                            # nothing may bridge the air (the borders themselves stand)
        M = C + (P[tri][:, e] - C) * .78
        keep &= nd.map_coordinates(G, [iy(M[:, 1]), ix(M[:, 0])], order=0, mode='nearest') != L['air']
        M = (P[tri][:, e] + P[tri][:, (e + 1) % 3]) / 2
        long = np.linalg.norm(P[tri][:, e] - P[tri][:, (e + 1) % 3], axis=1) > .25
        keep &= ~long | (nd.map_coordinates(G, [iy(M[:, 1]), ix(M[:, 0])], order=0, mode='nearest') != L['air'])
    tri, lab = tri[keep], lab[keep]
    print('  %d triangles' % len(tri))
    # a vertex for each tissue that meets at it
    key = {}
    idx = np.zeros_like(tri)
    for t in range(len(tri)):
        for e in range(3):
            k = (tri[t, e], lab[t]); j = key.get(k)
            if j is None: j = key[k] = len(key)
            idx[t, e] = j
    V = np.zeros((len(key), 2)); W = np.zeros(len(key), np.uint8)
    for (i, l), j in key.items(): V[j] = P[i]; W[j] = l
    H = relief(G)
    pos = np.stack([V[:, 0], V[:, 1], -at(H, V)], 1)
    # colour: the tissue's own, marbled, and a little darker where it lies deep
    N1, N2 = noise((NY, NX), .55, 11), noise((NY, NX), .13, 12)
    col = np.zeros((len(V), 3)); rough = np.zeros(len(V)); kind = np.zeros((len(V), 4), np.uint8)
    MARB = {'musc': .34, 'tong': .30, 'soft': .22, 'fat': .26, 'spongy': .40, 'bone': .10, 'brain': .16, 'palate': .22,
            'lining': .12, 'skin': .12, 'cereb': .22, 'gullet': .22, 'cart': .08, 'disc': .20, 'gland': .26}
    n1, n2 = at(N1, V) - .5, at(N2, V) - .5
    for n, i in L.items():
        m = (W == i)
        if not m.any(): continue
        c, ro, tile, g, _, gs = LOOK[n]
        base = np.array([int(c[k:k + 2], 16) / 255 for k in (1, 3, 5)])
        k = MARB.get(n, .12)
        col[m] = np.clip(base * (1 + (n1[m] * .8 + n2[m] * .5)[:, None] * k), 0, 1)
        rough[m] = np.clip(ro + n2[m] * .25, .05, 1)
        kind[m] = [i, 215 if n in ('lining', 'palate', 'gullet') else 70, tile + 32 * min(7, int(g * 7)), min(255, int(gs * 32))]
    return dict(pos=pos, idx=idx, col=col, rough=rough, kind=kind, lab=W)


# ----------------------------------------------------- the far half's walls
# How wide the way in is, from the cut plane out to the far wall (cm), by where it is in the section. The nose is
# narrow at the top (the smelling cleft) and wide at the floor; the throat is wider than the nose.
WIDE = [((-9.0, -6.6), (-.9, 2.4), .62), ((-6.8, -1.2), (-.9, 2.2), 1.28), ((-6.8, -1.2), (2.2, 3.3), 1.12),
        ((-6.8, -1.2), (3.3, 4.1), .88), ((-6.8, -1.2), (4.1, 5.4), .38), ((-1.2, 2.5), (-1.4, 3.4), 1.45),
        ((-8, 2.5), (-5.0, -1.4), 1.75), ((-8, 2.5), (-9.5, -5.0), 1.50), ((-8, 3.0), (-14.5, -9.5), .95)]
TORUS = [(-.52, 1.78), (-.05, 1.58), (.28, 1.02), (.20, .42)]      # the cushion round the opening of the ear's tube
SHELVES = [
  # the three shelves of the far wall, each a fold swept along the nose: where it begins and ends, how high it hangs
  # on the wall, the path of its cross-section out from the wall (y and z from the attachment) and its thickness
  dict(name='inferior', x=(-6.35, -1.45), high=((-6.35, 2.05), (-4.0, 2.00), (-1.45, 1.80)),
       path=[(.10, -.28, .15), (0, 0, .18), (-.25, .40, .21), (-.70, .70, .24), (-1.12, .76, .19), (-1.34, .50, .13), (-1.30, .20, .09)],
       swell=(-2.6, -1.45, 1.26)),
  dict(name='middle', x=(-5.25, -1.70), high=((-5.25, 3.45), (-3.2, 3.30), (-1.70, 3.05)),
       path=[(0, 0, .14), (-.22, .30, .17), (-.62, .52, .19), (-1.02, .55, .15), (-1.22, .34, .10), (-1.20, .12, .07)],
       swell=None),
  dict(name='superior', x=(-3.55, -1.95), high=((-3.55, 4.20), (-2.7, 4.05), (-1.95, 3.85)),
       path=[(.07, -.22, .08), (0, 0, .10), (-.14, .12, .13), (-.40, .21, .15), (-.64, .20, .12), (-.76, .10, .08)], swell=None, phase=3.1),
]


def widthOf(G):
    "the half-width of the way in at each place of the section, smooth"
    W = np.zeros((NY, NX), np.float32) + 1.2
    for (a, b), (c, d), w in WIDE:
        W[int(iy(c)):int(iy(d)), int(ix(a)):int(ix(b))] = w
    return nd.gaussian_filter(W, .34 / PX)


def airIn(G):
    "the air that is inside the head: the way in and the two sinuses"
    A = (G == L['air'])
    body = np.zeros((NY, NX), np.uint8); poly(skin_band(), body, 1)
    A &= (body > 0)
    lab, n = nd.label(A)
    keep = [i for i in range(1, n + 1) if (lab == i).sum() * PX * PX > .2]
    return np.isin(lab, keep)


def noise3(shape, cells, cell, seed):
    r = np.random.default_rng(seed)
    n = r.random([int(s * cell / cells) + 3 for s in shape])
    return nd.zoom(n, [s / (m - 1) for s, m in zip(shape, n.shape)], order=1)[:shape[0], :shape[1], :shape[2]]


def wall(G, cell=.055):
    "the far half: the walls, floors and roofs of the way in, with the three shelves of the nose"
    from skimage import measure
    A = airIn(G); W = widthOf(G)
    d2 = (nd.distance_transform_edt(~A, sampling=PX) - nd.distance_transform_edt(A, sampling=PX)).astype(np.float32)
    bx = (-9.2, 3.4), (-14.6, 5.6), (-2.3, .06)
    gx = np.arange(bx[0][0], bx[0][1], cell); gy = np.arange(bx[1][0], bx[1][1], cell); gz = np.arange(bx[2][0], bx[2][1], cell)
    print('  grid %d x %d x %d' % (len(gx), len(gy), len(gz)))
    D2 = nd.map_coordinates(d2, np.meshgrid(iy(gy), ix(gx), indexing='ij'), order=1, mode='nearest').T      # (x, y)
    WW = nd.map_coordinates(W, np.meshgrid(iy(gy), ix(gx), indexing='ij'), order=1, mode='nearest').T
    WW = WW * (1 + .19 * (nd.zoom(np.random.default_rng(21).random((17, 26)), (len(gx) / 16, len(gy) / 25), order=3)[:len(gx), :len(gy)] - .5) * 2)
    S = np.empty((len(gx), len(gy), len(gz)), np.float32)
    deep = gz[None, None, :] + WW[:, :, None]                      # > 0 nearer than the far wall
    S[:] = smax(D2[:, :, None] - .09, -deep, .14)                  # the air (a little wider, so the plate hides its rim)
    for sh in SHELVES:
        S[:] = smax(S, -shelf(sh, gx, gy, gz, WW), .05)            # a shelf stands in the air
    S[:] = smax(S, -tube(gx, gy, gz, WW, TORUS, .20, .18), .07)    # the cushion round the ear's tube
    S[:] = np.minimum(S, dimple(gx, gy, gz, WW, (-.34, 1.15, -.10), (.26, .42, .34)))       # its opening
    for k in range(5):                                             # the pad on the roof of the throat, in folds
        x = .72 + k * .33
        S[:] = smax(S, -tube(gx, gy, gz, WW, [(x, 2.95), (x + .06, 2.62), (x + .04, 2.42)], .125, .55 + .18 * (k % 2)), .05)
    S += (noise3(S.shape, .40, cell, 5) - .5) * .030 + (noise3(S.shape, .125, cell, 6) - .5) * .012
    S[:] = nd.gaussian_filter(S, .8)
    free = (S < 0).sum(2) * cell                                   # how deep the way is open at each place of the section
    np.save(os.path.join(WORK[0], 'free.npy'), np.array([bx[0][0], bx[1][0], cell], np.float64))
    np.save(os.path.join(WORK[0], 'free2.npy'), free.astype(np.float32))
    v, f, nrm, _ = measure.marching_cubes(S, 0., spacing=(cell, cell, cell))
    v += [bx[0][0], bx[1][0], bx[2][0]]
    v[:, 2] = np.minimum(v[:, 2], -.030)                           # (the cut plane is the plate's)
    g = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]])
    g /= np.linalg.norm(g, axis=1)[:, None] + 1e-12                # the face must look towards the air, where S is less
    c = v[f].mean(1); q = [(c[:, k] - bx[k][0]) / cell for k in range(3)]
    look = lambda s: nd.map_coordinates(S, [q[k] + s * g[:, k] * 1.5 for k in range(3)], order=1, mode='nearest')
    if (look(1) - look(-1)).mean() > 0: f = f[:, ::-1]; g = -g
    nrm = g
    print('  %d triangles, %d points' % (len(f), len(v)))
    return v, f, nrm


def smax(a, b, k):
    "a soft maximum: the corners of the CSG are rounded by about k"
    return (a + b + np.sqrt((a - b) ** 2 + k * k)) / 2


def tube(gx, gy, gz, WW, pts, r, off):
    "a ridge laid on the far wall along a path in the section, <off> cm off the wall, as a field (negative inside)"
    P = np.array(pts, float)
    d = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(P, axis=0).T))])
    q = np.linspace(0, d[-1], 26)
    px = np.interp(q, d, P[:, 0]); py = np.interp(q, d, P[:, 1])
    out = np.full((len(gx), len(gy), len(gz)), 9., np.float32)
    for j in range(len(q)):
        i0, i1 = np.searchsorted(gx, [px[j] - r - .1, px[j] + r + .1])
        if i1 <= i0: continue
        w = np.interp(py[j], gy, WW[(i0 + i1) // 2])
        dd = np.sqrt((gx[i0:i1, None, None] - px[j]) ** 2 + (gy[None, :, None] - py[j]) ** 2 + (gz[None, None, :] + w - off) ** 2) - r
        np.minimum(out[i0:i1], dd, out=out[i0:i1])
    return out


def dimple(gx, gy, gz, WW, at, rad):
    "a hollow pressed into the far wall (negative inside: it opens the air)"
    i0, i1 = np.searchsorted(gx, [at[0] - rad[0] * 1.4, at[0] + rad[0] * 1.4])
    out = np.full((len(gx), len(gy), len(gz)), 9., np.float32)
    if i1 <= i0: return out
    w = np.interp(at[1], gy, WW[(i0 + i1) // 2])
    d = np.sqrt(((gx[i0:i1, None, None] - at[0]) / rad[0]) ** 2 + ((gy[None, :, None] - at[1]) / rad[1]) ** 2
                + ((gz[None, None, :] + w - at[2]) / rad[2]) ** 2) - 1
    out[i0:i1] = d * min(rad)
    return out


def shelf(sh, gx, gy, gz, WW):
    "one fold of the far wall: a tube swept along the nose, hanging from the wall and curling under"
    x0, x1 = sh['x']; H = np.array(sh['high']); P = np.array(sh['path'])
    out = np.full((len(gx), len(gy), len(gz)), 9., np.float32)
    s = np.linspace(0, 1, 40)
    k = np.linspace(0, 1, len(P))
    py = np.interp(s, k, P[:, 0]); pz = np.interp(s, k, P[:, 1]); pr = np.interp(s, k, P[:, 2])
    ph = sh.get('phase', 0)
    for i, x in enumerate(gx):
        if x < x0 - .1 or x > x1 + .1: continue
        u = np.clip((x - x0) / (x1 - x0), 0, 1)
        end = np.clip(min((x - x0) / .85, (x1 - x) / .7), 0, 1); end = end * end * (3 - 2 * end)   # the ends come to a point
        if end <= .01: continue
        ya = np.interp(x, H[:, 0], H[:, 1]) + .09 * np.sin(x * 1.5 + ph) + .05 * np.sin(x * 3.7 + 2 * ph)
        wa = WW[i]                                                              # the wall, by height
        g = None; swell = 1.
        if sh['swell'] and sh['swell'][0] - .9 < x < sh['swell'][1] + .3:
            swell = 1 + (sh['swell'][2] - 1) * np.clip((x - sh['swell'][0] + .9) / .9, 0, 1)
        lump = 1 + .13 * np.sin(x * 3.1 + 1.3 + ph) + .07 * np.sin(x * 7.3 + ph)
        drop = 1 + .17 * np.sin(x * 1.1 + .7 + ph)                              # how far it hangs, along its length
        for j in range(len(s)):
            cy = ya + py[j] * drop
            w = np.interp(cy, gy, wa)
            cz = -w + pz[j] * swell ** .5 * (.55 + .45 * end)
            r = pr[j] * (.25 + .75 * end) * swell * lump
            dd = np.sqrt((gy[:, None] - cy) ** 2 + (gz[None, :] - cz) ** 2) - r
            g = dd if g is None else np.minimum(g, dd)
        out[i] = g
    return out


# the far wall's own look: the nose's lining is deepest rose on the shelves, paler on the roof, skin in the vestibule
def vessels(seed=4):
    "fine vessels over the section, as a mask to darken the lining with"
    r = np.random.default_rng(seed); M = np.zeros((NY, NX), np.float32)
    for _ in range(90):
        p = np.array([r.uniform(-7.5, 2.0), r.uniform(-1.0, 4.6)]); a = r.uniform(0, 6.28)
        stack = [(p, a, r.uniform(.9, 2.4), 1.)]
        while stack:
            p, a, life, w = stack.pop()
            n = int(life / .04)
            for k in range(n):
                a += r.normal(0, .26); p = p + np.array([np.cos(a), np.sin(a)]) * .04
                i, j = int(ix(p[0])), int(iy(p[1]))
                if not (0 < i < NX - 1 and 0 < j < NY - 1): break
                M[j - 2:j + 3, i - 2:i + 3] = np.maximum(M[j - 2:j + 3, i - 2:i + 3], .5 * w)
                M[j - 1:j + 2, i - 1:i + 2] = np.maximum(M[j - 1:j + 2, i - 1:i + 2], w)
                if k and k % 22 == 0 and w > .4 and len(stack) < 6:
                    stack.append((p.copy(), a + r.choice([-1, 1]) * r.uniform(.4, 1.1), life * .5, w * .62))
    return nd.gaussian_filter(M, 2.2)


def wallLook(v, G):
    "colour, roughness and grain for each point of the far wall"
    V = vessels(); air = airIn(G)
    x, y, z = v[:, 0], v[:, 1], v[:, 2]
    n1 = at(noise((NY, NX), .75, 31), v[:, :2]) - .5
    n2 = at(noise((NY, NX), .17, 32), v[:, :2]) - .5
    ve = nd.map_coordinates(V, [iy(y), ix(x)], order=1, mode='nearest')
    base = np.zeros((len(v), 3)); rough = np.full(len(v), .30); kind = np.zeros((len(v), 4), np.uint8)
    def hexa(c): return np.array([int(c[k:k + 2], 16) / 255 for k in (1, 3, 5)])
    nose = hexa('#d6827c'); roof = hexa('#dd9b90'); floor = hexa('#cf7c74'); vest = hexa('#dcab96')
    throat = hexa('#c47a71'); deep = hexa('#a0544f')
    t = np.clip((y - .5) / 3.2, 0, 1)[:, None]
    base[:] = nose * (1 - t) + roof * t
    low = (y < .4)[:, None]; base = np.where(low, floor, base)
    back = (x > 1.0)[:, None]; base = np.where(back, throat, base)
    front = (x < -6.5)[:, None]; base = np.where(front, vest, base)
    down = (y < -2.6)[:, None]; base = np.where(down, throat * .92, base)
    base = base * (1 + (n1 * .9 + n2 * .6)[:, None] * .24)                     # mottled
    ve = np.clip(ve * 1.5, 0, 1)
    base = base * (1 - .22 * ve[:, None]) + deep * (.20 * ve[:, None])         # the vessels, seen through the lining
    base = base * (1 + .14 * np.clip((z + .55) / .9, -1, 0))[:, None]          # deeper in, darker
    rough = np.clip(.30 + n2 * .22 - .10 * ve, .10, .9)
    kind[:, 0] = L['lining']; kind[:, 1] = 230
    kind[:, 2] = 3 + 32 * 4
    kind[(y < -2.6) | (x > 1.6), 2] = 3 + 32 * 2
    kind[:, 3] = 64
    return np.clip(base, 0, 1), rough, kind


def shade(v, f, path, at=(-4, 1.4), w=14., px=900, up=None, dirn=(0, 0, 1)):
    "a quick look at a mesh: flat grey, lit as the set lights it, orthographic down -z"
    from PIL import Image
    h = int(px * .75); sc = px / w
    e1 = v[f[:, 1]] - v[f[:, 0]]; e2 = v[f[:, 2]] - v[f[:, 0]]
    n = np.cross(e1, e2); n /= (np.linalg.norm(n, axis=1)[:, None] + 1e-9)
    K = np.array([-.62, .66, .58]); K = K / np.linalg.norm(K)
    sh = np.clip((n @ K) * .40 + .30 + .55 * np.clip(n @ [0, 0, 1], 0, 1), .03, 1) * np.exp(v[f][:, :, 2].mean(1) / 2.5)
    sh = sh ** (1 / 2.2)
    P = v[f][:, :, :2] - np.array(at); P[:, :, 1] *= -1
    P = P * sc + [px / 2, h / 2]
    z = v[f][:, :, 2].mean(1)
    img = np.zeros((h, px), np.float32); zb = np.full((h, px), -1e9)
    for t in np.argsort(z):
        q = P[t]
        x0, x1 = int(max(0, np.floor(q[:, 0].min()))), int(min(px - 1, np.ceil(q[:, 0].max())))
        y0, y1 = int(max(0, np.floor(q[:, 1].min()))), int(min(h - 1, np.ceil(q[:, 1].max())))
        if x1 < x0 or y1 < y0: continue
        X, Y = np.meshgrid(np.arange(x0, x1 + 1) + .5, np.arange(y0, y1 + 1) + .5)
        d = (q[1, 0] - q[0, 0]) * (q[2, 1] - q[0, 1]) - (q[2, 0] - q[0, 0]) * (q[1, 1] - q[0, 1])
        if abs(d) < 1e-9: continue
        a = ((q[1, 0] - X) * (q[2, 1] - Y) - (q[2, 0] - X) * (q[1, 1] - Y)) / d
        b = ((q[2, 0] - X) * (q[0, 1] - Y) - (q[0, 0] - X) * (q[2, 1] - Y)) / d
        m = (a >= 0) & (b >= 0) & (a + b <= 1)
        if not m.any(): continue
        img[y0:y1 + 1, x0:x1 + 1][m] = sh[t]
    Image.fromarray((np.clip(img, 0, 1) * 255).astype(np.uint8)).save(path)


def hairs(n=26, seed=9):
    "the hairs of the nose's doorway: tapered tubes on the far wall of the vestibule, pointing down and out"
    r = np.random.default_rng(seed); V = []; F = []
    for _ in range(n):
        x = r.uniform(-8.05, -6.70); y = r.uniform(-.15, 1.45); z = -r.uniform(.30, .62)
        d = np.array([-.30 + r.normal(0, .22), -.88 + r.normal(0, .10), .22 + r.normal(0, .18)])
        d /= np.linalg.norm(d); ln = r.uniform(.34, .80); rad = r.uniform(.013, .020)
        bend = np.array([r.normal(0, .5), r.normal(0, .25), r.normal(0, .5)])
        up = np.array([0., 0., 1.]); a = np.cross(d, up); a /= np.linalg.norm(a) + 1e-9; b = np.cross(d, a)
        k0 = len(V) // 1 if not V else sum(len(q) for q in V)
        ring = []
        M = 6; SEG = 5
        for j in range(SEG + 1):
            t = j / SEG; c = np.array([x, y, z]) + d * (ln * t) + bend * (ln * t * t * .5)
            rr = rad * (1 - t) ** .6
            for m in range(M):
                th = 2 * np.pi * m / M
                ring.append(c + a * (rr * np.cos(th)) + b * (rr * np.sin(th)))
        ring = np.array(ring)
        for j in range(SEG):
            for m in range(M):
                p0 = k0 + j * M + m; p1 = k0 + j * M + (m + 1) % M
                F.append([p0, p1, p1 + M]); F.append([p0, p1 + M, p0 + M])
        V.append(ring)
    return np.concatenate(V), np.array(F, np.uint32)


# ------------------------------------------------------------------ the air
# A breath drawn in through the nose, in the plane of the section: the air is taken as a thin flow whose depth is how
# far the way is open (free.npy), so it goes faster where the way is narrow and finds the channels under the shelves.
#   div(h grad p) = 0, p = 1 at the nostril and 0 down the windpipe, nothing through the walls; the speed is -grad p.
def flow(work, cell=.05):
    from scipy.sparse import lil_matrix, csr_matrix
    from scipy.sparse.linalg import spsolve
    lo = np.load(os.path.join(work, 'free.npy')); F = np.load(os.path.join(work, 'free2.npy'))
    x0, y0, c0 = lo
    gx = np.arange(-8.7, 2.9, cell); gy = np.arange(-13.2, 5.3, cell)
    h = nd.map_coordinates(F, [np.clip((gx[:, None] - x0) / c0, 0, F.shape[0] - 1) * np.ones(len(gy)),
                               np.ones((len(gx), 1)) * np.clip((gy[None, :] - y0) / c0, 0, F.shape[1] - 1)], order=1, mode='nearest')
    h = np.clip(nd.gaussian_filter(h, .04 / cell), 0, None)
    open_ = h > .12
    inlet = open_ & (gx[:, None] < -7.25) & (gy[None, :] > -.6) & (gy[None, :] < 1.3)
    lab, _ = nd.label(open_ | inlet)                               # only what the breath can reach
    here = np.bincount(lab[inlet]).argmax(); open_ &= (lab == here); inlet &= (lab == here)
    deep = (np.ones((len(gx), 1)) * gy[None, :])[open_].min()      # the way out: the lowest the breath gets
    out = open_ & (gy[None, :] < deep + 1.2)
    print('  the breath reaches down to y = %.1f cm' % deep)
    n = len(gx) * len(gy); idx = np.arange(n).reshape(h.shape)
    A = lil_matrix((n, n)); b = np.zeros(n)
    hx = np.zeros_like(h); hy = np.zeros_like(h)
    hx[:-1] = .5 * (h[:-1] + h[1:]); hy[:, :-1] = .5 * (h[:, :-1] + h[:, 1:])
    for i in range(len(gx)):
        for j in range(len(gy)):
            k = idx[i, j]
            if inlet[i, j] or out[i, j] or not open_[i, j]:
                A[k, k] = 1; b[k] = 1. if inlet[i, j] else 0.; continue
            d = 0
            for (a, bb, w) in ((i - 1, j, hx[i - 1, j] if i else 0), (i + 1, j, hx[i, j] if i + 1 < len(gx) else 0),
                               (i, j - 1, hy[i, j - 1] if j else 0), (i, j + 1, hy[i, j] if j + 1 < len(gy) else 0)):
                if w <= 0 or not (0 <= a < len(gx) and 0 <= bb < len(gy)) or not (open_[a, bb] or inlet[a, bb] or out[a, bb]): continue
                A[k, idx[a, bb]] = w; d -= w
            A[k, k] = d if d else 1.
    print('  solving %d cells' % n)
    p = spsolve(csr_matrix(A), b).reshape(h.shape)
    p[~(open_ | inlet | out)] = np.nan
    vx, vy = np.gradient(-np.nan_to_num(p, nan=0.), cell)
    m = open_ | inlet | out
    vx = nd.gaussian_filter(vx * m, .9) / np.maximum(nd.gaussian_filter(m.astype(float), .9), 1e-6)
    vy = nd.gaussian_filter(vy * m, .9) / np.maximum(nd.gaussian_filter(m.astype(float), .9), 1e-6)
    return dict(gx=gx, gy=gy, cell=cell, h=h, open=m, p=p, vx=vx * m, vy=vy * m)


def curls(shape, cells, cell, seed):
    "a swirling field that adds nothing to the flux: the curl of a noise"
    n = noise3((shape[0], shape[1], 1), cells, cell, seed)[:, :, 0]
    gy, gx = np.gradient(n, cell)
    return gy, -gx


def streams(W, n=320, steps=620, seed=2):
    "streamlines from the nostril, with a little whirl in them; each as <PTS> points"
    r = np.random.default_rng(seed)
    gx, gy, cell = W['gx'], W['gy'], W['cell']
    cy, cx = curls(W['h'].shape, .55, cell, 12)
    sp = np.hypot(W['vx'], W['vy'])
    fast = np.quantile(sp[W['open']], .75)
    at2 = lambda A, q: float(nd.map_coordinates(A, [[(q[0] - gx[0]) / cell], [(q[1] - gy[0]) / cell]], order=1, mode='nearest')[0])
    seeds = []
    j = np.argmin(np.abs(gx + 7.3))
    col = np.nonzero(W['open'][j])[0]
    for _ in range(n):
        k = col[r.integers(0, len(col))]
        seeds.append([gx[j] + r.normal(0, .05), gy[k] + r.normal(0, .03)])
    out = np.zeros((n, steps, 2), np.float32)
    for s, q in enumerate(seeds):
        q = np.array(q, float)
        for t in range(steps):
            out[s, t] = q
            for _ in range(2):
                v = np.array([at2(W['vx'], q), at2(W['vy'], q)])
                w = np.array([at2(cx, q), at2(cy, q)])
                sp0 = np.hypot(*v)
                if sp0 < 1e-6: break
                v = v + w * (.40 * sp0 / (abs(w).max() + 1e-9)) * min(1., .5 + .5 * fast / (sp0 + 1e-9))
                q = q + v / (np.hypot(*v) + 1e-12) * (cell * .9)
            if at2(W['open'].astype(float), q) < .4 or q[1] < -12.4: 
                out[s, t + 1:] = q; break
    return out
PTS = 56               # points a streamline, evenly spaced in the time a droplet takes along it
BOX = (-9., -14., -2.4, 12., 20., 2.5)     # the box the streamlines are written over (lower corner, size)


def lanes(work, W, P, seed=5):
    "each streamline laid at its own depth behind the cut, and resampled evenly in time"
    r = np.random.default_rng(seed)
    gx, gy, cell = W['gx'], W['gy'], W['cell']
    at2 = lambda A, q: nd.map_coordinates(A, [(q[:, 0] - gx[0]) / cell, (q[:, 1] - gy[0]) / cell], order=1, mode='nearest')
    sp = np.hypot(W['vx'], W['vy'])
    out = np.zeros((len(P), PTS, 3), np.float32); hold = np.zeros(len(P), np.float32)
    for s in range(len(P)):
        q = P[s]
        d = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(q, axis=0).T))])
        k = np.searchsorted(d, d[-1] - 1e-9)
        q = q[:max(4, k + 1)]; d = d[:max(4, k + 1)]
        v = np.maximum(at2(sp, q), 1e-4)
        tt = np.concatenate([[0], np.cumsum(np.diff(d) / (.5 * (v[1:] + v[:-1])))])
        if tt[-1] <= 0: continue
        u = np.linspace(0, tt[-1], PTS)
        x = np.interp(u, tt, q[:, 0]); y = np.interp(u, tt, q[:, 1])
        h = np.maximum(at2(W['h'], np.stack([x, y], 1)), .18)
        lane = r.uniform(.14, .86); wob = .10 * np.sin(np.linspace(0, r.uniform(2, 6), PTS) + r.uniform(0, 6))
        z = -(.08 + np.clip(lane + wob, .08, .92) * (h - .16))
        out[s] = np.stack([x, y, z], 1); hold[s] = tt[-1]
    keep = hold > 0
    return out[keep], hold[keep]


def caught(work, W, S, hold, n=150, seed=8):
    "where the larger droplets cannot take the bend: the far wall where it faces the oncoming air"
    d = np.load(os.path.join(work, 'wall.npz')); v = d['v']; f = d['f']
    nn = np.zeros_like(v)
    tri = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]])
    for e in range(3): np.add.at(nn, f[:, e], tri)
    nn /= np.linalg.norm(nn, axis=1)[:, None] + 1e-12
    gx, gy, cell = W['gx'], W['gy'], W['cell']
    at2 = lambda A: nd.map_coordinates(A, [(v[:, 0] - gx[0]) / cell, (v[:, 1] - gy[0]) / cell], order=1, mode='nearest')
    vx, vy = at2(W['vx']), at2(W['vy']); sp = np.hypot(vx, vy)
    good = (sp > np.quantile(sp[sp > 0], .55)) & (v[:, 0] > -7.6) & (v[:, 0] < 2.3) & (v[:, 1] > -2.2) & (v[:, 1] < 4.4)
    face = (nn[:, 0] * vx + nn[:, 1] * vy) / (sp + 1e-9)
    good &= face < -.22
    k = np.nonzero(good)[0]
    r = np.random.default_rng(seed); r.shuffle(k)
    out = []
    for i in k:
        if len(out) >= n: break
        if out and np.min(np.linalg.norm(np.array(out)[:, :3] - v[i], axis=1)) < .24: continue
        out.append([v[i, 0] + nn[i, 0] * .01, v[i, 1] + nn[i, 1] * .01, v[i, 2] + nn[i, 2] * .01, 0.])
    C = np.array(out, np.float32)
    # when each is hit: how far along a stream it lies
    T = S[:, :, :2]; best = np.full(len(C), .5)
    for i, c in enumerate(C):
        dd = np.linalg.norm(T - c[:2], axis=2); s0, t0 = np.unravel_index(np.argmin(dd), dd.shape)
        best[i] = t0 / (PTS - 1)
    C[:, 3] = np.clip(.12 + .80 * best, .05, .97)
    C = np.vstack([C, [[0, 0, 0, .90]]]).astype(np.float32)          # the one that lands on SITE
    return C


# ------------------------------------------------- round SITE, for the lawn
# The hand-over to the lawn (SPEC.md, section 4): the soft palate's upper face is the plane y = 0 round SITE, its cut
# shows the lining (.05 mm), the loose tissue under it with its glands and small vessels, and then muscle.
def grade(a, b, fine, coarse, mid=.55):
    "points from a to b, close together near 0 and further apart away from it"
    out = [a]
    while out[-1] < b:
        r = abs(out[-1])
        out.append(out[-1] + min(coarse, fine + (coarse - fine) * min(1., (r / mid) ** 1.5)))
    return np.array(out[:-1] + [b])


def fine(seed=6):
    "the patch round SITE: the palate's face, and the cut through its lining and what lies under it"
    r = np.random.default_rng(seed)
    X = grade(-2.2, 2.2, .013, .075)
    Z = grade(-2.0, .0, .013, .075)[::-1]                      # (0 is the cut, -2 deep into the far half)
    Y = np.concatenate([[0], -np.array([.002, .005, .009, .016, .028, .048, .080, .125, .185, .26, .35, .46, .60, .80, 1.05, 1.30])])
    def bump(U, V, cells, sd, amp):
        "noise of a true size in cm, read at the points of the (U, V) grid however they are spaced"
        a, b = U[0], min(V[0], V[-1]); w, h = U[-1] - U[0], abs(V[-1] - V[0])
        n = np.random.default_rng(sd).random((int(w / cells) + 4, int(h / cells) + 4))
        q = np.meshgrid((U - a) / cells + 1, (V - b) / cells + 1, indexing='ij')
        return (nd.map_coordinates(n, q, order=3, mode='nearest') - .5) * amp
    # A: the upper face, y = 0 and a little relief; the glands open on it
    hA = bump(X, Z, .22, 31, .009) + bump(X, Z, .055, 32, .0035)
    VA = np.stack([np.repeat(X, len(Z)), hA.ravel(), np.tile(Z, len(X))], 1)
    # B: the cut face at z = 0, its layers in y
    hB = bump(X, Y, .25, 33, .006) + bump(X, Y, .06, 34, .002)
    VB = np.stack([np.repeat(X, len(Y)), np.tile(Y, len(X)), -np.abs(hB.ravel()) - .001], 1)
    quad = lambda nu, nv, off: np.array([[off + i * nv + j, off + (i + 1) * nv + j, off + (i + 1) * nv + j + 1,
                                          off + i * nv + j, off + (i + 1) * nv + j + 1, off + i * nv + j + 1]
                                         for i in range(nu - 1) for j in range(nv - 1)], np.uint32).reshape(-1, 3)
    FA = quad(len(X), len(Z), 0); FB = quad(len(X), len(Y), len(VA))[:, ::-1]
    V = np.vstack([VA, VB]); F = np.vstack([FA, FB])
    # colour: the lining over everything that the air touches, then loose tissue with glands and vessels, then muscle
    def hexa(c): return np.array([int(c[k:k + 2], 16) / 255 for k in (1, 3, 5)])
    lin0, loose, gland, musc, ves = hexa('#d98f86'), hexa('#dcaa93'), hexa('#e8c3ab'), hexa('#9e4340'), hexa('#8e3a42')
    col = np.zeros((len(V), 3)); rough = np.zeros(len(V)); kind = np.zeros((len(V), 4), np.uint8)
    nA = len(VA)
    col[:nA] = lin0; rough[:nA] = .17; kind[:nA] = [L['lining'], 245, 3 + 32 * 3, 170]
    y = V[nA:, 1]
    t = np.clip((-y - .006) / .085, 0, 1)[:, None]
    c = lin0 * (1 - np.clip(-y / .005, 0, 1)[:, None]) + (loose * (1 - t) + musc * t) * np.clip(-y / .005, 0, 1)[:, None]
    c = c * (1 - .18 * np.clip(-y / .9, 0, 1))[:, None]        # (deeper in the cut, a little darker)
    sm = lambda a, b, x: np.clip((x - a) / (b - a), 0, 1) ** 2 * (3 - 2 * np.clip((x - a) / (b - a), 0, 1))
    g = np.abs(bump(X, Y, .030, 35, 2.).ravel() * bump(X, Y, .075, 40, 2.4).ravel())   # the glands, soft at their edges
    gl = (sm(.25, .55, g) * sm(-.010, -.016, y) * (1 - sm(-.055, -.080, y)))[:, None]
    c = c * (1 - gl) + gland * gl
    v2 = np.abs(bump(X, Y, .022, 36, 2.).ravel())              # small vessels
    vl = (sm(.74, .90, v2) * sm(-.014, -.026, y))[:, None]
    c = c * (1 - vl) + ves * vl
    col[nA:] = c
    rough[nA:] = np.where(y > -.005, .19, .44 + .12 * bump(X, Y, .05, 37, 1.).ravel())
    kind[nA:, 0] = L['lining']; kind[nA:, 1] = np.where(y > -.006, 245, 120)
    kind[nA:, 2] = np.where(y > -.09, 3 + 32 * 3, 1 + 32 * 5)
    kind[nA:, 3] = 190
    col *= (1 + np.random.default_rng(39).normal(0, .04, (len(V), 1)))
    return V, F, np.clip(col, 0, 1), np.clip(rough, .05, .95), kind


def dump(work, arrays):
    "the raw arrays head.mjs reads: a file each, and meta.json saying what they are"
    raw = os.path.join(work, 'raw'); os.makedirs(raw, exist_ok=True)
    f = os.path.join(raw, 'meta.json')
    meta = json.load(open(f)) if os.path.exists(f) else {'arrays': {}}
    meta['own'] = dict(units='cm about SITE', pts=PTS, box=list(BOX), site=[0, 0, 0])
    for k, a in arrays.items():
        t = {np.dtype('float32'): 'f32', np.dtype('uint32'): 'u32', np.dtype('uint8'): 'u8', np.dtype('uint16'): 'u16'}[a.dtype]
        a.tofile(os.path.join(raw, k + '.' + t)); meta['arrays'][k] = t
        print('  %s: %d %s' % (k, a.size, t))
    json.dump(meta, open(f, 'w'), indent=1)


if __name__ == '__main__':
    work = os.path.abspath(sys.argv[1]); os.makedirs(work, exist_ok=True); WORK[0] = work
    steps = sys.argv[2:] or ['map']
    if 'map' in steps:
        G = dress(mapOf()); np.save(os.path.join(work, 'map.npy'), G)
        preview(G, os.path.join(work, 'map-head.png'), (-11, -16, 16, 19), 820)
        preview(G, os.path.join(work, 'map-nose.png'), (-9.5, -6, 4.5, 6), 1000)
    if 'wall' in steps:
        G = np.load(os.path.join(work, 'map.npy'))
        v, f, n = wall(G)
        np.savez(os.path.join(work, 'wall.npz'), v=v, f=f, n=n)
        shade(v, f, os.path.join(work, 'wall.png'), at=(-4, 1.4), w=13.)
        shade(v, f, os.path.join(work, 'wall-wide.png'), at=(-3, -4), w=24.)
    if 'pack' in steps:
        G = np.load(os.path.join(work, 'map.npy'))
        P = plate(G)
        dump(work, dict(plate_pos=P['pos'].astype(np.float32).ravel(), plate_idx=P['idx'].astype(np.uint32).ravel(),
                        plate_col=np.round(P['col'] * 255).astype(np.uint8).ravel(), plate_rgh=np.round(P['rough'] * 255).astype(np.uint8),
                        plate_kind=P['kind'].astype(np.uint8).ravel()))
        import fast_simplification as fsx
        d = np.load(os.path.join(work, 'wall.npz')); v, f = d['v'], d['f']
        v, f = fsx.simplify(v.astype(np.float32), f.astype(np.uint32), target_count=30000)
        n = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]); n /= np.linalg.norm(n, axis=1)[:, None] + 1e-12
        print('  wall looks at the air: %.2f' % n[v[f].mean(1)[:, 2] > -.6][:, 2].mean())
        print('  wall %d triangles' % len(f))
        col, rough, kind = wallLook(v, G)
        hv, hf = hairs()                                           # the doorway's hairs ride with the far wall
        col = np.vstack([col, np.tile([.21, .15, .12], (len(hv), 1)) * (1 + .3 * (np.random.default_rng(3).random((len(hv), 1)) - .5))])
        rough = np.concatenate([rough, np.full(len(hv), .42)])
        kind = np.vstack([kind, np.tile([L['hair'], 40, 1 + 32 * 3, 96], (len(hv), 1)).astype(np.uint8)])
        f = np.vstack([f, hf + len(v)]); v = np.vstack([v, hv])
        print('  with %d hairs: %d triangles' % (26, len(f)))
        dump(work, dict(wall_pos=v.astype(np.float32).ravel(), wall_idx=f.astype(np.uint32).ravel(),
                        wall_col=np.round(col * 255).astype(np.uint8).ravel(), wall_rgh=np.round(rough * 255).astype(np.uint8),
                        wall_kind=kind.astype(np.uint8).ravel()))
        shade(v, f, os.path.join(work, 'wall-small.png'), at=(-4, 1.4), w=13.)
    if 'fine' in steps:
        V, F, col, rough, kind = fine()
        print('  fine: %d triangles, %d points' % (len(F), len(V)))
        dump(work, dict(fine_pos=V.astype(np.float32).ravel(), fine_idx=F.astype(np.uint32).ravel(),
                        fine_col=np.round(col * 255).astype(np.uint8).ravel(), fine_rgh=np.round(rough * 255).astype(np.uint8),
                        fine_kind=kind.astype(np.uint8).ravel()))
    if 'air' in steps:
        W = flow(work)
        P = streams(W)
        S, hold = lanes(work, W, P)
        C = caught(work, W, S, hold)
        print('  %d streams, %d caught' % (len(S), len(C)))
        q = np.clip((S - BOX[:3]) / np.array(BOX[3:]) * 65535, 0, 65535).astype(np.uint16)
        dump(work, dict(air_path=q.ravel(), air_catch=np.clip((C[:, :3] - BOX[:3]) / np.array(BOX[3:]) * 65535, 0, 65535).astype(np.uint16).ravel(),
                        air_when=np.round(C[:, 3] * 255).astype(np.uint8)))
        np.savez(os.path.join(work, 'air.npz'), S=S, C=C, **{k: W[k] for k in ('gx', 'gy', 'h', 'p', 'vx', 'vy')})
        from PIL import Image
        im = np.zeros((len(W['gy']), len(W['gx'])), np.uint8)
        im[:] = (np.clip(np.nan_to_num(W['p'].T, nan=0) * 255, 0, 255)).astype(np.uint8)
        for s0 in S[::3]:
            for p0 in s0:
                i0, j0 = int((p0[0] - W['gx'][0]) / W['cell']), int((p0[1] - W['gy'][0]) / W['cell'])
                if 0 <= i0 < im.shape[1] and 0 <= j0 < im.shape[0]: im[j0, i0] = 255
        Image.fromarray(im[::-1]).crop((0, 0, im.shape[1], int(im.shape[0] - (-3.5 - W['gy'][0]) / W['cell']))).save(os.path.join(work, 'flow.png'))
