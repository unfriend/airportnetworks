"""Inside the nucleus (sets/mol_nuc.js, data/mol_nuc.bin), round the thread of mol_fibre.py: DNA on its spools packed into dense masses with open channels between them, as sections of a cell show it
(masses some 100 to 300 nm thick; Ou and others, Science 2017: chains of 5 to 24 nm packed to different densities; Cremer and others 2015: masses and channels). Ours: where each lies.
The masses are one skin in three nested pieces, finer nearer to the gene; what lies in the skin, spool by spool at true size (the measured one of mol_fibre.py), is one small picture laid on from three sides.
And what lies over the opened nucleus: the cell's own body in layers. Lengths nm, the frame of mol_gene.py: the gene that is copied lies at 0."""
from mol_fibre import *
# the pieces: how far out, from where on (nearer than that the finer one stands), the grid, triangles
KIND = {'near': (640., 0., 13., 34000), 'mid': (1750., 580., 36., 44000), 'far': (4300., 1600., 90., 62000)}
UNITS = [10 ** (l + 9) for l in (-6.2, -6.4, -6.6, -6.8, -7., -7.25, -7.6)]
class Noise:
    """a soft field that repeats, its lumps about 2.5 sig wide"""
    def __init__(q, n, step, sig, seed): a = rng(seed).standard_normal((n,) * 3).astype(F); a = ndimage.gaussian_filter(a, sig / step, mode='wrap'); q.a, q.step = a / a.std(), step
    def __call__(q, P): return ndimage.map_coordinates(q.a, (P / q.step).T, order=1, mode='grid-wrap')
def hall(P):
    """> 0 where all is open: round the gene, and from there to where you stand, wide to the sides and high"""
    q = (P - np.array([30., 70., -20.])) / np.array([330., 300., 330.]); a = 1 - np.sqrt((q ** 2).sum(-1)); r = norm(seat(1.)); up = norm(np.array([0., 1., 0.]) - r * r[1]); si = np.cross(up, r); h = P @ r; v = P @ up; w = P @ si
    rad = np.sqrt((w / 1.15) ** 2 + (v / np.where(v > 0, 2.1, .80)) ** 2); b = np.where(h > 0, (120 + h * .80 - rad) / (330 + .30 * np.maximum(h, 0)), -9); return np.maximum(a, b)
def seated(P):
    """1 within a view unit (0.45 m) of a headset's seat at any width, 0 from 1.35 on: a lump of the noise can stand higher than the hall is deep (without this 0.40 m from the eye at the nearest, with it 0.54)"""
    s = np.array([0, 1.556, 2.933]); l = np.linalg.norm(s); h = P @ (s / l); return np.where(h > 0, np.clip((1.35 - np.linalg.norm(P - h[:, None] * (s / l), axis=1) / np.maximum(h / l, 1e-6)) / .35, 0, 1), 0)
def field(P, N):
    """> 0 in what is packed"""
    return .85 * N[0](P) + .36 * N[1](P) + .16 * N[2](P) - .52 - np.clip(hall(P) * 2.4, -.45, 9) - 9 * seated(P)
def mass(kind, N):
    """a piece of the skin"""
    half, inner, h, tris = KIND[kind]; n = int(2 * half / h) + 1; ax = (-half + h * np.arange(n)).astype(F); G = np.empty((n, n, n), F); yz = np.stack(np.meshgrid(ax, ax, indexing='ij'), -1).reshape(-1, 2)
    for i, x in enumerate(ax): G[i] = field(np.c_[np.full(len(yz), x), yz].astype(F), N).reshape(n, n)
    m = pieces(skinned(-G, np.full(3, -half, F), h), 60); c = np.linalg.norm(m.pos[m.idx].mean(1), axis=1); m = tidy(Mesh(m.pos, m.idx[(c < half - h) & (c > inner)], m.nrm)); say(kind, m.tris); w = lambda P: 1 / (np.linalg.norm(P, axis=1) + 220) * half; return fewer(m, tris, weight=w, err=1., w=.5)
