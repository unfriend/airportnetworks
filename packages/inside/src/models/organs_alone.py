"""The organs that come forward, modelled by ourselves where the atlas has only a rough or a torn form: kidneys with their glands and the great vessels, the spleen, the womb with tubes, ovaries and folds, his bladder and prostate.
Our own shapes after the textbooks' measures (Gray's Anatomy 42nd ed.; kidney 105 x 56 x 38 mm, the right one a little lower; adrenals 45 x 25 x 6; spleen 112 x 68 x 38, its upper edge notched; womb 78 x 50 x 37, tubes 100,
ovaries 32 x 18 x 13; prostate 44 x 32 x 30, seated on the bladder's neck), stood where the Human Reference Atlas (CC BY 4.0) has them. All in the frame the organs are made in (mm; +x the person's left, y up, z the front).
Each function gives [(paint's name, skin)]; at gone: how far a place has faded (vessels and cords do not end in a cut, they thin out into the dark); at dark: inside a hollow end; at dye: another colour laid over (r g b, how much)."""
from organs_base import *
from organs_way import along
no = Noise(83); V3 = lambda *a: np.array(a, F)
def bend(P, sm=9): q = along(np.asarray(P, float), 1.0); q = np.column_stack([ndi.gaussian_filter1d(q[:, i], sm, mode='nearest') for i in range(4)]); return along(q, 1.0)
def ell(X, c, r): q = (X - np.array(c, F)) / np.array(r, F); l = np.linalg.norm(q, axis=-1); return (l - 1) * l / np.maximum(np.linalg.norm(q / np.array(r, F), axis=-1), 1e-6)
def turned(X, c, a, b, g=0):   # X as seen from a thing that stands at c and is turned by a about the upright, then b about the axis from right to left, then g about the axis to the front (degrees)
    q = X - np.array(c, F); a, b, g = np.radians([a, b, g]); M = np.array([[np.cos(a), 0, np.sin(a)], [0, 1, 0], [-np.sin(a), 0, np.cos(a)]]) @ np.array([[1, 0, 0], [0, np.cos(b), -np.sin(b)], [0, np.sin(b), np.cos(b)]]) @ np.array([[np.cos(g), -np.sin(g), 0], [np.sin(g), np.cos(g), 0], [0, 0, 1]]); return q @ M.astype(F), M
def cord(P, sm=5, a=0, b=0, sides=10, tip=.45, caps=True, step=2.0):
    """A soft cord or vessel along the rows x y z radius; it fades over a mm at its beginning and over b mm at its end, and thins there to the share tip."""
    q = bend(P, sm); q = along(q, step); l = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(q[:, :3], axis=0), axis=1))]); g = np.maximum(1 - l / a if a else 0 * l, 1 - (l[-1] - l) / b if b else 0 * l).clip(0, 1); q[:, 3] *= 1 - (1 - tip) * g ** 1.5
    m = tube(q[:, :3], q[:, 3], sides=sides, caps=caps); i = cKDTree(q[:, :3]).query(m.pos)[1]; m.set(gone=smoothstep(0, .92, g[i]).astype(F)); return m
def sheet(P, th, wrap=False):
    """A thin skin with two sides over a net of places (rows x columns x 3), th thick; its rim closed. wrap: the columns run round."""
    P = np.asarray(P, float); m, n = P.shape[:2]; e = lambda ax: np.gradient(P, axis=ax); du = (np.roll(P, -1, 1) - np.roll(P, 1, 1)) / 2 if wrap else e(1); N = norm(np.cross(du, e(0))); th = np.broadcast_to(th, (m, n))[..., None] / 2; V = np.concatenate([P + N * th, P - N * th]).reshape(-1, 3); c = n if wrap else n - 1; T = []
    for s, o in ((0, 1), (1, -1)): r = np.arange(m - 1)[:, None]; j = np.arange(c)[None]; x = (s * m + r) * n + j; y = (s * m + r) * n + (j + 1) % n; T += [np.stack([x, y, x + n], -1).reshape(-1, 3)[:, ::o], np.stack([y, y + n, x + n], -1).reshape(-1, 3)[:, ::o]]
    j = np.arange(c); k = (j + 1) % n; hi = m * n
    for r, o in ((0, -1), (m - 1, 1)): x, y = r * n + j, r * n + k; T += [np.column_stack([x, y, x + hi])[:, ::o], np.column_stack([y, y + hi, x + hi])[:, ::o]]
    if not wrap:
        i = np.arange(m - 1)
        for q, o in ((0, 1), (n - 1, -1)): x, y = i * n + q, (i + 1) * n + q; T += [np.column_stack([x, y, x + hi])[:, ::o], np.column_stack([y, y + hi, x + hi])[:, ::o]]
    x = Mesh(V.astype(F), np.concatenate(T)); v = x.pos[x.idx[:2 * c * (m - 1)]]; w = (np.cross(v[:, 1] - v[:, 0], v[:, 2] - v[:, 0]) * N.reshape(-1, 3)[x.idx[:2 * c * (m - 1), 0]]).sum(1).mean(); return x if w > 0 else Mesh(x.pos, x.idx[:, ::-1])
def grad(f, p, e=.7): p = np.asarray(p, F); q = np.eye(3, dtype=F) * e; return norm(np.array([f((p + a)[None])[0] - f((p - a)[None])[0] for a in q]))
def seat(f, p, r=0, n=6):   # a place moved onto the skin of f (r above it)
    p = np.asarray(p, float)
    for _ in range(n): p = p - grad(f, p) * (float(f(p[None].astype(F))[0]) - r)
    return p
def creep(f, p, d, length, r, R, forks=2, wig=.25, every=14, sink=.35, least=.22):
    """A vessel that creeps over the skin of f from p on towards d, winds, forks and thins out: [rows x y z radius]."""
    out = []; todo = [(np.asarray(p, float), np.asarray(d, float), length, r, forks)]
    while todo:
        p, d, l, r, k = todo.pop(0); L = []; s = 0; ph = R.uniform(0, 6.3); nx = R.uniform(.5, 1) * every
        while s < l:
            n = grad(f, p); d = norm(d - n * (d @ n)); a = wig * np.cos(s / 4.5 + ph) + R.normal() * .05; d = norm(d * np.cos(a * .5) + np.cross(n, d) * np.sin(a * .5)); w = max(r * (1 - .75 * s / l), least); L.append([*p, w]); p = seat(f, p + d * 1.8, w * (1 - 2 * sink), 2); s += 1.8
            if k and s > nx and s < l * .8: g = R.choice([-1, 1]); t = g * R.uniform(.5, .95); todo.append((p, d * np.cos(t) + np.cross(n, d) * np.sin(t), (l - s) * R.uniform(.55, .95), w * R.uniform(.55, .8), k - 1)); d = d * np.cos(g * .2) - np.cross(n, d) * np.sin(g * .2); nx = s + R.uniform(.6, 1.3) * every
        if len(L) > 4: out.append(np.array(L))
    return out
def vines(L, sides=5): return join([tube(q[:, :3], q[:, 3], sides=sides if q[0, 3] > .5 else 4, caps=False) for q in L])
def trunks(L, tris, k=3.0, h=1.0, rough=.25):
    """Vessels that fork without a seam: lines [(rows x y z radius, mm faded at the beginning, at the end, smoothing)] as one skin."""
    Q = []
    for P, a, b, sm in L: q = along(bend(P, sm), 1.0); l = np.arange(len(q)) * 1.0; g = np.maximum(1 - l / a if a else 0 * l, 1 - (l[-1] - l) / b if b else 0 * l).clip(0, 1); q[:, 3] *= 1 - .5 * g ** 1.5; Q.append((q, g, cKDTree(q[:, :3])))
    al = np.concatenate([q for q, _, _ in Q]); lo, hi = al[:, :3].min(0) - 14, al[:, :3].max(0) + 14
    def f(X):
        s_ = X.shape[:-1]; X = X.reshape(-1, 3); d = np.full(len(X), 30.0, F)
        for q, _, t in Q: a, i = t.query(X, distance_upper_bound=24); i = np.minimum(i, len(q) - 1); d = smin(d, np.where(np.isfinite(a), a - q[i, 3], 24).astype(F), k)
        return (d + rough * no.fbm(X / 9, 1.0, 2)).reshape(s_).astype(F)
    m = solid(f, lo, hi, h, tris); D = np.stack([np.where(np.isfinite(a), a - q[np.minimum(i, len(q) - 1), 3], 99) for q, _, t in Q for a, i in [t.query(m.pos)]]); j = D.argmin(0); g = np.zeros(len(m.pos), F)
    for n, (q, g_, t) in enumerate(Q): w = j == n; g[w] = g_[t.query(m.pos[w])[1]] if w.any() else 0
    m.set(gone=smoothstep(0, .92, g).astype(F)); return m
