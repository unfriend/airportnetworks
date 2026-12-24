# The section of the head as a drawing: every tissue in the plane z = 0 as a smooth outline (cm about WORLD.SITE, x to
# the back of the head, y up). Round the nose, mouth and throat it is drawn here by hand on the measured places of
# BodyParts3D 4.0, which has no shape finer than some millimetres there; skull, vertebrae, discs, jaw and the brain's
# larger parts are BodyParts3D's own cuts (head_bp.py), blurred and contoured below a cell's size, so nothing is stepped.
#   regions(work) -> (list of [name, polygon] that do not overlap, the airway, the two sinuses, the skin's outline)
import os, sys, pickle
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
import scipy.ndimage as nd
import shapely
from shapely.geometry import Polygon, MultiPolygon, LineString
from shapely.ops import unary_union
from skimage import measure
import head_bp as B

PX, X0, X1, Y0, Y1 = .02, -11., 16., -32., 19.
NX, NY = int(round((X1 - X0) / PX)), int(round((Y1 - Y0) / PX))


# ------------------------------------------------------------------ outlines
def curve(pts, step=.03, shut=False):
    "a smooth curve through the points (centripetal Catmull-Rom); a third number on a point > 0 makes it a corner"
    P = np.array([p[:2] for p in pts], float); n = len(P); out = []
    hard = [len(p) > 2 and p[2] > 0 for p in pts]
    for i in range(n if shut else n - 1):
        p1, p2 = P[i], P[(i + 1) % n]
        p0 = P[i - 1] if (shut or i > 0) else 2 * p1 - p2
        p3 = P[(i + 2) % n] if (shut or i + 2 < n) else 2 * p2 - p1
        if hard[i]: p0 = 2 * p1 - p2
        if hard[(i + 1) % n]: p3 = 2 * p2 - p1
        d = lambda a, b: max(np.hypot(*(a - b)) ** .5, 1e-4)
        t0, t1 = 0, d(p0, p1); t2 = t1 + d(p1, p2); t3 = t2 + d(p2, p3)
        t = np.linspace(t1, t2, max(3, int(np.hypot(*(p2 - p1)) / step) + 1))[:-1, None]
        a1 = (t1 - t) / (t1 - t0) * p0 + (t - t0) / (t1 - t0) * p1; a2 = (t2 - t) / (t2 - t1) * p1 + (t - t1) / (t2 - t1) * p2
        a3 = (t3 - t) / (t3 - t2) * p2 + (t - t2) / (t3 - t2) * p3
        b1 = (t2 - t) / (t2 - t0) * a1 + (t - t0) / (t2 - t0) * a2; b2 = (t3 - t) / (t3 - t1) * a2 + (t - t1) / (t3 - t1) * a3
        out.append((t2 - t) / (t2 - t1) * b1 + (t - t1) / (t2 - t1) * b2)
    if not shut: out.append(P[-1:])
    return np.concatenate(out)


def blob(*pts, step=.03): return Polygon(curve(pts, step, True)).buffer(0)
def band(pts, w, step=.03):
    "a band along a curve; w: its half width, or one at each point"
    C = curve(pts, step); w = np.broadcast_to(np.asarray(w, float), (len(pts),))
    P = np.array([p[:2] for p in pts], float); d = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(C, axis=0).T))])
    at = [d[np.argmin(np.hypot(*(C - p).T))] for p in P]; W = np.interp(d, at, w)
    T = np.gradient(C, axis=0); T /= np.linalg.norm(T, axis=1)[:, None] + 1e-9; N = np.stack([-T[:, 1], T[:, 0]], 1)
    return Polygon(np.vstack([C + N * W[:, None], (C - N * W[:, None])[::-1]])).buffer(0)


def big(g, least=.004):
    "only its real pieces"
    if g.is_empty: return MultiPolygon()
    G = [p for p in (g.geoms if hasattr(g, 'geoms') else [g]) if p.geom_type == 'Polygon' and p.area > least]
    return MultiPolygon(G)


def soft(g, r):
    "corners rounded both ways by r"
    return g.buffer(r).buffer(-2 * r).buffer(r)


