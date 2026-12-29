"""The cortex by depth: one picture of the brain's rim, as wide as it may be repeated (WIDE), from the skin down into the white core (DEEP), as a fresh cut shows it with the light going a little way
into it. Its cells are ours, grown from published numbers (notes/br_block.md): six layers told apart by the size, the kind and the number of their cells. The cut across the fold (br_slice.py) wears it:
along the rim it runs with the skin, across it with the depth.   python br_rind.py [width in pixels]   -> $BR_WORK/rind.npz, and with BR_LOOK a picture to look at
Drawn as round cones straight from above into a depth picture (no ray tracing: 60,000 cells in seconds), then lit from that depth. Lengths: micrometres; x along the skin, y the depth, z 0 at the cut, below it negative."""
from br_grow import *
from scipy import ndimage
from PIL import Image
WIDE, DEEP = 4096., 3280.; THICK = 2900.
LAYER = np.array([0, .095, .175, .50, .575, .77, 1.])   # (I to VI, shares of the rim)
S_ = smoothstep
F4 = np.float32
@nb.njit(cache=True, parallel=True, fastmath=True)
def splat(A, B, RA, RB, C, K, W, H, s, Z, N, Q, G, bands, lift):
    """round cones A to B, thick RA to RB, into a depth picture (W x H, s pixels a micrometre, round in x): what stands over the cut (z > 0) is cut away and shows its flat inside. K: a kind a cone (kept where it wins)"""
    m = len(A); rows = H // bands + 1
    for b in nb.prange(bands):
        y0, y1 = b * rows, min(H, (b + 1) * rows)
        for i in range(m):
            r = max(RA[i], RB[i]) * s + .75; ax, ay, bx, by = A[i, 0] * s, A[i, 1] * s, B[i, 0] * s, B[i, 1] * s; lo = min(ay, by) - r; hi = max(ay, by) + r
            if hi < y0 or lo > y1: continue
            j0 = max(y0, int(np.floor(lo))); j1 = min(y1, int(np.ceil(hi)) + 1); i0 = int(np.floor(min(ax, bx) - r)); i1 = int(np.ceil(max(ax, bx) + r)) + 1; dx, dy = bx - ax, by - ay; l2 = dx * dx + dy * dy + 1e-9; az, bz = A[i, 2] * s, B[i, 2] * s
            for j in range(j0, j1):
                for k in range(i0, i1):
                    px, py = k + .5 - ax, j + .5 - ay; t = (px * dx + py * dy) / l2; t = 0. if t < 0 else 1. if t > 1 else t; q = (RA[i] + (RB[i] - RA[i]) * t) * s; ex, ey = px - t * dx, py - t * dy; d2 = ex * ex + ey * ey; thin = q
                    if q < .6: q = .6
                    if d2 >= q * q: continue
                    h = (q * q - d2) ** .5; zc = az + (bz - az) * t; z = zc + h; w = k % W; cut = 0.
                    if z > 0:
                        if zc - h >= 0: continue
                        z = 0.; cut = 1.
                    z = z + lift[i] * .001
                    if z > Z[j, w]:
                        cov = 1. if thin >= .6 else thin / .6; Z[j, w] = z
                        N[j, w, 0] = 0. if cut else ex / q; N[j, w, 1] = 0. if cut else ey / q; G[j, w] = K[i] + (100 if cut else 0)
                        for c in range(3): Q[j, w, c] = Q[j, w, c] * (1 - cov) + C[i, c] * cov
