"""The lining of the nose broken open: its cells as standing columns, each with its own rounded front, its own top and its own place before or behind the plane of the break, and what lies in them; the wavy skin they stand
on and the loose tissue of ropes under it (plates 5 to 13 of data/ns_cut.bin; ns_cut.py makes the rest and packs it). True heights: what the page draws as relief (sets/ns_cut.js) is what the light here falls on.
Follows scanning electron micrographs of broken airway lining (Wellcome Collection B0000713, B0000714, CC BY: looked at, not copied), sections in the light microscope and thin sections of ciliated cells; notes/ns_cut.md.
Illustrative; own numbers, nobody's picture.
  python ns_tissue.py layout            which cell stands where, kept in $NS_WORK (columns.npz);   paint <k ..>: those plates;   sheet <k ..>: a picture of each"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import ns_cut as C
from ns_cut import np, nb, ndimage, cKDTree, Image, Noise, norm, mixc, C_, lin, hs, ss, sky, lamp, film_, KEY, RIM, say, jit, par, WORK
from ns_lines import Lines, unpacked, grain, f3_, f3v
def smoothstep(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
FINE = {8: (50., 0., -19.), 9: (20., 0., -7.6), 10: (8., 0., -3.), 11: (3.2, 0., -1.2), 12: (1.3, 0., -.45), 13: (16., .6, -13.)}; NUC = (1.3, -17., 3.15, 4.14)   # (the middle cell's kernel: where, how large; the giver's own opens there)
WIDEST = 430.; KN = 29; KY = 2. - 2. * np.arange(KN); A_ = lambda *c: np.array(c, float); BASE3 = np.eye(3)   # (so far to both sides the columns go; each one's axis and half its width at these heights, um)
plate = lambda k: C.PLATE[k] if k < 8 else FINE[k]

# ------------------------------------------------------------------------------ which cell stands where --
GOBLET = [16.5, -15.1, 46.]
def layout():
    """tall ones that reach the top (kind 1 with hairs, 2 full of slime), small round ones at the foot (3), spindles between them (4)"""
    r = np.random.default_rng(23); X = []; R = []; info = []; g = lambda *p: np.interp(KY, [q[0] for q in p][::-1], [q[1] for q in p][::-1]); soft = lambda a, s=1.1: ndimage.gaussian_filter1d(a, s, mode='nearest')
    def tall(x, w, kind, mid=False):
        yn = NUC[1] if mid else -r.choice([r.uniform(11.5, 17), r.uniform(15, 25), r.uniform(23, 32)], p=[.25, .5, .25]); a, b = (NUC[2], NUC[3]) if mid else (r.uniform(1.75, 2.75), r.uniform(3.0, 5.4)); drift = r.normal() * 1.5
        if kind == 1: low = r.uniform(.7, 1.5); rad = g((2, w / 2), (0, w / 2), (yn + b + 2, max(w / 2 * r.uniform(.85, 1.), a + .4)), (yn, a + r.uniform(.45, .9)), (yn - b - 2.5, max(low, 1.1)), (min(yn - b - 9, -40), low), (-54, low * r.uniform(1., 1.7)))
        else: deep = r.uniform(17, 26); cup = r.uniform(4.0, 5.6); yn = -deep - r.uniform(3.6, 5.2); a, b = r.uniform(1.5, 2.1), r.uniform(1.9, 3.0); rad = g((2, cup * .60), (0, cup * .66), (-3.5, cup * .90), (-deep * .5, cup), (-deep * .85, cup * .72), (yn, a + .35), (yn - 5, .9), (-54, 1.0))
        ax = x + soft(np.r_[np.zeros(4), np.cumsum(r.normal(size=KN - 4) * .30)] + drift * smoothstep(-6, -44, KY), 1.6); X.append(ax if not mid else np.where(KY > -24, .7, .7 + (ax - x))); R.append(soft(rad, .8))
        k = len(info); cx = float(np.interp(-yn, -KY, X[-1])); info.append([kind, x, w, cx + (0 if mid else r.normal() * .25), yn, a, b, 0. if mid else r.normal() * .17, r.random(), r.random(), r.random(), r.random()]); return k
    right = [5.0]; left = [-3.7]; tall(.7, 8.7, 1, True); n_ = [0, 0]
    for s, e in ((1, right), (-1, left)):
        since = 1
        while abs(e[-1]) < WIDEST:
            near = abs(e[-1]) < 9; slime = not near and r.random() < (.10 + .20 * (since > 3) + .3 * (since > 5)); since = 0 if slime else since + 1; w = r.uniform(5.6, 7.6) if slime else r.uniform(4.6, 8.8); tall(e[-1] + s * w / 2, w, 2 if slime else 1); e.append(e[-1] + s * w)
    x = -WIDEST
    while x < WIDEST:   # (small ones at the foot, their upper end a dome)
        x += r.uniform(5.5, 12.5); h = r.uniform(9, 17); w = r.uniform(2.9, 4.4); t = (KY + 51.) / h; rad = np.where(t < 1, w * np.sqrt(np.clip(1 - np.clip(t, 0, 1) ** 2.2, 0, 1)) - .25, -.25 - 24. * (t - 1)); X.append(np.full(KN, x) + r.normal() * .06 * (KY + 50)); R.append(rad); b = min(h * .36, r.uniform(2.3, 3.8)); info.append([3, x, 2 * w, x + r.normal() * .4, -51 + h * .40, min(w * .66, r.uniform(1.8, 2.7)), b, r.normal() * .5, r.random(), r.random(), r.random(), r.random()])
    x = -WIDEST
    while x < WIDEST:   # (spindles, half way up)
        x += r.uniform(8, 21); yc = r.uniform(-36, -29); h = r.uniform(9, 14); w = r.uniform(2.2, 3.1); t = np.abs(KY - yc) / h; rad = np.where(t < 1, w * np.sqrt(np.clip(1 - np.clip(t, 0, 1) ** 2.2, 0, 1)), -24. * (t - 1)); lean = r.normal() * .10; X.append(x + lean * (KY - yc)); R.append(rad); info.append([4, x, 2 * w, x, yc, w * r.uniform(.68, .80), r.uniform(3.2, 5.2), -lean, r.random(), r.random(), r.random(), r.random()])
    X, R, info = np.array(X), np.array(R), np.array(info); o = np.argsort(info[:, 1], kind='stable'); mid = int(np.argmin(np.abs(info[:, 0] - 1) * 1e3 + np.abs(info[:, 1] - .7))); X, R, info = X[o], R[o], info[o]; mid = int(np.where(o == mid)[0][0]); n = len(X)
    # the cells full of slime: a wide bowl under a bulging top, a narrow stem, the kernel pressed flat at the bowl's foot. Where GOBLET names a place the tall cell nearest to it is one too (at 16.5 and -15.1 the cells behind the cut are: sets/ns_cut.js, NOSELAWN.FULL)
    for x in GOBLET: k = int(np.argmin(np.where((info[:, 0] == 1) & (np.arange(n) != mid), np.abs(info[:, 1] - x), 1e9))); info[k, 0] = 2; X[k] += (x - info[k, 1]) * smoothstep(-54, -30, KY); info[k, 1] = x
    for k in np.where(info[:, 0] == 2)[0]: q = r.uniform(.92, 1.10); deep = r.uniform(18.5, 23.5); R[k] = soft(g((2, 4.3 * q), (0, 4.6 * q), (-3.5, 5.9 * q), (-deep * .45, 7.0 * q), (-deep * .74, 5.6 * q), (-deep * .96, 3.3 * q), (-deep - 3.5, 2.4), (-deep - 8, 1.2), (-54, 1.1)), .7); info[k, 4] = -deep - 1.0; info[k, 5] = 2.5 * q; info[k, 6] = 1.25; info[k, 7] = r.normal() * .10; info[k, 3] = np.interp(deep + 1, -KY, X[k])
    o = np.argsort(info[:, 1], kind='stable'); X, R, info = X[o], R[o], info[o]; mid = int(np.where(o == mid)[0][0])
    # how far before or behind the break each front lies, how round it is, how high its top stands, how its kernel shows: 0 cut through, 1 whole, standing out, 2 under the cell's own skin
    z = r.uniform(-2.6, 1.5, n); amp = r.uniform(1.5, 3.4, n); top = r.uniform(-1.9, 1.5, n); near = np.abs(info[:, 1]) < 10; z[near] = r.uniform(-1.1, -.3, near.sum()); amp[near] = np.minimum(amp[near], 2.0); top[near] *= .3; low = info[:, 0] > 2; z[low] = r.uniform(-1.6, 1.3, low.sum()); z[mid] = 0; amp[mid] = .22; top[mid] = 0.; how = np.where(info[:, 9] < .50, 0, np.where(info[:, 9] < .80, 1, 2)); how[mid] = 1; full = info[:, 0] == 2; how[full] = 1; z[full] = .9; amp[full] = 3.2; top[full] = .9
    np.savez(f'{WORK}/columns.npz', X=X, R=R, info=info, z=z, amp=amp, top=top, how=how, mid=mid); say('columns', n, 'of each kind', np.bincount(info[:, 0].astype(int))[1:], 'the middle one', mid, info[mid].round(2))
@jit
def cubic(a, t):
    i = int(np.floor(t)); f = t - i; i0 = min(max(i - 1, 0), KN - 1); i1 = min(max(i, 0), KN - 1); i2 = min(max(i + 1, 0), KN - 1); i3 = min(max(i + 2, 0), KN - 1); p0, p1, p2, p3 = a[i0], a[i1], a[i2], a[i3]
    return p1 + .5 * f * (p2 - p0 + f * (2 * p0 - 5 * p1 + 4 * p2 - p3 + f * (3 * (p1 - p2) + p3 - p0)))
@par
def columns_(PX, PY, X, R, x0, I, O):
    """of each place: whose it is (I; at each height the columns share the line out by powers, so that one that ends does so in a point), and O: how far to the border with the next, where between its borders (-1 to 1), half its width there, the next one's number, how far along from its axis"""
    n = len(X)
    for iy in nb.prange(PX.shape[0]):
        a = np.empty(n); b = np.empty(n)
        for ix in range(PX.shape[1]):
            x = PX[iy, ix]; t = (2. - PY[iy, ix]) / 2.; lo = np.searchsorted(x0, x - 24.); hi = np.searchsorted(x0, x + 24.); m = 1e9; m2 = 1e9; w = -1; w2 = -1
            for i in range(lo, hi):
                a[i] = cubic(X[i], t); c = cubic(R[i], t); b[i] = c * abs(c); d = (x - a[i]) ** 2 - b[i]
                if d < m: m2 = m; w2 = w; m = d; w = i
                elif d < m2: m2 = d; w2 = i
            l = -1e9; q = 1e9
            for j in range(lo, hi):
                if j == w: continue
                c = a[w] - a[j]; g = (a[w] + a[j]) / 2 - (b[w] - b[j]) / (2 * c if abs(c) > .02 else .04 if c > 0 else -.04)
                if c > 0: l = max(l, g)
                else: q = min(q, g)
            h = max((q - l) / 2, .05); I[iy, ix] = w; O[iy, ix, 0] = max(min(x - l, q - x), 0.); O[iy, ix, 1] = min(max((x - (l + q) / 2) / h, -1.), 1.); O[iy, ix, 2] = h; O[iy, ix, 3] = w2; O[iy, ix, 4] = x - a[w]
