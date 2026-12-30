"""NOT USED ANY MORE (30 December 2026): data/mol_nuc.bin is written by lv_cut.py now (the nucleus as a cut face, lv_nuc.py; notes/lv_cut.md). Do not run it. What it was:
Inside the nucleus (sets/mol_nuc.js, data/mol_nuc.bin), round the thread of mol_fibre.py: DNA on its spools packed into dense masses with open channels between them, as sections of a cell show it
(masses some 100 to 300 nm thick; Ou and others, Science 2017: chains of 5 to 24 nm packed to different densities; Cremer and others 2015: masses and channels). Ours: where each lies.
The masses are one skin in three nested pieces, finer nearer to the gene; what lies in the skin, spool by spool at true size (the measured one of mol_fibre.py), is one small picture laid on from three sides.
And the nucleus's own skin, a ball with a window in it that you come in by, and what hangs over it in the dark: a few power stations cut open, threads of the skeleton. Lengths nm, the frame of mol_gene.py: the gene that is copied lies at 0."""
from mol_fibre import *
from scipy import sparse
from scipy.sparse import csgraph
# the pieces: how far out, from where on (nearer than that the finer one stands), the grid, triangles
KIND = {'near': (640., 0., 13., 34000), 'mid': (1750., 580., 30., 94000), 'far': (4300., 1600., 58., 102000), 'all': (4300., 0., 60., 100000)}      # (all: the whole of it as it is seen from far off, without its smallest lumps)
UNITS = [10 ** (l + 9) for l in (-5.35, -5.6, -5.85, -6.05, -6.2, -6.3, -6.4, -6.6, -6.8, -7., -7.25, -7.6)]
# the nucleus: a ball of 8 micrometres (as in packages/dive3, whose cell has its hollow), its middle from the gene, which lies .9 micrometres under its skin; WIN: where in that skin the window is that you come in by, OPEN: how wide
R0, BALL, WIN, OPEN = 4000., np.array([-1900., -2400., 0.]), norm(np.array([.380, .899, .219])), np.radians(31)
class Noise:
    """a soft field that repeats, its lumps about 2.5 sig wide"""
    def __init__(q, n, step, sig, seed): a = rng(seed).standard_normal((n,) * 3).astype(F); a = ndimage.gaussian_filter(a, sig / step, mode='wrap'); q.a, q.step = a / a.std(), step
    def __call__(q, P): return ndimage.map_coordinates(q.a, (P / q.step).T, order=1, mode='grid-wrap')
def hall(P):
    """> 0 where all is open: round the gene, and from there to where you stand, wide to the sides and high"""
    q = (P - np.array([30., 70., -20.])) / np.array([330., 300., 330.]); a = 1 - np.sqrt((q ** 2).sum(-1)); r = norm(seat(1.)); up = norm(np.array([0., 1., 0.]) - r * r[1]); si = np.cross(up, r); h = P @ r; v = P @ up; w = P @ si
    rad = np.sqrt((w / 1.15) ** 2 + (v / np.where(v > 0, 2.1, .80)) ** 2); b = np.where(h > 0, (120 + h * .80 - rad) / (330 + .30 * np.maximum(h, 0)), -9)
    t = -h - 120; x = w - 130 * np.sin(np.maximum(t, 0) / 300); y = v - 60 * np.sin(np.maximum(t, 0) / 210 + .6); c = np.where(t > 0, np.minimum((205 + .10 * t - np.sqrt(x * x + y * y)) / 210, (1500 - t) / 210), -9)     # (and behind the gene the passage goes on, winding: the gap the eye goes to)
    return np.maximum(np.maximum(a, b), c)
def seated(P):
    """1 within 1.35 view units (0.6 m) of a headset's seat at any width, 0 from 1.75 on: a lump of the noise can stand higher than the hall is deep"""
    s = np.array([0, 1.556, 2.933]); l = np.linalg.norm(s); h = P @ (s / l); return np.where(h > 0, np.clip((1.75 - np.linalg.norm(P - h[:, None] * (s / l), axis=1) / np.maximum(h / l, 1e-6)) / .4, 0, 1), 0)
