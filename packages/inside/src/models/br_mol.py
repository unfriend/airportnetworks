"""The last step (plates I and J): the gap between the swelling and the thorn, crammed as it is in life: bags of messenger with their proteins, the skins as two rows of fat each, receptors, the
dense felt beneath them, threads of actin, and the crowd that fills all the rest. Nanometres, from the thorn (THORN, br_wall.py), cut at z = 0, seen along the way's view like every plate.
Measured shapes (Protein Data Bank, public domain, as the giver keeps them: packages/cdk5live/data/mols.bin): AMPA receptor 3KG2, NMDA receptor 7EU8, HSP90, 14-3-3, pyruvate kinase, ubiquitin, actin, calpain, CDK5, a
potassium channel. Drawn by us after what is published of their size: CaMKII (two rings of six), the bag's pump, PSD-95 as five beads on a string, the pairs that bridge the gap, the snares; and
the other proteins of the crowd, lumps of the size of common ones. How crowded: after Wilhelm and others, Science 2014 (a rat's synapse counted), and cryo-electron tomograms. Where each stands is ours."""
from br_pil import *
from br_site import giver
BAGS = os.path.join(WORK, 'bags.npz'); FOLK = os.path.join(WORK, 'folk.npz'); H0, FAT = 10., 4.6   # (half the gap, and how thick a skin is, nanometres)
POCKET = (0., H0 + FAT + 21.5); DOCK = (-232, -184, -137, -91, -46, 47, 93, 140, 186, 234)
def mid():
    from kit import film_read
    m = film_read(os.path.join(HERE, '..', '..', 'data', 'br_syn.bin'))[1]['mid'].reshape(-1, 4).astype(float); return m
_M = []
def M(s, h):
    """a place told along the gap (s) and across it (h, up into the swelling): x, y, and the way across"""
    if not _M: _M.append(mid())
    m = _M[0]; s = np.asarray(s, float); h = np.asarray(h, float); q = np.clip(s, m[0, 0], m[-1, 0]); a = np.interp(q, m[:, 0], m[:, 3]); nx, ny = np.sin(a), np.cos(a); e = s - q; return np.interp(q, m[:, 0], m[:, 1]) + nx * h + ny * e, np.interp(q, m[:, 0], m[:, 2]) + ny * h - nx * e, nx, ny
def P_(s, h, z): x, y, _, _ = M(s, h); return np.stack([x, y, np.broadcast_to(np.asarray(z, float), x.shape)], -1)
def SH(P):
    """back from a place to s and h"""
    if not _M: _M.append(mid())
    m = _M[0]; t = cKDTree(m[:, 1:3]); d, i = t.query(P[:, :2]); a = m[i, 3]; v = P[:, :2] - m[i, 1:3]; return m[i, 0] + v[:, 0] * np.cos(a) - v[:, 1] * np.sin(a), v[:, 0] * np.sin(a) + v[:, 1] * np.cos(a)
def bags(V=None):
    """the bags of messenger: those of plate H (micrometres from the thorn) with six at the skin and some that the cut goes through, set in first; plate H draws the same. x, y, z (nanometres), 1: the cut opens it"""
    r = rng(5); C = [np.r_[P_(s, H0 + FAT + 21 + 1.6 * r.random(), 0)[:2], r.uniform(-12, 1)] for s in DOCK]; keep = [np.r_[P_(*POCKET, 0)[:2], 0.]]
    for _ in range(4000):
        s, h = r.uniform(-300, 300), 62 + 240 * r.random() ** 1.4; z = r.uniform(-11, 3) if r.random() < .55 else r.uniform(-30, -21); p = np.r_[P_(s, h, 0)[:2], z]
        if len(C) < 46 and min(np.hypot(*(p - q)[:2]) for q in C + keep) > 43.5: C.append(p)
    C = np.array(C); far_ = cKDTree(np.concatenate([C, keep]))
    if V is not None: V = V * 1e3; V = V[far_.query(V)[0] > 43]; C = np.concatenate([C, V]); np.savez(BAGS, B=C)
    return np.load(BAGS)['B'] if V is None and os.path.exists(BAGS) else C
# ------------------------------------------------------------------- the shapes --
def lump(seed, r0, n, tris, h=None):
    """a folded protein: some lobes grown together, its skin uneven"""
    r = rng(seed); C = [np.zeros(3)]
    while len(C) < n: v = norm(r.normal(size=3)); C.append(C[r.integers(len(C))] + v * r0 * r.uniform(.8, 1.15))
    C = np.array(C); C -= C.mean(0); R = r0 * r.uniform(.72, 1.1, n); nz = Noise(seed)
    def f(P):
        d = np.full(len(P), 99.)
        for c, q in zip(C, R): d = smin(d, np.linalg.norm(P - c, axis=1) - q, r0 * .35)
        return (d + r0 * .16 * nz.fbm(P, 1.25 / r0, 2)).astype(F)
    lo, hi = C.min(0) - r0 * 1.7, C.max(0) + r0 * 1.7; m = field_mesh(f, lo, hi, h or r0 / 4.2); return simplify(m, tris) if m.tris > tris else m
