"""Our cell of the nose's lining and its neighbours, cut open: the finest plates of ns_cut.py (125 um down to half a one), one drawing of vectors at every scale. The cells' borders and kernels are the flu story's own cut face
(packages/infection/data/carpet.bin), the hairs' feet its own roots; what fills the cells is grown here after electron micrographs of healthy human airway lining, as told in notes/ns_cut.md. Illustrative; own numbers, nobody's picture.
  python ns_cell.py scene            what lies where, kept in $NS_WORK (cell.npz);   paint <k ..>: those plates;   sheet: one picture of them
  python ns_cell.py wide             the same cells and as many again to both sides, over ns_cut.py's plates of 800 and 320 um"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import ns_cut as C
from ns_cut import np, nb, ndimage, cKDTree, Image, Noise, norm, smoothstep, mixc, C_, lin, hs, ss, sky, lamp, film_, KEY, RIM, say, jit, par, film_read, WORK, HERE
from skimage import measure, segmentation
FINE = {8: (50., 0., -19.), 9: (20., 0., -7.6), 10: (8., 0., -3.), 11: (3.2, 0., -1.2), 12: (1.3, 0., -.45), 13: (16., .6, -13.)}; NUC = (1.3, -17., 3.15, 4.14)   # (the middle cell's kernel as that story's: where, how large)
R0 = .1; X0, X1, Y0, Y1 = -70., 70., -54., 1.; ROOM = .04; WIDE = False   # (the rough map of the cells, um; a finer one of what is taken; wide: the same cells and as many again to both sides, for the plate of a third of a millimetre)

# ------------------------------------------------------------------------------- lines on a plate --
@par
def near_(A, B, ra, rb, S, L, I, ox, oy, um, reach, D, O, W):
    """of each pixel: how far out of the nearest of these lines it is (um; its thickness taken off), O how far along it, how far to its side, its whole length; W which. Lines are given by their pieces A to B"""
    h, w = D.shape
    for iy in nb.prange(h):
        y = oy - iy * um
        for m in range(len(A)):
            r = reach + max(ra[m], rb[m])
            if y > max(A[m, 1], B[m, 1]) + r or y < min(A[m, 1], B[m, 1]) - r: continue
            i0 = max(0, int((min(A[m, 0], B[m, 0]) - r - ox) / um)); i1 = min(w, int((max(A[m, 0], B[m, 0]) + r - ox) / um) + 2); dx = B[m, 0] - A[m, 0]; dy = B[m, 1] - A[m, 1]; l2 = dx * dx + dy * dy + 1e-18; l = np.sqrt(l2)
            for ix in range(i0, i1):
                px = ox + ix * um - A[m, 0]; py = y - A[m, 1]; t = min(max((px * dx + py * dy) / l2, 0.), 1.); ux = px - t * dx; uy = py - t * dy; d = np.sqrt(ux * ux + uy * uy) - ra[m] * (1 - t) - rb[m] * t
                if d < D[iy, ix]: D[iy, ix] = d; O[iy, ix, 0] = S[m] + t * l; O[iy, ix, 1] = (dx * py - dy * px) / l; O[iy, ix, 2] = L[m]; W[iy, ix] = I[m]
class Lines:
    """many lines, each some points and how thick it is at each"""
    def __init__(s, items=()): s.P = [np.asarray(p, float) for p, _ in items]; s.r = [np.broadcast_to(np.asarray(r, float), (len(p),)) for p, r in items]
    def add(s, p, r): p = np.asarray(p, float); s.P.append(p); s.r.append(np.broadcast_to(np.asarray(r, float), (len(p),)))
    def on(s, ox, oy, um, n, reach):
        D = np.full((n, n), 9e9); O = np.zeros((n, n, 3)); W = np.full((n, n), -1, np.int32); A = []; B = []; ra = []; rb = []; S = []; L = []; I = []; x1, y0 = ox + n * um, oy - n * um
        for k, (p, r) in enumerate(zip(s.P, s.r)):
            m = r.max() + reach
            if p[:, 0].max() < ox - m or p[:, 0].min() > x1 + m or p[:, 1].max() < y0 - m or p[:, 1].min() > oy + m: continue
            if len(p) == 1: p = np.concatenate([p, p + 1e-6]); r = np.repeat(r, 2)
            q = np.linalg.norm(np.diff(p, axis=0), axis=1); a = np.r_[0, np.cumsum(q)]; A.append(p[:-1]); B.append(p[1:]); ra.append(r[:-1]); rb.append(r[1:]); S.append(a[:-1]); L.append(np.full(len(q), a[-1])); I.append(np.full(len(q), k))
        if A: near_(np.concatenate(A), np.concatenate(B), np.concatenate(ra), np.concatenate(rb), np.concatenate(S), np.concatenate(L), np.concatenate(I).astype(np.int32), ox + .5 * um, oy - .5 * um, um, reach, D, O, W)
        return D, O, W
    def packed(s): return np.array([len(p) for p in s.P]), (np.concatenate(s.P) if s.P else np.zeros((0, 2))), (np.concatenate(s.r) if s.r else np.zeros(0))
def unpacked(n, p, r):
    c = np.r_[0, np.cumsum(n)]; L = Lines(); L.P = [p[a:b] for a, b in zip(c[:-1], c[1:])]; L.r = [r[a:b] for a, b in zip(c[:-1], c[1:])]; return L

# ------------------------------------------------------------------------------ what lies where --
def scene():
    r = np.random.default_rng(17); H = C.giver(); xs = np.arange(X0, X1, R0) + R0 / 2; ys = np.arange(Y1, Y0, -R0) - R0 / 2; X, Y = np.meshgrid(xs, ys); q, bowl, who = C.plump(X, -Y); f = C.tile(H['face'], q / 256. + .5, np.clip(-Y / 50., .002, .998)); wall, nu, gb = f[..., 0] * 2, (f[..., 1] - .5) * 4, np.clip((f[..., 3] - .5) * 2, 0, 1)
    e = np.hypot((X - NUC[0]) / NUC[2], (Y - NUC[1]) / NUC[3]); nu = np.where(np.hypot((X - NUC[0]) / .95, Y - NUC[1]) < 4.5, np.maximum(nu * 0 - 2, (1 - e) * 3.4), nu)
    plum = np.maximum(bowl, np.where((gb > .5) & (np.abs(X) < 30), ndimage.gaussian_filter(gb, 1.5) - .5, -9.)); w = ndimage.gaussian_filter(wall, .8); inside = (-Y > 0) & (-Y < 49.6)
    if WIDE: plum = np.where((np.abs(X) > 58) & (np.modf(np.abs(np.sin(who * 12.9 + 1.7) * 437.5))[0] < .4), -9., plum)   # (not every place that could be full of slime is: they stand unevenly)
    seed, _ = ndimage.label((w > .62) & inside); size = np.bincount(seed.ravel()); seed[size[seed] < 60] = 0; lab = segmentation.watershed(-w, seed, mask=inside); n = lab.max()
    # what each cell is: 1 with hairs, 2 full of slime, 3 a small one at the foot, 4 another that reaches the top
    kind = np.zeros(n + 1, int); top = np.bincount(lab[(-Y > .3) & (-Y < 1.2)], minlength=n + 1); fat = np.bincount(lab[plum > .15], minlength=n + 1); full = np.bincount(lab.ravel(), minlength=n + 1); cx = np.bincount(lab.ravel(), X.ravel(), minlength=n + 1) / np.maximum(full, 1)
    for i in range(1, n + 1): kind[i] = 2 if fat[i] > .12 * full[i] and fat[i] > 250 else 1 if top[i] > 12 else 3
    say('cells', n, 'of each kind', np.bincount(kind[1:]), 'widest at the top', (top.max() * R0 / 9).round(1)); no = Noise(31); no2 = Noise(32)
    # the borders as lines: smooth, and each a little wavy as such borders are, both sides alike
    walls = Lines(); own = []
    for i in range(1, n + 1):
        if full[i] < 150: continue
        for c in measure.find_contours(np.pad((lab == i).astype(float), 1), .5):
            if len(c) < 60: continue
            p = np.stack([X0 + (c[:, 1] - .5) * R0, Y1 - (c[:, 0] - .5) * R0], 1)[:-1]; p = ndimage.gaussian_filter1d(p, 4.5, axis=0, mode='wrap'); p[:, 1] = np.where(p[:, 1] > -.55, np.minimum(p[:, 1] * 1.8 + .44, .06), p[:, 1]); t = np.r_[p, p[:1]]; a = np.r_[0, np.cumsum(np.linalg.norm(np.diff(t, axis=0), axis=1))]; s = np.arange(0, a[-1], .05); p = np.stack([np.interp(s, a, t[:, c_]) for c_ in range(2)], 1)
            z = np.stack([p[:, 0], p[:, 1], 0 * s], 1); deep = smoothstep(-.8, -2.5, p[:, 1])[:, None]; p = p + deep * np.stack([.16 * no(z / 1.7) + .07 * no2(z / .55), .10 * no(z / 1.7 + 9)], 1); g = np.gradient(p, axis=0); g /= np.linalg.norm(g, axis=1)[:, None] + 1e-9; sgn = 1 if .5 * np.sum(p[:-1, 0] * p[1:, 1] - p[1:, 0] * p[:-1, 1]) > 0 else -1; p = p + .013 * sgn * np.stack([-g[:, 1], g[:, 0]], 1); walls.add(np.r_[p, p[:1]], 0.); own.append(i)
    # the kernels as lines
    nuc = Lines(); nown = []
    for c in measure.find_contours(ndimage.gaussian_filter(np.where(inside, nu, -2), .7), .12):
        if len(c) < 40 or np.linalg.norm(c[0] - c[-1]) > 2: continue
        p = np.stack([X0 + (c[:, 1] + .5) * R0, Y1 - (c[:, 0] + .5) * R0], 1)[:-1]; p = ndimage.gaussian_filter1d(p, 3., axis=0, mode='wrap'); z = np.stack([p[:, 0], p[:, 1], 0 * p[:, 0] + 5], 1); mid = np.hypot(p[:, 0].mean() - NUC[0], p[:, 1].mean() - NUC[1]) < 1
        if mid: a = np.linspace(0, 2 * np.pi, 400, endpoint=False); p = np.stack([NUC[0] + NUC[2] * np.cos(a), NUC[1] + NUC[3] * np.sin(a)], 1)
        else: p = p + .10 * np.stack([no(z / 1.2), no2(z / 1.2)], 1)
        nuc.add(np.r_[p, p[:1]], 0.); nown.append(int(lab[int((Y1 - p[:, 1].mean()) / R0), int((p[:, 0].mean() - X0) / R0)]))
    # room: a finer map of what is taken
    h = ROOM; nx, ny = int((X1 - X0) / h), int((Y1 - Y0) / h); up = lambda a: ndimage.zoom(a, R0 / h, order=1)[:ny, :nx]; LAB = ndimage.zoom(lab, R0 / h, order=0)[:ny, :nx]; ny, nx = LAB.shape; D, _, _ = walls.on(X0, Y1, h, max(nx, ny), 1.2); wd = D[:ny, :nx]; Dn, _, _ = nuc.on(X0, Y1, h, max(nx, ny), 1.2); nd = Dn[:ny, :nx]; isn = up(nu) > .1; taken = (wd < .10) | (nd < .16) | isn | (LAB == 0) | (up(plum) > 0)
    KN = kind[LAB]; ix = lambda p: (np.clip(((Y1 - p[:, 1]) / h).astype(int), 0, ny - 1), np.clip(((p[:, 0] - X0) / h).astype(int), 0, nx - 1))
    ring = [(np.cos(a) * k, np.sin(a) * k) for a in np.arange(0, 6.28, .7) for k in (.55, 1.)] + [(0, 0)]
    def room(p, rad, margin=.03):
        s = np.r_[[p[0]], *[[p[i] + (p[i + 1] - p[i]) * t for t in np.linspace(0, 1, max(2, int(np.linalg.norm(p[i + 1] - p[i]) / .09)))[1:]] for i in range(len(p) - 1)]] if len(p) > 1 else p; q = (s[:, None] + np.array(ring)[None] * (rad + margin)).reshape(-1, 2); a = ix(q); return not taken[a].any() and len(set(LAB[a].tolist())) == 1, s
    def take(s, rad): 
        for p in s:
            a, b = int((Y1 - p[1]) / h), int((p[0] - X0) / h); k = int(np.ceil(rad / h)); y, x = np.mgrid[-k:k + 1, -k:k + 1]; m = x * x + y * y <= (rad / h) ** 2; yy, xx = np.clip(a + y[m], 0, ny - 1), np.clip(b + x[m], 0, nx - 1); taken[yy, xx] = True
    # which way a cell runs: across the steepest way to its border, far smoothed
    gy, gx = np.gradient(ndimage.gaussian_filter(wd, 6)); gy = -gy; Jx, Jy, Jm = [ndimage.gaussian_filter(a, 30) for a in (gx * gx, gy * gy, gx * gy)]; ang = .5 * np.arctan2(2 * Jm, Jx - Jy) + np.pi / 2; axis = lambda x, y: ang[ix(np.array([[x, y]]))][0]
    # the hairs' feet at the cut, from that story's own lawn; each with its barrel and its root
    ar = film_read(os.path.join(C.GIVER, 'carpet.bin'))[1]; feet = []
    for n_ in ('near', 'full', 'mid'):
        a = ar[n_].reshape(-1, 4); m = (np.abs(a[:, 1]) < .42) & (np.abs(a[:, 0]) < 68); feet.append(a[m][:, :2])
    feet = np.concatenate(feet); feet = feet[np.argsort(np.abs(feet[:, 1]))]; keep = []
    for x, z in feet:
        if abs(x) > .42 and all(abs(x - k) > .27 for k in keep) and KN[ix(np.array([[x, -.6]]))][0] == 1 and wd[ix(np.array([[x, -.6]]))][0] > .22: keep.append(float(x))
    # (none within .42 um of where the virus lands: it comes down on the skin between them)
    # (that lawn is thinner along a cut than a cell's own: two hundred hairs a cell stand some .37 um apart, so the gaps are filled up)
    rf = np.random.default_rng(29); x = -68.
    while x < 68:
        q = ix(np.array([[x, -.6]]))
        if abs(x) > .42 and KN[q][0] == 1 and wd[q][0] > .20 and all(abs(x - k) > .295 for k in keep): keep.append(float(x))
        x += .03 + .05 * rf.random()
    say("hairs' feet at the cut", len(keep)); base = []; root = Lines()
    for x in sorted(keep):
        cut_ = r.uniform(-1, 1); lean = .06 * r.normal(); base.append([x, lean, cut_, r.uniform(-.05, .05)]); k = LAB[ix(np.array([[x, -1.]]))][0]; l = r.uniform(1.6, 4.6) * (1 - .4 * abs(cut_)); y = np.linspace(-.50, -.5 - l, 24); m = cx[k]; sway = r.normal() * .10; p = np.stack([x + lean * .5 + (m - x) * .10 * smoothstep(0, 1, (-.5 - y) / 4.) + sway * smoothstep(0, 1.2, -.5 - y) + .05 * np.sin(y * 3.1 + x), y], 1); w_ = np.interp(-.5 - y, [0, .12, .5, l], [.062, .055, .036, .010])
        ok = np.array([wd[ix(np.array([a]))][0] > .16 for a in p]); m = len(p) if ok.all() else max(int(np.argmin(ok)), 4); root.add(p[:m], w_[:m])
        for a in p[2:m:2]: take([a], .05)
    taken[int((Y1 - 0) / h):int((Y1 + .72) / h)] = True
    # the sorting stacks, over the kernel: five or six curved bags on one another
    golgi = Lines(); gown = []; bags = Lines(); bown = []
    for i in [k for k in range(1, n + 1) if kind[k] in (1, 2, 4)]:
        mine = [k for k, o in enumerate(nown) if o == i]; ytop = max((nuc.P[k][:, 1].max() for k in mine), default=-22.); got = 0
        for turn in range(900):
            if got >= (2 if kind[i] == 1 else 1): break
            x = cx[i] + r.normal() * 1.8; y = ytop + r.uniform(1.0, 5.2); half = r.uniform(.62, .95) * (1 if turn < 500 else .7); a = r.normal() * .5; bend = r.uniform(.5, 1.0) * r.choice([-1, 1]); m = int(r.integers(5, 7)); sp = .105; t = np.linspace(-1, 1, 11); u = np.stack([np.cos(a), np.sin(a)]); v = np.stack([-np.sin(a), np.cos(a)])
            allp = np.concatenate([np.array([x, y]) + np.outer(half * t, u) + np.outer(bend * .42 * (t * t - .4) + (j - m / 2) * sp, v) for j in (-1, m / 2, m + 1)]); q = ix(allp)
            if y > -1.6 or taken[q].any() or len(set(LAB[q].tolist())) != 1 or LAB[q][0] != i: continue
            for j in range(m):
                s = half * (1 - .10 * abs(j - m / 2) + .10 * r.normal()); tt = np.linspace(-1, 1, 17); p = np.array([x, y]) + np.outer(s * tt + .06 * r.normal(), u) + np.outer(bend * .42 * (tt * tt - .4) + (j - m / 2) * sp + .010 * np.sin(5 * tt + j), v); golgi.add(p, .024 + .024 * np.abs(tt) ** 6 + .004 * r.random()); gown.append(j / (m - 1)); take(p, .07)
            for _ in range(26):
                e = r.choice([-1, 1]) * r.uniform(.75, 1.45) * half; p = np.array([[x, y]]) + e * u + r.normal() * .34 * v; rad = r.uniform(.028, .055)
                if room(p, rad, .02)[0]: bags.add(p, rad); bown.append(0); take(p, rad + .01)
            got += 1
    # the power plants: most of them in a band right under the hairs' feet, close, along the cell; fewer down to the kernel and under it
    mito = Lines(); hero = lab[int((Y1 + 4) / R0), int((1.2 - X0) / R0)]; many = 0
    extra = {}
    for turn in range(230000):
        band = turn < 190000; x = r.uniform(X0 + 2, X1 - 2); y = -(.95 + 5.6 * r.beta(1.0, 2.3)) if band else -r.uniform(5, 47); q = ix(np.array([[x, y]])); k = LAB[q][0]
        if taken[q][0] or k == 0: continue
        if kind[k] != 1 and r.random() > (.05 if kind[k] == 2 else .16): continue
        if not band:   # (some at its sides and under it, in loose groups)
            if extra.get(k, 0) >= (16 if kind[k] == 1 else 7) or no(np.array([[x / 1.6, y / 2.4, 4.]]))[0] < .12: continue
        big = 1 - .60 * turn / 190000 if band else r.uniform(.5, .9); L = r.uniform(.5, 2.3) * big; rad = r.uniform(.125, .185) * (.8 + .2 * big); a = axis(x, y) + r.normal() * (.22 if band else .55); m = 6; t = np.linspace(-.5, .5, m); b = r.normal() * .35; p = np.array([x, y]) + L * np.stack([t * np.cos(a) - b * (t * t - .08) * np.sin(a), t * np.sin(a) + b * (t * t - .08) * np.cos(a)], 1)
        if p[:, 1].max() > -.86: continue
        ok, s = room(p, rad)
        if ok: mito.add(p, rad * (1 + .08 * np.sin(t * 9 + x))); take(s, rad + .005); extra[k] = extra.get(k, 0) + (not band)
    # bags for breaking down, dark; others that carry, pale
    for turn in range(16000):
        x = r.uniform(X0 + 2, X1 - 2); y = -r.uniform(1., 48); q = ix(np.array([[x, y]])); k = LAB[q][0]
        if taken[q][0] or k == 0 or r.random() > .5: continue
        dark = r.random() < .16; rad = r.uniform(.12, .27) if dark else r.uniform(.03, .075); p = np.array([[x, y]])
        if room(p, rad, .03)[0]: bags.add(p, rad); bown.append(1 + (r.random() < .35) if dark else 0); take(p, rad + .02)
    # rails, from under the feet down along the cell
    rail = Lines()
    for i in [k for k in range(1, n + 1) if kind[k] == 1]:
        for _ in range(11):
            x = cx[i] + r.uniform(-2.6, 2.6); y = -.75; p = []; side = r.normal() * .1
            for _ in range(600):
                q = ix(np.array([[x, y]])); 
                if LAB[q][0] != i or wd[q][0] < .13 or y < -47: break
                a = axis(x, y); a = a if np.sin(a) < 0 else a + np.pi; push = .5 * np.sign(np.cos(a)) * 0; p.append((x, y)); x += .1 * np.cos(a) + .012 * np.sin(y * .9 + 7 * side); y += .1 * np.sin(a)
                if isn[ix(np.array([[x, y]]))][0]: break
            if len(p) > 25: p = np.array(p); p = np.stack([ndimage.gaussian_filter1d(p[:, c], 6) for c in range(2)], 1); rail.add(p[::3], .0125)
    say('power plants', len(mito.P), 'in ours', sum(LAB[ix(p.mean(0)[None])][0] == hero for p in mito.P), 'stacks', len(golgi.P), 'bags', len(bags.P), 'rails', len(rail.P)); out = dict(kind=kind, own=np.array(own), nown=np.array(nown), gown=np.array(gown), bown=np.array(bown), base=np.array(base), cx=cx, lab=lab.astype(np.uint16), plum=plum.astype(np.float32), nu=nu.astype(np.float32))
    for k, l in (('walls', walls), ('nuc', nuc), ('root', root), ('golgi', golgi), ('mito', mito), ('bags', bags), ('rail', rail)): out.update({k + q: a for q, a in zip('npr', l.packed())})
    np.savez(f"{WORK}/cell{'w' if WIDE else ''}.npz", **out)

# -------------------------------------------------------------------------------------- the paint --
@jit
def f3(i, j, k): 
    v = np.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return v - np.floor(v)
@par
def grains(X, Y, size, O):
    """grains side by side, `size` um each: how far from the nearest one's middle and from the next (shares of size), its two numbers, which way its middle lies"""
    for iy in nb.prange(X.shape[0]):
        for ix in range(X.shape[1]):
            u = X[iy, ix] / size; v = Y[iy, ix] / size; i0 = int(np.floor(u)); j0 = int(np.floor(v)); a = 9.; b = 9.; h1 = h2 = dx = dy = 0.
            for i in range(i0 - 2, i0 + 3):
                for j in range(j0 - 2, j0 + 3):
                    px = i + .15 + .7 * f3(i, j, 1); py = j + .15 + .7 * f3(i, j, 2); d = np.sqrt((u - px) ** 2 + (v - py) ** 2)
                    if d < a: b = a; a = d; h1 = f3(i, j, 3); h2 = f3(i, j, 4); dx = u - px; dy = v - py
                    elif d < b: b = d
            O[iy, ix, 0] = a; O[iy, ix, 1] = b; O[iy, ix, 2] = h1; O[iy, ix, 3] = h2; O[iy, ix, 4] = dx; O[iy, ix, 5] = dy