def field(P, N, plain=False):
    """> 0 in what is packed. All of it lies in the ball, a hand's breadth off its skin, and lies closest along that skin (as in life); under the window it lies lower and loose, so that one sees its rim stand over it (by hand: one lump is taken out, which stood beside the way like a fish's head, and one hole of two is closed, which looked at you like a skull)"""
    d = P - BALL; r = np.linalg.norm(d, axis=1); w = np.arccos(np.clip(d @ WIN / np.maximum(r, 1), -1, 1)); lies = np.clip((r - (R0 - 520)) / 300, 0, 1) * np.clip((w - OPEN) / .12, 0, 1)
    under = smoothstep(0, .13, OPEN - w); top = (.55 * under + .45 * (1 - np.clip((w - OPEN) / .12, 0, 1))) * np.clip((r - (R0 - 430)) / 260, 0, 2); fine = 1 + .45 * smoothstep(560, 900, np.linalg.norm(P, axis=1))
    return np.minimum(.85 * N[0](P) + .36 * fine * N[1](P) + (0 if plain else .16 * N[2](P)) - .52 + .9 * lies - 1.5 * top - np.clip(hall(P) * 2.4, -.45, 9) - 9 * seated(P) - 2.2 * np.clip((240 - np.linalg.norm(P - np.array([470., 360., 440.]), axis=1)) / 130, 0, 1) + 1.5 * np.clip((230 - np.linalg.norm(P - np.array([-615., 800., 380.]), axis=1)) / 120, 0, 1), (R0 - 85 - 60 * under - r) / 60)
def mass(kind, N):
    """a piece of the skin"""
    half, inner, h, tris = KIND[kind]; n = int(2 * half / h) + 1; ax = (-half + h * np.arange(n)).astype(F); G = np.empty((n, n, n), F); yz = np.stack(np.meshgrid(ax, ax, indexing='ij'), -1).reshape(-1, 2)
    for i, x in enumerate(ax): G[i] = field(np.c_[np.full(len(yz), x), yz].astype(F), N, kind == 'all').reshape(n, n)
    m = pieces(skinned(-G, np.full(3, -half, F), h), {'near': 900, 'mid': 700}.get(kind, 300)); c = np.linalg.norm(m.pos[m.idx].mean(1), axis=1); m = tidy(Mesh(m.pos, m.idx[(c < half - h) & (c > inner)], m.nrm)); say(kind, m.tris); w = lambda P: 1 / (np.linalg.norm(P, axis=1) + 220) * half; return fewer(m, tris, weight=w, err=1., w=.5)
def met(m, sc, units=UNITS):
    """what of it an eye on the way sees at all, wherever it looks"""
    a = m.pos[m.idx]; ok = np.zeros(len(a), bool); fn = np.cross(a[:, 1] - a[:, 0], a[:, 2] - a[:, 0]); W = ((1 / 3,) * 3, (.8, .1, .1), (.1, .8, .1), (.1, .1, .8))
    for u in units:
        x = np.clip((9 - np.log10(u) - 6.4) / 1.3, 0, 1); E = np.radians(55 - 27 * x * x * (3 - 2 * x)); page = np.array([0, np.sin(E), np.cos(E)]) * 3.6 * u     # (a page looks down on it from as high as that: wings/liver.js)
        for q in [seat(u) + np.array(o) * u for o in ((0, 0, 0), (-.5, .15, 0), (.5, .15, -.1), (0, .45, .1), (0, 0, -.5))] + [page]:
            for k in W: t = (a * np.array(k)[None, :, None]).sum(1) - q; d = np.linalg.norm(t, axis=1); f = (t * fn).sum(1) < 0; e = sc.e.run(np.broadcast_to(q.astype(F), t.shape).copy(), (t / d[:, None]).astype(F), query='DISTANCE'); ok |= f & (e > d * .996 - 2) & (d < 30 * u)
    e = np.concatenate([m.idx[ok]]); near = np.zeros(len(m.pos), bool); near[e.ravel()] = True; ok |= near[m.idx].all(1)
    near[:] = False; near[m.idx[ok].ravel()] = True; ok |= near[m.idx].any(1)      # (and a row more: between two of these places another edge stands against the dark)
    no = np.where(~ok)[0]; T = m.idx[no]; g = sparse.coo_matrix((np.ones(2 * len(T), np.int8), (np.r_[T[:, 0], T[:, 1]], np.r_[T[:, 1], T[:, 2]])), shape=(len(m.pos),) * 2); lab = csgraph.connected_components(g, directed=False)[1][T[:, 0]]; ok[no[np.bincount(lab)[lab] < 70]] = True      # (nor any small hole)
    r = Mesh(m.pos, m.idx[ok], m.nrm); r.at = dict(m.at); return tidy(r)
