# The biceps cut across, in the arm, with one motor unit in it (set `cord`): the outlines, the mosaic of fibres, the painted cut, the relief near the place we look at, the nerve's branches.
# A part of cord.py (its stages from `section` on); run through it. What is measured and what is drawn: notes/cord.md.
#   CORD_ARM=<BodyParts3D 4.0, isa_BP3D_4.0_obj_99.zip> (Database Center for Life Science, CC BY 4.0, https://dbarchive.biosciencedbc.jp/en/bodyparts3d/)
#
# Lengths: W, those of the way (cord.py). The muscle's fibres run along x; -x is up the arm, y to the arm's front, z to its outer side. The cut is the plane x = XF, seen from -x.
import io, zipfile
from cord import *
from cord import _memo
SW = .48                               # a millimetre of the arm in W
ZCUT = 1148.0                          # how high on the body the cut lies (BodyParts3D, mm): the fullest part of the biceps
PARTS = dict(long='FJ1478', short='FJ1512', brachialis='FJ1486', tlat='FJ1477', tlong='FJ1479', tmed='FJ1480', hum='FJ3368', skin='FJ2810', art='FJ2271', ceph='FJ2272', brd='FJ1487')
PX_ = 88.0                             # points of the painted cut a unit (the picture is painted twice as fine)

# the mosaic is laid out in lengths of its own (y, z); OFF brings it to W, so that the fibre at FAM, at the edge of a bundle, is the one whose nerve's end the scene `gap` opens
FAM = np.array([-.215, .235]); OFF = np.array([-.17, .20]) - FAM; PIT = np.array([.84, .62])      # PIT: a place in the bundle that has been lifted out beside it

def bp(name):
    c = os.path.join(OUT, 'bp_' + name + '.npz')
    if os.path.exists(c): d = np.load(c); return d['v'], d['f']
    Z = zipfile.ZipFile(os.environ['CORD_ARM']); n = next(n for n in Z.namelist() if n.endswith(PARTS[name] + '.obj')); V, F = [], []
    for l in io.TextIOWrapper(Z.open(n), encoding='latin1'):
        if l[:2] == 'v ': V.append([float(x) for x in l.split()[1:4]])
        elif l[:2] == 'f ': a = [int(s.split('/')[0]) - 1 for s in l.split()[1:]]; F += [(a[0], a[i - 1], a[i]) for i in range(2, len(a))]
    V, F = np.array(V), np.array(F)
    if name == 'skin': F = F[((V[:, 0] < -140) & (V[:, 2] > 620) & (V[:, 2] < 1300))[F].all(1)]
    np.savez(c, v=V, f=F); return V, F
