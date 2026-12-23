# The spinal cord, one of its motor neurons, the nerve and the muscle bed of "The living muscle" (set `cord`): every mesh and picture, offline.
# Then models/cord.mjs packs them into data/cord.bin. What is measured and what is drawn: notes/cord.md.
#   python -m venv v && v/bin/pip install numpy scipy scikit-image trimesh embreex numba fast_simplification pillow
#   CORD_SRC=<folder with 3d-vh-m-spinal-cord.glb> CORD_OUT=<a scratch folder> v/bin/python packages/muscle/src/models/cord.py [stage ..]      (no stage: all, about 6 minutes)
# 3d-vh-m-spinal-cord.glb: Human Reference Atlas, spinal cord, male, v1.1 (Browne, Schlehlein; HuBMAP), CC BY 4.0, https://purl.humanatlas.io/ref-organ/spinal-cord-male
#
# Two sets of lengths. S, the slice: as it stands at the neck (13.4 mm = 0.52), x to the body's front, y up out of the cut, z to its right side, (0, 0, 0) the middle of the
# cut. W, the way: the muscle and the nerve as they stand at the end of the way (cord_run 1), in the set's own lengths; the slice is KZ times larger there than in S.
import os, sys, json
import numpy as np
from numba import njit, prange
from scipy.spatial import cKDTree, Delaunay
from scipy import ndimage as ndi
from PIL import Image, ImageDraw
SRC, OUT = os.environ.get('CORD_SRC', '.'), os.environ.get('CORD_OUT', 'cord-out'); os.makedirs(OUT, exist_ok=True)
MM = 0.52 / 13.4                       # a millimetre of the cord in S
KZ = 27.6                              # S to W
KEY = np.array([-.62, .66, .58]); KEY /= np.linalg.norm(KEY)
# the slice in the world: turned so that its front looks along J.front (right and towards you), and tipped a little towards you
TILT = 15.0
def rot(axis, deg):
    a = np.radians(deg); c, s = np.cos(a), np.sin(a); x, y, z = np.asarray(axis, float) / np.linalg.norm(axis)
    return np.array([[c + x * x * (1 - c), x * y * (1 - c) - z * s, x * z * (1 - c) + y * s], [y * x * (1 - c) + z * s, c + y * y * (1 - c), y * z * (1 - c) - x * s], [z * x * (1 - c) - y * s, z * y * (1 - c) + x * s, c + z * z * (1 - c)]])
RS = rot([1, 0, 0], TILT) @ rot([0, 1, 0], -30.0)      # S to the world: a turn (columns: where x, y, z go)
s01 = lambda x: (lambda t: t * t * (3 - 2 * t))(np.clip(x, 0, 1))
def ss(a, b, x): return s01((x - a) / (b - a))
def unit(v): v = np.asarray(v, float); return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-12)
def save(name, a): np.save(os.path.join(OUT, name + '.npy'), a)
def load(name): return np.load(os.path.join(OUT, name + '.npy'), allow_pickle=False)
def rng(k): return np.random.default_rng(7001 + k)

_memo = {}
def once(f):
    def g():
        if f.__name__ not in _memo: _memo[f.__name__] = f()
        return _memo[f.__name__]
    return g

# ------------------------------------------------------------------ noise --
@njit(cache=True)
def _h(i, j, k, s):
    h = (i * 374761393 + j * 668265263 + k * 1442695041 + s * 974711) & 0xffffffff
    h = ((h ^ (h >> 13)) * 1274126177) & 0xffffffff; h = ((h ^ (h >> 16)) * 1911520717) & 0xffffffff
    return ((h ^ (h >> 15)) & 0xffffff) / 16777216.0
@njit(parallel=True, cache=True)
def _vn(P, s, per):
    n = P.shape[0]; o = np.empty(n)
    for a in prange(n):
        x, y, z = P[a, 0], P[a, 1], P[a, 2]; i, j, k = int(np.floor(x)), int(np.floor(y)), int(np.floor(z)); u, v, w = x - i, y - j, z - k
        u = u * u * u * (u * (u * 6 - 15) + 10); v = v * v * v * (v * (v * 6 - 15) + 10); w = w * w * w * (w * (w * 6 - 15) + 10); t = 0.0
        for di in range(2):
            for dj in range(2):
                for dk in range(2):
                    I, J, K = i + di, j + dj, k + dk
                    if per > 0: I %= per; J %= per
                    t += _h(I, J, K, s) * (u if di else 1 - u) * (v if dj else 1 - v) * (w if dk else 1 - w)
        o[a] = t
    return o
def noise(P, s=0, per=0):
    P = np.asarray(P, float); sh = P.shape[:-1]; Q = P.reshape(-1, P.shape[-1])
    if Q.shape[1] == 2: Q = np.c_[Q, np.zeros(len(Q))]
    return _vn(np.ascontiguousarray(Q), s, per).reshape(sh)
def fbm(P, s=0, n=4, per=0, g=.5):
    P = np.asarray(P, float); v = 0; a = 1.0; w = 0
    for i in range(n): v = v + a * noise(P * 2 ** i, s + 17 * i, per * 2 ** i); w += a; a *= g
    return v / w

# ------------------------------------------------------------------ curves --
def cr(P, n, closed=False):                                     # a smooth line through points, n places on it, evenly spaced
    P = np.asarray(P, float); m = len(P); k = 24
    if closed: Q = np.r_[P[-1:], P, P[:2]]; segs = m
    else: Q = np.r_[2 * P[:1] - P[1:2], P, 2 * P[-1:] - P[-2:-1]]; segs = m - 1
    t = np.linspace(0, 1, k, endpoint=False)[:, None]; o = []
    for i in range(segs):
        a, b, c, d = Q[i], Q[i + 1], Q[i + 2], Q[i + 3]
        o.append(.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t ** 2 + (3 * b - a - 3 * c + d) * t ** 3))
    o = np.concatenate(o + [Q[segs + 1][None]]); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(o, axis=0), axis=1))]
    u = np.linspace(0, L[-1], n, endpoint=not closed); return np.stack([np.interp(u, L, o[:, i]) for i in range(o.shape[1])], 1)
@njit(parallel=True, cache=True)
def _sd(P, A, B):
    n = P.shape[0]; m = A.shape[0]; o = np.empty(n)
    for i in prange(n):
        x, y = P[i, 0], P[i, 1]; best = 1e18; inside = False
        for j in range(m):
            ax, ay, bx, by = A[j, 0], A[j, 1], B[j, 0], B[j, 1]; dx, dy = bx - ax, by - ay; t = ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy + 1e-30); t = min(1.0, max(0.0, t)); ex, ey = x - ax - t * dx, y - ay - t * dy; e = ex * ex + ey * ey
            if e < best: best = e
            if (ay > y) != (by > y) and x < (bx - ax) * (y - ay) / (by - ay) + ax: inside = not inside
        o[i] = np.sqrt(best) * (1 if inside else -1)
    return o
def sd(P, poly):                                                # how far inside a closed outline (negative: outside)
    P = np.asarray(P, float); return _sd(np.ascontiguousarray(P.reshape(-1, 2)), np.ascontiguousarray(poly), np.ascontiguousarray(np.roll(poly, -1, 0))).reshape(P.shape[:-1])

class Near:                                                     # the same, looked up on a grid (single places, large pictures)
    def __init__(self, poly, step=.0008, pad=.03):
        lo, hi = poly.min(0) - pad, poly.max(0) + pad; n = np.ceil((hi - lo) / step).astype(int) + 1; X, Y = np.meshgrid(lo[0] + step * np.arange(n[0]), lo[1] + step * np.arange(n[1]), indexing='ij'); self.d, self.lo, self.step = sd(np.stack([X, Y], -1), poly), lo, step
    def __call__(self, P): P = np.asarray(P, float); q = (P - self.lo) / self.step; return ndi.map_coordinates(self.d, q.reshape(-1, 2).T, order=1, mode='nearest').reshape(P.shape[:-1])
@once
def din(): return Near(cord_shape())
@once
def gin(): return Near(grey_shape())

# ------------------------------------------------------------------ the outline of the cord, from the atlas --
def atlas():
    import trimesh
    s = trimesh.load(os.path.join(SRC, '3d-vh-m-spinal-cord.glb')); m = trimesh.util.concatenate([g for k, g in s.geometry.items() if 'cervical' in k]); m.merge_vertices(); m.apply_scale(1000)
    big = lambda o, n: max(m.section(plane_origin=o, plane_normal=n).discrete, key=len)
    C = np.array([big([0, y, 0], [0, 1, 0]).mean(0) for y in (700, 676)]); ax = unit(C[1] - C[0])
    c = big(C[0] + (C[1] - C[0]) * (700 - 686) / 24, ax); e1 = unit(np.cross(ax, [0, 0, 1])); e2 = np.cross(e1, ax); p = np.c_[c @ e2, c @ e1]     # (x to the front, z to a side)
    p = p - p.mean(0); p = cr(p[:-1], 720, True)
    # upright: the groove of the front in the middle. The groove is the place that lies furthest in, seen from the front
    f = p[p[:, 0] > 0]; q = f[np.abs(f[:, 1]) < 3.5]; g = q[np.argmin(q[:, 0])]
    b = p[np.argmin(np.abs(np.arctan2(p[:, 1] - 0, -p[:, 0])))]; best = None
    for a in np.radians(np.arange(-30, 30, .5)):
        R = np.array([[np.cos(a), -np.sin(a)], [np.sin(a), np.cos(a)]]); r = (p - g) @ R.T; mir = r * [1, -1]; d = cKDTree(r).query(mir)[0].mean()
        if best is None or d < best[0]: best = (d, a, r)
    return best[2], np.degrees(best[1]), best[0]
def outline():
    p, a, d = atlas(); w = np.ptp(p[:, 1]); h = np.ptp(p[:, 0]); print(f'atlas: {w:.2f} mm wide, {h:.2f} deep, turned by {a:.1f} degrees, {d:.2f} mm from its own mirror image')
    # as wide as it is; front to back 8.3 mm as in people of about C5 to C6 (the atlas has it rounder); half of its lopsidedness kept
    ang = np.linspace(-np.pi, np.pi, 1441)[:-1]; c = np.array([(p[:, 0].min() + p[:, 0].max()) / 2, 0]); q = p - c; th = np.arctan2(q[:, 1], q[:, 0]); r = np.hypot(q[:, 0], q[:, 1]); o = np.argsort(th); R = np.interp(ang, th[o], r[o], period=2 * np.pi)
    R = .75 * R + .25 * R[::-1][np.r_[len(R) - 1, np.arange(len(R) - 1)]]; R = ndi.gaussian_filter1d(R, 9, mode='wrap')
    x, z = R * np.cos(ang) * 8.3 / h, R * np.sin(ang) * 13.4 / w
    return np.c_[x, z] * MM
@once
def cord_shape():
    P = outline(); x, z = P[:, 0].copy(), P[:, 1].copy(); a = np.arctan2(z, x)
    # the back's three shallow furrows, the grooves where the roots enter and leave, small unevenness
    for z0, w, d in ((0.0, .006, .0075), (.052, .006, .0032), (-.049, .006, .0030), (.128, .009, .0048), (-.130, .009, .0048)): x += np.where(x < 0, d * np.exp(-((z - z0) / w) ** 2), 0)
    for z0, w, d in ((.112, .010, .0022), (-.115, .010, .0022)): x -= np.where(x > 0, d * np.exp(-((z - z0) / w) ** 2), 0)
    k = 1 + .010 * (noise(np.c_[np.cos(a) * 3.1, np.sin(a) * 3.1], 3) - .5) + .006 * (noise(np.c_[np.cos(a) * 9, np.sin(a) * 9], 4) - .5); x *= k; z *= k
    # the deep groove of the front: open at its mouth, then a slit to the white bridge
    o = np.c_[x, z]; front = np.interp(0, z[x > 0][np.argsort(z[x > 0])], x[x > 0][np.argsort(z[x > 0])]); lip = o[(x > 0) & (np.abs(z) < .020)]; keep = ~((x > 0) & (np.abs(z) < .020)); o = o[keep]
    # (the outline runs with the angle from -180 to 180: over the front from z < 0 to z > 0)
    t = np.linspace(0, 1, 46); depth = front - XG; half = .0019 + .0145 * np.exp(-t * 9) + .0026 * np.exp(-((t - .55) / .25) ** 2) + .0014 * np.exp(-((t - 1) / .06) ** 2); mid = .0035 * np.sin(t * 5 + .4) * t
    xs = front * (1 - t) + XG * t + .004 * np.exp(-t * 30); i = np.searchsorted(np.arctan2(o[:, 1], o[:, 0]), 0)
    slit = np.r_[np.c_[xs, mid - half], np.c_[xs, mid + half][::-1]]; end = np.array([[XG - .0022, mid[-1]]]); slit = np.r_[slit[:46], end, slit[46:]]
    o = cr(np.r_[o[:i], slit, o[i:]], 1500, True); f = ndi.gaussian_filter1d(o, 7, axis=0, mode='wrap'); w = ss(.018, .034, np.abs(o[:, 1])) + (o[:, 0] < .02); return cr(o + (f - o) * np.clip(w, 0, 1)[:, None], 4200, True)
XG = .034                              # how far the front groove goes in: to here (S, x)
# the grey matter of the lower neck, one half: (across, from the middle to the side; from back to front), after sections of C5 and C6: a broad front horn that reaches out to the side
GREY = [(0, .548), (.12, .550), (.205, .540), (.262, .495), (.292, .415), (.318, .335), (.356, .262), (.408, .190), (.458, .148), (.492, .172), (.480, .262), (.452, .355), (.424, .430), (.415, .490), (.442, .530), (.505, .570), (.575, .618), (.645, .665), (.672, .715), (.632, .770), (.552, .812), (.470, .850), (.395, .876), (.305, .870), (.232, .838), (.182, .790), (.160, .728), (.170, .662), (.182, .618), (.140, .596), (0, .588)]
def uv2s(u, v, side=1): return np.stack([-.158 + .322 * np.asarray(v, float), side * .262 * np.asarray(u, float)], -1)
@once
def grey_shape():
    g = np.array(GREY); r = uv2s(g[:, 0], g[:, 1], 1); l = uv2s(g[:, 0] * .985 + .004 * np.sin(g[:, 1] * 9), g[:, 1] + .006 * np.cos(g[:, 0] * 11), -1)
    return cr(np.r_[r, l[::-1][1:-1]], 900, True)
CELL = np.array([*uv2s(.485, .742)])                             # the cell that fires, in the side group of the front horn, on the right (x, z)

# ------------------------------------------------------------------ the picture of the cut --
PX, PZ, NX, NZ = (-.172, .176), (-.276, .276), 1290, 2048          # (rows x, columns z)
def grid():
    x = PX[0] + (np.arange(NX) + .5) / NX * (PX[1] - PX[0]); z = PZ[0] + (np.arange(NZ) + .5) / NZ * (PZ[1] - PZ[0]); X, Z = np.meshgrid(x, z, indexing='ij'); return X, Z
def draw(lines, k=1, dots=()):                                   # lines in S: (points, width in S, strength); as a picture 0 to 1, soft-edged
    im = Image.new('F', (NZ * 2, NX * 2), 0.0); d = ImageDraw.Draw(im); sx, sz = 2 * NX / (PX[1] - PX[0]), 2 * NZ / (PZ[1] - PZ[0])
    for p, w, v in lines:
        q = np.asarray(p); a = [((b - PZ[0]) * sz, (c - PX[0]) * sx) for c, b in q]
        if np.ndim(w): [d.line(a[i:i + 2], fill=float(v if not np.ndim(v) else v[i]), width=max(1, int(round(w[i] * sz)))) for i in range(len(a) - 1)]
        else: d.line(a, fill=float(v), width=max(1, int(round(w * sz))), joint='curve')
    for (c, b), r, v in dots: d.ellipse([(b - PZ[0] - r) * sz, (c - PX[0] - r) * sx, (b - PZ[0] + r) * sz, (c - PX[0] + r) * sx], fill=float(v))
    return np.asarray(im.resize((NZ, NX), Image.BOX), float)
def star(c, r, R, seed=0, n=7, reach=3.2, turn=None):            # a small painted neuron: lines and a body
    L = []; a0 = R.uniform(0, 6.28) if turn is None else turn
    for i in range(n):
        a = a0 + i * 2 * np.pi / n + R.normal(0, .22); l = r * reach * R.uniform(.6, 1.3); p = [np.array(c) + r * .5 * np.array([np.cos(a), np.sin(a)])]; w = [r * .55]
        for k in range(6): a += R.normal(0, .24); p.append(p[-1] + l / 6 * np.array([np.cos(a), np.sin(a)])); w.append(r * .55 * (1 - (k + 1) / 6.6) ** 1.3)
        L.append((np.array(p), w, .95))
        if R.random() < .7: j = R.integers(2, 4); b = a + R.choice([-1, 1]) * .8; L.append((np.array([p[j], p[j] + l * .25 * np.array([np.cos(b), np.sin(b)]), p[j] + l * .5 * np.array([np.cos(b + .2), np.sin(b + .2)])]), [w[j] * .7, w[j] * .4], .8))
    return L