S_ = {}
def got():
    if not S_: S_.update(np.load(f'{WORK}/columns.npz')); S_['tall'] = np.where(S_['info'][:, 0] < 3)[0]
    return S_
def tops(x):
    """the upper edge of the break: each tall cell's own dome, one full of slime bulging, a notch between two (um over the plane's y 0)"""
    S = got(); x = np.asarray(x, float); I = np.zeros((1, x.size), np.int64); O = np.zeros((1, x.size, 5)); columns_(x.reshape(1, -1), np.full((1, x.size), -.5), S['X'], S['R'], S['info'][:, 1].copy(), I, O); i = I[0]; u = O[0, :, 1]; h = O[0, :, 2]; k = S['info'][i, 0]; mid = i == S['mid']
    e = np.where(k == 2, (1.5 + 1.6 * S['info'][i, 8]) * np.sqrt(np.clip(1 - np.abs(u) ** 2.4, 0, 1)) - .5, -.44 * h * np.abs(u) ** 2.6 - .8 * np.abs(u) ** 10); e = np.where(mid, -.050 * h * np.abs(u) ** 2.4 - .9 * np.abs(u) ** 9, e + S['top'][i]); return e.reshape(x.shape) * (1 - smoothstep(340, 392, np.abs(x)))
def brow(n=2048):
    """the same edge as the page has it, for all that stands on it (sets/ns_cut.js, NOSELAWN.HILL): its height, a twentieth of a um a step, and whether the cell there bears hairs; n places from -WIDEST to WIDEST"""
    x = -WIDEST + (np.arange(n) + .5) * 2 * WIDEST / n; S = got(); I = np.zeros((1, n), np.int64); O = np.zeros((1, n, 5)); columns_(x.reshape(1, -1), np.full((1, n), -.5), S['X'], S['R'], S['info'][:, 1].copy(), I, O); return np.round(np.clip(tops(x) * 20, -127, 127)).astype(np.int8), (S['info'][I[0], 0] == 1).astype(np.int8)
wavy = Noise(61)
def foot(x): x = np.asarray(x, float); P = np.stack([x, 0 * x, 0 * x], -1); return -51.0 + 5.0 * wavy(P / 47.) + 2.2 * wavy(P / 15. + 5) + .7 * wavy(P / 5. + 9)   # (where the cells end and the skin they stand on begins)

