"""The molecules: Protein Data Bank entries as smooth surfaces, in nanometres. A surface is where a blurred cloud of the atoms encloses
the volume the molecule really has (0.133 cubic nanometres a residue). The way of drawing is The living cell's (its models/mols.py).
Every molecule is turned here into the frame its scene wants, and says where its working places are (head.info).
usage: python mols.py [--only key,key] [--fine]   -> data/mols.bin, data/mols_hi.bin   (entries: ~/cdk5raw/pdb, src/README.md)
"""
import os, pickle, sys
import gemmi
from scipy import ndimage
import os, sys; sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../tools/forms'))   # (the shared kit: tools/forms/README.md)
from kit import *
RAW = os.path.expanduser('~/petraw/pdb/'); CACHE = os.path.expanduser('~/petraw/cache-'); OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../data/'); arg = lambda n, d=None: sys.argv[sys.argv.index(n) + 1] if n in sys.argv else d
def entry(name, opm=False):
    ps = [RAW + 'opm/' + name.lower() + '.pdb'] if opm else [RAW + name + '.cif', RAW + name + '.cif.gz']; p = next((q for q in ps if os.path.exists(q)), None)
    if not p: p = ps[-1]; fetch(f'https://opm-assets.storage.googleapis.com/pdb/{name.lower()}.pdb' if opm else f'https://files.rcsb.org/download/{name}.cif.gz', p)
    s = gemmi.read_structure(p); s.setup_entities(); return s
def atoms(st, chains=None):
    X, C, R, A = [], [], [], []
    for ch in st[0]:
        if chains and ch.name not in chains: continue
        for r in ch:
            if r.is_water() or r.name in ('DUM', 'HOH') or (r.find_atom('CA', '*') is None and r.find_atom('P', '*') is None and r.find_atom("C1'", '*') is None): continue
            if len(r) < 4 and r.name != 'GLY': continue
            for a in r:
                if a.element == gemmi.Element('H'): continue
                X.append((a.pos.x / 10, a.pos.y / 10, a.pos.z / 10)); C.append(ch.name); R.append(r.seqid.num); A.append(a.name)
    return np.array(X, np.float64), np.array(C), np.array(R), np.array(A)