POOLS = [((.225, .765), (.030, .040), 6), ((.395, .830), (.050, .018), 5), ((.53, .760), (.040, .026), 9), ((.565, .685), (.036, .024), 7), ((.32, .790), (.03, .03), 2)]     # the groups of big cells: middle, front, side front, side back, the breathing muscle's between
def pool_cells():
    R = rng(1); o = []; G = grey_shape()
    for side in (1, -1):
        for (u, v), (su, sv), n in POOLS:
            k = 0
            for _ in range(4000):
                p = uv2s(u + R.normal(0, su), v + R.normal(0, sv), side); r = .0035 * R.uniform(.55, 1.12)
                if gin()(p[None])[0] < r * 1.6 or any(np.hypot(*(p - q)) < 2.1 * (r + s) for q, s in o): continue
                if side > 0 and np.hypot(*(p - CELL)) < .0125: continue
                o.append((p, r)); k += 1
                if k == n: break
    return o
def exit_place():                                                # where our fibre leaves the cord, on the outline
    o = cord_shape(); q = o[(o[:, 0] > 0) & (np.abs(o[:, 1] - (CELL[1] - .004)) < .004)]; return q[np.argmax(q[:, 0])]
def face():
    X, Z = grid(); P = np.stack([X, Z], -1); O, G = cord_shape(), grey_shape(); save('outline', O); save('grey', G)
    W = P + .0035 * (np.stack([noise(P * 60, 11), noise(P * 60, 12)], -1) - .5) + .0016 * (np.stack([noise(P * 210, 13), noise(P * 210, 14)], -1) - .5)
    do, dg = din()(P), gin()(W); u = np.abs(Z) / .262; v = (X + .158) / .322
    # the net-like seam at the side of the neck of the horn: grey and white in strands
    seam = np.exp(-((u - .50) / .075) ** 2 - ((v - .475) / .085) ** 2); lace = fbm(np.stack([X * 240 + Z * 60, Z * 90], -1), 21, 3)
    g = ss(-.0016, .0020, dg + seam * (.030 * (lace - .47)) + .0012 * (fbm(P * 330, 22, 3) - .5))
    gel = np.exp(-((u - .435) / .07) ** 2 - ((v - .235) / .075) ** 2) * g; tip = ss(.30, .15, v) * ss(.33, .43, u) * ss(.56, .47, u)
    # white matter: warm ivory, a little uneven; the back columns a shade warmer; near the skin rosier
    n1, n2, n3 = fbm(P * 22, 31, 4), fbm(P * 90, 32, 3), fbm(P * 420, 33, 3)
    oi = cKDTree(O).query(P.reshape(-1, 2), workers=2)[1].reshape(NX, NZ); arc = np.r_[0, np.cumsum(np.hypot(*np.diff(O, axis=0).T))][oi]; arc = ndi.gaussian_filter(arc, 2.5); ray = (fbm(np.stack([arc * 150 + 1.5 * n2, do * 26], -1), 41, 4) - .5) * np.exp(-np.maximum(do, 0) / .055); w = np.array([.905, .845, .740]) * (1 + .07 * (n1 - .5) + .04 * (n2 - .5) + .08 * (n3 - .5) + .16 * ray)[..., None]; back = ss(.60, .48, v) * ss(.40, .28, u); w *= 1 - back[..., None] * np.array([.008, .024, .050])
    y = np.array([.680, .560, .520]) * (1 + .16 * (n1 - .5) + .12 * (n2 - .5) + .12 * (n3 - .5))[..., None]; y = y * (1 - gel[..., None]) + np.array([.775, .665, .630]) * gel[..., None]
    # the horns' middle is redder (more vessels), its edge paler (more wrapped fibres)
    core = ss(.002, .016, dg); y *= 1 + (core[..., None] - .5) * np.array([.015, -.10, -.10])
    c = w * (1 - g[..., None]) + y * g[..., None]
    # Lissauer's zone, between the back horn's tip and the skin
    c = c * (1 - .5 * (tip * (1 - g))[..., None]) + np.array([.80, .70, .635]) * .5 * (tip * (1 - g))[..., None]
    # partitions from the skin inwards; the middle septum and the two beside it; lines of root fibres through the front; fibres that cross in the bridge
    R = rng(2); L = []; N = len(O)
    for i in range(300):
        k = R.integers(N); a, b = O[k], O[(k + 3) % N]; t = b - a; n = np.array([-t[1], t[0]]) / (np.hypot(*t) + 1e-9)
        if din()((a + n * .004)[None])[0] < 0: n = -n
        if a[0] > XG - .01 and abs(a[1]) < .012: continue
        l = R.gamma(2.2, .011); p = [a - n * .002]; h = np.arctan2(n[1], n[0])
        for j in range(9): h += R.normal(0, .10); p.append(p[-1] + l / 9 * np.array([np.cos(h), np.sin(h)]))
        L.append((np.array(p), np.linspace(.0011, .0003, 9) * R.uniform(.5, 1.2), np.linspace(.75, .10, 9) * R.uniform(.5, 1)))
    for z0, zz, v1 in ((0, .001, .545), (.052, .020, .47), (-.049, -.018, .46)):
        top = O[(O[:, 0] < 0)]; x0 = top[np.argmin(np.abs(top[:, 1] - z0)), 0]; t = np.linspace(0, 1, 26); x1 = uv2s(0, v1)[0]; p = np.c_[x0 + (x1 - x0) * t, z0 + (zz - z0) * t ** 2 + .0016 * np.sin(t * 13 + z0 * 90)]; L.append((p, np.linspace(.0019, .0006, 25), np.linspace(1, .5, 25)))
    sept = ndi.gaussian_filter(draw(L), .8) * (1 - .7 * g)
    c = c * (1 - .55 * sept[..., None]) + np.array([.70, .47, .40]) * .55 * sept[..., None]
    L = []; ex = exit_place()
    for side in (1, -1):
        for i in range(46):
            u0 = R.uniform(.19, .60); a = uv2s(u0, .80 + .03 * np.sin(u0 * 9) + R.uniform(-.05, .02), side); z1 = side * (.262 * (.30 + .30 * (u0 - .19) / .41) + R.normal(0, .010)); o = O[(O[:, 0] > 0)]; b = o[np.argmin(np.abs(o[:, 1] - z1))]
            t = np.linspace(0, 1, 16)[:, None]; m = (a + b) / 2 + [0, side * R.uniform(.002, .012)]; p = (1 - t) ** 2 * a + 2 * t * (1 - t) * m + t * t * b; L.append((p, R.uniform(.0006, .0016), R.uniform(.35, 1)))
    root = ndi.gaussian_filter(draw(L), .8) * (1 - .55 * ss(.0, .012, dg)); c = c * (1 - .45 * root[..., None]) + np.array([.985, .945, .860]) * .45 * root[..., None]
    L = []
    for i in range(60): x0 = uv2s(0, R.uniform(.552, .590))[0]; z0 = R.uniform(.02, .05); t = np.linspace(-1, 1, 20); L.append((np.c_[x0 + .010 * t * t * R.uniform(-1, 1) + .001 * np.sin(t * 5 + i), z0 * t + R.normal(0, .004)], .0004, R.uniform(.3, 1)))
    cross = ndi.gaussian_filter(draw(L), .6); c = c * (1 - .4 * cross[..., None]) + np.array([.93, .86, .76]) * .4 * cross[..., None]
    # felt in the horns: fine bundles that run in all directions
    L = []; bx = np.array([uv2s(0, .16)[0], uv2s(0, .88)[0]])
    for i in range(2600):
        p0 = np.array([R.uniform(*bx), R.choice([-1, 1]) * R.uniform(.02, .17)])
        if gin()(p0[None])[0] < .0005: continue
        h = R.uniform(0, 6.28); p = [p0]
        for j in range(6): h += R.normal(0, .3); p.append(p[-1] + .0021 * np.array([np.cos(h), np.sin(h)]))
        L.append((np.array(p), .00035, R.uniform(.2, .9)))
    felt = draw(L) * g; c = c * (1 - .22 * felt[..., None]) + np.array([.90, .78, .70]) * .22 * felt[..., None]
    # vessels: cut ones as dots, a few that run in the plane; the two that enter the horns from the front groove
    L, D = [], []
    for side in (1, -1):
        a = np.array([XG - .001, side * .001]); p = np.array([a, a + [-.006, side * .012], a + [.004, side * .034], a + [.018, side * .062], a + [.022, side * .092]]); q = cr(p + R.normal(0, .0012, p.shape), 40); L.append((q, np.linspace(.0021, .0008, 39), .95))
        for j in (12, 20, 27, 33): h = R.uniform(-2, 2); L.append((cr(np.array([q[j], q[j] + .008 * np.array([np.cos(h), np.sin(h)]), q[j] + .019 * np.array([np.cos(h + .5), np.sin(h + .5)])]), 14), np.linspace(.0010, .0004, 13), .8))
    for i in range(1500):
        p = np.array([R.uniform(*PX), R.uniform(*PZ)]); q, e = din()(p[None])[0], gin()(p[None])[0]
        if q < .003 or (e < 0 and R.random() < .72): continue
        r = R.gamma(3, .00022); D.append((p, min(r, .0019), R.uniform(.55, 1)))
        if R.random() < .18: h = R.uniform(0, 6.28); L.append((cr(np.array([p, p + .005 * np.array([np.cos(h), np.sin(h)]), p + .011 * np.array([np.cos(h + .7), np.sin(h + .7)])]), 12), .0005, .5))
    red = ndi.gaussian_filter(draw(L, dots=D), .7); c = c * (1 - .80 * red[..., None]) + np.array([.55, .155, .130]) * .80 * red[..., None]
    # the central canal, almost closed, with its rim of cells
    e = np.hypot((X - uv2s(0, .567)[0]) / .0030, Z / .0052); c = c * (1 - .6 * np.exp(-((e - 1) / .35) ** 2))[..., None] + np.array([.62, .45, .43]) * (.6 * np.exp(-((e - 1) / .35) ** 2))[..., None]; c *= (1 - .85 * ss(1.0, .7, e))[..., None]
    # the big cells, in their groups; smaller ones between them and in the back horn
    L, D, H = [], [], []
    for p, r in pool_cells(): L += star(p, r, R, reach=3.4); D.append((p, r, 1)); H.append((p + R.normal(0, r * .12, 2), r * .40, 1))
    big = ndi.gaussian_filter(np.maximum(draw(L), draw([], dots=D)), .55); nuc = ndi.gaussian_filter(draw([], dots=H), .6)
    c = c * (1 - .80 * big[..., None]) + np.array([.900, .745, .610]) * .80 * big[..., None]; c = c * (1 - .5 * nuc[..., None]) + np.array([.66, .43, .36]) * .5 * nuc[..., None]
    L, D = [], []
    for i in range(1500):
        p = np.array([R.uniform(*bx), R.uniform(-.17, .17)])
        if gin()(p[None])[0] < .002 or np.hypot(*(p - CELL)) < .010: continue
        r = R.uniform(.0006, .0013); D.append((p, r, R.uniform(.4, .9)));
        if r > .001: L += star(p, r, R, n=4, reach=4)
    small = ndi.gaussian_filter(np.maximum(draw(L), draw([], dots=D)), .5); c = c * (1 - .45 * small[..., None]) + np.array([.90, .73, .60]) * .45 * small[..., None]
    # relief: the white swells a little over the grey as it does in a fresh cut, falls off to the skin; partitions and vessels lie in furrows. Lit once from the studio's key
    h = -.0022 * ss(-.004, .006, dg) - .0040 * np.exp(-np.maximum(do, 0) / .0035) - .0006 * sept + .00022 * root + .00035 * big + .0016 * (n1 - .5) + .0005 * (n2 - .5) + .00016 * (n3 - .5) + .00012 * felt - .0002 * red + .0007 * ray * (1 - g)
    px = (PX[1] - PX[0]) / NX; gx, gz = np.gradient(ndi.gaussian_filter(h, .8), px); K = RS.T @ KEY; n = np.stack([-gx, np.ones_like(gx), -gz], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True); lit = (n @ K) / K[1]
    c *= np.clip(1 + .62 * (lit - 1), .45, 1.35)[..., None]; c *= (.80 + .20 * ss(0, .010, do))[..., None]
    # what lies outside the outline takes the colour of the nearest place inside it (the picture is read a little past the edge)
    i = ndi.distance_transform_edt(do < .0006, return_distances=False, return_indices=True); c = c[i[0], i[1]]; g = g[i[0], i[1]]
    c = np.clip(c, 0, 1); save('height', h.astype('f4')); Image.fromarray(np.dstack([(255 * c + .5).astype('u1'), (255 * np.clip(g, 0, 1) + .5).astype('u1')]), 'RGBA').save(os.path.join(OUT, 'cut.png'))
    print('cut', c.shape, 'mean', c[do > 0].mean(0).round(3))

# ------------------------------------------------------------------ the two fine pictures laid over it: wrapped fibres cut across, and the felt between the cells --
TN = 1024                              # points; each covers TILE of the slice, over and over
TILE = .030
def tiles():
    R = rng(3); per = 1.0; n = 780; r = np.clip(R.lognormal(np.log(.0128), .50, n), .0045, .034); r *= np.sqrt(.66 / (np.pi * (r ** 2).sum())); p = R.random((n, 2)); o = np.argsort(-r); r = r[o]
    for it in range(260):                                          # pushed apart until they lie side by side
        t = cKDTree(p % 1, boxsize=1.0); a = t.query_pairs(2.1 * r.max(), output_type='ndarray'); d = p[a[:, 0]] - p[a[:, 1]]; d -= np.round(d); l = np.linalg.norm(d, axis=1) + 1e-9; w = np.maximum(0, 1.10 * (r[a[:, 0]] + r[a[:, 1]]) - l); m = d / l[:, None] * (w * .45)[:, None]; k = r[a[:, 1]] / (r[a[:, 0]] + r[a[:, 1]]); np.add.at(p, a[:, 0], m * k[:, None] * 2); np.add.at(p, a[:, 1], -m * (1 - k)[:, None] * 2)
    p %= 1; q = (np.stack(np.meshgrid(np.arange(TN), np.arange(TN), indexing='ij'), -1) + .5) / TN; q = q + .0130 * (np.stack([noise(q * 34, 51, 34), noise(q * 34, 52, 34)], -1) - .5); t = cKDTree(p, boxsize=1.0); D, I = t.query((q % 1).reshape(-1, 2), k=8, workers=2); s = D - r[I]; b = np.argmin(s, 1); a = np.arange(len(b)); e = (s[a, b] / r[I[a, b]]).reshape(TN, TN); s1 = s[a, b].reshape(TN, TN); rr = r[I[a, b]].reshape(TN, TN); id = I[a, b].reshape(TN, TN)
    th = np.clip(.0022 + .20 * rr, 0, .0072); c1 = ss(.0009, -.0009, s1); c2 = ss(.0008, -.0008, s1 + th); band = c1 - c2; mid = -s1 / th
    lum = .30 + .10 * (fbm(q * 40, 53, 3, 40) - .5); tone = R.uniform(.9, 1.1, n)[id]; lum = lum * (1 - c1) + band * (.74 + .10 * np.sin(np.clip(mid, 0, 1) * np.pi)) * tone + c2 * (.47 + .16 * (fbm(q * 90, 54, 2, 90) - .5)) * R.uniform(.80, 1.18, n)[id]
    h = band * .5 * np.sin(np.clip(mid, 0, 1) * np.pi) * .006 + c1 * .003 - .003 * c2; K = RS.T @ KEY; gx = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * TN / 2; gz = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * TN / 2; lum *= np.clip(1 - .85 * (gx * K[0] + gz * K[2]), .6, 1.4)
    def level(l, spread): f = ndi.gaussian_filter(l, TN / 14, mode='wrap'); l = l / f; return np.clip(.5 * (1 + (l - 1) * spread), 0, 1)
    W = level(lum, 1.0)
    # the felt: fine processes in all directions, thin wrapped fibres in little flocks, the nuclei of the small cells
    S = 2; im = Image.new('F', (TN * S, TN * S), .40); d = ImageDraw.Draw(im)
    def line(pt, w, v):
        for ox in (-1, 0, 1):
            for oy in (-1, 0, 1):
                if (pt[:, 0] + ox).max() < 0 or (pt[:, 0] + ox).min() > 1 or (pt[:, 1] + oy).max() < 0 or (pt[:, 1] + oy).min() > 1: continue
                d.line([((b + oy) * TN * S, (a + ox) * TN * S) for a, b in pt], fill=float(v), width=max(1, int(round(w * TN * S))), joint='curve')
    flow = lambda x: 6.28 * noise(np.array([[x[0] * 5, x[1] * 5]]), 55, 5)[0] * 1.6
    for i in range(5200):
        x = R.random(2); h = flow(x) + R.normal(0, .9) + (np.pi if R.random() < .5 else 0); pt = [x]; k = R.integers(5, 16)
        for j in range(k): h += R.normal(0, .22); pt.append(pt[-1] + .008 * np.array([np.cos(h), np.sin(h)]))
        w = R.gamma(2.2, .0011); line(np.array(pt), max(w, .0007), R.uniform(.26, .66) if w < .004 else R.uniform(.44, .60))
    a = np.asarray(im.resize((TN, TN), Image.BOX), float); a = ndi.gaussian_filter(a, .6, mode='wrap'); X = np.stack(np.meshgrid(np.arange(TN), np.arange(TN), indexing='ij'), -1) / TN
    for i in range(120):                                           # thin wrapped fibres cut across: small bright rings
        c = R.random(2); e = X - c; e -= np.round(e); q2 = np.hypot(e[..., 0], e[..., 1]); r0 = R.uniform(.003, .0065); a += .24 * np.exp(-((q2 - r0) / .0014) ** 2) - .10 * np.exp(-(q2 / (r0 * .6)) ** 2)
    for i in range(46):                                            # nuclei
        c = R.random(2); e = X - c; e -= np.round(e); g = R.uniform(0, 3.14); u = e[..., 0] * np.cos(g) + e[..., 1] * np.sin(g); v = -e[..., 0] * np.sin(g) + e[..., 1] * np.cos(g); r0 = R.uniform(.009, .015); q2 = np.hypot(u / r0, v / (r0 * R.uniform(.6, .95))); m = ss(1.15, .85, q2); a = a * (1 - .75 * m) + m * .75 * (.27 + .10 * fbm(X * 120, 56 + i, 2, 120)) ; a += .10 * np.exp(-((q2 - 1.1) / .16) ** 2)
    h = ndi.gaussian_filter(a, 1.2, mode='wrap') * .012; gx = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * TN / 2; gz = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * TN / 2; a *= np.clip(1 - .5 * (gx * K[0] + gz * K[2]), .6, 1.4)
    G = level(a, .95)
    for n_, t_ in (('white', W), ('felt', G)): Image.fromarray((255 * t_ + .5).astype('u1'), 'L').save(os.path.join(OUT, n_ + '.png')); print(n_, 'spread', t_.std().round(3))