# ------------------------------------------------------------------------------ what lies in the cells about ours --
X0, X1, Y0, Y1, H_ = -66., 66., -52., 1., .05
def things():
    """hairs' feet with their barrels and roots, power stations (bent, forked, of every length), sorting stacks, bags, rails: laid where there is room; each with how deep its middle lies under the break (z)"""
    S = got(); r = np.random.default_rng(17); nx, ny = int((X1 - X0) / H_), int((Y1 - Y0) / H_); xs = X0 + (np.arange(nx) + .5) * H_; ys = Y1 - (np.arange(ny) + .5) * H_; PX, PY = np.meshgrid(xs, ys); I = np.zeros((ny, nx), np.int64); O = np.zeros((ny, nx, 5)); columns_(PX, PY, S['X'], S['R'], S['info'][:, 1].copy(), I, O); wd = O[..., 0]; info = S['info']; mid = S['mid']
    def egg(i, x, y, more=0.): q = info[i]; c, s = np.cos(q[..., 7]), np.sin(q[..., 7]); u, v = x - q[..., 3], y - q[..., 4]; return np.hypot((u * c + v * s) / (q[..., 5] + more), (v * c - u * s) / (q[..., 6] + more))
    taken = (wd < .12) | (egg(I, PX, PY, .22) < 1) | (PY < foot(PX) + .3); taken |= (info[I, 0] == 2) & (PY > info[I, 4] + info[I, 6]); KN_ = info[I, 0]
    ix = lambda p: (np.clip(((Y1 - p[:, 1]) / H_).astype(int), 0, ny - 1), np.clip(((p[:, 0] - X0) / H_).astype(int), 0, nx - 1)); ring = np.array([(np.cos(a) * k, np.sin(a) * k) for a in np.arange(0, 6.28, .7) for k in (.55, 1.)] + [(0, 0)])
    def fine_(p): return np.r_[[p[0]], *[[p[i] + (p[i + 1] - p[i]) * t for t in np.linspace(0, 1, max(2, int(np.linalg.norm(p[i + 1] - p[i]) / .09)))[1:]] for i in range(len(p) - 1)]] if len(p) > 1 else p
    def room(p, rad, margin=.03): s = fine_(p); q = (s[:, None] + ring[None] * (rad + margin)).reshape(-1, 2); a = ix(q); return not taken[a].any() and (I[a] == I[a][0]).all(), s
    def take(s, rad):
        k = int(np.ceil(rad / H_)); y, x = np.mgrid[-k:k + 1, -k:k + 1]; m = x * x + y * y <= (rad / H_) ** 2; a, b = ix(s); taken[np.clip(a[:, None] + y[m], 0, ny - 1), np.clip(b[:, None] + x[m], 0, nx - 1)] = True
    axis = lambda i, y: np.arctan2(-2., np.interp(-(y - 1), -KY, S['X'][i]) - np.interp(-(y + 1), -KY, S['X'][i]))
    # feet: on every cell with hairs one some .33 um along the break, none within .42 um of where the virus lands
    feet = []; root = Lines(); x = X0 + 1
    while x < X1 - 1:
        q = ix(np.array([[x, -.6]])); i = I[q][0]
        if info[i, 0] == 1 and wd[q][0] > .24 and abs(x) > .42: feet.append(x); x += r.uniform(.29, .40)
        else: x += .04
    base = []
    for x in feet:
        cut_ = r.uniform(-1, 1); lean = .07 * r.normal(); base.append([x, lean, cut_, r.uniform(-.05, .05)]); i = I[ix(np.array([[x, -1.]]))][0]; l = r.uniform(1.1, 3.9) * (1 - .4 * abs(cut_)); y = np.linspace(-.50, -.5 - l, 20); sway = r.normal() * .16; mx = S['X'][i][1]; p = np.stack([x + lean * .5 + (mx - x) * .14 * smoothstep(0, 1, (-.5 - y) / 4.) + sway * smoothstep(0, 1.5, -.5 - y) + .05 * np.sin(y * 2.7 + 7 * x), y], 1); w_ = np.interp(-.5 - y, [0, .12, .5, l], [.055, .046, .030, .008]); ok = np.array([wd[ix(np.array([a]))][0] > .16 for a in p]); m = len(p) if ok.all() else max(int(np.argmin(ok)), 4); root.add(p[:m], w_[:m]); take(p[2:m], .05)
    taken[int((Y1 - 0) / H_):int((Y1 + .74) / H_)] = True
    # sorting stacks over the kernel
    golgi = Lines(); gown = []; bags = Lines(); bz = []; bown = []
    for i in [k for k in range(len(info)) if info[k, 0] in (1, 2, 4) and abs(info[k, 1]) < X1 - 4]:
        ytop = info[i, 4] + info[i, 6]; got_ = 0
        for turn in range(700):
            if got_ >= (2 if info[i, 0] == 1 else 1): break
            x = info[i, 3] + r.normal() * 1.7; y = ytop + r.uniform(.8, 5.) if info[i, 0] != 2 else info[i, 4] + r.uniform(-4, 4); half = r.uniform(.55, 1.05) * (1 if turn < 400 else .7); a = r.normal() * .6; bend = r.uniform(.4, 1.1) * r.choice([-1, 1]); m = int(r.integers(4, 7)); sp = .095; t = np.linspace(-1, 1, 11); u = np.array([np.cos(a), np.sin(a)]); v = np.array([-np.sin(a), np.cos(a)]); allp = np.concatenate([np.array([x, y]) + np.outer(half * t, u) + np.outer(bend * .42 * (t * t - .4) + (j - m / 2) * sp, v) for j in (-1, m / 2, m + 1)]); q = ix(allp)
            if y > -1.6 or taken[q].any() or (I[q] != i).any(): continue
            for j in range(m):
                s = half * (1 - .12 * abs(j - m / 2) + .16 * r.normal()); tt = np.linspace(-1, 1, 21); off = .12 * r.normal(); p = np.array([x, y]) + np.outer(s * tt + off, u) + np.outer(bend * .42 * (tt * tt - .4) + (j - m / 2) * sp + .016 * np.sin(4 * tt + 2 * j), v); golgi.add(p, .021 + .030 * np.abs(tt) ** 8 + .008 * r.random()); gown.append(j / (m - 1)); take(p, .07)
            for _ in range(30):
                e = r.choice([-1, 1]) * r.uniform(.8, 1.7) * half; p = np.array([[x, y]]) + e * u + r.normal() * .40 * v; rad = r.uniform(.026, .058)
                if room(p, rad, .02)[0]: bags.add(p, rad); bown.append(0); bz.append(r.uniform(-.6, .7) * rad); take(p, rad + .01)
            got_ += 1
    # the power stations: crowded under the hairs' feet, thinning towards the kernel, loose at its sides and under it. Each grows step by step from where there is room, bends as it goes, some fork
    mito = Lines(); mz = []; mk = []; many = {}
    for turn in range(230000):
        band = turn < 190000; x = r.uniform(X0 + 2, X1 - 2); y = -(.86 + 9.5 * r.beta(1.0, 1.7)) if band else -r.uniform(6, 48); q = ix(np.array([[x, y]])); i = I[q][0]; k = info[i, 0]
        if taken[q][0] or (k != 1 and r.random() > (.04 if k == 2 else .30)): continue
        if not band and many.get(i, 0) >= (24 if k == 1 else 10): continue
        rad = r.uniform(.10, .15) if r.random() < .35 else r.uniform(.14, .215); want = float(np.clip(r.lognormal(np.log(1.15), .75), .30, 5.2)) * (1 if turn < 40000 else .55); th = axis(i, y) + (r.normal() * .30 if r.random() < .72 else r.uniform(-1.5, 1.5)); th += np.pi * (r.random() < .5); bend = r.normal() * .55; p = [np.array([x, y])]; l = 0.
        while l < want:
            bend = .82 * bend + r.normal() * .30; th += bend * .10; e = p[-1] + .10 * np.array([np.cos(th), np.sin(th)])
            if e[1] > -.84 or not room(np.array([e]), rad, .035)[0]: break
            p.append(e); l += .10
        if len(p) < 3 and not (len(p) >= 1 and r.random() < .25 and room(np.array(p[:1]), rad, .035)[0]): continue
        p = np.array(p); p = np.stack([ndimage.gaussian_filter1d(p[:, c], 1.5, mode='nearest') for c in (0, 1)], 1) if len(p) > 4 else p; t = np.arange(len(p)); rr = rad * (1 + .13 * np.sin(t * .9 + x * 5) + .06 * np.sin(t * 2.3 + y * 7)); mito.add(p, rr); mz.append(r.uniform(-.55, .35) * rad); mk.append(1. if r.random() < .30 else 0.); s = fine_(p); take(s, rad + .012); many[i] = many.get(i, 0) + (not band)
        if len(p) > 12 and r.random() < .30:   # (a branch)
            j = int(r.integers(4, len(p) - 4)); th = np.arctan2(*(p[j + 1] - p[j - 1])[::-1]) + r.choice([-1, 1]) * r.uniform(.6, 1.2); q_ = [p[j]]; far = 0
            for _ in range(int(r.integers(6, 16))):
                e = q_[-1] + .10 * np.array([np.cos(th), np.sin(th)]); th += r.normal() * .10; far += 1
                if far > 3 and not room(np.array([e]), rad * .85, .03)[0]: break
                q_.append(e)
            if len(q_) > 6: q_ = np.array(q_); mito.add(q_, rad * .85); mz.append(mz[-1]); mk.append(mk[-1]); take(fine_(q_), rad)
    # bags that carry, and dark ones that break down
    for turn in range(26000):
        x = r.uniform(X0 + 2, X1 - 2); y = -r.uniform(.8, 49); q = ix(np.array([[x, y]]))
        if taken[q][0] or r.random() > .5: continue
        dark = r.random() < .10; rad = r.uniform(.12, .30) if dark else r.uniform(.028, .085) * (1.6 if r.random() < .12 else 1); p = np.array([[x, y]])
        if room(p, rad, .03)[0]: bags.add(p, rad); bown.append(1 + (r.random() < .4) if dark else 0); bz.append(r.uniform(-.6, .8) * rad); take(p, rad + .02)
    # rails, a few, down along the cell
    rail = Lines()
    for i in [k for k in range(len(info)) if info[k, 0] == 1 and abs(info[k, 1]) < X1 - 4]:
        for _ in range(5):
            off = r.uniform(-.75, .75); y = np.arange(-.8, -r.uniform(8, 46), -.12); a = np.interp(-y, -KY, S['X'][i]); b = np.interp(-y, -KY, S['R'][i]); w = np.stack([a + off * np.maximum(b - .3, .1) + .10 * np.sin(y * .7 + 9 * off), y], 1); e = egg(i, w[:, 0], w[:, 1], .15); m = int(np.argmax(e < 1)) if (e < 1).any() else len(w)
            if m > 20: rail.add(w[:m], .0125)
    out = dict(base=np.array(base), gown=np.array(gown), bown=np.array(bown), bz=np.array(bz), mz=np.array(mz), mk=np.array(mk))
    for k, l in (('root', root), ('golgi', golgi), ('mito', mito), ('bags', bags), ('rail', rail)): out.update({k + q: a for q, a in zip('npr', l.packed())})
    np.savez(f'{WORK}/things.npz', **out); own = [I[ix(p.mean(0)[None])][0] == mid for p in mito.P]; say('feet', len(base), 'power stations', len(mito.P), 'in ours', sum(own), 'longest', max(np.linalg.norm(np.diff(p, axis=0), axis=1).sum() for p in mito.P if len(p) > 1).round(2), 'stacks', len(golgi.P), 'bags', len(bags.P))

