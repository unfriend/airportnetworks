"""The opening in the fold (the way down the brain: src/notes/br_fold.md): the front half of the fold we go to is lifted out, along its own two grooves and down to its stem. What is laid bare
is the giver's folds themselves (br_skin.py, Left: how far each place lies from the pia): the face across the fold (plate Z), the floor, cut through its stem (grey ribbon round a white core),
and the neighbour's own bank in the groove. Frame S: millimetres, X right, Y out of the brain, Z towards you, 0 at SITE. Kept in data/br_fold.bin (br_skin.py, pack)."""
import functools
from br_wall import *
from br_skin import Left, to_g, lift, lay, ground, on, stamp, S_
FY, FZ = -6.6, -.10; CX, CZ = -2., 6.; FL = (-15.2, -.4, 27.6, 20.0)   # (the floor: its height at the cut's line and how it falls towards us; the middle the outline is told from; the floor's picture: left, back, width, length)
LINE = np.array([(9.6, 0), (8.7, 3), (6.7, 6), (3.6, 9.3), (.4, 12.2), (-2.6, 14.8), (-5.2, 16.8), (-8.6, 17.6), (-11.9, 16.9), (-13.9, 13.8), (-14., 9.5), (-12.9, 5.2), (-11.4, 2), (-10.6, 0)], float)   # (along the grooves' middles, seen from above)
def floor_y(z): return FY + FZ * z
@functools.lru_cache(None)
def tones():
    """plate A's colours by depth, and how much they vary there"""
    A = take('A'); pa = PLATES['A']; h_, w_ = A['h'].shape; X, Y = np.meshgrid((np.arange(w_) + .5) / w_ - .5, .5 - (np.arange(h_) + .5) / h_); d = down(np.stack([(pa[0] + X * pa[2]).ravel(), (pa[1] + Y * pa[3]).ravel(), np.zeros(X.size)], 1))[0].reshape(X.shape); k = A['kind'] != 255; e = np.linspace(0, 4600, 70); pal = np.full((70, 3), np.nan); var = np.full(70, np.nan)
    for i, q in enumerate(e):
        j = k & (abs(d - q) < 60)
        if j.sum() > 200: pal[i] = A['c'][j].mean(0); var[i] = (A['c'][j].mean(1).std() / A['c'][j].mean())
    ok = np.isfinite(var); return e, ndimage.gaussian_filter1d(np.stack([np.interp(e, e[ok], pal[ok, c]) for c in range(3)], 1), 1, axis=0), np.interp(e, e[ok], var[ok])
def comb(g, ax, ay, n):
    """a grain drawn out along the lines of a field of ways"""
    H, W = g.shape; J, I = np.meshgrid(np.arange(H, dtype=float), np.arange(W, dtype=float), indexing='ij'); o = g.copy()
    for s in (-1, 1):
        y, x = J.copy(), I.copy()
        for t in range(n): a = [y, x]; y = y + s * ndimage.map_coordinates(ay, a, order=1, mode='nearest'); x = x + s * ndimage.map_coordinates(ax, a, order=1, mode='nearest'); o += ndimage.map_coordinates(g, [y, x], order=1, mode='mirror') * (.5 + .5 * np.cos(np.pi * (t + 1) / (n + 1)))
    return (o - o.mean()) / o.std()
def runs_in(q, gx, gy, s, seed, at, n, to, rad, wander):
    """vessels across a cut: from a depth inwards (or in from the skin), each as points x, y (pixels) and radius (millimetres)"""
    r = rng(seed); j, i = np.where(abs(q - at) < 90); k = r.permutation(len(j))[:n]; x, y = i[k].astype(float), j[k].astype(float); L = r.uniform(*to, len(k)) / s; R = r.uniform(*rad, len(k)); w = r.normal(0, .3, len(k)); T = []; m = int(L.max())
    for t in range(m):
        a = [y, x]; dx, dy = ndimage.map_coordinates(gx, a, order=1, mode='nearest'), ndimage.map_coordinates(gy, a, order=1, mode='nearest'); w = w * .97 + r.normal(0, wander, len(w)); x = x + dx * np.cos(w) - dy * np.sin(w); y = y + dy * np.cos(w) + dx * np.sin(w); on_ = t < L; f = t / L; T.append(np.stack([x, y, R * np.where(on_, np.clip(1.15 - f, .12, 1), 0)], 1)[on_])
    return np.concatenate(T)
