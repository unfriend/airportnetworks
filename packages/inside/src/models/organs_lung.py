"""The lungs and their windpipe, both bodies: what is left of the chest between ribs, heart and diaphragm, in the size and place of the atlas's lungs
(Human Reference Atlas v1.10, CC BY 4.0, HuBMAP). Where the wall meets heart or diaphragm a lung runs out into a thin edge, as it does; three lobes on
the right, two on the left, parted by fissures drawn here (one aslant from high up behind to low down in front, on the right a level one besides)."""
from organs_base import *
from organs_way import along
import pickle
from skimage import measure
H = 1.5
def grown(L, m, r):
    from organs_chest import closed
    sl, d = closed(L, m, r); a = np.full(L.n, 40.0, F); a[sl] = d; return a
def lungs(s):
    """{name: (box, distances)}: five lobes that lie on each other, at their full size."""
    k, w, A, L = s.k, s.w, s.A, s.L; no = Noise(23); X = L.xyz(); x, y, z = X[..., 0], X[..., 1], X[..., 2]
    def of(q): b, d = s.O[q] if q == 'spleen' else pickle.load(open(f'{WORK}/g_{q}_{k}.pkl', 'rb')); a = np.full(L.n, 40.0, F); a[b] = d; return a
    side = {}
    for q in 'RL': G = grid(A.parts(f'_lungs/.*({q}_lung|lungs_{q})_(upper|middle|lower)_lobe/', 'hilum'), H, 6, 5.0, False, 1.6); b = L.box(G.lo - 9, G.hi + 9); a = np.full(L.n, 40.0, F); a[b] = G(X[b]) - 1.5; side[q] = a
    spine = grid([(q[0], boned(k, q[1]), q[2]) for q in s.B.parts('thoracic vertebra')], H, 6, 3.0, False, 1.0); M = np.minimum.reduce([of('heart') - 2.0, of('aorta'), of('cava'), of('pulm') * .5 + 4, of('gullet'), spine(X) - 1]); M = grown(L, M < 0, 13.0); M = ndi.gaussian_filter(M, 1.2)
    heart = of('heart')
    D = np.minimum.reduce([of('liver') - 2.5, of('stomach') - 5.0, of('spleen') - 1.5]); D = ndi.gaussian_filter(grown(L, D < 0, 24.0), 1.4)
    E = ndi.gaussian_filter(grown(L, (side['R'] < 0) | (side['L'] < 0) | (M < 0), 42.0), 1.2); xm = float(np.median(x[(M < -4) & (z > 0)])) if ((M < -4) & (z > 0)).any() else 0.0; out = {}
    for q, g in (('R', side['R']), ('L', side['L'])):
        a = np.argwhere(g < 0); lo, hi = L.lo + a.min(0) * H, L.lo + a.max(0) * H; sg = -1 if q == 'R' else 1; wave = 1.6 * no.fbm(X / 26 + (3 if q == 'R' else 9), 1.0, 2)
        d = np.maximum.reduce([E + 1.2, -(M - 2.6), -(D - 3.0), g - 9.0 - 3.0 * smoothstep(0, 40, z) + wave, (xm + sg * (3.0 + (15.0 if q == 'R' else 0.0) * smoothstep(lo[1] + .52 * (hi[1] - lo[1]), lo[1] + .06 * (hi[1] - lo[1]), y)) + 2.6 * wave - x) * sg, (lo[1] - 10 - y)]); b = L.box(lo - 24, hi + 18); d = d[b]; d = np.where(ndi.binary_dilation(ndi.binary_opening(d < 0, iterations=2), iterations=2), d, np.maximum(d, .5)); full = np.full(L.n, 40.0, F); full[b] = d; c_ = ndi.gaussian_filter(grown(L, full < 0, 17.0)[b], 1.6); t_ = smoothstep(.4, 2.0, d - c_); d = np.maximum.reduce([d * (1 - t_) + c_ * t_, -(heart[b] - 3.0) - 30 * smoothstep(-13, -8, E[b]), -(D[b] - 2.5)]); d = ndi.gaussian_filter(d, .8)   # (dents of the great vessels closed again: they would be holes in the front margin)
        lab, n = ndi.label(d < 0); d = np.where(lab == 1 + np.argmax(np.bincount(lab.ravel())[1:]), d, np.maximum(d, .6)); X_ = X[b]; X0, Y0, Z0 = X_[..., 0], X_[..., 1], X_[..., 2]; h, dz = hi[1] - lo[1], hi[2] - lo[2]
        bend = 3.2 * no.fbm(X_ / 48 + (0 if q == 'R' else 5), 1.0, 2) + .5 * no.fbm(X_ / 11 + 2, 1.0, 1); t = (Z0 - lo[2]) / dz; far = (X0 - (lo[0] + hi[0]) / 2) * sg / (hi[0] - lo[0]) * 2   # (far: 1 at the flank, -1 at the heart)
        # (the lower border: from the breastbone it runs down and outwards to the flank, lowest behind; seen from in front no corner of the whole lung is sharper than a circle of 17 mm)
        yb = lo[1] + h * (.070 - .095 * np.clip(far + .35, -1, 1) - .20 * smoothstep(.62, .25, t)); d = smax(d, (yb - Y0) * .92, 14.0); o_ = ndi.distance_transform_edt(np.pad(((d < 0) & (t > .4)).any(2), 14)) * H; o_ = ndi.gaussian_filter(ndi.distance_transform_edt(o_ <= 17.0) * H - np.maximum(17.0 - o_, 0) * (o_ > 0) - 17.0, 1.5)[14:-14, 14:-14, None]; d = smax(d, o_ - 40.0 * smoothstep(.45, .20, t), 4.0)
        f = (Y0 - (lo[1] + h * (.80 - (.74 if q == 'R' else .80) * t + .05 * np.sin(np.pi * np.clip(t, 0, 1)) - .035 * far)) + bend) * .80; k_ = 1.8
        cut = lambda d, *F_: smax(*[d, F_[0]], k_) if len(F_) == 1 else smax(smax(d, F_[0], k_), F_[1], k_)
        if q == 'L': out['lungLU'] = (b, cut(d, .12 - f)); out['lungLL'] = (b, cut(d, .12 + f))
        else: g_ = (Y0 - (lo[1] + h * (.455 + .05 * t - .02 * far)) + .8 * bend) * .97; out['lungRU'] = (b, cut(d, .12 - f, .12 - g_)); out['lungRM'] = (b, cut(d, .12 - f, .12 + g_)); out['lungRL'] = (b, cut(d, .12 + f))
    def soft(d):
        i = ndi.distance_transform_edt(d < 0) * H; full = (d < 0).sum()
        for r in (3.5, 2.5):
            o = ndi.distance_transform_edt(i <= r) * H - r
            if (o < 0).sum() > .93 * full: break
        o = np.where(o < 0, o, np.maximum(o, .1)); lab, n = ndi.label((d < 0) & (o < 0)); d = np.where((lab == 1 + np.argmax(np.bincount(lab.ravel())[1:])) | (lab == 0), d, np.maximum(d, .6)); print('lobe rounded by', r, 'mm, left', round(float((o < 0).sum() / full), 2), flush=True); return np.maximum(d, ndi.gaussian_filter(o, 1.1))   # (where two lobes meet the edge is soft, but the furrow stays a line)
    return {n: (b, soft(d).astype(F)) for n, (b, d) in out.items()}
