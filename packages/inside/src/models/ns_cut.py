"""The lower fold of the nose cut open: from the whole fold, with the middle one hanging over it, down to the cells of its lining, as nested plates (data/ns_cut.bin; sets/ns_cut.js draws them;
notes/ns_cut.md says what the numbers follow). The large shape is the flu story's own (packages/infection/data/head.bin, drawn after anatomy books); all the tissue is grown here, nothing is a person's.
The cells of the lining stand where that story's cut face has them (its data/carpet.bin), so that its own cell opens among them.
Frame: micrometres, 0 the skin of the cell the way goes to, on the fold's upper side; y out of the lining, z towards who looks, x to the right (to the throat). What lies at z > 0 is cut away.
  python ns_cut.py field            the large shape about the place, kept in $NS_WORK
  python ns_cut.py cut <k ..>       each plate's bare cut;   paint <k ..>: colour, height, light;   sheet: one picture of them
  python ns_cut.py all              the whole of it, then ns_cell.py all and ns_cell.py wide (the cells), then: pack, data/ns_cut.bin"""
import os, sys, tempfile, io, json, gzip, struct
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../tools/forms')); sys.path.insert(0, HERE)
from kit import *
import numba as nb
from scipy import ndimage
from scipy.spatial import cKDTree
from PIL import Image
from cut_light import hs, ss, tap, sky, lamp, spots, eased, film_, C_, mixc, KEY, RIM, DEG
WORK = os.environ.get('NS_WORK') or os.path.join(tempfile.gettempdir(), 'ns-work'); os.makedirs(WORK, exist_ok=True); GIVER = os.path.join(HERE, '..', '..', '..', 'infection', 'data')
# the plates: how wide each is and where its middle lies in the cut's plane (um). Each lies whole inside the one before it; the second is the end of the middle fold, where one looks before the cells
PLATE = [(29000., 1500., 1200.), (9400., -5300., 5400.), (14600., -1700., -5400.), (5200., 0., -1700.), (2000., 0., -650.), (800., 0., -280.), (320., 0., -115.), (125., 0., -47.)]
LAST = len(PLATE); N0 = int(os.environ.get('NS_PX', 1024)); jit = nb.njit(cache=True, fastmath=True); par = nb.njit(cache=True, fastmath=True, parallel=True); BASE = np.eye(3)

# ------------------------------------------------------------------- the large shape --
# the cut is one plane across the folds, turned by 50 degrees about the upright: from the throat's side, whose short end is taken away. x runs along it towards the side wall, y up, z out of it towards who looks
AT = np.array([-2.4714, 0., -1.0532])   # (the place, cm in that story's head about its own SITE: the level ledge on the lower fold; its height is found there)
TURN = -50. * DEG; ALONG = np.array([np.cos(TURN), 0., np.sin(TURN)]); OUT = np.array([-np.sin(TURN), 0., np.cos(TURN)]); AXES = np.stack([ALONG, [0., 1., 0.], OUT])   # (rows: this cut's x, y, z in the head's own)
LEAN = float(np.cos(TURN) / -np.sin(TURN))   # (the folds run along the head, aslant to the cut: so far to the right for each step towards us. The grid leans with them: its first axis is x - LEAN z)
STEP = 200.; LO = np.array([-17000., -24000., -28000.]); DIM = (156, 236, 236)
WALL = (.04, 190, 140, -4.6, -2.4)   # (the side wall behind the folds: a grid of its own, cm: step, how many along the head and up, from where)
def head():
    d = gzip.decompress(open(os.path.join(GIVER, 'head.bin'), 'rb').read()); n = struct.unpack('<I', d[4:8])[0]; h = json.loads(d[8:8 + n]); base = (8 + n + 3) // 4 * 4; H = h['meshes']['wall'][0]; T = {'u16': np.uint16, 's16': np.int16, 'i16': np.int16, 'u32': np.uint32, 'u8': np.uint8}
    g = lambda q: np.frombuffer(d, T[H['arrays'][q][2]], H['arrays'][q][1], base + H['arrays'][q][0]); return g('position').reshape(-1, 3) / 65535 * np.array(H['box'][1]) + np.array(H['box'][0]), g('index').reshape(-1, 3).astype(np.int64), (g('aCol').reshape(-1, 4)[:, :3] / 255.) ** 2
def table(W, x, y):
    """the side wall without its folds at places along the head and up (cm about the place)"""
    h, nx, ny, x0, y0 = WALL; return ndimage.map_coordinates(W, [(y - y0) / h - .5, (x - x0) / h - .5], order=1, mode='nearest')
def shaped(q, W):
    """that story's folds, drawn out towards the nostril as folds are (it has them even from end to end; cm about the place, the head's own axes; the same words as NOSEHEAD's shaped in sets/ns_cut.js). The middle one's
    free edge climbs towards its front, where it is narrow; the lower one begins with a round head, low down. From 9 mm before the cut on all of it is that story's"""
    x, y, z = q[:, 0], q[:, 1].copy(), q[:, 2].copy(); s = lambda a, b, v: smoothstep(a, b, v); p = z - table(W, x, y); w = s(0., .22, p); up = y > .40 - .75 * z; k = s(-.9, -2.4, x); t = 2.42 - .94 * np.maximum(-x - 1.6, 0) ** 2; h = np.clip((t - y) / (t - .2), 0, 1.1)
    b = .22 * np.exp(-((x + 3.05) / .5) ** 2) - .09 * np.exp(-((x + 1.9) / .5) ** 2) * s(-.9, -1.4, x); lo = w * ~up * s(-1.55, -1.05, y) * (x < -.9) * (x > -4.3); hi = s(-.04, .07, p) * up * (x < -.9) * (x > -3.0)
    return np.stack([x, y + hi * .40 * (t - .2) * k * h + lo * ((y + .45) * b - .05 * np.exp(-((x + 3.) / .6) ** 2)), z - hi * .20 * k * h * p + lo * .9 * b * p], 1)