def tissue(q, P, s, seed):
    """a cut through brain, painted from how deep each place lies under the pia (q, micrometres): one even grey-pink ribbon, its layers hardly told apart (the tones of the cortex's own cut, br_cut.py), and the
    white core, a smooth ivory with the faintest grain along its fibres; small vessels in both, cut across or along. s: millimetres a pixel"""
    from br_cut import TONE
    nz = Noise(77); P3 = P.reshape(-1, 3).astype(F); fb = lambda f, n=3, o=0.: nz.fbm(P3 + o, f, n).reshape(q.shape); s1 = fb(1.3); b = ndimage.gaussian_filter(q, .9 / s); gy, gx = np.gradient(b); a = np.arctan2(gy, gx); ax, ay = np.cos(a), np.sin(a); r = rng(seed); g = r.normal(size=q.shape)
    d = q + 40 * s1; c = bands(np.clip(d.ravel(), 0, None), TONE).reshape(q.shape + (3,)); white = S_(THICK - 130, THICK + 210, d)[..., None]; line = np.exp(-((d - 1640) / 95) ** 2) + .55 * np.exp(-((d - 2060) / 80) ** 2); c = c * (1 + .055 * line)[..., None]; up = comb(ndimage.gaussian_filter(g, max(.5, .012 / s)), ax, ay, int(.30 / s)); fine = ndimage.gaussian_filter(r.normal(size=q.shape), max(.5, .012 / s)); fine /= fine.std(); c = c * (1 + .022 * up + .018 * fine + .035 * fb(.45, 3, 4.))[..., None]
    t = np.arctan2(ay + .55 * fb(.10, 2, 9.), ax + .55 * fb(.10, 2, 19.)); along = comb(ndimage.gaussian_filter(r.normal(size=q.shape), max(.5, .035 / s)), np.cos(t), np.sin(t), int(1.6 / s)); w = TONE[-1] * (1 + .008 * along + .012 * fine + .035 * fb(.16, 3, 31.))[..., None]; w = w * (1 - .10 * np.clip(fb(.22, 2, 51.), 0, 1))[..., None] ; c = c * (1 - white) + w * white
    H = .035 * along * white[..., 0] + .05 * fine; T = runs_in(q, ax, ay, s, seed + 1, 2700, int(q.size * s * s * .030), (1.0, 3.2), (.010, .026), .03); U = runs_in(q, ax, ay, s, seed + 2, 60, int(q.size * s * s * .10), (.5, 2.2), (.010, .022), .02); X, Y = np.meshgrid(np.arange(q.shape[1]), np.arange(q.shape[0]))
    for V, col, k in ((U, '#8a4640', .55), (T, '#6d2a2a', .70)): V = V * [s, s, 1]; ins, rad, _ = stamp(V, X * s, Y * s, s); cov = np.clip(ins * 3, 0, 1) * np.clip(rad * 2 / s, .1, 1) * k; c = c * (1 - cov[..., None]) + (lin(col) * (.6 + .6 * np.sqrt(ins)) [..., None] + .08 * (ins ** 6 * (rad > .016))[..., None]) * cov[..., None]; H = H + ins * .8 * (rad > .014)
    n = int(q.size * s * s * .55); j, i = r.integers(0, q.shape[0], n), r.integers(0, q.shape[1], n); k = q[j, i] > 30; dot = np.zeros(q.shape, F); np.add.at(dot, (j[k], i[k]), r.uniform(.5, 1, k.sum())); e = max(.6, .016 / s); dot = np.clip(ndimage.gaussian_filter(dot, e) * 6.283 * e * e, 0, 1) * min(1., .032 / s); c = c * (1 - .55 * dot)[..., None] + lin('#6d2a2a') * (.55 * dot)[..., None]; H = H - .5 * dot   # (vessels cut across: dark points)
    # the cells' bodies, as a grain of points by the layers' own numbers (br_cut.py draws them one by one where one comes near)
    n = int(q.size * s * s * 230); j, i = r.integers(0, q.shape[0], n), r.integers(0, q.shape[1], n); u = np.interp(q[j, i], np.array([0, .07, .11, .30, .50, .57, .76, .80, 1., 1.05, 1.3]) * THICK, [.02, .05, .62, .50, .78, 1., .74, .60, .52, .10, .05]); k = (q[j, i] > 20) & (r.random(n) < u); dot = np.zeros(q.shape, F); np.add.at(dot, (j[k], i[k]), r.uniform(.4, 1, k.sum())); e = max(.55, .010 / s); dot = np.clip(ndimage.gaussian_filter(dot, e) * 6.283 * e * e, 0, 1) * min(1., (.024 / s)) * .55; c = c * (1 - dot)[..., None] + lin('#c4a3ab') * dot[..., None]
    return c, ndimage.gaussian_filter(H, .7)