def dyed(m, col, w): m.set(dye=np.column_stack([np.broadcast_to(lin(col) if isinstance(col, str) else col, (len(m.pos), 3)), np.broadcast_to(w, len(m.pos))]).astype(F)); return m

# ------------------------------------------------------------------ lungs --
LUN = dict(   # each lung: where its inner side and its base lie, how wide, high and deep it is, where the middle of its depth lies
    w=dict(R=(-20, 1160, 100, 214, 74, -8), L=(14, 1154, 96, 222, 72, -8)), m=dict(R=(-14, 1284, 112, 236, 82, -4), L=(26, 1288, 106, 242, 80, -4)))
def lung(k, side):
    """One lung as a surgeon holds it, blown up a little: smooth and round to the ribs, hollowed below by the midriff to a thin rim, flat to the middle; the left with the heart's notch and the small tongue under it. As lobes: {name: field}, parted by the slanting cleft (on the right the level one too)."""
    x0, y0, W, Hh, D, zc = LUN[k][side]; sg = 1.0 if side == 'L' else -1.0; s0 = 0 if side == 'R' else 9
    def own(X): return np.stack([(X[..., 0] - x0) * sg, X[..., 1] - y0, X[..., 2] - zc], -1).astype(F)
    def hull(Y):
        u, v, w = Y[..., 0], Y[..., 1], Y[..., 2]; t = np.clip(v / Hh, 0, 1.2); fw = (1 - .30 * t ** 2.2); e = ell(np.stack([(u - 4) / fw, v - .08 * Hh, (w + 10 * t) / (1 - .12 * t)], -1), (0, 0, 0), (W - 4, .92 * Hh, D)); d = smax(e, -(u - 2.0 - 5 * np.exp(-((v - .5 * Hh) / 40) ** 2)), 15.0)
        d = smax(d, -(np.linalg.norm((Y - np.array([.36 * W, -108, 8], F)) * np.array([1, 1, .94], F), axis=-1) - 135), 8.0); d = d + 1.0 * no.fbm(Y / 34 + s0, 1.0, 2) + .7 * np.sin((v + .35 * w) / 3.9) * smoothstep(.45 * W, .9 * W, u) * smoothstep(-30, 10, w + 20) * .8   # (the ribs have left a faint wave at its side)
        if side == 'L': d = smax(d, -ell(Y, (-12, 78, 52), (54, 50, 46)), 7.0); d = smax(d, -ell(Y, (-16, 60, 10), (34, 52, 40)), 9.0)
        else: d = smax(d, -ell(Y, (-20, 62, 26), (36, 56, 44)), 9.0)
        return smax(d, -ell(Y, (-6, .50 * Hh, -14), (15, 26, 17)), 5.0)   # (where bronchus and vessels go in)
    def clefts(Y):
        u, v, w = Y[..., 0], Y[..., 1], Y[..., 2]; b = 3.0 * no.fbm(Y / 48 + s0, 1.0, 2); t = np.clip((w + D) / (2 * D), 0, 1); a = v - Hh * ((.74 if side == 'R' else .77) - (.72 if side == 'R' else .74) * t + .06 * np.sin(np.pi * t)) + .05 * u + b; return a * .78, (v - Hh * (.47 + .02 * t) + .04 * u + .8 * b)
    def part(n):
        def f(X):
            Y = own(X); d = hull(Y); a, c = clefts(Y); g = 1.35; k_ = 6.0
            if n == 'LU': return smax(d, g - a, k_).astype(F)
            if n in ('LL', 'RL'): return smax(d, g + a, k_).astype(F)
            return smax(smax(d, g - a, k_), g + (c if n == 'RM' else -c), k_).astype(F)
        return f
    lo = np.array([min(x0, x0 + sg * (W + 8)) - 8, y0 - 40, zc - D - 14]); hi = np.array([max(x0, x0 + sg * (W + 8)) + 8, y0 + Hh + 14, zc + D + 14]); return {n: part(n) for n in (('RU', 'RM', 'RL') if side == 'R' else ('LU', 'LL'))}, lo, hi, lambda u, v, w: np.array([x0 + sg * u, y0 + v, zc + w], float)
def lungs(k):
    """Both lungs on their windpipe: its rings of gristle, the fork, the two bronchi and what goes in and out beside them; all of it ends by fading."""
    out = []; at = {}; tris = dict(RU=8000, RM=6000, RL=8500, LU=11000, LL=8500)
    for side in 'RL':
        L, lo, hi, at[side] = lung(k, side); out += [('lung' + n, solid(f, lo, hi, 1.25, tris[n])) for n, f in L.items()]
    q = .95 if k == 'w' else 1.06; hR, hL = at['R'](6, .53 * LUN[k]['R'][3], -14), at['L'](6, .51 * LUN[k]['L'][3], -14); fork = np.array([(hR[0] + hL[0]) / 2 + 1, max(hR[1], hL[1]) + 26 * q, -16]); P = lambda *r: np.array(r, float); r0 = 8.8 * q
    lines = [(P([*(fork + [0, 92 * q, 6]), r0], [*(fork + [1, 50, 4]), r0], [*(fork + [0, 12, 1]), r0], [*(fork + [0, 0, 0]), r0 * .98]), 5.4), (P([*(fork + [0, 7, 0]), r0 * .85], [*(fork + [-9 * q, -7, -1]), r0 * .82], [*(hR * .6 + fork * .4 + [0, 1, 0]), r0 * .80], [*hR, r0 * .74], [*at['R'](22, .48 * LUN[k]['R'][3], -16), r0 * .62]), 4.8), (P([*(fork + [0, 7, 0]), r0 * .80], [*(fork + [10 * q, -7, -1]), r0 * .76], [*(hL * .55 + fork * .45 + [0, 1, 0]), r0 * .72], [*hL, r0 * .68], [*at['L'](24, .46 * LUN[k]['L'][3], -16), r0 * .58]), 4.8), (P([*(hR + [6, 3, 0]), r0 * .55], [*(hR + [-6, 13, 1]), r0 * .52], [*at['R'](24, .62 * LUN[k]['R'][3], -12), r0 * .46]), 4.4)]
    Q = [(along(bend(p, 5), 1.0), e) for p, e in lines]; T = [cKDTree(q[:, :3]) for q, _ in Q]; al = np.concatenate([q for q, _ in Q])
    def rings(X, only=None):
        s_ = X.shape[:-1]; X = X.reshape(-1, 3); d = np.full(len(X), 30.0, F); best = d.copy(); g_ = np.zeros(len(X), F); up = np.zeros(len(X), F)
        for j, ((l, e), t) in enumerate(zip(Q, T)):
            u, i = t.query(X, distance_upper_bound=20); m = np.isfinite(u); i = np.minimum(i, len(l) - 1); v = X - l[i, :3]; back = smoothstep(-.45, -.80, v[:, 2] / np.maximum(u, 1e-3)); g = np.clip(1.8 * np.cos(2 * np.pi * (i + 1.0 * np.sin(i / 9.0)) / e) + .55, -1, 1) * (1 - back) - back; h = np.where(m, u - l[i, 3] * (1 - .12 * back) - .55 * g, 20).astype(F); g_ = np.where(h < best, g, g_); up = np.where((h < best), (1 - i / 34.0) if j == 0 else 0, up); best = np.minimum(best, h); d = smin(d, h, 3.0)
        return (d.reshape(s_), g_, up)[0 if only is None else only]
    m = solid(rings, al[:, :3].min(0) - 13, al[:, :3].max(0) + 13, .8, 6500); g = rings(m.pos, 1); dyed(m, lin('#b4685a') + (lin('#e8e0d0') - lin('#b4685a')) * smoothstep(-.3, .6, g)[:, None], .9); m.set(gone=smoothstep(0, .9, np.clip(rings(m.pos, 2), 0, 1)).astype(F)); out.append(('airway', m))
    blue, red = [], []; c = fork + [2, -30 * q, 26]   # (the artery's two halves come from the heart that is not there, the veins go back to it)
    for h, a, sg in ((hR, at['R'], -1), (hL, at['L'], 1)):
        blue.append((P([*(c + [sg * 2, -16, 6]), 8.6 * q], [*(c + [sg * 7, -4, 2]), 8.4 * q], [*(h + [-sg * 13, 8 - 3 * (sg < 0), 17]), 7.4 * q], [*(h + [sg * 1, 5, 11]), 6.4 * q], [*(h + [sg * 14, 0, 7]), 5.2 * q]), 26, 0, 5)); blue.append((P([*(h + [-sg * 9, 9, 16]), 4.6 * q], [*(h + [sg * 2, 17, 13]), 4.2 * q], [*(h + [sg * 14, 24, 9]), 3.6 * q]), 0, 0, 3))
        for dy, dz in ((-8, 16), (-25, 8)): red.append((P([*(h + [-sg * 27, dy - 8, dz + 2]), 5.4 * q], [*(h + [-sg * 13, dy - 4, dz + 1]), 5.6 * q], [*(h + [0, dy, dz - 2]), 5.2 * q], [*(h + [sg * 14, dy + 3, dz - 6]), 4.4 * q]), 18, 0, 4))
    return out + [('vein', trunks(blue, 4200)), ('art', trunks(red, 3600))]

