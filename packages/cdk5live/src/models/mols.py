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
RAW = os.path.expanduser('~/cdk5raw/pdb/'); CACHE = os.path.expanduser('~/cdk5raw/cache-'); OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../data/'); arg = lambda n, d=None: sys.argv[sys.argv.index(n) + 1] if n in sys.argv else d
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
def make(k):
    p = CACHE + k + ('-fine' if FINE else '') + '.pkl'
    if os.path.exists(p) and k not in (arg('--only') or '').split(','): return pickle.load(open(p, 'rb'))
    info = {}; one = lambda X, C, R, col, tris, s=.30, h=.15, **o: dress(surface(X, residues(C, R), int(max(tris * 3.2, 1800)) if FINE else tris, s * .80 if FINE else s, h * .72 if FINE else h), X.astype(F), np.broadcast_to(col, (len(X), 3)) if np.ndim(col) == 1 else col, **o); out = {}
    if k == 'switch':   # CDK5 with p25 (1UNL): the end of p25 that was cut from its anchor is the foot, at 0; CDK5's working cleft looks at us
        X, C, R, A = atoms(entry('1UNL'), 'AD'); c, q = ca(X, C, R, A, 'A'), ca(X, C, R, A, 'D')
        if np.linalg.norm(X[C == 'A'].mean(0) - X[C == 'D'].mean(0)) > 5: X, C, R, A = atoms(entry('1UNL'), 'AE'); c, q = ca(X, C, R, A, 'A'), ca(X, C, R, A, 'E')
        foot = q[min(q)]; site = np.mean([c[i] for i in (33, 81, 84, 126, 144, 130)], 0); mid = X.mean(0); T = frame(mid - foot, site - mid); f = lambda v: (np.asarray(v) - foot) @ T.T; X = f(X); s = C == 'A'
        out['cdk5'] = one(X[s], C[s], R[s], lin('#8fd98a'), 5200, .26, .13); out['p25'] = one(X[~s], C[~s], R[~s], lin('#e6dcc2'), 2600, .26, .13)
        info['cdk5'] = {'site': P2(f(site)), 'loop': P2(f(np.mean([c[i] for i in range(150, 163)], 0))), 'mid': P2(X[s].mean(0)), 'back': P2(f(c[min(c)]))}; info['p25'] = {'mid': P2(X[~s].mean(0)), 'end': P2(f(q[max(q)])), 'grip': P2(f(np.mean([q[i] for i in q if np.linalg.norm(q[i] - np.mean([c[j] for j in range(45, 58)], 0)) < 1.6], 0)))}
        L = [f(c[i]) for i in range(149, 163)]; info['cdk5']['tloop'] = [P2(v) for v in L]
    elif k == 'calpain':   # 3BOW: calpain-2, both chains, awake (with its calcium); its jaws look to the left (-x)
        X, C, R, A = atoms(entry('3BOW'), 'AB'); c = ca(X, C, R, A, 'A'); jaw = np.mean([c[i] for i in (105, 262, 286)], 0); mid = X.mean(0); w = np.linalg.svd(X[::9] - mid, full_matrices=False)[2][0]; T = frame(w, jaw - mid); T = np.array([[0, 0, -1], [0, 1, 0], [1, 0, 0]], float) @ T; f = lambda v: (np.asarray(v) - mid) @ T.T; X = f(X); s = C == 'A'
        col = np.where(s[:, None], lin('#f2c33c')[None], lin('#d99a2e')[None]); out['calpain'] = one(X, C, R, col, 5200, .32, .16); info['calpain'] = {'jaw': P2(f(jaw))}
    elif k == 'nmda':
        X, C, R, A = atoms(entry('7EU8', True)); X = X @ MEMB.T; cs = sorted(set(C)); pal = ['#8a76c9', '#a58fd8']; col = np.array([lin(pal[cs.index(c) % 2]) for c in C]); out['nmda'] = one(X, C, R, col, 5200, .42, .22); info['nmda'] = {'box': [P2(X.min(0)), P2(X.max(0))]}
    elif k in ('pump', 'ampa', 'kv'):
        e, cs, pal, t = {'pump': ('2ZXE', None, ['#c98d5a', '#e0b483'], 1500), 'ampa': ('3KG2', None, ['#5f8fc4', '#7da8d6'], 3200), 'kv': ('2R9R', None, ['#5fa89a', '#7cc0b0'], 1800)}[k]; X, C, R, A = atoms(entry(e, True), cs); X = X @ MEMB.T; cs = sorted(set(C)); col = np.array([lin(pal[cs.index(c) % 2]) for c in C]); out[k] = one(X, C, R, col, t, .42, .22); info[k] = {'box': [P2(X.min(0)), P2(X.max(0))]}
    elif k == 'gene':   # NPAS4 with ARNT on its piece of DNA (7XI4): the DNA along x through 0, the pair above it
        X, C, R, A = atoms(entry('7XI4')); dna = np.isin(C, ('C', 'D')); d = X[dna]; ax = np.linalg.svd(d - d.mean(0), full_matrices=False)[2][0]; mid = d.mean(0); T = frame(X[~dna].mean(0) - mid, np.cross(ax, X[~dna].mean(0) - mid)); T = np.array([ax * np.sign(ax @ T[0]) * 0 + T[0], T[1], T[2]]); f = lambda v: (np.asarray(v) - mid) @ T.T; X = f(X)
        a, b = C == 'A', C == 'B'; ln = lambda s: s
        # (which of the two is NPAS4: the shorter chain, A)
        out['arnt'] = one(X[a | False] if False else X[b if len(set(R[a])) < len(set(R[b])) else a], C[b if len(set(R[a])) < len(set(R[b])) else a], R[b if len(set(R[a])) < len(set(R[b])) else a], lin('#8d9be0'), 3000, .28, .15); n = a if len(set(R[a])) < len(set(R[b])) else b; out['npas4'] = one(X[n], C[n], R[n], lin('#4fd6e8'), 3000, .28, .15); out['ebox'] = one(X[dna], C[dna], R[dna], np.where((C[dna] == 'C')[:, None], lin('#e8c67a')[None], lin('#d9a85c')[None]), 1500, .22, .12)
        info['ebox'] = {'len': float(np.ptp(X[dna][:, 0]))}
    elif k == 'nucleosome':   # 1KX5, its long loose tails cut; the disc's axis along y
        X, C, R, A = atoms(entry('1KX5')); dna = np.isin(C, ('I', 'J')); lo = {'A': 38, 'E': 38, 'B': 20, 'F': 20, 'C': 14, 'G': 14, 'D': 30, 'H': 30}; hi = {'C': 118, 'G': 118}; keep = dna | np.array([lo.get(c, -999) <= r <= hi.get(c, 999) for c, r in zip(C, R)]); X, C, R, A = X[keep], C[keep], R[keep], A[keep]; dna = np.isin(C, ('I', 'J')); mid = X.mean(0); w = np.linalg.eigh(np.cov((X - mid).T))[1][:, 0]; dy = X[dna & (np.abs(R) < 3)].mean(0) - mid; T = frame(w, dy); X = (X - mid) @ T.T
        cs = {'A': '#6f86d6', 'E': '#6f86d6', 'B': '#7fc0a6', 'F': '#7fc0a6', 'C': '#c6b26a', 'G': '#c6b26a', 'D': '#c87f86', 'H': '#c87f86', 'I': '#e4b763', 'J': '#cf9a4c'}; out['nucleosome'] = one(X, C, R, np.array([lin(cs[c]) for c in C]), 2600, .30, .16); I = ca(X, C, R, A, 'I'); q = sorted(I); info['nucleosome'] = {'ends': [P2(np.mean([I[j] for j in q[a:b]], 0)) for a, b in ((0, 4), (-4, None))]}
    elif k == 'tubulin':   # 6DPU: one pair, alpha below beta, in the microtubule's frame: z along it, x out of it
        X, C, R, A = atoms(entry('6DPU')); st = entry('6DPU'); ent = {c.name: next((e.name for e in st.entities if c.get_polymer().subchain_id() in e.subchains), '?') for c in st[0] if len(c.get_polymer())}; b = gemmi.cif.read(RAW + '6DPU.cif.gz').sole_block(); nm = {r[0]: r[1].lower() for r in b.find('_entity.', ['id', 'pdbx_description'])}; al = [c for c in ent if 'alpha' in nm.get(ent[c], '')]; be = [c for c in ent if 'beta' in nm.get(ent[c], '')]
        a0 = al[0]; best = None
        for c in al[1:]:
            w, q, an, rise = screw(*between(X, C, R, A, a0, c))
            if .3 < an < .6 and (best is None or abs(rise) < abs(best[3])): best = (w, q, an, rise)
        w, q, an, rise = best; mA = X[C == a0].mean(0); b0 = min(be, key=lambda c: np.linalg.norm(X[C == c].mean(0) - mA)); up = X[C == b0].mean(0) - mA
        if up @ w < 0: w, an, rise = -w, -an, -rise
        s = np.isin(C, (a0, b0)); X, C, R = X[s], C[s], R[s]; m0 = X.mean(0); m0 = q + w * ((m0 - q) @ w); out_ = X.mean(0) - m0; T = np.stack([norm(out_), np.cross(w, norm(out_)), w]); X = (X - m0) @ T.T; col = np.where((C == a0)[:, None], lin('#6f9f92')[None], lin('#93c2ae')[None]); out['tubulin'] = one(X, C, R, col, 420, .40, .22); info['tubulin'] = {'turn': an, 'rise': rise, 'r': float(np.linalg.norm(out_)), 'len': float(np.ptp(X[:, 2])), 'round': int(round(2 * np.pi / abs(an)))}
    elif k == 'phf':   # 5O3L: the paired helical filament's cross-section, one rung of two tau molecules: its outline, for a sweep
        X, C, R, A = atoms(entry('5O3L')); cs = sorted(set(C)); cz = {c: X[C == c].mean(0) for c in cs}; w, q, an, rise = screw(*between(X, C, R, A, 'A', 'C')); say('phf step', np.degrees(an), rise); T = frame(np.array([0, 0, 1.]) if abs(w[2]) > .9 else w, np.array([1, 0, 0.])); X = (X - q) @ T.T; out['phf'] = one(X, C, R, np.array([lin('#f0953e') if cs.index(c) % 2 else lin('#e07f35') for c in C]), 5000, .26, .13); info['phf'] = {'twist': an, 'rise': rise}
        lay = X[np.isin(C, (cs[4], cs[5]))][:, [0, 2]]; np.save(CACHE + 'phf-layer.npy', lay)
    elif k == 'pol':   # 5FLM: RNA polymerase II at work, its DNA left out (the scene has its own); the DNA's way through it along x
        st = entry('5FLM'); X, C, R, A = atoms(st); na = np.array([c for c in sorted(set(C)) if np.isin(A[C == c], ('P', "C1'")).any()]); d = X[np.isin(C, na)]; s = ~np.isin(C, na); ax = np.linalg.svd(d - d.mean(0), full_matrices=False)[2][0]; mid = d.mean(0); T = frame(X[s].mean(0) - mid, np.cross(ax, X[s].mean(0) - mid)); X = (X - mid) @ T.T; cs = sorted(set(C[s])); col = np.array([lin('#7d8fb8') if cs.index(c) % 3 == 0 else lin('#93a6c9') if cs.index(c) % 3 == 1 else lin('#6b7ba8') for c in C[s]]); out['pol'] = one(X[s], C[s], R[s], col, 2600, .44, .24); info['pol'] = {'box': [P2(X[s].min(0)), P2(X[s].max(0))]}
    elif k == 'kinesin':
        X, C, R, A = atoms(entry('3KIN'), 'AB'); mid = X.mean(0); X = X - mid; out['kinesin'] = one(X, C, R, lin('#d98ab8'), 900, .34, .18)
    else:
        e, cs, col, t = {'p1433': ('1QJB', 'AB', '#c78f7c', 420), 'hsp90': ('2CG9', 'AB', '#b9a56a', 800), 'pkm': ('1T5A', 'AB', '#a9787c', 420), 'actin': ('5OOE', None, '#b96a6a', 220), 'ubiquitin': ('1UBQ', None, '#a7a27e', 140), 'bdnf': ('1BND', 'AB', '#52d8f0', 520)}[k]; X, C, R, A = atoms(entry(e), cs)
        if k == 'actin': c0 = sorted(set(C))[0]; s = C == c0; X, C, R = X[s], C[s], R[s]
        X = X - X.mean(0); out[k] = one(X, C, R, lin(col), t, .42, .22)
    for n, m in out.items(): m.info = info.get(n, {}); say(f'{n}: {m.tris} triangles, {np.ptp(m.pos, 0).round(1)} nm, {m.info}')
    pickle.dump(out, open(p, 'wb')); return out
KEYS = ['switch', 'calpain', 'nmda', 'pump', 'ampa', 'kv', 'gene', 'nucleosome', 'tubulin', 'phf', 'pol', 'kinesin', 'p1433', 'hsp90', 'pkm', 'actin', 'ubiquitin', 'bdnf']
if __name__ == '__main__':
    M = {}; [M.update(o) for _, o in shared(make, KEYS, 2, 1)]; M = {k: M[k] for k in sorted(M)}; phf = M.pop('phf'); pack(OUT + ('mols_hi.bin' if FINE else 'mols.bin'), M, {'info': {k: M[k].info for k in M}})
