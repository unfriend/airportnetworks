"""The molecules: Protein Data Bank entries (fetched once from files.rcsb.org into the cache) as smooth surfaces, in nanometres.
A surface is where a blurred cloud of the atoms encloses the volume the molecule really has (0.133 cubic nanometres a residue).
usage: python mols.py [--only key,key]   -> data/mols.bin (the crowd and the close-ups), data/pore.bin (one spoke of the pore)
"""
import os, pickle, sys
import gemmi
from scipy import ndimage
import os, sys; sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../tools/forms'))   # (the shared kit: tools/forms/README.md)
from kit import *
settings(simplify='edges', corners='numbers')   # (as data/*.bin were made: the story's reader knows no steps)

HERE = os.path.dirname(os.path.abspath(__file__)); PDB = os.path.expanduser('~/cellenv/pdb'); CACHE = os.path.expanduser('~/cellenv/cache/mol-'); arg = lambda n, d=None: sys.argv[sys.argv.index(n) + 1] if n in sys.argv else d
def entry(name):
    p = os.path.join(PDB, name + '.cif.gz')
    if not os.path.exists(p): os.makedirs(PDB, exist_ok=True); fetch('https://files.rcsb.org/download/' + name + '.cif.gz', p)
    b = gemmi.cif.read(p).sole_block(); s = gemmi.make_structure_from_block(b); s.setup_entities(); t = b.find('_entity.', ['id', 'pdbx_description']); said = {gemmi.cif.as_string(r[0]): gemmi.cif.as_string(r[1]) for r in t}; return s, said
def oriented(name):
    """The same entry as the OPM database lays it in a membrane (Lomize et al. 2012): z up through the sheet, its middle at 0."""
    p = os.path.join(PDB, 'opm', name + '.pdb')
    if not os.path.exists(p): os.makedirs(os.path.dirname(p), exist_ok=True); fetch('https://opm-assets.storage.googleapis.com/pdb/' + name + '.pdb', p)
    s = gemmi.read_structure(p); s.setup_entities(); [ch.__delitem__(i) for ch in s[0] for i in reversed(range(len(ch))) if ch[i].name in ('DUM', 'HOH')]; return s, {}
def atoms(both, keep=None):
    """Every atom but water and small ions: place (nm), chain, residue number, the entity's name."""
    names = {}; st, said = both
    for e in st.entities:
        for c in e.subchains: names[c] = said.get(e.name, e.name)
    X, C, R, G = [], [], [], []
    for ch in st[0]:
        for r in ch:
            if r.is_water() or (len(r) < 4 and r.name not in ('ALA', 'GLY') and r.find_atom('CA', '*') is None and r.find_atom('P', '*') is None): continue
            if keep and not keep(ch.name, r, names.get(r.subchain, '')): continue
            for a in r:
                if a.element == gemmi.Element('H'): continue
                X.append((a.pos.x / 10, a.pos.y / 10, a.pos.z / 10)); C.append(ch.name); R.append(r.seqid.num); G.append(names.get(r.subchain, ''))
    return np.array(X, F), np.array(C), np.array(R), np.array(G)
def residues(C, R): return len(set(zip(C.tolist(), R.tolist())))

