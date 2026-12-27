"""The way through the heart's front wall, a clean cut in steps: data/ht_pit.bin.
    node tools/forms/python.mjs packages/inside/src/models/ht_pit.py [--quick]        about 2 minutes
Our own shape, grown from numbers. The frame is the wall's own at the place where the way goes in (packages/muscle, heart.js: its focus F): millimetres, x along the cells we come to, y across them, z out of the wall, 0 on the skin.
The wall is thought of as a solid block: under the thin wet skin some fat, then layers of muscle, each of bundles that run side by side, part and join, and in each layer they run another way (the wall's own turn, notes/ht_pit.md). A window
is cut into it in steps, broad on two sides, steep on the two others; every step shows the next layer's bundles from above, and its bevelled edge the ends of those it cuts. The floor is as wide as the net of cells reaches, and lies on its way."""
import os, sys; sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../tools/forms'))
from kit import *
QUICK = '--quick' in sys.argv; g = rng(11); DEEP = 2.6; TOP = 7.9; LOW = 2.3; LONG = 1.34; N1, N2, N3 = Noise(5), Noise(17), Noise(29)
BEND = (-.0069, -.00344, -.00053, .03799, .00125); bend = lambda x, y: BEND[0] * x * x + BEND[1] * x * y + BEND[2] * y * y + BEND[3] * x + BEND[4] * y      # (how the skin curves there: the giver's focus.bend)
# the steps. out, inn: the window's measure b (place) at the outer and at the inner end of each step's floor; how deep it lies; which way its bundles run (degrees from the cells' at the bottom: the skin's own is -101); how broad a bundle is (mm)
STEPS = [dict(out=7.52, inn=6.75, d=.46, way=-84., s=.50), dict(out=6.37, inn=4.05, d=1.02, way=-52., s=.36), dict(out=3.67, inn=2.80, d=1.90, way=-22., s=.24), dict(out=2.42, inn=0., d=2.575, way=0., s=.105)]     # (uneven: a narrow one, a broad one, a narrow one: hands cut so, not a quarry)
WAY0 = -101.; BEV = .38; NA = 700 if QUICK else 1500; fine = 2 * np.pi * 1.17 / NA     # (fine: the net's step, as a part of the half breadth)
hs = lambda *v: (np.sin(sum(a * b for a, b in zip(v, (12.9898, 78.233, 37.719, 9.151)))) * 43758.5453) % 1
WIDE = [2.4, 5.4, 4.4, 3.1]; SQ = 2.9     # (how much further than the floor the window reaches at the skin: right, left, up, down (mm); how square it is)
WAVES = [(.034, 2, .6, .55), (.024, 3, 1.0, -.80), (.014, 5, 2.0, 1.1), (.006, 11, 0., 0.)]     # (its outline's own unevenness: how much, how often round, from where, and how it turns with the measure b: so no two rims run alike)
waves = lambda a, b: sum(k * np.sin(n * a + p + q * (b - TOP)) for k, n, p, q in WAVES)
def place(b, a):
    """The window's outline of measure b in direction a: an oblong with round corners, about the floor's middle."""
    c, n = np.cos(a), np.sin(a); f = (np.abs(c) ** SQ + np.abs(n) ** SQ) ** (-1 / SQ) * (1 + waves(a, np.minimum(b, TOP)) * np.clip((b - 1.2) / 2.4, 0, 1)); f = 1 + (f - 1) * np.clip(b / 1.2, 0, 1)
    t = np.clip((b - LOW) / (TOP - LOW), 0, 1); m = np.minimum(b, LOW); o = np.maximum(b - TOP, 0); e = [m * LONG + o + t * WIDE[0], m * LONG + o + t * WIDE[1], m + o + t * WIDE[2], m + o + t * WIDE[3]]; return c * f * np.where(c > 0, e[0], e[1]), n * f * np.where(n > 0, e[2], e[3])