def ropes():
    """the loose tissue under them: ropes of collagen in three layers, wavy, most of them along the lining, fine and close under the cells, thicker further down; cells lying between them; fine vessels, cut across or along"""
    r = np.random.default_rng(71); no = Noise(43); L = [Lines(), Lines(), Lines()]; W = WIDEST
    for lay, many in ((0, 2600), (1, 3000), (2, 2300)):
        for _ in range(many):
            x, y = r.uniform(-W, W), -51 - 380 * r.random() ** 1.5; up = np.clip((-50 - y) / 110, 0, 1); rad = float(np.clip(r.lognormal(np.log(.42 + .95 * up), .55), .22, 4.2)); long_ = r.uniform(25, 60) + 90 * up * r.random(); st = max(1.2, rad * .8); m = int(long_ / st); th0 = r.normal() * (.30 + .16 * lay) + (r.random() < .10) * r.uniform(-1.1, 1.1); f = r.uniform(14, 40); ph = r.uniform(0, 6.3); wave = r.uniform(.10, .42); p = [(x, y)]
            for i in range(m): th = th0 + .8 * no(np.array([[p[-1][0] / 90., p[-1][1] / 50., lay * 3.]]))[0] + wave * np.sin(i * st / f * 6.28 + ph); p.append((p[-1][0] + st * np.cos(th), p[-1][1] + st * np.sin(th) * .8))
            p = np.array(p); t = np.linspace(0, 1, len(p)); L[lay].add(p, rad * (.25 + .75 * np.clip(np.minimum(t, 1 - t) * 6, 0, 1)) * (1 + .12 * np.sin(t * 17 + ph)))
    V = []; tries = 0
    while len(V) < 150 and tries < 9000:
        tries += 1; y = -57 - 330 * r.random() ** 1.7; x = r.uniform(-W, W); a = r.uniform(2.6, 5.2) * (1 + .7 * (y < -120) * r.random()); b = a * r.choice([r.uniform(1.0, 1.5), r.uniform(1.8, 4.5)]); q = (x, y, a, b, r.normal() * .5 + np.pi / 2, r.random())
        if y + (a if b < 1.6 * a else a * 1.2) < -56 and all(np.hypot(x - v[0], (y - v[1]) * 1.3) > b + v[3] + 9 for v in V): V.append(q)
    K = []
    for _ in range(1500):
        y = -54 - 340 * r.random() ** 1.6; kind = r.random(); K.append((r.uniform(-W, W), y, *((r.uniform(.75, 1.15), r.uniform(3.5, 6.5)) if kind < .55 else (r.uniform(2.4, 3.3), r.uniform(2.6, 3.6))), np.pi / 2 + r.normal() * .35, r.random()))
    out = dict(V=np.array(V), K=np.array(K))
    for i, l in enumerate(L): out.update({f'r{i}' + q: v for q, v in zip('npr', l.packed())})
    np.savez(f'{WORK}/ropes.npz', **out); say('ropes', [len(l.P) for l in L], 'vessels', len(V), 'cells', len(K))
@par
def eggs(X, Y, E, reach, O):
    """of each place: which of these ovals (x, y, half as wide, half as long, its turn, a number) is nearest and how far out of it (um)"""
    for iy in nb.prange(X.shape[0]):
        for ix in range(X.shape[1]):
            m = 1e9; w = -1
            for i in range(len(E)):
                dx = X[iy, ix] - E[i, 0]; dy = Y[iy, ix] - E[i, 1]
                if dx * dx + dy * dy > (E[i, 3] + reach) ** 2: continue
                c = np.cos(E[i, 4]); s = np.sin(E[i, 4]); u = (dx * s - dy * c) / E[i, 2]; v = (dx * c + dy * s) / E[i, 3]; k = np.sqrt(u * u + v * v) + 1e-6; g = np.sqrt((u / E[i, 2]) ** 2 + (v / E[i, 3]) ** 2) + 1e-6; d = k * (k - 1) / g
                if d < m: m = d; w = i
            O[iy, ix, 0] = m; O[iy, ix, 1] = w

