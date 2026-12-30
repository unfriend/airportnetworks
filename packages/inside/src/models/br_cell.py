"""The one nerve cell the way goes to: the measured one of The living neuron (packages/cdk5live, data/neuron.bin; H01 release, Shapson-Coe et al., Science 2024, CC BY 4.0), read where it lies.
Here only: which of its triangles are drawn at which width (lists of numbers into the giver's own corners); its body and the 20 micrometres of branch about the thorn drawn over smoothly from the
giver's finer file, where the traced skin has holes and facets; how far each corner lies from the body, for the signal; and the way of the branch there. Micrometres, block frame (br_grow.py)."""
from br_site import *
from scipy import ndimage
from br_wall import SOMA, THORN, KEY, S_
TURN = np.array([-1., 1., -1.])   # (turned half round about its own upright: its flat side to us)
def cell(name='neuron'):
    M, h = giver(name, 'hero'); P = (M.pos - np.array(h['at'])) / h['unit'] * TURN + SOMA; return Mesh(P, M.idx, (M.nrm * TURN).astype(F), ao=M.at['ao'], col=M.at['col']), h
def places(name='neuron_hi'): h = cel(name)[1]; return (giver_array(name, 'syn').reshape(-1, 3) - np.array(h['at'])) / h['unit'] * TURN + SOMA
def tree(name='neuron_hi'): h = cel(name)[1]; W = giver_array(name, 'way').reshape(-1, 4); return (W[:, :3] - np.array(h['at'])) / h['unit'] * TURN + SOMA, W[:, 3].astype(int)
def samples(m, per):
    a, b, c = (m.pos[m.idx[:, i]].astype(float) for i in range(3)); A = np.linalg.norm(np.cross(b - a, c - a), axis=1) / 2; r = rng(3); k = r.poisson(A * per) + 1; i = np.repeat(np.arange(len(k)), k); w = r.dirichlet((1, 1, 1), len(i)); n = m.nrm[m.idx[i]]; return a[i] * w[:, :1] + b[i] * w[:, 1:2] + c[i] * w[:, 2:], norm((n * w[..., None]).sum(1))
def skin(P, N, s, k=24):
    """a smooth surface through scattered points that know their way out: moving least squares"""
    t = cKDTree(P)
    def f(X): d, i = t.query(X, k=k, workers=1); q = ((X[:, None] - P[i]) * N[i]).sum(2); s_ = np.maximum(s, d[:, 5:6] * .8); w = np.exp(-(d / s_) ** 2) + 1e-9; return ((q * w).sum(1) / w.sum(1)).astype(F)
    return f
def crop(m, c, r): k = (np.linalg.norm(m.pos[m.idx].mean(1) - c, axis=1) < r); return tidy(Mesh(m.pos, m.idx[k], m.nrm))
def smooth_part(M, c, r, h, s, tris, per, least=300):
    q = crop(M, c, r + 1.5); P, N = samples(q, per); say('points', len(P)); f0 = skin(P, N, s); tr = cKDTree(P)
    f = lambda X: np.where(np.linalg.norm(X - c, axis=1) > r, F(h), f0(X)) if False else f0(X)
    m = pieces(field_mesh(f, c - r, c + r, h, block=12), least); say('found', m.tris); far = tr.query(m.pos, workers=2)[0]; keep = far < s * 2.2 + h; m = pieces(tidy(Mesh(m.pos, m.idx[keep[m.idx].all(1)], m.nrm)), least); m = simplify(m, tris)
    for _ in range(2): g = grad(f, m.pos, h * .5); m.pos = m.pos - g * np.clip(f(m.pos), -h, h)[:, None].astype(F) * F(.8)
    m.nrm = grad(f, m.pos, h * .8); m = pieces(m, 40); return m