def bundles(X, Y, w, st, k, flat):
    """The solid muscle of layer k at depth w under its top: (how high a cut face stands there, mm; which bundle, 0 to 1; how near its wall, 0 at it; the second, finer order's wall; along, across)."""
    t = np.deg2rad(st['way']); s = st['s']; u = X * np.cos(t) + Y * np.sin(t); v = Y * np.cos(t) - X * np.sin(t); P = lambda a, b, c=0.: np.stack([a, b, np.full_like(a, c + 7.7 * k)], 1).astype(F)
    v2 = v + s * (.85 * N1(P(u / (11 * s), v / (6 * s))) + .28 * N2(P(u / (3.6 * s), v / (3 * s)))); h = np.zeros(len(X), F)
    def cells(p, q, j, wide):     # (the nearest two of a crooked lattice of middles)
        i0, j0 = np.floor(p), np.floor(q); d1 = np.full(len(p), 9., F); d2 = d1.copy(); who = np.zeros(len(p), F)
        for di in (-1, 0, 1):
            for dj in (-1, 0, 1):
                a, b = i0 + di, j0 + dj; e = np.hypot(p - a - .5 - .62 * (hs(a, b, j) - .5), (q - b - .5 - .5 * (hs(b, a, j + 3) - .5)) * wide).astype(F); m = e < d1; d2 = np.where(m, d1, np.minimum(d2, e)); who = np.where(m, hs(a * 1.7, b * 2.3, j + 9), who); d1 = np.minimum(d1, e)
        return d2 - d1, who
    e1, id1 = cells(v2 / s, w / (.66 * s) + .30, 3. + k, .8); f = s / 3.6; v3 = v2 + f * .5 * N3(P(u / (5 * f), v / (4 * f), 3.)); e2, id2 = cells(v3 / f, w / (.7 * f) + .4, 31. + k, .8)
    join = smoothstep(.02, .42, N1(P(u / (8 * s), v / (1.6 * s), 21.)))       # (here and there two bundles are one)
    r1 = np.sqrt(np.clip(e1 * 1.5, 0, 1)); r2 = np.sqrt(np.clip(e2 * 1.5, 0, 1)); h = s * (.34 * (r1 - 1) * (1 - .8 * join) + .085 * (r2 - 1)) * flat + .10 * s * N2(P(u / (4 * s), v / (2 * s), 11.)) * flat; return h, id1, np.clip(e1 * 2.4, 0, 1) + join * .8, np.clip(e2 * 2, 0, 1), u, v, id2
PARTS = []
def patch(b, d, k, st, end, kind=0):
    """A ring of the cut: rows of half breadth b at depth d; end: 0 a floor (bundles from above), 1 a cut face. kind: its colour, and how much of a cut face it is (the last floor: 255). Its finest threads: sets/ht_pit.js."""
    nb = len(b); a = np.arange(NA) * 2 * np.pi / NA; B, A = np.meshgrid(b, a, indexing='ij'); X, Y = place(B, A); X, Y = X.ravel(), Y.ravel(); D = np.repeat(d, NA); E = np.repeat(end, NA); i, j = np.meshgrid(np.arange(nb - 1), np.arange(NA), indexing='ij'); p = lambda i, j: i * NA + j % NA
    I = np.stack([p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j), p(i + 1, j + 1), p(i, j + 1)], -1).reshape(-1, 3); Z = bend(X, Y) - D; P0 = np.stack([X, Y, Z], 1); m = Mesh(P0.astype(F), I); up = m.nrm if m.nrm[:, 2].mean() > 0 else -m.nrm
    h, who, wall, wall2, u, v, who2 = bundles(X, Y, D - st['d'], st, k, 1 - .72 * E); tone = .55 * who + .25 * who2 + .20 * np.clip(.5 + N1(np.stack([u / 1.7, v / .5, D], 1).astype(F)), 0, 1)
    dark, lit = np.array([.170, .013, .012]), np.array([.400, .052, .040]); c = dark + (lit - dark) * np.clip(tone * 1.1 - .05, 0, 1)[:, None]; pale = np.array([.500, .215, .165]); film = np.clip(1 - wall * 1.6, 0, 1) * E + (1 - E) * np.clip(1 - wall * 1.3, 0, 1) * smoothstep(.10, .45, N2(np.stack([u / 2.2, v / .7, D * 0 + 5], 1).astype(F))) * .26
    c = c * (1 + .30 * E[:, None]); c = c + (pale - c) * (.55 * film)[:, None]; c = c * (1 - .34 * (1 - E) * (1 - np.clip(wall, 0, 1)) * (1 - film))[:, None]
    if kind:     # (the outermost edge: skin, fat, and where there is little fat, muscle)
        f1 = smoothstep(-.35, .15, Y * .95 + X * .30 + 1.5 * N1(np.stack([X / 5, Y / 5, 0 * X], 1).astype(F))) ; q = np.stack([X / .55, Y / .55, D / .42], 1).astype(F); q = q + .35 * np.stack([N1(q), N2(q), N3(q)], 1); lob = np.abs(N1(q * F(1.9))) + .6 * np.abs(N2(q * F(2.6))); lob = np.clip(lob * 2.2, 0, 1)
        fat = np.array([.620, .330, .110]) + np.array([.16, .12, .065]) * (hs(np.floor(q[:, 0] * 1.4), np.floor(q[:, 1] * 1.4), np.floor(q[:, 2])) - .3)[:, None]; fat = fat * (.62 + .38 * lob)[:, None]; w9 = f1 * smoothstep(.05, .10, D) * smoothstep(.50, .42, D); c = c + (fat - c) * w9[:, None]; h = h * (1 - w9) + w9 * .055 * (lob - 1); E = E * (1 - w9)
        lip = np.maximum(smoothstep(.09, .04, D), np.repeat(b > TOP * 1.005, NA)); c = c + (np.array([.500, .240, .185]) - c) * lip[:, None]; h = h * (1 - lip); E = E * (1 - lip)
    m = Mesh((P0 + up * h[:, None]).astype(F), I if (m.nrm[:, 2].mean() > 0) else I[:, ::-1]); m.set(kind=np.concatenate([255 * np.sqrt(np.clip(c, 0, 1)), np.full((len(X), 1), 255.) if k == len(STEPS) - 1 else 127 * E[:, None]], 1).astype(F), uv=np.stack([np.clip(u / 32 + .5, 0, 1), np.clip((v + .9 * (D - st['d'])) / 32 + .5, 0, 1)], 1).astype(F)); PARTS.append(m)