def field():
    """how far each place of a box about ours is from the lining (um; above nought in the air), from that mesh, with that mesh's own colour there; and the side wall without its folds"""
    # the side wall as it would be without its folds: the deepest lining over each place, its narrow ridges (the folds' roots) taken off
    V, I, col = head(); h, nx, ny, x0, y1 = WALL; T = V[I] - np.array([AT[0], 1.1473284, AT[2]]); r = rng(2); ar = np.linalg.norm(np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]), axis=1); ok = (np.abs(T.mean(1) - [-1.0, .4, 0]) < [5.6, 4.4, 4.0]).all(1); t = r.choice(np.flatnonzero(ok), 1500000, p=ar[ok] / ar[ok].sum()); u, v = r.random((2, len(t))); f = u + v > 1; u[f], v[f] = 1 - u[f], 1 - v[f]; X = T[t, 0] * (1 - u - v)[:, None] + T[t, 1] * u[:, None] + T[t, 2] * v[:, None]
    i = np.floor((X[:, 0] - x0) / h).astype(int); j = np.floor((X[:, 1] - y1) / h).astype(int); m = (i >= 0) & (i < nx) & (j >= 0) & (j < ny); D = np.full((ny, nx), 9.); np.minimum.at(D, (j[m], i[m]), X[m, 2]); idx = ndimage.distance_transform_edt(D > 5, return_distances=False, return_indices=True); D = D[idx[0], idx[1]]
    g = np.arange(-9, 10); W = ndimage.gaussian_filter(ndimage.grey_opening(D, footprint=g[:, None] ** 2 + g[None] ** 2 <= 81), 2.) + .085   # (just before the wall)
    V = shaped(V - np.array([AT[0], 1.1473284, AT[2]]), W) + np.array([AT[0], 1.1473284, AT[2]]); a, b, c = V[I[:, 0]], V[I[:, 1]], V[I[:, 2]]; fn = np.cross(b - a, c - a); area = np.linalg.norm(fn, axis=1); vn = np.zeros_like(V); [np.add.at(vn, I[:, q], fn) for q in range(3)]; vn = norm(vn); r = rng(1)
    mid = (a + b + c) / 3; ok = (np.abs(mid - AT - [-.6, 1.2, 0]) < [5.2, 4.4, 4.0]).all(1); t = r.choice(np.flatnonzero(ok), 1800000, p=area[ok] / area[ok].sum()); u, v = r.random((2, len(t))); f = u + v > 1; u[f], v[f] = 1 - u[f], 1 - v[f]; w = np.stack([1 - u - v, u, v], 1)[..., None]
    X = (np.stack([V[I[t, q]] for q in range(3)], 1) * w).sum(1); N = norm((np.stack([vn[I[t, q]] for q in range(3)], 1) * w).sum(1)); C = (np.stack([col[I[t, q]] for q in range(3)], 1) * w).sum(1); tree = cKDTree(X)
    m = np.hypot(X[:, 0] - AT[0], X[:, 2] - AT[2]) < .03; up = m & (N[:, 1] > .3) & (X[:, 1] < 1.3) & (X[:, 1] > .9); y0 = float(X[up, 1].mean()); at = np.array([AT[0], y0, AT[2]]); say('the place, cm:', at.round(4), 'its skin faces', (AXES @ N[up].mean(0)).round(2))
    ax = [LO[q] + STEP * np.arange(DIM[q]) for q in range(3)]; s = np.zeros(DIM, np.float32); K = np.zeros((DIM[0] // 4 + 1, DIM[1] // 4 + 1, DIM[2] // 4 + 1, 3), np.float32)
    # (coarsely first, every fourth place; then each one that lies within 2 mm of the lining)
    def ask(i, j, k):
        q = np.stack([ax[0][i], ax[1][j], ax[2][k]], -1); q[:, 0] += LEAN * q[:, 2]; q = q * 1e-4 @ AXES + at; dd, ii = tree.query(q, k=6, workers=int(os.environ.get('LV_CPU', 2))); d = ((q[:, None] - X[ii]) * N[ii]).sum(-1).mean(1); return np.where(dd[:, 0] < .04, d, np.sign(d) * dd[:, 0]), C[ii].mean(1)
    J = [np.minimum(np.arange(0, n + 3, 4), n - 1) for n in DIM]; G = np.stack(np.meshgrid(*J, indexing='ij'), -1).reshape(-1, 3); d, c_ = ask(*G.T); n_ = tuple(len(q) for q in J); R = d.reshape(n_); K[:] = c_.reshape(n_ + (3,))[:K.shape[0], :K.shape[1], :K.shape[2]]
    for i in range(DIM[0]):
        j, k = [q.ravel() for q in np.meshgrid(np.arange(DIM[1]), np.arange(DIM[2]), indexing='ij')]; e = ndimage.map_coordinates(R, [np.full(j.shape, i / 4), j / 4, k / 4], order=1, mode='nearest'); m = np.abs(e) < .2; e[m] = ask(np.full(m.sum(), i), j[m], k[m])[0]; s[i] = e.reshape(DIM[1:])
    F = s * 1e4; F = ndimage.gaussian_filter(F, .8)
    np.savez(f'{WORK}/field.npz', F=F.astype(np.float32), at=at, W=(W * 1e4).astype(np.float32), K=K); say('field', F.min().round(), F.max().round())
_f = f'{WORK}/field.npz'; _z = np.load(_f) if os.path.exists(_f) and not os.environ.get('NS_SMALL') else {}; F_, W_ = [_z[q].astype(np.float64) for q in 'FW'] if 'K' in _z else (np.zeros(DIM), np.zeros((WALL[2], WALL[1])))
@jit
def big(F, x, y, z):
    """that shape, smooth (a quadratic spline over its grid)"""
    a = (x - LEAN * z - LO[0]) / STEP; b = (y - LO[1]) / STEP; c = (z - LO[2]) / STEP; a = min(max(a, 1.), DIM[0] - 2.001); b = min(max(b, 1.), DIM[1] - 2.001); c = min(max(c, 1.), DIM[2] - 2.001); i = int(a + .5); j = int(b + .5); k = int(c + .5); u = a - i; v = b - j; w = c - k; s = 0.
    for p in range(3):
        wa = .5 * (.5 - u) ** 2 if p == 0 else .75 - u * u if p == 1 else .5 * (.5 + u) ** 2
        for q in range(3):
            wb = .5 * (.5 - v) ** 2 if q == 0 else .75 - v * v if q == 1 else .5 * (.5 + v) ** 2
            for r in range(3): s += wa * wb * (.5 * (.5 - w) ** 2 if r == 0 else .75 - w * w if r == 1 else .5 * (.5 + w) ** 2) * F[i + p - 1, j + q - 1, k + r - 1]
    return s
@jit
def skin(F, x, y, z):
    """how far a place stands out of the lining (um): that shape, softly uneven, and level where our cell lies"""
    r = np.sqrt(x * x + y * y + z * z); d = big(F, x, y, z); u = ss(250., 1100., r)
    if d < 3000.: v = z - .8 * y; w = z + .9 * y; d -= u * (22. * np.sin(x / 260. + 1.3 * np.sin(v / 340.)) * np.sin(v / 230. + .9 * np.sin(x / 410. + 1.)) + 38. * np.sin(x / 720. + 2. + 1.2 * np.sin(w / 800.)) * np.sin(w / 640. + 1. + 1.1 * np.sin(x / 900.)))
    w = ss(520., 2100., r); return y * (1 - w) + (d - 150. * ss(1500., 3000., r)) * w   # (far out a little fuller than that story's own walls: ours covers their edge)
C_T, S_T = np.cos(TURN), np.sin(TURN); W_H, W_NX, W_NY, W_X, W_Y = WALL; TOP, LOW = 15500., -13100.   # (so high the cut goes, into the root of the middle fold, and so low: what lies over and under it stays)
@jit
def wall(W, x, y, z):
    """how far a place stands out of the side wall as it is without its folds"""
    a = ((x * C_T - z * S_T) * 1e-4 - W_X) / W_H - .5; b = (y * 1e-4 - W_Y) / W_H - .5; a = min(max(a, 0.), W_NX - 1.001); b = min(max(b, 0.), W_NY - 1.001); i = int(a); j = int(b); a -= i; b -= j
    return x * S_T + z * C_T - (W[j, i] * (1 - a) + W[j, i + 1] * a) * (1 - b) - (W[j + 1, i] * (1 - a) + W[j + 1, i + 1] * a) * b
@jit
def room(W, x, y, z):
    """how far a place lies inside what is taken away, the plane of the cut left out of account: all that stands out of the side wall, and a shallow hollow of that wall itself, 2.2 mm deep in the cut, which runs out upwards,
    downwards and towards us. So the cut shows both folds hanging from one strip of the wall, and before it nothing of them is left standing"""
    t = TOP - .7 * min(max(x - 6000., 0.), 7500.) - .5 * min(max(z, 0.), 10000.); lo = LOW + .5 * max(z - 8500. + .5 * max(x - 6000., 0.), 0.); n = ss(lo + 200., lo + 5000., y) * (1 - ss(t - 4200., t - 200., y)) * (1 - ss(2500., 13000., z)); return min(wall(W, x, y, z) + 950. + 2100. * n, min(t - y, y - lo))
@jit
def gone(W, x, y, z):
    """how far inside what is taken away a place is (um; under nought: it stays): all of that before one plane across both folds (the same words as NOSEHEAD's in sets/ns_cut.js)"""
    return min(z, room(W, x, y, z))

# ----------------------------------------------------------------- what the fold is made of --
# the bones of the two folds in the cut's plane (mm; the last number: half as thick), nearer to the side wall's side than to the open one: a leaf that hangs from the wall and curls up at its end
BONES = [[(7.4, -.5, .55), (4.9, -.55, .50), (3.0, -.85, .42), (1.0, -1.75, .40), (-1.0, -2.75, .36), (-2.9, -4.1, .38), (-4.2, -5.8, .42), (-4.65, -7.6, .46), (-4.0, -9.0, .42), (-2.5, -9.45, .34), (-.9, -9.1, .28), (.6, -8.45, .20), (1.5, -8.0, .10)],
         [(7.1, -.3, .40), (7.3, 2.5, .28), (7.3, 5.5, .26), (6.9, 8.3, .28), (6.0, 10.9, .33), (4.2, 13.0, .42), (1.8, 13.85, .46), (-.4, 13.5, .42), (-3.0, 12.3, .36), (-4.9, 10.4, .34), (-5.7, 8.2, .32), (-5.9, 6.2, .34), (-5.3, 4.5, .34), (-4.2, 3.55, .28), (-3.0, 3.25, .20), (-2.2, 3.3, .10)],
         [(7.2, -.6, .40), (7.3, -3.0, .27), (7.3, -6.0, .26), (7.0, -8.6, .25), (6.3, -10.9, .18), (5.9, -12.4, .08)]]   # (the third: the thin plate of the wall itself, which the upper one's goes on into)
SEC = (50., 400, 660, -11500., -14500.)   # (the section's own map, um: step, how many along and up, from where)
def section():
    global SC_
    """of each place of the cut's plane: how far along the lining its nearest place lies from our cell (um; what the fold is made of lies in layers along it), and how far inside the bone it is"""
    from scipy.interpolate import splprep, splev
    from scipy.sparse import coo_matrix
    from scipy.sparse.csgraph import dijkstra, connected_components
    st, nx, ny, x0, y0 = SEC; f = lambda x, y: ndimage.map_coordinates(F_, [(x - LO[0]) / STEP, (y - LO[1]) / STEP, np.full(x.shape, -LO[2] / STEP)], order=1, mode='nearest'); xs = x0 + st * np.arange(nx); ys = y0 + st * np.arange(ny); X, Y = np.meshgrid(xs, ys); D = f(X, Y); C = []
    for A, B, U, V in ((D[:, :-1], D[:, 1:], (st, 0), None), (D[:-1], D[1:], (0, st), None)):
        i, j = np.nonzero((A < 0) != (B < 0)); t = A[i, j] / (A[i, j] - B[i, j]); C.append(np.stack([X[i, j] + t * U[0], Y[i, j] + t * U[1]], 1))
    C = np.concatenate(C); T = cKDTree(C); p = T.query_pairs(95., output_type='ndarray'); w = np.linalg.norm(C[p[:, 0]] - C[p[:, 1]], axis=1) + 1e-3; G = coo_matrix((w, (p[:, 0], p[:, 1])), shape=(len(C),) * 2).tocsr(); o = T.query([0., 0.])[1]; d = dijkstra(G, directed=False, indices=o)
    far = np.linalg.norm(C - C[o], axis=1) > 150; k = far[p[:, 0]] & far[p[:, 1]]; _, lab = connected_components(coo_matrix((w[k], (p[k, 0], p[k, 1])), shape=(len(C),) * 2), directed=False); ring = far & np.isfinite(d) & (d < 400); right = np.bincount(lab[ring & (C[:, 0] > C[o, 0])]).argmax(); s = np.where(far, np.where(lab == right, d, -d), C[:, 0] - C[o, 0]); ok = np.isfinite(d); say('the lining in the cut:', s[ok].min().round(), s[ok].max().round(), 'um, places off it', (~ok).sum())
    C, s = C[ok], s[ok]; dd, ii = cKDTree(C).query(np.stack([X, Y], -1).reshape(-1, 2), k=4); ww = 1 / (dd + 20.); m = s[ii[:, 0]]; q = np.abs(s[ii] - m[:, None]) < 400; S = ((s[ii] * ww * q).sum(1) / (ww * q).sum(1)).reshape(X.shape); r = np.hypot(X, Y); S = X + (S - X) * smoothstep(900., 2600., r) if True else S
    B = np.full(X.shape, -1e9)
    for q in BONES:
        q = np.array(q) * 1000.; tck, _ = splprep([q[:, 0], q[:, 1], q[:, 2]], s=0, k=3); P = np.array(splev(np.linspace(0, 1, 1500), tck)).T; l = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P[:, :2], axis=0), axis=1))]; h = P[:, 2] * (1 + .22 * np.sin(l / 900. + 1.) + .13 * np.sin(l / 310.)); w_ = 90. * np.sin(l / 700. + .4); t = np.gradient(P[:, :2], axis=0); t /= np.linalg.norm(t, axis=1)[:, None]; P2 = P[:, :2] + np.stack([-t[:, 1], t[:, 0]], 1) * w_[:, None]; dd, ii = cKDTree(P2).query(np.stack([X, Y], -1).reshape(-1, 2)); B = np.maximum(B, (h[ii] - dd).reshape(X.shape))
    j = np.zeros(X.shape, bool); a = np.abs(np.diff(S, axis=1)) > 400; j[:, 1:] |= a; j[:, :-1] |= a; a = np.abs(np.diff(S, axis=0)) > 400; j[1:] |= a; j[:-1] |= a; J = ndimage.distance_transform_edt(~j) * st   # (how far off the place is where the lining of one side gives way to that of the other: no pool lies across it, a strand of tissue runs there)
    S = np.stack([S, B, J]).astype(np.float32); np.savez(f'{WORK}/section.npz', C=S); SC_ = S.astype(np.float64)
_f = f'{WORK}/section.npz'; SC_ = np.load(_f)['C'].astype(np.float64) if os.path.exists(_f) else np.zeros((3, SEC[2], SEC[1])); G_ST, G_NX, G_NY, G_X, G_Y = SEC; 
@jit
def sec(C, m, x, y, z):
    a = min(max((x - LEAN * z - G_X) / G_ST, 0.), G_NX - 1.001); b = min(max((y - G_Y) / G_ST, 0.), G_NY - 1.001); i = int(a); j = int(b); a -= i; b -= j
    if m == 0 and abs(C[0, j, i] - C[0, j + 1, i + 1]) > 300.: return C[0, int(b + .5) + j, int(a + .5) + i]
    return (C[m, j, i] * (1 - a) + C[m, j, i + 1] * a) * (1 - b) + (C[m, j + 1, i] * (1 - a) + C[m, j + 1, i + 1] * a) * b
@jit
def along(C, x, y, z):
    """how far along the lining from our cell; just x round about it"""
    r = np.sqrt(x * x + y * y + z * z); w = ss(700., 2200., r); return x if w <= 0 else x * (1 - w) + sec(C, 0, x, y, z) * w
