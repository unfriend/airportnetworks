"""The cut face of the cortex (plates A to E): one moist, pale face over the whole field, as a thick slice under a lens shows it. Every cell of the wall (br_wall.py, people) that the cut goes
through shows its body with its nucleus, those just under it shimmer up; upright trunks stand side by side; small vessels lie open; the sheathed cables pass; and between them all the packed
felt of thin branches, which is the picture of plate E's own tissue (br_pil.py), laid on in patches. A few cells are stained silver as in Golgi's slices, and stand out in the round.
What is where hangs on the place in the picture alone, so every plate shows the same. Micrometres."""
from br_wall import *
FACE = -95.   # (how far behind the measured cell's own plane the cut lies: the set brings it up to the thorn as one comes near, br_block.js, flat)
# the tones of the layers (I to VI, white matter), cool and pearly: the one warm thing is the measured cell
TONE = [lin(c) for c in ('#94807f', '#836a6b', '#8d7473', '#7b6264', '#886e6c', '#8e7772', '#bba994')]
BODY = dict(cyt=lin('#b796a3'), clump=lin('#937084'), nuc=lin('#dcc6c6'), dot=lin('#6a4458'), small=lin('#a68795'), astro=lin('#93808a'), oligo=lin('#84697a'), edge=lin('#472f3a'))   # (paler than the ground they lie in: a thick slice with the light behind it)
LUMEN, CELLS, WALL, SHEATH, SHEATH_, SILVER = (lin(c) for c in ('#43121a', '#86241f', '#b08579', '#ab9a8e', '#56454d', '#b3a7a6'))
_t = {}; _tan = np.tan(np.radians(PITCH))
def grain():
    """an even cloth of soft noise, 512 x 512, that meets itself at its sides"""
    if 'g' not in _t: r = rng(3).normal(size=(512, 512)); a = sum(w * (lambda q: q / q.std())(ndimage.gaussian_filter(r + 0 * r, s, mode='wrap')) for w, s in ((.6, 1.6), (.6, 4.), (.4, 11.))); _t['g'] = (a / a.std()).astype(F)
    return _t['g']
