"""data/entry.bin: what stands in the scene "entry" (sets/entry.js), from Protein Data Bank entries, in nanometres.

  8QMO  the AH receptor's PAS-B domain with benzo(a)pyrene in its pocket, held by two HSP90 and by XAP2 (Kwong et al. 2024)
  8XS8  the AH receptor and ARNT on their stretch of DNA, benzo(a)pyrene in the pocket (Diao et al. 2024/25)
  5FLM  RNA polymerase II as it reads a gene (Bernecky et al. 2016)
  4CSK, 4PYP  a water channel and a sugar transporter, as they stand in a membrane
  1A..  a few of a cell's commonest proteins for the crowd behind

A surface is where a sum of soft balls, one an atom, falls to 1: every atom still shows, nothing is spiky. Light is baked twice into a protein that lets go of others: with them
beside it and alone (aKind). Run: python entry.py [part ...] (see kit.py; EXPO_PDB: the folder with the .cif files; parts are kept in EXPO_CACHE and only made anew when named).
"""
import sys, os, pickle, urllib.request
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gemmi
from scipy import ndimage
from kit import *
from fut import write, KEY

PDB = os.environ.get('EXPO_PDB', 'pdb'); CACHE = os.environ.get('EXPO_CACHE', 'cache'); os.makedirs(CACHE, exist_ok=True)
def cif(n):
    p = os.path.join(PDB, n + '.cif')
    if not os.path.exists(p): urllib.request.urlretrieve('https://files.rcsb.org/download/' + n + '.cif', p)
    s = gemmi.read_structure(p); s.setup_entities(); return s
class Atoms:
    """x (nm), chain, residue number, atom name, residue name, element"""
    def __init__(s, x, c, r, n, m, e): s.x, s.c, s.r, s.n, s.m, s.e = x, c, r, n, m, e
    def __getitem__(s, k): return Atoms(s.x[k], s.c[k], s.r[k], s.n[k], s.m[k], s.e[k])
    def __len__(s): return len(s.x)
    def at(s, Q, t=0, c=0): return Atoms((s.x - c) @ np.asarray(Q).T + t, s.c, s.r, s.n, s.m, s.e)
SKIP = {'HOH', 'MG', 'MOO', 'K', 'NA', 'CL', 'ZN', 'GOL', 'SO4', 'DTT', 'CA'}
def atoms(n, model=0):
    X, C, R, N, M, E = [], [], [], [], [], []
    for ch in (cif(n) if isinstance(n, str) else n)[model]:
        for r in ch:
            if r.name in SKIP: continue
            for a in r:
                if a.element == gemmi.Element('H') or (a.altloc not in ('\0', 'A')): continue
                X.append(a.pos.tolist()); C.append(ch.name); R.append(r.seqid.num); N.append(a.name); M.append(r.name); E.append(a.element.name)
    return Atoms(np.array(X) / 10, np.array(C), np.array(R), np.array(N), np.array(M), np.array(E))
PI = np.pi
RAD = {'C': .185, 'N': .165, 'O': .16, 'S': .19, 'P': .19}

@numba.njit(cache=True, fastmath=True)
def _splat(G, X, r, lo, h, B, cut):
    n0, n1, n2 = G.shape
    for a in range(len(X)):
        R = r[a] * cut; c0 = (X[a, 0] - lo[0]) / h; c1 = (X[a, 1] - lo[1]) / h; c2 = (X[a, 2] - lo[2]) / h; k = R / h
        for i in range(max(0, int(c0 - k)), min(n0, int(c0 + k) + 2)):
            for j in range(max(0, int(c1 - k)), min(n1, int(c1 + k) + 2)):
                for l in range(max(0, int(c2 - k)), min(n2, int(c2 + k) + 2)):
                    d = ((i - c0) ** 2 + (j - c1) ** 2 + (l - c2) ** 2) * h * h / (r[a] * r[a])
                    if d < cut * cut: G[i, j, l] += np.exp(-B * (d - 1))
def cloud(A, B, h, lo=None, n=None, grow=1.0):
    r = np.array([RAD.get(e, .19) for e in A.e]) * grow; cut = np.sqrt(1 + 6.5 / B)
    if lo is None: lo = A.x.min(0) - .75; n = np.ceil((A.x.max(0) + .75 - lo) / h).astype(int) + 1
    G = np.zeros(n, F); _splat(G, A.x.astype(np.float64), r, np.asarray(lo, np.float64), h, B, cut); return G, np.asarray(lo)