# ------------------------------------------------------------------------------------------------ the paint --
# (linear light. Fresh tissue: rose cells, each a little its own; kernels a muted plum; slime of pale honey; power stations clay, paler inside)
ROSE, DEEP, PALE = A_(.640, .285, .235), A_(.430, .150, .135), A_(.780, .440, .360)
NUC1, NUC2, NUC3 = A_(.330, .135, .190), A_(.150, .048, .098), A_(.085, .024, .055)
SLIME, SLIME2, SLIME3 = A_(.660, .420, .315), A_(.800, .575, .440), A_(.440, .195, .150)
CLAY, CLAY2, FOLD, COAT = A_(.430, .150, .098), A_(.290, .084, .060), A_(.680, .370, .270), A_(.500, .195, .135)
GOLD, GOLD2 = A_(.800, .550, .330), A_(.480, .230, .120)
PLUM, PLUM2, LILAC = A_(.250, .080, .140), A_(.560, .280, .290), A_(.640, .360, .340)
WINE, SKINP = A_(.210, .040, .050), A_(.700, .430, .330)
def ease(d, w): return smoothstep(w, -w, d)
def eye(P, k, um): return float(np.clip(k / um / 1.6 - .35, 0, 1))   # (how much of a thing k um large so coarse a picture can tell)
def paint(k, n=None):
    """one plate: colour with its light (c), how it faces (n), its true heights (h, um towards us), how wet (g), how far out of the lining (d)"""
    w, cx, cy = plate(k); n = n or C.N0; um = w / n; ox, oy = cx - w / 2, cy + w / 2; X, Y = np.meshgrid(ox + (np.arange(n) + .5) * um, oy - (np.arange(n) + .5) * um); S = got(); T_ = np.load(f'{WORK}/things.npz'); L = {q: unpacked(T_[q + 'n'], T_[q + 'p'], T_[q + 'r']) for q in ('root', 'golgi', 'mito', 'bags', 'rail')}; info = S['info']
    e = .5 * um; no, no2 = Noise(5), Noise(8); see = lambda s: eye(None, s, um); top = tops(X[0])[None] * np.ones((n, 1)); V = Y - top * smoothstep(-15, -1.5, Y); depth = -V; P = np.stack([X, V, 0 * X], -1); reach = max(.5, 6 * um); on = lambda q, r=reach: L[q].on(ox, oy, um, n, r)
    # (the lines are drawn in the flat; the picture's rows are lifted with each cell's top: a line is asked where the place was before)
    def lines(q, r=reach):
        d, o, i = on(q, r)
        if np.abs(top).max() < .02: return d, o, i
        yy = (oy - V) / um - .5; xx = (X - ox) / um - .5; f = lambda a, m: ndimage.map_coordinates(a, [yy, xx], order=m, mode='nearest'); return f(d, 1), np.stack([f(o[..., c], 0 if c == 2 else 1) for c in range(3)], -1), f(i, 0)
    I = np.zeros((n, n), np.int64); O = np.zeros((n, n, 5)); wob = lambda a: a * np.ones_like(X); wx = .22 * no(P / 3.1) + .10 * no2(P / .9) + .03 * no(P / .3 + 4) * see(.3); columns_(X + wx * smoothstep(.2, 2., depth), np.minimum(V, -.3), S['X'], S['R'], S['info'][:, 1].copy(), I, O); dw, u, hw, I2 = O[..., 0], O[..., 1], O[..., 2], O[..., 3].astype(int); q = info[I]; kind = q[..., 0]; mid = I == S['mid']; hairy = kind == 1; full = kind == 2; own = q[..., 8]; tone = q[..., 10]
    # ---- the columns: each a rounded front at its own place, cracks open here and there between them
    amp = np.minimum(S['amp'][I], hw * .95); bulge = np.clip(1 - np.abs(u) ** 2.3, 0, 1) ** .52; Z = S['z'][I] + amp * bulge - np.where(mid, S['amp'][I], 0.)
    if w > 20: Z = ndimage.gaussian_filter1d(Z, .9 / um, axis=0, mode='nearest')   # (where a small one begins under it a front would have a step straight across)
    pair = f3v(np.minimum(I, I2), np.maximum(I, I2)); part = smoothstep(.10, .55, no(np.stack([X / 14., V / 9., 0 * X + pair * 50], -1)) + 1.5 * (pair - .55)); cw = .035 + (.10 + .42 * f3_(np.minimum(I, I2) + 5)) * part * smoothstep(-52, -30, V); crack = smoothstep(cw + .10 + .8 * um, np.maximum(cw - .06 - .4 * um, -.02), dw); Z -= crack * (.5 + 3.2 * part); dark = crack * (.55 + .45 * part)
    # ---- what they are filled with
    slow = .6 * no(P / 3.1) + .4 * no(P / 1.1 + 4); fine = .5 * no(P / .34) * see(.34) + .35 * no2(P / .12) * see(.12) + .25 * no(P / .045 + 3) * see(.045); alb = mixc(DEEP, ROSE, .62 + .22 * slow + .42 * fine); alb = mixc(alb, PALE, .26 * smoothstep(.55, 1., tone) + .16 * smoothstep(.1, .8, slow)) * (.80 + .30 * own)[..., None]; alb = alb * mixc(np.ones(3), A_(.80, .74, .80), smoothstep(.62, .2, tone) * .7); alb = np.where((kind > 2)[..., None], alb * A_(.80, .72, .76), alb); lift = .05 * slow * min(1, w / 20) + .035 * fine * np.clip(um / .004, .35, 1.6); gloss = np.full((n, n), .55)
    #      small pits and grains, as a broken cell has them
    if um < .1: g = grain(X + .1 * no(P / .4), V + .1 * no2(P / .4), .30); pit = (g[..., 2] < .30) * smoothstep(.30, .10, g[..., 0]) * see(.10) * (depth > .8); lift -= pit * .045; alb = alb * (1 - .30 * pit)[..., None]
    band = smoothstep(.7, 1.6, depth) * smoothstep(12.5, 5.0, depth) * hairy
    # ---- the web of the smallest threads, felted under the skin
    web = smoothstep(.70, .30, depth) * hairy
    if um < .03:
        for sz, sq, share in ((.050, 6., .45), (.020, 8., .40)):
            f_ = see(sz)
            if f_ <= 0: continue
            a = 6.283 * no2(P / .8 + 3) * .12; qx, qy = X / sz + 5 * no(P / .6), V / sz + 5 * no2(P / .6); z_ = np.stack([(qx * np.cos(a) + qy * np.sin(a)) / sq, qy * np.cos(a) - qx * np.sin(a), 0 * X + sz * 900], -1); t = np.exp(-(no(z_) / .15) ** 2); t2 = np.exp(-(no2(z_ * A_(1.8, .55, 1)) / .14) ** 2); g = np.clip(t * (.30 + web) + t2 * (.20 + .8 * web), 0, 1) * share * f_; alb = mixc(alb, PALE, g * .55); lift += g * sz * .30
    # ---- ribosomes, singly and in strings: small, soft
    if um < .02: g = grain(X + .010 * no(P / .05), V + .010 * no2(P / .05), .050); hit = (g[..., 2] < .06 + 1.2 * np.clip(no(P / .42) + .4 * no2(P / .14), 0, .5)) & (depth > .07); r_ = g[..., 0] * .050 - .0118; m = ease(r_, max(e, .003)) * hit * see(.03); alb = mixc(alb, PLUM2 * .75, m * .60); lift += m * .008
    # ---- the folded bags along the kernel (rough endoplasmic reticulum)
    ang = q[..., 7]; ex, ey = X - q[..., 3], V - q[..., 4]; eu, ev = ex * np.cos(ang) + ey * np.sin(ang), ey * np.cos(ang) - ex * np.sin(ang); th = np.arctan2(ev / q[..., 6], eu / q[..., 5]); lump = (.055 * np.sin(2 * th + 9 * own) + .040 * np.sin(3 * th + 17 * own) + .025 * np.sin(5 * th + 31 * tone)) * ~mid; er_ = np.hypot(eu / q[..., 5], ev / q[..., 6]); dn = (er_ * (1 - lump) - 1) * np.minimum(q[..., 5], q[..., 6]); dn = np.where(er_ > .4, dn / np.maximum(np.hypot(np.cos(th), np.sin(th) * .75 + .25), .5), dn)
    if um < .06:
        B = np.maximum(dn, 0) + .18 * no(P / .9 + 11) + .06 * no2(P / .3); sp = .17; uu = B / sp; row = np.floor(uu); line = np.abs(uu - row - .5) * sp; z_ = np.stack([X / 1.25 + 7.3 * row, V / 1.6 + 3.1 * row, row * .37], -1); here = smoothstep(.06, .26, no(z_) + .30 * smoothstep(2.4, .5, dn) - .55 * smoothstep(3.4, 6.5, dn) - .6 * band) * (dn > .06) * ~full; half = .020; er = ease(line - half, max(e, .004)) * here; erm = ease(np.abs(line - half - .004), max(.0045, .6 * um)) * here; alb = mixc(alb, LILAC, er * .70 * max(see(.05), .3)); alb = mixc(alb, PLUM, erm * .62 * see(.030)); lift += er * .010 + erm * .014
        if um < .016: al_ = (X * .72 + V * .70) / .032; dot = np.hypot((al_ - np.floor(al_) - .5) * .032, line - half - .017); m = ease(dot - .0095, max(e, .002)) * smoothstep(.4, .8, here) * see(.026); alb = mixc(alb, PLUM, m * .75); lift += m * .012
    swim = np.full((n, n), 9.); seen = lambda d, r_, zc: d + r_ - np.sqrt(np.clip(r_ ** 2 - np.minimum(zc, 0) ** 2, 0, None))   # (how far each place is from what swims in the sap, as much of it as stands out; the sap itself goes over into its proteins close to: ns_crowd.py)
    Zi = lift.copy()   # (all of this lies in the sap; things of their own stand out of it or sink into it)
    def put(d, r_, zc, col, share=1., wet=None, press=.02):
        """a round thing r_ thick, its middle zc over the break: where it stands out of the sap; a soft dip about it"""
        nonlocal alb, Zi, gloss
        dist = np.clip(d + r_, 0, None); h = zc + np.sqrt(np.clip(r_ ** 2 - dist ** 2, 0, None)); m = ease(d, max(e, .004)) * smoothstep(-.012 - um, .012 + um, h - .0) * share; dip = np.exp(-np.maximum(d, 0) / np.maximum(.22 * r_, .8 * um)) * (d < 2 * r_); Zi = np.where(m > .01, Zi * (1 - m) + m * np.maximum(h, -.02), Zi - press * dip * (1 - m)); alb = mixc(alb, col, m); gloss = np.where(m > .5, .62 if wet is None else wet, gloss); return m, h
    # ---- rails
    if um < .1: d, o, _ = lines('rail'); m = ease(d, max(e, .004)) * (depth > .8) * min(1, .022 / um); alb = mixc(alb, PALE, m * .45); Zi += m * .008
    # ---- bags
    d, o, wb = lines('bags'); wb = np.maximum(wb, 0); kb = T_['bown'][wb]; rb = np.array([z_[0] for z_ in L['bags'].r])[wb]; zc = T_['bz'][wb]; col = np.where((kb == 0)[..., None], SLIME * .92, np.where((kb == 1)[..., None], mixc(WINE * 1.1, WINE * 2.2, .5 + .8 * no(P / .05)), mixc(WINE * 1.5, PALE * .8, .5 + .8 * no2(P / .07)))); swim = np.minimum(swim, seen(d, rb, np.where(kb > 0, -.2 * rb, zc))); m, _ = put(d, rb, np.where(kb > 0, -.2 * rb, zc), col, .92 * smoothstep(9e8, 9, d)); alb = mixc(alb, np.where((kb == 0)[..., None], GOLD2, WINE), ease(np.abs(d + .006), max(.006, .6 * um)) * m * .8 * see(.02))
    # ---- the sorting stacks
    d, o, wg = lines('golgi'); swim = np.minimum(swim, d); lev = T_['gown'][np.maximum(wg, 0)]; m = ease(d, max(e, .003)); alb = mixc(alb, mixc(GOLD, SLIME2, lev), m * .92 * max(see(.05), .45)); alb = mixc(alb, GOLD2, ease(np.abs(d + .003), max(.0055, .55 * um)) * see(.03) * .85); Zi = np.where(m > .01, np.maximum(Zi, m * .030), Zi - .012 * ease(d, .06)); gloss = np.where(m > .5, .7, gloss)
    # ---- the power stations: some whole, some broken open, all half sunk in the sap
    d, o, wm = lines('mito'); there = wm >= 0; wm = np.maximum(wm, 0); r_ = np.array([z_[len(z_) // 2] for z_ in L['mito'].r])[wm]; zc = T_['mz'][wm]; whole = T_['mk'][wm] > .5; h1, h2 = f3_(wm + 7), f3_(wm + 31); s, t = o[..., 0], o[..., 1]; m0 = ease(d, max(e, .005)) * there; swim = np.where(there, np.minimum(swim, seen(d, r_, zc)), swim)
    if m0.any():
        body = mixc(CLAY2, CLAY, .55 + .45 * no(P / .09) * see(.09) + .5 * (h1 - .5)) * (.88 + .28 * h2)[..., None]; out = mixc(COAT, COAT * A_(.80, .72, .72), .5 + .6 * no2(P / .11) * see(.11) + .4 * (h2 - .5)); full_ = np.sqrt(np.clip(r_ ** 2 - np.clip(d + r_, 0, None) ** 2, 0, None)); h = zc + full_; flat_ = .012 + .02 * no(P / .5 + 9); cutm = ~whole & (h > flat_); height = np.where(cutm, flat_, h); rim_ = np.clip((h - flat_) / np.maximum(.25 * r_, 1e-3), 0, 1); vis = m0 * smoothstep(-.015 - um, .02 + um, h)
        # (inside: two skins with a gap between them, and plates that reach across, bent, of every length, some from one side only, paler than what lies between; no two alike)
        # (at its round ends and in a short one they lie across its own axis)
        pl = L['mito'].P; ab = np.array([(z_[0], z_[-1], z_[-1] - z_[0] if len(z_) > 1 else [0, 0]) for z_ in pl]); lo2 = np.hypot(ab[:, 2, 0], ab[:, 2, 1]); ax_ = np.where(lo2[:, None] > .02, ab[:, 2] / np.maximum(lo2, 1e-6)[:, None], np.stack([np.cos(np.arange(len(pl)) * 2.4), np.sin(np.arange(len(pl)) * 2.4)], 1)); tip = np.array([(z_[1] - z_[0], z_[-1] - z_[-2]) if len(z_) > 1 else (q_, q_) for z_, q_ in zip(pl, ax_)]); tip = tip / np.maximum(np.hypot(tip[..., 0], tip[..., 1]), 1e-6)[..., None]; short = (lo2 < 3.2 * np.array([z_[len(z_) // 2] for z_ in L['mito'].r]))[wm]
        long_ = np.array([np.hypot(*np.diff(z_, axis=0).T).sum() if len(z_) > 1 else 0. for z_ in pl]); pos = np.stack([X, Y], -1); e0 = ((pos - ab[wm, 0]) * tip[wm, 0]).sum(-1); e1 = ((pos - ab[wm, 1]) * tip[wm, 1]).sum(-1); across = (pos - ab[wm, 0]) * ax_[wm][..., ::-1] * A_(-1, 1); t = np.where(short, across.sum(-1), t); ws = np.where(short, ((pos - ab[wm, 0]) * ax_[wm]).sum(-1), s + np.where(s < .004, np.minimum(e0, 0), 0) + np.where(s > long_[wm] - .004, np.maximum(e1, 0), 0)) + .008 * no(P / .22 + 5) + t * (h1 - .5) * .7 + .35 * t * t / np.maximum(r_, .05) * (h2 - .5); pc = .050 + .022 * h1; din = np.sqrt(np.clip(r_ ** 2 - (flat_ - zc) ** 2, 0, None)) - (d + r_); deep_ = smoothstep(.020, .036, din); kk = np.floor(ws / pc); fr = np.abs(ws / pc - kk - .5) * pc; a1, a2, a3 = f3v(wm, kk), f3v(wm + 3, kk), f3v(wm + 9, kk); tt = t / np.maximum(r_, .02); lo_ = np.where(a1 < .45, -1.1, -1.1 + 1.3 * a2); hi_ = np.where(a1 > .75, 1.1, 1.1 - 1.3 * a3); inside = smoothstep(lo_ - .06, lo_ + .10, tt) * smoothstep(hi_ + .06, hi_ - .10, tt) * (a1 > .08); cwid = .0095 + .006 * a2; cr = ease(fr - cwid, max(e, .0035)) * inside * deep_ * cutm; crm = ease(np.abs(fr - cwid - .0045), max(.0035, .6 * um)) * inside * cutm * deep_
        k_ = see(.030); far = 1 - see(.055); ins = mixc(body, FOLD, cr * .80 * max(k_, .0)); ins = mixc(ins, CLAY2 * .62, crm * .70 * see(.012)); ins = mixc(ins, FOLD * .85, far * .22); two = lambda at, half, wide_=0.: ease(np.abs(din - at) - half, max(e, .003)) * cutm; fine2 = see(.014); ins = mixc(ins, FOLD * 1.02, np.clip(din < .038, 0, 1) * cutm * .70); ins = mixc(ins, CLAY2 * .50, two(.0195, .0045) * .85 * fine2); ins = mixc(ins, CLAY2 * .6, np.exp(-((din - .043) / .008) ** 2) * cutm * .40 * see(.03)); body_ = np.where(cutm[..., None], ins, out); alb = mixc(alb, body_, vis); under = m0 * (1 - vis); alb = mixc(alb, CLAY, under * .45)
        Zi = np.where(vis > .01, Zi * (1 - vis) + vis * (height + cutm * (.012 * cr - .010 * (1 - cr) * smoothstep(.3, .9, rim_))), Zi - .018 * ease(d, .5 * np.maximum(r_, .05)) * there); gloss = np.where(vis > .5, np.where(cutm, .55, .72), gloss)
    # ---- the hairs' roots, striped cords; their barrels, nine staves about a hollow
    d, o, _ = lines('root'); swim = np.minimum(swim, np.maximum(d, .46 - depth)); m = ease(d, max(e, .004)) * (depth > .46); st = .5 + .5 * np.sin(o[..., 0] * 2 * np.pi / .068); st = smoothstep(.2, .8, st) * see(.03) + .6 * (1 - see(.03)); alb = mixc(alb, mixc(PLUM2 * .8, SLIME * .95, st), m * .75 * min(1, .06 / um)); Zi = np.where(m > .01, np.maximum(Zi, m * (.026 + .005 * st)), Zi)
    if um < .06:
        for x0, lean, c_, dy in T_['base']:
            if abs(x0 - cx) > w / 2 + .3: continue
            j0, j1 = max(0, int((x0 - .4 - ox) / um)), min(n, int((x0 + .4 - ox) / um) + 1); sl = np.s_[:, j0:j1]
            if j1 <= j0: continue
            dp = depth[sl]; xx = X[sl] - x0 - lean * (dp - .05); half_ = .098 * np.sqrt(max(1 - .45 * c_ * c_, .3)); body = np.maximum(np.abs(xx) - half_, np.maximum(-(dp - .012), dp - .50 - dy)); ph = np.clip(xx / half_, -1, 1); m = ease(body, max(e, .004)); swim[sl] = np.minimum(swim[sl], body)
            if abs(c_) > .55: stave = smoothstep(.25, .80, np.abs(np.sin(np.arcsin(ph) * 4.5 + c_)))
            else: stave = np.where(np.abs(ph) > .62, smoothstep(.62, .72, np.abs(ph)), .08 + .35 * ease(np.abs(((dp - .34) / .045) % 1 - .5) * .045 - .006, .004) * (dp > .33) * (dp < .48) * see(.012))
            a = mixc(LILAC, PLUM * 1.15, stave); alb[sl] = mixc(alb[sl], a, m * .92 * min(1, .06 / um)); Zi[sl] = np.where(m > .02, Zi[sl] * (1 - m) + m * (.052 * np.sqrt(np.clip(1 - ph ** 2, 0, 1)) * (1 if abs(c_) > .55 else .45) + .014 * stave), Zi[sl])
    elif um < .7: alb = mixc(alb, PLUM * 1.2, smoothstep(.55 + um, .25, depth) * (depth > -.1) * hairy * .55)   # (from further off a dark line under the skin)
    if um > .03: alb = mixc(alb, CLAY * 1.15, band * (.40 + .30 * no(P / A_(.5, 1.5, 1))) * smoothstep(.03, .10, um) * .75); Zi += band * .10 * no2(P / A_(.5, 1.6, 1)) * smoothstep(.03, .1, um)
    # ---- the kernels: cut through, or whole and standing out, or a swelling under the cell's skin
    how = S['how'][I]; inn = (dn < 0) & ~((kind == 2) & (V > q[..., 4] + q[..., 6] * 1.2)); m = ease(dn, max(e, .01)) * (how < 2); rr_ = np.minimum(q[..., 5], q[..., 6]); clump = .42 * no(P / .85 + 9) + .40 * no(P / .36 + 2) + .24 * no2(P / .15) * see(.15) + .16 * no(P / .06) * see(.06); rimd = np.exp(np.minimum(dn, 0) / .20); dk = smoothstep(-.16, .42, clump + .55 * rimd * (how == 0) + .30 * (tone - .5)); nb_ = mixc(NUC1 * (.85 + .4 * own)[..., None], NUC2, dk * np.where(how == 1, .55, .85)); a_ = 6.283 * own; qn = np.hypot(eu - .30 * q[..., 5] * np.cos(a_), ev - .34 * q[..., 6] * np.sin(a_)); rn = .34 + .55 * tone; nl = smoothstep(rn + .10, rn - .05, qn + .16 * no(P / .33)) * (how == 0); nb_ = mixc(nb_, NUC3, nl * .85); nb_ = np.where(full[..., None], nb_ * .62, nb_); alb = mixc(alb, nb_, m)
    dome = np.sqrt(np.clip(1 - np.clip(er_ * (1 - lump), 0, 1) ** 2, 0, 1)); zn = np.where(how == 1, np.where(mid, .02 + .30 * dome, (.35 + .75 * own) * dome * rr_ * .62 - .05), .05 + .05 * dk + .10 * nl - .16 * np.exp(-((dn + .02) / .10) ** 2)); Zi = np.where(m > .01, Zi * (1 - m) + m * zn, Zi - .16 * np.exp(-np.maximum(dn, 0) / .28) * (how < 2) * (dn > 0)); Zi += np.where(how == 2, .55 * rr_ * .5 * np.clip(-dn / rr_, 0, 1) ** .5, 0.); alb = np.where(((how == 2) & inn)[..., None], mixc(alb, NUC1 * 1.25, .42 * np.clip(-dn / .8, 0, 1)), alb)
    alb = mixc(alb, PLUM * .8, ease(np.abs(dn) - .02, max(.012, .6 * um)) * (how < 2) * .55); gloss = np.where(m > .5, .66, gloss)
    # ---- slime cells: pale drops pressed against each other, swelling where the cell is widest
    cup = full * smoothstep(-.4, .6, V - q[..., 4] - q[..., 6] - .6 + .5 * no(P / 1.6)) * smoothstep(.06, .30, dw)
    if (cup > 0).any():
        qx, qy = X + .25 * no(P / 1.3), V + .25 * no2(P / 1.3); g = grain(qx, qy * .90, 1.30); g2 = grain(qx + 9, qy * .9, .62); small = smoothstep(.62, .80, g[..., 3]); ed = np.minimum((g[..., 1] - g[..., 0]) * .60, (.64 - g[..., 0]) * 1.05); ed = ed * (1 - small) + np.minimum((g2[..., 1] - g2[..., 0]) * .30, (.62 - g2[..., 0]) * .52) * small; tn = g[..., 2] * (1 - small) + g2[..., 2] * small; drop = mixc(SLIME3, mixc(SLIME, SLIME2, tn), smoothstep(-.02, .14 + um, ed)); drop = drop * (.90 + .16 * no(P / 1.4 + 7) + .08 * no2(P / .06) * see(.06))[..., None]; drop = mixc(SLIME * .92, drop, max(see(.5), .25)); alb = mixc(alb, drop, cup); Zi = np.where(cup > .02, Zi * (1 - cup) + cup * (.38 * np.sqrt(np.clip(ed / .46, 0, 1)) * see(.6) + .10 * tn), Zi); gloss = np.where(cup > .5, .92, gloss)
    # ---- the borders: two skins with a gap, tight at the top, riveted further down
    wa = dw; belt = smoothstep(.75, .55, depth) * smoothstep(.02, .06, depth); riv = smoothstep(.60, .85, np.sin(V * 2 * np.pi / 1.55 + 5 * no(P / 7.))) * (depth > .8) * (1 - part); alb = mixc(alb, PLUM, np.clip(ease(wa - .035, .012 + .5 * um) * belt * .8 + ease(wa - .030, .010 + .5 * um) * riv * .65, 0, 1)); alb = mixc(alb, WINE, np.clip(dark, 0, 1) * .88); alb = mixc(alb, SKINP, np.exp(-((dw - cw - .10 - .5 * um) / (.055 + .5 * um)) ** 2) * .30)
    # ---- the skin at the top, thick with what lies under it
    alb = mixc(alb, SKINP, ease(np.abs(depth - .02) - .012, .02 + .6 * um) * .55); Z = Z + Zi; ft = foot(X) + .25 * no2(P / 2.); Z, alb, gloss = loose(X, Y, P, um, w, no, no2, ft, Z, alb, gloss)
    if k in (10, 11, 12): np.save(f'{WORK}/swim{k}.npy', swim.astype(np.float32))
    return light(k, n, um, w, X, Y, P, alb, Z, gloss, Y - top)

MESH, MESH2, ROPE, ROPE2, ROPE3 = A_(.330, .100, .085), A_(.440, .165, .130), A_(.560, .262, .205), A_(.680, .385, .300), A_(.450, .180, .142)
def loose(X, Y, P, um, w, no, no2, ft, Z, alb, gloss):
    """what lies under the cells: the wavy skin they stand on, pale and firm, then ropes and what lives between them"""
    under = Y < ft
    if not under.any(): return Z, alb, gloss
    R = np.load(f'{WORK}/ropes.npz'); n = len(X); ox, oy = X[0, 0] - um / 2, Y[0, 0] + um / 2; see = lambda s: eye(None, s, um); e = .5 * um; Q = np.stack([X, Y, 0 * X], -1); g = MESH[None, None] * (1 + .35 * no(Q / 9.) + .3 * no2(Q / 2.2) * see(2.2))[..., None]; g = mixc(g, MESH2, .45 + .5 * no(Q / 30. + 3)); H = -2.6 + .5 * no(Q / 6.) + .22 * no2(Q / 1.3) * see(1.3); wet = np.full((n, n), .62)
    for lay, z0 in ((0, -2.3), (1, -1.2), (2, -.2)):
        if lay == 2:   # (the cells of this tissue lie between its ropes)
            O = np.zeros((n, n, 2)); K = R['K']; near = K[(np.abs(K[:, 0] - X.mean()) < w / 2 + 9) & (np.abs(K[:, 1] - Y.mean()) < w / 2 + 9)]
            if len(near): eggs(X + .3 * no(Q / 2.), Y, near, 3 + 2 * um, O); d, i = O[..., 0], np.maximum(O[..., 1].astype(int), 0); q = near[i]; m = ease(d, max(e, .05)); body = np.exp(-np.maximum(d, 0) / .9) * (O[..., 1] >= 0); g = mixc(g, A_(.60, .27, .24), body * .55); c_ = mixc(NUC1, NUC2, .5 + .7 * no(Q / .8) * see(.8) + .4 * (q[..., 5] - .5)); g = mixc(g, c_, m * .90); H = np.where(m > .01, np.maximum(H, -1.4 + .7 * np.minimum(q[..., 2], 2.) * np.sqrt(np.clip(-d / q[..., 2], 0, 1))) * m + H * (1 - m), np.maximum(H, -2. + 1.4 * body))
        l = unpacked(R[f'r{lay}n'], R[f'r{lay}p'], R[f'r{lay}r']); d, o, i = l.on(ox, oy, um, n, max(1., 3 * um)); has = i >= 0; i = np.maximum(i, 0); rr = np.array([q.max() for q in l.r])[i]; h1, h2 = f3_(i + 100 * lay), f3_(i + 100 * lay + 57); dist = np.clip(d + rr, 0, None); h = z0 + 1.1 * (h1 - .5) + np.sqrt(np.clip(rr ** 2 - dist ** 2, 0, None)) * .9; m = ease(d, max(e, .02)) * has; t = o[..., 1]; s = o[..., 0]
        z_ = np.stack([s / 7. + 13.7 * h1 * 50, t / .42 + 1.2 * np.sin(s / 5. + 9 * h2), 0 * s], -1); fib = no(z_) * see(.42) + .5 * no2(z_ * A_(1.4, 2.9, 1)) * see(.15); col = mixc(ROPE3, mixc(ROPE, ROPE2, h2), .42 + .22 * lay + .40 * fib + .15 * no(Q / 40.)); H = np.where(m > .01, np.maximum(H, m * (h + .10 * fib) + (1 - m) * H), H - .5 * np.exp(-np.maximum(d, 0) / 1.2) * has * (d < 4)); g = mixc(g, col, m)
    V = R['V']; near = V[(np.abs(V[:, 0] - X.mean()) < w / 2 + 22) & (np.abs(V[:, 1] - Y.mean()) < w / 2 + 22)]
    if len(near):
        eggs(X + .5 * no(Q / 4.), Y + .4 * no2(Q / 4.), near, 6 + 2 * um, O); d, i = O[..., 0], np.maximum(O[..., 1].astype(int), 0); q = near[i]; has = O[..., 1] >= 0; wall = ease(d - 1.15, max(e, .06)) * has; hole = ease(d, max(e, .06)) * has; g = mixc(g, mixc(ROPE, A_(.74, .44, .36), .5 + .8 * no(Q / 1.1) * see(1.1)), wall); H = np.where(wall > .01, np.maximum(H, -.1 + .5 * np.exp(-((d - .5) / .55) ** 2)) * wall + H * (1 - wall), H - 1. * np.exp(-np.maximum(d - 1.1, 0) / 1.5) * has)
        deep = np.clip(-d / 2.2, 0, 1); H = np.where(hole > .01, H * (1 - hole) + hole * (-.1 - 5.2 * deep ** .6), H); g = mixc(g, A_(.330, .040, .045) * (1 - .5 * deep)[..., None], hole)
        f = grain(X, Y, 6.4); cell = smoothstep(.42, .36, f[..., 0]) * (d < -.7) * (f[..., 2] < .8) * has; dish = f[..., 0] / .40; g = mixc(g, A_(.560, .085, .070), cell * .92); H = np.where(cell > .01, H * (1 - cell) + cell * (-2.2 + 1.1 * f[..., 3] + .65 * np.clip(dish, 0, 1) ** 2), H); wet = np.where(hole > .5, .95, wet)
    # (the skin the cells stand on: a firm pale felt some five um thick, its upper edge with small feet between the cells)
    dp = ft - Y; thick = 5.2 + 1.3 * no(Q / 19. + 8); bm = smoothstep(thick + .8, thick - .8, dp + .5 * no2(Q / 1.6)) * under; lines_ = no(np.stack([X / 5., (dp + .8 * no(Q / 8.)) / .33, 0 * X], -1)); g = mixc(g, mixc(A_(.540, .275, .215), A_(.690, .410, .325), .5 + .55 * lines_ * see(.33) + .25 * no(Q / 6.)), bm * .95); H = np.where(bm > .01, H * (1 - bm) + bm * (.35 + .55 * np.exp(-((dp - .5 * thick) / (.36 * thick)) ** 2) + .16 * lines_ * see(.33)), H)
    if wide_ := (w > 200): Z, alb, gloss, under = glands(P, Q, um, w, Z, alb, gloss, under, H, g, wet); return Z, alb, gloss
    m = smoothstep(-.12 - e, .12 + e, dp); return Z * (1 - m) + H * m, mixc(alb, g, m), gloss * (1 - m) + wet * m
def glands(P, Q, um, w, Z, alb, gloss, under, H, g, wet):
    """the wide plates hold more: ns_cut.py's own glands, ducts and pools over the ropes, and a duct where it comes up between the cells"""
    k = 5 if w > 500 else 6; z = C.got(k, 'plate'); own = z['l'].astype(float)[..., None]; O = np.zeros(P.shape[:2] + (8,)); C.about_(C.F_, C.SC_, Q.copy(), O); bore = smoothstep(-19., -15., O[..., 3])[..., None]; e = .5 * um; m = smoothstep(-.12 - e, .12 + e, foot(Q[..., 0]) - Q[..., 1])[..., None]
    col = g * (1 - own) + z['b'] * own; h = H * (1 - own[..., 0]) + (z['h'] * own[..., 0]); wt = wet * (1 - own[..., 0]) + z['g'] * own[..., 0]; m = np.maximum(m, bore); m0 = m[..., 0]; return Z * (1 - m0) + h * m0, alb * (1 - m) + col * m, gloss * (1 - m0) + wt * m0, under
def light(k, n, um, w, X, Y, P, alb, Z, gloss, D):
    """how it stands, and the light on it: one warm lamp from the upper left, the sky's share by how open a place is, a little light out of the tissue itself where it is thin"""
    H = ndimage.gaussian_filter(Z, .7); s = 1000.; ex = float(np.interp(np.log10(um), [-3.0, -2.6, -2.1, -1.6], [.55, .75, 1., 1.])); hz = H * s * ex; u_ = um * s; P2 = np.stack([X * s, Y * s, hz], -1); gx, gy = np.gradient(hz, u_, axis=1), -np.gradient(hz, u_, axis=0); N2 = norm(np.stack([-gx, -gy, np.ones_like(gx)], -1)); out_ = D > 0
    ao = np.zeros((n, n)); sky(P2, N2, w * s / 11., ao); near = np.zeros((n, n)); sky(P2, N2, w * s / 60., near); ao = np.clip(ao, .05, 1) * np.clip(.40 + .60 * near, 0, 1); sun = np.zeros((n, n)); lamp(hz, KEY, u_, .45, sun)
    nk = np.clip((N2 @ KEY + .32) / 1.32, 0, 1) * (.22 + .78 * ndimage.gaussian_filter(sun, 1.2)); nr = np.clip(N2 @ RIM, 0, 1) * ao; up = .5 + .5 * N2[..., 1]; E = nk[..., None] * A_(1.72, 1.55, 1.42) + (ao * up)[..., None] * A_(.60, .50, .48) + nr[..., None] * A_(.36, .32, .34) + ((1 - ao) * .10)[..., None] * A_(1., .20, .14)
    E = np.stack([(1 - f) * E[..., c] + f * ndimage.gaussian_filter(E[..., c], g) for c, (f, g) in enumerate(((.42, 7.), (.30, 4.), (.26, 3.)))], -1) * (.45 + .55 * ao)[..., None]; c = np.clip(alb * E, 0, 4)
    return dict(c=c, n=N2, h=H, g=gloss, a=ao, m=~out_, d=np.clip(D, -99., 99.))
def keep(k): q = paint(k); np.savez(f'{WORK}/plate{k}t.npz', **{a: (b if b.dtype == bool else b.astype(np.float32)) for a, b in q.items()}); say('painted', k, 'mean', q['c'][q['m']].mean(0).round(3), 'heights', q['h'][q['m']].min().round(2), q['h'][q['m']].max().round(2))
def sheet(ks):
    for k in ks: q = np.load(f'{WORK}/plate{k}t.npz'); Image.fromarray((np.clip(film_(q['c'] * q['m'][..., None]), 0, 1) * 255).astype(np.uint8)).save(f'{WORK}/tissue{k}.png')

def behind(n=384):
    """what stands behind the lining: the passage of the nose, a millimetre or two high, out of focus. By direction in the nose's own frame, seen forwards (across: right, down: down): the middle fold's belly hangs over it, wet; the gap between them goes off into the dark; from the left, the nostril's side, some daylight. Marched, then blurred as an eye that looks at the hairs has it"""
    t = (np.arange(n) + .5) / n * 2 - 1; X, Y = np.meshgrid(t, -t); r2 = X * X + Y * Y; Z = -np.sqrt(np.clip(1 - np.minimum(r2, .985), 0, 1)); D = norm(np.stack([X, Y, Z], -1)); no, n2 = Noise(12), Noise(19); O = np.zeros(3)
    def far(P):   # (the fold over it: a long belly that runs away from us a little to the right; behind it, further up, another; the side wall on the right)
        w = .55 * no(P / 5.) + .20 * n2(P / 1.7) + .05 * no(P / .55); a = np.hypot(P[..., 0] - 1.2 - .22 * P[..., 2], (P[..., 1] - 6.6) * .92) - 4.6 - w; b = np.hypot(P[..., 0] + 8.5 + .1 * P[..., 2], P[..., 1] - 8.6) - 4.2 - w; c = 9.5 - P[..., 0] + .25 * P[..., 1] - 1.5 * w + .05 * P[..., 2]; d = P[..., 1] + 1.4 - .9 * w; return np.minimum(np.minimum(a, b), np.minimum(c, d))
    s = np.zeros((n, n))
    for _ in range(90): s += np.clip(far(O + D * s[..., None]), -.3, 3.) * .8
    P = D * s[..., None]; e = .02; N = norm(np.stack([far(P + e * BASE3[i]) - far(P - e * BASE3[i]) for i in range(3)], -1)); L = norm(A_(-.62, -.18, .76)); L2 = norm(A_(.35, -.55, .75)); V = -D; h = norm(V + L); h2 = norm(V + L2); q = no(P / .8) * .5 + no(P / 3.) * .5
    bump = norm(N + .16 * np.stack([no(P / .35 + 3), n2(P / .35), no(P / .35 + 9)], -1)); ao = np.clip(far(P + .9 * N) / .9, .1, 1); alb = mixc(A_(.330, .080, .066), A_(.520, .190, .150), .5 + .6 * q); fall = np.exp(-s / 9.) * 1.15; day = np.clip(1.2 - np.hypot(P[..., 0] + 9., P[..., 1] - 1.) / 9., 0, 1.2) ** 1.5
    c = alb * (np.clip((N @ L + .25) / 1.25, 0, 1) * 1.0 + .45 * np.clip((N @ L2 + .4) / 1.4, 0, 1) + .10)[..., None] * (ao * fall)[..., None] + A_(1.0, .80, .66) * ((np.clip((bump * h).sum(-1), 0, 1) ** 60 * 1.5 + np.clip((bump * h2).sum(-1), 0, 1) ** 40 * .5) * ao * fall)[..., None]; c = c + (alb * A_(1.5, 1.2, 1.) * (day * ao)[..., None]) * .8 + A_(.020, .0055, .0048) + A_(.26, .165, .125) * (smoothstep(16., 40., s) * smoothstep(.15, -.75, X))[..., None]
    c = np.stack([.75 * ndimage.gaussian_filter(c[..., i], n / 64.) + .25 * ndimage.gaussian_filter(c[..., i], n / 24.) for i in range(3)], -1); return np.clip(c * .42 * A_(.92, 1., 1.02), 0, .25)

if __name__ == '__main__' and len(sys.argv) > 1:
    a, ks = sys.argv[1], [int(q) for q in sys.argv[2:] if q.isdigit()]
    if a in ('layout', 'all'): layout(); things(); ropes()
    if a == 'things': things()
    if a == 'ropes': ropes()
    if a in ('paint', 'all'): [keep(k) for k in ks or [5, 6, 7, *FINE]]; sheet(ks or [5, 6, 7, *FINE])
    if a == 'sheet': sheet(ks)
    if a == 'air': c = behind(); np.save(f'{WORK}/air.npy', c.astype(np.float32)); Image.fromarray((np.clip(film_(c), 0, 1) * 255).astype(np.uint8)).save(f'{WORK}/air.png'); say('air', c.mean((0, 1)).round(3), c.max((0, 1)).round(3), 'the edge', brow()[0].min() / 20, brow()[0].max() / 20, 'hairs', brow()[1].mean().round(2))