def grain(X, Y, size): O = np.zeros(X.shape + (6,)); grains(X, Y, size, O); return O
A_ = lambda *c: np.array(c, float)
# (linear light; the palette of the cut they lie in: rose cells, wine kernels, slime of cream; the power plants terracotta and apricot, the sorting stacks pale gold)
SAP, SAP2, SKIN_, GAP = A_(.60, .255, .215), A_(.44, .150, .135), A_(.26, .070, .085), A_(.80, .52, .44)
MITO, MITO2, CRIS, MRIM = A_(.43, .128, .062), A_(.31, .078, .044), A_(.82, .50, .33), A_(.23, .052, .042)
ERL, ERM, RIBO = A_(.66, .345, .345), A_(.33, .095, .150), A_(.235, .070, .165)
GOL, GOLM = A_(.86, .585, .300), A_(.48, .215, .085)
CHRO, EUCH, NOLUS, ENV = A_(.135, .042, .100), A_(.375, .172, .245), A_(.070, .016, .056), A_(.15, .040, .105)
BB, BB2, ROOTA, ROOTB = A_(.165, .040, .095), A_(.60, .300, .270), A_(.80, .515, .385), A_(.40, .150, .125)
LYSO, LYSO2, CREAM, MUC, MUC2 = A_(.200, .042, .055), A_(.40, .120, .080), A_(.86, .66, .50), A_(.70, .43, .31), A_(.47, .225, .155)
def paint(k, n=None):
    """one plate: colour with its light (c), how it faces (n), its heights (h), how wet (g), how far the open lies in it (a)"""
    w, cx, cy = C.PLATE[k] if k < 8 else FINE[k]; n = n or C.N0; um = w / n; ox, oy = cx - w / 2, cy + w / 2; X, Y = np.meshgrid(ox + (np.arange(n) + .5) * um, oy - (np.arange(n) + .5) * um); S = np.load(f"{WORK}/cell{'w' if WIDE else ''}.npz"); L = {q: unpacked(S[q + 'n'], S[q + 'p'], S[q + 'r']) for q in ('walls', 'nuc', 'root', 'golgi', 'mito', 'bags', 'rail')}
    e = .5 * um; T = lambda d, a=0.: smoothstep(a + e, a - e, d); P = np.stack([X, Y, 0 * X], -1); no, no2 = Noise(5), Noise(8); fade = lambda size: float(np.clip(size / um / 1.6 - .35, 0, 1))   # (how much of a thing so large a pixel can tell)
    rough = lambda a, o=1: ndimage.map_coordinates(a.astype(float), [(Y1 - Y) / R0 - .5, (X - X0) / R0 - .5], order=o, mode='nearest'); reach = max(.5, 6 * um); on = lambda q, r=reach: L[q].on(ox, oy, um, n, r)
    lab = rough(S['lab'], 0).astype(int); kind = S['kind'][lab]; hairy = kind == 1; dw, sw, _ = on('walls', max(reach, 1.2)); dn, sn, wn = on('nuc', max(reach, 2.2)); nu_ = rough(S['nu']); inn = nu_ > .12; dn = np.where(inn, -dn, dn); dn = np.where(np.abs(dn) > 5, np.where(inn, -3, 9.), dn); lift = np.zeros((n, n)); gloss = np.full((n, n), .55); depth = -Y
    # ---- the sap: a little uneven, full of the smallest things; darker towards the foot
    slow = .6 * no(P / 3.1) + .4 * no(P / 1.1 + 4); fine = .55 * n_(no, P, .32) * fade(.32) + .45 * n_(no2, P, .11) * fade(.11); own = f3_(lab)[..., None]; alb = mixc(SAP2, SAP, .56 + .34 * slow + .38 * fine) * (.74 + .36 * own) * np.where(hairy, 1., np.where(kind == 3, .80, .93))[..., None]; alb = alb * mixc(np.ones(3), A_(.86, .84, .92), smoothstep(8, 30, depth)); lift += .020 * fine + .02 * slow
    web = smoothstep(.62, .30, depth) * hairy   # (right under the skin a felt of threads, clear of all else)
    # ---- threads: fine ones everywhere, a felt of them under the skin, bundles that run down along the cell from its rivets
    if um < .06:
        for sz, sq, share in ((.055, 7., .5), (.023, 9., .45)):
            f_ = fade(sz)
            if f_ <= 0: continue
            q = np.stack([X / sz + 5 * no(P / .6), Y / sz + 5 * no2(P / .6)], -1); a = 6.283 * no2(P / .8 + 3); z = np.stack([(q[..., 0] * np.cos(a * .12) + q[..., 1] * np.sin(a * .12)) / sq, (q[..., 1] * np.cos(a * .12) - q[..., 0] * np.sin(a * .12)), 0 * X + sz * 900], -1); t = np.exp(-(no(z) / .13) ** 2); t2 = np.exp(-(no2(z * A_(1.8, .55, 1)) / .12) ** 2); g = np.clip(t * (.35 + web) + t2 * (.25 + .8 * web), 0, 1) * share * f_; alb = mixc(alb, mixc(GAP * .92, A_(.86, .57, .40), fade(.012)), g * (.62 + .2 * fade(.012))); lift += g * sz * .32
    # ---- ribosomes: singles and strings of them
    if um < .02:
        g = grain(X + .010 * no(P / .05), Y + .010 * no2(P / .05), .046); hit = (g[..., 2] < .10 + 1.5 * np.clip(no(P / .42) + .5 * no2(P / .14), 0, .6)) & (depth > .07); r_ = g[..., 0] * .046 - .0125 * (.9 + .2 * g[..., 3]); m = T(r_) * hit * fade(.03); s_ = np.clip(1 + r_ / .0125, 0, 1); alb = mixc(alb, RIBO * (1.0 + .35 * (g[..., 3] - .5))[..., None], m * .92); lift += m * .011 * np.sqrt(np.clip(1 - s_ ** 2, 0, 1))
    # ---- the folded net of the cell: flat bags side by side, along the kernel and along the cell, studded outside
    dn2 = ndimage.gaussian_filter(np.where(inn, np.abs(dn), np.minimum(np.abs(dn), 9)), 2) if um > .1 else np.abs(dn); far = rough(ndimage.gaussian_filter(ndimage.distance_transform_edt(S['nu'] < .12) * R0, 2.)); B = np.where(far < 1.8, np.where(np.abs(dn) < 5, np.abs(dn), far), far) + .16 * no(P / .9 + 11) + .05 * no2(P / .3); sp = .185; u = B / sp; line = np.abs(u - np.floor(u) - .5) * sp; row = np.floor(u); z = np.stack([X / 1.15 + 7.3 * row, Y / 1.5 + 3.1 * row, 0 * X + row * .37], -1); some = no(z); here = smoothstep(.02, .16, some + .24 * smoothstep(2.6, .6, far) - .10 * smoothstep(5., 1., depth) - .7 * smoothstep(1.4, .7, depth) - .05) * ~inn * (dw > .10) * (kind != 0) * np.where(kind == 2, .6, 1.); half = .030 * np.clip(here * 1.3, .25, 1)
    er = T(line, half) * smoothstep(.3, .7, here); erm = T(np.abs(line - half), .009) * smoothstep(.3, .7, here); k_ = fade(.10); alb = mixc(alb, ERL, er * .85 * max(k_, .35)); alb = mixc(alb, ERM, erm * .9 * fade(.030)); lift += er * .012 - erm * .004
    if um < .03: along_ = np.where(np.abs(u - row - .5) > 0, X * .7 + Y * .75, 0) / .034; dot = np.hypot((along_ - np.floor(along_) - .5) * .034, line - half - .016); m = T(dot, .0115) * smoothstep(.35, .7, here) * fade(.026); alb = mixc(alb, RIBO, m); lift += m * .010
    # ---- rails
    d, o, _ = on('rail'); m = T(d) * (depth > .75); 
    if um < .10: pf = .5 + .5 * np.sin(o[..., 0] * 2 * np.pi / .008 * 1. + o[..., 1] * 500) * fade(.006); alb = mixc(alb, mixc(A_(.70, .40, .33), A_(.84, .58, .44), pf), m * .8 * min(1, .030 / um)); lift += m * .012 * np.sqrt(np.clip(1 - (o[..., 1] / .0125) ** 2, 0, 1))
    # ---- bags: pale ones with a rim, dark ones for breaking down
    d, o, wb = on('bags'); kb = np.where(wb >= 0, S['bown'][np.maximum(wb, 0)], 0); rb = L['bags'].r; rb = np.array([q[0] for q in rb])[np.maximum(wb, 0)]; m = T(d); lum = np.where((kb == 0)[..., None], CREAM * .92, np.where((kb == 1)[..., None], mixc(LYSO, LYSO2, .5 + .9 * no(P / .05)), mixc(LYSO2, CREAM, smoothstep(.30, .16, grain(X, Y, .085)[..., 0]) * .8 if um < .05 else 0 * X + .4))); alb = mixc(alb, lum, m); alb = mixc(alb, np.where((kb == 0)[..., None], GOLM, LYSO * .7), T(np.abs(d + .006), max(.006, .5 * um)) * m * fade(.02) * .9 + 0 * m); s_ = np.clip(1 + d / rb, 0, 1); lift += m * np.where(kb == 0, -.35, .22) * rb * np.sqrt(np.clip(1 - s_ ** 2, 0, 1)); gloss = np.where(m > .5, .7, gloss)
    # ---- the power plants, cut open: a smooth outer skin, inside it plates that reach in from both sides
    d, o, wm = on('mito'); s, t = o[..., 0], o[..., 1]; lab_ = np.maximum(wm, 0); r_ = np.array([q[0] for q in L['mito'].r])[lab_]; h1 = f3_(lab_ + 7); s = s + .02 * no(P / .12 + 5) + t * (h1 - .5) * .7; pc = .060 + .020 * h1; end_ = np.minimum(o[..., 0], o[..., 2] - o[..., 0]) + .55 * r_; kk = np.floor(s / pc); fr = np.abs(s / pc - kk - .5) * pc; h2 = f3v(lab_, kk); side = np.where(h2 > .5, 1., -1.); long_ = (.95 + .85 * f3v(lab_ + 3, kk)) * r_; at = r_ + side * t; tip = at - long_; cw = .0125; dc = np.where(tip > 0, np.hypot(tip, fr), fr) - cw; dc = np.where(end_ < .55 * r_ * (1.0 + 0 * end_) , np.maximum(dc, .55 * r_ - end_ + .001), dc); ins = T(d, -.030); m = T(d)
    mat = mixc(MITO2, MITO, .5 + .5 * no(P / .07) * fade(.07) + .5 * (h1 - .5)) * (.9 + .25 * h1)[..., None]; cr = T(dc) * ins * fade(.05); mb = mixc(mat, CRIS, cr); mb = mixc(mb, CRIS * .55, T(np.abs(dc), .0035) * ins * fade(.008) * .6); coarse = 1 - fade(.05); mb = mixc(mb, CRIS * .75, coarse * .20 * ins); mb = mixc(mb, CRIS * .9, T(np.abs(d + .016), .0055) * fade(.012)); mb = mixc(mb, MRIM, np.clip(T(np.abs(d + .0045), max(.0045, .55 * um)) + T(np.abs(d + .0265), .0040) * fade(.012), 0, 1) * .9)
    alb = mixc(alb, mb, m); s_ = np.clip(1 + d / r_, 0, 1); lift = np.where(m > .02, lift * (1 - m) + m * (.055 * np.sqrt(np.clip(1 - s_ ** 3, 0, 1)) + .012 * cr), lift); lift -= .018 * T(d, .035) * (1 - m); gloss = np.where(m > .5, .68, gloss)
    # ---- the sorting stacks
    d, o, wg = on('golgi'); m = T(d); lev = S['gown'][np.maximum(wg, 0)] if len(S['gown']) else 0 * X; alb = mixc(alb, mixc(GOL, A_(.92, .70, .50), lev), m); alb = mixc(alb, GOLM, T(np.abs(d + .005), max(.0055, .5 * um)) * fade(.03) * .95); lift = np.where(m > .02, lift + m * .022, lift); gloss = np.where(m > .5, .72, gloss)
    # ---- the hairs' roots: striped cords down among the power plants; and their barrels, nine staves about a hollow, a foot on the side of the stroke
    d, o, _ = on('root'); m = T(d) * (depth > .44); st = .5 + .5 * np.sin(o[..., 0] * 2 * np.pi / .068); st = smoothstep(.25, .75, st) * fade(.03) + .62 * (1 - fade(.03)); alb = mixc(alb, mixc(ROOTB, ROOTA, st), m * .95 * min(1, .10 / um)); lift += m * (.045 + .006 * st)
    if um < .06 and len(S['base']):
        for x0, lean, c_, dy in S['base']:
            if abs(x0 - cx) > w / 2 + .3: continue
            xx = X - x0 - lean * (depth - .05); u = np.clip((depth - .03) / .50, -1, 2); half_ = .100 * np.sqrt(max(1 - .45 * c_ * c_, .3)); body = np.maximum(np.abs(xx) - half_, np.maximum(-(depth - .012), depth - .53 - dy)); ph = np.clip(xx / half_, -1, 1); m = T(body)
            if abs(c_) > .55: stave = smoothstep(.30, .75, np.abs(np.sin(np.arcsin(ph) * 4.5 + c_)))
            else: stave = np.where(np.abs(ph) > .62, smoothstep(.62, .70, np.abs(ph)) * (1 - .55 * T(np.abs(np.abs(ph) - .82) * half_, .004) * fade(.008)), .10 + .55 * T(np.abs(((depth - .34) / .045) % 1 - .5) * .045, .006) * (depth > .33) * (depth < .5) * fade(.012) + .25 * T(np.abs(xx), .012) * (depth < .16))
            alb = mixc(alb, mixc(BB2, BB, stave), m); lift = np.where(m > .02, lift * (1 - m) + m * (.060 * np.sqrt(np.clip(1 - ph ** 2, 0, 1)) * (1 if abs(c_) > .55 else .35) + .035 * stave), lift)
            fx, fy = xx - half_, depth - .24; foot_ = np.maximum(np.maximum(-fx, np.abs(fy) - .055 * (1 - fx / .115)), fx - .115); m = T(foot_, .004); alb = mixc(alb, mixc(BB, ROOTA, .35 + .3 * np.sin(fx * 260) * fade(.012)), m * .95); lift += m * .03
            for s_ in (-1, 1): a = np.abs(xx - s_ * (half_ + .055 * np.clip(1 - (depth - .01) / .10, 0, 1.2))) ; m = T(a, .008) * (depth < .11) * (depth > .004); alb = mixc(alb, BB * 1.5, m * .8); lift += m * .01
    # ---- the kernel: a skin of two sheets with gates in it, thick dark yarn along it and in clumps, pale between, the dark round body where ribosomes are made
    mid = np.array([p.mean(0) for p in L['nuc'].P]); idn = np.where(np.hypot((X - NUC[0]) / NUC[2], (Y - NUC[1]) / NUC[3]) < .99, int(np.argmin(np.hypot(*(mid - np.array(NUC[:2])).T))), np.maximum(wn, 0)); hid = f3_(idn + 21); m = T(dn); rim_ = np.exp(np.minimum(dn, 0) / .16) * (dn < 0); clump = .40 * no(P / .85 + 9) + .46 * no(P / .36 + 2) + .24 * no2(P / .17) * fade(.17); dk = np.clip(smoothstep(-.08, .34, clump + .62 * np.clip(rim_, 0, 1) - .02), 0, 1) * .86 + .10; yarn = .5 + .5 * no(P / .035) * fade(.035) + .4 * no2(P / .085) * fade(.085); body = mixc(EUCH, CHRO * (.8 + .7 * yarn)[..., None], dk * .88); body = body * (.86 + .28 * yarn)[..., None]
    a_ = 6.283 * hid; q = np.hypot((X - mid[idn, 0] - .55 * np.cos(a_)) / .92, Y - mid[idn, 1] - .85 * np.sin(a_)); rn = np.where(idn == int(np.argmin(np.hypot(*(mid - np.array(NUC[:2])).T))), .98, .52 + .2 * hid); nl = smoothstep(rn + .10, rn - .06, q + .14 * no(P / .33)); body = mixc(body, NOLUS * (1 + .9 * smoothstep(.1, .5, no(P / .26 + 3)))[..., None], nl * .95); body = mixc(body, CHRO, smoothstep(.22, .04, np.abs(q - rn - .12)) * (1 - nl) * .55)
    gate = np.abs((sn[..., 0] / .42) - np.floor(sn[..., 0] / .42) - .5) * .42 < .048; sk = np.where(gate & (um < .03), 0, 1); alb = mixc(alb, body, m); lift = np.where(m > .02, lift * (1 - m) + m * (.10 * np.clip(-dn / .5, 0, 1) ** .5 + .05 * dk + .10 * nl + .016 * yarn), lift)
    for a, b in ((.0, .0075), (.036, .0075)): m = T(np.abs(dn - a), max(b, .55 * um)) * sk * (1 if um < .03 or a == 0 else 0); alb = mixc(alb, ENV, m * .92); lift += m * .008
    alb = mixc(alb, CREAM * .8, T(np.abs(dn - .018), .009) * sk * fade(.018) * .8); alb = mixc(alb, BB, T(np.abs(dn - .018), .030) * (gate & (um < .03)) * .85); gloss = np.where(dn < 0, .62, gloss)
    # ---- slime cells: great pale drops pressed against each other
    pl = rough(S['plum']); 
    if (pl > 0).any():
        q = np.stack([X + .22 * no(P / 1.3), Y + .22 * no2(P / 1.3)]); g = grain(q[0], q[1] * .82, 1.02); g2 = grain(q[0] + 9, q[1] * .9, .52); small = smoothstep(.55, .75, g[..., 3]); edge_ = (g[..., 1] - g[..., 0]) * .5 * .95; edge_ = edge_ * (1 - small) + np.minimum((g2[..., 1] - g2[..., 0]) * .25, edge_ + .05) * small; tone = g[..., 2] * (1 - small) + g2[..., 2] * small; m = smoothstep(0, .12, pl) * (dw > .09); drop = mixc(MUC2 * 1.35, mixc(MUC, A_(.78, .54, .40), tone), smoothstep(-.02, .12 + e, edge_) * (.55 + .45 * smoothstep(.10, .5, f3_(np.floor(tone * 997)))[...]))
        drop = drop * (.92 + .20 * no(P / 1.4 + 7) + .10 * no2(P / .06) * fade(.06))[..., None]; alb = mixc(alb, drop, m); lift = np.where(m > .02, lift * (1 - m) + m * .10 * np.sqrt(np.clip(edge_ / .3, 0, 1)), lift); gloss = np.where(m > .5, .85, gloss)
    # ---- the borders: two skins with a gap, tight at the top, riveted further down; a finer sap along them
    wa = np.abs(dw) + 9 * (pl > .05); wt = max(.0085, .62 * um); alb = mixc(alb, alb * A_(.80, .74, .78), smoothstep(.22, .02, wa) * .7); m = T(wa, wt); belt = smoothstep(.75, .55, depth) * smoothstep(.02, .06, depth); riv = smoothstep(.55, .80, np.sin(Y * 2 * np.pi / 1.55 + 5 * no(P / 7.))) * (depth > .8); alb = mixc(alb, BB, np.clip(T(wa, .035 + .4 * um) * belt * .85 + T(wa, .030 + .3 * um) * riv * .8, 0, 1)); alb = mixc(alb, SKIN_, m * .95); lift = lift - T(wa, .020 + um) * .05; alb = mixc(alb, GAP * .95, T(wa, .22 * um) * (um > .03) * .0)
    if um < .012: two = T(np.abs(wa - .0002), .0012); alb = mixc(alb, GAP, two * .5)
    # ---- the skin itself, at the top
    if um < .05: m = T(np.abs(depth - .004), .0045 + .3 * um); alb = mixc(alb, SKIN_ * 1.3, m * .8)
    # ---- from close to: the sap is packed with proteins
    if um < .0045:
        f_ = fade(.0085);
        for sz, sh, seed in ((.0125, .55, 0), (.0072, .60, 40), (.0043, .5, 80)):
            g = grain(X + seed + .3 * sz * no(P / (1.3 * sz)), Y + .3 * sz * no2(P / (1.3 * sz)), sz); lump = np.clip(1 - (g[..., 0] / .50) ** 2, 0, 1); on_ = (g[..., 2] < sh) * fade(sz); hue = np.array([[.62, .245, .205], [.52, .215, .235], [.72, .43, .31], [.43, .150, .180], [.66, .33, .30]])[np.minimum((g[..., 3] * 5).astype(int), 4)]; ok = on_ * (lump > .12) * (dn > .05) * (d_out(wm, L, ox, oy, um, n, on) > 0); alb = mixc(alb, hue * (.62 + .50 * np.sqrt(lump))[..., None], ok * .80); lift += ok * sz * .13 * np.sqrt(lump)
    return light(k, n, um, w, X, Y, P, alb, lift, gloss)
