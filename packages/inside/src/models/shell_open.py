# Where the figures open: for each opening a family of lines from a first slit to its last edge, as rings of places on the skin (a row for each stage), and for each point of the skin the stage at which it goes.
# The wall round an opening is drawn along these rings (sets/shell.js): C where the skin ends, E where the wall's inner edge lies from there, how steeply it goes into the body, how much of it is fat.
# The organs' places and the bones': shell_fit.py. Our own numbers.
import os, sys, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import shell_body as B, shell_fit as A
nz = B.nz; sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1))
NU, NO = 192, 17
class Mesh_:
    def __init__(s, V, T):
        from embreex import rtcore_scene as rs, mesh_construction as mc
        s.V, s.T = V, T; s.s = rs.EmbreeScene(); s.m = mc.TriangleMesh(s.s, V[T].astype(np.float32)); n = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); s.N = np.zeros_like(V); [np.add.at(s.N, T[:, i], n) for i in range(3)]; s.N = nz(s.N)
    def hit(s, o, d): r = s.s.run(np.asarray(o, np.float32), np.asarray(d, np.float32), query='DISTANCE'); return r
    def tri(s, o, d): return s.s.run(np.asarray(o, np.float32), np.asarray(d, np.float32), query='INTERSECT')
def ringed(P, n): # a closed line of places, evenly stepped and smooth
    from scipy.interpolate import CubicSpline
    P = np.asarray(P, float); Q = np.concatenate([P, P[:1]]); t = np.r_[0, np.cumsum(np.linalg.norm(np.diff(Q, axis=0), axis=1))]; S = CubicSpline(t, Q, bc_type='periodic'); u = np.linspace(0, t[-1], 4000); X = S(u); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(X, axis=0), axis=1))]; return S(np.interp(np.linspace(0, L[-1], n, endpoint=False), L, u))
def soft(a, w, wrap=True):   # evened out along the ring
    from scipy.ndimage import gaussian_filter1d as g; return g(a, w, axis=-1 if a.ndim < 3 else 1, mode='wrap' if wrap else 'nearest')
def outside(p, R):   # how far outside a closed line (under nought: inside), in the plane
    a, b = R, np.roll(R, -1, 0); s = b - a; l2 = np.maximum((s * s).sum(1), 1e-12); o = np.empty(len(p))
    for c in range(0, len(p), 4000):
        q = p[c:c + 4000, None] - a; t = np.clip((q * s).sum(2) / l2, 0, 1); d = np.sqrt(((q - t[..., None] * s) ** 2).sum(2)).min(1); y = p[c:c + 4000, None, 1]; x = p[c:c + 4000, None, 0]; up = (a[:, 1] > y) != (b[:, 1] > y); X = a[:, 0] + (y - a[:, 1]) * s[:, 0] / np.where(s[:, 1] == 0, 1e-12, s[:, 1]); o[c:c + 4000] = np.where((up & (x < X)).sum(1) % 2 == 1, -d, d)
    return o
def stage(p, fam, top=1.98, n=67):   # the stage at which each place of the plane goes: 0 at the slit, 1 on the last line, more beyond
    o = np.linspace(0, top, n); last = np.full(len(p), 1.); T = np.full(len(p), top); done = np.zeros(len(p), bool)
    for i, x in enumerate(o):
        d = outside(p, fam(max(x, 1e-3))); hit = (d <= 0) & ~done; T[hit] = 0 if i == 0 else o[i - 1] + (o[1]) * last[hit] / np.maximum(last[hit] - d[hit], 1e-9); done |= hit; last = d
    return T


def lump(p, f): p = np.asarray(p) * f; return (np.sin(p[:, 0] * 1.7 + 2.1 * np.sin(p[:, 1] * .7)) + np.sin(p[:, 1] * 2.3 + 1.3 * np.sin(p[:, 2] * 1.1 + p[:, 0])) + np.sin(p[:, 1] * 4.1 + p[:, 0] * 3.3 + 1)) / 3   # (uneven, as living things are; -1 to 1)
def keys(eighths, soft_=.2):   # the key's directions as a figure turned so far sees it
    a = eighths * np.pi / 4; K = nz(np.array([-.62, .66, .58])); K = np.array([K[0] * np.cos(a) - K[2] * np.sin(a), K[1], K[0] * np.sin(a) + K[2] * np.cos(a)]); t = nz(np.cross(K, [0, 1, 0])); b = np.cross(K, t); return [nz(K + soft_ * np.sqrt((j + .5) / 12) * (t * np.cos(2.4 * j) + b * np.sin(2.4 * j))) for j in range(12)]