def lobes(C, R, k, tris, h):
    def f(P):
        d = np.full(len(P), 99.)
        for c, q in zip(C, R): d = smin(d, np.linalg.norm(P - np.array(c, float), axis=1) - q, k)
        return d.astype(F)
    C = np.array(C, float); R = np.array(R, float); m = field_mesh(f, (C - R[:, None]).min(0) - 1.5, (C + R[:, None]).max(0) + 1.5, h); return simplify(m, tris) if m.tris > tris else m
def shapes(fine):
    """name: (mesh about its middle, its reach)"""
    o = {}; k = dict(H=.24, I=1, J=5)[fine]; own = lambda n, t: (lambda m: Mesh(m.pos, m.idx, m.nrm))(giver('mols', n)[0]); tr = lambda m, t: simplify(m, int(t)) if m.tris > t else m
    for n, t in (('hsp90', 420), ('p1433', 160), ('pkm', 240), ('ubiquitin', 60), ('actin', 64), ('calpain', 260), ('cdk5', 220), ('kv', 900), ('pump', 700)): m = own(n, t); m.pos = m.pos - (m.pos.mean(0) if n not in ('kv', 'pump') else 0); o[n] = tr(m, t * k)
    for n in ('ampa', 'nmda'): m = own(n, 0); m.pos = m.pos * [1, -1, -1]; m.nrm = m.nrm * [1, -1, -1]; o[n] = tr(m, 2200 * k)
    for i in range(9): o[f'l{i}'] = lump(40 + i, 1.55 + .12 * i, 2 + i % 4, 104 * k)
    for i in range(5): o[f's{i}'] = lump(80 + i, 1.15 + .1 * i, 1 + i % 3, 48 * k)
    a = np.arange(6) * np.pi / 3; ring_ = lambda R, y, t=0: [(R * np.cos(q + t), y, R * np.sin(q + t)) for q in a]
    o['camk'] = lobes(ring_(6.4, 2.9) + ring_(6.4, -2.9, .5) + ring_(3.0, 0), [2.35] * 12 + [2.2] * 6, 1.0, 1300 * k, .55)
    o['turbine'] = lobes(ring_(3.7, 13) + ring_(3.5, 10, .5) + [(0, y, 0) for y in (2, 4, 6, 8)] + [(4.6, 7, 0), (4.9, 4, 0), (4.4, 10, 0), (2.4, 1.2, 0), (0, -1.5, 0), (2, -1.5, 1.5), (-1.6, -1.5, 1)], [2.6] * 6 + [2.3] * 6 + [1.35] * 4 + [1.0, 1.0, 1.0, 1.5, 2.6, 2.2, 2.2], .8, 1500 * k, .5)
    if fine == 'H':   # (from further off a small one is a pebble: the same size and lie, twenty faces)
        for n in [q for q in o if q[0] in 'ls' and q[1:].isdigit()] + ['ubiquitin', 'p1433']: m = o[n]; b = ball(0); g = rng(int(n[1]) + 7 if n[1].isdigit() else 3); s = np.sqrt((m.pos ** 2).mean(0) * 3) * 1.22; o[n] = Mesh(b.pos * s * (1 + .16 * g.normal(size=(len(b.pos), 1))), b.idx)
    return {n: (m, float(np.linalg.norm(m.pos, axis=1).max()), float(np.sqrt((m.pos ** 2).sum(1).mean()))) for n, m in o.items()}
# ------------------------------------------------------------------- who stands where --
@nb.njit(cache=True)
def _stamp(G, lo, P, R):
    a, b, c = G.shape
    for q in range(len(P)):
        r = R[q]; x, y, z = P[q] - lo
        for i in range(max(0, int(x - r)), min(a, int(x + r) + 2)):
            for j in range(max(0, int(y - r)), min(b, int(y + r) + 2)):
                for k in range(max(0, int(z - r)), min(c, int(z + r) + 2)):
                    if (i + .5 - x) ** 2 + (j + .5 - y) ** 2 + (k + .5 - z) ** 2 < r * r: G[i, j, k] = 1
@nb.njit(cache=True)
def _seat(G, lo, P, R, ok, keep, most):
    """one after the other, each where nothing stands yet (most: the share of it that may cut into others)"""
    a, b, c = G.shape
    for q in range(len(P)):
        r = R[q] * ok; x, y, z = P[q] - lo; n = 0; hit = 0
        for i in range(max(0, int(x - r)), min(a, int(x + r) + 2)):
            for j in range(max(0, int(y - r)), min(b, int(y + r) + 2)):
                for k in range(max(0, int(z - r)), min(c, int(z + r) + 2)):
                    if (i + .5 - x) ** 2 + (j + .5 - y) ** 2 + (k + .5 - z) ** 2 < r * r: n += 1; hit += G[i, j, k]
        if n and hit <= most * n:
            keep[q] = 1; r = R[q] * .86
            for i in range(max(0, int(x - r)), min(a, int(x + r) + 2)):
                for j in range(max(0, int(y - r)), min(b, int(y + r) + 2)):
                    for k in range(max(0, int(z - r)), min(c, int(z + r) + 2)):
                        if (i + .5 - x) ** 2 + (j + .5 - y) ** 2 + (k + .5 - z) ** 2 < r * r: G[i, j, k] = 1
