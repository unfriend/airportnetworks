"""The lungs and their windpipe, both bodies: what is left of the chest between ribs, heart and diaphragm, in the size and place of the atlas's lungs
(Human Reference Atlas v1.10, CC BY 4.0, HuBMAP). Where the wall meets heart or diaphragm a lung runs out into a thin edge, as it does; three lobes on
the right, two on the left, told apart by the fissures (one aslant from high up behind to low down in front, on the right a level one besides)."""
from organs_base import *
from organs_way import along
import pickle
from skimage import measure
H = 1.5
def grown(L, m, r):
    from organs_chest import closed
    sl, d = closed(L, m, r); a = np.full(L.n, 40.0, F); a[sl] = d; return a
def lungs(s):
    """{'lungR', 'lungL': (box, distances, its furrows)}: each lung one solid that fills its half of the chest: domed at the top, round to the ribs, hollowed below by the diaphragm, its front edge thin and laid a finger's
    breadth over the heart's side (on the left that is the notch), its fissures furrows in the one skin. (Five lobes, each a body of its own, were loaves with black gaps between them.)"""
    k, w, A, L = s.k, s.w, s.A, s.L; no = Noise(23); X = L.xyz(); x, y, z = X[..., 0], X[..., 1], X[..., 2]; g3 = ndi.gaussian_filter
    def of(q): b, d = s.O[q] if q == 'spleen' else pickle.load(open(f'{WORK}/g_{q}_{k}.pkl', 'rb')); a = np.full(L.n, 40.0, F); a[b] = d; return a
    side = {}
    for q in 'RL': G = grid(A.parts(f'_lungs/.*({q}_lung|lungs_{q})_(upper|middle|lower)_lobe/', 'hilum'), H, 6, 5.0, False, 1.6); b = L.box(G.lo - 9, G.hi + 9); a = np.full(L.n, 40.0, F); a[b] = G(X[b]) - 1.5; side[q] = g3(grown(L, a < 0, 44.0), 2.0)
    spine = grid([(q[0], boned(k, q[1]), q[2]) for q in s.B.parts('thoracic vertebra')], H, 6, 3.0, False, 1.0); heart = of('heart'); great = np.minimum.reduce([of('aorta'), of('cava'), of('pulm') * .5 + 4, of('gullet'), spine(X) - 1])
    xm = float(np.median(x[(heart < 0) & (z > 0)])) * .5; great = np.maximum(great, np.abs(x - xm) - 34.0)   # (what branches off to the arms lies over the lungs' tops and presses no dent into them)
    M = g3(grown(L, np.minimum(heart - 2.0, great) < 0, 16.0), 2.0); D = np.minimum.reduce([of('liver') - 2.5, of('stomach') - 5.0, of('spleen') - 1.5]); D = g3(grown(L, D < 0, 24.0), 2.0)
    E = g3(grown(L, (side['R'] < 0) | (side['L'] < 0) | (M < 0), 42.0), 3.0); ys = L.lo[1] + np.arange(L.n[1]) * H; xs = L.lo[0] + np.arange(L.n[0]) * H; out = {}
    front = (np.minimum(heart, of('pulm')) < 0)[:, :, int((10 - L.lo[2]) / H):].any(2); has = front.any(0); r_ = np.where(has, xs[front.argmax(0)], np.nan); l_ = np.where(has, xs[front.shape[0] - 1 - front[::-1].argmax(0)], np.nan); y0, y1 = ys[has][0], ys[has][-1]
    for q in 'RL':
        g = side[q]; sg = -1 if q == 'R' else 1; a = np.argwhere(g < 0); lo, hi = L.lo + a.min(0) * H, L.lo + a.max(0) * H; h, dz = hi[1] - lo[1], hi[2] - lo[2]; b = L.box(lo - 24, hi + 18); X_ = X[b]; X0, Y0, Z0 = X_[..., 0], X_[..., 1], X_[..., 2]
        # (the front edge's line: over the heart's side by a finger's breadth, above it beside the middle, wider apart again under the collar bones)
        rim = r_ if q == 'R' else l_; m_ = np.where(has, (rim - xm) * sg - (13.0 if q == 'R' else 17.0), np.nan); m_ = np.interp(ys, ys[has], m_[has]); m_ = np.where(ys > y1 - 26, np.minimum(m_, 13.0), m_); m_ = np.maximum(ndi.gaussian_filter1d(m_, 9, mode='nearest'), 5.0) + 26.0 * smoothstep(lo[1] + .80 * h, hi[1], ys); line = np.interp(Y0, ys, m_)
        t = (Z0 - lo[2]) / dz; far = (X0 - (lo[0] + hi[0]) / 2) * sg / (hi[0] - lo[0]) * 2; edge = (line - (X0 - xm) * sg) * .9 - 60 * smoothstep(-2, -14, Z0 - 10)   # (behind the heart nothing but the heart and the vessels bounds it)
        d = smax(E[b] + 1.2, g[b] - 11.0 - 4.0 * smoothstep(0, 40, Z0), 5.0); d = smax(d, -(M[b] - 2.4), 2.5); d = smax(d, edge, 2.5); yb = lo[1] + h * (.055 - .085 * np.clip(far + .35, -1, 1) - .20 * smoothstep(.62, .25, t)); d = smax(d, (yb - Y0) * .92, 7.0); d = smax(d, -(D[b] - 2.5), 2.0)
        o_ = ndi.distance_transform_edt(np.pad(((d < 0) & (t > .4)).any(2), 14)) * H; o_ = g3(ndi.distance_transform_edt(o_ <= 9.0) * H - np.maximum(9.0 - o_, 0) * (o_ > 0) - 9.0, 1.5)[14:-14, 14:-14, None]; d = smax(d, o_ - 40.0 * smoothstep(.45, .20, t), 4.0); full = np.full(L.n, 40.0, F); full[b] = d; c_ = g3(grown(L, full < 0, 14.0)[b], 1.4); d = np.minimum(d, np.maximum(c_ + .4, edge)); d = np.maximum(np.maximum(d, -(heart[b] - 2.5)), -(D[b] - 2.0))
        lab, n = ndi.label(d < 0); d = np.where(lab == 1 + np.argmax(np.bincount(lab.ravel())[1:]), d, np.maximum(d, .6)); o = signed(d < 0, H); d = g3(np.where(np.abs(o) < 6, .5 * d + .5 * o, d), 1.3)
        # (the fissures: aslant from high up behind to low down in front, on the right a level one besides; a furrow, the skin a little fuller on both sides of it)
        bend = 3.0 * no.fbm(X_ / 52 + (0 if q == 'R' else 5), 1.0, 2); f = (Y0 - (lo[1] + h * (.80 - (.74 if q == 'R' else .80) * t + .05 * np.sin(np.pi * np.clip(t, 0, 1)) - .035 * far)) + bend) * .80; g_ = (Y0 - (lo[1] + h * (.47 + .05 * t - .02 * far)) + .8 * bend) * .97
        cut = lambda v: 5.0 * np.exp(-(v / 1.25) ** 2) - .7 * np.exp(-((np.abs(v) - 7.0) / 5.0) ** 2); c = cut(f); c = c + cut(g_) * smoothstep(-3, 3, f) if q == 'R' else c; d = d + .35 * no.fbm(X_ / 17, 1.0, 2); print('lung', q, 'litres', round(float((d < 0).sum() * H ** 3 / 1e6), 2), flush=True); out['lung' + q] = (b, d.astype(F), c.astype(F))   # (the furrows by themselves: they are cut last, once the lung has its front)
    return out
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
        for n, (b, d, c) in O.items(): m = skinned(s, n, d + c, b, 3000); m.set(col=np.tile(lin('#d6a49c'), (len(m.pos), 1))); ms.append((m, None))
        w.set(col=np.where(w.ring[:, None] < -.5, lin('#7a3030'), lin('#b87868') + (lin('#e6dccb') - lin('#b87868')) * np.clip(w.ring, 0, 1)[:, None])); ms.append((w, None))
        for i, c in enumerate([(0, 0, 1), (.8, 0, .6), (-.8, 0, .6), (0, -.8, .6)]): look(ms, f'lu_{k}{i}.png', cam=c, size=(620, 620), ao=12)
