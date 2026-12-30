"""The last step (plates K and L): the gap between the ending and the thorn as bodies: bags of messenger with a few of their proteins, the skins, receptors, the dense plate under them in its three layers, threads of
actin, and here and there one of the proteins that swim about: far fewer than in life, so that each thing can be seen. Nanometres, from the thorn (br_sect.py), cut at z = 0, seen along the way's view like every
plate. Outlines, bags and threads are those of the drawn section (br_sect.py), so that the pictures and the bodies are one.
Measured shapes (Protein Data Bank, public domain, as the giver keeps them: packages/cdk5live/data/mols.bin): AMPA receptor 3KG2, NMDA receptor 7EU8, HSP90, 14-3-3, pyruvate kinase, ubiquitin, actin, calpain, CDK5.
Drawn by us after what is published of their size: CaMKII (two rings of six), the bag's pump, the pairs that bridge the gap, the snares, the plate's rods (PSD-95) and the net below them (SHANK and Homer): its layers
after Valtschanoff and Weinberg, J Neurosci 21 (2001) 1211 and Chen and others, PNAS 105 (2008) 4453. Where each stands is ours."""
from br_wall import *
from skimage import measure
import numba as nb
from br_site import giver
import br_sect as SECT
BAGS = os.path.join(WORK, 'bags.npz'); FOLK = os.path.join(WORK, 'folk.npz'); H0, FAT = 10., 4.6   # (half the gap, and how thick a skin is, nanometres)
POCKET = (0., H0 + FAT + 21.5); DOCK = tuple(q * 1e3 for q in SECT.DOCKED[0] if q), tuple(q * 1e3 for q, a in zip(SECT.DOCKED[2], SECT.DOCKED[0]) if a); ACT = SECT.ACT * 1e3
def mid():
    """the gap's own middle line: s, x, y, and how it leans"""
    s = np.arange(-420., 421., 10.); x, y = SECT.P_(s * 1e-3, 0 * s); return np.stack([s, x * 1e3, y * 1e3, np.arctan(.32e-3 * s)], 1).astype(float)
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
    """the bags of messenger of the drawn section, without the one that opens: x, y, z and how far out each goes (nanometres)"""
    B = SECT.bags(); B = np.concatenate([B[:, :3], SECT.RV * B[:, 4:5]], 1) * 1e3; p = np.r_[P_(*POCKET, 0)[:2], 0.]; return B[np.linalg.norm(B[:, :3] - p, axis=1) > 12]