def sun(m, sc, reach, eps):
    """how much of the key light: free for so far, that way (it is dark in a closed room else)"""
    kt, kb = onb(KEY[None].astype(F)); s = np.zeros(len(m.pos), F); O = (m.pos + m.nrm * eps).astype(F)
    for h in hemi(24, 1): D = norm(KEY + (kt[0] * h[0] + kb[0] * h[1]) * .5).astype(F); d = sc.e.run(O, np.broadcast_to(D, O.shape).copy(), query='DISTANCE'); s += np.clip(np.where(d > 1e30, 1, d / reach), 0, 1)
    return s / 24
HUES = [lin(c) for c in ('#605fbe', '#8a55a8', '#b0566f', '#2f7f8b', '#b07c42')]
def lands(seed=21):
    """where each of the 46 chromosomes keeps to: spread evenly in the ball; the first is number 4's, which has the gene"""
    r = rng(seed); C = [np.array([90., 60., -260.])]
    while len(C) < 46:
        q = r.random((400, 3)) * 2 - 1; q = q[np.linalg.norm(q, axis=1) < .93] * R0 + BALL; C.append(q[np.argmax(np.linalg.norm(q[:, None] - np.array(C)[None], axis=2).min(1))] if len(C) % 3 else q[0] if np.linalg.norm(np.array(C) - q[0], axis=1).min() > 800 else q[np.argmax(np.linalg.norm(q[:, None] - np.array(C)[None], axis=2).min(1))])
    C = np.array(C); H = np.zeros(46, int); D = np.linalg.norm(C[:, None] - C[None], axis=2)      # (no two neighbours of one tone)
    for i in range(1, 46): n = np.argsort(D[i, :i])[:4]; w = np.array([sum(1 / D[i, j] for j in n if H[j] == h) + .0001 * ((H[:i] == h).sum()) for h in range(len(HUES))]); H[i] = np.argmin(w)
    return C, H
def tint(P):
    """each chromosome's own ground has its own tone (they lie side by side, hardly mixed), darker where two meet"""
    C, k = lands(); D, i = cKDTree(C).query(P * 1.0, k=2); a = smoothstep(0, 240, D[:, 1] - D[:, 0])[:, None]; H = np.array(HUES); return H[k[i[:, 0]]] * (.35 + .65 * a)
