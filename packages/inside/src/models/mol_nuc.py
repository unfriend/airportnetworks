"""Inside the nucleus (sets/mol_nuc.js, data/mol_nuc.bin), round the thread of mol_fibre.py: DNA on its spools packed into dense masses with open channels between them, as sections of a cell show it
(masses some 100 to 300 nm thick, more at the envelope; Ou and others, Science 2017: chains of 5 to 24 nm packed to different densities; Cremer and others 2015: masses and channels). Ours: where each lies.
Three crowds of balls, one inside the other: near, each ball a spool (11 nm); then some ten, some two hundred of them. Only what an eye on the way can see is kept. Behind it the envelope from within, with its pores (120 nm wide,
eight-fold). Lengths nm, the frame of mol_gene.py: the gene that is copied lies at 0."""
from mol_gene import *
WALL = 3500.; TO = norm(np.array([.72, .20, -.66])); MID = -TO * (WALL - 1500.)      # (the envelope: a ball this large; the gene 1.5 micrometres from it)
# three crowds, one inside the other: a ball for each spool; for some ten; for some two hundred. [how far out, the grid, a ball, from where on they are drawn (nearer than that only while the finer ones do not stand)]
KIND = {'near': (500., 11., 5.6, 0.), 'mid': (1450., 26., 13., 440.), 'far': (4300., 62., 33., 1330.)}
UNITS = {'near': [10 ** (l + 9) for l in (-6.75, -7., -7.3, -7.7)], 'mid': [10 ** (l + 9) for l in (-6.3, -6.55, -6.8, -7.1, -7.5)], 'far': [10 ** (l + 9) for l in (-5.95, -6.15, -6.4, -6.7, -7.)]}
class Noise:
    """a soft field that repeats, its lumps about 2.5 sig wide"""
    def __init__(q, n, step, sig, seed): a = rng(seed).standard_normal((n,) * 3).astype(F); a = ndimage.gaussian_filter(a, sig / step, mode='wrap'); q.a, q.step = a / a.std(), step
    def __call__(q, P): return ndimage.map_coordinates(q.a, (P / q.step).T, order=1, mode='grid-wrap')
def field(P, N):
    """> 0 in what is packed; how deep"""
    w = WALL - np.linalg.norm(P - MID, axis=1); f = .85 * N[0](P) + .36 * N[1](P) + .20 * N[2](P) - .22 - np.clip(hall(P) * 2.4, -.35, 9) + .9 * smoothstep(380, 60, w); f[w < 40] = -9; return f
@numba.njit(cache=True)
def _sift(P, least, lo, n, most):
    """of the points in their order those that stand clear of all taken before them"""
    head = -np.ones((n, n, n), np.int32); nxt = -np.ones(len(P), np.int32); keep = np.zeros(len(P), np.bool_); c = 0
    for i in range(len(P)):
        a = min(n - 1, max(0, int((P[i, 0] - lo) / least))); b = min(n - 1, max(0, int((P[i, 1] - lo) / least))); d = min(n - 1, max(0, int((P[i, 2] - lo) / least))); ok = True
        for x in range(max(0, a - 1), min(n, a + 2)):
            for y in range(max(0, b - 1), min(n, b + 2)):
                for z in range(max(0, d - 1), min(n, d + 2)):
                    j = head[x, y, z]
                    while j >= 0 and ok:
                        if (P[i, 0] - P[j, 0]) ** 2 + (P[i, 1] - P[j, 1]) ** 2 + (P[i, 2] - P[j, 2]) ** 2 < least * least: ok = False
                        j = nxt[j]
        if ok: keep[i] = True; nxt[i] = head[a, b, d]; head[a, b, d] = i; c += 1
        if c >= most: break
    return keep
def hall(P):
    """> 0 where all is open: round the gene, and from there to where you stand"""
    s = np.array([330., 300., 330.]); q = (P - np.array([30., 70., -20.])) / s; a = 1 - np.sqrt((q ** 2).sum(-1)); r = norm(seat(1.)); h = P @ r; rad = np.sqrt(np.maximum((P ** 2).sum(-1) - h * h, 0)); b = np.where(h > 0, (90 + h * .62 - rad) / 330, -9); return np.maximum(a, b)
