"""The skin of the cell for the scene "entry" (data/entry_skin.bin): one moment out of a computed one, in nanometres; y up out of the cell, 0 its middle, z towards us.

The fats are not laid out by hand: they are the last picture of a molecular dynamics run, a warm sheet of 400 molecules in water left to itself for 300 ns (Suman Samantray, Zenodo
10.5281/zenodo.8331752, CC-BY 4.0, CHARMM36m: POPC, POPE, POPS, sphingomyelin, cholesterol and the ganglioside GM1). Such a sheet goes on for ever, each side fitting the other; it is
laid beside itself and cut askew, so that no two stretches of the cut show the same fats. A whole molecule stays or goes: the edge is a crowd, not a saw cut. GM1 has sugars on both sides
in the run; a cell has them on its outer side only, so those within are left off. Through it stand three proteins of our cells as the OPM database lays them in: the sodium pump (7E1Z),
aquaporin (4CSK) and the glucose carrier GLUT1 (4PYP); the fats in their place are taken out.
    python entry_skin.py <het.gro>        (EXPO_PDB: where the proteins' files are)"""
import sys
from entry import *

ZF, ASKEW = 1.3, np.arctan2(1, 3)      # (the cut's place; how it runs through the sheet)
AMINO = {'POPC': '#7b9dbd', 'POPE': '#7fada2', 'POPS': '#b886a8', 'PSM': '#8b88c6', 'GM1': '#c9b07e', 'CHL1': '#c8b45e'}
def gro(f):
    L = open(f).read().split('\n'); n = int(L[1]); box = np.array([float(x) for x in L[2 + n].split()[:3]]); out = []; key = None
    for l in L[2:2 + n]:
        name, a = l[5:10].strip(), l[10:15].strip()
        if name in ('TIP3', 'SOD', 'CLA') or a[0] == 'H': continue
        k = (l[:5], name) if name not in ('CER16', 'BGLC', 'BGAL', 'BGALN', 'ANE5A') else 'GM1'
        if k != key or k == 'GM1' and not out: key = k; out.append((name if k != 'GM1' else 'GM1', [], [], []))
        if k == 'GM1' and out[-1][0] != 'GM1': out.append(('GM1', [], [], []))
        out[-1][1].append([float(l[20:28]), float(l[28:36]), float(l[36:44])]); out[-1][2].append(a); out[-1][3].append(name)
    mols = []
    gx = [m for m in out if m[0] == 'GM1']; X = np.concatenate([np.array(m[1]) for m in gx]); A = sum((m[2] for m in gx), []); R = sum((m[3] for m in gx), [])
    # the gangliosides come as loose parts: atoms a bond apart belong together, over the edge of the box too
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components, breadth_first_order
    W = X % box; t = cKDTree(W, boxsize=box); P = t.query_pairs(.175, output_type='ndarray'); g = coo_matrix((np.ones(len(P)), (P[:, 0], P[:, 1])), shape=(len(X),) * 2).tocsr(); n, lab = connected_components(g, directed=False); say('   gangliosides', n)
    for i in range(n): w = np.where(lab == i)[0]; mols.append(('GM1', X[w], [A[j] for j in w], [R[j] for j in w]))
    for m in out:
        if m[0] != 'GM1': mols.append((m[0], np.array(m[1]), m[2], m[3]))
    done = []
    for name, x, a, r in mols:   # made whole again
        d = cKDTree(x % box, boxsize=box); P = d.query_pairs(.19, output_type='ndarray'); g = coo_matrix((np.ones(len(P)), (P[:, 0], P[:, 1])), shape=(len(x),) * 2).tocsr(); g = g + g.T; o, pre = breadth_first_order(g, 0, directed=False)
        y = x.copy()
        for i in o[1:]: e = x[i] - x[pre[i]]; y[i] = y[pre[i]] + e - box * np.round(e / box)
        done.append((name, y, np.array(a), np.array(r)))
    return done, box

def tails(name, a, r):
    """1 or 2 for the two tails, 0 for the rest; how far out on it a carbon is, 0 to 1"""
    c = np.zeros(len(a), int); u = np.zeros(len(a))
    for i, (n, q) in enumerate(zip(a, r)):
        if name == 'CHL1': c[i] = 1; u[i] = .35; continue
        if name == 'GM1' and q != 'CER16': continue
        k = None
        if name in ('POPC', 'POPE', 'POPS') and n[0] == 'C' and len(n) >= 3 and n[1] in '23' and n[2:].isdigit() and int(n[2:]) > 1: k = (2 if n[1] == '2' else 1, int(n[2:]) / 18)
        if name in ('PSM', 'GM1') and n[0] == 'C' and n[-1] in 'SF' and n[1:-1].isdigit() and int(n[1:-1]) > (3 if n[-1] == 'S' else 1): k = (1 if n[-1] == 'S' else 2, int(n[1:-1]) / 18)
        if k: c[i], u[i] = k
    return c, u