_dm = {}
def d_out(wm, L, ox, oy, um, n, on):
    key = (ox, oy, um)
    if key not in _dm: _dm.clear(); _dm[key] = np.minimum(on('mito')[0], np.minimum(on('golgi')[0], on('bags')[0]))
    return _dm[key]
n_ = lambda no, P, s: no(P / s)
def f3_(i): v = np.sin(np.asarray(i) * 91.7 + 3.1) * 43758.5453; return v - np.floor(v)
def f3v(i, j): v = np.sin(np.asarray(i) * 91.7 + np.asarray(j) * 47.3 + 1.7) * 43758.5453; return v - np.floor(v)
def light(k, n, um, w, X, Y, P, alb, lift, gloss):
    """how it stands, and the light on it: as ns_cut.py's paint has it, in the cell's own measure"""
    H = ndimage.gaussian_filter(lift, .6 if um > .002 else 1.0); s = 1000.; ex = float(np.interp(np.log10(um), [-3.3, -2.9, -2.5, -2.1], [.30, .42, .85, 1.5]));   # (the closer, the flatter: at its true steepness the finest would stand like a wall)
    P2 = np.stack([X * s, Y * s, H * s * ex], -1); u_ = um * s; gx, gy = np.gradient(H * s * ex, u_, axis=1), -np.gradient(H * s * ex, u_, axis=0); N2 = norm(np.stack([-gx, -gy, np.ones_like(gx)], -1)); ao = np.zeros((n, n)); sky(P2, N2, w * s / 40., ao); near = np.zeros((n, n)); sky(P2, N2, max(5 * u_, 40.), near); ao = np.clip(ao, .05, 1) * np.clip(.35 + .65 * near, 0, 1); sun = np.zeros((n, n)); lamp(H * s * ex, KEY, u_, .30, sun)
    nk = np.clip((N2 @ KEY + .25) / 1.25, 0, 1) * sun; nr = np.clip(N2 @ RIM, 0, 1) * ao; up = .5 + .5 * N2[..., 1]; E = nk[..., None] * np.array([1.95, 1.76, 1.60]) + (ao * up)[..., None] * np.array([.44, .38, .37]) + nr[..., None] * np.array([.40, .36, .38]) + ((1 - ao) * .07)[..., None] * np.array([1., .2, .14])
    E = .72 * E + .28 * np.stack([ndimage.gaussian_filter(E[..., c], 2.5) for c in range(3)], -1); c = np.clip(alb * E, 0, 4)
    return dict(c=c, n=N2, h=H, g=gloss, a=ao, m=Y < 0, d=np.where(Y > 0, Y, -99.))