def masses(kind, N):
    """the balls of a crowd: (place, radius, how deep inside, 1 where only while the finer ones do not stand)"""
    half, h, ball, inner = KIND[kind]; n = int(2 * half / h); ax = (-half + h * (np.arange(n) + .5)).astype(F); G = np.stack(np.meshgrid(ax, ax, ax, indexing='ij'), -1).reshape(-1, 3); l = np.linalg.norm(G, axis=1); G = G[(l < half) & (G @ norm(seat(1.)) < half * .62)]; f = np.concatenate([field(g, N) for g in np.array_split(G, 1 + len(G) // 400000)]); k = (f > 0) & (f < .55); r = rng(5); P = G[k] + ((r.random((int(k.sum()), 3)) - .5) * h).astype(F); d = f[k]; o = np.argsort(d + .12 * r.random(len(d)), kind='stable'); P, d = P[o], d[o]
    k = _sift(P.astype(float), ball * 1.65, -half - h, int(2 * (half + h) / (ball * 1.65)) + 2, 400000); P, d = P[k], d[k]; say(kind, 'candidates', len(P)); return P, ball * (.84 + .32 * r.random(len(P))), d, np.linalg.norm(P, axis=1) < inner
def balls(P, R, sub=0):
    """so many balls as eight-sided bodies, for shade and for what is hidden"""
    v = np.array([[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], F); t = np.array([[0, 2, 4], [2, 1, 4], [1, 3, 4], [3, 0, 4], [2, 0, 5], [1, 2, 5], [3, 1, 5], [0, 3, 5]]); V = (P[:, None] + v[None] * (R * 1.12)[:, None, None]).reshape(-1, 3); T = (t[None] + 6 * np.arange(len(P))[:, None, None]).reshape(-1, 3); return Mesh(V, T, np.zeros_like(V))
def shown(P, R, sc, units, off):
    """which an eye on the way sees at all"""
    ok = np.zeros(len(P), bool); r = rng(3)
    for u in units:
        e = seat(u)
        for o in off:
            q = e + np.array(o) * u; D = P - q; l = np.linalg.norm(D, axis=1)
            for j in range(3):
                t = P + (r.standard_normal(P.shape) * .45 * R[:, None] if j else 0) - q; m = np.linalg.norm(t, axis=1); d = sc.e.run(np.broadcast_to(q.astype(F), P.shape).copy(), (t / m[:, None]).astype(F), query='DISTANCE'); ok |= (d > m - R * 1.25) & (t[:, 2] < .35 * m) & (m < 26 * u)
    return ok
def shade(P, R, sc, reach):
    """how open each ball lies and how much of the key light it gets"""
    n = 90; k = np.arange(n) + .5; z = 1 - 2 * k / n; a = 2.399963 * k; H = np.stack([np.cos(a) * np.sqrt(1 - z * z), np.sin(a) * np.sqrt(1 - z * z), z], 1).astype(F); ao = np.zeros(len(P), F); ks = np.zeros(len(P), F)
    for h in H: d = sc.e.run((P + h * R[:, None] * 1.25).astype(F), np.broadcast_to(h, P.shape).astype(F).copy(), query='DISTANCE'); ao += np.clip(np.where(d > 1e30, 1, d / reach), 0, 1) ** .7
    kt, kb = onb(KEY[None].astype(F))
    for h in hemi(16, 1): D = norm(KEY + (kt[0] * h[0] + kb[0] * h[1]) * .5); ks += sc.e.run((P + D * R[:, None] * 1.25).astype(F), np.broadcast_to(D, P.shape).astype(F).copy(), query='DISTANCE') > 1e30
    return np.clip(ao / n * 1.7, 0, 1), ks / 16
HUES = [lin(c) for c in ('#5b5aa8', '#7a62ac', '#a0708f', '#3f7f8c')]
def tint(P, d, seed=21):
    """each chromosome's own ground has its own tone (they lie side by side, hardly mixed); what is packed is deeper, what lies at the rim lighter"""
    r = rng(seed); C = r.random((60, 3)) * 7000 - 3500; k = r.integers(0, 4, 60); D, i = cKDTree(C).query(P * 1.0, k=2); a = smoothstep(0, 260, D[:, 1] - D[:, 0])[:, None] * .5 + .5; H = np.array(HUES); c = H[k[i[:, 0]]] * a + H[k[i[:, 1]]] * (1 - a); w = np.clip(1 - d / .5, 0, 1)[:, None]; c = c * (.62 + .55 * w) + lin('#c9a9a0') * .12 * w; return c * (.86 + .28 * r.random(len(P)))[:, None]
def wall():
    """the envelope from within: a soft skin with holes where the pores are; the pores' places"""
    r = rng(8); n = 520; k = np.arange(n) + .5; z = 1 - 2 * k / n; a = 2.399963 * k; Q = norm(np.stack([np.cos(a) * np.sqrt(1 - z * z), np.sin(a) * np.sqrt(1 - z * z), z], 1) + r.standard_normal((n, 3)) * .03); return MID + Q * WALL, Q
def pore():
    """a pore from within: a ring of eight, a smaller one within it, the wall's lip round them"""
    def f(P):
        x, y, z = P.T; rho = np.hypot(x, y); a = np.arctan2(y, x); c = np.cos(8 * a); lip = np.hypot(rho - 62, z + 6) - 13; ring = np.sqrt((rho - 47) ** 2 * (1 - .15 * c) + (z - 7) ** 2) - 9.5 - 3.4 * c; inn = np.hypot(rho - 27, z - 3) - 6 - 1.2 * c; k = 6.; return (-np.log(np.exp(-lip / k) + np.exp(-ring / k) + np.exp(-inn / k)) * k).astype(F)
    return solid(f, (-92, -92, -30), (92, 92, 34), 3.2, 900, least=0)
# ------------------------------------------------ what lies over the open nucleus: the cell's own body, further and further off --
def mito():
    """a power station from outside, micrometres / 1000: 2 long, .7 thick, a little bent, its skin uneven"""
    def f(P):
        x, y, z = P.T; y = y - 90 * (x / 700) ** 2; t = np.clip(x, -680, 680); w = 1 + .05 * np.sin(x * .013 + 1) * np.cos(np.arctan2(z, y) * 2 + x * .004); return (np.sqrt((x - t) ** 2 + y * y + z * z) - 340 * w + 7 * np.sin(x * .075 + 1.4 * np.sin(np.arctan2(z, y) * 1.5 + x * .003))).astype(F)
    return solid(f, (-1120, -460, -420), (1120, 520, 420), 42, 1500, least=0)
def sacs(nu, nv, seed=2):
    """a stack of flat sacs, their two skins and the narrow room between"""
    ms = []; r = rng(seed)
    for k in range(6):
        P, I = [], []; a0, b0, ph = 1250 * (1 - .1 * abs(k - 2.5) * r.random()), 780 * (1 - .12 * abs(k - 2.5) * r.random()), r.random(3) * 6.28
        for s in (1, -1):
            o = len(P)
            for j in range(nv + 1):
                for i in range(nu + 1):
                    q, a = (j / nv) ** .55, 2 * np.pi * i / nu; e = 1 + .13 * np.sin(3 * a + ph[0]) + .07 * np.sin(5 * a + ph[1]); u, v = a0 * e * q * np.cos(a), b0 * e * q * np.sin(a); z = (k - 2.5) * 150 + 120 * np.sin(u * .0016 + .4 + .1 * k) + 60 * np.cos(v * .003 + .15 * k); P.append([u, v, z + s * 34 * max(0, 1 - q ** 5) ** .5])
            for j in range(nv):
                for i in range(nu): a, b = o + j * (nu + 1) + i, o + j * (nu + 1) + i + 1; c, d = a + nu + 1, b + nu + 1; I += [[a, c, b], [b, c, d]] if s > 0 else [[a, b, c], [b, d, c]]
        m = Mesh(np.array(P, F), np.array(I), np.zeros((len(P), 3), F)); m.normals(); ms.append(m)
    return join(ms)
def sky():
    """where they hang: over and round the opened nucleus, in layers, 6 to 24 micrometres off"""
    r = rng(17); out = {'mito': [], 'sacs': []}; T = []
    for k, n in (('sacs', 26), ('mito', 78)):
        while len(out[k]) < n:
            d = norm(r.standard_normal(3) * [1, .8, 1]); D = 6200 + 17000 * r.random() ** 1.2; p = d * D
            if d[1] < .10 - .25 * r.random() * (D > 12000) or (d @ np.array([0, .2, .98]) > .93) or any(np.linalg.norm(p - q) < 1450 + 700 * (k == 'sacs') for q in T): continue
            T.append(p); R = Rot.random(random_state=int(r.integers(1 << 30))).as_matrix(); out[k].append(np.r_[p, quat(R)])
    B = []; rr = rng(18)
    for _ in range(1500):
        c = rr.random() < .82; p = T[rr.integers(len(T))] + rr.standard_normal(3) * 1500 if c else norm(rr.standard_normal(3)) * (6000 + 14000 * rr.random())
        if p[1] < 500 or np.linalg.norm(p) < 5200: continue
        B.append([*p, 55 + 45 * rr.random() if c else 150 + 170 * rr.random() ** 2, 0 if c else 1 + (rr.random() < .4)])
    return {k: np.array(v, F) for k, v in out.items()}, np.array(B, F)
if __name__ == '__main__':
    args = sys.argv[1:]; A = {}
    N = [Noise(90, 48., 105., 1), Noise(120, 20., 42., 2), Noise(120, 9., 17., 3)]; T = {k: masses(k, N) for k in KIND}
    for kind, sets in (('near', 'near mid far'), ('mid', 'mid far'), ('far', 'far')):
        P, R, d, inn = T[kind]; B = join([balls(T[k][0][(~T[k][3]) | (k == kind)], T[k][1][(~T[k][3]) | (k == kind)]) for k in sets.split()]); sc = Scene([B]); v = shown(P, R, sc, UNITS[kind], ((0, 0, 0), (-.45, .1, 0), (.45, .1, -.1), (0, .3, .1))); P, R, d, inn = P[v], R[v], d[v], inn[v]; ao, ks = shade(P, R, sc, {'near': 260, 'mid': 420, 'far': 1300}[kind]); col = tint(P, d); say(kind, 'seen', len(P), 'only while', int(inn.sum()))
        A[kind] = np.c_[P, R].astype(F); A[kind + 'C'] = np.c_[np.sqrt(np.clip(col, 0, 1)) * 255, np.clip(ao * (.38 + .62 * ks), 0, 1) * 255].round().astype(np.uint8); A[kind + 'K'] = (255 * inn).astype(np.uint8)
    W, Q = wall(); g = pore(); near = np.linalg.norm(W - np.array([0, 0, -700]), axis=1); o = np.argsort(near); o = o[(near[o] < 3100) & (W[o, 2] < 900)]; W, Q = W[o], Q[o]; say('pores', len(W))
    # (the envelope itself, a ball seen from within: its light and dark by a slow wave)
    e = ball(4); n = e.pos.astype(float); k = .62 + .2 * np.sin(n[:, 0] * 9 + 2 * np.sin(n[:, 1] * 7)) * np.sin(n[:, 2] * 8); e = Mesh(MID + n * (WALL + 16), e.idx[:, ::-1], -n); e.set(col=lin('#51468a') * k[:, None]); e.at = {'col': e.at['col'].astype(F), 'ao': np.full(len(n), .7, F), 'key': np.full(len(n), .6, F), 'thin': np.zeros(len(n), F), 'rough': np.full(len(n), .6, F)}
    S, B = sky(); m = mito(); a, b = sacs(18, 5), sacs(11, 3)
    for q in (g, m, a, b): bake(q, Scene([q]), (0, 1, 0), rays=64, reach=60 if q is g else 420, eps=1. if q is g else 6, key_rays=1); even(q, 'ao'); q.at['ao'] = np.clip(q.at['ao'] * 1.2, 0, 1).astype(F); q.at['key'] = (.3 + .7 * smoothstep(.2, .8, q.at['ao'])).astype(F); q.at['thin'] = np.zeros(len(q.pos), F); q.at['rough'] = np.full(len(q.pos), .6, F)
    for q, c in ((g, '#b9a6e6'), (m, '#d98a4e'), (a, '#7f86b8'), (b, '#7f86b8')): q.at['col'] = np.broadcast_to(lin(c), q.pos.shape).astype(F).copy()
    turn = [Rot.align_vectors([-q], [[0, 0, 1]])[0].as_quat() for q in Q]; A['pores'] = np.c_[W, np.array(turn)].astype(F); A['mito'] = S['mito']; A['sacs'] = S['sacs']; A['bits'] = B
    film(data_file(__file__, 'mol_nuc'), meshes={'wall': [e], 'pore': [fewer(g, 700, err=1), fewer(g, 240, err=2)], 'mito': [m, fewer(m, 400, err=30)], 'sacs': [a, b]}, arrays=A, meta={'wall': [*MID.tolist(), WALL], 'tight': named(A['mid'][:, :3], 300, (4, 30), (-6, 22)), 'open': [40., 130., -40.], 'pore': named(W, 500, (-12, 40), (-20, 40))}); say('done')