def windpipe(s, tris=4200):
    """The windpipe with its rings, cut clean a finger over the lungs, and its two branches; m.ring: 1 on gristle, 0 on the skin between, -1 inside."""
    k, A = s.k, s.A; V = lambda rx: np.concatenate([q[1] for q in A.parts(rx)]); T = V('_trachea$'); apex = max(q[1][:, 1].max() for q in A.parts('_lungs/.*upper_lobe/', 'hilum')); P = []
    for y in np.arange(T[:, 1].min() + 4, min(T[:, 1].max(), apex + 24), 6.0): q = T[np.abs(T[:, 1] - y) < 4]; P.append([*((q.min(0) + q.max(0)) / 2)[[0]], y, ((q.min(0) + q.max(0)) / 2)[2]]) if len(q) > 5 else 0
    P = np.array(P); P = np.column_stack([ndi.gaussian_filter1d(P[:, i], 2, mode='nearest') for i in range(3)]); r0 = 9.0 if s.w else 10.2; lines = [(along(P, 1.0), np.full(1, r0))]; root = P[0] - [0, 3, 0]
    for sg, end, r in ((-1, (-52, -26, -10), .80), (1, (60, -34, -14), .72)): q = np.array([P[1], root + np.array([sg * 9, -8, -1]), root + np.array(end) * .5 + [0, -3, 0], root + np.array(end)]); t = np.linspace(0, 3, 60); from_ = np.column_stack([np.interp(t, range(4), q[:, i]) for i in range(3)]); lines.append((along(np.column_stack([ndi.gaussian_filter1d(from_[:, i], 5, mode='nearest') for i in range(3)]), 1.0), np.full(1, r0 * r)))
    h = .75; a = np.concatenate([l for l, _ in lines]); lo = a.min(0) - 14; n = np.ceil((a.max(0) + 14 - lo) / h).astype(int); X = np.stack(np.meshgrid(*[(lo[i] + np.arange(n[i]) * h).astype(F) for i in range(3)], indexing='ij'), -1); sh = X.shape[:3]; Y = X.reshape(-1, 3); d = np.full(len(Y), 30.0, F); ring = np.zeros(len(Y), F); best = d.copy()
    for j, (l, r) in enumerate(lines):
        u, i = cKDTree(l).query(Y, distance_upper_bound=17, workers=3); m = np.isfinite(u); i = np.minimum(i, len(l) - 1); v = Y - l[i]; front = smoothstep(-.80, -.45, v[:, 2] / np.maximum(u, 1e-3)); g = np.clip(1.7 * np.cos(2 * np.pi * (i + 1.2 * np.sin(i / 9.0)) / (5.6 if j == 0 else 4.8)) + .55, -1, 1); g = np.where(m, g * front, -1); e = np.where(m, u - r[0] * (1 - .10 * (1 - front)) - .55 * g, 30).astype(F); ring = np.where(e < best, g, ring); best = np.minimum(best, e); d = smin(d, e, 3.0 if j else .01)
    top = lines[0][0][-1]; u, _ = cKDTree(lines[0][0]).query(Y, distance_upper_bound=17, workers=3); d = smax(d, Y[:, 1] - top[1] + 3 + .10 * (Y[:, 2] - top[2]), .5); d = np.maximum(d, np.where(Y[:, 1] > top[1] - 30, (r0 - 2.3) - np.minimum(u, 30), -30)); G = Grid(lo, d.reshape(sh).astype(F), h); v, f, *_ = measure.marching_cubes(np.pad(G.g, 1, constant_values=9), 0); m = pieces(Mesh((v - 1) * h + lo, f), 200); m.normals()
    m = simplify(m, tris); m.normals(); inner, _ = cKDTree(lines[0][0]).query(m.pos); m.ring = np.where((inner < r0 - 1.7) & (m.pos[:, 1] > top[1] - 32), -1, Grid(lo, ring.reshape(sh), h)(m.pos)); return m
if __name__ == '__main__':
    import organs_shape as S
    for k in [a for a in sys.argv[1:] if a in ('w', 'm')] or 'wm':
        s = S.Body(k); S.ours(s); O = lungs(s); pickle.dump(O, open(f'{WORK}/lungs_{k}.pkl', 'wb'), 4); say('lungs', k); w = windpipe(s); pickle.dump(w, open(f'{WORK}/windpipe_{k}.pkl', 'wb'), 4); ms = []
        from organs import skinned
        for n, (b, d) in O.items(): m = skinned(s, n, d, b, 3000); m.set(col=np.tile(lin({'U': '#d6a49c', 'M': '#dcb0a6', 'L': '#cf9a94'}[n[-1]]), (len(m.pos), 1))); ms.append((m, None))
        w.set(col=np.where(w.ring[:, None] < -.5, lin('#7a3030'), lin('#b87868') + (lin('#e6dccb') - lin('#b87868')) * np.clip(w.ring, 0, 1)[:, None])); ms.append((w, None))
        for i, c in enumerate([(0, 0, 1), (.8, 0, .6), (-.8, 0, .6), (0, -.8, .6)]): look(ms, f'lu_{k}{i}.png', cam=c, size=(620, 620), ao=12)
