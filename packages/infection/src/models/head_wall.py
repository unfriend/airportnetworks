# The far half of the airway behind the cut (z < 0), as one smooth field and the skin of it: the hollow, its outline in
# the plane from head_draw.py and its depth out to the side wall from the widths below; the three shelves, each a bent
# leaf of balls of changing thickness (thin where it hangs on the wall, a thick roll along its free edge); the cushion
# round the mouth of the ear's tube, the folds, the tonsils, the larynx. Sculpted by us after the anatomy books: sizes
# and places in src/notes/head.md. Everything is joined smoothly, so nothing has an edge that a body has not.
#   build(work) writes wall.npz (vertices, normals, triangles, what each belongs to; two levels) and front.npz (seen from the seat)
import os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
import scipy.ndimage as nd
from scipy.interpolate import PchipInterpolator, CubicSpline, RBFInterpolator
from scipy.spatial import cKDTree
import shapely
from shapely.geometry import Polygon
import head_draw as D

CELL = .04
LO, HI = np.array([-9.0, -19.0, -2.72]), np.array([3.6, 7.5, 0.0])
WHAT = ['wall', 'inferior', 'middle', 'superior', 'tube', 'fold', 'tonsil', 'larynx']

# how far the side wall lies behind the cut: x, y, depth (cm). The nose is narrow at the top and widest over its floor
WIDE = [(-9, .6, .5), (-8, 1.2, .60), (-7.6, .8, .66), (-7.2, .4, .72), (-7.3, 1.6, .66), (-6.9, 2.3, .62), (-6.65, .6, .84), (-6.55, 1.8, .82), (-6.0, .1, 1.12), (-6.0, 1.5, 1.10), (-5.8, 3.2, .74), (-5.2, 4.3, .40), (-3.4, 4.0, .60), (-4.6, 3.8, .62),
        (-4.5, -.4, 1.45), (-4.5, .8, 1.5), (-4.5, 1.6, 1.46), (-4.3, 3.0, 1.12), (-4.0, 4.4, .38), (-3, -.4, 1.5), (-3, 1, 1.55), (-3, 2, 1.5), (-3, 3, 1.25), (-2.9, 4.3, .42), (-2.2, 0, 1.48), (-2.2, 2, 1.45), (-2.2, 3.3, 1.1), (-2.2, 4.2, .66),
        (-1.2, -.2, 1.42), (-1.2, 1.5, 1.42), (-1.3, 2.7, 1.1), (0, .2, 1.58), (0, 1.3, 1.62), (0, 2.5, 1.2), (1, .4, 1.66), (1.2, 1.5, 1.6), (1.6, 2.0, 1.1), (2, .5, 1.4), (2.1, -1, 1.5),
        (1, -2, 1.75), (1, -3.3, 1.78), (1.6, -4.5, 1.65), (.2, -2.2, 1.7), (-3, -1.5, 2.4), (-5.6, -2.2, 2.2), (.9, -5.4, 1.15), (1.05, -6.2, .72), (1.1, -6.8, .66), (1.2, -7.4, .80), (1.6, -9, .84), (2.2, -12, .84), (3.0, -15.6, .84), (3.9, -19, .84), (2.05, -6.4, 1.5)]


def smin(a, b, k):
    h = np.clip(.5 + .5 * (b - a) / k, 0, 1)
    return b + (a - b) * h - k * h * (1 - h)


def table(x, cols):
    "smooth functions of x through a table's columns"
    return [PchipInterpolator(x, c) for c in cols]


def leaf(xs, yA, yC, zB, rr, deep, nu=170, nv=46, lean=0.):
    """a shelf: at each x a section that leaves the wall at yA, comes out to zB and ends in a roll whose underside is at yC.
    Returns balls (x, y, z, radius) on its middle sheet"""
    f = table(xs, (yA, yC, zB, rr)); out = []
    for x in np.linspace(xs[0], xs[-1], nu):
        a, c, b, r = [float(g(x)) for g in f]; h = a - c; w = -deep(x, .5 * (a + c)) - .05; q = lambda t: w + (b - w) * t
        P = np.array([(a + .24, q(-.12), .10), (a + .05, q(.34), .13), (a - .20 * h, q(.74), .16 if r > .16 else r), (c + .50 * h, q(.97), .5 * r + .10), (c + r, b, r), (c + r + .03, b - 1.0 * r, .80 * r), (c + 1.5 * r + .05, b - 1.75 * r, .52 * r)])
        P[:, 2] = np.minimum(P[:, 2], max(r, .07) if r < .12 else 9)
        t = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(P[:, :2], axis=0).T))]); s = PchipInterpolator(t, P)(np.linspace(0, t[-1], nv)); s = nd.gaussian_filter1d(s, 2.2, axis=0, mode='nearest')
        out.append(np.column_stack([np.full(nv, x) + lean * (s[:, 0] - c), s]))
    return np.concatenate(out)


