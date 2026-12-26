"""The wall of the large bowel as numbers: where every tube (crypt), vessel, bundle of muscle and cell is, in millimetres. The meshes (wall.py) and the
painted cuts (paint.py) both read it, so a cut shows what a cut there would show, and the slice is the block's own.

x runs along the bowel, z round it, y up to the inside. The block is 3.9 by 2.2 mm and 2.6 high. The tubes stand further apart and are longer than in life
(0.13 mm and 0.65 for about 0.09 and 0.45), so that there are few enough to be seen one by one. The soft layer under them (the submucosa) takes 42.9 per
cent of the height: the study's number for the gut at 20 years; at 70 it is 34.5 (MICRO_DATA.examples).
"""
import numpy as np
from scipy.spatial import cKDTree
import os, sys; sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../tools/forms'))   # (the shared kit: tools/forms/README.md)
from kit import Noise, rng, smoothstep, lerp, norm

XW, ZW = 1.95, 1.10                      # half the block's length and depth
H, Y_LONG, Y_CIRC, Y_SUB, Y_MM = 2.6, .055, .275, .685, 1.800      # from below: serosa, long muscle, round muscle, submucosa, the thin muscle of the lining
MM = .055; TOP = H                        # (the lining: 1.855 to 2.6)
SHARE20, SHARE70 = .429, .345
PITCH, R_OUT, DEEP = .130, .0475, .655
DOM = dict(air=0, mucosa=1, submucosa=2, muscle=3, follicle=4, blood=5, serosa=6, nerve=7, fat=8, lamina=9)
nz = Noise(31); nz2 = Noise(77)

def top(x, z):
    """the inner surface: a slow swell, and the shallow grooves that run across it (the innominate grooves)"""
    x, z = np.asarray(x, np.float32), np.asarray(z, np.float32); g = nz(np.stack([x * .55, z * 0 + 3.1, z * 1.5], -1), 1.6)
    return TOP - .06 - .030 * np.exp(-(g / .085) ** 2) + .055 * np.sin(x * 1.35 + .6) * np.cos(z * 1.1 - .3) + .018 * nz(np.stack([x, z * 0, z], -1), 1.7)
def swell(x, z): return top(x, z) - TOP + .06

# the block's own steps: in front on the left the lining's soft parts are gone and its tubes stand free (A), further out the soft layer too (B)
AX_, AZ_, BX_, BZ_ = -.50, -.20, -1.17, .28
def floor(x, z): return Y_MM + MM + swell(x, z)
def in_a(x, z): return (np.asarray(x) < AX_) & (np.asarray(z) > AZ_)
def in_b(x, z): return (np.asarray(x) < BX_) & (np.asarray(z) > BZ_)

def _crypts():
    r = rng(4); P = []; j = 0; dz = PITCH * np.sqrt(3) / 2; z = ZW - dz * np.ceil((2 * ZW + 2 * PITCH) / dz)
    while z < ZW + 2 * PITCH:
        x = -XW - 2 * PITCH + (j % 2) * PITCH / 2
        while x < XW + 2 * PITCH: P.append((x, z)); x += PITCH
        z += dz; j += 1
    P = np.array(P) + r.normal(0, PITCH * .085, (len(P), 2))
    for _ in range(3):   # (each keeps its distance)
        t = cKDTree(P); d, k = t.query(P, k=2); q = P[k[:, 1]]; v = P - q; P = P + v / np.maximum(d[:, 1:], 1e-6) * np.clip(PITCH * .93 - d[:, 1:], 0, None) * .5
    # (the row in front stands in the cut itself, so that it opens every one of them from the mouth to the foot)
    front = np.abs(P[:, 1] - ZW) < dz * .4; P[front, 1] = ZW - .0015; n = len(P); lean = r.normal(0, .035, (n, 2)); lean[front] *= [.7, 0]; global AMPZ; AMPZ = np.where(front, .0012, .006); ph = r.uniform(0, 6.283, (n, 2)); deep = DEEP * r.uniform(.93, 1.03, n); R = R_OUT * r.uniform(.94, 1.05, n); return P, lean, ph, deep, R