# ---------------------------------------------------------------- kidneys --
KID = dict(   # each kidney's middle, height, and how it stands: its hollow turned to the front (degrees), its head leaning to the spine
    w=dict(L=(70, 1052, -28, 104), R=(-82, 1038, -26, 104)), m=dict(L=(80, 1224, -33, 112), R=(-60, 1204, -22, 112)))
NECK = dict(w=(-27, 800, 16), m=(18, 938, -12))   # (the bladder's neck under them: a thumb higher than in the atlas, hers also further back, so that kidneys, pipes and bladder are one thing)
def bean(k, side):
    """One kidney as a field of distances: f(places), and the way from its own axes (outwards, up, front) into the frame."""
    x, y, z, h = KID[k][side]; sg = 1.0 if side == 'L' else -1.0; q = h / 105; s0 = 3.0 if side == 'L' else 11.0
    def own(X):
        Y, M = turned(X, (x, y, z), sg * 32, -8, sg * 11); Y = Y * np.array([sg, 1, 1], F) / q; return Y, M
    def f(X):
        Y, _ = own(X); u, v, w = Y[..., 0], Y[..., 1], Y[..., 2]; t = v / 52; U = u + 13.5 * t * t - 4.0; a = np.stack([U / (1 + .05 * t), v, w], -1); d = ell(a, (0, 0, 0), (26.5, 52.5, 19.0 if side == 'L' else 18.5)); d = d + 1.1 * no.fbm(Y / 20 + s0, 1.0, 2) + .22 * no.fbm(Y / 7 + s0, 1.0, 2)
        d = smax(d, -ell(np.stack([u, v * .9, w], -1), (-28.0, -1.0, 4.5), (19.5, 19.0, 9.5)), 5.0); return (d * q).astype(F)
    M = own(np.zeros((1, 3), F))[1]; out = lambda p: np.array([x, y, z]) + M @ (np.asarray(p, float) * [sg, 1, 1] * q); way = lambda p: M @ (np.asarray(p, float) * [sg, 1, 1]); return f, out, way
def adrenal(k, side, f, out, way):
    """The gland on the kidney's head: on the right a cocked hat, on the left a half moon along its inner shoulder. Ochre, ridged, thin."""
    sg = 1.0 if side == 'L' else -1.0; top = out((-9, 50, 2)); A, B, C = [out(p) for p in (((-30, 37, 5), (-21, 51, 5), (-5, 55, 3)) if side == 'L' else ((-26, 42, 4), (-14, 59, 1), (2, 48, 4)))]; hi = out((-9, 72, 2) if side == 'R' else (-16, 60, 4)); s0 = 5 if side == 'L' else 17
    def g(X):
        def plate(p, q, r0, r1, th):   # (a ridge from p to q that falls off to a thin edge below)
            p, q = np.array(p, F), np.array(q, F); e = q - p; t = np.clip(((X - p) @ e) / (e @ e), 0, 1); return np.linalg.norm(X - p - t[..., None] * e, axis=-1) - (r0 * (1 - t) + r1 * t)
        ridge = smin(plate(A, B, 2.0, 2.8, 0), plate(B, C, 2.8, 1.8, 0), 4.0); n = np.cross(B - A, C - A); n = norm(n) * np.sign(n[2] or 1); down = -way((0, 1, 0)); off = np.abs((X - np.array(B, F)) @ n.astype(F)); base = plate(A, C, 3, 3, 0); web = np.maximum(off - 1.9, smax(plate((A + B) / 2, (B + C) / 2, 10, 10, 0), base - 13, 4)); d = smin(ridge, web, 5.0); d = d + .8 * no.fbm(X / 6 + s0, 1.0, 2); return smax(d, -(f(X) - .6), 1.5)
    p = np.array([A, B, C]); m = solid(g, p.min(0) - 18, p.max(0) + 18, .9, 1500); return m