def trunk(k, S, tr, org):
    """S: the figure's near form; tr: which of its triangles are trunk; org: the organs, placed."""
    M = Mesh_(S.pos, S.idx); X, _ = B.bend(k); q = S.pos[S.idx[tr]]; line = []
    for y, s in A.CUT[k]: m = abs(q[:, :, 1] - y).min(1) < .012; x = q[m][:, :, 0]; mid, w = np.interp(y, np.arange(41) * B.STEP, X), (x.max() - x.min()) / 2; c = (x.max() + x.min()) / 2; line.append([(mid * (1 - s) + s * c + s * w * g, y) for g in (1, -1)])
    F = ringed([a[0] for a in line] + [a[1] for a in line[-2:0:-1]], NU); cy = F[:, 1].min() * .52 + F[:, 1].max() * .48; xm = lambda y: np.interp(y, np.arange(41) * B.STEP, X); top, bot = F[:, 1].max() - cy, cy - F[:, 1].min()
    def fam(o):   # a slit over the pit of the stomach grows up and down, then sideways: an almond half way
        a = o ** .5 if o < 1 else 1 + .5 * (o - 1); y = (F[:, 1] - cy); e = np.abs(y) / np.where(y > 0, top, bot); lens = 1 - max(0, 1 - o) * .85 * e ** 1.7; Y = cy + y * a; return np.stack([xm(Y) + (F[:, 0] - xm(F[:, 1])) * o * lens, Y], 1)
    fz = lambda xy: (lambda r: 1 - r)(M.hit(np.c_[xy, np.ones(len(xy))], np.tile([0, 0, -1.], (len(xy), 1))))
    O = Mesh_(*org); out = []; fat0 = dict(w=[(.80, .020), (.90, .020), (1.0, .018), (1.08, .012), (1.2, .012), (1.29, .008), (1.33, .006)], m=[(.89, .016), (1.0, .018), (1.1, .015), (1.2, .009), (1.33, .007), (1.44, .006), (1.48, .005)])[k]; mus0 = dict(w=[(.80, .010), (.95, .012), (1.08, .012), (1.2, .017), (1.33, .014)], m=[(.89, .011), (1.05, .013), (1.2, .017), (1.33, .020), (1.48, .016)])[k]
    for o in np.linspace(0, 1, NO):
        p = fam(max(o, .004)); z = soft(fz(p), 1.0); C = np.c_[p, z]; e = 2e-3; nx = (fz(p - [e * 2, 0]) - fz(p + [e * 2, 0])) / (4 * e); ny = (fz(p - [0, e * 2]) - fz(p + [0, e * 2])) / (4 * e); n = nz(soft(np.stack([nx, ny, np.ones(NU)], 0), 2.0).T); t = np.roll(p, -1, 0) - np.roll(p, 1, 0); i2 = nz(np.c_[t[:, 1], -t[:, 0]]); i2 *= np.sign(((p.mean(0) - p) * i2).sum(1).sum()) or 1; i2 = nz(soft(i2.T, 1.5).T)
        fat, mus = np.interp(p[:, 1], *np.array(fat0).T), np.interp(p[:, 1], *np.array(mus0).T); fat = fat * (1 + .30 * lump(C, 26) + .16 * lump(C, 61)); mus = mus * (1 + .22 * lump(C + .3, 24)); D = .0046 + fat + mus + .001; wide = np.abs(p[:, 0] - xm(p[:, 1])); half = max(np.ptp(p[:, 0]) / 2, 1e-4); A_ = .030 * min(1, half / .085)
        inn = (i2 * n[:, :2]).sum(1); dz = np.clip((D * min(1, half / .05) + A_ * inn) / n[:, 2], .22 * A_, .05); E = np.c_[i2 * A_, -dz]; L = np.linalg.norm(E, axis=1); hit = O.hit(C + E / L[:, None] * .002, E / L[:, None]) + .002; free = np.clip(hit - .0015, .004, 1); from scipy.ndimage import minimum_filter1d; free = soft(minimum_filter1d(free, 5, mode='wrap'), 2.5); s = np.minimum(1, free / L); s = soft(s, 1.5); E = E * s[:, None]; L = L * s; co = -(E * n).sum(1) / np.maximum(L, 1e-9)
        at = C + E * .55; f = nz(np.cross(np.roll(C, -1, 0) - np.roll(C, 1, 0), E)); f *= np.sign(f[:, 2].mean()); sun = np.stack([soft(np.mean([(M.hit(at + f * .002, np.tile(d, (NU, 1))) > 3) * 1. for d in keys(a)], 0), 1.5) for a in (-1, 0, 1, 2)], 1); out.append(np.c_[C, E, co, fat / (fat + mus), sun])
        if o in (.25, .5, 1): print(k, 'open', o, 'wall mm', np.round(1e3 * L[::16]).astype(int), 'kept from organs', np.round(s[::16], 2))
    return np.array(out), trunk_stage(S.pos, S, fam, F, M), fam, F