AMPZ = None
CR, LEAN, PHI, LONG, RAD = _crypts()
CTOP = top(CR[:, 0], CR[:, 1]); FOL = np.array([1.02, 1.70, 1.00]); FR = np.array([.40, .36, .40])   # (the lymph follicle: its middle and its half axes)
_d = np.hypot((CR[:, 0] - FOL[0]) / .42, (CR[:, 1] - FOL[2]) / .42); LONG = LONG * (1 - .42 * smoothstep(1.05, .25, _d))   # (over it the tubes are short)

def axis(i, y):
    """where tube i's middle is at height y"""
    u = CTOP[i] - y; return CR[i, 0] + LEAN[i, 0] * u + .006 * np.sin(u * 9 + PHI[i, 0]), CR[i, 1] + LEAN[i, 1] * u + AMPZ[i] * np.sin(u * 8 + PHI[i, 1])
def tube(i, y):
    """its outer half width and the half width of its hollow at height y (depth 0 at the mouth)"""
    u = np.clip(CTOP[i] - y, 0, None) / LONG[i]; R = RAD[i] * (1 + .10 * smoothstep(.7, 1, u)); lum = .0118 + .0040 * (1 - u) + .0180 * np.exp(-(u * LONG[i] / .047) ** 1.35); return R, lum

CT = cKDTree(CR + LEAN * .3); LIP = .042   # (how round the mouths' lips are)
HILL = rng(12).normal(0, .0075, len(CR)).clip(-.014, .014)   # (no two hills are of one height)
def furrow(d): return .036 * smoothstep(.034, .074, d)   # (each tube has its own small hill; between them runs a furrow)
def air(P):
    """how deep a place lies under the air (negative: in it), which tube is nearest, how far off its middle, how deep below the surface"""
    X, Y, Z = np.asarray(P, float).T; i = CT.query(np.stack([X, Z], 1), k=3, workers=-1)[1]; best = None
    for c in range(3):   # (the tubes lean: the nearest at this height)
        ax, az = axis(i[:, c], Y); dd = np.hypot(X - ax, Z - az); u = dd / RAD[i[:, c]]
        if best is None: best, j, D, AX, AZ = u, i[:, c], dd, ax, az
        else: s = u < best; best, j, D, AX, AZ = (np.where(s, a, b) for a, b in ((u, best), (i[:, c], j), (dd, D), (ax, AX), (az, AZ)))
    R, lum = tube(j, Y); bot = CTOP[j] - LONG[j]; dl = np.hypot(D, np.clip(bot + R * .98 - Y, 0, None)); dep = top(X, Z) - Y - furrow(D) + HILL[j] * smoothstep(.070, .036, D); s2 = dl - lum; h = np.clip(.5 + .5 * (s2 - dep) / LIP, 0, 1)
    return s2 * (1 - h) + dep * h - LIP * h * (1 - h), j, D, dep

# ------------------------------------------------------------- the vessels --
def spl(P, n=60):
    P = np.asarray(P, float); P = np.vstack([2 * P[0] - P[1], P, 2 * P[-1] - P[-2]]); o = []
    for i in range(1, len(P) - 2):
        t = np.linspace(0, 1, n, endpoint=False)[:, None]; a, b, c, d = P[i - 1:i + 3]; o.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t ** 2 + (3 * b - a - 3 * c + d) * t ** 3))
    return np.vstack(o + [P[-2][None]])