def turn(r, n): q = norm(r.normal(size=(n, 4))); return q
def upright(nx, ny, a):
    """turned by a about the way across the gap"""
    t = -np.arctan2(nx, ny) / 2; b = a / 2; return np.stack([-np.sin(t) * np.sin(b), np.cos(t) * np.sin(b), np.sin(t) * np.cos(b), np.cos(t) * np.cos(b)], -1)
def axes(q): x, y, z, w = q.T; return np.stack([1 - 2 * (y * y + z * z), 2 * (x * y + z * w), 2 * (x * z - y * w)], 1), np.stack([2 * (x * y - z * w), 1 - 2 * (x * x + z * z), 2 * (y * z + x * w)], 1), np.stack([2 * (x * z + y * w), 2 * (y * z - x * w), 1 - 2 * (x * x + y * y)], 1)
def to_way(D, r):
    """a turn that lays a shape's own upright along D"""
    y = norm(D); x = norm(np.cross(y, r.normal(size=y.shape))); z = np.cross(x, y); m = np.stack([x, y, z], 2); w = np.sqrt(np.maximum(0, 1 + m[:, 0, 0] + m[:, 1, 1] + m[:, 2, 2])) / 2; v = np.stack([m[:, 2, 1] - m[:, 1, 2], m[:, 0, 2] - m[:, 2, 0], m[:, 1, 0] - m[:, 0, 1]], 1); big = w > .05; q = np.concatenate([v / (4 * np.maximum(w, .05))[:, None], w[:, None]], 1)
    from scipy.spatial.transform import Rotation; q[~big] = Rotation.from_matrix(m[~big]).as_quat() if (~big).any() else q[~big]; return norm(q)
