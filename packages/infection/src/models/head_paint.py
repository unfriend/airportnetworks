# What the cut and the walls look like close up, worked out over the plane (x, y) as three pictures, one inside the other:
#   whole  the head and neck, .029 cm a pixel;   nose  nose, mouth and throat, .0078;   site  round WORLD.SITE, .0031
# red: what is pale (over .5: fat, white matter, struts of bone) or dark (under .5: blood, marrow, a cleft) in a tissue; green and blue: the
# slope of its fine relief along x and y. The colours themselves are the mesh's and the tissue's (head_draw.LOOK). Every pattern is a function
# of the place in cm, so the three agree where they lie over one another and the finer one only adds. Inside the airway a picture shows
# the far wall as the seat sees it. All of it is ours: invented patterns after the anatomy books, at true sizes; no photograph is used.
import os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
import scipy.ndimage as nd
from numba import njit, prange
from PIL import Image, ImageDraw
import head_draw as D

PICS = {'whole': (-10., -20., 24.5, 38., 640, 992), 'nose': (-8.95, -5.35, 13., 10.5, 1280, 1034), 'site': (-1.82, -1.42, 3.64, 2.275, 1400, 875)}   # lower left corner, size (cm), pixels
KEYS = list(D.LOOK) + ['lining', 'mucosa', 'vestibule', 'sinus', 'hair']
K = {k: i for i, k in enumerate(KEYS)}
GX, GY, GS, GW, GH = -11., -19., .025, 1080, 1520               # the coarser grid the directions and the brain's folds are worked out on


# --------------------------------------------------------------- noise of the place
@njit(inline='always')
def h2(i, j, s):
    n = (i * 374761393 + j * 668265263 + s * 1274126177) & 0xffffffff; n = ((n ^ (n >> 13)) * 1274126177) & 0xffffffff; n = ((n ^ (n >> 16)) * 2246822519) & 0xffffffff
    return ((n ^ (n >> 15)) & 0xffffff) / 16777216.


@njit
def noise(x, y, s):
    "-1 to 1, a cell a unit"
    i = int(np.floor(x)); j = int(np.floor(y)); u = x - i; v = y - j; o = 0.
    for a in range(2):
        for b in range(2):
            t = 6.2831853 * h2(i + a, j + b, s); g = np.cos(t) * (u - a) + np.sin(t) * (v - b); p = u if a else 1 - u; q = v if b else 1 - v
            o += g * p * p * p * (p * (p * 6 - 15) + 10) * q * q * q * (q * (q * 6 - 15) + 10)
    return min(1., max(-1., 1.55 * o))


@njit
def fbm(x, y, s, n):
    o = 0.; a = .62
    for k in range(n): o += a * noise(x, y, s + 17 * k); x, y = 1.62 * x - 1.18 * y + 3.1, 1.18 * x + 1.62 * y - 5.7; a *= .5
    return o


@njit
def cells(x, y, s):
    "the nearest and the second nearest of scattered points, and the nearest one's own number"
    i = int(np.floor(x)); j = int(np.floor(y)); f1 = 9.; f2 = 9.; w = 0.
    for a in range(-1, 2):
        for b in range(-1, 2):
            px = i + a + .08 + .84 * h2(i + a, j + b, s); py = j + b + .08 + .84 * h2(i + a, j + b, s + 1); d = (px - x) ** 2 + (py - y) ** 2
            if d < f1: f2 = f1; f1 = d; w = h2(i + a, j + b, s + 2)
            elif d < f2: f2 = d
    return np.sqrt(f1), np.sqrt(f2), w


@njit(inline='always')
def sm(a, b, x):
    t = (x - a) / (b - a); t = 0. if t < 0 else 1. if t > 1 else t
    return t * t * (3 - 2 * t)


@njit
def look2(T, x, y):
    u = (x - GX) / GS; v = (y - GY) / GS; i = min(GW - 2, max(0, int(u))); j = min(GH - 2, max(0, int(v))); u = min(1., max(0., u - i)); v = min(1., max(0., v - j))
    return (T[j, i] * (1 - u) + T[j, i + 1] * u) * (1 - v) + (T[j + 1, i] * (1 - u) + T[j + 1, i + 1] * u) * v