@nb.njit(cache=True, fastmath=True)
def _bodies(A, H, x0, y1, s, C, U, half, dz, kind, key, soft, alpha, G, cyt, clump, nuc, dot, edge, lean):
    """cells, cut or a little under the cut, each into the picture A (colour) and H (height): half: half its width; dz: how far its middle lies from the cut (minus: under it)"""
    ny, nx = H.shape; bump = np.zeros(6); at = np.zeros(6)
    for m in range(len(half)):
        h = half[m]; k = kind[m]; sec = max(0., 1 - (dz[m] / h) ** 2) ** .5; under = max(0., -dz[m] - .55 * h); q = max(sec, .55 if dz[m] < 0 else 0.); a0 = alpha[m]
        if q * h < .3 * s or a0 <= .01: continue
        w = (.6 * s + soft * under) / h; big = 2.3 if k < 2 else 1.25; R0 = big * h * q + 3 * w * h; i0, i1 = max(0, int((C[m, 0] - R0 - x0) / s)), min(nx, int((C[m, 0] + R0 - x0) / s) + 2); j0, j1 = max(0, int((y1 - C[m, 1] - R0) / s)), min(ny, int((y1 - C[m, 1] + R0) / s) + 2)
        if i0 >= i1 or j0 >= j1: continue
        np.random.seed(key[m] & 0x7FFFFFFF); nb_ = 0
        if k < 2:
            nb_ = 2 + int(np.random.random() * 2.6)
            for b in range(nb_): at[b] = (1 if b % 2 else -1) * (1.75 + .9 * np.random.random()); bump[b] = .22 + .38 * np.random.random()
        ap = .80 + .35 * np.random.random() if k < 2 else 0.; wob, ph = .05 + .05 * np.random.random(), 6.28 * np.random.random(); ov = 1 + (.22 if k == 2 else .10) * (np.random.random() - .3); tn = .88 + .24 * np.random.random(); rn = .60 if k < 2 else .72; nx_, ny_ = .12 * (np.random.random() - .5), .12 * (np.random.random() - .5); dx, dy = .30 * (np.random.random() - .5), .30 * (np.random.random() - .5); gx, gy = np.random.randint(512), np.random.randint(512); see = q * max(0., 1 - 1.3 * abs(dz[m]) / h) if dz[m] < 0 or True else 0.
        for j in range(j0, j1):
            py = (y1 - (j + .5) * s - C[m, 1]) / h
            for i in range(i0, i1):
                px = (x0 + (i + .5) * s - C[m, 0]) / h; v = px * U[m, 0] + py * U[m, 1]; u = px * U[m, 1] - py * U[m, 0]; r = (u * u * ov + v * v / ov) ** .5; th = np.arctan2(u, v); R = .93 + wob * np.sin(3 * th + ph)
                if k < 2:
                    R += ap * np.exp(-(abs(th) / .40) ** 1.6)
                    for b in range(nb_): e = abs(th - at[b]); e = min(e, 6.2832 - e); R += bump[b] * np.exp(-(e / .24) ** 1.7)
                R *= q; d = (r - R) * (.62 if R > 1.05 * q else .95)
                if d > 1.5 * w: continue
                a = min(1., max(0., .5 - d / w)) if w > 0 else (1. if d < 0 else 0.); a = a * a * (3 - 2 * a) * a0
                if a <= 0: continue
                g = G[(gy + int(j * s / h * 34)) & 511, (gx + int(i * s / h * 34)) & 511]; g2 = G[(gy + int(j * s / h * 90)) & 511, (gx + int(i * s / h * 90)) & 511]; cl = min(1., max(0., .42 + .42 * g + .15 * g2)) if k < 3 else .25
                rr = ((u - nx_) ** 2 + (v - ny_ + .05) ** 2) ** .5; N = rn * max(see, 0.) ** .5 if k != 4 else .9; n_ = min(1., max(0., .5 - (rr - N) / (w + .05))) if N > .15 else 0.; ring = max(0., 1 - abs(rr - N) / (.06 + w)) if N > .15 else 0.; o_ = min(1., max(0., .5 - (((u - nx_ - dx) ** 2 + (v - ny_ - dy + .05) ** 2) ** .5 - .15) / (w + .03))) if N > .3 and k < 3 else 0.; e_ = min(1., max(0., 1 + (d - .02) / (.07 + w * .7)))
                for c in range(3):
                    z = cyt[m, c] * (1 - cl) + clump[m, c] * cl; z = z * tn * (1 - n_) + nuc[m, c] * (1 + .07 * g2) * n_; z = z * (1 - .45 * ring) + edge[c] * .45 * ring; z = z * (1 - o_ * .9) + dot[c] * .9 * o_; z = z * (1 - .55 * e_) + edge[c] * .55 * e_; A[j, i, c] = A[j, i, c] * (1 - a) + z * a
                H[j, i] += a * lean * h * (.30 * max(0., 1 - (r / max(R, .05)) ** 2) ** .5 - .10 * n_ + .10 * o_)
@nb.njit(cache=True, fastmath=True)
def _lines(D, I, T, U, x0, y1, s, P, off, R, near):
    """lines into a layer: at every point of the picture the nearest one's edge (D, inside under nought), which (I), how far along (T) and how far across it, -1 to 1 (U)"""
    ny, nx = D.shape
    for m in range(len(off) - 1):
        for q in range(off[m], off[m + 1] - 1):
            ax, ay, bx, by = P[q, 0], P[q, 1], P[q + 1, 0], P[q + 1, 1]; ra, rb = R[q], R[q + 1]
            if ra <= 0 and rb <= 0: continue
            w = max(ra, rb) + near; i0, i1 = max(0, int((min(ax, bx) - w - x0) / s)), min(nx, int((max(ax, bx) + w - x0) / s) + 2); j0, j1 = max(0, int((y1 - max(ay, by) - w) / s)), min(ny, int((y1 - min(ay, by) + w) / s) + 2); vx, vy = bx - ax, by - ay; l2 = vx * vx + vy * vy + 1e-12; l = l2 ** .5
            for j in range(j0, j1):
                y = y1 - (j + .5) * s - ay
                for i in range(i0, i1):
                    x = x0 + (i + .5) * s - ax; t = min(1., max(0., (x * vx + y * vy) / l2)); r = ra + (rb - ra) * t; d = ((x - t * vx) ** 2 + (y - t * vy) ** 2) ** .5
                    if d - r < D[j, i] and d - r < near: D[j, i] = d - r; I[j, i] = m; T[j, i] = (q - off[m] + t) / (off[m + 1] - off[m] - 1); U[j, i] = (x * vy - y * vx) / l / max(r, 1e-6)