@jit
def bone(C, x, y, z): return sec(C, 1, x, y, z) + 27. * np.sin(z / 380. + y / 900.) + 34. * np.sin(x / 118. + 1.7 * np.sin(y / 173. + z / 300.)) * np.sin(y / 131. + 1.3 * np.sin(x / 214.) + 2.) + 24. * np.sin(x / 61. + 2.1 * np.sin(y / 83.)) * np.sin(y / 57. + 1. + z / 190.)   # (pitted and ridged all along)
R_ = np.random.default_rng(41)
# the glands' ducts, each to its own mouth in the lining: where (um along the lining), lean, how wide, how far before or behind the cut it runs, how deep its gland lies, how large that is
DUCT = np.array([[x, R_.uniform(-.45, .45), R_.uniform(12, 25), R_.uniform(-6, 6), d, R_.uniform(120, 260), R_.uniform(-.5, .5) * w, R_.uniform(60, 130)] for x, d, w in ((-6700, 520, 1), (-5850, 860, 1), (-5420, 380, .2), (-4300, 640, .3), (-3080, 910, 1), (-2660, 430, .15), (-1890, 720, .1), (-960, 540, .6), (-430, 470, 0), (330, 660, .1), (1180, 390, .8), (1420, 830, .1), (2650, 560, .1), (3900, 760, .5), (4210, 420, .1), (5900, 640, .3))], float); DUCT[8, 1:6] = [.25, 19, 3, 470, 175]; DUCT[9, 1:6] = [-.22, 17, -4, 660, 205]
_r = np.random.default_rng(43); DUCT = np.vstack([DUCT, [[x + _r.uniform(-260, 260), _r.uniform(-.4, .4), _r.uniform(13, 22), _r.uniform(-6, 6), _r.uniform(360, 860), _r.uniform(130, 240), 0., _r.uniform(60, 130)] for x in list(range(-47000, -7000, 1050)) + list(range(7000, 60000, 1150))]])
# the small arteries: a place each goes through, its way, its bore, its wall
ART = np.array([[-300, -960, 0, .3, .2, 1, 26, 21], [620, -1100, 0, -.2, .5, 1, 30, 23], [-1500, -1900, 0, .6, .1, 1, 42, 30], [1900, -700, 0, .1, -.4, 1, 24, 19], [150, -700, 0, .5, .3, 1, 19, 16], [-3900, -4000, 0, .5, .4, 1, 36, 27], [-5900, -6100, 0, -.7, .2, 1, 44, 32], [-6500, -8600, 0, .2, .3, 1, 38, 28], [-5200, -10600, 0, .4, -.2, 1, 40, 30], [-2300, -10700, 0, -.3, .3, 1, 30, 24], [300, -9500, 0, .3, .4, 1, 27, 21], [-2700, -5900, 0, .2, .5, 1, 26, 20], [-800, -3600, 0, .4, .1, 1, 24, 19], [-7600, 4100, 0, .4, .2, 1, 36, 27], [-8300, 7200, 0, -.3, .5, 1, 41, 30], [-7700, 10900, 0, .5, .1, 1, 38, 28], [-4800, 2500, 0, .3, -.4, 1, 33, 25], [-4400, 9200, 0, .2, .4, 1, 27, 21], [-5200, 13300, 0, .4, .3, 1, 36, 27]], float); ART[:, 3:6] = norm(ART[:, 3:6])
@jit
def gland(x, y, z, dl):
    """how far inside a cluster of glands a place is (um)"""
    best = -1e9; low = 0
    for n in range(len(DUCT)):
        D = DUCT[n]
        if abs(x - D[0]) > 1500.: continue
        cx = D[0] + D[1] * D[4] + 40. * np.sin(D[4] / D[7] + n) - 40. * np.sin(1. * n); a = np.arctan2(dl - D[4], x - cx); e = D[5] * (1 + .16 * np.sin(3 * a + n) + .10 * np.sin(5 * a + 2 * n)) - np.sqrt((x - cx) ** 2 * .72 + (dl - D[4] - 40) ** 2 * 1.2 + (z - D[3] - D[6] * D[4]) ** 2); best = max(best, e)
    i0 = int(np.floor(x / 470.)); j0 = int(np.floor(dl / 330.)); k0 = int(np.floor(z / 470.))
    for i in range(i0 - 1, i0 + 2):
        for j in range(max(j0 - 1, 0), min(j0 + 2, 4)):
            for k in range(k0 - 1, k0 + 2):
                q = hs(i + 700 * low, j, k)
                if q > (.52 if low else .30) - .06 * j: continue
                u = x - (i + .2 + .6 * hs(i, j + 9, k)) * 470; v = dl - (j + .35 + .4 * hs(i, j + 17, k)) * 330 - 90; w = z - (k + .2 + .6 * hs(i, j + 23, k)) * 470; a = np.arctan2(v, u); e = (120 + 105 * hs(i, j + 31, k)) * (1 + .18 * np.sin(3 * a + 9 * q) + .1 * np.sin(5 * a + 20 * q)) - np.sqrt(u * u * .7 + v * v * 1.25 + w * w)
                if v > -dl + 130: best = max(best, e)
    return min(best, dl - 105.)
@jit
def duct(x, y, z, dl):
    """the nearest duct: how far inside its bore, which one, how deep behind the cut the far side of its bore lies"""
    best = -1e9; m = 0; dep = 0.
    for n in range(len(DUCT)):
        D = DUCT[n]
        if dl > D[4] + 30 or abs(x - D[0]) > 460: continue
        t = max(dl, 0.); cx = D[0] + D[1] * t + 40. * np.sin(t / D[7] + n) - 40. * np.sin(1. * n); cz = D[3] + D[6] * t + 9. * np.sin(t / 130. + 2 * n); R = D[2] * (1 + 1.1 * np.exp(-t / 34.)) * (1 - .45 * ss(D[4] - 160, D[4], t)); e = (R - np.sqrt((x - cx) ** 2 + (z - cz) ** 2)) * .9
        if e > best: best = e; m = n; dep = max(np.sqrt(max(R * R - (x - cx) ** 2, 0.)) - cz + z, 0.)
    return best, m, dep
@jit
def artery(x, y, z, a, bo):
    best = -1e9; m = 0
    for n in range(len(ART)):
        A = ART[n]; u = x - A[0]; v = y - A[1]; w = z - A[2]; t = u * A[3] + v * A[4] + w * A[5]; q = 30. * np.sin(t / 210. + n); e = A[6] - np.sqrt((u - t * A[3] - q) ** 2 + (v - t * A[4]) ** 2 + (w - t * A[5]) ** 2)
        if e > best: best = e; m = n
    # (one that runs along the bone, in and out of the cut)
    R = 58.; e = R - np.sqrt((bo + 260. + 60 * np.sin(a / 700.)) ** 2 + (z + 120. + 230. * np.sin(a / 1250. + 1.2)) ** 2)
    if e > best: best = e; m = len(ART)
    return best, m
@jit
def lake(a, dl, z, bo, gl, ar):
    """how far inside a pool of blood a place is (um; a: the way along the lining, dl: how deep under it): the wide veins that can swell, long and smooth, many run into one another, most of them deep, by the bone"""
    if dl < 380. or bo > -90.: return -1e9
    px = a + 130. * np.sin(dl / 310. + z / 420. + 1.) + 80. * np.sin(z / 260. + a / 900.); py = dl + 85. * np.sin(a / 560. + 1.3 * np.sin(z / 520.)) + 22. * np.sin(a / 215. + 1.); pz = z + .5 * dl + 80. * np.sin(a / 610.); A, B, C = 1250., 400., 950.; i0 = int(np.floor(px / A)); j0 = int(np.floor(py / B)); k0 = int(np.floor(pz / C)); m = 1e18; bi = bj = bk = 0; bx = by = bz = 0.
    for i in range(i0 - 1, i0 + 2):
        for j in range(j0 - 1, j0 + 2):
            for k in range(k0 - 1, k0 + 2):
                sx = (i + .1 + .8 * hs(i, j, k)) * A; sy = (j + .1 + .8 * hs(i + 91, j, k)) * B; sz = (k + .1 + .8 * hs(i, j + 91, k)) * C; d = ((px - sx) / A) ** 2 + ((py - sy) / B) ** 2 + ((pz - sz) / C) ** 2
                if d < m: m = d; bi = i; bj = j; bk = k; bx = sx; by = sy; bz = sz
    if hs(bi, bj + 7, bk) > .28 + .42 * ss(550., 1500., by): return -1e9
    D = 1e9
    for i in range(bi - 1, bi + 2):
        for j in range(bj - 1, bj + 2):
            for k in range(bk - 1, bk + 2):
                if i == bi and j == bj and k == bk: continue
                sx = (i + .1 + .8 * hs(i, j, k)) * A; sy = (j + .1 + .8 * hs(i + 91, j, k)) * B; sz = (k + .1 + .8 * hs(i, j + 91, k)) * C
                if hs(i, j + 7, k) <= .28 + .42 * ss(550., 1500., sy) and hs(i + bi, j + bj + 13, k + bk) < .45: continue
                ux = (bx - sx) / A; uy = (by - sy) / B; uz = (bz - sz) / C; l = np.sqrt(ux * ux + uy * uy + uz * uz) + 1e-9; e = (((px - .5 * (bx + sx)) / A) * ux + ((py - .5 * (by + sy)) / B) * uy + ((pz - .5 * (bz + sz)) / C) * uz) / l * 620. - 14. - 34. * hs(i * 3 + bi * 3, j + bj, k + bk + 5)
                h = max(180. - abs(D - e), 0.) / 180. if D < 1e8 else 0.; D = min(D, e) - h * h * 45.
    lo = 480. + 130. * np.sin(a / 510. + 2.) + 60. * np.sin(a / 190.); return min(min(min(D, (dl - lo) * .7), min(-gl - 30., -ar - 60.)), -bo - 90.)
MARROW = (310., 205., 310.)
@jit
def marrow(x, y, z, bo):
    """how far inside one of the bone's hollows a place is: it is a lace of thin struts, a dense shell round it (rooms about scattered points, the struts are what lies half way between two)"""
    if bo < 60.: return -1e9
    px = x + 46. * np.sin(y / 90. + z / 150.) + 20. * np.sin(y / 34. + x / 70.); py = y + 34. * np.sin(x / 130.) + 16. * np.sin(x / 38. + 1.); A, B, C = MARROW; i0 = int(np.floor(px / A)); j0 = int(np.floor(py / B)); k0 = int(np.floor(z / C)); a = b = 9.; q = 0.
    for i in range(i0 - 1, i0 + 2):
        for j in range(j0 - 1, j0 + 2):
            for k in range(k0 - 1, k0 + 2):
                u = px / A - i - .1 - .8 * hs(i, j, k + 41); v = py / B - j - .1 - .8 * hs(i, j + 41, k); w = z / C - k - .1 - .8 * hs(i + 41, j, k); d = np.sqrt(u * u + v * v + w * w)
                if d < a: b = a; a = d; q = hs(i + 5, j, k + 3)
                elif d < b: b = d
    if q > .93: return -1e9
    e = (b - a) * 150. - 13. - 24. * q; return min(e, bo - 58. - 30. * np.sin(x / 140.) * np.sin(y / 95. + 1.))
