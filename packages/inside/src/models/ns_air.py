"""The inside of the nose the way goes through, as one piece from the nostril to the throat: the hollow the flu story's cut head has (packages/infection/data/head.bin; its walls, floor, roof and outline are kept to a tenth of a
millimetre where the cut face meets them), with folds of our own in it, for that story's hang even from end to end and shut one out of the passage. The lower fold is a long rounded ridge that hangs from the side wall and curls down,
its rear end lobed; the middle one a leaf whose lower edge climbs towards the throat, where it runs out on the side wall, so that from behind one looks under it; the partition between the two sides of the nose. Shapes and sizes after
anatomy books (Gray 1918, figs. 854-856: the lower fold about 4.5 cm long, the middle about 4) and pictures of healthy noses through an endoscope (colour, wetness: PMC11986688, PMC11585926, looked at, not copied). Nobody's own nose.
Axes: x forward to back (the face looks to -x), y up, z out of the cut (the half that is there lies at z < 0); centimetres, that story's own.
  python ns_air.py base    the hollow without its folds, kept in $NS_WORK        python ns_air.py field   what models/ns_cut.py asks of it: how far each place about the cut is from the lining
  python ns_air.py net     the nets and their light (then ns_cut.py pack)        python ns_air.py air     what stands behind the lawn: this passage seen from our cell, by direction, out of focus"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import ns_cut as C
from ns_cut import *
SITE = np.array([-2.4714, 1.147528, -1.0532])   # (the place, as models/ns_cut.py finds it)
GB = (.03, np.array([-7.6, -1.0, -2.40]), (284, 204, 87))   # (the hollow's own grid: step, from where, how many)

# ------------------------------------------------------------------------------- that story's hollow --
def base():
    """of each place how far out of that story's walls it is (cm; above nought: air) with its folds taken away, and the colour of the nearest wall"""
    d = gzip.decompress(open(os.path.join(GIVER, 'head.bin'), 'rb').read()); n = struct.unpack('<I', d[4:8])[0]; h = json.loads(d[8:8 + n]); at = (8 + n + 3) // 4 * 4; H = h['meshes']['wall'][0]; T = {'s16': np.int16, 'i16': np.int16, 'u16': np.uint16, 'u32': np.uint32, 'u8': np.uint8}; g = lambda q: np.frombuffer(d, T[H['arrays'][q][2]], H['arrays'][q][1], at + H['arrays'][q][0])
    V, I, col = C.head(); a = g('aN').reshape(-1, 2) / 32767.; nz = 1 - np.abs(a).sum(1); t = np.maximum(-nz, 0)[:, None]; vn = norm(np.c_[a + np.where(a < 0, t, -t), nz]); bake_ = g('aBake').reshape(-1, 4) / 255.
    A, B, D = V[I[:, 0]], V[I[:, 1]], V[I[:, 2]]; ar = np.linalg.norm(np.cross(B - A, D - A), axis=1); mid = (A + B + D) / 3; ok = (mid[:, 0] > -8.2) & (mid[:, 0] < 1.6) & (mid[:, 1] > -1.1) & (mid[:, 1] < 5.6) & ~((mid[:, 0] > -1.7) & (mid[:, 1] > 3.3) & (mid[:, 0] > -1.75 + .0 * mid[:, 1]) & (mid[:, 1] > 3.32)); r = rng(1); t = r.choice(np.flatnonzero(ok), 1600000, p=ar[ok] / ar[ok].sum()); u, v = r.random((2, len(t))); f = u + v > 1; u[f], v[f] = 1 - u[f], 1 - v[f]; w = np.stack([1 - u - v, u, v], 1)[..., None]
    mix_ = lambda a: (np.stack([a[I[t, q]] for q in range(3)], 1) * w).sum(1); X, N, K, L = mix_(V), norm(mix_(vn)), mix_(col), mix_(bake_[:, :2]); tree = cKDTree(X); st, lo, dim = GB; ax = [lo[q] + st * np.arange(dim[q]) for q in range(3)]
    def ask(P):
        dd, ii = tree.query(P, k=6, workers=2); d = ((P[:, None] - X[ii]) * N[ii]).sum(-1).mean(1); return np.where(dd[:, 0] < .04, d, np.sign(d) * dd[:, 0]), K[ii].mean(1), L[ii].mean(1)
    F = np.zeros(dim, np.float32); P = np.stack(np.meshgrid(*[a[::3] for a in ax], indexing='ij'), -1); R, KK, LL = ask(P.reshape(-1, 3)); R = R.reshape(P.shape[:3]); KK = KK.reshape(P.shape[:3] + (3,)); LL = LL.reshape(P.shape[:3] + (2,)); say('coarse', R.shape)
    for i in range(dim[0]):
        j, k = [q.ravel() for q in np.meshgrid(np.arange(dim[1]), np.arange(dim[2]), indexing='ij')]; e = ndimage.map_coordinates(R, [np.full(j.shape, i / 3), j / 3, k / 3], order=1, mode='nearest'); m = np.abs(e) < .16; e[m] = ask(np.stack([np.full(m.sum(), ax[0][i]), ax[1][j[m]], ax[2][k[m]]], 1))[0]; F[i] = e.reshape(dim[1:])
    np.savez(f'{WORK}/air_story.npz', F=F, K=KK.astype(np.float32), L=LL.astype(np.float32)); say('that story\'s hollow', F.min(), F.max())
def carved():
    """its folds gone: behind them the side wall as it would be without them (W, ns_cut.py field), between just over the floor and the narrow part under the roof"""
    st, lo, dim = GB; F = np.load(f'{WORK}/air_story.npz')['F'].astype(float); W = np.load(f'{WORK}/field.npz')['W'] * 1e-4 + SITE[2]; x, y, z = [lo[q] + st * np.arange(dim[q]) for q in range(3)]; W = ndimage.gaussian_filter(W, 5.); X, Y = np.meshgrid(x, y, indexing='ij'); w = C.table(W, X - SITE[0], Y - SITE[1]); gx, gy = np.gradient(w, st); s = 1 / np.sqrt(1 + gx * gx + gy * gy)
    side = np.minimum(np.minimum(Y + .13, 3.42 - .10 * np.maximum(X + 2.4, 0) - Y), np.minimum(X + 6.35, -.85 - X)); a = np.minimum((z[None, None] - w[..., None]) * s[..., None], side[..., None]); a = np.minimum(a, .35); G = smax(F, a, .07); G += (a - G) * smoothstep(.02, .30, side)[..., None] * smoothstep(.33, .15, a) * smoothstep(-3.3, -3.9, X)[..., None]; np.savez(f'{WORK}/air_base.npz', F=ndimage.gaussian_filter(G, 1.1).astype(np.float32), S=F.astype(np.float32)); say('carved', (G > 0).mean())