# ----------------------------------------------------------- BodyParts3D's cuts
def fill(seg, out):
    A, Q = seg[:, 0], seg[:, 1]; ya, yb = (A[:, 1] - Y0) / PX, (Q[:, 1] - Y0) / PX; xa, xb = (A[:, 0] - X0) / PX, (Q[:, 0] - X0) / PX
    lo, hi = np.minimum(ya, yb), np.maximum(ya, yb)
    for j in range(max(0, int(lo.min())), min(NY - 1, int(hi.max()) + 1) + 1):
        y = j + .5; k = (lo <= y) & (hi > y)
        if not k.any(): continue
        q = np.sort(xa[k] + (xb[k] - xa[k]) * (y - ya[k]) / (yb[k] - ya[k]))
        for a, b in zip(q[0::2], q[1::2]):
            i0, i1 = max(0, int(np.ceil(a - .5))), min(NX - 1, int(np.floor(b - .5)))
            if i1 >= i0: out[j, i0:i1 + 1] = 1
    return out


def rings(F, lv=.5):
    "a field's outline at a level, holes and all, places between its cells"
    F = np.pad(F, 1); polys = []
    for c in measure.find_contours(F, lv):
        if len(c) < 8: continue
        polys.append(Polygon(np.stack([X0 + (c[:, 1] - .5) * PX, Y0 + (c[:, 0] - .5) * PX], 1)).buffer(0))
    polys.sort(key=lambda p: -p.area); out = MultiPolygon()
    for p in polys: out = out.symmetric_difference(p)
    return out.buffer(0)


def bp(names, z, sig=.07, close=0):
    "BodyParts3D's parts, cut at z, blurred by sig cm and outlined"
    M = np.zeros((NY, NX), np.float32)
    for nm in names:
        try: s = B.cut(nm, z)
        except KeyError: print('   no', nm); continue
        if len(s): fill(s, M)
    if close: M = nd.binary_closing(M > 0, nd.generate_binary_structure(2, 1), iterations=int(close / PX)).astype(np.float32)
    return rings(nd.gaussian_filter(M, sig / PX))


# ------------------------------------------------------------------ the airway
# In at the nostril, along the floor, over the soft palate and round its tip, through the mouth's slit, down over the
# tongue's root into the larynx, up the back wall, forward under the skull's base and down the bridge of the nose.
PALATE_TOP = [(-1.35, -.585), (-1.05, -.47), (-.80, -.27), (-.58, -.095), (-.42, -.018), (-.30, 0, 1), (.30, 0, 1), (.50, -.018), (.80, -.12), (1.15, -.34), (1.52, -.78), (1.78, -1.34), (1.90, -1.90), (1.86, -2.22), (1.74, -2.31), (1.63, -2.18)]
PALATE_LOW = [(1.50, -1.86), (1.22, -1.58), (.78, -1.43), (.2, -1.39), (-.45, -1.43), (-1.15, -1.45)]
MOUTH_ROOF = [(-2.2, -1.43), (-3.4, -1.41), (-4.5, -1.45), (-5.15, -1.58), (-5.55, -1.86), (-5.72, -2.02)]
TONGUE = [(-5.42, -2.18), (-5.30, -1.94), (-4.90, -1.71), (-4.1, -1.565), (-3.1, -1.52), (-2.0, -1.54), (-1.1, -1.66), (-.45, -1.98), (.05, -2.50), (.36, -3.12), (.46, -3.70), (.40, -4.12), (.42, -4.33)]
EPIGLOTTIS = [(.56, -4.30), (.66, -4.0), (.80, -3.62), (.95, -3.42), (1.04, -3.50), (.99, -3.85), (.84, -4.40), (.72, -5.0), (.62, -5.55)]
LARYNX = [(.64, -5.95), (.80, -6.20), (.76, -6.38), (.66, -6.48), (.88, -6.66), (.84, -6.90), (.90, -7.4), (1.05, -8.0), (1.42, -9.2), (1.66, -10.6), (1.86, -12.2), (2.22, -14.0), (2.62, -16.0), (3.3, -19.)]
WINDPIPE = [(4.45, -19.), (3.62, -16.0), (3.10, -14.0), (2.70, -12.2), (2.42, -10.6), (2.14, -9.2), (1.80, -8.0), (1.56, -7.2), (1.42, -6.72), (1.38, -6.40), (1.32, -6.05), (1.28, -5.72), (1.38, -5.46), (1.54, -5.40), (1.68, -5.55), (1.80, -6.0), (1.92, -6.7), (2.02, -7.3)]
BACK = [(2.09, -7.32), (2.20, -6.6), (2.22, -5.6), (2.22, -4.4), (2.27, -3.0), (2.33, -1.5), (2.36, -.2), (2.33, .75), (2.20, 1.42)]
ROOF = [(2.02, 1.80), (1.86, 1.93), (1.72, 2.14), (1.50, 2.22), (1.33, 2.44), (1.08, 2.50), (.88, 2.70), (.60, 2.73), (.32, 2.86), (-.2, 2.90), (-.8, 2.92), (-1.30, 2.98), (-1.66, 3.20), (-1.86, 3.62), (-1.98, 4.10), (-2.22, 4.44), (-2.75, 4.60), (-3.6, 4.68), (-4.5, 4.70), (-5.2, 4.62), (-5.75, 4.30), (-6.25, 3.68), (-6.75, 2.92), (-7.20, 2.30), (-7.62, 1.84), (-8.0, 1.52), (-8.24, 1.30)]
NOSTRIL = [(-8.42, 1.16), (-8.30, .86), (-7.86, .46), (-7.50, .14)]
FLOOR = [(-7.36, .10), (-7.10, .06), (-6.75, -.08), (-6.2, -.32), (-5.4, -.50), (-4.2, -.62), (-2.9, -.66), (-1.9, -.63)]
SINUS_F = [(-6.22, 5.12), (-5.92, 5.05), (-5.62, 5.42), (-5.50, 6.0), (-5.52, 6.62), (-5.70, 7.12), (-5.93, 7.22), (-6.12, 6.86), (-6.26, 6.2), (-6.32, 5.55)]
SINUS_S = [(-1.62, 4.28), (-1.50, 3.72), (-1.15, 3.42), (-.55, 3.36), (.10, 3.42), (.66, 3.70), (.86, 4.12), (.72, 4.50), (.30, 4.66), (-.3, 4.80), (-.95, 4.86), (-1.42, 4.70)]