@par
def flat(F, C, W, n, w, cx, cy, P, K, D):
    """the cut itself: how deep under its plane each place lies and what is there: 1 the cut, 2 a pool of blood, 3 a duct, 4 an artery, 5 a hollow of the bone; D: how far out of the lining it is (above nought: nothing of ours)"""
    for iy in nb.prange(n):
        for ix in range(n):
            x = cx + ((ix + .5) / n - .5) * w; y = cy + (.5 - (iy + .5) / n) * w; d = skin(F, x, y, 0.); g = room(W, x, y, 0.); D[iy, ix] = max(d, -g - 260.); P[iy, ix, 0] = x; P[iy, ix, 1] = y; P[iy, ix, 2] = 0.; K[iy, ix] = 1; dl = -d
            if dl < -3 * w / n - 30.: continue
            dl = max(dl, 0.); a = along(C, x, y, 0.); bo = min(bone(C, x, y, 0.), dl - 300.); du, dn, dep = duct(a, y, 0., dl); ar, am = artery(x, y, 0., a, bo); gl = min(gland(a, y, 0., dl), -bo - 60.); la = min(lake(a, dl, 0., bo, gl, max(ar, du)), sec(C, 2, x, y, 0.) - 95. - 40. * np.sin(x / 240. + 1.) * np.sin(y / 310.)); h = 0.
            if la > 0.: h = (112. + 26. * np.sin(a / 2300.) + 10. * np.sin(x / 210. + 1.) * np.sin(y / 170.)) * (1 - np.exp(-la / 52.)); K[iy, ix] = 2
            if ar > 0. and bo < 0. and dl > 60.: R = ART[am, 6] if am < len(ART) else 58.; h = min(np.sqrt(ar * (2 * R - ar)), .85 * R); K[iy, ix] = 4
            if du > 0. and dep > h: h = dep; K[iy, ix] = 3
            if bo > 60.:
                m = marrow(x, y, 0., bo)
                if m > 0.: h = 46. * (1 - np.exp(-m / 18.)); K[iy, ix] = 5
            P[iy, ix, 2] = -h
def blunt(D, um, R=300.):
    """no sliver where the cut thins out to nothing: what is narrower than twice R is not cut open"""
    core = ndimage.distance_transform_edt(D < 0) * um > R; return np.maximum(D, ndimage.distance_transform_edt(~core) * um - R - um)
def bare(k):
    n = N0; w, cx, cy = PLATE[k]; P = np.zeros((n, n, 3)); K = np.zeros((n, n), np.int32); D = np.zeros((n, n)); flat(F_, SC_, W_, n, w, cx, cy, P, K, D); D = np.where(P[..., 1] > 4000., blunt(D, w / n), D) if k < 3 else D; np.savez(f'{WORK}/bare{k}.npz', P=P.astype(np.float32), K=K.astype(np.uint8), D=D.astype(np.float32)); say('cut', k, w, 'kinds', np.bincount(K.ravel(), minlength=6)); return P, K, D
def got(k, f='bare'): z = np.load(f'{WORK}/plate{k}c.npz' if f == 'cells' else f'{WORK}/{f}{k}.npz'); return {q: z[q] for q in z.files}

# --------------------------------------------------------------- the lining, as a net of its own --
# all one sees of the skin: behind the cut both folds as far as they go forward, before it the side wall without them. One smooth net, fine where our cell lies (a patch of rings about it, r 2 um to 2.2 mm: each step there looks as large as the next)
@jit
def open_(F, W, x, y, z, front):
    """how far out of everything a place is (um); front: what is taken away before the cut is gone"""
    d = skin(F, x, y, z)
    return max(d, room(W, x, y, z)) if front else d
@par
def grid_(F, W, z0, nz, front, G):
    for i in nb.prange(DIM[0]):
        for j in range(DIM[1]):
            for k in range(nz): z = LO[2] + STEP * (z0 + k); G[i, j, k] = open_(F, W, LO[0] + STEP * i + LEAN * z, LO[1] + STEP * j, z, front)
@par
def settle_(F, W, P, N, front, edge):
    """each corner back onto the skin itself (one at the cut stays in its plane), and which way that faces"""
    for i in nb.prange(len(P)):
        for turn in range(5):
            x, y, z = P[i]; e = 25.; d = open_(F, W, x, y, z, front); gx = open_(F, W, x + e, y, z, front) - open_(F, W, x - e, y, z, front); gy = open_(F, W, x, y + e, z, front) - open_(F, W, x, y - e, z, front); gz = 0. if edge[i] else open_(F, W, x, y, z + e, front) - open_(F, W, x, y, z - e, front)
            l = gx * gx + gy * gy + gz * gz + 1e-9; k = max(min(d, 150.), -150.) * 2 * e / l * (1. if turn < 4 else 0.); P[i, 0] -= gx * k; P[i, 1] -= gy * k; P[i, 2] -= gz * k
        x, y, z = P[i]; e = 40.; gx = open_(F, W, x + e, y, z, front) - open_(F, W, x - e, y, z, front); gy = open_(F, W, x, y + e, z, front) - open_(F, W, x, y - e, z, front); gz = open_(F, W, x, y, z + e, front) - open_(F, W, x, y, z - e, front); l = np.sqrt(gx * gx + gy * gy + gz * gz) + 1e-9; N[i, 0] = gx / l; N[i, 1] = gy / l; N[i, 2] = gz / l
DIRS = (lambda n: np.stack([np.sqrt(1 - ((np.arange(n) + .5) / n * 2 - 1) ** 2) * np.cos(np.arange(n) * 2.399963), (np.arange(n) + .5) / n * 2 - 1, np.sqrt(1 - ((np.arange(n) + .5) / n * 2 - 1) ** 2) * np.sin(np.arange(n) * 2.399963)], 1))(160)
@par
def light_(F, W, P, N, L, O):
    """of each corner: 0 how much of the open one sees from it, 1 how much of that lies towards who looks, 2 how much of the lamp comes (its edge soft)"""
    for i in nb.prange(len(P)):
        a = w = b = 0.; x0 = P[i, 0] + N[i, 0] * 60; y0 = P[i, 1] + N[i, 1] * 60; z0 = P[i, 2] + N[i, 2] * 60
        for q in range(len(DIRS)):
            D = DIRS[q]; c = D[0] * N[i, 0] + D[1] * N[i, 1] + D[2] * N[i, 2]
            if c <= .02: continue
            t = 60.; free = 1.
            while t < 15000.:
                o = max(skin(F, x0 + D[0] * t, y0 + D[1] * t, z0 + D[2] * t), gone(W, x0 + D[0] * t, y0 + D[1] * t, z0 + D[2] * t))
                if o < -20.: free = min(.5 * (t / 15000.) ** .5, 1.); break
                t += max(.8 * o, 90.)
            w += c; a += c * free; b += c * free * max(D[2] * .75 + D[1] * .25 + .15, 0.)
        O[i, 0] = a / w; O[i, 1] = b / w; m = 1.; t = 90.
        while t < 16000.:
            o = max(skin(F, x0 + L[0] * t, y0 + L[1] * t, z0 + L[2] * t), gone(W, x0 + L[0] * t, y0 + L[1] * t, z0 + L[2] * t)); m = min(m, .5 + o / (t * .30 + 60.))
            if m <= 0.: m = 0.; break
            t += max(.6 * abs(o), 80.)
        O[i, 2] = m * m * (3 - 2 * m)
def eased_net(m, tris, edge):
    """fewer triangles where the light would show it least; those corners stay that lie at an edge (meshoptimizer: a border stays as it is)"""
    from meshoptimizer._loader import lib
    import ctypes as C
    fn = lib.meshopt_simplifyWithAttributes; fp, up, z = C.POINTER(C.c_float), C.POINTER(C.c_uint), C.c_size_t; fn.argtypes = [up, up, z, fp, z, z, fp, z, fp, z, C.c_void_p, z, C.c_float, C.c_uint, C.c_void_p]; fn.restype = z
    i = np.ascontiguousarray(m.idx, np.uint32).ravel(); o = np.zeros_like(i); p = np.ascontiguousarray(m.pos, np.float32); a = np.ascontiguousarray(m.nrm, np.float32); w = np.array([.6, .6, .6], np.float32); c = lambda q, t: q.ctypes.data_as(t)
    n = fn(c(o, up), c(i, up), i.size, c(p, fp), len(p), 12, c(a, fp), 12, c(w, fp), 3, None, tris * 3, .2, 1, None); return tidy(Mesh(m.pos, o[:n].reshape(-1, 3).astype(np.int64), m.nrm))
def rim(P):
    """under one: what is kept of it, a ball drawn out along the folds; so its far edge is one clean round cut, wherever it is seen"""
    x = P[:, 0] - LEAN * P[:, 2]; return ((x + 1300) / 14300) ** 2 + ((P[:, 1] - 1200) / 17600) ** 2 + (P[:, 2] / np.where(P[:, 2] < 0, 27000, 18600)) ** 2
def cut_off(m, val):
    """the net where val is under nought, its triangles cut at the edge"""
    P = [m.pos]; N = [m.nrm]; n = len(m.pos); seam = {}; I = []; pn = []; nn = []
    o = val < 0; q = o[m.idx]; I = m.idx[q.all(1)].tolist()
    def mid(a, b):
        nonlocal n
        k = (min(a, b), max(a, b))
        if k not in seam: t = val[k[0]] / (val[k[0]] - val[k[1]]); pn.append(m.pos[k[0]] * (1 - t) + m.pos[k[1]] * t); nn.append(m.nrm[k[0]] * (1 - t) + m.nrm[k[1]] * t); seam[k] = n; n += 1
        return seam[k]
    for t in m.idx[q.any(1) & ~q.all(1)]:
        r = []
        for e in range(3):
            a, b = t[e], t[(e + 1) % 3]
            if o[a]: r.append(int(a))
            if o[a] != o[b]: r.append(mid(int(a), int(b)))
        I += [[r[0], r[e], r[e + 1]] for e in range(1, len(r) - 1)]
    return tidy(Mesh(np.concatenate([m.pos, np.array(pn).reshape(-1, 3)]), np.array(I), norm(np.concatenate([m.nrm, np.array(nn).reshape(-1, 3)]))))