def kidneys(k):
    """Both kidneys on the great vessels, as they lie on the back wall once everything before them is gone."""
    w = k == 'w'; R = rng(71); G = {s: bean(k, s) for s in 'LR'}; out = []; H = {s: G[s][1]((-20, 0, 4)) for s in 'LR'}; ym = (H['L'][1] + H['R'][1]) / 2 + 4; mx = (H['L'][0] + H['R'][0]) / 2 + (1 if w else 0); z0 = (H['L'][2] + H['R'][2]) / 2 + 4; q = .94 if w else 1.04; art, vein, pel, big, blue = [], [], [], [], []
    ax, cx = mx + 9.5 * q, mx - 13.5 * q; P = lambda *r: np.array(r, float); c_, b_ = np.array(NECK[k], float), .86   # (the bladder's neck, and how large it is beside a half full one)
    # the aorta: gently bowed forward over the spine, its fork at the navel's height; the great vein on its right, gathered behind and below the fork
    lo, hi = -84 * q, 108 * q; Y = np.linspace(hi, lo, 12); A_ = np.column_stack([ax - 1.5 * np.sin((Y - lo) / 60) - 2 * smoothstep(-30, lo, Y), ym + Y, z0 + 6 * np.sin(np.pi * (Y - lo) / (hi - lo)), (9.6 - 1.6 * smoothstep(20, lo, Y)) * q]); fork = A_[-1, :3]; big.append((P(*A_, [*(fork + [0, -3, 0]), 7.0 * q]), 62, 0, 4))
    for sg, dx in ((1, 26), (-1, 27)): big.append((P([*(fork + [sg * 1.5, 7, 0]), 6.4 * q], [*(fork + [sg * 6, -7, 0]), 6.3 * q], [*(fork + [sg * dx * .62, -30, 2]), 5.9 * q], [*(fork + [sg * dx * 1.15, -56, 5]), 5.6 * q], [*(fork + [sg * dx * 1.5, -80, 12]), 5.2 * q], [*(fork + [sg * dx * 1.82, -108, 22]), 4.9 * q], [*(fork + [sg * dx * 2.12, -136, 32]), 4.5 * q]), 0, 74, 4)); big.append((P([*(fork + [sg * dx * .80, -40, 3]), 3.6 * q], [*(fork + [sg * dx * .86, -54, -5]), 3.5 * q], [*(fork + [sg * dx * .82, -74, -14]), 3.1 * q], [*(fork + [sg * dx * .78, -98, -18]), 2.8 * q]), 0, 44, 3))
    J = fork + [-20 * q, -14, -5]; Yv = np.linspace(ym + hi - 4, J[1], 11); blue.append((P(*np.column_stack([np.interp(Yv, [J[1], J[1] + 40, ym + hi], [J[0], cx - 1, cx - 3]), Yv, z0 - 1 + 5 * np.sin(np.pi * (Yv - J[1]) / (ym + hi - J[1])), np.interp(Yv, [J[1], ym, ym + 14, ym + hi], [10.2, 10.8, 12.2, 12.6]) * q])), 62, 0, 4))
    for sg, dx in ((1, 48), (-1, 17)): blue.append((P([*(J + [sg * 1.5, 7, 0]), 7.6 * q], [*(J + [sg * 6, -6, -1]), 7.4 * q], [*(J + [dx * sg * .55, -24, -3]), 6.8 * q], [*(J + [dx * sg, -44, -2]), 6.3 * q], [*(J + [dx * sg * 1.22, -66, 4]), 5.6 * q], [*(J + [(dx * 1.22 + 6) * sg, -94, 13]), 5.2 * q], [*(J + [(dx * 1.22 + 14) * sg, -120, 22]), 4.8 * q]), 0, 68, 4))
    # from its front: the trunk to liver, stomach and spleen, the bowel's artery under it, the lower one; the two thin ones that run down before the muscles
    F_ = lambda y: np.array([np.interp(ym + y, A_[::-1, 1], A_[::-1, 0]), ym + y, np.interp(ym + y, A_[::-1, 1], A_[::-1, 2]) + 7 * q])
    c = F_(46 * q); big.append((P([*(c - [0, 0, 4]), 4.0], [*(c + [0, 0, 8]), 3.9], [*(c + [0, -1, 14]), 3.6]), 0, 0, 2)); T = c + [0, -1, 14]; big += [(P([*(T - [0, 0, 1]), 2.9], *[[*(T + a), 2.8 - .25 * i] for i, a in enumerate(L)]), 0, f, 3) for f, L in ((44, ((9, 5, 4), (24, 9, 2), (40, 5, -3), (58, 11, -9))), (38, ((-9, 1, 5), (-26, -2, 6), (-41, 3, 4), (-53, 11, 1))), (26, ((2, 9, 3), (5, 24, 3), (11, 38, 0))))]
    c = F_(30 * q); big.append((P([*(c - [0, 0, 4]), 4.0], [*(c + [0, -3, 8]), 3.9], [*(c + [-1, -18, 14]), 3.6], [*(c + [-3, -44, 17]), 3.1], [*(c + [-6, -66, 18]), 2.7], [*(c + [-11, -88, 18]), 2.4], [*(c + [-18, -106, 16]), 2.1]), 0, 52, 5)); c = F_(-46 * q); big.append((P([*(c - [0, 0, 3]), 2.5], [*(c + [3, -4, 5]), 2.4], [*(c + [9, -22, 7]), 2.2], [*(c + [15, -42, 6]), 1.9], [*(c + [19, -62, 5]), 1.6]), 0, 40, 4))
    for sg in (1, -1): c = F_(-6 * q) - [0, 0, 2]; art.append(cord(P([*c, 1.2], [*(c + [sg * 9, -10, 3]), 1.1], [*(c + [sg * 24, -48, 2]), 1.0], [*(c + [sg * 33, -88, 4]), .8]), 6, b=36, sides=7))
    for side, (f, at, way) in G.items():
        sg = 1.0 if side == 'L' else -1.0; h = lambda *p: at(p); m = solid(f, h(0, 0, 0) - 68, h(0, 0, 0) + 68, 1.1, 5200); hollow = smoothstep(9, 0, np.linalg.norm((m.pos - h(-17, -1, 4)) * [1, .8, 1], axis=1) - 9)
        dyed(m, '#caa06a', .55 * hollow); out.append(('kidney', m)); out.append(('adrenal', adrenal(k, side, f, at, way)))
        # the fat that fills its hollow, the vein in front, the artery behind it, the funnel last
        fat = lambda X, c=h(-14, -1, 1), n=norm(way((1, 0, 0))): smax(ell(turned(X, c, sg * 32, -8, sg * 11)[0], (0, 0, 0), (11, 15, 8)) + 1.8 * no.fbm(X / 6 + 3, 1.0, 2), -(f(X) + 1.0) - 40, 1.0); out.append(('tags', solid(fat, h(-14, -1, 1) - 24, h(-14, -1, 1) + 24, 1.0, 900)))
        far = [ax + 14 * q, ym + 9, z0 + 10] if side == 'L' else [cx - 14 * q, ym + 7, z0 + 6]; V0 = h(-33, 2, 9); blue.append((P([*h(-22, 3, 7), 4.4], [*V0, 5.2], [*(V0 * .4 + np.array(far) * .6 + [0, 0, 1]), 5.6], [*far, 5.8], *([[ax, ym + 11, z0 + 15.5 * q, 5.8], [ax - 12, ym + 13, z0 + 10, 6.0], [cx + 2, ym + 14, z0 + 2, 6.4]] if side == 'L' else [[cx - 3, ym + 9, z0 + 2, 6.4]])), 0, 0, 5))
        for a, b in ((17, 5), (6, 8), (-12, 6)): blue.append((P([*h(-13, a, 4), 2.6], [*h(-20, a * .6, b), 3.0], [*h(-29, 3, 8.5), 3.6]), 0, 0, 3))
        O = F_(16 if side == 'L' else 18) - [0, 0, 9 * q]; W = [[*(O + [sg * 2, 0, 0]), 3.5]] + ([] if side == 'L' else [[cx, ym + 15, z0 - 13 * q, 3.4]]) + [[*(h(-44, 5, -1) * .6 + O * .4 + [0, 1, -3]), 3.3], [*h(-33, 7, 1), 3.2]]; big.append((P(*W, [*h(-26, 7, 2), 3.0]), 0, 0, 4))
        for a, b in ((20, 3), (9, 5), (-3, 4), (-16, 1)): big.append((P([*h(-32, 7, 1), 2.4], [*h(-24, 5 + a * .45, b), 2.1], [*h(-13, a, b), 1.8]), 0, 0, 3))
        U = h(-30, -15, -5); e = np.array([mx + sg * 32 * q, fork[1] + 6, z0 + 4]); e2 = np.array([mx + sg * 27 * q, fork[1] - 34, z0 + 15]); pel.append(cord(P([*h(-12, -2, -3), 8.0], [*h(-19, -4, -4), 7.4], [*h(-26, -9, -5), 5.2], [*U, 3.3], [*(U * .6 + e * .4 + [0, 0, 1]), 2.5], [*e, 2.5], [*e2, 2.6], *[[*(c_ + b_ * np.array([sg * x, y, z])), 2.5] for x, y, z in ((50, 84, -40), (53, 60, -38), (45, 34, -30), (32, 19, -22), (22, 13, -16))]), 6, sides=11))
        vein.append(cord(P([*h(-31, 0, 9), 1.5], [*(h(-34, -12, 8)), 1.4], [*(e + [sg * 7, 30, 4]), 1.3], [*(e2 + [sg * 14, 0, -4]), 1.2]), 6, b=40, sides=8)); vein.append(cord(P([*h(-31, 6, 7), 2.0], [*h(-24, 34, 6), 1.9], [*h(-19, 50, 6), 1.5]), 5, sides=8))
        for a in (-1, 1): p = seat(f, h(-14, a * 17, 14)); vein.append(vines(creep(f, p, way((.5, a, .3)), 46, .75, R, 2, every=11), 6))
    # what both pipes lead to: the bladder, a little emptier than by itself, with a few vessels of its own and the beginning of the pipe that leaves it
    w_ = bag((0, 0, 0), 17); water = lambda X: w_((X - c_.astype(F)) / b_) * b_; m = solid(water, c_ - [48, 14, 40], c_ + [48, 62, 46], 1.2, 2400); out.append(('bladder', m)); out.append(('bladder', cord(P([*(c_ + [0, 2, 0]), 6.0], [*(c_ + [0, -9, 1]), 4.9], [*(c_ + [0, -20, 3]), 4.4], [*(c_ + [0, -30, 6]), 4.0]), 5, b=22, sides=14)))
    art.append(vines(twigs(water, c_, rng(57)), 5))
    return out + [('vein', trunks(blue, 7400)), ('vein', join(vein)), ('art', trunks(big, 8600)), ('art', join(art)), ('ureter', join(pel))]