# --------------------------------------------------------------------------------------- the folds --
XT = np.arange(-7., .6, .01)
def knots(*rows):
    from scipy.interpolate import PchipInterpolator
    a = np.array(rows, float); return np.stack([PchipInterpolator(a[:, 0], a[:, q])(np.clip(XT, a[0, 0], a[-1, 0])) for q in range(1, a.shape[1])], 1)
# the lower one along the head: x, its body's middle (y, z), half as high, half as thick, how it leans; its root's height, how thick that is
LOWT = knots((-5.85, .26, -.66, .36, .26, .10, .72, .12), (-5.3, .31, -.66, .48, .31, .14, .80, .14), (-4.4, .39, -.68, .57, .35, .20, .88, .15), (-3.4, .43, -.72, .62, .365, .26, .93, .16), (-2.47, .44, -.77, .62, .365, .28, .965, .165), (-1.95, .42, -.81, .58, .35, .25, .93, .16), (-1.55, .40, -.89, .50, .32, .12, .84, .15), (-1.3, .40, -.93, .42, .29, .0, .78, .13)); LOW_ = (-5.75, -.70, .40, .25)
# (behind our cut, x over -2.2, where nothing is cut, its tail: ever thinner and closer to the side wall, into which it runs out at the passage's rear end)
def after(T, x0, x1, *rows): w = smoothstep(x0, x1, XT)[:, None]; return T * (1 - w) + knots(*rows) * w
LOWT = after(LOWT, -2.2, -1.9, (-2.3, .44, -.78, .61, .36, .28, .96, .165), (-1.95, .46, -.85, .55, .325, .26, .93, .155), (-1.6, .50, -.97, .45, .265, .20, .88, .135), (-1.25, .555, -1.15, .32, .185, .12, .82, .10), (-.95, .60, -1.33, .20, .11, .05, .75, .04), (-.65, .63, -1.50, .10, .05, .0, .70, -.06))
# the middle one: where its leaf hangs from (y, z), half way (y, z), its lower edge's middle (y, z), how thick there and above
MIDT = knots((-5.2, 3.12, -.36, 2.90, -.36, 2.62, -.42, .11, .09), (-4.7, 3.42, -.42, 2.75, -.40, 2.10, -.47, .19, .11), (-4.0, 3.60, -.46, 2.65, -.42, 1.77, -.52, .235, .12), (-3.2, 3.60, -.48, 2.62, -.43, 1.74, -.55, .245, .12), (-2.6, 3.5, -.56, 2.68, -.47, 1.83, -.58, .235, .12), (-2.15, 3.25, -.80, 2.70, -.58, 2.02, -.66, .215, .125), (-1.75, 2.95, -1.12, 2.66, -.86, 2.28, -.88, .18, .125), (-1.45, 2.80, -1.35, 2.62, -1.20, 2.45, -1.12, .13, .11)); MID_ = (-4.95, -1.12)
MIDT = after(MIDT, -2.2, -1.9, (-2.3, 3.33, -.72, 2.70, -.55, 1.97, -.64, .215, .125), (-1.95, 3.10, -.95, 2.66, -.74, 2.12, -.80, .185, .12), (-1.6, 2.87, -1.17, 2.58, -1.03, 2.27, -1.03, .135, .10), (-1.3, 2.72, -1.25, 2.52, -1.19, 2.37, -1.18, .085, .07), (-1.0, 2.60, -1.30, 2.50, -1.28, 2.43, -1.28, .04, .04))
# the upper one, half as long: a low ridge over the middle one's rear half: y, z where it hangs from, y, z its edge, how thick
UPT = knots((-3.55, 3.95, -.40, 3.70, -.40, .05), (-3.1, 3.98, -.44, 3.66, -.44, .085), (-2.6, 3.92, -.50, 3.58, -.50, .10), (-2.2, 3.78, -.58, 3.45, -.60, .095), (-1.9, 3.50, -.70, 3.25, -.76, .07), (-1.7, 3.25, -.9, 3.1, -.95, .04)); UP_ = (-3.45, -1.75)
@jit
def tab(T, x, q): i = min(max((x + 7.) * 100., 0.), len(T) - 1.001); k = int(i); return T[k, q] * (1 - i + k) + T[k + 1, q] * (i - k)
@jit
def smin_(a, b, k): h = max(k - abs(a - b), 0.) / k; return min(a, b) - h * h * k * .25
@jit
def seg(y, z, ya, za, yb, zb, ex, ra, rb): u = yb - ya; v = zb - za; t = min(max(((y - ya) * u + (z - za) * v) / (u * u + v * v + 1e-9), 0.), 1.); return np.sqrt((y - ya - t * u) ** 2 + (z - za - t * v) ** 2 + ex * ex) - ra - (rb - ra) * t
@jit
def lower(T, x, y, z):
    """how far outside the lower fold (cm)"""
    x = x + .03 * np.sin(y * 7. + 1.) ; t = min(max(x, LOW_[0]), LOW_[1]); l = LOW_[2] if x < t else LOW_[3]; e = (x - t) / l; yc = tab(T, t, 0); zc = tab(T, t, 1); h = tab(T, t, 2); w = tab(T, t, 3); a = tab(T, t, 4); c = np.cos(a); s = np.sin(a); u = (y - yc) * c - (z - zc) * s; v = (z - zc) * c + (y - yc) * s; k0 = np.sqrt((u / h) ** 2 + (v / w) ** 2 + e * e); k1 = np.sqrt((u / h ** 2) ** 2 + (v / w ** 2) ** 2 + (e / l) ** 2) + 1e-6; d = k0 * (k0 - 1) / k1
    yr = tab(T, t, 5); r = tab(T, t, 6); g = seg(y, z, yr - .03, zc + .06, yr + .02, -1.75, max(abs(x - t) - .1, 0.), r, r + .03); d = smin_(d, g, .17)
    # (a little uneven about our cut, long shallow furrows along it; its tail is smooth)
    q = ss(-3.2, -1.7, x) * ss(-1.9, -2.2, x); o = 1. - .6 * ss(-2.2, -1.8, x); d -= o * .018 * np.sin(x * 2.1 + 1.3 * np.sin(y * 3.) + .4) * np.sin(y * 4.3 + 1.1 * np.sin(x * 1.7) + z * 3.) + .034 * q * np.sin(x * 7.2 + 2.2 * np.sin(y * 4.1 + 1.) + .5) * np.sin(y * 8.1 + 1.5 * np.sin(x * 3.7) + z * 6. + .8) + o * .010 * np.sin(y * 13. + 1.4 * np.sin(x * 2.4) + z * 9.); return d
@jit
def middle(T, x, y, z):
    x = x + .05 * np.sin(y * 4.); t = min(max(x, MID_[0]), MID_[1]); e = x - t; r = tab(T, t, 6); q = tab(T, t, 7); d = smin_(seg(y, z, tab(T, t, 0), tab(T, t, 1), tab(T, t, 2), tab(T, t, 3), e, q, q), seg(y, z, tab(T, t, 2), tab(T, t, 3), tab(T, t, 4), tab(T, t, 5), e, q, r), .15); return d - .014 * np.sin(x * 4.1 + 1.5 * np.sin(y * 3.)) * np.sin(y * 5.3 + 1.) - .008 * np.sin(x * 9. + y * 3.)