def keep(k):
    q = paint(k)
    if k == 7:   # (the cells over the loose tissue of ns_cut.py's own plate)
        z = C.got(7, 'plate'); X = (np.arange(C.N0) + .5) / C.N0 * C.PLATE[7][0]; y = C.PLATE[7][2] + C.PLATE[7][0] / 2 - X; m = (smoothstep(-49.9, -49.0, y) * (y < .2))[:, None] * np.ones(C.N0); q = {a: (z[a] if a in 'md' else mixc(z[a], b, m) if b.ndim == 3 else z[a] * (1 - m) + b * m) for a, b in q.items()}
        np.savez(f'{WORK}/plate7c.npz', **{a: (b if b.dtype == bool else b.astype(np.float32)) for a, b in q.items()}); say('painted 7, its cells'); return
    if k == 6: return over(6, {a: b for a, b in q.items() if a not in 'md'})
    np.savez(f'{WORK}/plate{k}.npz', **{a: (b if b.dtype == bool else b.astype(np.float32)) for a, b in q.items()}); say('painted', k, 'mean', q['c'][q['m']].mean(0).round(3), 'lift', q['h'].min().round(3), q['h'].max().round(3))
def over(k, q):
    """the cells over ns_cut.py's own plate, but for where a gland's duct comes up between them"""
    z = C.got(k, 'plate'); n = C.N0; w, cx, cy = C.PLATE[k]; c = (np.arange(n) + .5) / n * w; X, Y = np.meshgrid(cx - w / 2 + c, cy + w / 2 - c); P = np.stack([X, Y, 0 * X], -1); O = np.zeros((n, n, 8)); C.about_(C.F_, C.SC_, P, O); m = smoothstep(-49.9, -49.0, Y) * (Y < .2) * smoothstep(-15., -19., O[..., 3])
    q = {a: (z[a] if a in 'md' else mixc(z[a], q[a], m) if z[a].ndim == 3 else z[a] * (1 - m) + q[a] * m) for a in z}; np.savez(f'{WORK}/plate{k}c.npz', **{a: (b if b.dtype == bool else b.astype(np.float32)) for a, b in q.items()}); say('painted', k, 'its cells')
