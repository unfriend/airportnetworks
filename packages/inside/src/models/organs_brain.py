"""The whole brain as a surgeon sees it when the skull is open, one shape for both figures, each with its own place. -> data/organs_brain.bin
  node tools/forms/python.mjs packages/inside/src/models/organs_brain.py [--fast]
Form: fsaverage, FreeSurfer's average cortex (Fischl and others 1999), as packages/cdk5live has it (data/brain_hi.bin; credit: packages/cdk5live/src/README.md). In life a clear skin,
the arachnoid, runs over the furrows from fold to fold, so they are shallow and hold the vessels: that skin and the larger vessels are the brain's own builder's (models/br_fold.py: the
way down the brain begins on the very same ones). Ours: the small vessels, the cloudy streaks, the pale tufts along the midline, the falx, every colour. Millimetres of the giver's own frame:
x to its left, y up, z to the front."""
from organs_base import *
import io, time
from PIL import Image
from scipy.sparse import coo_matrix, diags
from scipy.sparse.csgraph import dijkstra
FAST = '--fast' in sys.argv; GIVER = os.path.join(PK, 'cdk5live/data/brain_hi.bin'); SKIN = os.environ.get('INSIDE_FOLDS', TMP + '/fb/src/brain/share/skin.npz'); KEY = np.array([-.30, .80, .52]); C0 = np.array([0., -12., 0.]); WIDE = np.radians(125)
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
def shared(z): raise SystemExit('the shared folds are there, to be read: ' + str({k: z[k].shape for k in z.files}))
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
def picture(M, big, small, tufts, n):
    """The dome's colour and its fine relief, n x n: crowns, furrows, cloudy skin, every vessel. big: drawn as bodies too (here their shade alone and their colour), small: here only."""
    y, x = np.mgrid[0:n, 0:n]; uv = np.column_stack([(x.ravel() + .5) / n, (y.ravel() + .5) / n]); d, ok = way_of(uv); sc = o3scene(M); O = C0 + d * 160; P = np.full((n * n, 3), np.nan); deep = np.zeros(n * n); a = sc.cast(np.where(ok)[0], O, -d, M); P[ok], deep[ok] = a; P = np.where(np.isfinite(P), P, O); q = P.astype(F); nz, n2 = Noise(5), Noise(8)
    L = lambda c: lin(c)[None]; mix = lambda a, b, t: a * (1 - np.clip(t, 0, 1)[:, None]) + b * np.clip(t, 0, 1)[:, None]
    big_, fine = nz.fbm(q, .035, 3), n2.fbm(q, .30, 3); c = mix(L('#c99a88'), L('#dbb6a6'), .5 + .9 * big_); c = mix(c, L('#b5665a'), .22 + .55 * n2.fbm(q, .06, 3) - .25 * deep); c = c * (1 + .10 * fine)[:, None]
    g = smoothstep(.25, 1.9, deep); c = mix(c, mix(L('#8d5a56'), L('#6f5058'), smoothstep(.8, 2.0, deep)), .86 * g); milk = smoothstep(-.05, .55, nz.fbm(q, .05, 2) + .35 * np.exp(-(np.abs(q[:, 0]) / 16) ** 2)) * smoothstep(.15, .7, deep); c = mix(c, L('#c4aea6'), .42 * milk)
    h = .035 * fine; wet = np.ones(len(q))
    if len(tufts): t, i = cKDTree(tufts[:, :3]).query(q, workers=2); f = np.clip(1 - (t / tufts[i, 3]) ** 2, 0, 1); c = mix(c, L('#d8cabb'), .75 * f ** .6); h = h + .55 * tufts[i, 3] * f * (1 + .25 * fine)
    for kind, col, thin, dark in (('art', '#a3241c', '#b8483a', .30), ('vein', '#4a1f2c', '#7a3a44', .38)):
        for lines, body in ((small.get(kind, []), 0), (big.get(kind, []), 1)):
            if not lines: continue
            D = dots_of(lines, .22); t, i = cKDTree(D[:, :3]).query(q, k=1, distance_upper_bound=6, workers=2); far = i == len(D); r = np.where(far, 1, D[np.minimum(i, len(D) - 1), 3]); t = np.where(far, 9, t); px = 150. / n; cover = np.clip((r - t) / (1.2 * px) + .5, 0, 1) * np.clip(r / (.5 * px), .25, 1); halo = np.exp(-(t / (1.7 * r + .25)) ** 2); c = c * (1 - dark * halo * (1.25 if body else .6))[:, None]; c = mix(c, mix(L(thin), L(col), smoothstep(.10, .45, r)), cover * (1 if body else .86)); h = np.maximum(h, np.where(cover > 0, np.sqrt(np.maximum(r * r - t * t, 0)) * (.0 if body else .75), 0))
    c = c.reshape(n, n, 3); h = h.reshape(n, n); h = ndi.gaussian_filter(h, .7); mm = 150. / n; gy, gx = np.gradient(h, mm); return np.clip(c, 0, 1), np.clip(gx, -1, 1), np.clip(gy, -1, 1)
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
def flat(p, r, M, tree, sides=7):
    """A vessel on the skin: laid down on it, lower than wide, a third of it in the skin."""
    k = max(3, int(np.linalg.norm(np.diff(p, axis=0), axis=1).sum() / max(1.3, 2.2 * r.max()))); c = spline(p, k) if len(p) > 3 else np.stack([np.interp(np.linspace(0, 1, k), np.linspace(0, 1, len(p)), p[:, i]) for i in range(3)], 1); rr = np.interp(np.linspace(0, 1, k), np.linspace(0, 1, len(r)), r); d, i = tree.query(c, k=6); N = norm(M.nrm[i].mean(1).astype(float)); S = (M.pos[i]).mean(1); c = c - N * ((c - S) * N).sum(1, keepdims=True); T = norm(np.gradient(c, axis=0)); B = norm(np.cross(T, N)); a = np.arange(sides) * 2 * np.pi / sides
    q = c[:, None] + (np.cos(a)[None, :, None] * B[:, None] + (np.sin(a)[None, :, None] * .72 + .30) * N[:, None]) * rr[:, None, None]; n = norm(np.cos(a)[None, :, None] * B[:, None] * .72 + np.sin(a)[None, :, None] * N[:, None]); i = np.arange(k - 1)[:, None] * sides; j = np.arange(sides)[None]; l = (j + 1) % sides; f = np.stack([i + j, i + l, i + sides + j, i + l, i + sides + l, i + sides + j], -1).reshape(-1, 3); q = q.reshape(-1, 3); n = n.reshape(-1, 3); g = np.cross(q[f[:, 1]] - q[f[:, 0]], q[f[:, 2]] - q[f[:, 0]]); f = f[:, ::-1] if (g * n[f[:, 0]]).sum() < 0 else f; return Mesh(q.astype(F), f, n.astype(F))
