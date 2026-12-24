# A coat, cut and sewn (for hall-two.py): its body hangs from the shoulders and the chest as a stiff woollen cloth does (it spans what is hollow and falls straight from what
# stands out), the sleeves are tubes of their own set into armholes, collar and lapels are rolled over and lie on it, cuffs, welts and buttons are laid on. Worked out in the
# wearer's own frame: x to their left, y up, z forward, metres. Every piece carries weave coordinates in metres and how far each point is from an edge or a seam.
import numpy as np, hall_cloth as C
from scipy.spatial import ConvexHull
from scipy.ndimage import gaussian_filter, map_coordinates
unit = lambda a: a / np.maximum(np.linalg.norm(a, axis=-1, keepdims=True), 1e-12); sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1)); bump = lambda x, w: np.exp(-(x / w) ** 2)
RHO, FAR = .2, .025
ridge = lambda x: np.abs(np.sin(np.pi * x)) ** .75   # cloth pressed together: round backs, sharp valleys


def grid(P, uv, rim, flip=False):   # rows x columns of points as a mesh
    a, b = P.shape[:2]; i = (np.arange(a - 1)[:, None] * b + np.arange(b - 1)).ravel(); f = np.concatenate([np.stack([i, i + b, i + b + 1], 1), np.stack([i, i + b + 1, i + 1], 1)]); f = f[:, ::-1] if flip else f
    return dict(v=P.reshape(-1, 3), f=f, uv=np.asarray(uv).reshape(-1, 2), rim=np.asarray(rim, float).ravel())
def outward(m, d):   # its faces turned so that they look along d
    n = C.normals(m['v'], m['f']); m['f'] = m['f'] if (n * d).sum() > 0 else m['f'][:, ::-1]; return m
def edged(m, depth=.012, thick=.0034):   # a cut edge turned in, so that cloth has a thickness
    v, f, (a, b, r) = C.hemmed(m['v'], m['f'], [m['uv'][:, 0], m['uv'][:, 1], m['rim']], depth=depth, thick=thick); return dict(v=v, f=f, uv=np.stack([a, b], 1), rim=r)