def surface(X, nres, tris, sigma=.28, h=.14, grow=1.0, agg=6.0):
    """X (nm): the surface of the blurred atoms at the molecule's own volume; its normals from the blur itself."""
    lo = X.min(0) - sigma * 4 - h * 2; n = np.ceil((X.max(0) + sigma * 4 + h * 2 - lo) / h).astype(int); G = np.zeros(n, F); f = (X - lo) / h; i = np.floor(f).astype(int); t = f - i
    for a in (0, 1):
        for b in (0, 1):
            for c in (0, 1): w = (t[:, 0] if a else 1 - t[:, 0]) * (t[:, 1] if b else 1 - t[:, 1]) * (t[:, 2] if c else 1 - t[:, 2]); np.add.at(G, (i[:, 0] + a, i[:, 1] + b, i[:, 2] + c), w)
    G = ndimage.gaussian_filter(G, sigma / h); want = nres * .133 * grow / h ** 3; q = np.partition(G.ravel(), G.size - int(min(want, G.size - 1)))[G.size - int(min(want, G.size - 1))]; q = max(q, 1e-6); solid_ = ndimage.binary_fill_holes(G > q); G = np.where(solid_ & (G <= q), q * 1.5, G)   # (no buried hollows)
    v, fc, _, _ = measure.marching_cubes(G, q, spacing=(h,) * 3, allow_degenerate=False); m = Mesh(v + lo, fc, np.zeros_like(v)); m = pieces(m, max(40, m.tris // 60)); m = simplify(m, tris, agg)
    S = ndimage.gaussian_filter(G, 1.0); g = np.stack([ndimage.map_coordinates(S, ((m.pos - lo) / h + d).T, order=1) - ndimage.map_coordinates(S, ((m.pos - lo) / h - d).T, order=1) for d in np.eye(3)], 1); m.nrm = norm(-g).astype(F)
    a, b, c = (m.pos[m.idx[:, k]] for k in range(3)); flip = (np.cross(b - a, c - a) * m.nrm[m.idx].mean(1)).sum(1) < 0
    if flip.mean() > .5: m.idx = m.idx[:, ::-1].copy()
    return m
def dress(m, X, col, gloss=.45, rays=140, reach=None, c=None):
    """Colours from the nearest atoms' own, light from the shape itself."""
    if c is None: d, i = cKDTree(X).query(m.pos, k=6); c = col[i].mean(1)
    r = float(np.linalg.norm(m.pos - m.pos.mean(0), axis=1).max()); n = Noise(5); c = c * (1 + .10 * n.fbm(m.pos, .9, 2))[:, None]
    m.set(col=np.clip(c, 0, 1).astype(F), gloss=F(gloss), room=F(0), mem=F(1)); bake(m, Scene([m]), norm(np.array([-.5, .75, .43], F)), rays=rays, reach=reach or r * .9, thick=1.2, soft=.2); m.set(key=F(1)); even(m, 'ao'); return m

# ------------------------------------------------------- the real axes --
def fit(A, B):
    """The turn and shift that lay A on B (Kabsch)."""
    a, b = A.mean(0), B.mean(0); u, _, vt = np.linalg.svd((A - a).T @ (B - b)); d = np.sign(np.linalg.det(vt.T @ u.T)); Q = vt.T @ np.diag([1, 1, d]) @ u.T; return Q, b - Q @ a
def screw(Q, t):
    """The axis of a turn and shift: its way, a point on it, the angle and the rise along it."""
    w = np.array([Q[2, 1] - Q[1, 2], Q[0, 2] - Q[2, 0], Q[1, 0] - Q[0, 1]]); an = np.arctan2(np.linalg.norm(w) / 2, (np.trace(Q) - 1) / 2)
    if np.linalg.norm(w) < 1e-3: v, q = np.linalg.eigh((Q + Q.T) / 2); w = q[:, 2]
    w = w / np.linalg.norm(w); rise = float(w @ t); M = np.eye(3) - Q; p = np.linalg.lstsq(np.vstack([M, w[None] * .5]), np.append(t - w * rise, 0), rcond=None)[0]; return w, p, float(an), rise
def stand(X, w, p):
    """The points in the axis's own frame: z along it."""
    e, g = [v[0].astype(np.float64) for v in onb(np.array([w], F))]; return ((X - p) @ np.stack([e, g, w], 1)).astype(F)
def ca(st_X, Ch, R, c): s = Ch == c; r, i = np.unique(R[s], return_index=True); return dict(zip(r.tolist(), st_X[s][i]))
def between(X, Ch, R, a, b): A, B = ca(X, Ch, R, a), ca(X, Ch, R, b); k = sorted(set(A) & set(B)); return fit(np.array([A[i] for i in k], np.float64), np.array([B[i] for i in k], np.float64))

# ------------------------------------------------------------- the list --
# key: (entry, triangles, colours by chain or name, options). Colours by what a molecule does: lilac makes
# proteins, violet folds them, rust breaks them down, teal and blue feed the cell, green is the skeleton
C = lambda *h: [lin(x) for x in h]
def by(fn): return fn
pal = lambda *hs: (lambda ch, r, g, k=[lin(h) for h in hs], seen={}: k[seen.setdefault(ch, len(seen)) % len(k)])
def two(small, big): return lambda ch, r, g: lin(small) if ('40S' in g or '18S' in g or 'eS' in g or 'uS' in g) else lin(big)
LIST = {
    'ribosome': ('4ug0', 5600, lambda ch, r, g: lin('#7fa8c9') if (g.startswith('40S') or '18S' in g or 'uS' in g or 'eS' in g or 'RACK1' in g) else lin('#b48fc4'), dict(sigma=.62, h=.34)),
    'proteasome': ('6msb', 4600, lambda ch, r, g: lin('#c96a4c') if ('subunit alpha' in g or 'subunit beta' in g) else lin('#dc9470'), dict(sigma=.54, h=.31)),
    # (the same two from afar, for behind the pore)
    'ribosome_f': ('4ug0', 1300, lambda ch, r, g: lin('#7fa8c9') if (g.startswith('40S') or '18S' in g or 'uS' in g or 'eS' in g or 'RACK1' in g) else lin('#b48fc4'), dict(sigma=.95, h=.5)),
    'proteasome_f': ('6msb', 1200, lambda ch, r, g: lin('#c96a4c') if ('subunit alpha' in g or 'subunit beta' in g) else lin('#dc9470'), dict(sigma=.80, h=.45)),
    'tric': ('7lum', 2200, pal('#8f83bd', '#a398cc'), dict(sigma=.55, h=.32)),
    'hsp90': ('5fwk', 1250, lambda ch, r, g: lin('#8a93c8') if ch in 'AB' else lin('#a9afd8'), dict(sigma=.45, h=.28)),
    'hsp90_f': ('5fwk', 800, lambda ch, r, g: lin('#8a93c8') if ch in 'AB' else lin('#a9afd8'), dict(sigma=.45, h=.28)),
    'pkm': ('1t5a-assembly1', 800, pal('#3f8b98', '#4c9ba6'), dict(sigma=.45, h=.26)),
    'pkm_f': ('1t5a-assembly1', 500, pal('#3f8b98', '#4c9ba6'), dict(sigma=.45, h=.26)),
    'gapdh': ('1u8f-assembly1', 680, pal('#5fb0a8', '#74c0b4'), dict(sigma=.42, h=.24)),
    'gapdh_f': ('1u8f-assembly1', 440, pal('#5fb0a8', '#74c0b4'), dict(sigma=.42, h=.24)),
    'aldolase': ('4ald-assembly1', 700, pal('#5d86b8', '#6f97c6'), dict(sigma=.42, h=.24)),
    'aldolase_f': ('4ald-assembly1', 460, pal('#5d86b8', '#6f97c6'), dict(sigma=.42, h=.24)),
    'ldha': ('1i10-assembly1', 680, pal('#7fa9cc', '#90b7d6'), dict(sigma=.42, h=.24)),
    'ldha_f': ('1i10-assembly1', 440, pal('#7fa9cc', '#90b7d6'), dict(sigma=.42, h=.24)),
    'enolase': ('3b97-assembly1', 600, pal('#4c9488', '#5fa598'), dict(sigma=.42, h=.24)),
    'enolase_f': ('3b97-assembly1', 380, pal('#4c9488', '#5fa598'), dict(sigma=.42, h=.24)),
    'pgk': ('2xe7', 440, pal('#9ccfc4'), dict(sigma=.42, h=.22)),
    'tpi': ('1hti-assembly1', 440, pal('#a9cfe0', '#b9dae8'), dict(sigma=.42, h=.22)),
    'p1433': ('1qjb-assembly1', 480, pal('#c7a48c', '#d2b29b'), dict(sigma=.42, h=.22)),
    'p1433_f': ('1qjb-assembly1', 320, pal('#c7a48c', '#d2b29b'), dict(sigma=.42, h=.22)),
    'ubiquitin': ('1ubq', 160, pal('#e8d08c'), dict(sigma=.36, h=.18)),
    'trna': ('1ehz', 340, pal('#e7cf62'), dict(sigma=.36, h=.18)),
    'actin': ('5ooe', 220, pal('#a3c07e'), dict(sigma=.42, h=.22, chain='C', free=True, axis=1)),
    'tubulin': ('6dpu', 320, lambda ch, r, g: lin('#6f9f7c') if 'alpha' in g.lower() else lin('#b3d6a6'), dict(sigma=.52, h=.26, dimer=True, free=True)),
    'grb2': ('1gri', 1900, lambda ch, r, g: lin('#5fc6e8') if r < 59 else lin('#f2c14e') if r < 156 else lin('#8d8ff0'), dict(sigma=.30, h=.15, chain='A')),
    'egfr': ('3njp-assembly1', 3200, lambda ch, r, g: lin('#f39b3c') if 'growth factor' in g.lower() and 'receptor' not in g.lower() else lin('#6d8fd6') if ch.startswith('A') and not ch.endswith('2') else lin('#84a3e0'), dict(sigma=.36, h=.19, parts=lambda ch, g: 'egf' + ch if 'growth factor' in g.lower() and 'receptor' not in g.lower() else ch)),
    'kinase': ('2gs6', 1700, pal('#4f74c6', '#8fb0ee'), dict(sigma=.34, h=.18, chain='A', free=True, parts=lambda ch, g: ch)),
    'sos': ('1xd2', 1100, lambda ch, r, g: lin('#d98ac0') if 'sos' in g.lower() or 'son of' in g.lower() else lin('#8fd08a'), dict(sigma=.36, h=.19, parts=lambda ch, g: ch)),
    'shp2': ('2shp', 900, pal('#ef9a86'), dict(sigma=.36, h=.19, chain='A')),
    'cbl': ('2cbl', 800, lambda ch, r, g: lin('#7fc8d8'), dict(sigma=.36, h=.19, chain='A')),
    'rela': ('1nfi', 1100, lambda ch, r, g: lin('#e0605c') if 'p65' in g.lower() else lin('#e9a24e'), dict(sigma=.36, h=.19, chains=('A', 'B'), parts=lambda ch, g: ch)),   # (without the crystal's third chain: IkB, which keeps the pair out of the nucleus)
    'impb': ('1qgk', 1000, lambda ch, r, g: lin('#4fd08a'), dict(sigma=.36, h=.19)),
    'natk': ('7e1z', 900, lambda ch, r, g: lin('#d9a05a') if ch == 'A' else lin('#efc98a'), dict(sigma=.40, h=.22, opm=True, free=True)),
    'glut': ('4pyp', 420, pal('#c77fb4'), dict(sigma=.40, h=.22, opm=True, free=True)),
    'igg': ('1hzh', 800, lambda ch, r, g: lin('#c9d3a0') if ch in 'HK' else lin('#e3e6bf'), dict(sigma=.40, h=.22)),
    'albumin': ('1ao6', 440, pal('#e0c9a2'), dict(sigma=.40, h=.22, chain='A')),
    'nucleosome': ('2cv5', 0, lambda ch, r, g: lin('#c9b6f2') if ch in 'IJ' else lin('#7f63c8'), dict(sigma=.40, h=.24)),
}
# (the ones round GRB2, where the crowd's picture rests: the same surfaces, finer)
for k, n, s, h in (('ribosome', 13000, .55, .28), ('tric', 5600, .50, .27), ('hsp90', 4200, .40, .22), ('pkm', 2800, .40, .21), ('gapdh', 2600, .38, .20), ('aldolase', 2600, .38, .20), ('ldha', 2600, .38, .20), ('p1433', 1700, .37, .19), ('ubiquitin', 420, .33, .16), ('trna', 900, .32, .16)): a, _, c, o = LIST[k]; LIST[k + '_n'] = (a, n, c, dict(o, sigma=s, h=h))
def spool(w, mid, n=13):
    """A nucleosome from afar: the disc of histones and the two turns of the thread round it, turned as the crystal's is (2CV5)."""
    ring = lambda z: [(4.15 + 1.05 * np.cos(a), z + 1.05 * np.sin(a), np.cos(a), np.sin(a), 1) for a in np.radians([72, 8, -56] if z > 0 else [56, -8, -72])]
    prof = [(0, 2.55, 0, 1, 0), (2.7, 2.35, .25, .97, 0), *ring(1.38), *ring(-1.38), (2.7, -2.35, .25, -.97, 0), (0, -2.55, 0, -1, 0)]; e, g = [v[0] for v in onb(np.array([w], F))]; w = np.array(w, F); P, N_, c, I = [], [], [], []
    for i, (a, z, nr, nz, dna) in enumerate(prof):
        for j in range(n): t = 2 * np.pi * (j + .5 * (i % 2)) / n; u = np.cos(t) * e + np.sin(t) * g; P.append(mid + u * a + w * z); N_.append(u * nr + w * nz); c.append(lin('#c9b6f2') if dna else lin('#7f63c8'))
        if i: o = (i - 1) * n; I += [t for j in range(n) for t in (((o + j, o + n + j, o + (j + 1) % n), (o + (j + 1) % n, o + n + j, o + n + (j + 1) % n)) if i % 2 == 0 else ((o + j, o + n + j, o + n + (j + 1) % n), (o + j, o + n + (j + 1) % n, o + (j + 1) % n)))]
    m = Mesh(np.array(P, F), np.array(I), norm(np.array(N_, F))); a, b, c_ = (m.pos[m.idx[:, k]] for k in range(3)); x = np.cross(b - a, c_ - a); ok = np.linalg.norm(x, axis=1) > 1e-4; m.idx = m.idx[ok]
    if ((x * m.nrm[Mesh(m.pos, np.array(I), m.nrm).idx].mean(1)).sum(1)[ok] < 0).mean() > .5: m.idx = m.idx[:, ::-1].copy()
    return dress(m, m.pos, None, c=np.array(c, F))
def one(k):
    p = CACHE + k + '.pkl'
    if os.path.exists(p) and k not in (arg('--only') or '').split(','): return pickle.load(open(p, 'rb'))
    pid, tris, col, o = LIST[k]; st = oriented(pid) if o.get('opm') else entry(pid); X, Ch, R, G = atoms(st); keep = np.ones(len(X), bool)
    if 'chain' in o: keep = Ch == o['chain']
    if 'chains' in o: keep = np.isin(Ch, o['chains'])
    if o.get('dimer'):                                            # the two chains of one tubulin dimer: an alpha and the beta whose middle is nearest along the fibre
        A = [c for c in np.unique(Ch) if 'alpha' in G[Ch == c][0].lower()][0]; ma = X[Ch == A].mean(0); B = min((c for c in np.unique(Ch) if 'beta' in G[Ch == c][0].lower()), key=lambda c: np.linalg.norm(X[Ch == c].mean(0) - ma)); keep = np.isin(Ch, [A, B])
    info = {}
    if k == 'actin': w, q, an, rise = screw(*between(X, Ch, R, 'C', 'D')); s = np.sign(rise); X = stand(X, w * s, q); info = {'turn': an * s, 'rise': abs(rise)}
    if k == 'tubulin':                                            # the neighbour beside it gives the microtubule's axis, the one above it the step along
        U = [c for c in np.unique(Ch) if 'alpha' in G[Ch == c][0].lower() and c != A]; best = None
        for c in U:
            w, q, an, rise = screw(*between(X, Ch, R, A, c))
            if .3 < an < .6 and (best is None or abs(rise) < abs(best[3])): best = (w, q, an, rise)
        w, q, an, rise = best; X = stand(X, w, q); info = {'turn': an, 'rise': rise, 'round': round(2 * np.pi / an)}
    if k == 'egfr':                                             # the twofold axis stands on the membrane
        big = [c for c in np.unique(Ch) if 'receptor' in G[Ch == c][0].lower()][:2]; w, q, an, rise = screw(*between(X, Ch, R, big[0], big[1])); X = stand(X, w, q); info = {'two': an}
        low = np.array([v for r_, v in ca(X, Ch, R, big[0]).items() if r_ > max(ca(X, Ch, R, big[0])) - 12]).mean(0)
        if k == 'egfr' and low[2] > X[:, 2].mean(): X = X * np.array([1, -1, -1], F)
        info['foot'] = float(X[:, 2].min())
    if o.get('opm'):                                              # the inside of the cell is below: the pump's big head, the transporter's loop
        inn = X[Ch == 'A'][np.isin(R[Ch == 'A'], np.arange(380, 600) if k == 'natk' else np.arange(208, 262))][:, 2].mean(); X = X * (np.array([1, -1, -1], F) if inn > 0 else 1)
    if k == 'kinase':                                             # the working pair: the copy in the crystal whose lower half holds the other's upper one (Zhang et al. 2006)
        cs = st[0].cell; prot = R < 1000; s0 = Ch == 'A'; X, Ch, R, G = X[s0], Ch[s0], R[s0], G[s0]; A = ca(X, Ch, R, 'A'); best = None
        for im in range(len(cs.images) + 1):
            for sh in np.ndindex(3, 3, 3):
                def q(v, im=im, sh=sh):
                    f = cs.fractionalize(gemmi.Position(*[float(t) * 10 for t in v])); f = cs.images[im - 1].apply(f) if im else f; w = cs.orthogonalize(gemmi.Fractional(f.x + sh[0] - 1, f.y + sh[1] - 1, f.z + sh[2] - 1)); return np.array([w.x, w.y, w.z]) / 10
                if im == 0 and sh == (1, 1, 1): continue
                d = float(np.linalg.norm(q(A[924].astype(float)) - A[682]))
                if best is None or d < best[0]: best = (d, q)
        d, q = best; Q = np.array([q(e) - q(np.zeros(3)) for e in np.eye(3)]); X2 = (X.astype(float) @ Q + q(np.zeros(3))).astype(F); say(f'   the pair: 924 to 682 {d:.2f} nm'); X = np.concatenate([X, X2]); Ch = np.concatenate([Ch, np.full(len(Ch), 'B')]); R, G = np.tile(R, 2), np.tile(G, 2); keep = np.ones(len(X), bool)
        n1, n2, c1, c2 = (ca(X, Ch, R, c)[j] for c, j in (('A', 672), ('B', 672), ('A', 995), ('B', 995))); mid = X.mean(0); w = (n1 + n2) / 2 - mid; X = stand(X, w / np.linalg.norm(w), mid)
    X, Ch, R, G = X[keep], Ch[keep], R[keep], G[keep]; fn = col; memo = {}; cc = np.array([memo.setdefault((c, int(r) if k == 'grb2' else 0, g), fn(c, int(r), g)) for c, r, g in zip(Ch, R, G)], F); mid = X.mean(0) if not o.get('free') else X.mean(0) * 0; X = X - mid
    at = lambda c, *rs: [round(float(v), 2) for v in np.mean([ca(X, Ch, R, c)[j] for j in rs], 0)]
    if k == 'kinase': info = {'top': [at('A', 672), at('B', 672)], 'end': [at('A', 995), at('B', 995)]}
    if k == 'egfr': cs = [c for c in np.unique(Ch) if 'receptor' in G[Ch == c][0].lower()][:2]; e = at(cs[0], max(j for j in ca(X, Ch, R, cs[0]) if j < 700)); info['ends'] = [e, [-e[0], -e[1], e[2]]]
    if k == 'grb2': info = {'sh2': at('A', 67, 86, 88, 90, 107), 'sh3n': at('A', 7, 9, 36, 49, 52), 'sh3c': at('A', 165, 167, 193, 206, 209)}   # where each hand holds on: its pocket's own residues
    if k == 'sos': info = {'end': at('C', 1044), 'ras': [at('A', 166), at('B', 166)], 'rasc': [at('A', *range(5, 160, 9)), at('B', *range(5, 160, 9))]}
    if k == 'nucleosome':                                         # the disc's own axis, and where its thread comes in and goes out
        w = np.linalg.eigh(np.cov((X - X.mean(0)).T))[1][:, 0]; I_ = ca(X, Ch, R, 'I'); q = sorted(I_); info = {'axis': [round(float(v), 3) for v in w], 'ends': [[round(float(v), 2) for v in np.mean([I_[j] for j in q[a:b]], 0)] for a, b in ((0, 3), (-3, None))]}
    if k == 'shp2': info = {'sh3': at('A', max(j for j in ca(X, Ch, R, 'A')))}
    if o.get('parts'):                                            # each partner a surface of its own, so that the line between two is sharp
        L = np.array([memo.setdefault(('part', c, g), o['parts'](c, g)) for c, g in zip(Ch, G)]); ps = []; col_ = []; nr = residues(Ch, R)
        for u in np.unique(L): q = L == u; v = surface(X[q], residues(Ch[q], R[q]), int(tris * residues(Ch[q], R[q]) / nr), o['sigma'], o['h']); ps.append(v); col_.append(cc[q][cKDTree(X[q]).query(v.pos, k=6)[1]].mean(1))
        m = dress(join(ps), X, cc, c=np.concatenate(col_))
    elif k == 'nucleosome': m = spool(info['axis'], X.mean(0))
    else: m = dress(surface(X, residues(Ch, R), tris, o['sigma'], o['h'], agg=8.0 if residues(Ch, R) > 3000 else 6.0), X, cc)
    m.info = info; say(f'{k}: {info} {pid}, {len(set(Ch))} chains, {residues(Ch, R)} residues, {m.tris} triangles, {np.ptp(X, 0).round(1)} nm, middle {X.mean(0).round(1)}'); pickle.dump(m, open(p, 'wb')); return m

# ------------------------------------------------------------- the pore --
# one of the eight spokes of the human nuclear pore (7R5J, wide), in five parts by what each protein is
def group(g):
    g = g.lower()
    if any(x in g for x in ('nup160', 'nup107', 'nup133', 'nup96', 'nup85', 'nup43', 'nup37', 'sec13', 'seh1', 'elys')): return 1
    if any(x in g for x in ('nup205', 'nup188', 'nup155', 'nup93', 'nup35')): return 2
    if any(x in g for x in ('nup62', 'nup58', 'nup54', 'p62', 'p58', 'p54')): return 3
    if any(x in g for x in ('ranbp2', 'nup358', 'nup214', 'nup88', 'e3 sumo')): return 4
    return 5
PCOL = {1: ('#8f7fd0', '#a897de'), 2: ('#5f9fc8', '#7cb8d8'), 3: ('#7fd6b6', '#97e2c6'), 4: ('#e0a86a', '#ecc08a'), 5: ('#c9849a', '#d69cae')}
UP = np.array([[1, 0, 0], [0, 0, -1], [0, 1, 0]], F)               # the axis stands up: x, y, z -> x, z, -y
def up(m): return Mesh(m.pos @ UP, m.idx, m.nrm @ UP, **m.at)
def yaw(a): return np.array([[np.cos(a), 0, -np.sin(a)], [0, 1, 0], [np.sin(a), 0, np.cos(a)]], F)
def spoke():
    p = CACHE + 'spoke.pkl'
    if os.path.exists(p) and 'spoke' not in (arg('--only') or '').split(','): return pickle.load(open(p, 'rb'))
    both = entry('7r5j'); X, Ch, R, G = atoms(both); gens = [o.transform for a in both[0].assemblies[:1] for g in a.generators for o in g.operators]; T = min((t for t in gens if abs((np.trace(np.array(t.mat.tolist())) - 1) / 2 - np.cos(np.pi / 4)) < .02), key=lambda t: 0); w, q, an, rise = screw(np.array(T.mat.tolist()), np.array(T.vec.tolist()) / 10); say(f'eightfold: {np.degrees(an):.1f} degrees, rise {rise:.2f}, {len(gens)} copies'); X = stand(X, w, q); top = np.array(['RanBP2' in g or 'Nup214' in g for g in G]); X = X * (np.array([1, -1, -1], F) if X[top][:, 2].mean() < X[:, 2].mean() else 1); zi = X[np.array(['Nup155' in g for g in G])][:, 2].mean(); X[:, 2] -= X[np.array(['p54' in g for g in G])][:, 2].mean()
    gr = {g: group(g) for g in np.unique(G)}; say({k: v for k, v in gr.items()}); k = np.array([gr[g] for g in G]); z = X[:, 2]; print('box', X.min(0), X.max(0)); cs = {c: i for i, c in enumerate(np.unique(Ch))}; col = np.array([lin(PCOL[a][cs[c] % 2]) for a, c in zip(k, Ch)], F)
    parts = {}
    for a, t in ((1, 7000), (2, 5200), (3, 1200), (4, 1800), (5, 1600)):
        s = k == a
        if s.sum() < 100: continue
        m = surface(X[s], residues(Ch[s], R[s]), t, .85, .5, 1.0, 8.0); parts[a] = (m, X[s], col[s])
    pickle.dump(parts, open(p, 'wb')); return parts

if __name__ == '__main__':
    M = dict(shared(one, list(LIST), 2, 1)); P = {a: (up(m), X @ UP, col) for a, (m, X, col) in spoke().items()}
    # the ring's own shade: every spoke lit with its seven neighbours round it
    q = lambda m, a: Mesh(m.pos @ yaw(a), m.idx, m.nrm @ yaw(a))
    whole = Scene([q(m, i * np.pi / 4) for m, _, _ in P.values() for i in range(8)]); out = {}
    for a, (m, X, col) in P.items(): d, i = cKDTree(X).query(m.pos, k=5); m.set(col=col[i].mean(1), gloss=F(.4), room=F(a), mem=F(1)); bake(m, whole, norm(np.array([-.5, .75, .43], F)), rays=110, reach=22, thick=2, soft=.2); even(m, 'key'); even(m, 'ao'); out['p' + str(a)] = m
    D = os.path.join(HERE, '..', '..', 'data'); pack(os.path.join(D, 'mols.bin'), {k: M[k] for k in LIST}, {'pdb': {k: LIST[k][0][:4] for k in LIST}, 'info': {k: M[k].info for k in LIST}}); pack(os.path.join(D, 'pore.bin'), out, {'pdb': '7r5j'})