PAL = dict(up=['#7f93c4', '#6a86b8', '#93a9d2', '#7d81b8', '#9ea6cd', '#5f82ac', '#a5add4', '#7fa9bb', '#a792c4'], low=['#c99d76', '#b98768', '#d5af8a', '#b8837a', '#c6938a', '#ab7a64', '#dabb95', '#b79a8a'], felt=['#6d3247', '#7c3c4f', '#5c2a40', '#864a52', '#70364f'], ring=['#a65a68', '#b0656c', '#99526a'], rod=['#c07a72', '#b56d70', '#c98a78'], zone=['#5a6aa3', '#6d78b4', '#4f6596', '#7f7cb8', '#8a90c4'])
TIER = dict(ampa=('#f7d3bb', '#e8905f', '#b4623f'), nmda=('#ecb3c4', '#c9607f', '#8f3d5b')); STOREY = (3.0, 8.6)   # (a receptor's two storeys over the skin, where the messenger lands is the lower one, and its foot in the skin)
def folk():
    """every thing of the crowd: its shape, place, turn and colour; once, for both plates"""
    if os.path.exists(FOLK): return np.load(FOLK, allow_pickle=True)['L'].item()
    r = rng(17); S = shapes('I'); reach = {n: v[2] * 1.18 for n, v in S.items()}; lo = np.array([-320., -340., -78.]); G = np.zeros((640, 680, 94), np.uint8); B = bags(); L = {n: [] for n in S}; Li = []; c0 = P_(0., 0., 0.); lo[:2] += c0[:2]
    def put(n, P, q, c): P = np.atleast_2d(P); L[n].append(np.concatenate([P, np.atleast_2d(q), np.broadcast_to(np.atleast_2d(c), (len(P), 3))], 1))
    def line(P, rad, c): Li.append((np.asarray(P, float), float(rad), np.asarray(c, float))); _stamp(G, lo, np.asarray(P, float), np.full(len(P), rad + .3))
    # the skins and the bags take their room first
    s = np.arange(-300, 300, 1.4); z = np.arange(-78, 6, 1.4); ss, zz = [a.ravel() for a in np.meshgrid(s, z)]
    for h in (H0 + .9, H0 + 2.4, H0 + 3.9, -H0 - .9, -H0 - 2.4, -H0 - 3.9): _stamp(G, lo, P_(ss, np.full(len(ss), h), zz), np.full(len(ss), 1.5))
    _stamp(G, lo, B.astype(float), np.full(len(B), 21.5)); pk = np.r_[P_(*POCKET, 0)[:2], 0.]; _stamp(G, lo, pk[None], np.array([24.5])); [_stamp(G, lo, (B + [0, 0, dz]).astype(float), np.where(B[:, 2] < -17, 20.5, 23.)) for dz in (9., 18., 27.)]; nz = Noise(23); bt = cKDTree(np.concatenate([B, pk[None]])[:, :2])
    ztop = lambda P: -1.5 - 20 * S_(-.05, .55, nz.fbm(np.c_[P[:, :2], 0 * P[:, 0]], 1 / 46., 2)) - 7 * S_(36, 23, bt.query(P[:, :2])[0])
    # receptors, thickest over the felt; the pairs that hold the two sides together
    q = [(3., -1.3), (-17., -7.), (19.5, -8.), (-31.5, -4.), (36., -5.)]; broad = {n: (lambda p: .5 * np.arctan2(2 * (p[:, 0] * p[:, 2]).mean(), (p[:, 0] ** 2 - p[:, 2] ** 2).mean()))(S[n][0].pos[S[n][0].pos[:, 1] > STOREY[1]]) for n in ('ampa', 'nmda')}
    for _ in range(9000):
        s, z = r.normal(0, 92), -3 - 88 * r.random() ** 1.3
        if abs(s) < 215 and all((s - a) ** 2 + (z - b) ** 2 > 14.2 ** 2 for a, b in q): q.append((s, z))
        if len(q) >= 92: break
    q = np.array(q); nm = r.random(len(q)) < .2; nm[:5] = [0, 0, 0, 1, 0]; turn_ = r.uniform(0, 6.28, len(q)); turn_[:5] = np.where(nm[:5], broad['nmda'], broad['ampa']) + [0, .35, -.4, .2, .5]; x, y, nx, ny = M(q[:, 0], np.full(len(q), -H0 - 2.4)); c = np.where(nm[:, None], lin('#d6869c'), lin('#f0b096')) * r.uniform(.85, 1.1, (len(q), 1)); t = upright(nx, ny, turn_); P = np.stack([x, y, q[:, 1]], 1); own = (abs(q[:, 0]) < 37) & (q[:, 1] > -34); put('ampa', P[~nm & ~own], t[~nm & ~own], c[~nm & ~own]); put('nmda', P[nm & ~own], t[nm & ~own], c[nm & ~own]); L['rec'] = [np.concatenate([P, nm[:, None], t], 1)[own]]; say('receptors', len(P), 'of them the story moves', own.sum())   # (those under the bag that opens stand in the story itself: sets/br_syn.js)
    _stamp(G, lo, P + np.stack([nx, ny, 0 * nx], 1) * 7, np.full(len(P), 5.)); a = []
    for _ in range(4000):
        s, z = r.uniform(-250, 250), -2 - 86 * r.random()
        if min(((q - [s, z]) ** 2).sum(1)) > 8.5 ** 2 and all((s - u) ** 2 + (z - v) ** 2 > 12 ** 2 for u, v in a): a.append((s, z))
        if len(a) >= 60: break
    for i, (s, z) in enumerate(a):
        k = 9; t = np.linspace(0, 1, k); lean = r.uniform(-4, 4); P = P_(s + lean * (t - .5) * 2 + 1.1 * np.sin(t * 7 + s), (t * 2 - 1) * (H0 + .5), z + .6 * np.cos(t * 6 + z)); [line(P[j], .72, lin(c) * r.uniform(.9, 1.05)) for j, c in ((slice(0, 6), '#dcb9ac'), (slice(5, None), '#b9c4e4'))]
    # what sits on a bag: its pump, the thin ones by the dozen, some lumps in its skin; what holds it at the cell's skin
    for i, b in enumerate(B[B[:, 2] > -62]):
        d = norm(r.normal(size=(160, 3)) * [1, 1, .8]); d = d[b[2] + 20 * d[:, 2] < -.5]; sh = SH(b[None] + d * 24); d = d[(np.abs(sh[1]) > H0 + FAT)]
        if len(d) < 60: continue
        put('turbine', b + d[0] * 20, to_way(d[:1], r), lin('#8fc4c6')); _stamp(G, lo, (b + d[0] * 30)[None], np.array([6.])); n = d[1:12]; put('l3', b + n * 21, turn(r, 11), lin('#a7b9e6') * r.uniform(.8, 1.1, (11, 1))); n = d[12:20]; put('s4', b + n * 26, turn(r, 8), lin('#cda9d8')); put('s3', b + n * 29 + r.normal(0, .8, (8, 3)), turn(r, 8), lin('#cda9d8'))
        for v in d[20:20 + 38]: w = v; p = [b + v * 20.2]; [(p.append(p[-1] + w * 1.1), None) for w in (norm(v + .35 * r.normal(size=3)) for _ in range(r.integers(5, 9)))]; line(p, .55, lin('#bccbee') * r.uniform(.8, 1.05))
    for s in DOCK:
        for a in np.arange(4) * 1.571 + r.random(): b = np.array([np.cos(a), np.sin(a)]); t = np.linspace(0, 1, 12)[:, None]; u = P_(s + b[0] * (5 + 9 * t[:, 0]), H0 + FAT + 1.4 + 1.6 * t[:, 0], -8 + b[1] * (5 + 9 * t[:, 0])); [line(u + .75 * np.stack([np.sin(t[:, 0] * 9 + f), np.cos(t[:, 0] * 9 + f), np.sin(t[:, 0] * 9 + f + 1)], 1), .6, lin(c)) for f, c in ((0, '#e8a4b0'), (3.1, '#a6c4ee'))]
    # threads of actin: in the thorn thick ones that come up under the felt, two thin ones among the bags
    def thread(s, h, way, n, z, c):
        p = P_(s, h, 0.); d = np.array([np.cos(way), np.sin(way)]); P, D = [], []
        for k in range(n): P.append([p[0], p[1], z]); D.append([d[0], d[1], 0]); p = np.r_[p[:2] + d * 2.75, 0]; way += r.normal(0, .009); d = np.array([np.cos(way), np.sin(way)])
        P, D = np.array(P), np.array(D); a = np.arange(n) * 2.909; x = np.cross(D, [0, 0, 1.]); o = x * np.cos(a)[:, None] + np.array([0, 0, 1.]) * np.sin(a)[:, None]; put('actin', P + o * 2.2, to_way(o, r), c * r.uniform(.88, 1.08, (n, 1))); [_stamp(G, lo, P + [0, 0, dz], np.full(n, 4.6)) for dz in (0., 5., 10.)]
    for s, h, w, z in ((-150, -58, -1.9, -6), (-92, -50, -1.25, -14), (-28, -60, -1.75, -5), (34, -52, -1.2, -12), (82, -58, -2.0, -7), (150, -54, -1.45, -10), (205, -62, -1.75, -20)): thread(s, h, w, int(r.integers(130, 230)), z, lin('#d79a6e'))
    for s, h, w, z in ((-190, -210, -.5, -12), (-60, -250, -2.6, -8), (90, -190, -.7, -15), (180, -260, -2.9, -11), (-120, -390, -.2, -9), (60, -420, -2.8, -13), (150, -480, -2.2, -8), (-80, -560, -.9, -12), (20, -330, -1.5, -18)): thread(s, h, w, int(r.integers(90, 200)), z, lin('#c98c64'))
    for s, h, w, z in ((-215, 40, 1.15, -24), (30, 64, 1.9, -27), (200, 60, 1.4, -22)): thread(s, h, w, 90, z, lin('#86a6d2'))
    # the felt under the lower skin; then everybody else, the great ones first, till nothing more goes in
    def crowd_(names, n, box, col, ok, most, dens=None, other=None, alt=None):
        i = r.integers(len(names), size=n); s, h, z = r.uniform(*box[0], n), r.uniform(*box[1], n), box[2][1] - (box[2][1] - box[2][0]) * r.random(n); k = r.random(n) < dens(s, h) if dens else np.ones(n, bool); i, s, h, z = i[k], s[k], h[k], z[k]; P = P_(s, h, z); R = np.array([reach[m] for m in names])[i]; k = P[:, 2] < ztop(P) - .5 * R; P, R, i, s, h = P[k], R[k], i[k], s[k], h[k]; keep_ = np.zeros(len(P), np.uint8); _seat(G, lo, P, R, ok, keep_, most); k = keep_ > 0; P, i, R, s, h = P[k], i[k], R[k], s[k], h[k]; pick = lambda col: np.array([lin(v) for v in col])[r.integers(len(col), size=len(P))]; c = pick(col); m_ = other(s, h) if other else 0 * s; c = np.where((r.random(len(P)) < m_)[:, None], pick(alt), c) if other else c; c = c * (np.exp(r.normal(0, .16, len(P))) * (.80 + .32 * S_(1.2, 5.2, R)))[:, None]; q = turn(r, len(P))
        for j, m in enumerate(names): put(m, P[i == j], q[i == j], c[i == j])
        return len(P)
    # the felt under the lower skin, in its layers (Valtschanoff and Weinberg 2001; Chen and others 2008): upright rods that hold the receptors, a dense mat across their feet, rings of CaMKII, and there it ends;
    # below it few things and far apart, fewer than in life, so that each can be seen
    E_ = lambda s: S_(212, 186, np.abs(s)); SK_ = -H0 - FAT; Z = (-50, 1.); W = (-300, 300); globs = [f'l{i}' for i in range(9)]; small = [f's{i}' for i in range(5)] + ['ubiquitin']; a = []
    for _ in range(9000):
        s, z = r.uniform(-205, 205), 1. - 62 * r.random()
        if all((s - u) ** 2 + (z - v) ** 2 > 8.2 ** 2 for u, v in a[-600:]): a.append((s, z))
        if len(a) >= 330: break
    for s, z in a: t = np.linspace(0, 1, 9); P = P_(s + 2.2 * np.sin(t * 3 + s) + r.uniform(-2.5, 2.5) * t, SK_ - .8 - 18.5 * t, z - 2.2 + 1.2 * np.sin(t * 4 + z)); line(P, 1.55, lin(PAL['rod'][r.integers(3)]) * r.uniform(.82, 1.05))
    N = [crowd_(['camk'], 9000, (W, (SK_ - 37, SK_ - 31), Z), PAL['ring'], .74, .05, lambda s, h: E_(s) * .9)]
    N += [crowd_(globs + ['p1433', 'cdk5'], 60000, (W, (SK_ - 29, SK_ - 17), Z), PAL['felt'], .80, .10, lambda s, h: E_(s)), crowd_(small, 60000, (W, (SK_ - 40, SK_ - 15), Z), PAL['felt'], .84, .10, lambda s, h: E_(s))]
    top = (H0 + FAT + 1, 285); bot = (-325, SK_ - 1); thin = lambda s, h: ends_(s, h) * np.where(h > 0, .45 + .55 * S_(46, 20, h), .30 * (1 - S_(214, 190, np.abs(s)) * S_(SK_ - 50, SK_ - 42, h))); zone = lambda s, h: S_(230, 180, np.abs(s)) * S_(40, 26, h)
    for box, col, ot, al in ((top, PAL['up'], zone, PAL['zone']), (bot, PAL['low'], None, None)): N += [crowd_(['hsp90', 'pkm', 'calpain', 'camk', 'hsp90'], 2600, (W, box, Z), col, .95, .02, lambda s, h: .5 * thin(s, h), ot, al), crowd_(globs + ['p1433', 'cdk5', 'p1433'], 15000, (W, box, Z), col, 1., .03, thin, ot, al), crowd_(small, 22000, (W, box, Z), col, 1., .03, thin, ot, al)]
    say('the crowd', N, 'full', round(float(G[120:520, 160:520, 20:70].mean()), 2)); L = {n: np.concatenate(v) for n, v in L.items() if v}; L['lines'] = Li; np.savez(FOLK, L=np.array(L, object)); return L