def skin(A, tris, B=1.6, h=.06, hollow=False, grow=1.0, soft=.42, nsoft=0):
    """A molecule's surface. hollow: its inner pockets stay (else they are filled: nobody sees them). What is finer than its triangles can show is smoothed away first (soft: of
    their sides), so that no surface looks crumpled."""
    G, lo = cloud(A, B, h, grow=grow)
    if not hollow: full = ndimage.binary_fill_holes(G > 1); G = np.where(full & (G <= 1.05), F(1.6), G)
    S = np.log(np.maximum(G, 1e-4)); S = np.clip(S, -3, 3).astype(F)
    v, f, _, _ = measure.marching_cubes(S, 0.0, spacing=(h,) * 3, allow_degenerate=False); side = float(np.sqrt(measure.mesh_surface_area(v, f) / tris * 2.31))
    if soft: S = ndimage.gaussian_filter(S, soft * side / h); v, f, _, _ = measure.marching_cubes(S, 0.0, spacing=(h,) * 3, allow_degenerate=False)
    m = Mesh(v + lo, f, np.zeros_like(v)); L = ndimage.gaussian_filter(S, max(.7, nsoft * side / h))   # (nsoft: the light sees a calmer shape still, for what stands in the haze)
    def nrm(P):
        q = (P - lo) / h; g = np.stack([ndimage.map_coordinates(L, (q + d).T, order=1) - ndimage.map_coordinates(L, (q - d).T, order=1) for d in np.eye(3) * .8], 1); return norm(-g).astype(F)
    m.nrm = nrm(m.pos); n0 = m.tris; m = pieces(m, 200 if hollow else max(200, n0 // 40)); m = simplify(m, tris)
    a, b, c = (m.pos[m.idx[:, k]] for k in range(3)); w = (np.cross(b - a, c - a) * m.nrm[m.idx].mean(1)).sum(1)
    if (w < 0).mean() > .5: m.idx = m.idx[:, ::-1].copy()
    m.nrm = nrm(m.pos); say(f'   {len(A)} atoms, {n0} -> {m.tris} triangles'); return m

TONE = {'C': 1.0, 'N': .93, 'O': .90, 'S': 1.12, 'P': .95}   # (each element a shade of its molecule's one colour)
def paint(m, A, col, amount=1.0, rough=.52):
    """col: a hex, or a function of the atoms giving one a row"""
    d, i = cKDTree(A.x).query(m.pos, k=4); w = np.exp(-(d / .16) ** 2) + 1e-6; w /= w.sum(1, keepdims=True); base = np.array([lin(col)] * len(A)) if isinstance(col, str) else col(A)
    tone = np.array([TONE.get(e, 1) for e in A.e]); base = base * (1 + (tone - 1) * amount)[:, None]; c = (base[i] * w[..., None]).sum(1); n = Noise(5); c = c * (1 + .07 * n.fbm(m.pos, .7, 2))[:, None]
    m.set(col=np.clip(c, 0, 1), rough=rough); return m
ROLL_D = np.radians(-28)                                          # the DNA lies aslant, from the upper left to the lower right (sets/entry.js turns the model so): the light is baked for that
KEY_D = np.array([[np.cos(ROLL_D), np.sin(ROLL_D), 0], [-np.sin(ROLL_D), np.cos(ROLL_D), 0], [0, 0, 1]]) @ KEY
def light(m, others=(), rays=128, reach=1.6, soft=.3, key=KEY, calm=2):
    s = Scene([m, *others]); bake(m, s, key, rays=rays, reach=reach, soft=soft, thick=.5, eps=.004, key_rays=24 if calm < 3 else 64); even(m, 'ao', calm // 2); even(m, 'key', calm); m.at.pop('sky', None); m.at.pop('thin', None); return m
def twice(m, others, **o):
    """The light with the others beside it (in ao, key) and alone (in the free bytes)."""
    light(m, (), **o); a, k = m.at['ao'], m.at['key']; light(m, others, **o); m.set(kind=np.stack([a * 255, k * 255, np.zeros(len(a)), np.zeros(len(a))], 1)); return m

def kabsch(P, Q):
    """R, t: R p + t lies on q"""
    a, b = P.mean(0), Q.mean(0); u, _, vt = np.linalg.svd((P - a).T @ (Q - b)); d = np.sign(np.linalg.det(vt.T @ u.T)); R = vt.T @ np.diag([1, 1, d]) @ u.T; return R, b - R @ a
def quat(R):
    from scipy.spatial.transform import Rotation; return [round(float(x), 6) for x in Rotation.from_matrix(R).as_quat()]
def pose(L):
    """How the story's own benzo(a)pyrene (heroes.py) lies on the one measured: a turn, a place."""
    from rdkit import Chem; from fut import load
    M = load('heroes')[0]['bap']; Y = np.array(M['x'])[:M['heavy']] * M['r'] / 10; ref = Chem.MolFromSmiles('c1ccc2c(c1)cc1ccc3cccc4ccc2c1c34')
    q = Chem.RWMol(); [q.AddAtom(Chem.Atom(6)) for _ in L.x]; D = np.linalg.norm(L.x[:, None] - L.x[None], axis=2)
    for i in range(len(L)):
        for j in range(i):
            if D[i, j] < .165: q.AddBond(i, j, Chem.BondType.SINGLE)
    plain = Chem.RWMol(); [plain.AddAtom(Chem.Atom(6)) for _ in ref.GetAtoms()]; [plain.AddBond(b.GetBeginAtomIdx(), b.GetEndAtomIdx(), Chem.BondType.SINGLE) for b in ref.GetBonds()]
    hit = q.GetMol().GetSubstructMatch(plain.GetMol()); assert len(hit) == 20, 'the ligand is not the molecule'
    R, t = kabsch(Y, L.x[list(hit)]); say('   benzo(a)pyrene laid on the measured one: %.3f nm off' % np.sqrt(((Y @ R.T + t - L.x[list(hit)]) ** 2).sum(1).mean())); return R, t

# ================================================================ in the cytosol: 8QMO ==
OUT = np.array([.20, -.94, -.20]); OUT /= np.linalg.norm(OUT)     # the way out of the pocket where its wall is thinnest and only the receptor's own (1 nm)
COL = dict(ha='#5f7f9e', hb='#7f9bb4', xap='#b98a7a', ahr='#3f9c92', arnt='#8a76b8', pol='#8c9a7c', dna='#e9c48f', dnb='#d3a468')
def hold_frame():
    A = atoms('8QMO'); L = A[A.m == 'W62']; o = L.x.mean(0); mid = lambda c: A.x[A.c == c].mean(0) - o
    up = mid('A') + mid('B') - mid('C') * .8; up = up * 1.0; z = OUT; y = up - z * (up @ z); y /= np.linalg.norm(y); x = np.cross(y, z); Q = np.stack([x, y, z]); return A, L, o, Q
ROLL = float(os.environ.get('ROLL', '-32'))
def hold():
    A, L, o, Q = hold_frame(); a = np.radians(ROLL); Q = np.array([[np.cos(a), -np.sin(a), 0], [np.sin(a), np.cos(a), 0], [0, 0, 1]]) @ Q; A = A.at(Q, 0, o); L = L.at(Q, 0, o); return A, L

def part_hold():
    A, L = hold(); P = {k: A[(A.c == c) & (A.m != 'W62')] for k, c in (('ha', 'A'), ('hb', 'B'), ('xap', 'C'), ('ahr', 'D'))}
    M = {k: skin(P[k], n, B, h, k == 'ahr', soft=q) for k, n, B, h, q in (('ha', 21000, 1.1, .08, .75), ('hb', 14000, 1.1, .08, .62), ('xap', 8000, 1.2, .07, .5), ('ahr', 14000, 1.7, .05, .42))}   # (the first fills half the picture over the pocket: it is the finest)
    for k in M: paint(M[k], P[k], COL[k])
    for k in M: twice(M[k], [M[j] for j in M if j != k], rays=160, soft=.3 if k == 'ahr' else .75, calm=2 if k == 'ahr' else 6)
    R, t = pose(L)
    # the receptor's own matter as a small block of numbers, for the cut face over the pocket: 0 outside, 128 its skin, 255 deep in; the pocket itself is empty
    h = .055; lo = np.array([-2.2, -2.2, -1.0]); n = np.array([80, 80, 60]); G, _ = cloud(P['ahr'], 1.7, h, lo, n); V = np.clip(128 + 55 * np.log(np.maximum(G, 1e-4)), 0, 255).astype(np.uint8)
    say('   middles: ' + ' '.join(f"{k} {P[k].x.mean(0).round(1)}" for k in P)); return dict(mesh=M, bap=dict(q=quat(R), p=np.round(t, 4).tolist()), vol=dict(a=V.transpose(2, 1, 0), lo=lo.tolist(), h=h, n=n.tolist()), mid={k: np.round(P[k].x.mean(0), 3).tolist() for k in P})

# ================================================================ on the DNA: 8XS8 ==
def pairs(A, cs='CD', n=21):
    """Each base pair's own frame: its middle on the helix's axis, x to the wide groove, y from strand to strand, z along"""
    g = lambda c, r, a: A.x[(A.c == c) & (A.r == r) & (A.n == a)][0]; ring = ('N1', 'C2', 'N3', 'C4', 'C5', 'C6'); fr = []
    for i in range(1, n + 1):
        j = n + 1 - i; p, q = g(cs[0], i, "C1'"), g(cs[1], j, "C1'"); R = np.array([g(cs[0], i, a) for a in ring] + [g(cs[1], j, a) for a in ring]); m = R.mean(0); z = np.linalg.svd(R - m)[2][2]; fr.append([p, q, m, z])
    d = fr[-1][2] - fr[0][2]; out = []
    for p, q, m, z in fr:
        z = z * np.sign(z @ d); y = p - q; y -= z * (y @ z); y /= np.linalg.norm(y); x = np.cross(y, z); assert (m - (p + q) / 2) @ x > 0; out.append((np.stack([x, y, z], 1), (p + q) / 2 + x * .248))   # (the bases lie on the wide groove's side of the line between the sugars)
    return out
RISE, TWIST, UNIT = .338, 720 / 21, 21
def ideal():
    """B-DNA as a fibre: every nucleotide the mean of the crystal's own, in its base pair's frame, set 0.338 nm and 34.3 degrees on (21 pairs: just two turns). Rows: pair, strand."""
    A = atoms('8XS8'); fr = pairs(A); got = {}
    for i in range(4, 17):
        Q, o = fr[i]
        for s, c, r in ((0, 'C', i + 1), (1, 'D', 21 - i)):
            q = A[(A.c == c) & (A.r == r)]; X = (q.x - o) @ Q
            if s: X = X * np.array([1, -1, -1])            # (the two strands are one another turned over: about the line across the pair)
            kind = 'R' if q.m[0] in ('DA', 'DG') else 'Y'
            for a, x, e in zip(q.n, X, q.e): got.setdefault((kind, a, e), []).append(x)
    n = max(len(v) for (k, a, e), v in got.items() if a == "C1'"); mean = {k: np.mean(v, 0) for k, v in got.items() if len(v) >= 4}; seq = 'CATCGGGCATCGCGTGACAAG'; X, C, R, N, E = [], [], [], [], []
    for i in range(-UNIT, 2 * UNIT):
        a = np.radians(TWIST * i); Q = np.array([[np.cos(a), -np.sin(a), 0], [np.sin(a), np.cos(a), 0], [0, 0, 1]])
        for s in (0, 1):
            kind = ('R' if seq[i % UNIT] in 'AG' else 'Y') if s == 0 else ('Y' if seq[i % UNIT] in 'AG' else 'R')
            for (k, nm, e), x in mean.items():
                if k != kind: continue
                y = x * np.array([1, -1, -1]) if s else x; X.append(Q @ y + [0, 0, RISE * i]); C.append('CD'[s]); R.append(i); N.append(nm); E.append(e)
    return Atoms(np.array(X), np.array(C), np.array(R), np.array(N), np.array(['DN'] * len(X)), np.array(E))
BACK = {'P', 'OP1', 'OP2', "O5'", "C5'", "C4'", "O4'", "C3'", "O3'", "C2'", "C1'"}
def dna_col(A):
    a, b, c = lin(COL['dna']), lin(COL['dnb']), lin('#f1e4c6'); return np.array([(a if ch == 'C' else b) if n in BACK else c for ch, n in zip(A.c, A.n)])
def cut_mesh(m, ok):
    m.idx = m.idx[ok[m.idx].any(1)]; return tidy(m)
def grip_frame():
    """The crystal turned as we look at it: the DNA along x (its bend to the left), the pair over it. o: the middle of the pair of bases in the middle"""
    A = atoms('8XS8'); fr = pairs(A); d = np.mean([f[0][:, 2] for f in fr[7:14]], 0); d /= -np.linalg.norm(d); o = fr[10][1]; P = A[(A.c == 'A') | (A.c == 'B')]; p = P.x.mean(0) - o; p -= d * (p @ d); p /= np.linalg.norm(p); return A, fr, o, np.stack([d, p, np.cross(d, p)])
def part_grip():
    A, fr, o, Q = grip_frame(); A = A.at(Q, 0, o); fr = [(Q @ q, Q @ (c - o)) for q, c in fr]; P = dict(ahrd=A[(A.c == 'B') & (A.m != 'W62')], arnt=A[A.c == 'A'], dnc=A[(A.c == 'C') | (A.c == 'D')])
    M = dict(ahrd=skin(P['ahrd'], 11000, 1.5, .055, True), arnt=skin(P['arnt'], 9500, 1.3, .06))
    paint(M['ahrd'], P['ahrd'], COL['ahr']); paint(M['arnt'], P['arnt'], COL['arnt'])
    # the thread goes on to both sides as B-DNA: the unit's first pairs laid on the crystal's last ones, its last on the first
    I = ideal(); it = lambda i: np.array([np.stack([np.cos(np.radians(TWIST * i)), np.sin(np.radians(TWIST * i)), 0 * i], -1), np.stack([-np.sin(np.radians(TWIST * i)), np.cos(np.radians(TWIST * i)), 0 * i], -1), np.zeros((len(i), 3)) + [0, 0, 1]])
    def lay(ix, iy):                                         # (the frames' middles and arms: four points a pair)
        S, T = [], []
        for a, b in zip(ix, iy):
            t = np.radians(TWIST * b); q = np.array([[np.cos(t), -np.sin(t), 0], [np.sin(t), np.cos(t), 0], [0, 0, 1]]); c = np.array([0, 0, RISE * b]); W, w = fr[a]
            for v in ([0, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1]): S.append(q @ v + c); T.append(W @ v + w)
        return kabsch(np.array(S), np.array(T))
    up = lay([17, 18, 19, 20], [-4, -3, -2, -1]); down = lay([0, 1, 2, 3], [21, 22, 23, 24])
    # (the crystal's piece gets a few pairs of what follows on either side, so that its surface runs on, and is cut where the next one begins)
    more = lambda k, a, b: I[(I.r >= a) & (I.r < b)].at(k[0], k[1]); E = [P['dnc'], more(up, -2, 6), more(down, UNIT - 6, UNIT + 2)]; E = Atoms(*(np.concatenate([getattr(e, q) for e in E]) for q in 'xcrnme'))
    m = skin(E, 7200, 2.0, .045); paint(m, E, dna_col, .5); zu, zd = (((m.pos - k[1]) @ k[0][:, 2]) / RISE for k in (up, down)); M['dnc'] = cut_mesh(m, (zu < -.35) & (zd > UNIT - .65)); say('   the crystal\'s piece:', M['dnc'].tris)
    uni = []
    for k, tris, B, h in (('dna', 3600, 2.0, .045), ('dnaf', 900, 1.4, .06)):
        whole = I[(I.r >= -4) & (I.r < UNIT + 4)]; m = skin(whole, int(tris * 29 / 21), B, h); paint(m, whole, dna_col, .5); light(m, rays=128, reach=1.2); m.set(key=1.0); z = m.pos[:, 2] / RISE; m = cut_mesh(m, (z > -.45 - .1) & (z < UNIT - .55 + .1)); say(f'   {k}: {m.tris} triangles'); M[k] = m; uni.append(k)
    st = lambda R, t: Mesh((M['dna'].pos @ R.T + t), M['dna'].idx, M['dna'].nrm @ R.T)
    U, D = st(*up), st(*down); every = [M['ahrd'], M['arnt'], M['dnc'], U, D]
    for k in ('ahrd', 'arnt', 'dnc'): twice(M[k], [m for m in every if m is not M[k] and not (k == 'dnc' and m in (U, D))], rays=128, key=KEY_D)
    # where the receptor stands when it comes from its minders: its PAS-B laid on the one of 8QMO (the numbers of the two differ by two)
    H, _ = hold(); ca = lambda S, c: {r: x for r, x in zip(S.r[(S.c == c) & (S.n == 'CA')], S.x[(S.c == c) & (S.n == 'CA')])}; a, b = ca(P['ahrd'], 'B'), ca(H, 'D'); k = [r for r in a if 283 <= r <= 393 and r + 2 in b]; R, t = kabsch(np.array([a[r] for r in k]), np.array([b[r + 2] for r in k])); say('   PAS-B of 8XS8 on that of 8QMO: %.3f nm off, %d residues' % (np.sqrt(((np.array([a[r] for r in k]) @ R.T + t - np.array([b[r + 2] for r in k])) ** 2).sum(1).mean()), len(k)))
    rb, tb = pose(A[A.m == 'W62']); say('   middles', {k: P[k].x.mean(0).round(1) for k in P})
    return dict(mesh=M, bap=dict(q=quat(rb), p=np.round(tb, 4).tolist()), back=dict(q=quat(R), p=np.round(t, 4).tolist()), up=dict(q=quat(up[0]), p=np.round(up[1], 4).tolist()), down=dict(q=quat(down[0]), p=np.round(down[1], 4).tolist()), unit=round(UNIT * RISE, 4))

# ================================================================ the gene is read: 5FLM ==
def part_read():
    """RNA polymerase II, the DNA it comes to along x (it moves towards +x), its cleft's DNA left out: the set's own thread goes through"""
    A = atoms('5FLM'); g = lambda c, r: A.x[(A.c == c) & (A.r == r)].mean(0); T = A[A.c == 'T']; R = sorted(set(T.r))
    # the hybrid's middle and the way downstream: the template's low numbers lie ahead (the RNA grows towards them)
    rna = A[A.c == 'P']; r1 = g('P', 20); ahead = np.mean([g('T', r) for r in (1, 2, 3, 4)] + [g('N', r) for r in (36, 37, 38, 39)], 0); near = np.mean([g('T', r) for r in (12, 13, 14)], 0); back = np.mean([g('T', r) for r in (34, 35, 36, 37, 38)] + [g('N', r) for r in (2, 3, 4, 5, 6)], 0)
    d = ahead - near; d /= np.linalg.norm(d); u = back - r1; u /= np.linalg.norm(u); say('   bend of the DNA in it: %.0f degrees' % np.degrees(np.arccos(-d @ u)))
    x = d - u; x /= np.linalg.norm(x); y = d + u; y -= x * (y @ x); y /= np.linalg.norm(y); Q = np.stack([x, y, np.cross(x, y)]); A = A.at(Q, 0, r1); P = A[~np.isin(A.c, ['N', 'T', 'P'])]
    m = skin(P, 14000, .75, .13, grow=1.05, soft=.55); paint(m, P, COL['pol'], .6); light(m, rays=128, reach=3, key=KEY_D * [1, -1, -1])   # (the set turns it over about x)
    v = lambda p: np.round(Q @ (p - r1), 2).tolist(); return dict(mesh=dict(pol=m), ahead=v(ahead), back=v(back), rna=[np.round(A.x[(A.c == 'P') & (A.r == r)].mean(0), 2).tolist() for r in range(7, 21)])

# ================================================================ the cell's skin ==
def chain(n, x0, y0, z0, kink=None, side=1):
    P = []; x, y = x0, y0
    for i in range(n):
        P.append([x + side * (.044 if i % 2 else -.044), y, z0 + (.03 if i % 2 else -.03)]); y -= .093
        if kink and i == kink: x += .10 * side
    return P
def lipid_atoms():
    """A common one, POPC: a head of choline and phosphate, glycerol, two tails of 16 and 18 carbons; y up out of the membrane, 0 its middle. Laid out by hand: the head at bond lengths, the tails as short as they are in a warm skin, where they are never straight (they end in the middle of it); the set bends them"""
    at = []; add = lambda e, *p: at.append((e, p))
    hx = [(.0, 1.93, 0)]; add('P', 0, 1.93, 0); [add('O', *p) for p in ((.13, 1.99, .07), (-.12, 2.0, .08), (.05, 1.80, .09), (-.03, 1.88, -.15))]
    add('C', .06, 1.90, -.27); add('C', .10, 2.04, -.33); add('N', .10, 2.19, -.30); [add('C', *p) for p in ((.23, 2.24, -.25), (.07, 2.28, -.42), (-.01, 2.22, -.20))]
    add('C', .02, 1.66, .10); add('C', .10, 1.56, .01); add('C', -.05, 1.60, .20)
    add('O', .22, 1.52, .04); add('C', .25, 1.41, -.03); add('O', .20, 1.40, -.15); add('O', -.17, 1.55, .17); add('C', -.24, 1.45, .10); add('O', -.21, 1.44, -.02)
    a = chain(15, .27, 1.29, 0); b = chain(17, -.29, 1.33, .06, 8, -1); L = [('C', p) for p in a] + [('C', p) for p in b]; n = len(at); at += L
    return Atoms(np.array([p for _, p in at], float), np.array(['H'] * n + ['1'] * 15 + ['2'] * 17), np.arange(len(at)), np.array(['x'] * len(at)), np.array(['LIP'] * len(at)), np.array([e for e, _ in at])), n
def lipid_col(A):
    k = {'P': lin('#c7b7a0'), 'N': lin('#6f93ab'), 'O': lin('#b9a58c')}; return np.array([lin('#dfc583') if c in '12' else k.get(e, lin('#7f9fb0') if y > 1.95 else lin('#c4b48a')) for c, e, y in zip(A.c, A.e, A.x[:, 1])])
def ring(m, n=6, d=.80, front=True):
    o = []
    for i in range(n):
        a = 2 * np.pi * i / n; p = np.array([d * np.cos(a), 0, d * np.sin(a)])
        if front and p[2] > .3: continue
        o.append(Mesh(m.pos + p, m.idx, m.nrm))
    return o
def part_skin():
    A, n = lipid_atoms(); B = Atoms(A.x, A.c, A.r, A.n, A.m, A.e); M = {}
    def kinds(m):
        d, i = cKDTree(A.x).query(m.pos); t = np.array([0 if c == 'H' else int(c) for c in A.c])[i]; u = np.where(t > 0, np.clip((1.36 - m.pos[:, 1]) / 1.6, 0, 1), 0); m.set(kind=np.stack([u * 255, t * 100, np.zeros(len(u)), np.zeros(len(u))], 1)); return m
    for k, t in (('lipid', 900), ('lip2', 380)): m = skin(B, t, 2.0, .025, grow=.97, soft=.36); paint(m, B, lipid_col, .3, .45); light(m, ring(m), rays=160, reach=1.0, calm=4); M[k] = kinds(m)   # (the row we see cut, and the one behind it)
    H = A[A.x[:, 1] > .75]; m = skin(H, 108, .8, .05, grow=1.18, soft=.6); paint(m, H, lipid_col, .3, .45); light(m, ring(m, front=False), rays=160, reach=1.0); M['head'] = kinds(m)
    from rdkit import Chem; from rdkit.Chem import AllChem
    q = Chem.AddHs(Chem.MolFromSmiles('C[C@H](CCCC(C)C)[C@H]1CC[C@@H]2[C@@]1(CC[C@H]3[C@H]2CC=C4[C@@]3(CC[C@@H](C4)O)C)C')); AllChem.EmbedMolecule(q, randomSeed=5); AllChem.MMFFOptimizeMolecule(q); X = q.GetConformer().GetPositions() / 10; Z = np.array([a.GetSymbol() for a in q.GetAtoms()]); X, Z = X[Z != 'H'], Z[Z != 'H']; o = X[Z == 'O'][0]; e = X - o; far = e[np.argmax(np.linalg.norm(e, axis=1))]; y = -far / np.linalg.norm(far); x = np.linalg.svd(e - np.outer(e @ y, y))[2][0]; x -= y * (x @ y); x /= np.linalg.norm(x); C = Atoms(e @ np.stack([x, y, np.cross(x, y)]).T + [0, 1.62, 0], np.array(['H'] * len(Z)), np.arange(len(Z)), Z, Z, Z)
    m = skin(C, 300, 1.4, .035, grow=1.1); paint(m, C, lambda A: np.array([lin('#c98f6a') if e == 'O' else lin('#b9c08a') for e in A.e]), .3, .5); light(m, rays=96); M['chol'] = m
    # two of the proteins that stand in it, as the OPM database lays them in the sheet (z up through it, 0 its middle)
    def opm(n, keep=None):
        s = gemmi.read_structure(os.path.join(PDB, f'opm-{n}.pdb')); A = atoms(s); A = A[~np.isin(A.m, ['DUM', 'BOG', 'BNG', '37X'])]; return A.at([[1, 0, 0], [0, 0, 1], [0, -1, 0]])
    for k, n, t, c in (('aqp', '4csk', 5200, ['#7c6f9e', '#9186b0', '#7c6f9e', '#9186b0']), ('glut', '4pyp', 3600, ['#6a9a86'])):
        a = opm(n); cs = sorted(set(a.c)); say(k, cs, a.x.min(0).round(1), a.x.max(0).round(1)); m = skin(a, t, 1.2, .07); paint(m, a, lambda A: np.array([lin(c[cs.index(q) % len(c)]) for q in A.c])); light(m, rays=96); M[k] = m
    # one sugar (a glucose of 4PYP): its links to the next ones along y
    A = atoms('4PYP'); A = A[(A.m == 'BNG') & np.isin(A.n, ['C1', 'C2', 'C3', 'C4', 'C5', 'C6', 'O1', 'O2', 'O3', 'O4', 'O5', 'O6'])]; g = lambda n: A.x[A.n == n][0]; y = norm(g('O4') - g('O1')); c = A.x.mean(0); z = np.linalg.svd(A.x - c)[2][2]; z = norm(z - y * (z @ y)); A = A.at(np.stack([np.cross(y, z), y, z]), 0, (g('O1') + g('O4')) / 2)
    m = skin(A, 230, 1.3, .025, grow=.95, soft=.5); paint(m, A, lambda A: np.array([lin('#a59a86') if e == 'O' else lin('#8fae97') for e in A.e]), .4, .5); light(m, rays=96, reach=.8); m.set(key=1.0); M['sug'] = m
    return dict(mesh=M)

# ================================================================ who else is there ==
def small(n, tris, col, B=.8, h=.12, chains=None, bio=False, nsoft=.75):
    s = cif(n)
    if bio: s.transform_to_assembly(s.assemblies[0].name, gemmi.HowToNameCopiedChain.AddNumber)
    a = atoms(s); a = a[np.array([c in chains for c in a.c])] if chains else a; a = a[~np.isin(a.m, ['NAD', 'PG4', 'SEP'])]; a = a.at(np.eye(3), 0, a.x.mean(0)); m = skin(a, tris, B, h, grow=1.05, nsoft=nsoft); cs = sorted(set(a.c)); c = [lin(x) for x in col]; paint(m, a, lambda A: np.array([c[cs.index(q) % len(c)] for q in A.c]), .4); return m
def turned(r): q = r.normal(size=4); q /= np.linalg.norm(q); from scipy.spatial.transform import Rotation; return Rotation.from_quat(q).as_matrix()
def fill(kinds, r, ok, each, tries=6000, gap=.4, near=.78):
    """Places where there is room for them: kinds {name: (mesh, how many)}, ok(p, radius); each place: x, y, z and a turn (x, y, z, w)"""
    got = []; out = {}
    for k, (m, n) in kinds.items():
        R = float(np.linalg.norm(m.pos, axis=1).max()); out[k] = []
        for _ in range(tries):
            if len(out[k]) >= n: break
            p = each(r)
            if not ok(p, R) or any(np.linalg.norm(p - q) < (R + S) * near + gap for q, S in got): continue
            got.append((p, R)); q = r.normal(size=4); out[k].append([round(float(x), 3) for x in (*p, *(q / np.linalg.norm(q)))])
    say('   ', {k: len(v) for k, v in out.items()}, 'placed'); return out
# a cell's commonest proteins, each made once and set up many times: aldolase, enolase, GAPDH, 14-3-3, ubiquitin, a transfer RNA
def part_crowd():
    r = rng(4); H, _ = hold(); T = cKDTree(H.x); g = ['#6b8b8c', '#79989a']
    K = dict(ald=(small('4ALD', 3400, g, .45, bio=True), 5), eno=(small('3B97', 3000, g, .45, chains='AB'), 5), ubi=(small('1UBQ', 900, g, .6, .08), 18))   # (calm shapes: they stand in the haze)
    ok = lambda p, R: np.linalg.norm(p * [1, .95, 1]) + R * .4 < 11.5 and p[2] < -3.2 - R * .3 + (np.abs(p[0]) > 7.4) * 3 and T.query(p)[0] > R + .8 and p[1] < 8.2
    L = fill(K, r, ok, lambda r: np.array([r.uniform(-9.5, 9.5), r.uniform(-9, 9), r.uniform(-9.5, 1)]), gap=.2, near=.64)
    for m, _ in K.values(): light(m, rays=160, reach=1.6, calm=5); m.set(key=1.0)
    return dict(mesh={k: m for k, (m, _) in K.items() if L[k]}, at=L)
def part_nucleus():
    """Nucleosomes (1AOI), the DNA wound round its spools; between them the smaller ones of the crowd above"""
    r = rng(9); A = atoms('1AOI'); A = A.at(np.eye(3), 0, A.x.mean(0)); H = A[~np.isin(A.c, ['I', 'J'])]; D = A[np.isin(A.c, ['I', 'J'])]
    a = skin(H, 2000, .8, .10, grow=1.05, nsoft=.5); paint(a, H, '#6a609a', .5); b = skin(D, 4200, 1.3, .06); paint(b, D, '#a89880', .4); light(a, [b], rays=96); light(b, [a], rays=96); nuc = join([a, b]); nuc.set(key=1.0)
    K = dict(nuc=(nuc, 5), ubi=(small('1UBQ', 300, ['#ffffff'], .9, .09), 9), ald=(small('4ALD', 600, ['#ffffff'], bio=True), 3))
    ok = lambda p, R: np.linalg.norm(p) + R * .4 < 11.8 and p[2] < -4.4 - R * .45
    L = fill(K, r, ok, lambda r: np.array([r.uniform(-9.5, 9.5), r.uniform(-9, 9), r.uniform(-10.5, -3)])); return dict(mesh=dict(nuc=nuc), at=L)

def part_pore():
    """One of the eight spokes of a human nuclear pore's ring (5A9Q, the scaffold as far as it is known there), its axis along z, 0 its middle"""
    s = gemmi.read_structure(os.path.join(PDB, '5A9Q.cif.gz')); o = list(s.assemblies[0].generators[0].operators); R = np.array(o[1].transform.mat.tolist()); T = np.array(o[1].transform.vec.tolist()) / 10
    w, v = np.linalg.eig(R); z = np.real(v[:, np.argmin(abs(w - 1))]); A = atoms(s); A = A[A.n == 'CA']; c = np.linalg.lstsq(np.eye(3) - R, T, rcond=None)[0]; c = c + z * ((A.x.mean(0) - c) @ z); u = A.x.mean(0) - c; u = norm(u - z * (u @ z)); A = A.at(np.stack([u, np.cross(z, u), z]), 0, c); q = np.hypot(A.x[:, 0], A.x[:, 1])
    say('    turn', round(float(np.degrees(np.arccos((np.trace(R) - 1) / 2))), 2), 'reach', q.min().round(1), q.max().round(1), 'z', A.x[:, 2].min().round(1), A.x[:, 2].max().round(1), 'angle', np.degrees(np.arctan2(A.x[:, 1], A.x[:, 0])).min().round(0), np.degrees(np.arctan2(A.x[:, 1], A.x[:, 0])).max().round(0))
    m = skin(A, 3200, .7, .4, grow=3.4, soft=.35); t = ['#7f8fa6', '#94849f', '#74909a', '#8d8f9c']; k = sorted(set(A.c)); paint(m, A, lambda A: np.array([lin(t[k.index(q) % 4]) for q in A.c]), 3); light(m, [Mesh(m.pos @ B.T, m.idx, m.nrm @ B.T) for B in (np.array([[np.cos(a), -np.sin(a), 0], [np.sin(a), np.cos(a), 0], [0, 0, 1]]) for a in (PI / 4, -PI / 4))], rays=96, reach=14); m.set(key=1.0); return dict(mesh=dict(pore=m))

PARTS = dict(hold=part_hold, grip=part_grip, read=part_read, skin=part_skin, crowd=part_crowd, nucleus=part_nucleus, pore=part_pore)
def get(k, again):
    p = os.path.join(CACHE, f'entry-{k}.pkl')
    if k not in again and os.path.exists(p): return pickle.load(open(p, 'rb'))
    say(k); v = PARTS[k](); pickle.dump(v, open(p, 'wb')); return v
if __name__ == '__main__':
    again = sys.argv[1:]; V = {k: get(k, again) for k in PARTS}; M = {}; meta = {}
    for k, v in V.items(): M.update(v['mesh']); meta[k] = {q: x for q, x in v.items() if q not in ('mesh', 'vol')}
    vol = V['hold']['vol']; meta['vol'] = {k: vol[k] for k in ('lo', 'h', 'n')}
    for m in M.values(): [m.at.pop(k, None) for k in ('sky', 'thin')]
    write('entry', meshes=M, arrays={'cut': vol['a']}, meta=meta)