rows = lambda a, b: np.geomspace(a, b, max(3, int(np.ceil(abs(np.log(b / a)) / fine))))
# the outermost edge: it dives under the giver's own skin outside the window, comes up as a thin rolled lip, and goes down through fat and the first muscle
b0 = np.concatenate([rows(TOP * 1.24, TOP * 1.03)[:-1], rows(TOP * 1.03, TOP * .994)[:-1]]); d0 = np.where(b0 > TOP * 1.03, .02 + 3.4 * (b0 / TOP - 1.03) + 12 * np.maximum(b0 / TOP - 1.14, 0), .02 - .075 * np.sin(np.clip((TOP * 1.03 - b0) / (TOP * .036), 0, 1) * np.pi) ** 1.); s0 = STEPS[0]; n = int(1.35 * .5 / (fine * TOP)); t = np.linspace(0, 1, n)
b1 = TOP * .994 + (s0['out'] - .10 - TOP * .994) * t ** .9; d1 = .02 + (s0['d'] + .05 - .02) * t; patch(np.concatenate([b0, b1]), np.concatenate([d0, d1]), 9, dict(d=.02, way=WAY0, s=.40), np.concatenate([np.zeros(len(b0)), smoothstep(0, .15, t)]), 1)
for k, st in enumerate(STEPS):     # each step's floor, from under the edge above it, over its own rounded edge, down its bevel into the next floor
    if st['inn'] > 0:
        nx = STEPS[k + 1]; fl = rows(st['out'] + .12, st['inn']); n = int(1.35 * np.hypot(BEV, nx['d'] - st['d']) / (fine * st['inn'])); t = np.linspace(0, 1, n + 1)[1:]; bb = st['inn'] - (BEV + .02) * t; dd = st['d'] + (nx['d'] + .05 - st['d']) * np.where(t < .46, t * t / .92, t - .23) / .77     # (a round shoulder, as meat has it)
        patch(np.concatenate([fl, bb]), np.concatenate([np.full(len(fl), st['d']), dd]), k, st, np.concatenate([np.zeros(len(fl)), smoothstep(.06, .20, t)]))
    else: fl = np.concatenate([rows(st['out'] + .12, .34), np.geomspace(.33, .012, 40)]); patch(fl, np.full(len(fl), st['d']), k, st, np.zeros(len(fl)))