class Page:
    """a stretch of the picture: its colour and how high it stands; s: micrometres a point"""
    def __init__(s, x0, y1, W, H, px): s.x0, s.y1, s.s, s.nx, s.ny = x0, y1, px, W, H; s.A = np.zeros((H, W, 3), F); s.H = np.zeros((H, W), F)
    def xy(s): return np.meshgrid(s.x0 + (np.arange(s.nx) + .5) * s.s, s.y1 - (np.arange(s.ny) + .5) * s.s)
    def layer(s, W, near): D = np.full((s.ny, s.nx), 9e9, F); I = np.full((s.ny, s.nx), -1, np.int32); T, U = np.zeros((s.ny, s.nx), F), np.zeros((s.ny, s.nx), F); _lines(D, I, T, U, s.x0, s.y1, s.s, np.asarray(W[0], float), np.asarray(W[1], np.int64), np.asarray(W[2], float), near); return D, I, T, U
    def inn(s, P, m): return (P[:, 0] > s.x0 - m) & (P[:, 0] < s.x0 + s.nx * s.s + m) & (P[:, 1] < s.y1 + m) & (P[:, 1] > s.y1 - s.ny * s.s - m)
    def lay(s, a, c): s.A = s.A * (1 - a[..., None]) + c * a[..., None]
def patched(pg, tex, st, size=17., seed=5):
    """the packed felt of thin branches over any field: patches of its picture (tex: colour and height; st: micrometres a point of it), each turned its own way, put together along winding seams"""
    r = rng(seed); X, Y = pg.xy(); gx = np.arange(pg.x0 - 3 * size, pg.x0 + pg.nx * pg.s + 3 * size, size); gy = np.arange(pg.y1 - pg.ny * pg.s - 3 * size, pg.y1 + 3 * size, size); ix = np.round(gx / size).astype(int); iy = np.round(gy / size).astype(int); IX, IY = np.meshgrid(ix, iy); IX, IY = IX.ravel(), IY.ravel(); S0 = np.stack([(IX + .7 * u_(IX + 9999, IY + 9999, 1)) * size, (IY + .7 * u_(IX + 9999, IY + 9999, 2)) * size], 1); key = mix_(IX + 9999, IY + 9999, 3); t = cKDTree(S0); w = size * .12; h, wd = tex.shape[:2]; out = np.empty(X.shape + (tex.shape[2],), F)
    for j in range(0, pg.ny, 256):
        x, y = X[j:j + 256].ravel(), Y[j:j + 256].ravel(); q = np.stack([x + w * np.sin(y / size * 9 + 2 * np.sin(x / size * 5)), y + w * np.sin(x / size * 8 + 2 * np.sin(y / size * 6))], 1); i = t.query(q)[1]; k = key[i]; a = u_(k, 4) * 6.2832; f = np.where(u_(k, 5) < .5, -1., 1.); dx, dy = (x - S0[i, 0]) * f, y - S0[i, 1]; m = size * 1.3; cx = m + u_(k, 6) * max(wd * st - 2 * m, 0); cy = m + u_(k, 7) * max(h * st - 2 * m, 0); u = cx + dx * np.cos(a) - dy * np.sin(a); v = cy + dx * np.sin(a) + dy * np.cos(a)
        for c in range(tex.shape[2]): out[j:j + 256, :, c] = ndimage.map_coordinates(tex[..., c], [v / st - .5, u / st - .5], order=1, mode='mirror').reshape(-1, pg.nx)
    return out