# --------------------------------------------------------------- pancreas --
def pancreas(at, q):
    """The pancreas with its head in the bend of the duodenum: lobed and ochre, neck, body and a tail that points up to the spleen; the bile duct that comes down to it, the bowel's artery and vein that come out under its neck, the spleen's winding artery on its upper edge."""
    c = np.array(at, float); C_ = c.astype(F); P = lambda *r: np.array([[*(c + q * np.array(p[:3], float)), q * p[3]] for p in r]); out = []
    L = bend(P((-56, -20, 0, 15), (-50, -8, 3, 18), (-40, 2, 6, 15), (-24, 6, 10, 9.5), (-6, 9, 14, 10), (18, 12, 12, 11.5), (42, 19, 2, 10.5), (62, 28, -12, 9), (78, 35, -22, 7)), 6); H_ = bend(P((-50, -18, 0, 13), (-42, -30, -4, 9), (-28, -34, -8, 6)), 4); ta, tb = cKDTree(L[:, :3] * [1, 1, 1.35]), cKDTree(H_[:, :3] * [1, 1, 1.35])
    def gland(X):
        s_ = X.shape[:-1]; Y = X.reshape(-1, 3) * np.array([1, 1, 1.35], F); a, i = ta.query(Y, distance_upper_bound=40); i = np.minimum(i, len(L) - 1); a = np.where(np.isfinite(a), a - L[i, 3], 30).astype(F); b, i = tb.query(Y, distance_upper_bound=40); i = np.minimum(i, len(H_) - 1); b = np.where(np.isfinite(b), b - H_[i, 3], 30).astype(F); X_ = X.reshape(-1, 3); return (smin(a, b, 6.0) + 1.5 - 4.4 * np.abs(no.fbm(X_ / 13 + 2, 1.0, 1)) - 1.3 * np.abs(no.fbm(X_ / 6.5 + 7, 1.0, 1)) + .5 * no.fbm(X_ / 22, 1.0, 2)).reshape(s_).astype(F)
    lo, hi = L[:, :3].min(0) - 30, L[:, :3].max(0) + 24; out.append(('pancreas', solid(gland, lo, hi, .95, 11000)))
    D = bend(P((-26, 30, 18, 11), (-40, 31, 15, 12.5), (-60, 28, 8, 14), (-79, 14, 1, 14), (-85, -8, -3, 14), (-82, -30, -5, 13.5), (-68, -47, -5, 13.5), (-44, -53, -3, 13), (-18, -50, 0, 12.5), (4, -42, 3, 12), (18, -28, 9, 12), (22, -16, 18, 11.5)), 6); l = np.arange(len(D)) * 1.0; D[:, 3] += .9 * no.fbm(np.column_stack([l / 9, 0 * l, 0 * l]).astype(F), 1.0, 2); td = cKDTree(D[:, :3]); g = np.maximum(1 - l / 16, 1 - (l[-1] - l) / 24).clip(0, 1); D[:, 3] *= 1 - .3 * g ** 2
    def bowel(X): s_ = X.shape[:-1]; X_ = X.reshape(-1, 3); a, i = td.query(X_, distance_upper_bound=34); i = np.minimum(i, len(D) - 1); a = np.where(np.isfinite(a), a - D[i, 3] - .55 * np.sin(i / 1.75) - .5 * no.fbm(X_ / 12, 1.0, 2), 20).astype(F); return smax(a, -(gland(X_) - .5), 2.0).reshape(s_).astype(F)
    m = solid(bowel, D[:, :3].min(0) - 18, D[:, :3].max(0) + 18, 1.15, 7000); m.set(gone=smoothstep(0, .92, g[td.query(m.pos)[1]]).astype(F)); out.append(('duo', m)); T = lambda *r, sm=5, a=0, b=0: (P(*r), a, b, sm)
    out.append(('gall', cord(P((-28, 66, -4, 3.4), (-34, 52, -2, 3.4), (-41, 38, -4, 3.3), (-46, 22, -8, 3.2), (-48, 6, -9, 3.0)), 5, a=26, sides=11))); t = np.linspace(0, 1, 34); out.append(('art', trunks([(P(*[(-14 + 92 * u, 21 + 20 * u + 4.5 * np.sin(u * 17), 8 - 26 * u + 4.5 * np.cos(u * 17), 2.6 - .5 * u) for u in t]), 16, 22, 2), T((-20, 10, -2, 3.6), (-17, -8, 5, 3.6), (-13, -30, 15, 3.3), (-11, -52, 19, 3.0), (-8, -76, 20, 2.6), a=0, b=30)], 4200, 2.5)))
    out.append(('vein', trunks([T((-31, 10, -4, 5.2), (-29, -8, 4, 5.0), (-25, -30, 14, 4.6), (-22, -52, 17, 4.2), (-19, -74, 18, 3.6), b=30), T((-26, -18, 9, 3.0), (-36, -40, 16, 2.6), (-46, -64, 18, 2.2), b=26)], 3000, 2.5))); return out

# ----------------------------------------------------------------- spleen --
SPL = dict(w=(76, 1130, -46, .95), m=(104, 1284, -48, 1.04))   # (its middle and size)
def segment(k):
    """An orange's segment, longer than broad: the domed back that lies under the ribs, the hollow side with the ridge between the stomach's and the kidney's beds, the notched upper edge, and in the hollow side the long slit where artery and vein go in and out. Its own axes: x along it (from the spine outwards), y up, z out of its hollow side."""
    x, y, z, q = SPL[k]; c = np.array([x, y, z]); M = turned(np.zeros((1, 3), F), c, -52, 14, 26)[1]; at = lambda p: c + M @ (np.asarray(p, float) * q); way = lambda p: M @ np.asarray(p, float); own = lambda X: ((X - c.astype(F)) @ M.astype(F)) / q
    def f(X):
        Y = own(X); u, v, w = Y[..., 0], Y[..., 1], Y[..., 2]; b = v - 5.0 * (1 - (u / 56) ** 2); d = ell(np.stack([u, b, w], -1), (0, 0, 0), (57, 34, 23)); d = d + .8 * no.fbm(Y / 30, 1.0, 2) + .25 * no.fbm(Y / 9, 1.0, 1)
        g = np.linalg.norm((Y - np.array([4, 34, 56], F)) * np.array([.72, 1, 1], F), axis=-1) - 45; r = np.linalg.norm((Y - np.array([-10, -40, 48], F)) * np.array([.6, 1, 1], F), axis=-1) - 39; d = smax(smax(d, -g, 7.0), -r, 7.0)   # (the stomach's bed above, the kidney's below; a ridge stays between)
        for a, l, s in ((-21, 1.7, 7.5), (5, 2.7, 9.5), (27, 1.4, 7.0)): e = 33.5 * np.sqrt(1 - (a / 57) ** 2) + 5.0 * (1 - (a / 56) ** 2); d = smax(d, -(np.hypot((u - a) * (1 - .25 * np.sign(u - a)), v - (e - l + s)) - s), 5.0)   # (shallow bays in the edge)
        s = np.clip(u, -26, 27); return (smax(d, -(np.sqrt((u - s) ** 2 + (v - 3.5 - 2.5 * np.sin(s / 13)) ** 2 + ((w - 15.0) * .62) ** 2) - 3.9), 3.5) * q).astype(F)
    return f, own, at, way, c, q