def ring(name, z, n=160, smooth=2.0):                               # the outline of a part at a height (mm, across and to the back), n points, a little smoothed; the largest loop
    import trimesh
    v, f = bp(name); s = trimesh.Trimesh(v, f, process=True).section([0, 0, 1], [0, 0, z]); L = [np.asarray(e)[:, :2] for e in s.discrete]
    if name == 'skin': L = [e for e in L if 60 < np.ptp(e[:, 0]) < 130 and e[:, 0].mean() < -170]
    area = lambda e: .5 * np.sum(e[:, 0] * np.roll(e[:, 1], -1) - np.roll(e[:, 0], -1) * e[:, 1]); e = max(L, key=lambda e: abs(area(e))); e = e[:-1] if np.allclose(e[0], e[-1]) else e
    if area(e) < 0: e = e[::-1]
    q = cr(e[::max(1, len(e) // 90)], n + 1, True)[:-1]; return np.stack([ndi.gaussian_filter1d(q[:, k], smooth, mode='wrap') for k in (0, 1)], 1)
@once
def origin():                                                       # which place of the body's section is y = 0, z = 0: our fibre beside the cleft between the two heads, in the middle of its height
    a, b = ring('long', ZCUT), ring('short', ZCUT); d = np.hypot(*(a[:, None] - b[None]).transpose(2, 0, 1)); near = a[d.min(1) < 2.5]; m = near.mean(0); return m + [-1.6, .8]
def toM(q): q = np.asarray(q, float); o = origin(); return np.stack([-(q[..., 1] - o[1]) * SW, -(q[..., 0] - o[0]) * SW], -1)       # (across, back) of the body to the mosaic's (y, z)

# ------------------------------------------------------------------ the mosaic --
@once
def frame():
    P = np.concatenate([toM(ring(k, ZCUT)) for k in ('long', 'short')]); lo, hi = P.min(0) - .45, P.max(0) + .45; k = 2 * PX_; n = np.ceil((hi - lo) * k / 8).astype(int) * 8; return lo, n, k     # (y0, z0), points in y and z, points a unit
def raster(poly):
    lo, n, k = frame(); im = Image.new('L', (int(n[1]), int(n[0]))); ImageDraw.Draw(im).polygon([((z - lo[1]) * k, (y - lo[0]) * k) for y, z in poly], fill=1); return np.asarray(im, bool)
def grid_yz(step=1): lo, n, k = frame(); return np.stack(np.meshgrid(lo[0] + (np.arange(0, n[0], step) + .5) / k, lo[1] + (np.arange(0, n[1], step) + .5) / k, indexing='ij'), -1)

def fascicles():                                                    # the bundles: cells of a weighted, warped net, very uneven; each head for itself
    R = rng(300); lo, n, k = frame(); G = grid_yz(); lab = np.zeros(tuple(n), np.int32); heads = [raster(toM(ring(h, ZCUT))) for h in ('long', 'short')]; heads[1] &= ~heads[0]; at = 1; W = np.stack([fbm(G * .55, 301, 4) - .5, fbm(G * .55 + 40, 302, 4) - .5], -1) * 1.15 + np.stack([fbm(G * 2.6, 303, 3) - .5, fbm(G * 2.6 + 9, 304, 3) - .5], -1) * .30
    for h, m in enumerate(heads):
        q = G[m] + W[m]; U = q[R.permutation(len(q))[:60000]]; num = int(m.sum() / k ** 2 / 2.05); X = [U[0]]
        r = 1.50 * np.exp(R.normal(0, .26, 4000))                   # (uneven: a dart keeps its own distance)
        for i, p in enumerate(U[:40000]):
            j = len(X)
            if np.hypot(*(np.array(X) - p).T).min() > r[j] * .80: X.append(p)
        X = np.array(X); w = R.uniform(-.28, .28, len(X)); t = cKDTree(X); d, i = t.query(q, 6); i = i[np.arange(len(q)), np.argmin(d ** 2 - w[i], 1)]; lab[m] = at + i; at += len(X); print(f'  head {h}: {len(X)} bundles in {m.sum() / k ** 2:.0f} square units')
    return lab
@njit(parallel=True, cache=True)
def _cells(P, F, X, S, W, N, blob, gap):                            # for each place: which fibre, how deep inside its rounded, many-sided outline (under 0: in the tissue between)
    n = len(P); who = np.full(n, -1, np.int32); dep = np.full(n, -1.0, np.float32); K = N.shape[1]
    for a in prange(n):
        best = 1e9; b = -1
        for q in range(K):
            j = N[a, q]
            if S[j] != F[a]: continue
            d = (X[j, 0] - P[a, 0]) ** 2 + (X[j, 1] - P[a, 1]) ** 2 - W[j]
            if d < best: best = d; b = j
        if b < 0: continue
        s = 0.0; x, y = P[a, 0] - X[b, 0], P[a, 1] - X[b, 1]
        for q in range(K):
            j = N[a, q]
            if j == b or S[j] != F[a]: continue
            u, v = X[j, 0] - X[b, 0], X[j, 1] - X[b, 1]; l = np.sqrt(u * u + v * v); e = (l * l + W[b] - W[j]) / (2 * l) - (x * u + y * v) / l - gap; s += np.exp(-e / blob)
        s += np.exp(-(.155 - np.sqrt(x * x + y * y)) / blob)
        who[a] = b; dep[a] = -blob * np.log(s)
    return who, dep
def mosaic():
    R = rng(310); lab = fascicles(); lo, n, k = frame(); edge = np.zeros_like(lab, bool)
    for ax in (0, 1): e = np.diff(lab, axis=ax) != 0; s = [slice(None)] * 2; s[ax] = slice(0, -1); edge[tuple(s)] |= e
    G = grid_yz(); wide = (.010 + .080 * np.clip(fbm(G * .55, 311, 3) * 2.7 - 1.0, 0, 1) ** 1.8 + .012 * noise(G * 5, 312)).astype('f4'); far = (ndi.distance_transform_edt(~edge) / k).astype('f4'); far[lab == 0] = 0                       # half of the tissue between two bundles: hardly there in one place, wide in the next
    inn = (lab > 0) & (far > wide); X, S = [], []; ids = np.unique(lab[lab > 0]); order_ = np.argsort(lab.ravel(), kind='stable'); start = np.searchsorted(lab.ravel()[order_], np.r_[ids, ids[-1] + 1]); flat = G.reshape(-1, 2); ok = inn.ravel()
    for a, f in enumerate(ids):                                     # the fibres of each bundle: thrown in with a distance of their own, then settled for a few rounds
        q = flat[order_[start[a]:start[a + 1]]][ok[order_[start[a]:start[a + 1]]]]
        if len(q) < 60: continue
        fine = np.exp(R.normal(0, .07)); U = q[R.permutation(len(q))[:9000]]; m = max(1, int(round(len(q) / k ** 2 / (.0300 * fine ** 2)))); C = U[:m].copy()
        for it in range(9):
            i = cKDTree(C).query(U)[1]; c = np.bincount(i, minlength=m); M = np.stack([np.bincount(i, U[:, j], m) for j in (0, 1)], 1) / np.maximum(c, 1)[:, None]; C = np.where(c[:, None] > 0, C + (M - C) * .9, U[R.integers(0, len(U), m)])
        X.append(C + R.normal(0, .012, C.shape)); S += [f] * m
    X = np.concatenate(X); S = np.array(S, np.int32); i = int(np.argmin(np.hypot(*(X - FAM).T))); X[i] = FAM; d = np.hypot(*(X - FAM).T); j = (d < .195) & (d > 0); X[j] = FAM + (X[j] - FAM) / d[j][:, None] * .195
    W = R.normal(0, .0052, len(X)); W[i] = .0030; print(f'  {len(X)} fibres, {len(ids)} bundles, picture {n[1]} x {n[0]}')
    who = np.full(lab.size, -1, np.int32); dep = np.full(lab.size, -1, 'f4'); J = np.flatnonzero(lab.ravel() > 0); T = cKDTree(X)
    for a in range(0, len(J), 1000000): j = J[a:a + 1000000]; P = flat[j]; w, d = _cells(P, lab.ravel()[j].astype(np.int32), X, S, W, T.query(P, 14, workers=-1)[1].astype(np.int32), .0065, .0034); who[j] = w; dep[j] = d
    who = who.reshape(lab.shape); dep = np.minimum(dep.reshape(lab.shape), (far - wide)); np.savez(os.path.join(OUT, 'mosaic.npz'), lab=lab, who=who, dep=dep, far=far, wide=wide, X=X, S=S, W=W, zero=i)
    A = np.bincount(who[(who >= 0) & (dep > 0)], minlength=len(X)) / k ** 2; d = 2 * np.sqrt(A[A > 0] / np.pi); print(f'  fibre width {d.mean():.3f}, spread {d.std() / d.mean():.2f}; bundles hold {np.percentile(np.bincount(S)[ids], [5, 50, 95])}')

# ------------------------------------------------------------------ whose fibre is whose --
@once
def light(): l = turnW().T @ KEY; return np.array([-l[0], l[1], l[2]])      # the key light over the cut: along its normal, along y, along z
UNIT = 420                                                          # (the panel's words: 209 to 750 fibres; how many of them the cut shows: ours())
HOME = np.array([-1.35, 1.75]); REACH = np.array([2.10, 2.45])       # the unit's patch: its middle, half its size (a millimetre is .48): 8.5 by 10 mm, in one of the two heads
@once
def mos(): return dict(np.load(os.path.join(OUT, 'mosaic.npz')))
@once
def kinds():                                                        # three kinds of fibre, mixed as in a chessboard thrown together; a unit's fibres are all of one kind
    M = mos(); R = rng(320); return R.choice(3, len(M['X']), p=[.42, .36, .22])
def territory(q):                                                   # how likely a fibre of the right kind is ours: one patch with a soft, lobed edge, thinning out towards it
    q = np.asarray(q, float); u = (q - HOME) / REACH; r = np.hypot(u[..., 0], u[..., 1]) * (1 + .50 * (fbm(q * .42 + 3, 321, 3) - .5)); return np.exp(-(r / .86) ** 4.5) * (.62 + .5 * noise(q * .8, 322))
def inside_(q, p):                                                  # which places lie inside a closed outline
    o = np.zeros(len(q), bool); j = len(p) - 1
    for i in range(len(p)): o ^= ((p[i, 1] > q[:, 1]) != (p[j, 1] > q[:, 1])) & (q[:, 0] < (p[j, 0] - p[i, 0]) * (q[:, 1] - p[i, 1]) / (p[j, 1] - p[i, 1] + 1e-12) + p[i, 0]); j = i
    return o
@once
def ours():                                                         # chosen fibre by fibre: about one in five in the middle of the patch, seldom two side by side
    M = mos(); X = M['X']; R = rng(323); T = cKDTree(X); k = kinds(); zero = int(M['zero']); k[zero] = 1; A = np.bincount(M['who'][M['who'] >= 0], minlength=len(X)); w = territory(X) * (k == 1) * (A > 0) * (M['S'] != pit()) * inside_(X, toM(ring('long', ZCUT, 200))); w[zero] = 0; near = T.query(X, 7)[1][:, 1:]; taken = np.zeros(len(X), bool); taken[zero] = True; out = [zero]
    for j in R.permutation(len(X)):
        if R.random() > 3.0 * w[j] or zero in near[j] or (taken[near[j]].any() and R.random() > .12): continue
        out.append(int(j)); taken[j] = True
    n = int((np.hypot(*((X - HOME) / REACH).T) < .75).sum()); m = int((np.hypot(*((X[out] - HOME) / REACH).T) < .75).sum()); print(f"  ours: {len(out)} fibres; in the patch's middle {m} of {n}"); return np.array(out)

def paint():
    M = mos(); lo, n, k = frame(); who, dep, far, wide, lab, X = (M[q] for q in ('who', 'dep', 'far', 'wide', 'lab', 'X')); G = grid_yz(); L = light(); R = rng(330); kd = kinds(); own = ours(); ownm = np.zeros(len(X) + 1); ownm[own] = 1; f32 = np.float32
    inn = (who >= 0) & (dep > 0); tone = np.exp(R.normal(0, .085, len(X))); hue = R.normal(0, 1, len(X)); BT = np.exp(rng(331).normal(0, .07, lab.max() + 1)); base = np.array([[.392, .152, .128], [.446, .188, .152], [.530, .262, .206]])
    c = base[kd] * tone[:, None] * (1 + np.outer(hue, [.00, .06, .05])); c = np.r_[c, [[0, 0, 0]]]; I = c[who] * BT[lab][..., None]; del who
    slow = fbm(G * .30, 332, 4) - .5; grain = noise(G * 46, 333) - .5; grain2 = fbm(G * 15, 334, 2) - .5; I *= (1 + .38 * slow + .20 * grain + .22 * grain2)[..., None]; I[..., 1] *= 1 + .25 * slow; I = I.astype(f32)
    # each fibre a low, wet dome; round it the thin pale tissue, in a furrow
    d = np.clip(dep, 0, None).astype(f32); h = .030 * (1 - np.exp(-d / .016)); H = (.10 * (1 - np.exp(-np.clip(far - wide, 0, None) / .22)) + .05 * slow).astype(f32); tot = ndi.gaussian_filter(h + H + .0030 * grain2, .8); gy, gz = np.gradient(tot, 1 / k); lit = np.clip((L[0] - gy * L[1] - gz * L[2]) / np.sqrt(1 + gy ** 2 + gz ** 2) / L[0], .15, 1.7) ; del gy, gz
    ao = .52 + .48 * (1 - np.exp(-d / .012)); I *= (ao * (.42 + .58 * lit))[..., None]
    T = np.array([.660, .400, .345]); e = np.exp(-np.clip(d, 0, 1) / .0050) * inn; I = I * (1 - .52 * e[..., None]) + T * (.52 * e * (.6 + .4 * lit))[..., None]
    # the tissue between the bundles: strands along the cleft, soft, torn; fat where there is room; dark where it has come loose
    t = ~inn & (lab > 0); fy, fz = np.gradient(ndi.gaussian_filter(np.minimum(far, .3), 5)); a = np.arctan2(fy, fz); wob = fbm(G * 2.1, 335, 3) * 5; s = np.stack([far * 95 + wob, np.zeros_like(far), np.zeros_like(far)], -1); s[..., 1] = (G[..., 0] * np.cos(a) - G[..., 1] * np.sin(a)) * 3.2; strand = noise(s, 336); del s
    hol = np.clip(fbm(G * 3.4, 337, 4) * 2.6 - 1.45, 0, 1); C = np.array([.800, .625, .560]) * (.62 + .46 * strand + .34 * slow)[..., None]; C = C * (1 - .72 * hol * (far < .6 * wide))[..., None]; edge = np.exp(-np.clip(-dep, 0, 1) / .010); C *= (1 - .42 * edge)[..., None] * (.55 + .45 * lit)[..., None]
    room = ndi.distance_transform_edt(~inn & (lab > 0)) / k; spots = [];
    # fat: small round cells, packed, where the cleft is wide
    q = G[t & (room > .034) & (fbm(G * .42 + 7, 338, 2) + .30 * (noise(G * 2.3, 342) - .5) > .56)]; q = q[rng(339).permutation(len(q))][:60000]; P = []; 
    if len(q):
        tree = None; r0 = .036
        for p in q[:20000]:
            if len(P) == 0 or (len(P) % 64 == 0 and False): P.append(p); continue
            if np.hypot(*(np.array(P[-4000:]) - p).T).min() > r0 * 1.55: P.append(p)
        P = np.array(P); dd, ii = cKDTree(P).query(G[t], 2); fd = np.clip((dd[:, 1] - dd[:, 0]) / .014, 0, 1) * (dd[:, 0] < r0 * 1.25); m = fd * ss(.022, .036, room[t]); fc = np.array([.800, .650, .450]) * (.84 + .20 * np.clip(1 - dd[:, 0] / .034, 0, 1) + .12 * ((ii[:, 0] * 7919 % 97) / 97 - .5))[:, None] * (.6 + .4 * lit[t])[:, None]; C[t] = C[t] * (1 - m[:, None]) + fc * m[:, None]; print(f'  {len(P)} fat cells')
    I[t] = C[t]; del C
    # small vessels and nerves in the widest places: an artery's thick wall, a flat dark vein, a pale nerve
    rm = ndi.maximum_filter(room, int(.30 * k)); pk = np.argwhere((room == rm) & (room > .045)); pk = pk[np.argsort(-room[tuple(pk.T)])][:150]; VS = []
    for a_, (i, j) in enumerate(pk):
        rr = float(room[i, j]); y, z = G[i, j]; VS.append([y, z, rr]); w = int(rr * k * 1.5) + 3; sl = (slice(max(0, i - w), i + w), slice(max(0, j - w), j + w)); q = G[sl] - [y, z]; an = R.uniform(0, np.pi); kind = a_ % 3; ax_ = (1.0, 1.0) if kind != 1 else (1.25, .62); u, v = (q @ [np.cos(an), np.sin(an)]) / ax_[0], (q @ [-np.sin(an), np.cos(an)]) / ax_[1]; rho = np.hypot(u, v) / (rr * .74) * (1 + .20 * (noise(q * 30 + a_ * 9, 340) - .5)); on = ss(1.06, .94, rho)[..., None]; li = lit[sl][..., None] * .3 + .7; shade_ = 1 + .35 * np.clip((v * L[1] + u * L[2]) / rr, -1, 1)[..., None] * ss(.45, .9, rho)[..., None]
        if kind == 0: col = np.array([.740, .400, .350]) * (1 - ss(.56, .46, rho)[..., None]) + np.array([.150, .030, .034]) * ss(.56, .46, rho)[..., None]
        elif kind == 1: col = np.array([.520, .270, .290]) * (1 - ss(.84, .74, rho)[..., None]) + np.array([.170, .045, .070]) * ss(.84, .74, rho)[..., None]
        else: f = noise(q * 85 + a_ * 5, 341); col = np.array([.860, .760, .640]) * (.72 + .5 * f)[..., None] * (1 - .35 * np.exp(-((rho - .86) / .10) ** 2))[..., None]
        I[sl] = I[sl] * (1 - on) + col * shade_ * li * on
    skin_ = lab == 0; I[skin_] = np.array([.70, .50, .44]) * .8
    al = (inn & (ownm[M['who']] > 0) & (dep > .004)).astype(f32)
    S_ = [I[a::2, b::2] for a in (0, 1) for b in (0, 1)]; I2 = np.clip(sum(S_) / 4, 0, 1); A2 = sum(al[a::2, b::2] for a in (0, 1) for b in (0, 1)) / 4; im = np.dstack([I2, A2]); Image.fromarray((im * 255 + .5).astype('u1'), 'RGBA').save(os.path.join(OUT, 'belly.png')); save('vessels', np.array(VS)); np.save(os.path.join(OUT, 'macro.npy'), H[::4, ::4])
    im = Image.fromarray((im * 255 + .5).astype('u1'), 'RGBA'); 
    for q in (50, 62, 74): im.save(os.path.join(OUT, 'belly.webp'), 'WEBP', quality=q, method=6, exact=True); print(f"  belly.webp at {q}: {os.path.getsize(os.path.join(OUT, 'belly.webp')) / 1024:.0f} kB, {im.size}")

# ------------------------------------------------------------------ near the place we look at: the fibres' cut ends as real domes, the hollow where a bundle has been lifted out, its walls --
HOLE = 1.95                                                         # how deep the hollow is
def rast(a, q):                                                     # a raster of the mosaic, read at places of it
    lo, n, k = frame(); u = (np.asarray(q, float) - lo) * k - .5; return ndi.map_coordinates(a, u.reshape(-1, 2).T, order=1, mode='nearest').reshape(u.shape[:-1])
def pick(a, q): lo, n, k = frame(); u = np.clip(((np.asarray(q, float) - lo) * k).astype(int), 0, np.array(n) - 1); return a[u[..., 0], u[..., 1]]
def outline_of(i, n=9):                                             # a fibre's many-sided outline: n corners of it, round its middle
    M = mos(); a = np.arange(48) / 48 * 2 * np.pi; t = np.linspace(.01, .19, 37); q = M['X'][i] + t[None, :, None] * np.stack([np.cos(a), np.sin(a)], -1)[:, None]; ok = (rast(M['dep'], q) > .001) & (pick(M['who'], q) == i); r = np.array([t[np.argmin(o)] if not o.all() else t[-1] for o in ok]); p = np.stack([np.cos(a), np.sin(a)], -1) * r[:, None]; keep = list(range(48))
    while len(keep) > n:                                            # the corner whose loss changes the outline least goes
        q = p[keep]; b, c = np.roll(q, 1, 0), np.roll(q, -1, 0); ar = np.abs((q[:, 0] - b[:, 0]) * (c[:, 1] - b[:, 1]) - (q[:, 1] - b[:, 1]) * (c[:, 0] - b[:, 0])); keep.pop(int(np.argmin(ar)))
    return p[keep]
@once
def flesh_():                                                       # each fibre's colour as it lies in the picture, without its light
    M = mos(); R = rng(330); tone = np.exp(R.normal(0, .085, len(M['X']))); hue = R.normal(0, 1, len(M['X'])); BT = np.exp(rng(331).normal(0, .07, M['lab'].max() + 1)); base = np.array([[.392, .152, .128], [.446, .188, .152], [.530, .262, .206]]); return base[kinds()] * tone[:, None] * (1 + np.outer(hue, [.00, .06, .05])) * BT[M['S']][:, None] * (1 + .38 * (fbm(M['X'] * .30, 332, 4) - .5))[:, None]
@once
def pit(): M = mos(); return int(pick(M['lab'], PIT))
@once
def nearby():                                                       # the fibres of the relief: (their numbers, how far from the hollow's middle 0 to 1)
    M = mos(); lo, n, k = frame(); c = (np.argwhere(M['lab'][::4, ::4] == pit()) * 4 / k + lo).mean(0); d = np.hypot((M['X'][:, 0] - c[0] + .5) / 3.1, (M['X'][:, 1] - c[1]) / 3.7); i = np.flatnonzero((d < 1) & (M['S'] != pit()) & (np.bincount(M['who'][M['who'] >= 0], minlength=len(d)) > 60)); return i, d[i], c
@once
def stubs():                                                        # those of our unit near by that stand a little out of the cut, to show where their twig ends: number: height
    i, d, c = nearby(); M = mos(); X = M['X']; own = set(ours().tolist()) - {int(M['zero'])}; g = sorted((np.hypot(*(X[j] - (.55 * (FORK[1:] - OFF) + .45 * c))), j) for j in i if j in own and d[list(i).index(j)] < .80); R = rng(350); o = {}
    for e, j in g:
        if all(np.hypot(*(X[j] - X[q])) > .62 for q in o) and np.hypot(*(X[j] - FAM)) > .5 and len(o) < 10: o[int(j)] = float(.07 + .10 * R.random())
    return o
def cap(i, x0, n=9, dome=.018, fine=True, rise=0.0):                # a cut end: low dome, rounded rim, down into the furrow; rise: how far it stands out (then with its side)
    M = mos(); o = outline_of(i, n); c = M['X'][i] + OFF; n = len(o); R = np.random.default_rng(9000 + i); tilt = R.normal(0, .11, 2) if not rise else R.normal(0, .2, 2); rows = [(.60, .10), (.90, .42), (1.0, 1.0)] if fine or rise else [(.84, .28)]; V = [np.r_[x0 - rise, c]]; drop = [0.0]; rad_ = [0.0]
    for t, f in rows: V += [np.r_[x0 - rise + dome * f * (1.6 if f == 1 else 1) + (o[j] * t) @ tilt * .35, c + o[j] * t] for j in range(n)]; drop += [f] * n; rad_ += [t] * n
    if rise:
        for q in np.linspace(.12, 1.06, 5): V += [np.r_[x0 - rise + dome + rise * q, c + o[j] * (1 + .035 * np.sin(q * 9 + j))] for j in range(n)]; drop += [1 + q] * n
    else: V += [np.r_[x0 + (.050 if fine else .040), c + o[j] * 1.03] for j in range(n)]; drop += [2.0 if fine else 1.0] * n
    f = [(0, 1 + j, 1 + (j + 1) % n) for j in range(n)]; m = (len(V) - 1) // n
    for t in range(m - 1): b = 1 + t * n; f += [v for j in range(n) for v in ((b + j, b + n + j, b + (j + 1) % n), (b + (j + 1) % n, b + n + j, b + n + (j + 1) % n))]
    V = np.array(V); z = mesh(V, f)
    if z['n'][0, 0] > 0: z['f'] = z['f'][:, ::-1]; z['n'] = normals(z)
    drop = np.array(drop); rad_ = np.r_[rad_, np.ones(len(drop) - len(rad_))]; col = flesh_()[i]; soft_ = (.30 * (drop >= 1) * (drop < 1.02) + (0 if rise else .80) * (drop >= 2))[:, None]; col = (col * 1.22 * (1 - soft_) + np.array([.62, .40, .345]) * soft_); z['c'] = np.clip(col * (1 + .16 * (noise(V * 40, 351) - .5))[:, None], 0, 1); z['r'][:] = .56; z['side'] = np.where(drop <= 1, .4 * rad_, .5 + .5 * np.clip(drop - 1, 0, 1)); z['id'] = np.full(len(V), float(i)); return z
def near():
    M = mos(); i, d, cen = nearby(); own = {int(j) for j in ours()}; st = stubs(); L = []; zero = int(M['zero'])
    for j, e in zip(i, d):
        if j == zero: continue
        z = cap(j, XF - .010 * (np.random.default_rng(int(j)).random() - .2) + .012 * ss(.8, 1, e), 10 if e < .42 else 7, .020 * (1 - .6 * ss(.7, 1, e)), e < .42, st.get(int(j), 0.0)); z['own'] = np.full(len(z['p']), 1.0 if j in own else 0.0); z['kind'] = np.zeros(len(z['p'])); z['uv'] = np.c_[z['p'][:, 2], z['p'][:, 1]] / .36; L.append(z)
    # the floor of the hollow: the same bundle, cut further down
    P = np.flatnonzero((M['S'] == pit()) & (np.bincount(M['who'][M['who'] >= 0], minlength=len(M['X'])) > 60))
    for j in P: z = cap(j, XF + HOLE + .05 * np.sin(j * 1.7), 7, .03, False); z['own'] = np.full(len(z['p']), 0.0); z['kind'] = np.zeros(len(z['p'])); z['uv'] = np.c_[z['p'][:, 2], z['p'][:, 1]] / .36; z['c'] *= .9; L.append(z)
    o = join(L); [o.pop(k, None) for k in ('s', 'an')]; print(f"  {len(i)} fibres round the hollow, {len(P)} in it, {sum(int(j) in own for j in i)} of them ours, {len(st)} stand out"); put('hero', o)

@once
def rim():                                                          # the hollow's outline: along the fibres that stand round it (closed, points in W's y and z)
    from skimage.measure import find_contours
    M = mos(); lo, n, k = frame(); a = np.argwhere(M['lab'] == pit()); s = tuple(slice(max(0, a[:, q].min() - 60), a[:, q].max() + 60) for q in (0, 1)); own_ = M['lab'][s] == pit(); near_ = ndi.distance_transform_edt(~own_) < .085 * k; z_ = grid_yz()[s]; g = near_ & ~((M['lab'][s] != pit()) & (M['who'][s] >= 0) & (M['dep'][s] > .004)); g = ndi.binary_opening(ndi.binary_closing(g, iterations=4), iterations=5) | own_; g = ndi.gaussian_filter(g.astype(float), 2.0); C = max(find_contours(g, .5), key=lambda c: len(c) if np.hypot(*(c[0] - c[-1])) < 2 else 0); C = (C + [s[0].start + .5, s[1].start + .5]) / k + lo
    q = cr(C[:-1:3], 721, True)[:-1]; ar = .5 * np.sum(q[:, 0] * np.roll(q[:, 1], -1) - np.roll(q[:, 0], -1) * q[:, 1]); q = q if ar > 0 else q[::-1]; keep = list(range(720))
    while len(keep) > 190: r = q[keep]; b, c = np.roll(r, 1, 0), np.roll(r, -1, 0); e = np.abs((r[:, 0] - b[:, 0]) * (c[:, 1] - b[:, 1]) - (r[:, 1] - b[:, 1]) * (c[:, 0] - b[:, 0])) + 2e-4 * np.hypot(*(c - b).T); keep.pop(int(np.argmin(e)))
    return q[keep] + OFF
def walls():
    M = mos(); C = rim(); n = len(C); xs = XF + np.r_[-.004, .012, .035, .08, .16, .28, .45, .65, .85, 1.05, 1.28, 1.52, 1.78, 2.06]; R = rng(352); own = {int(j) for j in ours()}; X = M['X'] + OFF; ok = np.flatnonzero(M['S'] != pit()); who = ok[cKDTree(X[ok]).query(C)[1]]; inn = C - X[who]; inn = unit(inn); V, kk = [], []
    nrm = np.roll(C, -1, 0) - np.roll(C, 1, 0); nrm = unit(np.stack([-nrm[:, 1], nrm[:, 0]], 1))                             # into the hollow
    s = np.r_[0, np.cumsum(np.hypot(*np.diff(np.r_[C, C[:1]], axis=0).T))][:-1]
    back = np.exp(-(np.hypot(*(C - [-.17, .20]).T) / .30) ** 6)
    for a, x in enumerate(xs): q = C + nrm * (-.020 * np.exp(-(x - XF) / .016) + .016 * (noise(np.c_[who * 3.1, np.full(n, x * 2.0), np.zeros(n)], 353) - .5) + .004 * np.sin(x * 9 + who) - .25 * back)[:, None]; V.append(np.c_[np.full(n, x), q])
    V = np.array(V).reshape(-1, 3); m = len(xs); f = [v for t in range(m - 1) for j in range(n) for v in ((t * n + j, t * n + (j + 1) % n, (t + 1) * n + j), (t * n + (j + 1) % n, (t + 1) * n + (j + 1) % n, (t + 1) * n + j))]; w = mesh(V, f); nn = np.tile(nrm, (m, 1))
    if (w['n'][:, 1:] * nn).sum() < 0: w['f'] = w['f'][:, ::-1]; w['n'] = normals(w)
    W_ = np.tile(who, m); col = flesh_()[W_] * 1.12; deep = np.tile(rast(M['far'], C - OFF), m); film = np.clip(fbm(V * [1.5, 4.2, 4.2], 354, 4) * 3.0 - 1.45, 0, 1) * (.55 + .45 * noise(V * [3, 30, 30], 355)); film = np.clip(film + .55 * np.exp(-(V[:, 0] - XF) / .05) * noise(V * 9, 356), 0, 1); col = col * (1 + .20 * (noise(V * [2, 26, 26], 357) - .5))[:, None]; col = col * (1 - .62 * film[:, None]) + np.array([.700, .470, .410]) * .62 * film[:, None]
    w['c'] = np.clip(col, 0, 1); w['r'][:] = .44; w['uv'] = np.c_[(V[:, 0] - .02) / (19.2 * UM), np.tile(s, m) / (12.566 * UM)]; w['kind'] = np.full(len(V), 1.0); w['own'] = np.isin(W_, list(own)).astype(float); w['id'] = W_.astype(float); w['film'] = film
    # our fibre itself, whole and round, long both ways (the set cuts it off at the cut while the muscle is there), and its cut end
    k = 30; a = np.arange(k + 1) / k * 2 * np.pi; xx = np.r_[np.linspace(-3.4, XF - .06, 9), np.linspace(XF, .9, 15), np.linspace(1.1, 3.6, 9)]; U = np.concatenate([np.c_[np.full(k + 1, x), -.17 + RF * np.cos(a), .20 + RF * np.sin(a)] for x in xx]); r = len(xx); q = np.array([t * (k + 1) + j for t in range(r - 1) for j in range(k)]); g = mesh(U, np.concatenate([np.c_[q, q + 1, q + k + 1], np.c_[q + 1, q + k + 2, q + k + 1]]), n=np.concatenate([np.c_[np.zeros(k + 1), np.cos(a), np.sin(a)]] * r))
    if (np.cross(U[g['f'][:, 1]] - U[g['f'][:, 0]], U[g['f'][:, 2]] - U[g['f'][:, 0]]) * g['n'][g['f'][:, 0]]).sum() < 0: g['f'] = g['f'][:, ::-1]
    zero = int(M['zero']); g['c'] = np.broadcast_to(flesh_()[zero] * 1.1, (len(U), 3)).copy(); g['r'][:] = .44; g['uv'] = np.c_[(U[:, 0] - .02) / (19.2 * UM), np.tile(a, r) * 8 / 12.566]; g['kind'] = np.full(len(U), 2.0); g['own'] = np.ones(len(U)); g['id'] = np.full(len(U), float(zero)); g['film'] = np.zeros(len(U))
    z = cap(zero, XF, 9, .03); e = np.r_[0, np.repeat([.6, .9, 1, 1.0], 9)]; b = np.arange(9) / 9 * 2 * np.pi; z['p'][1:, 1:] = np.array([-.17, .20]) + (np.stack([np.cos(b), np.sin(b)], -1)[None] * e[1:].reshape(4, 9)[..., None] * RF).reshape(-1, 2); z['p'][0, 1:] = [-.17, .20]; z['p'][:, 0] -= .05; z['n'] = normals(z)
    if z['n'][0, 0] > 0: z['f'] = z['f'][:, ::-1]; z['n'] = normals(z)
    z['kind'] = np.full(len(z['p']), 3.0); z['own'] = np.ones(len(z['p'])); z['uv'] = np.c_[z['p'][:, 2], z['p'][:, 1]] / .36; z['film'] = np.zeros(len(z['p'])); z.pop('side', None)
    # the hollow's ground: soft tissue between the cut ends there and round them
    P = hex_grid(C.min(0), C.max(0), .16); E_ = C + nrm * (-.03 - .25 * back)[:, None]; P = np.concatenate([E_, P[sd(P, E_) > .05]]); T_ = tri_in(P, C + nrm * (-.032 - .252 * back)[:, None]); fl = up(mesh(np.c_[np.full(len(P), XF + HOLE + .055), P], T_)); fl['c'] = np.clip(np.array([.56, .34, .30]) * (.7 + .6 * noise(P * 6, 359))[:, None], 0, 1); fl['r'][:] = .55; fl['kind'] = np.full(len(P), 5.0); fl['own'] = np.zeros(len(P)); fl['id'] = np.zeros(len(P)); fl['film'] = np.zeros(len(P)); fl['uv'] = np.zeros((len(P), 2))
    # rags of the bundle's own soft skin along the rim
    T = []
    for q in range(9):
        j0 = int(R.integers(0, n)); l = int(R.integers(9, 26)); idx = (j0 + np.arange(l)) % n; u = np.linspace(0, 1, l); hh = (.05 + .09 * R.random()) * np.sin(np.pi * u) ** .6 * (.55 + .9 * noise(np.c_[u * 7, np.full(l, q)], 358)); B0 = np.c_[np.full(l, XF + .03), C[idx]]; lean = nrm[idx] * R.uniform(-.3, .9); T1 = B0 + np.c_[-hh * .55 - .03, lean * hh[:, None] * .5]; T2 = B0 + np.c_[-hh - .03, lean * (hh * 1.25)[:, None]]; P = np.concatenate([B0, T1, T2]); f = [v for t in (0, 1) for i in range(l - 1) for v in ((t * l + i, t * l + i + 1, (t + 1) * l + i), (t * l + i + 1, (t + 1) * l + i + 1, (t + 1) * l + i))]; f = f + [(a_, c_, b_) for a_, b_, c_ in f]; P2 = np.r_[P, P + np.c_[np.zeros(3 * l), np.tile(nrm[idx], (3, 1)) * .004]]; h_ = len(f) // 2; F = f[:h_] + [(a_ + 3 * l, b_ + 3 * l, c_ + 3 * l) for a_, b_, c_ in f[h_:]]; g2 = mesh(P2, F, c=np.array([.76, .56, .50]) * R.uniform(.85, 1.05), r=.40, kind=4.0, own=0.0, id=0.0, film=1.0); g2['uv'] = np.zeros((len(P2), 2)); T.append(g2)
    o = join([w, g, z, fl, *T]); [o.pop(k, None) for k in ('s', 'an', 'side')]; put('walls', o)

# ------------------------------------------------------------------ the nerve's branches: down the clefts between the bundles, in between the fibres, to every fibre of ours --
def lit_ends():                                                     # the fibres of ours in the hollow's wall: number, where on the wall, which way it looks
    M = mos(); C = rim(); X = M['X'] + OFF; ok = np.flatnonzero(M['S'] != pit()); who = ok[cKDTree(X[ok]).query(C)[1]]; own = [int(j) for j in ours() if j != M['zero']]; o = []
    for j in own:
        k = np.flatnonzero(who == j)
        if len(k) >= 4: c = C[k].mean(0); o.append((j, c, unit(c - X[j])))
    return o
def end_at(E, x, c, lean, k):                                       # the ending, on a fibre whose axis goes through c (y, z), looking the way `lean`; and its stalk's last three places
    ax = np.array([0, -7.517540966, -2.736161147]); a, b = np.cos(lean), np.sin(lean); T = np.array([[1, 0, 0], [0, a, -b], [0, b, a]]); m = {**E, 'p': (E['p'] - ax) @ T.T * UM * k + [x, *c], 'n': E['n'] @ T.T}; return m, [(np.array(h) - ax) @ T.T * UM * k + [x, *c] for h in ([-9.2, 13.2, -1.7], [-7.3, 9.0, -2.6], [-5.75, 5.4, -3.35])]
def less(m, tris):                                                  # fewer triangles, the points' own colours kept
    import fast_simplification as fs
    v, f = fs.simplify(m['p'].astype('f4'), m['f'].astype('i4'), target_count=int(tris), agg=6); i = cKDTree(m['p']).query(v)[1]; o = {k: a[i] for k, a in m.items() if k not in ('p', 'f', 'n')}; o.update(p=v.astype(float), f=f.astype(np.int64)); o['n'] = normals(o)
    if (o['n'] * m['n'][i]).sum() < 0: o['f'] = o['f'][:, ::-1]; o['n'] = normals(o)
    return o
def branches():
    from skimage.graph import MCP_Geometric
    M = mos(); lo, n, k = frame(); st = 2; k2 = k / st; who, dep, lab, far, wide = (M[q][::st, ::st] for q in ('who', 'dep', 'lab', 'far', 'wide')); G = grid_yz(st); X = M['X']; own = ours(); zero = int(M['zero']); i_, d_, cen = nearby(); F0 = FORK[1:] - OFF; R = rng(360); near_ = lambda q: np.hypot((q[..., 0] - cen[0]) / 1.0, q[..., 1] - cen[1])
    cost = np.where((who >= 0) & (dep > 0), 3.2 + 60 * np.clip(dep, 0, .10), 1.0) * (.75 + .5 * noise(G * 1.7, 361)); cost[lab == 0] = 60; cost[lab == pit()] = 400; pin = ndi.binary_dilation(lab == pit(), iterations=3); cost[pin & (lab != pit())] += 6
    free = (lab > 0) & (lab != pit()) & (dep <= 0) & (far <= wide); d = np.hypot(*(G - F0).transpose(2, 0, 1)); an = np.arctan2(G[..., 0] - F0[0], G[..., 1] - F0[1]); land = []
    for a in np.linspace(-np.pi, np.pi, 6)[:-1] + .4 + R.uniform(-.25, .25, 5):    # where the branches come down on the cut: in wide clefts, all round
        m = free & (d > .95) & (d < 2.1) & (np.abs((an - a + np.pi) % (2 * np.pi) - np.pi) < .42); q = np.argwhere(m)
        if len(q): w = wide[m] + .02 * R.random(len(q)); land.append(tuple(q[np.argmax(w)]))
    T = MCP_Geometric(cost); T.find_costs(land); num, up, leaf = {}, {}, {}; src = set(map(tuple, land))
    for j in own:
        if j == zero: continue
        t = tuple(np.clip(((X[j] - lo) * k2).astype(int), 0, np.array(who.shape) - 1)); P = T.traceback(t); e = next((a for a in range(len(P)) if who[P[a]] == j), max(0, len(P) - 3)); P = P[:e + 3]; leaf[P[-1]] = int(j)
        for a, p in enumerate(P):
            num[p] = num.get(p, 0) + 1
            if a: up[p] = P[a - 1]
    kids = {}; [kids.setdefault(b, []).append(a) for a, b in up.items()]; pos = lambda p: (np.array(p) + .5) / k2 + lo; E = ending(); E['s'] = np.ones(len(E['p'])); small_ = less(E, 620); L = []; total = 0; ends = 0; stub = stubs()
    def add(m, s, kind, big): m['s'] = np.broadcast_to(np.asarray(s, float), (len(m['p']),)).copy(); m['kind'] = np.full(len(m['p']), float(kind)); m['grow'] = np.broadcast_to(np.asarray(big, float), (len(m['p']),)).copy(); L.append(m)
    # from the fork down to the cut
    arc = {}
    for a, p in enumerate(land):
        q = pos(p) + OFF; v = q - FORK[1:]; pts = np.array([FORK, FORK + [.30, *(v * .16)], FORK + [.72, *(v * .52)], [XF - .16, *(FORK[1:] + v * .88)], [XF - .020, *q]]); c = cr(pts, 300); u_ = np.linspace(0, 1, 300); c = c + (np.stack([noise(np.c_[u_ * 3.1, np.full(300, a * 7. + b_)], 367) - .5 for b_ in (0, 2, 4)], 1) * [.10, .42, .42]) * np.sin(np.pi * u_)[:, None]; l = np.r_[0, np.cumsum(np.linalg.norm(np.diff(c, axis=0), axis=1))]; m_ = max(1, int(round(l[-1] / .52))); nd = np.r_[0, np.cumsum(R.uniform(.8, 1.2, m_))]; nd = nd / nd[-1] * l[-1]; rows = sleeve_rows(.012, l[-1], nd, (0, .0040, .0052, .011, .022, .044), .085); r = np.linspace(.0195, .0165, len(rows)); m = sleeve(along(c, l, rows), rows, nd, r, 400 + a, k=9, bump=True, gap=.0045, tone=.92); add(m, m['s'], 1, .5); arc[p] = l[-1]
    B = [(np.zeros(3), unit(v) * .024, .0145, .0125, .008) for v in [way()[0][-60] - FORK] + [np.array([.30, *((pos(p) + OFF - FORK[1:]) * .16)]) for p in land] + [np.array([.1, .6, .3])]]; f_, l_, h_ = soft(B, .0030); m = skin(f_, l_, h_, 420, c=(.80, .68, .66), r=.46); m['p'] = m['p'] + FORK; add(m, 0, 1, 0)
    # over the cut
    todo = [(p, arc[p]) for p in land if p in num]; f32 = float
    while todo:
        p0, s0 = todo.pop(); ks = kids.get(p0, [])
        for p in ks:
            C = [p0, p]
            while len(kids.get(C[-1], [])) == 1 and num[kids[C[-1]][0]] == num[p]: C.append(kids[C[-1]][0])
            q = np.array([pos(c) for c in C]); nr = near_(q.mean(0)) < 2.1; q = eased(q, 17 if nr else 13); l = np.r_[0, np.cumsum(np.hypot(*np.diff(q, axis=0).T))]; tip = kids.get(C[-1], []) == []; j = leaf.get(C[-1]) if tip else None; total += l[-1]; c = num[p]; r = .0120 * c ** .20 * (.86 if nr else 1); big = min(1.0, .42 * c ** .24); W_ = q + OFF; x = np.full(len(q), XF - .020 - r * .4) - .010 * noise(np.c_[q * 6, np.zeros(len(q))], 362); P = np.c_[x, W_]
            if j in stub: e = l[-1] - l > .30; e[:2] = True; P = P[e]; v = unit(P[-1, 1:] - (X[j] + OFF)); h = stub[j]; rr = float(np.hypot(*outline_of(j, 9).T).mean()); E1, a3 = end_at(small_, XF - h * .50, X[j] + OFF, np.arctan2(v[1], v[0]), rr / RF * 1.0); add(E1, s0 + l[-1] + .25, 1, 0); ends += 1; P = np.r_[P, [[XF - .10, *(P[-1, 1:] - v * .03)]], [a3[0] + [-.10, *(v * .10)]], a3]; P = cr(P[np.r_[0:len(P) - 5:max(1, len(P) // 6), len(P) - 5:len(P)]], 200)
            l3 = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; T1 = l3[-1]
            if T1 < 1e-4: continue
            if nr:
                m_ = max(1, int(round(T1 / .50))); nd = np.r_[0, np.cumsum(R.uniform(.6, 1.4, m_))]; nd = nd / nd[-1] * T1; rows = sleeve_rows(0, T1, nd, (0, .0052, .0125, .036), .12); m = sleeve(along(P, l3, rows), rows, nd, np.full(len(rows), r * .92), 500 + len(L), k=6, gap=.0056, tone=.80); add(m, s0 + m['s'], 1 if j in stub else 2, big * .5)
                if tip and j not in stub: g = moved_ball(P[-1], .0150, R, X[j] + OFF); [add(b, s0 + T1, 2, .3) for b in g]
            else:
                a = np.linspace(0, T1, max(2, int(round(T1 / .34)) + 1)); r3 = np.full(len(a), r); 
                if tip: r3[-1] = r * 1.2
                m = loft(along(P, l3, a), r3, 3, u0=[-1, 0, 0], cap=(0, .8 if tip else 0), c=(.88, .82, .74), r=.40); add(m, s0 + m['s'], 2, big)
            if not tip: todo.append((C[-1], s0 + l[-1]))
    # the fibre in the hollow's wall, and those beside it
    E0, a3 = end_at(E, .02, [-.17, .20], 0, 1.0); g = lambda q: G0 + UM * np.asarray(q, float); pts = [FORK, [XF - 1.02, -.36, .02], [XF - .62, .10, .16], [-.72, .43, .25], [-.44, .50, .27], g([-21, 36, 1.5]), g([-15.2, 25.5, .2]), g([-11.8, 18.6, -.8]), *a3]; tw = [(pts, E0, 0)]
    for j, c, v in lit_ends()[:4]:
        x = XF + .42 + .3 * R.random(); rr = float(np.hypot(*outline_of(j, 9).T).mean()); E1, b3 = end_at(small_, x, X[j] + OFF, np.arctan2(v[1], v[0]), rr / RF); top = c - v * .04; tw.append(([[XF - .03, *(top - v * .25)], [XF - .09, *(top - v * .06)], [XF - .06, *(top + v * .12)], [XF + .12, *(top + v * .20)], *b3], E1, 1))
    for a, (pts, e, kd) in enumerate(tw):
        q = cr(np.array(pts, float), 500); l = np.r_[0, np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))]; T1 = l[-1]; m_ = max(1, int(round(T1 / .30))); w = np.linspace(1.2, .8, m_) * R.uniform(.85, 1.15, m_); nd = np.r_[0, np.cumsum(w) / w.sum()] * T1; nd[-1] = T1 - .0015; rows = sleeve_rows(.012, T1, nd, (0, .0040, .0052, .011, .022, .044)); r = np.interp(rows, [0, .5 * T1, T1], [.0215, .0205, .0245] if a == 0 else [.0165, .0160, .0145]); m = sleeve(along(q, l, rows), rows, nd, r, 200 + a, k=12 if a == 0 else 8, bump=a == 0, gap=.0045); s0 = 0 if a == 0 else 1.6; add(m, s0 + m['s'], kd, 0); add(e, s0 + T1 + (.06 * e['s'] if a == 0 else .1), kd, 0)
    o = join(L); [o.pop(v, None) for v in ('an', 'near', 'who')]; print(f"  {len(leaf)} twigs, {total:.0f} units of branches over the cut, longest way {o['s'].max():.1f}, {len(land)} main branches, {ends} ends on fibres that stand out, {len(tw) - 1} in the wall"); tri = o['kind'][o['f'][:, 0]]; put('twig', only(o, tri == 0)); put('tree', only(o, tri != 0)); save('land', np.array([pos(p) + OFF for p in land]))
def eased(q, w):                                                    # a line on the raster made smooth, its two ends kept
    n = len(q)
    if n < 7: return q
    g = np.linspace(0, 1, n)[:, None] * (q[-1] - q[0]) + q[0]; d = q - g; return g + ndi.gaussian_filter1d(np.r_[-d[::-1], d, -d[::-1]], w, axis=0)[n:2 * n]
def moved_ball(p, r, R, c):                                         # a twig's plain end: two or three small flat knobs on the fibre's edge
    v = unit(np.asarray(c) - p[1:]); o = []
    for q in range(4): o.append(ball([p[0] - .001 + .004 * R.random(), *(p[1:] + v * r * (.2 + 1.25 * q * R.uniform(.7, 1.2)) + np.array([-v[1], v[0]]) * r * R.uniform(-1.3, 1.3))], r * R.uniform(.55, 1.15), 6, 4, squash=(.42, 1, 1), c=(.74, .66, .60), r=.5)); o[-1].pop('uv', None)
    return o

# ------------------------------------------------------------------ the arm round it: a slice through the atlas's arm, quiet; and the sides of what is cut --
XA = XF + 2.6                                                       # the arm's own cut lies a little deeper: the biceps stands out of it
PA = 30.0
def lie(r): return r + (ring('long', ZCUT).mean(0) + ring('short', ZCUT).mean(0) - ring('long', 1112.).mean(0) - ring('short', 1112.).mean(0)) / 2      # (the atlas's skin runs into the trunk higher up: the outline 36 mm lower is taken, moved along with the biceps)
@once
def skin_ring(): return lean(toM(lie(ring('skin', 1112.0, 200, 3))) + OFF)
@once
def meat():                                                         # the outline of all the muscles together
    from scipy.spatial import ConvexHull
    P = np.concatenate([toM(ring(k, ZCUT, 160)) + OFF for k in ('long', 'short', 'brachialis', 'tlat', 'tlong', 'tmed')]); h = P[ConvexHull(P).vertices]; return cr(h, 241, True)[:-1]
def lean(S): d = -sd(S, meat()); i = cKDTree(meat()).query(S)[1]; v = unit(S - meat()[i]); q = meat()[i] + v * np.maximum(1.7 + .40 * np.maximum(d - 1.7, 0), 1.3)[:, None]; return np.stack([ndi.gaussian_filter1d(q[:, k], 5, mode='wrap') for k in (0, 1)], 1)      # (the atlas's fat is thick: ours is a leaner arm)
def heads(): return [toM(ring(h, ZCUT, 200)) + OFF for h in ('long', 'short')]
def aframe(): s = skin_ring(); lo = s.min(0) - 1.0; n = (np.ceil((s.max(0) + 1.0 - lo) * PA / 8) * 8).astype(int); return lo, n
def arm():
    R = rng(370); lo, n = aframe(); G = np.stack(np.meshgrid(lo[0] + (np.arange(n[0]) + .5) / PA, lo[1] + (np.arange(n[1]) + .5) / PA, indexing='ij'), -1)
    def ras(p): im = Image.new('L', (int(n[1]), int(n[0]))); ImageDraw.Draw(im).polygon([((z - lo[1]) * PA, (y - lo[0]) * PA) for y, z in p], fill=1); return np.asarray(im, bool)
    sk = ras(skin_ring()); dep = ndi.distance_transform_edt(sk) / PA; I = np.array([.870, .605, .450]) * (.80 + .30 * fbm(G * .5, 371, 4) + .22 * (ndi.gaussian_filter(noise(G * 3.2, 372), 2.0) - .5) * 1.4)[..., None]; f_ = G[::1].reshape(-1, 2); X = f_[R.permutation(len(f_))[:int(np.prod(n) / PA ** 2 / 1.5)]]; d, i = cKDTree(X).query(f_ + np.stack([noise(f_ * 1.1, 373), noise(f_ * 1.1 + 9, 373)], -1) * .8, 2); e = np.exp(-((d[:, 1] - d[:, 0]) / .16) ** 2).reshape(n); I = I * (1 + .16 * ((i[:, 0] * 7919 % 97) / 97 - .5)).reshape(*n, 1); I = I * (1 - .55 * e[..., None]) + np.array([.80, .66, .54]) * .55 * e[..., None]
    der = np.exp(-(np.clip(dep - .10, 0, 9) / .62) ** 4); I = I * (1 - der[..., None]) + np.array([.80, .58, .52]) * (.85 + .25 * noise(G * 6, 375))[..., None] * der[..., None]; ep = np.exp(-(dep / .13) ** 4); I = I * (1 - ep[..., None]) + np.array([.62, .42, .33]) * ep[..., None]
    muscles = [toM(ring(k, ZCUT, 160)) + OFF for k in ('brachialis', 'tlat', 'tlong', 'tmed')]; all_ = np.zeros(sk.shape, bool); loose = np.zeros(sk.shape, bool)
    for p in muscles + heads(): all_ |= ras(p)
    env = ndi.binary_closing(np.pad(all_, 90), iterations=int(2.5 * PA))[90:-90, 90:-90] & sk; I = np.where((env & ~all_)[..., None], np.array([.66, .47, .40]) * (.75 + .5 * fbm(G * [1.4, 1.4], 376, 4))[..., None], I); fas = ndi.distance_transform_edt(env) / PA; e = np.exp(-((fas - .12) / .10) ** 2) * env; I = I * (1 - .7 * e[..., None]) + np.array([.80, .70, .64]) * .7 * e[..., None]
    for h, p in enumerate(muscles):
        m = ras(p); q = G[m]; w = q + np.stack([fbm(q * .4 + 5 * h, 380, 3) - .5, fbm(q * .4 + 30 + 5 * h, 381, 3) - .5], -1) * 2.0; num = int(m.sum() / PA ** 2 / 3.0); X = q[R.permutation(len(q))[:num]]
        for _ in range(3): i = cKDTree(X).query(w)[1]; X = np.stack([np.bincount(i, w[:, b], num) for b in (0, 1)], 1) / np.maximum(np.bincount(i, minlength=num), 1)[:, None]
        d, i = cKDTree(X).query(w, 2); f = d[:, 1] - d[:, 0]; t = np.exp(R.normal(0, .10, num)); g = np.array([.420, .172, .142]) * (t[i[:, 0]] * (1 + .30 * (noise(q * 9, 382) - .5) + .34 * (fbm(q * .35, 383, 3) - .5)))[:, None]; wd = .05 + .16 * np.clip(noise(q * .5, 384) * 2 - 1, 0, 1); s = np.exp(-(f / wd) ** 2); g = g * (1 - .62 * s[:, None]) + np.array([.68, .50, .44]) * .62 * s[:, None]; ed = ndi.distance_transform_edt(m)[m] / PA; s = np.exp(-(ed / .11) ** 2); I[m] = g * (1 - s[:, None]) + np.array([.76, .62, .56]) * s[:, None]
    b = ras(toM(ring('hum', ZCUT, 120)) + OFF); d = ndi.distance_transform_edt(b) / PA; m = b; cor = ss(2.5, 2.2, d + .5 * (fbm(G * 1.2, 385, 3) - .5)); C = np.array([.880, .815, .690]) * (.90 + .16 * noise(G * 5, 386))[..., None]; tr = ndi.gaussian_filter(noise(G * 2.6 + 1.2 * np.stack([noise(G * 1.9, 391), noise(G * 1.9 + 7, 391)], -1), 387), 1.6); MR = np.array([.62, .36, .22]) * (.70 + .62 * tr)[..., None]; I[m] = (MR * (1 - cor[..., None]) + C * cor[..., None])[m]; I[m] *= (1 - .30 * np.exp(-(d / .10) ** 2))[m][:, None]
    # the vessels and the nerves in their places: with the artery its two veins and the median nerve, further back the ulnar and the radial nerve; veins under the skin
    a = toM(ring('art', ZCUT, 40)).mean(0) + OFF; cv = toM(lie(ring('ceph', 1112.0, 40))).mean(0) + OFF; hb = (toM(ring('hum', ZCUT, 60)) + OFF).mean(0); side = -1
    def disc(c, r, kind, sq=1.0, tn=0.0):
        q = G - c; u, v = q @ [np.cos(tn), np.sin(tn)], q @ [-np.sin(tn), np.cos(tn)] / sq; rho = np.hypot(u, v) / r * (1 + .12 * (noise(G * 2.6, 388) - .5)); on = ss(1.05, .95, rho)[..., None]
        col = {'a': np.array([.78, .42, .36]) * (1 - ss(.66, .58, rho)[..., None]) + np.array([.20, .035, .035]) * ss(.66, .58, rho)[..., None], 'v': np.array([.50, .28, .32]) * (1 - ss(.86, .78, rho)[..., None]) + np.array([.17, .045, .075]) * ss(.86, .78, rho)[..., None], 'n': np.array([.86, .77, .62]) * (.72 + .5 * noise(G * 5.5, 389))[..., None] * (1 - .4 * np.exp(-((rho - .9) / .08) ** 2))[..., None]}[kind]; I[:] = I * (1 - on) + col * on
    for c, r, kd, sq in ((a, .95, 'a', 1), (a + [.2, -1.6], .62, 'v', .7), (a + [-1.3, .5], .60, 'v', .8), (a + [1.4, -.6], 1.0, 'n', .8), (a + [-2.6, -1.7], .85, 'n', .8), (cv, .85, 'v', .7), (hb + [-7.0, 5.0], .95, 'n', .7), (hb + [-7.8, 3.6], .55, 'a', 1), (a + [.6, -5.2], .9, 'v', .6)): disc(np.array(c), r, kd, sq, R.uniform(0, 3))
    L = light(); tot = ndi.gaussian_filter(.25 * env + .16 * all_ + .06 * noise(G * 2.2, 390), 2.0); gy, gz = np.gradient(tot, 1 / PA); I *= np.clip(1 - .55 * (gy * L[1] + gz * L[2]) / L[0], .5, 1.4)[..., None]; bh = np.zeros(sk.shape, bool)
    for p in heads(): bh |= ras(p)
    I *= (1 - .55 * np.exp(-ndi.distance_transform_edt(~bh) / PA / .9))[..., None]; I[~sk] = np.array([.62, .42, .33]); im = Image.fromarray((np.clip(I, 0, 1) * 255).astype('u1')); im.save(os.path.join(OUT, 'arm.png')); im.save(os.path.join(OUT, 'arm.webp'), 'WEBP', quality=66, method=6); print(f"  arm.webp {im.size}: {os.path.getsize(os.path.join(OUT, 'arm.webp')) / 1024:.0f} kB")
def tri_in(P, poly_in, holes=()):                                   # triangles between points, those inside an outline and outside of others
    T = Delaunay(P).simplices; c = P[T].mean(1); ok = sd(c, poly_in) > 0
    for h in holes: ok &= sd(c, h) < 0
    return T[ok]
def up(m):                                                          # looks up the arm (-x)
    if m['n'][:, 0].mean() > 0: m['f'] = m['f'][:, ::-1]; m['n'] = normals(m)
    return m
def bulk():
    L = []; H = heads(); C = rim(); macro = np.load(os.path.join(OUT, 'macro.npy')); lo, n, k = frame(); read = lambda q: ndi.map_coordinates(macro, (((q - OFF - lo) * k / 4) - .5).T, order=1, mode='nearest'); i_, d_, cen = nearby(); cen = cen + OFF
    # the biceps' cut: its picture lies on it; it sinks a little under the domes of the relief, and round its rim
    for h, O in enumerate(H):
        O = O[::1]; O1 = inset2(O, .06); O2 = inset2(O, .30); g = hex_grid(O.min(0), O.max(0), .40); g = g[sd(g, O) > .5]; q = np.hypot((g[:, 0] - cen[0] + .5) / 3.1, (g[:, 1] - cen[1]) / 3.7); P = [O, O1, O2, g]
        ho = [C] if (sd(C, O) > 0).mean() > .9 else []
        if ho: fine = hex_grid(C.min(0) - 1.2, C.max(0) + 1.2, .20); fine = fine[(sd(fine, O) > .5) & (sd(fine, C) < -.06)]; P = [O, O1, O2, g[(sd(g, C) < -.5) & (cKDTree(fine).query(g)[0] > .24)], fine, C]
        P = np.concatenate(P); T = tri_in(P, O, ho); q = np.hypot((P[:, 0] - cen[0] + .5) / 3.1, (P[:, 1] - cen[1]) / 3.7); e = np.clip(sd(P, O), 0, 1); x = XF - (read(P) - .05) * ss(.0, .3, e) * ss(.98, 1.12, q) + .034 * ss(1.04, .97, q) + .16 * (1 - ss(0, .12, e)) ** 1.5; m = up(mesh(np.c_[x, P], T)); m['kind'] = np.zeros(len(P)); m['c'][:] = 1; L.append(m)
        # its sides, down into the arm, under a thin wet skin
        xs = XF + np.r_[.16, .26, .50, .95, 1.6, 2.4, 3.4]; a = np.arange(len(O)); V = []; ins = O - unit(np.stack([-(np.roll(O, -1, 0) - np.roll(O, 1, 0))[:, 1], (np.roll(O, -1, 0) - np.roll(O, 1, 0))[:, 0]], 1)) * 0; nrm = unit(np.roll(O, -1, 0) - np.roll(O, 1, 0)); nrm = np.stack([nrm[:, 1], -nrm[:, 0]], 1); nrm = nrm * np.sign((nrm * (O - O.mean(0))).sum()); arc = np.r_[0, np.cumsum(np.hypot(*np.diff(O, axis=0).T))]
        for x in xs: V.append(np.c_[np.full(len(O), x), O + nrm * (.10 * (1 - np.exp(-(x - XF - .16) / .12)) + .11 * (noise(np.c_[arc * .62, np.full(len(O), x * .05), np.full(len(O), h)], 391) - .5) + .04 * (noise(np.c_[arc * 2.2, np.full(len(O), x * .1), np.full(len(O), h)], 392) - .5))[:, None]])
        V = np.array(V).reshape(-1, 3); w, r = len(O), len(xs); f = [v for t in range(r - 1) for j in range(w) for v in ((t * w + j, t * w + (j + 1) % w, (t + 1) * w + j), (t * w + (j + 1) % w, (t + 1) * w + (j + 1) % w, (t + 1) * w + j))]; m = mesh(V, f); nn = np.tile(np.c_[np.zeros(w), nrm], (r, 1))
        if (m['n'] * nn).sum() < 0: m['f'] = m['f'][:, ::-1]; m['n'] = normals(m)
        s = np.tile(arc, r); st = noise(np.c_[s * 5.5, V[:, 0] * .35, np.zeros(len(s))], 393); fl = np.clip(fbm(np.c_[s * .5, V[:, 0] * .5, np.full(len(s), h * 9.)], 394, 3) * 2.2 - .7, 0, 1); m['c'] = np.clip((np.array([.47, .165, .140]) * (.72 + .56 * st)[:, None]) * (1 - .5 * fl[:, None]) + np.array([.74, .55, .50]) * .5 * fl[:, None], 0, 1); m['r'][:] = .40; m['kind'] = np.ones(len(V)); L.append(m)
    P = hex_grid(C.min(0), C.max(0), .30); P = np.concatenate([C, P[sd(P, C) > .1]]); m = up(mesh(np.c_[np.full(len(P), XF + .034), P], tri_in(P, C))); m['kind'] = np.full(len(P), .25); m['c'][:] = 1; L.append(m)      # a lid for the hollow, for the view of everything
    d, j = cKDTree(H[1]).query(H[0]); w = len(H[0]); V, f = [], []
    for a in range(w):
        b = (a + 1) % w
        if d[a] < .75 and d[b] < .75: v0 = len(V); e = unit(H[1][j[a]] - H[0][a]) * .10; e2 = unit(H[1][j[b]] - H[0][b]) * .10; V += [np.r_[XF + .075, H[0][a] - e], np.r_[XF + .075, H[0][b] - e2], np.r_[XF + .075, H[1][j[b]] + e2], np.r_[XF + .075, H[1][j[a]] + e]]; f += [(v0, v0 + 1, v0 + 2), (v0, v0 + 2, v0 + 3)]
    m = mesh(np.array(V), np.array(f)); up_ = m['n'][m['f'][:, 0]][:, 0] > 0; F = m['f'].copy(); cr_ = np.cross(m['p'][F[:, 1]] - m['p'][F[:, 0]], m['p'][F[:, 2]] - m['p'][F[:, 0]])[:, 0] > 0; F[cr_] = F[cr_][:, ::-1]; m['f'] = F; m['n'] = np.tile([-1.0, 0, 0], (len(V), 1)); m['c'] = np.clip(np.array([.66, .47, .41]) * (.8 + .4 * noise(np.array(V)[:, 1:] * 3, 399))[:, None], 0, 1); m['r'][:] = .55; m['kind'] = np.ones(len(V)); L.append(m)
    o = join(L); [o.pop(q, None) for q in ('s', 'an')]; put('belly', o)
    # the arm: its cut, then its skin, down to where the light ends
    S = skin_ring(); L = []; S1 = inset2(S, .5); g = hex_grid(S.min(0), S.max(0), 1.5); hb = heads(); g = g[(sd(g, S) > 1.2)]; g = g[np.all([sd(g, h) < -.35 for h in hb], 0)]; P = np.concatenate([S, S1, *[inset2(h, -.02)[::2] for h in hb], g]); T = tri_in(P, S, [inset2(h, .12) for h in hb]); e = np.clip(sd(P, S), 0, 9); m = up(mesh(np.c_[XA + .35 * (1 - ss(0, .5, e)) - .30 * ss(1.0, 3.5, e) * noise(P * .22, 395), P], T)); m['kind'] = np.zeros(len(P)); m['c'][:] = 1; L.append(m)
    zs = np.array([1112., 1110, 1106, 1100, 1092, 1082, 1070, 1056, 1040]); V = []
    for a, z in enumerate(zs): q = lean(toM(lie(ring('skin', z, 200, 3))) + OFF); j = int(np.argmin(np.hypot(*(q - S[0]).T))); q = np.roll(q, -j, 0); V.append(np.c_[np.full(200, XA + .35 + (1112 - z) * SW), q])
    V[0] = np.c_[np.full(200, XA + .35), S]; V = np.array(V).reshape(-1, 3); f = [v for t in range(len(zs) - 1) for j in range(200) for v in ((t * 200 + j, t * 200 + (j + 1) % 200, (t + 1) * 200 + j), (t * 200 + (j + 1) % 200, (t + 1) * 200 + (j + 1) % 200, (t + 1) * 200 + j))]; m = mesh(V, f); nn = V * [0, 1, 1] - [0, *S.mean(0)]
    if (m['n'] * nn).sum() < 0: m['f'] = m['f'][:, ::-1]; m['n'] = normals(m)
    m['c'] = np.clip(np.array([.66, .455, .365]) * (.90 + .22 * (fbm(V * .30, 396, 4) - .5) + .10 * (noise(V * 2.2, 397) - .5))[:, None], 0, 1); m['r'][:] = .52; m['kind'] = np.ones(len(V)); L.append(m); o = join(L); [o.pop(q, None) for q in ('s', 'an')]; put('arm', o)
    # the nerve from above, for the whole picture: a cord of strands that lets its fibres go over the cut
    d = np.array([[0, 0, 0], [-1.4, -.1, -.1], [-3.6, -.9, -.6], [-7.5, -3.4, -2.8], [-13, -7.8, -8.5], [-21, -14, -17], [-31, -21, -28], [-42, -29, -40]]) + FORK; c = cr(d, 64); l = np.r_[0, np.cumsum(np.linalg.norm(np.diff(c, axis=0), axis=1))]; t = l / l[-1]; r = .17 * (.18 + .82 * ss(0, 3.4, l)); m = loft(c, r, 18, shape=None, c=(.90, .78, .64), r=.62); a = m['an'] * 2 * np.pi; q = 1 + .10 * np.cos(5 * a + m['s'] * .55) + .05 * np.cos(11 * a - m['s'] * .9); ce = np.repeat(c, 18, 0); m['p'] = ce + (m['p'] - ce) * q[:, None]; m['n'] = normals(m) * np.sign((normals(m) * (m['p'] - ce)).sum()); m['c'] = np.clip(m['c'] * (.70 + .30 * np.clip((q - .85) / .3, 0, 1) + .14 * (noise(np.c_[m['s'] * .8, a * 2, a * 0], 398) - .5))[:, None], 0, 1); m['grow'] = np.zeros(len(m['p'])); m['kind'] = np.full(len(m['p']), 3.0); o = m; o.pop('an'); put('trunk', o)
def inset2(O, d):                                                   # an outline, d further in
    t = unit(np.roll(O, -1, 0) - np.roll(O, 1, 0)); n = np.stack([t[:, 1], -t[:, 0]], 1); s = 1 if sd(O[:5] + n[:5] * .05, O).mean() > 0 else -1; q = O + n * s * d; return np.stack([ndi.gaussian_filter1d(q[:, k], 1.0, mode='wrap') for k in (0, 1)], 1)

# ------------------------------------------------------------------ the shade (as it lies before us near by and in the wide picture), and out --
def finish_belly(M):
    K1 = turnW().T @ KEY; he, wa, be, ar, tr, tw, tn = (get(k) for k in ('hero', 'walls', 'belly', 'arm', 'tree', 'twig', 'trunk')); near_tr = only(tr, tr['kind'][tr['f'][:, 0]] == 1); far = only(wa, wa['kind'][wa['f'][:, 0]] != 2); fib = only(wa, (wa['kind'][wa['f'][:, 0]] == 2) & (np.abs(wa['p'][wa['f'][:, 0]][:, 0]) < 1.3)); solid = [{k: q[k] for k in 'pf'} for q in (he, far, fib)]
    shade(he, (near_tr, far, tw, {k: be[k] for k in 'pf'}), key=K1, reach=.30, rays=48, lift=.004); smooth_attr(he, 'sun', 1)
    a = dict(wa); shade(a, (he, near_tr, tw), key=K1, reach=1.1, rays=64, lift=.004); b = dict(wa); shade(b, (tw,), key=KEY, reach=.5, rays=48, lift=.004); f = wa['kind'] == 2; wa['ao'] = np.where(f, np.maximum(a['ao'], .75 * b['ao']), a['ao']); wa['sun'] = np.where(f, np.maximum(a['sun'], b['sun']), a['sun']); smooth_attr(wa, 'sun', 1)
    shade(be, (he, {k: ar[k] for k in 'pf'}), key=K1, reach=1.6, rays=48, lift=.05); smooth_attr(be, 'sun', 2); q = (be['kind'] != .25) * np.clip((XF + .30 - be['p'][:, 0]) / .15, 0, 1); be['ao'] = np.maximum(be['ao'], .62 * q); be['sun'] = np.maximum(be['sun'], .62 * q); shade(ar, ({k: be[k] for k in 'pf'},), key=K1, reach=7, rays=64, lift=.08); smooth_attr(ar, 'sun', 1)
    shade(tr, (he, {k: be[k] for k in 'pf'}, far, tw), key=K1, reach=.12, rays=40); tr['ao'] = .55 + .45 * tr['ao']; tr['sun'] = .50 + .50 * tr['sun']; shade(tw, (fib,), reach=.14); tw['ao'] = .30 + .70 * tw['ao']; tw['sun'] = .22 + .78 * tw['sun']; shade(tn, (), key=K1, reach=.5); N = []
    lane = lambda m: np.c_[np.minimum(m['s'], 21.8) * 3000, np.where(m['kind'] == 2, 20 + np.round(m['grow'] * 200), 0)]
    N += pack('hero', he, 1.3e-4, (('s', lambda m: np.c_[m['own'] * (20000 + (m['id'] * 7919) % 40000), np.clip(m['side'], 0, 1) * 200]),), M)
    N += pack('walls', wa, 1.2e-4, (('u', lambda m: (m['uv'] - np.floor(m['uv'].min(0))) * 1000), ('k', lambda m: np.c_[m['kind'] + 8 * m['own'], np.zeros(len(m['p'])), m['kind']])), M)
    N += pack('belly', be, 5e-4, (('s', lambda m: m['kind'] * 65535),), M) + pack('arm', ar, 1e-3, (('s', lambda m: m['kind'] * 65535),), M) + pack('tree', tr, 5e-4, (('s', lane),), M) + pack('twig', tw, 6e-5, (('s', lane),), M) + pack('trunk', tn, 1e-3, (('s', lane),), M)
    lo, n, k = frame(); M['face'] = [float(v) for v in np.round([lo[0] + OFF[0], n[0] / k, lo[1] + OFF[1], n[1] / k], 5)]; lo, n = aframe(); M['slab'] = [float(v) for v in np.round([lo[0], n[0] / PA, lo[1], n[1] / PA], 5)]; X = mos()['X'] + OFF; M['unit'] = len(ours()); M['stubs'] = [[round(XF - h, 4), *X[j].round(4).tolist()] for j, h in stubs().items()]; M['bone'] = (toM(ring('hum', ZCUT, 60)) + OFF).mean(0).round(3).tolist(); M['ours'] = X[ours()].round(2).tolist(); im = Image.open(os.path.join(OUT, 'belly.png')); im.save(os.path.join(OUT, 'belly.webp'), 'WEBP', quality=66, method=6, exact=True); print(f"  belly.webp {os.path.getsize(os.path.join(OUT, 'belly.webp')) / 1024:.0f} kB"); return N