@njit
def along(C, S, x, y, cell, reach, seed):
    "noise drawn out along the tissue's own direction: fibres a cell wide and about reach long"
    n = int(np.ceil(reach / (.42 * cell))); st = reach / n; c = look2(C, x, y); s = look2(S, x, y); t0 = .5 * np.arctan2(s, c); o = noise(x / cell, y / cell, seed); w = 1.
    for sg in (-1., 1.):
        px = x; py = y; dx = sg * np.cos(t0); dy = sg * np.sin(t0)
        for k in range(1, n + 1):
            px += dx * st; py += dy * st; t = .5 * np.arctan2(look2(S, px, py), look2(C, px, py)); ex = np.cos(t); ey = np.sin(t)
            if ex * dx + ey * dy < 0: ex = -ex; ey = -ey
            dx = ex; dy = ey; a = .5 + .5 * np.cos(3.14159 * k / (n + 1)); o += a * noise(px / cell, py / cell, seed); w += a
    return min(1., max(-1., .95 * o / np.sqrt(w * .62)))


def sprout(rng, seeds, inside, kids=.075, wander=.085, least=.0032, slim=.987, step=.035):
    "small vessels: each grows from a seed (x, y, angle, half width), wanders, thins, and forks into two that keep its cross-section"
    out = []; todo = [tuple(q) + (0,) for q in sorted(seeds, key=lambda q: -q[3])]; taken = {}; me = 0      # (it ends where it meets another one: they join, they do not cross)
    while todo:
        x, y, a, w, skip = todo.pop(0); turn = 0.; me += 1; n = 0
        while w > least:
            turn = .82 * turn + rng.normal(0, wander); a += turn * .55; u, v = x + step * np.cos(a), y + step * np.sin(a)
            if not inside(u, v): break
            n += 1; c = (int(u / .045), int(v / .045)); o = taken.get(c); hit = o is not None and o != me and n > skip
            if o is None: taken[c] = me
            if hit: out.append((x, y, u, v, w, w)); break
            w2 = w * slim; out.append((x, y, u, v, w, w2)); x, y, w = u, v, w2
            if rng.random() < kids:
                f = rng.uniform(.45, .85); g = rng.choice([-1, 1]); todo.append((x, y, a + g * rng.uniform(.6, 1.15), w * np.sqrt(1 - f * f) * 1.05, 4)); a -= g * rng.uniform(.1, .35); w *= f ** .5
    return np.array(out, np.float32)


@njit
def veins(Q, x0, y0, px, W, H):
    "how much of a vessel a pixel sees"
    O = np.zeros((H, W), np.float32)
    for n in range(len(Q)):
        ax, ay, bx, by, w0, w1 = Q[n]; e = w0 + 1.2 * px; dx = bx - ax; dy = by - ay; q = dx * dx + dy * dy + 1e-12
        for j in range(max(0, int((min(ay, by) - e - y0) / px)), min(H, int((max(ay, by) + e - y0) / px) + 2)):
            for i in range(max(0, int((min(ax, bx) - e - x0) / px)), min(W, int((max(ax, bx) + e - x0) / px) + 2)):
                x = x0 + (i + .5) * px; y = y0 + (j + .5) * px; t = min(1., max(0., ((x - ax) * dx + (y - ay) * dy) / q)); d = np.hypot(x - ax - t * dx, y - ay - t * dy); w = w0 + (w1 - w0) * t
                v = min(1., 2 * w / px) * min(1., max(0., (w + .5 * px - d) / (px + .35 * w))) * (.45 + .55 * min(1., w / .014)); O[j, i] = max(O[j, i], v)
    return O