def main(f):
    M, box = gro(f); mid = np.mean([x[:, 2].mean() for _, x, _, _ in M]); say(len(M), 'molecules; box', box); r = rng(4)
    def opm(n, keep=None):
        s = gemmi.read_structure(os.path.join(PDB, f'opm-{n}.pdb')); A = atoms(s); A = A[~np.isin(A.m, ['DUM', 'BOG', 'BNG', '37X', 'NAG', 'CLR', 'PCW', 'PO4', 'MG', 'HOH'])]; A.x[:, :2] -= A.x[np.abs(A.x[:, 2]) < 1.5][:, :2].mean(0); return A.at([[1, 0, 0], [0, 0, 1], [0, -1, 0]])
    def turn(a): return np.array([[np.cos(a), 0, np.sin(a)], [0, 1, 0], [-np.sin(a), 0, np.cos(a)]])
    pro = [('7e1z', -5.7, -1.4, 2.2, 9600, ['#4f9489', '#7fb598', '#a5c08c']), ('4csk', 4.9, -1.9, .7, 10400, ['#8a7cc2', '#a596d4', '#7a72b4', '#b0a0cf']), ('4pyp', .5, -6.2, 4.4, 2200, ['#6a9ab0'])]
    PA = []
    for n, x, z, a, t, c in pro: A = opm(n).at(turn(a), [x, 0, z]); cs = sorted(set(A.c)); say('  ', n, {q: int((A.c == q).sum()) for q in cs}, A.x.min(0).round(1), A.x.max(0).round(1)); PA.append((A, cs))
    PT = cKDTree(np.concatenate([a.x for a, _ in PA])); L = []; ca, sa = np.cos(ASKEW), np.sin(ASKEW)
    for i in range(-3, 4):
        for j in range(-3, 4):
            for name, x, a, q in M:
                p = x - [box[0] / 2, box[1] / 2, mid] + [i * box[0], j * box[1], 0]; X = np.stack([p[:, 0] * ca - p[:, 1] * sa + .8, p[:, 2], -(p[:, 0] * sa + p[:, 1] * ca) - 1.0], 1); c, u = tails(name, a, q); s = 1 if X[(c == 0) if (c == 0).any() else slice(None), 1].mean() > 0 else -1; o = X.mean(0)
                if name == 'GM1':
                    s = 1 if X[q == 'CER16', 1].mean() > 0 else -1; o = X[q == 'CER16'].mean(0)
                if name == 'CHL1': s = 1 if o[1] > 0 else -1
                if o[2] > ZF or o[0] ** 2 / 95 + (o[2] + 2.2) ** 2 / 62 > 1: continue
                if name == 'GM1' and s < 0: k = q == 'CER16'; X, a, q, c, u = X[k], a[k], q[k], c[k], u[k]
                if (PT.query(X)[0] < .27).sum() > 3: continue
                L.append(dict(n=name, x=X, a=a, q=q, c=c, u=u, s=s, o=o))
    # which of them we see: how many of a molecule's atoms have nothing before them
    allx = np.concatenate([l['x'] for l in L]); who = np.repeat(np.arange(len(L)), [len(l['x']) for l in L]); front = np.zeros(len(L)); T2 = cKDTree(allx[:, :2])
    for i, l in enumerate(L):
        n = 0
        for p in l['x']: w = T2.query_ball_point(p[:2], .19); w = np.array(w); n += not ((allx[w, 2] > p[2] + .12) & (who[w] != i)).any()
        front[i] = n / len(l['x'])
    say(len(L), 'fats;', (front > .16).sum(), 'in front,', ((front > .02) & (front <= .16)).sum(), 'behind them')
    pal1, pal2 = [lin(h) for h in ('#d6b36a', '#caa255', '#dcc088', '#c9985a')], [lin(h) for h in ('#b98d48', '#c49a5c', '#a98450', '#b8904f')]
    def tone(l, h, k):
        t = .84 + .32 * h; A = np.empty((len(l['a']), 3)); hd = lin(AMINO[l['n']])
        for i, (n, c, q) in enumerate(zip(l['a'], l['c'], l['q'])):
            if l['n'] == 'CHL1': A[i] = lin('#c8794f') if n[0] == 'O' else lin('#cfc67e'); continue
            if c: A[i] = (pal1 if c == 1 else pal2)[k] * t; continue
            if l['n'] == 'GM1' and q != 'CER16': A[i] = lin({'BGLC': '#c8b083', 'BGAL': '#d3bd86', 'BGALN': '#b9b490', 'ANE5A': '#c58f98'}[q]) * t; continue
            A[i] = lin('#d68b58') if n == 'P' else (hd * .55 + lin('#c98a78') * .45 if n[0] == 'O' else hd) * t
        return A
    out = {1: [], -1: []}; big = []
    def finish(m, x, h, u, col): d, i = cKDTree(x).query(m.pos, k=3); w = np.exp(-(d / .11) ** 2) + 1e-6; w /= w.sum(1, keepdims=True); m.set(col=np.clip((col[i] * w[..., None]).sum(1), 0, 1), rough=.46, kind=np.stack([255 * (u[i] * w).sum(1), 255 * h[i[:, 0]], 255 * ((h[i[:, 0]] * 91.7) % 1), np.zeros(len(m.pos))], 1)); return m
    rest = {1: [], -1: []}
    for i, l in enumerate(L):
        h = r.random(); k = int(r.integers(4)); l['h'] = h; l['col'] = tone(l, h, k)
        if front[i] <= .02 and not (l['o'][2] > ZF - 2.7 and abs(l['o'][0]) < 5): rest[l['s']].append(l); continue
        E = np.array([n[0] for n in l['a']]); A = Atoms(l['x'], l['a'], np.arange(len(E)), l['a'], l['q'], E); sm = l['n'] == 'CHL1'; t = (300 if sm else 470 if l['n'] != 'GM1' else 900) if front[i] > .16 else (100 if sm else 150 if l['n'] != 'GM1' else 420); hi = front[i] > .16
        import io, contextlib
        with contextlib.redirect_stdout(io.StringIO()): m = skin(A, t, 1.7 if hi else 1.2, .035 if hi else .055, grow=1.06, soft=.36 if hi else .5)
        out[l['s']].append(finish(m, l['x'], np.full(len(E), h), l['u'], l['col']))
    for s in (1, -1):   # the others: of the outer side the heads, seen from above, of the inner those seen from below
        R = rest[s]; x = np.concatenate([l['x'] for l in R]); k = (x[:, 1] * s > (.95 if s > 0 else 1.15)); H = np.concatenate([np.full(len(l['x']), l['h']) for l in R]); U = np.concatenate([l['u'] for l in R]); C = np.concatenate([l['col'] for l in R]); a = np.concatenate([l['a'] for l in R]); E = np.array([n[0] for n in a]); A = Atoms(x, a, np.arange(len(a)), a, a, E)[k]
        m = skin(A, 15000 if s > 0 else 6000, 1.2, .075, grow=1.08, soft=.34); y = m.pos[m.idx].mean(1)[:, 1] * s; m.idx = m.idx[y > (.95 if s > 0 else 1.2)]; m = tidy(m); out[s].append(finish(m, A.x, H[k], U[k], C[k]))
    GREASY, CHARGED = {'ALA', 'VAL', 'LEU', 'ILE', 'MET', 'PHE', 'TRP', 'CYS', 'GLY', 'PRO'}, {'ASP', 'GLU', 'LYS', 'ARG'}; warm = lin('#d9c3a2')
    own = lambda c, w: c * .42 + warm * .52 if w in GREASY else c * .78 if w in CHARGED else c   # (a protein that stands in fat wears a greasy belt: those residues warmer)
    P = []
    for (A, cs), (n, x, z, a, t, c) in zip(PA, pro):
        m = skin(A, t, 1.7, .055, grow=1.0, soft=.34); paint(m, A, lambda A: np.array([own(lin(c[cs.index(q) % len(c)]), w) for q, w in zip(A.c, A.m)]), 1.8, .5); m.set(kind=np.zeros((len(m.pos), 4))); P.append(m)
    parts = {'up': join(out[1]), 'low': join(out[-1]), 'pro': join(P)}; full = list(parts.values())
    for k, m in parts.items():
        n = m.tris; light(m, [q for q in full if q is not m], rays=128, reach=1.3); full = [m if q is parts[k] else q for q in full]; parts[k] = m
    sc = Scene(list(parts.values()))
    for k in parts: n = parts[k].tris; parts[k] = seen(parts[k], sc, rays=40); say(f'   {k}: {n} -> {parts[k].tris} triangles that can be seen')
    write('entry_skin', parts, meta=dict(front=ZF, pro=[[x, z] for _, x, z, *_ in pro]))
if __name__ == '__main__': main(sys.argv[1])