def spleen(k):
    f, own, at, way, c, q = segment(k); m = solid(f, c - 72, c + 72, 1.1, 7000); Y = own(m.pos); slit = np.exp(-((Y[:, 1] - 3.5 - 2.5 * np.sin(np.clip(Y[:, 0], -26, 27) / 13)) / 5.5) ** 2) * smoothstep(34, 24, np.abs(Y[:, 0])) * (Y[:, 2] > -2); dyed(m, '#7a4a48', .45 * slit); out = [('spleen', m)]; art, vein = [], []
    # the artery winds, the vein runs straight under it; both come out of the dark behind, thin there, and part before the slit into five or six. (They were as thick as a finger and ended in the air before it, with a cushion of fat in the slit: a purple pod with peas)
    P = lambda *r: np.array(r, float); R_ = np.radians(40); w = lambda p, d: at(p) + np.array([np.cos(R_) * d[0] - np.sin(R_) * d[2], d[1], np.sin(R_) * d[0] + np.cos(R_) * d[2]]) * q;   # (d: as it lies once the spleen has come forward and turned, organs_glass.py's TURN)
    t = np.linspace(0, 1, 26); e0, e1 = w((-8, 7, 24), (0, 0, 0)), w((-8, 7, 24), (-44, -2, -46)); mid = w((-8, 7, 24), (-34, 2, 2)); B_ = ((1 - t) ** 2)[:, None] * e1 + (2 * t * (1 - t))[:, None] * mid + (t ** 2)[:, None] * e0; B_ = B_ + np.column_stack([0 * t, 3.0 * np.sin(t * 15), 2.2 * np.cos(t * 15)]) * (smoothstep(0, .2, t) * smoothstep(1, .8, t))[:, None] * q; art.append((np.column_stack([B_, np.full(26, 1.75 * q)]), 34, 0, 2))
    v1, v0, vm = w((-7, 0, 22), (-46, -6, -46)), w((-7, 0, 22), (0, 0, 0)), w((-7, 0, 22), (-34, -5, 0)); B_ = ((1 - t) ** 2)[:, None] * v1 + (2 * t * (1 - t))[:, None] * vm + (t ** 2)[:, None] * v0; vein.append((np.column_stack([B_, np.full(26, 2.5 * q)]), 34, 0, 4))
    for i, s in enumerate((-24, -14, -4, 7, 17, 26)): e = np.array([s, 3.5 + 2.5 * np.sin(s / 13), 11.0]); art.append((P([*at((-9, 7, 24)), 1.6 * q], [*at((s * .5 - 4, 9 + (i % 2) * 2.0, 21)), 1.15 * q], [*at(e + [0, 3.5, 6]), .95 * q], [*at(e + [0, 1.2, -1]), .85 * q]), 0, 0, 3)); vein.append((P([*at((-8, 0, 22)), 2.2 * q], [*at((s * .55 - 3, -1 - (i % 2) * 2, 19)), 1.7 * q], [*at(e + [1, -3.4, 5]), 1.45 * q], [*at(e + [1, -1.4, -1]), 1.25 * q]), 0, 0, 3))
    return out + [('art', trunks(art, 3600, 2.0, .8, .10)), ('vein', trunks(vein, 3200, 2.5, .9, .10))]

def fields(k):
    """Kidneys and spleen as fields, for the opened and the glass body too: name -> (field, one corner, the other)."""
    o = {}
    for a in 'LR': f, out, _ = bean(k, a); c = out((0, 0, 0)); o['kidney' + a] = (f, c - 66, c + 66)
    f, _, _, _, c, _ = segment(k); o['spleen'] = (f, c - 68, c + 68); return o

# ------------------------------------------------------------------- womb --
def frond(e, t, to, R, n=8, l=17.0, r0=4.0, r1=11.0, nu=168, nv=15, th=.9):
    """The open end of a tube: a funnel whose rim is slit into soft fronds of unequal length, each a little gutter with a frilled edge, that hang and curl over towards the ovary (to). e: where it begins, t: the way it opens."""
    U = np.linspace(0, 2 * np.pi, nu, endpoint=False); wd = R.uniform(.75, 1.3, n); wd = np.concatenate([[0], np.cumsum(wd / wd.sum())]) * 2 * np.pi; i = np.clip(np.searchsorted(wd, U, side='right') - 1, 0, n - 1); x = (U - wd[i]) / (wd[i + 1] - wd[i]); y = 2 * x - 1; ln = R.uniform(.70, 1.30, n)[i] * (.30 + .70 * np.sqrt(np.maximum(1 - np.abs(y) ** 3.0, 0))) * (1 + .05 * np.sin(5 * np.pi * x + i)); v = np.linspace(0, 1, nv)[:, None]; a1, a2, a3 = R.uniform(-1, 1, (3, n))[:, i]
    s = l * ln[None] * v; out = r0 + (r1 - r0) * np.sin(np.minimum(v * 1.25, 1.35)) * (.6 + .4 * ln[None]); out = out + 1.7 * v * (1 - .3 * v) * (y ** 2 - .35)[None] * -1 + .75 * v ** 2 * np.sin(np.pi * 2.0 * y + a1)[None]   # (each frond hollow along its middle, its edges in a slow frill)
    t = norm(np.asarray(t, float)); a = norm(np.cross(t, [.2, .1, 1.0])); b = np.cross(t, a); q = U[None] + (.10 * a2)[None] * v + .05 * v ** 2 * (y * a3)[None]; P = np.asarray(e, float) + t * s[..., None] + (a * np.cos(q)[..., None] + b * np.sin(q)[..., None]) * out[..., None]; to = np.asarray(to, float); m_ = np.asarray(e, float) + t * l * .5
    P = P + norm(to - m_) * (3.5 * v ** 2 * (1 + .5 * a1[None]))[..., None] - np.array([0, 1.0, 0]) * (3.0 * v ** 2 * (1 + .4 * a2[None]))[..., None] - (a * np.cos(U)[None, :, None] + b * np.sin(U)[None, :, None]) * (3.2 * np.maximum(v - .72, 0) ** 1.5 * 6 * (.7 + .5 * a3[None] ** 2))[..., None] * .35
    m = sheet(P, th * (1.3 - .7 * v), True); q = np.tile(np.repeat(v[:, 0], nu), 2); inner = np.repeat([0, 1.0], nu * nv); dyed(m, '#a8403f', .55 * inner * (1 - .4 * q) + .10 * q); return m