def again():
    """the plate of 800 um: the same cells once more, as that story's repeat every 256 um"""
    z = C.got(6, 'cells'); n = C.N0; w, cx, cy = C.PLATE[5]; W, _, CY = C.PLATE[6]; c = (np.arange(n) + .5) / n * w; X, Y = np.meshgrid(cx - w / 2 + c, cy + w / 2 - c); at = [((CY + W / 2 - np.clip(Y, -60, -.2)) / W) * n - .5, (((X + 156) % 256 - 156 + W / 2) / W) * n - .5]; s = .45 * w / W; f = lambda a: ndimage.map_coordinates(ndimage.gaussian_filter(a.astype(float), s), at, order=1, mode='nearest')
    over(5, {a: (np.stack([f(z[a][..., i]) for i in range(3)], -1) if z[a].ndim == 3 else f(z[a])) for a in z if a not in 'md'})
def sheet(ks, px=1024):
    for k in ks: q = np.load(f'{WORK}/plate{k}{"c" if k in (5, 6, 7) else ""}.npz'); Image.fromarray((np.clip(film_(q['c'] * q['m'][..., None]), 0, 1) * 255).astype(np.uint8)).save(f'{WORK}/cell{k}.png')

if __name__ == '__main__' and len(sys.argv) > 1:
    a, ks = sys.argv[1], [int(q) for q in sys.argv[2:] if q.isdigit()]
    if a == 'scene': scene()
    if a == 'all': scene()
    if a in ('paint', 'all'): [keep(k) for k in ks or [7, *FINE]]; sheet(ks or [7, *FINE])
    if a == 'wide': WIDE = True; X0, X1, ROOM = -166., 166., .1; scene(); keep(6); again(); sheet([5, 6])
    if a == 'sheet': sheet(ks or FINE)
