"""The flu virus at the cell's door, finer than its story has it (data/mol_flu.bin; the set is that story's own, packages/infection/src/sets/virus.js; src/wings/nose.mjs puts these in place of its own hooks and
scissors). Each stands on its foot, y out of the virus. Lengths nm.
  3LZG   haemagglutinin of the 2009 H1N1 (Xu and others, Science 2010; 2.6 A): the hook, three alike, 13.5 long; its places for a sugar round Tyr 95, Trp 150, His 180, Tyr 192
  4B7R   neuraminidase of the same virus (van der Vries and others, PLoS Pathog 2012; 1.9 A): the head of four; its stalk is drawn, not measured
Where they stand: ours, after the counts of Harris and others, PNAS 2006 (some 300 hooks and 40 to 50 scissors on a round one of 120 nm, the scissors in patches); 340 and 46 here."""
from mol_base import *
from mol_base import _splat
AX = np.array([44.5, 49.5, 47.]); FOOT, STEM, HEAD_, PALE = (lin(c) for c in ('#6d1f3f', '#a32b50', '#ee4f6e', '#ffc2b4')); NSTALK, NHEAD, NTOP = (lin(c) for c in ('#b06a3c', '#f0a24a', '#ffdca0'))
def ca(st, c): return {r.seqid.num: np.array([a.pos.x, a.pos.y, a.pos.z]) / 10 for r in st[0][c] for a in r if a.name == 'CA'}
def turn(st, a, b): A, B = ca(st, a), ca(st, b); k = [i for i in A if i in B]; R, _ = fit(np.array([A[i] for i in k]), np.array([B[i] for i in k])); return Rot.from_matrix(R).as_rotvec()
def upright(y): y = norm(y); x = norm(np.cross(y, [.3, .1, 1.])); return np.stack([x, y, np.cross(x, y)])
def rod(p, q, r=.26, step=.15, wob=.2):
    p, q = np.array(p, float), np.array(q, float); n = max(2, int(np.linalg.norm(q - p) / step)); t = np.linspace(0, 1, n)[:, None]; d = norm(q - p); a = norm(np.cross(d, [.3, .1, 1])); b = np.cross(d, a); f = np.arange(n) * 1.75; return p + (q - p) * t + wob * (np.cos(f)[:, None] * a + np.sin(f)[:, None] * b), np.full(n, r)
def hook():
    st = entry('3LZG'); ax = norm(turn(st, 'A', 'C')); X1 = atoms(st, 'ACE')[0]; X, R, C, *_ = atoms(st, 'ACEBDF'); ax = ax * np.sign(ax @ (X1.mean(0) - X[C >= 3].mean(0))); M = upright(ax); mid = np.mean([atoms(st, c)[0].mean(0) for c in 'ACE'], 0); y0 = np.percentile((X @ M.T)[:, 1], .05); lay = lambda P: (P - mid) @ M.T - np.array([0, y0 - (M @ mid)[1], 0]); pk = []
    for c in 'ACE': A = ca(st, c); p = lay(np.mean([A[i] for i in (95, 150, 180, 192)], 0)); o = norm(np.array([p[0], 0, p[2]])); pk.append((p + .4 * o + np.array([0, .5, 0])).round(3).tolist())
    # (what holds it in the skin: three helices, drawn)
    return lay(X), R, pk
def scissors():
    st = entry('4B7R'); ax = norm(turn(st, 'A', 'B')); X, R, C, *_ = atoms(st, 'ABCD'); mid = X.mean(0); foot = np.mean([ca(st, c)[83] for c in 'ABCD'], 0); ax = ax * np.sign(ax @ (mid - foot)); M = upright(ax); P = (X - mid) @ M.T; h0 = P[:, 1].min(); P += [0, 8.6 - h0, 0]; ps, rs, ws, site = [P], [R], [np.ones(len(P))], []
    for c in 'ABCD':
        A = ca(st, c); f = (A[83] - mid) @ M.T + [0, 8.6 - h0, 0]; a = np.arctan2(f[0], f[2]); x, r = rod([.42 * np.sin(a + 1.2), 0, .42 * np.cos(a + 1.2)], [f[0] * .8, 9., f[2] * .8]); ps.append(x); rs.append(r); ws.append(np.full(len(x), 2.2)); site.append(((np.mean([A[i] for i in (118, 151, 292, 371)], 0) - mid) @ M.T + [0, 9.2 - h0, 0]).round(3).tolist())
    return np.concatenate(ps), np.concatenate(rs), np.concatenate(ws), site