def womb(D_):
    """The womb upright and from the front, as one lays it out: its body, neck and the opened cuff of the vagina; the two tubes, narrow at the womb and wide over the ovary; the broad fold of lining they hang in, draped to both sides; the round cords and the ovaries' cords, which run on to the wall and fade."""
    c = np.array(D_, float); R = rng(31); C_ = c.astype(F); out = []; P = lambda *r: np.array(r, float)
    def f(X):
        Y = X - C_; u, v, w = Y[..., 0], Y[..., 1], Y[..., 2]; d = smin(ell(Y, (0, 12, 0), (25.5, 24.5, 18)), ell(Y, (0, -13, 0), (14.5, 22, 12.5)), 13.0); d = smin(d, np.hypot(u, w * 1.05) + np.maximum(np.abs(v + 32) - 14, 0) - 10.8, 9.0); d = smin(d, ell(Y, (0, -46, 0), (13.0, 9.5, 12.0)), 4.0)
        for sg in (1, -1): p = np.clip((u * sg - 14) / 26, 0, 1); d = smin(d, np.sqrt((u * sg - 14 - 26 * p) ** 2 + (v - 20 - 11 * p) ** 2 + w ** 2) - (6.8 - 5.0 * p ** .8), 7.0)
        d = d + .55 * no.fbm(Y / 17, 1.0, 2) + .16 * no.fbm(Y / 5, 1.0, 2); return smax(d, -np.sqrt(np.maximum(np.abs(u) - 3.2, 0) ** 2 + (v + 55.5) ** 2 + ((w - 3.5) * .5) ** 2) + 1.5, 1.6).astype(F)
    m = solid(f, c - [44, 62, 24], c + [44, 44, 24], .95, 6500); out.append(('uterus', dyed(m, '#e2a79c', .55 * smoothstep(c[1] - 36, c[1] - 48, m.pos[:, 1]))))
    # the vagina's cuff: a soft sleeve round the neck, its front opened like a curtain, so that the neck's mouth is seen; it fades downwards
    U = np.linspace(-np.pi * .80, np.pi * .80, 61); G = np.linspace(0, 1, 22)[:, None]; r = 13.2 + 5.5 * smoothstep(0, .45, G) - 3 * G ** 3 + 1.1 * np.sin(5 * U)[None] * G; y = -36 - 34 * G + 6 * np.abs(U / (np.pi * .8))[None] ** 3 * (G < .3) * 0; op = 1 + .20 * smoothstep(.15, .7, G) * 0; fold = .7 * np.sin(G * 46 + .8 * np.sin(3 * U)[None]) * smoothstep(.12, .4, G); X_ = np.stack([np.sin(U + np.pi)[None] * (r + fold), y + 0 * U[None], np.cos(U + np.pi)[None] * (r + fold) * .72 - 1], -1) + c; q = sheet(X_, 2.6 * (1 - .5 * G)); g = np.tile(np.repeat(G[:, 0], 61), 2); q.set(gone=smoothstep(.35, .97, g).astype(F)); out.append(('tubes', dyed(q, '#bf5f60', .45)))
    art, vein = [], []
    for sg in (1, -1):
        A = np.array([sg, 1, 1.0]); o = c + A * [54, 2, 1]; tb = P([36, 29.3, 0, 1.7], [42, 32, 3, 2.0], [54, 35, 6, 2.2], [66, 32, 9, 3.0], [76, 24, 12, 3.8], [80, 13, 14, 4.2], [77, 3, 15, 4.4]); L_ = bend(np.column_stack([c + A * tb[:, :3], tb[:, 3]]), 6); i = np.arange(len(L_)); wv = smoothstep(.22, .45, i / len(L_)) * smoothstep(1.0, .88, i / len(L_)); L_[:, 1] += 2.2 * np.sin(i / 5.4 + sg) * wv; L_[:, 2] += 1.7 * np.cos(i / 6.3) * wv; L_[:, 3] += .55 * np.sin(i / 2.9) * wv; tm = tube(L_[::2, :3], L_[::2, 3], sides=14, caps=False); e, t = L_[-1, :3], norm(L_[-1, :3] - L_[-8, :3]); t = norm(t + .55 * norm(o - e)); fr = [frond(e - t * 2.0, t, o, R, 8, 19.0, 4.4, 11.5), frond(e - t * 1.0, t, o, R, 5, 13.0, 2.6, 6.0, 110, 12)]; out.append(('tubes', tm)); out += [('tubes', simplify(x, n_)) for x, n_ in zip(fr, (5200, 2200))]
        def ov(X, o=o.astype(F), sg=sg):   # (an almond, pearly and pitted, with two or three follicles that stand out)
            Y = turned(X, o, 12 * sg, 6, -sg * 38)[0]; d = ell(Y, (0, 0, 0), (9.2, 16.5, 7.4)); d = d + .55 * no.fbm(Y / 6.5 + 3 * sg, 1.0, 2) - 0; z = R0[sg]; k = np.full(d.shape, 9.0, F)
            for p, r in z: k = np.minimum(k, np.linalg.norm(Y - p, axis=-1) - r)
            d = smax(d, -k, 1.0)
            for p, r in ((V3(3, 7, 5), 3.8), (V3(-4, -5, 5), 3.2), (V3(2, -10, 3.5), 2.8)): d = smin(d, np.linalg.norm(Y - p * V3(sg, 1, 1), axis=-1) - r, 1.6)
            return d.astype(F)
        q = rng(7 + int(sg)); th, z = q.uniform(0, 6.3, 34), q.uniform(-1, 1, 34); R0 = {sg: [(V3(9.6 * np.sqrt(1 - b * b) * np.cos(a), 17 * b, 7.8 * np.sqrt(1 - b * b) * np.sin(a)), float(q.uniform(.9, 1.7))) for a, b in zip(th, z)]}; out.append(('ovaries', solid(ov, o - 22, o + 22, .7, 2600)))
        # the broad fold: from tube and womb down and out; soft upright folds, thin, its far edges gone
        n, h = 46, 20; a = np.linspace(0, 1, n); top = c + A * np.column_stack([np.interp(a, [0, .3, .7, 1], [27, 47, 76, 90]), np.interp(a, [0, .2, .45, .7, 1], [21, 27, 29, 18, 5]), np.interp(a, [0, .5, 1], [-5, -7, -6])]); low = c + A * np.column_stack([np.interp(a, [0, 1], [10.5, 88]), np.interp(a, [0, .5, 1], [-36, -52, -50]), np.interp(a, [0, .5, 1], [-3, 2, 3])]); g = np.linspace(0, 1, h)[:, None, None]; side = c + A * np.column_stack([np.interp(np.linspace(0, 1, h), [0, .3, .6, 1], [27, 19, 13.5, 10.5]), np.interp(np.linspace(0, 1, h), [0, 1], [21, -36]), np.full(h, -4.0)])
        X_ = top[None] * (1 - g) + low[None] * g; X_ += (side - X_[:, 0])[:, None] * (1 - smoothstep(0, .22, a))[None, :, None]; w = no.fbm(np.column_stack([a * 3, 0 * a, 0 * a + sg]).astype(F), 1.0, 2); X_[..., 2] += ((2.6 * np.sin(a * 15 + 5.0 * w)[None] + 1.6 * np.sin(a * 31 + 7 * w + 1)[None] * g[..., 0]) * (.2 + .8 * g[..., 0]) * (.5 + 1.1 * np.clip(.5 + w, 0, 1))[None] + 7 * np.sin(np.pi * g[..., 0])) * smoothstep(0, .14, a)[None]; m = sheet(X_, .9); rag = .13 * no.fbm(np.stack([a[None] * 2.6 + 0 * g[..., 0], g[..., 0] * 1.5 + 0 * a[None], 0 * a[None] + 0 * g[..., 0] + 4 * sg], -1).reshape(-1, 3).astype(F), 1.0, 3).reshape(h, n); ga = np.maximum(smoothstep(.30, .96, g[..., 0] + rag), smoothstep(.55, .97, a[None] + .5 * rag)) * np.ones((h, n)); ga = np.maximum(ga, np.maximum(smoothstep(.9, 1, g[..., 0]), smoothstep(.92, 1, a)[None])); m.set(gone=np.tile(ga.ravel(), 2).astype(F)); out.append(('fold', m))
        cr = lambda pts, **k: cord(np.column_stack([c + A * np.array(pts, float)[:, :3], np.array(pts, float)[:, 3]]), **k)
        out.append(('cords', join([cr([(18, 17, 7, 2.2), (24, 14, 11, 1.7), (30, 4, 14, 1.45), (36, -9, 15, 1.35), (44, -22, 15, 1.25), (54, -33, 13, 1.1), (66, -40, 8, .9)], sm=5, b=34), cr([(22, 15, -4, 1.9), (31, 11, -3, 1.35), (39, 5, -2, 1.25), (46, -2, 0, 1.6)], sm=4), cr([(59, 13, -1, 1.5), (68, 22, -5, 1.4), (79, 34, -12, 1.2), (90, 46, -22, .9)], sm=6, b=34)]))); dyed(out[-1][1], '#d08478', .8)   # (the round cord goes from the tube's corner forward and down, well clear of the ovary; the ovary hangs on its own short cord behind the tube. Three pale rods lay across it)
        # the vessels: the artery winds up the womb's side, twigs run in over its front; those of the ovary come down in the cord
        t = np.linspace(0, 1, 40); y = -38 + 58 * t; x = np.interp(y, [-38, -24, -8, 8, 20], [14, 13.5, 18, 26, 27]); W = np.column_stack([x + 1.6 + 1.9 * np.sin(t * 30), y, 1.5 + 2.2 * np.cos(t * 30), 1.35 - .5 * t]); art.append(cr(np.concatenate([[(58, -52, -26, 1.2), (46, -51, -10, 1.35), (32, -48, 1, 1.4), (20, -44, 4, 1.4)], W]), sm=1, a=30, sides=8)); vein.append(cr([(60, -47, -26, 1.4), (47, -46, -8, 1.6), (33, -43, 4, 1.7), (18, -39, 5, 1.7), (17.5, -22, 0, 1.6), (22, -4, -1, 1.4), (29, 12, -1, 1.2)], sm=5, a=30, sides=9)); art.append(cr([(95, 47, -9, 1.0), (81, 35, -4, 1.0), (69, 23, 4, .9), (60, 14, 11, .7)], sm=5, a=28, sides=7))
        for y0, l in ((-20, 24), (-6, 30), (6, 34), (15, 26)): p = seat(f, c + A * [float(np.interp(y0, [-38, -24, -8, 8, 20], [12, 12, 16, 24, 25])), y0, 5]); art.append(vines(creep(f, p, np.array([-sg, .25 * R.normal(), .3]), l, .62, R, 2, .45, 9)))
    return out + [('art', join(art)), ('vein', join(vein))]