def met(m, sc):
    """what of it an eye on the way sees at all, wherever it looks"""
    a = m.pos[m.idx]; ok = np.zeros(len(a), bool); fn = np.cross(a[:, 1] - a[:, 0], a[:, 2] - a[:, 0]); W = ((1 / 3,) * 3, (.8, .1, .1), (.1, .8, .1), (.1, .1, .8))
    for u in UNITS:
        x = np.clip((9 - np.log10(u) - 6.4) / 1.3, 0, 1); E = np.radians(55 - 27 * x * x * (3 - 2 * x)); page = np.array([0, np.sin(E), np.cos(E)]) * 3.6 * u     # (a page looks down on it from as high as that: wings/liver.js)
        for q in [seat(u) + np.array(o) * u for o in ((0, 0, 0), (-.5, .15, 0), (.5, .15, -.1), (0, .45, .1), (0, 0, -.5))] + [page]:
            for k in W: t = (a * np.array(k)[None, :, None]).sum(1) - q; d = np.linalg.norm(t, axis=1); f = (t * fn).sum(1) < 0; e = sc.e.run(np.broadcast_to(q.astype(F), t.shape).copy(), (t / d[:, None]).astype(F), query='DISTANCE'); ok |= f & (e > d * .996 - 2) & (d < 30 * u)
    e = np.concatenate([m.idx[ok]]); near = np.zeros(len(m.pos), bool); near[e.ravel()] = True; ok |= near[m.idx].all(1); r = Mesh(m.pos, m.idx[ok], m.nrm); r.at = dict(m.at); return tidy(r)
def sun(m, sc, reach, eps):
    """how much of the key light: free for so far, that way (it is dark in a closed room else)"""
    kt, kb = onb(KEY[None].astype(F)); s = np.zeros(len(m.pos), F); O = (m.pos + m.nrm * eps).astype(F)
    for h in hemi(24, 1): D = norm(KEY + (kt[0] * h[0] + kb[0] * h[1]) * .5).astype(F); d = sc.e.run(O, np.broadcast_to(D, O.shape).copy(), query='DISTANCE'); s += np.clip(np.where(d > 1e30, 1, d / reach), 0, 1)
    return s / 24
HUES = [lin(c) for c in ('#6a69bc', '#8b6cb6', '#b67c92', '#4d8f9a', '#b2947c')]
def tint(P, seed=21):
    """each chromosome's own ground has its own tone (they lie side by side, hardly mixed)"""
    r = rng(seed); C = r.random((60, 3)) * 7000 - 3500; k = r.integers(0, len(HUES), 60); C[0], k[0] = (100, 100, -300), 0; C[1], k[1] = (-1500, 100, -900), 1; C[2], k[2] = (1500, 300, -1200), 3; C[3], k[3] = (0, -1300, 200), 2; D, i = cKDTree(C).query(P * 1.0, k=2); a = smoothstep(0, 260, D[:, 1] - D[:, 0])[:, None] * .5 + .5; H = np.array(HUES); return H[k[i[:, 0]]] * a + H[k[i[:, 1]]] * (1 - a)

# ----------------------------------------------------- what lies open --
def strings(N, most=700):
    """the open stretches: threads of spools hanging loose from mass to mass, never where you stand or come through: [place, turn] of each spool, [place, turn, size] of each piece between two"""
    r = rng(12); B = np.zeros((0, 3)); Q, L = [], []; f = lambda P: field(np.atleast_2d(P).astype(F), N); G = (r.random((60000, 3)) * 2 - 1) * 1100; d = np.linalg.norm(G, axis=1); G = G[(d > 230) & (d < 1100)]; v = f(G); h = hall(G); G = G[(v > -.10) & (v < .06) & (h < .30) & (h > -.55)]; tried = 0
    for s in G:
        if len(Q) >= most or tried > 2500: break
        if len(B) and np.linalg.norm(B - s, axis=1).min() < 70: continue
        tried += 1; e = 12.; g = -norm(np.array([f(s + e * a)[0] - f(s - e * a)[0] for a in np.eye(3)])); dr = norm(g + .5 * r.standard_normal(3)); P = [s - g * 6]
        for k in range(44):
            for _ in range(12):
                t = norm(dr + .62 * r.standard_normal(3)); p = P[-1] + t * (16.5 + 7 * r.random()); near = np.array(P[:-1])
                if (len(near) and np.linalg.norm(near - p, axis=1).min() < 12.5) or (len(B) and np.linalg.norm(B - p, axis=1).min() < 13) or np.linalg.norm(p) < 170 or hall(p[None])[0] > .42: continue
                break
            else: break
            P.append(p); dr = norm(.8 * dr + .2 * t)
            if k > 9: g = np.array([f(p + 30 * a)[0] - f(p - 30 * a)[0] for a in np.eye(3)]); dr = norm(dr + .06 * min(k - 9, 9) * g / max(np.linalg.norm(g), 1e-6))      # (then it makes for the nearest mass)
            if k > 4 and f(p)[0] > .05: break
        if len(P) < 6 or f(P[-1])[0] < .02: continue
        P = np.array(P); D = norm(np.gradient(P, axis=0)); ax = norm(np.cross(D, r.standard_normal(3) + 0 * D)); ax = norm(ax + .5 * r.standard_normal(ax.shape)); ax = norm(ax - D * (ax * D).sum(1, keepdims=True)); B = np.r_[B, P]
        for i in range(len(P)): Q.append(np.r_[P[i], quat(np.stack([D[i], np.cross(ax[i], D[i]), ax[i]], 1))])
        for i in range(len(P) - 1): a = P[i] + D[i] * 4.6; b = P[i + 1] - D[i + 1] * 4.6; w = b - a; l = np.linalg.norm(w); L.append(np.r_[a, Rot.align_vectors([w / l], [[0, 0, 1]])[0].as_quat(), l / 14])
    say('hanging loose:', len(Q), 'spools'); o = np.argsort(np.linalg.norm(np.array(Q)[:, :3], axis=1)); oL = np.argsort(np.linalg.norm(np.array(L)[:, :3], axis=1)); return np.array(Q, F)[o], np.array(L, F)[oL]