def airway():
    P = FLOOR + PALATE_TOP + PALATE_LOW + MOUTH_ROOF + TONGUE + EPIGLOTTIS + LARYNX
    Q = WINDPIPE + BACK + ROOF
    a = Polygon(np.vstack([curve(P, .02), curve(Q, .02), curve(NOSTRIL, .02)])).buffer(0)
    # the mouth's front: behind the teeth, before them, and the line between the lips
    m = [blob((-5.42, -1.98), (-5.62, -1.90), (-5.92, -2.0), (-6.02, -2.3), (-5.84, -2.60), (-5.52, -2.60), (-5.36, -2.40))]            # behind the teeth
    a = soft(unary_union([a] + m), .02)
    return Polygon(max(a.geoms, key=lambda p: p.area).exterior) if hasattr(a, 'geoms') else Polygon(a.exterior)


# ----------------------------------------------------------------- the drawing
def skin():
    F, N = B.ours('front'), B.ours('nape'); P = np.vstack([F, N[::-1][:-1] if np.allclose(F[0], N[0]) else N[::-1]])
    L = Polygon(P).buffer(0); r = np.array(L.exterior.segmentize(.02).coords)[:-1]; r = r if shapely.is_ccw(L.exterior) else r[::-1]
    q = nd.gaussian_filter1d(r, 50, axis=0, mode='wrap'); t = np.gradient(q, axis=0); t /= np.hypot(*t.T)[:, None]; w = np.clip((r[:, 0] + 3.6) / 2.2, 0, 1) * np.clip((r[:, 1] + 1.5) / 3, 0, 1)   # the crown is given by few flat pieces: rounded, a hair wider
    w = nd.gaussian_filter1d(w * w * (3 - 2 * w), 30, mode='wrap')[:, None]; return Polygon(r + (q + .10 * np.stack([t[:, 1], -t[:, 0]], 1) - r) * w).buffer(0)