class Cones:
    def __init__(s): s.a, s.b, s.ra, s.rb, s.c, s.k, s.l = [], [], [], [], [], [], []
    def add(s, a, b, ra, rb, c, k, lift=0.): n = len(a); f = lambda v, w=None: np.broadcast_to(np.asarray(v, F4), (n,) if w is None else (n, w)).copy(); s.a.append(f(a, 3)); s.b.append(f(b, 3)); s.ra.append(f(ra)); s.rb.append(f(rb)); s.c.append(f(c, 3)); s.k.append(np.broadcast_to(np.asarray(k, np.int32), (n,)).copy()); s.l.append(f(lift))
    def lines(s, W, c, k, lift=0.):
        """walks (br_grow.py) as cones"""
        P, off, R = W[0], W[1], W[2]; n = np.diff(off); on = np.ones(len(P), bool); on[off[1:] - 1] = False; i = np.where(on)[0]; m = np.repeat(np.arange(len(n)), n)[i]; s.add(P[i], P[i + 1], R[i], R[i + 1], np.asarray(c)[m] if np.ndim(c) == 2 else c, np.asarray(k)[m] if np.ndim(k) == 1 else k, lift)
    def all(s): return [np.concatenate(v) for v in (s.a, s.b, s.ra, s.rb, s.c, s.k, s.l)]
def by_depth(d, vals, soft=.016):
    x = np.asarray(d) / THICK; v = np.array([np.atleast_1d(a) for a in vals], float); o = np.broadcast_to(v[0], x.shape + (v.shape[1],)).copy()
    for i, b in enumerate(LAYER[1:]): w = S_(b - soft, b + soft, x)[..., None]; o = o * (1 - w) + v[i + 1] * w
    return o
# cells a cubic millimetre (thousands), half width (micrometres), share of round small nerve cells, share of spindles; the last: the white core (glia only)
DENS = [2.0, 46, 19, 74, 9.5, 21, 0]; HALF = [3.6, 5.2, 7.4, 4.1, 10.2, 6.4, 3.6]; ROUND = [.9, .25, .12, .85, .14, .22, 1]; SPIN = [0, 0, 0, 0, .04, .42, 0]; GLIA = [16, 9, 8, 9, 10, 14, 46]
def spread(r, n, gap, zs):
    """n places in the slab, none nearer to another than its gap (round in x)"""
    P = np.stack([r.uniform(0, WIDE, n), r.uniform(8, DEEP, n), r.uniform(*zs, n)], 1); return P
def cells(seed, zs=(-74, 9)):
    r = rng(seed); V = WIDE * DEEP * (zs[1] - zs[0]) * 1e-9; n = int(V * 130e3); P = spread(r, n, 0, zs); d = P[:, 1]; u = r.random(n) * 130; dn, dg = by_depth(d, DENS)[:, 0], by_depth(d, GLIA)[:, 0]
    col = .5 + .5 * np.cos(P[:, 0] * 2 * np.pi / (WIDE / 88) + 1.9 * np.sin(P[:, 0] * 2 * np.pi / WIDE * 5 + d / 420) + P[:, 2] / 26); dn = dn * np.where((d > .16 * THICK) & (d < THICK), .42 + 1.16 * col, 1); dn = dn * (1 - S_(.97, 1.04, d / THICK)) * S_(.075, .10, d / THICK) ** .5; ne = u < dn; gl = (u >= dn) & (u < dn + dg); k = ne | gl; P, d, ne = P[k], d[k], ne[k]; n = len(P); q = r.random(n)
    kind = np.where(ne, np.where(q < by_depth(d, ROUND)[:, 0], 2, np.where(q < (by_depth(d, ROUND) + by_depth(d, SPIN))[:, 0], 3, 0)), np.where(q < by_depth(d, [.7, .45, .4, .4, .35, .3, .12])[:, 0], 4, 5)); x = d / THICK; half = by_depth(d, HALF)[:, 0] * np.exp(r.normal(0, .17, n)); half *= np.where((kind == 0) & (x < .5), .80 + .75 * S_(.20, .49, x) ** 1.4, 1); half = np.where(kind == 2, np.where(x < .5, 4.4, np.where(x < .6, 4.3, 5.4)) * np.exp(r.normal(0, .13, n)), half); half = np.where(kind == 4, 3.9, np.where(kind == 5, 3.1, half)) * np.where(kind > 3, np.exp(r.normal(0, .10, n)), 1)
    big = (kind == 0) & (x > .615) & (x < .735) & (r.random(n) < .10 * (1 + np.sin(P[:, 0] / 210.))); half[big] = r.uniform(16, 25, big.sum())
    o = np.argsort(-half); P, d, kind, half, big = P[o], d[o], kind[o], half[o], big[o]; keep = apart(P.astype(np.float64), half * np.where(kind < 2, 1.15, 1.), 60., WIDE, DEEP); return dict(P=P[keep], d=d[keep], kind=kind[keep], half=half[keep], big=big[keep], key=mix_(np.arange(keep.sum()), seed))