# ------------------------------------------------------------------- each tissue
@njit(parallel=True)
def paint(Lb, Db, Da, Ve, Vb, x0, y0, px, C, S, Sul, Tree, Edge, ID):
    """Lb: what lies at a pixel; Db: how far its border is; Da: how far the air is (inside the airway: how far its rim is).
    Gives pale(+)/dark(-) and the height of the fine relief (cm)"""
    H, W = Lb.shape; M = np.zeros((H, W), np.float32); Z = np.zeros((H, W), np.float32)
    for j in prange(H):
        y = y0 + (j + .5) * px
        for i in range(W):
            x = x0 + (i + .5) * px; l = Lb[j, i]; d = Db[j, i]; a = Da[j, i]; m = 0.; h = 0.
            if l < 0: continue
            slow = fbm(x / 1.3, y / 1.3, 3, 2)
            if l == ID[0] or l == ID[1] or l == ID[2]:                            # tongue, muscle, the neck's muscles
                far = 1. if l == ID[2] else .55
                f1 = along(C, S, x, y, .085, .9, 11); f2 = along(C, S, x, y, .034, .6, 12); f3 = along(C, S, x, y, .20, 1.6, 13); fine = along(C, S, x, y, .014, .25, 14)
                fat = sm(.34, .66, f3 + .35 * slow - (.05 if l == ID[2] else .12)) * sm(.02, .5, f1 + .4) ; line = sm(.10, .0, abs(f1)) * sm(-.2, .3, f3 + slow)
                m = .30 * f2 + .20 * f1 + .16 * fine - .28 * sm(0., -.7, f3) + .72 * fat + .38 * line
                h = .010 * f1 + .0045 * f2 + .0012 * fine + .008 * fat
                if l == ID[0]:                                                    # (paler towards the back of the tongue: its own small muscles and the skin's root)
                    t = sm(.50, .10, a); m = m * (1 - .55 * t) + .42 * t + .30 * t * noise(x / .03, y / .03, 15) + .5 * sm(.10, .06, a)
                e = sm(.03, .0, d); m += .35 * e; h -= .006 * e
            elif l == ID[3]:                                                      # fat: lobules in thin skins, here and there a small vessel
                q = .055 * fbm(x / .16, y / .16, 21, 2); f1, f2, w = cells((x + q) / .105, (y - q) / .085, 22); g1, g2, _ = cells(x / .34 + .3 * q, y / .30, 25)
                wall = sm(.16, .02, f2 - f1); sept = sm(.07, .0, g2 - g1); m = .34 * (w - .45) + .42 * sm(.75, .1, f1) - .62 * wall - .5 * sept + .2 * slow; h = .013 * sm(.8, .0, f1) - .010 * wall - .006 * sept
                if w > .965: m = -1.; h = -.01
            elif l == ID[4]:                                                      # loose tissue: strands, crumbs of fat, small vessels
                f1 = along(C, S, x, y, .07, .7, 31); f2 = along(C, S, x, y, .026, .4, 32); c1, c2, w = cells(x / .075, y / .075, 33); fatty = sm(.05, .45, fbm(x / .42, y / .42, 34, 2) + .15)
                m = .34 * f1 + .24 * f2 + fatty * (.55 * sm(.62, .2, c1) - .15 * sm(.12, .0, c2 - c1)) - .75 * Ve[j, i] + .15 * slow
                h = .008 * f1 + .003 * f2 + .010 * fatty * sm(.7, .1, c1)
            elif l == ID[5]:                                                      # dense bone: thin layers along its face, pinpricks
                f1 = along(C, S, x, y, .020, .5, 41); c1, c2, w = cells(x / .05, y / .05, 42); pit = sm(.20, .10, c1) * (1. if w > .72 else 0.); m = .28 * f1 + .2 * slow - .9 * pit + .30 * sm(.0, .05, d); h = .0016 * f1 - .005 * pit + .010 * sm(.0, .025, d)
            elif l == ID[6]:                                                      # spongy bone: struts round small rooms of marrow
                q = .030 * fbm(x / .11, y / .11, 51, 2); s1 = .115 + .035 * fbm(x / .9, y / .9, 57, 1); f1, f2, w = cells((x + q) / .112, (y + 1.3 * q) / .098, 52); g1, g2, w2 = cells((x - q) / .049, (y + q) / .049, 54)
                strut = max(sm(.30, .10, f2 - f1), .75 * sm(.26, .06, g2 - g1) * sm(.35, .75, w)); strut = max(strut, sm(.05, .0, d)); m = -.62 + 1.50 * strut - .30 * w + .16 * noise(x / .012, y / .012, 55) + .18 * slow; h = .020 * strut + .004 * noise(x / .02, y / .02, 56) * (1 - strut)
            elif l == ID[7]:                                                      # the brain: grey rind, white inside, a dark cleft with its vessels
                s1 = look2(Sul, x, y); w = sm(.27, .36, s1 + .025 * fbm(x / .25, y / .25, 61, 2)); m = .74 * w * (.9 + .1 * noise(x / .05, y / .05, 62)) - .80 * sm(.062, .012, s1) - .16 * sm(.20, .05, s1) + .10 * fbm(x / .12, y / .12, 63, 2) + .10 * slow; h = -.040 * sm(.17, .0, s1) + .004 * noise(x / .08, y / .08, 64)
            elif l == ID[8]:                                                      # the small brain: a tree of white in thin leaves
                t = look2(Tree, x, y); leaf = np.sin(t * 44. + 1.2 * noise(x / .3, y / .3, 71)); w = sm(.060, .022, t); m = .95 * w + (1 - w) * (.30 * leaf - .75 * sm(-.72, -.97, leaf) - .1) + .1 * slow - .8 * sm(.05, .0, d); h = .010 * leaf * (1 - w) - .015 * sm(.05, .0, d)
            elif l == ID[9] or l == ID[10]:                                       # brain stem and cord; the great bridge of white
                f1 = along(C, S, x, y, .05, .9, 81); f2 = along(C, S, x, y, .018, .5, 82); g = fbm(x / .55, y / .55, 83, 2); m = .24 * f1 + .16 * f2 + (.0 if l == ID[10] else -.42 * sm(.10, .5, g)) - .5 * sm(.035, .0, d); h = .004 * f1 + .0015 * f2 - .006 * sm(.05, .0, d)
            elif l == ID[11] or l == ID[12] or l == ID[13]:                       # its water and skins, a gap
                f1 = along(C, S, x, y, .06, .5, 91); m = .30 * f1 - .5 * Ve[j, i] + .4 * sm(.03, .0, d); h = .006 * f1
            elif l == ID[14]:                                                     # gristle: glassy, clouded inside
                m = .35 * fbm(x / .16, y / .16, 101, 3) + .3 * sm(.03, .0, d) ; h = .0012 * fbm(x / .05, y / .05, 102, 2) + .008 * sm(.0, .03, d)
            elif l == ID[15] or l == ID[16] or l == ID[17]:                       # the soft palate, the gum, glands: lobules among strands
                f1 = along(C, S, x, y, .05, .4, 111); f2 = along(C, S, x, y, .018, .25, 112); q = .02 * fbm(x / .07, y / .07, 113, 2); c1, c2, w = cells((x + q) / .062, (y - q) / .055, 114); e1, e2, _ = cells((x + q) / .0165, (y + q) / .0165, 116)
                gl = sm(-.12, .22, fbm(x / .30, y / .24, 115, 2) + (.12 if l != ID[16] else -.25)); ve = Ve[j, i]
                lay = sm(.0130, .0048, a); deep = sm(.080, .115, a)                   # the layers the lawn shows at SITE: cells to 50 um, then loose tissue with its glands, muscle under 1 mm
                gl = gl * (1 - lay) * (1 - .75 * deep) + .12 * deep
                m = (1 - gl) * (.34 * f1 + .28 * f2) + gl * (.55 * sm(.7, .2, c1) - .55 * sm(.14, .0, c2 - c1) + .30 * sm(.6, .1, e1) - .18) - .95 * ve + .70 * lay - .30 * deep + .10 * sm(.24, .10, a)
                h = .005 * f1 + .002 * f2 + gl * (.009 * sm(.7, .0, c1) + .0022 * sm(.7, .0, e1)) - .004 * ve
            elif l == ID[18]:                                                     # teeth
                f1 = along(C, S, x, y, .02, .3, 121); m = .55 * sm(.09, .055, d) * sm(-1.05, -1.35, y) * sm(-2.95, -2.65, y) - .15 + .15 * f1; h = .002 * sm(.0, .06, d)
            elif l == ID[19]:                                                     # a disc: rings of fibres round a soft middle
                f1 = along(C, S, x, y, .035, .5, 131); r = np.sin(d * 85. + 2 * noise(x / .3, y / .3, 132)); m = .30 * f1 + .26 * r * sm(.30, .08, d) + .30 * sm(.12, .30, d); h = .004 * f1 + .004 * r * sm(.3, .08, d)
            elif l == ID[20]:                                                     # the gullet: folded shut
                f1 = along(C, S, x, y, .04, .9, 141); m = .4 * f1 - .9 * sm(.10, .16, d) + .25 * sm(.05, .0, d); h = .007 * f1 - .01 * sm(.1, .16, d)
            elif l == ID[21]:                                                     # skin, cut
                m = .30 * fbm(x / .06, y / .06, 151, 3) + .3 * sm(.02, .06, d); h = .003 * fbm(x / .04, y / .04, 152, 2)
            elif l == ID[22]:                                                     # the lining's cut edge
                m = .30 * fbm(x / .07, y / .07, 161, 3) + .55 * sm(.018, .045, a) - .4 * Ve[j, i]; h = .0035 * fbm(x / .035, y / .035, 163, 2)
            else:                                                                 # the wall as you see it: a wet skin over its vessels; the nostril's own skin with its pores
                q = .35 * fbm(x / 1.1, y / .8, 171, 2); ed = look2(Edge, x, y); ve = Vb[j, i] * (1 - ed) * (1. if l != ID[25] else .55)
                mo = fbm(x / .62, y / .46, 177, 3); c1, c2, w = cells(x / .052, y / .046, 178); pit = sm(.24, .08, c1) * (1. if w > .66 else 0.); fold = along(C, S, x, y, .075, .5, 179)
                m1 = .30 * mo - .40 * ve + .08 * noise(x / .03, y / .03, 180) - .22 * pit + .07 * fold
                h1 = .0060 * mo - .0016 * ve - .0024 * pit + .0030 * fbm(x / .075, y / .06, 181, 3) + .0032 * fold + .0009 * noise(x / .016, y / .016, 182)
                t = sm(-6.55, -7.05, x + .22 * (y - 1.) + .16 * fbm(x / .4, y / .4, 194, 2)) if l != ID[25] else 0.
                if t > 0:
                    c1, c2, w = cells(x / .085, y / .085, 191); pit = sm(.26, .10, c1) * (1. if w > .55 else .25); m1 += t * (.18 * fbm(x / .12, y / .12, 192, 3) - .34 * pit - .8 * m1); h1 += t * (.002 * fbm(x / .05, y / .05, 193, 2) - .0032 * pit - .6 * h1)
                m = m1; h = h1
            M[j, i] = m; Z[j, i] = h
    return M, Z