def drawing(work):
    S = skin(); box = shapely.box(X0 + .1, Y0 + .1, X1 - .1, Y1 - .1); S = S.intersection(box)
    A = airway(); f, s = blob(*SINUS_F), blob(*SINUS_S)
    cut = lambda g: big(g.intersection(S))
    R = []                                                        # what lies on top comes last
    put = lambda n, g: R.append((n, cut(g)))
    put('skin', S)
    put('fat', S.buffer(-.13))
    put('soft', S.buffer(-.34).union(blob((-8.4, 1.9), (-7.6, 3.1), (-7.1, 2.6), (-7.9, 1.5))))
    # ---- skull: the vault as measured, its sutures closed; the base drawn
    vault = bp(['frontal bone', 'parietal bone', 'occipital bone'], -.07, .13, close=.22)
    vault = big(soft(vault, .06), .5)
    crown = S.intersection(shapely.box(-12, 3, 16, 20))
    def under(d, sig=1.1):                                         # your own crown, d cm under the skin, its corners smoothed away
        r = crown.buffer(-d).exterior; q = np.array([r.interpolate(t).coords[0] for t in np.arange(0, r.length, .05)])
        return Polygon(nd.gaussian_filter1d(q, sig / .05, axis=0, mode='wrap')).buffer(0)
    O, I = under(.42), under(1.0)
    dome = O.difference(I).intersection(unary_union([shapely.box(-12, 7.4, 6, 20), shapely.box(5.9, 4.7, 16, 20)]))
    front = blob((-6.66, 8.6), (-6.62, 7.2), (-6.60, 6.0), (-6.66, 5.2), (-6.72, 4.95), (-6.35, 4.80), (-5.92, 4.76), (-5.45, 4.86), (-5.05, 5.02), (-5.02, 5.6), (-5.12, 6.6), (-5.40, 7.5), (-5.72, 8.6))
    low = blob((-6.5, 4.98), (-5.9, 4.78), (-5.2, 4.80), (-4.5, 4.86), (-3.6, 4.84), (-2.7, 4.76), (-2.2, 4.68), (-2.2, 4.84), (-2.8, 4.92), (-3.55, 5.0), (-3.85, 5.3), (-4.15, 5.92), (-4.34, 6.0), (-4.55, 5.45), (-4.75, 5.08), (-5.3, 5.10), (-6.1, 5.2))
    sph = blob((-2.36, 4.72), (-2.12, 4.30), (-1.98, 3.66), (-1.74, 3.28), (-1.36, 3.12), (-.6, 3.08), (.35, 3.06), (.95, 2.88), (1.45, 2.56), (1.95, 2.18), (2.42, 1.76), (2.78, 1.50), (2.98, 1.58), (2.86, 1.95), (2.42, 2.75), (1.98, 3.6), (1.68, 4.5), (1.55, 5.2), (1.50, 5.66), (1.32, 5.74), (1.14, 5.4), (.92, 5.02), (.52, 4.88), (.14, 5.02), (-.1, 5.36), (-.42, 5.44), (-1.2, 5.32), (-1.9, 5.12))
    nose = blob((-6.74, 5.0), (-6.45, 4.86), (-6.62, 4.42), (-7.05, 3.70), (-7.42, 3.12), (-7.56, 3.10), (-7.40, 3.62), (-7.02, 4.40))
    bone = unary_union([soft(unary_union([dome, vault.intersection(shapely.box(6, -2, 16, 5.6)), front]), .16), low, sph.union(low).buffer(.04).buffer(-.04).intersection(shapely.box(-3, 1, 4, 7)), nose])
    # ---- the hard palate with the upper jaw's front
    hard = blob((-6.62, -.06), (-6.30, -.40), (-5.4, -.60), (-4.2, -.72), (-2.9, -.76), (-1.9, -.74), (-1.22, -.70), (-1.18, -.78), (-1.7, -.95), (-2.8, -1.10), (-3.9, -1.13), (-4.7, -1.17), (-5.15, -1.32), (-5.46, -1.60), (-5.62, -1.66), (-6.22, -1.36), (-6.34, -1.18), (-6.30, -.8), (-6.42, -.4))
    jaw = bp(['mandible'], -.07, .07)
    atlas = bp(['atlas'], -.07, .05)
    spine = bp(['cervical vertebra', 'first thoracic vertebra', 'second thoracic vertebra', 'axis'], -.07, .07).union(atlas)
    hyoid = blob((-.62, -4.98), (-.40, -4.78), (-.16, -4.82), (-.06, -5.02), (-.2, -5.2), (-.5, -5.2))
    discs = bp(['intervertebral disk of cervical vertebra', 'intervertebral disk of thoracic vertebra'], -.07, .06)
    bones = big(unary_union([bone, hard, jaw, spine.intersection(shapely.box(2.2, -32, 16, 1.4)), hyoid]).difference(unary_union([f, s])), .03)
    # ---- what lies inside the skull
    inner = Polygon(curve([(-5.18, 7.0), (-4.98, 5.62), (-4.72, 5.18), (-4.1, 5.2), (-3.2, 5.06), (-2.3, 5.0), (-1.5, 5.36), (-.4, 5.58), (.2, 5.1), (.9, 5.12), (1.34, 5.86), (1.62, 5.6), (1.80, 4.5), (2.10, 3.6), (2.52, 2.8), (3.00, 1.9), (3.35, 1.0), (4.20, 1.05), (6.4, 1.3), (7.4, 1.6), (9.3, 3.0), (10.7, 4.4), (11.45, 6.6), (11.75, 9.0), (11.2, 11.2), (10.0, 13.1), (8.0, 14.7), (5.4, 15.5), (2.4, 15.4), (-.2, 14.9), (-2.8, 13.5), (-4.6, 11.5), (-5.6, 9.4), (-5.62, 8.0)], .05, True)).buffer(0)
    inner = inner.union(I.buffer(.02).intersection(unary_union([shapely.box(-12, 7.4, 6, 20), shapely.box(5.9, 5.2, 16, 20)]))).difference(bones)
    put('dura', max(big(inner).geoms, key=lambda p: p.area).buffer(.03))
    env = max(big(soft(max(big(inner).geoms, key=lambda p: p.area).buffer(-.16), .15)).geoms, key=lambda p: p.area)
    tent = Polygon(curve([(4.6, 7.0), (6.2, 7.36), (8.0, 7.05), (9.6, 6.35), (10.9, 5.75), (12.5, 5.2), (12.5, -2), (2.6, -2), (1.72, 2.2), (1.74, 6.0), (2.6, 6.75), (3.7, 6.95)], .05, True)).buffer(0)
    cer = env.difference(tent.buffer(.09)).difference(blob((-.45, 6.3), (.2, 5.6), (1.5, 5.9), (1.9, 6.6), (1.4, 7.2), (.4, 7.3), (-.3, 6.9)))
    put('brain', soft(max(big(cer).geoms, key=lambda p: p.area), .12))
    white = bp(['corpus callosum', 'right fornix of forebrain'], -.12, .07)
    cc = big(white, .4)
    put('csf', blob((-.75, 8.35), (-1.0, 9.1), (-.2, 9.75), (1.2, 10.0), (3.0, 9.8), (4.6, 9.1), (4.9, 8.0), (4.6, 7.1), (3.8, 6.9), (2.4, 7.1), (1.5, 6.6), (.9, 6.9), (.55, 7.7), (-.1, 8.05)))
    put('white', cc)
    put('stem', blob((1.32, 7.55), (1.55, 8.2), (2.3, 8.55), (3.2, 8.45), (3.85, 7.95), (3.95, 7.4), (3.45, 7.05), (2.6, 6.95), (1.75, 7.0)))          # thalamus
    stem = Polygon(curve([(1.95, 6.6), (1.98, 6.0), (1.86, 5.5), (1.82, 4.9), (2.0, 4.25), (2.42, 3.62), (2.72, 3.28), (2.95, 2.75), (3.45, 1.85), (4.02, .8), (4.48, -.3), (4.62, -1.2), (4.60, -2.4), (4.46, -4.2), (4.30, -6.0), (4.28, -7.6), (4.55, -9.2), (5.08, -10.9), (5.85, -12.9), (6.9, -15.6), (8.3, -19.), (9.0, -18.7), (7.65, -15.3), (6.62, -12.6), (5.84, -10.6), (5.30, -8.9), (5.05, -7.4), (5.05, -6.0), (5.22, -4.2), (5.38, -2.4), (5.45, -1.0), (5.38, .2), (5.05, 1.5), (4.55, 2.55), (4.16, 3.3), (4.02, 4.1), (4.05, 4.9), (4.02, 5.6), (4.25, 6.35), (4.15, 6.95), (3.5, 7.2), (2.6, 7.1)], .04, True)).buffer(0)
    canal = band([(3.30, 2.3), (3.75, 1.45), (4.45, 0.4), (5.00, -1.0), (4.98, -2.6), (4.84, -4.2), (4.68, -6.0), (4.68, -7.5), (4.94, -9.1), (5.48, -10.8), (6.25, -12.8), (7.3, -15.5), (8.7, -19.)], [.55, .80, .85, .80, .78, .74, .72, .72, .72, .72, .72, .72, .72])
    canal = canal.buffer(.3).buffer(-.3)
    put('dura', canal.difference(unary_union([spine, discs]).buffer(.02)))
    put('csf', canal.buffer(-.10).difference(unary_union([spine, discs]).buffer(.10)))
    put('cereb', blob((4.45, 5.0), (4.55, 6.3), (5.2, 6.95), (6.6, 6.85), (8.3, 6.2), (9.6, 5.2), (9.75, 4.5), (8.9, 3.5), (7.6, 2.7), (6.2, 2.2), (5.15, 2.35), (4.85, 3.3), (5.05, 4.3)).intersection(env.buffer(-.06)).intersection(tent.buffer(-.10)))
    put('stem', stem.difference(blob((4.10, 5.5), (4.02, 4.6), (4.18, 3.6), (4.5, 3.0), (4.78, 3.7), (5.02, 4.35), (4.6, 4.9))))
    put('stem', blob((.28, 5.52), (.1, 5.3), (.3, 5.05), (.62, 5.0), (.92, 5.18), (.86, 5.45), (.62, 5.62), (.66, 6.2), (.78, 6.75), (.62, 6.75), (.5, 6.2), (.44, 5.7)))   # pituitary and its stalk
    # ---- the mouth's floor, the throat, the neck
    back = blob((2.36, 1.55), (2.50, .8), (2.62, -.6), (2.60, -2.6), (2.55, -4.6), (2.50, -6.6), (2.62, -8.4), (3.05, -10.2), (3.72, -12.2), (4.6, -15.), (6.0, -19.), (5.2, -19.), (4.0, -15.), (3.3, -12.2), (2.62, -10.), (2.34, -8.2), (2.30, -6.4), (2.33, -4.4), (2.38, -2.4), (2.44, -.4), (2.42, .8))
    put('musc', back)                                              # the throat's muscle and the ones before the spine
    nape = Polygon(curve([(6.4, .9), (7.6, 1.35), (8.6, 1.2), (8.42, -.6), (8.05, -3.0), (8.25, -5.2), (9.4, -8.0), (11.0, -11.4), (12.7, -15.0), (14.8, -19.), (9.4, -19.), (7.7, -15.2), (6.6, -12.4), (5.9, -10.), (5.35, -7.4), (5.55, -4.8), (5.92, -2.6), (6.2, -.6)], .05, True)).buffer(0)
    put('nape', nape)
    put('fat', blob((-5.1, -5.15), (-3.6, -5.12), (-1.4, -5.35), (-.55, -5.5), (-.35, -5.9), (-1.2, -5.95), (-3.0, -5.7), (-4.8, -5.6)))
    put('musc', band([(-4.42, -4.86), (-2.8, -4.98), (-.62, -5.10)], [.07, .09, .06]))                    # mylohyoid
    put('musc', blob((-4.38, -4.05), (-3.2, -4.14), (-1.8, -4.34), (-.66, -4.72), (-.62, -4.98), (-1.8, -4.86), (-3.2, -4.72), (-4.36, -4.64)))   # geniohyoid
    tong = Polygon(np.vstack([curve([(-5.42, -2.18)] + TONGUE[1:], .02), curve([(.36, -4.45), (.1, -4.72), (-.3, -4.70), (-.8, -4.58), (-1.8, -4.24), (-3.2, -4.03), (-4.36, -3.94), (-4.42, -3.62), (-4.62, -3.1), (-4.98, -2.66), (-5.35, -2.42), (-5.42, -2.18)], .02)])).buffer(0)
    put('tong', tong.buffer(.01))
    put('gland', blob((-4.72, -3.0), (-4.98, -2.74), (-5.28, -2.62), (-5.32, -2.86), (-5.08, -3.1)))
    put('fat', blob((-.02, -5.0), (.12, -4.80), (.42, -4.55), (.50, -4.75), (.46, -5.3), (.42, -5.8), (.18, -5.9), (-.12, -5.5)))   # before the epiglottis
    put('cart', band([(.40, -5.85), (.56, -5.2), (.68, -4.55), (.84, -3.95), (.965, -3.56)], [.035, .06, .075, .07, .035]))
    put('cart', blob((-.42, -5.78), (-.18, -5.76), (.12, -6.3), (.50, -7.05), (.48, -7.25), (.26, -7.18), (-.2, -6.5)))
    put('cart', blob((.70, -7.62), (.86, -7.60), (1.0, -7.92), (.92, -8.1), (.74, -8.0)))
    put('cart', blob((1.55, -6.60), (1.74, -6.72), (1.88, -7.2), (1.92, -7.7), (1.78, -7.75), (1.64, -7.35), (1.52, -6.9)))
    put('musc', blob((1.42, -5.72), (1.56, -5.68), (1.70, -6.05), (1.70, -6.45), (1.50, -6.42), (1.42, -6.1)))
    put('musc', blob((.66, -6.62), (.78, -6.60), (.80, -6.74), (.66, -6.82), (.52, -6.74)))
    C = curve(LARYNX[7:], .02); d = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(C, axis=0).T))])
    for q in np.arange(.45, d[-1] - .3, .50):                      # the windpipe's rings
        i = np.searchsorted(d, q); t = C[min(i + 5, len(C) - 1)] - C[i - 5]; t /= np.hypot(*t); n = np.array([-t[1], t[0]]); n *= -1 if n[0] > 0 else 1
        c = C[i] + n * .16; put('cart', Polygon([c + (t * np.cos(a) * .165 + n * np.sin(a) * .062) for a in np.linspace(0, 2 * np.pi, 22)[:-1]]))
    put('gullet', band([(2.06, -7.3), (2.16, -8.2), (2.50, -9.4), (2.86, -11.), (3.24, -12.8), (3.75, -14.8), (4.4, -17), (5.05, -19.)], [.05, .15, .19, .2, .2, .2, .2, .2]))
    # ---- soft palate: its muscle in the middle, glands to both faces
    pal = Polygon(np.vstack([curve(PALATE_TOP, .02), curve([PALATE_TOP[-1]] + PALATE_LOW, .02), curve([PALATE_LOW[-1], (-1.42, -1.0), PALATE_TOP[0]], .02)])).buffer(0)
    put('palate', pal)
    put('musc', blob((-.62, -.72), (-.1, -.46), (.45, -.44), (.95, -.62), (1.32, -1.0), (1.55, -1.42), (1.42, -1.44), (1.12, -1.18), (.7, -1.0), (.2, -.92), (-.35, -.94)))
    put('gum', big(unary_union([blob((-6.40, -.9), (-6.52, -1.3), (-6.40, -1.42), (-6.18, -1.3), (-6.2, -.9)), blob((-5.42, -1.55), (-5.2, -1.3), (-4.4, -1.1), (-2.8, -1.05), (-1.2, -.9), (-1.05, -1.5), (-2.8, -1.5), (-4.4, -1.5), (-5.3, -1.75), (-5.75, -2.1), (-5.86, -1.72)),
                             blob((-6.30, -2.95), (-6.28, -3.4), (-6.0, -3.5), (-5.9, -3.0)), blob((-5.72, -2.7), (-5.55, -2.62), (-5.2, -2.95), (-5.3, -3.3), (-5.6, -3.1))])))
    put('bone', bones); put('disc', big(discs.intersection(shapely.box(2, -32, 16, 1)).difference(bones), .02))
    put('cart', blob((-7.56, 3.06), (-7.28, 2.98), (-7.42, 2.62), (-7.86, 2.02), (-8.24, 1.62), (-8.52, 1.58), (-8.56, 1.86), (-8.24, 2.24), (-7.84, 2.74)))
    put('gap', unary_union([band([(-6.40, -1.02), (-6.52, -1.45), (-6.56, -1.85), (-6.42, -2.25), (-6.30, -2.75)], [.02, .035, .05, .035, .015]), band([(-6.55, -1.80), (-6.75, -1.78), (-7.12, -1.80)], [.05, .02, .014])]))
    # ---- teeth, each with its nerve
    for t, n in (([(-6.46, -2.04), (-6.36, -2.12), (-6.18, -2.02), (-5.92, -1.70), (-5.74, -1.36), (-5.60, -.98), (-5.66, -.70), (-5.78, -.63), (-5.98, -.82), (-6.28, -1.16), (-6.42, -1.56)], [(-6.18, -1.62), (-5.98, -1.3), (-5.74, -.76)]),
                 ([(-6.20, -1.94), (-6.08, -1.92), (-5.90, -2.36), (-5.72, -2.82), (-5.50, -3.30), (-5.36, -3.86), (-5.44, -4.0), (-5.60, -3.9), (-5.90, -3.36), (-6.10, -2.86), (-6.18, -2.40)], [(-5.98, -2.62), (-5.78, -3.05), (-5.46, -3.85)])):
        T = blob(*t); put('teeth', T); put('pulp', band(n, [.05, .055, .02]).intersection(T.buffer(-.05)))
    hollow = unary_union([A, f, s])
    # no two of them over one another, and nothing of them in the air
    out, over = [], MultiPolygon()
    teeth = unary_union([g for n, g in R if n in ('teeth',)])
    A = A.difference(teeth.buffer(.004)); A = max(A.geoms, key=lambda p: p.area) if hasattr(A, 'geoms') else A
    hollow = unary_union([A, f, s])
    for n, g in R[::-1]:
        if n == 'bone':                                            # dense outside, spongy within
            g = big(g.difference(hollow).difference(over), .01); core = big(g.buffer(-.075).buffer(-.04).buffer(.04), .03)
            out.append(('bone', big(g.difference(core)))); out.append(('spongy', core)); over = over.union(g); continue
        g = big(g.difference(hollow).difference(over), .0015)
        if g.is_empty: continue
        out.append((n, g)); over = over.union(g)
    D = {}
    for n, g in out[::-1]: D.setdefault(n, []).append(g)
    return [(n, big(unary_union(v))) for n, v in D.items()], A, [f, s], S