@nb.njit(cache=True)
def apart(P, R, cell, WX, WY):
    """of two that stand in each other the smaller goes (they come sorted, the greatest first)"""
    nx, ny = int(WX / cell), int(WY / cell) + 1; first = np.full((nx, ny), -1, np.int64); nxt = np.full(len(P), -1, np.int64); keep = np.zeros(len(P), np.bool_)
    for i in range(len(P)):
        cx, cy = int(P[i, 0] / cell) % nx, int(P[i, 1] / cell); ok = True
        for a in range(cx - 1, cx + 2):
            for b in range(max(cy - 1, 0), min(cy + 2, ny)):
                j = first[a % nx, b]
                while j >= 0 and ok:
                    dx = P[i, 0] - P[j, 0]; dx -= WX * np.round(dx / WX); dy = P[i, 1] - P[j, 1]; dz = P[i, 2] - P[j, 2]
                    if dx * dx + dy * dy + dz * dz < (.98 * (R[i] + R[j])) ** 2: ok = False
                    j = nxt[j]
        if ok: keep[i] = True; nxt[i] = first[cx, cy]; first[cx, cy] = i
    return keep
def hue(names, r, n, p): c = np.stack([lin(q) for q in names]); return c[r.choice(len(names), n, p=np.array(p) / np.sum(p))]
def grow(seed=7):
    """bodies, trunks, tufts, small vessels, threads: all as cones"""
    r = rng(seed); C = cells(seed); S = Cones(); P, d, kind, h, big = (C[k] for k in ('P', 'd', 'kind', 'half', 'big')); n = len(P); say('cells', n, 'by kind', np.bincount(kind).tolist()); up = np.zeros((n, 3)); up[:, 1] = -1; tl = r.normal(0, .10, (n, 3)) * np.where(kind == 0, 1, np.where(kind == 3, 5., 20.))[:, None]; tl[:, 2] *= .6; Y = norm(up + tl)
    side = norm(np.cross(Y, r.normal(size=(n, 3)) * [.4, .4, 1])); W3 = np.cross(Y, side); base = hue(['#c99c8f', '#d8b29d', '#bf8f8a', '#e2c8b4', '#a98489'], r, n, [4, 3, 3, 1.2, 2.4]) * np.exp(r.normal(0, .20, (n, 1))); base = np.where((kind == 4)[:, None], lin('#77789a') * np.exp(r.normal(0, .12, (n, 1))), np.where((kind == 5)[:, None], lin('#94808f') * np.exp(r.normal(0, .15, (n, 1))), base)); base[big] = hue(['#efd0b8', '#e8bfa8'], r, big.sum(), [1, 1])
    at = lambda i, a, b, c=0.: P[i] + (side[i] * np.asarray(a).reshape(-1, 1) + Y[i] * np.asarray(b).reshape(-1, 1) + W3[i] * np.asarray(c).reshape(-1, 1)) * h[i, None]
    # pyramids: a body drawn out into its trunk, three to six branches from its foot
    i = np.where(kind == 0)[0]; o = np.zeros(len(i)); S.add(at(i, o, o - .20), at(i, o, o + .62), h[i] * .94, h[i] * .66, base[i], 1); S.add(at(i, o, o + .5), at(i, o, o + 1.9), h[i] * .70, h[i] * .30, base[i], 1); S.add(at(i, o, o + 1.8), at(i, o, o + 4.2), h[i] * .31, h[i] * .15, base[i] * .92, 1)
    for b in range(6):
        k = i[(r.random(len(i)) < (1. if b < 3 else .55))]; m = len(k); a = 2 * np.pi * (b / 5.5 + r.uniform(-.09, .09, m)); fall = r.uniform(-.95, -.02, m); ca, sa = np.cos(a), np.sin(a) * .8; q = at(k, ca * .42, -.36 + .15 * fall, sa * .42); v = norm(side[k] * ca[:, None] + W3[k] * sa[:, None] + Y[k] * fall[:, None] * .8); L = h[k] * r.uniform(4.5, 11., m); W = walks(q, v, L, h[k] * .40, np.maximum(h[k] * .05, .34), up[k] * -1, .0022, .10, 5., 40 + b, 2.6, .05); S.lines(W, base[k] * .92, 1)
        j_, p_, w_, rt, key = points_on(W, 1.1, .35, .8); S.lines(walks(p_, w_ + .8 * way_(key, 3), h[k][j_] * (1.5 + 3 * u_(key, 4)), rt * .7, .3, None, 0, .12, 5., key), base[k][j_] * .84, 1)
    # round ones, spindles, glia
    i = np.where(kind == 2)[0]; o = np.zeros(len(i)); S.add(at(i, o, o - .12), at(i, o, o + .14), h[i], h[i] * .97, base[i], 2)
    for b in range(4): k = i[r.random(len(i)) < .75]; v = norm(r.normal(size=(len(k), 3))); S.add(P[k] + v * h[k, None] * .6, P[k] + v * h[k, None] * r.uniform(2.2, 4.2, (len(k), 1)), h[k] * .32, .4, base[k] * .85, 2)
    i = np.where(kind == 3)[0]; o = np.zeros(len(i)); S.add(at(i, o, o - .7), at(i, o, o + .7), h[i] * .72, h[i] * .72, base[i], 3); S.add(at(i, o, o + .7), at(i, o, o + 3.6), h[i] * .55, h[i] * .13, base[i] * .93, 3); S.add(at(i, o, o - .7), at(i, o, o - 3.4), h[i] * .55, h[i] * .12, base[i] * .93, 3)
    i = np.where(kind == 4)[0]; S.add(P[i], P[i] + [0, .01, 0], h[i], h[i] * .98, base[i], 4)
    for b in range(9): v = norm(r.normal(size=(len(i), 3))); l = r.uniform(9, 24, (len(i), 1)); m_ = P[i] + v * l * .55 + r.normal(0, 1.2, (len(i), 3)); S.add(P[i] + v * 2.5, m_, .9, .5, base[i] * .8, 4); S.add(m_, P[i] + v * l + r.normal(0, 3., (len(i), 3)), .5, .25, base[i] * .72, 4)
    i = np.where(kind == 5)[0]; S.add(P[i], P[i] + [.01, 0, 0], h[i], h[i] * .98, base[i], 5)
    # trunks: from the large cells of III and V up into the bundles, and at the top a tuft
    big_ = (kind == 0) & (((d > .30 * THICK) & (d < .5 * THICK) & (r.random(n) < .34)) | (d > .58 * THICK) & (d < .78 * THICK) & (r.random(n) < .7) | (kind == 0) & (d > .79 * THICK) & (r.random(n) < .10)); i = np.where(big_)[0]; nb_ = 72; bx = (np.arange(nb_) + r.uniform(-.42, .42, nb_)) * WIDE / nb_; bz = r.uniform(-66, -6, nb_); T0 = P[i] + Y[i] * h[i, None] * 3.8; dx = (T0[:, 0][:, None] - bx[None] + WIDE / 2) % WIDE - WIDE / 2; j = np.argmin(np.abs(dx) + r.uniform(0, 26, dx.shape), 1); tx = T0[:, 0] - dx[np.arange(len(i)), j] + r.normal(0, 8.5, len(i)); tz = np.clip(bz[j] + r.normal(0, 7, len(i)), -60, 14); end = np.where(d[i] > .55 * THICK, r.uniform(.10, .22, len(i)), r.uniform(.07, .16, len(i))) * THICK; m = 26; u = np.linspace(0, 1, m); y = T0[:, 1:2] + (end[:, None] - T0[:, 1:2]) * u; w = S_(0, 1, np.clip((T0[:, 1:2] - y) / 260., 0, 1)); wv = lambda a, q: a * np.sin(y / q + r.uniform(0, 6.28, (len(i), 1))); X = T0[:, :1] * (1 - w) + tx[:, None] * w + wv(1.7, 31) * w + wv(4.5, 115) * w + wv(7., 330) * w; Zt = T0[:, 2:3] * (1 - w) + tz[:, None] * w + wv(1.6, 57) * w; R = np.maximum(h[i, None] * (.125 - .070 * u) * np.ones((1, m)), .55); tc = base[i] * r.uniform(.50, .82, (len(i), 1)); L3 = np.stack([X, y, Zt], -1); S.lines((L3.reshape(-1, 3), np.arange(len(i) + 1) * m, R.ravel()), tc, 6)
    e = L3[:, -1]; q = np.repeat(np.arange(len(i)), 3); v = np.stack([r.normal(0, .8, len(q)), -np.ones(len(q)) * .9, r.normal(0, .5, len(q))], 1); Wk = walks(e[q], v, r.uniform(90, 260, len(q)), .75, .4, np.tile([[0, -1., 0]], (len(q), 1)), .0012, .05, 14., 5); Wk[0][:, 1] = np.maximum(Wk[0][:, 1], 9 + 5 * np.sin(Wk[0][:, 0] / 17.)); S.lines(Wk, tc[q] * .9, 6)
    # the threads: level ones under the skin, bundles of sheathed cables between the cells of V and VI and in the core
    k = 1500; q = np.stack([r.uniform(0, WIDE, k), 14 + 210 * r.random(k) ** 1.4, r.uniform(-40, 2, k)], 1); S.lines(walks(q, np.stack([np.sign(r.random(k) - .5), r.normal(0, .06, k), r.normal(0, .05, k)], 1), r.uniform(150, 420, k), .55, .4, None, 0, .03, 16., 11), lin('#b99a9c') * r.uniform(.6, 1., (k, 1)), 7)
    k = 5200; b = r.integers(0, nb_, k); y0 = THICK * (1.10 - .62 * r.random(k) ** .8); q = np.stack([bx[b] + WIDE / nb_ * .5 + r.normal(0, 6.5, k), y0, r.uniform(-50, 0, k)], 1); S.lines(walks(q, np.stack([r.normal(0, .03, k), -np.ones(k), r.normal(0, .03, k)], 1), r.uniform(180, 520, k), .9, .7, np.tile([[0, -1., 0]], (k, 1)), .002, .02, 18., 12), lin('#c5ad9c') * r.uniform(.40, .75, (k, 1)), 7)
    k = 60000; q = np.stack([r.uniform(0, WIDE, k), r.uniform(10, THICK * 1.02, k), r.uniform(-60, 0, k)], 1); v = r.normal(size=(k, 3)) * [1, 1.25, .5]; S.lines(walks(q, v, r.uniform(18, 70, k), .42, .3, None, 0, .10, 9., 13), hue(['#8a6a72', '#7a5f70', '#9a7672', '#6d5a70'], r, k, [3, 2, 2, 1]) * r.uniform(.7, 1.15, (k, 1)), 7)
    vess(S, r); return S, C