def puck(n=9, R=((0, -2.5, .30), (3.9, -2.7, .30), (5.4, -1.35, 1.), (4.75, 0, .42), (5.4, 1.35, 1.), (3.9, 2.7, .30), (0, 2.5, .30))):
    """a spool from far off: a drum, its DNA two pale rounds, or one from farther still, its ends the proteins'"""
    P, C = [], []; h = len(R) - 2; a = 2 * np.pi * np.arange(n) / n; pr = lerp(lin(TONE['H2A']), lin(TONE['H3']), .5); I = []
    for q, z, w in R[1:-1]: P += [[q * np.cos(x), q * np.sin(x), z] for x in a]; C += [lerp(pr, lin(CREAM) * .8, max(0, w * 1.4 - .4))] * n
    P += [[0, 0, -2.5], [0, 0, 2.5]]; C += [pr, pr]
    for j in range(h - 1):
        for i in range(n): A, B_, c, d = j * n + i, j * n + (i + 1) % n, (j + 1) * n + i, (j + 1) * n + (i + 1) % n; I += [[A, B_, c], [B_, d, c]]
    for i in range(n): I += [[h * n, (i + 1) % n, i], [h * n + 1, (h - 1) * n + i, (h - 1) * n + (i + 1) % n]]
    m = Mesh(np.array(P, F), np.array(I), np.zeros((len(P), 3), F)); m.normals(); m.set(col=np.array(C, F)); return m
def cord():
    n = 3; a = 2 * np.pi * np.arange(n) / n; P = [[1.0 * np.cos(x), 1.0 * np.sin(x), z] for z in (0, 14) for x in a]; I = []
    for i in range(n): I += [[i, (i + 1) % n, n + i], [(i + 1) % n, n + (i + 1) % n, n + i]]
    m = Mesh(np.array(P, F), np.array(I), norm(np.array([[p[0], p[1], 0] for p in P], F))); m.set(col=np.broadcast_to(lin(CREAM) * .72, (6, 3)).astype(F).copy()); return m
# ------------------------------------------------- what lies in the skin --
TILE, SIDE = 180., 512
@numba.njit(cache=True)
def _lay(H, N, D, V, W, G, T, R, C, s):
    """the triangles T of one spool, turned and set in many places, seen from straight above, the picture going on over its edges; H height, N slope, D whose it is"""
    n = H.shape[0]
    for c in range(len(C)):
        v = V @ R[c].T + C[c]; w = W @ R[c].T
        for t in range(len(T)):
            a, b, d = T[t]; ax, ay, bx, by, dx, dy = v[a, 0] * s, v[a, 1] * s, v[b, 0] * s, v[b, 1] * s, v[d, 0] * s, v[d, 1] * s; q = (bx - ax) * (dy - ay) - (by - ay) * (dx - ax)
            if q <= 1e-9: continue
            for y in range(int(np.ceil(min(ay, by, dy) - .5)), int(np.floor(max(ay, by, dy) - .5)) + 1):
                for x in range(int(np.ceil(min(ax, bx, dx) - .5)), int(np.floor(max(ax, bx, dx) - .5)) + 1):
                    px, py = x + .5, y + .5; u = ((bx - px) * (dy - py) - (by - py) * (dx - px)) / q; z = ((dx - px) * (ay - py) - (dy - py) * (ax - px)) / q; e = 1 - u - z
                    if u < 0 or z < 0 or e < 0: continue
                    h = u * v[a, 2] + z * v[b, 2] + e * v[d, 2]; i, j = y % n, x % n
                    if h > H[i, j]:
                        H[i, j] = h; D[i, j] = u * G[a] + z * G[b] + e * G[d]
                        for k in range(3): N[i, j, k] = u * w[a, k] + z * w[b, k] + e * w[d, k]