def _vessels():
    """arteries (kind 0), veins (1) and lymph vessels (2): (points, half width, kind)"""
    V = []; add = lambda P, r, k: V.append((spl(P), r, k))
    # the great ones run along the bowel and round it, in the submucosa
    add([(-2.2, 1.20, .55), (-1.4, 1.26, .74), (-.6, 1.15, .60), (.3, 1.22, .72), (1.1, 1.10, .50), (2.2, 1.20, .62)], .075, 0); add([(-2.2, 1.05, .30), (-1.2, 1.00, .42), (-.4, 1.08, .28), (.6, .98, .44), (1.4, 1.06, .26), (2.2, 1.0, .36)], .125, 1)
    add([(-.95, 1.18, 1.35), (-.92, 1.22, .95), (-.98, 1.20, .66)], .052, 0); add([(-.62, 1.06, 1.35), (-.60, 1.02, .9), (-.66, 1.04, .38)], .088, 1)
    add([(.38, 1.30, 1.35), (.36, 1.32, .98), (.30, 1.24, .74)], .048, 0); add([(.10, 1.12, 1.35), (.12, 1.05, .9), (.04, 1.03, .40)], .092, 1); add([(1.62, 1.02, 1.35), (1.60, 1.04, .8), (1.50, 1.05, .30)], .080, 1); add([(1.80, 1.26, 1.35), (1.78, 1.24, .9), (1.70, 1.16, .56)], .044, 0)
    add([(-1.62, 1.14, 1.35), (-1.60, 1.10, .9), (-1.5, 1.02, .40)], .070, 1); add([(-1.36, 1.30, 1.35), (-1.38, 1.27, .95), (-1.36, 1.26, .73)], .040, 0)
    for z in (-.35, -.80): add([(-2.2, 1.24, z), (-1.0, 1.16, z + .08), (.4, 1.24, z - .05), (2.2, 1.16, z + .04)], .06, 0); add([(-2.2, 1.0, z - .2), (-.8, 1.05, z - .12), (.6, .98, z - .2), (2.2, 1.04, z - .14)], .10, 1)
    # small ones climb from them to the lining
    r = rng(9); big = [v for v in V if v[1] > .05]
    for n in range(120):
        P, w, k = big[r.integers(len(big))]; a = P[r.integers(len(P))]
        if abs(a[0]) > XW or abs(a[2]) > ZW + .1: continue
        e = np.array([a[0] + r.normal(0, .16), Y_MM - r.uniform(.02, .10), a[2] + r.normal(0, .16)]); m = (a + e) / 2 + r.normal(0, .06, 3); q = spl([a, m, e], 16); q = q[np.linalg.norm(q - a, axis=1) > w * .92]; V.append((q, r.uniform(.010, .020), k)) if len(q) > 3 and not (e[0] < BX_ + .03 and e[2] > BZ_ - .03) else None
    # lymph
    for n in range(9): a = np.array([r.uniform(-XW, XW), r.uniform(1.42, 1.70), r.uniform(-ZW, ZW)]); add([a, a + [.12, .02, .1], a + [.3, -.05, .12]], r.uniform(.018, .032), 2)
    return V
VES = _vessels()
VP = np.vstack([v[0] for v in VES]); VR = np.concatenate([np.full(len(v[0]), v[1]) for v in VES]); VK = np.concatenate([np.full(len(v[0]), v[2]) for v in VES]); VT = np.vstack([norm(np.gradient(v[0], axis=0)) for v in VES]); VT_ = cKDTree(VP)

# the nerves' small knots: Meissner's in the submucosa, Auerbach's between the two muscles (middle, half axes)
def _knots():
    r = rng(12); K = []
    for n in range(46): K.append((r.uniform(-XW, XW), r.uniform(.80, .92) if n % 3 else r.uniform(1.5, 1.7), r.uniform(-ZW, ZW), r.uniform(.035, .06), r.uniform(.018, .028), r.uniform(.03, .05)))
    for x in np.arange(-XW + .1, XW, .30):
        for z in np.arange(-ZW + .1, ZW + .3, .30): K.append((x + r.normal(0, .05), Y_CIRC + .002, z + r.normal(0, .05), r.uniform(.07, .12), r.uniform(.020, .030), r.uniform(.06, .10)))
    for x, z in ((-1.2, 1.09), (-.15, 1.08), (.75, 1.1), (1.55, 1.09)): K.append((x, Y_CIRC + .003, z, .11, .030, .08))
    K.append((-.30, .84, 1.09, .062, .030, .05)); K.append((1.30, .86, 1.10, .055, .026, .05)); return np.array(K)
KNOT = _knots()
FATS = np.array([(-1.02, .86, 1.12, .20, .10, .2), (.72, .88, 1.06, .15, .08, .2), (1.88, .90, .2, .12, .09, .25)])   # (a few fat cells in the submucosa)