@jit
def upper(x, y, z): t = min(max(x, UP_[0]), UP_[1]); r = tab(UPT, t, 4); return seg(y, z, tab(UPT, t, 0), tab(UPT, t, 1), tab(UPT, t, 2), tab(UPT, t, 3), x - t, r, r)
@jit
def grid3(F, x, y, z):
    """that hollow's grid, smooth"""
    a = min(max((x + 7.6) / .03, 1.), 281.99); b = min(max((y + 1.0) / .03, 1.), 201.99); c = min(max((z + 2.40) / .03, 1.), 84.99); i = int(a + .5); j = int(b + .5); k = int(c + .5); u = a - i; v = b - j; w = c - k; s = 0.
    for p in range(3):
        wa = .5 * (.5 - u) ** 2 if p == 0 else .75 - u * u if p == 1 else .5 * (.5 + u) ** 2
        for q in range(3):
            wb = .5 * (.5 - v) ** 2 if q == 0 else .75 - v * v if q == 1 else .5 * (.5 + v) ** 2
            for r in range(3): s += wa * wb * (.5 * (.5 - w) ** 2 if r == 0 else .75 - w * w if r == 1 else .5 * (.5 + w) ** 2) * F[i + p - 1, j + q - 1, k + r - 1]
    return s
@jit
def plain(B, x, y, z):
    """the hollow with nothing in it"""
    return grid3(B, x, y, z)
@jit
def hollow(B, TL, TM, x, y, z):
    """how far each place is out of the lining (cm; above nought: air), folds and all; level where our cell lies"""
    d = plain(B, x, y, z); own = ss(-6.6, -6.1, x) * ss(-.40, -.65, x)
    if own > 0.: e = smin_(smin_(d, lower(TL, x, y, z), .10), middle(TM, x, y, z), .10); e = smin_(e, upper(x, y, z), .12); d += (e - d) * own
    r = np.sqrt((x - SITE[0]) ** 2 + (y - SITE[1]) ** 2 + (z - SITE[2]) ** 2)
    if r < .5: d += (y - SITE[1] - d) * ss(.5, .12, r)
    return d
def tables(): return np.load(f'{WORK}/air_base.npz')['F'].astype(np.float64), LOWT, MIDT
@par
def on_grid(B, TL, TM, AX, LO_, ST, LN, F):
    for i in nb.prange(F.shape[0]):
        for j in range(F.shape[1]):
            for k in range(F.shape[2]): z = LO_[2] + ST * k; x = LO_[0] + ST * i + LN * z; y = LO_[1] + ST * j; F[i, j, k] = 1e4 * hollow(B, TL, TM, SITE[0] + 1e-4 * (x * AX[0, 0] + z * AX[2, 0]), SITE[1] + 1e-4 * y, SITE[2] + 1e-4 * (x * AX[0, 2] + z * AX[2, 2]))
def field():
    """field.npz as models/ns_cut.py reads it: the distances on its own leaning grid (um)"""
    old = np.load(f'{WORK}/field.npz'); F = np.zeros(DIM); B, TL, TM = tables(); p = SITE; say('the place lies', round(1e4 * hollow(B, TL, TM, *p)), 'um out; before it is levelled', round(1e4 * (min(smin_(plain(B, *p), lower(TL, *p), .1), middle(TM, *p)))), 'um'); on_grid(B, TL, TM, AXES, LO, STEP, LEAN, F); K = old['K']; np.savez(f'{WORK}/field.npz', F=F.astype(np.float32), at=SITE, W=old['W'], K=K); say('field', F.min().round(), F.max().round())

# ----------------------------------------------------------------------------------------- the nets --
END = (-7.42, .52); BACK = lambda y: -2.28 + .44 * y   # (where our piece begins and ends along the head; the rear edge of the partition, aslant as it is)
@jit
def partition(x, y): return -.145 + .022 * np.sin(x * 1.1 + .5) * np.sin(y * .9 + .4) + .008 * np.sin(x * 3.3 + y * 2.)   # (it is hardly ever quite straight)
@jit
def between(x, y, z): u = max(x - (-2.28 + .44 * y + .05 * np.sin(y * 1.9)) + .10, 0.); v = max(partition(x, y) + .10 - z, 0.); return np.sqrt(u * u + v * v) - .10   # (how far outside the partition, its rear edge round)
@jit
def halved(B, TL, TM, x, y, z): return smin_(hollow(B, TL, TM, x, y, z), between(x, y, z), .05 + .27 * ss(.40, .05, y) + .50 * ss(2.4, 3.1, y) * ss(-2.1, -1.4, x))   # (the hollow with the partition in it, which spreads where it stands on the floor and, more, where it meets the roof)
def warp(lo, hi, a=.0085, b=.017, cap=.046):
    """places along one axis, close together about ours, further apart further off"""
    r = [0.]
    while r[-1] < max(hi, -lo): r.append(r[-1] + min(a + b * r[-1], cap))
    r = np.array(r); q = np.concatenate([-r[r < -lo][:0:-1], r[r < hi]]); return np.concatenate([[lo], q, [hi]])
@par
def fill_(B, TL, TM, X, Y, Z, F):
    for i in nb.prange(len(X)):
        for j in range(len(Y)):
            for k in range(len(Z)): F[i, j, k] = hollow(B, TL, TM, X[i], Y[j], Z[k])
AX_ = AXES.copy()
@jit
def full(B, TL, TM, F, x, y, z, how=0):
    """that hollow with the fine unevenness models/ns_cut.py gives its skin (the same words: near the cut the very same numbers)"""
    if how == 2: return halved(B, TL, TM, x, y, z)
    d = hollow(B, TL, TM, x, y, z); dx = 1e4 * (x - SITE[0]); dy = 1e4 * (y - SITE[1]); dz = 1e4 * (z - SITE[2]); u = AX_[0, 0] * dx + AX_[0, 2] * dz; w = AX_[2, 0] * dx + AX_[2, 2] * dz; r = np.sqrt(u * u + dy * dy + w * w); q = u - LEAN * w
    m = min(min(min(q - LO[0], LO[0] + STEP * (DIM[0] - 1) - q), min(dy - LO[1], LO[1] + STEP * (DIM[1] - 1) - dy)), min(w - LO[2], LO[2] + STEP * (DIM[2] - 1) - w)); o = min(max((m - 400.) / 1600., 0.), 1.)
    if o > 0.: d += (1e-4 * skin(F, u, dy, w) - d) * o * min(max((-z - .02) / .12, 0.), 1.)
    return d + plain(B, x, y, z) - hollow(B, TL, TM, x, y, z) if how == 1 else d