def as_wall(c, q):
    """the floor takes the wall's own tones, depth by depth, as they were at last packed (br_wall.py, ztone.npz)"""
    f = os.path.join(WORK, 'ztone.npz')
    if not os.path.exists(f): return c
    z = np.load(f); ok = ~np.isnan(z['c'][:, 0]); e = z['e'][ok]; t = z['c'][ok]; own = np.array([np.median(c[np.abs(q - k) < 80], 0) if (np.abs(q - k) < 80).sum() > 50 else [np.nan] * 3 for k in e]); g = ~np.isnan(own[:, 0]); r = ndimage.gaussian_filter1d(np.clip(t[g] / np.maximum(own[g], 1e-3), .3, 2.5), 1.5, axis=0, mode='nearest'); say('  the floor as the wall by', r[::9].round(2).tolist()); return c * np.stack([np.interp(q, e[g], r[:, i]) for i in range(3)], -1).astype(F)
def sway_(x, y, s):
    """a cut through something soft is never quite even: slow rises and falls, some two millimetres long, for the wet light to move over (in steps of the picture; s: millimetres a pixel)"""
    return (Noise(83).fbm(np.stack([x.ravel(), y.ravel(), 0 * x.ravel()], 1).astype(F), .42, 2).reshape(x.shape) * .10 / (.42 * s)).astype(F)
def groove(q, P, s, seed):
    """what fills a groove where a cut goes through it: the water's space with its fine threads and its vessels, cut across (q: how deep under the pia, so below nought here)"""
    nz = Noise(31); f = lambda k, n=3, o=0.: nz.fbm(P.reshape(-1, 3) + o, k, n).reshape(q.shape); t = -q; r = rng(seed); a, b = f(2.6, 3), f(3.4, 3, 40.); web = np.maximum(np.exp(-(a / .045) ** 2), .8 * np.exp(-(b / .04) ** 2)); k = S_(0, 700, t)[..., None]
    c = (lin('#64403f') * (1 - k) + lin('#38200f') * .5 * k + lin('#2f1a20') * .5 * k) * (1 + .5 * f(.9, 2, 9.))[..., None]; c = c + lin('#b08c82') * (web * .07 * S_(1500, 200, t))[..., None]; H = web * .1; j, i = np.where(t > 260); n = int((t > 260).sum() * s * s * .12) + 3; near_ = np.where((t > 260) & (t < 2600)); j, i = near_ if len(near_[0]) > 50 else (j, i)
    if len(j) > 50:
        for m in r.permutation(len(j))[:n]:
            R = min(r.uniform(.08, .20) + .22 * r.random() ** 4, t[j[m], i[m]] / 1e3 * .8) / s; ph, ec = r.uniform(0, 3.14), r.uniform(.70, .95); g = int(R * 1.3) + 2; y0, y1, x0, x1 = max(0, j[m] - g), min(q.shape[0], j[m] + g + 1), max(0, i[m] - g), min(q.shape[1], i[m] + g + 1); Y, X = np.mgrid[y0:y1, x0:x1]; dx, dy = X - i[m], Y - j[m]; d = np.hypot(dx * np.cos(ph) + dy * np.sin(ph), (dy * np.cos(ph) - dx * np.sin(ph)) / ec) / R + .05 * np.sin(3 * np.arctan2(dy, dx) + ph); art = r.random() < .5; w = S_(1.06, .94, d)[..., None]; u = lin('#5c1614' if art else '#35131c') * (.80 - .35 * (dx + dy) / R / 1.4 + .15 * r.normal(size=d.shape))[..., None]; u = u + .16 * np.exp(-((dx / R + .35) ** 2 + (dy / R + .38) ** 2) / .02)[..., None]; wall = (.75 * S_(.78 if art else .90, .90 if art else .97, d))[..., None]; c[y0:y1, x0:x1] = c[y0:y1, x0:x1] * (1 - w) + (u * (1 - wall) + lin('#a9776a') * wall) * w
    return c