# ------------------------------------------------------------------- drawn --
def grid(f, a, b):
    """a net of corners over a and b (rows along b): places and ways by f"""
    A, B_ = np.meshgrid(a, b); P, N = f(A.ravel(), B_.ravel()); n, m = len(a), len(b); i = np.arange((m - 1) * n).reshape(m - 1, n)[:, :-1].ravel(); return P, N, np.concatenate([np.stack([i, i + 1, i + n], 1), np.stack([i + 1, i + n + 1, i + n], 1)])
def heads(S, P, c, r=.56, sub=0):
    if S.plain and r < .6: return   # (from further off a skin is smooth)
    E = np.tile(np.eye(3)[None], (len(P), 1, 1)); S.copies(ball(sub), P, E[:, 0], E[:, 1], E[:, 2], np.full(len(P), r), c, 21)
def crammed(S, L, B, fine_, sub, r):
    """the crowd and the bags of messenger, into the picture's window (S.win)"""
    T = shapes(fine_)
    for n, (m, _, _) in T.items():
        if n not in L: continue
        q = L[n]; X, Y, Z = axes(q[:, 3:7])
        if n not in TIER: S.copies(m, q[:, :3], X, Y, Z, 1., q[:, 7:10], 23); continue
        y = m.pos[m.idx][:, :, 1].mean(1); k = q[:, 7:8] / lin('#d6869c' if n == 'nmda' else '#f0b096')[0]
        for c, g in zip(TIER[n], (y > STOREY[1], (y <= STOREY[1]) & (y > STOREY[0]), y <= STOREY[0])): S.copies(Mesh(m.pos, m.idx[g], m.nrm), q[:, :3], X, Y, Z, 1., lin(c) * k, 24)
    Q = [q for q in L['lines'] if (q[0][:, 0] > S.win[0]).any() and (q[0][:, 0] < S.win[1]).any()]; off = np.r_[0, np.cumsum([len(q[0]) for q in Q])]; S.lines((np.concatenate([q[0] for q in Q]), off, np.concatenate([np.full(len(q[0]), q[1]) for q in Q])), 9 if fine_ == 'J' else 6 if fine_ == 'I' else 3, np.array([q[2] for q in Q]), 22)
    # the bags: those the cut goes through show their double skin and the messenger inside
    for b in B[(B[:, 2] > -64) & (B[:, 0] > S.win[0] - 22) & (B[:, 0] < S.win[1] + 22) & (B[:, 1] > S.win[2] - 22) & (B[:, 1] < S.win[3] + 22)]:
        cut = b[2] > -17; c = lin('#dde5f7')
        for R in ((20.2, 15.9) if cut else (20.2,)):
            n = int(4 * np.pi * R * R / .84); i = np.arange(n) + .5; v = np.stack([np.cos(i * 2.39996) * np.sqrt(1 - (1 - 2 * i / n) ** 2), 1 - 2 * i / n, np.sin(i * 2.39996) * np.sqrt(1 - (1 - 2 * i / n) ** 2)], 1); p = b + v * R; g = (p[:, 2] < -.1) & ((v @ -VIEW > -.25) | cut); heads(S, p[g], c * r.uniform(.84, 1.06, (g.sum(), 1)) * (1 if R > 18 else .9), .56, sub)
            a1 = np.arccos(np.clip(b[2] / R, -1, 1)) if b[2] > -R else np.pi; r_ = R - .3 if R > 18 else R + .3; sgn = 1 if R > 18 else -1; f = lambda a, q: (lambda v: (b + v * r_, v * sgn))(np.stack([np.sin(q) * np.cos(a), np.sin(q) * np.sin(a), -np.cos(q)], 1)); g = grid(f, np.linspace(0, 2 * np.pi, 36 if S.plain else 72), np.linspace(.01, a1, 20 if S.plain else 40)); S.add(g[0] - [0, 0, .35], g[1], g[2], c * (.95 if S.plain else .5), 21)
        if cut:
            q0 = np.sqrt(max(1., 15.9 ** 2 - b[2] ** 2)); q1 = np.sqrt(20.2 ** 2 - b[2] ** 2); g = grid(lambda a, q: (np.stack([b[0] + q * np.cos(a), b[1] + q * np.sin(a), 0 * a - 1.6], 1), np.tile([0, 0, 1.], (len(a), 1))), np.linspace(0, 2 * np.pi, 40 if S.plain else 90), np.array([q0 + .4, q1 - .4])); S.add(*g, lin('#8a90ab') * .5, 22); n = int(2 * np.pi * q1 / .62); a = np.repeat(np.arange(n) / n * 2 * np.pi, 2); e = np.tile([0, 1], n); t = np.linspace(0, 1, 4)[None]; m_ = (q0 + q1) / 2; q = np.where(e[:, None], q1 - .5 - t * (q1 - .5 - m_ - .1), q0 + .5 + t * (m_ - .1 - q0 - .5)); an = a[:, None] + .010 * np.sin(t * 5 + a[:, None] * 90); u = np.stack([b[0] + q * np.cos(an), b[1] + q * np.sin(an), np.repeat(-.35 - .4 * (np.arange(len(a)) % 3)[:, None], 4, 1)], 2).reshape(-1, 3); S.lines((u, np.arange(0, len(u) + 1, 4), np.full(len(u), .20)), 5, lin('#9aa0bd') * r.uniform(.8, 1.1, (len(a), 1)), 22)
            if S.plain: g = grid(lambda a, q: (np.stack([b[0] + q * np.cos(a), b[1] + q * np.sin(a), -1.6 - .5 * r.random(len(a))], 1), norm(np.c_[r.normal(0, .5, (len(a), 2)), np.ones(len(a))])), np.linspace(0, 2 * np.pi, 40), np.linspace(.1, 14.6, 12)); S.add(*g, lin('#f3b04c') * r.uniform(.55, 1.12, (len(g[0]), 1)), 21); continue
            q = np.stack(np.meshgrid(*[np.arange(-10, 11)] * 3, indexing='ij'), -1).reshape(-1, 3) * 1.62; q[:, 0] += .81 * (np.round(q[:, 1] / 1.62) % 2); q = q + r.normal(0, .26, q.shape); p = b + q; g = (np.linalg.norm(q, axis=1) < 14.4) & (p[:, 2] < -.6 - 2.2 * r.random(len(p))) & (p[:, 2] > -11) & (r.random(len(p)) < .92); heads(S, p[g], lin('#f3b04c') * r.uniform(.75, 1.12, (g.sum(), 1)), .74, 0 if S.plain else sub + 1)