@par
def onto(B, TL, TM, F, P, N, flat_):
    """each corner back onto the skin itself (one at the cut's or the seam's edge moves in its plane alone), and which way that faces. flat_: 0 free, 1 in the cut of the head, 2 across the head, 3 in our own cut; 4 onto the side wall as it is without its folds; 5 to 7 as 0 to 2, onto the partition"""
    for i in nb.prange(len(P)):
        w = 1 if flat_[i] == 4 else 2 if flat_[i] > 4 else 0
        for turn in range(7):
            x, y, z = P[i]; e = .004; d = full(B, TL, TM, F, x, y, z, w); g = np.array([full(B, TL, TM, F, x + e, y, z, w) - full(B, TL, TM, F, x - e, y, z, w), full(B, TL, TM, F, x, y + e, z, w) - full(B, TL, TM, F, x, y - e, z, w), full(B, TL, TM, F, x, y, z + e, w) - full(B, TL, TM, F, x, y, z - e, w)]) / (2 * e)
            if turn == 6: N[i] = g / (np.sqrt((g * g).sum()) + 1e-9); break
            if flat_[i] == 1 or flat_[i] == 6: g[2] = 0.
            if flat_[i] == 2 or flat_[i] == 7: g[0] = 0.
            if flat_[i] == 3: g -= AX_[2] * (AX_[2] * g).sum()
            P[i] -= g * (min(max(d, -.03), .03) / max((g * g).sum(), .15))
def split(m, val, at=None):
    """a net cut in two where val goes through nought, the new corners shared by both: (under, over)"""
    o = val < 0; P = [m.pos]; N = [m.nrm]; n = len(m.pos); seam = {}; pn = []; nn = []; A = m.idx[o[m.idx].all(1)].tolist(); B_ = m.idx[(~o[m.idx]).all(1)].tolist()
    def mid(a, b):
        nonlocal n
        k = (min(a, b), max(a, b))
        if k not in seam: t = val[k[0]] / (val[k[0]] - val[k[1]]); pn.append(m.pos[k[0]] * (1 - t) + m.pos[k[1]] * t); nn.append(m.nrm[k[0]] * (1 - t) + m.nrm[k[1]] * t); seam[k] = n; n += 1
        return seam[k]
    for t in m.idx[o[m.idx].any(1) & ~o[m.idx].all(1)]:
        for side, L in ((True, A), (False, B_)):
            r = []
            for e in range(3):
                a, b = int(t[e]), int(t[(e + 1) % 3])
                if o[a] == side: r.append(a)
                if o[a] != o[b]: r.append(mid(a, b))
            L += [[r[0], r[e], r[e + 1]] for e in range(1, len(r) - 1)]
    P = np.concatenate([m.pos, np.array(pn).reshape(-1, 3)]); N = norm(np.concatenate([m.nrm, np.array(nn).reshape(-1, 3)])); f = lambda L: tidy(Mesh(P, np.array(L, np.int64).reshape(-1, 3), N)); return f(A), f(B_)
def slimmer(m, tris, near=True):
    """fewer triangles, small about our cell and larger further off: thinned out in a space drawn together with the distance; the edges stay as they are"""
    if m.tris <= tris: return m
    from meshoptimizer._loader import lib
    import ctypes as Q
    d = m.pos - SITE; r = np.linalg.norm(d, axis=1)[:, None]; p = np.ascontiguousarray(d / np.maximum(r, 1e-6) * np.log1p(r / (.55 if near else 9.)), np.float32); a = np.ascontiguousarray(m.nrm, np.float32); w = np.array([.35, .35, .35], np.float32); fn = lib.meshopt_simplifyWithAttributes; fp, up, z = Q.POINTER(Q.c_float), Q.POINTER(Q.c_uint), Q.c_size_t; fn.argtypes = [up, up, z, fp, z, z, fp, z, fp, z, Q.c_void_p, z, Q.c_float, Q.c_uint, Q.c_void_p]; fn.restype = z
    i = np.ascontiguousarray(m.idx, np.uint32).ravel(); o = np.zeros_like(i); c = lambda q, t: q.ctypes.data_as(t); n = fn(c(o, up), c(i, up), i.size, c(p, fp), len(p), 12, c(a, fp), 12, c(w, fp), 3, None, tris * 3, .2, 1, None); return tidy(Mesh(m.pos, o[:n].reshape(-1, 3).astype(np.int64), m.nrm))
def made(F3, X, Y, Z):
    v, f, _, _ = measure.marching_cubes(F3, 0., allow_degenerate=False); P = np.stack([np.interp(v[:, q], np.arange(len(a)), a) for q, a in enumerate((X, Y, Z))], 1); N = np.zeros_like(P); return P, f.astype(np.int64)
def facing_(P, f, N):
    fn = np.cross(P[f[:, 1]] - P[f[:, 0]], P[f[:, 2]] - P[f[:, 0]]); return f[:, ::-1] if ((fn * N[f].mean(1)).sum(1) < 0).mean() > .5 else f
def net():
    B, TL, TM = tables(); X = SITE[0] + warp(END[0] - SITE[0], END[1] - SITE[0]); Y = SITE[1] + warp(-.94 - SITE[1], 4.95 - SITE[1]); Z = SITE[2] + warp(-1.34, 0. - SITE[2]); say('grid', len(X), len(Y), len(Z)); F3 = np.zeros((len(X), len(Y), len(Z))); fill_(B, TL, TM, X, Y, Z, F3); P, f = made(F3, X, Y, Z)
    def finish(P, f, tris, tm=TM, tl=TL, least=2000):
        fl = np.where(np.abs(P[:, 2]) < 1e-6, 1, np.where((np.abs(P[:, 0] - X[0]) < 1e-6) | (np.abs(P[:, 0] - X[-1]) < 1e-6), 2, 0)); N = np.zeros_like(P); onto(B, tl, tm, F_, P, N, fl); f = facing_(P, f, N); return pieces(Mesh(P, f, N), least)
    m = finish(P, f, 0); say('whole', m.tris, len(m.pos))
    # the front of the lower fold, that sinks away: all of it before our cut, to where it runs out on the side wall
    # (it ends where the fold stands out of the plain wall by a hair, so that its cut runs out to nothing at both ends)
    def off(P): a = np.array([lower(TL, *p) for p in P]); b = np.array([middle(TM, *p) for p in P]); return np.where((a < .45) & (a < b + .05), .04 - 1e1 * np.array([plain(B, *p) - hollow(B, TL, TM, *p) for p in P]), 1.)
    q = (m.pos - SITE) @ AXES.T; ahead = np.maximum(-q[:, 2], off(m.pos)); ahead = np.where(m.pos[:, 0] < SITE[0] - 1.6, 1., ahead); rest, front = split(m, -ahead); front, _ = (front, 0) if front.tris < rest.tris else (rest, front); rest = rest if front is not rest else _; front = pieces(front, 300); say('rest', rest.tris, 'front', front.tris)
    # what stands behind that: the side wall without the fold
    far_ = np.array(TL); far_[:, 1:4:1] = far_[:, 1:4]; K = (X > SITE[0] - .7) & (X < .1); K2 = (Y > -.5) & (Y < 1.9); K3 = Z < -.6; X2, Y2, Z2 = X[K], Y[K2], Z[K3]; F2 = np.zeros((len(X2), len(Y2), len(Z2)))
    for i, x in enumerate(X2):
        for j, y in enumerate(Y2):
            for k, z in enumerate(Z2): F2[i, j, k] = min(plain(B, x, y, z), 9.)
    P2, f2 = made(F2, X2, Y2, Z2); N2 = np.zeros_like(P2); eps = .004; fld = lambda p: plain(B, *p)
    onto(B, TL, TM, F_, P2, N2, np.full(len(P2), 4))
    N2 = norm(N2); f2 = facing_(P2, f2, N2); h = Mesh(P2 - N2 * .0006, f2, N2); q2 = (h.pos - SITE) @ AXES.T; e2 = off(h.pos) - .03; healed, _ = split(h, np.maximum(-q2[:, 2] - .05, e2)); healed = pieces(healed, 200); say('healed', healed.tris)
    np.savez(f'{WORK}/air_net0.npz', **{f'{n}{q}': getattr(a, q) for n, a in (('w', rest), ('f', front), ('h', healed)) for q in ('pos', 'idx', 'nrm')})