# -------------------------------------------------- his bladder and prostate --
def bag(c, neck):
    """The bladder half full, as a field: broad and low, its front end pointing up a little, its neck so wide (mm)."""
    C_ = np.array(c, F)
    def water(X):
        Y = X - C_; d = smin(ell(Y, (0, 30, 3), (42, 22, 33)), ell(Y, (0, 9, 0), (neck, 15, neck * .72)), 17.0); d = smin(d, ell(Y, (0, 41, 26), (14, 12, 12)), 18.0); a = np.stack([Y[..., 0] / 15, Y[..., 1] / 34, Y[..., 2] / 15], -1); return (d + 1.4 * no.fbm(Y / 30 + 3, 1.0, 2) + .55 * no.fbm(a * 3, 1.0, 1)).astype(F)
    return water
def twigs(water, c, R): return [q for sg in (1, -1) for y0, d in ((8, V3(-.55, .6, .6)), (22, V3(-.35, .8, .5)), (14, V3(-.8, .1, .8))) for q in creep(water, seat(water, c + [sg * 34, y0, -2]), d * V3(sg, 1, 1), 54, .85, R, 3, .3, 12)]
def ureters(c): return join([cord(np.array([[*(c + [sg * x, y, z]), r] for x, y, z, r in ((22, 13, -17, 2.6), (31, 19, -23, 2.6), (43, 32, -30, 2.5), (50, 47, -35, 2.4), (51, 62, -38, 2.2))]), sm=6, b=30, sides=11) for sg in (1, -1)])
def bladder(at):
    """The bladder by itself: its muscle, the two ureters that come in low at the back, the pipe that leaves below."""
    c = np.array(at, float); water = bag(c, 17); R = rng(57); pipe = cord(np.array([[*(c + [0, 2, 0]), 7.0], [*(c + [0, -10, 1]), 5.6], [*(c + [0, -24, 3]), 5.0], [*(c + [0, -36, 7]), 4.6]]), sm=5, b=22, sides=16)
    return [('bladder', solid(water, c - [54, 14, 44], c + [54, 72, 52], 1.2, 5200)), ('bladder', pipe), ('ureter', ureters(c)), ('art', vines(twigs(water, c, R), 6))]
def outflow(at):
    """His bladder, half full, and the chestnut seated broadly on its neck, the muscle's ring and the urethra under it; behind both the seed's vesicles and cords, the ureters coming in. at: the middle of the bladder's neck."""
    c = np.array(at, float); C_ = c.astype(F); R = rng(53); P = lambda *r: np.array(r, float); out = []
    water = bag(c, 25)
    def nut(X):
        Y = X - C_; u, v, w = Y[..., 0], Y[..., 1], Y[..., 2]; t = np.clip((v + 15) / 15, -1.1, 1.1); k = 1 + .26 * t - .10 * t * t; a = np.stack([u / k, v, w / (1 + .14 * t)], -1); d = ell(a, (0, -12.5, 0), (22.0, 19.5, 15.5)); d = d + 1.7 * np.exp(-(u / 4.0) ** 2) * smoothstep(-4, -12, w) + .9 * np.exp(-(u / 5) ** 2) * smoothstep(5, 12, w) * smoothstep(-2, -14, v); return smax(d + .55 * no.fbm(Y / 10 + 9, 1.0, 2) + .14 * no.fbm(Y / 3.4, 1.0, 1), -water(X) - .4, 1.2).astype(F)
    def sacs(X):
        d = np.full(X.shape[:-1], 60.0, F); q = rng(41)
        for sg in (1, -1):
            t = np.linspace(0, 1, 19); L = np.column_stack([sg * (8 + 34 * t), 2 + 25 * t ** 1.15, -17 - 5 * np.sin(np.pi * t)]) + q.normal(size=(19, 3)) * [1.0, 2.0, 1.2]; r = (3.2 + 2.7 * np.sin(np.pi * t ** .8)) * q.uniform(.82, 1.18, 19)
            for p, r_ in zip(L + c, r): d = smin(d, np.linalg.norm(X - p.astype(F), axis=-1) - r_, 1.3)
        return (d + .3 * no.fbm(X / 3.5, 1.0, 1)).astype(F)
    m = solid(water, c - [54, 12, 44], c + [54, 72, 52], 1.2, 5200); out.append(('bladder', m)); m = solid(nut, c - [34, 40, 26], c + [34, 12, 26], .9, 4200); out.append(('prostate', m)); out.append(('sacs', solid(sacs, c - [54, 12, 40], c + [54, 42, 0], .9, 3000)))
    at_ = lambda pts, **k: cord(np.column_stack([c + np.array(pts, float)[:, :3], np.array(pts, float)[:, 3]]), **k); ring = lambda X: (lambda Y: smax(np.hypot(Y[..., 0], Y[..., 2] * 1.05) - (8.6 - .10 * (-26 - Y[..., 1])), np.abs(Y[..., 1] + 33) - 10, 3.0) + .55 * no.fbm(np.stack([Y[..., 0] / 7, Y[..., 1] / 2.2, Y[..., 2] / 7], -1), 1.0, 1))(X - C_)
    out.append(('sphincter', solid(ring, c + [-14, -48, -14], c + [14, -18, 14], .9, 1300))); out.append(('cords', at_([(0, -30, 0, 5.0), (0, -42, 0, 4.8), (0, -52, 3, 4.6), (0, -61, 9, 4.2)], sm=4, b=20, sides=16)))
    v = []
    for sg in (1, -1):
        v.append(at_([(sg * 3.5, -3, -15, 2.0), (sg * 5.5, 8, -20, 3.3), (sg * 13, 22, -27, 3.4), (sg * 27, 35, -31, 2.4), (sg * 41, 42, -25, 2.0), (sg * 52, 42, -10, 1.9), (sg * 58, 34, 8, 1.8), (sg * 60, 24, 22, 1.7)], sm=6, b=36, sides=11))
    out.append(('cords', join(v))); out.append(('ureter', ureters(c)))
    # the floor it stands in: the two halves of the lifting muscle, a sling from behind the ring out and up to the wall, where it fades
    U = np.linspace(-np.pi * .70, np.pi * .70, 75); G = np.linspace(0, 1, 16)[:, None]; r = 9.0 + 47 * G ** 1.05; y = -35 + 30 * G ** 1.5 + 1.0 * np.sin(U * 26 + 9 * no.fbm(np.column_stack([U * 3, 0 * U, 0 * U]).astype(F), 1.0, 1))[None] * G * (1 - G) * 2 - 5 * np.exp(-(U / .5) ** 2)[None] * G; X_ = np.stack([np.sin(U + np.pi)[None] * r, y, np.cos(U + np.pi)[None] * r * .80 - 3 * G], -1) + c; q = sheet(X_, 2.6 * (1 - .4 * G)); g = np.maximum(smoothstep(.45, .97, G), smoothstep(np.pi * .42, np.pi * .68, np.abs(U))[None] * 1.0); q.set(gone=np.tile(g.ravel(), 2).astype(F)); out.append(('floor', q))
    # veins over the prostate's front and sides, twigs of artery up the bladder
    vn = []; both = lambda X: np.minimum(water(X), nut(X))
    for a in (-13, -5, 4, 12): vn += creep(both, seat(nut, c + [a * .55, -27, 13]), np.array([a * .035, 1, .2]), 40 + 5 * R.random(), 1.05, R, 2, .35, 12)
    return out + [('vein', vines(vn, 6)), ('art', vines(twigs(water, c, R), 6))]