def regions(work, new=False):
    f = os.path.join(work, 'draw.pkl')
    if new or not os.path.exists(f): pickle.dump(drawing(work), open(f, 'wb'))
    return pickle.load(open(f, 'rb'))


LOOK = {   # as it shows: its own colour, what is pale in it (fat, dense bone, white matter), what is dark in it (blood, marrow, a cleft); roughness, wetness
  'skin': ('#c98f78', '#e2b59c', '#a5614f', .46, .25), 'fat': ('#d9b06f', '#eed6a4', '#a96a42', .42, .55), 'soft': ('#a8625a', '#dba988', '#7c3a38', .50, .45),
  'bone': ('#ead9bb', '#f7ecd6', '#c9a585', .42, .30), 'spongy': ('#c79f7f', '#efdcbd', '#8a4a3d', .55, .40), 'dura': ('#8d6a62', '#d9c6b8', '#4d2a2a', .40, .55),
  'brain': ('#b99a92', '#e4d5c6', '#6a3d3d', .46, .45), 'white': ('#e3d6c8', '#efe6da', '#b99a8d', .44, .45), 'csf': ('#5c3a3a', '#a98a80', '#331c1e', .30, .70), 'stem': ('#d3bfb0', '#e9dccd', '#a07a70', .46, .45),
  'cereb': ('#b08a80', '#ecdfce', '#6a3b3a', .46, .45), 'cart': ('#cfdad6', '#eef3ef', '#9fb0ac', .26, .60), 'tong': ('#a94a42', '#e0a488', '#742a2a', .44, .55), 'musc': ('#9c3f39', '#dca183', '#6c2527', .44, .55),
  'nape': ('#9c443c', '#e2b482', '#6f2a2a', .46, .50), 'palate': ('#c4766b', '#e8bda2', '#93403f', .40, .60), 'gum': ('#cc8a7c', '#ecc7ae', '#a05550', .38, .60), 'gland': ('#d09a7c', '#ebc7a4', '#a2604f', .42, .55),
  'teeth': ('#efe6cf', '#fffaf0', '#d8c39c', .16, .85), 'gap': ('#3a1c1c', '#7a4a42', '#1e0d0e', .30, .7), 'pulp': ('#c98a78', '#dcae9a', '#9c5a50', .4, .5), 'disc': ('#cfc0a4', '#e9dfc9', '#a78f78', .40, .45), 'gullet': ('#b2736b', '#dcac98', '#7e4040', .42, .55),
}
if __name__ == '__main__':
    from PIL import Image, ImageDraw
    work = sys.argv[1]; R, A, (f, s), S = regions(work, True)
    print({n: (len(g.geoms), sum(len(p.exterior.coords) + sum(len(h.coords) for h in p.interiors) for p in g.geoms)) for n, g in R}, 'air', len(A.exterior.coords))
    for box, name, w in (((-10, -9, 8, 9), 'draw-nose.png', 1400), ((-12, -16, 17, 19), 'draw-all.png', 1000)):
        a, b, c, d = box; k = w * 2 / (c - a); im = Image.new('RGB', (w * 2, int((d - b) * k)), (14, 9, 9)); dr = ImageDraw.Draw(im)
        for n, g in R:
            for p in g.geoms:
                q = lambda r: [((x - a) * k, (d - y) * k) for x, y in r.coords]
                m = Image.new('1', im.size) if p.interiors else None
                if m is None: dr.polygon(q(p.exterior), fill=LOOK[n][0]); continue
                e = ImageDraw.Draw(m); e.polygon(q(p.exterior), fill=1)
                for h in p.interiors: e.polygon(q(h), fill=0)
                im.paste(LOOK[n][0], mask=m)
        im.resize((w, int((d - b) * k / 2)), Image.LANCZOS).save(os.path.join(work, name))