def slim():
    z = np.load(f'{WORK}/air_net0.npz'); B, TL, TM = tables(); R = {}
    for n, tris in (('w', 34000), ('f', 6000), ('h', 1600)):
        m = slimmer(Mesh(z[n + 'pos'], z[n + 'idx'], z[n + 'nrm']), tris); P = np.asarray(m.pos, float).copy(); N = np.asarray(m.nrm, float).copy()
        if n != 'h': fl = np.where(np.abs(P[:, 2]) < 1e-5, 1, np.where((np.abs(P[:, 0] - END[0]) < 1e-5) | (np.abs(P[:, 0] - END[1]) < 1e-5), 2, np.where(np.abs((P - SITE) @ AXES[2]) < 2e-5, 3, 0))); onto(B, TL, TM, F_, P, N, fl)
        R[n] = Mesh(P, m.idx, N); say(n, z[n + 'idx'].shape[0], '->', m.tris, 'triangles', len(P), 'corners')
    # the partition with its feet on the floor and under the roof: what of the two together stands out into the passage, a hair of the floor and roof with it
    xs = np.r_[np.arange(END[0], -3.4, .11), np.arange(-3.4, .5, .05)]; ys = np.arange(-.94, 4.951, .055); zs = np.r_[np.arange(-1.1, -.34, .05), np.arange(-.34, -.001, .0243), 0.]; G = np.zeros((len(xs), len(ys), len(zs)))
    for i, x in enumerate(xs):
        for j, y in enumerate(ys):
            for k, z_ in enumerate(zs): G[i, j, k] = halved(B, TL, TM, x, y, z_)
    P, f = made(G, xs, ys, zs); fl = np.where(np.abs(P[:, 2]) < 1e-6, 6, np.where(np.abs(P[:, 0] - xs[0]) < 1e-6, 7, 5)); N = np.zeros_like(P); onto(B, TL, TM, F_, P, N, fl); m = Mesh(P, facing_(P, f, N), N)
    a, b = split(m, np.array([hollow(B, TL, TM, *p) for p in P]) - .004); m = pieces(b, 300); m = slimmer(m, 4200, False); P = np.asarray(m.pos, float).copy(); N = np.asarray(m.nrm, float).copy(); onto(B, TL, TM, F_, P, N, np.where(np.abs(P[:, 2]) < 1e-5, 6, np.where(np.abs(P[:, 0] - xs[0]) < 1e-5, 7, 5))); R['s'] = Mesh(P + N * .0005 * (np.abs(P[:, 2:]) > 1e-5), m.idx, N); say('partition', len(f), '->', m.tris)
    # a patch of rings about our cell, on the kept side of the cut, each ring 1.09 times as wide as the last (its corners in the cut's own axes, um)
    rr = [0.]; q = 2.
    while q < 2100.: rr.append(q); q *= 1.09
    na = 44; th = np.linspace(0, np.pi, na + 1); th = th - .16 * np.sin(2 * th); r_, t_ = np.meshgrid(rr, th, indexing='ij'); x = r_ * np.cos(t_); z_ = -r_ * np.sin(t_); z_[:, [0, -1]] = 0; P = np.stack([x, np.zeros_like(x), z_], -1).reshape(-1, 3); on_skin(F_, P); i, j = np.mgrid[0:len(rr) - 1, 0:na]; a = (i * (na + 1) + j).ravel(); b = a + na + 1; f = np.concatenate([np.stack([a, b, a + 1], 1), np.stack([a + 1, b, b + 1], 1)]); N = np.zeros_like(P); settle_(F_, W_, P.copy(), N, 0, np.zeros(len(P), bool)); fn = np.cross(P[f[:, 1]] - P[f[:, 0]], P[f[:, 2]] - P[f[:, 0]]); f = f[np.linalg.norm(fn, axis=1) > 1e-6]; R['p'] = Mesh(P, facing_(P, f, N), N)
    # (all else ends in a circle about it, and a band of triangles goes from its last ring to the corners of that circle, a hair past them)
    m = R['w']; at_ = lambda m: ((m.pos - SITE) * 1e4 @ AXES.T); q = at_(m); d = np.linalg.norm(q, axis=1); _, m = split(m, np.where(q[:, 2] < 1., d, 1e5) - 2150.); q = at_(m); d = np.linalg.norm(q, axis=1); P, N = np.asarray(m.pos, float).copy(), np.asarray(m.nrm, float).copy(); k = d < 2500.; P1, N1 = P[k], N[k]; onto(B, TL, TM, F_, P1, N1, np.where(np.abs(q[k, 2]) < .5, 3, 0)); P[k], N[k] = P1, N1; m = tidy(Mesh(P, m.idx, N)); R['w'] = m
    q = at_(m); e = np.sort(np.concatenate([m.idx[:, [0, 1]], m.idx[:, [1, 2]], m.idx[:, [2, 0]]]), axis=1); e, c = np.unique(e, axis=0, return_counts=True); k = np.unique(e[c == 1]); k = k[(np.linalg.norm(q[k], axis=1) < 2190.) & (np.linalg.norm(q[k], axis=1) > 2100.) & (q[k, 2] < 1.)]; th2 = np.arctan2(np.abs(q[k, 2]), q[k, 0]); o = np.argsort(th2); k = k[o]; th2 = th2[o]; p = R['p']; out = np.where(np.linalg.norm(p.pos, axis=1) > rr[-1] * .97)[0]; th1 = np.arctan2(np.abs(p.pos[out, 2]), p.pos[out, 0]); o = np.argsort(th1); out = out[o]; th1 = th1[o]; far_ = q[k] * [1.004, 1, 1.004] - [0, .8, 0]; far_[:, 2] = np.minimum(far_[:, 2], 0); n0 = len(p.pos); f = []; i = j = 0
    while i < len(out) - 1 or j < len(k) - 1:
        if j == len(k) - 1 or (i < len(out) - 1 and th1[i + 1] < th2[j + 1]): f.append([out[i], n0 + j, out[i + 1]]); i += 1
        else: f.append([out[i], n0 + j, n0 + j + 1]); j += 1
    P = np.concatenate([p.pos, far_]); N = np.concatenate([p.nrm, np.asarray(m.nrm)[k] @ AXES.T]); R['p'] = Mesh(P, np.concatenate([p.idx, facing_(P, np.array(f), N)]), N); say('the band', len(out), len(k)); say('under the patch', R['w'].tris, 'patch', R['p'].tris)
    # the mouth of the nostril, bright with day, seen from inside
    u, v = np.meshgrid(np.linspace(0, 1, 9), np.linspace(0, 1, 13)); P = np.stack([END[0] + .10 + 0 * u, -.1 + 2.7 * v, -1.15 + 1.15 * u], -1).reshape(-1, 3); a = (np.arange(12)[:, None] * 9 + np.arange(8)).ravel(); N = np.tile([1., 0., 0.], (len(P), 1)); f = np.concatenate([np.stack([a, a + 1, a + 9], 1), np.stack([a + 1, a + 10, a + 9], 1)]); R['c'] = Mesh(P, facing_(P, f, N), N); np.savez(f'{WORK}/air_net.npz', **{f'{n}{q}': getattr(a, q) for n, a in R.items() for q in ('pos', 'idx', 'nrm')})