# ------------------------------------------------------------------ what lies where
def raster(polys, x0, y0, px, W, H):
    out = np.full((H, W), -1, np.int16)
    for n, g in polys:
        for p in (g.geoms if hasattr(g, 'geoms') else [g]):
            q = lambda r: [((x - x0) / px - .5, (y - y0) / px - .5) for x, y in r.coords]; im = Image.new('1', (W, H)); d = ImageDraw.Draw(im); d.polygon(q(p.exterior), fill=1)
            for h in p.interiors: d.polygon(q(h), fill=0)
            out[np.asarray(im)] = K[n]
    return out


def borders(L, px):
    e = np.zeros(L.shape, bool); a = L[1:] != L[:-1]; b = L[:, 1:] != L[:, :-1]; e[1:] |= a; e[:-1] |= a; e[:, 1:] |= b; e[:, :-1] |= b
    return (nd.distance_transform_edt(~e) * px).astype(np.float32)


def grids(work, R, A, sinus):
    "the way the fibres run (as twice their angle), the brain's folds, the small brain's tree"
    from skimage.morphology import skeletonize
    L = raster(R, GX, GY, GS, GW, GH); X, Y = np.meshgrid(GX + (np.arange(GW) + .5) * GS, GY + (np.arange(GH) + .5) * GS); C = np.zeros(L.shape); S = np.zeros(L.shape)
    for k in np.unique(L[L >= 0]):                                 # by itself a fibre runs along its tissue's border
        m = L == k; d = nd.gaussian_filter(nd.distance_transform_edt(m) * GS, 3); gy, gx = np.gradient(d); t = np.arctan2(gx, -gy); g = np.hypot(gx, gy) / GS * m; far = {K['bone']: 3, K['disc']: 9}.get(k, 17)
        c, q = [nd.gaussian_filter(g * f(2 * t), far) for f in (np.cos, np.sin)]; w = np.hypot(c, q) + 1e-9; C[m] = (c / w)[m]; S[m] = (q / w)[m]      # (what both borders agree on: along the middle of a long one, no rings)
    def run(m, t): C[m] = np.cos(2 * t)[m]; S[m] = np.sin(2 * t)[m]
    m = np.isin(L, [K[n] for n in ('soft', 'dura', 'csf', 'gland', 'gum')]); r = np.random.default_rng(8); w = nd.gaussian_filter(r.normal(0, 1, L.shape), 16); w = 1.1 * w / w.std(); t = .5 * np.arctan2(S, C) + w; run(m, t)      # (loose tissue: every way, in swathes)
    m = L == K['tong']; t = np.arctan2(Y + 4.05, X + 4.75); bend = np.clip((X + 4.6) / 5.0, 0, 1) * .35; run(m, t - bend * np.sin(2 * t))                                    # the tongue's fan, from the chin
    skin = D.skin(); P = np.array(skin.exterior.segmentize(.05).coords); from scipy.spatial import cKDTree
    m = L == K['nape']; d, i = cKDTree(P).query(np.stack([X[m], Y[m]], 1)); T = np.gradient(nd.gaussian_filter1d(P, 14, axis=0), axis=0); t = np.zeros(L.shape); t[m] = np.arctan2(T[i, 1], T[i, 0]) + .10; run(m, t)
    hollow = raster([('mucosa', A)] + [('sinus', s) for s in sinus], GX, GY, GS, GW, GH) >= 0
    run(hollow, .10 * np.sin(X * 1.3) - .12 * (X + 4) * (np.abs(X + 4) < 3) * .3)
    C, S = [nd.gaussian_filter(q, 1.6) for q in (C, S)]
    # the folds: a pattern that finds its own width, led by the great clefts of the inner face
    br = L == K['brain']; im = Image.new('L', (GW, GH)); dr = ImageDraw.Draw(im); at = lambda p: [((x - GX) / GS, (y - GY) / GS) for x, y in D.curve(p, .05)]
    for c in ([(-2.35, 7.3), (-3.0, 8.6), (-2.7, 10.4), (-1.0, 11.75), (1.4, 12.15), (3.8, 11.8), (5.6, 11.4), (6.6, 12.6), (6.9, 14.6)], [(5.6, 11.4), (7.0, 10.6), (7.45, 9.4)], [(9.9, 13.3), (8.7, 11.2), (7.5, 9.3), (6.95, 8.4)], [(7.5, 9.0), (8.6, 8.9), (9.8, 8.4), (11.0, 8.6)], [(4.6, 15.3), (4.4, 13.9), (4.75, 12.9)], [(-4.9, 10.4), (-3.9, 10.1), (-3.5, 9.0)], [(-5.0, 7.6), (-3.9, 7.7), (-3.1, 7.2)], [(1.0, 15.0), (.7, 13.8), (1.1, 13.1)]):
        dr.line(at(c), fill=255, width=5)
    lead = nd.gaussian_filter(np.asarray(im) / 255., 3) * 3; r = np.random.default_rng(12); u = nd.gaussian_filter(r.normal(0, 1, L.shape), 6); u = u / u.std(); wide = nd.gaussian_filter(br.astype(float), 11)
    for _ in range(70):
        u = np.where(br, u, 0); a = nd.gaussian_filter(u, 6.2); b = nd.gaussian_filter(u, 13.); u = np.tanh(3.4 * (a - b) / .32 + .12 - 2.6 * lead)
    sk = skeletonize((u < -.05) & br); lab, n = nd.label(sk, np.ones((3, 3))); big = np.bincount(lab.ravel()) > 16; sk &= big[lab]; out = nd.distance_transform_edt(br) * GS; Sul = np.minimum(nd.distance_transform_edt(~sk) * GS, out + .02); Sul = nd.gaussian_filter(Sul, 1.0)
    # the tree
    ce = L == K['cereb']; im = Image.new('L', (GW, GH)); dr = ImageDraw.Draw(im); root = np.array([4.95, 4.55]); cy, cx = [q[ce] for q in (Y, X)]; r = np.random.default_rng(4)
    ed = np.stack(np.nonzero(ce & ~nd.binary_erosion(ce, iterations=9)), 1); ea = np.arctan2(GY + ed[:, 0] * GS - root[1], GX + ed[:, 1] * GS - root[0])
    def limb(p, q, w):
        c = .5 * (p + q) + r.normal(0, .10, 2) * np.hypot(*(q - p)); s = D.curve([tuple(p), tuple(c), tuple(q)], .05); dr.line([((x - GX) / GS, (y - GY) / GS) for x, y in s], fill=255, width=max(1, int(w))); return s
    for t in np.linspace(-1.95, 1.75, 9) + r.normal(0, .06, 9):
        e = ed[np.argmin(np.abs(ea - t))]; tip = np.array([GX + e[1] * GS, GY + e[0] * GS]); tip = root + (tip - root) * .95; s = limb(root, tip, 3)
        for f in np.linspace(.25, .92, 9):
            for sg in (-1, 1):
                p = s[int(f * (len(s) - 1))]; g = tip - root; g = g / np.hypot(*g); a = sg * r.uniform(.7, 1.0); q = p + np.array([g[0] * np.cos(a) - g[1] * np.sin(a), g[0] * np.sin(a) + g[1] * np.cos(a)]) * r.uniform(.35, .62) * (1.15 - .5 * f); limb(p, q, 1)
    Tree = nd.gaussian_filter(nd.distance_transform_edt(~((np.asarray(im) > 0) & ce)) * GS, .8)
    # the vessels, and where one part of the wall stands before another (a vessel fades there: it does not cross over)
    r = np.random.default_rng(21); sol = raster([(n, g) for n, g in R if n in ('soft', 'palate', 'gum', 'dura', 'gland', 'csf', 'gap')], GX, GY, GS, GW, GH) >= 0; hol = hollow
    def within(m): return lambda x, y: 0 <= (i := int((x - GX) / GS)) < GW and 0 <= (j := int((y - GY) / GS)) < GH and bool(m[j, i])
    P = np.array(A.exterior.segmentize(.05).coords); T = np.gradient(P, axis=0); a = np.arctan2(T[:, 0], -T[:, 1]); at = np.arange(0, len(P), 21) + r.integers(0, 14, len(range(0, len(P), 21))); at = at[at < len(P)]; seeds = []
    for k in at:
        for sg in (0, np.pi):
            x, y = P[k] + .06 * np.array([np.cos(a[k] + sg), np.sin(a[k] + sg)])
            if within(hol)(x, y): seeds.append((x, y, a[k] + sg + r.normal(0, .35), r.uniform(.010, .024)))
    lots = np.argwhere(hol)[::1]; pick = lots[r.integers(0, len(lots), 150)]; seeds += [(GX + i * GS, GY + j * GS, r.normal(0, .5) + np.pi * r.integers(0, 2), r.uniform(.006, .011)) for j, i in pick]
    inner = sprout(r, seeds, within(hol)); lots = np.argwhere(sol); pick = lots[r.integers(0, len(lots), 420)]
    outer = sprout(r, [(GX + i * GS, GY + j * GS, .5 * np.arctan2(S[j, i], C[j, i]) + np.pi * r.integers(0, 2), r.uniform(.006, .020)) for j, i in pick], within(sol), wander=.10); print('  vessels: %d + %d pieces' % (len(inner), len(outer)))
    f = np.load(os.path.join(work, 'front.npz')); jump = nd.gaussian_gradient_magnitude(f['depth'], 1.0) / (f['x'][1] - f['x'][0]); e = nd.gaussian_filter(np.clip((nd.grey_dilation(jump, size=3) - 2.2) / 2.5, 0, 1), .8)
    Edge = nd.map_coordinates(e, [(X - f['x'][0]) / (f['x'][1] - f['x'][0]), (Y - f['y'][0]) / (f['y'][1] - f['y'][0])], order=1, mode='constant'); Edge = nd.grey_dilation(Edge, size=3)
    return [q.astype(np.float32) for q in (C, S, Sul, Tree, Edge)] + [np.concatenate([inner, outer])]