class Soft:
    """the body as it looks from further off: its atoms' matter spread by s nm, its skin where a share iso of the full matter is; w: how much each atom counts"""
    def __init__(q, X, R, w, h, s, iso, pad=1.6):
        q.h = h; q.lo = X.min(0) - pad; q.hi = X.max(0) + pad; n = np.ceil((q.hi - q.lo) / h).astype(int) + 1; G = np.zeros(n, np.float32)
        for a in np.unique(w): k = w == a; g = np.zeros(n, np.float32); _splat(g, q.lo, h, X[k], R[k], 1.6, 2.); G += np.minimum(g, 1.2) * a
        G = ndimage.gaussian_filter(G, s / h); q.G = np.clip((iso * 1.0 - G) / .6, -1, 1).astype(np.float32)
def body(X, R, w, paint, tris, soft=((.10, .20, .42), (.14, .34, .40), (.2, .5, .38), (.25, .7, .36), (.3, .85, .34))):
    """from its atoms to a few finenesses: the finest shows its folds, the coarsest only its form"""
    out = []
    for t, (h, s, iso) in zip(tris, soft):
        f = Soft(X, R, w, h, s, iso); m = pieces(skinned(f.G, f.lo, h), 200); q = fewer(m, t, err=3); q = Mesh(q.pos, q.idx, q.nrm)
        sc = Scene([q]); bake(q, sc, (0, 1, 0), rays=72, reach=2.6, eps=.05, key_rays=1); even(q, 'ao'); ao = np.clip(q.at['ao'] * 1.3, 0, 1); q.set(col=paint(q.pos, q.nrm, ao)); q.at = {'col': q.at['col'].astype(F), 'ao': (ao ** 1.15).astype(F), 'key': np.ones(len(q.pos), F), 'rough': np.full(len(q.pos), .6, F), 'thin': np.zeros(len(q.pos), F)}; out.append(q); say('  ', q.tris)
    return out
def red(P, N, ao):
    y = P[:, 1:2]; c = lerp(np.broadcast_to(FOOT, P.shape), STEM, smoothstep(.5, 5, y)); c = lerp(c, HEAD_, smoothstep(5.2, 8.6, y)); return lerp(c, PALE, .75 * smoothstep(10.6, 13.3, y) * smoothstep(0, .8, N[:, 1:2]) + .14 * smoothstep(.6, 1, ao)[:, None] * smoothstep(7, 9, y))
def amber(P, N, ao): y = P[:, 1:2]; c = lerp(np.broadcast_to(NSTALK, P.shape), NHEAD, smoothstep(7.6, 9.2, y)); return lerp(c, NTOP, .7 * smoothstep(.2, .95, N[:, 1:2]) * smoothstep(8.4, 9.4, y))
def stand():
    """386 places, as far from each other as there is room, never in rows; the scissors in patches"""
    r = rng(77); n = 386; k = np.arange(n) + .5; z = 1 - 2 * k / n; a = 2.399963 * k; D = norm(np.stack([np.cos(a) * np.sqrt(1 - z * z), z, np.sin(a) * np.sqrt(1 - z * z)], 1) + r.uniform(-.06, .06, (n, 3))); out = lambda d: d / np.linalg.norm(d / AX, axis=1)[:, None]; P = out(D); want = 11.2
    for _ in range(80):
        d = P[:, None] - P[None]; l = np.linalg.norm(d, axis=2) + 1e3 * np.eye(n); P = out(norm(P + (d * (np.clip(want - l, 0, 9) / l * .2)[..., None]).sum(1)))
    P = out(norm(P + r.uniform(-1.3, 1.3, (n, 3)))); D = norm(P); kind = np.zeros(n, int)
    for x, y, z, m in ((.35, .30, .89, 9), (-.75, .25, .55, 7), (.80, -.45, .40, 7), (-.30, -.62, .72, 5), (.55, .62, -.55, 7), (-.6, -.2, -.77, 6), (.1, -.7, -.7, 5)): c = norm(np.array([x, y, z])); o = [i for i in np.argsort(-D @ c) if not kind[i]]; o = [i for j, i in enumerate(o[:m + 4]) if j % 5 != 3][:m]; kind[o] = 1
    N = norm(P / AX ** 2); rows = []
    for i in range(n): lean = abs(r.normal()) * .055 + (.12 if r.random() < .06 else 0); u, v = onb(N[i:i + 1].astype(F)); b = r.random() * 6.28; t = norm(N[i] + np.sin(lean) * (np.cos(b) * u[0] + np.sin(b) * v[0])); M = Rot.align_vectors([t], [[0, 1, 0]])[0] * Rot.from_rotvec([0, r.random() * 6.28, 0]); rows.append([*(P[i] - .5 * D[i]), *M.as_quat(), kind[i], r.random(), r.random()])
    A = np.array(rows, F); A = A[np.argsort(A[:, 7], kind='stable')]; l = np.sort(np.linalg.norm(A[:, None, :3] - A[None, :, :3], axis=2) + 1e3 * np.eye(n), 1)[:, 0]; say('hooks', int((A[:, 7] == 0).sum()), 'scissors', int((A[:, 7] == 1).sum()), 'feet apart', l.min().round(1), l.mean().round(1)); return A