# ------------------------------------------------------------------- the shapes --
def outward(m):
    p = m.pos[m.idx]; v = float(np.einsum('ij,ij->', p[:, 0], np.cross(p[:, 1], p[:, 2]))); I = m.idx if v > 0 else m.idx[:, [0, 2, 1]]; p = m.pos[I]; f = np.cross(p[:, 1] - p[:, 0], p[:, 2] - p[:, 0]); n = np.zeros_like(m.pos)
    for c in range(3): np.add.at(n, I[:, c], f)
    return np.asarray(m.pos, float), I, norm(n)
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
    o = {n: Mesh(*outward(m)) if n not in ('kv', 'pump') else m for n, m in o.items()}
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
PAL = dict(up=['#8aa0d2', '#7d94c8', '#9cb0dc', '#8f97cf', '#a7b4de'], low=['#d3a060', '#c89255', '#dbae72', '#c58a5c', '#cf9c69'], felt=['#54213a', '#5c2741', '#4b1c34'], ring=['#83506f', '#8a5876', '#7a4868'], rod=['#84374f', '#8c3f55', '#7a3049'], zone=['#5a6aa3', '#6d78b4', '#4f6596', '#7f7cb8', '#8a90c4'])
TIER = dict(ampa=('#f7d3bb', '#e8905f', '#b4623f'), nmda=('#ecb3c4', '#c9607f', '#8f3d5b')); STOREY = (3.0, 8.6)   # (a receptor's two storeys over the skin, where the messenger lands is the lower one, and its foot in the skin)
def folk():
    """every thing of the crowd: its shape, place, turn and colour; once, for both plates and for the bodies (br_near.py)"""
    if os.path.exists(FOLK): return np.load(FOLK, allow_pickle=True)['L'].item()
    r = rng(17); S = shapes('I'); reach = {n: v[2] * 1.18 for n, v in S.items()}; lo = np.array([-440., -430., -78.]); G = np.zeros((880, 860, 94), np.uint8); B = bags(); L = {n: [] for n in S}; Li = []; SK_ = -H0 - FAT; pk = np.r_[P_(*POCKET, 0)[:2], 0.]
    def put(n, P, q, c): P = np.atleast_2d(P); L[n].append(np.concatenate([P, np.atleast_2d(q), np.broadcast_to(np.atleast_2d(c), (len(P), 3))], 1))
    def line(P, rad, c, m=.3): Li.append((np.asarray(P, float), float(rad), np.asarray(c, float))); _stamp(G, lo, np.asarray(P, float), np.full(len(P), rad + m))
    # the skins and the bags take their room first
    s = np.arange(-330, 330, 1.4); z = np.arange(-78, 6, 1.4); ss, zz = [a.ravel() for a in np.meshgrid(s, z)]
    for h in (H0 + .9, H0 + 2.4, H0 + 3.9, -H0 - .9, -H0 - 2.4, -H0 - 3.9): _stamp(G, lo, P_(ss, np.full(len(ss), h), zz), np.full(len(ss), 1.5))
    _stamp(G, lo, B[:, :3].astype(float).copy(), B[:, 3].astype(float) + 1.3); _stamp(G, lo, pk[None], np.array([24.5]))
    # receptors: most of the smaller kind, a few of the greater in the middle (their numbers: some 70 and 15 in a synapse of this size); three of the first kind right under the bag that opens
    q = [(3., -1.3), (-17., -7.), (19.5, -8.), (-34., -4.), (38., -5.)]; broad = {n: (lambda p: .5 * np.arctan2(2 * (p[:, 0] * p[:, 2]).mean(), (p[:, 0] ** 2 - p[:, 2] ** 2).mean()))(S[n][0].pos[S[n][0].pos[:, 1] > STOREY[1]]) for n in ('ampa', 'nmda')}
    for _ in range(9000):
        s, z = r.uniform(-ACT + 12, ACT - 12), -4 - 88 * r.random() ** 1.25
        if all((s - a) ** 2 + (z - b) ** 2 > 17.5 ** 2 for a, b in q): q.append((s, z))
        if len(q) >= 76: break
    q = np.array(q); nm = r.random(len(q)) < .17; nm[:5] = [0, 0, 0, 1, 0]; turn_ = r.uniform(0, 6.28, len(q)); turn_[:5] = np.where(nm[:5], broad['nmda'], broad['ampa']) + [0, .35, -.4, .2, .5]; x, y, nx, ny = M(q[:, 0], np.full(len(q), -H0 - 2.4)); c = np.where(nm[:, None], lin('#d6869c'), lin('#f0b096')) * r.uniform(.9, 1.06, (len(q), 1)); t = upright(nx, ny, turn_); P = np.stack([x, y, q[:, 1]], 1); own = (abs(q[:, 0]) < 40) & (q[:, 1] > -34); put('ampa', P[~nm & ~own], t[~nm & ~own], c[~nm & ~own]); put('nmda', P[nm & ~own], t[nm & ~own], c[nm & ~own]); L['rec'] = [np.concatenate([P, nm[:, None], t], 1)[own]]; say('receptors', len(P), 'of them the story moves', own.sum())   # (those under the bag that opens stand in the story itself: sets/br_syn.js)
    _stamp(G, lo, P + np.stack([nx, ny, 0 * nx], 1) * 7, np.full(len(P), 5.)); a = []
    # the pairs that hold the two sides together: thin threads, each from one skin to the other, a knob in the middle where the two hold each other
    for _ in range(4000):
        s, z = r.uniform(-300, 300), -2 - 86 * r.random()
        if min(((q - [s, z]) ** 2).sum(1)) > 9. ** 2 and all((s - u) ** 2 + (z - v) ** 2 > 21 ** 2 for u, v in a): a.append((s, z))
        if len(a) >= 44: break
    for s, z in a: t = np.linspace(0, 1, 15); lean = r.uniform(-3, 3); P = P_(s + lean * (t - .5) * 2 + .9 * np.sin(t * 6 + s), (t * 2 - 1) * (H0 + .5), z + .7 * np.cos(t * 5 + z)); line(P[:8], .50, lin('#e6b48a')); line(P[7:], .50, lin('#a9bdf0')); put('s1', P[7:8], turn(r, 1), lin('#e9d3c4'))
    # what sits on a bag: its pump, some thin ones; what holds it at the cell's skin
    for i, b4 in enumerate(B[(B[:, 2] > -62) & (B[:, 1] < 260)]):
        b, rb = b4[:3], b4[3]
        d = norm(r.normal(size=(160, 3)) * [1, 1, .8]); d = d[b[2] + rb * d[:, 2] < -.5]; sh = SH(b[None] + d * (rb + 4)); d = d[(np.abs(sh[1]) > H0 + FAT)]
        if len(d) < 40: continue
        put('turbine', b + d[0] * rb, to_way(d[:1], r), lin('#8fc4c6')); _stamp(G, lo, (b + d[0] * 30)[None], np.array([6.])); n = d[1:7]; put('l3', b + n * (rb + 1), turn(r, 6), lin('#a7b9e6') * r.uniform(.85, 1.05, (6, 1)))
        for v in d[20:20 + 16]: w = v; p = [b + v * (rb + .2)]; [(p.append(p[-1] + w * 1.1), None) for w in (norm(v + .35 * r.normal(size=3)) for _ in range(r.integers(4, 8)))]; line(p, .50, lin('#c3d0f2'))
    for s, zd in zip(*DOCK):
        for a in np.arange(4) * 1.571 + r.random(): b = np.array([np.cos(a), np.sin(a)]); t = np.linspace(0, 1, 12)[:, None]; u = P_(s + b[0] * (5 + 9 * t[:, 0]), H0 + FAT + 1.4 + 3.4 * t[:, 0], zd - 5 + b[1] * (5 + 9 * t[:, 0])); [line(u + .75 * np.stack([np.sin(t[:, 0] * 9 + f), np.cos(t[:, 0] * 9 + f), np.sin(t[:, 0] * 9 + f + 1)], 1), .55, lin(c)) for f, c in ((0, '#e8a4b0'), (3.1, '#a6c4ee'))]
    # the fine net of actin in the thorn, the same threads as in the pictures: each two strands wound about each other (strand)
    As = []
    for P in SECT.actin():
        P = P * 1e3; e = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; n = int(e[-1] / 2.75)
        if P[:, 2].mean() < -64 or n < 6: continue
        u = np.arange(n) * 2.75; p = np.stack([ndimage.gaussian_filter1d(np.interp(u, e, P[:, k]), 4., mode='nearest') for k in range(3)], 1); p[:, 2] = np.minimum(p[:, 2] - 4.5, -5.2); As.append((p, float(r.uniform(0, 6.28)), lin('#d29a58') * r.uniform(.92, 1.06))); _stamp(G, lo, p, np.full(n, 4.6))
    # the dense plate under the lower skin, thin and even, all along the active zone: upright rods that hold the receptors, a net lying across their feet, a few rings of CaMKII below it, and there it ends
    E_ = lambda s: S_(ACT + 14, ACT - 26, np.abs(s)); a = []
    for _ in range(26000):
        s, z = r.uniform(-ACT - 14, ACT + 14), .5 - 60 * r.random() ** 1.1
        if r.random() < E_(s) and all((s - u) ** 2 + (z - v) ** 2 > 5.6 ** 2 for u, v in a): a.append((s, z))
    a = np.array(a); say('rods', len(a)); feet = []
    for s, z in a: t = np.linspace(0, 1, 5); e = r.uniform(-3.4, 3.4); P = P_(s + e * t + .7 * np.sin(t * 4 + s), SK_ - .6 - r.uniform(11.5, 17.5) * (.45 + .55 * float(E_(s))) * t, z - 1.6 + 0 * t); line(P, r.uniform(1.15, 1.6), lin(PAL['rod'][r.integers(3)]) * r.uniform(.88, 1.05)); feet.append(P[-1])
    feet = np.array(feet); t = cKDTree(feet); d, i = t.query(feet, k=6)
    for a_ in range(len(feet)):
        for b_ in i[a_, 1:]:
            if b_ > a_ and r.random() < .72: P = np.linspace(feet[a_], feet[b_], 5); P[:, 1] -= np.sin(np.linspace(0, np.pi, 5)) * (1.0 + 4.6 * ((a_ * 7 + b_) % 4) / 3); line(P, 1.35 + .30 * ((a_ + 3 * b_) % 3), lin(PAL['felt'][(a_ + b_) % 3]) * r.uniform(.88, 1.08), .1)
    def crowd_(names, n, box, col, ok, most, dens=None):
        i = r.integers(len(names), size=n); s, h, z = r.uniform(*box[0], n), r.uniform(*box[1], n), box[2][1] - (box[2][1] - box[2][0]) * r.random(n); k = r.random(n) < dens(s, h) if dens else np.ones(n, bool); i, s, h, z = i[k], s[k], h[k], z[k]; P = P_(s, h, z); R = np.array([reach[m] for m in names])[i]; k = (P[:, 2] < -2. - .6 * R) & (np.where(h > 0, SECT.ending(*(P[:, :2].T * 1e-3).astype(F)), SECT.thorn(*(P[:, :2].T * 1e-3).astype(F))) < -.012); P, R, i = P[k], R[k], i[k]; keep_ = np.zeros(len(P), np.uint8); _seat(G, lo, P, R, ok, keep_, most); k = keep_ > 0; P, i, R = P[k], i[k], R[k]; c = np.array([lin(v) for v in col])[r.integers(len(col), size=len(P))] * np.exp(r.normal(0, .08, len(P)))[:, None]; q = turn(r, len(P))
        for j, m in enumerate(names): put(m, P[i == j], q[i == j], c[i == j])
        return len(P)
    Z = (-62, 1.); W = (-380, 380); globs = [f'l{i}' for i in range(9)] + ['p1433', 'cdk5']; small = [f's{i}' for i in range(5)] + ['ubiquitin']; deepish = lambda s, h: S_(0, 60, np.abs(h)) * .7 + .3
    N = [crowd_(['camk'], 900, ((-ACT + 20, ACT - 20), (SK_ - 37, SK_ - 31), Z), PAL['ring'], .95, .02, lambda s, h: .5 + 0 * s)]
    for box, col in (((H0 + FAT + 2, 420), PAL['up']), ((-420, SK_ - 26), PAL['low'])): N += [crowd_(['hsp90', 'pkm', 'calpain', 'camk', 'hsp90'], 300, (W, box, Z), col, 1.2, .01, deepish), crowd_(globs, 1500, (W, box, Z), col, 1.2, .01, deepish), crowd_(small, 1900, (W, box, Z), col, 1.2, .01, deepish)]
    say('the crowd', N); L = {n: np.concatenate(v) for n, v in L.items() if v}; L['lines'] = Li; L['strands'] = As; np.savez(FOLK, L=np.array(L, object)); return L