def felt(px):
    """the picture of the felt at a point size of px micrometres: colour over its own mean, and height (from plate E's own tissue: br_pil.py, felt_)"""
    z = np.load(os.path.join(WORK, 'felt.npz')); c, h, st = z['c'].astype(F), z['h'].astype(F), float(z['st']); f = px / st; a = np.concatenate([c / c.mean((0, 1)), h[..., None]], -1)
    if f > 1.05: W, H = int(a.shape[1] / f), int(a.shape[0] / f); a = shrink(a, W, H); st = st * c.shape[1] / W
    return a, st
def cut_people(pg, C, m=40.):
    k = pg.inn(C['P'], m) & (C['P'][:, 2] < FACE + 24) & (C['P'][:, 2] > FACE - 30); return {q: v[k] for q, v in C.items()}
def clear_of(P, r=15.): return np.hypot(P[:, 0] - THORN[0], P[:, 1] - THORN[1]) > r
def big(pg, C, VS, B, fine=1., keep=True):
    """what is larger than the felt, over it: trunks, sheathed cables, bodies, vessels. fine: how much of the small detail (0 from far, 1 near)"""
    s = pg.s; c = cut_people(pg, C, 60.); P, half, kind, key, up, d = (c[k] for k in ('P', 'half', 'kind', 'key', 'up', 'd')); dz = P[:, 2] - FACE; far_ = clear_of(P, 17 + 2 * half.max() if len(half) else 17); G = grain(); X, Y = pg.xy(); u = lambda *k: u_(key, *k)
    if len(half): from br_pil import hero_lines; q = hero_lines()[0]; far_ &= cKDTree(np.stack([q[:, 0] + THORN[0], q[:, 1] + THORN[1] - q[:, 2] * _tan], 1)).query(P[:, :2])[0] > half * 1.5 + 2   # (no other body where the measured cell's branches run by the thorn)
    # the upright trunks: every large cell under the cut sends one up through it
    q = np.where((kind < 2) & (np.abs(dz) > half * .75) & (np.abs(dz) < 15))[0]
    a = pg.inn(C['P'] + [0, 0, 0], 20) | ((np.abs(C['P'][:, 0] - pg.x0 - pg.nx * s / 2) < pg.nx * s / 2 + 20) & (C['P'][:, 1] < pg.y1) & (C['P'][:, 1] > pg.y1 - pg.ny * s - 700)); a &= (C['kind'] < 2) & (C['half'] > 7.2) & (u_(C['key'], 206) < .5) & (C['P'][:, 2] < FACE - 5) & (C['P'][:, 2] > FACE - 24); i = np.where(a)[0]; n = len(i)
    if n:
        k_ = C['key'][i]; L = np.minimum(C['d'][i] - 60, 160 + 900 * u_(k_, 201) ** 1.5) * 1.; ok = L > 60; i, k_, L = i[ok], k_[ok], L[ok]; r0 = C['half'][i] * (.10 + .05 * u_(k_, 202)); Dv = norm(C['up'][i] + np.stack([.05 * (u_(k_, 203) - .5), 0 * L, 0 * L], 1)); W = walks(C['P'][i] + C['up'][i] * C['half'][i, None] * 1.2, Dv, L, r0, r0 * .62, C['up'][i], .004, .006, 12., k_); R = W[2] * S_(0, .06, W[3]) * S_(1, .9, W[3]) if True else W[2]; nx_ = clear_of(W[0], 15.); D, I, T, U = pg.layer((W[0], W[1], np.where(nx_, R, 0)), 1.2 * s); w = .55 * s; al = S_(w, -w, D) * (I >= 0) * (.66 + .28 * u_(k_[np.maximum(I, 0)], 204)); t = pg.A * 0 + lin('#7f636a'); t = t * (1 + .10 * np.sin(U * 9 + 3 * u_(k_[np.maximum(I, 0)], 205)) * fine)[..., None]; e = S_(-.30 * fine - w, -.02, D) * .5 * fine; t = t * (1 - e[..., None]) + BODY['edge'] * e[..., None]; pg.lay(al.astype(F), t.astype(F)); pg.H = (pg.H * (1 - .75 * al) + al * .22 * np.sqrt(np.clip(1 - U * U, 0, 1))).astype(F)
    # sheathed cables
    P1, off, R1 = cables(pg, B)
    if len(off) > 1: D, I, T, U = pg.layer((P1, off, R1), 1.2 * s); w = .55 * s; al = S_(w, -w, D) * (I >= 0); e = S_(-.34, -.20, D) if s < .4 else .25; t = SHEATH * (.92 + .22 * np.sqrt(np.clip(1 - U * U, 0, 1)))[..., None]; core = lin('#7f6d75'); e = np.asarray(e * np.ones_like(D))[..., None] * fine; t = t * e + (t * .5 + core * .5) * (1 - e); o = S_(-.07 - w, 0, D)[..., None] * .6 * fine; t = t * (1 - o) + SHEATH_ * o; pg.lay((al * .74).astype(F), t.astype(F)); pg.H = (pg.H * (1 - .8 * al) + al * .20 * np.sqrt(np.clip(1 - U * U, 0, 1))).astype(F)
    # the bodies' short branches, then the bodies: those under the cut first, soft and pale, those it goes through last
    if len(P):
        b_ = np.where((kind < 2) & far_ & (dz < half * .8) & (dz > -half * 1.25))[0]
        if len(b_) and s < 1.5:
            n = 5; j = np.repeat(b_, n); m = np.tile(np.arange(n), len(b_)); k2 = mix_(key[j], m, 210); ax = m == 0; sg = np.where(m % 2, 1, -1); th = np.where(ax, .10 * (u_(k2, 1) - .5), sg * (1.75 + .9 * u_(k2, 2))); U_, Rt = up[j], np.stack([up[j][:, 1], -up[j][:, 0], 0 * th], 1); Dr = U_ * np.cos(th)[:, None] + Rt * np.sin(th)[:, None]; q_ = np.sqrt(np.clip(1 - (dz[j] / half[j]) ** 2, .2, 1)); L = np.where(ax, 3.2 + 5 * u_(k2, 3), 1.3 + 1.6 * u_(k2, 3)) * half[j]; r0 = np.where(ax, .26, .15 + .06 * u_(k2, 4)) * half[j] * q_; keep_ = ax | (u_(k2, 5) < .72); j, k2, L, r0, Dr, q_, ax = (v[keep_] for v in (j, k2, L, r0, Dr, q_, ax)); W = walks(P[j] + Dr * (half[j] * np.where(ax, 1.25, .78) * q_)[:, None], Dr, L, r0, r0 * .30, None, 0, np.where(ax, .012, .05), 3., k2, .8); D, I, T, U = pg.layer(W, 1.2 * s); w = .55 * s + .02; g = np.maximum(I, 0); al = S_(w, -w, D) * (I >= 0) * (1 - T) ** .8 * S_(-1.2, 0, dz[j[g]] / half[j[g]]) * .8; t = BODY['cyt'] * (1.10 + .05 * np.sin(U * 8))[..., None]; e = S_(-.28 * fine - w, 0, D)[..., None] * .55 * fine; t = t * (1 - e) + BODY['edge'] * e; pg.lay(al.astype(F), t.astype(F)); pg.H += (al * r0[g] * .5 * np.sqrt(np.clip(1 - U * U, 0, 1))).astype(F)
        o = np.argsort(np.where(dz < 0, dz / half, 0) - 9 * (dz < -half)); f = far_ & (dz < half * .93) & (dz > -half - 13); o = o[f[o]]; cyt = np.where((kind == 3)[:, None], BODY['astro'], np.where((kind == 4)[:, None], BODY['oligo'], np.where((half < 7)[:, None], BODY['small'], BODY['cyt']))) * np.exp((u(9) - .5) * .30)[:, None]; clump = np.where((kind >= 3)[:, None], cyt * .8, BODY['clump'] * np.exp((u(9) - .5) * .3)[:, None]); nuc = np.where((kind == 4)[:, None], BODY['oligo'] * 1.12, np.where((kind == 3)[:, None], BODY['astro'] * 1.18, BODY['nuc'])); al = np.clip(1 - (-dz - half * .6) / (12 + half * .4), 0, 1); al = np.where(dz < -half * .6, al ** 1.6 * .62, 1.)
        _bodies(pg.A, pg.H, pg.x0, pg.y1, s, P[o, :2].astype(float), up[o, :2].astype(float), (half * np.where(kind == 3, .95, 1.))[o].astype(float), dz[o].astype(float), kind[o].astype(np.int64), key[o].astype(np.int64), .16, al[o].astype(float), G, cyt[o].astype(F), clump[o].astype(F), nuc[o].astype(F), BODY['dot'].astype(F), BODY['edge'].astype(F), .9)
    # the vessels, laid open: dark wet blood in a thin pale wall; those just under the cut shimmer through
    for W, col, more in VS:
        W, col = seen_by(W, np.asarray(col), Plate(pg.x0 + pg.nx * s / 2, pg.y1 - pg.ny * s / 2, pg.nx * s, pg.ny * s, 9), 20.)
        if len(W[1]) < 2: continue
        P2, off, R2 = W[0], W[1], W[2]; z = P2[:, 2] - FACE; ok = np.repeat(np.minimum.reduceat(np.hypot(P2[:, 0] - THORN[0], P2[:, 1] - THORN[1]), off[:-1]) > 66., np.diff(off));   # (no vessel in the last plates' field)
        z = np.where(more, z * .35, z)   # (the larger ones run along the cut)
        for under_ in (True, False):
            r = np.sqrt(np.clip(R2 ** 2 - z ** 2, 0, None)) if not under_ else np.where((z < 0) & (z > -9 - R2), R2 * .9, 0.); D, I, T, U = pg.layer((P2, off, np.where(ok, r, 0)), 1.2 * s + 1.5 * under_)
            if not (I >= 0).any(): continue
            if under_: al = S_(1.5, -1.8, D) * .42 * (I >= 0); pg.lay(al.astype(F), lin('#5a2a33')); continue
            w = .55 * s + .02; al = S_(w, -w, D) * (I >= 0); wall = .45 if not more else .9; b = S_(-wall - w, -wall + w, D)[..., None]; g = ndimage.map_coordinates(G, [(Y * 2.6) % 511, (X * 2.6) % 511], order=1) * .5; blood = LUMEN * (.85 + .35 * g)[..., None] + (CELLS - LUMEN) * (S_(-.2, .9, g) * .8)[..., None]; t = blood * (1 - b) + WALL * b; o = S_(-.10 - w, 0, D)[..., None] * .5 * fine; t = t * (1 - o) + BODY['edge'] * o; pg.lay(al.astype(F), t.astype(F)); deep = np.sqrt(np.clip(1 - np.clip(U, -1, 1) ** 2, 0, 1)); pg.H += (al * (1 - b[..., 0]) * -1.5 * deep * (1 + more)).astype(F) + (al * b[..., 0] * .35).astype(F)
    return pg