def rope(pts, step=.03):
    "balls along a curve"
    P = np.array(pts, float); t = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P[:, :3], axis=0), axis=1))])
    return PchipInterpolator(t, P)(np.linspace(0, t[-1], int(t[-1] / step) + 2))


def balls(Q, G, reach):
    "the distance from grid points to a set of balls, only where it is under reach"
    lo, hi = Q[:, :3].min(0) - reach - .3, Q[:, :3].max(0) + reach + .3; ax = [np.nonzero((g >= a) & (g <= b))[0] for g, a, b in zip(G, lo, hi)]
    s = tuple(slice(a[0], a[-1] + 1) for a in ax); M = np.stack(np.meshgrid(*[g[k] for g, k in zip(G, s)], indexing='ij'), -1).reshape(-1, 3)
    d, i = cKDTree(Q[:, :3]).query(M, k=10, workers=3, distance_upper_bound=reach + .3)
    i = np.minimum(i, len(Q) - 1); v = np.min(np.where(np.isfinite(d), d - Q[i, 3], 9), 1)
    return s, v.reshape([a.stop - a.start for a in s]).astype(np.float32)


def noise3(P, cell, seed):
    "smooth noise of a size in cm at points, -1 to 1"
    n = np.random.default_rng(seed).random((40, 40, 40)); q = (P / cell) % 39
    return np.clip(5.2 * nd.map_coordinates(n, q.T, order=2, mode='wrap', prefilter=False) - 2.6, -1, 1)