# ----------------------------------------------------- what lies open --
def strings(N, most=700):
    """the open stretches: threads of spools hanging loose from mass to mass, never where you stand or come through: [place, turn] of each spool, [place, turn, size] of each piece between two"""
    r = rng(12); B = np.zeros((0, 3)); Q, L = [], []; f = lambda P: field(np.atleast_2d(P).astype(F), N); IN = lambda P: np.linalg.norm(np.atleast_2d(P) - BALL, axis=1) < R0 - 170; G = (r.random((60000, 3)) * 2 - 1) * 1100; G = G[IN(G)]; d = np.linalg.norm(G, axis=1); G = G[(d > 230) & (d < 1100)]; v = f(G); h = hall(G); G = G[(v > -.10) & (v < .06) & (h < .30) & (h > -.55)]; tried = 0
    for s in G:
        if len(Q) >= most or tried > 2500: break
        if len(B) and np.linalg.norm(B - s, axis=1).min() < 70: continue
        tried += 1; e = 12.; g = -norm(np.array([f(s + e * a)[0] - f(s - e * a)[0] for a in np.eye(3)])); dr = norm(g + .5 * r.standard_normal(3)); P = [s - g * 6]
        for k in range(44):
            for _ in range(12):
                t = norm(dr + .62 * r.standard_normal(3)); p = P[-1] + t * (16.5 + 7 * r.random()); near = np.array(P[:-1])
                if (len(near) and np.linalg.norm(near - p, axis=1).min() < 12.5) or (len(B) and np.linalg.norm(B - p, axis=1).min() < 13) or np.linalg.norm(p) < 170 or hall(p[None])[0] > .42 or not IN(p)[0]: continue
                break
            else: break
            P.append(p); dr = norm(.8 * dr + .2 * t)
            if k > 9: g = np.array([f(p + 30 * a)[0] - f(p - 30 * a)[0] for a in np.eye(3)]); dr = norm(dr + .06 * min(k - 9, 9) * g / max(np.linalg.norm(g), 1e-6))      # (then it makes for the nearest mass)
            if k > 4 and f(p)[0] > .05: break
        if len(P) < 6 or f(P[-1])[0] < .02: continue
        P = np.array(P); D = norm(np.gradient(P, axis=0)); ax = norm(np.cross(D, r.standard_normal(3) + 0 * D)); ax = norm(ax + .5 * r.standard_normal(ax.shape)); ax = norm(ax - D * (ax * D).sum(1, keepdims=True)); B = np.r_[B, P]
        if any((~np.any([f(P + (30. + 45 * j) * norm(P - seat(10 ** (z + 9)))) > .02 for j in range(40)], axis=0)).sum() > 2 for z in (-6.5, -6.65, -6.8)): continue      # (none stands up against the dark overhead, like an aerial: behind each there is a mass)
        for i in range(len(P)): Q.append(np.r_[P[i], quat(np.stack([D[i], np.cross(ax[i], D[i]), ax[i]], 1))])
        for i in range(len(P) - 1): a = P[i] + D[i] * 4.6; b = P[i + 1] - D[i + 1] * 4.6; w = b - a; l = np.linalg.norm(w); L.append(np.r_[a, Rot.align_vectors([w / l], [[0, 0, 1]])[0].as_quat(), l / 14])
    n0 = len(Q); d0 = -norm(seat(1.))
    for A, Z_, up in ((np.array([-620., -40., -330.]), np.array([560., 60., -420.]), -150.), (np.array([-360., 330., -640.]), np.array([420., -330., -700.]), 60.)):      # (two hang across the passage behind the gene, from wall to wall)
        t = np.linspace(-.25, 1.25, 240); c = A + np.outer(t, Z_ - A) + np.outer(4 * t * (1 - t), [0, up, 0]) + 34 * np.stack([np.sin(t * 17 + 1), np.sin(t * 13 + 2), np.sin(t * 15)], 1); g = f(c); ok = (g < .02) & IN(c); mid = np.argmin(np.abs(t - .5)); a = b = mid
        while a > 0 and ok[a - 1]: a -= 1
        while b < len(t) - 1 and ok[b + 1]: b += 1
        c = c[a:b + 1]; s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(c, axis=0), axis=1))]; n = max(int(s[-1] / 17), 2); P = np.stack([np.interp(np.linspace(0, s[-1], n), s, c[:, q]) for q in range(3)], 1) + 5.5 * r.standard_normal((n, 3)); say('garland', n, 'spools', round(float(s[-1])), 'nm')
        D = norm(np.gradient(P, axis=0)); ax = norm(np.cross(D, r.standard_normal(P.shape)))
        for i in range(n): Q.append(np.r_[P[i], quat(np.stack([D[i], np.cross(ax[i], D[i]), ax[i]], 1))])
        for i in range(n - 1): a_ = P[i] + D[i] * 4.6; w_ = P[i + 1] - D[i + 1] * 4.6 - a_; l = np.linalg.norm(w_); L.append(np.r_[a_, Rot.align_vectors([w_ / l], [[0, 0, 1]])[0].as_quat(), l / 14])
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
def mito(long=650, bend=70, r0=330, seed=1, cut=True, h=15.):
    """a power station, 2 micrometres long, .7 thick, a little bent; cut open along its side: two skins, the inner one folded into shelves across it that leave a way past them, now on the one side, now on the other"""
    turn = np.array([0, .42, .907])
    def parts(P):
        x, y, z = P.T; Y = y - bend * (x / 700) ** 2; Z = z - 1.3 * bend * np.sin(x * .0021 + seed); t = np.clip(x, -long, long); B = np.sqrt((x - t) ** 2 + Y * Y + Z * Z) - r0 * (1 + .04 * np.sin(x * .011 + seed) + .05 * np.sin(x * .0037 + 2 * seed)); return x, Y, Z, B
    def f(P):
        x, Y, Z, B = parts(P); skin = np.abs(B + 20) - 20
        if not cut: return skin.astype(F)
        w = x + 34 * np.sin(Y * .011 + seed) + 26 * np.sin(Z * .009 + 2 * seed); k = np.floor(w / 128); q = np.abs(w - (k + .5) * 128) - 22; a = 2.4 * k + seed; q = np.maximum(q, Y * np.cos(a) + Z * np.sin(a) - r0 * .42)
        inner = np.minimum(np.abs(B + 82) - 17, np.maximum(q, B + 80)); C = np.minimum(Y * turn[1] + Z * turn[2] - 45, long + 95 - np.abs(x)); return np.maximum(np.minimum(skin, inner), C).astype(F)
    e = long + r0 + 90; b = abs(bend) * 1.9 + 1.12 * r0 + 60; m = solid(f, (-e, -b, -b), (e, b, b), h, 60000, least=200); B = parts(m.pos)[3]; m.set(col=np.where((B > -52)[:, None], lin('#c9743a'), lin('#efb27a')).astype(F)); return m