def lining():
    J = []; zc = int(round(-LO[2] / STEP))
    for front, z0, nz, tris in ((0, 0, zc + 1, 26000), (1, zc, DIM[2] - zc, 13000)):
        G = np.zeros((DIM[0], DIM[1], nz)); grid_(F_, W_, z0, nz, front, G); v, f, _, _ = measure.marching_cubes(G, 0., allow_degenerate=False); edge = np.abs(v[:, 2] - (zc if front == 0 else 0)) < 1e-4; z = LO[2] + STEP * (z0 + v[:, 2]); P = np.stack([LO[0] + STEP * v[:, 0] + LEAN * z, LO[1] + STEP * v[:, 1], z], 1); N = np.zeros_like(P); settle_(F_, W_, P, N, front, edge); P[edge, 2] = 0
        n = f[np.arange(len(f))]; fn = np.cross(P[n[:, 1]] - P[n[:, 0]], P[n[:, 2]] - P[n[:, 0]]); flip = (fn * N[n].mean(1)).sum(1) < 0; f = np.where(flip.mean() > .5, f[:, ::-1], f)
        m = Mesh(P.astype(np.float32), f.astype(np.int64), N.astype(np.float32)); m = pieces(cut_off(m, rim(m.pos) - 1), 400); t0 = m.tris; m = eased_net(m, tris, None); P = m.pos.astype(float); N = np.zeros_like(P); settle_(F_, W_, P, N, front, np.abs(P[:, 2]) < .5); m.pos, m.nrm = P, N; say('the lining', 'before' if front else 'behind', 'the cut:', t0, '->', m.tris, 'triangles', len(P), 'corners'); J.append(m)
    # the patch about our cell: rings, each 1.09 times as wide as the last
    rr = [0.]; q = 2.
    while q < 2200.: rr.append(q); q *= 1.09
    na = 44; th = np.linspace(0, np.pi, na + 1); th = th - .16 * np.sin(2 * th); R_1, T_1 = np.meshgrid(rr, th, indexing='ij'); x = R_1 * np.cos(T_1); z = -R_1 * np.sin(T_1); z[:, [0, -1]] = 0; y = np.zeros_like(x); P = np.stack([x, y, z], -1).reshape(-1, 3); on_skin(F_, P); i, j = np.mgrid[0:len(rr) - 1, 0:na]; a = (i * (na + 1) + j).ravel(); b = a + na + 1; f = np.concatenate([np.stack([a, b, a + 1], 1), np.stack([a + 1, b, b + 1], 1)]); N = np.zeros_like(P); settle_(F_, W_, P.copy(), N, 0, np.zeros(len(P), bool)); fn = np.cross(P[f[:, 1]] - P[f[:, 0]], P[f[:, 2]] - P[f[:, 0]]); f = f[np.linalg.norm(fn, axis=1) > 1e-6]; f = f[:, ::-1] if (np.cross(P[f[:, 1]] - P[f[:, 0]], P[f[:, 2]] - P[f[:, 0]])[:, 1]).mean() < 0 else f
    J.append(Mesh(P, f, N)); w_, h_, patch = J; q = np.array([skin(F_, *p) for p in h_.pos]) < -60; k = q[h_.idx].any(1); rest = tidy(Mesh(h_.pos, h_.idx[~k], h_.nrm)); healed = tidy(Mesh(h_.pos, h_.idx[k], h_.nrm)); big_ = join2([w_, rest]); front = np.r_[np.zeros(len(w_.pos), bool), np.ones(len(rest.pos), bool)]   # (healed: where the folds' roots were, which that story's own walls leave open)
    # (the wide net sinks away under the patch)
    r = np.linalg.norm(big_.pos, axis=1); big_.pos[:, 1] -= 60 * smoothstep(2150, 1500, r) * (big_.pos[:, 2] <= 0)
    for m, fr in ((healed, np.ones(len(healed.pos), bool)), (big_, front), (patch, np.zeros(len(patch.pos), bool))):
        P = m.pos; O = np.zeros((len(P), 3)); light_(F_, W_, P, m.nrm, KEY, O); a = np.array([p[1] if q else along(SC_, *p) for p, q in zip(P, fr)]); m.set(o=O.astype(np.float32), a=a.astype(np.float32)); say('light', len(P), O.mean(0).round(2))
    say('healed', healed.tris, 'the rest', big_.tris, 'the patch', patch.tris); np.savez(f'{WORK}/lining.npz', **{f'{n}{q}': getattr(m, q) if q in ('pos', 'idx', 'nrm') else m.at[q] for n, m in (('h', healed), ('w', big_), ('p', patch)) for q in ('pos', 'idx', 'nrm', 'o', 'a')})
def join2(ms):
    I = []; n = 0
    for m in ms: I.append(m.idx + n); n += len(m.pos)
    return Mesh(np.concatenate([m.pos for m in ms]), np.concatenate(I), np.concatenate([m.nrm for m in ms]))
@par
def on_skin(F, P):
    for i in nb.prange(len(P)):
        for turn in range(14): P[i, 1] -= skin(F, P[i, 0], P[i, 1], P[i, 2])

# ------------------------------------------------------------------------------------ the paint --
@par
def about_(F, C, P, O):
    """of each place on the cut: 0 how deep under the lining, 1 how far inside a cluster of glands, 2 inside the bone, 3 4 inside a duct's bore and which, 5 6 inside an artery's and which, 7 how far along the lining"""
    for iy in nb.prange(P.shape[0]):
        for ix in range(P.shape[1]):
            x = P[iy, ix, 0]; y = P[iy, ix, 1]; z = P[iy, ix, 2]; dl = -skin(F, x, y, z); o = O[iy, ix]; e = along(C, x, y, z); bo = min(bone(C, x, y, z), dl - 300.); o[0] = dl; o[1] = min(gland(e, y, z, dl), -bo - 60.); o[2] = bo; a, b, _ = duct(e, y, z, dl); o[3] = a; o[4] = b; a, b = artery(x, y, z, e, bo); o[5] = a; o[6] = b; o[7] = e
@par
def berries(U, V, cell, O):
    """the round bags of cells a gland is made of, some `cell` um apart, as the cut meets them (through their middles, or no bore would show): how far a place is from its bag's middle, how far inside the bag's edge, a number of the bag, how large it is"""
    for iy in nb.prange(U.shape[0]):
        for ix in range(U.shape[1]):
            x = U[iy, ix] / cell; y = V[iy, ix] / cell; i = int(np.floor(x)); j = int(np.floor(y)); m = 99.; r = 0.; h = 0.; R = .5
            for a in range(i - 1, i + 2):
                for b in range(j - 1, j + 2):
                    q = hs(a + 5, b + 7, 3); g = .43 + .17 * hs(a, b, 21); t = 6.3 * hs(a, b, 33); e = 1 + .45 * hs(a, b, 44); u = a + .22 + .56 * hs(a, b, 9) - x; v = b + .22 + .56 * hs(a + 57, b, 5) - y; p = u * np.cos(t) + v * np.sin(t); w = v * np.cos(t) - u * np.sin(t); d = np.sqrt((p / e) ** 2 + w * w)
                    if d / g < m: m = d / g; r = d; h = q; R = g
            O[iy, ix, 0] = r * cell; O[iy, ix, 1] = (R - r) * cell; O[iy, ix, 2] = h; O[iy, ix, 3] = R * cell
def giver():
    """that story's lining: its cut face (256 x 50 um: how far the next wall is, the nucleus, what fills a cell, its kind), its cells from above, a patch of its lawn"""
    d = gzip.decompress(open(os.path.join(GIVER, 'carpet.bin'), 'rb').read()); n = struct.unpack('<I', d[4:8])[0]; h = json.loads(d[8:8 + n]); base = (8 + n + 3) // 4 * 4; I = {k: np.asarray(Image.open(io.BytesIO(d[base + o:base + o + l])).convert('RGBA')).astype(np.float32) / 255 for k, (o, l, _) in h['images'].items()}; return I
GOB = (lambda r, o: [o.append(o[-1] + r.uniform(15, 36)) for _ in range(110)] and np.array([[x, r.uniform(3.4, 4.7), r.uniform(15, 23), r.uniform(0, 6.3)] for x in o if abs(x - 1) > 21]))(np.random.default_rng(12), [-1400.])
def plump(x, dl):
    """the slime cells further than 20 um from our cell, some one in five: a full bowl on a stem that presses its neighbours aside. Where the picture of the cells is to be asked instead; how far inside such a cell a place is; which"""
    src = x.copy(); inn = np.full(x.shape, -99.); who = np.zeros(x.shape, int); t = np.clip(dl, 0, 50)
    for i, (c, w, deep, ph) in enumerate(GOB):
        m = np.abs(x - c) < 34
        if not m.any(): continue
        d = t[m]; h = (w * (.62 + .38 * smoothstep(0, 5, d)) * smoothstep(deep + 9, deep - 5, d) + .55) * smoothstep(49, 40, d); u = x[m] - c - (1.1 * np.sin(d / 9. + ph) - 1.1 * np.sin(ph)); a = np.abs(u); src[m] += np.where(a > h, -np.sign(u) * h * np.exp(-np.maximum(a - h, 0) / 8.), 0); v = h - a; q = inn[m]; k = v > q; q[k] = v[k]; inn[m] = q; g = who[m]; g[k] = i; who[m] = g
    return src, inn, who
@par
def dots2(u, v, O):
    """how far each place is from the nearest of many scattered points in the plane, one a unit"""
    for iy in nb.prange(u.shape[0]):
        for ix in range(u.shape[1]):
            x = u[iy, ix]; y = v[iy, ix]; i = int(np.floor(x)); j = int(np.floor(y)); m = 9.
            for a in range(i - 1, i + 2):
                for b in range(j - 1, j + 2): d = (a + .12 + .76 * hs(a, b, 77) - x) ** 2 + (b + .12 + .76 * hs(a + 57, b, 78) - y) ** 2; m = min(m, d)
            O[iy, ix] = np.sqrt(m)
def spots2(u, v): O = np.zeros(u.shape); dots2(u, v, O); return O
def tile(a, u, v, soft=0.):
    """a repeating picture at places u, v (0 to 1 a turn), softened to `soft` of its own pixels"""
    if soft > .7: a = np.stack([ndimage.gaussian_filter(a[..., c], soft * .5, mode='wrap') for c in range(a.shape[2])], -1)
    h, w = a.shape[:2]; return np.stack([ndimage.map_coordinates(a[..., c], [v * h - .5, u * w - .5], order=1, mode='grid-wrap') for c in range(a.shape[2])], -1)