def build(work):
    t0 = time.time(); R, A, sinus, S = D.regions(work)
    G = [np.arange(LO[k], HI[k] + CELL / 2, CELL) for k in range(3)]; G[2] = G[2] - G[2][-1]; X, Y = np.meshgrid(G[0], G[1], indexing='ij'); XY = np.stack([X.ravel(), Y.ravel()], 1)
    W = np.array(WIDE); f = RBFInterpolator(W[:, :2], W[:, 2], kernel='thin_plate_spline', smoothing=.02)
    H = np.clip(f(XY).reshape(X.shape), .38, 2.45); H = nd.gaussian_filter(H, 3)
    deep = lambda x, y: float(H[min(len(G[0]) - 1, max(0, int((x - LO[0]) / CELL))), min(len(G[1]) - 1, max(0, int((y - LO[1]) / CELL)))])
    def flat(poly):                                                # signed distance in the plane, minus inside
        r = np.vstack([np.array(r.segmentize(.008).coords) for r in [poly.exterior] + list(poly.interiors)]); d = cKDTree(r).query(XY, workers=3)[0]
        return np.where(shapely.contains_xy(poly, XY[:, 0], XY[:, 1]), -d, d).reshape(X.shape)
    a, b = np.array([-8.46, 1.14]), np.array([-7.38, .06]); nn = np.array([-(b - a)[1], (b - a)[0]]); nn /= np.linalg.norm(nn); nn *= 1 if nn @ [1, 1] > 0 else -1
    beyond = np.minimum(-((XY - a) @ nn), 1.15 - np.hypot(*(XY - .5 * (a + b)).T)).reshape(X.shape)                    # (out through the nostril: its rim is rounded, what lies on the plane is cut off)
    d2 = flat(A.union(Polygon([a, b, b - nn, a - nn])).buffer(.012)); z = G[2][None, None, :].astype(np.float32)
    def hollow(d2, H, R):
        qx = (d2 + R)[:, :, None]; qz = -z - H[:, :, None] + R[:, :, None]
        return (np.hypot(np.maximum(qx, 0), np.maximum(qz, 0)) + np.minimum(np.maximum(qx, qz), 0) - R[:, :, None]).astype(np.float32)
    F = -hollow(d2, H, np.minimum(.62, .72 * H))                   # minus in the flesh
    Id = np.zeros(F.shape, np.uint8)
    def add(Q, k, what, up=None):
        nonlocal F; s, v = balls(Q, G, .55); k = np.broadcast_to(np.float32(k) if up is None else up(s), v.shape)
        Id[s] = np.where(v < F[s], WHAT.index(what), Id[s]); F[s] = smin(F[s], v, k)
    def egg(c, r, k, what=None, dig=False, tilt=0.):
        nonlocal F; c, r = np.array(c), np.array(r); s = tuple(slice(max(0, int((c[i] - 1.8 * r.max() - LO[i]) / CELL)), int((c[i] + 1.8 * r.max() - LO[i]) / CELL)) for i in range(3))
        p = list(np.meshgrid(*[g[a] - q for g, a, q in zip(G, s, c)], indexing='ij')); a, b = np.cos(tilt), np.sin(tilt); p[0], p[1] = a * p[0] + b * p[1], -b * p[0] + a * p[1]
        n = np.sqrt(sum((q / w) ** 2 for q, w in zip(p, r))) + 1e-6; g = np.sqrt(sum((q / w ** 2) ** 2 for q, w in zip(p, r))) + 1e-6; v = (n * (n - 1) / g).astype(np.float32)
        if dig: F[s] = -smin(-F[s], v, k); return
        Id[s] = np.where(v < F[s], WHAT.index(what), Id[s]); F[s] = smin(F[s], v, k)
    # ---- the three shelves: the join above is wide and soft, the hollow under the roll is narrow
    inf = dict(xs=[-6.25, -5.85, -5.3, -4.6, -3.6, -2.7, -1.95, -1.45, -1.18], yA=[.66, .98, 1.20, 1.28, 1.20, 1.06, .90, .72, .56], yC=[.34, .08, -.09, -.17, -.18, -.13, -.03, .10, .26], zB=[-1.12, -.92, -.72, -.62, -.60, -.62, -.68, -.80, -.98], rr=[.08, .15, .21, .25, .27, .27, .25, .20, .13])
    mid = dict(xs=[-5.02, -4.78, -4.4, -3.9, -3.4, -2.9, -2.3, -1.8, -1.45], yA=[3.35, 4.05, 4.45, 4.60, 4.30, 3.10, 2.50, 2.16, 1.92], yC=[2.42, 1.78, 1.46, 1.33, 1.27, 1.22, 1.17, 1.18, 1.34], zB=[-.78, -.58, -.49, -.47, -.48, -.53, -.61, -.75, -.98], rr=[.13, .20, .24, .25, .23, .20, .18, .15, .09])
    sup = dict(xs=[-3.35, -3.0, -2.6, -2.2, -1.9, -1.72], yA=[4.2, 4.3, 4.2, 3.9, 3.5, 3.2], yC=[3.42, 3.10, 2.90, 2.74, 2.66, 2.70], zB=[-.72, -.60, -.54, -.58, -.70, -.88], rr=[.05, .10, .13, .13, .10, .06])
    def above(tab, wide, tight):
        a, c = table(tab['xs'], (tab['yA'], tab['yC']))
        def k(s):
            x = np.clip(G[0][s[0]], tab['xs'][0], tab['xs'][-1]); t = np.clip((G[1][s[1]][None, :] - c(x)[:, None] - .25) / np.maximum(.25, a(x) - c(x) - .3)[:, None], 0, 1)
            return (tight + (wide - tight) * t * t * (3 - 2 * t))[:, :, None].astype(np.float32)
        return k
    add(leaf(deep=deep, **sup), 0, 'superior', above(sup, .20, .045)); add(leaf(deep=deep, **mid), 0, 'middle', above(mid, .30, .05)); add(leaf(deep=deep, **inf), 0, 'inferior', above(inf, .38, .06))
    print('  shelves %.0f s' % (time.time() - t0))
    # ---- the ridge at the back of the nose, the edge of the nostril's skin, the mouth of the ear's tube with its cushion
    add(rope([(-6.92, 2.4, -.72, .04), (-6.62, 1.5, -.86, .07), (-6.55, .7, -.92, .08), (-6.75, .1, -.9, .05)]), .26, 'wall')
    add(rope([(-.98, 2.3, -1.42, .05), (-.94, 1.4, -1.52, .09), (-.92, .5, -1.52, .09), (-.90, -.1, -1.46, .05)]), .34, 'fold')
    egg((1.32, 1.20, -1.74), (.30, .85, .34), .5, dig=True, tilt=-.10)
    add(rope([(-.46, .98, -1.78, .08), (-.36, 1.36, -1.72, .16), (-.08, 1.66, -1.66, .26), (.30, 1.62, -1.60, .34), (.60, 1.28, -1.58, .38), (.70, .84, -1.62, .35), (.68, .36, -1.68, .27), (.64, -.2, -1.70, .19), (.68, -.95, -1.74, .13), (.80, -1.8, -1.76, .07)]), .36, 'tube')
    egg((.04, .46, -1.80), (.40, .20, .24), .32, 'tube', tilt=.25); egg((.08, 1.00, -1.72), (.23, .42, .55), .20, dig=True, tilt=-.42)
    # ---- the arches at the back of the mouth with the tonsil between them, the throat's folds, the larynx, the windpipe's rings
    add(rope([(-.25, -1.30, -.95, .08), (.02, -1.75, -1.45, .11), (.06, -2.4, -1.72, .10), (-.05, -3.0, -1.85, .06)]), .22, 'fold')
    add(rope([(1.25, -1.45, -.70, .08), (1.25, -1.95, -1.25, .12), (1.36, -2.8, -1.66, .11), (1.50, -4.0, -1.74, .07)]), .22, 'fold')
    egg((.66, -2.35, -1.80), (.36, .62, .30), .12, 'tonsil', tilt=-.1)
    add(rope([(.98, -3.55, -.35, .07), (1.12, -4.2, -.85, .09), (1.32, -4.95, -.88, .10), (1.46, -5.45, -.42, .12)]), .16, 'larynx')
    add(rope([(.72, -6.24, -.36, .08), (1.05, -6.22, -.56, .10), (1.38, -6.12, -.40, .08)]), .12, 'larynx'); add(rope([(.78, -6.68, -.16, .05), (1.10, -6.66, -.44, .07), (1.42, -6.62, -.22, .05)]), .07, 'larynx')
    # ---- small unevenness everywhere, wrinkles on the lowest shelf's rear end, the ridged cushion on the throat's roof, the rings
    near = np.abs(F) < .16; P = np.argwhere(near) * CELL + LO; n = len(P); x, y, zz = P.T; e = np.zeros(n); i = Id[near]
    sm = lambda a, b, v: np.clip((v - a) / (b - a), 0, 1) ** 2 * (3 - 2 * np.clip((v - a) / (b - a), 0, 1))
    calm = 1 - np.exp(-((x / .5) ** 2 + (y / .35) ** 2) ** 2)      # (round SITE the palate is a plane)
    e += .030 * noise3(P, .95, 1) + .012 * noise3(P, .38, 2)
    w = (i == 1) * sm(-3.0, -1.75, x); q = P * [.55, 1, 1]; u = np.minimum(np.abs(noise3(q + .12 * noise3(P, .5, 9)[:, None], .42, 3)) * 2.6, 1); u = u * np.minimum(np.abs(noise3(q, .27, 4)) * 2.2 + .35, 1); e += w * (.105 * np.sqrt(u) - .065)
    w = (i == 1) * (1 - sm(-3.0, -1.75, x)) * sm(.55, -.1, y); e += w * .022 * noise3(P * [.5, 1, 1], .26, 5)
    w = sm(-.1, .5, x) * sm(1.35, 1.75, y + .25 * (x - 1.2)) * sm(3.2, 2.9, y) * (x < 2.3); u = x + .35 * y + .10 * noise3(P, .6, 6); e += w * (.085 * (np.abs(np.sin(u * 5.6)) ** .6 - .6) + .045 * noise3(P, .24, 7))
    w = (i == 6); e += w * .035 * (np.abs(noise3(P, .17, 8)) * 2 - 1)
    w = sm(-7.4, -8.2, y); t = -y / np.cos(.24); e += w * .035 * np.maximum(np.cos((t - 7.9) / .5 * 2 * np.pi), -.4)
    e = nd.gaussian_filter(np.where(near, 0, 0).astype(np.float32), 1)[near] + e * calm
    F[near] -= e.astype(np.float32) * sm(0, -.12, zz).astype(np.float32)
    # the two sinuses, hollows of their own
    for s, h in zip(sinus, (.75, 1.15)):
        k = flat(s.buffer(.012)); q = -hollow(k, np.full_like(H, h) + .10 * nd.gaussian_filter(np.random.default_rng(3).normal(0, 9, H.shape), 9), np.full_like(H, .5)); F = np.maximum(F, q)
    F = -smin(-F, -np.repeat(beyond[:, :, None], F.shape[2], 2).astype(np.float32), .16)
    print('  field %s %.0f s' % (F.shape, time.time() - t0)); F = nd.gaussian_filter(F, (.7, .7, 0))
    from skimage import measure
    v, t, _, _ = measure.marching_cubes(np.pad(F, ((1, 1), (1, 1), (0, 0)), constant_values=-1), 0); v = v - [1, 1, 0]
    g = np.stack([nd.map_coordinates(q, v.T, order=1, mode='nearest') for q in np.gradient(nd.gaussian_filter(F, .6))], 1); g /= np.linalg.norm(g, axis=1)[:, None] + 1e-9   # out of the flesh
    e = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]); t = t if (e * g[t[:, 0]]).sum() > 0 else t[:, ::-1]
    v = v * CELL + LO; v[:, 2] = np.minimum(v[:, 2], 0)
    import trimesh, meshoptimizer as mo
    m = trimesh.Trimesh(v, t, process=True); m = trimesh.Trimesh(m.vertices, m.faces[np.abs(m.triangles.reshape(-1, 9)[:, [2, 5, 8]]).max(1) > 1e-6], process=False)
    c = m.triangles_center; near = np.hypot(c[:, 0] - .5 * (a + b)[0], c[:, 1] - .5 * (a + b)[1]) < 1.45; cut = m.submesh([np.nonzero(near)[0]], append=True).slice_plane([*(a + nn * .012), 0], [*nn, 0]); rest = m.submesh([np.nonzero(~near)[0]], append=True)
    m = trimesh.util.concatenate([cut, rest]); m.merge_vertices(digits_vertex=5); parts = [p for p in m.split(only_watertight=False) if p.area > .8]; m = trimesh.util.concatenate(parts)
    print('  skin: %d triangles, %.0f cm2, %.0f s' % (len(m.faces), m.area, time.time() - t0)); out = {}
    def fewer(P, Q, tris, hold):
        q = np.zeros_like(Q); n = mo.simplify(q, Q, P, target_index_count=3 * tris, target_error=.03, options=mo.SIMPLIFY_LOCK_BORDER if hold else 0); return q[:n].copy()
    P, Q = np.asarray(m.vertices, np.float32).copy(), np.asarray(m.faces, np.uint32).ravel().copy(); q = fewer(P, Q, int(os.environ.get('HEAD_TRIS', 47000)), True); o = np.zeros_like(q); mo.optimize_vertex_cache(o, q, vertex_count=len(P))
    k = o[np.sort(np.unique(o, return_index=True)[1])]; r = np.zeros(len(P), np.uint32); r[k] = np.arange(len(k)); p, q = P[k].copy(), r[o]; far = fewer(p, q, 20000, True)      # (the plain one uses the same points)
    c = ((p - LO) / CELL).T; g = np.stack([nd.map_coordinates(s, c, order=1, mode='nearest') for s in np.gradient(nd.gaussian_filter(F, .6))], 1); g /= np.linalg.norm(g, axis=1)[:, None] + 1e-9
    out = dict(v0=p.astype(float), n0=g, t0=q.reshape(-1, 3), id0=nd.map_coordinates(Id, c, order=0, mode='nearest'), t1=far.reshape(-1, 3), v1=p.astype(float), n1=g); print('  wall: %d points, %d triangles, plain %d' % (len(p), len(q) // 3, len(far) // 3))
    np.savez(os.path.join(work, 'wall.npz'), **out)
    # as the seat sees it: how deep, what, and how open the way is (for the pictures and the air)
    inside = F > 0; hit = np.argmax(~inside[:, :, ::-1], axis=2); hit = np.where(inside.all(2), F.shape[2] - 1, hit); depth = -G[2][::-1][hit]; depth[~inside[:, :, -1]] = 0
    k = F.shape[2] - 1 - hit; ii, jj = np.indices(k.shape); np.savez(os.path.join(work, 'front.npz'), x=G[0], y=G[1], depth=depth, what=Id[ii, jj, k], open=(inside.sum(2) * CELL), H=H, d2=d2)
    print('  %.0f s in all' % (time.time() - t0))


if __name__ == '__main__': build(sys.argv[1])