def tubes(seed=8, n=6):
    """threads of the skeleton, 25 nanometres thick, across the dark over the nucleus"""
    r = rng(seed); ms = []
    for k in range(n):
        a = -.9 + 1.9 * (k + .5 * r.random()) / n; mid = np.array([-9500 + 19000 * (k + r.random()) / n, 2900 + 4200 * r.random(), -3400 - 6500 * r.random()]); d = norm(np.array([np.cos(a) * (1 if k % 2 else -1), .25 + .5 * r.random(), np.sin(a) * .8])); u = norm(np.cross(d, r.standard_normal(3))); w = np.cross(d, u)
        t = np.linspace(-1, 1, 44); L = 11000; c = mid + np.outer(t * L, d) + np.outer(2600 * np.sin(1.9 * t + k), u) + np.outer(1500 * np.sin(2.6 * t + 2 * k), w); T = norm(np.gradient(c, axis=0)); U = norm(np.cross(T, w)); W = np.cross(T, U); g = 2 * np.pi * np.arange(5) / 5
        P = (c[:, None] + 13 * (np.cos(g)[None, :, None] * U[:, None] + np.sin(g)[None, :, None] * W[:, None])).reshape(-1, 3); N = (np.cos(g)[None, :, None] * U[:, None] + np.sin(g)[None, :, None] * W[:, None]).reshape(-1, 3); I = []
        for i in range(43):
            for q in range(5): A, B_, C_, D = i * 5 + q, i * 5 + (q + 1) % 5, i * 5 + 5 + q, i * 5 + 5 + (q + 1) % 5; I += [[A, C_, B_], [B_, C_, D]]
        m = Mesh(P.astype(F), np.array(I), N.astype(F)); v = np.cross(m.pos[m.idx[0, 1]] - m.pos[m.idx[0, 0]], m.pos[m.idx[0, 2]] - m.pos[m.idx[0, 0]]); m.idx = m.idx if v @ m.nrm[m.idx[0, 0]] > 0 else m.idx[:, ::-1]; ms.append(m)
    m = join(ms); m.set(col=np.broadcast_to(lin('#b99a94'), m.pos.shape).astype(F).copy()); return m
def sky():
    """where they hang, over and beyond the opened nucleus: five cut open for you, a dozen farther off, the rest shapes in the dark"""
    r = rng(17); u = 10 ** 2.9; Q = []; T = [np.array(p) * u for p in ((1.0, 3.5, -4.3), (5.3, 3.1, -5.0), (-3.6, 4.9, -5.2))]
    for k, p in enumerate(T):     # (the open side towards where you stand at -6.1)
        to = norm(seat(u) - p); x = norm(np.cross(to, norm(np.array([.25 * (-1) ** k, 1, .1 * k - .2])))); z = to; y = np.cross(z, x); a = np.arctan2(.42, .907); Q.append(np.r_[p, quat(np.stack([x, y * np.cos(a) - z * np.sin(a), z * np.cos(a) + y * np.sin(a)], 1) @ Rot.from_rotvec([0, 0, (.62, -.45, 1.15)[k]]).as_matrix() @ Rot.from_rotvec([0, (.5, -.65, .3)[k], 0]).as_matrix())])
    while len(T) < 27:
        d = norm(r.standard_normal(3) * [1.2, .55, 1]); D = (9500 + 3500 * r.random()) if len(T) < 9 else 13000 + 11000 * r.random(); p = d * D
        if d[1] < .22 or d[2] > .35 or min(np.linalg.norm(p - q) for q in T) < 3400: continue
        T.append(p); Q.append(np.r_[p, quat(Rot.random(random_state=int(r.integers(1 << 30))).as_matrix())])
    return np.array(Q, F)