def striped():                                                  # a muscle fibre's skin: cross stripes in step, fibrils along, for the sides; and its cut end
    n = 512; NS = 8; NF = 34; R = rng(4); q = np.stack(np.meshgrid(np.arange(n), np.arange(n), indexing='ij'), -1) / n          # rows round the fibre, columns along it
    v, u = q[..., 0], q[..., 1]; jog = .045 * (noise(np.stack([v * NF, u * 3], -1), 61, 3 * NF) * 0 + noise(np.stack([v * NF % NF, np.floor(u * 1)], -1), 62, NF) - .5) + .30 * (noise(np.stack([v * 4, u * 2], -1), 63, 4) - .5) * np.sin(np.pi * u) ** 2
    x = (u * NS + jog) % 1; f = np.abs(x - .5) * 2                    # 0: the middle of the dark band; 1: the line in the middle of the light one
    dark = ss(.62, .36, f); z = ss(.90, .975, f); hz = ss(.16, .05, f); fib = v * NF + .25 * (noise(np.stack([v * NF, u * 4], -1), 64, NF * 4) - .5); k = fib - np.floor(fib); seam = ss(.30, .5, np.abs(k - .5))
    l = .60 - .085 * dark - .050 * z + .022 * hz * dark; l *= (1 - .06 * seam) * (1 + .05 * (noise(np.stack([np.floor(fib) % NF, np.zeros_like(u)], -1), 65, NF) - .5) + .12 * (fbm(np.stack([v * 60, u * 9], -1), 66, 3) - .5) * np.sin(np.pi * u))
    l = l / ndi.gaussian_filter(l, n / 6, mode='wrap'); A = np.clip(.5 * l, 0, 1)
    p = R.random((620, 2)); X = q
    for it in range(30): X0 = R.random((30000, 2)); i = cKDTree(p, boxsize=1.0).query(X0)[1]; e = X0 - p[i]; e -= np.round(e); c = np.bincount(i, minlength=620); p = (p + .7 * np.stack([np.bincount(i, e[:, j], 620) for j in (0, 1)], 1) / np.maximum(c, 1)[:, None]) % 1
    X1 = (X + .010 * (np.stack([noise(X * 24, 67, 24), noise(X * 24, 68, 24)], -1) - .5)) % 1; D, I = cKDTree(p, boxsize=1.0).query(X1.reshape(-1, 2), k=2, workers=2); w = ((D[:, 1] - D[:, 0]) * 24).reshape(n, n); id = I[:, 0].reshape(n, n); l = .40 + .22 * ss(.04, .26, w) * R.uniform(.80, 1.15, 620)[id] + .08 * (fbm(X * 90, 69, 2, 90) - .5)
    for i in range(150): c = R.random(2); e = X - c; e -= np.round(e); r0 = R.uniform(.004, .009); l -= .16 * np.exp(-((np.hypot(e[..., 0], e[..., 1]) / r0) ** 2))
    B = np.clip(.5 * l / ndi.gaussian_filter(l, n / 8, mode='wrap'), 0, 1)
    for n_, t_ in (('stripe', A), ('dots', B)): Image.fromarray((255 * t_ + .5).astype('u1'), 'L').save(os.path.join(OUT, n_ + '.png')); print(n_, 'spread', t_.std().round(3))

# ================================================================== meshes ==
# a mesh: p (places), n, f (triangles), c (colour, as it shows: 0 to 1), r (roughness), e (extra columns of its own); meshes are strung together by join
def mesh(p, f, n=None, c=(.8, .8, .8), r=.5, **e):
    p = np.asarray(p, float); m = dict(p=p, f=np.asarray(f, np.int64), c=np.broadcast_to(np.asarray(c, float), (len(p), 3)).copy(), r=np.broadcast_to(np.asarray(r, float), (len(p),)).copy()); m['n'] = normals(m) if n is None else unit(n)
    for k, v in e.items(): m[k] = np.broadcast_to(np.asarray(v, float), (len(p),) + np.shape(v)[1:] if np.ndim(v) else (len(p),)).copy()
    return m
def normals(m):
    p, f = m['p'], m['f']; g = np.cross(p[f[:, 1]] - p[f[:, 0]], p[f[:, 2]] - p[f[:, 0]]); n = np.zeros_like(p)
    for k in range(3): np.add.at(n, f[:, k], g)
    return unit(n)
def join(L):
    o = {}; k = 0; F = []; keys = set().union(*[m.keys() for m in L])
    for m in L: F.append(m['f'] + k); k += len(m['p'])
    for q in keys - {'f'}: o[q] = np.concatenate([m[q] if q in m else np.zeros((len(m['p']),) + next(x[q] for x in L if q in x).shape[1:]) for m in L])
    o['f'] = np.concatenate(F); return o
def frames(P, u0=None):                                          # along a line: its direction, and two directions across that never twist
    P = np.asarray(P, float); T = unit(np.gradient(P, axis=0)); N = np.zeros_like(P); u = np.array([0, 1, 0.]) if u0 is None else np.asarray(u0, float); u = unit(u - T[0] * (u @ T[0])); N[0] = u
    for i in range(1, len(P)): u = u - T[i] * (u @ T[i]); u = unit(u); N[i] = u
    return T, N, np.cross(T, N)
def loft(P, R, k=10, u0=None, shape=None, cap=(0, 0), **kw):      # a tube: radii R (one a row, or rows x k); shape(i, angles) scales it. cap: a rounded end, how long (in radii). Extra: uv = (row's place along, angle)
    P = np.asarray(P, float); n = len(P); T, N, B = frames(P, u0); a = np.arange(k) / k * 2 * np.pi; R = np.asarray(R, float); R = np.broadcast_to(R.reshape(n, -1) if R.ndim else R, (n, k)); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]
    V = P[:, None] + R[..., None] * (np.cos(a)[None, :, None] * N[:, None] + np.sin(a)[None, :, None] * B[:, None]); V = V.reshape(-1, 3); i, j = np.meshgrid(np.arange(n - 1), np.arange(k), indexing='ij'); q, w = i * k + j, i * k + (j + 1) % k
    f = np.concatenate([np.stack([q, w, q + k], -1).reshape(-1, 3), np.stack([w, w + k, q + k], -1).reshape(-1, 3)]); s = np.repeat(L, k); an = np.tile(a / (2 * np.pi), n)
    for end, on in ((0, cap[0]), (1, cap[1])):
        if on:
            b = 0 if end == 0 else (n - 1) * k; tip = P[-1] + T[-1] * R[-1].mean() * on if end else P[0] - T[0] * R[0].mean() * on; t = len(V); V = np.r_[V, tip[None]]; s = np.r_[s, L[-1] if end else 0]; an = np.r_[an, 0]; j = np.arange(k); f = np.r_[f, np.stack([b + j, b + (j + 1) % k, np.full(k, t)], -1) if end else np.stack([b + (j + 1) % k, b + j, np.full(k, t)], -1)]
    m = mesh(V, f, **kw); m['s'] = s; m['an'] = an; return m
def tint(m, f): m['c'] = np.clip(f(m['p'], m['n']), 0, 1); return m
def mott(p, base, amp, freq, s, n=3): return np.asarray(base) * (1 + amp * (fbm(p * freq, s, n) - .5))[..., None]
def moved(m, R=None, t=(0, 0, 0), k=1.0):
    o = dict(m); p = m['p'] * k; n = m['n']
    if R is not None: p, n = p @ R.T, n @ R.T
    o['p'], o['n'] = p + np.asarray(t), n; return o
# soft bodies: cones with round ends, run together, as a field on a grid; taken out as a surface and thinned
@njit(cache=True)
def _splat(F, lo, h, A, B, ra, rb, k):
    for q in range(A.shape[0]):
        a, b, r0, r1, K = A[q], B[q], ra[q], rb[q], k[q]; rm = max(r0, r1) + 2.2 * K + 2 * h; i0 = [max(0, int((min(a[c], b[c]) - rm - lo[c]) / h)) for c in range(3)]; i1 = [min(F.shape[c] - 1, int((max(a[c], b[c]) + rm - lo[c]) / h) + 1) for c in range(3)]
        d0, d1, d2 = b[0] - a[0], b[1] - a[1], b[2] - a[2]; dd = d0 * d0 + d1 * d1 + d2 * d2 + 1e-18
        for i in range(i0[0], i1[0] + 1):
            x = lo[0] + i * h - a[0]
            for j in range(i0[1], i1[1] + 1):
                y = lo[1] + j * h - a[1]
                for l in range(i0[2], i1[2] + 1):
                    z = lo[2] + l * h - a[2]; t = min(1.0, max(0.0, (x * d0 + y * d1 + z * d2) / dd)); u, v, w = x - t * d0, y - t * d1, z - t * d2; d = np.sqrt(u * u + v * v + w * w) - (r0 + (r1 - r0) * t); f = F[i, j, l]; e = max(K - abs(f - d), 0.0) / K; F[i, j, l] = min(f, d) - e * e * K * .25
def soft(bones, h, pad=.03, rough=None):                          # bones: (a, b, ra, rb, k)
    A, B = np.array([b[0] for b in bones], float), np.array([b[1] for b in bones], float); ra, rb, k = (np.array([b[i] for b in bones], float) for i in (2, 3, 4)); rr = max(ra.max(), rb.max()); lo = np.minimum(A.min(0), B.min(0)) - rr - pad; hi = np.maximum(A.max(0), B.max(0)) + rr + pad
    F = np.full(np.ceil((hi - lo) / h).astype(int) + 1, 9.0); _splat(F, lo, h, A, B, ra, rb, k)
    if rough:
        i = np.argwhere(np.abs(F) < 4 * h); F[tuple(i.T)] += rough(lo + i * h)
    return F, lo, h
def skin(F, lo, h, tris=None, **kw):
    from skimage.measure import marching_cubes
    import fast_simplification as fs
    v, f, _, _ = marching_cubes(F, 0.0); f = f[:, ::-1] if _outward(F, v, f) else f
    if tris and len(f) > tris: v, f = fs.simplify(v.astype('f4'), f.astype('i4'), target_count=int(tris), agg=5); v = v.astype(float)
    G = np.stack([ndi.map_coordinates(F, (v + e).T, order=1, mode='nearest') - ndi.map_coordinates(F, (v - e).T, order=1, mode='nearest') for e in np.eye(3) * .9], 1)
    return mesh(lo + v * h, f, G, **kw)