STAND = {'bone': .022, 'spongy': .006, 'teeth': .034, 'cart': .022, 'fat': .012, 'disc': .010, 'skin': .008, 'csf': -.03, 'gap': -.03, 'dura': -.012, 'pulp': .0, 'gullet': -.004, 'white': .010}      # how proud of the cut a tissue stands (cm): its edge catches the light
def stand(L, px):
    h = np.array([STAND.get(k, 0.) for k in KEYS])[np.maximum(L, 0)]; return nd.gaussian_filter(h, max(.75, .013 / px)) * 1.


def pictures(work):
    t0 = time.time(); R, A, sinus, _ = D.regions(work); C, S, Sul, Tree, Edge, Q = grids(work, R, A, sinus); print('  directions, folds %.0f s' % (time.time() - t0))
    from shapely.geometry import Polygon
    vest = A.intersection(Polygon([(-9.5, 3.2), (-6.85, 2.75), (-6.52, 1.6), (-6.50, .7), (-6.70, .05), (-6.75, -1), (-9.5, -1)])); ring = A.buffer(.072).difference(A)
    ID = np.array([K[n] for n in ('tong', 'musc', 'nape', 'fat', 'soft', 'bone', 'spongy', 'brain', 'cereb', 'stem', 'white', 'csf', 'dura', 'gap', 'cart', 'palate', 'gum', 'gland', 'teeth', 'disc', 'gullet', 'skin', 'lining', 'mucosa', 'vestibule', 'sinus')]); out = {}
    for name, (x0, y0, w, h, W, H) in PICS.items():
        px = w / W; L = raster(R + [('lining', ring), ('mucosa', A), ('vestibule', vest)] + [('sinus', s) for s in sinus], x0, y0, px, W, H); air = np.isin(L, [K['mucosa'], K['vestibule'], K['sinus']])
        # how far the air is: from a wider picture, so that the nearest of it may lie outside this one
        pad = int(.8 / px); La = raster([('mucosa', A)], x0 - pad * px, y0 - pad * px, px, W + 2 * pad, H + 2 * pad) >= 0; cut = (slice(pad, -pad), slice(pad, -pad)); Da = np.where(air, nd.distance_transform_edt(La)[cut], nd.distance_transform_edt(~La)[cut]) * px
        V = veins(Q, x0, y0, px, W, H); m, z = paint(L, borders(L, px), Da.astype(np.float32), V, nd.gaussian_filter(V, max(.8, .016 / px)) * 1.5, x0, y0, px, C, S, Sul, Tree, Edge, ID); z = z + stand(L, px); gy, gx = np.gradient(z, px); e = lambda v: np.clip(np.round(255 * v), 0, 255).astype(np.uint8)
        k = .5; out[name] = np.dstack([e(.5 + .5 * np.clip(m, -1, 1)), e(.5 + .5 * np.clip(gx / k, -1, 1)), e(.5 + .5 * np.clip(gy / k, -1, 1))]); out[name][L < 0] = 128
        print('  %s %d x %d, %.0f s; slopes to %.2f' % (name, W, H, time.time() - t0, np.quantile(np.hypot(gx, gy), .99)))
        if name == 'nose' or name == 'whole': show(L, out[name], os.path.join(work, 'paint-%s.png' % name))
        else: show(L, out[name], os.path.join(work, 'paint-%s.png' % name))
    return out