# ---------------------------------------------------------------------------------------- its light --
@par
def seen_(G, D, P, N, S_, O):
    """of each corner: 0 how much of the open one sees from it, the other half of the head away; 1 the same with the partition there. What is hit gives a little back, more the further off it is"""
    for i in nb.prange(len(P)):
        a = b = w = 0.; x0, y0, z0 = P[i] + N[i] * .02
        for q in range(len(D)):
            c = (D[q] * N[i]).sum()
            if c <= .02: continue
            t = .03; f = g = 1.; shut = False
            while t < 4.:
                x = x0 + D[q, 0] * t; y = y0 + D[q, 1] * t; z = z0 + D[q, 2] * t
                if not shut and z > -.15 and x < -2.28 + .44 * y: shut = True; g = .62 * min((t / 1.5) ** .5, 1.)
                if z > -.01: break
                if x > .85 or x < -7.4: break
                o = grid3(G, x, y, z)
                if o < -.004: f = .62 * min((t / 1.5) ** .5, 1.); break
                t += max(.85 * o, .02)
            if not shut: g = f if t < 4. else 1.
            w += c; a += c * f; b += c * g
        O[i, 0] = a / w; O[i, 1] = b / w
@jit
def sweep(A, D, h, n):
    """how far the air's way is from the nostril to each place (cm)"""
    I, J, K = D.shape
    for t in range(n):
        for s in range(8):
            for a in range(I):
                i = a if s & 1 else I - 1 - a
                for b in range(J):
                    j = b if s & 2 else J - 1 - b
                    for c in range(K):
                        k = c if s & 4 else K - 1 - c
                        if not A[i, j, k]: continue
                        p = min(D[i - 1, j, k] if i else 1e9, D[i + 1, j, k] if i < I - 1 else 1e9); q = min(D[i, j - 1, k] if j else 1e9, D[i, j + 1, k] if j < J - 1 else 1e9); r = min(D[i, j, k - 1] if k else 1e9, D[i, j, k + 1] if k < K - 1 else 1e9)
                        if p > q: p, q = q, p
                        if q > r: q, r = r, q
                        if p > q: p, q = q, p
                        d = p + h
                        if d > q:
                            d = .5 * (p + q + np.sqrt(max(2 * h * h - (p - q) ** 2, 0.)))
                            if d > r: m = p + q + r; d = (m + np.sqrt(max(m * m - 3 * (p * p + q * q + r * r - h * h), 0.))) / 3
                        if d < D[i, j, k]: D[i, j, k] = d
def daylight():
    """the light from the nostril: weaker the longer its way round the corners is, and from where it comes"""
    f = f'{WORK}/air_day.npz'; st, lo, dim = GB; B, TL, TM = tables(); X, Y, Z = [lo[q] + st * np.arange(dim[q]) for q in range(3)]; G = np.zeros(dim); fill_(B, TL, TM, X, Y, Z, G); A = G[::2, ::2, ::2] > .0; xx, yy, zz = np.meshgrid(X[::2], Y[::2], Z[::2], indexing='ij'); A &= ~((zz > -.15) & (xx < BACK(yy))) & (zz < .0) & (yy > -.80); D = np.full(A.shape, 1e9); D[(xx < -7.3) & A] = 0; sweep(A, D, 2 * st, 3); far = D > 1e8; idx = ndimage.distance_transform_edt(far, return_distances=False, return_indices=True); D = ndimage.gaussian_filter(D[tuple(idx)], 1.2); g = np.stack(np.gradient(D), -1); np.savez(f, G=G.astype(np.float32), D=D.astype(np.float32), g=(-g / np.maximum(np.linalg.norm(g, axis=-1, keepdims=True), 1e-6)).astype(np.float32)); say('daylight: the way to our cell', D[tuple(((SITE + [0, .1, 0] - lo) / st / 2).round().astype(int))].round(2), 'cm'); return G, D
