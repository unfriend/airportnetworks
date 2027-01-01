"""The whole brain as a surgeon sees it when the skull is open, one shape for both figures, each with its own place. -> data/organs_brain.bin
  node tools/forms/python.mjs packages/inside/src/models/organs_brain.py [--fast | --seat]
Form: fsaverage, FreeSurfer's average cortex (Fischl and others 1999), as packages/cdk5live has it (data/brain_hi.bin; credit: packages/cdk5live/src/README.md). In life a clear skin,
the arachnoid, runs over the furrows from fold to fold, so they are shallow and hold the vessels: that skin and the larger vessels are the brain's own builder's (models/br_fold.py: the
way down the brain begins on the very same ones). Ours: the small vessels, the cloudy streaks, the pale tufts along the midline, the falx, every colour. Millimetres of the giver's own frame:
x to its left, y up, z to the front."""
from organs_base import *
import io, time
from PIL import Image
from scipy.sparse import coo_matrix, diags
from scipy.spatial import ConvexHull
from scipy.sparse.csgraph import dijkstra
import br_tone as TN
FAST = '--fast' in sys.argv; GIVER = os.path.join(PK, 'cdk5live/data/brain_hi.bin'); SKIN = os.environ.get('INSIDE_FOLDS', RAW_ + '/brain/skin.npz'); KEY = np.array([-.30, .80, .52]); C0 = np.array([0., -12., 0.]); WIDE = np.radians(125)
say = lambda *a: print(time.strftime('%H:%M:%S'), *a, flush=True)
def cel(path, k):
    """One of the giver's meshes (kit.py's pack read back): corners in mm, triangles, colours."""
    d = open(path, 'rb').read(); n = struct.unpack('<I', d[4:8])[0]; h = json.loads(d[8:8 + n]); at = 8 + n; m = h['meshes'][k]; g = lambda o, t: np.frombuffer(d, t, m['n'] * 4, at + m[o]).reshape(-1, 4)
    P = g('p', np.int16)[:, :3] / 32767 * m['s'] + np.array(m['c']); b = d[at + m['ix']:at + m['ix'] + m['ib']]; I = np.zeros(m['i'], np.int64); p = hi = 0
    for i in range(m['i']):
        q = b[p]; p += 1; c = q & 127; s = 7
        while q > 127: q = b[p]; p += 1; c |= (q & 127) << s; s += 7
        x = hi - (-((c + 1) // 2) if c & 1 else c // 2); I[i] = x; hi = max(hi, x + 1)
    return P * 88., I.reshape(-1, 3), (g('co', np.uint8)[:, :3] / 255.) ** 2
def ringed(n, f): e = np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]); e = np.concatenate([e, e[:, ::-1]]); A = coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (n, n)).tocsr(); A.data[:] = 1; return A, diags(1 / np.maximum(np.asarray(A.sum(1)).ravel(), 1)) @ A
# ------------------------------------------------------------------ the skin over the folds --
def apart(P, I):
    """The giver's mesh is loose parts: the two halves, the cerebellum with the stem, and a few hundred lengths of vessel."""
    from scipy.sparse.csgraph import connected_components
    n = len(P); e = np.concatenate([I[:, [0, 1]], I[:, [1, 2]]]); _, lab = connected_components(coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (n, n)), directed=False); c = np.bincount(lab); o = np.argsort(-c)[:3]; q = [tidy(Mesh(P, I[lab[I[:, 0]] == i])) for i in o]; low = min(q, key=lambda m: m.pos[:, 1].mean()); return sorted([m for m in q if m is not low], key=lambda m: m.pos[:, 0].mean()), low
def folds():
    """-> [mesh of a half, .at['deep']: mm below the crowns], vessels {'art': [(points, radii)], 'vein': ..}, what is below (cerebellum, stem)."""
    P, I, _ = cel(GIVER, 'brain'); H, low = apart(P, I); say('halves', [(len(h.pos), h.tris) for h in H], 'below', low.tris)
    if os.path.exists(SKIN): return shared(np.load(SKIN, allow_pickle=True)) + (low,)
    say('no', SKIN, ': a stand-in of our own'); out, ves = [], dict(art=[], vein=[])
    for h in H:
        m, v = own(h, 11 + len(out)); out.append(m); [ves[k].extend(v[k]) for k in ves]
    return out, ves, low
def shared(z):
    """The brain's builder's file: a half's skin, how deep each corner lies in its furrow (0 to 1: 3.2 millimetres), the grown vessels, lines with their radii."""
    out, ves = [], dict(art=[], vein=[])
    for a in 'rl':
        m = Mesh(z[a + '_pos'].astype(F), z[a + '_idx'].astype(np.int64), z[a + '_nrm'].astype(F)); m.set(deep=z[a + '_groove'] * 3.2); out.append(m)
        for k, w in (('art', .82), ('vein', 1.35)): P, o, R = (z[f'{a}_{k}_{q}'] for q in ('P', 'off', 'R')); ves[k] += [(P[i:j].astype(float), R[i:j] * w) for i, j in zip(o[:-1], o[1:]) if j - i > 1]
    return out, ves