def mucin(seed=4):
    """a piece of slime's own thread, 72 nm: a backbone in a loose brush of sugar chains, 5 to 7 nm across (Kesimer and others, Mucosal Immunol 2013: 5 to 10), from outside an uneven soft cord; ends fit on ends"""
    r = rng(seed); L = 72.; out = []; K = [(r.integers(1, 9), r.integers(-3, 4), r.random() * 6.28, r.normal()) for _ in range(16)]
    for n, m in ((8, 34), (5, 12)):
        P, C = [], []
        for j in range(m + 1):
            for i in range(n): a, y = 2 * np.pi * (i + .5 * (j % 2)) / n, j / m; w = sum(k * np.sin(6.2832 * u * y + v * a + f) for u, v, f, k in K) / 4; q = 2.7 + .75 * np.tanh(w); P.append([q * np.cos(a), y * L, q * np.sin(a)]); C.append(.72 + .28 * np.tanh(w))
        I = []
        for j in range(m):
            for i in range(n): a, b = j * n + i, j * n + (i + 1) % n; I += [[a, a + n, b], [b, a + n, b + n]]
        q = Mesh(np.array(P, F), np.array(I), np.zeros((len(P), 3), F)); q.normals(); c = np.array(C, F); q.set(col=lin('#c9c6dd') * c[:, None]); q.at = {'col': q.at['col'].astype(F), 'ao': np.clip(c, 0, 1), 'key': np.ones(len(c), F), 'rough': np.full(len(c), .5, F), 'thin': np.zeros(len(c), F)}; out.append(q); say('   mucin', q.tris)
    return out
if __name__ == '__main__':
    X, R, pk = hook(); say('hook', X.min(0).round(1), X.max(0).round(1)); H = body(X, R, np.ones(len(X)), red, (1500, 520, 190, 72, 34)); X, R, w, si = scissors(); say('scissors', X.min(0).round(1), X.max(0).round(1)); S = body(X, R, w, amber, (1300, 480, 150)); A = stand(); Mu = mucin()
    film(data_file(__file__, 'mol_flu'), meshes={'ha': H[:4], 'hafar': [H[4]], 'na': S, 'mucin': Mu}, arrays={'spikes': A}, meta={'pockets': pk, 'sites': si, 'axes': AX.tolist(), 'from': 'PDB 3LZG, 4B7R (CC0)'}); say('done')
    if 'look' in sys.argv:
        T = [m.moved(np.eye(3), (14 * i, 0, 0)) for i, m in enumerate(H + S)] + [m.moved(Rot.from_euler('z', -90, degrees=True).as_matrix(), (0 + 0 * i, -5 - 7 * i, 0)) for i, m in enumerate(Mu)]; picture(os.path.join(os.environ.get('MOL_LOOK', WORK), 'flu_lods.jpg'), T, (49, 3, 75), at=(49, 3, 0), fov=40, size=(1600, 700), ss=2)
        q = ball(5); B = [Mesh(q.pos * AX.astype(F), q.idx, norm(q.pos / AX.astype(F)))]; V = []
        for row in A: k = int(row[7]); fine = row[2] > 0; L = (S if k else H); V.append(L[1 if fine else 2].moved(Rot.from_quat(row[3:7]).as_matrix(), row[:3]))
        for b in B: b.at = {'col': np.broadcast_to(lin('#5a1c38'), b.pos.shape).astype(F).copy(), 'ao': np.full(len(b.pos), .35, F), 'key': np.full(len(b.pos), .4, F)}
        picture(os.path.join(os.environ.get('MOL_LOOK', WORK), 'flu.jpg'), V + B, (0, 20, 170), fov=52, size=(900, 800), ss=2)