# ------------------------------------------------ the nucleus's own skin, a ball with a window in it --
def shell():
    """its two membranes, 40 nm apart, in rings round the window's middle, so that the window can open by moving the rings within it to its rim (sets/mol_nuc.js); and the rim, where the one turns over into the other:
    each corner of that is a direction, and how far round the turn, in its length, from 10,000 on"""
    E1 = norm(np.cross(WIN, [0, 0, 1.])); E2 = np.cross(WIN, E1); n = 96; ms = []; g = 2 * np.pi * np.arange(n) / n; ring = np.outer(np.cos(g), E1) + np.outer(np.sin(g), E2); th = np.radians(np.r_[.6, np.arange(4, 180, 3.6)])
    for s, c in ((1, '#5b4bb0'), (-1, '#54479c')):
        d = np.cos(th)[:, None, None] * WIN + np.sin(th)[:, None, None] * ring[None]; P = (BALL + d * (R0 + 20 * s)).reshape(-1, 3); I = []
        for i in range(len(th) - 1):
            for q in range(n): a, b, e, f = i * n + q, i * n + (q + 1) % n, i * n + n + q, i * n + n + (q + 1) % n; I += [[a, e, b], [b, e, f]]
        I = np.array(I); v = np.cross(P[I[:, 1]] - P[I[:, 0]], P[I[:, 2]] - P[I[:, 0]]); I = I if (v[5000] @ d.reshape(-1, 3)[I[5000, 0]]) * s > 0 else I[:, ::-1]; m = Mesh(P.astype(F), I, (s * d.reshape(-1, 3)).astype(F)); m.set(col=np.broadcast_to(lin(c), m.pos.shape).astype(F).copy(), ao=np.full(len(P), 1. if s > 0 else .55, F), key=np.full(len(P), 1. if s > 0 else .35, F)); ms.append(m)
    K = 8; P = np.concatenate([ring * (10000 + 600 * k / K) for k in range(K + 1)]); I = []
    for i in range(K):
        for q in range(n): a, b, e, f = i * n + q, i * n + (q + 1) % n, i * n + n + q, i * n + n + (q + 1) % n; I += [[a, b, e], [b, f, e]]
    lip = Mesh(P.astype(F), np.array(I), norm(P).astype(F)); lip.set(col=np.broadcast_to(lin('#a08fe6'), P.shape).astype(F).copy(), ao=np.ones(len(P), F), key=np.ones(len(P), F))
    for m in ms + [lip]: m.at['thin'] = np.zeros(len(m.pos), F); m.at['rough'] = np.full(len(m.pos), .6, F)
    return ms, lip
def cutoff(m, inside):
    """what of a skin can be seen at all: above the cell's floor, and of the inner one round the window"""
    c = m.pos[m.idx]; k = c[:, :, 1].max(1) > -900
    if inside: k &= np.arccos(np.clip(norm(c.mean(1) - BALL) @ WIN, -1, 1)) < OPEN + .9
    r = Mesh(m.pos, m.idx[k], m.nrm); r.at = dict(m.at); return tidy(r)
def pore(n, prof):
    """a gate: eight knobs round a dark way through, 120 nm across, seen from outside"""
    P, C, I = [], [], []; a = 2 * np.pi * np.arange(n) / n; k8 = .5 + .5 * np.cos(8 * a) if n >= 24 else np.full(n, .5)
    for r, y, w, c in prof: P += [[(r + w * q) * np.cos(x), y + abs(w) * .9 * q, (r + w * q) * np.sin(x)] for x, q in zip(a, k8)]; C += [lin(c) * (.72 + .5 * q * (w != 0)) for q in k8]
    for j in range(len(prof) - 1):
        for i in range(n): A, B_, c, d = j * n + i, j * n + (i + 1) % n, (j + 1) * n + i, (j + 1) * n + (i + 1) % n; I += [[A, B_, c], [B_, d, c]]
    P.append([0, prof[0][1] - 3, 0]); C.append(lin('#0b0818')); I += [[len(P) - 1, (i + 1) % n, i] for i in range(n)]; m = Mesh(np.array(P, F), np.array(I), np.zeros((len(P), 3), F)); v = np.cross(m.pos[m.idx[0, 1]] - m.pos[m.idx[0, 0]], m.pos[m.idx[0, 2]] - m.pos[m.idx[0, 0]])
    fn = np.cross(m.pos[m.idx[:, 1]] - m.pos[m.idx[:, 0]], m.pos[m.idx[:, 2]] - m.pos[m.idx[:, 0]]); m.idx = np.where((fn[:, 1] < 0)[:, None], m.idx[:, ::-1], m.idx); m.normals(); m.nrm[(len(prof) - 1) * n:len(prof) * n] = [0, 1, 0]; m.at = {'col': np.array(C, F), 'ao': np.r_[np.repeat([.25, .7, 1., .9][:len(prof)] + [.9] * max(0, len(prof) - 4), n), .1].astype(F), 'key': np.r_[np.repeat([.1, .8, 1., 1.][:len(prof)] + [1.] * max(0, len(prof) - 4), n), .0].astype(F), 'thin': np.zeros(len(P), F), 'rough': np.full(len(P), .5, F)}; return m