def far_of(h): return np.where((np.abs(h) < H0 + 1)[:, None], np.array([.22, .235, .33]), np.where((h > 0)[:, None], np.array([.34, .385, .56]), np.array([.80, .44, .175]))).astype(F)   # (what lies far behind is a haze of its own side's colour: as plate H shows it)
def lumps(S, P, col, g):
    """folded proteins of no name at these places (micrometres from the thorn), as in the crowd"""
    T = shapes('H'); n = [f'l{i}' for i in range(9)] + [f's{i}' for i in range(5)]; i = g.integers(len(n), size=len(P)); X, Y, Z = axes(turn(g, len(P))); say('lumps', len(P))
    for j, m in enumerate(n): q = i == j; S.copies(T[m][0], P[q] + THORN, X[q], Y[q], Z[q], 1e-3, col[q] * (.80 + .32 * S_(1.2, 5.2, T[m][2] * 1.18)), 23)
def ends_(s, h): return S_(300, 236, np.abs(s)) * S_(288, 236, h) * S_(-325, -262, h)
def clear(P, B, g):
    """lumps for plate H (micrometres) where the packed crowd ends: none before a bag or a thread"""
    q = P * 1e3; s, h = SH(q); k = g.random(len(q)) > ends_(s, h); a = folk()['actin']; k &= cKDTree(a[:, :2]).query(q[:, :2])[0] > 6.; t = cKDTree(B[:, :2]); d, i = t.query(q[:, :2], k=3)
    for j in range(3): k &= ~((d[:, j] < 22.5) & (q[:, 2] > B[i[:, j], 2] - 9))
    return P[k]