def tile(NU, path=None):
    """the small picture: spools lying close, seen from above: slope x, slope y, how open, DNA (1) or protein (0)"""
    st, Ls, _, _, M, c = around(NU); F0, F1 = Ls; ks = sorted(n for n in F0 if -n in F1); fr = [pair_frame(F0[n][0][0], F1[-n][0][0]) for n in ks]; x = np.linspace(0, len(fr) - 1.001, 98); th = rope([mix_frame(fr, v) for v in x], 9, fat=.96); hi = lin(CREAM).sum(); lo = (lin(GROOVE) * .9).sum(); g = .45 + .55 * np.clip((th.at['col'].sum(1) - lo) / (hi - lo), 0, 1); B = balls8(st, M, c, 2); m = join([th, *B]); G = np.r_[g, np.concatenate([np.full(len(b.pos), .02 + .09 * (i % 4) / 3) for i, b in enumerate(B)])]
    r = rng(31); P = []; most = 900
    while len(P) < most:
        q = r.random((3000, 3)) * [TILE, TILE, 26]; best = None
        for p in q[:400]:
            if not P: best = p; break
            d = np.array(P) - p; d[:, :2] -= TILE * np.round(d[:, :2] / TILE); d[:, 2] *= 1.25; e = (d ** 2).sum(1).min()
            if e > 8.6 ** 2: best = p; break
        if best is None: break
        P.append(best)
    P = np.array(P); say('in the small picture', len(P), 'spools'); R = Rot.random(len(P), random_state=5).as_matrix(); H = np.full((SIDE, SIDE), -20.); N = np.zeros((SIDE, SIDE, 3)); N[..., 2] = 1; D = np.zeros((SIDE, SIDE)); _lay(H, N, D, m.pos.astype(float), m.nrm.astype(float), G.astype(float), m.idx.astype(np.int64), R, P, SIDE / TILE)
    N = N / np.maximum(np.linalg.norm(N, axis=2, keepdims=True), 1e-6); H = np.maximum(H, -6); ao = 1.
    for s, k in ((3, 1.6), (8, 3.4), (18, 7.)): ao = ao * np.clip(1 - np.maximum(ndimage.gaussian_filter(H, s, mode='wrap') - H, 0) / k * .55, .12, 1)
    ao = np.clip(.20 + .92 * ao, 0, 1); T = np.stack([N[..., 0] * .5 + .5, N[..., 1] * .5 + .5, ao, D], 2); T = (np.clip(T, 0, 1) * 255).round().astype(np.uint8)
    if path:
        from PIL import Image
        nl = np.clip(N @ norm(np.array([-.6, .5, .6])), 0, 1)[..., None]; c = lerp(lin('#7f78b8') * np.ones(3), lin(CREAM), D[..., None] * .8); im = c * ao[..., None] * (.25 + 1.6 * nl); Image.fromarray((np.clip(im, 0, 1) ** .4545 * 255).astype(np.uint8)).resize((900, 900), Image.LANCZOS).save(path)
    return T
# ------------------------------------------------ what lies over the open nucleus: the cell's own body, further and further off --
def mito(long=680, bend=90, r0=340, seed=1, n=1500):
    """a power station from outside, micrometres / 1000: 2 long, .7 thick, a little bent, its skin uneven"""
    def f(P):
        x, y, z = P.T; y = y - bend * (x / 700) ** 2; z = z - 1.5 * bend * np.sin(x * .0021 + seed); t = np.clip(x, -long, long); w = 1 + .05 * np.sin(x * .013 + seed) + .10 * np.sin(x * .0037 + 2 * seed) * np.cos(np.arctan2(z, y) * 2 + x * .004); return (np.sqrt((x - t) ** 2 + y * y + z * z) - r0 * w + 7 * np.sin(x * .075 + 1.4 * np.sin(np.arctan2(z, y) * 1.5 + x * .003))).astype(F)
    e = long + r0 + 130; b = abs(bend) * max(1.5, (e / 700) ** 2) + 1.25 * r0 + 60; return solid(f, (-e, -b, -b), (e, b, b), 42, n, least=0)