# the flap: what lay over the window, its thin skin, fat and first muscle in one piece, cut on three sides and laid over downwards; so its raw side looks at us
def flap():
    T, L, ns, nu = .60, 5.8, 130 if QUICK else 210, 150 if QUICK else 240; A, B = np.meshgrid(np.linspace(0, 1, ns), np.linspace(-1, 1, nu), indexing='ij'); noise = lambda N, a, b, c=0.: N(np.stack(np.broadcast_arrays(a, b, np.float64(c)), -1).reshape(-1, 3).astype(F)).reshape(np.broadcast(a, b).shape)
    ang = np.deg2rad(-78 + 41 * B); bx, by = place(np.full(B.shape, TOP * 1.012), ang); da = np.stack([.30 * np.cos(ang), np.sin(ang)], -1); da /= np.linalg.norm(da, axis=-1, keepdims=True)     # (it hangs on the window's own edge, and falls a little apart)
    S = A * L * (1 - .20 * np.abs(B) ** 3.5 + .05 * noise(N2, B * 1.7, 0 * B) + .012 * noise(N3, B * 9., 0 * B)); q = np.linspace(0, L * 1.1, 1400); turn = np.deg2rad(np.where(q < 1.5, 82 + 114 * smoothstep(0, 1.5, q), 196 - 16 * smoothstep(1.5, 2.6, q)) - 20 * smoothstep(L - 2.2, L + .4, q)); ds = q[1]
    ho, hz = -np.cumsum(np.cos(turn)) * ds, np.cumsum(np.sin(turn)) * ds; hz = hz - .12; low = np.where(q > 2., hz, 9).min(); hz = hz + smoothstep(.3, 2.2, q) * (T * .5 + .04 - low); no, nz = np.interp(S, q, -np.sin(turn)), np.interp(S, q, -np.cos(turn)); O, Z = np.interp(S, q, ho), np.interp(S, q, hz)     # (no, nz: the way out of its raw side)
    half = np.linalg.norm(np.stack([bx - bx[:, nu // 2, None], by - by[:, nu // 2, None]], -1), axis=-1).max(); side_ = (1 - np.abs(B)) * half; rim = np.minimum(side_, S.max(0, keepdims=True) - S); thick = T * (.45 + .55 * smoothstep(0, .8, rim)); Z = Z + (.30 * smoothstep(1.3, 0, side_) + .10 * noise(N1, bx / 2.6, S / 2.6, 9.)) * smoothstep(1., 2.6, S)
    X, Y = bx + da[..., 0] * O, by + da[..., 1] * O; st = dict(d=0., way=-84., s=.50); h, who, wall, wall2, u, v, who2 = bundles(bx.ravel(), (by - S).ravel(), np.full(X.size, .1), st, 0, .5); tone = .55 * who + .25 * who2 + .20 * np.clip(.5 + N1(np.stack([u / 1.7, v / .5, 0 * u], 1).astype(F)), 0, 1); c = np.array([.200, .016, .014]) + np.array([.230, .042, .032]) * np.clip(tone * 1.1 - .05, 0, 1)[:, None]
    film = np.clip(1 - wall * 1.3, 0, 1) * smoothstep(.05, .45, N2(np.stack([u / 2.6, v / .8, 0 * u + 4], 1).astype(F))); c = c + (np.array([.520, .230, .175]) - c) * (.50 * film)[:, None]; edge = smoothstep(.16, .02, rim.ravel()) * smoothstep(.5, 1.4, S.ravel()); c = c + (np.array([.600, .350, .110]) - c) * edge[:, None]; h = h * (1 - edge)
    def side(k, h_):
        o = (thick.ravel() * .5 * k + h_); P = np.stack([X.ravel() + (da[..., 0] * no).ravel() * o, Y.ravel() + (da[..., 1] * no).ravel() * o, Z.ravel() + nz.ravel() * o], 1); P[:, 2] += bend(P[:, 0], P[:, 1]); i, j = np.meshgrid(np.arange(ns - 1), np.arange(nu - 1), indexing='ij'); p = lambda i, j: i * nu + j; return P, np.stack([p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j), p(i + 1, j + 1), p(i, j + 1)], -1).reshape(-1, 3)
    P, I = side(1, h); P2, I2 = side(-1, 0 * h); m = Mesh(P.astype(F), I); up = m.nrm[-nu * (ns // 3):, 2].mean() > 0; I = I if up else I[:, ::-1]; ring = np.concatenate([np.arange(nu), np.arange(1, ns) * nu + nu - 1, (ns - 1) * nu + np.arange(nu - 2, -1, -1), np.arange(ns - 2, 0, -1) * nu]); r2 = np.roll(ring, -1); n = len(P); W = np.concatenate([np.stack([ring, r2, r2 + n], 1), np.stack([ring, r2 + n, ring + n], 1)]); W = W if not up else W[:, ::-1]
    c2 = np.tile(np.array([.560, .330, .095]), (n, 1)); V = np.concatenate([P, P2, P[ring], P2[ring]]); r9 = len(ring); k9 = np.arange(r9); k8 = np.roll(k9, -1); W = np.concatenate([np.stack([k9, k8, k8 + r9], 1), np.stack([k9, k8 + r9, k9 + r9], 1)]) + 2 * n; W = W if not up else W[:, ::-1]; col = np.concatenate([c, c2, np.tile(np.array([.560, .330, .095]), (r9, 1)), np.tile(np.array([.500, .240, .185]), (r9, 1))])
    m = Mesh(V.astype(F), np.concatenate([I, (I2[:, ::-1] if up else I2) + n, W])); uv = np.stack([np.clip(u / 32 + .5, 0, 1), np.clip(v / 32 + .5, 0, 1)], 1); m.set(kind=np.concatenate([255 * np.sqrt(np.clip(col, 0, 1)), np.full((len(V), 1), 5.)], 1).astype(F), uv=np.concatenate([uv, uv, uv[ring], uv[ring]]).astype(F)); PARTS.append(m)
flap()
say('patches', len(PARTS), 'triangles', sum(m.tris for m in PARTS))
def fewer(m, A, tol, count):     # (fewer triangles the further they lie from the middle of the bottom)
    r = np.maximum(np.linalg.norm(m.pos + np.array([0, 0, DEEP], F), axis=1, keepdims=True), 1e-9); Q = (m.pos * (A * np.log1p(r / A) / r)).astype(F); e = float(np.ptp(Q, 0).max()); o = np.zeros(m.idx.size, np.uint32); at = np.concatenate([m.nrm, m.at['kind'] / 255.], 1).astype(F)
    q = simplify_attr(o, m.idx.astype(np.uint32).ravel(), Q, at, [.12 * tol / e * 40] * 3 + [.12 * tol / e * 60] * 4, 3 * count, tol / e); return tidy(Mesh(m.pos, o[:q].reshape(-1, 3).astype(np.int64), m.nrm, **m.at))
# the vessels that lie on the steps, cut where a step ends
def strand(P, r, col): m = tube(P.astype(F), r.astype(F), 9, caps=True); n = len(m.pos); m.set(kind=np.tile(np.r_[255 * np.sqrt(np.array(col)), 0.], (n, 1)).astype(F), uv=np.full((n, 2), .5, F) + (m.pos[:, :2] / 32).astype(F)); PARTS.append(m)
SHARE = [15000, 14000, 16000, 11000, 15000, 11000] if not QUICK else [8000] * 5 + [11000]; FULL = PARTS; PARTS = [fewer(m, .9, .004, SHARE[i]) for i, m in enumerate(FULL)]; say('thinned', [m.tris for m in PARTS]); AFAR = [fewer(m, 30., .05, n) for m, n in zip(FULL, (2600, 2400, 2600, 1600, 1200, 1800))]; say('from afar', [m.tris for m in AFAR])     # (AFAR: the same as one sees it while the window is a small thing on the heart)
for k, a0, a1, wide, col in ((0, 1.75, 3.05, .19, (.42, .045, .035)), (0, 1.80, 3.10, .22, (.20, .028, .055)), (1, 2.0, 3.3, .13, (.42, .05, .04)), (2, 1.5, 2.6, .10, (.19, .026, .05)), (2, 1.45, 2.7, .08, (.42, .05, .04))):
    st = STEPS[k]; t = np.linspace(0, 1, 40); b = st['inn'] + (st['out'] - st['inn']) * (.45 + .25 * np.sin(t * 5 + k) + .10 * np.sin(t * 13 + a0)); X, Y = place(b, a0 + (a1 - a0) * t); r = wide * .5 * (1 - .35 * t); strand(np.stack([X, Y, bend(X, Y) - st['d'] + r * .55 - .02], 1), r, col)
lid = 30.; box = Mesh(np.array([[-lid, -lid, -4], [lid, -lid, -4], [lid, lid, -4], [-lid, lid, -4]], F), np.array([[0, 1, 2], [0, 2, 3]])); KEY = norm(np.array([-.62, .66, .58], F))     # (the light of the giver's story, as its shapes have it: it is turned into this frame by the set, near enough)
def lit(parts): al = join(parts); bake(al, Scene([al, box]), KEY, rays=48 if QUICK else 128, reach=1.6, soft=.16, thick=.15, eps=.002); even(al, 'ao', 1); even(al, 'key', 1); say('open', al.at['ao'].mean(), 'lit', al.at['key'].mean(), 'triangles', al.tris); return al
film(data_file(__file__, 'ht_pit'), meshes={'pit': lit(PARTS), 'afar': lit(AFAR + PARTS[6:])}, meta={'deep': DEEP, 'bend': BEND, 'top': TOP, 'hole': [LONG * LOW + WIDE[0], LONG * LOW + WIDE[1], LOW + WIDE[2], LOW + WIDE[3], SQ], 'waves': WAVES})