def own(h, seed):
    """The stand-in for a half: the folds bridged by a ball of 5 mm that rolls over them, the furrows some two millimetres deep; the larger vessels in them."""
    L = [('half', h.pos, h.idx)]; G, B = grid(L, h=.8, pad=12, close=0, blur=.6), grid(L, h=.8, pad=12, close=5, blur=1.0); f = lambda x: np.minimum(G(x), B(x) + 1.9 + .35 * np.minimum(G(x), 2)); lo, hi = h.pos.min(0) - 4, h.pos.max(0) + 4
    m = solid(f, lo, hi, .9, 90000, e=.5, least=2000); m.set(deep=np.clip(-B(m.pos), 0, 2.4)); s = np.sign(m.pos[:, 0].mean()); P = m.pos; near = lambda q: int(np.argmin(np.linalg.norm(P - np.array(q), axis=1)))
    up = P[:, 1] > -30; v = trees(m, [near((s * 5, y, z)) for y, z in ((58, 45), (66, 18), (68, -8), (62, -34), (50, -58))], 90, seed, .30, 1.45, where=up & (m.at['deep'] > 1.0), deep=m.at['deep']); a = trees(m, [near((s * 60, -8, 24)), near((s * 62, 2, -4)), near((s * 52, 0, -44))], 110, seed + 5, .24, .80, where=up, deep=m.at['deep']); return m, dict(art=a, vein=v)