def strand(p, turn0, step=1.375, sides=8):
    """a thread of actin about its middle line p (a point every 2.75 nm, one ball of it each; from one to the next it turns by 167 degrees, so that two strands wind about each other every 36 nm): one closed, ridged skin:
    corners, ways, which corners make a face, and how far along (points of p)"""
    n = len(p); e = np.arange(n) * 2.75; u = np.arange(-2.2, e[-1] + 2.21, step); q = np.stack([np.interp(u, e, p[:, k]) for k in range(3)], 1); D = norm(np.gradient(p, axis=0)); D = norm(np.stack([np.interp(u, e, D[:, k]) for k in range(3)], 1)); q += D * np.where(u < 0, u, np.maximum(u - e[-1], 0))[:, None]; x = np.empty_like(D); x[0] = np.cross(D[0], np.eye(3)[np.argmin(np.abs(D[0]))])
    for i in range(len(D)): v = x[max(i - 1, 0)]; v = v - D[i] * (v @ D[i]); x[i] = v / np.linalg.norm(v)   # (the frame is carried along: one taken from a fixed axis spins where a thread runs along it, and the balls smear into a comb)
    y = np.cross(D, x)
    a = np.arange(sides) * 2 * np.pi / sides; R = _ridge(u, e, turn0, a); du = np.gradient(R, u, axis=0); da = (np.roll(R, -1, 1) - np.roll(R, 1, 1)) / (4 * np.pi / sides); o = x[:, None] * np.cos(a)[None, :, None] + y[:, None] * np.sin(a)[None, :, None]; w = -x[:, None] * np.sin(a)[None, :, None] + y[:, None] * np.cos(a)[None, :, None]; N = o - w * (da / np.maximum(R, .8))[..., None] - D[:, None] * du[..., None]; m = len(u)
    i, j = [v.ravel() for v in np.meshgrid(np.arange(m - 1), np.arange(sides), indexing='ij')]; k = (j + 1) % sides; A, B_, C, E = i * sides + j, i * sides + k, (i + 1) * sides + j, (i + 1) * sides + k; I = np.concatenate([np.stack([A, B_, C], 1), np.stack([B_, E, C], 1)]); caps = [np.stack([np.zeros(sides - 2, int), np.arange(2, sides), np.arange(1, sides - 1)], 1), (m - 1) * sides + np.stack([np.zeros(sides - 2, int), np.arange(1, sides - 1), np.arange(2, sides)], 1)]
    return (q[:, None] + o * R[..., None]).reshape(-1, 3), norm(N.reshape(-1, 3)), np.concatenate([I] + caps), np.repeat(np.clip(u / 2.75, 0, n - 1), sides)