def pose(k):
    """Where the giver's brain lies in a figure: laid on the atlas's own brain (evenly scaled, the nearest points of the two outsides), then as fit.json moves that. -> scale, turn, shift (metres)"""
    P, I, C = cel(GIVER, 'brain'); keep = ~((C[:, 0] > 2.6 * C[:, 1]) | (C[:, 2] > C[:, 0] * .8)); A = Atlas(k); V = []
    for i, p in A.P.items():
        n = A.J['nodes'][i]
        if 'mesh' in n and 'Allen_brain' in p and 'landmark' not in p: V += [A.acc(q['attributes']['POSITION']).astype(float) @ A.W[i][:3, :3].T + A.W[i][:3, 3] for q in A.J['meshes'][n['mesh']]['primitives']]
    def outer(Q): Q = Q[Q[:, 1] > np.quantile(Q[:, 1], .35)]; q = Q - (Q.min(0) + Q.max(0)) / 2; l = np.linalg.norm(q, axis=1); u = q / l[:, None]; a = np.round((np.arctan2(u[:, 0], u[:, 2]) / np.pi + 1) * 30).astype(int) * 100 + np.round(np.arccos(np.clip(u[:, 1], -1, 1)) / np.pi * 30).astype(int); m = np.zeros(a.max() + 1); np.maximum.at(m, a, l); return Q[l > m[a] - 2.5]
    T, X = outer(np.concatenate(V) * 1000), outer(P[keep]); tr = cKDTree(T); s, R, t = 1., np.eye(3), (T.min(0) + T.max(0)) / 2 - (X.min(0) + X.max(0)) / 2
    for _ in range(80): Y = s * X @ R.T + t; d, i = tr.query(Y); w = d < np.quantile(d, .85); a, b = X[w], T[i[w]]; ma, mb = a.mean(0), b.mean(0); U, D, Vt = np.linalg.svd((a - ma).T @ (b - mb)); Z = np.diag([1, 1, np.sign(np.linalg.det(Vt.T @ U.T))]); R = Vt.T @ Z @ U.T; s = (D * np.diag(Z)).sum() / ((a - ma) ** 2).sum(); t = mb - s * R @ ma
    f = FIT[k]['brain']; Q = np.array(f['turn']); say(k, 'laid on the atlas: median', np.median(d).round(2), 'mm'); return dict(scale=round(float(s * f['scale']), 5), turn=(Q @ R).round(6).tolist(), shift=(Q @ (t / 1000 - np.array(f['from'])) * f['scale'] + np.array(f['to'])).round(6).tolist())