WALL = {'lining': ('#d98f86', '#efc3b0', '#a8504c', .34, .46), 'mucosa': ('#c4706a', '#e6a79a', '#8a2f35', .34, .50), 'vestibule': ('#c08a74', '#d9ab93', '#7c4a3c', .50, .30), 'sinus': ('#c99a86', '#e8cdb8', '#9c5a50', .34, .55), 'hair': ('#33211a', '#5a4032', '#1c110d', .42, .30)}
def look(k): return D.LOOK.get(k) or WALL[k]


def show(L, P, path):
    "the picture as it will be coloured, lit from the upper left"
    rgb = lambda h: np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]) ** 2.2; T = np.array([[rgb(look(k)[c]) for c in range(3)] for k in KEYS]); m = P[:, :, :1] / 127.5 - 1; l = np.maximum(L, 0); c = T[l, 0]; c = np.where(m > 0, c + (T[l, 1] - c) * m, c + (T[l, 2] - c) * -m)
    gx, gy = [(P[:, :, i] / 127.5 - 1) * .5 for i in (1, 2)]; n = np.dstack([-gx, -gy, np.ones_like(gx)]); n /= np.linalg.norm(n, axis=2)[:, :, None]; k = np.array([-.62, .66, .58]) / np.linalg.norm([-.62, .66, .58]); v = np.maximum(n @ k, 0)[:, :, None] * 1.25 + .28
    c = np.where((L < 0)[:, :, None], .01, c * v); Image.fromarray((np.clip(c, 0, 1) ** (1 / 2.2) * 255).astype(np.uint8)[::-1]).save(path)


if __name__ == '__main__': np.savez(os.path.join(sys.argv[1], 'pics.npz'), **pictures(sys.argv[1]))