def filled(M, c, r, h, per, tris, sig=1.7, necks=()):
    """the same stretch as one smooth solid: the traced skin into small boxes, every slice across the branches filled, blurred, and a skin drawn round that"""
    q = crop(M, c, r + 1.); P, _ = samples(q, per); lo = P.min(0) - 6 * h; n = np.ceil((P.max(0) - lo) / h).astype(int) + 6; V = np.zeros(n, bool); i = ((P - lo) / h).astype(int); V[i[:, 0], i[:, 1], i[:, 2]] = True; say('boxes', n)
    V = ndimage.binary_dilation(V, ndimage.generate_binary_structure(3, 2)); ring_ = np.ones((3, 3), bool)
    for x in range(n[0]): V[x] = ndimage.binary_fill_holes(ndimage.binary_closing(V[x], ring_, 2))
    for y in range(n[1]): V[:, y] |= ndimage.binary_fill_holes(V[:, y]) & ndimage.binary_dilation(V[:, y], ring_, 2)
    V = ndimage.binary_erosion(V, ndimage.generate_binary_structure(3, 1)); V = ndimage.binary_opening(V, ndimage.generate_binary_structure(3, 1), 1)
    X = None
    for a, b, ra, rb in necks:
        l = np.floor((np.minimum(a, b) - .6 - lo) / h).astype(int); u = np.ceil((np.maximum(a, b) + .6 - lo) / h).astype(int); g = np.stack(np.meshgrid(*[np.arange(l[k], u[k]) for k in range(3)], indexing='ij'), -1); d = cone((g.reshape(-1, 3) + .5) * h + lo, a, b, ra, rb).reshape(g.shape[:3]); V[l[0]:u[0], l[1]:u[1], l[2]:u[2]] |= d < 0
    G = ndimage.gaussian_filter(V.astype(F), sig); lab, k = ndimage.label(G > .42); cnt = np.bincount(lab.ravel()); cnt[0] = 0; G = np.where((cnt[lab] < 6000) & (lab > 0), 0, G); v, f, _, _ = measure.marching_cubes(G, .42); m = Mesh(lo + (v + .5) * h, f[:, ::-1]); say('filled', m.tris)
    g = lambda X: .42 - ndimage.map_coordinates(G, ((X - lo) / h - .5).T, order=1, mode='nearest'); m.nrm = grad(g, m.pos, h * 1.2); m = simplify(m, tris); m.nrm = grad(g, m.pos, h * 1.2)
    if ((np.cross(m.pos[m.idx[:, 1]] - m.pos[m.idx[:, 0]], m.pos[m.idx[:, 2]] - m.pos[m.idx[:, 0]]) * m.nrm[m.idx[:, 0]]).sum(1) < 0).mean() > .5: m.idx = m.idx[:, ::-1]
    return m
