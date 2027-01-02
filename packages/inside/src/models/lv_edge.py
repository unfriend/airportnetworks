"""Where the knife comes out of the liver (sets/organs.js, SLAB and FACE; notes/lv_cut.md): the cut's outline is the line in which its face meets the liver's own skin, and that skin has triangles of up to 29 mm there. Here they are
made small along that line (1.1 mm), at the foot of the two walls the knife left (1.6 mm) and under it (5 mm), the skin between them fair, and every corner of it is told how far it is from the line: a smooth curve of its own, which the shader draws the edge by.
Ours alone; the liver's form as models/organs.py has it (Human Reference Atlas, CC BY 4.0).
  python lv_edge.py            data/organs_fine.bin, in place: each time models/organs.py has written it anew, and once (a file that has been told is left alone)        look   the outlines as pictures, in $LV_WORK
Told: aUv.x of the liver's skin, (d + 20) / 40, d mm: over 0 on the face, 0 (-20) where it does not matter."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lv_light import *
import lv_cut as LC
from scipy.sparse import coo_matrix, diags
from scipy.sparse.linalg import spsolve
SO, SZ, SX = np.array([-.276999, .060000, .958995]), np.array([-.016650, -.998198, .057643]), np.array([.960726, 0., .277499]); LIVER = 3
R_ = {'u8': np.uint8, 's8': np.int8, 'u16': np.uint16, 's16': np.int16, 'u32': np.uint32, 'f32': np.float32}
# the knife's walls, mm: how steep, which way, how far off, how bent: above and to the right it went in steep (so one sees that a slab is gone), to the left and the lower left it comes out flat; towards the two walls the floor sinks by DROP. The same numbers stand in
# sets/organs.js (WALLS). Inside 16 mm of our cell it is the face of models/lv_cut.py (slab), whose picture is laid on it and bent up the walls
WALLS, DROP = ((2.0, -.16, -.987, 25., .0095), (1.5, .97, .2431, 34., .0085), (.60, -.98, .199, 38., .004), (.70, -.60, .80, 43., .004)), 4.5
def feet(x, z): x, z = np.asarray(x, float), np.asarray(z, float); return [x * a + z * b - c + w * (x * b - z * a) ** 2 for _, a, b, c, w in WALLS]     # (how far beyond each wall's foot, mm)
def slab(x, z):
    u = feet(x, z); q = np.stack([k[0] * v for k, v in zip(WALLS, u)]); r = q * q; q = np.maximum(.5 * (q + np.sqrt(r + 4)) - 1 / np.sqrt(r + 16), 0); return np.sqrt((q * q).sum(0)) - DROP * (1 - (1 - smoothstep(-9, 0, u[0]) * smoothstep(-36, -14, np.asarray(x, float))) * (1 - smoothstep(-9, 0, u[1])))
def unoct(e): z = 1 - np.abs(e).sum(1); t = np.maximum(-z, 0)[:, None]; n = np.c_[e - np.where(e >= 0, 1, -1) * t, z]; return norm(n)
def split(T, cut):
    """every triangle parted at those of its sides that are to be cut. cut: {side: its new corner}. Gives the new ones and whose child each is"""
    out, of = [], []
    for i, (a, b, c) in enumerate(T):
        m = [cut.get((min(p, q), max(p, q))) for p, q in ((a, b), (b, c), (c, a))]; k = sum(v is not None for v in m)
        if k == 0: L = [(a, b, c)]
        elif k == 3: L = [(a, m[0], m[2]), (m[0], b, m[1]), (m[2], m[1], c), (m[0], m[1], m[2])]
        else:
            while not (m[0] is not None and (k == 1 or m[1] is not None)): a, b, c, m = b, c, a, m[1:] + m[:1]
            L = [(a, m[0], c), (m[0], b, c)] if k == 1 else [(a, m[0], c), (m[0], m[1], c), (m[0], b, m[1])]
        out += L; of += [i] * len(L)
    return np.array(out), np.array(of)
def outline(P, T, o):
    """the line itself: the skin's height over the face on a net of .25 mm, smoothed, and where it is nought; a closed line of points on the face, mm (x, over, z)"""
    from skimage import measure
    n = 720; g = (np.arange(n) + .5) * .25 - n * .125; a, b, c = (P[T[:, j]] for j in range(3)); nr = np.cross(b - a, c - a); H = np.full((n, n), -60.)
    for A, B, C in zip(a[nr[:, 1] > 0], b[nr[:, 1] > 0], c[nr[:, 1] > 0]):
        x0, x1 = np.searchsorted(g, [min(A[0], B[0], C[0]), max(A[0], B[0], C[0])]); z0, z1 = np.searchsorted(g, [min(A[2], B[2], C[2]), max(A[2], B[2], C[2])])
        if x1 <= x0 or z1 <= z0: continue
        X, Z = np.meshgrid(g[x0:x1], g[z0:z1]); D = (B[0] - A[0]) * (C[2] - A[2]) - (C[0] - A[0]) * (B[2] - A[2])
        if abs(D) < 1e-9: continue
        u = ((X - A[0]) * (C[2] - A[2]) - (C[0] - A[0]) * (Z - A[2])) / D; v = ((B[0] - A[0]) * (Z - A[2]) - (X - A[0]) * (B[2] - A[2])) / D; k = (u >= -1e-4) & (v >= -1e-4) & (u + v <= 1.0001); h = A[1] + u * (B[1] - A[1]) + v * (C[1] - A[1]); S = H[z0:z1, x0:x1]; S[k] = np.maximum(S[k], h[k])
    X, Z = np.meshgrid(g, g); F_ = np.clip(H - slab(X, Z), -6, 6); L, m = ndimage.label(F_ > 0); IN = ndimage.binary_fill_holes(L == L[n // 2, n // 2]); d = (ndimage.distance_transform_edt(IN) - ndimage.distance_transform_edt(~IN)) * .25; d = ndimage.gaussian_filter(d, 2.4 / .25)     # (a knife's line has no corner)
    q = max(measure.find_contours(d, 0), key=len) * .25 - n * .125 + .125; q = q[:-1, ::-1]; s = np.r_[0, np.cumsum(np.hypot(*np.diff(np.r_[q, q[:1]], axis=0).T))]; t = np.linspace(0, s[-1], int(s[-1] / .2), endpoint=False); q = np.stack([np.interp(t, s, np.r_[q[:, j], q[:1, j]]) for j in (0, 1)], 1)
    w = rng(12).normal(size=len(q)); live = sum(k * (lambda v: v / v.std())(ndimage.gaussian_filter1d(w if i else w[::-1], r / .2, mode='wrap')) for i, (r, k) in enumerate(((9, .34), (3.2, .10)))); q = ndimage.gaussian_filter1d(q, 4, axis=0, mode='wrap'); tn = norm(np.roll(q, -1, 0) - np.roll(q, 1, 0)); q = q + np.c_[-tn[:, 1], tn[:, 0]] * live[:, None]; return q, t[-1]     # (nor is it drawn with a ruler: a third of a millimetre to and fro)
def told(P, over, q):
    """how far each corner lies from the line, mm, over 0 inside"""
    from skimage.measure import points_in_poly
    C = np.c_[q[:, 0], slab(q[:, 0], q[:, 1]), q[:, 1]]; Q = P - np.c_[0 * over, np.maximum(over, 0), 0 * over]; d, _ = cKDTree(C).query(Q); inn = points_in_poly(P[:, [0, 2]], q); return d * np.where(np.where(np.abs(over) < 2.5, inn, over > 0), 1, -1)
def one(k, at, V, N, T, free, more):
    """a figure's liver: V mm in the figure's frame, N, T its triangles; free: which corners may be moved; more: what else the corners carry (n x m). Gives the new corners' places, ways and load after the old ones, the triangles, whose child each is, and the distance"""
    B = np.stack([SX, SO, SZ], 1); P = (V - at) @ B; M = N @ B; u, w = np.unique(np.round(P, 3), axis=0, return_inverse=True); w = w.ravel(); of = np.arange(len(T)); n0 = len(P)
    over = lambda P: P[:, 1] - slab(P[:, 0], P[:, 2])
    for turn in range(12):
        o = over(P); q, length = outline(P, T, o) if turn in (0, 4) else (q, length); d = told(P, o, q); E = np.unique(np.sort(np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1), axis=0); a, b = E[:, 0], E[:, 1]; l = np.linalg.norm(P[a] - P[b], axis=1)
        mids = [P[a] * (1 - f) + P[b] * f for f in np.linspace(0, 1, 9)]; ds = np.stack([told(m, over(m), q) for m in mids]); near, big = np.abs(ds).min(0) * np.where((ds.min(0) < 0) & (ds.max(0) > 0), 0, 1), ds.max(0); want = np.where(big > 0, np.minimum(5., 1.1 + .6 * np.maximum(near - .7, 0)), 1.1 + .9 * np.maximum(near - .7, 0)); foot = np.stack([np.minimum(np.abs(feet(m[:, 0], m[:, 2])[0]), np.abs(feet(m[:, 0], m[:, 2])[1])) for m in mids]).min(0); want = np.where(big > 0, np.minimum(want, 1.6 + .7 * np.maximum(foot - 2, 0)), want); want[big < -5] = 1e9; cut = l > want * 1.35
        if not cut.any(): break
        a, b = a[cut], b[cut]; m = (P[a] + P[b]) / 2; ta = m - M[a] * ((m - P[a]) * M[a]).sum(1, keepdims=True); tb = m - M[b] * ((m - P[b]) * M[b]).sum(1, keepdims=True); ok = (M[a] * M[b]).sum(1) > .6; m = np.where(ok[:, None], .4 * m + .6 * (ta + tb) / 2, m)     # (the new corner bows out with the skin)
        ids = len(P) + np.arange(len(a)); P = np.r_[P, m]; M = np.r_[M, norm(M[a] + M[b])]; more = np.r_[more, (more[a] + more[b]) / 2]; free = np.r_[free, free[a] & free[b]]; T, c = split(T, dict(zip(zip(a.tolist(), b.tolist()), ids.tolist()))); of = of[c]
    say(k, 'after', turn, 'turns:', len(T), 'triangles,', len(P) - n0, 'corners more; the line', round(length), 'mm')
    # fair: as little bent as can be, near the line and under the knife, and hardly off from where it was
    _, w = np.unique(np.round(P, 3), axis=0, return_inverse=True); w = w.ravel(); m = w.max() + 1; X = np.zeros((m, 3)); X[w] = P; I = w[T]; e = np.concatenate([I[:, [0, 1]], I[:, [1, 2]], I[:, [2, 0]]]); A = coo_matrix((np.ones(len(e) * 2), (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), (m, m)).tocsr(); A.data[:] = 1; L = diags(1 / np.maximum(np.asarray(A.sum(1)).ravel(), 1)) @ A - diags(np.ones(m)); dw = np.full(m, -99.); np.maximum.at(dw, w, d := told(P, over(P), q)); fr = np.ones(m, bool); np.logical_and.at(fr, w, free); z = smoothstep(-7, -2.5, dw) * fr; W = diags(.004 + 50. * (1 - z)); Y = spsolve((L.T @ L + W).tocsc(), W @ X); off = np.linalg.norm(Y - X, axis=1); say('moved by', np.round(np.percentile(off[z > .5], [50, 95, 100]), 2), 'mm'); P2 = Y[w]
    fn = np.cross(Y[I[:, 1]] - Y[I[:, 0]], Y[I[:, 2]] - Y[I[:, 0]]); nn = np.zeros((m, 3)); [np.add.at(nn, I[:, j], fn) for j in range(3)]; nn = norm(nn)[w]; s = z[w][:, None] * (np.sum(nn * M, 1) > .3)[:, None]; M = norm(M * (1 - s) + nn * s); o = over(P2); q, _ = outline(P2, T, o); d = told(P2, o, q); C = cKDTree(np.c_[q[:, 0], slab(q[:, 0], q[:, 1]), q[:, 1]])
    for turn in range(3):     # (the line runs along the triangles' own sides: of every side it crosses, the nearer end is brought onto it)
        D_ = np.full(m, 0.); D_[w] = d; e = np.unique(np.sort(np.concatenate([I[:, [0, 1]], I[:, [1, 2]], I[:, [2, 0]]]), 1), axis=0); e = e[(D_[e[:, 0]] * D_[e[:, 1]] < 0) & (np.abs(D_[e]).min(1) < 2)]; say('sides across the line', len(e))
        if not len(e): break
        k_ = np.zeros(m, bool); k_[np.where(np.abs(D_[e[:, 0]]) < np.abs(D_[e[:, 1]]), e[:, 0], e[:, 1])] = True; k_ = k_[w] & free; P2[k_] = C.data[C.query(P2[k_])[1]]; d[k_] = 0
    for turn in range(6):     # (a triangle with all its corners on the line belongs to neither side, and was a tooth in it: the corner that lies inmost goes half a millimetre in, to the side its neighbours are on)
        D_ = np.full(m, 0.); D_[w] = d; X = np.zeros((m, 3)); X[w] = P2; Tz = np.unique(np.sort(I, 1), axis=0); flat = Tz[(np.abs(D_[Tz]) < 1e-6).all(1) & (Tz[:, 0] != Tz[:, 1]) & (Tz[:, 1] != Tz[:, 2])]; say('triangles on the line', len(flat))
        if not len(flat): break
        used = np.zeros(m, bool)
        for t in flat:
            if used[t].any(): continue
            l = [np.linalg.norm(X[t[(j + 1) % 3]] - X[t[(j + 2) % 3]]) for j in range(3)]; j = t[int(np.argmax(l))]; nb = A[j].indices; r = D_[nb].sum(); side = 1. if r > 0 else -1.; c = X[nb[np.sign(D_[nb]) == side]] if (np.sign(D_[nb]) == side).any() else X[nb]; X[j] = X[j] + .35 * (c.mean(0) - X[j]); used[j] = True
        k_ = used[w] & free; P2[k_] = X[w][k_]; d[k_] = told(P2[k_], over(P2[k_]), q)
    return P2 @ B.T + at, M @ B.T, more, T, of, d, q, P2
def main(a):
    f = data_file(__file__, 'organs_fine'); D = gzip.decompress(open(f, 'rb').read()); m = struct.unpack('<I', D[4:8])[0]; H = json.loads(D[8:8 + m]); at0 = (8 + m + 3) // 4 * 4; FIT = json.load(open(os.path.join(HERE, 'fit.json'))); get = lambda r: np.frombuffer(D, R_[r[2]], r[1], at0 + r[0]).copy(); new = {}; lines = {}
    for k in 'wm':
        h = H['meshes'][k][0]; A = {q: get(r) for q, r in h['arrays'].items()}; lo, size = np.array(h['box'][0]), np.array(h['box'][1]); V = lo + A['position'].reshape(-1, 3) / 65535. * size; N = unoct(A['aN'].reshape(-1, 2) / 32767.); K = A['aKind'].reshape(-1, 4); UV = A['aUv'].reshape(-1, 2); I = A['index'].reshape(-1, 3).astype(np.int64); mine = K[I[:, 0], 0] == LIVER; assert not ((K[:, 0] == LIVER) & (UV[:, 0] > 0) & (UV[:, 1] == 0)).any(), 'this file has been told already: models/organs.py writes it anew'; T = I[mine]; n0 = len(V)
        vs, T = np.unique(T, return_inverse=True); T = T.reshape(-1, 3); load = np.c_[A['aCol'].reshape(-1, 4), A['aBake'].reshape(-1, 4), K, UV].astype(float)[vs]; skin_ = (K[vs, 1] == K[vs, 1].min()) & (UV[vs, 1] == 0); P, M, L, T2, of, d, q, flat = one(k, (np.array(LC.CELL) + np.array(FIT[k]['site']['liver']['at'])) * 1000, V[vs], N[vs], T, skin_, load); add = np.arange(len(P) - len(vs)) + n0; ids = np.r_[vs, add]; lines[k] = (q, flat, T2, d)
        L[:, 12] = np.where((L[:, 9] < K[vs, 1].min() + .5) & (L[:, 13] == 0), np.clip((d + 20) / 40, 0, 1) * 65535, L[:, 12]); L[:len(vs), 8:12] = K[vs]
        V2, N2_ = np.r_[V, np.zeros((len(add), 3))], np.r_[N, np.zeros((len(add), 3))]; V2[ids], N2_[ids] = P, M; G = lambda o, n, j, w: (lambda z: (z.__setitem__(ids, np.round(L[:, j:j + w]).astype(o.dtype)), z)[1])(np.r_[o.reshape(-1, w), np.zeros((len(add), w), o.dtype)])
        A['position'] = np.round(np.clip((V2 - lo) / size, 0, 1) * 65535).astype(np.uint16); old = np.r_[A['aN'].reshape(-1, 2), np.zeros((len(add), 2), np.int16)]; old[ids] = octa(N2_[ids]); A['aN'] = old; A['aCol'] = G(A['aCol'], 4, 0, 4); A['aBake'] = G(A['aBake'], 4, 4, 4); A['aKind'] = G(A['aKind'], 4, 8, 4); A['aUv'] = G(A['aUv'], 2, 12, 2)
        kids = [[] for _ in range(len(T))]; [kids[o].append(t) for o, t in zip(of, ids[T2])]; R = []; j = 0; front, had = H['meta'][k]['front'] // 3, 0
        for i in range(len(I)):
            if i == front: had = sum(map(len, R))
            if mine[i]: R.append(kids[j]); j += 1
            else: R.append([I[i]])
        A['index'] = np.array([t for r in R for t in r], np.uint32); H['meta'][k]['front'] = (had or len(A['index'])) * 3; h['tris'] = len(A['index']); new[k] = A
    if a and a[0] == 'look':
        from PIL import ImageDraw; im = Image.new('RGB', (1800, 900), 'white'); g = ImageDraw.Draw(im)
        for i, k in enumerate('wm'):
            q, P, T2, d = lines[k]; c = d[T2].mean(1); s = (c > -7) & (np.cross(P[T2[:, 1]] - P[T2[:, 0]], P[T2[:, 2]] - P[T2[:, 0]])[:, 1] > 0); at = lambda v: [(float(450 + 900 * i + x * 7.5), float(450 + z * 7.5)) for x, z in v]
            for t in T2[s]: v = at(P[t][:, [0, 2]]); g.line(v + v[:1], fill=(190, 190, 190))
            g.line(at(np.r_[q, q[:1]]), fill=(220, 0, 0), width=2)
        im.save(f'{WORK}/edge.png'); return
    buf = bytearray(); put = lambda b: (buf.extend(b'\0' * (-len(buf) % 4)), len(buf), buf.extend(b))[1]; TY = {np.dtype(v).name: k for k, v in R_.items()}
    for k, L in H['meshes'].items():
        for h in L: h['arrays'] = {q: (lambda v: [put(v.tobytes()), int(v.size), TY[v.dtype.name]])(np.ascontiguousarray(new[k][q] if k in new else get(r))) for q, r in h['arrays'].items()}
    for q, r in list(H['arrays'].items()): v = get(r); H['arrays'][q] = [put(v.tobytes()), int(v.size), r[2]]
    j = json.dumps(H, separators=(',', ':'), ensure_ascii=False).encode(); j += b' ' * (-(8 + len(j)) % 4); z = gzip.compress(b'FUT1' + struct.pack('<I', len(j)) + j + bytes(buf), 9, mtime=0); open(f, 'wb').write(z); say(f, len(z) // 1024, 'kB')
if __name__ == '__main__': main(sys.argv[1:])