def light():
    """air_lit.npz: each net's own colour (as in healthy noses: salmon, redder on the lower fold, yellower high up where one smells; that story's own where its walls take over), and its light"""
    daylight(); q = np.load(f'{WORK}/air_day.npz'); G, D, g = q['G'].astype(float), q['D'], q['g']; z = np.load(f'{WORK}/air_net.npz'); K = np.load(f'{WORK}/air_story.npz'); st, lo, _ = GB; _, TL, TM = tables(); no = Noise(5); R = {}; n = 220; k = np.arange(n) + .5; y_ = 1 - 2 * k / n; DIR = np.stack([np.sqrt(1 - y_ * y_) * np.cos(k * 2.399963), y_, np.sqrt(1 - y_ * y_) * np.sin(k * 2.399963)], 1)
    for m in 'wfhspc':
        P, N = z[m + 'pos'].astype(float), z[m + 'nrm'].astype(float); q_ = P
        if m == 'p': P, N = SITE + P * 1e-4 @ AXES, N @ AXES
        else: q_ = (P - SITE) * 1e4 @ AXES.T
        O = np.zeros((len(P), 2)); seen_(G, DIR, P, N, 0., O); at = ((P + N * .06 - lo) / st / 2).T; way = ndimage.map_coordinates(D, at, order=1, mode='nearest'); to = norm(np.stack([ndimage.map_coordinates(g[..., c], at, order=1, mode='nearest') for c in range(3)], 1)); day = np.exp(-way / 2.3) * (.28 + .72 * np.clip((to * N).sum(1) * .8 + .2, 0, 1))
        day = np.maximum(day, .17 * smoothstep(-6.0, -7.0, P[:, 0]))   # (about the nostril the flesh itself glows with day)
        lw_ = np.array([lower(TL, *p) for p in P]); md = np.array([middle(TM, *p) for p in P]); slow = .6 * no(P / .42) + .4 * no(P / .16 + 3); c = np.array([.60, .222, .196]) * np.ones((len(P), 1)); c = mixc(c, np.array([.60, .190, .170]), smoothstep(.10, -.01, lw_)); c = mixc(c, np.array([.61, .236, .208]), smoothstep(.10, -.01, md)); c = mixc(c, np.array([.56, .33, .20]), .75 * smoothstep(3.1, 4.1, P[:, 1] - .15 * (P[:, 0] + 3.5))); c = c * (1 + .13 * slow)[:, None]
        s = np.stack([ndimage.map_coordinates(K['K'][..., i], ((P - lo) / st / 3).T, order=1, mode='nearest') for i in range(3)], 1); e = np.maximum(smoothstep(-.10, .48, P[:, 0]), smoothstep(-6.9, -7.36, P[:, 0])) if m not in 'sc' else np.zeros(len(P)); sb = np.stack([ndimage.map_coordinates(K['L'][..., i], ((P - lo) / st / 3).T, order=1, mode='nearest') for i in range(2)], 1)
        R[m + 'a'] = np.array([along(SC_, *p) for p in q_]) + np.maximum(q_[:, 1] - 18000., 0) if m != 's' else q_[:, 1]; day = np.clip(day * 3, 0, 1); O = mixc(O, sb, e)   # (where that story's walls take over, light so that its flesh there is lit as it was)
        if m == 'c': c = np.tile([1., .93, .84], (len(P), 1)); O = np.zeros((len(P), 2)); hot = np.exp(-((P[:, 1] - .55) / .55) ** 2 - ((P[:, 2] + .42) / .34) ** 2)[:, None]; c = mixc(np.array([.66, .27, .17]), np.array([1., .86, .70]), hot[:, 0] ** .7); day = (.30 + .70 * hot[:, 0])
        R[m + 'c'] = mixc(c, s, e); R[m + 'o'] = np.c_[O, day, e]; R[m + 'b'] = sb; say(m, 'colour', R[m + 'c'].mean(0).round(3), 'that story\'s', s.mean(0).round(3), 'open', O.mean(0).round(2), 'that story\'s light', sb.mean(0).round(2), 'day', day.mean().round(3), day.max().round(3))
    # (the healed wall behind the front of the fold: what lies about it goes on in it; in the corner under the kept fold it is dark)
    P, W = z['hpos'].astype(float), z['wpos'].astype(float); d, i = cKDTree(W).query(P, 24); u = 1 / (d + .004) ** 2; u /= u.sum(1, keepdims=True); q_ = (P - SITE) @ AXES.T; corner = 1 - .55 * smoothstep(.16, 0., np.abs(q_[:, 2])) * smoothstep(.10, .02, np.array([lower(TL, *p) for p in P]))
    for k in 'co': R['h' + k] = (R['w' + k][i] * u[..., None]).sum(1)
    R['ho'][:, :2] *= corner[:, None]; R['ho'][:, 3] = 0; np.savez(f'{WORK}/air_lit.npz', **R)
def view(n=384):
    """air_view.npy: the passage as it lies about our cell, by direction from it (in the cut's own axes, seen forwards: across, right; down, down), out of focus: what the lining's far parts go over into (sets/ns_cut.js, AIR). A share of .25"""
    B, TL, TM = tables(); z = np.load(f'{WORK}/air_net.npz'); q = np.load(f'{WORK}/air_lit.npz'); V = np.concatenate([z[k + 'pos'] for k in 'wfs']); C_ = np.concatenate([q[k + 'c'] for k in 'wfs']); L_ = np.concatenate([q[k + 'o'] for k in 'wfs']); t = (np.arange(n) + .5) / n * 2 - 1; X, Y = np.meshgrid(t, -t); r2 = np.minimum(X * X + Y * Y, .985); D = norm(np.stack([X, Y, -np.sqrt(1 - r2)], -1)).reshape(-1, 3); O = SITE + np.array([0., 900., 600.]) * 1e-4 @ AXES; W = D @ AXES; s = np.zeros(len(D))
    P = np.zeros_like(W); N = np.zeros_like(W); march(B, TL, TM, O, W, P, N, s); gap, i = cKDTree(V).query(P, k=6); gap = 1 / (gap + .004) ** 2; gap /= gap.sum(1, keepdims=True); c, L = (C_[i] * gap[..., None]).sum(1), (L_[i] * gap[..., None]).sum(1); M = N @ AXES.T; ao = L[:, 1]; key = norm(np.array([-.55, .72, .42])); E = (np.array([2.0, 1.75, 1.6]) * (np.clip((M @ key + .3) / 1.3, 0, 1) * ao)[:, None] + np.array([.62, .53, .51]) * (ao * (.5 + .5 * M[:, 1]))[:, None] + np.array([1.3, 1.1, 1.0]) * (ao * np.clip(-(M * D).sum(1), 0, 1))[:, None]) / (1 + (s / 1.5) ** 2)[:, None] + np.array([3.3, 2.5, 1.7]) * (L[:, 2] ** 2)[:, None] * .5
    to = norm(np.array([-7.3, .6, -.4]) - P); no = Noise(5); bumpy = norm(N + .22 * np.stack([no(P / .16), no(P / .16 + 7), no(P / .16 + 13)], -1)); gleam = lambda l, p: np.clip((bumpy * norm(l - W)).sum(1), 0, 1) ** p   # (wet: the day from the nostril, and the lamp, along the folds' crests)
    c = c * (1 + .35 * no(P / .22 + 3) + .22 * no(P / .07 + 5))[:, None] * np.array([1., .80, .76]) * E + np.array([1., .70, .54]) * ((.9 * gleam(to, 26.) * L[:, 2] ** .7 + .55 * gleam(key @ AXES, 60.) * ao) / (1 + (s / 2.2) ** 2))[:, None]; c = np.where((P[:, 2] > -.02)[:, None], np.array([.050, .016, .014]), c); c = c.reshape(n, n, 3); c = np.stack([.72 * ndimage.gaussian_filter(c[..., i], n / 110.) + .28 * ndimage.gaussian_filter(c[..., i], n / 22.) for i in range(3)], -1) * .17; np.save(f'{WORK}/air_view.npy', np.clip(c, 0, .25)); say('the passage about our cell', c.mean((0, 1)).round(3), c.max((0, 1)).round(3))