def cables(pg, B, m=30.):
    """the sheathed cables near the cut, thin at their nodes: points, offsets, half widths in the cut"""
    s = pg.s; pl = Plate(pg.x0 + pg.nx * s / 2, pg.y1 - pg.ny * s / 2, pg.nx * s, pg.ny * s, 9); e = B['O'] + B['D'] * B['L'][:, None]; lo, hi = np.minimum(B['O'], e), np.maximum(B['O'], e); k = (hi[:, 0] > pl.x - pl.w / 2 - m) & (lo[:, 0] < pl.x + pl.w / 2 + m) & (hi[:, 1] > pl.y - pl.h / 2 - m) & (lo[:, 1] < pl.y + pl.h / 2 + m)
    k &= u_(B['k'], 207) < .42   # (a part of them)
    if not k.any(): return np.zeros((0, 3)), np.zeros(1, int), np.zeros(0)
    O, D, L, ra, i, key, I0, o0 = (B[q][k] for q in ('O', 'D', 'L', 'r', 'i', 'k', 'I', 'o')); st = 1.6; W = walks(O, D, L, ra, ra, D, .02, .012, st, key, 1); W2 = walks(O, D, L, ra, ra, D, .02, .014, st, mix_(i, 5), 1); P = W[0] * .6 + W2[0] * .4; n = np.diff(W[1]); q = (np.arange(len(P)) - np.repeat(W[1][:-1], n)) * st; I_ = np.repeat(I0, n); x = (q + np.repeat(o0, n)) % I_; e = np.minimum(x, I_ - x); z = (P[:, 2] - P[:, 2].mean()) ; z = 2.2 * np.sin(q / 60 + np.repeat(u_(key, 3) * 6.28, n)) + np.repeat((u_(key, 4) - .5) * 1.6, n); R = np.sqrt(np.clip(W[2] ** 2 - z ** 2, 0, None)) * (.45 + .55 * S_(.9, 3.2, e)); ok = clear_of(P, 15.) & (P[:, 0] > pl.x - pl.w / 2 - m) & (P[:, 0] < pl.x + pl.w / 2 + m) & (P[:, 1] > pl.y - pl.h / 2 - m) & (P[:, 1] < pl.y + pl.h / 2 + m); return P, W[1], np.where(ok, R, 0)