def gates():
    """3,000 of them on the whole ball, one every .28 micrometres; those that can be seen, and apart from them those of the window, which go as its rim comes to them, the last of all first"""
    n = 3000; r = rng(6); i = np.arange(n) + .5; y = 1 - 2 * i / n; a = np.pi * (1 + 5 ** .5) * i; D = np.stack([np.sqrt(1 - y * y) * np.cos(a), y, np.sqrt(1 - y * y) * np.sin(a)], 1); D = norm(D + r.standard_normal(D.shape) * .016); P = BALL + D * (R0 + 20); D = D[P[:, 1] > -650]; P = BALL + D * (R0 + 20); t = np.arccos(np.clip(D @ WIN, -1, 1))
    def lay(k): return np.array([np.r_[BALL + D[j] * (R0 + 20), Rot.align_vectors([D[j]], [[0, 1, 0]])[0].as_quat()] for j in k], F)
    stay = np.where(t > OPEN + .028)[0]; stay = stay[np.argsort(np.linalg.norm(P[stay] - seat(620.), axis=1))]; lid = np.where(t <= OPEN + .028)[0]; lid = lid[np.argsort(-t[lid])]; return lay(stay), lay(lid), t[lid].astype(F)
def part(m, lo, hi=1e9): c = np.linalg.norm(m.pos[m.idx].mean(1), axis=1); return Mesh(m.pos, m.idx[(c >= lo) & (c < hi)], m.nrm)
def flat(q, ao=.8, key=1., rough=.6): q.at = {'col': q.at['col'], 'ao': np.full(len(q.pos), ao, F), 'key': np.full(len(q.pos), key, F), 'thin': np.zeros(len(q.pos), F), 'rough': np.full(len(q.pos), rough, F)}; return q
if __name__ == '__main__':
    args = sys.argv[1:]; LOOK = os.environ.get('MOL_LOOK', WORK); T = tile(nucleotide(), os.path.join(LOOK, 'n_tile.jpg') if 'look' in args else None); say('tile')
    N = [Noise(90, 48., 105., 1), Noise(120, 20., 42., 2), Noise(120, 9., 17., 3)]; m = {k: mass(k, N) for k in KIND}; skins, lip = shell(); a = np.arccos(np.clip(norm(skins[0].pos[skins[0].idx].mean(1) - BALL) @ WIN, -1, 1)); wall = Mesh(skins[0].pos, skins[0].idx[a > OPEN], skins[0].nrm); a, b, c = m['near'], m['mid'], m['far']
    round_ = {'near': [a, part(b, 690), c], 'mid': [part(a, 0, 530), b, part(c, 1830)], 'far': [a, part(b, 0, 1520), c], 'all': [m['all']]}      # (where two pieces lie one over the other, each takes only its own for what shades it)
    for k in m:
        dark = Scene(round_[k]); q = met(m[k], Scene(round_[k] + [wall]), [10 ** (l + 9) for l in (-5.2, -5.35, -5.5, -5.65, -5.8, -5.95)] if k == 'all' else UNITS); bake(q, dark, (0, 1, 0), rays=110, reach={'near': 240, 'mid': 420}.get(k, 1100), eps={'near': 3, 'mid': 7}.get(k, 14), key_rays=1); q.at['key'] = sun(q, dark, {'near': 520, 'mid': 900}.get(k, 2200), {'near': 3, 'mid': 7}.get(k, 14)); even(q, 'ao'); even(q, 'key'); ao = np.clip(q.at['ao'] * 1.35, 0, 1); q.set(col=tint(q.pos)); q.at = {'col': (q.at['col'] * (.72 + .5 * ao)[:, None]).astype(F), 'ao': ao.astype(F), 'key': (.12 + .88 * q.at['key']).astype(F), 'thin': np.zeros(len(q.pos), F), 'rough': np.full(len(q.pos), .7, F)}; m[k] = q; say(k, 'seen', q.tris)
    P = np.concatenate([m['near'].pos, m['mid'].pos]); own = np.argmin(np.linalg.norm(P[:, None] - np.array([[-230., -120., -330.]])[None], axis=2)[:, 0])
    skins = [cutoff(q, i) for i, q in enumerate(skins)]; say('skins', [q.tris for q in skins])
    S = sky(); mi, far = mito(), mito(cut=False, seed=3, h=34.); hang, cords = strings(N); pu, co = puck(), cord(); p2 = puck(7, ((0, -2.5, .3), (4.5, -2.7, .55), (5.4, 0, .8), (4.5, 2.7, .55), (0, 2.5, .3)))
    p3 = puck(5, ((0, -2.5, .3), (5.2, -2.3, .6), (5.2, 2.3, .6), (0, 2.5, .3)))
    for q in (pu, co, p2, p3): flat(q)
    for q in (mi, far): bake(q, Scene([q]), (0, 1, 0), rays=90, reach=300, eps=5, key_rays=1); even(q, 'ao'); q.at = {'col': q.at['col'], 'ao': np.clip(q.at['ao'] * 1.25, 0, 1).astype(F), 'key': (.15 + .85 * smoothstep(.15, .7, q.at['ao'])).astype(F), 'thin': np.zeros(len(q.pos), F), 'rough': np.full(len(q.pos), .5, F)}
    stay, lid, when = gates(); g1 = pore(32, ((30, 3, 0, '#1a1236'), (39, 15, 8, '#a596ea'), (54, 15, 6, '#c2b6f6'), (66, 0, 0, '#5b4bb0'))); g2 = pore(7, ((31, 8, 0, '#241a48'), (62, 1, 0, '#8d7edb'))); say('gates', len(stay), len(lid))
    SH = {}; named_ = {id(m[k]): n for k, n in (('near', 'mass'), ('mid', 'mid'), ('far', 'far'))}
    def shells(q):
        # (a piece's triangles from the gene outwards, in shells: as the haze closes round you, sets/mol_nuc.js draws only those it still shows. SH: from which radius on each shell lies, and how many triangles come before it)
        n = named_.get(id(q)); q = cache_order(q)
        if not n: return q
        d = np.linalg.norm(q.pos[q.idx], axis=2).min(1); b = np.linspace(d.min(), d.max(), 25)[:-1]; at = np.searchsorted(b, d, side='right') - 1; o = np.argsort(at, kind='stable'); c = np.searchsorted(at[o], np.arange(24)); SH[n] = [[round(float(x), 1), int(y)] for x, y in zip(b, c)]
        i = q.idx[o].ravel(); _, first = np.unique(i, return_index=True); seq = i[np.sort(first)]; back = np.zeros(len(q.pos), np.int64); back[seq] = np.arange(len(seq)); w = Mesh(q.pos[seq], back[i].reshape(-1, 3), q.nrm[seq]); w.at = {k: v[seq] for k, v in q.at.items()}; return w
    film(data_file(__file__, 'mol_nuc'), order=shells, meshes={'mass': [m['near']], 'mid': [m['mid']], 'far': [m['far']], 'all': [m['all']], 'skin': [join(skins + [lip])], 'gate': [g1, g2], 'mito': [fewer(mi, 5600, err=30), fewer(mi, 1200, err=90), fewer(far, 90, err=120)], 'tubes': [flat(tubes(), 1.)], 'puck': [pu, p2, p3], 'cord': [co]}, arrays={'pucks': hang, 'cords': cords, 'tile': T.reshape(-1), 'mito': S, 'gates': np.concatenate([stay, lid]), 'when': when}, meta={'shells': SH, 'stay': len(stay), 'tight': named(P, 300, (4, 30), (-6, 22)), 'open': [40., 130., -40.], 'side': SIDE, 'width': TILE, 'ball': [*map(float, BALL), R0], 'win': [*map(float, WIN), float(OPEN)], 'chr4': [*map(float, P[own])], 'skin': [*map(float, BALL + (np.cos(OPEN + .03) * WIN + np.sin(OPEN + .03) * norm(np.array([.85, 0, -.45]) - WIN * (np.array([.85, 0, -.45]) @ WIN))) * (R0 + 22))]}); say('done')