def paint(k):
    q = got(k); P = q['P'].astype(np.float64); K = q['K']; n = P.shape[0]; B = BASE; wide = PLATE[k][0]; um = wide / n; N = np.zeros((n, n, 3)); N[..., 2] = 1; relief = P[..., 2].copy(); P[..., 2] = 0.; no = Noise(5); n2 = Noise(8); x, y, z = P[..., 0], P[..., 1], P[..., 2]; r = np.sqrt((P * P).sum(-1)); O = np.zeros((n, n, 8)); about_(F_, SC_, P, O); dl, gl, bo, al = O[..., 0], O[..., 1], O[..., 2], O[..., 7]; Q = np.stack([al, -dl, z], -1); H_ = giver()
    cutf = (K == 1); gloss = np.full((n, n), .6); lift = np.zeros((n, n)); fine = np.clip(1.2 - um / 2.2, 0, 1); T = lambda e, w=0.: smoothstep(w - .5 * um - .2, w + .5 * um + .2, e); dl = np.maximum(dl, 0.)
    slow = .6 * no(P / 1900.) + .4 * no(P / 620. + 3); mid = no(P / 150. + 7)
    if True:
        # ---- the loose tissue: pale threads that run along the lining, small dark cells between them, many right under the lining, and the finest vessels
        W = np.array([1 / 46., 1 / 7., 1 / 46.]); w_ = Q + np.stack([0 * x, 26 * no(P / 210. + 3) + 9 * no(P / 62.), 0 * x], -1); co = (.6 * no(w_ * W) + .4 * n2(w_ * W * 2.3 + 7)) * min(1, 6 / um); lp = mixc(C_('#86392f'), C_('#b57463'), .5 + .55 * co + .6 * slow + .35 * mid); lp = mixc(lp, C_('#c98f78'), smoothstep(.25, .7, no(w_ * np.array([1 / 150., 1 / 26., 1 / 150.]) + 19)) * .5); lp = lp * (1 - .22 * smoothstep(260, 40, dl))[..., None]; lp = mixc(lp, C_('#96382f') * (1 + .5 * slow + .35 * mid)[..., None], .62 * smoothstep(900, 4200, r)); lift += cutf * co * 1.5 * min(1, 5 / um)
        if um < 5: d = spots(P * np.array([.8, 1.25, .8]), 15.); crowd = np.clip(.25 + .75 * smoothstep(240, 50, dl) + .5 * no(P / 90. + 2), 0, 1); hit = smoothstep(.20 + .13 * um / 4, .12, d - .10 * crowd) * smoothstep(-.35, .1, no(P / 24. + 40) + crowd - .55); lp = mixc(lp, C_('#4c2a45'), hit * .80 * min(1, 2.6 / um)); lift += cutf * hit * .9
        c_ = spots2((al * .40 + 9 * no(P / 60.)) / 44., (dl + 7 * no(P / 45. + 9)) / 44.); near_v = smoothstep(56, 62, dl) * smoothstep(420, 150, dl); cap = smoothstep(.115 + .4 * um / 44, .085, c_) * near_v; rim_ = smoothstep(.165 + .4 * um / 44, .135, c_) * near_v; lp = mixc(lp, C_('#cf9a86'), rim_ * .7 * min(1, 5 / um)); lp = mixc(lp, C_('#640f10'), cap * .92 * min(1, 7 / um)); lift += cutf * (rim_ * .8 - cap * 2.4)
        alb = lp; loose_ = lp.copy()
        # ---- the bone: ivory, in fine layers, its cells as dark specks; a pale skin round it; its hollows full of red marrow and fat
        bn = T(bo) * cutf; lay = no(np.stack([al / 260., (bo + 26 * no(P / 120.)) / 13., z / 260.], -1)); ivory = mixc(C_('#9f7259'), C_('#c99f82'), .5 + .7 * lay * min(1, 9 / um) + .4 * no(P / 210.)); ivory = mixc(ivory, C_('#6f4334'), smoothstep(.16, .09, spots(P * np.array([.6, 1.6, .8]), 26.)) * min(1, 5 / um) * .75); alb = mixc(alb, ivory, bn); lift += bn * 5; peri = np.exp(-((bo + 20) / (22 + .5 * um)) ** 2) * cutf; alb = mixc(alb, C_('#7d342c'), np.exp(-((bo + 62) / (34 + .6 * um)) ** 2) * cutf * .55); alb = mixc(alb, C_('#dcb39c'), peri * .75)
        mr = (K == 5); fat = spots(P, 58.); fd = smoothstep(.52, .40, fat); marrow_ = mixc(C_('#7a1f1a') * (1 + .5 * n2(P / 8.) * min(1, 8 / um))[..., None], C_('#cf9f72'), fd * .75 * min(1, 14 / um)); alb = np.where(mr[..., None], marrow_, alb); lift += mr * fd * 6; gloss = np.where(mr, .8, gloss)
        # ---- the glands: bags of wedge-shaped cells about a fine bore, the watery ones darker, the slimy ones pale; a thin sleeve round a cluster
        g_ = T(gl) * cutf * (1 - bn)
        if g_.any():
            A = np.zeros((n, n, 4)); big_ = max(46., 3.7 * um); berries(x + 7 * no(P / 34.), y + 7 * no(P / 34. + 5), big_, A); r1, rb, h, Rb = A[..., 0], A[..., 1], A[..., 2], A[..., 3]; slimy = h < .45; e_ = .5 * um; bagm = smoothstep(-e_ - .8, e_ + .8, rb); between_ = mixc(C_('#7f3b32'), C_('#b0705c'), .5 + .5 * n2(P / 5.)); tone = np.clip(h / .45, 0, 1)
            watery = mixc(C_('#9c4f4c'), C_('#bd7568'), .5 + .6 * n2(P / 3.) * min(1, 3 / um)) * (.90 + .25 * h)[..., None]; pale = mixc(C_('#c99c7e'), C_('#dcbb98'), .5 + .7 * n2(P / 2.6 + 4) * min(1, 3 / um)) * (.88 + .16 * tone)[..., None]; bag = np.where(slimy[..., None], pale, watery)
            bore = np.where(slimy, 7.5, 5.) * (.8 + .5 * np.modf(h * 17)[0]) * big_ / 46.; bw = smoothstep(bore + e_ + .8, bore - e_ - .8, r1 + 1.3 * no(P / 4.))
            if um < 4: ang = spots(P * np.array([1, 1, 0.]), 9.5); nu = smoothstep(.36, .27, ang) * smoothstep(1., 2.6, rb) * smoothstep(np.where(slimy, 5.5, 9.), np.where(slimy, 3.5, 6.5), rb); bag = mixc(bag, C_('#55304c'), nu * .9 * min(1, 2.2 / um)); wedge = spots(P * np.array([1, 1, 0.]) + 40, 8.5); bag = bag * (1 - .16 * smoothstep(.44, .62, wedge) * min(1, 1.6 / um))[..., None]
            bag = mixc(bag, np.where(slimy[..., None], C_('#93604a'), C_('#4f1c1b')), bw * .85 * min(1, 14 / um)); all_ = mixc(between_, bag, bagm); alb = mixc(alb, all_, g_); lift += g_ * (3.6 * np.sqrt(np.clip(rb / Rb, 0, 1)) * bagm - 3.0 * bw - 1.6 * (1 - bagm)) * min(1, 9 / um) * big_ / 46.
        rim = np.exp(-((gl + 9) / (9 + .5 * um)) ** 2) * cutf * (gl > -40) * (1 - bn); alb = mixc(alb, C_('#6f2f28'), rim * .6)
        # ---- what is round the bores: a duct's two rows of cells, an artery's rings of muscle, the thin lining of the pools
        du, wh = O[..., 3], O[..., 4].astype(int); w = 15.; db = smoothstep(-w - .5 * um, -w + .5 * um, du) * cutf * (dl < DUCT[wh, 4] + 20); dc = mixc(C_('#c08062'), C_('#dba684'), .5 + .5 * n2(P / 4.) * min(1, 4 / um))
        if um < 4: s2 = spots(P, 8.2); dc = mixc(dc, C_('#54304e'), smoothstep(.40, .28, s2) * np.maximum(np.exp(-((du + 5) / 2.6) ** 2), np.exp(-((du + 11.5) / 2.4) ** 2)) * .85)
        alb = mixc(alb, dc, db); lift += db * 1.6; ar, wa = O[..., 5], O[..., 6].astype(int); ww = np.r_[ART[:, 7], 34.][wa]; ab = smoothstep(-ww - .5 * um, -ww + .5 * um, ar) * cutf; ring = .5 + .5 * np.sin(ar * 2 * np.pi / 5.4 + 2.2 * no(P / 17.)); alb = mixc(alb, mixc(C_('#a04234'), C_('#c96f58'), ring * min(1, 2.2 / um) + .5 * (1 - min(1, 2.2 / um))), ab); alb = mixc(alb, C_('#e0b295'), np.exp(-((ar + 2.2) / (1.4 + .5 * um)) ** 2) * ab * .8); alb = mixc(alb, C_('#cf9c84'), np.exp(-((ar + ww + 7) / (8 + .4 * um)) ** 2) * cutf * .55); lift += ab * 3.5
        pool = K == 2
        if pool.any(): e = ndimage.distance_transform_edt(~pool) * um; wl = smoothstep(38 + um, 12, e) * cutf * (1 - bn); alb = mixc(alb, mixc(C_('#a04a3e'), C_('#cf8a74'), .5 + .8 * no(w_ * np.array([1 / 60., 1 / 9., 1 / 60.]))), wl * .8); alb = mixc(alb, C_('#e4b59c'), smoothstep(3.5 + .8 * um, 1., e) * cutf * .75 * (1 - bn)); lift += wl * 2.
        # ---- the lining cut through: tall cells side by side, their kernels at many heights, small ones at the foot, and every so often a plump one full of slime; under them a clear pale skin
        D50 = 50.; ep = smoothstep(D50 + .5 * um, D50 - .5 * um, dl) * cutf; soft = um * 8.
        if ep.any() and um < 14:
            xs, bowl, who = plump(al, dl); xs = xs + 6. * smoothstep(140, 260, np.abs(al)) * no(P * np.array([1 / 40., .01, .01])); f = tile(H_['face'], xs / 256. + .5, np.clip(dl / D50, .002, .998) , min(soft, 9)); wall, nu, fill, gb = f[..., 0] * 2, (f[..., 1] - .5) * 4, f[..., 2], np.clip((f[..., 3] - .5) * 2, 0, 1); own = np.clip(.5 - f[..., 3], 0, .5) * (gb < .02); inb = smoothstep(-.5 * um, .5 * um, bowl); wall = np.where(bowl > 0, bowl, np.minimum(wall, -bowl)); G_ = GOB[who]; full = inb * smoothstep(G_[..., 2] + 4, G_[..., 2] - 1, dl); gb = np.maximum(gb * (1 - inb), full); nu = np.where(bowl > -.2, np.minimum(bowl, 2.6 - np.abs(dl - G_[..., 2] - 5.) * .8), nu); drops = spots2(al / 1.9, dl / 1.9); fill = np.where(full > .3, np.clip(1.15 - .75 * drops, 0, 1), fill)
            cy = mixc(np.array([.42, .118, .105]), np.array([.68, .285, .235]), .5 * smoothstep(.3, .72, fill) + .4 * smoothstep(.1, 1.8, wall) + .25 * n2(P / 1.1) * fine); cy = cy * (.80 + 1.5 * own + .10 * no(P / 3.))[..., None]; band = smoothstep(1.5, 3, dl) * smoothstep(15, 8, dl); cy = mixc(cy, np.array([.46, .13, .10]), .45 * band * smoothstep(.55, .8, fill) * fine)
            mu = mixc(np.array([.42, .19, .13]), np.array([.74, .50, .345]), smoothstep(.45, .95, fill) * (.7 + .3 * fine)); mu = mixc(mu, np.array([.55, .20, .15]), smoothstep(1.3, 0, wall) * .7); cy = mixc(cy, mu, gb * smoothstep(12, 4, um)); nin = smoothstep(-.3 - .5 * um, .3 + .5 * um, nu); nc = mixc(np.array([.135, .040, .115]), np.array([.30, .115, .235]), .5 + .7 * n2(P / 1.3 + 9)); nc = nc * (.85 + .35 * smoothstep(0, 2, nu))[..., None]; cy = mixc(cy, nc, nin * .92 * (1 - gb)); cy = mixc(cy, np.array([.17, .045, .045]), smoothstep(.10 + 1.1 * um, 0, wall) * (.85 if um < .5 else .55 * min(1, .9 / um))); cy = mixc(cy, np.array([.90, .52, .42]), np.exp(-((wall - .34) / .16) ** 2) * .28 * (um < .3)); cy = cy * (.66 + .34 * smoothstep(0, 1.6, wall))[..., None]
            alb = mixc(alb, cy, ep); lift += ep * (1.5 * np.sqrt(np.clip(wall / 2.2, 0, 1)) + 1.1 * gb + .7 * nin * np.clip(nu, 0, 1.5) + .25 * (fill - .5) * fine) * min(1, 2 / um); gloss = np.where(ep > .5, .55 + .35 * gb, gloss)
        elif ep.any(): alb = mixc(alb, mixc(C_('#8d4544'), C_('#b7685a'), .5 + .5 * no(P / 30.)), ep)
        bm = smoothstep(D50 - .5 * um, D50 + .5 * um, dl) * smoothstep(D50 + 7.4 + .5 * um, D50 + 4.6 - .5 * um, dl + 1.2 * no(P / 22.)) * cutf; alb = mixc(alb, np.array([.50, .285, .215]) * (1 + .30 * co + .12 * n2(P * np.array([1 / 9., 1 / 1.1, 1 / 9.])) * fine)[..., None], bm * .92); lift += bm * .4
        if um > 1.2: alb = mixc(alb, np.array([.66, .36, .28]), smoothstep(7, 0, dl) * cutf * (dl > -2) * .5 * min(1, 7 / um))   # (the hairs, too small to tell: a pale edge)
        # ---- inside the bores: wet, wine-red, dark a little way down
        inn = (K >= 2) & (K <= 4); lin_ = np.array([[.5] * 3, [.5] * 3, lin('#7a1b20'), lin('#b8795c'), lin('#a44a3a'), [.5] * 3, [0., 0., 0.]])[K]; alb = np.where(inn[..., None], lin_ * (1 + .22 * no(P / 90.) + .12 * no(P / 26.) * min(1, 20 / um))[..., None], alb); gloss = np.where(inn, .95, gloss)
    # ---- how it stands, and the light on it: as in models/lv_cut.py. (A pixel is no hole's edge: what is steeper than the picture can show is leaned)
    lift += (.45 * um * no(P / (8 * um)) * (um > 1)) * cutf + cutf * 1.6 * no(P / 38.) * min(1, 8 / um) * smoothstep(30, 90, r); H2 = relief + lift; P2 = np.stack([P[..., 0], P[..., 1], H2], -1)
    gx, gy = np.gradient(H2, um, axis=1), -np.gradient(H2, um, axis=0); N2 = norm(np.stack([-gx, -gy, np.ones_like(gx)], -1)); ao = np.zeros((n, n)); sky(P2, N2, wide / 9., ao); near_ = np.zeros((n, n)); sky(P2, N2, 7. if um < .5 else 18. if um < 3 else 70., near_); ao = np.clip(ao, .05, 1) * np.clip(.35 + .65 * near_, 0, 1); sun = np.zeros((n, n)); lamp(H2, KEY, um, .30, sun)
    nk = np.clip((N2 @ KEY + .25) / 1.25, 0, 1) * sun; nr = np.clip(N2 @ RIM, 0, 1) * ao; up = .5 + .5 * N2[..., 1]; E = nk[..., None] * np.array([1.95, 1.76, 1.60]) + (ao * up)[..., None] * np.array([.44, .38, .37]) + nr[..., None] * np.array([.40, .36, .38]) + ((1 - ao) * .07)[..., None] * np.array([1., .2, .14])
    for c, s_ in enumerate((8., 3., 2.)):
        g = min(s_ / um, 26); E[..., c] = .62 * E[..., c] + .38 * ndimage.gaussian_filter(E[..., c], g) if g > .4 else E[..., c]
    if inn.any(): fall = np.exp(np.minimum(relief, 0) / np.select([K == 2, K == 3], [230., 46.], 60.)); E = np.where(inn[..., None], E * (.20 + .80 * fall)[..., None], E)
    c = np.clip(alb * E, 0, 4); mask = q['D'] < 0; np.savez(f'{WORK}/plate{k}.npz', c=c.astype(np.float32), n=N2.astype(np.float32), h=H2.astype(np.float32), g=gloss.astype(np.float32), a=ao.astype(np.float32), m=mask, d=q['D'], b=alb.astype(np.float32), l=np.clip(np.abs(alb - loose_).sum(-1) * 40, 0, 1).astype(np.float32)); say('painted', k, 'mean', c[mask].mean(0).round(3), 'lift', lift.min().round(1), lift.max().round(1))