if __name__ == '__main__':
    lo, h = cell('neuron'); hi, _ = cell('neuron_hi'); W, up = tree(); d = np.zeros(len(W))
    for i in range(1, len(W)): d[i] = d[up[i]] + np.linalg.norm(W[i] - W[up[i]])
    say('giver', lo.tris, hi.tris, 'furthest', d.max()); T = THORN
    # how far from the body along the branches, a byte a corner of the giver's (1 = 4 micrometres)
    far = np.clip(np.round(d[cKDTree(W).query(lo.pos)[1]] / 4), 0, 255).astype(np.uint8)
    # the one branch we go along, from the body to the thorn: told by its colour
    on = np.zeros(len(W), bool); i = int(np.argmin(np.linalg.norm(W - (T + [1.0, -2.3, .8]), axis=1)))
    while i >= 0 and not on[i]: on[i] = True; i = int(up[i])
    tw = cKDTree(W); path = lambda P: (lambda e, j: (on[j] * np.exp(-e)).sum(1) / np.exp(-e).sum(1))(*tw.query(P, k=4)); hue = lambda P: (lin('#e8c795') + (lin('#f3b863') - lin('#e8c795')) * path(P)[:, None]).astype(F); say('the way along the branch', int(on.sum()), 'steps')
    # the levels: the giver's own corners, fewer triangles
    def fewer(tris, keep=None):
        i = lo.idx if keep is None else lo.idx[keep]; i = i.astype(np.uint32).ravel(); o = np.zeros_like(i); w = [.12] * 3; n = simplify_attr(o, i, lo.pos, lo.nrm, w, int(tris) * 3, .02) if tris * 3 < len(i) else (o.__setitem__(slice(None), i), len(i))[1]; return o[:n].reshape(-1, 3).astype(np.int64)
    ctr = lo.pos[lo.idx].mean(1); D = np.minimum(np.linalg.norm(ctr - SOMA, axis=1), np.linalg.norm(ctr - T, axis=1)); ds, dt = np.linalg.norm(lo.pos - (SOMA + [0, 3., 0]), axis=1), np.linalg.norm(lo.pos - T, axis=1); inb = (ds < 22.5)[lo.idx].all(1); ina = (dt < 42.)[lo.idx].all(1); L = [fewer(16000), fewer(30000, ~inb), np.concatenate([fewer(36000, (D < 125) & ~inb & ~ina), fewer(13000, (D >= 125) & ~inb & ~ina)])]; say('levels', [len(a) for a in L])
    body = filled(hi, SOMA + [0, 3., 0], 25., .30, 30., 12000, 2.4); say('body', body.tris); arm = filled(hi, T, 14., .04, 900., 60000, 1.7, [(T + [.62, -2.05, .4], T + [.33, -1.0, .15], .19, .10), (T + [.33, -1.0, .15], T + [.05, -.42, 0], .10, .20), (T + [-.16, -.41, 0], T + [.10, -.41, 0], .40, .39)]); say('arm', arm.tris); bough = filled(hi, T, 44., .115, 260., 62000, 1.5); bough = tidy(Mesh(bough.pos, bough.idx[~(np.linalg.norm(bough.pos - T, axis=1) < 11.0)[bough.idx].all(1)], bough.nrm)); bough = simplify(bough, 34000) if bough.tris > 34000 else bough; say('bough', bough.tris)
    s = Scene([hi]); 
    for m, q in ((body, 8.), (arm, 1.2), (bough, 1.6)): bake(m, Scene([m]), KEY, rays=64, reach=q, thick=q * .25, soft=.25, eps=q * .004, key_rays=16); even(m, 'ao'); even(m, 'key'); m.set(col=hue(m.pos), rough=F(.4))
    np.savez(os.path.join(os.environ['BR_WORK'], 'arm.npz'), P=arm.pos, N=arm.nrm, I=arm.idx, ao=arm.at['ao'], key=arm.at['key'], thin=arm.at['thin']); near = np.where(np.linalg.norm(W - T, axis=1) < 30)[0]; np.savez(os.path.join(os.environ['BR_WORK'], 'way.npz'), W=W, up=up, d=d, near=near)
    arm2 = simplify(arm, 16000); A = simplify(arm, 30000); 
    for m in (A, arm2):
        i = cKDTree(arm.pos).query(m.pos)[1]; m.at = {k: v[i] for k, v in arm.at.items()}
    g_ = np.linspace(-46, 46, 93); from br_sect import dip; ar = {'far': far, 'path': (path(lo.pos) * 255 + .5).astype(np.uint8), 'lie': np.clip((dip(*np.meshgrid(g_, g_)) + 65) / 71 * 65535 + .5, 0, 65535).astype(np.uint16).ravel()}   # (how high the wall's cut stands about the thorn, 92 micrometres wide, y upwards: from -65 to 6 over its plane; its skin is taken down to that)
    meta = {'soma': SOMA.tolist(), 'thorn': T.tolist(), 'levels': [], 'lie': [93, 92, -65, 71]}
    for i, a in enumerate(L):
        import meshoptimizer as mo; f_ = a.astype(np.uint32).ravel(); o = np.zeros_like(f_); mo.optimize_vertex_cache(o, f_, len(f_), len(lo.pos)); ar[f'l{i}'] = o.astype(np.uint32); meta['levels'].append(len(a))
    film(os.path.join(HERE, '..', '..', 'data', 'br_cell.bin'), meshes={'body': body, 'bough': bough, 'arm': [A, arm2]}, arrays=ar, meta=meta)