def bumps(H, k): gy, gx = np.gradient(H); return norm(np.stack([-gx * k, gy * k, np.ones_like(H)], -1))
def chart_y(x, z):
    """how high the painted skin stands over a place, and where on the chart it is"""
    h0 = ground()[1]; y = np.zeros_like(x)
    for _ in range(12): u, v, _h = lay(np.stack([x, y, z], -1)); h = on(h0, np.clip(u, -80, 80), np.clip(v, -80, 80)); P = lift(u, v, h); y = y * .4 + .6 * (P[..., 1] + 0 * x)
    return y, u, v
def opening(px=1150):
    """the outline on the chart (its reach from the middle, by angle), the bank (places, ways), the pictures of floor and bank with their light in them"""
    from scipy.interpolate import splprep, splev
    H = Left(); f3 = lambda P: H.at(H.phi, to_g(P.reshape(-1, 3))).reshape(P.shape[:-1]); L = np.linspace(0, 1, len(LINE)); t, _ = splprep(LINE.T, s=.3, k=3); q = np.stack(splev(np.linspace(0, 1, 2000), t), 1); l = np.r_[0, np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))]; n = 181; C = np.stack([np.interp(np.linspace(0, l[-1], n), l, q[:, i]) for i in (0, 1)], 1); C[[0, -1], 1] = 0; d = np.gradient(C, axis=0); d = np.stack([d[:, 1], -d[:, 0]], 1); d /= np.linalg.norm(d, axis=1, keepdims=True); d *= np.sign(((C - [CX, CZ]) * d).sum(1).mean())
    for _ in range(3): d = ndimage.gaussian_filter1d(d, 2, axis=0, mode='nearest'); d /= np.linalg.norm(d, axis=1, keepdims=True)
    d[0], d[-1] = (1, 0), (-1, 0); r = np.linspace(0, 4.2, 43); R = np.zeros(n)
    for i in range(n): x, z = C[i, 0] + r * d[i, 0], C[i, 1] + r * d[i, 1]; y, _, _ = chart_y(x, z); k = f3(np.stack([x, y - .1, z], -1)) < .30; R[i] = r[np.argmax(k)] if k.any() else 1.2
    R = ndimage.gaussian_filter1d(ndimage.median_filter(R, 9, mode='nearest'), 5, mode='nearest'); X, Z = C[:, 0] + R * d[:, 0], C[:, 1] + R * d[:, 1]; Z = np.maximum(Z, 0); Y, u, v = chart_y(X, Z); say('the opening: outline', round(l[-1], 1), 'mm; from the grooves to the banks', np.percentile(R, [5, 50, 95]).round(2), 'the skin there', np.round(Y[::20], 1).tolist())
    th = np.arctan2(v - CZ, u - CX); rr = np.hypot(u - CX, v - CZ); a = (np.arange(512) + .5) / 512 * 2 * np.pi - np.pi; o = np.argsort(th); tab = np.interp(a, th[o], rr[o], period=2 * np.pi)
    m = 17; tt = np.linspace(0, 1, m) ** 1.25; fy = floor_y(Z); Yb = Y[:, None] + (np.minimum(fy, Y - .02) - .35 - Y)[:, None] * tt; rb = np.zeros((n, m)); cut = np.zeros((n, m), bool)
    for j in range(m): Q = np.stack([C[:, None, 0] + r * d[:, None, 0], np.repeat(Yb[:, j:j + 1], len(r), 1), C[:, None, 1] + r * d[:, None, 1]], -1); k = f3(Q) < 0; cut[:, j] = k[:, 0]; rb[:, j] = np.where(k.any(1), r[np.argmax(k, 1)], 4.2)
    rb = np.minimum(rb, R[:, None]); rb = ndimage.gaussian_filter(ndimage.median_filter(rb, 5, mode='nearest'), (2.2, 1.0), mode='nearest'); w = S_(0, .28, tt); rb = R[:, None] * (1 - w) + rb * w; B = np.stack([C[:, None, 0] + rb * d[:, None, 0], Yb, np.maximum(C[:, None, 1] + rb * d[:, None, 1], 0)], -1)
    ix = [(i * m + j, i * m + j + 1, (i + 1) * m + j) for i in range(n - 1) for j in range(m - 1)] + [((i + 1) * m + j, i * m + j + 1, (i + 1) * m + j + 1) for i in range(n - 1) for j in range(m - 1)]; bank = Mesh(B.reshape(-1, 3), np.array(ix)); bank.normals(); bank.idx = bank.idx if (bank.nrm.reshape(n, m, 3)[:, m // 2][:, [0, 2]] * d).sum() < 0 else bank.idx[:, ::-1].copy(); bank.normals()
    # the floor and the face behind it
    W, D = 110, 82; gx, gz = np.meshgrid(FL[0] + np.linspace(0, 1, W + 1) * FL[2], np.maximum(FL[1] + np.linspace(0, 1, D + 1) * FL[3], 0)); a_ = (np.arange(D)[:, None] * (W + 1) + np.arange(W)[None]).ravel(); fl = Mesh(np.stack([gx, floor_y(gz), gz], -1).reshape(-1, 3), np.concatenate([np.stack([a_, a_ + W + 1, a_ + 1], 1), np.stack([a_ + 1, a_ + W + 1, a_ + W + 2], 1)])); fl.normals(); xs = np.linspace(-14, 12, 120); top = chart_y(xs, 0 * xs)[0]; face = Mesh(np.concatenate([np.stack([xs, top, 0 * xs - .02], 1), np.stack([xs, 0 * xs - 12, 0 * xs - .02], 1)]), np.concatenate([np.stack([np.arange(119), np.arange(119) + 120, np.arange(119) + 1], 1), np.stack([np.arange(119) + 1, np.arange(119) + 120, np.arange(119) + 121], 1)])); face.normals()
    for e_ in (bank, fl): bake(e_, Scene([bank, fl, face]), np.array([-.52, .72, .46]), rays=128, reach=9, soft=.22, thick=2, eps=.04, key_rays=32); even(e_, 'ao', 2); even(e_, 'key', 2)
    lit = lambda e_, s_: (.30 + .55 * e_.at['ao'] ** 1.2 + .42 * e_.at['key'] * np.clip((e_.nrm * norm(np.array([-.52, .72, .46]))).sum(1), 0, 1)).reshape(s_)
    # the floor's picture
    h_ = int(round(px * FL[3] / FL[2])); s = FL[2] / px; x, z = np.meshgrid(FL[0] + (np.arange(px) + .5) * s, FL[1] + (np.arange(h_) + .5) * s); P = np.stack([x, floor_y(z), z], -1); q = -ndimage.gaussian_filter(f3(P), .16 / s) * 1e3; c, Hh = tissue(q, P, s, 21); c = as_wall(c, q); csf = S_(40, -60, q); c = c * (1 - csf[..., None]) + (groove(q, P, s, 5) if (q < -40).any() else 0) * csf[..., None]; c = c * (1 - .45 * np.exp(-np.abs(q) / 110))[..., None]; Fl = c * ndimage.map_coordinates(lit(fl, (D + 1, W + 1)), [(z - FL[1]) / FL[3] * D, (x - FL[0]) / FL[2] * W], order=1, mode='nearest')[..., None]; Fn = bumps(Hh + sway_(x, z, s), .42)
    # the bank's: the neighbour's pia with its vessels; where the grooves end, the cut goes through tissue
    bw, bh = 1500, 230; s = l[-1] / bw; at = [np.repeat((np.arange(bh)[:, None] + .5) / bh, bw, 1), np.repeat((np.arange(bw)[None] + .5) / bw * (n - 1), bh, 0)]; tj = np.interp(at[0], tt, np.arange(m)); P = np.stack([ndimage.map_coordinates(B[..., k], [at[1], tj], order=1) for k in range(3)], -1); C2 = np.stack([np.interp(at[1], np.arange(n), C[:, 0]), P[..., 1], np.interp(at[1], np.arange(n), C[:, 1])], -1); q = -f3(C2) * 1e3; ct = S_(-60, 120, ndimage.gaussian_filter(q, 2)); G3 = to_g(P.reshape(-1, 3)).astype(F); gb = lambda sd, f, n_: Noise(sd).fbm(G3, f, n_).reshape(P.shape[:2]); mix = lambda a, b, t_: a * (1 - np.clip(t_, 0, 1)[..., None]) + b * np.clip(t_, 0, 1)[..., None]; Lc = lambda k: lin(k)[None, None]
    c = mix(Lc('#c79f8d'), Lc('#dcc0ae'), .5 + .9 * gb(5, .035, 3)); c = mix(c, Lc('#b5665a'), .22 + .50 * gb(8, .06, 3)); c = c * (1 + .10 * gb(8, .30, 3))[..., None]; t2, _ = tissue(np.maximum(q, 0), P, s, 33); c = mix(c, t2, ct); g = rng(9); V = []
    for i in range(13):   # (veins and arteries of the bank come over its edge and part on their way down)
        S0 = [(g.uniform(0, l[-1]), 0., g.uniform(-.35, .35), g.uniform(.03, .09), i % 2)]
        while S0:
            x_, y_, w_, r_, k_ = S0.pop(); m_ = g.uniform(1.2, 3.4); j = np.arange(0, m_, .03); p = np.stack([x_ + np.cumsum(np.sin(w_ + np.cumsum(g.normal(0, .06, len(j))))) * .03, y_ + j * np.cos(w_), r_ * (1 - .35 * j / m_), 0 * j + k_], 1); V.append(p)
            if p[-1, 1] < 5.5 and r_ > .035: S0 += [(p[-1, 0], p[-1, 1], w_ + g.uniform(.2, .8), r_ * .72, k_), (p[-1, 0], p[-1, 1], w_ - g.uniform(.2, .8), r_ * .6, k_)]
    V = np.concatenate(V); deep = (Yb[:, :1] - Yb); dm = ndimage.map_coordinates(deep, [at[1], tj], order=1); xm = at[1] / (n - 1) * l[-1]; Hb = 0
    for k_, col in ((0, '#8f2620'), (1, '#4a1f2c')): T = V[V[:, 3] == k_][:, :3]; ins, rad, _ = stamp(T, xm, dm, s); cov = np.clip(ins * 3, 0, 1) * np.clip(rad * 2 / s, .1, 1) * (1 - ct) * .62; c = mix(c, Lc(col) * (.7 + .5 * np.sqrt(ins))[..., None], cov); Hb = Hb + ins * rad * 14
    c = c * (1 - .62 * S_(.4, 7, dm) * (1 - ct))[..., None]; Bk = c * ndimage.map_coordinates(lit(bank, (n, m)), [at[1], tj], order=1)[..., None]; Bn = bumps(ndimage.gaussian_filter(Hb + .5 * gb(8, .9, 2), .7), .5)
    say('  its floor', Fl.shape, 'its bank', Bk.shape); K = [round(float(v_), 4) for v_ in l[-1:]]
    return dict(tab=tab, bank=B, bn=bank.nrm.reshape(n, m, 3), top=Y, tu=u, tv=v, tt=tt, fl=Fl, fn=Fn, bk=Bk, bkn=Bn)
if __name__ == '__main__':
    R = opening(); np.savez(os.path.join(WORK, 'open.npz'), **R); o = os.environ.get('BR_LOOK')
    if o: save(R['fl'], os.path.join(o, 'oF.png')); save(R['bk'], os.path.join(o, 'oB.png'))