def face(k, pl, ssp=1):
    """the cut face as one of plates A to D sees it: colour (its own, not yet lit) and height over FACE"""
    s = pl.w / pl.px / ssp; pg = Page(pl.x - pl.w / 2 - 6 * s, pl.y + pl.h / 2 + 6 * s, pl.px * ssp + 12, pl.py * ssp + 12, s); C, VS = crew(); X, Y = pg.xy(); d = down(np.stack([X.ravel(), Y.ravel(), 0 * X.ravel()], 1))[0]; g = bands(d, TONE).reshape(X.shape + (3,)).astype(F); tex, st = felt(s); t = patched(pg, tex, st, 17. if k in 'CD' else 60.); n1 = Noise(6); q = np.stack([X.ravel(), Y.ravel(), 0 * X.ravel()], 1).astype(F); f = lambda w, n, o=0.: n1.fbm(q + o, w, n).reshape(X.shape); up = down(q)[1]; a = np.arctan2(up[:, 0], up[:, 1]).reshape(X.shape)
    pia = .30 * np.exp(-((d - 5) / 9.) ** 2).reshape(X.shape); pg.A = (g * (1 - pia[..., None]) + lin('#7a5a62') * pia[..., None]) * np.clip(t[..., :3], .3, 1.9) * (1 + .05 * f(1 / 420., 3) + .05 * f(1 / 60., 3, 90.))[..., None]; pg.H = t[..., 3] * 1.
    from br_wall import _held; return big(pg, C, VS, _held['B'], dict(A=0., B=.3, C=.8, D=1.)[k])
def lay_face(S, pl, pg, base=FACE, kind=20):
    """the face as a net that the picture's own light falls on; its colour is told point by point (Soup.tint)"""
    X, Y = pg.xy(); P = np.stack([X, Y, np.full_like(X, pl.z)], -1) - VIEW * (base + pg.H)[..., None]; gy, gx = np.gradient(pg.H, pg.s); N = norm(RIGHT * -gx[..., None] + UP * gy[..., None] - VIEW); a = np.arange(pg.nx * pg.ny, dtype=np.int64).reshape(pg.ny, pg.nx); A_, B_, C_, D_ = a[:-1, :-1].ravel(), a[:-1, 1:].ravel(), a[1:, :-1].ravel(), a[1:, 1:].ravel(); S.add(P.reshape(-1, 3), N.reshape(-1, 3), np.concatenate([np.stack([A_, C_, B_], 1), np.stack([B_, C_, D_], 1)]), pg.A.reshape(-1, 3), kind); return S