def _outward(F, v, f):
    i = np.arange(0, len(f), max(1, len(f) // 400)); a, b, c = v[f[i, 0]], v[f[i, 1]], v[f[i, 2]]; g = np.cross(b - a, c - a); m = (a + b + c) / 3; e = unit(g); d = ndi.map_coordinates(F, (m + e).T, order=1, mode='nearest') - ndi.map_coordinates(F, (m - e).T, order=1, mode='nearest'); return d.mean() < 0
# the shade: what of the light all round, and of the key, reaches a place (rays; only what stands nearer than `reach` counts, the nearer the more)
def shade(m, others=(), reach=.3, rays=56, key=KEY, spread=.16, lift=2e-3, floor=0.0, back=None):
    from embreex import rtcore_scene as rs
    from embreex.mesh_construction import TriangleMesh
    S = rs.EmbreeScene(); al = [m, *others]
    for q in al: TriangleMesh(S, q['p'][q['f']].astype('f4'))
    R = rng(9); p, n = m['p'], m['n']; N = len(p); ao = np.zeros(N); sun = np.zeros(N); a = np.where(np.abs(n[:, :1]) > .8, [[0., 1, 0]], [[1., 0, 0]]); t = unit(np.cross(n, a)); b = np.cross(n, t); o = (p + n * lift).astype('f4')
    for i in range(rays):
        u = (i + .5) / rays; ph = i * 2.399963 + R.random(N) * 6.283; q = np.sqrt(u); d = t * (q * np.cos(ph))[:, None] + b * (q * np.sin(ph))[:, None] + n * np.sqrt(1 - u); h = S.run(o, d.astype('f4'), query='DISTANCE'); h = np.where(np.isfinite(h) & (h >= 0), h, 1e9); ao += np.where(h < reach, (h / reach) ** .7, 1.0)
    ns = 12
    for i in range(ns): d = unit(np.asarray(key) + spread * R.normal(size=(N, 3))); h = S.run(o, d.astype('f4'), query='DISTANCE'); sun += np.where((h > 1e8) | ~np.isfinite(h) | (h < 0) | (h > 4 * reach), 1.0, 0.0)
    m['ao'] = np.clip(ao / rays, floor, 1); m['sun'] = np.clip(sun / ns, floor, 1); return m
def smooth_attr(m, k, it=1):
    a = m[k]; e = np.concatenate([m['f'][:, [0, 1]], m['f'][:, [1, 2]], m['f'][:, [2, 0]]]); e = np.r_[e, e[:, ::-1]]
    for _ in range(it): s = np.zeros_like(a); c = np.zeros(len(a)); np.add.at(s, e[:, 0], a[e[:, 1]]); np.add.at(c, e[:, 0], 1); a = .5 * a + .5 * s / np.maximum(c, 1)
    m[k] = a
def put(name, m): np.savez(os.path.join(OUT, name + '.npz'), **m); print(f"  {name}: {len(m['f'])} triangles, {len(m['p'])} points")
def get(name): return dict(np.load(os.path.join(OUT, name + '.npz')))

# ================================================================== the way: from the cell to where its fibre branches ==
FORK = np.array([-.36, .50, .20])
def L2W(q): return OW() + np.asarray(q, float) @ RS.T               # the cut's own frame at W's size: (to the front, up out of the cut, to the right side), from the cell
@once
def exitL(): e = exit_place(); return (e[0] - CELL[0]) * KZ, (e[1] - CELL[1]) * KZ
EXIT = np.array([-4.35, 1.95, -.62])                               # where it leaves the cord
@once
def OW(): a, b = exitL(); return EXIT - RS @ np.array([a, -.03, b])
@once
def way():
    a, b = exitL(); inn = np.array([(0, -.030, 0), (.16, -.066, .004), (.34, -.070, .010), (.60, -.030, .012), (a * .5, -.008, -.03), (a * .78, -.014, b * .8), (a, -.030, b), (a + .32, -.075, b + .03)]); out = np.array([(-3.42, 1.55, -.36), (-2.62, 1.18, -.16), (-1.80, .93, .02), (-1.02, .73, .12), FORK])
    P = cr(np.r_[L2W(inn), out], 4001); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; return P, s
def at(s): P, S = way(); return np.stack([np.interp(s, S, P[:, k]) for k in range(3)], -1)
@once
def nodes():                                                       # the bare gaps: the first where the wrapping begins, the last where the fibre forks; no two stretches the same length
    P, S = way(); L = S[-1]; R = rng(20); first = .335; n = int(round((L - first) / .445)); w = np.linspace(.92, 1.08, n) * R.uniform(.88, 1.12, n); return np.r_[first, first + np.cumsum(w) / w.sum() * (L - first)]
def quat(R):
    from scipy.spatial.transform import Rotation; return Rotation.from_matrix(R).as_quat()
@once
def ride():                                                        # how the way goes by: for 161 steps of cord_run the place looked at, its turn, its size
    from scipy.spatial.transform import Rotation, Slerp
    P, S = way(); L = S[-1]; n = 161; r = np.linspace(0, 1, n); T, N, B = frames(P, L2W([0, 1, 0]) - OW())
    sg = sig(r) * L; f = np.clip(ndi.gaussian_filter1d(sg, 3, mode='nearest') + .10 * np.sin(np.pi * r), 0, L); f = f + (sg[0] - f[0]) * (1 - ss(0, .06, r)) + (L - f[-1]) * ss(.94, 1, r); f = np.maximum.accumulate(f)
    az, el = np.radians(18), np.radians(14); right = np.array([np.cos(az), 0, -np.sin(az)]); cam = np.array([np.sin(az) * np.cos(el), np.sin(el), np.cos(az) * np.cos(el)]); up = np.cross(cam, right)
    tg = unit(.96 * right - .16 * up + .20 * cam); nn = unit(.62 * up + .78 * cam); nn = unit(nn - tg * (nn @ tg)); Fm = np.stack([tg, nn, np.cross(tg, nn)], 1); Q = []
    for i in range(n):
        t = np.array([np.interp(f[i], S, T[:, k]) for k in range(3)]); u = np.array([np.interp(f[i], S, N[:, k]) for k in range(3)]); t = unit(t); u = unit(u - t * (t @ u)); M = Fm @ np.stack([t, u, np.cross(t, u)], 1).T; m = Rotation.from_matrix(M); e = float(ss(0, .15, r[i]) * (1 - ss(.80, 1, r[i]))); Q.append((Slerp([0, 1], Rotation.from_quat(np.stack([[0, 0, 0, 1.0], m.as_quat() * np.sign(m.as_quat()[3] + 1e-9)])))(e)).as_quat())
    Q = np.array(Q); Q *= np.sign(Q[:, 3:]); Q = np.stack([ndi.gaussian_filter1d(Q[:, k], 4, mode='nearest') for k in range(4)], 1); Q = Q / np.linalg.norm(Q, axis=1, keepdims=True); w = ss(0, .05, r) * ss(1, .95, r); Q = Q * w[:, None] + np.array([0, 0, 0, 1]) * (1 - w[:, None]); Q /= np.linalg.norm(Q, axis=1, keepdims=True)
    k = np.exp(np.interp(ndi.gaussian_filter1d(r, 1), [0, .16, .34, .72, 1], np.log([K0, .62, .76, .80, 1.0]))); k = np.exp(ndi.gaussian_filter1d(np.log(k), 7, mode='nearest')); k = k + (K0 - k[0]) * (1 - ss(0, .08, r)) + (1 - k[-1]) * ss(.92, 1, r)
    C0 = np.array([-.21, .80, -.34]) + RS @ np.array([CELL[0], 0, CELL[1]]); g = s01(r / .17)[:, None]; K = C0 * (1 - g) + FORK * g
    return dict(f=f, at=at(f), q=Q, k=k, K=K, C0=C0, L=L)
K0 = .58                                                           # how large W stands before us at the cell
def sig(r): r = np.asarray(r, float); e = .06; return np.where(r < e, r * r / (2 * e), np.where(r > 1 - e, 1 - e - (1 - r) ** 2 / (2 * e), r - e / 2)) / (1 - e)
def turned(s, v):                                                  # a direction of the room (the key light), as it lies in W while place s is looked at
    from scipy.spatial.transform import Rotation; R = ride(); i = int(np.argmin(np.abs(R['f'] - s))); return Rotation.from_quat(R['q'][i]).inv().apply(v)
def hollow(a, b):                                                  # the cut's height round the cell and along its fibre (W, up out of the cut)
    a, b = np.asarray(a, float), np.asarray(b, float); q = np.stack([a, b], -1); rho = np.hypot(a, b * 1.04) * (1 + .22 * (noise(q * 2.1 + 5, 71) - .5) + .10 * (noise(q * 6 + 5, 72) - .5)); h = -.178 * (1 - ss(.20, .60, rho))
    P, S = way(); Q = (P - OW()) @ RS; k = Q[:, 0] < exitL()[0] + .1; pa, ph, pb = Q[k, 0], Q[k, 1], Q[k, 2]; o = np.argsort(pa); c = np.interp(a, pa[o], pb[o]); y = np.interp(a, pa[o], ph[o]); d = np.abs(b - c); tr = (y - .024) * (1 - ss(.035, .15 + .03 * noise(q * 5, 73), d)) * ss(.05, .25, a); h = np.minimum(h, tr) - .008 * np.exp(-np.abs(h - tr) / .02) * ss(0, -.02, h) * ss(0, -.02, tr)
    return h + .016 * (noise(q * 9, 74) - .5) * ss(1.25, .55, np.hypot(a, b)) + .010 * (noise(q * 21, 75) - .5) * ss(1.25, .55, np.hypot(a, b))
def plan():
    P, S = way(); n = nodes(); R = ride(); print(f'way: {S[-1]:.2f} long, {len(n)} gaps, exit at {S[np.argmin(np.linalg.norm(P - EXIT, axis=1))]:.2f}'); im = Image.new('RGB', (1400, 900), 'white'); d = ImageDraw.Draw(im)
    from scipy.spatial.transform import Rotation
    az, el = np.radians(18), np.radians(14); right = np.array([np.cos(az), 0, -np.sin(az)]); cam = np.array([np.sin(az) * np.cos(el), np.sin(el), np.cos(az) * np.cos(el)]); up = np.cross(cam, right)
    for j, i in enumerate(range(0, 161, 16)):
        W = (Rotation.from_quat(R['q'][i]).apply(P - R['at'][i]) * R['k'][i]); x, y = W @ right, W @ up; ox, oy = 180 + 340 * (j % 4), 150 + 300 * (j // 4); m = np.hypot(x, y) < .7; pts = [(ox + 200 * u, oy - 200 * v) for u, v in zip(x[m], y[m])]; d.line(pts, fill='black', width=3); d.rectangle([ox - 137, oy - 77, ox + 137, oy + 77], outline='red'); nn = (Rotation.from_quat(R['q'][i]).as_matrix() @ (RS @ [0, 1, 0])); d.line([(ox, oy), (ox + 60 * nn @ right, oy - 60 * nn @ up)], fill='blue'); d.text((ox - 130, oy + 90), f"r {i / 160:.2f} k {R['k'][i]:.2f} f {R['f'][i]:.2f}", fill='black')
    im.save(os.path.join(OUT, 'plan.png')); st = np.linalg.norm(np.diff(R['at'], axis=0), axis=1) * R['k'][1:]; print('speed, a step', st.round(3)[::10])

# ------------------------------------------------------------------ the cell, its neighbours, what lies about it --
def grow_cell(R, body=.092, n=9, far=.74, thick=.030, up=(-.30, .42), step=.022, axon=None, forks=4):
    """a motor neuron: the bones of its body and of its branches (a, b, ra, rb, how softly they run together), and how far along each lies (0 the body, 1 the furthest tip)"""
    B, D = [], []; c = np.zeros(3)
    for i in range(7): d = unit(R.normal(size=3)) * [1, .55, 1]; B.append((c, d * body * .55, body * R.uniform(.74, .92), body * R.uniform(.42, .66), .05)); D.append((0, 0))
    def go(p, d, r, l, lv, bend):
        end = far * R.uniform(.72, 1.08); a = l; fork = l + R.uniform(.09, .20) * (1 + .5 * lv)
        while a < end and r > .0036:
            d = unit(d + R.normal(0, .17, 3) * [1, .75, 1] + bend * .03); d[1] = np.clip(d[1], -.36, .50) if p[1] < .20 else min(d[1], .05)
            if p[1] < -.105: d[1] = max(d[1], .06)
            q = p + unit(d) * step; r1 = r * (1 - step * (1.15 + .25 * lv)) - .0001; tp = lambda x: min(1.0, .30 + .70 * np.sqrt(max(0, end - x) / .22)); w = 1 + .08 * np.sin(a * 41 + p[0] * 60); B.append((p, q, max(r * w * tp(a), .0036), max(r1 * (1 + .08 * np.sin((a + step) * 41 + p[0] * 60)) * tp(a + step), .0036), .010 if a > .2 else .035)); D.append((a / far, (a + step) / far)); p, r, a = q, r1, a + step
            if a > fork and lv < forks and r > .0052:
                t = R.uniform(.35, .75); ax = unit(np.cross(d, R.normal(size=3))); ax = unit(ax * [.5, 1, .5]); g = R.uniform(.42, .72); r2 = r * (1 - .42 * t); r3 = r * (.50 + .42 * t * .9)
                e1 = unit(d + np.cross(ax, d) * g * .55); e2 = unit(d - np.cross(ax, d) * g * 1.15); go(p, e1, r2, a, lv + 1, bend); go(p, e2, r3, a, lv + 1, bend * -1); return
    k = 0; A = []
    while len(A) < n and k < 4000:
        k += 1; y = R.uniform(*up); h = R.uniform(0, 2 * np.pi); d = np.array([np.cos(h) * np.sqrt(1 - y * y), y, np.sin(h) * np.sqrt(1 - y * y)])
        if all(np.arccos(np.clip(d @ e, -1, 1)) > .52 for e in A) and (axon is None or np.arccos(np.clip(d @ unit(axon), -1, 1)) > .60): A.append(d)
    for d in A: r = thick * R.uniform(.55, 1.15); B.append((c + d * body * .3, c + d * body * 1.05, r * 1.9, r * 1.12, .055)); D.append((0, body * .7 / far)); go(c + d * body * 1.05, d, r, body, 0, unit(R.normal(size=3)) * [1, .4, 1])
    return B, D
def cell_mesh(B, D, h, tris, seed):
    F, lo, h = soft(B, h, rough=lambda P: .0022 * (noise(P * 62, seed) - .5) + .0011 * (noise(P * 150, seed + 1) - .5)); m = skin(F, lo, h, tris)
    ends = np.array([[b[0], b[1]] for b in B]); t = np.linspace(0, 1, 5); C = (ends[:, 0][:, None] * (1 - t[None, :, None]) + ends[:, 1][:, None] * t[None, :, None]).reshape(-1, 3); d0 = np.array(D); d = (d0[:, :1] * (1 - t) + d0[:, 1:] * t).reshape(-1); r = np.array([b[2] for b in B])[:, None] * (1 - t) + np.array([b[3] for b in B])[:, None] * t
    i = cKDTree(C).query(m['p'], k=6)[1]; m['far'] = d[i].mean(1); m['thick'] = r.reshape(-1)[i].mean(1); return m
def flesh(m, seed, base=(.800, .610, .500), pale=(.850, .720, .640)):
    p = m['p']; k = np.clip(m['far'] * 1.6, 0, 1)[:, None]; c = np.asarray(base) * (1 - k) + np.asarray(pale) * k; n1, n2 = fbm(p * 26, seed, 3), fbm(p * 95, seed + 7, 2); c = c * (1 + .20 * (n1 - .5) + .16 * (n2 - .5) * (1 - k[:, 0]))[:, None]; c[:, 1] *= 1 - .05 * (n1 - .5) * 2; m['c'] = np.clip(c, 0, 1); m['r'][:] = .46; return m
def vessel(P, r, seed, col=(.50, .15, .13), k=8, every=.09, **kw):      # a hair vessel: thin, a little uneven, a bulge where a cell of its wall sits
    s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; w = 1 + .10 * (noise(np.c_[s * 14, np.zeros(len(s)) + seed], 5) - .5) * 2 + .22 * np.exp(-(((s / every + .3) % 1 - .5) / .16) ** 2); m = loft(P, r * w, k, c=col, r=.38, **kw); m['c'] *= (1 + .35 * (fbm(m['p'] * 40, 77 + seed, 2) - .5))[:, None]; return m
def body():
    R = rng(33); ax = np.array([.16, -.036, .004]); B, D = grow_cell(R, axon=ax, n=10)
    P, S = way(); Q = (P - OW()) @ RS; far = nodes()[0]                                        # its axon: a cone off the body, then thin, bare, to where the wrapping begins
    i = np.interp(np.linspace(0, far - .02, 16), S, np.arange(len(S))).astype(int); q = Q[i] - Q[0]; w = .0125 + .034 * np.exp(-np.linspace(0, far, 16) / .055)
    for a in range(15): B.append((q[a], q[a + 1], w[a], w[a + 1], .03)); D.append((.10 + .02 * a, .12 + .02 * a))
    m = flesh(cell_mesh(B, D, .0044, 18500, 81), 82); m['p'] = m['p'] + Q[0]; put('cell', m)
    # knobs of other cells on it: all over the body and the thick branches, thinner further out
    a = .5 * np.linalg.norm(np.cross(m['p'][m['f'][:, 1]] - m['p'][m['f'][:, 0]], m['p'][m['f'][:, 2]] - m['p'][m['f'][:, 0]]), axis=1); T = m['f'][R.choice(len(a), 60000, p=a / a.sum())]; u = R.random((len(T), 2)); u = np.where(u.sum(1, keepdims=True) > 1, 1 - u, u); W = np.c_[1 - u.sum(1), u]; p = (m['p'][T] * W[..., None]).sum(1); n = unit((m['n'][T] * W[..., None]).sum(1)); fa = (m['far'][T] * W).sum(1); out = []; tree = []
    for j in range(len(p)):
        r = .0040 * np.exp(R.normal(0, .30)); d = 1.3 + 4.2 * noise(p[j][None] * 15, 88)[0] ** 1.5 + 2.6 * fa[j]
        if np.hypot(p[j][0], p[j][2]) > .56 or (Q[0] * 0 + p[j])[0] > .10 and np.linalg.norm(p[j] - np.array([.2, -.066, .004])) < .11: continue
        if tree and np.min(np.linalg.norm(np.array(tree) - p[j], axis=1)) < d * r * 1.25: continue
        tree.append(p[j]); out.append([*(p[j] + n[j] * r * .25), r, *n[j], fa[j]])
        if len(out) >= 1150: break
    save('knobs', np.array(out)); print('  knobs', len(out))
    # threads that bring some of them, over the hollow's side and along a branch
    L = []; kn = np.array(out)
    for i in range(20):
        e = kn[R.integers(len(kn))]; h = np.arctan2(e[2], e[0]) + R.normal(0, .5); st = np.array([np.cos(h) * R.uniform(.40, .60), 0, np.sin(h) * R.uniform(.40, .60)]); st[1] = hollow(st[0], st[2]) + .004; w = [st - [0, .02, 0]]; side = unit(np.cross(e[:3] - st, [0, 1, 0])) * R.choice([-1, 1]) * R.uniform(.03, .09)
        for t in (.25, .5, .75): q = st * (1 - t) + e[:3] * t + side * np.sin(np.pi * t) + R.normal(0, .016, 3); q[1] = max(q[1], hollow(q[0], q[2]) + .006); w.append(q)
        w += [e[:3] + e[4:7] * .006 + R.normal(0, .008, 3), e[:3]]; L.append(loft(cr(np.array(w), 26), .0014 * (1 + 1.5 * ((np.arange(26) + i) % 7 == 3)), 5, c=np.array([.74, .62, .60]) * R.uniform(.8, 1.05), r=.5))
    # five others of its group, half in the tissue; each its own shape
    Rn = rng(45); N_ = []; lane = Q[::20][:, [0, 2]]; lane = lane[lane[:, 0] < 1.6]
    for _ in range(6000):
        c_ = Rn.uniform(-1.5, 1.5, 2); ok = .60 < np.hypot(*c_) < 1.45 and gin()((CELL + c_ / KZ)[None])[0] * KZ > .20 and np.min(np.hypot(*(lane - c_).T)) > .42 and all(np.hypot(*(c_ - n_[:2])) > .58 for n_ in N_)
        if ok: N_.append((c_[0], c_[1], Rn.uniform(.72, 1.02)))
        if len(N_) == 6: break
    print('  neighbours', np.round(N_, 2).tolist())
    for j, (a, b, sc) in enumerate(N_):
        R2 = rng(40 + j); B2, D2 = grow_cell(R2, body=.086 * sc, n=8, far=.60, thick=.026 * sc, up=(-.10, .22), forks=3); m2 = flesh(cell_mesh(B2, D2, .0070, 3400, 100 + 3 * j), 101 + 3 * j, base=np.array([.745, .570, .480]) * R2.uniform(.9, 1.02)); m2['p'] += [a, float(hollow(a, b)) - .022, b]; keep = m2['p'][m2['f']][:, :, 1].max(1) > hollow(m2['p'][m2['f']][:, :, 0].mean(1), m2['p'][m2['f']][:, :, 2].mean(1)) - .03; L.append(only(m2, keep))
    # a hair vessel that crosses the hollow under the cell and forks; small star cells that hold on to it, and small round ones close to the body
    v = np.array([(-.75, -.02, -.52), (-.50, -.05, -.30), (-.30, -.135, -.16), (-.02, -.160, .10), (.12, -.150, .30), (.24, -.07, .48), (.30, -.01, .70)]); L.append(vessel(cr(v, 44), .0125, 1)); v2 = np.array([(-.02, -.160, .10), (-.16, -.150, .26), (-.30, -.08, .44), (-.36, -.01, .62)]); L.append(vessel(cr(v2, 28), .0100, 2))
    v3 = np.array([(.98, .004, -.62), (.70, .012, -.40), (.52, .004, -.22), (.46, -.012, -.30), (.34, .006, -.56), (.36, -.02, -.9)]); L.append(vessel(cr(v3, 40), .0105, 3))
    for j, p0 in enumerate(((-.27, -.10, -.25), (.10, -.115, .37), (-.33, -.05, .36), (.36, -.035, .40), (-.50, .012, .02))):
        R2 = rng(60 + j); B2 = [(np.zeros(3), R2.normal(0, .004, 3), .0135, .0115, .012)]
        for i in range(11):
            d = unit(R2.normal(size=3) * [1, .6, 1]); q0 = d * .008; r = .0042
            for t in range(6): d = unit(d + R2.normal(0, .28, 3)); q1 = q0 + d * .0165; r1 = r * .80; B2.append((q0, q1, r, r1, .005)); q0, r = q1, r1
        F, lo, h = soft(B2, .0032); g = skin(F, lo, h, 620, c=np.array([.74, .62, .64]) * R2.uniform(.9, 1.05), r=.5); g['p'] += p0; L.append(g)
    for j in range(16): h = R.uniform(0, 6.28); y = R.uniform(-.5, .3); d = np.array([np.cos(h) * np.sqrt(1 - y * y), y, np.sin(h) * np.sqrt(1 - y * y)]); near = m['p'][np.argmax(m['p'] @ d - 3 * np.linalg.norm(np.cross(m['p'] - Q[0], d), axis=1))]; g = ball(near + d * .008, .0135 * R.uniform(.8, 1.2), 9, 6, squash=(1, .8, 1.15), c=np.array([.66, .54, .60]) * R.uniform(.9, 1.1), r=.45); L.append(g)
    o = join(L); [o.pop(k, None) for k in ('s', 'an', 'far', 'thick')]; put('about', o)
def only(m, keep):
    f = m['f'][keep]; u, i = np.unique(f, return_inverse=True); o = {k: v[u] for k, v in m.items() if k != 'f'}; o['f'] = i.reshape(-1, 3); return o
def ball(p, rad, k=10, n=7, squash=(1, 1, 1), turn=None, **kw):
    P = np.array([[0, -np.cos(np.pi * i / n), 0] for i in range(1, n)]); a = np.arange(k) / k * 2 * np.pi; V = [[0, -1, 0]]; [V.extend([[np.sin(np.pi * i / n) * np.cos(x), -np.cos(np.pi * i / n), np.sin(np.pi * i / n) * np.sin(x)] for x in a]) for i in range(1, n)]; V.append([0, 1, 0]); F = []
    for j in range(k): F.append((0, 1 + j, 1 + (j + 1) % k)); F.append((1 + (n - 2) * k + j, len(V) - 1, 1 + (n - 2) * k + (j + 1) % k)); [F.append((1 + i * k + j, 1 + (i + 1) * k + j, 1 + i * k + (j + 1) % k)) or F.append((1 + i * k + (j + 1) % k, 1 + (i + 1) * k + j, 1 + (i + 1) * k + (j + 1) % k)) for i in range(n - 2)]
    V = np.array(V) * squash; N = unit(np.array(V) / np.square(squash)); V = V * rad
    if turn is not None: V, N = V @ turn.T, N @ turn.T
    return mesh(V + np.asarray(p), np.array(F)[:, ::-1] if _inside_out(V, np.array(F)) else F, N, **kw)
def _inside_out(V, F): a, b, c = V[F[:, 0]], V[F[:, 1]], V[F[:, 2]]; return (np.cross(b - a, c - a) * (a + b + c)).sum() < 0

# ------------------------------------------------------------------ the cut as a mesh, fine where we come near --
def inset(d):                                                      # the outline, d further in
    O = cord_shape(); t = np.roll(O, -4, 0) - np.roll(O, 4, 0); n = unit(np.c_[-t[:, 1], t[:, 0]]); t = np.roll(O, -10, 0) - np.roll(O, 10, 0); n = unit(np.c_[-t[:, 1], t[:, 0]]); A = (O[:, 0] * np.roll(O[:, 1], -1) - O[:, 1] * np.roll(O[:, 0], -1)).sum(); return O + n * d * np.sign(A)
def hex_grid(lo, hi, h): y = np.arange(lo[1], hi[1], h * .866); x = np.arange(lo[0], hi[0], h); X, Y = np.meshgrid(x, y, indexing='ij'); X = X + (np.arange(len(y)) % 2) * h / 2; return np.stack([X, Y], -1).reshape(-1, 2)
RIM = .0032
def cutmesh():
    O = cord_shape(); edge = inset(RIM); s = np.r_[0, np.cumsum(np.hypot(*np.diff(edge, axis=0).T))]; a, b = exitL(); ex = np.array([a, b]) / KZ + CELL; pick = [0]; R = rng(50)
    for i in range(1, len(edge)):
        near = np.hypot(*(edge[i] - ex)); w = .0009 if near < .017 else .0030 if near < .03 else .0046
        if s[i] - s[pick[-1]] >= w: pick.append(i)
    E = edge[pick]; save('edge', np.array(pick)); P, S = way(); Q = (P - OW()) @ RS; k = Q[:, 0] < a + .05; lane = Q[k][:, [0, 2]][::12]; tl = cKDTree(lane)
    L = lambda q: (q - CELL) * KZ
    G = [hex_grid(CELL - .032, CELL + .032, .0165 / KZ), hex_grid(CELL - [.05, .05], CELL + [.09, .05], .030 / KZ), hex_grid([-.17, -.27], [.18, .27], .0026), hex_grid([-.17, -.27], [.18, .27], .0078)]; r = [np.hypot(*L(g).T) for g in G]; l = [tl.query(L(g))[0] for g in G]
    A = r[0] < .68; B1 = (r[1] >= .68) & ((r[1] < .98) | (l[1] < .24)); C = (r[2] >= .98) & (l[2] >= .24) & ((r[2] < 1.75) | (l[2] < .60)); D = (r[3] >= 1.75) & (l[3] >= .60); pts = np.concatenate([G[0][A], G[1][B1], G[2][C], G[3][D]]); pts = pts + R.normal(0, 1, pts.shape) * np.r_[np.full(A.sum(), .0020 / KZ), np.full(B1.sum(), .0035 / KZ), np.full(C.sum(), .0004), np.full(D.sum(), .0011)][:, None]
    dn = cKDTree(E).query(pts)[0]; pts = pts[(din()(pts) > RIM) & (dn > .0006) & ((dn > .0022) | (np.hypot(*(pts - ex).T) < .02))]; V = np.r_[E, pts]; T = Delaunay(V).simplices; c = V[T].mean(1); T = T[_sd(np.ascontiguousarray(c), np.ascontiguousarray(E), np.ascontiguousarray(np.roll(E, -1, 0))) > 0]
    x = V[T]; u, w = x[:, 1] - x[:, 0], x[:, 2] - x[:, 0]; g = u[:, 0] * w[:, 1] - u[:, 1] * w[:, 0]; T = T[np.abs(g) > 1e-12]; g = g[np.abs(g) > 1e-12]; T = np.where((g > 0)[:, None], T[:, ::-1], T)                       # (x cross z is down: turned to face up)
    q = L(V); h = hollow(q[:, 0], q[:, 1]) * ss(3.2, 2.6, np.hypot(*q.T)); e = 2e-2; hx = (hollow(q[:, 0] + e, q[:, 1]) - hollow(q[:, 0] - e, q[:, 1])) / (2 * e); hz = (hollow(q[:, 0], q[:, 1] + e) - hollow(q[:, 0], q[:, 1] - e)) / (2 * e); far = ss(3.2, 2.6, np.hypot(*q.T)); m = mesh(np.c_[V[:, 0], h / KZ, V[:, 1]], T, np.stack([-hx * far, np.ones(len(V)), -hz * far], 1)); put('cutm', m)

# ------------------------------------------------------------------ the cord's side, its skins, its vessels, its roots (in the cut's own frame, W's size) --
def S2L(p): p = np.asarray(p, float); return (p - np.array([CELL[0], 0, CELL[1]])) * KZ
def rim_ring(): O = cord_shape(); i = load('edge'); return inset(RIM)[i], O[i]
def wall():
    E, O = rim_ring(); n = len(E); R = rng(60); ex = np.array(exit_place())
    Y = np.array([0, -.0007, -.0019, -.0036, -.0062, -.0100, -.0155, -.0235, -.035, -.051, -.073, -.102, -.142, -.195, -.27]); Q = np.array([0, .45, .80, 1] + [1] * (len(Y) - 4)); c = O.mean(0); o = unit(O - E); V = []
    for y, q in zip(Y, Q):
        p = E + (O - E) * q; w = np.c_[p[:, 0] * 40, np.full(n, y * 26), p[:, 1] * 40]; bump = .0020 * (noise(w * .6, 90) - .5) + .0012 * (noise(w * 1.7, 91) - .5); p = p + o * (bump * min(1, -y / .004))[:, None] - (p - c) * (.05 * max(0, -y - .05) / .2); V.append(np.c_[p[:, 0], np.full(n, y), p[:, 1]])
    V = np.array(V); r = len(Y); i, j = np.meshgrid(np.arange(r - 1), np.arange(n), indexing='ij'); a, b = i * n + j, i * n + (j + 1) % n; f = np.concatenate([np.stack([a, b, a + n], -1).reshape(-1, 3), np.stack([b, b + n, a + n], -1).reshape(-1, 3)]); m = mesh(V.reshape(-1, 3), f)
    if (m['n'] * (m['p'] - [c[0], 0, c[1]])).sum() < 0: m['f'] = f[:, ::-1]; m['n'] = normals(m)
    p = m['p']; k = fbm(p * 60, 92, 3); m['c'] = np.clip(np.array([.880, .785, .690]) * (1 + .13 * (k - .5) + .10 * (fbm(p * [240, 24, 240], 93, 2) - .5))[:, None] * (1 - .10 * ss(.50, .70, noise(p * 22, 94)))[:, None] ** np.array([.4, 1, 1.1]), 0, 1); m['r'][:] = .34; L = [m]
    # the vessels in the skin: one down the front groove, two behind, and a net that wanders
    s = np.r_[0, np.cumsum(np.hypot(*np.diff(O, axis=0).T))]; T = s[-1] + np.hypot(*(O[0] - O[-1])); Oc = np.r_[O, O[:1]]; sc = np.r_[s, T]
    def on(u, y, h=0.0): u = np.asarray(u) % T; q = np.stack([np.interp(u, sc, Oc[:, 0]), np.interp(u, sc, Oc[:, 1])], -1); t = np.stack([np.interp((u + .004) % T, sc, Oc[:, 0]) - np.interp((u - .004) % T, sc, Oc[:, 0]), np.interp((u + .004) % T, sc, Oc[:, 1]) - np.interp((u - .004) % T, sc, Oc[:, 1])], -1); nn = unit(np.stack([-t[:, 1], t[:, 0]], -1)); nn *= np.sign((nn * (q - c)).sum(-1, keepdims=True)); q = q + nn * h - (q - c) * (.05 * np.maximum(0, -np.asarray(y) - .05) / .2)[:, None]; return np.stack([q[:, 0], np.asarray(y), q[:, 1]], -1)
    front = O[O[:, 0] > .10]; lip = [front[front[:, 1] > .012][np.argmin(front[front[:, 1] > .012][:, 1])], front[front[:, 1] < -.012][np.argmax(front[front[:, 1] < -.012][:, 1])]]; gx = (lip[0][0] + lip[1][0]) / 2; y = np.linspace(-.0035, -.26, 46)
    L.append(vessel(np.c_[gx + .004 + .0016 * np.sin(y * 60), y, .0045 * np.sin(y * 34 + 1) + .003 * np.sin(y * 71)], .0052, 11, col=(.62, .16, .14), k=9, every=.5, cap=(.4, 0)))
    L.append(vessel(np.c_[gx - .006 + .001 * np.sin(y * 44), y, .010 + .004 * np.sin(y * 27)], .0034, 12, col=(.40, .17, .22), k=7, every=.5, cap=(.4, 0)))
    ub = [s[np.argmin(np.hypot(O[:, 0] - x, O[:, 1] - z))] for x, z in ((-.142, .115), (-.142, -.115))]
    for q, u0 in enumerate(ub): L.append(vessel(on(u0 + .006 * np.sin(y * 40 + q * 2) + .003 * np.sin(y * 90), y, .0012), .0027, 13 + q, col=(.60, .19, .17), k=7, every=.5, cap=(.4, 0)))
    for q in range(34):
        u, v = R.uniform(0, T), R.uniform(-.23, -.008); h = R.uniform(0, 6.28); P = []; r0 = R.uniform(.0008, .0021)
        if np.abs(on([u], [v])[0][2]) < .02 and on([u], [v])[0][0] > .05: continue
        for _ in range(R.integers(16, 40)): h += R.normal(0, .42); u += .0052 * np.cos(h); v = min(v + .0052 * np.sin(h), -.0045); h = -abs(h) if v > -.006 else h; P.append((u, v))
        P = np.array(P); g = on(P[:, 0], P[:, 1], r0 * .35); 
        if (np.linalg.norm(np.diff(g, axis=0), axis=1) > .02).any(): continue
        L.append(vessel(g, r0 * np.linspace(1.1, .5, len(g)), 20 + q, col=(.58, .20, .18) if q % 3 else (.42, .20, .26), k=4, every=.5))
    # the roots: front ones in two or three uneven rows, back ones in one line; each side's gather and go out through the hard skin
    def near(x, z): i = np.argmin(np.hypot(O[:, 0] - x, O[:, 1] - z)); return s[i]
    GATE = lambda q, back: np.array([-.030 if back else .030, -.150, q * .318]); OUTW = lambda q, back: np.array([-.012 if back else .004, -.235, q * .520]); roots = []
    for q in (1, -1):
        for back in (0, 1):
            u0 = near(ex[0], q * ex[1]) if not back else near(-.118, q * .165)
            for j in range(9):
                for w in range(1 if back else 2):
                    y0 = -.0085 - .0225 * j - R.uniform(0, .008) - (0 if back else .010 * w); u = u0 + (R.normal(0, .0022) if back else (-.009 + .018 * w) * R.uniform(.6, 1.4)); rr = R.uniform(.0034, .0056) * (1.25 if back else 1); a = on([u], [y0], -.0030)[0]; b = on([u], [y0 - .013], .0075)[0]; g = GATE(q, back) + np.array([R.normal(0, .009), R.normal(0, .010) - .0025 * (j - 4), 0]); mid = b * .50 + g * .50 + np.array([R.normal(0, .003), -.012 + .008 * np.sin(j), 0]); P = cr(np.array([a, b, mid, g, g * .55 + OUTW(q, back) * .45, OUTW(q, back)]), 90); pick_ = np.round(np.linspace(0, 1, 18) ** 1.9 * 89).astype(int); pick_ = np.maximum.accumulate(np.maximum(pick_, np.arange(18))); P = P[pick_]; t = pick_ / 89
                    rad = rr * (.55 * np.exp(-t / .06) + 1) * (1 - .12 * t) * (1 + .10 * np.sin(t * 19 + j)); t_ = loft(P, rad, 6, c=np.array([.905, .840, .740]) * R.uniform(.92, 1.03), r=.36); st = fbm(np.c_[t_['an'] * 9, t_['s'] * 30], 95 + j, 2); t_['c'] *= (1 + .16 * (st - .5))[:, None]; roots.append(t_)
                    if R.random() < .5: roots.append(vessel(P[1:-5] + np.array([0, rr * .92, 0]) + .0008 * np.sin(np.arange(12) * .9)[:, None], .0009, 60 + j, col=(.60, .22, .20), k=4, every=.5))
        ends = [GATE(q, 1), (GATE(q, 1) + OUTW(q, 1)) / 2, OUTW(q, 1)]; P = cr(np.array([ends[0] * .35 + ends[1] * .65, ends[1], ends[2], ends[2] + [0.0, -.05, q * .10]]), 22); t = np.linspace(0, 1, 22); g = loft(P, .020 + .021 * np.exp(-((t - .52) / .24) ** 2), 14, r=.38); g['c'] = np.clip(np.array([.850, .690, .590]) * (1 + .22 * (fbm(g['p'] * 90, 97, 3) - .5))[:, None], 0, 1); roots.append(g)   # (the knot of the back root: the feeling cells)
    # the skins: the hard one opened and drawn back, the web under it
    hull = np.array([O.mean(0) + [.185 * np.cos(a) * (1 + .03 * np.cos(2 * a)), .262 * np.sin(a)] for a in np.linspace(0, 2 * np.pi, 97)[:-1]]); hc = hull.mean(0); k = len(hull); wob = noise(np.c_[np.arange(k) / k * 9, np.zeros(k)], 98, 9); w2 = noise(np.c_[np.arange(k) / k * 27, np.zeros(k)], 99, 27); row = []
    top = -.118 - .040 * wob - .012 * w2; z = np.abs(hull[:, 1]) / .262; top = top - .030 * np.exp(-((z - 1) / .10) ** 2)
    prof = [(-.17, .062, 0), (-.11, .064, 0), (-.06, .066, 0), (-.025, .070, 0), (-.008, .080, 0), (0, .092, 0), (.0015, .0965, 1), (-.0005, .1005, 1), (-.010, .0985, 1), (-.030, .083, 1), (-.065, .073, 1), (-.115, .070, 1), (-.17, .068, 1)]
    for dy, out, side in prof: d = unit(hull - hc); fold = .010 * (w2 - .5) * np.exp(dy / .05) + .012 * (wob - .5); row.append(np.c_[hull + d * (out - .02 + fold)[:, None], top + dy][:, [0, 2, 1]])
    V = np.array(row); r = len(prof); i, j = np.meshgrid(np.arange(r - 1), np.arange(k), indexing='ij'); a, b = i * k + j, i * k + (j + 1) % k; f = np.concatenate([np.stack([a, b, a + k], -1).reshape(-1, 3), np.stack([b, b + k, a + k], -1).reshape(-1, 3)]); d = mesh(V.reshape(-1, 3), f)
    if (d['n'][5 * k:7 * k, 1]).mean() < 0: d['f'] = f[:, ::-1]; d['n'] = normals(d)
    p = d['p']; d['c'] = np.clip(np.array([.800, .755, .715]) * (1 + .16 * (fbm(p * [30, 90, 30], 100, 3) - .5) + .12 * (fbm(np.c_[np.arctan2(p[:, 2], p[:, 0]) * 40, p[:, 1] * 14], 101, 2) - .5))[:, None], 0, 1); d['r'][:] = .42; L.append(d)
    for q in range(12): h0 = R.uniform(0, 6.28); P = np.array([[hc[0] + (.185 + .048) * np.cos(h0 + .03 * t + .05 * np.sin(t * .5 + q)), top.mean() - .022 - .0055 * t, hc[1] + (.262 + .048) * np.sin(h0 + .03 * t + .05 * np.sin(t * .5 + q))] for t in range(16)]); L.append(vessel(P, .0011, 80 + q, col=(.55, .24, .24), k=4, every=.5))
    # the toothed band: small white teeth that hold the cord to the hard skin, between front and back roots
    for q in (1, -1):
        for y0 in (-.045, -.135):
            u0 = near(-.02, q * .25); a = on([u0], [y0 + .026], 0)[0]; b = on([u0], [y0 - .026], 0)[0]; e = np.array([-.022, y0 - .035, q * .315]); G = []; nn = 7
            for i in range(nn):
                t = i / (nn - 1)
                for j in range(5): v = j / 4; w = (a * (1 - v) + b * v); G.append(w * (1 - t) + e * t + np.array([0, .010 * (t * (1 - t)) * (1 - 2 * v) * -2, 0]))
            G = np.array(G); i, j = np.meshgrid(np.arange(nn - 1), np.arange(4), indexing='ij'); a_ = (i * 5 + j).ravel(); f = np.concatenate([np.c_[a_, a_ + 1, a_ + 5], np.c_[a_ + 1, a_ + 6, a_ + 5]]); N = np.array([1.0, 0, 0]); f0 = f if np.cross(G[f[0, 1]] - G[f[0, 0]], G[f[0, 2]] - G[f[0, 0]]) @ N > 0 else f[:, ::-1]; L += [mesh(G + N * .0012, f0, c=(.87, .82, .74), r=.4), mesh(G - N * .0012, f0[:, ::-1], c=(.87, .82, .74), r=.4)]
    for name, o in (('wall', join(L)), ('roots', join(roots))):
        for q in ('s', 'an'): o.pop(q, None)
        o['p'] = S2L(o['p']); put(name, o)

# ------------------------------------------------------------------ the wrapped fibres --
def sleeve_rows(a, b, nd, fine, step=.062):                                   # where a wrapped fibre needs a ring: close together at the bare gaps
    o = [a, b]
    for g in nd:
        for d in fine: o += [g - d, g + d]
    for g0, g1 in zip(nd[:-1], nd[1:]): e = fine[-1]; m = max(1, int(round((g1 - g0 - 2 * e) / step))); o += list(np.linspace(g0 + e, g1 - e, m + 1))
    for g, d in ((nd[0], -1), (nd[-1], 1)): x = g + d * fine[-1]; e = a if d < 0 else b; o += list(np.linspace(x, e, max(2, int(abs(e - x) / step) + 1))) if (e - x) * d > 0 else []
    o = np.unique(np.round([v for v in o if a <= v <= b], 5)); return o[np.r_[True, np.diff(o) > .0017]]
def sleeve(P, s, nd, r, seed, k=14, fine=(0, .0040, .0052, .0110, .020, .034, .052, .080), bump=False, axon=.56, tone=1.0, gap=.0046):
    """a fibre in its wrapping along P (its rings at s): thick between the gaps nd, swollen beside them, bare and thin in them"""
    d = np.min(np.abs(s[:, None] - np.asarray(nd)[None]), 1); i = np.clip(np.searchsorted(nd, s) - 1, 0, len(nd) - 2); u = np.clip((s - np.asarray(nd)[i]) / (np.asarray(nd)[i + 1] - np.asarray(nd)[i]), 0, 1); R = rng(300 + seed)
    big = r * (1 + .26 * (noise(np.c_[s * 6, np.zeros(len(s)) + seed], 110) - .5) + .16 * (noise(np.c_[s * 17, np.zeros(len(s)) + seed], 113) - .5) + .13 * R.normal(0, .6, len(nd))[i]) * (1 + (.06 + .13 * R.random(len(nd))[i]) * np.exp(-((d - .046) / .022) ** 2)); w = np.where(d < gap, r * axon * (1 - .15 * np.exp(-(d / .006) ** 2)), big * (1 - .36 * np.exp(-(np.maximum(d - gap, 0) / .0135) ** 1.3)))
    a = np.arange(k) / k * 2 * np.pi; inc = np.zeros((len(s), k)); [np.add(inc, -.050 * np.exp(-((u[:, None] - q - .03 * np.cos(a)[None]) / .020) ** 2) * (d > .05)[:, None], out=inc) for q in R.uniform(.18, .85, 3)]; oval = 1 + .06 * np.cos(2 * a + seed + s[:, None] * 2.5) + .13 * (noise(np.stack(np.broadcast_arrays(s[:, None] * 13, np.cos(a) * 1.2 + seed, np.sin(a) * 1.2), -1).reshape(-1, 3), 111).reshape(len(s), k) - .5)
    W = w[:, None] * np.where(d[:, None] < gap, 1, oval * (1 + inc)); hue = np.zeros((len(s), k))
    if bump:
        for j in range(len(nd) - 1):
            m = nd[j] * .47 + nd[j + 1] * .53; h = R.uniform(0, 6.28) if j % 3 else 1.1; q = np.exp(-((s[:, None] - m) / .040) ** 2 - (((a - h + np.pi) % (2 * np.pi) - np.pi)[None] / .62) ** 2); W += np.broadcast_to(np.asarray(r, float), s.shape)[:, None] * .42 * q; hue = np.maximum(hue, q)
    m = loft(P, W, k); D = np.repeat(d, k); hue = hue.ravel(); c = np.array([.915, .885, .835]) * tone; c = c * (1 + .13 * (fbm(np.c_[m['s'] * 9, m['an'] * 3 + seed], 112, 3) - .5) + .10 * (noise(np.c_[m['s'] * 1.3, np.abs(m['an'] - .5) * 11 + seed], 114) - .5))[:, None]; c = c * (1 - .06 * (noise(np.c_[m['s'] * 5, np.zeros(len(D)) + seed], 115)[:, None]) * np.array([0, 1, 2.2])); c = c * (1 - .16 * np.exp(-((D - .016) / .010) ** 2))[:, None]; c += (np.array([.74, .60, .62]) - c) * (D < gap)[:, None]; c += (np.array([.78, .66, .70]) - c) * (.55 * hue)[:, None]; c *= (1 + 1.6 * np.clip(inc.ravel(), -.05, 0))[:, None]; m['c'] = np.clip(c, 0, 1); m['r'] = np.where(D < gap, .5, .30 + .10 * hue); m['s'] = np.repeat(s, k); m['near'] = D; return m
def along(P, S, s): return np.stack([np.interp(s, S, P[:, k]) for k in range(3)], -1)
def nerve():
    P, S = way(); nd = nodes(); L = S[-1]; s = sleeve_rows(nd[0] - .012, L - .010, nd, (0, .0040, .0052, .0110, .020, .034, .052, .080)); sx = float(S[np.argmin(np.linalg.norm(P - EXIT, axis=1))]); r = np.interp(s, [0, sx - .3, sx + .4, L - .8, L], [.0200, .0215, .0275, .0275, .0235]); ours = sleeve(along(P, S, s), s, nd, r, 1, bump=False); on2 = sleeve(along(P, S, s), s, nd, r, 1, bump=True); q = (ours['s'] > sx + .15)[:, None]; [ours.__setitem__(v, np.where(q if ours[v].ndim == 2 else q[:, 0], on2[v], ours[v])) for v in ('p', 'c', 'r')]; ours['n'] = normals(ours); put('axon', ours)
    # the others of the bundle, packed behind ours; thick and thin
    R = rng(70); T, N, B = frames(P, L2W([0, 1, 0]) - OW()); n = 27; rad = np.sort(np.clip(R.lognormal(np.log(.0205), .42, n), .0085, .036))[::-1]; RB = .188; X = R.normal(0, .08, (n, 2)); me = np.array([RB * .83, 0]); allr = np.r_[.031, rad]
    for it in range(900):
        A = np.r_[me[None], X]; d = A[:, None] - A[None]; l = np.hypot(d[..., 0], d[..., 1]) + np.eye(n + 1); o = np.maximum(0, 1.14 * (allr[:, None] + allr[None]) - l) * (1 - np.eye(n + 1)); X = X + ((d / l[..., None]) * o[..., None]).sum(1)[1:] * .42; q = np.hypot(X[:, 0], X[:, 1]); X *= np.minimum(1, (RB - rad) / np.maximum(q, 1e-6))[:, None]; X -= X * .004
    ang = lambda s_: .9 * np.sin(s_ * .9 + .4)                    # (the bundle turns slowly round itself, ours with it: it never lies quite the same)
    M = []; frm = lambda s_: tuple(np.stack([np.interp(s_, S, A[:, k]) for k in range(3)], -1) for A in (P, N, B))
    ex = np.array(exit_place()); O = cord_shape()
    for j in range(n):
        a0 = sx - .24; a1 = 6.40; g = [R.uniform(a0 - .3, a0 + .2)]
        while g[-1] < a1 + .5: g.append(g[-1] + R.uniform(.30, .62) * np.clip(rad[j] / .022, .6, 1.25))
        thin = rad[j] < .013; rows = sleeve_rows(a0, a1, np.array(g), (0, .0055, .017, .046), .105); p0, n0, b0 = frm(rows); w = .012 * np.stack([noise(np.c_[rows * 2.3, np.zeros(len(rows)) + j], 120 + q) - .5 for q in (0, 1)], -1) * 2; x = X[j] - me + w; c_, s_ = np.cos(.25 * np.sin(rows * 1.4 + j)), np.sin(.25 * np.sin(rows * 1.4 + j))
        q0 = L2W(S2L(np.array([ex[0] - .0085 + R.normal(0, .0010), -.0060 - .020 * R.random() ** .8, ex[1] + R.uniform(-.013, .013)]))) - along(P, S, np.array([a0]))[0]; f0 = 1 - ss(sx - .02, sx + .85, rows); f1 = np.maximum(0, rows - 4.35)[:, None]; lone = np.interp(rows, S, np.arange(len(S)))
        Q = p0 + (n0 * x[:, :1] + b0 * x[:, 1:]) * (1 - f0)[:, None] + q0 * f0[:, None] + np.array([-.10, .16, -.52]) * f1 ** 1.55 * (1 + .02 * j % 3)
        if thin: m = loft(Q, rad[j] * (1 + .12 * np.sin(rows * 21 + j)), 5, c=np.array([.80, .70, .66]) * R.uniform(.9, 1.05), r=.45)
        else: m = sleeve(Q, rows, np.array(g), rad[j], 10 + j, k=7 if rad[j] > .022 else 6, tone=R.uniform(.84, 1.02), gap=.0050)
        m['s'] = np.repeat(rows, len(m['p']) // len(rows)); M.append(m)
    # the soft sheath round them, opened toward us, its rim uneven; small vessels on it and among them; thin strands across
    sr = np.linspace(sx + .62, 5.9, 56); NS_ = 56; p0, n0, b0 = frm(sr); p0 = p0 + np.array([-.10, .16, -.52]) * np.maximum(0, sr - 4.35)[:, None] ** 1.55; c0 = p0 - n0 * me[0]; k = 17; rim = [(2.05 + .30 * (noise(np.c_[sr * 2.1, np.zeros(56)], 130 + q) - .5) + .22 * (noise(np.c_[sr * 7, np.zeros(56)], 132 + q) - .5)) for q in (0, 1)]; ends = 1.0 + .10 * np.exp(-(sr - sr[0]) / .10) + .10 * np.exp((sr - sr[-1]) / .10)
    V = []
    for lay_ in (0, 1):
        for i in range(56):
            t = np.linspace(-rim[0][i], rim[1][i], k) + np.pi; rr = (RB * 1.13 + .010 * (1 - lay_)) * ends[i] + .010 * (noise(np.c_[np.cos(t) * 2, np.sin(t) * 2, np.full(k, sr[i] * 3)], 134) - .5); V.append(c0[i] + n0[i] * (np.cos(t) * rr)[:, None] + b0[i] * (np.sin(t) * rr)[:, None])
    V = np.array(V).reshape(-1, 3); H = 56 * k; F = []
    for i in range(55):
        for j in range(k - 1): a, b, c, d = i * k + j, i * k + j + 1, (i + 1) * k + j, (i + 1) * k + j + 1; F += [(a, c, b), (b, c, d), (a + H, b + H, c + H), (b + H, d + H, c + H)]
        for j in (0, k - 1): a, c = i * k + j, (i + 1) * k + j; F += [(a, a + H, c), (c, a + H, c + H)] if j == 0 else [(a, c, a + H), (c, c + H, a + H)]
    sh = mesh(V, F, c=(.82, .75, .72), r=.40); mid = c0[np.repeat(np.arange(56), k)]
    if (sh['n'][:H] * (V[:H] - mid)).sum() < 0: sh['f'] = sh['f'][:, ::-1]; sh['n'] = normals(sh)
    p = sh['p']; sc = np.tile(np.repeat(sr, k), 2); an = np.tile(np.arange(k), 112); sh['c'] = np.clip(np.array([.790, .705, .665]) * (1 + .16 * (fbm(np.c_[sc * 3, an * .9], 135, 3) - .5) + .26 * (noise(np.c_[sc * .8, an * 2.3], 137) - .5) + .12 * (fbm(np.c_[sc * 24, an * .4], 136, 2) - .5))[:, None], 0, 1); sh['s'] = sc; M.append(sh)
    for q in range(5):
        a, b = [(sx + .9, 4.3), (sx + .7, 3.9), (3.3, 4.34), (sx + 1.1, 4.3), (2.9, 4.34)][q]; t = np.linspace(a, b, 58); p1, n1, b1 = frm(t); h = [2.55, -2.35, 2.2, 0, 0][q] + .30 * np.sin(t * 2.2 + q) + .10 * np.sin(t * 7 + q); rr = RB * 1.075 if q < 3 else RB * .60; rr = rr * np.ones(58)
        if q >= 3: h = np.full(58, [2.0, -1.5][q - 3]) + .35 * np.sin(t * 1.7)
        M.append({**vessel(p1 - n1 * me[0] + n1 * (np.cos(h) * rr)[:, None] + b1 * (np.sin(h) * rr)[:, None], [.0095, .0075, .0070, .0085, .0080][q], 140 + q, k=7, every=.21, col=(.55, .16, .14) if q != 1 else (.40, .15, .20)), })
    for q in range(0):
        t = R.uniform(sx + .8, 4.9); p1, n1, b1 = (v[0] for v in frm(np.array([t]))); a = R.uniform(0, 6.28); b = a + R.uniform(1.6, 3.6); f = lambda h, rr: p1 - n1 * me[0] + n1 * np.cos(h) * rr + b1 * np.sin(h) * rr; tt = unit(along(P, S, np.array([t + .02]))[0] - p1); W0 = cr(np.array([f(a, RB * 1.05), f((a + b) / 2, RB * .4) + tt * R.normal(0, .07), f(b, RB * 1.05) + tt * R.normal(0, .10)]), 9); M.append(loft(W0, .0016, 3, c=(.84, .76, .70), r=.5))
    o = join(M); [o.pop(v, None) for v in ('an', 'near')]; o['s'] = np.zeros(len(o['p'])); put('nerve', o)

# ------------------------------------------------------------------ the muscle: a bed of fibres, cut at one end; and the small tree that ends on five of them --
UM = .013125; G0 = np.array([.02, -.0713, .2359]); RF = .105; FA = np.array([-.17, .20])             # the scene `gap`: its micrometre, its place, its fibre's axis (y, z)
CUT = .62
@once
def bed():
    R = rng(80); lo, hi = np.array([-1.02, -.62]), np.array([-.055, .56]); n = 27; X = np.r_[FA[None], np.stack([R.uniform(lo[0], -.28, n - 1), R.uniform(lo[1], hi[1], n - 1)], -1)]
    top = lambda z: np.where(z > .20, -.150 - .95 * np.maximum(0, z - .235) ** 1.1, -.150 - .10 * ((z - .20) / .45) ** 2 - .022 * np.sin(z * 9))
    U = np.stack([R.uniform(lo[0], hi[0], 90000), R.uniform(lo[1], hi[1], 90000)], -1); U = U[(U[:, 0] < top(U[:, 1]) + .085) & (((U[:, 0] + .50) / .54) ** 2 + ((U[:, 1] + .02) / .62) ** 2 < 1.0)]
    for it in range(160): i = cKDTree(X).query(U)[1]; c = np.bincount(i, minlength=n); m = np.stack([np.bincount(i, U[:, k], n) for k in (0, 1)], 1) / np.maximum(c, 1)[:, None]; X = X + (m - X) * .6 + R.normal(0, .006 * max(0, 1 - it / 80), X.shape); X[0] = FA
    return X
def cell_edge(X, i, a, blob=.0065, most=None):                       # how far a fibre reaches in direction a: half way to each neighbour, corners a little rounded
    d = np.stack([np.cos(a), np.sin(a)], -1); r = np.array(np.where(np.sin(a) * 0 + np.cos(a) > .2, .116, .150) if most is None else np.full(len(a), most)); W = [r]
    for j in range(len(X)):
        if j == i: continue
        v = X[j] - X[i]; l = np.hypot(*v); c = d @ (v / l); W.append(np.where(c > .05, (l / 2 - .0036) / np.maximum(c, .05), 9))
    W = np.array(W); return -blob * np.log(np.exp(-W / blob).sum(0)) * 1.0
def muscle():
    X = bed(); n = len(X); R = rng(81); L = []; k = 24; a = np.arange(k + 1) / k * 2 * np.pi; ys = X[:, 0]; own = own_set(); names = np.r_[own, [i for i in range(n) if i not in own]]; idn = {int(f): i for i, f in enumerate(names)}
    save('bedx', np.c_[X, [idn[i] for i in range(n)]])
    for i in range(n):
        r = cell_edge(X, i, a); 
        if i == 0: up = ss(-.45, .15, np.cos(a)); r = r * (1 - up) + RF * up
        r[-1] = r[0]; xs = np.r_[np.linspace(-1.45, .30, 11), [.42, .52, .57, .595, .610, .6165]]; cut = R.uniform(-.018, .018) if i else .006; xs[11:] += cut; per = np.r_[0, np.cumsum(np.hypot(*np.diff(np.c_[r * np.cos(a), r * np.sin(a)], axis=0).T))]; V, uv = [], []; ph = R.random(2)
        for x in xs:
            e = (x - xs[-1]); f = 1 + .035 * (noise(np.c_[np.cos(a) * .9 + i * 3, np.sin(a) * .9, np.full(k + 1, x * 2.2)], 140) - .5) * (0 if i == 0 and x < .35 else 1); f = f * (1 - .045 * np.exp(e / .006)) + .018 * np.exp(-((e + .020) / .014) ** 2); wy, wz = (0, 0) if i == 0 else (.010 * np.sin(x * 2.1 + i) * ss(.6, -.5, x), .010 * np.cos(x * 1.7 + 2 * i) * ss(.6, -.5, x)); V.append(np.c_[np.full(k + 1, x), X[i, 0] + wy + r * f * np.cos(a), X[i, 1] + wz + r * f * np.sin(a)]); uv.append(np.c_[np.full(k + 1, x / .252 + ph[0]), per / per[-1] * round(per[-1] / .33) + ph[1]])
        V = np.array(V); m_ = len(xs); I, J = np.meshgrid(np.arange(m_ - 1), np.arange(k), indexing='ij'); q = (I * (k + 1) + J).ravel(); f = np.concatenate([np.c_[q, q + 1, q + k + 1], np.c_[q + 1, q + k + 2, q + k + 1]]); m = mesh(V.reshape(-1, 3), f, uv=np.array(uv).reshape(-1, 2), id=float(idn[i]), kind=0.0, wk=1.0 + i); ce = np.r_[0, X[i]]
        if (m['n'] * (m['p'] - ce) * [0, 1, 1]).sum() < 0: m['f'] = m['f'][:, ::-1]; m['n'] = normals(m)
        N = m['n'].reshape(m_, k + 1, 3); N[:, 0] = N[:, -1] = unit(N[:, 0] + N[:, -1]); m['n'] = N.reshape(-1, 3); tone = R.uniform(.84, 1.10) if i else 1.0; warm = R.uniform(-.03, .03) if i else 0; p = m['p']; m['c'] = np.clip(np.array([.405 + warm, .165, .130]) * tone * (1 + .14 * (fbm(p * [3, 14, 14], 141, 3) - .5))[:, None], 0, 1); m['r'][:] = .40; L.append(m)
        rr = [0, .30, .58, .80, .93]; V = []; e = V_last = m['p'].reshape(m_, k + 1, 3)[-1]; c = e[:-1].mean(0)
        for t in rr[1:]: V.append(c + (e[:-1] - c) * t)
        V = np.concatenate([c[None]] + V + [e[:-1]]); d = np.linalg.norm(V - c, axis=1) / RF; V[:, 0] += .011 * (1 - np.clip(d, 0, 1) ** 2) + .010 * (noise(np.c_[V[:, 1:] * 26, np.full(len(V), i)], 142) - .5) * (np.arange(len(V)) < len(V) - k); f = [(0, 1 + j, 1 + (j + 1) % k) for j in range(k)]
        for t in range(4): b0 = 1 + t * k; f += [v for j in range(k) for v in ((b0 + j, b0 + k + j, b0 + (j + 1) % k), (b0 + (j + 1) % k, b0 + k + j, b0 + k + (j + 1) % k))]
        z = mesh(V, f, uv=V[:, [2, 1]] / .36 + ph, id=float(idn[i]), kind=1.0, wk=100.0 + i)
        if z['n'][:, 0].mean() < 0: z['f'] = z['f'][:, ::-1]; z['n'] = normals(z)
        z['c'] = np.clip(np.array([.440 + warm, .205, .165]) * tone * (1 + .12 * (fbm(V * 30, 143, 2) - .5) - .10 * ss(.85, 1.0, d))[:, None], 0, 1); z['r'][:] = .38; L.append(z)
        for j in range(1 + i % 2 if i else 0):                             # its nuclei, flat under the skin
            x = R.uniform(-.8, .5); h = R.uniform(0, 2 * np.pi); rr_ = np.interp(h, a, r); d = np.array([0, np.cos(h), np.sin(h)]); M_ = np.stack([[1, 0, 0], d, np.cross([1, 0, 0], d)], 1); b = ball([x, X[i, 0] + rr_ * .985 * d[1], X[i, 1] + rr_ * .985 * d[2]], .034, 8, 5, squash=(1, .14, .30), turn=M_, c=np.array([.47, .26, .27]) * tone, r=.42, id=float(idn[i]), kind=2.0, wk=200.0 + i); b['uv'] = np.zeros((len(b['p']), 2)); L.append(b)
    # hair vessels in the corners between them, along the fibres, with here and there one across; the thin white tissue that holds them
    from scipy.spatial import Voronoi
    v = Voronoi(X); C = v.vertices; C = C[(np.min(np.hypot(*(C[:, None] - X[None]).transpose(2, 0, 1)), 1) < .15) & (C[:, 0] < -.10)]; pick = R.permutation(len(C))[:20]
    for q, i in enumerate(pick):
        x = np.linspace(-1.3, CUT + R.uniform(-.004, .012), 30); g = vessel(np.c_[x, C[i, 0] + .010 * np.sin(x * 5 + q), C[i, 1] + .010 * np.cos(x * 4.3 + q)], .0125 if q % 5 else .017, 150 + q, k=7, every=.17, cap=(0, .1)); g['kind'] = np.full(len(g['p']), 2.0); g['id'] = np.full(len(g['p']), 63.0); g['wk'] = np.full(len(g['p']), 300.0 + q); g['uv'] = np.zeros((len(g['p']), 2)); L.append(g)
    sheet = hex_grid([-1.06, -.68], [-.03, .62], .020); far = np.min(np.hypot(*(sheet[:, None] - X[None]).transpose(2, 0, 1)), 1); sheet = sheet[far < .125]; T = Delaunay(sheet).simplices; q = sheet[T]; e = np.max(np.linalg.norm(q - np.roll(q, 1, 1), axis=2), 1); T = T[e < .05]; V = np.c_[CUT - .028 + .010 * (noise(sheet * 20, 151) - .5), sheet]; m = mesh(V, T, kind=2.0, id=63.0, wk=400.0)
    if m['n'][:, 0].mean() < 0: m['f'] = m['f'][:, ::-1]; m['n'] = normals(m)
    m['c'] = np.clip(np.array([.80, .62, .54]) * (1 + .22 * (fbm(V * 22, 152, 3) - .5))[:, None], 0, 1); m['uv'] = np.zeros((len(V), 2)); m['r'][:] = .42; L.append(m)
    zz, H, G_ = hill(); print('  hollows at z', np.round(G_, 2))
    for q in range(11):
        j = q % len(G_); x = np.linspace(-1.25, .585, 74); z = np.full(74, G_[j]); x0 = [-.66, .34, -.55, -.80, .38, -.60, -.95][q % 7]; j2 = min(len(G_) - 1, j + 1) if q % 2 else max(0, j - 1)
        if q >= 3: z = z + (G_[j2] - G_[j]) * ss(x0 - .24, x0 + .24, x + .035 * np.sin(x * 17))
        z = z + .0045 * np.sin(x * 13 + q) + .003 * np.sin(x * 31 + q); y = ndi.gaussian_filter1d(np.interp(z, zz, H), 1.6) + .0050; g_ = vessel(np.c_[x, y, z], [.0072, .0060, .0085][q % 3], 170 + q, k=6, every=.19, col=(.50, .15, .13) if q % 3 else (.40, .15, .18)); g_['kind'] = np.full(len(g_['p']), 2.0); g_['id'] = np.full(len(g_['p']), 63.0); g_['wk'] = np.full(len(g_['p']), 600.0 + q); g_['uv'] = np.zeros((len(g_['p']), 2)); L.append(g_)
    o = join(L); [o.pop(v, None) for v in ('s', 'an')]; put('muscle', o)
@once
def hill():
    X = bed(); k = 48; a = np.arange(k) / k * 2 * np.pi; zz = np.linspace(-.72, .72, 700); H = np.full(700, -2.0)
    for i in range(len(X)):
        r = cell_edge(X, i, a); r = r * (1 - ss(-.45, .15, np.cos(a))) + RF * ss(-.45, .15, np.cos(a)) if i == 0 else r; y, z = X[i, 0] + r * np.cos(a), X[i, 1] + r * np.sin(a); up = np.cos(a) > -.1; o_ = np.argsort(z[up]); H = np.maximum(H, np.interp(zz, z[up][o_], y[up][o_], left=-2, right=-2))
    G = [zz[j] for j in range(12, 688) if H[j] == H[j - 12:j + 13].min() and H[j] > -1.0]; G = [z for j, z in enumerate(G) if not j or z - G[j - 1] > .03]; return zz, H, G
@once
def own_set():                                                     # which fibres are this neuron's: the first is the one whose end the scene `gap` opens; the others apart from it and from one another
    X = bed(); want = np.array([[-.27, -.30], [-.50, .42], [-.52, -.10], [-.45, -.50]]); o = [0]
    for w in want: d = np.hypot(*(X - w).T); d[o] = 9; [d.__setitem__(j, d[j] + .3 * (np.hypot(*(X[j] - X[i])) < .24)) for j in range(len(X)) for i in o]; o.append(int(np.argmin(d)))
    return np.array(o)
BUDS = [(0, .3490659, 1.42), (-6.9, .46, 1.30), (6.7, .36, 1.20), (-3.4, -.10, 1.45), (2.9, -.14, 1.30), (8.6, -.12, 1.10), (-9.0, .04, 1.05), (.2, -.50, 1.20)]
def ending():                                                      # the bare end with its knobs, as the scene `gap` has it, in micrometres
    ya, za, R8 = -7.517540966, -2.736161147, 8.0; at3 = lambda x, a, h: np.array([x, ya + (R8 + h) * np.cos(a), za + (R8 + h) * np.sin(a)]); HEEL = np.array([-5.4, 7.4, -2.6]); top = lambda i: at3(BUDS[i][0], BUDS[i][1], BUDS[i][2] * .95); fork = [-2.0, 3.6, -2.9]; B, D = [], []
    def mk(P, a, b, f): c = cr(np.array(P, float), 13); w = np.linspace(a, b, 13) * (.80 + .16 * np.sin(np.linspace(0, 11, 13) + P[0][0])); [B.append((c[i], c[i + 1], w[i], w[i + 1], .30)) or D.append((f, f)) for i in range(12)]
    mk([[-6.6, 9.4, -2.35], HEEL, [-3.9, 5.2, -2.9], fork], .66, .60, .90); mk([fork, [-1.2, 2.5, -2.0], [-.42, 1.72, -.72]], .46, .34, .95); mk([fork, [-3.0, 2.4, -2.4], top(3)], .48, .5, .95); mk([top(3), [-5.2, 1.7, -1.4], top(1)], .40, .36, .98); mk([top(3), [-6.2, 1.9, -3.0], top(6)], .34, .28, .98); mk([fork, [.2, 2.7, -3.2], [1.5, 2.0, -3.4], top(4)], .44, .42, .95); mk([top(4), [4.8, 1.5, -2.3], top(2)], .36, .34, .98); mk([top(4), [5.8, 1.7, -3.8], top(5)], .32, .28, .98); mk([[.2, 2.7, -3.2], [.6, 1.7, -4.6], top(7)], .36, .34, .98)
    for x, a, r in BUDS: c = at3(x, a, r * .30); t = np.array([0, -np.sin(a), np.cos(a)]); [B.append((c + d * r * (.42 + .16 * np.sin(x * 3)), c - d * r * .40, r * .84, r * .80, .25)) or D.append((1, 1)) for d in (np.array([1., 0, 0]), t)]
    F, lo, h = soft(B, .16, pad=.6, rough=lambda P: .16 * (noise(P * 1.1, 160) - .5)); m = skin(F, lo, h, 3000); ends = np.array([(b[0] + b[1]) / 2 for b in B]); i = cKDTree(ends).query(m['p'])[1]; d = np.array(D)[i, 0]; m['s'] = d; k = np.maximum(ss(1.6, 6.0, m['p'][:, 1]), .85 * ss(.45, 1.0, np.hypot(m['p'][:, 1] + 7.5175, m['p'][:, 2] + 2.7362) - 8))[:, None]; m['c'] = np.clip((np.array([.56, .60, .66]) * (1 - k) + np.array([.86, .79, .70]) * k) * (1 + .12 * (fbm(m['p'] * 1.2, 161, 2) - .5))[:, None], 0, 1); m['r'][:] = .44; return m
def tree():
    X = bed(); own = own_set(); E = ending(); L = []; f0 = FORK; f1 = G0 + UM * np.array([-21, 36, 1.5]); g = lambda q: G0 + UM * np.asarray(q, float); feet = []
    print('  own fibres (y, z):', X[own].round(2).tolist())
    def put_end(i, x, k=1.0, flip=1, lean=0.0, sub=None):          # the ending's own frame: the fibre's axis at (-7.52, -2.74), x along it
        m = dict(E) if sub is None else sub; p = m['p'] - [0, -7.517540966, -2.736161147]; p = p * [flip, 1, 1]; c, s = np.cos(lean), np.sin(lean); T = np.array([[1, 0, 0], [0, c, -s], [0, s, c]]); q = {**m, 'p': p @ T.T * UM * k + [x, *X[own[i]]], 'n': (m['n'] * [flip, 1, 1]) @ T.T}
        if flip < 0: q['f'] = m['f'][:, ::-1]
        h = (np.array([-7.4, 10.6, -2.2]) - [0, -7.517540966, -2.736161147]) * [flip, 1, 1]; h2 = (np.array([-6.35, 8.95, -2.40]) - [0, -7.517540966, -2.736161147]) * [flip, 1, 1]; h3 = (np.array([-9.4, 14.2, -1.5]) - [0, -7.517540966, -2.736161147]) * [flip, 1, 1]; q['who'] = np.full(len(q['p']), float(i)); L.append(q); feet.append([x, *X[own[i]], lean]); return [T @ v * UM * k + [x, *X[own[i]]] for v in (h2, h, h3)]
    a0 = put_end(0, .02); a1 = put_end(1, -.34, .90, 1, -.25); a2 = put_end(2, -.12, .90, 1, .50); zg = X[(np.abs(X[:, 1] + .08) < .30) & (X[:, 0] > -.32)]; zg = zg[np.argsort(-zg[:, 1])]
    tops = sorted([x for x in X if x[0] > -.36 and x[1] < .08 and x[1] > -.26], key=lambda x: -x[1])[:2]; gz = np.mean(tops, 0) if len(tops) == 2 else np.array([-.24, -.06]); zz, H, G_ = hill(); gz = np.array([0, min(G_, key=lambda z: abs(z + .08))]); gy = float(np.interp(gz[1], zz, H))      # (the groove between two fibres of the top layer: the way down to the deep one)
    tw = [([f0, f0 * .6 + f1 * .4 + [.0, .006, .004], f1, g([-15.2, 25.5, .2]), g([-11.8, 18.6, -.8]), a0[2], a0[1], a0[0]], 0, 0)]; feet.append([.30, *X[own[3]], 0]); feet.append([-.55, *X[own[4]], 0])
    m1 = np.array([-.215, .440, -.040]); m2 = np.array([-.030, .335, -.050]); m3 = np.array([-.400, .345, .330]); L_ = lambda p, q, t, up: p * (1 - t) + q * t + np.array(up)
    tw += [([f0, L_(f0, m1, .5, [0, .02, 0]), m1], 0, 9), ([m1, L_(m1, a1[2], .45, [-.03, .05, -.03]), a1[2] + [-.01, .04, 0], a1[1], a1[0]], .24, 1), ([m1, L_(m1, m2, .5, [0, .012, .0]), m2], .24, 9), ([f0, L_(f0, m3, .5, [-.015, .010, .01]), m3], 0, 9), ([m3, L_(m3, a2[2], .45, [-.02, .05, .04]), a2[2] + (a2[2] - a2[1]) * .3 + [0, .03, 0], a2[1], a2[0]], .24, 2),
           ([m2, L_(m2, np.array([.10, gy + .20, gz[1]]), .7, [-.01, .03, .0]), [.19, gy + .085, gz[1]], [.30, gy + .024, gz[1]], [.41, gy + .009, gz[1]], [.51, gy - .012, gz[1]], [.60, gy - .05, gz[1]]], .44, 3), ([m2, [.02, .27, -.26], [-.08, .10, -.52], [-.22, -.12, -.70], [-.36, -.36, -.72]], .44, 4), ([m1, [-.40, .43, -.24], [-.66, .28, -.46], [-.98, .10, -.60], [-1.3, -.05, -.66]], .24, 9), ([m3, [-.56, .20, .36], [-.80, .03, .30], [-1.06, -.10, .24], [-1.3, -.16, .20]], .24, 9), ([m2, [.12, .30, .02], [.33, .22, .02], [.52, .05, -.08], [.70, -.12, -.30]], .44, 9)]
    for j, (P, s0, who) in enumerate(tw):
        P = np.array(P, float); q = cr(P, 400); l = np.r_[0, np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))]; T = l[-1]; R = rng(90 + j); m = max(1, int(round(T / .27))); w = np.linspace(1.15, .85, m) * R.uniform(.8, 1.2, m); nd = np.r_[0, np.cumsum(w) / w.sum()] * T; nd[-1] = T - .0015; rows = sleeve_rows(.012, T, nd, (0, .0040, .0052, .011, .022, .044)); r = np.interp(rows, [0, .5 * T, T], [.0215, .0205, .0245] if j == 0 else [.0205, .0195, .0185] if j in (1, 3, 4) else [.0165, .0145, .0030 if who == 3 else .0130]); m = sleeve(along(q, l, rows), rows, nd, r, 200 + j, k=10, bump=True, gap=.0045)
        s1 = .86 if who != 9 else {1: .24, 3: .44, 4: .24}.get(j, .86); m['s'] = s0 + (s1 - s0) * m['s'] / T; m['who'] = np.full(len(m['p']), float(who)); L.append(m)
    # where it forks: bare for a moment, three ways
    for c, ds in ((f0, [way()[0][-60] - f0, tw[0][0][1] - f0, tw[1][0][1] - f0, tw[4][0][1] - f0]), (m1, [np.array(tw[i][0][1]) - m1 for i in (1, 2, 3, 8)]), (m2, [np.array(tw[i][0][1]) - m2 for i in (3, 6, 7, 10)]), (m3, [np.array(tw[i][0][1]) - m3 for i in (4, 5, 9)])):
        B = [(np.zeros(3), unit(d) * .022, .0135, .0120, .007) for d in ds]; F, lo, h = soft(B, .0028); m = skin(F, lo, h, 260, c=(.76, .62, .63), r=.46); m['p'] = m['p'] + c; m['s'] = np.full(len(m['p']), {0: 0, 1: .24, 2: .44}[0 if c is f0 else 1 if c is m1 or c is m3 else 2]); m['who'] = np.full(len(m['p']), 9.0); L.append(m)
    o = join(L); [o.pop(v, None) for v in ('an', 'near')]; save('feet', np.array(feet)); put('tree', o)

# ------------------------------------------------------------------ for the whole at one look: one nerve from the slice down to the muscle --
def link():
    C0 = ride()['C0']; ex = np.array(exit_place()); q = lambda x, y, z: np.array([-.21, .80, -.34]) + RS @ np.array([x, y, z]); out = q(ex[0] + .004, -.02, ex[1] + .012); P, S = way(); e = along(P, S, np.array([S[-1] - .0, S[-1] - .30, S[-1] - .75]))
    A = cr(np.array([q(ex[0] - .01, -.012, ex[1]), q(ex[0] + .002, -.024, ex[1] + .014), [-.215, .672, -.125], [-.325, .612, -.035], [-.405, .563, .065], [-.412, .524, .150], [-.386, .507, .188], FORK]), 70); L = []; R = rng(95); T, N, B = frames(A); t = np.linspace(0, 1, 70)
    for j in range(7): h = j * 2.4; rr = .0125 * np.sqrt(j) * (1 - ss(.80, .98, t)) * (1 + .1 * np.sin(t * 20 + j)) + 1e-4; r = np.full(70, .0080 if j else .0085) * (1 if j == 0 else 1) * (1 - (0 if j == 0 else 1) * ss(.86, .97, t) * .9) * (1 + .15 * np.abs(np.sin(t * 46 + j))); L.append(loft(A + N * (np.cos(h + 3 * t) * rr)[:, None] + B * (np.sin(h + 3 * t) * rr)[:, None], r, 6, c=np.array([.92, .86, .76]) * R.uniform(.88, 1.02), r=.34)); L[-1]['s'] = np.repeat(t, 6) if j == 0 else np.zeros(420) - 1
    o = join(L); o.pop('an', None); save('linkline', A); put('link', o)

# ================================================================ the shade, and out ==
@njit(cache=True)
def _walk(F, start, tri, n):                                       # an order of the triangles in which each uses the corners of the last ones
    m = F.shape[0]; done = np.zeros(m, np.uint8); out = np.empty(m, np.int64); left = start[1:] - start[:-1]; age = np.full(n, -1000000); st = np.empty(3 * m + 3, np.int64); sp = 0; o = 0; cur = 0; t = 0
    while o < m:
        while cur < m and done[cur]: cur += 1
        if cur == m: break
        v = F[cur, 0]
        while v >= 0:
            for q in range(start[v], start[v + 1]):
                f = tri[q]
                if done[f]: continue
                done[f] = 1; out[o] = f; o += 1
                for c in range(3):
                    w = F[f, c]; left[w] -= 1; st[sp] = w; sp += 1
                    if t - age[w] > 16: age[w] = t; t += 1
            best = -1; bp = -1
            for q in range(max(0, sp - 12), sp):
                w = st[q]
                if left[w] > 0:
                    p = 0
                    if t - age[w] + 2 * left[w] <= 16: p = t - age[w]
                    if p > bp: bp = p; best = w
            if best < 0:
                while sp > 0:
                    sp -= 1
                    if left[st[sp]] > 0: best = st[sp]; break
            v = best
    return out
def order(m, part=None):                                            # triangles that lie together follow one another (part: a number a triangle, its parts one after the other)
    f = m['f']; n = len(m['p']); c = m['p'][f].mean(1); lo, hi = c.min(0), c.max(0); g = ((c - lo) / (hi - lo).max() * 20).astype(int); part = np.zeros(len(f), int) if part is None else part; L = []
    for j in range(part.max() + 1):
        k = part == j; h = f[k][np.lexsort((g[k, 0], g[k, 1], g[k, 2]))]; e = h.ravel(); o = np.argsort(e, kind='stable'); start = np.r_[0, np.cumsum(np.bincount(e, minlength=n))]; L.append(h[_walk(h, start, o // 3, n)] if len(h) else h)
    f = np.concatenate(L); seen = np.full(n, -1, np.int64); u, i = np.unique(f.ravel(), return_index=True); v = u[np.argsort(i)]; seen[v] = np.arange(len(v)); return {k: (a[v] if k != 'f' else seen[f]) for k, a in m.items()}
def steps(A, wrap=65536):                                          # columns, each as steps from one point to the next, low bytes then high
    A = np.asarray(A).astype(np.int64); d = np.diff(A, axis=0, prepend=0); d = ((d + 32768) % 65536) - 32768; z = ((d << 1) ^ (d >> 63)).astype(np.uint16); return np.concatenate([np.r_[(z[:, k] & 255).astype('u1'), (z[:, k] >> 8).astype('u1')] for k in range(A.shape[1])])
def small(A): d = np.diff(np.asarray(A).astype(np.int64), axis=0, prepend=0); d = ((d + 128) % 256) - 128; return (((d << 1) ^ (d >> 63)) & 255).astype('u1').T.ravel()
def highs(F): f = F.ravel(); hw = np.r_[0, np.maximum.accumulate(f)[:-1] + 1]; d = (hw - f).astype(np.uint16); return np.r_[(d & 255).astype('u1'), (d >> 8).astype('u1')]
def pack(name, m, q, extra=(), META=None, part=None):
    """places to q of a unit; colour in 6 bits a part, roughness and shade in 5; extra: columns of whole numbers (its own)"""
    m = order(m, part); p = np.round(m['p'] / q).astype(int); lo = p.min(0); assert (p.max(0) - lo).max() < 65536 and len(p) < 65536, name; o = {name + '_p': steps(p - lo), name + '_i': highs(m['f']), name + '_c': small(np.c_[np.round(np.clip(m['c'], 0, 1) * 63), np.round(np.clip(m['r'], 0, 1) * 31), np.round(np.clip(m['ao'], 0, 1) * 31), np.round(np.clip(m['sun'], 0, 1) * 31)].astype(int))}
    for k, a in extra: o[name + '_' + k] = steps(np.round(a(m)).astype(int).reshape(len(p), -1))
    for k, a in o.items(): a.tofile(os.path.join(OUT, k + '.raw'))
    META[name] = dict(n=len(p), tris=len(m['f']), q=q, lo=lo.tolist(), extra=[k for k, _ in extra]); META[name].update({} if part is None else dict(parts=np.r_[0, np.cumsum(np.bincount(part))].tolist())); print(f"  {name}: {len(m['f'])} triangles, {len(p)} points"); return list(o)
def pic(name, im, q):
    f = os.path.join(OUT, name + '.webp'); im.save(f, 'WEBP', quality=q, method=6, exact=True); print(f'  {name}.webp {os.path.getsize(f) / 1024:.0f} kB')
def finish():
    KL = RS.T @ KEY; M = {}; names = []; P, S = way(); cut, wal, cel, abo, roo = get('cutm'), get('wall'), get('cell'), get('about'), get('roots'); kn = load('knobs'); kb = join([ball(k[:3], k[3], 5, 4) for k in kn if np.hypot(k[0], k[2]) < .5])
    a, b = exitL(); axL = {**get('axon')}; axL['p'] = (axL['p'] - OW()) @ RS; axL['n'] = axL['n'] @ RS; keep = axL['p'][axL['f']].mean(1)[:, 0] < a + .3; axc = only({k: axL[k] for k in ('p', 'n', 'f')}, keep)
    kc = dict(key=KL, reach=.34, rays=64); cut['p'] = S2L(cut['p']); cut['c'] = np.ones_like(cut['p']) * .8; shade(cut, (cel, abo, axc, kb), **kc); smooth_attr(cut, 'sun', 1); shade(cel, (cut, abo, kb, axc), **{**kc, 'reach': .20}); shade(abo, (cut, cel, axc), **{**kc, 'reach': .20}); shade(wal, (cut, roo), key=KL, reach=2.2, rays=64, lift=.01); shade(roo, (cut, wal), key=KL, reach=2.2, rays=64, lift=.01)
    names += pack('cut', cut, 2.4e-4, (('h', lambda m: m['p'][:, 1:2] * 0 + 32),), M); 
    names += pack('wall', wal, 8e-4, (), M); names += pack('roots', roo, 8e-4, (), M); names += pack('cell', cel, 1.2e-4, (('d', lambda m: np.c_[m['far'] * 200, np.minimum(m['thick'] * 1500, 250)]),), M); names += pack('about', abo, 2e-4, (), M)
    ax, ne, tr, mu, li = get('axon'), get('nerve'), get('tree'), get('muscle'), get('link'); cutW = {'p': L2W(cut['p']), 'f': cut['f']}; walW = {'p': L2W(wal['p']), 'f': wal['f']}
    sx = float(S[np.argmin(np.linalg.norm(P - EXIT, axis=1))]); kin, kout = KEY, turned(4.0, KEY)
    x1 = dict(ax); shade(x1, (ne, cutW, walW), key=kin, reach=.16); x2 = dict(ax); shade(x2, (ne, walW), key=kout, reach=.16); t = ss(sx - .2, sx + .5, ax['s']); ax['ao'] = x1['ao'] * (1 - t) + x2['ao'] * t; ax['sun'] = x1['sun'] * (1 - t) + x2['sun'] * t; names += pack('axon', ax, 1e-4, (('s', lambda m: m['s'] * 5000),), M)
    shade(ne, (ax, walW), key=kout, reach=.16, floor=.0); from scipy.spatial import cKDTree; near = S[cKDTree(P).query(ne['p'][ne['f']].mean(1))[1]]; cen = ne['p'][ne['f']].mean(1); ch = np.minimum(near / .4, 15).astype(int); az, el = np.radians(18), np.radians(14); eye = np.array([np.sin(az) * np.cos(el), np.sin(el), np.cos(az) * np.cos(el)]); lev = np.zeros(len(ch))
    for j in range(16): k = ch == j; d = ((cen[k] - at(near[k])) @ turned(.4 * j + .2, eye)) if k.any() else np.zeros(0); lev[k] = np.clip((.18 - d) / .045, 0, 7)
    names += pack('nerve', ne, 1.5e-4, (), M, ch * 8 + lev.astype(int)); pr = M['nerve']['parts']; pr += [pr[-1]] * (129 - len(pr)); M['nerve']['parts'] = pr[::8]   # in parts along the way, so that only those in the light are drawn
    shade(tr, (mu,), reach=.14); shade(mu, (tr,), reach=.12, rays=72); tr['ao'] = .30 + .70 * tr['ao']; tr['sun'] = .22 + .78 * tr['sun']; names += pack('tree', tr, 6e-5, (('s', lambda m: np.c_[m['s'] * 10000, m['who']]),), M); idf = mu['id'][mu['f'][:, 0]].astype(int); cen = mu['p'][mu['f']].mean(1); dep = np.bincount(idf, cen @ [0, .45, .89]) / np.maximum(np.bincount(idf), 1); near_ = np.argsort(np.argsort(-dep))[idf]; near_ = np.unique(near_, return_inverse=True)[1]   # the nearest fibre first: what it hides is not worked out
    names += pack('muscle', mu, 6e-5, (('u', lambda m: (m['uv'] - np.floor(m['uv'].min(0))) * 2048), ('k', lambda m: np.c_[m['id'], m['kind'], m['wk']])), M, near_)
    shade(li, (), reach=.05); names += pack('link', li, 1.5e-4, (('s', lambda m: m['s'] * 1000),), M)
    np.round(np.c_[kn[:, :7], kn[:, 7] / kn[:, 7].max()] * [10000, 10000, 10000, 100000, 100, 100, 100, 255]).astype('i2').tofile(os.path.join(OUT, 'knobs.raw')); r = ride()
    im = Image.open(os.path.join(OUT, 'cut.png')); a_ = np.asarray(im).astype(float); W = Image.fromarray(np.dstack([a_[..., :3], 128 + a_[..., 3] * 127 / 255]).astype('u1'), 'RGBA'); W = W.resize((1280, 808), Image.LANCZOS); pic('cut', W, 84)
    for k, q, n in (('white', 52, 1024), ('felt', 44, 1024), ('stripe', 70, 512), ('dots', 60, 512)): pic(k, Image.open(os.path.join(OUT, k + '.png')).convert('L').resize((n, n), Image.LANCZOS), q)
    from scipy.spatial.transform import Rotation
    nd = nodes(); T, N, B = frames(P, L2W([0, 1, 0]) - OW()); f4 = lambda x, d=5: np.asarray(x, float).round(d).tolist(); X = load('bedx')
    M['way'] = dict(L=float(r['L']), nodes=f4(nd), at=f4(at(nd)), exit=sx); M['ride'] = dict(q=f4(r['q'], 6), at=f4(r['at']), k=f4(r['k']), K=f4(r['K']), f=f4(r['f'])); M['C0'] = f4(r['C0'], 6); M['OW'] = f4(OW(), 6); M['RS'] = f4(Rotation.from_matrix(RS).as_quat(), 8); M['KZ'] = KZ; M['K0'] = K0; M['mid'] = f4(CELL, 6); M['tile'] = TILE; M['pic'] = [PX[0], PX[1] - PX[0], PZ[0], PZ[1] - PZ[0]]; M['feet'] = f4(load('feet')); M['bed'] = f4(X[np.argsort(X[:, 2])][:, :2]); M['own'] = 5; M['line'] = f4(load('linkline')[::3]); M['fork'] = f4(FORK); M['cutx'] = CUT
    M['files'] = names; json.dump(M, open(os.path.join(OUT, 'meta.json'), 'w'))

STAGES = [('face', face), ('tiles', tiles), ('striped', striped), ('plan', plan), ('body', body), ('cutmesh', cutmesh), ('wall', wall), ('nerve', nerve), ('muscle', muscle), ('tree', tree), ('link', link), ('finish', finish)]
if __name__ == '__main__':
    import time
    want = sys.argv[1:]
    for k, f in STAGES:
        if not want or k in want: t = time.time(); f(); print(f'{k}: {time.time() - t:.0f} s', flush=True)