def sheet(ks, px=640):
    A = []
    for k in ks: q = got(k, 'plate'); A.append(Image.fromarray((np.clip(film_(q['c'] * q['m'][..., None]), 0, 1) * 255).astype(np.uint8)).resize((px, px), Image.LANCZOS))
    w = min(3 if len(A) > 4 else 2, len(A)); S = Image.new('RGB', (w * px, -(-len(A) // w) * px)); [S.paste(a, (i % w * px, i // w * px)) for i, a in enumerate(A)]; S.save(f'{WORK}/sheet.jpg', quality=92); say('sheet', ks)
def words():
    """what sets/ns_cut.js holds of the large shape (NOSEHEAD): WALL, the side wall without its folds (hundredths of a cm, a number every 2 mm along the head and up), and RIM, the cut's outline from the floor's side
    round both folds (hundredths of a mm, x and y in turn), which the folds' own rear ends are drawn out from"""
    x, y = np.meshgrid(-4.6 + .2 * np.arange(38), -1.4 + .2 * np.arange(23)); W = np.round(100 * table(W_ * 1e-4, x, y)).astype(int)
    st = 60.; xs = np.arange(-12000., 9000., st); ys = np.arange(LOW, TOP + 1, st); D = np.array([[skin(F_, a, b, 0.) for a in xs] for b in ys]); D = np.where(np.array([[wall(W_, a, b, 0.) for a in xs] for b in ys]) < -1200., -500., D)
    C = max(measure.find_contours(D, 0.), key=len); C = np.stack([xs[0] + st * C[:, 1], ys[0] + st * C[:, 0]], 1); C = C[::-1] if C[0, 1] > C[-1, 1] else C; C = np.stack([ndimage.gaussian_filter1d(C[:, q], 2., mode='nearest') for q in (0, 1)], 1); keep = [0]
    def thin(a, b):
        if b - a < 2: return []
        u = C[b] - C[a]; q = C[a + 1:b] - C[a]; l = np.linalg.norm(u) + 1e-9; d = np.abs(u[0] * q[:, 1] - u[1] * q[:, 0]) / l; i = int(d.argmax()); return thin(a, a + 1 + i) + [a + 1 + i] + thin(a + 1 + i, b) if d[i] > 26. or l > 1300. else []
    k = [0] + thin(0, len(C) - 1) + [len(C) - 1]; R = np.round(C[k] / 10).astype(int); say('outline', len(R), R[0], R[-1]); print(json.dumps({'WALL': W.ravel().tolist(), 'RIM': R.ravel().tolist()}))
def tufts():
    """the cells of one square of the lawn (256 um, it repeats): where each that bears hairs has its middle, and how the lining lies round about ours, a number every 64 um: x -2048 to 2048, z 0 to -2048"""
    c = giver()['cells']; n = c.shape[0]; j, i = np.mgrid[0:n, 0:n]; u = (i + .5) / n * 256; v = (j + .5) / n * 256; q = np.stack([(u + (c[..., 0] - .5) * 16) % 256, (v - (c[..., 1] - .5) * 16) % 256], -1).reshape(-1, 2); w = c[..., 2].ravel(); g = c[..., 3].ravel(); o = np.argsort(-w); q, w, g = q[o], w[o], g[o]; T = []
    H = cKDTree(q, boxsize=256.); free = np.ones(len(q), bool)
    for k in range(len(q)):
        if not free[k]: continue
        m = np.array(H.query_ball_point(q[k], 2.6)); free[m] = False
        if len(m) * (256 / n) ** 2 > 12 and np.median(g[m]) < .55: T.append(np.median((q[m] - q[k] + 128) % 256 - 128, 0) + q[k])
    T = np.array(T) % 256; xs = np.arange(-2048, 2049, 64.); zs = -np.arange(0, 2049, 64.); G = np.zeros((len(zs), len(xs)))
    for a, z in enumerate(zs):
        for b, x in enumerate(xs):
            y = 0.
            for _ in range(12): y -= skin(F_, x, y, z)
            G[a, b] = y
    say('cells that bear hairs', len(T), 'the lining round them', G.min().round(1), G.max().round(1)); return T, G
# ------------------------------------------------------------------- the lining's own pictures --
def rolls(n, wave, seed, p=2.):
    """a soft noise that repeats: n points a turn, `wave` of them long; mean 0, spread 1"""
    r = np.random.default_rng(seed).normal(size=(n, n)); f = np.hypot(np.fft.fftfreq(n)[:, None], np.fft.fftfreq(n)[None]); a = np.real(np.fft.ifft2(np.fft.fft2(r) * np.exp(-(f * wave) ** p))); return (a - a.mean()) / a.std()
def facing(h, um):
    gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) / (2 * um); gy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) / (2 * um); return norm(np.stack([-gx, -gy, np.ones_like(h)], -1))   # (across, back into the picture)
def branches(n, seed, trees, wide, long_):
    """vessels that fork as they grow finer, in a square that repeats (0 to 1)"""
    from PIL import ImageDraw
    r = np.random.default_rng(seed); I = Image.new('L', (n, n), 0); d = ImageDraw.Draw(I)
    def grow(x, y, a, w, left):
        way = a; off = 0.; turn = r.normal() * .0025
        while left > 0:
            s = 5.; off += -.045 * off + r.normal() * .085; way += turn; a = way + off; u, v = x + s * np.cos(a), y + s * np.sin(a); left -= s
            for p in (-n, 0, n):
                for q in (-n, 0, n):
                    if -20 < x + p < n + 20 and -20 < y + q < n + 20: d.line((x + p, y + q, u + p, v + q), fill=int(np.clip(70 + 60 * w, 70, 255)), width=max(1, int(round(w)))); d.ellipse((u + p - w / 2, v + q - w / 2, u + p + w / 2, v + q + w / 2), fill=int(np.clip(70 + 60 * w, 70, 255))) if w > 1.6 else None
            x, y = u, v
            if r.random() < .055 and w > .55: k = r.choice([-1, 1]) * r.uniform(.45, 1.05); grow(x, y, a + k, w * r.uniform(.5, .75), left * r.uniform(.5, .95)); way -= .25 * k; w *= .88
    for _ in range(trees): grow(*(r.random(2) * n), r.random() * 6.283, wide * r.uniform(.6, 1.1), long_ * r.uniform(.6, 1.2))
    return np.asarray(I) / 255.
def tiles():
    """two that repeat, each a share of the mean colour (a half: as it is) and which way it faces, how wet: `far` 8 mm a turn, the mucous membrane with its net of fine vessels; `near` 256 um, its cells from above, tufted ones and domed slime cells"""
    n = 1024; um = 8000 / n; h = .5 * rolls(n, 40, 1) + .25 * rolls(n, 14, 2); j, i = np.mgrid[0:n, 0:n]
    v = np.clip(ndimage.gaussian_filter(branches(n, 3, 26, 3.4, 620), .7, mode='wrap') + .6 * ndimage.gaussian_filter(branches(n, 9, 60, 1.6, 300), .6, mode='wrap'), 0, 1); deep = ndimage.gaussian_filter(branches(n, 14, 12, 9., 800), 5., mode='wrap')   # (fine ones near the surface; broad ones that shine through from below)
    c = np.ones((n, n, 3)) * (1 + .055 * rolls(n, 120, 31) + .04 * rolls(n, 26, 32))[..., None]; c *= np.array([1., 1., 1.]) + (.05 * rolls(n, 70, 33))[..., None] * np.array([.4, 1., 1.]); c = c * (1 - v[..., None] * np.array([.34, .74, .66])) * (1 - deep[..., None] * np.array([.42, .50, .26])) * (1 + rolls(n, 200, 35)[..., None] * np.array([.04, .11, .11])); r = np.random.default_rng(5); d = np.full((n, n), 1e3)   # (the glands' mouths: small dimples, a pale rim round each)
    for _ in range(150): y, x = r.random(2) * n; dy = (j - y + n / 2) % n - n / 2; dx = (i - x + n / 2) % n - n / 2; d = np.minimum(d, np.hypot(dx, dy) * um / r.uniform(.8, 1.2))
    pit = np.exp(-(d / 26) ** 2); rim = np.exp(-((d - 52) / 24) ** 2); c = c * (1 - .42 * pit[..., None] * np.array([.8, 1, 1])) * (1 + .07 * rim[..., None]); z = 9 * h + 1.2 * rolls(n, 9, 41) + 5 * rolls(n, 24, 42) - 5 * v - 16 * pit + 3 * rim; far = (c / c.mean((0, 1)), facing(z, um), .80 + .14 * np.clip(rolls(n, 50, 51), -1, 1) - .3 * pit)
    m = 512; H_ = giver(); um = 256 / m; v_, u_ = (np.mgrid[0:m, 0:m] + .5) / m; q = tile(H_['cells'], u_, v_, um * 2.); gb = smoothstep(.45, .75, q[..., 3]); dx, dz = (q[..., 0] - .5) * 16, (q[..., 1] - .5) * 16; edge = q[..., 2] * 3; fu = tile(H_['fur'], u_ * 10 + .2 * np.sin(6.2832 * v_), v_ * 10, um * 21.); tuft = np.clip(.62 * fu[..., 2] + .20 * smoothstep(0, 1.6, edge) + .10 * rolls(m, 5, 61) - .04, 0, 1); dome_ = np.sqrt(np.clip(1 - (dx * dx + dz * dz) / 13., 0, 1))
    lawn = mixc(np.array([.30, .075, .060]), np.array([.74, .40, .31]), smoothstep(.12, .85, tuft)) * (.82 + .32 * fu[..., 3])[..., None]; own = .5 + .5 * np.sin(dx * 0 + rolls(m, 30, 62)); lawn = lawn * (.92 + .16 * own)[..., None]; gob = mixc(np.array([.42, .17, .125]), np.array([.80, .53, .39]), dome_); a = lawn * (1 - gb)[..., None] + gob * gb[..., None]; near = (a / a.mean((0, 1)), facing(gb * dome_ * 2.6 + (1 - gb) * tuft * 1.5, um), .55 + .4 * gb)
    np.savez(f'{WORK}/tiles.npz', **{f'{k}{q}': a.astype(np.float32) for k, t in (('far', far), ('near', near)) for q, a in zip('cng', t)}); say('tiles')
def lining_paint():
    """the colour of each corner of that net, its light in it: that story's own of its walls (so that ours takes over unseen), warmer and redder towards our cell, and darker where the folds' roots were"""
    z = np.load(f'{WORK}/lining.npz'); K = np.load(f'{WORK}/field.npz')['K'].astype(float); no = Noise(5); R = {}
    for n in 'hwp':
        P, N, O = z[n + 'pos'].astype(float), z[n + 'nrm'].astype(float), z[n + 'o']; q = np.stack([(P[:, 0] - LEAN * P[:, 2] - LO[0]), P[:, 1] - LO[1], P[:, 2] - LO[2]]) / STEP / 4; hc = np.stack([ndimage.map_coordinates(ndimage.gaussian_filter(K[..., c], 1.), q, order=1, mode='nearest') for c in range(3)], -1); r = np.linalg.norm(P, axis=1)
        slow = .6 * no(P / 2600.) + .4 * no(P / 900. + 3); side = smoothstep(-400, 1500, P[:, 2]) * smoothstep(0, 1500, -np.array([skin(F_, *p) for p in P])); c = hc * (1 + .12 * slow)[:, None] * mixc(np.array([.94, .80, .78]), np.array([.80, .56, .52]), side); c = mixc(c, np.array([.60, .235, .185]) * (1 + .14 * slow)[:, None], .8 * smoothstep(3800, 700, r))
        ao, fr, sun = O[:, 0], O[:, 1], O[:, 2]; nk = np.clip((N @ KEY + .30) / 1.30, 0, 1) * sun; nr = np.clip(N @ RIM, 0, 1) * ao; up = .5 + .5 * N[:, 1]; face_ = np.clip(N[:, 2] * .8 + .35, 0, 1)
        E = nk[:, None] * np.array([1.62, 1.46, 1.34]) + (ao ** 1.2 * up)[:, None] * np.array([.40, .34, .33]) + nr[:, None] * np.array([.22, .20, .21]) + (fr * face_)[:, None] * np.array([1.05, .93, .88]) + ((1 - ao) * .10)[:, None] * np.array([1., .22, .15])
        R[n] = np.clip(c * E, 0, 4); say('lining', n, 'that story\'s', hc.mean(0).round(3), 'ours', R[n].mean(0).round(3), 'light', E.mean(0).round(2))
    return z, R
NET = 129; FLAT = 3   # (FLAT: so many of the widest have no heights: a pool's depth is nothing there)
def packed(q=(41, 22)):
    """data/ns_cut.bin (sets/ns_cut.js, NOSEPLATES): of each plate c, colour with its light (square root of its share of 1.55), n, how it faces and how wet it is (half as fine), h, heights as steps from corner to corner, d, how far out of the lining (a fortieth of a corner's step, at most three)"""
    im = {}; arr = {}; meta = {'net': NET, 'plates': []}
    def pic(a, quality): b = io.BytesIO(); Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)).save(b, 'WEBP', method=6, quality=quality); return b.getvalue()
    half = lambda a: (a[::2, ::2] + a[1::2, ::2] + a[::2, 1::2] + a[1::2, 1::2]) / 4
    import ns_tissue as T_   # (the cells, what is in them and what they stand on)
    FINE = T_.FINE
    for k in [*range(LAST), *FINE]:
        z = np.load(f'{WORK}/plate{k}t.npz') if k > 4 else got(k, 'plate'); z = {q: z[q] for q in (z.files if k > 4 else z)}; n = z['h'].shape[0]; w, cx, cy = PLATE[k] if k < LAST else FINE[k]; m = z['m'] | (z['d'] < 3 * w / n); idx = ndimage.distance_transform_edt(~m, return_distances=False, return_indices=True) if not m.all() else None; fill = (lambda a: a[idx[0], idx[1]]) if idx is not None else (lambda a: a)
        fine = k > 10; im[f'c{k}'] = pic(np.sqrt(np.clip(fill(z['c']) / 1.55, 0, 1)), q[0] - 8 * fine); N = norm(half(fill(z['n']))); im[f'n{k}'] = pic(np.stack([N[..., 0] * .5 + .5, N[..., 1] * .5 + .5, half(fill(np.maximum(z['g'] * (.35 + .65 * z['a']), .05)))], -1), q[1] - 12 * fine)
        t = (np.arange(NET) / (NET - 1)) * n - .5; at = np.meshgrid(t, t, indexing='ij'); step = w / (NET - 1); d = ndimage.map_coordinates(z['d'].astype(float), at, order=1, mode='nearest'); arr[f'd{k}'] = np.round(np.clip(d / step, -3, 3) * 40).astype(np.int8).ravel(); lo = hi = 0.
        if k >= FLAT:
            h = ndimage.map_coordinates(ndimage.gaussian_filter(fill(z['h']).astype(float), n / NET * .35), at, order=1, mode='nearest'); h = eased(h, 1.6 * step); lo, hi = float(h.min()), float(h.max()); v = np.round((h - lo) / (hi - lo) * 4095).astype(np.int64); e = np.diff(v, axis=0, prepend=0); e = np.diff(e, axis=1, prepend=0); arr[f'h{k}'] = e.astype(np.int16).ravel()
        meta['plates'].append({'k': k, 'w': w, 'x': cx, 'y': cy, 'lo': lo, 'hi': hi})
    z = np.load(f'{WORK}/tiles.npz')
    for k, qc, qn in (('far', 46, 30), ('near', 40, 30)): im['c' + k] = pic(np.sqrt(np.clip(z[k + 'c'] / 4, 0, 1)), qc); t = np.stack([z[k + 'n'][..., 0] * .5 + .5, z[k + 'n'][..., 1] * .5 + .5, z[k + 'g']], -1); im['n' + k] = pic(half(t) if k == 'far' else t, qn)
    z, R = lining_paint(); meta['nets'] = {}
    for n in 'hwp':
        i = z[n + 'idx']; i = i[~(np.linalg.norm(z[n + 'pos'], axis=1)[i] < 2050).all(1)] if n == 'w' else i   # (nothing of the wide net under the patch: a gland's open duct showed it as a bar across)
        m = Mesh(z[n + 'pos'], i, z[n + 'nrm'], c=R[n], a=z[n + 'a'], o=z[n + 'o']); m = cache_order(m); lo = m.pos.min(0); s = m.pos.max(0) - lo; s = np.where(s > 0, s, 1); arr[n + 'P'] = np.round((m.pos - lo) / s * 65535).astype(np.uint16).T.ravel(); N = np.round(np.asarray(m.nrm) * 127).astype(np.int8); arr[n + 'N'] = N.T.ravel(); arr[n + 'C'] = np.concatenate([np.round(np.sqrt(np.clip(m.at['c'] / 1.55, 0, 1)) * 255).astype(np.uint8).T.ravel(), np.round(np.clip(m.at['o'][:, 0], 0, 1) * 255).astype(np.uint8)]); arr[n + 'A'] = np.round(np.clip(m.at['a'], -65000, 65000) / 2).astype(np.int16); i = m.idx.ravel().astype(np.int64); arr[n + 'I'] = (np.diff(i, prepend=0) & 65535).astype(np.uint16); meta['nets'][n] = {'lo': lo.tolist(), 'size': s.tolist(), 'n': len(m.pos)}
    b = np.load(f'{WORK}/things.npz')['base']; arr['feet'] = np.round(b[(np.abs(b[:, 0]) < 13) & (np.abs(b[:, 2]) < .9)][:, [0, 2]] * 2000).astype(np.int16).ravel(); arr['brow'] = np.stack(T_.brow(), -1).ravel(); im['air'] = pic(np.sqrt(T_.behind() / .25), 50)
    T, G = tufts(); arr['tufts'] = np.round(T / 256 * 65535).astype(np.uint16).ravel(); arr['ground'] = np.round(G * 10).astype(np.int16).ravel(); film(data_file(__file__, 'ns_cut'), arrays=arr, images=im, meta=meta)
if __name__ == '__main__' and len(sys.argv) > 1:
    a, ks = sys.argv[1], [int(q) for q in sys.argv[2:] if q.isdigit()]
    if a == 'field': field()
    if a == 'section': section()
    if a == 'lining': lining()
    if a == 'tiles': tiles()
    if a == 'cut': [bare(k) for k in ks or range(LAST)]
    if a == 'paint': [paint(k) for k in ks or range(LAST)]; sheet(ks or range(LAST))
    if a == 'sheet': sheet(ks or range(LAST))
    if a == 'tufts': tufts()
    if a == 'words': words()
    if a == 'net': tiles(); lining(); packed()
    if a == 'all': section(); lining(); tiles(); [bare(k) for k in range(LAST)]; [paint(k) for k in range(LAST)]; sheet(range(LAST)); packed()
    if a == 'pack': packed()