def vess(S, r):
    """the finest vessels: a net between the cells; and a few that come straight down from the skin"""
    zs = (-60., 6.); gap = 96.; k = int(WIDE * DEEP * (zs[1] - zs[0]) / gap ** 3 * 1.5); Q = np.stack([r.uniform(0, WIDE, k), r.uniform(40, DEEP, k), r.uniform(*zs, k)], 1); wrap = lambda v: np.concatenate([v] + [v + [s * WIDE, 0, 0] for s in (-1, 1)]); 
    for _ in range(6): t = cKDTree(wrap(Q)); j = t.query(Q, k=7)[1][:, 1:]; dl = Q[:, None] - wrap(Q)[j]; l = np.linalg.norm(dl, axis=2, keepdims=True) + 1e-6; Q = Q + (dl / l * np.clip(gap - l, 0, None)).sum(1) * .2 * [1, 1, .4]; Q[:, 2] = np.clip(Q[:, 2], *zs)
    t = cKDTree(wrap(Q)); j = t.query(Q, k=4)[1][:, 1:]; a = np.repeat(np.arange(len(Q)), 3); b = j.ravel(); ok = (a < b % len(Q)) & (r.random(len(a)) < .8) & (b < 3 * len(Q)); a, b = a[ok], b[ok]; A, B = Q[a], wrap(Q)[b]; l = np.linalg.norm(B - A, axis=1); u = np.linspace(0, 1, 13)[None, :, None]; s1, s2 = norm(r.normal(size=A.shape)) * l[:, None] * .20, norm(r.normal(size=A.shape)) * l[:, None] * .09; L = A[:, None] * (1 - u) + B[:, None] * u + s1[:, None] * np.sin(np.pi * u) + s2[:, None] * np.sin(2 * np.pi * u); 
    for _ in range(12):
        q = np.zeros_like(Q); w = np.zeros(len(Q)); bb = b % len(Q); sh = np.stack([(b // len(Q) == 1) * -WIDE + (b // len(Q) == 2) * WIDE, 0 * b, 0 * b], 1); np.add.at(q, a, L[:, 1]); np.add.at(q, bb, L[:, -2] - sh); np.add.at(w, a, 1); np.add.at(w, bb, 1); q = np.where(w[:, None] > 0, q / np.maximum(w, 1)[:, None], Q); L[:, 0] = q[a]; L[:, -1] = q[bb] + sh; L[:, 1:-1] = .5 * L[:, 1:-1] + .25 * (L[:, :-2] + L[:, 2:])
    L[..., 2] = np.clip(L[..., 2], -70, 2); S.lines((L.reshape(-1, 3), np.arange(len(L) + 1) * 13, np.repeat(r.uniform(2.6, 3.4, len(L)), 13)), lin('#74302f') * r.uniform(.8, 1.1, (len(L), 1)), 8)
    k = 9; x = (np.arange(k) + r.uniform(-.3, .3, k)) * WIDE / k; art = r.random(k) < .45; deep = r.uniform(500, 1500, k); R0 = r.uniform(5, 8.5, k); W = walks(np.stack([x, 0 * x, r.uniform(-24, -6, k)], 1), np.tile([[0, 1., 0]], (k, 1)), deep, R0, 3.4, np.tile([[0, 1., 0]], (k, 1)), .004, .02, 14., 31, .8, .05); W[0][:, 2] = np.clip(W[0][:, 2], -34, -3); c = np.where(art[:, None], lin('#86302a'), lin('#54232f')); S.lines(W, c, 8)
    m, p, w, rt, key = points_on(W, deep / 170, .05, .95); O = walks(p, norm(np.stack([np.sign(u_(key, 3) - .5), .35 * u_(key, 4) + .1, .3 * (u_(key, 6) - .5)], 1)), 60 + 130 * u_(key, 5), np.clip(rt * .55, 2.8, 5), 2.8, None, 0, .05, 12., key); O[0][:, 2] = np.clip(O[0][:, 2], -40, -2); S.lines(O, c[m], 8)
# ------------------------------------------------------------- light, from the depth picture --
def G(a, s, wrap=True): return ndimage.gaussian_filter(a, s, mode=('nearest', 'wrap')) if a.ndim == 2 else np.stack([G(a[..., i], s) for i in range(a.shape[-1])], -1)
def tiled(seed, W, H, px, scale, stretch=1., n=4):
    """a noise that closes in x: read on a ring"""
    a = (np.arange(W) + .5) / W * 2 * np.pi; y = (np.arange(H) + .5) * px; R = W * px / (2 * np.pi); X = np.stack([np.broadcast_to(np.cos(a) * R, (H, W)), np.broadcast_to(np.sin(a) * R, (H, W)), np.broadcast_to((y / stretch)[:, None], (H, W))], -1).reshape(-1, 3).astype(F4); return Noise(seed).fbm(X, 1 / scale, n).reshape(H, W).astype(F4)
def lit(Z, N, Q, K, px, seed=3, glow=26.):
    """Z: micrometres under the cut; px: micrometres a pixel"""
    H, W = Z.shape; y = (np.arange(H) + .5) * px; far = Z < -200; ground = by_depth(y, [lin(c) for c in ('#6b4c56', '#573842', '#5a3b44', '#4f323e', '#644650', '#5c4049', '#d9c9ac')], .02)[:, None]; core = S_(THICK - 130, THICK + 150, y)[:, None]
    n1, n2, n3 = tiled(5, W, H, px, 210, 1), tiled(6, W, H, px, 34, 2.6), tiled(8, W, H, px, 11, 1.5, 3); streak = tiled(9, W, H, px, 26, 14.)
    g = ground * (1 + (.10 * n1 + .16 * n2 + .20 * n3) * (1 - .82 * core) + .20 * streak * (1 - .72 * core))[..., None]; b = np.where(far, -58 + 9 * n2 + 5 * n3, Z).astype(F4); Zs = b
    occ = 0
    for s, k in ((2.2, .30), (5., .32), (12., .26), (28., .16)): d = (G(Zs, s / px) - Zs) / s; occ = occ + k * np.clip(d, -.35, 1.6)
    ao = np.exp(-1.15 * np.clip(occ, -.12, None))
    lx, ly, lz = norm(np.array([-.56, -.60, .57])); sh = np.zeros_like(Zs); L = np.hypot(lx, ly)
    for t in np.geomspace(1.6, 60, 18): k, j = int(round(lx / L * t / px)), int(round(ly / L * t / px)); q = np.roll(Zs, (-j, -k), (0, 1)); sh = np.maximum(sh, np.clip((q - Zs - t * lz / L) / (1.2 + .22 * t), 0, 1))
    nz = np.sqrt(np.clip(1 - N[..., 0] ** 2 - N[..., 1] ** 2, 0, 1)); dif = np.clip((N[..., 0] * lx + N[..., 1] * ly + nz * lz + .30) / 1.30, 0, 1); dif = np.where(far, .62, dif); rim = np.where(far, 0, (1 - nz) ** 2.5)
    cut = K >= 100; body = np.where(far[..., None], g, Q); face = cut & (K % 100 <= 3); body = np.where(face[..., None], body * .80 + lin('#c98f88') * .10, body)
    e = (.30 * ao + .95 * dif * (1 - .80 * sh) * (.45 + .55 * ao))[..., None] * np.array([1.06, 1.0, .93]) ; c = body * e; c = c + (body ** .7) * np.array([1., .55, .42]) * (.055 * ao + .10 * rim * (1 - .5 * sh))[..., None]
    fog = np.exp(np.clip(Zs, -90, 0) / glow)[..., None]; dk = g * .80; c = np.where(far[..., None], g * (.62 + .38 * ao)[..., None] * .92, c * fog + dk * (1 - fog) * (.75 + .25 * ao)[..., None]); return c.astype(F4), cut
def nuclei(S, C, Q, K, s):
    """where a nerve cell is cut through its middle, its nucleus and the dark point in it show"""
    P, h, kind = C['P'], C['half'], C['kind']; i = np.where((kind < 4) & (P[:, 2] > -h * .55) & (h > 3.4))[0]; H, W = K.shape
    for a in i:
        rn = h[a] * (.52 if kind[a] == 0 else .66) ; rn = (max(rn * rn - (P[a, 2]) ** 2, 0)) ** .5; 
        if rn < 1.2: continue
        x, y = P[a, 0] * s, (P[a, 1] + .06 * h[a]) * s; g = int(rn * s) + 2; X = np.arange(int(x) - g, int(x) + g + 1); Y = np.arange(max(0, int(y) - g), min(H, int(y) + g + 1)); dd = np.hypot(X[None] + .5 - x, (Y[:, None] + .5 - y) * .92) / s; ix = np.ix_(Y, X % W); on = K[ix] >= 100; w = S_(rn * 1.05, rn * .62, dd) * on; nu = S_(rn * .30, rn * .12, np.hypot(X[None] + .5 - x - .25 * rn * s, Y[:, None] + .5 - y - .15 * rn * s) / s) * on; q = Q[ix]; w = (w * (.34 if h[a] > 8 else .22))[..., None]; q = q * (1 - w) + lin('#f4e6da') * w; Q[ix] = q * (1 - .42 * nu[..., None])
def drawn(a, C, W, H, s, px_, core=True):
    Z = np.full((H, W), -1e4, F4); N = np.zeros((H, W, 2), F4); K = np.zeros((H, W), np.int32); Q = np.zeros((H, W, 3), F4); Q[:] = lin('#5a3b44'); o = np.argsort(a[0][:, 2] + a[1][:, 2]); a = [v[o] for v in a]; splat(*[v.astype(np.float64) if v.dtype != np.int32 else v for v in a[:6]], W, H, s, Z, N, Q, K, 64, a[6].astype(np.float64)); Z = Z / s; Z[Z < -300] = -1e4; return Z, N, Q, K
SPLIT = -21.
def make(px=2048, ss=2, seed=7):
    """what lies near the cut, sharp; what lies deeper, softer and dimmer under it, as a lens sees a thick slice"""
    W, H = px * ss, int(px * ss * DEEP / WIDE); s = W / WIDE; S, C = grow(seed); a = S.all(); say('cones', len(a[0])); z = np.maximum(a[0][:, 2], a[1][:, 2]); up_ = z > SPLIT
    Z, N, Q, K = drawn([v[~up_] for v in a], C, W, H, s, px); d, _ = lit(np.where(Z > -200, Z - SPLIT * .5, Z), N, Q, K, 1 / s, glow=40.); d = G(d, 1.5 * s); d = d * .5 + G(d, 3.4 * s) * .5; say('the deep part')
    Z, N, Q, K = drawn([v[up_] for v in a], C, W, H, s, px); r = tiled(15, W, H, 1 / s, 3.2, 1., 2); r2 = tiled(16, W, H, 1 / s, 9., 1., 2); nuclei(S, C, Q, K, s); Q = Q * (1 + (.16 * r + .10 * r2) * (K % 100 <= 3))[..., None]; c, cut = lit(Z, N, Q, K, 1 / s); on = ndimage.gaussian_filter((Z > -200).astype(F4), .7)[..., None]; under = np.exp(-1.0 * np.clip(G(np.where(Z > -200, 1., 0.).astype(F4), 5 * s), 0, 1))[..., None]; c = d * (1 - on) * (.62 + .38 * under) + c * on; say('lit'); b = G(c, 9 * s); c = c * .90 + b * .12
    f = lambda v: v.reshape(H // ss, ss, W // ss, ss, -1).mean((1, 3)); h = np.maximum(Z, -60); return f(c), f(h)[..., 0], f(N * (Z > -200)[..., None])
if __name__ == '__main__':
    px = int(sys.argv[1]) if len(sys.argv) > 1 else 2048; c, h, n = make(px); W_ = os.environ['BR_WORK']; np.savez(os.path.join(W_, 'rind.npz'), c=c.astype(np.float16), h=h.astype(np.float16), n=n.astype(np.float16)); im = Image.fromarray((np.sqrt(np.clip(c, 0, 1)) * 255 + .5).astype(np.uint8)); im.save(os.path.join(W_, 'rind.png')); say('kept', c.shape, 'mean', np.sqrt(c.mean((0, 1))).round(2))