def trunk_stage(P, S, fam, F, M=None):   # the stage of each point of a form
    M = M or Mesh_(S.pos, S.idx); T = np.full(len(P), 2.); near = (P[:, 0] > F[:, 0].min() - .06) & (P[:, 0] < F[:, 0].max() + .06) & (P[:, 1] > F[:, 1].min() - .06) & (P[:, 1] < F[:, 1].max() + .06); i = np.where(near)[0]; z = 1 - M.hit(np.c_[P[i, :2], np.ones(len(i))], np.tile([0, 0, -1.], (len(i), 1))); i = i[abs(P[i, 2] - z) < .012]; T[i] = stage(P[i, :2], fam); return T
def bones():   # packages/future's own model of BodyParts3D: the cage (ribs, gristle, breastbone), its places in its own units
    import gzip, struct, json
    d = gzip.decompress(open(os.path.join(B.HERE, '../../../future/data/body.bin'), 'rb').read()); n = struct.unpack('<I', d[4:8])[0]; h = json.loads(d[8:8 + n]); base = (8 + n + 3) // 4 * 4; TY = {'u8': np.uint8, 's8': np.int8, 'u16': np.uint16, 's16': np.int16, 'u32': np.uint32, 'f32': np.float32}; o = {}
    for m in ('ribs', 'core'):
        l = h['meshes'][m][0]; a = {k: np.frombuffer(d, TY[t], c, base + at) for k, (at, c, t) in l['arrays'].items()}; v = np.array(l['box'][0]) + a['position'].reshape(-1, 3) / 65535 * np.array(l['box'][1]); o[m] = (v, a['index'].reshape(-1, 3).astype(int), a['aKind'].reshape(-1, 4)[:, 0] if 'aKind' in a else None)
    return o
def ribs(k, F, S, size=(288, 448)):
    """The cage seen from the front, a picture: how far inside a rib or the breastbone (128: its edge, 8 mm either way), how deep it lies under the skin (0 to 40 mm), how much of it is gristle."""
    from scipy.ndimage import distance_transform_edt as edt, gaussian_filter as g
    lo, hi = F.min(0) - .03, F.max(0) + .03; w = max((hi - lo)[0], (hi - lo)[1] * size[0] / size[1]); st = w / size[0]; mid = (lo + hi) / 2; lo = mid - [st * size[0] / 2, st * size[1] / 2]; xs, ys = lo[0] + (np.arange(size[0]) + .5) * st, lo[1] + (np.arange(size[1]) + .5) * st; X, Y = np.meshgrid(xs, ys); q = np.c_[X.ravel(), Y.ravel()]
    v, f, K = bones()['ribs']; f = f[(K[f] == 3).all(1)]; r = Mesh_(A.bones(k, v), f); s = Mesh_(S.pos, S.idx); ray = lambda m: 1 - m.hit(np.c_[q, np.ones(len(q))], np.tile([0, 0, -1.], (len(q), 1))).reshape(X.shape)
    zs, zr = ray(s), ray(r); ok = (zr > -5) & (zs - zr < .06) & (zs > -5); sd = (edt(ok) - edt(~ok)) * st; j = edt(~ok, return_distances=False, return_indices=True); dp = np.clip((zs - zr)[j[0], j[1]], 0, .04); dp = g(dp, 1.5); mx = abs(X - np.interp(Y, np.arange(41) * B.STEP, B.bend(k)[0])); gr = 1 - sm(.052, .078, mx + (.05 * sm(.0, -.12, Y - F[:, 1].max() + .18)) * -1)
    chest = g((edt(edt(~ok) * st < .017) * st > .012) * 1., 3); return np.stack([np.clip(sd / .008 * 127 + 128, 0, 255), dp / .04 * 255, gr * 255, chest * 255], 2).astype(np.uint8), [lo[0], lo[1], st * size[0], st * size[1]]