def sacs(nu, nv, seed=2, many=6):
    """a stack of flat sacs, their two skins and the narrow room between"""
    ms = []; r = rng(seed)
    for k in (range(6) if many == 6 else (0, 1.7, 3.3, 5)):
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
    for k, n in (('sacs', 52), ('mito', 420)):
        while len(out[k]) < n:
            d = norm(r.standard_normal(3) * [1, .8, 1]); D = 5600 + 20000 * r.random() ** (1.15 if len(out[k]) < n / 4 else .8); p = d * D
            if d[1] < .10 - .25 * r.random() * (D > 12000) or (d @ np.array([0, .2, .98]) > .93) or any(np.linalg.norm(p - q) < 1250 + 800 * (k == 'sacs') for q in T): continue
            T.append(p); R = Rot.random(random_state=int(r.integers(1 << 30))).as_matrix(); out[k].append(np.r_[p, quat(R)])
    return {k: np.array(sorted(v, key=lambda q: np.linalg.norm(q[:3])), F) for k, v in out.items()}
if __name__ == '__main__':
    args = sys.argv[1:]; LOOK = os.environ.get('MOL_LOOK', WORK); T = tile(nucleotide(), os.path.join(LOOK, 'n_tile.jpg') if 'look' in args else None); say('tile')
    N = [Noise(90, 48., 105., 1), Noise(120, 20., 42., 2), Noise(120, 9., 17., 3)]; m = {k: mass(k, N) for k in KIND}; sc = Scene(list(m.values()))
    for k in m:
        q = met(m[k], sc); bake(q, sc, (0, 1, 0), rays=110, reach={'near': 240, 'mid': 420, 'far': 1100}[k], eps={'near': 3, 'mid': 8, 'far': 22}[k], key_rays=1); q.at['key'] = sun(q, sc, {'near': 520, 'mid': 900, 'far': 2200}[k], {'near': 3, 'mid': 8, 'far': 22}[k]); even(q, 'ao'); even(q, 'key'); ao = np.clip(q.at['ao'] * 1.35, 0, 1); q.set(col=tint(q.pos)); q.at = {'col': (q.at['col'] * (.72 + .5 * ao)[:, None]).astype(F), 'ao': ao.astype(F), 'key': (.12 + .88 * q.at['key']).astype(F), 'thin': np.zeros(len(q.pos), F), 'rough': np.full(len(q.pos), .7, F)}; m[k] = q; say(k, 'seen', q.tris)
    if 'look' in args:
        for l in (-6.4, -6.8, -7.3): u = 10 ** (l + 9); e = seat(u); picture(os.path.join(LOOK, f'n{l}.jpg'), list(m.values()), e, at=e - np.array([0, .35, 1]), fov=62, size=(960, 600), back=(.010, .016, .036), haze=(3.2 * u, 13 * u))
    S = sky(); mi = mito(); b = sacs(14, 3, 2, 4); mi2 = mito(1350, 50, 270, 2.2, 1500); hang, cords = strings(N); pu, co = puck(), cord(); p2 = puck(7, ((0, -2.5, .3), (4.5, -2.7, .55), (5.4, 0, .8), (4.5, 2.7, .55), (0, 2.5, .3)))
    for q in (pu, co, p2): q.at = {'col': q.at['col'], 'ao': np.full(len(q.pos), .8, F), 'key': np.ones(len(q.pos), F), 'thin': np.zeros(len(q.pos), F), 'rough': np.full(len(q.pos), .6, F)}
    for q in (mi, mi2, b): bake(q, Scene([q]), (0, 1, 0), rays=64, reach=420, eps=6, key_rays=1); even(q, 'ao'); q.at['ao'] = np.clip(q.at['ao'] * 1.2, 0, 1).astype(F); q.at['key'] = (.3 + .7 * smoothstep(.2, .8, q.at['ao'])).astype(F); q.at['thin'] = np.zeros(len(q.pos), F); q.at['rough'] = np.full(len(q.pos), .6, F)
    for q, c in ((mi, '#cf8350'), (mi2, '#d08a5a'), (b, '#9184cf')): q.at['col'] = np.broadcast_to(lin(c), q.pos.shape).astype(F).copy()
    P = np.concatenate([m['near'].pos, m['mid'].pos]); film(data_file(__file__, 'mol_nuc'), meshes={'mass': [m['near']], 'mid': [m['mid']], 'far': [m['far']], 'mito': [fewer(mi, 280, err=30), fewer(mi, 90, err=90)], 'mito2': [fewer(mi2, 330, err=30)], 'sacs': [b], 'puck': [pu, p2], 'cord': [co]}, arrays={'pucks': hang, 'cords': cords, 'tile': T.reshape(-1), 'mito': S['mito'], 'sacs': S['sacs']}, meta={'tight': named(P, 300, (4, 30), (-6, 22)), 'open': [40., 130., -40.], 'side': SIDE, 'width': TILE}); say('done')