def surface(X, nres, tris, sigma=.28, h=.14, agg=6.0):
    X = X.astype(F); lo = X.min(0) - sigma * 4 - h * 2; n = np.ceil((X.max(0) + sigma * 4 + h * 2 - lo) / h).astype(int); G = np.zeros(n, F); f = (X - lo) / h; i = np.floor(f).astype(int); t = f - i
    for a in (0, 1):
        for b in (0, 1):
            for c in (0, 1): w = (t[:, 0] if a else 1 - t[:, 0]) * (t[:, 1] if b else 1 - t[:, 1]) * (t[:, 2] if c else 1 - t[:, 2]); np.add.at(G, (i[:, 0] + a, i[:, 1] + b, i[:, 2] + c), w)
    G = ndimage.gaussian_filter(G, sigma / h); want = int(min(nres * .133 / h ** 3, G.size - 1)); q = max(np.partition(G.ravel(), G.size - want)[G.size - want], 1e-6); s = ndimage.binary_fill_holes(G > q); G = np.where(s & (G <= q), q * 1.5, G)
    v, fc, _, _ = measure.marching_cubes(G, q, spacing=(h,) * 3, allow_degenerate=False); m = Mesh(v + lo, fc, np.zeros_like(v)); m = pieces(m, max(40, m.tris // 60)); m = simplify(m, tris, agg)
    S = ndimage.gaussian_filter(G, 1.0); g = np.stack([ndimage.map_coordinates(S, ((m.pos - lo) / h + d).T, order=1) - ndimage.map_coordinates(S, ((m.pos - lo) / h - d).T, order=1) for d in np.eye(3)], 1); m.nrm = norm(-g).astype(F)
    a, b, c = (m.pos[m.idx[:, k]] for k in range(3)); flip = (np.cross(b - a, c - a) * m.nrm[m.idx].mean(1)).sum(1) < 0
    if flip.mean() > .5: m.idx = m.idx[:, ::-1].copy()
    return m
def dress(m, X, col, gloss=.45, rays=140, reach=None, thick=1.2):
    d, i = cKDTree(X).query(m.pos, k=6); c = col[i].mean(1); r = float(np.linalg.norm(m.pos - m.pos.mean(0), axis=1).max()); n = Noise(5); c = c * (1 + .10 * n.fbm(m.pos, .9, 2))[:, None]
    m.set(col=np.clip(c, 0, 1).astype(F), gloss=F(gloss), room=F(0), mem=F(1)); bake(m, Scene([m]), norm(np.array([-.5, .75, .43], F)), rays=rays, reach=reach or r * .9, thick=thick, soft=.2); m.set(key=F(1)); even(m, 'ao'); return m
def frame(up, face):
    """The turn whose y is `up` and whose z looks as nearly `face` as it can."""
    y = np.asarray(up, float); y = y / np.linalg.norm(y); z = np.asarray(face, float); z = z - y * (z @ y); z = z / np.linalg.norm(z); return np.stack([np.cross(y, z), y, z])
def fit(A, B): a, b = A.mean(0), B.mean(0); u, _, vt = np.linalg.svd((A - a).T @ (B - b)); d = np.sign(np.linalg.det(vt.T @ u.T)); Q = vt.T @ np.diag([1, 1, d]) @ u.T; return Q, b - Q @ a
def screw(Q, t):
    w = np.array([Q[2, 1] - Q[1, 2], Q[0, 2] - Q[2, 0], Q[1, 0] - Q[0, 1]]); an = np.arctan2(np.linalg.norm(w) / 2, (np.trace(Q) - 1) / 2); w = w / np.linalg.norm(w); rise = float(w @ t); M = np.eye(3) - Q; p = np.linalg.lstsq(np.vstack([M, w[None] * .5]), np.append(t - w * rise, 0), rcond=None)[0]; return w, p, float(an), rise
ca = lambda X, C, R, A, c: {int(r): x for r, x in zip(R[(C == c) & np.isin(A, ('CA', 'P'))], X[(C == c) & np.isin(A, ('CA', 'P'))])}
def between(X, C, R, A, a, b): p, q = ca(X, C, R, A, a), ca(X, C, R, A, b); k = sorted(set(p) & set(q)); return fit(np.array([p[i] for i in k]), np.array([q[i] for i in k]))
P2 = lambda v: [round(float(x), 2) for x in v]; residues = lambda C, R: len(set(zip(C.tolist(), R.tolist())))
MEMB = np.array([[1, 0, 0], [0, 0, -1], [0, 1, 0]], float)   # the membrane database's frame (z out of the cell) to ours: the inside of the cell is up

FINE = '--fine' in sys.argv   # (a computer's: more triangles, a sharper cloud; without, a headset's and a phone's, and what close.py builds its rails from)
FINE = '--fine' in sys.argv
def seqs(X, C, R, A, st, c):
    q = {r.seqid.num: gemmi.find_tabulated_residue(r.name).one_letter_code.upper() for ch in st[0] if ch.name == c for r in ch}; k = sorted(set(ca(X, C, R, A, c)) & set(q)); return k, ''.join(q[i] for i in k)
def pairs(a, b):
    from difflib import SequenceMatcher
    return [(a[0][m.a + i], b[0][m.b + i]) for m in SequenceMatcher(None, a[1], b[1], False).get_matching_blocks() if m.size > 2 for i in range(m.size)]
def ligand(name):
    p = RAW + name + '.sdf'
    if not os.path.exists(p): fetch(f'https://files.rcsb.org/ligands/download/{name}_ideal.sdf', p)
    L = open(p).read().split('\n'); n, b = int(L[3][:3]), int(L[3][3:6]); return [(l[31:34].strip(), [float(l[0:10]) / 10, float(l[10:20]) / 10, float(l[20:30]) / 10]) for l in L[4:4 + n]], [(int(l[:3]) - 1, int(l[3:6]) - 1) for l in L[4 + n:4 + n + b]]
def het(st, names, chains=None): return {f'{c.name}{r.seqid.num}{r.name}': np.array([[a.pos.x / 10, a.pos.y / 10, a.pos.z / 10] for a in r]) for c in st[0] if not chains or c.name in chains for r in c if r.name in names}
CPK = {'C': '#8a93a3', 'O': '#e0503e', 'F': '#ffd23a', 'H': '#dfe6ee'}
def make(k):
    p = CACHE + k + ('-fine' if FINE else '') + '.pkl'
    if os.path.exists(p) and k not in (arg('--only') or '').split(','): return pickle.load(open(p, 'rb'))
    info = {}; one = lambda X, C, R, col, tris, s=.30, h=.15, **o: dress(surface(X, residues(C, R), int(max(tris * 3.2, 1800)) if FINE else tris, s * .80 if FINE else s, h * .72 if FINE else h), X.astype(F), np.broadcast_to(col, (len(X), 3)) if np.ndim(col) == 1 else col, **o); out = {}
    if k == 'glut':   # the door: GLUT1 open to the inside (4PYP), its two halves apart; how each half stands when it is open to the outside (GLUT3, 4ZWC, the same fold)
        st = entry('4PYP', True); X, C, R, A = atoms(st); c0 = sorted(set(C))[0]; s = C == c0; X, C, R, A = X[s] @ MEMB.T * [1, -1, 1] * [1, 1, -1], C[s], R[s], A[s]; n = R < 232
        st2 = entry('4ZWC'); X2, C2, R2, A2 = atoms(st2); d0 = sorted(set(C2))[0]; pr = pairs(seqs(X, C, R, A, st, c0), seqs(X2, C2, R2, A2, st2, d0)); a, b = ca(X, C, R, A, c0), ca(X2, C2, R2, A2, d0); P, Q = np.array([a[i] for i, _ in pr]), np.array([b[j] for _, j in pr]); kn = np.array([i < 232 for i, _ in pr]); T0 = fit(Q, P); Q = Q @ T0[0].T + T0[1]; say('glut', len(pr), 'pairs, rms', np.sqrt(((Q - P) ** 2).sum(1).mean()).round(3))
        def quat(M): from scipy.spatial.transform import Rotation; return Rotation.from_matrix(M).as_quat()
        for nm, ks, sel, col in (('glutn', kn, n, '#5fa7c9'), ('glutc', ~kn, ~n, '#7dbfd6')):
            m0 = X[sel].mean(0); M, t = fit(P[ks] - m0, Q[ks] - m0); say(nm, 'turns', np.degrees(np.arccos((np.trace(M) - 1) / 2)).round(1), 'moves', np.linalg.norm(t).round(2)); out[nm] = one(X[sel] - m0, C[sel], R[sel], lin(col), 3600, .24, .12); info[nm] = {'at': P2(m0), 'open': [round(float(x), 4) for x in quat(M)], 'move': [round(float(x), 3) for x in t]}
        L = het(entry('4PYP', True), ('BNG', 'BGC', 'GLC')); L2 = het(st2, ('GLC', 'MAL', 'BGC'), (d0,)); say('ligands', list(L), list(L2)); g = [v for v in L2.values()]; info['glutn']['site'] = P2((np.concatenate(g) @ T0[0].T + T0[1]).mean(0)) if g else [0, 0, 0]
    elif k == 'hexo':   # hexokinase 2 (2NZT) with a sugar in it: the front half, its cleft to us
        st = entry('2NZT'); X, C, R, A = atoms(st); c0 = 'A'; s = C == c0; X, C, R, A = X[s], C[s], R[s], A[s]; L = het(st, ('GLC', 'BGC'), (c0,)); say('hk2', list(L), R.min(), R.max()); half = R > 475; g = min(L.values(), key=lambda v: np.linalg.norm(v.mean(0) - X[half].mean(0))).mean(0); mid = X.mean(0); ax = X[half].mean(0) - X[~half].mean(0); near = X[np.linalg.norm(X - g, axis=1) < 1.6].mean(0); T = frame(np.cross(ax, g - near), g - near); T = np.stack([np.cross(T[1], T[2]), T[1], T[2]]); f = lambda v: (np.asarray(v) - mid) @ T.T
        out['hexo'] = one(f(X), C, R, np.where(half[:, None], lin('#c98bd0')[None], lin('#a877b8')[None]), 5200, .28, .14); info['hexo'] = {'site': P2(f(g))}
    elif k == 'pump': X, C, R, A = atoms(entry('2ZXE', True)); X = X @ MEMB.T * [1, -1, -1]; cs = sorted(set(C)); col = np.array([lin(['#6f8f8a', '#8fb0a8'][cs.index(c) % 2]) for c in C]); out[k] = one(X, C, R, col, 1500, .42, .22); info[k] = {'box': [P2(X.min(0)), P2(X.max(0))]}
    elif k == 'aqua': X, C, R, A = atoms(entry('1J4N', True)); X = X @ MEMB.T * [1, -1, -1]; out[k] = one(X, C, R, lin('#7fa28f'), 900, .36, .20); info[k] = {'box': [P2(X.min(0)), P2(X.max(0))]}
    elif k in ('glc', 'fdg'):   # the sugar and its twin, atom by atom
        at, bo = ligand('G2F' if k == 'fdg' else 'BGC'); P = np.array([a[1] for a in at]); m0 = P[[i for i, a in enumerate(at) if a[0] != 'H']].mean(0); rad = {'C': .150, 'O': .140, 'F': .150, 'H': .100}; f = lambda q: np.min([np.linalg.norm(q - (p - m0), axis=1) - rad[e] for (e, _), p in zip(at, P)], axis=0) if False else -np.log(np.sum([np.exp(-(np.linalg.norm(q - (p - m0), axis=1) - rad[e]) * 34) for (e, _), p in zip(at, P)], axis=0)) / 34
        m = solid(f, [-.75] * 3, [.75] * 3, .03, 900 if FINE else 260); i = cKDTree(P - m0).query(m.pos)[1]; out[k] = m; m.set(col=np.array([lin(CPK[at[j][0]]) for j in i], F), gloss=F(.6), room=F(0), mem=F(1)); bake(m, Scene([m]), norm(np.array([-.5, .75, .43], F)), rays=64, reach=.4, thick=.2, soft=.2); m.set(key=F(1)); info[k] = {'atoms': [[e, *[round(float(x), 4) for x in p - m0]] for (e, _), p in zip(at, P)], 'bonds': [list(b) for b in bo]}
    else:
        e, cs, col, t = {'pkm': ('1T5A', 'ABCD', '#8f7d9c', 700), 'gapdh': ('1U8F', None, '#7d86a6', 600), 'aldo': ('1ZAH', None, '#94838f', 600), 'album': ('1AO6', 'A', '#b8a887', 500), 'ubi': ('1UBQ', None, '#8d93a8', 140)}[k]; X, C, R, A = atoms(entry(e), cs); X = X - X.mean(0); out[k] = one(X, C, R, lin(col), t, .42, .22)
    for n, m in out.items(): m.info = info.get(n, {}); say(f'{n}: {m.tris} triangles, {np.ptp(m.pos, 0).round(1)} nm, {str(m.info)[:300]}')
    pickle.dump(out, open(p, 'wb')); return out
KEYS = ['glut', 'hexo', 'pump', 'aqua', 'glc', 'fdg', 'pkm', 'gapdh', 'aldo', 'album', 'ubi']
if __name__ == '__main__':
    M = {}; [M.update(o) for _, o in shared(make, KEYS, 2, 1)]; M = {k: M[k] for k in sorted(M)}; pack(OUT + ('mols_hi.bin' if FINE else 'mols.bin'), M, {'info': {k: M[k].info for k in M}})