@nb.njit(cache=True)
def _ridge(u, e, t0, a):
    """how far out the thread's skin is at each place along it and each way round: the farthest of its balls (2.35 wide, 1.6 off the middle), their seams filled"""
    R = np.zeros((len(u), len(a)))
    for i in range(len(u)):
        for j in range(len(a)):
            s = 0.
            for k in range(max(0, int(u[i] / 2.75) - 2), min(len(e), int(u[i] / 2.75) + 4)):
                h = u[i] - e[k]; g = a[j] - t0 - k * 2.909; b = 1.6 * np.cos(g); d = 2.35 ** 2 - h * h - (1.6 * np.sin(g)) ** 2
                if d > 0: s += (b + np.sqrt(d)) ** 5 if b + np.sqrt(d) > 0 else 0.
            R[i, j] = max(s ** .2, .5)
    return R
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
    for p, t0, col in L.get('strands', []):
        if (p[:, 0] > S.win[0]).any() and (p[:, 0] < S.win[1]).any() and (p[:, 1] > S.win[2]).any(): V_, N_, I_, _ = strand(p, t0); S.add(V_, N_, I_, col, 23)
    # the bags: those the cut goes through show their double skin and the messenger inside
    for b4 in B[(B[:, 2] > -64) & (B[:, 0] > S.win[0] - 22) & (B[:, 0] < S.win[1] + 22) & (B[:, 1] > S.win[2] - 22) & (B[:, 1] < S.win[3] + 22)]:
        b, Ro = b4[:3], b4[3]; Ri = Ro - 4.3; cut = b[2] > -.75 * Ro; c = lin('#a9b9de') * .74
        for R in ((Ro, Ri) if cut else (Ro,)):
            n = int(4 * np.pi * R * R / .84); i = np.arange(n) + .5; v = np.stack([np.cos(i * 2.39996) * np.sqrt(1 - (1 - 2 * i / n) ** 2), 1 - 2 * i / n, np.sin(i * 2.39996) * np.sqrt(1 - (1 - 2 * i / n) ** 2)], 1); p = b + v * R; g = (p[:, 2] < -.1) & ((v @ -VIEW > -.25) | cut); heads(S, p[g], c * r.uniform(.84, 1.06, (g.sum(), 1)) * (1 if R > Ro - 1 else .9), .56, sub)
            a1 = np.arccos(np.clip(b[2] / R, -1, 1)) if b[2] > -R else np.pi; r_ = R - .3 if R > Ro - 1 else R + .3; sgn = 1 if R > Ro - 1 else -1; f = lambda a, q: (lambda v: (b + v * r_, v * sgn))(np.stack([np.sin(q) * np.cos(a), np.sin(q) * np.sin(a), -np.cos(q)], 1)); g = grid(f, np.linspace(0, 2 * np.pi, 36 if S.plain else 72), np.linspace(.01, a1, 20 if S.plain else 40)); S.add(g[0] - [0, 0, .35], g[1], g[2], c * (.95 if S.plain else .5), 21)
        if cut:
            q0 = np.sqrt(max(.2, Ri ** 2 - b[2] ** 2)); q1 = np.sqrt(max(4., Ro ** 2 - b[2] ** 2)); g = grid(lambda a, q: (np.stack([b[0] + q * np.cos(a), b[1] + q * np.sin(a), 0 * a - 1.6], 1), np.tile([0, 0, 1.], (len(a), 1))), np.linspace(0, 2 * np.pi, 40 if S.plain else 90), np.array([q0 + .4, q1 - .4])); S.add(*g, lin('#8a90ab') * .5, 22); n = int(2 * np.pi * q1 / .62); a = np.repeat(np.arange(n) / n * 2 * np.pi, 2); e = np.tile([0, 1], n); t = np.linspace(0, 1, 4)[None]; m_ = (q0 + q1) / 2; q = np.where(e[:, None], q1 - .5 - t * (q1 - .5 - m_ - .1), q0 + .5 + t * (m_ - .1 - q0 - .5)); an = a[:, None] + .010 * np.sin(t * 5 + a[:, None] * 90); u = np.stack([b[0] + q * np.cos(an), b[1] + q * np.sin(an), np.repeat(-.35 - .4 * (np.arange(len(a)) % 3)[:, None], 4, 1)], 2).reshape(-1, 3); S.lines((u, np.arange(0, len(u) + 1, 4), np.full(len(u), .20)), 5, lin('#9aa0bd') * r.uniform(.8, 1.1, (len(a), 1)), 22)
            if S.plain and S.rough_: g = grid(lambda a, q: (np.stack([b[0] + q * np.cos(a), b[1] + q * np.sin(a), -1.6 - .5 * r.random(len(a))], 1), norm(np.c_[r.normal(0, .5, (len(a), 2)), np.ones(len(a))])), np.linspace(0, 2 * np.pi, 40), np.linspace(.1, max(q0 - 1.3, 1.), 12)); S.add(*g, lin('#f3b04c') * r.uniform(.55, 1.12, (len(g[0]), 1)), 21); continue
            q = np.stack(np.meshgrid(*[np.arange(-10, 11)] * 3, indexing='ij'), -1).reshape(-1, 3) * 1.62; q[:, 0] += .81 * (np.round(q[:, 1] / 1.62) % 2); q = q + r.normal(0, .26, q.shape); p = b + q; g = (np.linalg.norm(q, axis=1) < Ri - 1.5) & (p[:, 2] < -.6 - 2.2 * r.random(len(p))) & (p[:, 2] > -11) & (r.random(len(p)) < .92); heads(S, p[g], lin('#f3b04c') * r.uniform(.75, 1.12, (g.sum(), 1)), .74, 0 if S.plain else sub + 1)