class Coat:
    # X: the body's points and who they belong to (arms, head: shares); J: joints by name; o: the cut
    def __init__(s, X, arms, head, J, **o):
        s.J, s.o = J, o; t = X[(arms < .45) & (head < .25)]; s.x0, s.yc, s.z0 = o['axis']; s.C0 = np.array(o['axis']); s.nu = 288; s.hem = o['hem']; s.U = np.arange(s.nu) / s.nu * 2 * np.pi - np.pi; s.Q = np.arange(s.hem - .06 - s.yc, 1.42 * RHO, .006); d = np.stack([np.sin(s.U), np.cos(s.U)], 1)
        fr, bk, sd = o.get('ease', (.024, .018, .007)); ease = np.where(d[:, 1] > 0, fr, bk) * d[:, 1] ** 2 + sd * d[:, 0] ** 2; dome = t[(t[:, 1] > s.yc - .10) & (t[:, 1] < o['neck'][1] + .005)]; ball = unit(np.random.default_rng(1).normal(size=(90, 3)))
        for k in 'LR': dome = np.concatenate([dome, J['upperarm01.' + k] + np.array(o['pad']) * np.array([1 if k == 'L' else -1, 1, 1]) + ball * .022])
        H = ConvexHull(dome); dome = dome[H.vertices]; H = ConvexHull((dome[:, None] + ball * np.array([sd + .002, .010, (fr + bk) / 2])).reshape(-1, 3)); E = H.equations
        def ray(o_, D): a = D @ E[:, :3].T; b = -(E[:, 3] + o_ @ E[:, :3].T); return np.where(a > 1e-6, b / np.maximum(a, 1e-6), 9).min(1)
        R = np.zeros((len(s.Q), s.nu)); circ = np.stack([np.sin(s.U[::8]), np.cos(s.U[::8])], 1)
        for i, q in enumerate(s.Q):
            if q >= 0: ph = q / RHO; R[i] = ray(s.C0[None], np.stack([d[:, 0] * np.cos(ph), np.full(s.nu, np.sin(ph)), d[:, 1] * np.cos(ph)], 1)); continue
            y = s.yc + q; k = t[np.abs(t[:, 1] - y) < .03][:, [0, 2]] - s.C0[[0, 2]]; h = ConvexHull(k); k = (k[h.vertices][:, None] + circ * np.array([sd, (fr + bk) / 2])).reshape(-1, 2); e = ConvexHull(k).equations; a = d @ e[:, :2].T; R[i] = np.where(a > 1e-6, -e[:, 2] / np.maximum(a, 1e-6), 9).min(1)
            if q > -.08: w = sm(-.08, -.01, q); R[i] = R[i] * (1 - w) + w * ray(np.array([[s.x0, y, s.z0]]), np.stack([d[:, 0], d[:, 0] * 0, d[:, 1]], 1))
        n0 = np.argmin(np.abs(s.Q)); fall = np.interp(np.cos(s.U), [-1, 0, 1], o['fall']); need = R.copy()   # from the widest place above it the cloth falls; it comes in only as it is cut
        for i in range(n0 - 1, -1, -1): R[i] = np.maximum(R[i], R[i + 1] - fall * .006)
        R += (o['flare'] * np.clip((o['waist'] - (s.yc + s.Q)) / (o['waist'] - s.hem), 0, 1.3) ** 1.3)[:, None]; R = gaussian_filter(R, (4, 5), mode=('nearest', 'wrap')); y = s.yc + np.minimum(s.Q, 0)
        # long soft folds, as wool hangs: from the shoulder blades and the hips down; short ones where it is drawn
        for u, w, a, y0, y1, lean in o['folds']: q = np.angle(np.exp(1j * (s.U[None] - u - lean * (y0 - y)[:, None]))); R += a * sm(y0, y1, y)[:, None] * (bump(q, w) - .55 * bump(np.abs(q) - 1.9 * w, .8 * w)) * (s.Q < .02)[:, None]
        for u, y0, r, a in o.get('bulge', ()): q = np.angle(np.exp(1j * (s.U[None] - u))) * .17; R += a * bump(q, r) * np.exp(-((y - y0) / (r * 1.25)) ** 2)[:, None] * (s.Q < .02)[:, None]
        s.R = np.maximum(R, need - .004)
    def r(s, u, q): u, q = np.broadcast_arrays(u, q); k = u.shape; u, q = np.atleast_1d(u), np.atleast_1d(q); return map_coordinates(s.R, [(np.clip(q, s.Q[0], s.Q[-1]) - s.Q[0]) / .006, (u + np.pi) / (2 * np.pi) * s.nu], order=1, mode='grid-wrap').reshape(k)
    def at(s, u, q, off=0.):
        u, q = np.broadcast_arrays(np.asarray(u, float), np.asarray(q, float))
        def p(u, q): r = s.r(u, q); ph = np.maximum(q, 0) / RHO; return s.C0 + np.stack([np.sin(u) * np.cos(ph) * r, np.minimum(q, 0) + np.sin(ph) * r, np.cos(u) * np.cos(ph) * r], -1)
        x = p(u, q)
        if np.isscalar(off) and off == 0: return x
        return x + np.asarray(off)[..., None] * s.n(u, q, p)
    def n(s, u, q, p=None): p = p or s.at; e = .03; n = unit(np.cross(p(u + e, q) - p(u - e, q), p(u, q + .006) - p(u, q - .006))); d = np.stack([np.sin(u), q * 0 + .001, np.cos(u)], -1); ph = np.maximum(q, 0) / RHO; d = np.stack([np.sin(u) * np.cos(ph), np.sin(ph), np.cos(u) * np.cos(ph)], -1); return n * np.sign((n * d).sum(-1, keepdims=True))
    def of(s, x): d = x - s.C0; h = np.hypot(d[..., 0], d[..., 2]); up = d[..., 1] > 0; ph = np.arctan2(d[..., 1], h); return np.arctan2(d[..., 0], d[..., 2]), np.where(up, ph * RHO, d[..., 1]), np.where(up, np.linalg.norm(d, axis=-1), h)
    def out(s, x, gap=.0025):   # what has got inside comes out again
        u, q, r = s.of(x); R = s.r(u, q) + gap; d = x - s.C0; d = np.where((q > 0)[..., None], d, d * np.array([1, 0, 1])); return x + d / np.maximum(r, 1e-6)[..., None] * np.maximum(R - r, 0)[..., None]
    def onto(s, x, off): u, q, _ = s.of(x); return s.at(u, q, off)

    # the edge of a front: the x it keeps at a height (from the middle), found on the cloth
    def edge(s, side, q, xr):
        u = np.linspace(-.5, 1.9, 481) * side; P = s.at(u[:, None], np.atleast_1d(q)[None]); ok = (P[..., 0] - s.x0) * side >= xr(P[..., 1]); return u[np.argmax(ok, 0)]
    def neckline(s, u):   # where the cloth meets the neck
        q = np.linspace(0, s.Q[-1], 240); x, y, z, r = s.o['neck']; P = s.at(np.asarray(u)[..., None], q); d = np.hypot(P[..., 0] - x, P[..., 2] - z); return q[np.argmax(d < r, -1)]

    def body(s):
        o = s.o; T = np.linspace(0, 1, 118); K = 210; k = np.linspace(0, 1, K); f = .5 - .5 * np.cos(np.pi * k); k = .8 * k + .2 * f; qh = s.hem - s.yc; Q = np.tile(np.linspace(.2, qh, len(T))[:, None], K); U = np.zeros_like(Q)
        for _ in range(7):
            a = np.stack([s.edge(1, Q[j, :1], o['front'][0])[0] for j in range(len(T))]); b = np.array([s.edge(-1, Q[j, -1:], o['front'][1])[0] for j in range(len(T))]) + 2 * np.pi; U = a[:, None] * (1 - k) + b[:, None] * k; top = s.neckline(U[0]); Q = top[None] * (1 - T[:, None]) + qh * T[:, None]
        under = np.where(o.get('closed', 0) > 0, -.006 * sm(.35, .15, (2 * np.pi - U)) * sm(o.get('closed', 0) + .05, o.get('closed', 0) - .02, s.yc + Q), 0); P = s.at(U, Q, under); s.edges = (U, Q); row = np.linalg.norm(np.diff(P, axis=1), axis=2); X = np.concatenate([np.zeros((len(T), 1)), np.cumsum(row, 1)], 1); Y = np.concatenate([np.zeros((1, K)), np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=2), 0)]); mid = np.abs(U - np.pi) * np.maximum(s.r(U, Q) * np.cos(np.maximum(Q, 0) / RHO), .01)
        side = [np.where(Q < .0, np.abs(np.angle(np.exp(1j * (U - w)))) * .17, 1) for w in (1.72, -1.72)]; rim = np.minimum.reduce([X, X[:, -1:] - X, Y[-1:] - Y, mid, *side]); return [edged(outward(grid(P, np.stack([X - X[:, K // 2:K // 2 + 1], -Y], -1), rim), unit((P - s.C0) * np.array([1, .6, 1])).reshape(-1, 3)))]

    def lapel(s, side):   # turned over along the line from the neck to the top button; it rolls, it is not ironed flat
        o = s.o; w, y0, y1 = o['lapel']; xr = o['front'][0 if side > 0 else 1]; n, m = 44, 22; p = np.linspace(0, 1, n); out = []; ys = y0 + (y1 - y0) * p; q0 = np.zeros(n)
        for _ in range(12): u0 = np.array([s.edge(side, q, xr)[0] for q in q0]); P = s.at(u0, q0); q0 = q0 + (ys - P[:, 1]) * .8   # (the roll line, at even heights)
        width = w * sm(-.12, .66, p) ** .8 * (1 + .05 * np.sin(p * 3)); g = np.linspace(0, 1, m - 6); a = np.linspace(0, np.pi, 7)[:-1]; R0 = .0055 * (.5 + .5 * sm(0, .2, p)); base = s.at(u0, q0); ahead = unit(np.gradient(base, axis=0)); N = s.n(u0, q0); across = unit(np.cross(N, ahead)); across *= np.sign((across * np.array([side, 0, -.35])).sum(1, keepdims=True)); rows = []
        for t in a: rows.append(base + across * (-R0 * np.sin(t))[:, None] + N * (R0 * (1 - np.cos(t)))[:, None])
        for t in g: x = base + across * (width * t)[:, None] - ahead * (o.get('gorge', .30) * width * t * sm(.72, 1, p))[:, None]; off = .0042 + (2 * R0 - .0042) * np.exp(-(width * t) / .016) + .0025 * np.sin(np.pi * t) * sm(0, .4, p); rows.append(s.onto(x, off))
        P = np.stack(rows, 1); d = np.concatenate([a * 0, width.mean() * g]); X = np.tile(np.concatenate([a * .0055, .0165 + g * w]), (n, 1)); Y = np.tile(p[:, None] * (y1 - y0) * 1.1, (1, m)); W = np.concatenate([np.full((n, 6), 1.), (1 - g)[None] * width[:, None]], 1); rim = np.minimum(np.maximum(W, 0) + 0, (1 - p)[:, None] * (y1 - y0)); return edged(outward(grid(P, np.stack([X, Y], -1), rim), np.tile(np.repeat(N[:, None], m, 1).reshape(-1, 3), (1, 1))), .010, .003)

    def collar(s):   # it stands round the neck, folds over and lies on back and shoulders
        o = s.o; st, fallb, fallf, open_ = o['collar']; n, m = 84, 26; k = np.linspace(0, 1, n); U, Q = s.edges; u = U[0, 0] * (1 - k) + U[0, -1] * k; u = u + 0; q = s.neckline(u); B = s.at(u, q); nx, _, nz, _ = o['neck']; away = unit((B - np.array([nx, 0, nz])) * np.array([1, 0, 1])); b = np.sin(np.pi * k) ** .7; end = np.minimum(k, 1 - k); stand = st * (.45 + .55 * b); fall = fallf * (1 - b) + fallb * b; up = np.array([0, 1., 0]); rows = []
        F = B + up * stand[:, None] + away * (.004 + .010 * (1 - b))[:, None]; down = np.stack([s.at(u, q - .0012 * i) for i in range(1, 110)]); ln = np.concatenate([np.zeros((1, n)), np.cumsum(np.linalg.norm(np.diff(np.concatenate([B[None], down]), axis=0), axis=2), 0)]); path = np.concatenate([B[None], down])
        def on(dist): i = np.array([np.interp(dist[j], ln[:, j], np.arange(len(ln))) for j in range(n)]); return s.at(u, q - .0012 * i, .0052)
        for t in np.linspace(0, 1, 7)[:-1]: rows.append(B + (F - B) * t + away * (.003 * np.sin(np.pi * t)) - away * .002)
        for t in np.linspace(0, np.pi, 6)[:-1]: rows.append(F + away * (.0045 * (1 - np.cos(t))) + up * (.0045 * np.sin(t)))
        T0 = F + away * .009; D = fall - stand * .8; even = lambda x: gaussian_filter(x, (3, 0), mode='nearest'); O = even(on(np.maximum(D, .02))); mid = even(on(np.maximum(D * .45, .008))) + up * .006 + away * .004
        for t in np.linspace(0, 1, m - 11): rows.append(T0 * (1 - t) ** 2 + 2 * t * (1 - t) * mid + O * t ** 2)
        P = np.stack(rows, 0); lo = unit(np.gradient(P, axis=1)); cut = (1 - np.clip(np.arange(m) - 10, 0, None) / (m - 11)); P = P + lo * (o.get('point', .012) * (1 - cut)[:, None] * (np.exp(-end / .05) * np.sign(k - .5) * -1)[None])[..., None] * -1; X = np.concatenate([np.zeros((m, 1)), np.cumsum(np.linalg.norm(np.diff(P, axis=1), axis=2), 1)], 1); Y = np.concatenate([np.zeros((1, n)), np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=2), 0)]); rim = np.minimum(np.minimum(X, X[:, -1:] - X), Y[-1:] - Y); rim = np.where(np.arange(m)[:, None] < 9, 1, rim); N = np.tile(away, (m, 1)); N[:7 * n] *= -1; g = grid(P, np.stack([X, Y], -1), rim); nn = C.normals(g['v'], g['f']); g['f'] = g['f'] if (nn[8 * n:] * N[8 * n:]).sum() > 0 else g['f'][:, ::-1]; return edged(g, .0035, .003)

    def sleeve(s, k, way, end, big, pocket=None, cuff=False, inner=None):   # set in at the armhole, then a tube of its own over the arm; way: shoulder, elbow, wrist
        o = s.o; g = 1 if k == 'L' else -1; A, E, H = (np.array(x, float) for x in way); n = 72; al = np.pi + np.arange(n) / n * 2 * np.pi; ca, sa = np.cos(al), np.sin(al); xs, yt, yb, zs, hd = o['hole']; xs = s.x0 + g * xs
        M = np.stack([xs - g * (.022 * sa ** 2 + .010 * (1 - ca) / 2), (yt + yb) / 2 + (yt - yb) / 2 * ca, zs + hd * sa * (1 - .12 * ca)], 1); A0 = s.onto(M, np.zeros(n)); la, lb = np.linalg.norm(E - A), np.linalg.norm(H - E); d1, d2 = (E - A) / la, (H - E) / lb; L = la + lb; bend = np.arccos(np.clip(d1 @ d2, -1, 1))
        S = np.arange(.0, end * L + 1e-9, .0065) if end <= 1 else np.linspace(0, end * L, int(end * L / .0065)); soft = .035; w = sm(la - soft * 1.6, la + soft * 1.6, S)
        cen = lambda x: np.where((x < la)[:, None], A + d1 * x[:, None], E + d2 * (x - la)[:, None]); cl = sum(cen(np.clip(S + e, 0, None)) for e in np.linspace(-soft, soft, 9)) / 9; T = unit(np.gradient(cl, axis=0)); F = np.zeros_like(T); f = np.array([0, 0, 1.]); f = unit(f - f @ T[0] * T[0])
        for i in range(len(S)): f = unit(f - f @ T[i] * T[i]); F[i] = f
        O = np.cross(F, T); O *= g * np.sign((O[0] * np.array([1, 0, 0])).sum()); t = S / L; ra = np.interp(t, [0, .22, .5, .8, 1.1], big[0]); rb = np.interp(t, [0, .22, .5, .8, 1.1], big[1]); level = np.sqrt(np.maximum(0, 1 - T[:, 1] ** 2)); cl = cl + np.array([0, -1., 0]) * (np.maximum(rb, ra) - .043)[:, None].clip(0) * (level ** 2)[:, None]
        R = cl[:, None] + O[:, None] * (rb[:, None] * ca)[..., None] + F[:, None] * (ra[:, None] * sa)[..., None]; nr = unit(O[:, None] * (ca / rb[:, None])[..., None] + F[:, None] * (sa / ra[:, None])[..., None])
        # folds: pressed together inside the elbow, fanning out and gone at its back; drawn from the armhole; a little stowed above the cuff
        into = -unit(d1 - d2) if bend > .1 else np.array([0, 0, 1.]); ain = np.arctan2(F[np.argmin(np.abs(S - la))] @ -into * -1, O[np.argmin(np.abs(S - la))] @ into); q = np.angle(np.exp(1j * (al[None] - ain))); x = S[:, None] - la; D = np.zeros((len(S), n)); amp = .0035 + .0065 * min(1, bend / 1.4); fan = x * (1 + .55 * q ** 2) + .006 * np.sin(q * 1.7 + .4)
        for c_, w_, h_, sk in o.get('elbow', ((-.052, .017, .7, .5), (-.018, .015, 1.0, .1), (.016, .014, .9, -.3), (.048, .018, .6, -.7))): D -= 1.5 * amp * h_ * np.exp(-np.abs((fan - c_ + .012 * sk * q) / (w_ * .5)) ** 1.3) * bump(q, .95 + .25 * sk)
        D += amp * .75 * bump(x + .004, .062) * bump(q, 1.1)
        for a0, s0, s1, tw, h_ in o.get('drag', ((.95, .10, .24, .8, 1.), (-1.15, .09, .22, -.7, .8), (2.4, .28, .40, .9, .7))): c_ = a0 + g * tw * (S[:, None] - s0) / (s1 - s0); d_ = np.angle(np.exp(1j * (al[None] - c_))); D += h_ * .0034 * (bump(d_, .30) - .7 * bump(np.abs(d_) - .52, .24)) * (sm(s0 - .03, s0 + .04, S) * sm(s1 + .04, s1 - .02, S))[:, None]
        last = end * L; st = o.get('stow', .003)
        for c_, h_, sk in ((-.105, .7, .8), (-.075, 1., -.5), (-.052, .8, .3)): D -= st * 1.5 * h_ * np.exp(-np.abs((S[:, None] - last - c_ + .016 * np.sin(al[None] + sk * 3)) / .0075) ** 1.3) * (.5 + .5 * np.sin(al[None] * 1. - sk))
        D += .0020 * np.sin(al[None] * 2 + S[:, None] * 13 + g) * sm(.08, .2, S)[:, None]; R = R + nr * D[..., None]
        i1 = np.argmin(np.abs(S - o.get('cap', .125))); E1, D1 = R[i1], (R[i1 + 1] - R[i1 - 1]) / 2 / .0065; T0 = unit(np.stack([g * (.62 + .38 * ca), -(.34 - .30 * ca) * np.ones(n), .30 * sa], 1)); far = np.linalg.norm(E1 - A0, axis=1); m = 20; h = np.linspace(0, 1, m)[:, None, None]; h2, h3 = h * h, h ** 3
        cap = (2 * h3 - 3 * h2 + 1) * A0 + (h3 - 2 * h2 + h) * (T0 * (far * (.92 + .10 * ca))[:, None]) + (3 * h2 - 2 * h3) * E1 + (h3 - h2) * (D1 * (far * 1.0)[:, None]); cap = cap + unit(T0 + np.array([0, .4, 0]))[None] * (.0014 * bump(h - .10, .09)); P = np.concatenate([cap[:-1], R[i1:]]); keep = np.concatenate([np.linspace(0, .1, m - 1), S[i1:]])
        gap = .003 * sm(0, .03, np.concatenate([h[:-1, 0, 0] * .12, np.full(len(S) - i1, 1.)])); o_ = s.out(P, 0.003); dn = 1 if pocket is None else 1 - sm(pocket - .03, pocket + .01, keep)[:, None, None]; P = P + (o_ - P) * dn * sm(0, .02, np.concatenate([h[:-1, 0, 0] * .1, np.full(len(S) - i1, 1.)]))[:, None, None]
        P = np.concatenate([P, P[:, :1]], 1); X = np.concatenate([np.zeros((len(P), 1)), np.cumsum(np.linalg.norm(np.diff(P, axis=1), axis=2), 1)], 1); Y = np.concatenate([np.zeros((1, n + 1)), np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=2), 0)]); aa = np.append(al, al[0] + 2 * np.pi); seam = np.abs(np.angle(np.exp(1j * (aa + 2.0)))) * .062 + .2 * sm(.03, .0, Y); rim = np.minimum.reduce([Y, Y[-1:] - Y if pocket is None else Y * 0 + 1, seam]); c = np.concatenate([np.repeat(cap[:-1].mean(1, keepdims=True), n + 1, 1), np.repeat(cl[i1:, None], n + 1, 1)]); m_ = outward(grid(P, np.stack([X, -Y], -1), rim), unit(P - c).reshape(-1, 3)); out = [edged(m_, .016, .0034) if pocket is None else m_]
        if cuff:   # turned back
            a_ = Y[-1].mean() - .068; i = np.argmax(Y.mean(1) > a_); B = P[i:] + unit(P[i:] - c[i:]) * (.0052 - .002 * bump(np.linspace(0, 1, len(P) - i), .12))[:, None, None]; y = Y[i:] - Y[i:i + 1]; out.append(edged(outward(grid(B, np.stack([X[i:], -Y[i:]], -1), np.minimum(y, y[-1:] - y)), unit(P[i:] - c[i:]).reshape(-1, 3)), .008, .003))
        s.elbow = Y.mean(1)[np.argmin(np.abs(keep - la))]; return out

    def welt(s, a, b, wide=.026, off=.0055):   # a strip laid on along a line (y and angle): a pocket's edge
        n, m = 30, 9; a, b = np.array(a, float), np.array(b, float); t = np.linspace(-.03, 1.03, n)[:, None]; L = s.at(np.linspace(a[0], b[0], n), np.linspace(a[1], b[1], n) - s.yc); al = unit(np.gradient(L, axis=0)); N = s.n(np.linspace(a[0], b[0], n), np.linspace(a[1], b[1], n) - s.yc); ac = unit(np.cross(N, al)); ac *= np.sign(ac[:, 2:3] + 1e-9); w = np.linspace(0, 1, m); P = np.stack([s.onto(L + ac * (wide * x), np.full(n, off - .0012 * abs(2 * x - 1) ** 3)) for x in w], 1); X = np.tile(w * wide, (n, 1)); l = np.linalg.norm(L[-1] - L[0]); Y = np.tile(np.linspace(0, l, n)[:, None], (1, m)); return edged(outward(grid(P, np.stack([X, Y], -1), np.minimum.reduce([X, wide - X, Y, l - Y])), np.repeat(N[:, None], m, 1).reshape(-1, 3)), .006, .0045)

    def button(s, u, y, r=.0135, off=.004, on=None):
        x = s.at(u, y - s.yc, off) if on is None else on[0]; n = s.n(np.float64(u), np.float64(y - s.yc)) if on is None else on[1]; a = unit(np.cross(n, [.1, 1, .2])); b = np.cross(n, a); k = 14; t = np.arange(k) / k * 2 * np.pi; prof = [(1, 0), (1.0, .0022), (.86, .0036), (.70, .0026), (.0, .0024)]; P = np.stack([x + n * h + (a * np.cos(t)[:, None] + b * np.sin(t)[:, None]) * r * q for q, h in prof]); P = np.concatenate([P, P[:, :1]], 1); m = grid(P, np.zeros(P.shape[:2] + (2,)), np.ones(P.shape[:2])); return outward(m, np.tile(n, (len(m['v']), 1)))


def smooth(v, f):   # normals, with points in one place taken as one, so that a tube's own seam does not show
    n = np.zeros_like(v); c = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]); _, i = np.unique(np.round(v, 6), axis=0, return_inverse=True); i = i.ravel(); t = np.zeros((i.max() + 1, 3))
    for k in range(3): np.add.at(t, i[f[:, k]], c)
    return unit(t[i])


L_ = lambda *k: lambda y: np.interp(y, [a for a, _ in k], [b for _, b in k])
CUT = dict(
    you=dict(axis=(-.03, 1.20, .04), hem=.57, waist=1.0, flare=.020, fall=(.008, .075, .02), pad=(.002, .018, 0), neck=(-.02, 1.440, .018, .070), front=[L_((1.055, -.022), (1.41, .056))] * 2, closed=1.055, lapel=(.088, 1.058, 1.392), gorge=.16, collar=(.040, .080, .078, 0), hole=(.146, 1.372, 1.20, .018, .073), cap=.125,
             folds=[(np.pi - .6, .17, .005, 1.22, .80, .1), (np.pi + .5, .2, .005, 1.2, .8, 0), (2.25, .13, .006, 1.0, .62, -.1), (1.2, .13, .007, .84, .60, 0), (.62, .12, .005, .82, .60, 0), (-1.2, .2, .006, .9, .6, 0)], bulge=[(1.00, .862, .066, .030), (-1.00, .862, .066, .026)]),
    friend=dict(axis=(.035, 1.22, .045), hem=.735, waist=1.0, flare=.012, fall=(.0, .05, .012), pad=(.004, .022, 0), neck=(.03, 1.480, .043, .078), front=[L_((.735, .118), (1.10, .086), (1.43, .064))] * 2, lapel=(.096, 1.10, 1.425), gorge=.16, collar=(.040, .085, .080, 0), hole=(.172, 1.417, 1.225, .042, .083), cap=.135, stow=.0040,
                folds=[(np.pi + .55, .17, .006, 1.25, .85, -.1), (np.pi - .5, .2, .005, 1.25, .85, 0), (-2.2, .14, .006, 1.05, .78, .1), (-1.0, .13, .006, .95, .78, 0), (-.62, .10, .005, 1.05, .8, 0), (1.2, .2, .006, .95, .75, 0)]))


def coat(who, X, arms, head, J):   # -> the coat, [(name, mesh, triangles, where along the arm its points lie from the elbow or None)]
    s = Coat(X, arms, head, J, **CUT[who]); v = lambda *a: np.array(a, float); out = [('body', q, 5000, None) for q in s.body()] + [('lapel', s.lapel(1), 460, None), ('lapel', s.lapel(-1), 460, None), ('collar', s.collar(), 850, None)]
    def arm(k, way, end, big, tris, **o): L = s.sleeve(k, way, end, big, **o); return [('sleeve', q, n, -q['uv'][:, 1] - s.elbow) for q, n in zip(L, tris)]
    if who == 'you':
        for k, g, n in (('L', 1, 2300), ('R', -1, 600)):
            sh = J['upperarm01.' + k] + v(.010 * g, 0, 0); el = v(s.x0 + g * .232, 1.105, -.052); wr = v(s.x0 + g * .150, .915, .082); out += arm(k, (sh, el, wr), 1.06, ([.070, .068, .062, .054, .046], [.054, .056, .054, .047, .036]), [n], pocket=.375); out.append(('welt', s.welt((.80 * g, 1.005), (1.30 * g, .862), .028, .0075), 150, None))
        for y in (1.045, .925, .805): out.append(('button', s.button(.085, y), 72, None))
    else:
        out += arm('R', (J['upperarm01.R'] + v(-.012, 0, 0), J['lowerarm01.R'] + v(-.010, 0, -.012), J['wrist.R'] + v(-.004, 0, 0)), .985, ([.076, .074, .067, .061, .055], [.060, .061, .058, .054, .048]), [2200, 520], cuff=True)
        out += arm('L', (J['upperarm01.L'] + v(.012, 0, 0), J['lowerarm01.L'] + v(.004, -.006, -.012), J['wrist.L']), .955, ([.076, .075, .068, .060, .053], [.060, .062, .062, .056, .048]), [1300, 460], cuff=True); out.append(('welt', s.welt((-1.02, 1.0), (-1.30, .855), .030, .006), 150, None))
        for y in (1.075, .96, .845): out.append(('button', s.button(s.edge(-1, np.array([y - s.yc]), s.o['front'][1])[0] - .14, y, .0145), 72, None))
    return s, out


def covered(s, x, far=.03):   # which places under the coat nobody sees
    u, q, r = s.of(x); r = s.r(u, q); U, Q = s.edges; i = np.clip(np.searchsorted(-Q[:, 0], -q), 0, len(Q) - 1); w = np.where(u < 0, u + 2 * np.pi, u); w = np.where(w < U[i, 0] - 1, w + 2 * np.pi, w); m = far / np.maximum(r * np.cos(np.maximum(q, 0) / RHO), .05); return (w > U[i, 0] + m) & (w < U[i, -1] - m) & (s.yc + q > s.hem + .03) & (q < s.neckline(u) - .02)