def organs(k):   # all that must stay whole behind the wall
    a = B.WHO[k]; o = A.atlas(a['skin']); V, T, n = [], [], 0
    for name, (p, f) in o.items():
        if name in ('skin', 'eyes', 'mouth', 'brain', 'cord', 'bones', 'spine') or 'vessel' in name: continue
        V.append(B.placed(k, p - [a['midx'], B.sole(k), 0], False)); T.append(f.astype(int) + n); n += len(p)
    return np.concatenate(V), np.concatenate(T)
OPEN = ('open', 'skull', 'head', 'arm')
def meat(n=512, seed=2):   # a tile of cut fat and cut muscle, 32 mm across: R how far a place is from its lobule's edge, G the lobule's own number, B and A the same for a muscle's bundles
    from scipy.spatial import cKDTree
    rg = np.random.default_rng(seed); g = (np.arange(n) + .5) / n; X, Y = np.meshgrid(g, g); q = np.c_[X.ravel(), Y.ravel()]; w = lambda a, f, s: a * np.sin(2 * np.pi * (f[0] * q[:, 0] + f[1] * q[:, 1]) + s)
    def cells(m, warp, squash=1.):
        c = rg.random((m, 2)); d2 = None
        for _ in range(3):   # (a little more even than chance)
            t = cKDTree(c, boxsize=1); d, j = t.query(c, k=6); v = c[:, None] - c[j[:, 1:]]; v -= np.round(v); c = (c + .10 * (v / np.maximum(d[:, 1:, None], 1e-4) * np.maximum(0, .9 / m ** .5 - d[:, 1:, None])).sum(1)) % 1
        z = (q + np.stack([sum(w(a, f, s) for a, f, s in warp), sum(w(a, f[::-1], s + 1) for a, f, s in warp)], 1)) % 1; d, j = cKDTree(c, boxsize=1).query(z, k=2); return ((d[:, 1] - d[:, 0]) * m ** .5).reshape(n, n), rg.random(m)[j[:, 0]].reshape(n, n)
    W1 = [(.012, (3, 2), 0), (.006, (7, 5), 2), (.003, (13, 17), 4)]; a, b = cells(95, W1); a2, b2 = cells(420, W1); c, d = cells(240, [(.008, (5, 3), 1), (.004, (11, 8), 3)]); e, f = cells(1700, [(.004, (5, 3), 1)])
    F = np.clip(a * 1.6, 0, 1) * .72 + np.clip(a2 * 1.4, 0, 1) * .28; Mu = np.clip(c * 1.9, 0, 1) * .65 + np.clip(e * 1.5, 0, 1) * .35; return (np.stack([F, b * .7 + b2 * .3, Mu, d * .6 + f * .4], 2) * 255).astype(np.uint8)
def opened(k, forms):   # a figure's openings, as the story's file has them: the rings, each form's stages, the picture of the ribs
    S = forms[0]; a = np.asarray(S.at['arm']); tr = a[S.idx].max(1) < .4; R, T, fam, F = trunk(k, S, tr, organs(k)); pic, box = ribs(k, F, S); from scipy.spatial import cKDTree
    c = [float(np.interp(1.1, np.arange(41) * B.STEP, B.bend(k)[0])), 1.1, 0.]; Q = R.copy(); Q[:, :, :3] = (Q[:, :, :3] - c) / .5; Q[:, :, 3:6] /= .1; ring = np.zeros((4, NO, NU, 12), np.int16); ring[0] = np.round(np.clip(Q, -1, 1) * 32767); st = []
    for g in forms:
        t = np.full((len(g.pos), 4), 2.); t[:, 0] = T if g is S else trunk_stage(g.pos, S, fam, F); st.append(np.round(np.clip(t / 2, 0, 1) * 65535).astype(np.uint16))
    return ring, st, pic, dict(ribs=box, mid=c, front=[[float(x) for x in q] for q in F[::8]])
if __name__ == '__main__':
    import pickle
    sys.path.insert(0, os.path.join(B.HERE, '../../../../tools/forms'))
    for k in sys.argv[1] if len(sys.argv) > 1 else 'wm': opened(k, pickle.load(open(os.path.join(os.environ['SHELL_TMP'], f'made-{k}.pkl'), 'rb'))[0])