def far_of(h): return np.where((np.abs(h) < H0 + 1)[:, None], FAR[1], np.where((h > 0)[:, None], FAR[2], FAR[0])).astype(F)   # (what lies far behind goes into a haze of its own side's colour: the ground of the drawn section)
FAR = np.array([SECT.GOLD * .84, lin('#cdbcae') * .46, SECT.BLUE * .84], F)
def haze_t(z): return .94 * S_(-5, -50, z)
def cleft(k, px=1152, ss=2, ao=32, keys=12):
    """plate K: all that stands about the gap, cut open and lit; plate L: the same without what are bodies there (br_near.py), deep and soft. Over the drawn section (br_sect.py paint) -> $BR_WORK/pl_<k>.npz"""
    x, y, w, h = SECT.PLATES['K']; pl = Plate(x * 1e3, y * 1e3, w * 1e3, h * 1e3, px, 0.); S = Soup(); S.plain = True; S.rough_ = False; r = rng(3); S.win = (pl.x - pl.w / 2 - 14, pl.x + pl.w / 2 + 14, pl.y - pl.h / 2 - 14, pl.y + pl.h / 2 + 28); L = folk(); B = bags()
    film(os.path.join(HERE, '..', '..', 'data', 'br_syn.bin'), arrays={'mid': mid().astype(np.float32).ravel(), 'rec': L['rec'].astype(np.float32).ravel()}, meta={'gap': 2 * H0})
    if k == 'L': import br_near; L, B = br_near.behind(L)
    sa, sb = -345., 345.
    if k == 'K':
        for sg, col, tail in ((1, '#cdd7ef', '#8a90ab'), (-1, '#f3dfc1', '#b4977a')):
            for h_, o in ((H0 + FAT, 1), (H0, -1)): g = grid(lambda a, b: (P_(a, np.full(len(a), sg * h_), b), np.stack([*M(a, 0 * a)[2:], 0 * a], 1) * sg * o), np.arange(sa, sb, 4.), np.arange(-64, .5, 4.) - .3); S.add(*g, lin(col) * .9, 21)
            g = grid(lambda a, b: (P_(a, sg * b, np.full(len(a), -.2)), np.tile([0, 0, 1.], (len(a), 1))), np.arange(sa, sb, 4.), np.array([H0, H0 + FAT])); S.add(*g, lin(tail) * .62, 22)
    L = dict(L); rec = L.pop('rec')
    if k == 'K':   # (the bag that opens and the receptors under it stand in the story itself: here they are at rest)
        for n, m in (('ampa', 0), ('nmda', 1)): q = rec[rec[:, 3] == m]; q = np.concatenate([q[:, :3], q[:, 4:], np.broadcast_to(lin('#d6869c' if m else '#f0b096'), (len(q), 3))], 1); L[n] = np.concatenate([L[n], q]) if n in L else q
        B = np.concatenate([B, np.r_[P_(*POCKET, 0)[:2], 0., 20.2][None]])
    crammed(S, L, B, 'I', 0, r); S.done(); say(f'plate {k}: {len(S.I) / 1e6:.1f} M triangles')
    def depth(c, P, h_): t = haze_t(P[:, 2])[:, None].astype(F); return c * (1 - t) + far_of(SH(P)[1]) * t
    def none(c, X, Y, ok): P = np.stack([X, Y, 0 * X], 1)[~ok]; c[~ok] = far_of(SH(P)[1]) if len(P) else 0; return c
    c = render(S, pl, ss=ss, ao=ao, post=none, reach=9., lift=.5, keys=keys, thin=1.6, haze=depth, back=400., far=70.)[0]
    n = SECT.PX; up = lambda a: np.stack([np.asarray(Image.fromarray(a[..., i]).resize((n, n * a.shape[0] // a.shape[1]), Image.BICUBIC)) for i in range(3)], -1); c = np.clip(up(c), 0, 1); X, Y = SECT.grid('K', SECT.PLATES['K'][2] / n); m = min(len(c), len(X)); c, X, Y = c[:m], X[:m], Y[:m]; under = np.load(os.path.join(WORK, 'pl_K0.npz'))['c'][:m].astype(F); dT, dE, h_ = SECT.thorn(X, Y), SECT.ending(X, Y), SECT.over(X, Y); s_ = np.abs(X + .035)
    a = np.maximum(np.clip(-(np.minimum(dT, dE) + .0052) / .0012, 0, 1), np.clip((.0155 - np.abs(h_)) / .001, 0, 1) * S_(.0265, .0222, dT + dE)); a = (a * S_(.0, .003, SECT.sac(X, Y)) * S_(.412, .33, s_) * S_(.392, .32, np.abs(Y)))[..., None]; g = SECT._g; c = c * (.965 + .055 * g[0](X, Y, 60.) + .050 * g[1](X, Y, 150.) + .045 * g[0](X + .2, Y, 420.))[..., None]; c = under * (1 - a) + c * a   # (the fluid's own fine grain, as in the drawing; at its rim it is the plain drawing again)
    if k == 'L': e = br_near.within(np.stack([X.ravel(), Y.ravel()], 1) * 1e3).reshape(X.shape); b = S_(.97, .86, e)[..., None]; soft = np.stack([ndimage.gaussian_filter(c[..., i], 4) for i in range(3)], -1); far = far_of(h_.ravel() * 1e3).reshape(*X.shape, 3); far = np.stack([ndimage.gaussian_filter(far[..., i], (5, 0)) for i in range(3)], -1); far = far * (1 + .06 * g[0](X, Y, 60.) + .05 * g[1](X, Y, 150.) + .05 * g[0](X + .2, Y, 420.))[..., None]; K_ = np.load(os.path.join(WORK, 'pl_K.npz'))['c'][:m].astype(F); c = K_ * (1 - b) + (soft * .78 + far * .22) * b
    o = {'c': np.clip(c, 0, 1).astype(np.float16)}
    if k == 'L': o['deep'] = .078   # (behind the bodies; round them it comes up to the cut: br_sect.py, write)
    np.savez(os.path.join(WORK, f'pl_{k}.npz'), **o); Image.fromarray((np.sqrt(np.clip(c, 0, 1)) * 255 + .5).astype(np.uint8)).save(os.path.join(WORK, f'pl_{k}.png'))
if __name__ == '__main__': [cleft(k) for k in (sys.argv[1:] or 'KL')]