# ------------------------------------------------------------------ the small vessels --
def trees(M, roots, many, seed, rmin, rmax, power=.42, bend=.55, where=None, deep=None):
    """Fine trees over a skin: the cheapest ways from what is already there (roots: corners) to many places, evened out. -> [(points, radii)], thick end last."""
    P, n = M.pos.astype(float), len(M.pos); r = rng(seed); A, L = ringed(n, M.idx); A = A.tocoo(); nz = Noise(seed); l = np.linalg.norm(P[A.row] - P[A.col], axis=1); w = l * (1 + bend * 2.2 * np.abs(nz(P[A.row].astype(F), .16))) * r.uniform(.7, 1.5, len(l)) * (1 if deep is None else 1 + 2.4 * smoothstep(1.4, .3, deep[A.row])); W = coo_matrix((w, (A.row, A.col)), (n, n)).tocsr()
    ok = np.where(where)[0] if where is not None else np.arange(n); t = r.choice(ok, min(many, len(ok)), replace=False); D, pre, _ = dijkstra(W, directed=False, indices=np.unique(roots), return_predecessors=True, min_only=True); flow = np.zeros(n)
    for g in t[np.isfinite(D[t])]:
        v = g
        while v >= 0: flow[v] += 1; v = pre[v]
    on = np.where(flow > 0)[0]; up = pre; kids = np.zeros(n, int); np.add.at(kids, up[on][up[on] >= 0], 1); at = np.full(n, -1); at[on] = np.arange(len(on)); e = np.array([(at[v], at[up[v]]) for v in on if up[v] >= 0]); k = len(on); S = coo_matrix((np.ones(2 * len(e)), (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), (k, k)).tocsr(); dg = np.maximum(np.asarray(S.sum(1)).ravel(), 1); x = P[on].copy(); fix = (dg == 1)[:, None]
    for _ in range(14): x = np.where(fix, x, .5 * x + .5 * (S @ x) / dg[:, None])
    out = []
    for g in [v for v in on if kids[v] != 1]:
        p = [g]; v = up[g]
        while v >= 0: p.append(v); v = -1 if kids[v] > 1 else up[v]
        if len(p) > 1: p = np.array(p); rad = np.clip(rmin * flow[p] ** power, rmin, rmax); out.append((x[at[p]], rad))
    return out
# ------------------------------------------------------------------ the picture: a round map of the dome, seen from above --
def uv_of(P): d = norm(np.asarray(P, float) - C0); t = np.arccos(np.clip(d[:, 1], -1, 1)); a = np.arctan2(d[:, 0], d[:, 2]); q = .5 * np.minimum(np.sin(np.minimum(t, WIDE) / 2) / np.sin(WIDE / 2), 1); return np.column_stack([.5 + q * np.sin(a), .5 + q * np.cos(a)]).astype(F)
def way_of(uv): q = np.asarray(uv, float) - .5; r = np.linalg.norm(q, axis=1); t = 2 * np.arcsin(np.clip(r * 2 * np.sin(WIDE / 2), 0, 1)); a = np.arctan2(q[:, 0], q[:, 1]); return np.column_stack([np.sin(t) * np.sin(a), np.cos(t), np.sin(t) * np.cos(a)]), r <= .5
def dots_of(lines, step): return np.concatenate([(lambda k, c: np.column_stack([spline(p, k) if len(p) > 2 else np.linspace(p[0], p[-1], k), np.interp(np.linspace(0, 1, k), c, r)]))(max(2, int(np.linalg.norm(np.diff(p, axis=0), axis=1).sum() / step)), np.linspace(0, 1, len(p))) for p, r in lines])
def picture(M, big, small, low, n):
    """The dome's colour and its fine relief, n x n: crowns, furrows, cloudy skin, every vessel. big: drawn as bodies too (here their shade alone and their colour), small: here only."""
    y, x = np.mgrid[0:n, 0:n]; uv = np.column_stack([(x.ravel() + .5) / n, (y.ravel() + .5) / n]); d, ok = way_of(uv); sc = o3scene(M); O = C0 + d * 160; P = np.full((n * n, 3), np.nan); deep = np.zeros(n * n); a = sc.cast(np.where(ok)[0], O, -d, M); P[ok], deep[ok] = a; P = np.where(np.isfinite(P), P, O); q = P.astype(F); nz, n2 = Noise(5), Noise(8); deep = ndi.gaussian_filter(deep.reshape(n, n), .55 * n / 150.).ravel()   # (evened over half a millimetre: on a furrow's steep side the ray's place jumps from one point to the next, and the dark's edge stood there as a comb)
    L = lambda c: lin(c)[None]; mix = lambda a, b, t: a * (1 - np.clip(t, 0, 1)[:, None]) + b * np.clip(t, 0, 1)[:, None]
    big_, fine = nz.fbm(q, .035, 3), n2.fbm(q, .30, 3); c = TN.crown(big_, n2.fbm(q, .06, 3), fine)
    c = TN.groove(c, deep); milk = smoothstep(-.05, .55, nz.fbm(q, .05, 2) + .35 * np.exp(-(np.abs(q[:, 0]) / 16) ** 2)) * smoothstep(.3, 1.5, deep); c = mix(c, L(TN.MILK), .24 * milk)
    h = .035 * fine + .016 * Noise(9).fbm(q, .85, 2)
    for kind, col, thin, dark in (('art', *TN.VES['art']), ('vein', *TN.VES['vein'])):
        for lines, body in ((small.get(kind, []) + [v for v in big.get(kind, []) if v[1].max() <= BODY[kind]], 0), ([v for v in big.get(kind, []) if v[1].max() > BODY[kind]], 1)):
            if not lines: continue
            D = dots_of(lines, .22); t, i = cKDTree(D[:, :3]).query(q, k=1, distance_upper_bound=6, workers=2); far = i == len(D); r = np.where(far, 1, D[np.minimum(i, len(D) - 1), 3]); t = np.where(far, 9, t); px = 150. / n; cover = np.clip((r - t) / (1.2 * px) + .5, 0, 1) * np.clip(r / (.5 * px), .25, 1); halo = np.exp(-(t / (1.7 * r + .25)) ** 2); c = c * (1 - dark * halo * (1.25 if body else .32))[:, None]; c = mix(c, mix(L(thin), L(col), smoothstep(.10, .45, r)), cover * (1 if body else np.clip(.35 + 1.6 * r, 0, .9))); h = np.maximum(h, np.where(cover > 0, np.sqrt(np.maximum(r * r - t * t, 0)) * (.0 if body else .75), 0))
    c = c.reshape(n, n, 3); h = h.reshape(n, n); h = ndi.gaussian_filter(h, .7); mm = 150. / n; gy, gx = np.gradient(h, mm)
    # the cerebellum's own corner of the picture, seen from behind: thin leaves, close together
    e = int(n * .14); y, x = np.mgrid[0:e, 0:e]; m2 = LEAF[1] / (LEAF[0] * n); X = (x.ravel() + .5) / n / LEAF[0] * LEAF[1] - 57.5; Y = (y.ravel() + .5) / n / LEAF[0] * LEAF[1] - 88; O = np.column_stack([X, Y, np.full(len(X), -160.)]).astype(F); t = Scene([low]).e.run(O, np.tile(np.array([0, 0, 1], F), (len(O), 1)), query='DISTANCE'); q = O + np.array([0, 0, 1], F) * np.where(t > 1e30, 100, t)[:, None]; f, on = leaves(q); f = f * on; k = np.clip(f / 1.1, 0, 1); a = mix(mix(L('#a98172'), L('#bb9684'), .5 + .9 * nz.fbm(q, .05, 2)), L('#5f3836'), .9 * k); hy, hx = np.gradient(ndi.gaussian_filter(-.75 * f.reshape(e, e), .6), m2); c[:e, :e] = a.reshape(e, e, 3); gx[:e, :e] = hx; gy[:e, :e] = hy
    # the tough skin's corner: a strip of 140 x 30 mm, its arteries coming up from below
    w, e = int(n * LEAF[0]), int(n * LEAF[0] * 30 / 140); y, x = np.mgrid[0:e, 0:w]; q = np.column_stack([(x.ravel() + .5) / w * 140, 30 - (y.ravel() + .5) / e * 30, np.zeros(w * e)]); gx_, gy_ = np.meshgrid(np.arange(0, 141, 1.), np.arange(0, 31, 1.)); i = (np.arange(30)[:, None] * 141 + np.arange(140)[None]).ravel(); g = Mesh(np.column_stack([gx_.ravel(), gy_.ravel(), np.zeros(gx_.size)]).astype(F) + rng(3).normal(size=(gx_.size, 3)).astype(F) * np.array([.3, .3, 0], F), np.concatenate([np.column_stack([i, i + 1, i + 141]), np.column_stack([i + 1, i + 142, i + 141])])); T_ = dots_of(trees(g, [24, 71, 118], 260, 5, .10, .75, .40, .9), .2); t, i = cKDTree(T_[:, :3]).query(q, workers=2); r = T_[i, 3]; px = 140 / w; f = q.astype(F); a = mix(L('#c8a494'), L('#dcc6b6'), .5 + .9 * nz.fbm(f, .06, 3)) * (1 + .10 * n2.fbm(f, .35, 3))[:, None]; a = a * (1 - .25 * np.exp(-(t / (1.6 * r + .3)) ** 2))[:, None]; a = mix(a, L('#8f332c'), .8 * np.clip((r - t) / px + .5, 0, 1) * np.clip(r / (.5 * px), .2, 1)); u = np.sqrt(np.maximum(r * r - t * t, 0)).reshape(e, w); hy, hx = np.gradient(ndi.gaussian_filter(u, .6), px); c[:e, -w:] = a.reshape(e, w, 3); gx[:e, -w:] = hx; gy[:e, -w:] = hy
    return np.clip(c, 0, 1), np.clip(gx, -1, 1), np.clip(gy, -1, 1)
LEAF = (.136, 115.)   # (that corner: so much of the picture, so many mm)
def leaves(p):
    """How deep the cerebellum's skin lies between its leaves (the giver's own rule, packages/cdk5live/src/models/brain.py), and where it has any."""
    x = np.column_stack([-p[:, 0], p[:, 2] - 18, p[:, 1] + 8]).astype(F); a, b = Noise(4), Noise(9); y = x[:, 1] + 40; z = x[:, 2] + 24 + .0022 * x[:, 0] ** 2 + 2.6 * a(x, .05); s = (np.arctan2(z, -y + 12) + .15 * b(x, .035)) * 34 + 1.1 * a(x, .10); u, v = np.abs(np.sin(s * np.pi / 2.9)), np.abs(np.sin(s * np.pi / 14.5 + .7))
    return .95 * (1 - u) ** 2.2 + 1.5 * (1 - v) ** 7, smoothstep(-9, -20, x[:, 1]) * smoothstep(-24, -31, x[:, 1] - .22 * (x[:, 2] + 30))
def rim_of(k):
    """The opened skull's inner edge as the figures' skin has it (data/shell.bin, the skull's last ring), 192 places, metres of the figure; the way in, and up."""
    d = gzip.decompress(open(os.path.join(HERE, '../../data/shell.bin'), 'rb').read()); n = struct.unpack('<I', d[4:8])[0]; h = json.loads(d[8:8 + n]); o, c, _ = h['arrays'][k + '_ring']; a = np.frombuffer(d, np.int16, c, (8 + n + 3) // 4 * 4 + o).reshape(4, 17, 192, 12)[1, 16] / 32767; C = a[:, :3] * .5 + np.array(h['meta'][k]['mid']).reshape(-1, 3)[1]; E = a[:, 3:6] * .1; up = np.array(FIT[k]['skull']['up']); w = E - (E @ up)[:, None] * up; return C + E, norm(w), up
def dura(k, S, M):
    """The tough skin that lines the skull: cut off along the rim, it goes a little way down the bone and in to the brain, so that the brain lies in it as in a bag and no hollow is left before the brow. In the brain's own millimetres."""
    I, w, up = rim_of(k); R = np.array(S['turn']) * S['scale'] / 1000; inv = np.linalg.inv(R); I = (I - S['shift']) @ inv.T; w = norm(w @ inv.T); u = norm(inv @ up); n = 192; h = M.pos[M.pos[:, 1] > -70].astype(float); q = ConvexHull(h); f = q.simplices.copy(); z = np.cross(h[f[:, 1]] - h[f[:, 0]], h[f[:, 2]] - h[f[:, 0]]); back_ = (z * q.equations[:, :3]).sum(1) < 0; f[back_] = f[back_][:, ::-1]; sc = Scene([Mesh(h.astype(F), f)]); r = rng(6); wob = sum(a * np.sin(np.arange(n) / n * 2 * np.pi * f + r.uniform(0, 6)) for f, a in ((5, .35), (11, .30), (23, .25), (41, .18)))
    D = [0, .7, 2, 4, 5.5, 7, 8.5, 10, 12]; Q = []
    for i, d in enumerate(D):
        O = I - u * d + w * .5; t = sc.e.run(O.astype(F), w.astype(F), query='DISTANCE'); t = np.where(t > 40, 40, t); t = ndi.median_filter(t, 9, mode='wrap'); t = ndi.gaussian_filter1d(t, 4, mode='wrap'); on = [.1, .9, 1.5, 1.9, 2.6][i] if i < 5 else 0; g = smoothstep(4, 11.5, d); Q.append(O + w * (on * (1 - g) + g * (t + 5) + (2.6 if i >= 5 else 0) * (1 - g))[:, None] + u * ((.5 + wob * .9) * np.exp(-d / 2.2))[:, None])
    m = len(Q); i, j = np.meshgrid(np.arange(m - 1), np.arange(n), indexing='ij'); a, b = (i * n + j).ravel(), (i * n + (j + 1) % n).ravel(); f = np.concatenate([np.column_stack([a, b, a + n]), np.column_stack([b, b + n, a + n])]); q = Mesh(np.concatenate(Q).astype(F), f); s = (q.nrm[2 * n:3 * n] * w).sum(1).mean(); q = q if s > 0 else Mesh(q.pos, f[:, ::-1])
    t = np.repeat(np.array(D) / 12, n); a = np.tile(np.arange(n) / n * 4, len(D)); x = 1 - np.abs((a % 2) - 1); q.set(col=(1 - .66 * smoothstep(.12, .95, t))[:, None] * np.array([1, .86, .83]) ** (2 * t[:, None]), uv=np.column_stack([1 - LEAF[0] * (.985 - .97 * x), LEAF[0] * 30 / 140 * (.03 + .94 * t)]).astype(F)); return q
class o3scene:
    def __init__(s, M): s.s = Scene([M]); s.t = cKDTree(M.pos)
    def cast(s, on, O, D, M): o, d = O[on].astype(F), D[on].astype(F); t = s.s.e.run(o, d, query='DISTANCE'); t = np.where(t > 1e30, 160., t); p = o + d * t[:, None]; w, i = s.t.query(p, k=3, workers=2); w = 1 / (w + .05); w /= w.sum(1, keepdims=True); return p, (M.at['deep'][i] * w).sum(1)
# ------------------------------------------------------------------ all of it --
def sheet(H):
    """The falx: a pale, tough fold that hangs between the halves, its upper edge a little below their crests."""
    sc = Scene(H); Z = np.linspace(-84, 62, 74); X0 = np.zeros((len(Z), 9, 3)); 
    y = np.array([160 - np.median(sc.e.run(np.array([[x, 160, z] for x in (-9, -7, 7, 9)], F), np.tile(np.array([0, -1, 0], F), (4, 1)), query='DISTANCE')) for z in Z]); y = ndi.gaussian_filter1d(np.where(np.abs(y) < 200, y, np.nanmedian(y)), 1.5); T = np.linspace(0, 1, 9) ** 1.5
    for j, t in enumerate(T): X0[:, j] = np.column_stack([np.zeros(len(Z)), y - 3.2 - 34 * t, Z])
    q = X0.reshape(-1, 3).astype(F); a, b = (sc.e.run(q, np.tile(np.array([s, 0, 0], F), (len(q), 1)), query='DISTANCE') for s in (-1, 1)); a, b = np.minimum(a, 6), np.minimum(b, 6); x = ((b - a) / 2).reshape(len(Z), 9); x = ndi.gaussian_filter(x, (2, 1)); w = .5 * np.minimum(ndi.gaussian_filter(np.minimum(a + b, 3).reshape(x.shape), 1) * .5, .8) * (1 + .5 * (np.arange(9) == 1)); X0[..., 0] += x
    n = len(Z); i, j = np.meshgrid(np.arange(n - 1), np.arange(8), indexing='ij'); k = (i * 9 + j).ravel(); f = np.concatenate([np.column_stack([k, k + 1, k + 9]), np.column_stack([k + 1, k + 10, k + 9])]); A, B = X0.copy(), X0.copy(); A[..., 0] += w; B[..., 0] -= w; A[:, 0, 0] = B[:, 0, 0] = X0[:, 0, 0]; m = 9 * n; P = np.concatenate([A.reshape(-1, 3), B.reshape(-1, 3)]); f = np.concatenate([f, f[:, ::-1] + m]); r = Mesh(P.astype(F), f); d = (r.nrm[:m, 0]).mean(); return r if d > 0 else Mesh(P.astype(F), f[:, ::-1])
BODY = dict(art=.24, vein=.40)   # (mm: a vessel from here on is a body, a thinner one only painted)
def flat(p, r, M, tree, drawn, up=.36, sides=5):
    """A vessel on the skin: laid down on it, lower than wide, a third of it in the skin."""
    k = max(3, int(np.linalg.norm(np.diff(p, axis=0), axis=1).sum() / max(1.9, 3.2 * r.max()))); c = spline(p, k) if len(p) > 3 else np.stack([np.interp(np.linspace(0, 1, k), np.linspace(0, 1, len(p)), p[:, i]) for i in range(3)], 1); rr = np.interp(np.linspace(0, 1, k), np.linspace(0, 1, len(r)), r); d, i = tree.query(c, k=6); N = norm(ndi.gaussian_filter1d(norm(M.nrm[i].mean(1).astype(float)), 1.6, axis=0, mode='nearest')); S = (M.pos[i]).mean(1); c = c - N * ((c - S) * N).sum(1, keepdims=True); t = drawn.e.run((c + N * 4).astype(F), (-N).astype(F), query='DISTANCE'); h = ndi.gaussian_filter1d(np.where(np.abs(t - 4) < 2.5, 4 - t, 0), 1.0, mode='nearest'); c = c + N * h[:, None]; T = norm(np.gradient(c, axis=0)); B = norm(np.cross(T, N)); a = np.pi / 2 + np.arange(sides) * 2 * np.pi / sides
    q = c[:, None] + (np.cos(a)[None, :, None] * B[:, None] + (np.sin(a)[None, :, None] * .72 + up) * N[:, None]) * rr[:, None, None]; n = norm(np.cos(a)[None, :, None] * B[:, None] * .72 + np.sin(a)[None, :, None] * N[:, None]); i = np.arange(k - 1)[:, None] * sides; j = np.arange(sides)[None]; l = (j + 1) % sides; f = np.stack([i + j, i + l, i + sides + j, i + l, i + sides + l, i + sides + j], -1).reshape(-1, 3); q = q.reshape(-1, 3); n = n.reshape(-1, 3); g = np.cross(q[f[:, 1]] - q[f[:, 0]], q[f[:, 2]] - q[f[:, 0]]); f = f[:, ::-1] if (g * n[f[:, 0]]).sum() < 0 else f; return Mesh(q.astype(F), f, n.astype(F))
# How it is seated then, so that it fills the opened skull of the figure (its head is longer than the atlas's): mm to its left, up out of the rim and forward, its scale (None: as it lay), degrees the brow is lowered.
# Taken from the closed skin: nowhere nearer than 9 mm (skin and bone), at the brow 13 and 21, at the back of the head 16 and 25
SEAT = dict(w=(0, -3, 1.5, None, 3), m=(-1, -7, 0, .97, 3))
def pose(k):
    """Where the giver's brain lies in a figure: laid on the atlas's own brain (evenly scaled, the nearest points of the two outsides), then as fit.json moves that. -> scale, turn, shift (metres)"""
    at = data_file(__file__, 'organs_brain')
    if '--seat' not in sys.argv and os.path.exists(at): from kit import film_read; q = film_read(at)[0][k]; return dict(scale=q['scale'], turn=q['turn'], shift=q['shift'])   # (it keeps the seat it has, unless asked: the head and the way in stand on it)
    P, I, C = cel(GIVER, 'brain'); keep = ~((C[:, 0] > 2.6 * C[:, 1]) | (C[:, 2] > C[:, 0] * .8)); A = Atlas(k); V = []
    for i, p in A.P.items():
        n = A.J['nodes'][i]
        if 'mesh' in n and 'Allen_brain' in p and 'landmark' not in p: V += [A.acc(q['attributes']['POSITION']).astype(float) @ A.W[i][:3, :3].T + A.W[i][:3, 3] for q in A.J['meshes'][n['mesh']]['primitives']]
    def outer(Q): Q = Q[Q[:, 1] > np.quantile(Q[:, 1], .35)]; q = Q - (Q.min(0) + Q.max(0)) / 2; l = np.linalg.norm(q, axis=1); u = q / l[:, None]; a = np.round((np.arctan2(u[:, 0], u[:, 2]) / np.pi + 1) * 30).astype(int) * 100 + np.round(np.arccos(np.clip(u[:, 1], -1, 1)) / np.pi * 30).astype(int); m = np.zeros(a.max() + 1); np.maximum.at(m, a, l); return Q[l > m[a] - 2.5]
    T, X = outer(np.concatenate(V) * 1000), outer(P[keep]); tr = cKDTree(T); s, R, t = 1., np.eye(3), (T.min(0) + T.max(0)) / 2 - (X.min(0) + X.max(0)) / 2
    for _ in range(80): Y = s * X @ R.T + t; d, i = tr.query(Y); w = d < np.quantile(d, .85); a, b = X[w], T[i[w]]; ma, mb = a.mean(0), b.mean(0); U, D, Vt = np.linalg.svd((a - ma).T @ (b - mb)); Z = np.diag([1, 1, np.sign(np.linalg.det(Vt.T @ U.T))]); R = Vt.T @ Z @ U.T; s = (D * np.diag(Z)).sum() / ((a - ma) ** 2).sum(); t = mb - s * R @ ma
    f = FIT[k]['brain']; Q = np.array(f['turn']); say(k, 'laid on the atlas: median', np.median(d).round(2), 'mm'); s, R, t = s * f['scale'], Q @ R, Q @ (t / 1000 - np.array(f['from'])) * f['scale'] + np.array(f['to'])
    side, rise, on, size, nod = SEAT[k]; up = norm(np.array(FIT[k]['skull']['up'])[None])[0]; fw = norm((np.array([0, 0, 1.]) - up * up[2])[None])[0]; sd = np.cross(up, fw); a = np.radians(nod); C = np.array([[0, -sd[2], sd[1]], [sd[2], 0, -sd[0]], [-sd[1], sd[0], 0]]); T = np.eye(3) + np.sin(a) * C + (1 - np.cos(a)) * C @ C
    return dict(scale=round(float(size or s), 5), turn=(T @ R).round(6).tolist(), shift=(t + (sd * side + up * rise + fw * on) / 1000).round(6).tolist())
def main():
    import pickle; at = WORK + '/brain_own.pkl'; H, big, low = pickle.load(open(at, 'rb')) if os.path.exists(at) and '--fresh' not in sys.argv and not os.path.exists(SKIN) else folds(); pickle.dump((H, big, low), open(at, 'wb'), 4); M = join(H); M.set(deep=np.concatenate([h.at['deep'] for h in H])); T = cKDTree(M.pos); r = rng(4); say('skin', M.tris, {k: len(v) for k, v in big.items()})
    small = {}   # what is too fine to be a body: it springs from the larger ones
    for kind, many, lo_, hi_ in (('art', 15000, .030, .26), ('vein', 2600, .045, .30)):
        D = dots_of(big[kind], 1.0); _, i = T.query(D[:, :3]); small[kind] = trees(M, i, many if not FAST else many // 2, 31 + len(kind), lo_, hi_, .40, .8, where=M.pos[:, 1] > -45); say(kind, 'small', len(small[kind]))
    c, gx, gy = picture(M, big, small, low, 1024 if FAST else 2048); say('picture')
    body = simplify(M, 31000); body.normals(); L = [('skin', body)]; on = Scene([body]); ves = {k: join([flat(p, r_, M, T, on, .36 if k == 'vein' else .02) for p, r_ in v if len(p) > 3 and r_.max() > BODY[k]]) for k, v in big.items()}; L += list(ves.items()); L.append(('falx', sheet(H))); lw = simplify(low, 4000); lw.normals(); L.append(('low', lw)); say({k: m.tris for k, m in L}); sc = Scene([m for _, m in L]); parts = []; PO = {k: pose(k) for k in 'wm'}
    for j, (k, m) in enumerate(L):
        bake(m, sc, KEY, rays=32 if FAST else 96, reach=22, soft=.2, thick=2.5 if k == 'skin' else 1.2, eps=.12, key_rays=16); [even(m, a) for a in ('ao', 'key', 'thin')]; col = {'art': TN.VES['art'][0], 'vein': TN.VES['vein'][0], 'falx': '#d3bfae'}.get(k); m.set(col=np.repeat(lin(col)[None], len(m.pos), 0) if col else np.ones((len(m.pos), 3)), rough=F(.45), kind=np.repeat(np.array([[('skin', 'art', 'vein', 'falx', 'low').index(k), 0, 0, 0]]), len(m.pos), 0), uv=uv_of(m.pos) if k != 'low' else np.column_stack([m.pos[:, 0] + 57.5, m.pos[:, 1] + 88]) / LEAF[1] * LEAF[0]); parts.append(Mesh(m.pos, m.idx, m.nrm, **{a: m.at[a] for a in ('col', 'rough', 'ao', 'key', 'thin', 'kind', 'uv')}))
    B = cache_order(join(parts)); i = B.idx.astype(np.uint32).ravel(); o = np.zeros_like(i); n = simplify_attr(o, i, B.pos, np.column_stack([B.nrm, B.at['kind'][:, :1] * 4]).astype(F), [.3, .3, .3, 1.], 3 * 15000, .08); say('triangles', B.tris, 'far', n // 3, 'corners', len(B.pos))
    bags = {}
    for k in 'wm': q = dura(k, PO[k], M); I, w, up = rim_of(k); bake(q, Scene([m for _, m in L] + [q]), KEY, rays=32 if FAST else 96, reach=22, soft=.2, thick=1.5, eps=.12, key_rays=16); [even(q, a) for a in ('ao', 'key', 'thin')]; q.set(rough=F(.5), kind=np.repeat(np.array([[5, 0, 0, 0]]), len(q.pos), 0)); bags['dura_' + k] = cache_order(q)
    clear = Mesh(B.pos, B.idx[np.isin(B.at['kind'][B.idx[:, 0], 0], (0, 4))], B.nrm); i = clear.idx.astype(np.uint32).ravel(); o2 = np.zeros_like(i); n2_ = simplify_attr(o2, i, B.pos, B.nrm, [.3] * 3, 3 * 4500, .1); say('in glass', n2_ // 3)
    def web(a, q): b = io.BytesIO(); Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)).save(b, 'webp', quality=q, method=6 if not FAST else 2); return b.getvalue()
    Image.fromarray((np.sqrt(c) * 255).astype(np.uint8)).save(LOOK + '/brain_pic.jpg', quality=88)
    k = np.minimum(30, np.linalg.norm(B.pos[B.idx[:, 0]] - np.array([37.324, 63.690, 1.4455]), axis=1) // 8).astype(int); B.idx = B.idx[np.argsort(k, kind='stable')]; RINGS = [int(3 * (k < q).sum()) for q in range(32)]   # (in rings of 8 mm about the place the way goes in by: what lies under the way's own folds, or in the open part of the network's, is not drawn: sets/organs_brain.js, net_regions.js)
    film(data_file(__file__, 'organs_brain'), meshes={'brain': B} | bags, arrays={'far': o[:n].astype(np.uint16 if len(B.pos) < 65536 else np.uint32), 'clear': o2[:n2_].astype(np.uint16 if len(B.pos) < 65536 else np.uint32)}, images={'col': web(np.sqrt(c), 84), 'rel': web(np.dstack([gx * .5 + .5, gy * .5 + .5, np.full(gx.shape, .5)]), 82)}, meta=PO | {'rings': RINGS, 'from': 'fsaverage (FreeSurfer; Fischl and others 1999), as packages/cdk5live has it'}, order=lambda m: m)
def seat():
    """--seat: only where the brain lies in each figure and the tough skin round it, when a head or its opening has changed; the brain itself, its picture and its vessels stay as the file has them, byte for byte."""
    import tempfile; path = data_file(__file__, 'organs_brain'); T_ = {'u8': 1, 's8': 1, 'u16': 2, 's16': 2, 'u32': 4, 'f32': 4}
    def read(p): d = gzip.decompress(open(p, 'rb').read()); n = struct.unpack('<I', d[4:8])[0]; h = json.loads(d[8:8 + n]); at = (8 + n + 3) // 4 * 4; return h, (lambda o, c, t='u8': d[at + o:at + o + c * T_.get(t, 1)])
    h, get = read(path); q = h['meshes']['brain'][0]; a = lambda n, t, w: np.frombuffer(get(*q['arrays'][n]), t).reshape(-1, w); w = q['arrays']['position'][1] // (len(a('aKind', np.uint8, 4))); pos = np.array(q['box'][0]) + a('position', np.uint16, w)[:, :3] / 65535 * np.array(q['box'][1]); I = a('index', np.uint16 if q['arrays']['index'][2] == 'u16' else np.uint32, 3).astype(np.int64); kind = a('aKind', np.uint8, 4)[:, 0]
    M = tidy(Mesh(pos.astype(F), I[kind[I[:, 0]] == 0])); M.normals(); B = Mesh(pos.astype(F), I); PO = {k: pose(k) for k in 'wm'}; bags = {}
    for k in 'wm': d = dura(k, PO[k], M); bake(d, Scene([B, d]), KEY, rays=96, reach=22, soft=.2, thick=1.5, eps=.12, key_rays=16); [even(d, n) for n in ('ao', 'key', 'thin')]; d.set(rough=F(.5), kind=np.repeat(np.array([[5, 0, 0, 0]]), len(d.pos), 0)); bags['dura_' + k] = cache_order(d)
    tmp = os.path.join(WORK, 'seat.bin'); film(tmp, meshes=bags, quiet=True, order=lambda m: m); h2, get2 = read(tmp); buf = bytearray()
    def put(x):
        while len(buf) % 4: buf.append(0)
        o = len(buf); buf.extend(x); return o
    for n in list(h['meshes']):
        new = n in h2['meshes']; L = (h2 if new else h)['meshes'][n]
        for l in L: l['arrays'] = {c: [put((get2 if new else get)(*v)), v[1], v[2]] for c, v in l['arrays'].items()}
        h['meshes'][n] = L
    h['arrays'] = {n: [put(get(*v)), v[1], v[2]] for n, v in h['arrays'].items()}; h['images'] = {n: [put(get(v[0], v[1])), v[1], v[2]] for n, v in h['images'].items()}; h['meta'].update(PO); j = json.dumps(h, separators=(',', ':'), ensure_ascii=False).encode(); j += b' ' * (-(8 + len(j)) % 4); z = gzip.compress(b'FUT1' + struct.pack('<I', len(j)) + j + bytes(buf), 9, mtime=0); open(path, 'wb').write(z); say('seated', PO, len(z) // 1024, 'kB')
if __name__ == '__main__': seat() if '--seat' in sys.argv else main()