def among(S, C, V):
    """the same, coarser, into plate H (micrometres), so that plate I lies in it without a rim"""
    T = Soup(); T.plain = True; e = C.lo * 1e3; T.win = (e[0], e[0] + C.n[0] * C.h * 1e3, e[1], e[1] + C.n[1] * C.h * 1e3); L = dict(folk()); a = L['actin']; L['actin'] = a[C.at(a[:, :3] * 1e-3 * [1, 1, 0], C.s) > .020]; crammed(T, L, V, 'H', 0, rng(3)); T.done(); S.add(T.V * 1e-3 + THORN.astype(F), T.N, T.I, T.C, T.K); say('the crowd in it', len(T.I)); T.V = T.N = T.C = T.I = None
def cleft(k, px, ss=2, ao=20, keys=8):
    x, y, w, h = PLATES[k]; pl = Plate((x - THORN[0]) * 1e3, (y - THORN[1]) * 1e3, w * 1e3, h * 1e3, px, 0.); S = Soup(); S.plain = False; fine_ = k; r = rng(3); sub = 1 if k == 'J' else 0; mx = 14 if k == 'J' else 12; S.win = (pl.x - pl.w / 2 - mx, pl.x + pl.w / 2 + mx, pl.y - pl.h / 2 - mx, pl.y + pl.h / 2 + mx + 14); L = folk(); B = bags()
    if k == 'J': import br_near; L, B = br_near.behind(L)   # (what stands at the cut are bodies there: sets/br_syn.js)
    s0, _ = SH(np.array([[S.win[0], pl.y, 0], [S.win[1], pl.y, 0]])); sa, sb = s0.min() - 12, s0.max() + 12; pk = np.r_[P_(*POCKET, 0)[:2], 0.]
    film(os.path.join(HERE, '..', '..', 'data', 'br_syn.bin'), arrays={'mid': mid().astype(np.float32).ravel(), 'rec': L['rec'].astype(np.float32).ravel()}, meta={'gap': 2 * H0})
    # the two skins: rows of heads, their tails where the cut goes through; a hole over the middle, where the story's own bag opens
    for sg, col, tail in ((1, '#cdd7ef', '#8a90ab'), (-1, '#f3dfc1', '#b4977a')) if k != 'J' else ():
        col, tail = lin(col), lin(tail); hole = lambda s, z: (sg > 0) & (s * s + z * z < 14.6 ** 2)
        for h_ in (H0 + .5, H0 + FAT - .5):
            n = int((sb - sa) / .98); s, z = np.meshgrid(sa + (np.arange(n) + .5) * .98, -.25 - np.arange(60) * .86); s = s + .49 * (np.arange(60) % 2)[:, None]; s, z = s.ravel(), z.ravel(); g = ~hole(s, z) & ((z > -8) | (h_ > 12) if sg > 0 else (z > -8) | (h_ < 12)); s, z = s[g], z[g]; e = r.normal(0, .10, (3, len(s))); heads(S, P_(s + e[0], sg * h_ + e[1], z + e[2]), col * r.uniform(.82, 1.08, (len(s), 1)), .56, sub)
            g = grid(lambda a, b: (P_(a, np.full(len(a), sg * (h_ + (.25 if h_ < 12 else -.25))), b), np.tile([0, float(sg if h_ > 12 else -sg), 0], (len(a), 1))), np.arange(sa, sb, 1.5), np.arange(-54, .5, 1.5) - .5); c = g[0]; t = SH(c); f = ~hole(t[0], c[:, 2])[g[2]].any(1); S.add(c, g[1], g[2][f], col * .45, 21)
        n = int((sb - sa) / .62); s = np.repeat(sa + (np.arange(n) + .5) * .62, 2); z = -.35 - .55 * (np.arange(len(s)) % 3) * .8; h0 = np.tile([H0 + .75, H0 + FAT - .75], n); up = np.tile([1., -1.], n); g = ~hole(s, z); s, z, h0, up = s[g], z[g], h0[g], up[g]; t = np.linspace(0, 1, 5); u = P_((s[:, None] + .22 * np.sin(t * 5 + s[:, None] * 7)).ravel(), (sg * (h0[:, None] + up[:, None] * t * 1.55)).ravel(), np.repeat(z, 5)); S.lines((u, np.arange(0, len(u) + 1, 5), np.full(len(u), .20)), 5, tail * r.uniform(.8, 1.1, (len(s), 1)), 22)
        g = grid(lambda a, b: (P_(a, sg * b, np.full(len(a), -1.7)), np.tile([0, 0, 1.], (len(a), 1))), np.arange(sa, sb, 2.), np.array([H0 + .6, H0 + FAT - .6])); t = SH(g[0]); f = ~hole(t[0], 0 * t[0])[g[2]].any(1); S.add(g[0], g[1], g[2][f], tail * .5, 22)
    crammed(S, L, B, fine_, sub, r); S.done(); say(f'plate {k}: {len(S.I) / 1e6:.1f} M triangles')
    # (the crowd goes on and on, into a pale haze of its own side)
    def depth(c, P, h_): s, h = SH(P); t = (S_(-6, -44, P[:, 2]) * .85)[:, None].astype(F); return c * (1 - t) + far_of(h) * t
    def none(c, X, Y, ok): P = np.stack([X, Y - 12.7, 0 * X - 60], 1)[~ok]; c[~ok] = far_of(SH(P)[1]) if len(P) else 0; return c
    R = render(S, pl, ss=ss, ao=ao, post=none, reach=8., lift=.8 if k == 'J' else .4, keys=keys, thin=1.6, haze=depth, back=400., far=70.); R[2] = R[2] * 1e-3; return R