@par
def march(B, TL, TM, O, W, P, N, s):
    for i in nb.prange(len(W)):
        t = 0.
        for _ in range(400):
            x, y, z = O + W[i] * t; d = hollow(B, TL, TM, x, y, z)
            if z > -.02 or (x < -2.28 + .44 * y and z > -.15): d = 0.
            if d < .003 or t > 7.: break
            t += max(.7 * d, .004)
        x, y, z = O + W[i] * t; P[i] = O + W[i] * t; e = .01; s[i] = t; N[i] = np.array([hollow(B, TL, TM, x + e, y, z) - hollow(B, TL, TM, x - e, y, z), hollow(B, TL, TM, x, y + e, z) - hollow(B, TL, TM, x, y - e, z), hollow(B, TL, TM, x, y, z + e) - hollow(B, TL, TM, x, y, z - e)])
        if z > -.16 and x < -2.28 + .44 * y: N[i] = np.array([0., 0., -1.])
        N[i] /= np.sqrt((N[i] ** 2).sum()) + 1e-9
def pack_():
    """data/ns_air.bin (sets/ns_cut.js, NOSEHEAD and NOSEPLATES): the nets, corners in the head's axes (cm; the patch p in the cut's, um): P places, N which way they face, C colour (its root) and how much of that story's own wall shows there, L light: how open it lies with the head's half away, with the partition there, daylight from the nostril; A how far along the lining (2 um a step); I triangles, first those where only ours shows; F the same net plainer, for further off"""
    z, q = np.load(f'{WORK}/air_net.npz'), np.load(f'{WORK}/air_lit.npz'); arr = {}; meta = {'nets': {}, 'site': SITE.tolist()}
    for n in 'wfhscp':
        m = Mesh(z[n + 'pos'], z[n + 'idx'], z[n + 'nrm'], c=q[n + 'c'], o=q[n + 'o'], a=q[n + 'a'], b=q[n + 'b']); e = m.at['o'][:, 3]; k = np.zeros(len(m.idx), bool)
        if n == 'w': m.idx = m.idx[one(m)]
        if n == 's':   # (towards the nostril the partition ran out into rags, round holes where the hollow's own field is thin: it ends there in one round edge)
            m = rounded(m)
        m = cache_order(m); e = m.at['o'][:, 3]; k = (e[m.idx] > .004).any(1); m.idx = np.concatenate([m.idx[~k], m.idx[k]]); lo = m.pos.min(0); s = m.pos.max(0) - lo; s = np.where(s > 0, s, 1); arr[n + 'P'] = np.round((m.pos - lo) / s * 65535).astype(np.uint16).T.ravel(); arr[n + 'N'] = np.round(np.asarray(m.nrm) * 127).astype(np.int8).T.ravel(); by = lambda a: np.round(np.clip(a, 0, 1) * 255).astype(np.uint8)
        arr[n + 'C'] = np.concatenate([by(np.sqrt(m.at['c'])).T.ravel(), by(e)]); arr[n + 'L'] = by(m.at['o'][:, :3]).T.ravel(); arr[n + 'A'] = np.round(np.clip(m.at['a'], -65000, 65000) / 2).astype(np.int16); de = lambda i: (np.diff(i.ravel().astype(np.int64), prepend=0) & 65535).astype(np.uint16); arr[n + 'I'] = de(m.idx); meta['nets'][n] = {'lo': lo.tolist(), 'size': s.tolist(), 'n': len(m.pos), 'mine': int((~k).sum())}
        if n in 'wfps': far = plainer(m, {'w': 7000, 'f': 1000, 'p': 260, 's': 1500}[n], np.ones(len(m.pos), bool) if n == 'p' else (np.abs(m.pos[:, 2]) > 1e-5) & (np.abs(m.pos[:, 0] - END[0]) > 1e-4) & (np.abs(m.pos[:, 0] - END[1]) > 1e-4) & (n != 's')); arr[n + 'F'] = de(far); say(n, 'further off', len(far))
    film(data_file(__file__, 'ns_air'), arrays=arr, meta=meta)
def rounded(m, at=(-2.80, 2.6), r=4.0):   # (the partition's front edge: one round line from the floor to the roof. Left as the net had it, it came into sight torn by the nostril and straight above)
    from scipy.spatial import cKDTree
    k, _ = split(m, at[0] - np.sqrt(np.maximum(r * r - (m.pos[:, 1] - at[1]) ** 2, .01)) - m.pos[:, 0]); i = cKDTree(m.pos).query(k.pos)[1]; return Mesh(k.pos, k.idx, k.nrm, **{q: m.at[q][i] for q in 'coab'})
def one(m):   # the triangles that hang together with the most of a net: behind the nostril's edge a leaf of 866 stood loose before the side wall, a splinter and a lump once the light fell on it
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    _, w = np.unique(np.round(m.pos * 2000).astype(np.int64), axis=0, return_inverse=True); J = w.ravel()[m.idx]; e = np.concatenate([J[:, :2], J[:, 1:]]); n = J.max() + 1; _, l = connected_components(coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), shape=(n, n)), directed=False); L = l[J[:, 0]]; return L == np.bincount(L).argmax()
def plainer(m, tris, keep=None):
    """fewer triangles; where two nets meet (keep: which corners may lie there) their edges stay, or a slit opens between them"""
    from meshoptimizer._loader import lib
    import ctypes as Q
    fn = lib.meshopt_simplifyWithAttributes; fp, up, z = Q.POINTER(Q.c_float), Q.POINTER(Q.c_uint), Q.c_size_t; fn.argtypes = [up, up, z, fp, z, z, fp, z, fp, z, Q.c_void_p, z, Q.c_float, Q.c_uint, Q.c_void_p]; fn.restype = z; p = np.ascontiguousarray(m.pos, np.float32); a = np.ascontiguousarray(m.nrm, np.float32); w = np.array([.3] * 3, np.float32); i = np.ascontiguousarray(m.idx, np.uint32).ravel(); o = np.zeros_like(i); c = lambda q, t: q.ctypes.data_as(t); e = np.sort(np.concatenate([m.idx[:, [0, 1]], m.idx[:, [1, 2]], m.idx[:, [2, 0]]]), axis=1); e, r = np.unique(e, axis=0, return_counts=True); L = np.zeros(len(p), np.uint8); L[np.unique(e[r == 1])] = 1; L &= 1 if keep is None else keep.astype(np.uint8); n = fn(c(o, up), c(i, up), i.size, c(p, fp), len(p), 12, c(a, fp), 12, c(w, fp), 3, L.ctypes.data_as(Q.c_void_p), tris * 3, .2, 0, None); return o[:n].reshape(-1, 3)
if __name__ == '__main__' and len(sys.argv) > 1:
    a = sys.argv[1]
    if a == 'base': base(); carved()
    if a == 'carved': carved()
    if a == 'field': field()
    if a == 'net': net(); slim()
    if a == 'slim': slim()
    if a == 'light': light(); view()
    if a == 'view': view()
    if a == 'pack': pack_()