def main():
    H, big, low = folds(); M = join(H); M.set(deep=np.concatenate([h.at['deep'] for h in H])); T = cKDTree(M.pos); r = rng(4); say('skin', M.tris, {k: len(v) for k, v in big.items()})
    small = {}   # what is too fine to be a body: it springs from the larger ones
    for kind, many, lo_, hi_ in (('art', 5200, .045, .26), ('vein', 1700, .06, .30)):
        D = dots_of(big[kind], 1.0); _, i = T.query(D[:, :3]); small[kind] = trees(M, i, many if not FAST else many // 2, 31 + len(kind), lo_, hi_, .36, .8, where=M.pos[:, 1] > -45); say(kind, 'small', len(small[kind]))
    P = M.pos; q = np.where((np.abs(P[:, 0]) < 13) & (P[:, 1] > 30) & (np.abs(P[:, 2] + 10) < 62) & (M.at['deep'] < 1.2))[0]; seeds = P[r.choice(q, 16)]; t = np.concatenate([s + r.normal(size=(r.integers(3, 12), 3)) * [2.2, .8, 4.5] for s in seeds]); _, i = T.query(t); tufts = np.column_stack([P[i], r.uniform(.45, 1.25, len(i))])
    c, gx, gy = picture(M, big, small, tufts, 1024 if FAST else 2048); say('picture')
    body = simplify(M, 40000); body.normals(); L = [('skin', body)]; ves = {k: join([flat(p, r_, M, T) for p, r_ in v if len(p) > 2]) for k, v in big.items()}; L += list(ves.items()); L.append(('falx', sheet(H))); lw = simplify(low, 3500); lw.normals(); L.append(('low', lw)); say({k: m.tris for k, m in L}); sc = Scene([m for _, m in L]); parts = []
    for j, (k, m) in enumerate(L):
        bake(m, sc, KEY, rays=32 if FAST else 96, reach=22, soft=.2, thick=2.5 if k == 'skin' else 1.2, eps=.12, key_rays=16); [even(m, a) for a in ('ao', 'key', 'thin')]; col = {'art': '#a3241c', 'vein': '#4a1f2c', 'falx': '#d3bfae', 'low': '#c39382'}.get(k); m.set(col=np.repeat(lin(col)[None], len(m.pos), 0) if col else np.ones((len(m.pos), 3)), rough=F(.45), kind=np.repeat(np.array([[('skin', 'art', 'vein', 'falx', 'low').index(k), 0, 0, 0]]), len(m.pos), 0), uv=uv_of(m.pos)); parts.append(Mesh(m.pos, m.idx, m.nrm, **{a: m.at[a] for a in ('col', 'rough', 'ao', 'key', 'thin', 'kind', 'uv')}))
    B = cache_order(join(parts)); i = B.idx.astype(np.uint32).ravel(); o = np.zeros_like(i); n = simplify_attr(o, i, B.pos, np.column_stack([B.nrm, B.at['kind'][:, :1] * 4]).astype(F), [.3, .3, .3, 1.], 3 * 15000, .08); say('triangles', B.tris, 'far', n // 3, 'corners', len(B.pos))
    def web(a, q): b = io.BytesIO(); Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)).save(b, 'webp', quality=q, method=6 if not FAST else 2); return b.getvalue()
    Image.fromarray((np.sqrt(c) * 255).astype(np.uint8)).save(LOOK + '/brain_pic.jpg', quality=88)
    film(data_file(__file__, 'organs_brain'), meshes={'brain': B}, arrays={'far': o[:n].astype(np.uint16 if len(B.pos) < 65536 else np.uint32)}, images={'col': web(np.sqrt(c), 84), 'rel': web(np.dstack([gx * .5 + .5, gy * .5 + .5, np.full(gx.shape, .5)]), 82)}, meta={k: pose(k) for k in 'wm'} | {'from': 'fsaverage (FreeSurfer; Fischl and others 1999), as packages/cdk5live has it'}, order=lambda m: m)
if __name__ == '__main__': main()
